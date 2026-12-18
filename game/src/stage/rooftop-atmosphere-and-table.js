// Rooftop sky, harbor skyline, walnut frame and woven emerald silk baize.

import { W, H, LAYOUT, BAIZE, BAIZE_DEEP } from '../core/game-config.js';
import { makeRng } from '../core/seeded-rng.js';
import { rr } from './canvas-and-paint-kit.js';
import { drawLanternString, drawSkyKite } from './festival-kites-and-lanterns.js';

export const SKIES = {
  dusk: ['#241F4A', '#5E3463', '#C9673E', '#FFC46B'],
  storm: ['#07081F', '#1C1238', '#45132A', '#8E2A1E'],
  gold: ['#2C0F05', '#6A240C', '#B9561A', '#FFCF73'],
};

export function drawSky(ctx, palette, horizon, sunX = 760, glow = 1) {
  const g = ctx.createLinearGradient(0, 0, 0, horizon);
  palette.forEach((c, i) => g.addColorStop(i / (palette.length - 1), c));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, horizon);
  const sun = ctx.createRadialGradient(sunX, horizon, 4, sunX, horizon, horizon * 1.6);
  sun.addColorStop(0, `rgba(255,236,170,${0.95 * glow})`);
  sun.addColorStop(0.18, `rgba(255,190,100,${0.45 * glow})`);
  sun.addColorStop(1, 'rgba(255,160,80,0)');
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, W, horizon);
}

function drawHouse(ctx, x, base, w, h, rng, tone) {
  ctx.fillStyle = tone;
  ctx.fillRect(x, base - h, w, h);
  ctx.beginPath();
  ctx.moveTo(x - 4, base - h);
  ctx.lineTo(x + w / 2, base - h - w * 0.45);
  ctx.lineTo(x + w + 4, base - h);
  ctx.fill();
  for (let wy = base - h + 6; wy < base - 6; wy += 11) {
    for (let wx = x + 4; wx < x + w - 6; wx += 9) {
      if (rng.next() < 0.42) continue;
      ctx.fillStyle = rng.next() < 0.5 ? 'rgba(255,196,96,0.95)' : 'rgba(255,150,70,0.8)';
      ctx.fillRect(wx, wy, 4, 5);
    }
  }
  ctx.fillStyle = tone;
}

export function drawSkyline(ctx, base, opts = {}) {
  const rng = makeRng(opts.seed || 11);
  const far = opts.far || 'rgba(70,34,48,0.85)';
  const near = opts.near || '#2A1420';
  for (let x = -10; x < W; x += 34 + rng.int(0, 20)) drawHouse(ctx, x, base - 10, 30 + rng.int(0, 14), 20 + rng.int(0, 26), rng, far);
  for (let x = -20; x < W; x += 46 + rng.int(0, 24)) drawHouse(ctx, x, base, 40 + rng.int(0, 16), 14 + rng.int(0, 24), rng, near);
}

export function drawBaize(ctx, rect) {
  const { x, y, w, h } = rect;
  rr(ctx, x, y, w, h, 16);
  const g = ctx.createRadialGradient(x + w / 2, y + h * 0.42, 40, x + w / 2, y + h / 2, w * 0.62);
  g.addColorStop(0, '#2FA08A');
  g.addColorStop(0.45, BAIZE);
  g.addColorStop(1, BAIZE_DEEP);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.lineWidth = 1;
  for (let i = -h; i < w; i += 5) {
    ctx.strokeStyle = 'rgba(232,255,244,0.08)';
    ctx.beginPath();
    ctx.moveTo(x + i, y);
    ctx.lineTo(x + i + h, y + h);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(0,30,25,0.12)';
    ctx.beginPath();
    ctx.moveTo(x + i + h, y);
    ctx.lineTo(x + i, y + h);
    ctx.stroke();
  }
  const spot = ctx.createRadialGradient(x + w / 2, y + 30, 10, x + w / 2, y + 80, w * 0.55);
  spot.addColorStop(0, 'rgba(255,214,130,0.42)');
  spot.addColorStop(1, 'rgba(255,226,150,0)');
  ctx.fillStyle = spot;
  ctx.fillRect(x, y, w, h);
  ctx.restore();
  rr(ctx, x + 4, y + 4, w - 8, h - 8, 13);
  ctx.strokeStyle = 'rgba(246,217,138,0.75)';
  ctx.lineWidth = 2;
  ctx.stroke();
  rr(ctx, x, y, w, h, 16);
  ctx.strokeStyle = '#1C0E05';
  ctx.lineWidth = 3;
  ctx.stroke();
}

function woodGrain(ctx, top) {
  const rng = makeRng(4);
  ctx.lineWidth = 1.5;
  for (let y = top + 6; y < H; y += 5 + rng.int(0, 5)) {
    ctx.strokeStyle = rng.next() < 0.5 ? 'rgba(255,200,140,0.07)' : 'rgba(20,8,2,0.25)';
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(W * 0.3, y + rng.int(-6, 6), W * 0.7, y + rng.int(-6, 6), W, y);
    ctx.stroke();
  }
}

function paintStaticTable(ctx) {
  drawSky(ctx, SKIES.dusk, 150, 700);
  drawSkyline(ctx, 140);
  const wood = ctx.createLinearGradient(0, 112, 0, H);
  wood.addColorStop(0, '#6A3B1E');
  wood.addColorStop(0.5, '#4A2814');
  wood.addColorStop(1, '#2A160A');
  rr(ctx, 0, 112, W, H - 112, 18);
  ctx.fillStyle = wood;
  ctx.fill();
  ctx.strokeStyle = '#E9BE62';
  ctx.lineWidth = 3;
  ctx.stroke();
  woodGrain(ctx, 112);
  drawBaize(ctx, LAYOUT.table);
  const vignette = ctx.createRadialGradient(W / 2, H / 2, 300, W / 2, H / 2, 820);
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(1, 'rgba(10,3,0,0.62)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, W, H);
}

let cache = null;

export function drawTableScene(ctx, t = 0) {
  if (!cache) {
    cache = document.createElement('canvas');
    cache.width = W * 2;
    cache.height = H * 2;
    const c = cache.getContext('2d');
    c.scale(2, 2);
    paintStaticTable(c);
  }
  ctx.drawImage(cache, 0, 0, W, H);
  drawLanternString(ctx, 286, 46, 470, 54, 10, 3, t);
  drawLanternString(ctx, 810, 54, 962, 46, 10, 3, t);
  drawSkyKite(ctx, 448, 70, 10, ['#E64833', '#FFD764'], t);
  drawSkyKite(ctx, 836, 76, 8, ['#2A9DF4', '#FFF1C8'], t + 700, -0.2);
}
