// Paints one card: ivory stock, big value numeral + suit shape, brass-and-plum
// cost hexagon, illustrated vignette, name ribbon and ability line. Also backs.

import { INK, IVORY, PLUM, BRASS, BRASS_LIGHT, font, DISPLAY_FONT } from '../core/game-config.js';
import { SUITS, drawSuitShape } from '../cards/suit-colour-and-shape.js';
import { abilityOf } from '../cards/card-catalog.js';
import { drawIllustration } from '../cards/card-illustrations.js';

function hexagon(ctx, cx, cy, r) {
  ctx.beginPath();
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
    ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
  }
  ctx.closePath();
}

export function drawCostBadge(ctx, cost, cx, cy, r) {
  hexagon(ctx, cx, cy, r);
  ctx.fillStyle = BRASS;
  ctx.fill();
  ctx.lineWidth = Math.max(1, r * 0.12);
  ctx.strokeStyle = INK;
  ctx.stroke();
  hexagon(ctx, cx, cy, r * 0.74);
  ctx.fillStyle = PLUM;
  ctx.fill();
  ctx.fillStyle = BRASS_LIGHT;
  ctx.font = font(Math.round(r * 1.05));
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(cost), cx, cy + r * 0.06);
}

function frame(ctx, x, y, w, h, fill, edge, gilded) {
  const r = Math.max(5, w * 0.08);
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = Math.max(2, w * 0.035);
  ctx.strokeStyle = gilded ? '#E8B730' : edge;
  ctx.stroke();
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = INK;
  ctx.stroke();
}

export function drawCardBack(ctx, x, y, w, h, suit = null) {
  ctx.save();
  frame(ctx, x, y, w, h, '#7A3E2A', '#3B1E12', false);
  ctx.beginPath();
  ctx.roundRect(x + w * 0.1, y + w * 0.1, w * 0.8, h - w * 0.2, w * 0.05);
  ctx.strokeStyle = BRASS_LIGHT;
  ctx.lineWidth = Math.max(1, w * 0.025);
  ctx.stroke();
  const cx = x + w / 2;
  const cy = y + h / 2;
  ctx.beginPath();
  ctx.moveTo(cx, cy - h * 0.28);
  ctx.lineTo(cx + w * 0.28, cy);
  ctx.lineTo(cx, cy + h * 0.28);
  ctx.lineTo(cx - w * 0.28, cy);
  ctx.closePath();
  ctx.fillStyle = suit ? '#FFF3D6' : '#A65A33';
  ctx.fill();
  ctx.strokeStyle = BRASS_LIGHT;
  ctx.stroke();
  if (suit) {
    drawSuitShape(ctx, suit, cx, cy, w * 0.2);
    ctx.fillStyle = BRASS_LIGHT;
    ctx.font = font(Math.round(w * 0.2));
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('?', cx, y + h * 0.88);
  }
  ctx.restore();
}

export function drawCard(ctx, card, x, y, w, h, opts = {}) {
  if (opts.back) {
    drawCardBack(ctx, x, y, w, h, opts.showSuit ? card.suit : null);
    return;
  }
  if (card.veiled && !opts.reveal) {
    drawCardBack(ctx, x, y, w, h, card.suit);
    return;
  }
  const s = SUITS[card.suit];
  ctx.save();
  if (opts.glow) {
    ctx.shadowColor = opts.glow;
    ctx.shadowBlur = 18;
  }
  frame(ctx, x, y, w, h, IVORY, s.main, card.gilded);
  ctx.shadowBlur = 0;
  const pad = w * 0.07;
  const illoY = y + h * 0.22;
  const illoH = h * (w < 100 ? 0.5 : 0.42);
  drawIllustration(ctx, card.motif, x + pad, illoY, w - pad * 2, illoH, card.suit, card.variant);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1;
  ctx.strokeRect(x + pad, illoY, w - pad * 2, illoH);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = font(Math.round(w * 0.3), 'bold', DISPLAY_FONT);
  ctx.lineWidth = Math.max(2, w * 0.04);
  ctx.strokeStyle = IVORY;
  const numX = x + w * 0.19;
  const numY = y + h * 0.11;
  ctx.strokeText(String(card.value), numX, numY);
  ctx.fillStyle = s.deep;
  ctx.fillText(String(card.value), numX, numY);
  drawSuitShape(ctx, card.suit, x + w * 0.43, y + h * 0.1, w * 0.095);
  drawCostBadge(ctx, card.cost, x + w - w * 0.16, y + w * 0.16, w * 0.13);
  if (card.gilded) {
    const gx = x + w - w * 0.16;
    const gy = y + w * 0.34;
    ctx.fillStyle = '#E8B730';
    ctx.beginPath();
    ctx.roundRect(gx - w * 0.11, gy - w * 0.055, w * 0.22, w * 0.11, w * 0.04);
    ctx.fill();
    ctx.fillStyle = '#5A3000';
    ctx.font = font(Math.round(w * 0.085));
    ctx.fillText('+1', gx, gy + 1);
  }
  drawCaption(ctx, card, x, y, w, h, s, illoY + illoH);
  ctx.restore();
}

function drawCaption(ctx, card, x, y, w, h, s, top) {
  const ribbonH = h * 0.1;
  ctx.fillStyle = s.main;
  ctx.fillRect(x + 2, top + 2, w - 4, ribbonH);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = font(Math.round(w * (w < 100 ? 0.12 : 0.095)));
  const label = w < 100 ? abilityOf(card).name.toUpperCase() : card.name;
  ctx.fillText(label, x + w / 2, top + 2 + ribbonH / 2 + 1, w - 8);
  if (w < 100) return;
  const ability = abilityOf(card);
  ctx.fillStyle = s.deep;
  ctx.font = font(Math.round(w * 0.09));
  ctx.fillText(ability.name.toUpperCase(), x + w / 2, top + ribbonH + h * 0.075);
  ctx.fillStyle = INK;
  ctx.font = font(Math.round(w * 0.082), '600');
  ctx.fillText(ability.text, x + w / 2, top + ribbonH + h * 0.15, w - 10);
}
