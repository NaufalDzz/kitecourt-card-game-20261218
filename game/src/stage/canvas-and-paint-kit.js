// Canvas setup, typography helpers, walnut-and-brass panels and cream cards.

import { W, H, INK, CREAM, BRASS_LIGHT, BRASS_DEEP, font, DISPLAY_FONT } from '../core/game-config.js';

export function setupCanvas(canvas) {
  const ctx = canvas.getContext('2d');
  const fit = () => {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
    canvas.width = Math.round(W * dpr * scale);
    canvas.height = Math.round(H * dpr * scale);
    canvas.style.width = `${Math.round(W * scale)}px`;
    canvas.style.height = `${Math.round(H * scale)}px`;
    ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);
  };
  fit();
  window.addEventListener('resize', fit);
  return ctx;
}

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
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
  while (s > 8 && ctx.measureText(str).width > maxW) {
    s -= 1;
    ctx.font = font(s, weight);
  }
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
  const g = ctx.createLinearGradient(0, y - size / 2, 0, y + size / 2);
  const stops = opts.colors || ['#FFF6C9', '#F7CF5A', '#C98A1C', '#FFE08A'];
  stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c));
  ctx.fillStyle = g;
  if (opts.glow) {
    ctx.shadowColor = opts.glow;
    ctx.shadowBlur = size * 0.4;
  }
  ctx.fillText(str, x, y);
  ctx.restore();
}

export function wrapText(ctx, text, x, y, maxW, lineH, size, color, weight = 'bold', align = 'left') {
  ctx.font = font(size, weight);
  const words = text.split(' ');
  let line = '';
  let row = 0;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      label(ctx, line, x, y + row * lineH, size, color, align, weight);
      line = word;
      row += 1;
    } else {
      line = test;
    }
  }
  label(ctx, line, x, y + row * lineH, size, color, align, weight);
  return row + 1;
}

function brassStroke(ctx, x, y, w, h, r, width) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, BRASS_LIGHT);
  g.addColorStop(0.5, '#B07A22');
  g.addColorStop(1, '#F0C96A');
  rr(ctx, x, y, w, h, r);
  ctx.lineWidth = width;
  ctx.strokeStyle = g;
  ctx.stroke();
}

export function walnutPanel(ctx, rect, opts = {}) {
  const { x, y, w, h } = rect;
  const r = opts.r ?? 12;
  ctx.save();
  ctx.shadowColor = 'rgba(10,4,0,0.55)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 5;
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, opts.top || '#5C3520');
  g.addColorStop(1, opts.bottom || '#2B170A');
  rr(ctx, x, y, w, h, r);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.restore();
  brassStroke(ctx, x + 1.5, y + 1.5, w - 3, h - 3, r, opts.glow ? 3.5 : 2.5);
  if (opts.glow) {
    ctx.save();
    ctx.shadowColor = opts.glow;
    ctx.shadowBlur = 18;
    brassStroke(ctx, x + 1.5, y + 1.5, w - 3, h - 3, r, 2);
    ctx.restore();
  }
  if (opts.title) panelTitle(ctx, opts.title, x, y, w);
}

function panelTitle(ctx, title, x, y, w) {
  ctx.fillStyle = 'rgba(246,217,138,0.12)';
  ctx.fillRect(x + 10, y + 26, w - 20, 1.5);
  label(ctx, title, x + 14, y + 15, 13, BRASS_LIGHT, 'left');
}

export function creamPanel(ctx, rect, opts = {}) {
  const { x, y, w, h } = rect;
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, opts.top || '#FFF7E1');
  g.addColorStop(1, opts.bottom || CREAM);
  rr(ctx, x, y, w, h, opts.r ?? 8);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = opts.stroke || BRASS_DEEP;
  ctx.stroke();
}
