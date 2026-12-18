// Floating damage/claim popups and the golden CLAIM CHAIN x2! starburst banner.

import { LAYOUT, INK, GLOW, DISPLAY_FONT } from '../core/game-config.js';
import { rr, outlined } from '../stage/canvas-and-paint-kit.js';

export function spawnPop(app, spec, now) {
  app.pops.push({
    start: now,
    size: 26,
    color: '#FFE27A',
    ...spec,
  });
}

export function spawnClashPops(app, result, now) {
  result.lanes.forEach((lane, i) => {
    const L = LAYOUT.lanes[i];
    if (!lane.winner) return;
    const mine = lane.winner === 'you';
    spawnPop(app, {
      text: mine ? `+${lane.damage} HIT` : `-${lane.damage}`,
      x: L.x + L.w / 2,
      y: L.y + 150,
      start: now + 1400,
      color: mine ? '#FFE27A' : '#FF8A6B',
    }, now);
  });
  if (result.claimChain) {
    spawnPop(app, {
      text: `${result.claimChain.label} +${result.claimChain.bonusDmg} DMG`,
      x: 484,
      y: 295,
      size: 40,
      start: now + 1150,
    }, now);
  }
  if (result.sweep === 'you') {
    spawnPop(app, { text: 'GRAND SWEEP x2!', x: 484, y: 342, size: 50, start: now + 1650 }, now);
  }
  if (result.toFoe) {
    spawnPop(app, { text: `-${result.toFoe}`, x: 356, y: 88, size: 42, color: '#FF6A4D', start: now + 1650 }, now);
  }
}

export function drawFloatingPops(ctx, app, now) {
  app.pops = app.pops.filter((p) => now - p.start < 1600);
  for (const p of app.pops) {
    if (now < p.start) continue;
    const k = Math.max(0, (now - p.start) / 1600);
    ctx.globalAlpha = 1 - k * k;
    outlined(ctx, p.text, p.x, p.y - k * 40, p.size || 26, p.color || '#FFE27A', '#3A1A00');
    ctx.globalAlpha = 1;
  }
}

export function drawClaimChainBanner(ctx, count, cx, cy, t = 0) {
  const pulse = 1 + Math.sin(t * 0.008) * 0.03;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(pulse, pulse);
  ctx.rotate(-0.025);
  ctx.shadowColor = GLOW;
  ctx.shadowBlur = 22;
  const w = 224;
  const h = 30;
  const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  g.addColorStop(0, '#FFF5BE');
  g.addColorStop(0.5, '#F7BD32');
  g.addColorStop(1, '#C46F08');
  rr(ctx, -w / 2, -h / 2, w, h, 15);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = INK;
  ctx.stroke();
  outlined(ctx, `CLAIM CHAIN x${count}!`, 0, 0, 19, '#FFFFFF', '#5A2900', DISPLAY_FONT);
  ctx.restore();
}
