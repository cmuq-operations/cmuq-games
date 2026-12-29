// ============================================================
// MIAMI — late afternoon on the beach, sunset over Wynwood's walls, neon night at the
// site where CMU plans to build. The campus itself only ever appears as a blueprint.
// ============================================================
const MIA_SEA = 668, MIA_ACT2 = 53 * T, MIA_ACT3 = 105 * T, MIA_TUNNEL = [88 * T, 100 * T], MIA_INK = '#1c1036';
const MIA_NEON = ['#ff4fa3', '#2ff0e0', '#ffd23f', '#b06bff', '#ff7a3d', '#7dff8a'];
function miaAct(x) { return x < MIA_ACT2 ? 0 : x < MIA_ACT3 ? 1 : 2; }
function miaStep(a, b, x) { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); }
function miaDusk(cam) { return miaStep(500, 3300, cam); }   // afternoon to sunset
function miaNight(cam) { return miaStep(3600, 6300, cam); } // sunset to neon night
function miaMix(a, b, k) {
  const p = parseInt(a.slice(1), 16), q = parseInt(b.slice(1), 16), m = s => Math.round(((p >> s) & 255) * (1 - k) + ((q >> s) & 255) * k) << s;
  return '#' + (0x1000000 | m(16) | m(8) | m(0)).toString(16).slice(1);
}
function miaText(g, text, x, y, size, color, o = {}) {
  g.save(); g.font = (o.body ? '600 ' : '') + size + 'px ' + (o.body ? FB : FD); g.textAlign = o.align || 'center'; g.lineJoin = 'round';
  if (o.line) { g.strokeStyle = o.ink || MIA_INK; g.lineWidth = o.line; g.strokeText(text, x, y, o.max); }
  g.fillStyle = color; g.fillText(text, x, y, o.max); g.restore();
}
function miaNeon(g, color, w, path, lit = 1) { // a glass tube: halo, colour, white-hot core
  g.save(); g.lineCap = g.lineJoin = 'round';
  g.beginPath(); path(g); g.globalAlpha = 0.16 * lit; g.strokeStyle = color; g.lineWidth = w * 5; g.stroke();
  g.globalAlpha = 0.3 * lit; g.lineWidth = w * 2.6; g.stroke();
  g.globalAlpha = 1; g.lineWidth = w; g.stroke(); g.strokeStyle = '#ffffff'; g.globalAlpha = 0.45 + 0.4 * lit; g.lineWidth = w * 0.36; g.stroke();
  g.restore();
}
function miaSplat(g, x, y, r, color, seed) { // paint thrown at a surface
  const q = seeded(seed * 53 + 7), n = 11; g.fillStyle = color; g.beginPath();
  for (let i = 0; i <= n; i++) { const a = (i / n) * TAU, d = r * (0.72 + (i % n ? q() : 0.4) * 0.5), px = x + Math.cos(a) * d, py = y + Math.sin(a) * d * 0.9; if (!i) g.moveTo(px, py); else { const b = a - Math.PI / n; g.quadraticCurveTo(x + Math.cos(b) * r * 0.62, y + Math.sin(b) * r * 0.62, px, py); } }
  g.fill();
  for (let i = 0; i < 7; i++) { const a = q() * TAU, d = r * (1.15 + q() * 0.8); disc(g, color, x + Math.cos(a) * d, y + Math.sin(a) * d, r * (0.06 + q() * 0.13)); }
}
// Pictures kept only while this city is loaded (they go when the scene does)
function miaBag() { return scene.mia || (scene.mia = { art: new Map(), streams: {} }); }
function miaPicture(key, w, h, scale, paint) {
  const bag = miaBag().art; let c = bag.get(key);
  if (!c) { c = document.createElement('canvas'); c.width = Math.ceil(w * scale); c.height = Math.ceil(h * scale); const g = c.getContext('2d'); g.scale(scale, scale); g.lineCap = g.lineJoin = 'round'; paint(g); bag.set(key, c); }
  return c;
}
// Two paintings of the same layer, one by day and one by night, faded into each other as Scotty travels
function miaDayNight(f, y0, h, paint) {
  return { f, live(x0) {
    const n = miaNight(-x0 / f), bag = miaBag().streams, w = Math.ceil(W + (165 * T - W) * f) + 4;
    const get = k => bag[f + k] || (bag[f + k] = makeStream(w, y0, h, (g, q) => paint(g, q, k), scene.scale));
    if (n < 1) drawStream(get('day'), x0); else if (bag[f + 'day']) freeStream(bag[f + 'day']);
    if (n === 1) drawStream(get('night'), x0); else if (n > 0) miaFade(get('night'), x0, n); else if (-x0 / f > 2600) miaReady(get('night'), x0); else if (bag[f + 'night']) freeStream(bag[f + 'night']);
  } };
}
function miaSeen(L, x) { return [Math.max(0, Math.floor(-x / SLICE)), Math.min(Math.ceil(L.w / SLICE) - 1, Math.floor((W - x) / SLICE))]; }
function miaFade(L, x, a) { // see-through slices have to meet edge to edge on whole pixels, or their overlap shows as a line
  const px = v => Math.round(v * renderScale) / renderScale, [first, last] = miaSeen(L, x); ctx.globalAlpha = a;
  for (let i = first; i <= last; i++) { const c = L.slices.get(i) || paintSlice(L, i), l = px(x + i * SLICE); ctx.drawImage(c, 0, 0, Math.round(SLICE * L.scale), c.height, l, L.y0, px(x + (i + 1) * SLICE) - l, c.height / L.scale); }
  ctx.globalAlpha = 1; for (const i of [...L.slices.keys()]) if (i < first - 1 || i > last + 1) { freeCanvas(L.slices.get(i)); L.slices.delete(i); }
  miaReady(L, x);
}
function miaReady(L, x) { // paint what will be needed next, one slice a frame
  const [first, last] = miaSeen(L, x); for (let i = first; i <= last + 1 && sliceBudget > 0; i++) if (i < L.w / SLICE && !L.slices.has(i)) { sliceBudget--; paintSlice(L, i); return; }
}

// --- Sky -----------------------------------------------------------------
function miaClouds(g, set, seedY = 0) { for (const [x, y, w, h, c, a] of set) streakCloud(g, x, y + seedY, w, h, c, a); }
function miaSkyPicture(kind) {
  return miaPicture('sky' + kind, W, H, 0.5, g => {
    if (kind === 'sunset') {
      g.fillStyle = lin(g, 0, 0, 0, MIA_SEA + 10, [0, '#3b2182'], [0.24, '#7c2f97'], [0.48, '#e0457f'], [0.7, '#ff7b5e'], [0.88, '#ffb45c'], [1, '#ffe39a']); g.fillRect(0, 0, W, H);
      skyGlow(g, 1090, 610, 900, '#ff8a3c', 0.7);
      miaClouds(g, [[240, 210, 520, 30, '#b13f94', 0.6], [900, 150, 460, 26, '#8a3a9c', 0.6], [1380, 260, 460, 30, '#ff6f86', 0.55], [520, 330, 520, 24, '#ff8a78', 0.6], [1120, 400, 460, 20, '#ffb07a', 0.65], [180, 440, 420, 18, '#ffa06e', 0.6], [820, 505, 520, 15, '#ffd08a', 0.65], [1450, 520, 380, 14, '#ffc987', 0.6]]);
    } else {
      g.fillStyle = lin(g, 0, 0, 0, MIA_SEA + 10, [0, '#070b33'], [0.3, '#161453'], [0.58, '#3d1b75'], [0.8, '#8a2387'], [0.93, '#e23f86'], [1, '#ff8470']); g.fillRect(0, 0, W, H);
      skyGlow(g, 800, 700, 900, '#ff3f9a', 0.42); skyGlow(g, 260, 690, 520, '#19d3e6', 0.25);
      miaClouds(g, [[300, 250, 460, 26, '#3a2276', 0.7], [1180, 210, 520, 30, '#33206e', 0.7], [760, 380, 560, 24, '#6a2a88', 0.6], [1420, 450, 420, 20, '#b03488', 0.5], [140, 480, 420, 18, '#a03088', 0.5], [900, 560, 480, 14, '#ff6a8c', 0.4]]);
    }
  });
}
function miaSun(stripes) {
  return sprite('miaSun' + stripes, 260, 260, g => {
    disc(g, lin(g, 0, -118, 0, 118, '#fff7cf', '#ffe07a', '#ff9a4d', '#ff4f86'), 0, 0, 118);
    if (stripes) { g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 6; i++) g.fillRect(-130, 8 + i * 19, 260, 2.5 + i * 2); }
  });
}
function miaHeavens(x0, t) { // drawn over the painted afternoon sky, every frame
  const cam = -x0 / 0.001, s = miaDusk(cam), n = miaNight(cam);
  if (s > 0 && n < 1) { ctx.globalAlpha = s; ctx.drawImage(miaSkyPicture('sunset'), 0, 0, W, H); }
  if (n > 0) { ctx.globalAlpha = n; ctx.drawImage(miaSkyPicture('night'), 0, 0, W, H); }
  ctx.globalAlpha = 1;
  if (n < 0.98) { // the sun sinks behind the city, striped like an old record sleeve
    const y = 250 + miaStep(0, 5200, cam) * 480, k = 1 + s * 0.35;
    glow(ctx, 1090, y, 420, '#ffd98a', 0.5 * (1 - n)); glow(ctx, 1090, y, 190 * k, '#fff3c0', 0.6 * (1 - n));
    ctx.globalAlpha = (1 - s) * (1 - n); if (s < 1) putSprite(ctx, miaSun(''), 1090, y, k * 0.8);
    ctx.globalAlpha = s * (1 - n); if (s > 0) putSprite(ctx, miaSun('s'), 1090, y, k * 0.8); ctx.globalAlpha = 1;
  }
  if (n > 0.02) {
    const r = seeded(41);
    for (let i = 0; i < 70; i++) { const x = r() * W, y = r() * 380, z = r(); ctx.globalAlpha = n * (0.3 + 0.7 * Math.abs(Math.sin(t * (0.008 + z * 0.02) + z * 9))) * (1 - y / 480); const d = 1.2 + z * 1.8; ctx.fillStyle = i % 6 ? '#ffffff' : '#9fe8ff'; ctx.fillRect(x, y, d, d); }
    ctx.globalAlpha = n; const my = 330 - n * 160; glow(ctx, 390, my, 170, '#ffd6f2', 0.55 * n); putSprite(ctx, sprite('miaMoon', 110, 110, g => { disc(g, rad(g, -12, -14, 70, '#fffdf2', '#ffeccf', '#f5b9cf'), 0, 0, 46); g.globalAlpha = 0.22; for (const [x, y, q] of [[-14, -10, 10], [14, 12, 13], [18, -18, 6], [-12, 20, 7]]) disc(g, '#b86f9e', x, y, q); }), 390, my); ctx.globalAlpha = 1;
  }
}

// --- Downtown, across Biscayne Bay ------------------------------------------
const MIA_DAY = { lit: '#fff0dc', mid: '#c9d3ea', dark: '#8fa6d2', edge: '#ffffff', glass: '#9fd4e6', win: ['#ffffff', '#e4f3ff', '#ffe9c4'], litA: 0.35, haze: ['#ffd9b0', '#ffe3c0'], sea: ['#bfeee4', '#46c2c4', '#1a8fae', '#146a95'], foam: '#ffffff', deep: '#137a9c', palm: '#2e7f78', palmLit: '#a7dc9a', land: '#58a58c', wall: '#ffe9d2', roof: '#ff9c7d' };
const MIA_NIGHT = { lit: '#6c4bb8', mid: '#3a2b86', dark: '#1a1650', edge: '#b08cff', glass: '#2f3f9e', win: ['#ffe28a', '#ff8fc8', '#7ff3ff', '#fff3d0'], litA: 0.62, haze: ['#b8308c', '#ff5f8f'], sea: ['#e0508e', '#6a2590', '#25185f', '#110d3c'], foam: '#ffb0d8', deep: '#0f0c38', palm: '#130e38', palmLit: '#7a3aa8', land: '#1d1450', wall: '#4a3392', roof: '#7a2f86' };
function miaSkyline(g, y, k, night) {
  const face = (x, w) => lin(g, x, 0, x + w, 0, k.dark, k.mid, k.lit), r = seeded(17);
  const lights = (x, yy, w, h, seed, lit = k.litA) => windowGrid(g, x, yy, w, h, { seed, lit, cw: 4, ch: 4, gx: 4, gy: 6, colors: k.win, alpha: night ? 0.95 : 0.6 });
  const condo = (x, w, h) => { box(g, face(x, w), x, y - h, w, h, 3); for (let j = 8; j < h - 6; j += 9) box(g, night ? 'rgba(150,110,255,.28)' : 'rgba(255,255,255,.6)', x + 1, y - h + j, w - 2, 2); lights(x + 4, y - h + 11, w - 8, h - 16, i32(x * 7 + h)); }; // balconies all the way up
  for (let x = 20; x < 2500; x += 30 + r() * 30) { const h = 40 + r() * 95; if (inView(g, x, 60)) condo(x, 28 + r() * 26, h); else r(); }
  for (const [x, w, h] of [[330, 46, 214], [388, 40, 176], [590, 54, 250], [655, 44, 190], [872, 60, 236], [1130, 48, 262], [1186, 40, 206], [1345, 52, 224], [1470, 44, 180], [1640, 58, 246], [1712, 44, 196], [1900, 54, 218], [2060, 46, 182], [2200, 56, 232]]) if (inView(g, x, w)) condo(x, w, h);
  // a curved glass tower stepping back in three tiers, washed with colour after dark
  if (inView(g, 470, 90)) { let top = y; for (const [i, w, h] of [[0, 84, 120], [1, 72, 92], [2, 58, 74]]) { top -= h; const x = 512 - w / 2; g.fillStyle = night ? lin(g, 0, top, 0, top + h, MIA_NEON[i], '#4a2a9a') : lin(g, x, 0, x + w, 0, '#a9c4e4', '#f4fbff', '#c4dbee'); g.beginPath(); g.moveTo(x, top + h); g.lineTo(x, top + 10); g.quadraticCurveTo(512, top - 12, x + w, top + 10); g.lineTo(x + w, top + h); g.fill(); for (let j = 16; j < h; j += 8) box(g, night ? 'rgba(20,10,70,.35)' : 'rgba(90,130,180,.35)', x + 1, top + j, w - 2, 2); } if (night) glow(g, 512, top + 30, 110, '#ff4fa3', 0.45); }
  // a slim tower wrapped in a white, bone-like frame
  if (inView(g, 760, 70)) { const x = 764, w = 58, h = 306; box(g, face(x, w), x, y - h, w, h, 6); lights(x + 6, y - h + 12, w - 12, h - 20, 91); g.strokeStyle = night ? '#d9c8ff' : '#ffffff'; g.lineWidth = 5; for (const m of [-1, 1]) { g.beginPath(); g.moveTo(x + 29 + m * 28, y); g.bezierCurveTo(x + 29 + m * 34, y - 100, x + 29 + m * 4, y - 120, x + 29 + m * 8, y - 175); g.bezierCurveTo(x + 29 + m * 12, y - 230, x + 29 + m * 32, y - 240, x + 29 + m * 24, y - h); g.stroke(); } }
  // the old newspaper tower with its Spanish cupola
  if (inView(g, 990, 90)) { const x = 1032, c1 = night ? '#ffb35c' : '#ffe3a8', c2 = night ? '#a04a7a' : '#e3a56e', f = lin(g, x - 44, 0, x + 44, 0, c2, c1); box(g, f, x - 44, y - 70, 88, 70); box(g, f, x - 21, y - 172, 42, 172); box(g, c1, x - 25, y - 175, 50, 6); box(g, f, x - 14, y - 204, 28, 30); box(g, c1, x - 17, y - 207, 34, 5); box(g, f, x - 8, y - 226, 16, 20); poly(g, c2, x - 9, y - 226, x, y - 246, x + 9, y - 226); line(g, c1, 2, x, y - 244, x, y - 260); for (let j = 0; j < 9; j++) for (let i = -1; i <= 1; i++) box(g, night ? '#fff0b0' : '#a8745c', x + i * 12 - 2.5, y - 164 + j * 11, 5, 6, 2); if (night) glow(g, x, y - 200, 90, '#ffb35c', 0.55); }
  // tower cranes: the city is always building
  for (const [x, h, d] of [[1280, 250, 1], [1810, 262, -1]]) if (inView(g, x - 130, 260)) { const c = night ? '#8a6ad0' : '#f0b35a'; line(g, c, 4, x, y, x, y - h); line(g, c, 3, x - d * 34, y - h + 16, x + d * 120, y - h + 16); line(g, c, 1.6, x, y - h - 12, x + d * 116, y - h + 14); line(g, c, 1.6, x, y - h - 12, x - d * 32, y - h + 14); line(g, c, 1.4, x + d * 88, y - h + 16, x + d * 88, y - h + 70); box(g, c, x - d * 34 - 6, y - h + 16, 14, 12); if (night) { glow(g, x, y - h - 12, 20, '#ff5a5a', 0.9); disc(g, '#ff8a7a', x, y - h - 12, 3); } }
}
function miaBay(g, w, kind) { // skyline, then the bay with its reflection
  const night = kind === 'night', k = night ? MIA_NIGHT : MIA_DAY, r = seeded(61);
  miaSkyline(g, MIA_SEA, k, night);
  haze(g, w, 360, MIA_SEA, alphaHex(k.haze[0], 0), alphaHex(k.haze[0], night ? 0.12 : 0.3), alphaHex(k.haze[1], night ? 0.45 : 0.72));
  const mirror = reflect(g, MIA_SEA, 0.5, night ? 0.5 : 0.34);
  g.fillStyle = lin(g, 0, MIA_SEA, 0, 860, ...k.sea); g.fillRect(0, MIA_SEA, w, 200);
  mirror();
  for (let i = 0; i < 330; i++) { const x = r() * w, y = MIA_SEA + 3 + Math.pow(r(), 1.5) * 180, l = 14 + (y - MIA_SEA) * 0.6 * r(), a = 0.12 + r() * 0.26, c = r(); if (!inView(g, x, l)) continue; g.globalAlpha = a; box(g, c > 0.4 ? k.foam : k.deep, x, y, l, 1.4 + (y - MIA_SEA) * 0.013, 1); } g.globalAlpha = 1;
}
function miaKeys(g, w, kind) { // palm islands, low villas and the arched causeway
  const night = kind === 'night', k = night ? MIA_NIGHT : MIA_DAY, y = 742;
  for (const [x, n] of [[980, 5], [2560, 6]]) { // causeway
    if (!inView(g, x, n * 118)) continue;
    const c = night ? '#7f5fd0' : '#fdf1e2', d = night ? '#3a2a86' : '#c3b6cf';
    for (let i = 0; i < n; i++) { g.fillStyle = d; g.beginPath(); g.moveTo(x + i * 118, y + 14); g.lineTo(x + i * 118, y - 44); g.lineTo(x + 118 + i * 118, y - 44); g.lineTo(x + 118 + i * 118, y + 14); g.lineTo(x + 106 + i * 118, y + 14); g.quadraticCurveTo(x + 59 + i * 118, y - 74, x + 12 + i * 118, y + 14); g.fill(); }
    box(g, c, x - 60, y - 52, n * 118 + 120, 12, 3); box(g, c, x - 60, y - 60, n * 118 + 120, 3);
    for (let i = 0; i <= n * 2; i++) { line(g, c, 2, x + i * 59, y - 52, x + i * 59, y - 84); if (night) { glow(g, x + i * 59, y - 86, 26, '#ffd98a', 0.8); disc(g, '#fff3c8', x + i * 59, y - 86, 3); } else disc(g, c, x + i * 59, y - 86, 3); }
  }
  for (const [x, s] of [[300, 1], [1880, 1.15], [3240, 0.95]]) {
    if (!inView(g, x - 330 * s, 660 * s)) continue;
    g.fillStyle = lin(g, 0, y - 6, 0, y + 30, miaMix(k.land, '#ffffff', night ? 0 : 0.25), k.land); g.beginPath(); g.ellipse(x, y + 14, 300 * s, 22, 0, 0, TAU); g.fill(); disc(g, night ? '#ff8ac0' : '#fff3d8', x, y + 26, 292 * s, 5);
    for (const [d, bw, bh] of [[-150, 96, 44], [-20, 120, 60], [140, 88, 40]]) { const bx = x + d * s - bw / 2; box(g, lin(g, bx, 0, bx + bw, 0, miaMix(k.wall, k.land, 0.35), k.wall), bx, y + 8 - bh, bw, bh, 4); poly(g, k.roof, bx - 8, y + 8 - bh, bx + bw / 2, y - 14 - bh, bx + bw + 8, y + 8 - bh); for (let i = 0; i < 3; i++) box(g, night ? '#ffe28a' : '#7fb8c8', bx + 12 + i * (bw - 24) / 3, y - bh + 22, (bw - 24) / 3 - 7, 17, 3); }
    for (const [d, h, l] of [[-240, 104, -12], [-196, 128, 14], [-92, 116, -10], [62, 132, 12], [96, 98, -14], [206, 126, 10], [252, 96, 16]]) palmTree(g, x + d * s, y + 14, h * s, { lean: l, seed: 70 + d + x, size: 0.62, trunk: k.palm, leaf: k.palm, light: k.palmLit });
  }
  haze(g, w, 560, 780, alphaHex(k.haze[0], night ? 0.2 : 0.34), alphaHex(k.haze[1], night ? 0.12 : 0.3));
}
function miaBoats(x0, t) { // sails, a cruise ship and one very keen jet-skier
  const cam = -x0 / 0.2, n = miaNight(cam), d = miaDusk(cam);
  const r = seeded(9), sunX = 1090; // glitter under the sun, then under the city lights
  for (let i = 0; i < 60; i++) { const q = r(), y = MIA_SEA + 4 + q * q * 150, ph = r() * TAU, sp = 0.03 + r() * 0.05, u = r() - 0.5, a = Math.sin(t * sp + ph); if (a < 0) continue; const x = n > 0.5 ? (u + 0.5) * W : sunX + u * (90 + q * 420); ctx.globalAlpha = a * 0.75; ctx.fillStyle = n > 0.5 ? MIA_NEON[i % 4] : d > 0.5 ? '#ffd9a0' : '#ffffff'; ctx.fillRect(x, y, 12 + (i % 5) * 9, 1.6 + q * 2.2); } ctx.globalAlpha = 1;
  const wrap = (p, v) => ((p + t * v + x0) % 2700 + 2700) % 2700 - 400;
  const sail = sprite('miaSail', 130, 170, g => { g.translate(0, 62); g.fillStyle = lin(g, -40, 0, 40, 0, '#ffffff', '#ffd8c0'); g.beginPath(); g.moveTo(2, -124); g.quadraticCurveTo(46, -60, 48, -12); g.lineTo(2, -12); g.fill(); g.fillStyle = lin(g, -40, 0, 0, 0, '#ff7fae', '#ff4f86'); g.beginPath(); g.moveTo(-3, -112); g.quadraticCurveTo(-34, -50, -42, -12); g.lineTo(-3, -12); g.fill(); line(g, '#6a3a5c', 3, 0, -128, 0, -6); g.fillStyle = lin(g, 0, -8, 0, 12, '#ffffff', '#8fb4d2'); g.beginPath(); g.moveTo(-52, -8); g.lineTo(56, -10); g.quadraticCurveTo(44, 12, 26, 12); g.lineTo(-38, 12); g.quadraticCurveTo(-50, 6, -52, -8); g.fill(); box(g, '#ff4f86', -50, -5, 100, 3); });
  for (const [p, y, s, v] of [[420, 728, 0.62, 0.12], [1560, 716, 0.5, -0.08], [2300, 736, 0.7, 0.1]]) { const x = wrap(p, v), b = Math.sin(t * 0.03 + p) * 2; ctx.globalAlpha = 1 - n * 0.35; ctx.save(); ctx.translate(x, y - 40 * s + b); ctx.rotate(Math.sin(t * 0.02 + p) * 0.03); putSprite(ctx, sail, 0, 0, s); ctx.restore(); ctx.globalAlpha = 1; }
  const ship = sprite('miaShip', 430, 130, g => { g.translate(0, 46); g.fillStyle = lin(g, 0, -30, 0, 14, '#ffffff', '#cddcee', '#4a78b0'); g.beginPath(); g.moveTo(-200, -26); g.lineTo(206, -30); g.quadraticCurveTo(190, 6, 166, 14); g.lineTo(-180, 14); g.quadraticCurveTo(-198, 0, -200, -26); g.fill(); box(g, '#ff5f8f', -196, -6, 380, 5); [[-176, 300, 16], [-160, 262, 32], [-140, 210, 48], [-110, 150, 62]].forEach(([x, w, h]) => { box(g, lin(g, 0, -30 - h, 0, -14 - h, '#ffffff', '#dfe8f4'), x, -28 - h, w, 16, 4); for (let i = 0; i < w / 12 - 1; i++) box(g, i % 3 ? '#ffd98a' : '#7fc4e0', x + 8 + i * 12, -23 - h, 6, 6, 1); }); poly(g, '#ff5f8f', -80, -90, -72, -116, -44, -116, -40, -90); poly(g, '#ffffff', 0, -90, 6, -110, 30, -110, 34, -90); for (let i = 0; i < 26; i++) disc(g, '#5a88b8', -184 + i * 14, 3, 2.2); });
  { const x = wrap(1250, -0.16); ctx.globalAlpha = 1 - n * 0.25; putSprite(ctx, ship, x, 672, 0.78); ctx.globalAlpha = 1; if (n > 0.2) for (let i = 0; i < 5; i++) glow(ctx, x - 110 + i * 46, 640, 30, '#ffd98a', 0.4 * n); }
  { const x = wrap(200, 1.9), b = Math.abs(Math.sin(t * 0.09)) * 7, y = 752; ctx.save(); ctx.translate(x, y - b); ctx.scale(0.7, 0.7); ctx.globalAlpha = 0.8; for (let i = 0; i < 5; i++) disc(ctx, '#ffffff', -44 - i * 17, 6 + b * 1.2 - (i % 2) * 5, 13 - i * 2, 6 - i * 0.7); ctx.globalAlpha = 1; poly(ctx, '#ff4f86', -34, 4, 40, 0, 26, 14, -26, 14); poly(ctx, '#ffffff', -20, -4, 18, -12, 40, 0, -34, 5); line(ctx, '#2c2150', 4, 10, -10, 17, -26); disc(ctx, '#ffcf3f', -8, -18, 9, 13, -0.2); disc(ctx, '#c98a5e', -2, -38, 8); disc(ctx, '#ff4f86', -3, -43, 9, 5); line(ctx, '#c98a5e', 4, -6, -22, 14, -22); ctx.restore(); }
}

