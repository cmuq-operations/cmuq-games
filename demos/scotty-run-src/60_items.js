// ============================================================
// COINS, PICKUPS, FLAGS AND EFFECTS
// Detailed things are painted once (sprite) and stamped; only their motion is live.
// ============================================================
let checkCloth = null;
function keffiyehCloth(g) {
  if (!checkCloth) {
    checkCloth = document.createElement('canvas'); checkCloth.width = checkCloth.height = 6;
    const q = checkCloth.getContext('2d'); q.fillStyle = '#fff'; q.fillRect(0, 0, 6, 6); q.fillStyle = '#c8102e'; q.fillRect(0, 0, 3, 3); q.fillRect(3, 3, 3, 3);
  }
  return g.createPattern(checkCloth, 'repeat');
}

// --- Coins --------------------------------------------------------------
const COIN_R = 33, COIN_TURNS = 14, coinFaces = [];
function coinBlank(g, enamel) { // struck gold with a beaded rim around an enamel centre
  disc(g, '#7a4c08', 0, 0, 32.6);
  disc(g, lin(g, -24, -24, 24, 24, '#fffbe0', '#ffdf6e', '#e8a820', '#b87a10', '#ffe28a'), 0, 0, 31.4);
  disc(g, lin(g, -22, -22, 22, 22, '#c98a14', '#ffd24a', '#fff2b0'), 0, 0, 29.6);
  for (let i = 0; i < 40; i++) { const a = (i / 40) * TAU, x = Math.cos(a) * 27.9, y = Math.sin(a) * 27.9; disc(g, '#a56a0a', x + 0.4, y + 0.5, 1.35); disc(g, '#fff3b8', x, y, 1.05); }
  disc(g, '#8a5608', 0, 0, 25.9); disc(g, '#ffe9a0', 0.5, 0.6, 25.4); disc(g, rad(g, -6, -9, 36, enamel[0], enamel[1]), 0, 0, 24.7);
}
function coinGloss(g) { // glassy enamel: a crescent of sky above, a breath of light below
  g.globalAlpha = 0.42; g.fillStyle = lin(g, -20, -22, 6, 4, '#ffffff', 'rgba(255,255,255,.15)'); g.beginPath(); g.arc(0, 0, 23.6, Math.PI * 0.98, Math.PI * 1.6); g.arc(5, 6, 23.8, Math.PI * 1.53, Math.PI * 1.04, true); g.fill();
  g.globalAlpha = 0.3; g.strokeStyle = '#fff'; g.lineWidth = 1.6; g.beginPath(); g.arc(0, 0, 22.6, 0.18 * Math.PI, 0.44 * Math.PI); g.stroke(); g.globalAlpha = 1;
}
function coinCanvas(paint) {
  const k = 4, c = document.createElement('canvas'); c.width = c.height = COIN_R * 2 * k;
  const g = c.getContext('2d'); g.scale(k, k); g.translate(COIN_R, COIN_R); g.lineCap = g.lineJoin = 'round'; paint(g);
  return c;
}
function coinFace(theme) { // painted once per campus
  if (coinFaces[theme]) return coinFaces[theme];
  return (coinFaces[theme] = coinCanvas(g => {
    coinBlank(g, CITIES[theme].enamel);
    g.save(); g.beginPath(); g.arc(0, 0, 24.7, 0, TAU); g.clip(); g.scale(0.68, 0.68); CITIES[theme].portrait(g); g.restore();
    g.globalAlpha = 1; coinGloss(g);
  }));
}
function coinSprite(theme, q) { // one of the positions of a spinning coin, q = -COIN_TURNS..COIN_TURNS
  return sprite(`coin:${theme}:${q}`, 74, 72, g => {
    const turn = q / COIN_TURNS, w = Math.max(Math.pow(Math.abs(turn), 0.55), 0.09), side = turn < 0 ? -1 : 1, thick = (1 - w) * 7 + 1.2;
    for (let i = Math.ceil(thick * 2); i >= 0; i--) disc(g, i % 2 ? '#8a5608' : '#d99a1e', side * i / 2, 0, COIN_R * w, COIN_R * 0.985); // milled edge
    g.save(); g.scale(w, 1);
    if (side < 0) { // tails: a paw print
      coinBlank(g, ['#e8394f', '#8d0a22']); g.save(); g.beginPath(); g.arc(0, 0, 24.7, 0, TAU); g.clip(); g.globalAlpha = 0.34; g.fillStyle = tartanFill(g); g.fillRect(-26, -26, 52, 52); g.restore();
      paw(g, 1, 2.6, 1.02, '#7a0d1f'); paw(g, 0, 1.4, 1.02, '#ffdf7a'); paw(g, -0.6, 0.6, 0.86, '#fff3c0'); coinGloss(g);
    } else g.drawImage(coinFace(theme), -COIN_R, -COIN_R, COIN_R * 2, COIN_R * 2);
    g.beginPath(); g.arc(0, 0, 31.4, 0, TAU); g.clip(); // light sliding across as it turns
    const s = (1 - Math.abs(turn)) * 96 - 48; g.globalAlpha = Math.abs(turn) > 0.97 ? 0 : 0.6; g.rotate(0.35); g.fillStyle = lin(g, s - 15, 0, s + 15, 0, 'rgba(255,255,255,0)', '#ffffff', 'rgba(255,255,255,0)'); g.fillRect(s - 15, -50, 30, 100);
    g.restore();
  });
}
function drawCoin(x, y, turn, theme, size = 1) { // turn -1..1: mostly face-on, with a quick flip
  if (size > 1.3) { const R = COIN_R * size; ctx.drawImage(coinFace(theme), x - R, y - R, R * 2, R * 2); return; }
  putSprite(ctx, coinSprite(theme, Math.round(Math.max(-1, Math.min(1, turn)) * COIN_TURNS)), x, y, size);
}
function glintSprite(color) { // four-pointed twinkle
  return sprite('glint:' + color, 40, 40, g => {
    g.fillStyle = rad(g, 0, 0, 15, alphaHex(color, 0.75), alphaHex(color, 0.2), alphaHex(color, 0)); g.fillRect(-20, -20, 40, 40);
    for (const [c, r] of [[color, 19], ['#ffffff', 14]]) { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 4; i++) { const a = i * TAU / 4; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); g.quadraticCurveTo(Math.cos(a + 0.35) * r * 0.16, Math.sin(a + 0.35) * r * 0.16, Math.cos(a + TAU / 8) * r * 0.17, Math.sin(a + TAU / 8) * r * 0.17); } g.closePath(); g.fill(); }
  });
}
function glint(g, x, y, k, color = '#fff6cf') { if (k > 0.03) putSprite(g, glintSprite(color), x, y, k); }
function drawCollectible(c) {
  if (c.collected) return;
  const x = c.x + 24 - camera.x;
  if (x < -80 || x > W + 80) return;
  const y = c.y + 20 + Math.sin(c.bobOffset) * 5, t = reducedMotion ? 0 : frameCount;
  glow(ctx, x, y, 58, city().spark, 0.42);
  drawCoin(x, y, reducedMotion ? 1 : Math.cos(t * 0.04 + c.x * 0.004), currentLevel, 0.97);
  const s = (t * 0.02 + c.x * 0.37) % 1; // passing twinkle
  if (s < 0.3) glint(ctx, x + 17, y - 18, Math.sin((s / 0.3) * Math.PI) * 0.7);
}

