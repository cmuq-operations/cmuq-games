// ============================================================
// HEADS-UP DISPLAY AND SCREENS
// ============================================================
function isTouchUI() { return document.body.classList.contains('touch'); }
const INK = '#1a1030', CREAM = '#fff8e8', RED = '#c41230', GOLD = '#ffd24d';
const MODE_BOX = { x: W / 2 - 500, y: 338, w: 320, h: 176, step: 340 }; // also the tap areas
const CHOICE_BOX = { y: 430, w: 460, h: 284, x: [W / 2 - 480, W / 2 + 20] };

function label(text, x, y, size, color, o = {}) {
  const { font = FB, align = 'center', outline = 0, ink = 'rgba(26,16,48,.9)', max } = o;
  ctx.font = (font === FD ? '' : '600 ') + size + 'px ' + font; ctx.textAlign = align; ctx.lineJoin = 'round';
  if (outline) { ctx.strokeStyle = ink; ctx.lineWidth = outline; ctx.strokeText(text, x, y, max); }
  ctx.fillStyle = color; ctx.fillText(text, x, y, max); ctx.textAlign = 'left';
}
function panel(x, y, w, h, r = 22, fill = 'rgba(26,16,48,.74)', edge = 'rgba(255,255,255,.28)') {
  box(ctx, fill, x, y, w, h, r); ctx.strokeStyle = edge; ctx.lineWidth = 2; roundPath(ctx, x + 1, y + 1, w - 2, h - 2, r - 1); ctx.stroke();
}
function card(x, y, w, h, r, fill) { // raised paper card
  box(ctx, 'rgba(20,8,40,.35)', x + 6, y + 14, w - 12, h, r); box(ctx, fill, x, y, w, h, r);
}
function breathe(speed = 0.07) { return reducedMotion ? 0 : Math.sin(frameCount * speed); }

function drawHUD() {
  const info = city(), got = collectibles.filter(c => c.collected).length;
  panel(16, 12, 372, 62, 31);
  drawCoin(50, 43, Math.cos(frameCount * 0.03), currentLevel, 0.72);
  label(got + '/' + collectibles.length, 82, 54, 32, '#fff', { font: FD, align: 'left' });
  label(String(score).padStart(6, '0'), 366, 55, 34, GOLD, { font: FD, align: 'right' });
  panel(W / 2 - 222, 12, 444, 62, 31);
  box(ctx, RED, W / 2 - 214, 20, 62, 46, 23); label(String(currentLevel + 1), W / 2 - 183, 54, 33, '#fff', { font: FD });
  label(info.name, W / 2 + 32, 44, 27, '#fff', { font: FD }); label(info.subtitle, W / 2 + 32, 65, 18, '#d9d0ee');
  if (gameMode > 0) {
    panel(W - 286, 12, 270, 62, 31);
    label(gameMode === 1 ? 'ASSIST' : 'INVINCIBLE', W - 151, 45, 28, gameMode === 1 ? '#7ff0cf' : '#b9c8ff', { font: FD }); label(gameMode === 1 ? 'You can\u2019t die' : 'Shield on', W - 151, 65, 18, '#e8e2f6');
  } else {
    const n = Math.max(lives, 0), w = Math.max(5, n) * 50 + 26;
    panel(W - w - 16, 12, w, 62, 31);
    for (let i = 0; i < Math.max(5, n); i++) { ctx.globalAlpha = i < n ? 1 : 0.22; drawScottyHead(W - 45 - i * 50, 43, 21); } ctx.globalAlpha = 1;
  }
  if (gameState === 'bossFight' && boss && bossIntroTimer <= 0) drawBossBar();
}
let badge = null;
function drawScottyHead(x, y, r) { // round life badge, painted once
  if (!badge) {
    badge = document.createElement('canvas'); badge.width = badge.height = 144;
    const g = badge.getContext('2d'); g.translate(72, 72); g.scale(3, 3); g.lineJoin = g.lineCap = 'round';
    disc(g, '#fff', 0, 0, 22.8); disc(g, rad(g, -6, -8, 34, '#fff4d6', '#f0b46a'), 0, 0, 21);
    g.beginPath(); g.arc(0, 0, 21, 0, TAU); g.clip(); g.translate(-9, 7); g.scale(0.58, 0.58); paintScottyHead(g, {}); g.fillStyle = tartanFill(g); g.fillRect(-24, 15, 70, 20);
  }
  const k = r / 21 * 24;
  ctx.drawImage(badge, x - k, y - k, k * 2, k * 2);
}
function drawBossBar() {
  const w = 700, x = W / 2 - w / 2, y = 88, seg = (w - 28) / boss.maxHP;
  panel(x, y, w, 74, 20, 'rgba(40,6,24,.82)', 'rgba(255,150,150,.5)');
  label(boss.name.toUpperCase(), x + 20, y + 32, 28, '#fff', { font: FD, align: 'left' }); label(boss.title, x + w - 20, y + 31, 20, '#ffc9c9', { align: 'right', max: 440 });
  for (let i = 0; i < boss.maxHP; i++) { const on = i < boss.hp; box(ctx, on ? lin(ctx, 0, y + 42, 0, y + 62, '#ff7a7a', '#d5122f') : 'rgba(255,255,255,.14)', x + 16 + i * seg, y + 42, seg - 6, 20, 7); if (on) box(ctx, 'rgba(255,255,255,.45)', x + 22 + i * seg, y + 45, seg - 18, 4, 2); }
}

