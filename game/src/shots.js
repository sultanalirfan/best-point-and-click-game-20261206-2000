// DALANG — screenshot staging: deterministic presets for the 4 screenshots.
// One job only: put the game into a photogenic, honest state for each shot.
// Every preset is a real game state (room, inventory, dialogue, overlay) — the shots
// are renders of the game itself, never composed images.

import { startDialogue } from './dialogue.js';
import { PERFORM_LINES, PERFORM_WRONG } from './puzzles.js';

export const SHOT_NAMES = ['cover', 'puzzle', 'ending', 'river'];

function base(state, room, inv, larasX) {
  state.room = room;
  state.inv = [...inv];
  state.larasX = larasX;
  state.targetX = null;
  state.pending = null;
  state.overlay = null;
  state.dialogue = null;
}

export function applyShot(state, name) {
  if (name === 'cover') {
    // Densest gameplay frame: market, Laras mid-scene, 3+ hotspots, dialogue, 4 items.
    base(state, 'market', ['koin', 'lentera', 'kopi', 'topeng'], 640);
    state.puzzlesSolved = 3;
    state.trust = 3;
    state.score = 350;
    startDialogue(state, 'Mbok Darmi', [
      'The key opens the mask storeroom behind Ki Sastro’s house. Take your lantern — it is dark as a closed eye in there.',
    ]);
  } else if (name === 'puzzle') {
    // The gamelan puzzle mid-play: two notes rung, two to go.
    base(state, 'stage', ['koin', 'lentera', 'arjuna', 'batik'], 480);
    state.puzzlesSolved = 5;
    state.trust = 4;
    state.score = 600;
    state.flags.metSastro = true;
    state.overlay = { type: 'gamelan', played: ['kenong', 'gong'] };
    state.lastLine = 'Kenong, gong… the phrase Ki Sastro taught me. Two more notes.';
  } else if (name === 'ending') {
    // The deepest moment: final performance, S-rank results screen with the score.
    base(state, 'balai', ['lentera', 'arjunaFixed', 'srikandi', 'gong', 'surat'], 640);
    state.puzzlesSolved = 9;
    state.trust = 7;
    state.score = 1150;
    state.ending = 'best';
    state.log = [
      'Puzzle solved: trade (+50)', 'Puzzle solved: mask (+100)', 'Puzzle solved: gamelan (+100)',
      'Puzzle solved: lantern (+100)', 'Puzzle solved: batik (+100)', 'Puzzle solved: repair (+150)',
      'Puzzle solved: perform (+200)', 'Paid Bagas fairly (+1 trust)', 'Listened to Ki Sastro (+1 trust)',
    ];
    state.overlay = { type: 'ending' };
  } else if (name === 'river') {
    // The river lantern puzzle: two lanterns released in their true order.
    base(state, 'river', ['lentera', 'melati', 'gula', 'kopi'], 700);
    state.puzzlesSolved = 4;
    state.trust = 4;
    state.score = 450;
    state.flags.hasMelati = true;
    state.overlay = { type: 'lantern', released: ['red', 'gold'] };
    state.lastLine = 'Sunrise first, then harvest gold… the riddle is a recipe for light.';
  } else {
    return false;
  }
  return true;
}

// The perform overlay's shuffled pool: 3 true lines + 3 wrong ones, fixed order so
// screenshots are reproducible (the shuffle is a fixed interleave, not random).
export function performPool() {
  return [
    PERFORM_LINES[0], PERFORM_WRONG[0], PERFORM_LINES[1],
    PERFORM_WRONG[1], PERFORM_LINES[2], PERFORM_WRONG[2],
  ];
}
