// KITECOURT card vignettes: hand-inked kite motifs on a sunlit sky.
// Each motif is a list of "key|svgPath" layers in a unit box (about ±48 x, ±40 y).
// Keys: a suit, d suit-dark, w cream, b brass, y bolt, n ink, r red,
// t translucent suit, g glow (no ink), k suit-dark stroke, - ink stroke, s highlight.

const TAU = Math.PI * 2;
const INK = '#2B1D14';
const FIXED = { w: '#FFF6E0', b: '#D9A441', y: '#FFE14D', n: INK, r: '#E64833', g: 'rgba(255,240,170,0.65)' };
const SUITS = {
  sun: ['#F4B41A', '#B46900', '#FFF1CC'],
  tide: ['#2A9DF4', '#0D5D9E', '#DDF0FF'],
  spark: ['#E64833', '#9A1C12', '#FFE3DA'],
  leaf: ['#22A65B', '#0F6634', '#DDF5E4'],
};

const f = (n) => Math.round(n * 10) / 10;

// Ellipse as an SVG path, optionally rotated (radians).
function O(x, y, rx, ry, rot = 0) {
  const c = Math.cos(rot) * rx;
  const s = Math.sin(rot) * rx;
  const deg = f((rot * 180) / Math.PI);
  const arc = `a${rx} ${ry} ${deg} 1 0`;
  return `M${f(x - c)} ${f(y - s)}${arc} ${f(2 * c)} ${f(2 * s)}${arc} ${f(-2 * c)} ${f(-2 * s)}Z`;
}

const pt = (r, t, cy = 0) => `${f(Math.cos(t) * r)} ${f(Math.sin(t) * r + cy)}`;

function sunRays() {
  const out = [];
  for (let i = 0; i < 12; i++) {
    const t = (i / 12) * TAU;
    out.push(`${i % 2 ? 'd' : 'a'}|M${pt(34, t)}L${pt(21, t - 0.28)} ${pt(21, t + 0.28)}Z`);
  }
  return out;
}

function star() {
  const p = [];
  for (let i = 0; i < 10; i++) p.push(pt(i % 2 ? 13 : 32, -Math.PI / 2 + (i * Math.PI) / 5, -6));
  const out = [`a|M${p.join('L')}Z`];
  for (let i = 0; i < 10; i += 2) out.push(`d|M0 -6L${p[i]} ${p[i + 1]}Z`);
  return out;
}

function fan() {
  const out = [];
  const step = (Math.PI * 0.84) / 9;
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI * 0.92 + i * step;
    const b = a + step;
    const k = i % 2 ? 'a' : 'w';
    out.push(`${k}|M${pt(14, a, 26)}L${pt(46, a, 26)}A46 46 0 0 1 ${pt(46, b, 26)}L${pt(14, b, 26)}A14 14 0 0 0 ${pt(14, a, 26)}Z`);
  }
  out.push(`k|M${pt(38, -Math.PI * 0.9, 26)}A38 38 0 0 1 ${pt(38, -Math.PI * 0.1, 26)}`);
  return out.concat(['b|M-4 26L0 40 4 26Z', 'b|' + O(0, 26, 4, 4)]);
}

function boxKite() {
  const out = ['-|M-18 28L-44 42'];
  for (const y of [-34, 6]) {
    out.push(`w|M-18 ${y}L-6 ${y - 6}H22L10 ${y}Z`);
    out.push(`d|M10 ${y}L22 ${y - 6}V${y + 16}L10 ${y + 22}Z`);
    out.push(`a|M-18 ${y}H10V${y + 22}H-18Z`);
    out.push(`s|M-14 ${y + 4}V${y + 16}`);
  }
  return out.concat(['-|M-18 -12V6M10 -12V6M22 -18V0']);
}

let scales = '';
for (let i = 0; i < 3; i++) {
  for (const y of [-5, 5]) scales += `M${-8 + i * 11} ${y - 5}a5 5 0 0 1 0 10`;
}

let windings = '';
for (let i = 0; i < 6; i++) windings += `M${-20 + i * 8} -12L${-15 + i * 8} 12`;

