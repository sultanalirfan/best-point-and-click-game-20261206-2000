// DALANG — main: the game loop, walk-to-use, and action dispatch.
// One job only: glue. It owns the canvas, the frame loop and the "what happens when"
// — the world data lives in config.js, the rules in puzzles.js, the pictures in
// render.js, the pointer in input.js, the sound in audio.js.

import { VIEW_W, VIEW_H, HOTSPOTS, ROOMS, ITEMS, PUZZLE_NAMES, ENDINGS } from './config.js';
import { newGame, giveItem, takeItem, hasItem, addScore, flagOn, setFlag, endingFor, rankFor } from './state.js';
import { startDialogue, advanceDialogue, talkBagas, talkDarmi, talkSastro } from './dialogue.js';
import { checkMask, checkGamelan, checkLanterns, checkBatik, tryCombine, checkPerform, canPerform, lightStore } from './puzzles.js';
import { draw } from './render.js';
import { toGameXY, updateHover, handleClick } from './input.js';
import { pluck, gong } from './audio.js';
import { applyShot, performPool } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const state = newGame();
const ui = { buttons: [], hover: null, mouseX: 0, mouseY: 0 };
const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
if (shotName) applyShot(state, shotName);

const WALK_SPEED = 280; // px per second

function say(text) {
  state.lastLine = text;
  if (statusEl) statusEl.textContent = text;
}

// ---- hotspot dispatch: fires when Laras ARRIVES (walk + use answer at once) ----
function fireHotspot(h) {
  switch (h.kind) {
    case 'talk': {
      if (h.npc === 'bagas') talkBagas(state);
      else if (h.npc === 'darmi') talkDarmi(state);
      else talkSastro(state);
      break;
    }
    case 'goto': {
      state.room = h.room;
      state.larasX = h.room === 'market' ? 640 : 200;
      state.targetX = null;
      state.dialogue = null;
      say(`You walk into ${ROOMS[h.room].name}.`);
      pluck(2);
      break;
    }
    case 'take': {
      if (hasItem(state, h.item)) { say('You already carry that.'); break; }
      giveItem(state, h.item);
      addScore(state, 10, `Picked up ${ITEMS[h.item].name} (+10)`);
      say(`Taken: ${ITEMS[h.item].name}. ${ITEMS[h.item].blurb}`);
      pluck(4);
      break;
    }
    case 'examine': {
      say(h.line);
      break;
    }
    case 'puzzle': {
      openPuzzle(h.puzzle);
      break;
    }
    default:
      say('Nothing happens.');
  }
}

function openPuzzle(id) {
  if (id === 'mask') state.overlay = { type: 'mask' };
  else if (id === 'gamelan') state.overlay = { type: 'gamelan', played: [] };
  else if (id === 'lantern') {
    // The jasmine is the offering: it is spent the first time the river opens.
    if (hasItem(state, 'melati')) {
      takeItem(state, 'melati');
      setFlag(state, 'offeredMelati');
      say('You lay jasmine in the offering bowl. The river accepts the gift.');
    }
    state.overlay = { type: 'lantern', released: [] };
  }
  else if (id === 'batik') state.overlay = { type: 'batik' };
  else if (id === 'perform') {
    if (!canPerform(state)) {
      say('The hall is not ready: Arjuna must be whole, the phrase played, the gong found.');
      return;
    }
    state.overlay = { type: 'perform', picked: [], pool: performPool() };
  }
  if (state.overlay) say(`Puzzle: ${PUZZLE_NAMES[id]}.`);
}

