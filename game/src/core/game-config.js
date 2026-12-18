// Table-wide constants: canvas size, duel numbers, lane names and the layout grid.

export const W = 1280;
export const H = 800;

export const START_LIFE = 24;
export const HAND_START = 5;
export const HAND_MAX = 7;
export const DRAW_PER_ROUND = 2;
export const SLOTS_PER_LANE = 3;
export const START_SEALS = 1;

export const LANE_NAMES = ['West Pier', 'Clock Roof', 'Wind Gate'];
export const LANE_KEYS = ['Q', 'W', 'E'];

export const COUNTER_BONUS = 2;
export const FLUSH_BONUS = 3;
export const RUN_BONUS = 4;
export const ECHO_BONUS = 3;

// Wind (the spend budget) grows each round, capped at 8.
export function windForRound(round) {
  return Math.min(8, round + 3);
}

export const LAYOUT = {
  banner: { x: 300, y: 6, w: 680, h: 34 },
  rivalPanel: { x: 12, y: 8, w: 276, h: 118 },
  rivalHand: { x: 330, y: 44, w: 480, h: 96 },
  roundPanel: { x: 960, y: 8, w: 308, h: 74 },
  intentPanel: { x: 960, y: 88, w: 308, h: 128 },
  lanes: [
    { x: 14, y: 146, w: 304, h: 346 },
    { x: 328, y: 146, w: 304, h: 346 },
    { x: 642, y: 146, w: 304, h: 346 },
  ],
  wheel: { x: 960, y: 222, w: 308, h: 186 },
  combos: { x: 960, y: 414, w: 308, h: 140 },
  planBar: { x: 14, y: 500, w: 932, h: 40 },
  youPanel: { x: 12, y: 552, w: 240, h: 238 },
  hand: { x: 262, y: 548, w: 680, h: 252 },
  actions: { x: 960, y: 562, w: 308, h: 228 },
};

export const HAND_CARD = { w: 126, h: 176 };
export const LANE_CARD = { w: 86, h: 120 };

export const INK = '#2B1D14';
export const IVORY = '#FFF9EC';
export const BRASS = '#C9922E';
export const BRASS_LIGHT = '#F2D27A';
export const PLUM = '#4B2349';
export const WALNUT = '#5A3720';
export const BAIZE = '#1F8A78';

export const FONT = '"Trebuchet MS", "Segoe UI", Verdana, sans-serif';
export const DISPLAY_FONT = 'Georgia, "Times New Roman", serif';

export function font(size, weight = 'bold', family = FONT) {
  return `${weight} ${size}px ${family}`;
}
