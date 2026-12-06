// memory.js — Pak Sidik's memory, the state machine the whole game
// turns on. It is kept apart from anything that draws or speaks:
// this file only decides what Sidik remembers, which pose that means,
// and when the consequence of a wrong delivery comes due.

import { PHASE } from './state.js';
import { cubbyRect } from './cubbies.js';

function cubbyCentreX(cubbyId) {
  const r = cubbyRect({ id: cubbyId });
  return r.x + r.w / 2;
}

export const POSE = { IDLE: 'idle', PIN: 'pin', POINT: 'point' };

// A letter went to the wrong cubby. Nothing happens at once — the
// office lets the mistake sit for two more clicks, the way real
// dread arrives late. Sidik notes the first wrong thing Miko did
// tonight and never revises that note.
export function noteWrongDelivery(state, letter, cubbyId) {
  state.wrongLetter = { letterId: letter.id, cubbyId };
  state.wrongClicksLeft = 2;
  state.justPlaced = true; // the placing click itself never counts down
  if (!state.firstAction) state.firstAction = 'delivered_wrong';
}

// Every hotspot click after a wrong delivery counts the dread down.
// When it reaches zero the consequence is due and the caller stages it.
export function tickConsequence(state) {
  if (!state.wrongLetter || state.phase === PHASE.CONSEQUENCE) return false;
  if (state.justPlaced) {
    state.justPlaced = false;
    return false;
  }
  if (state.wrongClicksLeft > 0) state.wrongClicksLeft -= 1;
  return state.wrongClicksLeft <= 0;
}

// The fogged letter was put away instead of guessed at. Sidik
// approves of clerks who can wait, and says so at the end.
export function noteKeptLetter(state) {
  if (!state.firstAction) state.firstAction = 'kept_letter';
  state.keptFogged = true;
}

// Miko took the wrong letter back. The mistake stays in the memory —
// that is the point of it — but the letter is free to travel again.
export function noteLetterTakenBack(state) {
  // Remember WHICH letter is being redeemed: wrongLetter itself is
  // cleared, but the delivery that fixes it must still count as one.
  state.redeemingLetterId = state.wrongLetter ? state.wrongLetter.letterId : null;
  state.wrongLetter = null;
  state.phase = PHASE.REDEMPTION;
}

// The letter reached its true cubby after having been wrong. The
// redemption is recorded; the ending's callback depends on it.
export function noteRedemption(state) {
  state.fixed = true;
  state.wrongLetter = null;
}

// Which painting of Sidik the scene must show, and where he stands.
// The pin pose persists beside the wrong cubby until the letter is
// taken back — the memory is visible, not just spoken.
export function sidikPose(state) {
  if (state.phase === PHASE.CONSEQUENCE && state.wrongLetter) return POSE.PIN;
  if (state.phase === PHASE.REDEMPTION) return POSE.POINT;
  return POSE.IDLE;
}

export function sidikStandX(state) {
  if (state.phase === PHASE.CONSEQUENCE && state.wrongLetter) {
    return cubbyCentreX(state.wrongLetter.cubbyId) + 96;
  }
  if (state.phase === PHASE.REDEMPTION && state.lastHintCubby) {
    return cubbyCentreX(state.lastHintCubby) + 210;
  }
  return 1115; // his corner behind the sorting desk
}
