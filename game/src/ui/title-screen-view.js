// Title stage: dusk rooftops, KITECOURT crest, gilded hero fan, captains and menu.

import { W, H, INK, CREAM, BRASS_LIGHT, GLOW } from '../core/game-config.js';
import { addRegion } from '../core/input-controls.js';
import { CATALOG, gild } from '../cards/card-catalog.js';
import { RIVALS, ACTS } from '../cards/coastal-rivals-roster.js';
import { CAPTAINS } from '../cards/sky-captains-and-archetypes.js';
import { drawSky, drawSkyline, SKIES } from '../stage/rooftop-atmosphere-and-table.js';
import { drawLanternString, drawSkyKite, drawEmbers } from '../stage/festival-kites-and-lanterns.js';
import { walnutPanel, embossed, label, fitLabel, rr } from '../stage/canvas-and-paint-kit.js';
import { drawButton } from '../stage/tactile-buttons.js';
import { drawCard } from '../stage/card-face-renderer.js';
import { drawPortrait } from '../stage/painted-art-atlas.js';
import { drawCounterWheel } from '../stage/counter-wheel-medallion.js';
import { drawScaleRibbon } from './action-dock-and-ribbon.js';

const pickCard = (suit, value, k) => CATALOG.filter((c) => c.suit === suit && c.value === value)[k];
const HERO = [pickCard('leaf', 7, 2), pickCard('tide', 8, 6), gild(pickCard('sun', 9, 4)), pickCard('spark', 8, 1), pickCard('tide', 6, 1)];

function backdrop(ctx, t) {
  drawSky(ctx, SKIES.dusk, 600, 640);
  drawSkyline(ctx, 600, { seed: 5 });
  const floor = ctx.createLinearGradient(0, 600, 0, H);
  floor.addColorStop(0, '#3A1E10');
  floor.addColorStop(1, '#170A04');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 600, W, H - 600);
  drawLanternString(ctx, -10, 18, 420, 30, 34, 5, t);
  drawLanternString(ctx, 860, 30, 1290, 18, 34, 5, t);
  drawSkyKite(ctx, 110, 210, 26, ['#E64833', '#FFD764'], t, 0.25);
  drawSkyKite(ctx, 1190, 150, 22, ['#2A9DF4', '#FFF1C8'], t + 500, -0.2);
  drawSkyKite(ctx, 760, 220, 14, ['#22A65B', '#FFE7A0'], t + 900, 0.1);
  drawEmbers(ctx, t, { x: 0, y: 200, w: W, h: 400 }, 9, 36);
}

function heroFan(ctx) {
  HERO.forEach((c, i) => {
    const off = i - 2;
    ctx.save();
    ctx.translate(330 + off * 92, 440 + Math.abs(off) * 16);
    ctx.rotate(off * 0.14);
    drawCard(ctx, c, -75, -105, 150, 210, { glow: i === 2 ? GLOW : null });
    ctx.restore();
  });
}

function captainRow(ctx, app) {
  const panel = { x: 214, y: 610, w: 852, h: 150 };
  walnutPanel(ctx, panel, { title: 'CHOOSE YOUR SKY CAPTAIN' });
  CAPTAINS.forEach((cap, i) => {
    const x = panel.x + 20 + i * 278;
    const on = (app.campaign.captain || 'kestrel') === cap.id;
    const slot = { x, y: panel.y + 34, w: 262, h: 104 };
    walnutPanel(ctx, slot, { top: on ? '#A86A1E' : '#4A2A16', bottom: on ? '#46260A' : '#24120A', glow: on ? '#FFE57A' : null, r: 10 });
    drawPortrait(ctx, cap.id, x + 52, slot.y + 52, 42);
    label(ctx, cap.name.toUpperCase(), x + 102, slot.y + 26, 19, on ? '#FFF4B8' : CREAM, 'left');
    if (on) {
      rr(ctx, slot.x + slot.w - 66, slot.y + 9, 56, 18, 9);
      ctx.fillStyle = '#FFE57A';
      ctx.fill();
      label(ctx, 'ACTIVE \u2713', slot.x + slot.w - 38, slot.y + 18.5, 10.5, INK);
    }
    label(ctx, cap.title, x + 104, slot.y + 48, 13, BRASS_LIGHT, 'left', 'italic bold');
    fitLabel(ctx, cap.passive, x + 104, slot.y + 74, 14, '#BFF2FF', 150, 'left');
    addRegion(slot, 'captain', cap.id);
  });
}

const MENU = [
  ['PLAY CAMPAIGN', 'campaign', '\u21B5', 'gold'],
  ['QUICK DUEL', 'quick', 'Q', 'teal'],
  ['DAILY SEED', 'daily', 'D', 'plum'],
  ['CODEX 288', 'codex', 'C', 'cream'],
];

function menu(ctx, app) {
  const panel = { x: 846, y: 196, w: 400, h: 390 };
  walnutPanel(ctx, panel, { title: 'ROOFTOP DUELS' });
  MENU.forEach(([text, action, key, face], i) => {
    const r = { x: panel.x + 22, y: panel.y + 40 + i * 66, w: panel.w - 44, h: 54 };
    drawButton(ctx, r, action === 'codex' ? `CODEX ${CATALOG.length}` : text, { face, size: i === 0 ? 24 : 20, key });
    addRegion(r, action);
  });
  const diff = { x: panel.x + 22, y: panel.y + 308, w: 170, h: 32 };
  drawButton(ctx, diff, `RIVAL: ${app.difficulty.toUpperCase()}`, { size: 13, face: 'walnut' });
  addRegion(diff, 'difficulty');
  const rival = RIVALS[Math.min(app.campaign.rivalIndex, RIVALS.length - 1)];
  label(ctx, `NEXT: ${rival.name}`, panel.x + 212, panel.y + 318, 13, CREAM, 'left');
  label(ctx, `Act ${rival.act + 1} · ${ACTS[rival.act]}`, panel.x + 212, panel.y + 336, 12, BRASS_LIGHT, 'left');
  label(ctx, '1-7 pick · Q W E place · Space clash', panel.x + panel.w / 2, panel.y + 368, 12, '#E8D3B0');
}

export function drawTitleScreen(ctx, app, t) {
  backdrop(ctx, t);
  embossed(ctx, 'KITECOURT', 640, 92, 112, { glow: 'rgba(255,190,90,0.8)' });
  label(ctx, 'A GOLDEN-HOUR ROOFTOP CARD DUEL', 640, 160, 20, '#FFF1D0');
  fitLabel(ctx, 'Beat a rival\u2019s suit to FLIP & CLAIM their kite \u2014 it crosses the ridge and fights for you', 640, 188, 16, GLOW, 760);
  heroFan(ctx);
  drawCounterWheel(ctx, 700, 410, 62, 'tide');
  label(ctx, 'COUNTER WHEEL', 700, 494, 13, BRASS_LIGHT);
  menu(ctx, app);
  captainRow(ctx, app);
  drawScaleRibbon(ctx);
}
