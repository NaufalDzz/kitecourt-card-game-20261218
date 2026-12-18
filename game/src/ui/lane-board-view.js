// Rooftop lanes: twilight-baize atmosphere, rival row, brass ridge, your row and hit chips.

import { LAYOUT, LANE_CARD, LANE_NAMES, LANE_KEYS, INK, CREAM, BRASS_LIGHT, GLOW } from '../core/game-config.js';
import { addRegion } from '../core/input-controls.js';
import { windById } from '../cards/lane-wind-conditions.js';
import { comboLabel } from '../rules/multi-way-card-combos.js';
import { rr, grad, paint, label, fitLabel, outlined } from '../stage/canvas-and-paint-kit.js';
import { drawCard } from '../stage/card-face-renderer.js';
import { drawCardBack } from '../stage/card-back-and-badges.js';

const ROW = { foe: 37, you: 204 };

export function laneSlot(laneIndex, side, slot, count = 3) {
  const L = LAYOUT.lanes[laneIndex];
  const gap = count > 3 ? (L.w - 22 - LANE_CARD.w) / (count - 1) : LANE_CARD.w + 7;
  const width = gap * (Math.max(3, count) - 1) + LANE_CARD.w;
  return { x: L.x + (L.w - width) / 2 + slot * gap, y: L.y + ROW[side] };
}

function paintLaneDepth(ctx, L, i) {
  ctx.save();
  rr(ctx, L.x, L.y, L.w, L.h, 14);
  ctx.clip();
  paint(ctx, grad(ctx, L.x, L.y, L.x, L.y + L.h, ['rgba(18,54,56,0.68)', 'rgba(7,46,44,0.52)', 'rgba(30,22,20,0.62)']));
  for (const lx of [L.x + 28, L.x + L.w - 28]) {
    const h = ctx.createRadialGradient(lx, L.y + 44, 2, lx, L.y + 44, 58);
    h.addColorStop(0, 'rgba(255,204,104,0.22)');
    h.addColorStop(1, 'rgba(255,180,80,0)');
    ctx.fillStyle = h;
    ctx.fillRect(L.x, L.y, L.w, 120);
  }
  const base = L.y + L.h - 28;
  for (let k = 0; k < 4; k += 1) {
    const rx = L.x + 12 + k * 74 + ((i * 11) % 16);
    const rh = 24 + ((k + i) % 3) * 10;
    ctx.fillStyle = 'rgba(42,22,16,0.44)';
    ctx.fillRect(rx, base - rh, 54, rh + 32);
    ctx.beginPath();
    ctx.moveTo(rx - 5, base - rh);
    ctx.lineTo(rx + 27, base - rh - 18);
    ctx.lineTo(rx + 59, base - rh);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,208,118,0.26)';
    ctx.fillRect(rx + 14, base - rh + 8, 6, 8);
    ctx.fillRect(rx + 32, base - rh + 8, 6, 8);
  }
  ctx.strokeStyle = 'rgba(255,224,142,0.16)';
  ctx.lineWidth = 1.6;
  for (const wy of [L.y + 112, L.y + 254]) {
    ctx.beginPath();
    ctx.moveTo(L.x + 8, wy);
    ctx.bezierCurveTo(L.x + 96, wy - 22, L.x + 204, wy + 22, L.x + L.w - 8, wy - 6);
    ctx.stroke();
  }
  ctx.restore();
}

function lanePanel(ctx, L, i, wind, glow, gust) {
  paintLaneDepth(ctx, L, i);
  rr(ctx, L.x, L.y, L.w, L.h, 14);
  ctx.save();
  if (glow) { ctx.shadowColor = GLOW; ctx.shadowBlur = 20; }
  paint(ctx, null, glow ? GLOW : 'rgba(246,217,138,0.62)', glow ? 3 : 1.5);
  ctx.restore();
  rr(ctx, L.x + 6, L.y + 6, L.w - 12, 26, 8);
  paint(ctx, 'rgba(30,14,5,0.84)');
  label(ctx, `${LANE_NAMES[i].toUpperCase()} · ${LANE_KEYS[i]}`, L.x + 14, L.y + 19.5, 13, CREAM, 'left');
  fitLabel(ctx, gust ? `${wind.text} · +${gust}` : wind.text, L.x + L.w - 14, L.y + 19.5, 12, BRASS_LIGHT, 134, 'right');
  ctx.save();
  ctx.setLineDash([4, 5]);
  for (const side of ['foe', 'you']) {
    for (let s = 0; s < 3; s += 1) {
      const p = laneSlot(i, side, s, 3);
      rr(ctx, p.x + 2, p.y + 2, LANE_CARD.w - 4, LANE_CARD.h - 4, 7);
      paint(ctx, null, 'rgba(246,217,138,0.17)', 1.2);
    }
  }
  ctx.restore();
}

