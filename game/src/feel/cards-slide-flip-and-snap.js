// Card motion: slides along curved arcs, 3D-style flips, and a springy recoil
// when a card snaps into its lane slot.

const flights = [];
const landings = new Map();

export const ease = {
  outCubic: (p) => 1 - (1 - p) ** 3,
  inOut: (p) => (p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2),
  outBack: (p) => 1 + 2.4 * (p - 1) ** 3 + 1.4 * (p - 1) ** 2,
};

// A flight carries a card from one pose to another along a raised arc.
export function launchFlight(spec, now) {
  const flight = {
    duration: 420,
    arc: 70,
    delay: 0,
    flip: false,
    ...spec,
    start: now + (spec.delay || 0),
  };
  flights.push(flight);
  return flight;
}

// A held flight first flips in place (the claim), then slides to its new side.
function heldPose(f, p) {
  if (p < f.hold) {
    const k = p / f.hold;
    const c = Math.cos(Math.PI * k);
    const pop = Math.sin(Math.PI * Math.min(1, k * 1.2));
    return { x: f.from.x, y: f.from.y - pop * 12, rot: pop * -0.12, scaleX: Math.max(0.04, Math.abs(c)), back: c > 0, scale: 1 + pop * 0.2, p };
  }
  const k = ease.inOut((p - f.hold) / (1 - f.hold));
  return {
    x: f.from.x + (f.to.x - f.from.x) * k,
    y: f.from.y + (f.to.y - f.from.y) * k - Math.sin(Math.PI * k) * f.arc,
    rot: Math.sin(Math.PI * k) * 0.12,
    scaleX: 1,
    back: false,
    scale: 1 + Math.sin(Math.PI * k) * 0.15,
    p,
  };
}

export function poseAt(f, rawP) {
  const p = Math.max(0, Math.min(1, rawP));
  if (f.hold) return heldPose(f, p);
  const k = ease.inOut(p);
  const x = f.from.x + (f.to.x - f.from.x) * k;
  const lift = Math.sin(Math.PI * k) * f.arc;
  const y = f.from.y + (f.to.y - f.from.y) * k - lift;
  const rot = (f.from.rot || 0) + ((f.to.rot || 0) - (f.from.rot || 0)) * k + Math.sin(Math.PI * k) * 0.12;
  let scaleX = 1;
  let back = false;
  if (f.flip) {
    const c = Math.cos(Math.PI * k);
    scaleX = Math.max(0.04, Math.abs(c));
    back = c > 0;
  }
  return { x, y, rot, scaleX, back, scale: 1 + Math.sin(Math.PI * k) * (f.grow || 0.12), p };
}

// Steps every flight; finished flights call onLand and start a snap recoil.
export function updateFlights(now) {
  for (let i = flights.length - 1; i >= 0; i -= 1) {
    const f = flights[i];
    if (now - f.start >= f.duration) {
      flights.splice(i, 1);
      if (f.card) landings.set(f.card.uid, now);
      if (f.onLand) f.onLand(f);
    }
  }
}

export function activeFlights(now) {
  return flights.filter((f) => now >= f.start).map((f) => ({ f, pose: poseAt(f, (now - f.start) / f.duration) }));
}

export function isFlying(uid) {
  return flights.some((f) => f.card && f.card.uid === uid);
}

export function clearFlights() {
  flights.length = 0;
  landings.clear();
}

// Spring recoil: a damped bounce in the first 360ms after landing.
export function snapOffset(uid, now) {
  const at = landings.get(uid);
  if (at === undefined) return 0;
  const t = (now - at) / 360;
  if (t >= 1) {
    landings.delete(uid);
    return 0;
  }
  return Math.sin(t * Math.PI * 3) * 9 * (1 - t);
}

// Draws a card with a pose: translate to centre, rotate, squash for flips.
export function withPose(ctx, pose, w, h, paint) {
  ctx.save();
  ctx.translate(pose.x + w / 2, pose.y + h / 2);
  ctx.rotate(pose.rot || 0);
  ctx.scale((pose.scaleX ?? 1) * (pose.scale ?? 1), pose.scale ?? 1);
  if ((pose.scale ?? 1) > 1.01 || pose.shadow) {
    ctx.fillStyle = 'rgba(30,15,5,0.28)';
    ctx.beginPath();
    ctx.roundRect(-w / 2 + 6, -h / 2 + 14, w, h, 10);
    ctx.fill();
  }
  paint(-w / 2, -h / 2, pose.back);
  ctx.restore();
}
