// ============================================================
// KIGALI — a morning's journey over the land of a thousand hills:
//   tea terraces in the mist (columns 0-47), the canopy walk, the village and the valley of
//   drums (48-115), then the city and the CMU-Africa campus (116-163).
// ============================================================

// --- Small helpers -------------------------------------------------
const KGL_CITY = 116, KGL_FOREST = 48;        // first column of the later acts
const KGL_CAVE = [76, 84];                    // columns roofed by the hill, with the hidden way beneath
const KGL_COURT = [129, 130];                 // the sunken garden
const KGL_SOLO = [90, 115];                   // the valley of drums
let kglTops = null, kglSmoothTops = {};
function kglTop(c) { // walking row of a column, 13 over a pit
  if (!kglTops) { const R = CITIES[ROUTE.indexOf('kigali')].rows; kglTops = [...R[0]].map((_, k) => { if (R[13][k] !== '1') return 14; let r = 13; while (r && R[r - 1][k] === '1') r--; return r; }); }
  return kglTops[Math.max(0, Math.min(kglTops.length - 1, c))];
}
function kglSmooth(c, s) { // the lie of the land around a column, so that scenery follows the hills
  const key = Math.round(c * 4) + '_' + s;
  if (kglSmoothTops[key] === undefined) { let a = 0, n = 0; const m = Math.round(c); for (let k = m - s * 2; k <= m + s * 2; k++) { const w = Math.exp(-(k - c) * (k - c) / (s * s)); a += (k > 134 && k < 145 ? 10 : Math.min(13, kglTop(k))) * w; n += w; } kglSmoothTops[key] = a / n; }
  return kglSmoothTops[key];
}
function kglLand(c, s) { const a = Math.floor(c * 4) / 4, k = (c - a) * 4; return kglSmooth(a, s) * (1 - k) + kglSmooth(a + 0.25, s) * k; }
const kglHash = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
// Calls fn(x, k) for every multiple of `step` in [x0, x1] that this slice can see
function kglEach(g, x0, x1, step, pad, fn) {
  const v = g.view; let a = x0, b = x1;
  if (v) { a = Math.max(x0, v.x - pad); b = Math.min(x1, v.x + v.w + pad); }
  for (let k = Math.ceil(a / step); k * step <= b; k++) fn(k * step, k);
}
function kglCurve(g, fn, x0, x1, bottom, step = 14) { // like hillPath, but only the visible stretch
  const v = g.view, a = v ? Math.max(x0, v.x - 30) : x0, b = v ? Math.min(x1, v.x + v.w + 30) : x1;
  const s = Math.floor(a / step) * step; g.beginPath(); g.moveTo(s, bottom);
  for (let x = s; x <= b + step; x += step) g.lineTo(x, fn(x));
  g.lineTo(b + step, bottom); g.closePath();
}
// A row of rounded bushes along a line: dark underside, body, sunlit crown
function kglBushes(g, fn, x0, x1, step, size, cols, seed) {
  [[0.16, 1.06, 0], [-0.04, 0.96, 1], [-0.3, 0.55, 2]].forEach(([dy, k, c]) => {
    g.fillStyle = cols[c]; g.beginPath();
    kglEach(g, x0, x1, step, size * 2, (x, i) => { const h = kglHash(i * 3.7 + seed), s = size * (0.8 + h * 0.45) * k, px = x + (h - 0.5) * step * 0.5 - (c === 2 ? size * 0.22 : 0), py = fn(px) + size * dy; g.moveTo(px + s, py); g.ellipse(px, py, s, s * 0.8, 0, 0, TAU); });
    g.fill();
  });
}
function kglTeaHill(g, fn, x0, x1, bottom, gap, cols, seed, grow = 0.09) { // contour rows of tea; call with the hill clipped
  for (let i = 0, y = gap * 0.6; y < bottom; i++, y += gap * (1 + i * grow)) {
    const s = gap * (1 + i * grow) * 0.52, off = y, wob = kglHash(i + seed) * TAU;
    kglBushes(g, x => fn(x) + off + Math.sin(x * 0.009 + wob) * gap * 0.35, x0, x1, s * 1.25, s, cols, i * 31 + seed);
  }
}
function kglGrass(g, x0, x1, fn, h, cols, step = 7, seed = 1) {
  cols.forEach((c, j) => { g.strokeStyle = c; g.lineWidth = 2.6; g.beginPath(); kglEach(g, x0, x1, step, 20, (x, k) => { const q = kglHash(k * 2.3 + j * 17 + seed); const px = x + q * step, y = fn(px); g.moveTo(px, y + 3); g.quadraticCurveTo(px + (q - 0.5) * 4, y - h * 0.5, px + (q - 0.5) * 13, y - h * (0.45 + q * 0.7)); }); g.stroke(); });
}

// --- Scenery pieces (also used by the original level) -------------------
function terraces(g, fn, w, bottom, gap, dark, light) { // contour-farmed slopes; call with the hill clipped
  const v = g.view, a = v ? Math.floor((v.x - 40) / 16) * 16 : -20, b = v ? v.x + v.w + 40 : w + 20;
  for (let i = 1; i * gap < 420; i++) {
    const wob = seeded(i * 7 + 3)() * TAU;
    for (const [dy, c, lw] of [[0, dark, gap * 0.16], [-gap * 0.14, light, gap * 0.1]]) {
      g.strokeStyle = c; g.lineWidth = lw; g.beginPath();
      for (let x = a; x <= b; x += 16) { const y = fn(x) + i * gap * (1 + i * 0.05) + Math.sin(x * 0.011 + wob) * gap * 0.3 + dy; x === a ? g.moveTo(x, y) : g.lineTo(x, y); }
      g.stroke();
    }
  }
}
function patchwork(g, fn, w, depth, seed, colors, n) {
  const r = seeded(seed);
  for (let i = 0; i < n; i++) {
    const x = r() * w, d = 6 + r() * depth, a = 26 + r() * 60, b = 10 + r() * 20, s = (r() - 0.5) * 24, al = 0.25 + r() * 0.4, c = colors[Math.floor(r() * colors.length)];
    if (!inView(g, x - 20, a + 40)) continue;
    const y = fn(x) + d;
    g.globalAlpha = al; poly(g, c, x, y, x + a, y + s * 0.4, x + a - 12, y + b + s * 0.4, x - 14, y + b);
  }
  g.globalAlpha = 1;
}
function hillHouse(g, x, y, s, wall, roof) { // lit from the left
  box(g, 'rgba(30,50,40,.25)', x - 9 * s, y - 1.5 * s, 24 * s, 3 * s, s);
  box(g, wall, x - 9 * s, y - 10 * s, 18 * s, 10 * s); box(g, 'rgba(70,40,40,.22)', x + 2 * s, y - 10 * s, 7 * s, 10 * s);
  poly(g, roof, x - 12 * s, y - 9 * s, x - 6 * s, y - 17 * s, x + 7 * s, y - 17 * s, x + 12 * s, y - 9 * s); poly(g, 'rgba(255,235,200,.35)', x - 12 * s, y - 9 * s, x - 6 * s, y - 17 * s, x - 1 * s, y - 17 * s, x - 4 * s, y - 9 * s);
  box(g, 'rgba(40,30,30,.55)', x - 3 * s, y - 7 * s, 4 * s, 7 * s); box(g, 'rgba(255,225,150,.8)', x + 3.6 * s, y - 7 * s, 3 * s, 3 * s);
}
function eucalyptus(g, x, y, s, trunk, dark, light, seed) { // tall, narrow, feathery
  if (!inView(g, x - 40 * s, 80 * s)) return;
  const r = seeded(seed + 17), lean = (r() - 0.5) * 12 * s, cl = [], n = s < 0.35 ? 9 : s < 0.65 ? 18 : 32, big = s < 0.35 ? 1.7 : s < 0.65 ? 1.3 : 1;
  g.strokeStyle = trunk; g.lineWidth = 2.8 * s; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x, y - 60 * s, x + lean, y - 118 * s); g.stroke();
  if (s >= 0.35) for (let i = 0; i < 7; i++) { const t = 0.36 + i * 0.09, m = i % 2 ? 1 : -1; line(g, trunk, 1.1 * s, x + lean * t, y - 118 * s * t, x + lean * t + m * 13 * s, y - 118 * s * t - 11 * s); }
  for (let i = 0; i < n; i++) { const t = r(), w = 17 * s * Math.sin(Math.PI * (0.16 + t * 0.8)); cl.push([x + lean * (0.4 + t * 0.6) + (r() - 0.5) * 2 * w, y - (40 + t * 86) * s, r() * 3, (r() - 0.5) * 2]); }
  for (const [a, b, q] of cl) disc(g, dark, a, b, 6 * s * big, 3.8 * s * big, q);
  for (const [a, b, q, u] of cl) if (u < 0.35) disc(g, light, a - 1.8 * s, b - 1.6 * s, 3.8 * s * big, 2.1 * s * big, q);
}
function conventionCentre(g, x, y, s) { // Kigali Convention Centre: ribbed dome with its spiral of colour
  if (!inView(g, x - 330 * s, 660 * s)) return;
  g.save(); g.translate(x, y); g.scale(s, s);
  // the long curved hotel beside it, then the plinth
  box(g, lin(g, 150, 0, 330, 0, '#f4efe4', '#b7c6c6'), 136, -84, 190, 84, 4);
  for (let j = 0; j < 6; j++) { box(g, '#7fa3ad', 142, -78 + j * 13, 178, 7); box(g, 'rgba(255,255,255,.55)', 142, -78 + j * 13, 60 + j * 8, 2.4); }
  for (let i = 0; i < 13; i++) box(g, '#f4efe4', 150 + i * 13.6, -80, 2, 78);
  box(g, lin(g, 0, -38, 0, 0, '#fffaf0', '#c3cbbd'), -200, -38, 400, 38, 3);
  for (let i = -10; i <= 9; i++) box(g, lin(g, 0, -30, 0, -4, '#6f9aa6', '#a9c8c8'), i * 19 + 2, -29, 14, 25);
  box(g, '#ffffff', -207, -43, 414, 7, 3); box(g, 'rgba(40,70,70,.35)', -200, -36, 400, 3);
  const dome = () => { g.beginPath(); g.moveTo(-108, -42); g.bezierCurveTo(-122, -128, -74, -186, 0, -188); g.bezierCurveTo(74, -186, 122, -128, 108, -42); g.closePath(); };
  dome(); g.fillStyle = lin(g, -112, 0, 112, 0, '#ffffff', '#f7f0dc', '#c3d3cf', '#7f9da6'); g.fill();
  g.save(); g.clip();
  const bands = ['#2f93d6', '#f6c531', '#3fae5c'];
  for (let i = 0; i < 15; i++) { // one ramp, winding upwards
    const yy = -46 - i * 10, k = Math.sqrt(Math.max(0, 1 - Math.pow((yy + 42) / -150, 2)));
    g.strokeStyle = 'rgba(40,70,90,.28)'; g.lineWidth = 6.4; g.beginPath(); g.moveTo(-120, yy + 10); g.quadraticCurveTo(0, yy + 22 + k * 6, 120, yy - 5); g.stroke();
    g.strokeStyle = bands[i % 3]; g.lineWidth = 4.4; g.globalAlpha = 0.92; g.beginPath(); g.moveTo(-120, yy + 8); g.quadraticCurveTo(0, yy + 20 + k * 6, 120, yy - 7); g.stroke(); g.globalAlpha = 1;
  }
  g.lineWidth = 1.6; for (let i = -8; i <= 8; i++) { g.strokeStyle = i < 0 ? 'rgba(255,255,255,.75)' : 'rgba(60,90,110,.35)'; g.beginPath(); g.moveTo(Math.sin(i * 0.19) * 112, -40); g.bezierCurveTo(Math.sin(i * 0.19) * 124, -120, Math.sin(i * 0.19) * 82, -172, 0, -188); g.stroke(); }
  g.fillStyle = rad(g, -48, -140, 120, 'rgba(255,252,225,.75)', 'rgba(255,250,220,0)'); g.fillRect(-120, -190, 240, 150);
  g.fillStyle = lin(g, 30, 0, 112, 0, 'rgba(30,60,90,0)', 'rgba(30,60,90,.42)'); g.fillRect(0, -190, 120, 150);
  g.restore();
  box(g, '#ffffff', -26, -192, 52, 7, 3); line(g, '#e8f1ee', 2.4, 0, -190, 0, -212);
  g.restore();
}
function cityTower(g, x, y, s = 1) { // Kigali City Tower: curved glass sail
  if (!inView(g, x - 40 * s, 140 * s)) return;
  g.save(); g.translate(x, y); g.scale(s, s);
  box(g, lin(g, -30, 0, 0, 0, '#e8efe6', '#b2c5c0'), -30, -72, 32, 72); box(g, lin(g, 54, 0, 88, 0, '#c8d9d3', '#8fb0b0'), 54, -92, 34, 92);
  windowGrid(g, -27, -68, 26, 62, { seed: 5, cw: 5, ch: 4, gx: 3, gy: 5, lit: 0.9, colors: ['#6d9aa5'], alpha: 0.7 }); windowGrid(g, 57, -88, 28, 82, { seed: 9, cw: 5, ch: 4, gx: 3, gy: 5, lit: 0.9, colors: ['#55828f'], alpha: 0.7 });
  g.fillStyle = lin(g, 0, 0, 54, 0, '#eafaf6', '#8fc4d0', '#4b8397'); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -152); g.quadraticCurveTo(38, -184, 54, -224); g.lineTo(54, 0); g.fill();
  g.save(); g.clip(); for (let i = 0; i < 26; i++) box(g, 'rgba(30,70,95,.30)', 0, -i * 9, 54, 2.6); for (let i = 1; i < 5; i++) box(g, 'rgba(235,250,250,.4)', i * 11, -224, 1.4, 224); poly(g, 'rgba(255,255,245,.35)', 4, 0, 18, 0, 34, -224, 24, -224); g.restore();
  line(g, '#f5fbf6', 3, 0, -152, 20, -168, 40, -192, 54, -224); line(g, '#5d8694', 2, 54, -224, 54, -246);
  g.restore();
}
function bananaPlant(g, x, y, s, dark, mid, light, seed) {
  if (!inView(g, x - 100 * s, 200 * s)) return;
  const r = seeded(seed + 3);
  poly(g, dark, x - 6 * s, y, x - 3 * s, y - 64 * s, x + 6 * s, y - 64 * s, x + 7 * s, y); line(g, light, 1.6 * s, x - 3 * s, y - 4 * s, x - 1 * s, y - 60 * s);
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI * (0.03 + (((i * 5) % 9) / 8) * 0.94), L = (68 + r() * 26) * s, sx = x + 2 * s, sy = y - 60 * s;
    const ex = sx + Math.cos(a) * L, ey = sy + Math.sin(a) * L * 0.8 + 18 * s, mx = sx + Math.cos(a) * L * 0.5, my = sy + Math.sin(a) * L * 1.08;
    const nx = -(ey - sy) / L, ny = (ex - sx) / L, bw = 15 * s, lit = Math.cos(a) < 0.35;
    g.fillStyle = lit ? mid : dark; g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(mx + nx * bw, my + ny * bw, ex, ey); g.quadraticCurveTo(mx - nx * bw, my - ny * bw, sx, sy); g.fill();
    if (lit) { g.globalAlpha = 0.35; g.fillStyle = light; g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(mx + nx * bw * (Math.cos(a) < 0 ? 1 : -1), my + ny * bw * (Math.cos(a) < 0 ? 1 : -1), ex, ey); g.quadraticCurveTo(mx, my, sx, sy); g.fill(); g.globalAlpha = 1; }
    g.strokeStyle = light; g.lineWidth = 1.7 * s; g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(mx, my, ex, ey); g.stroke();
    g.strokeStyle = dark; g.lineWidth = 1.1 * s; g.globalAlpha = 0.5; for (let k = 3; k < 9; k++) { const t = k / 10, u = 1 - t, px = u * u * sx + 2 * u * t * mx + t * t * ex, py = u * u * sy + 2 * u * t * my + t * t * ey, q = bw * 0.6 * Math.sin(t * Math.PI); line(g, dark, 1 * s, px - nx * q, py - ny * q, px + nx * q, py + ny * q); } g.globalAlpha = 1;
  }
  if (seed % 3 === 0) { g.strokeStyle = dark; g.lineWidth = 2.4 * s; g.beginPath(); g.moveTo(x + 3 * s, y - 60 * s); g.quadraticCurveTo(x + 20 * s, y - 66 * s, x + 21 * s, y - 40 * s); g.stroke(); for (let i = 0; i < 9; i++) disc(g, i % 2 ? '#c8d85a' : '#9ab83e', x + (16 + (i % 3) * 5) * s, y - (54 - Math.floor(i / 3) * 6) * s, 3.4 * s, 4.4 * s, 0.3); disc(g, '#7a2c4a', x + 21 * s, y - 34 * s, 3.6 * s, 6 * s); }
}
function imigongo(g, x, y, w, h, s) { // Rwandan geometric relief: nested zigzags in black, white and ochre
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  box(g, '#f4e8d2', x, y, w, h);
  const cols = ['#1f1a1a', '#f4e8d2', '#a8371f', '#f4e8d2'];
  for (let i = -8; i < Math.ceil(h / s) + 8; i++) {
    g.strokeStyle = cols[((i % 4) + 4) % 4]; g.lineWidth = s * 0.98; g.lineJoin = 'miter';
    g.beginPath();
    for (let k = -1; k <= w / (s * 4) + 1; k++) { const px = x + k * s * 4; g.lineTo(px, y + i * s); g.lineTo(px + s * 2, y + i * s + s * 2); }
    g.stroke();
  }
  g.restore();
}
function kglDiamonds(g, x, y, w, h) { // imigongo of nested diamonds
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); box(g, '#f7ecd6', x, y, w, h);
  const n = Math.max(1, Math.round(w / h)), dw = w / n;
  for (let i = 0; i <= n; i++) for (const [cx, o] of [[x + (i + 0.5) * dw, 0], [x + i * dw, 1]]) for (const [k, c] of o ? [[0.62, '#a8371f'], [0.4, '#f7ecd6'], [0.2, '#1f1a1a']] : [[1, '#1f1a1a'], [0.78, '#f7ecd6'], [0.56, '#a8371f'], [0.32, '#f7ecd6'], [0.16, '#1f1a1a']]) { const a = dw * 0.5 * k, b = h * 0.5 * k; if (!o || n > 1) poly(g, c, cx - a, y + h / 2, cx, y + h / 2 - b, cx + a, y + h / 2, cx, y + h / 2 + b); }
  g.restore();
}
function kglText(g, text, x, y, size, color, font = FB, max) { g.font = size + 'px ' + font; g.textAlign = 'center'; g.fillStyle = color; g.fillText(text, x, y, max); g.textAlign = 'left'; } // label() for off-screen pictures

