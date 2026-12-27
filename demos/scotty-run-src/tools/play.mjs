// A bot with human-like limits plays whole levels, enemies and bosses included, many times.
// node tools/play.mjs <city|all> [runs=12] [--boss] [--sharp]
//   default: slow reactions and slips, roughly a casual player   --sharp: a careful, practised one
//   --boss: only the boss fight, starting with 5 lives
// Reports how often a run is finished on 5 lives, time, and where the damage happens.
import { build, launch, open } from './lib.mjs';
const args = process.argv.slice(2), flag = f => args.includes(f), plain = args.filter(a => !a.startsWith('--'));
const ids = !plain[0] || plain[0] === 'all' ? ['doha', 'kigali', 'valley', 'miami', 'pittsburgh'] : plain[0].split(','), runs = +(plain[1] || 12);
const file = build(), br = await launch();
for (let i = 0; i < ids.length; i += 3) await Promise.all(ids.slice(i, i + 3).map(async id => {
  const p = await open(br, file, { frozen: true });
  const r = await p.evaluate(([id, runs, bossOnly, sharp]) => {
    muted = true; const idx = ROUTE.indexOf(id); let seed = 1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; Math.random = rnd;
    playSound = spawnParticles = dust = popText = animateScotty = updateFireworks = foundRelic = () => {};
    const cell = (x, y) => Math.floor(x / 48) + ',' + Math.floor(y / 48);
    const P = ['x','y','vx','vy','jumps','onGround','onIce','jumpBuffer','invincible','dead','deadTimer','facing','safeX','safeY','lifeTaken'];
    const snap = () => { const L = l => l.map(o => ({ ...o })); return { p: P.map(k => player[k]), r: movers.indexOf(player.ride), rc: crumbles.indexOf(player.ride), levelClock, lives, score, gameState, checkpointAt, bossDeathCount, frameCount, menuLock, levelIntroTimer, bossIntroTimer, e: L(enemies), c: collectibles.map(o => o.collected), h: healthPickups.map(o => o.collected), rl: relics.map(o => o.collected), k: L(crumbles), b: boss && { ...boss }, bp: L(bossProjectiles), v: { ...(city().state || {}) } }; };
    const back = s => { P.forEach((k, i) => player[k] = s.p[i]); ({ levelClock, lives, score, gameState, checkpointAt, bossDeathCount, frameCount, menuLock, levelIntroTimer, bossIntroTimer } = s); enemies = s.e.map(o => ({ ...o })); s.c.forEach((v, i) => collectibles[i].collected = v); s.h.forEach((v, i) => healthPickups[i].collected = v); s.rl.forEach((v, i) => relics[i].collected = v); s.k.forEach((v, i) => Object.assign(crumbles[i], v)); boss = s.b && { ...s.b }; bossProjectiles = s.bp.map(o => ({ ...o })); if (city().state) Object.assign(city().state, s.v); player.ride = s.r >= 0 ? movers[s.r] : s.rc >= 0 ? crumbles[s.rc] : null; levelClock--; moveMovers(); levelClock++; moveMovers(); };
    const act = (a, f) => { keys.ArrowLeft = a[0] < 0; keys.ArrowRight = a[0] > 0; pressed = a[1] && (f === 0 || f === a[2]) ? { Space: true } : {}; };
    // --- how far from the goal is every spot? learned by exploring without enemies
    let togo = new Map();
    if (!bossOnly) {
      startLevel(idx); gameMode = 0; gameState = 'playing'; enemies = []; const edges = new Map(), seen = new Set(); let goal = null;
      // states are kept by position, and half the picks come from the leading edge, so long levels are crossed in time
      const B = []; let left = 0; const add = s => { const b = Math.floor(s.p[0] / 384); (B[b] = B[b] || []).push(s); left++; };
      player.x = 128; player.y = groundRow(2) * T - 56; add(snap()); const t0 = performance.now();
      const acts = []; for (const d of [1, -1, 0]) for (const j of [0, 1]) for (const n of [8, 20]) acts.push([d, j, 99, n]);
      while (left && performance.now() - t0 < 14000) {
        const n = B.filter(b => b && b.length), b = n[rnd() < 0.5 ? n.length - 1 - Math.floor(rnd() * Math.min(3, n.length)) : Math.floor(rnd() * n.length)];
        const s = b.splice(Math.floor(b.length * rnd()), 1)[0]; left--;
        for (const a of acts) {
          back(s); const from = cell(player.x, player.y); let bad = false;
          for (let f = 0; f < a[3]; f++) { act(a, f); updateMechanics(); updatePlayer(); if (gameState !== 'playing') break; if (player.dead || player.invincible > 0) { bad = true; break; } }
          if (bad) continue; const to = cell(player.x, player.y);
          if (gameState !== 'playing') { goal = 'goal'; } const dest = gameState !== 'playing' ? 'goal' : to;
          if (!edges.has(dest)) edges.set(dest, new Map()); const e = edges.get(dest); if (!e.has(from) || e.get(from) > a[3]) e.set(from, a[3]);
          if (dest === 'goal') continue;
          const k = [to, Math.sign(Math.round(player.vx / 3)), Math.round(player.vy / 6), player.jumps, Math.floor(levelClock / 40) % 10].join(); if (!seen.has(k)) { seen.add(k); add(snap()); }
        }
      }
      togo.set('goal', 0); const open = [['goal', 0]];
      while (open.length) { open.sort((a, b) => b[1] - a[1]); const [n, d] = open.pop(); if (togo.get(n) < d) continue; for (const [m, c] of edges.get(n) || []) { const nd = d + c; if (!(togo.get(m) <= nd)) { togo.set(m, nd); open.push([m, nd]); } } }
      if (!goal) return { id, error: 'no way to the goal' };
    }
    const cost = () => { let v = togo.get(cell(player.x, player.y)); if (v === undefined) for (let d = 1; d < 5 && v === undefined; d++) for (const [i, j] of [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [-1, 1]]) { v = togo.get(cell(player.x + i * d * 48, player.y + j * d * 48)); if (v !== undefined) { v += d * 12; break; } } return v === undefined ? 5000 : v; };
    const LOOK = sharp ? 46 : 30, EVERY = sharp ? 9 : 17, SLIP = sharp ? 0.1 : 0.3;
    const cands = []; for (const d of [1, -1, 0]) { cands.push([d, 0, 99]); for (const again of [99, 14, 24]) cands.push([d, 1, again]); }
    const out = { id, finished: 0, runs, seconds: [], hits: [], falls: 0, lost: [], where: {}, bossWon: 0, bossHits: [], bossSeconds: [], stuck: 0 };
    for (let run = 0; run < runs; run++) {
      seed = run * 7919 + 17; resetGame(); startLevel(idx); gameMode = 0; lives = 5; gameState = 'playing'; let hits = 0, falls = 0, f = 0, plan = cands[0], at = 0, was = 5, best = 1e9, bestAt = 0, bossAt = -1, bossHits = 0, dead = false;
      if (bossOnly) { player.x = goalX - 10; player.y = GROUND_Y - 56; }
      for (; f < 60 * 240; f++) {
        if (gameState === 'playing' || (gameState === 'bossFight' && bossIntroTimer <= 0)) {
          if (f - at >= EVERY && !player.dead) {
            at = f;
            if (rnd() < SLIP) plan = cands[Math.floor(rnd() * cands.length)];
            else {
              const s = snap(), keepSeed = seed; let top = -1e9; const fight = gameState === 'bossFight';
              for (const a of cands) {
                back(s); seed = keepSeed; const l0 = lives, hp0 = boss ? boss.hp : 0, c0 = fight ? 0 : cost(); let v = 0;
                for (let k = 0; k < LOOK; k++) { act(a, k); updateState(); if (lives < l0 || player.dead) { v -= 900 - k * 6; break; } if (gameState !== s.gameState) { v += 700; break; } }
                if (fight) { if (boss) v += (hp0 - boss.hp) * 600 - Math.abs(player.x + 24 - boss.x - 40) * 0.12 + (player.y < boss.y - 40 ? 30 : 0); } else v += (c0 - cost()) * 2 + (score - s.score) * 0.12;
                v += (rnd() - 0.5) * (sharp ? 60 : 330);
                if (v > top) { top = v; plan = a; }
              }
              back(s); seed = keepSeed;
            }
          }
          act(plan, f - at);
        } else pressed = {};
        const wasState = gameState, px = player.x, wasDead = player.dead;
        updateState(); if (menuLock > 0) menuLock--; frameCount++;
        if (gameState === 'bossFight' && bossAt < 0) { bossAt = f; if (!bossOnly) lives = Math.max(lives, 5); was = lives; }
        if (lives < was || (player.dead && !wasDead)) { if (player.dead && !wasDead && player.y > 900) falls++; else if (lives < was) hits++; if (bossAt >= 0) bossHits++; const c = (bossAt >= 0 ? 'boss' : Math.floor(px / T / 5) * 5); if (!wasDead) out.where[c] = (out.where[c] || 0) + 1; }
        was = lives;
        if (gameState === 'playing') { const c = cost(); if (c < best - 5) { best = c; bestAt = f; } else if (f - bestAt > 60 * 40) { out.stuck++; (out.stuckAt = out.stuckAt || []).push(Math.floor(player.x / T)); dead = true; break; } }
        if (gameState === 'gameover' || gameState === 'passNoPass') { dead = true; out.lost.push(bossAt >= 0 ? 'boss' : Math.floor(px / T)); break; }
        if (gameState === 'levelComplete' || gameState === 'bossDefeated') break;
      }
      out.hits.push(hits); out.falls += falls;
      if (!dead && f < 60 * 240) { out.finished++; out.seconds.push(Math.round((bossAt >= 0 && !bossOnly ? bossAt : f) / 60)); if (bossAt >= 0) { out.bossWon++; out.bossHits.push(bossHits); out.bossSeconds.push(Math.round((f - bossAt) / 60)); } }
      else if (bossAt >= 0) { out.reachedBoss = (out.reachedBoss || 0) + 1; }
    }
    const med = a => a.length ? a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)] : null;
    return { id, finished: `${out.finished}/${runs}`, medianSeconds: med(out.seconds), medianHits: med(out.hits), falls: out.falls, lostAt: out.lost, stuckAt: out.stuckAt, damageByColumn: out.where, boss: CITIES[idx].boss ? { won: out.bossWon, medianHits: med(out.bossHits), medianSeconds: med(out.bossSeconds) } : undefined };
  }, [id, runs, flag('--boss'), flag('--sharp')]);
  console.log(JSON.stringify(r)); if (p.errors.length) console.log('  errors', p.errors.slice(0, 3));
}));
await br.close();
