// ============================================================
// PITTSBURGH — snowy evening over the three rivers
// ============================================================
const PGH_RIVER = 700;
function pghSkyline(g, y, k) {
  const face = (x, w, a = k.lit, b = k.dark) => lin(g, x, 0, x + w, 0, b, b, a);
  const win = (x, yy, w, h, seed, lit = 0.5) => windowGrid(g, x, yy, w, h, { seed, lit, cw: 4, ch: 5, gx: 4, gy: 6, colors: k.win });
  const slab = (x, w, h, lit = 0.5) => { box(g, face(x, w), x, y - h, w, h); win(x + 4, y - h + 10, w - 8, h - 14, i32(x * 3 + h), lit); box(g, k.snow, x - 1, y - h - 3, w + 2, 4, 2); };
  const r = seeded(k.seed);
  for (let x = 280; x < 1500; x += 36 + r() * 24) slab(x, 34 + r() * 24, 50 + r() * 110, 0.4);
  slab(640, 92, 330, 0.55); // U.S. Steel Tower: the biggest, with notched corners
  box(g, k.dark, 640, y - 330, 8, 330); box(g, k.lit, 724, y - 330, 8, 330); box(g, '#9fb4e8', 652, y - 326, 68, 5);
  line(g, k.lit, 2.4, 676, y - 330, 676, y - 366); line(g, k.lit, 2.4, 700, y - 330, 700, y - 352);
  slab(760, 60, 262); // BNY Mellon Center with its mansard cap
  poly(g, k.lit, 760, y - 262, 772, y - 290, 808, y - 290, 820, y - 262); box(g, k.glow, 772, y - 290, 36, 3);
  // Gulf Tower: stepped pyramid that glows with the weather
  slab(850, 58, 226); for (let i = 0; i < 6; i++) box(g, i < 5 ? lin(g, 850, 0, 908, 0, '#d9793f', '#ffd98a') : '#fff3c8', 853 + i * 4.6, y - 232 - i * 8, 52 - i * 9.2, 9);
  glow(g, 879, y - 262, 80, '#ffab4d', 0.6);
  slab(560, 50, 236); poly(g, '#3f8f86', 560, y - 236, 585, y - 274, 610, y - 236); // Koppers' green copper roof
  // Fifth Avenue Place: tapering crown and mast
  slab(944, 62, 234); poly(g, k.lit, 944, y - 234, 975, y - 300, 1006, y - 234); poly(g, k.dark, 944, y - 234, 975, y - 300, 975, y - 234);
  line(g, '#e8edff', 2.6, 975, y - 298, 975, y - 366); disc(g, '#ff6a5a', 975, y - 367, 3.4); glow(g, 975, y - 367, 22, '#ff6a5a', 0.8);
  // PPG Place: the glass castle
  const spire = (sx, sw, sh, th) => poly(g, '#dfeaff', sx, y - sh, sx + sw / 2, y - sh - th, sx + sw, y - sh);
  const gx = 1040;
  box(g, lin(g, gx, 0, gx + 104, 0, '#4a5f9e', '#8fa9e0', '#c9dbff'), gx, y - 232, 104, 232);
  for (let i = 1; i < 13; i++) box(g, 'rgba(225,238,255,.35)', gx + i * 8, y - 232, 1.6, 232);
  for (let i = 1; i < 16; i++) box(g, 'rgba(30,40,90,.28)', gx, y - i * 14.5, 104, 2);
  for (let i = 0; i < 5; i++) spire(gx + 2 + i * 21, 14, 232, i % 4 ? 22 : 44);
  glow(g, gx + 52, y - 240, 110, '#bcd2ff', 0.45);
  box(g, lin(g, 1150, 0, 1200, 0, '#4a5f9e', '#a9c0ee'), 1150, y - 130, 58, 130); for (let i = 0; i < 4; i++) spire(1151 + i * 15, 11, 130, 18);
  slab(1236, 54, 196); slab(1300, 70, 150); slab(470, 60, 180); slab(400, 48, 140); slab(1392, 50, 176);
}
function cathedralOfLearning(g, x, y, s, k) {
  g.save(); g.translate(x, y); g.scale(s, s);
  for (const [w, h] of [[150, 90], [112, 170], [82, 250], [58, 306]]) {
    box(g, lin(g, -w / 2, 0, w / 2, 0, k.dark, k.dark, k.lit), -w / 2, -h, w, h);
    for (let i = 0; i <= Math.floor(w / 14); i++) { const px = -w / 2 + i * (w / Math.floor(w / 14)); poly(g, k.lit, px - 3, -h, px, -h - 15, px + 3, -h); }
    box(g, k.snow, -w / 2, -h - 2, w, 3);
  }
  windowGrid(g, -24, -296, 48, 290, { seed: 5, lit: 0.6, cw: 4, ch: 12, gx: 6, gy: 9, colors: k.win });
  windowGrid(g, -50, -160, 24, 150, { seed: 6, lit: 0.5, cw: 4, ch: 10, gx: 6, gy: 9, colors: k.win }); windowGrid(g, 28, -160, 24, 150, { seed: 7, lit: 0.5, cw: 4, ch: 10, gx: 6, gy: 9, colors: k.win });
  g.restore();
}
function sisterBridge(g, x, y, w, k, detail = 1) { // the Three Sisters: Aztec-gold suspension bridges
  const t0 = x + w * 0.2, t1 = x + w * 0.8, top = y - w * 0.2, deck = y - 8;
  g.strokeStyle = k; g.lineWidth = 5;
  const cable = [[x - w * 0.06, deck, t0, top, 0], [t0, top, t1, top, 1], [t1, top, x + w * 1.06, deck, 0]];
  for (const [ax, ay, bx, by, mid] of cable) {
    const cy = mid ? deck + w * 0.155 : deck + 2, cx = mid ? (ax + bx) / 2 : (ax === t1 ? ax + (bx - ax) * 0.42 : bx - (bx - ax) * 0.42);
    g.lineWidth = 5; g.beginPath(); g.moveTo(ax, ay); g.quadraticCurveTo(cx, cy, bx, by); g.stroke();
    for (let i = 1; i < (mid ? 24 : 9); i++) {
      const t = i / (mid ? 24 : 9), u = 1 - t, px = u * u * ax + 2 * u * t * cx + t * t * bx, py = u * u * ay + 2 * u * t * cy + t * t * by;
      line(g, k, 1.6, px, py, px, deck);
      if (detail) { glow(g, px, py, 11, '#fff0b8', 0.85); disc(g, '#fffbe6', px, py, 1.9); }
    }
  }
  box(g, k, x - w * 0.06, deck - 2, w * 1.12, 12);
  box(g, 'rgba(90,50,10,.4)', x - w * 0.06, deck + 6, w * 1.12, 4);
  for (const t of [t0, t1]) { box(g, k, t - 8, top - 10, 16, y - top + 34); box(g, 'rgba(255,245,200,.5)', t + 3, top - 10, 4, y - top + 20); box(g, '#f4f7ff', t - 10, top - 14, 20, 5, 2); box(g, '#4a4a68', t - 16, y + 14, 32, 40); box(g, '#e6ecff', t - 17, y + 11, 34, 5, 2); }
}
function rowHouse(g, x, y, w, h, brick, seed, glowC) {
  const r = seeded(seed + 2);
  box(g, lin(g, x, 0, x + w, 0, brick[0], brick[1]), x, y - h, w, h);
  for (let j = 0; j * 9 < h; j++) box(g, 'rgba(0,0,0,.10)', x, y - h + j * 9, w, 1.5);
  poly(g, '#3a3358', x - 7, y - h, x + w / 2, y - h - 40, x + w + 7, y - h);
  poly(g, '#f3f6ff', x - 9, y - h + 2, x + w / 2, y - h - 44, x + w + 9, y - h + 2, x + w + 5, y - h - 6, x + w / 2, y - h - 29, x - 5, y - h - 6);
  box(g, '#5a4668', x + w * 0.7, y - h - 48, 12, 32); box(g, '#fff', x + w * 0.7 - 2, y - h - 51, 16, 5, 2);
  for (let j = 0; j < Math.floor((h - 50) / 44) + 1; j++) for (let i = 0; i < 2; i++) {
    const wx = x + w * (0.2 + i * 0.38), wy = y - h + 16 + j * 44, lit = r() < 0.72;
    if (lit) glow(g, wx + 9, wy + 13, 32, glowC, 0.5);
    box(g, '#f0e6e0', wx - 3, wy - 3, 24, 32); box(g, lit ? glowC : '#4b4a72', wx, wy, 18, 26); box(g, 'rgba(60,40,60,.6)', wx + 8, wy, 2, 26); box(g, 'rgba(60,40,60,.6)', wx, wy + 12, 18, 2); box(g, '#fff', wx - 4, wy + 28, 26, 4, 2);
  }
}
function hamerschlag(g, x, y, k) { // Hamerschlag Hall, CMU's landmark
  const b = lin(g, x, 0, x + 380, 0, '#7a5f86', '#c2a08f');
  box(g, b, x, y - 118, 380, 118); box(g, '#f5f8ff', x - 5, y - 124, 390, 7, 3);
  poly(g, b, x + 110, y - 118, x + 190, y - 168, x + 270, y - 118); poly(g, '#f5f8ff', x + 104, y - 118, x + 190, y - 175, x + 276, y - 118, x + 264, y - 118, x + 190, y - 164, x + 116, y - 118);
  box(g, lin(g, x + 158, 0, x + 222, 0, '#6b5480', '#d2b09a'), x + 160, y - 232, 60, 76);
  for (let i = 0; i < 6; i++) box(g, k.glow, x + 165 + i * 9, y - 222, 5, 40, 2);
  g.fillStyle = lin(g, x + 155, 0, x + 225, 0, '#4d6f86', '#8fc0c0'); g.beginPath(); g.moveTo(x + 153, y - 232); g.quadraticCurveTo(x + 190, y - 286, x + 227, y - 232); g.fill();
  g.fillStyle = '#f5f8ff'; g.beginPath(); g.moveTo(x + 166, y - 247); g.quadraticCurveTo(x + 190, y - 276, x + 214, y - 247); g.quadraticCurveTo(x + 190, y - 256, x + 166, y - 247); g.fill();
  line(g, '#d9c9b8', 3, x + 190, y - 262, x + 190, y - 288);
  g.fillStyle = '#4a3a62'; g.beginPath(); g.arc(x + 190, y - 78, 40, Math.PI, 0); g.lineTo(x + 230, y); g.lineTo(x + 150, y); g.fill();
  glow(g, x + 190, y - 50, 80, k.glow, 0.6); g.fillStyle = k.glow; g.beginPath(); g.arc(x + 190, y - 76, 30, Math.PI, 0); g.lineTo(x + 220, y); g.lineTo(x + 160, y); g.fill();
  for (let i = -1; i <= 1; i++) box(g, '#5a4668', x + 188 + i * 18, y - 106, 3, 106);
  for (const i of [0, 1, 6, 7]) { const wx = x + 20 + i * 45; glow(g, wx + 11, y - 62, 34, k.glow, 0.45); g.fillStyle = k.glow; g.beginPath(); g.arc(wx + 11, y - 82, 11, Math.PI, 0); g.lineTo(wx + 22, y - 32); g.lineTo(wx, y - 32); g.fill(); box(g, '#6b5480', wx + 9.5, y - 92, 2.5, 60); }
}
function theFence(g, x, y) { // the Fence, freshly painted
  const cols = ['#c41230', '#f2f4ff', '#2d7a4a', '#c41230', '#f2f4ff'];
  for (let i = 0; i < 6; i++) box(g, cols[i % 5], x + i * 40, y - 50, 11, 50, 3);
  box(g, '#c41230', x - 8, y - 46, 227, 12, 5); box(g, '#f2f4ff', x - 8, y - 26, 227, 11, 5);
  box(g, '#fff', x - 9, y - 50, 229, 5, 2.5);
}
function walkingToTheSky(g, x, y) { // the leaning pole with people striding up it
  const tx = x + 74, ty = y - 330;
  line(g, '#b9c6e0', 7, x, y, tx, ty); line(g, '#ffffff', 2, x + 2, y, tx + 2, ty);
  const cols = ['#e8505b', '#4fa3d9', '#f2c14e', '#6fc08b', '#e8e8f4', '#b07ad0'];
  for (let i = 0; i < 6; i++) {
    const t = 0.18 + i * 0.145, px = x + 74 * t, py = y - 330 * t;
    disc(g, '#f3cfae', px - 9, py - 30, 4.6); box(g, cols[i], px - 14, py - 25, 10, 15, 4);
    line(g, '#3a3358', 3.4, px - 10, py - 11, px - 14, py - 1); line(g, '#3a3358', 3.4, px - 8, py - 11, px - 2, py - 2);
  }
}
function bareTree(g, x, y, s, color, seed) {
  const r = seeded(seed + 9);
  const branch = (bx, by, a, l, d) => {
    const ex = bx + Math.cos(a) * l, ey = by + Math.sin(a) * l;
    line(g, color, d * 1.7 * s, bx, by, ex, ey);
    if (d < 4) line(g, 'rgba(255,255,255,.85)', d * 0.7 * s, bx, by - d * 0.7 * s, ex, ey - d * 0.7 * s);
    if (d > 0.9) for (let i = 0; i < 3; i++) branch(bx + (ex - bx) * (0.6 + i * 0.2), by + (ey - by) * (0.6 + i * 0.2), a + (r() - 0.5) * 1.5, l * (0.55 + r() * 0.2), d * 0.62);
  };
  branch(x, y, -Math.PI / 2, 56 * s, 6);
}
registerCity({
  id: 'pittsburgh', name: 'Pittsburgh, PA', short: 'Pittsburgh', subtitle: 'CMU Main Campus', airport: 'PIT',
  rows: [
    '000000000000000000000000000000000000000000000000000000000000000000000000000',
    '000000000000000000000000000000000000000000000000000000000000000000000000000',
    '000000000000000000000000000000000000000000000000000000000000000000000000000',
    '000000000000000000030000000000000000000000030000000000000000300000000000000',
    '000000000000000002220000000000000000000002220000000000000022200000000000000',
    '000000000030000000000000003000000003000000000000030000000000000000000000000',
    '000000002222000000000000022200000022200000000000222000000000000000000000000',
    '000000000000000000030000000000000000000000030000000000030000000000000000000',
    '000000000000000002220000000000000000000002220000000000222000000000000000000',
    '000030000000000000000000000000000000000000000000000000000000000000000000000',
    '002222000000000000000000000000000000600000000000000000000000000300000000000',
    '000000000004000000000004000004000002220004000000040000040000022200000000050',
    '000000000000000000000000000000000000000000000000000000000000000000000400000',
    '111111110011110011001111110010011111100110011100111111100110111111111111111',
    '111111110011110011001111110010011111100110011100111111100110111111111111111',
  ],
  sky(g) {
    g.fillStyle = lin(g, 0, 0, 0, PGH_RIVER, [0, '#141a4a'], [0.35, '#38397f'], [0.62, '#7a5ba0'], [0.84, '#d98a92'], [1, '#ffc996']);
    g.fillRect(0, 0, W, H);
    const r = seeded(8);
    for (let i = 0; i < 80; i++) { g.globalAlpha = 0.2 + r() * 0.6; disc(g, '#fff', r() * W, r() * 280, 0.6 + r() * 1.2); } g.globalAlpha = 1;
    skyGlow(g, 830, 640, 820, '#ff9a5a', 0.55);
    skyGlow(g, 1290, 170, 380, '#b8c8ff', 0.6); disc(g, '#f4f6ff', 1290, 170, 42); g.globalAlpha = 0.25; disc(g, '#a9b4dd', 1278, 160, 9); disc(g, '#a9b4dd', 1303, 181, 13); disc(g, '#a9b4dd', 1306, 152, 5); g.globalAlpha = 1;
    for (const [x, y, w, h, c, a] of [[300, 210, 460, 34, '#5a539c', 0.7], [900, 280, 520, 30, '#7a62aa', 0.55], [1420, 330, 420, 28, '#8f6eac', 0.6], [500, 390, 460, 22, '#c487a6', 0.45], [1150, 450, 420, 18, '#e9a39d', 0.45], [100, 470, 380, 20, '#cf8ea4', 0.45]]) streakCloud(g, x, y, w, h, c, a);
  },
  layers: [
    { f: 0.05, y0: 440, h: 290, paint(g, w) {
      const a = ridge(620, 46, 33, 1.3);
      hillPath(g, a, w, 730); g.fillStyle = lin(g, 0, 560, 0, 720, '#6d5b9c', '#a87aa4'); g.fill();
      const r = seeded(14); for (let i = 0; i < 260; i++) { const x = r() * w; g.globalAlpha = 0.5 + r() * 0.5; disc(g, '#ffd9a0', x, a(x) + 5 + r() * 80, 1.4); } g.globalAlpha = 1;
      haze(g, w, 560, 730, alphaHex('#e59a98', 0.12), alphaHex('#ffb98e', 0.55));
    } },
    { f: 0.12, y0: 280, h: 580, paint(g, w) {
      const k = { lit: '#8f82c8', dark: '#3b3673', win: ['#ffe2a0', '#ffd27a', '#fff3d2', '#bcd2ff'], snow: '#eef2ff', glow: '#ffd98a', seed: 15 };
      cathedralOfLearning(g, 1690, PGH_RIVER, 0.92, k);
      g.save(); g.translate(60, 0); pghSkyline(g, PGH_RIVER, k); g.restore();
      const r = seeded(19);
      for (const [a, b] of [[-20, 330], [1560, w]]) for (let x = a; x < b; x += 50) if (Math.abs(x - 1690) > 100) { const h = 40 + r() * 80; box(g, lin(g, x, 0, x + 46, 0, k.dark, k.lit), x, PGH_RIVER - h, 46, h); box(g, k.snow, x - 1, PGH_RIVER - h - 3, 48, 4, 2); windowGrid(g, x + 4, PGH_RIVER - h + 8, 38, h - 10, { seed: i32(x) + 2, lit: 0.5, cw: 4, ch: 5, gx: 4, gy: 6, colors: k.win }); }
      haze(g, w, 400, PGH_RIVER, alphaHex('#d98a92', 0), alphaHex('#d98a92', 0.1), alphaHex('#ffb98e', 0.46));
      const mirror = reflect(g, PGH_RIVER, 0.45, 0.5);
      g.fillStyle = lin(g, 0, PGH_RIVER, 0, 860, '#d58f9d', '#6c5597', '#2f2c66'); g.fillRect(0, PGH_RIVER, w, 160);
      mirror();
      for (let i = 0; i < 260; i++) { const y = PGH_RIVER + 3 + Math.pow(r(), 1.4) * 150; g.globalAlpha = 0.08 + r() * 0.22; box(g, r() > 0.45 ? '#ffe0c0' : '#2a2760', r() * w, y, 16 + r() * 70, 1.5 + (y - PGH_RIVER) * 0.012); } g.globalAlpha = 1;
    } },
    { f: 0.12, live(x0, t) { // lights shivering on the river
      const r = seeded(29);
      for (let i = 0; i < 46; i++) { const x = r() * 1900 + x0, y = PGH_RIVER + 6 + r() * 120, a = Math.sin(t * (0.02 + r() * 0.04) + r() * TAU); if (a < 0) continue; ctx.globalAlpha = a * 0.6; ctx.fillStyle = i % 4 ? '#ffd98a' : '#bcd2ff'; ctx.fillRect(x, y, 12 + (i % 5) * 7, 2.2); }
      ctx.globalAlpha = 1;
    } },
    { f: 0.24, y0: 500, h: 400, paint(g, w) {
      for (const [x, bw] of [[120, 620], [1010, 620], [1900, 620]]) sisterBridge(g, x, 786, bw, '#f2b632');
      haze(g, w, 520, 860, alphaHex('#c58aa0', 0.18), alphaHex('#8a6aa0', 0.22));
    } },
    { f: 0.4, y0: 520, h: 440, paint(g, w) { // Mount Washington slope with the incline track
      const a = x => 800 - 150 * Math.exp(-Math.pow((x - 260) / 300, 2)) - 120 * Math.exp(-Math.pow((x - 2350) / 330, 2)) - 8 * Math.sin(x * 0.02);
      hillPath(g, a, w, 960); g.fillStyle = lin(g, 0, 640, 0, 880, '#b7b9e4', '#6a63a4'); g.fill();
      g.save(); g.clip(); const r = seeded(23); for (let i = 0; i < 200; i++) { const x = r() * w; g.globalAlpha = 0.5; poly(g, '#5b5593', x, a(x) + 4 + r() * 90, x + 5, a(x) + 26 + r() * 90, x - 5, a(x) + 26 + r() * 90); } g.restore(); g.globalAlpha = 1;
      line(g, '#4a4480', 9, 330, 668, 590, 806); line(g, '#cfd5f7', 2.4, 330, 663, 590, 801); line(g, '#cfd5f7', 2.4, 330, 671, 590, 809);
      for (let i = 0; i < 7; i++) line(g, '#4a4480', 5, 360 + i * 36, 686 + i * 19, 360 + i * 36, 830);
      box(g, '#8a3a4a', 292, 628, 56, 42); poly(g, '#f4f7ff', 284, 630, 320, 604, 356, 630); box(g, '#ffd98a', 304, 642, 12, 14); box(g, '#ffd98a', 324, 642, 12, 14);
      for (let i = 0; i < 22; i++) { const x = r() * w; if (x > 280 && x < 620) continue; bareTree(g, x, a(x) + 6, 0.42 + r() * 0.25, '#544c86', i); }
      haze(g, w, 640, 960, alphaHex('#a58ab8', 0.1), alphaHex('#5a4f90', 0.25));
    } },
    { f: 0.4, live(x0, t) { // the incline car climbing and descending
      const p = 0.5 - 0.5 * Math.cos(t * 0.006), x = 360 + p * 200 + x0, y = 676 + p * 106;
      if (x > -80 && x < W + 80) { box(ctx, '#c41230', x - 24, y - 30, 48, 28, 5); box(ctx, '#fff', x - 26, y - 34, 52, 6, 3); for (let i = 0; i < 3; i++) box(ctx, '#ffe3a0', x - 18 + i * 13, y - 23, 9, 11); glow(ctx, x, y - 16, 50, '#ffd27a', 0.4); }
    } },
    { f: 0.6, y0: 460, h: 500, paint(g, w) {
      const y = 838, k = { glow: '#ffd27a' };
      hamerschlag(g, 1130, y, k);
      walkingToTheSky(g, 1660, y); theFence(g, 860, y);
      const bricks = [['#6b3f5c', '#b0625f'], ['#5d4272', '#9a6a86'], ['#74465a', '#c07a62'], ['#4f3f74', '#8a6f9a']];
      let i = 0;
      for (const [x, n] of [[30, 5], [2000, 6], [2860, 6]]) for (let j = 0; j < n; j++, i++) rowHouse(g, x + j * 92, y, 84, 116 + (i * 37 % 60), bricks[i % 4], i, k.glow);
      for (const [x, s] of [[560, 1.25], [760, 1.0], [1580, 1.15], [1860, 1.2], [2700, 1.3], [3500, 1.1]]) bareTree(g, x, y, s, '#3d3565', x);
      for (const x of [650, 1090, 1540, 1950, 2620, 2820]) lampPost(g, x, y, 128, '#2e2a55', '#ffd98a');
      g.fillStyle = lin(g, 0, 826, 0, 960, '#dfe5ff', '#6a66a8', '#2a2658'); g.beginPath(); g.moveTo(0, 960); for (let x = 0; x <= w; x += 30) g.lineTo(x, 828 + Math.sin(x * 0.021) * 5); g.lineTo(w, 960); g.fill();
    } },
  ],
  wash: ['rgba(190,170,230,.05)', 'rgba(255,205,190,.13)'],
  rim: '#dbe4ff', shadow: '#231f52', spark: '#ffffff', vignette: '#0d0b30',
  pit: ['#8b7bd6', '#0b0820'],
  ambient: { color: '#ffffff', n: 130, kind: 'snow' },
  vignetteStrength: 0.58, dust: '#ffffff', enamel: ['#f1f3ff', '#8790dc'],
  ground(g, x0, x1, y, r, h) {
    g.save(); roundPath(g, x0, y, x1 - x0, h, 8); g.clip();
    box(g, lin(g, 0, y, 0, y + h - 40, '#8d5a72', '#66406a', '#352a58'), x0, y, x1 - x0, h);
    for (let j = 0; j < (h - 46) / 15; j++) for (let x = x0 - (j % 2) * 24; x < x1; x += 48) { const v = r(); g.globalAlpha = 0.2; box(g, v > 0.6 ? '#e59a8a' : v > 0.3 ? '#4b3568' : '#a86a78', x + 1.5, y + 46 + j * 15, 45, 12, 2); } g.globalAlpha = 1;
    box(g, lin(g, 0, y + 12, 0, y + 42, '#7d86b8', '#454a80'), x0, y + 12, x1 - x0, 28); box(g, 'rgba(230,238,255,.6)', x0, y + 15, x1 - x0, 2); box(g, 'rgba(20,18,50,.5)', x0, y + 38, x1 - x0, 4);
    for (let x = x0 + 16; x < x1; x += 32) { disc(g, '#2c2f60', x, y + 29.5, 4); disc(g, '#b9c3ec', x - 0.8, y + 28.4, 2.7); }
    for (const [a, b] of [[x0, x0 + 26], [x1, x1 - 26]]) { g.fillStyle = lin(g, a, 0, b, 0, 'rgba(15,12,45,.55)', 'rgba(15,12,45,0)'); g.fillRect(Math.min(a, b), y, 26, h); }
    g.restore();
    snowCap(g, x0, x1, y, i32(x0) + 4, 17);
  },
  platform(g, x0, x1, y) {
    const w = x1 - x0;
    box(g, 'rgba(40,30,80,.72)', x0 + 4, y + 12, w - 8, 44);
    g.strokeStyle = '#f2b632'; g.lineWidth = 7;
    for (let x = x0; x < x1; x += 64) { g.beginPath(); g.moveTo(x + 6, y + 16); g.lineTo(x + 58, y + 54); g.moveTo(x + 58, y + 16); g.lineTo(x + 6, y + 54); g.stroke(); disc(g, '#ffd977', x + 32, y + 35, 8); disc(g, '#a86f12', x + 32, y + 35, 3); }
    for (let x = x0; x <= x1; x += 64) { const px = Math.min(Math.max(x, x0 + 5), x1 - 5); box(g, '#dfa022', px - 5, y + 8, 10, 50); }
    box(g, lin(g, 0, y, 0, y + 18, '#ffe08a', '#e3a21f'), x0, y, w, 17, 3); box(g, lin(g, 0, y + 50, 0, y + 64, '#ffd365', '#b9790f'), x0, y + 50, w, 14, 3); box(g, 'rgba(90,50,0,.35)', x0, y + 15, w, 3);
    for (let x = x0 + 16; x < x1; x += 32) { disc(g, '#9c6810', x, y + 57, 3); disc(g, '#ffe9b0', x - 0.7, y + 56.2, 1.8); }
    snowCap(g, x0, x1, y, i32(x0 + y) + 9, 11);
  },
  portrait(g) { // Scotty on this city's coins
    g.translate(-13, 8); paintScottyHead(g, { hideEars: true });
    g.fillStyle = lin(g, -10, -40, 20, -16, '#fff0a0', '#ffc21f', '#e08e00'); g.beginPath(); g.moveTo(-14, -17); g.bezierCurveTo(-14, -46, 24, -46, 25, -19); g.closePath(); g.fill();
    box(g, '#ffd34d', 2, -41, 7, 23, 3.5); box(g, lin(g, 0, -21, 0, -14, '#ffe27a', '#d98500'), -17, -21, 51, 6.4, 3.2); disc(g, '#c41230', 14, -27, 4.6); g.fillStyle = '#fff'; g.font = '6px ' + FD; g.textAlign = 'center'; g.fillText('C', 14, -25); g.textAlign = 'left';
  },
  boss: {
    name: 'Mike Trick', title: 'The Dean', hp: 5, speed: 3.5, cooldown: 90, shotSpeed: 4.5, glow: '#ffd24d',
    paint: paintDean,
    projectile(g, p) {
      g.rotate(frameCount * 0.13); box(g, '#7a5a1c', -18, -8.6, 36, 17.2, 7); box(g, lin(g, 0, -8, 0, 8, '#fffbe8', '#f0d9a0'), -16.5, -7, 33, 14, 6); disc(g, '#d9b86a', 15, 0, 2.6, 6); box(g, '#c41230', -4, -8.4, 7, 16.8, 2); disc(g, '#ffd24d', -0.5, 0, 4);
    },
  },
});

