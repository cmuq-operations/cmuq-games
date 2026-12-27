// ============================================================
// PITTSBURGH: the homecoming. A snowy night in four acts: the city and its bridges, the campus
// steam tunnels, the Cut and the Pausch Bridge, then the Dean, waiting in front of Hamerschlag Hall.
// ============================================================
const PGH_RIVER = 700;
// Where each act begins, in tiles
const PGH = { cliff: 23, river: 29, hollow: 54, tunnel: 60, shaft: 95, cut: 99, dig: 113, hall: 120, bridge: 124, gates: 146, arena: 153 };
function pghZone(x) { // which act a world position belongs to
  const c = x / T;
  return c < PGH.cliff ? 'street' : c < PGH.river ? 'cliff' : c < PGH.hollow ? 'river' : c < PGH.tunnel ? 'street' : c < PGH.cut ? 'tunnel' : c < PGH.bridge ? 'cut' : c < PGH.gates ? 'bridge' : c < PGH.arena ? 'cut' : 'arena';
}
function pghSeed(x) { return Math.floor(Math.abs(x)) + 1; }
function pghAt(g) { return g.getTransform().e / renderScale + camera.x; } // world x of the machine being drawn
const PGH_LIGHT = { lit: '#8f82c8', dark: '#3b3673', win: ['#ffe2a0', '#ffd27a', '#fff3d2', '#bcd2ff'], snow: '#eef2ff', glow: '#ffd98a', seed: 15 };
function pghSnowLine(g, x0, x1, y, t = 7) { // a soft quilt of snow on a ledge or roof
  g.fillStyle = lin(g, 0, y - t, 0, y + t * 0.6, '#ffffff', '#cdd7f7'); g.beginPath(); g.moveTo(x0 - 3, y + 1);
  g.quadraticCurveTo(x0 - 2, y - t, x0 + t, y - t); g.lineTo(x1 - t, y - t); g.quadraticCurveTo(x1 + 2, y - t, x1 + 3, y + 1);
  for (let x = x1; x > x0; x -= 26) g.quadraticCurveTo(x - 13, y + t * 0.8, Math.max(x0 - 3, x - 26), y + 1);
  g.closePath(); g.fill();
}
function pghLamp(g, x, y, h, color = '#241f49', light = '#ffd98a') { // a globe lamp with a cap of snow
  box(g, color, x - 3, y - h, 6, h, 2); box(g, color, x - 9, y - 9, 18, 9, 3); box(g, color, x - 6, y - h * 0.55, 12, 5, 2); box(g, 'rgba(210,220,255,.4)', x + 1, y - h, 1.6, h);
  glow(g, x, y - h - 9, 62, light, 0.55); disc(g, '#fff6dc', x, y - h - 9, 11); disc(g, light, x, y - h - 7, 8.5); poly(g, color, x - 9, y - h - 1, x + 9, y - h - 1, x + 5, y - h + 6, x - 5, y - h + 6);
  g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, y - h - 17, 10, 6, 0, Math.PI, 0); g.fill();
}
function pghPine(g, x, y, h, dark = '#2a3a66', lit = '#48598f') { // a snow-laden pine
  box(g, '#2a2344', x - h * 0.03, y - h * 0.16, h * 0.06, h * 0.16);
  for (let i = 0; i < 4; i++) {
    const w = h * (0.27 - i * 0.055), a = y - h * (0.1 + i * 0.21), b = a - h * 0.34;
    poly(g, dark, x - w, a, x, b, x + w, a); poly(g, lit, x + w * 0.1, a, x, b, x + w, a);
    g.fillStyle = '#eef3ff'; g.beginPath(); g.moveTo(x, b - 2); g.quadraticCurveTo(x + w * 0.45, a - h * 0.14, x + w * 0.86, a - h * 0.03); g.quadraticCurveTo(x + w * 0.4, a - h * 0.07, x + w * 0.2, a - h * 0.12); g.quadraticCurveTo(x - w * 0.1, a - h * 0.05, x - w * 0.62, a - h * 0.05); g.quadraticCurveTo(x - w * 0.3, a - h * 0.14, x, b - 2); g.fill();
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
// ---- The distant city ----------------------------------------
function pghSkyline(g, y, k) {
  const face = (x, w, a = k.lit, b = k.dark) => lin(g, x, 0, x + w, 0, b, b, a);
  const win = (x, yy, w, h, seed, lit = 0.5) => windowGrid(g, x, yy, w, h, { seed, lit, cw: 4, ch: 5, gx: 4, gy: 6, colors: k.win });
  const slab = (x, w, h, lit = 0.5) => { box(g, face(x, w), x, y - h, w, h); win(x + 4, y - h + 10, w - 8, h - 14, pghSeed(x * 3 + h), lit); box(g, k.snow, x - 1, y - h - 3, w + 2, 4, 2); };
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
function cathedralOfLearning(g, x, y, s, k) { // Oakland's Gothic skyscraper, stepping up floor by floor
  g.save(); g.translate(x, y); g.scale(s, s);
  for (const [w, h] of [[176, 62], [150, 104], [118, 178], [86, 256], [60, 312]]) {
    box(g, lin(g, -w / 2, 0, w / 2, 0, k.dark, k.dark, k.lit), -w / 2, -h, w, h);
    const n = Math.floor(w / 14);
    for (let i = 0; i <= n; i++) { const px = -w / 2 + i * (w / n); box(g, i / n > 0.5 ? 'rgba(190,180,240,.28)' : 'rgba(20,18,60,.25)', px - 1, -h, 2, h); poly(g, k.lit, px - 3, -h, px, -h - 15, px + 3, -h); }
    box(g, k.snow, -w / 2, -h - 2, w, 3);
  }
  windowGrid(g, -25, -302, 50, 296, { seed: 5, lit: 0.62, cw: 4, ch: 12, gx: 6, gy: 9, colors: k.win });
  for (const m of [-54, 32]) windowGrid(g, m, -168, 24, 158, { seed: 60 + m, lit: 0.5, cw: 4, ch: 10, gx: 6, gy: 9, colors: k.win });
  for (const m of [-85, 60]) windowGrid(g, m, -58, 24, 50, { seed: 90 + m, lit: 0.6, cw: 4, ch: 8, gx: 6, gy: 7, colors: k.win });
  g.fillStyle = k.glow; for (const m of [-14, 0, 14]) { g.beginPath(); g.arc(m, -20, 5, Math.PI, 0); g.lineTo(m + 5, 0); g.lineTo(m - 5, 0); g.fill(); }
  g.restore();
}
function pghChapel(g, x, y, s, k) { // a slim French Gothic chapel with its needle spire
  g.save(); g.translate(x, y); g.scale(s, s);
  box(g, lin(g, -40, 0, 40, 0, k.dark, k.lit), -40, -64, 80, 64); poly(g, k.snow, -44, -62, 0, -104, 44, -62); poly(g, k.dark, -38, -62, 0, -96, 38, -62);
  poly(g, k.lit, -4, -92, 0, -206, 4, -92); poly(g, k.dark, -4, -92, 0, -206, 0, -92);
  for (let i = -3; i <= 3; i++) { const h = 34 - Math.abs(i) * 2; g.fillStyle = ['#8fb6ff', '#ffb36b', '#c79bff'][(i + 3) % 3]; g.globalAlpha = 0.85; g.beginPath(); g.arc(i * 11, -h, 3, Math.PI, 0); g.lineTo(i * 11 + 3, -8); g.lineTo(i * 11 - 3, -8); g.fill(); } g.globalAlpha = 1;
  g.restore();
}
function pghGlasshouse(g, x, y, s) { // the Victorian conservatory in Schenley Park, glowing green
  g.save(); g.translate(x, y); g.scale(s, s); glow(g, 0, -40, 190, '#9dffcf', 0.35);
  const dome = (cx, w, h) => { g.beginPath(); g.moveTo(cx - w, 0); g.lineTo(cx - w, -h * 0.35); g.quadraticCurveTo(cx - w * 0.9, -h, cx, -h); g.quadraticCurveTo(cx + w * 0.9, -h, cx + w, -h * 0.35); g.lineTo(cx + w, 0); g.closePath(); g.fillStyle = lin(g, 0, -h, 0, 0, '#dfffe9', '#7fd9b0', '#3f8f86'); g.fill(); g.strokeStyle = 'rgba(240,255,250,.75)'; g.lineWidth = 1.4; g.stroke(); for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(cx + i * w / 4, 0); g.quadraticCurveTo(cx + i * w / 4, -h * 0.8, cx, -h); g.stroke(); } };
  dome(-128, 44, 46); dome(128, 44, 46); dome(-66, 40, 58); dome(66, 40, 58); dome(0, 52, 92); box(g, '#eafff4', -7, -106, 14, 16, 3); line(g, '#eafff4', 2, 0, -106, 0, -120);
  g.restore();
}
function sisterBridge(g, x, y, w, k, detail = 1) { // one of the Three Sisters: identical gold suspension bridges
  const t0 = x + w * 0.2, t1 = x + w * 0.8, top = y - w * 0.2, deck = y - 8;
  const cable = [[x - w * 0.06, deck, t0, top, 0], [t0, top, t1, top, 1], [t1, top, x + w * 1.06, deck, 0]];
  for (const [ax, ay, bx, by, mid] of cable) {
    const cy = mid ? deck + w * 0.155 : deck + 2, cx = mid ? (ax + bx) / 2 : (ax === t1 ? ax + (bx - ax) * 0.42 : bx - (bx - ax) * 0.42);
    g.strokeStyle = k; g.lineWidth = 5; g.beginPath(); g.moveTo(ax, ay); g.quadraticCurveTo(cx, cy, bx, by); g.stroke();
    for (let i = 1; i < (mid ? 24 : 9); i++) {
      const t = i / (mid ? 24 : 9), u = 1 - t, px = u * u * ax + 2 * u * t * cx + t * t * bx, py = u * u * ay + 2 * u * t * cy + t * t * by;
      line(g, k, 1.6, px, py, px, deck);
      if (detail) { glow(g, px, py, 11, '#fff0b8', 0.85); disc(g, '#fffbe6', px, py, 1.9); }
    }
  }
  box(g, k, x - w * 0.06, deck - 2, w * 1.12, 12); box(g, 'rgba(90,50,10,.4)', x - w * 0.06, deck + 6, w * 1.12, 4);
  for (const t of [t0, t1]) { box(g, k, t - 8, top - 10, 16, y - top + 34); box(g, 'rgba(255,245,200,.5)', t + 3, top - 10, 4, y - top + 20); box(g, '#f4f7ff', t - 10, top - 14, 20, 5, 2); box(g, '#4a4a68', t - 16, y + 14, 32, 40); box(g, '#e6ecff', t - 17, y + 11, 34, 5, 2); }
}
// ---- The near city --------------------------------------------
function rowHouse(g, x, y, w, h, brick, seed, glowC) {
  const r = seeded(seed + 2), trim = ['#f0e6e0', '#d8e6e2', '#f3dfc4'][seed % 3];
  box(g, lin(g, x, 0, x + w, 0, brick[0], brick[1]), x, y - h, w, h);
  for (let j = 0; j * 9 < h; j++) box(g, 'rgba(0,0,0,.10)', x, y - h + j * 9, w, 1.5);
  box(g, 'rgba(20,14,50,.35)', x, y - h, 5, h);
  if (seed % 2) { poly(g, '#3a3358', x - 7, y - h, x + w / 2, y - h - 40, x + w + 7, y - h); poly(g, '#f3f6ff', x - 9, y - h + 2, x + w / 2, y - h - 44, x + w + 9, y - h + 2, x + w + 5, y - h - 6, x + w / 2, y - h - 29, x - 5, y - h - 6); disc(g, r() < 0.6 ? glowC : '#4b4a72', x + w / 2, y - h - 12, 6); }
  else { box(g, trim, x - 4, y - h - 10, w + 8, 12, 2); for (let i = 0; i < 6; i++) box(g, 'rgba(60,40,70,.5)', x + 6 + i * (w - 16) / 5, y - h - 2, 4, 7); pghSnowLine(g, x - 5, x + w + 5, y - h - 10, 8); }
  box(g, '#5a4668', x + w * 0.7, y - h - 48, 12, 38); box(g, '#fff', x + w * 0.7 - 2, y - h - 51, 16, 5, 2);
  const rows = Math.floor((h - 78) / 44) + 1;
  for (let j = 0; j < rows; j++) for (let i = 0; i < 2; i++) {
    const wx = x + w * (0.2 + i * 0.38), wy = y - h + 14 + j * 44, lit = r() < 0.72;
    if (lit) glow(g, wx + 9, wy + 13, 32, glowC, 0.5);
    box(g, trim, wx - 3, wy - 3, 24, 32); box(g, lit ? lin(g, 0, wy, 0, wy + 26, '#fff0b8', glowC) : '#4b4a72', wx, wy, 18, 26);
    if (lit && r() < 0.4) { g.fillStyle = 'rgba(90,50,60,.55)'; if (r() < 0.5) { disc(g, 'rgba(90,50,60,.6)', wx + 9, wy + 14, 4); g.fillRect(wx + 3, wy + 18, 12, 8); } else { g.fillRect(wx, wy, 5, 26); g.fillRect(wx + 13, wy, 5, 26); } }
    box(g, 'rgba(60,40,60,.6)', wx + 8, wy, 2, 26); box(g, 'rgba(60,40,60,.6)', wx, wy + 12, 18, 2); box(g, '#fff', wx - 4, wy + 28, 26, 4, 2);
  }
  const dx = x + w * (seed % 3 ? 0.14 : 0.58); // stoop, door and wreath
  box(g, trim, dx - 4, y - 48, 32, 48); box(g, ['#2f5d50', '#8d2436', '#34457f', '#c98a2b'][seed % 4], dx, y - 44, 24, 44); disc(g, '#2f7a4d', dx + 12, y - 30, 6.5); disc(g, trim, dx + 12, y - 30, 3); disc(g, '#d5122f', dx + 12, y - 24.5, 2); box(g, glowC, dx + 2, y - 47, 20, 3);
  box(g, '#8f8bb8', dx - 8, y - 8, 40, 8); pghSnowLine(g, dx - 8, dx + 32, y - 8, 5);
}
function pghOnionChurch(g, x, y) { // an East European church, as on the South Side and in Carnegie
  const wall = lin(g, x, 0, x + 170, 0, '#6d5380', '#b88f86'); box(g, wall, x, y - 130, 170, 130); poly(g, wall, x, y - 130, x + 85, y - 186, x + 170, y - 130); poly(g, '#f3f6ff', x - 8, y - 126, x + 85, y - 194, x + 178, y - 126, x + 168, y - 126, x + 85, y - 182, x + 2, y - 126);
  const dome = (cx, by, s) => { box(g, wall, cx - 15 * s, by - 34 * s, 30 * s, 36 * s); box(g, '#ffd98a', cx - 5 * s, by - 26 * s, 10 * s, 18 * s, 5 * s); g.fillStyle = lin(g, cx - 24 * s, 0, cx + 24 * s, 0, '#a8741c', '#ffd766', '#fff0b0'); g.beginPath(); g.moveTo(cx - 15 * s, by - 34 * s); g.bezierCurveTo(cx - 38 * s, by - 58 * s, cx - 6 * s, by - 72 * s, cx, by - 96 * s); g.bezierCurveTo(cx + 6 * s, by - 72 * s, cx + 38 * s, by - 58 * s, cx + 15 * s, by - 34 * s); g.fill(); line(g, '#ffe9a8', 2.4 * s, cx, by - 94 * s, cx, by - 116 * s); line(g, '#ffe9a8', 2 * s, cx - 6 * s, by - 108 * s, cx + 6 * s, by - 108 * s); g.globalAlpha = 0.9; disc(g, '#fff', cx + 4 * s, by - 76 * s, 6 * s, 4 * s, 0.6); g.globalAlpha = 1; };
  dome(x + 18, y - 126, 0.72); dome(x + 152, y - 126, 0.72); dome(x + 85, y - 176, 1.05);
  for (const m of [36, 85, 134]) { glow(g, x + m, y - 66, 40, '#ffcf7a', 0.5); g.fillStyle = '#ffd98a'; g.beginPath(); g.arc(x + m, y - 80, 11, Math.PI, 0); g.lineTo(x + m + 11, y - 40); g.lineTo(x + m - 11, y - 40); g.fill(); box(g, '#5a4668', x + m - 1, y - 91, 2, 51); }
  box(g, '#5a3050', x + 71, y - 36, 28, 36, 3); pghSnowLine(g, x, x + 170, y - 2, 6);
}
function pghFurnace(g, x, y, s) { // the old blast furnaces upriver, kept as a landmark
  g.save(); g.translate(x, y); g.scale(s, s); const c = '#2f2a5c', l = '#6a5f9f';
  glow(g, 40, -40, 150, '#ff8a3d', 0.4);
  for (const [bx, h, w] of [[-120, 150, 16], [-92, 190, 15], [-64, 170, 16], [150, 176, 14]]) { box(g, lin(g, bx, 0, bx + w, 0, c, l), bx, -h, w, h); box(g, l, bx - 2, -h - 4, w + 4, 6); }
  for (let i = 0; i < 4; i++) { g.fillStyle = lin(g, -40 + i * 26, 0, -16 + i * 26, 0, c, l); g.beginPath(); g.moveTo(-40 + i * 26, 0); g.lineTo(-40 + i * 26, -96); g.arc(-28 + i * 26, -96, 12, Math.PI, 0); g.lineTo(-16 + i * 26, 0); g.fill(); }
  poly(g, c, 74, 0, 82, -120, 96, -168, 122, -168, 132, -120, 142, 0); poly(g, l, 112, 0, 114, -168, 122, -168, 132, -120, 142, 0); box(g, l, 90, -176, 38, 10);
  line(g, c, 8, 104, -172, 40, -120, -20, -108); line(g, l, 5, 180, 0, 112, -168); line(g, c, 3, 190, 0, 122, -168);
  for (let i = 0; i < 9; i++) line(g, l, 1.4, 186 - i * 8, -i * 19, 178 - i * 8, -8 - i * 19);
  box(g, '#ffb45e', 84, -30, 40, 10, 3); glow(g, 104, -24, 46, '#ff9a3d', 0.8); g.restore();
}
function pghBoilerPlant(g, x, y) { // the boiler plant in the hollow, which locals call the cloud factory
  const b = lin(g, x, 0, x + 330, 0, '#5d4470', '#b17f78');
  for (let i = 0; i < 4; i++) { const cx = x + 60 + i * 62, h = 300 - (i % 2) * 24; poly(g, lin(g, cx - 13, 0, cx + 13, 0, '#5a4470', '#c08d80', '#8f6676'), cx - 13, y - 110, cx - 9, y - h, cx + 9, y - h, cx + 13, y - 110); box(g, '#f0e0d2', cx - 10.5, y - h - 3, 21, 9, 2); for (let j = 1; j < 4; j++) box(g, 'rgba(40,20,60,.35)', cx - 11, y - h + j * 46, 22, 5); disc(g, '#ff6a5a', cx, y - h - 7, 2.6); glow(g, cx, y - h - 7, 18, '#ff6a5a', 0.8); }
  box(g, b, x, y - 132, 330, 132); box(g, b, x + 40, y - 164, 220, 34); pghSnowLine(g, x, x + 40, y - 132); pghSnowLine(g, x + 260, x + 330, y - 132); pghSnowLine(g, x + 36, x + 264, y - 164);
  for (let j = 0; j * 9 < 130; j++) box(g, 'rgba(0,0,0,.09)', x, y - 130 + j * 9, 330, 1.5);
  for (let i = 0; i < 6; i++) { const wx = x + 22 + i * 52; glow(g, wx + 16, y - 66, 50, '#ffb45e', 0.5); g.fillStyle = lin(g, 0, y - 112, 0, y - 24, '#ffe9b0', '#ffb04d'); g.beginPath(); g.arc(wx + 16, y - 92, 16, Math.PI, 0); g.lineTo(wx + 32, y - 24); g.lineTo(wx, y - 24); g.fill(); for (let q = 1; q < 4; q++) box(g, '#5a3f60', wx + q * 8 - 1, y - 108, 2, 84); for (let q = 0; q < 4; q++) box(g, '#5a3f60', wx, y - 88 + q * 18, 32, 2); }
}
const PGH_STACKS = [60, 122, 184, 246]; // chimney positions on the boiler plant
// ---- Campus -----------------------------------------------------
// Buff brick, green copper and big round arches: the look Henry Hornbostel gave the campus
const PGH_BUFF = ['#6d5984', '#b99a92', '#dcbca2'];
function pghArchWindow(g, x, y, w, h, lit, people) { // y is the sill
  if (lit) glow(g, x + w / 2, y - h / 2, h * 0.75, '#ffcf7a', 0.42);
  const p = i => { g.beginPath(); g.arc(x + w / 2, y - h + w / 2, w / 2 + i, Math.PI, 0); g.lineTo(x + w + i, y); g.lineTo(x - i, y); g.closePath(); };
  p(4); g.fillStyle = '#e9d2bd'; g.fill(); p(0); g.fillStyle = lit ? lin(g, 0, y - h, 0, y, '#fff3c4', '#ffc766') : '#3f3a6c'; g.fill();
  if (people) { g.fillStyle = 'rgba(80,40,70,.62)'; disc(g, 'rgba(80,40,70,.62)', x + w * 0.4, y - h * 0.36, w * 0.13); roundPath(g, x + w * 0.22, y - h * 0.28, w * 0.38, h * 0.28, 4); g.fill(); }
  box(g, 'rgba(70,50,90,.7)', x + w / 2 - 1.2, y - h, 2.4, h); for (let q = 1; q < 3; q++) box(g, 'rgba(70,50,90,.7)', x, y - h * 0.31 * q, w, 2);
  pghSnowLine(g, x - 5, x + w + 5, y + 1, 4);
}
function pghHall(g, x, y, w, h, seed, o = {}) { // a long campus hall
  const r = seeded(seed), b = lin(g, x, 0, x + w, 0, ...PGH_BUFF), n = Math.max(2, Math.round(w / 58)), step = w / n;
  box(g, b, x, y - h, w, h);
  for (let j = 0; j * 8 < h; j++) box(g, 'rgba(70,40,80,.08)', x, y - h + j * 8, w, 1.4);
  poly(g, lin(g, 0, y - h - 40, 0, y - h, '#3f6f78', '#2f5068'), x - 12, y - h, x + 26, y - h - 38, x + w - 26, y - h - 38, x + w + 12, y - h); // tiled roof under snow
  poly(g, '#f4f7ff', x - 14, y - h - 2, x + 22, y - h - 42, x + w - 22, y - h - 42, x + w + 14, y - h - 2, x + w - 26, y - h - 13, x + w * 0.62, y - h - 9, x + w * 0.4, y - h - 15, x + 28, y - h - 10);
  box(g, '#ead6c2', x - 9, y - h - 3, w + 18, 9, 2); for (let i = 0; i < w / 13; i++) box(g, 'rgba(70,45,85,.45)', x + 3 + i * 13, y - h + 6, 6, 6);
  for (let i = 0; i < n; i++) { const wx = x + step * (i + 0.5) - 14; pghArchWindow(g, wx, y - 22, 28, h * 0.42, r() < 0.8, r() < 0.3); for (const m of [0, 15]) { const on = r() < 0.55; box(g, '#e9d2bd', wx - 1 + m, y - h + 20, 14, 26); box(g, on ? '#ffd98a' : '#3f3a6c', wx + 1 + m, y - h + 22, 10, 22); } }
  if (o.green) for (let i = 0; i <= n; i++) box(g, '#4f8f7f', x + step * i - 4, y - h * 0.56, 8, 8, 1);
}
function pghArts(g, x, y) { // the College of Fine Arts and its five carved niches
  const w = 460, h = 150, b = lin(g, x, 0, x + w, 0, ...PGH_BUFF);
  box(g, b, x, y - h, w, h); box(g, b, x + 34, y - h - 34, w - 68, 36); box(g, '#ead6c2', x - 6, y - h - 5, w + 12, 9, 2); pghSnowLine(g, x - 6, x + 34, y - h - 6, 8); pghSnowLine(g, x + w - 34, x + w + 6, y - h - 6, 8); box(g, '#ead6c2', x + 28, y - h - 38, w - 56, 7, 2); pghSnowLine(g, x + 28, x + w - 28, y - h - 39, 9);
  for (let i = 0; i < 9; i++) box(g, i % 2 ? '#ffd98a' : '#3f3a6c', x + 48 + i * 42, y - h - 24, 26, 15, 2);
  for (let i = 0; i < 5; i++) {
    const cx = x + 56 + i * 87, door = i === 2; g.fillStyle = '#f2e0cc'; g.beginPath(); g.arc(cx, y - 92, 31, Math.PI, 0); g.lineTo(cx + 31, y); g.lineTo(cx - 31, y); g.fill();
    g.fillStyle = door ? lin(g, 0, y - 120, 0, y, '#fff3c4', '#ffc05c') : lin(g, cx - 24, 0, cx + 24, 0, '#5a4474', '#8f7494', '#b99a92'); g.beginPath(); g.arc(cx, y - 92, 24, Math.PI, 0); g.lineTo(cx + 24, y); g.lineTo(cx - 24, y); g.fill();
    if (door) { glow(g, cx, y - 50, 90, '#ffcf7a', 0.6); box(g, '#6a4460', cx - 2, y - 110, 4, 110); box(g, '#6a4460', cx - 24, y - 72, 48, 4); }
    else { box(g, '#efe0d0', cx - 8, y - 34, 16, 34, 2); [() => { disc(g, '#f6ecdf', cx, y - 66, 6); poly(g, '#f6ecdf', cx - 8, y - 34, cx - 5, y - 60, cx + 5, y - 60, cx + 8, y - 34); }, () => { for (let q = 0; q < 3; q++) box(g, '#f6ecdf', cx - 8 + q * 6, y - 74, 4, 40); poly(g, '#f6ecdf', cx - 12, y - 74, cx, y - 84, cx + 12, y - 74); }, 0, () => { g.strokeStyle = '#f6ecdf'; g.lineWidth = 4; g.beginPath(); g.arc(cx, y - 58, 10, 0.6, 5.6); g.stroke(); line(g, '#f6ecdf', 3, cx, y - 48, cx, y - 34); }, () => { poly(g, '#f6ecdf', cx - 11, y - 34, cx - 3, y - 76, cx + 3, y - 76, cx + 11, y - 34, cx + 5, y - 34, cx, y - 58, cx - 5, y - 34); }][i](); pghSnowLine(g, cx - 10, cx + 10, y - 34, 4); }
  }
  for (let i = 0; i < 5; i++) box(g, i % 2 ? '#cfc6e4' : '#bdb2d8', x + 200 - i * 6, y - 4 + i * 4, 60 + i * 12, 5);
}
function pghHunt(g, x, y) { // Hunt Library, whose glass front is lit in changing colours
  const w = 330, h = 176; box(g, '#8f97bd', x, y - h, w, h); box(g, '#d8def4', x - 5, y - h - 8, w + 10, 12, 2); pghSnowLine(g, x - 5, x + w + 5, y - h - 8, 9);
  for (let i = 0; i < 11; i++) { const c = ['#ff5f7e', '#ff9a4d', '#ffd84d', '#6fe08a', '#4fd0e8', '#5f8cff', '#a56bff', '#e46bff', '#ff5fb0', '#ff5f7e', '#ff9a4d'][i], cx = x + 9 + i * 28.8; box(g, lin(g, 0, y - h, 0, y, alphaHex(c, 0.95), alphaHex(c, 0.55)), cx, y - h + 10, 24, h - 34); for (let j = 1; j < 6; j++) box(g, 'rgba(30,24,80,.5)', cx, y - h + 10 + j * 24, 24, 3); box(g, '#e8edff', cx + 24, y - h + 4, 4.6, h - 4); }
  glow(g, x + 80, y - 90, 150, '#ffb14d', 0.25); glow(g, x + 240, y - 90, 150, '#7f7bff', 0.3); box(g, '#ffe3a0', x + 4, y - 24, w - 8, 24); for (let i = 0; i < 16; i++) box(g, 'rgba(70,40,80,.55)', x + 10 + i * 20, y - 17 - (i * 7 % 5), 9, 17 + (i * 7 % 5), 3);
}
function pghWean(g, x, y) { // Wean Hall: poured concrete, all angles, never quite asleep
  const c = lin(g, x, 0, x + 360, 0, '#4f4a78', '#7f7aa8', '#a7a3cb'); box(g, c, x, y - 214, 360, 214); box(g, c, x + 40, y - 246, 250, 34); pghSnowLine(g, x + 38, x + 292, y - 246, 8); pghSnowLine(g, x - 2, x + 40, y - 214, 7); pghSnowLine(g, x + 290, x + 362, y - 214, 7);
  const r = seeded(44); for (let j = 0; j < 6; j++) { box(g, 'rgba(30,26,70,.35)', x, y - 204 + j * 34, 360, 4); for (let i = 0; i < 12; i++) { const lit = r() < 0.7; box(g, lit ? (r() < 0.3 ? '#cfe4ff' : '#ffdf9a') : '#37326a', x + 12 + i * 29, y - 194 + j * 34, 19, 18, 1); if (lit && r() < 0.35) disc(g, 'rgba(60,40,80,.6)', x + 20 + i * 29, y - 180 + j * 34, 4); } }
  for (let i = 0; i < 7; i++) box(g, 'rgba(230,232,255,.16)', x + 8 + i * 58, y - 214, 4, 214);
}
function hamerschlag(g, x, y, k = { glow: '#ffd27a' }) { // Hamerschlag Hall: a round temple hides the old power-house chimney
  const w = 440, b = lin(g, x, 0, x + w, 0, ...PGH_BUFF), cx = x + w / 2, stone = '#f0decb';
  box(g, b, x, y - 134, w, 134); for (let j = 0; j < 16; j++) box(g, 'rgba(70,40,80,.09)', x, y - 130 + j * 8, w, 1.4);
  for (const m of [0, 1]) { const px = x + m * (w - 96); box(g, b, px, y - 150, 96, 150); box(g, stone, px - 5, y - 156, 106, 9, 2); pghSnowLine(g, px - 5, px + 101, y - 157, 9); }
  box(g, stone, x + 90, y - 139, w - 180, 8, 2); pghSnowLine(g, x + 92, x + w - 92, y - 140, 8);
  // the temple: drum, ring of columns, chimney rising through the middle
  box(g, lin(g, cx - 52, 0, cx + 52, 0, ...PGH_BUFF), cx - 52, y - 250, 104, 90); for (const [yy, ww] of [[-252, 58], [-170, 58]]) { box(g, stone, cx - ww, y + yy, ww * 2, 9, 3); }
  box(g, lin(g, cx - 40, 0, cx + 40, 0, '#4a3a6a', '#7a5f7c'), cx - 40, y - 318, 80, 68); glow(g, cx, y - 284, 74, k.glow, 0.7); box(g, lin(g, 0, y - 316, 0, y - 252, '#ffe9b0', '#ffb95c'), cx - 32, y - 314, 64, 62);
  for (let i = 0; i < 8; i++) { const a = Math.PI * (i + 0.5) / 8, px = cx - Math.cos(a) * 48; box(g, lin(g, px - 5, 0, px + 5, 0, '#a98a94', stone), px - 4.4, y - 318, 8.8, 68); }
  box(g, stone, cx - 58, y - 328, 116, 12, 3); g.fillStyle = lin(g, cx - 56, 0, cx + 56, 0, '#3f6f78', '#7fb8b0'); g.beginPath(); g.moveTo(cx - 56, y - 328); g.quadraticCurveTo(cx - 34, y - 356, cx - 17, y - 360); g.lineTo(cx + 17, y - 360); g.quadraticCurveTo(cx + 34, y - 356, cx + 56, y - 328); g.fill();
  g.fillStyle = '#fbfdff'; g.beginPath(); g.moveTo(cx - 60, y - 326); g.quadraticCurveTo(cx - 34, y - 366, cx - 17, y - 364); g.lineTo(cx + 17, y - 364); g.quadraticCurveTo(cx + 34, y - 366, cx + 60, y - 326); g.quadraticCurveTo(cx + 40, y - 340, cx + 20, y - 338); g.quadraticCurveTo(cx, y - 344, cx - 24, y - 337); g.quadraticCurveTo(cx - 42, y - 340, cx - 60, y - 326); g.fill();
  box(g, lin(g, cx - 15, 0, cx + 15, 0, ...PGH_BUFF), cx - 15, y - 404, 30, 42); box(g, stone, cx - 19, y - 410, 38, 8, 3); pghSnowLine(g, cx - 19, cx + 19, y - 411, 5);
  // gable and the great arch
  poly(g, b, cx - 116, y - 132, cx, y - 204, cx + 116, y - 132); poly(g, '#fbfdff', cx - 126, y - 130, cx, y - 214, cx + 126, y - 130, cx + 110, y - 131, cx, y - 199, cx - 110, y - 131); box(g, b, cx - 104, y - 136, 208, 136);
  g.fillStyle = stone; g.beginPath(); g.arc(cx, y - 84, 70, Math.PI, 0); g.lineTo(cx + 70, y); g.lineTo(cx - 70, y); g.fill();
  g.fillStyle = '#5a446c'; g.beginPath(); g.arc(cx, y - 84, 59, Math.PI, 0); g.lineTo(cx + 59, y); g.lineTo(cx - 59, y); g.fill(); glow(g, cx, y - 66, 130, k.glow, 0.65);
  g.fillStyle = lin(g, 0, y - 140, 0, y, '#fff3c4', '#ffb95c'); g.beginPath(); g.arc(cx, y - 84, 50, Math.PI, 0); g.lineTo(cx + 50, y); g.lineTo(cx - 50, y); g.fill();
  for (let i = -3; i <= 3; i++) box(g, '#6b4c68', cx + i * 14 - 1.4, y - 134, 2.8, 134); box(g, '#6b4c68', cx - 50, y - 84, 100, 5); for (let i = 1; i < 6; i++) { const a = Math.PI * i / 6; line(g, '#6b4c68', 2.6, cx, y - 84, cx - Math.cos(a) * 50, y - 84 - Math.sin(a) * 50); } box(g, '#6b4c68', cx - 50, y - 40, 100, 4);
  for (let i = 0; i < 13; i++) { const a = Math.PI * i / 12; box(g, '#4f8f7f', cx - Math.cos(a) * 64.5 - 3, y - 84 - Math.sin(a) * 64.5 - 3, 6, 6, 1); }
  for (const m of [20, 62, w - 90, w - 48]) pghArchWindow(g, x + m, y - 18, 28, 84, true, m === 62);
  for (let i = 0; i < 4; i++) box(g, i % 2 ? '#cfc6e4' : '#bdb2d8', cx - 74 - i * 9, y - 5 + i * 4, 148 + i * 18, 5);
}
function walkingToTheSky(g, x, y, s = 1) { // the public art by Forbes Avenue: seven people stride up a pole, three watch
  g.save(); g.translate(x, y); g.scale(s, s);
  const tx = 150, ty = -560, cols = ['#e8505b', '#4fa3d9', '#f2c14e', '#6fc08b', '#f4f2ff', '#b07ad0', '#ff9a4d'], skin = ['#f3cfae', '#8d5a3c', '#e0a97c', '#6b4230', '#f1c8a2'];
  box(g, '#8f8bb8', -34, -9, 68, 10, 3); line(g, '#7f8fb4', 13, 0, 0, tx, ty); line(g, '#dfe8fb', 5, 3, 0, tx + 3, ty); line(g, '#ffffff', 1.6, 5, -4, tx + 5, ty);
  const person = (px, py, i, up) => { // striding, seen from the side
    g.save(); g.translate(px, py); line(g, '#2f2a55', 5.4, 0, -20, up ? 11 : 5, up ? -9 : 0); line(g, '#3d3768', 5.4, 0, -20, up ? -6 : -4, up ? 3 : 0); if (up) line(g, '#2f2a55', 5, 11, -9, 9, 0);
    box(g, cols[i % 7], -7.5, -46, 15, 29, 6); line(g, cols[i % 7], 5, 1, -40, up ? 12 : 6, up ? -28 : -52); disc(g, skin[i % 5], up ? 1.5 : 0, -53, 7); g.fillStyle = ['#3a2430', '#1c1420', '#7a4a2a'][i % 3]; g.beginPath(); g.arc(up ? 1.5 : 0, -55, 7.4, Math.PI * 0.95, Math.PI * 2); g.fill(); line(g, 'rgba(255,255,255,.7)', 2, 6, -44, 6, -24); g.restore();
  };
  for (let i = 0; i < 7; i++) { const t = 0.1 + i * 0.128; person(tx * t - 9, ty * t - 5, i, true); }
  person(-66, 0, 3); person(-46, 0, 5); person(70, 0, 1); g.restore();
}
// ---- World-space scenery, act by act (streamed at the speed of the ground) ---------------
const PGH_TOWERS = [33 * T, 44 * T], PGH_GOLD = ['#a86a0c', '#f2b632', '#ffe08a'];
const pghTrackY = x => 838 - 0.625 * (x - 864); // the incline's rails
function pghHillside(g) { // Mount Washington, with the incline climbing it
  if (!inView(g, 420, 1500)) return;
  const slope = x => pghTrackY(x) + 44 + Math.sin(x * 0.021) * 9 + Math.sin(x * 0.05) * 4;
  g.beginPath(); g.moveTo(560, 860); g.quadraticCurveTo(690, 852, 780, slope(780)); for (let x = 780; x <= 1500; x += 14) g.lineTo(x, slope(x)); g.lineTo(1500, 860); g.closePath();
  g.fillStyle = lin(g, 700, 860, 1300, 480, '#7d7fc0', '#a9b0e2', '#dfe6ff'); g.fill(); g.save(); g.clip();
  const r = seeded(71); for (let i = 0; i < 60; i++) { const x = 700 + r() * 780, y = slope(x) + 14 + r() * 200; g.globalAlpha = 0.35; g.fillStyle = '#6a68ad'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 24, y - 12, x + 54, y - 16); g.quadraticCurveTo(x + 26, y - 4, x, y); g.fill(); } g.globalAlpha = 1;
  for (let i = 0; i < 9; i++) { const x = 940 + i * 60 + r() * 24, y = slope(x) + 60 + r() * 60; pghPine(g, x, Math.min(y, 828), 66 + r() * 34, '#3a4680', '#5a68a8'); }
  g.restore();
  for (const [dx, dy, k] of [[34, -17, 0.55], [0, 0, 1]]) { // the far track, then the near one, on a trestle
    g.globalAlpha = k; for (let x = 800; x < 1470; x += 46) { const y = pghTrackY(x) + dy; line(g, '#3a3470', 6, x + dx, y + 6, x + dx, slope(x) + 12); line(g, '#5d5597', 2, x + dx + 2, y + 6, x + dx + 2, slope(x) + 8); line(g, '#4a4386', 3, x + dx, y + 8, x + dx + 46, slope(x + 46) + 4); }
    line(g, '#2e2960', 11, 770 + dx, pghTrackY(770) + dy + 4, 1474 + dx, pghTrackY(1474) + dy + 4); line(g, '#dbe4ff', 3, 770 + dx, pghTrackY(770) + dy - 2, 1474 + dx, pghTrackY(1474) + dy - 2);
    for (let x = 780; x < 1470; x += 16) line(g, '#8f8ac4', 3, x + dx, pghTrackY(x) + dy + 1, x + dx + 5, pghTrackY(x) + dy + 8);
  } g.globalAlpha = 1;
  // lower station: red brick, cream trim, a clock that says "nearly midnight"
  const sx = 648, sy = 768; box(g, lin(g, sx, 0, sx + 112, 0, '#7a3350', '#c8605c'), sx, sy - 118, 112, 118); for (let j = 0; j < 13; j++) box(g, 'rgba(40,10,40,.12)', sx, sy - 116 + j * 9, 112, 1.5);
  poly(g, '#4a3a68', sx - 14, sy - 116, sx + 56, sy - 172, sx + 126, sy - 116); poly(g, '#f6f9ff', sx - 18, sy - 113, sx + 56, sy - 180, sx + 130, sy - 113, sx + 118, sy - 117, sx + 56, sy - 166, sx - 4, sy - 117);
  disc(g, '#f2e2cc', sx + 56, sy - 136, 14); disc(g, '#fffbe8', sx + 56, sy - 136, 11); line(g, '#3a2440', 2.4, sx + 56, sy - 136, sx + 53, sy - 145); line(g, '#3a2440', 2, sx + 56, sy - 136, sx + 55, sy - 147);
  for (const m of [12, 80]) { glow(g, sx + m + 10, sy - 70, 36, '#ffd27a', 0.6); box(g, '#f0e0d0', sx + m - 3, sy - 95, 26, 44, 2); box(g, lin(g, 0, sy - 92, 0, sy - 54, '#fff3c4', '#ffc766'), sx + m, sy - 92, 20, 38); box(g, 'rgba(90,50,70,.7)', sx + m + 9, sy - 92, 2, 38); }
  box(g, '#f0e0d0', sx + 40, sy - 78, 32, 78, 2); box(g, '#3d2a4e', sx + 44, sy - 74, 24, 74); glow(g, sx + 56, sy - 84, 30, '#ffe3a0', 0.7); box(g, '#f0e0d0', sx - 5, sy - 104, 122, 7, 2);
}
function pghSpan(ax, ay, bx, by, sag, n, fn) { const cx = (ax + bx) / 2, cy = (ay + by) / 2 + sag * 2; for (let i = 1; i < n; i++) { const t = i / n, u = 1 - t; fn(u * u * ax + 2 * u * t * cx + t * t * bx, u * u * ay + 2 * u * t * cy + t * t * by, i); } }
const PGH_SPANS = [[1836, 660, 2112, 344, 26, 8], [2112, 344, 2816, 344, 200, 22], [2816, 344, 3560, 812, 56, 20]];
function pghBridgeTowers(g) { // Scotty crosses one of the Three Sisters himself
  if (!inView(g, 1840, 1760)) return;
  for (const [ax, ay, bx, by, sag, n] of PGH_SPANS) {
    const cx = (ax + bx) / 2, cy = (ay + by) / 2 + sag * 2;
    for (const [c, lw, o] of [['#7a4c10', 13, 2], ['#e3a21f', 10, 0], ['#ffe08a', 3, -3]]) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo(ax, ay + o); g.quadraticCurveTo(cx, cy + o, bx, by + o); g.stroke(); }
    pghSpan(ax, ay, bx, by, sag, n, (x, y) => { line(g, '#b57a1a', 4, x, y, x, 836); line(g, '#ffd977', 1.4, x + 1.5, y, x + 1.5, 836); });
  }
  line(g, '#5a5494', 3, PGH_TOWERS[0] + 40, 246, PGH_TOWERS[1] - 40, 246); // the maintenance gondola's wire
  for (const x of PGH_TOWERS) {
    for (const m of [-1, 1]) { const lx = x + m * 44; box(g, lin(g, lx - 15, 0, lx + 15, 0, '#8f5c10', '#e3a21f', '#ffe08a', '#d99a20'), lx - 15, 372, 30, 466); for (let y = 392; y < 830; y += 26) { disc(g, '#8a5a10', lx - 9, y, 2.4); disc(g, '#8a5a10', lx + 9, y, 2.4); } box(g, '#b57a1a', x + m * 62 - 2, 236, 5, 90); disc(g, '#ffe9a8', x + m * 62, 232, 6); }
    for (let y = 430; y < 800; y += 124) { line(g, '#9c6810', 9, x - 30, y, x + 30, y + 92); line(g, '#c98a1c', 9, x + 30, y, x - 30, y + 92); disc(g, '#ffd977', x, y + 46, 8); box(g, '#d99a20', x - 30, y - 8, 60, 13); box(g, '#ffe08a', x - 30, y - 8, 60, 3); pghSnowLine(g, x - 30, x + 30, y - 8, 5); }
  }
}
function pghHollow(g) { // the hillside in the hollow, and the way in
  if (!inView(g, 3480, 480)) return;
  g.beginPath(); g.moveTo(3480, 850); g.bezierCurveTo(3600, 830, 3650, 660, 3690, 440); g.bezierCurveTo(3710, 270, 3760, 150, 3850, 122); g.lineTo(3850, 850); g.closePath(); g.fillStyle = lin(g, 3500, 0, 3850, 0, '#8288c6', '#5d5fa4', '#474684'); g.fill();
  g.save(); g.clip(); const r = seeded(72); // deep snow on the brow, thinning into rock lower down
  for (let i = 0; i < 26; i++) { const lw = 260 * Math.pow(1 - i / 26, 1.5) + 12, c = i > 23 ? '#ffffff' : 'rgba(236,241,255,.115)'; g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo(3480, 850); g.bezierCurveTo(3600, 830, 3650, 660, 3690, 440); g.bezierCurveTo(3710, 270, 3760, 150, 3860, 120); g.stroke(); }
  for (let i = 0; i < 30; i++) { const x = 3640 + r() * 210, y = 200 + r() * 600; g.globalAlpha = 0.45; g.fillStyle = i % 2 ? '#aab4e6' : '#4b4a8c'; g.beginPath(); g.moveTo(x - 30, y + 8); g.quadraticCurveTo(x, y - 14, x + 36, y - 6); g.quadraticCurveTo(x + 4, y + 2, x - 30, y + 8); g.fill(); } g.globalAlpha = 1; g.restore();
  for (const [x, y, h] of [[3660, 640, 96], [3712, 420, 84], [3764, 250, 70]]) pghPine(g, x, y, h, '#28355f', '#42538a');
  // brick portal
  box(g, lin(g, 3752, 0, 3850, 0, '#6a4666', '#a56a6c'), 3752, 372, 98, 470); for (let j = 0; j < 52; j++) for (let i = 0; i < 3; i++) { g.globalAlpha = 0.2; box(g, (i + j) % 3 ? '#4b3058' : '#d8958a', 3754 + i * 34 - (j % 2) * 16, 376 + j * 9, 30, 7, 1); } g.globalAlpha = 1;
  box(g, '#d9c7c0', 3740, 358, 112, 18, 3); pghSnowLine(g, 3740, 3850, 358, 10); box(g, '#cdb9b8', 3744, 820, 108, 14, 2);
  glow(g, 3796, 470, 90, '#ffb347', 0.7); box(g, '#2b2546', 3788, 432, 16, 12, 3); disc(g, '#fff0c0', 3796, 454, 10); box(g, '#2b2546', 3786, 442, 20, 4);
}
// The steam tunnels ---------------------------------------------------------------
const PGH_PIPES = [[352, 34, ['#8a4a2c', '#e08a4a', '#ffd0a0']], [402, 22, ['#5c5a78', '#c9cbe0', '#ffffff']], [436, 14, ['#2f6a5c', '#5fb59a', '#c4f0dc']]]; // y, thickness, colours
const PGH_CAGES = [3960, 4290, 4640, 4970, 5330, 5650, 5970];
function pghPipe(g, x0, x1, y, h, c, seam = 118) {
  box(g, 'rgba(20,8,20,.45)', x0, y + h * 0.75, x1 - x0, h * 0.6); box(g, lin(g, 0, y, 0, y + h, c[1], c[2], c[1], c[0], c[0]), x0, y, x1 - x0, h);
  for (let x = Math.ceil(x0 / seam) * seam; x < x1; x += seam) if (inView(g, x, 20)) { box(g, lin(g, 0, y - 4, 0, y + h + 4, c[2], c[1], c[0]), x, y - 4, 15, h + 8, 3); for (const m of [0.2, 0.8]) disc(g, 'rgba(40,20,40,.6)', x + 7.5, y + h * m, 2); }
}
function pghTunnel(g) {
  const x0 = PGH.tunnel * T, x1 = PGH.cut * T; if (!inView(g, x0, x1 - x0)) return;
  const v = g.view || { x: x0, w: x1 - x0 }, a = Math.max(x0, v.x - 4), b = Math.min(x1, v.x + v.w + 4);
  g.save(); g.beginPath(); g.rect(x0, 320, x1 - x0, 640); g.clip();
  box(g, lin(g, 0, 320, 0, 832, '#3a2036', '#5e3140', '#6d3a42', '#4a2838'), a, 300, b - a, 560);
  for (let j = 0; j < 27; j++) for (let i = Math.floor((a - x0) / 46) - 1; i * 46 + x0 < b; i++) { const q = Math.abs(Math.sin(i * 12.9 + j * 78.2) * 43758) % 1; g.globalAlpha = 0.16 + q * 0.16; box(g, q > 0.66 ? '#c47a62' : q > 0.33 ? '#2c1830' : '#8a4c4c', x0 + i * 46 + (j % 2) * 23, 322 + j * 19, 43, 16, 2); } g.globalAlpha = 1;
  // bays: iron ribs and shadowy side passages
  for (let x = x0 + 40; x < x1; x += 330) if (inView(g, x - 60, 420)) {
    const cx = x + 190; if ((x < 76 * T - 330 || x > 82 * T) && x < 94 * T) { g.fillStyle = '#c08a72'; g.beginPath(); g.arc(cx, 640, 66, Math.PI, 0); g.lineTo(cx + 66, 832); g.lineTo(cx - 66, 832); g.fill(); g.fillStyle = lin(g, cx - 54, 0, cx + 54, 0, '#12091a', '#2a1528', '#43202e'); g.beginPath(); g.arc(cx, 640, 54, Math.PI, 0); g.lineTo(cx + 54, 832); g.lineTo(cx - 54, 832); g.fill(); glow(g, cx + 12, 700, 60, '#ff9a4d', 0.28); for (let k = 0; k < 3; k++) { g.strokeStyle = `rgba(190,110,80,${0.34 - k * 0.09})`; g.lineWidth = 4; g.beginPath(); g.arc(cx + 6 + k * 3, 652 + k * 8, 42 - k * 11, Math.PI, 0); g.lineTo(cx + 48 - k * 8, 832); g.stroke(); } }
    box(g, lin(g, x - 13, 0, x + 13, 0, '#2a1c38', '#6f5a7c', '#3a2848'), x - 13, 320, 26, 520); for (let y = 340; y < 830; y += 34) disc(g, '#a48fae', x - 5, y, 2.6);
  }
  const lift = PGH.shaft * T; for (const [y, h, c] of PGH_PIPES) if (a < lift) pghPipe(g, a - 20, Math.min(b + 20, lift - 6), y, h, c); // the big three
  const r = seeded(88);
  for (let i = 0; i < 9; i++) { // branch lines, valves and gauges
    const x = x0 + 150 + i * 262, c = PGH_PIPES[i % 3][2], y = PGH_PIPES[i % 3][0] + 8, d = 560 + r() * 130; if (!inView(g, x - 60, 160) || (x > 75.5 * T && x < 82.5 * T)) continue;
    box(g, lin(g, x - 8, 0, x + 8, 0, c[0], c[2], c[1], c[0]), x - 8, y, 16, d - y); box(g, lin(g, 0, d - 8, 0, d + 8, c[2], c[1], c[0]), x - 8, d - 8, 74, 16, 8); box(g, c[0], x - 12, y + 96, 24, 12, 3);
    const vy = d - 74; g.strokeStyle = '#3a0d18'; g.lineWidth = 9; g.beginPath(); g.arc(x, vy, 21, 0, TAU); g.stroke(); g.strokeStyle = '#d5203a'; g.lineWidth = 6; g.beginPath(); g.arc(x, vy, 21, 0, TAU); g.stroke(); for (let k = 0; k < 3; k++) line(g, '#d5203a', 4.4, x - Math.cos(k * 1.047) * 20, vy - Math.sin(k * 1.047) * 20, x + Math.cos(k * 1.047) * 20, vy + Math.sin(k * 1.047) * 20); disc(g, '#ff9aa0', x, vy, 5); g.strokeStyle = 'rgba(255,200,200,.8)'; g.lineWidth = 2; g.beginPath(); g.arc(x, vy, 22, 3.6, 4.9); g.stroke();
  }
  for (const x of PGH_CAGES) if (inView(g, x - 260, 520)) { // caged lamps and the pools of light below them
    skyGlow(g, x, 560, 300, '#ffb050', 0.6); poly(g, lin(g, 0, 480, 0, 832, 'rgba(255,205,120,.26)', 'rgba(255,190,100,.02)'), x - 14, 480, x + 14, 480, x + 170, 832, x - 170, 832);
    line(g, '#1c1222', 4, x, 300, x, 462); box(g, '#2b1c30', x - 13, 456, 26, 11, 3); disc(g, '#fff6d6', x, 480, 13, 15); g.strokeStyle = '#2b1c30'; g.lineWidth = 2; for (const m of [-7, 0, 7]) line(g, '#2b1c30', 2, x + m, 466, x + m * 1.2, 492); g.beginPath(); g.ellipse(x, 480, 15, 5, 0, 0, TAU); g.stroke();
  }
  // stencils for the maintenance crew, and a kind word for the one visitor allowed
  const chalk = (t, x, y, s, c = 'rgba(255,245,230,.72)', rot = -0.05, f = FB) => { if (!inView(g, x - 200, 400)) return; g.save(); g.translate(x, y); g.rotate(rot); g.font = '600 ' + s + 'px ' + f; g.textAlign = 'center'; g.fillStyle = c; g.fillText(t, 0, 0); g.restore(); };
  chalk('DOHERTY \u2192', 4122, 530, 26, 'rgba(255,214,120,.75)', 0, FD); chalk('\u2190 WEAN', 5480, 500, 26, 'rgba(255,214,120,.75)', 0, FD); chalk('good dog', 4634, 574, 26); if (inView(g, 4640, 120)) paw(g, 4704, 562, 0.8, 'rgba(255,245,230,.72)'); chalk('mind the gap!', 4790, 620, 22, undefined, 0.04);
  for (let i = 0; i < 4; i++) if (inView(g, 5430, 200)) paw(g, 5500 - i * 38, 606 - i * 24 + (i % 2) * 14, 0.8, 'rgba(255,240,215,.62)'); // paw prints lead up and left, to the secret
  box(g, lin(g, 0, 320, 0, 420, 'rgba(12,4,18,.6)', 'rgba(12,4,18,0)'), a, 320, b - a, 100); box(g, lin(g, 0, 730, 0, 832, 'rgba(12,4,18,0)', 'rgba(12,4,18,.5)'), a, 730, b - a, 110);
  for (const [e, m] of [[x0, 1]]) { g.fillStyle = lin(g, e, 0, e + m * 130, 0, 'rgba(150,170,240,.34)', 'rgba(150,170,240,0)'); g.fillRect(e, 320, 130, 512); } // moonlight at the mouth
  pghSecretRoom(g); pghShaft(g);
  g.restore();
  if (inView(g, PGH.shaft * T - 20, 300)) { // the headframe, out in the snow
    const s = PGH.shaft * T; for (const m of [8, 228]) { box(g, lin(g, s + m, 0, s + m + 16, 0, '#2a2340', '#9d95cc', '#3a3058'), s + m, 104, 16, 736); for (let y = 130; y < 830; y += 40) box(g, '#c9a24a', s + m + 4, y, 8, 5, 1); }
    line(g, '#5d5597', 7, s + 22, 300, s + 230, 118); line(g, '#5d5597', 7, s + 230, 300, s + 22, 118); box(g, lin(g, 0, 92, 0, 116, '#ffd766', '#b57a1a'), s - 4, 92, 260, 22, 4); pghSnowLine(g, s - 4, s + 256, 92, 9); for (const m of [52, 192]) { disc(g, '#17143a', s + m, 114, 17); disc(g, '#ffd977', s + m, 114, 12); disc(g, '#17143a', s + m, 114, 4); }
  }
}
function pghSecretRoom(g) { // behind the loose bricks: a machine room everyone forgot, still online
  const x = 77 * T, y = 5 * T, w = 6 * T - 8, h = 3 * T; if (!inView(g, x, w)) return;
  box(g, lin(g, 0, y, 0, y + h, '#0f2f3d', '#164a55', '#0d2833'), x, y, w, h); for (let i = 0; i < 8; i++) box(g, 'rgba(120,230,230,.08)', x + i * 50, y, 2, h);
  glow(g, x + 200, y + 100, 210, '#5ff0dc', 0.35);
  for (let i = 0; i < 2; i++) { const rx = x + 10 + i * 58; box(g, '#0a1a26', rx, y + 26, 50, h - 26, 4); box(g, '#1d4250', rx + 4, y + 30, 42, h - 34, 3); disc(g, '#0a1a26', rx + 25, y + 58, 17); disc(g, '#7fb7c0', rx + 25, y + 58, 12); disc(g, '#0a1a26', rx + 25, y + 58, 4); for (let j = 0; j < 5; j++) for (let q = 0; q < 5; q++) box(g, ['#6cf5c8', '#ffd24d', '#1a3a48', '#ff7a6a'][(i + j * 3 + q * 5) % 4], rx + 9 + q * 7, y + 92 + j * 14, 4, 5); }
  box(g, '#23505c', x + 134, y + 140, 104, 8, 2); box(g, '#1a3d49', x + 142, y + 148, 8, 44); box(g, '#1a3d49', x + 222, y + 148, 8, 44); box(g, '#d8e6d8', x + 156, y + 84, 62, 54, 8); box(g, '#06281f', x + 163, y + 90, 48, 36, 5); g.font = '600 24px ' + FB; g.textAlign = 'center'; g.fillStyle = '#7dffb0'; g.fillText(':-)', x + 187, y + 116); glow(g, x + 187, y + 108, 60, '#7dffb0', 0.4);
  box(g, '#7d1024', x + 254, y + 58, 66, h - 58, 6); box(g, lin(g, x + 254, 0, x + 320, 0, '#b3152f', '#f0405a'), x + 257, y + 61, 60, h - 66, 5); box(g, '#fff1d6', x + 263, y + 68, 48, 26, 4); g.font = '15px ' + FD; g.fillStyle = '#b3152f'; g.fillText('SODA', x + 287, y + 87); for (let j = 0; j < 4; j++) box(g, ['#ffd24d', '#7fe0ff', '#9df0a0', '#ffffff'][j], x + 265, y + 102 + j * 14, 26, 9, 3); box(g, '#3a0812', x + 266, y + 166, 42, 14, 4); disc(g, '#7dffb0', x + 303, y + 108, 3.6); glow(g, x + 303, y + 108, 16, '#7dffb0', 0.9); g.textAlign = 'left';
}
function pghShaft(g) { // the freight lift's shaft, open to the snow above
  const x = PGH.shaft * T, w = 4 * T; if (!inView(g, x, w)) return;
  box(g, lin(g, 0, 320, 0, 832, '#8d95c8', '#6b6496', '#4a3a58'), x, 320, w, 520); for (let j = 0; j < 6; j++) for (let i = 0; i < 2; i++) { box(g, 'rgba(20,16,50,.28)', x + i * 128, 320 + j * 88, 126, 3); box(g, 'rgba(255,255,255,.1)', x + i * 128 + 3, 324 + j * 88, 120, 80, 3); disc(g, 'rgba(20,16,50,.4)', x + i * 128 + 14, 338 + j * 88, 3.4); disc(g, 'rgba(20,16,50,.4)', x + i * 128 + 112, 338 + j * 88, 3.4); }
  g.fillStyle = lin(g, 0, 320, 0, 620, 'rgba(190,205,255,.35)', 'rgba(190,205,255,0)'); g.fillRect(x, 320, w, 300); for (const m of [96, 126]) box(g, '#3a3266', x + m, 320, 5, 512); for (let y = 336; y < 830; y += 26) box(g, '#7d78b8', x + 96, y, 35, 5, 2); // a ladder nobody uses
  g.font = '30px ' + FD; g.textAlign = 'center'; g.fillStyle = 'rgba(255,224,138,.85)'; g.fillText('\u2191 THE CUT', x + 178, 700, 88); g.textAlign = 'left';
}
// The Cut, the dig, the bridge and the plaza ---------------------------------------
function pghCutScene(g) {
  if (!inView(g, 6330, 1500)) return;
  const y = 9 * T;
  pghPine(g, 6420, y + 2, 170, '#27335f', '#3f4e86'); walkingToTheSky(g, 6496, y, 0.98); pghLamp(g, 6700, y, 150);
  bareTree(g, 6890, 7 * T, 1.5, '#3d3565', 31); pghLamp(g, 6746, 7 * T, 132); pghPine(g, 6800, 7 * T + 2, 128, '#27335f', '#3f4e86');
  pghLamp(g, 7212, y, 150);
  // a snow terrier, built by someone with good taste
  const sx = 6640; disc(g, '#b9c6ee', sx + 3, y - 20, 30, 22); disc(g, '#f6f9ff', sx, y - 22, 29, 22); disc(g, '#b9c6ee', sx + 25, y - 50, 21, 17); disc(g, '#f6f9ff', sx + 22, y - 52, 20, 17); poly(g, '#f6f9ff', sx + 8, y - 60, sx + 10, y - 84, sx + 21, y - 66); poly(g, '#dfe7ff', sx + 24, y - 66, sx + 33, y - 85, sx + 36, y - 60); disc(g, '#1c1830', sx + 30, y - 55, 2.6); disc(g, '#1c1830', sx + 42, y - 49, 4, 3.2); box(g, '#c41230', sx + 1, y - 42, 38, 9, 4); box(g, '#1f6b3c', sx + 12, y - 42, 6, 9); box(g, '#c41230', sx + 2, y - 38, 9, 22, 4); line(g, '#4a3560', 3, sx - 26, y - 30, sx - 42, y - 46);
}
function pghDigSite(g) { // some part of campus is always being built
  const x0 = PGH.dig * T, x1 = PGH.hall * T; if (!inView(g, x0 - 20, x1 - x0 + 40)) return;
  box(g, lin(g, 0, 576, 0, 832, '#8a6a7c', '#5a4468', '#3c3058'), x0, 584, x1 - x0, 260); const r = seeded(91);
  for (let i = 0; i < 40; i++) { g.globalAlpha = 0.3; disc(g, i % 2 ? '#c39a90' : '#33284e', x0 + r() * (x1 - x0), 610 + r() * 210, 4 + r() * 12, 3 + r() * 7); } g.globalAlpha = 1;
  for (let x = x0 + 14; x < x1; x += 62) { box(g, lin(g, x, 0, x + 12, 0, '#4a3a5c', '#b0805c'), x, 560, 12, 280, 2); } for (const yy of [610, 690, 770]) box(g, lin(g, 0, yy, 0, yy + 12, '#c08f68', '#6b4a58'), x0, yy, x1 - x0, 12);
  pghSnowLine(g, x0, x1, 584, 10);
  // hoarding with a tidy apology
  g.save(); g.translate(200, 0); box(g, '#1f6b4a', x0 + 40, 502, 190, 60, 5); box(g, '#2d8a62', x0 + 44, 506, 182, 52, 4); g.font = '23px ' + FD; g.textAlign = 'center'; g.fillStyle = '#fff'; g.fillText('STILL BUILDING', x0 + 135, 530); g.font = '600 17px ' + FB; g.fillStyle = '#d6ffe6'; g.fillText('since forever', x0 + 135, 549); g.textAlign = 'left'; for (const m of [60, 200]) box(g, '#5a4468', x0 + m, 560, 8, 30); pghSnowLine(g, x0 + 40, x0 + 230, 502, 6); g.restore();
  for (const x of [x0 + 296, x0 + 334]) { poly(g, '#ff7a2d', x - 13, 832, x - 4, 792, x + 4, 792, x + 13, 832); poly(g, '#fff', x - 9.4, 816, x - 7, 806, x + 7, 806, x + 9.4, 816); box(g, '#c4551a', x - 17, 828, 34, 6, 2); }
  glow(g, x0 + 80, 650, 150, '#fff0c0', 0.45); box(g, '#2b2546', x0 + 76, 640, 8, 192); box(g, '#ffd24d', x0 + 60, 628, 40, 22, 4); box(g, '#fffbe6', x0 + 64, 632, 32, 14, 3);
}
function pghPurnell(g) { // the arts centre at the near end of the bridge
  if (!inView(g, 7590, 520)) return;
  const x = 7690, y = 5 * T, w = 300; box(g, lin(g, x, 0, x + w, 0, ...PGH_BUFF), x, y - 218, w, 598); for (let j = 0; j < 74; j++) box(g, 'rgba(70,40,80,.09)', x, y - 214 + j * 8, w, 1.4);
  box(g, '#ead6c2', x - 8, y - 226, w + 16, 11, 2); pghSnowLine(g, x - 8, x + w + 8, y - 227, 10); box(g, '#ead6c2', x, y - 126, w, 6);
  for (let i = 0; i < 3; i++) { const cx = x + 34 + i * 92; box(g, '#f0decb', cx - 4, y - 204, 56, 66, 3); box(g, lin(g, 0, y - 200, 0, y - 140, ['#ff8fa8', '#ffd98a', '#8fd0ff'][i], '#5a3b78'), cx, y - 200, 48, 58); g.fillStyle = 'rgba(40,20,60,.75)'; if (i === 0) { disc(g, 'rgba(40,20,60,.75)', cx + 24, y - 180, 6); poly(g, 'rgba(40,20,60,.75)', cx + 10, y - 142, cx + 22, y - 174, cx + 40, y - 186, cx + 30, y - 166, cx + 34, y - 142); } else if (i === 1) { disc(g, 'rgba(40,20,60,.75)', cx + 18, y - 178, 6); g.fillRect(cx + 12, y - 172, 12, 30); line(g, 'rgba(40,20,60,.75)', 3, cx + 26, y - 164, cx + 40, y - 172); disc(g, 'rgba(40,20,60,.75)', cx + 34, y - 156, 8, 11); } else { poly(g, 'rgba(40,20,60,.75)', cx + 8, y - 142, cx + 8, y - 182, cx + 22, y - 172, cx + 22, y - 182, cx + 38, y - 172, cx + 38, y - 142); } }
  for (let i = 0; i < 4; i++) { const cx = x + 22 + i * 70; glow(g, cx + 24, y - 56, 60, '#ffd27a', 0.45); box(g, lin(g, 0, y - 104, 0, y, '#fff3c4', '#ffc05c'), cx, y - 104, 50, 104, 2); for (const m of [16, 33]) box(g, '#7a5470', cx + m, y - 104, 2, 104); box(g, '#7a5470', cx, y - 70, 50, 3); }
  g.font = '26px ' + FD; g.textAlign = 'center'; g.fillStyle = 'rgba(70,40,80,.72)'; g.fillText('DRAMA  \u2022  MUSIC  \u2022  ART', x + w / 2, y - 107, 280); g.textAlign = 'left';
}
function pghZinc(g, x, y, w, h, seed, front = 0) { // the Gates and Hillman Centers: dark zinc shingles and windows wherever someone needed one
  box(g, lin(g, x, 0, x + w, 0, '#262244', '#3a3560', '#524c80'), x, y, w, h); const r = seeded(seed);
  for (let j = 0; j * 22 < h; j++) for (let i = -1; i * 58 < w; i++) { const px = Math.max(x, x + i * 58 + (j % 2) * 29), pw = Math.min(x + w, x + i * 58 + (j % 2) * 29 + 56) - px; if (pw > 0) { g.globalAlpha = 0.1 + r() * 0.14; box(g, r() > 0.5 ? '#8f88c8' : '#0f0c26', px, y + j * 22, pw, 20.5); } } g.globalAlpha = 1;
  for (let yy = y + 20, j = 0; yy < y + h - 40; yy += 58, j++) for (let xx = x + 12; xx < x + w - 34; xx += 40 + r() * 34) { const ww = 22 + r() * 16, hh = 30 + r() * 12, dy = r() * 12, lit = r() < 0.68, c = r() < 0.25 ? '#cfe6ff' : '#ffd98a'; if (xx + ww > x + w - 8) break; if (lit) glow(g, xx + ww / 2, yy + dy + hh / 2, 36, c, 0.35); box(g, '#e9d9a8', xx - 3, yy + dy - 3, ww + 6, hh + 6, 1); box(g, lit ? c : '#1c1938', xx, yy + dy, ww, hh); if (lit) { box(g, 'rgba(255,255,255,.35)', xx, yy + dy, ww, hh * 0.3); if (r() < 0.45) { disc(g, 'rgba(50,30,70,.65)', xx + ww * 0.45, yy + dy + hh * 0.55, 4.4); box(g, 'rgba(50,30,70,.65)', xx + ww * 0.45 - 6, yy + dy + hh * 0.68, 12, hh * 0.32, 3); } } }
  if (front) { box(g, 'rgba(219,228,255,.5)', x + w - 2, y, 2, h); }
}
function pghGates(g) {
  if (!inView(g, 9130, 760)) return;
  pghZinc(g, 9290, 96, 330, 490, 5); pghSnowLine(g, 9286, 9624, 96, 10); pghZinc(g, 9150, 268, 176, 320, 9); pghSnowLine(g, 9146, 9328, 268, 10);
  // glass lobby at the foot, where the bridge arrives
  glow(g, 9240, 520, 130, '#ffe0a0', 0.5); box(g, '#e9d9a8', 9166, 458, 140, 118, 3); box(g, lin(g, 0, 462, 0, 576, '#fff3c4', '#ffc766'), 9171, 463, 130, 113); for (let i = 1; i < 5; i++) box(g, '#4a4270', 9171 + i * 26, 463, 2.4, 113); box(g, '#4a4270', 9171, 512, 130, 3);
  box(g, '#17143a', 9154, 424, 168, 32, 5); box(g, '#2c2856', 9157, 427, 162, 26, 4); g.font = '20px ' + FD; g.textAlign = 'center'; g.fillStyle = '#ffe9b0'; g.fillText('GATES + HILLMAN', 9238, 447, 150); g.textAlign = 'left';
  for (const m of [9382, 9574]) box(g, lin(g, m, 0, m + 8, 0, '#6f88b8', '#eaf3ff', '#7f94c4'), m, 100, 8, 480); box(g, 'rgba(190,225,255,.16)', 9390, 100, 184, 480); box(g, '#cfdcf6', 9376, 92, 212, 12, 3); disc(g, '#8b7a3c', 9480, 98, 13); disc(g, '#ffd977', 9480, 98, 9);
}
function pghUnderBridge(g) { // the quiet path below: piers, a robot race course and a garden wall
  const x0 = PGH.bridge * T, x1 = PGH.gates * T, y = 832; if (!inView(g, x0 - 10, x1 - x0 + 20)) return;
  box(g, lin(g, 0, 590, 0, y, '#17153a', '#302e66', '#4a4888'), x0, 594, x1 - x0, 246);
  for (let x = x0 + 30; x < x1 - 40; x += 176) if (inView(g, x, 150)) { g.fillStyle = '#5f5b98'; g.beginPath(); g.arc(x + 70, 752, 62, Math.PI, 0); g.lineTo(x + 132, y); g.lineTo(x + 8, y); g.fill(); g.fillStyle = lin(g, 0, 700, 0, y, '#15133a', '#2a2860'); g.beginPath(); g.arc(x + 70, 752, 52, Math.PI, 0); g.lineTo(x + 122, y); g.lineTo(x + 18, y); g.fill(); }
  for (const cx of [8420, 8940]) for (const m of [-1, 1]) { line(g, '#2c2a55', 26, cx + m * 12, y, cx + m * 104, 640); line(g, '#8f97cc', 8, cx + m * 12 + 7, y, cx + m * 104 + 7, 640); }
  poly(g, '#8a90c8', x0, 806, x1, 806, x1, y, x0, y); box(g, '#dfe6ff', x0, 802, x1 - x0, 7, 3); // robot race course: a wavy painted line through numbered gates
  g.strokeStyle = '#ffffff'; g.lineWidth = 4; g.setLineDash([18, 12]); g.beginPath(); for (let x = x0; x <= x1; x += 12) g.lineTo(x, 818 + Math.sin(x * 0.016) * 5); g.stroke(); g.setLineDash([]);
  for (let i = 0; i < 6; i++) { const x = x0 + 150 + i * 210; for (const m of [-21, 21]) box(g, i % 2 ? '#7f8ad0' : '#a55a78', x + m - 2.5, 764, 5, 46, 2); box(g, i % 2 ? '#7f8ad0' : '#a55a78', x - 24, 758, 48, 14, 3); g.font = '12px ' + FD; g.textAlign = 'center'; g.fillStyle = '#fff'; g.fillText('GATE ' + (i + 1), x, 769); g.textAlign = 'left'; }
}
function pghPlaza(g) { // the lawn in front of Hamerschlag Hall, dressed for a ball game
  if (!inView(g, 9780, 1400)) return;
  const y = 832; for (const [x, h] of [[9824, 150], [11060, 190], [11130, 140]]) pghPine(g, x, y + 2, h, '#27335f', '#3f4e86');
  box(g, lin(g, 0, 770, 0, y, '#4a4688', '#6d69ad'), 9950, 778, 1090, 60); box(g, '#dfe6ff', 9946, 772, 1098, 9, 4); // low wall behind which the crowd stands
  for (let i = 0; i < 9; i++) { const x = 9966 + i * 120; box(g, i % 2 ? '#c41230' : '#f2f4ff', x, 790, 104, 28, 3); g.font = '19px ' + FD; g.textAlign = 'center'; g.fillStyle = i % 2 ? '#fff' : '#c41230'; g.fillText(['GO TARTANS', 'WOOF!', 'HOME AT LAST', 'NO CURVE', 'PLAID ALL DAY', 'PAWS UP', 'FINAL EXAM', 'BARK LOUDER', 'SIT. STAY. WIN'][i], x + 52, 811, 96); } g.textAlign = 'left';
}
function pghWorld(g) { pghHillside(g); pghBridgeTowers(g); pghHollow(g); pghTunnel(g); pghCutScene(g); pghDigSite(g); pghPurnell(g); pghUnderBridge(g); pghGates(g); pghPlaza(g); }
// ---- Terrain --------------------------------------------------------------------
function pghBrickwork(g, x0, x1, y0, y1, cols, bw = 48, bh = 15, a = 0.2) { // tied to world position, so neighbours match
  const v = g.view, lo = v ? Math.max(x0, v.x - bw) : x0, hi = v ? Math.min(x1, v.x + v.w + bw) : x1;
  for (let j = Math.floor(y0 / bh); j * bh < y1; j++) for (let i = Math.floor(lo / bw) - 1; i * bw < hi; i++) {
    const q = Math.abs(Math.sin(i * 12.9898 + j * 78.233) * 43758.5) % 1, bx = Math.max(x0, i * bw + (j % 2) * bw / 2), w = Math.min(x1, i * bw + (j % 2) * bw / 2 + bw - 3) - bx, by = Math.max(y0, j * bh), h = Math.min(y1, j * bh + bh - 3) - by;
    if (w > 0 && h > 0) { g.globalAlpha = a * (0.6 + q * 0.8); box(g, cols[Math.floor(q * cols.length)], bx, by, w, h, 2); }
  }
  g.globalAlpha = 1;
}
function pghEdges(g, x0, x1, y, h, a = 0.55) { for (const [p, q] of [[x0, x0 + 26], [x1, x1 - 26]]) { g.fillStyle = lin(g, p, 0, q, 0, `rgba(15,12,45,${a})`, 'rgba(15,12,45,0)'); g.fillRect(Math.min(p, q), y, 26, h); } }
function pghStreet(g, x0, x1, y, h, plaid) { // brick and riveted steel under fresh snow
  g.save(); roundPath(g, x0, y, x1 - x0, h, 8); g.clip();
  box(g, lin(g, 0, y, 0, y + h - 40, '#8d5a72', '#66406a', '#352a58'), x0, y, x1 - x0, h); pghBrickwork(g, x0, x1, y + 46, y + h, ['#e59a8a', '#4b3568', '#a86a78']);
  box(g, lin(g, 0, y + 12, 0, y + 42, '#7d86b8', '#454a80'), x0, y + 12, x1 - x0, 28);
  if (plaid) { // the plaza wears a tartan ribbon
    g.save(); g.beginPath(); g.rect(x0, y + 12, x1 - x0, 28); g.clip(); g.fillStyle = tartanFill(g); g.fillRect(x0, y + 12, x1 - x0, 28); g.fillStyle = lin(g, 0, y + 12, 0, y + 40, 'rgba(255,255,255,.18)', 'rgba(30,0,30,.4)'); g.fillRect(x0, y + 12, x1 - x0, 28); g.restore();
  } else for (let x = Math.ceil(x0 / 32) * 32 + 16; x < x1; x += 32) { disc(g, '#2c2f60', x, y + 29.5, 4); disc(g, '#b9c3ec', x - 0.8, y + 28.4, 2.7); }
  box(g, 'rgba(230,238,255,.6)', x0, y + 15, x1 - x0, 2); box(g, 'rgba(20,18,50,.5)', x0, y + 38, x1 - x0, 4);
  pghEdges(g, x0, x1, y, h); g.restore(); snowCap(g, x0, x1, y, pghSeed(x0) + 4, 17);
}
function pghCliff(g, x0, x1, y, h) { // Mount Washington's rock, a retaining wall, and a flight of the city's famous steps
  g.save(); roundPath(g, x0, y, x1 - x0, h, 14); g.clip(); box(g, lin(g, x0, 0, x1, 0, '#3d3768', '#6d659f', '#9a92c4'), x0, y, x1 - x0, h);
  const r = seeded(61); for (let i = 0; i < 17; i++) { const yy = y + 40 + i * 32, d = r() * 26; g.fillStyle = i % 2 ? 'rgba(32,26,70,.32)' : 'rgba(205,200,240,.13)'; g.beginPath(); g.moveTo(x0, yy + d); for (let x = x0; x <= x1; x += 48) g.lineTo(x, yy + d - 12 + r() * 24); g.lineTo(x1, yy + d + 24); for (let x = x1; x >= x0; x -= 64) g.lineTo(x, yy + d + 14 + r() * 14); g.fill(); }
  for (let i = 0; i < 16; i++) { const x = x0 + r() * 380, yy = y + 90 + r() * 450; g.fillStyle = '#eaf0ff'; g.globalAlpha = 0.8; g.beginPath(); g.moveTo(x, yy); g.quadraticCurveTo(x + 22, yy - 13, x + 52, yy - 3); g.quadraticCurveTo(x + 24, yy + 1, x, yy); g.fill(); } g.globalAlpha = 1;
  box(g, lin(g, 0, y + 14, 0, y + 92, '#a9a4d2', '#5d5790'), x0, y + 14, x1 - x0, 66); for (let i = 0; i < 7; i++) { g.fillStyle = 'rgba(28,22,64,.6)'; g.beginPath(); g.arc(x0 + 28 + i * 58, y + 56, 17, Math.PI, 0); g.lineTo(x0 + 45 + i * 58, y + 80); g.lineTo(x0 + 11 + i * 58, y + 80); g.fill(); }
  for (let k = 0; k < 4; k++) { // zigzag of public steps, one street lamp per landing
    const ya = y + 470 - k * 98, left = k % 2, xa = left ? x1 - 60 : x0 + 60, xb = left ? x0 + 60 : x1 - 60, n = 13;
    for (let i = 0; i < n; i++) { const t = i / n; box(g, '#e8edff', xa + (xb - xa) * t - 12, ya - 98 * t - 4, 25, 4, 1); box(g, '#4b4580', xa + (xb - xa) * t - 12, ya - 98 * t, 25, 7); }
    line(g, '#c9b05a', 2.6, xa, ya - 26, xb, ya - 124); line(g, 'rgba(201,176,90,.6)', 1.6, xa, ya - 15, xb, ya - 113); for (let i = 0; i <= 6; i++) line(g, '#c9b05a', 2, xa + (xb - xa) * i / 6, ya - 98 * i / 6, xa + (xb - xa) * i / 6, ya - 26 - 98 * i / 6);
    glow(g, xb, ya - 134, 46, '#ffd98a', 0.6); line(g, '#2b2546', 3, xb, ya - 98, xb, ya - 134); disc(g, '#fff3c8', xb, ya - 138, 5.5);
  }
  pghEdges(g, x0, x1, y, h, 0.4); g.restore(); snowCap(g, x0, x1, y, 77, 19);
}
function pghDeck(g, x0, x1, y, h) { // bridge deck: gold girder on a stone pier
  const w = x1 - x0; box(g, lin(g, x0, 0, x1, 0, '#4a4478', '#8a84b8', '#5d5790'), x0 + 24, y + 58, w - 48, h); pghBrickwork(g, x0 + 24, x1 - 24, y + 62, y + h, ['#c9c4ea', '#2f2a5c', '#7a74ac'], 62, 26, 0.3); box(g, '#b9b4de', x0 + 14, y + 58, w - 28, 12, 3);
  g.fillStyle = lin(g, x0 + 24, 0, x0 + 110, 0, 'rgba(15,12,45,.6)', 'rgba(15,12,45,0)'); g.fillRect(x0 + 24, y + 70, 90, h);
  box(g, lin(g, 0, y + 10, 0, y + 64, '#ffd365', '#dc981c', '#94600d'), x0, y + 10, w, 52, 5); for (let x = x0 + 8; x < x1 - 40; x += 56) { poly(g, 'rgba(98,58,6,.5)', x + 6, y + 50, x + 24, y + 26, x + 42, y + 50); line(g, '#ffe08a', 3, x + 24, y + 22, x + 2, y + 54); line(g, '#c98a1c', 3, x + 24, y + 22, x + 46, y + 54); disc(g, '#8a5a10', x + 24, y + 22, 3.4); }
  box(g, '#ffe9a8', x0 + 3, y + 11, w - 6, 4, 2); box(g, 'rgba(90,50,0,.45)', x0 + 2, y + 58, w - 4, 4);
}
function pghIce(g, x0, x1, y) { // black ice: a hard blue gloss with the bridge lights caught in it
  box(g, lin(g, 0, y - 4, 0, y + 20, '#ffffff', '#bfeaff', '#58b3ea', '#2f7fc4'), x0 - 2, y - 4, x1 - x0 + 4, 22, 9); box(g, 'rgba(255,255,255,.95)', x0 + 5, y - 3, x1 - x0 - 10, 3.4, 2);
  const r = seeded(pghSeed(x0)); for (let x = x0 + 14; x < x1 - 34; x += 34 + r() * 40) { line(g, 'rgba(255,255,255,.95)', 2.6, x, y + 11, x + 11, y + 3); line(g, 'rgba(255,255,255,.7)', 1.8, x + 8, y + 12, x + 16, y + 5); if (r() < 0.6) glow(g, x + 26, y + 8, 15, '#ffe9a8', 0.75); }
  for (let x = x0 + 10; x < x1 - 8; x += 15 + r() * 22) { const h = 10 + r() * 22; poly(g, lin(g, 0, y + 16, 0, y + 16 + h, '#e9f8ff', 'rgba(150,215,255,.5)'), x - 4, y + 15, x + 4, y + 15, x, y + 16 + h); }
}
function pghTunnelFloor(g, x0, x1, y, h) { // worn concrete, a maintenance rail and a drain that never dries
  g.save(); g.beginPath(); g.rect(x0, y - 2, x1 - x0, h); g.clip(); box(g, lin(g, 0, y, 0, y + 130, '#8d7480', '#54394e', '#2a1a30'), x0, y, x1 - x0, h); pghBrickwork(g, x0, x1, y + 52, y + h, ['#b06a5a', '#2c1830', '#7a4448'], 46, 19, 0.3);
  box(g, lin(g, 0, y, 0, y + 14, '#f2d9bd', '#b59a9a'), x0, y, x1 - x0, 13, 3); box(g, 'rgba(255,190,110,.35)', x0, y + 1, x1 - x0, 3); box(g, '#2a1a30', x0, y + 26, x1 - x0, 16); box(g, '#6fb8a8', x0, y + 33, x1 - x0, 9); box(g, 'rgba(210,255,240,.6)', x0, y + 33, x1 - x0, 2);
  for (let x = Math.ceil(x0 / 26) * 26; x < x1; x += 26) box(g, '#4a3347', x, y + 25, 6, 18, 1); for (let x = Math.ceil(x0 / 128) * 128; x < x1; x += 128) line(g, 'rgba(40,20,40,.5)', 2, x, y + 2, x, y + 13);
  pghEdges(g, x0, x1, y, h, 0.5); g.restore();
}
function pghBasement(g, x0, x1, y, h, kind) { // campus never sleeps: lit basement windows under the lawn
  g.save(); roundPath(g, x0, y, x1 - x0, h, 8); g.clip(); box(g, lin(g, x0, 0, x1, 0, '#8a6f90', '#b3949c', '#7d6488'), x0, y, x1 - x0, h); box(g, lin(g, 0, y, 0, y + 74, '#4a3a5e', '#6b5474', 'rgba(107,84,116,0)'), x0, y, x1 - x0, 74); pghBrickwork(g, x0, x1, y + 34, y + h, ['#e8cdb8', '#5a4474', '#c9a79c'], 42, 14, 0.2);
  box(g, '#e6d3c6', x0, y + 62, x1 - x0, 8); const w = x1 - x0;
  for (let f = 0, yy = y + 96; yy < 900; f++, yy += 150) {
    const n = Math.max(1, Math.floor((w - 20) / 112)), sp = w / n;
    for (let i = 0; i < n; i++) {
      const wx = x0 + sp * (i + 0.5) - 42, scene = [0, 7, 3, 1, 7, 5, 2, 4, 7, 6][(kind * 3 + f * 4 + i * 7) % 10]; box(g, '#f0decb', wx - 6, yy - 6, 96, 100, 4); box(g, lin(g, 0, yy, 0, yy + 88, '#7a5a78', '#c98f6c'), wx, yy, 84, 88); g.save(); g.beginPath(); g.rect(wx, yy, 84, 88); g.clip(); glow(g, wx + 42, yy + 10, 80, '#ffd98a', 0.5);
      if (scene === 7) { box(g, '#3a3160', wx, yy, 84, 88); for (let q = 0; q < 9; q++) box(g, 'rgba(160,150,210,.28)', wx + 3, yy + 4 + q * 7, 78, 4); g.restore(); box(g, '#5a4468', wx + 40, yy, 4, 88); pghSnowLine(g, wx - 8, wx + 92, yy + 94, 5); continue; } // gone home, blinds down
      const ink = '#4a2f52', head = (a, b) => { disc(g, ink, wx + a, yy + b, 8); g.beginPath(); g.ellipse(wx + a, yy + b + 25, 13, 18, 0, Math.PI, 0); g.fill(); };
      if (scene === 0) { for (const m of [8, 48]) { head(m + 14, 46); box(g, '#2c2146', wx + m, yy + 48, 30, 22, 3); box(g, '#8fd8ff', wx + m + 3, yy + 51, 24, 15, 1); } box(g, '#5e3f58', wx, yy + 72, 84, 16); } // the cluster
      else if (scene === 1) { box(g, '#2f6a52', wx + 8, yy + 14, 68, 40, 2); line(g, '#e9fff2', 1.8, wx + 16, yy + 26, wx + 40, yy + 26); line(g, '#e9fff2', 1.8, wx + 16, yy + 36, wx + 58, yy + 36); line(g, '#ffe08a', 2, wx + 50, yy + 44, wx + 58, yy + 20, wx + 68, yy + 44); head(62, 56); }
      else if (scene === 2) { for (let j = 0; j < 3; j++) { box(g, '#5e3f58', wx, yy + 24 + j * 28, 84, 4); for (let q = 0; q < 11; q++) box(g, ['#c41230', '#ffd98a', '#4f8f7f', '#8fa6e8', '#f2e2d0'][(q * 3 + j) % 5], wx + 4 + q * 7, yy + 6 + j * 28 + (q % 3) * 2, 5.4, 18 - (q % 3) * 2); } }
      else if (scene === 3) { head(26, 40); g.strokeStyle = '#ffd24d'; g.lineWidth = 6; g.beginPath(); g.arc(wx + 54, yy + 46, 17, 0, TAU); g.stroke(); disc(g, '#ffd24d', wx + 58, yy + 26, 13); disc(g, '#a8741c', wx + 58, yy + 26, 8); } // band practice
      else if (scene === 4) { box(g, '#8fa6e8', wx + 18, yy + 44, 40, 26, 6); disc(g, '#fff', wx + 30, yy + 55, 5); disc(g, '#fff', wx + 46, yy + 55, 5); disc(g, ink, wx + 31, yy + 56, 2.4); disc(g, ink, wx + 47, yy + 56, 2.4); line(g, '#8fa6e8', 3, wx + 38, yy + 44, wx + 38, yy + 32); disc(g, '#ff5a6e', wx + 38, yy + 30, 4); for (const m of [24, 38, 52]) disc(g, ink, wx + m, yy + 75, 6); } // a robot, waiting for its race
      else if (scene === 5) { box(g, '#5e3f58', wx, yy + 66, 84, 22); disc(g, ink, wx + 32, yy + 60, 9); box(g, ink, wx + 34, yy + 56, 36, 12, 6); g.font = '15px ' + FD; g.fillStyle = '#fff6df'; g.fillText('z', wx + 44, yy + 44); g.font = '21px ' + FD; g.fillText('Z', wx + 54, yy + 32); } // all-nighter, lost
      else { head(28, 44); head(58, 48); box(g, '#fff6e6', wx + 38, yy + 58, 9, 12, 2); disc(g, 'rgba(255,255,255,.6)', wx + 43, yy + 50, 4); }
      g.restore(); box(g, '#5a4468', wx + 40, yy, 4, 88); box(g, '#5a4468', wx, yy + 40, 84, 3); box(g, 'rgba(255,255,255,.18)', wx, yy, 84, 88); pghSnowLine(g, wx - 8, wx + 92, yy + 94, 5);
    }
  }
  box(g, lin(g, 0, 760, 0, 960, 'rgba(40,26,70,0)', 'rgba(40,26,70,.55)'), x0, 760, w, 200); pghEdges(g, x0, x1, y, h, 0.45); g.restore(); snowCap(g, x0, x1, y, pghSeed(x0) + 4, 18);
}
function pghGround(g, x0, x1, y, r, h) {
  const z = pghZone(x0 + 40), t0 = PGH.tunnel * T;
  if (x0 < t0 && x1 > t0) { pghStreet(g, x0, t0 + 10, y, h); pghTunnelFloor(g, t0, x1, y, h); return; }
  if (z === 'tunnel') pghTunnelFloor(g, x0, x1, y, h);
  else if (z === 'cliff' && y < 500) pghCliff(g, x0, x1, y, h);
  else if (z === 'river' && x0 < PGH.hollow * T) pghDeck(g, x0, x1, y, h);
  else if (y < 700 && x1 <= PGH.arena * T) pghBasement(g, x0, x1, y, h, pghSeed(x0 / T) % 7);
  else pghStreet(g, x0, x1, y, h, z === 'arena');
}
// Tunnel masonry: the false wall in front of the machine room has to match it brick for brick
function pghMasonry(g, x0, x1, y0, y1) { box(g, lin(g, 0, 320, 0, 576, '#8f5e58', '#a8705f', '#7a4a4c'), x0, y0, x1 - x0, y1 - y0); pghBrickwork(g, x0, x1, y0, y1, ['#e0a084', '#4a2838', '#c4836a', '#8a4c4c'], 40, 17, 0.42); }
function pghTunnelRoof(g, x0, x1) { // three rows of ground seen in section: snow, soil with its lost property, brick vault
  const v = g.view || { x: x0, w: x1 - x0 }, a = Math.max(x0, v.x - 4), b = Math.min(x1, v.x + v.w + 4), y = 128;
  box(g, lin(g, 0, y, 0, y + 140, '#6a4f60', '#533a50', '#402a42'), a, y, b - a, 142); const r = seeded(83);
  for (let i = 0; i < 230; i++) { const x = x0 + r() * (x1 - x0), yy = y + 22 + r() * 104, s = 3 + r() * 8, c = r(); if (inView(g, x, 20)) { g.globalAlpha = 0.5; disc(g, c > 0.6 ? '#8f7486' : c > 0.3 ? '#2c1a32' : '#a88a86', x, yy, s, s * 0.62, c * 3); } } g.globalAlpha = 1;
  for (let i = 0; i < 26; i++) { const x = x0 + 40 + r() * (x1 - x0 - 80); if (!inView(g, x, 40)) continue; g.strokeStyle = 'rgba(190,150,130,.5)'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x, y + 16); g.quadraticCurveTo(x + 9, y + 36, x - 7, y + 52 + r() * 24); g.stroke(); }
  if (inView(g, 4340, 420)) { // Oakland is dinosaur country: its museum's Diplodocus is a local celebrity
    g.save(); g.translate(4540, y + 78); const bone = '#eadfce', spine = [[-150, -34], [-128, -36], [-104, -28], [-80, -12], [-54, 0], [-28, -4], [0, -10], [28, -8], [54, 2], [84, 16], [116, 22], [150, 18], [186, 8]]; // long neck, big ribs, longer tail
    for (let i = 0; i < 6; i++) { const x = -38 + i * 14, l = [22, 32, 38, 38, 32, 22][i]; g.strokeStyle = bone; g.lineWidth = 3.6; g.beginPath(); g.moveTo(x, -5); g.quadraticCurveTo(x - 9, l * 0.6, x + 5, l); g.stroke(); } for (const [x, k] of [[-44, -1], [44, 1]]) { line(g, bone, 6.5, x, 2, x + k * 7, 24, x + k * 1, 46); line(g, bone, 5, x + k - 7, 47, x + k + 9, 47); }
    g.strokeStyle = bone; g.lineWidth = 4; g.beginPath(); spine.forEach(([a1, b1], i) => i ? g.lineTo(a1, b1) : g.moveTo(a1, b1)); g.stroke(); for (let i = 1; i < 34; i++) { const q = i / 34 * 12, n = Math.floor(q), f = q - n, [ax, ay] = spine[n], [bx, by] = spine[Math.min(12, n + 1)]; disc(g, bone, ax + (bx - ax) * f, ay + (by - ay) * f, 4.6 - Math.abs(i - 15) * 0.13, 5.6 - Math.abs(i - 15) * 0.14); }
    g.fillStyle = '#f6eee0'; g.beginPath(); g.moveTo(-146, -42); g.quadraticCurveTo(-160, -52, -174, -40); g.quadraticCurveTo(-184, -34, -180, -28); g.lineTo(-150, -27); g.closePath(); g.fill(); disc(g, '#402a42', -160, -38, 3.6); g.restore();
  }
  const lost = (x, fn) => { if (inView(g, x - 40, 80)) { g.save(); g.translate(x, y + 78); fn(); g.restore(); } };
  lost(4060, () => { g.rotate(-0.3); box(g, '#c9b27a', -20, -13, 40, 26, 5); box(g, '#8a6a3a', -20, -3, 40, 5); g.font = '13px ' + FD; g.textAlign = 'center'; g.fillStyle = '#5a3a1a'; g.fillText('1900', 0, 11); g.textAlign = 'left'; }); // the year the school was founded
  lost(4860, () => { g.rotate(0.25); box(g, '#2c2146', -14, -20, 28, 40, 4); box(g, '#9fd0a8', -10, -16, 20, 9, 1); for (let i = 0; i < 9; i++) box(g, '#c9c0dd', -10 + (i % 3) * 7.4, -3 + Math.floor(i / 3) * 7, 5, 5, 1); });
  lost(5240, () => { g.strokeStyle = '#d0a052'; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 15, 0.5, 5.8); g.stroke(); });
  lost(5560, () => { g.rotate(0.16); box(g, '#b9b3cf', -30, -6, 60, 12, 5); disc(g, '#8a84a8', -20, 9, 7); disc(g, '#8a84a8', 20, 9, 7); poly(g, '#b9b3cf', -10, -6, 0, -18, 16, -6); }); // half a buggy
  lost(5860, () => { g.rotate(-0.5); disc(g, '#f3eadb', -17, -4, 6); disc(g, '#f3eadb', -17, 5, 6); disc(g, '#f3eadb', 17, -4, 6); disc(g, '#f3eadb', 17, 5, 6); box(g, '#f3eadb', -17, -4, 34, 9); }); // a very good bone
  pghMasonry(g, a, b, y + 132, y + 192); g.fillStyle = 'rgba(40,18,40,.5)'; g.fillRect(a, y + 128, b - a, 6); box(g, '#d8a58a', a, y + 184, b - a, 8); box(g, 'rgba(30,10,30,.55)', a, y + 190, b - a, 3);
  for (let x = Math.ceil(a / 176) * 176; x < b; x += 176) { box(g, lin(g, x - 9, 0, x + 9, 0, '#2a1c38', '#8f7a9c', '#3a2848'), x - 9, y + 132, 18, 62); disc(g, '#cbb8d4', x, y + 148, 3); disc(g, '#cbb8d4', x, y + 176, 3); }
  for (let x = x0 + 60, i = 0; x < x1 - 40; x += 210, i++) if (inView(g, x - 60, 160)) { if (i % 3 === 0) pghLamp(g, x, y, 92); else if (i % 3 === 1) { pghPine(g, x, y + 2, 96, '#27335f', '#3f4e86'); pghPine(g, x + 38, y + 2, 66, '#27335f', '#3f4e86'); } else { for (let q = 0; q < 6; q++) box(g, ['#c41230', '#f2f4ff'][q % 2], x - 40 + q * 18, y - 34, 6, 34, 2); box(g, '#c41230', x - 44, y - 29, 106, 6, 3); } }
  snowCap(g, x0, x1, y, 84, 17, false);
}
function pghBoiler(g, x0, x1, y0, y1) { // a riveted boiler, warm enough to nap on
  const w = x1 - x0, h = y1 - y0; box(g, '#2a1a30', x0 + 8, y1 - 14, w - 16, 14, 3); box(g, lin(g, 0, y0, 0, y1 - 10, '#ffd3a0', '#d9824a', '#9a4a34', '#5a2636'), x0, y0, w, h - 10, 20); box(g, lin(g, 0, y0, 0, y0 + 14, '#fff0cf', '#e9a468'), x0 + 6, y0, w - 12, 12, 6);
  for (const m of w > 90 ? [16, w - 24] : [10, w - 17]) { box(g, 'rgba(60,20,40,.4)', x0 + m, y0 + 6, 8, h - 20); for (let yy = y0 + 22; yy < y1 - 16; yy += 17) disc(g, '#ffe0b8', x0 + m + 4, yy, 2.4); }
  const cx = (x0 + x1) / 2, cy = y1 - 46; disc(g, '#3a1826', cx, cy, Math.min(26, w * 0.32)); disc(g, rad(g, cx, cy, 26, '#fff3b0', '#ffab3d', '#d5401f'), cx, cy, Math.min(20, w * 0.25)); for (const m of [-8, 0, 8]) box(g, '#3a1826', cx + m - 1.5, cy - 20, 3, 40); glow(g, cx, cy, 64, '#ff9a3d', 0.5);
  if (h > 150) { disc(g, '#3a1826', cx, y0 + 46, 20); disc(g, '#fffbe8', cx, y0 + 46, 16); g.strokeStyle = '#d5203a'; g.lineWidth = 4; g.beginPath(); g.arc(cx, y0 + 46, 11, -0.6, 0.5); g.stroke(); line(g, '#3a1826', 2.6, cx, y0 + 46, cx + 8, y0 + 38); }
}
function pghPlatform(g, x0, x1, y, r) {
  const c = Math.round(x0 / T), row = Math.round(y / T), w = x1 - x0;
  if (c === 60 && row < 5) { if (row === 4) pghTunnelRoof(g, x0, x1); return; }
  if (c === 76) { if (row === 8) { pghMasonry(g, x0, x0 + T, 320, y + 64); pghMasonry(g, x0, x1, y, y + 64); box(g, '#e3b298', x0 + T, y, w - T, 9, 3); box(g, '#d8a58a', x0, y + 56, w, 8, 2); box(g, 'rgba(25,8,28,.5)', x0, 320, 12, y - 256); } return; }
  if (c === 64) { if (row === 12) pghBoiler(g, x0, x1, 640, 832); return; }
  if (c === 85) { if (row === 12) pghBoiler(g, x0, x1, 640, 832); return; }
  if (c === 69) { if (row === 12) pghBoiler(g, x0, x1, 704, 832); return; }
  if (c === 99) { if (row === 8) { box(g, lin(g, x0, 0, x1, 0, '#6d5984', '#dcbca2'), x0, 320, w, 262); pghBrickwork(g, x0, x1, 340, 576, ['#e8cdb8', '#5a4474', '#c9a79c'], 32, 13, 0.3); box(g, '#ead6c2', x0 - 5, 324, w + 10, 12, 3); g.font = '20px ' + FD; g.textAlign = 'center'; g.fillStyle = '#5a3f68'; g.save(); g.translate(x0 + 40, 458); g.rotate(-Math.PI / 2); g.fillText('WAY OUT', 0, 0); g.restore(); g.textAlign = 'left'; snowCap(g, x0, x1, 320, 5, 12); } return; }
  if (c === 150) { if (row === 8) { pghZinc(g, x0, 192, w, 392, 17, 1); snowCap(g, x0, x1, 192, 21, 15); } return; }
  if (c === 126) { pghPauschDeck(g, x0, x1, y); return; }
  if (c === 20) { box(g, lin(g, 0, y, 0, y + 64, '#a9a4d2', '#5d5790'), x0, y, w, 64, 8); pghBrickwork(g, x0 + 3, x1 - 3, y + 8, y + 60, ['#d9d4f4', '#3a3470'], 44, 18, 0.35); for (const m of [14, w - 24]) poly(g, '#4a4480', x0 + m, y + 62, x0 + m + 10, y + 62, x0 + m + 20, y + 92, x0 + m + 14, y + 92); snowCap(g, x0, x1, y, 41, 13); return; }
  if (c === 24) { // canopy of the upper station
    for (const m of [10, w - 18]) box(g, lin(g, x0 + m, 0, x0 + m + 8, 0, '#5a2a44', '#c8605c'), x0 + m, y + 40, 8, 152); box(g, lin(g, 0, y, 0, y + 50, '#c8605c', '#7a3350'), x0 - 8, y + 6, w + 16, 44, 7); box(g, '#f0e0d0', x0 - 12, y + 44, w + 24, 9, 3); g.font = '19px ' + FD; g.textAlign = 'center'; g.fillStyle = '#fff1dc'; g.fillText('GRANDVIEW', x0 + w / 2, y + 37); g.textAlign = 'left'; for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? '#c41230' : '#f6f2ff'; g.beginPath(); g.arc(x0 - 4 + i * 17, y + 53, 8.5, 0, Math.PI); g.fill(); } snowCap(g, x0 - 8, x1 + 8, y, 43, 13); return;
  }
  if (c === 32 || c === 43) { box(g, lin(g, x0, 0, x1, 0, '#a86a0c', '#f2b632', '#ffe08a', '#d99a20'), x0 - 6, y, w + 12, 62, 5); for (let i = 0; i < 4; i++) { const px = x0 + 16 + i * 32; poly(g, '#8f5c10', px - 11, y + 52, px, y + 20, px + 11, y + 52); poly(g, '#ffe9a8', px - 5, y + 48, px, y + 32, px + 5, y + 48); } box(g, '#ffe9a8', x0 - 6, y + 12, w + 12, 4); box(g, 'rgba(80,44,0,.5)', x0 - 6, y + 56, w + 12, 6, 2); snowCap(g, x0 - 6, x1 + 6, y, c, 12); return; }
  if (c === 116) { for (const m of [8, w - 16]) box(g, lin(g, x0 + m, 0, x0 + m + 8, 0, '#8f97b8', '#eef2ff', '#7a82a6'), x0 + m, y + 12, 8, 832 - y - 12); line(g, '#a9b2d0', 5, x0 + 12, y + 60, x1 - 12, 826); line(g, '#8f97b8', 5, x1 - 12, y + 60, x0 + 12, 826); box(g, lin(g, 0, y, 0, y + 26, '#e0b080', '#8a5a4a'), x0, y, w, 64, 4); for (let i = 0; i < 3; i++) box(g, 'rgba(70,40,50,.45)', x0, y + 18 + i * 16, w, 2.4); for (let i = 0; i < 5; i++) poly(g, i % 2 ? '#ffd24d' : '#3a2a44', x0 + i * 26, y + 50, x0 + i * 26 + 26, y + 50, x0 + i * 26 + 18, y + 64, x0 + i * 26 - 8, y + 64); snowCap(g, x0, x1, y, 47, 11); return; }
}
function pghPauschDeck(g, x0, x1, y) { // the footbridge's steel deck; its lights are added live
  const w = x1 - x0; box(g, lin(g, 0, y, 0, y + 64, '#c3cbe8', '#7880ac', '#3a3f70'), x0, y, w, 62, 6); box(g, '#1a1c44', x0, y + 20, w, 17); box(g, 'rgba(255,255,255,.75)', x0, y + 17, w, 2.4); for (let x = Math.ceil(x0 / 128) * 128; x < x1; x += 128) { box(g, 'rgba(20,20,60,.4)', x - 1, y + 2, 2, 60); for (const m of [10, 118]) disc(g, '#dfe6ff', x + m, y + 48, 2.4); } box(g, 'rgba(15,15,50,.5)', x0, y + 56, w, 6, 2); snowCap(g, x0, x1, y, 53, 9, false);
}
// ---- Machinery --------------------------------------------------------------------
function pghCar(g, w) { // an incline car: level cabin on a wedge, warm windows, snow on the roof
  poly(g, '#2a2458', 12, 66, w - 12, 66, w - 26, 84, 26, 176); line(g, '#6f69ac', 4, 26, 172, w - 26, 84); for (const [x, y] of [[36, 168], [w - 34, 92]]) { disc(g, '#1b173c', x, y, 11); disc(g, '#8f8ac4', x, y, 5); }
  for (const m of [0.36, 0.64]) line(g, '#6f69ac', 4, w * m, 68, w * m, 176 - 110 * m);
  box(g, '#5d0b1c', 4, 14, w - 8, 56, 9); box(g, lin(g, 0, 14, 0, 66, '#ef4259', '#c41230', '#8f0d24'), 6, 14, w - 12, 52, 8); box(g, '#ffe3b0', 6, 52, w - 12, 4);
  for (let i = 0; i < 5; i++) { const x = 17 + i * 33; box(g, '#6d0a1c', x - 2, 21, 29, 29, 4); box(g, lin(g, 0, 22, 0, 48, '#fff3c4', '#ffc05c'), x, 23, 25, 25, 3); if (i % 2) { disc(g, 'rgba(90,30,50,.75)', x + 12, 36, 5); box(g, 'rgba(90,30,50,.75)', x + 5, 41, 15, 8, 3); } }
  box(g, lin(g, 0, 0, 0, 16, '#fff1dc', '#d8b48c'), -4, 3, w + 8, 14, 5); pghSnowLine(g, -4, w + 4, 6, 9);
}
function pghMover(g, w, t, m) {
  const cable = (x, y0, y1, c = '#1f1a44') => { line(g, c, 5, x, y0, x, y1); line(g, 'rgba(210,220,255,.6)', 1.6, x + 1, y0, x + 1, y1); };
  if (m.look === 'incline') { putSprite(g, sprite('pghCar', w + 40, 220, q => { q.translate(-w / 2, -30); pghCar(q, w); }), w / 2, 30); glow(g, w / 2, 40, 120, '#ffd27a', 0.3); return; }
  if (m.look === 'gondola') { line(g, '#c98a1c', 5, 14, 4, w / 2, -66); line(g, '#c98a1c', 5, w - 14, 4, w / 2, -66); for (const k of [-15, 15]) { disc(g, '#5a3a08', w / 2 + k, -74, 9); disc(g, '#ffe08a', w / 2 + k, -74, 4); } box(g, '#8f5c10', w / 2 - 22, -72, 44, 8, 3); box(g, lin(g, 0, 0, 0, 40, '#ffe08a', '#e3a21f', '#9c6810'), 0, 2, w, 36, 6); for (let i = 0; i < 6; i++) poly(g, '#3a2a54', 6 + i * 21, 36, 16 + i * 21, 36, 24 + i * 21, 24, 14 + i * 21, 24); pghSnowLine(g, 0, w, 6, 8); return; }
  if (m.look === 'barge') { // a coal barge with a wheelhouse lamp at each end
    poly(g, '#17143a', -8, 6, w + 8, 6, w - 8, 78, 8, 78); poly(g, lin(g, 0, 6, 0, 76, '#c65046', '#7d2338', '#3a1838'), -4, 8, w + 4, 8, w - 10, 74, 10, 74); box(g, '#ffe3c4', 0, 28, w, 5); for (let x = 22; x < w; x += 46) { g.strokeStyle = '#17143a'; g.lineWidth = 8; g.beginPath(); g.arc(x, 48, 12, 0, TAU); g.stroke(); } box(g, lin(g, 0, 0, 0, 14, '#dfe6ff', '#7f88ba'), -8, 0, w + 16, 14, 4); pghSnowLine(g, -6, w + 6, 4, 8);
    for (const x of [4, w - 4]) { glow(g, x, 20, 34, x < 9 ? '#ff5a5a' : '#6dff9a', 0.7); disc(g, x < 9 ? '#ff8a8a' : '#a8ffc4', x, 20, 5); } for (let i = 0; i < 6; i++) { g.globalAlpha = 0.5; box(g, '#dfe6ff', ((i * 61 + t * 0.7) % (w + 40)) - 20, 80 + (i % 3) * 6, 32, 2.4, 1); } g.globalAlpha = 1; return;
  }
  if (m.look === 'cart') { for (const x of [16, w - 16]) { const top = 443 - m.y; line(g, '#1c1222', 4, x, 4, x, top); for (let y = top + 6; y < 0; y += 17) { g.strokeStyle = '#a48fae'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, 3, 6, 0, 0, TAU); g.stroke(); } disc(g, '#1c1222', x, top, 11); disc(g, '#d9b48a', x, top, 5); } box(g, '#2a1a30', -2, 2, w + 4, 40, 6); box(g, lin(g, 0, 0, 0, 40, '#8fd0b8', '#3f8574', '#23524a'), 0, 4, w, 34, 5); for (let i = 0; i < 9; i++) poly(g, i % 2 ? '#ffd24d' : '#2a1a30', i * 22 - 4, 22, i * 22 + 18, 22, i * 22 + 10, 36, i * 22 - 12, 36); box(g, lin(g, 0, 0, 0, 11, '#fff0d6', '#c99a7a'), -3, 0, w + 6, 11, 4); return; }
  if (m.look === 'lift' || m.look === 'glasslift') {
    const glass = m.look === 'glasslift';
    if (glass) { g.globalAlpha = 0.3; box(g, lin(g, 0, -80, w, 0, '#ffffff', '#8fc4ff', '#dff0ff'), 5, -84, w - 10, 84, 8); g.globalAlpha = 0.9; g.strokeStyle = '#dbe9ff'; g.lineWidth = 3; roundPath(g, 5, -84, w - 10, 84, 8); g.stroke(); g.globalAlpha = 1; cable(w / 2, -84, 98 - m.y); }
    else { for (const x of [26, w - 26]) cable(x, 4, 116 - m.y); line(g, '#b99bc8', 4, 26, -66, w - 26, -66); line(g, '#b99bc8', 3, 26, -36, w - 26, -36); }
    box(g, '#1b1736', -2, 2, w + 4, 34, 6); box(g, lin(g, 0, 0, 0, 34, glass ? '#eaf5ff' : '#f0c36a', glass ? '#7fa6e0' : '#b0762a', '#3a3060'), 0, 3, w, 30, 5); if (glass) { for (let i = 0; i < 8; i++) { g.globalAlpha = 0.55 + 0.45 * Math.sin(t * 0.08 + i); box(g, '#9ff0ff', 10 + i * 23, 17, 14, 6, 3); } g.globalAlpha = 1; } else for (let i = 0; i < 9; i++) poly(g, i % 2 ? '#ffd24d' : '#2b2038', i * 22 - 2, 16, i * 22 + 20, 16, i * 22 + 12, 31, i * 22 - 10, 31); box(g, lin(g, 0, 0, 0, 10, '#ffffff', '#b9c2e2'), -4, 0, w + 8, 10, 4); return;
  }
  // the crane's load: a snow-dusted steel beam
  cable(w / 2, -86, -m.y - 60); for (const x of [16, w - 16]) line(g, '#a9b2dc', 3.4, w / 2, -72, x, 4); disc(g, '#ffd24d', w / 2, -80, 11); disc(g, '#8a5a10', w / 2, -80, 5);
  box(g, '#5a1626', 0, 2, w, 36, 3); box(g, lin(g, 0, 0, 0, 14, '#ff9a5a', '#d9562e'), 0, 0, w, 12, 3); box(g, '#a33a28', 6, 12, w - 12, 15); box(g, lin(g, 0, 26, 0, 38, '#ff8a4d', '#a83c22'), 0, 26, w, 11, 3); for (let x = 18; x < w; x += 26) disc(g, '#ffd0a8', x, 32, 2.6); pghSnowLine(g, 0, w, 3, 8);
}
function pghCrumble(g, w, t, wear) {
  if (pghZone(pghAt(g) + 8) === 'tunnel') { // a rusted walkway grate
    box(g, '#2a1a26', 0, 0, w, 24, 3); box(g, lin(g, 0, 0, 0, 24, '#f0a860', '#b0572f', '#6b2c26'), 1, 0, w - 2, 21, 3); for (let i = 0; i < 6; i++) box(g, '#2a1220', 6 + i * 9.4, 7, 5, 9, 1.5); box(g, '#ffd9a0', 2, 0, w - 4, 4, 2); for (const x of [5, w - 5]) disc(g, '#ffe3b8', x, 18, 2); line(g, '#2a1220', 2, 18, 0, 24, 8, 19, 14); if (wear) { glow(g, w / 2, 10, 40, '#ff8a3d', wear * 0.6); line(g, '#2a1220', 3, 40, 0, 34, 9, 43, 14, 38, 21); }
  } else { // the bridge's end plate, only resting on its brackets
    box(g, '#1a1c44', 0, 0, w, 24, 3); box(g, lin(g, 0, 0, 0, 24, '#ffffff', '#aab4dc', '#5d6498'), 1, 0, w - 2, 22, 3); for (let i = 0; i < 4; i++) poly(g, '#e0453a', 6 + i * 15, 18, 14 + i * 15, 18, 19 + i * 15, 8, 11 + i * 15, 8); pghSnowLine(g, 1, w - 1, 2, 5); if (wear) line(g, '#1a1c44', 3, 34, 0, 28, 9, 38, 14, 33, 22);
  }
}
function pghBouncer(g, t, squash) {
  const s = 1 - squash * 0.45, tunnel = pghZone(pghAt(g)) === 'tunnel'; g.save(); g.scale(1 + squash * 0.18, s);
  if (tunnel) { // relief valve with a sprung lid
    box(g, '#2a1a30', -24, -14, 48, 14, 4); box(g, lin(g, -16, 0, 16, 0, '#5a5c78', '#e8eaf8', '#6d7090'), -15, -30, 30, 20, 3); for (let i = 0; i < 3; i++) line(g, '#ffd24d', 4, -17, -27 + i * 6, 17, -24 + i * 6); disc(g, '#3a1826', 0, -35, 33, 9); disc(g, lin(g, 0, -45, 0, -28, '#ff9a8a', '#d5203a'), 0, -38, 31, 8); disc(g, '#ffd8c8', 0, -40, 20, 3.6); for (let i = 0; i < 3; i++) { g.globalAlpha = 0.5 - i * 0.13; disc(g, '#fff', Math.sin(t * 0.09 + i * 2) * 14, -50 - ((t * 0.7 + i * 13) % 34), 6 + i * 3); } g.globalAlpha = 1;
  } else { // the marching band's bass drum
    disc(g, 'rgba(10,8,40,.4)', 0, -1, 34, 6); box(g, '#6d0a1c', -31, -32, 62, 32, 8); g.save(); roundPath(g, -29, -30, 58, 28, 7); g.clip(); g.fillStyle = tartanFill(g); g.fillRect(-30, -32, 60, 34); g.fillStyle = lin(g, -30, 0, 30, 0, 'rgba(20,0,20,.4)', 'rgba(255,255,255,.2)', 'rgba(20,0,20,.35)'); g.fillRect(-30, -32, 60, 34); g.restore();
    for (let i = 0; i < 6; i++) line(g, '#fff3cf', 2, -28 + i * 11, -28, -22.5 + i * 11, -4, -17 + i * 11, -28); disc(g, '#c99a2e', 0, -33, 33, 9); disc(g, rad(g, 6, -36, 34, '#ffffff', '#fbeecb', '#dfc48c'), 0, -34, 29, 7.4);
  } g.restore();
}
function pghHazard(g, t) { // shards of ice, striped like a road works barrier so nobody can say they were not warned
  disc(g, 'rgba(10,8,40,.45)', 0, -1, 33, 6); box(g, '#26214f', -31, -13, 62, 13, 4); for (let i = 0; i < 7; i++) poly(g, i % 2 ? '#ffffff' : '#ff6a2b', Math.max(-29, -32 + i * 10), -2, Math.min(29, -22 + i * 10), -2, Math.min(29, -16 + i * 10), -11, Math.max(-29, -26 + i * 10), -11);
  for (const [x, h, w] of [[-21, 25, 9], [20, 28, 9], [-9, 42, 11], [9, 37, 10]]) { poly(g, '#1d3f78', x - w - 2, -11, x + (x > 0 ? 3 : -3), -15 - h, x + w + 2, -11); poly(g, '#d9f5ff', x - w, -12, x + (x > 0 ? 3 : -3), -11 - h, x + 1, -12); poly(g, '#6fc0f2', x + 1, -12, x + (x > 0 ? 3 : -3), -11 - h, x + w, -12); }
  const k = (t * 0.02) % 3; if (k < 1) { const s = Math.sin(k * Math.PI) * 7; poly(g, '#fff', -9 - s, -38, -9, -40, -9 + s, -38, -9, -36); poly(g, '#fff', -11, -38, -9, -38 - s, -7, -38, -9, -38 + s); }
}
function pghVent(g, t, state, clock) { // a floor vent with an honest gauge: green, amber, steam
  box(g, '#1c1222', -31, -9, 62, 10, 3); box(g, lin(g, 0, -10, 0, 0, '#ffd9b0', '#a0604a'), -29, -10, 58, 8, 3); for (let i = 0; i < 6; i++) box(g, '#1c1222', -24 + i * 8.6, -8.4, 5, 5, 1);
  const warn = state === 'warn', on = state === 'on', c = on ? '#ff4a3d' : warn ? '#ffc23d' : '#6cf09a';
  line(g, '#5a4468', 4, 38, 0, 38, -20); disc(g, '#1c1222', 38, -28, 12); disc(g, '#fffbe8', 38, -28, 9); g.save(); g.translate(38, -28); g.rotate(on ? 1.9 + Math.sin(t * 0.9) * 0.12 : warn ? 0.4 + Math.sin(t * 0.8) * 0.4 : -1.4); line(g, '#d5203a', 2.6, 0, 2, 0, -7); g.restore(); glow(g, 38, -28, 26, c, on || warn ? 0.85 : 0.35); disc(g, c, 38, -11, 4);
  if (warn) { const q = (clock - 170) / 40; for (let i = 0; i < 4; i++) { const u = ((t * 1.4 + i * 9) % 36) / 36; g.globalAlpha = (1 - u) * 0.75; disc(g, '#fff', Math.sin(t * 0.3 + i * 2) * 9, -12 - u * (22 + q * 26), 5 + u * 9); } glow(g, 0, -10, 46, '#ffc23d', 0.35 + q * 0.4); g.globalAlpha = 1; }
  if (on) {
    const out = Math.min(1, clock / 6) * Math.min(1, (80 - clock) / 12), H1 = 178 * out; glow(g, 0, -80, 120, '#ffe0b0', 0.35);
    g.fillStyle = lin(g, 0, 0, 0, -H1, 'rgba(255,255,255,.95)', 'rgba(255,240,225,.75)', 'rgba(255,235,215,.05)'); g.beginPath(); g.moveTo(-15, -8); g.quadraticCurveTo(-17, -H1 * 0.5, -31, -H1); g.lineTo(31, -H1); g.quadraticCurveTo(17, -H1 * 0.5, 15, -8); g.fill();
    for (let i = 0; i < 11; i++) { const u = ((t * 2.6 + i * 17) % 187) / 187, y = -12 - u * H1; g.globalAlpha = (1 - u * 0.75) * 0.85; disc(g, i % 3 ? '#ffffff' : '#ffe9d6', Math.sin(t * 0.35 + i * 1.9) * (5 + u * 12), y, 10 + u * 17); } g.globalAlpha = 1;
  }
}
function pghSign(g, lines, w, h) { // enamel street signs in town, brass plates below ground, CMU red on campus
  const z = pghZone(pghAt(g)), [edge, a, b, head, text, post] = z === 'tunnel' ? ['#3a1f28', '#f2cf8a', '#b98238', '#4a1f1a', '#3a1a1c', '#6f5a7c'] : z === 'cut' || z === 'bridge' || z === 'arena' ? ['#4a0614', '#d5203a', '#96102a', '#ffffff', '#ffe9e4', '#2b2546'] : ['#0f1c48', '#2f63b4', '#1d3f86', '#ffe08a', '#ffffff', '#2b2546'];
  for (const m of [-w * 0.32, w * 0.32]) { box(g, lin(g, m - 5, 0, m + 5, 0, post, '#a9b0dc', post), m - 5, -h - 70, 10, h + 72, 3); }
  g.translate(0, -h / 2 - 98); box(g, 'rgba(8,6,30,.4)', -w / 2 + 3, -h / 2 + 7, w, h, 12); box(g, edge, -w / 2 - 3, -h / 2 - 3, w + 6, h + 6, 14); box(g, '#fff6e6', -w / 2, -h / 2, w, h, 12); box(g, lin(g, 0, -h / 2, 0, h / 2, a, b), -w / 2 + 4, -h / 2 + 4, w - 8, h - 8, 9);
  for (const m of [-1, 1]) for (const n of [-1, 1]) disc(g, 'rgba(255,255,255,.75)', m * (w / 2 - 14), n * (h / 2 - 14), 3.4);
  lines.forEach((s, i) => label(s, 0, -h / 2 + 42 + i * 32, i ? 25 : 31, i ? text : head, { font: i ? FB : FD, max: w - 40 })); if (z !== 'tunnel') pghSnowLine(g, -w / 2 - 2, w / 2 + 2, -h / 2 - 1, 9);
}
function pghPit(g, w, t) { // rivers under the bridges, glowing depths under the grates
  const x = pghAt(g), z = pghZone(x + 20);
  if (z === 'tunnel') {
    box(g, lin(g, 0, -26, 0, 130, '#2a1424', '#12060f', '#571a14'), -6, -26, w + 12, 160); box(g, '#f0a860', -6, -28, w + 12, 4); glow(g, w / 2, 140, w * 0.7, '#ff6a2d', 0.75 + Math.sin(t * 0.05) * 0.12);
    for (let i = 0; i < 5; i++) { const u = ((t * 0.7 + i * 31) % 150) / 150; g.globalAlpha = (1 - u) * 0.4; disc(g, '#ffb98a', w * (0.15 + i * 0.18) + Math.sin(t * 0.03 + i) * 9, 120 - u * 130, 10 + u * 16); } g.globalAlpha = 1; return;
  }
  box(g, lin(g, 0, -4, 0, 128, '#5a5a9e', '#2f3478', '#121440'), -6, -6, w + 12, 136); // open water, so the far shore shows above it
  for (let k = 0; k < 3; k++) { g.fillStyle = ['rgba(150,150,220,.32)', 'rgba(70,80,160,.5)', 'rgba(24,28,84,.7)'][k]; g.beginPath(); g.moveTo(-6, 130); for (let i = 0; i <= w + 12; i += 14) g.lineTo(-6 + i, 10 + k * 34 + Math.sin(i * 0.035 + t * (0.03 + k * 0.012) + k * 2) * 5); g.lineTo(w + 6, 130); g.fill(); }
  for (let i = 0; i < w / 26; i++) { const a = Math.sin(t * 0.045 + i * 2.1 + x); if (a < 0) continue; g.globalAlpha = a * 0.75; box(g, i % 3 ? '#ffd98a' : '#ffffff', (i * 47 + x) % w, 12 + (i * 29) % 96, 22 + (i % 3) * 9, 2.6, 1.3); } g.globalAlpha = 1;
}
// ---- Living things: everything here is drawn every frame, so detail lives in sprites --------------
const pghPlaying = () => gameState !== 'title' && gameState !== 'levelIntro';
const pghClimax = () => currentLevel === ROUTE.indexOf('pittsburgh') && boss && (gameState === 'bossDefeated' || (gameState === 'bossFight' && boss.phase === 2));
const PGH_HUES = Array.from({ length: 24 }, (_, i) => { const f = n => { const k = (n + i * 0.5) % 12; return Math.round(255 * (0.6 - 0.4 * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); }; return '#' + f(0) + f(8) + f(4); });
// The Pausch Bridge. More than 7,000 programmable lights shine through penguin cut-outs in its
// metal rail: a nod to the First Penguin award Randy Pausch gave for taking the boldest risk.
function pghPenguin(g, x, y, h, dir, lean = 0) { // an abstract penguin, feet at y
  g.save(); g.translate(x, y); g.rotate(lean); g.scale(dir * h / 100, h / 100); g.beginPath(); g.moveTo(-19, -3); g.bezierCurveTo(-30, -36, -24, -66, -9, -76); g.bezierCurveTo(-14, -96, 12, -104, 17, -86); g.lineTo(33, -80); g.lineTo(17, -75); g.bezierCurveTo(29, -56, 28, -24, 17, -3); g.closePath(); g.fill(); g.beginPath(); g.moveTo(-17, -62); g.quadraticCurveTo(-40, -44, -38, -20); g.quadraticCurveTo(-29, -30, -20, -34); g.closePath(); g.fill(); g.beginPath(); g.ellipse(-8, 0, 12, 4.4, 0, 0, TAU); g.ellipse(13, 0, 12, 4.4, 0, 0, TAU); g.fill(); g.restore();
}
function pghRail() { // brushed metal panels with the penguins cut right through
  return sprite('pghRail', 1408, 112, g => {
    g.translate(-704, 56); box(g, lin(g, 0, -96, 0, 0, '#a9b3dc', '#5d6598', '#343a6c'), 0, -92, 1408, 92);
    for (let i = 0; i < 22; i++) { box(g, lin(g, i * 64, 0, i * 64 + 64, 0, 'rgba(255,255,255,.35)', 'rgba(60,66,120,.16)', 'rgba(30,34,86,.3)'), i * 64, -92, 63, 92); box(g, '#2c3060', i * 64 - 1.5, -92, 3, 92); }
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; const r = seeded(12);
    for (let i = 0; i < 22; i++) { const x = i * 64 + 32, k = i % 5, d = r() < 0.5 ? -1 : 1; if (k === 0) pghPenguin(g, x, -8, 74, d); else if (k === 1) { pghPenguin(g, x - 13, -8, 52, 1); pghPenguin(g, x + 15, -8, 40, 1); } else if (k === 2) pghPenguin(g, x - d * 6, -10, 66, d, d * 0.16); else if (k === 3) { pghPenguin(g, x - 15, -8, 44, -1); pghPenguin(g, x + 12, -8, 60, 1); } else pghPenguin(g, x - 19 * d, -30, 56, d, d * 0.95); }
    g.globalCompositeOperation = 'source-over'; box(g, lin(g, 0, -104, 0, -92, '#ffffff', '#aab3da', '#5c638f'), -2, -102, 1412, 12, 5); pghSnowLine(g, 0, 1408, -101, 5);
  });
}
// Colour programmes for one panel `n` steps from Scotty: moonlit ripples, tartan, rainbow, gold
const pghPanelHue = (n, d, t, show) => show === 0 ? 200 + Math.sin(d * 0.007 - t * 0.03) * 38 : show === 1 ? [352, 352, 138, 352, 46, 352, 138][(n + Math.floor(t / 26)) % 7] : show === 2 ? d * 0.42 - t * 1.5 : 38 + Math.sin(d * 0.02 - t * 0.05) * 14;
const pghHex = hue => PGH_HUES[((Math.round(hue / 15) % 24) + 24) % 24];
function pghGlowAt(x, t) { // brightness of the bridge at one spot: ripples run outwards from Scotty's paws
  const d = Math.abs(x - player.x - 24), near = Math.max(0, 1 - d / 210);
  return Math.min(1, 0.3 + 0.12 * Math.sin(x * 0.013 + t * 0.03) + near * 0.55 + Math.pow(Math.max(0, Math.cos(d * 0.016 - t * 0.085)), 5) * 0.6 * Math.max(0.25, 1 - d / 1000));
}
function pghShow() { return Math.max(0, Math.min(3, Math.floor((player.x - PGH.bridge * T) / 352))); } // the programme changes four times on the way across
function pghBridgeLights(g, t) { // origin: middle of the bridge, at the height of the deck
  const cx = 135 * T, show = pghShow();
  for (let i = 0; i < 22; i++) { // light washing up into the snow
    const x = cx - 672 + i * 64; if (!onScreen(x - 200, 400, 0)) continue; const hex = pghHex(pghPanelHue(i, Math.abs(x - player.x - 24), t, show)), b = pghGlowAt(x, t); if (i % 2 === 0) glow(g, x - cx, -120, 190, hex, b * 0.3);
  }
  for (let i = 0; i < 44; i++) {
    const x = cx - 688 + i * 32; if (!onScreen(x - 40, 80, 0)) continue; const n = i >> 1, b = pghGlowAt(x, t), hue = pghPanelHue(n, Math.abs(cx - 672 + n * 64 - player.x - 24), t, show);
    g.fillStyle = `hsl(${Math.round(((hue % 360) + 360) % 360)},${show === 0 ? 85 : 96}%,${Math.round(24 + b * 42)}%)`; g.fillRect(x - cx - 16, -94, 32.6, 94);
  }
  for (let i = 0; i < 22; i++) { const x = cx - 672 + i * 64; if (onScreen(x - 40, 80, 0)) { const b = pghGlowAt(x, t); stamp(softSprite('glow', '#ffffff', 0.35), x - cx, -40, 40, 58, b * b * 0.8); } }
  putSprite(g, pghRail(), 0, -56);
  for (let i = 0; i < 22; i += 2) { const x = cx - 672 + i * 64; if (onScreen(x - 100, 200, 0)) glow(g, x - cx, -58, 80, pghHex(pghPanelHue(i, Math.abs(x - player.x - 24), t, show)), pghGlowAt(x, t) * 0.24); }
}
function pghDeckLights(g, t) { // the light channel along the deck, colour caught in its snow, and what spills onto the path below
  const x0 = 126 * T, show = pghShow(); if (!onScreen(x0 - 128, 1410)) return;
  for (let i = -2; i < 20; i++) {
    const x = x0 + 32 + i * 64; if (!onScreen(x - 40, 80, 0)) continue; const hue = pghPanelHue(i + 2, Math.abs(x - player.x - 24), t, show), b = pghGlowAt(x, t), c = `hsl(${Math.round(((hue % 360) + 360) % 360)},96%,`;
    if (i >= 0 && i < 18) { g.fillStyle = c + Math.round(30 + b * 46) + '%)'; for (let q = 0; q < 4; q++) g.fillRect(x - camera.x - 30 + q * 16, 599, 12.5, 11); }
    g.globalAlpha = 0.16 + b * 0.36; g.fillStyle = c + '62%)'; g.fillRect(x - camera.x - 32, 570, 64.5, 7); g.globalAlpha = 1; if (i % 2 === 0) glow(g, x - camera.x, 700, 130, pghHex(hue), 0.1 + b * 0.2);
  }
}
// The Fence: painted by hand, at night, by whoever has something to say. Tonight that is about Scotty.
function theFence(g, x, y, done = 1) {
  const paint = (a, b, c, top, low) => { for (let i = 0; i < 6; i++) { box(g, lin(g, x + i * 52, 0, x + i * 52 + 14, 0, b, a, b), x + i * 52, y - 78, 14, 80, 3); } box(g, lin(g, 0, y - 70, 0, y - 40, a, b), x - 10, y - 70, 294, 31, 5); box(g, lin(g, 0, y - 32, 0, y - 6, a, b), x - 10, y - 32, 294, 26, 5); g.fillStyle = c; g.textAlign = 'center'; g.font = '25px ' + FD; g.fillText(top, x + 137, y - 46, 270); g.font = '21px ' + FD; g.fillText(low, x + 137, y - 11.5, 270); g.textAlign = 'left'; };
  const edge = x - 14 + 304 * done;
  if (done < 1) { g.save(); g.beginPath(); g.rect(edge, y - 100, 400, 110); g.clip(); paint('#4a8fd0', '#2a5a9c', '#fff2a8', 'GOOD LUCK ON FINALS', 'SEND SNACKS'); g.restore(); }
  if (done > 0) { g.save(); g.beginPath(); g.rect(x - 30, y - 100, edge - x + 30, 110); g.clip(); paint('#e2294a', '#a50f2a', '#ffffff', 'WELCOME HOME', 'SCOTTY!'); g.restore(); for (let i = 0; i < 5; i++) if (x + 16 + i * 60 < edge) { box(g, '#c41230', x + 16 + i * 60, y - 42, 4, 8 + (i * 5) % 9, 2); } }
  for (let i = 0; i < 6; i++) pghSnowLine(g, x + i * 52 - 2, x + i * 52 + 16, y - 78, 5); pghSnowLine(g, x - 10, x + 284, y - 70, 5);
  if (done > 0 && done < 1) { g.save(); g.translate(edge, y - 44 + Math.sin(done * 60) * 24); g.rotate(-0.5); box(g, '#8a5a3a', -4, 4, 8, 36, 3); box(g, '#d9dfee', -10, -6, 20, 12, 2); box(g, '#e2294a', -10, -18, 20, 14, 5); g.restore(); }
  box(g, '#8f97b8', x + 292, y - 24, 24, 24, 3); disc(g, '#e2294a', x + 304, y - 24, 12, 3.6); line(g, '#c41230', 3, x + 298, y - 21, x + 298, y - 10);
}
// Small robots on the slalom course below the bridge: some are doing better than others
function pghRobot(i) {
  return sprite('pghBot' + i, 64, 64, g => {
    const c = [['#7fb3e8', '#3f64a8'], ['#e8a08a', '#9a4a5c'], ['#9adfae', '#3f8a74'], ['#d9c06a', '#8a6a3a']][i]; g.translate(0, 22);
    for (const m of [-13, 0, 13]) { if (i === 1 && !m) continue; disc(g, '#17143a', m, 0, 7); disc(g, '#8a86b8', m, 0, 3); }
    if (i === 0) { box(g, lin(g, 0, -24, 0, -4, c[0], c[1]), -20, -22, 40, 17, 7); line(g, c[1], 3, 0, -22, 0, -36); disc(g, '#ffe08a', 0, -38, 4); } else if (i === 1) { poly(g, c[1], -22, -4, 24, -4, 8, -18, -16, -18); box(g, c[0], -10, -30, 18, 13, 4); disc(g, '#fff', 4, -24, 3.4); } else if (i === 2) { disc(g, lin(g, 0, -28, 0, 0, c[0], c[1]), 0, -12, 19, 14); disc(g, '#17143a', 8, -14, 5); disc(g, '#c8fff0', 9, -15, 2.4); } else { box(g, c[1], -17, -14, 34, 11, 3); for (let q = 0; q < 3; q++) box(g, c[0], -14 + q * 3, -20 - q * 6, 28 - q * 6, 5, 1); line(g, c[1], 2, 12, -30, 20, -42); }
  });
}
function pghRobots(g, t) {
  const span = 1500; for (let i = 0; i < 4; i++) { let x = ((t * (0.9 + i * 0.27) + i * 370) % span) - span / 2, y = -10 + Math.sin((135 * T + x) * 0.016) * 5, a = 0; if (i === 3) { x = 180 + Math.cos(t * 0.03) * 30; y = -9 + Math.sin(t * 0.03) * 4; a = Math.sin(t * 0.03) * 0.2; } g.save(); g.globalAlpha = 0.88; g.translate(x, y - 22 + Math.abs(Math.sin(t * 0.3 + i)) * 1.2); g.rotate(a); putSprite(g, pghRobot(i), 0, 0, 1); g.restore(); if (i === 3) label('?', x + 22, y - 48 + Math.sin(t * 0.06) * 3, 24, '#ffe08a', { font: FD }); else glow(g, x + 20, y - 18, 24, '#dff6ff', 0.35); }
}
// The band: founded in 1908 and proudly known as the Band Without Pants
function pghPlayer(i) {
  return sprite('pghBand' + i, 120, 150, g => {
    g.translate(0, 62); const skin = ['#e8b98e', '#8d5a3c', '#f1c8a2', '#c98a5e', '#6b4230'][i], brass = g2 => lin(g2, -20, -90, 30, -20, '#fff0b0', '#f0b93a', '#a8701a');
    for (const m of [-7, 7]) { line(g, skin, 7, m, -22, m, -12); line(g, '#f4f2ff', 8, m, -13, m, -5); box(g, '#17143a', m - 6, -6, 14, 7, 3); }
    g.save(); g.beginPath(); g.moveTo(-14, -46); g.lineTo(14, -46); g.lineTo(20, -19); g.lineTo(-20, -19); g.closePath(); g.clip(); g.fillStyle = tartanFill(g); g.fillRect(-24, -50, 48, 34); for (let q = -2; q < 3; q++) line(g, 'rgba(30,0,20,.3)', 1.6, q * 6, -46, q * 8, -19); g.restore(); disc(g, '#f4f2ff', 2, -34, 4.4, 6);
    box(g, lin(g, -14, 0, 14, 0, '#17143a', '#3a3568'), -14, -76, 28, 33, 8); line(g, '#c41230', 5, -11, -74, 11, -48); disc(g, skin, 0, -88, 11); g.fillStyle = '#17143a'; g.beginPath(); g.moveTo(-13, -92); g.quadraticCurveTo(-9, -108, 5, -105); g.quadraticCurveTo(14, -101, 13, -91); g.closePath(); g.fill(); box(g, '#c41230', -12, -95, 25, 4.4, 1); disc(g, '#c41230', 2, -106, 3.6); disc(g, '#17143a', 4, -87, 1.7); disc(g, '#17143a', -5, -87, 1.7);
    if (i === 0) { g.strokeStyle = brass(g); g.lineWidth = 9; g.beginPath(); g.arc(-2, -64, 24, 0.7, 5.2); g.stroke(); disc(g, '#a8701a', 12, -114, 20, 15); disc(g, brass(g), 12, -116, 18, 12.5); disc(g, '#8a5210', 12, -115, 9, 6); }
    else if (i === 1) { line(g, '#f0b93a', 5, 10, -82, 44, -90); poly(g, '#fff0b0', 40, -88, 57, -103, 57, -78); line(g, '#17143a', 7, 8, -68, 22, -82); }
    else if (i === 2) { disc(g, '#5d0b1c', 22, -54, 25); g.save(); g.beginPath(); g.arc(22, -54, 22, 0, TAU); g.clip(); disc(g, '#fbeecb', 22, -54, 22); g.font = '17px ' + FD; g.textAlign = 'center'; g.fillStyle = '#c41230'; g.fillText('CMU', 22, -48); g.restore(); line(g, '#d9b48a', 3.4, 34, -76, 48, -94); disc(g, '#fff6e6', 49, -96, 5); }
    else if (i === 3) { line(g, '#f0b93a', 4, 8, -82, 52, -76); line(g, '#fff0b0', 4, 14, -74, 54, -68); poly(g, '#f0b93a', 6, -84, -20, -102, -14, -76); }
    else { for (const m of [-1, 1]) { disc(g, '#a8701a', m * 20, -72, 5, 17, m * 0.3); disc(g, '#ffe08a', m * 18, -72, 4, 15, m * 0.3); } }
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(70,64,140,.26)'; g.fillRect(-60, -140, 120, 150);
  });
}
function pghFan(i) { return sprite('pghFan' + i, 60, 80, g => { const coat = ['#6f5aa8', '#a84a68', '#3f7a8a', '#b07a4a', '#4a5aa8', '#7a4a7a'][i], skin = ['#e8b98e', '#8d5a3c', '#f1c8a2', '#c98a5e', '#6b4230', '#e0a97c'][i]; g.translate(0, 34); g.fillStyle = coat; g.beginPath(); g.moveTo(-17, 10); g.quadraticCurveTo(-18, -26, 0, -27); g.quadraticCurveTo(18, -26, 17, 10); g.fill(); if (i % 2) { line(g, coat, 8, 12, -18, 22, -46); disc(g, skin, 22, -48, 4.6); } disc(g, skin, 0, -36, 11); if (i % 3 === 0) { g.fillStyle = '#c41230'; g.beginPath(); g.arc(0, -39, 12, Math.PI, 0); g.fill(); disc(g, '#fff', 0, -52, 4.4); } else { g.fillStyle = ['#2a1c30', '#5a3424', '#1c1420'][i % 3]; g.beginPath(); g.arc(0, -39, 12, Math.PI * 0.95, Math.PI * 2.05); g.fill(); } box(g, '#c41230', -12, -27, 24, 7, 3); box(g, '#1f6b3c', -3, -27, 5, 7); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(56,50,120,.38)'; g.fillRect(-30, -74, 60, 90); }); }
function pghCrowd(g, t) { // origin: middle of the plaza wall
  const lively = pghClimax() ? 1 : gameState === 'bossFight' ? 0.45 : 0.15;
  g.save(); g.beginPath(); g.rect(-520, -400, 1080, 341); g.clip();
  for (let i = 0; i < 15; i++) putSprite(g, pghFan((i * 5) % 6), -118 + i * 44, -72 - Math.abs(Math.sin(t * 0.11 + i * 1.7)) * 13 * lively, 1);
  g.restore();
  for (let i = 0; i < 5; i++) { const x = -486 + i * 66; putSprite(g, pghPlayer(i), x, -124 - Math.abs(Math.sin(t * 0.13 + (i % 2) * 1.57)) * 7 * (0.4 + lively), 0.96); }
  if (lively > 0.3) for (let i = 0; i < 4; i++) { const u = ((t * 0.9 + i * 40) % 160) / 160; g.globalAlpha = Math.sin(u * Math.PI) * 0.9; label(i % 2 ? '\u266A' : '\u266B', -470 + i * 80 + Math.sin(u * 7 + i) * 16, -210 - u * 90, 30, '#ffe9a8', { font: FB }); } g.globalAlpha = 1;
}
let pghBoardArt = null, pghBoardShows = '';
function pghScoreboard(g, t) { // origin: ground below the middle of the board
  const live = gameState === 'bossFight' && boss, late = pghClimax(), hits = boss && (live || gameState === 'bossDefeated') ? boss.maxHP - boss.hp : 0, first = Math.floor(goalX / T) - 15;
  const lit = bossProjectiles.filter(p => p.kind === 'fly' && p.age > p.wait - PGH_FLY_WAIT).map(p => p.col - first), shows = [live, late, hits, lit.join(), FD.length].join('|');
  if (!pghBoardArt || pghBoardShows !== shows) {
    if (!pghBoardArt) { pghBoardArt = document.createElement('canvas'); pghBoardArt.width = 1040; pghBoardArt.height = 1120; }
    pghBoardShows = shows; const q = pghBoardArt.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, 1040, 1120); q.setTransform(2, 0, 0, 2, 520, 1096); q.lineJoin = q.lineCap = 'round'; q.textAlign = 'center';
    const txt = (s, x, y, size, c, max) => { q.font = size + 'px ' + FD; q.fillStyle = c; q.fillText(s, x, y, max); };
    for (const m of [-190, 190]) { box(q, lin(q, m - 9, 0, m + 9, 0, '#2b2856', '#6f6ab0', '#2b2856'), m - 9, -370, 18, 312); for (let y = -340; y < -90; y += 56) line(q, '#4a4686', 4, m - 9, y, m + 9, y + 28); }
    box(q, '#17143a', -246, -536, 492, 192, 14); box(q, lin(q, 0, -532, 0, -346, late ? '#7a1a34' : '#2f6a55', late ? '#4a0f28' : '#1b4438'), -240, -530, 480, 180, 11); q.strokeStyle = '#e0b040'; q.lineWidth = 5; roundPath(q, -240, -530, 480, 180, 11); q.stroke(); pghSnowLine(q, -246, 246, -536, 12);
    txt(late ? 'BOTTOM OF THE NINTH' : live ? 'OFFICE HOURS' : 'TONIGHT: SCOTTY v. THE DEAN', 0, -494, 27, '#ffe08a', 440);
    box(q, 'rgba(8,20,24,.6)', -226, -482, 452, 62, 6); for (let i = 0; i < 9; i++) box(q, 'rgba(255,255,255,.18)', -86 + i * 34, -482, 2, 62); box(q, 'rgba(255,255,255,.18)', -226, -452, 452, 2);
    txt('DEAN', -156, -459, 21, '#ffffff'); txt('SCOTTY', -156, -428, 21, '#ffffff', 118);
    for (let i = 0; i < 9; i++) { const run = i % 2 === 0 && i / 2 < hits, played = i < hits * 2; txt(played || !live ? '0' : '\u00B7', -69 + i * 34, -459, 21, 'rgba(255,255,255,.55)'); txt(run ? '1' : played ? '0' : '\u00B7', -69 + i * 34, -428, 21, run ? '#ffe08a' : 'rgba(255,255,255,.55)'); }
    q.font = '600 17px ' + FB; q.fillStyle = '#e6fff4'; q.fillText('MASTER SCHEDULE', -136, -378, 160); // one square for every tile of the plaza
    for (let i = 0; i < 19; i++) { const on = lit.includes(i); box(q, on ? '#ffb02e' : 'rgba(255,255,255,.16)', -34 + i * 13.4, -398, 11, 26, 2); if (on) box(q, '#fff3c8', -31 + i * 13.4, -393, 5, 5, 1); }
  }
  g.drawImage(pghBoardArt, -260, -548, 520, 560); if (lit.length) glow(g, 90, -385, 150, '#ffb02e', 0.25 + 0.2 * Math.sin(t * 0.3));
}
function pghFloodlights(g, t) { // two masts; they come up to full power for the last inning
  const on = pghClimax() ? 1 : gameState === 'bossFight' ? 0.45 : 0.22;
  for (const m of [-1, 1]) { const x = m < 0 ? -560 : 706; box(g, lin(g, x - 7, 0, x + 7, 0, '#2b2856', '#7f7abf', '#2b2856'), x - 7, -610, 14, 612, 3); box(g, '#17143a', x - 60, -664, 120, 66, 7); for (let i = 0; i < 8; i++) { const lx = x - 42 + (i % 4) * 28, ly = -648 + Math.floor(i / 4) * 30; disc(g, '#4a4686', lx, ly, 12); disc(g, on > 0.4 ? '#fffbe6' : '#c9b98a', lx, ly, 10); } glow(g, x, -632, 130 + on * 90, '#fff3c8', on * 0.85); if (on > 0.4 && !reducedMotion) poly(g, lin(g, x, -630, x - m * 420, 0, `rgba(255,246,214,${0.24 * on})`, 'rgba(255,246,214,0)'), x - 44, -610, x + 44, -610, x - m * 300 + 260, 0, x - m * 300 - 260, 0); }
}
function pghTunnelLife(g, t) { // origin at the start of the tunnel: breathing pipes, gauges, a resident mouse
  const o = PGH.tunnel * T;
  PGH_CAGES.forEach((x, i) => { if (onScreen(x - 80, 160)) glow(g, x - o, 482, 74 + Math.sin(t * 0.07 + i) * 4 - (Math.sin(t * 0.31 + i * 9) > 0.97 ? 34 : 0), '#ffd27a', 0.75); });
  for (let i = 0; i < 9; i++) { const x = 90 + i * 262, u = ((t * 0.55 + i * 47) % 110) / 110; if (!onScreen(o + x - 40, 90)) continue; streakCloud(g, x + u * 46 + Math.sin(i) * 9, 392 - u * 52, 16 + u * 38, 13 + u * 26, '#fff0e4', Math.sin(u * Math.PI) * 0.75); }
  const mx = 420 + ((t * 0.6) % 1400), pause = Math.sin(t * 0.011) > 0.5; if (onScreen(o + mx - 20, 40)) { g.save(); g.translate(mx, 350 - (pause ? 0 : Math.abs(Math.sin(t * 0.4)) * 1.6)); disc(g, '#c9b3b8', 0, -7, 12, 7.5); disc(g, '#c9b3b8', 11, -10, 6.4, 5.4); disc(g, '#e8a8b0', 9, -16, 4); disc(g, '#17101c', 13.5, -11, 1.4); g.strokeStyle = '#c9b3b8'; g.lineWidth = 2; g.beginPath(); g.moveTo(-11, -6); g.quadraticCurveTo(-24, -2, -29, -13 + Math.sin(t * 0.1) * 3); g.stroke(); box(g, '#d5203a', 2, -9, 5, 8, 2); g.restore(); }
  for (let i = 0; i < 25; i++) if (Math.sin(t * 0.07 + i * 2.3) > 0.4 && onScreen(77 * T, 130)) box(g, ['#6cf5c8', '#ffd24d', '#ff7a6a'][i % 3], 77 * T - o + 19 + (i % 2) * 58 + (i % 5) * 7, 412 + Math.floor(i / 5) * 14, 4, 5);
}
// ---- Weather, fireworks and everything drawn over the action ----------------------------------
function pghOutdoors(cam) { // clip away the tunnels: it does not snow down there
  const a = PGH.tunnel * T - cam, b = PGH.cut * T - cam; if (a > W || b < 0) return; ctx.beginPath();
  ctx.rect(-60, -20, a + 60, H + 40); ctx.rect(b, -20, W + 80 - b, H + 40); ctx.rect(a, -20, b - a, 148); ctx.rect(PGH.shaft * T - cam, 128, 256, 330); ctx.clip();
}
function pghSnow(front, cam, t) {
  const r = seeded(77), gust = pghClimax() ? 1.9 : 1; ctx.save(); pghOutdoors(cam);
  const groups = front ? [[], []] : [[], [], []];
  for (let i = 0; i < (front ? 34 : 120); i++) {
    const z = front ? 0.8 + r() * 0.35 : r() * 0.8, x0 = r() * 1800, y0 = r() * 1000, sway = r() * TAU;
    groups[i % groups.length].push((((x0 + Math.sin(t * 0.012 + sway) * 34 - t * (0.4 + z) * gust - cam * (0.25 + z * 0.9)) % 1720) + 1720) % 1720 - 60, (y0 + t * (0.9 + z * 2.4)) % 1000 - 20, front ? 4.4 + z * 3 : 1.4 + z * 2.9);
  }
  ctx.fillStyle = '#fff'; groups.forEach((q, i) => { ctx.globalAlpha = front ? 0.5 + i * 0.14 : 0.42 + i * 0.22; ctx.beginPath(); for (let j = 0; j < q.length; j += 3) { ctx.moveTo(q[j] + q[j + 2], q[j + 1]); ctx.arc(q[j], q[j + 1], q[j + 2], 0, TAU); } ctx.fill(); });
  ctx.restore(); ctx.globalAlpha = 1;
}
function pghFireworks(t) { // for the last inning, and for the homecoming
  if (reducedMotion) return;
  for (let i = 0; i < 5; i++) {
    const P = 104 + i * 13, n = Math.floor((t + i * 41) / P), u = ((t + i * 41) % P) / P, r = seeded(n * 97 + i * 31 + 5), x = 140 + r() * 1320, y = 110 + r() * 230, c = ['#ff5a6e', '#ffd24d', '#8fe0ff', '#9df0a0', '#ffffff'][Math.floor(r() * 5)];
    if (u < 0.22) { const k = u / 0.22; line(ctx, alphaHex(c, 0.7), 3, x, y + (1 - k) * 420 + 34, x, y + (1 - k) * 420); continue; }
    const k = (u - 0.22) / 0.78, R = 150 * (1 - Math.pow(1 - k, 3)); glow(ctx, x, y, 210 * (1 - k) + 20, c, (1 - k) * 0.7); ctx.globalAlpha = Math.max(0, 1 - k * 1.05); ctx.strokeStyle = c; ctx.lineWidth = 3.4 * (1 - k) + 0.6; ctx.lineCap = 'round'; ctx.beginPath();
    for (let q = 0; q < 26; q++) { const a = q / 26 * TAU, m = q % 2 ? 1 : 0.62, px = x + Math.cos(a) * R * m, py = y + Math.sin(a) * R * m + k * k * 60; ctx.moveTo(px, py); ctx.lineTo(px - Math.cos(a) * 17 * (1 - k), py - Math.sin(a) * 17 * (1 - k) - 5 * k); } ctx.stroke(); ctx.globalAlpha = 1;
  }
}
function pghNight(t) { // as the journey goes on the last of the sunset drains away and the stars come out
  const late = pghPlaying() ? Math.max(0, Math.min(1, (camera.x - 1400) / 3600)) : 0;
  if (late > 0) {
    ctx.fillStyle = lin(ctx, 0, 0, 0, 700, `rgba(9,12,52,${0.6 * late})`, `rgba(26,24,84,${0.6 * late})`, `rgba(66,46,112,${0.52 * late})`); ctx.fillRect(0, 0, W, 860);
    ctx.globalAlpha = late; glow(ctx, 1290, 196, 250, '#b8c8ff', 0.5); putSprite(ctx, sprite('pghMoon', 92, 92, g => { disc(g, rad(g, 10, -12, 60, '#ffffff', '#eef2ff', '#cdd8fa'), 0, 0, 42); g.globalAlpha = 0.28; disc(g, '#8f9ccc', -12, -10, 9); disc(g, '#8f9ccc', 13, 11, 13); disc(g, '#8f9ccc', 16, -18, 5); disc(g, '#8f9ccc', -14, 18, 6); }), 1290, 196); ctx.globalAlpha = 1;
  }
  const r = seeded(31); ctx.fillStyle = '#fff'; for (let i = 0; i < 26; i++) { const x = r() * W, y = r() * 330, a = 0.35 + 0.65 * Math.sin(t * (0.015 + r() * 0.04) + i); if (a > 0) { ctx.globalAlpha = a * (0.45 + late * 0.55); const s = 1 + r() * 1.5; ctx.fillRect(x - s * 2.2, y - 0.6, s * 4.4, 1.2); ctx.fillRect(x - 0.6, y - s * 2.2, 1.2, s * 4.4); } } ctx.globalAlpha = 1;
  if (pghClimax()) pghFireworks(t);
}
let pghWall = 1; // how solid the loose bricks look (picture only: the bricks were never in the way)
function pghFalseWall() {
  const x = 77 * T, y = 5 * T, w = 5 * T + 26, inside = player.x + player.w > x + 60 && player.x < x + w + 34 && player.y > y - 30 && player.y < y + 3 * T;
  pghWall += ((inside ? 0.06 : 1) - pghWall) * (reducedMotion ? 1 : 0.12); if (!onScreen(x, w)) return;
  const s = sprite('pghWall', w, 256, g => { g.translate(-w / 2 - x, -128 - y); pghMasonry(g, x, x + w - 26, y + 192, y + 256); box(g, '#e3b298', x, y + 192, w - 26, 9, 3); box(g, '#d8a58a', x, y + 248, w - 26, 8, 2); g.save(); g.beginPath(); g.moveTo(x, y); g.lineTo(x + w - 8, y); for (let i = 0; i < 12; i++) g.lineTo(x + w - 14 + (i % 2) * 14, y + i * 16 + 8), g.lineTo(x + w - 14 + (i % 2) * 14, y + i * 16 + 16); g.lineTo(x, y + 192); g.closePath(); g.clip(); pghMasonry(g, x, x + w, y, y + 192); g.fillStyle = lin(g, x + w - 70, 0, x + w, 0, 'rgba(110,240,220,0)', 'rgba(110,240,220,.4)'); g.fillRect(x + w - 70, y, 70, 192); g.strokeStyle = 'rgba(30,10,30,.7)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + w - 46, y + 20); g.lineTo(x + w - 66, y + 62); g.lineTo(x + w - 40, y + 98); g.lineTo(x + w - 72, y + 150); g.stroke(); paw(g, x + 200, y + 100, 0.9, 'rgba(255,240,215,.34)'); g.restore(); });
  ctx.globalAlpha = pghWall; putSprite(ctx, s, x + w / 2 - camera.x, y + 128); ctx.globalAlpha = 1; glow(ctx, x + w - camera.x, y + 110, 70, '#6ff0dc', 0.3 + 0.2 * Math.sin(frameCount * 0.05));
}
function pghBookings(t) { // tiles the master schedule has booked: first lit, then hit
  if (gameState !== 'bossFight') return;
  for (const p of bossProjectiles) {
    if (p.kind !== 'fly') continue; const x = p.col * T - camera.x, soon = p.age - (p.wait - PGH_FLY_WAIT); if (x < -T || x > W) continue;
    if (soon < 0) { ctx.globalAlpha = 0.4; box(ctx, '#ffe08a', x + 5, GROUND_Y - 3, T - 10, 8, 4); ctx.globalAlpha = 1; continue; }
    const k = Math.min(1, soon / (PGH_FLY_WAIT + 44)), blink = 0.65 + 0.35 * Math.sin(soon * (0.25 + k * 0.4)), c = k > 0.5 ? '#ff4a3d' : '#ffb02e';
    ctx.fillStyle = lin(ctx, 0, GROUND_Y - 300, 0, GROUND_Y, alphaHex(c, 0), alphaHex(c, 0.6 * blink)); ctx.fillRect(x + 3, GROUND_Y - 300, T - 6, 300);
    box(ctx, '#3a0d18', x + 2, GROUND_Y - 6, T - 4, 40, 6); box(ctx, c, x + 4, GROUND_Y - 4, T - 8, 36, 5); box(ctx, '#fff8e0', x + 9, GROUND_Y + 1, T - 18, 26, 3); label(['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'][p.col % 7], x + T / 2, GROUND_Y + 21, 18, '#c41230', { font: FD, max: 42 });
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.globalAlpha = blink; ctx.beginPath(); ctx.ellipse(x + T / 2, GROUND_Y - 9, 10 + (1 - k) * 34, 3 + (1 - k) * 8, 0, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1;
  }
}
function pghOver(t) { pghDeckLights(ctx, t); pghFalseWall(); pghBookings(t); pghSnow(true, camera.x, t); }
// ---- The Dean ---------------------------------------------------------------------------------
function pghBall(g, r) { disc(g, '#5d3a40', 0, 0, r + 2); disc(g, rad(g, r * 0.3, -r * 0.4, r * 1.6, '#ffffff', '#fbf3e2', '#cdb9a8'), 0, 0, r); g.strokeStyle = '#d5203a'; g.lineWidth = r * 0.16; for (const m of [-1, 1]) { g.beginPath(); g.arc(m * r * 1.25, 0, r * 0.9, m > 0 ? 2.3 : -0.84, m > 0 ? 3.98 : 0.84); g.stroke(); for (let i = -2; i <= 2; i++) { const a = (m > 0 ? Math.PI : 0) + i * 0.32, x = m * r * 1.25 + Math.cos(a) * r * 0.9, y = Math.sin(a) * r * 0.9; line(g, '#d5203a', r * 0.11, x - r * 0.14, y - r * 0.05, x + r * 0.14, y + r * 0.05); } } }
function pghDiploma(g, s = 1) { g.save(); g.scale(s, s); box(g, '#6d4a14', -23, -11, 46, 22, 9); box(g, lin(g, 0, -9, 0, 9, '#fffdf0', '#f3dfae', '#d6b878'), -21, -9, 42, 18, 7); disc(g, '#d9b86a', 19, 0, 3.4, 8); disc(g, '#8a6a2a', 19, 0, 1.6, 4); box(g, '#c41230', -6, -10.4, 9, 20.8, 2); disc(g, '#ffd24d', -1.5, 0, 5.4); disc(g, '#fff3b8', -2.5, -1.2, 2.2); g.restore(); }
function pghMortar(g, x, y, tilt, rim, late, t) { // the mortarboard, tassel and all
  g.save(); g.translate(x, y); g.rotate(tilt); if (rim) poly(g, rim, -41, 0, 0, -17, 41, 0, 0, 17); box(g, '#1c1a2a', -20, -2, 40, 14, 4); poly(g, lin(g, -34, 0, 38, 0, '#26233a', '#565074'), -37, 0, 0, -14, 37, 0, 0, 14); line(g, late ? '#ffd24d' : 'rgba(255,255,255,.3)', 2, -37, 0, 0, 14, 37, 0); disc(g, '#ffd24d', 0, 0, 3);
  g.strokeStyle = '#ffd24d'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-22, 0, -30, 10); g.lineTo(-31 + Math.sin(t * 0.12) * 4, 26); g.stroke(); box(g, '#ffd24d', -34 + Math.sin(t * 0.12) * 4, 24, 7, 14, 2); g.restore();
}
function paintDean(g, p) { // robes, mortarboard, white goatee, ceremonial mace and a very good arm
  const b = gameState === 'bossFight' && boss && boss.alive ? boss : {}, play = b.tell > 0 || b.toss > 0 ? b.play : '', k = play ? (b.toss > 0 ? 1 : 1 - b.tell / PGH_TELL[play]) : 0, guard = b.guard > 0;
  const pitch = play && play !== 'grid' ? Math.sin(Math.min(1, k * 1.25) * Math.PI / 2) : 0, raise = play === 'grid' ? Math.min(1, k * 2.2) : p.charge * 0.5, crouch = b.crowd >= 40 ? Math.min(1, (b.crowd - 40) / 14) : 0, hatOff = bossProjectiles.some(q => q.kind === 'hat') && gameState === 'bossFight';
  const t = p.t, sway = Math.sin(t * 0.12) * 4, late = p.rage; g.save(); if (crouch) g.scale(1 + crouch * 0.12, 1 - crouch * 0.2);
  if (guard) { const a = Math.min(1, b.guard / 40) * (0.55 + 0.2 * Math.sin(t * 0.2)); g.globalAlpha *= a; g.strokeStyle = '#bfe9ff'; g.lineWidth = 6; g.beginPath(); g.ellipse(2, -72, 72, 86, 0, 0, TAU); g.stroke(); g.lineWidth = 2; g.strokeStyle = '#fff'; g.beginPath(); g.ellipse(2, -72, 66, 80, 0, 3.5, 4.9); g.stroke(); g.globalAlpha /= a; }
  g.rotate(-0.13 * pitch); // leans back into the wind-up
  if (pitch > 0.1) { line(g, '#16141f', 12, -10, -30, -14, -8); box(g, '#f4f2ff', -22, -11, 27, 11, 5); line(g, '#16141f', 12, 12, -30, 30 + pitch * 4, -34 - pitch * 16, 34, -14 - pitch * 18); box(g, '#f4f2ff', 25, -20 - pitch * 18, 25, 10, 5); box(g, '#c41230', 30, -16 - pitch * 18, 14, 3); }
  else for (const m of [-1, 1]) { line(g, '#16141f', 12, m * 12, -30, m * 12 + p.step * m * 0.5, -8); box(g, '#f4f2ff', m * 12 + p.step * m * 0.5 - 8, -11, 27, 11, 5); box(g, '#c41230', m * 12 + p.step * m * 0.5 - 1, -7, 13, 3); } // ball shoes under the gown
  g.translate(0, -p.hop);
  const robe = () => { g.beginPath(); g.moveTo(-44 + sway, -14); g.quadraticCurveTo(-37, -58, -23, -80); g.lineTo(23, -80); g.quadraticCurveTo(37, -58, 44 + sway + pitch * 6, -14 - pitch * 8); g.quadraticCurveTo(30, -4, 18, -13); g.quadraticCurveTo(8, -3, -3, -12); g.quadraticCurveTo(-14, -3, -24, -12); g.quadraticCurveTo(-34, -5, -44 + sway, -14); g.closePath(); };
  // mace arm, behind
  g.save(); g.translate(-27, -66); g.rotate(0.12 - raise * 0.95 - pitch * 0.25); line(g, '#2a2740', 17, 0, 0, -8, 22); line(g, '#ffd24d', 3, -17, 21, 1, 27); line(g, '#7a4f12', 9, -10, 56, -10, -50); line(g, '#e0a93a', 5.4, -10, 54, -10, -48); line(g, '#ffefb8', 1.8, -11.6, 52, -11.6, -46);
  disc(g, p.rim, -10, -60, 17); disc(g, rad(g, -15, -66, 22, '#fff6cf', '#ffc93c', '#a8741c'), -10, -60, 15); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; disc(g, '#ffe28a', -10 + Math.cos(a) * 15.5, -60 + Math.sin(a) * 15.5, 3); } g.save(); g.translate(-10, -60); pghBall(g, 8.4); g.restore(); disc(g, '#e8bd94', -9, 28, 7); if (raise > 0.05) glow(g, -10, -60, 60, '#fff0a8', raise * 0.9); g.restore();
  g.strokeStyle = p.rim; g.lineWidth = 5; robe(); g.stroke(); robe(); g.fillStyle = lin(g, -42, 0, 42, 0, '#17152a', '#403c5c', '#1f1c34'); g.fill();
  if (late) { g.save(); robe(); g.clip(); for (let i = -6; i <= 6; i++) line(g, 'rgba(255,236,190,.42)', 1.8, i * 5.4, -82, i * 8 + sway * 0.6, -6); g.restore(); } // pinstripes for the big inning
  g.strokeStyle = 'rgba(8,6,24,.5)'; g.lineWidth = 2.4; for (const m of [-22, 24]) { g.beginPath(); g.moveTo(m * 0.7, -70); g.quadraticCurveTo(m, -40, m + sway * 0.7, -14); g.stroke(); }
  poly(g, '#c41230', -10, -80, 10, -80, 17 + sway * 0.5, -11, -17 + sway * 0.5, -11); poly(g, 'rgba(0,0,0,.2)', 0, -80, 10, -80, 17 + sway * 0.5, -11, 0, -11); line(g, '#ffd24d', 3.4, -10, -80, -17 + sway * 0.5, -12); line(g, '#ffd24d', 3.4, 10, -80, 17 + sway * 0.5, -12);
  for (const m of [-1, 1]) for (let i = 0; i < 3; i++) { box(g, '#ffd24d', m * 27 - 7 + m * i * 1.6, -58 + i * 10, 14, 4.4, 2); } g.save(); g.translate(sway * 0.2, -46); pghBall(g, 7); g.restore();
  if (guard) { box(g, '#17143a', -20, -78, 40, 44, 12); for (let i = 0; i < 4; i++) box(g, lin(g, -18, 0, 18, 0, '#3f6fc0', '#9cc4ff', '#4a7ad0'), -17, -75 + i * 10, 34, 8, 4); } // a catcher's chest guard
  bossFace(g, p, 2, -102, '#efc6a0', '#c08a64', 23, 25);
  g.fillStyle = '#eceef6'; for (const m of [-1, 1]) { g.beginPath(); g.ellipse(2 + m * 21.5, -104, 5.4, 13, 0, 0, TAU); g.fill(); } disc(g, 'rgba(230,120,110,.35)', 15, -96, 5, 3.4); disc(g, 'rgba(230,120,110,.35)', -6, -96, 5, 3.4);
  g.fillStyle = '#dba380'; g.beginPath(); g.ellipse(8, -98, 4.4, 5.6, 0, 0, TAU); g.fill();
  bossEyes(g, p, 6, -103.5, 9.4);
  g.fillStyle = lin(g, 0, -92, 0, -60, '#ffffff', '#cbd1e4'); g.beginPath(); g.moveTo(-7, -91); g.quadraticCurveTo(6, -98, 20, -91); g.quadraticCurveTo(18, -78, 13, -68); g.lineTo(7, -58); g.lineTo(0, -68); g.quadraticCurveTo(-5, -78, -7, -91); g.fill(); g.strokeStyle = '#8a4a34'; g.lineWidth = 2.8; g.beginPath(); if (p.hurt) g.ellipse(6, -84, 4, 5, 0, 0, TAU); else { g.moveTo(0, -86); g.quadraticCurveTo(7, -79, 14, -86); } g.stroke(); line(g, 'rgba(120,130,170,.4)', 1.4, 4, -76, 6, -64); line(g, 'rgba(120,130,170,.4)', 1.4, 10, -76, 8, -64);
  if (hatOff) { g.fillStyle = '#eceef6'; g.beginPath(); g.arc(2, -112, 23, Math.PI * 1.02, Math.PI * 1.98); g.quadraticCurveTo(4, -122, -20, -112); g.fill(); } else pghMortar(g, 4, -127 - (play === 'hat' ? pitch * 9 : 0), play === 'hat' ? -0.12 * pitch : 0, p.rim, late, t);
  if (!guard) brows(g, p, 6, -112, 9, '#f4f6fc', 5.4);
  if (guard) { g.strokeStyle = '#17143a'; g.lineWidth = 3.4; roundPath(g, -13, -120, 38, 40, 13); g.stroke(); for (const y of [-111, -101, -91]) line(g, '#17143a', 3, -12, y, 24, y); line(g, '#17143a', 3, 6, -119, 6, -81); } // and mask
  // pitching arm, in front
  g.save(); g.translate(27, -68); const a = play === 'hat' ? -2.5 * pitch : pitch ? 0.4 - 3 * pitch : -0.5 - Math.sin(t * 0.12) * 0.12; g.rotate(a); line(g, p.rim, 20, 0, 0, 3, 24); line(g, '#403c5c', 16, 0, 0, 3, 24); line(g, '#ffd24d', 3, -6, 24, 12, 23); disc(g, '#efc6a0', 3, 33, 7.4);
  if (pitch) { g.translate(4, 42); glow(g, 0, 0, 46, '#fff0a8', pitch * 0.8); if (play === 'fast') { g.rotate(1.2); pghDiploma(g, 1); } else if (play === 'curve') pghBall(g, 13); } g.restore();
  g.restore();
  if (play) { // what is coming next, in a thought bubble
    const y = -196, s = Math.min(1, k * 5); g.save(); g.translate(4, y); g.scale(s, s); disc(g, '#17143a', -12, 43, 5); disc(g, '#fff', -12, 43, 3.2); disc(g, '#17143a', 0, 0, 36); disc(g, '#fffdf4', 0, 0, 32); g.strokeStyle = '#d5203a'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 29, -Math.PI / 2, -Math.PI / 2 + TAU * k); g.stroke();
    if (play === 'fast') { g.rotate(-0.4); pghDiploma(g, 0.9); } else if (play === 'curve') pghBall(g, 15); else if (play === 'hat') { g.scale(0.56, 0.56); pghMortar(g, 0, -4, -0.1, 0, false, t); } else { box(g, '#c41230', -17, -17, 34, 34, 4); box(g, '#fff', -15, -9, 30, 24, 2); for (let i = 0; i < 6; i++) box(g, i % 4 ? '#c9cbe0' : '#ffb02e', -12 + (i % 3) * 9, -6 + Math.floor(i / 3) * 10, 7, 7, 1); } g.restore();
  }
}
function pghPitch(g, p) { // his repertoire
  if (p.kind === 'ball' || p.kind === 'fly') { g.rotate(p.age * 0.22); pghBall(g, p.kind === 'fly' ? 16 : 14.5); }
  else if (p.kind === 'hat') { g.scale(1, 0.62); g.rotate(p.age * 0.42); poly(g, '#fff', -33, -33, 33, -33, 33, 33, -33, 33); poly(g, '#2f2b48', -30, -30, 30, -30, 30, 30, -30, 30); poly(g, '#5a5480', -30, -30, 30, -30, 0, 0); disc(g, '#ffd24d', 0, 0, 5); line(g, '#ffd24d', 4, 0, 0, 34, 34); disc(g, '#ffd24d', 36, 36, 6); }
  else { for (let i = 1; i < 4; i++) box(g, `rgba(255,246,214,${0.4 - i * 0.1})`, -Math.sign(p.vx) * (24 + i * 17) - 9, -8 + i * 4, 18, 3, 1.5); g.scale(Math.sign(p.vx) || 1, 1); g.rotate(p.age * 0.3); pghDiploma(g, 1); }
}
// ------------------------------------------------------------
// THE DEAN'S PLAYBOOK. Every pitch is announced by `tell` frames of wind-up before anything leaves
// his hand. Innings 1 to 3: fastball, curveballs, master schedule. Then the bottom of the ninth.
// ------------------------------------------------------------
const PGH_TELL = { fast: 38, curve: 38, grid: 36, hat: 38 };
const PGH_PLAYS = [['fast', 'curve', 'grid'], ['grid', 'fast', 'hat', 'curve']];
const PGH_NINTH = { rest: 40, pace: 1.15, hops: 2, every: 4 }; // shorter breaks and quicker feet once it is the bottom of the ninth
const PGH_FLY_WAIT = 40; // frames a tile stays lit before its fly ball starts to drop
function pghDeanAttack(b) {
  const plays = PGH_PLAYS[b.phase - 1];
  b.play = plays[(b.inning = (b.inning || 0) + 1, b.inning - 1) % plays.length];
  b.tell = PGH_TELL[b.play];
  b.queue = 0;
  playSound('charge');
}
function pghLightTiles(b, shift, wait, every) { // the master schedule: two tiles in every four or five are booked
  const first = Math.floor(goalX / T) - 15;
  for (let c = first; c < LEVEL_W; c++) if ((c + shift) % every < 2)
    bossShoot({ kind: 'fly', x: c * T + 18, y: -70, w: 28, h: 28, life: 400, wait, col: c });
}
// Too close for a fair pitch? He springs clear first, away from Scotty if there is room and over him if not
function pghDeanVault(b) {
  const away = player.x > b.x ? -1 : 1, room = away < 0 ? b.x - (goalX - 800) : goalX - 20 - b.x;
  b.leap = room > 230 ? away : -away; b.vy = room > 230 ? -15 : -17.5; playSound('whoosh');
}
function pghDeanThrow(b) {
  const dir = player.x > b.x ? 1 : -1, hand = b.x + b.w / 2 + dir * 34, late = b.phase === 2, up = b.y < GROUND_Y - b.h - 30;
  const near = Math.abs(player.x + player.w / 2 - b.x - b.w / 2);
  if (b.play !== 'grid' && near < 220 && !up) { pghDeanVault(b); b.toss = 19; return; } // the full wind-up, then a jump throw
  if (b.play === 'fast') {
    const speed = late ? 8.8 : 7.8;
    if (up) { // from the air: straight at Scotty's paws, and spent when it reaches the snow
      const dx = player.x + 24 - hand, dy = GROUND_Y - 24 - b.y - 20, d = Math.hypot(dx, dy); bossShoot({ kind: 'diploma', x: hand - 20, y: b.y + 9, w: 40, h: 22, vx: dx / d * speed, vy: dy / d * speed, life: Math.ceil(d / speed) + 3 });
    } else bossShoot({ kind: 'diploma', x: hand - 20, y: GROUND_Y - 50, w: 40, h: 22, vx: dir * speed, life: 190 });
    if (late && !b.queue) { b.queue = 1; b.tell = 36; }
  } else if (b.play === 'curve') {
    for (let i = 0; i < 3; i++) { // lobbed to land short of, on and beyond Scotty, then one bounce
      const time = 62 + i * 14, reach = near + (i - 1) * 170;
      bossShoot({ kind: 'ball', x: hand - 13, y: b.y + 4, w: 26, h: 26, vx: dir * Math.max(130, reach) / time, vy: -0.125 * time + 40 / time, gravity: 0.25, bounces: late ? PGH_NINTH.hops : 1, life: 190 });
    }
  } else if (b.play === 'grid') {
    const shift = Math.floor(player.x / T) * 4 + b.inning; // the booked tiles start under Scotty, so standing still never works
    pghLightTiles(b, shift, PGH_FLY_WAIT, late ? PGH_NINTH.every : 5);
    if (late) pghLightTiles(b, shift + 2, PGH_FLY_WAIT + 62, PGH_NINTH.every); // a double-header
    b.attackTimer = late ? -80 : -24; // one thing at a time: let the fly balls land
  } else bossShoot({ kind: 'hat', x: hand - 24, y: up ? b.y + 30 : GROUND_Y - 48, w: 48, h: 18, vx: dir * 10.5, vy: 0, life: 230, turn: -dir * 0.105 });
  playSound('whoosh');
}
function pghDeanUpdate(b) {
  if (b.phase === 2 && b.attackCooldown < 1000 && !b.ninth) { b.ninth = 1; b.attackCooldown = PGH_NINTH.rest; b.vx *= PGH_NINTH.pace; }
  if (b.tell > 0) {
    if (!b.vy && b.y >= GROUND_Y - b.h) b.x -= b.vx; // plants his feet to pitch
    if (b.play !== 'grid') b.attackTimer = 0;
    if (--b.tell === 0) pghDeanThrow(b);
  } else if (b.toss > 0 && --b.toss === 0) pghDeanThrow(b);
  for (const p of bossProjectiles) {
    if (p.kind === 'fly' && p.age === p.wait) { p.vy = 8; p.gravity = 0.34; }
    else if (p.kind === 'hat') { p.vx += p.turn; p.y = Math.min(GROUND_Y - 48, p.y + 9); if (p.age > 40 && Math.abs(p.x - b.x - 16) < 26) p.life = 0; } // boomerangs back to its owner
  }
  pghDeanLeg(b);
  if (b.hitFlash === 13 && b.guard > 0) popText(b.x + b.w / 2, b.y - 46, 'SAFE!', '#bfe9ff');
}
// Crowd him between pitches and he steals a base: a crouch as fair warning, then a long vault
function pghDeanLeg(b) {
  if (b.leap) {
    const x = b.x + b.leap * 6.4;
    if (x > goalX - 800 && x < goalX - 20) b.x = x;
    return;
  }
  b.crowd = Math.abs(player.x + player.w / 2 - b.x - b.w / 2) < 240 && !(b.tell > 0) && !b.vy && !player.dead ? (b.crowd || 0) + 1 : 0;
  if (b.crowd < 40) return;
  if (b.crowd === 40) playSound('charge');
  b.x -= b.vx;
  if (b.crowd >= 76) { b.crowd = 0; b.attackTimer = 0; b.steal = 1; pghDeanVault(b); popText(b.x + b.w / 2, b.y - 46, 'STOLEN BASE!', '#ffffff'); }
}
function pghDeanStomped(b) {
  bossProjectiles = [];
  b.tell = b.toss = b.crowd = b.steal = b.leap = 0; b.attackTimer = 20;
  b.vy = -14; // vaults clear, away from Scotty
  b.vx = Math.abs(b.vx) * (b.x > b.startX ? -1 : 1);
  if (b.hp === Math.ceil(b.maxHP / 2)) { b.guard += 60; b.inning = 0; popText(b.x + b.w / 2, b.y - 90, 'BOTTOM OF THE NINTH!', '#ffd24d'); }
}
function pghDeanLand(b) {
  if (b.steal) b.attackTimer = b.attackCooldown; // safe on base, he winds up at once
  b.leap = b.steal = 0; dust(b.x + b.w / 2, GROUND_Y, 7, 3); if (!reducedMotion) screenShake = Math.max(screenShake, 4);
}
// ---- Scenery layers, back to front --------------------------------------------------------------
const PGH_LAYERS = [
  { f: 0.05, y0: 440, h: 290, paint(g, w) {
    const a = ridge(620, 46, 33, 1.3);
    hillPath(g, a, w, 730); g.fillStyle = lin(g, 0, 560, 0, 720, '#6d5b9c', '#a87aa4'); g.fill();
    const r = seeded(14); for (let i = 0; i < 320; i++) { const x = r() * w; g.globalAlpha = 0.5 + r() * 0.5; disc(g, i % 7 ? '#ffd9a0' : '#cfe0ff', x, a(x) + 5 + r() * 80, 1.4); } g.globalAlpha = 1;
    haze(g, w, 560, 730, alphaHex('#e59a98', 0.12), alphaHex('#ffb98e', 0.55));
  } },
  { f: 0.12, y0: 280, h: 580, paint(g, w) {
    const k = PGH_LIGHT; cathedralOfLearning(g, 2392, PGH_RIVER, 1.12, k); pghChapel(g, 2230, PGH_RIVER, 0.9, k);
    g.save(); g.translate(60, 0); pghSkyline(g, PGH_RIVER, k); g.restore();
    const r = seeded(19); for (const [a, b] of [[-20, 330], [1560, w]]) for (let x = a; x < b; x += 50) if (Math.abs(x - 2392) > 130 && Math.abs(x - 2230) > 70) { const h = 34 + r() * (x > 1900 ? 46 : 80); box(g, lin(g, x, 0, x + 46, 0, k.dark, k.lit), x, PGH_RIVER - h, 46, h); box(g, k.snow, x - 1, PGH_RIVER - h - 3, 48, 4, 2); windowGrid(g, x + 4, PGH_RIVER - h + 8, 38, h - 10, { seed: pghSeed(x) + 2, lit: 0.5, cw: 4, ch: 5, gx: 4, gy: 6, colors: k.win }); }
    haze(g, w, 400, PGH_RIVER, alphaHex('#d98a92', 0), alphaHex('#d98a92', 0.1), alphaHex('#ffb98e', 0.46));
    const mirror = reflect(g, PGH_RIVER, 0.45, 0.5);
    g.fillStyle = lin(g, 0, PGH_RIVER, 0, 860, '#d58f9d', '#6c5597', '#2f2c66'); g.fillRect(0, PGH_RIVER, w, 160); mirror();
    for (let i = 0; i < 260; i++) { const y = PGH_RIVER + 3 + Math.pow(r(), 1.4) * 150; g.globalAlpha = 0.08 + r() * 0.22; box(g, r() > 0.45 ? '#ffe0c0' : '#2a2760', r() * w, y, 16 + r() * 70, 1.5 + (y - PGH_RIVER) * 0.012); } g.globalAlpha = 1;
  } },
  { f: 0.12, live(x0, t) { // lights shivering on the river, beacons blinking on the towers
    const r = seeded(29); ctx.fillStyle = '#ffd98a'; for (let i = 0; i < 46; i++) { const x = r() * 1900 + x0, y = PGH_RIVER + 6 + r() * 120, a = Math.sin(t * (0.02 + r() * 0.04) + r() * TAU); if (a < 0) continue; ctx.globalAlpha = a * 0.6; ctx.fillRect(x, y, 12 + (i % 5) * 7, 2.2); } ctx.globalAlpha = 1;
    for (const [x, y, k] of [[736, 334, 0], [760, 348, 1.6], [1035, 333, 3]]) if (Math.sin(t * 0.06 + k) > 0.2) { glow(ctx, x + x0, y, 26, '#ff5a4a', 0.9); disc(ctx, '#ffb0a0', x + x0, y, 2.6); }
  } },
  { f: 0.24, y0: 470, h: 430, paint(g, w) {
    for (const x of [120, 1010]) sisterBridge(g, x, 786, 620, '#f2b632');
    const a = x => 770 - 62 * Math.min(1, Math.max(0, (x - 1760) / 500)) - 10 * Math.sin(x * 0.006); g.beginPath(); g.moveTo(1700, 900); for (let x = 1700; x <= w + 20; x += 16) g.lineTo(x, a(x)); g.lineTo(w + 20, 900); g.fillStyle = lin(g, 0, 690, 0, 860, '#a9a6da', '#625c9e'); g.fill(); // Schenley Park
    const r = seeded(37); for (let i = 0; i < 80; i++) { const x = 1760 + r() * (w - 1760); if (Math.abs(x - 2600) < 210) continue; pghPine(g, x, a(x) + 4 + r() * 20, 40 + r() * 42, '#4a4786', '#6e69ac'); } pghGlasshouse(g, 2600, a(2600) + 6, 1.15);
    haze(g, w, 520, 860, alphaHex('#c58aa0', 0.18), alphaHex('#8a6aa0', 0.22));
  } },
  { f: 0.24, live(x0, t) { // the light rail, slipping over the bridge with its windows lit
    const x = ((t * 1.5) % 1500) - 260 + 120; ctx.save(); ctx.beginPath(); ctx.rect(x0 + 84, 700, 694, 90); ctx.clip(); for (let i = 0; i < 3; i++) { const q = x0 + x + i * 62; box(ctx, '#e9ecfa', q, 758, 58, 19, 5); box(ctx, '#c41230', q, 772, 58, 4); for (let j = 0; j < 5; j++) box(ctx, '#ffe3a0', q + 5 + j * 10.4, 761, 8, 8, 1); } ctx.restore();
  } },
  { f: 0, live(x0, t) { pghNight(t); } },
  { f: 0.4, y0: 340, h: 620, paint(g, w) {
    const hill = x => x < 4000 ? 566 : 566 + 200 * Math.min(1, (x - 4000) / 560); // campus sits high, the plaza low
    const near = x => 762 - 118 * Math.exp(-Math.pow((x - 330) / 330, 2)) + 5 * Math.sin(x * 0.018), r = seeded(23); // far bank of the river
    g.beginPath(); g.moveTo(-20, 960); for (let x = -20; x <= 2300; x += 14) g.lineTo(x, near(x)); g.quadraticCurveTo(2340, 790, 2360, 960); g.fillStyle = lin(g, 0, 640, 0, 800, '#c3c7ee', '#837dbc'); g.fill();
    for (let i = 0; i < 40; i++) { const x = r() * 2280; if (Math.abs(x - 980) < 90 || Math.abs(x - 1560) < 210) continue; i % 3 ? pghPine(g, x, near(x) + 5, 44 + r() * 40, '#3f3d78', '#5f5a9c') : bareTree(g, x, near(x) + 5, 0.4 + r() * 0.2, '#544c86', i); }
    g.save(); g.translate(980, near(980) + 4); g.scale(0.68, 0.68); pghOnionChurch(g, -85, 0); g.restore(); pghFurnace(g, 1560, near(1560) + 5, 0.86);
    for (let i = 0; i < 12; i++) { const x = [700, 744, 790, 1150, 1196, 1240, 1290, 1840, 1890, 1936, 2010, 2060][i], h = 34 + (i * 13 % 18), y = near(x) + 6; box(g, ['#6b4f82', '#80587a', '#5a4a86'][i % 3], x, y - h, 38, h); poly(g, '#eef2ff', x - 5, y - h + 1, x + 19, y - h - 20, x + 43, y - h + 1); for (const m of [6, 22]) box(g, '#ffd98a', x + m, y - h + 9, 9, 11); }
    g.fillStyle = lin(g, 0, 780, 0, 960, 'rgba(98,86,160,0)', '#4a4488'); g.fillRect(-20, 780, 2400, 180);
    for (const [x, ww, h, s] of [[2440, 520, 110, 3], [3060, 430, 128, 4], [3600, 620, 116, 5], [4330, 470, 134, 6], [4900, 540, 118, 7]]) pghHall(g, x, hill(x + ww / 2) + 6, ww, h, s); // rooftops beyond the Cut
    g.fillStyle = lin(g, 0, 540, 0, 900, '#c9cff2', '#7d78bc', '#4f4a90'); g.beginPath(); g.moveTo(2380, 960); for (let x = 2380; x <= w + 20; x += 20) g.lineTo(x, hill(x) + Math.sin(x * 0.014) * 6); g.lineTo(w + 20, 960); g.fill(); for (let i = 0; i < 24; i++) { const x = 2420 + i * 128 + r() * 50; bareTree(g, x, hill(x) + 8, 0.75 + r() * 0.35, '#4d4684', i + 40); }
    haze(g, w, 520, 960, alphaHex('#8a7ab8', 0.24), alphaHex('#5a4f90', 0.34));
  } },
  { f: 0.5, live(x0, t) { // a paddle-wheel riverboat, lit from bow to stern
    const x = x0 + 1560 + Math.sin(t * 0.002) * 90, y = 784 + Math.sin(t * 0.03) * 2; if (x < -260 || x > W + 260) return; glow(ctx, x, y - 30, 190, '#ffd27a', 0.35);
    putSprite(ctx, sprite('pghBoat', 440, 170, g => { g.translate(0, 62); poly(g, '#f2f4ff', -178, -8, 172, -8, 150, 16, -160, 16); box(g, '#c41230', -168, 6, 324, 9); for (let d = 0; d < 3; d++) { box(g, '#fbf6ff', -150 + d * 22, -40 - d * 32, 262 - d * 44, 32); box(g, lin(g, 0, -34 - d * 32, 0, -12 - d * 32, '#fff3c4', '#ffc05c'), -144 + d * 22, -33 - d * 32, 250 - d * 44, 20); for (let i = 0; i < 14 - d * 2; i++) box(g, '#8f7aa8', -144 + d * 22 + i * 18, -36 - d * 32, 3, 28); pghSnowLine(g, -156 + d * 22, 118 - d * 22, -40 - d * 32, 5); } for (const m of [-52, -22]) { box(g, lin(g, m, 0, m + 13, 0, '#2b2856', '#6f6ab0'), m, -156, 13, 56, 2); poly(g, '#2b2856', m - 5, -158, m + 1, -146, m + 12, -146, m + 18, -158); } disc(g, '#c41230', 160, -18, 36); disc(g, '#7a1430', 160, -18, 28); for (let i = 0; i < 8; i++) line(g, '#ffb0a0', 4, 160, -18, 160 + Math.cos(i * 0.785) * 33, -18 + Math.sin(i * 0.785) * 33); box(g, '#f2f4ff', 116, 4, 90, 12, 4); }), x, y - 40);
    for (let i = 0; i < 16; i++) { const a = Math.sin(t * 0.08 + i * 1.3); ctx.globalAlpha = 0.6 + a * 0.4; disc(ctx, ['#ffe9a8', '#ff8a8a', '#9df0c0', '#9fd0ff'][i % 4], x - 150 + i * 17, y - 50 - Math.abs(Math.sin(i * 0.78)) * 7, 3); } ctx.globalAlpha = 0.35; for (let i = 0; i < 7; i++) box(ctx, '#ffe0a0', x - 150 + i * 44 + Math.sin(t * 0.05 + i) * 6, y + 22 + (i % 3) * 7, 34, 3, 1.5); ctx.globalAlpha = 1;
  } },
  { f: 0.6, y0: 260, h: 700, paint(g, w) {
    const y = 838, bricks = [['#6b3f5c', '#b0625f'], ['#5d4272', '#9a6a86'], ['#74465a', '#c07a62'], ['#4f3f74', '#8a6f9a']];
    for (let j = 0; j < 7; j++) rowHouse(g, 4 + j * 92, y, 84, 150 + (j * 53 % 74), bricks[j % 4], j, '#ffd27a');
    pghBoilerPlant(g, 2330, y); bareTree(g, 2290, y, 1.1, '#3d3565', 8); bareTree(g, 2720, y, 1.2, '#3d3565', 9);
const top = 592, low = 776, ground = x => x < 3200 ? 829 : x < 5560 ? top - 6 : top - 6 + (low - top + 4) * Math.min(1, Math.pow((x - 5560) / 260, 0.8));
    pghHall(g, 3380, top, 560, 158, 11, { green: 1 }); pghHall(g, 4010, top, 330, 176, 12); pghArts(g, 4420, top); pghHunt(g, 4960, top); pghWean(g, 5330, top + 4);
    g.save(); g.translate(5886, low + 2); g.scale(1.14, 1.14); hamerschlag(g, 0, 0); g.restore(); pghHall(g, 6440, low, 470, 168, 13, { green: 1 }); pghHall(g, 6960, low, 420, 150, 14);
    for (const [x, s] of [[3340, 1.2], [3966, 1.1], [4376, 1.3], [4916, 1.05], [5306, 1.2], [6410, 1.25], [6936, 1.1]]) bareTree(g, x, ground(x) + 5, s, '#3d3565', x);
    for (const [x, h] of [[3310, 120], [4390, 96], [4934, 110], [5742, 118], [5784, 150], [5836, 104], [6426, 96]]) pghPine(g, x, ground(x) + 12, h, '#2c3768', '#46558f');
    for (const x of [600, 3960, 4400, 4900, 5320, 6420, 6930]) pghLamp(g, x, x < 1000 ? y : ground(x) + 8, 128, '#2e2a55');
    for (const [a, b] of [[-20, 1180], [2180, 2960], [3230, w + 20]]) { g.fillStyle = lin(g, 0, 580, 0, 960, '#e9eeff', '#a9aede', '#5a569a', '#2a2658'); if (a < 3000) g.fillStyle = lin(g, 0, 826, 0, 960, '#dfe5ff', '#6a66a8', '#2a2658'); g.beginPath(); g.moveTo(a, 960); for (let x = a; x <= b; x += 20) g.lineTo(x, ground(x) + Math.sin(x * 0.021) * 4 + (a < 3000 ? 40 * Math.max(0, 1 - Math.min(x - a, b - x) / 60) : 0)); g.lineTo(b, 960); g.fill(); }
    haze(g, w, 260, 960, alphaHex('#5a4f90', 0.1), alphaHex('#4a4488', 0.18));
  } },
  { f: 0.6, live(x0, t) { // the cloud factory at work
    PGH_STACKS.forEach((m, i) => { const x = x0 + 2330 + m, y = 838 - 304 + (i % 2) * 24; if (x < -260 || x > W + 60) return; for (let k = 0; k < 6; k++) { const u = ((t * 0.32 + k * 20 + i * 9) % 120) / 120; if (u < 0.83) streakCloud(ctx, x + u * 96 + Math.sin(i + k) * 6, y - u * 118, 20 + u * 62, 17 + u * 48, k % 2 ? '#f2ecff' : '#d6cbec', Math.sin(u * 1.2 * Math.PI) * 0.85); } });
  } },
  { f: 1, y0: 0, h: H, paint(g) { pghWorld(g); } },
  { f: 1, live(x0, t) { // on the title screen a snowy hill stands where the tunnel would be cut open
    if (gameState !== 'title' || x0 + 3480 > W) return; ctx.save(); ctx.translate(x0, 0); ctx.beginPath(); ctx.moveTo(3480, 960); ctx.lineTo(3480, 850); ctx.bezierCurveTo(3600, 830, 3650, 660, 3690, 440); ctx.bezierCurveTo(3710, 270, 3760, 150, 3860, 120); ctx.quadraticCurveTo(4100, 70, 4600, 96); ctx.lineTo(4600, 960); ctx.fillStyle = lin(ctx, 3500, 300, 4000, 800, '#f4f7ff', '#a4a9dc', '#5d5fa4'); ctx.fill();
    for (let i = 0; i < 9; i++) putSprite(ctx, sprite('pghPine' + i % 3, 130, 170, g => pghPine(g, 0, 80, 118 + (i % 3) * 18, '#28355f', '#42538a')), 3730 + i * 88, 600 - (i * 137) % 380 + (i < 2 ? 60 : 0)); ctx.restore();
  } },
  { f: 0, live(x0, t) { if (pghPlaying()) pghSnow(false, camera.x, t); } },
];
const PGH_FRONT = [
  { f: 1.22, y0: 884, h: 76, paint(g, w) { // out-of-focus things close to the lens
    const at = x => 800 + (x - 800) * 1.22, r = seeded(53), soft = c => { g.shadowColor = c; g.shadowBlur = 9; };
    g.save(); soft('#1c1a44');
    for (let x = -30; x < w; x += 190 + r() * 260) {
      const z = pghZone(800 + (x - 800) / 1.22), q = r(), k = 0.7 + r() * 0.7; if (!inView(g, x - 190, 460) || z === 'river' || z === 'tunnel') continue; // always the same draws from r, whichever slice is asking
      if (q < 0.4) { g.fillStyle = lin(g, 0, 910, 0, 960, '#e6ebff', '#8f97d2', '#4a4a8c'); g.beginPath(); g.moveTo(x - 120 * k, 970); g.quadraticCurveTo(x - 70 * k, 944, x - 34 * k, 930); g.quadraticCurveTo(x + 6 * k, 910, x + 46 * k, 926); g.quadraticCurveTo(x + 84 * k, 922, x + 112 * k, 942); g.quadraticCurveTo(x + 136 * k, 950, x + 160 * k, 970); g.fill(); for (let i = 0; i < 3; i++) line(g, '#1d1c48', 3, x + 30 + i * 9, 930, x + 34 + i * 16, 902 - i * 5); }
      else if (q < 0.72) for (let i = 0; i < 7; i++) line(g, '#1d1c48', 5 - i * 0.4, x + i * 12, 966, x + i * 12 + (i - 3) * 9, 912 + (i * 17 % 26)); else for (let i = 0; i < 4; i++) { box(g, '#1d1c48', x + i * 32, 910, 13, 60, 3); box(g, '#8f98d6', x + i * 32 - 1, 906, 15, 7, 3); if (i < 3) box(g, '#1d1c48', x + i * 32, 930, 44, 8); }
    }
    g.restore(); const a = at(PGH.tunnel * T + 60), b = at(PGH.shaft * T - 40); if (inView(g, a, b - a)) { box(g, lin(g, 0, 918, 0, 960, '#3a1c2c', '#a8604a', '#2a1222'), a, 922, b - a, 30, 15); for (let x = a + 60; x < b; x += 240) { box(g, lin(g, 0, 912, 0, 960, '#c9835a', '#4a2030'), x, 914, 26, 46, 5); if ((x * 7) % 3 < 1.4) { g.strokeStyle = '#7d1428'; g.lineWidth = 9; g.beginPath(); g.arc(x + 120, 914, 22, Math.PI, 0); g.stroke(); box(g, '#3a1c2c', x + 115, 900, 10, 26); } } }
  } },
];
// ---- Everyday life, in front of the scenery and behind Scotty ------------------------------------
const PGH_PROPS = [
  { c: 17, y: 0, w: 1100, paint(g, t) { // the second car balances the first, as on every incline
    const s = 1 - (1 - Math.cos(TAU * t / 420)) / 2; putSprite(g, sprite('pghCarFar', 232, 220, q => { q.translate(-96, -30); pghCar(q, 192); q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(84,72,140,.5)'; q.fillRect(-40, -40, 300, 260); }), 768 + s * 512 + 96 + 34 - 17 * T, 704 - s * 320 + 30 - 17, 0.9);
  } },
  { c: 6.7, w: 160, paint(g) { // a parking chair. In Pittsburgh it holds the space you dug out, and everyone respects it
    putSprite(g, sprite('pghChair', 130, 130, q => { q.translate(0, 62); q.globalAlpha = 0.95; pghSnowLine(q, -58, -30, -2, 12); pghSnowLine(q, 32, 60, -2, 14); const c = '#8a94c8'; for (const [a, b, e, f] of [[-16, -2, 12, -44], [16, -2, -12, -44], [-16, -44, -20, -88]]) line(q, c, 4.4, a, b, e, f); for (let i = 0; i < 3; i++) box(q, i % 2 ? '#e8ecff' : '#5f86c8', -18, -48 + i * 4, 34, 4, 1); for (let i = 0; i < 4; i++) box(q, i % 2 ? '#e8ecff' : '#5f86c8', -24, -86 + i * 8, 7, 7, 1); pghSnowLine(q, -19, 17, -48, 6); box(q, '#fff6df', -13, -34, 30, 19, 2); q.font = '10.5px ' + FD; q.textAlign = 'center'; q.fillStyle = '#c41230'; q.fillText('SAVED', 2, -21); }), 0, -62);
  } },
  { c: 42, y: 0, w: 1800, paint(g, t) { // bulbs strung along the bridge cables
    const o = 42 * T; let n = 0; for (const [ax, ay, bx, by, sag, k] of PGH_SPANS) pghSpan(ax, ay, bx, by, sag, k * 2, (x, y) => { n++; if (!onScreen(x, 0, 40)) return; const a = 0.6 + 0.4 * Math.sin(t * 0.05 + n * 0.9); glow(g, x - o, y + 2, 26, '#ffe9a8', a * 0.8); disc(g, '#fffdf0', x - o, y + 2, 3.6); });
    for (const x of PGH_TOWERS) for (const m of [-1, 1]) if (onScreen(x, 80)) glow(g, x + m * 62 - o, 232, 40 + Math.sin(t * 0.08) * 6, '#ff7a5a', 0.7);
  } },
  { c: 60, y: 0, w: 5200, paint(g, t) { if (camera.x + W > PGH.tunnel * T && camera.x < PGH.cut * T) pghTunnelLife(g, t); } },
  { c: 111, w: 420, paint(g) { g.scale(0.84, 0.94); theFence(g, -140, 0, city().state.fence); } },
  { c: 135, y: 9 * T, w: 1500, paint(g, t) { pghBridgeLights(g, t); } },
  { c: 135, w: 1600, paint(g, t) { pghRobots(g, t); } },
  { c: 131.4, w: 240, paint(g) { // a plaque for the curious
    putSprite(g, sprite('pghPlaque', 220, 96, q => { box(q, '#17143a', -104, -44, 208, 88, 10); box(q, lin(q, 0, -40, 0, 40, '#f0c36a', '#a8701a'), -100, -40, 200, 80, 8); q.textAlign = 'center'; q.fillStyle = '#3a1a1c'; q.font = '21px ' + FD; q.fillText('THE FIRST PENGUIN', 0, -14, 184); q.font = '600 17px ' + FB; q.fillText('A class prize for taking', 0, 9, 184); q.fillText('the boldest risk', 0, 28, 184); }), 0, -134);
  } },
  { c: 161.4, w: 1700, paint(g, t) { pghFloodlights(g, t); } },
  { c: 163.4, w: 560, paint(g, t) { pghScoreboard(g, t); } },
  { c: 162.7, w: 1160, paint(g, t) { pghCrowd(g, t); } },
  { c: 156.2, w: 420, paint(g) { if (gameState === 'playing' || gameState === 'levelIntro') pghSign(g, ['THE DEAN IS IN', 'For 2005 his team made', 'the big leagues\u2019 first', 'computer-built schedule'], 344, 162); } }, // tidied away once the game begins
];
registerCity({
  id: 'pittsburgh', name: 'Pittsburgh, PA', short: 'Pittsburgh', subtitle: 'CMU Main Campus', airport: 'PIT',
  rows: [
    '000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000',
    '000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000',
    '000000000000000000000000060000000000000000000000000000000000222222222222222222222222222222222220000000000000000000000000000000000000000000000000000000060000000000000000000000',
    '00000000000000000000000022000000300000300000R000000000000000222222222222222222222222222222222220000000000000300000000000000000000000000000000000000000220000000000000000000000',
    '000000000000000000000000000000000000000000000000000000000000222222222222222222222222222222222220000000000000000000003000000000000000000000000000000000220000000000000000000000',
    '0000000000000000000000000004000022000000000220000000000000000000000000000000200000000000000000000002000000000e00000000001111000000000e0000000000000000220000000000000000000000',
    '000000000000000000000001111110000000000000000000000000000000000000000000000020000000000000000000000200000004000000000000111100000000000300000000000030220300000000000000000000',
    '000000000000000000000001111110000000000000e00000000000000000000000000000000020R03300000000000000000200600111100000000000111100003003000000030000000000220000000000000000000000',
    '000000000000000000003001111110000000000000000000000000000000000030000000000022222220000000000000030200009111100c00000000111100000000000000000000000000220000000000000000000000',
    '000000000000000300002201111113000000000000000000000000000000000000000000000000000000000000000000000111111111111110000300111188222222222222222222881111110000000000000000000000',
    '000000000000000000000001111110000000003000000000003000000000000022000300003000000000022000300000000111111111111110000000111100000000000000000000001111110000000300000000000000',
    '000000003000000000000001111110000000000000000000000000000000000022000200000000000000022000000000000111111111111110002200111100000000000000000000001111111000000000000000005000',
    '0000000040111009004000011111100000000000000c000000000000000000v0220v020v0888000v0007c2200000000000011111111111111000000711110000030000R000030000071111111000040000000000000000',
    '111111111111111111111111111110iiiiiii00iiiiiii00000000111111111111111111100011111111111000000111111111111111111111111111111111111111111111111111111111111111111111111111111111',
    '111111111111111111111111111110111111100111111100000000111111111111111111100011111111111000000111111111111111111111111111111111111111111111111111111111111111111111111111111111',
  ],
  // Every lift, cart and cable car waits at both ends for a moment
  movers: [
    { look: 'incline', c: 12, r: 11, w: 3, dc: 8, dr: -5, period: 420, phase: 0 },
    { look: 'gondola', c: 34.5, r: 5, w: 2, dc: 6, dr: 0, period: 320, phase: 0.1 },
    { look: 'barge', c: 46, r: 12.9, w: 4, dc: 4, dr: 0, period: 400, phase: 0 },
    { look: 'cart', c: 87, r: 12.95, w: 3, dc: 3, dr: 0, period: 300, phase: 0.2 },
    { look: 'lift', c: 95.4, r: 12.9, w: 3, dc: 0, dr: -7.9, period: 540, phase: 0 },
    { look: 'crane', c: 113, r: 9.5, w: 3, dc: 4, dr: -4.5, period: 360, phase: 0.4 },
    { look: 'glasslift', c: 146.6, r: 8.9, w: 3, dc: 0, dr: -5.9, period: 540, phase: 0 },
  ],
  checkpoints: [31, 58, 76, 101, 120, 146],
  signs: [
    { c: 3.4, lines: ['WELCOME HOME', 'Ride the incline up,', 'then cross the river'], w: 306 },
    { c: 34.2, lines: ['ICY BRIDGE', 'Let go and you slide'], w: 276 },
    { c: 56.6, lines: ['STEAM TUNNELS', 'Locked for safety.', 'Terriers excepted.'], w: 284 },
    { c: 61.4, lines: ['WATCH THE GAUGE', 'Red means steam'], w: 284 },
    { c: 106.4, lines: ['THE FENCE', 'Paint it by hand,', 'midnight to sunrise'], w: 282 },
    { c: 122.35, lines: ['PAUSCH BRIDGE', 'Over 7,000 lights,', 'and they dance'], w: 258 },
  ],
  state: { fence: 0 },
  start() { this.state.fence = 0; pghWall = 1; },
  tick() {
    if (player.invincible === 120) for (const e of enemies) if (e.type === 'charger' && e.alive) Object.assign(e, { x: e.startX + 4, vx: 0, mood: 'idle', moodTimer: 0 }); // Scotty is back at a flag: every cup goes home to its own spot
    if (gameState === 'bossFight') for (const e of enemies) if (e.alive && !(e.squishTimer > 0) && e.x > (PGH.arena - 1) * T) { e.alive = false; dust(e.x + 28, e.y + 50, 8, 3); } // office hours are one at a time
    const s = this.state; if (s.fence < 1 && (s.fence > 0 || (player.x > 107.5 * T && player.x < 122 * T))) { s.fence = Math.min(1, s.fence + 1 / 150); if (s.fence === 1) popText(111 * T, 9 * T - 110, 'FRESH PAINT!', '#ffd24d'); } },
  sky(g) {
    g.fillStyle = lin(g, 0, 0, 0, PGH_RIVER, [0, '#141a4a'], [0.35, '#38397f'], [0.62, '#7a5ba0'], [0.84, '#d98a92'], [1, '#ffc996']); g.fillRect(0, 0, W, H);
    const r = seeded(8); for (let i = 0; i < 110; i++) { g.globalAlpha = 0.2 + r() * 0.6; disc(g, '#fff', r() * W, r() * 320, 0.6 + r() * 1.2); } g.globalAlpha = 1;
    skyGlow(g, 830, 640, 820, '#ff9a5a', 0.55); skyGlow(g, 1290, 196, 380, '#b8c8ff', 0.6); disc(g, '#f4f6ff', 1290, 196, 42); g.globalAlpha = 0.25; disc(g, '#a9b4dd', 1278, 186, 9); disc(g, '#a9b4dd', 1303, 207, 13); disc(g, '#a9b4dd', 1306, 178, 5); g.globalAlpha = 1;
    for (const [x, y, w, h, c, a] of [[300, 210, 460, 34, '#5a539c', 0.7], [900, 280, 520, 30, '#7a62aa', 0.55], [1420, 340, 420, 28, '#8f6eac', 0.6], [500, 390, 460, 22, '#c487a6', 0.45], [1150, 450, 420, 18, '#e9a39d', 0.45], [100, 470, 380, 20, '#cf8ea4', 0.45]]) streakCloud(g, x, y, w, h, c, a);
  },
  layers: PGH_LAYERS, foreground: PGH_FRONT, props: PGH_PROPS, over: pghOver,
  wash: ['rgba(190,170,230,.04)', 'rgba(255,205,190,.09)'],
  rim: '#dbe4ff', shadow: '#231f52', spark: '#ffffff', vignette: '#0d0b30', vignetteStrength: 0.58, dust: '#ffffff', enamel: ['#f1f3ff', '#8790dc'],
  pit: ['#8b7bd6', '#0b0820'], pitPainter: pghPit,
  get ambient() { return { color: '#ffffff', n: pghPlaying() ? 0 : 130, kind: 'snow' }; }, // in play this city makes its own snow, which stops at the tunnel door
  ground: pghGround, platform: pghPlatform, ice: pghIce, mover: pghMover, crumble: pghCrumble, bouncer: pghBouncer, hazard: pghHazard, vent: pghVent, sign: pghSign,
  portrait(g) { // Scotty on this city's coins
    g.translate(-13, 8); paintScottyHead(g, { hideEars: true });
    g.fillStyle = lin(g, -10, -40, 20, -16, '#fff0a0', '#ffc21f', '#e08e00'); g.beginPath(); g.moveTo(-14, -17); g.bezierCurveTo(-14, -46, 24, -46, 25, -19); g.closePath(); g.fill();
    box(g, '#ffd34d', 2, -41, 7, 23, 3.5); box(g, lin(g, 0, -21, 0, -14, '#ffe27a', '#d98500'), -17, -21, 51, 6.4, 3.2); disc(g, '#c41230', 14, -27, 4.6); g.fillStyle = '#fff'; g.font = '6px ' + FD; g.textAlign = 'center'; g.fillText('C', 14, -25); g.textAlign = 'left';
  },
  boss: {
    name: 'Mike Trick', title: 'The Dean', hp: 5, speed: 3.6, cooldown: 48, guard: 320, near: true, glow: '#ffd24d',
    attack: pghDeanAttack, update: pghDeanUpdate, stomped: pghDeanStomped, land: pghDeanLand, paint: paintDean, projectile: pghPitch,
  },
});
