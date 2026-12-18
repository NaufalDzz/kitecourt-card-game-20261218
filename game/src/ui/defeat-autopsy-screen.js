// Defeat autopsy: storm rooftops, telemetry, counterplay, kites and crests.

import { W, H, INK, CREAM, GLOW } from '../core/game-config.js';
import { captainById } from '../cards/sky-captains-and-archetypes.js';
import { turningPointLine } from '../ai/rival-intent-and-reads.js';
import { drawSky, drawSkyline, SKIES } from '../stage/rooftop-atmosphere-and-table.js';
import { drawLanternString, drawEmbers } from '../stage/festival-kites-and-lanterns.js';
import { walnutPanel, creamPanel, embossed, label, fitLabel, outlined, rr, paint } from '../stage/canvas-and-paint-kit.js';
import { drawPortrait } from '../stage/painted-art-atlas.js';
import { drawSuitBadge, drawTagChip } from '../stage/card-back-and-badges.js';
import { drawCard } from '../stage/card-face-renderer.js';
import { drawTelemetry, drawEndButtons } from './victory-flourish-screen.js';

function headerAndAutopsy(ctx, duel, cap) {
  const rv = duel.rival;
  walnutPanel(ctx, { x: 60, y: 110, w: 1160, h: 76 }, { top: '#3E1522', bottom: '#18070D' });
  drawSuitBadge(ctx, cap.suit, 108, 148, 24);
  label(ctx, `CAPTAIN ${cap.name.toUpperCase()}`, 146, 148, 17, '#FFD0C2', 'left');
  outlined(ctx, `YOU ${duel.you.life}`, 450, 148, 44, '#FFA894', INK);
  label(ctx, 'VS', 566, 150, 20, CREAM);
  outlined(ctx, String(duel.foe.life), 618, 148, 44, '#FFFFFF', INK);
  fitLabel(ctx, rv.name.toUpperCase(), 656, 140, 25, CREAM, 360, 'left');
  fitLabel(ctx, `Act ${rv.act + 1} \u00B7 ${rv.title}`, 656, 166, 14, GLOW, 360, 'left', 'italic');
  drawSuitBadge(ctx, rv.favour[0], 1172, 148, 24);
  drawTelemetry(ctx, duel.stats, 60, 194, 1160, 74, '#2B101A');
  creamPanel(ctx, { x: 60, y: 276, w: 1160, h: 106 }, { r: 14, stroke: '#A3261A' });
  const tp = turningPointLine(duel);
  drawTagChip(ctx, 'TURNING POINT', 148, 301, '#A3261A', '#FFF6E2');
  label(ctx, tp.head.toUpperCase(), 232, 301, 17, '#6E1810', 'left');
  fitLabel(ctx, tp.text, 80, 332, 23, INK, 1120, 'left');
  rr(ctx, 78, 349, 1124, 25, 8);
  paint(ctx, '#DCF0FF');
  fitLabel(ctx, `COUNTERPLAY \u2192 ${tp.answer || 'Mix your suits to break their read.'}`, 92, 362, 18, '#094A82', 1096, 'left');
}

function crestsAndKites(ctx, duel, cap) {
  const rv = duel.rival;
  [
    [60, duel.captain, 'defeated', 'YOUR KITES FELL', '#FFB09C', `Captain ${cap.name}`, null],
    [984, rv.id, 'smug', rv.name.toUpperCase(), GLOW, rv.title.toUpperCase(), '#FF8255'],
  ].forEach(([x, id, mood, h1, c1, h2, glow]) => {
    walnutPanel(ctx, { x, y: 406, w: 236, h: 278 }, { top: '#421622', bottom: '#18070D', glow, r: 14 });
    drawPortrait(ctx, id, x + 118, 512, 92, { mood });
    fitLabel(ctx, h1, x + 118, 630, 17, c1, 214);
    fitLabel(ctx, h2, x + 118, 656, 14, CREAM, 214);
  });
  const cards = duel.stats.lastFoe.slice(0, 3);
  outlined(ctx, `${rv.name.split(' ').pop().toUpperCase()}'S WINNING KITES`, W / 2, 400, 22, GLOW, '#2A0808');
  cards.forEach((c, i) => {
    const d = i - (cards.length - 1) / 2;
    ctx.save();
    ctx.translate(W / 2 + d * 204, 546 + Math.abs(d) * 10);
    ctx.rotate(d * 0.065);
    drawCard(ctx, c, -91, -127, 182, 254, { glow: i === 1 ? '#FF7850' : null });
    ctx.restore();
  });
}

export function drawDefeatScreen(ctx, duel, t) {
  const cap = captainById(duel.captain);
  drawSky(ctx, SKIES.storm, H, 640, 0.45);
  drawSkyline(ctx, 792, { seed: 33, far: '#2C0E20', near: '#0D0412' });
  [[-10, 18, 410, 28], [870, 28, 1290, 18]].forEach((p) => drawLanternString(ctx, ...p, 30, 5, t, ['#A63446', '#6E2233']));
  drawEmbers(ctx, t, { x: 0, y: 260, w: W, h: 540 }, 13, 44, '255,115,75');
  embossed(ctx, 'DEFEAT', 640, 56, 98, { colors: ['#FFE6DC', '#FF7E5F', '#9E1C12', '#FFB49E'], glow: '#FF553C' });
  headerAndAutopsy(ctx, duel, cap);
  crestsAndKites(ctx, duel, cap);
  drawEndButtons(ctx, 'RETRY DUEL');
}
