# How we work together (temporary file, removed before release)

- Work in /home/user/cmuq-games/demos/scotty-run-src. Read README.md in full, then 30_engine.js, 35_scenery.js and 15_mechanics.js, then your own files.
- **Edit only the files you own.** If another area must change, find a way inside your own file first; otherwise put the exact change you need
  in your final report under "Needs from others". Do not run git commands that change anything.
- Ten people build from this folder at once. Never leave a broken file in it: edit a copy in your scratch folder
  (/tmp/claude-0/s/006532525554/scratchpad/tour/<your area>), run `node --check`, then copy it over in one step. If a build fails because of
  someone else's file, wait 20 seconds and try again.
- The machine has 4 cores for everyone: at most one browser script at a time each, and keep every script under about a minute.
- LOOK at your work: take screenshots with tools/shots.mjs, open them at full size, zoom into crops, and keep improving. The bar is a game
  people would believe came from a professional studio. Match the existing style: smooth shapes, gradients, light from one side, haze with distance,
  warm wit. No blocky pixel art, no placeholder shapes left behind.
- Scotty, enemies, coins and hazards must read instantly against your scenery. Anything decorative must not look like a platform or an enemy.
- Tone: affectionate and funny, for students, staff and families. Respect every culture shown. No real brand logos, no politics, no donors,
  no real people beyond the three existing bosses (Fuad, Dudley, Mike Trick), who should look good-humoured. Facts must be true: if you state one, check it.
- Text players read is short, plain and correct. Newcomers must succeed; experts should find something extra.
- Finish only when your checks pass and you have looked at everything you made. Report in under 350 words: what you built, the check and play
  numbers, anything unfinished, and "Needs from others".

---

## Round two: checking each other

You review an area somebody else built. Fresh eyes are the point: you are its first real player, then its art director, then its proofreader.

**How to review**
1. **Play it.** Drive the real game in Chromium with key presses (`tools/play.mjs`, `tools/check.mjs` and `tools/shots.mjs` help, but also write your own short run that walks the level and stops where something looks odd). Try to break it: walk back, stand still, fall in every pit, jump at walls, die to the boss, pause, resize, touch controls at 844x390 and 390x844, reduced motion.
2. **Look at it.** Photograph every screenful at 1600x960, zoom into anything doubtful at deviceScaleFactor 2, and look at frames in motion (three or four frames apart), not only still ones. Seams, floating or sunken objects, things drawn over the player, unreadable or clipped text, a coin nobody can see, platforms that read as scenery or scenery that reads as a platform, popping at screen edges.
3. **Read it.** Every sign, name and joke: spelling, facts, tone, and nothing a person from that place would find careless.
4. **Judge the fun.** Where is it dull, unfair, or confusing for someone who never plays games? Say what you would change.

**How to report**
- Send the owner ONE message with SendMessage: numbered findings, worst first, each with where (column or screen), what happens, how you know (a picture path or a measurement), and a suggested fix. Only things you confirmed yourself. No padding: if it is good, say so and stop.
- Save the same list as `/tmp/claude-0/s/006532525554/scratchpad/tour/reviews/<area>.md`.
- Never edit the owner's files.

**When you receive a review of your own area**
- Fix what is right, decline what is not (say why in one line), re-run `check`, `play` and your own look at the changed places, then add a line under each finding in that review file: FIXED / DECLINED and the reason.

**Your turn ends** when your own review is sent AND you have dealt with any review that has already reached you. If a review reaches you later you will be woken for it. Final report to the lead: at most 15 lines.

Machine is shared: at most two browsers at a time each, scripts of about a minute, split long ones. Do not commit: the lead does that.
