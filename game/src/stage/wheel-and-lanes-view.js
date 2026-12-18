// The three wind lanes (rival slots, live score strip, your slots) and the
// four-suit counter wheel panel.

import { LAYOUT, LANE_CARD, LANE_NAMES, LANE_KEYS, INK, BRASS, BRASS_LIGHT, IVORY } from '../core/game-config.js';
import { SUITS, SUIT_IDS, drawSuitShape } from '../cards/suit-colour-and-shape.js';
import { windById } from '../cards/lane-wind-conditions.js';
import { drawCard } from './card-face-renderer.js';
import { drawPanel, label, outlined } from './table-scene-canvas.js';

// Top-left corner of a card in a lane; crowded sides squeeze together.
export function laneSlot(laneIndex, side, slot, count = 3) {
  const L = LAYOUT.lanes[laneIndex];
  const n = Math.max(3, count);
  const step = (L.w - 24 - LANE_CARD.w) / (n - 1);
  return { x: L.x + 12 + slot * step, y: side === 'foe' ? L.y + 34 : L.y + 204 };
}

function laneHeader(ctx, L, i, wind, hot) {
  ctx.fillStyle = hot ? 'rgba(255,230,140,0.95)' : 'rgba(10,50,44,0.55)';
  ctx.beginPath();
  ctx.roundRect(L.x + 6, L.y + 4, L.w - 12, 26, 8);
  ctx.fill();
  label(ctx, `${LANE_NAMES[i].toUpperCase()} · ${LANE_KEYS[i]}`, L.x + 14, L.y + 17, 14, hot ? INK : IVORY, 'left');
  label(ctx, wind.text, L.x + L.w - 12, L.y + 17, 12.5, hot ? '#6B3A00' : BRASS_LIGHT, 'right', 'bold', 130);
}

function scoreStrip(ctx, L, lane, proj, i) {
  const y = L.y + 172;
  ctx.fillStyle = 'rgba(255,249,236,0.95)';
  ctx.beginPath();
  ctx.roundRect(L.x + 8, y - 17, L.w - 16, 34, 10);
  ctx.fill();
  ctx.strokeStyle = BRASS;
  ctx.lineWidth = 2;
  ctx.stroke();
  const veiled = lane.foe.some((c) => c.veiled);
  const foe = proj ? `${proj.foePower}${veiled ? '?' : ''}` : '0';
  const you = proj ? String(proj.youPower) : '0';
  label(ctx, 'RIVAL', L.x + 20, y, 11, '#9A1C12', 'left');
  label(ctx, foe, L.x + 92, y + 1, 24, '#9A1C12');
  label(ctx, 'vs', L.x + L.w / 2, y + 1, 13, '#7A6A55');
  label(ctx, you, L.x + L.w - 92, y + 1, 24, '#0D5D9E');
  label(ctx, 'YOU', L.x + L.w - 20, y, 11, '#0D5D9E', 'right');
  if (proj && proj.winner) {
    const x = L.x + L.w / 2;
    ctx.fillStyle = proj.winner === 'you' ? '#1D6FB8' : '#B8321F';
    ctx.beginPath();
    ctx.roundRect(x - 30, y - 10, 60, 20, 10);
    ctx.fill();
    label(ctx, proj.winner === 'you' ? 'WIN ▶' : '◀ WIN', x, y + 1, 12, '#FFFFFF');
  }
}

function comboChips(ctx, L, proj) {
  if (!proj) return;
  const chips = [];
  if (proj.claims.length) chips.push('CLAIM +1 Seal');
  for (const c of proj.youCombos) chips.push(`${c.name} +${c.bonus}`);
  if (proj.youRunHere) chips.push('Wind Run +4');
  let x = L.x + 10;
  for (const text of chips.slice(0, 2)) {
    ctx.font = 'bold 11px sans-serif';
    const w = ctx.measureText(text).width + 16;
    ctx.fillStyle = '#FFD764';
    ctx.beginPath();
    ctx.roundRect(x, L.y + L.h - 22, w, 19, 9);
    ctx.fill();
    label(ctx, text, x + w / 2, L.y + L.h - 12, 11, INK);
    x += w + 6;
  }
}

function badge(ctx, x, y, text, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, LANE_CARD.w - 8, 18, 8);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  label(ctx, text, x + (LANE_CARD.w - 8) / 2, y + 10, 11, INK);
}

