// Live PLAN bar above your hand and your weighted fan of cards with badges.

import { LAYOUT, HAND_CARD, LANE_KEYS, INK, GLOW, IVORY } from '../core/game-config.js';
import { addRegion, pointer } from '../core/input-controls.js';
import { detectBestCounter } from '../rules/lethal-and-counter-detector.js';
import { costOf } from '../core/duel-state.js';
import { handLayout, dealPose, dragPose, handIndexAt } from '../feel/dealt-hand-with-weight.js';
import { springPose } from '../feel/drag-card-or-spring-back.js';
import { withPose } from '../feel/cards-slide-flip-and-snap.js';
import { rr, grad, paint, label, fitLabel } from '../stage/canvas-and-paint-kit.js';
import { drawCard } from '../stage/card-face-renderer.js';
import { drawCardBack, drawTagChip } from '../stage/card-back-and-badges.js';

const TONES = { plan: '#FFE07A', hint: '#9BE3FF', clash: '#FFB27A' };

export function drawPlanBar(ctx, tag, text, tone = 'plan') {
  const r = LAYOUT.planBar;
  const accent = TONES[tone];
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 10;
  rr(ctx, r.x, r.y, r.w, r.h, 19);
  paint(ctx, grad(ctx, 0, r.y, 0, r.y + r.h, ['#3E2412', '#1C0D04']));
  ctx.restore();
  rr(ctx, r.x, r.y, r.w, r.h, 19);
  paint(ctx, null, accent, 2);
  rr(ctx, r.x + 5, r.y + 5, 74, r.h - 10, 14);
  paint(ctx, accent);
  label(ctx, tag, r.x + 42, r.y + r.h / 2 + 1, 16, INK);
  fitLabel(ctx, text, r.x + 92, r.y + r.h / 2 + 1, 16, IVORY, r.w - 104, 'left');
}

export function cardTag(duel, card, hintMoves) {
  const best = detectBestCounter(duel, card);
  let tag = best ? { kind: best.kind, text: best.text, fill: best.kind === 'claim' ? GLOW : '#FF9C7A' } : null;
  const hint = hintMoves?.find((m) => m.uid === card.uid);
  if (hint && (!tag || tag.kind !== 'claim')) tag = { kind: 'hint', text: `HINT · ${LANE_KEYS[hint.lane]}`, fill: '#9BD3FF' };
  return tag;
}

export function drawHand(ctx, duel, view, now) {
  const hand = duel.you.hand;
  const dragging = pointer.dragging;
  const hovered = view.frozen ? view.hovered ?? -1 : handIndexAt(hand.length, pointer.x, pointer.y, view.selected);
  const poses = handLayout(hand.length, view.selected, hovered);
  const order = hand.map((_, i) => i).filter((i) => i !== dragging);
  if (view.selected >= 0 && order.includes(view.selected)) order.push(order.splice(order.indexOf(view.selected), 1)[0]);
  for (const i of order) {
    const card = hand[i];
    const base = view.frozen ? poses[i] : dealPose(card, poses[i], now);
    const pose = view.frozen ? base : (springPose(card, base, now) || base);
    if (pose.hidden) continue;
    const afford = duel.phase !== 'plan' || costOf(duel, card) <= duel.wind;
    withPose(ctx, pose, HAND_CARD.w, HAND_CARD.h, (x, y, back) => {
      if (back) return drawCardBack(ctx, x, y, HAND_CARD.w, HAND_CARD.h);
      drawCard(ctx, card, x, y, HAND_CARD.w, HAND_CARD.h, { glow: i === view.selected ? GLOW : null, dim: !afford, cost: costOf(duel, card) });
      if (!afford) label(ctx, 'NEED WIND', x + HAND_CARD.w / 2, y + HAND_CARD.h * 0.36, 14, IVORY);
      const tag = afford && (duel.phase === 'plan' || view.showTags) ? cardTag(duel, card, view.hintMoves) : null;
      if (tag) drawTagChip(ctx, tag.text, x + HAND_CARD.w / 2, y - 12, tag.fill);
      return null;
    });
    addRegion({ x: poses[i].x, y: poses[i].y, w: HAND_CARD.w, h: HAND_CARD.h }, 'card', i);
  }
  if (dragging !== null && hand[dragging]) {
    withPose(ctx, dragPose(pointer), HAND_CARD.w, HAND_CARD.h, (x, y) => {
      drawCard(ctx, hand[dragging], x, y, HAND_CARD.w, HAND_CARD.h, { glow: GLOW, cost: costOf(duel, hand[dragging]) });
    });
  }
  return poses;
}
