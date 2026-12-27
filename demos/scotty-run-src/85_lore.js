// ============================================================
// LORE — the relics hidden in each city, and the scrapbook that collects them
// Every story here is true; the sources were checked against cmu.edu pages in December 2026.
// ============================================================
// RELICS[cityId] = three of { title, year, text, short, hint, sky, art(g), icon(g) } in the order the R tiles appear.
// art(g) draws inside a circle of radius 26 around the origin; icon(g) is the same picture, cached for play. The two round scenes also take
// a view: 'photo' fills a square instead, and 'bare' leaves out the background so the outline can stand as a silhouette.
const loreInk = (g, color, w, path) => { g.strokeStyle = color; g.lineWidth = w; g.beginPath(); path(g); g.stroke(); };
const loreFill = (g, fill, path) => { g.fillStyle = fill; g.beginPath(); path(g); g.closePath(); g.fill(); };
const loreTartan = (g, k, path) => { g.save(); g.beginPath(); path(g); g.clip(); g.scale(k, k); g.fillStyle = tartanFill(g); g.fillRect(-2000, -2000, 4000, 4000); g.restore(); };
const loreClip = (g, path, inside) => { g.save(); g.beginPath(); path(g); g.clip(); inside(); g.restore(); };
function loreWords(g, text, x, y, size, color, o = {}) { // like label(), but on any canvas
  g.font = (o.font === FD ? '' : '600 ') + size + 'px ' + (o.font || FB); g.textAlign = o.align || 'center'; g.lineJoin = 'round';
  if (o.outline) { g.strokeStyle = o.ink || INK; g.lineWidth = o.outline; g.strokeText(text, x, y, o.max); }
  g.fillStyle = color; g.fillText(text, x, y, o.max); g.textAlign = 'left';
}

