// One duel's state and actions: rounds, plays, undo, Sky Seal gambits and clash.

import { START_LIFE, HAND_START, HAND_MAX, DRAW_PER_ROUND, SLOTS_PER_LANE, START_SEALS, windForRound } from './game-config.js';
import { makeRng } from './seeded-rng.js';
import { buildDeck, gild, instance, CATALOG } from '../cards/card-catalog.js';
import { dealWinds } from '../cards/lane-wind-conditions.js';
import { rivalCommit, revealAll } from '../ai/rival-counter-ai.js';
import { intentText, suitCounts, swingOf } from '../ai/rival-intent-and-reads.js';
import { resolveClash } from '../rules/clash-resolution.js';
import { initSealBuffs, useSkyGambit } from '../rules/claim-chain-and-sky-seals.js';
import { rivalMods } from '../cards/coastal-rivals-roster.js';

function draw(side, rng, count) {
  for (let i = 0; i < count && side.hand.length < HAND_MAX; i += 1) {
    if (!side.deck.length) { side.deck = rng.shuffle(side.discard); side.discard = []; }
    if (!side.deck.length) return;
    side.hand.push(side.deck.pop());
  }
}

export function createDuel({ rival, mods, seed, mode = 'campaign', difficulty = 'normal', bonusLife = 0, captain = 'kestrel' }) {
  const rng = makeRng(seed);
  const deck = buildDeck(rng, [], 18, 2);
  for (const suit of mods.extraCards) {
    deck.push(instance(gild(rng.pick(CATALOG.filter((c) => c.suit === suit && c.value >= 5)))));
  }
  const life = START_LIFE + bonusLife;
  const sh = rng.shuffle(deck);
  const cheap = sh.filter((c) => c.cost <= 2).slice(0, 2);
  const duel = {
    seed, rng, rival, mods, mode, difficulty, captain,
    foeMods: rivalMods(rival), round: 0, phase: 'plan',
    you: { life, maxLife: life, deck: sh.filter((c) => !cheap.includes(c)).concat(cheap), hand: [], discard: [], seals: START_SEALS, drawBonus: 0 },
    foe: { life: rival.life, maxLife: rival.life, deck: buildDeck(rng, rival.favour, 20, rival.gild), hand: [], discard: [] },
    winds: dealWinds(rng), lanes: [0, 1, 2].map(() => ({ you: [], foe: [] })),
    wind: 0, windMax: 0, history: [], lastSuitCounts: null, read: null, intent: '', result: null,
    stats: { rounds: 0, dealt: 0, taken: 0, claims: 0, chains: 0, combos: 0, sweeps: 0, bestHit: 0, yourSuitTotals: suitCounts([]), swing: null, lastFoe: [] },
    sealGust: [0, 0, 0], sealReach: 0,
  };
  draw(duel.you, rng, HAND_START - DRAW_PER_ROUND);
  draw(duel.foe, rng, HAND_START - DRAW_PER_ROUND);
  startRound(duel);
  return duel;
}

export function startRound(duel) {
  for (const l of duel.lanes) {
    duel.you.discard.push(...l.you);
    duel.foe.discard.push(...l.foe.map((c) => ({ ...c, veiled: false })));
    l.you = [];
    l.foe = [];
  }
  duel.round += 1;
  duel.windMax = windForRound(duel.round);
  duel.wind = duel.windMax;
  draw(duel.you, duel.rng, DRAW_PER_ROUND + duel.you.drawBonus);
  duel.you.drawBonus = 0;
  draw(duel.foe, duel.rng, DRAW_PER_ROUND + 1);
  duel.read = rivalCommit(duel, duel.rng);
  duel.intent = intentText(duel);
  duel.history = [];
  duel.result = null;
  duel.phase = 'plan';
  initSealBuffs(duel);
}

export function costOf(duel, card) {
  return Math.max(1, card.cost - duel.mods.costCut[card.suit]);
}

export function canPlay(duel, handIndex, laneIndex) {
  const card = duel.you.hand[handIndex];
  return duel.phase === 'plan' && Boolean(card) && costOf(duel, card) <= duel.wind && duel.lanes[laneIndex].you.length < SLOTS_PER_LANE;
}

export function placeCard(duel, handIndex, laneIndex) {
  if (!canPlay(duel, handIndex, laneIndex)) return null;
  const [card] = duel.you.hand.splice(handIndex, 1);
  duel.lanes[laneIndex].you.push(card);
  duel.wind -= costOf(duel, card);
  const peeked = card.ability === 'peek' ? duel.lanes[laneIndex].foe.filter((c) => c.veiled) : [];
  peeked.forEach((c) => { c.veiled = false; });
  duel.history.push({ card, handIndex, laneIndex, peeked });
  return card;
}

export function undo(duel) {
  const step = duel.history.pop();
  if (!step || duel.phase !== 'plan') return null;
  const lane = duel.lanes[step.laneIndex].you;
  lane.splice(lane.indexOf(step.card), 1);
  duel.you.hand.splice(step.handIndex, 0, step.card);
  duel.wind += costOf(duel, step.card);
  step.peeked.forEach((c) => { c.veiled = true; });
  return step.card;
}

export function peek(duel) {
  const res = useSkyGambit(duel, 'peek');
  return res ? res.card : null;
}

export function gambit(duel, id, laneIndex = 0) {
  return useSkyGambit(duel, id, laneIndex);
}

export function clash(duel) {
  if (duel.phase !== 'plan') return null;
  revealAll(duel);
  const r = resolveClash(duel);
  const { you, foe, stats: s } = duel;
  foe.life = Math.max(0, Math.min(foe.maxLife, foe.life - r.toFoe + r.foeHeal));
  you.life = Math.max(0, Math.min(you.maxLife, you.life - r.toYou + r.heal));
  you.seals += r.seals;
  you.drawBonus += r.draws;
  const played = duel.lanes.flatMap((l) => l.you);
  duel.lastSuitCounts = suitCounts(played);
  played.forEach((c) => { s.yourSuitTotals[c.suit] += 1; });
  r.lanes.forEach((lane, i) => {
    s.claims += lane.claims.length;
    s.combos += lane.youCombos.length;
    for (const cl of lane.claims) {
      duel.lanes[i].foe = duel.lanes[i].foe.filter((c) => c.uid !== cl.card.uid);
      duel.lanes[i].you.push(cl.card);
    }
  });
  s.rounds += 1;
  s.dealt += r.toFoe;
  s.taken += r.toYou;
  s.lastFoe = duel.lanes.flatMap((l) => l.foe);
  if (r.claimChain) s.chains += 1;
  if (r.sweep === 'you') s.sweeps += 1;
  s.bestHit = Math.max(s.bestHit, r.toFoe);
  if (r.toYou - r.toFoe > (s.swing ? s.swing.diff : 2)) s.swing = swingOf(duel, r);
  duel.result = r;
  duel.phase = foe.life <= 0 || you.life <= 0 ? 'over' : 'reveal';
  return r;
}

export function outcome(duel) {
  if (duel.foe.life <= 0) return 'victory';
  return duel.you.life <= 0 ? 'defeat' : null;
}
