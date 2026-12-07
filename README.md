[![best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/sultanalirfan/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/sultanalirfan/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)

# DALANG — 7 Painted Rooms, 9 Story Puzzles, 3 Endings: A Javanese Night-Market Shadow-Puppet Mystery

On the last night of the Sekaten night market in Yogyakarta, the shadow puppet
Arjuna steps out of the screen and steals the Voice of the Gamelan. You are
Laras, apprentice to the old dalang Ki Sastro. Win the Voice back before the
final show — kindly, if you can.

## How to play

Open `game/index.html` in a desktop browser (or `node serve.ts` and visit
http://localhost:8080). No network, no build step, no install.

- **Click a hotspot** — Laras walks there and uses it at once. Hovering a hotspot
  shows what it answers to.
- **Talk** to Bagas, Mbok Darmi and Ki Sastro. They remember whether you paid
  fairly, told the truth, listened — or interrupted. Memory changes their lines
  and decides which of the 3 endings you earn.
- **Collect and combine** 14 items (5 recipes). Gold thread + the torn Arjuna
  puppet, for example, is the only way to make him whole.
- **Solve 9 story puzzles**: an honest trade, a mask matched to its shadow, the
  four-note gamelan phrase, river lanterns in the order the riddle and the river
  itself reveal, a missing batik motif, a puppet repair, and the final shadow play.
- **Keys 1–9** select inventory items; **Esc** steps back from a puzzle.

## What is inside

- 7 painted rooms, each with one clear focal point (banyan + ferris wheel, the
  glowing wayang screen, the moon-road on the river, the great stage).
- 3 layered progression systems: NPC memory/trust (0–8), inventory crafting
  (14 items, 5 recipes), and a 9-puzzle story chain whose ending names the one
  action the market remembers before any rank or score.
- Synthesised gamelan sound (WebAudio, no audio files). All art is drawn in code.

## Structure

- `game/index.html` — the page
- `game/src/config.js` — rooms, items, NPCs, puzzles (world data)
- `game/src/state.js` — flags, inventory, NPC memory, trust, score
- `game/src/dialogue.js` — memory-aware NPC lines and choices
- `game/src/puzzles.js` — pure puzzle logic (testable in Node)
- `game/src/render.js` — painted scenes, characters, HUD, overlays
- `game/src/input.js` — pointer, hover cursor, walk-to-use
- `game/src/audio.js` — synthesised gamelan
- `game/src/shots.js` — deterministic screenshot staging presets
- `game/src/main.js` — game loop and action dispatch
- `main.ts` — hands the game in: copies `game/` + `screenshots/` to `/output`
  and writes `dossier.json` with the vendored make.fun library
- `serve.ts` — local static server for play-testing

## Tests

See `TEST_RESULTS.md`: full playthrough (win + lose paths), business-logic
self-test (state matrix, idempotent double-use, double-solve), zero-fail QA in a
clean directory, and a sandbox simulation as user `nobody`.
