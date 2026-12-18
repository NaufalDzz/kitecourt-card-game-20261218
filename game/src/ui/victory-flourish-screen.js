// Victory screen: sunset sky, S-Rank medal, telemetry and jewel boons.

import { H, INK, CREAM, BRASS_LIGHT } from '../core/game-config.js';
import { addRegion } from '../core/input-controls.js';
import { SUITS } from '../cards/suit-colour-and-shape.js';
import { drawSunbeams, drawConfetti } from '../feel/win-lands-with-a-flourish.js';
import { drawSky, drawSkyline } from '../stage/rooftop-atmosphere-and-table.js';
import { drawLanternString, drawSkyKite } from '../stage/festival-kites-and-lanterns.js';
import { walnutPanel, creamPanel, embossed, label, fitLabel, outlined, wrapText, rr, paint } from '../stage/canvas-and-paint-kit.js';
import { drawButton } from '../stage/tactile-buttons.js';
import { drawPortrait, drawCardArt } from '../stage/painted-art-atlas.js';
import { drawSuitBadge, drawTagChip } from '../stage/card-back-and-badges.js';

export function duelScore(d, stars) {
  const s = d.stats;
  return s.dealt * 60 + s.claims * 150 + s.combos * 40 + d.you.life * 25 + stars * 250;
}

export function drawTelemetry(ctx, s, x, y, w, h, top = '#251310') {
  walnutPanel(ctx, { x, y, w, h }, { top, bottom: '#110708' });
  const cw = (w - 16) / 6, cl = s.chains ? `${s.claims} (${s.chains}x)` : s.claims;
  [['ROUNDS', s.rounds, INK], ['DEALT', s.dealt, '#126B38'], ['TAKEN', s.taken, '#A3261A'],
    ['CLAIMED', cl, '#0D5D9E'], ['COMBOS', s.combos, '#8A4800'], ['BEST HIT', `+${s.bestHit}`, '#6B1D9E']].forEach(([k, v, c], i) => {
    const cx = x + 14 + i * cw + (cw - 12) / 2;
    creamPanel(ctx, { x: x + 14 + i * cw, y: y + 9, w: cw - 12, h: h - 18 });
    fitLabel(ctx, String(v), cx, y + h * 0.39, 26, c, cw - 24);
    label(ctx, k, cx, y + h * 0.72, 12.5, '#4E3012');
  });
}

export function drawEndButtons(ctx, text) {
  const next = { x: 454, y: 704, w: 320, h: 65 }, back = { x: 792, y: 714, w: 132, h: 45 };
  drawButton(ctx, next, text, { face: 'gold', size: 27, key: '\u21B5' });
  drawButton(ctx, back, 'TITLE', { face: 'walnut', size: 16, key: 'Esc' });
  addRegion(next, 'confirm');
  addRegion(back, 'back');
}

function medalBanner(ctx, duel, stars) {
  const rv = duel.rival, rk = 'CBAS'[stars];
  walnutPanel(ctx, { x: 84, y: 116, w: 1112, h: 104 }, { top: '#2E1812', bottom: '#140906', glow: '#FFD54A' });
  drawPortrait(ctx, duel.captain, 144, 168, 42);
  drawPortrait(ctx, rv.id, 1136, 168, 42, { mood: 'defeated' });
  outlined(ctx, `YOU ${duel.you.life}`, 288, 158, 44, '#B8FF9E', INK);
  label(ctx, 'VS', 412, 160, 20, BRASS_LIGHT);
  outlined(ctx, String(duel.foe.life), 462, 158, 44, '#FF9E8A', INK);
  fitLabel(ctx, rv.name.toUpperCase(), 498, 152, 24, CREAM, 214, 'left');
  fitLabel(ctx, `${rv.title} \u00B7 Defeated`, 498, 182, 14, BRASS_LIGHT, 214, 'left', 'italic');
  creamPanel(ctx, { x: 724, y: 128, w: 354, h: 80 }, { r: 12 });
  walnutPanel(ctx, { x: 738, y: 139, w: 58, h: 58 }, { r: 29, glow: '#FFD54A' });
  outlined(ctx, rk, 767, 169, 32, '#FFE57A', INK);
  outlined(ctx, `${'\u2605'.repeat(stars).padEnd(3, '\u2606')}    ${rk}-RANK`, 938, 150, 23, '#FFD54A', '#3A1800');
  fitLabel(ctx, `SCORE ${duelScore(duel, stars).toLocaleString('en-US')}`, 940, 184, 22, INK, 240);
}