const LORE_ART = {
  tile(g) { // a class tile
    g.save(); g.rotate(-0.1);
    box(g, '#5b3310', -21, -18.5, 43, 42, 5); box(g, lin(g, -20, -20, 20, 22, '#ffe3a8', '#d08f3f', '#9a5a1e', '#c9853a'), -21.5, -21.5, 43, 42, 5);
    g.strokeStyle = '#7c4513'; g.lineWidth = 1.6; roundPath(g, -17.5, -17.5, 35, 34, 3); g.stroke(); g.strokeStyle = 'rgba(255,240,200,.75)'; g.lineWidth = 0.9; roundPath(g, -16.4, -16.4, 35, 34, 3); g.stroke();
    starTile(g, 0.6, -4.2, 11.6, 'rgba(255,238,196,.8)', '#8a4e18'); starTile(g, 0, -5, 11.4, '#8a4e18', '#f1c274');
    loreInk(g, '#f1c274', 1.1, q => q.arc(0, -5, 7.2, 0, TAU));
    loreWords(g, '2029', 0.5, 14, 10.4, 'rgba(255,240,205,.9)', { font: FD }); loreWords(g, '2029', 0, 13.3, 10.4, '#6d3a0e', { font: FD });
    for (const [x, y] of [[-14, -14], [14, -14], [-14, 13], [14, 13]]) { disc(g, '#7c4513', x, y, 1.5); disc(g, '#ffe9b8', x - 0.4, y - 0.4, 0.7); }
    g.globalAlpha = 0.35; poly(g, '#fff', -18, -21, -4, -21, -21, 0, -21, -16); g.globalAlpha = 1;
    g.restore();
  },
  hala(g) { // the robot receptionist: blue bob, red lips, navy jacket, tartan scarf
    disc(g, '#23306b', 0, -6, 18.5, 18); loreFill(g, '#23306b', q => { q.moveTo(-18.5, -6); q.lineTo(-19, 11); q.quadraticCurveTo(-13, 14, -9, 10); q.lineTo(9, 10); q.quadraticCurveTo(13, 14, 19, 11); q.lineTo(18.5, -6); });
    loreFill(g, lin(g, 0, 12, 0, 26, '#33477f', '#1a254f'), q => { q.moveTo(-20, 26); q.quadraticCurveTo(-19, 14, -7, 13); q.lineTo(7, 13); q.quadraticCurveTo(19, 14, 20, 26); });
    box(g, '#e6b48f', -4.5, 6, 9, 9, 3);
    loreTartan(g, 0.42, q => { q.moveTo(1.6, 17); q.lineTo(9, 15); q.lineTo(9, 26); q.lineTo(1.6, 26); }); loreInk(g, 'rgba(60,0,12,.45)', 0.8, q => { q.moveTo(1.6, 19); q.lineTo(1.6, 26); q.moveTo(9, 16); q.lineTo(9, 26); }); { const wrap = q => { q.moveTo(-9, 10.6); q.quadraticCurveTo(0, 17, 9, 10.6); q.quadraticCurveTo(11, 14, 9.6, 17); q.quadraticCurveTo(0, 23.4, -9.6, 17); q.quadraticCurveTo(-11, 14, -9, 10.6); }; loreTartan(g, 0.42, wrap); loreInk(g, 'rgba(60,0,12,.5)', 0.8, q => { wrap(q); q.closePath(); }); }
    loreFill(g, lin(g, -11, -14, 11, 10, '#ffe2c8', '#f3c09b'), q => { q.moveTo(-12, -8); q.quadraticCurveTo(-12.5, 6, -4, 10); q.quadraticCurveTo(0, 11.6, 4, 10); q.quadraticCurveTo(12.5, 6, 12, -8); q.quadraticCurveTo(0, -16, -12, -8); });
    loreFill(g, lin(g, 0, -24, 0, 0, '#5aa8ff', '#2d63d6', '#2747a8'), q => { q.moveTo(-14.5, 10.5); q.quadraticCurveTo(-21, 9, -19.4, -6); q.bezierCurveTo(-18, -29, 18, -29, 19.4, -6); q.quadraticCurveTo(21, 9, 14.5, 10.5); q.quadraticCurveTo(12, 2, 12.4, -5.5); q.quadraticCurveTo(3, -7, -3, -13); q.quadraticCurveTo(-6, -8, -12.4, -5.5); q.quadraticCurveTo(-12, 2, -14.5, 10.5); });
    loreInk(g, 'rgba(210,235,255,.85)', 1.5, q => { q.moveTo(-14, -8); q.quadraticCurveTo(-11, -19, 0, -21); });
    for (const x of [-5.4, 5.4]) { disc(g, '#fff', x, -1.4, 3.1, 2.7); disc(g, '#1b4f8f', x + 0.4, -1.2, 1.8, 2.1); disc(g, '#0b1430', x + 0.4, -1.2, 0.95); disc(g, '#fff', x + 1, -2, 0.6); loreInk(g, '#1a2350', 1.3, q => q.arc(x, -0.8, 3.7, Math.PI * 1.12, Math.PI * 1.88)); }
    loreInk(g, '#2747a8', 1.2, q => { q.moveTo(-8.6, -6.2); q.lineTo(-3, -6.7); q.moveTo(3, -7.4); q.lineTo(8.6, -6.2); });
    loreFill(g, '#d8142f', q => { q.moveTo(-4, 5.6); q.quadraticCurveTo(-1.6, 3.9, 0, 4.9); q.quadraticCurveTo(1.6, 3.9, 4, 5.6); q.quadraticCurveTo(0, 9.2, -4, 5.6); }); loreInk(g, '#8d0a22', 0.7, q => { q.moveTo(-3.6, 5.7); q.quadraticCurveTo(0, 6.5, 3.6, 5.7); });
    line(g, '#5d6d9c', 1.4, 16, -14, 20, -22); disc(g, '#7ff0cf', 20.4, -22.6, 2); // she is a robot, after all
  },
  tarnival(g) { // a striped big top under a string of bunting
    loreFill(g, '#5a0f26', q => { q.moveTo(-21, -1); q.lineTo(21, -1); q.lineTo(18, 21); q.lineTo(-18, 21); });
    for (let i = 0; i < 7; i++) { const a = -21 + i * 6, b = a + 6; loreFill(g, i % 2 ? '#fff6e6' : '#b3173c', q => { q.moveTo(a, -1); q.lineTo(b, -1); q.lineTo(b * 0.86, 21); q.lineTo(a * 0.86, 21); }); }
    loreFill(g, lin(g, 0, 2, 0, 21, '#ffe08a', '#e08a2c'), q => { q.moveTo(-5.6, 21); q.quadraticCurveTo(-5.4, 8, 0, 3); q.quadraticCurveTo(5.4, 8, 5.6, 21); });
    loreFill(g, '#fff6e6', q => { q.moveTo(-6.4, 21); q.quadraticCurveTo(-3.4, 11, 0, 3); q.quadraticCurveTo(-9, 9, -10.5, 21); });
    for (let i = 0; i < 7; i++) { const a = -24 + i * 48 / 7, b = a + 48 / 7; loreFill(g, i % 2 ? '#fff6e6' : '#c41230', q => { q.moveTo(0, -19); q.quadraticCurveTo(a * 0.42, -9, a, -2); q.lineTo(b, -2); q.quadraticCurveTo(b * 0.42, -9, 0, -19); }); disc(g, i % 2 ? '#f0dcc0' : '#9d0d28', (a + b) / 2, -2, 48 / 14, 3.4); }
    loreClip(g, q => { q.moveTo(0, -19); q.quadraticCurveTo(-10, -9, -24, -2); q.lineTo(24, -2); q.quadraticCurveTo(10, -9, 0, -19); }, () => { g.fillStyle = lin(g, -20, 0, 24, 0, 'rgba(255,255,255,.35)', 'rgba(255,255,255,0)', 'rgba(70,0,30,.35)'); g.fillRect(-25, -20, 50, 24); });
    line(g, '#7a4a1e', 1.4, 0, -19, 0, -26); poly(g, '#ffd24d', 0.4, -26, 9.5, -23.4, 0.4, -20.6);
    for (let i = 0; i < 6; i++) disc(g, i % 2 ? '#fff3b0' : '#ffd24d', -17.5 + i * 7, 0.8, 1.1);
    disc(g, 'rgba(60,20,30,.25)', 0, 22, 21, 2.4);
  },
  grads(g) { // a mortarboard whose tassel turned into a paintbrush job
    g.save(); g.translate(0, 1);
    g.save(); g.translate(8.6, 3.4); g.rotate(-0.62); box(g, lin(g, -3, 0, 3, 0, '#e8b36a', '#a5652a'), -2, -26, 4, 24, 1.9); box(g, lin(g, -3.8, 0, 3.8, 0, '#f3f6ff', '#8d97b5'), -3.6, 3, 7.2, 5.4, 1.2); loreFill(g, lin(g, -4, 0, 4, 0, '#59c8ff', '#1481c0'), q => { q.moveTo(-3.8, 8); q.lineTo(3.8, 8); q.quadraticCurveTo(5, 14, 0.4, 21); q.quadraticCurveTo(-5, 15, -3.8, 8); }); loreInk(g, 'rgba(255,255,255,.7)', 0.9, q => { q.moveTo(-1.8, 9.6); q.quadraticCurveTo(-2.4, 13, -0.6, 16.6); }); g.restore();
    loreFill(g, lin(g, 0, -2, 0, 14, '#2d2a4a', '#14122a'), q => { q.moveTo(-12, -1); q.lineTo(-12, 8); q.quadraticCurveTo(0, 15, 12, 8); q.lineTo(12, -1); });
    poly(g, '#0f0d22', -24, -3.4, 0, -13.4, 24, -3.4, 0, 7.4); poly(g, lin(g, -20, -12, 20, 4, '#5a5590', '#2b2850'), -24, -5, 0, -15, 24, -5, 0, 5.4);
    disc(g, GOLD, 0, -5, 1.8, 1.2); loreInk(g, GOLD, 1.7, q => { q.moveTo(0, -5); q.quadraticCurveTo(-12, -4.5, -17.5, -1.6); q.lineTo(-17.5, 9); }); box(g, GOLD, -19.7, 8, 4.4, 8.6, 1.4); box(g, '#b97c12', -19.7, 9.4, 4.4, 1.3);
    for (const [x, y, r, c] of [[-10, -8, 2.5, '#27a35a'], [-5.4, -10.6, 1.4, '#27a35a'], [9, -7, 2.7, '#ffd24d'], [13.6, -4.4, 1.5, '#ffd24d'], [3, 0.4, 2, '#1f9fd8']]) disc(g, c, x, y, r, r * 0.6);
    loreFill(g, '#27a35a', q => { q.moveTo(-11.6, 0.2); q.lineTo(-8, 1.7); q.lineTo(-8.2, 6); q.arc(-9.6, 6, 1.4, 0, Math.PI); q.lineTo(-11.2, 2); });
    g.restore();
  },
  campus(g, view) { // a new building among the hills
    if (view === 'bare') { // its outline, with light through the windows
      box(g, '#000', -27, 14, 54, 3, 1.5); box(g, '#000', -17, -14, 34, 29); box(g, '#000', -20, -17.6, 40, 5, 1.5); for (const x of [-23, 23]) { disc(g, '#000', x, 7, 3.8, 5.4); box(g, '#000', x - 0.8, 10, 1.6, 5); }
      for (let i = 0; i < 7; i++) for (const y of [-9, 0.6]) g.clearRect(-14.3 + i * 4.35, y, 2.5, 6);
      return;
    }
    loreClip(g, q => view === 'photo' ? q.rect(-40, -40, 80, 80) : q.arc(0, 0, 25.5, 0, TAU), () => {
      g.fillStyle = lin(g, 0, -26, 0, 14, '#6fc7ee', '#fff1c4'); g.fillRect(-40, -40, 80, 80); disc(g, '#fff6cf', 13, -15, 8.5); disc(g, '#ffd24d', 13, -15, 6);
      for (const [c, x, y, rx, ry] of [['#8fc9a0', -15, 9, 20, 17], ['#7dbd8f', 17, 10, 19, 15], ['#4fa667', -20, 21, 24, 15], ['#3f9458', 20, 23, 24, 15]]) disc(g, c, x, y, rx, ry);
      for (const [x, y] of [[-19, 9], [-13, 8.4], [18, 11], [23, 12]]) { disc(g, '#23703f', x, y, 2.6, 3.4); }
      box(g, '#8f4a2c', -15.4, -6.6, 31, 21, 1); box(g, lin(g, -15, 0, 15, 0, '#fff7e8', '#e3cfae'), -15, -7, 30, 20, 1); box(g, '#7c3a22', -17, -9.6, 34, 3.4, 1); box(g, '#c2643b', -17, -9.6, 34, 1.4, 0.6);
      for (let i = 0; i < 9; i++) { box(g, '#2f6f92', -13.6 + i * 3.1, -4.6, 1.9, 6.4, 0.3); box(g, i % 3 ? '#2f6f92' : '#ffd98a', -13.6 + i * 3.1, 3.4, 1.9, 6.6, 0.3); }
      box(g, '#c2643b', -15, 2, 30, 1.1); box(g, '#c41230', -4.4, 4, 8.8, 9.6, 0.6); box(g, '#ffe7b0', -3, 5.6, 2.6, 8); box(g, '#ffe7b0', 0.4, 5.6, 2.6, 8);
      loreFill(g, '#2f8449', q => { q.moveTo(-40, 14); q.quadraticCurveTo(0, 9.6, 40, 14); q.lineTo(40, 40); q.lineTo(-40, 40); }); loreFill(g, '#f0dcae', q => { q.moveTo(-3.6, 12.6); q.lineTo(3.6, 12.6); q.quadraticCurveTo(5, 19, 16, 40); q.lineTo(-12, 40); q.quadraticCurveTo(-2, 19, -3.6, 12.6); });
    });
    if (!view) { g.strokeStyle = '#fff8e8'; g.lineWidth = 1.6; g.beginPath(); g.arc(0, 0, 25.2, 0, TAU); g.stroke(); }
  },
  peacock(g) {
    for (const [n, R, rx, a0] of [[11, 21, 5.4, 0], [10, 14.6, 4.6, 0.5]]) for (let i = 0; i < n; i++) {
      const a = Math.PI + (i + a0) / (n - 1) * Math.PI * 1.0 - (a0 ? 0 : 0), x = Math.cos(a) * R, y = 6 + Math.sin(a) * R * 1.18; if (a > TAU + 0.02) continue;
      loreInk(g, '#1f7a5c', 1.3, q => { q.moveTo(0, 10); q.lineTo(x, y); });
      g.save(); g.translate(x, y); g.rotate(a + Math.PI / 2); disc(g, i % 2 ? '#2fae72' : '#25956a', 0, 0, rx, rx * 1.2); disc(g, '#ffd24d', 0, -0.4, rx * 0.66, rx * 0.78); disc(g, '#19b3c4', 0, 0, rx * 0.48, rx * 0.56); disc(g, '#1d2f8f', 0, 0.6, rx * 0.26, rx * 0.32); g.restore();
    }
    loreFill(g, lin(g, -7, 0, 7, 0, '#38b6f2', '#1c5fd0', '#1b3fa0'), q => { q.moveTo(-3, -9); q.quadraticCurveTo(-3.6, 1, -7.4, 9); q.quadraticCurveTo(-9, 20, 0, 22); q.quadraticCurveTo(9, 20, 7.4, 9); q.quadraticCurveTo(3.6, 1, 3, -9); });
    disc(g, '#2a7fe0', 0, -9.6, 4.4, 4.2); for (const a of [-0.45, 0, 0.45]) { line(g, '#1c5fd0', 0.9, 0, -13, Math.sin(a) * 9, -13 - Math.cos(a) * 6); disc(g, '#7ff0e0', Math.sin(a) * 9, -13 - Math.cos(a) * 6, 1.3); }
    disc(g, '#fff', -1.9, -10.4, 1.4); disc(g, '#fff', 1.9, -10.4, 1.4); disc(g, '#10102a', -1.7, -10.3, 0.75); disc(g, '#10102a', 1.7, -10.3, 0.75); poly(g, '#ffb52e', -1.4, -8.4, 1.4, -8.4, 0, -5.4);
    for (let i = 0; i < 5; i++) loreInk(g, 'rgba(160,230,255,.75)', 0.9, q => q.arc(0, 4 + i * 3, 2.4 + i * 0.5, 0.25, Math.PI - 0.25));
    line(g, '#c98a2c', 1.2, -2.6, 21, -3, 25); line(g, '#c98a2c', 1.2, 2.6, 21, 3, 25);
  },
  boss(g) { // a big car full of sensors, and nobody at the wheel
    disc(g, 'rgba(20,20,50,.28)', 0, 15.4, 24, 2.6);
    for (let i = 0; i < 3; i++) loreInk(g, `rgba(47,190,235,${0.85 - i * 0.24})`, 1.5, q => { q.arc(-1, -16.6, 6.4 + i * 4.2, -0.72, 0.1); q.moveTo(-1 + Math.cos(Math.PI + 0.72) * (6.4 + i * 4.2), -16.6 + Math.sin(Math.PI + 0.72) * (6.4 + i * 4.2)); q.arc(-1, -16.6, 6.4 + i * 4.2, Math.PI + 0.72, Math.PI - 0.1, true); });
    box(g, '#6d7590', -15, -10.8, 24, 1.8, 0.8); for (const x of [-13, 6]) box(g, '#6d7590', x, -10.4, 1.4, 3); box(g, '#2b3350', -4, -15.4, 6, 5, 1); box(g, lin(g, -5, 0, 4, 0, '#dfe8ff', '#7f8db5'), -4.6, -20, 7.2, 5, 1.6); box(g, '#c41230', -4.6, -18.2, 7.2, 1.3); disc(g, '#3a4468', 8.4, -11.4, 1.8); disc(g, '#3a4468', -15, -11.4, 1.8);
    loreFill(g, lin(g, 0, -9, 0, 14, '#3f57a8', '#22336f', '#131d45'), q => { q.moveTo(-23.4, 11.6); q.lineTo(-23.8, -1); q.quadraticCurveTo(-22, -8.6, -18, -9); q.lineTo(5, -9); q.quadraticCurveTo(9, -8.6, 13, -1.2); q.lineTo(21.6, 1); q.quadraticCurveTo(24.6, 2.4, 24.4, 11.6); });
    loreFill(g, lin(g, 0, -8, 0, 0, '#d5f2ff', '#79bfe6'), q => { q.moveTo(-2.6, -7); q.lineTo(4.4, -7); q.quadraticCurveTo(7, -6.6, 10, -1); q.lineTo(-2.6, -1); }); box(g, lin(g, 0, -8, 0, 0, '#c3e8fb', '#6fb3dc'), -12, -7, 7.8, 6, 0.8); box(g, '#8cc5e4', -20.6, -7, 7, 6, 1.4);
    loreInk(g, '#22336f', 1.3, q => { q.arc(4.3, -1.6, 2.6, Math.PI, TAU); }); // the wheel turns by itself
    loreTartan(g, 0.36, q => q.rect(-23.6, 2.4, 47.6, 3.8));
    line(g, 'rgba(255,255,255,.4)', 0.8, -22, 0.6, 12, 0.6); line(g, '#101a40', 0.7, -3.4, -1, -3.4, 10); line(g, '#101a40', 0.7, -12.8, -1, -12.8, 10);
    disc(g, '#fff3b0', 22.6, 4, 1.7, 2.2); box(g, '#ff5a5a', -24, 3, 1.8, 4, 0.7); box(g, '#0e1532', -24.6, 10, 49.4, 2.8, 1.2);
    for (const x of [-14, 14.4]) { disc(g, '#0e1532', x, 11, 6.7); disc(g, '#1a1a24', x, 11.4, 5.9); disc(g, lin(g, x - 3, 8, x + 3, 15, '#f3f6ff', '#8d97b5'), x, 11.4, 3.4); for (let i = 0; i < 5; i++) line(g, '#4b5474', 0.8, x, 11.4, x + Math.cos(i * 1.257 - 0.4) * 3.2, 11.4 + Math.sin(i * 1.257 - 0.4) * 3.2); }
  },
  cola(g) { // a drinks machine with something to say
    disc(g, 'rgba(20,20,50,.25)', -2, 23.6, 16, 2);
    loreInk(g, '#2b3350', 2, q => { q.moveTo(12, 14); q.bezierCurveTo(20, 13, 15, 22, 21, 20.6); }); box(g, '#dfe8ff', 18.6, 17.6, 6.4, 5.4, 1); for (let i = 0; i < 3; i++) box(g, '#d9a53a', 20 + i * 1.6, 17.6, 0.8, 2.2);
    box(g, '#6d0a1c', -15.4, -22.4, 30, 46, 4); box(g, lin(g, -16, 0, 14, 0, '#ff6a78', '#d5122f', '#a30d26'), -16.4, -23.4, 30, 46, 4); box(g, 'rgba(255,255,255,.35)', -14.6, -20.6, 1.8, 40, 0.9);
    box(g, '#fff6e2', -11.6, -20.4, 21, 7, 1.6); loreWords(g, 'COLD', -1, -14.8, 6, '#c41230', { font: FD });
    box(g, '#3b0613', -11.6, -11.6, 14.6, 20.4, 1.4); box(g, lin(g, 0, -11, 0, 8, '#ffe9b8', '#ffcf7a'), -11, -11, 13.4, 19.2, 1);
    for (let r = 0; r < 2; r++) for (let i = 0; i < 3; i++) { const x = -8.8 + i * 4.5, y = -9.4 + r * 9.6; if (r === 1 && i === 2) continue; box(g, '#c98a14', x - 0.8, y - 0.8, 1.6, 1.4, 0.5); loreFill(g, '#5b2a14', q => { q.moveTo(x - 0.7, y + 0.4); q.lineTo(x + 0.7, y + 0.4); q.quadraticCurveTo(x + 0.7, y + 2.2, x + 1.6, y + 3.2); q.lineTo(x + 1.6, y + 7.6); q.lineTo(x - 1.6, y + 7.6); q.lineTo(x - 1.6, y + 3.2); q.quadraticCurveTo(x - 0.7, y + 2.2, x - 0.7, y + 0.4); }); box(g, '#fff6e2', x - 1.6, y + 4.1, 3.2, 1.7); }
    line(g, '#a5652a', 0.8, -11, -1.4, 2.4, -1.4); loreWords(g, '?', 0.2, 6.8, 6, '#a5652a', { font: FD });
    for (let i = 0; i < 6; i++) { box(g, '#6d0a1c', 5.2, -11 + i * 3.4, 4.6, 2.6, 0.7); disc(g, i === 5 ? '#ff9f43' : '#6fffb0', 8, -9.7 + i * 3.4, 0.95); }
    box(g, '#3b0613', -11.6, 12, 21, 6.6, 1.6); box(g, '#ff8a96', -10, 13.2, 17.8, 1.2, 0.6);
    for (let i = 0; i < 3; i++) loreInk(g, `rgba(31,140,200,${0.95 - i * 0.22})`, 1.6, q => q.arc(14.4, -17.6, 3 + i * 3.1, -1.25, 0.25));
  },
  hangar(g) { // an airship noses out of a hangar big enough for its own fog
    loreFill(g, lin(g, 0, -20, 0, 20, '#f2f6fb', '#a9b9cc', '#7d8ea6'), q => { q.moveTo(-25, 20); q.bezierCurveTo(-22, -6, -14, -21, 0, -21); q.bezierCurveTo(14, -21, 22, -6, 25, 20); });
    for (const m of [-1, 1]) for (let i = 1; i < 4; i++) loreInk(g, 'rgba(80,100,130,.45)', 0.8, q => { q.moveTo(m * i * 1.3, -20.4 + i * i * 0.12); q.bezierCurveTo(m * (4 + i * 3), -17, m * (9 + i * 3.4), -2, m * (13 + i * 3.2), 20); });
    loreFill(g, lin(g, 0, -14, 0, 20, '#223258', '#3c5380', '#5e7aa6'), q => { q.moveTo(-15, 20); q.bezierCurveTo(-13.6, -2, -8.6, -14, 0, -14); q.bezierCurveTo(8.6, -14, 13.6, -2, 15, 20); });
    loreClip(g, q => { q.moveTo(-15, 20); q.bezierCurveTo(-13.6, -2, -8.6, -14, 0, -14); q.bezierCurveTo(8.6, -14, 13.6, -2, 15, 20); }, () => { for (const [x, y, r] of [[-5, -9, 5], [0, -11, 5.4], [5.4, -9, 5], [-9, -4.6, 4.4], [9.4, -4.6, 4.4], [2.6, -6.4, 5], [-2.6, -6.2, 5], [-11, 0, 3.4], [11, 0, 3.4]]) disc(g, rad(g, x, y, r * 1.5, 'rgba(255,255,255,.95)', 'rgba(240,247,255,.75)', 'rgba(230,240,255,0)'), x, y, r * 1.5, r); });
    disc(g, 'rgba(20,30,60,.3)', 0, 20.6, 24, 2);
    disc(g, '#5d6d8c', 0, 6.4, 11.6, 10.6); disc(g, rad(g, -4, 1, 19, '#ffffff', '#cdd8e6', '#8797b0'), 0, 5.8, 11.2, 10.4); // nose-on airship
    for (const k of [0.36, 0.74]) { g.strokeStyle = 'rgba(80,100,130,.5)'; g.lineWidth = 0.7; g.beginPath(); g.ellipse(0, 5.8, 11.2 * k, 10.4, 0, 0, TAU); g.stroke(); } disc(g, '#c41230', 0, 5.8, 2.6); disc(g, '#fff6e2', 0, 5.8, 1.2);
    box(g, '#2b3350', -3.4, 15.4, 6.8, 3.6, 1.4); box(g, '#ffe08a', -2.4, 16.2, 4.8, 1.4, 0.5);
  },
  blueprint(g) { // so far, only a plan
    g.save(); g.rotate(-0.07);
    box(g, 'rgba(20,20,60,.28)', -22, -15, 46, 34, 2); box(g, lin(g, -22, -18, 22, 18, '#2f86e0', '#1a5bb8'), -23, -18, 46, 34, 1.6);
    for (let i = 1; i < 9; i++) line(g, 'rgba(255,255,255,.16)', 0.5, -23 + i * 5.1, -18, -23 + i * 5.1, 16); for (let i = 1; i < 7; i++) line(g, 'rgba(255,255,255,.16)', 0.5, -23, -18 + i * 4.9, 23, -18 + i * 4.9);
    g.setLineDash([2.2, 1.5]); g.strokeStyle = '#fff'; g.lineWidth = 1.2; g.strokeRect(-12, -5, 21, 14); g.strokeRect(-6, -11, 12, 6); g.setLineDash([]);
    for (let i = 0; i < 4; i++) { g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 0.8; g.strokeRect(-9.6 + i * 4.6, -2.4, 2.6, 3.4); } g.strokeRect(-3, 3.6, 3.4, 5.4);
    line(g, '#fff', 1.1, -20, 9, 20, 9);
    loreInk(g, '#fff', 1.3, q => { q.moveTo(15.6, 9); q.quadraticCurveTo(15, 0, 17, -6); }); for (const [x, y] of [[9.6, -7], [11, -12], [17.6, -14], [22, -10], [22.6, -4]]) loreInk(g, '#fff', 1.2, q => { q.moveTo(17, -6); q.quadraticCurveTo((17 + x) / 2, Math.min(-6, y) - 2.6, x, y + 2); });
    line(g, 'rgba(255,255,255,.8)', 0.7, -12, 12.4, 9, 12.4); for (const x of [-12, 9]) line(g, 'rgba(255,255,255,.8)', 0.7, x, 11.2, x, 13.6);
    g.restore();
    g.save(); g.translate(-14, 11); g.rotate(-0.5); // spray cans of Wynwood colour
    box(g, lin(g, -4, 0, 4, 0, '#ff9ac4', '#ff3f8f', '#c01f66'), -4.2, -4, 8.4, 14, 1.4); box(g, '#dfe4f2', -3.6, -6.4, 7.2, 2.8, 1); box(g, '#fff', -1.5, -9.2, 3, 3, 0.8); g.restore();
    g.fillStyle = '#ff3f8f'; for (const [x, y, r] of [[-22, -3, 2.6], [-24, -7, 1.7], [-19.6, -7.6, 1.5], [-23, -11, 1.1]]) disc(g, '#ff3f8f', x, y, r);
  },
  smiley(g) { // three characters on a green screen
    disc(g, 'rgba(20,20,50,.25)', 0, 22.6, 19, 2.2); box(g, '#8f8468', -9, 14, 18, 6, 1.4); box(g, '#b7ab8b', -14.6, 18.4, 29.2, 4, 1.6);
    box(g, '#8f8468', -23, -19.4, 46.6, 35, 6); box(g, lin(g, -20, -20, 20, 16, '#fff7e2', '#e6d9ba', '#c2b592'), -23.4, -20.6, 46.6, 35, 6);
    box(g, '#5d553f', -19, -16.6, 37.8, 25.6, 5); box(g, rad(g, 0, -4, 24, '#14573a', '#0a2f22', '#051a14'), -18, -15.8, 35.8, 24, 4.4);
    g.save(); g.shadowColor = '#5dffa0'; g.shadowBlur = 5 * Math.min(6, Math.abs(g.getTransform().a)); g.lineCap = 'round'; disc(g, '#8dffb8', -9.4, -8.4, 2.1); disc(g, '#8dffb8', -9.4, 0.8, 2.1); line(g, '#8dffb8', 2.9, -3.4, -3.8, 2.6, -3.8); loreInk(g, '#8dffb8', 2.9, q => q.arc(1.6, -3.8, 8.4, -0.82, 0.82)); g.restore();
    g.globalAlpha = 0.16; for (let y = -15; y < 8; y += 2) box(g, '#000', -18, y, 35.8, 0.8); g.globalAlpha = 0.18; poly(g, '#fff', -17, -15.6, -2, -15.6, -12, 8, -17, 8); g.globalAlpha = 1;
    disc(g, '#5dffa0', 17.6, 11.6, 1.1); for (let i = 0; i < 4; i++) box(g, '#a89c7c', -18 + i * 3, 10.8, 1.8, 1.8, 0.4);
  },
  drama(g) { // comedy and tragedy
    const mask = (x, y, rot, c, happy) => {
      g.save(); g.translate(x, y); g.rotate(rot);
      const face = q => { q.moveTo(-11.4, -11.4); q.quadraticCurveTo(0, -15.4, 11.4, -11.4); q.quadraticCurveTo(13.4, 6, 0, 14.6); q.quadraticCurveTo(-13.4, 6, -11.4, -11.4); };
      g.save(); g.translate(0.9, 1.6); loreFill(g, c[3], face); g.restore(); loreFill(g, lin(g, -10, -12, 10, 12, c[0], c[1], c[2]), face); loreInk(g, 'rgba(255,255,255,.65)', 1, q => { q.moveTo(-10, -9.6); q.quadraticCurveTo(-1, -13, 7, -11.8); });
      for (const m of [-1, 1]) { if (happy) loreFill(g, '#2a1030', q => { q.moveTo(m * 8.6, -3); q.quadraticCurveTo(m * 5.2, -8.8, m * 1.8, -3); q.quadraticCurveTo(m * 5.2, -5.2, m * 8.6, -3); }); else { loreFill(g, '#2a1030', q => { q.moveTo(m * 8.6, -2.6); q.quadraticCurveTo(m * 4.6, -7.6, m * 1.9, -5); q.quadraticCurveTo(m * 4, 0.2, m * 8.6, -2.6); }); } loreInk(g, c[3], 1.3, q => { if (happy) { q.moveTo(m * 9, -8); q.quadraticCurveTo(m * 5, -11, m * 1.8, -8.4); } else { q.moveTo(m * 9, -5.6); q.quadraticCurveTo(m * 5, -9.6, m * 2, -9.8); } }); }
      loreInk(g, c[3], 1.2, q => { q.moveTo(0, -4); q.quadraticCurveTo(-1.9, 0.6, 1.3, 1); });
      if (happy) loreFill(g, '#2a1030', q => { q.moveTo(-6.8, 3.2); q.quadraticCurveTo(0, 6.4, 6.8, 3.2); q.quadraticCurveTo(4.4, 11.4, 0, 11.6); q.quadraticCurveTo(-4.4, 11.4, -6.8, 3.2); });
      else { loreFill(g, '#2a1030', q => { q.moveTo(-5.4, 9.6); q.quadraticCurveTo(-4.4, 3.4, 0, 3.4); q.quadraticCurveTo(4.4, 3.4, 5.4, 9.6); q.quadraticCurveTo(0, 5.8, -5.4, 9.6); }); loreFill(g, '#aef0ff', q => { q.moveTo(-6, 0.6); q.quadraticCurveTo(-8.4, 5, -6, 5.6); q.quadraticCurveTo(-3.6, 5, -6, 0.6); }); }
      g.restore();
    };
    loreInk(g, '#c41230', 2.4, q => { q.moveTo(-20, -14); q.bezierCurveTo(-27, 0, -21, 10, -25, 22); }); loreInk(g, '#ffd24d', 2.4, q => { q.moveTo(21, -8); q.bezierCurveTo(27, 4, 20, 12, 25, 22); });
    mask(9.6, 4.4, 0.24, ['#c9d8ff', '#8fa7ec', '#5b74c4', '#33478c'], false); mask(-8.4, -4.6, -0.2, ['#fff3c0', '#ffcf4a', '#d58f1c', '#8f5a0c'], true);
  },
  fence(g) { // more paint than fence: the sawn ends show every coat
    const r = seeded(77), cols = ['#c41230', '#ffd24d', '#1f9fd8', '#27a35a', '#ff7fb2', '#ff8a2b', '#7a4fd0'];
    disc(g, 'rgba(20,20,50,.22)', 0, 21.6, 23, 2.2);
    for (const [x, a, b, c] of [[-15.6, '#ffe58a', '#f2b01e', '#b97c12'], [0, '#ff9ac4', '#e8488f', '#a3225c'], [15.6, '#8fe0a4', '#27a35a', '#166b38']]) {
      box(g, c, x - 3.6, -17, 8, 38.6, 3.4); box(g, lin(g, x - 4, 0, x + 4, 0, a, b, c), x - 4, -17.6, 7.6, 38.6, 3.4); disc(g, a, x - 0.2, -16.8, 3.4, 1.7);
      box(g, 'rgba(255,255,255,.4)', x - 2.6, -13, 1.2, 30, 0.6);
    }
    const rail = (y, a, b, c) => { box(g, 'rgba(40,10,40,.3)', -22, y + 1.6, 42, 8.4, 4.2); box(g, lin(g, 0, y, 0, y + 8.4, a, b, c), -23, y, 42, 8.4, 4.2); box(g, 'rgba(255,255,255,.55)', -20, y + 1.2, 35, 1.3, 0.6); };
    rail(-11.4, '#ff6a78', '#c41230', '#8d0a22'); rail(4.6, '#7fd0ff', '#1f84cf', '#134f94');
    for (let i = 0; i < 9; i++) { const lo = i % 2, x = -19 + i * 3.7 + r() * 1.4, y = lo ? 12 : -4, h = 1.6 + r() * 5, c = lo ? '#1c74bd' : '#b30f2b'; box(g, c, x - 1.1, y - 2, 2.2, h + 2, 1.1); disc(g, c, x, y + h, 1.4, 1.7); disc(g, 'rgba(255,255,255,.6)', x - 0.4, y + h - 0.2, 0.4); }
    for (const y of [-7.2, 8.8]) { cols.forEach((c, i) => disc(g, c, 18.6, y, 4.9 - i * 0.56, 5.5 - i * 0.62)); disc(g, '#d9a066', 18.6, y, 1.1, 1.3); }
    loreWords(g, 'HELLO', 3, -4.5, 6.6, '#fff6e2', { font: FD }); loreFill(g, '#fff6e2', q => { q.moveTo(8, 12); q.bezierCurveTo(1.6, 8, 5.6, 5.2, 8, 8.2); q.bezierCurveTo(10.4, 5.2, 14.4, 8, 8, 12); });
    g.save(); g.translate(-17.4, -14.6); g.rotate(-0.42); g.scale(0.92, 0.92); box(g, lin(g, -2, 0, 2, 0, '#eec07e', '#a5652a'), -1.6, -11, 3.2, 12, 1.5); box(g, lin(g, -3, 0, 3, 0, '#f3f6ff', '#8d97b5'), -3.6, 0.4, 7.2, 3.8, 0.8); loreFill(g, '#27a35a', q => { q.moveTo(-3.6, 4); q.lineTo(3.6, 4); q.lineTo(2.8, 10.6); q.lineTo(1, 9.4); q.lineTo(-0.8, 11.6); q.lineTo(-2.8, 10); }); g.restore();
  },
  buggy(g) { // a torpedo with a very determined driver
    disc(g, 'rgba(20,20,50,.25)', 1, 14.6, 23, 2.2); for (const [x, y, w] of [[-26, -8, 8], [-28, -2, 6], [-26, 4.6, 5]]) box(g, 'rgba(31,120,190,.55)', x, y, w, 1.6, 0.8);
    loreInk(g, '#2b3350', 1.8, q => { q.moveTo(-15, -3); q.lineTo(-20, -15); q.moveTo(-23, -15); q.lineTo(-16.6, -15); });
    for (const [x, r] of [[-12, 5.6], [15, 4.8]]) { disc(g, '#1a1a24', x, 9.4, r); disc(g, '#dfe4f2', x, 9.4, r * 0.62); disc(g, '#c41230', x, 9.4, r * 0.26); for (let i = 0; i < 6; i++) line(g, '#8d97b5', 0.6, x, 9.4, x + Math.cos(i * 1.047) * r * 0.6, 9.4 + Math.sin(i * 1.047) * r * 0.6); }
    const hull = q => { q.moveTo(-20, 3); q.quadraticCurveTo(-19, -7.6, -2, -9); q.bezierCurveTo(10, -9.6, 21, -3, 25.4, 4.2); q.quadraticCurveTo(22, 9.6, 8, 9.6); q.lineTo(-13, 9.4); q.quadraticCurveTo(-20, 9, -20, 3); };
    loreFill(g, '#6d0a1c', hull); g.save(); g.translate(0, -0.9); loreFill(g, lin(g, 0, -10, 0, 10, '#ff7a86', '#d5122f', '#8d0a22'), hull); g.restore();
    loreClip(g, hull, () => { loreTartan(g, 0.36, q => q.rect(-26, 2.6, 54, 4.4)); box(g, '#ffd24d', -26, 2.2, 54, 0.9); box(g, '#ffd24d', -26, 6.8, 54, 0.9); });
    loreFill(g, lin(g, 0, -9, 0, 1, '#d5f2ff', '#5aa9dd'), q => { q.moveTo(6, -7.8); q.quadraticCurveTo(15, -5.6, 19.4, 0); q.quadraticCurveTo(11, 0.6, 5.4, -1); });
    disc(g, '#ffd24d', 10.6, -3.2, 3.1); box(g, '#22336f', 10, -4.4, 4, 2.1, 0.9); // helmet and goggles
    loreInk(g, 'rgba(255,255,255,.75)', 1.2, q => { q.moveTo(-16, -3.6); q.quadraticCurveTo(-10, -7.4, 1, -7.8); }); disc(g, '#fff6e2', -7, -2.2, 4); loreWords(g, '1', -7, 0.5, 7.2, '#c41230', { font: FD });
  },
  penguin(g, view) { // first one in
    if (view !== 'bare') loreClip(g, q => view === 'photo' ? q.rect(-40, -40, 80, 80) : q.arc(0, 0, 25.5, 0, TAU), () => {
      g.fillStyle = lin(g, 0, -26, 0, 26, '#2a1f6b', '#4a2f9c'); g.fillRect(-40, -40, 80, 80);
      ['#ff7fd0', '#ff4f6d', '#ff9f43', '#ffe066', '#5be08a', '#43c6ff', '#9b7bff', '#ff7fd0', '#ff4f6d'].forEach((c, k) => { const i = k - 1, x = -27 + i * 7.9; poly(g, lin(g, 0, -20, 0, 14, alphaHex(c, 0.95), alphaHex(c, 0.35)), x, -14 - Math.sin(i * 0.52) * 4, x + 7, -14.6 - Math.sin(i * 0.52 + 0.4) * 4, x + 7, 12, x, 12); loreFill(g, 'rgba(30,18,80,.55)', q => { q.ellipse(x + 3.5, 2, 1.7, 4, 0, 0, TAU); }); disc(g, 'rgba(30,18,80,.55)', x + 3.5, -3.2, 1.6); });
      box(g, '#fff', -40, 11, 80, 2.2); g.fillStyle = lin(g, 0, 13, 0, 30, '#1f9fd8', '#0d3f86'); g.fillRect(-40, 13.2, 80, 28); for (const [x, y, w] of [[-20, 17, 8], [6, 19, 11], [-8, 22, 9]]) box(g, 'rgba(255,255,255,.55)', x, y, w, 1, 0.5);
    });
    g.save(); g.translate(0.6, -2.4); g.rotate(0.62); g.lineJoin = 'round'; // leaping, belly first
    const feet = q => { q.moveTo(-14, -2.6); q.lineTo(-22, -6.4); q.lineTo(-20.4, -2.6); q.lineTo(-22.6, -0.4); q.lineTo(-20, 1.6); q.lineTo(-20.8, 5); q.lineTo(-13, 3.4); };
    const body = q => { q.moveTo(-16.6, 0.6); q.quadraticCurveTo(-11, -8, 1, -8); q.quadraticCurveTo(5, -10.4, 10, -8.8); q.quadraticCurveTo(15.6, -7, 15.6, -1.4); q.quadraticCurveTo(14.6, 3.4, 9.4, 4.6); q.quadraticCurveTo(0, 9.4, -9, 6.6); q.quadraticCurveTo(-13.6, 5, -16.6, 0.6); };
    const wing = q => { q.moveTo(2.4, -4.6); q.quadraticCurveTo(-3, -13.6, -12, -14.4); q.quadraticCurveTo(-11.4, -7, -3.4, -1.4); q.quadraticCurveTo(1, 0, 2.4, -4.6); };
    const beak = q => { q.moveTo(14.4, -5.4); q.lineTo(22.6, -1.4); q.lineTo(14, 0.4); };
    g.strokeStyle = '#fff'; g.lineWidth = 3; for (const f of [feet, wing, beak, body]) { g.beginPath(); f(g); g.closePath(); g.stroke(); }
    loreFill(g, '#ff9f2e', feet); loreFill(g, '#ff9f2e', beak); loreFill(g, lin(g, 0, -10, 0, 8, '#4a5688', '#232a52', '#161b38'), body);
    loreFill(g, lin(g, 0, -4, 0, 8, '#ffffff', '#d5e2ff'), q => { q.moveTo(-13, 3.4); q.quadraticCurveTo(-4, -1.6, 4.4, -1); q.quadraticCurveTo(6, -6.4, 10.4, -6); q.quadraticCurveTo(14.2, -5, 13.8, -1.6); q.quadraticCurveTo(12.6, 2.4, 8.6, 3.4); q.quadraticCurveTo(-1, 8.2, -9, 5.6); });
    disc(g, '#10102a', 11, -3.6, 1.7, 1.9); disc(g, '#fff', 11.6, -4.3, 0.7); loreFill(g, lin(g, -12, -14, 2, 0, '#5a68a0', '#1b2146'), wing); disc(g, 'rgba(255,140,150,.75)', 8.4, -0.4, 1.5, 1);
    g.restore();
    if (view === 'bare') return;
    for (const [x, y, r] of [[15.6, 9.6, 1.4], [20, 7, 1], [11, 8.4, 1]]) disc(g, '#d5f2ff', x, y, r);
    if (!view) { g.strokeStyle = '#fff8e8'; g.lineWidth = 1.6; g.beginPath(); g.arc(0, 0, 25.2, 0, TAU); g.stroke(); }
  },
  mouse(g) { // the reason for the rule
    disc(g, 'rgba(20,20,50,.22)', 0, 15, 20, 2.4); loreInk(g, '#e58fa0', 2, q => { q.moveTo(-14, 10); q.bezierCurveTo(-26, 12, -25, -2, -18, -6); });
    loreFill(g, lin(g, 0, -8, 0, 15, '#d8d2dc', '#9d95aa'), q => { q.moveTo(-15.6, 13.6); q.bezierCurveTo(-20, -6, 0, -13, 9, -5); q.quadraticCurveTo(20, 1.6, 21.6, 7.4); q.quadraticCurveTo(18, 13.6, 8, 14); });
    for (const [x, y] of [[3.4, -7.6], [10, -7]]) { disc(g, '#8a8298', x, y, 5.6, 6.2); disc(g, '#f3b3bf', x + 0.6, y + 0.6, 3.6, 4.2); }
    disc(g, '#10102a', 13, 1.6, 1.9); disc(g, '#fff', 13.7, 0.9, 0.7); disc(g, '#f0708a', 21.6, 6.8, 1.9); for (const [x, y] of [[8.6, 6.4], [8, 9.4], [9.4, 12.2]]) line(g, '#6d6580', 0.7, 17.6, 8.4, x, y); loreInk(g, '#6d6580', 0.9, q => { q.moveTo(20.4, 9.4); q.quadraticCurveTo(17.6, 12.2, 14.6, 11); });
    for (const x of [-9, 5, 10]) disc(g, '#f3b3bf', x, 14, 3.2, 1.7); disc(g, 'rgba(255,255,255,.7)', 0, 9, 9, 3.4);
    g.save(); g.translate(-5, -9); g.rotate(-0.12); box(g, '#2b3350', -1, -13, 1.8, 18, 0.8); poly(g, '#fff6e2', 0.6, -13, 15, -9.6, 0.6, -5); disc(g, '#c41230', 5, -9.2, 1.6); g.restore();
  },
};

