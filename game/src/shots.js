// shots.js — the four staged frames behind ?shot=cover|memory|bell|dawn.
// Each one freezes the real game in a true state it can actually reach
// in play — the cover at the night's opening, the memory frame at the
// moment Pak Sidik pins a misdelivered letter, the bell frame mid-
// rhythm, and the dawn frame at the shift's end — so the screenshots
// are renders of the game itself, never compositions.

import { PHASE } from './state.js';
import { LINES, memoryLine, callbackLine } from './dialogue.js';

function freeze(state, t) {
  state.timeFrozen = true;
  state.timeSec = t;
}

function setObjective(text) {
  document.getElementById('objective').textContent = text;
}

function stageCover({ state, cast, panel, engine }) {
  freeze(state, 3.2);
  state.phase = PHASE.SORTING;
  state.tray = ['sari', 'rukmini', 'twins', 'fogged'];
  state.delivered = { tarmizi: 1 };
  state.sortedCount = 1;
  state.hoverHotspot = 'cubby-2';
  cast.miko.x = 252;
  cast.miko.targetX = 252;
  panel.show(LINES.introRule);
  engine.refreshHud();
  setObjective('Objective: Sort tonight\u2019s six letters before dawn — read the stamp, match the cubby.');
}

function stageMemory({ state, cast, panel, engine }) {
  freeze(state, 6.4);
  state.phase = PHASE.CONSEQUENCE;
  state.firstAction = 'delivered_wrong';
  state.wrongLetter = { letterId: 'tarmizi', cubbyId: 3 };
  state.delivered = { tarmizi: 3 };
  state.tray = ['sari', 'rukmini', 'twins', 'fogged'];
  cast.wulan.visible = true;
  cast.miko.x = 452;
  cast.miko.targetX = 452;
  panel.show(memoryLine(state));
  engine.refreshHud();
  setObjective('Objective: Take the letter back from cubby 3 — Pak Sidik is pinning it there so you remember.');
}

function stageBell({ state, cast, panel, engine }) {
  freeze(state, 9.1);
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
  cast.miko.x = 706;
  cast.miko.targetX = 706;
  engine.setRing(0.85);
  panel.show(LINES.gembusTeach);
  engine.refreshHud();
  setObjective('Objective: Ring the brass bell — short, long, short — to learn the fogged letter\u2019s name.');
}

function stageDawn({ state, cast, panel, engine }) {
  freeze(state, 12.8);
  state.phase = PHASE.DONE;
  state.dawn = 1;
  state.delivered = { tarmizi: 1, sari: 2, rukmini: 4, twins: 11, fogged: 3, sidik: 6 };
  state.twinCubbies = [5, 11];
  state.sortedCount = 6;
  state.firstAction = 'delivered_wrong';
  state.fixed = true;
  state.rhythmSolved = true;
  state.stamped = true;
  cast.miko.x = 566;
  cast.miko.targetX = 566;
  panel.show(callbackLine(state));
  engine.refreshHud();
  setObjective('Objective complete: Six letters home. The office sleeps until the next night shift.');
}

export const SHOTS = {
  cover: stageCover,
  memory: stageMemory,
  bell: stageBell,
  dawn: stageDawn,
};

export function stageShot(name, ctx) {
  const stage = SHOTS[name];
  if (stage) stage(ctx);
}
