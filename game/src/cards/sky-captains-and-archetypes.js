// The sixteen kite-guild archetypes (each noun is one painted motif) and the
// three playable Sky Captains whose passives bend a duel's rules.

export const ARCHETYPES = [
  'Swallowtail', 'Windsock', 'Wind-Spool', 'Storm Bell', 'Crane', 'Dragonfly', 'Sun-Disc', 'Wind-Lantern',
  'Wave Banner', 'Star-Kite', 'Box Kite', 'Folding Fan', 'Koi Streamer', 'Owl Kite', 'Delta Kite', 'Paper Dragon',
];

// Each captain names one suit and one passive written as a duel modifier.
export const CAPTAINS = [
  {
    id: 'kestrel',
    name: 'Kestrel',
    title: 'Harbor Flyer',
    suit: 'tide',
    passive: 'Tide cards cost 1 less',
    apply: (mods) => {
      mods.costCut.tide += 1;
    },
  },
  {
    id: 'saffron',
    name: 'Saffron',
    title: 'Sun Weaver',
    suit: 'sun',
    passive: 'Sun counters +1 more',
    apply: (mods) => {
      mods.counterBonus.sun += 1;
    },
  },
  {
    id: 'bram',
    name: 'Bram',
    title: 'Ridge Warden',
    suit: 'leaf',
    passive: 'Leaf cards +1 power',
    apply: (mods) => {
      mods.suitPower.leaf += 1;
    },
  },
];

export function captainById(id) {
  return CAPTAINS.find((c) => c.id === id) || CAPTAINS[0];
}

// Returns a copy of the mods with the captain's passive folded in.
export function withCaptain(mods, captainId) {
  const copy = JSON.parse(JSON.stringify(mods));
  captainById(captainId).apply(copy);
  return copy;
}

// Cycles to the next captain on the title screen.
export function nextCaptain(captainId) {
  const i = CAPTAINS.findIndex((c) => c.id === captainId);
  return CAPTAINS[(i + 1) % CAPTAINS.length].id;
}
