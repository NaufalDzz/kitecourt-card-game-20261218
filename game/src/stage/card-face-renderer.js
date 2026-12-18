// Card face renderer: suit/Gilded frame, painted art window, value, cost and ability.

import { INK, IVORY } from '../core/game-config.js';
import { SUITS } from '../cards/suit-colour-and-shape.js';
import { abilityOf } from '../cards/card-catalog.js';
import { rr, fitLabel, wrapText } from './canvas-and-paint-kit.js';
import { drawCardArt } from './painted-art-atlas.js';
import { drawSuitBadge, drawCostGem, drawValueShield, drawTagChip } from './card-back-and-badges.js';

function frame(ctx, card, x, y, w, h, r) {
  const s = SUITS[card.suit];
  const g = ctx.createLinearGradient(x, y, x + w, y + h);
  if (card.gilded) {
    g.addColorStop(0, '#FFF1B0');
    g.addColorStop(0.5, '#D9A23A');
    g.addColorStop(1, '#FFE08A');
  } else {
    g.addColorStop(0, s.main);
    g.addColorStop(1, s.deep);
  }
  rr(ctx, x, y, w, h, r);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = INK;
  ctx.stroke();
}

function artWindow(ctx, card, x, y, w, h) {
  ctx.save();
  rr(ctx, x, y, w, h, 6);
  ctx.clip();
  drawCardArt(ctx, card.motif, card.suit, x, y, w, h);
  const shade = ctx.createLinearGradient(0, y, 0, y + h);
  shade.addColorStop(0.7, 'rgba(0,0,0,0)');
  shade.addColorStop(1, 'rgba(0,0,0,0.3)');
  ctx.fillStyle = shade;
  ctx.fillRect(x, y, w, h);
  ctx.restore();
  rr(ctx, x, y, w, h, 6);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(36,22,13,0.85)';
  ctx.stroke();
}

function bigFace(ctx, card, x, y, w, h, opts) {
  const s = SUITS[card.suit];
  const artH = Math.round(h * 0.5);
  artWindow(ctx, card, x + 7, y + 7, w - 14, artH);
  drawValueShield(ctx, card, x + 4, y + 4, 36);
  drawCostGem(ctx, opts.cost ?? card.cost, x + w - 17, y + 19, 14);
  drawSuitBadge(ctx, card.suit, x + w - 19, y + artH - 6, 13);
  const plateY = y + artH + 11;
  rr(ctx, x + 6, plateY, w - 12, 20, 5);
  ctx.fillStyle = IVORY;
  ctx.fill();
  fitLabel(ctx, card.name, x + w / 2, plateY + 10.5, 13, INK, w - 20);
  rr(ctx, x + 6, plateY + 24, w - 12, h - artH - 42, 6);
  ctx.fillStyle = 'rgba(255,248,228,0.94)';
  ctx.fill();
  const ability = abilityOf(card);
  fitLabel(ctx, ability.name.toUpperCase(), x + w / 2, plateY + 35, 12, s.deep, w - 20);
  wrapText(ctx, ability.text, x + w / 2, plateY + 51, w - 16, 12, 11, '#3B2A1E', 'bold', 'center');
}

function smallFace(ctx, card, x, y, w, h) {
  const s = SUITS[card.suit];
  artWindow(ctx, card, x + 5, y + 5, w - 10, h - 29);
  drawValueShield(ctx, card, x + 3, y + 3, 28);
  drawSuitBadge(ctx, card.suit, x + w - 14, y + 14, 10);
  rr(ctx, x + 4, y + h - 22, w - 8, 18, 4);
  ctx.fillStyle = 'rgba(255,248,228,0.95)';
  ctx.fill();
  fitLabel(ctx, abilityOf(card).name.toUpperCase(), x + w / 2, y + h - 12.5, 11, s.deep, w - 12);
}

export function drawCard(ctx, card, x, y, w, h, opts = {}) {
  const r = Math.max(6, w * 0.08);
  ctx.save();
  ctx.shadowColor = opts.glow || 'rgba(8,3,0,0.55)';
  ctx.shadowBlur = opts.glow ? 22 : 10;
  ctx.shadowOffsetY = opts.glow ? 0 : 5;
  rr(ctx, x, y, w, h, r);
  ctx.fillStyle = '#000';
  ctx.fill();
  ctx.restore();
  frame(ctx, card, x, y, w, h, r);
  if (w >= 110) bigFace(ctx, card, x, y, w, h, opts);
  else smallFace(ctx, card, x, y, w, h);
  if (opts.glow) {
    rr(ctx, x - 2, y - 2, w + 4, h + 4, r + 2);
    ctx.lineWidth = 3;
    ctx.strokeStyle = opts.glow;
    ctx.stroke();
  }
  if (opts.dim) {
    rr(ctx, x, y, w, h, r);
    ctx.fillStyle = 'rgba(20,10,4,0.45)';
    ctx.fill();
  }
  if (opts.tag) drawTagChip(ctx, opts.tag.text, x + w / 2, w >= 110 ? y - 8 : y + h - 40, opts.tag.fill);
}
