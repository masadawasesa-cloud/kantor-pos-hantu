// state.js — the one place tonight's shift keeps its facts.
// Every other module reads and writes the shift through here, so the
// story can never disagree with itself: what is held, what is sorted,
// what Pak Sidik remembers, and how close the dawn is.

export const PHASE = {
  INTRO: 'intro',
  SORTING: 'sorting',
  CONSEQUENCE: 'consequence',
  REDEMPTION: 'redemption',
  BELL: 'bell',
  FINALE: 'finale',
  DONE: 'done',
};

export function createState() {
  return {
    phase: PHASE.INTRO,
    scene: 'hall', // 'hall' | 'graveyard' | 'porch' — where Miko stands
    timeSec: 0,
    // Letters: queue of ids still in the tray, the one in Miko's hand,
    // and the cubby each delivered letter ended up in.
    tray: [],
    heldId: null,
    keptFogged: false,
    delivered: {}, // letterId -> cubbyId
    sortedCount: 0,
    // The fogged letter's secret, revealed in two steps.
    fogSeen: false, // lantern light has thinned the fog
    rhythmKnown: false, // Gembus has sung the bell rhythm
    rhythmSolved: false, // the player rang short-long-short
    stamped: false, // the brass stamp has sealed the fogged letter
    // Pak Sidik's memory (memory.js runs the machine; this is its data).
    firstAction: null, // null | 'delivered_wrong' | 'kept_letter' | 'delivered_all_right'
    wrongLetter: null, // { letterId, cubbyId } | null
    wrongClicksLeft: 0, // the consequence lands two clicks later
    fixed: false,
    twinSecondCopy: false, // the twins' letter still owes its brother a copy
    twinCubbies: [], // the cubbies already holding a twin copy
    // Presentation facts the HUD and the dawn read.
    selectedItem: null, // 'lantern' | 'stamp' | null
    hoverHotspot: null, // hotspot id under the cursor
    dawn: 0, // 0 night .. 1 full dawn, eased in the finale
    bellRings: [], // durations of the player's rings, in seconds
    ended: false,
  };
}

export function sortedTotal(state) {
  return state.sortedCount;
}

export function allSorted(state) {
  return state.sortedCount >= 6;
}
