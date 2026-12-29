# Scotty Run: source

`node build.mjs` joins these files, in number order, into the single page `../scotty-run.html`.
Edit here, never the built file. Everything is plain JavaScript in one shared scope, drawn in code on a
1600 x 960 canvas (T = 64 px tiles, 25 x 15 on screen). No images, no libraries, no network.

| File | Area |
|---|---|
| 10_core, 15_mechanics, 80_frame, 90_main | rules, physics, machinery, drawing order, main loop |
| 20_audio | sounds and music |
| 30_engine, 35_scenery | drawing toolkit, streamed layers, terrain |
| 40_scotty, 45_cast, 60_items | Scotty, enemies, coins, pickups, flags, particles |
| 51_doha 52_kigali 53_valley 54_miami 55_pittsburgh | one city each: level, scenery, terrain, boss |
| 70_screens | title, heads-up display, boarding pass, banners, game over, diploma |
| 85_lore | relic stories and scrapbook |
| 86_buggy | the Sweepstakes buggy race |
| 87_ending | commencement |

## Drawing toolkit (30_engine.js; read it first)
`lin/rad` gradients, `box disc poly line roundPath`, `glow skyGlow streakCloud cumulus`, `ridge hillPath windowGrid palmTree leafTree`,
`seeded(n)`, `alphaHex`, `haze`, `reflect`, `label(text,x,y,size,color,{font:FD|FB,align,outline,max})`, `sprite(key,w,h,paint)` + `putSprite`.
Fonts: FD (Lilita One, display) and FB (Fredoka 600, body). Prefix any new top-level name with your area (`dohaFalcon`), since scope is shared.

**Streamed painters** (`sky`, `layers[].paint`, `foreground[].paint`, `ground`, `platform`, `ice`, `decor`) are cached in 640 px slices and called again
for every slice, so they must be deterministic (`seeded`, never `Math.random`), and should skip out-of-sight work with `inView(g, x, width)`.
One slice of a whole city should paint in under 25 ms. **Live painters** (`layers[].live(x0, t)`, `props`, `over`, `mover`, ...) run every frame:
keep them light, build detailed things once with `sprite()`, avoid creating many gradients per frame, and honour `reducedMotion` (t is then 0).

## City format (`registerCity({...})`)
- `id name short subtitle airport`
- `rows`: 15 strings of equal length. `0` or `.` air, `1` ground, `i` icy ground, `2` platform (solid, 64 px thick), `3` coin, `4` ground enemy
  (alternates hopping clock and walking professor), `c` charger (dozes, winds up, dashes), `e` flyer (hovers about its tile), `5` goal or boss trigger,
  `6` shield (+2 lives), `7` bounce pad, `8` crumbling ledge (thin; falls after half a second, returns), `9` static hazard, `v` vent (blows up three tiles
  high, 80 of every 210 frames, with a warning), `R` relic (exactly three per city).
  Rows 13 and 14 must match. Ground may rise higher than row 13 but must be solid all the way down. Pits are gaps in rows 13 and 14.
