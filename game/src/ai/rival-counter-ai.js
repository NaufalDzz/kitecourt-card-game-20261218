// Rival AI: adapts to your last round, stacks a heavy lane, and veils cards.

import { SLOTS_PER_LANE } from '../core/game-config.js';
import { cardPower } from '../cards/card-catalog.js';
import { windById, windPower } from '../cards/lane-wind-conditions.js';
import { computeRead } from './rival-intent-and-reads.js';

const DIFF_WIND = { easy: 1, normal: 2, hard: 4 };
const VEIL_SHARE = { easy: 0.25, normal: 0.5, hard: 0.7 };

function bestLaneFor(card, duel, heavy) {
  let best = heavy;
  let bestScore = -Infinity;
  duel.lanes.forEach((lane, i) => {
    if (lane.foe.length >= SLOTS_PER_LANE) return;
    const wind = windById(duel.winds[i]);
    const score = windPower(wind, card, lane.foe) * 2 - lane.foe.length * 1.5 + (i === heavy ? 2.5 : 0) + (wind.damageMult === 2 ? 1 : 0);
    if (score > bestScore) { best = i; bestScore = score; }
  });
  return best;
}

export function rivalCommit(duel, rng) {
  const read = computeRead(duel.lastSuitCounts);
  let budget = duel.windMax + (DIFF_WIND[duel.difficulty] || 0);
  const heavy = rng.int(0, 2);
  const score = (c) => cardPower(c) + (read.bring && c.suit === read.bring ? 4 : 0) + (duel.rival.favour.includes(c.suit) ? 1 : 0) + rng.next();
  const ranked = duel.foe.hand.map((card) => ({ card, s: score(card) })).sort((a, b) => b.s - a.s);
  const limit = Math.min(duel.rival.commit, 2 + duel.round);
  const placed = [];
  for (const { card } of ranked) {
    if (placed.length >= limit || card.cost > budget) continue;
    const li = bestLaneFor(card, duel, heavy);
    if (duel.lanes[li].foe.length >= SLOTS_PER_LANE) continue;
    budget -= card.cost;
    card.slot = duel.lanes[li].foe.length;
    duel.lanes[li].foe.push(card);
    placed.push(card);
  }
  duel.foe.hand = duel.foe.hand.filter((c) => !placed.includes(c));
  const veils = Math.round(placed.length * (VEIL_SHARE[duel.difficulty] || 0.5));
  rng.shuffle(placed).slice(0, veils).forEach((c) => { c.veiled = true; });
  return read;
}

export function revealAll(duel) {
  duel.lanes.forEach((l) => l.foe.forEach((c) => { c.veiled = false; }));
}