// --- Main street: Deco hotels, then the warehouses, then the building site -----------------
const MIA_PASTEL = [['#ffd9e0', '#ff9db8', '#2fc4c0'], ['#d6f7ea', '#86dcc6', '#ff6f91'], ['#fff2c4', '#ffd07a', '#38b6d8'], ['#dfe4ff', '#a5b0f0', '#ff7a8f'], ['#ffe2cc', '#ffab86', '#7a5bd0']];
function miaHotel(g, x, y, w, h, i, name) { // three of everything: storeys, stripes and eyebrows over the windows
  if (!inView(g, x - 40, w + 80)) return;
  const [hi, lo, trim] = MIA_PASTEL[i % 5], neon = MIA_NEON[i % 5], cx = x + w / 2, r = seeded(i * 71 + 3), pw = 66;
  const body = () => { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - h + 26); g.quadraticCurveTo(x, y - h, x + 26, y - h); g.lineTo(x + w - 26, y - h); g.quadraticCurveTo(x + w, y - h, x + w, y - h + 26); g.lineTo(x + w, y); g.closePath(); };
  body(); g.fillStyle = lin(g, x, 0, x + w, 0, lo, hi, hi, lo); g.fill();
  g.save(); g.clip(); g.fillStyle = lin(g, 0, y - h, 0, y, 'rgba(255,255,255,.35)', 'rgba(255,255,255,0)', 'rgba(90,30,110,.28)'); g.fillRect(x, y - h, w, h); g.restore();
  for (let j = 0; j < 3; j++) box(g, trim, x + 10, y - h + 10 + j * 9, w - 20, 3.4, 2); // racing stripes
  const floors = Math.floor((h - 128) / 72), bays = Math.floor((w / 2 - pw / 2 - 8) / 56);
  for (let f = 0; f < floors; f++) for (const m of [-1, 1]) for (let b = 0; b < bays; b++) {
    const wx = cx + m * (pw / 2 + 32 + b * 56), wy = y - h + 58 + f * 72, lit = r() < 0.6;
    if (lit) glow(g, wx, wy + 18, 38, '#ffd98a', 0.4);
    box(g, '#ffffff', wx - 21, wy - 3, 42, 40, 5); box(g, lit ? lin(g, 0, wy, 0, wy + 34, '#fff3c4', '#ffb866') : lin(g, 0, wy, 0, wy + 34, '#5a7fc0', '#a4e0ea'), wx - 18, wy, 36, 34, 3);
    box(g, '#ffffff', wx - 1.5, wy, 3, 34); for (const q of [11, 22]) box(g, 'rgba(255,255,255,.8)', wx - 18, wy + q, 36, 2);
    box(g, lin(g, 0, wy - 13, 0, wy - 4, '#ffffff', lo), wx - 27, wy - 13, 54, 8, 4); box(g, 'rgba(90,30,110,.25)', wx - 24, wy - 5, 48, 4, 2); // eyebrow
  }
  // stepped centre pylon carrying the name
  box(g, lin(g, cx - pw / 2, 0, cx + pw / 2, 0, lo, '#ffffff', hi), cx - pw / 2, y - h - 54, pw, h + 54 - 96, 6);
  for (const m of [-1, 1]) { box(g, trim, cx + m * (pw / 2 - 5) - 3, y - h - 48, 6, h - 60, 3); poly(g, lo, cx + m * pw / 2, y - h - 20, cx + m * (pw / 2 + 24), y - h, cx + m * pw / 2, y - h); }
  poly(g, trim, cx - 16, y - h - 54, cx, y - h - 82, cx + 16, y - h - 54); line(g, trim, 4, cx, y - h - 80, cx, y - h - 104); disc(g, '#ffffff', cx, y - h - 106, 5);
  glow(g, cx, y - h * 0.62, 130, neon, 0.5);
  g.save(); g.translate(cx, 0); const step = Math.min(30, (h - 84) / name.length); [...name].forEach((c, q) => { const ly = y - h - 18 + q * step + step * 0.5; g.shadowColor = neon; g.shadowBlur = 14 * g.view.scale; miaText(g, c, 0, ly + 4, Math.min(31, step * 1.06), '#fff7fb', { line: 5, ink: miaMix(neon, '#5a1060', 0.25) }); }); g.restore();
  for (const px of [x + 24, x + w - 24]) { disc(g, '#ffffff', px, y - 118, 15); disc(g, lin(g, 0, y - 132, 0, y - 102, '#7fc8e8', '#d8f5f2'), px, y - 118, 10.5); } // portholes
  miaNeon(g, neon, 3.4, q => { q.moveTo(x + 4, y - 96); q.lineTo(x + 4, y - h + 26); q.quadraticCurveTo(x + 4, y - h + 4, x + 26, y - h + 4); q.lineTo(cx - pw / 2 - 4, y - h + 4); q.moveTo(cx + pw / 2 + 4, y - h + 4); q.lineTo(x + w - 26, y - h + 4); q.quadraticCurveTo(x + w - 4, y - h + 4, x + w - 4, y - h + 26); q.lineTo(x + w - 4, y - 96); });
  // porch with a rounded canopy and warm lobby
  box(g, lin(g, 0, y - 92, 0, y, '#ffe9b0', '#ffb25e'), x + 12, y - 88, w - 24, 88); for (let q = 0; q < Math.floor(w / 44); q++) box(g, q % 3 === 1 ? '#c86a6a' : '#7a3f78', x + 26 + q * 44, y - 72, 26, 72, 3);
  for (let q = 0; q <= 5; q++) box(g, lin(g, x + 14 + q * (w - 40) / 5, 0, x + 26 + q * (w - 40) / 5, 0, '#ffffff', lo), x + 14 + q * (w - 40) / 5, y - 90, 12, 90, 4);
  box(g, lin(g, 0, y - 106, 0, y - 84, '#ffffff', hi, lo), x - 14, y - 106, w + 28, 22, 11); miaNeon(g, neon, 3, q => { q.moveTo(x - 4, y - 95); q.lineTo(x + w + 4, y - 95); });
}
function miaOldCar(g, x, y, c, d) { // a finned 1950s convertible, polished every morning
  if (!inView(g, x - 130, 260)) return;
  disc(g, 'rgba(40,10,70,.35)', x, y + 3, 122, 8);
  g.fillStyle = lin(g, 0, y - 56, 0, y - 10, miaMix(c, '#ffffff', 0.55), c, d); g.beginPath(); g.moveTo(x - 118, y - 16); g.lineTo(x - 120, y - 58); g.quadraticCurveTo(x - 70, y - 44, x - 40, y - 42); g.lineTo(x + 34, y - 42); g.quadraticCurveTo(x + 98, y - 42, x + 114, y - 28); g.quadraticCurveTo(x + 120, y - 18, x + 112, y - 12); g.lineTo(x - 112, y - 12); g.fill();
  g.strokeStyle = '#ffffff'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + 16, y - 42); g.lineTo(x + 2, y - 68); g.stroke(); g.fillStyle = 'rgba(220,250,255,.6)'; g.beginPath(); g.moveTo(x + 18, y - 42); g.lineTo(x + 4, y - 66); g.lineTo(x - 2, y - 66); g.lineTo(x + 6, y - 42); g.fill();
  box(g, '#fff0dc', x - 58, y - 52, 34, 14, 6); box(g, '#fff0dc', x - 18, y - 50, 18, 12, 5);
  poly(g, '#ffffff', x - 116, y - 30, x + 60, y - 28, x + 66, y - 24, x - 116, y - 22); box(g, '#eef2fa', x + 92, y - 16, 28, 6, 3); box(g, '#eef2fa', x - 124, y - 18, 24, 6, 3); disc(g, '#fff6c8', x + 108, y - 27, 6); glow(g, x + 112, y - 27, 40, '#fff0b0', 0.6); disc(g, '#ff4a4a', x - 116, y - 44, 4, 7);
  for (const m of [-70, 66]) { disc(g, '#231634', x + m, y - 12, 18); disc(g, '#ffffff', x + m, y - 12, 13); disc(g, '#c9cfe0', x + m, y - 12, 8); disc(g, '#ffffff', x + m - 2, y - 14, 3); }
}
function miaWarehouse(g, x, y, w, h, i) { // sawtooth sheds and water tanks behind the painted walls
  if (!inView(g, x - 20, w + 40)) return;
  const c = ['#8d5aa8', '#7457a8', '#a0588f', '#655aa6'][i % 4], d = miaMix(c, '#2a1458', 0.45);
  box(g, lin(g, x, y - h, x + w, y, c, d), x, y - h, w, h);
  if (i % 2) for (let q = 0; q < 4; q++) { const s = w / 4; poly(g, d, x + q * s, y - h, x + q * s, y - h - 42, x + (q + 1) * s, y - h); poly(g, '#ffd08a', x + q * s + 5, y - h - 4, x + q * s + 5, y - h - 32, x + q * s + 17, y - h - 24, x + q * s + 17, y - h - 4); }
  else { box(g, miaMix(c, '#ffffff', 0.25), x - 6, y - h - 8, w + 12, 12, 3); const tx = x + w * 0.62; for (const m of [-24, 0, 24]) line(g, d, 5, tx + m, y - h - 6, tx + m * 0.7, y - h - 54); box(g, lin(g, tx - 36, 0, tx + 36, 0, '#5a3a78', '#c9739a', '#6a3f80'), tx - 36, y - h - 118, 72, 66, 5); poly(g, '#4a2f70', tx - 42, y - h - 116, tx, y - h - 146, tx + 42, y - h - 116); }
  for (let q = 0; q < Math.floor(w / 58); q++) { glow(g, x + 34 + q * 58, y - h + 42, 34, '#ffc46a', 0.35); box(g, '#3a2168', x + 16 + q * 58, y - h + 24, 38, 32, 3); box(g, q % 3 ? '#ffd58a' : '#7a63c0', x + 19 + q * 58, y - h + 27, 32, 26, 2); box(g, '#3a2168', x + 34 + q * 58, y - h + 27, 2.5, 26); }
}
function miaSurvey(g, x, y, w, seed) { // stakes, ribbons and a tripod: the site has been measured, and that is all
  if (!inView(g, x - 40, w + 80)) return;
  const r = seeded(seed), n = Math.round(w / 62); g.strokeStyle = 'rgba(174,246,255,.75)'; g.lineWidth = 2; g.beginPath(); for (let i = 0; i < n; i++) { const a = x + i * w / n, b = x + (i + 1) * w / n; g.moveTo(a, y - 34); g.quadraticCurveTo((a + b) / 2, y - 26, b, y - 34); } g.stroke();
  for (let i = 0; i <= n; i++) { const px = x + i * w / n, c = i % 2 ? '#ff6fae' : '#ffd23f'; line(g, '#e8d2f0', 4, px, y, px, y - 42); poly(g, c, px, y - 43, px + 17, y - 38 - r() * 4, px + 14, y - 32, px, y - 31); }
  const tx = x + w * 0.58; for (const m of [-20, 0, 20]) line(g, '#ffb43f', 4, tx + m, y, tx + m * 0.12, y - 66); box(g, '#ffd97a', tx - 11, y - 86, 24, 20, 4); disc(g, '#5fe0ff', tx + 14, y - 76, 5); glow(g, tx + 14, y - 76, 34, '#5fe0ff', 0.7);
}
function miaTowerCrane(g, x, y, h, dir, reach) {
  if (!inView(g, x - reach - 40, reach * 2 + 80)) return;
  const c = '#ffb43f', d = '#c4652f', top = y - h, truss = (ax, ay, bx, by, s, n) => { line(g, c, 4, ax, ay, bx, by); const vx = by - ay ? s : 0, vy = by - ay ? 0 : s; line(g, d, 4, ax + vx, ay + vy, bx + vx, by + vy); for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, q = i % 2; line(g, d, 2, ax + (bx - ax) * a + (q ? vx : 0), ay + (by - ay) * a + (q ? vy : 0), ax + (bx - ax) * b + (q ? 0 : vx), ay + (by - ay) * b + (q ? 0 : vy)); } };
  truss(x, y, x, top, 18, Math.round(h / 24)); truss(x - dir * 80, top, x + dir * reach, top, 14, Math.round(reach / 20));
  line(g, c, 3, x + 9, top, x + 9, top - 46); line(g, c, 2, x + 9, top - 46, x + dir * reach * 0.8, top); line(g, c, 2, x + 9, top - 46, x - dir * 74, top); box(g, '#5a4a8c', x - dir * 80 - 16, top + 6, 34, 28, 3); box(g, '#fff0b0', x + (dir > 0 ? 18 : -22), top + 12, 22, 22, 4);
  for (const [a, b] of [[x + 9, top - 48], [x + dir * reach, top]]) { glow(g, a, b, 26, '#ff5a5a', 0.95); disc(g, '#ffb0a0', a, b, 4); }
}
function miaMainStreet(g, w) {
  const y = 838;
  // Act 1: Ocean Drive, more or less
  [[-70, 330, 330, 'TARTAN'], [300, 292, 400, 'THE PAWS'], [632, 340, 350, 'HOTEL A+'], [1010, 300, 430, 'TERRIER'], [1350, 352, 340, 'BISCUIT'], [1742, 300, 392, 'WOOF INN']].forEach(([x, bw, bh, n], i) => miaHotel(g, x, y, bw, bh, i, n));
  // Act 2: warehouses, seen over the top of the painted walls
  [[2110, 300, 356], [2430, 260, 420], [2716, 320, 372], [3060, 250, 436], [3330, 330, 364], [3680, 210, 400]].forEach(([x, bw, bh], i) => miaWarehouse(g, x, y, bw, bh, i));
  if (inView(g, 2110, 300)) { miaNeon(g, '#2ff0e0', 3.5, q => roundPath(q, 2136, y - 268, 248, 84, 14)); g.save(); g.shadowColor = '#ff4fa3'; g.shadowBlur = 18 * g.view.scale; miaText(g, 'WYNWOOD', 2260, y - 224, 46, '#fff0f8', { line: 6, ink: '#c22f86' }); miaText(g, 'MURALS THIS WAY', 2244, y - 196, 19, '#ffe27a', { body: true }); g.restore(); poly(g, '#ffe27a', 2336, y - 210, 2350, y - 202, 2336, y - 194); }
  // Act 3: an empty site at night, pegged out and waiting. Nothing has been built.
  miaTowerCrane(g, 4040, y, 520, 1, 330); miaTowerCrane(g, 5060, y, 470, -1, 300); miaTowerCrane(g, 5700, y, 540, -1, 260);
  miaSurvey(g, 3960, y, 430, 5); miaSurvey(g, 4680, y, 380, 6); miaSurvey(g, 5200, y, 820, 8);
  for (const [x, c, c2] of [[4300, '#c44a7e', '#7c2a68'], [4420, '#2a9aa8', '#1c5a86'], [4366, '#e08a3f', '#94466a'], [5120, '#7a5bd0', '#43328c'], [5240, '#c44a7e', '#7c2a68']]) { const up = x === 4366 ? 58 : 0; if (inView(g, x, 116)) { box(g, lin(g, x, 0, x + 114, 0, c, c2), x, y - 58 - up, 114, 57, 3); for (let i = 1; i < 9; i++) box(g, 'rgba(20,8,60,.28)', x + i * 12.4, y - 54 - up, 4, 49); } }
  for (const [x, h, l] of [[-10, 250, 16], [285, 290, -18], [606, 268, 20], [985, 300, -16], [1330, 262, 18], [1722, 300, -20], [2066, 330, 16], [2400, 470, -14], [3040, 480, 16], [3660, 450, -18], [3900, 300, 18], [4600, 320, -16], [4700, 270, 14], [5420, 330, 18], [6060, 320, -16]]) { const night = miaStep(2300, 4000, x); if (inView(g, x - 120, 240)) palmTree(g, x, y, h, { lean: l, seed: x + 90, trunk: miaMix('#6a4a72', '#1c1244', night), leaf: miaMix('#2f7d72', '#1c1550', night), light: miaMix('#d6f08a', '#ff5fae', night) }); }
  miaOldCar(g, 500, y, '#2fc4c0', '#16788c'); miaOldCar(g, 1560, y, '#ff7f9c', '#b03a72');
  haze(g, w, 380, 960, alphaHex('#ffc6a0', 0.05), alphaHex('#ffb08f', 0.12));
  g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = lin(g, 2000, 0, 4000, 0, 'rgba(60,20,110,0)', 'rgba(38,14,96,.34)'); g.fillRect(2000, 200, w, 760); g.restore();
  g.fillStyle = lin(g, 0, 0, w, 0, [0, '#ffd6a8'], [0.34, '#ffb890'], [0.4, '#6a4488'], [0.62, '#4a2f7c'], [0.66, '#2a1c5c'], [1, '#1f1650']); g.fillRect(0, 830, w, 130); // pavement
  box(g, 'rgba(255,255,255,.35)', 0, 830, w, 3);
}
// --- The painted walls ---------------------------------------------------------
// Every wall is drawn by one function with two finishes: bare primer with pencil outlines, or
// full colour. Scotty running past throws the colour on.
function miaBrush(g, colour) {
  const ink = colour ? MIA_INK : '#8f88a8';
  const b = (fill, path, w = 5) => { g.beginPath(); path(g); if (colour) { g.fillStyle = fill; g.fill(); } else { g.fillStyle = '#d5d0e0'; g.fill(); } if (w) { g.strokeStyle = ink; g.lineWidth = colour ? w : Math.min(2.6, w * 0.75); g.stroke(); } };
  b.stroke = (col, w, path) => { g.beginPath(); path(g); g.strokeStyle = ink; g.lineWidth = colour ? w + 9 : w + 5; g.stroke(); g.strokeStyle = colour ? col : '#d5d0e0'; g.lineWidth = w; g.stroke(); };
  b.colour = colour; b.ink = ink; b.g = g; return b;
}
const miaDisc = (x, y, r, ry = r, a = 0) => q => q.ellipse(x, y, r, ry, a, 0, TAU);
const miaPoly = (...p) => q => { for (let i = 0; i < p.length; i += 2) i ? q.lineTo(p[i], p[i + 1]) : q.moveTo(p[i], p[i + 1]); q.closePath(); };
function miaLeaf(b, x, y, a, l, c1, c2) { // tropical leaf with a pale rib
  const g = b.g; g.save(); g.translate(x, y); g.rotate(a);
  b(c1, q => { q.moveTo(0, 0); q.quadraticCurveTo(l * 0.45, -l * 0.34, l, 0); q.quadraticCurveTo(l * 0.45, l * 0.34, 0, 0); }, 4);
  if (b.colour) { g.fillStyle = c2; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * 0.45, -l * 0.34, l, 0); g.fill(); }
  for (let i = 1; i < 6; i++) { const k = i / 6.5 * l, s = Math.sin(i / 6.5 * Math.PI) * l * 0.15; line(g, b.ink, 2, k, 0, k + l * 0.1, -s); line(g, b.ink, 2, k, 0, k + l * 0.1, s); } line(g, b.ink, 2.6, 0, 0, l * 0.96, 0);
  g.restore();
}
function miaCoolScotty(b, w, h) { // Scotty in shades, cut like stained glass
  const g = b.g, cx = w * 0.45, cy = h * 0.47, rays = ['#ff4f86', '#ff8a3d', '#ffd23f', '#ff6fae', '#ffb03f'];
  for (let i = 0; i < 20; i++) { const a = i / 20 * TAU, c = a + TAU / 20; b(rays[i % 5], miaPoly(cx, cy, cx + Math.cos(a) * 800, cy + Math.sin(a) * 800, cx + Math.cos(c) * 800, cy + Math.sin(c) * 800), 3); }
  b('#2ff0e0', miaDisc(cx, cy, 196), 6); b('#fff6d8', miaDisc(cx, cy, 172), 4);
  g.save(); g.translate(cx - 74, cy + 58); g.scale(6.3, 6.3);
  const ear = (x, tilt, c) => { g.save(); g.translate(x, -22); g.rotate(tilt); b(c, q => { q.moveTo(-7, 4); q.quadraticCurveTo(-6, -12, 0, -23); q.quadraticCurveTo(7, -11, 8, 4); q.closePath(); }, 1); if (b.colour) { g.fillStyle = '#ff6fae'; g.beginPath(); g.moveTo(-2, 2); g.quadraticCurveTo(-1, -9, 1.4, -15); g.quadraticCurveTo(5, -8, 5, 2); g.fill(); } g.restore(); };
  ear(12, 0.1, '#4a2fa0'); ear(-1, -0.12, '#6a3fd0');
  g.save(); scottyHeadShapes(g); g.clip();
  const r = seeded(12), cols = ['#2a1a6e', '#3a2596', '#5a35c4', '#7a45e0', '#2f6fd8', '#1fa5dc', '#2fd0d8'];
  for (let j = 0; j < 7; j++) for (let i = 0; i < 9; i++) { const x = -14 + i * 8, y = -28 + j * 8, f = o => cols[Math.max(0, Math.min(6, Math.floor(i * 0.45 + j * 0.35 + r() * 2.4 + o)))]; b(f(0), miaPoly(x, y, x + 8, y, x, y + 8), 0.35); b(f(0.6), miaPoly(x + 8, y, x + 8, y + 8, x, y + 8), 0.35); }
  g.restore(); g.lineWidth = b.colour ? 0.9 : 0.4; g.strokeStyle = b.ink; scottyHeadShapes(g); g.stroke();
  [[16.5, 15, '#ff4f86'], [20.4, 9, '#ff8a3d'], [24.3, 19, '#ffd23f'], [28.4, 11, '#5fe08a'], [32.4, 21, '#2ff0e0'], [36.4, 12, '#b06bff']].forEach(([x, l, c], i) => b(c, q => { const y = -10 + i * 0.75; q.moveTo(x, y); q.lineTo(x + 5.4, y + 0.6); q.lineTo(x + 5, y + l * 0.62); q.lineTo(x + 2.2, y + l + 6); q.lineTo(x - 0.4, y + l * 0.55); q.closePath(); }, 0.75)); // a beard in every colour
  b('#1c1036', miaDisc(42, -12.5, 4.8, 4), 0.8); if (b.colour) disc(g, '#ffffff', 43.2, -14, 1.5, 0.9);
  b(b.colour ? lin(g, 0, -24, 0, -8, '#2ff0e0', '#ff4fa3', '#ffd23f') : '#fff', q => { q.moveTo(6, -23); q.lineTo(27, -21); q.quadraticCurveTo(28, -9, 18, -8); q.quadraticCurveTo(7, -9, 6, -23); q.closePath(); }, 1.2); line(g, b.ink, b.colour ? 1.6 : 0.5, 6, -21, -7, -22);
  b('#b47bff', q => { q.moveTo(4, -24); q.quadraticCurveTo(15, -30, 27, -25); q.lineTo(34, -21); q.lineTo(27, -21.4); q.lineTo(25.6, -18.6); q.lineTo(21, -21.6); q.lineTo(17, -19.4); q.lineTo(13.4, -22); q.lineTo(9, -20.4); q.closePath(); }, 0.8); // brow
  if (b.colour) { g.globalAlpha = 0.85; line(g, '#ffffff', 1.2, 10, -19, 13, -12); line(g, '#ffffff', 0.8, 13.4, -19.4, 15.6, -14); g.globalAlpha = 1; }
  g.restore();
}
function miaTiles(b, w, h) { // quarter-circles, waves and suns: a wall of sunshine
  const g = b.g, r = seeded(204), s = 97, C = ['#ff4f86', '#ffd23f', '#2fc4c0', '#ff8a3d', '#5a35c4', '#fff6d8', '#2f8fe0'];
  for (let j = 0; j * s < h; j++) for (let i = 0; i * s < w; i++) {
    const x = i * s, y = j * s, k = Math.floor(r() * 7), c = Math.floor(r() * 7), at = n => C[(c + n) % 7], q0 = Math.floor(r() * 4);
    g.save(); g.beginPath(); g.rect(x, y, s, s); g.clip(); b(at(0), q => q.rect(x, y, s, s), 3);
    g.translate(x + s / 2, y + s / 2); g.rotate(q0 * Math.PI / 2); g.translate(-s / 2, -s / 2);
    if (k < 3) [1, 0.74, 0.48, 0.22].forEach((m, n) => b(at(n + 1), miaDisc(0, 0, s * m), 3.5));
    else if (k === 3) { b(at(2), miaDisc(0, s / 2, s / 2), 3.5); b(at(4), miaDisc(s, s / 2, s / 2), 3.5); b(at(1), miaDisc(s / 2, s / 2, 13), 3); }
    else if (k === 4) { b(at(3), q => { q.moveTo(0, 0); q.quadraticCurveTo(s, 0, s, s); q.quadraticCurveTo(0, s, 0, 0); }, 4); line(g, b.ink, 3, 10, 10, s - 10, s - 10); }
    else if (k === 5) for (let n = 0; n < 4; n++) b(at(n + 1), miaPoly(0, n * 25, s / 2, n * 25 + 22, s, n * 25, s, n * 25 + 26, s / 2, n * 25 + 48, 0, n * 25 + 26), 3);
    else { b(at(1), miaDisc(s / 2, s / 2, 40), 3.5); for (let n = 0; n < 12; n++) { const a = n / 12 * TAU; b(at(3), miaPoly(s / 2 + Math.cos(a - 0.14) * 30, s / 2 + Math.sin(a - 0.14) * 30, s / 2 + Math.cos(a) * 46, s / 2 + Math.sin(a) * 46, s / 2 + Math.cos(a + 0.14) * 30, s / 2 + Math.sin(a + 0.14) * 30), 2); } b(at(5), miaDisc(s / 2, s / 2, 24), 3); }
    g.restore();
  }
}
function miaScholarBird(b, w, h) { // a flamingo who has done the reading
  const g = b.g; b(b.colour ? lin(g, 0, 0, w, h, '#1fb8b8', '#176f9c', '#3a2596') : '#d5d0e0', q => q.rect(0, 0, w, h), 0);
  for (let i = 0; i < 5; i++) b(['#ffd23f', '#ffb03f', '#ff8a3d', '#ff6f6f', '#ff4f86'][i], miaDisc(w * 0.62, h * 0.4, 190 - i * 34), 4);
  for (const [x, y, a, l, c, d] of [[-10, h, -1.2, 210, '#1f8f5f', '#3fc47a'], [30, h + 10, -0.75, 230, '#177a6a', '#2fb08a'], [w + 10, h, -2.0, 220, '#1f8f5f', '#3fc47a'], [w - 20, h + 20, -2.45, 220, '#5a35c4', '#8a5fe8'], [-10, 60, 0.35, 170, '#177a6a', '#2fb08a'], [w + 6, 40, 2.6, 160, '#1f8f5f', '#3fc47a']]) miaLeaf(b, x, y, a, l, c, d);
  g.save(); g.translate(w * 0.5, h * 0.62);
  b.stroke('#ff9cc4', 7, q => { q.moveTo(-14, 40); q.lineTo(-18, 180); q.moveTo(14, 40); q.lineTo(40, 88); q.lineTo(-6, 104); });
  b('#ff6fae', q => { q.moveTo(-96, 6); q.bezierCurveTo(-60, -66, 40, -62, 66, -6); q.bezierCurveTo(56, 52, -30, 64, -96, 6); }, 6);
  b('#ff9cc4', q => { q.moveTo(-84, 4); q.quadraticCurveTo(-20, -44, 34, -6); q.quadraticCurveTo(-10, 40, -84, 4); }, 4); for (let i = 0; i < 3; i++) line(g, b.ink, 3, -56 + i * 24, 2, -30 + i * 24, 16);
  b.stroke('#ff6fae', 26, q => { q.moveTo(54, -14); q.bezierCurveTo(118, -60, 24, -98, 46, -154); q.bezierCurveTo(54, -180, 86, -180, 94, -158); });
  b('#fff6d8', q => { q.moveTo(94, -174); q.quadraticCurveTo(128, -164, 122, -120); q.quadraticCurveTo(110, -136, 88, -140); q.closePath(); }, 5); b(MIA_INK, q => { q.moveTo(123, -146); q.quadraticCurveTo(126, -130, 122, -118); q.lineTo(109, -132); q.closePath(); }, 2);
  for (const x of [66, 92]) { b('#ffffff', miaDisc(x, -166, 12), 4); disc(g, b.ink, x + 3, -165, 4.5); } line(g, b.ink, 4, 78, -166, 80, -166);
  b('#2a1a6e', miaPoly(24, -196, 76, -222, 128, -196, 76, -176), 5); b('#ffd23f', miaDisc(76, -199, 5), 2); b.stroke('#ffd23f', 3, q => { q.moveTo(76, -199); q.lineTo(30, -186); q.lineTo(28, -160); });
  g.translate(92, -46); g.rotate(-0.12); b('#c41230', miaPoly(-54, -30, 0, -20, 54, -30, 54, 32, 0, 42, -54, 32), 5); b('#fff6d8', q => { q.moveTo(-48, -36); q.quadraticCurveTo(-20, -40, 0, -26); q.quadraticCurveTo(20, -40, 48, -36); q.lineTo(48, 24); q.quadraticCurveTo(20, 20, 0, 34); q.quadraticCurveTo(-20, 20, -48, 24); q.closePath(); }, 4); line(g, b.ink, 3, 0, -26, 0, 34); for (let i = 0; i < 4; i++) for (const m of [-1, 1]) line(g, b.ink, 2.4, m * 10, -18 + i * 11, m * 40, -24 + i * 11);
  g.restore();
}
function miaWoof(b, w, h) { // letters as big as a bus
  const g = b.g, r = seeded(88); b(b.colour ? lin(g, 0, 0, w, h, '#3a2596', '#7a2fb8', '#ff4f86') : '#d5d0e0', q => q.rect(0, 0, w, h), 0);
  for (let i = 0; i < 9; i++) { const x = r() * w, y = r() * h; if (b.colour) miaSplat(g, x, y, 22 + r() * 34, MIA_NEON[i % 6], i + 3); else { g.strokeStyle = b.ink; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 20, 0, TAU); g.stroke(); } }
  for (let i = 0; i < 5; i++) b(['#2ff0e0', '#ffd23f'][i % 2], q => { q.moveTo(30 + i * 90, h); q.lineTo(60 + i * 90, h - 46 - (i % 3) * 14); q.lineTo(44 + i * 90, h - 42); q.lineTo(74 + i * 90, h - 92 - (i % 3) * 14); q.lineTo(108 + i * 90, h - 46); q.lineTo(92 + i * 90, h - 50); q.lineTo(100 + i * 90, h); q.closePath(); }, 4);
  g.save(); g.translate(w / 2, h * 0.56); g.rotate(-0.08); g.font = '176px ' + FD; g.textAlign = 'center'; g.lineJoin = 'round'; const max = w - 40;
  if (b.colour) {
    g.strokeStyle = '#ffffff'; g.lineWidth = 46; g.strokeText('WOOF!', 6, 10, max); g.strokeStyle = MIA_INK; g.lineWidth = 34; for (let i = 8; i >= 0; i--) g.strokeText('WOOF!', i, i * 1.4, max);
    g.fillStyle = lin(g, 0, -130, 0, 12, '#fff6a8', '#ffd23f', '#ff7a3d', '#ff4f86'); g.fillText('WOOF!', 0, 0, max);
    g.save(); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = 0.9; g.strokeStyle = '#ffffff'; g.lineWidth = 6; for (const [x, y, q] of [[-w * 0.36, -98, 16], [-w * 0.13, -102, 20], [w * 0.08, -102, 20], [w * 0.27, -98, 14]]) { g.beginPath(); g.arc(x, y + 18, q, Math.PI * 1.05, Math.PI * 1.6); g.stroke(); } g.restore();
    for (const [x, l] of [[-150, 46], [-60, 30], [36, 58], [112, 34]]) { box(g, '#ff4f86', x, -4, 9, l, 5); disc(g, '#ff4f86', x + 4.5, l - 4, 6.5); }
  } else { g.strokeStyle = b.ink; g.lineWidth = 9; g.strokeText('WOOF!', 0, 0, max); g.fillStyle = '#d5d0e0'; g.fillText('WOOF!', 0, 0, max); }
  g.restore(); b('#ffd23f', miaPoly(w * 0.38, 58, w * 0.4, 12, w * 0.46, 38, w * 0.5, 4, w * 0.54, 38, w * 0.6, 12, w * 0.62, 58), 5);
}
function miaRobotPals(b, w, h) { // a dog and a robot dog, nose to nose
  const g = b.g; b(b.colour ? lin(g, 0, 0, 0, h, '#ffd23f', '#ff8a3d', '#ff4f86') : '#d5d0e0', q => q.rect(0, 0, w, h), 0);
  for (let i = 0; i < 13; i++) b(i % 2 ? '#ffb03f' : '#ff6f6f', miaPoly(i * 54 - 60, h, i * 54 - 20, 0, i * 54 + 8, 0, i * 54 - 32, h), 0);
  for (const [x, y, d] of [[0, 34, 1], [0, h - 40, 1], [w, 58, -1], [w, h - 66, -1]]) { b.stroke('#2ff0e0', 5, q => { q.moveTo(x, y); q.lineTo(x + d * 60, y); q.lineTo(x + d * 84, y + 24); q.lineTo(x + d * 130, y + 24); }); b('#fff6d8', miaDisc(x + d * 134, y + 24, 8), 4); }
  g.save(); g.translate(w * 0.22, h * 0.78); g.scale(3.9, 3.9); // the real dog
  for (const [x, a, c] of [[12, 0.1, '#1f8fb8'], [-1, -0.12, '#2fc4c0']]) { g.save(); g.translate(x, -22); g.rotate(a); b(c, q => { q.moveTo(-7, 4); q.quadraticCurveTo(-6, -12, 0, -23); q.quadraticCurveTo(7, -11, 8, 4); q.closePath(); }, 1.3); g.restore(); }
  if (b.colour) { scottyHeadShapes(g); g.fillStyle = lin(g, -10, -26, 40, 14, '#3a2596', '#2f6fd8', '#2fc4c0'); g.fill(); g.strokeStyle = MIA_INK; g.lineWidth = 1.4; g.stroke(); } else { scottyHeadShapes(g); g.fillStyle = '#d5d0e0'; g.fill(); g.strokeStyle = b.ink; g.lineWidth = 0.7; g.stroke(); }
  b('#ffffff', miaDisc(16, -14.5, 6), 1.2); disc(g, b.ink, 18, -14, 3.2); b(MIA_INK, miaDisc(42, -12.5, 4.6, 3.8), 0.6); g.restore();
  g.save(); g.translate(w * 0.83, h * 0.78); g.scale(-3.9, 3.9); // and the machine
  for (const x of [-1, 12]) { b('#c9cfe8', miaPoly(x - 6, -20, x - 4, -40, x + 6, -40, x + 7, -20), 1.3); b('#ff4fa3', miaPoly(x - 2, -24, x - 1, -36, x + 3, -36, x + 3.6, -24), 0.8); }
  b('#e6eaf8', q => { q.moveTo(-10, 4); q.lineTo(-10, -20); q.lineTo(-4, -26); q.lineTo(22, -26); q.lineTo(26, -18); q.lineTo(44, -17); q.lineTo(44, -3); q.lineTo(38, 8); q.lineTo(18, 8); q.lineTo(12, 4); q.closePath(); }, 1.4);
  b('#b9c0e0', miaPoly(18, -8, 44, -8, 44, -3, 38, 8, 18, 8), 1); for (const x of [23, 28, 33, 38]) line(g, b.ink, 1, x, -4, x, 5); b('#2ff0e0', miaDisc(15, -15, 7), 1.3); b('#ffffff', miaDisc(15, -15, 3), 0.8); b(MIA_INK, q => q.rect(39, -17, 7, 6), 0.6); for (const [x, y] of [[-6, -16], [-6, -2], [8, 1]]) disc(g, b.ink, x, y, 1.2);
  line(g, b.ink, 1.4, 4, -26, 4, -48); b('#ffd23f', miaDisc(4, -49, 3), 0.9); g.restore();
  b('#ffffff', q => { const x = w * 0.52, y = 52; q.moveTo(x, y + 30); q.bezierCurveTo(x - 58, y - 8, x - 30, y - 48, x, y - 20); q.bezierCurveTo(x + 30, y - 48, x + 58, y - 8, x, y + 30); }, 5); b('#ff4f86', q => { const x = w * 0.52, y = 52; q.moveTo(x, y + 18); q.bezierCurveTo(x - 38, y - 8, x - 20, y - 34, x, y - 12); q.bezierCurveTo(x + 20, y - 34, x + 38, y - 8, x, y + 18); }, 0);
}
function miaTartanHeart(b, w, h) {
  const g = b.g; b(b.colour ? lin(g, 0, 0, 0, h, '#2ff0e0', '#2f8fe0') : '#d5d0e0', q => q.rect(0, 0, w, h), 0);
  for (let i = 0; i < 7; i++) b(MIA_NEON[(i * 2 + 1) % 6], q => { const y = 20 + i * 62; q.moveTo(0, y); q.bezierCurveTo(w * 0.3, y - 60, w * 0.6, y + 60, w, y - 10); q.lineTo(w, y + 14); q.bezierCurveTo(w * 0.6, y + 84, w * 0.3, y - 36, 0, y + 26); q.closePath(); }, 3);
  const heart = q => { const x = w / 2, y = h * 0.44; q.moveTo(x, y + 128); q.bezierCurveTo(x - 210, y - 10, x - 104, y - 162, x, y - 62); q.bezierCurveTo(x + 104, y - 162, x + 210, y - 10, x, y + 128); };
  b('#fff6d8', heart, 26); g.save(); g.beginPath(); heart(g); g.clip(); b('#c41230', q => q.rect(0, 0, w, h), 0);
  if (b.colour) { for (let i = -2; i < 9; i++) { g.globalAlpha = 0.8; box(g, '#177a4a', i * 60, 0, 22, h); box(g, '#177a4a', 0, i * 60 + 10, w, 22); g.globalAlpha = 1; box(g, '#ffffff', i * 60 + 42, 0, 4, h); box(g, '#ffffff', 0, i * 60 + 52, w, 4); box(g, '#ffd23f', i * 60 + 10, 0, 3, h); box(g, '#ffd23f', 0, i * 60 + 20, w, 3); } } else for (let i = 0; i < 9; i++) { line(g, b.ink, 2, i * 40, 0, i * 40, h); line(g, b.ink, 2, 0, i * 50, w, i * 50); }
  g.restore(); g.beginPath(); heart(g); g.strokeStyle = b.ink; g.lineWidth = b.colour ? 8 : 3; g.stroke();
  if (b.colour) for (const [x, l] of [[-60, 60], [-22, 96], [20, 70], [58, 44]]) { box(g, '#c41230', w / 2 + x, h * 0.6, 12, l + 30, 6); disc(g, '#c41230', w / 2 + x + 6, h * 0.6 + l + 26, 9); }
}
// x: left edge in pixels, y: bottom. The sheds have a parapet; the billboard stands on the roof.
const MIA_WALLS = [
  { x: 54.6 * T, y: GROUND_Y, w: 580, h: 436, paint: miaCoolScotty, who: 0 },
  { x: 64.3 * T, y: GROUND_Y, w: 530, h: 372, paint: miaTiles },
  { x: 73.0 * T, y: GROUND_Y, w: 494, h: 452, paint: miaScholarBird },
  { x: 81.1 * T, y: GROUND_Y, w: 420, h: 350, paint: miaWoof },
  { x: 89.2 * T, y: 9 * T + 6, w: 590, h: 262, paint: miaRobotPals, board: true },
  { x: 100.3 * T, y: GROUND_Y, w: 292, h: 424, paint: miaTartanHeart },
];
function miaWallPicture(i, colour) {
  const m = MIA_WALLS[i];
  return miaPicture('wall' + i + (colour ? 'c' : 'p'), m.w, m.h, Math.min(1.25, scene.scale), g => {
    g.save(); roundPath(g, 0, 0, m.w, m.h, 5); g.clip();
    box(g, '#d5d0e0', 0, 0, m.w, m.h); g.save(); m.paint(miaBrush(g, colour), m.w, m.h); g.restore();
    const r = seeded(i + 60); g.globalAlpha = 0.1; for (let y = 0; y < m.h; y += 21) { box(g, '#1c1036', 0, y, m.w, 1.6); for (let x = (y / 21 % 2) * 26; x < m.w; x += 52) box(g, '#1c1036', x, y, 1.6, 21); } g.globalAlpha = 1; // blockwork showing through
    g.fillStyle = lin(g, 0, 0, 0, m.h, 'rgba(70,24,110,.10)', 'rgba(46,16,100,.26)', 'rgba(30,10,80,.52)'); g.fillRect(0, 0, m.w, m.h); // evening shade keeps the players in front
    if (!colour) for (let k = 0; k < 16; k++) disc(g, 'rgba(120,110,150,.16)', r() * m.w, r() * m.h, 10 + r() * 26, 6 + r() * 12);
    g.restore();
  });
}
function miaWall(i) {
  const m = MIA_WALLS[i];
  return { c: (m.x + m.w / 2) / T, y: m.y, w: m.w + 60, paint(g, t) {
    const st = city().state, k = Math.min(1, st['w' + i] / 70), x = -m.w / 2, y = -m.h;
    if (m.board) for (const q of [-0.36, 0, 0.36]) { box(g, '#2a1f5c', q * m.w - 6, -40, 12, 46); }
    box(g, 'rgba(24,8,56,.45)', x + 7, y + 9, m.w, m.h - 9, 6);
    if (k < 1) g.drawImage(miaWallPicture(i, false), x, y, m.w, m.h);
    if (k > 0) {
      g.save();
      if (k < 1) { // colour bursts out from the spot where he ran past, with a ragged wet edge
        const R = (1 - Math.pow(1 - k, 2.4)) * Math.hypot(m.w, m.h), cx = x + Math.min(120, m.w * 0.25), cy = st['y' + i] - m.y, q = seeded(i + 5);
        g.beginPath(); for (let a = 0; a <= 26; a++) { const p = a / 26 * TAU, d = R * (0.84 + 0.16 * Math.sin(p * 5 + i) + 0.1 * Math.sin(p * 11 + k * 6)); g.lineTo(cx + Math.cos(p) * d, cy + Math.sin(p) * d); } g.closePath();
        for (let n = 0; n < 18; n++) { const p = q() * TAU, d = R * (1.02 + q() * 0.3), s = 7 + q() * 22; g.moveTo(cx + Math.cos(p) * d + s, cy + Math.sin(p) * d); g.arc(cx + Math.cos(p) * d, cy + Math.sin(p) * d, s, 0, TAU); }
        g.clip();
      }
      g.drawImage(miaWallPicture(i, true), x, y, m.w, m.h); g.restore();
      if (k < 1) { g.save(); g.beginPath(); g.rect(x, y, m.w, m.h); g.clip(); const R = (1 - Math.pow(1 - k, 2.4)) * Math.hypot(m.w, m.h), cx = x + Math.min(120, m.w * 0.25), cy = st['y' + i] - m.y; g.globalAlpha = 1 - k; for (let a = 0; a < 26; a++) { const p = a / 26 * TAU + i, d = R * (0.92 + 0.1 * Math.sin(a * 7)); disc(g, MIA_NEON[a % 6], cx + Math.cos(p) * d, cy + Math.sin(p) * d, 10 + (a % 5) * 5); } g.restore(); g.globalAlpha = 1; }
    }
    if (k >= 1 && !m.board) { const s = t * 0.02 + i; g.globalAlpha = 0.5 + 0.3 * Math.sin(s); for (let n = 0; n < 4; n++) box(g, '#ffffff', x + m.w * (0.14 + n * 0.24), y - 8, 34, 4, 2); g.globalAlpha = 1; }
    // coping, and lamps leaning over the top
    box(g, lin(g, 0, y - 9, 0, y + 5, '#6d519f', '#3a2872'), x - 7, y - 8, m.w + 14, 13, 4);
    for (let n = 0; n < Math.round(m.w / 190); n++) { const lx = x + (n + 0.5) * m.w / Math.round(m.w / 190); g.strokeStyle = '#2a1f5c'; g.lineWidth = 4; g.beginPath(); g.moveTo(lx, y - 6); g.quadraticCurveTo(lx, y - 30, lx + 16, y - 28); g.stroke(); poly(g, '#3d2f7c', lx + 8, y - 32, lx + 26, y - 30, lx + 30, y - 18, lx + 6, y - 20); glow(g, lx + 18, y - 10, 62, '#ffe2a0', 0.3 + 0.35 * k); }
  } };
}
// --- The tunnel that is only painted ------------------------------------------------
function miaFacadePicture() {
  const w = MIA_TUNNEL[1] - MIA_TUNNEL[0], h = 192;
  return miaPicture('facade', w, h, Math.min(1.25, scene.scale), g => {
    g.fillStyle = lin(g, 0, 0, 0, h, '#ff8a5c', '#ffb35c', '#ffd98a'); g.fillRect(0, 0, w, h);
    disc(g, '#ff4f86', 560, 96, 92); disc(g, '#ff7a6a', 560, 96, 72); disc(g, '#ffd23f', 560, 96, 50);
    for (const [c, y, a, s] of [['#c43a8a', 74, 24, 0.012], ['#7a3ac0', 104, 22, 0.016], ['#2fa0b8', 134, 15, 0.021]]) { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 8) g.lineTo(x, y + Math.sin(x * s + y) * a - (x < 210 ? (210 - x) * 0.32 : 0)); g.lineTo(w, h); g.fill(); g.strokeStyle = MIA_INK; g.lineWidth = 3.5; g.stroke(); }
    // the road, drawn in very hopeful perspective
    g.fillStyle = '#3a3368'; g.beginPath(); g.moveTo(0, h); g.lineTo(196, h); g.quadraticCurveTo(170, 150, 104, 120); g.lineTo(80, 120); g.quadraticCurveTo(54, 160, 0, 176); g.fill();
    g.fillStyle = '#6b4a9a'; g.beginPath(); g.moveTo(4, h); g.lineTo(4, 84); g.arc(92, 88, 88, Math.PI, 0); g.lineTo(180, h); g.fill(); g.strokeStyle = MIA_INK; g.lineWidth = 5; g.stroke();
    for (let i = 0; i <= 10; i++) { const a = Math.PI + i / 10 * Math.PI, c = Math.cos(a), s = Math.sin(a); line(g, MIA_INK, 3.5, 92 + c * 66, 88 + s * 66, 92 + c * 88, 88 + s * 88); } for (let i = 0; i < 4; i++) for (const m of [4, 158]) line(g, MIA_INK, 3, m, 92 + i * 27, m + 22, 92 + i * 27);
    g.fillStyle = lin(g, 0, 26, 0, h, '#120a2c', '#1a1040', '#2a1a58'); g.beginPath(); g.moveTo(26, h); g.lineTo(26, 88); g.arc(92, 88, 66, Math.PI, 0); g.lineTo(158, h); g.fill(); g.strokeStyle = MIA_INK; g.lineWidth = 4; g.stroke();
    poly(g, '#4a3f86', 40, h, 82, 116, 102, 116, 146, h); poly(g, '#ffe27a', 88, h, 91, 158, 95, 158, 98, h); poly(g, '#ffe27a', 90.4, 148, 91.4, 132, 93.4, 132, 94.6, 148); disc(g, '#fff6c8', 92, 112, 11); glow(g, 92, 112, 40, '#ffe9a0', 0.8);
    for (const [x, y, r, c] of [[356, 152, 20, '#2ff0e0'], [430, 60, 15, '#ff4f86'], [700, 150, 22, '#ffd23f'], [672, 44, 14, '#2ff0e0'], [488, 164, 13, '#ffd23f']]) miaSplat(g, x, y, r, c, x);
    for (const x of [330, 346, 402, 620, 636, 742]) { const l = 26 + (x * 7 % 50); box(g, MIA_NEON[x % 6], x, 0, 9, l, 5); disc(g, MIA_NEON[x % 6], x + 4.5, l - 3, 6.5); }
    g.globalAlpha = 0.13; for (let y = 0; y < h; y += 16) { box(g, MIA_INK, 0, y, w, 2); for (let x = (y / 16 % 2) * 20; x < w; x += 40) box(g, MIA_INK, x, y, 2, 16); } g.globalAlpha = 1;
    g.fillStyle = lin(g, 0, 0, 0, h, 'rgba(40,14,90,.38)', 'rgba(40,14,90,.10)', 'rgba(40,14,90,.30)'); g.fillRect(0, 0, w, h); box(g, 'rgba(255,255,255,.35)', 0, 0, 4, h); box(g, 'rgba(20,6,50,.4)', w - 7, 0, 7, h);
    g.save(); g.translate(330, 66); g.rotate(-0.03); box(g, 'rgba(20,6,50,.45)', -122, -36, 252, 84, 14); box(g, '#ffd23f', -126, -42, 252, 84, 14); box(g, lin(g, 0, -38, 0, 38, '#3a2596', '#241466'), -121, -37, 242, 74, 11); for (const m of [-112, 112]) disc(g, '#fff6e2', m, -28, 3.5); miaText(g, 'NOT A TUNNEL', 0, -1, 32, '#ffd23f', { line: 5, ink: '#140830' }); miaText(g, 'It is only paint.', 0, 27, 23, '#ffffff', { body: true }); g.restore(); // nailed to the wall by an honest artist
  });
}
function miaHolePicture() { // what is left when a small dog leaves in a hurry
  return miaPicture('hole', 130, 120, 1.25, g => {
    g.translate(62, 108); g.scale(1.06, 1.06); g.save(); paintScotty(g, { rim: '#150c30', rimWidth: 6 }); g.restore();
    g.globalCompositeOperation = 'source-in'; box(g, '#150c30', -80, -120, 160, 130); g.globalCompositeOperation = 'destination-over';
    g.fillStyle = '#fff0dc'; g.save(); g.translate(0, -44); g.beginPath(); for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, d = i % 2 ? 1 : 0.84; g.lineTo(Math.cos(a) * 58 * d + 4, Math.sin(a) * 56 * d); } g.closePath(); g.globalAlpha = 0.9; g.fill(); g.restore();
  });
}
function miaTidy() { // paint the next wall just before it is needed, and let go of the ones left behind
  const art = miaBag().art, drop = key => { const c = art.get(key); if (c) { freeCanvas(c); art.delete(key); } };
  for (let i = 0; i < MIA_WALLS.length; i++) {
    const x = MIA_WALLS[i].x - camera.x, done = city().state['w' + i] >= 70, keys = [`wall${i}p`, `wall${i}c`];
    if (x > W + 1500 || x + MIA_WALLS[i].w < -700) keys.forEach(drop);
    else if (done) drop(keys[0]);
    else if (x < W + 900) { const k = keys.findIndex(q => !art.has(q)); if (k >= 0) { miaWallPicture(i, k === 1); return; } }
  }
}
function miaStudio(g) { // the secret studio behind the wall
  const st = city().state; if (st.hide < 0.02) return;
  const pic = miaPicture('studio', 768, 200, Math.min(1.25, scene.scale), q => {
    q.fillStyle = lin(q, 0, 0, 0, 200, '#1a1044', '#2c1a66', '#43267e'); q.fillRect(0, 0, 768, 200);
    for (const x of [140, 390, 640]) { q.fillStyle = lin(q, 0, 0, 0, 200, 'rgba(255,214,140,.55)', 'rgba(255,190,140,0)'); poly(q, q.fillStyle, x - 10, 0, x + 10, 0, x + 110, 200, x - 110, 200); }
    for (const [x, n] of [[196, 4], [470, 5]]) { box(q, '#6b4a9a', x, 72, n * 34 + 12, 7, 2); for (let i = 0; i < n; i++) { const c = MIA_NEON[(i + n) % 6]; box(q, lin(q, x + 8 + i * 34, 0, x + 34 + i * 34, 0, '#d9dcf0', '#8a8fb8'), x + 8 + i * 34, 42, 26, 30, 3); box(q, c, x + 8 + i * 34, 48, 26, 14); box(q, c, x + 12 + i * 34, 40, 7, 14, 3); } }
    line(q, '#8a63b8', 5, 344, 196, 366, 62, 388, 196); box(q, '#fff6e2', 334, 62, 66, 76, 3); q.save(); q.translate(352, 116); q.scale(0.78, 0.78); paintScottyHead(q, {}); q.restore(); box(q, '#ffd23f', 330, 58, 74, 5, 2); // a self-portrait, nearly finished
    for (const [x, y, r, c] of [[60, 176, 18, '#ff4f86'], [300, 186, 16, '#2ff0e0'], [560, 182, 20, '#ffd23f'], [700, 60, 18, '#ff4f86'], [40, 60, 14, '#2ff0e0']]) miaSplat(q, x, y, r, c, x);
    miaText(q, 'IDEAS', 684, 122, 30, '#2ff0e0'); miaText(q, 'WELCOME', 684, 150, 22, '#ffd6f0');
  });
  g.globalAlpha = Math.min(1, st.hide * 1.6); g.drawImage(pic, -384, -192, 768, 200); g.globalAlpha = 1;
}
function miaTunnelFront() { // over everything, until he is inside
  const st = city().state, x = MIA_TUNNEL[0] - camera.x, w = MIA_TUNNEL[1] - MIA_TUNNEL[0], y = 10 * T;
  if (x > W || x + w < 0) return;
  ctx.globalAlpha = 1 - st.hide * 0.96; ctx.drawImage(miaFacadePicture(), x, y, w, 192);
  if (st.hole) ctx.drawImage(miaHolePicture(), x + w - 142, y + 74, 130, 120);
  ctx.globalAlpha = 1;
}