// --- Ingoma, the drums ---------------------------------------------
// Origin at the centre of the skin. W0: half width at the top, Ht: full height; paints the part between depths a and b
function kglDrumBody(g, W0, Ht, a, b) {
  const hw = d => W0 * (1 - 0.36 * Math.pow(d / Ht, 2.4)), sag = d => hw(d) * 0.13;
  g.save(); g.beginPath(); g.rect(-W0 * 1.3, a, W0 * 2.6, b - a); g.clip();
  const shape = () => { g.beginPath(); g.moveTo(-hw(0), 0); for (let i = 1; i <= 12; i++) g.lineTo(-hw(Ht * i / 12), Ht * i / 12); g.quadraticCurveTo(0, Ht + sag(Ht) * 1.8, hw(Ht), Ht); for (let i = 11; i >= 0; i--) g.lineTo(hw(Ht * i / 12), Ht * i / 12); g.closePath(); };
  shape(); g.fillStyle = lin(g, -W0, 0, W0, 0, '#6b3318', '#a55c2f', '#7a3d1f', '#3d1a10'); g.fill(); g.save(); g.clip();
  // hide laces, drawn tight in long zigzags round the barrel
  const n = Math.max(7, Math.round(W0 / 7)), top = 10, end = Ht - Math.max(10, W0 * 0.16), px = (u, d) => Math.sin(u * 1.45) * hw(d) / 0.9927;
  for (const [c, lw, dx] of [['rgba(40,12,6,.55)', 0.062, 2.2], ['#f1dcb4', 0.044, 0]]) {
    g.strokeStyle = c; g.lineWidth = Math.max(1.8, W0 * lw); g.lineJoin = 'round'; g.beginPath();
    for (let i = 0; i <= n * 2; i++) { const u0 = i / n - 1, u1 = (i + 1) / n - 1, dn = i % 2 === 0; for (let k = 0; k <= 5; k++) { const q = dn ? k / 5 : 1 - k / 5, d = top + (end - top) * q, u = u0 + (u1 - u0) * k / 5; g.lineTo(px(u, d) + dx, d + sag(d) * Math.cos(u * 1.45)); } }
    g.stroke();
  }
  // a painted belt on the bigger drums
  if (Ht > 96) for (const [f, th] of Ht > 150 ? [[0.42, 0.13], [0.8, 0.09]] : [[0.62, 0.17]]) {
    const d = Ht * f, t2 = Ht * th, m = Math.round(W0 / 9), pt = (u, q) => [px(u, d + t2 * q), d + t2 * q + sag(d) * Math.cos(u * 1.45)];
    const strip = (c, q0, q1) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i <= 16; i++) g.lineTo(...pt(i / 8 - 1, q0)); for (let i = 16; i >= 0; i--) g.lineTo(...pt(i / 8 - 1, q1)); g.fill(); };
    strip('#1f1512', -0.12, 1.12); strip('#f7ecd6', 0, 1);
    for (let i = 0; i < m; i++) { const u0 = i / m * 2 - 1, u1 = (i + 1) / m * 2 - 1, mid = (u0 + u1) / 2; poly(g, i % 2 ? '#1f1a1a' : '#b23a20', ...pt(u0, 1), ...pt(mid, 0.08), ...pt(u1, 1)); }
  }
  // hoops of hide at the head and the foot
  const hoop = (d, th, c1, c2) => { g.fillStyle = lin(g, -W0, 0, W0, 0, c1, '#fff6df', c1, c2); g.beginPath(); for (let i = 0; i <= 16; i++) { const u = i / 8 - 1; g.lineTo(px(u, d), d + sag(d) * Math.cos(u * 1.45)); } for (let i = 16; i >= 0; i--) { const u = i / 8 - 1; g.lineTo(px(u, d + th), d + th + sag(d + th) * Math.cos(u * 1.45) + (i % 2 ? th * 0.35 : 0)); } g.fill(); };
  hoop(-2, 6 + W0 * 0.075, '#dcc08c', '#8d6a42'); hoop(end - 2, 5 + W0 * 0.05, '#c9a26c', '#6d4a2c');
  g.fillStyle = lin(g, -W0, 0, W0, 0, 'rgba(255,226,160,.42)', 'rgba(255,220,150,.10)', 'rgba(40,10,20,0)', 'rgba(35,8,22,.5)'); g.fillRect(-W0 * 1.2, -W0 * 0.2, W0 * 2.4, Ht + W0 * 0.5);
  g.restore(); g.restore();
}
function kglDrumSkin(g, W0, dip) { // the head: pale cowhide, darkened where it is played
  const ry = W0 * 0.15 + 3;
  disc(g, '#6d4a2c', 0, 1.5, W0 + 3, ry + 3); disc(g, '#fff3d2', 0, -0.5, W0 + 1.5, ry + 1.6); disc(g, lin(g, -W0, 0, W0, 0, '#fffbee', '#f6e3bb', '#d8b984'), 0, 0.5, W0 - 3, ry - 1);
  g.save(); g.beginPath(); g.ellipse(0, 0.5, W0 - 3, ry - 1, 0, 0, TAU); g.clip();
  for (const [x, y, a, b, q] of [[-0.62, -0.3, 0.2, 0.32, 0.4], [0.7, 0.2, 0.17, 0.4, -0.3], [0.3, -0.72, 0.16, 0.2, 0.1], [-0.3, 0.75, 0.14, 0.22, 0]]) disc(g, 'rgba(150,86,46,.42)', x * W0, y * ry, a * W0, b * ry, q);
  g.save(); g.scale(1, ry / W0); disc(g, rad(g, 0, dip * 3, W0 * 0.62, `rgba(120,64,34,${0.42 + dip * 0.03})`, 'rgba(120,64,34,0)'), 0, 0, W0 * 0.62); g.restore();
  g.restore();
}
// Neighbouring pads belong to one drum: how many tiles wide it is, and where it starts
function kglDrumAt(c, r) { const R = kglRowsOf(); let a = c, b = c; while (R[r][a - 1] === '7') a--; while (R[r][b + 1] === '7') b++; return [a, b - a + 1]; }
function kglRowsOf() { return CITIES[ROUTE.indexOf('kigali')].rows; }
const KGL_DRUM = { 1: { w: 34, h: 42 }, 2: { w: 71, h: 150 }, 3: { w: 104, h: 0 } }; // giants reach the valley floor
const kglDrumHt = (n, row) => n === 3 ? 832 - row * T - 22 : n === 2 && kglRowsOf()[row + 1][26] === '1' && row === 10 ? 46 : KGL_DRUM[n].h;
const kglHits = {}; // when each drum last sounded (for show only)
const kglBeat = { at: -999, x: 0, y: 0 };
function kglDrumLive(g, col, row, n, squash, t) {
  const W0 = KGL_DRUM[n].w, Ht = kglDrumHt(n, row), live = 42, since = levelClock - (kglHits[col] === undefined ? -999 : kglHits[col]);
  const body = sprite('kglDrum' + n + '_' + Ht, W0 * 2 + 40, live + 40, q => { q.translate(0, -live / 2); kglDrumBody(q, W0, Ht, -30, live + 0.5); });
  const wob = since >= 0 && since < 40 ? Math.sin(since * 0.62) * Math.exp(-since * 0.11) : 0, k = squash * 0.2;
  g.save(); g.translate(0, 0); g.scale(1 + squash * 0.05, 1 - k);
  putSprite(g, body, 0, -live / 2);
  g.translate(0, -live + wob * 3 + squash * 5);
  const skin = sprite('kglSkin' + n, W0 * 2 + 20, W0 * 0.4 + 30, q => kglDrumSkin(q, W0, 0)); putSprite(g, skin, 0, 0);
  if (squash > 0.05) { g.globalAlpha = squash * 0.5; disc(g, '#7a4526', 0, 3, W0 * 0.55, W0 * 0.07 + 3); g.globalAlpha = 1; }
  g.restore();
  if (since >= 0 && since < 34) { // the ring you can see
    const a = 1 - since / 34, q = since / 34;
    g.lineWidth = 5 * a + 1; g.strokeStyle = `rgba(255,244,196,${a * 0.9})`; g.beginPath(); g.ellipse(0, -live, W0 + 10 + q * 90, W0 * 0.15 + 5 + q * 26, 0, 0, TAU); g.stroke();
    g.lineWidth = 3 * a + 1; g.strokeStyle = `rgba(255,205,110,${a * 0.8})`; g.beginPath(); g.ellipse(0, -live, W0 + q * 44, W0 * 0.15 + q * 12, 0, 0, TAU); g.stroke();
    for (const m of [-1, 1]) for (let i = 0; i < 2; i++) { g.lineWidth = 3.4; g.strokeStyle = `rgba(255,250,220,${a * (0.8 - i * 0.3)})`; g.beginPath(); g.arc(m * W0 * 0.55, -live - 8, 18 + q * 46 + i * 15, m < 0 ? Math.PI * 1.08 : -Math.PI * 0.42, m < 0 ? Math.PI * 1.42 : -Math.PI * 0.08); g.stroke(); }
  } else { // resting drums shimmer now and then, to say "jump on me"
    const s = ((t * 0.012 + parseInt(col) * 0.37) % 1.6); if (s < 0.5) { g.globalAlpha = Math.sin(s / 0.5 * Math.PI) * 0.8; g.strokeStyle = '#fffbe4'; g.lineWidth = 3; g.beginPath(); g.ellipse(0, -live, W0 - 5, W0 * 0.15, 0, Math.PI * (1 + s * 1.2), Math.PI * (1.32 + s * 1.2)); g.stroke(); g.globalAlpha = 1; }
  }
}
function kglDrumSound(n, combo) { // skin and body: a falling tone with a slap on top; small drums sing, big ones rumble
  if (typeof audioCtx === 'undefined' || !audioCtx || muted) return;
  const out = soundOut(); if (!out) return;
  try {
    const t = audioCtx.currentTime, f = { 1: 174.6, 2: 130.8, 3: 87.3 }[n] * [1, 1.122, 1.26, 1.498, 1.682, 2][Math.min(5, combo)];
    const o3 = f * { 1: 4, 2: 5, 3: 8 }[n]; // an overtone and a slap of the palm, so that phones without bass still hear the drum
    for (const [type, a, b, v, len] of [['sine', f * 1.9, f, 0.3, 0.42], ['triangle', f * 3.1, f * 1.5, 0.1, 0.12], ['sine', o3 * 1.15, o3, 0.13, 0.3]]) {
      const o = audioCtx.createOscillator(), q = audioCtx.createGain(); o.type = type;
      o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + 0.05);
      q.gain.setValueAtTime(v, t); q.gain.exponentialRampToValueAtTime(0.001, t + len);
      o.connect(q); q.connect(out); o.start(t); o.stop(t + len + 0.02);
    }
    if (!kglDrumSound.skin) { kglDrumSound.skin = audioCtx.createBuffer(1, Math.floor(audioCtx.sampleRate * 0.12), audioCtx.sampleRate); const d = kglDrumSound.skin.getChannelData(0); for (let i = 0, s = 7; i < d.length; i++) { s = s * 16807 % 2147483647; d[i] = (s / 1073741824 - 1) * Math.exp(-i / d.length * 7); } }
    const slap = audioCtx.createBufferSource(), band = audioCtx.createBiquadFilter(), g = audioCtx.createGain();
    slap.buffer = kglDrumSound.skin; band.type = 'bandpass'; band.frequency.value = { 1: 1900, 2: 1350, 3: 950 }[n]; band.Q.value = 0.8; g.gain.value = { 1: 0.4, 2: 0.55, 3: 0.75 }[n];
    slap.connect(band); band.connect(g); g.connect(out); slap.start(t);
  } catch (e) { /* silence is fine */ }
}