const MOTIFS = [
  // 0 swallowtail kite
  ['d|M-3 18L-16 38-2 30Z', 'd|M3 18L16 38 2 30Z', 'a|M0 -36L30 -6 0 22-30 -6Z', 'd|M0 -36L30 -6 0 22Z',
    '-|M-30 -6H30', 's|M-6 -26L-20 -8'],
  // 1 carp windsock
  ['-|M-34 -6L-46 -34', 'a|M-32 -13C-5 -24 20 -16 30 -4L44 -16 38 0 44 16 30 4C20 16 -5 24 -32 13Z',
    'k|' + scales, 'w|' + O(-32, 0, 4, 13), 'w|' + O(-20, -4, 4.5, 4.5), 'n|' + O(-19, -4, 1.8, 1.8),
    's|M-12 -14L12 -13'],
  // 2 brass wind-spool
  ['-|M10 -12C20 -30 30 -26 44 -40', 'b|' + O(-24, 0, 7, 26), 'a|M-24 -13H24V13H-24Z', 'k|' + windings,
    'b|' + O(24, 0, 7, 26), 'd|' + O(24, 0, 3, 3), '-|M26 0H38V20', 'd|' + O(38, 24, 4, 5), 's|M-27 -16V-4'],
  // 3 storm bell
  ['y|M36 -38L26 -18 33 -18 24 0 44 -24 36 -24 42 -38Z', '-|' + O(0, -31, 6, 6),
    'a|M-8 -27Q-24 -25 -24 0Q-24 12 -32 20H32Q24 12 24 0Q24 -25 8 -27Z', 'd|M-33 17H33V24H-33Z',
    'd|' + O(0, 30, 6, 6), 's|M-15 -16Q-18 -4 -17 6'],
  // 4 crane
  ['w|M-4 -2L-26 -36-44 -32-34 -20-18 4Z', 'd|M-26 -36L-44 -32-38 -24Z', 'n|M-14 6L-38 14-34 6Z',
    '-|M-12 8L-36 20', 'w|' + O(0, 4, 20, 9), 'w|M6 -2L26 -36 42 -32 32 -20 18 4Z', 'a|M26 -36L42 -32 36 -24Z',
    '-|M16 0Q30 -2 36 -12',
    'w|' + O(37, -13, 4, 4), 'r|' + O(37, -16, 2, 2), '-|M41 -13L48 -10'],
  // 5 dragonfly
  ['t|' + O(-18, -18, 20, 6, -0.25), 't|' + O(18, -18, 20, 6, 0.25), 't|' + O(-16, -8, 17, 5, 0.3),
    't|' + O(16, -8, 17, 5, -0.3), 'd|' + O(0, 12, 3.5, 24), '-|M-3 0H3M-3 8H3M-3 16H3M-3 24H3',
    'a|' + O(0, -14, 5, 7), 'd|' + O(-4, -24, 4, 4), 'd|' + O(4, -24, 4, 4), 's|M-26 -21L-12 -19'],
  // 6 sun-disc kite
  ['-|M0 22C-10 30 10 34 2 44', ...sunRays(), 'a|' + O(0, 0, 22, 22), 'w|' + O(0, 0, 13, 13),
    '-|M-22 0H22M0 -22V22', 's|M-14 -10L-8 -16'],
  // 7 paper wind-lantern
  ['-|M0 -32V-42M0 34V44M-3 38L-4 44M3 38L4 44', 'a|' + O(0, 2, 24, 28), 'g|' + O(0, 4, 12, 16),
    'k|' + O(0, 2, 9, 28) + O(0, 2, 17, 28), 'd|M-11 -32H11V-24H-11Z', 'd|M-11 28H11V34H-11Z', 's|M-18 -6V10'],
  // 8 wave banner
  ['w|M-36 -30C-10 -40 10 -20 42 -30V14C10 24 -10 4 -36 14Z',
    'a|M-36 8Q-24 -16 -6 -6Q-16 -2 -12 6Q8 -22 26 -10Q14 -6 20 2Q32 -8 42 -6V14C10 24 -10 4 -36 14Z',
    's|M-26 -2Q-20 -10 -12 -8', 'b|M-38 -36H-34V42H-38Z', 'b|' + O(-36, -38, 4, 4)],
  // 9 star-kite
  ['-|M0 18C10 26 -8 32 4 44', 'd|M2 28L-3 25-3 31ZM2 28L7 25 7 31Z', 'd|M1 38L-4 35-4 41ZM1 38L6 35 6 41Z',
    ...star(), 's|M-4 -28L-7 -18'],
  // 10 box kite
  boxKite(),
  // 11 folding fan
  fan(),
].map((layers) => layers.map((s) => [s[0], s.slice(2)]));

function paint(ctx, layers, pal) {
  const lw = ctx.lineWidth;
  for (const [k, d] of layers) {
    const p = new Path2D(d);
    if (k === 's' || k === 'k') {
      ctx.strokeStyle = k === 's' ? 'rgba(255,255,255,0.85)' : pal[1];
      ctx.lineWidth = lw * 0.8;
      ctx.stroke(p);
      ctx.strokeStyle = INK;
      ctx.lineWidth = lw;
      continue;
    }
    const fill = k === 'a' || k === 't' ? pal[0] : k === 'd' ? pal[1] : FIXED[k];
    if (fill) {
      ctx.globalAlpha = k === 't' ? 0.7 : 1;
      ctx.fillStyle = fill;
      ctx.fill(p);
      ctx.globalAlpha = 1;
    }
    if (k !== 'g') ctx.stroke(p);
  }
}

function streaks(ctx, x, y, w, h, c, v) {
  ctx.save();
  ctx.strokeStyle = c;
  ctx.globalAlpha = 0.3;
  ctx.lineWidth = Math.max(1, w / 80);
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const sy = y + h * (0.22 + i * 0.27 + v * 0.03);
    const sx = i % 2 ? x + w * 0.66 : x + w * 0.04;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(sx + w * 0.15, sy - h * 0.06, sx + w * 0.3, sy);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawIllustration(ctx, motif, x, y, w, h, suit, variant = 0) {
  const pal = SUITS[suit] || SUITS.sun;
  const m = (((motif | 0) % 12) + 12) % 12;
  const v = (((variant | 0) % 3) + 3) % 3;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, pal[2]);
  g.addColorStop(1, '#FFFDF6');
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.beginPath();
  ctx.arc(x + w * (0.18 + v * 0.32), y + h * 0.22, h * 0.3, 0, TAU);
  ctx.fill();
  streaks(ctx, x, y, w, h, pal[1], v);
  const s = Math.min(w / 100, h / 86) * (0.96 + v * 0.03);
  ctx.translate(x + w / 2, y + h / 2);
  ctx.scale(s, s);
  ctx.rotate((v - 1) * 0.08);
  ctx.lineWidth = Math.max(1.5, w / 45) / s;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = INK;
  paint(ctx, MOTIFS[m], pal);
  ctx.restore();
}
