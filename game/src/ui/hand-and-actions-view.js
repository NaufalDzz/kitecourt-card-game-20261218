// Your fanned hand (with counter/claim/hint tags) and the action dock:
// CLASH!, Hint, Undo, Peek, deck and discard piles.

import { LAYOUT, HAND_CARD, LANE_KEYS, INK, BRASS_LIGHT, IVORY } from '../core/game-config.js';
import { addRegion, pointer } from '../core/input-controls.js';
import { wouldClaim, wouldCounter } from '../rules/counter-wheel-and-claims.js';
import { windById } from '../cards/lane-wind-conditions.js';
import { costOf } from '../core/duel-state.js';
import { handLayout, dealPose, dragPose, handIndexAt } from '../feel/dealt-hand-with-weight.js';
import { withPose } from '../feel/cards-slide-flip-and-snap.js';
import { drawCard, drawCardBack } from '../stage/card-face-renderer.js';
import { drawButton, label } from '../stage/table-scene-canvas.js';

// The best tag for a hand card: a claim beats a counter beats a hint.
export function cardTag(duel, card, hintMoves) {
  let tag = null;
  duel.lanes.forEach((lane, i) => {
    const slot = lane.you.length;
    if (slot >= 3 || tag?.kind === 'claim') return;
    if (wouldClaim(card, lane, slot, windById(duel.winds[i]), duel.mods)) tag = { kind: 'claim', text: `CLAIM · ${LANE_KEYS[i]}`, fill: '#FFD24A' };
    else if (!tag && wouldCounter(card, lane, slot)) tag = { kind: 'counter', text: `COUNTER · ${LANE_KEYS[i]}`, fill: '#FF9C7A' };
  });
  const hint = hintMoves && hintMoves.find((m) => m.uid === card.uid);
  if (hint && (!tag || tag.kind !== 'claim')) tag = { kind: 'hint', text: `HINT · ${LANE_KEYS[hint.lane]}`, fill: '#9BD3FF' };
  return tag;
}

function tagChip(ctx, x, y, tag) {
  ctx.fillStyle = tag.fill;
  ctx.beginPath();
  ctx.roundRect(x + 10, y - 22, HAND_CARD.w - 20, 22, 10);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.stroke();
  label(ctx, tag.text, x + HAND_CARD.w / 2, y - 10, 12, INK);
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
    withPose(ctx, pose, HAND_CARD.w, HAND_CARD.h, (x, y, back) => {
      if (back) drawCardBack(ctx, x, y, HAND_CARD.w, HAND_CARD.h);
      else drawCard(ctx, card, x, y, HAND_CARD.w, HAND_CARD.h, { glow: i === view.selected ? '#FFE27A' : null });
      if (!afford && !back) {
        ctx.fillStyle = 'rgba(60,40,30,0.45)';
        ctx.beginPath();
        ctx.roundRect(x, y, HAND_CARD.w, HAND_CARD.h, 10);
        ctx.fill();
        label(ctx, 'NEED WIND', x + HAND_CARD.w / 2, y + HAND_CARD.h / 2, 13, IVORY);
      }
      const showTags = duel.phase === 'plan' || view.showTags;
      const tag = afford && !back && showTags ? cardTag(duel, card, view.hintMoves) : null;
      if (tag) tagChip(ctx, x, y, tag);
    });
    addRegion({ x: poses[i].x, y: poses[i].y, w: HAND_CARD.w, h: HAND_CARD.h }, 'card', i);
  }
  if (dragging !== null && hand[dragging]) {
    withPose(ctx, dragPose(pointer), HAND_CARD.w, HAND_CARD.h, (x, y) => {
      drawCard(ctx, hand[dragging], x, y, HAND_CARD.w, HAND_CARD.h, { glow: '#FFE27A' });
    });
  }
}

export function drawActions(ctx, duel, view) {
  const a = LAYOUT.actions;
  const clash = { x: a.x + 8, y: a.y + 70, w: a.w - 16, h: 66 };
  const plan = duel.phase === 'plan';
  drawButton(ctx, clash, plan || view.revealing ? 'CLASH!' : 'NEXT ROUND', { tone: 'gold', size: 30, hot: true, key: plan ? '␣' : '↵' });
  addRegion(clash, plan ? 'clash' : 'confirm');
  const small = [
    ['HINT', 'hint', 'H', 'teal'],
    ['UNDO', 'undo', 'Z', 'ivory'],
    ['PEEK', 'peek', 'P', 'plum'],
  ];
  small.forEach(([text, action, key, tone], i) => {
    const r = { x: a.x + 8 + i * 100, y: a.y + 146, w: 92, h: 40 };
    const disabled = (action === 'peek' && duel.you.seals < 1) || (action === 'undo' && !duel.history.length);
    drawButton(ctx, r, `${text} ${key}`, { tone, size: 14, disabled });
    addRegion(r, action);
  });
  for (const [i, text, count] of [[0, 'DECK', duel.you.deck.length], [1, 'DISCARD', duel.you.discard.length]]) {
    const x = a.x + 14 + i * 150;
    drawCardBack(ctx, x, a.y + 2, 42, 58);
    label(ctx, String(count), x + 76, a.y + 22, 24, IVORY);
    label(ctx, text, x + 76, a.y + 46, 11, BRASS_LIGHT);
  }
  const foot = [['CODEX C', 'codex'], ['RULES R', 'rules'], [view.muted ? 'SOUND OFF' : 'SOUND M', 'mute']];
  foot.forEach(([text, action], i) => {
    const r = { x: a.x + 8 + i * 100, y: a.y + 194, w: 92, h: 28 };
    drawButton(ctx, r, text, { size: 11 });
    addRegion(r, action);
  });
}

// Lanes act as drop targets for clicks and drags.
export function registerLanes(duel) {
  LAYOUT.lanes.forEach((L, i) => addRegion(L, 'lane', i));
}
