// engine.js — the conductor: input, walking, the cursor that says
// what answers back, and the order of tonight's events. It owns the
// three hotspots (the cubby wall, the sorting desk, the graveyard
// window), routes every click through Miko's feet first — a click
// walks AND uses in one motion — and counts the dread down after a
// wrong delivery, two clicks behind the mistake.

import { PHASE } from './state.js';
import { LETTERS, TRAY_ORDER, letterById, visibleAddress } from './letters.js';
import { cubbyAt, cubbyById, cubbyStandX, isHomeCubby } from './cubbies.js';
import { BELL_SPOT, bellStandX, feedRing, playTeachingRhythm } from './bell.js';
import { WINDOW_SPOT, TRAY_SPOT, DOOR_SPOT, BACK_SPOT } from './scene.js';
import { noteWrongDelivery, tickConsequence, noteKeptLetter, noteLetterTakenBack, noteRedemption, sidikPose, sidikStandX } from './memory.js';
import { LINES, memoryLine, hintLine, guestLine, callbackLine } from './dialogue.js';
import { chimeHome, stingCold, thockPaper, ensureAudio } from './audio.js';

function inRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export function objectiveFor(state) {
  if (state.phase === PHASE.DONE) return 'The shift is done. Every letter is home.';
  if (state.scene === 'graveyard' && state.phase === PHASE.CONSEQUENCE) return 'Objective: Ibu Wulan waits at the gate. Step back inside and take her letter back.';
  if (state.scene === 'graveyard') return 'Objective: The graveyard beyond the window. Step back inside when you are ready.';
  if (state.phase === PHASE.FINALE) return 'Objective: Open cubby 6 — the NOT YET drawer.';
  if (state.phase === PHASE.CONSEQUENCE) return 'Objective: Take the letter back from the wrong cubby.';
  if (state.phase === PHASE.REDEMPTION) return 'Objective: Deliver the letter to the cubby Pak Sidik showed you.';
  if (state.heldId === 'fogged' && state.rhythmSolved && !state.stamped) return 'Objective: Stamp Sari\u2019s letter, then deliver it to cubby 3.';
  if (state.heldId === 'fogged' && state.rhythmSolved) return 'Objective: Deliver Sari\u2019s letter to cubby 3.';
  if (state.keptFogged) return 'Objective: Ring the desk bell — short, long, short — to learn the fogged letter\u2019s name.';
  if (state.heldId === 'fogged' && state.fogSeen) return 'Objective: Ask Pak Gembus about the rhythm, then ring the bell.';
  if (state.heldId === 'fogged') return 'Objective: The address is fogged. Keep the letter safe, or guess a cubby.';
  if (state.heldId) {
    const letter = letterById(state.heldId);
    return `Objective: Deliver ${letter.from}\u2019s letter — match its stamp to a cubby.`;
  }
  if (state.tray.length > 0) return 'Objective: Take the next letter from the tray on the desk.';
  return 'Objective: Sort tonight\u2019s letters before dawn.';
}

