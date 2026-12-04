// Tiny WebAudio synth: no audio files, just shaped oscillators for UI and finds.

let ctx = null;
let muted = false;

export function ensureAudio() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function toggleMute() { muted = !muted; return muted; }

function blip(freq, dur, type = 'sine', gain = 0.05, slide = 0) {
  if (muted || !ensureAudio()) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator(); const g = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ctx.destination); osc.start(t); osc.stop(t + dur);
}

export function playScan() { blip(520, 0.35, 'sine', 0.045, 660); }
export function playDiscovery() { blip(660, 0.16, 'triangle', 0.06); setTimeout(() => blip(880, 0.22, 'triangle', 0.06), 110); }
export function playBeacon() { blip(440, 0.2, 'square', 0.04); setTimeout(() => blip(660, 0.2, 'square', 0.04), 140); setTimeout(() => blip(990, 0.34, 'square', 0.045), 280); }
export function playDock() { blip(330, 0.18, 'sine', 0.05, -60); }
export function playError() { blip(160, 0.16, 'sawtooth', 0.04, -40); }
export function playCoin() { blip(990, 0.1, 'triangle', 0.05, 220); }
