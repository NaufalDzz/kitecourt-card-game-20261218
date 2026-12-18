// 720-card catalog (180 per suit, 16 motifs), 12 abilities, 1,440 Gilded forms.

import { SUIT_IDS } from './suit-colour-and-shape.js';
import { ARCHETYPES } from './sky-captains-and-archetypes.js';

export const ABILITIES = [
  ['peek', 'Peek', 'Reveals veiled kites'], ['swap', 'Swap', '+2 vs a higher kite'],
  ['draw', 'Draw', 'Draw 1 next round'], ['guard', 'Guard', 'Lost lane -3 damage'],
  ['gust', 'Gust', 'Allies here +1'], ['anchor', 'Anchor', 'Wins ties here'],
  ['snip', 'Snip', 'Rival best here -2'], ['tailwind', 'Tailwind', 'Other lanes +1'],
  ['echo', 'Echo', '+half your best ally'], ['mend', 'Mend', 'Heal 2 life'],
  ['feint', 'Feint', '+3 vs more kites'], ['gild', 'Gild', 'Claims reach +2'],
].map(([id, name, text]) => ({ id, name, text }));

const ADJECTIVES = {
  sun: ['Dawn', 'Brass', 'Noon', 'Amber', 'Marigold', 'Gilt', 'Solstice', 'Ochre', 'Saffron', 'Radiant', 'Citrine', 'Zenith'],
  tide: ['Harbor', 'Brine', 'Pearl', 'Lagoon', 'Mist', 'Shoal', 'Coral', 'Fjord', 'Pelagic', 'Surge', 'Estuary', 'Azure'],
  spark: ['Ember', 'Cinder', 'Flare', 'Lantern', 'Comet', 'Pyre', 'Ash', 'Brazier', 'Kindle', 'Singe', 'Hearth', 'Crimson'],
  leaf: ['Willow', 'Fern', 'Moss', 'Bamboo', 'Juniper', 'Cedar', 'Clover', 'Canopy', 'Briar', 'Sage', 'Lichen', 'Verdant'],
};

export const PER_SUIT = 180;
export const costFor = (v) => Math.max(1, Math.min(5, Math.ceil(v / 2)));

export const CATALOG = SUIT_IDS.flatMap((suit, si) =>
  Array.from({ length: PER_SUIT }, (_, k) => {
    const value = (k % 9) + 1;
    const motif = k % ARCHETYPES.length;
    return {
      id: `${suit}-${k}`, suit, value, cost: costFor(value),
      ability: ABILITIES[(k * 5 + si * 3) % ABILITIES.length].id,
      motif, name: `${ADJECTIVES[suit][Math.floor(k / ARCHETYPES.length)]} ${ARCHETYPES[motif]}`, gilded: false,
    };
  }),
);

export const abilityOf = (card) => ABILITIES.find((a) => a.id === card.ability);
export const gild = (card) => ({ ...card, id: `${card.id}-g`, gilded: true, name: `Gilded ${card.name}` });
export const cardPower = (card) => card.value + (card.gilded ? 1 : 0);
export const FULL_CODEX = CATALOG.concat(CATALOG.map(gild));

let uidCounter = 0;
export const instance = (card) => ({ ...card, uid: (uidCounter += 1) });

export function buildDeck(rng, favour = [], size = 18, gildCount = 0) {
  const pool = CATALOG.flatMap((c) => (favour.includes(c.suit) ? [c, c, c] : [c]));
  const chosen = [];
  const seen = new Set();
  while (chosen.length < size) {
    const c = rng.pick(pool);
    if (seen.has(c.id)) continue;
    seen.add(c.id);
    chosen.push(c);
  }
  return rng.shuffle(chosen.map((c, i) => instance(i < gildCount ? gild(c) : c)));
}
