// ============================================================
// SILICON VALLEY — bright afternoon at Moffett Field, fog spilling over the hills
// ============================================================
function hangarOne(g, x, y, s) { // Hangar One, the giant airship hangar beside the CMU-SV campus, in three-quarter view
  g.save(); g.translate(x, y); g.scale(s, s);
  // the long barrel, running away to the right
  const barrel = () => { g.beginPath(); g.moveTo(-40, 0); g.lineTo(-40, -206); g.bezierCurveTo(90, -204, 270, -176, 396, -148); g.bezierCurveTo(424, -120, 434, -58, 436, 0); g.closePath(); };
  barrel(); g.fillStyle = lin(g, 0, -206, 0, 0, '#fbfdfc', '#dfe8ea', '#a9bcc8', '#7f97a8'); g.fill();
  g.save(); barrel(); g.clip();
  for (let i = 1; i < 14; i++) { const k = i / 14; g.strokeStyle = i % 2 ? 'rgba(80,105,125,.38)' : 'rgba(255,255,255,.55)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-40, -206 * (1 - k * k)); g.quadraticCurveTo(220, -190 * (1 - k * k), 440, -146 * (1 - k * k)); g.stroke(); }
  for (let i = 0; i < 15; i++) { const px = 66 + i * 26 - i * i * 0.28; g.strokeStyle = 'rgba(80,105,125,.42)'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(px - 60, -214 + i * 4.4); g.quadraticCurveTo(px + 6, -120 + i * 2, px + 14, 0); g.stroke(); }
  g.fillStyle = 'rgba(40,75,100,.55)'; for (const yy of [-58, -112]) for (let i = 0; i < 15; i++) g.fillRect(106 + i * 21, yy + i * (yy < -80 ? 2.4 : 1.2), 11, 9);
  g.restore();
  // front: parabolic arch closed by two curved clamshell doors
  const arch = (w, h, dx = 0) => { g.beginPath(); g.moveTo(dx - w, 0); g.bezierCurveTo(dx - w * 0.98, -h * 0.62, dx - w * 0.62, -h, dx, -h); g.bezierCurveTo(dx + w * 0.62, -h, dx + w * 0.98, -h * 0.62, dx + w, 0); g.closePath(); };
  arch(126, 212, -30); g.fillStyle = lin(g, -156, 0, 96, 0, '#7e95a7', '#c8d6de', '#eef3f3'); g.fill();
  arch(108, 192, -30); g.fillStyle = lin(g, -138, 0, 78, 0, '#5d768a', '#a9bfcc', '#dfe9ec', '#8ea6b5'); g.fill();
  g.save(); arch(108, 192, -30); g.clip();
  for (let i = -5; i <= 5; i++) { g.strokeStyle = 'rgba(55,80,100,.45)'; g.lineWidth = i ? 2 : 5; g.beginPath(); g.moveTo(-30 + i * 24, 0); g.quadraticCurveTo(-30 + i * 22, -120, -30 + i * 7, -194); g.stroke(); }
  for (let i = 1; i < 9; i++) { g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-140, -i * 21); g.quadraticCurveTo(-30, -i * 21 - 9, 80, -i * 21); g.stroke(); }
  g.restore();
  box(g, 'rgba(50,75,95,.5)', -158, -5, 596, 5);
  g.restore();
}
function radioDish(g, x, y, s) { // the Stanford Dish on its hill
  g.save(); g.translate(x, y); g.scale(s, s);
  line(g, '#8a99a3', 4, -20, 0, 0, -46, 20, 0); line(g, '#8a99a3', 3, -12, -18, 12, -18);
  g.rotate(-0.5);
  g.fillStyle = lin(g, -50, -90, 50, -40, '#ffffff', '#a9bac4'); g.beginPath(); g.moveTo(-54, -66); g.quadraticCurveTo(0, -8, 54, -66); g.quadraticCurveTo(0, -50, -54, -66); g.fill();
  line(g, '#8a99a3', 2.4, -34, -58, 0, -96, 34, -58);
  disc(g, '#6c7d88', 0, -96, 4);
  g.restore();
}
function hooverTower(g, x, y, s) {
  g.save(); g.translate(x, y); g.scale(s, s);
  box(g, lin(g, -20, 0, 20, 0, '#d8c09a', '#fbeed0'), -20, -170, 40, 170);
  for (let i = -1; i <= 1; i++) for (let j = 0; j < 7; j++) box(g, 'rgba(110,90,70,.45)', i * 11 - 2, -150 + j * 20, 4, 12);
  box(g, '#e9d5b0', -25, -176, 50, 8); box(g, '#f4e4c4', -15, -200, 30, 26);
  g.fillStyle = '#c4603f'; g.beginPath(); g.arc(0, -198, 17, Math.PI, 0); g.fill(); line(g, '#8b6a4a', 2, 0, -214, 0, -230);
  g.restore();
}
function ringCampus(g, x, y, s) { // the glass ring
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = lin(g, 0, -44, 0, 6, '#eaf6f8', '#7eb0c2'); g.beginPath(); g.ellipse(0, -16, 210, 30, 0, 0, TAU); g.fill();
  for (let i = 0; i < 3; i++) { g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 3; g.beginPath(); g.ellipse(0, -22 + i * 11, 210 - i * 2, 27, 0, 0.02 * Math.PI, 0.98 * Math.PI); g.stroke(); }
  g.fillStyle = '#6fa65a'; g.beginPath(); g.ellipse(0, -27, 160, 15, 0, 0, TAU); g.fill();
  const r = seeded(4); for (let i = 0; i < 26; i++) disc(g, r() > 0.5 ? '#4f8a48' : '#83b765', (r() - 0.5) * 290, -32 + (r() - 0.5) * 8, 9, 7);
  g.restore();
}
function glassOffice(g, x, y, w, h, tint, seed) {
  box(g, lin(g, x, y - h, x + w, y, '#f2fafb', tint, '#5f95ad'), x, y - h, w, h, 5);
  g.save(); roundPath(g, x, y - h, w, h, 5); g.clip();
  for (let i = 1; i * 20 < h; i++) box(g, 'rgba(255,255,255,.75)', x, y - h + i * 20, w, 3);
  for (let i = 1; i * 24 < w; i++) box(g, 'rgba(40,90,115,.22)', x + i * 24, y - h, 2, h);
  g.globalAlpha = 0.3; poly(g, '#fff', x + w * 0.16, y - h, x + w * 0.4, y - h, x + w * 0.14, y, x - w * 0.1, y); g.globalAlpha = 1;
  g.restore();
}
function missionCampus(g, x, y) { // CMU Silicon Valley: white stucco, red tile roof, arcade
  const stucco = lin(g, 0, y - 130, 0, y, '#fffaf0', '#ecdcc0');
  box(g, stucco, x, y - 104, 470, 104);
  box(g, stucco, x + 172, y - 172, 126, 172);
  const roof = (rx, ry, rw, rh) => {
    poly(g, lin(g, 0, ry - rh, 0, ry, '#e2714a', '#a83f28'), rx - 14, ry, rx + 16, ry - rh, rx + rw - 16, ry - rh, rx + rw + 14, ry);
    for (let i = 0; i * 11 < rw; i++) line(g, 'rgba(110,30,15,.35)', 2, rx + 4 + i * 11, ry - rh + 2, rx - 6 + i * 11.4, ry - 1);
    box(g, 'rgba(90,40,25,.35)', rx - 10, ry, rw + 20, 5);
  };
  roof(x, y - 104, 172, 26); roof(x + 298, y - 104, 172, 26); roof(x + 172, y - 172, 126, 30);
  for (const i of [0, 1, 2, 3, 7, 8, 9, 10]) { const ax = x + 28 + i * 41; g.fillStyle = '#6f8ea0'; g.beginPath(); g.arc(ax, y - 52, 13, Math.PI, 0); g.lineTo(ax + 13, y); g.lineTo(ax - 13, y); g.fill(); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(ax - 13, y - 34, 26, 3); }
  g.fillStyle = '#4d6a7c'; g.beginPath(); g.arc(x + 235, y - 50, 26, Math.PI, 0); g.lineTo(x + 261, y); g.lineTo(x + 209, y); g.fill();
  box(g, '#c41230', x + 184, y - 134, 102, 34, 6);
  g.fillStyle = '#fff'; g.font = '23px ' + FD; g.textAlign = 'center'; g.fillText('CMU-SV', x + 235, y - 109); g.textAlign = 'left';
}
function solarTree(g, x, y, s) {
  line(g, '#c7d1d6', 6 * s, x, y, x, y - 74 * s);
  poly(g, '#6d97b4', x - 52 * s, y - 64 * s, x + 40 * s, y - 100 * s, x + 54 * s, y - 88 * s, x - 38 * s, y - 52 * s);
  for (let i = 1; i < 5; i++) line(g, 'rgba(150,200,240,.6)', 1.4, x - 52 * s + i * 18.4 * s, y - 64 * s - i * 7.2 * s, x - 38 * s + i * 18.4 * s, y - 52 * s - i * 7.2 * s);
  line(g, '#ffffff', 2, x - 52 * s, y - 64 * s, x + 40 * s, y - 100 * s);
}
registerCity({
  id: 'valley', name: 'Silicon Valley', short: 'Silicon Valley', subtitle: 'CMU-SV Campus', airport: 'SJC',
  rows: [
    '000000000000000000000000000000000000000000000000000000000000000000000000000',
    '000000000000000000000000000000000000000000000000000000000000000000000000000',
    '000000000000000000000000000000000000000000000000000000000000000000000000000',
    '000000000000000000000003000000000000000000000000000000300000000000000000000',
    '000000000000000000000022200000000000000000003000000002220000000000000000000',
    '000000000030000000000000000000000003000000022200000000000000030000000000000',
    '000000002222000000000000000000000222200000000000000000000000222000000000000',
    '000000000000000030000000000300000000000060000000030000000000000000000000000',
    '000000000000000222000000002220000000000022200000222000000000000000000000000',
    '000030000000000000000000000000000000000000000000000000000000000000000000000',
    '002222000000000000000000000000000000000000000000000000000000000030000000000',
    '000000000004000000000004000000000004000000000004000000000004002220000000050',
    '000000000000000000000000000000000000000000000000000000000000000000000400000',
    '111111111110011111001111111100111111110011111100111111110011111111111111111',
    '111111111110011111001111111100111111110011111100111111110011111111111111111',
  ],
  sky(g) {
    g.fillStyle = lin(g, 0, 0, 0, 720, [0, '#1f7fd1'], [0.4, '#5db4ea'], [0.75, '#b5e2f3'], [1, '#fdf3d6']);
    g.fillRect(0, 0, W, H);
    skyGlow(g, 1360, 150, 760, '#ffe9a8', 0.75);
    skyGlow(g, 1360, 150, 260, '#ffffff', 0.95);
    disc(g, '#fffef4', 1360, 150, 50);
    for (const [x, y, w, h, a] of [[300, 120, 460, 12, 0.4], [760, 90, 380, 9, 0.35], [520, 170, 500, 10, 0.3]]) streakCloud(g, x, y, w, h, '#ffffff', a);
  },
  layers: [
    { f: 0.03, y0: 160, h: 420, paint(g, w) { // cloud banks
      cumulus(g, 250, 420, 1.35, '#e6f4fc', '#9ccbe8', 1); cumulus(g, 700, 330, 0.8, '#e2f2fb', '#a6d2ec', 2); cumulus(g, 1080, 440, 1.2, '#e6f4fc', '#a4cfe8', 3); cumulus(g, 1560, 380, 0.95, '#e8f5fc', '#b2d7ec', 4);
      haze(g, w, 160, 580, alphaHex('#8fd0f2', 0.16), alphaHex('#b9e0f2', 0.3));
    } },
    { f: 0.06, live(x0, t) { airship(((t * 0.35 + 200 + x0) % 2300 + 2300) % 2300 - 300, 236 + Math.sin(t * 0.012) * 8, 1.05, t); } },
    { f: 0.07, y0: 440, h: 330, paint(g, w) { // Santa Cruz Mountains
      const a = ridge(560, 44, 14, 1.5);
      hillPath(g, a, w, 770); g.fillStyle = lin(g, 0, 500, 0, 740, '#5f8fae', '#b4d4d8'); g.fill();
      g.save(); g.clip(); const r = seeded(2); for (let i = 0; i < 90; i++) { const x = r() * w; g.globalAlpha = 0.18; poly(g, '#3f6f92', x, a(x) - 2, x + 34 + r() * 30, a(x) + 90, x - 30, a(x) + 90); } g.restore(); g.globalAlpha = 1;
      for (let i = 0; i < 26; i++) { const x = r() * w; streakCloud(g, x, a(x) + 6 + r() * 22, 120 + r() * 120, 15 + r() * 14, '#ffffff', 0.62); } // the fog
      haze(g, w, 520, 770, alphaHex('#cfe7ee', 0.05), alphaHex('#e6f1e6', 0.7));
    } },
    { f: 0.15, y0: 380, h: 440, paint(g, w) { // golden hills
      const a = ridge(640, 48, 27, 1.7);
      radioDish(g, 1010, a(1010) + 4, 0.95); hooverTower(g, 420, 690, 0.95);
      hillPath(g, a, w, 820); g.fillStyle = lin(g, 0, 580, 0, 790, '#e7c56a', '#f3dc9a'); g.fill();
      g.save(); g.clip(); patchwork(g, a, w, 130, 5, ['#d3a94c', '#f6e2a2', '#c9b35a'], 120); g.restore();
      const r = seeded(9);
      for (let i = 0; i < 90; i++) { const x = r() * w, y = a(x) + 6 + r() * 110, s = 5 + r() * 9; disc(g, '#4c7340', x, y, s * 1.3, s); disc(g, '#7fa455', x + 2, y - 3, s * 0.8, s * 0.55); }
      haze(g, w, 600, 820, alphaHex('#fff2cf', 0.08), alphaHex('#fbf1d2', 0.45));
    } },
    { f: 0.26, y0: 500, h: 380, paint(g, w) {
      const y = 780;
      const r = seeded(12);
      for (let x = -20; x < w; x += 60 + r() * 90) if ((x < 300 || x > 960) && Math.abs(x - 1500) > 280) { const h = 44 + r() * 76, bw = 80 + r() * 90; glassOffice(g, x, y, bw, h, ['#b5dbe6', '#c9e4e0', '#a3cfdf'][Math.floor(r() * 3)], i32(x)); }
      hangarOne(g, 520, y, 0.98);
      ringCampus(g, 1500, y - 6, 1.05);
      for (let i = 0; i < 64; i++) { const x = r() * w; leafTree(g, x, y + 6 + r() * 14, 0.55 + r() * 0.4, '#3f7a48', '#62a04f', '#a7cf6d', i); }
      g.fillStyle = lin(g, 0, 776, 0, 880, '#93c26a', '#5f9c55'); g.fillRect(0, 784, w, 100);
      haze(g, w, 560, 880, alphaHex('#e6f4f2', 0.1), alphaHex('#f2f6dc', 0.34));
    } },
    { f: 0.26, live(x0, t) { // drones
      for (const [px, py, sp] of [[300, 330, 0.9], [1300, 420, -0.6], [2000, 270, 0.7]]) drone(((px + t * sp + x0) % 2400 + 2400) % 2400 - 200, py + Math.sin(t * 0.04 + px) * 14, t);
    } },
    { f: 0.55, y0: 400, h: 560, paint(g, w) {
      const y = 838;
      missionCampus(g, 1150, y);
      for (const x of [330, 520, 1880, 2090, 2720]) solarTree(g, x, y, 1.05);
      for (const [x, h, l] of [[80, 300, 10], [190, 260, -12], [700, 318, 12], [830, 278, -8], [980, 300, 8], [1720, 312, -10], [2300, 286, 12], [2430, 322, -12], [2900, 300, 8], [3060, 270, -8], [3300, 310, 10]]) palmTree(g, x, y, h, { lean: l, seed: x, size: 0.86, trunk: '#7d6248', leaf: '#3b7a44', light: '#8fbf57' });
      const r = seeded(50);
      for (let x = 0; x < w; x += 58 + r() * 30) { const s = 15 + r() * 14; disc(g, '#3a7f48', x, y, s * 1.5, s); for (let i = 0; i < 9; i++) disc(g, i % 2 ? '#58a04f' : '#83c060', x + (r() - 0.4) * s * 2.1, y - s * (0.15 + r() * 0.62), s * 0.3, s * 0.2); }
      g.fillStyle = lin(g, 0, 834, 0, 960, '#5a9a52', '#27563f'); g.fillRect(0, 836, w, 124);
    } },
  ],
  wash: ['rgba(255,255,255,.04)', 'rgba(255,250,225,.16)'],
  rim: '#ffffff', shadow: '#27506b', spark: '#ffffff', vignette: '#0d3a5c',
  pit: ['#3fd4ec', '#040d18'],
  ambient: { color: '#ffffff', n: 22, kind: 'mote' },
  vignetteStrength: 0.34, dust: '#eef6e8', enamel: ['#eafaff', '#58b4ea'],
  ground(g, x0, x1, y, r, h) {
    g.save(); roundPath(g, x0, y, x1 - x0, h, 12); g.clip();
    box(g, lin(g, 0, y, 0, y + h - 40, '#31617d', '#214660', '#122a40'), x0, y, x1 - x0, h);
    for (let i = 0; i < (x1 - x0) / 40; i++) { // traces with solder pads
      let x = x0 + r() * (x1 - x0), yy = y + 44 + Math.floor(r() * (h - 70) / 17) * 17; const c = r() > 0.35 ? '#5fe3e6' : '#ffd36b';
      g.globalAlpha = 0.75; g.strokeStyle = c; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x, yy); const l = 26 + r() * 64, d = (r() > 0.5 ? 1 : -1) * 17; g.lineTo(x + l, yy); g.lineTo(x + l + 14, yy + d); g.lineTo(x + l + 40, yy + d); g.stroke();
      glow(g, x, yy, 13, c, 0.6); disc(g, c, x, yy, 4); disc(g, '#173349', x, yy, 1.7); disc(g, c, x + l + 40, yy + d, 3.4); g.globalAlpha = 1;
    }
    for (let x = x0 + 60; x < x1 - 70; x += 260 + r() * 160) { box(g, '#0f2233', x, y + 58, 58, 36, 4); box(g, '#23405a', x + 5, y + 63, 48, 26, 3); for (let i = 0; i < 6; i++) { box(g, '#d9e4ea', x + 6 + i * 8.6, y + 53, 4, 6); box(g, '#d9e4ea', x + 6 + i * 8.6, y + 93, 4, 6); } }
    for (const [a, b] of [[x0, x0 + 26], [x1, x1 - 26]]) { g.fillStyle = lin(g, a, 0, b, 0, 'rgba(5,20,35,.55)', 'rgba(5,20,35,0)'); g.fillRect(Math.min(a, b), y, 26, h); }
    box(g, lin(g, 0, y + 14, 0, y + 28, '#f4f8f8', '#a9bdc8'), x0, y + 16, x1 - x0, 10); box(g, 'rgba(5,20,35,.35)', x0, y + 26, x1 - x0, 5);
    g.restore();
    grassCap(g, x0, x1, y, r, 15, ['#2f8f4a', '#5cc255', '#a9ea6b']);
  },
  platform(g, x0, x1, y, r) {
    const w = x1 - x0;
    for (let x = x0 + 16; x < x1 - 8; x += 21) { box(g, lin(g, 0, y + 60, 0, y + 78, '#fff0b0', '#c08a2e'), x, y + 58, 9, 18, 2); }
    box(g, lin(g, 0, y, 0, y + 64, '#46708c', '#1c3a52', '#122a3e'), x0, y, w, 64, 11);
    g.strokeStyle = 'rgba(95,227,230,.8)'; g.lineWidth = 2; roundPath(g, x0 + 9, y + 20, w - 18, 36, 6); g.stroke();
    const cx = (x0 + x1) / 2; glow(g, cx, y + 38, 60, '#5fe3e6', 0.35);
    box(g, '#0d2132', cx - 40, y + 26, 80, 24, 5); g.fillStyle = '#8ff3f0'; g.font = '15px ' + FD; g.textAlign = 'center'; g.fillText('CMU·SV', cx, y + 43); g.textAlign = 'left';
    for (let i = 0; i < 3; i++) { if (w > 150) { line(g, 'rgba(95,227,230,.7)', 2, x0 + 18, y + 29 + i * 9, cx - 52 - i * 5, y + 29 + i * 9); line(g, 'rgba(255,211,107,.8)', 2, cx + 52 + i * 5, y + 29 + i * 9, x1 - 18, y + 29 + i * 9); } disc(g, i ? '#5fe3e6' : '#7dff9a', x0 + 17, y + 29 + i * 9, 2.6); disc(g, '#ffd36b', x1 - 17, y + 29 + i * 9, 2.6); }
    box(g, lin(g, 0, y, 0, y + 12, '#d8fbff', '#5fd6e6'), x0, y, w, 12, 6); box(g, 'rgba(5,20,35,.3)', x0 + 3, y + 11, w - 6, 3);
    g.strokeStyle = '#0c2234'; g.lineWidth = 3; roundPath(g, x0 - 0.5, y - 0.5, w + 1, 65, 11); g.stroke();
  },
  portrait(g) { // Scotty on this city's coins
    g.translate(-14, 2); paintScottyHead(g, {});
    g.strokeStyle = '#e9f6ff'; g.lineWidth = 2; roundPath(g, 9.5, -21, 14, 12.5, 4); g.stroke(); line(g, '#e9f6ff', 2, 9.5, -16, -2, -17);
    box(g, '#25445c', -9, 11, 46, 25, 4); box(g, lin(g, -9, 11, 37, 36, '#7fe9f2', '#3aa7dc'), -6.5, 13.5, 41, 20, 2); line(g, '#ffffff', 2.4, 4, 19, 0, 23.5, 4, 28); line(g, '#ffffff', 2.4, 24, 19, 28, 23.5, 24, 28); line(g, '#ffffff', 2.4, 16, 18, 12, 29); box(g, '#c9d6de', -14, 35, 56, 5, 2.5);
  },
  boss: {
    name: 'Dudley', title: 'Sr. Associate Dean for Education', hp: 4, speed: 3, cooldown: 110, shotSpeed: 4, glow: '#7fd0ff',
    paint: paintDudley,
    projectile(g, p) {
      g.rotate(frameCount * 0.15); box(g, '#103a5e', -15, -13, 30, 26, 4); box(g, '#fff6e2', -11, -11, 25, 22, 2); box(g, lin(g, -14, 0, 12, 0, '#1f6fb0', '#58b0ec'), -14, -12, 24, 24, 3); box(g, '#ffd76a', -8, -6, 12, 3, 1); box(g, '#ffd76a', -8, 0, 9, 2.4, 1);
    },
  },
});
function i32(x) { return Math.floor(Math.abs(x)) + 1; }
function airship(x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(-0.03);
  for (const m of [-1, 1]) poly(ctx, m < 0 ? '#c41230' : '#8e0c22', -112, m * 6, -158, m * 46, -128, m * 46, -84, m * 20);
  ctx.fillStyle = lin(ctx, 0, -42, 0, 42, '#ffffff', '#e8eef1', '#93a9b8');
  ctx.beginPath(); ctx.moveTo(-142, 0); ctx.bezierCurveTo(-100, -44, 60, -58, 142, 0); ctx.bezierCurveTo(60, 58, -100, 44, -142, 0); ctx.fill();
  ctx.save(); ctx.clip();
  ctx.strokeStyle = 'rgba(80,110,130,.25)'; ctx.lineWidth = 1.6; for (const k of [-24, -9, 9, 24]) { ctx.beginPath(); ctx.moveTo(-142, 0); ctx.quadraticCurveTo(0, k * 2.1, 142, 0); ctx.stroke(); }
  ctx.restore();
  ctx.fillStyle = '#c41230'; ctx.font = '27px ' + FD; ctx.textAlign = 'center'; ctx.fillText('CARNEGIE MELLON', 2, 9, 190); ctx.textAlign = 'left';
  box(ctx, '#5d7180', -6, 40, 54, 15, 6); for (let i = 0; i < 4; i++) box(ctx, '#d8f1fa', 0 + i * 12, 44, 8, 5);
  ctx.globalAlpha = 0.5; disc(ctx, '#dfe8ec', -66, 40, 2.5, 13 * Math.abs(Math.sin(t * 0.6)) + 2); ctx.globalAlpha = 1;
  ctx.restore();
}
function drone(x, y, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(0.8, 0.8); ctx.globalAlpha = 0.75; ctx.rotate(Math.sin(t * 0.05) * 0.08);
  line(ctx, '#33485a', 3, -20, -6, 20, -6); box(ctx, '#eef4f6', -9, -9, 18, 10, 4); box(ctx, '#c9d8e2', -8, 3, 16, 12, 2);
  ctx.globalAlpha = 0.55; for (const m of [-20, 20]) disc(ctx, '#ffffff', m, -10, 13 * Math.abs(Math.cos(t * 0.9)) + 3, 2); ctx.globalAlpha = 1;
  ctx.restore();
}

