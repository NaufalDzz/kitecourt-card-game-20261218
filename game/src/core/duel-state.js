// One duel's state and the actions that change it: rounds, plays, undo, peek and clash.

import {
  START_LIFE, HAND_START, HAND_MAX, DRAW_PER_ROUND, SLOTS_PER_LANE, START_SEALS, windForRound,
} from './game-config.js';
import { makeRng } from './seeded-rng.js';
import { buildDeck, gild, instance, CATALOG } from '../cards/card-catalog.js';
import { dealWinds } from '../cards/lane-wind-conditions.js';
import { rivalCommit, revealAll } from '../ai/rival-counter-ai.js';
import { intentText, suitCounts } from '../ai/rival-intent-and-reads.js';
import { resolveClash } from '../rules/clash-resolution.js';

function draw(side, rng, count) {
  for (let i = 0; i < count && side.hand.length < HAND_MAX; i += 1) {
    if (!side.deck.length) {
      side.deck = rng.shuffle(side.discard);
      side.discard = [];
    }
    if (!side.deck.length) return;
    side.hand.push(side.deck.pop());
  }
}

export function createDuel({ rival, mods, seed, mode = 'campaign', difficulty = 'normal', bonusLife = 0 }) {
  const rng = makeRng(seed);
  const deck = buildDeck(rng, [], 18, 2);
  for (const suit of mods.extraCards) {
    const base = rng.pick(CATALOG.filter((c) => c.suit === suit && c.value >= 5));
    deck.push(instance(gild(base)));
  }
  const life = START_LIFE + bonusLife;
  const shuffled = rng.shuffle(deck);
  // Two cheap cards sit on top so the opening hand can always act.
  const cheap = shuffled.filter((c) => c.cost <= 2).slice(0, 2);
  const yourDeck = shuffled.filter((c) => !cheap.includes(c)).concat(cheap);
  const duel = {
    seed, rng, rival, mods, mode, difficulty,
    round: 0,
    phase: 'plan',
    you: { life, maxLife: life, deck: yourDeck, hand: [], discard: [], seals: START_SEALS, drawBonus: 0 },
    foe: { life: rival.life, maxLife: rival.life, deck: buildDeck(rng, rival.favour, 20, rival.gild), hand: [], discard: [] },
    winds: dealWinds(rng),
    lanes: [0, 1, 2].map(() => ({ you: [], foe: [] })),
    wind: 0,
    windMax: 0,
    history: [],
    lastSuitCounts: null,
    read: null,
    intent: '',
    result: null,
    stats: {
      rounds: 0, dealt: 0, taken: 0, claims: 0, combos: 0, sweeps: 0, bestCombo: '', bestHit: 0,
      yourSuitTotals: suitCounts([]), swing: null, lastFoe: [],
    },
  };
  draw(duel.you, rng, HAND_START - DRAW_PER_ROUND);
  draw(duel.foe, rng, HAND_START - DRAW_PER_ROUND);
  startRound(duel);
  return duel;
}

export function startRound(duel) {
  for (const lane of duel.lanes) {
    duel.you.discard.push(...lane.you);
    duel.foe.discard.push(...lane.foe.map((c) => ({ ...c, veiled: false })));
    lane.you = [];
    lane.foe = [];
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
}

export function costOf(duel, card) {
  return Math.max(1, card.cost - duel.mods.costCut[card.suit]);
}

export function canPlay(duel, handIndex, laneIndex) {
  const card = duel.you.hand[handIndex];
  if (duel.phase !== 'plan' || !card) return false;
  return costOf(duel, card) <= duel.wind && duel.lanes[laneIndex].you.length < SLOTS_PER_LANE;
}

export function placeCard(duel, handIndex, laneIndex) {
  if (!canPlay(duel, handIndex, laneIndex)) return null;
  const [card] = duel.you.hand.splice(handIndex, 1);
  duel.lanes[laneIndex].you.push(card);
  duel.wind -= costOf(duel, card);
  const peeked = card.ability === 'peek' ? duel.lanes[laneIndex].foe.filter((c) => c.veiled) : [];
  for (const c of peeked) c.veiled = false;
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
  for (const c of step.peeked) c.veiled = true;
  return step.card;
}

// Spend a Seal to reveal one veiled rival card.
export function peek(duel) {
  if (duel.you.seals < 1 || duel.phase !== 'plan') return null;
  for (const lane of duel.lanes) {
    const card = lane.foe.find((c) => c.veiled);
    if (card) {
      card.veiled = false;
      duel.you.seals -= 1;
      return card;
    }
  }
  return null;
}

export function clash(duel) {
  if (duel.phase !== 'plan') return null;
  revealAll(duel);
  const result = resolveClash(duel);
  const you = duel.you;
  const foe = duel.foe;
  const s = duel.stats;
  foe.life = Math.max(0, Math.min(foe.maxLife, foe.life - result.toFoe + result.foeHeal));
  you.life = Math.max(0, Math.min(you.maxLife, you.life - result.toYou + result.heal));
  you.seals += result.seals;
  you.drawBonus += result.draws;
  const played = duel.lanes.flatMap((l) => l.you);
  duel.lastSuitCounts = suitCounts(played);
  for (const card of played) s.yourSuitTotals[card.suit] += 1;
  for (const [i, lane] of result.lanes.entries()) {
    s.claims += lane.claims.length;
    s.combos += lane.youCombos.length;
    for (const claim of lane.claims) {
      duel.lanes[i].foe = duel.lanes[i].foe.filter((c) => c.uid !== claim.card.uid);
      duel.lanes[i].you.push(claim.card);
    }
  }
  s.rounds += 1;
  s.dealt += result.toFoe;
  s.taken += result.toYou;
  s.lastFoe = duel.lanes.flatMap((l) => l.foe);
  if (result.sweep === 'you') s.sweeps += 1;
  if (result.toFoe > s.bestHit) {
    s.bestHit = result.toFoe;
    s.bestCombo = describeBest(result);
  }
  if (result.toYou - result.toFoe > (s.swing ? s.swing.diff : 2)) s.swing = { diff: result.toYou - result.toFoe, round: duel.round };
  duel.result = result;
  duel.phase = foe.life <= 0 || you.life <= 0 ? 'over' : 'reveal';
  return result;
}

function describeBest(result) {
  const names = result.lanes.flatMap((l) => l.youCombos.map((c) => c.name).concat(l.claims.length ? ['Counter-Claim'] : []));
  if (result.youRun) names.push('Wind Run');
  if (result.sweep === 'you') names.push('Grand Sweep');
  return `${[...new Set(names)].join(' + ') || 'Clean hits'} for ${result.toFoe}`;
}

export function outcome(duel) {
  if (duel.foe.life <= 0) return 'victory';
  if (duel.you.life <= 0) return 'defeat';
  return null;
}
