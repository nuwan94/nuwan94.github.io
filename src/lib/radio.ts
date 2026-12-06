// A tiny generative radio: three "stations" synthesised live with Web Audio, so
// there are no audio files to load and no licensing to worry about. A look-ahead
// scheduler plays one 16th-note step at a time. It only starts on a click.
import { track } from './track';

const midi = (n: number) => 440 * 2 ** ((n - 69) / 12);
const pick = <T>(list: T[]) => list[Math.floor(Math.random() * list.length)];

type Bus = { ctx: AudioContext; out: AudioNode; noise: AudioBuffer };

type Station = {
  id: string;
  name: string;
  freq: string;
  bpm: number;
  step: (bus: Bus, i: number, t: number) => void;
};

// ---- voices -----------------------------------------------------------------

function note(
  bus: Bus,
  type: OscillatorType,
  freq: number,
  t: number,
  dur: number,
  gain: number,
  opts: { cutoff?: number; attack?: number; detune?: number } = {},
) {
  const { ctx, out } = bus;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  osc.detune.value = opts.detune ?? 0;
  const attack = opts.attack ?? 0.01;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  let node: AudioNode = osc;
  if (opts.cutoff) {
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = opts.cutoff;
    osc.connect(f);
    node = f;
  }
  node.connect(g).connect(out);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

function kick(bus: Bus, t: number, gain = 0.5) {
  const { ctx, out } = bus;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.frequency.setValueAtTime(150, t);
  osc.frequency.exponentialRampToValueAtTime(42, t + 0.12);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
  osc.connect(g).connect(out);
  osc.start(t);
  osc.stop(t + 0.3);
}

function noiseHit(bus: Bus, t: number, dur: number, gain: number, type: BiquadFilterType, freq: number) {
  const { ctx, out, noise } = bus;
  const src = ctx.createBufferSource();
  src.buffer = noise;
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  const g = ctx.createGain();
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(out);
  src.start(t, Math.random() * 0.5);
  src.stop(t + dur + 0.02);
}

const hat = (bus: Bus, t: number, gain = 0.05) => noiseHit(bus, t, 0.05, gain, 'highpass', 7000);
const snare = (bus: Bus, t: number, gain = 0.18) => noiseHit(bus, t, 0.16, gain, 'bandpass', 1900);

// ---- stations ---------------------------------------------------------------

// A minor: Am - F - C - G, one chord per bar of 16 steps.
const roots = [33, 29, 36, 31];
const triads = [
  [57, 60, 64],
  [53, 57, 60],
  [60, 64, 67],
  [55, 59, 62],
];

const synthwave: Station = {
  id: 'midnight',
  name: 'Midnight Deploy FM',
  freq: '103.5',
  bpm: 100,
  step(bus, i, t) {
    const bar = Math.floor(i / 16) % 4;
    const s = i % 16;
    if (s % 4 === 0) kick(bus, t);
    if (s % 8 === 4) snare(bus, t);
    if (s % 2 === 1) hat(bus, t);
    if (s % 2 === 0) {
      const root = roots[bar] + (s % 8 === 6 ? 12 : 0);
      note(bus, 'sawtooth', midi(root), t, 0.2, 0.09, { cutoff: 700 });
    }
    if (s === 0) {
      const len = (60 / 100 / 4) * 16;
      triads[bar].forEach((n, k) =>
        note(bus, 'sawtooth', midi(n), t, len, 0.03, { cutoff: 1400, attack: 0.5, detune: (k - 1) * 9 }),
      );
    }
    if (s % 2 === 0) {
      const chord = triads[bar];
      const arp = [chord[0] + 12, chord[1] + 12, chord[2] + 12, chord[1] + 24][(s / 2) % 4];
      note(bus, 'square', midi(arp), t, 0.18, 0.025, { cutoff: 2600 });
    }
  },
};

const lofi: Station = {
  id: 'colombo',
  name: 'Colombo Lo-Fi',
  freq: '88.7',
  bpm: 78,
  step(bus, i, t) {
    const bar = Math.floor(i / 16) % 4;
    const s = i % 16;
    // Swing the off-beat 8ths a touch late.
    const sw = s % 4 === 2 ? 0.03 : 0;
    if (s === 0 || s === 10) kick(bus, t, 0.4);
    if (s === 8) snare(bus, t, 0.1);
    if (s % 2 === 0) hat(bus, t + sw, 0.03);
    if (s === 0 || s === 6 || s === 10) {
      triads[bar].forEach((n, k) => {
        const f = midi(n + 12);
        note(bus, 'sine', f, t + k * 0.012, 1.2, 0.05);
        note(bus, 'triangle', f * 2, t + k * 0.012, 0.5, 0.012);
      });
    }
    if (s === 0 || s === 7) note(bus, 'sine', midi(roots[bar] + 12), t, 0.5, 0.12);
    // Vinyl crackle.
    if (Math.random() < 0.25) noiseHit(bus, t + Math.random() * 0.1, 0.01, 0.02, 'highpass', 3000);
  },
};

const pentatonic = [57, 60, 62, 64, 67, 69, 72, 74, 76, 79];
const ambient: Station = {
  id: 'deepstack',
  name: 'Deep Stack Radio',
  freq: '96.1',
  bpm: 60,
  step(bus, i, t) {
    const s = i % 32;
    if (s === 0) {
      for (let k = 0; k < 3; k++) {
        note(bus, 'sine', midi(pick(pentatonic) - 12), t, 9, 0.05, { attack: 3, detune: (k - 1) * 6 });
      }
      note(bus, 'triangle', midi(33), t, 9, 0.06, { attack: 2, cutoff: 400 });
    }
    if (Math.random() < 0.09) {
      const f = midi(pick(pentatonic) + 12);
      note(bus, 'sine', f, t, 3.2, 0.04);
      note(bus, 'sine', f * 2.01, t, 1.4, 0.012);
    }
  },
};

export const stations = [synthwave, lofi, ambient] as const;

// ---- engine -----------------------------------------------------------------

export type RadioState = { playing: boolean; index: number; volume: number };

const KEY = 'nuwan.radio';
let state: RadioState = (() => {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<RadioState>;
    return {
      playing: false,
      index: Math.min(Math.max(saved.index ?? 0, 0), stations.length - 1),
      volume: Math.min(Math.max(saved.volume ?? 0.5, 0), 1),
    };
  } catch {
    return { playing: false, index: 0, volume: 0.5 };
  }
})();
const listeners = new Set<() => void>();

