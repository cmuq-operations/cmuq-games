// ============================================================
// COMMENCEMENT — sunrise over the Cut, between the last boss and the diploma.
// Every position is a function of the clock, so the scene can be skipped, paused or photographed anywhere.
// ============================================================
const CEREMONY = { walk: 320, stairs: 510, stage: 560, give: 610, toss: 735, end: 1110 }; // frames
const STAGE_DECK = 748, STAGE_CARPET = 884;
const commence = { timer: 0, scale: 0, art: {} };
AFTER_LEVEL.pittsburgh = () => { gameState = 'commencement'; commence.timer = 0; menuLock = 30; camera.x = 0; particles = []; bossProjectiles = []; };
STATES.commencement = {
  music: 'ending',
  menu: go => go('Skip'),
  tap() { pressed.Space = true; },
  update() {
    const t = ++commence.timer, over = t >= (reducedMotion ? 420 : CEREMONY.end);
    if (!reducedMotion) { if (t === CEREMONY.give + 40) playSound('relic'); if (t === CEREMONY.toss) playSound('bossDefeat'); }
    if (over || pressed.Space || pressed.Enter) { clearSavedRun(); gameState = 'victory'; menuLock = 90; }
  },
  draw() { drawCommencement(reducedMotion ? CEREMONY.toss + 96 : commence.timer); },
};
const easeInOut = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };

// --- Painted backdrops: the same view in snow and at sunrise, cross-faded --------------
function freeCommencement() { for (const k in commence.art) { freeCanvas(commence.art[k]); delete commence.art[k]; } }
function cutArt(name, scale, paint) {
  const now = Math.min(renderScale, 1.25);
  if (Math.abs(commence.scale - now) > 0.05) { freeCommencement(); commence.scale = now; }
  if (!commence.art[name]) { const c = document.createElement('canvas'), k = scale * now; c.width = Math.round(W * k); c.height = Math.round(H * k); const g = c.getContext('2d'); g.scale(k, k); g.lineCap = g.lineJoin = 'round'; paint(g); commence.art[name] = c; }
  return commence.art[name];
}
function cutSky(g, dawn) {
  if (dawn) {
    g.fillStyle = lin(g, 0, 0, 0, 720, [0, '#3d4fae'], [0.28, '#7a6cc4'], [0.52, '#e58aa6'], [0.74, '#ffb980'], [1, '#ffe6ac']); g.fillRect(0, 0, W, H);
    skyGlow(g, 700, 600, 900, '#ffb45a', 0.6);
    for (const [x, y, w, h, c, a] of [[260, 150, 460, 26, '#ffb8c0', 0.5], [1250, 110, 520, 30, '#ffc6b8', 0.5], [820, 250, 480, 20, '#ffd9b0', 0.55], [140, 330, 380, 22, '#fff0cc', 0.55], [1450, 320, 380, 24, '#ffe3b8', 0.55], [700, 400, 520, 16, '#fff3d2', 0.6]]) streakCloud(g, x, y, w, h, c, a);
  } else {
    g.fillStyle = lin(g, 0, 0, 0, 720, '#141a4a', '#333a80', '#6f64a8', '#a58cbc'); g.fillRect(0, 0, W, H);
    const r = seeded(18); for (let i = 0; i < 90; i++) { g.globalAlpha = 0.25 + r() * 0.6; disc(g, '#fff', r() * W, r() * 360, 0.8 + r() * 1.6); } g.globalAlpha = 1;
    for (const [x, y, w, h, c, a] of [[300, 210, 460, 40, '#565092', 0.7], [1200, 160, 560, 40, '#4c4a90', 0.7], [800, 330, 520, 34, '#7a6cae', 0.6]]) streakCloud(g, x, y, w, h, c, a);
  }
}
function cutTree(g, x, y, s, seed, dawn) { // the same branches, bare under snow or in blossom
  const r = seeded(seed + 9), tips = [], wood = dawn ? '#6b4450' : '#3a3466';
  const branch = (bx, by, a, l, d) => {
    const ex = bx + Math.cos(a) * l, ey = by + Math.sin(a) * l;
    line(g, wood, d * 1.7 * s, bx, by, ex, ey);
    if (!dawn && d < 4) line(g, 'rgba(255,255,255,.9)', d * 0.7 * s, bx, by - d * 0.7 * s, ex, ey - d * 0.7 * s);
    if (d < 2.6) tips.push([ex, ey]);
    if (d > 0.9) for (let i = 0; i < 3; i++) branch(bx + (ex - bx) * (0.6 + i * 0.2), by + (ey - by) * (0.6 + i * 0.2), a + (r() - 0.5) * 1.5, l * (0.55 + r() * 0.2), d * 0.62);
  };
  branch(x, y, -Math.PI / 2, 56 * s, 6);
  if (dawn) for (const [c, k, o] of [['#c9688c', 9, 3], ['#ef9db6', 8, 0], ['#ffd6df', 4.6, -3]]) for (const [a, b] of tips) disc(g, c, a + (r() - 0.5) * 9 * s - o * 0.4 * s, b + (o + (r() - 0.5) * 8) * s, (k * (0.6 + r() * 0.6)) * s);
}
function cutCampus(g, dawn) {
  const k = dawn ? { lit: '#ffe0b0', wall: '#e3a988', dark: '#a86a78', roof: '#8d4f58', edge: '#fff0cc', win: '#8a5a78', glass: '#ffe9b0', far: '#d99aa0', far2: '#c98a9c' } : { lit: '#a79fd0', wall: '#7f78b2', dark: '#4d4888', roof: '#eef2ff', edge: '#ffffff', win: '#3a356c', glass: '#ffd98a', far: '#7f78b4', far2: '#69639f' };
  // hazy Oakland: treeline and the Cathedral of Learning
  const a = ridge(664, 16, 41, 3); hillPath(g, a, W, 760); g.fillStyle = lin(g, 0, 620, 0, 730, k.far, dawn ? '#f0b78e' : '#8f86ba'); g.fill();
  for (const [w, h] of [[96, 100], [72, 170], [50, 236], [34, 276]]) { box(g, lin(g, 905 - w / 2, 0, 905 + w / 2, 0, k.far, k.far2), 905 - w / 2, 690 - h, w, h + 50); for (let i = 0; i < 4; i++) poly(g, k.far, 905 - w / 2 + i * w / 4, 691 - h, 905 - w / 2 + (i + 0.5) * w / 4, 681 - h, 905 - w / 2 + (i + 1) * w / 4, 691 - h); }
  // College of Fine Arts: long, buff, five arched niches
  const arch = (x, y, w, h, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x - w / 2, y); g.lineTo(x - w / 2, y - h + w / 2); g.arc(x, y - h + w / 2, w / 2, Math.PI, 0); g.lineTo(x + w / 2, y); g.closePath(); g.fill(); };
  { const x0 = -30, x1 = 540, y = 716, h = 172;
    g.fillStyle = lin(g, x0, 0, x1, 0, k.wall, k.wall, k.lit); g.fillRect(x0, y - h, x1 - x0, h); g.fillStyle = lin(g, 0, y - h, 0, y, 'rgba(255,255,255,.12)', 'rgba(40,10,60,.22)'); g.fillRect(x0, y - h, x1 - x0, h);
    poly(g, k.roof, x0 - 14, y - h, x0 + 40, y - h - 46, x1 - 50, y - h - 46, x1 + 16, y - h); poly(g, dawn ? 'rgba(255,225,170,.5)' : 'rgba(150,160,220,.4)', x1 - 50, y - h - 46, x1 + 16, y - h, x1 - 60, y - h);
    box(g, k.edge, x0 - 14, y - h - 2, x1 - x0 + 30, 8, 3); box(g, 'rgba(40,10,60,.28)', x0, y - h + 6, x1 - x0, 7); box(g, k.edge, x0, y - 98, x1 - x0, 4);
    for (let i = 0; i < 13; i++) { const wx = x0 + 36 + i * 42; box(g, k.edge, wx - 10, y - h + 20, 20, 40, 2); box(g, (i * 7) % 5 < 2 ? k.glass : k.win, wx - 7, y - h + 23, 14, 34, 1); }
    for (let i = 0; i < 5; i++) { const nx = 60 + i * 100; arch(nx, y, 62, 92, k.edge); arch(nx, y, 50, 85, k.dark); if (i === 2) { arch(nx, y, 40, 76, k.glass); line(g, k.dark, 3, nx, y - 74, nx, y); } else { box(g, k.lit, nx - 11, y - 20, 22, 20, 2); disc(g, k.edge, nx, y - 52, 6.5); poly(g, k.edge, nx - 9, y - 20, nx - 7, y - 44, nx + 7, y - 44, nx + 9, y - 20); } }
  }
  // Hamerschlag Hall, its rotunda looking over the stage
  { const x = 1000, y = 716, w = lin(g, x, 0, x + 620, 0, k.lit, k.wall, k.dark);
    box(g, w, x, y - 190, 620, 190); box(g, k.edge, x - 6, y - 197, 632, 9, 3); for (let i = 0; i < 11; i++) arch(x + 34 + i * 56, y - 110, 24, 62, i % 3 ? k.win : k.glass);
    poly(g, w, x + 190, y - 194, x + 310, y - 258, x + 430, y - 194); poly(g, k.roof, x + 180, y - 194, x + 310, y - 268, x + 440, y - 194, x + 424, y - 194, x + 310, y - 254, x + 196, y - 194);
    box(g, lin(g, x + 262, 0, x + 358, 0, k.lit, k.wall, k.dark), x + 262, y - 370, 96, 128); for (let i = 0; i < 6; i++) { arch(x + 274 + i * 14.4, y - 272, 9, 76, k.win); } box(g, k.edge, x + 254, y - 374, 112, 9, 3);
    g.fillStyle = dawn ? lin(g, x + 262, 0, x + 358, 0, '#a9d8c4', '#5f9c94', '#3f6f78') : lin(g, x + 262, 0, x + 358, 0, '#ffffff', '#c3cbf0'); g.beginPath(); g.moveTo(x + 258, y - 374); g.quadraticCurveTo(x + 264, y - 440, x + 310, y - 442); g.quadraticCurveTo(x + 356, y - 440, x + 362, y - 374); g.fill(); line(g, k.edge, 4, x + 310, y - 442, x + 310, y - 474);
  }
  // Walking to the Sky
  { const x = 612, y = 740, tx = 700, ty = 318; line(g, dawn ? '#7d6a8c' : '#c3cbea', 9, x, y, tx, ty); line(g, '#fff', 2.4, x + 3, y, tx + 3, ty); const cols = ['#e8505b', '#2f8fc8', '#f2b63a', '#4aa870', '#7a5ab0', '#e87a3a'];
    for (let i = 0; i < 7; i++) { const t = 0.12 + i * 0.132, px = x + (tx - x) * t - 12, py = y + (ty - y) * t; disc(g, ['#8a5638', '#f0c8a0', '#c68a5c'][i % 3], px, py - 36, 6); box(g, cols[i % 6], px - 6, py - 30, 12, 18, 5); line(g, '#2e2850', 4, px, py - 13, px - 6, py - 1); line(g, '#2e2850', 4, px + 1, py - 13, px + 8, py - 5); } }
  // lawn, paths and long morning shadows
  g.fillStyle = dawn ? lin(g, 0, 706, 0, H, '#f2e58a', '#9ccc58', '#4c9a4c', '#276a45') : lin(g, 0, 706, 0, H, '#f4f6ff', '#d5dbfa', '#a7abdf', '#6d69ad'); g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 40) g.lineTo(x, 716 + Math.sin(x * 0.012) * 4); g.lineTo(W, H); g.fill();
  g.fillStyle = dawn ? '#f1d3ae' : '#c3c6ec'; g.beginPath(); g.moveTo(560, 718); g.quadraticCurveTo(620, 760, 420, 800); g.quadraticCurveTo(200, 850, -10, 852); g.lineTo(-10, 822); g.quadraticCurveTo(220, 812, 380, 780); g.quadraticCurveTo(540, 748, 520, 718); g.fill();
  { const r = seeded(dawn ? 6 : 7); for (let i = 0; i < 260; i++) { const x = r() * W, y = 730 + Math.pow(r(), 1.3) * 220, s = (y - 690) / 160; if (dawn) line(g, r() > 0.5 ? 'rgba(240,250,150,.55)' : 'rgba(20,90,50,.4)', 1.6 + s, x, y, x + (r() - 0.5) * 5, y - 4 - s * 7); else disc(g, r() > 0.5 ? 'rgba(255,255,255,.6)' : 'rgba(110,110,180,.18)', x, y, 8 + r() * 30, 1.4 + s * 1.5); } }
  for (const [x, s, n] of [[30, 1.55, 4], [566, 1.0, 12], [1585, 1.7, 21]]) { disc(g, 'rgba(30,20,70,.2)', x + (x < 700 ? -30 : 30), 752, 90 * s, 9); cutTree(g, x, 752, s, n, dawn); }
  // the Fence, painted overnight
  { const x = 96, y = 806; for (let i = 0; i < 9; i++) { box(g, 'rgba(30,20,70,.18)', x + i * 46 - 4, y - 2, 22, 7, 3); box(g, i % 2 ? '#fff' : RED, x + i * 46, y - 74, 12, 76, 3); } for (const [yy, c, t] of [[y - 70, RED, 'CONGRATS SCOTTY!'], [y - 34, '#fff', 'MY HEART IS IN THE WORK']]) { box(g, 'rgba(30,20,70,.25)', x - 14, yy + 4, 410, 26, 6); box(g, c, x - 14, yy, 410, 26, 6); labelOn(g, t, x + 191, yy + 21, 22, c === RED ? '#fff' : RED, { font: FD }); } if (!dawn) { box(g, '#fff', x - 15, y - 75, 412, 8, 4); box(g, '#fff', x - 15, y - 38, 412, 6, 3); } }
  cutStage(g, dawn);
}
function cutStage(g, dawn) {
  // red carpet, steps, deck and skirt
  poly(g, 'rgba(30,10,50,.25)', -10, STAGE_CARPET + 26, 600, STAGE_CARPET + 26, 580, STAGE_CARPET + 34, -10, STAGE_CARPET + 34); poly(g, lin(g, 0, 0, 600, 0, '#a50f28', '#e2203f'), -10, STAGE_CARPET - 20, 590, STAGE_CARPET - 20, 600, STAGE_CARPET + 26, -10, STAGE_CARPET + 26); line(g, GOLD, 3, -10, STAGE_CARPET - 14, 590, STAGE_CARPET - 14); line(g, GOLD, 3, -10, STAGE_CARPET + 20, 600, STAGE_CARPET + 20);
  for (let i = 0; i < 4; i++) { const x = 562 + i * 27, y = STAGE_CARPET - 34 * (i + 1); box(g, lin(g, x, 0, x + 40, 0, '#d8233f', '#8e0c22'), x, y, 140, STAGE_CARPET + 24 - y); box(g, lin(g, 0, y, 0, y + 34, 'rgba(70,0,20,.05)', 'rgba(70,0,20,.4)'), x, y + 8, 27, 26); box(g, '#ff7d8b', x - 3, y, 34, 8, 3); box(g, GOLD, x - 3, y + 8, 30, 2.5); }
  box(g, 'rgba(30,10,50,.3)', 660, STAGE_CARPET + 14, W, 22); box(g, lin(g, 0, STAGE_DECK, 0, STAGE_CARPET + 24, '#c41230', '#7d0a20'), 668, STAGE_DECK, W - 660, STAGE_CARPET + 24 - STAGE_DECK);
  for (let x = 676; x < W; x += 34) { box(g, lin(g, x, 0, x + 34, 0, 'rgba(255,150,150,.26)', 'rgba(60,0,20,.34)', 'rgba(255,150,150,.05)'), x, STAGE_DECK + 34, 34, STAGE_CARPET - STAGE_DECK - 10); }
  g.save(); g.beginPath(); g.rect(668, STAGE_DECK + 14, W, 30); g.clip(); g.fillStyle = tartanFill(g); g.fillRect(668, STAGE_DECK + 14, W, 30); g.restore(); box(g, GOLD, 668, STAGE_DECK + 42, W, 4); for (let x = 672; x < W; x += 9) line(g, '#ffd97a', 2.4, x, STAGE_DECK + 46, x, STAGE_DECK + 54);
  box(g, lin(g, 0, STAGE_DECK - 4, 0, STAGE_DECK + 16, '#ffe9c4', '#c98f5c'), 662, STAGE_DECK - 4, W, 20, 4); for (let x = 720; x < W; x += 78) line(g, 'rgba(110,60,30,.35)', 2, x, STAGE_DECK - 2, x, STAGE_DECK + 14);
  for (const x of [812, 1084, 1357]) { // tubs of flowers
    const y = STAGE_CARPET + 22, r = seeded(x); poly(g, lin(g, x - 26, 0, x + 26, 0, '#fff6e2', '#c9a887'), x - 27, y - 38, x + 27, y - 38, x + 20, y, x - 20, y); box(g, '#fffaf0', x - 30, y - 43, 60, 9, 4);
    for (let i = 0; i < 26; i++) { const a = Math.PI + r() * Math.PI, d = Math.sqrt(r()); disc(g, i % 2 ? '#2f7d4a' : '#4a9a55', x + Math.cos(a) * d * 38, y - 42 + Math.sin(a) * d * 40, 9, 6, a); }
    for (let i = 0; i < 17; i++) { const a = Math.PI * (1.03 + 0.94 * ((i * 0.618) % 1)), d = 0.35 + 0.65 * ((i * 0.37) % 1), fx = x + Math.cos(a) * d * 38, fy = y - 44 + Math.sin(a) * d * 40, c = ['#ffd24d', '#ffffff', '#ff8fb0'][i % 3]; for (let j = 0; j < 5; j++) disc(g, c, fx + Math.cos(j * 1.257) * 4.4, fy + Math.sin(j * 1.257) * 4.4, 3.6); disc(g, i % 3 ? '#f2a43a' : '#a8501c', fx, fy, 2.8); }
  }
  // arch with the banner, and a string of pennants in the five cities' colours
  for (const x of [738, 1572]) { box(g, lin(g, x - 8, 0, x + 8, 0, '#fff', '#d5dbee', '#8a90b0'), x - 8, 424, 16, STAGE_DECK - 426, 5); disc(g, '#a8741c', x, 420, 13); disc(g, rad(g, x - 4, 415, 15, '#fff6cf', '#ffc93c'), x, 420, 11.5); }
  box(g, 'rgba(30,10,50,.25)', 746, 446, 818, 88, 6); box(g, lin(g, 0, 438, 0, 524, '#e2203f', '#a50f28'), 742, 438, 826, 86, 6); g.save(); g.beginPath(); g.rect(742, 438, 826, 13); g.rect(742, 511, 826, 13); g.clip(); g.fillStyle = tartanFill(g); g.fillRect(742, 438, 826, 90); g.restore(); labelOn(g, 'CLASS OF EVERYWHERE', 1155, 501, 58, '#fff', { font: FD, outline: 9, ink: 'rgba(80,0,20,.7)', max: 780 });
  g.strokeStyle = '#fff3d0'; g.lineWidth = 3; g.beginPath(); g.moveTo(746, 528); g.quadraticCurveTo(1155, 596, 1564, 528); g.stroke();
  for (let i = 0; i < 20; i++) { const t = (i + 0.5) / 20, x = 746 + 818 * t, y = 528 + 4 * t * (1 - t) * 34, f = FLAVOUR[CITIES[i % CITIES.length].id].stage; poly(g, lin(g, 0, y, 0, y + 32, f[0], f[1]), x - 14, y, x + 14, y, x, y + 32); }
  for (const [x, y] of [[738, 420], [1572, 420]]) for (let i = 0; i < 7; i++) { const bx = x + Math.cos(i * 2.2) * 26, by = y - 34 - i * 11, c = ['#e2203f', '#ffd24d', '#ffffff'][i % 3]; line(g, 'rgba(255,255,255,.7)', 1.5, bx, by + 18, x, y); disc(g, rad(g, bx - 6, by - 7, 26, '#ffffff', c, c), bx, by, 17, 20); }
}
function cutSun(rise, t) {
  const x = 700, y = 760 - rise * 250;
  glow(ctx, x, y, 560, '#ffcf7a', 0.75 * rise); glow(ctx, x, y, 200, '#fff3c8', 0.9 * rise);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.09 * rise; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + t * 0.0012; poly(ctx, '#ffdf9a', x, y, x + Math.cos(a) * 1100, y + Math.sin(a) * 1100, x + Math.cos(a + 0.16) * 1100, y + Math.sin(a + 0.16) * 1100); } ctx.restore();
  disc(ctx, '#fff8dc', x, y, 62);
}
function drawCutAtDawn() { // the empty stage in the morning light, behind the diploma
  ctx.drawImage(cutArt('dawnSky', 0.5, g => cutSky(g, true)), 0, 0, W, H); cutSun(1, reducedMotion ? 0 : frameCount);
  ctx.drawImage(cutArt('dawn', 1, g => cutCampus(g, true)), 0, 0, W, H);
}

