// ============================================================
// DOHA — the Corniche at sunset, Souq Waqif as the lanterns come on, Education City under the stars
// The evening passes as Scotty runs: distant scenery is painted twice, for sunset and for night, and
// blended by how far the camera has come. Everything in the world itself is coloured by its own column.
// ============================================================
const DOHA_SEA = 655, DOHA_SOUQ = 54 * T, DOHA_CAMPUS = 112 * T;
function dohaClamp(v) { return Math.max(0, Math.min(1, v)); }
function dohaEase(v) { v = dohaClamp(v); return v * v * (3 - 2 * v); }
function dohaHour(cam) { return (cam - 1500) / 4700; }             // below 0: full sunset, above 1: night
function dohaNight(cam = camera.x) { return dohaEase(dohaHour(cam)); }
function dohaMix(a, b, q) { // blend two hex colours
  const x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16), m = s => Math.round(((x >> s) & 255) * (1 - q) + ((y >> s) & 255) * q);
  return '#' + ((1 << 24) | (m(16) << 16) | (m(8) << 8) | m(0)).toString(16).slice(1);
}
const DOHA_DAY = {
  n: 0,
  far: '#c9646f', far2: '#c25c70', farHaze: [alphaHex('#ff9d6e', 0.3), alphaHex('#ffd08a', 0.75)],
  tower: { lit: '#d9748a', dark: '#5b2f70', mid: '#8b4680', lit2: '#a45480', dark2: '#6d3a76', lattice: 'rgba(255,190,150,.28)', win: ['#ffe0a0', '#ffd07a', '#fff1cc'], seed: 31, on: 1 },
  bayHaze: [alphaHex('#ff9d6e', 0), alphaHex('#ff9d6e', 0.12), alphaHex('#ffc98a', 0.62)],
  sea: ['#ffc987', '#e87f6c', '#8e3f75', '#46275f'], glint: ['#ffe0b0', '#4a2760'], mirror: 0.42,
  stone: { side: '#ffcf9a', front: '#b9677a', edge: '#ffe9c4', glow: '#ffe3a0' },
  isle: ['#6a3564', '#3a1f55'], palm: '#4b2553', palmLit: '#c96a6d', midHaze: ['#ffab78', 0.22, '#d86c74', 0.12],
  mud: ['#e0987c', '#a65a70', '#5f3063'], white: ['#ffe0c4', '#cf8a96', '#7a4a80'], park: ['#7d4468', '#4a2456'],
  near: { wall: '#5c2f62', wallLit: '#a4566d', wallDark: '#321a44', rim: '#ffb98a', glow: '#ffd58a', red: '#c41230' }, nearPalm: '#3a1d47', nearLit: '#e07c6a',
  hull: { ink: '#321a44', top: '#a35a4e', low: '#3b1f48', trim: '#ffd9a6', sail: ['#fff0d2', '#f7bf92', '#d98a7c'], deck: '#f0b684' },
};
const DOHA_DARK = {
  n: 1,
  far: '#5b4c98', far2: '#6a57a6', farHaze: [alphaHex('#4a3f90', 0.3), alphaHex('#b07a9c', 0.6)],
  tower: { lit: '#6d6cc0', dark: '#262660', mid: '#43438f', lit2: '#4d4d9c', dark2: '#2a2a68', lattice: 'rgba(170,205,255,.34)', win: ['#ffe3a0', '#ffd07a', '#fff6da', '#bfe0ff'], seed: 31, on: 1.5 },
  bayHaze: [alphaHex('#5a4a9a', 0), alphaHex('#6b5aa8', 0.1), alphaHex('#c98aa6', 0.45)],
  sea: ['#b57f9f', '#5d4a94', '#2b2a70', '#15153f'], glint: ['#ffe2b0', '#121440'], mirror: 0.6,
  stone: { side: '#e6c9c4', front: '#6f5a9c', edge: '#fff2dc', glow: '#ffe6a6' },
  isle: ['#2d2866', '#17163f'], palm: '#1f1d50', palmLit: '#6b66b8', midHaze: ['#6a5ab0', 0.16, '#8a6aa6', 0.1],
  mud: ['#c99a9c', '#6b5496', '#2f2866'], white: ['#f6ecff', '#a79ad8', '#4d4590'], park: ['#2b3a72', '#171b48'],
  near: { wall: '#2b2560', wallLit: '#5a4a92', wallDark: '#14123a', rim: '#a99af0', glow: '#ffd58a', red: '#c41230' }, nearPalm: '#16143c', nearLit: '#6f68c4',
  hull: { ink: '#15123a', top: '#5a4a86', low: '#1c1848', trim: '#d9c8ff', sail: ['#d8cdf4', '#8f82c6', '#5a4f98'], deck: '#a894cc' },
};
// A streamed layer painted in both lights. Slices of the other light are prepared one a frame, just before they are needed.
const dohaPairs = [];
function dohaFade(f, y0, h, paint, nightOnly) {
  const pair = { day: null, dark: null, scale: 0 };
  dohaPairs.push(pair);
  return { f, live(x0) {
    if (!pair.dark || pair.scale !== scene.scale) {
      dohaRelease(pair);
      const w = Math.ceil(W + (city().rows[0].length * T - W) * f) + 4;
      pair.scale = scene.scale;
      pair.day = makeStream(w, y0, h, (g, w) => paint(g, w, DOHA_DAY), scene.scale);
      pair.dark = makeStream(w, y0, h, (g, w) => paint(g, w, DOHA_DARK), scene.scale);
    }
    const hour = dohaHour(-x0 / f), a = dohaEase(hour);
    if (a < 1 && !nightOnly) drawStream(pair.day, x0);
    if (a === 1) drawStream(pair.dark, x0); else if (a > 0) dohaBlend(pair.dark, x0, a);
    if (a === 0 && hour > -0.25) dohaPrepare(pair.dark, x0); else if (hour <= -0.25) freeStream(pair.dark);
    if (a === 1 && !nightOnly) { if (hour < 1.12) dohaPrepare(pair.day, x0); else freeStream(pair.day); }
  } };
}
function dohaBlend(L, x, a) { // see-through slices must meet edge to edge on whole pixels, or the joins show
  const px = v => Math.round(v * renderScale) / renderScale, first = Math.max(0, Math.floor(-x / SLICE)), last = Math.min(Math.ceil(L.w / SLICE) - 1, Math.floor((W - x) / SLICE));
  ctx.globalAlpha = a;
  for (let i = first; i <= last; i++) { const c = L.slices.get(i) || paintSlice(L, i), l = px(x + i * SLICE); ctx.drawImage(c, 0, 0, Math.round(SLICE * L.scale), c.height, l, L.y0, px(x + (i + 1) * SLICE) - l, c.height / L.scale); }
  ctx.globalAlpha = 1;
  for (const i of [...L.slices.keys()]) if (i < first - 1 || i > last + 1) { freeCanvas(L.slices.get(i)); L.slices.delete(i); }
  if (sliceBudget > 0 && last + 1 < L.w / SLICE && !L.slices.has(last + 1)) { sliceBudget--; paintSlice(L, last + 1); }
}
function dohaPrepare(L, x) {
  if (sliceBudget <= 0) return;
  for (let i = Math.max(0, Math.floor(-x / SLICE)); i <= Math.min(Math.ceil(L.w / SLICE) - 1, Math.floor((W - x) / SLICE)); i++) if (!L.slices.has(i)) { sliceBudget--; paintSlice(L, i); return; }
}
function dohaRelease(pair) { for (const L of [pair.day, pair.dark]) if (L) freeStream(L); pair.day = pair.dark = null; }
// Looks like an empty layer to the engine; when it drops the scene, both sets of slices go with it
const dohaKeeper = { f: 0, img: { w: 0, scale: 1, y0: 0, slices: {
  keys: () => [], values: () => dohaPairs.flatMap(p => [p.day, p.dark].flatMap(L => L ? [...L.slices.values()] : [])), clear() { for (const p of dohaPairs) p.day = p.dark = null; },
} } };

// --- Sky ---------------------------------------------------------------
function dohaNightSky(g) {
  g.fillStyle = lin(g, 0, 0, 0, DOHA_SEA + 20, [0, '#0a0f35'], [0.3, '#1b1d5a'], [0.55, '#38327f'], [0.78, '#6d4d94'], [0.93, '#b46f90'], [1, '#dc968e']);
  g.fillRect(0, 0, W + 4, 720);
  const r = seeded(8);
  g.save(); g.translate(760, 210); g.rotate(-0.42); // the Milky Way, faint over the city
  for (let i = 0; i < 26; i++) { const x = (r() - 0.5) * 1700, y = (r() - 0.5) * 90; g.globalAlpha = 0.05 + r() * 0.05; streakCloud(g, x, y, 120 + r() * 180, 26 + r() * 40, r() > 0.4 ? '#8f8cff' : '#e09ad8', 0.9); }
  for (let i = 0; i < 420; i++) { const a = r() * TAU, d = Math.pow(r(), 0.7); g.globalAlpha = 0.15 + r() * 0.5; disc(g, '#e9e6ff', Math.cos(a) * d * 900, Math.sin(a) * d * 80, 0.5 + r() * 0.8); }
  g.restore();
  for (let i = 0; i < 260; i++) { const y = Math.pow(r(), 1.4) * 560; g.globalAlpha = (0.3 + r() * 0.7) * (1 - y / 620); disc(g, ['#fff', '#fff', '#ffe9c4', '#cfe0ff'][i % 4], r() * W, y, 0.6 + r() * r() * 1.9); }
  g.globalAlpha = 1;
  for (const [x, y, w, h, c, a] of [[300, 560, 460, 14, '#c98ab0', 0.35], [980, 520, 520, 15, '#8a6ab8', 0.4], [1380, 590, 380, 12, '#ffb9a0', 0.35], [640, 455, 420, 13, '#5a50a8', 0.4]]) streakCloud(g, x, y, w, h, c, a);
}
const DOHA_DOG = [[0, 40], [6, 6], [2, -22], [18, 0], [78, 2], [92, -34], [98, -60], [108, -40], [122, -36], [150, -28], [148, -12], [116, -8], [104, 14], [102, 42], [88, 42], [84, 22], [26, 22], [16, 42]]; // look up in Education City
function dohaSkyLife(x0, t) {
  const cam = -x0 * 10000, a = dohaNight(cam), low = dohaClamp(cam / 4600);
  // the sun slides into the Gulf
  const sy = 540 + low * 210;
  if (sy < DOHA_SEA + 95) {
    ctx.save(); ctx.beginPath(); ctx.rect(900, 300, 460, DOHA_SEA - 296); ctx.clip();
    glow(ctx, 1130, sy, 210, '#ffd98a', 0.55 * (1 - a));
    disc(ctx, lin(ctx, 0, sy - 92, 0, sy + 92, dohaMix('#fffbe6', '#ffd9a0', low), dohaMix('#ffdf8f', '#ff8a5c', low)), 1130, sy, 92);
    ctx.restore();
  }
  // crescent moon, its lit side turned to where the sun went down
  putSprite(ctx, sprite('dohaMoon', 220, 220, g => {
    glow(g, 0, 0, 105, '#fff2cf', 0.34); g.rotate(0.62);
    g.save(); g.beginPath(); g.arc(0, 0, 31, 0, TAU); g.globalAlpha = 0.09; g.fillStyle = '#fff'; g.fill(); g.restore();
    g.fillStyle = lin(g, 0, -30, 30, 20, '#fffdf2', '#ffe9b8'); g.beginPath(); g.arc(0, 0, 31, -0.5 * Math.PI, 0.5 * Math.PI); g.ellipse(0, 0, 15, 31, 0, 0.5 * Math.PI, -0.5 * Math.PI, true); g.fill();
  }), 330 - low * 30, 168 - a * 14, 1);
  if (a > 0.15) {
    const r = seeded(19);
    for (let i = 0; i < 26; i++) { const x = r() * W, y = 84 + r() * 330, s = 1.2 + r() * 1.5, k = 0.35 + 0.65 * Math.abs(Math.sin(t * (0.01 + r() * 0.03) + i)); ctx.globalAlpha = (a - 0.15) * k; disc(ctx, '#fff', x, y, s); if (i % 5 === 0) { ctx.fillRect(x - s * 4, y - 0.5, s * 8, 1); ctx.fillRect(x - 0.5, y - s * 4, 1, s * 8); } }
    ctx.globalAlpha = 1;
  }
  if (a > 0.8) { // a constellation the astronomers missed
    ctx.globalAlpha = (a - 0.8) * 5 * 0.85;
    putSprite(ctx, sprite('dohaDog', 230, 160, g => {
      g.translate(-76, 8); g.strokeStyle = 'rgba(205,220,255,.55)'; g.lineWidth = 1.3; g.setLineDash([5, 5]);
      g.beginPath(); DOHA_DOG.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.stroke(); g.setLineDash([]);
      DOHA_DOG.forEach(([x, y], i) => { glow(g, x, y, 9, '#cfe0ff', 0.8); disc(g, '#fff', x, y, i % 3 ? 1.7 : 2.6); });
    }), 975, 166, 1.1);
    ctx.globalAlpha = 1;
  }
  const k = t % 620;
  if (a > 0.6 && t && k < 34) { const x = 1180 - k * 15, y = 120 + k * 5.5, f = Math.sin(k / 34 * Math.PI); ctx.globalAlpha = f * a; line(ctx, lin(ctx, x, y, x + 130, y - 48, '#fff', 'rgba(255,255,255,0)'), 2.6, x, y, x + 130, y - 48); ctx.globalAlpha = 1; }
}
function dohaTowers(g, base, k) { // k: palette
  const face = (x, w, h, a = k.lit, b = k.dark) => lin(g, x, 0, x + w, 0, a, b, b);
  const lights = (x, y, w, h, seed, lit = 0.42) => windowGrid(g, x, y, w, h, { seed, lit: lit * k.on, cw: 4, ch: 4, gx: 4, gy: 6, colors: k.win });
  // Stepped hotel towers and mid-rises filling the gaps
  const r = seeded(k.seed);
  for (let x = 330; x < 1480; x += 34 + r() * 26) {
    const w = 30 + r() * 30, h = 60 + r() * 120;
    box(g, face(x, w, h, k.lit2, k.dark2), x, base - h, w, h);
    lights(x + 3, base - h + 8, w - 6, h - 12, 1 + Math.floor(x), 0.32);
  }
  // Doha Tower: cylinder with a domed crown, spire and lattice skin
  let x = 700, w = 58, h = 318;
  g.fillStyle = face(x, w, h);
  g.beginPath(); g.moveTo(x, base); g.lineTo(x, base - h + 40);
  g.bezierCurveTo(x + 2, base - h - 6, x + w - 2, base - h - 6, x + w, base - h + 40);
  g.lineTo(x + w, base); g.fill();
  g.save(); g.clip();
  g.strokeStyle = k.lattice; g.lineWidth = 1;
  for (let i = -8; i < 60; i++) { g.beginPath(); g.moveTo(x - 10, base - i * 9); g.lineTo(x + w + 10, base - i * 9 - 48); g.moveTo(x + w + 10, base - i * 9); g.lineTo(x - 10, base - i * 9 - 48); g.stroke(); }
  lights(x + 4, base - h + 40, w - 8, h - 50, 77, 0.5);
  g.restore();
  line(g, k.lit, 3, x + w / 2, base - h + 6, x + w / 2, base - h - 42);
  // Tornado Tower: waisted hyperboloid
  x = 860; h = 262;
  g.fillStyle = face(x - 6, 82, h);
  g.beginPath(); g.moveTo(x - 6, base); g.quadraticCurveTo(x + 18, base - h * 0.55, x + 2, base - h); g.lineTo(x + 68, base - h); g.quadraticCurveTo(x + 52, base - h * 0.55, x + 76, base); g.fill();
  g.save(); g.clip();
  g.strokeStyle = k.lattice; g.lineWidth = 1.6;
  for (let i = -6; i < 14; i++) { g.beginPath(); g.moveTo(x - 40 + i * 14, base); g.lineTo(x + 50 + i * 14, base - h); g.moveTo(x + 110 - i * 14, base); g.lineTo(x + 20 - i * 14, base - h); g.stroke(); }
  lights(x - 4, base - h + 8, 80, h - 12, 78, 0.3);
  g.restore();
  // Al Bidda Tower: twisting triangular facets
  x = 560; w = 62; h = 268;
  for (let i = 0; i < 8; i++) {
    const y0 = base - (i / 8) * h, y1 = base - ((i + 1) / 8) * h, s0 = Math.sin(i * 0.5) * 9, s1 = Math.sin((i + 1) * 0.5) * 9;
    poly(g, k.lit, x + s0, y0, x + w * 0.5 + s1, y1, x + s1, y1);
    poly(g, k.dark, x + s0, y0, x + w + s0, y0, x + w * 0.5 + s1, y1);
    poly(g, k.mid, x + w + s0, y0, x + w + s1, y1, x + w * 0.5 + s1, y1);
  }
  lights(x + 6, base - h + 10, w - 12, h - 14, 79, 0.25);
  // World Trade Center: slim tower carrying a disc
  x = 1010; w = 44; h = 250;
  box(g, face(x, w, h), x, base - h, w, h);
  lights(x + 4, base - h + 30, w - 8, h - 34, 80);
  disc(g, k.dark, x + w / 2, base - h + 4, 46, 11);
  disc(g, k.lit, x + w / 2, base - h, 46, 8);
  line(g, k.lit, 2.5, x + w / 2, base - h, x + w / 2, base - h - 36);
  // Palm towers: leaf-shaped twins
  for (const px of [1110, 1172]) {
    g.fillStyle = face(px, 48, 236);
    g.beginPath(); g.moveTo(px, base); g.lineTo(px, base - 200); g.quadraticCurveTo(px + 8, base - 244, px + 48, base - 236); g.lineTo(px + 48, base); g.fill();
    lights(px + 5, base - 196, 38, 190, px, 0.4);
  }
  // Slanted-crown towers
  for (const [px, pw, ph] of [[470, 46, 214], [420, 38, 172], [648, 42, 196], [945, 50, 208], [1240, 46, 220], [1300, 54, 176]]) {
    poly(g, face(px, pw, ph), px, base, px, base - ph, px + pw, base - ph + 26, px + pw, base);
    lights(px + 4, base - ph + 30, pw - 8, ph - 34, px + 5, 0.42);
  }
  // Aspire Tower: the torch
  x = 170; h = 352;
  g.fillStyle = face(x - 14, 40, h);
  g.beginPath(); g.moveTo(x - 7, base); g.lineTo(x - 7, base - h + 118); g.bezierCurveTo(x - 10, base - h + 70, x - 32, base - h + 62, x - 30, base - h + 18);
  g.lineTo(x + 30, base - h + 18); g.bezierCurveTo(x + 32, base - h + 62, x + 10, base - h + 70, x + 7, base - h + 118); g.lineTo(x + 7, base); g.fill();
  g.save(); g.clip();
  g.strokeStyle = k.lattice; g.lineWidth = 1.2;
  for (let i = 0; i < 40; i++) { g.beginPath(); g.moveTo(x - 34, base - i * 10); g.lineTo(x + 34, base - i * 10 - 34); g.moveTo(x + 34, base - i * 10); g.lineTo(x - 34, base - i * 10 - 34); g.stroke(); }
  g.restore();
  glow(g, x, base - h + 8, 70, '#ffb347', 0.75);
  disc(g, '#ffe2a0', x, base - h + 16, 28, 6);
  if (k.on > 1) { // after dark the towers put on a show
    glow(g, 729, base - 250, 150, '#ffcf7a', 0.26); glow(g, 896, base - 200, 130, '#e06aa8', 0.24); glow(g, 1032, base - 246, 90, '#8fd0ff', 0.3); glow(g, 590, base - 210, 110, '#7fb4ff', 0.2);
    g.globalAlpha = 0.8; for (let i = 0; i < 9; i++) line(g, ['#ff9ac0', '#ffd27a', '#9fc4ff'][i % 3], 1.6, 868 + Math.abs(i - 5) * -1.6, base - 30 - i * 26, 924 + Math.abs(i - 5) * 1.6, base - 30 - i * 26); g.globalAlpha = 1;
    for (const [bx, by] of [[729, base - 366], [1032, base - 292], [170, base - 356]]) { glow(g, bx, by, 16, '#ff5a5a', 0.9); disc(g, '#ffc4c4', bx, by, 2.2); }
  }
}
function lusailCrescent(g, x, y, s, color, k) { // the curved twin towers of Lusail
  for (const m of [-1, 1]) {
    g.fillStyle = k ? lin(g, x + m * 118 * s, 0, x + m * 26 * s, 0, k.dark, k.lit) : color;
    g.beginPath();
    g.moveTo(x + m * 92 * s, y); g.quadraticCurveTo(x + m * 118 * s, y - 118 * s, x + m * 26 * s, y - 178 * s);
    g.quadraticCurveTo(x + m * 86 * s, y - 104 * s, x + m * 58 * s, y); g.fill();
    if (!k) continue;
    g.save(); g.clip(); g.globalAlpha = k.on > 1 ? 0.9 : 0.5;
    for (let i = 1; i < 17; i++) line(g, k.win[i % 3], 1.3, x + m * 20 * s, y - i * 11 * s, x + m * 118 * s, y - i * 9.4 * s);
    g.restore(); g.globalAlpha = 1;
  }
}
function lusailTowers(g, y, k) { // the four towers at the end of Lusail Boulevard, seen across the marina
  for (const [x, h, m] of [[2190, 300, 1], [2262, 268, -1], [2404, 262, 1], [2474, 296, -1]]) {
    g.fillStyle = lin(g, x - 28, 0, x + 28, 0, k.lit, k.dark, k.dark);
    g.beginPath(); g.moveTo(x - 27, y); g.quadraticCurveTo(x - 25, y - h * 0.6, x - 14 + m * 6, y - h); g.lineTo(x + 14 + m * 6, y - h + 10); g.quadraticCurveTo(x + 25, y - h * 0.6, x + 27, y); g.fill();
    g.save(); g.clip(); g.strokeStyle = k.lattice; g.lineWidth = 1.4;
    for (let i = -4; i < 30; i++) { g.beginPath(); g.moveTo(x - 30, y - i * 12); g.lineTo(x + 30, y - i * 12 - 20 * m); g.stroke(); }
    windowGrid(g, x - 22, y - h + 26, 44, h - 30, { seed: x, lit: 0.36 * k.on, cw: 4, ch: 4, gx: 4, gy: 6, colors: k.win }); g.restore();
    if (k.on > 1) glow(g, x, y - h + 10, 60, '#bfe0ff', 0.35);
  }
}
function islamicMuseum(g, x, y, k) { // Museum of Islamic Art: stacked, chamfered blocks
  const blk = (dx, w, h, top) => {
    poly(g, k.side, x + dx, y - top, x + dx + w * 0.38, y - top, x + dx + w * 0.38, y - top + h, x + dx, y - top + h);
    poly(g, k.front, x + dx + w * 0.38, y - top, x + dx + w, y - top, x + dx + w, y - top + h, x + dx + w * 0.38, y - top + h);
    box(g, k.edge, x + dx, y - top, w, 3);
  };
  blk(-150, 300, 60, 60);
  blk(-190, 90, 34, 34); blk(110, 90, 34, 34);
  blk(-104, 208, 40, 98);
  poly(g, k.side, x - 72, y - 98, x - 58, y - 134, x - 6, y - 134, x - 6, y - 98);
  poly(g, k.front, x - 6, y - 98, x - 6, y - 134, x + 58, y - 134, x + 72, y - 98);
  blk(-42, 84, 34, 166);
  for (const m of [-1, 1]) { // the two "eyes"
    g.fillStyle = k.glow;
    g.beginPath(); g.arc(x + m * 17, y - 146, 9, Math.PI, 0); g.fill();
    box(g, k.glow, x + m * 17 - 9, y - 143, 18, 3);
  }
  for (let i = -5; i <= 5; i++) { // arcade
    g.fillStyle = k.glow;
    g.beginPath(); g.arc(x + i * 25, y - 26, 7, Math.PI, 0); g.lineTo(x + i * 25 + 7, y - 6); g.lineTo(x + i * 25 - 7, y - 6); g.fill();
  }
}
function windTower(g, x, y, w, h, k) { // barjeel, the traditional wind tower
  box(g, lin(g, x, 0, x + w, 0, k.wallLit, k.wall), x, y - h, w, h);
  for (let i = 0; i < 3; i++) box(g, k.wallDark, x + 6 + i * ((w - 12) / 3), y - h + 12, (w - 12) / 3 - 5, 44);
  for (let i = 0; i <= 4; i++) box(g, k.wall, x + (i * (w - 6)) / 4, y - h - 8, 6, 9);
  box(g, k.rim, x, y - h, w, 2.5);
}
function lampPost(g, x, y, h, color, light) {
  line(g, color, 4, x, y, x, y - h);
  line(g, color, 3, x - 14, y - h + 4, x + 14, y - h + 4);
  for (const m of [-1, 1]) { glow(g, x + m * 14, y - h + 10, 34, light, 0.55); disc(g, '#fff3cf', x + m * 14, y - h + 9, 5); }
}

