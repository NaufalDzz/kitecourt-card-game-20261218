// Best-play hint: greedy search using the real clash rules on a table sketch.

import { LANE_NAMES, SLOTS_PER_LANE } from '../core/game-config.js';
import { SUITS } from '../cards/suit-colour-and-shape.js';
import { resolveClash } from './clash-resolution.js';

export function sketch(duel, lanes = duel.lanes) {
  return {
    mods: duel.mods, foeMods: duel.foeMods, winds: duel.winds,
    sealGust: duel.sealGust ? duel.sealGust.slice() : [0, 0, 0],
    sealReach: duel.sealReach || 0,
    lanes: lanes.map((l) => ({
      you: l.you.slice(),
      foe: l.foe.map((c) => (c.veiled ? { ...c, value: 5, gilded: false, ability: 'none' } : c)),
    })),
  };
}

export const previewClash = (duel) => resolveClash(sketch(duel));

const scoreOf = (r) => r.toFoe - r.toYou + r.lanes.reduce((n, l) => n + l.claims.length, 0) * 2 + r.heal * 0.5;
const playCost = (duel, card) => Math.max(1, card.cost - duel.mods.costCut[card.suit]);

export function bestPlay(duel) {
  const table = sketch(duel);
  const hand = duel.you.hand.slice();
  let wind = duel.wind;
  let current = scoreOf(resolveClash(table));
  const moves = [];
  for (;;) {
    let best = null;
    hand.forEach((card, h) => {
      const cost = playCost(duel, card);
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
  const steps = plan.moves.slice(0, 3).map((m) => `${m.card.value} ${SUITS[m.card.suit].name} to ${LANE_NAMES[m.lane]}`);
  return `${steps.join(' + ')} = deal ${plan.result.toFoe}, take ${plan.result.toYou}`;
}
