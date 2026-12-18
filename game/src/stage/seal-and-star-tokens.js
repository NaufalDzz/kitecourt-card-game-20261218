// Small non-suit tokens: the brass wax Seal (peek currency) and the five-point
// victory star, kept apart from the four suit shapes so shapes always mean suits.

import { INK } from '../core/game-config.js';

// A brass wax-seal disc with red ribbon tails.
export function drawSeal(ctx, x, y, r) {
  ctx.fillStyle = '#9A1C12';
  ctx.beginPath();
  ctx.moveTo(x - r * 0.5, y);
  ctx.lineTo(x - r * 0.8, y + r * 1.5);
  ctx.lineTo(x - r * 0.2, y + r * 1.1);
  ctx.lineTo(x + r * 0.2, y + r * 1.1);
  ctx.lineTo(x + r * 0.8, y + r * 1.5);
  ctx.lineTo(x + r * 0.5, y);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = '#D9A43A';
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, r * 0.55, 0, Math.PI * 2);
  ctx.strokeStyle = '#7A4A00';
  ctx.stroke();
}

// A true five-point star for the victory rating.
export function drawStar(ctx, x, y, r, fill) {
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 === 0 ? r : r * 0.45;
    ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.lineJoin = 'round';
  ctx.stroke();
}
