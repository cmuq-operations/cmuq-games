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