function paintDudley(g, p) { // slim, silver hair, tweed and bow tie, an armful of books
  bossLegs(g, p, '#4b4a5c', '#3a241a', 9, 9); g.translate(0, -p.hop);
  const coat = () => { g.beginPath(); g.moveTo(-22, -24); g.quadraticCurveTo(-28, -64, -16, -78); g.lineTo(16, -78); g.quadraticCurveTo(28, -64, 22, -24); g.closePath(); };
  g.strokeStyle = p.rim; g.lineWidth = 5; coat(); g.stroke(); coat(); g.fillStyle = lin(g, -24, 0, 24, 0, '#7a5c3c', '#b8915f', '#8d6b45'); g.fill();
  g.save(); coat(); g.clip(); g.globalAlpha = 0.22; for (let i = -6; i < 14; i++) { line(g, '#4b3320', 1.4, -30 + i * 7, -80, -50 + i * 7, -20); line(g, '#ffe6bd', 1.4, -30 + i * 7, -20, -50 + i * 7, -80); } g.restore();
  poly(g, '#fdfdff', -8, -79, 8, -79, 3, -48, -3, -48); poly(g, '#8d6b45', -10, -79, -17, -74, -4, -44); poly(g, '#8d6b45', 10, -79, 17, -74, 4, -44);
  poly(g, '#c41230', 0, -74, -11, -80, -11, -68); poly(g, '#c41230', 0, -74, 11, -80, 11, -68); disc(g, '#8e0c22', 0, -74, 3.4);
  bossFace(g, p, 2, -103, '#f2cda8', '#cf9b74', 20, 26);
  g.fillStyle = lin(g, 0, -134, 0, -100, '#f0f2f8', '#a9afbf'); g.beginPath(); g.moveTo(-19, -98); g.bezierCurveTo(-27, -128, -8, -138, 6, -134); g.bezierCurveTo(20, -134, 26, -122, 21, -108); g.quadraticCurveTo(14, -122, -2, -120); g.quadraticCurveTo(-14, -118, -14, -96); g.closePath(); g.fill();
  bossEyes(g, p, 6, -104, 8.4); brows(g, p, 6, -114, 8, '#8f95a6', 3.4); poly(g, '#dfa67e', 7, -101, 13, -92, 6, -91); line(g, '#a05a44', 2.8, 0, -85, 7, -83, 13, -86);
  g.save(); g.translate(20, -66); g.rotate(-0.5 - Math.sin(p.t * 0.12) * 0.1); line(g, '#b8915f', 10, 0, 0, 2, 26); disc(g, '#4b3320', 1, 13, 4.4, 5.4); disc(g, '#f2cda8', 2, 30, 5.6); g.restore();
  g.save(); g.translate(-20, -66); g.rotate(0.25 + p.charge * 1.7); line(g, '#b8915f', 10, 0, 0, -4, 24);
  for (const [i, c] of ['#c41230', '#2f7fc4', '#2f9e5b'].entries()) { box(g, p.rim, -28, 23 - i * 11, 42, 13, 3); box(g, c, -26, 25 - i * 11, 38, 10, 2); box(g, '#fff6e2', -24, 27 - i * 11, 5, 6); box(g, 'rgba(255,255,255,.5)', -14, 27 - i * 11, 16, 2); } disc(g, '#f2cda8', -4, 36, 5.6); g.restore();
}