// --- Landmarks -----------------------------------------------------------
function dohaPearl(g, x, y, s, k) { // the oyster and pearl of the Corniche, for the divers who built the old town's fortunes
  const [lit, mid, low] = k.white;
  g.save(); g.translate(x, y); g.scale(s, s);
  disc(g, low, 0, 0, 128, 17); disc(g, k.n ? '#5f8fd0' : '#e39a90', 0, -5, 118, 13); disc(g, mid, 0, -10, 74, 9);
  poly(g, lin(g, -50, 0, 50, 0, lit, mid, low), -46, -10, -34, -36, 34, -36, 46, -10);
  const shell = (ry, up) => { // one ribbed valve, fanning out from the hinge
    const n = 9, pts = [];
    for (let i = 0; i <= n * 6; i++) { const a = Math.PI + (i / (n * 6)) * Math.PI, lobe = 1 + 0.055 * Math.abs(Math.sin(i / 6 * Math.PI)); pts.push([Math.cos(a) * 92 * lobe, Math.sin(a) * ry * lobe * up]); }
    const path = () => { g.beginPath(); g.moveTo(-26, 0); pts.forEach(p => g.lineTo(p[0], p[1])); g.lineTo(26, 0); g.closePath(); };
    path(); g.fillStyle = up > 0 ? lin(g, -80, -ry, 80, 0, lit, mid, low) : lin(g, 0, 0, 0, ry, mid, low); g.fill();
    g.save(); path(); g.clip();
    for (let i = 0; i <= n; i++) { const a = Math.PI + (i / n) * Math.PI; line(g, alphaHex(low, 0.75), 3, 0, 0, Math.cos(a) * 100, Math.sin(a) * ry * 1.1 * up); line(g, alphaHex(lit, 0.55), 2, 3, 0, Math.cos(a) * 100 + 4, Math.sin(a) * ry * 1.1 * up); }
    g.restore();
  };
  g.save(); g.translate(0, -52); g.rotate(-0.1); shell(98, 1); g.restore();
  disc(g, alphaHex(low, 0.8), 0, -56, 62, 12);
  glow(g, 0, -76, 70, k.n ? '#dbe6ff' : '#ffe9cf', k.n ? 0.85 : 0.6);
  disc(g, rad(g, -9, -88, 40, '#ffffff', '#fff3ea', k.n ? '#a8b0ea' : '#e0a2a8'), 0, -78, 27);
  g.save(); g.translate(0, -54); shell(28, -1); g.restore();
  g.restore();
}
function dohaFanar(g, x, y, k) { // the spiral minaret near the souq
  const [lit, mid, low] = k.mud;
  if (k.n) glow(g, x, y - 170, 190, '#ffc46a', 0.3);
  box(g, lin(g, x - 130, 0, x + 120, 0, lit, mid, low), x - 130, y - 62, 250, 62);
  for (let i = 0; i < 8; i++) { g.fillStyle = k.near.glow; g.beginPath(); g.arc(x - 108 + i * 30, y - 28, 7, Math.PI, 0); g.lineTo(x - 101 + i * 30, y - 8); g.lineTo(x - 115 + i * 30, y - 8); g.fill(); }
  box(g, k.stone.edge, x - 130, y - 63, 250, 2.5);
  let b = y - 50, w = 104;
  for (let i = 0; i < 7; i++) {
    const h = 34 - i * 1.6, n = w - 11;
    poly(g, lin(g, x - w / 2, 0, x + w / 2, 0, lit, mid, low), x - w / 2, b, x + w / 2, b, x + n / 2, b - h - 5, x - n / 2, b - h + 5);
    line(g, k.stone.edge, 2.6, x - n / 2 - 2, b - h + 5, x + n / 2 + 2, b - h - 5); // the ramp climbing round it
    g.globalAlpha = 0.45; line(g, low, 5, x - n / 2, b - h + 10, x + n / 2, b - h); g.globalAlpha = 1;
    for (let j = -1; j <= 1; j++) box(g, k.near.glow, x + j * w * 0.24 - 2, b - h * 0.62, 4, 9, 2);
    b -= h - 4; w = n;
  }
  box(g, mid, x - 11, b - 20, 22, 26); g.fillStyle = lit; g.beginPath(); g.arc(x, b - 20, 11, Math.PI, 0); g.fill();
  line(g, lit, 2, x, b - 30, x, b - 48); g.strokeStyle = '#ffe2a0'; g.lineWidth = 2.4; g.beginPath(); g.arc(x, b - 54, 5, -0.2 * Math.PI, 1.2 * Math.PI); g.stroke();
}
function dohaPigeonTower(g, x, y, h, w, k) { // Katara's pigeon houses, bristling with perches
  const [lit, mid, low] = k.mud, side = t => w * (0.5 - 0.17 * t);
  for (let i = 1; i < 6; i++) for (const m of [-1, 1]) line(g, low, 3, x, y - h * (0.16 + i * 0.13), x + m * (side(0.16 + i * 0.13) + 10), y - h * (0.16 + i * 0.13));
  g.fillStyle = lin(g, x - w / 2, 0, x + w / 2, 0, lit, mid, low);
  g.beginPath(); g.moveTo(x - w / 2, y); g.quadraticCurveTo(x - w * 0.36, y - h * 0.5, x - w * 0.33, y - h * 0.86); g.quadraticCurveTo(x - w * 0.24, y - h, x, y - h - 4); g.quadraticCurveTo(x + w * 0.24, y - h, x + w * 0.33, y - h * 0.86); g.quadraticCurveTo(x + w * 0.36, y - h * 0.5, x + w / 2, y); g.fill();
  for (let j = 0; j < 9; j++) { const t = 0.12 + j * 0.085, n = 5; for (let i = 0; i < n; i++) { const px = x + ((i + (j % 2) * 0.5) / (n - 0.5) - 0.5) * side(t) * 1.6, py = y - h * t; poly(g, (i + j) % 5 === 1 ? k.near.glow : alphaHex(k.near.wallDark, 0.75), px - 3.4, py + 3, px, py - 4, px + 3.4, py + 3); } }
  line(g, lit, 3, x, y - h, x, y - h - 14); disc(g, lit, x, y - h - 15, 3.6);
}
function dohaAmphitheatre(g, x, y, k) { // Katara's marble amphitheatre
  const [lit, mid, low] = k.white;
  poly(g, lin(g, x - 170, 0, x + 170, 0, lit, mid, low), x - 170, y, x - 160, y - 58, x + 160, y - 58, x + 170, y);
  poly(g, mid, x - 120, y - 58, x - 108, y - 82, x + 108, y - 82, x + 120, y - 58); box(g, k.stone.edge, x - 162, y - 60, 324, 3); box(g, k.stone.edge, x - 110, y - 84, 220, 2.5);
  for (let i = -5; i <= 5; i++) { const ax = x + i * 28; g.fillStyle = k.near.glow; g.beginPath(); g.moveTo(ax - 9, y - 6); g.lineTo(ax - 9, y - 30); g.quadraticCurveTo(ax - 8, y - 44, ax, y - 48); g.quadraticCurveTo(ax + 8, y - 44, ax + 9, y - 30); g.lineTo(ax + 9, y - 6); g.fill(); }
}
function dohaMinarets(g, x, y, k) { // the Education City Mosque: a white ribbon and two leaning minarets
  const [lit, mid, low] = k.white;
  if (k.n) { glow(g, x + 60, y - 150, 260, '#cfd6ff', 0.3); glow(g, x, y - 30, 190, '#ffd9a0', 0.35); }
  for (const [bx, tx, h, w] of [[-34, 92, 372, 30], [16, 150, 340, 30]]) {
    g.fillStyle = lin(g, x + bx - 10, y, x + tx, y - h, mid, lit, lit);
    g.beginPath(); g.moveTo(x + bx - w / 2, y - 50); g.quadraticCurveTo(x + bx + 26, y - h * 0.62, x + tx, y - h); g.quadraticCurveTo(x + bx + 52, y - h * 0.55, x + bx + w * 0.75, y - 50); g.fill();
    g.save(); g.clip(); g.globalAlpha = 0.6; for (let i = 0; i < 11; i++) line(g, k.n ? '#ffe2a0' : low, 2, x + bx - 30, y - 90 - i * 22, x + bx + 130, y - 104 - i * 22); g.restore(); g.globalAlpha = 1;
  }
  g.fillStyle = lin(g, 0, y - 96, 0, y, lit, mid, low);
  g.beginPath(); g.moveTo(x - 206, y - 8); g.bezierCurveTo(x - 180, y - 84, x - 92, y - 104, x - 20, y - 88); g.bezierCurveTo(x + 70, y - 70, x + 120, y - 82, x + 206, y - 40); g.lineTo(x + 196, y - 20); g.bezierCurveTo(x + 110, y - 42, x + 60, y - 30, x - 10, y - 36); g.bezierCurveTo(x - 90, y - 42, x - 150, y - 30, x - 206, y - 8); g.fill();
  g.save(); g.clip(); for (let i = 0; i < 30; i++) { const px = x - 176 + i * 12.4; line(g, k.near.glow, 3, px, y - 66 + Math.sin(i * 0.5) * 8, px + 3, y - 56 + Math.sin(i * 0.5) * 8); } g.restore();
  for (let i = 0; i < 5; i++) poly(g, i % 2 ? mid : lit, x - 130 + i * 62, y, x - 124 + i * 62, y - 38, x - 114 + i * 62, y - 38, x - 104 + i * 62, y); // it rests on five columns
  box(g, alphaHex(k.near.glow, 0.5), x - 118, y - 12, 246, 12);
}
function dohaLibrary(g, x, y, k) { // Qatar National Library: two folded sheets, lifted at the corners
  const [lit, mid, low] = k.white;
  poly(g, lin(g, x - 200, 0, x + 200, 0, lit, mid, low), x - 206, y - 96, x, y - 66, x + 206, y - 96, x + 118, y - 4, x - 118, y - 4);
  poly(g, lin(g, 0, y - 80, 0, y - 8, '#fff0c4', k.near.glow, mid), x - 146, y - 76, x, y - 54, x + 146, y - 76, x + 84, y - 14, x - 84, y - 14);
  for (let i = -9; i <= 9; i++) line(g, alphaHex(low, 0.55), 1.8, x + i * 15.4, y - 60 - Math.abs(i) * 1.6, x + i * 9.2, y - 14);
  for (let j = 0; j < 3; j++) line(g, alphaHex(low, 0.5), 3, x - 118 + j * 14, y - 46 + j * 12, x + 118 - j * 14, y - 46 + j * 12);
  poly(g, lit, x - 206, y - 98, x, y - 68, x + 206, y - 98, x, y - 60);
}
function dohaStadium(g, x, y, k) { // Education City Stadium, faceted like a diamond
  const n = 13, w = 176, r = seeded(12), hue = k.n ? ['#7f8cf0', '#a58cf0', '#5f6cd0', '#d6b0f0', '#ffd79a'] : ['#e79a92', '#c4748a', '#a45c86', '#ffc49a', '#8d4c80'];
  if (k.n) glow(g, x, y - 96, 230, '#b9c4ff', 0.36);
  for (let j = 0; j < 3; j++) for (let i = 0; i < n; i++) {
    const at = (a, b) => [x + (a / n - 0.5) * 2 * (w - 40 + b * 14), y - b * 30 - Math.sin(a / n * Math.PI) * b * 3], [ax, ay] = at(i, j), [bx, by] = at(i + 1, j), [cx, cy] = at(i + 0.5, j + 1), [dx, dy] = at(i + 1.5, j + 1);
    poly(g, hue[Math.floor(r() * 5)], ax, ay, bx, by, cx, cy); if (i < n - 1) poly(g, hue[Math.floor(r() * 5)], bx, by, dx, dy, cx, cy);
  }
  g.strokeStyle = k.stone.edge; g.lineWidth = 3; g.beginPath(); g.ellipse(x, y - 95, w - 4, 11, 0, Math.PI, TAU); g.stroke();
}
// A row of souq houses: parapets, lattice windows, arches and wind towers
function dohaSouqRow(g, x0, x1, y, k, seed, lo = 70, hi = 150) {
  const r = seeded(seed), c = k.near;
  for (let x = x0; x < x1;) {
    const w = 90 + r() * 110, h = lo + r() * (hi - lo), lit = r(), tower = r() > 0.68, kind = r();
    if (!inView(g, x, w + 60)) { x += w - 6; continue; }
    if (tower) windTower(g, x + w * 0.3, y, 50, h + 74, c);
    box(g, lin(g, x, 0, x + w, 0, c.wallLit, c.wall), x, y - h, w, h);
    for (let i = 0; i * 26 < w - 14; i++) poly(g, c.wall, x + 4 + i * 26, y - h, x + 8 + i * 26, y - h - 9, x + 16 + i * 26, y - h - 9, x + 20 + i * 26, y - h);
    box(g, c.rim, x, y - h, w, 2.5);
    for (let i = 0; i * 22 < w - 20; i++) box(g, c.wallDark, x + 12 + i * 22, y - h + 13, 6, 5);
    const n = Math.max(1, Math.floor(w / 46));
    for (let i = 0; i < n; i++) {
      const px = x + (i + 0.5) * w / n;
      if (h > 104) { box(g, (i + Math.floor(lit * 9)) % 3 ? c.glow : c.wallDark, px - 9, y - h + 32, 18, 24, 3); line(g, c.wallDark, 2, px, y - h + 32, px, y - h + 56); line(g, c.wallDark, 2, px - 9, y - h + 44, px + 9, y - h + 44); }
      g.fillStyle = kind > 0.3 ? c.glow : c.wallDark; g.beginPath(); g.moveTo(px - 13, y); g.lineTo(px - 13, y - 26); g.quadraticCurveTo(px - 12, y - 42, px, y - 48); g.quadraticCurveTo(px + 12, y - 42, px + 13, y - 26); g.lineTo(px + 13, y); g.fill();
    }
    x += w - 6;
  }
}
// --- Boats ---------------------------------------------------------------
// A wooden dhow, bow to the right; the origin is the middle of the deck and L its length
function dohaDhow(g, L, c, rig) {
  const a = -L / 2, b = L / 2, mx = a + L * 0.5, mh = 120 + L * 0.42;
  const tack = rig === 'full' ? [b * 0.98, -34] : [b * 0.72, -64], peak = rig === 'full' ? [a + L * 0.1, -mh - 52] : [a + L * 0.06, -mh * 0.8], clew = [a + L * 0.17, -30];
  line(g, c.ink, 2, mx + 10, -mh, a - 6, -20); line(g, c.ink, 2, mx + 10, -mh, b + 30, -34);
  line(g, c.ink, 11, mx - 6, 4, mx + 11, -mh); line(g, alphaHex(c.trim, 0.5), 2.5, mx - 9, 4, mx + 8, -mh);
  if (rig === 'full') {
    const sail = () => { g.beginPath(); g.moveTo(...tack); g.quadraticCurveTo(L * 0.16, -mh * 0.72, ...peak); g.quadraticCurveTo(a + L * 0.02, -mh * 0.5, ...clew); g.quadraticCurveTo(L * 0.1, -8, ...tack); g.closePath(); };
    sail(); g.fillStyle = lin(g, a, -mh, b, 0, ...c.sail); g.fill();
    g.save(); sail(); g.clip();
    for (let i = 1; i < 7; i++) { g.strokeStyle = alphaHex(c.sail[2], 0.42); g.lineWidth = 1.8; g.beginPath(); g.moveTo(a + L * (0.02 + i * 0.13), -mh - 60 + i * 24); g.quadraticCurveTo(a + L * (0.06 + i * 0.13), -mh * 0.5, a + L * (0.14 + i * 0.12), 0); g.stroke(); }
    g.fillStyle = lin(g, 0, -60, 0, -8, alphaHex(c.sail[2], 0), alphaHex(c.sail[2], 0.7)); g.fillRect(a, -70, L, 70); g.restore();
  } else { // sail lashed along the yard
    const at = (t, d) => [tack[0] + (peak[0] - tack[0]) * t, tack[1] + (peak[1] - tack[1]) * t + d], fat = t => 5 + Math.sin(t * Math.PI) * 13 + Math.abs(Math.sin(t * Math.PI * 7)) * 3;
    g.fillStyle = lin(g, 0, peak[1], 0, tack[1] + 20, c.sail[0], c.sail[1], c.sail[2]); g.beginPath(); g.moveTo(...at(0.04, 0)); g.lineTo(...at(0.94, 0)); for (let t = 0.94; t >= 0.04; t -= 0.02) g.lineTo(...at(t, fat(t))); g.closePath(); g.fill();
    for (let i = 1; i < 7; i++) line(g, c.ink, 2.4, ...at(i / 7, -5), ...at(i / 7 - 0.012, 8 + Math.sin(i / 7 * Math.PI) * 12));
  }
  line(g, c.ink, 6.5, tack[0] + 6, tack[1] + 5, peak[0] - 8, peak[1] - 7);
  // hull: high carved stern, long raking stem
  const hull = () => { g.beginPath(); g.moveTo(a - 20, -30); g.quadraticCurveTo(a - 18, 12, a + 2, 38); g.quadraticCurveTo(a + 14, 62, a + 60, 64); g.lineTo(b - 74, 64); g.quadraticCurveTo(b - 6, 56, b + 44, -40); g.lineTo(b + 33, -38); g.quadraticCurveTo(b + 16, -4, b - 12, 2); g.lineTo(a + 8, 2); g.quadraticCurveTo(a - 6, -4, a - 20, -30); g.closePath(); };
  hull(); g.fillStyle = lin(g, 0, -30, 0, 64, c.top, c.top, c.low); g.fill();
  g.save(); hull(); g.clip();
  for (let i = 0; i < 5; i++) { g.strokeStyle = alphaHex(c.ink, 0.35); g.lineWidth = 1.6; g.beginPath(); g.moveTo(a - 20, 14 + i * 10); g.quadraticCurveTo(0, 28 + i * 10, b + 40, -8 + i * 10); g.stroke(); }
  g.strokeStyle = c.trim; g.lineWidth = 5; g.beginPath(); g.moveTo(a - 24, -8); g.quadraticCurveTo(a + 2, 15, a + 30, 15); g.lineTo(b - 30, 15); g.quadraticCurveTo(b + 10, 11, b + 40, -26); g.stroke();
  g.strokeStyle = '#2c8f94'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(a - 24, 0); g.quadraticCurveTo(a + 2, 23, a + 30, 23); g.lineTo(b - 30, 23); g.quadraticCurveTo(b + 4, 20, b + 36, -12); g.stroke();
  for (let x = a + 26; x < b - 24; x += 26) poly(g, c.trim, x, 29, x + 6, 35, x, 41, x - 6, 35);
  g.fillStyle = lin(g, 0, 30, 0, 64, alphaHex(c.ink, 0), alphaHex(c.ink, 0.6)); g.fillRect(a - 30, 30, L + 80, 40); g.restore();
  // deck, clearly somewhere to stand
  box(g, lin(g, 0, 0, 0, 13, '#fff0cc', c.deck, c.top), a, 0, L, 12, 5);
  for (let x = a + 30; x < b - 8; x += 34) line(g, alphaHex(c.ink, 0.35), 1.6, x, 2, x, 11);
  for (const m of [a - 11, b + 30]) disc(g, c.trim, m, m < 0 ? -31 : -39, 5);
}
function dohaFlag(g, x, y, s) { // the serrated maroon and white
  box(g, '#fff6ee', x, y, 13 * s, 22 * s); g.fillStyle = '#8a1538'; g.beginPath(); g.moveTo(x + 44 * s, y); g.lineTo(x + 11 * s, y);
  for (let i = 0; i < 9; i++) { g.lineTo(x + 16 * s, y + (i + 0.5) * 22 / 9 * s); g.lineTo(x + 11 * s, y + (i + 1) * 22 / 9 * s); }
  g.lineTo(x + 44 * s, y + 22 * s); g.closePath(); g.fill();
}
function dohaLantern(g, x, y, s, glass, lit) { // a fanous, cut brass and coloured glass
  g.save(); g.translate(x, y); g.scale(s, s);
  if (lit) glow(g, 0, 14, 46, glass, 0.8);
  line(g, '#6b431c', 1.6, 0, -6, 0, 0); poly(g, '#c98d3c', -8, 6, 0, -3, 8, 6);
  poly(g, lit ? '#fff3c8' : alphaHex(glass, 0.55), -9, 6, 9, 6, 7, 24, -7, 24); poly(g, alphaHex(glass, lit ? 0.7 : 0.4), -9, 6, -3, 6, -2, 24, -7, 24); poly(g, alphaHex(glass, lit ? 0.7 : 0.4), 9, 6, 3, 6, 2, 24, 7, 24);
  line(g, '#8a5a24', 1.8, -9, 6, -7, 24); line(g, '#8a5a24', 1.8, 9, 6, 7, 24); line(g, '#8a5a24', 1.4, -3, 6, -2, 24); line(g, '#8a5a24', 1.4, 3, 6, 2, 24);
  box(g, '#c98d3c', -10, 4.5, 20, 3.4, 1.5); box(g, '#c98d3c', -8.5, 23, 17, 3.6, 1.5); disc(g, '#c98d3c', 0, 29, 2.6);
  g.restore();
}
// --- The distance, back to front ------------------------------------------
function dohaFar(g, w, k) {
  const r = seeded(21);
  for (let x = -20; x < w; x += 30 + r() * 34) { const h = 20 + r() * 78, bw = 28 + r() * 24; box(g, k.far, x, DOHA_SEA - h, bw, h); }
  lusailCrescent(g, 430, DOHA_SEA, 0.86, k.far2);
  haze(g, w, 420, DOHA_SEA, ...k.farHaze);
}
function dohaBay(g, w, k) { // West Bay, then Lusail, standing in their own reflections
  const t = k.tower, r = seeded(33);
  if (inView(g, 0, 1700)) { g.save(); g.translate(120, 0); dohaTowers(g, DOHA_SEA, t); g.restore(); }
  for (const [a, b] of [[-20, 230], [1620, w]]) for (let x = a; x < b; x += 40 + r() * 20) {
    const h = (50 + r() * 110) * (x > 2060 ? 0.62 : 1), bw = 34 + r() * 22;
    if (!inView(g, x, bw)) continue;
    box(g, lin(g, x, 0, x + bw, 0, t.lit2, t.dark2), x, DOHA_SEA - h, bw, h); windowGrid(g, x + 3, DOHA_SEA - h + 8, bw - 6, h - 12, { seed: Math.floor(x + 50), lit: 0.35 * t.on, cw: 4, ch: 4, gx: 4, gy: 6, colors: t.win });
  }
  if (inView(g, 1780, 260)) lusailCrescent(g, 1900, DOHA_SEA, 1.35, t.lit, t);
  if (inView(g, 2120, 420)) lusailTowers(g, DOHA_SEA, t);
  haze(g, w, 300, DOHA_SEA, ...k.bayHaze);
  const mirror = reflect(g, DOHA_SEA, 0.52, k.mirror);
  g.fillStyle = lin(g, 0, DOHA_SEA, 0, 840, ...k.sea); g.fillRect(0, DOHA_SEA, w, 190);
  mirror();
  for (let i = 0; i < 280; i++) { const x = r() * w, y = DOHA_SEA + 4 + Math.pow(r(), 1.5) * 176, l = 20 + (y - DOHA_SEA) * 0.7 * r(), a = 0.1 + r() * 0.2, c = k.glint[r() > 0.5 ? 0 : 1]; if (!inView(g, x, l)) continue; g.globalAlpha = a; box(g, c, x, y, l, 1.5 + (y - DOHA_SEA) * 0.012); }
  if (k.n) for (let i = 0; i < 90; i++) { // city lights drawn out across the water
    const x = r() * w, l = 40 + r() * 110, c = ['#ffd98a', '#ffe9c0', '#a9c8ff', '#ff9ac0'][Math.floor(r() * 4)], b = 2 + r() * 4; if (!inView(g, x, 8)) continue;
    g.globalAlpha = 0.16 + r() * 0.2; g.fillStyle = lin(g, 0, DOHA_SEA, 0, DOHA_SEA + l, alphaHex(c, 1), alphaHex(c, 0)); g.fillRect(x, DOHA_SEA + 1, b, l);
  }
  g.globalAlpha = 1;
}
function dohaGlitter(x0, t) { // sun on the water, then the lights of the city
  const a = dohaNight(-x0 / 0.12), r = seeded(9);
  for (let i = 0; i < 70; i++) {
    const d = r(), y = DOHA_SEA + 3 + d * d * 170, spread = 30 + d * 150, ph = r() * TAU, sp = 0.03 + r() * 0.05, u = r(), l = 10 + r() * 34 * (0.4 + d), s = Math.sin(t * sp + ph);
    if (s < 0) continue;
    if (a < 1) { ctx.globalAlpha = s * 0.8 * (1 - a); ctx.fillStyle = '#fff3cd'; ctx.fillRect(1130 + (u - 0.5) * 2 * spread - l / 2, y, l, 1.6 + d * 2.2); }
    if (a > 0) { ctx.globalAlpha = s * 0.55 * a; ctx.fillStyle = i % 3 ? '#ffe2b0' : '#cfe0ff'; ctx.fillRect(((u * 1900 + i * 211 + x0) % 1700 + 1700) % 1700 - 50, y, l, 1.4 + d * 2); }
  }
  ctx.globalAlpha = 1;
}
function dohaSailSprite(k) { return sprite('dohaSail' + k.n, 380, 360, g => { g.translate(0, 80); dohaDhow(g, 200, k.hull, 'full'); }); }
function dohaSails(x0, t) { // dhows out on the bay
  const cam = -x0 / 0.2, a = dohaNight(cam);
  for (const [px, py, s, d] of [[250, 716, 0.62, 0.10], [900, 700, 0.44, -0.07], [1380, 722, 0.66, 0.08], [560, 690, 0.32, 0.05]]) {
    const u = ((px + t * d) % 1700 + 1700) % 1700, x = u - 100 + x0, fade = Math.min(1, u / 150, (1700 - u) / 150);
    if (x < -160 || x > W + 160) continue;
    ctx.save(); ctx.translate(x, py + Math.sin(t * 0.03 + px) * 2.5); ctx.scale(d < 0 ? -s : s, s); ctx.rotate(Math.sin(t * 0.025 + px) * 0.02);
    ctx.globalAlpha = 0.32 * fade; disc(ctx, '#2a1545', 10, 66, 140, 14);
    ctx.globalAlpha = fade; if (a < 1) putSprite(ctx, dohaSailSprite(DOHA_DAY), 0, -80); if (a > 0) { ctx.globalAlpha = fade * a; putSprite(ctx, dohaSailSprite(DOHA_DARK), 0, -80); }
    ctx.globalAlpha = fade; glow(ctx, -104, -50, 60, '#ffd27a', 0.55 + a * 0.4); disc(ctx, '#fff3cf', -104, -50, 5);
    ctx.restore();
  }
}
function dohaMid(g, w, k) { // the museum on its island, the pearl, then the town
  if (inView(g, 240, 800)) {
    const x = 640;
    g.fillStyle = lin(g, 0, 760, 0, 850, ...k.isle); g.beginPath(); g.ellipse(x, 790, 380, 28, 0, 0, TAU); g.fill();
    if (k.n) glow(g, x, 690, 260, '#ffd9a0', 0.4);
    islamicMuseum(g, x, 772, k.stone);
    for (const [d, h, l] of [[-300, 96, 10], [-262, 120, -14], [-228, 84, 6], [232, 90, -8], [268, 124, 12], [310, 92, -10]]) palmTree(g, x + d, 786, h, { lean: l, seed: 340 + d, size: 0.62, trunk: k.palm, leaf: k.palm, light: k.palmLit });
  }
  if (inView(g, 1430, 420)) { // the pearl on its own point of land
    g.fillStyle = lin(g, 0, 770, 0, 850, ...k.isle); g.beginPath(); g.ellipse(1640, 802, 210, 24, 0, 0, TAU); g.fill();
    dohaPearl(g, 1640, 786, 1.18, k);
    for (const [d, h, l] of [[-150, 88, -10], [152, 104, 12]]) palmTree(g, 1640 + d, 794, h, { lean: l, seed: 77 + d, size: 0.6, trunk: k.palm, leaf: k.palm, light: k.palmLit });
  }
  // the old town and, beyond it, the green of Education City
  const shore = x => 772 - 12 * Math.sin(x * 0.004) - 16 * dohaEase((x - 2050) / 500);
  if (inView(g, 1960, w)) {
    dohaSouqRow(g, 2060, 2960, 790, { ...k, near: { ...k.near, wall: k.mud[2], wallLit: k.mud[1], rim: k.stone.edge } }, 61, 46, 104);
    dohaFanar(g, 2330, 776, k);
    dohaAmphitheatre(g, 2960, 778, k);
    for (const [x, h, s] of [[2716, 218, 92], [2806, 176, 78], [2660, 150, 70]]) dohaPigeonTower(g, x, 782, h, s, k);
    dohaStadium(g, 3190, 764, k);
    dohaMinarets(g, 3540, 768, k);
    dohaLibrary(g, 3900, 770, k);
    g.fillStyle = lin(g, 0, 750, 0, 850, ...k.park);
    g.beginPath(); g.moveTo(1980, 850); g.quadraticCurveTo(2010, 786, 2090, 782); for (let x = 2100; x <= w + 20; x += 20) g.lineTo(x, shore(x) + 12); g.lineTo(w + 20, 850); g.closePath(); g.fill();
    const r = seeded(91);
    for (let x = 3040; x < w; x += 64 + r() * 90) { const s = 0.5 + r() * 0.5, sd = Math.floor(r() * 90); if (inView(g, x - 40, 80)) leafTree(g, x, shore(x) + 20, s, k.park[1], k.park[0], alphaHex(k.palmLit, 0.75), sd); }
    for (let x = 2120; x < w; x += 34 + r() * 40) { const y = shore(x) + 18 + r() * 30; glow(g, x, y, 11, '#ffd98a', k.n ? 0.8 : 0.35); disc(g, '#fff1c8', x, y, 1.6); }
  }
  haze(g, w, 380, 800, alphaHex(k.midHaze[0], k.midHaze[1]), alphaHex(k.midHaze[2], k.midHaze[3]));
}
function dohaNearSea(g, x0, x1, k) { // harbour water, close to
  g.fillStyle = lin(g, 0, 790, 0, 960, alphaHex(k.sea[2], 0), k.sea[2], dohaMix(k.sea[3], '#1a0d33', 0.35)); g.fillRect(x0, 786, x1 - x0, 174);
  const r = seeded(14);
  for (let i = 0; i < 190; i++) { const x = x0 + r() * (x1 - x0), d = r(), l = 24 + r() * 60, a = 0.12 + r() * 0.22; if (!inView(g, x, l)) continue; g.globalAlpha = a; box(g, k.glint[i % 3 ? 0 : 1], x, 806 + d * 60, l, 2 + d * 2); }
  g.globalAlpha = 1;
}
function dohaNearDhow(g, x, y, s, k, rig, flip) {
  if (!inView(g, x - 260 * s, 520 * s)) return;
  g.save(); g.translate(x, y); g.scale(flip ? -s : s, s);
  g.globalAlpha = 0.4; disc(g, k.near.wallDark, 8, 66, 190, 16); g.globalAlpha = 1;
  dohaDhow(g, 250, { ...k.hull, sail: k.hull.sail.map(c => dohaMix(c, k.near.wall, 0.4)), deck: k.near.wallLit, trim: k.near.rim }, rig); g.restore();
}
function dohaNear(g, w, k) {
  const c = k.near, y = 838;
  const palms = list => { for (const [x, h, l] of list) if (inView(g, x - 130, 260)) palmTree(g, x, y, h, { lean: l, seed: x, trunk: k.nearPalm, leaf: k.nearPalm, light: k.nearLit }); };
  if (inView(g, 700, 1900)) { // the dhow harbour
    dohaNearSea(g, 640, 2520, k);
    dohaNearDhow(g, 1000, 776, 0.72, k, 'furled'); dohaNearDhow(g, 1390, 786, 0.86, k, 'furled', true); dohaNearDhow(g, 1740, 774, 0.66, k, 'furled'); dohaNearDhow(g, 2130, 784, 0.82, k, 'furled', true); dohaVeil(g, 700, 2400, 480, 800, k.n ? '#5a4a94' : '#f0907a', 0.2);
    for (let x = 1180; x < 2400; x += 61) if (inView(g, x, 10)) { box(g, c.wallDark, x, 806 + (x % 3) * 5, 8, 70); box(g, c.rim, x, 804 + (x % 3) * 5, 8, 3); }
  }
  if (inView(g, 0, 900)) { // promenade and lawns
    g.fillStyle = lin(g, 0, 800, 0, 960, c.wallLit, c.wall, c.wallDark); g.beginPath(); g.moveTo(-10, 960); g.lineTo(-10, 812); g.lineTo(780, 812); g.quadraticCurveTo(850, 818, 900, 960); g.fill();
    box(g, c.rim, -10, 811, 800, 2.5);
    for (let x = 6; x < 770; x += 22) box(g, c.wallDark, x, 780, 3, 32); box(g, c.wallDark, 0, 778, 772, 4);
    // evening strollers at the rail
    for (const [x, s] of [[262, 1], [286, 0.92], [308, 0.6], [604, 1], [628, 0.96]]) { const h = 50 * s; g.fillStyle = c.wallDark; g.beginPath(); g.moveTo(x - 9 * s, 812); g.quadraticCurveTo(x - 10 * s, 812 - h * 0.8, x, 812 - h * 0.84); g.quadraticCurveTo(x + 10 * s, 812 - h * 0.8, x + 9 * s, 812); g.fill(); disc(g, c.wallDark, x, 812 - h * 0.98, 6.5 * s, 7.5 * s); }
    palms([[90, 232, 14], [176, 268, -20], [430, 246, 22], [520, 214, -16], [742, 258, 18]]);
  }
  if (inView(g, 2300, 2000)) { // Souq Waqif
    g.fillStyle = lin(g, 0, 806, 0, 960, c.wall, c.wallDark); g.fillRect(2380, 806, 1840, 154);
    dohaSouqRow(g, 2370, 4150, y, k, 27, 96, 214);
    palms([[2350, 250, -18], [3010, 262, 16], [3820, 244, -14]]);
  }
  if (inView(g, 4080, w)) { // gardens of Education City
    g.fillStyle = lin(g, 0, 800, 0, 960, k.park[0], k.park[1], c.wallDark); g.beginPath(); g.moveTo(4080, 960); g.quadraticCurveTo(4130, 806, 4220, 804); g.lineTo(w + 10, 800); g.lineTo(w + 10, 960); g.fill();
    for (const [x, bw, h, col] of [[4236, 150, 86, '#b03a72'], [4560, 120, 124, '#c98a3a'], [4980, 190, 78, '#4a4fb8'], [5400, 140, 112, '#b03a72'], [5760, 170, 88, '#c98a3a']]) if (inView(g, x, bw)) { // free-standing coloured walls
      const m = dohaMix(col, c.wall, k.n ? 0.42 : 0.3); box(g, lin(g, x, 0, x + bw, 0, dohaMix(m, '#ffd0a0', 0.2), m), x, y - h, bw, h); box(g, c.rim, x, y - h, bw, 2.5);
      for (let i = 0; i < Math.floor(bw / 48); i++) { box(g, c.wallDark, x + 16 + i * 46, y - h + 18, 24, 24); box(g, alphaHex(c.glow, 0.8), x + 20 + i * 46, y - h + 22, 20, 20); }
    }
    const r = seeded(52);
    for (let x = 4200; x < w; x += 90 + r() * 110) { const s = 1.5 + r() * 0.9, sd = Math.floor(r() * 90); if (inView(g, x - 90, 180)) leafTree(g, x, y + 4, s, k.nearPalm, dohaMix(k.nearPalm, k.park[0], 0.7), alphaHex(k.nearLit, 0.65), sd); }
    palms([[4470, 262, 18], [4860, 238, -20], [5330, 270, 16], [5650, 236, -14], [6100, 256, 18]]);
  }
  for (let x = 210; x < w; x += 390) if ((x < 760 || x > 2500) && inView(g, x - 60, 120)) { line(g, c.wallDark, 5, x, y, x, y - 126); line(g, c.wallDark, 3.4, x - 15, y - 122, x + 15, y - 122); for (const m of [-1, 1]) { if (k.n) glow(g, x + m * 15, y - 115, 60, '#ffcf7a', 0.7); disc(g, k.n ? '#fff6d8' : '#ffd9a0', x + m * 15, y - 115, 6); } }
}
function dohaTramGlide(x0, t) { // the little tram, gliding through the trees
  const cam = -x0 / 0.55; if (cam < 5200) return;
  const x = x0 + 4100 + (t * 1.7) % 2600;
  if (x < -300 || x > W + 60) return;
  putSprite(ctx, sprite('dohaTramFar', 300, 70, g => {
    glow(g, 0, 10, 60, '#ffd98a', 0.4);
    for (let i = 0; i < 3; i++) { const a = -140 + i * 94; box(g, '#cfc6ee', a, -22, 90, 44, 9); box(g, '#5a4f98', a, 8, 90, 14, 6); for (let j = 0; j < 4; j++) box(g, '#ffe6a6', a + 8 + j * 20, -14, 15, 17, 3); }
  }), x + 150, 786);
}
// --- Framing, close to the eye: always below y 900 or above y 80 -------------
function dohaFrameLow(g, w) {
  const r = seeded(64);
  for (let x = 0; x < 1500; x += 210) if (inView(g, x - 20, 260)) { // rope rail along the quay
    if (x < 1470) { g.strokeStyle = '#2a1238'; g.lineWidth = 9; g.beginPath(); g.moveTo(x, 914); g.quadraticCurveTo(x + 105, 962, x + 210, 914); g.stroke(); g.strokeStyle = 'rgba(255,176,130,.45)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 911); g.quadraticCurveTo(x + 105, 959, x + 210, 911); g.stroke(); }
    box(g, lin(g, x - 11, 0, x + 11, 0, '#7a3f58', '#2a1238', '#1c0c2c'), x - 11, 908, 22, 60, 5); box(g, '#c4786c', x - 13, 904, 26, 7, 3.5);
  }
  for (let x = 4330; x < 9300; x += 120 + r() * 190) { const kind = Math.floor(r() * 3), s = 0.9 + r() * 0.4, tint = Math.floor(r() * 3); if (!inView(g, x - 90, 200)) continue; // jars, carpets and spice sacks
    if (kind === 0) { g.fillStyle = lin(g, x - 30, 0, x + 34, 0, '#6d4276', '#2a1a4a', '#1a1034'); g.beginPath(); g.moveTo(x - 13, 906); g.quadraticCurveTo(x - 46 * s, 930, x - 30, 970); g.lineTo(x + 30, 970); g.quadraticCurveTo(x + 46 * s, 930, x + 13, 906); g.fill(); box(g, '#9a6a90', x - 17, 902, 34, 7, 3); }
    else if (kind === 1) for (let i = 0; i < 3; i++) { const cx = x + i * 34 - 34; box(g, ['#6d2348', '#2c3f74', '#6b4a2c'][i], cx - 15, 912 + (i % 2) * 6, 31, 60, 8); disc(g, '#e0a878', cx, 914 + (i % 2) * 6, 15, 6); disc(g, ['#6d2348', '#2c3f74', '#6b4a2c'][i], cx, 914 + (i % 2) * 6, 9, 3.4); }
    else { const c = ['#c4622e', '#c49a2a', '#8f2f3a'][tint]; poly(g, lin(g, x - 40, 0, x + 40, 0, dohaMix(c, '#ffd9a0', 0.3), dohaMix(c, '#2a1a4a', 0.45)), x - 38, 934, x, 902, x + 38, 934); g.fillStyle = lin(g, x - 46, 0, x + 46, 0, '#8a6a78', '#3a2850'); g.beginPath(); g.moveTo(x - 42, 930); g.quadraticCurveTo(x, 944, x + 42, 930); g.quadraticCurveTo(x + 54, 950, x + 44, 970); g.lineTo(x - 44, 970); g.quadraticCurveTo(x - 54, 950, x - 42, 930); g.fill(); }
  }
  for (let x = 9340; x < w; x += 70 + r() * 90) { const n = 9 + Math.floor(r() * 5), sd = r(); if (!inView(g, x - 80, 160)) continue; // clipped hedges and desert grass
    for (let i = 0; i < n; i++) { const a = -Math.PI * (0.12 + 0.76 * i / (n - 1)), l = 46 + (i * 37 % 20); line(g, i % 3 ? '#161a48' : '#3b4a86', 5, x, 972, x + Math.cos(a) * l * 1.2, Math.max(904, 972 + Math.sin(a) * l)); }
    if (sd > 0.55) for (let i = 0; i < 4; i++) disc(g, '#e0588f', x - 30 + i * 19, 918 + (i % 2) * 12, 6, 5);
  }
}
function dohaFrameHigh(g, w) {
  for (const x of [-10, 980, 2200, 3300]) if (inView(g, x - 200, 400)) for (let i = 0; i < 11; i++) { // palm fronds over the path
    const a = Math.PI * (0.03 + 0.94 * i / 10), L = 150 + (i * 53 % 50), ex = x + Math.cos(a) * L, ey = -34 + Math.sin(a) * 96;
    for (let j = 2; j < 13; j++) { const t = j / 13, px = x + (ex - x) * t, py = -34 + (ey + 34) * t * t; line(g, j % 4 ? '#2a1238' : '#7a3f58', 3, px, py, px + Math.cos(a) * 18 - 6, Math.min(79, py + 20)); line(g, '#2a1238', 3, px, py, px + Math.cos(a) * 18 + 9, Math.min(79, py + 15)); }
  }
  for (let x = 4300; x < 9350; x += 1240) for (let i = 0; i < 13; i++) { const a = x + i * 46; if (!inView(g, a, 60)) continue; // striped awnings overhead
    g.fillStyle = i % 2 ? lin(g, 0, 0, 0, 70, '#1e1240', '#e3c3b4') : lin(g, 0, 0, 0, 70, '#1e1240', '#93284a'); g.beginPath(); g.moveTo(a, -4); g.lineTo(a, 48); g.quadraticCurveTo(a + 23, 80, a + 46, 48); g.lineTo(a + 46, -4); g.fill(); }
  const r = seeded(18);
  for (const x0 of [9500, 10700, 11900, 12500]) for (let i = 0; i < 60; i++) { const x = x0 + (r() - 0.5) * 420, y = r() * 66 * (1 - Math.abs(x - x0) / 250), s = r(); if (inView(g, x, 20)) { disc(g, s > 0.72 ? '#d1508a' : s > 0.4 ? '#1f2a5c' : '#34407c', x, y, 9 + s * 6, 6, s * 3); } } // bougainvillea
}
function dohaKites(x0, t) { // children's kites above the Corniche
  const cam = -x0 / 0.3, a = 1 - dohaEase((cam - 2300) / 1500); if (a <= 0) return;
  for (const [i, [px, py, c1, c2]] of [[430, 214, '#ff5f6e', '#fff1cf'], [760, 300, '#35b8b0', '#ffe08a'], [1500, 236, '#ffb52e', '#d83a63']].entries()) {
    const x = x0 + px + Math.sin(t * 0.011 + i * 2) * 46, y = py + Math.sin(t * 0.017 + i) * 24, tilt = Math.sin(t * 0.021 + i) * 0.25 + 0.35;
    if (x < -120 || x > W + 60) continue;
    ctx.globalAlpha = a * 0.55; ctx.strokeStyle = lin(ctx, 0, y, 0, y + 430, '#fff1dc', alphaHex('#fff1dc', 0)); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x - 90, y + 330, x - 190, 790); ctx.stroke();
    ctx.globalAlpha = a; ctx.save(); ctx.translate(x, y); ctx.rotate(tilt);
    ctx.strokeStyle = c1; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(0, 24); for (let j = 1; j < 9; j++) ctx.lineTo(Math.sin(t * 0.08 + j * 0.9) * j * 1.6, 24 + j * 9); ctx.stroke();
    poly(ctx, c1, 0, -26, 17, -4, 0, 24, -17, -4); poly(ctx, c2, 0, -26, 17, -4, 0, -4); poly(ctx, c2, 0, 24, -17, -4, 0, -4);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}
function dohaGulls(x0, t) {
  const cam = -x0 / 0.4, a = 1 - dohaEase((cam - 2300) / 1100); if (a <= 0) return;
  ctx.lineCap = 'round'; ctx.globalAlpha = a;
  for (let i = 0; i < 7; i++) {
    const sp = 0.5 + (i % 3) * 0.22, x = ((i * 283 + t * sp + x0) % 1900 + 1900) % 1900 - 120, y = 150 + (i * 97 % 330) + Math.sin(t * 0.02 + i * 2) * 18, s = 0.7 + (i % 4) * 0.2, f = Math.sin(t * 0.13 + i * 1.7) * (Math.sin(t * 0.011 + i) > 0 ? 1 : 0.15);
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    for (const m of [-1, 1]) { ctx.fillStyle = m < 0 ? '#e8b9b0' : '#fff3e2'; ctx.beginPath(); ctx.moveTo(0, -2); ctx.quadraticCurveTo(m * 13, -13 * f - 7, m * 27, -7 * f); ctx.quadraticCurveTo(m * 13, -8 * f - 1, 0, 4); ctx.fill(); }
    disc(ctx, '#fff8ea', 1, 1, 8, 3.2); poly(ctx, '#ffb347', 8, 0, 13, 1.5, 8, 3); ctx.restore();
  }
  ctx.globalAlpha = 1;
}
// ============================================================
// THE WORLD ITSELF — terrain, backdrops you walk past, and machinery
// ============================================================
function dohaTone(x) { return dohaNight(x - 900); } // the hour when Scotty walks past this spot
const DOHA_HALL = [94 * T, 103 * T];                // the covered souq: a way through for the curious
const DOHA_WALLS = { 137: '#e09a35', 140: '#b8306c', 147: '#3f55c4', 150: '#c41230' }; // coloured walls, by first column
const DOHA_WATER = 40;                              // sea level, below the quay

function dohaPaving(g, x0, x1, y, h, r, style) { // the band everyone runs along: 'quay', 'souq' or 'campus'
  const w = x1 - x0; // painted for sunset, then dusk is laid over it column by column
  box(g, style === 'campus' ? lin(g, 0, y, 0, y + h - 40, '#a99ac8', '#64559a', '#332a66') : lin(g, 0, y, 0, y + h - 40, '#eab180', '#b26a63', '#6d3a5c'), x0, y, w, h);
  const bw = style === 'campus' ? 128 : 92, bh = style === 'campus' ? 44 : 30, dark = '#5b2a50', pale = '#ffdca8';
  for (let j = 0; j < (h - 42) / bh; j++) for (let x = x0 - (j % 2) * bw / 2 - 10; x < x1; x += bw) {
    const v = r(), bx = x + 2, by = y + 42 + j * bh; if (!inView(g, x, bw)) continue;
    g.globalAlpha = 0.16; box(g, v > 0.5 ? pale : dark, bx, by, bw - 4, bh - 3, 4); g.globalAlpha = 0.3; box(g, pale, bx + 2, by, bw - 8, 2); box(g, dark, bx + 1, by + bh - 4, bw - 5, 3);
    g.globalAlpha = 0.35; if (v > 0.7 && style !== 'campus') line(g, dark, 1.6, bx + 20 + v * 20, by + 6, bx + 26 + v * 20, by + 14, bx + 22 + v * 20, by + 22);
  }
  g.globalAlpha = 1;
  if (style === 'quay') {
    box(g, '#2c7f88', x0, y + 14, w, 24); box(g, 'rgba(0,30,50,.25)', x0, y + 34, w, 4);
    for (let x = Math.floor(x0 / 32) * 32 + 16; x < x1 + 16; x += 32) if (inView(g, x - 20, 40)) { starTile(g, x, y + 26, 10.5, '#fff0cf', '#e09a4a'); poly(g, '#7fd0c8', x + 16, y + 19, x + 20, y + 26, x + 16, y + 33, x + 12, y + 26); }
  } else if (style === 'souq') { // carved gypsum
    box(g, '#8f3f4f', x0, y + 14, w, 24); box(g, 'rgba(30,8,40,.28)', x0, y + 34, w, 4);
    for (let x = Math.floor(x0 / 32) * 32 + 16; x < x1 + 16; x += 32) if (inView(g, x - 20, 40)) { const c = '#ffdfa8'; poly(g, c, x, y + 17, x + 9, y + 26, x, y + 35, x - 9, y + 26); poly(g, '#8f3f4f', x, y + 22, x + 4, y + 26, x, y + 30, x - 4, y + 26); poly(g, c, x + 16, y + 17, x + 20, y + 21, x + 12, y + 21); poly(g, c, x + 16, y + 35, x + 20, y + 31, x + 12, y + 31); }
  } else { // terrazzo with little squares of the building's colours
    box(g, '#4a4088', x0, y + 14, w, 24); box(g, 'rgba(10,8,40,.3)', x0, y + 34, w, 4);
    for (let x = Math.floor(x0 / 32) * 32; x < x1 + 16; x += 32) if (inView(g, x, 32)) { const c = ['#e8a53a', '#d8407e', '#5a7bea', '#e0344a', '#f2e9ff'][((x / 32) % 5 + 5) % 5]; box(g, c, x + 5, y + 19, 14, 14, 2); box(g, 'rgba(255,255,255,.35)', x + 5, y + 19, 14, 3, 1); box(g, alphaHex(c, 0.45), x + 23, y + 23, 6, 6, 1); }
  }
  if (style !== 'campus') { // smoothly darker towards the campus
    const a = Math.max(x0, g.view ? g.view.x - 40 : x0), b = Math.min(x1, g.view ? g.view.x + g.view.w + 40 : x1);
    if (b > a) { g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = lin(g, a, 0, b, 0, ...[0, 0.25, 0.5, 0.75, 1].map(t => dohaMix('#ffffff', '#8a8cf0', dohaTone(a + (b - a) * t)))); g.fillRect(a, y + 12, b - a, h); g.restore(); }
  }
  for (let x = x0; x < x1; x += 64) if (inView(g, x, 64)) dohaCap(g, x, Math.min(x1, x + 64.5), y, style === 'campus' ? 1 : dohaTone(x));
}
function dohaDry(c) { const r = city().rows; return c < 0 || c >= r[13].length || r[13][c] === '1'; }
function dohaCap(g, x0, x1, y, q) { // the bright lip that says "stand here"
  box(g, lin(g, 0, y, 0, y + 15, dohaMix('#fff4d8', '#fbf0ff', q), dohaMix('#f3c890', '#c3a8dc', q)), x0, y, x1 - x0, 14); box(g, dohaMix('#a05a5e', '#43306f', q), x0, y + 13, x1 - x0, 2.5);
}
function dohaEnds(g, x0, x1, y, h, left = true, right = true) { for (const [a, b, on] of [[x0, x0 + 26, left], [x1, x1 - 26, right]]) if (on) { g.fillStyle = lin(g, a, 0, b, 0, 'rgba(50,16,60,.5)', 'rgba(50,16,60,0)'); g.fillRect(Math.min(a, b), y + 12, 26, h); } }
function dohaArch(g, x, y, w, h) { g.beginPath(); g.moveTo(x - w / 2, y); g.lineTo(x - w / 2, y - h * 0.6); g.quadraticCurveTo(x - w * 0.46, y - h * 0.88, x, y - h); g.quadraticCurveTo(x + w * 0.46, y - h * 0.88, x + w / 2, y - h * 0.6); g.lineTo(x + w / 2, y); g.closePath(); }
function dohaLattice(g, x, y, w, h, frame, light, on = true) { // wooden mashrabiya window
  box(g, frame, x - 4, y - 4, w + 8, h + 8, 4); box(g, on ? lin(g, 0, y, 0, y + h, light, dohaMix(light, '#c8562e', 0.5)) : dohaMix(frame, '#000000', 0.35), x, y, w, h, 2);
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.strokeStyle = frame; g.lineWidth = 2.2;
  for (let i = -h; i < w; i += 11) { g.beginPath(); g.moveTo(x + i, y); g.lineTo(x + i + h, y + h); g.moveTo(x + i, y + h); g.lineTo(x + i + h, y); g.stroke(); }
  g.restore();
}
function dohaPlaster(g, x0, x1, y, y1, r, q) { // hand-finished mud plaster
  const M = (a, b) => dohaMix(a, b, q);
  box(g, lin(g, 0, y, 0, y1, M('#f0bd8c', '#b592ac'), M('#cb8570', '#7d5d9a'), M('#8a4a62', '#46346f')), x0, y, x1 - x0, y1 - y);
  for (let i = 0; i < (x1 - x0) * (y1 - y) / 2600; i++) { const x = x0 + r() * (x1 - x0), yy = y + r() * (y1 - y), l = 18 + r() * 46, up = r() > 0.5; if (inView(g, x - l, l * 2)) { g.globalAlpha = 0.09; disc(g, up ? '#fff0cf' : M('#5b2a50', '#1f1748'), x, yy, l, 5 + l * 0.12, -0.12); } }
  g.globalAlpha = 1;
}
function dohaBeams(g, x0, x1, y, q) { // mangrove poles poking out under the roof line
  for (let x = x0 + 18; x < x1 - 8; x += 34) if (inView(g, x - 8, 20)) { box(g, 'rgba(40,14,50,.35)', x - 4, y + 4, 12, 16, 4); disc(g, dohaMix('#6b3a34', '#33264f', q), x, y + 4, 6.4); disc(g, dohaMix('#c98a5c', '#8a6c98', q), x - 1, y + 3, 4.2); }
}
function dohaOriel(g, x, y, frame, light, q) { // carved wooden balcony, 104 wide
  for (const m of [-1, 1]) poly(g, frame, x + m * 50, y + 74, x + m * 50, y + 92, x + m * 30, y + 74);
  box(g, 'rgba(30,10,46,.35)', x - 48, y + 76, 96, 9); box(g, dohaMix('#8a4a3a', '#4a3566', q), x - 52, y - 2, 104, 78, 4); box(g, dohaMix('#b8694a', '#6a5088', q), x - 58, y - 10, 116, 10, 3); box(g, dohaMix('#b8694a', '#6a5088', q), x - 56, y + 70, 112, 8, 3);
  for (let i = -1; i <= 1; i++) dohaLattice(g, x + i * 33 - 11, y + 10, 22, 34, frame, light); for (let i = 0; i < 6; i++) box(g, frame, x - 46 + i * 16, y + 53, 11, 13, 2);
}
function dohaRosette(g, x, y, s, q) { // carved gypsum
  const pale = dohaMix('#ffe2b4', '#cdb4e0', q), deep = dohaMix('#a3596a', '#5a4488', q);
  box(g, deep, x - s, y - s, s * 2, s * 2, 5); starTile(g, x, y, s * 0.82, pale, deep); starTile(g, x, y, s * 0.4, deep, pale); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) disc(g, pale, x + a * s * 0.78, y + b * s * 0.78, s * 0.1);
}
function dohaHouse(g, x0, x1, y, r, q) { // a souq house whose roof you run along
  const B = GROUND_Y, frame = dohaMix('#5a2f3a', '#2c1f48', q), pale = dohaMix('#ffe2b4', '#cdb4e0', q), light = '#ffd98a', w = x1 - x0, tall = B - y > 220;
  dohaPlaster(g, x0, x1, y, B, r, q); dohaBeams(g, x0, x1, y + 30, q);
  for (let yy = y + 66, row = 0; tall && yy < B - 200; yy += 122, row++) {
    const n = Math.floor(w / 146);
    for (let i = 0; i < n; i++) { const x = x0 + (i + 0.5) * w / n, kind = (i + row * 2) % 3; if (!inView(g, x - 60, 120)) continue; if (kind === 0) dohaOriel(g, x, yy, frame, light, q); else if (kind === 1) { for (const m of [-1, 1]) { dohaArch(g, x + m * 22, yy + 72, 34, 74); g.fillStyle = pale; g.fill(); dohaArch(g, x + m * 22, yy + 72, 26, 66); g.fillStyle = m > 0 || row ? lin(g, 0, yy, 0, yy + 72, light, '#e88a4a') : frame; g.fill(); line(g, frame, 2.4, x + m * 22, yy + 8, x + m * 22, yy + 72); line(g, frame, 2.4, x + m * 22 - 12, yy + 40, x + m * 22 + 12, yy + 40); } } else dohaRosette(g, x, yy + 36, 30, q); }
    box(g, alphaHex(pale, 0.55), x0, yy + 102, w, 3); box(g, 'rgba(40,14,50,.2)', x0, yy + 105, w, 3);
  }
  const n = Math.max(2, Math.floor(w / 122)); // doors and shop fronts along the street
  for (let i = 0; i < n && B - y > 120; i++) {
    const x = x0 + (i + 0.5) * w / n, top = Math.min(96, B - y - 50); if (!inView(g, x - 60, 120)) continue;
    dohaArch(g, x, B, 74, top); g.fillStyle = pale; g.fill(); dohaArch(g, x, B, 60, top - 9); g.fillStyle = i % 2 ? lin(g, 0, B - 86, 0, B, '#8a4f3a', '#4a2836') : lin(g, 0, B - 86, 0, B, '#ffe09a', '#e88a4a', '#8a3a3a'); g.fill();
    if (i % 2) { line(g, '#3a1f2c', 2.4, x, B, x, B - top + 11); for (let k = 0; k < 4 && k * 14 < top - 34; k++) for (const m of [-1, 1]) disc(g, '#e0a860', x + m * 14, B - 14 - k * 14, 2.6); } else for (let k = 0; k < 4; k++) box(g, ['#c4622e', '#2c8f94', '#a03058', '#e0b050'][k], x - 25 + k * 13, B - 26 - (k * 11 % 17), 10, 26 + (k * 11 % 17), 5);
    if (tall && i < n - 1) dohaLantern(g, x + w / n / 2, B - 104, 1, DOHA_GLASS[i % 4], true);
  }
  dohaCap(g, x0, x1, y, q); dohaEnds(g, x0, x1, y, B - y);
}
function dohaBarjeel(g, x0, x1, y, r, q) { // the wind tower's mouth: warm air climbs out of the top
  const B = GROUND_Y, w = x1 - x0, dark = dohaMix('#43203f', '#1b1440', q), pole = dohaMix('#8a5238', '#5a4470', q);
  for (const m of [0, 1]) for (let i = 0; i < 2; i++) box(g, pole, m ? x1 - 4 : x0 - 16, y + 70 + i * 60, 20, 8, 4);
  dohaPlaster(g, x0, x1, y, B, r, q);
  const h = Math.min(150, B - y - 30);
  for (let i = 0; i < 4; i++) { const x = x0 + 30 + i * (w - 60) / 3; dohaArch(g, x, y + 34 + h, 34, h); g.fillStyle = lin(g, 0, y + 30, 0, y + 34 + h, dohaMix('#7a3a5c', '#5a4aa0', q), dark); g.fill(); g.strokeStyle = dohaMix('#ffdcae', '#c9aee0', q); g.lineWidth = 2.5; g.stroke(); for (let k = 0; k < 3; k++) line(g, dohaMix('#e0a27c', '#9a80b8', q), 3, x - 15, y + 34 + h * (0.42 + k * 0.2), x + 15, y + 34 + h * (0.34 + k * 0.2)); }
  dohaCap(g, x0, x1, y, q);
  box(g, dark, x0 + 34, y + 3, w - 68, 7, 3.5); for (let x = x0 + 48; x < x1 - 40; x += 16) box(g, dohaMix('#ffe9c4', '#e8d8ff', q), x, y + 3, 4, 7);
  for (const x of [x0, x1 - 18]) poly(g, dohaMix('#fff4d8', '#fbf0ff', q), x, y + 2, x + 3, y - 13, x + 9, y - 19, x + 15, y - 13, x + 18, y + 2); // corner horns
  dohaEnds(g, x0, x1, y, B - y);
}
function dohaPane(g, x, y, s, low, u, dark) { // one deep square opening, and whoever is behind it
  box(g, low, x - 5, y - 5, s + 10, s + 10); box(g, dark ? dohaMix(low, '#120c38', 0.5) : lin(g, 0, y, 0, y + s, '#fff0b8', '#ffbf62'), x, y, s, s);
  const ink = '#5a2c4e', k = s / 46;
  if (!dark) {
    g.save(); g.translate(x, y); g.scale(k, k);
    if (u < 0.3) { disc(g, ink, 17, 24, 6.5); g.fillStyle = ink; g.beginPath(); g.arc(17, 46, 13, Math.PI, 0); g.fill(); box(g, '#8fd0ff', 28, 30, 12, 9, 1.5); box(g, ink, 25, 40, 18, 3); }
    else if (u < 0.55) for (let i = 0; i < 6; i++) box(g, ['#c41230', '#2c7f88', '#7a4aa8', '#c4702e'][i % 4], 5 + i * 6.4, 32 - (i * 7 % 9), 5, 14 + (i * 7 % 9));
    else if (u < 0.75) { line(g, ink, 2, 23, 0, 23, 12); disc(g, '#3f7a52', 23, 20, 10, 8); }
    g.restore();
  }
  g.fillStyle = 'rgba(20,8,50,.42)'; g.beginPath(); g.moveTo(x, y + s); g.lineTo(x, y); g.lineTo(x + s, y); g.lineTo(x + s - 8, y + 9); g.lineTo(x + 9, y + 9); g.lineTo(x + 9, y + s); g.fill();
}
function dohaCube(g, x0, x1, y, r, color) { // CMU-Q: bold flat colour, deep square openings
  const B = GROUND_Y, w = x1 - x0, hi = dohaMix(color, '#ffd9b0', 0.3), low = dohaMix(color, '#1c1448', 0.52);
  box(g, lin(g, x0, y, x0 + w * 0.5, B, hi, color, low), x0, y, w, B - y);
  g.save(); g.beginPath(); g.rect(x0, y, w, B - y); g.clip(); glow(g, x0 + w / 2, B + 30, 220, '#ffcf8a', 0.5);
  for (let x = x0 + 96; x < x1; x += 96) box(g, 'rgba(30,8,50,.09)', x, y, 2, B - y); for (let yy = y + 96; yy < B; yy += 96) box(g, 'rgba(30,8,50,.09)', x0, yy, w, 2); g.restore();
  if (w > 5 * T) { // the main wing: one great window, a stair of small ones and a way through
    const gx = x0 + 44, gy = y + 60, G = 176;
    box(g, low, gx - 8, gy - 8, G + 16, G + 16); box(g, lin(g, 0, gy, 0, gy + G, '#fff3c4', '#ffcf7a', '#f0955c'), gx, gy, G, G);
    for (let i = 0; i < 6; i++) box(g, 'rgba(120,50,90,.42)', gx + 14 + i * 26, gy + G - 16 - i * 21, 28, 16 + i * 21); // steps where everyone sits
    for (const [px, py, cap] of [[30, 34, 0], [57, 55, 1], [108, 97, 0], [135, 118, 2]]) { const a = gx + px, b = gy + G - py; g.fillStyle = '#5a2c4e'; g.beginPath(); g.arc(a, b, 11, Math.PI, 0); g.fill(); disc(g, '#5a2c4e', a, b - 16, 6); if (cap === 1) { poly(g, '#2a1c48', a - 11, b - 21, a, b - 26, a + 11, b - 21, a, b - 16); line(g, '#ffd24d', 1.6, a + 10, b - 21, a + 10, b - 14); } if (cap === 2) box(g, '#8fd0ff', a - 7, b - 6, 14, 9, 1.5); }
    box(g, low, gx + G / 2 - 3, gy, 6, G); box(g, low, gx, gy + G / 2 - 3, G, 6); g.fillStyle = 'rgba(20,8,50,.36)'; g.beginPath(); g.moveTo(gx, gy + G); g.lineTo(gx, gy); g.lineTo(gx + G, gy); g.lineTo(gx + G - 12, gy + 14); g.lineTo(gx + 14, gy + 14); g.lineTo(gx + 14, gy + G); g.fill();
    for (let i = 0; i < 3; i++) for (let j = 0; j <= i; j++) dohaPane(g, x0 + 262 + i * 60, y + 62 + (2 - j) * 60, 38, low, r(), (i + j) % 4 === 1);
    for (let i = 0; i < 2; i++) { const dx = x0 + 62 + i * 92; box(g, low, dx - 7, B - 99, 72, 99); box(g, lin(g, 0, B - 92, 0, B, '#ffe6a8', '#e88a5c'), dx, B - 92, 58, 92); box(g, 'rgba(20,8,50,.34)', dx, B - 92, 12, 92); }
    for (let i = 0; i < 4; i++) dohaPane(g, x0 + 268 + i * 44, B - 88, 22, low, 1, i === 2);
  } else {
    const n = Math.floor(w / 96);
    for (let yy = y + 44; yy < B - 40; yy += 92) for (let i = 0; i < n; i++) { const v = r(), u = r(), x = x0 + (i + 0.5) * w / n - 23; if (inView(g, x, 46)) dohaPane(g, x, yy, 46, low, u, v < 0.22); }
  }
  dohaCap(g, x0, x1, y, 1); box(g, alphaHex(low, 0.5), x0, y + 15, w, 5);
  g.fillStyle = lin(g, x1, 0, x1 - 30, 0, 'rgba(20,8,50,.45)', 'rgba(20,8,50,0)'); g.fillRect(x1 - 30, y + 14, 30, B - y); box(g, 'rgba(255,240,215,.35)', x0, y + 14, 3, B - y - 14);
}
function dohaGround(g, x0, x1, y, r, h) {
  const q = dohaTone((x0 + x1) / 2), c0 = Math.round(x0 / T), c1 = Math.round(x1 / T), left = !dohaDry(c0 - 1), right = !dohaDry(c1), style = x0 < DOHA_SOUQ - 80 ? 'quay' : x0 < DOHA_CAMPUS - 80 ? 'souq' : 'campus';
  if (y < GROUND_Y && style !== 'quay') { // buildings stand on the street
    dohaPaving(g, x0, x1, GROUND_Y, H - GROUND_Y + 40, r, style);
    if (style === 'campus') dohaCube(g, x0, x1, y, r, DOHA_WALLS[c0] || '#b8306c'); else if (x1 - x0 === 3 * T) dohaBarjeel(g, x0, x1, y, r, q); else dohaHouse(g, x0, x1, y, r, q);
    return;
  }
  // the long street changes from market to campus where the walls change
  const parts = style === 'souq' && x1 > DOHA_CAMPUS ? [[x0, DOHA_CAMPUS, 'souq'], [DOHA_CAMPUS, x1, 'campus']] : [[x0, x1, style]];
  const high = y < GROUND_Y, a0 = left || high ? x0 : x0 - 30, a1 = right || high ? x1 : x1 + 30; // corners are round only beside water
  g.save(); g.beginPath(); g.rect(x0, y - 30, x1 - x0, h + 60); g.clip(); roundPath(g, a0, y, a1 - a0, h, 12); g.clip();
  for (const [a, b, s] of parts) dohaPaving(g, a, b, y, h, r, s);
  dohaEnds(g, x0, x1, y, h, left || high, right || high); g.restore();
  if (style === 'quay') {
    for (let x = x0 + 30; x < x1 - 60; x += 150 + r() * 220) { const o = inView(g, x, 90); if (!o) continue; g.fillStyle = '#ffe2ae'; g.beginPath(); g.moveTo(x, y + 2); g.quadraticCurveTo(x + 34, y - 9, x + 84, y + 2); g.fill(); for (let i = 0; i < 5; i++) line(g, i % 2 ? '#8f8a4e' : '#c0a85e', 2.2, x + 36, y - 2, x + 24 + i * 6, y - 15 - (i % 3) * 5); }
    if (y === GROUND_Y) for (const [x, on] of [[x0 + 4, x0 > 0], [x1 - 16, true]]) if (on && inView(g, x, 20)) { box(g, lin(g, x, 0, x + 12, 0, '#8a5238', '#4a2438'), x, y + 16, 12, 130, 4); for (let i = 0; i < 3; i++) box(g, '#e8c08a', x - 1, y + 26 + i * 22, 14, 4, 2); disc(g, '#241628', x + 6, y + 100, 15, 17); disc(g, '#5a3a4c', x + 6, y + 100, 7, 8); } // fender posts
  }
}
function dohaPlatform(g, x0, x1, y, r) {
  const w = x1 - x0, act = x0 < DOHA_SOUQ ? 1 : x0 < DOHA_CAMPUS ? 2 : 3;
  if (act === 1) { // divers' lookout on tall poles
    for (const x of [x0 + 16, x1 - 16]) { line(g, lin(g, 0, y, 0, H, '#8a5040', '#4a2442'), 9, x, y + 50, x, H); line(g, 'rgba(255,196,143,.6)', 2, x - 3, y + 56, x - 3, GROUND_Y); }
    line(g, '#6b3a44', 4, x0 + 16, y + 120, x1 - 16, y + 64); line(g, '#6b3a44', 4, x1 - 16, y + 120, x0 + 16, y + 64);
    g.save(); roundPath(g, x0, y, w, 64, 8); g.clip(); box(g, lin(g, 0, y, 0, y + 64, '#d48f5c', '#7d4146'), x0, y, w, 64);
    for (let x = x0; x < x1; x += 32) { box(g, 'rgba(255,220,170,.2)', x + 2, y + 14, 27, 46, 2); box(g, 'rgba(60,20,50,.5)', x + 30, y + 12, 3, 52); disc(g, '#4a2438', x + 15, y + 22, 2); disc(g, '#4a2438', x + 15, y + 52, 2); }
    g.restore();
    g.strokeStyle = '#ffe6b8'; g.lineWidth = 5; g.beginPath(); for (let x = x0; x < x1 - 4; x += 64) { g.moveTo(x + 2, y + 30); g.quadraticCurveTo(x + 32, y + 56, x + 62, y + 30); } g.stroke(); g.strokeStyle = 'rgba(140,80,60,.6)'; g.lineWidth = 1.6; g.setLineDash([5, 6]); g.stroke(); g.setLineDash([]);
    box(g, lin(g, 0, y, 0, y + 13, '#fff8e2', '#ffd9a0'), x0 - 3, y, w + 6, 12, 5);
  } else if (act === 2) {
    g.save(); roundPath(g, x0, y, w, 64, 9); g.clip(); box(g, lin(g, 0, y, 0, y + 64, '#c9a0a4', '#6a4c86'), x0, y, w, 64);
    for (let x = x0; x < x1; x += 64) if (inView(g, x, 64)) dohaLattice(g, x + 10, y + 22, 44, 30, '#3c2856', '#ffe09a');
    box(g, 'rgba(40,14,60,.4)', x0, y + 59, w, 5); g.restore(); dohaCap(g, x0, x1, y, dohaTone(x0));
  } else {
    for (const x of [x0 + 26, x1 - 26]) { box(g, lin(g, x - 7, 0, x + 7, 0, '#cfc2ee', '#6a5ca8', '#3a3078'), x - 7, y + 40, 14, GROUND_Y - y - 40); }
    box(g, '#5a2f78', x0, y, w, 64, 6); box(g, lin(g, x0, y, x1, y + 64, '#a878dc', '#7a48b0', '#4a2f86'), x0, y, w, 62, 6);
    for (let x = x0; x < x1; x += 64) { box(g, '#2a1a5a', x + 17, y + 23, 30, 30); box(g, lin(g, 0, y + 25, 0, y + 52, '#fff0b8', '#ffbf62'), x + 20, y + 26, 27, 27); }
    dohaCap(g, x0, x1, y, 1);
  }
}