// --- People and animals ----------------------------------------------
const KGL_SKIN = ['#7a4a2e', '#633820', '#8a5636', '#54301e'];
// Tea picker with a basket on the back; origin at the feet, about 86 tall, facing right
function kglPicker(g, i, t) {
  const sk = KGL_SKIN[i % 4], [dress, trim, scarf] = [['#e0912f', '#7a2c4a', '#c8323c'], ['#2f8f9a', '#f2d16a', '#f0b23a'], ['#b83a5a', '#ffe0a8', '#3a7fb0'], ['#5b8f3a', '#fff0c8', '#e4643a']][i % 4], sw = Math.sin(t * 0.05 + i * 2);
  g.lineCap = g.lineJoin = 'round';
  line(g, sk, 5, -4, -14, -5, -1); line(g, sk, 5, 5, -14, 6, -1); disc(g, '#3a2430', -3, 0, 6, 2.6); disc(g, '#3a2430', 8, 0, 6, 2.6);
  g.save(); g.rotate(0.05 + sw * 0.025);
  // basket
  g.fillStyle = lin(g, -30, 0, -8, 0, '#e8c078', '#b98542', '#8a5a2a'); g.beginPath(); g.moveTo(-29, -58); g.lineTo(-9, -58); g.lineTo(-11, -28); g.quadraticCurveTo(-19, -23, -25, -29); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(90,50,20,.55)'; g.lineWidth = 1.3; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(-28 + k, -52 + k * 7); g.quadraticCurveTo(-18, -49 + k * 7, -9.5, -52 + k * 7); g.stroke(); }
  for (const [a, b] of [[-26, -60], [-21, -63], [-15, -62], [-11, -60], [-18, -59]]) disc(g, a % 2 ? '#8fd05a' : '#5aa845', a, b, 4.6, 3.6);
  // dress and wrap
  g.fillStyle = lin(g, -12, 0, 14, 0, dress, dress, alphaHex('#2a0e20', 0.9)); g.fillStyle = dress; g.beginPath(); g.moveTo(-8, -60); g.quadraticCurveTo(-13, -36, -13, -12); g.quadraticCurveTo(1, -8, 14, -12); g.quadraticCurveTo(12, -40, 8, -60); g.closePath(); g.fill();
  g.fillStyle = trim; g.beginPath(); g.moveTo(-12, -38); g.lineTo(12, -38); g.lineTo(14, -14); g.quadraticCurveTo(1, -10, -13, -14); g.closePath(); g.fill();
  for (let k = 0; k < 5; k++) disc(g, dress, -9 + k * 5, -25 + (k % 2) * 7, 2.2);
  g.globalAlpha = 0.22; g.fillStyle = '#2a0e20'; g.beginPath(); g.moveTo(3, -60); g.lineTo(8, -60); g.quadraticCurveTo(12, -40, 14, -12); g.lineTo(5, -10); g.closePath(); g.fill(); g.globalAlpha = 1;
  // head and scarf
  line(g, sk, 7, 1, -62, 2, -68); disc(g, sk, 4, -75, 9, 10); g.fillStyle = scarf; g.beginPath(); g.moveTo(-7, -72); g.quadraticCurveTo(-8, -88, 5, -87); g.quadraticCurveTo(14, -86, 13, -78); g.quadraticCurveTo(4, -82, -7, -72); g.fill(); disc(g, scarf, -9, -76, 5, 4); line(g, 'rgba(255,255,255,.45)', 1.6, -4, -80, 6, -84.5);
  disc(g, '#1c1018', 9.6, -75, 1.3, 1.6); g.strokeStyle = '#3a1a14'; g.lineWidth = 1.4; g.beginPath(); g.arc(8.4, -71.5, 3, 0.2, 1.5); g.stroke();
  // arms reach for the leaves in turn
  for (const m of [0, 1]) { const q = Math.sin(t * 0.09 + i * 1.7 + m * Math.PI); line(g, m ? sk : KGL_SKIN[(i + 1) % 4], 5.4, 4, -56, 14 + m * 2, -46 + q * 4, 24 + m, -41 + q * 7); disc(g, '#7cc850', 26 + m, -42 + q * 7, 3.4, 2.6); }
  g.restore();
}
// Intore dancer: long sisal mane, crossed beads, spear and small shield; origin at the feet, about 96 tall
function kglIntore(g, i, t, joy) {
  const sk = KGL_SKIN[(i + 1) % 4], b = t * (joy ? 0.2 : 0.11) + i * Math.PI, st = Math.sin(b), up = Math.max(0, Math.sin(b * 2)) * (joy ? 9 : 4), toss = Math.sin(b + 0.7) * (joy ? 1 : 0.6);
  g.lineCap = g.lineJoin = 'round'; g.save(); g.translate(0, -up);
  // legs with ankle bells, one knee high
  for (const m of [-1, 1]) { const k = Math.max(0, st * m) * 9; line(g, sk, 6.4, m * 5, -30, m * 9, -16 - k, m * 7, -3 - k); disc(g, '#ffd76a', m * 7.4, -7 - k, 5, 2.4); disc(g, sk, m * 9, -2 - k, 6, 2.6); }
  // body, wrap, beads
  line(g, sk, 16, 0, -56, 0, -38); g.fillStyle = '#c4302e'; g.beginPath(); g.moveTo(-10, -44); g.lineTo(10, -44); g.lineTo(13, -20); g.quadraticCurveTo(0, -15, -13, -20); g.closePath(); g.fill();
  for (let k = 0; k < 6; k++) disc(g, '#fff4dc', -9 + k * 3.6, -24 - (k % 2) * 6, 1.6); box(g, '#fff4dc', -10.5, -46, 21, 4, 2);
  line(g, '#fdfdfd', 3, -8, -62, 7, -44); line(g, '#3a86c8', 1.4, -8, -62, 7, -44); line(g, '#fdfdfd', 3, 8, -62, -7, -44); line(g, '#c4302e', 1.4, 8, -62, -7, -44);
  // arms
  line(g, sk, 5.4, -7, -60, -19, -60 - st * 6, -25, -70 - st * 9); g.save(); g.translate(-26, -70 - st * 9); g.rotate(-0.25); disc(g, '#6b3a20', 0, 0, 7, 12); disc(g, '#fff0d0', 0, 0, 5, 9.6); poly(g, '#1f1a1a', -4.4, 0, 0, -7, 4.4, 0, 0, 7); poly(g, '#b23a20', -2, 0, 0, -3.4, 2, 0, 0, 3.4); g.restore();
  line(g, sk, 5.4, 7, -60, 19, -64 + st * 5, 24, -74 + st * 8); g.save(); g.translate(24, -75 + st * 8); g.rotate(0.16 + st * 0.1); line(g, '#7a4a26', 2.6, 0, 30, 0, -30); poly(g, '#e8eef0', -3.4, -29, 0, -42, 3.4, -29); g.restore();
  // mane, thrown from side to side
  g.translate(0, -70);
  for (const [c, w, L] of [['#c99a44', 4.2, 1], ['#f3dc9a', 2.4, 0.94], ['#fff3c8', 1.2, 0.8]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (let k = 0; k < 11; k++) { const a = -Math.PI * (0.98 - k * 0.096), x = Math.cos(a) * 9, y = Math.sin(a) * 9 - 5, d = toss * 22; g.moveTo(x, y); g.quadraticCurveTo(x * 2.6 - d * 0.5, y * 2.1 - 6 * L, x * 2.9 - d - 0, y + (22 + (k % 3) * 5) * L); } g.stroke(); }
  disc(g, sk, 0, -4, 8.6, 10); box(g, '#fff4dc', -8.6, -12, 17.2, 4, 2); for (let k = 0; k < 4; k++) disc(g, k % 2 ? '#3a86c8' : '#c4302e', -6 + k * 4, -10, 1.3);
  disc(g, 'rgba(255,214,170,.28)', -2.6, -5, 4.6, 5.4); for (const m of [-1, 1]) { disc(g, '#1c1018', m * 3.2, -4.2, 1.2, 1.5); line(g, '#2a140e', 1.2, m * 4.6, -7.2, m * 2, -7.4); } g.strokeStyle = '#2e130d'; g.lineWidth = 1.4; g.beginPath(); g.arc(0, -1.4, 3, 0.35, Math.PI - 0.35); g.stroke();
  g.restore();
}
// Grey crowned crane, standing; origin at the feet, about 96 tall
function kglCrane(g, t, seed) {
  const bow = Math.max(0, Math.sin(t * 0.016 + seed)) * 0.3; g.lineCap = g.lineJoin = 'round';
  line(g, '#2f343c', 3, -3, -40, -4, -20, -3, 0); line(g, '#2f343c', 3, 5, -40, 6, -21, 5, 0); line(g, '#2f343c', 2.4, -3, 0, 5, 1); line(g, '#2f343c', 2.4, 5, 0, 13, 1);
  g.fillStyle = lin(g, 0, -62, 0, -32, '#aab6c0', '#6d7a86'); g.beginPath(); g.moveTo(16, -54); g.quadraticCurveTo(2, -66, -18, -52); g.quadraticCurveTo(-32, -40, -36, -28); g.quadraticCurveTo(-10, -30, 8, -36); g.quadraticCurveTo(18, -42, 16, -54); g.fill();
  g.fillStyle = '#fbfaf3'; g.beginPath(); g.moveTo(6, -54); g.quadraticCurveTo(-12, -56, -24, -42); g.quadraticCurveTo(-6, -36, 6, -42); g.fill(); poly(g, '#8a3a24', -22, -44, -40, -26, -28, -34, -34, -20, -16, -38); poly(g, '#e3b84a', -20, -40, -32, -26, -14, -36);
  g.save(); g.translate(14, -52); g.rotate(bow); g.strokeStyle = '#8b98a4'; g.lineWidth = 6.5; g.beginPath(); g.moveTo(-3, 2); g.quadraticCurveTo(10, -14, 7, -32); g.stroke(); g.strokeStyle = '#b9c4cc'; g.lineWidth = 2; g.beginPath(); g.moveTo(-3, 0); g.quadraticCurveTo(8, -14, 5, -30); g.stroke();
  g.strokeStyle = '#f0c23a'; g.lineWidth = 1.5; g.beginPath(); for (let i = 0; i < 11; i++) { const a = -Math.PI * (0.3 + i * 0.062); g.moveTo(4, -40); g.lineTo(4 + Math.cos(a) * 17, -41 + Math.sin(a) * 17); } g.stroke(); for (let i = 0; i < 11; i++) { const a = -Math.PI * (0.3 + i * 0.062); disc(g, '#ffe27a', 4 + Math.cos(a) * 17, -41 + Math.sin(a) * 17, 1.2); }
  disc(g, '#20242b', 8, -38, 7, 6); disc(g, '#fff', 6.4, -35.6, 4, 3.4); disc(g, '#d8323c', 9, -30.6, 1.8, 3); disc(g, '#e8f0f4', 10.6, -39, 1.7); disc(g, '#111', 11, -39, 0.9); poly(g, '#3a4048', 13, -40, 25, -35.6, 13, -35); g.restore();
}
// Inyambo, the long-horned royal cattle; origin at the feet, about 120 tall with horns
function kglInyambo(g, t, seed) {
  const nod = Math.sin(t * 0.022 + seed) * 0.07, tail = Math.sin(t * 0.05 + seed); g.lineCap = g.lineJoin = 'round';
  for (const [x, c] of [[-34, '#5e2616'], [22, '#5e2616'], [-27, '#7e3820'], [30, '#7e3820']]) { line(g, c, 7, x, -34, x + 1, -4); box(g, '#2a1512', x - 4, -6, 10, 6, 2); }
  line(g, '#7e3820', 3, -42, -58, -49 + tail * 3, -38, -47 + tail * 6, -20); disc(g, '#3a1a14', -47 + tail * 6, -16, 3, 7);
  g.fillStyle = lin(g, 0, -72, 0, -26, '#b85c34', '#8a3f24', '#5e2616'); g.beginPath(); g.moveTo(-42, -60); g.quadraticCurveTo(-10, -68, 22, -66); g.quadraticCurveTo(40, -70, 44, -58); g.quadraticCurveTo(46, -36, 32, -30); g.quadraticCurveTo(-6, -22, -36, -32); g.quadraticCurveTo(-48, -44, -42, -60); g.fill();
  g.save(); g.clip(); disc(g, 'rgba(255,236,205,.85)', -12, -32, 18, 9, 0.2); disc(g, 'rgba(255,236,205,.7)', 16, -62, 12, 6); g.restore(); line(g, 'rgba(255,220,170,.6)', 2.4, -38, -60, 0, -65.5, 36, -65);
  g.save(); g.translate(42, -60); g.rotate(nod); poly(g, '#8a3f24', -8, -4, 14, -16, 20, -2, 4, 16);
  for (const [m, c, c2] of [[0.75, '#cdbb9a', '#8a7a62'], [1, '#fbf1d8', '#c9b48c']]) { g.strokeStyle = c2; g.lineWidth = 8 * m; g.beginPath(); g.moveTo(16, -18); g.bezierCurveTo(m === 1 ? -2 : 34, -26, m === 1 ? -20 : 54, -54, m === 1 ? -6 : 42, -82); g.stroke(); g.strokeStyle = c; g.lineWidth = 5 * m; g.stroke(); }
  g.fillStyle = lin(g, 10, 0, 36, 0, '#a84e2c', '#8a3f24'); g.beginPath(); g.moveTo(8, -18); g.quadraticCurveTo(24, -24, 28, -10); g.lineTo(38, 8); g.quadraticCurveTo(36, 15, 27, 12); g.quadraticCurveTo(12, 6, 8, -18); g.fill(); disc(g, '#f3d9bb', 34, 9, 5, 4.4, 0.5); disc(g, '#3a1a14', 36, 8, 1.2); disc(g, '#1c1018', 23, -9, 2.2, 2.4); disc(g, '#fff', 23.7, -9.8, 0.8); g.fillStyle = '#8a3f24'; g.beginPath(); g.ellipse(6, -14, 9, 4, -0.3 + nod, 0, TAU); g.fill();
  for (let i = 0; i < 6; i++) disc(g, i % 2 ? '#fff' : '#3a86c8', 2 + i * 1.6, 2 + i * 2.2 - 4, 2); g.restore();
}
// Moto-taxi with driver and passenger, helmets on; origin on the road, facing right
function kglMoto(g, i, t) {
  const [bike, vest, dress] = [['#c4302e', '#f0c23a', '#3a7fb0'], ['#2f7fc0', '#4fb35a', '#d8643a'], ['#2a2f3c', '#f0c23a', '#b83a7a']][i % 3], w = t * 0.35 + i, sk = KGL_SKIN[i % 4]; g.lineCap = g.lineJoin = 'round';
  disc(g, 'rgba(10,20,20,.25)', 0, 1, 50, 5);
  for (const x of [-29, 30]) { disc(g, '#1d1a22', x, -13, 13.5); disc(g, '#8d95a2', x, -13, 8.6); disc(g, '#2c2a34', x, -13, 7); g.strokeStyle = '#c9d0d8'; g.lineWidth = 1.4; g.beginPath(); for (let k = 0; k < 3; k++) { const a = w + k * Math.PI / 3; g.moveTo(x - Math.cos(a) * 8, -13 - Math.sin(a) * 8); g.lineTo(x + Math.cos(a) * 8, -13 + Math.sin(a) * 8); } g.stroke(); }
  line(g, '#5a6270', 4, 30, -13, 20, -44); line(g, '#5a6270', 3, 17, -47, 26, -51); line(g, '#3a3f4a', 5, -29, -13, -4, -18, 16, -34); box(g, '#8d95a2', -8, -24, 17, 11, 4); line(g, '#b9c2cc', 4, 2, -14, -34, -10);
  g.fillStyle = bike; g.beginPath(); g.moveTo(-34, -32); g.lineTo(-2, -31); g.quadraticCurveTo(8, -44, 20, -40); g.lineTo(14, -28); g.quadraticCurveTo(-6, -22, -32, -26); g.closePath(); g.fill(); line(g, 'rgba(255,255,255,.55)', 2, 2, -36, 14, -38); box(g, '#1d1a22', -33, -36, 32, 5, 2.5); disc(g, '#fff6c8', 24, -41, 4);
  // passenger
  line(g, dress, 8, -21, -38, -12, -30, -12, -20); line(g, dress, 13, -21, -56, -20, -40); line(g, sk, 5, -19, -56, -8, -48); line(g, KGL_SKIN[(i + 2) % 4], 5, -20, -62, -20, -64); disc(g, KGL_SKIN[(i + 2) % 4], -18, -70, 7, 7.6); g.fillStyle = '#e8edf2'; g.beginPath(); g.arc(-19, -72, 9, Math.PI * 0.86, Math.PI * 1.98); g.closePath(); g.fill();
  // driver
  line(g, '#2c3350', 8, -5, -38, 6, -29, 3, -18); line(g, vest, 14, -4, -57, -5, -41); line(g, 'rgba(255,255,255,.75)', 2.4, -10, -50, 3, -50); line(g, sk, 5, -1, -57, 11, -52, 20, -48); disc(g, sk, 1, -71, 7, 7.6); g.fillStyle = bike; g.beginPath(); g.arc(0, -73, 9.4, Math.PI * 0.86, Math.PI * 1.98); g.closePath(); g.fill(); line(g, 'rgba(255,255,255,.6)', 1.8, -6, -78, 0, -81); line(g, '#1d1a22', 1.6, 2, -70, 7, -70);
}
function kglWalker(g, i, t) { // someone out for a morning walk, umbrella up against the sun
  const sk = KGL_SKIN[i % 4], [top, low, um] = [['#f4f0e4', '#2f4a80', '#e4643a'], ['#e4b13a', '#7a2c4a', '#3aa0a8'], ['#3a8f6a', '#e8dcc0', '#b83a5a']][i % 3], k = Math.sin(t * 0.12 + i) * 6; g.lineCap = g.lineJoin = 'round';
  line(g, low, 7, 0, -36, k, -3); line(g, low, 7, 0, -36, -k, -3); disc(g, '#241a22', k + 2, -1, 6, 2.6); disc(g, '#241a22', -k + 2, -1, 6, 2.6); line(g, top, 16, 0, -58, 0, -40); if (i % 2) poly(g, low, -9, -42, 9, -42, 13, -16, -13, -16);
  line(g, sk, 5, 2, -59, 11, -50, 11, -64); line(g, '#4a3a44', 2, 11, -56, 9, -96); disc(g, sk, 1, -74, 8, 9); disc(g, '#1c1216', -1, -79, 8, 6); g.fillStyle = um; g.beginPath(); g.moveTo(-26, -88); g.quadraticCurveTo(-20, -112, 9, -113); g.quadraticCurveTo(38, -112, 44, -88); for (let q = 4; q > 0; q--) g.quadraticCurveTo(-26 + q * 17.5 - 9, -95, -26 + (q - 1) * 17.5, -88); g.fill(); g.fillStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.moveTo(-26, -88); g.quadraticCurveTo(-20, -112, 9, -113); g.quadraticCurveTo(-6, -104, -8, -88); g.fill();
}
// A mountain gorilla having breakfast among the leaves; origin at the ground, about 84 tall
function kglGorilla(g, t) {
  const a = Math.sin(t * 0.045), chew = Math.sin(t * 0.18) * 0.8; g.lineCap = g.lineJoin = 'round';
  disc(g, '#4c5a62', 0, -30, 33, 34); disc(g, '#5d6c74', -7, -36, 24, 27); disc(g, '#8a979c', -14, -30, 12, 20, 0.2);
  line(g, '#4c5a62', 15, -22, -46, -34, -20, -24, -4); disc(g, '#3d484f', -21, -3, 9, 6); disc(g, '#3d484f', 16, -4, 13, 7); disc(g, '#3d484f', -4, -3, 12, 6);
  g.save(); g.translate(8, -64); g.rotate(a * 0.05); disc(g, '#4c5a62', -2, -6, 19, 20); disc(g, '#4c5a62', -5, -21, 12, 11); disc(g, '#6c7a82', 5, -2, 13, 13); disc(g, '#556169', 7, -9, 12, 4.4); for (const x of [2, 11]) { disc(g, '#1c1f26', x, -5, 2, 2.2); disc(g, '#fff', x + 0.6, -5.8, 0.7); } disc(g, '#2f373d', 8, 2, 4.6, 2.8); g.strokeStyle = '#2f373d'; g.lineWidth = 1.8; g.beginPath(); g.arc(8, 5 + chew * 0.4, 5, 0.3, Math.PI - 0.5); g.stroke(); disc(g, '#4c5a62', -18, -4, 4, 5); g.restore();
  line(g, '#5d6c74', 13, 20, -44, 38, -30 - a * 3, 24, -50 - a * 4); line(g, '#3f8a48', 3, 24, -50 - a * 4, 34, -78 - a * 5); for (let i = 0; i < 6; i++) disc(g, i % 2 ? '#8fd05a' : '#5aa845', 26 + i * 1.8 + (i % 2 ? 7 : -5), -56 - a * 4 - i * 4.4, 7, 3.4, i % 2 ? -0.5 : 0.6); disc(g, '#3d484f', 24, -50 - a * 4, 6, 5);
}
// A golden monkey on a branch, tail swinging; origin where it sits, about 50 tall
function kglMonkey(g, t, seed) {
  const s = Math.sin(t * 0.05 + seed), look = Math.sin(t * 0.017 + seed) > 0.3 ? 1 : -1; g.lineCap = g.lineJoin = 'round';
  g.strokeStyle = '#6b5342'; g.lineWidth = 9; g.beginPath(); g.moveTo(-96, 22); g.quadraticCurveTo(-30, 2, 74, 0); g.stroke(); line(g, 'rgba(255,226,170,.4)', 2, -70, 11, -20, 1, 50, -3); for (let i = 0; i < 5; i++) { disc(g, '#2f7a4c', 44 + i * 9, (i % 2 ? 7 : -8), 11, 5, i % 2 ? 0.5 : -0.5); disc(g, '#6fb85a', 42 + i * 9, (i % 2 ? 6 : -9), 7, 2.6, i % 2 ? 0.5 : -0.5); }
  g.strokeStyle = '#3a3138'; g.lineWidth = 5; g.beginPath(); g.moveTo(-8, -6); g.bezierCurveTo(-26, 8, -14 + s * 10, 34, -22 + s * 15, 48); g.stroke();
  disc(g, '#c9762c', 0, -16, 14, 17); disc(g, '#f0a848', -3, -20, 9, 12); line(g, '#3a3138', 6, 8, -20, 15, -6); line(g, '#3a3138', 6, -6, -4, 6, 0); line(g, '#3a3138', 6, 6, -4, 14, 1);
  g.save(); g.translate(1, -37); g.scale(look, 1); disc(g, '#3a3138', 0, -1, 12, 11.5); disc(g, '#e89a3e', -5, 3, 7, 7); disc(g, '#e89a3e', 8, 4, 5, 6); disc(g, '#6d6a78', 3, 1.5, 7.4, 7.6); for (const x of [0.4, 6]) { disc(g, '#fff', x, -0.6, 2.2); disc(g, '#1c1018', x + 0.4, -0.4, 1.3); } disc(g, '#4a4654', 4, 4.6, 3.4, 2.4); g.restore();
}

// --- The ground --------------------------------------------------------
// One continuous hillside of red laterite, cut into terraces; in town it is held by stone walls and paved.
function kglGround(g, x0, x1, y, r, h) {
  const last = kglRowsOf()[0].length - 1, c0 = Math.max(0, Math.round(x0 / T)), c1 = Math.min(last, Math.round(x1 / T) - 1), wide = x1 - x0 > 3000; // the title screen lays one long lawn
  const L = c0 === 0 || wide ? y : kglTop(c0 - 1) * T, R = c1 === last || wide ? y : kglTop(c1 + 1) * T, town = c0 >= KGL_CITY, bottom = y + h;
  const rl = L > y ? 15 : 0, rr = R > y ? 15 : 0, v = g.view, a = v ? Math.max(x0 - 2, v.x - 40) : x0, b = v ? Math.min(x1 + 2, v.x + v.w + 40) : x1;
  const e0 = L < y ? x0 - 1.5 : x0, e1 = R < y ? x1 + 1.5 : x1; // tuck in under a taller neighbour, so no hairline shows at any scale
  g.save(); g.beginPath(); g.moveTo(e0, bottom); g.lineTo(e0, y + 2 + rl); if (rl) g.quadraticCurveTo(x0, y + 2, x0 + rl, y + 2); else g.lineTo(e0, y + 2); g.lineTo(e1 - rr, y + 2); if (rr) g.quadraticCurveTo(x1, y + 2, x1, y + 2 + rr); g.lineTo(e1, bottom); g.closePath(); g.clip();
  const deep = Math.max(960, bottom); g.fillStyle = lin(g, 0, deep - 520, 0, deep, '#b9633b', '#8f4630', '#4a2026'); g.fillRect(a, y, b - a, h); g.fillStyle = lin(g, 0, y, 0, y + 170, 'rgba(236,140,84,.62)', 'rgba(224,122,72,.28)', 'rgba(210,110,70,0)'); g.fillRect(a, y, b - a, 170);
  // strata run on from terrace to terrace
  for (let yy = 486, j = 0; yy < bottom; yy += 31, j++) if (yy > y + 34) { g.globalAlpha = 0.3; g.strokeStyle = j % 2 ? '#e8a46c' : '#451b1e'; g.lineWidth = 3 + (j % 3) * 2; g.beginPath(); for (let x = Math.floor(a / 24) * 24; x <= b + 24; x += 24) g.lineTo(x, yy + Math.sin(x * 0.011 + j * 1.7) * 9); g.stroke(); }
  g.globalAlpha = 1;
  for (let j = Math.ceil((y + 48) / 54); j * 54 < bottom; j++) kglEach(g, x0, x1, 71, 40, (x, k) => { // pebbles
    const q = kglHash(k * 1.3 + j * 57.3); if (q < 0.42) return; const px = x + q * 50, py = j * 54 + kglHash(k + j * 9) * 30, s = 4 + (q - 0.4) * 12; if (px - s < x0 + 6 || px + s > x1 - 6) return;
    disc(g, 'rgba(50,16,20,.55)', px + 1, py + 2.6, s * 1.3, s * 0.92); disc(g, '#c98a64', px, py, s * 1.2, s * 0.8); disc(g, '#f0c39a', px - s * 0.35, py - s * 0.25, s * 0.55, s * 0.3);
  });
  if (town) { // fitted volcanic stone, as in every Kigali street
    box(g, '#6b5850', a, y + 18, b - a, 118);
    for (let j = 0; j < 4; j++) kglEach(g, x0 - 60, x1, 46, 60, (x, k) => {
      const q = kglHash(k * 3.1 + j * 17.7), z = kglHash(k * 3.1 + j * 17.7 + 3.1) * 14, z0 = kglHash(k * 3.1 + j * 17.7) * 14, px = x + (j % 2) * 23 + 2 + z0, py = y + 22 + j * 28, w = 42 + z - z0, hh = 25, e = 3 + q * 5, c = ['#b5a596', '#c9b7a2', '#9b8c84', '#bcab98', '#a8938a'][Math.floor(q * 5)];
      g.fillStyle = c; g.beginPath(); g.moveTo(px + e, py); g.lineTo(px + w - 4 - q * 6, py + 1); g.quadraticCurveTo(px + w, py + 3, px + w - q * 3, py + hh * 0.55); g.lineTo(px + w - e, py + hh); g.lineTo(px + 4 + q * 5, py + hh - 1); g.quadraticCurveTo(px - 1, py + hh - 4, px + q * 3, py + 6); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(255,240,215,.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(px + q * 3 + 1, py + 10); g.lineTo(px + e + 1, py + 2); g.lineTo(px + w - 9, py + 2.4); g.stroke();
    });
    g.fillStyle = lin(g, 0, y + 14, 0, y + 150, 'rgba(40,20,30,.32)', 'rgba(40,18,30,.04)', 'rgba(40,18,30,.34)', 'rgba(40,18,30,0)'); g.fillRect(a, y + 14, b - a, 136);
  }
  // light from the left, shade on the right; a taller neighbour throws a little shadow
  const side = (x, m, w, y0, y1, c0, c1) => { if (!inView(g, x - w, w * 2)) return; g.fillStyle = lin(g, x, 0, x + m * w, 0, c0, c1); const fade = 72, e = Math.max(y0, y1 - fade); g.fillRect(Math.min(x, x + m * w), y0, w, e - y0); for (let i = 0; i < 9; i++) { g.globalAlpha = 1 - (i + 0.5) / 9; g.fillRect(Math.min(x, x + m * w), e + i * fade / 9, w, fade / 9); } g.globalAlpha = 1; };
  const pitL = c0 > 0 && kglTop(c0 - 1) === 14, pitR = c1 < last && kglTop(c1 + 1) === 14;
  if (rl) side(x0, 1, 30, y, pitL ? bottom : L + 34, 'rgba(255,214,150,.6)', 'rgba(255,200,130,0)');
  if (rr) side(x1, -1, 44, y, pitR ? bottom : R + 40, 'rgba(38,10,28,.58)', 'rgba(38,10,28,0)');
  if (L < y) side(x0, 1, 60, y, y + 96, 'rgba(38,10,28,.46)', 'rgba(38,10,28,0)');
  g.restore();
  if (town) kglKerb(g, x0, x1, y, L, R); else {
    const tea = c0 < 48, cols = tea ? ['#226b3a', '#46a548', '#a6dd62'] : ['#2a6f38', '#55a344', '#b4dd62'];
    // hanging fringe
    const fringe = (c, d, sd) => { g.fillStyle = c; g.beginPath(); g.moveTo(x0 - (rl ? 5 : 0), y + 7); if (rl) g.quadraticCurveTo(x0 - 4, y - 2, x0 + 10, y - 2); else g.lineTo(x0, y - 2); g.lineTo(x1 - (rr ? 10 : 0), y - 2); if (rr) g.quadraticCurveTo(x1 + 4, y - 2, x1 + 5, y + 7); else g.lineTo(x1, y - 2); const s0 = Math.ceil((x1 + (rr ? 5 : 0)) / 13); g.lineTo(x1 + (rr ? 5 : 0), y + 8); for (let k = s0 - 1; k * 13 > x0; k--) { if (v && (k * 13 < v.x - 60 || k * 13 > v.x + v.w + 60)) continue; const q = kglHash(k * 1.9 + sd); g.lineTo(k * 13 + 6, y + d * (0.75 + q * 0.7)); g.lineTo(k * 13, y + d * 0.42); } g.lineTo(x0 - (rl ? 5 : 0), y + 9); g.closePath(); g.fill(); };
    fringe(cols[0], 30, 1); fringe(cols[1], 19, 5); box(g, cols[2], Math.max(a, x0 + (rl ? 6 : 0)), y - 2, Math.min(b, x1 - (rr ? 6 : 0)) - Math.max(a, x0 + (rl ? 6 : 0)), 4, 2);
    kglGrass(g, x0 + 4, x1 - 8, () => y + 1, 13, [cols[1], cols[2]], 6, c0);
    kglEach(g, x0 + 24, x1 - 20, 113, 20, (x, k) => { const q = kglHash(k * 5.1 + c0), px = x + (q - 0.5) * 60, c = ['#ffffff', '#ffd84d', '#ff8f9c', '#ffe9f0'][k & 3], hh = 13 + q * 8; if (px < x0 + 12 || px > x1 - 12) return; line(g, cols[0], 2, px, y, px + 2, y - hh); for (let i = 0; i < 5; i++) disc(g, c, px + 2 + Math.cos(i * 1.257) * 3.6, y - hh + Math.sin(i * 1.257) * 3.6, 2.6); disc(g, '#f2a43a', px + 2, y - hh, 2.2); });
    // creepers spill over the drop
    for (const [on, x, m] of [[rl, x0, -1], [rr, x1, 1]]) if (on && inView(g, x, 1)) for (let i = 0; i < 3; i++) { const px = x + m * (2 - i * 7), q = kglHash(x + i * 7), len = Math.min(26 + q * 54, (m < 0 ? L : R) - y - 8); if (len < 20) continue; g.strokeStyle = cols[0]; g.lineWidth = 2.6; g.beginPath(); g.moveTo(px, y + 6); g.quadraticCurveTo(px + m * 5, y + len * 0.6, px + m * (q * 8 - 2), y + len); g.stroke(); for (let k = 1; k * 12 < len; k++) disc(g, k % 2 ? cols[1] : cols[2], px + m * (2 + (k % 2) * 4), y + 8 + k * 12, 4.6, 3, k % 2 ? 0.6 : -0.6); }
  }
}
function kglKerb(g, x0, x1, y, L, R) { // clean pale paving with a painted kerb
  const a = x0 - (L > y ? 4 : 0), b = x1 + (R > y ? 4 : 0);
  g.save(); g.shadowColor = 'rgba(40,20,30,.5)'; g.shadowBlur = 8; g.shadowOffsetY = 5; box(g, '#cfc2ae', a, y - 1, b - a, 20, 4); g.restore();
  g.save(); roundPath(g, a, y - 2, b - a, 21, 4); g.clip(); box(g, lin(g, 0, y - 2, 0, y + 8, '#fffaf0', '#e9dcc6'), a, y - 2, b - a, 9);
  kglEach(g, a - 40, b, 40, 40, (x, k) => { box(g, k % 2 ? '#fdfaf2' : '#3b3742', x, y + 7, 40, 12); box(g, k % 2 ? 'rgba(120,100,90,.25)' : 'rgba(255,255,255,.16)', x, k % 2 ? y + 15 : y + 7, 40, 3); box(g, 'rgba(120,96,80,.4)', x + 20, y - 1, 1.6, 8); });
  g.restore(); box(g, 'rgba(255,255,255,.85)', a + 3, y - 2, b - a - 6, 2.4, 1);
}

// --- Platforms -----------------------------------------------------------
function kglPlatform(g, x0, x1, y, r) {
  const c = Math.round(x0 / T), row = Math.round(y / T), w = x1 - x0, R = kglRowsOf();
  if (c >= KGL_CAVE[0] && c <= KGL_CAVE[1] && row >= 8) { if (row === 9) kglCaveRoof(g, x0, x1, y - T); return; } // both rows at once
  if (R[row - 1][c] === '7') { // a drum: its barrel carries on below the skin
    const n = Math.round(w / T), Ht = kglDrumHt(n, row - 1); if (n === 3) disc(g, 'rgba(8,30,28,.45)', (x0 + x1) / 2, 838, 104, 18); g.save(); g.translate((x0 + x1) / 2, y - 42); kglDrumBody(g, KGL_DRUM[n].w, Ht, 41, Ht + 30); g.restore(); return;
  }
  if (c >= KGL_CITY) { // a flat shop roof with an imigongo frieze and flower boxes
    box(g, lin(g, 0, y, 0, y + 64, '#f6ead6', '#c9b498'), x0, y + 1, w, 62, 5); kglDiamonds(g, x0 + 7, y + 21, w - 14, 30); box(g, 'rgba(60,30,30,.35)', x0, y + 55, w, 8, 4); box(g, '#fffaf0', x0 - 7, y - 1, w + 14, 14, 4); box(g, 'rgba(90,60,50,.35)', x0 - 5, y + 11, w + 10, 4);
    for (let i = 0; i < w / 15; i++) { const x = x0 + 8 + i * 15, q = kglHash(i + c); g.strokeStyle = '#2f8040'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x, y + 58); g.quadraticCurveTo(x + 4, y + 66 + q * 8, x + (q - 0.5) * 9, y + 72 + q * 16); g.stroke(); disc(g, '#3f9a48', x + 2, y + 64 + q * 8, 6, 4, q * 3); disc(g, i % 3 ? '#ff6f8f' : '#ffd05a', x + (q - 0.5) * 9, y + 70 + q * 15, 4.4); disc(g, 'rgba(255,255,255,.6)', x + (q - 0.5) * 9 - 1.2, y + 68.6 + q * 15, 1.4); }
    return;
  }
  if (c > 48) { // a deck lashed round a treetop
    for (const m of [0, 1]) box(g, lin(g, 0, y + 24, 0, y + 48, '#8a5a34', '#4a2a1c'), x0 - 6, y + 26 + m * 18, w + 12, 13, 6);
    const n = Math.round(w / 21); for (let i = 0; i < n; i++) { const pw = w / n, x = x0 + i * pw, q = kglHash(i + c); box(g, '#3a2018', x, y + 3, pw, 22, 4); box(g, lin(g, 0, y, 0, y + 20, q > 0.5 ? '#e2b27a' : '#d3a068', '#8d5a36'), x + 1, y, pw - 2, 19, 4); line(g, 'rgba(90,50,30,.5)', 1.4, x + 6, y + 5, x + 5 + q * 3, y + 15); box(g, 'rgba(255,240,200,.6)', x + 3, y + 1, pw - 6, 2.4, 1); }
    for (const x of [x0 + 9, x1 - 9]) { box(g, '#e8d3a0', x - 5, y + 22, 10, 40, 4); for (let i = 0; i < 6; i++) line(g, '#a8864e', 1.8, x - 5, y + 27 + i * 6, x + 5, y + 24 + i * 6); }
    return;
  }
  // act 1: a tea-drying table, its edge painted with imigongo
  g.save(); roundPath(g, x0, y + 2, w, 60, 9); g.clip(); box(g, lin(g, 0, y, 0, y + 64, '#a8683c', '#5a2c1e'), x0, y, w, 64); imigongo(g, x0 + 9, y + 23, w - 18, 30, 5.4); box(g, 'rgba(255,220,170,.3)', x0 + 9, y + 21, w - 18, 2); box(g, 'rgba(30,8,10,.4)', x0, y + 56, w, 8); g.restore();
  grassCap(g, x0, x1, y, r, 16, ['#226b3a', '#46a548', '#a6dd62']);
}
function kglCaveRoof(g, x0, x1, y) { // the hill itself, hollow underneath
  const b = y + 128, v = g.view, lo = x => b + 1 + Math.sin(x * 0.045) * 4 + Math.sin(x * 0.13) * 2;
  g.save(); g.beginPath(); g.moveTo(x0, y + 16); g.quadraticCurveTo(x0, y + 2, x0 + 14, y + 2); g.lineTo(x1 - 14, y + 2); g.quadraticCurveTo(x1, y + 2, x1, y + 16); g.lineTo(x1, b); for (let x = x1; x >= x0; x -= 16) g.lineTo(x, lo(x)); g.closePath(); g.clip();
  g.fillStyle = lin(g, 0, y, 0, y + 150, '#cf7646', '#b5603a', '#6d3328'); g.fillRect(x0, y, x1 - x0, 150);
  for (let j = 0; j < 4; j++) { g.globalAlpha = 0.3; g.strokeStyle = j % 2 ? '#e8a46c' : '#451b1e'; g.lineWidth = 4; g.beginPath(); for (let x = x0; x <= x1; x += 24) g.lineTo(x, y + 40 + j * 26 + Math.sin(x * 0.011 + j * 1.7) * 8); g.stroke(); } g.globalAlpha = 1;
  g.fillStyle = lin(g, 0, b - 42, 0, b, 'rgba(38,12,26,0)', 'rgba(38,12,26,.75)'); g.fillRect(x0, b - 42, x1 - x0, 54); g.fillStyle = lin(g, x0, 0, x0 + 30, 0, 'rgba(255,214,150,.6)', 'rgba(255,200,130,0)'); g.fillRect(x0, y, 30, 128); g.fillStyle = lin(g, x1, 0, x1 - 40, 0, 'rgba(38,10,28,.55)', 'rgba(38,10,28,0)'); g.fillRect(x1 - 40, y, 40, 128);
  g.restore();
  kglEach(g, x0 + 20, x1 - 14, 34, 10, (x, k) => { const q = kglHash(k * 3.3); if (q > 0.72) return; g.strokeStyle = '#5a2c22'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, lo(x) - 3); g.quadraticCurveTo(x + 6 * q, lo(x) + 10, x + q * 14 - 7, lo(x) + 14 + q * 22); g.stroke(); });
  grassCap(g, x0, x1, y, seeded(9), 24, ['#2a6f38', '#55a344', '#b4dd62']);
}