// ---- overlay answers ----
function answerOverlay(action) {
  const o = state.overlay;
  if (!o) return;
  if (action.type === 'mask') {
    const r = checkMask(state, action.choice);
    say(r.line);
    if (r.ok) { state.overlay = null; gong(); }
  } else if (action.type === 'gamelan') {
    o.played.push(action.note);
    pluck(['kenong', 'gong', 'kempul', 'bonang'].indexOf(action.note));
    if (o.played.length === 4) {
      const r = checkGamelan(state, o.played);
      say(r.line);
      if (r.ok) { state.overlay = null; gong(); }
      else o.played = [];
    }
  } else if (action.type === 'lantern') {
    if (!o.released.includes(action.color)) o.released.push(action.color);
    pluck(o.released.length);
    if (o.released.length === 5) {
      const r = checkLanterns(state, o.released);
      say(r.line);
      if (r.ok) { state.overlay = null; gong(); }
      else o.released = [];
    }
  } else if (action.type === 'batik') {
    const r = checkBatik(state, action.choice);
    say(r.line);
    if (r.ok) state.overlay = null;
  } else if (action.type === 'perform') {
    if (!o.picked.includes(action.line)) o.picked.push(action.line);
    if (o.picked.length === 3) {
      const r = checkPerform(state, o.picked);
      say(r.line);
      if (r.ok) {
        state.ending = endingFor(state);
        state.overlay = { type: 'ending' };
        gong();
      } else o.picked = [];
    }
  }
}

// ---- inventory: select, use, combine ----
function onItemClick(id) {
  // A selection can go stale when the selected item is spent (e.g. the lantern
  // burns out lighting the storeroom): drop it before doing anything else.
  if (state.selected && !hasItem(state, state.selected)) state.selected = null;
  if (state.selected === id) { state.selected = null; return; }
  if (state.selected) {
    const a = state.selected;
    state.selected = null;
    const r = tryCombine(state, a, id);
    say(r.line);
    if (r.ok) gong();
    return;
  }
  state.selected = id;
  say(`${ITEMS[id].name} — ${ITEMS[id].blurb}`);
}

// ---- the frame loop ----
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  // Walk toward the target; fire the queued action on arrival.
  if (state.targetX !== null) {
    const dx = state.targetX - state.larasX;
    const step = WALK_SPEED * dt;
    if (Math.abs(dx) <= step) {
      state.larasX = state.targetX;
      state.targetX = null;
      const pending = state.pending;
      state.pending = null;
      if (pending) fireHotspot(pending);
    } else {
      state.larasX += Math.sign(dx) * step;
      state.facing = Math.sign(dx);
    }
  }
  ui.buttons = [];
  draw(ctx, state, ui, now);
  requestAnimationFrame(frame);
}

// ---- wiring ----
canvas.addEventListener('pointermove', (e) => updateHover(canvas, state, ui, e));
canvas.addEventListener('pointerdown', (e) => {
  // Immediate acknowledgement on the very next frame: a gold ring at the click.
  const p = toGameXY(canvas, e);
  state.clickFx = { x: p.x, y: p.y, at: performance.now() };
  handleClick(canvas, state, ui, e, {
    onButton(action) {
      if (action.type === 'choice') {
        const d = state.dialogue;
        const choice = d && d.choices && d.choices[action.index];
        if (choice) choice.run(state);
      } else if (action.type === 'item') {
        onItemClick(action.id);
      } else {
        answerOverlay(action);
      }
    },
    onDialogue() {
      advanceDialogue(state);
    },
    onHotspot(h) {
      // Walk to the hotspot, then use it — walking and using answer at once.
      state.pending = h;
      state.targetX = Math.max(60, Math.min(VIEW_W - 60, h.x + h.w / 2));
      state.dialogue = null;
    },
    onWalk(x) {
      state.pending = null;
      state.targetX = Math.max(60, Math.min(VIEW_W - 60, x));
      state.dialogue = null;
    },
    onLocked(h) {
      // The one locked use that a carried item opens: lantern into the dark storeroom.
      if (h.id === 'masks' && state.selected === 'lentera') {
        const r = lightStore(state);
        say(r.line);
        if (r.ok) gong();
        return;
      }
      say(h.hint || 'That is locked — for now.');
    },
  });
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && state.overlay && state.overlay.type !== 'ending') {
    state.overlay = null;
    say('You step back from the puzzle.');
  }
  const n = Number(e.key);
  if (n >= 1 && n <= state.inv.length) onItemClick(state.inv[n - 1]);
});

canvas.width = VIEW_W;
canvas.height = VIEW_H;
document.title = `DALANG — ${ROOMS[state.room].name}`;
requestAnimationFrame(frame);
window.__dalangReady = true;
// Debug hook for automated play-testing (read-only state inspection).
window.__dalang = { state, version: 2 };
