// Card back, suit badge, ivory-amber wind cost gem, value shield and tag chips.

import { INK, font } from '../core/game-config.js';
import { SUITS, drawSuitShape } from '../cards/suit-colour-and-shape.js';
import { rr, grad, paint, outlined } from './canvas-and-paint-kit.js';
import { drawSkyKite } from './festival-kites-and-lanterns.js';

export function drawSuitBadge(ctx, suit, cx, cy, r) {
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  paint(ctx, '#FFF8E6', SUITS[suit].deep, Math.max(1.5, r * 0.22));
  drawSuitShape(ctx, suit, cx, cy, r * 0.66);
}

export function drawCostGem(ctx, cost, cx, cy, r) {
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
  }
  ctx.closePath();
  paint(ctx, grad(ctx, cx, cy - r, cx, cy + r, ['#FFF5D0', '#F5A623', '#B85A06']), '#FFF7E0', Math.max(2, r * 0.22));
  paint(ctx, null, INK, 1.2);
  ctx.font = font(Math.round(r * 1.15));
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = INK;
  ctx.fillText(String(cost), cx, cy + 1);
}

export function drawValueShield(ctx, card, x, y, size) {
  const s = SUITS[card.suit];
  rr(ctx, x, y, size, size * 1.08, size * 0.26);
  const stops = card.gilded ? ['#FFE9A0', '#B9821E'] : [s.main, s.deep];
  paint(ctx, grad(ctx, x, y, x, y + size, stops), INK, Math.max(1.5, size * 0.07));
  outlined(ctx, String(card.value + (card.gilded ? 1 : 0)), x + size / 2, y + size * 0.56, size * 0.82, '#FFFFFF', INK);
}

export function drawTagChip(ctx, text, cx, cy, fill = '#FFD764', ink = INK) {
  ctx.font = font(12);
  const w = ctx.measureText(text).width + 16;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 6;
  rr(ctx, cx - w / 2, cy - 10, w, 20, 10);
  paint(ctx, fill);
  ctx.restore();
  rr(ctx, cx - w / 2, cy - 10, w, 20, 10);
  paint(ctx, null, INK, 1.5);
  ctx.fillStyle = ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, cx, cy + 1);
}

export function drawCardBack(ctx, x, y, w, h, suit = null) {
  rr(ctx, x, y, w, h, Math.min(10, w * 0.1));
  paint(ctx, grad(ctx, x, y, x + w, y + h, ['#3A2A6A', '#170F30']), '#E9C46A', 2);
  rr(ctx, x + 5, y + 5, w - 10, h - 10, 6);
  paint(ctx, null, 'rgba(233,196,106,0.6)', 1);
  drawSkyKite(ctx, x + w / 2, y + h * 0.36, Math.min(w, h) * 0.2, ['#F2C65A', '#8A5A12'], 0, 0);
  if (suit) drawSuitBadge(ctx, suit, x + w / 2, y + h * 0.8, Math.min(14, w * 0.16));
}