// --- Things that stand in the world, behind the ground --------------------
function kglDecor(g) {
  const tea = ['#1f5c38', '#3f9446', '#8fcf58'], R = kglRowsOf();
  // Act 1: tea lines every terrace
  for (let c = 0; c < 48;) { const r = kglTop(c), s = c; while (c < 48 && kglTop(c) === r) c++; if (r > 13 || !inView(g, s * T, (c - s) * T)) continue; const y = r * T; if (s === 0 || r <= 12) { kglBushes(g, () => y - 17, s * T + 14, c * T - 8, 30, 20, ['#1b5236', '#32803f', '#6fb84e'], s); kglBushes(g, () => y - 5, s * T + 10, c * T - 6, 27, 17, tea, s + 4); } }
  // poles under raised drums and tables
  const pole = (x, y0, y1, lean = 0) => { if (!inView(g, x - 30, 60)) return; line(g, '#3a2018', 13, x + lean, y1 + 6, x, y0); line(g, '#9a6a42', 9, x + lean, y1 + 6, x, y0); line(g, 'rgba(255,226,170,.55)', 2.4, x + lean - 2.6, y1, x - 2.6, y0); };
  const tie = (x, y) => { for (let i = -2; i <= 2; i++) line(g, i % 2 ? '#c9a868' : '#f0dcae', 3, x - 8, y + i * 3.4 + 1, x + 8, y + i * 3.4 - 1); };
  for (const [a, b, y] of [[16, 18, 320], [32, 34, 740], [38, 40, 676]]) { const g0 = kglTop(a) * T, x0 = a * T + 18, x1 = b * T - 18; if (!inView(g, x0 - 40, x1 - x0 + 80)) continue; const f0 = Math.min(832, g0), f1 = Math.min(832, kglTop(b - 1) * T); if (f0 - y > 110) { line(g, '#4a2a1c', 7, x0, y + 40, x1, f1 - 20); line(g, '#7a4e30', 5, x1, y + 40, x0, f0 - 20); } pole(x0, y - 4, f0, -10); pole(x1, y - 4, f1, 10); tie(x0, y + 12); tie(x1, y + 12); }
  if (inView(g, 700, 500)) { const x = 16.2 * T, y = 640; // the great shade tree that hides the first relic
    g.strokeStyle = '#4a2f22'; g.lineWidth = 34; g.beginPath(); g.moveTo(x - 74, y + 6); g.quadraticCurveTo(x - 58, y - 160, x - 30, y - 300); g.stroke(); g.lineWidth = 16; for (const [a, b, c, d] of [[-52, -200, -150, -330], [-40, -260, 60, -400], [-46, -230, -90, -420]]) { g.beginPath(); g.moveTo(x + a, y + b); g.quadraticCurveTo(x + (a + c) / 2 + 10, y + (b + d) / 2 + 30, x + c, y + d); g.stroke(); } g.strokeStyle = 'rgba(255,214,150,.5)'; g.lineWidth = 5; g.beginPath(); g.moveTo(x - 86, y); g.quadraticCurveTo(x - 70, y - 160, x - 42, y - 290); g.stroke();
    kglCrown(g, x - 30, y - 372, 190, 96, 5, ['#1f5b3a', '#35854a', '#7fc456']); }
  // Act 2: treetops, ropes, village
  for (const c of [52, 56]) if (inView(g, c * T - 260, 640)) { const x = (c + 1) * T, y = 832; g.fillStyle = lin(g, x - 46, 0, x + 46, 0, '#a8754c', '#6b432e', '#3a2320'); g.beginPath(); g.moveTo(x - 78, y + 60); g.quadraticCurveTo(x - 40, y - 60, x - 32, 624); g.lineTo(x + 32, 624); g.quadraticCurveTo(x + 40, y - 60, x + 84, y + 60); g.fill(); for (let i = 0; i < 9; i++) { g.strokeStyle = i % 2 ? 'rgba(40,20,20,.35)' : 'rgba(255,220,170,.22)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 58 + i * 15, y + 20); g.quadraticCurveTo(x - 26 + i * 6.6, y - 80, x - 24 + i * 6, 630); g.stroke(); } for (let i = 0; i < 5; i++) { const m = i % 2 ? 1 : -1, yy = 668 + i * 34; disc(g, '#2f7a40', x + m * 34, yy, 17, 7, m * 0.3); disc(g, '#7cc255', x + m * 33, yy - 3, 13, 4, m * 0.3); } }
  if (inView(g, 47 * T, 16 * T)) kglBridge(g);
  if (inView(g, 57 * T, 7 * T)) kglGantry(g);
  if (inView(g, 135 * T, 12 * T)) kglCable(g, 135.6 * T, 704, 145.5 * T, 832, 138 * T, 585, 143 * T, 623);
  for (const [c, w, h, i] of [[64.2, 160, 98, 1], [71.7, 130, 88, 2]]) { const y = kglTop(Math.round(c)) * T; if (inView(g, c * T - 140, 300)) kglHouse(g, c * T, y, w, h, i); }
  if (inView(g, KGL_CAVE[0] * T - 80, 12 * T)) kglCave(g);
  if (inView(g, 116 * T, 48 * T)) kglTown(g);
}
function kglCrown(g, x, y, rx, ry, seed, cols) { // broad leafy crown, lit from the left
  const r = seeded(seed * 71 + 3), L = []; for (let i = 0; i < 64; i++) { const a = r() * TAU, d = Math.sqrt(r()); L.push([x + Math.cos(a) * d * rx, y + Math.sin(a) * d * ry, 20 + r() * 20]); }
  for (const [a, b, s] of L) disc(g, cols[0], a, b + 7, s * 1.15, s * 0.95); for (const [a, b, s] of L) if (b < y + ry * 0.55) disc(g, cols[1], a - 3, b, s * 0.95, s * 0.75); for (const [a, b, s] of L) if (b < y + ry * 0.05 || a < x - rx * 0.55) disc(g, cols[2], a - 8, b - 7, s * 0.52, s * 0.34);
}
function kglBridge(g) { // hand ropes and hangers of the canopy walk
  for (const [a, b, y] of [[48, 52, 512], [54, 56, 576]]) { const x0 = a * T, x1 = b * T, sag = x => y - 92 + Math.sin((x - x0) / (x1 - x0) * Math.PI) * 26; for (const [dy, c, lw] of [[2, '#5a3a24', 6], [0, '#e0c088', 3.6]]) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); for (let x = x0; x <= x1; x += 16) g.lineTo(x, sag(x) + dy); g.stroke(); g.beginPath(); for (let x = x0; x <= x1; x += 16) g.lineTo(x, y + 13 + dy); g.stroke(); } for (let x = x0 + 32; x < x1; x += 32) line(g, '#c9a468', 2.2, x, sag(x), x, y + 12); }
  for (const [x, y] of [[48 * T - 8, 512], [52 * T - 4, 512], [54 * T - 6, 576], [56 * T + 6, 576]]) { box(g, '#3a2018', x - 8, y - 112, 16, 116, 5); box(g, lin(g, x - 6, 0, x + 6, 0, '#d39a62', '#7a4a2c'), x - 6, y - 110, 12, 112, 4); for (let i = 0; i < 5; i++) line(g, '#f0dcae', 3, x - 7, y - 96 + i * 5, x + 7, y - 98 + i * 5); }
}
function kglGantry(g) { // the beam over the two basket lifts, anchored on the ridge
  const y = KGL_BEAM, post = (x, y0, y1) => { box(g, '#3a2018', x - 10, y0, 20, y1 - y0 + 6, 5); box(g, lin(g, x - 8, 0, x + 8, 0, '#b98254', '#6b402a'), x - 8, y0, 16, y1 - y0 + 4, 4); };
  post(62.5 * T, y - 22, 256); line(g, '#3a2018', 13, 62.5 * T, 210, 60.3 * T, y); line(g, '#9a6a42', 8, 62.5 * T, 210, 60.3 * T, y); box(g, '#3a2018', 57.9 * T, y - 14, 5 * T, 22, 6); box(g, lin(g, 0, y - 12, 0, y + 6, '#d39a62', '#7a4a2c'), 57.9 * T + 2, y - 12, 5 * T - 4, 18, 5);
  for (const c of [59, 61]) { disc(g, '#2c2630', c * T, y + 4, 15); disc(g, '#c9ced8', c * T, y + 4, 11); disc(g, '#5a5468', c * T, y + 4, 4); } for (let i = 0; i < 5; i++) line(g, '#f0dcae', 3, 62.5 * T - 10, y - 12 + i * 5, 62.5 * T + 10, y - 14 + i * 5);
}
function kglCable(g, ax, ay, bx, by, x0, y0, x1, y1) { // two masts and the line the basket hangs from
  for (const [x, y, t] of [[ax, ay, y0 - 26 + (ax - x0) * (y1 - y0) / (x1 - x0)], [bx, by, y1 - 26 + (bx - x1) * (y1 - y0) / (x1 - x0)]]) { box(g, '#3a2018', x - 10, t, 20, y - t + 8, 5); box(g, lin(g, x - 8, 0, x + 8, 0, '#b98254', '#6b402a'), x - 8, t, 16, y - t + 6, 4); for (let i = 0; i < 6; i++) line(g, '#f0dcae', 3, x - 9, t + 30 + i * 5, x + 9, t + 27 + i * 5); disc(g, '#4a4552', x, t + 22, 11); disc(g, '#c9ced8', x, t + 22, 6); }
  const s = (y1 - y0) / (x1 - x0); line(g, '#2c2630', 6, ax, y0 + (ax - x0) * s, bx, y1 + (bx - x1) * s); line(g, '#9a94a4', 2.4, ax, y0 + (ax - x0) * s - 1.4, bx, y1 + (bx - x1) * s - 1.4);
}
function kglHouse(g, x, y, w, h, i) { // a village house with imigongo on its walls
  const wall = ['#f3dcb4', '#e9b98a', '#f6e8cf'][i], roof = ['#b0502f', '#8f4030', '#c0653a'][i]; g.save(); g.translate(x, y);
  box(g, 'rgba(30,20,30,.28)', -w / 2 + 6, -5, w + 26, 9, 4); box(g, lin(g, -w / 2, 0, w / 2, 0, '#fff3d8', wall, wall, '#b98a66'), -w / 2, -h, w, h); box(g, '#7a3a26', -w / 2, -13, w, 13);
  if (i === 1) kglDiamonds(g, -w / 2 + 4, -h * 0.62, w * 0.34, h * 0.46); else imigongo(g, -w / 2 + 4, -h * 0.62, w * 0.34, h * 0.46, 6); box(g, 'rgba(90,40,30,.5)', -w / 2 + 4, -h * 0.62 - 3, w * 0.34, 3);
  box(g, '#5a2c22', -w * 0.09, -h * 0.68, w * 0.22, h * 0.68, 3); box(g, lin(g, 0, -h * 0.66, 0, 0, '#3a6f8a', '#27506a'), -w * 0.07, -h * 0.65, w * 0.18, h * 0.65, 2); disc(g, '#ffd76a', w * 0.08, -h * 0.3, 2.6); line(g, 'rgba(255,255,255,.3)', 2, -w * 0.05, -h * 0.6, -w * 0.05, -6);
  box(g, '#7a3a26', w * 0.23, -h * 0.64, w * 0.2, h * 0.32, 2); box(g, '#ffe2a0', w * 0.25, -h * 0.61, w * 0.16, h * 0.26); line(g, '#7a3a26', 3, w * 0.33, -h * 0.61, w * 0.33, -h * 0.36);
  const e = 15; poly(g, '#5a231c', -w / 2 - e, -h + 6, -w / 2 + 20, -h - 42, w / 2 - 20, -h - 42, w / 2 + e, -h + 6); poly(g, lin(g, 0, -h - 42, 0, -h, '#e08a58', roof), -w / 2 - e, -h + 1, -w / 2 + 20, -h - 44, w / 2 - 20, -h - 44, w / 2 + e, -h + 1);
  g.strokeStyle = 'rgba(70,20,20,.32)'; g.lineWidth = 2; for (let k = 0; k <= 12; k++) { const q = k / 12; g.beginPath(); g.moveTo(-w / 2 + 20 + q * (w - 40), -h - 43); g.lineTo(-w / 2 - e + q * (w + e * 2), -h); g.stroke(); } for (let k = 1; k < 4; k++) line(g, 'rgba(255,220,180,.25)', 1.6, -w / 2 + 20 - (e + 20) * k / 4, -h - 43 + k * 11, w / 2 - 20 + (e + 20) * k / 4, -h - 43 + k * 11); line(g, '#ffc89a', 3, -w / 2 + 20, -h - 44, w / 2 - 20, -h - 44);
  g.restore();
}
function kglCave(g) { // the hidden way: lava-tube walls with glowing ferns and an old painted frieze
  const x0 = KGL_CAVE[0] * T, x1 = 87 * T, y0 = 9.4 * T, y1 = 768; g.save(); g.beginPath(); g.rect(x0 + 6, y0, x1 - x0 - 6, y1 - y0 + 6); g.clip();
  g.fillStyle = lin(g, x0, 0, x1, 0, '#8a4a38', '#5a2c32', '#4a2430', '#7a4238'); g.fillRect(x0, y0, x1 - x0, 180);
  for (let i = 0; i < 6; i++) { g.strokeStyle = i % 2 ? 'rgba(255,200,150,.09)' : 'rgba(15,5,20,.35)'; g.lineWidth = 9; g.beginPath(); for (let x = x0; x <= x1; x += 22) g.lineTo(x, y0 + 14 + i * 26 + Math.sin(x * 0.03 + i * 2) * 8); g.stroke(); }
  imigongo(g, x0 + 150, y1 - 96, 330, 34, 6); g.fillStyle = 'rgba(60,20,34,.25)'; g.fillRect(x0 + 150, y1 - 96, 330, 34);
  for (const [x, a] of [[78.6, 0.5], [82.2, 0.5], [80.5, 0.7]]) glow(g, x * T, 700, 150, '#ffcf7a', a * 0.6);
  for (let i = 0; i < 9; i++) { const x = x0 + 60 + i * 74, q = kglHash(i * 5); for (let k = 0; k < 7; k++) { const a = -Math.PI * (0.15 + k * 0.117); g.strokeStyle = k < 4 ? '#4fb98a' : '#2f8a70'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y1 + 2); g.quadraticCurveTo(x + Math.cos(a) * 14, y1 + Math.sin(a) * 26, x + Math.cos(a) * (24 + q * 8), y1 + Math.sin(a) * (22 + q * 14)); g.stroke(); } }
  const sx = 85 * T; g.fillStyle = lin(g, sx - 150, 0, sx, 0, 'rgba(255,226,160,0)', 'rgba(255,226,160,.3)'); g.fillRect(sx - 150, y0, 150, y1 - y0);
  g.restore();
  // the open shaft above
  if (inView(g, 85 * T - 8, 2 * T + 16)) { const a = 85 * T - 6, w = 2 * T + 12; g.fillStyle = lin(g, a, 0, a + w, 0, '#4a262c', '#6d3a32', '#5d3230', '#3a1c28'); g.fillRect(a, 536, w, 236); for (let i = 0; i < 7; i++) { g.strokeStyle = i % 2 ? 'rgba(232,164,108,.22)' : 'rgba(30,8,20,.4)'; g.lineWidth = 5; g.beginPath(); for (let k = 0; k <= w; k += 12) g.lineTo(a + k, 566 + i * 32 + Math.sin(k * 0.05 + i * 2) * 5); g.stroke(); } g.fillStyle = lin(g, 0, 536, 0, 772, 'rgba(255,226,160,.30)', 'rgba(255,216,150,.05)'); g.beginPath(); g.moveTo(a + 20, 536); g.lineTo(a + w - 10, 536); g.lineTo(a + w - 30, 772); g.lineTo(a - 4, 772); g.fill(); kglGrass(g, a, a + w, () => 540, 16, ['#2a6f38', '#55a344'], 7, 3); }
}
function kglTown(g) { // shop fronts under the balconies, trees, lamps, the sunken garden
  for (const [c, name, wall, trim] of [[122, 'IKAWA', '#e7a24a', '#7a2f24'], [126, 'IBITABO', '#4f9aa6', '#1f4a5a'], [131, 'AGASEKE', '#d8694a', '#6a2430']]) {
    const x = c * T, w = 192, y = kglTop(c) * T; if (!inView(g, x - 20, w + 40)) continue;
    box(g, 'rgba(40,20,30,.35)', x + 4, y - 5, w + 16, 8, 4); box(g, lin(g, x, 0, x + w, 0, '#fff1d8', wall, wall, alphaHex(trim, 0.9)), x + 6, y - 132, w - 12, 134); box(g, trim, x + 6, y - 14, w - 12, 16);
    box(g, trim, x + 16, y - 116, w - 32, 25, 4); kglText(g, name, x + w / 2, y - 97, 19, '#fff6e2', FD);
    box(g, trim, x + 22, y - 84, 84, 58, 4); box(g, lin(g, x + 26, y - 80, x + 100, y - 30, '#fff3c4', '#ffcf7a'), x + 26, y - 80, 76, 50, 2);
    if (c === 122) for (let i = 0; i < 4; i++) { box(g, '#fffaf0', x + 32 + i * 18, y - 44, 11, 11, 2); disc(g, '#7a4326', x + 37.5 + i * 18, y - 44, 5, 1.8); } else if (c === 126) for (let i = 0; i < 11; i++) box(g, ['#c4302e', '#2f7fc0', '#3a8f5a', '#7a2c6a', '#e4912f'][i % 5], x + 30 + i * 6.4, y - 58 - (i * 7 % 9), 5.4, 28 + (i * 7 % 9), 1); else for (let i = 0; i < 3; i++) kglAgaseke(g, x + 42 + i * 24, y - 32, 0.42);
    box(g, 'rgba(255,255,255,.4)', x + 30, y - 78, 10, 46); box(g, trim, x + 122, y - 84, 44, 84, 3); box(g, lin(g, 0, y - 80, 0, y, '#8fc0c8', '#4d7f8e'), x + 126, y - 80, 36, 66, 2); disc(g, '#ffd76a', x + 157, y - 42, 2.8);
    box(g, 'rgba(255,246,218,.2)', x + 6, y - 132, w - 12, 134); // a little haze, so that everyone in the street stands out
    for (const px of [x + 3, x + w - 13]) { box(g, '#5c4c48', px - 1, y - 136, 12, 138, 3); box(g, lin(g, px, 0, px + 10, 0, '#fffaf0', '#b7a892'), px, y - 136, 10, 137, 3); }
  }
  for (const c of [146.4, 150.3, 156, 161.2]) if (inView(g, c * T - 10, 20)) { const x = c * T, y = kglTop(Math.floor(c)) * T; line(g, '#5c5668', 7, x, y, x, 466); line(g, '#f3f1ea', 4, x - 0.6, y, x - 0.6, 466); disc(g, '#ffd24d', x, 464, 6); }
  // sunken garden: a tiled back wall, glimpsed behind the leaves
  const gx = KGL_COURT[0] * T; if (inView(g, gx, 128)) { box(g, lin(g, 0, 600, 0, 832, '#8a564a', '#43283a'), gx - 4, 694, 136, 142, 6); kglDiamonds(g, gx + 14, 706, 100, 50); g.fillStyle = 'rgba(50,20,40,.25)'; g.fillRect(gx, 640, 128, 190); glow(g, gx + 40, 800, 120, '#ffe0a0', 0.5); }
}

