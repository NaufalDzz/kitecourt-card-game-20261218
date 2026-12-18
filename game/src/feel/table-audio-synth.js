// KITECOURT table audio: tiny procedural Web Audio synth. Never throws.

let ac = null;
let master = null;
let noiseBuf = null;
let muted = false;
let queued = 0;
const VOL = 0.35;

export function unlockAudio() {
  try {
    if (!ac) {
      const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!AC) return;
      const ctx = new AC();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : VOL;
      master.connect(ctx.destination);
      ac = ctx;
    }
    if (ac.state === 'suspended') {
      const p = ac.resume();
      if (p && p.catch) p.catch(() => {});
    }
  } catch (e) {
    ac = null;
  }
}

function env(g, t, vol, dur) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
}

function tone(freq, dur, type = 'sine', vol = 0.5, delay = 0, slideTo = 0) {
  const t = ac.currentTime + delay;
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  env(g, t, vol, dur);
  o.connect(g);
  g.connect(master);
  o.start(t);
  o.stop(t + dur + 0.05);
}

function noise(dur, vol, kind, freq, delay = 0, sweep = 0) {
  if (!noiseBuf) {
    const n = Math.floor(ac.sampleRate * 0.6);
    noiseBuf = ac.createBuffer(1, n, ac.sampleRate);
    const data = noiseBuf.getChannelData(0);
    let seed = 1234567;
    for (let i = 0; i < n; i++) {
      seed = (seed * 16807) % 2147483647;
      data[i] = (seed / 2147483647) * 2 - 1;
    }
  }
  const t = ac.currentTime + delay;
  const src = ac.createBufferSource();
  const f = ac.createBiquadFilter();
  const g = ac.createGain();
  src.buffer = noiseBuf;
  f.type = kind;
  f.frequency.setValueAtTime(freq, t);
  if (sweep) f.frequency.exponentialRampToValueAtTime(sweep, t + dur);
  f.Q.value = 1.2;
  env(g, t, vol, dur);
  src.connect(f);
  f.connect(g);
  g.connect(master);
  src.start(t);
  src.stop(t + dur + 0.05);
}

const SOUNDS = {
  slide: () => noise(0.2, 0.5, 'bandpass', 900, 0, 2600),
  snap: () => {
    noise(0.04, 0.8, 'highpass', 2500);
    tone(820, 0.06, 'triangle', 0.5, 0, 420);
  },
  bell: () => {
    tone(660, 1.4, 'sine', 0.5);
    tone(1584, 0.9, 'sine', 0.22);
    tone(2574, 0.5, 'sine', 0.12);
  },
  flip: () => {
    noise(0.07, 0.5, 'bandpass', 2200, 0, 4200);
    tone(1100, 0.06, 'triangle', 0.18, 0, 1700);
  },
  gong: () => {
    tone(98, 2.6, 'sine', 0.7);
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 1.1, 'triangle', 0.22, 0.12 + i * 0.09));
  },
  lose: () => {
    [392, 330, 262, 196].forEach((f, i) => {
      tone(f, 0.32, 'triangle', 0.4, i * 0.22, f * 0.94);
    });
  },
  click: () => tone(1800, 0.03, 'square', 0.12),
  deal: () => noise(0.03, 0.45, 'highpass', 3800),
  hit: () => {
    tone(150, 0.22, 'sine', 0.9, 0, 48);
    noise(0.06, 0.5, 'lowpass', 600);
  },
};

export function sfx(name) {
  try {
    if (muted) return;
    if (!ac) unlockAudio();
    if (!ac || !master || ac.state === 'closed') return;
    if (ac.state === 'running') queued = 0;
    else {
      unlockAudio();
      queued += 1;
      if (queued > 16) return;
    }
    if (SOUNDS[name]) SOUNDS[name]();
  } catch (e) {
    // ignore
  }
}

export function toggleMute() {
  muted = !muted;
  try {
    if (ac && master) {
      master.gain.setTargetAtTime(muted ? 0 : VOL, ac.currentTime, 0.02);
    }
  } catch (e) {
    // ignore
  }
  return muted;
}
