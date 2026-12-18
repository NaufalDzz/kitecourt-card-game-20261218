// The table's brass furniture: the single hook banner, the tactile action dock
// (deck, discard, CLASH!, hint, undo, peek, codex) and the bottom scale ribbon.

import { LAYOUT, IVORY, BRASS_LIGHT } from '../core/game-config.js';
import { addRegion } from '../core/input-controls.js';
import { CATALOG, FULL_CODEX } from '../cards/card-catalog.js';
import { RIVALS } from '../cards/coastal-rivals-roster.js';
import { BOONS } from '../cards/campaign-boons.js';
import { WINDS } from '../cards/lane-wind-conditions.js';
import { CAPTAINS } from '../cards/sky-captains-and-archetypes.js';
import { COMBO_INFO } from '../rules/multi-way-card-combos.js';
import { walnutPanel, label, fitLabel, rr } from '../stage/canvas-and-paint-kit.js';
import { drawButton } from '../stage/tactile-buttons.js';
import { drawCardBack } from '../stage/card-back-and-badges.js';

export const HOOK = 'BEAT A RIVAL\u2019S SUIT ON THE WHEEL TO FLIP & CLAIM THEIR KITE \u2014 IT CROSSES THE RIDGE & FIGHTS FOR YOU!';

// Every count on the ribbon is read from the live data tables.
export function scaleLine() {
  const parts = [
    `${CATALOG.length} CARDS (${FULL_CODEX.length} GILDED)`,
    `${COMBO_INFO.length} COMBOS`,
    `${RIVALS.length} ADAPTIVE RIVALS`,
    `${BOONS.length} BOONS`,
    `${WINDS.length} WINDS`,
    `${CAPTAINS.length} CAPTAINS`,
  ];
  return parts.join('  \u00B7  ');
}

export function drawBanner(ctx) {
  const r = LAYOUT.banner;
  walnutPanel(ctx, r, { r: 19, top: '#6A3C1C', bottom: '#2E1608' });
  rr(ctx, r.x + 6, r.y + 5, r.w - 12, r.h - 10, 14);
  ctx.strokeStyle = 'rgba(246,217,138,0.4)';
  ctx.lineWidth = 1;
  ctx.stroke();
  fitLabel(ctx, HOOK, r.x + r.w / 2, r.y + r.h / 2 + 1, 15, '#FFE28A', r.w - 30);
}

export function drawScaleRibbon(ctx) {
  const r = LAYOUT.ribbon;
  rr(ctx, r.x, r.y, r.w, r.h, 8);
  const g = ctx.createLinearGradient(0, r.y, 0, r.y + r.h);
  g.addColorStop(0, '#3A200E');
  g.addColorStop(1, '#1A0C04');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#D9A94A';
  ctx.stroke();
  fitLabel(ctx, scaleLine(), r.x + r.w / 2, r.y + r.h / 2 + 1, 13, BRASS_LIGHT, r.w - 40);
}

const SMALL = [
  ['HINT', 'hint', 'H', 'teal'],
  ['UNDO', 'undo', 'Z', 'cream'],
  ['PEEK', 'peek', 'P', 'plum'],
];

export function drawActions(ctx, duel, view) {
  const a = LAYOUT.actions;
  walnutPanel(ctx, a);
  for (const [i, text, count] of [[0, 'DECK', duel.you.deck.length], [1, 'DISCARD', duel.you.discard.length]]) {
    const x = a.x + 14 + i * 146;
    drawCardBack(ctx, x, a.y + 10, 38, 52);
    label(ctx, String(count), x + 74, a.y + 28, 24, IVORY);
    label(ctx, text, x + 74, a.y + 52, 11, BRASS_LIGHT);
  }
  const plan = duel.phase === 'plan';
  const clash = { x: a.x + 10, y: a.y + 72, w: a.w - 20, h: 56 };
  drawButton(ctx, clash, plan || view.revealing ? 'CLASH!' : 'NEXT ROUND', { face: 'gold', size: 30, key: plan ? '\u2423' : '\u21B5' });
  addRegion(clash, plan ? 'clash' : 'confirm');
  SMALL.forEach(([text, action, key, tone], i) => {
    const r = { x: a.x + 10 + i * 95, y: a.y + 136, w: 89, h: 34 };
    drawButton(ctx, r, text, { face: tone, size: 14, key });
    addRegion(r, action);
  });
  const foot = [['CODEX C', 'codex'], ['RULES R', 'rules'], [view.muted ? 'SOUND OFF' : 'SOUND M', 'mute']];
  foot.forEach(([text, action], i) => {
    const r = { x: a.x + 10 + i * 95, y: a.y + 178, w: 89, h: 26 };
    drawButton(ctx, r, text, { size: 11, face: 'walnut' });
    addRegion(r, action);
  });
}
