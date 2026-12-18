// Defeat autopsy: storm rooftops, score bar, turning point, winning kites and crests.

import { W, H, INK, CREAM, GLOW } from '../core/game-config.js';
import { addRegion } from '../core/input-controls.js';
import { captainById } from '../cards/sky-captains-and-archetypes.js';
import { turningPointLine } from '../ai/rival-intent-and-reads.js';
import { drawSky, drawSkyline, SKIES } from '../stage/rooftop-atmosphere-and-table.js';
import { drawLanternString, drawEmbers } from '../stage/festival-kites-and-lanterns.js';
import { walnutPanel, creamPanel, embossed, label, fitLabel, outlined } from '../stage/canvas-and-paint-kit.js';
import { drawButton } from '../stage/tactile-buttons.js';
import { drawPortrait } from '../stage/painted-art-atlas.js';
import { drawSuitBadge } from '../stage/card-back-and-badges.js';
import { drawCard } from '../stage/card-face-renderer.js';

function backdrop(ctx, t) {
  drawSky(ctx, SKIES.storm, H, 640, 0.4);
  drawSkyline(ctx, 790, { seed: 33, far: 'rgba(40,14,30,0.85)', near: '#0C0410' });
  drawLanternString(ctx, -10, 20, 380, 30, 28, 4, t, ['#7A2A3A', '#5A2030']);
  drawEmbers(ctx, t, { x: 0, y: 300, w: W, h: 500 }, 13, 40, '255,110,70');
}

function scoreRow(ctx, duel) {
  const panel = { x: 200, y: 140, w: 880, h: 92 };
  walnutPanel(ctx, panel, { top: '#3A1420', bottom: '#14060A' });
  drawSuitBadge(ctx, captainById(duel.captain).suit, panel.x + 54, panel.y + 46, 28);
  drawSuitBadge(ctx, duel.rival.favour[0], panel.x + panel.w - 54, panel.y + 46, 28);
  outlined(ctx, `YOU ${duel.you.life}`, 420, panel.y + 46, 44, '#FFB4A0', INK);
  label(ctx, 'vs', 546, panel.y + 48, 22, CREAM);
  outlined(ctx, String(duel.foe.life), 600, panel.y + 46, 44, '#FFFFFF', INK);
  fitLabel(ctx, duel.rival.name.toUpperCase(), 638, panel.y + 48, 26, CREAM, 320, 'left');
}

function turningPoint(ctx, duel) {
  const r = { x: 200, y: 248, w: 880, h: 104 };
  creamPanel(ctx, r, { r: 14, top: '#FFF3DA', bottom: '#F3D7A6', stroke: '#8A1E14' });
  const tp = turningPointLine(duel);
  label(ctx, 'TURNING POINT', r.x + 20, r.y + 22, 16, '#A3261A', 'left');
  label(ctx, tp.head, r.x + 180, r.y + 22, 16, INK, 'left');
  fitLabel(ctx, tp.text, r.x + 20, r.y + 52, 22, INK, r.w - 40, 'left');
  fitLabel(ctx, tp.answer || 'Mix your suits so the rival cannot read your lean.', r.x + 20, r.y + 82, 20, '#0D5D9E', r.w - 40, 'left');
}

function crests(ctx, duel) {
  drawPortrait(ctx, duel.captain, 170, 520, 92, { mood: 'defeated' });
  drawPortrait(ctx, duel.rival.id, 1110, 520, 92, { mood: 'smug' });
  label(ctx, 'YOUR KITES FELL', 170, 632, 15, '#FFB4A0');
  label(ctx, `${duel.rival.title.toUpperCase()}`, 1110, 632, 15, GLOW);
}

function winningKites(ctx, duel) {
  const cards = duel.stats.lastFoe.slice(0, 3);
  const who = duel.rival.name.split(' ').slice(-1)[0];
  outlined(ctx, `${who.toUpperCase()}'S WINNING KITES`, W / 2, 378, 20, GLOW, '#2A0808');
  cards.forEach((c, i) => {
    const off = i - (cards.length - 1) / 2;
    ctx.save();
    ctx.translate(W / 2 + off * 186, 500 + Math.abs(off) * 12);
    ctx.rotate(off * 0.08);
    drawCard(ctx, c, -78, -110, 156, 218);
    ctx.restore();
  });
}

export function drawDefeatScreen(ctx, duel, t) {
  backdrop(ctx, t);
  embossed(ctx, 'DEFEAT', 640, 76, 100, { colors: ['#FFE0D6', '#FF7A5A', '#9A1C12', '#FFB09A'], glow: 'rgba(255,80,60,0.6)' });
  scoreRow(ctx, duel);
  turningPoint(ctx, duel);
  winningKites(ctx, duel);
  crests(ctx, duel);
  const retry = { x: 470, y: 648, w: 240, h: 62 };
  drawButton(ctx, retry, 'RETRY DUEL', { face: 'gold', size: 26, key: '\u21B5' });
  addRegion(retry, 'confirm');
  const back = { x: 730, y: 658, w: 120, h: 42 };
  drawButton(ctx, back, 'TITLE', { face: 'walnut', size: 15, key: 'Esc' });
  addRegion(back, 'back');
  const s = duel.stats;
  const line = `${s.rounds} rounds · dealt ${s.dealt} · took ${s.taken} · ${s.claims} claimed · ${s.combos} combos`;
  label(ctx, line, W / 2, 221, 12, '#E8C8D0');
}