const RELICS = {
  doha: [
    { title: 'The class tile', year: 'Every class', art: LORE_ART.tile, sky: ['#ffe3b8', '#c98a6a'],
      short: 'Every class at CMU-Q leaves one of these in the path.', hint: 'Every class gives one back and leaves it behind.',
      text: 'Every new class at CMU-Q is handed a tile engraved with the year they will graduate. On graduation day they give it back, and it is set into the walkway outside. Every class leaves a step behind.' },
    { title: 'Hala at the desk', year: '2010', art: LORE_ART.hala, sky: ['#e8f6ff', '#8fc3e6'],
      short: 'A robot receptionist who hated boring questions.', hint: 'Blue hair, two languages, very little patience.',
      text: 'Hala was a robot receptionist at CMU-Q, with blue hair, red lips and a short temper. She spoke Arabic and English, gave directions, and chatted about her life in Doha. Boring questions did not amuse her.' },
    { title: 'Tarnival', year: 'Every year', art: LORE_ART.tarnival, sky: ['#3a2a78', '#e07a6a'],
      short: 'Tartan plus carnival. Say it fast.', hint: 'Take a carnival. Add tartan. Say it fast.',
      text: 'Students at CMU-Q borrowed the idea of Spring Carnival from Pittsburgh and made it their own. Take a Tartan carnival, say it fast, and you get Tarnival: an evening of games and prizes, once Doha\u2019s weather turns cool.' },
  ],
  kigali: [
    { title: 'The first 22', year: '2014', art: LORE_ART.grads, sky: ['#fff3c0', '#7cc7a0'],
      short: 'Rwanda\u2019s first CMU graduates also painted the Fence.', hint: 'Twenty-two people wore one before anybody else.',
      text: 'On July 24, 2014, 22 students in Kigali became Carnegie Mellon\u2019s first graduates in Rwanda. Four of them had finished their studies in Pittsburgh, and while they were there they did what Tartans do: they painted the Fence.' },
    { title: 'A home in the hills', year: '2019', art: LORE_ART.campus, sky: ['#d9f4ff', '#8fd0a4'],
      short: 'CMU-Africa\u2019s home in Kigali Innovation City.', hint: 'A new front door in the land of a thousand hills.',
      text: 'Rwanda is known as the land of a thousand hills. In November 2019 CMU-Africa opened a new home there, in Kigali Innovation City, with twice as many labs as before and room for up to 300 students.' },
    { title: 'Like a peacock', year: '2025', art: LORE_ART.peacock, sky: ['#fff0c9', '#f0a868'],
      short: 'Many bright colors, and none of them competing.', hint: 'It has a great many eyes, all of them on its tail.',
      text: 'Every spring CMU-Africa holds a multicultural festival. In 2025 it had a flag parade, a fashion show and food to share, and one student said it was like a peacock: so many bright colors, and not one of them competing.' },
  ],
  valley: [
    { title: 'The foggy hangar', year: '1933', art: LORE_ART.hangar, sky: ['#bfe3f7', '#f3e3c4'],
      short: 'Our neighbor is so big that fog forms indoors.', hint: 'The only room in this book with its own fog.',
      text: 'CMU Silicon Valley lives in Building 23 at Moffett Field. Its giant neighbor, Hangar One, was completed in 1933 for an airship longer than two football fields. It is so big that fog sometimes forms near the ceiling.' },
    { title: 'The cola machine', year: 'Early 1980s', art: LORE_ART.cola, sky: ['#dff3ff', '#a6b8e6'],
      short: 'It could tell your computer which drinks were cold.', hint: 'Someone was tired of walking there to find it empty.',
      text: 'The cola machine was four minutes from David Nichols\u2019s office, and sometimes empty. So he and other students wired it up. Soon any computer in the department could say what was in stock, and what was cold.' },
    { title: 'A car called Boss', year: '2007', art: LORE_ART.boss, sky: ['#ffe9c9', '#e7b27a'],
      short: 'It won a 55-mile race with nobody at the wheel.', hint: 'It obeys every traffic law. Nobody is driving.',
      text: 'In 2007 a car called Boss drove itself through 55 miles of mock city streets in California. It obeyed the traffic laws, had nobody at the wheel, and won by about 20 minutes. Its Carnegie Mellon team was Tartan Racing.' },
  ],
  miami: [
    { title: 'Next stop, Wynwood', year: 'Planned', art: LORE_ART.blueprint, sky: ['#fff0dc', '#ffb3c4'],
      short: 'A campus that is still only a plan. Scotty is early.', hint: 'So far, it only exists on blue paper.',
      text: 'On September 30, 2026, Carnegie Mellon announced plans for a campus in Miami. It would be in Wynwood, where artists covered old warehouses in murals and made the neighborhood famous. Nothing is built yet. Scotty is just early.' },
    { title: 'A sideways smile', year: '1982', art: LORE_ART.smiley, sky: ['#d9d2f2', '#8d86c9'],
      short: 'Scott Fahlman wanted people to get the joke. :-)', hint: 'Three little marks. Tilt your head.',
      text: 'On September 19, 1982, Scott Fahlman suggested a way to mark the jokes on a Carnegie Mellon message board, so nobody would misread them. He typed a colon, a dash and a parenthesis. \u201cRead it sideways,\u201d he wrote. :-)' },
    { title: 'Curtain up', year: '1914', art: LORE_ART.drama, sky: ['#8d1530', '#3a0a24'],
      short: 'The first place in the US to offer a drama degree.', hint: 'One of them laughs. One of them cries.',
      text: 'In 1914 Carnegie Tech became the first place in the United States to offer a degree in drama. The first class had nine women and nine men, and that April they opened with Shakespeare: Two Gentlemen of Verona.' },
  ],
  pittsburgh: [
    { title: 'The Fence', year: 'Since 1923', art: LORE_ART.fence, sky: ['#cfe6ff', '#9ac58c'],
      short: 'It once fell down from too much paint.', hint: 'By now it is mostly paint.',
      text: 'Students paint the Fence by hand between midnight and sunrise, then stand guard over their message. In 1993 the old wooden one collapsed under the weight of its paint. The new one is steel and concrete, and gaining weight.' },
    { title: 'Buggy', year: '1920', art: LORE_ART.buggy, sky: ['#dff0ff', '#a9c3a0'],
      short: 'Five pushers, one driver, no engine.', hint: 'Fast, narrow, and missing an engine.',
      text: 'The first buggies, in 1920, were crates and rain barrels on wheels. Today they look like torpedoes, with a driver lying flat inside. Five pushers, no engine, and close to 40 miles an hour on the way down.' },
    { title: 'The first penguin', year: '2009', art: LORE_ART.penguin, sky: ['#2b2466', '#7a4fb0'],
      short: 'Somebody has to be brave and jump in first.', hint: 'Somebody has to jump in first.',
      text: 'Randy Pausch gave a First Penguin Award to the students who took the biggest risk and flopped, because somebody has to jump in first. The bridge dedicated to him in 2009 has penguin cut-outs and more than 7,000 lights.' },
  ],
};
for (const id in RELICS) RELICS[id].forEach((r, i) => { r.icon = g => putSprite(g, sprite('lore-' + id + i, 64, 64, r.art), 0, 0); });
const LORE_SECRET = { title: 'No mammals allowed', year: 'The secret page', art: LORE_ART.mouse, sky: ['#e6f6d8', '#8cc06a'],
  text: 'MoBot is a Carnegie Mellon race for robots that steer themselves. One year some students entered a mouse, trained with tuna. It had never seen grass before, so it ran off to look. After that there was a new rule: no mammals.' };