function ghostSlot(ctx, x, y) {
  ctx.save();
  ctx.setLineDash([7, 5]);
  rr(ctx, x, y, LANE_CARD.w, LANE_CARD.h, 8);
  paint(ctx, 'rgba(255,224,122,0.16)', GLOW, 2.5);
  ctx.restore();
  outlined(ctx, 'CLAIMED!', x + LANE_CARD.w / 2, y + LANE_CARD.h / 2, 14, GLOW, INK);
}

const shift = (a, b) => (a != null && a !== b ? `${a} \u2192 ${b}` : String(b));

function ridge(ctx, L, lane, before) {
  const y = L.y + 163;
  rr(ctx, L.x + 8, y, L.w - 16, 34, 8);
  paint(ctx, grad(ctx, 0, y, 0, y + 34, ['#F3CF78', '#9A6420', '#5A3510']), INK, 1.5);
  if (!lane) return;
  label(ctx, 'RIVAL', L.x + 18, y + 17, 11, '#FFE9C0', 'left');
  outlined(ctx, shift(before?.foePower, lane.foePower), L.x + 56, y + 17, 20, '#FFB4A0', INK, undefined, 'left');
  outlined(ctx, shift(before?.youPower, lane.youPower), L.x + L.w - 48, y + 17, 20, '#C8FFB4', INK, undefined, 'right');
  label(ctx, 'YOU', L.x + L.w - 18, y + 17, 11, '#FFE9C0', 'right');
}

function comboChips(ctx, L, lane, previewLane) {
  if (!lane || !lane.winner) return;
  const hit = lane.winner === 'you' ? [`HITS RIVAL ${lane.damage}`, '#9CF0A8'] : [`HITS YOU ${lane.damage}`, '#FF8A70'];
  const labels = previewLane ? [] : lane.youCombos.map(comboLabel).concat(lane.youFork ? [comboLabel(lane.youFork)] : []);
  const chips = [hit, ...labels.map((t) => [t.toUpperCase(), 'rgba(255,214,90,0.95)'])];
  ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
  let x = previewLane ? L.x + L.w - 24 - ctx.measureText(hit[0]).width : L.x + 10;
  for (const [text, fill] of chips.slice(0, 3)) {
    const w = ctx.measureText(text).width + 14;
    if (x + w > L.x + L.w - 6) break;
    rr(ctx, x, L.y + L.h - 28, w, 20, 10);
    paint(ctx, fill);
    label(ctx, text, x + w / 2, L.y + L.h - 17.5, 11, INK);
    x += w + 5;
  }
}

function drawSide(ctx, entries, count, i, side, view) {
  for (const { card, slot } of entries) {
    if (view.hidden.has(card.uid)) continue;
    const p = laneSlot(i, side, slot, count);
    const y = p.y - (view.snap ? view.snap(card.uid) : 0);
    const tag = card.claimed && side === 'you' ? { text: 'CLAIMED!', fill: GLOW } : view.marks.get(card.uid);
    if (card.veiled) drawCardBack(ctx, p.x, y, LANE_CARD.w, LANE_CARD.h, card.suit);
    else drawCard(ctx, card, p.x, y, LANE_CARD.w, LANE_CARD.h, { tag });
  }
}

export function drawLanes(ctx, duel, view) {
  duel.lanes.forEach((lane, i) => {
    const L = LAYOUT.lanes[i];
    const pl = view.projection ? view.projection.lanes[i] : null;
    const claimed = new Set(pl ? pl.claims.filter((k) => !k.card.veiled).map((k) => k.card.uid) : []);
    lanePanel(ctx, L, i, windById(duel.winds[i]), view.glowLane === i, duel.sealGust ? duel.sealGust[i] : 0);
    addRegion(L, 'lane', i);
    lane.foe.forEach((c, s) => { if (claimed.has(c.uid)) { const p = laneSlot(i, 'foe', s); ghostSlot(ctx, p.x, p.y); } });
    drawSide(ctx, lane.foe.map((card, slot) => ({ card, slot })).filter((e) => !claimed.has(e.card.uid)), 3, i, 'foe', view);
    const youShown = lane.you.concat(lane.foe.filter((c) => claimed.has(c.uid)).map((c) => ({ ...c, claimed: true })));
    drawSide(ctx, youShown.map((card, slot) => ({ card, slot })), youShown.length, i, 'you', view);
    const scored = view.scores ? view.scores.lanes[i] : pl;
    ridge(ctx, L, scored, scored !== pl ? pl : null);
    comboChips(ctx, L, scored, view.glowLane === i);
  });
}