// --- Machinery in Kigali's materials --------------------------------------
function kglAgaseke(g, x, y, s) { // the lidded peace basket; origin at its foot
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = lin(g, -22, 0, 22, 0, '#fff6df', '#ecd2a0', '#a97b48'); g.beginPath(); g.moveTo(-15, 0); g.quadraticCurveTo(-28, -16, -20, -32); g.lineTo(20, -32); g.quadraticCurveTo(28, -16, 15, 0); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(-23, -31); g.quadraticCurveTo(-12, -44, 0, -72); g.quadraticCurveTo(12, -44, 23, -31); g.closePath(); g.fill();
  for (const [yy, w, c] of [[-10, 23, '#6b2a4a'], [-24, 22, '#1f1a1a']]) { g.strokeStyle = c; g.lineWidth = 3.4; g.lineJoin = 'miter'; g.beginPath(); for (let i = -4; i <= 4; i++) g.lineTo(i / 4 * w, yy + (i % 2 ? -4 : 4)); g.stroke(); }
  g.strokeStyle = '#6b2a4a'; g.lineWidth = 3; g.beginPath(); g.moveTo(-18, -36); g.quadraticCurveTo(-6, -40, 14, -46); g.stroke(); g.beginPath(); g.moveTo(-9, -48); g.quadraticCurveTo(0, -52, 7, -57); g.stroke(); box(g, '#8a5a34', -24, -34, 48, 4.4, 2); disc(g, '#6b2a4a', 0, -72, 3.4);
  g.restore();
}
const KGL_BEAM = 112; // height of the beam that carries the two lifts
function kglMover(g, w, t, m) { // a woven gondola on a cable
  const s = sprite('kglBasket' + w, w + 40, 230, q => { // the box's centre sits 45 above the rim
    q.translate(0, 45); const h = w / 2;
    for (const [c, lw] of [['#4a2a1c', 6], ['#e9cf9c', 3.4]]) { line(q, c, lw, -h + 8, 6, -6, -112); line(q, c, lw, h - 8, 6, 6, -112); }
    disc(q, '#2c2630', 0, -119, 13); disc(q, '#c9ced8', 0, -119, 9); disc(q, '#5a5468', 0, -119, 3.4); box(q, '#4a4552', -8, -112, 16, 10, 3);
    const bowl = () => { q.beginPath(); q.moveTo(-h + 3, 14); q.bezierCurveTo(-h + 6, 52, -h * 0.5, 62, 0, 62); q.bezierCurveTo(h * 0.5, 62, h - 6, 52, h - 3, 14); q.closePath(); };
    bowl(); q.fillStyle = lin(q, -h, 0, h, 0, '#fff3d6', '#e6c48c', '#9a6a3c'); q.fill(); q.save(); bowl(); q.clip();
    q.lineJoin = 'miter'; for (const [y, c, k] of [[27, '#6b2a4a', 8], [38, '#1f1a1a', 8], [49, '#b23a20', 7]]) { q.strokeStyle = c; q.lineWidth = 4.6; q.beginPath(); for (let i = -9; i <= 9; i++) q.lineTo(i * k, y + (i % 2 ? -4 : 5)); q.stroke(); }
    q.strokeStyle = 'rgba(110,64,30,.3)'; q.lineWidth = 1.2; for (let y = 18; y < 62; y += 4) { q.beginPath(); q.moveTo(-h, y); q.quadraticCurveTo(0, y + 7, h, y); q.stroke(); } q.restore();
    box(q, '#4a2a1c', -h, -1, w, 19, 9); box(q, lin(q, 0, -1, 0, 15, '#fff0c8', '#d9a868', '#8d5a36'), -h + 1, -1, w - 2, 16, 8); for (let x = -h + 8; x < h - 4; x += 9) line(q, 'rgba(110,60,30,.55)', 2.6, x, 1.5, x + 5, 13.5); box(q, 'rgba(255,255,240,.8)', -h + 7, 0, w - 14, 2.6, 1.3);
  });
  if (m && !m.dc) { const up = KGL_BEAM - m.y; for (const [c, lw] of [['#2c2630', 5], ['#9a94a4', 2]]) line(g, c, lw, w / 2, -116, w / 2, up); }
  g.save(); if (m && t) { g.translate(w / 2, -119); g.rotate(Math.max(-0.035, Math.min(0.035, -m.dx * 0.012))); g.translate(-w / 2, 119); } putSprite(g, s, w / 2, -45); g.restore();
}
function kglCrumble(g, w, t, wear) { // planks of the old canopy walk
  const s = sprite('kglPlank', w + 12, 60, q => { q.translate(0, -13); for (const y of [15, 19]) { line(q, '#4a2a1c', 6, -w / 2 - 2, y, w / 2 + 2, y); } line(q, '#e0c088', 3, -w / 2 - 2, 16, w / 2 + 2, 16); for (let i = 0; i < 3; i++) { const x = -w / 2 + 1.5 + i * 21, dy = [0, 1.6, 0.4][i]; box(q, '#3f2116', x, dy, 19.4, 17, 3.4); box(q, lin(q, 0, dy, 0, dy + 14, ['#d99f62', '#c68a52', '#dfa96e'][i], '#855334'), x + 1, dy, 17.4, 14, 3); box(q, 'rgba(255,240,200,.7)', x + 3, dy + 0.8, 13, 2.2, 1); line(q, 'rgba(80,40,22,.55)', 1.4, x + 6, dy + 4, x + 7 + i, dy + 12); disc(q, '#5a3422', x + 9.5, dy + 11.4, 1.5); line(q, '#f0dcae', 2.6, x + 7, dy + 13, x + 12, dy + 20); } });
  g.save(); g.translate(w / 2, 13); if (wear) g.rotate(Math.sin(wear * 26) * 0.03 * wear); putSprite(g, s, 0, wear * 3); g.restore();
  if (wear > 0.15) { g.globalAlpha = Math.min(1, wear * 1.3); line(g, '#3a1810', 2.4, w * 0.3, 1, w * 0.36, 7, w * 0.3, 13); line(g, '#3a1810', 2.4, w * 0.68, 2, w * 0.62, 8, w * 0.7, 14); g.globalAlpha = 1; }
}
function kglHazard(g, t) { // sisal: every leaf ends in a thorn
  const potted = kglColOf(g) >= KGL_CITY, s = sprite('kglSisal' + potted, 96, 92, q => {
    q.translate(0, 40); if (potted) { poly(q, '#3a1818', -24, -21, 24, -21, 17, 2, -17, 2); poly(q, lin(q, -22, 0, 22, 0, '#e08a58', '#b0502f', '#6d2c22'), -22, -19, 22, -19, 15.5, 0, -15.5, 0); imigongo(q, -18, -14, 36, 8, 2.4); box(q, '#f0a070', -25, -23, 50, 6, 2.5); q.translate(0, -16); q.scale(0.92, 0.8); }
    const L = [[-1.42, 40], [1.42, 40], [-1.12, 47], [1.12, 47], [-0.8, 52], [0.8, 52], [-0.48, 56], [0.48, 56], [-0.17, 59], [0.17, 59]];
    for (const [a, l] of L) { const ex = Math.sin(a) * l, ey = -Math.cos(a) * l - 3, nx = Math.cos(a) * 6.4, ny = Math.sin(a) * 6.4, mx = ex * 0.45, my = ey * 0.45;
      const leaf = k => { q.beginPath(); q.moveTo(-nx * 0.5 * k, 2 - ny * 0.5 * k); q.quadraticCurveTo(mx - nx * k, my - ny * k, ex, ey); q.quadraticCurveTo(mx + nx * k, my + ny * k, nx * 0.5 * k, 2 + ny * 0.5 * k); q.closePath(); };
      leaf(1.5); q.fillStyle = '#12343a'; q.fill(); leaf(1); q.fillStyle = lin(q, 0, 0, ex, ey, '#2f7a66', a < 0 ? '#a9e0b4' : '#6db99a'); q.fill(); line(q, 'rgba(240,255,225,.6)', 1.3, 0, 0, mx * 1.7, my * 1.7);
      const u = Math.hypot(ex, ey); poly(q, '#7a0f24', ex - nx * 0.5 - ex / u * 7, ey - ny * 0.5 - ey / u * 7, ex + ex / u * 7, ey + ey / u * 7, ex + nx * 0.5 - ex / u * 7, ey + ny * 0.5 - ey / u * 7); poly(q, '#ff4d4d', ex - nx * 0.3 - ex / u * 5, ey - ny * 0.3 - ey / u * 5, ex + ex / u * 5, ey + ey / u * 5, ex + nx * 0.3 - ex / u * 5, ey + ny * 0.3 - ey / u * 5); }
  });
  disc(g, 'rgba(20,20,30,.3)', 0, 0, 34, 6); putSprite(g, s, 0, -40);
}
function kglColOf(g) { return Math.floor((g.getTransform().e / renderScale + camera.x) / T); } // which column a live painter is standing in
function kglDraft(g, w, h, t) { // warm air off the valley floor, carrying leaves
  for (let i = 0; i < 5; i++) { const x = w * (0.14 + i * 0.18); g.globalAlpha = 0.16 + 0.08 * Math.sin(t * 0.05 + i * 2); g.strokeStyle = '#fffbe0'; g.lineWidth = 11; g.beginPath(); for (let k = 0; k <= 10; k++) g.lineTo(x + Math.sin(k * 0.8 - t * 0.09 + i) * 9, h * k / 10); g.stroke(); }
  for (let i = 0; i < 4; i++) { const q = 1 - ((t * 0.011 + i * 0.25) % 1), y = q * h, a = Math.sin(q * Math.PI); g.globalAlpha = a * 0.85; g.strokeStyle = '#fff'; g.lineWidth = 3.4; g.beginPath(); g.ellipse(w / 2, y, w * 0.4, 11, 0, 0.2, Math.PI * 1.1); g.stroke(); poly(g, '#fff', w / 2 + w * 0.4 - 9, y + 5, w / 2 + w * 0.4 + 3, y - 9, w / 2 + w * 0.4 + 6, y + 8); }
  for (let i = 0; i < 7; i++) { const q = 1 - ((t * (0.008 + (i % 3) * 0.002) + i * 0.143) % 1), y = q * h, x = w / 2 + Math.sin(t * 0.07 + i * 2.1) * w * 0.38; g.globalAlpha = Math.min(1, Math.sin(q * Math.PI) * 1.6); disc(g, ['#8fd05a', '#ffd05a', '#5fae48'][i % 3], x, y, 7, 3, t * 0.08 + i); line(g, 'rgba(255,255,255,.6)', 1.2, x - 4, y, x + 4, y); }
  g.globalAlpha = 1;
}
function kglSign(g, lines, w, h) { // a carved board edged with imigongo
  const s = sprite('kglSign' + lines.join('|') + w, w + 60, h + 90, q => {
    const hh = h + 34, top = -hh / 2 - 14; for (const m of [-1, 1]) { const x = m * (w / 2 - 26); box(q, '#3a2018', x - 9, top - 8, 18, hh + 62, 5); box(q, lin(q, x - 7, 0, x + 7, 0, '#c98f5a', '#7a4a2c'), x - 7, top - 8, 14, hh + 60, 4); for (let i = 0; i < 4; i++) line(q, '#f0dcae', 3, x - 8, top - 1 + i * 5, x + 8, top - 3 + i * 5); }
    q.save(); q.shadowColor = 'rgba(30,10,20,.45)'; q.shadowBlur = 12; q.shadowOffsetY = 6; box(q, '#4a231a', -w / 2, top + 4, w, hh, 13); q.restore(); box(q, lin(q, 0, top, 0, top + hh, '#fdf0d4', '#eed2a2'), -w / 2 + 5, top + 8, w - 10, hh - 9, 9); q.save(); roundPath(q, -w / 2 + 5, top + 8, w - 10, hh - 9, 9); q.clip(); imigongo(q, -w / 2 + 5, top + 8, w - 10, 14, 3.4); imigongo(q, -w / 2 + 5, top + hh - 15, w - 10, 14, 3.4); q.restore();
    const y0 = top + (hh + 7) / 2 - (33 + (lines.length - 1) * 31) / 2 + 27; // text sits midway between the two friezes
    lines.forEach((text, i) => kglText(q, text, 0, y0 + i * 31, i ? 25 : 33, i ? '#4a2a24' : '#a8291f', i ? FB : FD, w - 34));
  });
  putSprite(g, s, 0, -(h + 90) / 2 + 6);
}

// --- Mist -----------------------------------------------------------------
// Banks of mist that hang in the world and draw aside for Scotty, or jump when a drum sounds
const KGL_MIST = [];
for (let i = 0; i < 46; i++) { const c = i < 18 ? 1 + i * 2.55 : i < 26 ? 48 + (i - 18) * 1.7 : 88 + (i - 26) * 1.45; KGL_MIST.push([c * T, i < 18 ? 0 : i < 26 ? 1 : 2, kglHash(i * 3.1), kglHash(i * 7.7)]); }
function kglMistBanks(t, front) {
  const px = player.x + 24, py = player.y + 30, since = levelClock - kglBeat.at;
  for (const [i, [x0, zone, a, b]] of KGL_MIST.entries()) {
    if ((i % 3 === 0) !== front) continue;
    let x = x0 + Math.sin(t * 0.006 + a * 9) * 60; if (!onScreen(x, 0, 420)) continue;
    const base = zone === 0 ? kglTop(Math.floor(x0 / T)) * T - 18 : zone === 1 ? 800 : 806, y = base - b * (zone ? 90 : 34) + Math.sin(t * 0.01 + i) * 8;
    const d = x - px, near = Math.exp(-(d * d + (y - py) * (y - py) * 1.6) / 52000), push = (d < 0 ? -1 : 1) * near * 190; let al = (front ? 0.34 : 0.55) * (zone === 1 ? 0.75 : 1) * (1 - near * 0.85), dy = 0;
    if (since >= 0 && since < 50 && Math.abs(x - kglBeat.x) < 520) { const q = Math.sin(since / 50 * Math.PI) * (1 - Math.abs(x - kglBeat.x) / 520); dy = -q * 34; al *= 1 - q * 0.45; }
    streakCloud(ctx, x + push - camera.x, y + dy, 230 + a * 130, 32 + b * 26, zone === 2 ? '#fff3dc' : '#fffbea', al);
  }
}
function mistBand(y, h, shift, a) { // the wide bands that drift between the hills
  for (let i = 0; i < 5; i++) {
    const x = ((i * 460 + shift * (1 + (i % 3) * 0.25)) % 2300 + 2300) % 2300 - 350;
    streakCloud(ctx, x, y + Math.sin(i * 2 + shift * 0.01) * 10, 420, h, '#fffbe8', a);
  }
}
const kglEase = (x, a, b) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
function kglShafts(t, a) { // slow sunbeams
  const s = sprite('kglShafts', 380, 240, g => { g.scale(0.5, 0.5); g.translate(-380, -240); for (const [x, w, al] of [[60, 60, 0.5], [190, 110, 0.8], [370, 50, 0.45], [500, 130, 0.7]]) { const k = 0.52, q = document.createElement('canvas'); q.width = 760; q.height = 480; const c = q.getContext('2d'); c.transform(1, 0, k, 1, 0, 0); c.fillStyle = lin(c, x - w / 2, 0, x + w / 2, 0, 'rgba(255,247,205,0)', `rgba(255,247,205,${al * 0.6})`, 'rgba(255,247,205,0)'); c.fillRect(x - w / 2, 0, w, 480); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'destination-in'; c.fillStyle = lin(c, 0, 0, 0, 480, 'rgba(0,0,0,.2)', 'rgba(0,0,0,1)', 'rgba(0,0,0,0)'); c.fillRect(0, 0, 760, 480); g.drawImage(q, 0, 0); freeCanvas(q); } });
  ctx.globalAlpha = Math.max(0, a * 1.35 * (0.74 + 0.26 * Math.sin(t * 0.009))); ctx.drawImage(s.c, 60 + Math.sin(t * 0.0021) * 60, 60, 1500, 800); ctx.globalAlpha = 1;
}
function cranes(t, x0) { // grey crowned cranes, Rwanda's best-known bird, on their way to the marsh
  for (let i = 0; i < 5; i++) {
    const x = ((t * 1.1 + i * 74 + x0) % 2600 + 2600) % 2600 - 300, y = 236 + Math.abs(i - 2) * 30 + Math.sin(t * 0.02 + i) * 8, f = Math.sin(t * 0.13 + i * 0.7), s = 0.8;
    if (x < -80 || x > W + 80) continue;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    line(ctx, '#7c8a94', 3.5, 10, 0, 32, -7); line(ctx, '#5b6670', 2, -14, 2, -36, 7);
    disc(ctx, '#93a0a8', 0, 0, 16, 5.5, -0.08);
    for (const [c, k] of [['#eef2f0', 1], ['#7f8c96', 0.62]]) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(8, -2); ctx.quadraticCurveTo(-2, -26 * f * k, -16, -40 * f * k); ctx.quadraticCurveTo(-14, -14 * f * k, -10, 0); ctx.fill(); }
    disc(ctx, '#3d464e', 34, -8, 4, 3.4); disc(ctx, '#fff', 34, -7, 1.8); line(ctx, '#f2c230', 2, 31, -11, 27, -18); line(ctx, '#f2c230', 2, 33, -12, 32, -19); line(ctx, '#f2c230', 2, 35, -12, 37, -18); line(ctx, '#5b6670', 1.8, 38, -8, 44, -6);
    ctx.restore();
  }
}
function kglPit(g, w, t) { // a deep green gorge with a stream in it, never mistaken for ground
  box(g, lin(g, 0, -4, 0, 126, [0, 'rgba(18,66,60,0)'], [0.3, 'rgba(12,50,48,.95)'], [0.55, '#0a2426'], [1, '#041214']), -6, -4, w + 12, 130);
  for (const m of [0, 1]) { g.fillStyle = m ? 'rgba(3,14,18,.75)' : 'rgba(3,14,18,.6)'; g.beginPath(); const x = m ? w + 6 : -6, d = m ? -1 : 1; g.moveTo(x, 14); for (let i = 0; i < 7; i++) g.lineTo(x + d * (10 + (i * 37 % 13)), 26 + i * 17); g.lineTo(x, 128); g.fill(); }
  for (let k = 0; k < 2; k++) { g.fillStyle = k ? lin(g, 0, 74, 0, 128, '#5fd8c4', '#14606a') : 'rgba(120,230,210,.35)'; g.beginPath(); g.moveTo(-6, 128); for (let i = 0; i <= w + 12; i += 14) g.lineTo(-6 + i, 76 + k * 9 + Math.sin(i * 0.05 + t * (0.06 + k * 0.03) + k * 2) * 4); g.lineTo(w + 6, 128); g.fill(); }
  g.globalAlpha = 0.7; for (let i = 0; i < 3; i++) box(g, '#fff', (i * 57 + t * 0.7) % Math.max(20, w - 26) + 4, 96 + i * 10, 22, 2.4, 1); g.globalAlpha = 1;
}