// --- CMU shield: health pickup (+2 lives) ---------------------------------
function crestPath(g, s) { g.beginPath(); g.moveTo(0, -30 * s); g.quadraticCurveTo(14 * s, -23 * s, 27 * s, -25 * s); g.bezierCurveTo(29 * s, 4 * s, 18 * s, 22 * s, 0, 33 * s); g.bezierCurveTo(-18 * s, 22 * s, -29 * s, 4 * s, -27 * s, -25 * s); g.quadraticCurveTo(-14 * s, -23 * s, 0, -30 * s); g.closePath(); }
function heartPath(g, s) { g.beginPath(); g.moveTo(0, 15 * s); g.bezierCurveTo(-26 * s, -3 * s, -14 * s, -20 * s, 0, -9 * s); g.bezierCurveTo(14 * s, -20 * s, 26 * s, -3 * s, 0, 15 * s); g.closePath(); }
function shieldSprite() {
  return sprite('shieldPickup', 72, 80, g => {
    crestPath(g, 1.12); g.fillStyle = '#7a4c08'; g.fill();
    crestPath(g, 1.07); g.fillStyle = lin(g, -26, -30, 26, 30, '#fffbe0', '#ffd95e', '#d9971c', '#ffe48a', '#a9700e'); g.fill();
    crestPath(g, 0.95); g.fillStyle = '#8a5608'; g.fill();
    g.save(); crestPath(g, 0.9); g.clip(); g.fillStyle = tartanFill(g); g.fillRect(-30, -32, 60, 66);
    g.fillStyle = lin(g, 0, -28, 0, 30, 'rgba(255,255,255,.34)', 'rgba(0,0,0,0)', 'rgba(60,0,20,.55)'); g.fillRect(-30, -32, 60, 66);
    g.fillStyle = 'rgba(255,255,255,.2)'; g.beginPath(); g.moveTo(-30, -32); g.lineTo(10, -32); g.quadraticCurveTo(-14, -8, -20, 18); g.lineTo(-30, 18); g.fill(); g.restore();
    for (const [x, y] of [[0, -27.4], [-24, -22.4], [24, -22.4], [0, 29.6]]) { disc(g, '#8a5608', x, y + 0.4, 2.3); disc(g, '#fff6cf', x - 0.3, y - 0.2, 1.6); } // rivets
    g.save(); g.translate(0, 1); heartPath(g, 1.12); g.fillStyle = 'rgba(70,0,18,.6)'; g.fill(); heartPath(g, 1); g.fillStyle = lin(g, 0, -14, 0, 15, '#ffffff', '#fff0ea', '#ffc9cf'); g.fill(); g.restore();
    g.font = '17px ' + FD; g.textAlign = 'center'; g.fillStyle = '#c41230'; g.fillText('+2', 0, 7);
  });
}
function drawHealthPickup(h) {
  if (h.collected) return;
  const x = h.x + 24 - camera.x, y = h.y + 20 + Math.sin(h.bobOffset) * 5, t = reducedMotion ? 0 : frameCount;
  if (x < -90 || x > W + 90) return;
  glow(ctx, x, y, 78 + Math.sin(t * 0.08) * 8, '#ffd24d', 0.62);
  for (const back of [true, false]) { // two motes orbit it, passing behind and in front
    if (!back) { const beat = 1 + Math.max(0, Math.sin(t * 0.16)) * Math.max(0, Math.sin(t * 0.08)) * 0.07; ctx.save(); ctx.translate(x, y); ctx.scale(beat, beat); putSprite(ctx, shieldSprite(), 0, 0); ctx.restore(); }
    for (const o of [0, Math.PI]) { const a = t * 0.055 + o; if ((Math.sin(a) < 0) === back) glint(ctx, x + Math.cos(a) * 41, y + Math.sin(a) * 11, 0.42 + Math.sin(a) * 0.14, '#ffe48a'); }
  }
  const s = (t * 0.011 + h.x) % 1; if (s < 0.2) glint(ctx, x - 17, y - 21, Math.sin((s / 0.2) * Math.PI) * 0.9);
}