// --- The plan: a campus made only of light ----------------------------------------------
const miaPlans = [];
function miaPlanLines(kind) { // each entry is one pen stroke, [x, y, x, y, ...], origin on the ground
  if (miaPlans[kind]) return miaPlans[kind];
  const L = [], rect = (x, y, w, h) => L.push([x, y, x + w, y, x + w, y - h, x, y - h, x, y]), grid = (x, y, w, h, n, m) => { for (let i = 1; i < n; i++) L.push([x + w * i / n, y, x + w * i / n, y - h]); for (let i = 1; i < m; i++) L.push([x, y - h * i / m, x + w, y - h * i / m]); };
  const arc = (x, y, r, a, b, sq = 1) => { const p = []; for (let i = 0; i <= 14; i++) { const q = a + (b - a) * i / 14; p.push(x + Math.cos(q) * r, y + Math.sin(q) * r * sq); } L.push(p); };
  const palm = (x, y, h) => { L.push([x, y, x + 3, y - h * 0.5, x + 9, y - h]); for (let i = 0; i < 7; i++) { const a = -Math.PI * 1.1 + i / 6 * Math.PI * 1.2; L.push([x + 9, y - h, x + 9 + Math.cos(a) * 15, y - h + Math.sin(a) * 13, x + 9 + Math.cos(a) * 28, y - h + Math.sin(a) * 12 + 13]); } };
  if (kind === 0) { // terraces with gardens on every roof
    rect(0, 0, 430, 96); grid(0, 0, 430, 96, 12, 2); rect(46, -96, 330, 86); grid(46, -96, 330, 86, 9, 2); rect(112, -182, 210, 84); grid(112, -182, 210, 84, 6, 2); L.push([112, -266, 217, -304, 322, -266]); arc(215, 0, 46, Math.PI, TAU, 1.2);
    for (const [x, y, h] of [[20, -96, 40], [400, -96, 44], [66, -182, 40], [342, -182, 42], [-46, 0, 110], [462, 0, 126]]) palm(x, y, h);
  } else if (kind === 1) { // a workshop tower with a folded roof and an outside stair
    rect(0, 0, 250, 380); grid(0, 0, 250, 380, 5, 7); for (let i = 0; i < 5; i++) L.push([i * 50, -380, i * 50 + 34, -420, i * 50 + 50, -380]); rect(250, 0, 130, 150); grid(250, 0, 130, 150, 3, 3); for (let i = 0; i < 6; i++) L.push([-46, -i * 60, 0, -i * 60 - 30, -46, -i * 60 - 60]); L.push([-46, 0, -46, -360]);
    for (const [x, y, h] of [[290, -150, 44], [350, -150, 38], [420, 0, 120]]) palm(x, y, h);
  } else { // a long hall, a courtyard arch and steps for sitting on
    rect(0, 0, 260, 170); grid(0, 0, 260, 170, 7, 3); L.push([0, -170, 60, -214, 260, -214, 260, -170]); for (let i = 0; i < 5; i++) L.push([262 + i * 22, -i * 18, 284 + i * 22, -i * 18, 284 + i * 22, -(i + 1) * 18]);
    arc(480, 0, 104, Math.PI, TAU, 1.55); arc(480, 0, 82, Math.PI, TAU, 1.6); L.push([376, 0, 584, 0]); rect(600, 0, 250, 250); grid(600, 0, 250, 250, 6, 4); rect(636, -250, 178, 62); grid(636, -250, 178, 62, 5, 2); arc(725, -312, 60, Math.PI, TAU, 0.7);
    for (const [x, y, h] of [[30, -170, 40], [330, 0, 130], [440, 0, 90], [520, 0, 84], [616, -250, 40], [832, -250, 40], [890, 0, 130]]) palm(x, y, h);
  }
  const lens = L.map(p => { let d = 0; for (let i = 2; i < p.length; i += 2) d += Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]); return d; });
  return (miaPlans[kind] = { L, lens });
}
function miaPlanDraw(g, kind, k) {
  const { L, lens } = miaPlanLines(kind), n = L.length; g.lineCap = 'round'; g.lineJoin = 'round';
  for (const [c, w] of [['rgba(40,170,255,.30)', 7], ['#aef6ff', 2]]) { g.strokeStyle = c; g.lineWidth = w; for (let i = 0; i < n; i++) { const p = Math.min(1, Math.max(0, k * 1.5 - i / n * 0.5)); if (!p) continue; if (p < 1) g.setLineDash([lens[i] * p, lens[i] * 2]); else g.setLineDash([]); g.beginPath(); const q = L[i]; g.moveTo(q[0], q[1]); for (let j = 2; j < q.length; j += 2) g.lineTo(q[j], q[j + 1]); g.stroke(); } } g.setLineDash([]);
}
const MIA_PLANS = [{ x: 3960, kind: 0, w: 430, h: 310, from: 5650 }, { x: 4680, kind: 1, w: 380, h: 420, from: 6850 }, { x: 5180, kind: 2, w: 850, h: 360, from: 7800 }];
function miaHolograms(x0, t) { // buildings that draw themselves as he arrives
  const cam = -x0 / 0.5;
  for (const p of MIA_PLANS) {
    const x = p.x + x0, y = 832, k = Math.max(0, Math.min(1, (cam - p.from) / 620)); if (k <= 0 || x > W + 80 || x + p.w < -80) continue;
    const flick = 0.86 + 0.08 * Math.sin(t * 0.11 + p.x) + (t % 173 < 4 ? -0.3 : 0);
    ctx.save(); ctx.translate(x, y);
    // beams from the surveyor's projector
    ctx.globalAlpha = 0.16 * k * flick; poly(ctx, lin(ctx, 0, 0, 0, -p.h, '#5fe0ff', 'rgba(60,150,255,0)'), p.w / 2 - 16, -6, p.w / 2 + 16, -6, p.w + 40, -p.h * k, -40, -p.h * k);
    ctx.globalAlpha = 0.10 * k; ctx.fillStyle = '#58c8ff'; for (let gx = -40; gx <= p.w + 40; gx += 40) ctx.fillRect(gx, -p.h * k - 20, 1.5, p.h * k + 20); for (let gy = 0; gy < p.h * k + 20; gy += 40) ctx.fillRect(-40, -gy, p.w + 80, 1.5);
    ctx.globalAlpha = flick;
    if (k < 1) { miaPlanDraw(ctx, p.kind, k); const sy = -p.h * k; glow(ctx, p.w / 2, sy, 60, '#bff6ff', 0.6); ctx.fillStyle = 'rgba(190,246,255,.8)'; ctx.fillRect(-46, sy, p.w + 92, 2.5); }
    else { ctx.drawImage(miaPicture('plan' + p.kind, p.w + 160, p.h + 120, Math.min(1.25, scene.scale), g => { g.translate(80, p.h + 90); g.fillStyle = lin(g, 0, -p.h, 0, 0, 'rgba(70,170,255,.05)', 'rgba(70,190,255,.20)'); g.fillRect(-30, -p.h - 10, p.w + 60, p.h + 10); miaPlanDraw(g, p.kind, 1); }), -80, -p.h - 90, p.w + 160, p.h + 120); const sy = -((t * 1.6 + p.x) % (p.h + 60)); ctx.fillStyle = 'rgba(190,246,255,.35)'; ctx.fillRect(-30, sy, p.w + 60, 3); }
    if (k > 0.55) { // a label, so nobody mistakes it for the real thing
      ctx.globalAlpha = Math.min(1, (k - 0.55) * 4) * flick; const ly = p.kind === 2 ? -112 : -p.h - (p.kind === 1 ? 72 : 44), lx = p.kind === 2 ? 725 : p.w / 2; ctx.fillStyle = 'rgba(8,40,96,.86)'; roundPath(ctx, lx - 92, ly - 30, 184, 42, 8); ctx.fill(); ctx.strokeStyle = '#aef6ff'; ctx.lineWidth = 2.5; ctx.stroke(); label('PLANNED', lx, ly + 1, 30, '#d8fbff', { font: FD });
      }
    ctx.restore(); ctx.globalAlpha = 1;
  }
}

