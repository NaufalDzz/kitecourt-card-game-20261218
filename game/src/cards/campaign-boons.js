// The 48 Campaign Boons (12 charms x 4 suits) drafted after each victory,
// and the duel modifiers they fold into.

import { SUIT_IDS, SUITS } from './suit-colour-and-shape.js';

export function emptyMods() {
  const perSuit = () => ({ sun: 0, tide: 0, spark: 0, leaf: 0 });
  return {
    suitPower: perSuit(),
    counterBonus: perSuit(),
    costCut: perSuit(),
    claimHeal: perSuit(),
    flushBonus: perSuit(),
    claimSeal: perSuit(),
    winDamage: perSuit(),
    crownBonus: perSuit(),
    extraCards: [],
  };
}

const TEMPLATES = [
  { key: 'Silk', text: (n) => `${n} cards +1 power`, apply: (m, s) => m.suitPower[s]++ },
  { key: 'Banner', text: (n) => `${n} counters +1 more`, apply: (m, s) => m.counterBonus[s]++ },
  { key: 'Reel', text: (n) => `Add 2 Gilded ${n} cards`, apply: (m, s) => m.extraCards.push(s, s) },
  { key: 'Lantern', text: (n) => `${n} cards cost 1 less`, apply: (m, s) => m.costCut[s]++ },
  { key: 'Charm', text: (n) => `${n} claims heal 2`, apply: (m, s) => (m.claimHeal[s] += 2) },
  { key: 'Drum', text: (n) => `${n} flushes +2 more`, apply: (m, s) => (m.flushBonus[s] += 2) },
  { key: 'Seal', text: (n) => `${n} claims +1 Seal`, apply: (m, s) => m.claimSeal[s]++ },
  { key: 'Ribbon', text: (n) => `Lanes won with ${n} +1 dmg`, apply: (m, s) => m.winDamage[s]++ },
  { key: 'Crown', text: (n) => `${n} 7+ cards +2 power`, apply: (m, s) => (m.crownBonus[s] += 2) },
  {
    key: 'Kite',
    text: (n) => `+1 Gilded ${n} card, claims +1 Seal`,
    apply: (m, s) => {
      m.extraCards.push(s);
      m.claimSeal[s] += 1;
    },
  },
  {
    key: 'Compass',
    text: (n) => `${n} counters +1, flushes +1`,
    apply: (m, s) => {
      m.counterBonus[s] += 1;
      m.flushBonus[s] += 1;
    },
  },
  {
    key: 'Bell',
    text: (n) => `${n} 7+ cards +1, wins +1 dmg`,
    apply: (m, s) => {
      m.crownBonus[s] += 1;
      m.winDamage[s] += 1;
    },
  },
];

// Each charm is painted with the kite motif its name evokes (Banner -> Wave Banner, Bell -> Storm Bell).
const MOTIFS = [12, 8, 2, 7, 13, 10, 6, 1, 15, 9, 14, 3];

export const BOONS = SUIT_IDS.flatMap((suit) =>
  TEMPLATES.map((t, i) => ({
    id: `${suit}-${t.key.toLowerCase()}`,
    index: i,
    motif: MOTIFS[i],
    suit,
    name: `${SUITS[suit].name} ${t.key}`,
    text: t.text(SUITS[suit].name),
    apply: (mods) => t.apply(mods, suit),
  })),
);

export function modsFromBoons(boonIds) {
  const mods = emptyMods();
  for (const id of boonIds) {
    const boon = BOONS.find((b) => b.id === id);
    if (boon) boon.apply(mods);
  }
  return mods;
}

// Offers 3 distinct boons, never repeating ones already owned.
export function offerBoons(rng, owned) {
  const open = BOONS.filter((b) => !owned.includes(b.id));
  return rng.sample(open, 3);
}
