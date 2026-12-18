// Six multi-way card combos: detection, Crosswind Fork and combo labels.

import { FLUSH_BONUS, ECHO_BONUS, RUN_BONUS, FORK_BONUS } from '../core/game-config.js';

export const COMBO_INFO = [
  { name: 'Counter-Claim', text: 'Beat facing suit: +2, flip & claim it' },
  { name: 'Squadron Flush', text: '2+ same suit in a lane: +3' },
  { name: 'Twin Echo', text: 'Matching values in a lane: +3, draw 1' },
  { name: 'Wind Run', text: '3 values in a row this round: +4' },
  { name: 'Crosswind Fork', text: 'Claims in 2+ lanes: +3 each' },
  { name: 'Grand Sweep', text: 'Win all 3 lanes: damage x2' },
];

export function laneCombos(cards, wind, mods) {
  const found = [];
  const bySuit = {};
  const byValue = {};
  for (const card of cards) {
    bySuit[card.suit] = (bySuit[card.suit] || 0) + 1;
    byValue[card.value] = (byValue[card.value] || 0) + 1;
  }
  for (const [suit, count] of Object.entries(bySuit)) {
    if (count < 2) continue;
    const extra = (wind.flushDelta || 0) + (mods ? mods.flushBonus[suit] : 0);
    found.push({ name: 'Squadron Flush', suit, bonus: FLUSH_BONUS + extra });
  }
  for (const [value, count] of Object.entries(byValue)) {
    if (count < 2) continue;
    found.push({ name: 'Twin Echo', value: Number(value), bonus: ECHO_BONUS + (wind.echoDelta || 0), draw: 1 });
  }
  return found;
}

export function findWindRun(cards) {
  const values = new Set(cards.map((c) => c.value));
  let best = null;
  for (let v = 1; v <= 7; v += 1) {
    if (values.has(v) && values.has(v + 1) && values.has(v + 2)) best = [v, v + 1, v + 2];
  }
  return best ? { name: 'Wind Run', values: best, bonus: RUN_BONUS } : null;
}

export function applyCrosswindFork(lanes) {
  const forked = lanes.filter((lane) => lane.claims.length > 0);
  if (forked.length < 2) return;
  for (const lane of forked) {
    lane.youPower += FORK_BONUS;
    lane.youFork = { name: 'Crosswind Fork', bonus: FORK_BONUS };
  }
}

export function isGrandSweep(winners, side) {
  return winners.length === 3 && winners.every((w) => w === side);
}

export function comboLabel(combo) {
  if (combo.name === 'Wind Run') return `Wind Run ${combo.values.join('-')} +${combo.bonus}`;
  if (combo.name === 'Twin Echo') return `Twin Echo ${combo.value}s +${combo.bonus}`;
  return `${combo.name} +${combo.bonus}`;
}

export function firingCombos(result) {
  const names = new Set();
  if (!result) return names;
  for (const lane of result.lanes) {
    if (lane.claims.length) names.add('Counter-Claim');
    for (const c of lane.youCombos) names.add(c.name);
    if (lane.youFork) names.add('Crosswind Fork');
  }
  if (result.youRun) names.add('Wind Run');
  if (result.sweep === 'you') names.add('Grand Sweep');
  return names;
}