// --- Title ------------------------------------------------------------
const titleShow = { city: 0, x: 0, ground: null };
let logoArt = null;
function logo() { // tartan lettering, rendered once the display font is ready
  if (logoArt) return logoArt;
  const c = document.createElement('canvas'); c.width = 2400; c.height = 560;
  const g = c.getContext('2d'); g.scale(2, 2); g.lineJoin = 'round';
  g.font = '196px ' + FD; const size = Math.min(196, 196 * 1130 / g.measureText('SCOTTY RUN').width); g.font = size + 'px ' + FD;
  const word = (dy, fn) => { let x = 600 - g.measureText('SCOTTY RUN').width / 2; g.textAlign = 'left'; [...'SCOTTY RUN'].forEach((ch, i) => { g.save(); g.translate(x, 196 + dy + Math.sin(i * 1.15) * 7); g.rotate(Math.sin(i * 1.7) * 0.035); fn(ch); g.restore(); x += g.measureText(ch).width; }); };
  word(15, ch => { g.strokeStyle = '#2a0b2e'; g.lineWidth = 40; g.strokeText(ch, 0, 0); });
  word(0, ch => { g.strokeStyle = '#2a0b2e'; g.lineWidth = 38; g.strokeText(ch, 0, 0); });
  word(0, ch => { g.strokeStyle = '#fff6df'; g.lineWidth = 22; g.strokeText(ch, 0, 0); });
  const sheet = document.createElement('canvas'); sheet.width = 2400; sheet.height = 560; const q = sheet.getContext('2d'); q.scale(2, 2);
  q.font = g.font; { let x = 600 - q.measureText('SCOTTY RUN').width / 2; [...'SCOTTY RUN'].forEach((ch, i) => { q.save(); q.translate(x, 196 + Math.sin(i * 1.15) * 7); q.rotate(Math.sin(i * 1.7) * 0.035); q.fillText(ch, 0, 0); q.restore(); x += q.measureText(ch).width; }); }
  q.globalCompositeOperation = 'source-in'; q.save(); q.scale(1.7, 1.7); q.fillStyle = tartanFill(q); q.fillRect(0, 0, 800, 200); q.restore();
  q.globalCompositeOperation = 'source-atop'; q.fillStyle = lin(q, 0, 50, 0, 210, 'rgba(255,255,255,.42)', 'rgba(255,255,255,0)', 'rgba(70,0,25,.4)'); q.fillRect(0, 0, 1200, 280);
  g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(sheet, 0, 0);
  return (logoArt = c);
}
function modeIcon(i, x, y) {
  ctx.save(); ctx.translate(x, y);
  if (i === 0) { ctx.scale(0.94, 0.94); drawCoin(0, 0, 1, titleShow.city, 1); }
  else if (i === 1) { crestPath(ctx, 1); ctx.fillStyle = lin(ctx, 0, -30, 0, 32, '#8ff5d5', '#1fa583'); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke(); ctx.lineCap = 'round'; line(ctx, '#fff', 7, -11, 0, -3, 9, 13, -10); ctx.lineCap = 'butt'; }
  else { disc(ctx, rad(ctx, -8, -10, 40, 'rgba(255,255,255,.9)', '#9db4ff', '#5a6fe0'), 0, 0, 31); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 31, 0, TAU); ctx.stroke(); ctx.translate(-9, 7); ctx.scale(0.55, 0.55); paintScottyHead(ctx, {}); }
  ctx.restore();
}
function drawTitle() {
  const S = titleShow, span = 2200, t = frameCount;
  if (!reducedMotion) S.x += 5 * Math.max(0, Math.min(8, t - (S.seen === undefined ? t : S.seen)));
  S.seen = t;
  if (S.x > span) { S.x = 0; S.city = (S.city + 1) % CITIES.length; }
  currentLevel = S.city;
  if (S.ground && S.ground.city !== S.city) { freeLayers([S.ground]); S.ground = null; }
  if (!S.ground || S.ground.city !== S.city || Math.abs(S.ground.scale - Math.min(renderScale, 1.25)) > 0.05) { S.ground = makeLayer(W + span + 20, 760, 200, (g, w) => CITIES[S.city].ground(g, -40, w + 40, GROUND_Y, seeded(S.city + 3), 168)); S.ground.city = S.city; }
  const cam = 200 + S.x * 1.2; drawBackground(cam); const keep = camera.x; camera.x = cam; drawAir(false); drawLayer(S.ground, -S.x);
  footShadow(ctx, W / 2 - 6, GROUND_Y + 4, 88);
  // Scotty, forever running
  ctx.save(); ctx.translate(W / 2 - 12, GROUND_Y + 2); ctx.scale(1.9, 1.9);
  if (!reducedMotion) { for (const [k, s] of anim.scarf.entries()) { s[0] = [0, -41]; for (let i = 1; i < s.length; i++) s[i] = [-i * 5.6, -41 - i * 0.6 + Math.sin(t * 0.3 - i * 0.9 + k * 1.2) * i * 0.95 + k * 3]; } }
  paintScotty(ctx, { t, move: reducedMotion ? 0 : 1, phase: t * 0.32, rim: CITIES[S.city].rim, scarf: anim.scarf, ear: Math.sin(t * 0.6) * 0.06, blink: t % 170 < 7 }); ctx.restore();
  if (!reducedMotion && everyFrames('titleDust', 5)) dust(cam + W / 2 - 60, GROUND_Y + 2, 1, 1.6);
  drawParticles(); drawAir(true); drawVignette(); camera.x = keep;

  const lg = logo(), bob = breathe(0.04) * 4; ctx.drawImage(lg, W / 2 - 600, 6 + bob, 1200, 280);
  panel(W / 2 - 390, 266, 780, 48, 24); label(CITIES.map(c => c.short).join('  \u2022  '), W / 2, 299, 27, CREAM);

  const touch = isTouchUI(), modes = [
    { name: 'NORMAL', color: GOLD, info: ['5 lives', 'Play for an A+'] },
    { name: 'ASSIST', color: '#7ff0cf', info: ['You can\u2019t die', 'Best grade: C'] },
    { name: 'INVINCIBLE', color: '#b9c8ff', info: ['Fly with a shield', 'Grade: Pass'] },
  ];
  modes.forEach((m, i) => {
    const on = gameMode === i, x = MODE_BOX.x + i * MODE_BOX.step, y = MODE_BOX.y - (on ? 6 + breathe() * 2 : 0);
    if (on) { ctx.save(); ctx.shadowColor = m.color; ctx.shadowBlur = 34 * renderScale; box(ctx, m.color, x - 5, y - 5, MODE_BOX.w + 10, MODE_BOX.h + 10, 31); ctx.restore(); }
    panel(x, y, MODE_BOX.w, MODE_BOX.h, 26, on ? 'rgba(30,18,58,.97)' : 'rgba(26,16,48,.72)');
    ctx.globalAlpha = on ? 1 : 0.72; modeIcon(i, x + 50, y + 54);
    label(m.name, x + 92, y + 66, 35, on ? m.color : '#fff', { font: FD, align: 'left', max: 212 }); label(m.info[0], x + MODE_BOX.w / 2, y + 116, 27, '#fff'); label(m.info[1], x + MODE_BOX.w / 2, y + 150, 27, '#e3dbf5'); ctx.globalAlpha = 1;
  });
  const p = 1 + breathe(0.09) * 0.022; ctx.save(); ctx.translate(W / 2, 580); ctx.scale(p, p);
  box(ctx, '#6d0a1c', -230, -34, 460, 80, 40); box(ctx, lin(ctx, 0, -40, 0, 36, '#ff5a6e', '#c41230'), -230, -40, 460, 76, 38); box(ctx, 'rgba(255,255,255,.3)', -206, -33, 412, 12, 6); label(touch ? 'TAP TO START' : 'PRESS SPACE', 0, 12, 40, '#fff', { font: FD }); ctx.restore();
  const how = gameMode === 2 ? (touch ? 'Hold UP or DOWN to fly' : 'Arrow keys fly   \u2022   ESC pause   \u2022   M mute') : (touch ? 'Tap JUMP again in the air to double jump' : '\u2190 \u2192 move   \u2022   SPACE jump, twice to double jump   \u2022   ESC pause   \u2022   M mute');
  panel(W / 2 - 440, 890, 880, 52, 26); label(how, W / 2, 925, 27, CREAM, { max: 840 });
}

