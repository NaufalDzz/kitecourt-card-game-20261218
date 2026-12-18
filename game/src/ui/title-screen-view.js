// The sunlit title screen: embossed KITECOURT title, hook line, showcase fan of
// five cards, menu, the counter wheel and the 3-act, 12-rival trail.

import { W, INK, DISPLAY_FONT } from '../core/game-config.js';
import { addRegion, isHovered } from '../core/input-controls.js';
import { CATALOG, FULL_CODEX } from '../cards/card-catalog.js';
import { RIVALS, ACTS } from '../cards/campaign-rivals-and-boons.js';
import { drawSky, drawPanel, drawButton, label, drawKite } from '../stage/table-scene-canvas.js';
import { drawCard } from '../stage/card-face-renderer.js';
import { drawPortrait } from '../stage/portrait-illustrations.js';
import { drawWheel } from '../stage/wheel-and-lanes-view.js';
import { drawSunbeams } from '../feel/win-lands-with-a-flourish.js';

const SHOWCASE = ['sun-8', 'tide-15', 'spark-26', 'leaf-21', 'sun-34'];

function drawTitle(ctx, t) {
  const y = 96;
  ctx.save();
  ctx.font = `bold 118px ${DISPLAY_FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 16;
  ctx.strokeStyle = '#5A2A08';
  ctx.strokeText('KITECOURT', W / 2, y + 5);
  const g = ctx.createLinearGradient(0, y - 55, 0, y + 55);
  g.addColorStop(0, '#FFF6C4');
  g.addColorStop(0.45, '#FFC93A');
  g.addColorStop(1, '#C4780A');
  ctx.fillStyle = g;
  ctx.fillText('KITECOURT', W / 2, y);
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#FFF8DC';
  ctx.strokeText('KITECOURT', W / 2, y - 2);
  ctx.restore();
  const sway = Math.sin(t * 0.002) * 4;
  drawKite(ctx, 1080, 64 + sway, 30, '#E64833', t);
  drawKite(ctx, 200, 60 - sway, 22, '#2A9DF4', t + 700);
}

function drawShowcase(ctx, t) {
  SHOWCASE.forEach((id, i) => {
    const card = CATALOG.find((c) => c.id === id);
    const off = i - 2;
    ctx.save();
    ctx.translate(330 + off * 92, 400 + Math.abs(off) * 16 + Math.sin(t * 0.002 + i) * 3);
    ctx.rotate(off * 0.13);
    ctx.fillStyle = 'rgba(60,30,10,0.3)';
    ctx.beginPath();
    ctx.roundRect(-69, -95, 150, 210, 12);
    ctx.fill();
    drawCard(ctx, i === 4 ? { ...card, gilded: true } : card, -75, -105, 150, 210);
    ctx.restore();
  });
}

function drawTrail(ctx, campaign) {
  const r = { x: 40, y: 640, w: 1200, h: 148 };
  drawPanel(ctx, r, { title: 'THE CAMPAIGN · 3 ACTS · 12 RIVALS' });
  ACTS.forEach((act, a) => {
    const ax = r.x + 30 + a * 395;
    label(ctx, `ACT ${a + 1} · ${act.toUpperCase()}`, ax + 170, r.y + 38, 14, '#8A4B12');
    for (let k = 0; k < 4; k += 1) {
      const rival = RIVALS[a * 4 + k];
      const cx = ax + 40 + k * 92;
      const done = campaign && campaign.rivalIndex > rival.id;
      const next = campaign && campaign.rivalIndex === rival.id;
      drawPortrait(ctx, rival.id, cx, r.y + 82, 26);
      if (next) {
        ctx.strokeStyle = '#E59A12';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(cx, r.y + 82, 31, 0, Math.PI * 2);
        ctx.stroke();
      }
      label(ctx, rival.name.split(' ').slice(-1)[0], cx, r.y + 124, 12, done ? '#1D6E60' : INK);
      if (done) label(ctx, '★', cx + 22, r.y + 62, 16, '#E59A12');
    }
  });
}

export const MENU = [
  { text: 'PLAY CAMPAIGN', action: 'campaign', tone: 'gold', key: '↵' },
  { text: 'QUICK DUEL', action: 'quick', tone: 'teal', key: 'Q' },
  { text: 'DAILY SEED', action: 'daily', tone: 'plum', key: 'D' },
  { text: `CODEX (${CATALOG.length})`, action: 'codex', tone: 'ivory', key: 'C' },
];

export function drawTitleScreen(ctx, state, t) {
  drawSky(ctx, t);
  drawSunbeams(ctx, W / 2, 96, t, { rays: 22, reach: 1000, colorA: 'rgba(255,230,150,0.28)', colorB: 'rgba(255,255,240,0.12)' });
  drawTitle(ctx, t);
  ctx.fillStyle = 'rgba(255,250,236,0.9)';
  ctx.beginPath();
  ctx.roundRect(250, 168, 780, 40, 20);
  ctx.fill();
  label(ctx, 'Beat a rival card on the wheel to flip & claim it. Win the rooftops!', W / 2, 189, 20, '#5A2A08');
  drawShowcase(ctx, t);
  MENU.forEach((m, i) => {
    const r = { x: 700, y: 236 + i * 70, w: 300, h: 58 };
    drawButton(ctx, r, m.text, { tone: m.tone, size: 22, hot: isHovered(r) || i === 0, key: m.key });
    addRegion(r, m.action);
  });
  const diff = { x: 700, y: 520, w: 300, h: 34 };
  drawButton(ctx, diff, `QUICK DUEL: ${state.difficulty.toUpperCase()}`, { size: 14 });
  addRegion(diff, 'difficulty');
  drawWheel(ctx, { x: 1022, y: 236, w: 236, h: 186 });
  drawPanel(ctx, { x: 1022, y: 432, w: 236, h: 122 }, { title: 'IN THE BOX' });
  const facts = [`${FULL_CODEX.length} card forms`, '12 abilities · 5 combos', '36 boons · 18 lane winds', 'Hint · Undo · Peek'];
  facts.forEach((f, i) => label(ctx, f, 1036, 464 + i * 22, 13, '#3A2A1A', 'left'));
  label(ctx, '1-7 pick · Q W E place · Space clash · H hint · Z undo · M sound', 850, 600, 12.5, '#5A2A08');
  drawTrail(ctx, state.campaign);
}
