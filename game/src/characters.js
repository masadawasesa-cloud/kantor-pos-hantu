// characters.js — the painted people of the office: loading their
// portraits, placing them on the floor, and the small motions that
// keep a painting alive — a ghost's wobble, a lantern's sway. The
// paintings themselves are never redrawn here; they are only carried.

const FLOOR_Y = 656;

export const ART = {
  backdropImg: 'assets/backdrop.jpg',
  miko: 'assets/miko.png',
  sidikIdle: 'assets/sidik-idle.png',
  sidikPin: 'assets/sidik-pin.png',
  sidikPoint: 'assets/sidik-point.png',
  wulan: 'assets/wulan.png',
  rara: 'assets/rara.png',
  gembus: 'assets/gembus.png',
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
    wulan: { visible: false },
    rara: { visible: false },
    gembus: { visible: false },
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

// The whole cast, back to front. who is on stage tonight comes from
// the state and the memory machine, never from this file's guesses.
export function drawCast(ctx, images, glow, cast, state, sidikPoseName, sidikX, timeSec) {
  if (cast.wulan.visible) drawGhost(ctx, glow, images.wulan, 74, FLOOR_Y, 336, timeSec, 1.7);
  if (cast.rara.visible) drawGhost(ctx, glow, images.rara, 356, FLOOR_Y, 236, timeSec, 4.1);
  if (cast.gembus.visible) drawGhost(ctx, glow, images.gembus, 150, FLOOR_Y, 306, timeSec, 2.6);
  // Miko walks in front of the visitors but behind the postmaster
  // when Sidik has come forward to pin or to point.
  const bob = cast.miko.walking ? Math.abs(Math.sin(timeSec * 11)) * 3 : 0;
  drawSprite(ctx, images.miko, cast.miko.x, FLOOR_Y, 302, 1, -bob);
  const sidikImg = sidikPoseName === 'pin' ? images.sidikPin : sidikPoseName === 'point' ? images.sidikPoint : images.sidikIdle;
  const sidikH = sidikPoseName === 'pin' ? 424 : 356;
  drawGhost(ctx, glow, sidikImg, sidikX, FLOOR_Y, sidikH, timeSec, 0.4);
}
