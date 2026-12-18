// The Codex drawer (720 cards / 1,440 Gilded forms) and the How-to-Play sheet.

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

export function codexAction(app, action, data) {
  const c = app.codex;
  if (action === 'back') app.overlay = null;
  if (action === 'codex-suit') Object.assign(c, { suit: data, page: 0 });
  if (action === 'codex-gild') c.gilded = !c.gilded;
  if (action === 'next') c.page = (c.page + 1) % codexPages(c);
  if (action === 'prev') c.page = (c.page + codexPages(c) - 1) % codexPages(c);
}

function addClose(ctx, r) {
  const c = { x: r.x + r.w - 56, y: r.y + 12, w: 44, h: 38 };
  drawButton(ctx, c, '\u2715', { face: 'ember', size: 20 });
  addRegion(c, 'back');
}

export function drawCodex(ctx, codex) {
  ctx.fillStyle = 'rgba(12,6,2,0.78)';
  ctx.fillRect(0, 0, W, H);
  const r = { x: 30, y: 20, w: 1220, h: 760 };
  walnutPanel(ctx, r);
  embossed(ctx, `CODEX ${CATALOG.length}`, r.x + 130, r.y + 34, 34);
  label(ctx, `${FULL_CODEX.length.toLocaleString('en-US')} forms with Gilded`, r.x + 250, r.y + 34, 14, BRASS_LIGHT, 'left');
  ['all', ...SUIT_IDS].forEach((suit, i) => {
    const t = { x: r.x + 470 + i * 104, y: r.y + 14, w: 96, h: 34 };
    drawButton(ctx, t, suit === 'all' ? 'ALL' : SUITS[suit].name.toUpperCase(), { face: codex.suit === suit ? 'gold' : 'walnut', size: 14 });
    addRegion(t, 'codex-suit', suit);
  });
  const g = { x: r.x + 996, y: r.y + 14, w: 120, h: 34 };
  drawButton(ctx, g, codex.gilded ? 'GILDED \u2713' : 'GILDED', { face: codex.gilded ? 'gold' : 'walnut', size: 14 });
  addRegion(g, 'codex-gild');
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

const RULES = [
  'The rival commits kites to 3 lanes first; you always see each card\u2019s suit.',
  'Spend WIND to play up to 3 hand cards onto your side of each lane.',
  'Facing a suit you beat gives +2; reach its value to FLIP & CLAIM it on the spot.',
  'Claimed kites cross the ridge and fight for you. Claims in 2+ lanes fire CLAIM CHAIN!',
  'Spend a Seal for Peek [P], Gust +2 [G], or Reach +2 [F]. Every lane has a Rooftop Wind.',
  'CLASH: each lane\u2019s stronger side deals half the gap (1-5) as damage.',
];

export function drawRules(ctx) {
  ctx.fillStyle = 'rgba(12,6,2,0.78)';
  ctx.fillRect(0, 0, W, H);
  const r = { x: 180, y: 70, w: 920, h: 660 };
  walnutPanel(ctx, r);
  embossed(ctx, 'HOW TO PLAY', W / 2, r.y + 44, 36);
  RULES.forEach((line, i) => fitLabel(ctx, `${i + 1}. ${line}`, r.x + 36, r.y + 104 + i * 40, 17, CREAM, r.w - 72, 'left'));
  COMBO_INFO.forEach((c, i) => {
    const x = r.x + 36 + Math.floor(i / 6) * 442;
    const y = r.y + 366 + (i % 6) * 38;
    label(ctx, c.name, x, y, 15, GLOW, 'left');
    fitLabel(ctx, c.text, x + 136, y, 13, CREAM, 286, 'left');
  });
  label(ctx, 'Sun dries Tide · Tide douses Spark · Spark burns Leaf · Leaf shades Sun', W / 2, r.y + 616, 17, BRASS_LIGHT);
  addClose(ctx, r);
}
