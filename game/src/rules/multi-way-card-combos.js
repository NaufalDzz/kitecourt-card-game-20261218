// Multi-way combos: Squadron Flush, Twin Echo, Wind Run and Grand Sweep.

import { FLUSH_BONUS, ECHO_BONUS, RUN_BONUS } from '../core/game-config.js';

export const COMBO_INFO = [
  { name: 'Counter-Claim', text: 'Beat facing suit: +2, flip & claim it' },
  { name: 'Squadron Flush', text: '2+ same suit in a lane: +3' },
  { name: 'Twin Echo', text: 'Matching values in a lane: +3, draw 1' },
  { name: 'Wind Run', text: '3 values in a row this round: +4' },
  { name: 'Grand Sweep', text: 'Win all 3 lanes: damage x2' },
];

// Lane combos for one side's cards (claimed cards count toward your combos).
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

export const detectCombos = laneCombos;

// Wind Run: three consecutive values among the cards a side played this round.
export function findWindRun(cards) {
  const values = new Set(cards.map((c) => c.value));
  let best = null;
  for (let v = 1; v <= 7; v += 1) {
    if (values.has(v) && values.has(v + 1) && values.has(v + 2)) best = [v, v + 1, v + 2];
  }
  return best ? { name: 'Wind Run', values: best, bonus: RUN_BONUS } : null;
}

export function isGrandSweep(winners, side) {
  return winners.length === 3 && winners.every((w) => w === side);
}

// One readable phrase per combo for the plan bar and the clash log.
export function comboLabel(combo) {
  if (combo.name === 'Wind Run') return `Wind Run ${combo.values.join('-')} +${combo.bonus}`;
  if (combo.name === 'Twin Echo') return `Twin Echo ${combo.value}s +${combo.bonus}`;
  return `${combo.name} +${combo.bonus}`;
}