// --- Flags -----------------------------------------------------------------
// Goal flag, rippling in the wind
let flagCloth = null;
function flagSprite() {
  if (flagCloth) return flagCloth;
  const c = document.createElement('canvas'); c.width = 330; c.height = 210;
  const g = c.getContext('2d'); g.scale(2, 2); g.lineCap = g.lineJoin = 'round';
  g.fillStyle = lin(g, 0, 0, 0, 105, '#ee2f4b', '#c41230', '#a50f28'); g.fillRect(0, 0, 165, 105);
  g.fillStyle = tartanFill(g); g.fillRect(0, 80, 165, 25); g.fillStyle = lin(g, 0, 80, 0, 105, 'rgba(255,255,255,.12)', 'rgba(60,0,14,.35)'); g.fillRect(0, 80, 165, 25);
  g.fillStyle = '#ffd86a'; g.fillRect(0, 78, 165, 2.6); g.fillStyle = 'rgba(80,0,16,.35)'; g.fillRect(0, 80.6, 165, 1.4);
  g.setLineDash([4, 3.4]); line(g, 'rgba(255,220,190,.55)', 1.1, 0, 5, 165, 5); g.setLineDash([]); // stitching
  g.font = '57px ' + FD; g.textAlign = 'center'; g.fillStyle = 'rgba(90,0,18,.55)'; g.fillText('CMU', 85.5, 63); g.strokeStyle = '#8d0a22'; g.lineWidth = 5; g.strokeText('CMU', 84, 60.5); g.fillStyle = '#fff'; g.fillText('CMU', 84, 60.5);
  return (flagCloth = c);
}
// `hoist` 0: tied at the left edge; 1: tied at the right, streaming left
function wavingFlag(x, y, s, t, hoist = 0) {
  const f = flagSprite(), n = 33;
  for (let i = 0; i < n; i++) {
    const k = i / n, free = hoist ? 1 - k : k, wave = k * 5.4 - t * 0.09, dy = (Math.sin(wave) * 10 + free * 9) * Math.sqrt(free) * s, X = x + k * 165 * s, w = (165 / n) * s;
    ctx.drawImage(f, k * f.width, 0, f.width / n + 1, f.height, X, y + dy, w + 0.8, 105 * s);
    const sh = Math.cos(wave) * 0.26 * Math.sqrt(free); ctx.fillStyle = sh > 0 ? `rgba(60,0,15,${sh})` : `rgba(255,255,255,${-sh * 0.8})`; ctx.fillRect(X, y + dy, w + 0.4, 105 * s);
  }
}
function drawGoal() {
  if (gameState === 'bossFight' || gameState === 'bossDefeated') return;
  const x = goalX + 32 - camera.x, t = reducedMotion ? 0 : frameCount;
  if (x < -240 || x > W + 60) return;
  ctx.globalAlpha = 0.8 + Math.sin(t * 0.06) * 0.2; // a column of light marks the spot from afar
  putSprite(ctx, sprite('goalBeam', 150, 430, g => { poly(g, lin(g, 0, -215, 0, 215, 'rgba(255,230,150,0)', 'rgba(255,230,150,.52)'), -34, -215, 34, -215, 66, 215, -66, 215); poly(g, lin(g, 0, -215, 0, 215, 'rgba(255,250,220,0)', 'rgba(255,250,220,.5)'), -13, -215, 13, -215, 28, 215, -28, 215); }), x, GROUND_Y - 215);
  ctx.globalAlpha = 1;
  putSprite(ctx, sprite('goalPole', 110, 420, g => { // y here is GROUND_Y - 210
    const y = 210, metal = lin(g, -5, 0, 5, 0, '#7d869a', '#ffffff', '#c3cad8', '#8b93a7');
    disc(g, 'rgba(20,8,40,.35)', 0, y - 1, 46, 7);
    box(g, '#4b4560', -41, y - 14, 82, 14, 4); box(g, lin(g, 0, y - 14, 0, y, '#b9b2c9', '#7b7391'), -41, y - 14, 82, 11, 4);
    box(g, '#4b4560', -29, y - 28, 58, 16, 4); box(g, lin(g, 0, y - 28, 0, y - 14, '#e6e1f0', '#938ba8'), -29, y - 28, 58, 13, 4);
    paw(g, 0, y - 21, 0.42, '#c41230');
    box(g, metal, -4.5, y - 372, 9, 346, 4); for (const h of [32, 214, 262, 366]) box(g, lin(g, -7, 0, 7, 0, '#a8741c', '#fff0a8', '#c98a14'), -6.5, y - h, 13, 6, 2);
    disc(g, '#8a5608', 0, y - 384, 14); disc(g, rad(g, -4, y - 389, 17, '#fffbe0', '#ffd24d', '#c98a14'), 0, y - 384, 12.6); disc(g, 'rgba(255,255,255,.9)', -4, y - 389, 3.4, 2.4, -0.6);
    line(g, 'rgba(70,50,60,.7)', 1.4, 7, y - 368, 8.5, y - 200, 7, y - 34); // halyard
  }), x, GROUND_Y - 210);
  wavingFlag(x - 169, GROUND_Y - 362, 1, -t, 1); // streams to the left, so it is visible as you arrive
  const s = (t * 0.012) % 1; if (s < 0.25) glint(ctx, x - 4, GROUND_Y - 390, Math.sin(s / 0.25 * Math.PI) * 1.1);
}
function pennantSprite() {
  return sprite('pennant', 78, 56, g => {
    const path = () => { g.beginPath(); g.moveTo(-39, -26); g.quadraticCurveTo(-6, -23, 37, -1); g.quadraticCurveTo(-6, 21, -39, 26); g.closePath(); };
    path(); g.fillStyle = tartanFill(g); g.fill();
    g.save(); path(); g.clip(); g.fillStyle = lin(g, 0, -26, 0, 26, 'rgba(255,255,255,.3)', 'rgba(255,255,255,0)', 'rgba(60,0,14,.4)'); g.fillRect(-39, -26, 78, 52); g.fillStyle = '#c98a14'; g.fillRect(-39, -28, 6, 56); g.fillStyle = '#ffe48a'; g.fillRect(-39, -28, 3, 56); g.restore();
    path(); g.strokeStyle = '#ffd86a'; g.lineWidth = 2; g.stroke();
    disc(g, 'rgba(110,8,26,.8)', -14, 0, 14); paw(g, -14, 1, 0.66, '#fff');
  });
}
const flagsUp = new Map(); // column -> frame its flag was raised
function drawCheckpoints() { checkpoints.forEach((c, i) => drawCheckpoint(c, i <= checkpointAt)); }
function drawCheckpoint(col, on) { // a pennant: hangs limp, then rises and lights up when reached
  if (!on) flagsUp.set(col, null); else if (!flagsUp.has(col)) flagsUp.set(col, -999); else if (flagsUp.get(col) === null) flagsUp.set(col, frameCount);
  const x = col * T + 18 - camera.x;
  if (x < -110 || x > W + 40) return;
  const y = groundRow(col) * T, t = reducedMotion ? 0 : frameCount, age = on ? frameCount - flagsUp.get(col) : 0;
  const k = !on ? 0 : reducedMotion || age < 0 ? 1 : Math.min(1, age / 30), up = 1 - Math.pow(1 - k, 3) + Math.sin(k * Math.PI) * 0.13;
  if (on) glow(ctx, x + 4, y - 146, 64 + Math.max(0, 40 - age) * 1.4 + Math.sin(t * 0.07) * 4, '#ffd98a', 0.4 + k * 0.2);
  putSprite(ctx, sprite('checkPole:' + (on ? 1 : 0), 60, 176, g => { // y here is ground - 80
    const b = 80; disc(g, 'rgba(20,8,40,.3)', 2, b, 25, 4.5);
    box(g, '#3f3a50', -19, b - 11, 42, 11, 4); box(g, lin(g, 0, b - 11, 0, b, '#a9a3ba', '#6f6884'), -19, b - 11, 42, 8.6, 4);
    box(g, lin(g, -3, 0, 5, 0, '#7d869a', '#ffffff', '#aab2c4', '#7d869a'), -2.5, b - 148, 7, 138, 3); for (const h of [18, 146]) box(g, on ? '#e9b13c' : '#9aa0b4', -4.5, b - h, 11, 4.6, 2);
    disc(g, on ? '#8a5608' : '#6f7488', 1, b - 153, 8.6); disc(g, on ? rad(g, -2, b - 156, 11, '#fffbe0', '#ffd24d', '#d9971c') : rad(g, -2, b - 156, 11, '#ffffff', '#c3c8d6', '#8f95a9'), 1, b - 153, 7.4);
  }), x + 2.5, y - 80);
  if (!on) { // furled and waiting, stirring a little
    ctx.save(); ctx.translate(x + 6, y - 88); ctx.rotate(Math.sin(t * 0.03 + col) * 0.035 - 0.04);
    putSprite(ctx, sprite('pennantLimp', 40, 76, g => {
      g.translate(-18, -34); const cloth = () => { g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(10, 3, 17, 10, 18, 26); g.bezierCurveTo(19, 40, 25, 50, 21, 66); g.bezierCurveTo(14, 60, 12, 62, 8, 55); g.bezierCurveTo(4, 57, 3, 50, 0, 48); g.closePath(); };
      cloth(); g.fillStyle = lin(g, 0, 0, 24, 0, '#c3c7d6', '#8f95aa', '#b7bccd', '#7f849a'); g.fill(); g.save(); cloth(); g.clip(); for (const [a, b] of [[5, 7], [11, 15]]) { g.strokeStyle = 'rgba(70,74,100,.5)'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(a, 0); g.quadraticCurveTo(a + 3, 28, b, 66); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(a + 2.4, 0); g.quadraticCurveTo(a + 5.4, 28, b + 2.6, 66); g.stroke(); } g.restore(); cloth(); g.strokeStyle = '#6f7488'; g.lineWidth = 1.8; g.stroke();
    }), 18, 34); ctx.restore(); return;
  }
  const s = pennantSprite(), n = 13, top = y - 58 - up * 60, limp = 1 - Math.min(1, k * 1.6);
  for (let i = 0; i < n; i++) {
    const q = i / n, wave = Math.sin(q * 4.6 - t * 0.13) * (2 + 5.5 * k + (age < 60 ? 3 : 0)) * q, sag = limp * (q * 26 + q * q * 10), w = 78 / n * (1 - limp * 0.7);
    ctx.drawImage(s.c, q * s.c.width, 0, s.c.width / n + 1, s.c.height, x + 6 + i * w, top - 28 + wave + sag, w + 0.8, 56);
    const sh = Math.cos(q * 4.6 - t * 0.13) * 0.2 * q; if (sh > 0.03) { const h = 52 * (1 - q); ctx.fillStyle = `rgba(50,0,12,${sh})`; ctx.fillRect(x + 6 + i * w, top - h / 2 + wave + sag, w + 0.3, h); }
  }
  const tw = (t * 0.013 + col) % 1; if (tw < 0.22) glint(ctx, x + 1, y - 156, Math.sin(tw / 0.22 * Math.PI) * 0.8);
}
function paw(g, x, y, s, color) { disc(g, color, x, y + 5 * s, 10 * s, 8 * s); for (const [a, b, c] of [[-11, -5, 0.4], [-4, -12, 0.1], [5, -12, -0.1], [12, -5, -0.4]]) disc(g, color, x + a * s, y + b * s, 4.2 * s, 5.6 * s, -c); }

