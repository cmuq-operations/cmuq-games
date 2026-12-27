// Pictures of a city along its whole length, or of any screen.
// node tools/shots.mjs <city> [out-dir] [step]          strips of the level every <step> px (default 1400)
// node tools/shots.mjs --eval "<js>" out.png [w h]      run js, wait, photograph (touch layout if w < 1100)
import { build, launch, open } from './lib.mjs';
import { mkdirSync } from 'fs';
const [a, b, c, d, e] = process.argv.slice(2);
const file = build(), br = await launch();
if (a === '--eval') {
  const w = +(d || 1600), h = +(e || 960);
  const p = await open(br, file, w < 1100 ? { viewport: { width: w, height: h }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : { viewport: { width: w, height: h } });
  await p.evaluate(b); await p.waitForTimeout(700); await p.screenshot({ path: c }); console.log(c, p.errors);
} else {
  const out = b || '.'; mkdirSync(out, { recursive: true });
  const p = await open(br, file, { frozen: true });
  const n = await p.evaluate(id => { startLevel(ROUTE.indexOf(id)); gameState = 'playing'; irisStart = -99; shownState = 'playing'; return LEVEL_W * T - W; }, a);
  for (let x = 0, i = 0; ; x += +(c || 1400), i++) {
    const cam = Math.min(x, n);
    const ms = await p.evaluate(cam => {
      for (let k = 0; k < 40; k++) { levelClock++; frameCount++; moveMovers(); }
      camera.x = cam; let col = findGround(Math.min(LEVEL_W - 3, Math.floor(cam / T) + 9)); player.x = col * T; player.y = (groundRow(col) || 13) * T - 56; player.onGround = true;
      const t = performance.now(); draw(); ctx.getImageData(0, 0, 1, 1); return Math.round(performance.now() - t);
    }, cam);
    await p.screenshot({ path: `${out}/${a}_${String(i).padStart(2, '0')}.png` });
    console.log(`${a}_${String(i).padStart(2, '0')}.png camera.x=${cam} (columns ${Math.floor(cam / 64)}-${Math.floor(cam / 64) + 25}) first draw ${ms}ms`);
    if (cam >= n) break;
  }
  console.log('errors:', p.errors);
}
await br.close();
