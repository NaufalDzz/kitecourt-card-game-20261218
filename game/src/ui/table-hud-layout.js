// The table HUD: hook banner, rival and player panels, round, intent & read,
// combo list and the live plan bar. Plain 2-3 word labels, big numbers.

import { LAYOUT, INK, BRASS, BRASS_LIGHT, IVORY, font, DISPLAY_FONT } from '../core/game-config.js';
import { ACTS } from '../cards/campaign-rivals-and-boons.js';
import { drawSuitShape } from '../cards/suit-colour-and-shape.js';
import { COMBO_INFO } from '../rules/multi-way-card-combos.js';
import { drawPortrait } from '../stage/portrait-illustrations.js';
import { drawCardBack } from '../stage/card-face-renderer.js';
import { drawPanel, label, outlined, fitLabel } from '../stage/table-scene-canvas.js';
import { drawSeal } from '../stage/seal-and-star-tokens.js';

export const HOOK = 'BEAT A RIVAL CARD ON THE WHEEL TO FLIP & CLAIM IT — IT FIGHTS FOR YOU THIS CLASH!';

export function wrapText(ctx, text, x, y, maxW, lineH, size, color, weight = 'bold') {
  ctx.font = font(size, weight);
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      label(ctx, line, x, yy, size, color, 'left', weight);
      line = word;
      yy += lineH;
    } else {
      line = test;
    }
  }
  if (line) label(ctx, line, x, yy, size, color, 'left', weight);
  return yy + lineH;
}

export function drawBanner(ctx) {
  const r = { x: 296, y: 6, w: 656, h: 34 };
  const g = ctx.createLinearGradient(0, r.y, 0, r.y + r.h);
  g.addColorStop(0, '#FFE08A');
  g.addColorStop(1, '#E9A825');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(r.x, r.y, r.w, r.h, 17);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.stroke();
  label(ctx, HOOK, r.x + r.w / 2, r.y + r.h / 2 + 1, 14.5, '#4A2400', 'center', 'bold', r.w - 28);
}

function lifeBox(ctx, x, y, life, max, tone, w = 92) {
  ctx.fillStyle = tone;
  ctx.beginPath();
  ctx.roundRect(x, y, w, 82, 12);
  ctx.fill();
  ctx.strokeStyle = BRASS_LIGHT;
  ctx.lineWidth = 3;
  ctx.stroke();
  label(ctx, 'LIFE', x + w / 2, y + 13, 12, BRASS_LIGHT);
  outlined(ctx, String(life), x + w / 2, y + 44, 40, IVORY, INK, DISPLAY_FONT);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(x + 10, y + 68, w - 20, 7);
  ctx.fillStyle = '#FFD764';
  ctx.fillRect(x + 10, y + 68, (w - 20) * Math.max(0, life / max), 7);
}

export function drawRivalPanel(ctx, duel) {
  const r = LAYOUT.rivalPanel;
  drawPanel(ctx, r, { fill: 'rgba(255,240,226,0.96)', edge: '#9A1C12' });
  drawPortrait(ctx, duel.rival.id, r.x + 46, r.y + 50, 36);
  const textW = r.w - 82 - 90 - 8;
  fitLabel(ctx, duel.rival.name, r.x + 90, r.y + 26, 16, '#7A1A10', textW);
  fitLabel(ctx, duel.rival.title, r.x + 90, r.y + 46, 12, '#7A5A45', textW, 'italic bold');
  fitLabel(ctx, `Act ${duel.rival.act + 1} · ${ACTS[duel.rival.act]}`, r.x + 90, r.y + 66, 11, '#7A5A45', textW);
  label(ctx, 'RIVAL', r.x + 46, r.y + 102, 14, '#9A1C12');
  lifeBox(ctx, r.x + r.w - 82, r.y + 14, duel.foe.life, duel.foe.maxLife, '#9A2A1C', 74);
}

export function drawRivalHand(ctx, duel) {
  const n = duel.foe.hand.length;
  const cx = 600;
  for (let i = 0; i < n; i += 1) {
    const off = n > 1 ? i / (n - 1) - 0.5 : 0;
    ctx.save();
    ctx.translate(cx + off * 230, 92 + Math.abs(off) * 14);
    ctx.rotate(off * 0.35);
    drawCardBack(ctx, -27, -40, 54, 76, duel.foe.hand[i].suit);
    ctx.restore();
  }
}

