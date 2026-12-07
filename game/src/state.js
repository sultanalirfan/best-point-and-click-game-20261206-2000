// DALANG — game state: flags, inventory, NPC memory, trust, score.
// One job only: hold the truth of a playthrough and change it through small, testable
// functions. No rendering, no input, no dialogue text lives here.

import { ITEMS } from './config.js';

export function newGame() {
  return {
    room: 'market',
    larasX: 640,
    targetX: null, // walking target; null = standing still
    pending: null, // hotspot action queued to fire when Laras arrives
    facing: 1,
    inv: ['koin'],
    selected: null, // selected inventory item id, for use/combine
    flags: {}, // puzzle + story flags, e.g. { maskSolved: true }
    memory: {
      bagas: { paidFair: false, haggled: false, hintGiven: false },
      darmi: { helped: false, toldTruth: false, gaveKunci: false },
      sastro: { listened: false, interrupted: false, gaveSurat: false },
    },
    trust: 0, // 0..8; gates the ending
    puzzlesSolved: 0,
    score: 0,
    dialogue: null, // { speaker, lines: [], idx, choices: [] | null }
    overlay: null, // open puzzle overlay, e.g. { type: 'mask', ... }
    ending: null, // 'best' | 'mid' | 'worst'
    log: [], // story beats, newest last (shown in the results screen)
    startedAt: Date.now(),
  };
}

export function hasItem(state, id) {
  return state.inv.includes(id);
}

export function giveItem(state, id) {
  if (!hasItem(state, id) && ITEMS[id]) {
    state.inv.push(id);
    return true;
  }
  return false;
}

export function takeItem(state, id) {
  const i = state.inv.indexOf(id);
  if (i >= 0) state.inv.splice(i, 1);
  return i >= 0;
}

export function addTrust(state, n, why) {
  state.trust = Math.max(0, Math.min(8, state.trust + n));
  if (why) state.log.push(why);
}

export function addScore(state, n, why) {
  state.score += n;
  if (why) state.log.push(why);
}

// Mark a puzzle solved exactly once. Returns true only on the first solve, so a
// double-click or a replayed action can never pay the score twice (idempotency).
export function solvePuzzle(state, key, points) {
  const flag = `${key}Solved`;
  if (state.flags[flag]) return false;
  state.flags[flag] = true;
  state.puzzlesSolved += 1;
  state.score += points;
  state.log.push(`Puzzle solved: ${key} (+${points})`);
  return true;
}

export function flagOn(state, key) {
  return !!state.flags[key];
}

export function setFlag(state, key) {
  state.flags[key] = true;
}

// The final gate: which ending the playthrough earned.
export function endingFor(state) {
  if (state.trust >= 6) return 'best';
  if (state.trust >= 3) return 'mid';
  return 'worst';
}

export function rankFor(state) {
  if (state.puzzlesSolved >= 9 && state.trust >= 6) return 'S';
  if (state.puzzlesSolved >= 7) return 'A';
  if (state.puzzlesSolved >= 4) return 'B';
  return 'C';
}
