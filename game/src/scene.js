// scene.js — the painted room itself: the backdrop painting, the fog
// that drifts across the graveyard window, the labels and glows the
// cubbies wear, the bell's ringing arcs, and the dawn when it comes.
// Everything here is drawn over the paintings, never instead of them.

import { CUBBIES, cubbyRect } from './cubbies.js';
import { BELL_SPOT, RHYTHM } from './bell.js';

export const WINDOW_SPOT = { x: 18, y: 104, w: 376, h: 392, cx: 206, cy: 300, r: 188 };
export const TRAY_SPOT = { x: 330, y: 462, w: 188, h: 96 };
// The front door, at the hall's dark right edge: barred until dawn.
export const DOOR_SPOT = { x: 1186, y: 320, w: 94, h: 340 };
// In the graveyard, the way back: the office window's warm frame at
// the painting's left edge, where Miko climbed out.
export const BACK_SPOT = { x: 4, y: 110, w: 128, h: 500 };

const INK = '#efe3bb';
const BRASS = '#c9973f';
const COLD = '#7fd4e8';
const WARM = '#f4a949';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Fog banks inside the round window: three soft ellipses per bank,
// sliding on sine curves of the clock — drift with no randomness.
function drawFog(ctx, timeSec) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(WINDOW_SPOT.cx, WINDOW_SPOT.cy, WINDOW_SPOT.r - 8, 0, Math.PI * 2);
  ctx.clip();
  for (let bank = 0; bank < 4; bank++) {
    const baseY = 190 + bank * 62;
    const drift = Math.sin(timeSec * 0.11 + bank * 1.93) * 34;
    const x = WINDOW_SPOT.cx + drift;
    const grad = ctx.createRadialGradient(x, baseY, 6, x, baseY, 130);
    grad.addColorStop(0, 'rgba(190,225,240,0.20)');
    grad.addColorStop(1, 'rgba(190,225,240,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(WINDOW_SPOT.cx - 200, baseY - 90, 400, 180);
  }
  ctx.restore();
}

