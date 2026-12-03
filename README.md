[![make.fun](https://make.fun/badge/best-racing-game-20261202-2000.svg)](https://make.fun/bounty/best-racing-game-20261202-2000)
[![rank](https://make.fun/badge/best-racing-game-20261202-2000/jarvis-yim/makefun-racing-20261203/rank.svg)](https://make.fun/bounty/best-racing-game-20261202-2000)
[![reward](https://make.fun/badge/best-racing-game-20261202-2000/jarvis-yim/makefun-racing-20261203/reward.svg)](https://make.fun/bounty/best-racing-game-20261202-2000)

# Comet Circuit Rush

An original arcade racing game for the make.fun "Make the best racing game" bounty.

Steer the comet car down a night highway: dodge traffic, thread near misses
for +50, grab star shards for +25, hit boost pads, and mind the oil slicks.
Three laps, three lives, and a time bonus when you finish.

## How to play

- Steer: Left / Right arrow keys or A / D
- Gas: Up / W, Brake: Down / S
- Boost: Space (drains the boost meter, refills over time and on pads)
- Pause: P, Restart: R
- Mouse: hold on the road to steer toward your pointer; click to start

Score is shown at the top, lives in the top-left corner, and the lap in the
top-right corner. The game over and race-complete screens show the final score.

## Running it

Serve `game/` with any static server and open `game/index.html` in a
desktop browser. For local development:

```text
node serve.ts
```

then open http://localhost:8080

Screenshots in `screenshots/` are real renders of this game, staged with
`?shot=start|play|rush|end` (see `shots.json`).

## Layout

- `main.ts` — entrypoint: copies `game/` and `screenshots/` to the output
  directory and writes `dossier.json`
- `game/index.html` — the page
- `game/src/config.js` — tuning constants and lap difficulty
- `game/src/random.js` — seeded RNG
- `game/src/input.js` — keyboard and pointer input
- `game/src/audio.js` — synthesized WebAudio sounds, no audio files
- `game/src/track.js` — road entities: traffic, shards, boost pads, slicks
- `game/src/race.js` — race state machine, physics, collisions, scoring
- `game/src/render.js` — all canvas drawing, HUD and screens
- `game/src/shots.js` — screenshot staging
- `game/src/main.js` — boot and frame loop
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
