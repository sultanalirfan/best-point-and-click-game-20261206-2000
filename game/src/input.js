// DALANG — input: pointer, hover cursor, walk-to-use.
// One job only: turn mouse/touch positions into game intentions. It never decides what
// a hotspot DOES — it hands the hotspot to main.js, which dispatches the action.

import { HOTSPOTS, SCENE_H } from './config.js';
import { gateOpen } from './render.js';

// Convert a pointer event to game coordinates (the canvas is scaled by CSS).
export function toGameXY(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * 1280;
  const y = ((event.clientY - rect.top) / rect.height) * 720;
  return { x, y };
}

function inside(b, x, y) {
  return x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;
}

export function hotspotAt(state, x, y) {
  const spots = HOTSPOTS[state.room] || [];
  for (const h of spots) {
    if (inside(h, x, y)) return h;
  }
  return null;
}

// Hover: what the cursor is over right now, for the tooltip + pointer cursor.
export function updateHover(canvas, state, ui, event) {
  const { x, y } = toGameXY(canvas, event);
  ui.mouseX = x;
  ui.mouseY = y;
  ui.hover = null;
  canvas.style.cursor = 'default';
  // Overlay / dialogue / inventory buttons first (they sit above the scene).
  for (const b of ui.buttons) {
    if (inside(b, x, y)) {
      canvas.style.cursor = 'pointer';
      ui.hover = { label: b.action.type === 'item' ? 'Inventory item' : '' };
      return;
    }
  }
  if (y < SCENE_H) {
    const h = hotspotAt(state, x, y);
    if (h) {
      canvas.style.cursor = 'pointer';
      ui.hover = { id: h.id, label: h.verb };
    }
  }
}

// Click: buttons first, then hotspots (walk-to-use), then bare floor (walk only).
export function handleClick(canvas, state, ui, event, actions) {
  const { x, y } = toGameXY(canvas, event);
  for (const b of ui.buttons) {
    if (inside(b, x, y)) {
      actions.onButton(b.action);
      return;
    }
  }
  if (state.dialogue && y >= SCENE_H && y < SCENE_H + 84) {
    actions.onDialogue();
    return;
  }
  if (y < SCENE_H) {
    const h = hotspotAt(state, x, y);
    if (h) {
      if (h.need && !gateOpen(state, h.need)) {
        actions.onLocked(h);
        return;
      }
      actions.onHotspot(h);
      return;
    }
    // Bare floor: just walk there.
    actions.onWalk(x);
  }
}