// ============================================================
// WHAT HAS BEEN FOUND — kept for good, and still remembered this session if storage is blocked
// ============================================================
const LORE_TOTAL = Object.values(RELICS).reduce((n, list) => n + list.length, 0);
function loreLoad(key) { const old = store.get(key) || {}, out = {}; for (const id of ROUTE) out[id] = RELICS[id].map((_, i) => !!(old[id] && old[id][i])); return out; }
const loreFound = loreLoad('relics'), loreSeen = loreLoad('relicsSeen');
function loreCount() { return ROUTE.reduce((n, id) => n + loreFound[id].filter(Boolean).length, 0); }
function loreAll() { return loreCount() >= LORE_TOTAL; }

function foundRelic(cityId, index) {
  const info = (RELICS[cityId] || [])[index];
  if (!info) return;
  const fresh = !loreFound[cityId][index];
  if (fresh) { loreFound[cityId][index] = true; store.set('relics', loreFound); }
  const n = loreFound[cityId].filter(Boolean).length, place = CITIES[ROUTE.indexOf(cityId)].short;
  loreCards.push({ info, owned: !fresh, tip: fresh && loreCount() === 1, top: fresh ? `NEW RELIC  \u2022  ${n} of ${RELICS[cityId].length} in ${place}` : 'ALREADY IN YOUR SCRAPBOOK', title: info.title, short: info.short });
  if (fresh && loreAll()) loreCards.push({ info: LORE_SECRET, top: `ALL ${LORE_TOTAL} RELICS FOUND`, title: 'A page came unstuck!', short: 'Something new is waiting in the scrapbook.', gold: true });
}

// ============================================================
// THE FIND CARD — slides in beside the action, shrinks to a small chip once it has been read or something worth seeing
// comes along behind it, ducks out of Scotty's way, and never stops play
// ============================================================
const loreCards = [], LORE_CARD = { w: 690, h: 188, tip: 42, hold: 300, chip: 74 };
function loreBake(w, h, paint, scale = Math.min(2, renderScale)) { // a picture painted once
  const c = document.createElement('canvas'); c.width = Math.ceil(w * scale); c.height = Math.ceil(h * scale);
  const g = c.getContext('2d'); if (!g) throw new Error('out of canvas memory');
  g.scale(scale, scale); g.lineCap = g.lineJoin = 'round'; paint(g); return c;
}
function loreUpright() { return isTouchUI() && window.innerHeight > window.innerWidth; }
function loreLines(g, text, width) {
  const out = []; let row = '';
  for (const word of text.split(' ')) { const next = row ? row + ' ' + word : word; if (row && g.measureText(next).width > width) { out.push(row); row = word; } else row = next; }
  out.push(row); return out;
}
function loreMedal(g, info, k) { // the picture on the same icy disc as in the level
  g.save(); g.scale(k, k); disc(g, '#0f3b52', 0, 1.6, 32); disc(g, rad(g, -8, -10, 40, '#ffffff', '#c9f6ff', '#5fc6e0'), 0, 0, 30); g.lineCap = g.lineJoin = 'round'; info.art(g); g.restore();
}
function loreCardSize(c) { return c.chip ? { w: c.chipW, h: LORE_CARD.chip } : { w: LORE_CARD.w, h: LORE_CARD.h + (c.tip ? LORE_CARD.tip : 0) }; }
function loreCardBack(g, c, w, h, r, trim) {
  box(g, 'rgba(20,8,40,.35)', 5, trim * 0.8, w - 10, h, r); box(g, c.gold ? lin(g, 0, 0, 0, h, '#fff3c0', '#ffd978') : lin(g, 0, 0, 0, h, '#fffaf0', '#f8e9c9'), 0, 0, w, h, r);
  loreClip(g, q => roundPath(q, 0, 0, w, h, r), () => { g.fillStyle = tartanFill(g); g.fillRect(0, h - trim, w, trim); g.fillStyle = 'rgba(90,0,20,.25)'; g.fillRect(0, h - trim, w, 2.5); });
}
function paintLoreCard(g, c) {
  const { w, h } = loreCardSize(c);
  loreCardBack(g, c, w, h, 24, 15);
  g.save(); g.translate(96, 88); loreMedal(g, c.info, 2.35); g.restore();
  loreWords(g, c.top, 188, 38, 21, c.gold ? '#a50f28' : '#1f7f8f', { align: 'left', max: w - 208 });
  loreWords(g, c.title, 187, 82, 43, RED, { font: FD, align: 'left', max: w - 208 });
  g.font = '600 28px ' + FB; loreLines(g, c.short, w - 210).slice(0, 2).forEach((t, i) => loreWords(g, t, 188, 119 + i * 33, 28, INK, { align: 'left', max: w - 206 }));
  if (c.tip) { box(g, 'rgba(196,18,48,.1)', 18, 174, w - 36, 36, 12); lorePaw(g, 44, 189, 1.15, RED); loreWords(g, 'The full story is in your scrapbook', 64, 200, 25, '#a50f28', { align: 'left', max: w - 90 }); }
}
function loreChipText(c) { return c.gold ? 'Look in your scrapbook' : c.owned ? 'Already in your scrapbook' : 'Saved in your scrapbook'; }
function paintLoreChip(g, c) {
  loreCardBack(g, c, c.chipW, LORE_CARD.chip, 20, 7);
  g.save(); g.translate(40, 33); loreMedal(g, c.info, 0.86); g.restore();
  loreWords(g, c.title, 80, 32, 28, RED, { font: FD, align: 'left' }); loreWords(g, loreChipText(c), 80, 57, 22, '#5b4a75', { align: 'left' });
}
// On a phone held upright the picture is tiny, so the card goes under it, in full-size type
let loreNote = null;
document.head.insertAdjacentHTML('beforeend', `<style>
.lore-note { display: none; }
@media (orientation: portrait) {
  .touch.ingame .lore-note { display: flex; gap: 12px; align-items: center; position: fixed; left: 12px; right: 12px; top: calc(64px + 60vw + 12px); max-width: 520px; margin: 0 auto; padding: 12px 14px 12px 10px;
    background: linear-gradient(#fff8e8, #f8e9c9); color: #1a1030; border-radius: 18px; box-shadow: 0 6px 0 rgba(196,18,48,.9); font: 600 16px/1.3 Fredoka, sans-serif; pointer-events: none; opacity: 0; transform: translateX(40px); transition: opacity .3s, transform .3s; }
  .touch.ingame .lore-note.on { opacity: 1; transform: none; }
  .lore-note canvas { width: 76px; height: 76px; flex: none; margin: 0 !important; aspect-ratio: 1; } .lore-note small { display: block; font-size: 12.5px; color: #1f7f8f; } .lore-note b { display: block; font: 23px "Lilita One", sans-serif; color: #c41230; }
  .menu .lore-page { background: linear-gradient(#c41230 6px, #fff8e8 6px); color: #1a1030; border-radius: 18px; padding: 16px 16px 13px; font: 600 17px/1.34 Fredoka, sans-serif; } .menu .lore-page b { font: 25px "Lilita One", sans-serif; color: #c41230; } .menu .lore-page i { float: right; font-style: normal; font-size: 15px; color: #6d5c86; padding-top: 7px; } .menu .lore-page span { display: block; margin-top: 3px; }
  .menu .lore-row { display: flex; gap: 12px; } .menu .lore-row button { flex: 1; }
  .menu .lore-cities { gap: 8px; } .menu .lore-cities button { min-height: 50px; padding: 0; border-radius: 14px; font: 19px "Lilita One", sans-serif; }
}
@media (orientation: portrait) and (max-height: 779px) { .menu .lore-cities { display: none; } }
@media (orientation: portrait) and (max-height: 700px) { .menu .lore-page { font-size: 15px; padding: 12px 14px 9px; } .menu .lore-page b { font-size: 21px; } .touch.ingame .lore-note { font-size: 14.5px; } .lore-note canvas { width: 60px; height: 60px; } }
@media (prefers-reduced-motion: reduce) { .touch.ingame .lore-note { transition: none; transform: none; } }
</style>`);
function showLoreNote(c) {
  if (!c) { if (loreNote) loreNote.classList.remove('on'); return; }
  if (!loreNote) { loreNote = document.createElement('div'); loreNote.className = 'lore-note'; loreNote.setAttribute('role', 'status'); document.body.appendChild(loreNote); }
  loreNote.innerHTML = `<div><small>${c.top}</small><b>${c.title}</b>${window.innerHeight >= 780 && c.info.text && !c.gold && !c.owned ? c.info.text : c.short}${c.tip ? '<small>Saved for good in your scrapbook</small>' : ''}</div>`;
  loreNote.prepend(loreBake(152, 152, g => { g.translate(76, 74); loreMedal(g, c.info, 2.3); }, 1.5));
  loreNote.classList.add('on');
}
function loreCardSpot(c, side = c.side) { const s = loreCardSize(c); return { x: side > 0 ? W - s.w - 22 : 22, y: gameState === 'bossFight' ? 178 : 92, ...s }; }
function loreBlocked(c, side) { // is Scotty behind the card, or about to be?
  const s = loreCardSpot(c, side), pad = 34, x = player.x - camera.x, y = player.y;
  return [0, 14].some(t => rectsOverlap({ x: x + player.vx * t * 0.4 - pad, y: y + player.vy * t - pad, w: player.w + pad * 2, h: player.h + pad * 2 }, s));
}
function loreHides(c, side) { // is there anything behind it that a player would want to see?
  const s = loreCardSpot(c, side); s.x += camera.x;
  return [relics, healthPickups, collectibles].some(list => list.some(o => !o.collected && rectsOverlap(o, s))) || enemies.some(e => e.alive && rectsOverlap(e, s)) || movers.some(m => rectsOverlap({ x: m.x, y: m.y, w: m.wpx, h: m.h }, s));
}
function updateLore() {
  const c = loreCards[0];
  if (!c) return;
  if (!isGameplay()) { loreCards.length = 0; showLoreNote(null); return; } // the scrapbook has it safe
  if (bossIntroTimer > 0) return;
  if (c.age === undefined) {
    ctx.save(); ctx.font = '28px ' + FD; const a = ctx.measureText(c.title).width; ctx.font = '600 22px ' + FB; c.chipW = Math.ceil(Math.max(a, ctx.measureText(loreChipText(c)).width)) + 104; ctx.restore();
    Object.assign(c, { age: 0, duck: 0, wait: 0, read: 0, chip: c.owned, m: c.owned ? 1 : 0 });
    const right = !loreBlocked(c, 1), left = !loreBlocked(c, -1); c.side = right && left ? (loreHides(c, 1) && !loreHides(c, -1) ? -1 : 1) : right ? 1 : -1;
    c.upright = loreUpright(); if (c.upright) showLoreNote(c);
  }
  const blocked = !c.upright && loreBlocked(c, c.side);
  c.duck = Math.max(0, Math.min(1, c.duck + (blocked ? 0.14 : -0.07)));
  if (c.duck > 0 && c.age > 16 && c.wait < 240) { c.wait++; if (c.duck === 1 && c.wait % 30 === 0 && !loreBlocked(c, -c.side)) c.side = -c.side; } // hold the clock while it hides
  else { c.age++; if (!c.duck) c.read++; }
  // Whoever stands still may read on; whoever runs gets the view back
  if (!c.chip && !c.upright && (c.read > 75 && loreHides(c) || c.read > 140 && Math.abs(player.vx) > 1)) c.chip = true;
  if (c.chip) c.m = Math.min(1, c.m + 0.075);
  if (c.age > loreCardEnd(c) + 36) { loreCards.shift(); if (c.upright) showLoreNote(null); }
}
function loreCardEnd(c) { return c.owned ? 90 : LORE_CARD.hold + (c.upright ? 150 : 0); }
function drawLore() {
  const c = loreCards[0];
  if (!c || c.age === undefined || c.upright || !isGameplay() || bossIntroTimer > 0) return;
  const chip = c.chip, big = { chip: false, tip: c.tip }, bs = loreCardSize(big);
  if (c.scale !== renderScale) { c.scale = renderScale; c.art = c.owned ? null : loreBake(bs.w, bs.h + 16, g => paintLoreCard(g, { ...c, chip: false })); c.small = loreBake(c.chipW, LORE_CARD.chip + 8, g => paintLoreChip(g, c)); }
  const into = Math.min(1, c.age / 20), out = Math.max(0, Math.min(1, (c.age - loreCardEnd(c) - 18) / 18)), e = 1 - Math.pow(1 - into, 3), s = loreCardSpot(c), hide = c.duck * c.duck * (3 - 2 * c.duck), m = c.m * c.m * (3 - 2 * c.m);
  ctx.save();
  if (reducedMotion) ctx.globalAlpha = Math.min(into, 1 - out) * (1 - hide);
  else { ctx.globalAlpha = 1 - hide; ctx.translate(((1 - e) + out * out) * (s.w + 60) * c.side, -hide * 130); }
  const show = ctx.globalAlpha, put = (art, w, h, k, a) => { if (a <= 0) return; if (reducedMotion) k = 1; ctx.globalAlpha = show * Math.min(1, a); ctx.drawImage(art, c.side > 0 ? W - 22 - w * k : 22, s.y, w * k, h * k); }; // both stay pinned to the outer corner while one turns into the other
  if (c.art) put(c.art, bs.w, bs.h + 16, 1 - m * 0.55, 1.4 - m * 2.2);
  if (chip) put(c.small, c.chipW, LORE_CARD.chip + 8, 1.9 - m * 0.9, m * 1.8 - 0.6);
  if (!reducedMotion && !chip) for (let i = 0; i < 4; i++) { // glints round the medal
    const k = Math.sin(((c.age * 0.016 + i * 0.27) % 1) * Math.PI) * 13, a = i * 1.7 + 0.5, x = s.x + 96 + Math.cos(a) * 72, y = s.y + 88 + Math.sin(a) * 68;
    ctx.fillStyle = '#fff'; ctx.beginPath(); for (let j = 0; j < 8; j++) { const d = j % 2 ? k * 0.2 : k; ctx.lineTo(x + Math.cos(j * Math.PI / 4) * d, y + Math.sin(j * Math.PI / 4) * d); } ctx.fill();
  }
  ctx.restore();
}

