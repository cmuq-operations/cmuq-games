// ============================================================
// COINS, PICKUPS, FLAGS AND EFFECTS
// ============================================================
let checkCloth = null;
function keffiyehCloth(g) {
  if (!checkCloth) {
    checkCloth = document.createElement('canvas'); checkCloth.width = checkCloth.height = 6;
    const q = checkCloth.getContext('2d'); q.fillStyle = '#fff'; q.fillRect(0, 0, 6, 6); q.fillStyle = '#c8102e'; q.fillRect(0, 0, 3, 3); q.fillRect(3, 3, 3, 3);
  }
  return g.createPattern(checkCloth, 'repeat');
}
const COIN_R = 33, coinFaces = [];
function coinFace(theme) { // painted once per campus
  if (coinFaces[theme]) return coinFaces[theme];
  const enamel = CITIES[theme].enamel, k = 3;
  const c = document.createElement('canvas'); c.width = c.height = COIN_R * 2 * k;
  const g = c.getContext('2d'); g.scale(k, k); g.translate(COIN_R, COIN_R);
  disc(g, '#8a5a0c', 0, 0, 32.5); disc(g, lin(g, -24, -24, 24, 24, '#fff6c9', '#ffd24a', '#c98a14', '#ffe48a'), 0, 0, 31);
  for (let i = 0; i < 36; i++) { const a = (i / 36) * TAU; disc(g, i % 2 ? '#fff3b8' : '#b87a10', Math.cos(a) * 28.6, Math.sin(a) * 28.6, 1.3); }
  disc(g, '#a86a0c', 0, 0, 26.4); disc(g, rad(g, -6, -9, 36, enamel[0], enamel[1]), 0, 0, 25);
  g.save(); g.beginPath(); g.arc(0, 0, 25, 0, TAU); g.clip(); g.scale(0.68, 0.68); CITIES[theme].portrait(g); g.restore();
  g.globalAlpha = 0.35; g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, 24, Math.PI * 1.02, Math.PI * 1.55); g.arc(4, 5, 24, Math.PI * 1.5, Math.PI * 1.06, true); g.fill();
  return (coinFaces[theme] = c);
}
function drawCoin(x, y, turn, theme, size = 1) { // turn -1..1: mostly face-on, with a quick flip
  const w = Math.max(Math.pow(Math.abs(turn), 0.45), 0.1), R = COIN_R * size;
  disc(ctx, '#a06a10', x + (1 - w) * 5 * Math.sign(turn || 1) * size, y, R * w * 0.985, R * 0.985);
  ctx.drawImage(coinFace(theme), x - R * w, y - R, R * 2 * w, R * 2);
}
function drawCollectible(c) {
  if (c.collected) return;
  const x = c.x + 24 - camera.x;
  if (x < -80 || x > W + 80) return;
  const y = c.y + 20 + Math.sin(c.bobOffset) * 5, t = frameCount;
  glow(ctx, x, y, 58, city().spark, 0.42);
  drawCoin(x, y, Math.cos(t * 0.04 + c.x), currentLevel, 0.97);
  const s = (t * 0.02 + c.x * 0.37) % 1; // passing twinkle
  if (s < 0.3) { const k = Math.sin((s / 0.3) * Math.PI) * 9; ctx.fillStyle = '#fff'; ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, d = i % 2 ? k * 0.22 : k; ctx.lineTo(x + 17 + Math.cos(a) * d, y - 18 + Math.sin(a) * d); } ctx.fill(); }
}

// CMU shield — health pickup (+2 lives)
function crestPath(g, s) { g.beginPath(); g.moveTo(0, -30 * s); g.quadraticCurveTo(14 * s, -23 * s, 27 * s, -25 * s); g.bezierCurveTo(29 * s, 4 * s, 18 * s, 22 * s, 0, 33 * s); g.bezierCurveTo(-18 * s, 22 * s, -29 * s, 4 * s, -27 * s, -25 * s); g.quadraticCurveTo(-14 * s, -23 * s, 0, -30 * s); g.closePath(); }
function drawHealthPickup(h) {
  if (h.collected) return;
  const x = h.x + 24 - camera.x, y = h.y + 20 + Math.sin(h.bobOffset) * 5;
  if (x < -90 || x > W + 90) return;
  glow(ctx, x, y, 74 + Math.sin(frameCount * 0.08) * 8, '#ffd24d', 0.6);
  ctx.save(); ctx.translate(x, y); ctx.lineJoin = 'round';
  crestPath(ctx, 1.05); ctx.fillStyle = lin(ctx, -24, -30, 24, 30, '#fff3c0', '#ffcf4a', '#b97c12'); ctx.fill();
  ctx.save(); crestPath(ctx, 0.88); ctx.clip(); ctx.fillStyle = tartanFill(ctx); ctx.fillRect(-30, -32, 60, 66); ctx.fillStyle = lin(ctx, 0, -28, 0, 30, 'rgba(255,255,255,.28)', 'rgba(0,0,0,0)', 'rgba(60,0,20,.45)'); ctx.fillRect(-30, -32, 60, 66); ctx.restore();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(0, 15); ctx.bezierCurveTo(-26, -3, -14, -20, 0, -9); ctx.bezierCurveTo(14, -20, 26, -3, 0, 15); ctx.fill();
  ctx.fillStyle = '#c41230'; ctx.font = '17px ' + FD; ctx.textAlign = 'center'; ctx.fillText('+2', 0, 6); ctx.textAlign = 'left';
  ctx.restore();
}

