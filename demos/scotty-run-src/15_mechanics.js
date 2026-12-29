// ============================================================
// LEVEL MACHINERY — moving platforms, crumbling ledges, bounce pads, hazards, vents,
// updrafts and relics. Each city supplies its own look; the behaviour is shared.
// Everything on rails is a pure function of levelClock, so levels can be checked by machine.
// ============================================================
const VENT_PERIOD = 210, VENT_ON = 80, VENT_WARN = 40;
const CRUMBLE_HOLD = 34, CRUMBLE_AWAY = 170;
const BOUNCE_FORCE = -21.5;
const LIFT_REST = 0.07;  // how much of a lift's travel is spent resting at each end: about a second and a half per stop
const LIFT_STEP = 34;    // a lift this little above the floor picks up anyone standing there

function moveMovers() {
  for (const m of movers) {
    const a = Math.PI * 2 * (levelClock / m.period + m.phase);
    let nx, ny;
    if (m.path === 'circle') { nx = (m.c + Math.cos(a) * m.radius) * T; ny = (m.r + Math.sin(a) * m.radius) * T; }
    else { // eases at both ends, and a lift waits there for its passengers
      let s = (1 - Math.cos(a)) / 2; if (m.lift) s = Math.max(0, Math.min(1, (s - LIFT_REST) / (1 - 2 * LIFT_REST)));
      nx = (m.c + m.dc * s) * T; ny = (m.r + m.dr * s) * T;
    }
    m.dx = levelClock ? nx - m.x : 0;
    m.dy = levelClock ? ny - m.y : 0;
    m.x = nx; m.y = ny;
  }
}

function ventState(v) { // 'off', 'warn' (about to blow) or 'on'
  const t = (levelClock + v.phase) % VENT_PERIOD;
  return t < VENT_ON ? 'on' : t > VENT_PERIOD - VENT_WARN ? 'warn' : 'off';
}

function updateMechanics() {
  levelClock++;
  moveMovers();
  for (const v of vents) if (onScreen(v.x, T, 0)) { // heard before it is felt
    const k = (levelClock + v.phase) % VENT_PERIOD;
    if (k === VENT_PERIOD - VENT_WARN + 1) playSound('warn'); else if (k === 0) playSound('steam');
  }
  const ride = player.ride;
  if (ride && !player.dead && gameMode !== 2) { // carried along
    if (ride.dx) {
      player.x += ride.dx;
      const side = ride.dx > 0 ? player.x + player.w : player.x;
      if (isSolid(side, player.y + 4) || isSolid(side, player.y + player.h - 6)) player.x -= ride.dx;
    }
    if (ride.wpx) player.y = ride.y - player.h;
  }
  for (const c of crumbles) {
    if (c.gone > 0) { if (--c.gone === 0) c.timer = 0; continue; }
    if (ride === c || c.timer > 0) {
      if (++c.timer === 1) playSound('crumble');
      if (c.timer >= CRUMBLE_HOLD) { c.gone = CRUMBLE_AWAY; if (player.ride === c) player.ride = null; dust(c.x + T / 2, c.y + 20, 5, 2); }
    }
  }
  if (player.carry) { // in the air above a lift that also moves sideways: stay over it, unless the player steers
    if (player.onGround || player.dead || keys.ArrowLeft || keys.ArrowRight) player.carry = null; else player.x += player.carry.dx;
  }
  if (!player.dead) hopAboard();
  const mid = player.x + player.w / 2, feet = player.y + player.h;
  for (const b of bouncers) {
    b.squash *= 0.86;
    if (!player.dead && gameMode !== 2 && player.vy >= 0 && Math.abs(mid - b.x - T / 2) < 34 && feet >= b.y + 22 && feet <= b.y + T + 4) {
      player.vy = BOUNCE_FORCE;
      player.y = Math.min(player.y, b.y + 22 - player.h);
      player.jumps = 1; // the double jump is still available at the top
      player.onGround = false;
      player.ride = null;
      b.squash = 1;
      playSound('bounce');
    }
  }
  if (!player.dead && player.invincible <= 0 && gameMode !== 2) {
    for (const h of hazards) if (rectsOverlap(player, { x: h.x + 12, y: h.y + 20, w: h.w - 24, h: h.h - 20 })) { playerHit(); break; }
    for (const v of vents) if (player.invincible <= 0 && ventState(v) === 'on' && rectsOverlap(player, { x: v.x + 14, y: v.y + T - 176, w: T - 28, h: 176 })) { playerHit(); break; }
  }
  if (city().tick) city().tick();
}

