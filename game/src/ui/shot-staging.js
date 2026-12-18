// Deterministic ?shot= scenes built from the real rules engine and renderer.

import { createDuel } from '../core/duel-state.js';
import { newCampaign } from '../core/campaign-progress.js';
import { CATALOG, instance } from '../cards/card-catalog.js';
import { RIVALS } from '../cards/coastal-rivals-roster.js';
import { BOONS, emptyMods } from '../cards/campaign-boons.js';
import { withCaptain } from '../cards/sky-captains-and-archetypes.js';
import { computeRead, intentText } from '../ai/rival-intent-and-reads.js';
import { instantClaimFlight } from '../feel/clash-reveal-choreography.js';

const FROZEN_T = 20000;

function card(suit, value, k = 0, extra = {}) {
  const bad = new Set(['echo', 'snip', 'swap', 'feint', 'gust', 'tailwind']);
  const all = CATALOG.filter((c) => c.suit === suit && c.value === value);
  const m = all.filter((c) => !bad.has(c.ability));
  const pool = m.length ? m : all;
  return Object.assign(instance(pool[k % pool.length]), extra);
}

const baseDuel = (id, seed, mods = emptyMods()) =>
  createDuel({ rival: RIVALS[id], mods, seed, mode: 'campaign', captain: 'kestrel' });

function stageTable(app, seed) {
  const mods = withCaptain(emptyMods(), 'kestrel');
  const duel = baseDuel(17, seed, mods);
  Object.assign(duel, { round: 5, windMax: 8, winds: ['sun-gust', 'pennant', 'thermals'] });
  duel.lanes = [
    { foe: [card('tide', 6, 1)], you: [card('sun', 4, 2)] },
    { foe: [card('sun', 6, 3, { veiled: true }), card('spark', 7, 2)], you: [card('tide', 4, 3)] },
    { foe: [card('sun', 7, 1)], you: [card('leaf', 3, 1)] },
  ];
  duel.lanes.forEach((l) => l.foe.forEach((c, slot) => { c.slot = slot; }));
  duel.you.hand = [card('leaf', 6, 0), card('spark', 2, 3), card('tide', 6, 2), card('sun', 6, 1), card('spark', 5, 4)];
  duel.foe.hand = [card('sun', 2), card('tide', 3), card('leaf', 5), card('spark', 9)];
  const spent = duel.lanes.flatMap((l) => l.you).reduce((n, c) => n + Math.max(1, c.cost - mods.costCut[c.suit]), 0);
  duel.wind = duel.windMax - spent;
  duel.lastSuitCounts = { sun: 0, tide: 2, spark: 1, leaf: 0 };
  duel.read = computeRead(duel.lastSuitCounts);
  duel.intent = intentText(duel);
  Object.assign(duel.you, { life: 21, seals: 2 });
  duel.foe.life = 14;
  duel.you.discard = CATALOG.filter((c) => c.value % 3 === 1).slice(0, 9).map(instance);
  instantClaimFlight(duel, 0, 0, FROZEN_T - 1100 * 0.89, 0);
  Object.assign(app, { duel, screen: 'table', selected: 2, previewLane: 1, hovered: -1 });
}

function stageVictory(app, seed) {
  const duel = baseDuel(17, seed);
  duel.you.life = 24;
  duel.foe.life = 0;
  Object.assign(duel.stats, { rounds: 6, dealt: 41, taken: 3, claims: 6, chains: 3, combos: 11, sweeps: 1, bestHit: 16 });
  const campaign = newCampaign(seed, 'kestrel');
  campaign.rivalIndex = 17;
  campaign.offer = ['tide-banner', 'sun-bell', 'spark-lantern'].map((id) => BOONS.find((b) => b.id === id));
  Object.assign(app, { campaign, duel, stars: 3, picked: 1, screen: 'victory' });
}

function stageDefeat(app, seed) {
  const duel = baseDuel(13, seed);
  duel.you.life = 0;
  duel.foe.life = 9;
  Object.assign(duel.stats, {
    rounds: 6, dealt: 27, taken: 24, claims: 2, chains: 1, combos: 4, sweeps: 0, bestHit: 7,
    swing: { diff: 9, taken: 9, round: 4, lane: 1, gap: 12, foePower: 20, youPower: 8, foeCard: card('spark', 8, 2), youCard: card('leaf', 6, 3) },
    yourSuitTotals: { sun: 2, tide: 1, spark: 2, leaf: 6 },
    lastFoe: [card('spark', 9, 1), card('spark', 8, 2), card('sun', 7, 0)],
  });
  Object.assign(app, { duel, mode: 'campaign', screen: 'defeat' });
}

export function stageShot(app, shot, seed) {
  app.frozenT = FROZEN_T;
  if (shot === 'table') stageTable(app, seed);
  else if (shot === 'victory') stageVictory(app, seed);
  else if (shot === 'defeat') stageDefeat(app, seed);
  else {
    app.campaign = newCampaign(seed, 'kestrel');
    app.campaign.rivalIndex = 5;
    app.screen = 'title';
  }
}