// Goal flag, rippling in the wind
let flagCloth = null;
function flagSprite() {
  if (flagCloth) return flagCloth;
  const c = document.createElement('canvas'); c.width = 330; c.height = 210;
  const g = c.getContext('2d'); g.scale(2, 2);
  g.fillStyle = lin(g, 0, 0, 0, 105, '#e2203f', '#b00f2a'); g.fillRect(0, 0, 165, 105);
  g.fillStyle = tartanFill(g); g.fillRect(0, 83, 165, 22); g.fillStyle = '#fff'; g.fillRect(0, 81, 165, 2.4);
  g.font = '55px ' + FD; g.textAlign = 'center'; g.fillText('CMU', 84, 61);
  return (flagCloth = c);
}
function wavingFlag(x, y, s, t) {
  const f = flagSprite(), n = 33;
  for (let i = 0; i < n; i++) {
    const k = i / n, dy = Math.sin(k * 5.4 - t * 0.09) * 11 * k * s;
    ctx.drawImage(f, k * f.width, 0, f.width / n + 1, f.height, x + k * 165 * s, y + dy, (165 / n) * s + 0.8, 105 * s);
    const sh = Math.cos(k * 5.4 - t * 0.09) * 0.2 * k; ctx.fillStyle = sh > 0 ? `rgba(60,0,15,${sh})` : `rgba(255,255,255,${-sh * 0.8})`; ctx.fillRect(x + k * 165 * s, y + dy, (165 / n) * s + 0.4, 105 * s);
  }
}
function drawGoal() {
  if (gameState === 'bossFight' || gameState === 'bossDefeated') return;
  const x = goalX + 32 - camera.x, t = reducedMotion ? 0 : frameCount;
  if (x < -240 || x > W + 60) return;
  const beam = ctx.createLinearGradient(0, GROUND_Y - 430, 0, GROUND_Y); beam.addColorStop(0, 'rgba(255,230,150,0)'); beam.addColorStop(1, `rgba(255,230,150,${0.42 + Math.sin(t * 0.06) * 0.1})`);
  poly(ctx, beam, x - 34, GROUND_Y - 430, x + 34, GROUND_Y - 430, x + 62, GROUND_Y, x - 62, GROUND_Y);
  box(ctx, '#5a5468', x - 34, GROUND_Y - 12, 68, 13, 4); box(ctx, '#8f889f', x - 24, GROUND_Y - 22, 48, 12, 4);
  box(ctx, lin(ctx, x - 5, 0, x + 5, 0, '#8c95a8', '#ffffff', '#98a1b4'), x - 4.5, GROUND_Y - 372, 9, 354, 4);
  disc(ctx, '#a8741c', x, GROUND_Y - 378, 11); disc(ctx, rad(ctx, x - 3, GROUND_Y - 382, 12, '#fff6cf', '#ffc93c'), x, GROUND_Y - 378, 9.5);
  wavingFlag(x - 170, GROUND_Y - 362, 1, -t); // streams to the left, so it is visible as you arrive
}
function drawCheckpoints() { checkpoints.forEach((c, i) => drawCheckpoint(c, i <= checkpointAt)); }
function drawCheckpoint(col, on) { // a pennant: rises and lights up when reached
  const x = col * T + 18 - camera.x;
  if (x < -110 || x > W + 40) return;
  const y = groundRow(col) * T;
  if (on) glow(ctx, x + 4, y - 146, 70, '#ffd98a', 0.55);
  box(ctx, '#4d475e', x - 13, y - 9, 32, 10, 4); box(ctx, lin(ctx, x - 1, 0, x + 8, 0, '#8d93a6', '#f4f6fb', '#8d93a6'), x, y - 148, 7, 142, 3); disc(ctx, on ? '#ffd24d' : '#aeb4c4', x + 3.5, y - 151, 7);
  const w = Math.sin(frameCount * 0.09) * 5, top = on ? y - 142 : y - 84;
  ctx.fillStyle = on ? tartanFill(ctx) : '#9a9fb0'; ctx.beginPath(); ctx.moveTo(x + 7, top); ctx.quadraticCurveTo(x + 36, top + 4 + w, x + 72, top + 23 + w); ctx.quadraticCurveTo(x + 36, top + 38 + w * 0.6, x + 7, top + 48); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(40,0,10,.45)'; ctx.lineWidth = 1.6; ctx.stroke();
  paw(ctx, x + 26, top + 25 + w * 0.5, 0.52, '#fff');
}
function paw(g, x, y, s, color) { disc(g, color, x, y + 5 * s, 10 * s, 8 * s); for (const [a, b, c] of [[-11, -5, 0.4], [-4, -12, 0.1], [5, -12, -0.1], [12, -5, -0.4]]) disc(g, color, x + a * s, y + b * s, 4.2 * s, 5.6 * s, -c); }
// Bubble around Scotty in Invincible mode
function drawShield() {
  const x = player.x - camera.x + 28, y = player.y + 22, r = 60 + Math.sin(frameCount * 0.1) * 2.5;
  ctx.fillStyle = rad(ctx, x, y, r, 'rgba(110,165,255,.12)', 'rgba(110,165,255,.22)', 'rgba(70,130,255,.62)'); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(60,110,240,.75)'; ctx.lineWidth = 6; ctx.stroke(); ctx.strokeStyle = '#e9f4ff'; ctx.lineWidth = 2.6; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(x, y, r - 8, Math.PI * 1.1, Math.PI * 1.36); ctx.stroke(); ctx.lineCap = 'butt';
  const a = frameCount * 0.05; disc(ctx, '#fff', x + Math.cos(a) * r, y + Math.sin(a) * r, 4);
}

