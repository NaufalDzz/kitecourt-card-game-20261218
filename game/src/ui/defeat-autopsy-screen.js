// Defeat: crimson twilight, the final score, match stats and a highlighted
// turning-point tip on how to counter this rival next time.

import { W, H, INK, IVORY, DISPLAY_FONT } from '../core/game-config.js';
import { addRegion } from '../core/input-controls.js';
import { turningPointTip } from '../ai/rival-intent-and-reads.js';
import { drawPanel, drawButton, label, outlined } from '../stage/table-scene-canvas.js';
import { drawScoreLine, drawStatsRow } from './victory-flourish-screen.js';
import { wrapText } from './table-hud-layout.js';
import { drawCard } from '../stage/card-face-renderer.js';

function twilight(ctx, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#2B1236');
  sky.addColorStop(0.55, '#8E2A2A');
  sky.addColorStop(1, '#D9693A');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,200,150,0.18)';
  ctx.beginPath();
  ctx.arc(W / 2, H + 40, 380 + Math.sin(t * 0.001) * 6, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 14; i += 1) {
    const x = i * 98 - 20;
    const top = 560 + ((i * 41) % 70);
    ctx.fillStyle = i % 2 ? '#3A1420' : '#2A0E18';
    ctx.beginPath();
    ctx.moveTo(x, H);
    ctx.lineTo(x, top + 30);
    ctx.lineTo(x + 50, top);
    ctx.lineTo(x + 100, top + 30);
    ctx.lineTo(x + 100, H);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(255,230,200,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(1010, 200);
  ctx.bezierCurveTo(1060, 300, 980, 380, 1040, 470);
  ctx.stroke();
  ctx.fillStyle = '#6B2A3A';
  ctx.beginPath();
  ctx.moveTo(1010, 160);
  ctx.lineTo(1034, 196);
  ctx.lineTo(1006, 236);
  ctx.lineTo(984, 196);
  ctx.fill();
}

export function drawDefeatScreen(ctx, duel, t) {
  twilight(ctx, t);
  outlined(ctx, 'DEFEAT', W / 2, 86, 100, '#FF6A4D', '#2A0A10', DISPLAY_FONT);
  label(ctx, `${duel.rival.name} takes the rooftops`, W / 2, 152, 20, '#FFD8C8');
  drawScoreLine(ctx, duel, 236, '#FFD8C8');
  drawStatsRow(ctx, duel, 316);
  const r = { x: W / 2 - 400, y: 404, w: 800, h: 128 };
  drawPanel(ctx, r, { fill: '#FFF1DC', edge: '#FFB43A', thick: 5 });
  ctx.fillStyle = '#C8361F';
  ctx.beginPath();
  ctx.roundRect(r.x + 20, r.y - 18, 230, 36, 18);
  ctx.fill();
  label(ctx, 'TURNING POINT', r.x + 135, r.y, 18, IVORY);
  const swing = duel.stats.swing;
  const head = swing ? `Round ${swing.round}: the rival swung ${swing.diff} damage in one clash.` : 'The rival out-read your lanes.';
  label(ctx, head, r.x + 30, r.y + 38, 19, '#8E1A10', 'left', 'bold', r.w - 60);
  wrapText(ctx, `Next time: ${turningPointTip(duel)}`, r.x + 30, r.y + 72, r.w - 60, 26, 19, INK);
  drawWinningCards(ctx, duel);
  const retry = { x: W / 2 + 40, y: 590, w: 260, h: 62 };
  drawButton(ctx, retry, 'RETRY DUEL', { tone: 'gold', size: 24, hot: true, key: '↵' });
  addRegion(retry, 'confirm');
  const title = { x: W / 2 + 80, y: 668, w: 180, h: 44 };
  drawButton(ctx, title, 'TITLE', { size: 18, key: 'Esc' });
  addRegion(title, 'back');
}

// The rival's last winning cards, face up, so the loss shows what beat you.
function drawWinningCards(ctx, duel) {
  const cards = (duel.stats.lastFoe || []).slice(0, 3);
  if (!cards.length) return;
  label(ctx, 'WHAT BEAT YOU', W / 2 - 250, 562, 15, '#FFD8C8');
  cards.forEach((card, i) => {
    const x = W / 2 - 400 + i * 104;
    ctx.save();
    ctx.translate(x + 48, 650);
    ctx.rotate((i - 1) * 0.08);
    drawCard(ctx, { ...card, veiled: false }, -46, -64, 92, 128);
    ctx.restore();
  });
}