// --- The pipe band ---------------------------------------------------------------------
const PIPE_BAND = ['major', 'pipes', 'pipes', 'pipes', 'snare', 'bass'];
function pipeBandBody(kind, i) { // everything but the legs; the ground is 108 below the centre
  return sprite('band' + kind + i, 170, 240, g => {
    g.translate(0, 108); const skin = ['#f0c39c', '#8a5638', '#d9a070', '#f3cfae', '#6b4028', '#e2b184'][i], hair = ['#3a241a', '#1c1420', '#5a3420', '#a8552a', '#17121c', '#4a4452'][i], rim = '#fff3d0';
    const kilt = () => { g.beginPath(); g.moveTo(-15, -66); g.lineTo(15, -66); g.lineTo(23, -33); g.quadraticCurveTo(0, -28, -24, -33); g.closePath(); }, coat = () => { g.beginPath(); g.moveTo(-16, -62); g.quadraticCurveTo(-20, -88, -12, -98); g.lineTo(13, -98); g.quadraticCurveTo(20, -86, 16, -62); g.closePath(); };
    g.strokeStyle = rim; g.lineWidth = 4; kilt(); g.stroke(); coat(); g.stroke(); disc(g, rim, 2, -112, 15);
    if (kind === 'pipes') for (const [dx, dy] of [[-30, -150], [-19, -160], [-8, -150]]) { line(g, '#1c1628', 5, 0, -86, dx, dy); line(g, '#fff6df', 5, dx * 0.55, -86 + (dy + 86) * 0.55, dx * 0.62, -86 + (dy + 86) * 0.62); line(g, '#fff6df', 6, dx * 0.95, -86 + (dy + 86) * 0.95, dx, dy); }
    kilt(); g.save(); g.clip(); g.scale(0.72, 0.72); g.fillStyle = tartanFill(g); g.fillRect(-40, -100, 80, 70); g.restore(); for (let x = -14; x < 18; x += 6) line(g, 'rgba(50,0,10,.3)', 1.5, x, -64, x * 1.45, -32);
    disc(g, '#f4f1ea', 6, -48, 5.5, 8); box(g, '#2a2435', 1, -57, 10, 5, 2); line(g, '#2a2435', 1.6, 4, -46, 4, -40); line(g, '#2a2435', 1.6, 8, -46, 8, -40);
    coat(); g.fillStyle = lin(g, -18, 0, 18, 0, '#1b1830', '#38335a', '#221e3a'); g.fill(); poly(g, '#fff', 4, -98, 13, -98, 9, -86); for (let k = 0; k < 4; k++) disc(g, '#ffe08a', 11, -83 + k * 6, 1.5);
    g.save(); coat(); g.clip(); g.save(); g.translate(-8, -98); g.rotate(-0.55); g.scale(0.6, 0.6); g.fillStyle = tartanFill(g); g.fillRect(-14, -8, 24, 90); g.restore(); g.restore(); disc(g, '#e8ecf8', -9, -91, 3.6);
    disc(g, hair, -1, -113, 13, 13.5); disc(g, skin, 3, -111, 12, 12.5); disc(g, hair, -8, -110, 5, 7); disc(g, '#241a26', 10, -113, 1.8, 2.2); if (kind !== 'pipes') { g.strokeStyle = '#8a3a34'; g.lineWidth = 1.8; g.beginPath(); g.arc(8, -108, 4.5, 0.1, 1.5); g.stroke(); }
    if (kind === 'major') { g.fillStyle = lin(g, -14, 0, 20, 0, '#0d0a18', '#2c2744', '#0d0a18'); g.beginPath(); g.moveTo(-13, -116); g.bezierCurveTo(-20, -152, 24, -156, 18, -118); g.quadraticCurveTo(4, -126, -13, -116); g.fill(); poly(g, RED, -13, -122, -17, -146, -9, -150, -7, -122); box(g, '#fff', -12, -121, 29, 4, 2); }
    else { g.fillStyle = '#1b1830'; g.beginPath(); g.moveTo(-12, -117); g.lineTo(-10, -131); g.quadraticCurveTo(6, -130, 18, -121); g.lineTo(16, -116); g.closePath(); g.fill(); for (let k = 0; k < 5; k++) box(g, k % 2 ? '#fff' : RED, -11 + k * 5.4, -120, 5.4, 4); disc(g, RED, 0, -131, 3.4); line(g, '#1b1830', 3, -12, -117, -19, -104); line(g, '#1b1830', 3, -11, -117, -15, -102); }
    if (kind === 'pipes') {
      line(g, '#2c2850', 9, -10, -92, -3, -76, 12, -72); g.save(); g.translate(5, -80); g.rotate(-0.2); disc(g, '#4a0614', 0, 0, 19, 13); g.beginPath(); g.ellipse(0, 0, 17.5, 11.5, 0, 0, TAU); g.save(); g.scale(0.8, 0.8); g.fillStyle = tartanFill(g); g.fill(); g.restore(); g.restore();
      line(g, '#1c1628', 3.4, 12, -88, 14, -104); line(g, '#1c1628', 4.4, 18, -78, 27, -50); disc(g, '#fff6df', 27.5, -49, 4, 2.6); disc(g, skin, 22, -66, 4.4); disc(g, skin, 25, -58, 4.4); disc(g, 'rgba(230,90,90,.45)', 9, -106, 4);
      g.strokeStyle = GOLD; g.lineWidth = 2; g.beginPath(); g.moveTo(-30, -148); g.quadraticCurveTo(-24, -140, -18, -156); g.quadraticCurveTo(-12, -144, -7, -148); g.stroke();
    } else if (kind === 'snare') { box(g, '#fff', 3, -76, 40, 28, 5); box(g, lin(g, 5, 0, 41, 0, '#ff5a6e', RED, '#8e0c22'), 5, -72, 36, 20); for (let k = 0; k < 4; k++) line(g, '#fff', 1.6, 8 + k * 9, -72, 12 + k * 9, -52); disc(g, '#fffaf0', 23, -76, 20, 4); line(g, '#fff', 3, -10, -94, 8, -72); }
    else if (kind === 'bass') { disc(g, '#4a0614', 27, -70, 35, 37); disc(g, rad(g, 18, -84, 60, '#ffffff', '#f3e6cc'), 27, -70, 30, 32); g.strokeStyle = RED; g.lineWidth = 5; g.beginPath(); g.ellipse(27, -70, 33, 35, 0, 0, TAU); g.stroke(); paw(g, 27, -70, 1.25, RED); }
  });
}
function pipeBandMember(i, x, y, s, t, walking) {
  const kind = PIPE_BAND[i], ph = t * 0.2, bob = Math.abs(Math.cos(ph)) * 2.4, skin = ['#f0c39c', '#8a5638', '#d9a070', '#f3cfae', '#6b4028', '#e2b184'][i];
  footShadow(ctx, x, y + 2, 34 * s, 0.24);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = ctx.lineJoin = 'round';
  for (const m of [-1, 1]) { const sw = Math.sin(ph) * m, up = Math.max(0, Math.cos(ph) * m) * (walking ? 7 : 11), hx = m * 6, fx = hx + (walking ? sw * 13 : 2), fy = -4 - up, kx = (hx + fx) / 2 + 4, ky = -21 - up * 0.6; line(ctx, skin, 8, hx, -34, kx, ky); line(ctx, '#fff6df', 8, kx, ky + 3, fx, fy - 3); line(ctx, RED, 3, kx - 3, ky + 5, kx - 4, ky + 9); box(ctx, '#17121f', fx - 6, fy - 3, 17, 7, 3); }
  putSprite(ctx, pipeBandBody(kind, i), 0, -108 - bob);
  ctx.translate(0, -bob);
  if (kind === 'major') { const lift = 0.5 + 0.5 * Math.sin(ph); line(ctx, '#2c2850', 9, 12, -92, 26, -82 - lift * 12); ctx.save(); ctx.translate(30, -86 - lift * 14); ctx.rotate(0.12 + Math.sin(ph) * 0.12); line(ctx, '#6b3d1f', 5, 0, 64, 0, -36); line(ctx, GOLD, 2, -2, 58, 3, 30, -2, 6, 3, -20); disc(ctx, '#a8741c', 0, -46, 13); disc(ctx, '#ffe28a', -2, -48, 10); disc(ctx, skin, 0, 0, 5); ctx.restore(); }
  else if (kind === 'snare') for (const m of [0, 1]) { const a = Math.abs(Math.sin(ph * 2 + m * 1.6)) * 12; line(ctx, '#2c2850', 8, m ? 12 : -8, -90, 4 + m * 14, -80 - a * 0.3); line(ctx, '#ffe2b0', 3, 4 + m * 14, -82 - a * 0.3, 18 + m * 12, -78 - a); disc(ctx, skin, 4 + m * 14, -81 - a * 0.3, 4.4); }
  else if (kind === 'bass') { const a = Math.sin(ph); line(ctx, '#2c2850', 8, 8, -92, 20, -100 - a * 12); line(ctx, '#ffe2b0', 3.4, 20, -100 - a * 12, 38, -98 + a * 14); disc(ctx, '#fff', 40, -97 + a * 14, 7); disc(ctx, skin, 20, -100 - a * 12, 4.6); }
  ctx.restore();
}
function pipeNote(x, y, s, c) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); disc(ctx, c, 0, 0, 7, 5, -0.35); line(ctx, c, 3, 6, -2, 6, -24); ctx.strokeStyle = c; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(6, -23); ctx.quadraticCurveTo(16, -18, 13, -8); ctx.stroke(); ctx.restore(); }

