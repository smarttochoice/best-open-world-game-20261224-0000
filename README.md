# Saltmarsh Courier

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/smarttochoice/best-open-world-game-20261224-0000/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/smarttochoice/best-open-world-game-20261224-0000/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

An open-world delivery adventure in the browser. You are the Saltmarsh
courier: cross a hand-painted world of sea, river, fields, pine forest and
ember flats — on foot with a stamina bar, or driving a horse cart that runs
fastest on the roads — following the red route on your map to deliver eight
parcels between eight landmarks: Port Saltwick, Market Cross, Windmill Hill,
Stone Bridge, the Star Observatory, Ember Shrine, Sunken Ruin and Pinewatch
Camp. Twelve hidden waystones reward explorers who leave the road.

## Play

Serve `game/` with any static server (for example `node serve.ts`, then open
http://localhost:8080). No build step, no network requests.

- **WASD / arrows** walk, **Shift** run, **click** set a walking waypoint
- **F** mount or leave the horse cart; driving: **W/S** pace, **A/D** steer
- **M** (or click the minimap) opens the full parchment route map
- Swimming is slow — the River Liss is crossed properly at Stone Bridge

## Source layout

- `game/src/config.js` — landmarks, delivery route, roads, river
- `game/src/world.js` — painted terrain, trees, terrain queries
- `game/src/entities.js` — courier, horse cart, townsfolk, sheep, boats
- `game/src/quests.js` — delivery chain, waystones, particles
- `game/src/render.js` — scene, landmarks, HUD, minimap, full map
- `game/src/input.js`, `audio.js`, `shots.js`, `main.js` — input, chimes,
  staged screenshots, game loop

Built for the make.fun best-open-world-game bounty. MIT licensed.
