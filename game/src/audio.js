// Tiny WebAudio synth: every sound is generated, no audio files, no network.
let ctx = null;
export let muted = false;
export function toggleMute() { muted = !muted; return muted; }
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, t0, dur, type = 'sine', gain = 0.12, slide = 0) {
  const a = ac(); if (!a || muted) return;
  const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + t0;
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.05);
}
export const sfx = {
  found(streak = 0) { const b = 620 + Math.min(streak, 6) * 60; tone(b, 0, 0.16, 'sine', 0.14); tone(b * 1.5, 0.07, 0.22, 'sine', 0.12); },
  wrong() { tone(160, 0, 0.22, 'sawtooth', 0.06, -70); },
  hint() { tone(980, 0, 0.14, 'triangle', 0.1); tone(1318, 0.1, 0.2, 'triangle', 0.1); },
  click() { tone(440, 0, 0.06, 'triangle', 0.06); },
  complete() { [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.11, 0.32, 'triangle', 0.13)); },
  fail() { [392, 330, 262].forEach((f, i) => tone(f, i * 0.14, 0.3, 'triangle', 0.1)); },
};