export function createEngine({ state, cast, panel, inventory, hooks }) {
  const heldCard = document.getElementById('held-card');
  const objectiveEl = document.getElementById('objective');
  const sortedEl = document.getElementById('sorted-count');
  const shiftEl = document.getElementById('shift-label');
  const cursorEl = document.getElementById('cursor-label');
  const bannerEl = document.getElementById('end-banner');
  let ringAnim = 0;
  let bellPressAt = null;

  function refreshHud() {
    objectiveEl.textContent = objectiveFor(state);
    sortedEl.textContent = String(state.phase === PHASE.DONE ? 6 : state.sortedCount);
    shiftEl.textContent = state.dawn > 0.4 ? 'DAWN — the shift is done' : 'NIGHT SHIFT — before dawn';
    const letter = state.heldId ? letterById(state.heldId) : null;
    if (letter) {
      heldCard.classList.remove('hidden');
      document.getElementById('held-from').textContent = `LETTER FROM ${letter.from.toUpperCase()}`;
      document.getElementById('held-addr').textContent = visibleAddress(state, letter);
      document.getElementById('held-line').textContent = `\u201C${letter.line}\u201D`;
      document.getElementById('held-stamp').textContent = state.stamped && letter.fogged ? 'SEALED WITH THE BRASS STAMP' : '';
    } else {
      heldCard.classList.add('hidden');
    }
    inventory.render(state);
    bannerEl.classList.toggle('hidden', state.phase !== PHASE.DONE);
  }

  // After any hotspot use, a pending wrong delivery counts down.
  function afterAction() {
    if (tickConsequence(state)) stageConsequence();
    refreshHud();
  }

  function stageConsequence() {
    state.phase = PHASE.CONSEQUENCE;
    const letter = letterById(state.wrongLetter.letterId);
    stingCold();
    if (letter.wrongGuest === 'wulan') {
      // Ibu Wulan does not come inside. She waits where she has
      // always waited — at the graveyard gate — and Miko must go
      // out to her before the letter can be taken back.
      cast.wulan.visible = true;
      state.scene = 'graveyard';
      cast.miko.x = 560;
      cast.miko.targetX = 560;
    }
    if (letter.wrongGuest === 'rara') cast.rara.visible = true;
    panel.show([guestLine(letter), memoryLine(state), LINES.redemptionOffer]);
    refreshHud();
  }

  function pickupNext() {
    if (state.heldId || state.tray.length === 0) return;
    const id = state.tray.shift();
    state.heldId = id;
    thockPaper();
    const letter = letterById(id);
    if (letter.fogged && !state.rhythmSolved) {
      panel.showWithChoices(
        [{ speaker: 'LETTER', text: `${letter.line} — but the address is fogged over. No name can be read.` }, LINES.guessPrompt],
        [
          { label: 'Keep it safe', run: keepFogged },
          { label: 'Guess a cubby', run: () => panel.show({ speaker: 'MIKO', text: 'Then I choose with my eyes open. Click a cubby, and let the office judge.' }) },
        ],
      );
    } else {
      panel.show({ speaker: 'LETTER', text: letter.line });
    }
    refreshHud();
  }

  function keepFogged() {
    state.heldId = null;
    noteKeptLetter(state);
    panel.show(LINES.keptSafe, () => gembusArrives());
    refreshHud();
  }

  function gembusArrives() {
    if (state.rhythmKnown) return;
    cast.gembus.visible = true;
    state.rhythmKnown = true;
    panel.show([LINES.gembusArrives, LINES.gembusTeach], () => {
      playTeachingRhythm(() => { ringAnim = 1; });
    });
    refreshHud();
  }

  function deliverTo(cubby) {
    const letter = letterById(state.heldId);
    if (!letter) {
      // Empty hands: a wrong letter can be taken back from its cubby.
      if (state.wrongLetter && state.wrongLetter.cubbyId === cubby.id) return takeBack(cubby);
      if (cubby.locked && state.phase === PHASE.FINALE) return openFinale();
      if (cubby.locked) { panel.show(LINES.lockedCubby); return afterAction(); }
      const resting = Object.entries(state.delivered).find(([, c]) => c === cubby.id);
      panel.show({ speaker: 'MIKO', text: resting ? 'That letter is resting there. It is home.' : 'An empty cubby. The tray on the desk has my next letter.' });
      return afterAction();
    }
    if (cubby.locked) { panel.show(LINES.lockedCubby); return afterAction(); }
    if (letter.fogged && state.rhythmSolved && !state.stamped) {
      panel.show({ speaker: 'SIDIK', text: 'Stamp it first, clerk. A letter whose name came back travels sealed, or it does not travel.' });
      return afterAction();
    }
    if (isHomeCubby(letter, cubby.id)) return deliverHome(letter, cubby);
    // The wrong cubby. The letter rests there — for now.
    state.delivered[letter.id] = cubby.id;
    state.heldId = null;
    noteWrongDelivery(state, letter, cubby.id);
    panel.show(LINES.placedQuiet);
    return afterAction();
  }

  function deliverHome(letter, cubby) {
    const wasWrong = state.redeemingLetterId === letter.id
      || (state.wrongLetter && state.wrongLetter.letterId === letter.id);
    if (wasWrong) state.redeemingLetterId = null;
    if (state.phase === PHASE.REDEMPTION) state.phase = PHASE.SORTING;
    if (letter.id === 'twins' && state.twinCubbies.includes(cubby.id)) {
      panel.show({ speaker: 'MIKO', text: 'One copy already rests here. Its brother waits in the other twin cubby.' });
      return afterAction();
    }
    if (letter.id === 'twins' && !state.twinSecondCopy) {
      state.delivered[letter.id] = cubby.id;
      state.twinCubbies.push(cubby.id);
      state.twinSecondCopy = true;
      state.heldId = null;
      state.tray.unshift('twins');
      panel.show(LINES.correctTwin);
      chimeHome();
      return afterAction();
    }
    if (letter.id === 'twins') state.twinCubbies.push(cubby.id);
    state.delivered[letter.id] = cubby.id;
    state.heldId = null;
    state.sortedCount += 1;
    if (wasWrong) noteRedemption(state);
    if (!state.firstAction && state.sortedCount === 5) state.firstAction = 'delivered_all_right';
    chimeHome();
    if (state.sortedCount >= 5) {
      state.phase = PHASE.FINALE;
      panel.show([LINES.correctOne, { speaker: 'SIDIK', text: 'Five letters home, clerk. One drawer remains — and it has waited longest of all.' }]);
    } else {
      panel.show(LINES.correctOne);
    }
    return afterAction();
  }

  function takeBack(cubby) {
    const letter = letterById(state.wrongLetter.letterId);
    delete state.delivered[letter.id];
    state.heldId = letter.id;
    state.lastHintCubby = letter.homeCubby;
    noteLetterTakenBack(state);
    cast.wulan.visible = false;
    cast.rara.visible = false;
    panel.show(hintLine(state, letter));
    thockPaper();
    refreshHud();
  }

  function openFinale() {
    state.phase = PHASE.DONE;
    state.ended = true;
    // Dawn is not a light in the hall — it is a place. The whole
    // cast gathers on the front porch to see the letters' people
    // receive them, and Sidik says his last words there.
    state.scene = 'porch';
    cast.twins.visible = true;
    cast.gembus.visible = true;
    cast.rara.visible = true;
    cast.miko.x = 520;
    cast.miko.targetX = 520;
    panel.show([LINES.finaleOpen, LINES.sidikLetter, callbackLine(state), { speaker: 'SIDIK', text: 'Take the shift key, Miko. The office is yours until the next dawn.' }]);
    chimeHome();
    refreshHud();
  }

  // Stepping between the painted places. Movement only — it never
  // counts toward the dread, the way walking never did.
  function goScene(name) {
    state.scene = name;
    if (name === 'graveyard') { cast.miko.x = 300; cast.miko.targetX = 300; }
    if (name === 'hall') { cast.miko.x = 330; cast.miko.targetX = 330; }
    refreshHud();
  }

  function useWindow() {
    const letter = state.heldId ? letterById(state.heldId) : null;
    if (state.selectedItem === 'lantern' && (letter?.fogged || state.keptFogged) && !state.fogSeen) {
      state.fogSeen = true;
      panel.show(LINES.lanternFog, () => { if (!state.rhythmKnown) gembusArrives(); });
    } else if (letter?.fogged && !state.fogSeen) {
      panel.show({ speaker: 'MIKO', text: 'Fog, and more fog. My mini lantern could thin it — select it in the satchel, then hold it here.' });
    } else {
      panel.show({ speaker: 'MIKO', text: 'The whole village sleeps under that moon. Only the dead are awake, and only we sort for them.' });
    }
    afterAction();
  }

  function useBellHold(holdSec) {
    ringAnim = 1;
    if (!state.rhythmKnown) {
      panel.show({ speaker: 'SIDIK', text: 'Not yet, clerk. The bell answers a question you have not asked.' });
      return afterAction();
    }
    if (state.rhythmSolved) {
      panel.show({ speaker: 'MIKO', text: 'The bell has given back the name it kept. Cubby three, for Sari.' });
      return afterAction();
    }
    const result = feedRing(state, holdSec);
    if (result === 'failed') panel.show(LINES.rhythmFail);
    if (result === 'solved') {
      if (state.keptFogged) {
        state.keptFogged = false;
        state.tray.unshift('fogged');
      }
      panel.show(LINES.rhythmSolved);
    }
    afterAction();
  }

  function talkToSidik() {
    if (state.phase === PHASE.DONE) {
      panel.show(callbackLine(state));
    } else if (state.phase === PHASE.REDEMPTION && state.heldId) {
      panel.show(hintLine(state, letterById(state.heldId)));
    } else if (state.wrongLetter) {
      panel.show({ speaker: 'SIDIK', text: 'I remember, clerk. The pinned letter by my hand is the one you mislaid. Take it back.' });
    } else if (state.phase === PHASE.FINALE) {
      panel.show({ speaker: 'SIDIK', text: 'The NOT YET drawer, clerk. It is time.' });
    } else {
      panel.show({ speaker: 'SIDIK', text: 'Read the stamp, match the name, mind the fog. I remember every letter this office has ever lost — do not add to my collection.' });
    }
    afterAction();
  }

  // ---- hotspot routing: walk first, then the use lands ----

  function hotspotAt(x, y) {
    if (state.scene === 'graveyard') {
      if (x > 860 && x < 1050 && y > 300 && y < 670) return { id: 'ferryman', kind: 'ferryman', standX: 800 };
      if (cast.wulan.visible && x > 320 && x < 540 && y > 310 && y < 670) return { id: 'wulan', kind: 'guest', standX: 560 };
      if (inRect(x, y, BACK_SPOT)) return { id: 'back', kind: 'back', standX: 300 };
      if (x > 280 && x < 580 && y > 200 && y < 520) return { id: 'gate', kind: 'gate', standX: 480 };
      return null;
    }
    if (state.scene === 'porch') {
      if (x > 950 && x < 1180 && y > 350 && y < 680) return { id: 'porch-gembus', kind: 'porch-gembus', standX: 900 };
      if (x > 780 && x < 970 && y > 410 && y < 680) return { id: 'porch-rara', kind: 'porch-rara', standX: 760 };
      if (x > 545 && x < 790 && y > 430 && y < 680) return { id: 'twins', kind: 'twins', standX: 520 };
      if (x > 180 && x < 410 && y > 290 && y < 680) return { id: 'sidik', kind: 'sidik', standX: 440 };
      return null;
    }
    const cubby = cubbyAt(x, y);
    if (cubby) return { id: `cubby-${cubby.id}`, kind: 'cubby', cubby, standX: cubbyStandX(cubby) };
    if (inRect(x, y, BELL_SPOT)) return { id: 'bell', kind: 'bell', standX: bellStandX() };
    if (inRect(x, y, TRAY_SPOT)) return { id: 'tray', kind: 'tray', standX: 500 };
    if (inRect(x, y, WINDOW_SPOT)) return { id: 'window', kind: 'window', standX: 330 };
    if (inRect(x, y, DOOR_SPOT)) return { id: 'door', kind: 'door', standX: 1090 };
    if (x > 900 && x < 1140 && y > 210 && y < 660) return { id: 'sidik', kind: 'sidik', standX: 830 };
    if (cast.wulan.visible && x < 170 && y > 300) return { id: 'wulan', kind: 'guest', standX: 210 };
    if (cast.gembus.visible && x > 40 && x < 300 && y > 330) return { id: 'gembus', kind: 'guest', standX: 300 };
    return null;
  }

  function cursorText(spot) {
    if (!spot) return state.selectedItem ? 'Use on…' : '';
    if (spot.kind === 'cubby') {
      const c = spot.cubby;
      if (state.wrongLetter && state.wrongLetter.cubbyId === c.id && !state.heldId) return `Take back the letter from Cubby ${c.id}`;
      if (c.locked) return state.phase === PHASE.FINALE ? 'Open the NOT YET drawer' : 'Cubby 6 · NOT YET — locked';
      if (state.heldId) return `Deliver the letter → Cubby ${c.id} · ${c.name}`;
      return `Cubby ${c.id} · ${c.name} — ${c.place}`;
    }
    if (spot.kind === 'bell') return state.rhythmKnown && !state.rhythmSolved ? 'Ring the bell — press & hold for a long ring' : 'The brass bell';
    if (spot.kind === 'tray') return state.heldId ? 'The letter tray' : 'Take the next letter';
    if (spot.kind === 'window') return state.selectedItem === 'lantern' ? 'Hold the lantern to the fog' : 'Step out to the graveyard';
    if (spot.kind === 'door') return state.phase === PHASE.FINALE ? 'Open the front door — dawn is here' : 'The front door — barred until dawn';
    if (spot.kind === 'back') return 'Step back inside the office';
    if (spot.kind === 'gate') return 'The graveyard gate';
    if (spot.kind === 'ferryman') return 'Talk to the Ferryman';
    if (spot.kind === 'twins') return 'Suro & Sari';
    if (spot.kind === 'porch-gembus') return 'Talk to Pak Gembus';
    if (spot.kind === 'porch-rara') return 'Talk to Rara';
    if (spot.kind === 'sidik') return 'Talk to Pak Sidik';
    if (spot.id === 'wulan') return 'Talk to Ibu Wulan';
    if (spot.id === 'gembus') return 'Talk to Pak Gembus';
    return '';
  }

  function useSpot(spot) {
    if (!spot) return;
    hooks.walkTo(spot.standX, () => {
      ensureAudio();
      if (spot.kind === 'cubby') deliverTo(spot.cubby);
      else if (spot.kind === 'tray') { pickupNext(); afterAction(); }
      else if (spot.kind === 'window') {
        const held = state.heldId ? letterById(state.heldId) : null;
        const fogPending = ((held && held.fogged) || state.keptFogged) && !state.fogSeen;
        if (fogPending) useWindow();
        else goScene('graveyard');
      }
      else if (spot.kind === 'door') {
        if (state.phase === PHASE.FINALE) openFinale();
        else { panel.show(LINES.doorBarred); afterAction(); }
      }
      else if (spot.kind === 'back') goScene('hall');
      else if (spot.kind === 'gate') { panel.show(LINES.gateLine); afterAction(); }
      else if (spot.kind === 'ferryman') { panel.show(LINES.ferrymanLine); afterAction(); }
      else if (spot.kind === 'twins') { panel.show(LINES.twinsThanks); afterAction(); }
      else if (spot.kind === 'porch-gembus') { panel.show(LINES.porchGembus); afterAction(); }
      else if (spot.kind === 'porch-rara') { panel.show(guestLine(letterById('rukmini'))); afterAction(); }
      else if (spot.kind === 'sidik') talkToSidik();
      else if (spot.id === 'wulan') { panel.show(guestLine(letterById('tarmizi'))); afterAction(); }
      else if (spot.id === 'gembus') {
        panel.show(state.rhythmKnown ? LINES.gembusTeach : LINES.gembusArrives, () => { if (state.rhythmKnown && !state.rhythmSolved) playTeachingRhythm(() => { ringAnim = 1; }); });
        afterAction();
      }
      refreshHud();
    });
  }

  return {
    refreshHud,
    hotspotAt,
    cursorText,
    useSpot,
    setCursor(x, y, spot) {
      state.hoverHotspot = spot ? spot.id : null;
      const text = cursorText(spot);
      cursorEl.textContent = text;
      cursorEl.style.opacity = text ? '1' : '0';
      cursorEl.style.left = `${x + 18}px`;
      cursorEl.style.top = `${y + 14}px`;
    },
    bellDown(nowSec) {
      bellPressAt = nowSec;
    },
    bellUp(nowSec) {
      if (bellPressAt === null) return false;
      const hold = Math.max(0.05, nowSec - bellPressAt);
      bellPressAt = null;
      hooks.walkTo(bellStandX(), () => useBellHold(hold));
      return true;
    },
    isBellPress() {
      return bellPressAt !== null;
    },
    ringAnim() {
      return ringAnim;
    },
    setRing(v) {
      ringAnim = v;
    },
    decayRing(dt) {
      ringAnim = Math.max(0, ringAnim - dt * 0.9);
    },
    start() {
      state.tray = [...TRAY_ORDER];
      panel.show([LINES.introRule, LINES.introTask], () => { state.phase = PHASE.SORTING; refreshHud(); });
      refreshHud();
    },
    // Direct actions for the scripted playthrough and shot staging.
    api: {
      pickupNext,
      deliverToId(cubbyId) { deliverTo(cubbyById(cubbyId)); },
      keepFogged,
      useWindow,
      useBellHold,
      openFinale,
      goScene,
      stageConsequence,
      sidikPoseName: () => sidikPose(state),
      sidikX: () => sidikStandX(state),
    },
  };
}
