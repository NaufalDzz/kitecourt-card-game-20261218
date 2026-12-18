// The four suits: each told apart by colour AND shape, plus the counter wheel order.

import { INK } from '../core/game-config.js';

export const SUIT_IDS = ['sun', 'tide', 'spark', 'leaf'];

export const SUITS = {
  sun: { name: 'Sun', main: '#F4B41A', deep: '#B46900', pale: '#FFF0C2', verb: 'dries' },
  tide: { name: 'Tide', main: '#2A9DF4', deep: '#0D5D9E', pale: '#DDF0FF', verb: 'douses' },
  spark: { name: 'Spark', main: '#E64833', deep: '#9A1C12', pale: '#FFE1DA', verb: 'burns' },
  leaf: { name: 'Leaf', main: '#22A65B', deep: '#0F6634', pale: '#DDF6E6', verb: 'shades' },
};

// Sun dries Tide, Tide douses Spark, Spark burns Leaf, Leaf shades Sun.
const PREY = { sun: 'tide', tide: 'spark', spark: 'leaf', leaf: 'sun' };

export function beats(attacker, defender) {
  return PREY[attacker] === defender;
}

export function preyOf(suit) {
  return PREY[suit];
}

export function hunterOf(suit) {
  return SUIT_IDS.find((s) => PREY[s] === suit);
}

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

// Draws the suit's shape in its colour with an ink outline (or a flat fill colour).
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