let ctx: AudioContext | null = null;
let master: GainNode;
let noise: AudioBuffer;
let bus: Bus | null = null;
let stationBus: GainNode | null = null;
let timer: number | undefined;
let nextTime = 0;
let stepIndex = 0;

const set = (patch: Partial<RadioState>) => {
  state = { ...state, ...patch };
  try {
    localStorage.setItem(KEY, JSON.stringify({ index: state.index, volume: state.volume }));
  } catch {
    // storage blocked: settings last until reload
  }
  listeners.forEach((l) => l());
};

function init() {
  if (ctx) return ctx;
  ctx = new AudioContext();
  master = ctx.createGain();
  master.gain.value = state.volume * 0.5;
  const comp = ctx.createDynamicsCompressor();
  master.connect(comp).connect(ctx.destination);
  noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return ctx;
}

function stopStation() {
  window.clearInterval(timer);
  if (stationBus && ctx) {
    const old = stationBus;
    old.gain.cancelScheduledValues(ctx.currentTime);
    old.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
    window.setTimeout(() => old.disconnect(), 600);
  }
  stationBus = null;
  bus = null;
}

function startStation() {
  const a = init();
  void a.resume();
  stopStation();
  stationBus = a.createGain();
  stationBus.connect(master);
  bus = { ctx: a, out: stationBus, noise };
  const st = stations[state.index];
  stepIndex = 0;
  nextTime = a.currentTime + 0.1;
  const stepDur = 60 / st.bpm / 4;
  timer = window.setInterval(() => {
    if (!bus) return;
    while (nextTime < a.currentTime + 0.2) {
      st.step(bus, stepIndex++, nextTime);
      nextTime += stepDur;
    }
  }, 40);
}

export const radio = {
  stations,
  get state() {
    return state;
  },
  subscribe(fn: () => void) {
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  },
  play(index = state.index) {
    set({ playing: true, index });
    startStation();
    track('radio-play', { station: stations[index].id });
  },
  stop() {
    stopStation();
    set({ playing: false });
  },
  toggle() {
    if (state.playing) radio.stop();
    else radio.play();
  },
  step(by: 1 | -1) {
    const index = (state.index + by + stations.length) % stations.length;
    if (state.playing) radio.play(index);
    else set({ index });
  },
  setVolume(v: number) {
    set({ volume: v });
    if (ctx) master.gain.setTargetAtTime(v * 0.5, ctx.currentTime, 0.03);
  },
};

// Silence the radio while the tab is in the background.
document.addEventListener('visibilitychange', () => {
  if (!ctx || !state.playing) return;
  if (document.hidden) void ctx.suspend();
  else void ctx.resume();
});
