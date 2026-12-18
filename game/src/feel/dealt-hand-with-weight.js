// The hand: a weighted fan, a staggered deal from the deck, hover lift and
// drag tilt so cards feel like they have mass.

import { LAYOUT, HAND_CARD } from '../core/game-config.js';
import { ease } from './cards-slide-flip-and-snap.js';

const DECK_POS = { x: 1000, y: 690 };
const dealtAt = new Map();
let lastDrag = { x: 0, y: 0, tilt: 0 };

// Fan positions: cards spread on a gentle arc, the centre card highest.
export function handLayout(count, selected = -1, hovered = -1) {
  const area = LAYOUT.hand;
  const gap = Math.min(HAND_CARD.w + 6, (area.w - HAND_CARD.w) / Math.max(1, count - 1));
  const width = gap * (count - 1) + HAND_CARD.w;
  const left = area.x + (area.w - width) / 2;
  const out = [];
  for (let i = 0; i < count; i += 1) {
    const off = count > 1 ? i / (count - 1) - 0.5 : 0;
    let y = area.y + 46 + off * off * 70;
    if (i === selected) y -= 34;
    else if (i === hovered) y -= 20;
    out.push({ x: left + i * gap, y, rot: off * 0.22 });
  }
  return out;
}

// Mark freshly drawn cards so they fly in one after another.
export function markDealt(cards, now, stagger = 90) {
  cards.forEach((card, i) => dealtAt.set(card.uid, now + i * stagger));
}

export function resetDeal() {
  dealtAt.clear();
}

// Where a card sits right now: in flight from the deck, or resting in the fan.
export function dealPose(card, target, now) {
  const start = dealtAt.get(card.uid);
  if (start === undefined) return target;
  const p = (now - start) / 460;
  if (p >= 1) {
    dealtAt.delete(card.uid);
    return target;
  }
  if (p <= 0) return { ...DECK_POS, rot: 0.4, hidden: true };
  const k = ease.outBack(p);
  return {
    x: DECK_POS.x + (target.x - DECK_POS.x) * k,
    y: DECK_POS.y + (target.y - DECK_POS.y) * k - Math.sin(Math.PI * Math.min(1, p)) * 60,
    rot: 0.4 + (target.rot - 0.4) * k,
    back: p < 0.35,
    scaleX: Math.abs(Math.cos(Math.PI * Math.min(1, p / 0.7))) * 0.9 + 0.1,
  };
}

// A dragged card follows the pointer and tilts with its horizontal speed.
export function dragPose(pointer) {
  const dx = pointer.x - lastDrag.x;
  lastDrag.tilt = lastDrag.tilt * 0.8 + Math.max(-0.35, Math.min(0.35, dx * 0.02)) * 0.2;
  lastDrag.x = pointer.x;
  lastDrag.y = pointer.y;
  return {
    x: pointer.x - HAND_CARD.w / 2,
    y: pointer.y - HAND_CARD.h * 0.4,
    rot: lastDrag.tilt,
    scale: 1.06,
    shadow: true,
  };
}

export function handIndexAt(count, x, y, selected) {
  const poses = handLayout(count, selected);
  for (let i = count - 1; i >= 0; i -= 1) {
    const p = poses[i];
    if (x >= p.x && x <= p.x + HAND_CARD.w && y >= p.y && y <= p.y + HAND_CARD.h) return i;
  }
  return -1;
}