// --- Level intro: a boarding pass ---------------------------------------
function drawLevelIntro() {
  camera.x = 0; drawBackground(0); drawAir(false); drawTiles(); drawAir(true); drawVignette();
  const info = city(), age = 150 - levelIntroTimer, slide = reducedMotion ? 0 : Math.pow(Math.max(0, 1 - age / 24), 3);
  const w = 1080, h = 440, x = W / 2 - w / 2, y = 236 + slide * 760;
  ctx.save(); ctx.translate(W / 2, y + h / 2); ctx.rotate(-0.018 + slide * 0.12); ctx.translate(-W / 2, -y - h / 2);
  card(x, y, w, h, 28, CREAM);
  ctx.save(); roundPath(ctx, x, y, w, h, 28); ctx.clip();
  ctx.fillStyle = tartanFill(ctx); ctx.fillRect(x, y, w, 76); box(ctx, 'rgba(120,0,25,.62)', x, y, w, 76); label('SCOTTY AIRWAYS', x + 36, y + 53, 40, '#fff', { font: FD, align: 'left' }); label('BOARDING PASS', x + w - 300, y + 51, 28, '#ffe3e3', { align: 'right' });
  box(ctx, '#f6e6c8', x + w - 272, y + 76, 272, h); ctx.restore();
  ctx.setLineDash([4, 13]); ctx.lineCap = 'round'; line(ctx, '#c9b48e', 5, x + w - 272, y + 92, x + w - 272, y + h - 16); ctx.setLineDash([]); ctx.lineCap = 'butt';
  const from = currentLevel ? CITIES[currentLevel - 1].airport : 'CMU', p = Math.min(1, age / 130), x1 = x + 236, x2 = x + 548;
  label(from, x + 36, y + 194, 88, '#8d7fa6', { font: FD, align: 'left' }); label(city().airport, x + w - 306, y + 194, 88, RED, { font: FD, align: 'right' });
  ctx.setLineDash([2, 14]); ctx.lineCap = 'round'; ctx.strokeStyle = '#b9a9cf'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x1, y + 178); ctx.quadraticCurveTo((x1 + x2) / 2, y + 84, x2, y + 178); ctx.stroke(); ctx.setLineDash([]); ctx.lineCap = 'butt';
  { const u = 1 - p, px = u * u * x1 + 2 * u * p * (x1 + x2) / 2 + p * p * x2, py = (u * u + p * p) * (y + 178) + 2 * u * p * (y + 84); ctx.save(); ctx.translate(px, py); ctx.rotate(Math.atan2((2 * p - 1) * 188, x2 - x1)); ctx.scale(1.35, 1.35); ctx.fillStyle = INK; ctx.beginPath(); ctx.moveTo(24, 0); ctx.quadraticCurveTo(18, -5, 6, -5); ctx.lineTo(-7, -21); ctx.lineTo(-13, -21); ctx.lineTo(-6, -5); ctx.lineTo(-17, -4); ctx.lineTo(-22, -11); ctx.lineTo(-26, -11); ctx.lineTo(-23, 0); ctx.lineTo(-26, 11); ctx.lineTo(-22, 11); ctx.lineTo(-17, 4); ctx.lineTo(-6, 5); ctx.lineTo(-13, 21); ctx.lineTo(-7, 21); ctx.lineTo(6, 5); ctx.quadraticCurveTo(18, 5, 24, 0); ctx.fill(); ctx.restore(); }
  label(info.name, x + 36, y + 262, 50, INK, { font: FD, align: 'left' }); label(info.subtitle, x + 36, y + 300, 28, '#6d5c86', { align: 'left' });
  const f = (k, v, fx, fy, max) => { label(k, fx, fy, 20, '#9a86a8', { align: 'left' }); label(v, fx, fy + 34, 31, INK, { align: 'left', max }); };
  f('PASSENGER', 'Scotty', x + 36, y + 352); f('LEVEL', (currentLevel + 1) + ' of ' + CITIES.length, x + 220, y + 352);
  if (info.boss) f('WAITING AT THE GATE', info.boss.name, x + 390, y + 352, 380); else f('WAITING AT THE GATE', 'Nobody. Enjoy!', x + 390, y + 352, 380);
  drawCoin(x + w - 136, y + 178, 1, currentLevel, 2.35); const r = seeded(currentLevel + 40); for (let bx = x + w - 236; bx < x + w - 38;) { const bw = 2 + r() * 6; box(ctx, INK, bx, y + 292, bw, 88); bx += bw + 2 + r() * 5; } label('SEAT 1A', x + w - 136, y + 414, 24, '#6d5c86');
  ctx.restore();
  label(isTouchUI() ? 'Tap to go' : 'Press SPACE to go', W / 2, 800, 31, '#fff', { outline: 8 });
}

