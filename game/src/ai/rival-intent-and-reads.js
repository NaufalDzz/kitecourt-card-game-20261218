// Readable rival behaviour: the round's tell and the adaptive read of your habits.

import { LANE_NAMES } from '../core/game-config.js';
import { SUITS, SUIT_IDS, hunterOf } from '../cards/suit-colour-and-shape.js';

// Which suit you leaned on last round, and the suit the rival brings to beat it.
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

// The tell printed on the intent panel each round.
export function intentText(duel) {
  const total = duel.lanes.reduce((n, lane) => n + lane.foe.length, 0);
  const name = duel.rival.name.split(' ').slice(-1)[0];
  const heavy = LANE_NAMES[heaviestLane(duel.lanes)];
  return `${name} commits ${total} card${total === 1 ? '' : 's'}, heaviest at ${heavy}`;
}

export function veiledCount(duel) {
  return duel.lanes.reduce((n, lane) => n + lane.foe.filter((c) => c.veiled).length, 0);
}

export function suitCounts(cards) {
  const counts = { sun: 0, tide: 0, spark: 0, leaf: 0 };
  for (const card of cards) counts[card.suit] += 1;
  return counts;
}

// A short tactical tip after a loss, drawn from how the duel actually went.
export function turningPointTip(duel) {
  const s = duel.stats;
  const read = computeRead(s.yourSuitTotals);
  if (read.suit && read.bring) {
    const answer = hunterOf(read.bring);
    const who = duel.rival.name.split(' ')[0];
    const leaned = SUITS[read.suit].name;
    return `You leaned on ${leaned}, so ${who} answered with ${SUITS[read.bring].name}. Mix in ${SUITS[answer].name} to beat it.`;
  }
  return duel.rival.tip;
}
