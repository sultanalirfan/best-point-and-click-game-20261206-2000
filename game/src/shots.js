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
    // The cover states the central mystery, not a destination: the Voice is
    // stolen, the final show is tonight, and kindness is the stated way back.
    base(state, 'market', ['koin', 'lentera', 'kopi', 'topeng'], 640);
    state.puzzlesSolved = 3;
    state.trust = 3;
    state.score = 350;
    startDialogue(state, 'Mbok Darmi', [
      'Arjuna walked off the screen tonight and took the Voice of the Gamelan with him. Find him, Laras — before the final show, and kindly, if you can.',
    ]);
  } else if (name === 'puzzle') {
    // The signature puzzle, mid-decision: the final shadow play, one true line
    // already chosen, the unkind lines still on the table. The objective is
    // visible (three true lines, in the order the story earned them) and the
    // context is in the inventory: Arjuna whole, the small gong found.
    base(state, 'balai', ['lentera', 'arjunaFixed', 'srikandi', 'gong', 'surat'], 640);
    state.puzzlesSolved = 8;
    state.trust = 6;
    state.score = 950;
    state.flags.canPerform = true;
    state.flags.repairSolved = true;
    state.flags.gamelanSolved = true;
    state.memory.sastro.listened = true;
    state.memory.bagas.paidFair = true;
    state.overlay = { type: 'perform', picked: [PERFORM_LINES[0]], pool: performPool() };
    state.lastLine = 'Three true lines, in the order the story earned them. Arjuna is whole, the gong is found — now choose the words kindly.';
  } else if (name === 'ending') {
    // The deepest moment: the ending leads with what the market remembers —
    // sitting down and listening — and the rank is a small footnote.
    base(state, 'balai', ['lentera', 'arjunaFixed', 'srikandi', 'gong', 'surat'], 640);
    state.puzzlesSolved = 9;
    state.trust = 7;
    state.score = 1150;
    state.memory.sastro.listened = true;
    state.memory.bagas.paidFair = true;
    state.memory.darmi.toldTruth = true;
    state.memory.darmi.helped = true;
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
    state.lastLine = 'Sunrise first, the moon itself last… and gold rides just behind the sunrise — the river shows its own order.';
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
