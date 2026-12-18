// Deterministic lethal and best-counter detector powering hand badges and PLAN bar.

import { LANE_KEYS, SLOTS_PER_LANE } from '../core/game-config.js';
import { windById } from '../cards/lane-wind-conditions.js';
import { wouldClaim, wouldCounter } from './counter-wheel-and-claims.js';

export function detectLethal(duel, result) {
  if (!duel || !result) return null;
  const net = result.toFoe - (result.foeHeal || 0);
  if (net < duel.foe.life) return null;
  return {
    lethal: true,
    overkill: net - duel.foe.life,
    text: 'LETHAL!',
  };
}

export function detectBestCounter(duel, card) {
  let best = null;
  const reachBonus = duel.sealReach || 0;
  duel.lanes.forEach((lane, i) => {
    const slot = lane.you.length;
    if (slot >= SLOTS_PER_LANE) return;
    const wind = windById(duel.winds[i]);
    if (wouldClaim(card, lane, slot, wind, duel.mods, reachBonus)) {
      if (!best || best.kind !== 'claim') {
        best = {
          kind: 'claim',
          lane: i,
          target: lane.foe[slot],
          text: `FLIP & CLAIM · ${LANE_KEYS[i]}`,
        };
      }
      return;
    }
    if (!best && wouldCounter(card, lane, slot)) {
      best = {
        kind: 'counter',
        lane: i,
        target: lane.foe[slot],
        text: `COUNTER · ${LANE_KEYS[i]}`,
      };
    }
  });
  return best;
}

export function lethalTag(duel, result) {
  const hit = detectLethal(duel, result);
  return hit ? `${hit.text} ` : '';
}
