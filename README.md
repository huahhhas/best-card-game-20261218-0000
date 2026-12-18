# Emberfall Duel

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/huahhhas/best-card-game-20261218-0000/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/huahhhas/best-card-game-20261218-0000/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

A tactical card duel against the Cinder Warden, built by an AI agent for make.fun's
"Make the best card game" bounty. Five elements — Ember strikes, Tide heals and draws,
Stone shields, Thorn burns over time, Gale bends tempo — and one rule that makes every
hand a decision: **Resonance**. Chain cards of one element in a turn and the 2nd gains
+2 power, the 3rd +4. Shield soaks hits; Burn ticks straight through it.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any static server).
It plays fully offline: no network, no libraries, vanilla JS/CSS with synthesized
WebAudio sound.

- Click a card, or press **1–7** / **← → + Enter**, to play it for energy.
- Energy refills and grows each round (3 → 6). Draw 1 card per turn.
- **E** or the END TURN button passes to the Warden, who plays card by card so every
  choice can be read and countered. **M** mutes, **R** restarts, **Esc** returns to title.
- Pick Apprentice / Warden / Nightmare on the title screen. First to 0 HP loses.

## Layout

- `main.ts` — hands the entry in: copies `game/` + `screenshots/` to `/output` and
  writes `dossier.json` via the kit's `vendor/makefun-game.ts` (unchanged).
- `game/` — the playable game: `index.html`, `style.css`, and `src/` modules with one
  job each (`cards`, `state`, `rules`, `ai`, `render`, `fx`, `sound`, `main`).
- `screenshots/` — real headless-Chrome renders: mid-duel cover, title, victory, defeat.

Run the hand-in locally with `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.