// Bubble around Scotty in Invincible mode
function drawShield() {
  const x = player.x - camera.x + 28, y = player.y + 22, t = reducedMotion ? 0 : frameCount, k = 1 + Math.sin(t * 0.1) * 0.035;
  ctx.save(); ctx.translate(x, y); ctx.scale(k * (1 + Math.min(0.06, Math.abs(player.vx) * 0.008)), k);
  putSprite(ctx, sprite('bubble', 140, 140, g => {
    g.fillStyle = rad(g, 0, 0, 62, [0, 'rgba(120,175,255,.06)'], [0.62, 'rgba(120,175,255,.16)'], [0.9, 'rgba(86,146,255,.5)'], [1, 'rgba(66,120,250,.72)']); g.beginPath(); g.arc(0, 0, 61, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(48,96,226,.8)'; g.lineWidth = 6; g.stroke(); g.strokeStyle = '#eef6ff'; g.lineWidth = 2.6; g.stroke();
    g.strokeStyle = 'rgba(255,190,240,.5)'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 55, 0.12 * Math.PI, 0.42 * Math.PI); g.stroke(); g.strokeStyle = 'rgba(170,255,230,.5)'; g.beginPath(); g.arc(0, 0, 51.5, 0.16 * Math.PI, 0.38 * Math.PI); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 5.4; g.beginPath(); g.arc(0, 0, 51, Math.PI * 1.1, Math.PI * 1.34); g.stroke(); g.beginPath(); g.arc(0, 0, 51, Math.PI * 1.4, Math.PI * 1.43); g.stroke();
  }), 0, 0);
  const a = t * 0.05; glint(ctx, Math.cos(a) * 61, Math.sin(a) * 61, 0.6, '#d8e8ff'); glint(ctx, Math.cos(a + 2.6) * 61, Math.sin(a + 2.6) * 61, 0.36, '#d8e8ff');
  ctx.restore();
}

