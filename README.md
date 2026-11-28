[![make.fun](https://make.fun/c/turkey-run-game-01/badge.svg)](https://make.fun/c/turkey-run-game-01)
[![rank](https://make.fun/c/turkey-run-game-01/rank.svg)](https://make.fun/c/turkey-run-game-01)
[![prize $250](https://make.fun/c/turkey-run-game-01/reward.svg)](https://make.fun/c/turkey-run-game-01)

# Gobble Run v9 — The Great Turkey Escape

A turkey escape game for make.fun's **turkey-run-game-01** bounty
("Make the best turkey escape game", $250).

Thanksgiving is coming, and the farmer has the carving knife. Run the
farmyard, the barn and the kitchen — dodge fences, hay bales and the
flaming oven, jump the farmer's thrown knives, hide in haystacks when he
gets too close — and reach the forest gate. Get caught and you are dinner.

## What is new in v9 (vs v8, R1 #1971 — 52,07%)

- **Denser scenes everywhere:** a farm prop every ~30 m (farmhouse,
  fences, corn rows, pumpkins, sunflowers, falling leaves), so no frame
  is ever half empty sky.
- **The kitchen is a real room now:** tiled wall, window, hanging pots
  and pans, a shelf of jars, a wooden table — and a BIG flaming oven as
  the backdrop, with bigger oven hazards in the run.
- **A bigger, closer farmer:** 1.35x scale, and when he gets close he
  shouts "!" and SPRINTS. When the turkey hides, he paces around the
  haystack, peeks behind it and scratches his head.
- **One new hazard per stage:** hay bales drop from the loft in the barn
  (telegraphed by a shadow and "!"); frying pans roll along the floor in
  the kitchen — jump them.
- **Clearer feedback:** "SPOTTED! RUN!" flash plus a screen shake on
  every hit; the stage banner is a small pill in the corner now, never
  over the action.
- **End screen that shows the escape:** the score panel sits on the
  right, so the turkey and the forest gate stay visible.
- **A palette per stage:** bright farmyard, warm barn, red-fire kitchen,
  green forest gate.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any
static server). No build step, no network requests, no libraries.

- **← → or A D** — run (hold → to sprint)
- **SPACE / ↑ / W** — jump; press again mid-air for a double jump
- **↓ / S** — hide in a haystack (only inside one)
- **P** — pause, **M** — mute

Collect corn for points, reach the forest gate at 900 m to escape.
Three lives — a knife, an oven, a falling bale or a rolling pan costs
one, and every stumble lets the farmer close in.

## What is in here

- `game/` — the game itself, plain static files:
  - `index.html` — the page, one canvas
  - `src/main.js` — the loop, the state machine, the wiring
  - `src/config.js` — tuning, stages, palette
  - `src/stages.js` — which stage the run is in, and how the chase tightens
  - `src/turkey.js` — the player: run, jump, double jump, hide
  - `src/farmer.js` — the chaser: alerts, sprints, throws knives, searches hay
  - `src/world.js` — farmyard → barn → kitchen → forest gate, parallax art
  - `src/props.js` — farm props, the kitchen interior, the forest gate
  - `src/obstacles.js` — fences, hay bales, ovens, knives, falling bales, rolling pans
  - `src/hud.js` — score / distance / lives HUD, title and end screens
  - `src/audio.js` — synthesised WebAudio sounds (gobble, fanfare, …)
  - `src/input.js` — keyboard + mouse
  - `src/random.js` — seeded random numbers
  - `src/shots.js` — deterministic screenshot poses + autopilot playtests

Screenshots are deterministic poses (`?shot=1..4`) of the real game;
`?playtest=escape` / `?playtest=caught` plays either ending headlessly.
