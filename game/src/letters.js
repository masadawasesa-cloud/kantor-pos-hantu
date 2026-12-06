// letters.js — the six letters of tonight's shift, and nothing else.
// Each letter knows its sender, the one cubby it calls home, the
// graveyard stamp a careful clerk reads first, and the single line
// inside it. The fogged letter keeps its home secret until the bell
// gives it back.

export const LETTERS = [
  {
    id: 'tarmizi',
    order: 1,
    from: 'Pak Tarmizi',
    to: 'Ibu Wulan',
    homeCubby: 1,
    stamp: 'Lavender Row cemetery',
    line: 'The rice is harvested. Wait for me in the rainy season.',
    wrongGuest: 'wulan',
  },
  {
    id: 'sari',
    order: 2,
    from: 'Bu Sari',
    to: 'Pak Lurah, the village head',
    homeCubby: 2,
    stamp: 'Monument Square cemetery',
    line: 'Do not move the village monument. It marks a promise.',
    wrongGuest: null,
  },
  {
    id: 'rukmini',
    order: 3,
    from: 'Nenek Rukmini',
    to: 'Rara, her granddaughter',
    homeCubby: 4,
    stamp: 'Little Gate Lane cemetery',
    line: 'Your apem cakes are the sweetest. Never change the recipe.',
    wrongGuest: 'rara',
  },
  {
    id: 'twins',
    order: 4,
    from: 'The twins\u2019 mother',
    to: 'Suro & Sari, the twins',
    homeCubby: 5,
    twinCubby: 11,
    stamp: 'Twin Graves cemetery',
    line: 'As always: one for your brother.',
    wrongGuest: null,
  },
  {
    id: 'fogged',
    order: 5,
    from: 'Anonymous',
    to: 'Sari, who waits by the garden gate',
    homeCubby: 3,
    stamp: 'The stamp is under the fog',
    line: 'Sorry, for the last time.',
    fogged: true,
    wrongGuest: null,
  },
  {
    id: 'sidik',
    order: 6,
    from: 'Pak Sidik',
    to: 'The next clerk',
    homeCubby: 6,
    stamp: 'This office, the night drawer',
    line: 'For the next clerk: one day you will forget your voice too. Do not mind it.',
    locked: true,
    wrongGuest: null,
  },
];

// The order the tray hands the letters to Miko: a plain sort first,
// a promise, a granddaughter, the twins, then the fogged one.
export const TRAY_ORDER = ['tarmizi', 'sari', 'rukmini', 'twins', 'fogged'];

export function letterById(id) {
  return LETTERS.find((letter) => letter.id === id) || null;
}

export function numberWord(n) {
  const words = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
  return words[n] || String(n);
}

// What the held-letter card may show. The fogged letter hides its
// address until the lantern and the bell have done their work.
export function visibleAddress(state, letter) {
  if (!letter.fogged) return `${letter.to} — stamp: ${letter.stamp}`;
  if (state.rhythmSolved) return `${letter.to} — Cubby 3`;
  if (state.fogSeen) return 'The fog thins: a garden gate, and a rhythm — short, long, short.';
  return 'The address is fogged over. No name can be read.';
}
