// characters.js — the painted people of the office: loading their
// portraits, placing them in whichever of the three painted places
// the night has carried them to, and the small motions that keep a
// painting alive — a ghost's wobble, a lantern's sway. The paintings
// themselves are never redrawn here; they are only carried.

const FLOOR_Y = 656; // the hall's floor line
const GRAVE_Y = 668; // the graveyard path
const PORCH_Y = 678; // the porch boards

export const ART = {
  backdropImg: 'assets/backdrop.jpg',
  graveyardImg: 'assets/graveyard.jpg',
  porchImg: 'assets/porch.jpg',
  miko: 'assets/miko.png',
  sidikIdle: 'assets/sidik-idle.png',
  sidikPin: 'assets/sidik-pin.png',
  sidikPoint: 'assets/sidik-point.png',
  wulan: 'assets/wulan.png',
  rara: 'assets/rara.png',
  gembus: 'assets/gembus.png',
  ferryman: 'assets/ferryman.png',
  twins: 'assets/twins.png',
};

export function loadArt() {
  const images = {};
  const jobs = Object.entries(ART).map(([key, src]) => new Promise((resolve) => {
    const img = new Image();
    img.onload = () => { images[key] = img; resolve(); };
    img.onerror = () => { images[key] = null; resolve(); };
    img.src = src;
  }));
  return Promise.all(jobs).then(() => images);
}

// A soft pool of cold light, baked once and reused behind every
// ghost — never a per-frame shadowBlur.
export function bakeGlowSprite() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(128, 128, 8, 128, 128, 128);
  grad.addColorStop(0, 'rgba(127,212,232,0.55)');
  grad.addColorStop(0.55, 'rgba(127,212,232,0.18)');
  grad.addColorStop(1, 'rgba(127,212,232,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
  return c;
}

export function createCast() {
  return {
    miko: { x: 250, targetX: 250, walking: false, arrive: null, facing: 1 },
    sidik: { x: 1010 },
    wulan: { visible: false, x: 74 },
    rara: { visible: false, x: 356 },
    gembus: { visible: false, x: 150 },
    ferryman: { visible: true }, // he keeps the river steps, always
    twins: { visible: false },
    // Staging overrides, used only by the screenshot frames: a pose
    // or a place the frame needs, never set by play itself.
    sidikPoseOverride: null,
    sidikXOverride: null,
  };
}

const WALK_SPEED = 460; // px per second: a click answers at once

export function moveMikoTo(cast, x, onArrive) {
  cast.miko.targetX = Math.max(90, Math.min(1130, x));
  cast.miko.facing = cast.miko.targetX >= cast.miko.x ? 1 : -1;
  cast.miko.walking = true;
  cast.miko.arrive = onArrive || null;
  if (Math.abs(cast.miko.targetX - cast.miko.x) < 6) {
    cast.miko.walking = false;
    const cb = cast.miko.arrive;
    cast.miko.arrive = null;
    if (cb) cb();
  }
}

export function updateCast(cast, dt) {
  const m = cast.miko;
  if (!m.walking) return;
  const step = WALK_SPEED * dt;
  const dx = m.targetX - m.x;
  if (Math.abs(dx) <= step) {
    m.x = m.targetX;
    m.walking = false;
    const cb = m.arrive;
    m.arrive = null;
    if (cb) cb();
  } else {
    m.x += Math.sign(dx) * step;
  }
}

function drawSprite(ctx, img, cx, baseline, height, alpha, wobblePx) {
  if (!img) return;
  const w = (img.width / img.height) * height;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.drawImage(img, cx - w / 2, baseline - height + wobblePx, w, height);
  ctx.restore();
}

function drawGhost(ctx, glow, img, cx, baseline, height, timeSec, phase) {
  if (!img) return;
  const wobble = Math.sin(timeSec * 1.4 + phase) * 2.6;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = 0.32;
  const gw = height * 1.25;
  ctx.drawImage(glow, cx - gw / 2, baseline - height - 20, gw, gw);
  ctx.restore();
  drawSprite(ctx, img, cx, baseline, height, 0.94, wobble);
}

