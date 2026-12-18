// The live PLAN bar above your hand and your weighted fan of cards, each wearing
// a claim, counter or hint tag worked out from the real counter rules.

import { LAYOUT, HAND_CARD, LANE_KEYS, INK, GLOW, IVORY } from '../core/game-config.js';
import { addRegion, pointer } from '../core/input-controls.js';
import { wouldClaim, wouldCounter } from '../rules/counter-wheel-and-claims.js';
import { windById } from '../cards/lane-wind-conditions.js';
import { costOf } from '../core/duel-state.js';
import { handLayout, dealPose, dragPose, handIndexAt } from '../feel/dealt-hand-with-weight.js';
import { withPose } from '../feel/cards-slide-flip-and-snap.js';
import { rr, label, fitLabel } from '../stage/canvas-and-paint-kit.js';
import { drawCard } from '../stage/card-face-renderer.js';
import { drawCardBack, drawTagChip } from '../stage/card-back-and-badges.js';

const TONES = { plan: '#FFE07A', hint: '#9BE3FF', clash: '#FFB27A' };

// tag: PLAN / HINT / CLASH; text: the one-line sentence.
export function drawPlanBar(ctx, tag, text, tone = 'plan') {
  const r = LAYOUT.planBar;
  const accent = TONES[tone];
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 10;
  rr(ctx, r.x, r.y, r.w, r.h, 19);
  const g = ctx.createLinearGradient(0, r.y, 0, r.y + r.h);
  g.addColorStop(0, '#3E2412');
  g.addColorStop(1, '#1C0D04');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.restore();
  rr(ctx, r.x, r.y, r.w, r.h, 19);
  ctx.lineWidth = 2;
  ctx.strokeStyle = accent;
  ctx.stroke();
  rr(ctx, r.x + 5, r.y + 5, 74, r.h - 10, 14);
  ctx.fillStyle = accent;
  ctx.fill();
  label(ctx, tag, r.x + 42, r.y + r.h / 2 + 1, 16, INK);
  fitLabel(ctx, text, r.x + 92, r.y + r.h / 2 + 1, 16, IVORY, r.w - 104, 'left');
}

// The best tag for a hand card: a claim beats a counter beats a hint.
export function cardTag(duel, card, hintMoves) {
  let tag = null;
  duel.lanes.forEach((lane, i) => {
    const slot = lane.you.length;
    if (slot >= 3 || tag?.kind === 'claim') return;
    if (wouldClaim(card, lane, slot, windById(duel.winds[i]), duel.mods)) tag = { kind: 'claim', text: `FLIP & CLAIM · ${LANE_KEYS[i]}`, fill: GLOW };
    else if (!tag && wouldCounter(card, lane, slot)) tag = { kind: 'counter', text: `COUNTER · ${LANE_KEYS[i]}`, fill: '#FF9C7A' };
  });
  const hint = hintMoves && hintMoves.find((m) => m.uid === card.uid);
  if (hint && (!tag || tag.kind !== 'claim')) tag = { kind: 'hint', text: `HINT · ${LANE_KEYS[hint.lane]}`, fill: '#9BD3FF' };
  return tag;
}

function paintHandCard(ctx, duel, card, i, view, afford) {
  return (x, y, back) => {
    if (back) {
      drawCardBack(ctx, x, y, HAND_CARD.w, HAND_CARD.h);
      return;
    }
    drawCard(ctx, card, x, y, HAND_CARD.w, HAND_CARD.h, {
      glow: i === view.selected ? GLOW : null,
      dim: !afford,
      cost: costOf(duel, card),
    });
    if (!afford) label(ctx, 'NEED WIND', x + HAND_CARD.w / 2, y + HAND_CARD.h * 0.36, 14, IVORY);
    const tag = afford && (duel.phase === 'plan' || view.showTags) ? cardTag(duel, card, view.hintMoves) : null;
    if (tag) drawTagChip(ctx, tag.text, x + HAND_CARD.w / 2, y - 12, tag.fill);
  };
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
    const pose = view.frozen ? poses[i] : dealPose(card, poses[i], now);
    if (pose.hidden) continue;
    const afford = duel.phase !== 'plan' || costOf(duel, card) <= duel.wind;
    withPose(ctx, pose, HAND_CARD.w, HAND_CARD.h, paintHandCard(ctx, duel, card, i, view, afford));
    addRegion({ x: poses[i].x, y: poses[i].y, w: HAND_CARD.w, h: HAND_CARD.h }, 'card', i);
  }
  if (dragging !== null && hand[dragging]) {
    withPose(ctx, dragPose(pointer), HAND_CARD.w, HAND_CARD.h, (x, y) => {
      drawCard(ctx, hand[dragging], x, y, HAND_CARD.w, HAND_CARD.h, { glow: GLOW, cost: costOf(duel, hand[dragging]) });
    });
  }
  return poses;
}