// --- The view: from the volcanoes down to the garden fence ------------------
// Layers slide at speed f, so column c of the level stands behind x = f * 64 * c + (1 - f) * 800
const kglX = (f, c) => f * T * c + (1 - f) * 800, kglC = (f, x) => (x - (1 - f) * 800) / (f * T);
const kglNear = x => { const c = kglC(0.6, x), hill = Math.exp(-Math.pow((c - 102.5) / 5.5, 2)) * 150; const q = Math.max(0, Math.min(163, c)), u = kglEase(q, 108, 118); return (kglLand(q, 3) * (1 - u) + kglLand(q, 7) * u) * T + 8 - hill; };
const kglMid = (() => { const w = ridge(0, 26, 30, 1.8); return x => { const c = Math.max(0, Math.min(163, kglC(0.38, x))); return 330 + kglLand(c, 8) * T * 0.46 + w(x); }; })();
const kglFar = ridge(606, 62, 12, 1.5);
function kglVolcano(g, x, y, s, h, kind, c1, c2, seed) { // the Virungas; lit from the left
  if (!inView(g, x - s, s * 2)) return;
  const top = kind === 'teeth' ? [[-0.13, 0.9], [-0.1, 1], [-0.065, 0.88], [-0.03, 0.97], [0.005, 0.84], [0.04, 0.94], [0.075, 0.83], [0.12, 0.88]] : kind === 'crater' ? [[-0.1, 0.99], [-0.06, 0.95], [0.05, 0.945], [0.1, 0.985]] : kind === 'dome' ? [[-0.16, 0.93], [-0.05, 1], [0.05, 0.995], [0.17, 0.9]] : [[-0.02, 1], [0.025, 0.995]];
  const l = top[0], q = top[top.length - 1], out = () => { g.beginPath(); g.moveTo(x - s, y); g.bezierCurveTo(x - s * 0.46, y - h * 0.12, x - s * 0.26, y - h * 0.62, x + l[0] * s, y - h * l[1]); for (const [a, b] of top) g.lineTo(x + a * s, y - h * b); g.bezierCurveTo(x + s * 0.27, y - h * 0.6, x + s * 0.48, y - h * 0.12, x + s, y); g.closePath(); };
  out(); g.fillStyle = lin(g, x - s * 0.5, 0, x + s * 0.5, 0, c1, c1, c2); g.fill(); g.save(); g.clip();
  for (let i = 0; i < 22; i++) { const u = (i / 21 - 0.5) * 2, r = kglHash(i * 3.3 + seed); g.globalAlpha = 0.1 + r * 0.16; g.strokeStyle = i % 2 ? '#ffffff' : '#3d7f92'; g.lineWidth = 3 + r * 7; g.beginPath(); g.moveTo(x + u * s * 0.12, y - h * 0.97); g.bezierCurveTo(x + u * s * 0.18, y - h * 0.68, x + u * s * (0.3 + r * 0.08), y - h * 0.34, x + u * s * (0.72 + r * 0.2), y); g.stroke(); }
  g.globalAlpha = 0.3; for (let i = 0; i < 60; i++) { const r = kglHash(i * 1.7 + seed), u = (kglHash(i * 9.1 + seed) - 0.5) * 1.5; disc(g, '#4f9a92', x + u * s, y - h * (0.02 + r * 0.34) * (1 - Math.abs(u) * 0.6), 18 + r * 16, 7); }
  if (kind === 'dome') { g.globalAlpha = 0.85; poly(g, '#ffffff', x - s * 0.17, y - h * 0.93, x - s * 0.05, y - h * 1.02, x + s * 0.06, y - h * 1.02, x + s * 0.17, y - h * 0.9, x + s * 0.11, y - h * 0.88, x + s * 0.07, y - h * 0.92, x + s * 0.02, y - h * 0.86, x - s * 0.03, y - h * 0.92, x - s * 0.08, y - h * 0.85, x - s * 0.12, y - h * 0.91); }
  g.globalAlpha = 1; g.fillStyle = lin(g, 0, y - h * 0.5, 0, y, 'rgba(255,243,214,0)', 'rgba(255,243,214,.95)'); g.fillRect(x - s, y - h * 0.5, s * 2, h * 0.5); g.restore();
}
function kglPaintVolcanoes(g, w) {
  const y = 668; kglVolcano(g, 1905, y, 430, 226, 'cone', '#a9cfc9', '#86b6ba', 5); // Muhabura
  kglVolcano(g, 1600, y, 300, 128, 'crater', '#b3d5cb', '#93bfbf', 9); // Gahinga
  kglVolcano(g, 1290, y, 400, 214, 'teeth', '#9cc8c6', '#76abb4', 13); // Sabyinyo, the old man's teeth
  kglVolcano(g, 905, y, 380, 205, 'crater', '#a5cec8', '#83b4b9', 21); // Bisoke
  kglVolcano(g, 330, y, 640, 292, 'dome', '#b0d4c9', '#7fb2b8', 33); // Karisimbi, the highest
  for (const [x, yy, a, b, al] of [[250, 452, 210, 15, 0.8], [420, 480, 170, 12, 0.7], [1290, 520, 190, 14, 0.75], [1370, 548, 150, 10, 0.6], [900, 536, 170, 12, 0.7], [1880, 520, 170, 13, 0.75]]) streakCloud(g, x, yy, a, b, '#fffdf2', al);
}
function kglPaintHills(g, w) { // three folds of farmland, each a little nearer
  [[566, 40, 4, 1.7, '#a9d0b0', '#d5e6c0', ['#bcd9a6', '#94c3a2', '#d4e2ab'], 120, 0.42], [604, 34, 9, 1.4, '#8fc19a', '#c4dca6', ['#a7cf94', '#7fb48c', '#cbd99a', '#d8cc96'], 130, 0.5], [650, 30, 15, 1.9, '#74b083', '#b4d594', ['#90c27e', '#68a477', '#b9d088', '#d3c388'], 120, 0.6]].forEach(([y, amp, sd, wv, c1, c2, cols, d, hs], i) => {
    const a = ridge(y, amp, sd, wv); kglCurve(g, a, -20, w + 20, 860); g.fillStyle = lin(g, 0, y - amp, 0, y + 150, c1, c2); g.fill(); g.save(); g.clip(); patchwork(g, a, w, d, 8 + i, cols, 190);
    kglEach(g, 0, w, 27, 40, (x, k) => { const q = kglHash(k * 2.7 + i * 91); if (q < 0.5) disc(g, i ? '#5f9f78' : '#86b79c', x + q * 30, a(x) + 12 + kglHash(k + i) * 100, 7 + q * 8, 3.4 + q * 3); }); g.restore();
    kglEach(g, 0, w, 44, 30, (x, k) => { const q = kglHash(k * 4.1 + i * 13), px = x + q * 40; if (q > 0.35) hillHouse(g, px, a(px) + 10 + kglHash(k * 1.9 + i) * 78, hs * (0.85 + q * 0.4), '#f8efd8', q > 0.7 ? '#a9654e' : '#cf8f6a'); });
    kglEach(g, 0, w, 19, 30, (x, k) => { const q = kglHash(k * 6.3 + i * 7); if (q > 0.55) { const s = 0.15 + i * 0.05 + q * 0.06; eucalyptus(g, x + q * 20, a(x + q * 20) + 4, s, '#7f9f8c', '#6aa287', '#9fcc98', k); } });
    haze(g, w, y - amp - 20, 860, alphaHex('#f0f4dc', 0.28 - i * 0.06), alphaHex('#f7f3da', 0.45), alphaHex('#fff8e2', 1));
  });
}
function kglPaintFar(g, w) { // terraced slopes; the city begins on the right
  const a = kglFar, city0 = kglX(0.2, 100);
  // Kigali's towers along the ridge
  kglEach(g, city0, w, 47, 90, (x, k) => { const q = kglHash(k * 3.9), hh = (34 + q * 84) * kglEase(x, city0, city0 + 500), bw = 28 + kglHash(k * 1.3) * 26, px = x + q * 18; if (Math.abs(px - 2860) < 80 || hh < 16) return; box(g, lin(g, px, 0, px + bw, 0, '#f2f3e4', '#9dbfbe'), px, a(px) - hh + 12, bw, hh + 10); windowGrid(g, px + 3, a(px) - hh + 17, bw - 6, hh - 10, { seed: k + 3, cw: 4, ch: 3, gx: 4, gy: 5, lit: 0.85, colors: ['#5f95a0', '#86b3b8'], alpha: 0.75 }); if (q > 0.7) line(g, '#8fb3b3', 1.6, px + bw / 2, a(px) - hh + 12, px + bw / 2, a(px) - hh - 8); });
  cityTower(g, 2835, a(2860) + 12, 0.98);
  kglCurve(g, a, -20, w + 20, 860); g.fillStyle = lin(g, 0, 540, 0, 850, '#5fa56c', '#b0d28a'); g.fill();
  g.save(); g.clip(); patchwork(g, a, w, 180, 18, ['#7db96c', '#4f9561', '#b3d074', '#cfba78'], 260); terraces(g, a, w, 860, 21, 'rgba(30,85,60,.36)', 'rgba(238,250,190,.42)');
  g.strokeStyle = 'rgba(214,140,92,.65)'; g.lineWidth = 5; for (let k = 0; k < 9; k++) { const x = 180 + k * 390; if (!inView(g, x - 100, 300)) continue; g.beginPath(); g.moveTo(x, a(x) + 4); g.bezierCurveTo(x + 90, a(x) + 40, x - 60, a(x) + 80, x + 60, a(x) + 130); g.bezierCurveTo(x + 130, a(x) + 160, x + 20, a(x) + 190, x + 40, a(x) + 230); g.stroke(); }
  g.restore();
  kglEach(g, 0, w, 27, 40, (x, k) => { const q = kglHash(k * 2.1 + 5), dense = x > city0 ? 0.12 : 0.55, px = x + q * 24; for (let j = 0; j < (x > city0 ? 3 : 1); j++) { const p = kglHash(k * 5.7 + j * 31); if (p > dense) hillHouse(g, px + j * 9, a(px) + 20 + p * 130, 0.72 + p * 0.3, ['#fbf0d8', '#f3dcb6', '#e9eee2'][k % 3 < 0 ? 0 : k % 3], ['#c06a48', '#94503c', '#d08a5a', '#7f9aa3'][Math.floor(q * 4)]); } });
  kglEach(g, 0, w, 21, 60, (x, k) => { const q = kglHash(k * 8.9), px = x + q * 20; if (q > (x > city0 ? 0.72 : 0.38) && Math.abs(px - 2860) > 70) eucalyptus(g, px, a(px) + 8 + (q > 0.8 ? 40 : 0), 0.4 + kglHash(k) * 0.22, '#6b8a72', '#3f8560', '#93c982', k); });
  haze(g, w, 520, 860, alphaHex('#eef6d8', 0.1), alphaHex('#f1f6d6', 0.3), alphaHex('#fdf8df', 0.92));
}
function kglPaintMid(g, w) { // tea estate, forest edge, village slopes, then the Convention Centre on its hill
  const a = kglMid, X = c => kglX(0.38, c), F0 = X(44), V0 = X(63), D0 = X(89), C0 = X(113), dome = X(127);
  if (inView(g, dome - 700, 1500)) { // buildings either side of the dome
    for (let k = 0; k < 14; k++) { const x = dome - 620 + k * 105, q = kglHash(k * 7.3), hh = 70 + q * 100, bw = 62 + q * 30; if (Math.abs(x + 30 - dome) < 330) continue; const yy = a(x) + 14; box(g, lin(g, x, 0, x + bw, 0, ['#fff4dc', '#f0e2cc', '#e6efe8'][k % 3], '#a9bdb6'), x, yy - hh, bw, hh + 10); for (let j = 0; j < hh / 17 - 1; j++) { box(g, '#6fa0a8', x + 6, yy - hh + 9 + j * 17, bw - 12, 8); box(g, 'rgba(255,255,255,.5)', x + 6, yy - hh + 9 + j * 17, (bw - 12) * 0.4, 2.4); } box(g, '#ffffff', x - 3, yy - hh - 4, bw + 6, 5); }
    conventionCentre(g, dome, a(dome) + 10, 1.5);
  }
  kglCurve(g, a, -20, w + 20, 980); g.fillStyle = lin(g, 0, 560, 0, 940, '#4c9a55', '#9cc866'); g.fill();
  g.save(); g.clip();
  if (inView(g, 0, F0 + 100)) kglTeaHill(g, a, -30, F0 + 60, 960, 17, ['#2a6b42', '#4c9f4c', '#9fd35e'], 3);
  kglEach(g, F0, V0, 26, 60, (x, k) => { for (let j = 0; j < 5; j++) { const q = kglHash(k * 3.1 + j * 19), px = x + q * 26, py = a(px) + 10 + j * 44 + q * 20, s = 20 + q * 14; disc(g, '#1f5f43', px, py + 6, s * 1.3, s * 0.9); disc(g, '#358a50', px - 3, py, s * 1.05, s * 0.7); disc(g, '#79bf62', px - 9, py - 6, s * 0.5, s * 0.3); } });
  if (inView(g, V0, w - V0)) { terraces(g, x => a(x) + (x < V0 ? 400 : 0), w, 960, 25, 'rgba(20,76,48,.42)', 'rgba(226,246,160,.5)'); patchwork(g, x => a(x) + (x < V0 ? 400 : 0), w, 190, 44, ['#6fb255', '#3f8a50', '#b4cf62', '#d3b86a'], 260); }
  if (inView(g, C0 - 100, w)) { g.strokeStyle = '#d9cdb8'; g.lineWidth = 17; g.beginPath(); for (let x = Math.floor(C0 / 20) * 20; x <= w + 20; x += 20) g.lineTo(x, a(x) + 34); g.stroke(); g.strokeStyle = '#8b8a92'; g.lineWidth = 11; g.stroke(); g.setLineDash([12, 12]); g.strokeStyle = '#fff'; g.lineWidth = 1.6; g.stroke(); g.setLineDash([]); }
  g.restore();
  kglEach(g, 0, w, 37, 130, (x, k) => { // trees and roofs along the skyline of the slope
    const q = kglHash(k * 5.3 + 2), px = x + q * 28, yy = a(px) + 8, inCity = px > C0; if (inCity && Math.abs(px - dome - 60) < 390) return;
    if (px > F0 && px < V0) { if (q > 0.2) kglTreeSmall(g, px, yy + 8, 1 + q * 0.7, k); } else if (q > (px < F0 ? 0.62 : 0.4)) eucalyptus(g, px, yy, 0.8 + q * 0.5, '#6a7f5c', '#2f7a50', '#86c066', k + 60);
  });
  kglEach(g, V0 - 60, C0 + 40, 86, 160, (x, k) => { const q = kglHash(k * 2.9); hillHouse(g, x + q * 50, a(x + q * 50) + 34 + q * 80, 1.7 + q * 0.5, ['#fff0d4', '#f1cfa2', '#f7e6cc'][k % 3], q > 0.5 ? '#b0553a' : '#d07a4a'); if (q > 0.4) bananaPlant(g, x + q * 50 + 40, a(x) + 46 + q * 70, 0.4, '#2a7040', '#4f9f4c', '#b9e070', k); });
  kglEach(g, 60, F0 - 80, 210, 140, (x, k) => { const q = kglHash(k * 4.7), px = x + q * 80; g.save(); g.translate(px, a(px) + 62 + q * 60); g.scale((k % 2 ? -1 : 1) * 0.42, 0.42); kglPicker(g, ((k % 4) + 4) % 4, 20 * k); g.restore(); });
  if (inView(g, C0, w)) kglEach(g, C0 + 30, w, 92, 90, (x, k) => { const yy = a(x) + 24; if (Math.abs(x - dome) < 200) return; palmTree(g, x, yy, 62, { seed: k + 3, trunk: '#7a6a52', leaf: '#3a8a55', light: '#a5d872', size: 0.42, lean: 4 }); });
  haze(g, w, 560, 960, alphaHex('#f2f6d2', 0.16), alphaHex('#f5f5d2', 0.42));
}
function kglTreeSmall(g, x, y, s, seed) { if (!inView(g, x - 50 * s, 100 * s)) return; line(g, '#5a4636', 5 * s, x, y, x, y - 46 * s); const L = []; for (let i = 0; i < 16; i++) { const q = kglHash(seed * 9 + i * 2.7), p = kglHash(seed * 5 + i * 6.1); L.push([x + (q - 0.5) * 66 * s, y - 52 * s - p * 38 * s, (9 + q * 7) * s]); } for (const [a, b, r] of L) disc(g, '#1f6344', a, b + 4, r * 1.2, r); for (const [a, b, r] of L) disc(g, '#3d9454', a - 2, b, r, r * 0.75); for (const [a, b, r] of L) if (b < y - 66 * s || a < x - 12 * s) disc(g, '#86c866', a - 5 * s, b - 4 * s, r * 0.5, r * 0.32); }
function kglPaintNear(g, w) { // the slope just behind the path
  const a = kglNear, X = c => kglX(0.6, c), F0 = X(47), V0 = X(62), D0 = X(90), C0 = X(115), K0 = 5790;
  // big trees stand behind the slope's edge
  kglEach(g, X(3), F0 - 60, 520, 340, (x, k) => { const q = kglHash(k * 3.7), px = x + q * 160, y = a(px) + 10; line(g, '#5a4636', 11, px, y, px + 6, y - 170); line(g, '#8a6a4c', 3, px - 3, y, px + 2, y - 165); line(g, '#5a4636', 6, px + 4, y - 120, px + 46, y - 178); line(g, '#5a4636', 6, px + 3, y - 130, px - 44, y - 186); for (const [dx, dy, rx] of [[-46, -196, 76], [44, -190, 84], [0, -226, 92]]) kglCrown(g, px + dx, y + dy, rx, 24, k + dx, ['#2a6b45', '#47985a', '#8fcf6e']); });
  kglEach(g, F0, V0, 118, 250, (x, k) => { const q = kglHash(k * 7.9), px = x + q * 50, y = Math.max(840, a(px) + 60); g.fillStyle = lin(g, px - 20, 0, px + 22, 0, '#8a7258', '#54483f'); g.beginPath(); g.moveTo(px - 34, y); g.quadraticCurveTo(px - 13, y - 90, px - 11, y - 420 - q * 90); g.lineTo(px + 11, y - 420 - q * 90); g.quadraticCurveTo(px + 13, y - 90, px + 38, y); g.fill(); for (const [dx, dy, rx] of [[-50, -420, 90], [54, -440, 86], [4, -490, 104]]) kglCrown(g, px + dx, y + dy - q * 80, rx, 44, k * 3 + dx, ['#1f5f45', '#358a54', '#7cc262']); g.strokeStyle = '#3a7a50'; g.lineWidth = 4; g.beginPath(); g.moveTo(px + 20, y - 420); g.quadraticCurveTo(px + 60, y - 300, px + 118, y - 430); g.stroke(); });
  kglEach(g, V0 - 40, C0 - 60, 205, 330, (x, k) => { const q = kglHash(k * 9.1), px = x + q * 70; if (q > 0.62 && px < D0) kglHouseSmall(g, px + 90, a(px + 90) + 8, k); bananaPlant(g, px, a(px) + 12, 1.05 + q * 0.5, '#256b40', '#439a4a', '#b2de6a', k + 9); if (q > 0.45) leafTree(g, px + 118, a(px + 118) + 10, 1.9 + q * 0.6, '#22623c', '#3c8c4a', '#97cc5e', k); });
  if (inView(g, C0 - 100, w)) kglPaintStreet(g, a, C0, K0, w);
  kglCurve(g, a, -20, w + 20, 980); g.fillStyle = lin(g, 0, 640, 0, 940, '#3f8f49', '#1c5638'); g.fill(); g.save(); g.clip();
  if (inView(g, 0, F0 + 60)) kglTeaHill(g, a, -40, F0 + 40, 960, 30, ['#1d5a3a', '#3b9048', '#8fcb58'], 11, 0.05);
  kglEach(g, F0, C0, 17, 50, (x, k) => { for (let j = 0, y = a(x) + 14; y < 900; j++, y += 30 + j * 3) { const q = kglHash(k * 1.7 + j * 23); if (q > 0.16) disc(g, ['#2a7440', '#3f9048', '#5aa850'][Math.floor(q * 3)], x + q * 20, y + q * 14, 13 + q * 6, 8); } });
  if (inView(g, C0 - 60, w)) kglPaintRoad(g, a, C0, K0, w);
  g.restore();
  if (inView(g, 0, F0)) kglBushes(g, x => a(x) - 3, -20, F0, 34, 22, ['#1d5a3a', '#3b9048', '#8fcb58'], 7);
  if (inView(g, F0, C0 - F0)) { kglGrass(g, F0, C0, x => a(x) + 3, 30, ['#2a7440', '#4f9f4c', '#8cc858'], 9, 3); kglEach(g, F0, V0, 74, 60, (x, k) => { const y = a(x) + 6; for (let i = 0; i < 9; i++) { const u = -Math.PI * (0.06 + i * 0.11); g.strokeStyle = Math.cos(u) < 0.2 ? '#5fb25a' : '#2f7d48'; g.lineWidth = 5; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(u) * 24, y + Math.sin(u) * 46, x + Math.cos(u) * 46, y + Math.sin(u) * 34); g.stroke(); } }); }
  if (inView(g, D0, C0 - D0)) kglEach(g, D0 + 40, C0 - 60, 150, 60, (x, k) => { const q = kglHash(k * 3.3), y = a(x) + 8; disc(g, '#5a6a62', x, y, 34 + q * 16, 22 + q * 8); disc(g, '#8f9d8c', x - 6, y - 5, 26 + q * 12, 13 + q * 6); disc(g, '#cdd3b8', x - 12, y - 10, 12, 4.6); disc(g, '#4f9f4c', x + 12, y - 12, 13, 4); });
  haze(g, w, 420, 960, alphaHex('#f0f5cc', 0.1), alphaHex('#f2f2cc', 0.24));
}
function kglHouseSmall(g, x, y, k) { if (inView(g, x - 100, 200)) { g.save(); g.translate(x, y); g.scale(0.86, 0.86); kglHouse(g, 0, 0, 150, 84, ((k % 3) + 3) % 3); g.restore(); } }
function kglPaintStreet(g, a, C0, K0, w) { // houses, palms and lamps of the clean streets, then the campus
  kglEach(g, C0 + 30, K0 - 160, 176, 150, (x, k) => { const q = kglHash(k * 6.1), y = a(x + 60) + 14, bw = 128, hh = 92 + q * 74, c = [['#fff0d6', '#c06a48'], ['#e9f0e6', '#5f95a0'], ['#fbe0b8', '#a84a3a'], ['#f4ead8', '#4f8f6a']][((k % 4) + 4) % 4];
    box(g, lin(g, x, 0, x + bw, 0, c[0], c[0], '#c3b5a0'), x, y - hh, bw, hh + 60); box(g, c[1], x - 6, y - hh - 9, bw + 12, 13, 4); for (let j = 0; j < Math.floor(hh / 44); j++) for (let i = 0; i < 3; i++) { box(g, '#ffffff', x + 12 + i * 38, y - hh + 14 + j * 44, 28, 26, 3); box(g, lin(g, 0, y - hh + 16 + j * 44, 0, y - hh + 38 + j * 44, '#a9d6dc', '#5a93a2'), x + 14 + i * 38, y - hh + 16 + j * 44, 24, 22, 2); box(g, c[1], x + 11 + i * 38, y - hh + 39 + j * 44, 30, 4, 2); } });
  kglEach(g, C0 + 10, K0 - 90, 176, 160, (x, k) => palmTree(g, x - 12, a(x - 12) + 8, 128 + kglHash(k) * 30, { seed: k + 40, trunk: '#8a7458', leaf: '#2f8a52', light: '#b2e078', size: 0.72, lean: 6 }));
  if (inView(g, K0 - 40, 1100)) africaCampus(g, K0, a(K0 + 500) + 2);
}
function kglPaintRoad(g, a, C0, K0, w) {
  const strip = (off, h, c, x0 = C0 - 40, x1 = w + 20) => { g.fillStyle = c; const v = g.view, p = Math.floor(Math.max(x0, v.x - 40) / 20) * 20, q = Math.min(x1, v.x + v.w + 40); g.beginPath(); for (let x = p; x <= q + 20; x += 20) g.lineTo(x, a(x) + off); for (let x = p + Math.ceil((q + 20 - p) / 20) * 20; x >= p; x -= 20) g.lineTo(x, a(x) + off + h); g.fill(); };
  strip(-4, 120, '#4f9f55'); strip(0, 8, '#8fd070'); strip(8, 8, '#efe6d2'); strip(16, 5, '#a89c90'); strip(21, 46, '#6f7078'); strip(21, 3, 'rgba(255,255,255,.35)'); strip(67, 7, '#efe6d2'); strip(74, 90, '#4a9a50');
  g.strokeStyle = '#ffffff'; g.lineWidth = 3; g.setLineDash([30, 26]); const v = g.view, p = Math.floor((Math.max(C0 - 40, v.x - 60)) / 56) * 56; g.beginPath(); for (let x = p; x <= v.x + v.w + 60; x += 14) g.lineTo(x, a(x) + 44); g.stroke(); g.setLineDash([]);
}
function africaCampus(g, x, y) { // CMU-Africa in Kigali Innovation City: long shaded floors, terracotta fins, a red gateway
  const W0 = 1000; g.save(); g.translate(x, y);
  disc(g, 'rgba(20,50,40,.25)', W0 / 2, 4, W0 * 0.54, 13);
  const wing = (x0, w, fl, seed) => { const h = fl * 74 + 12; box(g, lin(g, 0, -h, 0, 0, '#fff7e6', '#e2d2b6'), x0, -h, w, h);
    for (let f = 0; f < fl; f++) { const yy = -14 - f * 74 - 56; box(g, lin(g, x0, yy, x0 + w, yy + 56, '#cdeaf0', '#7fb2bf', '#5b8f9f'), x0 + 8, yy, w - 16, 56); poly(g, 'rgba(255,255,255,.35)', x0 + w * 0.2, yy, x0 + w * 0.32, yy, x0 + w * 0.22, yy + 56, x0 + w * 0.1, yy + 56);
      const n = Math.floor((w - 20) / 15); for (let i = 0; i < n; i++) { const q = kglHash(i * 2.3 + f * 7 + seed); if (q < 0.2) continue; const px = x0 + 12 + i * 15; box(g, lin(g, px, 0, px + 8, 0, q > 0.6 ? '#e59a63' : '#d27f4a', '#8f4527'), px, yy - 3, 7.5, 62); }
      box(g, '#fffdf6', x0 - 5, yy + 58, w + 10, 9); box(g, 'rgba(90,60,50,.28)', x0, yy + 67, w, 4); }
    box(g, lin(g, 0, -h - 18, 0, -h, '#ffffff', '#e7dcc8'), x0 - 22, -h - 15, w + 44, 16, 3); box(g, 'rgba(80,50,50,.28)', x0, -h, w, 7); for (let i = 0; i < 5; i++) box(g, '#3f6f92', x0 + 30 + i * 46, -h - 25, 38, 11, 2); };
  wing(0, 392, 3, 1); wing(566, 434, 2, 9);
  // open court between the wings, with its stair
  box(g, lin(g, 0, -200, 0, 0, '#8fc6d2', '#d9efe6'), 392, -196, 174, 196); for (let i = 0; i < 4; i++) box(g, 'rgba(255,255,255,.7)', 392, -196 + i * 48, 174, 5); for (let i = 0; i < 6; i++) box(g, 'rgba(255,255,255,.55)', 400 + i * 30, -196, 3, 196);
  // gateway
  box(g, '#7d0a20', 398, -268, 162, 268, 5); box(g, lin(g, 398, 0, 556, 0, '#ee3350', '#c41230', '#a20d28'), 400, -266, 154, 266, 4); box(g, 'rgba(255,255,255,.35)', 400, -266, 154, 5, 2);
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '43px ' + FD; g.fillText('CMU', 477, -208); g.font = '33px ' + FD; g.fillText('AFRICA', 477, -172); g.textAlign = 'left'; imigongo(g, 414, -156, 126, 20, 4);
  box(g, '#5a0a1a', 424, -118, 106, 118, 4); box(g, lin(g, 0, -112, 0, 0, '#fff0bf', '#ffc96a'), 430, -112, 94, 112); for (const px of [460, 491]) box(g, '#7d0a20', px, -112, 3.4, 112); box(g, '#fffaf0', 384, -6, 190, 8, 2); box(g, '#e6dcc8', 370, 1, 218, 8, 2);
  // flags: Rwanda's sky blue, yellow and green with its sun
  for (const [px, k] of [[600, 0], [340, 1]]) { line(g, '#dfe6ea', 4, px, 0, px, -330); disc(g, '#ffd24d', px, -332, 5); if (k) { box(g, '#c41230', px - 78, -326, 76, 46, 2); g.fillStyle = '#fff'; g.font = '24px ' + FD; g.fillText('CMU', px - 66, -295); } else { box(g, '#2f9fdb', px + 2, -326, 78, 26); box(g, '#f8d12e', px + 2, -300, 78, 12); box(g, '#2f7a3f', px + 2, -288, 78, 12); for (let i = 0; i < 12; i++) { const u = i / 12 * TAU; line(g, '#f8d12e', 1.8, px + 64, -313, px + 64 + Math.cos(u) * 9, -313 + Math.sin(u) * 9); } disc(g, '#f8d12e', px + 64, -313, 4.4); } }
  for (const [px, s] of [[-30, 2.5], [250, 1.7], [700, 2], [905, 2.7], [1030, 2.2]]) leafTree(g, px, 6, s, '#2a7044', '#46985076'.slice(0, 7), '#a2d866', px);
  for (let i = 0; i < 30; i++) { const q = kglHash(i * 3.3), px = 10 + i * 34; if (px > 380 && px < 580) continue; disc(g, '#2a7044', px, -4, 18, 11); disc(g, '#4f9f4c', px - 3, -8, 14, 7); disc(g, i % 2 ? '#ff7d9a' : '#ffd860', px + q * 8 - 6, -11, 3.6); }
  g.restore();
}

// --- Fuad, and the business of beating him --------------------------------
// mode: 0 pacing, 1 folding a report, 2 loading the rolling briefcase, 3 calling an all-hands meeting.
// Each plan is announced for `wind` frames before anything leaves his hands.
const FUAD = { REPORT: 1, CASE: 2, MEETING: 3, WIND: 58, CALL: 66 };
const FUAD_SAYS = { 1: 'Quarterly reports!', 2: 'Let me roll this out!', 3: 'All-hands meeting!', 11: 'Good feedback!', 12: 'Let\u2019s circle back!', 13: 'Now THAT is a pivot!', 20: 'Hire that dog!', 31: 'Oops! After you.', 32: 'Take five. I insist!', 33: 'Sorry! Coffee break?' };
const FUAD_BREAK = 110; // frames he gives Scotty to recover after a bump
function fuadPace(b) { return (b.phase === 2 ? 2.6 : 1.7) * (b.guard > 0 ? 1.35 : 1); }
function fuadSay(b, n, len) { b.say = n; b.sayT = len; }
function fuadCaseOut() { return bossProjectiles.some(p => p.kind === FUAD.CASE); }
function fuadAttack(b) {
  const plan = b.phase === 1 ? [FUAD.REPORT, FUAD.CASE] : [FUAD.REPORT, FUAD.MEETING, FUAD.CASE];
  b.mode = plan[(b.shots - 1) % plan.length]; b.wind = b.mode === FUAD.MEETING ? FUAD.CALL : FUAD.WIND; b.dir = player.x + 24 > b.x + 40 ? 1 : -1; b.vx = 0;
  fuadSay(b, b.mode, b.wind + 26); playSound('charge');
  if (b.mode === FUAD.MEETING) { const lo = b.startX - 330, hi = b.startX + 330, mid = Math.max(lo + 190, Math.min(hi - 190, player.x + 24)); b.m0 = mid - 230; b.m1 = mid; b.m2 = mid + 230; }
}
function fuadUpdate(b) {
  fuadCases();
  if (b.sayT > 0) b.sayT--;
  if (b.inv === undefined) b.inv = player.invincible;
  if (player.invincible > b.inv + 20) { // Scotty has just been hurt: whatever he was up to, he drops it, backs off and makes light of it
    b.gloat = FUAD_BREAK; b.mode = 0; b.wind = 0; b.rest = 0; b.oops = ((b.oops || 0) % 3) + 1; for (const p of bossProjectiles) { p.life = 1; dust(p.x + p.w / 2, p.y + p.h / 2, 3, 2); } fuadSay(b, 30 + b.oops, FUAD_BREAK);
    b.away = b.x + 40 >= player.x + 24 ? 1 : -1; if (Math.abs(b.x + b.away * 110 - b.startX) > b.patrol + 40) b.away *= -1;
  }
  b.inv = player.invincible;
  if (b.gloat > 0) { b.gloat--; b.attackTimer = Math.min(b.attackTimer, b.attackCooldown - 45); b.vx = b.gloat > FUAD_BREAK - 32 ? b.away * 3.2 : 0; return; }
  if (b.mode > 0) {
    b.vx = 0;
    if (--b.wind <= 0) {
      const dx = player.x + 24 - (b.x + 40), dir = Math.sign(dx) || 1;
      if (b.mode === FUAD.REPORT) { // a lob that lands where Scotty stood; the second phase sends copies to everybody
        for (const k of b.phase === 1 ? [1] : [0.55, 1, 1.45]) bossShoot({ kind: FUAD.REPORT, x: b.x + 36, y: b.y - 26, vx: dir * Math.max(2.4, Math.min(6.4, Math.abs(dx) / 92)) * k, vy: -2.6, gravity: 0.062, w: 8, h: 6, life: 240 });
        playSound('whoosh');
      } else if (b.mode === FUAD.CASE) { bossShoot({ kind: FUAD.CASE, x: b.x + 14, y: GROUND_Y - 44, vx: b.dir * (b.phase === 1 ? 4.4 : 5.6), home: b.phase === 2 ? 1 : 0, dir: b.dir, w: 52, h: 42, life: b.phase === 1 ? 170 : 196 }); b.guard = 0; playSound('whoosh'); } // no briefcase, no cover
     
      else for (const x of [b.m0, b.m1, b.m2]) bossShoot({ kind: FUAD.MEETING, x: x - 20, y: 199, vx: 0, vy: 1, gravity: 0.2, w: 40, h: 40, life: 200 });
      b.mode = 0; b.rest = 26;
    }
    return;
  }
  if (b.rest > 0) { b.rest--; b.vx = 0; return; }
  if (!b.vx) b.vx = (b.x > b.startX ? -1 : 1) * fuadPace(b);
  else b.vx = Math.sign(b.vx) * fuadPace(b);
  if (b.phase === 2 && !b.vy && b.guard <= 0 && b.animTimer % 96 === 0) b.vy = -8.5; // full of energy now
}
function fuadGrace(b) { // kindnesses for people who chase and jump: rising past him never hurts, nor does brushing his sleeve, nor does touching him while he shelters under the briefcase or stands back to apologise
  const stomping = player.vy > 0 && player.y + player.h - 16 < b.y + b.h / 2, rising = player.vy < 0 && !player.onGround, sleeve = Math.min(player.x + player.w - b.x, b.x + b.w - player.x) < 14;
  b.brush = gameMode !== 2 && b.hitFlash <= 0 && (rising || ((sleeve || b.guard > 0 || b.gloat > 0) && !stomping)) && rectsOverlap(player, b) ? 1 : 0;
  if (b.brush) b.hitFlash = 1; // one frame of the same grace a stomp gives
}
function fuadStomped(b) { b.gloat = 0; b.mode = 0; b.wind = 0; b.rest = 0; b.attackTimer = b.attackCooldown - 85; // a prompt reply, under cover of the briefcase
  b.vx = (player.x + 24 > b.x + 40 ? -1 : 1) * fuadPace(b); if (Math.abs(b.x + b.vx * 40 - b.startX) > b.patrol) b.vx *= -1; fuadSay(b, 10 + Math.min(3, b.maxHP - b.hp), 95); }