// Thin platforms: land on them from above, jump up through them, hold down to drop
function landOnThin(feetBefore) {
  if (gameMode === 2 || keys.ArrowDown) return;
  const feet = player.y + player.h;
  for (const list of [movers, crumbles]) for (const p of list) {
    if (p.gone) continue;
    if (feet >= p.y && feetBefore <= p.y + 10 && player.x + player.w - 6 > p.x && player.x + 6 < p.x + (p.wpx || p.w)) {
      player.y = p.y - player.h;
      player.vy = 0;
      player.onGround = true;
      player.jumps = 0;
      player.ride = p;
      return;
    }
  }
}

// A lift that has come down to the floor: whoever stands there is aboard, without having to hop on
function boardLift() {
  if (gameMode === 2 || keys.ArrowDown) return;
  const feet = player.y + player.h, mid = player.x + player.w / 2;
  for (const p of movers) if (p.lift && feet >= p.y - 1 && feet - p.y <= LIFT_STEP && mid > p.x + 4 && mid < p.x + p.wpx - 4 && !isSolid(player.x + 4, p.y - player.h) && !isSolid(player.x + player.w - 4, p.y - player.h)) {
    player.y = p.y - player.h; player.ride = p; player.onIce = false;
    return;
  }
}

function hopAboard() {
  if (!player.onGround || player.ride || gameMode === 2 || keys.ArrowDown || keys.ArrowLeft || keys.ArrowRight || Math.abs(player.vx) > 0.5) return;
  const feet = player.y + player.h, mid = player.x + player.w / 2;
  for (const p of movers) if (p.lift && p.dy < 0 && feet - p.y > LIFT_STEP && feet - p.y < 80 && mid > p.x + 8 && mid < p.x + p.wpx - 8) {
    player.vy = -12.5; player.onGround = false; player.jumps = 1; player.carry = p; playSound('jump');
    return;
  }
}

function applyDrafts() { // columns of rising air
  if (gameMode === 2 || player.dead) return;
  const x = player.x + player.w / 2, y = player.y + player.h / 2;
  for (const d of drafts) if (x > d.x && x < d.x + d.w && y > d.y && y < d.y + d.h) {
    player.vy = Math.max(player.vy - d.lift, -9.5);
    player.jumps = Math.min(player.jumps, 1);
    if (levelClock % 26 === 0) playSound('whoosh');
  }
}

function updateRelics() {
  for (const r of relics) {
    if (r.collected) continue;
    r.bobOffset += 0.04;
    if (!player.dead && rectsOverlap(player, r)) {
      r.collected = true;
      score += 250;
      playSound('relic');
      popText(r.x + r.w / 2, r.y - 10, '+250 EXTRA CREDIT', '#aef5ff');
      spawnParticles(r.x + r.w / 2, r.y + r.h / 2, '#aef5ff', 16);
      foundRelic(city().id, r.index);
    }
  }
}

