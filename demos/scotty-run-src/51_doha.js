// ============================================================
// DOHA — sunset over West Bay, seen across the water from the Corniche
// ============================================================
const DOHA_SEA = 655;
function dohaTowers(g, base, k) { // k: palette
  const face = (x, w, h, a = k.lit, b = k.dark) => lin(g, x, 0, x + w, 0, a, b, b);
  const lights = (x, y, w, h, seed, lit = 0.42) => windowGrid(g, x, y, w, h, { seed, lit, cw: 4, ch: 4, gx: 4, gy: 6, colors: k.win });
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
}
function lusailCrescent(g, x, y, s, color) { // the curved twin towers of Lusail
  g.fillStyle = color;
  for (const m of [-1, 1]) {
    g.beginPath();
    g.moveTo(x + m * 92 * s, y); g.quadraticCurveTo(x + m * 118 * s, y - 118 * s, x + m * 26 * s, y - 178 * s);
    g.quadraticCurveTo(x + m * 86 * s, y - 104 * s, x + m * 58 * s, y); g.fill();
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
function cmuqCampus(g, x, y, k) { // CMU-Q: bold cubic walls, square openings, a red accent
  box(g, lin(g, x, 0, x + 430, 0, k.wallLit, k.wall), x, y - 120, 430, 120);
  box(g, lin(g, x + 60, 0, x + 180, 0, k.wallLit, k.wall), x + 60, y - 188, 120, 188);
  box(g, k.red, x + 196, y - 156, 74, 156);
  box(g, lin(g, x + 290, 0, x + 420, 0, k.wallLit, k.wall), x + 286, y - 150, 116, 150);
  g.fillStyle = k.rim; g.fillRect(x, y - 121, 60, 3); g.fillRect(x + 60, y - 189, 120, 3); g.fillRect(x + 196, y - 157, 74, 3); g.fillRect(x + 286, y - 151, 116, 3);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) box(g, (i * 3 + j * 5) % 4 ? k.glow : k.wallDark, x + 76 + i * 24, y - 172 + j * 26, 14, 14);
  for (let i = 0; i < 3; i++) box(g, k.glow, x + 14, y - 98 + i * 30, 30, 12);
  for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) box(g, k.glow, x + 304 + i * 32, y - 132 + j * 30, 18, 18);
  g.fillStyle = '#fff'; g.font = '21px ' + FD; g.textAlign = 'center'; g.fillText('CMU-Q', x + 233, y - 120, 64);
  g.fillStyle = k.wallDark; g.beginPath(); g.arc(x + 233, y - 46, 22, Math.PI, 0); g.lineTo(x + 255, y); g.lineTo(x + 211, y); g.fill();
  g.fillStyle = k.glow; g.beginPath(); g.arc(x + 233, y - 44, 15, Math.PI, 0); g.lineTo(x + 248, y); g.lineTo(x + 218, y); g.fill();
  g.textAlign = 'left';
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
registerCity({
  id: 'doha', name: 'Doha, Qatar', short: 'Doha', subtitle: 'CMU-Q Campus', airport: 'DOH',
  rows: [
    '000000000000000000000000000000000000000000000000000000000000000000000000000',
    '000000000000000000000000000000000000000000000000000000000000000000000000000',
    '000000000000000000000000000000000000000000000000000000000000000000000000000',
    '000000000000000000000000000000000000000000000000000000000000000000000000000',
    '000000000000000000000000000000000000000000000000000000000000000000000000000',
    '000000000000000300030000000000000000003000000000000000000030000000000000000',
    '000000000000022222200000000000000000222200000000002220000022200000000000000',
    '000000000000000000000000003003000000000000000000000000000000000000000000000',
    '000000030000000000000000022222200000000000030000000000006000000222000000000',
    '000000222000000000000000000000000000000000222000000000022200000000000000000',
    '000000000000000000000300000000000000000000000000000000030000000000002220000',
    '000000000000000000002220000000003000000000000000000000222000000000000000050',
    '000000000004000000000000000000022200004000000004000000000000000040000000000',
    '111111111111111111100011111111111111111111111001111111111111111111111111111',
    '111111111111111111100011111111111111111111111001111111111111111111111111111',
  ],
  sky(g) {
    g.fillStyle = lin(g, 0, 0, 0, DOHA_SEA + 20, [0, '#251a55'], [0.22, '#5a2a72'], [0.44, '#b0436f'], [0.66, '#f27c5c'], [0.86, '#ffc06b'], [1, '#ffe7ad']);
    g.fillRect(0, 0, W, H);
    const r = seeded(5);
    for (let i = 0; i < 90; i++) { g.globalAlpha = (0.2 + r() * 0.7) * (1 - i / 110); disc(g, '#fff', r() * W, r() * 230, 0.6 + r() * 1.3); }
    g.globalAlpha = 1;
    skyGlow(g, 1130, 560, 820, '#ff9a4a', 0.75);
    skyGlow(g, 1130, 560, 360, '#ffe0a0', 0.9);
    disc(g, lin(g, 0, 470, 0, 650, '#fffbe6', '#ffdf8f'), 1130, 560, 92);
    // crescent moon
    g.save(); g.translate(330, 150); g.rotate(-0.5); glow(g, 0, 0, 90, '#fff2cf', 0.3);
    g.fillStyle = '#fff4d6'; g.beginPath(); g.arc(0, 0, 30, 0.5 * Math.PI, 1.5 * Math.PI, false); g.ellipse(0, 0, 14, 30, 0, 1.5 * Math.PI, 0.5 * Math.PI, true); g.fill(); g.restore();
    for (const [x, y, w, h, c, a] of [[260, 330, 430, 17, '#ff9a7a', 0.6], [560, 372, 330, 12, '#ffd09a', 0.6], [980, 300, 420, 20, '#ff8f7d', 0.55], [1400, 400, 380, 15, '#ffd9a0', 0.75],
      [820, 442, 460, 13, '#ffe2b0', 0.6], [120, 470, 330, 12, '#ffcf98', 0.55], [1240, 220, 360, 17, '#c75f86', 0.5], [620, 236, 380, 15, '#a44b80', 0.45]]) streakCloud(g, x, y, w, h, c, a);
  },
  layers: [
    { f: 0.05, y0: 400, h: 270, paint(g, w) {
      const r = seeded(21);
      for (let x = -20; x < w; x += 30 + r() * 34) { const h = 20 + r() * 78; box(g, '#c9646f', x, DOHA_SEA - h, 28 + r() * 24, h); }
      lusailCrescent(g, 430, DOHA_SEA, 0.86, '#c25c70');
      lusailCrescent(g, 1560, DOHA_SEA, 0.6, '#c9646f');
      haze(g, w, 420, DOHA_SEA, alphaHex('#ff9d6e', 0.3), alphaHex('#ffd08a', 0.75));
    } },
    { f: 0.12, y0: 230, h: 610, paint(g, w) {
      const k = { lit: '#d9748a', dark: '#5b2f70', mid: '#8b4680', lit2: '#a45480', dark2: '#6d3a76', lattice: 'rgba(255,190,150,.28)', win: ['#ffe0a0', '#ffd07a', '#fff1cc'], seed: 31 };
      g.save(); g.translate(120, 0); dohaTowers(g, DOHA_SEA, k); g.restore();
      const r = seeded(33);
      for (const [a, b] of [[-20, 230], [1620, w]]) for (let x = a; x < b; x += 40 + r() * 20) { const h = 50 + r() * 130, bw = 34 + r() * 22; box(g, lin(g, x, 0, x + bw, 0, k.lit2, k.dark2), x, DOHA_SEA - h, bw, h); windowGrid(g, x + 3, DOHA_SEA - h + 8, bw - 6, h - 12, { seed: Math.floor(x + 50), lit: 0.35, cw: 4, ch: 4, gx: 4, gy: 6, colors: k.win }); }
      haze(g, w, 300, DOHA_SEA, alphaHex('#ff9d6e', 0), alphaHex('#ff9d6e', 0.12), alphaHex('#ffc98a', 0.62));
      // the bay, carrying the skyline's reflection
      const mirror = reflect(g, DOHA_SEA, 0.52, 0.42);
      g.fillStyle = lin(g, 0, DOHA_SEA, 0, 840, '#ffc987', '#e87f6c', '#8e3f75', '#46275f');
      g.fillRect(0, DOHA_SEA, w, 190);
      mirror();
      for (let i = 0; i < 240; i++) { const y = DOHA_SEA + 4 + Math.pow(r(), 1.5) * 176, l = 20 + (y - DOHA_SEA) * 0.7 * r(); g.globalAlpha = 0.1 + r() * 0.2; box(g, r() > 0.5 ? '#ffe0b0' : '#4a2760', r() * w, y, l, 1.5 + (y - DOHA_SEA) * 0.012); }
      g.globalAlpha = 1;
    } },
    { f: 0.12, live(x0, t) { // sun glitter
      const r = seeded(9);
      for (let i = 0; i < 70; i++) {
        const d = r(), y = DOHA_SEA + 3 + d * d * 170, spread = 30 + d * 150, ph = r() * TAU, sp = 0.03 + r() * 0.05;
        const a = Math.sin(t * sp + ph); if (a < 0) { r(); r(); continue; }
        ctx.globalAlpha = a * 0.8;
        ctx.fillStyle = '#fff3cd';
        const l = 10 + r() * 34 * (0.4 + d);
        ctx.fillRect(1130 + (r() - 0.5) * 2 * spread - l / 2, y, l, 1.6 + d * 2.2);
      }
      ctx.globalAlpha = 1;
    } },
    { f: 0.2, live(x0, t) { // dhows
      for (const [px, py, s, d] of [[420, 712, 0.95, 0.10], [1480, 696, 0.7, -0.07], [2050, 716, 1, 0.08]]) {
        const x = ((px + t * d + x0) % 2500 + 2500) % 2500 - 200, b = Math.sin(t * 0.03 + px) * 2.5;
        ctx.save(); ctx.translate(x, py + b); ctx.scale(d < 0 ? -s : s, s); ctx.rotate(Math.sin(t * 0.025 + px) * 0.02);
        ctx.globalAlpha = 0.3; poly(ctx, '#2a1545', -62, 4, 60, 4, 40, 26, -44, 26); ctx.globalAlpha = 1;
        ctx.fillStyle = lin(ctx, 0, -14, 0, 8, '#8a4a4d', '#321a44');
        ctx.beginPath(); ctx.moveTo(-66, -20); ctx.quadraticCurveTo(-30, -2, 20, -6); ctx.quadraticCurveTo(56, -10, 78, -30); ctx.quadraticCurveTo(66, 4, 44, 7); ctx.lineTo(-46, 7); ctx.quadraticCurveTo(-60, 0, -66, -20); ctx.fill();
        line(ctx, '#321a44', 3.5, -6, -4, 2, -104);
        line(ctx, '#321a44', 2.5, -52, -50, 42, -118);
        ctx.fillStyle = lin(ctx, -50, 0, 50, 0, '#ffe6c0', '#f2a27a');
        ctx.beginPath(); ctx.moveTo(-50, -50); ctx.lineTo(41, -116); ctx.quadraticCurveTo(46, -58, 14, -18); ctx.quadraticCurveTo(-14, -28, -50, -50); ctx.fill();
        glow(ctx, 60, -28, 26, '#ffd27a', 0.8);
        ctx.restore();
      }
    } },
    { f: 0.32, y0: 470, h: 380, paint(g, w) {
      const k = { side: '#ffcf9a', front: '#b9677a', edge: '#ffe9c4', glow: '#ffe3a0' };
      for (const x of [620, 1960]) {
        // island, then its own soft reflection
        g.fillStyle = lin(g, 0, 760, 0, 850, '#6a3564', '#3a1f55');
        g.beginPath(); g.ellipse(x, 790, 360, 26, 0, 0, TAU); g.fill();
        islamicMuseum(g, x, 772, k);
        for (const [d, h, l] of [[-300, 96, 10], [-262, 120, -14], [-228, 84, 6], [232, 90, -8], [268, 124, 12], [310, 92, -10]]) palmTree(g, x + d, 786, h, { lean: l, seed: 40 + d, size: 0.62, trunk: '#4b2553', leaf: '#4b2553', light: '#c96a6d' });
      }
      haze(g, w, 560, 800, alphaHex('#ffab78', 0.22), alphaHex('#d86c74', 0.12));
      g.fillStyle = lin(g, 0, 800, 0, 850, 'rgba(70,39,95,0)', '#3a1f55'); g.fillRect(0, 800, w, 50);
    } },
    { f: 0.55, y0: 500, h: 460, paint(g, w) {
      const k = { wall: '#5c2f62', wallLit: '#a4566d', wallDark: '#321a44', rim: '#ffb98a', glow: '#ffd58a', red: '#c41230' };
      const y = 838;
      cmuqCampus(g, 1180, y, k);
      for (const x of [70, 2330]) { // Souq Waqif
        box(g, lin(g, x, 0, x + 300, 0, k.wallLit, k.wall), x, y - 92, 300, 92);
        box(g, k.rim, x, y - 93, 300, 3);
        windTower(g, x + 26, y, 58, 176, k); windTower(g, x + 206, y, 50, 148, k);
        for (let i = 0; i < 5; i++) { g.fillStyle = k.glow; g.beginPath(); g.arc(x + 40 + i * 56, y - 34, 13, Math.PI, 0); g.lineTo(x + 53 + i * 56, y); g.lineTo(x + 27 + i * 56, y); g.fill(); }
        for (let i = 0; i < 9; i++) box(g, k.wallDark, x + 14 + i * 32, y - 74, 7, 7);
      }
      for (const [x, h, l] of [[470, 210, 16], [540, 250, -18], [900, 230, 22], [1090, 262, -14], [1720, 240, 20], [1800, 196, -22], [2130, 252, 14], [2700, 222, -16], [3120, 244, 18]]) palmTree(g, x, y, h, { lean: l, seed: x, trunk: '#3a1d47', leaf: '#3a1d47', light: '#e07c6a' });
      for (let x = 420; x < w; x += 390) lampPost(g, x, y, 118, '#2c163c', '#ffcf7a');
      box(g, lin(g, 0, 822, 0, 960, '#4a2655', '#1d1033'), 0, 822, w, 140); // promenade wall
      box(g, '#ffb98a', 0, 821, w, 2.5);
      for (let x = 0; x < w; x += 44) box(g, 'rgba(20,10,40,.35)', x, 828, 3, 130);
    } },
  ],
  wash: ['rgba(255,190,130,0)', 'rgba(255,170,120,.10)'],
  rim: '#ffc48f', shadow: '#2a1545', spark: '#ffe2a0', vignette: '#1a0b33',
  pit: ['#d8648a', '#14081f'],
  ambient: { color: '#ffe0a8', n: 34, kind: 'mote' },
  vignetteStrength: 0.58, dust: '#ffe3b8', enamel: ['#ffe9b8', '#f39a4e'],
  ground(g, x0, x1, y, r, h) {
    g.save(); roundPath(g, x0, y, x1 - x0, h, 12); g.clip();
    box(g, lin(g, 0, y, 0, y + h - 40, '#eab180', '#b26a63', '#6d3a5c'), x0, y, x1 - x0, h);
    for (let j = 0; j < (h - 42) / 30; j++) for (let x = x0 - (j % 2) * 46 - 10; x < x1; x += 92) {
      const v = r(), bx = x + 2, by = y + 42 + j * 30;
      g.globalAlpha = 0.16; box(g, v > 0.5 ? '#ffdca8' : '#5b2a50', bx, by, 88, 27, 4); g.globalAlpha = 0.3; box(g, '#ffe6bd', bx + 2, by, 84, 2); box(g, '#4b2148', bx + 1, by + 26, 87, 3);
      g.globalAlpha = 0.35; if (v > 0.7) line(g, '#5b2a50', 1.6, bx + 20 + v * 20, by + 6, bx + 26 + v * 20, by + 14, bx + 22 + v * 20, by + 22);
    }
    g.globalAlpha = 1;
    box(g, '#2c7f88', x0, y + 14, x1 - x0, 24); box(g, 'rgba(0,30,50,.25)', x0, y + 34, x1 - x0, 4);
    for (let x = Math.floor(x0 / 32) * 32 + 16; x < x1 + 16; x += 32) { starTile(g, x, y + 26, 10.5, '#fff0cf', '#e09a4a'); poly(g, '#7fd0c8', x + 16, y + 19, x + 20, y + 26, x + 16, y + 33, x + 12, y + 26); }
    box(g, lin(g, 0, y, 0, y + 15, '#fff4d8', '#f3c890'), x0, y, x1 - x0, 14); box(g, 'rgba(120,60,70,.45)', x0, y + 13, x1 - x0, 2.5);
    for (const [a, b] of [[x0, x0 + 26], [x1, x1 - 26]]) { g.fillStyle = lin(g, a, 0, b, 0, 'rgba(60,20,60,.5)', 'rgba(60,20,60,0)'); g.fillRect(Math.min(a, b), y + 12, 26, h); }
    g.restore();
    for (let x = x0 + 30; x < x1 - 60; x += 150 + r() * 220) { g.fillStyle = '#ffe2ae'; g.beginPath(); g.moveTo(x, y + 2); g.quadraticCurveTo(x + 34, y - 9, x + 84, y + 2); g.fill(); for (let i = 0; i < 5; i++) line(g, i % 2 ? '#8f8a4e' : '#c0a85e', 2.2, x + 36, y - 2, x + 24 + i * 6, y - 15 - (i % 3) * 5); }
  },
  platform(g, x0, x1, y, r) {
    const w = x1 - x0;
    for (let x = x0 + 32; x < x1; x += 128) { line(g, '#5a2f4e', 2, x, y + 62, x, y + 76); glow(g, x, y + 88, 46, '#ffc45e', 0.7); poly(g, '#b5762f', x - 8, y + 80, x, y + 73, x + 8, y + 80); poly(g, '#ffe6a4', x - 8, y + 80, x + 8, y + 80, x + 6, y + 95, x - 6, y + 95); line(g, '#b5762f', 1.6, x, y + 80, x, y + 95); box(g, '#b5762f', x - 6, y + 94, 12, 4, 2); }
    g.save(); roundPath(g, x0, y, w, 64, 9); g.clip();
    box(g, lin(g, 0, y, 0, y + 64, '#f3c08c', '#a9606a'), x0, y, w, 64);
    for (let x = x0; x < x1; x += 64) { // lit mashrabiya screens
      box(g, '#7a3f58', x + 6, y + 18, 52, 38, 5); box(g, lin(g, 0, y + 20, 0, y + 54, '#ffe09a', '#f2a65a'), x + 9, y + 21, 46, 32, 3);
      g.strokeStyle = '#7a3f58'; g.lineWidth = 2.6; g.save(); g.beginPath(); g.rect(x + 9, y + 21, 46, 32); g.clip();
      for (let i = -3; i < 7; i++) { g.beginPath(); g.moveTo(x + 9 + i * 11.5, y + 21); g.lineTo(x + 41 + i * 11.5, y + 53); g.moveTo(x + 9 + i * 11.5, y + 53); g.lineTo(x + 41 + i * 11.5, y + 21); g.stroke(); } g.restore();
    }
    box(g, lin(g, 0, y, 0, y + 13, '#fff8e2', '#ffd9a0'), x0, y, w, 12); box(g, 'rgba(110,50,70,.5)', x0, y + 11, w, 2.5); box(g, 'rgba(60,20,60,.35)', x0, y + 59, w, 5);
    g.restore();
  },
  portrait(g) { // Scotty on this city's coins
    g.translate(-13, 9);
    g.fillStyle = keffiyehCloth(g); g.beginPath(); g.moveTo(-14, 34); g.quadraticCurveTo(-22, -6, -10, -24); g.lineTo(6, -20); g.lineTo(8, 30); g.closePath(); g.fill();
    paintScottyHead(g, { hideEars: true });
    g.beginPath(); g.moveTo(-14, 34); g.bezierCurveTo(-24, 4, -20, -34, 6, -34); g.bezierCurveTo(20, -34, 27, -27, 27, -20); g.lineTo(9, -19); g.quadraticCurveTo(3, -12, 4, 2); g.quadraticCurveTo(4, 20, 9, 34); g.closePath();
    g.fillStyle = keffiyehCloth(g); g.fill(); g.strokeStyle = 'rgba(110,10,30,.55)'; g.lineWidth = 1.2; g.stroke();
    g.strokeStyle = '#15121c'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(-14, -20); g.quadraticCurveTo(6, -31, 27, -23); g.stroke(); g.beginPath(); g.moveTo(-15, -15); g.quadraticCurveTo(6, -26, 27, -18.5); g.stroke();
  },
});
