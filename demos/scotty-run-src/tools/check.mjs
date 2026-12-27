// Proves a level can be played: explores it with the real physics (enemies ignored).
// node tools/check.mjs [city ...]     exit code 1 if anything is wrong
import { build, launch, open } from './lib.mjs';
const file = build(), br = await launch(); let bad = 0;
const all = process.argv.slice(2);
const ids = all.length ? all : ['doha', 'kigali', 'valley', 'miami', 'pittsburgh'];
for (let i = 0; i < ids.length; i += 3) await Promise.all(ids.slice(i, i + 3).map(async id => {
  const p = await open(br, file, { frozen: true });
  const r = await p.evaluate(id => {
    const problems = [], notes = [], idx = ROUTE.indexOf(id), rows = CITIES[idx].rows;
    // --- shape of the data
    if (rows.length !== 15) problems.push('needs exactly 15 rows, has ' + rows.length);
    if (new Set(rows.map(x => x.length)).size > 1) problems.push('rows differ in length: ' + rows.map(x => x.length).join());
    const w = rows[0].length, okc = '.012345678 9icevR'.replace(' ', '');
    rows.forEach((row, r) => [...row].forEach((ch, c) => { if (!okc.includes(ch)) problems.push(`unknown tile "${ch}" at column ${c}, row ${r}`); }));
    for (let c = 0; c < w; c++) for (let r = 0; r < 13; r++) if ('1i'.includes(rows[r][c]) && !'1i'.includes(rows[r + 1][c])) problems.push(`ground at column ${c}, row ${r} is not connected to the bottom`);
    for (let c = 0; c < w; c++) if ('1i'.includes(rows[13][c]) !== '1i'.includes(rows[14][c])) problems.push(`rows 13 and 14 disagree at column ${c}`);
    const goals = rows.flatMap((row, r) => [...row].flatMap((ch, c) => ch === '5' ? [[c, r]] : []));
    if (goals.length !== 1) problems.push('needs exactly one goal (5), has ' + goals.length);
    startLevel(idx); gameState = 'playing'; gameMode = 0; muted = true;
    const gc = goals[0] ? goals[0][0] : w - 2;
    if (CITIES[idx].boss) { for (let c = Math.max(0, gc - 16); c < w; c++) if (groundRow(c) !== 13) problems.push(`boss arena must be flat ground at row 13: column ${c}`);
      for (let c = gc - 12; c < w; c++) for (let r = 9; r < 13; r++) if ('2789v'.includes(rows[r][c])) problems.push(`boss arena must be clear: "${rows[r][c]}" at column ${c}, row ${r}`); }
    for (let c = 0; c < 5; c++) if (groundRow(c) === null) problems.push('the first five columns must be ground');
    // --- exploration: breadth-first over (cell, speed, jumps used, platform phase)
    enemies = []; const save = () => [player.x, player.y, player.vx, player.vy, player.jumps, player.onGround, player.onIce, levelClock, player.jumpBuffer, crumbles.map(k => [k.timer, k.gone]), player.ride ? (movers.indexOf(player.ride) >= 0 ? movers.indexOf(player.ride) : 1000 + crumbles.indexOf(player.ride)) : -1];
    const load = s => { [player.x, player.y, player.vx, player.vy, player.jumps, player.onGround, player.onIce, levelClock, player.jumpBuffer] = s; s[9].forEach((v, i) => { crumbles[i].timer = v[0]; crumbles[i].gone = v[1]; }); player.ride = s[10] < 0 ? null : s[10] < 1000 ? movers[s[10]] : crumbles[s[10] - 1000]; player.dead = false; player.invincible = 0; levelClock--; moveMovers(); levelClock++; moveMovers(); };
    const items = [...collectibles.map(o => ['coin', o]), ...healthPickups.map(o => ['shield', o]), ...relics.map(o => ['relic', o])], got = new Set();
    const period = movers.length || vents.length || crumbles.length ? 90 : 1e9;
    const key = () => [Math.round(player.x / 24), Math.round(player.y / 24), Math.sign(Math.round(player.vx / 3)), Math.round(player.vy / 5), player.jumps, Math.floor(levelClock / 30) % Math.ceil(Math.min(period, 480) / 30)].join();
    const real = { playSound, spawnParticles, dust, popText }; playSound = spawnParticles = dust = popText = () => {};
    const seen = new Set(), t0 = performance.now(); let reachedGoal = false, far = 0, ground = new Set(), steps = 0;
    // levels are long, so work left to right: always continue from the state furthest along that is newest
    const buckets = []; const push = s => { const b = Math.floor(s[0] / 256); (buckets[b] = buckets[b] || []).push(s); };
    player.x = 2 * T; player.y = groundRow(2) * T - 56; push(save());
    const acts = []; for (const dir of [1, -1, 0]) for (const jump of [0, 1]) for (const n of [9, 22]) acts.push([dir, jump, n]);
    let pass = 0;
    while (performance.now() - t0 < 42000) {
      let s = null; pass++;
      for (let b = 0; b < buckets.length; b++) { const i = (b + pass) % buckets.length; if (buckets[i] && buckets[i].length) { s = buckets[i].splice(Math.floor(buckets[i].length * ((pass * 0.618) % 1)), 1)[0]; break; } }
      if (!s) break;
      for (const [dir, jump, n] of acts) {
        load(s); let hurt = false; keys.ArrowLeft = dir < 0; keys.ArrowRight = dir > 0; pressed = jump ? { Space: true } : {}; lives = 5; const hits = lastHitFrame; gameState = 'playing';
        for (let f = 0; f < n && !hurt; f++) {
          updateMechanics(); updatePlayer(); pressed = {}; steps++; frameCount++;
          if (gameState !== 'playing') { reachedGoal = true; break; }
          if (lives < 5 || player.dead || player.invincible > 0) hurt = true;
          for (let k = 0; k < items.length; k++) if (!got.has(k) && rectsOverlap(player, items[k][1])) got.add(k);
        }
        if (gameState !== 'playing') { gameState = 'playing'; boss = null; bossIntroTimer = 0; continue; }
        if (hurt) continue;
        far = Math.max(far, player.x / T); if (player.onGround && !player.ride) ground.add(Math.floor(player.x / T));
        const k = key(); if (!seen.has(k)) { seen.add(k); push(save()); }
      }
      if (reachedGoal && got.size === items.length && pass > 4000) break;
    }
    Object.assign(window, real);
    if (!reachedGoal) problems.push(`cannot reach the goal; got as far as column ${far.toFixed(0)} of ${gc}`);
    items.forEach(([name, o], k) => { if (!got.has(k)) problems.push(`cannot reach the ${name} at column ${Math.floor(o.x / T)}, row ${Math.floor(o.y / T)}`); });
    const count = ch => rows.join('').split(ch).length - 1;
    return { id, ok: !problems.length, problems, seconds: +((performance.now() - t0) / 1000).toFixed(0), steps, width: w, coins: count('3'), shields: count('6'), relics: count('R'), groundEnemies: count('4'), flyers: count('e'), chargers: count('c'), bouncers: count('7'), crumbles: count('8'), hazards: count('9'), vents: count('v'), movers: (CITIES[idx].movers || []).length, drafts: (CITIES[idx].drafts || []).length, checkpoints };
  }, id);
  if (p.errors.length) { r.ok = false; r.problems.push(...p.errors); }
  if (!r.ok) bad++;
  const { problems, ...rest } = r; console.log((r.ok ? 'OK    ' : 'WRONG ') + JSON.stringify(rest)); problems.slice(0, 25).forEach(x => console.log('   - ' + x));
}));
await br.close(); process.exit(bad ? 1 : 0);