// --- Boss introduction ----------------------------------------------------
function drawBossIntro() {
  const age = 60 - bossIntroTimer, k = reducedMotion ? 1 : Math.min(1, age / 11), out = Math.max(0, (age - 50) / 10), e = 1 - Math.pow(1 - k, 3);
  ctx.save(); ctx.globalAlpha = 1 - out;
  box(ctx, 'rgba(20,4,24,.62)', 0, 0, W, H);
  ctx.save(); ctx.translate(W / 2, H / 2 + 30); ctx.rotate(-0.06); ctx.scale(1, e);
  box(ctx, lin(ctx, 0, -170, 0, 170, '#e2203f', '#8d0a22'), -W, -160, W * 2, 320); ctx.save(); ctx.beginPath(); ctx.rect(-W, -160, W * 2, 320); ctx.clip(); ctx.globalAlpha *= 0.13; for (let i = -14; i < 16; i++) poly(ctx, '#fff', i * 130 + age * 3, -160, i * 130 + 60 + age * 3, -160, i * 130 - 60 + age * 3, 160, i * 130 - 120 + age * 3, 160); ctx.restore();
  for (const yy of [-178, 160]) { box(ctx, '#ffd24d', -W, yy, W * 2, 18); for (let i = -30; i < 30; i++) poly(ctx, INK, i * 48 + age, yy, i * 48 + 22 + age, yy, i * 48 + 8 + age, yy + 18, i * 48 - 14 + age, yy + 18); }
  ctx.restore();
  const bx = W + 260 - e * 620 - age * 0.7; ctx.save(); // cropped by the band, like a poster portrait
  ctx.beginPath(); ctx.moveTo(W / 2 - 200, -50); ctx.lineTo(W + 50, -50); ctx.lineTo(W + 50, H / 2 + 142); ctx.lineTo(W / 2 - 200, H / 2 + 202); ctx.clip();
  ctx.translate(bx, H / 2 + 300); ctx.scale(-3.5, 3.5); ctx.lineJoin = ctx.lineCap = 'round';
  city().boss.paint(ctx, { t: age * 1.4, hop: 0, step: 0, charge: 0.35 + Math.sin(age * 0.2) * 0.2, rage: true, rim: '#ffffff' }); ctx.restore();
  const tx = -700 + e * 830 + age * 0.7; label('BOSS FIGHT', tx, H / 2 - 62, 42, GOLD, { font: FD, align: 'left', outline: 10 }); label((boss ? boss.name : '').toUpperCase(), tx - 6, H / 2 + 62, 132, '#fff', { font: FD, align: 'left', outline: 22, max: 860 }); label(boss ? boss.title : '', tx, H / 2 + 118, 34, '#ffe3e3', { align: 'left', outline: 8, max: 800 });
  ctx.restore();
}

