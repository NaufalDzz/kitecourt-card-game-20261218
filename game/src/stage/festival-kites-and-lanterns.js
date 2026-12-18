// Paper lanterns, lantern strings, patterned silk kites and drifting embers.

import { makeRng } from '../core/seeded-rng.js';

export function drawLantern(ctx, x, y, s, color = '#FF8A3D', t = 0) {
  const flicker = 0.85 + Math.sin(t * 0.006 + x) * 0.15;
  const halo = ctx.createRadialGradient(x, y, 1, x, y, s * 3.2);
  halo.addColorStop(0, `rgba(255,190,90,${0.5 * flicker})`);
  halo.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(x - s * 3.2, y - s * 3.2, s * 6.4, s * 6.4);
  const body = ctx.createRadialGradient(x - s * 0.3, y - s * 0.3, s * 0.1, x, y, s * 1.2);
  body.addColorStop(0, '#FFF1B8');
  body.addColorStop(0.45, color);
  body.addColorStop(1, '#8A2410');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(x, y, s * 0.82, s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3A1E0C';
  ctx.fillRect(x - s * 0.42, y - s * 1.1, s * 0.84, s * 0.24);
  ctx.fillRect(x - s * 0.42, y + s * 0.88, s * 0.84, s * 0.22);
  ctx.strokeStyle = '#C0392B';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(x, y + s * 1.1);
  ctx.lineTo(x, y + s * 1.7);
  ctx.stroke();
}

export function drawLanternString(ctx, x0, y0, x1, y1, sag, count, t = 0, palette = ['#FF8A3D', '#F4B41A', '#E64833']) {
  const at = (k) => ({
    x: x0 + (x1 - x0) * k,
    y: y0 + (y1 - y0) * k + Math.sin(Math.PI * k) * sag,
  });
  ctx.strokeStyle = 'rgba(40,20,10,0.8)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let i = 0; i <= 24; i += 1) {
    const p = at(i / 24);
    if (i === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  }
  ctx.stroke();
  for (let i = 1; i <= count; i += 1) {
    const p = at(i / (count + 1));
    drawLantern(ctx, p.x, p.y + 9, 7, palette[i % palette.length], t + i * 300);
  }
}

export function drawSkyKite(ctx, x, y, s, colors, t = 0, tilt = 0.15) {
  const [main, trim] = colors;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(40,20,10,0.55)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(x, y + s * 1.2);
  ctx.bezierCurveTo(x - s, y + s * 3, x + s * 1.4, y + s * 4, x - s * 0.4, y + s * 6);
  ctx.stroke();
  for (let i = 0; i < 4; i += 1) {
    const by = y + s * (1.7 + i * 1.05);
    const bx = x + Math.sin(t * 0.004 + i) * s * 0.4 - i * s * 0.12;
    ctx.fillStyle = i % 2 ? trim : main;
    ctx.beginPath();
    ctx.moveTo(bx - s * 0.34, by - s * 0.2);
    ctx.lineTo(bx + s * 0.34, by + s * 0.2);
    ctx.lineTo(bx + s * 0.34, by - s * 0.2);
    ctx.lineTo(bx - s * 0.34, by + s * 0.2);
    ctx.closePath();
    ctx.fill();
  }
  ctx.translate(x, y);
  ctx.rotate(tilt + Math.sin(t * 0.002) * 0.06);
  const quads = [[0, -1.25, 0.95, -0.2], [0.95, -0.2, 0, 1.25], [0, 1.25, -0.95, -0.2], [-0.95, -0.2, 0, -1.25]];
  quads.forEach(([ax, ay, bx, by], i) => {
    ctx.fillStyle = i % 2 ? trim : main;
    ctx.beginPath();
    ctx.moveTo(0, -0.2 * s);
    ctx.lineTo(ax * s, ay * s);
    ctx.lineTo(bx * s, by * s);
    ctx.closePath();
    ctx.fill();
  });
  ctx.strokeStyle = 'rgba(30,12,4,0.8)';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(0, -1.25 * s);
  ctx.lineTo(0.95 * s, -0.2 * s);
  ctx.lineTo(0, 1.25 * s);
  ctx.lineTo(-0.95 * s, -0.2 * s);
  ctx.closePath();
  ctx.moveTo(0, -1.25 * s);
  ctx.lineTo(0, 1.25 * s);
  ctx.moveTo(-0.95 * s, -0.2 * s);
  ctx.lineTo(0.95 * s, -0.2 * s);
  ctx.stroke();
  ctx.restore();
}

export function drawEmbers(ctx, t, rect, seed = 3, count = 40, color = '255,200,110') {
  const rng = makeRng(seed);
  for (let i = 0; i < count; i += 1) {
    const x = rect.x + rng.next() * rect.w + Math.sin(t * 0.001 + i) * 10;
    const speed = 0.01 + rng.next() * 0.03;
    const y = rect.y + rect.h - ((rng.next() * rect.h + t * speed) % rect.h);
    const r = 0.8 + rng.next() * 2.2;
    ctx.fillStyle = `rgba(${color},${0.35 + rng.next() * 0.5})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
}
