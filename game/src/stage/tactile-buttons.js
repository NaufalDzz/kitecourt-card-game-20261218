// Tactile buttons: jewel, brass or walnut faces with bevel, edge and key-hint chip.

import { INK, CREAM } from '../core/game-config.js';
import { rr, grad, paint, label, fitLabel } from './canvas-and-paint-kit.js';

export const FACES = {
  gold: ['#FFE58A', '#D9861C'],
  teal: ['#7FE0D0', '#1E7F72'],
  plum: ['#D7A6F0', '#6E3C8E'],
  cream: ['#F6E7C4', '#B89A62'],
  ember: ['#FF8A70', '#A3261A'],
  walnut: ['#5A3520', '#2A160A'],
};

export function drawButton(ctx, rect, text, opts = {}) {
  const { x, y, w, h } = rect;
  const walnut = opts.face === 'walnut';
  const face = typeof opts.face === 'string' ? FACES[opts.face] : opts.face || FACES.gold;
  const ink = opts.ink || (walnut ? CREAM : INK);
  const r = opts.r ?? 10;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 4;
  rr(ctx, x, y, w, h, r);
  paint(ctx, grad(ctx, x, y, x, y + h, face));
  ctx.restore();
  rr(ctx, x + 3, y + 3, w - 6, h * 0.42, r - 3);
  paint(ctx, 'rgba(255,255,255,0.22)');
  rr(ctx, x, y, w, h, r);
  paint(ctx, null, walnut ? '#C9922E' : '#4A2A08', 2);
  fitLabel(ctx, text, x + w / 2 - (opts.key ? 10 : 0), y + h / 2 + 1, opts.size || Math.min(22, h * 0.42), ink, w - (opts.key ? 40 : 14));
  if (!opts.key) return;
  ctx.font = 'bold 12px sans-serif';
  const kw = Math.max(22, ctx.measureText(opts.key).width + 8);
  rr(ctx, x + w - kw - 8, y + h / 2 - 10, kw, 20, 5);
  paint(ctx, 'rgba(0,0,0,0.28)');
  label(ctx, opts.key, x + w - kw / 2 - 8, y + h / 2 + 1, 12, walnut ? ink : '#FFF6E2');
}