// --- Things standing in the world -------------------------------------------------------
function miaParasol(g, x, y, h, a, c1, c2) {
  if (!inView(g, x - 90, 180)) return;
  g.save(); g.translate(x, y); g.rotate(a); line(g, '#fff6e2', 5, 0, 4, 0, -h); const R = 74;
  for (let i = 0; i < 6; i++) { const p = -R + i * R / 3, q = p + R / 3; g.fillStyle = i % 2 ? c1 : c2; g.beginPath(); g.moveTo(0, -h - 34); g.quadraticCurveTo(p * 0.82, -h - 26, p, -h + 12); g.quadraticCurveTo((p + q) / 2, -h + 4, q, -h + 12); g.quadraticCurveTo(q * 0.82, -h - 26, 0, -h - 34); g.fill(); }
  disc(g, '#ffffff', 0, -h - 36, 5); g.restore();
}
function miaHoarding(g, x, y, w, h) { // PROPOSED HOME OF CMU MIAMI
  if (!inView(g, x - 20, w + 40)) return;
  g.save(); g.shadowColor = 'rgba(8,4,40,.6)'; g.shadowBlur = 20; box(g, '#13204f', x, y - h, w, h, 4); g.restore();
  for (let i = 0; i < w / 100; i++) box(g, lin(g, x + i * 100, 0, x + i * 100 + 100, 0, '#1d3f8f', '#234ca8', '#1a3780'), x + i * 100 + 1, y - h + 2, Math.min(98, w - i * 100 - 2), h - 4, 2);
  g.globalAlpha = 0.28; for (let i = 0; i < w / 25; i++) box(g, '#8fe6ff', x + i * 25, y - h + 26, 1, h - 60); for (let i = 1; i < (h - 60) / 25; i++) box(g, '#8fe6ff', x, y - h + 26 + i * 25, w, 1); g.globalAlpha = 1;
  g.save(); g.beginPath(); g.rect(x, y - h, w, 24); g.clip(); g.fillStyle = tartanFill(g); g.fillRect(x, y - h, w, 24); box(g, 'rgba(14,10,50,.55)', x, y - h, w, 24); g.restore(); box(g, '#2c4a96', x, y - h + 24, w, 3);
  g.save(); g.beginPath(); g.rect(x, y - 26, w, 26); g.clip(); box(g, '#ffc62e', x, y - 26, w, 26); for (let i = -1; i < w / 34; i++) poly(g, '#1a1436', x + i * 34, y, x + i * 34 + 17, y, x + i * 34 + 37, y - 26, x + i * 34 + 20, y - 26); g.restore();
  miaText(g, 'PROPOSED HOME OF', x + w / 2, y - h + 62, 31, '#bfeeff', { max: w - 40 }); miaText(g, 'CMU MIAMI', x + w / 2, y - h + 126, 70, '#ffffff', { line: 10, ink: '#0c1c50', max: w - 60 });
  g.setLineDash([9, 8]); g.strokeStyle = '#8fe6ff'; g.lineWidth = 2.5; roundPath(g, x + w / 2 - 176, y - h + 140, 352, 34, 8); g.stroke(); g.setLineDash([]); miaText(g, 'PLANNED CAMPUS, WYNWOOD', x + w / 2, y - h + 165, 23, '#ffe27a', { body: true, max: 330 }); miaText(g, 'Still on the drawing board', x + w / 2, y - h + 204, 24, '#d8fbff', { body: true, max: w - 60 });
  for (const m of [0.16, 0.5, 0.84]) { const lx = x + w * m; g.strokeStyle = '#8a7ac8'; g.lineWidth = 4; g.beginPath(); g.moveTo(lx - 20, y - h); g.quadraticCurveTo(lx - 20, y - h - 30, lx, y - h - 26); g.stroke(); poly(g, '#c9bcf0', lx - 12, y - h - 30, lx + 14, y - h - 26, lx + 10, y - h - 14, lx - 14, y - h - 18); glow(g, lx, y - h + 4, 120, '#fff0b8', 0.35); }
}
function miaDecor(g) { // painted once, behind the terrain
  const y = GROUND_Y, day = { trunk: '#8a5a6a', leaf: '#2a8a78', light: '#d8f28c' };
  for (const [c, h, l, s] of [[1.3, 420, 40, 1.25], [17.4, 350, -34, 1.1], [29.6, 300, 30, 1], [38.6, 440, -40, 1.25], [51.2, 380, 26, 1.15]]) if (inView(g, c * T - 180, 360)) palmTree(g, c * T, y + 6, h, { lean: l, seed: Math.round(c * 9), size: s, ...day });
  miaParasol(g, 5.1 * T, y, 120, -0.12, '#ff6f91', '#fff6e2'); miaParasol(g, 22.4 * T, y, 116, 0.1, '#2fc4c0', '#fff6e2'); miaParasol(g, 49.3 * T, y, 122, -0.08, '#ffb03f', '#fff6e2');
  if (inView(g, 6 * T, 60)) for (const [x, c, d] of [[6.0, '#38b6d8', '#ffffff'], [6.4, '#ffd23f', '#ff6f91']]) { g.save(); g.translate(x * T, y); g.rotate(0.07); g.fillStyle = lin(g, -14, 0, 14, 0, c, miaMix(c, '#ffffff', 0.4), c); g.beginPath(); g.moveTo(-7, 0); g.quadraticCurveTo(-19, -70, 0, -128); g.quadraticCurveTo(19, -70, 7, 0); g.fill(); box(g, d, -2, -120, 4, 118); g.restore(); }
  if (inView(g, 65 * T, 8 * T)) { // the painters' gantry over the big tin
    const pipe = (a, b, c, d) => { line(g, '#8a4a2f', 10, a, b, c, d); line(g, '#ffb43f', 6, a, b, c, d); line(g, '#ffe6a0', 2, a - 1, b - 1, c - 1, d - 1); }; for (const c of [69.4, 71.6]) pipe(c * T, 400, c * T, 208); pipe(65.6 * T, 230, 72.2 * T, 230); pipe(65.6 * T, 206, 72.2 * T, 206); for (let i = 0; i < 7; i++) pipe((65.6 + i * 0.94) * T, i % 2 ? 230 : 206, (66.54 + i * 0.94) * T, i % 2 ? 206 : 230); pipe(69.4 * T, 300, 68 * T, 232); pipe(69.4 * T, 392, 71.6 * T, 300);
  }
  miaTowerCrane(g, 109.9 * T, y, 716, -1, 420); // the crane that lifts the first girder
  miaTowerCrane(g, 124.6 * T, y, 716, -1, 500);
  miaHoarding(g, 110.4 * T, y, 566, 290);
  // site fence, then the party somebody has started beside it
  for (const [a, b] of [[130.2, 140.6]]) if (inView(g, a * T, (b - a) * T)) for (let c = a; c < b - 1; c += 2) { const x = c * T; g.save(); g.beginPath(); g.rect(x + 4, y - 96, 120, 92); g.clip(); g.globalAlpha = 0.5; for (let i = -8; i < 12; i++) { line(g, '#8f86d0', 1.3, x + i * 12, y, x + i * 12 + 96, y - 96); line(g, '#8f86d0', 1.3, x + i * 12, y - 96, x + i * 12 + 96, y); } g.restore(); g.strokeStyle = '#a59ae0'; g.lineWidth = 4; roundPath(g, x + 3, y - 98, 122, 96, 6); g.stroke(); box(g, '#5a4f90', x - 8, y - 9, 22, 9, 3); }
  for (const [c, a, c1] of [[147.4, -0.1, '#ff4fa3'], [158.6, 0.08, '#2ff0e0']]) miaParasol(g, c * T, y, 118, a, miaMix(c1, '#2a1458', 0.25), '#b9a8e0');
  for (const [c, h, l] of [[145.0, 400, 34], [163.8, 430, -36]]) if (inView(g, c * T - 180, 360)) palmTree(g, c * T, y + 6, h, { lean: l, seed: c, size: 1.2, trunk: '#3a2468', leaf: '#241a5e', light: '#ff6fb8' });
  if (inView(g, 152 * T, 130)) { const x = 152.2 * T; for (const [d, s] of [[0, 1], [74, 0.86]]) { box(g, '#2b1f5c', x + d, y - 118 * s, 66 * s, 118 * s, 7); g.strokeStyle = '#7f6ad0'; g.lineWidth = 2.5; roundPath(g, x + d + 2, y - 118 * s + 2, 66 * s - 4, 118 * s - 4, 6); g.stroke(); disc(g, '#130d38', x + d + 33 * s, y - 40 * s, 25 * s); disc(g, '#6a58c0', x + d + 33 * s, y - 40 * s, 10 * s); disc(g, '#130d38', x + d + 33 * s, y - 90 * s, 14 * s); disc(g, '#ff4fa3', x + d + 33 * s, y - 90 * s, 5 * s); } }
}
function miaStringLights(g, t) { // origin at the left-hand pole, on the ground
  const span = 17 * T / 4, r = i => (i * 37 % 11) / 11;
  for (let k = 0; k < 4; k++) { const x0 = -8.5 * T + k * span, x1 = x0 + span; g.strokeStyle = '#4a3f8c'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x0, -470); g.quadraticCurveTo((x0 + x1) / 2, -380, x1, -470); g.stroke();
    for (let i = 1; i < 8; i++) { const q = i / 8, u = 1 - q, x = u * u * x0 + 2 * u * q * (x0 + x1) / 2 + q * q * x1, y = -470 * (u * u + q * q) - 760 * u * q, c = MIA_NEON[(i + k * 3) % 6], on = 0.6 + 0.4 * Math.sin(t * 0.06 + i * 2 + k); glow(g, x, y + 9, 30, c, 0.75 * on); disc(g, miaMix(c, '#ffffff', 0.35 * on), x, y + 9, 6, 8); } }
  for (let k = 0; k <= 4; k++) { const x = -8.5 * T + k * span; box(g, '#4a3f8c', x - 4, -474, 8, 474, 3); disc(g, '#8f7fe0', x, -476, 7); }
}
function miaBirds(x0, t) { // flamingos on the sandbar, minding their own business
  for (let i = 0; i < 7; i++) {
    const x = [930, 968, 1004, 1690, 1726, 60, 98][i] + x0; if (x < -60 || x > W + 60) continue;
    const s = [0.78, 0.66, 0.82, 0.74, 0.86, 0.8, 0.68][i], dip = Math.max(0, Math.sin(t * 0.011 + i * 2.1) - 0.55) * 2.2, y = 838;
    ctx.save(); ctx.translate(x, y); ctx.scale(i % 2 ? -s : s, s); ctx.lineCap = 'round'; const c = '#f58ab0', d = '#d9628f';
    line(ctx, d, 3.4, -2, -40, -4, 0); line(ctx, d, 3.4, 5, -40, 12, -22, 2, -16);
    ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(0, -48, 21, 12, -0.18, 0, TAU); ctx.fill(); ctx.fillStyle = d; ctx.beginPath(); ctx.moveTo(-26, -42); ctx.quadraticCurveTo(-6, -58, 8, -46); ctx.quadraticCurveTo(-8, -38, -26, -42); ctx.fill();
    ctx.strokeStyle = c; ctx.lineWidth = 6.5; ctx.beginPath(); ctx.moveTo(16, -52); if (dip < 0.9) ctx.bezierCurveTo(36, -62, 10, -84, 24, -98 + dip * 30); else ctx.bezierCurveTo(40, -60, 36, -34, 34, -16); ctx.stroke();
    const hx = dip < 0.9 ? 26 : 34, hy = dip < 0.9 ? -99 + dip * 30 : -14; disc(ctx, c, hx, hy, 6, 5); poly(ctx, '#fff0dc', hx + 4, hy - 4, hx + 15, hy + 1, hx + 12, hy + 9, hx + 3, hy + 3); poly(ctx, '#2a1a3c', hx + 14, hy + 1, hx + 12, hy + 9, hx + 8, hy + 5); disc(ctx, '#2a1a3c', hx + 1, hy - 1, 1.4); ctx.restore();
  }
}
function miaPlane(x0, t) { // the banner plane, a Miami Beach tradition
  const cam = -x0 / 0.05; if (cam > 3600) return;
  const x = ((1900 - t * 1.5 + x0) % 3000 + 3000) % 3000 - 900, y = 168 + Math.sin(t * 0.016) * 8, w = 520;
  if (x > W + 60 || x + w + 220 < 0) return;
  const a = 1 - miaStep(2700, 3600, cam); ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y);
  poly(ctx, '#e8455a', 0, 0, 14, -13, 78, -11, 104, -4, 104, 7, 60, 14, 14, 13); poly(ctx, '#ffffff', 80, -9, 108, -32, 114, -32, 104, 2); box(ctx, '#ffffff', 26, -27, 44, 7, 3); line(ctx, '#7a2a4a', 2.4, 34, -20, 34, -8); line(ctx, '#7a2a4a', 2.4, 62, -20, 62, -8); box(ctx, '#bfeaf4', 24, -11, 20, 9, 3); disc(ctx, '#3a2050', 34, 18, 6); ctx.globalAlpha = a * 0.5; disc(ctx, '#ffffff', -3, 0, 3, 24 * Math.abs(Math.sin(t * 0.7)) + 3); ctx.globalAlpha = a;
  line(ctx, '#7a4a6a', 1.6, 106, 2, 168, 2); const n = 26, wave = q => Math.sin(q * 6 - t * 0.09) * 6 * (0.3 + q);
  ctx.fillStyle = '#fffaf0'; ctx.beginPath(); for (let i = 0; i <= n; i++) ctx.lineTo(168 + i / n * w, -20 + wave(i / n)); for (let i = n; i >= 0; i--) ctx.lineTo(168 + i / n * w, 24 + wave(i / n)); ctx.fill();
  ctx.font = '33px ' + FD; ctx.fillStyle = '#c41230'; ctx.textAlign = 'left'; let px = 186; for (const ch of 'STUDY NOW, SWIM LATER') { ctx.fillText(ch, px, 14 + wave((px - 168) / w)); px += ctx.measureText(ch).width + 1.4; }
  ctx.restore();
}
// --- Ground, ledges and machinery ---------------------------------------------------------
function miaSides(g, x0, x1, y, h, c) { for (const [a, b] of [[x0, x0 + 30], [x1, x1 - 30]]) { g.fillStyle = lin(g, a, 0, b, 0, alphaHex(c, 0.55), alphaHex(c, 0)); g.fillRect(Math.min(a, b), y, 30, h); } }
function miaTerrace(g, x0, x1, y) { // the hotel's raised pool deck
  const w = x1 - x0, h = GROUND_Y - y; box(g, lin(g, x0, 0, x1, 0, '#ff9db8', '#ffd9e0', '#ffb6c6', '#e0789a'), x0, y, w, h + 4, 8); for (let i = 0; i < 3; i++) box(g, '#ffffff', x0, y + 60 + i * 13, w, 5);
  for (let x = x0 + 32; x < x1; x += 64) { disc(g, '#ffffff', x, y + 142, 25); disc(g, lin(g, 0, y + 120, 0, y + 164, '#4fb8d8', '#c9f4f0'), x, y + 142, 18.5); line(g, '#ffffff', 4, x - 18, y + 142, x + 18, y + 142); line(g, '#ffffff', 4, x, y + 124, x, y + 160); }
  for (let x = x0 + 8; x < x1; x += 22) box(g, lin(g, x, 0, x + 13, 0, '#ffffff', '#f3a9ba'), x, y + 196, 11, h - 196, 5); box(g, '#ffffff', x0 - 3, y + 186, w + 6, 12, 5); g.fillStyle = lin(g, 0, y + h - 70, 0, y + h, 'rgba(160,40,110,0)', 'rgba(160,40,110,.4)'); g.fillRect(x0, y + h - 70, w, 70);
  box(g, '#1f9fa8', x0, y + 14, w, 28); for (let x = x0; x < x1; x += 32) for (const [q, c] of [[16, '#fff6e2'], [11.5, '#ff7f9c'], [6.5, '#ffd98a']]) { g.save(); g.beginPath(); g.rect(x0, y + 14, w, 28); g.clip(); g.fillStyle = c; g.beginPath(); g.arc(x + 16, y + 42, q * 1.32, Math.PI, 0); g.fill(); g.restore(); }
  box(g, lin(g, 0, y, 0, y + 16, '#ffffff', '#ffe3bd'), x0 - 5, y, w + 10, 15, 6);
}
function miaPromenade(g, x0, x1, y, r, h) { // sand, a shell-patterned kerb, coral rock beneath
  if (y < GROUND_Y) { miaPromenade(g, x0 - 14, x1 + 14, GROUND_Y, r, H - GROUND_Y + 40); miaTerrace(g, x0, x1, y); return; }
  g.save(); roundPath(g, x0, y, x1 - x0, h, 12); g.clip();
  box(g, lin(g, 0, y, 0, y + h - 40, '#ffd9a8', '#f59a86', '#a84a80'), x0, y, x1 - x0, h);
  for (let j = 0; j < 5; j++) { g.globalAlpha = 0.16; g.fillStyle = j % 2 ? '#fff2cf' : '#8a2f70'; g.beginPath(); g.moveTo(x0, y + h); for (let x = x0; x <= x1; x += 16) g.lineTo(x, y + 52 + j * 18 + Math.sin(x * 0.018 + j * 1.7) * 7); g.lineTo(x1, y + h); g.fill(); } g.globalAlpha = 1;
  for (let x = x0 + 30; x < x1 - 20; x += 60 + r() * 90) { const yy = y + 66 + r() * 40, k = r(); g.globalAlpha = 0.6; if (k < 0.4) { g.fillStyle = '#fff0d8'; g.beginPath(); g.arc(x, yy, 10, Math.PI, 0); g.lineTo(x, yy + 8); g.fill(); for (let i = -2; i <= 2; i++) line(g, '#d9788a', 1.3, x, yy + 7, x + i * 4, yy - 7 + Math.abs(i)); } else if (k < 0.7) star(g, x, yy, 11, '#ffc98f'); else { disc(g, '#ffe6c4', x, yy, 13, 7, 0.4); disc(g, '#d9788a', x, yy, 8, 3.6, 0.4); } } g.globalAlpha = 1;
  box(g, '#1f9fa8', x0, y + 14, x1 - x0, 28); // scallops, the Deco signature
  for (let x = Math.floor(x0 / 32) * 32; x < x1 + 32; x += 32) for (const [q, c] of [[16, '#fff6e2'], [11.5, '#ff7f9c'], [6.5, '#ffd98a']]) { g.fillStyle = c; g.beginPath(); g.arc(x + 16, y + 42, q * 1.32, Math.PI, 0); g.fill(); }
  box(g, 'rgba(120,30,90,.35)', x0, y + 41, x1 - x0, 5);
  box(g, lin(g, 0, y, 0, y + 15, '#fffaf0', '#ffe3bd'), x0, y, x1 - x0, 14); box(g, 'rgba(150,60,90,.35)', x0, y + 12.5, x1 - x0, 2.5);
  miaSides(g, x0, x1, y + 12, h, '#7a2468'); g.restore();
  for (let x = x0 + 24; x < x1 - 90; x += 130 + r() * 210) { g.fillStyle = lin(g, 0, y - 9, 0, y + 6, '#fff0cc', '#ffd79f'); g.beginPath(); g.moveTo(x - 6, y + 3); g.quadraticCurveTo(x + 34, y - 11, x + 92, y + 3); g.fill(); for (let i = 0; i < 7; i++) { g.strokeStyle = i % 2 ? '#3a9a78' : '#7fc06a'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x + 40 + i, y - 3); g.quadraticCurveTo(x + 34 + i * 3, y - 15, x + 20 + i * 8, y - 17 - (i % 3) * 6); g.stroke(); } }
}
function miaPaintCan(g, x0, x1, y, r) { // a paint tin the size of a bus stop; its lid is a step
  const w = x1 - x0, h = GROUND_Y - y, cx = (x0 + x1) / 2, c = x0 < 66 * T ? ['#ff6fae', '#ff3f8f', '#b01f70'] : ['#5ff5e6', '#17c9c9', '#0e7f9c'], tin = lin(g, x0, 0, x1, 0, '#6f74a8', '#eef1ff', '#aab0d8', '#5a5f96');
  disc(g, 'rgba(20,8,60,.4)', cx, GROUND_Y + 3, w * 0.56, 6); box(g, tin, x0 + 3, y + 10, w - 6, h - 6, 6);
  box(g, lin(g, x0, 0, x1, 0, '#4a2f96', '#7a55d8', '#3a2378'), x0 + 3, y + 40, w - 6, h - 58); box(g, 'rgba(255,255,255,.28)', x0 + 14, y + 40, 9, h - 58);
  const k = w > 150 ? 1.7 : 1, my = y + 44 + (h - 58) / 2; disc(g, c[1], cx, my, 34 * k, 27 * k); disc(g, '#fff6e2', cx, my, 27 * k, 21 * k); paw(g, cx, my, 0.92 * k, '#4a2f96'); if (k > 1) { miaText(g, 'WET PAINT', cx, my + 76, 30, '#ffffff', { line: 7 }); miaText(g, '50 GALLONS OF FUN', cx, my + 100, 15, '#ffe27a', { body: true }); }
  box(g, 'rgba(20,8,60,.35)', x0 + 3, GROUND_Y - 20, w - 6, 5); g.strokeStyle = '#d3d8f2'; g.lineWidth = 4; g.beginPath(); g.moveTo(x0 + 8, y + 26); g.quadraticCurveTo(cx, y + 74, x1 - 8, y + 26); g.globalAlpha = 0.6; g.stroke(); g.globalAlpha = 1;
  // paint brimming over
  g.fillStyle = lin(g, x0, 0, x1, 0, c[2], c[1], c[0], c[1]); g.beginPath(); g.moveTo(x0, y + 12); g.lineTo(x0, y + 26);
  for (let x = x0; x < x1 - 2; x += 16) { const d = 14 + r() * 38; g.lineTo(x + 2, y + 20); g.lineTo(x + 2, y + 20 + d); g.arc(x + 7, y + 20 + d, 5, Math.PI, 0, true); g.lineTo(x + 12, y + 22); g.lineTo(x + 16, y + 20); } g.lineTo(x1, y + 12); g.fill();
  box(g, lin(g, 0, y, 0, y + 20, '#ffffff', '#c9cff0', '#7f86b8'), x0 - 3, y, w + 6, 18, 8); box(g, c[1], x0 + 4, y + 2, w - 8, 6, 3); box(g, 'rgba(255,255,255,.7)', x0 + 12, y + 3, w * 0.4, 2.4, 1);
}
function miaStreet(g, x0, x1, y, r, h) {
  if (y < GROUND_Y) { miaStreet(g, x0 - 14, x1 + 14, GROUND_Y, r, H - GROUND_Y + 40); miaPaintCan(g, x0, x1, y, r); return; }
  g.save(); roundPath(g, x0, y, x1 - x0, h, 9); g.clip();
  box(g, lin(g, 0, y, 0, y + h - 40, '#7a5a9c', '#4d3680', '#2a1c58'), x0, y, x1 - x0, h);
  for (let j = 0; j < 6; j++) for (let x = x0 - (j % 2) * 30; x < x1; x += 60) { g.globalAlpha = 0.18; box(g, r() > 0.5 ? '#b58ad0' : '#1f1248', x + 2, y + 46 + j * 18, 56, 14, 2); } g.globalAlpha = 1;
  box(g, '#2a1c58', x0, y + 14, x1 - x0, 28); // painted-crossing geometry along the kerb
  for (let x = Math.floor(x0 / 64) * 64, i = Math.floor(x0 / 64); x < x1; x += 64, i++) { const c = MIA_NEON[((i % 6) + 6) % 6], d = MIA_NEON[(((i * 2 + 3) % 6) + 6) % 6]; box(g, miaMix(c, '#4a2a86', 0.18), x, y + 15, 64, 26); poly(g, miaMix(d, '#4a2a86', 0.1), x, y + 41, x + 32, y + 15, x + 64, y + 41); poly(g, '#fff6e2', x + 20, y + 41, x + 32, y + 31, x + 44, y + 41); }
  box(g, 'rgba(20,8,60,.45)', x0, y + 40, x1 - x0, 5);
  box(g, lin(g, 0, y, 0, y + 15, '#f6f0ff', '#c9bce4'), x0, y, x1 - x0, 14); for (let x = Math.ceil(x0 / 128) * 128; x < x1; x += 128) box(g, 'rgba(70,40,120,.35)', x - 1.5, y, 3, 13); box(g, 'rgba(40,16,90,.45)', x0, y + 12.5, x1 - x0, 2.5);
  for (let x = x0 + 20; x < x1 - 20; x += 46 + r() * 90) { const c = MIA_NEON[Math.floor(r() * 6)], n = 1 + Math.floor(r() * 3); disc(g, c, x + 8, y + 5, 15 + r() * 16, 4.5); for (let k = 0; k < n; k++) { const l = 22 + r() * 58; box(g, c, x + k * 11, y + 4, 6, l, 3); disc(g, c, x + 3 + k * 11, y + l + 2, 4.2); } }
  miaSides(g, x0, x1, y + 12, h, '#160a3c'); g.restore();
}
function miaContainers(g, x0, x1, y) { // two shipping containers, stacked: the site's answer to a staircase
  const w = x1 - x0, n = Math.round((GROUND_Y - y) / 192), h = (GROUND_Y - y) / n;
  for (let j = n - 1; j >= 0; j--) {
    const yy = y + j * h, [c, d, name, sub] = j % 2 ? ['#e08a3f', '#a34a4a', '9,000 MARKERS', 'ALL OF THEM ORANGE'] : ['#2fb5b8', '#23689a', 'HANDLE WITH PAWS', 'THIS WAY UP'];
    box(g, d, x0, yy, w, h, 4); box(g, lin(g, x0, 0, x1, 0, d, c, c, d), x0 + 4, yy + 4, w - 8, h - 8, 3);
    for (let x = x0 + 14; x < x1 - 14; x += 16) { box(g, 'rgba(255,255,255,.16)', x, yy + 16, 5, h - 32); box(g, 'rgba(20,8,70,.22)', x + 7, yy + 16, 6, h - 32); }
    for (const [x, q] of [[x0, 1], [x1 - 18, 1]]) for (const z of [yy + 2, yy + h - 16]) { box(g, '#3a2f78', x + 1, z, 16, 14, 2); box(g, '#8f86d0', x + 5, z + 4, 8, 6, 2); }
    box(g, 'rgba(255,255,255,.35)', x0 + 6, yy + 4, w - 12, 3); box(g, 'rgba(20,8,70,.35)', x0 + 2, yy + h - 7, w - 4, 7);
    const my = yy + h * 0.5; miaText(g, name, x0 + w / 2, my + 6, 27, '#ffffff', { line: 7, ink: miaMix(d, '#140830', 0.45), max: w - 44 }); miaText(g, sub, x0 + w / 2, my + 32, 17, '#fff0c0', { body: true, max: w - 60 });
    if (!(j % 2)) for (const m of [-1, 1]) { const ax = x0 + w / 2 + m * 78, ay = my + 26; poly(g, '#fff0c0', ax - 9, ay - 2, ax, ay - 14, ax + 9, ay - 2, ax + 3.5, ay - 2, ax + 3.5, ay + 9, ax - 3.5, ay + 9, ax - 3.5, ay - 2); }
  }
  box(g, lin(g, 0, y, 0, y + 16, '#ffffff', '#b9d2ee'), x0 - 3, y, w + 6, 13, 4);
}
function miaSite(g, x0, x1, y, r, h) { // steel road plates over a very tidy excavation
  if (y < GROUND_Y) { miaSite(g, x0 - 14, x1 + 14, GROUND_Y, r, H - GROUND_Y + 40); miaContainers(g, x0, x1, y); return; }
  g.save(); roundPath(g, x0, y, x1 - x0, h, 6); g.clip();
  box(g, lin(g, 0, y, 0, y + h - 40, '#3d3480', '#2a2264', '#140f3c'), x0, y, x1 - x0, h);
  g.globalAlpha = 0.24; for (let x = Math.ceil(x0 / 32) * 32; x < x1; x += 32) box(g, '#5fd8ff', x, y + 46, 1.4, h); for (let yy = y + 64; yy < y + h; yy += 32) box(g, '#5fd8ff', x0, yy, x1 - x0, 1.4); g.globalAlpha = 1; // blueprint grid
  for (let x = x0 + 40; x < x1 - 60; x += 110 + r() * 150) { const yy = y + 66 + r() * 34; if (r() < 0.55) { box(g, '#6a5ac0', x, yy, 74, 15, 7); box(g, '#9a8ae8', x + 4, yy + 3, 66, 4, 2); disc(g, '#1a1448', x + 70, yy + 7.5, 4, 7); } else { poly(g, '#4d4296', x, yy + 14, x + 8, yy, x + 30, yy - 3, x + 40, yy + 13, x + 22, yy + 21); poly(g, '#6d60c0', x + 8, yy, x + 30, yy - 3, x + 26, yy + 7, x + 12, yy + 8); } }
  box(g, '#ffc62e', x0, y + 14, x1 - x0, 24); for (let x = Math.floor(x0 / 48) * 48; x < x1; x += 48) poly(g, '#1c1440', x, y + 38, x + 24, y + 38, x + 48, y + 14, x + 24, y + 14); box(g, lin(g, 0, y + 14, 0, y + 38, 'rgba(255,255,255,.25)', 'rgba(60,20,80,.35)'), x0, y + 14, x1 - x0, 24);
  box(g, 'rgba(10,6,40,.5)', x0, y + 37, x1 - x0, 5);
  box(g, lin(g, 0, y, 0, y + 15, '#d9d4ff', '#8f86cc'), x0, y, x1 - x0, 14); for (let x = Math.ceil(x0 / 64) * 64; x < x1; x += 64) { box(g, 'rgba(30,20,90,.5)', x - 1, y, 2, 13); for (const d of [-9, 9]) { disc(g, '#4d4496', x + d, y + 7, 2.8); disc(g, '#ffffff', x + d - 0.7, y + 6.3, 1.2); } } box(g, 'rgba(16,10,60,.5)', x0, y + 12.5, x1 - x0, 2.5);
  miaSides(g, x0, x1, y + 12, h, '#0c0830'); g.restore();
}
function miaPlatform(g, x0, x1, y, r) {
  const w = x1 - x0, act = miaAct(x0);
  if (x0 === MIA_TUNNEL[0]) { // the studio roof: parapet with a painted cornice
    box(g, lin(g, 0, y, 0, y + 64, '#7a55b8', '#4a2f86'), x0, y, w, 64); for (let x = x0; x < x1; x += 32) { const c = MIA_NEON[(x / 32) % 6]; poly(g, c, x, y + 54, x + 16, y + 24, x + 32, y + 54); poly(g, '#fff6e2', x + 9, y + 54, x + 16, y + 41, x + 23, y + 54); } box(g, '#2a1a5c', x0, y + 54, w, 10); box(g, 'rgba(255,255,255,.4)', x0, y + 22, w, 2);
    box(g, lin(g, 0, y, 0, y + 17, '#ffffff', '#cbb9ea'), x0 - 5, y, w + 10, 17, 4); box(g, 'rgba(40,16,90,.4)', x0, y + 16, w, 4); return;
  }
  if (act === 0 && y > 9 * T) { // lifeguard tower: stilts, deck and a cheerful hut
    const [a, b, c] = x0 < 20 * T ? ['#ff7f9c', '#ffd23f', '#2fc4c0'] : ['#2fc4c0', '#ff8a5c', '#ffe27a'];
    for (const x of [x0 + 18, x0 + w / 2, x1 - 18]) box(g, lin(g, x - 5, 0, x + 5, 0, '#fff6e2', '#c98a8a'), x - 5, y + 40, 10, GROUND_Y - y - 34); line(g, '#e0a8a0', 5, x0 + 18, GROUND_Y - 8, x0 + w / 2, y + 66); line(g, '#e0a8a0', 5, x1 - 18, GROUND_Y - 8, x0 + w / 2, y + 66);
    const hx = x0 + 40, hw = w - 80, hy = y - 92; g.globalAlpha = 0.96; box(g, lin(g, hx, 0, hx + hw, 0, miaMix(a, '#ffffff', 0.35), a), hx, hy, hw, 94); for (let i = 0; i < hw / 16; i++) box(g, 'rgba(255,255,255,.35)', hx + i * 16, hy, 6, 94);
    box(g, '#ffffff', hx + hw / 2 - 28, hy + 22, 56, 42, 5); box(g, lin(g, 0, hy + 26, 0, hy + 60, '#5ab8d8', '#c9f2f0'), hx + hw / 2 - 24, hy + 26, 48, 34, 3); poly(g, b, hx - 26, hy + 2, hx + 10, hy - 32, hx + hw - 10, hy - 32, hx + hw + 26, hy + 2); box(g, '#ffffff', hx - 26, hy - 2, hw + 52, 6, 3); g.globalAlpha = 1;
    line(g, '#fff6e2', 4, x1 - 30, hy - 26, x1 - 30, hy - 84); poly(g, '#ff4f6a', x1 - 30, hy - 84, x1 + 6, hy - 74, x1 - 30, hy - 62);
    box(g, lin(g, 0, y + 14, 0, y + 64, c, miaMix(c, '#7a2468', 0.35)), x0, y + 12, w, 52, 6); for (let x = x0 + 8; x < x1 - 8; x += 24) box(g, 'rgba(255,255,255,.35)', x, y + 20, 11, 36, 3); g.strokeStyle = '#ffffff'; g.lineWidth = 7; g.beginPath(); g.arc(x0 + w / 2, y + 38, 15, 0, TAU); g.stroke(); g.strokeStyle = '#ff4f6a'; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(x0 + w / 2, y + 38, 15, i * Math.PI / 2, i * Math.PI / 2 + 0.7); g.stroke(); }
    box(g, lin(g, 0, y, 0, y + 16, '#fffaf0', '#ffdca8'), x0 - 6, y, w + 12, 16, 6); return;
  }
  if (act === 0) { // Deco balcony: three stripes, rounded ends, neon underneath
    const neon = x0 < 20 * T ? '#2ff0e0' : '#ff4fa3'; glow(g, x0 + w / 2, y + 66, w * 0.7, neon, 0.2);
    box(g, lin(g, 0, y, 0, y + 64, '#fff6e8', '#ffc2c8', '#e0789a'), x0, y, w, 60, 26); for (let i = 0; i < 3; i++) box(g, ['#2fc4c0', '#ffffff', '#ff8a5c'][i], x0 + 14, y + 21 + i * 9, w - 28, 4.5, 2);
    miaNeon(g, neon, 4, q => { q.moveTo(x0 + 20, y + 57); q.lineTo(x1 - 20, y + 57); }); box(g, lin(g, 0, y, 0, y + 15, '#ffffff', '#ffe6c9'), x0 - 3, y, w + 6, 14, 7); return;
  }
  if (act === 1) { // scaffold deck: planks on pipes, much painted-upon
    const pipe = (x, yy, ww, hh) => box(g, ww > hh ? lin(g, 0, yy, 0, yy + hh, '#fff2c0', '#ffb43f', '#a8602a') : lin(g, x, 0, x + ww, 0, '#ffe08a', '#ffb43f', '#a8602a'), x, yy, ww, hh, 4);
    box(g, 'rgba(36,16,80,.62)', x0 + 8, y + 14, w - 16, 42); g.save(); g.beginPath(); g.rect(x0 + 8, y + 14, w - 16, 42); g.clip(); for (let x = x0; x < x1; x += 64) { line(g, '#c9762f', 5, x + 8, y + 56, x + 56, y + 14); line(g, '#ffc45c', 5, x + 8, y + 14, x + 56, y + 56); } g.restore();
    for (let x = x0; x <= x1; x += w / Math.max(1, Math.round(w / 96))) pipe(Math.min(Math.max(x - 5, x0 + 2), x1 - 12), y + 10, 10, 58); pipe(x0 - 6, y + 50, w + 12, 11);
    for (let x = x0; x < x1; x += 64) box(g, lin(g, 0, y, 0, y + 17, '#ffe2b0', '#c98a5a'), x + 1, y, 62, 16, 3); box(g, 'rgba(90,40,60,.45)', x0, y + 14, w, 3);
    for (let x = x0 + 14; x < x1 - 20; x += 30 + r() * 40) { const c = MIA_NEON[Math.floor(r() * 6)], l = 14 + r() * 40; disc(g, c, x + 5, y + 5, 12, 4); box(g, c, x, y + 4, 7, l, 3); disc(g, c, x + 3.5, y + l + 3, 5); } return;
  }
  miaGirder(g, x0, y, w, 62);
}
function miaGirder(g, x, y, w, h) { // steel beam, primer red
  box(g, lin(g, 0, y + 10, 0, y + h - 10, '#a82f4a', '#7a1f4a'), x + 3, y + 10, w - 6, h - 20); for (let i = 0; i < Math.round(w / 32); i++) if (h > 40) disc(g, 'rgba(20,8,50,.55)', x + 16 + i * 32, y + h / 2, 8.5);
  for (const [yy, q] of [[y, 15], [y + h - 12, 12]]) box(g, lin(g, 0, yy, 0, yy + q, '#ff9a86', '#e0455a', '#a02648'), x, yy, w, q, 3); box(g, 'rgba(255,240,220,.7)', x + 4, y + 1.5, w - 8, 3, 1.5);
  for (let i = 0; i < Math.round(w / 32); i++) { disc(g, '#7a1f40', x + 16 + i * 32, y + 9, 3); disc(g, '#ffd6c0', x + 15.4 + i * 32, y + 8.4, 1.5); }
  poly(g, '#ffc62e', x + 3, y + 15, x + 19, y + 15, x + 9, y + h - 12, x + 3, y + h - 12); poly(g, '#ffc62e', x + w - 3, y + 15, x + w - 19, y + 15, x + w - 9, y + h - 12, x + w - 3, y + h - 12);
}
function miaWorldX(g) { const m = g.getTransform(); return m.e / m.a + camera.x; } // where in the level a painter has been asked to work
function miaMover(g, w, t, m) {
  if (m.look === 'girder') {
    const up = -m.y + 118; line(g, '#d9d2ff', 2.5, w / 2, up, w / 2, -58); line(g, '#d9d2ff', 2.5, 14, 4, w / 2, -46); line(g, '#d9d2ff', 2.5, w - 14, 4, w / 2, -46);
    box(g, '#ffb43f', w / 2 - 17, up - 6, 34, 14, 4); box(g, lin(g, 0, -66, 0, -40, '#ffd97a', '#e08a1f'), w / 2 - 12, -66, 24, 20, 5); disc(g, '#5a2f2a', w / 2, -56, 4); g.strokeStyle = '#ffcf6a'; g.lineWidth = 4; g.beginPath(); g.arc(w / 2, -42, 6, -0.4, Math.PI * 1.1); g.stroke();
    miaGirder(g, 0, 0, w, 36); glow(g, w / 2, 40, w * 0.42, '#ff6a7a', 0.3); return;
  }
  if (m.look === 'cradle') { // the painters' cradle, let down on ropes from a gantry
    for (const x of [16, w - 16]) { line(g, '#fff0d8', 3, x, -m.y + 236, x, 4); disc(g, '#ffb43f', x, -m.y + 238, 7); disc(g, '#7a3f2a', x, -m.y + 238, 3); } const d = GROUND_Y - m.y;
    box(g, '#ffffff', -4, 0, w + 8, 27, 5); box(g, lin(g, 0, 0, 0, 24, '#ffe2b0', '#ffb43f', '#c4702f'), -1, 0, w + 2, 24, 4); for (let i = 0; i < 6; i++) box(g, 'rgba(110,50,40,.4)', i * w / 6 + 14, 3, 2, 19);
    for (const [x, c] of [[26, '#ff4fa3'], [w / 2 + 6, '#2ff0e0'], [w - 46, '#ffd23f']]) { const l = Math.min(14 + (x % 23), Math.max(0, d - 26)); box(g, c, x, 2, 24, 7, 3); box(g, c, x + 5, 5, 7, 18 + l, 3); disc(g, c, x + 8.5, 23 + l, 5); }
    box(g, '#fff6e2', 2, 1.5, w - 4, 3, 1.5); return;
  }
  if (m.look === 'jet') { // a lilo on a fountain: the hotel is very proud of it
    const d = GROUND_Y - m.y - 10; if (d > 8) { g.fillStyle = lin(g, w / 2 - 34, 0, w / 2 + 34, 0, 'rgba(120,226,238,.75)', 'rgba(255,255,255,.95)', 'rgba(90,205,228,.8)'); g.beginPath(); g.moveTo(w / 2 - 17, d); g.quadraticCurveTo(w / 2 - 14, 60, w / 2 - 44, 22); g.lineTo(w / 2 + 44, 22); g.quadraticCurveTo(w / 2 + 14, 60, w / 2 + 17, d); g.fill(); for (let i = 0; i < 7; i++) { const q = (t * 0.045 + i / 7) % 1; g.globalAlpha = 0.9 * (1 - q); disc(g, '#ffffff', w / 2 + (i % 2 ? 1 : -1) * (20 + q * 62), 30 + q * q * Math.min(150, d - 20), 6 - q * 3); } g.globalAlpha = 0.6; for (let i = 0; i < 4; i++) { const yy = d - ((t * 6 + i * 70) % Math.max(30, d - 20)); line(g, '#ffffff', 3, w / 2 - 6 + i * 4, yy, w / 2 - 6 + i * 4, yy - 18); } g.globalAlpha = 1; }
  }
  const b = m.look === 'jet' ? 0 : Math.sin(t * 0.05 + m.c) * 1.5; // afloat: wake first
  g.globalAlpha = 0.7; for (const q of [-1, 1]) disc(g, '#ffffff', w / 2 + q * w * 0.4, (m.look === 'jet' ? 27 : 33) + b, 26, 4.5); disc(g, '#dffaf4', w / 2, 35 - b, w * 0.46, 5); g.globalAlpha = 1;
  if (m.look === 'surf') { // longboard
    g.fillStyle = '#b8436a'; g.beginPath(); g.ellipse(w / 2, 17, w / 2 + 6, 13, 0, 0, TAU); g.fill();
    g.fillStyle = lin(g, 0, 0, 0, 24, '#fffaf0', '#ffe0b8', '#ffb07a'); g.beginPath(); g.moveTo(-8, 12); g.quadraticCurveTo(0, 0, 26, 0); g.lineTo(w - 30, 0); g.quadraticCurveTo(w + 4, -2, w + 14, -8); g.quadraticCurveTo(w + 10, 14, w - 26, 23); g.lineTo(24, 23); g.quadraticCurveTo(0, 22, -8, 12); g.fill();
    box(g, '#ff4f86', 14, 9, w - 34, 4.5, 2); box(g, '#2fc4c0', 20, 15, w - 48, 4, 2); poly(g, '#2fc4c0', 10, 22, 26, 22, 12, 36); box(g, 'rgba(255,255,255,.9)', 24, 2, w - 70, 2.6, 1.3);
  } else { // a swimming-pool lilo, crosswise
    const n = Math.round(w / 24); box(g, '#1a8fa8', -2, 6, w + 4, 26, 12);
    for (let i = 0; i < n; i++) { const c = i % 2 ? ['#ffffff', '#cfe9f4'] : ['#ffd84d', '#ff9f3f']; box(g, lin(g, 0, 0, 0, 27, c[0], c[1]), i * w / n + 0.5, 0, w / n - 1, 27, 9); box(g, 'rgba(255,255,255,.8)', i * w / n + 6, 3, w / n - 13, 3.4, 1.7); } box(g, lin(g, 0, -13, 0, 12, '#ff8fb0', '#e0457f'), w - 30, -9, 34, 24, 11); box(g, 'rgba(255,255,255,.7)', w - 24, -6, 18, 3.6, 1.8);
  }
}
function miaBouncer(g, t, squash) { // flamingo float: sit down hard, go up fast
  const s = 1 - squash * 0.42, wob = Math.sin(t * 0.06) * 0.04 + squash * Math.sin(t * 0.9) * 0.1; disc(g, 'rgba(50,10,60,.3)', 0, 1, 40, 5);
  g.save(); g.scale(1 + squash * 0.22, s);
  g.save(); g.translate(-30, -26); g.rotate(-0.25); g.fillStyle = '#ff9cc4'; g.beginPath(); g.moveTo(4, 8); g.quadraticCurveTo(-22, 4, -20, -16); g.quadraticCurveTo(-4, -14, 8, 0); g.fill(); g.restore();
  disc(g, '#8f1f5c', 0, -30, 34, 9); disc(g, '#5fd8e8', 0, -29, 26, 6);
  box(g, lin(g, 0, -34, 0, 0, '#ffc6de', '#ff5fa2', '#c42f7c'), -41, -32, 82, 31, 15.5); for (const x of [-22, 4]) { g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.moveTo(x, -31); g.quadraticCurveTo(x + 8, -16, x, -2); g.lineTo(x + 9, -2); g.quadraticCurveTo(x + 17, -16, x + 9, -31); g.fill(); } box(g, 'rgba(255,255,255,.85)', -32, -28, 34, 5, 2.5);
  g.save(); g.translate(33, -22); g.rotate(wob); g.lineCap = 'round'; for (const [c, w, d] of [['#c42f7c', 18, 0], ['#ff6fae', 14, -0.5], ['#ffc6de', 4, -4]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(d, 4); g.bezierCurveTo(18 + d, -10, -8 + d, -24, 2 + d, -42); g.stroke(); }
  disc(g, '#c42f7c', 5, -46, 13, 12); disc(g, '#ff6fae', 5, -47, 11.5, 10.5); g.fillStyle = '#fff6e8'; g.beginPath(); g.moveTo(13, -53); g.quadraticCurveTo(27, -50, 25, -34); g.quadraticCurveTo(18, -39, 11, -40); g.fill(); poly(g, '#2a1238', 25.4, -42, 25, -33, 18, -38); disc(g, '#ffffff', 7, -49, 4.4); disc(g, '#2a1238', 8.4, -48.6, 2.3); g.restore();
  g.restore();
}
function miaCrumble(g, w, t, wear) { // a plank buried under wet paint
  const c = MIA_NEON[Math.floor(miaWorldX(g) / T) % 3], d = miaMix(c, '#3a1060', 0.45); box(g, '#7a4a3a', 2, 6, w - 4, 17, 3); box(g, '#a86a4a', 2, 6, w - 4, 6, 3);
  g.fillStyle = lin(g, 0, 0, 0, 40, miaMix(c, '#ffffff', 0.35), c, d); g.beginPath(); g.moveTo(0, 9); g.quadraticCurveTo(0, 0, 10, 0); g.lineTo(w - 10, 0); g.quadraticCurveTo(w, 0, w, 9);
  for (let i = 5; i >= 0; i--) { const x = i * (w / 6), l = 13 + (i * 29 % 17) + Math.sin(t * 0.04 + i * 2) * 3 + wear * 26; g.lineTo(x + 9, 13); g.lineTo(x + 8.6, l); g.arc(x + 5, l, 3.6, 0, Math.PI); g.lineTo(x + 1.4, 13); } g.closePath(); g.fill();
  box(g, 'rgba(255,255,255,.8)', 9, 3, w * 0.5, 3.4, 1.7); disc(g, 'rgba(255,255,255,.8)', w - 13, 5, 3, 1.8);
  if (wear > 0) { g.globalAlpha = Math.min(1, wear * 1.6); line(g, '#2a1238', 2.4, w * 0.3, 2, w * 0.36, 11, w * 0.3, 21); line(g, '#2a1238', 2.4, w * 0.68, 2, w * 0.6, 12, w * 0.68, 22); g.globalAlpha = 1; }
  const f = (t * 1.4 + w) % 90; if (f < 60) { g.globalAlpha = 1 - f / 60; disc(g, c, w * 0.42, 34 + f, 3, 4.6); g.globalAlpha = 1; }
}
function miaHazard(g) { // always spiky, always parked: an urchin, a cactus, a bundle of steel
  const act = miaAct(miaWorldX(g)), rim = '#ffffff';
  if (act === 0) { for (const [c, w, q] of [[rim, 8, 0], ['#3a1a6a', 4.6, 0]]) for (let i = 0; i <= 12; i++) { const a = Math.PI + i / 12 * Math.PI, l = i % 2 ? 31 : 40; line(g, c, w, 0, -13, Math.cos(a) * l * 0.9, -13 + Math.sin(a) * l); } g.fillStyle = rad(g, -6, -24, 34, '#a05fe0', '#5a2a9a', '#2a1058'); g.beginPath(); g.arc(0, -8, 22, Math.PI, 0); g.lineTo(18, 0); g.lineTo(-18, 0); g.fill(); return; }
  if (act === 1) {
    const arm = (x, y, w, h) => { box(g, rim, x - w / 2 - 3, y - h - 3, w + 6, h + 6, w / 2 + 3); }; arm(0, -16, 25, 46); arm(-21, -28, 13, 20); arm(21, -34, 13, 20);
    const body = (x, y, w, h) => { box(g, lin(g, x - w / 2, 0, x + w / 2, 0, '#1a8a5a', '#5fe08a', '#157a5a'), x - w / 2, y - h, w, h, w / 2); }; line(g, '#1f9a62', 9, -20, -30, 0, -26); line(g, '#1f9a62', 9, 20, -36, 0, -32); body(-21, -28, 13, 20); body(21, -34, 13, 20); body(0, -14, 25, 48);
    for (const [x, y] of [[-6, -52], [5, -45], [-5, -36], [6, -28], [-21, -40], [21, -46], [0, -60]]) { line(g, '#ffffff', 2, x - 5, y - 3, x + 5, y + 3); line(g, '#ffffff', 2, x + 5, y - 3, x - 5, y + 3); } disc(g, '#ff4fa3', 0, -63, 6, 4.5); disc(g, '#ffd23f', 0, -64, 2.6);
    poly(g, '#2a1a5c', -22, -20, 22, -20, 17, 0, -17, 0); poly(g, '#ff7a3d', -19, -18, 19, -18, 15, -1, -15, -1); poly(g, '#2ff0e0', -18, -12, -8, -6, 0, -12, 8, -6, 18, -12, 17, -7, 8, -1, 0, -7, -8, -1, -17, -7); box(g, '#ffd23f', -23, -23, 46, 7, 3); return;
  }
  for (const pass of [0, 1]) for (let i = -2; i <= 2; i++) { const x = i * 12, q = i * 21, l = 47 - Math.abs(i) * 6; if (!pass) { g.strokeStyle = rim; g.lineWidth = 6; g.fillStyle = rim; g.beginPath(); g.moveTo(x - 6, -8); g.lineTo(q, -l); g.lineTo(x + 6, -8); g.closePath(); g.stroke(); g.fill(); } else { poly(g, '#5a5f96', x - 6, -6, q, -l, x + 6, -6); poly(g, '#aab4e6', x - 6, -6, q, -l, x, -6); const k = 0.62; poly(g, '#ff3f5f', q + (x - 6 - q) * (1 - k), -l + (l - 6) * (1 - k), q, -l, q + (x + 6 - q) * (1 - k), -l + (l - 6) * (1 - k)); } }
  box(g, rim, -34, -14, 68, 15, 5); box(g, '#1c1440', -32, -12, 64, 12, 3); for (let i = -2; i <= 2; i++) poly(g, '#ffc62e', i * 13 - 8, -1, i * 13 - 1, -1, i * 13 + 7, -11, i * 13, -11);
}
function miaVent(g, t, state, k) { // a spray can with a mind of its own
  const shake = state === 'warn' ? Math.sin(k * 1.4) * 3 : 0, c = '#ff4fa3', on = state === 'on';
  if (on) { const grow = Math.min(1, k / 8), left = Math.min(1, (VENT_ON - k) / 10); for (let i = 0; i < 9; i++) { const q = ((k * 0.09 + i / 9) % 1), y = -58 - q * 122 * grow, r0 = 11 + q * 20; ctx.globalAlpha = (0.82 - q * 0.45) * left; disc(g, MIA_NEON[(i + Math.floor(k / 14)) % 4], Math.sin(i * 2.3 + k * 0.2) * (4 + q * 9), y, r0, r0 * 0.9); } g.globalAlpha = 0.75 * left; poly(g, '#ffffff', -3, -52, 3, -52, 11, -128 * grow, -11, -128 * grow); g.globalAlpha = 1; }
  g.save(); g.translate(shake, 0);
  box(g, '#ffffff', -21, -45, 42, 46, 7); box(g, lin(g, -18, 0, 18, 0, '#7a2fb8', '#d98aff', '#6a24a8'), -18, -42, 36, 42, 5); box(g, c, -18, -30, 36, 17); poly(g, '#ffd23f', 0, -30, 5, -24, 11, -22, 5, -19, 0, -13, -5, -19, -11, -22, -5, -24); box(g, 'rgba(255,255,255,.7)', -13, -39, 4.5, 34, 2);
  g.fillStyle = lin(g, -14, 0, 14, 0, '#8f96c0', '#ffffff', '#8f96c0'); g.beginPath(); g.moveTo(-17, -41); g.quadraticCurveTo(-13, -50, -8, -50); g.lineTo(8, -50); g.quadraticCurveTo(13, -50, 17, -41); g.fill(); box(g, state === 'off' ? '#fff6e2' : '#ff4a4a', -7, -59, 14, 11, 3);
  if (state === 'warn') { glow(g, 0, -62, 40, '#ff4fa3', 0.7); g.globalAlpha = 0.8; disc(g, c, Math.sin(k) * 4, -68 - (k % 9), 6); g.globalAlpha = 1; label('!', 0, -76, 30, '#ffffff', { font: FD, outline: 7 }); }
  g.restore();
}
function miaDraft(g, w, h, t) { // the spray cloud: ride it up
  for (let i = 0; i < 26; i++) { const v = 2.4 + (i % 4) * 0.5, y = h - ((t * v + i * 47) % h), q = 1 - y / h, x = w / 2 + Math.sin(i * 2.4 + t * 0.03) * (w * 0.1 + q * w * 0.3), r0 = 34 + q * 46; glow(g, x, y, r0, MIA_NEON[i % 4], 0.62 * Math.min(1, y / 130, (h - y) / 50 + 0.25)); }
  for (let i = 0; i < 18; i++) { const y = h - ((t * (4 + i % 3) + i * 83) % h), q = 1 - y / h; g.globalAlpha = Math.min(1, y / 120); disc(g, MIA_NEON[(i + 1) % 4], w / 2 + Math.sin(i * 1.9) * (12 + q * w * 0.42), y, 2 + i % 3); }
  g.lineCap = g.lineJoin = 'round'; for (let i = 0; i < 4; i++) { const y = h - 60 - ((t * 3.4 + i * 130) % (h - 80)); g.globalAlpha = 0.85 * Math.min(1, y / 120, (h - y) / 70); line(g, '#ffffff', 6, w / 2 - 20, y + 16, w / 2, y, w / 2 + 20, y + 16); } g.globalAlpha = 1;
  g.save(); g.translate(w / 2, h); box(g, '#ffffff', -47, -23, 94, 25, 9); box(g, lin(g, 0, -20, 0, 0, '#5ff5e6', '#1296a8'), -44, -20, 88, 20, 7); for (const x of [-24, 0, 24]) { box(g, '#1c1036', x - 9, -27, 18, 9, 3); box(g, '#ffd23f', x - 6, -30, 12, 6, 2); } g.restore();
}
function miaPit(g, w, t) {
  const act = miaAct(miaWorldX(g) + w / 2), H0 = H - GROUND_Y;
  if (act === 0) { // open sea, with a resident
    const y0 = 22; box(g, lin(g, 0, y0 - 6, 0, H0, '#5fe6da', '#1fa8be', '#0f5f92', '#0a3468'), -6, y0, w + 12, H0);
    const x = w / 2 + Math.sin(t * 0.012) * (w / 2 - 44), d = Math.cos(t * 0.012) > 0 ? 1 : -1;
    g.save(); g.beginPath(); g.rect(-6, -30, w + 12, H0 + 40); g.clip();
    g.save(); g.translate(x, 66 + Math.sin(t * 0.05) * 3); g.scale(d, 1); g.globalAlpha = 0.55; g.fillStyle = '#0b3f6e'; g.beginPath(); g.moveTo(-52, 0); g.quadraticCurveTo(-10, -24, 44, 0); g.quadraticCurveTo(-6, 19, -52, 0); g.fill(); poly(g, '#0b3f6e', -46, 0, -66, -17, -60, 0, -66, 15); g.globalAlpha = 1; for (const [c, e] of [['#ffffff', 4], ['#4a7fa8', 0]]) { g.fillStyle = c; g.beginPath(); g.moveTo(-27 - e, -8); g.quadraticCurveTo(-8 - e, -30, -17 - e * 0.6, -69 - e); g.quadraticCurveTo(16 + e, -56, 23 + e, -8); g.fill(); } g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.moveTo(-10, -60); g.quadraticCurveTo(12, -48, 17, -14); g.quadraticCurveTo(6, -46, -10, -60); g.fill(); g.restore(); // the fin
    for (let k = 0; k < 2; k++) { g.fillStyle = k ? 'rgba(255,255,255,.95)' : 'rgba(95,230,218,.75)'; g.beginPath(); const f = q => y0 + (k ? 0 : 9) + Math.sin(q * 0.045 + t * (0.05 + k * 0.02) + k) * 4.5; g.moveTo(-6, f(0) - (k ? 3.5 : 3)); for (let i = 0; i <= w + 12; i += 10) g.lineTo(-6 + i, f(i) - (k ? 3.5 : 3)); for (let i = Math.ceil((w + 12) / 10) * 10; i >= 0; i -= 10) g.lineTo(-6 + i, f(i) + (k ? 3 + Math.sin(i * 0.1) * 2 : 12)); g.fill(); }
    g.restore(); return;
  }
  const site = act === 2, dark = site ? '#0a0730' : '#170a38'; box(g, dark, -6, -24, w + 12, H0 + 24); box(g, site ? '#8f86ff' : '#ffb0dc', -6, -27, w + 12, 4); box(g, lin(g, 0, -23, 0, 40, site ? 'rgba(140,130,255,.3)' : 'rgba(255,150,220,.3)', 'rgba(0,0,0,0)'), -6, -23, w + 12, 62);
  if (site) { g.globalAlpha = 0.4; g.fillStyle = '#4fd0ff'; for (let x = 10; x < w; x += 32) g.fillRect(x, 6, 1.4, H0); for (let y = 20; y < H0; y += 32) g.fillRect(-6, y, w + 12, 1.4); g.globalAlpha = 1; }
  const cols = site ? ['#2fd6ff', '#1470c8'] : ['#ff4fa3', '#2ff0e0', '#ffd23f']; // spilt paint, or blueprint light
  for (let k = 0; k < cols.length; k++) { g.globalAlpha = site ? 0.5 : 0.95; g.fillStyle = k === cols.length - 1 && !site ? '#b02f9a' : cols[k]; g.beginPath(); g.moveTo(-6, H0); for (let i = 0; i <= w + 12; i += 12) g.lineTo(-6 + i, 68 + k * 13 + Math.sin(i * (0.05 - k * 0.008) + t * (0.045 + k * 0.012) + k * 2.2) * 5); g.lineTo(w + 6, H0); g.fill(); } g.globalAlpha = 1;
  if (!site) for (let i = 0; i < 3; i++) { const q = (t * 0.02 + i * 0.37) % 1; g.globalAlpha = 1 - q; disc(g, ['#ffd23f', '#ffffff', '#2ff0e0'][i], (i * 71 + 40) % w, 76 - q * 16, 4 + q * 5); } g.globalAlpha = 1;
}
function miaSign(g, lines, w, h) {
  const act = miaAct(miaWorldX(g)), [post, edge, a, b, head, text] = [['#c98a6a', '#ffffff', '#ff8fb0', '#f2608f', '#fff6c8', '#ffffff'], ['#4a3f8c', '#ffd23f', '#3a2596', '#241466', '#ffd23f', '#ffffff'], ['#6a5ac0', '#aef6ff', '#1d4a9c', '#14306f', '#aef6ff', '#ffffff']][act];
  for (const m of [-w * 0.32, w * 0.32]) box(g, post, m - 6, -h - 40, 12, h + 42, 3);
  g.translate(0, -h / 2 - 92); g.rotate(act === 2 ? 0 : -0.016); box(g, 'rgba(30,8,60,.35)', -w / 2 + 5, -h / 2 + 9, w, h, 16); box(g, edge, -w / 2, -h / 2, w, h, act === 2 ? 6 : 18); box(g, lin(g, 0, -h / 2, 0, h / 2, a, b), -w / 2 + 5, -h / 2 + 5, w - 10, h - 10, act === 2 ? 3 : 14);
  if (act === 1) { g.save(); roundPath(g, -w / 2 + 5, -h / 2 + 5, w - 10, h - 10, 14); g.clip(); g.globalAlpha = 0.55; miaSplat(g, -w / 2 + 16, h / 2 - 12, 24, '#ff4fa3', 4); miaSplat(g, w / 2 - 14, -h / 2 + 14, 22, '#2ff0e0', 6); g.restore(); }
  lines.forEach((s, i) => label(s, 0, -h / 2 + 41 + i * 32, i ? 25 : 32, i ? text : head, { font: i ? FB : FD, max: w - 30, outline: 5, ink: miaMix(b, '#140830', 0.6) }));
}
// --- Spring Break, Professional Distraction -------------------------------------------------
// What he is doing is b.mode, for b.clock frames: 0 strolling, 1 blowing up a beach ball, 2 tipping a
// surfboard, 3 shaking the sunscreen, 4 crouching, 5 in the air, 6 belly-flopped, 7 licking his wounds.
const MIA_SAYS = {
  stroll: ['CLASS? WHAT CLASS?', 'FIVE MORE MINUTES!', 'THE POOL IS OPEN!', 'JUST ONE MORE EPISODE!', 'STUDY TOMORROW!', 'NAPS ARE A MINOR, RIGHT?'],
  1: ['CATCH!'], 2: ['SURF\u2019S UP!'], 3: ['SUNSCREEN FIRST!'], 4: ['CANNONBALL!'], 6: ['OW. BELLY FLOP.', 'NAILED IT.'], 7: ['HEY! MY TAN!', 'I JUST ATE!', 'MIND THE FLOAT!'],
};
const MIA_TELL = { 1: 48, 2: 50, 3: 44, 4: 42 };
const MIA_PLAN = [[1, 2, 4, 3], [4, 1, 2, 4, 3]]; // his repertoire, before and after he puts the party glasses on
function miaBossSize(b) { for (const e of enemies) if (e.alive && e.x > goalX - 26 * T) { e.alive = false; dust(e.x + 28, e.y + 50, 8, 3); } // everybody else goes to the beach
  b.big = 1; b.x -= 14; b.w = 108; b.h = 128; b.y = GROUND_Y - b.h; b.mode = 0; b.clock = 0; b.line = 0; b.done = 0; b.startX = goalX - 390; b.patrol = 230; b.vx = -2.6; }
function miaBossUpdate(b) {
  if (!b.big) miaBossSize(b);
  const wild = b.phase === 2, mid = b.x + b.w / 2, dir = player.x + 24 > mid ? 1 : -1, pace = wild ? 3.6 : 2.6, tell = MIA_TELL[b.mode];
  b.clock++;
  if (b.mode) b.attackTimer = 0;
  if (b.mode === 0) { if (Math.abs(b.vx) !== pace) b.vx = (b.vx > 0 ? 1 : b.vx < 0 ? -1 : mid < b.startX - 120 ? 1 : mid > b.startX + 160 ? -1 : -dir) * pace; b.patrol = 230; if (b.clock === 200) { b.clock = 0; b.line++; }
    if (b.attackTimer >= b.attackCooldown - 1 && Math.abs(player.x + 24 - mid) < 250) { b.shots++; b.done = 0; miaBossMode(b, 4); playSound('charge'); } } // too close to throw things: jump instead
  else if (b.mode === 1) { b.vx = 0; const again = wild && b.clock === tell + 38; if (b.clock === tell || again) miaBall(b, dir, again); if (b.clock > tell + (wild ? 54 : 16)) miaBossMode(b, 0); }
  else if (b.mode === 2) { b.vx = 0; if (b.clock === tell) miaBoard(mid + dir * 70, dir, wild ? 8 : 7); if (wild && b.clock === tell + 52) miaBoard(dir > 0 ? LEVEL_W * T - 40 : LEVEL_W * T - W + 40, dir > 0 ? -1 : 1, 7); if (b.clock > tell + (wild ? 62 : 24)) miaBossMode(b, 0); }
  else if (b.mode === 3) { b.vx = 0; const n = wild ? 5 : 3, q = b.clock - tell; if (q >= 0 && q % 9 === 0 && q / 9 < n) miaSquirt(b, dir, q / 9, n); if (q > n * 9 + 14) miaBossMode(b, 0); }
  else if (b.mode === 4) { b.vx = 0; if (b.clock === tell) { b.patrol = 3000; const to = Math.max(goalX - 860, Math.min(goalX + 60, player.x + 24)); b.vy = -19.5; b.vx = Math.max(-9, Math.min(9, (to - mid) / 65)); miaBossMode(b, 5); playSound('jump'); } }
  else if (b.mode === 5) { b.patrol = 3000; }
  else if (b.mode === 6) { b.vx = 0; if (b.clock > (wild ? 64 : 84)) { if (wild && !b.done && b.hp > 0) { b.done = 1; miaBossMode(b, 4); } else miaBossMode(b, 0); } }
  else if (b.mode === 7) { b.vx = -dir * 4.6; b.patrol = 330; if (b.clock > 46) { miaBossMode(b, 0); b.attackTimer = b.attackCooldown - 24; } }
  miaBounceOff(b);
}
function miaBossMode(b, m) { b.mode = m; b.clock = 0; b.line++; if (m === 0) b.vx = 0; }
function miaBossAttack(b) { const plan = MIA_PLAN[b.phase - 1]; b.done = 0; miaBossMode(b, plan[(b.shots - 1) % plan.length]); playSound('charge'); }
function miaBossLand(b) {
  if (b.mode !== 5) return;
  miaBossMode(b, 6); b.vx = 0; screenShake = reducedMotion ? 0 : 10; playSound('splash');
  const y = GROUND_Y - 50; for (const d of [-1, 1]) bossShoot({ x: b.x + b.w / 2 - 20 + d * 46, y, vx: d * (b.phase === 2 ? 6.4 : 5.4), w: 40, h: 50, life: 92, kind: 4 });
  for (let i = 0; i < 18; i++) particles.push({ x: b.x + b.w / 2 + (i - 9) * 9, y: GROUND_Y - 8, vx: (i - 9) * 0.7, vy: -4 - (i * 7 % 5), life: 34, color: i % 3 ? '#9ff3ff' : '#ffffff', size: 8 });
}
function miaBall(b, dir, high) { bossShoot({ x: b.x + b.w / 2 + dir * 84 - 21, y: b.y - 40, vx: dir * (high ? 5.6 : 4.4), vy: high ? -9 : -5, gravity: 0.3, bounces: 5, w: 42, h: 42, life: 330, kind: 1 }); playSound('bounce'); }
function miaBoard(x, dir, speed) { bossShoot({ x: x - 60, y: GROUND_Y - 32, vx: dir * speed, w: 120, h: 30, life: 210, kind: 2 }); playSound('whoosh'); }
function miaSquirt(b, dir, i, n) { const fall = 0.26, up = -8.5 - (i % 2), time = -2 * up / fall + 8, to = player.x + 24 + (i - (n - 1) / 2) * 120, x = b.x + b.w / 2 + dir * 104; bossShoot({ x: x - 11, y: b.y - 16, vx: Math.max(-7.5, Math.min(7.5, (to - x) / time)), vy: up, gravity: fall, w: 22, h: 22, life: 200, kind: 3 }); playSound('spray'); }
function miaBounceOff() { // land on top of a beach ball or a surfboard and it is a trampoline
  if (player.dead || player.vy <= 0 || gameMode === 2) return;
  for (let i = bossProjectiles.length - 1; i >= 0; i--) {
    const q = bossProjectiles[i]; if (q.kind !== 1 && q.kind !== 2) continue;
    if (player.x + player.w > q.x - 6 && player.x < q.x + q.w + 6 && player.y + player.h >= q.y - 10 && player.y + player.h - 18 < q.y + q.h / 2) {
      player.vy = -15; player.jumps = 1; score += 50; playSound('bounce'); popText(q.x + q.w / 2, q.y - 14, 'BOING! +50', '#ffe07a');
      if (q.kind === 1) { for (let n = 0; n < 8; n++) particles.push({ x: q.x + 21, y: q.y + 21, vx: Math.cos(n) * 4, vy: Math.sin(n * 2) * 4, life: 26, color: MIA_NEON[n % 6], size: 7 }); bossProjectiles.splice(i, 1); }
      return;
    }
  }
}
function miaBeachBall(g, r, a) {
  g.save(); g.rotate(a); disc(g, '#ffffff', 0, 0, r + 2.5); const C = ['#ff4f86', '#ffffff', '#ffd23f', '#ffffff', '#1fb8d8', '#ffffff'];
  for (let i = 0; i < 6; i++) { const p = i / 6 * TAU, q = p + TAU / 6; g.fillStyle = C[i]; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(Math.cos(p + 0.5) * r * 0.62, Math.sin(p + 0.5) * r * 0.62, Math.cos(p) * r, Math.sin(p) * r); g.arc(0, 0, r, p, q); g.quadraticCurveTo(Math.cos(q + 0.5) * r * 0.62, Math.sin(q + 0.5) * r * 0.62, 0, 0); g.fill(); }
  disc(g, '#ffffff', 0, 0, r * 0.2); g.restore(); g.fillStyle = 'rgba(80,20,90,.22)'; g.beginPath(); g.arc(0, 0, r, 0.15 * Math.PI, 0.95 * Math.PI); g.quadraticCurveTo(0, r * 0.5, r * 0.89, r * 0.45); g.fill(); disc(g, 'rgba(255,255,255,.9)', -r * 0.4, -r * 0.45, r * 0.2, r * 0.13, -0.6);
}
function miaSurfboard(g, l) { // lying flat, nose to the right, centred
  g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(-l / 2 - 3, 0); g.quadraticCurveTo(-l * 0.3, -15, l * 0.18, -14); g.quadraticCurveTo(l * 0.42, -12, l / 2 + 7, -11); g.quadraticCurveTo(l * 0.4, 13, l * 0.1, 14); g.quadraticCurveTo(-l * 0.32, 15, -l / 2 - 3, 0); g.fill();
  g.fillStyle = lin(g, -l / 2, 0, l / 2, 0, '#ff4f86', '#ff8a3d', '#ffd23f'); g.beginPath(); g.moveTo(-l / 2 + 1, 0); g.quadraticCurveTo(-l * 0.3, -12, l * 0.18, -11); g.quadraticCurveTo(l * 0.4, -10, l / 2 + 2, -9); g.quadraticCurveTo(l * 0.38, 10, l * 0.1, 11); g.quadraticCurveTo(-l * 0.32, 12, -l / 2 + 1, 0); g.fill();
  line(g, '#ffffff', 3, -l * 0.42, 0, l * 0.4, -4); poly(g, '#7a2fb8', -l * 0.36, 10, -l * 0.24, 11, -l * 0.36, 25);
}
function miaShot(g, p) {
  if (p.kind === 1) miaBeachBall(g, 24, p.age * 0.07 * Math.sign(p.vx));
  else if (p.kind === 2) { const d = Math.sign(p.vx); g.scale(d, 1); for (let i = 0; i < 6; i++) { g.globalAlpha = 0.85 - i * 0.12; disc(g, i % 2 ? '#ffffff' : '#9ff3ff', -58 - i * 13, 9 - Math.abs(Math.sin(p.age * 0.4 + i)) * 11, 13 - i * 1.3); } g.globalAlpha = 1; g.rotate(-0.05 + Math.sin(p.age * 0.3) * 0.02); miaSurfboard(g, 124); }
  else if (p.kind === 3) { g.rotate(Math.atan2(p.vy, p.vx)); g.fillStyle = '#d98ab8'; g.beginPath(); g.moveTo(-26, 0); g.quadraticCurveTo(-6, -15, 8, -14); g.arc(6, 0, 14, -Math.PI / 2, Math.PI / 2); g.quadraticCurveTo(-6, 15, -26, 0); g.fill(); g.fillStyle = lin(g, 0, -12, 0, 12, '#ffffff', '#fff0d8'); g.beginPath(); g.moveTo(-22, 0); g.quadraticCurveTo(-6, -12, 7, -11.5); g.arc(5.5, 0, 11.5, -Math.PI / 2, Math.PI / 2); g.quadraticCurveTo(-6, 12, -22, 0); g.fill(); disc(g, '#ffd9a0', 6, 4, 6, 3); }
  else { const k = Math.min(1, p.age / 6, p.life / 16), d = Math.sign(p.vx); g.scale(d, 1); g.translate(0, 25); g.scale(1, 0.3 + 0.7 * k); g.fillStyle = lin(g, 0, -62, 0, 0, '#e8ffff', '#4fd8ea', '#1a8fc0'); g.beginPath(); g.moveTo(-44, 0); g.bezierCurveTo(-26, -18, -20, -60, 10, -62); g.bezierCurveTo(30, -62, 34, -44, 22, -40); g.bezierCurveTo(12, -44, 6, -24, 34, 0); g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = 5; g.beginPath(); g.moveTo(-34, -10); g.bezierCurveTo(-20, -24, -16, -58, 10, -60); g.bezierCurveTo(28, -60, 32, -46, 22, -42); g.stroke(); for (let i = 0; i < 4; i++) disc(g, '#ffffff', 4 + i * 9, -62 + (i * 13 + p.age * 3) % 26, 4 - i * 0.5); }
}
function paintSpringBreak(g, p) {
  const live = boss && boss.big, m = live && !p.poster ? boss.mode : 0, k = live ? boss.clock : 0, t = p.t, G = ['#8ff08a', '#3fbf6a', '#1c7d58'], ink = '#0f4a3f', hurt = p.hurt, guard = live && boss.guard > 0;
  const crouch = m === 4 ? Math.min(1, k / 14) * (0.9 + 0.1 * Math.sin(k * 1.1)) : m === 6 && k < 12 ? 1.25 : 0, tuck = m === 5, down = m === 6 && k >= 12, puffing = m === 1 && k < MIA_TELL[1];
  const wag = Math.sin(t * 0.12), sway = Math.sin(t * 0.06), lift = tuck ? 26 : 0;
  g.save(); g.lineCap = g.lineJoin = 'round'; g.scale(1 + crouch * 0.16, 1 - crouch * 0.26); if (tuck) { g.translate(0, -84); g.rotate(Math.sin(k * 0.12) * 0.22 - 0.12); g.translate(0, 70); } if (down) g.rotate(Math.sin(t * 0.13) * 0.05);
  const shape = (fill, path) => { g.beginPath(); path(g); if (rim) { g.strokeStyle = p.rim; g.lineWidth = 9; g.stroke(); return; } g.fillStyle = fill; g.fill(); g.strokeStyle = ink; g.lineWidth = 2.4; g.stroke(); };
  const limb = (pts, w) => { const path = q => { q.moveTo(pts[0], pts[1]); if (pts.length > 4) q.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]); else q.lineTo(pts[2], pts[3]); }; for (const [c, d] of rim ? [[p.rim, 9]] : [[ink, 4.6], [G[1], 0]]) { g.beginPath(); path(g); g.strokeStyle = c; g.lineWidth = w + d; g.stroke(); } if (!rim) { g.beginPath(); path(g); g.strokeStyle = G[0]; g.globalAlpha = 0.5; g.lineWidth = w * 0.28; g.stroke(); g.globalAlpha = 1; } };
  const hand = (x, y, a) => { if (rim) { disc(g, p.rim, x, y, 15); return; } g.save(); g.translate(x, y); g.rotate(a); for (const [fx, fy] of [[9, -8], [13, 0], [9, 8]]) { disc(g, ink, fx, fy, 6.6); } disc(g, ink, 0, 0, 12.4); for (const [fx, fy] of [[9, -8], [13, 0], [9, 8]]) disc(g, G[1], fx, fy, 5.2); disc(g, G[1], 0, 0, 11); disc(g, G[0], -2, -3, 4); g.restore(); };
  const leg = (x, s) => {
    const fx = x + (tuck ? 34 : s), fy = -11 - (tuck ? 16 : Math.max(0, s) * 0.5); limb([x, -44, fx - (tuck ? 0 : 3), fy], 27);
    shape(lin(g, 0, fy - 10, 0, fy + 9, G[1], G[2]), q => { q.moveTo(fx - 17, fy + 7); q.quadraticCurveTo(fx - 19, fy - 9, fx, fy - 9); q.quadraticCurveTo(fx + 24, fy - 8, fx + 28, fy + 7); q.closePath(); });
    if (!rim) { box(g, '#5a1048', fx - 21, fy + 5, 52, 8, 4); box(g, '#ffd23f', fx - 20, fy + 4.5, 50, 5, 2.5); line(g, '#ff4f86', 4.4, fx + 2, fy - 8, fx + 15, fy + 3, fx + 20, fy - 5); for (const d of [21, 13.5]) disc(g, '#fff6d8', fx + d + 4, fy + 2, 2.6, 2.2); } else box(g, p.rim, fx - 25, fy + 1, 60, 14, 6);
  };
  const ringPath = (a, b, s) => q => q.ellipse(3, -60, 57 * s, 16 * s, 0.03, a, b), s0 = (guard ? 1.2 + 0.05 * Math.sin(t * 0.5) : 1) * (down ? 0.95 : 1);
  const tube = (a, b) => { for (const [c, w, dy] of rim ? [[p.rim, 36, 0]] : [['#8f1f5c', 31, 0], ['#f0559c', 26.5, 0], ['#ff8fc0', 17, -3], ['#ffd6e8', 5, -8]]) { g.save(); g.translate(0, dy); g.beginPath(); ringPath(a, b, s0)(g); g.strokeStyle = c; g.lineWidth = w * (0.5 + s0 * 0.5); g.stroke(); g.restore(); } };
  // where the hands go
  const beck = Math.sin(t * 0.16) * 7; let F = [32, -110, 60, -88, 26, -80 + beck * 0.5, 2.7], B = [-26, -106, -54, -96, -56, -124, -1.7];
  if (m === 1) { F = [32, -110, 66, -100, 86, -128, -0.9]; B = [-26, -106, -46, -84, -34, -66, 0.6]; }
  if (m === 2) F = [32, -110, 62, -100, 84, -108, -0.5]; if (m === 3) F = [32, -110, 64, -96, 88, -112 + Math.sin(k * 1.2) * 5, -0.8];
  if (m === 4) { F = [30, -104, 44, -84, 20, -58, 2.2]; B = [-26, -104, -58, -100, -66, -78, 2.4]; } if (tuck) { F = [30, -98, 56, -84, 52, -52, 1.6]; B = [-22, -98, 6, -70, 36, -56, 1.2]; }
  if (down || hurt) { F = [30, -104, 62, -112, 76, -134, -1.2]; B = [-26, -104, -60, -112, -72, -136, -2]; }
  let rim = true;
  const drawBack = () => {
    shape(lin(g, -100, 0, -20, 0, G[2], G[1]), q => { q.moveTo(-20, -84); q.bezierCurveTo(-58, -70, -74, -20 + wag * 5, -122, -18 + wag * 16); q.bezierCurveTo(-92, 6 + wag * 6, -44, 2, -8, -24); q.closePath(); });
    if (!rim) for (let i = 0; i < 6; i++) { const u = i / 6, x = -34 - u * 72, y = -70 + u * 50 + wag * u * u * 14 - Math.sin(u * 3) * 4; poly(g, '#176a4c', x - 8, y + 5, x - 5, y - 11 + u * 4, x + 7, y - 3); }
    limb(B.slice(0, 6), 17);
    if (m === 0 && !down && !hurt) miaCoconut(g, B[4] - 2, B[5] - 16, rim && p.rim, sway); hand(B[4], B[5], B[6]);
    leg(-17, tuck ? 0 : -p.step * 1.2);
    if (!tuck) tube(Math.PI, TAU);
  };
  const drawFront = () => {
    shape(lin(g, -46, 0, 46, 0, G[2], G[1], G[0]), q => { q.moveTo(-30, -112); q.bezierCurveTo(-54, -92, -56, -32, -24, -26); q.quadraticCurveTo(4, -20, 30, -28); q.bezierCurveTo(58, -40, 50, -94, 28, -114); q.closePath(); });
    if (!rim) { g.fillStyle = lin(g, 0, -112, 0, -28, '#fff6c4', '#ffe08f', '#f0b56a'); g.beginPath(); g.moveTo(4, -112); g.bezierCurveTo(-18, -92, -20, -40, 6, -30); g.quadraticCurveTo(24, -28, 34, -36); g.bezierCurveTo(50, -56, 44, -94, 28, -110); g.closePath(); g.fill(); g.strokeStyle = 'rgba(190,110,50,.5)'; g.lineWidth = 2.2; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-6 - (i % 4), -98 + i * 14); g.quadraticCurveTo(16, -91 + i * 14, 40, -98 + i * 14); g.stroke(); } for (const [x, y] of [[-34, -88], [-40, -72], [-32, -56]]) disc(g, G[2], x, y, 3.6, 2.8); }
    leg(17, tuck ? 0 : p.step * 1.2);
    tube(tuck ? 0 : -0.06, tuck ? TAU : Math.PI + 0.06); // the flamingo float
    const fx = 3 + 56 * s0, fy = -66, nod = Math.sin(t * 0.12 + 1) * 3;
    for (const [c, w] of rim ? [[p.rim, 24]] : [['#8f1f5c', 19.5], ['#f0559c', 15.5], ['#ffb0d2', 4]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(fx, fy + 6); g.bezierCurveTo(fx + 30, fy - 2, fx + 4, fy - 14, fx + 22 + nod * 0.4, fy - 25); g.stroke(); }
    g.save(); g.translate(fx + 25 + nod * 0.5, fy - 28); if (rim) disc(g, p.rim, 2, 0, 16); else { disc(g, '#8f1f5c', 0, 0, 13); disc(g, '#ff7ab4', 0, -0.6, 11.4); g.fillStyle = '#fff4e0'; g.beginPath(); g.moveTo(8, -7); g.quadraticCurveTo(25, -4, 21, 13); g.quadraticCurveTo(14, 7, 5, 6); g.fill(); poly(g, '#2a1238', 21.6, 4, 21, 14, 13, 8); disc(g, '#ffffff', 2, -3, 5); if (hurt) { line(g, '#2a1238', 2, -1, -6, 5, 0); line(g, '#2a1238', 2, 5, -6, -1, 0); } else { disc(g, '#2a1238', 3.4, -1.8, 2.5); g.fillStyle = '#f0559c'; g.beginPath(); g.arc(2, -3, 5.4, Math.PI * 1.02, Math.PI * 1.98); g.fill(); } } g.restore(); // unimpressed
    // head
    g.save(); g.translate(1, -132); g.rotate((puffing ? -0.12 : tuck ? 0.16 : down ? 0.14 + Math.sin(t * 0.13) * 0.1 : sway * 0.035) - (hurt ? 0.2 : 0)); miaGatorHead(g, p, { rim, shape, G, ink, t, hurt: hurt || down, puff: puffing ? 0.6 + 0.4 * Math.sin(k * 0.5) : tuck ? 1 : 0, jaw: puffing || tuck ? 0 : hurt || down ? 0.34 : 0.1 + p.charge * 0.16 + Math.max(0, Math.sin(t * 0.21)) * 0.07 }); g.restore();
    if (m === 2 && k < MIA_TELL[2]) { const q = k / MIA_TELL[2], a = -Math.PI / 2 * (1 - Math.pow(q, 5)) + Math.sin(k * 0.5) * 0.03; if (!rim) { g.save(); g.translate(92, -8); g.rotate(a); g.translate(74, 0); miaSurfboard(g, 150); g.restore(); } }
    if (m === 3) { g.save(); g.translate(F[4] + 8, F[5] - 14); g.rotate(1.9 + Math.sin(k * 1.2) * 0.12); if (rim) box(g, p.rim, -18, -30, 36, 56, 9); else { box(g, '#7a3a1c', -15, -27, 30, 50, 8); box(g, lin(g, -13, 0, 13, 0, '#ffb03f', '#ffe07a', '#ff8a3d'), -13.4, -25.4, 26.8, 47, 7); box(g, '#ffffff', -8, -37, 16, 13, 3); disc(g, '#ff4f86', 0, 0, 8.4); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; line(g, '#ff4f86', 2.4, Math.cos(a) * 10.4, Math.sin(a) * 10.4, Math.cos(a) * 13, Math.sin(a) * 13); } miaText(g, 'SPF 100', 0, 17, 7.5, '#7a3a1c'); } g.restore(); }
    limb(F.slice(0, 6), 18); hand(F[4], F[5], F[6]);
    if (puffing && !rim) { const r = 5 + Math.pow(k / MIA_TELL[1], 0.8) * 20; g.save(); g.translate(96 + r, -160); miaBeachBall(g, r, k * 0.03); g.restore(); }
  };
  drawBack(); drawFront(); rim = false; drawBack(); drawFront();
  if (guard) { g.globalAlpha = 0.5 + 0.3 * Math.sin(t * 0.4); g.strokeStyle = '#ffffff'; g.lineWidth = 3; for (const m2 of [-1, 1]) { g.beginPath(); g.arc(m2 * 74, -60, 22, m2 > 0 ? -0.8 : Math.PI - 0.8, m2 > 0 ? 0.8 : Math.PI + 0.8); g.stroke(); } g.globalAlpha = 1; } // extra springy just now
  if (down) for (let i = 0; i < 4; i++) { const a = t * 0.1 + i / 4 * TAU; star(g, 8 + Math.cos(a) * 46, -196 + Math.sin(a) * 11, 9, '#ffd23f'); }
  g.restore();
}
function miaCoconut(g, x, y, rim, sway) {
  if (rim) { disc(g, rim, x, y + 2, 20); return; }
  line(g, '#ff4f86', 3, x + 3, y - 6, x + 11, y - 28, x + 18, y - 30); g.save(); g.translate(x - 9, y - 14); g.rotate(-0.35 + sway * 0.1); line(g, '#7a4a2a', 2, 0, 8, 0, -14); for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#1fc4d8'; g.beginPath(); g.moveTo(0, -20); g.lineTo(-17 + i * 8.5, -8); g.lineTo(-8.5 + i * 8.5, -8); g.fill(); } g.restore();
  disc(g, '#5a2f1c', x, y + 4, 17); disc(g, rad(g, x - 5, y - 2, 22, '#b87a4a', '#7a4527'), x, y + 4, 15.4); disc(g, '#fff6e2', x, y - 5, 13, 5); disc(g, '#bff2ea', x, y - 5, 10, 3.4);
}
function miaGatorHead(g, p, o) { // profile facing right, origin at the neck
  const { rim, shape, G, ink, t, hurt, puff, jaw } = o, wild = p.rage;
  g.save(); g.translate(-12, 0); g.rotate(jaw); g.translate(12, 0); // lower jaw
  shape(lin(g, 0, -6, 0, 22, G[0], G[1]), q => { q.moveTo(-32, -6); q.bezierCurveTo(-32, 20, -8, 25, 16, 22); q.lineTo(62, 14); q.quadraticCurveTo(84, 10, 80, -5); q.lineTo(20, -6); q.closePath(); });
  if (!rim) { g.fillStyle = '#ffe9a8'; g.beginPath(); g.moveTo(-14, 18); g.quadraticCurveTo(20, 20, 62, 11); g.quadraticCurveTo(78, 7, 78, 1); g.quadraticCurveTo(40, 10, -14, 18); g.fill(); if (jaw > 0.05) { g.fillStyle = '#8f1f3f'; g.beginPath(); g.moveTo(-8, -4); g.lineTo(76, -5); g.quadraticCurveTo(60, 6, 20, 6); g.fill(); disc(g, '#ff7f96', 40, -1, 25, 5.4); } for (const x of [70, 56, 42]) poly(g, '#ffffff', x - 4.4, -3, x, -11, x + 4.4, -3); }
  g.restore();
  const lens = (x, y, w, h, far) => {
    if (rim) { box(g, p.rim, x - 4, y - 4, w + 8, h + 8, 9); return; }
    const c = wild ? '#e8ff3f' : '#ff3f8f'; box(g, '#4a0f3c', x - 2, y - 2, w + 4, h + 4, 9); box(g, c, x, y, w, h, 7.5);
    if (wild) { box(g, '#1c1036', x + 3, y + 3, w - 6, h - 6, 5); for (let i = 0; i < 4; i++) box(g, c, x + 2, y + 4 + i * (h - 6) / 4, w - 4, 3); }
    else { g.save(); roundPath(g, x + 3.4, y + 3.4, w - 6.8, h - 6.8, 5); g.fillStyle = lin(g, 0, y, 0, y + h, '#2a1a6e', '#7a2fb8', '#ff6f6f', '#ffd23f'); g.fill(); g.clip(); if (!far) { disc(g, '#fff0a8', x + w * 0.62, y + h * 0.72, 6); line(g, 'rgba(255,255,255,.85)', 3.6, x + 5, y + h - 4, x + 15, y + 1); line(g, 'rgba(255,255,255,.6)', 1.8, x + 12, y + h - 3, x + 21, y + 2); } g.restore(); }
  };
  const gy = hurt ? -19 : 0; lens(31, -58 + gy, 20, 23, true);
  shape(lin(g, 0, -56, 0, 4, G[0], G[1], G[1], G[2]), q => { // skull, brow and that enormous grin
    q.moveTo(-32, -2); q.bezierCurveTo(-46, -22, -38, -50, -12, -55); q.quadraticCurveTo(6, -62, 20, -50); q.quadraticCurveTo(30, -38, 48, -36); q.lineTo(62, -37); q.quadraticCurveTo(71, -48, 83, -39); q.quadraticCurveTo(97, -29, 92, -14); q.quadraticCurveTo(88, -6, 74, -8); q.bezierCurveTo(56, -13, 44, -3, 26, -6); q.quadraticCurveTo(6, -9, -8, 4); q.quadraticCurveTo(-22, 10, -32, -2); q.closePath(); });
  if (rim) { if (!hurt) lens(-4, -62, 34, 28); miaStrawHat(g, p, o); return; }
  g.globalAlpha = 0.5; g.fillStyle = '#d6ffb0'; g.beginPath(); g.moveTo(34, -37); g.quadraticCurveTo(52, -34, 64, -35); g.quadraticCurveTo(74, -44, 84, -35); g.quadraticCurveTo(70, -37, 60, -30); g.quadraticCurveTo(46, -29, 34, -37); g.fill(); g.globalAlpha = 1;
  for (const [x, y, r] of [[-26, -30, 4], [-30, -18, 3.2], [-19, -40, 3.4], [44, -22, 2.4], [54, -26, 2.2], [36, -17, 2]]) disc(g, G[2], x, y, r, r * 0.75); // freckles
  [[78, 5], [67, 5.6], [55, 6], [43, 5.4], [31, 4.6]].forEach(([x, s], i) => { const y = [-8.5, -9.5, -7.5, -5.5, -6][i]; g.fillStyle = i === 2 ? '#ffd23f' : '#ffffff'; g.beginPath(); g.moveTo(x - s, y - 1); g.quadraticCurveTo(x - s * 0.6, y + s * 1.7, x, y + s * 2); g.quadraticCurveTo(x + s * 0.6, y + s * 1.7, x + s, y - 1); g.closePath(); g.fill(); g.strokeStyle = ink; g.lineWidth = 1.2; g.stroke(); });
  { const q = (t * 0.02) % 1; if (q < 0.25) star(g, 55, 0, Math.sin(q * 4 * Math.PI) * 8, '#fff8c0'); } // ting!
  g.strokeStyle = ink; g.lineWidth = 3; g.beginPath(); g.moveTo(-8, 4); g.quadraticCurveTo(-17, 2, -18, -9); g.stroke(); disc(g, 'rgba(255,110,130,.5)', -11, -9 - puff * 2, 9 + puff * 6, 6 + puff * 6);
  if (puff) { disc(g, G[1], 2, -7, 15 * puff + 6, 11 * puff + 4); disc(g, 'rgba(255,255,255,.35)', -2, -12, 6, 4); }
  disc(g, ink, 80, -36, 4, 3); disc(g, ink, 69, -38, 2.6, 2); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(55, -36); g.quadraticCurveTo(67, -52, 88, -35); g.quadraticCurveTo(94, -27, 88, -24); g.quadraticCurveTo(72, -34, 55, -28); g.quadraticCurveTo(51, -32, 55, -36); g.globalAlpha = 0.92; g.fill(); g.globalAlpha = 1; disc(g, '#9adfb0', 78, -36, 3.4, 2.2); // a dab of sunscreen
  if (hurt) { for (const [x, y, r] of [[9, -44, 13], [35, -45, 9.5]]) { disc(g, ink, x, y, r + 1.6, r + 3); disc(g, '#ffffff', x, y, r, r + 1.6); if (p.hurt) { disc(g, '#1c1036', x + 2, y + 1, 3.4); } else { g.strokeStyle = '#1c1036'; g.lineWidth = 2.4; g.beginPath(); for (let i = 0; i < 16; i++) { const a = i * 0.7 + t * 0.2, d = i / 16 * (r - 2); g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } g.stroke(); } } }
  line(g, wild ? '#e8ff3f' : '#ff3f8f', 5, 0, -50 + gy, -30, -42 + gy * 0.6); lens(-4, -62 + gy, 34, 28);
  miaStrawHat(g, p, o);
}
function miaStrawHat(g, p, o) {
  g.save(); g.translate(-15, -57 - (o.hurt ? 14 : 0)); g.rotate(-0.3 + (o.hurt ? Math.sin(o.t * 0.3) * 0.2 : 0));
  if (o.rim) { disc(g, p.rim, 0, 0, 34, 10); box(g, p.rim, -21, -28, 42, 30, 9); g.restore(); return; }
  disc(g, '#8a5a1f', 0, 1, 31, 8); disc(g, lin(g, 0, -7, 0, 8, '#fff0b0', '#e8b454'), 0, 0, 29.5, 6.8); g.fillStyle = lin(g, -18, 0, 18, 0, '#e8b454', '#fff0b0', '#e0a844'); g.beginPath(); g.moveTo(-18, 0); g.lineTo(-16, -20); g.quadraticCurveTo(0, -30, 16, -20); g.lineTo(18, 0); g.quadraticCurveTo(0, 5, -18, 0); g.fill(); g.fillStyle = p.rage ? '#2ff0e0' : '#ff4f86'; g.beginPath(); g.moveTo(-18, 0); g.lineTo(-17.2, -8); g.quadraticCurveTo(0, -3, 17.2, -8); g.lineTo(18, 0); g.quadraticCurveTo(0, 5, -18, 0); g.fill();
  g.strokeStyle = 'rgba(150,96,30,.5)'; g.lineWidth = 1.2; for (const y of [-13, -18]) { g.beginPath(); g.moveTo(-16.5, y); g.quadraticCurveTo(0, y + 5, 16.5, y); g.stroke(); }
  if (p.rage) { g.translate(11, -20); for (const [a, c] of [[-0.3, '#ff4fa3'], [0.25, '#2ff0e0'], [0.8, '#e8ff3f']]) { line(g, c, 4, 0, 0, Math.sin(a) * 24, -Math.cos(a) * 24); line(g, '#ffffff', 1.4, 0, 0, Math.sin(a) * 24, -Math.cos(a) * 24); } }
  g.restore();
}
function miaBossTalk(t) { // speech bubbles, warnings and, once he is really enjoying himself, a disco
  const b = boss, fight = gameState === 'bossFight' && bossIntroTimer <= 0 && b && b.alive && b.big, done = gameState === 'bossDefeated' && b && !usedPassNoPass[currentLevel];
  if (!fight && !done) return;
  if (fight && b.phase === 2) {
    const x = goalX - 420 - camera.x, y = 226 + Math.sin(t * 0.03) * 5; ctx.save(); ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 6; i++) { const a = Math.PI / 2 + Math.sin(t * 0.012 + i * 1.05) * 1.1, c = MIA_NEON[i], q = 780; ctx.fillStyle = lin(ctx, x, y, x + Math.cos(a) * q, y + Math.sin(a) * q, alphaHex(c, 0.30), alphaHex(c, 0)); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a - 0.07) * q, y + Math.sin(a - 0.07) * q); ctx.lineTo(x + Math.cos(a + 0.07) * q, y + Math.sin(a + 0.07) * q); ctx.fill(); } ctx.restore();
    line(ctx, '#8f7fe0', 3, x, 0, x, y - 34); putSprite(ctx, sprite('miaDisco', 90, 90, g => { disc(g, rad(g, -10, -12, 52, '#ffffff', '#b9c4ff', '#5a4ac0'), 0, 0, 36); g.save(); g.beginPath(); g.arc(0, 0, 36, 0, TAU); g.clip(); const r = seeded(5); for (let i = -5; i < 6; i++) for (let j = -5; j < 6; j++) { g.globalAlpha = r() * 0.75; box(g, MIA_NEON[Math.floor(r() * 6)], i * 9 * Math.cos(j * 0.18), j * 7.4, 7.6, 6, 1); } g.restore(); g.globalAlpha = 1; disc(g, 'rgba(255,255,255,.9)', -12, -14, 7, 5, -0.5); }), x, y); glow(ctx, x, y, 90, '#d6c9ff', 0.5);
  }
  if (fight && b.mode === 5) { const x = Math.max(goalX - 860, Math.min(goalX + 60, b.x + b.w / 2 + b.vx * Math.max(0, 65 - b.clock))) - camera.x; ctx.globalAlpha = 0.5 + 0.3 * Math.sin(b.clock * 0.5); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5; for (const r of [70, 42]) { ctx.beginPath(); ctx.ellipse(x, GROUND_Y + 5, r, r * 0.16, 0, 0, TAU); ctx.stroke(); } ctx.globalAlpha = 1; } // stand clear
  if (fight && b.mode === 2 && b.phase === 2 && b.clock > 40 && b.clock < MIA_TELL[2] + 58) { const d = player.x + 24 > b.x + b.w / 2 ? 1 : -1, x = d > 0 ? W - 70 : 70; if (Math.floor(b.clock / 7) % 2) { disc(ctx, '#ff3f6a', x, GROUND_Y - 70, 34); disc(ctx, '#ffffff', x, GROUND_Y - 70, 28); label('!', x, GROUND_Y - 53, 46, '#ff3f6a', { font: FD }); } }
  const list = done ? ['OK, OK. LIBRARY?'] : MIA_SAYS[b.mode || 'stroll']; if (!list || (b.mode === 0 && b.clock > 130)) return;
  const text = list[b.line % list.length], x0 = b.x + b.w / 2 - camera.x, y = Math.max(214, b.y - (b.mode === 5 ? 74 : 136)); ctx.font = '29px ' + FD; const w = ctx.measureText(text).width + 44, x = Math.max(w / 2 + 14, Math.min(W - w / 2 - 14, x0)), pop = b.mode === 0 || reducedMotion ? 1 : Math.min(1, b.clock / 6), hot = b.mode >= 1 && b.mode <= 4;
  ctx.save(); ctx.translate(x, y); ctx.scale(pop, pop); if (hot) ctx.rotate(Math.sin(b.clock * 0.6) * 0.025); ctx.globalAlpha = done ? Math.max(0, Math.min(1, (levelIntroTimer - 124) / 14)) : b.mode === 0 ? Math.min(1, b.clock / 8, (130 - b.clock) / 10) : 1;
  const tx = Math.max(-w / 2 + 30, Math.min(w / 2 - 30, x0 - x)); for (const [c, q] of [[MIA_INK, 5], [hot ? '#ffe14d' : '#ffffff', 0]]) { box(ctx, c, -w / 2 - q, -28 - q, w + q * 2, 52 + q * 2, 26 + q); poly(ctx, c, tx - 14 - q, 20, tx + 14 + q, 20, tx + 4, 42 + q * 1.6); } label(text, 0, 9, 29, hot ? '#c41230' : MIA_INK, { font: FD }); ctx.restore();
}
registerCity({
  id: 'miami', name: 'Miami, FL', short: 'Miami', subtitle: 'Planned Campus, Wynwood', airport: 'MIA',
  rows: [
    '000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000',
    '000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000',
    '000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000',
    '000000000000000R0000000000000000000000000000000006000000000000000000000000000000000000000000000000000000000000000000R000300000000000000000000000000000000000000000000',
    '000000000000000220000000000000000000000000000000222000000000000000000000000003000000000000000000000000000000000000022200000000000000000000000000000000000000000000000',
    '00000000000000000000000000000000000e0000000000000000000000000000000000300000222000300e0000000000000000000000000000000000000000000000000000000000000000000000000000000',
    '000000000000000000000033000000000000000000301110000000000000000000000111000000000000000000000000000000000000000000000000001111030000000000000000000000000000000000000',
    '000000000000000000000222200000000000000000001110000000000000000000000111003000000000000000000000000000000000000000000000001111000000e00000000000000000000000000000000',
    '0000000000000000000000000000000000000000000011100000000000000000300001110000000000000000000340000c300000000300000030000000111100000000000060c000000000000000000000000',
    '000000003000003000000000000000000300300000001110000000000000030000000111000000000000000022222222222203000000000000000000001111000000002222222200000000000000000000000',
    '000000022200000000000000003000000000000000001110000000000000000000000111088800000000000000000000000000000000000000000000001111000000000000000000000000000000000000000',
    '000000000000000000000000000000300000000000001110000000000000110000000111000088000000000000300R00300000000000000000000000001111000000030003000000000300000000000000500',
    '0000000000040000000704000000000000000000000011100c00000000001190v0000111000000000000000000000000000000000000000000900400001111000000000v000v0040000000000000000000000',
    '111111111111100111111111000011110000001111111111111110011111111111111111000000011111100111111111111111111000001111111111111111000111111111111111111111111111111111111',
    '111111111111100111111111000011110000001111111111111110011111111111111111000000011111100111111111111111111000001111111111111111000111111111111111111111111111111111111',
  ],
  checkpoints: [29, 39, 56, 79, 100, 111, 130],
  movers: [
    { c: 24, r: 13, w: 2, dc: 2, period: 240, look: 'surf' }, { c: 32, r: 13, w: 3, dc: 3, period: 340, look: 'lilo' },
    { c: 41, r: 12.9, w: 3, dr: -7.9, period: 480, look: 'jet' }, { c: 66, r: 12.9, w: 3, dr: -7.9, period: 480, look: 'cradle' },
    { c: 105, r: 13, w: 3, dc: 2, dr: -3, period: 360, look: 'girder' }, { c: 119, r: 12.9, w: 3, dr: -7.9, period: 500, look: 'girder' },
  ],
  drafts: [{ c: 81, r: 4, w: 2, h: 9 }],
  signs: [
    { c: 3.4, lines: ['WELCOME TO MIAMI', 'Sun, sea and murals'], w: 330 },
    { c: 17.4, lines: ['FLAMINGO FLOAT', 'Hop on. Hold on.'], w: 290 },
  ],
  state: { w0: 0, w1: 0, w2: 0, w3: 0, w4: 0, w5: 0, y0: 700, y1: 700, y2: 700, y3: 700, y4: 700, y5: 700, hide: 0, hole: 0 },
  start() { const s = this.state; for (let i = 0; i < 6; i++) { s['w' + i] = 0; s['y' + i] = 700; } s.hide = s.hole = 0; },
  tick() {
    const s = this.state, x = player.x + 24, y = player.y + 28;
    MIA_WALLS.forEach((m, i) => { // run past a wall and the colour goes on
      if (s['w' + i]) { if (s['w' + i] < 70) s['w' + i]++; }
      else if (!player.dead && x > m.x + 70 && x < m.x + m.w && (!m.board || y < m.y + 20)) {
        s['w' + i] = 1; s['y' + i] = y; playSound('splat');
        for (let n = 0; n < 16; n++) particles.push({ x, y, vx: Math.cos(n * 0.4) * (3 + n % 4), vy: Math.sin(n * 0.4) * (3 + n % 4) - 2, life: 34 + n, color: MIA_NEON[n % 6], size: 7 });
      }
    });
    const inside = x > MIA_TUNNEL[0] + 8 && x < MIA_TUNNEL[1] - 4 && y > 10 * T; s.hide = Math.max(0, Math.min(1, s.hide + (inside ? 0.08 : -0.08)));
    if (!s.hole && s.hide > 0.2 && x >= MIA_TUNNEL[1] - 4 && y > 10 * T) { s.hole = 1; playSound('crumble'); popText(MIA_TUNNEL[1] + 20, 10 * T, 'SHORTCUT!', '#aef5ff'); dust(MIA_TUNNEL[1], GROUND_Y - 30, 9, 4); }
  },
  sky(g) {
    g.fillStyle = lin(g, 0, 0, 0, MIA_SEA + 20, [0, '#1789cf'], [0.34, '#46bfe0'], [0.62, '#a9e6e2'], [0.84, '#ffe9c0'], [1, '#ffcf9d']); g.fillRect(0, 0, W, H);
    skyGlow(g, 1090, 250, 780, '#ffe6a0', 0.6);
    for (const [x, y, s, n] of [[230, 300, 0.9, 3], [640, 190, 0.6, 5], [1430, 380, 0.85, 8], [900, 430, 0.55, 11], [60, 470, 0.6, 14]]) { g.globalAlpha = 0.9; cumulus(g, x, y, s, '#ffffff', '#ffe0d0', n); } g.globalAlpha = 1;
    miaClouds(g, [[400, 520, 520, 14, '#fff3d8', 0.6], [1180, 560, 520, 13, '#ffe6c4', 0.7], [1300, 150, 400, 12, '#ffffff', 0.4]]);
  },
  layers: [
    { f: 0.001, live: miaHeavens },
    { f: 0.05, live: miaPlane },
    miaDayNight(0.1, 330, 530, miaBay),
    { f: 0.2, live: miaBoats },
    miaDayNight(0.26, 560, 240, miaKeys),
    { f: 0.5, y0: 210, h: 750, paint: miaMainStreet },
    { f: 0.5, live: miaBirds },
    { f: 0.5, live: miaHolograms },
  ],
  wash: ['rgba(255,240,220,0)', 'rgba(255,190,190,.08)'],
  get rim() { const c = Math.round(miaNight(camera.x) * 6) / 6, s = Math.round(miaDusk(camera.x) * 6) / 6; return miaMix(miaMix('#fffaf0', '#ffe3c4', s), '#c9f6ff', c); },
  get surface() { return miaAct(player.x) ? 'board' : 'sand'; }, // only the beach is sandy
  shadow: '#3a1560', spark: '#fff3b0', vignette: '#2a0b48', vignetteStrength: 0.42, dust: '#fff0dc',
  pit: ['#2fd6ff', '#0a0730'], pitPainter: miaPit, ambient: { color: '#fff3d0', n: 26, kind: 'mote' }, enamel: ['#8ff5ea', '#ff5fa2'],
  props: [
    ...MIA_WALLS.map((m, i) => miaWall(i)),
    { c: 94, w: 780, y: GROUND_Y, paint: miaStudio },
    { c: 156.5, w: 1160, y: GROUND_Y, paint: miaStringLights },
  ],
  decor: miaDecor,
  ground(g, x0, x1, y, r, h) { [miaPromenade, miaStreet, miaSite][miaAct(x0)](g, x0, x1, y, r, h); },
  platform: miaPlatform, mover: miaMover, crumble: miaCrumble, bouncer: miaBouncer, hazard: miaHazard, vent: miaVent, draft: miaDraft, sign: miaSign,
  over(t) { miaTidy(); miaTunnelFront(); miaBossTalk(t); },
  portrait(g) { // off-duty Scotty: dark glasses and a cap that has seen some painting
    g.translate(-13, 8); paintScottyHead(g, { hideEars: true });
    g.fillStyle = lin(g, -14, -42, 26, -18, '#ffffff', '#fff0dc', '#e8c9d8'); g.beginPath(); g.moveTo(-14, -17); g.bezierCurveTo(-16, -45, 20, -47, 25, -21); g.closePath(); g.fill();
    g.save(); g.clip(); for (const [x, y, q, c] of [[-6, -32, 7, '#ff4fa3'], [8, -38, 6, '#2fd0c8'], [16, -28, 6, '#ffd23f'], [0, -22, 4.5, '#7a3fd0']]) miaSplat(g, x, y, q, c, x + 20); g.restore();
    g.fillStyle = lin(g, 20, -24, 46, -16, '#ff6fae', '#d62f7c'); g.beginPath(); g.moveTo(6, -23); g.quadraticCurveTo(30, -30, 47, -20); g.quadraticCurveTo(48, -16, 42, -16.5); g.quadraticCurveTo(24, -20, 4, -17.5); g.closePath(); g.fill(); box(g, '#d62f7c', -15, -20.5, 24, 4.4, 2.2);
    g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(6.4, -17.6); g.lineTo(29, -16.6); g.quadraticCurveTo(29.6, -4.4, 19, -4); g.quadraticCurveTo(7, -4.4, 6.4, -17.6); g.fill();
    g.fillStyle = lin(g, 8, -17, 24, -5, '#1c1036', '#7a2fb8', '#ff7a5c'); g.beginPath(); g.moveTo(8.4, -15.8); g.lineTo(27, -15); g.quadraticCurveTo(27, -6.2, 18.8, -6); g.quadraticCurveTo(9, -6.6, 8.4, -15.8); g.fill(); line(g, '#ffffff', 1.8, 12, -13.4, 15.4, -8.4); line(g, '#ffffff', 2.6, 7, -15.6, -8, -17);
  },
  boss: { name: 'Spring Break', title: 'Professional Distraction', hp: 4, speed: 2.6, cooldown: 100, shotSpeed: 4.2, glow: '#aef6ff', guard: 290, paint: paintSpringBreak, projectile: miaShot, attack: miaBossAttack, update: miaBossUpdate, land: miaBossLand, stomped(b) { miaBossMode(b, 7); } },
});
