// Canvas setup, typography helpers, walnut-and-brass panels and cream cards.

import { W, H, INK, CREAM, BRASS_LIGHT, BRASS_DEEP, font, DISPLAY_FONT } from '../core/game-config.js';

export function setupCanvas(canvas) {
  const ctx = canvas.getContext('2d');
  const fit = () => {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const s = Math.min(window.innerWidth / W, window.innerHeight / H);
    canvas.width = Math.round(W * dpr * s);
    canvas.height = Math.round(H * dpr * s);
    canvas.style.width = `${Math.round(W * s)}px`;
    canvas.style.height = `${Math.round(H * s)}px`;
    ctx.setTransform(dpr * s, 0, 0, dpr * s, 0, 0);
  };
  fit();
  window.addEventListener('resize', fit);
  return ctx;
}

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export function grad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c));
  return g;
}

export function paint(ctx, fill, stroke, lw = 1.5) {
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.stroke(); }
}

export function label(ctx, str, x, y, size, color = INK, align = 'center', weight = 'bold', maxW = undefined) {
  ctx.font = font(size, weight);
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(str, x, y, maxW);
}

export function fitLabel(ctx, str, x, y, size, color, maxW, align = 'center', weight = 'bold') {
  let s = size;
  ctx.font = font(s, weight);
  while (s > 8 && ctx.measureText(str).width > maxW) ctx.font = font((s -= 1), weight);
  label(ctx, str, x, y, s, color, align, weight);
}

export function outlined(ctx, str, x, y, size, fill, stroke = INK, family = undefined, align = 'center') {
  ctx.font = font(size, 'bold', family);
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = Math.max(3, size * 0.16);
  ctx.strokeStyle = stroke;
  ctx.strokeText(str, x, y);
  ctx.fillStyle = fill;
  ctx.fillText(str, x, y);
}

export function embossed(ctx, str, x, y, size, opts = {}) {
  ctx.save();
  ctx.font = font(size, 'bold', opts.family || DISPLAY_FONT);
  ctx.textAlign = opts.align || 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = size * 0.14;
  ctx.strokeStyle = opts.stroke || '#2A1405';
  ctx.strokeText(str, x + size * 0.03, y + size * 0.06);
  ctx.strokeText(str, x, y);
  ctx.fillStyle = grad(ctx, 0, y - size / 2, 0, y + size / 2, opts.colors || ['#FFF6C9', '#F7CF5A', '#C98A1C', '#FFE08A']);
  if (opts.glow) { ctx.shadowColor = opts.glow; ctx.shadowBlur = size * 0.4; }
  ctx.fillText(str, x, y);
  ctx.restore();
}

export function wrapText(ctx, text, x, y, maxW, lineH, size, color, weight = 'bold', align = 'left') {
  ctx.font = font(size, weight);
  let line = '';
  let row = 0;
  for (const word of text.split(' ')) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      label(ctx, line, x, y + row * lineH, size, color, align, weight);
      line = word;
      row += 1;
    } else line = test;
  }
  label(ctx, line, x, y + row * lineH, size, color, align, weight);
  return row + 1;
}

function brassStroke(ctx, x, y, w, h, r, width) {
  rr(ctx, x, y, w, h, r);
  paint(ctx, null, grad(ctx, x, y, x, y + h, [BRASS_LIGHT, '#B07A22', '#F0C96A']), width);
}

export function walnutPanel(ctx, rect, opts = {}) {
  const { x, y, w, h } = rect;
  const r = opts.r ?? 12;
  ctx.save();
  ctx.shadowColor = 'rgba(10,4,0,0.55)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 5;
  rr(ctx, x, y, w, h, r);
  paint(ctx, grad(ctx, x, y, x, y + h, [opts.top || '#5C3520', opts.bottom || '#2B170A']));
  ctx.restore();
  brassStroke(ctx, x + 1.5, y + 1.5, w - 3, h - 3, r, opts.glow ? 3.5 : 2.5);
  if (opts.glow) {
    ctx.save();
    ctx.shadowColor = opts.glow;
    ctx.shadowBlur = 18;
    brassStroke(ctx, x + 1.5, y + 1.5, w - 3, h - 3, r, 2);
    ctx.restore();
  }
  if (opts.title) {
    ctx.fillStyle = 'rgba(246,217,138,0.12)';
    ctx.fillRect(x + 10, y + 26, w - 20, 1.5);
    label(ctx, opts.title, x + 14, y + 15, 13, BRASS_LIGHT, 'left');
  }
}

export function creamPanel(ctx, rect, opts = {}) {
  const { x, y, w, h } = rect;
  rr(ctx, x, y, w, h, opts.r ?? 8);
  paint(ctx, grad(ctx, x, y, x, y + h, [opts.top || '#FFF7E1', opts.bottom || CREAM]), opts.stroke || BRASS_DEEP, 1.5);
}
