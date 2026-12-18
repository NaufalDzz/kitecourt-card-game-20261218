// KITECOURT portraits: warm flat-vector busts with ink outlines.
// Drawn in a unit space (radius 50) and scaled to r.

const TAU = Math.PI * 2;
const INK = '#2B1D14';
const BRASS = '#C9922E';
const SKIN = ['#F5CDA6', '#DDA47C', '#B07650', '#82533A'];

// [background, coat, hair, skin, hat, hatColour, extra, wide]
const CAST = [
  ['#CFE8FF', '#0D5D9E', '#5A3A22', 1, 'tricorn', '#163A5C', ''],
  ['#DDF5E4', '#0F6634', '#ECE6DA', 0, 'knit', '#22A65B', 'beard'],
  ['#FFE3DA', '#7A5236', '#2E1B10', 2, 'braids', '', 'scarf'],
  ['#FFF1CC', '#4A3424', '#6B3E1E', 1, 'peaked', '#B46900', 'stache', 1],
  ['#FFE7B0', '#B46900', '#2E1B10', 3, 'wrap', '#F4B41A', ''],
  ['#FFD9CF', '#E64833', '#8A3A1C', 0, 'twins', '', ''],
  ['#D2EED9', '#2F2A26', '#3A2A1E', 0, 'top', '#22A65B', 'soot'],
  ['#D6ECFF', '#2A9DF4', '#E2B25A', 0, 'tall', '', 'jewels'],
  ['#FFEFC2', '#8A5A12', '#4A3020', 2, 'hood', '#B46900', 'bell'],
  ['#FFD0C6', '#9A1C12', '#3B1F4A', 1, 'wild', '', 'bolt'],
  ['#D8F1DF', '#0F6634', '', 2, 'bald', '', 'feathers'],
  ['#D4E9FF', '#0D5D9E', '#F2D27A', 0, 'crown', '#F4B41A', ''],
  ['#FFE9B8', '#E0A12A', '#7A4A26', 1, 'goggles', BRASS, ''],
];

function shape(ctx, fill, build) {
  ctx.beginPath();
  build();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  ctx.stroke();
}

function oval(ctx, x, y, rx, ry, fill) {
  shape(ctx, fill, () => ctx.ellipse(x, y, rx, ry, 0, 0, TAU));
}

function poly(ctx, fill, pts) {
  shape(ctx, fill, () => {
    ctx.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
    ctx.closePath();
  });
}

function dot(ctx, x, y, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
}

function face(ctx, d) {
  const [, , hair, sk, hat] = d;
  const skin = SKIN[sk];
  if (hair && hat !== 'bald') {
    if (hat === 'tall') oval(ctx, 0, -30, 18, 24, hair);
    if (hat === 'braids') {
      oval(ctx, -18, 14, 6, 16, hair);
      oval(ctx, 18, 14, 6, 16, hair);
    }
    if (hat === 'wild') {
      const p = [];
      for (let i = 0; i < 18; i++) {
        const t = (i / 18) * TAU;
        const r = i % 2 ? 22 : 31;
        p.push(Math.cos(t) * r, Math.sin(t) * r * 0.9 - 6);
      }
      poly(ctx, hair, p);
    }
    oval(ctx, 0, -10, 19, 17, hair);
  }
  if (hat === 'hood') oval(ctx, 0, -4, 26, 30, d[5]);
  oval(ctx, -16, -1, 4, 5, skin);
  oval(ctx, 16, -1, 4, 5, skin);
  oval(ctx, 0, -2, 16, 19, skin);
  if (hair && hat !== 'bald' && hat !== 'hood') {
    poly(ctx, hair, [-16, -5, -12, -16, 0, -20, 12, -17, 16, -7, 6, -13, -4, -12]);
  }
  for (const ex of [-6, 6]) dot(ctx, ex, -3, 2.3, INK);
  for (const ex of [-10, 10]) dot(ctx, ex, 4, 3.5, 'rgba(232,96,80,0.35)');
  ctx.beginPath();
  ctx.arc(0, 4, 6, 0.25 * Math.PI, 0.75 * Math.PI);
  ctx.stroke();
}

