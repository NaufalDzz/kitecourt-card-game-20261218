// Card play flights, instant FLIP & CLAIM yanks and clash reveal choreography.

import { LAYOUT } from '../core/game-config.js';
import { placeCard, clash } from '../core/duel-state.js';
import { windById } from '../cards/lane-wind-conditions.js';
import { wouldClaim } from '../rules/counter-wheel-and-claims.js';
import { launchFlight } from './cards-slide-flip-and-snap.js';
import { triggerImpact } from './impact-hitstop-and-screen-shake.js';
import { spawnClashPops } from './floating-damage-and-claim-popups.js';
import { sfx } from './table-audio-synth.js';
import { laneSlot } from '../ui/lane-board-view.js';

export function instantClaimFlight(duel, laneIndex, slot, now, delay = 300) {
  const lane = duel.lanes[laneIndex];
  const facing = lane.foe[slot];
  const count = lane.you.length + 1;
  facing.flipped = true;
  launchFlight({
    card: facing, from: laneSlot(laneIndex, 'foe', slot), to: laneSlot(laneIndex, 'you', count - 1, count),
    anchor: laneSlot(laneIndex, 'you', slot, count), arc: 56, hold: 0.35, duration: 1100, delay,
    badge: `FLIPPED! +${facing.value + (facing.gilded ? 1 : 0)} → YOU`,
    onLand: () => { sfx('bell'); triggerImpact(performance.now(), { hitstopMs: 45, shakePx: 5, durationMs: 220 }); },
  }, now);
}

export function playWithFlight(app, handIndex, lane) {
  const duel = app.duel;
  const card = placeCard(duel, handIndex, lane);
  if (!card) { sfx('click'); return null; }
  Object.assign(app, { selected: -1, hint: null, clashGuard: null });
  const slot = duel.lanes[lane].you.length - 1;
  const now = performance.now();
  const from = { x: 400 + handIndex * 90, y: LAYOUT.hand.y + 40 };
  launchFlight({ card, from, to: laneSlot(lane, 'you', slot), duration: 340, arc: 60, onLand: () => sfx('snap') }, now);
  if (wouldClaim(card, duel.lanes[lane], slot, windById(duel.winds[lane]), duel.mods, duel.sealReach || 0)) {
    instantClaimFlight(duel, lane, slot, now);
    setTimeout(() => sfx('flip'), 300);
  }
  sfx('slide');
  return card;
}

export function revealClash(app) {
  const duel = app.duel;
  if (duel.phase !== 'plan') return null;
  const veiled = duel.lanes.flatMap((l, i) => l.foe.filter((c) => c.veiled).map((c) => ({ c, i })));
  const result = clash(duel);
  const now = performance.now();
  app.revealing = true;
  sfx('flip');
  for (const { c, i } of veiled) {
    const p = laneSlot(i, 'foe', c.slot ?? 0);
    launchFlight({ card: c, from: p, to: p, arc: 0, flip: true, duration: 380 }, now);
  }
  result.lanes.forEach((lane, i) => {
    const youCards = duel.lanes[i].you;
    lane.claims.forEach((cl, k) => {
      if (cl.card.flipped) return;
      cl.card.claimed = true;
      const delay = 380 + k * 320;
      launchFlight({
        card: cl.card, from: laneSlot(i, 'foe', cl.card.slot ?? cl.slot),
        to: laneSlot(i, 'you', youCards.indexOf(cl.card), youCards.length),
        arc: 86, hold: 0.4, duration: 1150, delay, anchor: laneSlot(i, 'you', cl.slot, youCards.length),
        badge: `FLIPPED! +${cl.card.value + (cl.card.gilded ? 1 : 0)} → YOU`, onLand: () => sfx('bell'),
      }, now);
      setTimeout(() => sfx('flip'), delay);
    });
  });
  spawnClashPops(app, result, now);
  if (result.claimChain || result.sweep === 'you' || result.toFoe >= 8) {
    const sw = result.sweep === 'you';
    setTimeout(() => triggerImpact(performance.now(), { hitstopMs: sw ? 85 : 55, shakePx: sw ? 11 : 7, durationMs: 320 }), 1150);
  }
  setTimeout(() => { app.revealing = false; sfx(result.toFoe >= result.toYou ? 'hit' : 'lose'); }, 1700);
  return result;
}
