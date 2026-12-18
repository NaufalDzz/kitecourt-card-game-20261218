// Canvas setup and the sunlit rooftop table: sky, terracotta roofs, walnut rim,
// emerald-teal baize with brass inlay, plus shared panel/text/button painters.

import { W, H, INK, BRASS, BRASS_LIGHT, BAIZE, WALNUT, IVORY, font } from '../core/game-config.js';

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

export function drawSky(ctx, t = 0) {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#8FD3F0');
  sky.addColorStop(0.45, '#FCE3B0');
  sky.addColorStop(1, '#F6B27A');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,250,225,0.55)';
  ctx.beginPath();
  ctx.arc(1080, 130, 90, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 14; i += 1) {
    const x = i * 98 - 20;
    const top = 150 + ((i * 37) % 60);
    ctx.fillStyle = i % 2 ? '#C8643C' : '#B4532F';
    ctx.beginPath();
    ctx.moveTo(x, H);
    ctx.lineTo(x, top + 30);
    ctx.lineTo(x + 50, top);
    ctx.lineTo(x + 100, top + 30);
    ctx.lineTo(x + 100, H);
    ctx.fill();
  }
  const drift = Math.sin(t * 0.0006) * 8;
  drawKite(ctx, 180, 66 + drift, 20, '#E64833', t);
  drawKite(ctx, 880, 92 - drift, 16, '#22A65B', t + 900);
}

// A diamond kite with cross spars, a curving string and a bow-tail.
export function drawKite(ctx, x, y, s, color, t = 0) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(70,40,20,0.7)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x, y + s * 1.3);
  ctx.bezierCurveTo(x - s, y + s * 3, x + s * 1.5, y + s * 4, x - s * 0.5, y + s * 6);
  ctx.stroke();
  for (let i = 0; i < 3; i += 1) {
    const by = y + s * (1.9 + i * 1.1);
    const bx = x + Math.sin(t * 0.004 + i) * s * 0.4 - i * s * 0.15;
    ctx.fillStyle = i % 2 ? '#FFD764' : color;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx - s * 0.35, by - s * 0.22);
    ctx.lineTo(bx - s * 0.35, by + s * 0.22);
    ctx.lineTo(bx + s * 0.35, by - s * 0.22);
    ctx.lineTo(bx + s * 0.35, by + s * 0.22);
    ctx.closePath();
    ctx.fill();
  }
  ctx.beginPath();
  ctx.moveTo(x, y - s * 1.3);
  ctx.lineTo(x + s, y - s * 0.2);
  ctx.lineTo(x, y + s * 1.3);
  ctx.lineTo(x - s, y - s * 0.2);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,250,230,0.85)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x, y - s * 1.3);
  ctx.lineTo(x, y + s * 1.3);
  ctx.moveTo(x - s, y - s * 0.2);
  ctx.lineTo(x + s, y - s * 0.2);
  ctx.stroke();
  ctx.restore();
}

export function drawTable(ctx, t = 0) {
  drawSky(ctx, t);
  const wood = ctx.createLinearGradient(0, 520, 0, H);
  wood.addColorStop(0, '#7A4A28');
  wood.addColorStop(1, WALNUT);
  ctx.fillStyle = wood;
  ctx.fillRect(0, 540, W, H - 540);
  ctx.fillStyle = '#6B3F22';
  ctx.beginPath();
  ctx.roundRect(4, 134, 950, 416, 20);
  ctx.fill();
  const baize = ctx.createRadialGradient(480, 330, 60, 480, 330, 560);
  baize.addColorStop(0, '#36B09A');
  baize.addColorStop(1, BAIZE);
  ctx.fillStyle = baize;
  ctx.beginPath();
  ctx.roundRect(12, 142, 934, 400, 14);
  ctx.fill();
  ctx.strokeStyle = BRASS;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  for (let y = 150; y < 540; y += 6) ctx.fillRect(14, y, 930, 1);
}

export function drawPanel(ctx, r, opts = {}) {
  ctx.save();
  ctx.shadowColor = 'rgba(40,20,10,0.35)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 3;
  ctx.beginPath();
  ctx.roundRect(r.x, r.y, r.w, r.h, opts.radius || 12);
  ctx.fillStyle = opts.fill || 'rgba(255,248,232,0.94)';
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = opts.thick || 2.5;
  ctx.strokeStyle = opts.edge || BRASS;
  ctx.stroke();
  ctx.restore();
  if (opts.title) {
    label(ctx, opts.title, r.x + 12, r.y + 16, 13, opts.titleColor || '#8A4B12', 'left');
  }
}

export function label(ctx, str, x, y, size, color = INK, align = 'center', weight = 'bold', maxW) {
  ctx.font = font(size, weight);
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  if (maxW) ctx.fillText(str, x, y, maxW);
  else ctx.fillText(str, x, y);
}

// Shrinks the font (not the glyph width) until the text fits, never below 11px.
export function fitLabel(ctx, str, x, y, size, color, maxW, weight = 'bold') {
  let s = size;
  ctx.font = font(s, weight);
  while (s > 11 && ctx.measureText(str).width > maxW) {
    s -= 1;
    ctx.font = font(s, weight);
  }
  label(ctx, str, x, y, s, color, 'left', weight, maxW);
}

export function outlined(ctx, str, x, y, size, fill, stroke = INK, family) {
  ctx.font = family ? `bold ${size}px ${family}` : font(size);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = Math.max(3, size * 0.14);
  ctx.strokeStyle = stroke;
  ctx.strokeText(str, x, y);
  ctx.fillStyle = fill;
  ctx.fillText(str, x, y);
}

const TONES = {
  gold: ['#FFD764', '#E59A12', '#6B3A00'],
  teal: ['#5FD3BD', '#1D8C78', '#0B3D35'],
  plum: ['#9C5A97', '#5A2A57', '#FFFFFF'],
  ivory: ['#FFFDF5', '#F1E2BF', INK],
  red: ['#FF8A6B', '#C8361F', '#FFFFFF'],
};

export function drawButton(ctx, r, text, opts = {}) {
  const [top, bottom, ink] = TONES[opts.tone || 'ivory'];
  ctx.save();
  const g = ctx.createLinearGradient(0, r.y, 0, r.y + r.h);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.shadowColor = 'rgba(40,20,10,0.4)';
  ctx.shadowBlur = opts.hot ? 16 : 6;
  ctx.shadowOffsetY = 3;
  ctx.beginPath();
  ctx.roundRect(r.x, r.y, r.w, r.h, Math.min(14, r.h / 2.4));
  ctx.fillStyle = opts.disabled ? '#CFC3AE' : g;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = opts.hot ? BRASS_LIGHT : INK;
  ctx.stroke();
  ctx.restore();
  label(ctx, text, r.x + r.w / 2, r.y + r.h / 2 + 1, opts.size || 18, ink);
  if (opts.key) {
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.beginPath();
    ctx.roundRect(r.x + r.w - 34, r.y + r.h / 2 - 11, 26, 22, 5);
    ctx.fill();
    label(ctx, opts.key, r.x + r.w - 21, r.y + r.h / 2 + 1, 12, ink === INK ? INK : IVORY);
  }
}