// --- Banners ----------------------------------------------------------------
function drawBanner(title, subtitle, dim, color = RED, age = 99) { // `age`: frames since it should appear
  if (age < 0) return;
  const k = Math.min(1, age / 12), pop = reducedMotion ? 1 : 1 + Math.pow(1 - k, 2) * 0.7 - Math.sin(k * Math.PI) * 0.08;
  box(ctx, `rgba(20,8,40,${dim * k})`, 0, 0, W, H);
  ctx.save(); ctx.globalAlpha = k; ctx.translate(W / 2, H / 2 - 30); ctx.scale(pop, pop); ctx.translate(-W / 2, -H / 2 + 30);
  ctx.font = '96px ' + FD; const w = Math.min(1300, Math.max(640, ctx.measureText(title).width + 170)), y = H / 2 - 96;
  for (const m of [-1, 1]) { const x = W / 2 + m * w / 2; poly(ctx, '#5a0818', x - m * 26, y + 34, x + m * 86, y + 34, x + m * 52, y + 92, x + m * 86, y + 150, x - m * 26, y + 150); }
  box(ctx, 'rgba(20,8,40,.4)', W / 2 - w / 2, y + 14, w, 132, 14); box(ctx, lin(ctx, 0, y, 0, y + 132, '#ff5266', color), W / 2 - w / 2, y, w, 132, 14); ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 3; ctx.setLineDash([12, 9]); roundPath(ctx, W / 2 - w / 2 + 10, y + 10, w - 20, 112, 9); ctx.stroke(); ctx.setLineDash([]);
  label(title, W / 2, y + 100, 92, '#fff', { font: FD, outline: 14, ink: 'rgba(80,0,20,.75)', max: w - 90 });
  label(subtitle, W / 2, y + 208, 38, '#fff', { outline: 10 });
  ctx.restore();
}
function drawBossDefeated() {
  drawWorld();
  const passed = usedPassNoPass[currentLevel], name = boss ? boss.name : 'Boss';
  drawBanner(passed ? name.toUpperCase() + ': PASSED' : name.toUpperCase() + ' DEFEATED!', currentLevel < CITIES.length - 1 ? 'Next stop: ' + CITIES[currentLevel + 1].name : 'You conquered every campus!', 0.3, passed ? '#1f7f66' : RED, passed ? 99 : 180 - levelIntroTimer - 50);
  drawParticles();
}

