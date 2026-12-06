// bell.js — the bell-rhythm puzzle, hotspot number two: the brass
// bell on the sorting desk. The fogged letter's address is not
// written, it is rung — short, long, short. The player rings by
// pressing and holding: a tap is short, a held press is long, and
// the window between them is wide on purpose. The bell is patient.

import { ringBell } from './audio.js';

export const BELL_SPOT = { x: 876, y: 520, w: 108, h: 118 };
export const RHYTHM = ['short', 'long', 'short'];
const SHORT_MAX = 0.38; // a press released before this is a tap
const LONG_MIN = 0.62; // a press held past this is a long ring

export function classifyRing(holdSec) {
  if (holdSec < SHORT_MAX) return 'short';
  if (holdSec > LONG_MIN) return 'long';
  return 'short'; // the forgiving middle still counts as a tap
}

// Feed one finished ring into the pattern. Returns 'progress',
// 'solved', or 'failed' (a wrong note resets the pattern at once,
// so a failed attempt is three seconds, never a soft-lock).
export function feedRing(state, holdSec) {
  ringBell(holdSec);
  const note = classifyRing(holdSec);
  const expected = RHYTHM[state.bellRings.length];
  if (note !== expected) {
    state.bellRings = [];
    return 'failed';
  }
  state.bellRings = [...state.bellRings, note];
  if (state.bellRings.length === RHYTHM.length) {
    state.rhythmSolved = true;
    state.bellRings = [];
    return 'solved';
  }
  return 'progress';
}

// Play the teaching rhythm for a clerk who has not heard it yet:
// Gembus's three rings, with the gaps a player can copy.
export function playTeachingRhythm(onRing) {
  const plan = [
    { at: 0, hold: 0.22 },
    { at: 650, hold: 1.05 },
    { at: 2300, hold: 0.22 },
  ];
  for (const step of plan) {
    setTimeout(() => {
      ringBell(step.hold);
      if (onRing) onRing(step.hold);
    }, step.at);
  }
}

export function bellStandX() {
  return BELL_SPOT.x - 150;
}
