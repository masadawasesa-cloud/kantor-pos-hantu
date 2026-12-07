// dialogue.js — the dialogue panel and the night's conversation as a
// small data graph. Lines are data with state flags, not code paths:
// the memory machine in memory.js decides WHAT is true, this file only
// decides what gets said about it, and the panel below only shows it.

import { letterById, numberWord } from './letters.js';

export const SPEAKERS = {
  SIDIK: 'PAK SIDIK — HEAD POSTMASTER',
  MIKO: 'MIKO — NIGHT CLERK',
  WULAN: 'IBU WULAN',
  RARA: 'RARA',
  GEMBUS: 'PAK GEMBUS — COURIER',
  FERRYMAN: 'THE FERRYMAN',
  TWINS: 'SURO & SARI — THE TWINS',
  LETTER: 'THE LETTER READS',
  OFFICE: 'THE GHOST POST OFFICE',
};

// The fixed lines of the night, keyed so the engine asks for a moment
// ('introRule', 'redemptionOffer') and never writes dialogue itself.
export const LINES = {
  introRule: { speaker: 'SIDIK', text: 'Every letter has one address. Misdeliver it, and it waits forever.' },
  introTask: { speaker: 'SIDIK', text: 'Six letters tonight, Miko. Read the graveyard stamp, match the cubby\u2019s name, and finish before the dawn. I will be watching — I always remember.' },
  trayHint: { speaker: 'MIKO', text: 'The tray is full. Take a letter, read its stamp, and find its cubby.' },
  correctOne: { speaker: 'MIKO', text: 'There. That one is home.' },
  correctTwin: { speaker: 'SIDIK', text: 'One for Suro — and the office keeps a copy for Sari. Twins are never sorted once, clerk. Deliver the copy to the twin cubby.' },
  placedQuiet: { speaker: 'MIKO', text: 'There. Sorted.' },
  redemptionOffer: { speaker: 'SIDIK', text: 'A letter is never late while its keeper still remembers. Take it back.' },
  keptSafe: { speaker: 'SIDIK', text: 'You kept it safe instead of guessing. Good. A kept letter can still arrive; a guessed one may wait forever. We will find its name before dawn.' },
  guessPrompt: { speaker: 'MIKO', text: 'No name, no stamp — only fog. I could guess a cubby and hope. Or keep it safe and find another way.' },
  lanternFog: { speaker: 'MIKO', text: 'The lantern light thins the fog… a garden gate. And something else — a rhythm, tapped on brass: short — long — short.' },
  gembusArrives: { speaker: 'GEMBUS', text: 'Evening, clerk! A courier does not ask. A courier delivers. But that fogged one? Even I never guessed with it. Its address is not written — it is RUNG.' },
  gembusTeach: { speaker: 'GEMBUS', text: 'Listen to the old bell. Short — long — short. Ring it the same way, holding the long one, and the back sorting will open. Go on — the bell remembers what the fog took.' },
  rhythmFail: { speaker: 'SIDIK', text: 'No. Short — long — short. The bell is patient, clerk. So am I. Try again.' },
  rhythmSolved: { speaker: 'SIDIK', text: 'There it is. Cubby three — Sari, who waits by the garden gate. Stamp her letter, clerk, and take it home.' },
  stampDone: { speaker: 'MIKO', text: 'Stamped. Now it can travel — cubby three, for Sari.' },
  lockedCubby: { speaker: 'SIDIK', text: 'Not yet, clerk. That drawer is mine, and it opens when the shift is truly done.' },
  finaleOpen: { speaker: 'SIDIK', text: 'Every letter is home. Now, clerk — the last drawer. Read what an old postmaster leaves behind.' },
  doorBarred: { speaker: 'MIKO', text: 'The front door stays barred until dawn. The village can wait — the letters cannot.' },
  gateLine: { speaker: 'MIKO', text: 'The gate of Lavender Row. Beyond it, the whole village sleeps its long sleep.' },
  ferrymanLine: { speaker: 'FERRYMAN', text: 'I ferry the ones who waited too long, clerk. See to it that fewer of them need my boat.' },
  porchGembus: { speaker: 'GEMBUS', text: 'Cart is loaded and the lane is waking, clerk. You did the night proud.' },
  twinsThanks: { speaker: 'TWINS', text: 'One for brother, one for sister — we got them both. Thank you, clerk.' },
  sidikLetter: { speaker: 'LETTER', text: 'For the next clerk: one day you will forget your voice too. Do not mind it.' },
};

