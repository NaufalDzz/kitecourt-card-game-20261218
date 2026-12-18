// Victory screen: gold spotlight, rank stars, match telemetry and the 3-boon draft.

import { INK, CREAM, BRASS_LIGHT, GLOW } from '../core/game-config.js';
import { addRegion } from '../core/input-controls.js';
import { SUITS } from '../cards/suit-colour-and-shape.js';
import { drawSunbeams, drawConfetti } from '../feel/win-lands-with-a-flourish.js';
import { drawSky, drawSkyline, SKIES } from '../stage/rooftop-atmosphere-and-table.js';
import { drawLanternString, drawSkyKite } from '../stage/festival-kites-and-lanterns.js';
import { walnutPanel, creamPanel, embossed, label, fitLabel, outlined, wrapText, rr } from '../stage/canvas-and-paint-kit.js';
import { drawButton } from '../stage/tactile-buttons.js';
import { drawPortrait, drawCardArt } from '../stage/painted-art-atlas.js';
import { drawSuitBadge } from '../stage/card-back-and-badges.js';

const RANKS = ['C', 'B', 'A', 'S'];

export function duelScore(duel, stars) {
  const s = duel.stats;
  return s.dealt * 60 + s.claims * 150 + s.combos * 40 + duel.you.life * 25 + stars * 250;
}

function backdrop(ctx, t) {
  drawSky(ctx, SKIES.gold, 800, 640);
  drawSunbeams(ctx, 640, 90, t);
  drawSkyline(ctx, 790, { seed: 21, far: 'rgba(60,20,10,0.8)', near: '#200A04' });
  drawLanternString(ctx, -10, 14, 430, 24, 30, 5, t);
  drawLanternString(ctx, 850, 24, 1290, 14, 30, 5, t);
  drawSkyKite(ctx, 120, 260, 24, ['#E64833', '#FFD764'], t, 0.3);
  drawSkyKite(ctx, 1170, 240, 24, ['#2A9DF4', '#FFF1C8'], t + 400, -0.25);
  drawConfetti(ctx, t, 7, 110);
}

function rankRow(ctx, stars) {
  for (let i = 0; i < 3; i += 1) {
    outlined(ctx, '\u2605', 560 + i * 80, 166, i === 1 ? 70 : 58, i < stars ? '#FFD54A' : 'rgba(255,255,255,0.2)', '#3A1400');
  }
  const word = stars === 1 ? 'STAR' : 'STARS';
  outlined(ctx, `\u2605 ${RANKS[stars]}-RANK \u00B7 ${stars} ${word} \u2605`, 640, 214, 24, GLOW, '#3A1400');
}

function scoreRow(ctx, duel) {
  const panel = { x: 200, y: 238, w: 880, h: 92 };
  walnutPanel(ctx, panel, { glow: 'rgba(255,214,90,0.5)' });
  drawPortrait(ctx, duel.captain, panel.x + 54, panel.y + 46, 38);
  drawPortrait(ctx, duel.rival.id, panel.x + panel.w - 54, panel.y + 46, 38, { mood: 'defeated' });
  outlined(ctx, `YOU ${duel.you.life}`, 430, panel.y + 46, 44, '#C8FFB4', INK);
  label(ctx, 'vs', 560, panel.y + 48, 22, CREAM);
  outlined(ctx, String(duel.foe.life), 616, panel.y + 46, 44, '#FFB4A0', INK);
  fitLabel(ctx, duel.rival.name.toUpperCase(), 652, panel.y + 48, 26, CREAM, 300, 'left');
}

function telemetry(ctx, duel, stars) {
  const r = { x: 240, y: 342, w: 800, h: 46 };
  creamPanel(ctx, r, { r: 23, top: '#FFF4D6', bottom: '#F0D9A0' });
  const s = duel.stats;
  const cw = s.combos === 1 ? 'COMBO' : 'COMBOS';
  const parts = [`BEST FLIP +${s.bestHit}`, `${s.claims} CLAIMED`, `${s.combos} ${cw}`, `SCORE ${duelScore(duel, stars).toLocaleString('en-US')}`];
  fitLabel(ctx, parts.join('  \u00B7  '), r.x + r.w / 2, r.y + r.h / 2 + 1, 22, INK, r.w - 30);
}

function boonCard(ctx, boon, r, on, key) {
  walnutPanel(ctx, r, { glow: on ? '#FFE57A' : null, top: on ? '#B8791E' : '#4A2A16', bottom: on ? '#4F2D08' : '#24120A' });
  const art = { x: r.x + r.w / 2 - 70, y: r.y + 10, w: 140, h: 96 };
  ctx.save();
  rr(ctx, art.x, art.y, art.w, art.h, 8);
  ctx.clip();
  drawCardArt(ctx, boon.motif, boon.suit, art.x, art.y, art.w, art.h);
  ctx.restore();
  drawSuitBadge(ctx, boon.suit, r.x + 32, r.y + 34, 17);
  outlined(ctx, String(key), r.x + r.w - 30, r.y + 34, 26, GLOW, INK);
  fitLabel(ctx, boon.name.toUpperCase(), r.x + r.w / 2, r.y + 120, 22, on ? '#FFF4B8' : CREAM, r.w - 24);
  wrapText(ctx, boon.text, r.x + r.w / 2, r.y + 145, r.w - 28, 19, 16, on ? '#FFF9E2' : SUITS[boon.suit].pale, 'bold', 'center');
  if (on) {
    rr(ctx, r.x + r.w / 2 - 58, r.y + r.h - 26, 116, 19, 9);
    ctx.fillStyle = '#FFE57A';
    ctx.fill();
    label(ctx, 'SELECTED \u2713', r.x + r.w / 2, r.y + r.h - 16, 12, INK);
  }
}

export function drawVictoryScreen(ctx, duel, campaign, stars, t, picked = -1) {
  backdrop(ctx, t);
  embossed(ctx, 'VICTORY!', 640, 82, 108, { glow: 'rgba(255,220,120,0.9)' });
  rankRow(ctx, stars);
  scoreRow(ctx, duel);
  telemetry(ctx, duel, stars);
  const offer = campaign && campaign.offer;
  if (offer) {
    outlined(ctx, 'PICK 1 OF 3 CAMPAIGN BOONS', 640, 412, 22, BRASS_LIGHT, '#2A1000');
    offer.forEach((boon, i) => {
      const on = i === picked;
      const r = { x: 196 + i * 304, y: on ? 422 : 430, w: 280, h: 202 };
      boonCard(ctx, boon, r, on, i + 1);
      addRegion(r, 'boon', i);
    });
  }
  const next = { x: 500, y: 652, w: 280, h: 62 };
  drawButton(ctx, next, campaign ? 'NEXT RIVAL' : 'DUEL AGAIN', { face: 'gold', size: 26, key: '\u21B5' });
  addRegion(next, 'confirm');
  const back = { x: 800, y: 664, w: 120, h: 40 };
  drawButton(ctx, back, 'TITLE', { face: 'walnut', size: 15, key: 'Esc' });
  addRegion(back, 'back');
}
