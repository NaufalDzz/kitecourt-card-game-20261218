// Wins land with a flourish: golden sunbeams and seeded confetti.

import { W, H } from '../core/game-config.js';
import { makeRng } from '../core/seeded-rng.js';

const COLORS = ['#F4B41A', '#2A9DF4', '#E64833', '#22A65B', '#FFF3C4', '#B65BD6'];

export function drawSunbeams(ctx, cx, cy, t, rays = 18, reach = 900) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(t * 0.00012);
  for (let i = 0; i < rays; i += 1) {
    const a = (i / rays) * Math.PI * 2;
    ctx.fillStyle = i % 2 ? 'rgba(255,200,100,0.22)' : 'rgba(255,240,200,0.1)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, reach, a, a + Math.PI / rays);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, reach * 0.4);
  glow.addColorStop(0, 'rgba(255,230,160,0.55)');
  glow.addColorStop(1, 'rgba(255,250,220,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);
}

export function drawConfetti(ctx, t, seed = 7, count = 120) {
  const rng = makeRng(seed);
  for (let i = 0; i < count; i += 1) {
    const x = rng.next() * W + Math.sin(t * 0.002 + i) * 18;
    const y = ((rng.next() * H + t * (0.04 + rng.next() * 0.06)) % (H + 40)) - 20;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(t * 0.004 * (i % 2 ? 1 : -1) + i);
    ctx.fillStyle = COLORS[i % COLORS.length];
    ctx.fillRect(-6, -3, 12, i % 3 === 0 ? 7 : 6);
    ctx.restore();
  }
}