// The letter in Miko's free hand, tilted up toward the cubbies —
// the one he is carrying is the one the held card names.
function drawHeldLetter(ctx, state, cast, baseline, timeSec) {
  if (!state.heldId) return;
  const bob = mikoBob(cast, timeSec);
  const x = cast.miko.x + 36;
  const y = baseline - 96 + bob;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.21);
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(-20, -11, 44, 30);
  ctx.fillStyle = '#efe3c2';
  ctx.fillRect(-22, -13, 44, 30);
  ctx.strokeStyle = '#8a6d2f';
  ctx.lineWidth = 1.4;
  ctx.strokeRect(-22, -13, 44, 30);
  ctx.beginPath();
  ctx.moveTo(-22, -13);
  ctx.lineTo(0, 3);
  ctx.lineTo(22, -13);
  ctx.stroke();
  ctx.fillStyle = '#b3402e';
  ctx.beginPath();
  ctx.arc(14, -6, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// The living are drawn plainly, with warm feet on the ground: no
// cold glow, no translucency — dawn belongs to them.
function drawLiving(ctx, img, cx, baseline, height, timeSec, phase) {
  if (!img) return;
  const bob = Math.sin(timeSec * 1.1 + phase) * 1.2;
  drawSprite(ctx, img, cx, baseline, height, 1, bob);
}

function mikoBob(cast, timeSec) {
  return cast.miko.walking ? Math.abs(Math.sin(timeSec * 11)) * 3 : 0;
}

function sidikImage(images, poseName) {
  return poseName === 'pin' ? images.sidikPin : poseName === 'point' ? images.sidikPoint : images.sidikIdle;
}

// The whole cast, back to front, in the place the night is in. Who
// stands where comes from the state and the memory machine, never
// from this file's guesses.
export function drawCast(ctx, images, glow, cast, state, sidikPoseName, sidikX, timeSec) {
  if (state.scene === 'graveyard') {
    drawGhost(ctx, glow, images.ferryman, 952, GRAVE_Y, 336, timeSec, 3.3);
    if (cast.wulan.visible) drawGhost(ctx, glow, images.wulan, 428, GRAVE_Y + 2, 330, timeSec, 1.7);
    drawSprite(ctx, images.miko, cast.miko.x, GRAVE_Y, 302, 1, -mikoBob(cast, timeSec));
    drawHeldLetter(ctx, state, cast, GRAVE_Y, timeSec);
    return;
  }
  if (state.scene === 'porch') {
    drawGhost(ctx, glow, sidikImage(images, 'idle'), 292, PORCH_Y, 350, timeSec, 0.4);
    drawGhost(ctx, glow, images.gembus, 1064, PORCH_Y, 296, timeSec, 2.6);
    if (cast.rara.visible) drawLiving(ctx, images.rara, 884, PORCH_Y - 4, 308, timeSec, 4.1);
    if (cast.twins.visible) drawLiving(ctx, images.twins, 672, PORCH_Y, 268, timeSec, 5.2);
    drawSprite(ctx, images.miko, cast.miko.x, PORCH_Y, 302, 1, -mikoBob(cast, timeSec));
    return;
  }
  // The hall, as the night begins.
  if (cast.wulan.visible) drawGhost(ctx, glow, images.wulan, cast.wulan.x, FLOOR_Y, 336, timeSec, 1.7);
  if (cast.rara.visible) drawLiving(ctx, images.rara, cast.rara.x, FLOOR_Y, 300, timeSec, 4.1);
  if (cast.gembus.visible) drawGhost(ctx, glow, images.gembus, cast.gembus.x, FLOOR_Y, 306, timeSec, 2.6);
  // Miko walks in front of the visitors but behind the postmaster
  // when Sidik has come forward to pin or to point.
  drawSprite(ctx, images.miko, cast.miko.x, FLOOR_Y, 302, 1, -mikoBob(cast, timeSec));
  drawHeldLetter(ctx, state, cast, FLOOR_Y, timeSec);
  const pose = cast.sidikPoseOverride || sidikPoseName;
  const x = cast.sidikXOverride !== null && cast.sidikXOverride !== undefined ? cast.sidikXOverride : sidikX;
  const sidikH = pose === 'pin' ? 424 : 356;
  drawGhost(ctx, glow, sidikImage(images, pose), x, FLOOR_Y, sidikH, timeSec, 0.4);
}
