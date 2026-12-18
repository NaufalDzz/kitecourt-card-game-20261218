// Choreographs table moments: a played card slides along an arc and snaps in;
// a clash flips veiled cards, flips & flies claimed cards with a spark arc,
// then floats each lane's hit and the Grand Sweep flourish.

import { LAYOUT } from '../core/game-config.js';
import { placeCard, clash } from '../core/duel-state.js';
import { launchFlight } from './cards-slide-flip-and-snap.js';
import { sfx } from './table-audio-synth.js';
import { laneSlot } from '../stage/wheel-and-lanes-view.js';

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
  const to = laneSlot(lane, 'you', duel.lanes[lane].you.length - 1);
  launchFlight({ card, from, to, duration: 340, arc: 60, onLand: () => sfx('snap') }, performance.now());
  sfx('slide');
  return card;
}

function claimFlight(duel, laneIndex, claim, k, now) {
  const youCards = duel.lanes[laneIndex].you;
  const delay = 380 + k * 320;
  claim.card.claimed = true;
  launchFlight({
    card: claim.card,
    from: laneSlot(laneIndex, 'foe', claim.card.slot ?? claim.slot),
    to: laneSlot(laneIndex, 'you', youCards.indexOf(claim.card), youCards.length),
    arc: 90,
    hold: 0.45,
    duration: 1150,
    delay,
    spark: laneSlot(laneIndex, 'you', claim.slot, youCards.length),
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