function boonCard(ctx, boon, r, on, key) {
  const s = SUITS[boon.suit], ax = r.x + 56, ay = r.y + 14;
  walnutPanel(ctx, r, { top: s.main, bottom: s.deep, glow: on ? '#FFE87A' : s.pale, r: 14 });
  ctx.save();
  rr(ctx, ax, ay, 236, 142, 10);
  ctx.clip();
  drawCardArt(ctx, boon.motif, boon.suit, ax, ay, 236, 142);
  paint(ctx, null, '#F6D98A', 5);
  ctx.restore();
  drawSuitBadge(ctx, boon.suit, r.x + 31, r.y + 36, 20);
  outlined(ctx, String(key), r.x + r.w - 30, r.y + 36, 26, '#FFF6C4', INK);
  const p = { x: r.x + 16, y: r.y + 168, w: r.w - 32, h: on ? 104 : 128 }, mx = r.x + r.w / 2;
  creamPanel(ctx, p, { r: 10 });
  fitLabel(ctx, boon.name.toUpperCase(), mx, p.y + 27, 24, INK, p.w - 20);
  wrapText(ctx, boon.text, mx, p.y + 59, p.w - 24, 21, 18, '#3B220C', 'bold', 'center');
  if (on) drawTagChip(ctx, 'SELECTED \u2713', mx, r.y + r.h - 21, '#FFE57A');
}

export function drawVictoryScreen(ctx, duel, campaign, stars, t, picked = -1) {
  drawSky(ctx, ['#0E1338', '#2A1E5C', '#7B2C52', '#D96B27', '#FFD470'], H, 640, 0.8);
  drawSunbeams(ctx, 640, 72, t, 18, 860);
  drawSkyline(ctx, 792, { seed: 21, far: '#2A1026', near: '#140718' });
  [[-10, 14, 430, 26], [850, 26, 1290, 14]].forEach((p) => drawLanternString(ctx, ...p, 32, 5, t));
  drawSkyKite(ctx, 108, 190, 24, ['#E64833', '#FFD764'], t, 0.28);
  drawSkyKite(ctx, 1172, 182, 24, ['#2A9DF4', '#FFF1C8'], t + 400, -0.24);
  drawConfetti(ctx, t, 7, 120);
  embossed(ctx, 'VICTORY!', 640, 58, 102, { glow: '#FFD860' });
  medalBanner(ctx, duel, stars);
  drawTelemetry(ctx, duel.stats, 84, 230, 1112, 82);
  if (campaign?.offer) {
    walnutPanel(ctx, { x: 404, y: 322, w: 472, h: 32 }, { r: 16, top: '#2B1842', bottom: '#150A24' });
    outlined(ctx, '\u2605 PICK 1 OF 3 CAMPAIGN BOONS \u2605', 640, 338, 20, '#FFE885', INK);
    campaign.offer.forEach((boon, i) => {
      const r = { x: 84 + i * 382, y: i === picked ? 362 : 372, w: 348, h: 314 };
      boonCard(ctx, boon, r, i === picked, i + 1);
      addRegion(r, 'boon', i);
    });
  }
  drawEndButtons(ctx, campaign ? 'NEXT RIVAL' : 'DUEL AGAIN');
}