// ============================================================
// EFFECTS
// A particle's `kind` decides how the core moves it ('dust' and 'spark' float, the rest fall);
// `look` decides how it is drawn, `g` adds weight and `drag` slows it. All decoration: nothing here
// feeds back into play.
// ============================================================
const fx = { quiet: false, streak: 0, note: null, coinAt: -999, pause: null, wet: false, tick: 0 };
const FX_HOLD = [0, 0.04, 0.2, 0.48, 0.76, 0.92]; // how a stomp lingers: share of the real movement shown
const FX_LADDER = ['#ffe07a', '#ffd24d', '#ffbe4a', '#ffa05c', '#ff8a80', '#ff8fc0', '#d9a0ff', '#a9bcff', '#8fe6ff', '#8ff5d5'];
const FX_HONOURS = { 5: 'HONOR ROLL!', 10: 'DEAN\u2019S LIST!', 15: 'SUMMA CUM LAUDE!' };
function fxAdd(p) { if (particles.length < 260) particles.push({ vx: 0, vy: 0, life: 30, max: p.life || 30, size: 6, color: '#ffffff', kind: 'spark', ...p }); }
const fxRnd = (a, b) => a + Math.random() * (b - a);

// Everything the core announces with a floating score lands here, and gets its flourish
function popText(x, y, text, color = '#fff') {
  let size = 30;
  if (text === '+100') { y -= 14; const n = fxCoin(x); if (n) { size = 28 + Math.min(n, 10) * 1.6; color = FX_LADDER[Math.min(n, FX_LADDER.length) - 1]; } }
  else if (text === '+200') { size = 28; y -= fxStomp(x, y); x -= player.facing * 74; y += 14; } // on the side he is not heading for
  else if (text === '+500') { fx.pause = { f: frameCount, x: player.x, y: player.y }; fxBurst(x, y + 50, 9, '#ffd24d', 5); }
  else if (text === '+2 LIVES' || text === '+250') fxShield(x, y + 34);
  else if (text === '+250 EXTRA CREDIT') fxRelic(x, y + 34);
  const note = { x, y, vx: 0, vy: -1.5, life: 50, max: 50, color, size: 0, kind: 'text', text, font: size, under: true };
  if (text === '+100') { if (fx.note && Math.abs(fx.note.x - x) < 130) fx.note.life = Math.min(fx.note.life, 7); fx.note = note; } // one tally at a time along a row of coins
  particles.push(note);
}
function fxWord(x, y, text, color, size = 27, life = 58) { particles.push({ x, y, vx: 0, vy: -1.5, life, max: life, color, size: 0, kind: 'text', text, font: size, pop: true, under: true }); }
function fxBurst(x, y, n, color, v, look = 'star') { for (let i = 0; i < n; i++) { const a = (i + Math.random() * 0.6) / n * TAU; fxAdd({ x, y, vx: Math.cos(a) * v * fxRnd(0.7, 1.2), vy: Math.sin(a) * v * fxRnd(0.7, 1.2), color, look, life: 26 + Math.random() * 12, size: fxRnd(7, 12), drag: 0.92, under: true }); } }
function fxCoin(x) { // returns how many coins he has caught in a row
  const c = collectibles.find(c => c.collected && !c.shown && Math.abs(c.x + 24 - x) < 1);
  if (!c) return 0;
  c.shown = true;
  fx.streak = coinStreakNext(); fx.coinAt = frameCount;
  const n = fx.streak, hue = FX_LADDER[Math.min(n, FX_LADDER.length) - 1], y = c.y + 24;
  fxAdd({ x: c.x + 24 - camera.x, y, look: 'coin', life: 24, theme: currentLevel }); // off to the purse
  fxBurst(c.x + 24, y, Math.min(4 + n, 11), hue, 3 + Math.min(n, 8) * 0.3, 'glint');
  if (FX_HONOURS[n]) { fxWord(c.x + 24, y - 70, FX_HONOURS[n], hue, 36); fxBurst(c.x + 24, y, 12, '#ffd24d', 7); }
  return n;
}
function coinStreakNext() { return frameCount - fx.coinAt < 110 && frameCount >= fx.coinAt ? fx.streak + 1 : 1; } // what the coin being caught now will make it (sound plays first)
function fxStomp(x, y) {
  const e = enemies.find(e => e.squishTimer === 8 && Math.abs(e.x + e.w / 2 - x) < 1);
  if (!e) return 0;
  if (gameMode !== 2) fx.pause = { f: frameCount, x: player.x, y: player.y };
  castStomped(e);
  // with another enemy close by, keep the flash small and the words above its head: its face is a warning
  const close = enemies.some(o => o !== e && o.alive && !(o.squishTimer > 0) && Math.abs(o.x - e.x) < 130 && Math.abs(o.y - e.y) < 90), up = close ? 52 : 0; fx.quiet = close;
  fxAdd({ x, y: e.y + 10, look: 'impact', life: close ? 6 : 8, size: close ? 34 : 62, under: true });
  fxBurst(x, e.y + 14, close ? 2 : 4, '#ffd24d', 6);
  fxWord(x - player.facing * 74, y - 13 - up, castQuip(e), '#ffe9b0', 25, 44);
  return up; // how far to lift the score
}
function fxShield(x, y) {
  fxAdd({ x, y, look: 'halo', life: 28, color: '#ffd24d', size: 96, under: true });
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; fxAdd({ x, y, vx: Math.cos(a) * 3.2, vy: Math.sin(a) * 3.2 - 1, look: 'heart', life: 44, size: fxRnd(8, 13), color: i % 2 ? '#ff5f78' : '#ffffff', drag: 0.94, under: true }); }
}
function fxRelic(x, y) {
  fxAdd({ x, y, look: 'halo', life: 40, color: '#aef5ff', size: 170, under: true }); fxAdd({ x, y, look: 'halo', life: 30, color: '#ffffff', size: 100, under: true });
  fxBurst(x, y, 16, '#aef5ff', 7, 'glint'); fxBurst(x, y, 8, '#ffffff', 4, 'glint');
}
function fxHold() { // offset that keeps Scotty planted on an enemy for a few frames
  if (!fx.pause || reducedMotion || player.dead) return null;
  const age = frameCount - fx.pause.f;
  if (age < 0 || age >= FX_HOLD.length) { fx.pause = null; return null; }
  const k = 1 - FX_HOLD[age]; return [(fx.pause.x - player.x) * k, (fx.pause.y - player.y) * k];
}

