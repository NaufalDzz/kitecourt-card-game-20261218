// Twelve named rivals across three acts, and the 36 campaign boons you draft on victory.

import { SUIT_IDS, SUITS } from './suit-colour-and-shape.js';

export const ACTS = ['Harbor Pier', 'Terracotta Roofs', 'Cloud Spire'];

const R = (id, name, title, favour, commit, gild, style, tip) => ({
  id,
  name,
  title,
  act: Math.floor(id / 4),
  favour,
  commit,
  gild,
  style,
  tip,
  life: 20 + Math.floor(id / 4) * 5 + (id % 4) * 2,
});

export const RIVALS = [
  R(0, 'Captain Maren', 'The Tidewright', ['tide'], 4, 0, 'Floods one lane with Tide', 'Lead with Sun where she stacks Tide'),
  R(1, 'Old Gull Tobin', 'The Patient Net', ['leaf'], 3, 0, 'Few cards, heavy Leaf', 'Spark burns his Leaf: claim it'),
  R(2, 'Net-Weaver Isla', 'The Knotted Red', ['spark'], 4, 1, 'Spreads Spark thin', 'Tide douses her Spark in every lane'),
  R(3, 'Harbormaster Brask', 'Keeper of the Pier', ['sun', 'tide'], 5, 1, 'Sun walls, Tide backup', 'Leaf shades his Sun walls'),
  R(4, 'Tilesmith Oda', 'The Kiln Hand', ['sun'], 4, 1, 'Stacks hot Sun tiles', 'Bring Leaf to shade her Sun'),
  R(5, 'Lantern Twins', 'Rue & Fen', ['spark', 'leaf'], 5, 2, 'Pairs for Twin Echo', 'Split her pairs: claim one with Tide'),
  R(6, 'Sweep Pell', 'The Soot Kite', ['leaf'], 5, 2, 'Squadron Leaf flushes', 'Spark burns his Leaf flush'),
  R(7, 'Duchess Saffron', 'Roof Matriarch', ['tide', 'sun'], 5, 2, 'Rich Gilded Tide', 'Sun dries her Gilded Tide'),
  R(8, 'Bellringer Vesk', 'The Storm Bell', ['sun', 'spark'], 5, 3, 'Wind Runs in Sun', 'Leaf breaks his Sun run'),
  R(9, 'Stormcaller Nyra', 'Eye of the Gale', ['spark'], 6, 3, 'All-in Spark storms', 'Tide douses her storm: hold Tide'),
  R(10, 'The Crane Abbot', 'Still Wing', ['leaf', 'tide'], 6, 4, 'Guards and Anchors', 'Spark first, then Sun on his Tide'),
  R(11, 'Sky Queen Aurelle', 'Crown of the Spire', ['tide', 'sun', 'spark'], 6, 5, 'Adapts every round', 'Read her tell: counter her heaviest lane'),
];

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
  { key: 'Silk', text: (n) => `${n} cards +1 power`, apply: (m, s) => { m.suitPower[s] += 1; } },
  { key: 'Banner', text: (n) => `${n} counters +1 more`, apply: (m, s) => { m.counterBonus[s] += 1; } },
  { key: 'Reel', text: (n) => `Add 2 Gilded ${n} cards`, apply: (m, s) => { m.extraCards.push(s, s); } },
  { key: 'Lantern', text: (n) => `${n} cards cost 1 less`, apply: (m, s) => { m.costCut[s] += 1; } },
  { key: 'Charm', text: (n) => `${n} claims heal 2`, apply: (m, s) => { m.claimHeal[s] += 2; } },
  { key: 'Drum', text: (n) => `${n} flushes +2 more`, apply: (m, s) => { m.flushBonus[s] += 2; } },
  { key: 'Seal', text: (n) => `${n} claims +1 Seal`, apply: (m, s) => { m.claimSeal[s] += 1; } },
  { key: 'Ribbon', text: (n) => `Lanes won with ${n} +1 dmg`, apply: (m, s) => { m.winDamage[s] += 1; } },
  { key: 'Crown', text: (n) => `${n} 7+ cards +2 power`, apply: (m, s) => { m.crownBonus[s] += 2; } },
];

export const BOONS = SUIT_IDS.flatMap((suit) =>
  TEMPLATES.map((t, i) => ({
    id: `${suit}-${t.key.toLowerCase()}`,
    index: i,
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