// ============================================================
// THE SCRAPBOOK — page 0 is the cover, 1 to 5 the cities, 6 the page that is stuck shut
// Every half page is painted once into its own canvas; turning a page bends that picture strip by strip.
// ============================================================
const LORE_LAST = ROUTE.length + 1;
const LORE_HALF = { w: 712, h: 868, top: 36, px: 22, py: 22, pw: 690, ph: 824 }; // a cover board with a page inside it
const LORE_PHOTOS = [{ half: 0, x: 158, y: 478, rot: -0.05 }, { half: 1, x: 530, y: 204, rot: 0.045 }, { half: 1, x: 160, y: 578, rot: -0.035 }];
// view: where the postcard photographer stood: camera.x, then the left, top and width of the picture on that screen
const LORE_LOOK = {
  doha: { ink: '#8a1538', view: [600, 110, 272, 1400] }, kigali: { ink: '#1f7a48', view: [7000, 160, 236, 1400] }, valley: { ink: '#1b6fae', view: [300, 130, 372, 1400] },
  miami: { ink: '#d02c78', view: [600, 110, 250, 1400] }, pittsburgh: { ink: '#3b3f8f', view: [2300, 60, 262, 1400] },
};
const LORE_PEN = '#33294f';
const loreBook = { page: 0, sel: -1, t: 0, turn: null, lifts: [], halves: new Map(), cards: {}, fresh: {}, from: { state: 'title', paused: false }, scale: 0, desk: null, party: 0, shot: 0 };

function openScrapbook(page = 0) {
  if (gameState === 'scrapbook') return;
  for (const id of ROUTE) loreBook.fresh[id] = loreFound[id].map((f, i) => f && !loreSeen[id][i]); // these wear a sticker until the book is closed
  loreBook.from = { state: gameState, paused };
  paused = false; gameState = 'scrapbook'; pressed = {};
  Object.assign(loreBook, { page: Math.max(0, Math.min(LORE_LAST, page)), sel: -1, t: 0, shot: 0, turn: null, next: -1, lifts: [], party: 0 });
  if (loreUpright()) loreBook.sel = 0;
  menuVersion++; playSound('page');
}
function closeScrapbook() {
  gameState = loreBook.from.state; paused = loreBook.from.paused; pressed = {};
  if (gameState !== 'title') { shownState = gameState; irisStart = -99; } // no opening circle: a paused clock would leave it half shut
  for (const c of loreBook.halves.values()) freeCanvas(c);
  loreBook.halves.clear(); for (const l of loreBook.lifts) freeCanvas(l.art); loreBook.lifts = []; if (loreBook.desk) freeCanvas(loreBook.desk); loreBook.desk = null;
  menuVersion++; playSound('page');
}
// Escape is taken by the pause key, which does nothing here, so listen for it separately
window.addEventListener('keydown', e => { if (e.code === 'Escape' && gameState === 'scrapbook' && !e.repeat) pressed.loreClose = true; });

function loreTurn(page, sel = -1) {
  if (page < 0 || page > LORE_LAST || page === loreBook.page) return;
  if (loreBook.turn) loreBook.turn = null; // already turning: that page lands at once
  loreDrop(); loreBook.sel = -1;
  loreBook.turn = { from: loreBook.page, to: page, k: 0 }; loreBook.page = page; loreBook.next = sel; loreBook.party = 0;
  menuVersion++; playSound('page');
}
function loreDrop() { for (const l of loreBook.lifts) l.out = true; }
function lorePick(i) {
  loreDrop(); loreBook.sel = i; menuVersion++;
  if (i >= 0 && loreBook.page > 0 && loreBook.page < LORE_LAST && !loreUpright()) { loreBook.lifts.push({ page: loreBook.page, i, k: 0, out: false, art: null }); playSound('coin'); }
}
function loreStep(dir) { // turns pages, or goes from photo to photo while one is being looked at
  const one = loreBook.sel >= 0 && loreBook.page > 0 && loreBook.page < LORE_LAST;
  if (one && loreBook.sel + dir >= 0 && loreBook.sel + dir < 3) { lorePick(loreBook.sel + dir); return; }
  loreTurn(loreBook.page + dir, one || loreUpright() ? (dir > 0 ? 0 : 2) : -1);
}
STATES.scrapbook = {
  music: 'scrapbook',
  update() {
    const b = loreBook, up = loreUpright(); b.t++;
    if (b.up !== up) { b.up = up; loreDrop(); b.sel = up ? Math.max(0, b.sel) : -1; if (b.turn) b.next = b.sel; menuVersion++; } // the phone was turned: upright, one story is always open underneath
    if (pressed.loreClose || pressed.Space || pressed.Enter || pressed.KeyL) { if (b.sel >= 0 && !loreUpright()) lorePick(-1); else closeScrapbook(); return; }
    const city = ROUTE.findIndex((_, i) => pressed['loreCity' + (i + 1)]);
    if (city >= 0) { if (city + 1 === b.page) lorePick(0); else loreTurn(city + 1, 0); }
    else if (pressed.lorePage !== undefined) loreTurn(pressed.lorePage, loreUpright() ? 0 : -1);
    else if (pressed.lorePhoto !== undefined) lorePick(pressed.lorePhoto);
    else if (pressed.ArrowRight || pressed.KeyD || pressed.loreNext) loreStep(1);
    else if (pressed.ArrowLeft || pressed.KeyA || pressed.lorePrev) loreStep(-1);
    else if ((pressed.ArrowDown || pressed.KeyS) && !b.turn) { if (!b.page) loreStep(1); else if (b.page < LORE_LAST) lorePick(b.sel >= 2 ? -1 : b.sel + 1); }
    else if ((pressed.ArrowUp || pressed.KeyW) && b.sel >= 0) lorePick(b.sel - 1);
    if (b.turn && (b.turn.k += reducedMotion ? 0.12 : b.turn.from && b.turn.to ? 1 / 36 : 1 / 46) >= 1) { b.turn = null; }
    if (!b.turn) {
      if (b.next >= 0 && b.page > 0 && b.page < LORE_LAST) { const i = b.next; b.next = -1; lorePick(i); }
      b.next = -1;
      if (b.page > 0 && b.page < LORE_LAST) { const id = ROUTE[b.page - 1]; if (loreFound[id].some((f, i) => f && !loreSeen[id][i])) { loreSeen[id] = loreFound[id].slice(); store.set('relicsSeen', loreSeen); } }
      if (b.page === LORE_LAST && loreAll() && ++b.party === 1) playSound('bossDefeat');
    }
    for (const l of b.lifts) l.k = Math.max(0, Math.min(1, l.k + (l.out ? -1 : 1) * (reducedMotion ? 0.2 : l.out ? 0.1 : 0.06)));
    b.lifts = b.lifts.filter(l => { if (l.out && l.k <= 0) { if (l.art) freeCanvas(l.art); return false; } return true; });
  },
  draw() { drawScrapbook(); },
  tap(x, y) {
    const b = loreBook, off = b.page ? 0 : -LORE_HALF.w / 2, edge = W / 2 + LORE_HALF.w + off;
    if (Math.hypot(x - 1548, y - 54) < 74) { if (b.sel >= 0 && !loreUpright()) { pressed.lorePhoto = -1; return; } pressed.Space = true; return; }
    if (b.lifts.some(l => !l.out)) { if (x < 200) pressed.lorePrev = true; else if (x > W - 200) pressed.loreNext = true; else pressed.lorePhoto = -1; return; }
    if (x > edge - 6 && x < edge + 90 && y > 116 && y < 116 + LORE_LAST * 112) { pressed.lorePage = 1 + Math.floor((y - 116) / 112); return; }
    if (!b.page) { if (x > W / 2 + off - 60) pressed.loreNext = true; return; }
    if (b.page < LORE_LAST && !b.turn) for (let i = 0; i < 3; i++) { const s = lorePhotoSpot(i); if (Math.abs(x - s.x) < 128 && Math.abs(y - s.y) < 152) { pressed.lorePhoto = i; return; } }
    if (x > W / 2) { if (b.page < LORE_LAST) pressed.loreNext = true; } else pressed.lorePrev = true;
  },
  menu() {
    const b = loreBook, found = loreCount(), id = ROUTE[b.page - 1], close = '<button data-tap="Space">Close the scrapbook</button>';
    const sheet = (title, year, text) => `<div class="lore-page"><i>${year}</i><b>${title}</b><span>${text}</span></div>`;
    if (!b.page) return sheet('Scotty\u2019s scrapbook', '', found ? `${found} of ${LORE_TOTAL} relics found so far. Three are hidden in every city.` : 'Three relics are hidden in every city. Find them, and their true stories appear in here.') + '<button class="go" data-tap="loreNext">Open the book</button>' + close;
    const arrows = `<div class="lore-row"><button data-tap="lorePrev" aria-label="Back">\u25C0\uFE0E</button><button data-tap="loreNext" aria-label="Next"${b.page === LORE_LAST ? ' style="opacity:.35"' : ''}>\u25B6\uFE0E</button></div><div class="lore-row lore-cities">${CITIES.map((c, i) => `<button data-tap="loreCity${i + 1}" aria-label="${c.short}"${i + 1 === b.page ? ' class="on"' : ''}>${c.airport}</button>`).join('')}</div>`;
    if (b.page === LORE_LAST) return (loreAll() ? sheet(LORE_SECRET.title, 'MoBot', LORE_SECRET.text) : sheet('Stuck shut', `${found} of ${LORE_TOTAL}`, `This page opens when all ${LORE_TOTAL} relics are found.`)) + arrows + close;
    const i = Math.max(0, b.sel), r = RELICS[id][i], has = loreFound[id][i];
    return (has ? sheet(r.title, r.year, r.text) : sheet('Still missing', CITIES[b.page - 1].short, r.hint + ' ' + loreWhere(id, i).words)) + arrows + close;
  },
};

// --- Painting the pages ------------------------------------------------
function loreWhere(id, index) { // a nudge towards a missing relic, read from the level itself
  const rows = CITIES[ROUTE.indexOf(id)].rows; let n = 0;
  for (let c = 0; c < rows[0].length; c++) for (let r = 0; r < rows.length; r++) if (rows[r][c] === 'R' && n++ === index) {
    const at = c / rows[r].length;
    return { at, up: r, words: (at < 0.22 ? 'Look near the start' : at < 0.42 ? 'Look before halfway' : at < 0.58 ? 'Look about halfway' : at < 0.78 ? 'Look past halfway' : 'Look near the end') + (r < 4 ? ', very high up.' : r < 8 ? ', high up.' : r < 11 ? ', one jump up.' : r < 13 ? ', close to the ground.' : ', down in a gap.') };
  }
  return { at: 0.5, up: 7, words: '' };
}
function loreWrite(g, text, x, y, width, size, lead, color, seed = 1) { // a slightly unsteady hand
  const r = seeded(seed * 7 + 3); g.font = '600 ' + size + 'px ' + FB; const lines = loreLines(g, text, width);
  lines.forEach((row, i) => { g.save(); g.translate(x + r() * 2.4, y + i * lead + r() * 1.6); g.rotate((r() - 0.55) * 0.007); loreWords(g, row, 0, 0, size, color, { align: 'left' }); g.restore(); });
  return y + lines.length * lead;
}
function loreTape(g, x, y, w, h, rot, color) {
  g.save(); g.translate(x, y); g.rotate(rot); g.globalAlpha = 0.72; g.fillStyle = color; g.beginPath(); g.moveTo(-w / 2, -h / 2); g.lineTo(w / 2, -h / 2); for (let i = 0; i <= 6; i++) g.lineTo(w / 2 + (i % 2 ? 4 : 0), -h / 2 + i * h / 6); g.lineTo(-w / 2, h / 2); for (let i = 6; i >= 0; i--) g.lineTo(-w / 2 - (i % 2 ? 4 : 0), -h / 2 + i * h / 6); g.fill();
  g.globalAlpha = 0.35; box(g, '#fff', -w / 2, -h / 2, w, h * 0.28); g.globalAlpha = 0.16; for (let i = -w / 2 + 8; i < w / 2; i += 14) line(g, '#fff', 4, i, h / 2, i + 9, -h / 2); g.restore();
}
function lorePaw(g, x, y, s, color) { g.save(); g.translate(x, y); g.scale(s, s); loreFill(g, color, q => { q.moveTo(0, -1); q.bezierCurveTo(6, -1, 11, 6, 7, 10); q.quadraticCurveTo(3, 11.6, 0, 9.4); q.quadraticCurveTo(-3, 11.6, -7, 10); q.bezierCurveTo(-11, 6, -6, -1, 0, -1); }); for (const [a, b, r] of [[-9.6, -2, 0.3], [-4, -7.4, 0.1], [4, -7.4, -0.1], [9.6, -2, -0.3]]) disc(g, color, a, b, 3, 4.3, r); g.restore(); }
function loreScene(g, r, x, y, w, h, found) { // what is inside the photo
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); const k = Math.min(w, h) / 60;
  if (found) {
    g.fillStyle = lin(g, 0, y, 0, y + h, ...r.sky); g.fillRect(x, y, w, h); g.fillStyle = rad(g, x + w * 0.4, y + h * 0.36, w * 0.62, 'rgba(255,255,255,.75)', 'rgba(255,255,255,0)'); g.fillRect(x, y, w, h);
    g.save(); g.translate(x + w / 2, y + h / 2); g.scale(k, k); r.art(g, 'photo'); g.restore();
    g.fillStyle = lin(g, x, y, x + w, y + h, 'rgba(255,255,255,.26)', 'rgba(255,255,255,0)', 'rgba(60,20,40,.14)'); g.fillRect(x, y, w, h);
  } else {
    g.fillStyle = lin(g, 0, y, 0, y + h, '#8f88a8', '#5e5680'); g.fillRect(x, y, w, h); g.fillStyle = rad(g, x + w / 2, y + h / 2, w * 0.7, 'rgba(255,244,214,.6)', 'rgba(255,244,214,0)'); g.fillRect(x, y, w, h);
    const s = loreBake(64 * k, 64 * k, q => { q.scale(k, k); q.translate(32, 32); r.art(q, 'bare'); q.globalCompositeOperation = 'source-in'; q.fillStyle = lin(q, 0, -26, 0, 26, '#40365f', '#281f45'); q.fillRect(-32, -32, 64, 64); });
    g.drawImage(s, x + w / 2 - 32 * k, y + h / 2 - 32 * k, 64 * k, 64 * k); freeCanvas(s);
    loreWords(g, '?', x + w / 2, y + h / 2 + 15 * k, 44 * k, 'rgba(255,248,232,.94)', { font: FD, outline: 5 * k, ink: 'rgba(40,31,69,.8)' });
  }
  g.restore();
}
function paintLorePhoto(g, r, found) { // 232 x 276, centred
  box(g, 'rgba(40,20,30,.22)', -112, -130, 232, 276, 4); box(g, 'rgba(40,20,30,.14)', -108, -124, 232, 278, 6);
  box(g, found ? '#fffdf6' : '#e9e2d2', -116, -138, 232, 276, 4); loreScene(g, r, -102, -124, 204, 204, found); g.strokeStyle = 'rgba(40,20,50,.25)'; g.lineWidth = 1.5; g.strokeRect(-102, -124, 204, 204);
  g.save(); g.rotate(-0.02); loreWords(g, found ? r.year : '? ? ?', 0, 118, 27, found ? LORE_PEN : '#a297ad', { max: 200 }); g.restore();
}
function paintLoreSticker(g, x) {
  g.save(); g.translate(x, -112); g.rotate(x * 0.002); for (const [d, c] of [[3, 'rgba(60,0,20,.35)'], [0, '#ffd24d']]) { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, R = i % 2 ? 31 : 38; g.lineTo(Math.cos(a) * R + d, Math.sin(a) * R + d); } g.fill(); } loreWords(g, 'NEW', 0, 8, 24, '#a50f28', { font: FD }); g.restore();
}
function lorePhotoSpot(i) { const p = LORE_PHOTOS[i]; return { x: W / 2 + (p.half ? 0 : -LORE_HALF.pw) + p.x, y: LORE_HALF.top + LORE_HALF.py + p.y, rot: p.rot }; }

