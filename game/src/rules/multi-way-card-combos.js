// Twelve multi-way card combos: lane combos, round runs, Four Winds, Fork and Sweep.

import { FLUSH_BONUS, ECHO_BONUS, RUN_BONUS, FORK_BONUS } from '../core/game-config.js';

export const COMBO_INFO = [
  ['Counter-Claim', 'Beat facing suit: +2, flip & claim'],
  ['Claim Chain', 'Claims in 2+ lanes: +2 dmg, +1 Seal'],
  ['Squadron Flush', '2+ same suit in a lane: +3'],
  ['Twin Echo', 'Matching values in a lane: +3, draw 1'],
  ['Crosswind Fork', 'Claims in 2+ lanes: +3 each'],
  ['Wind Run', '3 sequential values this round: +4'],
  ['Triad Volley', '3+ kites in one lane: +3'],
  ['High Crown', 'Two 7+ kites in a lane: +2'],
  ['Low Draft', 'Two 1-4 kites in a lane: +3'],
  ['Four Winds', 'All 4 suits played this round: +3'],
  ['Gilded Wing', 'Gilded kite wins a lane: +1 dmg'],
  ['Grand Sweep', 'Win all 3 lanes: damage x2'],
].map(([name, text]) => ({ name, text }));

export function laneCombos(cards, wind, mods) {
  const found = [];
  const bySuit = {};
  const byVal = {};
  let highs = 0;
  let lows = 0;
  for (const c of cards) {
    bySuit[c.suit] = (bySuit[c.suit] || 0) + 1;
    byVal[c.value] = (byVal[c.value] || 0) + 1;
    if (c.value >= 7) highs += 1;
    if (c.value <= 4) lows += 1;
  }
  for (const [s, n] of Object.entries(bySuit)) {
    if (n >= 2) found.push({ name: 'Squadron Flush', suit: s, bonus: FLUSH_BONUS + (wind.flushDelta || 0) + (mods ? mods.flushBonus[s] : 0) });
  }
  for (const [v, n] of Object.entries(byVal)) {
    if (n >= 2) found.push({ name: 'Twin Echo', value: Number(v), bonus: ECHO_BONUS + (wind.echoDelta || 0), draw: 1 });
  }
  if (cards.length >= 3) found.push({ name: 'Triad Volley', bonus: 3 });
  if (highs >= 2) found.push({ name: 'High Crown', bonus: 2 });
  if (lows >= 2) found.push({ name: 'Low Draft', bonus: 3 });
  return found;
}

export function findWindRun(cards) {
  const vals = new Set(cards.map((c) => c.value));
  let best = null;
  for (let v = 1; v <= 7; v += 1) if (vals.has(v) && vals.has(v + 1) && vals.has(v + 2)) best = [v, v + 1, v + 2];
  return best ? { name: 'Wind Run', values: best, bonus: RUN_BONUS } : null;
}

export const findFourWinds = (cards) => (new Set(cards.map((c) => c.suit)).size >= 4 ? { name: 'Four Winds', bonus: 3 } : null);

export function applyCrosswindFork(lanes) {
  const forked = lanes.filter((l) => l.claims.length > 0);
  if (forked.length < 2) return;
  for (const l of forked) { l.youPower += FORK_BONUS; l.youFork = { name: 'Crosswind Fork', bonus: FORK_BONUS }; }
}

export const isGrandSweep = (winners, side) => winners.length === 3 && winners.every((w) => w === side);

export function comboLabel(c) {
  if (c.name === 'Wind Run') return `Wind Run ${c.values.join('-')} +${c.bonus}`;
  if (c.name === 'Twin Echo') return `Twin Echo ${c.value}s +${c.bonus}`;
  return `${c.name} +${c.bonus}`;
}

export function firingCombos(result) {
  const names = new Set();
  if (!result) return names;
  for (const l of result.lanes) {
    if (l.claims.length) names.add('Counter-Claim');
    l.youCombos.forEach((c) => names.add(c.name));
    if (l.youFork) names.add('Crosswind Fork');
    if (l.gildedWing) names.add('Gilded Wing');
  }
  if (result.claimChain) names.add('Claim Chain');
  if (result.youRun) names.add('Wind Run');
  if (result.youFourWinds) names.add('Four Winds');
  if (result.sweep === 'you') names.add('Grand Sweep');
  return names;
}
