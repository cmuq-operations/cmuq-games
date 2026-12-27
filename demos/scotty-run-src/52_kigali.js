// ============================================================
// KIGALI — morning mist in the land of a thousand hills
// ============================================================
function terraces(g, fn, w, bottom, gap, dark, light) { // contour-farmed slopes; call with the hill clipped
  for (let i = 1; fnMin(fn, w) + i * gap < bottom; i++) {
    const wob = seeded(i * 7 + 3)() * TAU;
    for (const [dy, c, lw] of [[0, dark, gap * 0.16], [-gap * 0.14, light, gap * 0.1]]) {
      g.strokeStyle = c; g.lineWidth = lw;
      g.beginPath();
      for (let x = -20; x <= w + 20; x += 16) { const y = fn(x) + i * gap * (1 + i * 0.05) + Math.sin(x * 0.011 + wob) * gap * 0.3 + dy; x < 0 ? g.moveTo(x, y) : g.lineTo(x, y); }
      g.stroke();
    }
  }
}
function fnMin(fn, w) { let m = 1e9; for (let x = 0; x < w; x += 40) m = Math.min(m, fn(x)); return m; }
function patchwork(g, fn, w, depth, seed, colors, n) {
  const r = seeded(seed);
  for (let i = 0; i < n; i++) {
    const x = r() * w, y = fn(x) + 6 + r() * depth, a = 26 + r() * 60, b = 10 + r() * 20, s = (r() - 0.5) * 24;
    g.globalAlpha = 0.25 + r() * 0.4;
    poly(g, colors[Math.floor(r() * colors.length)], x, y, x + a, y + s * 0.4, x + a - 12, y + b + s * 0.4, x - 14, y + b);
  }
  g.globalAlpha = 1;
}
function hillHouse(g, x, y, s, wall, roof) {
  box(g, wall, x - 9 * s, y - 10 * s, 18 * s, 10 * s);
  poly(g, roof, x - 12 * s, y - 9 * s, x - 6 * s, y - 17 * s, x + 7 * s, y - 17 * s, x + 12 * s, y - 9 * s);
  box(g, 'rgba(40,30,30,.55)', x - 2 * s, y - 7 * s, 4 * s, 7 * s);
}
function eucalyptus(g, x, y, s, trunk, dark, light, seed) { // tall, narrow, feathery
  const r = seeded(seed + 17), lean = (r() - 0.5) * 8 * s;
  g.strokeStyle = trunk; g.lineWidth = 2.6 * s; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x, y - 50 * s, x + lean, y - 100 * s); g.stroke();
  for (let i = 0; i < 26; i++) {
    const t = r(), w = 15 * s * Math.sin(Math.PI * (0.18 + t * 0.78)), cx = x + lean * t + (r() - 0.5) * 2 * w, cy = y - (34 + t * 72) * s;
    disc(g, dark, cx, cy, 5.5 * s, 4 * s, r() * 3); if (cx > x - w * 0.3) disc(g, light, cx + 1.4 * s, cy - 1.6 * s, 3.4 * s, 2.2 * s, r() * 3);
  }
}
function conventionCentre(g, x, y, s) { // Kigali Convention Centre: ribbed dome with its spiral of colour
  g.save(); g.translate(x, y); g.scale(s, s);
  box(g, lin(g, 0, -34, 0, 0, '#f4efe2', '#a9b7ab'), -190, -34, 380, 34);
  for (let i = -9; i <= 9; i++) box(g, 'rgba(60,90,100,.5)', i * 20 - 6, -26, 12, 22);
  box(g, '#ffffff', -196, -38, 392, 6);
  g.beginPath(); g.moveTo(-104, -38); g.bezierCurveTo(-112, -190, 112, -190, 104, -38); g.closePath();
  g.fillStyle = lin(g, -104, 0, 104, 0, '#7f9aa3', '#d8e6e2', '#fdf6e2', '#c9b98e'); g.fill();
  g.save(); g.clip();
  const bands = ['#2f8fd0', '#f2c230', '#3aa757'];
  for (let i = 0; i < 12; i++) {
    const yy = -44 - i * 10.5;
    g.strokeStyle = bands[i % 3]; g.lineWidth = 4.6; g.globalAlpha = 0.9;
    g.beginPath(); g.moveTo(-120, yy + 8); g.quadraticCurveTo(0, yy + 22, 120, yy - 8); g.stroke();
  }
  g.globalAlpha = 0.35;
  for (let i = -5; i <= 5; i++) { g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(i * 22, -36); g.quadraticCurveTo(i * 20, -110, i * 4, -156); g.stroke(); }
  g.globalAlpha = 1;
  g.fillStyle = lin(g, -104, 0, 104, 0, 'rgba(20,50,70,.45)', 'rgba(20,50,70,0)', 'rgba(255,240,190,.25)'); g.fillRect(-120, -170, 240, 140);
  g.restore();
  g.restore();
}
function cityTower(g, x, y) { // Kigali City Tower: curved glass sail
  g.fillStyle = lin(g, x, 0, x + 54, 0, '#5d8a96', '#a9cfd0', '#e9f3e4');
  g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 150); g.quadraticCurveTo(x + 40, y - 190, x + 54, y - 214); g.lineTo(x + 54, y); g.fill();
  g.save(); g.clip(); for (let i = 0; i < 24; i++) box(g, 'rgba(40,80,95,.28)', x, y - i * 9, 54, 3); g.restore();
  box(g, '#c9d8cd', x - 26, y - 66, 26, 66); box(g, '#9db5ad', x + 54, y - 84, 30, 84);
}
function bananaPlant(g, x, y, s, dark, mid, light, seed) {
  const r = seeded(seed + 3);
  line(g, dark, 9 * s, x, y, x + 2 * s, y - 62 * s);
  for (let i = 0; i < 8; i++) {
    const a = -Math.PI * (0.04 + (i / 7) * 0.92), L = (66 + r() * 26) * s, sx = x + 2 * s, sy = y - 60 * s;
    const ex = sx + Math.cos(a) * L, ey = sy + Math.sin(a) * L * 0.8 + 16 * s, mx = sx + Math.cos(a) * L * 0.5, my = sy + Math.sin(a) * L * 1.05;
    const nx = -(ey - sy) / L, ny = (ex - sx) / L, bw = 15 * s;
    g.fillStyle = i % 2 ? mid : dark;
    g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(mx + nx * bw, my + ny * bw, ex, ey); g.quadraticCurveTo(mx - nx * bw, my - ny * bw, sx, sy); g.fill();
    g.strokeStyle = light; g.lineWidth = 1.8 * s; g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(mx, my, ex, ey); g.stroke();
  }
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
function africaCampus(g, x, y) { // CMU-Africa: long low pavilion, timber fins, red portal
  box(g, lin(g, 0, y - 104, 0, y, '#f6ead2', '#c9ad84'), x, y - 100, 460, 100);
  box(g, '#fff7e4', x - 14, y - 112, 488, 14);
  for (let i = 0; i < 27; i++) if (i < 9 || i > 14) box(g, i % 2 ? '#a8683a' : '#8a4f2a', x + 12 + i * 16.4, y - 92, 8, 84);
  box(g, '#c41230', x + 156, y - 146, 92, 146);
  box(g, 'rgba(255,255,255,.25)', x + 156, y - 146, 92, 5);
  g.fillStyle = '#fff'; g.font = '21px ' + FD; g.textAlign = 'center'; g.fillText('CMU', x + 202, y - 112); g.fillText('AFRICA', x + 202, y - 90); g.textAlign = 'left';
  box(g, '#4d2a22', x + 178, y - 62, 48, 62); box(g, '#ffe3a0', x + 184, y - 56, 17, 56); box(g, '#ffe3a0', x + 204, y - 56, 17, 56);
}
registerCity({
  id: 'kigali', name: 'Kigali, Rwanda', short: 'Kigali', subtitle: 'CMU-Africa Campus', airport: 'KGL',
  rows: [
    '000000000000000000000000000000000000000000000000000000000000000000000000000',
    '000000000000000000000000000000000000000000000000000000000000000000000000000',
    '000000000000000000000000000000000000000000000000000000000000000000000000000',
    '000000000000000000000000000000000000000000000000000000000000000000000000000',
    '000000000000000030000000000000000000000000000000300000000000000000000000000',
    '000000000000002222000000000030000000000003000022220000000000030000000000000',
    '000000000300000000000000002222000000000022200000000000000000222000000000000',
    '000000022220000000000000000000000300000000000000000000300000000000000000000',
    '000000000000000000000300000000002222000000000000000002222000000000000000000',
    '000030000000000000002220000000000000000000000000000000000000000000000000000',
    '000222000000000000000000000000000000003000000000000060000000030000000000000',
    '000000000004000000000000000400000000022200000400000022200002220000000000050',
    '000000000000000000000000000000000000000000000000000000000000000000004000000',
    '111111111111111001111111111111111001111111111111111001111111111111111111111',
    '111111111111111001111111111111111001111111111111111001111111111111111111111',
  ],
  sky(g) {
    g.fillStyle = lin(g, 0, 0, 0, 760, [0, '#3f8fa8'], [0.3, '#7fc1bf'], [0.58, '#d9e6c0'], [0.8, '#ffe9b8'], [1, '#fff4d8']);
    g.fillRect(0, 0, W, H);
    skyGlow(g, 420, 330, 900, '#ffd98a', 0.7);
    skyGlow(g, 420, 330, 300, '#fff6d0', 0.95);
    disc(g, '#fffdf0', 420, 330, 52);
    g.save(); g.translate(420, 330); // sun rays
    for (let i = 0; i < 15; i++) { g.rotate(TAU / 15); g.globalAlpha = 0.09 + (i % 3) * 0.035; g.fillStyle = lin(g, 0, 0, 900, 0, '#fff7d0', 'rgba(255,247,208,0)'); g.beginPath(); g.moveTo(60, -4); g.lineTo(900, -58 - (i % 4) * 16); g.lineTo(900, 58); g.lineTo(60, 4); g.fill(); }
    g.restore(); g.globalAlpha = 1;
    for (const [x, y, w, h, a] of [[1160, 170, 340, 26, 0.6], [1330, 205, 260, 20, 0.55], [820, 120, 300, 18, 0.45], [150, 150, 260, 16, 0.5], [1500, 330, 300, 18, 0.5], [900, 290, 380, 16, 0.4]]) streakCloud(g, x, y, w, h, '#ffffff', a);
  },
  layers: [
    { f: 0.04, y0: 300, h: 420, paint(g, w) { // Virunga volcanoes
      for (const [x, s, h, c] of [[1180, 420, 250, '#7fb0b4'], [1520, 360, 190, '#8fbcbb'], [820, 330, 170, '#97c2bf'], [160, 400, 180, '#a3cbc4']]) {
        const y = 660;
        g.fillStyle = lin(g, 0, y - h, 0, y, c, '#dcebd2');
        g.beginPath(); g.moveTo(x - s, y); g.bezierCurveTo(x - s * 0.42, y - h * 0.2, x - s * 0.18, y - h * 0.82, x - s * 0.08, y - h); g.quadraticCurveTo(x, y - h * 0.93, x + s * 0.08, y - h); g.bezierCurveTo(x + s * 0.18, y - h * 0.82, x + s * 0.42, y - h * 0.2, x + s, y); g.fill();
        for (let i = 0; i < 9; i++) { const q = (i / 8 - 0.5) * 2; g.globalAlpha = 0.16; g.strokeStyle = i < 4 ? '#f2f7e6' : '#5d95a0'; g.lineWidth = 7; g.beginPath(); g.moveTo(x + q * s * 0.07, y - h * 0.93); g.quadraticCurveTo(x + q * s * 0.2, y - h * 0.55, x + q * s * 0.62, y - 4); g.stroke(); } g.globalAlpha = 1;
      }
      g.fillStyle = lin(g, 0, 560, 0, 690, 'rgba(255,246,220,0)', 'rgba(255,246,220,1)'); g.fillRect(0, 560, w, 160);
    } },
    { f: 0.1, y0: 400, h: 400, paint(g, w) {
      const a = ridge(560, 62, 4, 1.6);
      hillPath(g, a, w, 800); g.fillStyle = lin(g, 0, 490, 0, 780, '#8fc0a0', '#cfe2b8'); g.fill();
      g.save(); g.clip(); patchwork(g, a, w, 130, 8, ['#a8cf9a', '#7db592', '#c6dca0'], 170); g.restore();
      const r = seeded(3); for (let i = 0; i < 46; i++) { const x = r() * w; hillHouse(g, x, a(x) + 12 + r() * 70, 0.5, '#f3ead2', '#c98a6a'); }
      haze(g, w, 470, 800, alphaHex('#e8f1d6', 0.12), alphaHex('#f7f3da', 0.55), alphaHex('#fff8e2', 1));
    } },
    { f: 0.1, live(x0, t) { mistBand(690, 60, t * 0.15, 0.5); } },
    { f: 0.2, y0: 400, h: 460, paint(g, w) {
      const a = ridge(618, 70, 12, 1.5);
      cityTower(g, 1300, a(1330) + 10);
      const r = seeded(6);
      for (let i = 0; i < 15; i++) { const x = 1130 + r() * 420, h = 24 + r() * 60, bw = 24 + r() * 20; if (x > 1230 && x < 1390) continue; box(g, lin(g, x, 0, x + bw, 0, '#7fa7a4', '#e5efdc'), x, a(x) - h + 14, bw, h); windowGrid(g, x + 3, a(x) - h + 19, bw - 6, h - 16, { seed: i + 3, cw: 4, ch: 3, gx: 4, gy: 5, lit: 0.8, colors: ['#4d7f88'], alpha: 0.6 }); }
      conventionCentre(g, 640, a(640) + 20, 1.05);
      hillPath(g, a, w, 860); g.fillStyle = lin(g, 0, 540, 0, 850, '#5f9f68', '#a9cc86'); g.fill();
      g.save(); g.clip();
      patchwork(g, a, w, 170, 18, ['#7db36a', '#4f8f5e', '#a9c86e', '#c9b472'], 200);
      terraces(g, a, w, 860, 21, 'rgba(35,85,60,.32)', 'rgba(230,245,180,.35)');
      g.restore();
      for (let i = 0; i < 60; i++) { const x = r() * w; if (Math.abs(x - 640) < 240) continue; hillHouse(g, x, a(x) + 18 + r() * 110, 0.8, '#f6ecd4', r() > 0.4 ? '#b85c3c' : '#8c4a35'); }
      for (let i = 0; i < 70; i++) { const x = r() * w; if (Math.abs(x - 640) < 250) continue; eucalyptus(g, x, a(x) + 8, 0.42 + r() * 0.2, '#6b8a72', '#3f7d58', '#8cbf7c', i); }
      haze(g, w, 540, 860, alphaHex('#eaf3d0', 0.05), alphaHex('#eef4d2', 0.3), alphaHex('#fdf8df', 0.92));
    } },
    { f: 0.2, live(x0, t) { mistBand(770, 54, -t * 0.22 + 400, 0.5); cranes(t, x0); } },
    { f: 0.38, y0: 520, h: 440, paint(g, w) {
      const a = ridge(738, 40, 30, 1.8);
      hillPath(g, a, w, 960); g.fillStyle = lin(g, 0, 690, 0, 900, '#3f8a4c', '#79ad55'); g.fill();
      g.save(); g.clip(); // tea rows
      terraces(g, a, w, 960, 17, 'rgba(20,70,40,.5)', 'rgba(190,225,120,.5)');
      g.restore();
      const r = seeded(16);
      for (let i = 0; i < 44; i++) { const x = r() * w; eucalyptus(g, x, a(x) + 8, 0.8 + r() * 0.45, '#5a6f50', '#2c6e45', '#79b45c', i + 60); }
      for (let i = 0; i < 12; i++) { const x = r() * w; hillHouse(g, x, a(x) + 30 + r() * 26, 1.7, '#fbeed2', '#a84a2e'); }
      haze(g, w, 680, 960, alphaHex('#e9f2c4', 0.12), alphaHex('#f3f3cc', 0.45));
    } },
    { f: 0.38, live(x0, t) { mistBand(838, 44, t * 0.3 + 900, 0.42); } },
    { f: 0.6, y0: 560, h: 400, paint(g, w) {
      const y = 838, a = ridge(806, 14, 44, 2.5);
      hillPath(g, a, w, 960); g.fillStyle = lin(g, 0, 780, 0, 900, '#2f7a3f', '#1c4f33'); g.fill();
      africaCampus(g, 1240, y);
      imigongo(g, 420, y - 82, 210, 82, 9); box(g, '#7a3a22', 412, y - 90, 226, 9); box(g, '#7a3a22', 412, y - 90, 8, 90); box(g, '#7a3a22', 630, y - 90, 8, 90);
      const r = seeded(70);
      for (const x of [60, 150, 330, 720, 800, 1060, 1150, 1760, 1850, 2070, 2380, 2470, 2720, 2960, 3080, 3300, 3440]) bananaPlant(g, x, y + 4, 1.15 + r() * 0.55, '#1f5c35', '#3b8d45', '#a8d864', x);
      for (const x of [950, 2230, 2850]) leafTree(g, x, y, 2.3, '#1d5532', '#348045', '#8cc456', x);
      for (let x = 0; x < w; x += 13) { const h = 10 + r() * 22; line(g, r() > 0.5 ? '#2d7a3d' : '#57a148', 3, x, 842, x + (r() - 0.5) * 16, 842 - h); }
      g.fillStyle = lin(g, 0, 836, 0, 960, '#1e5a35', '#0f3325'); g.fillRect(0, 838, w, 122);
    } },
  ],
  wash: ['rgba(255,250,220,.05)', 'rgba(255,248,215,.20)'],
  rim: '#fff3c0', shadow: '#1d4a3a', spark: '#fff6c8', vignette: '#123a33',
  pit: ['#4fc3b0', '#08160f'],
  ambient: { color: '#fffbe0', n: 30, kind: 'mote' },
  vignetteStrength: 0.34, dust: '#f1e4b8', enamel: ['#fff6cf', '#7fc887'],
  ground(g, x0, x1, y, r, h) {
    g.save(); roundPath(g, x0, y + 2, x1 - x0, h, 14); g.clip();
    box(g, lin(g, 0, y, 0, y + h - 40, '#b8613a', '#8a3d28', '#4d2122'), x0, y, x1 - x0, h);
    for (let j = 0; j < (h - 60) / 24; j++) { g.globalAlpha = 0.28; g.strokeStyle = j % 2 ? '#e39a62' : '#4a1d1c'; g.lineWidth = 3 + j % 4; g.beginPath(); for (let x = x0 - 10; x <= x1 + 10; x += 20) g.lineTo(x, y + 40 + j * 24 + Math.sin(x * 0.02 + j * 2) * 6); g.stroke(); }
    g.globalAlpha = 1;
    for (let i = 0; i < (x1 - x0) / 34; i++) { const x = x0 + r() * (x1 - x0), yy = y + 36 + r() * (h - 80), s = 4 + r() * 9; disc(g, '#5a2723', x, yy + 2, s * 1.3, s * 0.9); disc(g, '#d08a62', x, yy, s * 1.2, s * 0.78); disc(g, '#eab58a', x - s * 0.3, yy - s * 0.25, s * 0.5, s * 0.28); }
    for (const [a, b] of [[x0, x0 + 26], [x1, x1 - 26]]) { g.fillStyle = lin(g, a, 0, b, 0, 'rgba(40,10,20,.5)', 'rgba(40,10,20,0)'); g.fillRect(Math.min(a, b), y, 26, h); }
    g.restore();
    grassCap(g, x0, x1, y, r, 24);
  },
  platform(g, x0, x1, y, r) {
    const w = x1 - x0;
    g.save(); roundPath(g, x0, y + 2, w, 62, 10); g.clip();
    box(g, lin(g, 0, y, 0, y + 64, '#8a4a2a', '#54281c'), x0, y, w, 64);
    imigongo(g, x0 + 9, y + 23, w - 18, 32, 5.4);
    box(g, 'rgba(255,220,170,.28)', x0 + 9, y + 21, w - 18, 2); box(g, 'rgba(30,8,10,.45)', x0, y + 59, w, 6);
    g.restore();
    for (let x = x0 + 20; x < x1 - 14; x += 42 + r() * 40) { const h = 14 + r() * 24; g.strokeStyle = '#3f8a48'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x, y + 60); g.quadraticCurveTo(x + 5, y + 60 + h * 0.6, x + (r() - 0.5) * 10, y + 62 + h); g.stroke(); disc(g, '#7cc25a', x + 2, y + 62 + h * 0.8, 4, 2.6, 0.6); disc(g, '#5aa84e', x - 1, y + 62 + h * 0.45, 4, 2.6, -0.6); }
    grassCap(g, x0, x1, y, r, 16);
  },
  portrait(g) { // Scotty on this city's coins
    g.translate(-13, 3); paintScottyHead(g, {}); 
    line(g, '#7a4320', 3.6, -13, -8, 2, 13); disc(g, '#f3dfb8', -13, -9, 3); line(g, '#7a4320', 3.6, 43, 2, 28, 13); disc(g, '#f3dfb8', 43, 1, 3);
    poly(g, lin(g, -6, 0, 36, 0, '#a5562c', '#d98c4e', '#8a4222'), -6, 15, 36, 15, 29, 40, 1, 40); for (let i = 0; i < 6; i++) line(g, '#fff3d6', 1.8, -5 + i * 8.2, 16, 1 + i * 7, 34); disc(g, '#7a3b1c', 15, 15, 22, 5.4); disc(g, '#fff6e2', 15, 14, 20.5, 4.4);
  },
  boss: {
    name: 'Fuad', title: 'Area Head, Business Administration', hp: 3, speed: 2.5, cooldown: 130, shotSpeed: 3.5, glow: '#ffffff',
    paint: paintFuad,
    projectile(g, p) {
      g.rotate(Math.atan2(p.vy, p.vx)); g.scale(1.25, 1.25); poly(g, '#2c3a66', -15, -11.5, 18, 0, -15, 11.5, -10, 0); poly(g, '#ffffff', -13, -9.5, 15, 0, -8.6, 0); poly(g, '#cfd8ee', -13, 9.5, 15, 0, -8.6, 0); line(g, '#c41230', 1.6, -7, -4, 3, -1.4);
    },
  },
});
function mistBand(y, h, shift, a) {
  for (let i = 0; i < 5; i++) {
    const x = ((i * 460 + shift * (1 + (i % 3) * 0.25)) % 2300 + 2300) % 2300 - 350;
    streakCloud(ctx, x, y + Math.sin(i * 2 + shift * 0.01) * 10, 420, h, '#fffbe8', a);
  }
}
function cranes(t, x0) { // grey crowned cranes, Rwanda's best-known bird
  for (let i = 0; i < 5; i++) {
    const x = ((t * 1.1 + i * 74 + x0) % 2600 + 2600) % 2600 - 300, y = 250 + Math.abs(i - 2) * 30 + Math.sin(t * 0.02 + i) * 8, f = Math.sin(t * 0.13 + i * 0.7), s = 0.85;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    line(ctx, '#4b5560', 3.5, 10, 0, 32, -7); line(ctx, '#3b434c', 2, -14, 2, -36, 7);
    disc(ctx, '#7d8a92', 0, 0, 16, 5.5, -0.08);
    for (const [c, k] of [['#e9eef0', 1], ['#59646d', 0.62]]) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(8, -2); ctx.quadraticCurveTo(-2, -26 * f * k, -16, -40 * f * k); ctx.quadraticCurveTo(-14, -14 * f * k, -10, 0); ctx.fill(); }
    disc(ctx, '#2b3036', 34, -8, 4, 3.4); disc(ctx, '#fff', 34, -7, 1.8); line(ctx, '#f2c230', 2, 31, -11, 27, -18); line(ctx, '#f2c230', 2, 33, -12, 32, -19); line(ctx, '#f2c230', 2, 35, -12, 37, -18); line(ctx, '#3b434c', 1.8, 38, -8, 44, -6);
    ctx.restore();
  }
}

