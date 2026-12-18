// The best-play hint: a greedy search that runs the real clash rules on a copy
// of the table, guessing 5 for any veiled rival card you have not peeked.

import { LANE_NAMES, SLOTS_PER_LANE } from '../core/game-config.js';
import { SUITS } from '../cards/suit-colour-and-shape.js';
import { resolveClash } from './clash-resolution.js';

const GUESS = 5;

// A throwaway copy of the table the rules can resolve without touching the duel.
export function sketch(duel, lanes = duel.lanes) {
  return {
    mods: duel.mods,
    foeMods: duel.foeMods,
    winds: duel.winds,
    lanes: lanes.map((lane) => ({
      you: lane.you.slice(),
      foe: lane.foe.map((c) => (c.veiled ? { ...c, value: GUESS, gilded: false, ability: 'none' } : c)),
    })),
  };
}

export function previewClash(duel) {
  return resolveClash(sketch(duel));
}

function scoreOf(result) {
  const claims = result.lanes.reduce((n, l) => n + l.claims.length, 0);
  return result.toFoe - result.toYou + claims * 2 + result.heal * 0.5;
}

function playCost(duel, card) {
  return Math.max(1, card.cost - duel.mods.costCut[card.suit]);
}

// The single best lane for one card, scored by the projected clash.
function bestMoveFor(duel, table, card, h, wind, current) {
  let best = null;
  if (playCost(duel, card) > wind) return null;
  table.lanes.forEach((lane, li) => {
    if (lane.you.length >= SLOTS_PER_LANE) return;
    lane.you.push(card);
    const score = scoreOf(resolveClash(table));
    lane.you.pop();
    if (score > current + 0.4 && (!best || score > best.score)) best = { h, li, score, cost: playCost(duel, card), card };
  });
  return best;
}

// Greedy search: keep adding the single play that improves the projection most.
export function bestPlay(duel) {
  const table = sketch(duel);
  const hand = duel.you.hand.slice();
  let wind = duel.wind;
  let current = scoreOf(resolveClash(table));
  const moves = [];
  for (;;) {
    let best = null;
    hand.forEach((card, h) => {
      const move = bestMoveFor(duel, table, card, h, wind, current);
      if (move && (!best || move.score > best.score)) best = move;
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
  const steps = plan.moves.slice(0, 3).map((m) => `${m.card.value} ${SUITS[m.card.suit].name} to ${LANE_NAMES[m.lane]}`);
  return `${steps.join(' + ')} = deal ${plan.result.toFoe}, take ${plan.result.toYou}`;
}
