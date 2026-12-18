// Sixty Campaign Boons (15 charms x 4 suits) and the duel modifiers they fold into.

import { SUIT_IDS, SUITS } from './suit-colour-and-shape.js';

export function emptyMods() {
  const z = () => ({ sun: 0, tide: 0, spark: 0, leaf: 0 });
  return {
    suitPower: z(), counterBonus: z(), costCut: z(), claimHeal: z(),
    flushBonus: z(), claimSeal: z(), winDamage: z(), crownBonus: z(), extraCards: [],
  };
}

const TEMPLATES = [
  ['Silk', (n) => `${n} cards +1 power`, (m, s) => { m.suitPower[s] += 1; }],
  ['Banner', (n) => `${n} counters +1 more`, (m, s) => { m.counterBonus[s] += 1; }],
  ['Reel', (n) => `Add 2 Gilded ${n} cards`, (m, s) => { m.extraCards.push(s, s); }],
  ['Lantern', (n) => `${n} cards cost 1 less`, (m, s) => { m.costCut[s] += 1; }],
  ['Charm', (n) => `${n} claims heal 2`, (m, s) => { m.claimHeal[s] += 2; }],
  ['Drum', (n) => `${n} flushes +2 more`, (m, s) => { m.flushBonus[s] += 2; }],
  ['Seal', (n) => `${n} claims +1 Seal`, (m, s) => { m.claimSeal[s] += 1; }],
  ['Ribbon', (n) => `Lanes won with ${n} +1 dmg`, (m, s) => { m.winDamage[s] += 1; }],
  ['Crown', (n) => `${n} 7+ cards +2 power`, (m, s) => { m.crownBonus[s] += 2; }],
  ['Kite', (n) => `+1 Gilded ${n}, claims +1 Seal`, (m, s) => { m.extraCards.push(s); m.claimSeal[s] += 1; }],
  ['Compass', (n) => `${n} counters +1, flushes +1`, (m, s) => { m.counterBonus[s] += 1; m.flushBonus[s] += 1; }],
  ['Bell', (n) => `${n} 7+ +1, wins +1 dmg`, (m, s) => { m.crownBonus[s] += 1; m.winDamage[s] += 1; }],
  ['Tassel', (n) => `${n} cards +1, claims +1 Seal`, (m, s) => { m.suitPower[s] += 1; m.claimSeal[s] += 1; }],
  ['Spool', (n) => `${n} flushes +1, claims heal 1`, (m, s) => { m.flushBonus[s] += 1; m.claimHeal[s] += 1; }],
  ['Pennon', (n) => `${n} counters +1, wins +1 dmg`, (m, s) => { m.counterBonus[s] += 1; m.winDamage[s] += 1; }],
];

const MOTIFS = [12, 8, 2, 7, 13, 10, 6, 1, 15, 9, 14, 3, 0, 4, 11];

export const BOONS = SUIT_IDS.flatMap((suit) =>
  TEMPLATES.map(([key, text, apply], i) => ({
    id: `${suit}-${key.toLowerCase()}`,
    index: i,
    motif: MOTIFS[i],
    suit,
    name: `${SUITS[suit].name} ${key}`,
    text: text(SUITS[suit].name),
    apply: (mods) => apply(mods, suit),
  })),
);

export function modsFromBoons(boonIds) {
  const mods = emptyMods();
  for (const id of boonIds) BOONS.find((b) => b.id === id)?.apply(mods);
  return mods;
}

export function offerBoons(rng, owned) {
  return rng.sample(BOONS.filter((b) => !owned.includes(b.id)), 3);
}