function paintFuad(g, p) { // bald, glasses, sharp navy suit, briefcase
  bossLegs(g, p, '#1b2442', '#14121c'); g.translate(0, -p.hop);
  const suit = () => { g.beginPath(); g.moveTo(-32, -24); g.quadraticCurveTo(-40, -62, -22, -73); g.lineTo(22, -73); g.quadraticCurveTo(40, -62, 32, -24); g.closePath(); };
  g.strokeStyle = p.rim; g.lineWidth = 5; suit(); g.stroke(); suit(); g.fillStyle = lin(g, -36, 0, 36, 0, '#1f2b52', '#3a4d85', '#27355f'); g.fill();
  poly(g, '#fdfdff', -11, -74, 11, -74, 4, -36, -4, -36); poly(g, '#c41230', -4.5, -72, 4.5, -72, 6, -44, 0, -36, -6, -44); poly(g, '#1a2447', -13, -74, -24, -70, -5, -34); poly(g, '#1a2447', 13, -74, 24, -70, 5, -34); box(g, '#fff', 15, -58, 11, 4, 1); 
  bossFace(g, p, 2, -96, '#e2b184', '#b98055', 25, 27); disc(g, '#e2b184', -22, -94, 5, 7); disc(g, 'rgba(255,255,255,.55)', 9, -115, 9, 4.4, 0.25);
  bossEyes(g, p, 6, -97, 10); g.strokeStyle = '#1d1a26'; g.lineWidth = 3.4; for (const m of [-1, 1]) { roundPath(g, 6 + m * 10 - 9, -106, 18, 17, 5); g.stroke(); g.fillStyle = 'rgba(160,215,255,.22)'; g.fill(); } line(g, '#1d1a26', 3, 4.5, -99, 7.5, -99);
  brows(g, p, 6, -111, 10, '#5a4030'); line(g, '#8a4a34', 3, -1, -80, 8, -78, 16, -81);
  // briefcase, swung up before he throws
  g.save(); g.translate(-30, -62); g.rotate(0.35 + p.charge * 1.9 + Math.sin(p.t * 0.12) * 0.1); line(g, '#3a4d85', 12, 0, 0, -2, 30); disc(g, '#e2b184', -2, 35, 6.4); box(g, p.rim, -26, 36, 49, 35, 6); box(g, lin(g, 0, 38, 0, 70, '#b4713a', '#6e3d1d'), -24, 38, 45, 31, 5); box(g, '#6e3d1d', -24, 50, 45, 3); box(g, '#ffd76a', -6, 48, 9, 8, 2); g.restore();
  g.save(); g.translate(30, -62); g.rotate(-0.4 - Math.sin(p.t * 0.12) * 0.12); line(g, '#3a4d85', 12, 0, 0, 3, 28); disc(g, '#e2b184', 3, 33, 6.4); g.restore();
}
