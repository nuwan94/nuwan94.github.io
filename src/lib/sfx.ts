// Menu sound effects, synthesised with Web Audio so there are no files to load.
// On by default (browsers keep audio silent until the first click, which the
// loading screen asks for); a visitor who turns it off stays off.

export type Sound =
  'tick' | 'select' | 'whoosh' | 'confirm' | 'off' | 'alert' | 'buzz' | 'luau' | 'ring' | 'mission' | 'pop';

// Overall loudness of every effect (1 = the original, quieter mix).
const LOUDNESS = 2;

const KEY = 'nuwan.sfx';
let enabled = (() => {
  try {
    return localStorage.getItem(KEY) !== 'off';
  } catch {
    return true;
  }
})();
const listeners = new Set<() => void>();
let ctx: AudioContext | null = null;

function audio() {
  ctx ??= new AudioContext();
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

// One oscillator note with a fast attack and exponential decay.
function tone(type: OscillatorType, from: number, to: number, dur: number, gain: number, delay = 0) {
  const a = audio();
  const t = a.currentTime + delay;
  const osc = a.createOscillator();
  const g = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, t);
  osc.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain * LOUDNESS, t + 0.005);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(a.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

// Filtered noise swept upwards: an airy "whoosh".
function whoosh(dur: number, gain: number) {
  const a = audio();
  const t = a.currentTime;
  const buf = a.createBuffer(1, Math.ceil(a.sampleRate * dur), a.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const src = a.createBufferSource();
  src.buffer = buf;
  const band = a.createBiquadFilter();
  band.type = 'bandpass';
  band.Q.value = 1.4;
  band.frequency.setValueAtTime(380, t);
  band.frequency.exponentialRampToValueAtTime(2600, t + dur);
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain * LOUDNESS, t + dur * 0.35);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(band).connect(g).connect(a.destination);
  src.start(t);
}

const sounds: Record<Sound, () => void> = {
  tick: () => tone('triangle', 2100, 1700, 0.035, 0.035),
  select: () => {
    tone('triangle', 620, 640, 0.07, 0.07);
    tone('triangle', 930, 960, 0.09, 0.06, 0.05);
  },
  whoosh: () => whoosh(0.24, 0.16),
  confirm: () => [523, 659, 784, 1047].forEach((f, i) => tone('triangle', f, f * 1.01, 0.16, 0.06, i * 0.06)),
  off: () => {
    tone('triangle', 784, 760, 0.08, 0.06);
    tone('triangle', 523, 500, 0.12, 0.05, 0.07);
  },
  // Insistent two-tone alarm (the gilfoyle cheat).
  alert: () =>
    [0, 0.18, 0.36, 0.54].forEach((d, i) => tone('square', i % 2 ? 660 : 880, i % 2 ? 650 : 870, 0.16, 0.05, d)),
  // Low game-show "wrong answer" buzzer (the hotdog cheat).
  buzz: () => {
    tone('sawtooth', 150, 120, 0.45, 0.08);
    tone('square', 110, 90, 0.45, 0.04);
  },
  // Rising fanfare for "Mission passed".
  mission: () => {
    [392, 523, 659, 784].forEach((f, i) => tone('square', f, f, 0.12, 0.035, i * 0.1));
    [1047, 1319].forEach((f) => tone('triangle', f, f * 0.99, 0.9, 0.05, 0.42));
  },
  // Cork / bottle-cap pop (tres comas).
  pop: () => {
    tone('sine', 260, 1100, 0.07, 0.12);
    whoosh(0.18, 0.1);
  },
  // Phone trill: two quick bursts of alternating tones (the chickmagnet cheat).
  ring: () =>
    [0, 0.05, 0.1, 0.15, 0.32, 0.37, 0.42, 0.47].forEach((d, i) =>
      tone('sine', i % 2 ? 1180 : 1420, i % 2 ? 1180 : 1420, 0.05, 0.05, d),
    ),
  // Plucky ukulele-ish strum up a major chord (the bachmanity cheat).
  luau: () =>
    [392, 523, 659, 784, 659, 784].forEach((f, i) =>
      tone('triangle', f, f * 0.995, 0.22, 0.055, i * 0.09 + (i > 3 ? 0.12 : 0)),
    ),
};

export const sfx = {
  get enabled() {
    return enabled;
  },
  play(name: Sound) {
    if (!enabled) return;
    // Audio can't start before the visitor's first click or key press.
    if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
    try {
      sounds[name]();
    } catch {
      // Audio can fail (no output device, blocked context); sound is optional.
    }
  },
  setEnabled(on: boolean) {
    if (on === enabled) return;
    if (!on) sfx.play('off');
    enabled = on;
    try {
      localStorage.setItem(KEY, on ? 'on' : 'off');
    } catch {
      // private mode: keep it for this visit only
    }
    if (on) sfx.play('confirm');
    listeners.forEach((l) => l());
  },
  subscribe(fn: () => void) {
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  },
};
