// The Codex drawer (all 288 cards and 576 Gilded forms, by suit, page by page)
// and the How-to-Play card with the six combos.

import { W, H, CREAM, BRASS_LIGHT, GLOW } from '../core/game-config.js';
import { addRegion } from '../core/input-controls.js';
import { CATALOG, FULL_CODEX, gild } from '../cards/card-catalog.js';
import { SUIT_IDS, SUITS } from '../cards/suit-colour-and-shape.js';
import { COMBO_INFO } from '../rules/multi-way-card-combos.js';
import { drawCard } from '../stage/card-face-renderer.js';
import { walnutPanel, label, fitLabel, embossed } from '../stage/canvas-and-paint-kit.js';
import { drawButton } from '../stage/tactile-buttons.js';

const PER_PAGE = 36;

export function codexCards(codex) {
  const base = codex.suit === 'all' ? CATALOG : CATALOG.filter((c) => c.suit === codex.suit);
  return codex.gilded ? base.map(gild) : base;
}

export function codexPages(codex) {
  return Math.ceil(codexCards(codex).length / PER_PAGE);
}

// Input while a drawer is open: close, switch suit, toggle Gilded or turn pages.
export function codexAction(app, action, data) {
  const c = app.codex;
  if (action === 'back') app.overlay = null;
  if (action === 'codex-suit') Object.assign(c, { suit: data, page: 0 });
  if (action === 'codex-gild') c.gilded = !c.gilded;
  if (action === 'next') c.page = (c.page + 1) % codexPages(c);
  if (action === 'prev') c.page = (c.page + codexPages(c) - 1) % codexPages(c);
}

function shade(ctx) {
  ctx.fillStyle = 'rgba(12,6,2,0.78)';
  ctx.fillRect(0, 0, W, H);
}

function tabs(ctx, r, codex) {
  ['all', ...SUIT_IDS].forEach((suit, i) => {
    const on = codex.suit === suit;
    const t = { x: r.x + 470 + i * 104, y: r.y + 14, w: 96, h: 34 };
    drawButton(ctx, t, suit === 'all' ? 'ALL' : SUITS[suit].name.toUpperCase(), { face: on ? 'gold' : 'walnut', size: 14 });
    addRegion(t, 'codex-suit', suit);
  });
  const g = { x: r.x + 996, y: r.y + 14, w: 120, h: 34 };
  drawButton(ctx, g, codex.gilded ? 'GILDED \u2713' : 'GILDED', { face: codex.gilded ? 'gold' : 'walnut', size: 14 });
  addRegion(g, 'codex-gild');
}

export function drawCodex(ctx, codex) {
  shade(ctx);
  const r = { x: 30, y: 20, w: 1220, h: 760 };
  walnutPanel(ctx, r);
  embossed(ctx, `CODEX ${CATALOG.length}`, r.x + 130, r.y + 34, 34);
  label(ctx, `${FULL_CODEX.length} forms with Gilded`, r.x + 250, r.y + 34, 14, BRASS_LIGHT, 'left');
  tabs(ctx, r, codex);
  const cards = codexCards(codex).slice(codex.page * PER_PAGE, (codex.page + 1) * PER_PAGE);
  cards.forEach((card, i) => {
    const x = r.x + 22 + (i % 12) * 99;
    const y = r.y + 70 + Math.floor(i / 12) * 196;
    drawCard(ctx, card, x, y, 90, 128);
    fitLabel(ctx, card.name, x + 45, y + 142, 11, CREAM, 94);
    label(ctx, `cost ${card.cost}`, x + 45, y + 158, 10, BRASS_LIGHT);
  });
  label(ctx, `Page ${codex.page + 1} / ${codexPages(codex)}   \u2190 \u2192 to browse   C or Esc to close`, W / 2, r.y + 712, 15, CREAM);
  for (const [dx, action, text] of [[-1, 'prev', '\u25C0'], [1, 'next', '\u25B6']]) {
    const b = { x: W / 2 + dx * 300 - 30, y: r.y + 694, w: 60, h: 36 };
    drawButton(ctx, b, text, { size: 18 });
    addRegion(b, action);
  }
  addClose(ctx, r);
}

function addClose(ctx, r) {
  const c = { x: r.x + r.w - 56, y: r.y + 12, w: 44, h: 38 };
  drawButton(ctx, c, '\u2715', { face: 'ember', size: 20 });
  addRegion(c, 'back');
}

const RULES = [
  'The rival commits kites to 3 lanes first; you always see each card\u2019s suit.',
  'Spend WIND to play up to 3 hand cards onto your side of each lane.',
  'Facing a suit you beat gives +2; reach its value to FLIP & CLAIM it on the spot.',
  'Claimed kites cross the ridge and fight for you. Each claim earns a Seal.',
  'Spend a Seal [P] to peek at a veiled card. Every lane has its own Rooftop Wind.',
  'CLASH: each lane\u2019s stronger side deals half the gap (1-5) as damage.',
];

export function drawRules(ctx) {
  shade(ctx);
  const r = { x: 180, y: 70, w: 920, h: 660 };
  walnutPanel(ctx, r);
  embossed(ctx, 'HOW TO PLAY', W / 2, r.y + 44, 36);
  RULES.forEach((line, i) => fitLabel(ctx, `${i + 1}. ${line}`, r.x + 36, r.y + 104 + i * 40, 17, CREAM, r.w - 72, 'left'));
  COMBO_INFO.forEach((c, i) => {
    const y = r.y + 368 + i * 38;
    label(ctx, c.name, r.x + 60, y, 18, GLOW, 'left');
    label(ctx, c.text, r.x + 280, y, 17, CREAM, 'left');
  });
  label(ctx, 'Sun dries Tide · Tide douses Spark · Spark burns Leaf · Leaf shades Sun', W / 2, r.y + 616, 17, BRASS_LIGHT);
  addClose(ctx, r);
}
