// Live plan preview and the best-play hint: both run the real clash rules on a
// copy of the table, guessing 5 for any veiled rival card you have not peeked.

import { LANE_NAMES, SLOTS_PER_LANE } from '../core/game-config.js';
import { resolveClash } from './clash-resolution.js';
import { comboLabel } from './multi-way-card-combos.js';

const GUESS = 5;

function sketch(duel, lanes) {
  return {
    mods: duel.mods,
    winds: duel.winds,
    lanes: lanes.map((lane) => ({
      you: lane.you.slice(),
      foe: lane.foe.map((c) => (c.veiled ? { ...c, value: GUESS, gilded: false, ability: 'none' } : c)),
    })),
  };
}

export function previewClash(duel) {
  return resolveClash(sketch(duel, duel.lanes));
}

function scoreOf(result) {
  const claims = result.lanes.reduce((n, l) => n + l.claims.length, 0);
  return result.toFoe - result.toYou + claims * 2 + result.heal * 0.5;
}

// Greedy search: keep adding the single play that improves the projection most.
export function bestPlay(duel) {
  const table = sketch(duel, duel.lanes);
  const hand = duel.you.hand.slice();
  let wind = duel.wind;
  let current = scoreOf(resolveClash(table));
  const moves = [];
  for (;;) {
    let best = null;
    hand.forEach((card, h) => {
      const cost = Math.max(1, card.cost - duel.mods.costCut[card.suit]);
      if (cost > wind) return;
      table.lanes.forEach((lane, li) => {
        if (lane.you.length >= SLOTS_PER_LANE) return;
        lane.you.push(card);
        const score = scoreOf(resolveClash(table));
        lane.you.pop();
        if (score > current + 0.4 && (!best || score > best.score)) best = { h, li, score, cost, card };
      });
    });
    if (!best) break;
    table.lanes[best.li].you.push(best.card);
    hand.splice(best.h, 1);
    wind -= best.cost;
    current = best.score;
    moves.push({ uid: best.card.uid, lane: best.li, card: best.card });
  }
  return { moves, result: resolveClash(table) };
}

export function hintText(plan) {
  if (!plan.moves.length) return 'Hold your hand: nothing improves this clash';
  const steps = plan.moves.slice(0, 3).map((m) => `${m.card.value} ${m.card.suit} to ${LANE_NAMES[m.lane]}`);
  return `${steps.join(' + ')} = deal ${plan.result.toFoe}, take ${plan.result.toYou}`;
}

// The one-line plan bar: projected damage both ways plus the best thing happening.
export function planLine(duel) {
  const r = previewClash(duel);
  const notes = [];
  r.lanes.forEach((lane, i) => {
    if (lane.claims.length) notes.push(`CLAIM at ${LANE_NAMES[i]}`);
    for (const combo of lane.youCombos) notes.push(comboLabel(combo));
  });
  if (r.youRun) notes.push(comboLabel(r.youRun));
  if (r.sweep === 'you') notes.push('GRAND SWEEP x2');
  const head = `deal ${r.toFoe} · take ${r.toYou}`;
  return { text: notes.length ? `${head}  ·  ${notes.slice(0, 3).join(' · ')}` : head, result: r };
}
