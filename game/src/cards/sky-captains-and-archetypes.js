// Sixteen kite-guild archetypes (1:1 painted motifs) and three playable Sky Captains.

export const ARCHETYPES = [
  'Swallowtail', 'Windsock', 'Wind-Spool', 'Storm Bell', 'Crane', 'Dragonfly', 'Sun-Disc', 'Wind-Lantern',
  'Wave Banner', 'Star-Kite', 'Box Kite', 'Folding Fan', 'Koi Streamer', 'Owl Kite', 'Delta Kite', 'Paper Dragon',
];

export const CAPTAINS = [
  { id: 'kestrel', name: 'Kestrel', title: 'Harbor Flyer', suit: 'tide', passive: 'Tide cards cost 1 less', apply: (m) => { m.costCut.tide += 1; } },
  { id: 'saffron', name: 'Saffron', title: 'Sun Weaver', suit: 'sun', passive: 'Sun counters +1 more', apply: (m) => { m.counterBonus.sun += 1; } },
  { id: 'bram', name: 'Bram', title: 'Ridge Warden', suit: 'leaf', passive: 'Leaf cards +1 power', apply: (m) => { m.suitPower.leaf += 1; } },
];

export const captainById = (id) => CAPTAINS.find((c) => c.id === id) || CAPTAINS[0];

export function withCaptain(mods, captainId) {
  const copy = JSON.parse(JSON.stringify(mods));
  captainById(captainId).apply(copy);
  return copy;
}

export function nextCaptain(captainId) {
  const i = CAPTAINS.findIndex((c) => c.id === captainId);
  return CAPTAINS[(i + 1) % CAPTAINS.length].id;
}