// --- Families and classmates in the front rows, seen from behind --------------------------
const COMMENCE_GUESTS = [[60, 'cap', 1], [196, 'thobe'], [330, 'capbun', 2], [470, 'phone', 1], [606, 'cap', 4], [742, 'hijab', 3], [880, 'cap', 2], [1018, 'grey'], [1150, 'capcurl', 3], [1290, 'phone', 2], [1424, 'cap', 0], [1552, 'capbun', 4]];
function commenceGuest(i) { // origin at the bottom of the shoulders
  const [, kind, c] = COMMENCE_GUESTS[i];
  return sprite('guest' + i, 170, 150, g => {
    g.translate(0, 75); const grad = kind.startsWith('cap') || kind === 'hijab', skin = ['#c68a5c', '#f0c8a0', '#8a5638', '#e2b184', '#5f3a26'][i % 5], hair = ['#1c1420', '#5a3420', '#2a1c18', '#8a5a2c', '#17121c'][(i * 2) % 5], coat = grad ? '#221f38' : kind === 'thobe' ? '#f4efe6' : kind === 'grey' ? '#8a4a7a' : c === 1 ? '#b0603a' : '#2f6f8f';
    const back = () => { g.beginPath(); g.moveTo(-58, 0); g.quadraticCurveTo(-58, -44, -22, -48); g.lineTo(22, -48); g.quadraticCurveTo(58, -44, 58, 0); g.closePath(); };
    g.strokeStyle = 'rgba(255,240,200,.85)'; g.lineWidth = 4; back(); g.stroke(); disc(g, 'rgba(255,240,200,.85)', 0, -74, 29, 31); back(); g.fillStyle = coat; g.fill(); g.fillStyle = lin(g, 0, -48, 0, 0, 'rgba(255,220,170,.22)', 'rgba(20,0,40,.3)'); g.fill();
    if (grad && c !== undefined) { const f = FLAVOUR[CITIES[c].id].stage; g.strokeStyle = f[0]; g.lineWidth = 11; g.beginPath(); g.moveTo(-26, -44); g.quadraticCurveTo(0, -14, 26, -44); g.stroke(); }
    box(g, skin, -11, -58, 22, 16, 5);
    if (kind === 'hijab') { g.fillStyle = lin(g, -28, 0, 28, 0, '#6fc7c0', '#2c8f90'); g.beginPath(); g.ellipse(0, -74, 27, 29, 0, 0, TAU); g.fill(); poly(g, '#2c8f90', -22, -60, 22, -60, 30, -34, 0, -24, -30, -34); }
    else if (kind === 'thobe') { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-27, -78); g.bezierCurveTo(-28, -112, 28, -112, 27, -78); g.lineTo(38, -26); g.lineTo(0, -14); g.lineTo(-38, -26); g.closePath(); g.fill(); g.save(); g.clip(); g.scale(1.5, 1.5); g.fillStyle = keffiyehCloth(g); g.globalAlpha = 0.6; g.fillRect(-30, -75, 60, 70); g.restore(); g.strokeStyle = '#17121c'; g.lineWidth = 5; g.beginPath(); g.ellipse(0, -90, 25, 8, 0, 0, TAU); g.stroke(); }
    else { for (const m of [-1, 1]) disc(g, skin, m * 25, -72, 5, 7); const h = kind === 'grey' ? '#dcdde8' : hair; disc(g, h, 0, -76, 25, 27); if (kind === 'capbun') disc(g, h, 0, -52, 13, 11); if (kind === 'capcurl') for (let k = 0; k < 12; k++) disc(g, h, Math.cos(k * 0.52) * 25, -72 + Math.sin(k * 0.52) * 24, 11); if (kind === 'grey') { disc(g, h, 0, -103, 12, 10); } if (kind === 'phone') { if (c === 1) { g.fillStyle = h; g.beginPath(); g.moveTo(-9, -72); g.quadraticCurveTo(-16, -40, -3, -18); g.quadraticCurveTo(14, -40, 9, -72); g.fill(); box(g, RED, -10, -70, 20, 6, 3); } else for (let k = 0; k < 9; k++) disc(g, h, -20 + k * 5, -98 + Math.abs(k - 4) * 2.4, 6); }
      g.strokeStyle = 'rgba(255,235,210,.2)'; g.lineWidth = 2; for (let k = -3; k <= 3; k++) { g.beginPath(); g.moveTo(k * 2.5, -100); g.quadraticCurveTo(k * 8, -84, k * 7, -60); g.stroke(); } }
  });
}
function flyingCap(x, y, s, rot, flat = 1) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s * flat); putSprite(ctx, sprite('backCap', 100, 60, g => { box(g, '#16141f', -21, -4, 42, 15, 5); poly(g, 'rgba(255,240,200,.9)', -45, -6, 0, -23, 45, -6, 0, 11); poly(g, lin(g, -40, 0, 40, 0, '#2a2740', '#4c4868'), -41, -6, 0, -20, 41, -6, 0, 8); disc(g, GOLD, 0, -6, 3); g.strokeStyle = GOLD; g.lineWidth = 2.4; g.beginPath(); g.moveTo(0, -6); g.quadraticCurveTo(26, -4, 34, 4); g.lineTo(34, 16); g.stroke(); box(g, GOLD, 31, 14, 7, 11, 2); }), 0, 0); ctx.restore(); }