// --- Enemies with their own way of moving ---------------------------
function updateFlyer(e) { // drifts along a lazy figure of eight
  e.animTimer++;
  const was = e.x;
  e.x = e.startX + Math.sin(e.animTimer * 0.018) * e.patrol * 0.8;
  e.y = e.startY + Math.sin(e.animTimer * 0.045) * 34;
  e.vx = e.x - was;
}
function updateCharger(e) { // dozes, spots Scotty, winds up, dashes, then needs a rest
  const dx = player.x - e.x;
  if (e.moodTimer > 0) e.moodTimer--;
  if (e.mood === 'idle') {
    e.vx = 0;
    if (!player.dead && e.onGround && e.moodTimer <= 0 && Math.abs(dx) < 380 && Math.abs(player.y - e.y) < 100) { e.mood = 'windup'; e.moodTimer = 34; e.face = Math.sign(dx) || 1; playSound('charge'); }
  } else if (e.mood === 'windup') {
    e.vx = 0;
    if (e.moodTimer <= 0) { e.mood = 'dash'; e.moodTimer = 44; e.vx = e.face * 7.5; }
  } else if (e.mood === 'dash') {
    if (e.moodTimer <= 0) { e.mood = 'tired'; e.moodTimer = 80; }
  } else { // tired
    e.vx *= 0.86;
    if (e.moodTimer <= 0) { e.mood = 'idle'; e.moodTimer = 30; e.vx = 0; }
  }
}

// ============================================================
// DRAWING THE MACHINERY — city painters first, plain fallbacks otherwise
// ============================================================
function onScreen(x, w = 0, margin = 120) { return x + w > camera.x - margin && x < camera.x + W + margin; }
function at(x, y, fn) { ctx.save(); ctx.translate(x - camera.x, y); ctx.lineJoin = ctx.lineCap = 'round'; fn(); ctx.restore(); }

