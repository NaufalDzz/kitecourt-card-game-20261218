// Claim Chain x2 trigger and interactive 1-Seal tactical gambits (Peek, Gust, Reach).

import { LANE_NAMES } from '../core/game-config.js';

export const SKY_GAMBITS = [
  { id: 'peek', key: 'P', label: 'PEEK', text: 'Reveal a veiled rival kite' },
  { id: 'gust', key: 'G', label: 'GUST +2', text: '+2 power in a lane this round' },
  { id: 'reach', key: 'F', label: 'REACH +2', text: '+2 claim reach this round' },
];

export function initSealBuffs(duel) {
  duel.sealGust = [0, 0, 0];
  duel.sealReach = 0;
}

export function useSkyGambit(duel, id, laneIndex = 0) {
  if (!duel || duel.phase !== 'plan' || duel.you.seals < 1) return null;
  if (id === 'peek') {
    for (const lane of duel.lanes) {
      const card = lane.foe.find((c) => c.veiled);
      if (card) {
        card.veiled = false;
        duel.you.seals -= 1;
        return { id, card, text: `PEEKED ${card.value} ${card.suit.toUpperCase()}!` };
      }
    }
    return null;
  }
  if (id === 'gust') {
    const lane = Math.max(0, Math.min(2, laneIndex));
    duel.sealGust[lane] = (duel.sealGust[lane] || 0) + 2;
    duel.you.seals -= 1;
    return { id, lane, text: `GUST +2 AT ${LANE_NAMES[lane].toUpperCase()}!` };
  }
  if (id === 'reach') {
    duel.sealReach = (duel.sealReach || 0) + 2;
    duel.you.seals -= 1;
    return { id, text: 'CLAIM REACH +2!' };
  }
  return null;
}

export function applyClaimChain(lanes, out) {
  const claimLanes = lanes.filter((l) => l.claims.length > 0).length;
  if (claimLanes < 2) {
    out.claimChain = null;
    return;
  }
  const bonusDmg = claimLanes;
  out.toFoe += bonusDmg;
  out.seals += 1;
  out.claimChain = {
    count: claimLanes,
    bonusDmg,
    bonusSeal: 1,
    label: `CLAIM CHAIN x${claimLanes}!`,
  };
}