const HATS = {
  tricorn: (ctx, c) => {
    poly(ctx, c, [-32, -12, -12, -36, 0, -30, 12, -36, 32, -12, 0, -20]);
    poly(ctx, BRASS, [-24, -15, 0, -24, 24, -15, 0, -20]);
  },
  knit: (ctx, c) => {
    shape(ctx, c, () => ctx.ellipse(0, -16, 18, 18, 0, Math.PI, TAU));
    poly(ctx, '#0F6634', [-19, -18, 19, -18, 19, -11, -19, -11]);
    oval(ctx, 0, -36, 5, 5, '#F5F0E6');
  },
  peaked: (ctx, c) => {
    poly(ctx, c, [-19, -15, -18, -32, 18, -32, 19, -15]);
    oval(ctx, 4, -14, 23, 4, INK);
    oval(ctx, 0, -24, 4, 4, BRASS);
  },
  wrap: (ctx, c) => {
    shape(ctx, c, () => ctx.ellipse(0, -14, 20, 16, 0, Math.PI * 0.95, Math.PI * 2.05));
    oval(ctx, 15, -27, 6, 5, '#B46900');
  },
  top: (ctx, c) => {
    poly(ctx, '#2F2A26', [-13, -52, 13, -52, 14, -16, -14, -16]);
    poly(ctx, c, [-14, -24, 14, -24, 14, -18, -14, -18]);
    oval(ctx, 0, -16, 23, 4, '#2F2A26');
  },
  crown: (ctx, c) => {
    poly(ctx, c, [-16, -14, -18, -36, -8, -24, 0, -40, 8, -24, 18, -36, 16, -14]);
    oval(ctx, 0, -20, 3, 3, '#2A9DF4');
  },
  goggles: (ctx, c) => {
    poly(ctx, '#5A3A22', [-17, -14, 17, -14, 17, -10, -17, -10]);
    for (const gx of [-8, 8]) {
      oval(ctx, gx, -14, 7, 6, c);
      oval(ctx, gx, -14, 4, 3.5, '#9FD8F4');
    }
  },
  hood: (ctx, c) => {
    shape(ctx, c, () => {
      ctx.ellipse(0, -2, 26, 30, 0, Math.PI, TAU);
      ctx.ellipse(0, -8, 17, 13, 0, TAU, Math.PI, true);
    });
  },
};

const EXTRAS = {
  beard: (ctx, d) => {
    poly(ctx, d[2], [-16, 0, -11, 16, 0, 25, 11, 16, 16, 0, 8, 8, -8, 8]);
  },
  stache: (ctx) => poly(ctx, '#6B3E1E', [-10, 3, 0, 0, 10, 3, 0, 5]),
  scarf: (ctx) => poly(ctx, '#E64833', [-16, 16, 16, 16, 18, 24, 6, 26, 10, 40, 0, 38, -2, 26, -18, 24]),
  soot: (ctx) => {
    dot(ctx, -9, 8, 4, 'rgba(40,30,25,0.45)');
    dot(ctx, 10, -9, 3, 'rgba(40,30,25,0.45)');
  },
  jewels: (ctx) => {
    for (const [jx, jy] of [[-6, -46], [0, -50], [6, -46], [-16, 6], [16, 6]]) {
      oval(ctx, jx, jy, 2.6, 2.6, '#F4B41A');
    }
    oval(ctx, 0, 24, 3.5, 3.5, '#E64833');
  },
  bell: (ctx) => poly(ctx, '#F4B41A', [-6, 26, -5, 32, -8, 38, 8, 38, 5, 32, 6, 26]),
  bolt: (ctx) => poly(ctx, '#FFE14D', [30, -34, 22, -16, 28, -16, 20, 0, 36, -20, 30, -20, 36, -34]),
  feathers: (ctx) => {
    for (let i = -3; i <= 3; i++) {
      oval(ctx, i * 8, 24 + Math.abs(i) * 1.5, 5, 9, i % 2 ? '#F5F2EA' : '#22A65B');
    }
  },
};

function bust(ctx, d) {
  const w = d[7] ? 42 : 34;
  oval(ctx, 0, 52, w, 28, d[1]);
  poly(ctx, SKIN[d[3]], [-6, 12, 6, 12, 7, 26, -7, 26]);
  face(ctx, d);
  if (HATS[d[4]]) HATS[d[4]](ctx, d[5]);
  if (EXTRAS[d[6]]) EXTRAS[d[6]](ctx, d);
  if (d[4] === 'bald') dot(ctx, -6, -13, 3.5, 'rgba(255,255,255,0.75)');
}

export function drawPortrait(ctx, id, cx, cy, r) {
  const d = CAST[(((id | 0) % 13) + 13) % 13];
  const s = r / 50;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, TAU);
  ctx.clip();
  ctx.fillStyle = d[0];
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  for (let i = 0; i < 8; i++) {
    const t = (i / 8) * TAU;
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.arc(0, -10, 80, t, t + 0.3);
    ctx.fill();
  }
  ctx.lineWidth = Math.max(1.2, r * 0.045) / s;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = INK;
  if (d[4] === 'twins') {
    for (const [tx, tc] of [[-17, '#8A3A1C'], [17, '#E2B25A']]) {
      ctx.save();
      ctx.translate(tx, 8);
      ctx.scale(0.66, 0.66);
      bust(ctx, ['', '#E64833', tc, tx < 0 ? 0 : 1, 'short', '', '']);
      oval(ctx, 0, -30, 6, 6, '#F4B41A');
      ctx.restore();
    }
  } else {
    bust(ctx, d);
  }
  ctx.restore();
  const lw = Math.max(2, r * 0.1);
  ctx.save();
  ctx.lineWidth = lw;
  ctx.strokeStyle = BRASS;
  ctx.beginPath();
  ctx.arc(cx, cy, r - lw / 2, 0, TAU);
  ctx.stroke();
  ctx.lineWidth = Math.max(1, r * 0.03);
  ctx.strokeStyle = INK;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 0.5, 0, TAU);
  ctx.moveTo(cx + r - lw, cy);
  ctx.arc(cx, cy, r - lw, 0, TAU);
  ctx.stroke();
  ctx.restore();
}