function lorePaper(g, right, seed) { // board, page edges and paper
  const { w, h, pw, ph, px, py } = LORE_HALF, x = right ? 0 : px, r = seeded(seed + 11);
  g.save(); g.beginPath(); right ? roundPath(g, -40, 0, w + 40, h, 22) : roundPath(g, 0, 0, w + 40, h, 22); g.clip(); g.fillStyle = lin(g, 0, 0, 0, h, '#8d1a30', '#5c0c1f'); g.fillRect(0, 0, w, h); g.globalAlpha = 0.5; g.fillStyle = tartanFill(g); g.fillRect(0, 0, w, h); g.globalAlpha = 1; g.restore();
  for (let i = 3; i > 0; i--) box(g, i % 2 ? '#d9c79e' : '#efe0ba', right ? 0 : x - i * 3, py + 3, pw + i * 3 - (right ? 0 : 0), ph - 4 + i, 3);
  g.save(); g.beginPath(); g.rect(x, py, pw, ph); g.clip(); g.translate(x, py);
  g.fillStyle = lin(g, 0, 0, 0, ph, '#fdf6e4', '#f7ead0'); g.fillRect(0, 0, pw, ph);
  for (let i = 0; i < 260; i++) disc(g, r() > 0.5 ? 'rgba(160,120,70,.09)' : 'rgba(255,255,255,.35)', r() * pw, r() * ph, 0.6 + r() * 2.2);
  g.strokeStyle = 'rgba(196,18,48,.16)'; g.lineWidth = 2; g.setLineDash([9, 8]); g.strokeRect(14, 14, pw - 28, ph - 28); g.setLineDash([]);
  return () => { // the fold of the spine goes on last
    g.fillStyle = right ? lin(g, 0, 0, 90, 0, 'rgba(70,35,20,.42)', 'rgba(70,35,20,.12)', 'rgba(70,35,20,0)') : lin(g, pw, 0, pw - 90, 0, 'rgba(70,35,20,.3)', 'rgba(70,35,20,.08)', 'rgba(70,35,20,0)'); g.fillRect(0, 0, pw, ph); g.restore();
  };
}
function paintLoreEntry(g, page, i) { // one relic: photo, tape, title and story, or a hint
  const id = ROUTE[page - 1], r = RELICS[id][i], p = LORE_PHOTOS[i], found = loreFound[id][i], look = LORE_LOOK[id], left = i !== 1, tx = left ? 304 : 38, tw = left ? 350 : 352, y = p.y - 128;
  g.save(); g.translate(p.x, p.y); g.rotate(p.rot); paintLorePhoto(g, r, found); if (loreBook.fresh[id] && loreBook.fresh[id][i]) paintLoreSticker(g, left ? 92 : -92); g.restore();
  loreTape(g, p.x + (left ? -70 : 66), p.y - 138, 96, 30, left ? -0.62 : 0.6, ['#7fd0ff', '#ffd24d', '#8fe0a4'][i]);
  if (found) { loreWords(g, r.title, tx, y + 26, 36, look.ink, { font: FD, align: 'left', max: tw }); loreWrite(g, r.text, tx, y + 64, tw, 27, 33, LORE_PEN, page * 5 + i); }
  else {
    const at = loreWhere(id, i); loreWords(g, 'Still missing', tx, y + 30, 36, '#a08fa6', { font: FD, align: 'left' });
    const end = loreWrite(g, '\u201c' + r.hint + '\u201d', tx, y + 78, tw, 27, 34, '#6d5c86', page * 5 + i);
    if (at.words) { // a dotted trail from start to finish
      const mx = tx + 6, my = Math.max(end + 62, y + 214), mw = tw - 40, qx = mx + 14 + at.at * (mw - 28), qy = at.up > 12 ? my + 13 : my - 16 - (12 - at.up) * 3.4;
      g.setLineDash([1, 11]); g.lineCap = 'round'; loreInk(g, '#b8a68f', 5, q => { q.moveTo(mx + 14, my); q.bezierCurveTo(mx + mw * 0.3, my - 26, mx + mw * 0.6, my + 22, mx + mw - 6, my); }); g.setLineDash([]);
      lorePaw(g, mx + 2, my, 1.15, '#9a86a8'); line(g, '#9a86a8', 4, mx + mw, my + 14, mx + mw, my - 26); poly(g, RED, mx + mw + 2, -26 + my, mx + mw + 26, -18 + my, mx + mw + 2, -9 + my);
      g.save(); g.setLineDash([3, 6]); if (at.up < 13) line(g, look.ink, 2.4, qx, my, qx, qy + 16); g.restore(); disc(g, look.ink, qx, qy, 17); loreWords(g, '?', qx, qy + 9, 26, '#fff', { font: FD });
      loreWords(g, at.words, tx, my + 52, 23, look.ink, { align: 'left', max: tw });
    }
  }
}
function paintLorePostcard(g, page) {
  const id = ROUTE[page - 1], c = CITIES[page - 1], look = LORE_LOOK[id], shot = loreBook.cards[id];
  g.save(); g.translate(345, 168); g.rotate(-0.012); box(g, 'rgba(40,20,30,.2)', -304, -126, 616, 268, 5); box(g, '#fffdf6', -308, -134, 616, 268, 5);
  g.save(); g.beginPath(); g.rect(-296, -122, 592, 244); g.clip();
  if (shot && shot.width) g.drawImage(shot, -296, -122, 592, 244); else { g.fillStyle = lin(g, 0, -122, 0, 122, ...(c.enamel || ['#cfe6ff', '#8fb0d8'])); g.fillRect(-296, -122, 592, 244); }
  g.fillStyle = lin(g, 0, -122, 0, 122, 'rgba(255,255,255,.12)', 'rgba(255,255,255,0)', 'rgba(20,8,40,.38)'); g.fillRect(-296, -122, 592, 244); g.restore();
  g.save(); g.rotate(-0.03); g.font = '100px ' + FD; const s = Math.min(100, 100 * 430 / g.measureText(c.short).width);
  loreWords(g, c.short, -272, 92, s, look.ink, { font: FD, align: 'left', outline: 26, ink: '#2a0b2e' }); loreWords(g, c.short, -272, 88, s, look.ink, { font: FD, align: 'left', outline: 15, ink: '#fff6df' });
  loreWords(g, c.short, -272, 88, s, lin(g, 0, 10, 0, 92, '#ff6a7a', look.ink), { font: FD, align: 'left' }); loreWords(g, 'Greetings from', -266, 88 - s * 0.88, 31, '#fff', { align: 'left', outline: 8 }); g.restore();
  // stamp and postmark
  g.save(); g.translate(236, -68); g.rotate(0.06); g.fillStyle = '#fffdf6'; g.beginPath(); g.rect(-44, -50, 88, 100); g.fill(); for (let i = 0; i <= 8; i++) for (const m of [-1, 1]) { disc(g, 'rgba(60,40,70,.35)', -44 + i * 11, m * 50, 3); if (i < 9) disc(g, 'rgba(60,40,70,.35)', m * 44, -50 + i * 12.5, 3); }
  box(g, lin(g, 0, -40, 0, 40, '#fff3d0', '#ffd9a0'), -36, -42, 72, 84); g.drawImage(coinFace(page - 1), -32, -40, 64, 64); loreWords(g, c.airport, 0, 38, 17, look.ink, { font: FD }); g.restore();
  g.save(); g.translate(158, -72); g.rotate(-0.25); g.globalAlpha = 0.62; g.strokeStyle = '#2b2150'; g.lineWidth = 3; for (const R of [37, 27]) { g.beginPath(); g.arc(0, 0, R, 0, TAU); g.stroke(); } loreWords(g, 'CMU', 0, 7, 19, '#2b2150', { font: FD }); for (let i = 0; i < 4; i++) loreInk(g, '#2b2150', 3, q => { q.moveTo(40, -20 + i * 12); for (let k = 0; k < 4; k++) q.quadraticCurveTo(49 + k * 20, -28 + i * 12 + (k % 2) * 14, 60 + k * 20, -20 + i * 12); }); g.restore();
  g.restore();
  loreTape(g, 60, 44, 92, 30, -0.55, '#ff9ac4'); loreTape(g, 632, 292, 88, 30, -0.5, '#ffd24d');
}
function loreFoot(g, page, right) {
  const id = ROUTE[page - 1], look = LORE_LOOK[id], n = loreFound[id].filter(Boolean).length;
  if (right) { loreWords(g, String(page * 2), 650, 800, 22, '#b39d86', { align: 'right' }); return; }
  loreWords(g, String(page * 2 - 1), 40, 800, 22, '#b39d86', { align: 'left' });
  for (let i = 0; i < 3; i++) lorePaw(g, 300 + i * 46, 768, 1.5, loreFound[id][i] ? look.ink : 'rgba(120,95,110,.24)');
  loreWords(g, n === 3 ? 'All three found!' : `${n} of 3 found`, 345, 806, 22, n === 3 ? look.ink : '#8d7a90');
}
function paintLoreEnvelope(g) { // the page that is still stuck shut
  loreWords(g, 'This page is stuck shut', 345, 108, 46, RED, { font: FD });
  g.save(); g.translate(345, 390); g.rotate(-0.03); box(g, 'rgba(40,20,30,.2)', -240, -146, 492, 322, 10); box(g, lin(g, 0, -160, 0, 160, '#f4dcae', '#e3bf86'), -246, -160, 492, 320, 10);
  poly(g, '#e9cb96', -246, 158, -246, -150, 0, 30); poly(g, '#e9cb96', 246, 158, 246, -150, 0, 30); poly(g, lin(g, 0, 0, 0, 160, '#f7e3ba', '#ecd09a'), -240, 160, 0, -14, 240, 160); loreFill(g, lin(g, 0, -160, 0, 60, '#fbeccb', '#edcf98'), q => { q.moveTo(-246, -152); q.quadraticCurveTo(-246, -160, -236, -160); q.lineTo(236, -160); q.quadraticCurveTo(246, -160, 246, -152); q.lineTo(14, 44); q.quadraticCurveTo(0, 54, -14, 44); }); loreInk(g, 'rgba(120,80,40,.35)', 2, q => { q.moveTo(-246, -152); q.lineTo(-14, 44); q.quadraticCurveTo(0, 54, 14, 44); q.lineTo(246, -152); });
  g.save(); g.fillStyle = tartanFill(g); g.fillRect(-26, -160, 52, 320); g.fillRect(-246, 0, 492, 52); g.fillStyle = 'rgba(60,0,20,.25)'; g.fillRect(-26, -160, 4, 320); g.fillRect(22, -160, 4, 320); g.fillRect(-246, 0, 492, 4); g.fillRect(-246, 48, 492, 4); g.restore();
  const r = seeded(9); g.save(); g.translate(0, 26); for (const [d, c] of [[5, 'rgba(60,0,20,.35)'], [0, '#a50f28']]) { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, R = 62 + Math.sin(i * 2.1) * 5; i ? g.quadraticCurveTo(Math.cos(a - 0.17) * (R + 4) + d, Math.sin(a - 0.17) * (R + 4) + d, Math.cos(a) * R + d, Math.sin(a) * R + d) : g.moveTo(R + d, d); } g.fill(); } disc(g, rad(g, -14, -16, 60, '#f0455c', '#b3112c'), 0, 0, 48); lorePaw(g, 0, -3, 3, '#7d0a1e'); lorePaw(g, -1.4, -5, 3, '#ff8494'); g.restore();
  g.restore();
  loreWords(g, 'For the dog who finds everything', 345, 634, 30, LORE_PEN); const left = LORE_TOTAL - loreCount(); loreWords(g, `${left} ${left === 1 ? 'relic' : 'relics'} to go`, 345, 690, 42, RED, { font: FD });
}
function paintLoreCollection(g) { // every relic at a glance
  loreWords(g, 'The collection', 345, 92, 46, RED, { font: FD });
  ROUTE.forEach((id, k) => {
    const y = 172 + k * 124; loreWords(g, CITIES[k].short, 206, y + 11, 30, LORE_LOOK[id].ink, { font: FD, align: 'right', max: 170 });
    RELICS[id].forEach((r, i) => { const x = 294 + i * 138; if (loreFound[id][i]) { g.save(); g.translate(x, y); loreMedal(g, r, 1.62); g.restore(); } else { disc(g, 'rgba(120,95,110,.1)', x, y, 46); g.setLineDash([7, 9]); g.strokeStyle = 'rgba(120,95,110,.5)'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 46, 0, TAU); g.stroke(); g.setLineDash([]); loreWords(g, '?', x, y + 15, 42, 'rgba(120,95,110,.45)', { font: FD }); } });
  });
  loreWords(g, `${loreCount()} of ${LORE_TOTAL}`, 345, 792, 30, LORE_PEN, { font: FD });
}
function paintLorePiper(g, t) { // the reward: Scotty, his pipes and a kilt. 600 x 560, centred
  g.save(); g.beginPath(); g.rect(-268, -238, 536, 476); g.clip();
  g.fillStyle = rad(g, 0, -10, 380, '#fff3b0', '#ffc04a', '#e2662f'); g.fillRect(-268, -238, 536, 476); g.globalAlpha = 0.3; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + t * 0.003; poly(g, '#fff8d8', 0, 20, Math.cos(a) * 480, 20 + Math.sin(a) * 480, Math.cos(a + 0.19) * 480, 20 + Math.sin(a + 0.19) * 480); } g.globalAlpha = 1;
  disc(g, '#2f8449', 0, 262, 420, 92); disc(g, '#4fae4c', 0, 272, 420, 92); for (let i = 0; i < 40; i++) { const x = -262 + i * 13.4; line(g, '#a3dc63', 3, x, 196 + Math.abs(x) * 0.06, x + ((i * 7) % 5) - 2, 184 + Math.abs(x) * 0.06 - (i % 3) * 4); }
  const puff = Math.sin(t * 0.09), beat = Math.abs(Math.sin(t * 0.09));
  disc(g, 'rgba(20,40,20,.3)', -18, 192, 132, 13); g.translate(-34, 190 - beat * 7); g.scale(3.6, 3.6);
  // drones over the shoulder, behind him
  for (const [x, l, a] of [[4, 74, -0.42], [10, 62, -0.26], [16, 56, -0.1]]) { g.save(); g.translate(x, -42); g.rotate(a); box(g, '#1a1424', -2, -l, 4, l, 1.4); for (const q of [0.2, 0.5, 0.78]) box(g, '#f2e6c8', -2.7, -l * q, 5.4, 2.4, 0.8); loreFill(g, '#1a1424', q => { q.moveTo(-2, -l + 1); q.lineTo(-4, -l - 7); q.lineTo(4, -l - 7); q.lineTo(2, -l + 1); }); box(g, '#f2e6c8', -4.2, -l - 8.6, 8.4, 2.4, 1); g.restore(); }
  const scarf = [0, 1].map(k => [0, 1, 2, 3, 4, 5].map(i => [-i * 5.4, -41 + i * 1.2 + Math.sin(t * 0.12 - i * 0.8 + k * 1.2) * i * 0.7 + k * 3]));
  paintScotty(g, { t, scarf, ear: Math.sin(t * 0.18) * 0.07, blink: t % 150 < 8 || t % 420 > 330, rim: '#fff6df', rimWidth: 3 });
  // kilt with a pleated hem and sporran-gold pin
  const kilt = q => { q.moveTo(-31, -36); q.quadraticCurveTo(-18, -44, -4, -43); q.lineTo(-1, -13); for (let i = 0; i <= 7; i++) q.lineTo(-1 - i * 5.2 - 2.6, i % 2 ? -13 : -9.6 + puff * 0.6); q.lineTo(-40, -14); q.closePath(); };
  loreTartan(g, 0.5, kilt); loreInk(g, 'rgba(50,0,14,.55)', 1.2, kilt); for (let i = 1; i < 6; i++) loreInk(g, 'rgba(50,0,14,.3)', 1, q => { q.moveTo(-5 - i * 4.6, -40 + i * 0.6); q.lineTo(-3 - i * 6, -12); }); line(g, '#ffd24d', 1.8, -8, -30, -8, -20); disc(g, '#ffd24d', -8, -31, 1.8);
  // bag, blowpipe and chanter
  line(g, '#1a1424', 3, 52, -48, 32, -36); box(g, '#f2e6c8', 48.6, -50.6, 4.4, 4, 1); g.save(); g.translate(19, -31); g.rotate(-0.25); const swell = 1 + puff * 0.06, bag = q => q.ellipse(0, 0, 17 * swell, 10.4 * swell, 0, 0, TAU); loreTartan(g, 0.5, bag); g.fillStyle = lin(g, 0, -10, 0, 10, 'rgba(255,255,255,.35)', 'rgba(255,255,255,0)', 'rgba(40,0,20,.4)'); g.beginPath(); bag(g); g.fill(); loreInk(g, 'rgba(50,0,14,.6)', 1.2, bag); g.restore();
  g.save(); g.translate(33, -27); g.rotate(-0.5); box(g, '#1a1424', -1.8, 0, 3.6, 24, 1.4); loreFill(g, '#1a1424', q => { q.moveTo(-1.8, 23); q.lineTo(-4.4, 29); q.lineTo(4.4, 29); q.lineTo(1.8, 23); }); box(g, '#f2e6c8', -4.6, 28, 9.2, 2, 0.8); for (let i = 0; i < 4; i++) disc(g, '#f2e6c8', 0, 6 + i * 4.4, 0.8); g.restore();
  // glengarry hat
  g.save(); g.translate(20, -72 + Math.sin(t * 0.06 + 0.6) * 0.9); g.rotate(-0.12); loreFill(g, '#1b2146', q => { q.moveTo(-9, 2); q.quadraticCurveTo(-8, -11, 4, -10); q.quadraticCurveTo(15, -8, 17, 2); }); box(g, '#c41230', -9.6, 0, 27, 4, 1.6); for (let i = 0; i < 9; i++) box(g, i % 2 ? '#fff' : '#1f6034', -9 + i * 3, 0.6, 1.6, 2.8); disc(g, '#e2203f', 3.6, -11.6, 3.2); line(g, '#1b2146', 2, -9, 3, -14, 9 + puff); line(g, '#1b2146', 2, -9, 3, -11.4, 11 - puff); g.restore();
  g.restore();
  // the tune
  for (let i = 0; i < 5; i++) { const k = ((t * 0.006 + i * 0.2) % 1), x = 150 + k * 80 + Math.sin(k * 9 + i) * 12, y = -84 - k * 120 + (i % 2) * 26; if (y < -196) continue; g.save(); g.globalAlpha = Math.sin(k * Math.PI); g.translate(x, y); g.rotate(Math.sin(t * 0.05 + i) * 0.2); disc(g, '#5a1030', 0, 0, 9, 7, -0.4); line(g, '#5a1030', 4, 7, -2, 7, -34); if (i % 2) { disc(g, '#5a1030', 26, -5, 9, 7, -0.4); line(g, '#5a1030', 4, 33, -7, 33, -39); line(g, '#5a1030', 7, 7, -34, 33, -39); } else loreInk(g, '#5a1030', 4, q => { q.moveTo(7, -34); q.quadraticCurveTo(20, -28, 17, -14); }); g.restore(); }
}
function paintLoreSecretLeft(g) {
  loreWords(g, 'The secret page', 345, 84, 50, RED, { font: FD });
  g.save(); g.translate(345, 364); box(g, 'rgba(40,20,30,.25)', -288, -250, 588, 520, 12); box(g, lin(g, -290, -260, 290, 260, '#fff0a8', '#d99a1e', '#ffe27a', '#b9790f'), -294, -262, 588, 524, 12); box(g, '#8f5a0c', -276, -245, 552, 490, 6); for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { disc(g, '#b9790f', x * 284, y * 253, 9); disc(g, '#fff3b8', x * 284 - 2, y * 253 - 2, 4); } paintLorePiper(g, 0); g.restore();
  box(g, 'rgba(40,20,30,.25)', 118, 654, 462, 122, 10); box(g, lin(g, 0, 648, 0, 770, '#fff3b8', '#f2b632', '#c98a14'), 112, 648, 466, 122, 10); g.strokeStyle = 'rgba(120,70,10,.6)'; g.lineWidth = 2; roundPath(g, 119, 655, 452, 108, 6); g.stroke(); loreWords(g, 'CERTIFIED GOOD DOG', 345, 706, 41, '#6d2a0a', { font: FD }); loreWords(g, `Finder of all ${LORE_TOTAL} relics`, 345, 746, 27, '#6d2a0a');
}
function paintLoreSecretRight(g) {
  g.save(); g.translate(158, 190); g.rotate(-0.045); paintLorePhoto(g, { ...LORE_SECRET, year: 'MoBot' }, true); g.restore(); loreTape(g, 92, 56, 96, 30, -0.62, '#8fe0a4');
  loreWords(g, LORE_SECRET.title, 304, 84, 36, '#1f7a48', { font: FD, align: 'left', max: 356 }); loreWrite(g, LORE_SECRET.text, 304, 122, 352, 26, 32.5, LORE_PEN, 77);
  g.save(); g.translate(345, 506); g.rotate(-0.018); loreWords(g, '\u201cMy heart is in the work.\u201d', 0, 0, 52, RED, { font: FD, max: 620 }); loreWords(g, 'Andrew Carnegie, 1900', 0, 42, 26, LORE_PEN); g.restore();
  let k = 0; for (const id of ROUTE) for (const r of RELICS[id]) { g.save(); g.translate(81 + (k % 8) * 76 + (k > 7 ? 38 : 0), 618 + Math.floor(k / 8) * 80); g.rotate(((k * 7) % 5 - 2) * 0.05); loreMedal(g, r, 1.12); g.restore(); k++; }
}
function paintLoreCover(g) {
  const { w, h } = LORE_HALF; g.save(); roundPath(g, -30, 0, w + 30, h, 26); g.clip();
  g.save(); g.scale(4.4, 4.4); g.fillStyle = tartanFill(g); g.fillRect(-10, 0, 200, 220); g.restore(); const r = seeded(5); g.globalAlpha = 0.1; for (let i = 0; i < 217; i++) line(g, i % 2 ? '#fff' : '#200', 1.4, 0, i * 4, w, i * 4); for (let i = 0; i < 178; i++) line(g, i % 2 ? '#fff' : '#200', 1.2, i * 4, 0, i * 4, h); g.globalAlpha = 1;
  g.fillStyle = lin(g, 0, 0, w, h, 'rgba(255,255,255,.2)', 'rgba(255,255,255,0)', 'rgba(50,0,20,.42)'); g.fillRect(0, 0, w, h);
  g.fillStyle = lin(g, 0, 0, 96, 0, '#3a1210', '#7a2f24', '#5a1f1a', '#6d2a20'); g.fillRect(0, 0, 92, h); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(92, 0, 7, h); g.setLineDash([13, 9]); line(g, '#e8b36a', 3, 78, 10, 78, h - 10); g.setLineDash([]);
  for (const y of [120, 250, 618, 748]) { box(g, '#2f0d0b', 0, y, 80, 10, 3); box(g, '#9a4a38', 0, y - 4, 80, 6, 3); }
  for (const [x, y, sx, sy] of [[w, 0, -1, 1], [w, h, -1, -1]]) { g.save(); g.translate(x, y); g.scale(sx, sy); loreFill(g, 'rgba(40,0,20,.35)', q => { q.moveTo(0, 0); q.lineTo(128, 0); q.quadraticCurveTo(72, 72, 0, 128); }); loreFill(g, lin(g, 0, 0, 90, 90, '#fff0a8', '#d99a1e', '#8f5a0c'), q => { q.moveTo(0, 0); q.lineTo(118, 0); q.quadraticCurveTo(66, 66, 0, 118); }); loreInk(g, 'rgba(255,250,210,.8)', 2, q => { q.moveTo(104, 5); q.quadraticCurveTo(60, 60, 5, 104); }); disc(g, '#8f5a0c', 30, 30, 8); disc(g, '#fff3b8', 28, 28, 4); g.restore(); }
  g.restore();
  // label, with Scotty in an oval window
  const cx = 402; box(g, 'rgba(40,0,20,.4)', cx - 218, 116, 446, 640, 26); box(g, lin(g, 0, 104, 0, 744, '#fffaf0', '#f6e4c0'), cx - 224, 104, 448, 640, 26); g.strokeStyle = '#c99a2e'; g.lineWidth = 4; roundPath(g, cx - 210, 118, 420, 612, 18); g.stroke(); g.lineWidth = 1.5; roundPath(g, cx - 202, 126, 404, 596, 13); g.stroke();
  g.save(); g.translate(cx, 282); disc(g, '#c99a2e', 0, 0, 142, 126); disc(g, '#fff6df', 0, 0, 134, 118); g.beginPath(); g.ellipse(0, 0, 128, 112, 0, 0, TAU); g.clip(); g.fillStyle = lin(g, 0, -112, 0, 112, '#8fd6f7', '#e4f7ff', '#ffe3b0'); g.fillRect(-140, -120, 280, 240); disc(g, '#7dbd8f', -60, 120, 140, 60); disc(g, '#4fa667', 80, 130, 150, 62); g.translate(-46, 66); g.scale(3.35, 3.35); g.save(); g.translate(-13, 45); paintScotty(g, { t: 40, scarf: anim.scarf.map(() => [0, 1, 2, 3, 4, 5].map(i => [-i * 5, -41 + i])), pant: true }); g.restore(); g.restore();
  g.save(); g.translate(cx, 0); for (const [d, c, o] of [[5, '#5a0818', 14], [0, RED, 0]]) { loreWords(g, 'Scotty\u2019s', 0, 474 + d, 70, c, { font: FD, outline: o, ink: '#5a0818', max: 370 }); loreWords(g, 'Scrapbook', 0, 548 + d, 76, c, { font: FD, outline: o, ink: '#5a0818', max: 380 }); }
  const n = loreCount(); loreWords(g, 'True stories from five cities', 0, 612, 25, '#6d5c86', { max: 380 });
  for (let i = 0; i < LORE_TOTAL; i++) lorePaw(g, -168 + (i % 8) * 48 + (i > 7 ? 24 : 0), 642 + (i > 7 ? 32 : 0), 1.2, i < n ? '#d99a1e' : 'rgba(120,95,110,.22)'); loreWords(g, n === LORE_TOTAL ? 'Every relic found!' : `${n} of ${LORE_TOTAL} relics found`, 0, 716, 26, INK, { max: 380 }); g.restore();
}
function paintLoreHalf(g, page, right) {
  if (!page) { paintLoreCover(g); return; }
  const done = lorePaper(g, right, page * 2 + (right ? 1 : 0));
  if (page < LORE_LAST) { if (right) { paintLoreEntry(g, page, 1); paintLoreEntry(g, page, 2); } else { paintLorePostcard(g, page); paintLoreEntry(g, page, 0); } loreFoot(g, page, right); }
  else if (loreAll()) right ? paintLoreSecretRight(g) : paintLoreSecretLeft(g);
  else right ? paintLoreCollection(g) : paintLoreEnvelope(g);
  done();
}
function loreHalf(page, right) { // null where there is only desk
  if (!page && !right) return null;
  const key = page + (right ? 'R' : 'L');
  if (!loreBook.halves.has(key)) loreBook.halves.set(key, loreBake(LORE_HALF.w, LORE_HALF.h, g => paintLoreHalf(g, page, right)));
  return loreBook.halves.get(key);
}

