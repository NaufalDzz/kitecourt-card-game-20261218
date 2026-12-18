// Rival plaque, fanned rival hand, captain plaque with Sky Seal Gambits, round counter.

import { LAYOUT, INK, CREAM, BRASS_LIGHT } from '../core/game-config.js';
import { addRegion } from '../core/input-controls.js';
import { ACTS } from '../cards/coastal-rivals-roster.js';
import { captainById } from '../cards/sky-captains-and-archetypes.js';
import { SKY_GAMBITS } from '../rules/claim-chain-and-sky-seals.js';
import { walnutPanel, label, fitLabel, outlined, rr, grad, paint, embossed } from '../stage/canvas-and-paint-kit.js';
import { drawPortrait } from '../stage/painted-art-atlas.js';
import { drawCardBack } from '../stage/card-back-and-badges.js';

export function drawLifePlate(ctx, x, y, w, life, max, tone = '#B3261E') {
  rr(ctx, x, y, w, 58, 10);
  paint(ctx, grad(ctx, x, y, x, y + 58, [tone, '#4A0A08']), '#F2C66A', 2);
  label(ctx, 'LIFE', x + w / 2, y + 10, 10, '#FFD9C8');
  outlined(ctx, String(life), x + w / 2, y + 31, 30, '#FFFFFF', INK);
  rr(ctx, x + 6, y + 48, w - 12, 5, 3);
  paint(ctx, 'rgba(0,0,0,0.5)');
  rr(ctx, x + 6, y + 48, (w - 12) * Math.max(0, life / max), 5, 3);
  paint(ctx, '#FFCF5A');
}

function chip(ctx, text, x, y, w, fill = 'rgba(246,217,138,0.16)', ink = BRASS_LIGHT) {
  rr(ctx, x, y, w, 18, 9);
  paint(ctx, fill);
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
  paint(ctx, '#2A1508', '#E9BE62', 1.5);
  label(ctx, `RIVAL HAND ${n}`, cx, r.y + 48, 11, '#FFE9C0');
}

export function drawYouPanel(ctx, duel) {
  const r = LAYOUT.youPanel;
  const cap = captainById(duel.captain);
  walnutPanel(ctx, r);
  drawPortrait(ctx, cap.id, r.x + 44, r.y + 46, 34);
  label(ctx, 'YOU', r.x + 88, r.y + 20, 12, '#C8FFB4', 'left');
  fitLabel(ctx, `Captain ${cap.name}`, r.x + 88, r.y + 38, 14, CREAM, 82, 'left');
  drawLifePlate(ctx, r.x + r.w - 60, r.y + 10, 50, duel.you.life, duel.you.maxLife, '#1E7A4A');
  chip(ctx, cap.passive, r.x + 12, r.y + 84, r.w - 24, 'rgba(247,183,51,0.16)', '#FFE9A8');
  label(ctx, 'WIND', r.x + 12, r.y + 116, 12, CREAM, 'left');
  outlined(ctx, `${duel.wind}/${duel.windMax}`, r.x + r.w - 26, r.y + 116, 17, '#FFE08A', INK);
  for (let i = 0; i < duel.windMax; i += 1) {
    const cx = r.x + 56 + i * 16;
    const cy = r.y + 116;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 7);
    ctx.lineTo(cx + 5.5, cy);
    ctx.lineTo(cx, cy + 7);
    ctx.lineTo(cx - 5.5, cy);
    ctx.closePath();
    paint(ctx, i < duel.wind ? '#F7B733' : 'rgba(255,255,255,0.12)', i < duel.wind ? '#FFF4D0' : 'rgba(255,255,255,0.28)', 1.3);
  }
  label(ctx, `SKY SEALS (${duel.you.seals})`, r.x + 12, r.y + 144, 11, BRASS_LIGHT, 'left');
  for (let i = 0; i < Math.min(4, duel.you.seals); i += 1) {
    const sx = r.x + 128 + i * 22;
    ctx.beginPath();
    ctx.arc(sx, r.y + 144, 8, 0, Math.PI * 2);
    paint(ctx, '#D9A43A', '#9A1C12', 2.5);
    outlined(ctx, 'K', sx, r.y + 145, 9, '#FFF1C8', '#7A4A00');
  }
  const can = duel.phase === 'plan' && duel.you.seals > 0;
  SKY_GAMBITS.forEach((g, i) => {
    const b = { x: r.x + 10 + i * 73, y: r.y + 160, w: 69, h: 24 };
    rr(ctx, b.x, b.y, b.w, b.h, 6);
    paint(ctx, can ? '#D99B28' : 'rgba(255,255,255,0.08)', can ? '#FFF2C2' : 'rgba(255,255,255,0.22)', 1.2);
    fitLabel(ctx, `${g.key}:${g.label}`, b.x + b.w / 2, b.y + 12.5, 10, can ? INK : '#A89880', b.w - 6);
    if (can) addRegion(b, 'gambit', g.id);
  });
  label(ctx, `Deck ${duel.you.deck.length} · Discard ${duel.you.discard.length}`, r.x + 12, r.y + 198, 11, '#E8D3B0', 'left');
}

export function drawRoundPanel(ctx, duel) {
  const r = LAYOUT.roundPanel;
  walnutPanel(ctx, r);
  embossed(ctx, `ROUND ${duel.round}`, r.x + 84, r.y + 34, 26);
  label(ctx, duel.mode === 'campaign' ? 'CAMPAIGN' : duel.mode.toUpperCase(), r.x + 226, r.y + 24, 13, BRASS_LIGHT);
  label(ctx, duel.phase === 'plan' ? 'PLAN YOUR KITES' : 'CLASH!', r.x + 226, r.y + 44, 12, CREAM);
}