// --- Fireworks and tartan confetti ----------------------------------------------------------
function cutFireworks(t) {
  const r = seeded(91), cols = ['#ffe27a', '#ff4a6a', '#ffffff', '#5fe4ff', '#7dffa6', '#ff8af0'];
  for (let i = 0; i < 18; i++) {
    const age = t - i * 19 - r() * 10, x = 110 + r() * 1380, y = 80 + r() * 260, c = cols[i % 6], big = 150 + r() * 90;
    if (age < 0 || age > 104) continue;
    if (age < 26) { const k = age / 26, yy = 760 + (y - 760) * (1 - Math.pow(1 - k, 2)); for (let j = 0; j < 5; j++) glow(ctx, x, yy + j * 12, 14 - j * 2, '#ffe9b0', 0.9 - j * 0.16); continue; }
    const k = (age - 26) / 78, d = big * (1 - Math.pow(1 - k, 3)), a = Math.min(1, (1 - k) * 1.7);
    if (k < 0.16) glow(ctx, x, y, 170, '#ffffff', 0.8 * (1 - k / 0.16));
    ctx.globalAlpha = a; ctx.lineCap = 'round';
    for (let j = 0; j < 30; j++) { const q = j / 30 * TAU + i, m = j % 3 ? 1 : 0.55, px = x + Math.cos(q) * d * m, py = y + Math.sin(q) * d * m + k * k * 60; line(ctx, j % 3 ? c : '#fff', 8 * (1 - k * 0.6), px, py, px - Math.cos(q) * 38 * (1 - k) * m, py - Math.sin(q) * 38 * (1 - k) * m - k * 5); }
    ctx.globalAlpha = 1; for (let j = 0; j < 30; j += 3) { const q = j / 30 * TAU + i; glow(ctx, x + Math.cos(q + 0.21) * d, y + Math.sin(q + 0.21) * d + k * k * 60, 34, c, a); }
  }
}
function tartanConfetti(t) {
  const r = seeded(57), bit = sprite('tartanBit', 26, 16, g => { g.scale(0.62, 0.62); g.fillStyle = tartanFill(g); g.fillRect(-20, -12, 40, 24); }), cols = ['#c41230', '#ffd24d', '#ffffff', '#2f9a58'];
  for (let i = 0; i < 130; i++) {
    const x0 = r() * W, v = 2.4 + r() * 2.6, late = r() * 170, sw = r() * TAU, age = t - late; if (age < 0) continue;
    const y = -30 + age * v; if (y > H + 20) continue;
    ctx.save(); ctx.translate(x0 + Math.sin(age * 0.045 + sw) * 34, y); ctx.rotate(age * 0.06 + sw); ctx.scale(1.15, Math.cos(age * 0.13 + sw)); if (i % 5 < 3) putSprite(ctx, bit, 0, 0); else { ctx.fillStyle = cols[i % 4]; ctx.fillRect(-9, -5, 18, 10); } ctx.restore();
  }
}
function diplomaScroll(x, y, rot, s) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); putSprite(ctx, sprite('scroll', 76, 40, g => { box(g, '#8a6a34', -31, -10.5, 62, 21, 9); box(g, lin(g, 0, -9, 0, 9, '#fffdf2', '#f0dcae'), -29.5, -9, 59, 18, 8); disc(g, '#d9b980', 27, 0, 3.4, 7.4); disc(g, '#fff6df', 27, 0, 1.6, 4); box(g, RED, -6, -10.5, 11, 21, 2); poly(g, RED, -4, 8, -11, 19, -2, 16, 5, 19, 3, 8); disc(g, GOLD, -0.5, 0, 4.6); }), 0, 0); ctx.restore(); }

