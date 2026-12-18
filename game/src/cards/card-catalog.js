// The 144-card catalog (36 per suit), its 12 abilities, Gilded forms and deck building.

import { SUIT_IDS } from './suit-colour-and-shape.js';

export const ABILITIES = [
  { id: 'peek', name: 'Peek', text: 'Reveals veiled cards here' },
  { id: 'swap', name: 'Swap', text: '+2 if facing a higher card' },
  { id: 'draw', name: 'Draw', text: 'Draw 1 next round' },
  { id: 'guard', name: 'Guard', text: 'Lost lane hurts 3 less' },
  { id: 'gust', name: 'Gust', text: 'Allies here +1' },
  { id: 'anchor', name: 'Anchor', text: 'Wins ties here' },
  { id: 'snip', name: 'Snip', text: 'Rival best here -2' },
  { id: 'tailwind', name: 'Tailwind', text: 'Other lanes +1' },
  { id: 'echo', name: 'Echo', text: '+half your best ally' },
  { id: 'mend', name: 'Mend', text: 'Heal 2 life' },
  { id: 'feint', name: 'Feint', text: '+3 if outnumbered' },
  { id: 'gild', name: 'Gild', text: 'Claims come easier (+2)' },
];

// Twelve kite-guild nouns; each noun's index is also its illustration motif.
export const ARCHETYPES = [
  'Swallowtail', 'Windsock', 'Wind-Spool', 'Storm Bell', 'Crane', 'Dragonfly',
  'Sun-Disc', 'Wind-Lantern', 'Wave Banner', 'Star-Kite', 'Box Kite', 'Folding Fan',
];

const ADJECTIVES = {
  sun: ['Dawn', 'Brass', 'Noon', 'Amber', 'Halo', 'Marigold'],
  tide: ['Harbor', 'Brine', 'Pearl', 'Surf', 'Mist', 'Lagoon'],
  spark: ['Ember', 'Cinder', 'Flare', 'Lantern', 'Blaze', 'Comet'],
  leaf: ['Willow', 'Fern', 'Moss', 'Bamboo', 'Clover', 'Juniper'],
};

export function costFor(value) {
  return Math.max(1, Math.min(5, Math.ceil(value / 2)));
}

function buildCatalog() {
  const cards = [];
  SUIT_IDS.forEach((suit, si) => {
    for (let k = 0; k < 36; k += 1) {
      const value = (k % 9) + 1;
      const archetype = k % 12;
      const adjective = Math.floor(k / 12) * 2 + (k % 2);
      cards.push({
        id: `${suit}-${k}`,
        suit,
        value,
        cost: costFor(value),
        ability: ABILITIES[(k * 5 + si * 3) % 12].id,
        archetype,
        name: `${ADJECTIVES[suit][adjective]} ${ARCHETYPES[archetype]}`,
        motif: archetype,
        variant: Math.floor(k / 12) % 3,
        gilded: false,
      });
    }
  });
  return cards;
}

export const CATALOG = buildCatalog();

export function abilityOf(card) {
  return ABILITIES.find((a) => a.id === card.ability);
}

// A Gilded form plays at +1 power and wears a gold frame.
export function gild(card) {
  return { ...card, id: `${card.id}-g`, gilded: true, name: `Gilded ${card.name.split(' ').slice(1).join(' ')}` };
}

export function cardPower(card) {
  return card.value + (card.gilded ? 1 : 0);
}

export const FULL_CODEX = CATALOG.concat(CATALOG.map(gild));
export const CARDS = CATALOG;

let uidCounter = 0;

export function instance(card) {
  uidCounter += 1;
  return { ...card, uid: uidCounter };
}

// A deck leans toward its favoured suits but always holds every suit.
export function buildDeck(rng, favour = [], size = 18, gildCount = 0) {
  const weighted = [];
  for (const card of CATALOG) {
    const weight = favour.includes(card.suit) ? 3 : 1;
    for (let i = 0; i < weight; i += 1) weighted.push(card);
  }
  const chosen = [];
  const seen = new Set();
  while (chosen.length < size) {
    const card = rng.pick(weighted);
    if (seen.has(card.id)) continue;
    seen.add(card.id);
    chosen.push(card);
  }
  const deck = chosen.map((c, i) => instance(i < gildCount ? gild(c) : c));
  return rng.shuffle(deck);
}
