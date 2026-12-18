// The rival commits its cards before you plan: it adapts to your last round,
// stacks a heavy lane, and veils some cards (their suit shape still shows).

import { SLOTS_PER_LANE } from '../core/game-config.js';
import { cardPower } from '../cards/card-catalog.js';
import { windById, windPower } from '../cards/lane-wind-conditions.js';
import { computeRead } from './rival-intent-and-reads.js';

const DIFFICULTY_WIND = { easy: 1, normal: 2, hard: 4 };
const VEIL_SHARE = { easy: 0.25, normal: 0.5, hard: 0.7 };

function scoreCard(card, rival, read) {
  let score = cardPower(card);
  if (read.bring && card.suit === read.bring) score += 4;
  if (rival.favour.includes(card.suit)) score += 1;
  return score;
}

function bestLaneFor(card, duel, heavy) {
  let best = heavy;
  let bestScore = -Infinity;
  duel.lanes.forEach((lane, i) => {
    if (lane.foe.length >= SLOTS_PER_LANE) return;
    const wind = windById(duel.winds[i]);
    let score = windPower(wind, card, lane.foe) * 2 - lane.foe.length * 1.5;
    if (i === heavy) score += 2.5;
    if (wind.damageMult === 2) score += 1;
    if (score > bestScore) {
      best = i;
      bestScore = score;
    }
  });
  return best;
}

// Returns the read used, after placing cards into duel.lanes[*].foe.
export function rivalCommit(duel, rng) {
  const read = computeRead(duel.lastSuitCounts);
  const foe = duel.foe;
  let budget = duel.windMax + (DIFFICULTY_WIND[duel.difficulty] || 0);
  const heavy = rng.int(0, 2);
  const ranked = foe.hand
    .map((card) => ({ card, score: scoreCard(card, duel.rival, read) + rng.next() }))
    .sort((a, b) => b.score - a.score);
  const limit = Math.min(duel.rival.commit, 2 + duel.round);
  const placed = [];
  for (const { card } of ranked) {
    if (placed.length >= limit) break;
    if (card.cost > budget) continue;
    const laneIndex = bestLaneFor(card, duel, heavy);
    if (duel.lanes[laneIndex].foe.length >= SLOTS_PER_LANE) continue;
    budget -= card.cost;
    card.slot = duel.lanes[laneIndex].foe.length;
    duel.lanes[laneIndex].foe.push(card);
    placed.push(card);
  }
  foe.hand = foe.hand.filter((c) => !placed.includes(c));
  const veils = Math.round(placed.length * (VEIL_SHARE[duel.difficulty] || 0.5));
  rng.shuffle(placed).slice(0, veils).forEach((card) => {
    card.veiled = true;
  });
  return read;
}

// Clears veils when the clash reveals everything.
export function revealAll(duel) {
  for (const lane of duel.lanes) {
    for (const card of lane.foe) card.veiled = false;
  }
}
