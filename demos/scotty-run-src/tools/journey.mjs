// Plays the whole journey as a visitor would: title, five cities, bosses, buggy race, commencement, diploma.
// node tools/journey.mjs <out folder> [mode 0|1|2] [seed] [--sharp] [--reload]
//   --reload: after the second city the page is reloaded and the journey goes on with Continue
// Menus are worked with real key events; in play a slow-reacting bot decides. Takes a picture every few seconds and at every change of screen,
// and reports what happened, how long everything took and any page error.
import { build, launch, open } from './lib.mjs';
import { mkdirSync, writeFileSync } from 'fs';
const args = process.argv.slice(2), plain = args.filter(a => !a.startsWith('--'));
const out = plain[0] || 'journey', mode = +(plain[1] || 0), seed0 = +(plain[2] || 1), sharp = args.includes('--sharp'), reload = args.includes('--reload');
mkdirSync(out, { recursive: true });
const brain = ([mode, seed0, sharp]) => {
  muted = true; renderScale = 0.6; canvas.width = W * 0.6; canvas.height = H * 0.6; let seed = seed0 * 7919 + 17; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; Math.random = rnd;
  const quiet = ['playSound', 'spawnParticles', 'dust', 'popText', 'animateScotty', 'updateFireworks', 'foundRelic'], real = { playSound, spawnParticles, dust, popText, animateScotty, updateFireworks, foundRelic };
  const hush = on => { const f = () => {}; playSound = on ? f : real.playSound; spawnParticles = on ? f : real.spawnParticles; dust = on ? f : real.dust; popText = on ? f : real.popText; animateScotty = on ? f : real.animateScotty; updateFireworks = on ? f : real.updateFireworks; foundRelic = on ? f : real.foundRelic; };
  const cell = (x, y) => Math.floor(x / 48) + ',' + Math.floor(y / 48), L = l => l.map(o => ({ ...o }));
  const P = ['x', 'y', 'vx', 'vy', 'jumps', 'onGround', 'onIce', 'jumpBuffer', 'invincible', 'dead', 'deadTimer', 'facing', 'safeX', 'safeY', 'lifeTaken'];
  let keep = null;
  const snap = () => ({ p: P.map(k => player[k]), r: movers.indexOf(player.ride), rc: crumbles.indexOf(player.ride), g: [levelClock, lives, score, gameState, checkpointAt, bossDeathCount, frameCount, menuLock, levelIntroTimer, bossIntroTimer, assistBossHits, screenShake, camera.x], pn: usedPassNoPass.slice(), e: L(enemies), c: collectibles.map(o => o.collected), h: healthPickups.map(o => o.collected), rl: relics.map(o => o.collected), k: L(crumbles), b: boss && { ...boss }, bp: L(bossProjectiles), v: { ...(city().state || {}) } });
  const back = s => { P.forEach((k, i) => player[k] = s.p[i]); [levelClock, lives, score, gameState, checkpointAt, bossDeathCount, frameCount, menuLock, levelIntroTimer, bossIntroTimer, assistBossHits, screenShake, camera.x] = s.g; usedPassNoPass = s.pn.slice(); enemies = L(s.e); s.c.forEach((v, i) => collectibles[i].collected = v); s.h.forEach((v, i) => healthPickups[i].collected = v); s.rl.forEach((v, i) => relics[i].collected = v); s.k.forEach((v, i) => Object.assign(crumbles[i], v)); boss = s.b && { ...s.b }; bossProjectiles = L(s.bp); if (city().state) Object.assign(city().state, s.v); player.ride = s.r >= 0 ? movers[s.r] : s.rc >= 0 ? crumbles[s.rc] : null; levelClock--; moveMovers(); levelClock++; moveMovers(); };
  const act = (a, f) => { keys.ArrowLeft = a[0] < 0; keys.ArrowRight = a[0] > 0; keys.ArrowUp = !!a[3]; keys.ArrowDown = !!a[4]; pressed = a[1] && (f === 0 || f === a[2]) ? { Space: true } : {}; };
  const think = f => { const live = { particles, list: enemies }; keep = snap(); const s0 = seed; particles = []; hush(true); try { return f(); } finally { hush(false); back(keep); particles = live.particles; seed = s0; } };
  // How far from the goal is every spot of this city? Learned by exploring it without enemies
  let togo = new Map(), known = '';
  const learn = () => { if (known === city().id) return; known = city().id; togo = new Map(); think(() => {
    const was = gameMode; gameMode = 0; enemies = []; gameState = 'playing'; const edges = new Map(), seen = new Set(), B = []; let left = 0; const add = s => { const b = Math.floor(s.p[0] / 384); (B[b] = B[b] || []).push(s); left++; };
    const s0 = snap(); add(s0); const t0 = performance.now(), acts = []; for (const d of [1, -1, 0]) for (const j of [0, 1]) for (const n of [8, 20]) acts.push([d, j, 99, n]);
    while (left && performance.now() - t0 < 12000) {
      const n = B.filter(b => b && b.length), b = n[rnd() < 0.5 ? n.length - 1 - Math.floor(rnd() * Math.min(3, n.length)) : Math.floor(rnd() * n.length)], s = b.splice(Math.floor(b.length * rnd()), 1)[0]; left--;
      for (const a of acts) { back(s); const from = cell(player.x, player.y); let bad = false;
        for (let f = 0; f < a[3]; f++) { keys.ArrowUp = keys.ArrowDown = false; act([a[0], a[1], 99], f); updateMechanics(); updatePlayer(); if (gameState !== 'playing') break; if (player.dead || player.invincible > 0) { bad = true; break; } }
        if (bad) continue; const dest = gameState !== 'playing' ? 'goal' : cell(player.x, player.y); if (!edges.has(dest)) edges.set(dest, new Map()); const e = edges.get(dest); if (!e.has(from) || e.get(from) > a[3]) e.set(from, a[3]);
        if (dest === 'goal') continue; const k = [dest, Math.sign(Math.round(player.vx / 3)), Math.round(player.vy / 6), player.jumps, Math.floor(levelClock / 40) % 10].join(); if (!seen.has(k)) { seen.add(k); add(snap()); } } }
    togo.set('goal', 0); const q = [['goal', 0]]; while (q.length) { q.sort((a, b) => b[1] - a[1]); const [n, d] = q.pop(); if (togo.get(n) < d) continue; for (const [m, c] of edges.get(n) || []) if (!(togo.get(m) <= d + c)) { togo.set(m, d + c); q.push([m, d + c]); } }
    gameMode = was; }); };
  const cost = () => { let v = togo.get(cell(player.x, player.y)); if (v === undefined) for (let d = 1; d < 5 && v === undefined; d++) for (const [i, j] of [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [-1, 1]]) { v = togo.get(cell(player.x + i * d * 48, player.y + j * d * 48)); if (v !== undefined) { v += d * 12; break; } } return v === undefined ? 5000 : v; };
  const cands = []; for (const d of [1, -1, 0]) { cands.push([d, 0, 99]); for (const again of [99, 14, 24]) cands.push([d, 1, again]); }
  const LOOK = sharp ? 46 : 30, EVERY = sharp ? 9 : 17, SLIP = sharp ? 0.08 : 0.24;
  let plan = cands[0], at = -99, f = 0, tapAt = 0, last = '', cityAt = 0, bossAt = 0, hits = 0, falls = 0, wasLives = 5, wasDead = false;
  const log = [], times = [], key = code => { window.dispatchEvent(new KeyboardEvent('keydown', { code, key: code, bubbles: true })); window.dispatchEvent(new KeyboardEvent('keyup', { code, key: code, bubbles: true })); };
  const release = () => { for (const k of ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']) keys[k] = false; };
  const note = (what, more = {}) => log.push({ at: +(f / 60).toFixed(1), what, ...more });
  const shot = why => { const o = document.createElement('canvas'); o.width = 800; o.height = 480; const t = performance.now(); draw(); times.push(performance.now() - t); o.getContext('2d').drawImage(canvas, 0, 0, 800, 480); return [why, o.toDataURL('image/jpeg', 0.82)]; };
  // One slice of play: up to `n` frames, or until something worth a picture happens
  window.journey = (n = 240) => {
    const pics = [];
    for (let i = 0; i < n; i++) {
      const phase = gameState + (gameState === 'buggy' && buggy ? ':' + buggy.phase : '') + ':' + currentLevel;
      if (phase !== last) { // a new screen: look at it once it has settled
        if (gameState === 'playing' && !last.startsWith('bossFight')) { learn(); if (!last.startsWith('playing')) { cityAt = f; hits = falls = 0; } }
        if (gameState === 'bossFight' && !last.startsWith('passNoPass')) { note('city', { city: city().id, seconds: Math.round((f - cityAt) / 60), hits, falls, lives, score }); bossAt = f; hits = falls = 0; }
        if (gameState === 'levelComplete') note('city', { city: city().id, seconds: Math.round((f - cityAt) / 60), hits, falls, lives, score });
        if (gameState === 'bossDefeated') note('boss', { city: city().id, seconds: Math.round((f - bossAt) / 60), hits, falls, lives, score, pnp: usedPassNoPass[currentLevel] });
        if (['gameover', 'passNoPass', 'victory', 'buggy', 'commencement'].includes(gameState)) note(phase, { lives, score });
        last = phase; tapAt = f + (gameState === 'title' ? 60 : gameState === 'commencement' ? 1e9 : gameState === 'victory' ? 200 : 95); plan = cands[0]; at = -99; release(); if (f > 0) window.lookAt = f + 40;
      }
      if (window.lookAt === f) pics.push(shot(phase));
      if (gameState === 'playing' || (gameState === 'bossFight' && bossIntroTimer <= 0)) {
        if (gameMode === 2) { // floats along, tries another height when something is in the way, and bumps into the boss
          if (Math.abs(player.x - (window.wasX || 0)) > 40) { window.wasX = player.x; window.wasAt = f; }
          const lost = f - (window.wasAt || f), want = gameState === 'bossFight' && boss ? boss.y - 10 : lost > 70 ? 480 - Math.cos(lost / 60) * 400 : 330 + Math.sin(f / 90) * 170; const dx = gameState === 'bossFight' && boss ? Math.sign(boss.x - player.x) : 1; act([dx, player.y > want + 20 && f % 3 === 0, 99, player.y > want + 10, player.y < want - 40], player.y > want + 20 ? 0 : 1);
        } else {
          if (f - at >= EVERY && !player.dead) { at = f;
            if (rnd() < SLIP) plan = cands[Math.floor(rnd() * cands.length)];
            else { plan = think(() => { const s = keep, fight = gameState === 'bossFight', c0 = fight ? 0 : cost(), l0 = lives, i0 = player.invincible, hp0 = boss ? boss.hp : 0, st = gameState; let top = -1e9, best = cands[0]; const j = cands.map(() => (rnd() - 0.5) * (sharp ? 60 : 280)), sd = seed;
              cands.forEach((a, n) => { back(s); seed = sd; let v = 0; for (let k = 0; k < LOOK; k++) { act(a, k); updateState(); if (lives < l0 || player.dead || player.invincible > i0) { v -= 900 - k * 6; break; } if (gameState !== st) { v += 700; break; } }
                if (fight) { if (boss) v += (hp0 - boss.hp) * 600 - Math.abs(player.x + 24 - boss.x - 40) * 0.12 + (player.y < boss.y - 40 ? 30 : 0); } else v += (c0 - cost()) * 2 + (score - s.g[2]) * 0.12;
                v += j[n]; if (v > top) { top = v; best = a; } }); return best; }); for (let k = 0; k < 11; k++) rnd(); } }
          act(plan, f - at);
        }
      } else if (gameState === 'buggy' && buggy) {
        const B = buggy, w = B.beat ? B.beat.at - B.t : 99; release();
        if (B.phase === 'roll') { const R = B.roll; keys.ArrowLeft = R.x > 0.25; keys.ArrowRight = R.x < -0.25; } else if ((B.phase === 'opening' || B.phase === 'results' || B.phase === 'photo') && f >= tapAt) { key('Space'); tapAt = f + 90; } else if (Math.abs(w) < 2 + rnd() * 5 && f % 3 === 0) pressed.Space = true;
      } else { release();
        if (f >= tapAt && gameState !== 'victory') { tapAt = f + 60;
          if (gameState === 'title') { if (gameMode < mode) key('ArrowRight'); else if (gameMode > mode) key('ArrowLeft'); else if (window.resumeNext) { window.resumeNext = false; key('KeyC'); } else key('Space'); }
          else if (gameState === 'passNoPass') key(window.passBoss ? 'KeyP' : 'Space');
          else if (gameState !== 'victory' && gameState !== 'commencement') key('Space'); } }
      update(); f++;
      if (lives < wasLives || (player.dead && !wasDead)) { if (player.dead && !wasDead && player.y > 900) falls++; else if (lives < wasLives) hits++; } wasLives = lives; wasDead = player.dead;
      if (f % 420 === 0) pics.push(shot(phase)); else if (f % 45 === 0) { const t = performance.now(); draw(); times.push(performance.now() - t); }
      if (gameState === 'victory' && f > tapAt) { pics.push(shot('diploma')); note('diploma', { grade: calculateGrade().letter, label: calculateGrade().label, score, lives, relics: loreCount() }); return { done: true, pics, log, state: phase, slow: times.sort((a, b) => a - b).slice(-5).map(Math.round), median: +times[times.length >> 1].toFixed(1), minutes: +(f / 3600).toFixed(1) }; }
      if (window.stopAt && currentLevel === window.stopAt && gameState === 'playing') return { reload: true, pics, log, state: phase };
    }
    return { pics, state: last, x: Math.round(player.x / T), lives, f };
  };
};
const file = build(), b = await launch(), p = await open(b, file, { frozen: true });
await p.evaluate(brain, [mode, seed0, sharp]); if (reload) await p.evaluate('window.stopAt = 2');
let n = 0, r, quietFor = 0, before = ''; const t0 = Date.now(), all = [];
for (let k = 0; k < 900; k++) {
  r = await p.evaluate('journey(240)');
  for (const [why, url] of r.pics) writeFileSync(`${out}/${String(n++).padStart(3, '0')}_${why.replace(/\W+/g, '_')}.jpg`, Buffer.from(url.split(',')[1], 'base64'));
  if (r.reload) { all.push(...r.log); await p.reload(); await p.waitForTimeout(400); await p.evaluate(brain, [mode, seed0 + 1, sharp]); await p.evaluate(`gameMode = 0; window.resumeNext = true; const s = savedRun(); window.saved = s && JSON.stringify(s)`); console.log('reloaded with', await p.evaluate('window.saved')); await p.evaluate(m => { gameMode = m; }, mode); continue; }
  if (r.done || p.errors.length > 5) break;
  if (Date.now() - t0 > 560000) { console.log('out of time at', r.state, r.x); break; }
}
for (const l of [...all, ...(r.log || [])]) console.log(JSON.stringify(l));
console.log(JSON.stringify({ mode, finished: !!r.done, gameMinutes: r.minutes, medianDrawMs: r.median, slowestDrawMs: r.slow, pictures: n, realSeconds: Math.round((Date.now() - t0) / 1000), errors: p.errors.slice(0, 5) }));
await b.close();
