// The Codex drawer (all 288 card forms, by suit, page by page) and the rules card.

import { W, H, INK } from '../core/game-config.js';
import { addRegion } from '../core/input-controls.js';
import { CATALOG, gild, ABILITIES } from '../cards/card-catalog.js';
import { SUIT_IDS, SUITS, drawSuitShape } from '../cards/suit-colour-and-shape.js';
import { COMBO_INFO } from '../rules/multi-way-card-combos.js';
import { drawCard } from '../stage/card-face-renderer.js';
import { drawPanel, drawButton, label } from '../stage/table-scene-canvas.js';

const PER_PAGE = 20;

export function codexCards(codex) {
  const base = codex.suit === 'all' ? CATALOG : CATALOG.filter((c) => c.suit === codex.suit);
  return codex.gilded ? base.map(gild) : base;
}

export function codexPages(codex) {
  return Math.ceil(codexCards(codex).length / PER_PAGE);
}

function shade(ctx) {
  ctx.fillStyle = 'rgba(30,18,10,0.72)';
  ctx.fillRect(0, 0, W, H);
}

export function drawCodex(ctx, codex) {
  shade(ctx);
  const r = { x: 40, y: 24, w: 1200, h: 752 };
  drawPanel(ctx, r, { fill: '#FFF8E8' });
  label(ctx, `CODEX · ${CATALOG.length} CARDS · ${CATALOG.length * 2} FORMS`, r.x + 24, r.y + 30, 22, '#8A4B12', 'left');
  const tabs = ['all', ...SUIT_IDS];
  tabs.forEach((suit, i) => {
    const t = { x: r.x + 430 + i * 112, y: r.y + 12, w: 104, h: 36 };
    drawButton(ctx, t, suit === 'all' ? 'ALL' : SUITS[suit].name.toUpperCase(), { tone: codex.suit === suit ? 'gold' : 'ivory', size: 14 });
    if (suit !== 'all') drawSuitShape(ctx, suit, t.x + 16, t.y + 18, 8);
    addRegion(t, 'codex-suit', suit);
  });
  const g = { x: r.x + 990, y: r.y + 12, w: 140, h: 36 };
  drawButton(ctx, g, codex.gilded ? 'GILDED ✓' : 'GILDED', { tone: codex.gilded ? 'gold' : 'ivory', size: 14 });
  addRegion(g, 'codex-gild');
  const cards = codexCards(codex).slice(codex.page * PER_PAGE, (codex.page + 1) * PER_PAGE);
  cards.forEach((card, i) => {
    const col = i % 10;
    const row = Math.floor(i / 10);
    drawCard(ctx, card, r.x + 24 + col * 116, r.y + 70 + row * 222, 106, 150);
    label(ctx, card.name, r.x + 77 + col * 116, r.y + 234 + row * 222, 11, INK, 'center', 'bold', 110);
    label(ctx, `cost ${card.cost} · ${card.ability}`, r.x + 77 + col * 116, r.y + 250 + row * 222, 10.5, '#7A5A45');
  });
  const pages = codexPages(codex);
  label(ctx, `Page ${codex.page + 1} / ${pages}   ← → to browse   C or Esc to close`, W / 2, r.y + 530, 15, '#5A4A35');
  drawPanel(ctx, { x: r.x + 24, y: r.y + 552, w: r.w - 48, h: 180 }, { title: 'THE 12 ABILITIES', fill: '#FFFDF6' });
  ABILITIES.forEach((a, i) => {
    const x = r.x + 44 + (i % 3) * 380;
    const y = r.y + 600 + Math.floor(i / 3) * 32;
    label(ctx, a.name.toUpperCase(), x, y, 14, '#1D6E60', 'left');
    label(ctx, a.text, x + 96, y, 14, INK, 'left');
  });
  for (const [dx, action, text] of [[-1, 'prev', '◀'], [1, 'next', '▶']]) {
    const b = { x: W / 2 + dx * 300 - 30, y: r.y + 512, w: 60, h: 36 };
    drawButton(ctx, b, text, { size: 18 });
    addRegion(b, action);
  }
  addClose(ctx, r);
}

function addClose(ctx, r) {
  const c = { x: r.x + r.w - 56, y: r.y - 10, w: 50, h: 40 };
  drawButton(ctx, c, '✕', { tone: 'red', size: 20 });
  addRegion(c, 'back');
}

const RULES = [
  'Each round the rival commits cards to 3 lanes first. You always see the suit of every rival card.',
  'Spend WIND to play cards from your hand into your side of a lane (up to 3 per lane).',
  'A card facing a rival card it beats on the wheel gets +2. If that reaches the rival card\'s value, you FLIP & CLAIM it.',
  'Claimed cards fight for you this clash and join your discard pile. Each claim earns a Seal.',
  'Spend a Seal with [P] to peek at a veiled card. Each lane has its own wind rule.',
  'Press CLASH: the stronger side of a lane deals half the gap (1-5) as damage. Win all 3 lanes for a Grand Sweep x2.',
];

export function drawRules(ctx) {
  shade(ctx);
  const r = { x: 200, y: 90, w: 880, h: 620 };
  drawPanel(ctx, r, { fill: '#FFF8E8' });
  label(ctx, 'HOW TO PLAY', W / 2, r.y + 40, 30, '#8A4B12');
  RULES.forEach((line, i) => label(ctx, `${i + 1}. ${line}`, r.x + 36, r.y + 96 + i * 40, 15, INK, 'left', 'bold', r.w - 72));
  COMBO_INFO.forEach((c, i) => {
    const y = r.y + 360 + i * 36;
    label(ctx, c.name, r.x + 60, y, 17, '#1D6E60', 'left');
    label(ctx, c.text, r.x + 260, y, 16, INK, 'left');
  });
  label(ctx, 'Sun dries Tide · Tide douses Spark · Spark burns Leaf · Leaf shades Sun', W / 2, r.y + 580, 16, '#B46900');
  addClose(ctx, r);
}