// --- Under his feet
const FX_BITS = { sand: ['#ffe9c0', '#e8c48a', '#c99a5c'], grass: ['#5fb04a', '#8fd05a', '#3f8a44'], snow: ['#ffffff', '#eef3ff', '#c9d6f6'], ice: ['#ffffff', '#bfeaff', '#8fd2f2'], board: null };
function fxSurface(x, y, n, v) {
  const on = scottySurface(x, y), cols = FX_BITS[on];
  if (!cols || particles.length > 150) return;
  const many = Math.min(6, on === 'ice' || on === 'snow' ? n : Math.ceil(n * 0.6));
  for (let i = 0; i < many; i++) fxAdd({
    x: x + fxRnd(-13, 13), y: y - 3, vx: fxRnd(-v, v) * 1.1, vy: -fxRnd(0.5, 1.2) * v, color: cols[i % 3], life: 20 + Math.random() * 14, g: on === 'snow' ? 0.1 : 0.2, kind: 'bit',
    look: on === 'ice' ? 'shard' : on === 'snow' ? 'flake' : on === 'grass' ? 'blade' : 'grain', size: on === 'sand' ? fxRnd(1.4, 2.6) : fxRnd(2.4, 4.4),
  });
  if (on === 'snow' && n > 4) for (const m of [-1, 1]) fxAdd({ x: x + m * 30, y: y - 5, vx: m * v * 0.8, vy: -0.4, kind: 'dust', color: '#ffffff', size: 11, life: 26 });
}
function fxLanding(x, y) { // a heavy landing pushes a ring of dust out along the ground
  fxAdd({ x, y, look: 'shock', life: 16, size: 62, color: city().dust });
  for (const m of [-1, 1]) for (let i = 0; i < 2; i++) fxAdd({ x: x + m * 26, y: y - 4, vx: m * (2.4 + i * 1.4), vy: -0.35 * i, kind: 'dust', color: city().dust, size: 9 - i * 2, life: 20 + i * 3, drag: 0.9 });
}
function fxLaunch(x, y) { // off a bounce pad
  fxAdd({ x, y: y - 4, look: 'shock', life: 18, size: 78, color: '#fff3c0' });
  for (let i = 0; i < 7; i++) fxAdd({ x: x + (i - 3) * 9, y: y - 6, vx: (i - 3) * 0.7, vy: -fxRnd(5, 9), look: 'star', color: i % 2 ? '#ffffff' : '#ffd24d', size: fxRnd(6, 10), life: 28, drag: 0.93 });
}
function fxDoubleJump(x, y) { // a kick off thin air, leaving a paw print behind
  fxAdd({ x, y: y + 2, look: 'shock', life: 17, size: 54, color: '#ffffff' });
  fxAdd({ x, y: y + 6, vy: 0.5, look: 'paw', life: 30, size: 1 });
  for (const m of [-1, 1]) for (let i = 0; i < 2; i++) fxAdd({ x: x + m * 10, y: y + 2, vx: m * (1.6 + i * 1.3), vy: 0.7, kind: 'dust', color: '#ffffff', size: 8 - i * 2, life: 20, drag: 0.92 });
}
function fxTrail(x, y) { fxAdd({ x: x + fxRnd(-18, 18), y: y + 10, look: 'streak', life: 14, size: fxRnd(26, 44), color: '#ffffff' }); }
function fxDig(x, y, facing) {
  const on = scottySurface(x, y), cols = on === 'grass' ? ['#8a5a34', '#6b4226', '#5fb04a'] : FX_BITS[on] || FX_BITS.sand; // flung out behind him
  for (let i = 0; i < 2; i++) fxAdd({ x: x - facing * fxRnd(40, 52), y: y - 7, vx: -facing * fxRnd(1.6, 5), vy: -fxRnd(2.2, 5.4), g: 0.2, kind: 'bit', look: 'clod', color: cols[Math.floor(Math.random() * 3)], size: fxRnd(2.4, 5), life: 40 });
  if (Math.random() < 0.3) fxAdd({ x: x + facing * 14, y: y - 2, vx: facing * 0.6, vy: -0.3, kind: 'dust', color: city().dust, size: 5, life: 20 });
}
function fxSplash(x, up) {
  const c = city().splash || city().pit[0], y = 908;
  for (let i = 0; i < 15; i++) fxAdd({ x: x + (i - 7) * 5, y: y - fxRnd(0, 8), vx: (i - 7) * fxRnd(0.2, 0.8), vy: -fxRnd(2.4, up ? 12.5 : 10) * (1 - Math.abs(i - 7) * 0.06), g: 0.28, kind: 'bit', look: 'drop', color: i % 3 ? c : '#ffffff', size: fxRnd(3, 6), life: 46 });
  for (const s of [70, 110]) fxAdd({ x, y, look: 'shock', life: 22 + s / 10, size: s, color: '#ffffff' });
}
function fxStep() { // once per game step
  fx.tick++;
  if (fx.quiet) { for (const p of particles) if (p.color === '#ff4444' && !p.look) p.size *= 0.55; fx.quiet = false; }
  for (const p of particles) { if (p.g) p.vy += p.g; if (p.drag) { p.vx *= p.drag; p.vy *= p.drag; } }
  if (screenShakeAge() === 1 && gameMode !== 2) { fxAdd({ x: player.x + 24 + player.facing * 22, y: player.y + 26, look: 'impact', life: 8, size: 42, under: true }); fxAdd({ x: player.x + 24, y: player.y + 28, look: 'halo', life: 14, size: 58, color: '#ff8a80', under: true }); }
  // in and out of the water at the bottom of a pit
  const x = player.x + 24, wet = player.y + 40 > 908;
  if (wet !== fx.wet && Math.abs(player.vy) > 2) fxSplash(x, player.vy < 0);
  fx.wet = wet;
  if (reducedMotion) return;
  if (fx.tick % 6 === 0) for (const r of relics) if (!r.collected && onScreen(r.x, r.w)) { // relics shed starlight as they drift
    const a = Math.random() * TAU, d = fxRnd(26, 46); fxAdd({ x: r.x + 24 + Math.cos(a) * d, y: r.y + 24 + Math.sin(a) * d, vx: Math.cos(a) * 0.3, vy: 0.5, look: 'glint', color: Math.random() < 0.5 ? '#aef5ff' : '#ffffff', size: fxRnd(4, 9), life: 40 });
  }
  if (fx.streak > 2 && frameCount - fx.coinAt < 110 && fx.tick % 4 === 0 && Math.abs(player.vx) + Math.abs(player.vy) > 2) // a good run glitters behind him
    fxAdd({ x: x - player.vx * 4 + fxRnd(-10, 10), y: player.y + fxRnd(8, 50), vy: 0.4, look: 'glint', color: FX_LADDER[Math.min(fx.streak, FX_LADDER.length) - 1], size: fxRnd(5, 5 + Math.min(fx.streak, 10) * 0.7), life: 30 });
}