export function drawLanes(ctx, duel, view) {
  duel.lanes.forEach((lane, i) => {
    const L = LAYOUT.lanes[i];
    const proj = view.projection ? view.projection.lanes[i] : null;
    const hot = view.dropLane === i;
    ctx.fillStyle = hot ? 'rgba(255,236,150,0.22)' : 'rgba(0,40,34,0.16)';
    ctx.beginPath();
    ctx.roundRect(L.x, L.y, L.w, L.h, 12);
    ctx.fill();
    ctx.strokeStyle = hot ? BRASS_LIGHT : 'rgba(255,240,200,0.35)';
    ctx.lineWidth = hot ? 3 : 1.5;
    ctx.stroke();
    laneHeader(ctx, L, i, windById(duel.winds[i]), hot);
    for (let s = 0; s < 3; s += 1) {
      for (const side of ['foe', 'you']) {
        const p = laneSlot(i, side, s);
        ctx.strokeStyle = 'rgba(255,245,215,0.35)';
        ctx.setLineDash([6, 5]);
        ctx.strokeRect(p.x + 3, p.y + 3, LANE_CARD.w - 6, LANE_CARD.h - 6);
        ctx.setLineDash([]);
      }
    }
    drawSide(ctx, lane.foe, i, 'foe', view);
    drawSide(ctx, lane.you, i, 'you', view);
    scoreStrip(ctx, L, lane, proj, i);
    comboChips(ctx, L, proj);
  });
}

function drawSide(ctx, cards, laneIndex, side, view) {
  cards.forEach((card, s) => {
    if (view.hidden && view.hidden.has(card.uid)) return;
    const slot = side === 'foe' && card.slot !== undefined ? card.slot : s;
    const p = laneSlot(laneIndex, side, slot, cards.length);
    const bob = view.snap ? view.snap(card.uid) : 0;
    drawCard(ctx, card, p.x, p.y + bob, LANE_CARD.w, LANE_CARD.h, { glow: card.claimed ? '#FFD24A' : null });
    const mark = view.marks && view.marks.get(card.uid);
    if (mark) badge(ctx, p.x + 4, p.y + 62, mark.text, mark.fill);
  });
}

export function drawWheel(ctx, rect, focus = null) {
  drawPanel(ctx, rect, { title: 'COUNTER WHEEL' });
  const cx = rect.x + rect.w / 2;
  const cy = rect.y + rect.h / 2 + 10;
  const r = 58;
  const pos = SUIT_IDS.map((s, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 2;
    return { s, x: cx + Math.cos(a) * r * 1.5, y: cy + Math.sin(a) * r };
  });
  pos.forEach((p, i) => {
    const q = pos[(i + 1) % 4];
    const lit = focus === p.s;
    ctx.strokeStyle = lit ? '#E59A12' : '#9C8361';
    ctx.lineWidth = lit ? 5 : 3;
    ctx.beginPath();
    ctx.moveTo(p.x + (q.x - p.x) * 0.24, p.y + (q.y - p.y) * 0.24);
    ctx.lineTo(p.x + (q.x - p.x) * 0.74, p.y + (q.y - p.y) * 0.74);
    ctx.stroke();
    const ax = p.x + (q.x - p.x) * 0.78;
    const ay = p.y + (q.y - p.y) * 0.78;
    const ang = Math.atan2(q.y - p.y, q.x - p.x);
    ctx.fillStyle = ctx.strokeStyle;
    ctx.beginPath();
    ctx.moveTo(ax + Math.cos(ang) * 9, ay + Math.sin(ang) * 9);
    ctx.lineTo(ax + Math.cos(ang + 2.4) * 9, ay + Math.sin(ang + 2.4) * 9);
    ctx.lineTo(ax + Math.cos(ang - 2.4) * 9, ay + Math.sin(ang - 2.4) * 9);
    ctx.fill();
    const mx = (p.x + q.x) / 2 + (i === 0 || i === 3 ? -6 : 6) * (i < 2 ? -1 : 1);
    label(ctx, SUITS[p.s].verb, mx + (i === 0 || i === 1 ? 26 : -26), (p.y + q.y) / 2, 11, lit ? '#B46900' : '#6B5A45');
  });
  for (const p of pos) {
    drawSuitShape(ctx, p.s, p.x, p.y - 4, focus === p.s ? 19 : 16);
    label(ctx, SUITS[p.s].name, p.x, p.y + 19, 11, SUITS[p.s].deep);
  }
  outlined(ctx, '+2', cx, cy - 4, 22, '#FFD764');
  label(ctx, 'beats next', cx, cy + 16, 10, '#6B5A45');
}
