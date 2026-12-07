// DALANG — dialogue: what NPCs say, and how they remember you.
// One job only: lines and choices. Every NPC line that depends on memory reads the
// memory object; no line is ever the same twice when the player acted differently.

import { addTrust, giveItem, takeItem, hasItem, solvePuzzle } from './state.js';

export function startDialogue(state, speaker, lines, choices = null) {
  state.dialogue = { speaker, lines, idx: 0, choices };
}

export function advanceDialogue(state) {
  const d = state.dialogue;
  if (!d) return;
  if (d.idx < d.lines.length - 1) d.idx += 1;
  else if (d.choices) {
    // Stay on the last line until a choice is picked.
  } else {
    state.dialogue = null;
  }
}

export function currentLine(state) {
  const d = state.dialogue;
  if (!d) return null;
  return { speaker: d.speaker, text: d.lines[d.idx], last: d.idx === d.lines.length - 1, choices: d.idx === d.lines.length - 1 ? d.choices : null };
}

// ---- Bagas, the lantern seller (market) ----
export function talkBagas(state) {
  const m = state.memory.bagas;
  if (hasItem(state, 'lentera')) {
    if (m.haggled && !m.hintGiven) {
      startDialogue(state, 'Bagas', [
        'You haggled me down to two coins, remember? A lantern seller remembers.',
        'Still — the river lanterns like an order. Sunrise first, like a red dawn. The moon itself goes last. That much is free.',
      ]);
      m.hintGiven = true;
      addTrust(state, 0);
    } else {
      startDialogue(state, 'Bagas', [
        'Your lantern burns bright, Laras. Keep it out of the rain and it will keep you.',
        'If the river asks for a gift, give jasmine. The river likes gifts.',
      ]);
    }
    return;
  }
  startDialogue(state, 'Bagas', [
    'Lentera, lentera! Paper lanterns, three coins each — bright enough to find a lost voice by.',
    'Three coins, fair price. No haggling under a full moon, eh?',
  ], [
    {
      text: 'Pay 3 coins, fair and square.',
      run(s) {
        takeItem(s, 'koin');
        giveItem(s, 'lentera');
        s.memory.bagas.paidFair = true;
        solvePuzzle(s, 'trade', 50);
        addTrust(s, 1, 'Paid Bagas fairly (+1 trust)');
        startDialogue(s, 'Bagas', ['A fair price for a fair light. Take it — and mind the dark storeroom. It eats light.']);
      },
    },
    {
      text: 'Haggle: “Two coins, friend.”',
      run(s) {
        takeItem(s, 'koin');
        giveItem(s, 'lentera');
        s.memory.bagas.haggled = true;
        solvePuzzle(s, 'trade', 50);
        addTrust(s, -1, 'Haggled Bagas down (−1 trust)');
        startDialogue(s, 'Bagas', ['...Two coins. Fine. But a lantern bought cheap burns cheap, remember that.']);
      },
    },
  ]);
}