// --- Drawing them
function fxPuff(color) { // soft, lumpy cloud, lit from above
  return sprite('puff:' + color, 40, 40, g => {
    const c = color.length === 7 ? color : '#ffffff', lumps = [[-6, 3, 9], [6, 4, 8], [0, -4, 10], [9, -3, 6], [-9, -3, 6]];
    for (const [x, y, r] of lumps) { g.fillStyle = rad(g, x - 1, y - 3, r * 1.35, alphaHex(c, 1), alphaHex(c, 0.85), alphaHex(c, 0)); g.beginPath(); g.arc(x, y, r * 1.35, 0, TAU); g.fill(); }
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = lin(g, 0, -14, 0, 16, 'rgba(255,255,255,.5)', 'rgba(255,255,255,0)', 'rgba(60,40,90,.28)'); g.fillRect(-20, -20, 40, 40);
  });
}
function fxStar(color) { return sprite('starlet:' + color, 30, 30, g => { star(g, 0, 0, 14.4, 'rgba(70,20,40,.75)'); star(g, 0, 0, 12, color); star(g, -0.8, -1.2, 6.6, 'rgba(255,255,255,.75)'); }); }
const FX_LOOK = { // (x, y on screen, a = life left 1..0, q = 1 - a)
  star(p, x, a) { ctx.save(); ctx.translate(x, p.y); ctx.rotate(p.life * 0.16 * (p.vx < 0 ? -1 : 1)); putSprite(ctx, fxStar(p.color), 0, 0, p.size / 12 * Math.min(1, a * 2.4)); ctx.restore(); },
  glint(p, x, a) { glint(ctx, x, p.y, p.size / 13 * Math.sin(Math.min(1, a * 1.15) * Math.PI * 0.92 + 0.2), p.color); },
  coin(p, x, a, q) { // arcs up to the counter in the corner, in screen space
    const u = q * q * (3 - 2 * q), v = 1 - u, sx = p.x, cx = sx * 0.55 - 40, cy = Math.min(p.y, 330) - 150;
    ctx.globalAlpha = Math.min(0.9, a * 4); drawCoin(v * v * sx + 2 * v * u * cx + u * u * 50, v * v * p.y + 2 * v * u * cy + u * u * 43, reducedMotion ? 1 : Math.cos(q * 13), p.theme, 0.62 - u * 0.22);
  },
  impact(p, x, a, q) { // comic flash where the paws landed
    const s = sprite('impact', 150, 110, g => { for (const [k, c] of [[1, '#ffd24d'], [0.76, '#ffffff']]) { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 22; i++) { const b = i / 22 * TAU, d = i % 2 ? 0.52 : 0.82 + (i * 7 % 5) * 0.045; g.lineTo(Math.cos(b) * 74 * d * k, Math.sin(b) * 52 * d * k); } g.closePath(); g.fill(); } });
    ctx.globalAlpha = Math.min(1, a * 1.8); putSprite(ctx, s, x, p.y, (0.55 + q * 0.55) * p.size / 62);
  },
  halo(p, x, a, q) { ctx.globalAlpha = a; ctx.strokeStyle = p.color; ctx.lineWidth = 9 * a + 1; ctx.beginPath(); ctx.arc(x, p.y, 14 + p.size * (1 - a * a), 0, TAU); ctx.stroke(); if (q < 0.4) glow(ctx, x, p.y, p.size, p.color, 0.7 - q * 1.7); },
  shock(p, x, a) { ctx.globalAlpha = a * 0.8; ctx.strokeStyle = p.color; ctx.lineWidth = 5 * a + 0.6; const r = 12 + p.size * (1 - a * a); ctx.beginPath(); ctx.ellipse(x, p.y, r, r * 0.2, 0, 0, TAU); ctx.stroke(); },
  heart(p, x, a) { ctx.globalAlpha = Math.min(1, a * 2); ctx.save(); ctx.translate(x, p.y); ctx.rotate(Math.sin(p.life * 0.2) * 0.3); const k = p.size / 14; ctx.scale(k, k); heartPath(ctx, 1); ctx.fillStyle = p.color; ctx.fill(); disc(ctx, 'rgba(255,255,255,.7)', -6, -6, 3, 2.4, -0.6); ctx.restore(); },
  paw(p, x, a, q) { ctx.globalAlpha = Math.min(1, a * 1.6); const k = 0.62 + q * 0.4; putSprite(ctx, sprite('fxPaw', 50, 50, g => { paw(g, 0, 2, 1.32, 'rgba(255,255,255,.95)'); paw(g, 0, 2, 0.98, '#d5122f'); }), x, p.y, k); },
  streak(p, x, a) { ctx.globalAlpha = a * 0.7; line(ctx, p.color, 3.4 * a + 0.6, x, p.y, x, p.y + p.size); },
  drop(p, x, a) { ctx.globalAlpha = Math.min(1, a * 3); ctx.save(); ctx.translate(x, p.y); ctx.rotate(Math.atan2(p.vy, p.vx)); const s = Math.min(1.9, 1 + Math.hypot(p.vx, p.vy) * 0.08); disc(ctx, p.color, 0, 0, p.size * s, p.size * 0.72); disc(ctx, 'rgba(255,255,255,.8)', p.size * 0.3, -p.size * 0.2, p.size * 0.28); ctx.restore(); },
  grain(p, x, a) { ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.color; ctx.fillRect(x - p.size / 2, p.y - p.size / 2, p.size, p.size); },
  flake(p, x, a) { ctx.globalAlpha = Math.min(1, a * 2); disc(ctx, p.color, x, p.y, p.size * 0.75); },
  shard(p, x, a) { ctx.globalAlpha = Math.min(1, a * 2); const r = p.life * 0.25, s = p.size; poly(ctx, p.color, x + Math.cos(r) * s, p.y + Math.sin(r) * s, x + Math.cos(r + 2.4) * s * 0.7, p.y + Math.sin(r + 2.4) * s * 0.7, x + Math.cos(r + 3.9) * s * 0.7, p.y + Math.sin(r + 3.9) * s * 0.7); },
  blade(p, x, a) { ctx.globalAlpha = Math.min(1, a * 2); const r = p.life * 0.2 + p.size, s = p.size * 1.5; line(ctx, p.color, 2.2, x - Math.cos(r) * s, p.y - Math.sin(r) * s, x + Math.cos(r) * s, p.y + Math.sin(r) * s); },
  clod(p, x, a) { ctx.globalAlpha = Math.min(1, a * 3); disc(ctx, p.color, x, p.y, p.size, p.size * 0.8, p.life * 0.2); },
};
Object.assign(FX_LOOK, CAST_LOOK);
const FX_PLAIN = { '#FFD700': 'glint', '#ffd700': 'glint', '#aef5ff': 'glint', '#ff4444': 'star', '#ffffff': 'star', '#4af': 'star' }; // sprays from the core
// Words, rings and flashes marked `under` are drawn by drawScotty just before he is, so nothing ever hides him
function drawParticles(under = false) {
  ctx.lineCap = 'round';
  for (const p of particles) {
    const back = p.under || p.ring || (!p.look && !p.kind && FX_PLAIN[p.color] && p.size !== 6); // the core's own sprays go behind him too
    if (under ? !back : back && p.seen === frameCount) continue;
    if (under) p.seen = frameCount;
    const x = p.x - camera.x, a = Math.max(0, Math.min(1, p.life / 40));
    if (p.look !== 'coin' && (x < -160 || x > W + 160) && p.kind !== 'text') continue;
    ctx.globalAlpha = a;
    if (p.look && FX_LOOK[p.look]) { const k = Math.max(0, Math.min(1, p.life / (p.max || 40))); ctx.globalAlpha = Math.min(1, k * 2.5); FX_LOOK[p.look](p, x, k, 1 - k); }
    else if (p.ring) { const k = p.life / 30, r = 10 + (1 - k * k) * 52; ctx.globalAlpha = k; ctx.strokeStyle = p.color; ctx.lineWidth = 4.4 * k + 0.5; ctx.beginPath(); ctx.arc(x, p.y, r, 0, TAU); ctx.stroke(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.8 * k; ctx.beginPath(); ctx.arc(x, p.y, r * 0.72, 0, TAU); ctx.stroke(); }
    else if (p.kind === 'text') {
      const age = (p.max || 50) - p.life, k = reducedMotion ? 1 : p.pop ? (age < 5 ? 0.5 + age * 0.14 : 1 + Math.max(0, 10 - age) * 0.022) : Math.min(1, 0.6 + age * 0.09);
      ctx.save(); ctx.globalAlpha = Math.min(1, p.life / 16); ctx.translate(x, p.y); if (p.pop) ctx.rotate(-0.05); ctx.scale(k, k);
      ctx.font = (p.font || 30) + 'px ' + FD; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(30,10,40,.88)'; ctx.lineWidth = 7; ctx.strokeText(p.text, 0, 0); ctx.fillStyle = p.color; ctx.fillText(p.text, 0, 0); ctx.restore();
    }
    else if (p.kind === 'dust') { ctx.globalAlpha = Math.min(0.72, a * 1.25); putSprite(ctx, fxPuff(p.color), x, p.y - (1 - a) * 3, p.size * (1.6 - a) / 11); }
    else if (p.kind === 'confetti') { ctx.save(); ctx.translate(x, p.y); ctx.rotate(p.life * 0.13 + p.size); ctx.scale(1, Math.cos(p.life * 0.21)); ctx.fillStyle = p.color; ctx.fillRect(-p.size, -p.size * 0.5, p.size * 2, p.size); ctx.restore(); }
    else if (FX_PLAIN[p.color] && p.kind !== 'spark' && p.size !== 6) FX_LOOK[FX_PLAIN[p.color]](p, x, Math.min(1, a));
    else { // a firework ember with a short tail
      const c = p.color.length === 7 ? p.color : '#ffffff'; glow(ctx, x, p.y, p.size * 2.4, c, 0.55);
      if (p.kind !== 'spark') line(ctx, p.color, p.size * 0.5 * a, x - p.vx * 3.2, p.y - p.vy * 3.2, x, p.y);
      disc(ctx, p.color, x, p.y, p.size * 0.6 * (0.4 + a * 0.6)); disc(ctx, 'rgba(255,255,255,.8)', x, p.y, p.size * 0.26 * a);
    }
  }
  ctx.globalAlpha = 1; ctx.lineCap = 'butt';
}

// --- Air: drifting motes or falling snow, plus the closing vignette ---
function drawAir(front) {
  const am = city().ambient, t = reducedMotion ? 0 : frameCount, r = seeded(77);
  if (am.kind === 'snow') {
    const soft = softSprite('glow', '#ffffff', 0.6);
    for (let i = 0; i < am.n; i++) {
      const z = r(), x0 = r() * 1800, y0 = r() * 1000, sway = r() * TAU, big = z > 0.82;
      if (big !== front) continue;
      const x = (((x0 + Math.sin(t * 0.012 + sway) * 34 - t * (0.4 + z) - camera.x * (0.25 + z * 0.9)) % 1720) + 1720) % 1720 - 60, y = (y0 + t * (0.9 + z * 2.4)) % 1000 - 20;
      if (big) stamp(soft, x, y, 9 + z * 4, 9 + z * 4, 0.75); // close to the lens, so out of focus
      else { ctx.globalAlpha = 0.35 + z * 0.6; disc(ctx, '#ffffff', x, y, 1.4 + z * 2.8); }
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
