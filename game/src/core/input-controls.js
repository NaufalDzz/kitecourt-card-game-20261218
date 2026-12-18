// Pointer and keyboard input: clickable regions registered each frame, drag of
// hand cards onto lanes, and a key map turned into plain action names.

import { W, H } from './game-config.js';

const regions = [];
const listeners = [];
export const pointer = { x: -1, y: -1, down: false, dragging: null, startX: 0, startY: 0 };

export function clearRegions() {
  regions.length = 0;
}

// Later regions sit on top, so hit tests walk backwards.
export function addRegion(rect, action, data = null) {
  regions.push({ ...rect, action, data });
}

export function hitTest(x, y) {
  for (let i = regions.length - 1; i >= 0; i -= 1) {
    const r = regions[i];
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return r;
  }
  return null;
}

export function isHovered(rect) {
  return pointer.x >= rect.x && pointer.x <= rect.x + rect.w && pointer.y >= rect.y && pointer.y <= rect.y + rect.h;
}

export function onAction(fn) {
  listeners.push(fn);
}

function emit(action, data) {
  for (const fn of listeners) fn(action, data);
}

const KEYS = {
  q: 'lane-0', w: 'lane-1', e: 'lane-2',
  ' ': 'clash', enter: 'confirm',
  h: 'hint', z: 'undo', p: 'peek', c: 'codex', r: 'rules', m: 'mute', d: 'daily',
  escape: 'back', arrowleft: 'prev', arrowright: 'next',
};

function toLogical(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}

export function bindInput(canvas) {
  canvas.addEventListener('pointermove', (event) => {
    const p = toLogical(canvas, event);
    pointer.x = p.x;
    pointer.y = p.y;
    if (pointer.down && !pointer.dragging && Math.hypot(p.x - pointer.startX, p.y - pointer.startY) > 10) {
      const hit = hitTest(pointer.startX, pointer.startY);
      if (hit && hit.action === 'card') pointer.dragging = hit.data;
    }
  });
  canvas.addEventListener('pointerdown', (event) => {
    const p = toLogical(canvas, event);
    Object.assign(pointer, { x: p.x, y: p.y, startX: p.x, startY: p.y, down: true, dragging: null });
    emit('gesture');
  });
  window.addEventListener('pointerup', () => {
    if (!pointer.down) return;
    pointer.down = false;
    const hit = hitTest(pointer.x, pointer.y);
    if (pointer.dragging !== null) {
      const dragged = pointer.dragging;
      pointer.dragging = null;
      if (hit && hit.action === 'lane') emit('drop', { hand: dragged, lane: hit.data });
      return;
    }
    if (hit) emit(hit.action, hit.data);
  });
  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    emit('gesture');
    if (/^[1-7]$/.test(key)) {
      emit('card', Number(key) - 1);
    } else if (KEYS[key]) {
      if (key === ' ') event.preventDefault();
      emit(KEYS[key]);
    }
  });
}
