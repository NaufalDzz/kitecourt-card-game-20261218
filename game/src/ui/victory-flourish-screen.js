// Victory: golden sunburst, kite streamers and confetti, the final score, stars,
// match stats, best combo, then a pick-1-of-3 boon draft and NEXT RIVAL.

import { W, H, INK, IVORY, DISPLAY_FONT } from '../core/game-config.js';
import { addRegion, isHovered } from '../core/input-controls.js';
import { drawSuitShape, SUITS } from '../cards/suit-colour-and-shape.js';
import { drawPortrait } from '../stage/portrait-illustrations.js';
import { drawPanel, drawButton, label, outlined, drawKite } from '../stage/table-scene-canvas.js';
import { drawStar } from '../stage/seal-and-star-tokens.js';
import { drawSunbeams, drawConfetti, drawStreamers } from '../feel/win-lands-with-a-flourish.js';

export function drawScoreLine(ctx, duel, y, tone) {
  drawPortrait(ctx, 12, W / 2 - 290, y, 44);
  drawPortrait(ctx, duel.rival.id, W / 2 + 290, y, 44);
  label(ctx, 'YOU', W / 2 - 120, y - 40, 16, tone);
  label(ctx, duel.rival.name.toUpperCase(), W / 2 + 120, y - 40, 16, tone);
  outlined(ctx, `${duel.you.life}`, W / 2 - 120, y + 8, 64, '#FFFFFF', INK, DISPLAY_FONT);
  outlined(ctx, `${duel.foe.life}`, W / 2 + 120, y + 8, 64, '#FFFFFF', INK, DISPLAY_FONT);
  ctx.fillStyle = '#E8B730';
  ctx.beginPath();
  ctx.arc(W / 2, y + 4, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.stroke();
  label(ctx, 'VS', W / 2, y + 5, 20, INK);
}

export function drawStatsRow(ctx, duel, y) {
  const s = duel.stats;
  const cells = [['ROUNDS', s.rounds], ['DEALT', s.dealt], ['TAKEN', s.taken], ['CLAIMS', s.claims], ['COMBOS', s.combos], ['SWEEPS', s.sweeps]];
  cells.forEach(([name, value], i) => {
    const r = { x: W / 2 - 330 + i * 112, y, w: 100, h: 64 };
    drawPanel(ctx, r, { fill: 'rgba(255,250,236,0.94)', radius: 10 });
    label(ctx, String(value), r.x + 50, r.y + 26, 26, INK);
    label(ctx, name, r.x + 50, r.y + 50, 11, '#8A4B12');
  });
}

function drawStars(ctx, count, y) {
  for (let i = 0; i < 3; i += 1) {
    const lit = i < count;
    drawStar(ctx, W / 2 - 64 + i * 64, y, i === 1 ? 28 : 23, lit ? '#FFC83A' : 'rgba(120,90,60,0.4)');
  }
}

function drawBoonTile(ctx, boon, i, picked) {
  const r = { x: W / 2 - 450 + i * 305, y: 538, w: 290, h: 120 };
  const hot = isHovered(r) || picked === i;
  drawPanel(ctx, r, { fill: hot ? '#FFF2C2' : 'rgba(255,250,236,0.97)', edge: hot ? '#E59A12' : SUITS[boon.suit].deep, thick: hot ? 4 : 2.5 });
  drawSuitShape(ctx, boon.suit, r.x + 38, r.y + 50, 24);
  label(ctx, boon.name, r.x + 72, r.y + 36, 23, SUITS[boon.suit].deep, 'left', 'bold', 210);
  label(ctx, boon.text, r.x + 72, r.y + 68, 18, INK, 'left', 'bold', 210);
  label(ctx, `PRESS ${i + 1}`, r.x + r.w / 2, r.y + 102, 12, '#8A4B12');
  addRegion(r, 'boon', i);
}

export function drawVictoryScreen(ctx, duel, campaign, stars, t, picked = -1) {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#FFE7A0');
  sky.addColorStop(1, '#F59E3B');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  drawSunbeams(ctx, W / 2, 110, t, { rays: 24, reach: 1100 });
  drawStreamers(ctx, t);
  drawConfetti(ctx, t, 11, 90);
  drawKite(ctx, 170, 150, 34, '#E64833', t);
  drawKite(ctx, 1110, 140, 30, '#2A9DF4', t + 500);
  drawKite(ctx, 300, 300, 20, '#22A65B', t + 900);
  drawKite(ctx, 990, 300, 22, '#B65BD6', t + 300);
  outlined(ctx, 'VICTORY!', W / 2, 82, 104, '#FFD040', '#6B3000', DISPLAY_FONT);
  if (duel.stats.sweeps) {
    ctx.fillStyle = '#C8361F';
    ctx.beginPath();
    ctx.roundRect(W / 2 - 150, 140, 300, 34, 17);
    ctx.fill();
    label(ctx, `GRAND SWEEP ×${Math.max(2, duel.stats.sweeps * 2)}`, W / 2, 158, 20, IVORY);
  }
  drawScoreLine(ctx, duel, 236, '#6B3000');
  drawStars(ctx, stars, 312);
  drawStatsRow(ctx, duel, 346);
  ctx.fillStyle = 'rgba(255,248,226,0.92)';
  ctx.beginPath();
  ctx.roundRect(W / 2 - 330, 420, 660, 32, 16);
  ctx.fill();
  label(ctx, `BEST HIT: ${duel.stats.bestCombo || 'steady pressure'}`, W / 2, 437, 17, '#5A2A08');
  if (campaign && campaign.offer) {
    outlined(ctx, 'CHOOSE 1 OF 3 CAMPAIGN BOONS', W / 2, 500, 28, '#FFF6D0', '#6B3000');
    campaign.offer.forEach((boon, i) => drawBoonTile(ctx, boon, i, picked));
  } else {
    label(ctx, 'Quick duel won. Try the campaign for boons!', W / 2, 560, 20, '#5A2A08');
  }
  const next = { x: W / 2 - 160, y: 690, w: 320, h: 62 };
  const text = campaign && campaign.offer ? 'NEXT RIVAL' : 'PLAY AGAIN';
  drawButton(ctx, next, text, { tone: 'gold', size: 26, hot: true, key: '↵' });
  addRegion(next, 'confirm');
  const title = { x: W / 2 + 180, y: 702, w: 120, h: 40 };
  drawButton(ctx, title, 'TITLE', { size: 16, key: 'Esc' });
  addRegion(title, 'back');
}
