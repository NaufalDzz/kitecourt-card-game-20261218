// FLIP & CLAIM arc, flip starburst, claim badge and snap-trajectory preview arrow.

import { INK, GLOW, LANE_CARD } from '../core/game-config.js';
import { rr, outlined } from '../stage/canvas-and-paint-kit.js';

function bezierAt(a, c, b, k) {
  return {
    x: (1 - k) ** 2 * a.x + 2 * (1 - k) * k * c.x + k * k * b.x,
    y: (1 - k) ** 2 * a.y + 2 * (1 - k) * k * c.y + k * k * b.y,
  };
}

function glowStroke(ctx, a, c, b, width, color, blur) {
  ctx.save();
  ctx.shadowColor = color;
  ctx.shadowBlur = blur;
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.quadraticCurveTo(c.x, c.y, b.x, b.y);
  ctx.stroke();
  ctx.restore();
}

export function drawClaimCord(ctx, anchor, card, t = 0) {
  const ctrl = { x: Math.max(anchor.x, card.x) + 46, y: (anchor.y + card.y) / 2 + 12 };
  glowStroke(ctx, anchor, ctrl, card, 11, 'rgba(255,200,80,0.34)', 22);
  glowStroke(ctx, anchor, ctrl, card, 4.5, '#FFD54A', 12);
  ctx.save();
  ctx.setLineDash([10, 8]);
  ctx.lineDashOffset = -t * 0.06;
  glowStroke(ctx, anchor, ctrl, card, 2, '#FFF8D8', 0);
  ctx.restore();
  for (let i = 0; i < 14; i += 1) {
    const k = 0.14 + (i / 14) * 0.76;
    const p = bezierAt(anchor, ctrl, card, k);
    const j = Math.sin(i * 2.3 + t * 0.01) * 5;
    ctx.fillStyle = i % 2 ? '#FFF6C8' : '#FFC93A';
    ctx.beginPath();
    ctx.arc(p.x + j, p.y + Math.abs(j) * 0.35, 1.5 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawFlipBurst(ctx, cx, cy, t = 0, reach = 96) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(t * 0.001);
  for (let i = 0; i < 16; i += 1) {
    const a = (i / 16) * Math.PI * 2;
    ctx.fillStyle = i % 2 ? 'rgba(255,214,90,0.7)' : 'rgba(255,248,210,0.5)';
    ctx.beginPath();
    ctx.moveTo(Math.cos(a - 0.08) * 26, Math.sin(a - 0.08) * 26);
    ctx.lineTo(Math.cos(a) * reach, Math.sin(a) * reach);
    ctx.lineTo(Math.cos(a + 0.08) * 26, Math.sin(a + 0.08) * 26);
    ctx.fill();
  }
  ctx.restore();
}

export function drawClaimBadge(ctx, text, cx, cy) {
  ctx.font = 'bold 17px "Trebuchet MS", sans-serif';
  const w = ctx.measureText(text).width + 26;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.06);
  ctx.shadowColor = GLOW;
  ctx.shadowBlur = 16;
  rr(ctx, -w / 2, -16, w, 32, 16);
  ctx.fillStyle = '#FFD54A';
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = INK;
  ctx.stroke();
  outlined(ctx, text, 0, 1, 17, '#FFFFFF', '#6A3A00');
  ctx.restore();
}

export function drawSnapTrajectory(ctx, from, slot, t = 0) {
  const to = { x: slot.x + LANE_CARD.w / 2, y: slot.y + LANE_CARD.h / 2 };
  const ctrl = { x: (from.x + to.x) / 2 - 90, y: (from.y + to.y) / 2 - 30 };
  ctx.save();
  ctx.setLineDash([16, 10]);
  ctx.lineDashOffset = -t * 0.08;
  glowStroke(ctx, from, ctrl, to, 6, GLOW, 18);
  ctx.restore();
  const tail = bezierAt(from, ctrl, to, 0.93);
  const ang = Math.atan2(to.y - tail.y, to.x - tail.x);
  ctx.fillStyle = GLOW;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(to.x + Math.cos(ang) * 6, to.y + Math.sin(ang) * 6);
  ctx.lineTo(to.x + Math.cos(ang + 2.5) * 22, to.y + Math.sin(ang + 2.5) * 22);
  ctx.lineTo(to.x + Math.cos(ang - 2.5) * 22, to.y + Math.sin(ang - 2.5) * 22);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.save();
  ctx.setLineDash([6, 5]);
  rr(ctx, slot.x, slot.y, LANE_CARD.w, LANE_CARD.h, 8);
  ctx.fillStyle = 'rgba(255,224,122,0.16)';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = GLOW;
  ctx.stroke();
  ctx.restore();
}
