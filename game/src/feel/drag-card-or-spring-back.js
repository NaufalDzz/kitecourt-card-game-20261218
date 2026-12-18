// Pointer drag-to-lane hit detection and spring-back easing on invalid release.

import { LAYOUT, HAND_CARD } from '../core/game-config.js';
import { ease } from './cards-slide-flip-and-snap.js';

const springs = new Map();

export function dragHoverLane(x, y) {
  return LAYOUT.lanes.findIndex(
    (L) => x >= L.x && x <= L.x + L.w && y >= L.y && y <= L.y + L.h,
  );
}

export function startSpringBack(card, x, y, rot, now) {
  if (!card) return;
  springs.set(card.uid, {
    fromX: x - HAND_CARD.w / 2,
    fromY: y - HAND_CARD.h * 0.4,
    fromRot: rot || 0,
    start: now,
    duration: 280,
  });
}

export function springPose(card, target, now) {
  const s = springs.get(card.uid);
  if (!s) return null;
  const p = (now - s.start) / s.duration;
  if (p >= 1) {
    springs.delete(card.uid);
    return null;
  }
  const k = ease.outBack(Math.max(0, p));
  return {
    x: s.fromX + (target.x - s.fromX) * k,
    y: s.fromY + (target.y - s.fromY) * k,
    rot: s.fromRot + (target.rot - s.fromRot) * k,
    scale: 1 + (1 - p) * 0.06,
  };
}

export function clearSprings() {
  springs.clear();
}
