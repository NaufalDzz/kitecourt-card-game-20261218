// Rooftop lanes: wind header, rival row, brass ridge totals, your row and hit chips.

import { LAYOUT, LANE_CARD, LANE_NAMES, LANE_KEYS, INK, CREAM, BRASS_LIGHT, GLOW } from '../core/game-config.js';
import { addRegion } from '../core/input-controls.js';
import { windById } from '../cards/lane-wind-conditions.js';
import { comboLabel } from '../rules/multi-way-card-combos.js';
import { rr, label, fitLabel, outlined } from '../stage/canvas-and-paint-kit.js';
import { drawCard } from '../stage/card-face-renderer.js';
import { drawCardBack } from '../stage/card-back-and-badges.js';

const ROW = { foe: 40, you: 206 };

export function laneSlot(laneIndex, side, slot, count = 3) {
  const L = LAYOUT.lanes[laneIndex];
  const gap = count > 3 ? (L.w - 28 - LANE_CARD.w) / (count - 1) : LANE_CARD.w + 10;
  const width = gap * (Math.max(3, count) - 1) + LANE_CARD.w;
  return { x: L.x + (L.w - width) / 2 + slot * gap, y: L.y + ROW[side] };
}

function lanePanel(ctx, L, i, wind, glow) {
  rr(ctx, L.x, L.y, L.w, L.h, 14);
  ctx.fillStyle = 'rgba(4,30,28,0.38)';
  ctx.fill();
  ctx.save();
  if (glow) {
    ctx.shadowColor = GLOW;
    ctx.shadowBlur = 20;
  }
  ctx.lineWidth = glow ? 3 : 1.5;
  ctx.strokeStyle = glow ? GLOW : 'rgba(246,217,138,0.55)';
  ctx.stroke();
  ctx.restore();
  rr(ctx, L.x + 6, L.y + 6, L.w - 12, 26, 8);
  ctx.fillStyle = 'rgba(30,14,5,0.78)';
  ctx.fill();
  label(ctx, `${LANE_NAMES[i].toUpperCase()} · ${LANE_KEYS[i]}`, L.x + 16, L.y + 19.5, 14, CREAM, 'left');
  fitLabel(ctx, wind.text, L.x + L.w - 16, L.y + 19.5, 12, BRASS_LIGHT, 130, 'right');
}

function ghostSlot(ctx, x, y) {
  ctx.save();
  ctx.setLineDash([7, 5]);
  rr(ctx, x, y, LANE_CARD.w, LANE_CARD.h, 8);
  ctx.fillStyle = 'rgba(255,224,122,0.12)';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = GLOW;
  ctx.stroke();
  ctx.restore();
  outlined(ctx, 'CLAIMED!', x + LANE_CARD.w / 2, y + LANE_CARD.h / 2, 14, GLOW, INK);
}

const shift = (before, after) => (before != null && before !== after ? `${before} \u2192 ${after}` : String(after));

function ridge(ctx, L, lane, before) {
  const y = L.y + 164;
  const g = ctx.createLinearGradient(0, y, 0, y + 34);
  g.addColorStop(0, '#F3CF78');
  g.addColorStop(0.5, '#9A6420');
  g.addColorStop(1, '#5A3510');
  rr(ctx, L.x + 8, y, L.w - 16, 34, 8);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = INK;
  ctx.stroke();
  if (!lane) return;
  label(ctx, 'RIVAL', L.x + 18, y + 17, 11, '#FFE9C0', 'left');
  outlined(ctx, shift(before && before.foePower, lane.foePower), L.x + 58, y + 17, 20, '#FFB4A0', INK, undefined, 'left');
  outlined(ctx, shift(before && before.youPower, lane.youPower), L.x + L.w - 50, y + 17, 20, '#C8FFB4', INK, undefined, 'right');
  label(ctx, 'YOU', L.x + L.w - 18, y + 17, 11, '#FFE9C0', 'right');
}

function comboChips(ctx, L, lane, previewLane) {
  if (!lane || !lane.winner) return;
  const hit = lane.winner === 'you' ? [`HITS RIVAL ${lane.damage}`, '#9CF0A8'] : [`HITS YOU ${lane.damage}`, '#FF8A70'];
  const labels = previewLane ? [] : lane.youCombos.map(comboLabel).concat(lane.youFork ? [comboLabel(lane.youFork)] : []);
  const chips = [hit, ...labels.map((text) => [text.toUpperCase(), 'rgba(255,214,90,0.95)'])];
  ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
  let x = L.x + 10;
  if (previewLane) x = L.x + L.w - 24 - ctx.measureText(hit[0]).width;
  for (const [text, fill] of chips.slice(0, 3)) {
    const w = ctx.measureText(text).width + 14;
    if (x + w > L.x + L.w - 6) break;
    rr(ctx, x, L.y + L.h - 30, w, 20, 10);
    ctx.fillStyle = fill;
    ctx.fill();
    label(ctx, text, x + w / 2, L.y + L.h - 19.5, 11, INK);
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
    lanePanel(ctx, L, i, windById(duel.winds[i]), view.glowLane === i);
    addRegion(L, 'lane', i);
    lane.foe.forEach((card, slot) => {
      if (!claimed.has(card.uid)) return;
      const p = laneSlot(i, 'foe', slot);
      ghostSlot(ctx, p.x, p.y);
    });
    const foeLeft = lane.foe.map((card, slot) => ({ card, slot })).filter((e) => !claimed.has(e.card.uid));
    drawSide(ctx, foeLeft, 3, i, 'foe', view);
    const youShown = lane.you.concat(lane.foe.filter((c) => claimed.has(c.uid)).map((c) => ({ ...c, claimed: true })));
    drawSide(ctx, youShown.map((card, slot) => ({ card, slot })), youShown.length, i, 'you', view);
    const scored = view.scores ? view.scores.lanes[i] : pl;
    ridge(ctx, L, scored, scored !== pl ? pl : null);
    comboChips(ctx, L, scored, view.glowLane === i);
  });
}