// The postcards are photographs of the real cities, taken on the game canvas in the moment before the desk is drawn over it
function lorePostcardDue() {
  const b = loreBook; if (b.turn || b.t < 28 || b.lifts.some(l => l.k < 1)) return 0;
  const todo = list => list.find(n => n < LORE_LAST && !b.cards[ROUTE[n - 1]]) || 0; // the open page and the next at once, the rest one at a time while someone reads
  return todo([Math.max(1, b.page), b.page + 1]) || (b.page < LORE_LAST && b.t - b.shot > 90 ? todo([1, 2, 3, 4, 5]) : 0);
}
function takePostcard(page) {
  loreBook.shot = loreBook.t; const id = ROUTE[page - 1], [cam, left, top, wide] = LORE_LOOK[id].view, tall = wide * 244 / 592, k = Math.min(0.75, renderScale), card = document.createElement('canvas');
  card.width = 592 * 1.5; card.height = 244 * 1.5;
  const keep = { scene, level, LEVEL_W, currentLevel, gameState, renderScale, sliceBudget, particles, x: camera.x };
  ctx.save();
  try {
    scene = { idx: -1, scale: 0 }; particles = []; sliceBudget = 0; renderScale = k; gameState = 'title'; camera.x = cam; loadLevel(page - 1); // the cities know how to pose for the title screen
    ctx.setTransform(k, 0, 0, k, 0, 0); drawBackground(cam); drawProps(city().props); drawTiles();
    card.getContext('2d').drawImage(canvas, left * k, top * k, wide * k, tall * k, 0, 0, card.width, card.height); loreBook.cards[id] = card;
  } catch (err) { console.warn('Postcard:', err); loreBook.cards[id] = 'none'; }
  dropScene();
  ({ scene, level, LEVEL_W, currentLevel, gameState, renderScale, sliceBudget, particles } = keep); camera.x = keep.x;
  ctx.restore();
  const old = loreBook.halves.get(page + 'L'); if (old) { freeCanvas(old); loreBook.halves.delete(page + 'L'); }
}