function drawDrafts() {
  const c = city(), t = reducedMotion ? 0 : levelClock;
  for (const d of drafts) if (onScreen(d.x, d.w)) at(d.x, d.y, () => {
    if (c.draft) { c.draft(ctx, d.w, d.h, t); return; }
    for (let i = 0; i < 9; i++) { const x = (i * 53 % 100) / 100 * d.w, y = d.h - ((t * (3 + i % 3) + i * 90) % d.h); ctx.globalAlpha = 0.5 * Math.min(1, y / 90, (d.h - y) / 60); line(ctx, '#fff', 3, x, y, x, y + 34); } ctx.globalAlpha = 1;
  });
}
// Red outline = this hurts. The same in every city, with a white line inside it and a slow pulse, so that it never relies on colour alone.
const DANGER = '#ff1f3d';
function hazardArt(g) { const c = city(); if (c.hazard) c.hazard(g, 0); else for (let i = -1; i <= 1; i++) poly(g, '#d5122f', i * 19 - 9, 0, i * 19, -38, i * 19 + 9, 0); }
function dangerRing(g) {
  const ring = (key, r, color, blur) => sprite('danger' + key + city().id, 190, 190, q => { // the hazard's own silhouette, grown by r
    const c = document.createElement('canvas'); c.width = c.height = 380; const s = c.getContext('2d'); s.scale(2, 2); s.translate(95, 140); s.lineCap = s.lineJoin = 'round'; hazardArt(s);
    const px = s.getImageData(0, 0, 380, 380), d = px.data, rgb = [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16)); // solid parts only: a fire's glow is not its shape
    for (let i = 0; i < d.length; i += 4) { d[i] = rgb[0]; d[i + 1] = rgb[1]; d[i + 2] = rgb[2]; d[i + 3] = d[i + 3] > 190 ? 255 : 0; } s.putImageData(px, 0, 0);
    if (blur) { q.shadowColor = color; q.shadowBlur = blur; }
    for (let i = 0; i < 20; i++) q.drawImage(c, -95 + Math.cos(i / 20 * TAU) * r, -95 + Math.sin(i / 20 * TAU) * r, 190, 190); freeCanvas(c);
  });
  g.save(); g.beginPath(); g.rect(-95, -140, 190, 143); g.clip(); // it stands on the ground, so nothing shows below
  const beat = reducedMotion ? 0.8 : 0.55 + 0.45 * Math.sin(levelClock * 0.09);
  g.globalAlpha = 0.35 + beat * 0.5; putSprite(g, ring('Glow', 5, DANGER, 26), 0, -45);
  g.globalAlpha = 1; putSprite(g, ring('Red', 6.5, DANGER, 0), 0, -45); putSprite(g, ring('White', 2, '#ffffff', 0), 0, -45);
  g.restore();
}
function dangerColumn(g, on, k) { // where a vent blows: dashed while it warns, solid while it hurts
  const h = 176, w = 25, a = on ? 1 : reducedMotion ? 0.7 : 0.45 + 0.45 * Math.sin(k * 0.45);
  g.save(); g.globalAlpha = a * (on ? 0.32 : 0.16); g.fillStyle = lin(g, 0, -h, 0, 0, alphaHex(DANGER, 0), DANGER); g.fillRect(-w, -h, w * 2, h);
  g.globalAlpha = a; g.strokeStyle = lin(g, 0, -h, 0, 0, alphaHex(DANGER, 0), [0.35, DANGER], [1, DANGER]); g.lineWidth = 4.5; if (!on) g.setLineDash([12, 11]);
  for (const m of [-1, 1]) { g.beginPath(); g.moveTo(m * w, -4); g.lineTo(m * w, -h); g.stroke(); }
  g.restore();
}
function drawMachinery() {
  const c = city(), t = reducedMotion ? 0 : levelClock;
  for (const m of movers) if (onScreen(m.x, m.wpx)) at(m.x, m.y, () => {
    if (c.mover) c.mover(ctx, m.wpx, t, m); else { box(ctx, '#2a1f45', 0, 0, m.wpx, 26, 9); box(ctx, c.rim, 0, 0, m.wpx, 8, 4); }
    if (m.r < 13.9) safeEdge(ctx, 0, m.wpx, 0);
  });
  for (const k of crumbles) if (onScreen(k.x, k.w)) {
    const falling = k.gone > CRUMBLE_AWAY - 40 ? CRUMBLE_AWAY - k.gone : 0;
    if (k.gone && !falling && k.gone > 24) continue;
    const shake = k.timer && !k.gone ? Math.sin(k.timer * 1.9) * 2.5 : 0;
    at(k.x + shake, k.y + falling * falling * 0.32, () => {
      const seen = ctx.globalAlpha = falling ? 1 - falling / 40 : k.gone ? 1 - k.gone / 24 : 1;
      if (c.crumble) c.crumble(ctx, k.w, t, k.timer / CRUMBLE_HOLD); else { box(ctx, '#6b4a3a', 1, 0, k.w - 2, 24, 5); box(ctx, c.rim, 1, 0, k.w - 2, 6, 3); line(ctx, 'rgba(0,0,0,.4)', 2, 20, 6, 28, 14, 24, 22); }
      safeEdge(ctx, 0, k.w, 0, seen * (0.95 - 0.6 * Math.min(1, k.timer / CRUMBLE_HOLD))); // fades as it gives way
    });
  }
  for (const b of bouncers) if (onScreen(b.x, b.w)) at(b.x + T / 2, b.y + T, () => {
    if (c.bouncer) c.bouncer(ctx, t, b.squash); else { const s = 1 - b.squash * 0.4; ctx.scale(1 + b.squash * 0.15, s); box(ctx, '#7a3b1c', -26, -30, 52, 30, 8); disc(ctx, '#fff1d0', 0, -34, 30, 9); }
  });
  for (const h of hazards) if (onScreen(h.x, h.w)) at(h.x + T / 2, h.y + T, () => dangerRing(ctx)); // all the rings first, so that none covers its neighbour
  for (const h of hazards) if (onScreen(h.x, h.w)) at(h.x + T / 2, h.y + T, () => {
    if (c.hazard) c.hazard(ctx, t); else for (let i = -1; i <= 1; i++) poly(ctx, '#d5122f', i * 19 - 9, 0, i * 19, -38, i * 19 + 9, 0);
  });
  for (const v of vents) if (onScreen(v.x, T)) at(v.x + T / 2, v.y + T, () => {
    const s = ventState(v), k = (levelClock + v.phase) % VENT_PERIOD;
    if (s !== 'off') dangerColumn(ctx, s === 'on', k);
    if (c.vent) c.vent(ctx, t, s, k); else { box(ctx, '#3b3560', -24, -10, 48, 10, 3); if (s === 'on') for (let i = 0; i < 8; i++) { ctx.globalAlpha = 0.6 - i * 0.06; disc(ctx, '#fff', Math.sin(t * 0.4 + i) * 7, -14 - i * 21, 12 + i * 2.2); } else if (s === 'warn') { ctx.globalAlpha = 0.6; disc(ctx, '#fff', Math.sin(t) * 3, -18, 9); } ctx.globalAlpha = 1; }
  });
}
function drawRelics() {
  for (const r of relics) {
    if (r.collected || !onScreen(r.x, r.w)) continue;
    const info = (RELICS[city().id] || [])[r.index], y = r.y + 24 + Math.sin(r.bobOffset) * 5;
    glow(ctx, r.x + 24 - camera.x, y, 80 + Math.sin(levelClock * 0.07) * 8, '#8ff0ff', 0.6);
    at(r.x + 24, y, () => {
      for (let i = 0; i < 6; i++) { const a = levelClock * 0.012 + i * TAU / 6; ctx.globalAlpha = 0.5; poly(ctx, '#d8fbff', Math.cos(a) * 34, Math.sin(a) * 34, Math.cos(a + 0.09) * 58, Math.sin(a + 0.09) * 58, Math.cos(a - 0.09) * 58, Math.sin(a - 0.09) * 58); } ctx.globalAlpha = 1;
      disc(ctx, '#0f3b52', 0, 2, 32); disc(ctx, rad(ctx, -8, -10, 40, '#ffffff', '#c9f6ff', '#5fc6e0'), 0, 0, 30);
      if (info && info.icon) info.icon(ctx); else label('?', 0, 14, 40, '#0f3b52', { font: FD });
    });
  }
}
// Signposts: { c, lines: [heading, ...text], hideFor?: gameMode }
function drawSigns() {
  for (const s of city().signs || []) {
    const x = s.c * T, row = groundRow(Math.floor(s.c));
    if (row === null || !onScreen(x - 160, 320) || s.hideFor === gameMode) continue;
    at(x, row * T, () => {
      const h = 34 + s.lines.length * 32, w = s.w || 292;
      if (city().sign) { city().sign(ctx, s.lines, w, h); return; }
      for (const m of [-w * 0.3, w * 0.3]) box(ctx, lin(ctx, m - 6, 0, m + 6, 0, '#6b3d2a', '#a8683f'), m - 6, -h - 46, 12, h + 48, 3);
      ctx.translate(0, -h / 2 - 96); ctx.rotate(-0.014);
      box(ctx, '#4d2820', -w / 2, -h / 2, w, h, 12); box(ctx, lin(ctx, 0, -h / 2, 0, h / 2, '#d9985c', '#a8653a'), -w / 2 + 5, -h / 2 + 4, w - 10, h - 9, 9);
      s.lines.forEach((text, i) => label(text, 0, -h / 2 + 40 + i * 32, i ? 26 : 32, i ? '#fff6e2' : '#4a1f1a', { font: i ? FB : FD, max: w - 30 }));
    });
  }
}
// Things that stand in the world and may move: { c, y?, w, paint(g, t) }, origin on the ground
function drawProps(list) {
  const t = reducedMotion ? 0 : levelClock;
  for (const p of list || []) {
    if (!onScreen(p.c * T - (p.w || 300) / 2, p.w || 300)) continue;
    const row = groundRow(Math.floor(p.c));
    at(p.c * T, p.y !== undefined ? p.y : (row === null ? 13 : row) * T, () => p.paint(ctx, t));
  }
}
