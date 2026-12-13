# glasshouse-of-thorns

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Gudril-cool/glasshouse-of-thorns/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Gudril-cool/glasshouse-of-thorns/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**Glasshouse of Thorns** — a complete roguelike deckbuilder in the browser. Climb 15 floors of a living glasshouse on a branching spire map (combat / elite / event / merchant / rest / treasure / boss), draft a deck from 36 cards across four interlocking archetypes (Thorn block-and-retaliate, Bloom draw-and-energy, Venom stacking poison, Sun strength-and-heavy-hits), read every enemy's intent bubble before it lands, collect 12 relics and potions, upgrade and prune cards, and prune the First Gardener on the crown. Death ends the run; victory raises Ascension for a harder climb. All art and sound are generated in code — no image or audio files, no network requests.

## Play

Open `game/index.html` in a desktop browser, or serve it:

```sh
node serve.ts   # http://localhost:8080
```

Click cards (or keys 1–9) to play them, click an enemy to target it, Tab cycles targets, E / Enter ends the turn, D inspects your deck. Every enemy shows its next intent above its head — plan around it.

## Structure

- `game/src/cards.js` — the 36-card pool, archetypes, drafting and pricing
- `game/src/enemies.js` — 11 enemies with intent patterns, elites and the boss
- `game/src/map.js` — branching 15-floor spire map generation
- `game/src/combat.js` — turns, energy, piles, statuses, card effects
- `game/src/relics.js` — relics, potions and strange events
- `game/src/art.js` — all canvas art: dome, hero, plant beasts, card illustrations
- `game/src/render.js` / `screens.js` — HUD, hand, intents, and every screen
- `game/src/audio.js` — procedural WebAudio sfx and ambient pad
- `main.ts` — hand-in program that writes the make.fun dossier

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