// The memory line is built from the actual mistake: the cubby it went
// to, and who was left waiting. This is the sentence the whole game
// exists to say.
export function memoryLine(state) {
  const letter = letterById(state.wrongLetter.letterId);
  const cubbyWord = numberWord(state.wrongLetter.cubbyId);
  const waiter = letter.to.split(',')[0];
  const pronoun = letter.id === 'sari' ? 'he' : letter.id === 'twins' ? 'they' : 'she';
  const verb = pronoun === 'they' ? 'wait' : 'waits';
  return { speaker: 'SIDIK', text: `The letter you delivered to cubby ${cubbyWord} — ${waiter} was waiting for that one. Now ${pronoun} ${verb} longer.` };
}

export function hintLine(state, letter) {
  return { speaker: 'SIDIK', text: `That letter belongs to ${letter.to.split(',')[0]} — cubby ${numberWord(letter.homeCubby)}, ${letter.stamp.replace(' cemetery', '')}. Take it home.` };
}

export function guestLine(letter) {
  if (letter.id === 'tarmizi') return { speaker: 'WULAN', text: 'Is that… a letter from my husband? It has been thirty years.' };
  if (letter.id === 'rukmini') return { speaker: 'RARA', text: 'Grandmother? I brought the apem cakes… why is her letter in a stranger\u2019s box?' };
  return { speaker: 'OFFICE', text: 'Somewhere across the village, a ghost sits down to wait a little longer.' };
}

export function callbackLine(state) {
  if (state.firstAction === 'delivered_wrong' && state.fixed) {
    return { speaker: 'SIDIK', text: 'Tonight you erred once — and set it right properly. That is enough.' };
  }
  if (state.firstAction === 'kept_letter') {
    return { speaker: 'SIDIK', text: 'Tonight you kept one letter safe until its name came back to it. That is enough.' };
  }
  return { speaker: 'SIDIK', text: 'Tonight every letter found its name the first time it was carried. That is enough.' };
}

// ---- the panel itself: one line at a time, click to walk the queue ----

export function createDialoguePanel(onAdvance) {
  const box = document.getElementById('dialogue');
  const nameEl = document.getElementById('dlg-name');
  const textEl = document.getElementById('dlg-text');
  const choiceEl = document.getElementById('dlg-choices');
  let queue = [];
  let done = null;
  let choices = null;

  function render() {
    const line = queue[0];
    if (!line) {
      box.classList.add('hidden');
      const cb = done;
      done = null;
      if (cb) cb();
      return;
    }
    box.classList.remove('hidden');
    nameEl.textContent = SPEAKERS[line.speaker] || line.speaker;
    textEl.textContent = line.text;
    choiceEl.innerHTML = '';
    if (choices && queue.length === 1) {
      for (const choice of choices) {
        const btn = document.createElement('button');
        btn.className = 'dlg-choice';
        btn.textContent = choice.label;
        btn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          const run = choice.run;
          choices = null;
          queue = [];
          render();
          if (run) run();
        });
        choiceEl.appendChild(btn);
      }
    }
  }

  box.addEventListener('click', () => {
    if (choices && queue.length <= 1) return; // a choice must be made
    queue.shift();
    if (onAdvance) onAdvance();
    render();
  });

  return {
    show(lines, onDone) {
      queue = Array.isArray(lines) ? [...lines] : [lines];
      done = onDone || null;
      choices = null;
      render();
    },
    showWithChoices(lines, choiceList, onDone) {
      queue = Array.isArray(lines) ? [...lines] : [lines];
      done = onDone || null;
      choices = choiceList;
      render();
    },
    isOpen() {
      return !box.classList.contains('hidden');
    },
    close() {
      queue = [];
      choices = null;
      done = null;
      render();
    },
  };
}
