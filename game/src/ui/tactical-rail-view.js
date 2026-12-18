// The right tactical rail: RIVAL READS YOU (intent + adaptive read in plain
// English), the Jewel Counter Wheel and the live-lit Combos checklist.

import { LAYOUT, INK, CREAM, BRASS_LIGHT, GLOW } from '../core/game-config.js';
import { SUITS } from '../cards/suit-colour-and-shape.js';
import { COMBO_INFO } from '../rules/multi-way-card-combos.js';
import { walnutPanel, label, fitLabel, wrapText, rr } from '../stage/canvas-and-paint-kit.js';
import { drawCounterWheel } from '../stage/counter-wheel-medallion.js';
import { drawSuitBadge } from '../stage/card-back-and-badges.js';

export function drawIntentPanel(ctx, duel) {
  const r = LAYOUT.intentPanel;
  walnutPanel(ctx, r, { title: 'RIVAL READS YOU' });
  const first = duel.rival.name.split(' ').slice(-1)[0];
  wrapText(ctx, `${duel.intent}.`, r.x + 14, r.y + 44, r.w - 28, 17, 14, CREAM);
  rr(ctx, r.x + 10, r.y + 72, r.w - 20, 32, 8);
  ctx.fillStyle = 'rgba(255,180,140,0.14)';
  ctx.fill();
  const read = duel.read;
  if (read && read.bring) {
    drawSuitBadge(ctx, read.bring, r.x + 28, r.y + 88, 11);
    const text = `You led ${SUITS[read.suit].name} x${read.count}, so ${first} brings ${SUITS[read.bring].name}`;
    fitLabel(ctx, text, r.x + 46, r.y + 89, 13, '#FFD2B8', r.w - 62, 'left');
  } else {
    fitLabel(ctx, 'Still reading your opening...', r.x + 20, r.y + 89, 13, '#FFD2B8', r.w - 40, 'left');
  }
}

export function drawWheelPanel(ctx, focus) {
  const r = LAYOUT.wheel;
  walnutPanel(ctx, r, { title: 'COUNTER WHEEL' });
  drawCounterWheel(ctx, r.x + 108, r.y + 98, 54, focus);
  wrapText(ctx, 'Beat the facing suit: +2. Reach its value to FLIP & CLAIM it.', r.x + 236, r.y + 74, 104, 18, 12, CREAM, 'bold', 'center');
}

// active: Set of combo names firing in the current projection.
export function drawCombosPanel(ctx, active) {
  const r = LAYOUT.combos;
  walnutPanel(ctx, r, { title: 'COMBOS', glow: active.size ? 'rgba(255,224,122,0.6)' : null });
  COMBO_INFO.forEach((combo, i) => {
    const y = r.y + 34 + i * 23;
    const on = active.has(combo.name);
    if (on) {
      ctx.save();
      ctx.shadowColor = GLOW;
      ctx.shadowBlur = 12;
      rr(ctx, r.x + 8, y, r.w - 16, 21, 6);
      ctx.fillStyle = 'rgba(255,214,90,0.95)';
      ctx.fill();
      ctx.restore();
    }
    const ink = on ? INK : CREAM;
    label(ctx, on ? '\u2605' : '\u25C7', r.x + 20, y + 11, 13, on ? INK : BRASS_LIGHT);
    label(ctx, combo.name, r.x + 32, y + 11, 13, ink, 'left');
    fitLabel(ctx, combo.text.split(': ')[1] || combo.text, r.x + r.w - 14, y + 11, 11, on ? INK : '#D9C39A', 128, 'right');
  });
}
