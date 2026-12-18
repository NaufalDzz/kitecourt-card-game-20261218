// Eighteen named Adaptive Rivals across three Coastal Acts: each has a suit
// leaning, a commit size, Gilded cards and a signature passive on their side.

import { emptyMods } from './campaign-boons.js';

export const ACTS = ['Harbor Pier', 'Terracotta Roofs', 'Cloud Spire'];

// A signature passive is one duel modifier on the rival's side: [field, suit, amount, text].
const R = (id, name, title, favour, commit, gild, passive) => ({
  id,
  name,
  title,
  act: Math.floor(id / 6),
  favour,
  commit,
  gild,
  passive: { field: passive[0], suit: passive[1], amount: passive[2], text: passive[3] },
  life: 20 + Math.floor(id / 6) * 5 + (id % 6),
});

export const RIVALS = [
  R(0, 'Captain Maren', 'The Tidewright', ['tide'], 4, 0, ['suitPower', 'tide', 1, 'Her Tide cards +1']),
  R(1, 'Old Gull Tobin', 'The Patient Net', ['leaf'], 3, 0, ['crownBonus', 'leaf', 2, 'His Leaf 7+ cards +2']),
  R(2, 'Net-Weaver Isla', 'The Knotted Red', ['spark'], 4, 1, ['flushBonus', 'spark', 2, 'Her Spark flushes +2']),
  R(3, 'Harbormaster Brask', 'Keeper of the Pier', ['sun', 'tide'], 5, 1, ['winDamage', 'sun', 1, 'Lanes he wins with Sun +1 dmg']),
  R(4, 'Pearl Diver Suri', 'The Deep Breath', ['tide', 'leaf'], 4, 1, ['counterBonus', 'tide', 1, 'Her Tide counters +1']),
  R(5, 'Lamplighter Odo', 'The Late Flame', ['spark', 'sun'], 4, 1, ['suitPower', 'spark', 1, 'His Spark cards +1']),
  R(6, 'Tilesmith Oda', 'The Kiln Hand', ['sun'], 4, 1, ['suitPower', 'sun', 1, 'Her Sun cards +1']),
  R(7, 'Lantern Twins', 'Rue & Fen', ['spark', 'leaf'], 5, 2, ['flushBonus', 'leaf', 2, 'Their Leaf flushes +2']),
  R(8, 'Sweep Pell', 'The Soot Kite', ['leaf'], 5, 2, ['counterBonus', 'leaf', 1, 'His Leaf counters +1']),
  R(9, 'Duchess Ombra', 'Roof Matriarch', ['tide', 'sun'], 5, 2, ['crownBonus', 'tide', 2, 'Her Tide 7+ cards +2']),
  R(10, 'Clockkeeper Hale', 'The Twelfth Bell', ['sun', 'leaf'], 5, 2, ['winDamage', 'leaf', 1, 'Lanes he wins with Leaf +1 dmg']),
  R(11, 'Kiln-Mother Tessaly', 'The Banked Fire', ['spark'], 5, 3, ['crownBonus', 'spark', 2, 'Her Spark 7+ cards +2']),
  R(12, 'Bellringer Vesk', 'The Storm Bell', ['sun', 'spark'], 5, 3, ['counterBonus', 'sun', 1, 'His Sun counters +1']),
  R(13, 'Stormcaller Nyra', 'Eye of the Gale', ['spark'], 6, 3, ['counterBonus', 'spark', 2, 'Her Spark counters +2']),
  R(14, 'The Crane Abbot', 'Still Wing', ['leaf', 'tide'], 6, 4, ['suitPower', 'leaf', 1, 'His Leaf cards +1']),
  R(15, 'Mistral Knight Corvin', 'Lance of the Gust', ['sun'], 6, 4, ['winDamage', 'sun', 2, 'Lanes he wins with Sun +2 dmg']),
  R(16, 'Oracle Wen', 'The Veiled Eye', ['tide', 'spark'], 6, 4, ['flushBonus', 'tide', 2, 'Her Tide flushes +2']),
  R(17, 'Sky Queen Aurelle', 'Crown of the Spire', ['tide', 'sun', 'spark'], 6, 5, ['suitPower', 'spark', 1, 'Her Spark cards +1']),
];

// The rival's own duel modifiers, built from their signature passive.
export function rivalMods(rival) {
  const mods = emptyMods();
  const p = rival.passive;
  if (p && mods[p.field]) mods[p.field][p.suit] += p.amount;
  return mods;
}
