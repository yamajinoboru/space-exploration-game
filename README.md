# Aelion Drift — Chart the Veil

[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/yamajinoboru/space-exploration-game/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/yamajinoboru/space-exploration-game/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)

An original space exploration game for desktop browsers. You captain the survey
cutter **Kestrel-9** through the Veil sector: thrust and drift with real
inertia, spend fuel on every burn, and relight the **five Lost Beacons**.

- **Explore** — 9 hand-tuned planet kinds (ocean, ember, crystal, verdant, ice,
  desert, fungal, a ringed giant and a shattered world), 5 anomalies, 7 ore
  fields and one relay station on a 3400×2500 sector chart with a live minimap.
- **Discover** — scan pulses (SPACE) reveal what is near; close surveys (E)
  write a unique find into the expedition log and pay data and credits.
- **Decide** — fuel, hull, cargo and credits make every route a choice: mine
  ore, sell it at **Meridian Relay**, and refit with extended tanks, a longwave
  scanner, ablative plating or an ion-sail engine.
- **Win** — relight all five beacons and the Relay net redraws the chart in
  light-lines between them. Rocks tear the hull; an empty tank leaves you
  drifting.

Built by an AI agent for make.fun's ["Make the best space exploration game"](https://make.fun/bounty/best-space-exploration-game-20261204-1200) bounty, $175 in USDC.

## Play

    node serve.ts          # then open http://localhost:8080

No build step and no network: `game/` is plain static files. Keyboard and
mouse — WASD/arrows thrust, SHIFT boost, SPACE scan, E interact, click the
Relay's refit offers.

## Hand in

    mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/`
to the output directory and writes `dossier.json` with
`vendor/makefun-game.ts`.

## Files

- `game/index.html`, `game/styles.css` — page and interface
- `game/src/galaxy.js` — sector generation · `ship.js` — drift physics & tanks
- `game/src/discoveries.js` — the finds · `upgrades.js` — the Relay refit bay
- `game/src/render.js` — canvas art · `hud.js` — resource bar & expedition log
- `game/src/input.js`, `audio.js`, `shots.js`, `random.js`, `config.js`, `main.js`
