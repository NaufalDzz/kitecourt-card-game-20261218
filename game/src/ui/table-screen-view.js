// Composes the live table: HUD panels, lanes, wheel, hand, flights, the claim
// spark arc and floating score pops.

import { LAYOUT, LANE_CARD, HAND_CARD } from '../core/game-config.js';
import { clearRegions, pointer } from '../core/input-controls.js';
import { planLine } from '../rules/turn-plan-and-hint-preview.js';
import { comboLabel } from '../rules/multi-way-card-combos.js';
import { canPlay } from '../core/duel-state.js';
import { activeFlights, snapOffset, withPose } from '../feel/cards-slide-flip-and-snap.js';
import { drawSparkArc } from '../feel/win-lands-with-a-flourish.js';
import { drawTable, outlined } from '../stage/table-scene-canvas.js';
import { drawCard, drawCardBack } from '../stage/card-face-renderer.js';
import { drawLanes, drawWheel } from '../stage/wheel-and-lanes-view.js';
import {
  drawBanner, drawRivalPanel, drawRivalHand, drawRoundPanel, drawIntentPanel, drawCombosPanel, drawPlanBar, drawYouPanel,
} from './table-hud-layout.js';
import { drawHand, drawActions, registerLanes } from './hand-and-actions-view.js';

function marksFor(duel, projection) {
  const marks = new Map();
  if (!projection) return marks;
  projection.lanes.forEach((lane) => {
    for (const c of lane.counters) {
      if (c.side === 'you') marks.set(c.uid, { text: `BEATS +${c.amount}`, fill: '#FFD764' });
      else marks.set(c.uid, { text: `+${c.amount}`, fill: '#FF9C7A' });
    }
    for (const k of lane.claims) marks.set(k.by, { text: 'CLAIM!', fill: '#FFE27A' });
  });
  return marks;
}

function activeCombos(projection) {
  const names = new Set();
  if (!projection) return names;
  for (const lane of projection.lanes) {
    if (lane.claims.length) names.add('Counter-Claim');
    for (const c of lane.youCombos) names.add(c.name);
  }
  if (projection.youRun) names.add('Wind Run');
  if (projection.sweep === 'you') names.add('Grand Sweep');
  return names;
}

function resultLine(r) {
  const notes = [];
  r.lanes.forEach((lane) => lane.youCombos.forEach((c) => notes.push(comboLabel(c))));
  if (r.youRun) notes.push(comboLabel(r.youRun));
  const claims = r.lanes.reduce((n, l) => n + l.claims.length, 0);
  let head = r.sweep === 'you' ? 'GRAND SWEEP x2!' : 'Even clash:';
  if (r.sweep !== 'you' && r.toFoe > r.toYou) head = 'Clash won:';
  if (r.toYou > r.toFoe) head = 'Clash lost:';
  const claimText = claims ? ` · ${claims} CLAIMED` : '';
  const comboText = notes.length ? ` · ${notes.slice(0, 2).join(' · ')}` : '';
  return `${head} deal ${r.toFoe} · take ${r.toYou}${claimText}${comboText}`;
}

export function drawTableScreen(ctx, app, now) {
  const duel = app.duel;
  clearRegions();
  drawTable(ctx, now);
  const plan = duel.phase === 'plan' ? planLine(duel) : null;
  const projection = plan ? plan.result : duel.result;
  let dropLane = -1;
  if (duel.phase === 'plan' && (app.selected >= 0 || pointer.dragging !== null)) {
    const idx = pointer.dragging !== null ? pointer.dragging : app.selected;
    const over = LAYOUT.lanes.findIndex((L) => pointer.x >= L.x && pointer.x <= L.x + L.w && pointer.y >= L.y && pointer.y <= L.y + L.h);
    if (over >= 0 && canPlay(duel, idx, over)) dropLane = over;
  }
  if (app.frozen && app.dropLane !== undefined) dropLane = app.dropLane;
  const hidden = new Set(activeFlights(now).map(({ f }) => f.card && f.card.uid));
  drawBanner(ctx);
  drawRivalPanel(ctx, duel);
  drawRivalHand(ctx, duel);
  drawRoundPanel(ctx, duel);
  drawIntentPanel(ctx, duel);
  registerLanes(duel);
  drawLanes(ctx, duel, { projection, dropLane, hidden, snap: (uid) => snapOffset(uid, now), marks: marksFor(duel, projection) });
  drawWheel(ctx, LAYOUT.wheel, app.wheelFocus || null);
  drawCombosPanel(ctx, activeCombos(projection));
  if (app.hint && duel.phase === 'plan') drawPlanBar(ctx, 'HINT', app.hint.text, 'hint');
  else if (plan) drawPlanBar(ctx, 'PLAN', plan.text);
  else drawPlanBar(ctx, 'CLASH', resultLine(duel.result));
  drawYouPanel(ctx, duel);
  drawActions(ctx, duel, { muted: app.muted, revealing: app.revealing });
  const handView = { selected: app.selected, hintMoves: app.hint && app.hint.moves, frozen: app.frozen, hovered: app.hovered, showTags: app.showTags };
  drawHand(ctx, duel, handView, now);
  drawFlights(ctx, now);
  drawPops(ctx, app, now);
}

function drawFlights(ctx, now) {
  for (const { f, pose } of activeFlights(now)) {
    const big = f.size === 'hand';
    const w = big ? HAND_CARD.w : LANE_CARD.w;
    const h = big ? HAND_CARD.h : LANE_CARD.h;
    if (f.spark) {
      const from = { x: f.spark.x + w / 2, y: f.spark.y + h / 2 };
      drawSparkArc(ctx, from, { x: pose.x + w / 2, y: pose.y + h / 2 }, pose.p, now);
      if (f.hold && pose.p < f.hold) drawFlipBurst(ctx, pose.x + w / 2, pose.y + h / 2, now);
    }
    withPose(ctx, pose, w, h, (x, y, back) => {
      if (back) drawCardBack(ctx, x, y, w, h, f.card.suit);
      else drawCard(ctx, { ...f.card, veiled: false }, x, y, w, h, { glow: f.spark ? '#FFD24A' : null });
    });
    if (f.spark && f.labelAt) {
      outlined(ctx, 'COUNTER-', f.labelAt.x, f.labelAt.y - 15, 24, '#FFE27A', '#5A2A00');
      outlined(ctx, 'CLAIM!', f.labelAt.x, f.labelAt.y + 15, 28, '#FFE27A', '#5A2A00');
    } else if (f.spark) {
      outlined(ctx, 'COUNTER-CLAIM!', pose.x + w / 2, pose.y - 18, 22, '#FFE27A', '#5A2A00');
    }
  }
}

function drawFlipBurst(ctx, cx, cy, now) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(now * 0.001);
  for (let i = 0; i < 14; i += 1) {
    const a = (i / 14) * Math.PI * 2;
    ctx.fillStyle = i % 2 ? 'rgba(255,214,90,0.75)' : 'rgba(255,248,210,0.6)';
    ctx.beginPath();
    ctx.moveTo(Math.cos(a - 0.09) * 30, Math.sin(a - 0.09) * 30);
    ctx.lineTo(Math.cos(a) * 104, Math.sin(a) * 104);
    ctx.lineTo(Math.cos(a + 0.09) * 30, Math.sin(a + 0.09) * 30);
    ctx.fill();
  }
  ctx.restore();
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
