// Clash commit guard: asks twice before clashing when unspent Wind can improve your play.

import { canPlay } from '../core/duel-state.js';
import { bestPlay } from '../rules/turn-plan-and-hint-preview.js';

const GUARD_MS = 3500;

export function clearClashGuard(app) {
  app.clashGuard = null;
}

export function isGuardActive(app, now) {
  if (!app.clashGuard) return false;
  if (now > app.clashGuard.until) {
    app.clashGuard = null;
    return false;
  }
  return true;
}

export function needsClashGuard(duel) {
  if (!duel || duel.phase !== 'plan' || duel.wind <= 0) return null;
  const playable = duel.you.hand.some((_, hi) => [0, 1, 2].some((li) => canPlay(duel, hi, li)));
  if (!playable) return null;
  const plan = bestPlay(duel);
  if (!plan.moves.length) return null;
  return {
    wind: duel.wind,
    reason: `${duel.wind} Wind left and a winning play is open — press CLASH again to confirm`,
  };
}

export function shouldCommitClash(app, duel, now) {
  if (isGuardActive(app, now)) {
    app.clashGuard = null;
    return true;
  }
  const warn = needsClashGuard(duel);
  if (!warn) return true;
  app.clashGuard = { until: now + GUARD_MS, reason: warn.reason };
  return false;
}