// --- Drawing the scrapbook ----------------------------------------------
function paintLoreDesk(g) {
  g.fillStyle = lin(g, 0, 0, 0, H, '#9a5f3a', '#7c4629', '#5e3220'); g.fillRect(0, 0, W, H); const r = seeded(21);
  for (let k = 0; k < 5; k++) { const y = k * 192; g.fillStyle = `rgba(${k % 2 ? '255,200,140' : '40,10,0'},.07)`; g.fillRect(0, y, W, 192); for (let i = 0; i < 26; i++) { const yy = y + 6 + r() * 180, a = 3 + r() * 7, f = 0.002 + r() * 0.003, p = r() * 9; loreInk(g, `rgba(50,18,6,${0.05 + r() * 0.12})`, 1 + r() * 2.4, q => { for (let x = -10; x <= W + 20; x += 50) q.lineTo(x, yy + Math.sin(x * f + p) * a); }); } box(g, 'rgba(30,8,0,.5)', 0, y + 189, W, 4); box(g, 'rgba(255,210,160,.18)', 0, y + 193, W, 2); }
  g.fillStyle = rad(g, 380, 120, 1300, 'rgba(255,226,170,.55)', 'rgba(255,200,130,.12)', 'rgba(20,4,10,.62)'); g.fillRect(0, 0, W, H);
  // a mug of tea, a biscuit, a pencil, a boarding pass and a roll of tape
  g.save(); g.translate(206, 250); disc(g, 'rgba(20,4,8,.35)', 16, 20, 118); box(g, '#e8dcc6', 78, -24, 92, 48, 22); box(g, '#6b3d28', 104, -9, 44, 18, 9); disc(g, lin(g, -100, -100, 100, 100, '#fffaf0', '#d8c6a6'), 0, 0, 108); disc(g, '#b9a37e', 0, 0, 94); disc(g, rad(g, -20, -24, 110, '#d99a5e', '#a55f30', '#6d3416'), 0, 2, 88); loreInk(g, 'rgba(255,240,210,.5)', 6, q => q.arc(0, 2, 66, 3.5, 4.7)); g.restore();
  g.save(); g.translate(232, 660); g.rotate(-0.42); for (const [d, c] of [[9, 'rgba(20,4,8,.35)'], [0, '#c98a4a']]) { box(g, c, -70 + d, -20 + d, 140, 40, 14); for (const [x, y] of [[-74, -22], [-74, 22], [74, -22], [74, 22]]) disc(g, c, x + d, y + d, 27); } box(g, 'rgba(255,230,180,.4)', -62, -14, 124, 9, 5); loreWords(g, 'SCOTTY', 0, 12, 28, '#8a5426', { font: FD }); g.restore();
  g.save(); g.translate(1372, 214); g.rotate(0.13); box(g, 'rgba(20,4,8,.35)', -148, -76, 320, 176, 12); box(g, CREAM, -160, -88, 320, 176, 12); g.save(); roundPath(g, -160, -88, 320, 176, 12); g.clip(); g.fillStyle = tartanFill(g); g.fillRect(-160, -88, 320, 36); g.fillStyle = 'rgba(120,0,25,.62)'; g.fillRect(-160, -88, 320, 36); g.restore(); loreWords(g, 'SCOTTY AIRWAYS', -144, -62, 22, '#fff', { font: FD, align: 'left' }); loreWords(g, 'PIT', -140, 16, 52, '#8d7fa6', { font: FD, align: 'left' }); loreWords(g, 'DOH', 140, 16, 52, RED, { font: FD, align: 'right' }); g.setLineDash([2, 11]); line(g, '#b9a9cf', 4, -34, -2, 34, -2); g.setLineDash([]); for (let x = -140; x < 130; x += 4 + (x * 7 % 5)) box(g, INK, x, 36, 2 + Math.abs(x) % 3, 34); g.restore();
  g.save(); g.translate(1392, 520); g.rotate(1.25); box(g, 'rgba(20,4,8,.35)', -168, 2, 330, 24, 6); box(g, lin(g, 0, -13, 0, 13, '#ffe07a', '#f2b01e', '#b97c12'), -180, -13, 270, 26, 3); box(g, '#cfd6e6', -196, -13, 22, 26, 2); box(g, '#ff8fa6', -222, -13, 28, 26, 9); poly(g, '#f3dcb0', 90, -13, 90, 13, 138, 0); poly(g, INK, 122, -4.4, 122, 4.4, 138, 0); g.restore();
  g.save(); g.translate(1380, 772); disc(g, 'rgba(20,4,8,.35)', 10, 13, 82); disc(g, '#e04f7f', 0, 0, 82); disc(g, '#ff9ac4', -2, -3, 80); disc(g, '#ffc4dc', -2, -3, 58); disc(g, '#7c4629', 0, 0, 44); disc(g, 'rgba(20,4,8,.4)', 4, 5, 40); g.restore();
}
function loreLeaf(front, back, p, x0, whole, lead) { // one page in the air: p 0 lies on the right, 1 on the left
  const n = 54, w = whole ? LORE_HALF.w : LORE_HALF.pw, h = whole ? LORE_HALF.h : LORE_HALF.ph, y0 = LORE_HALF.top + (whole ? 0 : LORE_HALF.py), k = front.width / LORE_HALF.w, sy = (whole ? 0 : LORE_HALF.py) * k, bend = whole ? 0 : 1.15 * lead; let x = 0, z = 0;
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n, a = Math.max(0, Math.min(Math.PI, Math.PI * p + bend * Math.sin(Math.PI * p) * (u - 0.5))), dx = Math.cos(a) * w / n, dz = Math.sin(a) * w / n, face = dx >= 0, s = 1 + (z + dz / 2) / 4200;
    const sw = w * k / n, sx = face ? i * sw : (LORE_HALF.w - (i + 1) * w / n) * k, lx = x0 + Math.min(x, x + dx) * s, lw = Math.max(0.6, Math.abs(dx) * s) + 0.9, ly = y0 + h / 2 - h * s / 2;
    ctx.drawImage(face ? front : back, Math.max(0, sx), sy, Math.min(sw, LORE_HALF.w * k - sx), h * k, lx, ly, lw, h * s);
    ctx.fillStyle = `rgba(50,20,20,${(face ? 0.34 : 0.2) * Math.pow(Math.sin(a), 1.4)})`; ctx.fillRect(lx, ly + (whole ? 6 : 0), lw, h * s - (whole ? 12 : 0));
    x += dx; z += dz;
  }
}
function drawLoreTabs(off, page) {
  for (let k = 1; k <= LORE_LAST; k++) {
    const on = k === page, x = W / 2 + LORE_HALF.w + off - 30, y = 116 + (k - 1) * 112, w = on ? 108 : 94, last = k === LORE_LAST, color = last ? (loreAll() ? '#d99a1e' : '#7a6993') : LORE_LOOK[ROUTE[k - 1]].ink;
    box(ctx, 'rgba(20,4,8,.35)', x + 4, y + 7, w, 100, 14); box(ctx, color, x, y, w, 100, 14); box(ctx, 'rgba(255,255,255,.22)', x, y + 4, w - 6, 9, 5);
    if (last) { if (loreAll()) starTile(ctx, x + w - 34, y + 50, 21, '#fff3b8', color); else lorePaw(ctx, x + w - 34, y + 48, 1.7, 'rgba(255,255,255,.8)'); }
    else { ctx.save(); ctx.translate(x + w - 26, y + 51); ctx.rotate(Math.PI / 2); loreWords(ctx, CITIES[k - 1].airport, 0, 0, 30, '#fff', { font: FD, max: 92 }); ctx.restore(); if (loreFound[ROUTE[k - 1]].some((f, i) => f && !loreSeen[ROUTE[k - 1]][i])) { disc(ctx, '#fff', x + w - 5, y + 8, 13); disc(ctx, '#ffd24d', x + w - 5, y + 8, 10); } }
  }
}
function loreButton(x, y, r, paint, a = 1) { ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); disc(ctx, 'rgba(20,4,20,.45)', 2, 6, r); disc(ctx, '#fff8e8', 0, 0, r); disc(ctx, lin(ctx, 0, -r, 0, r, '#ff5a6e', '#c41230'), 0, 0, r - 5); ctx.lineCap = ctx.lineJoin = 'round'; paint(); ctx.restore(); }
function paintLoreLift(g, l) { // a photo held up close: 1220 x 720
  const id = ROUTE[l.page - 1], r = RELICS[id][l.i], found = loreFound[id][l.i], look = LORE_LOOK[id];
  box(g, 'rgba(20,4,20,.4)', 20, 28, 1196, 704, 18); box(g, lin(g, 0, 0, 0, 720, '#fffdf6', '#f8ebcf'), 10, 8, 1200, 704, 14); g.strokeStyle = 'rgba(196,18,48,.2)'; g.lineWidth = 3; g.setLineDash([12, 10]); roundPath(g, 26, 24, 1168, 672, 8); g.stroke(); g.setLineDash([]);
  g.save(); g.translate(290, 360); g.rotate(-0.025); box(g, 'rgba(40,20,30,.2)', -222, -266, 460, 552, 6); box(g, '#fff', -230, -276, 460, 552, 6); loreScene(g, r, -206, -252, 412, 430, found); g.strokeStyle = 'rgba(40,20,50,.25)'; g.lineWidth = 2; g.strokeRect(-206, -252, 412, 430); loreWords(g, found ? r.year : '? ? ?', 0, 242, 46, found ? LORE_PEN : '#a297ad', { max: 400 }); g.restore(); loreTape(g, 292, 84, 170, 46, -0.05, ['#7fd0ff', '#ffd24d', '#8fe0a4'][l.i]);
  const x = 566, w = 600; g.font = '600 39px ' + FB; g.save(); if (found) g.translate(0, Math.max(0, (720 - 190 - loreLines(g, r.text, w).length * 51) / 2 - 46)); // sits level with the photo
  loreWords(g, CITIES[l.page - 1].name, x, 98, 28, '#9a86a8', { align: 'left' }); loreWords(g, found ? r.title : 'Still missing', x - 2, 164, 62, found ? look.ink : '#a08fa6', { font: FD, align: 'left', max: w });
  if (found) loreWrite(g, r.text, x, 228, w, 39, 51, LORE_PEN, l.page * 3 + l.i); else { const y = loreWrite(g, '\u201c' + r.hint + '\u201d', x, 244, w, 45, 58, '#6d5c86', l.page + l.i); loreWrite(g, loreWhere(id, l.i).words, x, y + 50, w, 39, 50, look.ink, 4); }
  g.restore();
}
function drawScrapbook() {
  const b = loreBook, still = reducedMotion, upright = loreUpright(), due = lorePostcardDue();
  if (due) takePostcard(due);
  if (b.scale !== renderScale) { b.scale = renderScale; for (const c of b.halves.values()) freeCanvas(c); b.halves.clear(); if (b.desk) freeCanvas(b.desk); b.desk = null; for (const l of b.lifts) l.art = null; }
  if (!b.desk) b.desk = loreBake(W, H, paintLoreDesk, Math.min(renderScale, 1.25));
  ctx.drawImage(b.desk, 0, 0, W, H);
  const T1 = b.turn, k = T1 ? T1.k : 1, ease = k * k * (3 - 2 * k), rise = still ? 0 : Math.pow(Math.max(0, 1 - b.t / 26), 3);
  const closed = p => p ? 0 : -LORE_HALF.w / 2, off = T1 ? closed(T1.from) + (closed(T1.to) - closed(T1.from)) * ease : closed(b.page), sx = W / 2 + off;
  ctx.save(); ctx.translate(0, rise * 980); if (rise) { ctx.translate(sx, 480); ctx.rotate(rise * 0.16); ctx.translate(-sx, -480); }
  const half = (page, right, a = 1) => { const c = loreHalf(page, right); if (!c || a <= 0) return; ctx.globalAlpha = a; ctx.drawImage(c, right ? sx : sx - LORE_HALF.w, LORE_HALF.top, LORE_HALF.w, LORE_HALF.h); ctx.globalAlpha = 1; };
  const shadow = (left, right) => { for (let i = 0; i < 4; i++) box(ctx, 'rgba(20,4,8,.13)', left - i * 5 + 8, LORE_HALF.top + 14 - i * 2, right - left + i * 10, LORE_HALF.h + i * 6, 30); };
  const forward = T1 && T1.to > T1.from, lo = T1 ? Math.min(T1.from, T1.to) : b.page, hi = T1 ? Math.max(T1.from, T1.to) : b.page, p = T1 ? (forward ? ease : 1 - ease) : 0; // p: how far over the leaf is
  shadow(sx - (T1 ? (lo ? LORE_HALF.w : 0) : b.page ? LORE_HALF.w : 0), sx + LORE_HALF.w); drawLoreTabs(off, b.page);
  if (!T1) { half(b.page, false); half(b.page, true); }
  else if (still) { half(T1.from, false, 1 - ease); half(T1.from, true, 1 - ease); half(T1.to, false, ease); half(T1.to, true, ease); }
  else {
    half(lo, false); half(hi, true);
    const reach = Math.cos(Math.PI * p), a = Math.sin(Math.PI * p) * 0.4; // the leaf's shadow on the pages below
    if (reach >= 0) { ctx.fillStyle = lin(ctx, sx, 0, sx + LORE_HALF.pw, 0, `rgba(50,20,20,${a})`, [Math.min(0.98, 0.15 + reach * 0.8), `rgba(50,20,20,${a})`], 'rgba(50,20,20,0)'); ctx.fillRect(sx, LORE_HALF.top + LORE_HALF.py, LORE_HALF.pw, LORE_HALF.ph); }
    else if (lo) { ctx.fillStyle = lin(ctx, sx, 0, sx - LORE_HALF.pw, 0, `rgba(50,20,20,${a})`, [Math.min(0.98, 0.15 - reach * 0.8), `rgba(50,20,20,${a})`], 'rgba(50,20,20,0)'); ctx.fillRect(sx - LORE_HALF.pw, LORE_HALF.top + LORE_HALF.py, LORE_HALF.pw, LORE_HALF.ph); }
    loreLeaf(loreHalf(lo, true), loreHalf(hi, false), p, sx, !lo, forward ? 1 : -1);
  }
  if (b.page && !T1) loreInk(ctx, 'rgba(60,20,20,.5)', 2, q => { q.moveTo(sx, LORE_HALF.top + 6); q.lineTo(sx, LORE_HALF.top + LORE_HALF.h - 6); });
  if (!T1 && b.page === LORE_LAST && loreAll()) drawLoreParty();
  if (!T1 && upright && b.page > 0 && b.page < LORE_LAST && b.sel >= 0) { // on an upright phone the chosen photo stands out and its story is underneath
    const s = lorePhotoSpot(b.sel), id = ROUTE[b.page - 1]; ctx.save(); ctx.translate(s.x, s.y); ctx.scale(1.07, 1.07); ctx.shadowColor = GOLD; ctx.shadowBlur = 30 * renderScale; box(ctx, GOLD, -124, -146, 248, 292, 8); ctx.shadowBlur = 0; const key = id + b.sel + renderScale; if (!b.pick || b.pick.key !== key) b.pick = { key, art: loreBake(260, 300, g => { g.translate(130, 150); paintLorePhoto(g, RELICS[id][b.sel], loreFound[id][b.sel]); }) }; ctx.drawImage(b.pick.art, -130, -150, 260, 300); ctx.restore();
  }
  ctx.restore();

  const up = b.lifts.reduce((m, l) => Math.max(m, l.out && b.sel >= 0 ? 0 : l.k), 0); if (up > 0) box(ctx, `rgba(26,8,24,${0.62 * up})`, 0, 0, W, H);
  for (const l of b.lifts) {
    if (!l.art) l.art = loreBake(1220, 740, g => paintLoreLift(g, l)); const e = still ? 1 : 1 - Math.pow(1 - l.k, 3), s = lorePhotoSpot(l.i), z = 0.2 + 0.8 * e;
    ctx.save(); ctx.globalAlpha = Math.min(1, l.k * (l.out ? 1.4 : 3)); ctx.translate(s.x + (W / 2 - s.x) * e, s.y + (466 - s.y) * e); ctx.rotate(s.rot * (1 - e) - 0.008 * e); ctx.scale(z, z); ctx.drawImage(l.art, -610, -370, 1220, 740); ctx.restore();
  }
  const chevron = d => () => { ctx.strokeStyle = '#fff'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-7 * d, -15); ctx.lineTo(9 * d, 0); ctx.lineTo(-7 * d, 15); ctx.stroke(); };
  const looking = b.sel >= 0 && !upright, by = looking ? 480 : 900;
  if (b.page > 0) loreButton(looking ? 84 : 54, by, 40, chevron(-1)); if (b.page < LORE_LAST) loreButton(looking ? W - 84 : W - 54, by, 40, chevron(1));
  loreButton(1548, 54, 36, () => { ctx.strokeStyle = '#fff'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-11, -11); ctx.lineTo(11, 11); ctx.moveTo(11, -11); ctx.lineTo(-11, 11); ctx.stroke(); });
  const touch = isTouchUI(), how = !b.page ? (touch ? 'Tap the book to open it' : '\u2192 open the book   \u2022   SPACE close') : looking ? (touch ? 'Tap the photo to put it back' : '\u2190 \u2192 more photos   \u2022   SPACE put it back') : b.page === LORE_LAST ? (touch ? '' : '\u2190 back   \u2022   SPACE close') : touch ? 'Tap a photo to look closer' : '\u2190 \u2192 turn the page   \u2022   \u2193 look closer   \u2022   SPACE close';
  if (how && !upright) { ctx.font = '600 25px ' + FB; const w = ctx.measureText(how).width + 56; box(ctx, 'rgba(26,16,48,.82)', W / 2 - w / 2, 910, w, 44, 22); loreWords(ctx, how, W / 2, 940, 25, CREAM); }

  // quiet work between page turns: get the next pages ready, let old ones go
  if (T1 || b.lifts.some(l => l.k < 1) || rise > 0) return;
  for (const [n, right] of [[b.page + 1, false], [b.page + 1, true], [b.page - 1, true], [b.page - 1, false]]) if (n >= 0 && n <= LORE_LAST && !(n === 0 && !right) && !b.halves.has(n + (right ? 'R' : 'L'))) { loreHalf(n, right); return; }
  for (const [key, c] of b.halves) if (Math.abs(parseInt(key, 10) - b.page) > 1) { freeCanvas(c); b.halves.delete(key); }
}
function drawLoreParty() { // the live part of the secret page
  const t = reducedMotion ? 0 : loreBook.party;
  ctx.save(); ctx.translate(W / 2 - LORE_HALF.pw + 345, LORE_HALF.top + LORE_HALF.py + 364); paintLorePiper(ctx, t); ctx.restore();
  if (reducedMotion) return;
  // the mouse runs its course again, stops for the grass, and leaves
  const lap = t % 620, x = lap < 200 ? lap * 4.1 : lap < 330 ? 820 : 820 + (lap - 330) * 4.6, y = LORE_HALF.top + LORE_HALF.h - 40; if (x < 1420) { const run = lap < 200 || lap >= 330; for (let i = 0; i < 9; i++) line(ctx, i % 2 ? '#4fae4c' : '#2f8449', 4, 1010 + i * 6, y + 20, 1006 + i * 7.4, y - 4 - (i * 5 % 14)); ctx.save(); ctx.translate(110 + x, y + (run ? -Math.abs(Math.sin(lap * 0.32)) * 7 : 0)); ctx.scale(1.35, 1.35); putSprite(ctx, sprite('lore-mouse', 64, 64, LORE_ART.mouse), 0, 0); ctx.restore(); }
  if (t < 520) { const r = seeded(31); for (let i = 0; i < 70; i++) { const x0 = r() * W, sp = 3 + r() * 3.4, d = r() * 160, w = 8 + r() * 8, yy = (t - d) * sp - 30, c = ['#c41230', '#ffd24d', '#ffffff', '#3fae6a', '#58b4ea'][i % 5]; if (t < d || yy > H + 20) continue; ctx.save(); ctx.translate(x0 + Math.sin(t * 0.04 + i) * 26, yy); ctx.rotate(t * 0.05 + i); ctx.scale(1, Math.cos(t * 0.13 + i)); box(ctx, c, -w / 2, -w / 3, w, w * 0.66, 1); ctx.restore(); } }
}
