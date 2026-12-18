// Four suits with double-coded colour and shape plus the counter-wheel cycle.

import { INK } from '../core/game-config.js';

export const SUIT_IDS = ['sun', 'tide', 'spark', 'leaf'];

export const SUITS = {
  sun: { id: 'sun', name: 'Sun', main: '#E9AA1F', deep: '#8F5B08', verb: 'dries' },
  tide: { id: 'tide', name: 'Tide', main: '#2491E4', deep: '#0E487D', verb: 'douses' },
  spark: { id: 'spark', name: 'Spark', main: '#DC412C', deep: '#7F190D', verb: 'burns' },
  leaf: { id: 'leaf', name: 'Leaf', main: '#219A56', deep: '#0E552D', verb: 'shades' },
};

const PREY = { sun: 'tide', tide: 'spark', spark: 'leaf', leaf: 'sun' };
export const beats = (a, b) => PREY[a] === b;
export const hunterOf = (s) => SUIT_IDS.find((k) => PREY[k] === s);

function shapePath(ctx, suit, x, y, r) {
  ctx.beginPath();
  if (suit === 'sun') {
    for (let i = 0; i < 16; i += 1) {
      const a = (i / 16) * Math.PI * 2 - Math.PI / 2;
      const rr = i % 2 === 0 ? r : r * 0.55;
      ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
  } else if (suit === 'tide') {
    ctx.moveTo(x, y - r);
    ctx.bezierCurveTo(x + r * 0.35, y - r * 0.35, x + r * 0.78, y + r * 0.05, x + r * 0.78, y + r * 0.32);
    ctx.arc(x, y + r * 0.32, r * 0.78, 0, Math.PI);
    ctx.bezierCurveTo(x - r * 0.78, y + r * 0.05, x - r * 0.35, y - r * 0.35, x, y - r);
  } else if (suit === 'spark') {
    ctx.moveTo(x, y - r);
    ctx.lineTo(x + r * 0.92, y + r * 0.78);
    ctx.lineTo(x - r * 0.92, y + r * 0.78);
  } else {
    ctx.moveTo(x, y - r);
    ctx.lineTo(x + r * 0.72, y - r * 0.1);
    ctx.lineTo(x, y + r);
    ctx.lineTo(x - r * 0.72, y - r * 0.1);
  }
  ctx.closePath();
}

export function drawSuitShape(ctx, suit, x, y, r, opts = {}) {
  const s = SUITS[suit];
  ctx.save();
  shapePath(ctx, suit, x, y, r);
  ctx.fillStyle = opts.fill || s.main;
  ctx.fill();
  if (opts.outline !== false) {
    ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(1.2, r * 0.16);
    ctx.strokeStyle = opts.stroke || INK;
    ctx.stroke();
  }
  if (suit === 'sun' && opts.outline !== false) {
    ctx.beginPath();
    ctx.arc(x, y, r * 0.3, 0, Math.PI * 2);
    ctx.fillStyle = s.deep;
    ctx.fill();
  }
  ctx.restore();
}
