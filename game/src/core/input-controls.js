// Pointer and keyboard input: clickable regions, card drag and key actions.

import { W, H } from './game-config.js';

const regions = [];
const listeners = [];
export const pointer = { x: -1, y: -1, down: false, dragging: null, startX: 0, startY: 0 };

export const clearRegions = () => { regions.length = 0; };
export const addRegion = (rect, action, data = null) => regions.push({ ...rect, action, data });
export const onAction = (fn) => listeners.push(fn);

export function hitTest(x, y) {
  for (let i = regions.length - 1; i >= 0; i -= 1) {
    const r = regions[i];
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return r;
  }
  return null;
}

const emit = (action, data) => listeners.forEach((fn) => fn(action, data));

const KEYS = {
  q: 'lane-0', w: 'lane-1', e: 'lane-2', ' ': 'clash', enter: 'confirm',
  h: 'hint', z: 'undo', p: 'peek', g: 'gambit-gust', f: 'gambit-reach',
  c: 'codex', r: 'rules', m: 'mute', d: 'daily', escape: 'back', arrowleft: 'prev', arrowright: 'next',
};

function toLogical(canvas, ev) {
  const r = canvas.getBoundingClientRect();
  return { x: ((ev.clientX - r.left) / r.width) * W, y: ((ev.clientY - r.top) / r.height) * H };
}

export function bindInput(canvas) {
  canvas.addEventListener('pointermove', (ev) => {
    const p = toLogical(canvas, ev);
    Object.assign(pointer, p);
    if (pointer.down && pointer.dragging === null && Math.hypot(p.x - pointer.startX, p.y - pointer.startY) > 10) {
      const hit = hitTest(pointer.startX, pointer.startY);
      if (hit?.action === 'card') pointer.dragging = hit.data;
    }
  });
  canvas.addEventListener('pointerdown', (ev) => {
    const p = toLogical(canvas, ev);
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
      if (hit?.action === 'lane') emit('drop', { hand: dragged, lane: hit.data });
      else emit('drag-cancel', { hand: dragged, x: pointer.x, y: pointer.y });
      return;
    }
    if (hit) emit(hit.action, hit.data);
  });
  window.addEventListener('keydown', (ev) => {
    const key = ev.key.toLowerCase();
    emit('gesture');
    if (/^[1-7]$/.test(key)) emit('card', Number(key) - 1);
    else if (KEYS[key]) { if (key === ' ') ev.preventDefault(); emit(KEYS[key]); }
  });
}
