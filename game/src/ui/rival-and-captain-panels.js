// Rival plaque, fanned rival hand, your captain plaque and the round counter.

import { LAYOUT, INK, CREAM, BRASS_LIGHT } from '../core/game-config.js';
import { ACTS } from '../cards/coastal-rivals-roster.js';
import { captainById } from '../cards/sky-captains-and-archetypes.js';
import { walnutPanel, label, fitLabel, outlined, rr, embossed } from '../stage/canvas-and-paint-kit.js';
import { drawPortrait } from '../stage/painted-art-atlas.js';
import { drawCardBack } from '../stage/card-back-and-badges.js';

// A crimson enamel life plate with a fill bar.
export function drawLifePlate(ctx, x, y, w, life, max, tone = '#B3261E') {
  rr(ctx, x, y, w, 58, 10);
  const g = ctx.createLinearGradient(x, y, x, y + 58);
  g.addColorStop(0, tone);
  g.addColorStop(1, '#4A0A08');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#F2C66A';
  ctx.stroke();
  label(ctx, 'LIFE', x + w / 2, y + 10, 10, '#FFD9C8');
  outlined(ctx, String(life), x + w / 2, y + 31, 30, '#FFFFFF', INK);
  rr(ctx, x + 6, y + 48, w - 12, 5, 3);
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.fill();
  rr(ctx, x + 6, y + 48, (w - 12) * Math.max(0, life / max), 5, 3);
  ctx.fillStyle = '#FFCF5A';
  ctx.fill();
}

function chip(ctx, text, x, y, w, fill = 'rgba(246,217,138,0.16)', ink = BRASS_LIGHT) {
  rr(ctx, x, y, w, 18, 9);
  ctx.fillStyle = fill;
  ctx.fill();
  fitLabel(ctx, text, x + w / 2, y + 9.5, 11, ink, w - 10);
}

export function drawRivalPanel(ctx, duel) {
  const r = LAYOUT.rivalPanel;
  walnutPanel(ctx, r);
  drawPortrait(ctx, duel.rival.id, r.x + 50, r.y + 54, 40, { mood: 'smug' });
  fitLabel(ctx, duel.rival.name, r.x + 98, r.y + 20, 16, CREAM, 104, 'left');
  fitLabel(ctx, duel.rival.title, r.x + 98, r.y + 38, 12, BRASS_LIGHT, 104, 'left', 'italic bold');
  label(ctx, `Act ${duel.rival.act + 1} · ${ACTS[duel.rival.act]}`, r.x + 98, r.y + 55, 11, '#E8D3B0', 'left');
  chip(ctx, duel.rival.passive.text, r.x + 96, r.y + 70, 104);
  drawLifePlate(ctx, r.x + r.w - 64, r.y + 12, 54, duel.foe.life, duel.foe.maxLife);
  label(ctx, 'RIVAL', r.x + r.w - 37, r.y + 88, 11, '#FFB4A0');
}

export function drawRivalHand(ctx, duel) {
  const r = LAYOUT.rivalHand;
  const n = duel.foe.hand.length;
  const cx = r.x + r.w / 2;
  for (let i = 0; i < n; i += 1) {
    const off = i - (n - 1) / 2;
    ctx.save();
    ctx.translate(cx + off * 28, r.y + 23 + Math.abs(off) * 2.5);
    ctx.rotate(off * 0.1);
    drawCardBack(ctx, -18, -24, 36, 48);
    ctx.restore();
  }
  rr(ctx, cx - 56, r.y + 39, 112, 17, 8);
  ctx.fillStyle = '#2A1508';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#E9BE62';
  ctx.stroke();
  label(ctx, `RIVAL HAND ${n}`, cx, r.y + 48, 11, '#FFE9C0');
}

function drawSeal(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = '#D9A43A';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#9A1C12';
  ctx.stroke();
  outlined(ctx, 'K', x, y + 1, r * 1.1, '#FFF1C8', '#7A4A00');
}

function windCrystals(ctx, x, y, wind, max) {
  for (let i = 0; i < max; i += 1) {
    const cx = x + i * 19;
    ctx.beginPath();
    ctx.moveTo(cx, y - 8);
    ctx.lineTo(cx + 6, y);
    ctx.lineTo(cx, y + 8);
    ctx.lineTo(cx - 6, y);
    ctx.closePath();
    ctx.fillStyle = i < wind ? '#7FE3FF' : 'rgba(255,255,255,0.12)';
    ctx.fill();
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = i < wind ? '#0B3A5A' : 'rgba(255,255,255,0.3)';
    ctx.stroke();
  }
}

export function drawYouPanel(ctx, duel) {
  const r = LAYOUT.youPanel;
  const cap = captainById(duel.captain);
  walnutPanel(ctx, r);
  drawPortrait(ctx, cap.id, r.x + 46, r.y + 50, 36);
  label(ctx, 'YOU', r.x + 92, r.y + 22, 13, '#C8FFB4', 'left');
  fitLabel(ctx, `Captain ${cap.name}`, r.x + 92, r.y + 40, 15, CREAM, 80, 'left');
  drawLifePlate(ctx, r.x + r.w - 62, r.y + 12, 52, duel.you.life, duel.you.maxLife, '#1E7A4A');
  chip(ctx, cap.passive, r.x + 12, r.y + 94, r.w - 24, 'rgba(127,227,255,0.16)', '#BFF2FF');
  label(ctx, 'WIND', r.x + 14, r.y + 132, 13, CREAM, 'left');
  outlined(ctx, `${duel.wind}/${duel.windMax}`, r.x + r.w - 30, r.y + 132, 18, '#9BEBFF', INK);
  windCrystals(ctx, r.x + 64, r.y + 132, duel.wind, duel.windMax);
  label(ctx, 'SEALS', r.x + 14, r.y + 164, 13, CREAM, 'left');
  for (let i = 0; i < duel.you.seals; i += 1) drawSeal(ctx, r.x + 76 + i * 24, r.y + 164, 10);
  label(ctx, `Deck ${duel.you.deck.length} · Discard ${duel.you.discard.length}`, r.x + 14, r.y + 192, 11, '#E8D3B0', 'left');
}

export function drawRoundPanel(ctx, duel) {
  const r = LAYOUT.roundPanel;
  walnutPanel(ctx, r);
  embossed(ctx, `ROUND ${duel.round}`, r.x + 84, r.y + 34, 26);
  label(ctx, duel.mode === 'campaign' ? 'CAMPAIGN' : duel.mode.toUpperCase(), r.x + 226, r.y + 24, 13, BRASS_LIGHT);
  label(ctx, duel.phase === 'plan' ? 'PLAN YOUR KITES' : 'CLASH!', r.x + 226, r.y + 44, 12, CREAM);
}
