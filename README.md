# Spot the Seven

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/mink0000yy-art/spot-the-seven/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/mink0000yy-art/spot-the-seven/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

Built for make.fun's [“Make the best spot the difference game” bounty](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400).

*A spot-the-difference atelier.* Two paintings hang side by side — near twins.
Seven quiet differences hide between them. Can your eye find them all?

![Level 1 — Dusk Harbor Town](screenshots/01-harbor-in-progress.jpg)

## Play

```sh
node main.ts          # Node 22+, no dependencies, no build step
# → http://localhost:3000
```

Or simply open `game/index.html` in any browser. The game is a single
self-contained file: **zero network requests, zero external assets**, fully
offline.

## The paintings

| # | Scene | Mood |
|---|-------|------|
| 1 | **Dusk Harbor Town** | A lighthouse, cottages and sailboats under a rose-and-amber sky |
| 2 | **The Forest Café** | A timber café in bright morning sun, string lights, toadstools — and a cat |
| 3 | **Moonlit Alpine Lake** | Snow peaks, a lantern-lit dock, fireflies and a deer |

Each painting carries a **pool of twelve** possible differences — a colour
changed, an object vanished or appeared, something shrank, drifted, or went
dark — and every hunt draws **seven of them at random** (seeded, so a hunt
is reproducible from its seed). Restarting re-deals a fresh seven: no two
visits hide the same set.

## How to play

- **Click either painting** where the twins disagree. A hit is ringed in a
  glowing gilded halo with a star badge on both canvases, with a chime and a
  burst of golden stardust.
- **The gallery magnifier**: press `M`, click the Magnifier button, right-click
  or long-press a painting to raise a gilded 1.8× loupe that follows your
  cursor (or the keyboard reticle) and repaints the paintwork beneath it.
- **UV inspection mode**: press `U` (or the UV Inspect button) to dim both
  paintings under a deep-blue conservation veil; a radial pool of light
  follows your cursor or the keyboard reticle at the same spot on each
  twin, while differences already found stay lit above the veil.
- **A cold–hot reticle**: the cursor / keyboard reticle breathes faster
  and glows ever more golden as it nears a still-hidden difference —
  follow the heat, then click to judge.
- **A miss costs five seconds** and shakes the frame — guessing is expensive.
- The clock, your misses and **seven gilded progress gems** keep score: each
  find lights another gem. Finish fast and clean to earn **three stars**.
- **Three hints** per painting: a shimmering golden ring betrays one hiding
  place (but hints dim your star rating).
- **Keyboard play**: arrow keys move the golden reticle (hold `Shift` to stride),
  `Enter` judges, `H` spends a hint, `M` raises/lowers the magnifier,
  `U` lights/douses the UV inspection lamp.
- Level tabs track completed paintings with a ✓ and show each painting's
  **gallery best** — highest stars and fastest finish, kept in `localStorage`
  and updated whenever you complete a hunt. The board is responsive — on
  narrow screens the twins stack vertically, under slowly drifting golden dust.

![Level 2 — The Forest Café](screenshots/02-forest-cafe.jpg)
![Level 3 — UV inspection mode](screenshots/03-alpine-lake.jpg)
![Victory — three stars](screenshots/04-victory.jpg)

## How it works

Every scene is **painted procedurally on `<canvas>`** — gradients, silhouettes,
reflections, glow and deterministic pseudo-random stars and waves (seeded, so
both twins share every sparkle). There are no image files at all.

The code is organised as a small **SceneGraph**: each painting binds one
painter function to a **MutationPool** of twelve possible alterations. A
**SeededRNG** (mulberry32) draws seven mutations per hunt; the painter runs
twice — once untouched, once with the drawn set switched on. A shared
finishing pass adds a diagonal wash of gallery light, `shadowBlur` glows and
a whisper of canvas grain, identical for both twins. Clickable hotspots are
declared in the pool beside the painting code, so what you see is precisely
what is judged — no invisible or phantom differences. `scripts/pixel-test.mjs`
renders every pool mutation alone and verifies it changes pixels inside its
hotspot.

Sound is synthesized live with the WebAudio API (chimes, a soft miss-thud, a
victory arpeggio); no audio files either.

```
game/index.html   the entire game — markup, styles, painters, logic
main.ts           zero-dependency static server (Node built-ins only)
screenshots/      real captures of the game in play
```

Demo states for screenshots are built in: `?level=2`, `?level=1&found=3`,
`?level=3&seed=12345&lens=1`, `?level=1&win=1`.

## License

MIT — see [LICENSE](LICENSE).
