// Live table screen: stage, plaques, lanes, rail, PLAN bar, hand, flights and pops.

import { LANE_CARD, HAND_CARD, GLOW } from '../core/game-config.js';
import { pointer } from '../core/input-controls.js';
import { canPlay } from '../core/duel-state.js';
import { planLine, cardPreview, bestLaneFor, planSentence } from '../rules/live-turn-plan-preview.js';
import { comboLabel, firingCombos } from '../rules/multi-way-card-combos.js';
import { activeFlights, snapOffset, withPose } from '../feel/cards-slide-flip-and-snap.js';
import { drawClaimCord, drawFlipBurst, drawClaimBadge, drawSnapTrajectory } from '../feel/card-flip-claim-arc.js';
import { dragHoverLane } from '../feel/drag-card-or-spring-back.js';
import { shakeOffset } from '../feel/impact-hitstop-and-screen-shake.js';
import { drawFloatingPops, drawClaimChainBanner } from '../feel/floating-damage-and-claim-popups.js';
import { isGuardActive } from '../feel/clash-commit-guard.js';
import { drawTableScene } from '../stage/rooftop-atmosphere-and-table.js';
import { drawCard } from '../stage/card-face-renderer.js';
import { drawCardBack } from '../stage/card-back-and-badges.js';
import { drawLanes, laneSlot } from './lane-board-view.js';
import { drawRivalPanel, drawRivalHand, drawYouPanel, drawRoundPanel } from './rival-and-captain-panels.js';
import { drawIntentPanel, drawWheelPanel, drawCombosPanel } from './tactical-rail-view.js';
import { drawPlanBar, drawHand } from './plan-bar-and-hand-view.js';
import { drawBanner, drawActions, drawScaleRibbon } from './action-dock-and-ribbon.js';

function marksFor(proj, prev) {
  const marks = new Map();
  for (const c of proj ? proj.lanes.flatMap((l) => l.counters) : []) {
    marks.set(c.uid, c.side === 'you' ? { text: `BEATS +${c.amount}`, fill: GLOW } : { text: `+${c.amount}`, fill: '#FF9C7A' });
  }
  if (prev?.claim) marks.set(prev.claim.uid, { text: 'WILL FLIP!', fill: GLOW });
  return marks;
}

function resultLine(r) {
  if (!r) return '';
  const notes = r.lanes.flatMap((l) => l.youCombos.map(comboLabel)).slice(0, 2);
  const claims = r.lanes.reduce((n, l) => n + l.claims.length, 0);
  const head = r.sweep === 'you' ? 'GRAND SWEEP x2!' : (r.claimChain ? r.claimChain.label : 'Clash:');
  return [`${head} deal ${r.toFoe}, take ${r.toYou}`, claims ? `${claims} CLAIMED` : '', ...notes].filter(Boolean).join(' · ');
}

function previewFor(app, duel) {
  const idx = pointer.dragging !== null ? pointer.dragging : app.selected;
  if (duel.phase !== 'plan' || idx < 0 || !duel.you.hand[idx]) return null;
  const over = dragHoverLane(pointer.x, pointer.y);
  let lane = over >= 0 && canPlay(duel, idx, over) ? over : bestLaneFor(duel, idx);
  if (app.previewLane !== undefined) lane = app.previewLane;
  return cardPreview(duel, idx, lane);
}

export function drawTableScreen(ctx, app, now) {
  const duel = app.duel;
  const shake = app.frozen ? { x: 0, y: 0 } : shakeOffset(now);
  ctx.save();
  ctx.translate(shake.x, shake.y);
  drawTableScene(ctx, now);
  const plan = duel.phase === 'plan' ? planLine(duel) : null;
  const proj = plan ? plan.result : duel.result;
  const prev = previewFor(app, duel);
  const res = prev ? prev.result : proj;
  const hidden = new Set(activeFlights(now).map(({ f }) => f.card?.uid));
  drawBanner(ctx);
  drawRivalPanel(ctx, duel);
  drawRivalHand(ctx, duel);
  drawRoundPanel(ctx, duel);
  drawIntentPanel(ctx, duel);
  drawLanes(ctx, duel, {
    projection: proj, scores: res, glowLane: prev ? prev.lane : -1,
    hidden, snap: (u) => snapOffset(u, now), marks: marksFor(proj, prev),
  });
  drawWheelPanel(ctx, prev ? prev.card.suit : app.wheelFocus || null);
  drawCombosPanel(ctx, firingCombos(res));
  drawYouPanel(ctx, duel);
  const guard = isGuardActive(app, now);
  drawActions(ctx, duel, { muted: app.muted, revealing: app.revealing, guardActive: guard });
  const hv = { selected: app.selected, hintMoves: app.hint?.moves, frozen: app.frozen, hovered: app.hovered, showTags: app.showTags };
  const poses = drawHand(ctx, duel, hv, now);
  if (prev && app.selected >= 0 && pointer.dragging === null) {
    const p = poses[app.selected];
    const n = duel.lanes[prev.lane].you.length;
    drawSnapTrajectory(ctx, { x: p.x + HAND_CARD.w / 2, y: p.y - 22 }, laneSlot(prev.lane, 'you', n, Math.max(3, n + 1)), now);
  }
  if (guard) drawPlanBar(ctx, 'GUARD', app.clashGuard.reason, 'clash');
  else if (prev) drawPlanBar(ctx, 'PLAN', planSentence(duel, prev));
  else if (app.hint && plan) drawPlanBar(ctx, 'HINT', app.hint.text, 'hint');
  else if (plan) drawPlanBar(ctx, 'PLAN', plan.text);
  else drawPlanBar(ctx, 'CLASH', resultLine(duel.result), 'clash');
  drawScaleRibbon(ctx);
  for (const { f, pose } of activeFlights(now)) {
    const w = f.size === 'hand' ? HAND_CARD.w : LANE_CARD.w;
    const h = f.size === 'hand' ? HAND_CARD.h : LANE_CARD.h;
    const c = { x: pose.x + w / 2, y: pose.y + h / 2 };
    if (f.anchor && f.hold && pose.p < f.hold + 0.25) drawFlipBurst(ctx, c.x, c.y, now);
    if (f.anchor) drawClaimCord(ctx, { x: f.from.x + w / 2, y: f.from.y + h / 2 }, c, now);
    withPose(ctx, pose, w, h, (x, y, back) => {
      if (back) drawCardBack(ctx, x, y, w, h, f.card?.suit);
      else if (f.card) drawCard(ctx, f.card, x, y, w, h, { glow: f.anchor ? GLOW : null });
    });
    if (f.badge && pose.p > 0.2) drawClaimBadge(ctx, f.badge, f.from.x + 186, f.from.y + 58);
  }
  if (res?.claimChain) drawClaimChainBanner(ctx, res.claimChain.count, 396, 82, now);
  drawFloatingPops(ctx, app, now);
  ctx.restore();
}