// --- Pass/No-Pass -------------------------------------------------------------
function drawPassNoPass() {
  drawWorld(); box(ctx, 'rgba(20,8,40,.86)', 0, 0, W, H);
  label('ACADEMIC OPTIONS', W / 2, 280, 92, GOLD, { font: FD, outline: 16 });
  const name = boss ? boss.name : 'The boss';
  label(name + ' is tough! ' + (gameMode === 1 ? 'You\u2019ve taken ' + assistBossHits + ' hits.' : 'You\u2019ve lost ' + bossDeathCount + (bossDeathCount === 1 ? ' round.' : ' rounds.')), W / 2, 352, 36, '#fff');
  const touch = isTouchUI(), opts = [
    { title: 'FIGHT ON', key: 'SPACE', color: GOLD, deep: '#c9860c', lines: gameMode === 1 ? ['Try the boss again', 'You still can\u2019t die'] : ['Keep your letter grade', 'At least 3 lives'] },
    { title: 'PASS/NO-PASS', key: 'P', color: '#7ff0cf', deep: '#1f9f7f', lines: ['Skip this boss', 'Final grade becomes P'] },
  ];
  opts.forEach((o, i) => {
    const x = CHOICE_BOX.x[i], y = CHOICE_BOX.y;
    card(x, y, CHOICE_BOX.w, CHOICE_BOX.h, 28, CREAM); ctx.save(); roundPath(ctx, x, y, CHOICE_BOX.w, CHOICE_BOX.h, 28); ctx.clip(); box(ctx, lin(ctx, 0, y, 0, y + 96, o.color, o.deep), x, y, CHOICE_BOX.w, 96); ctx.restore();
    label(o.title, x + CHOICE_BOX.w / 2, y + 66, 52, INK, { font: FD, max: 420 }); label(o.lines[0], x + CHOICE_BOX.w / 2, y + 148, 34, INK); label(o.lines[1], x + CHOICE_BOX.w / 2, y + 190, 34, '#5b4a75');
    if (!touch) { box(ctx, INK, x + CHOICE_BOX.w / 2 - (o.key.length > 1 ? 58 : 26), y + 218, o.key.length > 1 ? 116 : 52, 38, 9); label(o.key, x + CHOICE_BOX.w / 2, y + 245, 24, '#fff'); }
  });
}

