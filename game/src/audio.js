// audio.js — every sound tonight is synthesised with WebAudio, so
// the game needs no audio files: the brass bell, the warm chime of a
// letter come home, and the cold sting of one that has not.

let ctx = null;

export function ensureAudio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, dur, gainPeak, type = 'sine') {
  if (!ctx) return;
  const t0 = ctx.currentTime + start;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(gainPeak, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

// The desk bell: a bright brass strike with a long tail. Holding the
// ring (press and hold) stretches the tail — that is the whole puzzle.
export function ringBell(holdSec) {
  if (!ensureAudio()) return;
  const tail = 0.7 + Math.min(2.2, holdSec * 2.4);
  tone(1568, 0, tail, 0.16);
  tone(2093, 0, tail * 0.7, 0.07);
  tone(2637, 0.01, tail * 0.45, 0.04);
}

export function chimeHome() {
  if (!ensureAudio()) return;
  tone(880, 0, 0.5, 0.08);
  tone(1174, 0.09, 0.7, 0.08);
  tone(1568, 0.18, 0.9, 0.05);
}

export function stingCold() {
  if (!ensureAudio()) return;
  tone(392, 0, 0.8, 0.07, 'triangle');
  tone(370, 0.05, 1.0, 0.07, 'triangle');
}

export function thockPaper() {
  if (!ensureAudio()) return;
  tone(220, 0, 0.12, 0.05, 'triangle');
}