function fuadCases() { for (const p of bossProjectiles) if (p.kind === FUAD.REPORT && p.age < 24) { const w = 8 + 22 * Math.min(1, p.age / 22), h = w * 0.73; p.x += (p.w - w) / 2; p.y += (p.h - h) / 2; p.w = w; p.h = h; } // a report unfolds as it leaves his hand, so it is never full size at close range
  else if (p.kind === FUAD.CASE) p.vx = p.dir * Math.min(1, (p.age + 6) / 32) * (p.home ? 5.6 * Math.cos(Math.min(p.age, 190) * Math.PI / 190) : 4.4); } // rolls out, slows, and comes home
function kglPlane(g, s) { g.save(); g.scale(s, s); poly(g, '#223063', -19, -14, 23, 1, -19, 15, -12, 1); poly(g, '#ffffff', -16, -11, 19, 0, -10, 0); poly(g, '#c3cfee', -16, 11.5, 19, 0, -10, 0); poly(g, '#8fa0cf', -10, 0, 19, 0, -7, 6); line(g, '#c41230', 1.8, -8, -5, 5, -2); line(g, '#4f9f5a', 1.5, -9, -7.6, 0, -5.4); g.restore(); }
function kglBriefcase(g, open) { // origin at its centre, 50 x 36
  box(g, '#fff2cc', -28, -20, 56, 41, 8); box(g, '#3a1a10', -7, -27, 14, 10, 4); box(g, '#ffd76a', -5, -25, 10, 6, 3); box(g, lin(g, 0, -18, 0, 19, '#d08a4a', '#a35f2e', '#6a3618'), -25, -18, 50, 36, 6); box(g, 'rgba(255,240,200,.45)', -21, -16, 42, 3, 1.5); box(g, '#5a2c14', -25, -3, 50, 3.4); for (const x of [-14, 10]) box(g, '#ffd76a', x, -6, 6, 9, 1.6); for (const m of [-1, 1]) { box(g, '#5a2c14', m > 0 ? 18 : -25, 11, 7, 7, 2); }
}
function kglProjectile(g, p) {
  if (p.kind === FUAD.CASE) { const u = p.age * 0.3 * Math.sign(p.vx || 1); g.translate(0, -1 + Math.sin(p.age * 0.7) * 1.2); g.rotate(Math.max(-0.09, Math.min(0.09, -p.vx * 0.012))); kglBriefcase(g); for (const x of [-15, 15]) { disc(g, '#1d1a22', x, 19, 6.4); disc(g, '#c9ced8', x, 19, 3.6); line(g, '#1d1a22', 1.6, x - Math.cos(u) * 3.4, 19 - Math.sin(u) * 3.4, x + Math.cos(u) * 3.4, 19 + Math.sin(u) * 3.4); } return; }
  if (p.kind === FUAD.MEETING) { g.rotate(Math.sin(p.age * 0.16) * 0.1); putSprite(g, kglInvite(), 0, 0); return; }
  g.rotate(Math.atan2(p.vy, p.vx)); kglPlane(g, 0.45 + 0.6 * Math.min(1, p.age / 22));
}
function kglInvite() { return sprite('kglInvite', 70, 74, g => { box(g, '#fff2cc', -29, -29, 58, 60, 9); box(g, '#2a2140', -26, -26, 52, 54, 7); box(g, '#fffdf6', -24, -24, 48, 50, 5); box(g, '#c41230', -24, -24, 48, 16, 5); kglText(g, '9:00', 0, -11.5, 13, '#fff', FD); for (const x of [-13, 13]) { box(g, '#2a2140', x - 2.4, -33, 5, 12, 2.4); } for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) box(g, j === 1 && i === 2 ? '#c41230' : '#cdd3e6', -19 + i * 10, -4 + j * 9, 7.4, 6.4, 1.4); }); }
function kglBubble(g, x, y, text, k) { // speech bubble with its tail at x, y
  g.save(); g.translate(x, y); g.scale(k, k); g.font = '27px ' + FB; const w = g.measureText(text).width + 44; const sx = Math.max(20 + w / 2 - x, Math.min(W - 20 - w / 2 - x, 0));
  g.fillStyle = 'rgba(30,16,44,.9)'; roundPath(g, sx - w / 2 - 4, -70, w + 8, 56, 27); g.fill(); poly(g, 'rgba(30,16,44,.9)', -14, -18, 14, -18, 0, 5); box(g, '#fffdf4', sx - w / 2, -66, w, 48, 23); poly(g, '#fffdf4', -9, -19, 9, -19, 0, -4); label(text, sx, -32, 27, '#2a1a3e'); g.restore();
}
function fuadOver(t) { // what he says, and where the meetings will land
  const b = boss; if (!b || bossIntroTimer > 0) return;
  if (b.mode === FUAD.MEETING && b.alive) for (const x of [b.m0, b.m1, b.m2]) { const k = 1 - b.wind / FUAD.CALL, sx = x - camera.x; kglTarget(ctx, sx, k, t); ctx.globalAlpha = Math.min(1, k * 3); putSprite(ctx, kglInvite(), sx, 219 + Math.sin(t * 0.3 + x) * 4, 0.6 + 0.4 * Math.min(1, k * 2)); ctx.globalAlpha = 1; }
  for (const p of bossProjectiles) if (p.kind === FUAD.MEETING) kglTarget(ctx, p.x + 20 - camera.x, 1, t);
  if (b.mode === FUAD.CASE && b.alive) for (let i = 0; i < 4; i++) { const q = (t * 0.05 + i * 0.25) % 1, x = b.x + 40 - camera.x + b.dir * (74 + i * 44); ctx.globalAlpha = 0.35 + 0.6 * Math.max(0, Math.sin((q) * Math.PI)); poly(ctx, '#3a1a10', x - b.dir * 13, GROUND_Y - 42, x + b.dir * 13, GROUND_Y - 22, x - b.dir * 13, GROUND_Y - 2); poly(ctx, '#ffd24d', x - b.dir * 9, GROUND_Y - 35, x + b.dir * 8, GROUND_Y - 22, x - b.dir * 9, GROUND_Y - 9); ctx.globalAlpha = 1; }
  if (!b.alive && gameState === 'bossDefeated' && !usedPassNoPass[currentLevel]) { b.say = 20; b.sayT = 60; }
  if (b.sayT > 0 && b.say) kglBubble(ctx, b.x + 40 - camera.x, b.y - (!b.alive ? 76 : b.guard > 0 ? 108 : 58), FUAD_SAYS[b.say], Math.min(1, b.sayT / 8));
}
function kglTarget(g, x, k, t) { const r = 34 + (1 - k) * 34; g.save(); g.translate(x, GROUND_Y + 1); g.scale(1, 0.24); disc(g, 'rgba(120,6,28,.42)', 0, 0, 36); g.strokeStyle = '#fff'; g.lineWidth = 11; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); g.strokeStyle = '#e2203f'; g.lineWidth = 6; g.setLineDash([20, 12]); g.lineDashOffset = -t; g.stroke(); g.setLineDash([]); g.restore(); }

function paintFuad(g, p) { // bald, glasses, sharp navy suit, briefcase, and always up for a chat
  if (boss && boss.brush) p = { ...p, hurt: false };
  const b = boss || {}, live = boss && gameState === 'bossFight' && bossIntroTimer <= 0 && boss.alive, mode = live ? b.mode || 0 : 0, w = mode ? 1 - b.wind / (mode === FUAD.MEETING ? FUAD.CALL : FUAD.WIND) : 0, out = live && fuadCaseOut(), guard = live && b.guard > 0 && !(mode === FUAD.CASE && w > 0.5);
  const gloat = live && b.gloat > 0 && !guard;
  const crouch = mode === FUAD.CASE && !guard ? Math.min(1, w * 4) * 13 : 0, skin = '#dca878', shade = '#a86f48';
  g.save(); if (crouch) { g.scale(1.03, 1 - crouch * 0.009); }
  // legs: pressed trousers, polished shoes
  for (const m of [-1, 1]) { const f = m * 13 + p.step * m * 0.5; line(g, p.rim, 17, m * 11, -30, f, -9); line(g, '#1a2348', 13, m * 11, -30, f, -9); line(g, 'rgba(150,175,240,.5)', 1.8, m * 11 - 2, -30, f - 2, -9); g.fillStyle = '#4a2418'; g.beginPath(); g.moveTo(f - 9, 1); g.lineTo(f - 9, -8); g.quadraticCurveTo(f + 2, -13, f + 9, -7); g.quadraticCurveTo(f + 19, -5, f + 18, 1); g.closePath(); g.fill(); line(g, 'rgba(255,220,190,.7)', 1.6, f + 3, -8, f + 12, -5); }
  g.translate(0, -p.hop - (gloat ? Math.abs(Math.sin(p.t * 0.35)) * 3 : 0)); if (mode) g.rotate(mode === FUAD.CASE ? 0.1 : Math.sin(p.t * 0.7) * 0.012);
  const swing = Math.sin(p.t * 0.12), sleeve = (x0, y0, x1, y1, x2, y2, hand = 1) => { line(g, p.rim, 17, x0, y0, x1, y1, x2, y2); line(g, '#33467f', 13, x0, y0, x1, y1, x2, y2); const d = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / d, uy = (y2 - y1) / d; line(g, '#ffffff', 11, x2 + ux * 2, y2 + uy * 2, x2 + ux * 5, y2 + uy * 5); if (hand) { disc(g, skin, x2 + ux * 11, y2 + uy * 11, 7, 6.6); disc(g, 'rgba(255,240,215,.5)', x2 + ux * 11 - 2, y2 + uy * 11 - 2, 2.6); } };
  // far arm
  if (guard && !mode) sleeve(24, -66, 36, -88, 24, -118); else if (mode === FUAD.REPORT) { sleeve(24, -66, 36, -52, 44, -66); } else if (mode === FUAD.MEETING) { sleeve(24, -66, 40, -80, 44, -104 + Math.sin(p.t * 0.5) * 3); }
  // jacket
  const suit = () => { g.beginPath(); g.moveTo(-32, -22); g.quadraticCurveTo(-39, -48, -35, -62); g.quadraticCurveTo(-32, -74, -18, -76); g.lineTo(18, -76); g.quadraticCurveTo(32, -74, 35, -62); g.quadraticCurveTo(39, -48, 32, -22); g.quadraticCurveTo(0, -16, -32, -22); g.closePath(); };
  g.strokeStyle = p.rim; g.lineWidth = 5; suit(); g.stroke(); suit(); g.fillStyle = lin(g, -36, 0, 36, 0, '#46598f', '#33467f', '#1d2850'); g.fill();
  g.save(); suit(); g.clip(); g.strokeStyle = 'rgba(190,205,255,.18)'; g.lineWidth = 1.2; for (let x = -36; x < 40; x += 7) { g.beginPath(); g.moveTo(x, -78); g.lineTo(x * 1.08, -16); g.stroke(); } line(g, '#141b38', 2, 1, -36, 2, -17); g.restore();
  poly(g, '#ffffff', -12, -77, 12, -77, 2, -36); poly(g, '#dfe5f4', 2, -36, 12, -77, 6, -77); poly(g, '#c41230', -4.6, -74, 5, -74, 7, -48, 1.6, -38, -5, -48); poly(g, '#ee4a62', -4.6, -74, -1, -74, -1.6, -46, -5, -48); poly(g, '#93102a', -4.6, -74, 5, -74, 3, -67, -2.6, -67);
  poly(g, '#26345f', -12, -77, -25, -73, -20, -56, -14, -58, 0, -35); poly(g, '#1b2650', 12, -77, 25, -73, 21, -56, 15, -58, 2, -35); line(g, 'rgba(190,205,255,.5)', 1.4, -13, -76, -20, -57, -14, -58); disc(g, '#ffd76a', 2, -29, 2); poly(g, '#ffffff', 15, -51, 26, -53, 25, -46, 16, -46); poly(g, '#c41230', 17, -53, 21, -58, 24, -53);
  // head: a good shine, round glasses and a wide smile
  const hx = 2, hy = -99; line(g, shade, 13, 1, -80, 1, -74); disc(g, p.rim, hx, hy, 27.5, 29.5); disc(g, shade, -22, hy + 2, 6, 8); disc(g, skin, -21, hy + 2, 4, 6); disc(g, rad(g, hx - 9, hy - 14, 46, '#f3cfa4', skin, shade), hx, hy, 25, 27); disc(g, 'rgba(255,250,235,.8)', -7, hy - 19, 8.5, 4.2, -0.4); disc(g, 'rgba(255,250,235,.55)', 6, hy - 23, 3.4, 1.8, -0.1);
  g.save(); g.beginPath(); g.ellipse(hx, hy, 25, 27, 0, 0, TAU); g.clip(); disc(g, 'rgba(96,62,44,.30)', hx + 3, hy + 23, 24, 14); disc(g, 'rgba(230,110,90,.35)', -6, hy + 9, 6, 4); disc(g, 'rgba(230,110,90,.35)', 19, hy + 9, 6, 4); g.restore();
  bossEyes(g, p, 7, hy - 1, 10); for (const m of [-1, 1]) { g.fillStyle = 'rgba(190,228,255,.28)'; roundPath(g, 7 + m * 10.4 - 10, hy - 11, 20, 19, 8); g.fill(); g.strokeStyle = '#1d1a26'; g.lineWidth = 3.2; g.stroke(); line(g, 'rgba(255,255,255,.85)', 1.8, 7 + m * 10.4 - 5, hy - 7, 7 + m * 10.4 - 1, hy - 8.4); } line(g, '#1d1a26', 3, -13, hy - 4, -21, hy - 3); line(g, '#1d1a26', 2.6, 6, hy - 3, 8.4, hy - 3);
  const lift = mode ? 3 : 0; line(g, '#4a3024', 3.6, -9, hy - 15 - lift, 0, hy - 17 - lift); line(g, '#4a3024', 3.6, 13, hy - 17 - lift, 22, hy - 14.5 - lift); g.strokeStyle = shade; g.lineWidth = 2.6; g.beginPath(); g.moveTo(9, hy + 3); g.quadraticCurveTo(14, hy + 9, 8, hy + 9.4); g.stroke();
  if (p.hurt) { disc(g, '#5a1f22', 8, hy + 17, 6, 5); disc(g, '#e88a88', 8, hy + 19.6, 3.8, 2.2); } else { g.fillStyle = '#6a2426'; g.beginPath(); g.moveTo(-3, hy + 12.4); g.quadraticCurveTo(8, hy + 15, 19, hy + 11.4); g.quadraticCurveTo(15, hy + (mode || gloat ? 26 : 22), 7, hy + (mode || gloat ? 25 : 21.5)); g.quadraticCurveTo(-1, hy + 21, -3, hy + 12.4); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-1.4, hy + 13); g.quadraticCurveTo(8, hy + 15.4, 17.4, hy + 12.2); g.quadraticCurveTo(13, hy + 17.4, 7, hy + 17.4); g.quadraticCurveTo(1, hy + 17.4, -1.4, hy + 13); g.fill(); }
  // near arm and what it is up to
  if (guard) { g.save(); g.translate(1, -147 + Math.sin(p.t * 0.5) * 1.5); g.rotate(Math.sin(p.t * 0.35) * 0.05); g.scale(1.12, 1); kglBriefcase(g); g.restore(); }
  if (guard && !mode) sleeve(-24, -66, -36, -88, -22, -118);
  else if (mode === FUAD.REPORT) { const a = -26 - w * 10, c = -96 - Math.min(1, w * 3) * 34; sleeve(-24, -66, -40, -84, a, c, 1); g.save(); g.translate(a + 6, c - 20 + Math.sin(p.t * 0.6) * 2); g.rotate(-0.5 + Math.sin(p.t * 0.6) * 0.06); glow(g, 0, 0, 44, '#ffffff', 0.7 * w); kglPlane(g, 1.05 + w * 0.3); g.restore(); if (!out && !guard) { g.save(); g.translate(48, -46); g.rotate(-0.06); g.scale(0.82, 0.82); kglBriefcase(g); g.restore(); } }
  else if (mode === FUAD.CASE && guard) { sleeve(-24, -66, -36, -88, -22, -118); sleeve(24, -66, 36, -88, 24, -118); }
  else if (mode === FUAD.CASE) { sleeve(-24, -66, -10, -44, 24, -30, 1); g.save(); g.translate(46 - w * 16 + Math.sin(p.t * 1.3) * 1.6 * w, -21 + p.hop); kglBriefcase(g); for (const x of [-15, 15]) { disc(g, '#1d1a22', x, 18, 6); disc(g, '#c9ced8', x, 18, 3.2); } g.restore(); sleeve(24, -62, 36, -44, 40 - w * 12, -38, 1); }
  else if (mode === FUAD.MEETING) { sleeve(-24, -66, -38, -46, -30, -34, 1); g.save(); g.translate(50, -122 + Math.sin(p.t * 0.5) * 3); g.rotate(0.12 + Math.sin(p.t * 0.9) * 0.06); g.scale(player.x > boss.x ? 0.72 : -0.72, 0.72); putSprite(g, kglInvite(), 0, 0); g.restore(); }
  else if (gloat) { // palms up, all charm
    if (!out) { g.save(); g.translate(-50, -20 + p.hop); g.scale(0.94, 0.94); kglBriefcase(g); g.restore(); } const u = Math.sin(p.t * 0.35) * 2; sleeve(-24, -66, -42, -50, -48, -66 + u, 1); sleeve(26, -65, 43, -50, 50, -66 - u, 1); }
  else { const lift2 = p.charge; g.save(); g.translate(-26, -65); g.rotate(0.24 + lift2 * 0.8 + swing * 0.1); if (!out) { g.save(); g.translate(-2, 58); g.scale(0.94, 0.94); kglBriefcase(g); g.restore(); } g.translate(26, 65); sleeve(-26, -65, -30, -46, -28, -30, 1); g.restore();
    sleeve(26, -65, 40, -50, 44 + swing * 3, -60 - lift2 * 14, 1); }
  g.restore();
}