export function drawRoundPanel(ctx, duel) {
  const r = LAYOUT.roundPanel;
  drawPanel(ctx, r, { fill: 'rgba(255,248,232,0.96)' });
  outlined(ctx, `ROUND ${duel.round}`, r.x + 92, r.y + 30, 28, '#FFD764', INK, DISPLAY_FONT);
  label(ctx, duel.phase === 'plan' ? 'PLAN YOUR LANES' : 'CLASH!', r.x + 92, r.y + 58, 13, '#6B3A00');
  label(ctx, duel.mode === 'campaign' ? 'CAMPAIGN' : duel.mode.toUpperCase(), r.x + 244, r.y + 26, 13, '#1D6E60');
  label(ctx, duel.difficulty.toUpperCase(), r.x + 244, r.y + 48, 12, '#9A1C12');
}

export function drawIntentPanel(ctx, duel) {
  const r = LAYOUT.intentPanel;
  drawPanel(ctx, r, { title: 'RIVAL INTENDS', titleColor: '#9A1C12', fill: 'rgba(255,244,236,0.96)', edge: '#C8572F' });
  wrapText(ctx, duel.intent, r.x + 12, r.y + 38, r.w - 24, 18, 14, '#6B1A10');
  ctx.fillStyle = '#FFE7A8';
  ctx.beginPath();
  ctx.roundRect(r.x + 8, r.y + 70, r.w - 16, 50, 9);
  ctx.fill();
  label(ctx, 'READS YOU', r.x + 16, r.y + 84, 11, '#9A1C12', 'left');
  const read = duel.read || { text: '' };
  if (read.bring) drawSuitShape(ctx, read.bring, r.x + r.w - 24, r.y + 92, 12);
  label(ctx, read.text, r.x + 16, r.y + 106, 12.5, INK, 'left', 'bold', r.w - 60);
}

export function drawCombosPanel(ctx, active) {
  const r = LAYOUT.combos;
  drawPanel(ctx, r, { title: 'COMBOS' });
  COMBO_INFO.forEach((c, i) => {
    const y = r.y + 38 + i * 21;
    const lit = active.has(c.name);
    if (lit) {
      ctx.fillStyle = '#FFD764';
      ctx.beginPath();
      ctx.roundRect(r.x + 6, y - 10, r.w - 12, 20, 6);
      ctx.fill();
    }
    label(ctx, c.name, r.x + 12, y, 12.5, lit ? INK : '#1D6E60', 'left');
    label(ctx, c.text.split(':')[1].trim(), r.x + r.w - 10, y, 11.5, '#5A4A35', 'right', 'bold', 150);
  });
}

export function drawPlanBar(ctx, tag, text, tone = 'plan') {
  const r = LAYOUT.planBar;
  ctx.fillStyle = tone === 'hint' ? '#2D5F9E' : '#3A1E3A';
  ctx.beginPath();
  ctx.roundRect(r.x, r.y, r.w, r.h, 12);
  ctx.fill();
  ctx.strokeStyle = BRASS;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = tone === 'hint' ? '#9BD3FF' : '#FFD764';
  ctx.beginPath();
  ctx.roundRect(r.x + 6, r.y + 6, 92, r.h - 12, 9);
  ctx.fill();
  label(ctx, tag, r.x + 52, r.y + r.h / 2 + 1, 16, INK);
  label(ctx, text, r.x + 112, r.y + r.h / 2 + 1, 17, '#FFE9A8', 'left', 'bold', r.w - 124);
}

export function drawYouPanel(ctx, duel) {
  const r = LAYOUT.youPanel;
  drawPanel(ctx, r, { fill: 'rgba(232,246,255,0.96)', edge: '#0D5D9E' });
  drawPortrait(ctx, 12, r.x + 52, r.y + 54, 40);
  label(ctx, 'YOU', r.x + 52, r.y + 108, 18, '#0D5D9E');
  lifeBox(ctx, r.x + 128, r.y + 14, duel.you.life, duel.you.maxLife, '#1D5E9E');
  label(ctx, 'WIND', r.x + 14, r.y + 140, 13, '#1D4E7E', 'left');
  for (let i = 0; i < duel.windMax; i += 1) {
    ctx.fillStyle = i < duel.wind ? '#2A9DF4' : 'rgba(40,60,80,0.2)';
    ctx.beginPath();
    ctx.arc(r.x + 76 + i * 22, r.y + 140, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  label(ctx, `${duel.wind}/${duel.windMax}`, r.x + 76 + duel.windMax * 22, r.y + 141, 12, INK, 'left');
  label(ctx, 'SEALS', r.x + 14, r.y + 172, 13, '#6B3A00', 'left');
  for (let i = 0; i < Math.min(8, duel.you.seals); i += 1) drawSeal(ctx, r.x + 82 + i * 24, r.y + 168, 8);
  label(ctx, `[P] Peek costs 1`, r.x + 14, r.y + 200, 11.5, '#5A4A35', 'left');
  label(ctx, 'Goal: Rival life to 0', r.x + 14, r.y + 220, 11.5, '#5A4A35', 'left');
}
