// shots.js — the four staged frames behind ?shot=cover|memory|bell|dawn.
// Each one freezes the real game in a true state it can actually reach
// in play, across its three painted places — the cover mid-delivery in
// the hall, the memory frame at the graveyard gate where Ibu Wulan
// waits, the bell frame mid-rhythm with Pak Gembus at the desk, and
// the dawn frame on the front porch with the whole cast gathered —
// so the screenshots are renders of the game itself, never compositions.

import { PHASE } from './state.js';
import { LINES, memoryLine, callbackLine, guestLine } from './dialogue.js';
import { letterById } from './letters.js';

function freeze(state, t) {
  state.timeFrozen = true;
  state.timeSec = t;
}

function setObjective(text) {
  document.getElementById('objective').textContent = text;
}

// Shot 1 — HOOK, the hall: Miko mid-delivery at cubby 2, the letter
// in his hand, Pak Sidik pointing as he lays down the office's rule.
function stageCover({ state, cast, panel, engine }) {
  freeze(state, 3.2);
  state.scene = 'hall';
  state.phase = PHASE.SORTING;
  state.tray = ['rukmini', 'twins', 'fogged'];
  state.delivered = { tarmizi: 1 };
  state.sortedCount = 1;
  state.heldId = 'sari';
  state.hoverHotspot = 'cubby-2';
  cast.miko.x = 672;
  cast.miko.targetX = 672;
  cast.sidikPoseOverride = 'point';
  cast.sidikXOverride = 835;
  panel.show(LINES.introRule);
  // Shot staging only, as in the bell frame: dock the dialogue box to
  // the left so Miko, the letter in his hand and Pak Sidik's pointing
  // arm stay fully in frame — the line itself is the game's own.
  const dlg = document.getElementById('dialogue');
  if (dlg) {
    dlg.style.width = '520px';
    dlg.style.left = '24px';
    dlg.style.transform = 'none';
  }
  engine.refreshHud();
  setObjective('Objective: Sort tonight\u2019s six letters before dawn — read the stamp, match the cubby.');
}

// Shot 2 — MEMORY, the graveyard gate: Ibu Wulan waits where she has
// always waited, the Ferryman keeps the river steps, and Miko comes
// down the path carrying the letter he must take back — while Pak
// Sidik's memory speaks the exact sentence it always speaks.
function stageMemory({ state, cast, panel, engine }) {
  freeze(state, 6.4);
  state.scene = 'graveyard';
  state.phase = PHASE.CONSEQUENCE;
  state.firstAction = 'delivered_wrong';
  state.wrongLetter = { letterId: 'tarmizi', cubbyId: 3 };
  state.delivered = { tarmizi: 3 };
  state.tray = ['sari', 'rukmini', 'twins', 'fogged'];
  cast.wulan.visible = true;
  cast.miko.x = 560;
  cast.miko.targetX = 560;
  cast.miko.walking = true;
  panel.show(memoryLine(state));
  engine.refreshHud();
  setObjective('Objective: Ibu Wulan waits at the gate. Step back inside and take her letter back from cubby 3.');
}

// Shot 3 — TACTILE, the hall: Pak Gembus at the desk as the bell's
// rings still hang in the air, the rhythm chips lit, and the fogged
// letter in Miko's hand under the lantern he has chosen.
function stageBell({ state, cast, panel, engine }) {
  freeze(state, 9.1);
  state.scene = 'hall';
  state.phase = 'bell';
  state.delivered = { tarmizi: 1, sari: 2, rukmini: 4, twins: 11 };
  state.twinCubbies = [5, 11];
  state.twinSecondCopy = true;
  state.sortedCount = 4;
  state.heldId = 'fogged';
  state.keptFogged = false;
  state.firstAction = 'kept_letter';
  state.fogSeen = true;
  state.rhythmKnown = true;
  state.bellRings = ['short'];
  state.selectedItem = 'lantern';
  cast.gembus.visible = true;
  cast.gembus.x = 726;
  cast.miko.x = 560;
  cast.miko.targetX = 560;
  engine.setRing(1.0);
  panel.show(LINES.gembusTeach);
  // Shot staging only: dock the dialogue box to the left so the bell,
  // its ringing arcs and the rhythm plaque stay fully in frame on the
  // right — the line itself is word for word the game's own.
  const dlg = document.getElementById('dialogue');
  if (dlg) {
    dlg.style.width = '520px';
    dlg.style.left = '24px';
    dlg.style.transform = 'none';
  }
  engine.refreshHud();
  setObjective('Objective: Ring the brass bell — short, long, short — to learn the fogged letter\u2019s name.');
}

