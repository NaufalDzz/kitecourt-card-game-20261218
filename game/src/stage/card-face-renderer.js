// Card face renderer: suit/Gilded frame, painted art window, value, cost and ability.

import { INK, IVORY } from '../core/game-config.js';
import { SUITS } from '../cards/suit-colour-and-shape.js';
import { abilityOf } from '../cards/card-catalog.js';
import { rr, grad, paint, fitLabel, wrapText } from './canvas-and-paint-kit.js';
import { drawCardArt } from './painted-art-atlas.js';
import { drawSuitBadge, drawCostGem, drawValueShield, drawTagChip } from './card-back-and-badges.js';

function artWindow(ctx, card, x, y, w, h) {
  ctx.save();
  rr(ctx, x, y, w, h, 6);
  ctx.clip();
  drawCardArt(ctx, card.motif, card.suit, x, y, w, h);
  ctx.fillStyle = grad(ctx, 0, y + h * 0.65, 0, y + h, ['rgba(0,0,0,0)', 'rgba(0,0,0,0.3)']);
  ctx.fillRect(x, y, w, h);
  ctx.restore();
  rr(ctx, x, y, w, h, 6);
  paint(ctx, null, 'rgba(36,22,13,0.85)', 1.5);
}

function bigFace(ctx, card, x, y, w, h, opts) {
  const s = SUITS[card.suit];
  const artH = Math.round(h * 0.5);
  artWindow(ctx, card, x + 7, y + 7, w - 14, artH);
  drawValueShield(ctx, card, x + 4, y + 4, 36);
  drawCostGem(ctx, opts.cost ?? card.cost, x + w - 17, y + 19, 14);
  drawSuitBadge(ctx, card.suit, x + w - 19, y + artH - 6, 13);
  const py = y + artH + 11;
  rr(ctx, x + 6, py, w - 12, 20, 5);
  paint(ctx, IVORY);
  fitLabel(ctx, card.name, x + w / 2, py + 10.5, 13, INK, w - 20);
  rr(ctx, x + 6, py + 24, w - 12, h - artH - 42, 6);
  paint(ctx, 'rgba(255,248,228,0.94)');
  const ab = abilityOf(card);
  fitLabel(ctx, ab.name.toUpperCase(), x + w / 2, py + 35, 12, s.deep, w - 20);
  wrapText(ctx, ab.text, x + w / 2, py + 51, w - 16, 12, 11, '#3B2A1E', 'bold', 'center');
}

function smallFace(ctx, card, x, y, w, h, opts) {
  const s = SUITS[card.suit];
  artWindow(ctx, card, x + 5, y + 5, w - 10, h - 29);
  drawValueShield(ctx, card, x + 3, y + 3, 28);
  drawCostGem(ctx, opts.cost ?? card.cost, x + w - 13, y + 13, 10);
  drawSuitBadge(ctx, card.suit, x + w - 13, y + h - 34, 10);
  rr(ctx, x + 4, y + h - 22, w - 8, 18, 4);
  paint(ctx, 'rgba(255,248,228,0.95)');
  fitLabel(ctx, abilityOf(card).name.toUpperCase(), x + w / 2, y + h - 12.5, 11, s.deep, w - 12);
}

export function drawCard(ctx, card, x, y, w, h, opts = {}) {
  const r = Math.max(6, w * 0.08);
  const s = SUITS[card.suit];
  ctx.save();
  ctx.shadowColor = opts.glow || 'rgba(8,3,0,0.55)';
  ctx.shadowBlur = opts.glow ? 22 : 10;
  ctx.shadowOffsetY = opts.glow ? 0 : 5;
  rr(ctx, x, y, w, h, r);
  paint(ctx, '#000');
  ctx.restore();
  rr(ctx, x, y, w, h, r);
  const stops = card.gilded ? ['#FFF1B0', '#D9A23A', '#FFE08A'] : [s.main, s.deep];
  paint(ctx, grad(ctx, x, y, x + w, y + h, stops), INK, 2);
  if (w >= 110) bigFace(ctx, card, x, y, w, h, opts);
  else smallFace(ctx, card, x, y, w, h, opts);
  if (opts.glow) { rr(ctx, x - 2, y - 2, w + 4, h + 4, r + 2); paint(ctx, null, opts.glow, 3); }
  if (opts.dim) { rr(ctx, x, y, w, h, r); paint(ctx, 'rgba(20,10,4,0.45)'); }
  if (opts.tag) drawTagChip(ctx, opts.tag.text, x + w / 2, w >= 110 ? y - 8 : y + h - 40, opts.tag.fill);
}