// --- Set pieces, curtains and rules of the rhythm ----------------------------
function kglStart() { Object.assign(CITIES[ROUTE.indexOf('kigali')].state, { combo: 0, last: -999, solo: 0, cheer: -999, cave: 0, court: 0 }); for (const k in kglHits) delete kglHits[k]; kglBeat.at = -999; }
function kglTick() {
  const S = city().state, col = (player.x + 24) / T, row = (player.y + 40) / T;
  for (const b of bouncers) if (b.squash === 1) { // a drum has just been played
    const [a, n] = kglDrumAt(b.x / T, b.y / T); S.combo = levelClock - S.last < 150 ? S.combo + 1 : 1; S.last = levelClock;
    kglHits[a + '_' + b.y / T] = levelClock; kglBeat.at = levelClock; kglBeat.x = (a + n / 2) * T; kglBeat.y = b.y + 22;
    kglDrumSound(n, S.combo - 1); popText(kglBeat.x, b.y - 26, S.combo > 1 ? ['Ta!', 'Dum!', 'Boom!'][n - 1] + ' x' + S.combo : ['Ta!', 'Dum!', 'Boom!'][n - 1], '#fff0b8');
    if (!reducedMotion) for (let i = 0; i < 4; i++) particles.push({ x: kglBeat.x + (i - 1.5) * n * 26, y: b.y + 20, vx: (i - 1.5) * 1.1, vy: -1.2, life: 26, size: 9, color: '#f3dfb4', kind: 'dust' });
  }
  if (player.onGround && S.combo) { // a whole crossing without touching the ground earns a cheer
    if (S.combo >= 4 && !S.solo && col >= KGL_CITY) { S.solo = 1; S.cheer = levelClock; score += 300; popText(player.x + 24, player.y - 40, 'PERFECT RHYTHM! +300', '#ffe07a'); playSound('checkpoint'); if (!reducedMotion) for (let i = 0; i < 46; i++) particles.push({ x: player.x + (Math.random() - 0.3) * 700, y: 60 + Math.random() * 260, vx: (Math.random() - 0.5) * 2, vy: 1.4 + Math.random() * 1.6, life: 110 + Math.random() * 60, size: 6, color: ['#2f9fdb', '#f8d12e', '#2f7a3f', '#ffffff', '#c41230'][i % 5], kind: 'confetti' }); }
    S.combo = 0;
  }
  const inCave = col > KGL_CAVE[0] - 0.1 && col < 87 && row > 9.6, inCourt = col >= KGL_COURT[0] && col <= KGL_COURT[1] + 1 && row > 10.2;
  S.cave += ((inCave ? 1 : 0) - S.cave) * 0.09; S.court += ((inCourt ? 1 : 0) - S.court) * 0.12;
}
function kglCurtains(t) { // leaves and water that hide a way in, and draw aside for the curious
  const S = city().state, x = KGL_CAVE[0] * T;
  if (onScreen(x, 11 * T)) { // the hillside in front of the tunnel: a spring falling over creepers
    const face = sprite('kglFall', 600, 236, g => { g.translate(-300, -118); // 0..576 is hillside, the rest only leaves
      const edge = () => { g.beginPath(); g.moveTo(0, 0); g.lineTo(576, 0); for (let i = 0; i <= 12; i++) g.lineTo(566 + kglHash(i * 3) * 14, i * 19.7); g.lineTo(0, 236); g.closePath(); }; edge(); g.save(); g.clip();
      g.fillStyle = lin(g, 0, 0, 0, 236, '#c06a42', '#9f5236', '#7f3f2e'); g.fillRect(0, 0, 600, 236);
      for (let j = 0; j < 8; j++) { g.globalAlpha = 0.3; g.strokeStyle = j % 2 ? '#e8a46c' : '#451b1e'; g.lineWidth = 3 + (j % 3) * 2; g.beginPath(); for (let k = 0; k <= 600; k += 24) g.lineTo(k, 12 + j * 31 + Math.sin((k + 76 * T) * 0.011 + j * 1.7) * 9); g.stroke(); } g.globalAlpha = 1;
      for (let i = 0; i < 17; i++) { const q = kglHash(i * 2.9), p = kglHash(i * 6.7), s = 5 + q * 6, px = 20 + p * 530, py = 20 + kglHash(i * 1.3) * 190; disc(g, 'rgba(50,16,20,.5)', px + 1, py + 2.6, s * 1.3, s * 0.92); disc(g, '#c98a64', px, py, s * 1.2, s * 0.8); disc(g, '#f0c39a', px - s * 0.35, py - s * 0.25, s * 0.55, s * 0.3); }
      g.fillStyle = lin(g, 576, 0, 520, 0, 'rgba(38,10,28,.55)', 'rgba(38,10,28,0)'); g.fillRect(520, 0, 56, 236); g.restore();
      for (let i = 0; i < 27; i++) { const q = kglHash(i * 4.9 + 2), px = 84 + i * 19 + q * 12, len = 60 + kglHash(i * 7.1) * 150, sw = (q - 0.5) * 18; g.strokeStyle = '#235f38'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(px, 0); g.quadraticCurveTo(px + sw, len * 0.5, px + sw * 0.4, len); g.stroke(); for (let k = 1; k * 11 < len; k++) { const u = k * 11 / len, x2 = px + 2 * u * (1 - u) * sw + u * u * sw * 0.4, m = k % 2 ? 1 : -1; disc(g, '#1f5a36', x2 + m * 6, k * 11 + 2, 8, 5.4, m * 0.5); disc(g, k % 3 ? '#46994a' : '#6fbb52', x2 + m * 6 - 1, k * 11, 6.8, 4, m * 0.5); } if (i % 4 === 1) for (let k = 0; k < 5; k++) disc(g, k ? '#ffe3ec' : '#ffb84d', px + sw * 0.4 + (k ? Math.cos(k * 1.57) * 5 : 0), len + (k ? Math.sin(k * 1.57) * 5 : 0), k ? 4 : 2.6); }
    });
    ctx.globalAlpha = 1 - S.cave * 0.97; if (ctx.globalAlpha > 0.03) { putSprite(ctx, face, x + 300 - camera.x, 650); }
    if (onScreen(x, 90)) at(x + 12, 520, () => { // the spring
      ctx.globalAlpha *= 0.92; ctx.fillStyle = lin(ctx, 0, 0, 66, 0, 'rgba(200,245,250,.75)', 'rgba(255,255,255,.95)', 'rgba(150,220,235,.75)'); ctx.beginPath(); ctx.moveTo(6, 0); ctx.quadraticCurveTo(-4, 40, -2 + Math.sin(t * 0.1) * 2, 246); ctx.lineTo(70 + Math.sin(t * 0.13) * 2, 246); ctx.quadraticCurveTo(68, 40, 58, 0); ctx.fill();
      ctx.lineWidth = 3; for (let i = 0; i < 7; i++) { const yy = (t * (5 + i % 3) + i * 61) % 246; ctx.strokeStyle = i % 2 ? 'rgba(90,180,205,.7)' : 'rgba(255,255,255,.95)'; ctx.beginPath(); ctx.moveTo(6 + i * 9, yy); ctx.lineTo(5 + i * 9.4, Math.min(246, yy + 44)); ctx.stroke(); }
      for (let i = 0; i < 5; i++) disc(ctx, 'rgba(255,255,255,.75)', 4 + i * 15 + Math.sin(t * 0.2 + i) * 3, 246 - Math.abs(Math.sin(t * 0.17 + i * 1.3)) * 9, 11, 7); });
    ctx.globalAlpha = 1 - S.cave; for (let i = 0; i < 3; i++) { const q = (t * 0.011 + i * 0.37) % 1, k = Math.max(0, Math.sin(q * Math.PI * 2)) * 10; if (k > 0.5) at(x + 26 + i * 15, 640 + i * 34, () => { ctx.fillStyle = '#e8fdff'; ctx.beginPath(); for (let j = 0; j < 8; j++) { const u = j / 8 * TAU, d = j % 2 ? k * 0.22 : k; ctx.lineTo(Math.cos(u) * d, Math.sin(u) * d); } ctx.fill(); }); } // something glints behind the water
    ctx.globalAlpha = 1;
  }
  const cx = KGL_COURT[0] * T; if (onScreen(cx, 128)) { // bougainvillea over the sunken garden
    const leaves = sprite('kglBougainvillea', 180, 250, g => { g.translate(0, -50); for (let i = 0; i < 26; i++) { const q = kglHash(i * 2.7), px = (kglHash(i * 5.9) - 0.5) * 128, len = 60 + q * 104 * (1 - Math.abs(px) / 90); line(g, '#235f38', 2.4, px, 20, px + (q - 0.5) * 12, 20 + len); for (let k = 1; k * 11 < len; k++) { const m = k % 2 ? 1 : -1; disc(g, k % 3 ? '#2f8048' : '#55a94e', px + (q - 0.5) * 12 * k * 11 / len + m * 5, 20 + k * 11, 7, 4.4, m * 0.5); } if (q > 0.35) for (let k = 0; k < 3; k++) disc(g, k === 1 ? '#ff7ac0' : '#d6368f', px + Math.cos(k * 2.1) * 4.6 + (q - 0.5) * 12, 20 + len + Math.sin(k * 2.1) * 4.6, 5.2, 4); } for (let i = 0; i < 80; i++) { const q = kglHash(i * 3.7), p = kglHash(i * 8.1), px = (p - 0.5) * 146, py = -60 + q * 118 * (1 - Math.abs(p - 0.5) * 0.7); disc(g, '#1f5a3a', px, py + 3, 14, 9, q * 3); disc(g, i % 2 ? '#2f8048' : '#46a052', px, py, 12, 7, q * 3); } for (let i = 0; i < 70; i++) { const q = kglHash(i * 5.3 + 1), p = kglHash(i * 2.3 + 4), px = (p - 0.5) * 150, py = -66 + q * 108 * (1 - Math.abs(p - 0.5) * 0.6); for (let k = 0; k < 3; k++) disc(g, k === 1 ? '#ff7ac0' : '#d6368f', px + Math.cos(k * 2.1 + q * 6) * 4.6, py + Math.sin(k * 2.1 + q * 6) * 4.6, 5.2, 4); disc(g, '#fff3c4', px, py, 1.8); } });
    ctx.globalAlpha = 1 - S.court * 0.9; ctx.save(); ctx.translate(cx + 64 - camera.x, 710); ctx.rotate(Math.sin(t * 0.025) * 0.02); putSprite(ctx, leaves, 0, 0); ctx.restore(); ctx.globalAlpha = 1;
  }
}
function kglLiveMid(x0, t) { // act by act the light changes: golden mist, deep green, then a clean blue morning
  const a1 = 1 - kglEase(-x0 / 0.38, 700, 3300);
  if (a1 > 0.01) { ctx.globalAlpha = a1; ctx.fillStyle = lin(ctx, 0, 300, 0, 900, 'rgba(255,240,200,0)', 'rgba(255,241,205,.34)', 'rgba(255,240,205,.10)'); ctx.fillRect(0, 300, W, 600); ctx.globalAlpha = 1; mistBand(690, 60, t * 0.3 + 900, 0.55 * a1); }
}
function kglLiveSky(x0, t) { // the morning turns from gold to blue as the journey goes on; clouds sail by
  const cam = -x0 / 0.02, a3 = kglEase(cam, 3800, 7600);
  if (a3 > 0.01) { ctx.globalAlpha = a3; ctx.fillStyle = lin(ctx, 0, 0, 0, 700, 'rgba(38,140,214,.62)', 'rgba(122,206,238,.45)', 'rgba(236,248,236,.35)', 'rgba(255,250,225,0)'); ctx.fillRect(0, 0, W, 700); ctx.globalAlpha = 1; glow(ctx, 420, 330, 190, '#fff6d2', 0.85 * a3); disc(ctx, `rgba(255,254,244,${a3})`, 420, 330, 50); }
  for (let i = 0; i < 7; i++) { const s = 0.42 + kglHash(i * 3.3) * 0.5, x = (((i * 397 + kglHash(i) * 200 - cam * (0.03 + s * 0.05) + t * (0.08 + s * 0.1)) % 2500) + 2500) % 2500 - 300, y = 130 + kglHash(i * 7.1) * 190; if (x > W + 200) continue; const c = sprite('kglCloud' + (i % 4), 340, 260, g => { g.translate(0, 70); cumulus(g, 0, 0, 0.98, '#ffffff', '#d3e6e2', 4 + (i % 4) * 5); }); ctx.globalAlpha = 0.92; putSprite(ctx, c, x, y, s); } ctx.globalAlpha = 1;
}
function kglLiveNear(x0, t) { // people, animals and traffic on the slope behind the path
  const put = (c, dy, s, fn, flip = 1) => { const x = kglX(0.6, c), sx = x + x0; if (sx < -120 || sx > W + 120) return; ctx.save(); ctx.translate(sx, kglNear(x) + dy); ctx.scale(s * flip, s); fn(); ctx.restore(); };
  for (const [c, i, f] of [[5, 0, 1], [8.4, 1, -1], [15, 2, 1], [24.5, 3, -1], [30, 0, 1], [35.6, 1, -1]]) put(c, 14, 0.92, () => kglPicker(ctx, i, t), f);
  put(39, 8, 0.9, () => kglCrane(ctx, t, 1)); put(41, 12, 0.8, () => kglCrane(ctx, t, 3), -1);
  put(50.6, 22, 0.95, () => kglGorilla(ctx, t)); put(56.8, -226, 0.8, () => kglMonkey(ctx, t, 0)); put(53.4, -250, 0.72, () => kglMonkey(ctx, t, 2.4), -1);
  put(67, 10, 0.95, () => kglInyambo(ctx, t, 0)); put(74, 14, 0.85, () => kglInyambo(ctx, t, 2), -1); put(80, 8, 0.8, () => kglWalker(ctx, 1, 0));
  const S = city().state || {}, joy = t && levelClock - S.cheer < 420 || levelClock - kglBeat.at < 45, on = t || 40;
  for (let i = 0; i < 6; i++) put(98.6 + i * 1.75, 12 - (i % 2) * 5, 1, () => kglIntore(ctx, i, on, joy && !!t), i % 2 ? -1 : 1);
  // traffic: helmets on, one passenger each
  const r0 = kglX(0.6, KGL_CITY), r1 = kglX(0.6, 164) + 200, span = r1 - r0;
  if (r1 + x0 > 0 && r0 + x0 < W) for (let i = 0; i < 7; i++) { const back = i % 3 === 2, v = back ? -2.1 : 2.8 + (i % 2) * 0.7, x = r0 + (((i * span / 7 + t * v) % span) + span) % span, sx = x + x0; if (sx < -80 || sx > W + 80) continue; const y = kglNear(x) + (back ? 40 : 62); const top = kglTop(Math.floor((sx - x0 / 0.6) / T)) * T; if (y - 52 > top || y > 880) continue; const sl = Math.atan2(kglNear(x + 20) - kglNear(x - 20), 40); const wc = (sx - x0 / 0.6) / T; ctx.save(); if (wc > 134.5 && wc < 146) ctx.globalAlpha = Math.max(0, Math.min(1, (800 - y) / 50)); ctx.translate(sx, y); ctx.rotate(sl); ctx.scale(back ? -0.78 : 0.9, back ? 0.78 : 0.9); kglMoto(ctx, i, t); ctx.restore(); }
  for (const [c, i] of [[120, 0], [130.5, 1], [152, 2]]) { const wander = Math.sin(t * 0.004 + i * 2) * 1.6; put(c + wander, 17, 0.86, () => kglWalker(ctx, i, t), Math.cos(t * 0.004 + i * 2) > 0 ? 1 : -1); }
}
function kglOver(t) {
  if (gameState === 'title') return;
  const cam = camera.x, a = 1 - kglEase(cam, 2100, 4200) * 0.55 - kglEase(cam, 6200, 7400) * 0.3;
  kglCurtains(t); if (a > 0.02) kglShafts(t, 0.34 * a);
  kglMistBanks(t, true); fuadOver(t);
}
function kglButterfly(seed, col) { return (g, t) => { const x = Math.sin(t * 0.017 + seed) * 70, y = -70 + Math.sin(t * 0.031 + seed * 2) * 30, f = Math.abs(Math.sin(t * 0.32 + seed)); g.translate(x, y); for (const m of [-1, 1]) { disc(g, col, m * 6 * f, -3, 6.4 * f + 1, 6.6, m * 0.5); disc(g, '#fff4c8', m * 5 * f, 4, 4 * f + 1, 4.4); disc(g, 'rgba(30,20,30,.7)', m * 8 * f, -5, 1.6 * f + 0.4, 2); } line(g, '#2a1a24', 2.2, 0, -6, 0, 6); }; }
function kglSmoke(g, t) { for (let i = 0; i < 5; i++) { const q = ((t * 0.006 + i * 0.2) % 1); streakAt(g, Math.sin(q * 5 + i) * 12 + q * 26, -q * 120, 13 + q * 24, 11 + q * 16, 0.4 * Math.sin(q * Math.PI)); } }
function streakAt(g, x, y, w, h, a) { stamp(softSprite('mist', '#ffffff', 0.6), x, y, w, h, a); }
function kglBunting(w) { return (g, t) => { const sag = u => 34 * 4 * u * (1 - u); g.strokeStyle = '#fff6e0'; g.lineWidth = 2.4; g.beginPath(); for (let i = 0; i <= 20; i++) g.lineTo(-w / 2 + w * i / 20, sag(i / 20)); g.stroke(); for (let i = 1; i < 20; i++) { const u = i / 20, x = -w / 2 + w * u, y = sag(u), k = Math.sin(t * 0.08 + i * 0.9) * 4; poly(g, ['#2f9fdb', '#f8d12e', '#2f8a45'][i % 3], x - 9, y, x + 9, y, x + k, y + 23); poly(g, 'rgba(255,255,255,.25)', x - 9, y, x, y, x + k, y + 23); } }; }

registerCity({
  id: 'kigali', name: 'Kigali, Rwanda', short: 'Kigali', subtitle: 'CMU-Africa Campus', airport: 'KGL',
  rows: [
    '00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000',
    '00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000',
    '00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000',
    '0000000000000000R000000000000000000000000000000000000000000000003000000000000000000000000000000000000000000030000000000000000e00000000000000000000000000000000000000',
    '00000000000000002200000000000000000000000000000000006300000000111100000000000000000000001100000000000030000000000003000000000000000000000000000000000000000000000000',
    '0000000000000000000000000000000000030000030000000000220e000000111100000000000000000000301100000030000000000000000000000000030003000000000000000000000000000000000000',
    '0000000000000000000000000000030000000000000000000000000000000011110c000300000000000000011100000000000000000000000000000000222022200000000000000000000000000000000000',
    '00000000000300000000003000000000000000000000040000300000000000111111110000000000040000011100000000000000000000000000000000000000000060000000300000000000000000000000',
    '0000000000000000000311111000000000000077001111118888000003000011111111900000222222222001110000000000000077700000000011110000090c000222000300000000000000000000000000',
    '00000000000000000000111110000000770000220011111100002288220000111111111110002222222220011100000000777000222000077700111130111111100000000000000300000000000000000000',
    '00000000004001111000111110770000220030000011111100000000000000111111111110000000R00000011100777000222000000000022200111111111111100004000000000000000000000000000000',
    '00000000011111111000111111110000000000000011111100000000000000111111111110070030000300711100222000000000000000000000111111111111100111110000000000000000000000000000',
    '000000111111111110071111111100000040090007111111000000000000001111111111111111111111111111000000000300000000000040071111111111111R0111110000000000000000000000000500',
    '11111111111111111111111111111100111111111111111111111100111111111111111111111111111111111111111001111100111100111111111111111111111111110000000001111111111111111111',
    '11111111111111111111111111111100111111111111111111111100111111111111111111111111111111111111111001111100111100111111111111111111111111110000000001111111111111111111',
  ],
  movers: [
    { c: 58, r: 12, w: 2, dr: -8, period: 400 }, { c: 60, r: 12, w: 2, dr: -8, period: 400, phase: 0.5 },
    { c: 136, r: 11, w: 4, dc: 5, dr: 0.6, period: 400 },
  ],
  drafts: [{ c: 102, r: 7, w: 2, h: 8, lift: 1.25 }],
  checkpoints: [22, 43, 63, 88, 116, 131],
  signs: [
    { c: 4.4, w: 330, lines: ['Murakaza neza!', 'Welcome to Rwanda, land', 'of a thousand hills'] },
    { c: 15, w: 306, lines: ['Ingoma', 'Rwanda\u2019s great drum.', 'Play it with your paws!'] },
    { c: 46.1, w: 270, lines: ['Canopy walk', 'Old planks: keep moving'] },
    { c: 118.6, w: 224, lines: ['Muraho!', 'CMU-Africa ahead'] },
  ],
  state: { combo: 0, last: -999, solo: 0, cheer: -999, cave: 0, court: 0 },
  get surface() { return player.x > KGL_CITY * T ? 'stone' : 'grass'; }, // what flies up from under Scotty's paws
  start: kglStart, tick: kglTick, over: kglOver, pitPainter: kglPit, decor: kglDecor,
  props: [
    { c: 82.4, y: 8 * T, w: 320, paint: g => kglSign(g, ['Valley of Drums', 'Hold right, feel the beat'], 290, 98) },
    { c: 11, w: 300, paint: kglButterfly(1, '#ff9a3c') }, { c: 22, w: 300, paint: kglButterfly(4, '#5ab8e8') }, { c: 34, w: 300, paint: kglButterfly(7, '#f2609a') }, { c: 70, w: 300, paint: kglButterfly(2, '#ffd23c') }, { c: 84, y: 470, w: 300, paint: kglButterfly(5, '#5ab8e8') }, { c: 124, w: 300, y: 600, paint: kglButterfly(3, '#ff9a3c') },
    { c: 72.4, y: 9 * T - 138, w: 200, paint: kglSmoke }, { c: 0, w: 4000, y: 0, paint: (g, t) => { g.translate(camera.x, 0); g.translate(-0, 0); kglMistBanks(t, false); } },
    { c: 125.5, y: 420, w: 300, paint: kglBunting(170) }, { c: 130, y: 456, w: 300, paint: kglBunting(230) },
    { c: 148.35, y: 470, w: 400, paint: kglBunting(250) }, { c: 158.6, y: 470, w: 500, paint: kglBunting(333) },
  ],
  sky(g) {
    g.fillStyle = lin(g, 0, 0, 0, 760, [0, '#2f87a8'], [0.26, '#6fbcc4'], [0.5, '#bfe0c4'], [0.7, '#fbe8b4'], [0.86, '#ffd9a0'], [1, '#fff0cf']); g.fillRect(0, 0, W, H);
    skyGlow(g, 420, 330, 980, '#ffcf80', 0.72); skyGlow(g, 420, 330, 320, '#fff3c8', 0.95); disc(g, '#fffdf0', 420, 330, 50);
    g.save(); g.translate(420, 330); for (let i = 0; i < 17; i++) { g.rotate(TAU / 17); g.globalAlpha = 0.07 + (i % 3) * 0.035; g.fillStyle = lin(g, 0, 0, 940, 0, '#fff7d0', 'rgba(255,247,208,0)'); g.beginPath(); g.moveTo(58, -4); g.lineTo(940, -46 - (i % 4) * 18); g.lineTo(940, 52); g.lineTo(58, 4); g.fill(); } g.restore(); g.globalAlpha = 1;
    for (const [x, y, w, h, a] of [[1160, 150, 340, 22, 0.55], [1330, 184, 260, 16, 0.5], [820, 116, 300, 14, 0.42], [150, 150, 260, 13, 0.45], [1500, 300, 300, 15, 0.5], [900, 270, 380, 12, 0.36], [620, 420, 300, 12, 0.4], [1240, 400, 320, 13, 0.42]]) { streakCloud(g, x, y + 7, w, h, '#ffc48a', a * 0.5); streakCloud(g, x, y, w, h, '#ffffff', a); }
  },
  layers: [
    { f: 0.02, live: kglLiveSky },
    { f: 0.04, y0: 340, h: 380, paint: kglPaintVolcanoes },
    { f: 0.1, y0: 480, h: 400, paint: kglPaintHills },
    { f: 0.1, live(x0, t) { mistBand(700, 58, t * 0.15, 0.5); } },
    { f: 0.2, y0: 330, h: 540, paint: kglPaintFar },
    { f: 0.2, live(x0, t) { mistBand(772, 50, -t * 0.22 + 400, 0.42); cranes(t, x0); } },
    { f: 0.38, y0: 250, h: 710, paint: kglPaintMid },
    { f: 0.38, live: kglLiveMid },
    { f: 0.6, y0: 200, h: 760, paint: kglPaintNear },
    { f: 0.6, live: kglLiveNear },
  ],
  foreground: [
    { f: 1.35, y0: 896, h: 64, paint(g, w) { kglEach(g, 0, w, 46, 90, (x, k) => { const q = kglHash(k * 3.9), far = x / w; if (far > 0.62) return; const n = 5 + Math.floor(q * 4); for (let i = 0; i < n; i++) { const u = -Math.PI * (0.12 + i / n * 0.8), L = 34 + q * 24; g.strokeStyle = i % 2 ? '#0c3328' : '#124536'; g.lineWidth = 9; g.beginPath(); g.moveTo(x, 966); g.quadraticCurveTo(x + Math.cos(u) * L * 0.5, 966 + Math.sin(u) * L, x + Math.cos(u) * L, 966 + Math.sin(u) * L * 0.86); g.stroke(); } }); } },
    { f: 1.2, y0: 0, h: 80, paint(g, w) { kglEach(g, 0, w, 210, 200, (x, k) => { const q = kglHash(k * 6.1), c = x / 1.2 / T; if (c > 112 || (c < 46 && q < 0.6)) return; for (let i = 0; i < 9; i++) { const px = x + i * 17 + q * 40, L = 30 + kglHash(k * 3 + i) * 44; g.fillStyle = i % 2 ? '#134a38' : '#1c6044'; g.save(); g.translate(px, -6); g.rotate((kglHash(i + k) - 0.5) * 0.9); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(13, L * 0.5, 0, L); g.quadraticCurveTo(-13, L * 0.5, 0, 0); g.fill(); g.strokeStyle = 'rgba(160,220,120,.35)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(0, 2); g.lineTo(0, L - 5); g.stroke(); g.restore(); } }); } },
  ],
  wash: ['rgba(255,250,220,.04)', 'rgba(255,248,215,.17)'],
  rim: '#fff3c0', shadow: '#1d4a3a', spark: '#fff6c8', vignette: '#123a33',
  pit: ['#4fc3b0', '#08160f'],
  ambient: { color: '#fffbe0', n: 30, kind: 'mote' },
  vignetteStrength: 0.34, dust: '#f1e4b8', enamel: ['#fff6cf', '#7fc887'],
  ground: kglGround, platform: kglPlatform,
  mover: kglMover, crumble: kglCrumble, hazard: kglHazard, draft: kglDraft, sign: kglSign,
  bouncer(g, t, squash) { // each pad paints its share; the first tile of a drum paints the whole of it
    const c = kglColOf(g), b = bouncers.find(q => q.x / T === c); if (!b) return; const row = b.y / T, [a, n] = kglDrumAt(c, row); if (a !== c) return;
    let s = 0; for (const q of bouncers) if (q.y === b.y && q.x / T >= a && q.x / T < a + n) s = Math.max(s, q.squash);
    g.translate((n - 1) * T / 2, 0); kglDrumLive(g, a + '_' + row, row, n, s, t);
  },
  portrait(g) { // Scotty on this city's coins
    g.translate(-13, 3); paintScottyHead(g, {}); 
    line(g, '#7a4320', 3.6, -13, -8, 2, 13); disc(g, '#f3dfb8', -13, -9, 3); line(g, '#7a4320', 3.6, 43, 2, 28, 13); disc(g, '#f3dfb8', 43, 1, 3);
    poly(g, lin(g, -6, 0, 36, 0, '#a5562c', '#d98c4e', '#8a4222'), -6, 15, 36, 15, 29, 40, 1, 40); for (let i = 0; i < 6; i++) line(g, '#fff3d6', 1.8, -5 + i * 8.2, 16, 1 + i * 7, 34); disc(g, '#7a3b1c', 15, 15, 22, 5.4); disc(g, '#fff6e2', 15, 14, 20.5, 4.4);
  },
  boss: {
    name: 'Fuad', title: 'Area Head, Business Administration', hp: 4, speed: 1.7, cooldown: 120, shotSpeed: 3.5, glow: '#ffffff', guard: 260, near: true, // everything he does is announced for at least 58 frames
   
    paint: paintFuad, projectile: kglProjectile, attack: fuadAttack, update(b) { fuadUpdate(b); fuadGrace(b); }, stomped: fuadStomped,
    land(b) { dust(b.x + 40, GROUND_Y - 4, 6, 3); },
  },
});