// --- Particles ------------------------------------------------------
function popText(x, y, text, color = '#fff') { particles.push({ x, y, vx: 0, vy: -1.5, life: 50, color, size: 0, kind: 'text', text }); }
function drawParticles() {
  for (const p of particles) {
    const x = p.x - camera.x, a = Math.max(0, Math.min(1, p.life / 40));
    ctx.globalAlpha = a;
    if (p.ring) { ctx.strokeStyle = p.color; ctx.lineWidth = 4 * a + 1; ctx.beginPath(); ctx.arc(x, p.y, (30 - p.life) * 2.1 + 8, 0, TAU); ctx.stroke(); }
    else if (p.kind === 'text') { ctx.globalAlpha = Math.min(1, p.life / 18); ctx.font = '30px ' + FD; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(30,10,40,.85)'; ctx.lineWidth = 6; ctx.strokeText(p.text, x, p.y); ctx.fillStyle = p.color; ctx.fillText(p.text, x, p.y); ctx.textAlign = 'left'; }
    else if (p.kind === 'dust') { ctx.globalAlpha = a * 0.75; disc(ctx, p.color, x, p.y, p.size * (1.5 - a * 0.6)); }
    else if (p.kind === 'confetti') { ctx.save(); ctx.translate(x, p.y); ctx.rotate(p.life * 0.13 + p.size); ctx.scale(1, Math.cos(p.life * 0.21)); ctx.fillStyle = p.color; ctx.fillRect(-p.size, -p.size * 0.5, p.size * 2, p.size); ctx.restore(); }
    else { glow(ctx, x, p.y, p.size * 2.2, p.color.length === 7 ? p.color : '#ffffff', 0.55); disc(ctx, p.color, x, p.y, p.size * 0.62 * (0.4 + a * 0.6)); }
  }
  ctx.globalAlpha = 1;
}

// --- Air: drifting motes or falling snow, plus the closing vignette ---
function drawAir(front) {
  const am = city().ambient, t = reducedMotion ? 0 : frameCount, r = seeded(77);
  if (am.kind === 'snow') {
    for (let i = 0; i < am.n; i++) {
      const z = r(), x0 = r() * 1800, y0 = r() * 1000, sway = r() * TAU, big = z > 0.82;
      if (big !== front) continue;
      const x = (((x0 + Math.sin(t * 0.012 + sway) * 34 - t * (0.4 + z) - camera.x * (0.25 + z * 0.9)) % 1720) + 1720) % 1720 - 60, y = (y0 + t * (0.9 + z * 2.4)) % 1000 - 20;
      ctx.globalAlpha = big ? 0.6 : 0.35 + z * 0.6; disc(ctx, '#ffffff', x, y, big ? 5 + z * 3 : 1.4 + z * 2.8);
    }
  } else if (front) {
    for (let i = 0; i < am.n; i++) {
      const z = r(), x0 = r() * 1800, y0 = r() * 760, k = r() * TAU;
      const x = (((x0 + t * (0.15 + z * 0.35) - camera.x * (0.3 + z * 0.8)) % 1720) + 1720) % 1720 - 60, y = 90 + y0 + Math.sin(t * 0.014 + k) * 26;
      const a = (0.25 + 0.4 * Math.sin(t * 0.03 + k)) * 0.9;
      if (a <= 0.02) continue;
      ctx.globalAlpha = a; disc(ctx, am.color, x, y, 1.6 + z * 2.6);
    }
  }
  ctx.globalAlpha = 1;
}
const vignettes = [];
function drawVignette(a = 1) {
  if (!vignettes[currentLevel]) {
    const c = document.createElement('canvas'); c.width = 400; c.height = 240; const g = c.getContext('2d'), v = city().vignette;
    g.scale(1, 0.6); g.fillStyle = rad(g, 200, 200, 285, [0, alphaHex(v, 0)], [0.6, alphaHex(v, 0)], [1, alphaHex(v, city().vignetteStrength)]); g.fillRect(0, 0, 400, 400); vignettes[currentLevel] = c;
  }
  ctx.globalAlpha = a; ctx.drawImage(vignettes[currentLevel], 0, 0, W, H); ctx.globalAlpha = 1;
}