// Shot 4 — PAYOFF, the front porch at dawn: the whole cast gathered
// in the morning — the twins receiving their letters, Rara by Pak
// Gembus's loaded cart, and Pak Sidik saying the shift's last words.
function stageDawn({ state, cast, panel, engine }) {
  freeze(state, 12.8);
  state.scene = 'porch';
  state.phase = PHASE.DONE;
  state.dawn = 1;
  state.delivered = { tarmizi: 1, sari: 2, rukmini: 4, twins: 11, fogged: 3, sidik: 6 };
  state.twinCubbies = [5, 11];
  state.sortedCount = 6;
  state.firstAction = 'delivered_wrong';
  state.fixed = true;
  state.rhythmSolved = true;
  state.stamped = true;
  cast.twins.visible = true;
  cast.gembus.visible = true;
  cast.rara.visible = true;
  cast.miko.x = 520;
  cast.miko.targetX = 520;
  panel.show(callbackLine(state));
  engine.refreshHud();
  setObjective('Objective complete: Six letters home. The office sleeps until the next night shift.');
}

// DEV EXPERIMENT (not one of the four entry shots) — the pin moment
// in the hall: the wrong letter jammed visibly in cubby 3, Pak Sidik
// frozen in his pin pose in that cubby's column, pointing at it.
function stagePin({ state, cast, panel, engine }) {
  freeze(state, 7.7);
  state.scene = 'hall';
  state.phase = PHASE.CONSEQUENCE;
  state.firstAction = 'delivered_wrong';
  state.wrongLetter = { letterId: 'tarmizi', cubbyId: 3 };
  state.delivered = { sari: 2, tarmizi: 3 };
  state.sortedCount = 1;
  state.tray = ['rukmini', 'twins', 'fogged'];
  cast.miko.x = 600;
  cast.miko.targetX = 600;
  cast.sidikPoseOverride = 'pin';
  cast.sidikXOverride = 957;
  panel.show(memoryLine(state));
  const dlg = document.getElementById('dialogue');
  if (dlg) {
    dlg.style.width = '520px';
    dlg.style.left = '24px';
    dlg.style.transform = 'none';
  }
  engine.refreshHud();
  setObjective('Objective: A letter waits in the wrong cubby. Take it back and set it right.');
}

// DEV EXPERIMENT pair — the same letter reaching its rightful hands:
// Miko at the graveyard gate with Tarmizi's letter held out, Ibu
// Wulan reaching for it.
function stageGate({ state, cast, panel, engine }) {
  freeze(state, 8.9);
  state.scene = 'graveyard';
  state.phase = PHASE.REDEMPTION;
  state.firstAction = 'delivered_wrong';
  state.wrongLetter = null;
  state.heldId = 'tarmizi';
  state.delivered = { sari: 2 };
  state.sortedCount = 1;
  state.tray = ['rukmini', 'twins', 'fogged'];
  cast.wulan.visible = true;
  cast.miko.x = 620;
  cast.miko.targetX = 620;
  cast.miko.walking = true;
  panel.show(guestLine(letterById('tarmizi')));
  const dlg = document.getElementById('dialogue');
  if (dlg) {
    dlg.style.width = '520px';
    dlg.style.left = '24px';
    dlg.style.transform = 'none';
  }
  engine.refreshHud();
  setObjective('Objective: Bring Ibu Wulan her letter — the one that waited in the wrong cubby.');
}

export const SHOTS = {
  cover: stageCover,
  memory: stageMemory,
  bell: stageBell,
  dawn: stageDawn,
  pin: stagePin,
  gate: stageGate,
};

export function stageShot(name, ctx) {
  const stage = SHOTS[name];
  if (stage) stage(ctx);
}
