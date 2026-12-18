// Painted card-art and character-portrait atlas loader and sprite cutters.

import { SUIT_IDS } from '../cards/suit-colour-and-shape.js';

const SCALE = 2;
const CELL = { w: 200, h: 154 };
const FACE = 164;
const FACE_R = 80;
const PORTRAIT_IDS = [...Array(18).keys(), 'kestrel', 'saffron', 'bram'];
const MOODS = ['calm', 'smug', 'defeated'];
const images = {};

function loadImage(key, src) {
  return new Promise((done) => {
    const img = new Image();
    img.onload = () => done(img);
    img.onerror = () => done(img);
    img.src = src;
    images[key] = img;
  });
}

export function loadArtAtlases() {
  return Promise.all([
    loadImage('cards', 'assets/card-art-atlas.webp'),
    loadImage('faces', 'assets/portrait-atlas.webp'),
  ]);
}

const ready = (img) => img && img.complete && img.naturalWidth > 0;

export function drawCardArt(ctx, motif, suit, x, y, w, h) {
  const img = images.cards;
  if (!ready(img)) return;
  const col = ((motif % 16) + 16) % 16;
  const row = Math.max(0, SUIT_IDS.indexOf(suit));
  const fit = Math.min(CELL.w / w, CELL.h / h);
  const sw = w * fit;
  const sh = h * fit;
  const sx = col * CELL.w + (CELL.w - sw) / 2;
  const sy = row * CELL.h + (CELL.h - sh) / 2;
  ctx.drawImage(img, sx * SCALE, sy * SCALE, sw * SCALE, sh * SCALE, x, y, w, h);
}

export function drawPortrait(ctx, id, cx, cy, r, opts = {}) {
  const img = images.faces;
  if (!ready(img)) return;
  const col = Math.max(0, PORTRAIT_IDS.indexOf(id));
  const row = Math.max(0, MOODS.indexOf(opts.mood || 'calm'));
  const size = FACE * (r / FACE_R);
  ctx.save();
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, col * FACE * SCALE, row * FACE * SCALE, FACE * SCALE, FACE * SCALE, cx - size / 2, cy - size / 2, size, size);
  ctx.restore();
}
