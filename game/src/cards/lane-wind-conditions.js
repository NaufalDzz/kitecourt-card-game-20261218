// Twenty-four Rooftop Winds; each duel deals one fresh wind rule to every lane.

const suitWind = (suit) => (card) => (card.suit === suit ? 1 : 0);
const pairWind = (a, b) => (card) => (card.suit === a || card.suit === b ? 1 : 0);

export const WINDS = [
  { id: 'sun-gust', name: 'Sun Gust', text: 'Sun cards +1', power: suitWind('sun') },
  { id: 'high-tide', name: 'High Tide', text: 'Tide cards +1', power: suitWind('tide') },
  { id: 'dry-heat', name: 'Dry Heat', text: 'Spark cards +1', power: suitWind('spark') },
  { id: 'green-breeze', name: 'Green Breeze', text: 'Leaf cards +1', power: suitWind('leaf') },
  { id: 'updraft', name: 'Updraft', text: 'Cards 7+ get +1', power: (c) => (c.value >= 7 ? 1 : 0) },
  { id: 'low-wind', name: 'Low Wind', text: 'Cards 1-3 get +2', power: (c) => (c.value <= 3 ? 2 : 0) },
  { id: 'crosswind', name: 'Crosswind', text: 'Counters +2 more', counterDelta: 2 },
  { id: 'doldrums', name: 'Doldrums', text: 'No claims here', noClaim: true },
  { id: 'double-stakes', name: 'Double Stakes', text: 'Damage x2 here', damageMult: 2 },
  { id: 'soft-landing', name: 'Soft Landing', text: 'Damage halved here', damageMult: 0.5 },
  { id: 'flock-wind', name: 'Flock Wind', text: 'Flushes +2 more', flushDelta: 2 },
  { id: 'echo-gulch', name: 'Echo Gulch', text: 'Twin Echo +2 more', echoDelta: 2 },
  { id: 'lone-kite', name: 'Lone Kite', text: 'A lone card +3', power: (c, side) => (side.length === 1 ? 3 : 0) },
  { id: 'gale', name: 'Gale', text: 'Best card each side +2', bestBonus: 2 },
  { id: 'pennant', name: 'Pennant', text: 'Winner heals 2', winHeal: 2 },
  { id: 'thermals', name: 'Thermals', text: 'Odd values +1', power: (c) => (c.value % 2 === 1 ? 1 : 0) },
  { id: 'still-air', name: 'Still Air', text: 'Even values +1', power: (c) => (c.value % 2 === 0 ? 1 : 0) },
  { id: 'bell-tower', name: 'Bell Tower', text: 'Winner gains a Seal', winSeal: 1 },
  { id: 'riptide', name: 'Riptide', text: 'Counters +1 more', counterDelta: 1 },
  { id: 'squall', name: 'Squall', text: 'Best card each side +3', bestBonus: 3 },
  { id: 'lantern-night', name: 'Lantern Night', text: 'Sun & Spark +1', power: pairWind('sun', 'spark') },
  { id: 'tidepool', name: 'Tidepool', text: 'Tide & Leaf +1', power: pairWind('tide', 'leaf') },
  { id: 'sea-fog', name: 'Sea Fog', text: 'Cards 4-6 get +1', power: (c) => (c.value >= 4 && c.value <= 6 ? 1 : 0) },
  { id: 'kite-festival', name: 'Kite Festival', text: 'Gilded cards +2', power: (c) => (c.gilded ? 2 : 0) },
];

export function windById(id) {
  return WINDS.find((w) => w.id === id) || WINDS[0];
}

// Three distinct winds for one duel.
export function dealWinds(rng) {
  return rng.sample(WINDS, 3).map((w) => w.id);
}

export function windPower(wind, card, side) {
  return wind.power ? wind.power(card, side) : 0;
}