function paintDean(g, p) { // the Dean: robes, mortarboard, white goatee and ceremonial mace
  bossLegs(g, p, '#16141f', '#0f0e16', 11, 12); g.translate(0, -p.hop);
  const sway = Math.sin(p.t * 0.12) * 4;
  const robe = () => { g.beginPath(); g.moveTo(-42 + sway, -12); g.quadraticCurveTo(-34, -60, -21, -80); g.lineTo(21, -80); g.quadraticCurveTo(34, -60, 42 + sway, -12); g.quadraticCurveTo(20, -4, 0, -12); g.quadraticCurveTo(-22, -4, -42 + sway, -12); g.closePath(); };
  g.strokeStyle = p.rim; g.lineWidth = 5; robe(); g.stroke(); robe(); g.fillStyle = lin(g, -40, 0, 40, 0, '#1c1a2a', '#3a374f', '#201d30'); g.fill();
  poly(g, '#c41230', -9, -80, 9, -80, 15 + sway * 0.5, -10, -15 + sway * 0.5, -10); poly(g, 'rgba(0,0,0,.2)', 0, -80, 9, -80, 15 + sway * 0.5, -10, 0, -11);
  line(g, '#ffd24d', 3.4, -9, -80, -15 + sway * 0.5, -11); line(g, '#ffd24d', 3.4, 9, -80, 15 + sway * 0.5, -11);
  for (const m of [-1, 1]) for (let i = 0; i < 3; i++) box(g, '#ffd24d', m * 26 - 7 + m * i * 1.5, -56 + i * 10, 14, 4, 2);
  bossFace(g, p, 2, -102, '#e8bd94', '#bd875f', 23, 25);
  g.fillStyle = '#e9ebf3'; for (const m of [-1, 1]) { g.beginPath(); g.ellipse(2 + m * 21, -103, 5, 12, 0, 0, TAU); g.fill(); }
  bossEyes(g, p, 6, -104, 9.4); brows(g, p, 6, -114, 9, '#d3d6e2', 4.4);
  g.fillStyle = lin(g, 0, -92, 0, -62, '#ffffff', '#cfd4e4'); g.beginPath(); g.moveTo(-6, -90); g.quadraticCurveTo(6, -98, 19, -90); g.quadraticCurveTo(17, -78, 12, -68); g.lineTo(7, -60); g.lineTo(1, -68); g.quadraticCurveTo(-4, -78, -6, -90); g.fill(); line(g, '#8a4a34', 2.6, 1, -84, 7, -82, 13, -85);
  poly(g, p.rim, -36, -127, 4, -143, 44, -127, 4, -111); box(g, '#1c1a2a', -17, -128, 40, 13, 4); poly(g, lin(g, -30, 0, 40, 0, '#2a2740', '#4c4868'), -32, -127, 4, -140, 40, -127, 4, -114);
  g.strokeStyle = '#ffd24d'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(4, -127); g.quadraticCurveTo(-20, -126, -27, -116); g.lineTo(-28 + Math.sin(p.t * 0.12) * 4, -100); g.stroke(); box(g, '#ffd24d', -31 + Math.sin(p.t * 0.12) * 4, -102, 7, 13, 2);
  g.save(); g.translate(-28, -64); g.rotate(0.12 - p.charge * 0.85); line(g, '#3a374f', 14, 0, 0, -8, 24); line(g, '#a8741c', 6.5, -10, 54, -10, -48); line(g, '#ffe28a', 2, -11.5, 52, -11.5, -46); disc(g, p.rim, -10, -54, 14); disc(g, rad(g, -14, -58, 17, '#fff3c0', '#ffc93c', '#a8741c'), -10, -54, 12); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; disc(g, '#ffe28a', -10 + Math.cos(a) * 13, -54 + Math.sin(a) * 13, 3.2); } disc(g, '#c41230', -10, -54, 4.6); disc(g, '#e8bd94', -9, 28, 6.4); if (p.charge) glow(g, -10, -54, 44, '#fff0a8', p.charge * 0.8); g.restore();
  g.save(); g.translate(28, -66); g.rotate(-0.5 - Math.sin(p.t * 0.12) * 0.12); line(g, '#3a374f', 15, 0, 0, 3, 26); disc(g, '#e8bd94', 3, 32, 6.4); g.restore();
}
