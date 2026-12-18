// Title stage: crest, hero kite fan, captains and 3-act route.

import { W, INK, CREAM, BRASS_LIGHT, GLOW } from '../core/game-config.js';
import { addRegion } from '../core/input-controls.js';
import { CATALOG, gild } from '../cards/card-catalog.js';
import { RIVALS, ACTS } from '../cards/coastal-rivals-roster.js';
import { CAPTAINS } from '../cards/sky-captains-and-archetypes.js';
import { drawSky, drawSkyline, SKIES } from '../stage/rooftop-atmosphere-and-table.js';
import { drawLanternString, drawSkyKite, drawEmbers } from '../stage/festival-kites-and-lanterns.js';
import { walnutPanel, embossed, outlined, label, fitLabel, paint } from '../stage/canvas-and-paint-kit.js';
import { drawButton } from '../stage/tactile-buttons.js';
import { drawCard } from '../stage/card-face-renderer.js';
import { drawSuitBadge, drawTagChip } from '../stage/card-back-and-badges.js';
import { drawPortrait } from '../stage/painted-art-atlas.js';
import { drawCounterWheel } from '../stage/counter-wheel-medallion.js';
import { HOOK, drawScaleRibbon } from './action-dock-and-ribbon.js';

const pick = (s, v, k) => CATALOG.filter((c) => c.suit === s && c.value === v)[k] || CATALOG[0];
const FAN = [['leaf', 7, 2], ['tide', 8, 6], ['sun', 9, 4], ['spark', 8, 1], ['tide', 6, 1]];
const MENU = [
  ['PLAY CAMPAIGN', 'campaign', '\u21B5', 'gold'],
  ['QUICK DUEL', 'quick', 'Q', 'teal'],
  ['DAILY SEED', 'daily', 'D', 'plum'],
  ['CODEX', 'codex', 'C', 'cream'],
];

function heroAndMenu(ctx, app, rv) {
  FAN.forEach(([s, v, k], i) => {
    const mid = i === 2, d = i - 2, w = mid ? 184 : 170, h = mid ? 258 : 238;
    const c = mid ? gild(pick(s, v, k)) : pick(s, v, k);
    ctx.save();
    ctx.translate(328 + d * 95, 368 + Math.abs(d) * 16 - (mid ? 10 : 0));
    ctx.rotate(d * 0.12);
    drawCard(ctx, c, -w / 2, -h / 2, w, h, { glow: mid ? GLOW : null });
    ctx.restore();
  });
  drawCounterWheel(ctx, 756, 360, 58, 'tide');
  outlined(ctx, 'COUNTER WHEEL', 756, 440, 14, BRASS_LIGHT, INK);
  walnutPanel(ctx, { x: 852, y: 186, w: 404, h: 352 }, { title: 'ROOFTOP DUELS' });
  MENU.forEach(([txt, act, key, face], i) => {
    const r = { x: 872, y: 220 + i * 60, w: 364, h: 52 };
    drawButton(ctx, r, act === 'codex' ? `CODEX \u00B7 ${CATALOG.length}` : txt, { face, size: i ? 20 : 25, key });
    addRegion(r, act);
  });
  const diff = { x: 872, y: 464, w: 164, h: 34 };
  drawButton(ctx, diff, `RIVAL: ${app.difficulty.toUpperCase()}`, { size: 13, face: 'walnut' });
  addRegion(diff, 'difficulty');
  fitLabel(ctx, `NEXT: ${rv.name}`, 1050, 481, 14, BRASS_LIGHT, 188, 'left');
  label(ctx, '1-7 pick \u00B7 Q W E place \u00B7 Space clash', 1054, 520, 12, '#E8D3B0');
}

