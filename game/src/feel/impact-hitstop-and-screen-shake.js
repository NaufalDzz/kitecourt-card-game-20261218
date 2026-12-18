// Hitstop freeze-frame and damped camera shake on Claim Chains and heavy hits.

const state = {
  hitstopUntil: 0,
  shakeStart: 0,
  shakeDur: 0,
  shakeAmp: 0,
};

export function triggerImpact(now, opts = {}) {
  const hitstopMs = opts.hitstopMs ?? 55;
  const shakePx = opts.shakePx ?? 7;
  const durationMs = opts.durationMs ?? 280;
  state.hitstopUntil = Math.max(state.hitstopUntil, now + hitstopMs);
  state.shakeStart = now;
  state.shakeDur = durationMs;
  state.shakeAmp = Math.max(state.shakeAmp, shakePx);
}

export function isHitstopped(now) {
  return now < state.hitstopUntil;
}

export function shakeOffset(now) {
  if (!state.shakeDur || now < state.shakeStart) return { x: 0, y: 0 };
  const p = (now - state.shakeStart) / state.shakeDur;
  if (p >= 1) {
    state.shakeAmp = 0;
    state.shakeDur = 0;
    return { x: 0, y: 0 };
  }
  const decay = (1 - p) * (1 - p);
  const amp = state.shakeAmp * decay;
  return {
    x: Math.sin(p * Math.PI * 9) * amp,
    y: Math.cos(p * Math.PI * 7) * amp * 0.65,
  };
}

export function resetImpact() {
  state.hitstopUntil = 0;
  state.shakeAmp = 0;
  state.shakeDur = 0;
}
