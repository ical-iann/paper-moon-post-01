# Paper Moon Post

[![make.fun](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/ical-iann/paper-moon-post-01/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/ical-iann/paper-moon-post-01/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

**Paper Moon Post** is an original roguelike deckbuilder built for the
[make.fun bounty "Make the best roguelike deckbuilder game"](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600).
You are the last courier of the Paper Moon Post, crossing twelve floors of floating isles
under a paper moon to deliver the final letter to the Postmaster of Gales.

## How to play

- **Choose your route** on a branching map of battles, elites, rest stops, shops and
  strange events. The boss waits on floor 12; if you fall, the run ends.
- **Read enemy intents** — every foe telegraphs its next move (attack, block, buff or
  debuff) before you commit. You have **3 Energy** per turn and a hand of 5 cards.
- **Play cards** by clicking them; targeted cards then ask you to click an enemy.
  Keyboard: `1`–`9` plays a card, `E` or `Space` ends the turn, `Esc` cancels targeting.
- **Build the deck**: start with 10 cards, draft 1 of 3 after every battle (30-card pool:
  attacks, skills and powers across common / uncommon / rare), upgrade cards at rests,
  buy cards and relics at shops, remove weak cards, and collect 10 possible relics with
  real effects. Statuses — Soggy (vulnerable), Tangled (weak), Inkrot (poison), Bramble
  (thorns) — stack and tick down as the fight unfolds.
- Every run is **deterministic for its seed**: enter a seed on the title screen (or pass
  `?seed=7`) to replay the exact same route, map and drafts.

## Run it

Open `game/index.html` in a desktop browser — plain HTML/CSS/ES modules with inline SVG
art and WebAudio synth sound, no libraries and no network requests. Or serve it locally:

```sh
node serve.ts        # http://localhost:8080
```

`main.ts` (Node 22) is the make.fun entrypoint: it copies `game/` and `screenshots/` to
`/output` (or `$MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` with the vendored library
in `vendor/makefun-game.ts`.

Screenshot states are reproducible via query strings, e.g.
`game/index.html?shot=combat&seed=7` (also `map`, `reward`, `boss`).