// --- End screens ----------------------------------------------------------------
// Falcon Weekly screenshot contest, shown on both
function drawContest(y) {
  panel(W / 2 - 480, y, 960, 92, 24, 'rgba(26,16,48,.88)', GOLD);
  label('\u2B50  Take a screenshot of this screen!  \u2B50', W / 2, y + 38, 30, GOLD); label('Send it to falconweekly@andrew.cmu.edu for a chance to win a prize!', W / 2, y + 74, 27, '#fff', { max: 920 });
}
function drawGameOver() {
  drawWorld(); box(ctx, 'rgba(20,8,40,.66)', 0, 0, W, H);
  const x = W / 2 - 340, y = 130; ctx.save(); ctx.translate(W / 2, y + 230); ctx.rotate(-0.02); ctx.translate(-W / 2, -y - 230);
  card(x, y, 680, 470, 14, CREAM); for (let i = 0; i < 9; i++) line(ctx, 'rgba(90,140,210,.28)', 2, x, y + 128 + i * 38, x + 680, y + 128 + i * 38); line(ctx, 'rgba(220,60,80,.5)', 2.5, x + 74, y, x + 74, y + 470);
  label('GAME OVER', W / 2 + 22, y + 98, 92, RED, { font: FD }); label('Reached ' + city().name, W / 2 + 22, y + 168, 36, INK); label(String(score), W / 2 + 22, y + 270, 100, INK, { font: FD }); label('points', W / 2 + 22, y + 310, 30, '#7a6993');
  ctx.save(); ctx.translate(W / 2 + 20, y + 448); ctx.scale(1.2, 1.2); paintScotty(ctx, { t: frameCount, blink: frameCount % 120 < 60, ear: 0.5, scarf: anim.scarf }); ctx.restore(); ctx.restore();
  label((isTouchUI() ? 'Tap' : 'Press SPACE') + ' to try again', W / 2, 678, 38, '#fff', { outline: 9 });
  drawContest(730);
}
function drawVictory() {
  drawWorld(); box(ctx, 'rgba(20,8,40,.6)', 0, 0, W, H); drawParticles();
  const grade = calculateGrade(), x = W / 2 - 560, y = 34, w = 1120, h = 676;
  card(x, y, w, h, 18, lin(ctx, 0, y, 0, y + h, '#fffaf0', '#f8e9c9'));
  ctx.save(); roundPath(ctx, x + 14, y + 14, w - 28, h - 28, 10); ctx.lineWidth = 15; ctx.strokeStyle = tartanFill(ctx); ctx.stroke(); ctx.restore(); ctx.strokeStyle = '#c99a2e'; ctx.lineWidth = 2.5; roundPath(ctx, x + 29, y + 29, w - 58, h - 58, 6); ctx.stroke();
  label('GRADUATED!', W / 2, y + 128, 104, RED, { font: FD }); label('Scotty has completed every campus and earned the grade of', W / 2, y + 176, 30, '#5b4a75');
  // Scotty in cap and scarf
  ctx.save(); ctx.translate(x + 210, y + 478); ctx.scale(2.35, 2.35); paintScotty(ctx, { t: frameCount, scarf: anim.scarf, pant: true, blink: frameCount % 170 < 7 }); ctx.translate(20, -73); ctx.rotate(-0.08); poly(ctx, '#221f36', -26, -3, 2, -13, 30, -3, 2, 7); box(ctx, '#16141f', -12, -1, 27, 11, 3); poly(ctx, '#3f3b5e', -24, -3.5, 2, -12, 28, -3.5, 2, 5); ctx.strokeStyle = GOLD; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(2, -4); ctx.quadraticCurveTo(-14, -4, -20, 1); ctx.lineTo(-20 + breathe(0.1), 11); ctx.stroke(); box(ctx, GOLD, -22.5 + breathe(0.1), 10, 5, 8, 1); ctx.restore();
  // grade seal
  const sx = W / 2 + 60, sy = y + 316; ctx.save(); ctx.translate(sx, sy); for (const m of [-1, 1]) poly(ctx, '#a50f28', m * 14, 60, m * 62, 60, m * 74, 172, m * 44, 150, m * 20, 172); ctx.fillStyle = lin(ctx, -100, -100, 100, 100, '#fff0a8', '#f2b632', '#b9790f'); ctx.beginPath(); for (let i = 0; i < 48; i++) { const a = (i / 48) * TAU + (reducedMotion ? 0 : frameCount * 0.003), d = i % 2 ? 108 : 118; ctx.lineTo(Math.cos(a) * d, Math.sin(a) * d); } ctx.fill(); disc(ctx, '#fffaf0', 0, 0, 92); ctx.strokeStyle = '#c99a2e'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 84, 0, TAU); ctx.stroke(); label(grade.letter, grade.letter.length > 1 ? -2 : 0, grade.letter.length > 1 ? 35 : 42, grade.letter.length > 1 ? 98 : 122, RED, { font: FD }); ctx.restore();
  label(grade.label, sx, y + 522, 34, INK, { max: 460 });
  label('FINAL SCORE', x + w - 206, y + 262, 24, '#7a6993'); label(String(score), x + w - 206, y + 326, 70, INK, { font: FD });
  label('MODE', x + w - 206, y + 384, 24, '#7a6993'); label(['Normal', 'Assist', 'Invincible'][gameMode], x + w - 206, y + 422, 38, INK, { font: FD });
  CITIES.forEach((c, i) => { const cx = x + 140 + i * (w - 190) / CITIES.length, cy = y + 602; drawCoin(cx - 62, cy - 6, 1, i, 0.8); label(c.short, cx - 30, cy - 8, 23, INK, { align: 'left', max: 132 }); label(usedPassNoPass[i] ? 'Pass/No-Pass' : 'Complete', cx - 30, cy + 18, 19, usedPassNoPass[i] ? '#1f7f66' : '#7a6993', { align: 'left' }); });
  label((isTouchUI() ? 'Tap' : 'Press SPACE') + ' to play again', W / 2, 758, 34, '#fff', { outline: 9 });
  drawContest(784);
  if (!reducedMotion && everyFrames('confetti', 3)) particles.push({ x: Math.random() * W + camera.x, y: -12, vx: (Math.random() - 0.5) * 2, vy: 1 + Math.random() * 2, life: 170, color: ['#c41230', '#ffd24d', '#ffffff', '#3fae6a', '#58b4ea'][Math.floor(Math.random() * 5)], size: 5 + Math.random() * 4, kind: 'confetti' });
}