function captainRow(ctx, active) {
  CAPTAINS.forEach((cap, i) => {
    const on = active === cap.id, x = 24 + i * 417, s = { x, y: 548, w: 398, h: 104 };
    walnutPanel(ctx, s, on ? { top: '#B8731E', bottom: '#4A2608', glow: '#FFE57A' } : {});
    drawPortrait(ctx, cap.id, x + 54, 600, 40);
    drawSuitBadge(ctx, cap.suit, x + 84, 626, 13);
    label(ctx, cap.name.toUpperCase(), x + 108, 574, 22, on ? '#FFF6C4' : CREAM, 'left');
    if (on) drawTagChip(ctx, 'ACTIVE \u2713', x + 348, 569, '#FFE57A');
    label(ctx, cap.title, x + 108, 599, 14, BRASS_LIGHT, 'left', 'italic');
    fitLabel(ctx, cap.passive, x + 108, 626, 16, '#C8F4FF', 274, 'left');
    addRegion(s, 'captain', cap.id);
  });
}

function routeStrip(ctx, idx) {
  const n = RIVALS.length, per = Math.ceil(n / ACTS.length);
  const nx = (i) => 86 + ((i / per) | 0) * 404 + (i % per) * 58;
  walnutPanel(ctx, { x: 24, y: 660, w: 1232, h: 104 });
  ACTS.forEach((act, a) => label(ctx, `ACT ${a + 1} \u00B7 ${act.toUpperCase()}`, nx(a * per) + (per - 1) * 29,
    679, 13, ((idx / per) | 0) === a ? '#FFE57A' : '#CFAF7A'));
  ctx.fillStyle = '#5C4224';
  ctx.fillRect(86, 720, nx(n - 1) - 86, 4);
  ctx.fillStyle = '#FFD54A';
  ctx.fillRect(86, 720, nx(idx) - 86, 4);
  RIVALS.forEach((rv, i) => {
    const x = nx(i), cur = i === idx, boss = (i + 1) % per === 0, rad = cur ? 21 : boss ? 17 : 12.5;
    ctx.beginPath();
    ctx.arc(x, 722, rad, 0, 7);
    paint(ctx, i < idx ? '#E6A82E' : '#261309', cur ? '#FFE87A' : i < idx ? '#FFF1B0' : '#8A6230', cur ? 3.5 : 2);
    if (cur || boss) drawPortrait(ctx, rv.id, x, 722, rad - 2);
    else if (i < idx) label(ctx, '\u2713', x, 723, 14, INK);
    else drawSuitBadge(ctx, rv.favour[0], x, 722, 8.5);
    if (cur) outlined(ctx, `NEXT: ${rv.name.split(' ').pop().toUpperCase()}`, x, 752, 11.5, '#FFE87A', INK);
  });
}

export function drawTitleScreen(ctx, app, t) {
  const idx = Math.min(app.campaign.rivalIndex || 0, RIVALS.length - 1);
  drawSky(ctx, SKIES.dusk, 554, 480);
  drawSkyline(ctx, 554, { seed: 5 });
  ctx.fillStyle = '#221007';
  ctx.fillRect(0, 554, W, 246);
  [[-10, 16, 420, 28], [860, 28, 1290, 16]].forEach((p) => drawLanternString(ctx, ...p, 34, 5, t));
  drawSkyKite(ctx, 92, 198, 25, ['#E64833', '#FFD764'], t, 0.25);
  drawEmbers(ctx, t, { x: 0, y: 170, w: W, h: 380 }, 9, 34);
  embossed(ctx, 'KITECOURT', 640, 70, 118, { glow: '#FFC85A' });
  outlined(ctx, 'A GOLDEN-HOUR ROOFTOP CARD DUEL', 640, 134, 21, '#FFF3C4', '#2A1004');
  walnutPanel(ctx, { x: 244, y: 150, w: 792, h: 28 }, { r: 14 });
  fitLabel(ctx, HOOK, 640, 165, 14, GLOW, 760);
  heroAndMenu(ctx, app, RIVALS[idx]);
  captainRow(ctx, app.campaign.captain || 'kestrel');
  routeStrip(ctx, idx);
  drawScaleRibbon(ctx);
}
