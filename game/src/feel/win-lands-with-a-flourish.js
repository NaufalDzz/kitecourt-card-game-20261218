// Wins land with a flourish: golden sunbeams, silk kite streamers, confetti,
// and the golden spark arc that marks a counter-claim flip.

import { W, H } from '../core/game-config.js';
import { makeRng } from '../core/seeded-rng.js';

const CONFETTI_COLORS = ['#F4B41A', '#2A9DF4', '#E64833', '#22A65B', '#FFF3C4', '#B65BD6'];

export function drawSunbeams(ctx, cx, cy, t, opts = {}) {
  const rays = opts.rays || 18;
  const reach = opts.reach || 900;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(t * 0.00012);
  for (let i = 0; i < rays; i += 1) {
    const a = (i / rays) * Math.PI * 2;
    ctx.fillStyle = i % 2 ? opts.colorA || 'rgba(255,220,120,0.35)' : opts.colorB || 'rgba(255,248,214,0.22)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, reach, a, a + Math.PI / rays);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, reach * 0.4);
  glow.addColorStop(0, opts.core || 'rgba(255,250,220,0.9)');
  glow.addColorStop(1, 'rgba(255,250,220,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);
}

// Confetti is seeded, so a frozen screenshot and a live win look the same.
export function drawConfetti(ctx, t, seed = 7, count = 120) {
  const rng = makeRng(seed);
  for (let i = 0; i < count; i += 1) {
    const x0 = rng.next() * W;
    const speed = 0.04 + rng.next() * 0.06;
    const y = ((rng.next() * H + t * speed) % (H + 40)) - 20;
    const x = x0 + Math.sin(t * 0.002 + i) * 18;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(t * 0.004 * (i % 2 ? 1 : -1) + i);
    ctx.fillStyle = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
    if (i % 3 === 0) {
      ctx.beginPath();
      ctx.moveTo(0, -7);
      ctx.lineTo(5, 0);
      ctx.lineTo(0, 7);
      ctx.lineTo(-5, 0);
      ctx.fill();
    } else {
      ctx.fillRect(-6, -3, 12, 6);
    }
    ctx.restore();
  }
}

// Silk kite streamers: wavy ribbons fluttering from the top corners.
export function drawStreamers(ctx, t, colors = CONFETTI_COLORS) {
  colors.slice(0, 5).forEach((color, i) => {
    const baseX = i < 3 ? 40 + i * 70 : W - 40 - (i - 3) * 70;
    ctx.strokeStyle = color;
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let s = 0; s <= 20; s += 1) {
      const y = s * 16;
      const x = baseX + Math.sin(s * 0.5 + t * 0.004 + i) * (8 + s * 1.4);
      if (s === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  });
}

// The golden spark arc between a claiming card and the card it flips.
export function drawSparkArc(ctx, from, to, p, t = 0) {
  const midX = Math.max(from.x, to.x) + 70;
  const midY = (from.y + to.y) / 2;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(120,60,0,0.55)';
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.quadraticCurveTo(midX, midY, to.x, to.y);
  ctx.stroke();
  ctx.shadowColor = '#FFD24A';
  ctx.shadowBlur = 18;
  ctx.strokeStyle = 'rgba(255,214,90,1)';
  ctx.lineWidth = 7;
  ctx.setLineDash([14, 10]);
  ctx.lineDashOffset = -t * 0.08;
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.quadraticCurveTo(midX, midY, to.x, to.y);
  ctx.stroke();
  ctx.setLineDash([]);
  const k = Math.max(0, Math.min(1, p));
  const hx = (1 - k) ** 2 * from.x + 2 * (1 - k) * k * midX + k * k * to.x;
  const hy = (1 - k) ** 2 * from.y + 2 * (1 - k) * k * midY + k * k * to.y;
  for (let i = 0; i < 10; i += 1) {
    const a = (i / 10) * Math.PI * 2 + t * 0.003;
    const r = 10 + (i % 3) * 7;
    ctx.fillStyle = i % 2 ? '#FFF6C8' : '#FFC93A';
    ctx.beginPath();
    ctx.arc(hx + Math.cos(a) * r, hy + Math.sin(a) * r, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#FFFBEA';
  ctx.beginPath();
  ctx.arc(hx, hy, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
