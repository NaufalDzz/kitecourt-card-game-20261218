// Card play flights, instant FLIP & CLAIM yanks and clash reveal choreography.

import { LAYOUT } from '../core/game-config.js';
import { placeCard, clash } from '../core/duel-state.js';
import { windById } from '../cards/lane-wind-conditions.js';
import { wouldClaim } from '../rules/counter-wheel-and-claims.js';
import { launchFlight } from './cards-slide-flip-and-snap.js';
import { sfx } from './table-audio-synth.js';
import { laneSlot } from '../ui/lane-board-view.js';

export function instantClaimFlight(duel, laneIndex, slot, now, delay = 300) {
  const lane = duel.lanes[laneIndex];
  const facing = lane.foe[slot];
  const count = lane.you.length + 1;
  facing.flipped = true;
  launchFlight({
    card: facing,
    from: laneSlot(laneIndex, 'foe', slot),
    to: laneSlot(laneIndex, 'you', count - 1, count),
    anchor: laneSlot(laneIndex, 'you', slot, count),
    arc: 60,
    hold: 0.4,
    duration: 1100,
    delay,
    badge: `FLIPPED! +${facing.value + (facing.gilded ? 1 : 0)} → YOU`,
    onLand: () => sfx('bell'),
  }, now);
}

export function playWithFlight(app, handIndex, lane) {
  const duel = app.duel;
  const from = { x: 400 + handIndex * 90, y: LAYOUT.hand.y + 40 };
  const card = placeCard(duel, handIndex, lane);
  if (!card) {
    sfx('click');
    return null;
  }
  app.selected = -1;
  app.hint = null;
  const slot = duel.lanes[lane].you.length - 1;
  const now = performance.now();
  launchFlight({ card, from, to: laneSlot(lane, 'you', slot), duration: 340, arc: 60, onLand: () => sfx('snap') }, now);
  if (wouldClaim(card, duel.lanes[lane], slot, windById(duel.winds[lane]), duel.mods)) {
    instantClaimFlight(duel, lane, slot, now);
    setTimeout(() => sfx('flip'), 300);
  }
  sfx('slide');
  return card;
}

function claimFlight(duel, laneIndex, claim, k, now) {
  const youCards = duel.lanes[laneIndex].you;
  const delay = 380 + k * 320;
  if (claim.card.flipped) return;
  claim.card.claimed = true;
  launchFlight({
    card: claim.card,
    from: laneSlot(laneIndex, 'foe', claim.card.slot ?? claim.slot),
    to: laneSlot(laneIndex, 'you', youCards.indexOf(claim.card), youCards.length),
    arc: 90,
    hold: 0.45,
    duration: 1150,
    delay,
    anchor: laneSlot(laneIndex, 'you', claim.slot, youCards.length),
    badge: `FLIPPED! +${claim.card.value + (claim.card.gilded ? 1 : 0)} → YOU`,
    onLand: () => sfx('bell'),
  }, now);
  setTimeout(() => sfx('flip'), delay);
}

export function revealClash(app) {
  const duel = app.duel;
  if (duel.phase !== 'plan') return null;
  const veiled = duel.lanes.flatMap((lane, i) => lane.foe.filter((c) => c.veiled).map((c) => ({ c, i })));
  const result = clash(duel);
  const now = performance.now();
  app.revealing = true;
  sfx('flip');
  for (const { c, i } of veiled) {
    const p = laneSlot(i, 'foe', c.slot ?? 0);
    launchFlight({ card: c, from: p, to: p, arc: 0, flip: true, duration: 380 }, now);
  }
  result.lanes.forEach((lane, i) => {
    lane.claims.forEach((claim, k) => claimFlight(duel, i, claim, k, now));
    const L = LAYOUT.lanes[i];
    if (!lane.winner) return;
    const mine = lane.winner === 'you';
    app.pops.push({
      text: mine ? `+${lane.damage} HIT` : `-${lane.damage}`,
      x: L.x + L.w / 2,
      y: L.y + 150,
      start: now + 1500,
      color: mine ? '#FFE27A' : '#FF8A6B',
    });
  });
  if (result.sweep === 'you') app.pops.push({ text: 'GRAND SWEEP x2!', x: 480, y: 330, size: 54, start: now + 1700 });
  if (result.toFoe) app.pops.push({ text: `-${result.toFoe}`, x: 360, y: 88, size: 44, color: '#FF6A4D', start: now + 1700 });
  setTimeout(() => {
    app.revealing = false;
    sfx(result.toFoe >= result.toYou ? 'hit' : 'lose');
  }, 1700);
  return result;
}