// --- The scene --------------------------------------------------------------------------------
function cutScotty(t) { // where he is, how he moves
  const C = CEREMONY, S = { x: 850, y: STAGE_DECK, move: 0, air: undefined };
  if (t < C.stairs) { S.x = -130 + 690 * Math.max(0, t - C.walk) / (C.stairs - C.walk); S.y = STAGE_CARPET; S.move = 1; }
  else if (t < C.stage) { const k = (t - C.stairs) / (C.stage - C.stairs) * 4, n = Math.floor(k), f = k - n; S.x = 560 + (n + f) * 27; S.y = STAGE_CARPET - 34 * (n + Math.min(1, f * 1.6)) - Math.sin(f * Math.PI) * 20; S.air = f < 0.5 ? -0.5 : 0.4; }
  else if (t < C.give) { S.x = 668 + 182 * easeInOut((t - C.stage) / (C.give - C.stage) * 0.5 + 0.5) * 2 - 182; S.move = 1; }
  S.phase = S.x * 0.062;
  const j = t - C.toss; if (j >= 0) { const k = j % 58; if (k < 38) { S.y -= Math.sin(k / 38 * Math.PI) * (j < 58 ? 92 : 44); S.air = k < 19 ? -0.7 : 0.7; } }
  return S;
}
// No hard feelings: a smile over each boss's fighting frown, placed only while the frown is still drawn where we expect it.
// (Painters are also told p.happy, so one that smiles by itself needs nothing here.)
const BOSS_GRINS = { Fuad: [8, -79, '-1, -80, 8, -78, 16, -81'], Dudley: [7, -85, '0, -85, 7, -83, 13, -86'], 'Mike Trick': [7, -82, '1, -84, 7, -82, 13, -85'] };
function cutGuestOfHonour(i, x, s, t, cheer, o = {}) { // a former boss, applauding
  const b = CITIES[i] && CITIES[i].boss; if (!b) return;
  const k = t * 0.16 + i * 1.7, hop = Math.abs(Math.sin(k)) * (cheer ? 13 : 3);
  footShadow(ctx, x, STAGE_DECK + 3, 56, 0.28); ctx.save(); ctx.translate(x, STAGE_DECK); ctx.scale(-s, s); ctx.lineJoin = ctx.lineCap = 'round'; ctx.rotate(Math.sin(k) * 0.02 + (o.bow || 0));
  ctx.save(); b.paint(ctx, { t, hop, step: 0, charge: cheer ? 0.35 + 0.35 * Math.sin(k * 2) : 0, rage: false, hurt: false, rim: '#fff0c8', happy: true }); ctx.restore();
  const grin = BOSS_GRINS[b.name]; if (grin && (grin[3] = grin[3] || (String(b.paint).includes(grin[2]) ? 'yes' : 'no')) === 'yes') { ctx.translate(grin[0], grin[1] - hop); ctx.fillStyle = '#7a1f2c'; ctx.beginPath(); ctx.moveTo(-9, -3); ctx.quadraticCurveTo(0, 0, 9, -3); ctx.quadraticCurveTo(7, 8, 0, 8); ctx.quadraticCurveTo(-7, 8, -9, -3); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(-7.5, -2.2); ctx.quadraticCurveTo(0, 0.6, 7.5, -2.2); ctx.lineTo(6, 1.4); ctx.quadraticCurveTo(0, 3.4, -6, 1.4); ctx.fill(); }
  ctx.restore();
  if (o.clap) { const f = (t * 0.09 + i * 0.37) % 1; ctx.globalAlpha = (1 - f) * o.clap; for (let j = -2; j <= 2; j++) { const a = -Math.PI / 2 + j * 0.42; line(ctx, '#fff', 4, x + Math.cos(a) * (96 + f * 16), STAGE_DECK - 92 * s + Math.sin(a) * (70 + f * 16), x + Math.cos(a) * (108 + f * 26), STAGE_DECK - 92 * s + Math.sin(a) * (82 + f * 26)); } ctx.globalAlpha = 1; }
}
function drawCommencement(t) {
  const C = CEREMONY, melt = easeInOut((t - 70) / 300), sun = easeInOut((t - 90) / 430), party = t - C.toss, S = cutScotty(t), live = reducedMotion ? 0 : t;
  camera.x = 0;
  if (melt < 1) ctx.drawImage(cutArt('snowSky', 0.5, g => cutSky(g, false)), 0, 0, W, H);
  if (melt > 0) { ctx.globalAlpha = melt; ctx.drawImage(cutArt('dawnSky', 0.5, g => cutSky(g, true)), 0, 0, W, H); ctx.globalAlpha = 1; }
  if (sun > 0) cutSun(sun, live);
  if (party > 0) cutFireworks(party);
  if (melt < 1) ctx.drawImage(cutArt('snow', 1, g => cutCampus(g, false)), 0, 0, W, H);
  if (melt > 0) { ctx.globalAlpha = melt; ctx.drawImage(cutArt('dawn', 1, g => cutCampus(g, true)), 0, 0, W, H); ctx.globalAlpha = 1; }
  // the band marches in, then marks time
  PIPE_BAND.forEach((k, i) => { const stop = 520 - i * 92, x = Math.min(stop, -110 - i * 92 + Math.max(0, t - 40) * 2.35); if (x > -100) pipeBandMember(i, x, 838 - (i % 2) * 12, 1.12, live + 0.01, x < stop); });
  if (t > 100) for (let i = 0; i < 5; i++) { const f = ((live * 0.008 + i * 0.2) % 1), lead = Math.min(330, -200 + (t - 40) * 2.35); if (lead > 40) { ctx.globalAlpha = Math.sin(f * Math.PI) * 0.9; pipeNote(lead - 150 + i * 62 + Math.sin(f * 7 + i) * 16, 640 - f * 120, 1.1, i % 2 ? '#fff' : GOLD); } } ctx.globalAlpha = 1;
  // the platform party
  const others = CITIES.map((c, i) => i).filter(i => CITIES[i].boss && CITIES[i].id !== 'pittsburgh'), dean = ROUTE.indexOf('pittsburgh'), warm = easeInOut((t - C.stairs + 60) / 80);
  others.map((i, n) => [i, 1512 - (others.length - 1 - n) * 137 - (n < others.length - 1 ? 38 : 0)]).reverse().forEach(([i, x]) => cutGuestOfHonour(i, x, CITIES[i].id === 'miami' ? 1 : 1.22, live, party > 0, { clap: Math.max(warm * 0.8, party > 0 ? 1 : 0) }));
  const hand = easeInOut((t - C.give) / 34) - easeInOut((t - C.give - 60) / 40);
  cutGuestOfHonour(dean, 1040 - hand * 16, 1.3, live, party > 0, { bow: hand * 0.12, clap: party > 0 ? 1 : 0 });
  // Scotty and his diploma
  if (t >= C.walk) {
    const s = 1.55, got = easeInOut((t - C.give - 14) / 30), base = party >= 0 || t > C.stage ? STAGE_DECK : t > C.stairs ? S.y : STAGE_CARPET;
    footShadow(ctx, S.x, base + 3, 52, 0.28);
    const mouth = [S.x + 62 * s, S.y - 53 * s], from = [962, 640], tossAge = party;
    gradScotty(S.x, S.y, s, { t: live, move: S.move, phase: S.phase, air: S.air, rim: '#fff0c8', cap: tossAge < 0, pant: false, blink: t % 150 < 6 });
    if (t > C.give) { const x = from[0] + (mouth[0] - from[0]) * got, y = from[1] + (mouth[1] - from[1]) * got - Math.sin(got * Math.PI) * 34; diplomaScroll(x, y, -0.35 + got * 0.25, 1.15); const g = (t - C.give - 40) / 40; if (g > 0 && g < 1) { const q = Math.sin(g * Math.PI); glow(ctx, mouth[0], mouth[1], 84, '#fff6c8', q * 0.8); for (const [a, b, z] of [[24, -26, 20], [-20, -34, 12], [44, 4, 11]]) star(ctx, mouth[0] + a, mouth[1] + b, z * q, '#fff'); } }
    if (tossAge >= 0) { const y = S.y - 118 - 26 * tossAge + 0.34 * tossAge * tossAge / 2 * 1.9; if (y < H) flyingCap(850 + 30 + tossAge * 0.35, STAGE_DECK - 118 - (26 * tossAge - 0.31 * tossAge * tossAge), 1.05, tossAge * 0.16, 0.9); }
  }
  // the front rows
  const up = party > 0 ? easeInOut(party / 14) : 0;
  COMMENCE_GUESTS.forEach(([x, kind], i) => {
    const y = 992 - (party > 0 ? Math.abs(Math.sin(live * 0.11 + i)) * 12 : Math.sin(live * 0.03 + i) * 1.5), late = (i * 5) % 13;
    if (up && kind !== 'phone') for (const m of [-1, 1]) { const w = Math.sin(live * 0.16 + i + m) * 7, sk = ['#c68a5c', '#f0c8a0', '#8a5638', '#e2b184', '#5f3a26'][i % 5]; line(ctx, kind === 'thobe' ? '#f4efe6' : kind === 'grey' ? '#8a4a7a' : '#221f38', 17, x + m * 44, y - 24, x + m * 60 + w, y - 24 - 62 * up); disc(ctx, sk, x + m * 61 + w, y - 32 - 64 * up, 9); }
    putSprite(ctx, commenceGuest(i), x, y - 75);
    if (kind === 'phone') { const px = x + 40, py = y - 118; line(ctx, i < 6 ? '#b0603a' : '#2f6f8f', 16, x + 44, y - 22, px + 6, py + 30); box(ctx, '#17121c', px - 26, py - 20, 58, 38, 6); box(ctx, lin(ctx, 0, py - 16, 0, py + 14, '#ffc890', '#8fc060'), px - 22, py - 16, 50, 30, 3); box(ctx, RED, px + 4, py + 2, 24, 12); disc(ctx, '#242733', px + 2, py + 3, 4); disc(ctx, ['#c68a5c', '#f0c8a0', '#8a5638', '#e2b184', '#5f3a26'][i % 5], px + 8, py + 22, 9); }
    if (kind.startsWith('cap') || kind === 'hijab') { const a = party - late; if (a <= 0) flyingCap(x, y - 101, 0.86, Math.sin(live * 0.05 + i) * 0.03); else { const v = 17 + (i * 7) % 5, cy = y - 101 - v * a + 0.21 * a * a; if (cy < H + 40) flyingCap(x + Math.sin(i * 2.4) * a * 0.8, cy, 0.86, a * (i % 2 ? 0.12 : -0.14), 0.9); } }
  });
  if (melt < 0.95) { const r = seeded(63); for (let i = 0; i < 120; i++) { const z = r(), x = ((r() * 1700 + Math.sin(live * 0.012 + i) * 30 - live * (0.4 + z)) % 1700 + 1700) % 1700 - 50, y = (r() * 1000 + live * (1 + z * 2.4)) % 1000 - 20; ctx.globalAlpha = (0.35 + z * 0.6) * (1 - melt / 0.95); disc(ctx, '#fff', x, y, 1.6 + z * (z > 0.85 ? 6 : 3)); } ctx.globalAlpha = 1; }
  if (party > 0) tartanConfetti(party);
  // words
  const say = (big, small, from, to) => { const a = Math.min(1, (t - from) / 16, (to - t) / 16); if (a <= 0) return; ctx.globalAlpha = a; label(big, W / 2, 176 - (reducedMotion ? 0 : Math.pow(1 - Math.min(1, (t - from) / 16), 2) * 40), 104, '#fff', { font: FD, outline: 22, ink: 'rgba(60,8,44,.88)', max: 1500 }); label(small, W / 2, 240, 42, '#fff3cf', { outline: 11, ink: 'rgba(60,8,44,.88)' }); ctx.globalAlpha = 1; };
  say('COMMENCEMENT', 'The Cut, Carnegie Mellon University', 30, 260); say('CONGRATULATIONS!', 'Five cities. One very good dog.', C.toss + 26, C.end + 99);
  if (t < C.end - 60) { if (isTouchUI()) label('Tap to skip', W - 34, 50, 28, '#fff', { align: 'right', outline: 7 }); else { label('to skip', W - 34, 50, 27, '#fff', { align: 'right', outline: 7 }); keycap('SPACE', W - 172, 41, 38); } }
  const white = reducedMotion ? 0 : Math.max(1 - t / 30, (t - C.end + 20) / 20); if (white > 0) { ctx.globalAlpha = Math.min(1, white); box(ctx, '#fffaf0', 0, 0, W, H); ctx.globalAlpha = 1; }
}
