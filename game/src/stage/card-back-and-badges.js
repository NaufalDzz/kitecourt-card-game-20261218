// Card back, double-coded suit badge, wind cost gem, value shield and tag chips.

import { INK, font } from '../core/game-config.js';
import { SUITS, drawSuitShape } from '../cards/suit-colour-and-shape.js';
import { rr, outlined } from './canvas-and-paint-kit.js';
import { drawSkyKite } from './festival-kites-and-lanterns.js';

export function drawSuitBadge(ctx, suit, cx, cy, r) {
  const s = SUITS[suit];
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = '#FFF8E6';
  ctx.fill();
  ctx.lineWidth = Math.max(1.5, r * 0.22);
  ctx.strokeStyle = s.deep;
  ctx.stroke();
  drawSuitShape(ctx, suit, cx, cy, r * 0.66);
}

export function drawCostGem(ctx, cost, cx, cy, r) {
  ctx.beginPath();
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
    ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
  }
  ctx.closePath();
  const g = ctx.createLinearGradient(cx, cy - r, cx, cy + r);
  g.addColorStop(0, '#9AF0FF');
  g.addColorStop(0.5, '#2E8FC0');
  g.addColorStop(1, '#123E6A');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = Math.max(1.5, r * 0.16);
  ctx.strokeStyle = '#0B2238';
  ctx.stroke();
  outlined(ctx, String(cost), cx, cy + 1, r * 1.15, '#FFFFFF', '#0B2238');
}

export function drawValueShield(ctx, card, x, y, size) {
  const s = SUITS[card.suit];
  rr(ctx, x, y, size, size * 1.08, size * 0.26);
  const g = ctx.createLinearGradient(x, y, x, y + size);
  g.addColorStop(0, card.gilded ? '#FFE9A0' : s.main);
  g.addColorStop(1, card.gilded ? '#B9821E' : s.deep);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = Math.max(1.5, size * 0.07);
  ctx.strokeStyle = INK;
  ctx.stroke();
  const shown = card.value + (card.gilded ? 1 : 0);
  outlined(ctx, String(shown), x + size / 2, y + size * 0.56, size * 0.82, '#FFFFFF', INK);
}

export function drawTagChip(ctx, text, cx, cy, fill = '#FFD764', ink = INK) {
  ctx.font = font(12);
  const w = ctx.measureText(text).width + 16;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 6;
  rr(ctx, cx - w / 2, cy - 10, w, 20, 10);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();
  rr(ctx, cx - w / 2, cy - 10, w, 20, 10);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.fillStyle = ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, cx, cy + 1);
}

export function drawCardBack(ctx, x, y, w, h, suit = null) {
  rr(ctx, x, y, w, h, Math.min(10, w * 0.1));
  const g = ctx.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, '#3A2A6A');
  g.addColorStop(1, '#170F30');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#E9C46A';
  ctx.stroke();
  rr(ctx, x + 5, y + 5, w - 10, h - 10, 6);
  ctx.strokeStyle = 'rgba(233,196,106,0.6)';
  ctx.lineWidth = 1;
  ctx.stroke();
  drawSkyKite(ctx, x + w / 2, y + h * 0.36, Math.min(w, h) * 0.2, ['#F2C65A', '#8A5A12'], 0, 0);
  if (suit) drawSuitBadge(ctx, suit, x + w / 2, y + h * 0.8, Math.min(14, w * 0.16));
}