// --- Backdrops standing behind the path ------------------------------------
function dohaVeil(g, x0, x1, y0, y1, color, a) { g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = alphaHex(color, a); g.fillRect(x0, y0, x1 - x0, y1 - y0); g.restore(); }
function dohaShop(g, x, y, kind, q) { // one stall, 150 wide
  const frame = dohaMix('#5a2f3a', '#2c1f48', q), stripe = [['#b23048', '#ffe9c8'], ['#1f7f86', '#ffe9c8'], ['#d08a2e', '#fff1d8'], ['#6a4aa0', '#ffe3d0']][kind % 4];
  box(g, frame, x + 4, y - 138, 142, 138, 4); box(g, lin(g, 0, y - 128, 0, y, '#ffd58a', '#e08a48', '#7a3440'), x + 12, y - 128, 126, 128);
  for (let j = 0; j < 2; j++) { box(g, frame, x + 12, y - 88 + j * 34, 126, 4); }
  if (kind % 4 === 0) { // spices
    for (let i = 0; i < 6; i++) { box(g, ['#a03a2a', '#3f7a52', '#c98a2e'][i % 3], x + 18 + i * 20, y - 106 + (i % 2) * 34, 14, 18, 4); }
    for (let i = 0; i < 4; i++) { const cx = x + 26 + i * 33; poly(g, ['#e0702a', '#e8b530', '#a8323a', '#7a9a3a'][i], cx - 16, y - 20, cx, y - 44, cx + 16, y - 20); g.fillStyle = dohaMix('#d9b08c', '#9a80a0', q); g.beginPath(); g.moveTo(cx - 17, y - 21); g.lineTo(cx + 17, y - 21); g.quadraticCurveTo(cx + 21, y - 6, cx + 15, y); g.lineTo(cx - 15, y); g.quadraticCurveTo(cx - 21, y - 6, cx - 17, y - 21); g.fill(); }
  } else if (kind % 4 === 1) { // dallah coffee pots
    for (let i = 0; i < 6; i++) { const cx = x + 26 + (i % 3) * 48, cy = y - 54 - Math.floor(i / 3) * 34 + (i > 2 ? 0 : 54); g.fillStyle = i % 2 ? '#e8b04a' : '#d98a3a'; g.beginPath(); g.moveTo(cx - 11, cy); g.quadraticCurveTo(cx - 13, cy - 12, cx - 4, cy - 18); g.lineTo(cx - 6, cy - 25); g.lineTo(cx, cy - 33); g.lineTo(cx + 5, cy - 25); g.lineTo(cx + 4, cy - 18); g.quadraticCurveTo(cx + 13, cy - 12, cx + 11, cy); g.fill(); poly(g, '#e8b04a', cx + 4, cy - 17, cx + 20, cy - 26, cx + 8, cy - 10); g.strokeStyle = '#e8b04a'; g.lineWidth = 2.6; g.beginPath(); g.arc(cx - 11, cy - 14, 6, 0.5 * Math.PI, 1.5 * Math.PI); g.stroke(); }
  } else if (kind % 4 === 2) { // woven cloth
    for (let i = 0; i < 5; i++) { const cx = x + 18 + i * 24, c = ['#a8264a', '#e0b050', '#2c6f8a', '#f0dcc0', '#7a3a7a'][i]; box(g, c, cx, y - 122, 19, 96 - (i % 2) * 14, 2); for (let k = 0; k < 4; k++) box(g, i % 2 ? '#8a2040' : '#ffe6b8', cx, y - 112 + k * 20, 19, 4); }
  } else for (let i = 0; i < 5; i++) dohaLantern(g, x + 28 + i * 24, y - 118 + (i % 2) * 26, 0.95, ['#ffb03a', '#3fc0b8', '#e8486a', '#8a6af0', '#ffb03a'][i], true);
  for (let i = 0; i < 6; i++) { g.fillStyle = lin(g, 0, y - 158, 0, y - 112, dohaMix(stripe[i % 2], '#3a2868', q * 0.35), dohaMix(stripe[i % 2], '#2a1a4a', 0.35)); g.beginPath(); g.moveTo(x + 6 + i * 23, y - 158); g.lineTo(x + 29 + i * 23, y - 158); g.lineTo(x + 30 + i * 25 - 1, y - 122); g.quadraticCurveTo(x + 17 + i * 25, y - 108, x + 4 + i * 25, y - 122); g.fill(); }
}
function dohaStreetWall(g, x0, x1, top, q, seed) { // shops with rooms above
  const r = seeded(seed), M = (a, b) => dohaMix(a, b, q), frame = M('#5a2f3a', '#2c1f48');
  for (let x = x0, i = 0; x < x1; i++) {
    const w = Math.min(x1 - x, 160 + Math.floor(r() * 3) * 40), t = top + r() * 80, sd = r(), kind = Math.floor(r() * 4), tower = r() > 0.55;
    if (inView(g, x, w)) {
      const rr = seeded(Math.floor(sd * 9999) + 1);
      if (tower && w > 150) { box(g, lin(g, x + w - 84, 0, x + w - 22, 0, M('#d99a78', '#8a6ca4'), M('#7a4560', '#43316f')), x + w - 84, t - 86, 62, 90); for (let k = 0; k < 3; k++) box(g, frame, x + w - 77 + k * 18, t - 74, 11, 56, 5); box(g, M('#ffe0b0', '#cdb4e0'), x + w - 86, t - 88, 66, 5, 2); }
      dohaPlaster(g, x, x + w, t, GROUND_Y, rr, q); dohaBeams(g, x, x + w, t + 24, q); box(g, M('#ffe0b0', '#cdb4e0'), x, t, w, 5);
      for (let k = 0; k < Math.floor(w / 62); k++) dohaLattice(g, x + (k + 0.5) * w / Math.floor(w / 62) - 15, t + 44, 30, 40, frame, '#ffd98a', rr() > 0.35);
      if (w >= 150) dohaShop(g, x + (w - 150) / 2, GROUND_Y, kind, q);
      box(g, 'rgba(30,10,50,.35)', x + w - 4, t, 4, GROUND_Y - t);
    }
    x += w;
  }
}
function dohaBollard(g, x, y) { box(g, '#2a1a30', x - 15, y - 6, 30, 7, 3); box(g, lin(g, x - 9, 0, x + 9, 0, '#8a6a78', '#3a2238', '#241428'), x - 9, y - 27, 18, 24, 5); disc(g, '#4a2c42', x, y - 28, 14, 6); disc(g, '#b58a8a', x - 3, y - 30, 8, 2.4); g.strokeStyle = '#e8c08a'; g.lineWidth = 4; g.beginPath(); g.ellipse(x, y - 14, 12, 4, 0, 0, Math.PI); g.stroke(); }
function dohaTrap(g, x, y, s) { // gargoor, the woven fish trap
  g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha = 0.35; g.fillStyle = '#5a2a44'; g.beginPath(); g.arc(0, 0, 38, Math.PI, 0); g.fill(); g.globalAlpha = 1; g.strokeStyle = '#8a5058'; g.lineWidth = 2;
  for (let i = -3; i <= 3; i++) { g.beginPath(); g.ellipse(0, 0, Math.abs(i) * 12 + 2, 38, 0, Math.PI, TAU); g.stroke(); } for (let i = 1; i < 5; i++) { const b = Math.sqrt(1 - (i / 5) ** 2) * 38; line(g, '#8a5058', 1.6, -b, -i * 7.6, b, -i * 7.6); }
  line(g, '#d99a78', 2.4, -38, 0, 38, 0); g.restore();
}
function dohaLamp(g, x, y, h, q) { // slim quay lamp; its light is live
  const c = dohaMix('#5a2f4e', '#2c2260', q); box(g, c, x - 9, y - 10, 18, 10, 3); line(g, c, 5, x, y, x, y - h); g.strokeStyle = c; g.lineWidth = 3.4; g.beginPath(); g.moveTo(x - 20, y - h + 12); g.quadraticCurveTo(x - 18, y - h - 8, x, y - h - 4); g.quadraticCurveTo(x + 18, y - h - 8, x + 20, y - h + 12); g.stroke();
  for (const m of [-1, 1]) dohaLantern(g, x + m * 20, y - h + 14, 0.8, '#ffc45e', false); poly(g, c, x - 5, y - h - 4, x, y - h - 18, x + 5, y - h - 4);
}
function dohaPerch(g, x, y, bird) { // the wakir, a falcon's perch
  line(g, '#6b3a34', 5, x, y, x, y - 34); disc(g, '#3a1f34', x, y - 1, 12, 4); poly(g, '#1f7f86', x - 14, y - 46, x + 14, y - 46, x + 5, y - 31, x - 5, y - 31); box(g, '#f0c878', x - 15, y - 49, 30, 5, 2);
  if (bird) dohaFalconSit(g, x, y - 49, 1.25);
}
function dohaFalconSit(g, x, y, s) { // hooded and patient
  g.save(); g.translate(x, y); g.scale(s, s);
  poly(g, '#4f3d4c', -7, -4, -17, 15, -8, 15, -2, 2); for (const m of [-1, 3]) line(g, '#e8b04a', 3, m, 0, m, 4);
  g.fillStyle = lin(g, -11, 0, 12, 0, '#d8c4b0', '#fff1dc'); g.beginPath(); g.moveTo(-6, 1); g.quadraticCurveTo(-12, -22, -2, -31); g.lineTo(6, -31); g.quadraticCurveTo(14, -15, 6, 1); g.fill();
  for (let i = 0; i < 9; i++) line(g, '#8a6458', 1.5, 2 + (i % 3) * 3, -21 + Math.floor(i / 3) * 6, 4 + (i % 3) * 3, -20 + Math.floor(i / 3) * 6);
  g.fillStyle = lin(g, -14, -28, 0, 0, '#8d7482', '#5a4656'); g.beginPath(); g.moveTo(-1, -29); g.quadraticCurveTo(-15, -20, -13, 4); g.lineTo(-11, 10); g.quadraticCurveTo(-1, -4, 1, -24); g.fill();
  disc(g, '#b02442', 3, -34, 8.4, 7.6); poly(g, '#f0b84a', 10, -35.5, 17, -31, 10, -29.5); poly(g, '#5a4656', 14.5, -32.5, 17, -30.5, 14.5, -30); line(g, '#ffc64a', 2, -4, -30, 9, -31); line(g, '#ffc64a', 2.4, 1, -41, -2, -47); disc(g, '#ffc64a', -2, -48, 2.4);
  g.restore();
}
function dohaDecor(g, width) {
  const M = (a, b, x) => dohaMix(a, b, dohaTone(x));
  // --- the Corniche
  if (inView(g, 0, DOHA_SOUQ)) {
    for (const c of [3.2, 16.4, 43.2]) dohaLamp(g, c * T, GROUND_Y, 176, 0);
    for (const c of [23.35, 28.6, 33.4, 41.6, 44.5]) dohaBollard(g, c * T, GROUND_Y);
    if (inView(g, 500, 160)) { const x = 548; box(g, '#6b3a48', x - 44, 802, 88, 7, 3); box(g, '#8a4e52', x - 44, 778, 88, 6, 3); box(g, '#8a4e52', x - 44, 790, 88, 5, 3); for (const m of [-34, 34]) box(g, '#4a2640', x + m - 3, 780, 6, 52, 2); } // bench
    for (const [x, s] of [[956, 0.9], [1004, 0.7], [2716, 0.95], [2690, 0.6]]) dohaTrap(g, x, GROUND_Y, s);
    if (inView(g, 2460, 260)) { // davit lowering the diver's stage
      const x = 41.35 * T; line(g, '#5a2f4e', 11, x, GROUND_Y, x, 560); line(g, '#c98a6c', 2.6, x - 3, GROUND_Y, x - 3, 566); line(g, '#5a2f4e', 9, x + 14, 552, 39.7 * T - 8, 562); line(g, '#5a2f4e', 5, x, 650, x - 70, 560); disc(g, '#e8b04a', 39.7 * T, 566, 8); disc(g, '#5a2f4e', 39.7 * T, 566, 3.4);
    }
  }
  // --- arriving at the souq
  if (inView(g, 54 * T, 9 * T)) {
    const x0 = 55.3 * T, x1 = 63 * T, q = dohaTone(x0), r = seeded(71), frame = dohaMix('#5a2f3a', '#2c1f48', q);
    dohaPlaster(g, x0, x1, 540, GROUND_Y, r, q); dohaBeams(g, x0, x1, 566, q); box(g, dohaMix('#ffe6bd', '#cdb4e0', q), x0 - 4, 536, x1 - x0 + 4, 7, 3);
    for (let x = x0; x < x1 - 36; x += 40) poly(g, dohaMix('#f0bd8c', '#b592ac', q), x + 4, 538, x + 9, 522, x + 25, 522, x + 30, 538);
    const cx = 59.4 * T; dohaArch(g, cx, GROUND_Y, 196, 226); g.fillStyle = frame; g.fill(); dohaArch(g, cx, GROUND_Y, 172, 212); g.fillStyle = lin(g, 0, 620, 0, GROUND_Y, '#7a4a78', '#c8785c', '#ffcf86'); g.fill();
    g.save(); g.clip(); for (let i = 0; i < 3; i++) { dohaArch(g, cx, GROUND_Y, 118 - i * 34, 158 - i * 40); g.strokeStyle = alphaHex('#5a2f4a', 0.5); g.lineWidth = 7 - i * 2; g.stroke(); } for (const [a, b, c] of [[-46, 668, '#3fc0b8'], [0, 652, '#ffb03a'], [46, 668, '#e8486a']]) dohaLantern(g, cx + a, b, 0.9, c, true); g.restore();
    for (const x of [56.1, 62.4]) dohaLattice(g, x * T - 18, 590, 36, 50, frame, '#ffd98a');
    box(g, frame, cx - 176, 550, 352, 44, 8); box(g, '#1f6f78', cx - 172, 554, 344, 36, 6); g.fillStyle = '#ffeccb'; g.font = '25px ' + FD; g.textAlign = 'left'; g.fillText('SOUQ WAQIF', cx - 156, 581, 176); g.font = 'bold 25px "Geeza Pro", "Noto Naskh Arabic", "Segoe UI", "DejaVu Sans", sans-serif'; g.textAlign = 'right'; g.fillText('سوق واقف', cx + 156, 581, 124); g.textAlign = 'left';
    dohaVeil(g, x0 - 10, x1, 500, GROUND_Y, '#5a2a5c', 0.16);
    for (const [c, bird] of [[61.45, false], [62.35, true]]) dohaPerch(g, c * T, GROUND_Y, bird);
  }
  // --- the street between the wind towers, seen far below the falcon's road
  if (inView(g, 79 * T, 28 * T)) {
    dohaStreetWall(g, 79 * T, 94 * T, 530, dohaTone(80 * T), 43); dohaVeil(g, 79 * T, 94 * T, 380, GROUND_Y, '#3a2470', 0.3);
    dohaStreetWall(g, 103 * T, 107 * T, 520, 1, 47); dohaVeil(g, 103 * T, 107 * T, 380, GROUND_Y, '#3a2470', 0.3);
    for (const [a, b, y0, y1, n] of DOHA_STRINGS) { g.strokeStyle = '#2a1a48'; g.lineWidth = 2.4; g.beginPath(); for (let i = 0; i <= 20; i++) { const p = dohaHang(a, b, y0, y1, i / 20); i ? g.lineTo(...p) : g.moveTo(...p); } g.stroke(); for (let i = 1; i < n; i++) { const p = dohaHang(a, b, y0, y1, i / n); dohaLantern(g, p[0], p[1] + 7, 0.92, DOHA_GLASS[i % 4], false); } }
    // inside the covered souq
    const [x0, x1] = DOHA_HALL, y0 = 448, B = GROUND_Y;
    if (inView(g, x0, x1 - x0)) {
      box(g, lin(g, 0, y0, 0, B, '#3a1f4e', '#6d3350', '#a85a48'), x0, y0, x1 - x0, B - y0);
      for (let i = 0; i < 4; i++) { const x = x0 + 72 + i * 144; dohaArch(g, x, B, 124, 300); g.fillStyle = lin(g, 0, 540, 0, B, '#4a2450', '#a0503c', '#f0a050'); g.fill(); g.strokeStyle = '#e0a06a'; g.lineWidth = 4; g.stroke(); dohaArch(g, x, B, 78, 214); g.fillStyle = lin(g, 0, 620, 0, B, '#6a2f4c', '#e89048'); g.fill(); }
      for (let i = 0; i < 5; i++) { const x = x0 + 8 + i * 140; box(g, lin(g, x - 10, 0, x + 10, 0, '#a86a5c', '#5a2c48'), x - 9, y0, 18, B - y0); box(g, '#e0a06a', x - 14, 560, 28, 8, 3); }
      for (const [i, x] of [x0 + 72, x0 + 216, x0 + 360, x0 + 504].entries()) { line(g, '#2a1230', 2.4, x, y0, x, 520 + (i % 2) * 26); dohaLantern(g, x, 520 + (i % 2) * 26, 1.7, DOHA_GLASS[i], true); }
      for (let i = 0; i < 5; i++) { box(g, ['#8f2340', '#2c5f7a', '#c4862e', '#6a2f6a', '#2c7f6a'][i], 100.2 * T, B - 15 - i * 14, 118 - i * 4, 14, 6); box(g, 'rgba(255,230,180,.55)', 100.2 * T + 10, B - 10 - i * 14, 92 - i * 4, 2.4); } // carpets, one cat
      for (let i = 0; i < 4; i++) { const x = 95.6 * T + i * 38; poly(g, ['#e0702a', '#e8b530', '#a8323a', '#7a9a3a'][i], x - 17, B - 22, x, B - 48, x + 17, B - 22); g.fillStyle = '#d9b08c'; g.beginPath(); g.moveTo(x - 18, B - 23); g.lineTo(x + 18, B - 23); g.quadraticCurveTo(x + 22, B - 8, x + 16, B); g.lineTo(x - 16, B); g.quadraticCurveTo(x - 22, B - 8, x - 18, B - 23); g.fill(); }
      dohaVeil(g, x0, x1, y0, B, '#2a1040', 0.2);
    }
  }
  // --- Education City
  if (inView(g, DOHA_CAMPUS, 25 * T)) {
    const wall = (x, w, h, color, holes) => { if (!inView(g, x, w)) return; const c = dohaMix(color, '#2a2468', 0.24); box(g, lin(g, x, 0, x + w, 0, dohaMix(c, '#ffc9a0', 0.16), c), x, GROUND_Y - h, w, h); box(g, '#e9dcff', x, GROUND_Y - h, w, 3); for (const [hx, hy, s] of holes) { box(g, dohaMix(c, '#120c38', 0.6), x + hx - 3, GROUND_Y - hy - 3, s + 6, s + 6); box(g, lin(g, 0, GROUND_Y - hy, 0, GROUND_Y - hy + s, '#ffe6a8', '#f0a860'), x + hx + 6, GROUND_Y - hy + 6, s - 6, s - 6); } };
    wall(112.4 * T, 300, 96, '#e8923a', [[24, 72, 40], [84, 72, 40], [234, 72, 40]]); wall(117.3 * T, 120, 168, '#a83a72', [[34, 140, 52]]);
    wall(128.2 * T, 170, 120, '#4a56b8', [[24, 94, 46], [96, 94, 46]]); wall(131 * T, 330, 178, '#e06a4e', [[36, 150, 54], [120, 150, 54], [204, 150, 54], [36, 74, 54], [204, 74, 54]]); wall(135.4 * T, 104, 128, '#a83a72', [[30, 98, 44]]);
    for (const [x, h, l] of [[116.4, 232, 12], [129.4, 262, -14], [136.6, 214, 10]]) if (inView(g, x * T - 130, 260)) palmTree(g, x * T, GROUND_Y, h, { lean: l, seed: x * 10, trunk: '#241d58', leaf: '#241d58', light: '#8a80d8' });
    for (const c of [119.2, 130.4, 136.4]) dohaLamp(g, c * T, GROUND_Y, 168, 1);
  }
  if (inView(g, 139 * T, width)) dohaCampusFront(g);
}
function dohaCampusFront(g) { // the CMU-Q building, home
  const B = GROUND_Y, x0 = 144 * T, x1 = 161 * T, shade = '#4d3a78', red = 152.55 * T, win = (x, y, s, lit) => { box(g, shade, x - 3, y - 3, s + 6, s + 6); box(g, lit ? lin(g, 0, y, 0, y + s, '#fff0b8', '#ffbf62') : '#3a2c68', x + 5, y + 5, s - 5, s - 5); };
  box(g, lin(g, x0, 0, x1, 0, '#b08aa0', '#94729c', '#6a5490'), x0, 338, x1 - x0, B - 338); box(g, '#7f6596', x0, 338, x1 - x0, 5);
  for (let x = x0; x < x1; x += 128) box(g, 'rgba(60,30,90,.16)', x, 343, 2, B - 343); for (let y = 440; y < B; y += 100) box(g, 'rgba(60,30,90,.16)', x0, y, x1 - x0, 2);
  const r = seeded(83);
  for (let j = 0; j < 2; j++) for (let i = 0; i < 17; i++) { const x = x0 + 24 + i * 64, y = 372 + j * 78, v = r(); if (x > red - 60 && x < red + 214 || x > 148 * T && x < 151.9 * T) continue; win(x, y, 36, v > 0.32); }
  // the violet stair tower
  const vx = 148.4 * T; box(g, lin(g, vx, 0, vx + 218, 0, '#8d5fc8', '#6a44a8', '#46308a'), vx, 262, 218, B - 262); box(g, '#5a3c9c', vx, 262, 218, 4);
  for (let j = 0; j < 7; j++) { const y = 296 + j * 70; box(g, '#33246c', vx + 34, y - 4, 150, 46); box(g, lin(g, 0, y, 0, y + 38, '#fff0b8', '#ffb95e'), vx + 40, y + 2, 142, 38); poly(g, 'rgba(110,60,120,.5)', vx + 40, y + 40, vx + 182, y + 40, ...(j % 2 ? [vx + 182, y + 28, vx + 40, y + 4, vx + 40, y + 16] : [vx + 182, y + 16, vx + 182, y + 4, vx + 40, y + 28])); }
  // the red tower and the way in
  glow(g, red + 106, 300, 330, '#ff6a6a', 0.22); box(g, lin(g, red, 0, red + 212, 0, '#ea3352', '#c41230', '#8d0c28'), red, 206, 212, B - 206); box(g, '#a01030', red, 206, 212, 4);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { box(g, '#640a20', red + 24 + i * 58, 326 + j * 62, 46, 46); box(g, lin(g, 0, 330 + j * 62, 0, 372 + j * 62, '#fff0b8', '#ffbf62'), red + 32 + i * 58, 334 + j * 62, 38, 38); }
  box(g, '#640a20', red + 22, 640, 168, B - 640); box(g, lin(g, 0, 650, 0, B, '#fff0b8', '#ffc878', '#f0955c'), red + 32, 652, 158, B - 652); for (let i = 0; i < 3; i++) box(g, 'rgba(140,50,80,.28)', red + 52 + i * 48, 676, 30, 44); line(g, 'rgba(120,40,70,.5)', 4, red + 111, 730, red + 111, B); line(g, 'rgba(120,40,70,.5)', 4, red + 34, 728, red + 190, 728);
  box(g, '#f2e2ea', red + 6, 584, 200, 40, 6); g.fillStyle = '#8d0c28'; g.font = '24px ' + FD; g.textAlign = 'center'; g.fillText('AHLAN! WELCOME', red + 106, 612, 184);
  // an open court beyond, with an arcade of squares
  for (let i = 0; i < 4; i++) { const x = red + 236 + i * 92; box(g, shade, x, 560, 76, B - 560); box(g, lin(g, 0, 560, 0, B, '#6a54a8', '#a8708c', '#f0a878'), x + 9, 571, 67, B - 571); if (i % 2) { disc(g, '#3a2c68', x + 42, B - 12, 24, 14); leafTree(g, x + 42, B - 14, 1.1, '#33306c', '#4a4c8c', '#7a78c0', 30 + i); } }
  dohaVeil(g, x0, x1, 200, B, '#2a2070', 0.16);
  g.shadowColor = '#ff9a9a'; g.shadowBlur = 22; g.fillStyle = '#fff8ee'; g.font = '62px ' + FD; g.fillText('CMU-Q', red + 106, 290, 188); g.shadowBlur = 0; g.shadowColor = 'transparent'; g.textAlign = 'left';
  if (inView(g, 159.6 * T - 130, 260)) palmTree(g, 159.6 * T, B, 262, { lean: -16, seed: 1597, trunk: '#2a2060', leaf: '#2a2060', light: '#9a8ae0' });
}
// --- Things that move, light up or look back at you ------------------------
const DOHA_GLASS = ['#ffb03a', '#3fc0b8', '#f0587a', '#8f7af4'];
const DOHA_STRINGS = [[79 * T, 86.4 * T, 548, 556, 7], [86.4 * T, 93.9 * T, 556, 540, 7], [103 * T, 107 * T, 540, 600, 5]], DOHA_PARTY = [[130.4 * T, 133.4 * T, 648, 520, 7], [153.2 * T, 160 * T, 392, 366, 15]]; // lantern strings: x0, x1, y0, y1, gaps
const DOHA_LAMPS = [[3.2, 176], [16.4, 176], [43.2, 176], [119.2, 168], [130.4, 168], [136.4, 168]];
function dohaHang(a, b, y0, y1, t) { return [a + (b - a) * t, y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * 46]; }
function dohaLitUp(x, t) { // lamps come on just ahead of Scotty, with a flicker
  const k = (player.x + 430 - x) / 130; return k <= 0 ? 0 : k >= 1 ? 1 : k * (0.55 + 0.45 * Math.sin(t * 0.9 + x));
}
function dohaLitLantern(i) { return sprite('dohaLit' + i, 110, 110, g => { g.translate(0, -10); dohaLantern(g, 0, 0, 1, DOHA_GLASS[i], true); }); }
function dohaCat(g, t) { // asleep on the carpets, one eye on the dog
  const near = Math.abs(player.x - 100.9 * T) < 260 && player.y > 500, x = 100.9 * T, y = GROUND_Y - 73, look = player.x < x ? -1 : 1, br = Math.sin(t * 0.05) * 1.2;
  g.translate(x, y); g.strokeStyle = '#e8a05a'; g.lineWidth = 6; g.beginPath(); g.moveTo(24, -5); g.quadraticCurveTo(44, -6, 44 + Math.sin(t * 0.06) * 5, -24 + Math.sin(t * 0.06) * 6); g.stroke();
  g.fillStyle = lin(g, 0, -28, 0, 0, '#ffc27a', '#d07f3e'); g.beginPath(); g.ellipse(2, -11, 28, 13 + br, 0, 0, TAU); g.fill(); for (let i = 0; i < 4; i++) line(g, '#b8652e', 3, 2 + i * 7, -23, 0 + i * 7, -14);
  const hx = look * 17, hy = -23; disc(g, '#ffbf76', hx, hy, 12, 10.5); poly(g, '#ffbf76', hx - 11, hy - 4, hx - 9, hy - 18, hx - 1, hy - 9); poly(g, '#ffbf76', hx + 11, hy - 4, hx + 9, hy - 18, hx + 1, hy - 9);
  for (const m of [-1, 1]) if (near && t % 150 > 6) { disc(g, '#d8f0a0', hx + m * 4.6 + look, hy - 1, 3.2, 3.4); disc(g, '#2a1a22', hx + m * 4.6 + look * 2, hy - 1, 1.1, 2.8); } else { g.strokeStyle = '#6a3520'; g.lineWidth = 1.7; g.beginPath(); g.arc(hx + m * 4.6 + look, hy - 2, 2.8, 0.1 * Math.PI, 0.9 * Math.PI); g.stroke(); }
  poly(g, '#d8606a', hx + look * 2 - 2, hy + 3, hx + look * 2 + 2, hy + 3, hx + look * 2, hy + 5.5);
  if (!near) label('z', 34 + Math.sin(t * 0.03) * 4, -34 - (t * 0.3 % 22), 17, 'rgba(255,240,215,.8)', { font: FD });
}
// Painted after the terrain, before the characters; each anchor needs ground under it
function dohaLive(c, paint) { return { c, lines: Object.assign([], { paint }) }; }
const dohaLiveList = [
  ...DOHA_LAMPS.map(([c, h]) => dohaLive(c, (g, t) => { const on = dohaLitUp(c * T, t); if (on) for (const m of [-1, 1]) { glow(g, m * 20, -h + 26, 74, '#ffc868', on * 0.75); disc(g, `rgba(255,248,222,${on})`, m * 20, -h + 25, 5, 7); } })),
  ...DOHA_STRINGS.map(([a, b, y0, y1, n]) => { const c = (a + b) / 2 / T, mid = c * T; return dohaLive(c, (g, t) => { g.translate(-mid, -groundRow(Math.floor(c)) * T); for (let i = 1; i < n; i++) { const p = dohaHang(a, b, y0, y1, i / n), on = dohaLitUp(p[0] + (i % 3) * 30, t); if (!on) continue; g.globalAlpha = on; putSprite(g, dohaLitLantern(i % 4), p[0], p[1] + 17, 0.92); } g.globalAlpha = 1; }); }),
  ...DOHA_PARTY.map(([a, b, y0, y1, n]) => dohaLive((a + b) / 2 / T, (g, t) => { // festoon bulbs over the campus courts
    g.translate(-(a + b) / 2, -GROUND_Y); g.strokeStyle = '#1c1648'; g.lineWidth = 2.2; g.beginPath(); for (let i = 0; i <= 16; i++) { const p = dohaHang(a, b, y0, y1, i / 16); i ? g.lineTo(...p) : g.moveTo(...p); } g.stroke();
    for (let i = 1; i < n; i++) { const p = dohaHang(a, b, y0, y1, i / n), on = dohaLitUp(p[0], t); disc(g, '#3a3470', p[0], p[1] + 6, 4.6, 5.6); if (on) { glow(g, p[0], p[1] + 6, 24, '#ffd27a', on * 0.8); disc(g, `rgba(255,246,214,${on})`, p[0], p[1] + 6, 4.2, 5.2); } }
  })),
  dohaLive(101, (g, t) => { g.translate(-101 * T, -GROUND_Y); dohaCat(g, t); }),
];
function dohaFalcon(t) { // waits on the quay, then keeps Scotty company above the rooftops
  if (player.x < 40 * T || player.x > 122 * T) return;
  const up = dohaEase((camera.x - 47.5 * T) / (4.5 * T)), off = dohaEase((camera.x - 100 * T) / (9 * T));
  const px = 61.45 * T, py = GROUND_Y - 49, gx = camera.x + 960 + Math.sin(t * 0.009) * 190 + off * 760, gy = 168 + Math.sin(t * 0.016) * 30 - off * 300, x = px + (gx - px) * up - camera.x, y = py + (gy - py) * up - Math.sin(up * Math.PI) * 60;
  if (up < 0.02) { dohaFalconSit(ctx, x, py, 1.25); return; }
  const flap = dohaClamp((up < 1 ? 1 : 0) + (Math.sin(t * 0.015) - 0.5) * 4), beat = Math.sin(t * 0.34) * flap; // mostly he just glides
  ctx.save(); ctx.translate(x, y); ctx.scale(1.3, 1.3); ctx.rotate(-0.1 + Math.cos(t * 0.016) * -0.1);
  const wing = (sx, tx, ty, base, tip, bars) => { // long, swept back and pointed
    const path = () => { ctx.beginPath(); ctx.moveTo(sx + 13, -3); ctx.quadraticCurveTo(sx + 14, ty * 0.52 - 6, tx + 16, ty * 0.86 - 4); ctx.quadraticCurveTo(tx + 5, ty * 0.98 - 1, tx, ty); ctx.quadraticCurveTo(tx + 6, ty * 0.45 + 4, sx - 13, 3); ctx.closePath(); };
    path(); ctx.fillStyle = lin(ctx, sx, 0, tx, ty, base, base, tip); ctx.fill();
    if (bars) { ctx.save(); path(); ctx.clip(); ctx.globalAlpha = 0.55; for (let i = 1; i < 7; i++) line(ctx, '#6a4c50', 1.6, sx + 14 + (tx - sx) * i / 7, ty * i / 7 - 8, sx - 16 + (tx - sx) * i / 7, ty * i / 7 + 7); ctx.restore(); }
  };
  wing(5, -14 - flap * 6, -44 - 14 * beat, '#5a4656', '#30222e', false);
  poly(ctx, '#7d6470', -20, -3, -47, -6, -48, 4, -20, 4); for (let i = 0; i < 3; i++) line(ctx, '#3f2d3a', 2, -28 - i * 7, -4, -28 - i * 7, 4);
  ctx.fillStyle = lin(ctx, 0, -9, 0, 9, '#6f5866', '#a58c86', '#fff1dc'); ctx.beginPath(); ctx.moveTo(-25, 0); ctx.quadraticCurveTo(-4, -11, 18, -8); ctx.quadraticCurveTo(29, -7, 29, -1); ctx.quadraticCurveTo(8, 13, -25, 0); ctx.fill();
  disc(ctx, '#4f3d4c', 22, -5, 7.4, 6); disc(ctx, '#fff1dc', 21, -1, 4.6, 2.6); line(ctx, '#3a2a36', 2.4, 23, -4, 22, 1.5); ctx.fillStyle = '#ffc64a'; ctx.beginPath(); ctx.moveTo(28, -6.5); ctx.quadraticCurveTo(35, -5.5, 33.5, 0.5); ctx.quadraticCurveTo(31, -2.5, 28, -2); ctx.fill(); disc(ctx, '#ffd84a', 24, -5.6, 2.1); disc(ctx, '#140c14', 24.4, -5.6, 1.3);
  wing(2, -36, 26 * (1 - flap) - 44 * beat - 2, '#a8909a', '#3a2a36', true);
  line(ctx, '#c8894a', 1.6, -4, 7, -16, 13 + Math.sin(t * 0.2) * 2); line(ctx, '#c8894a', 1.6, 0, 8, -11, 16 + Math.sin(t * 0.2 + 1) * 2); ctx.restore();
}
// --- Water -------------------------------------------------------------------
function dohaPit(g, w, t) {
  const c = Math.round((g.getTransform().e / renderScale + camera.x) / T), B = H - GROUND_Y;
  if (c > 100) { // the sunken court at Education City: a lit pool with the tram line across it
    box(g, lin(g, 0, -34, 0, 90, '#4a4596', '#2a2468'), -6, -30, w + 12, 120); box(g, '#e9dcff', -6, -32, w + 12, 3);
    for (let x = 22; x < w - 30; x += 72) { box(g, '#1c1850', x - 3, -11, 40, 40); box(g, lin(g, 0, -8, 0, 26, '#ffe6a8', '#f0955c'), x + 3, -5, 31, 31); }
    box(g, lin(g, 0, 84, 0, B, '#4fd0d8', '#2a6fb0', '#1a2f78'), -6, 84, w + 12, B); 
    for (let i = 0; i < 9; i++) { const x = (i * 71 + t * 0.5) % (w - 50), y = 91 + (i * 17 % 32); g.globalAlpha = 0.35 + 0.25 * Math.sin(t * 0.05 + i); box(g, '#e6ffff', x, y, 34 + i % 3 * 12, 2, 1); } g.globalAlpha = 1;
    for (let x = 40; x < w; x += 92) { box(g, '#2a2468', x, 70, 14, 40); box(g, '#8a80d8', x, 70, 3, 40); }
    box(g, '#1c1850', -6, 65, w + 12, 11); box(g, '#e4dcff', -6, 63, w + 12, 4); // the track is sound enough to stand on
    return;
  }
  const deep = c > 30 && c < 41, a = dohaTone(c * T);
  g.fillStyle = lin(g, 0, 0, 0, B, alphaHex(dohaMix('#c8606e', '#4a3f90', a), 0), dohaMix('#9a4274', '#3a3488', a), dohaMix('#4a2468', '#1c1a58', a), '#1c0f3a'); g.fillRect(-8, 0, w + 16, B);
  for (const m of [0, 1]) { g.fillStyle = lin(g, m ? w : 0, 0, m ? w - 44 : 44, 0, 'rgba(24,8,44,.75)', 'rgba(24,8,44,0)'); g.fillRect(m ? w - 44 : -8, DOHA_WATER - 6, 52, B); }
  if (deep) { // where the pearl divers go down
    for (let i = 0; i < 4; i++) { const x = 60 + i * 104 + Math.sin(t * 0.01 + i) * 14; g.globalAlpha = 0.13; poly(g, '#ffd9b0', x, 40, x + 34, 40, x - 6, B, x - 60, B); }
    g.globalAlpha = 0.75; for (let i = 0; i < 4; i++) { const x = (i * 131 + t * (0.4 + i * 0.13)) % (w + 60) - 30, y = 72 + i * 13 + Math.sin(t * 0.04 + i) * 4; disc(g, '#ffb489', x, y, 8, 4); poly(g, '#ffb489', x - 6, y, x - 14, y - 5, x - 14, y + 5); } g.globalAlpha = 1;
  }
}
function dohaSurface(t) { // the sea in front of Scotty, so boats sit in it and divers go under
  const top = GROUND_Y + DOHA_WATER;
  for (const [a, b] of scene.pits) {
    const x = a * T - camera.x, w = (b - a) * T; if (a > 60 || x > W || x + w < 0) continue;
    for (let k = 0; k < 2; k++) {
      ctx.fillStyle = k ? lin(ctx, 0, top, 0, H, 'rgba(236,122,112,.42)', 'rgba(112,46,112,.6)', 'rgba(34,14,66,.82)') : 'rgba(255,190,150,.30)';
      ctx.beginPath(); ctx.moveTo(x, H); for (let i = 0; i <= w; i += 16) ctx.lineTo(x + Math.min(i, w), top - 5 + k * 7 + Math.sin(i * 0.035 + t * (0.045 + k * 0.02) + a + k * 2) * 3.6); ctx.lineTo(x + w, H); ctx.fill();
    }
    for (let i = 0; i < w / 46; i++) { const u = (i * 67 + t * 0.35 + a * 13) % w, s = Math.sin(t * 0.04 + i * 1.9); if (s < -0.2) continue; ctx.globalAlpha = 0.35 + s * 0.4; box(ctx, '#ffe6c4', x + u, top + 7 + (i * 19 % 52), Math.min(30, w - u), 2.2, 1); } ctx.globalAlpha = 1;
    if (a > 30 && a < 41) for (let i = 0; i < 7; i++) { const k = (t * 0.6 + i * 23) % 84; ctx.globalAlpha = 0.55 * (1 - k / 84); ctx.strokeStyle = '#ffeedd'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(39.6 * T - camera.x + Math.sin(k * 0.12 + i) * 9 + (i % 3) * 16 - 16, H - 4 - k, 2.5 + i % 3, 0, TAU); ctx.stroke(); } ctx.globalAlpha = 1;
  }
}
function dohaSplash() {
  const c = Math.floor((player.x + 24) / T), s = city().state, wet = c < 60 && groundRow(c) === null && player.y + player.h > GROUND_Y + DOHA_WATER + 6 ? 1 : 0;
  if (wet !== s.wet) { s.wet = wet; spawnParticles(player.x + 24, GROUND_Y + DOHA_WATER, '#ffe3cf', player.dead ? 5 : 11); }
}
// --- The covered souq's front wall, which fades once Scotty is inside ----------
let dohaPeek = 0;
function dohaFacade(t) {
  const [x0, x1] = DOHA_HALL, x = x0 - camera.x, w = x1 - x0;
  const inside = player.x + 44 > x0 && player.x + 4 < x1 && player.y > 7 * T; dohaPeek += ((inside ? 1 : 0) - dohaPeek) * (reducedMotion ? 1 : 0.14);
  if (x > W || x + w < 0 || dohaPeek > 0.985) return;
  ctx.globalAlpha = 1 - dohaPeek;
  putSprite(ctx, sprite('dohaFront', w, 384, g => {
    g.translate(-w / 2, -192); const r = seeded(97), q = 0.85, B = 384;
    g.save(); g.beginPath(); g.rect(0, 0, w, B); for (const cx of [62, w - 62]) { g.moveTo(cx - 48, B); g.lineTo(cx - 48, B - 96); g.quadraticCurveTo(cx - 44, B - 142, cx, B - 162); g.quadraticCurveTo(cx + 44, B - 142, cx + 48, B - 96); g.lineTo(cx + 48, B); g.closePath(); } g.clip('evenodd');
    dohaPlaster(g, 0, w, 0, B, r, q); dohaBeams(g, 0, w, 26, q);
    for (const cx of [62, w - 62]) { dohaArch(g, cx, B, 124, 186); g.fillStyle = '#3c2856'; g.fill(); dohaArch(g, cx, B, 112, 176); g.fillStyle = '#d9a58a'; g.fill(); }
    for (let i = 0; i < 4; i++) dohaLattice(g, 148 + i * 78, 62, 46, 62, '#3c2856', '#ffd98a', i !== 2);
    dohaShop(g, w / 2 - 154, B, 3, q); dohaShop(g, w / 2 + 4, B, 1, q);
    box(g, lin(g, 0, 0, 0, 40, 'rgba(20,6,46,.55)', 'rgba(20,6,46,0)'), 0, 0, w, 40); for (const a of [0, w]) { g.fillStyle = lin(g, a, 0, a ? w - 40 : 40, 0, 'rgba(20,6,46,.45)', 'rgba(20,6,46,0)'); g.fillRect(a ? w - 40 : 0, 0, 40, B); }
    g.restore();
    for (const cx of [62, w - 62]) { dohaLantern(g, cx, B - 156, 1.1, '#ffb03a', true); }
  }), x + w / 2, 640);
  ctx.globalAlpha = 1;
}
// --- Machinery ------------------------------------------------------------------
const DOHA_BOAT = { ink: '#3f1d38', top: '#c06f42', low: '#5a2638', trim: '#ffe6b8', sail: ['#fff8e6', '#ffd9a8', '#e79f82'], deck: '#f0b070' };
function dohaBoatSprite(look, w) {
  return sprite('dohaBoat' + look + w, w + 170, 460, g => { g.translate(0, 120); dohaDhow(g, w, DOHA_BOAT, look === 'dhow' ? 'full' : 'furled'); dohaFlag(g, -w / 2 - 42, -76, 0.95); line(g, DOHA_BOAT.ink, 3, -w / 2, -26, -w / 2, -80); dohaLantern(g, w / 2 + 26, -78, 1, '#ffb03a', true); line(g, DOHA_BOAT.ink, 3, w / 2 + 26, -40, w / 2 + 26, -84); });
}
function dohaMover(g, w, t, m) {
  if (m.look === 'skiff') {
    putSprite(g, sprite('dohaSkiff', w + 60, 120, q => {
      const a = -w / 2, b = w / 2; line(q, '#c98a5a', 5, -40, -2, 66, -34); disc(q, '#e8b87a', 72, -36, 13, 5, -0.3);
      q.fillStyle = lin(q, 0, 0, 0, 42, '#2f9aa0', '#1f6f7c', '#17384e'); q.beginPath(); q.moveTo(a - 14, -7); q.quadraticCurveTo(a, 42, a + 44, 44); q.lineTo(b - 50, 44); q.quadraticCurveTo(b + 4, 40, b + 20, -12); q.quadraticCurveTo(b + 4, 2, b - 14, 4); q.lineTo(a + 10, 4); q.quadraticCurveTo(a, 2, a - 14, -7); q.fill();
      q.strokeStyle = '#fff1d6'; q.lineWidth = 4; q.beginPath(); q.moveTo(a - 9, 8); q.quadraticCurveTo(a + 6, 20, a + 30, 20); q.lineTo(b - 30, 20); q.quadraticCurveTo(b + 4, 18, b + 13, 4); q.stroke();
      box(q, lin(q, 0, 0, 0, 11, '#fff0cc', '#e8a968', '#a85a3c'), a, 0, w, 10, 5); disc(q, '#e8364e', a + 30, 24, 14); disc(q, '#fff6e6', a + 30, 24, 7); for (let i = 0; i < 4; i++) { q.save(); q.translate(a + 30, 24); q.rotate(i * TAU / 4 + 0.4); box(q, '#fff6e6', -3, -14, 6, 7); q.restore(); }
    }), w / 2, 0); return;
  }
  if (m.look === 'diver') { // the pearl diver's stage, let down on ropes
    const up = 566 - m.y; line(g, '#ffe6b8', 3, 8, 4, w / 2 - 8, up); line(g, '#ffe6b8', 3, w - 8, 4, w / 2 - 8, up);
    putSprite(g, sprite('dohaStage', w + 30, 90, q => {
      const a = -w / 2; box(q, lin(q, 0, 0, 0, 24, '#d48f5c', '#7a3d44'), a, 0, w, 22, 6); for (let x = a + 21; x < w / 2 - 4; x += 21) line(q, 'rgba(60,20,50,.55)', 2, x, 9, x, 22); box(q, lin(q, 0, 0, 0, 10, '#fff8e2', '#ffd9a0'), a - 2, 0, w + 4, 9, 4);
      for (const x of [a + 26, w / 2 - 26]) { line(q, '#e8c08a', 2.4, x, 20, x, 28); disc(q, lin(q, x - 9, 0, x + 9, 0, '#b8a0b0', '#5a4460'), x, 35, 9, 8); } // diving stones
      q.strokeStyle = '#ffe6b8'; q.lineWidth = 1.4; q.fillStyle = 'rgba(255,230,184,.16)'; q.beginPath(); q.moveTo(-15, 20); q.quadraticCurveTo(-20, 42, 0, 43); q.quadraticCurveTo(20, 42, 15, 20); q.fill(); q.stroke(); for (const x of [-7, 0, 7]) disc(q, '#e8b0a8', x, 36 - Math.abs(x) * 0.4, 5, 3.6);
    }), w / 2, 0); return;
  }
  if (m.look === 'track') return; // drawn with the pool
  if (m.look === 'net') { // a fishing net strung under the surface, corks along the top
    putSprite(g, sprite('dohaNet' + w, w + 20, 90, q => {
      const a = -w / 2, sag = x => 34 + Math.sin((x - a) / w * Math.PI) * 6; q.save(); q.beginPath(); q.moveTo(a, 2); q.lineTo(-a, 2); q.lineTo(-a, 32); for (let x = -a; x >= a; x -= 20) q.lineTo(x, sag(x)); q.closePath(); q.clip(); q.globalAlpha = 0.75; for (let x = a - 40; x < -a; x += 13) { line(q, '#ffe0b0', 1.4, x, 0, x + 42, 42); line(q, '#ffe0b0', 1.4, x + 42, 0, x, 42); } q.restore();
      line(q, '#8a5240', 6.5, a, 3, -a, 3); line(q, '#ffe6b8', 3.4, a, 2, -a, 2);
    }), w / 2, 0);
    for (let i = 0; i < w / 58; i++) { const x = 20 + i * 58, y = GROUND_Y + DOHA_WATER - m.y - 3 + Math.sin(t * 0.045 + i) * 2.4; line(g, 'rgba(255,230,184,.55)', 1.6, x, y, x, 2); disc(g, '#e8485a', x, y, 8, 6.5); disc(g, '#fff1dc', x, y - 1.5, 8, 2.2); }
    return;
  }
  if (m.look === 'tram') {
    putSprite(g, sprite('dohaTram' + w, w + 70, 190, q => {
      const a = -w / 2, n = 6, s = (w - 26) / n; glow(q, w / 2 - 4, 42, 60, '#ffe6a6', 0.75);
      box(q, lin(q, 0, 0, 0, 58, '#ffffff', '#ded4f6', '#8f83cc'), a, 0, w, 57, 14); box(q, '#c41230', a + 3, 43, w - 6, 6); box(q, '#4a4596', a + 8, 51, w - 16, 8, 4);
      for (let i = 0; i < n; i++) { const x = a + 16 + i * s, door = i === 2 || i === 3; box(q, '#3a3480', x, 13, s - 8, door ? 42 : 28, 5); box(q, lin(q, 0, 14, 0, 46, '#fff3c4', '#ffc878'), x + 3, 16, s - 14, door ? 37 : 22, 3); if (door) line(q, '#3a3480', 3, x + s / 2 - 4, 16, x + s / 2 - 4, 53); else for (const [d, cap] of [[15, i === 1], [37, i === 4]]) { q.fillStyle = '#5a3a68'; q.beginPath(); q.arc(x + d, 38, 8.5, Math.PI, 0); q.fill(); disc(q, '#5a3a68', x + d, 26, 5); if (cap) { poly(q, '#2a1c48', x + d - 9, 22, x + d, 18, x + d + 9, 22, x + d, 26); line(q, '#ffd24d', 1.5, x + d + 8, 22, x + d + 8, 28); } } }
      for (const x of [a + 46, a + 84, w / 2 - 84, w / 2 - 46]) { disc(q, '#2a2458', x, 60, 6.6); disc(q, '#b8aee8', x, 60, 2.8); }
      box(q, lin(q, 0, 0, 0, 12, '#ffffff', '#cbbcf0'), a - 3, 0, w + 6, 11, 5);
    }), w / 2, 0); return;
  }
  putSprite(g, dohaBoatSprite(m.look, w), w / 2, -120); glow(g, w + 26, -63, 74 + Math.sin(t * 0.09) * 4, '#ffc45e', 0.5);
}
function dohaMat(g, w, t, wear) { // woven palm mat slung between poles; it sags, then gives way
  const sag = 5 + wear * 13 + Math.sin(t * 0.05) * 1.2;
  const edge = d => { g.beginPath(); g.moveTo(0, d); g.quadraticCurveTo(w / 2, d + sag, w, d); };
  g.fillStyle = lin(g, 0, 0, 0, 24, '#f7d39a', '#c98a52'); g.beginPath(); g.moveTo(-1, 0); g.quadraticCurveTo(w / 2, sag * 0.5, w + 1, 0); g.lineTo(w + 1, 15); g.quadraticCurveTo(w / 2, 15 + sag, -1, 15); g.closePath(); g.fill();
  for (let i = 0; i < 8; i++) { const x = 4 + i * 8, d = Math.sin((i + 0.5) / 8 * Math.PI) * sag * 0.75; poly(g, i % 2 ? '#a8263f' : '#f9e4bc', x, 3 + d, x + 4, 8 + d, x, 13 + d, x - 4, 8 + d); line(g, '#c98a52', 2, x, 14 + d, x + (i % 2 ? 1 : -1) * (1 + wear * 5), 23 + d + wear * 6); }
  g.strokeStyle = '#fff1cf'; g.lineWidth = 3.4; edge(1.5); g.stroke(); for (const x of [0, w]) { box(g, '#6b3a44', x - 3, -7, 6, 30, 3); disc(g, '#e8b04a', x, -8, 4.4); }
  if (wear > 0.15) { g.strokeStyle = '#5a2638'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(w * 0.5, 4); g.lineTo(w * 0.5 + 5, 9 + sag * wear); g.lineTo(w * 0.5 - 3, 15 + sag * wear); g.stroke(); }
}
function dohaCushions(g, t, squash) { // majlis cushions, very well stuffed
  const s = 1 - squash * 0.5 + Math.sin(t * 0.07) * 0.018; g.scale(1 + squash * 0.24, s);
  putSprite(g, sprite('dohaCushion', 96, 70, q => {
    q.translate(0, 31);
    for (const [y, w, h, c, d] of [[0, 72, 23, '#a8183c', '#6d0c2c'], [-20, 66, 25, '#1f7f86', '#124a5c']]) {
      q.fillStyle = lin(q, 0, y - h, 0, y, dohaMix(c, '#ffd0a0', 0.4), c, d); q.beginPath(); q.moveTo(-w / 2, y - 4); q.quadraticCurveTo(-w / 2 - 6, y - h / 2, -w / 2 + 2, y - h + 3); q.quadraticCurveTo(0, y - h - 6, w / 2 - 2, y - h + 3); q.quadraticCurveTo(w / 2 + 6, y - h / 2, w / 2, y - 4); q.quadraticCurveTo(0, y + 3, -w / 2, y - 4); q.fill();
      box(q, 'rgba(20,6,30,.8)', -w / 2 + 2, y - h / 2 - 5, w - 4, 10); for (let i = 0; i < 8; i++) { const x = -w / 2 + 7 + i * (w - 8) / 8; poly(q, i % 2 ? '#fff1d6' : '#ffb52e', x - 3.6, y - h / 2, x, y - h / 2 - 4.4, x + 3.6, y - h / 2, x, y - h / 2 + 4.4); }
      for (const m of [-1, 1]) { disc(q, '#ffc64a', m * (w / 2 + 2), y - 4, 3.6); line(q, '#ffc64a', 2.4, m * (w / 2 + 3), y - 3, m * (w / 2 + 6), y + 2); }
    }
    q.globalAlpha = 0.6; line(q, '#e8fff8', 3, -22, -44, 12, -46);
  }), 0, -31);
}
function dohaBrazier(g, t) { // glowing charcoal: hot
  glow(g, 0, -26, 70 + Math.sin(t * 0.3) * 6, '#ff5a1e', 0.8);
  for (let i = 0; i < 5; i++) { const x = -18 + i * 9, h = 26 + Math.sin(t * 0.21 + i * 2.1) * 8 + (i === 2 ? 12 : 0), b = Math.sin(t * 0.16 + i) * 4; g.fillStyle = i % 2 ? '#ff8a1e' : '#ff4a1a'; g.beginPath(); g.moveTo(x - 8, -21); g.quadraticCurveTo(x - 9, -24 - h * 0.5, x + b, -22 - h); g.quadraticCurveTo(x + 9, -24 - h * 0.45, x + 8, -21); g.fill(); g.fillStyle = '#ffe27a'; g.beginPath(); g.moveTo(x - 4, -21); g.quadraticCurveTo(x - 4, -23 - h * 0.3, x + b * 0.5, -22 - h * 0.58); g.quadraticCurveTo(x + 5, -23 - h * 0.3, x + 4, -21); g.fill(); }
  putSprite(g, sprite('dohaBrazier', 80, 40, q => { for (const [a, b] of [[-14, -23], [14, 23], [0, 0]]) line(q, '#2a1a28', 5, a, -2, b, 17); q.fillStyle = lin(q, 0, -8, 0, 10, '#8a5a4a', '#3a2230'); q.beginPath(); q.moveTo(-30, -9); q.quadraticCurveTo(-24, 12, 0, 12); q.quadraticCurveTo(24, 12, 30, -9); q.fill(); box(q, '#e0a060', -32, -12, 64, 6, 3); for (let i = 0; i < 7; i++) { disc(q, '#3a1a20', -21 + i * 7, -13, 6, 4.6); disc(q, i % 2 ? '#ff6a2a' : '#ffb03a', -21 + i * 7, -13.6, 3.8, 2.6); } for (let i = 0; i < 5; i++) disc(q, '#ff8a3a', -16 + i * 8, 1, 2, 2.6); }), 0, -17);
}
function dohaDraft(g, w, h, t) { // warm air out of the wind tower
  const air = sprite('dohaDraft', 100, 100, q => { q.fillStyle = lin(q, 0, -50, 0, 50, 'rgba(255,244,220,0)', 'rgba(255,240,214,.16)', 'rgba(255,232,196,.42)'); q.fillRect(-50, -50, 100, 100); q.globalCompositeOperation = 'destination-in'; q.fillStyle = lin(q, -50, 0, 50, 0, [0, 'rgba(0,0,0,0)'], [0.16, '#000'], [0.84, '#000'], [1, 'rgba(0,0,0,0)']); q.fillRect(-50, -50, 100, 100); });
  g.drawImage(air.c, 0, 0, w, h);
  g.strokeStyle = '#fffaf0'; g.lineCap = 'round';
  for (let i = 0; i < 4; i++) { const y = h - ((t * 3.1 + i * h / 4) % h), a = Math.min(1, y / 110, (h - y) / 70) * 0.5; if (a <= 0) continue; g.globalAlpha = a; g.lineWidth = 7; g.beginPath(); g.moveTo(w * 0.28, y + 22); g.quadraticCurveTo(w * 0.42, y + 6, w / 2, y); g.quadraticCurveTo(w * 0.58, y + 6, w * 0.72, y + 22); g.stroke(); }
  for (let i = 0; i < 7; i++) { // slow ribbons of air
    const y = h - ((t * (3.4 + i % 3 * 0.7) + i * 97) % (h + 80)), x = w * (0.14 + 0.12 * i), a = Math.max(0, Math.min(1, (y + 20) / 110, (h - y) / 90)) * 0.5; if (a <= 0) continue;
    g.globalAlpha = a; for (let j = 0; j < 9; j++) { const y0 = Math.min(h, y + j * 10), y1 = Math.min(h, y + j * 10 + 10); g.lineWidth = 3.4 * Math.sin((j + 0.7) / 9.4 * Math.PI); line(g, '#fffaf0', g.lineWidth, x + Math.sin(y0 * 0.024 + i) * 10, y0, x + Math.sin(y1 * 0.024 + i) * 10, y1); }
  }
  for (let i = 0; i < 5; i++) { const y = h - ((t * 2.3 + i * 131) % h), x = w * (0.2 + 0.6 * (i * 37 % 100) / 100) + Math.sin(t * 0.05 + i * 2) * 16; g.globalAlpha = Math.max(0, Math.min(1, y / 80, (h - y) / 60)) * 0.95; g.save(); g.translate(x, y); g.rotate(Math.sin(t * 0.06 + i) * 0.9); disc(g, i % 2 ? '#fff6e2' : '#ffd98a', 0, 0, 8, 2.8); g.restore(); }
  g.globalAlpha = 1;
}
function dohaSign(g, lines, w, h) { // maroon with the serrated white edge
  if (lines.paint) { lines.paint(g, reducedMotion ? 0 : levelClock); return; }
  const y = -h - 74;
  for (const m of [-w * 0.32, w * 0.32]) { box(g, lin(g, m - 6, 0, m + 6, 0, '#a8683f', '#5a2f3c'), m - 6, y - 14, 12, -y + 14, 3); disc(g, '#ffd24d', m, y - 16, 8); }
  box(g, 'rgba(40,8,40,.35)', -w / 2 + 4, y + 9, w, h, 12); box(g, '#ffe9c4', -w / 2 - 4, y - 4, w + 8, h + 8, 14);
  g.save(); roundPath(g, -w / 2, y, w, h, 11); g.clip(); box(g, lin(g, 0, y, 0, y + h, '#a01c48', '#7a1034'), -w / 2, y, w, h);
  const n = 7, d = h / n; g.fillStyle = '#fff8f0'; g.beginPath(); g.moveTo(-w / 2, y); for (let i = 0; i < n; i++) { g.lineTo(-w / 2 + 8, y + i * d); g.lineTo(-w / 2 + 21, y + (i + 0.5) * d); } g.lineTo(-w / 2 + 8, y + h); g.lineTo(-w / 2, y + h); g.fill(); g.restore();
  lines.forEach((text, i) => label(text, 10, y + 39 + i * 32, i ? 25 : 32, i ? '#fff6e6' : '#ffd97a', { font: i ? FB : FD, max: w - 54 }));
}
registerCity({
  id: 'doha', name: 'Doha, Qatar', short: 'Doha', subtitle: 'CMU-Q Campus', airport: 'DOH',
  rows: [
    '0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000',
    '0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000',
    '0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000',
    '00000000000000000000000000000000000000000000000000000000000000000000000000000000003000003000000000000000000000000000000000000000000000R0000000000000000000000000',
    '0000000000000000000000000000000000000000000000000000000000000000000000300000000000000300000300000000000000000000000000000000e00000000222000000000000000000000000',
    '0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000040000000000000000000000000000000000000000003000060000000000000',
    '0000000000000000000000000000000000030000000000000000000000000000000000301111111000000000000000222222222000000000000000000000000000000000000000040000000000000000',
    '0000000000000000000000000000000000022000000000000000000000000000000000001111111000000000000000000000000888800000000000000000000000000000003011111110300000000000',
    '0000000000000000000000000000000000000000000000000000000000000000000000001111111000000000000000000000000000000006000000000000000000000000000011111110000000000000',
    '0000000000000000030000000030000300000000000000000030000000000000300000001111111000000000000000000000000000000400000000000030003000000000000011111111110300000000',
    '00000000000300000000000030000022200000000000000300000300000000000090011111111110011100011100000000R0000000011111000000000000000000000000007011111111110003000000',
    '0000000000000000000000000000000000000000000000000000000000000001111111111111111001110001110000000000000000011111000000000000000000000000011111111111111110000000',
    '0000000300111000040000000000000000000000000000000000000000004001111111111111111001110001110000030000030070011111000004000000000000000000c11111111111111110000500',
    '1111111111111111111111110000111111000000011110000000000111111111111111111111111111111111111111111111111111111111111111110000000011111111111111111111111111111111',
    '111111111111111111111111000011111100000R011110000000000111111111111111111111111111111111111111111111111111111111111111110000000011111111111111111111111111111111',
  ],
  movers: [
    { c: 24.5, r: 13.42, w: 3, dr: 0.12, period: 260, look: 'skiff' },             // a soft landing under the first double jump
    { c: 34.2, r: 12.92, w: 4, dr: 0.12, period: 230, look: 'moored' },
    { c: 38.5, r: 12.95, w: 2, dr: 1.45, period: 330, phase: 0.1, look: 'diver' },    // ride it down for the pearl
    { c: 45.1, r: 14, w: 9.8, look: 'net' },                                        // nobody drowns on their first day
    { c: 45.05, r: 12.95, w: 5, dc: 4.9, period: 480, look: 'dhow' },
    { c: 120.05, r: 14, w: 7.9, look: 'track' },
    { c: 120.05, r: 12.95, w: 6, dc: 1.9, period: 400, look: 'tram' },
  ],
  drafts: [{ c: 69, r: 3.5, w: 3, h: 6.5, lift: 0.95 }, { c: 81, r: 3, w: 3, h: 7, lift: 0.95 }, { c: 87, r: 3, w: 3, h: 7, lift: 0.95 }],
  checkpoints: [29, 56, 74, 113, 128],
  signs: [
    { c: 6.2, w: 330, get lines() { return ['YALLA, SCOTTY!', isTouchUI() ? 'Arrows to run, JUMP to jump' : '\u2190 \u2192 to run, SPACE to jump']; }, hideFor: 2 },
    { c: 14, w: 270, lines: ['BOP!', 'Land on top of them'], hideFor: 2 },
    { c: 20.6, w: 300, lines: ['JUMP TWICE!', 'Jump again in the air'], hideFor: 2 },
    { c: 115.3, w: 320, lines: ['CMU-Q THIS WAY', 'Follow the smell of karak'] },
    ...dohaLiveList,
  ],
  state: { wet: 0 },
  tick: dohaSplash,
  sky(g) {
    g.fillStyle = lin(g, 0, 0, 0, DOHA_SEA + 20, [0, '#251a55'], [0.22, '#5a2a72'], [0.44, '#b0436f'], [0.66, '#f27c5c'], [0.86, '#ffc06b'], [1, '#ffe7ad']);
    g.fillRect(0, 0, W, H);
    const r = seeded(5);
    for (let i = 0; i < 90; i++) { g.globalAlpha = (0.2 + r() * 0.7) * (1 - i / 110); disc(g, '#fff', r() * W, r() * 230, 0.6 + r() * 1.3); }
    g.globalAlpha = 1;
    skyGlow(g, 1130, 560, 820, '#ff9a4a', 0.75);
    skyGlow(g, 1130, 560, 360, '#ffe0a0', 0.9);
    for (const [x, y, w, h, c, a] of [[260, 330, 430, 17, '#ff9a7a', 0.6], [560, 372, 330, 12, '#ffd09a', 0.6], [980, 300, 420, 20, '#ff8f7d', 0.55], [1400, 400, 380, 15, '#ffd9a0', 0.75],
      [820, 442, 460, 13, '#ffe2b0', 0.6], [120, 470, 330, 12, '#ffcf98', 0.55], [1240, 220, 360, 17, '#c75f86', 0.5], [620, 236, 380, 15, '#a44b80', 0.45]]) streakCloud(g, x, y, w, h, c, a);
  },
  layers: [
    dohaKeeper,
    dohaFade(0.0001, 0, 720, dohaNightSky, true),
    { f: 0.0001, live: dohaSkyLife },
    dohaFade(0.05, 400, 270, dohaFar),
    dohaFade(0.12, 230, 610, dohaBay),
    { f: 0.12, live: dohaGlitter },
    { f: 0.2, live: dohaSails },
    { f: 0.3, live: dohaKites },
    dohaFade(0.32, 380, 480, dohaMid),
    { f: 0.4, live: dohaGulls },
    dohaFade(0.55, 480, 480, dohaNear),
    { f: 0.55, live: dohaTramGlide },
  ],
  foreground: [{ f: 1.3, y0: 890, h: 70, paint: dohaFrameLow }, { f: 1.3, y0: 0, h: 82, paint: dohaFrameHigh }],
  over(t) { dohaSurface(t); dohaFacade(t); dohaFalcon(t); },
  wash: ['rgba(255,190,130,0)', 'rgba(255,170,120,.08)'],
  get rim() { return dohaMix('#ffc48f', '#dcd0ff', Math.round(dohaNight() * 4) / 4); },
  shadow: '#2a1545', spark: '#ffe2a0', vignette: '#1a0b33',
  pit: ['#d8648a', '#14081f'], pitPainter: dohaPit,
  ambient: { color: '#ffe0a8', n: 34, kind: 'mote' },
  vignetteStrength: 0.58, dust: '#ffe3b8', enamel: ['#ffe9b8', '#f39a4e'],
  ground: dohaGround, platform: dohaPlatform, decor: dohaDecor,
  mover: dohaMover, crumble: dohaMat, bouncer: dohaCushions, hazard: dohaBrazier, draft: dohaDraft, sign: dohaSign,
  portrait(g) { // Scotty on this city's coins
    g.translate(-13, 9);
    g.fillStyle = keffiyehCloth(g); g.beginPath(); g.moveTo(-14, 34); g.quadraticCurveTo(-22, -6, -10, -24); g.lineTo(6, -20); g.lineTo(8, 30); g.closePath(); g.fill();
    paintScottyHead(g, { hideEars: true });
    g.beginPath(); g.moveTo(-14, 34); g.bezierCurveTo(-24, 4, -20, -34, 6, -34); g.bezierCurveTo(20, -34, 27, -27, 27, -20); g.lineTo(9, -19); g.quadraticCurveTo(3, -12, 4, 2); g.quadraticCurveTo(4, 20, 9, 34); g.closePath();
    g.fillStyle = keffiyehCloth(g); g.fill(); g.strokeStyle = 'rgba(110,10,30,.55)'; g.lineWidth = 1.2; g.stroke();
    g.strokeStyle = '#15121c'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(-14, -20); g.quadraticCurveTo(6, -31, 27, -23); g.stroke(); g.beginPath(); g.moveTo(-15, -15); g.quadraticCurveTo(6, -26, 27, -18.5); g.stroke();
  },
});
