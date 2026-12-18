// Twenty-four Rooftop Winds; each duel deals one fresh wind rule to every lane.

const suitW = (s) => (c) => (c.suit === s ? 1 : 0);
const pairW = (a, b) => (c) => (c.suit === a || c.suit === b ? 1 : 0);

export const WINDS = [
  { id: 'sun-gust', name: 'Sun Gust', text: 'Sun cards +1', power: suitW('sun') },
  { id: 'high-tide', name: 'High Tide', text: 'Tide cards +1', power: suitW('tide') },
  { id: 'dry-heat', name: 'Dry Heat', text: 'Spark cards +1', power: suitW('spark') },
  { id: 'green-breeze', name: 'Green Breeze', text: 'Leaf cards +1', power: suitW('leaf') },
  { id: 'updraft', name: 'Updraft', text: 'Cards 7+ get +1', power: (c) => (c.value >= 7 ? 1 : 0) },
  { id: 'low-wind', name: 'Low Wind', text: 'Cards 1-3 get +2', power: (c) => (c.value <= 3 ? 2 : 0) },
  { id: 'crosswind', name: 'Crosswind', text: 'Counters +2 more', counterDelta: 2 },
  { id: 'doldrums', name: 'Doldrums', text: 'No claims here', noClaim: true },
  { id: 'double-stakes', name: 'Double Stakes', text: 'Damage x2 here', damageMult: 2 },
  { id: 'soft-landing', name: 'Soft Landing', text: 'Damage halved', damageMult: 0.5 },
  { id: 'flock-wind', name: 'Flock Wind', text: 'Flushes +2 more', flushDelta: 2 },
  { id: 'echo-gulch', name: 'Echo Gulch', text: 'Twin Echo +2 more', echoDelta: 2 },
  { id: 'lone-kite', name: 'Lone Kite', text: 'Lone card +3', power: (c, side) => (side.length === 1 ? 3 : 0) },
  { id: 'gale', name: 'Gale', text: 'Best card +2', bestBonus: 2 },
  { id: 'pennant', name: 'Pennant', text: 'Winner heals 2', winHeal: 2 },
  { id: 'thermals', name: 'Thermals', text: 'Odd values +1', power: (c) => (c.value % 2 === 1 ? 1 : 0) },
  { id: 'still-air', name: 'Still Air', text: 'Even values +1', power: (c) => (c.value % 2 === 0 ? 1 : 0) },
  { id: 'bell-tower', name: 'Bell Tower', text: 'Winner +1 Seal', winSeal: 1 },
  { id: 'riptide', name: 'Riptide', text: 'Counters +1 more', counterDelta: 1 },
  { id: 'squall', name: 'Squall', text: 'Best card +3', bestBonus: 3 },
  { id: 'lantern-night', name: 'Lantern Night', text: 'Sun & Spark +1', power: pairW('sun', 'spark') },
  { id: 'tidepool', name: 'Tidepool', text: 'Tide & Leaf +1', power: pairW('tide', 'leaf') },
  { id: 'sea-fog', name: 'Sea Fog', text: 'Cards 4-6 get +1', power: (c) => (c.value >= 4 && c.value <= 6 ? 1 : 0) },
  { id: 'kite-festival', name: 'Kite Festival', text: 'All cards +1', power: () => 1 },
];

export const windById = (id) => WINDS.find((w) => w.id === id) || WINDS[0];
export const dealWinds = (rng) => rng.sample(WINDS, 3).map((w) => w.id);
export const windPower = (wind, card, side) => (wind.power ? wind.power(card, side) : 0);