- `movers: [{c, r, w, dc, dr, period, phase}]` thin platforms easing between two points (tiles; phase 0..1), or `path:'circle', radius`. Kept at `m.x m.y`.
- `drafts: [{c, r, w, h, lift}]` columns of rising air. `signs: [{c, lines:[heading, ...], hideFor}]`
  (a city's own `sign` painter receives `lines` untouched, so entries may carry extras such as a `paint` function). `checkpoints: [col, ...]` (default thirds).
- `props: [{c, y?, w, paint(g,t)}]` live things in the world, origin on the ground. `decor(g, width)` static world-space scenery behind the terrain, cached.
- `sky(g)`, `layers: [{f, y0, h, paint(g,w)} | {f, live(x0,t)}]` back to front, `foreground: [...]` drawn over Scotty (stay below y 900 or above y 80).
- A mover that travels 3 tiles or more up or down is a lift: it rests at both ends, never drops its rider, and picks up whoever stands where it lands.
  Let it come down to a hair above the floor (`r: 12.9` for ground at row 13), not level with it.
- Two signs mean the same in every city, so keep them free for this: **red outline with a white line inside = it hurts** (`dangerRing`, `dangerColumn`, drawn
  round every hazard and vent), **golden top edge = safe to stand on** (`safeEdge`, drawn on every block, platform, mover and crumbling ledge).
  Scenery must not have a bright line along its top.
- Machinery looks: `mover(g,w,t,m) crumble(g,w,t,wear) bouncer(g,t,squash) hazard(g,t) vent(g,t,state,clock) draft(g,w,h,t) sign(g,lines,w,h) ice`.
  Origins: mover and crumble top-left; bouncer, hazard and vent bottom-centre of the tile; draft top-left of its area.
- `surface: 'sand' | 'grass' | 'snow'` chooses what feet kick up; `splash: '#hex'` colours the splash of a pit.
- `ground(g,x0,x1,y,r,h)`, `platform(g,x0,x1,y,r)`, `wash rim shadow spark vignette vignetteStrength dust pit ambient enamel portrait(g)`
- `start()`, `tick()` run once per level and once per step for set pieces; keep any variables they change in `state: {}` (numbers only) so tools can rewind them.
- `boss: { name, title, hp, speed, cooldown, shotSpeed, glow, guard, paint(g,p), projectile(g,p), attack?(b), update?(b), stomped?(b), land?(b) }`.
  Helpers: `aimAtPlayer(speed, extra, spread, options)`, `bossShoot({vx, vy, gravity, bounces, w, h, life, kind})`, `b.vy = -14` jumps,
  `b.phase` is 2 at half health, `b.guard` makes stomps bounce off. `paint` gets `{t, hop, step, charge 0..1, rage, hurt, rim}`; origin at the feet, about 110 tall.
  Any attack you write must give at least 30 frames of warning. The core holds fire within 250 px of Scotty unless the boss says `near: true`,
  which is only for bosses whose every attack warns first; without it, players who stay close never see the special attacks.
- The last 17 columns are the boss arena: flat ground at row 13, nothing below row 9 in the last 13 before the goal. Goal about 3 columns from the end.

Extra screens: `STATES.name = { update, draw, tap?(x,y), menu?(go), music?, pads? }`. Between cities: `AFTER_LEVEL.miami = fn`, ending in `continueJourney()`.

## Relics and the scrapbook (85_lore)
`RELICS[cityId]` holds exactly three entries, in the order the player meets them from left to right:
`{ title, year, text, short, hint, sky: [top, bottom], art(g) }`. `text` is the card in the scrapbook, `short` the line shown on pick-up, `hint` the teaser
on an empty page. Every fact needs a source you have read (listed in SOURCES.md); keep dates and numbers exactly as the source gives them. What a visitor has found stays in their
browser (`localStorage`, keys starting `scottyRun.`), as does a saved run between cities.

## Jump numbers
Run 5.5 px a frame. Single jump rises 200 px (3 tiles) and carries about 280 px; double jump 360 px (5 tiles) and about 450 px. Bounce pad 385 px (6 tiles),
plus a double jump. Players are mostly newcomers: ask for a double jump over at most 4 tiles of gap, and give landing room.

## Tools (each builds its own private copy, so people can work side by side)
- `node tools/check.mjs doha` proves the level can be finished and every coin, shield and relic reached.
- `node tools/play.mjs doha 12 [--boss] [--sharp]` plays it with a clumsy, slow-reacting bot: finish rate, time, hits, where damage happens.
- `node tools/shots.mjs doha out/ 1400` photographs the whole level; `--eval "js" file.png [w h]` photographs any state.
- `node tools/regress.mjs` general rules that must always hold.
- `node tools/journey.mjs out/ 0 [seed] [--sharp] [--reload]` plays everything from the title to the diploma in mode 0 (Normal), 1 (Assist) or
  2 (Invincible), takes pictures on the way, and with `--reload` closes the page after two cities and goes on with Continue.

The tools need Node and Playwright with Chromium. Run `check` and `play` for a city you changed, and `regress` before publishing. A push to `main`
publishes `../scotty-run.html` as it is, so build it first and commit both.

## Modes, lives and grades (90_main)
Normal: 5 lives, letter grade. Assist: cannot die, at most a C. Invincible: flies with a shield, grade P. Modes may be changed on the way (pause, game over,
title); the gentlest one used decides the grade (`journeyMode()`). Passing a boss Pass/No-Pass makes the grade P. A retry after a game over gives 5 fresh
lives but rules out an A+. Relics (250 each) and the buggy race (up to 2,000) are extra credit: they add to the score, not to the total it is measured against.
