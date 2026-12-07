// DALANG — puzzle logic, pure and testable in Node with no DOM.
// One job only: decide whether a player's move solves a puzzle. Rendering and input
// live elsewhere; these functions take plain values and return plain verdicts.

import { solvePuzzle, hasItem, giveItem, takeItem, addTrust, setFlag } from './state.js';
import { RECIPES } from './config.js';

// ---- Mask puzzle: pick the mask whose shadow matches the silhouette shown. ----
export const MASK_CHOICES = ['Semar', 'Arjuna', 'Rahwana'];
export const MASK_ANSWER = 'Semar'; // round belly, wise clown — the shadow on the wall
export function checkMask(state, choice) {
  if (choice === MASK_ANSWER) {
    const first = solvePuzzle(state, 'mask', 100);
    if (first) addTrust(state, 1, 'Matched Semar to his shadow (+1 trust)');
    return { ok: true, first, line: 'Semar! The shadow bows to its own mask. Something clicks in the dark.' };
  }
  return { ok: false, first: false, line: 'That shadow does not fit. Look at the belly, the nose, the laugh.' };
}

// ---- Gamelan puzzle: repeat the four-note phrase Ki Sastro taught. ----
export const GAMELAN_NOTES = ['kenong', 'gong', 'kempul', 'bonang'];
export const GAMELAN_PHRASE = ['kenong', 'gong', 'kempul', 'bonang'];
export function checkGamelan(state, played) {
  const correct = played.length === GAMELAN_PHRASE.length
    && played.every((n, i) => n === GAMELAN_PHRASE[i]);
  if (correct) {
    const first = solvePuzzle(state, 'gamelan', 100);
    if (first) setFlag(state, 'canPerformCheck');
    return { ok: true, first, line: 'The phrase rings true — kenong, gong, kempul, bonang. The puppets stir.' };
  }
  return { ok: false, first: false, line: 'Wrong note. Listen again: kenong first, then the deep gong.' };
}

// ---- River lantern puzzle: release the lanterns in the riddle's order. ----
// The riddle states relations, not the order: sunrise first, the moon last,
// the rice field before the deep river. The missing link is one observation
// from the river scene itself — a red lantern already drifts just ahead of
// a gold one — which fixes gold second. Relations + observation give exactly
// one order: red, gold, green, blue, white. Nothing here recites it.
export const LANTERN_ORDER = ['red', 'gold', 'green', 'blue', 'white'];
export const LANTERN_RIDDLE = 'Sunrise first, the moon itself last. The rice field comes before the deep river.';
export const LANTERN_OBSERVATION = 'A red lantern already drifts ahead of a gold one on the water.';
export function checkLanterns(state, released) {
  const correct = released.length === LANTERN_ORDER.length
    && released.every((c, i) => c === LANTERN_ORDER[i]);
  if (correct) {
    const first = solvePuzzle(state, 'lantern', 100);
    if (first) {
      addTrust(state, 1, 'Freed the river lanterns in the true order (+1 trust)');
      giveItem(state, 'gong');
    }
    return { ok: true, first, line: 'The lanterns drift in their true order. The river gives back a small gong.' };
  }
  return { ok: false, first: false, line: 'The river refuses that order. Sunrise first, the moon last — and the field comes before the deep river. Look at the lanterns already on the water.' };
}

// ---- Batik puzzle: complete the motif. Parang, kawung, parang, kawung — what next? ----
export const BATIK_SEQUENCE = ['parang', 'kawung', 'parang', 'kawung'];
export const BATIK_CHOICES = ['parang', 'kawung', 'mega mendung'];
export const BATIK_ANSWER = 'parang';
export function checkBatik(state, choice) {
  if (choice === BATIK_ANSWER) {
    const first = solvePuzzle(state, 'batik', 100);
    if (first) setFlag(state, 'batikSolved');
    return { ok: true, first, line: 'Parang again — the pattern breathes. The cloth is finished.' };
  }
  return { ok: false, first: false, line: 'The pattern stumbles. Parang and kawung take turns — count the beats.' };
}

// ---- Combine: two inventory items make a third, only by a known recipe. ----
export function tryCombine(state, a, b) {
  const recipe = RECIPES.find((r) => (r.a === a && r.b === b) || (r.a === b && r.b === a));
  if (!recipe) return { ok: false, line: 'Those two do not belong together. The story says so.' };
  if (!hasItem(state, a) || !hasItem(state, b)) return { ok: false, line: 'You no longer carry one of those.' };
  takeItem(state, a);
  takeItem(state, b);
  giveItem(state, recipe.out);
  const first = solvePuzzle(state, 'repair', 150);
  if (first) {
    addTrust(state, 1, 'Repaired Arjuna with gold thread (+1 trust)');
    setFlag(state, 'canPerform');
  }
  return { ok: true, first, line: recipe.line };
}

// ---- Lighting the storeroom: a paper lantern spent to open a dark room. ----
export function lightStore(state) {
  if (!hasItem(state, 'lentera')) return { ok: false, line: 'It is too dark in here. You need a lit lantern.' };
  if (state.flags.litStore) return { ok: false, line: 'The lantern already burns here.' };
  takeItem(state, 'lentera');
  setFlag(state, 'litStore');
  const first = solvePuzzle(state, 'light', 50);
  return { ok: true, first, line: 'The lantern blooms. A hundred masks stare back — and one shadow among them is Semar’s.' };
}

// ---- The final shadow play: three lines, in the order the story earned them. ----
export const PERFORM_LINES = [
  'Arjuna, the Voice was never yours to keep — nor mine to command.',
  'I carved no thank-you into your wood. Forgive the hands that made you.',
  'Sing with us, then. One voice, many shadows.',
];
export const PERFORM_WRONG = [
  'Give it back or I will burn this screen!',
  'A puppet should know its place.',
  'The Voice belongs to the loudest dalang.',
];
export function checkPerform(state, picked) {
  const correct = picked.length === PERFORM_LINES.length
    && picked.every((l, i) => l === PERFORM_LINES[i]);
  if (correct) {
    const first = solvePuzzle(state, 'perform', 200);
    return { ok: true, first, line: 'The screen glows. Arjuna kneels. The Voice leans in to listen.' };
  }
  return { ok: false, first: false, line: 'The screen darkens — those words are not the story’s. Try the kinder lines.' };
}

// Can the player enter the final hall? Puppets whole + gong found + phrase played.
export function canPerform(state) {
  return !!(state.flags.repairSolved && state.flags.gamelanSolved && hasItem(state, 'gong'));
}
