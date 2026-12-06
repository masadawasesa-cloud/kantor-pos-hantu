// cubbies.js — the wall of twelve brass cubbies: where each one sits
// on the painted wall, whose name it carries, and the rules for
// delivering a letter to one and taking a letter back from one.
// Hotspot number one of the game's three.

// The painted wall is in slight perspective, so the columns and rows
// are measured off the backdrop painting itself, not assumed uniform.
export const CUBBY_COLS = [
  { x: 520, w: 132 },
  { x: 662, w: 140 },
  { x: 812, w: 166 },
  { x: 990, w: 192 },
];
export const CUBBY_ROWS = [
  { y: 62, h: 152 },
  { y: 222, h: 148 },
  { y: 378, h: 166 },
];

export const CUBBIES = [
  { id: 1, name: 'Ibu Wulan', place: 'Lavender Row' },
  { id: 2, name: 'Pak Lurah', place: 'Monument Square' },
  { id: 3, name: 'Sari', place: 'the garden gate' },
  { id: 4, name: 'Rara', place: 'Little Gate Lane' },
  { id: 5, name: 'The Twins', place: 'the north grave' },
  { id: 6, name: 'NOT YET', place: 'the night drawer', locked: true },
  { id: 7, name: 'The Ferryman', place: 'the river steps' },
  { id: 8, name: 'The Night Market', place: 'the lantern stalls' },
  { id: 9, name: 'The Ferryman\u2019s Wife', place: 'the river steps' },
  { id: 10, name: 'The Village School', place: 'the banyan yard' },
  { id: 11, name: 'The Twins', place: 'the south grave' },
  { id: 12, name: 'The Lighthouse Keeper', place: 'the far rocks' },
];

export function cubbyById(id) {
  return CUBBIES.find((cubby) => cubby.id === id) || null;
}

export function cubbyRect(cubby) {
  const index = cubby.id - 1;
  const col = CUBBY_COLS[index % 4];
  const row = CUBBY_ROWS[Math.floor(index / 4)];
  return { x: col.x, y: row.y, w: col.w, h: row.h };
}

export function cubbyAt(x, y) {
  for (const cubby of CUBBIES) {
    const r = cubbyRect(cubby);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return cubby;
  }
  return null;
}

// A delivery is right when the letter's home is this cubby. The twins'
// letter is right in either twin cubby, but it owes both of them a copy.
export function isHomeCubby(letter, cubbyId) {
  if (letter.homeCubby === cubbyId) return true;
  if (letter.twinCubby && letter.twinCubby === cubbyId) return true;
  return false;
}

// Where Miko stands to work a cubby: on the floor in front of it.
export function cubbyStandX(cubby) {
  const r = cubbyRect(cubby);
  return Math.max(300, Math.min(1080, r.x + r.w / 2 - 60));
}
