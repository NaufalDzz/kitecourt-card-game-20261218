// Deterministic ?shot= scenes built from the real rules engine and renderer:
// table (mid counter-claim flip), title, victory (boon draft) and defeat.

import { createDuel, clash } from '../core/duel-state.js';
import { newCampaign } from '../core/campaign-progress.js';
import { CATALOG, instance } from '../cards/card-catalog.js';
import { RIVALS, BOONS, emptyMods } from '../cards/campaign-rivals-and-boons.js';
import { launchFlight } from '../feel/cards-slide-flip-and-snap.js';
import { bestPlay, hintText } from '../rules/turn-plan-and-hint-preview.js';
import { laneSlot } from '../stage/wheel-and-lanes-view.js';

const FROZEN_T = 20000;

function card(suit, value, k = 0) {
  return instance(CATALOG.filter((c) => c.suit === suit && c.value === value)[k]);
}

function baseDuel(rivalId, seed) {
  return createDuel({ rival: RIVALS[rivalId], mods: emptyMods(), seed, mode: 'campaign' });
}

function stageTable(app, seed) {
  const duel = baseDuel(11, seed);
  duel.round = 4;
  duel.windMax = 6;
  duel.winds = ['sun-gust', 'flock-wind', 'thermals'];
  duel.lastSuitCounts = { sun: 0, tide: 2, spark: 1, leaf: 0 };
  duel.read = { suit: 'tide', bring: 'sun', count: 2, text: '2x Tide last round, brings Sun' };
  duel.intent = 'Aurelle commits 6 cards, heaviest at Clock Roof';
  duel.lanes = [
    { foe: [card('leaf', 4, 2), card('tide', 6, 1)], you: [card('sun', 5, 1), card('sun', 7, 2)] },
    { foe: [card('spark', 8, 1), card('spark', 3, 2), card('sun', 6, 3)], you: [card('tide', 4, 0), card('tide', 7, 3)] },
    { foe: [card('sun', 5, 2)], you: [card('spark', 6, 1), card('spark', 7, 0)] },
  ];
  for (const lane of duel.lanes) {
    lane.foe.forEach((c, s) => Object.assign(c, { slot: s }));
  }
  duel.you.hand = [card('leaf', 9, 0), card('spark', 2, 3), card('tide', 8, 2), card('sun', 3, 1), card('leaf', 6, 3)];
  duel.foe.hand = [card('sun', 2), card('tide', 3), card('leaf', 5), card('spark', 9)];
  duel.you.life = 21;
  duel.foe.life = duel.foe.maxLife;
  duel.you.seals = 2;
  const before = duel.lanes.map((lane) => lane.foe.slice());
  duel.wind = 4;
  const plan = bestPlay(duel);
  app.hint = { moves: plan.moves.slice(0, 2), text: hintText(plan) };
  app.showTags = true;
  const firstHint = plan.moves.length ? duel.you.hand.findIndex((c) => c.uid === plan.moves[0].uid) : -1;
  app.selected = firstHint;
  duel.you.discard = CATALOG.filter((c) => c.value % 3 === 1).slice(0, 11).map(instance);
  const result = clash(duel);
  duel.wind = 0;
  result.lanes.forEach((lane, i) => {
    lane.claims.forEach((claim) => {
      claim.card.claimed = true;
      if (i !== 0) return;
      const youCards = duel.lanes[i].you;
      const from = laneSlot(i, 'foe', before[i].findIndex((c) => c.uid === claim.card.uid));
      const to = laneSlot(i, 'you', youCards.indexOf(claim.card), youCards.length);
      const spark = laneSlot(i, 'you', claim.slot, youCards.length);
      const empty = laneSlot(i, 'foe', 2);
      const labelAt = { x: empty.x + 46, y: empty.y + 62 };
      const spec = { card: claim.card, from, to, arc: 90, hold: 0.45, duration: 1150, spark, labelAt };
      launchFlight(spec, FROZEN_T - 1150 * 0.33);
    });
  });
  app.pops.push({ text: `-${result.toFoe}`, x: 362, y: 92, size: 46, color: '#FF6A4D', start: FROZEN_T - 80 });
  app.duel = duel;
  app.screen = 'table';
  app.wheelFocus = 'sun';
  app.revealing = true;
}

function stageVictory(app, seed) {
  const duel = baseDuel(7, seed);
  duel.you.life = 22;
  duel.foe.life = 0;
  Object.assign(duel.stats, {
    rounds: 5, dealt: 31, taken: 7, claims: 6, combos: 9, sweeps: 1,
    bestCombo: 'Counter-Claim + Squadron Flush + Grand Sweep for 18',
  });
  const campaign = newCampaign(seed);
  campaign.rivalIndex = 7;
  campaign.offer = ['sun-silk', 'tide-charm', 'leaf-crown'].map((id) => BOONS.find((b) => b.id === id));
  app.campaign = campaign;
  app.duel = duel;
  app.stars = 3;
  app.picked = 1;
  app.screen = 'victory';
}

function stageDefeat(app, seed) {
  const duel = baseDuel(9, seed);
  duel.you.life = 0;
  duel.foe.life = 9;
  Object.assign(duel.stats, {
    rounds: 6, dealt: 25, taken: 26, claims: 2, combos: 4, sweeps: 0,
    swing: { diff: 9, round: 4 },
    yourSuitTotals: { sun: 2, tide: 1, spark: 2, leaf: 6 },
    lastFoe: [card('spark', 9, 1), card('spark', 7, 2), card('tide', 8, 0)],
  });
  app.duel = duel;
  app.mode = 'campaign';
  app.screen = 'defeat';
}

export function stageShot(app, shot, seed) {
  app.frozenT = FROZEN_T;
  if (shot === 'table') stageTable(app, seed);
  else if (shot === 'victory') stageVictory(app, seed);
  else if (shot === 'defeat') stageDefeat(app, seed);
  else {
    app.campaign = newCampaign(seed);
    app.campaign.rivalIndex = 5;
    app.screen = 'title';
  }
}
