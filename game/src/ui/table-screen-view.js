// Live table screen: stage, plaques, lanes, rail, PLAN bar, hand, flights and pops.

import { LAYOUT, LANE_CARD, HAND_CARD, GLOW } from '../core/game-config.js';
import { pointer } from '../core/input-controls.js';
import { canPlay } from '../core/duel-state.js';
import { planLine, cardPreview, bestLaneFor, planSentence } from '../rules/live-turn-plan-preview.js';
import { comboLabel, firingCombos } from '../rules/multi-way-card-combos.js';
import { activeFlights, snapOffset, withPose } from '../feel/cards-slide-flip-and-snap.js';
import { drawClaimCord, drawFlipBurst, drawClaimBadge, drawSnapTrajectory } from '../feel/card-flip-claim-arc.js';
import { drawTableScene } from '../stage/rooftop-atmosphere-and-table.js';
import { outlined } from '../stage/canvas-and-paint-kit.js';
import { drawCard } from '../stage/card-face-renderer.js';
import { drawCardBack } from '../stage/card-back-and-badges.js';
import { drawLanes, laneSlot } from './lane-board-view.js';
import { drawRivalPanel, drawRivalHand, drawYouPanel, drawRoundPanel } from './rival-and-captain-panels.js';
import { drawIntentPanel, drawWheelPanel, drawCombosPanel } from './tactical-rail-view.js';
import { drawPlanBar, drawHand } from './plan-bar-and-hand-view.js';
import { drawBanner, drawActions, drawScaleRibbon } from './action-dock-and-ribbon.js';

function marksFor(projection, preview) {
  const marks = new Map();
  for (const c of projection ? projection.lanes.flatMap((lane) => lane.counters) : []) {
    marks.set(c.uid, c.side === 'you' ? { text: `BEATS +${c.amount}`, fill: GLOW } : { text: `+${c.amount}`, fill: '#FF9C7A' });
  }
  if (preview && preview.claim) marks.set(preview.claim.uid, { text: 'WILL FLIP!', fill: GLOW });
  return marks;
}

function resultLine(r) {
  const notes = r.lanes.flatMap((lane) => lane.youCombos.map(comboLabel)).slice(0, 2);
  const claims = r.lanes.reduce((n, l) => n + l.claims.length, 0);
  const head = r.sweep === 'you' ? 'GRAND SWEEP x2!' : 'Clash:';
  return [`${head} deal ${r.toFoe}, take ${r.toYou}`, claims ? `${claims} CLAIMED` : '', ...notes].filter(Boolean).join(' · ');
}

function previewFor(app, duel) {
  const idx = pointer.dragging !== null ? pointer.dragging : app.selected;
  if (duel.phase !== 'plan' || idx < 0 || !duel.you.hand[idx]) return null;
  const over = LAYOUT.lanes.findIndex((L) => pointer.x >= L.x && pointer.x <= L.x + L.w && pointer.y >= L.y && pointer.y <= L.y + L.h);
  let lane = over >= 0 && canPlay(duel, idx, over) ? over : bestLaneFor(duel, idx);
  if (app.previewLane !== undefined) lane = app.previewLane;
  return cardPreview(duel, idx, lane);
}

export function drawTableScreen(ctx, app, now) {
  const duel = app.duel;
  drawTableScene(ctx, now);
  const plan = duel.phase === 'plan' ? planLine(duel) : null;
  const projection = plan ? plan.result : duel.result;
  const preview = previewFor(app, duel);
  const hidden = new Set(activeFlights(now).map(({ f }) => f.card && f.card.uid));
  drawBanner(ctx);
  drawRivalPanel(ctx, duel);
  drawRivalHand(ctx, duel);
  drawRoundPanel(ctx, duel);
  drawIntentPanel(ctx, duel);
  drawLanes(ctx, duel, {
    projection,
    scores: preview ? preview.result : projection,
    glowLane: preview ? preview.lane : -1,
    hidden,
    snap: (uid) => snapOffset(uid, now),
    marks: marksFor(projection, preview),
  });
  drawWheelPanel(ctx, preview ? preview.card.suit : app.wheelFocus || null);
  drawCombosPanel(ctx, firingCombos(preview ? preview.result : projection));
  drawYouPanel(ctx, duel);
  drawActions(ctx, duel, { muted: app.muted, revealing: app.revealing });
  const view = { selected: app.selected, hintMoves: app.hint && app.hint.moves, frozen: app.frozen, hovered: app.hovered, showTags: app.showTags };
  const poses = drawHand(ctx, duel, view, now);
  if (preview && app.selected >= 0 && pointer.dragging === null) {
    const pose = poses[app.selected];
    const n = duel.lanes[preview.lane].you.length;
    drawSnapTrajectory(ctx, { x: pose.x + HAND_CARD.w / 2, y: pose.y - 22 }, laneSlot(preview.lane, 'you', n, Math.max(3, n + 1)), now);
  }
  if (preview) drawPlanBar(ctx, 'PLAN', planSentence(duel, preview));
  else if (app.hint && plan) drawPlanBar(ctx, 'HINT', app.hint.text, 'hint');
  else if (plan) drawPlanBar(ctx, 'PLAN', plan.text);
  else drawPlanBar(ctx, 'CLASH', resultLine(duel.result), 'clash');
  drawScaleRibbon(ctx);
  drawFlights(ctx, now);
  drawPops(ctx, app, now);
}

function drawFlights(ctx, now) {
  for (const { f, pose } of activeFlights(now)) {
    const big = f.size === 'hand';
    const w = big ? HAND_CARD.w : LANE_CARD.w;
    const h = big ? HAND_CARD.h : LANE_CARD.h;
    const centre = { x: pose.x + w / 2, y: pose.y + h / 2 };
    if (f.anchor && f.hold && pose.p < f.hold + 0.25) drawFlipBurst(ctx, centre.x, centre.y, now);
    withPose(ctx, pose, w, h, (x, y, back) => {
      if (back) drawCardBack(ctx, x, y, w, h, f.card && f.card.suit);
      else if (f.card) drawCard(ctx, f.card, x, y, w, h, { glow: f.anchor ? GLOW : null });
    });
    const rimY = centre.y + (h * (pose.scale ?? 1)) / 2 + 2;
    if (f.anchor) drawClaimCord(ctx, { x: f.anchor.x + w / 2, y: f.anchor.y + 6 }, { x: centre.x + 14, y: rimY }, now);
    if (f.badge && pose.p > 0.2) drawClaimBadge(ctx, f.badge, pose.x + w + 76, pose.y + 10);
  }
}

function drawPops(ctx, app, now) {
  app.pops = app.pops.filter((p) => now - p.start < 1600);
  for (const p of app.pops) {
    const k = Math.max(0, (now - p.start) / 1600);
    ctx.globalAlpha = 1 - k * k;
    outlined(ctx, p.text, p.x, p.y - k * 40, p.size || 26, p.color || '#FFE27A', '#3A1A00');
    ctx.globalAlpha = 1;
  }
}
