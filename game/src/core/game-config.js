// Table-wide constants: canvas size, duel numbers, lane names, the layout grid
// and the golden-hour walnut, brass and silk-baize palette.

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
export const FORK_BONUS = 3;

// Wind (the spend budget) grows each round, capped at 8.
export function windForRound(round) {
  return Math.min(8, round + 3);
}

export const LAYOUT = {
  banner: { x: 292, y: 8, w: 664, h: 38 },
  rivalPanel: { x: 12, y: 8, w: 270, h: 108 },
  rivalHand: { x: 470, y: 52, w: 340, h: 64 },
  roundPanel: { x: 968, y: 8, w: 300, h: 66 },
  intentPanel: { x: 968, y: 80, w: 300, h: 112 },
  table: { x: 12, y: 122, w: 944, h: 424 },
  lanes: [
    { x: 24, y: 132, w: 300, h: 360 },
    { x: 334, y: 132, w: 300, h: 360 },
    { x: 644, y: 132, w: 300, h: 360 },
  ],
  wheel: { x: 968, y: 198, w: 300, h: 168 },
  combos: { x: 968, y: 372, w: 300, h: 176 },
  planBar: { x: 24, y: 500, w: 920, h: 38 },
  youPanel: { x: 12, y: 554, w: 236, h: 212 },
  hand: { x: 258, y: 552, w: 698, h: 218 },
  actions: { x: 968, y: 554, w: 300, h: 212 },
  ribbon: { x: 12, y: 772, w: 1256, h: 24 },
};

export const HAND_CARD = { w: 126, h: 176 };
export const LANE_CARD = { w: 84, h: 118 };

export const INK = '#24160D';
export const IVORY = '#FFF6E2';
export const CREAM = '#F6E7C4';
export const BRASS_LIGHT = '#F6D98A';
export const BRASS_DEEP = '#7A5114';
export const BAIZE = '#0F6B62';
export const BAIZE_DEEP = '#073B38';
export const GLOW = '#FFE07A';

export const FONT = '"Trebuchet MS", "Segoe UI", Verdana, sans-serif';
export const DISPLAY_FONT = 'Georgia, "Palatino Linotype", "Times New Roman", serif';

export function font(size, weight = 'bold', family = FONT) {
  return `${weight} ${size}px ${family}`;
}