// ---- Mbok Darmi, the coffee seller (warung / market stall) ----
export function talkDarmi(state) {
  const m = state.memory.darmi;
  if (!m.helped) {
    if (hasItem(state, 'gula')) {
      startDialogue(state, 'Mbok Darmi', [
        'Gula aren! You found it by the river? Child, you are a blessing in a sarong.',
        'Take this coffee — and the storeroom key. Ki Sastro’s masks are in there. Mind the dark.',
      ], [
        {
          text: 'Hand over the palm sugar.',
          run(s) {
            takeItem(s, 'gula');
            giveItem(s, 'kopi');
            giveItem(s, 'kunci');
            s.memory.darmi.helped = true;
            s.flags.hasKunci = true;
            solvePuzzle(s, 'sugar', 50);
            addTrust(s, 1, 'Helped Mbok Darmi (+1 trust)');
            s.flags.metDarmi = true;
            startDialogue(s, 'Mbok Darmi', ['Kunci gudang — yours. Light the room first, or the masks will only stare.']);
          },
        },
      ]);
      return;
    }
    startDialogue(state, 'Mbok Darmi', [
      'Laras! My coffee is bitter tonight — I am out of gula aren. No sugar, no customers, no key-lending.',
      'A cake of palm sugar fell by the river this morning. Bring it, and the storeroom key is yours.',
    ], [
      {
        text: '“Tell me the truth: Arjuna stole the Voice.”',
        run(s) {
          s.memory.darmi.toldTruth = true;
          addTrust(s, 1, 'Told Mbok Darmi the truth (+1 trust)');
          startDialogue(s, 'Mbok Darmi', ['The Voice, stolen? Then hurry, child. A stolen voice curdles faster than milk.']);
        },
      },
      {
        text: '“Nothing happened. Just need sugar.”',
        run(s) {
          startDialogue(s, 'Mbok Darmi', ['Hm. Your eyes say otherwise. Bring the sugar; we will talk after.']);
        },
      },
    ]);
    return;
  }
  if (!m.gaveKunci) {
    m.gaveKunci = true;
    startDialogue(state, 'Mbok Darmi', [
      'The key opens the mask storeroom behind Ki Sastro’s house. Take your lantern — it is dark as a closed eye in there.',
      'And Laras? When you find Arjuna — listen first. Puppets steal for a reason.',
      'One more thing, for the river: watch the lanterns already on the water. Gold rides just behind the sunrise.',
    ]);
    return;
  }
  startDialogue(state, 'Mbok Darmi', [
    'The coffee is sweet again, the market is loud again. Whatever you are chasing — chase it kindly.',
  ]);
}

// ---- Ki Sastro, the old dalang (stage / house) ----
export function talkSastro(state) {
  const m = state.memory.sastro;
  // Cross-NPC memory: telling Mbok Darmi the truth reaches Ki Sastro first.
  const truthWord = state.memory.darmi.toldTruth
    ? 'Mbok Darmi sent word — you told her the truth. Good. A dalang who lies to the market cannot hear the Voice. '
    : '';
  if (!m.listened && !m.interrupted) {
    startDialogue(state, 'Ki Sastro', [
      `${truthWord}Forty years I have held these puppets, Laras. Tonight Arjuna walked off my screen and took the Voice with him.`,
      'A puppet does not steal without a wound. Sit. Listen. The story is longer than the theft.',
    ], [
      {
        text: 'Sit down and listen to the whole story.',
        run(s) {
          s.memory.sastro.listened = true;
          s.flags.metSastro = true;
          addTrust(s, 1, 'Listened to Ki Sastro (+1 trust)');
          startDialogue(s, 'Ki Sastro', ['Arjuna was my first puppet. I carved him when my own teacher died — I never once said thank you to the wood. The Voice heard that silence. Now go: the gamelan phrase is kenong, gong, kempul, bonang. Play it true.']);
        },
      },
      {
        text: '“No time — just tell me where the Voice is.”',
        run(s) {
          s.memory.sastro.interrupted = true;
          s.flags.metSastro = true;
          addTrust(s, -1, 'Interrupted Ki Sastro (−1 trust)');
          startDialogue(s, 'Ki Sastro', ['...The young always run. The phrase is kenong, gong, kempul, bonang. Go, then. The Voice will judge your hurry.']);
        },
      },
    ]);
    return;
  }
  if (m.listened && !m.gaveSurat && hasItem(state, 'batik')) {
    m.gaveSurat = true;
    giveItem(state, 'surat');
    addTrust(state, 1, 'Ki Sastro trusts Laras with his letter (+1 trust)');
    startDialogue(state, 'Ki Sastro', [
      'You carry the batik I wove for my teacher. Then you are ready for this letter.',
      'It says only: the Voice answers a true apology. Read it before the final play.',
    ]);
    return;
  }
  startDialogue(state, 'Ki Sastro', [
    'The gamelan phrase, once more: kenong, gong, kempul, bonang. Play it at the screen and the puppets will answer.',
    'And remember — Arjuna is not your enemy. He is your first audience.',
  ]);
}
