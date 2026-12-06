// main.js — boot: load the paintings, wire the room together, and
// run the frame loop. Nothing about the story lives here; this file
// only brings the modules to the table and keeps the clock honest.

import { createState, PHASE } from './state.js';
import { loadArt, bakeGlowSprite, createCast, updateCast, drawCast, moveMikoTo } from './characters.js';
import { drawScene } from './scene.js';
import { createDialoguePanel } from './dialogue.js';
import { createInventory } from './inventory.js';
import { createEngine } from './engine.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const state = createState();
const cast = createCast();
const panel = createDialoguePanel();
let images = {};
let backdrop = null;
let glow = null;
let engine = null;
let lastTs = 0;

const hooks = {
  walkTo(x, onArrive) {
    moveMikoTo(cast, x, onArrive);
  },
};

function toGameCoords(ev) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((ev.clientX - rect.left) / rect.width) * 1280,
    y: ((ev.clientY - rect.top) / rect.height) * 720,
  };
}

function bindInput() {
  canvas.addEventListener('pointermove', (ev) => {
    const { x, y } = toGameCoords(ev);
    engine.setCursor(x, y, engine.hotspotAt(x, y));
  });
  canvas.addEventListener('pointerdown', (ev) => {
    const { x, y } = toGameCoords(ev);
    const spot = engine.hotspotAt(x, y);
    if (spot && spot.kind === 'bell') engine.bellDown(state.timeSec);
  });
  canvas.addEventListener('pointerup', (ev) => {
    const { x, y } = toGameCoords(ev);
    if (engine.isBellPress()) {
      engine.bellUp(state.timeSec);
      return;
    }
    const spot = engine.hotspotAt(x, y);
    if (spot && spot.kind !== 'bell') engine.useSpot(spot);
  });
  document.getElementById('held-card').addEventListener('click', () => {
    // The brass stamp is used on the letter in hand, nowhere else.
    if (state.selectedItem === 'stamp' && state.heldId === 'fogged' && state.rhythmSolved && !state.stamped) {
      state.stamped = true;
      panel.show({ speaker: 'MIKO', text: 'Stamped. Now it can travel — cubby three, for Sari.' });
      engine.refreshHud();
    }
  });
  window.addEventListener('keydown', (ev) => {
    if (ev.key === 'r' || ev.key === 'R') {
      if (state.phase === PHASE.DONE) window.location.href = window.location.pathname;
    }
    if (ev.key === 'Escape') {
      state.selectedItem = null;
      engine.refreshHud();
    }
  });
}

function frame(ts) {
  const dt = Math.min(0.05, lastTs ? (ts - lastTs) / 1000 : 0.016);
  lastTs = ts;
  if (!state.timeFrozen) state.timeSec += dt;
  if (state.phase === PHASE.DONE && state.dawn < 1) state.dawn = Math.min(1, state.dawn + dt * 0.25);
  updateCast(cast, state.timeFrozen ? 0 : dt);
  engine.decayRing(dt);
  drawScene(ctx, backdrop, state, state.timeSec, engine.ringAnim());
  drawCast(ctx, images, glow, cast, state, engine.api.sidikPoseName(), engine.api.sidikX(), state.timeSec);
  requestAnimationFrame(frame);
}

async function boot() {
  images = await loadArt();
  backdrop = images.backdropImg || null;
  glow = bakeGlowSprite();
  const inventory = createInventory((itemId) => {
    state.selectedItem = state.selectedItem === itemId ? null : itemId;
    engine.refreshHud();
  });
  engine = createEngine({ state, cast, panel, inventory, hooks });
  bindInput();
  engine.refreshHud();
  const shot = new URLSearchParams(window.location.search).get('shot');
  if (shot) {
    stageShot(shot, { state, cast, panel, engine });
    document.getElementById('start-overlay').classList.add('hidden');
  } else {
    document.getElementById('start-overlay').addEventListener('click', () => {
      document.getElementById('start-overlay').classList.add('hidden');
      engine.start();
    }, { once: true });
  }
  // Development hooks: a scripted playthrough drives the real game
  // through these, and the state reads back as text.
  window.__kph = {
    state,
    cast,
    api: engine.api,
    ready: true,
  };
  requestAnimationFrame(frame);
}

boot();
