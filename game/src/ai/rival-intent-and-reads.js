// Rival intent tell, adaptive suit read and turning-point autopsy line.

import { LANE_NAMES } from '../core/game-config.js';
import { SUITS, SUIT_IDS, hunterOf } from '../cards/suit-colour-and-shape.js';

export function computeRead(lastSuitCounts) {
  let top = null;
  let count = 0;
  for (const suit of SUIT_IDS) {
    const n = lastSuitCounts ? lastSuitCounts[suit] || 0 : 0;
    if (n > count) {
      top = suit;
      count = n;
    }
  }
  if (!top || count < 2) return { suit: null, bring: null, count, text: 'Reading your opening...' };
  const bring = hunterOf(top);
  return {
    suit: top,
    bring,
    count,
    text: `${count}x ${SUITS[top].name} last round, brings ${SUITS[bring].name}`,
  };
}

export function heaviestLane(lanes) {
  let best = 0;
  let size = -1;
  lanes.forEach((lane, i) => {
    if (lane.foe.length > size) {
      best = i;
      size = lane.foe.length;
    }
  });
  return best;
}

export function intentText(duel) {
  const total = duel.lanes.reduce((n, lane) => n + lane.foe.length, 0);
  const name = duel.rival.name.split(' ').slice(-1)[0];
  const heavy = LANE_NAMES[heaviestLane(duel.lanes)];
  return `${name} commits ${total} kite${total === 1 ? '' : 's'}, heaviest at ${heavy}`;
}

export function suitCounts(cards) {
  const counts = { sun: 0, tide: 0, spark: 0, leaf: 0 };
  for (const card of cards) counts[card.suit] += 1;
  return counts;
}

export function turningPointTip(duel) {
  const read = computeRead(duel.stats.yourSuitTotals);
  if (!read.bring) return `${duel.rival.name} out-read your plays this time.`;
  return `You leaned on ${SUITS[read.suit].name}, so they answered with ${SUITS[read.bring].name}: mix in ${SUITS[hunterOf(read.bring)].name}.`;
}

export function swingOf(duel, result) {
  const swing = { diff: result.toYou - result.toFoe, taken: result.toYou, round: duel.round, lane: null };
  let gap = 0;
  result.lanes.forEach((lane, i) => {
    const g = lane.foePower - lane.youPower;
    if (lane.winner !== 'foe' || g <= gap || !lane.foeRows.length) return;
    gap = g;
    const top = lane.foeRows.reduce((a, b) => (b.power > a.power ? b : a)).card;
    Object.assign(swing, { lane: i, gap: g, foePower: lane.foePower, youPower: lane.youPower, foeCard: top, youCard: lane.youCards[0] || null });
  });
  return swing;
}

export function turningPointLine(duel) {
  const s = duel.stats.swing;
  const who = duel.rival.name.split(' ').slice(-1)[0];
  if (!s || s.lane === null || !s.foeCard) return { head: `Round ${s ? s.round : duel.round}`, text: turningPointTip(duel) };
  const foe = `${s.foeCard.value} ${SUITS[s.foeCard.suit].name}`;
  const mine = s.youCard ? `your ${s.youCard.value} ${SUITS[s.youCard.suit].name}` : 'an empty lane';
  return {
    head: `Round ${s.round} · ${LANE_NAMES[s.lane]}`,
    text: `${who}'s ${foe} beat ${mine}: lane lost ${s.foePower}\u2013${s.youPower}, you took ${s.taken}`,
    answer: `Answer ${SUITS[s.foeCard.suit].name} with ${SUITS[hunterOf(s.foeCard.suit)].name}!`,
  };
}
