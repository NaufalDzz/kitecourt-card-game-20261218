// The Jewel Counter Wheel medallion: four suit jewels on a brass ring, gilded
// arrows naming who beats whom, and a centre gem promising "+2 & FLIP!".

import { INK, BRASS_LIGHT, font } from '../core/game-config.js';
import { SUITS } from '../cards/suit-colour-and-shape.js';
import { drawSuitBadge } from './card-back-and-badges.js';
import { outlined } from './canvas-and-paint-kit.js';

const ORDER = ['sun', 'tide', 'spark', 'leaf'];

function ring(ctx, cx, cy, R) {
  const g = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.3, R * 0.1, cx, cy, R * 1.1);
  g.addColorStop(0, '#5B3A1E');
  g.addColorStop(1, '#24130A');
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#E9BE62';
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, R * 0.82, 0, Math.PI * 2);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(246,217,138,0.45)';
  ctx.stroke();
}

function arrow(ctx, cx, cy, R, a0, a1, verb) {
  ctx.strokeStyle = '#F6D98A';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, R, a0, a1);
  ctx.stroke();
  const hx = cx + Math.cos(a1) * R;
  const hy = cy + Math.sin(a1) * R;
  const t = a1 + Math.PI / 2;
  ctx.fillStyle = '#F6D98A';
  ctx.beginPath();
  ctx.moveTo(hx + Math.cos(t) * 8, hy + Math.sin(t) * 8);
  ctx.lineTo(hx + Math.cos(t + 2.3) * 7, hy + Math.sin(t + 2.3) * 7);
  ctx.lineTo(hx + Math.cos(t - 2.3) * 7, hy + Math.sin(t - 2.3) * 7);
  ctx.closePath();
  ctx.fill();
  const mid = (a0 + a1) / 2;
  const lx = cx + Math.cos(mid) * (R + 20);
  const ly = cy + Math.sin(mid) * (R + 14);
  ctx.font = font(12);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = BRASS_LIGHT;
  ctx.fillText(verb, lx, ly);
}

// focus: a suit to light up (e.g. the suit your raised card counters with).
export function drawCounterWheel(ctx, cx, cy, R, focus = null) {
  ring(ctx, cx, cy, R);
  ORDER.forEach((suit, i) => {
    const a0 = (i / 4) * Math.PI * 2 - Math.PI / 2;
    const a1 = a0 + Math.PI / 2;
    arrow(ctx, cx, cy, R * 0.98, a0 + 0.42, a1 - 0.42, SUITS[suit].verb);
  });
  ORDER.forEach((suit, i) => {
    const a = (i / 4) * Math.PI * 2 - Math.PI / 2;
    const jx = cx + Math.cos(a) * R * 0.98;
    const jy = cy + Math.sin(a) * R * 0.98;
    if (suit === focus) {
      ctx.save();
      ctx.shadowColor = '#FFE07A';
      ctx.shadowBlur = 22;
      ctx.beginPath();
      ctx.arc(jx, jy, 17, 0, Math.PI * 2);
      ctx.fillStyle = '#FFE07A';
      ctx.fill();
      ctx.restore();
    }
    drawSuitBadge(ctx, suit, jx, jy, 14);
  });
  const gem = ctx.createRadialGradient(cx - 6, cy - 8, 2, cx, cy, R * 0.5);
  gem.addColorStop(0, '#FFF4C0');
  gem.addColorStop(0.5, '#E2A93A');
  gem.addColorStop(1, '#8A5A12');
  ctx.beginPath();
  ctx.arc(cx, cy, R * 0.46, 0, Math.PI * 2);
  ctx.fillStyle = gem;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = INK;
  ctx.stroke();
  outlined(ctx, '+2', cx, cy - R * 0.1, R * 0.36, '#FFFFFF', INK);
  outlined(ctx, '& FLIP!', cx, cy + R * 0.2, R * 0.17, '#FFF6D0', INK);
}