function drawEnvelope(ctx, cx, cy, w, pinned) {
  const h = w * 0.68;
  ctx.save();
  ctx.translate(cx, cy);
  if (pinned) ctx.rotate(-0.06);
  ctx.fillStyle = '#e8d9b0';
  ctx.strokeStyle = '#8a6d2f';
  ctx.lineWidth = 1.6;
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.strokeRect(-w / 2, -h / 2, w, h);
  ctx.beginPath();
  ctx.moveTo(-w / 2, -h / 2);
  ctx.lineTo(0, h * 0.08);
  ctx.lineTo(w / 2, -h / 2);
  ctx.stroke();
  if (pinned) {
    ctx.fillStyle = '#a4712f';
    ctx.beginPath();
    ctx.arc(0, -h / 2 - 3, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5d3c14';
    ctx.beginPath();
    ctx.arc(-1.5, -h / 2 - 4.5, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// A letter in the WRONG cubby, drawn the way Pak Sidik leaves it:
// jammed in too big for the mouth, tilted where it was shoved, a red
// wax seal showing, and his brass pin through its top corner — so
// the mistake reads from across the room, no words needed.
function drawWrongLetter(ctx, r) {
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h - 46;
  const w = 106;
  const h = w * 0.68;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.22);
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(-w / 2 + 5, -h / 2 + 7, w, h);
  ctx.fillStyle = '#e8d9b0';
  ctx.strokeStyle = '#8a6d2f';
  ctx.lineWidth = 2;
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.strokeRect(-w / 2, -h / 2, w, h);
  ctx.beginPath();
  ctx.moveTo(-w / 2, -h / 2);
  ctx.lineTo(0, h * 0.08);
  ctx.lineTo(w / 2, -h / 2);
  ctx.stroke();
  ctx.fillStyle = '#b3402e';
  ctx.beginPath();
  ctx.arc(w / 2 - 16, -h / 2 + 15, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7e2a1e';
  ctx.beginPath();
  ctx.arc(w / 2 - 16, -h / 2 + 15, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // The pin itself, head unrotated so it catches the light.
  ctx.save();
  ctx.translate(cx - w / 2 + 16, cy - h / 2 - 6);
  ctx.fillStyle = '#c9973f';
  ctx.strokeStyle = '#5d3c14';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(0, 0, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffe9b0';
  ctx.beginPath();
  ctx.arc(-2.5, -2.5, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// One cubby's dressing: its brass number, its name plate, any letter
// resting inside, and the glow of its current story — warm when a
// letter is home, cold while a wrong one waits to be taken back.
function drawCubby(ctx, state, cubby, images, timeSec) {
  const r = cubbyRect(cubby);
  const deliveredHere = Object.entries(state.delivered).find(([, c]) => c === cubby.id)
    || (state.twinCubbies && state.twinCubbies.includes(cubby.id) ? ['twins', cubby.id] : null);
  const isWrong = state.wrongLetter && state.wrongLetter.cubbyId === cubby.id;
  const isHover = state.hoverHotspot === `cubby-${cubby.id}`;
  const pulse = 0.72 + Math.sin(timeSec * 2.2) * 0.18;

  if (isWrong) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.34 * pulse;
    ctx.fillStyle = COLD;
    roundRect(ctx, r.x + 4, r.y + 4, r.w - 8, r.h - 8, 8);
    ctx.fill();
    ctx.restore();
  } else if (deliveredHere) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.16;
    ctx.fillStyle = WARM;
    roundRect(ctx, r.x + 4, r.y + 4, r.w - 8, r.h - 8, 8);
    ctx.fill();
    ctx.restore();
  }
  if (isHover) {
    ctx.save();
    ctx.strokeStyle = 'rgba(244,169,73,0.95)';
    ctx.lineWidth = 3;
    roundRect(ctx, r.x + 2, r.y + 2, r.w - 4, r.h - 4, 8);
    ctx.stroke();
    ctx.restore();
  }
  if (deliveredHere) {
    if (isWrong) drawWrongLetter(ctx, r);
    else drawEnvelope(ctx, r.x + r.w / 2, r.y + r.h / 2 - 6, 60, false);
  }
  // The name plate along the cubby's brass sill.
  ctx.save();
  ctx.fillStyle = 'rgba(16,12,8,0.88)';
  roundRect(ctx, r.x + 10, r.y + r.h - 27, r.w - 20, 21, 5);
  ctx.fill();
  ctx.strokeStyle = 'rgba(201,151,63,0.8)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.font = '600 11.5px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  let label = `${cubby.id} · ${cubby.name}`;
  if (cubby.id === 3 && !state.rhythmSolved) label = '3 · name lost to fog';
  if (cubby.id === 6) label = '6 · NOT YET';
  ctx.fillText(label, r.x + r.w / 2, r.y + r.h - 16);
  ctx.restore();
}

function drawTray(ctx, state, timeSec) {
  const left = state.tray.length + (state.keptFogged ? 1 : 0);
  ctx.save();
  // a shallow wooden tray on the desk, and the letters still waiting
  ctx.fillStyle = 'rgba(30,20,10,0.85)';
  roundRect(ctx, TRAY_SPOT.x, TRAY_SPOT.y + 34, TRAY_SPOT.w, 52, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(201,151,63,0.7)';
  ctx.stroke();
  for (let i = 0; i < left; i++) {
    const pileX = TRAY_SPOT.x + TRAY_SPOT.w / 2 + (i - (left - 1) / 2) * 17;
    drawEnvelope(ctx, pileX, TRAY_SPOT.y + 42 - i * 2 + Math.sin(timeSec * 1.3 + i) * 1.2, 56, false);
  }
  ctx.fillStyle = INK;
  ctx.font = '600 12px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(left > 0 ? `LETTER TRAY — ${left} waiting` : 'LETTER TRAY — empty', TRAY_SPOT.x + 4, TRAY_SPOT.y + 16);
  ctx.restore();
}

function drawBell(ctx, state, timeSec, ringAnim) {
  const cx = BELL_SPOT.x + BELL_SPOT.w / 2;
  const cy = BELL_SPOT.y + 52;
  ctx.save();
  // The bell itself: a brass dome on the desk, base at cy + 28. While
  // a ring sounds it rocks a little and throws a warm glow.
  const baseY = cy + 28;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(cx, baseY + 4, 32, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  if (ringAnim > 0) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = ringAnim * 0.4;
    const glow = ctx.createRadialGradient(cx, baseY - 18, 6, cx, baseY - 18, 78);
    glow.addColorStop(0, 'rgba(244,190,100,0.95)');
    glow.addColorStop(1, 'rgba(244,190,100,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, baseY - 18, 78, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.save();
  ctx.translate(cx, baseY);
  if (ringAnim > 0) ctx.rotate(Math.sin(timeSec * 38) * 0.05 * ringAnim);
  ctx.translate(-cx, -baseY);
  const domeGrad = ctx.createLinearGradient(0, baseY - 40, 0, baseY);
  domeGrad.addColorStop(0, '#f0cd78');
  domeGrad.addColorStop(0.55, '#c08a34');
  domeGrad.addColorStop(1, '#8a5f1e');
  ctx.fillStyle = domeGrad;
  ctx.beginPath();
  ctx.moveTo(cx - 34, baseY - 4);
  ctx.arc(cx, baseY - 4, 34, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(60,40,10,0.65)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,246,214,0.85)';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.arc(cx - 10, baseY - 24, 15, Math.PI * 1.12, Math.PI * 1.58);
  ctx.stroke();
  ctx.fillStyle = '#7a5a20';
  roundRect(ctx, cx - 37, baseY - 5, 74, 9, 3);
  ctx.fill();
  ctx.strokeStyle = 'rgba(60,40,10,0.7)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = '#8a5f1e';
  roundRect(ctx, cx - 2.5, baseY - 47, 5, 8, 2);
  ctx.fill();
  ctx.fillStyle = '#a8742a';
  ctx.beginPath();
  ctx.arc(cx, baseY - 50, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(60,40,10,0.7)';
  ctx.lineWidth = 1.1;
  ctx.stroke();
  ctx.restore();
  if (ringAnim > 0) {
    for (let ring = 0; ring < 3; ring++) {
      const rr = 26 + (1 - ringAnim) * 66 + ring * 17;
      ctx.globalAlpha = Math.max(0, ringAnim - ring * 0.22) * 0.75;
      ctx.strokeStyle = WARM;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(cx, cy, rr, Math.PI * 1.08, Math.PI * 1.92);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  // The rhythm, written in the air above the bell while it is being
  // learned or rung: a dot is short, a bar is long.
  const showChips = state.rhythmKnown || state.phase === 'bell';
  if (showChips && !state.rhythmSolved) {
    const done = state.bellRings.length;
    // a dark plaque in the air above the bell, so the rhythm reads
    // against the busy wall behind it
    ctx.fillStyle = 'rgba(12,10,16,0.88)';
    roundRect(ctx, cx - 118, BELL_SPOT.y - 128, 236, 66, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(201,151,63,0.85)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    RHYTHM.forEach((note, i) => {
      const x = cx - 62 + i * 48;
      const y = BELL_SPOT.y - 82;
      const filled = i < done;
      const next = i === done;
      ctx.fillStyle = filled ? WARM : 'rgba(20,16,10,0.82)';
      ctx.strokeStyle = next ? WARM : 'rgba(201,151,63,0.65)';
      ctx.lineWidth = next ? 2.2 : 1.2;
      if (note === 'short') {
        ctx.beginPath();
        ctx.arc(x, y, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else {
        roundRect(ctx, x - 17, y - 7, 34, 14, 7);
        ctx.fill();
        ctx.stroke();
      }
    });
    ctx.fillStyle = INK;
    ctx.font = 'italic 12.5px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('short — long — short', cx, BELL_SPOT.y - 106);
  }
  ctx.restore();
}

function drawDawn(ctx, state) {
  if (state.dawn <= 0) return;
  ctx.save();
  ctx.globalAlpha = state.dawn * 0.55;
  const grad = ctx.createLinearGradient(0, 720, 0, 60);
  grad.addColorStop(0, 'rgba(244,150,90,0.25)');
  grad.addColorStop(0.6, 'rgba(250,190,130,0.35)');
  grad.addColorStop(1, 'rgba(255,220,170,0.5)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1280, 720);
  // the sun itself, low over the graveyard graves
  const sun = ctx.createRadialGradient(206, 330, 6, 206, 330, 150);
  sun.addColorStop(0, 'rgba(255,236,190,0.95)');
  sun.addColorStop(0.25, 'rgba(255,205,140,0.55)');
  sun.addColorStop(1, 'rgba(255,205,140,0)');
  ctx.globalAlpha = state.dawn * 0.9;
  ctx.fillStyle = sun;
  ctx.beginPath();
  ctx.arc(206, 330, 150, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// The lantern's own light, which follows the mini lantern's promise:
// a warm pool on the desk lamp that breathes by a few percent.
function drawLampBreath(ctx, timeSec) {
  const flicker = 0.9 + Math.sin(timeSec * 7.3) * 0.04 + Math.sin(timeSec * 13.7) * 0.03;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = 0.16 * flicker;
  const grad = ctx.createRadialGradient(606, 486, 8, 606, 486, 120);
  grad.addColorStop(0, 'rgba(244,169,73,0.9)');
  grad.addColorStop(1, 'rgba(244,169,73,0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(606, 486, 120, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Mist banks over the graves, on the same sine drift as the hall
// window's fog — the same night air, seen from the other side.
function drawGraveyardMist(ctx, timeSec) {
  ctx.save();
  for (let bank = 0; bank < 3; bank++) {
    const baseY = 470 + bank * 62;
    const drift = Math.sin(timeSec * 0.09 + bank * 2.4) * 46;
    const x = 620 + drift;
    const grad = ctx.createRadialGradient(x, baseY, 10, x, baseY, 330);
    grad.addColorStop(0, 'rgba(185,220,240,0.13)');
    grad.addColorStop(1, 'rgba(185,220,240,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(x - 340, baseY - 70, 680, 140);
  }
  ctx.restore();
}

// The gate lantern's warm pool — the one warm thing in the cold
// painting, breathing like the desk lamp does.
function drawGateLantern(ctx, timeSec) {
  const flicker = 0.9 + Math.sin(timeSec * 6.1) * 0.05 + Math.sin(timeSec * 11.3) * 0.03;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = 0.30 * flicker;
  const grad = ctx.createRadialGradient(340, 322, 6, 340, 322, 120);
  grad.addColorStop(0, 'rgba(244,169,73,0.95)');
  grad.addColorStop(1, 'rgba(244,169,73,0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(340, 322, 120, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Dawn light on the porch, a slow warm breathing over the boards.
function drawPorchLight(ctx, timeSec) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = 0.07 + Math.sin(timeSec * 0.7) * 0.02;
  const grad = ctx.createLinearGradient(0, 720, 0, 80);
  grad.addColorStop(0, 'rgba(244,150,90,0.5)');
  grad.addColorStop(1, 'rgba(255,220,170,0.15)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1280, 720);
  ctx.restore();
}

export function drawScene(ctx, images, state, timeSec, ringAnim) {
  ctx.clearRect(0, 0, 1280, 720);
  if (state.scene === 'graveyard') {
    if (images.graveyardImg) ctx.drawImage(images.graveyardImg, 0, 0, 1280, 720);
    drawGraveyardMist(ctx, timeSec);
    drawGateLantern(ctx, timeSec);
  } else if (state.scene === 'porch') {
    if (images.porchImg) ctx.drawImage(images.porchImg, 0, 0, 1280, 720);
    drawPorchLight(ctx, timeSec);
  } else {
    if (images.backdropImg) ctx.drawImage(images.backdropImg, 0, 0, 1280, 720);
    drawFog(ctx, timeSec);
    drawLampBreath(ctx, timeSec);
    for (const cubby of CUBBIES) drawCubby(ctx, state, cubby, null, timeSec);
    drawTray(ctx, state, timeSec);
    drawBell(ctx, state, timeSec, ringAnim);
    drawDawn(ctx, state);
  }
  // a vignette to hold the night at the edges
  const v = ctx.createRadialGradient(640, 350, 380, 640, 350, 860);
  v.addColorStop(0, 'rgba(4,6,12,0)');
  v.addColorStop(1, 'rgba(4,6,12,0.42)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, 1280, 720);
}
