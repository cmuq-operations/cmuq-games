// ============================================================
// SILICON VALLEY — three acts, one very long afternoon at Moffett Field
//   1  sunny lawns and the Mission-style CMU-SV campus (Building 23)
//   2  inside Hangar One: a dim, ribbed vault with an airship at its moorings
//   3  golden hour: the robot yard, the great wind tunnel, fog on the hills, Dudley
// ============================================================
const SVX = { door: 52 * T, out: 104 * T, lab0: 65 * T, lab1: 75 * T, inlet: 121 * T, outlet: 143 * T, arena: 145 * T, screen: 152.5 * T };
const svState = { cover: 1, mode: 0, clock: 0, turn: 0, quiz: -1, base: 0, lean: 1, line: 0, lineT: 0, flee: 0, finals: 0, begun: 0, dir: -1 }; // numbers only
function svAct(x) { return gameState === 'title' || x < SVX.door ? 1 : x < SVX.out ? 2 : 3; }
function svHere(g) { const m = g.getTransform(); return m.e / m.a + camera.x; } // world x of a live painter's origin
function svMix(a, b, k) { // blend two hex colours
  const p = parseInt(a.slice(1), 16), q = parseInt(b.slice(1), 16), c = s => Math.round(((p >> s) & 255) * (1 - k) + ((q >> s) & 255) * k);
  return '#' + ((1 << 24) | (c(16) << 16) | (c(8) << 8) | c(0)).toString(16).slice(1);
}
function svText(g, text, x, y, size, color, font = FD, align = 'center', max) {
  g.font = (font === FB ? '600 ' : '') + size + 'px ' + font; g.textAlign = align; g.fillStyle = color; g.fillText(text, x, y, max); g.textAlign = 'left';
}
function svAdd(g, fn) { g.save(); g.globalCompositeOperation = 'screen'; fn(); g.restore(); } // light, laid over what is there

// Scenery belongs to one act. Layers of the other acts are kept empty, and the next act is painted a slice at a time before it is seen.
function svActLayer(act, f, y0, h, paint) { paint.act = act; return { f, y0, h, paint }; }
function svStage(x0) {
  const cam = -x0, near = 900, seen = { 1: cam < SVX.door, 2: gameState !== 'title' && cam + W > SVX.door && cam < SVX.out, 3: gameState !== 'title' && cam + W > SVX.out };
  const soon = { 1: false, 2: !seen[2] && cam + W + near > SVX.door && cam < SVX.door, 3: !seen[3] && cam + W + near > SVX.out };
  for (const l of scene.layers) {
    const L = l.img, act = L && L.paint.act;
    if (!act) continue;
    if (L.full === undefined) { L.full = L.w; L.kept = L.slices; L.none = new Map(); }
    if (seen[act]) { L.w = L.full; L.slices = L.kept; continue; }
    if (soon[act] && sliceBudget > 0 && gameState !== 'title') { // paint ahead, one slice a frame
      const at = l.f * (act === 2 ? SVX.door - W : SVX.out - W), first = Math.floor(at / SLICE), last = Math.min(Math.ceil(L.full / SLICE) - 1, Math.floor((at + W) / SLICE));
      L.w = L.full; L.slices = L.kept;
      for (let i = last; i >= first; i--) if (!L.slices.has(i)) { sliceBudget--; paintSlice(L, i); break; }
      L.slices = L.none; L.w = 0;
    } else if (L.kept.size && !soon[act]) { for (const c of L.kept.values()) freeCanvas(c); L.kept.clear(); L.slices = L.none; L.w = 0; }
    else { L.slices = L.none; L.w = 0; }
  }
}

// ------------------------------------------------------------
// ACT 1 — the lawns
// ------------------------------------------------------------
function hangarOne(g, x, y, s) { // Hangar One, the giant airship hangar beside the CMU-SV campus, in three-quarter view
  g.save(); g.translate(x, y); g.scale(s, s);
  const barrel = () => { g.beginPath(); g.moveTo(-40, 0); g.lineTo(-40, -206); g.bezierCurveTo(90, -204, 270, -176, 396, -148); g.bezierCurveTo(424, -120, 434, -58, 436, 0); g.closePath(); };
  barrel(); g.fillStyle = lin(g, 0, -206, 0, 0, '#eef4f5', '#c3d2da', '#8aa2b3', '#5e788b'); g.fill();
  g.save(); barrel(); g.clip();
  for (let i = 1; i < 14; i++) { const k = i / 14; g.strokeStyle = i % 2 ? 'rgba(60,88,110,.42)' : 'rgba(255,255,255,.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-40, -206 * (1 - k * k)); g.quadraticCurveTo(220, -190 * (1 - k * k), 440, -146 * (1 - k * k)); g.stroke(); }
  for (let i = 0; i < 15; i++) { const px = 66 + i * 26 - i * i * 0.28; g.strokeStyle = 'rgba(60,88,110,.45)'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(px - 60, -214 + i * 4.4); g.quadraticCurveTo(px + 6, -120 + i * 2, px + 14, 0); g.stroke(); }
  g.fillStyle = 'rgba(30,62,88,.65)'; for (const yy of [-58, -112]) for (let i = 0; i < 15; i++) g.fillRect(106 + i * 21, yy + i * (yy < -80 ? 2.4 : 1.2), 11, 9);
  g.restore();
  const arch = (w, h, dx = 0) => { g.beginPath(); g.moveTo(dx - w, 0); g.bezierCurveTo(dx - w * 0.98, -h * 0.62, dx - w * 0.62, -h, dx, -h); g.bezierCurveTo(dx + w * 0.62, -h, dx + w * 0.98, -h * 0.62, dx + w, 0); g.closePath(); };
  arch(126, 212, -30); g.fillStyle = lin(g, -156, 0, 96, 0, '#5f7a90', '#b3c5d0', '#e6eef0'); g.fill();
  arch(108, 192, -30); g.fillStyle = lin(g, -138, 0, 78, 0, '#48637a', '#8ea8ba', '#cfdde3', '#738ea0'); g.fill();
  g.save(); arch(108, 192, -30); g.clip();
  for (let i = -5; i <= 5; i++) { g.strokeStyle = 'rgba(40,64,84,.5)'; g.lineWidth = i ? 2 : 5; g.beginPath(); g.moveTo(-30 + i * 24, 0); g.quadraticCurveTo(-30 + i * 22, -120, -30 + i * 7, -194); g.stroke(); }
  for (let i = 1; i < 9; i++) { g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-140, -i * 21); g.quadraticCurveTo(-30, -i * 21 - 9, 80, -i * 21); g.stroke(); }
  g.restore();
  box(g, 'rgba(50,75,95,.5)', -158, -5, 596, 5);
  g.restore();
}
function radioDish(g, x, y, s) { // the big radio telescope on its hill
  g.save(); g.translate(x, y); g.scale(s, s);
  line(g, '#5d717f', 4, -22, 0, 0, -46, 22, 0); line(g, '#5d717f', 3, -12, -18, 12, -18); line(g, '#5d717f', 2, -17, -8, 9, -30);
  g.rotate(-0.5);
  g.fillStyle = lin(g, -50, -90, 50, -40, '#f4f8f8', '#8ea5b4'); g.beginPath(); g.moveTo(-54, -66); g.quadraticCurveTo(0, -8, 54, -66); g.quadraticCurveTo(0, -50, -54, -66); g.fill();
  g.strokeStyle = 'rgba(70,95,112,.5)'; g.lineWidth = 1.4; for (const k of [-30, -12, 12, 30]) { g.beginPath(); g.moveTo(k * 1.2, -60); g.quadraticCurveTo(k * 0.8, -44, k * 0.2, -38); g.stroke(); }
  line(g, '#5d717f', 2.4, -34, -58, 0, -96, 34, -58); disc(g, '#44586a', 0, -96, 4);
  g.restore();
}
function hooverTower(g, x, y, s) {
  g.save(); g.translate(x, y); g.scale(s, s);
  box(g, lin(g, -20, 0, 20, 0, '#c4a67c', '#f3e0bb'), -20, -170, 40, 170);
  for (let i = -1; i <= 1; i++) for (let j = 0; j < 7; j++) box(g, 'rgba(90,72,56,.5)', i * 11 - 2, -150 + j * 20, 4, 12);
  box(g, '#dcc49a', -25, -176, 50, 8); box(g, '#ead6ae', -15, -200, 30, 26); for (let i = -1; i <= 1; i++) box(g, 'rgba(90,72,56,.5)', i * 9 - 2.5, -194, 5, 15);
  g.fillStyle = '#b5512f'; g.beginPath(); g.arc(0, -198, 17, Math.PI, 0); g.fill(); line(g, '#7a5738', 2, 0, -214, 0, -230);
  g.restore();
}
function ringCampus(g, x, y, s) { // the glass doughnut
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = lin(g, 0, -44, 0, 6, '#d6ebf0', '#5d95ab'); g.beginPath(); g.ellipse(0, -16, 210, 30, 0, 0, TAU); g.fill();
  for (let i = 0; i < 3; i++) { g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 3; g.beginPath(); g.ellipse(0, -22 + i * 11, 210 - i * 2, 27, 0, 0.02 * Math.PI, 0.98 * Math.PI); g.stroke(); }
  g.fillStyle = '#6fa65a'; g.beginPath(); g.ellipse(0, -27, 160, 15, 0, 0, TAU); g.fill();
  const r = seeded(4); for (let i = 0; i < 26; i++) disc(g, r() > 0.5 ? '#4f8a48' : '#83b765', (r() - 0.5) * 290, -32 + (r() - 0.5) * 8, 9, 7);
  g.restore();
}
function glassOffice(g, x, y, w, h, tint, seed, name) {
  box(g, lin(g, x, y - h, x + w, y, '#dcebf0', tint, '#4d8199'), x, y - h, w, h, 5);
  g.save(); roundPath(g, x, y - h, w, h, 5); g.clip();
  for (let i = 1; i * 20 < h; i++) box(g, 'rgba(255,255,255,.6)', x, y - h + i * 20, w, 3);
  for (let i = 1; i * 24 < w; i++) box(g, 'rgba(30,75,100,.28)', x + i * 24, y - h, 2, h);
  g.globalAlpha = 0.28; poly(g, '#fff', x + w * 0.16, y - h, x + w * 0.4, y - h, x + w * 0.14, y, x - w * 0.1, y); g.globalAlpha = 1;
  g.restore();
  if (name) { g.font = '19px ' + FD; const tw = g.measureText(name).width + 22, cx = x + w / 2 - Math.max(0, tw - w) / 2; box(g, '#17405c', cx - tw / 2, y - h - 26, tw, 27, 5); svText(g, name, cx, y - h - 6, 19, '#eafaff'); } // a long name overhangs to the left
}
function svTile(g, x, y, w, h, over = 14) { // clay-tile roof, barrel tiles catching the light
  poly(g, lin(g, 0, y - h, 0, y, '#e8855a', '#c65a36', '#96381f'), x - over, y, x + over * 1.4, y - h, x + w - over * 1.4, y - h, x + w + over, y);
  g.save(); g.beginPath(); g.moveTo(x - over, y); g.lineTo(x + over * 1.4, y - h); g.lineTo(x + w - over * 1.4, y - h); g.lineTo(x + w + over, y); g.closePath(); g.clip();
  const mid = x + w / 2;
  for (let i = 0; i * 9 < w + over * 2; i++) { const bx = x - over + 4 + i * 9, tx = mid + (bx - mid) * (w - over * 2.8) / (w + over * 2); line(g, 'rgba(105,32,14,.5)', 2, tx, y - h, bx, y); line(g, 'rgba(255,196,150,.45)', 1.4, tx + 2.5, y - h, bx + 3, y); }
  for (let j = 1; j < 4; j++) line(g, 'rgba(105,32,14,.3)', 1.5, x - over, y - h * j / 4, x + w + over, y - h * j / 4);
  g.restore();
  for (let i = 0; i * 9 < w + over * 2; i++) disc(g, '#8a3219', x - over + 5 + i * 9, y, 3.6, 3);
  box(g, '#f0a070', x + over * 1.4 - 3, y - h - 3, w - over * 2.8 + 6, 5, 2.5);
  poly(g, 'rgba(70,40,40,.28)', x - 4, y + 2, x + w + 4, y + 2, x + w + 4, y + 11, x - 4, y + 8);
}
function svArch(g, x, y, w, h, glass = true) { // round-headed opening with depth on the shaded side
  const p = (d, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(x - w / 2 + d, y); g.lineTo(x - w / 2 + d, y - h + w / 2); g.arc(x, y - h + w / 2, w / 2 - d, Math.PI, 0); g.lineTo(x + w / 2 - d, y); g.closePath(); g.fill(); };
  p(-3.5, '#d9c39c'); p(0, '#7d6a60'); g.save(); g.beginPath(); g.rect(x - w / 2 + 4, y - h - 4, w, h + 4); g.clip(); p(2, glass ? lin(g, 0, y - h, 0, y, '#6f98ad', '#35566d') : lin(g, 0, y - h, 0, y, '#5b4a50', '#3d3340')); g.restore();
  if (glass) { line(g, 'rgba(255,250,235,.8)', 2, x, y - h + 3, x, y); line(g, 'rgba(255,250,235,.8)', 2, x - w / 2 + 3, y - h * 0.45, x + w / 2 - 3, y - h * 0.45); g.globalAlpha = 0.28; poly(g, '#fff', x - w * 0.2, y - h * 0.8, x + w * 0.1, y - h * 0.9, x - w * 0.12, y - 4, x - w * 0.36, y - 4); g.globalAlpha = 1; }
}
function missionCampus(g, x, y) { // CMU Silicon Valley, Building 23: cream stucco, clay tiles, a deep arcade and a bell tower
  const wall = (a, b, w) => lin(g, a, b, a + w, b, '#d9c4a0', '#f3e4c5', '#fff6e2');
  // long wings behind the arcade
  for (const m of [0, 1]) {
    const wx = x + m * 470; box(g, wall(wx, 0, 280), wx, y - 178, 280, 178);
    for (let i = 0; i < 5; i++) { const ax = wx + 36 + i * 52; svArch(g, ax, y - 112, 24, 42); box(g, '#7b8f5b', ax - 21, y - 150, 6, 38, 1); box(g, '#8da26a', ax + 15, y - 150, 6, 38, 1); }
    svTile(g, wx, y - 178, 280, 40);
    svTile(g, wx + 4, y - 84, 272, 16, 9); // lean-to roof of the arcade
    box(g, 'rgba(70,52,60,.55)', wx + 6, y - 82, 268, 82);
    for (let i = 0; i < 6; i++) svArch(g, wx + 30 + i * 44, y, 32, 66, false);
    g.fillStyle = wall(wx, 0, 280); for (let i = 0; i <= 6; i++) { box(g, g.fillStyle, wx + 4 + i * 44, y - 78, 9, 78, 2); box(g, 'rgba(120,95,70,.35)', wx + 4 + i * 44, y - 78, 3, 78); }
  }
  // entrance pavilion with a carved surround
  box(g, wall(x + 270, 0, 210), x + 268, y - 224, 214, 224); box(g, 'rgba(120,95,70,.22)', x + 268, y - 224, 14, 224); svTile(g, x + 268, y - 224, 214, 40);
  box(g, '#e4cfa6', x + 330, y - 118, 90, 118, 3); for (const m of [334, 408]) { box(g, '#f8ebcd', x + m, y - 108, 9, 108, 2); disc(g, '#e4cfa6', x + m + 4.5, y - 124, 6); }
  svArch(g, x + 375, y, 58, 100); g.fillStyle = '#f8ebcd'; g.beginPath(); g.moveTo(x + 326, y - 118); g.quadraticCurveTo(x + 375, y - 162, x + 424, y - 118); g.fill(); disc(g, '#6f98ad', x + 375, y - 131, 9, 7);
  box(g, '#7a0b1f', x + 288, y - 206, 174, 42, 6); box(g, lin(g, 0, y - 206, 0, y - 168, '#d81f3e', '#a80f29'), x + 288, y - 208, 174, 40, 6); svText(g, 'CMU-SV', x + 375, y - 178, 29, '#ffffff');
  svText(g, '23', x + 306, y - 128, 21, '#8a6a4a'); svText(g, '23', x + 444, y - 128, 21, '#8a6a4a');
  // bell tower
  const tx = x + 505; box(g, wall(tx, 0, 82), tx, y - 330, 82, 160); box(g, 'rgba(120,95,70,.25)', tx, y - 330, 10, 160); box(g, '#ecd9b4', tx - 6, y - 268, 94, 8, 2);
  for (const m of [24, 58]) svArch(g, tx + m, y - 272, 22, 46, false); disc(g, '#c9962e', tx + 24, y - 292, 6, 7); disc(g, '#c9962e', tx + 58, y - 292, 6, 7); svArch(g, tx + 41, y - 196, 18, 40);
  svTile(g, tx, y - 330, 82, 36, 9); line(g, '#5c4a3a', 3, tx + 41, y - 366, tx + 41, y - 392); poly(g, '#c41230', tx + 42, y - 392, tx + 74, y - 384, tx + 42, y - 374);
  // bougainvillea climbing the corner
  const r = seeded(31); for (let i = 0; i < 90; i++) { const a = r(), bx = x + 6 + r() * 44 * (1 - a * 0.4), by = y - a * 150; disc(g, r() > 0.4 ? '#d8397f' : r() > 0.4 ? '#f06ba4' : '#4c7a3c', bx, by, 4 + r() * 4, 3.4 + r() * 3); }
}
function solarTree(g, x, y, s) {
  line(g, '#6b8391', 8 * s, x, y, x, y - 74 * s); line(g, '#c7d6dc', 3 * s, x + 2 * s, y, x + 2 * s, y - 74 * s);
  for (const [dx, dy, k] of [[-10, 0, 1], [30, -34, 0.7]]) {
    const q = (a, b) => [x + dx * s + a * s * k, y + dy * s + b * s * k];
    poly(g, lin(g, x - 50 * s, 0, x + 50 * s, 0, '#234a72', '#4c86b6'), ...q(-54, -62), ...q(42, -100), ...q(56, -86), ...q(-40, -48));
    for (let i = 1; i < 5; i++) line(g, 'rgba(160,215,250,.7)', 1.4, ...q(-54 + i * 19, -62 - i * 7.6), ...q(-40 + i * 19, -48 - i * 7.6)); line(g, 'rgba(160,215,250,.7)', 1.4, ...q(-47, -55), ...q(49, -93)); line(g, '#eafaff', 2.4, ...q(-54, -62), ...q(42, -100));
  }
}
function svBillboard(g, x, y, w, h, legs, bg, ink, big, small, icon) { // start-ups with more poster than product
  for (const m of [-w * 0.32, w * 0.32]) { box(g, '#5d6f7a', x + m - 5, y, 10, legs, 2); box(g, '#94a7b1', x + m + 1, y, 3, legs); }
  box(g, '#2c4152', x - w / 2 - 6, y - h - 6, w + 12, h + 12, 6); box(g, bg, x - w / 2, y - h, w, h, 3);
  g.save(); g.beginPath(); g.rect(x - w / 2, y - h, w, h); g.clip(); g.globalAlpha = 0.14; poly(g, '#fff', x - w * 0.1, y - h, x + w * 0.3, y - h, x, y, x - w * 0.4, y); g.globalAlpha = 1; if (icon) icon(); g.restore();
  const room = w * (icon ? 0.66 : 0.9); g.font = h * 0.36 + 'px ' + FD; const fit = Math.min(1, room / g.measureText(big).width); // a long name is set smaller, not squashed
  svText(g, big, x + (icon ? w * 0.13 : 0), y - h * (0.42 + 0.05 * fit), h * 0.36 * fit, ink, FD, 'center', room); svText(g, small, x + (icon ? w * 0.13 : 0), y - h * 0.17, h * 0.2, ink, FB, 'center', w * (icon ? 0.68 : 0.92));
  box(g, '#3d5364', x - w / 2 - 6, y + 4, w + 12, 7, 2); for (let i = 0; i < 4; i++) { const lx = x - w * 0.36 + i * w * 0.24; line(g, '#3d5364', 3, lx, y + 6, lx, y + 18); }
}
function cypress(g, x, y, h, dark = '#234f3c', mid = '#3b7550') {
  const p = (w, c, dx) => { g.fillStyle = c; g.beginPath(); g.moveTo(x + dx, y - h); g.bezierCurveTo(x + dx + w * 1.1, y - h * 0.55, x + dx + w, y - h * 0.1, x + dx, y); g.bezierCurveTo(x + dx - w, y - h * 0.1, x + dx - w * 1.1, y - h * 0.55, x + dx, y - h); g.fill(); };
  p(h * 0.11, dark, 0); p(h * 0.066, mid, h * 0.025); const r = seeded(i32(x) + 3); for (let i = 0; i < 16; i++) { const k = 0.12 + r() * 0.75; line(g, 'rgba(150,205,120,.4)', 2, x + (r() - 0.3) * h * 0.1, y - h * k, x + (r() - 0.2) * h * 0.1, y - h * k - 12); }
}
function svPicnic(g, x, y) { // a stand-up meeting, seated
  for (const m of [-1, 1]) { line(g, '#6b4a33', 7, x + m * 34, y, x + m * 20, y - 46); }
  box(g, lin(g, 0, y - 52, 0, y - 42, '#c99561', '#8f6238'), x - 60, y - 52, 120, 10, 3); box(g, '#a87443', x - 78, y - 26, 156, 8, 3);
  poly(g, '#33485a', x - 30, y - 54, x - 6, y - 54, x - 2, y - 72, x - 26, y - 72); poly(g, '#8ff3f0', x - 28, y - 56, x - 9, y - 56, x - 5, y - 70, x - 24, y - 70); box(g, '#f4f4ee', x + 18, y - 64, 11, 12, 2); box(g, '#c41230', x + 18, y - 60, 11, 4);
}
function svBikes(g, x, y) {
  box(g, '#8296a2', x - 70, y - 30, 140, 5, 2); for (let i = 0; i < 4; i++) box(g, '#8296a2', x - 68 + i * 44, y - 30, 4, 30);
  [['#d8397f', -46], ['#2f9ec4', -2], ['#e9a72c', 42]].forEach(([c, dx]) => { const bx = x + dx; g.strokeStyle = '#33424e'; g.lineWidth = 3; for (const m of [-15, 15]) { g.beginPath(); g.arc(bx + m, y - 14, 12, 0, TAU); g.stroke(); } line(g, c, 4, bx - 15, y - 14, bx - 5, y - 34, bx + 9, y - 34, bx + 15, y - 14); line(g, c, 4, bx - 5, y - 34, bx + 1, y - 14, bx + 9, y - 34); line(g, '#33424e', 4, bx - 11, y - 38, bx - 1, y - 38); line(g, '#33424e', 3, bx + 9, y - 34, bx + 7, y - 44, bx + 14, y - 45); });
}
function svLamp(g, x, y, flag) {
  box(g, '#3b5260', x - 9, y - 8, 18, 8, 2); box(g, lin(g, x - 4, 0, x + 4, 0, '#3b5260', '#8ba3b0'), x - 3.5, y - 236, 7, 230, 2); line(g, '#3b5260', 5, x, y - 232, x + 30, y - 244); box(g, '#3b5260', x + 18, y - 250, 34, 8, 4); box(g, '#fff4c4', x + 22, y - 243, 26, 4, 2);
  if (flag) { box(g, '#a80f29', x - 44, y - 206, 38, 88, 2); box(g, lin(g, x - 44, 0, x - 6, 0, '#c41230', '#e03a52'), x - 44, y - 206, 38, 84, 2); g.save(); g.translate(x - 25, y - 164); g.rotate(-Math.PI / 2); svText(g, flag, 0, 7, 18, '#fff', FD, 'center', 74); g.restore(); }
}
function i32(x) { return Math.floor(Math.abs(x)) + 1; }
function airship(x, y, s, t) {
  const body = sprite('svBlimp', 330, 150, g => {
    for (const m of [-1, 1]) poly(g, m < 0 ? '#c41230' : '#8e0c22', -112, m * 6, -158, m * 46, -128, m * 46, -84, m * 20);
    g.fillStyle = lin(g, 0, -42, 0, 42, '#ffffff', '#cfdce4', '#6d8799'); g.beginPath(); g.moveTo(-142, 0); g.bezierCurveTo(-100, -44, 60, -58, 142, 0); g.bezierCurveTo(60, 58, -100, 44, -142, 0); g.fill();
    g.strokeStyle = 'rgba(40,70,95,.55)'; g.lineWidth = 2; g.stroke(); g.save(); g.clip(); g.strokeStyle = 'rgba(60,92,116,.35)'; g.lineWidth = 1.6; for (const k of [-24, -9, 9, 24]) { g.beginPath(); g.moveTo(-142, 0); g.quadraticCurveTo(0, k * 2.1, 142, 0); g.stroke(); } g.restore();
    svText(g, 'CARNEGIE MELLON', 2, 9, 27, '#b50f2b', FD, 'center', 190); box(g, '#41586a', -6, 40, 54, 15, 6); for (let i = 0; i < 4; i++) box(g, '#d8f1fa', i * 12, 44, 8, 5);
  });
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(-0.03); putSprite(ctx, body, 0, 0);
  ctx.globalAlpha = 0.5; disc(ctx, '#dfe8ec', -66, 40, 2.5, 13 * Math.abs(Math.sin(t * 0.6)) + 2); ctx.restore();
}
function drone(x, y, t, s = 0.8) { // a courier in the distance
  const body = sprite('svCourier', 70, 60, g => { line(g, '#2c4456', 3.4, -21, -8, 21, -8); for (const m of [-20, 20]) box(g, '#2c4456', m - 3, -13, 6, 8, 2); box(g, '#eef4f6', -10, -13, 20, 11, 5); box(g, '#2c4456', -5, -10, 10, 4, 2); box(g, '#c98d4e', -9, 1, 18, 14, 2); box(g, '#e9c08a', -2, 1, 4, 14); line(g, '#2c4456', 1.5, -7, -2, -7, 2, 7, -2, 7, 2); });
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(Math.sin(t * 0.05) * 0.08); putSprite(ctx, body, 0, 0);
  ctx.globalAlpha = 0.6; for (const m of [-20, 20]) disc(ctx, '#5c7687', m, -14, 14 * Math.abs(Math.cos(t * 0.9)) + 3, 2); ctx.restore();
}
function svSidewalkBot(x, y, t) { // a delivery robot that has the right of way and knows it
  const bot = sprite('svBot', 80, 90, g => { for (const m of [-16, 0, 16]) { disc(g, '#24343f', m, 26, 8); disc(g, '#9fb4bf', m, 26, 3); } box(g, lin(g, 0, -4, 0, 22, '#ffffff', '#b9c9d2'), -26, -4, 52, 26, 8); box(g, '#33485a', -24, -8, 48, 7, 3); box(g, '#1c2c38', 8, 4, 16, 10, 4); disc(g, '#7df5e0', 13, 9, 2.4); disc(g, '#7df5e0', 19, 9, 2.4); paw(g, -12, 8, 0.6, '#c41230'); line(g, '#5d717f', 2, -20, -8, -20, -40); poly(g, '#f28a2c', -20, -40, -2, -34, -20, -28); });
  putSprite(ctx, bot, x, y - 34 + Math.abs(Math.sin(t * 0.2)) * 1.2);
}
function svOwl(g, t) { // burrowing owls really do nest at Moffett Field; this one ducks when Scotty comes close
  const d = Math.abs(player.x + 24 - svHere(g)), up = Math.max(0, Math.min(1, (d - 90) / 110)), turn = Math.sin(t * 0.013) > 0.2 ? 3 : -3;
  disc(g, '#7a5a36', 0, 6, 30, 8); g.translate(0, 26 - up * 22);
  putSprite(g, sprite('svOwl', 44, 60, q => { disc(q, '#8a6238', 0, 6, 13, 18); disc(q, '#f3e4c8', 0, 10, 8, 13); for (let i = 0; i < 6; i++) disc(q, '#a67a4a', -4 + (i % 3) * 4, 6 + Math.floor(i / 3) * 6, 1.6); disc(q, '#9a7044', 0, -12, 13, 11); for (const m of [-1, 1]) line(q, '#c9c0a8', 3, m * 2, 22, m * 5, 28); }), 0, -14);
  for (const m of [-1, 1]) { disc(g, '#f6e9cf', m * 5.4 + turn * 0.4, -27, 5.6); disc(g, '#ffce3a', m * 5.4 + turn * 0.4, -27, 4); disc(g, '#1c1018', m * 5.4 + turn * 0.6, -27, t % 190 < 8 ? 0.5 : 2.2); } poly(g, '#d9a441', turn * 0.5 - 2, -25, turn * 0.5 + 2, -25, turn * 0.5, -20);
}
function svSprinkler(g, t) {
  box(g, '#33485a', -4, -12, 8, 14, 2); disc(g, '#8fa6b3', 0, -13, 5, 3); if (!t) return;
  const a = Math.sin(t * 0.02) * 0.9; g.globalAlpha = 0.75; for (let i = 1; i < 15; i++) { const k = i / 14, w = ((t * 0.05 + i * 0.37) % 1) * 0.06; disc(g, '#dff6ff', Math.sin(a) * k * 105, -14 - Math.sin((k + w) * Math.PI) * 58 + k * 14, 2.6 - k); } g.globalAlpha = 1;
}

// ------------------------------------------------------------
// ACT 2 — inside Hangar One
// ------------------------------------------------------------
const SV_VP = { x: 1300, y: 606 };
function svRib(u, s) { // a point on the hangar's cross-section (u 0..1, foot to crown to foot), seen from inside at depth s
  const a = Math.PI * u; return [SV_VP.x - Math.cos(a) * 960 * s, SV_VP.y + (226 - Math.pow(Math.sin(a), 0.7) * 1010) * s];
}
function svVault(g) { // looking down the length of the building
  const N = 13, S = i => 1.62 * Math.pow(0.795, i), ribPath = (s, step = 0.025) => { g.beginPath(); for (let u = 0; u <= 1.0001; u += step) g.lineTo(...svRib(u, s)); };
  const quad = (u0, u1, s0, s1, fill) => { const a = svRib(u0, s0), b = svRib(u1, s0), c = svRib(u1, s1), d = svRib(u0, s1); poly(g, fill, ...a, ...b, ...c, ...d); };
  box(g, '#0c1826', -20, 0, 3000, 900);
  for (let i = 0; i < N; i++) { ribPath(S(i)); g.closePath(); g.fillStyle = svMix('#152a40', '#7fa3b8', Math.pow(i / N, 1.25)); g.fill(); }
  // skin between the ribs: panels, seams and three bands of windows
  for (let i = 0; i < N - 1; i++) {
    const a = S(i), b = S(i + 1), k = i / N;
    g.strokeStyle = `rgba(${k > 0.5 ? '230,240,240' : '120,165,195'},${0.1 + k * 0.12})`; g.lineWidth = Math.max(0.8, 2.4 * a); g.beginPath(); for (let j = 1; j < 26; j++) { g.moveTo(...svRib(j / 26, a)); g.lineTo(...svRib(j / 26, b)); } g.stroke();
    for (const [u0, u1] of [[0.115, 0.15], [0.2, 0.235], [0.3, 0.33]]) for (let w = 0; w < 3; w++) {
      const s0 = a * Math.pow(b / a, 0.1 + w * 0.3), s1 = a * Math.pow(b / a, 0.32 + w * 0.3);
      quad(u0, u1, s0, s1, `rgba(150,205,232,${0.42 + k * 0.3})`); quad(1 - u0, 1 - u1, s0, s1, `rgba(255,226,160,${0.8 + k * 0.15})`);
    }
  }
  // ribs: lattice trusses, dark up close and lost in haze far away
  for (let i = 0; i < N; i++) {
    const s = S(i), k = i / N, dark = svMix('#07111c', '#5d8298', Math.pow(k, 0.9)), lit = svMix('#5f86a0', '#d6e6ea', k), in2 = s * 0.945;
    g.strokeStyle = dark; g.lineWidth = Math.max(1, 11 * s); ribPath(s); g.stroke(); g.lineWidth = Math.max(0.8, 6 * s); ribPath(in2); g.stroke();
    g.lineWidth = Math.max(0.6, 3.4 * s); g.beginPath(); const z = i > 8 ? 40 : 76; for (let j = 0; j <= z; j++) g.lineTo(...svRib(j / z, j % 2 ? s * 0.995 : in2)); g.stroke();
    g.strokeStyle = lit; g.globalAlpha = 0.55; g.lineWidth = Math.max(0.6, 1.8 * s); ribPath(in2 * 0.996); g.stroke(); g.globalAlpha = 1;
  }
  // floor: polished concrete running away to the far doors
  const L = svRib(0, 1.7), R = svRib(1, 1.7), l = svRib(0, 0.07), r = svRib(1, 0.07);
  poly(g, lin(g, 0, SV_VP.y + 14, 0, 900, '#c8bf9f', '#4d6d80', '#1b3246', '#12263a'), ...l, ...r, ...R, 4000, 900, -1400, 900, ...L);
  for (let j = -6; j <= 6; j++) line(g, 'rgba(190,220,235,.13)', 2, SV_VP.x + j * 160 * 0.08, SV_VP.y + 226 * 0.08, SV_VP.x + j * 160 * 1.7, SV_VP.y + 226 * 1.7);
  for (let i = 0; i < N; i++) { const y = SV_VP.y + 226 * S(i), hw = 960 * S(i); line(g, 'rgba(190,220,235,.12)', 2, SV_VP.x - hw, y, SV_VP.x + hw, y); }
  // the far doors stand open on the afternoon
  g.save(); ribPath(0.115); g.closePath(); g.clip(); box(g, lin(g, 0, SV_VP.y - 90, 0, SV_VP.y + 26, '#ffe3a0', '#fff6d8', '#ffd98c'), SV_VP.x - 130, SV_VP.y - 130, 260, 170); g.restore();
  for (const m of [-1, 1]) { g.fillStyle = '#54758a'; g.beginPath(); g.moveTo(SV_VP.x + m * 112, SV_VP.y + 26); g.lineTo(SV_VP.x + m * 44, SV_VP.y + 26); g.quadraticCurveTo(SV_VP.x + m * 42, SV_VP.y - 50, SV_VP.x + m * 22, SV_VP.y - 84); g.quadraticCurveTo(SV_VP.x + m * 86, SV_VP.y - 66, SV_VP.x + m * 112, SV_VP.y + 26); g.fill(); }
  svAdd(g, () => {
    g.fillStyle = lin(g, 0, SV_VP.y + 20, 0, 860, 'rgba(255,224,150,.75)', 'rgba(255,214,130,.0)'); poly(g, g.fillStyle, SV_VP.x - 40, SV_VP.y + 22, SV_VP.x + 40, SV_VP.y + 22, SV_VP.x + 250, 860, SV_VP.x - 250, 860);
    g.fillStyle = rad(g, SV_VP.x, SV_VP.y - 30, 420, 'rgba(255,226,160,.7)', 'rgba(255,205,130,.16)', 'rgba(255,205,130,0)'); g.fillRect(SV_VP.x - 420, SV_VP.y - 450, 840, 840);
    for (let i = 1; i < 8; i++) { const a = svRib(0.7, S(i)), b = svRib(0.665, S(i) * 0.93), s = S(i), fx = SV_VP.x - 560 * s, fy = SV_VP.y + 226 * s; poly(g, lin(g, ...a, fx, fy, `rgba(255,222,150,${0.24 - i * 0.018})`, 'rgba(255,214,140,.02)'), ...a, ...b, fx + 150 * s, fy, fx - 130 * s, fy); }
  });
  // small life far away, for scale
  for (const [dx, s, c] of [[-300, 0.42, '#35546a'], [250, 0.36, '#456779'], [-150, 0.26, '#587c8e']]) { const x = SV_VP.x + dx * s * 1.6, y = SV_VP.y + 226 * s; g.save(); g.translate(x, y); g.scale(s, s); box(g, c, -70, -46, 90, 38, 6); box(g, c, 20, -34, 34, 26, 5); for (const m of [-46, 0, 38]) disc(g, '#22394a', m, -6, 10); line(g, c, 7, -40, -46, 30, -130, 44, -126); g.restore(); }
}
function svAirshipHull(g, cx, cy) { // S.S. Good Dog, at her moorings
  const L = 860, R = 196, prof = k => Math.pow(Math.max(0, 1 - Math.pow(Math.abs(k), 2.3)), 0.62), skin = () => { g.beginPath(); for (let i = -40; i <= 40; i++) g.lineTo(cx + i / 40 * L, cy - R * prof(i / 40)); for (let i = 40; i >= -40; i--) g.lineTo(cx + i / 40 * L, cy + R * prof(i / 40)); g.closePath(); };
  const fin = (y0, y1, dark) => { g.beginPath(); g.moveTo(cx - L * 0.6, cy + y0 * 0.72); g.lineTo(cx - L * 0.86, cy + y1); g.lineTo(cx - L * 1.02, cy + y1 * 0.98); g.lineTo(cx - L * 0.97, cy + y0 * 0.2); g.closePath(); g.fillStyle = tartanFill(g); g.fill(); g.fillStyle = dark ? 'rgba(10,14,34,.62)' : 'rgba(20,26,52,.36)'; g.fill(); g.strokeStyle = 'rgba(220,235,245,.5)'; g.lineWidth = 3; g.stroke(); };
  fin(-150, -300, false); fin(150, 262, true);
  skin(); g.fillStyle = lin(g, 0, cy - R, 0, cy + R, [0, '#c4d6e0'], [0.22, '#93adbe'], [0.55, '#587489'], [0.82, '#2f485d'], [1, '#3d5a70']); g.fill();
  g.save(); g.clip();
  for (let i = -9; i <= 9; i++) { const k = i / 10, h = R * prof(k); g.strokeStyle = 'rgba(16,34,52,.38)'; g.lineWidth = 3; g.beginPath(); g.ellipse(cx + k * L, cy, 26 * (1 - Math.abs(k) * 0.4), h, 0, -Math.PI / 2, Math.PI / 2); g.stroke(); g.strokeStyle = 'rgba(235,245,250,.2)'; g.lineWidth = 2; g.beginPath(); g.ellipse(cx + k * L + 4, cy, 26 * (1 - Math.abs(k) * 0.4), h, 0, -Math.PI / 2, Math.PI / 2); g.stroke(); }
  for (const f of [-0.82, -0.52, -0.2, 0.14, 0.46, 0.76]) { g.strokeStyle = f < 0 ? 'rgba(240,248,250,.28)' : 'rgba(12,28,44,.36)'; g.lineWidth = 2.4; g.beginPath(); for (let i = -40; i <= 40; i++) g.lineTo(cx + i / 40 * L, cy + R * f * prof(i / 40)); g.stroke(); }
  g.globalAlpha = 0.9; g.beginPath(); for (let i = -40; i <= 40; i++) g.lineTo(cx + i / 40 * L, cy + R * 0.3 * prof(i / 40)); for (let i = 40; i >= -40; i--) g.lineTo(cx + i / 40 * L, cy + R * 0.4 * prof(i / 40)); g.fillStyle = '#a3152f'; g.fill(); g.globalAlpha = 1;
  svAdd(g, () => { for (let i = 0; i < 6; i++) { const x = cx - 620 + i * 230; g.fillStyle = 'rgba(255,226,160,.13)'; poly(g, g.fillStyle, x, cy - R, x + 78, cy - R, x + 24, cy + R * 0.3, x - 54, cy + R * 0.3); } });
  g.restore();
  g.globalAlpha = 0.92; svText(g, 'S.S. GOOD DOG', cx + 40, cy + 14, 82, '#13293d', FD, 'center', 760); g.globalAlpha = 1; paw(g, cx - 420, cy - 26, 2.6, 'rgba(19,41,61,.85)');
  // gondola and engine cars
  box(g, '#1c3042', cx - 30, cy + R - 14, 250, 52, 22); box(g, '#33506a', cx - 26, cy + R - 12, 242, 16, 8); for (let i = 0; i < 8; i++) box(g, '#ffdf9a', cx - 8 + i * 27, cy + R + 8, 18, 13, 3);
  for (const m of [-330, 400]) { line(g, '#22384b', 6, cx + m, cy + R * 0.8, cx + m, cy + R + 14); box(g, '#22384b', cx + m - 34, cy + R + 8, 68, 26, 13); disc(g, 'rgba(190,215,228,.35)', cx + m - 40, cy + R + 21, 5, 34); }
  line(g, '#1a2c3d', 14, cx + L + 74, 832, cx + L + 60, cy + 10); line(g, '#1a2c3d', 5, cx + L + 24, 832, cx + L + 64, cy + 70, cx + L + 118, 832); disc(g, '#7f2234', cx + L + 58, cy, 15); // mooring mast
  for (const [a, b] of [[-600, -690], [-300, -360], [-90, -40], [250, 330], [560, 640]]) { const y = cy + R * prof(a / L) * 0.94; line(g, 'rgba(205,222,232,.55)', 2.4, cx + a, y, cx + b, 800); box(g, '#22384b', cx + b - 16, 790, 32, 14, 3); }
}
function svHangarMid(g, w) { // the airship, scaffolds and stores halfway down the floor
  svAdd(g, () => { for (let i = 0; i < 7; i++) { const x = 1700 + i * 390; if (inView(g, x - 300, 700)) poly(g, lin(g, x, 0, x - 240, 800, 'rgba(255,224,160,.2)', 'rgba(255,214,140,.0)'), x, 0, x + 110, 0, x - 90, 830, x - 330, 830); } });
  if (inView(g, 2300, 2100)) svAirshipHull(g, 3230, 300);
  const r = seeded(63);
  for (const [x, lv] of [[2120, 4], [3560, 3]]) if (inView(g, x - 90, 200)) { // rolling scaffold
    for (const m of [-60, 60]) line(g, '#20384c', 6, x + m, 832, x + m, 832 - lv * 84);
    for (let i = 0; i <= lv; i++) { box(g, i === lv ? '#5f7f94' : '#33506a', x - 70, 832 - i * 84 - 5, 140, 7, 2); if (i < lv) { line(g, 'rgba(70,105,130,.8)', 3, x - 60, 832 - i * 84, x + 60, 832 - i * 84 - 84); line(g, 'rgba(70,105,130,.8)', 3, x + 60, 832 - i * 84, x - 60, 832 - i * 84 - 84); } }
  }
  for (let x = 1500; x < 4100; x += 150 + r() * 130) { // crates and drums
    const n = 1 + Math.floor(r() * 3), c = ['#2f4a5e', '#3c5264', '#4a4a58'][Math.floor(r() * 3)], h = 34 + r() * 26;
    if (!inView(g, x, 180)) { for (let i = 0; i < n; i++) r(); continue; }
    for (let i = 0; i < n; i++) { const bx = x + (i % 2) * 58 + r() * 6, by = 832 - (i > 1 ? h + 2 : 0); box(g, lin(g, bx, 0, bx + 54, 0, c, svMix(c, '#c9b98a', 0.25)), bx, by - h, 54, h, 3); line(g, 'rgba(10,22,34,.5)', 3, bx + 4, by - h + 5, bx + 50, by - 5); g.strokeStyle = 'rgba(190,212,224,.25)'; g.lineWidth = 2; g.strokeRect(bx + 2, by - h + 2, 50, h - 4); }
  }
  haze(g, w, 520, 860, alphaHex('#35566d', 0), alphaHex('#3f6479', 0.38));
}
function svRack(g, x, y, w, h, seed) { // a rack of yesterday's computers
  const r = seeded(seed); box(g, '#0c1722', x, y, w, h, 5); box(g, lin(g, x, 0, x + w, 0, '#1b2f41', '#2f4a60'), x + 3, y + 3, w - 6, h - 3, 4); box(g, '#101e2b', x + 9, y + 12, w - 18, h);
  for (let yy = y + 16; yy < y + h - 8; yy += 25) { box(g, svMix('#2a4256', '#3d5a70', r()), x + 11, yy, w - 22, 20, 2); box(g, 'rgba(255,255,255,.12)', x + 11, yy, w - 22, 2); for (let i = 0; i < 6; i++) box(g, 'rgba(8,16,26,.65)', x + 16 + i * 5, yy + 5, 3, 11); if (r() > 0.75) line(g, r() > 0.5 ? '#8c3344' : '#2f7f8a', 2.4, x + w - 24, yy + 10, x + w - 12, yy + 28, x + w - 20, yy + 46); }
}
function svLab(g) { // the start-up in stealth mode, tucked inside the crate stack
  const x = SVX.lab0, w = SVX.lab1 - SVX.lab0, y = 512, b = 832;
  box(g, lin(g, 0, y, 0, b, '#1a1440', '#3a2468', '#54307a'), x, y - 6, w, b - y + 6);
  for (let i = 0; i < 14; i++) box(g, 'rgba(255,255,255,.035)', x + i * 48, y, 22, b - y);
  const night = rad(g, x + 360, y + 120, 360, 'rgba(120,235,255,.34)', 'rgba(120,235,255,0)'); g.fillStyle = night; g.fillRect(x, y, w, b - y);
  for (let i = 0; i < 17; i++) { const lx = x + 20 + i * 38, ly = y + 22 + Math.sin(i * Math.PI / 4) * 9 + 6; if (i) line(g, '#120c2c', 2, lx - 38, y + 22 + Math.sin((i - 1) * Math.PI / 4) * 9 + 3, lx, ly - 4); const c = ['#ffd24d', '#ff7da8', '#7df5e0'][i % 3]; glow(g, lx, ly, 17, c, 0.55); disc(g, c, lx, ly, 4.4); } // party lights
  // whiteboard with the whole business plan
  const wx = x + 372, wy = y + 58; box(g, '#c9d4e4', wx - 6, wy - 6, 212, 134, 5); box(g, '#f6f9fc', wx, wy, 200, 122, 3);
  svText(g, 'THE PLAN', wx + 100, wy + 27, 22, '#c41230'); ['1. Stealth', '2. ???', '3. Biscuits'].forEach((s, i) => svText(g, s, wx + 18, wy + 54 + i * 25, 20, '#27405a', FB, 'left')); line(g, '#2f9e5b', 3, wx + 128, wy + 104, wx + 146, wy + 84, wx + 158, wy + 94, wx + 184, wy + 58); 
  // neon and desks
  svText(g, 'STEALTH', x + 246, y + 104, 46, 'rgba(125,245,224,.35)'); g.save(); g.shadowColor = '#4df0d8'; g.shadowBlur = 22; svText(g, 'STEALTH', x + 246, y + 103, 45, '#c8fff6'); svText(g, 'MODE', x + 246, y + 140, 32, '#ffd1e3'); g.restore();
  for (const dx of [170, 330, 505]) { box(g, '#0f0a26', x + dx - 62, b - 66, 124, 8, 3); line(g, '#0f0a26', 5, x + dx - 54, b, x + dx - 54, b - 60); line(g, '#0f0a26', 5, x + dx + 54, b, x + dx + 54, b - 60); box(g, '#0f0a26', x + dx - 42, b - 124, 72, 48, 4); box(g, lin(g, 0, b - 120, 0, b - 80, '#1f5f7a', '#0f3348'), x + dx - 38, b - 120, 64, 40, 2); for (let i = 0; i < 4; i++) box(g, ['#7df5e0', '#ffd24d', '#ff9fbf'][(i + dx) % 3], x + dx - 34 + (i % 2) * 6, b - 114 + i * 8, 20 + (i * 17 % 26), 3, 1); box(g, '#0f0a26', x + dx - 10, b - 78, 8, 14); }
  disc(g, '#ffd24d', x + 372, b - 75, 9, 7); disc(g, '#ffd24d', x + 379, b - 84, 6); poly(g, '#f28a2c', x + 384, b - 85, x + 391, b - 83, x + 384, b - 81); // the senior engineer
  for (let i = 0; i < 3; i++) { box(g, '#d9b98a', x + 548, b - 74 - i * 7, 44, 6, 1); box(g, '#a87443', x + 548, b - 69 - i * 7, 44, 1.5); }
}
function svHangarNear(g) { // world-scale fittings behind the action
  const a = SVX.door, z = SVX.out;
  // crane rail under the roof
  if (inView(g, a, z - a)) {
    for (let x = a + 40; x < z; x += 416) if (inView(g, x - 60, 160)) { // slim lattice posts
      box(g, '#0f2030', x - 13, 120, 26, 720); box(g, '#27435a', x - 13, 120, 5, 720); for (let y = 140; y < 830; y += 46) { line(g, '#3b5c74', 3, x - 9, y, x + 9, y + 23, x - 9, y + 46); }
      line(g, '#0f2030', 12, x - 70, 122, x, 196); line(g, '#0f2030', 12, x + 70, 122, x, 196);
      if (x > a + 60 && x < z - 60) { box(g, '#d8a62c', x - 13, 740, 26, 70); for (let i = 0; i < 3; i++) poly(g, '#1b2630', x - 13, 758 + i * 24, x + 13, 746 + i * 24, x + 13, 758 + i * 24, x - 13, 770 + i * 24); }
    }
    box(g, '#0a1622', a, 88, z - a, 36); box(g, '#2d4a60', a, 88, z - a, 6); box(g, '#1a2f41', a, 98, z - a, 14); for (let x = a + 20; x < z; x += 52) disc(g, '#3f6079', x, 105, 2.6);
  }
  for (const x of [a + 330, a + 980, a + 1800, a + 2560, a + 3000]) if (inView(g, x - 220, 440)) { // pendant lamps
    line(g, '#0a1622', 3, x, 122, x, 214); svAdd(g, () => { poly(g, lin(g, 0, 226, 0, 832, 'rgba(255,224,160,.34)', 'rgba(255,214,140,.03)'), x - 24, 232, x + 24, 232, x + 200, 832, x - 200, 832); disc(g, 'rgba(255,222,150,.16)', x, 834, 200, 16); });
    g.fillStyle = '#1b3042'; g.beginPath(); g.moveTo(x - 32, 234); g.quadraticCurveTo(x - 24, 206, x, 206); g.quadraticCurveTo(x + 24, 206, x + 32, 234); g.fill(); line(g, '#e0a92f', 3, x - 32, 234, x + 32, 234); disc(g, '#fff6d6', x, 236, 17, 6);
  }
  if (inView(g, SVX.lab0, 640)) svLab(g);
  for (const lx of [60.6 * T, 62.4 * T, 97.4 * T, 100 * T]) if (inView(g, lx, 10)) for (let y = 440; y < 830; y += 26) line(g, 'rgba(216,166,44,.4)', 3, lx, y, lx, y + 13); // the hoists' paths
  // yesterday's machine room, behind the crumbling racks
  const rx = 77.4 * T; if (inView(g, rx, 640)) {
    for (let i = 0; i < 7; i++) svRack(g, rx + i * 78, 470 + (i % 3) * 14, 74, 500, 40 + i);
    for (let i = 0; i < 7; i++) box(g, lin(g, 0, 470, 0, 640, 'rgba(8,18,30,.18)', 'rgba(8,18,30,.6)'), rx + i * 78, 470 + (i % 3) * 14, 74, 500, 5); // shade, so that the ledges in front stand clear
    box(g, '#0a1622', rx + 86, 404, 372, 58, 7); box(g, '#22384b', rx + 90, 408, 364, 50, 5); svText(g, 'LEGACY SYSTEMS', rx + 272, 434, 25, '#ffc861'); svText(g, 'It works. Nobody knows why.', rx + 272, 453, 16, '#b9d3e2', FB); for (const m of [120, 424]) line(g, '#0a1622', 4, rx + m, 404, rx + m, 124);
  }
  if (inView(g, a + 60, 260)) { const bx = a + 186; for (const m of [-84, 84]) line(g, '#0a1622', 4, bx + m, 124, bx + m, 284); box(g, '#0a1622', bx - 112, 280, 224, 118, 6); box(g, lin(g, 0, 284, 0, 394, '#2f5268', '#22384b'), bx - 106, 286, 212, 106, 4); svText(g, 'SAFETY FIRST', bx, 326, 29, '#ffd24d'); svText(g, 'Snacks a close second', bx, 355, 19, '#e6f2f6', FB); paw(g, bx, 377, 0.72, '#ff8c9e'); }
  // maintenance bay
  const mx = 87 * T; if (inView(g, mx, 560)) {
    box(g, '#33485c', mx + 250, 744, 92, 88, 5); for (let i = 0; i < 4; i++) { box(g, '#4b5a72', mx + 255, 750 + i * 19, 82, 15, 2); box(g, '#8398a8', mx + 284, 756 + i * 19, 24, 3, 1); } for (const m of [264, 328]) disc(g, '#101c28', mx + m, 832, 7);
    line(g, '#27435a', 6, mx + 392, 832, mx + 412, 756, mx + 450, 832); disc(g, '#27435a', mx + 414, 716, 45); disc(g, '#4a6b80', mx + 414, 716, 34); for (let i = 0; i < 9; i++) { const q = i / 9 * TAU; g.save(); g.translate(mx + 414, 716); g.rotate(q); box(g, '#5f8196', -7, -52, 14, 26, 3); for (let j = 0; j < 3; j++) box(g, '#1d3345', -8, -50 + j * 7, 16, 2.5); g.restore(); } disc(g, '#8ea9b8', mx + 414, 716, 11); // a radial engine on its stand
  }
  if (inView(g, 58 * T, 260)) { const bx = 59.9 * T; box(g, '#22384b', bx - 60, 700, 120, 132, 4); for (let j = 0; j < 3; j++) { box(g, '#3b5c74', bx - 56, 742 + j * 42, 112, 5); for (let i = 0; i < 4; i++) box(g, ['#a05a44', '#5f8196', '#c9a24a', '#4f7f6a'][(i + j) % 4], bx - 50 + i * 26, 742 + j * 42 - 20 - (i * 7 % 12), 20, 20 + (i * 7 % 12), 2); } }
}
function svDoorLeaf(g, x, m) { // one curved clamshell door, slid back on its rail. m: -1 opens towards the campus, 1 towards the yard
  if (!inView(g, x - 420, 840)) return;
  const warm = m > 0, leaf = () => { g.beginPath(); g.moveTo(x, -10); g.lineTo(x + m * 90, -10); g.bezierCurveTo(x + m * 230, 180, x + m * 300, 470, x + m * 306, 832); g.lineTo(x, 832); g.closePath(); };
  leaf(); g.fillStyle = m < 0 ? lin(g, x - 306, 0, x, 0, '#c9dbe3', '#8fa9b8', '#4d687c', '#22394c') : lin(g, x + 306, 0, x, 0, '#f0c9a0', '#b58b7c', '#5f5870', '#22304a'); g.fill();
  g.save(); leaf(); g.clip();
  for (let i = 1; i < 8; i++) { const k = i / 8; g.strokeStyle = 'rgba(16,34,50,.42)'; g.lineWidth = 5; g.beginPath(); g.moveTo(x + m * 90 * k, -10); g.bezierCurveTo(x + m * 230 * k, 180, x + m * 300 * k, 470, x + m * 306 * k, 832); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + m * (90 * k + 4), -10); g.bezierCurveTo(x + m * (230 * k + 4), 180, x + m * (300 * k + 4), 470, x + m * (306 * k + 4), 832); g.stroke(); }
  for (let y = 60; y < 830; y += 74) { g.strokeStyle = 'rgba(16,34,50,.3)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + m * 150, y + 8, x + m * 310, y + 34); g.stroke(); for (let i = 1; i < 12; i++) disc(g, 'rgba(255,255,255,.35)', x + m * i * 26, y + 7 + i * i * 0.2, 1.8); }
  g.restore();
  g.strokeStyle = warm ? '#ffe2b8' : '#f2fafb'; g.lineWidth = 4; g.beginPath(); g.moveTo(x + m * 90, -10); g.bezierCurveTo(x + m * 230, 180, x + m * 300, 470, x + m * 306, 832); g.stroke();
  disc(g, 'rgba(12,26,40,.8)', x + m * 150, 380, 62); disc(g, warm ? '#ffe2b8' : '#eaf6fa', x + m * 150, 380, 55); svText(g, '1', x + m * 150, 409, 84, '#22394c');
  // the frame of the building itself
  box(g, lin(g, x - 26, 0, x + 26, 0, '#0c1a28', '#3d5a70', '#14283a'), x - 26, -10, 52, 850); for (let y = 24; y < 830; y += 34) for (const q of [-17, 17]) disc(g, '#6f90a4', x + q, y, 3); for (let y = 640; y < 832; y += 48) poly(g, '#e0a92f', x - 26, y + 24, x + 26, y, x + 26, y + 24, x - 26, y + 48);
}
function svHangarLight() { // after Scotty: cool shade over everything indoors, sun through the doors, shafts from the windows
  const a = SVX.door - camera.x, z = SVX.out - camera.x, x0 = Math.max(0, a), x1 = Math.min(W, z);
  if (x1 <= x0) return;
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; box(ctx, '#cddaf2', x0, 0, x1 - x0, H); ctx.restore();
  const shaft = sprite('svShaft', 160, 300, g => { g.scale(1 / 3, 1 / 3); g.fillStyle = lin(g, 120, -450, -120, 450, 'rgba(255,226,160,.5)', 'rgba(255,214,140,.22)', 'rgba(255,214,140,0)'); g.beginPath(); g.moveTo(90, -450); g.lineTo(210, -450); g.lineTo(10, 450); g.lineTo(-230, 450); g.fill(); });
  ctx.save(); ctx.beginPath(); ctx.rect(x0, 0, x1 - x0, H); ctx.clip(); ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < 5; i++) { const x = SVX.door + 640 + i * 620 - camera.x; if (x > -240 && x < W + 240) { ctx.globalAlpha = 0.3 + Math.sin(frameCount * 0.008 + i * 2) * 0.08; putSprite(ctx, shaft, x, 430, 3); } }
  ctx.restore();
}
function svDoorLight(cam) { // daylight pouring in at both ends, behind the action
  const spill = sprite('svSpill', 155, 225, g => { g.scale(0.25, 0.25); g.fillStyle = lin(g, -310, 0, 310, 0, 'rgba(255,248,224,.85)', 'rgba(255,240,205,.28)', 'rgba(255,240,205,0)'); g.beginPath(); g.moveTo(-310, -450); g.lineTo(-250, -450); g.lineTo(310, 450); g.lineTo(-310, 450); g.fill(); });
  if (gameState === 'title') return;
  const a = SVX.door - cam, z = SVX.out - cam;
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = 0.8; if (a > -640 && a < W) putSprite(ctx, spill, a + 310, 430, 4);
  if (z > 0 && z < W + 640) { ctx.translate(z - 310, 430); ctx.scale(-1, 1); putSprite(ctx, spill, 0, 0, 4); } ctx.restore();
}
function svLabCover() { // the false front of the crate stack; it melts away once Scotty is inside
  const x = SVX.lab0 - camera.x, w = SVX.lab1 - SVX.lab0;
  if (x > W || x + w < 0 || svState.cover < 0.02) return;
  const front = sprite('svFront', 648, 330, g => {
    g.translate(-320, -160); const cols = [['#7d3a34', '#a4564a'], ['#2f5a6b', '#46808f'], ['#8a6a2c', '#b8924a']];
    for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const [d, c] = cols[(i + j * 2) % 3], bx = i * 320, by = j * 160; box(g, d, bx, by, 320, 160, 3); box(g, lin(g, 0, by, 0, by + 160, c, d), bx + 4, by + 4, 312, 152, 2); for (let k = 0; k < 19; k++) { box(g, 'rgba(0,0,0,.2)', bx + 12 + k * 16, by + 14, 6, 132); box(g, 'rgba(255,255,255,.1)', bx + 18 + k * 16, by + 14, 3, 132); } box(g, 'rgba(0,0,0,.35)', bx, by + 152, 320, 8); }
    box(g, 'rgba(20,20,30,.55)', 46, 40, 220, 74, 4); svText(g, 'LEGACY CODE', 156, 73, 31, '#f4e7cf'); svText(g, 'Do not open. Or run.', 156, 101, 20, '#f4e7cf', FB);
    box(g, 'rgba(20,20,30,.55)', 376, 206, 214, 74, 4); svText(g, 'NOTHING HERE', 483, 239, 30, '#f4e7cf'); svText(g, 'Honestly. Keep walking.', 483, 267, 18, '#f4e7cf', FB);
    g.fillStyle = lin(g, 560, 0, 640, 0, 'rgba(140,240,255,0)', 'rgba(140,240,255,.5)'); g.fillRect(560, 0, 80, 320); // light leaking round the open end
  });
  ctx.globalAlpha = svState.cover; putSprite(ctx, front, x + w / 2, 672 + 5); ctx.globalAlpha = 1;
}

// ------------------------------------------------------------
// ACT 3 — golden hour at the test yard
// ------------------------------------------------------------
function svDuskSky(g) {
  g.fillStyle = lin(g, 0, 0, 0, 700, [0, '#2b4a86'], [0.3, '#5f77b4'], [0.56, '#c493a9'], [0.78, '#f5b183'], [1, '#ffe0a6']); g.fillRect(0, 0, W + 4, H);
  skyGlow(g, 1240, 560, 820, '#ffc06a', 0.8); skyGlow(g, 1240, 560, 300, '#fff0c4', 0.95); disc(g, '#fffbe6', 1240, 548, 46);
  for (const [x, y, w, h, c, a] of [[340, 210, 420, 13, '#f3b7a8', 0.5], [820, 262, 520, 11, '#ffc9a0', 0.55], [1290, 190, 380, 10, '#f7bfae', 0.45], [180, 330, 360, 12, '#ffcfa4', 0.5], [980, 372, 460, 10, '#ffe0b0', 0.6], [620, 142, 300, 8, '#b9a3cf', 0.45]]) { streakCloud(g, x, y + 7, w * 0.96, h, '#8a6f9f', a * 0.5); streakCloud(g, x, y, w, h, c, a); }
}
function svFogBank(t, y, n, seed, x0, color, size) { // rolls in from the ocean, over the ridge, right on schedule
  const r = seeded(seed);
  for (let i = 0; i < n; i++) { const bx = r() * 2300, sp = 0.12 + r() * 0.22, w = (150 + r() * 190) * size, x = ((bx + x0 + t * sp) % 2300 + 2300) % 2300 - 350, d = ((x + 350) / 2300); streakCloud(ctx, x, y + r() * 34 + Math.sin(t * 0.005 + i) * 5 + d * 18, w, (20 + r() * 20) * size, color, 0.55 + r() * 0.3); }
}
function svFan(R) { // fifteen laminated-wood blades
  return sprite('svFan' + R, R * 2 + 8, R * 2 + 8, g => {
    for (let i = 0; i < 15; i++) { g.save(); g.rotate(i / 15 * TAU); g.fillStyle = lin(g, -R * 0.09, 0, R * 0.1, 0, '#1f3547', '#3f5d70', '#7d6a5c'); g.beginPath(); g.moveTo(-R * 0.045, -R * 0.24); g.quadraticCurveTo(-R * 0.12, -R * 0.62, -R * 0.075, -R * 0.965); g.lineTo(R * 0.07, -R * 0.985); g.quadraticCurveTo(R * 0.075, -R * 0.6, R * 0.05, -R * 0.24); g.closePath(); g.fill(); line(g, 'rgba(255,226,184,.75)', 2, R * 0.06, -R * 0.3, R * 0.068, -R * 0.95); box(g, '#e0a92f', -R * 0.08, -R * 0.965, R * 0.15, R * 0.04); g.restore(); }
    disc(g, '#1b2c3a', 0, 0, R * 0.27); disc(g, rad(g, -R * 0.08, -R * 0.1, R * 0.34, '#d5e2e8', '#7f98a6', '#33495a'), 0, 0, R * 0.24); for (let i = 0; i < 8; i++) disc(g, '#22333f', Math.cos(i * TAU / 8) * R * 0.185, Math.sin(i * TAU / 8) * R * 0.185, 2.6); disc(g, '#c41230', 0, 0, R * 0.07);
  });
}
const SV_FANS = [0, 1, 2, 3, 4, 5].map(i => [SVX.inlet + 238 + (i % 3) * 466, i < 3 ? 298 : 652]);
function svTunnelBack(g) { // the drive section: six fans in two rows of three
  const a = SVX.inlet, z = SVX.outlet; if (!inView(g, a, z - a)) return;
  box(g, lin(g, 0, 90, 0, 832, '#38586c', '#5f8597', '#486b7d', '#2a4557'), a, 84, z - a, 760);
  for (let x = a; x < z; x += 116.5) { line(g, 'rgba(14,32,46,.4)', 3, x, 100, x, 832); line(g, 'rgba(230,245,250,.16)', 2, x + 3, 100, x + 3, 832); for (let y = 126; y < 832; y += 44) disc(g, 'rgba(14,32,46,.35)', x + 9, y, 2.2); }
  for (const y of [120, 475, 826]) { box(g, 'rgba(14,32,46,.45)', a, y, z - a, 6); box(g, 'rgba(230,245,250,.16)', a, y + 6, z - a, 2); }
  for (const [x, y] of SV_FANS) { // openings, with the evening shining through from behind
    disc(g, '#1b303f', x, y, 178); disc(g, '#8fb0be', x - 2, y - 3, 172); disc(g, '#2a4557', x, y, 166); disc(g, rad(g, x + 30, y + 26, 200, '#f3fbf6', '#c4e4ea', '#86b3c4', '#4f7c92'), x, y, 158);
    for (let i = 0; i < 24; i++) disc(g, '#1b303f', x + Math.cos(i / 24 * TAU) * 172, y + Math.sin(i / 24 * TAU) * 172, 3);
  }
}
function svTunnelLive(x0, t) {
  const cam = -x0, a = SVX.inlet - cam, z = SVX.outlet - cam;
  if (a > W || z < 0) return;
  const fan = svFan(100), guard = sprite('svGuard', 350, 350, g => { g.strokeStyle = 'rgba(20,38,52,.85)'; g.lineWidth = 3; for (const r of [56, 92, 128]) { g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); } for (let i = 0; i < 8; i++) { g.save(); g.rotate(i / 8 * TAU + 0.2); box(g, '#1d3242', -5, -160, 10, 118, 2); box(g, 'rgba(190,220,232,.5)', 1, -158, 2.5, 114); g.restore(); } g.fillStyle = lin(g, -110, -110, 110, 110, 'rgba(255,255,255,.16)', 'rgba(255,255,255,0)', 'rgba(10,24,38,.3)'); g.beginPath(); g.arc(0, 0, 158, 0, TAU); g.fill(); });
  SV_FANS.forEach(([fx, fy], i) => {
    const x = fx - cam; if (x < -190 || x > W + 190) return;
    const q = t * (0.085 + (i % 3) * 0.006) + i; ctx.save(); ctx.translate(x, fy);
    ctx.globalAlpha = 0.9; ctx.rotate(q); putSprite(ctx, fan, 0, 0, 1.56); ctx.restore();
    putSprite(ctx, guard, x, fy);
  });
  // ribbons of test smoke, parting around whatever is in the way: steel, and Scotty
  ctx.save(); ctx.beginPath(); ctx.rect(Math.max(0, a), 84, Math.min(W, z) - Math.max(0, a), 760); ctx.clip(); ctx.lineCap = 'round';
  const px = player.x + 24 - cam, py = player.y + 24;
  for (let k = 0; k < 7; k++) {
    const y0 = 176 + k * 92; ctx.beginPath();
    for (let x = Math.max(-20, a - 20); x <= Math.min(W + 20, z + 20); x += 22) {
      let y = y0 + Math.sin(x * 0.011 + t * 0.05 + k * 1.7) * 7 + Math.sin(x * 0.004 + t * 0.02 + k) * 9;
      const dx = (x - px) / 90, dy = y - py; y += Math.exp(-dx * dx) * 58 * (dy < 0 ? -1 : 1) * Math.exp(-Math.abs(dy) / 90);
      for (const [c, top] of [[130.5, 6], [138, 6]]) { const bx = (x - (c * T - cam)) / 170, over = y - (top * T - 16); if (over > 0 && over < 260) y -= over * Math.exp(-bx * bx) * Math.exp(-over / 60); }
      ctx.lineTo(x, y);
    }
    ctx.setLineDash([190 + k * 23, 90 + (k * 37 % 80)]); ctx.lineDashOffset = t * 7 + k * 130;
    ctx.strokeStyle = 'rgba(214,244,255,.22)'; ctx.lineWidth = 9; ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 2.6; ctx.stroke();
  }
  ctx.setLineDash([]); ctx.restore();
}
function svTunnelFrame(g) { // cut-away shell, inlet lip and markings in front of the fans
  const a = SVX.inlet, z = SVX.outlet; if (!inView(g, a - 140, z - a + 280)) return;
  box(g, lin(g, 0, 40, 0, 122, '#f2c391', '#8d7f88', '#3c4d63', '#22364a'), a - 40, 44, z - a + 80, 78, 16); box(g, '#ffe8c4', a - 28, 46, z - a + 56, 5, 2.5);
  for (let x = a + 6; x < z; x += 78) { box(g, 'rgba(12,26,40,.5)', x, 60, 8, 60); disc(g, 'rgba(255,230,196,.55)', x + 24, 84, 3); disc(g, 'rgba(255,230,196,.55)', x + 54, 84, 3); }
  for (const [x, m] of [[a, -1], [z, 1]]) { // flared lips, like the bell of a trumpet
    g.fillStyle = lin(g, x - 60, 0, x + 60, 0, '#33495c', m < 0 ? '#ffd9ab' : '#8fa5b3', '#2a4054'); g.beginPath(); g.moveTo(x - m * 26, 118); g.lineTo(x + m * 12, 44); g.quadraticCurveTo(x + m * 92, 36, x + m * 118, 84); g.quadraticCurveTo(x + m * 82, 120, x + m * 44, 210); g.quadraticCurveTo(x + m * 26, 262, x + m * 22, 318); g.lineTo(x - m * 26, 318); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(12,26,40,.45)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + m * 60, 62); g.quadraticCurveTo(x + m * 16, 150, x + m * 4, 316); g.stroke(); for (let i = 0; i < 6; i++) disc(g, 'rgba(12,26,40,.45)', x + m * (74 - i * 13), 78 + i * i * 7 + i * 6, 3);
    box(g, lin(g, x - 14, 0, x + 14, 0, '#1b2e3f', '#5d7f92', '#1b2e3f'), x - 13, 318, 26, 514); for (let y = 334; y < 830; y += 34) disc(g, '#9fbac7', x, y, 2.8);
  }
  box(g, '#0f2030', a + 214, 128, 516, 92, 10); box(g, lin(g, 0, 128, 0, 220, '#22435a', '#16293a'), a + 218, 132, 508, 84, 8); box(g, '#ffd24d', a + 226, 136, 492, 3); svText(g, 'FULL-SCALE WIND TUNNEL', a + 472, 172, 34, '#ffe9b0', FD, 'center', 476); svText(g, 'The world\u2019s largest. Hold on to your scarf!', a + 472, 203, 22, '#dff4fa', FB, 'center', 476);
  // the test article, wired for science
  const bx = a + 1186, by = 214; line(g, '#16293a', 12, bx, 122, bx, by - 40); line(g, '#8fb0be', 3, bx + 3, 122, bx + 3, by - 40); disc(g, '#5d7a26', bx, by, 47); disc(g, rad(g, bx + 14, by - 18, 72, '#e9f58a', '#b7d63f', '#6f9426'), bx, by, 44); g.strokeStyle = '#f6fae2'; g.lineWidth = 4.5; g.beginPath(); g.arc(bx - 52, by, 46, -0.85, 0.85); g.stroke(); g.beginPath(); g.arc(bx + 52, by, 46, Math.PI - 0.85, Math.PI + 0.85); g.stroke();
  for (const [dx, dy] of [[-20, 14], [18, 22], [2, -8]]) disc(g, '#c41230', bx + dx, by + dy, 3.4); box(g, '#16293a', bx + 54, by - 26, 142, 46, 5); svText(g, 'TEST 9: BALL', bx + 125, by - 6, 17, '#ffd24d'); svText(g, 'Would fetch again', bx + 125, by + 12, 14, '#dff0f6', FB);
}
function svWindComplex(g, x, y, s) { // the tunnel building from outside: a mountain range of steel louvres
  g.save(); g.translate(x, y); g.scale(s, s);
  poly(g, lin(g, 0, -210, 0, 0, '#d9a68c', '#7a6a86'), 0, 0, 0, -190, 300, -210, 640, -196, 640, 0); poly(g, lin(g, 640, 0, 760, 0, '#6a6187', '#4c4a72'), 640, 0, 640, -196, 760, -150, 760, 0);
  box(g, '#3f3d63', 24, -168, 420, 168); for (let j = 0; j < 14; j++) box(g, j % 2 ? '#8f7f99' : '#caa196', 28, -164 + j * 11.8, 412, 7); for (let i = 0; i <= 6; i++) box(g, '#5a5479', 24 + i * 68, -172, 9, 172);
  for (let i = 0; i < 6; i++) { box(g, '#a98a92', 470 + i * 26, -176, 5, 176); } box(g, '#c9a08f', 80, -248, 240, 46, 6); box(g, '#5a5479', 80, -214, 240, 8); for (let i = 0; i < 7; i++) box(g, '#ffdf9a', 96 + i * 31, -238, 16, 10, 2);
  g.restore();
}
function svTimberHangar(g, x, y, s) { // Hangars Two and Three, the wooden twins across the airfield
  g.save(); g.translate(x, y); g.scale(s, s); const p = k => { g.beginPath(); g.moveTo(-150 * k, 0); g.bezierCurveTo(-146 * k, -90 * k, -92 * k, -150 * k, 0, -152 * k); g.bezierCurveTo(92 * k, -150 * k, 146 * k, -90 * k, 150 * k, 0); g.closePath(); };
  p(1); g.fillStyle = lin(g, -150, 0, 150, 0, '#6b5f86', '#a98391', '#e0a98c'); g.fill(); p(0.8); g.fillStyle = '#4a456c'; g.fill(); for (const m of [-1, 1]) { box(g, '#8d7488', m * 62 - 26, -110, 52, 110); } g.strokeStyle = 'rgba(255,220,180,.5)'; g.lineWidth = 3; p(1); g.stroke(); for (const m of [-1, 1]) box(g, '#7a6a86', m * 158 - 12, -168, 24, 168, 2);
  g.restore();
}
function svOak(g, x, y, s, seed) { leafTree(g, x, y, s, '#3d3a3f', '#6b6a40', '#c39a4c', seed); }
function svFence(g, x0, x1, y) {
  for (let x = x0; x < x1; x += 14) { line(g, 'rgba(70,62,84,.38)', 1.3, x, y - 104, x + 52, y - 4); line(g, 'rgba(70,62,84,.38)', 1.3, x + 52, y - 104, x, y - 4); }
  line(g, '#5a5270', 4, x0, y - 104, x1, y - 104); for (let x = x0; x <= x1; x += 128) { box(g, '#5a5270', x - 4, y - 118, 8, 118, 2); line(g, '#f1c79a', 1.6, x + 3, y - 116, x + 3, y); }
}
function svRobotArm(g, t) { // stacks cones all day; has questions about it
  const a = Math.sin(t * 0.016), b = Math.sin(t * 0.016 + 1.1), put = a > 0; box(g, '#3f4258', -34, -18, 68, 18, 4); disc(g, '#5d6078', 0, -20, 24, 14);
  g.save(); g.translate(0, -26); g.rotate(a * 0.5); box(g, '#33364c', -11, -92, 22, 96, 10); box(g, lin(g, -8, 0, 8, 0, '#e08a2c', '#ffc05c'), -8, -90, 16, 92, 8); g.translate(0, -86); g.rotate(1.35 + b * 0.35); disc(g, '#33364c', 0, 0, 13); box(g, '#33364c', -8, -76, 16, 78, 8); box(g, lin(g, -6, 0, 6, 0, '#e08a2c', '#ffc05c'), -6, -74, 12, 74, 6); g.translate(0, -76); g.rotate(0.55 - a * 0.5 - b * 0.35 + 1.2); line(g, '#33364c', 5, -9, 0, -9, 14); line(g, '#33364c', 5, 9, 0, 9, 14); box(g, '#33364c', -13, -4, 26, 7, 3); if (put) { g.translate(0, 34); poly(g, '#d9622c', -14, 10, 14, 10, 3, -24, -3, -24); poly(g, '#fff0dc', -9, -3, 9, -3, 6, -12, -6, -12); } g.restore();
  for (let i = 0; i < 3; i++) { const y = -i * 11; poly(g, '#d9622c', 98, y, 134, y, 119, y - 34, 113, y - 34); poly(g, '#fff0dc', 104, y - 13, 128, y - 13, 124, y - 21, 108, y - 21); }
}
function svRover(g, t) { // a planetary rover, enjoying Earth
  const k = Math.sin(t * 0.008) * 46; g.translate(k, 0); for (const m of [-34, 0, 34]) { disc(g, '#3a3650', m, -11, 11); g.save(); g.translate(m, -11); g.rotate(k * 0.09); for (let i = 0; i < 3; i++) { g.rotate(TAU / 3); line(g, '#a493a8', 2.4, 0, 0, 0, 8); } g.restore(); }
  line(g, '#6a627f', 4, -34, -12, -14, -28, 34, -12); box(g, lin(g, 0, -50, 0, -28, '#f5dcc0', '#a88f98'), -34, -50, 68, 22, 4); poly(g, '#3b3f70', -46, -52, 20, -62, 34, -54, -32, -46); line(g, '#8a7f98', 3.4, 26, -50, 26, -86); box(g, '#f5dcc0', 17, -98, 24, 13, 4); disc(g, '#2b2a44', 34, -92, 4); disc(g, '#7df5e0', 35, -92, 1.6);
}
function svRobodog(g, t) { // asleep on the charger. Beware anyway
  const br = Math.sin(t * 0.03) * 1.4; box(g, '#4a4560', -62, -6, 124, 7, 3); box(g, lin(g, 0, -34 - br, 0, -6, '#f0c33c', '#a87a1c'), -38, -30 - br, 70, 23 + br, 9); line(g, '#4a4560', 6, -30, -10, -46, -5); line(g, '#4a4560', 6, 26, -10, 44, -5); box(g, '#33304a', 28, -32 - br, 30, 18, 6); line(g, '#7df5e0', 2.4, 44, -24 - br, 52, -24 - br); line(g, '#4a4560', 3, -52, -2, -70, -2, -70, -40); box(g, '#4a4560', -80, -62, 20, 24, 3); box(g, t % 80 < 40 ? '#7dff9a' : '#2f6f4a', -75, -57, 10, 5, 2);
  for (let i = 0; i < 3; i++) { const q = ((t * 0.008 + i / 3) % 1); g.globalAlpha = Math.sin(q * Math.PI) * 0.9; svText(g, 'z', 56 + q * 26, -40 - q * 46, 15 + q * 9, '#fff3dc'); } g.globalAlpha = 1;
}
const SV_QUIZ = [ // three choices each; `ok` is the right one
  { q: '2 + 2 = ?', a: ['3', '4', '22'], ok: 1 }, { q: 'What is Scotty?', a: ['A cat', 'A duck', 'A dog'], ok: 2 }, { q: 'Water is\u2026', a: ['H2O', 'H2No', 'K9'], ok: 0 },
  { q: 'Read the syllabus?', a: ['Later', 'Yes!', 'The what?'], ok: 1 }, { q: 'Binary 10 is\u2026', a: ['Two', 'Ten', 'Toes'], ok: 0 }, { q: 'Best place to nap?', a: ['Exam', 'Lab', 'Home'], ok: 2 },
];
const SV_ZONE = ['#4db4ff', '#ffc93c', '#7ee08a'], svZoneX = i => SVX.arena - 16 + i * 432; // three floor zones of 432 px
function svScreen(g, t) { // the open-air lecture screen; during a quiz it shows the question
  const w = 760, h = 296, y = -628, S = svState, quiz = S.mode === 3 && gameState === 'bossFight' ? SV_QUIZ[S.quiz] : null;
  putSprite(g, sprite('svScreen', 830, 700, q => {
    q.translate(0, 320); for (const m of [-250, 250]) { box(q, lin(q, m - 12, 0, m + 12, 0, '#2a2742', '#7a6a8a', '#2a2742'), m - 12, y + h, 24, -y - h, 3); poly(q, '#2a2742', m - 46, 0, m + 46, 0, m + 20, -26, m - 20, -26); }
    box(q, '#1c1a30', -w / 2 - 14, y - 14, w + 28, h + 28, 14); box(q, '#f0b98c', -w / 2 - 6, y - 12, w + 12, 4, 2); box(q, lin(q, 0, y, 0, y + h, '#14304a', '#0d2136'), -w / 2, y, w, h, 6);
    for (let i = 0; i < 38; i++) box(q, 'rgba(255,255,255,.022)', -w / 2 + i * 20, y, 9, h); q.globalAlpha = 0.07; poly(q, '#fff', -120, y, 120, y, -60, y + h, -300, y + h); q.globalAlpha = 1;
  }), 0, -320);
  if (quiz) {
    label('POP QUIZ', 0, y + 46, 34, '#ff8fa0', { font: FD });
    { const left = Math.max(0, 1 - S.clock / svWindup()), low = S.clock > svWindup() - SV_REVEAL; box(g, 'rgba(255,255,255,.16)', -w / 2 + 16, y + 142, w - 32, 9, 4.5); if (left > 0.01) box(g, low ? '#ff4d5e' : '#8ff3b0', -w / 2 + 16, y + 142, (w - 32) * left, 9, 4.5); } /* time left */ label(quiz.q, 0, y + 120, 70, '#ffffff', { font: FD, max: w - 60 });
    quiz.a.forEach((a, i) => { const x = -w / 2 + 128 + i * 252, out = S.clock > svWindup() - SV_REVEAL && i !== quiz.ok; g.globalAlpha = out ? 0.45 : 1; box(g, SV_ZONE[i], x - 112, y + 160, 224, 118, 14); box(g, 'rgba(255,255,255,.28)', x - 104, y + 165, 208, 8, 4); disc(g, '#14304a', x - 76, y + 219, 27); label('ABC'[i], x - 76, y + 233, 38, SV_ZONE[i], { font: FD }); label(a, x + 32, y + 235, 46, '#14304a', { font: FD, max: 140 }); g.globalAlpha = 1; if (out) { line(g, '#ff4d5e', 9, x - 96, y + 176, x + 96, y + 264); line(g, '#ff4d5e', 9, x + 96, y + 176, x - 96, y + 264); } });
  } else if (gameState === 'bossFight' || gameState === 'bossDefeated') {
    const won = gameState === 'bossDefeated', n = boss ? boss.maxHP - Math.max(0, boss.hp) : 0; label(won ? 'CLASS DISMISSED' : boss && boss.phase === 2 ? 'FINALS WEEK' : 'TODAY: DODGING 101', 0, y + 124, 66, won ? '#8ff3b0' : boss && boss.phase === 2 ? '#ff9f7a' : '#8fe6ff', { font: FD, max: w - 60 });
    label(won ? 'Beautifully done.' : 'Lessons learned', 0, y + 178, 32, '#e6f4fa'); for (let i = 0; i < 4; i++) { disc(g, i < n || won ? '#ffd24d' : 'rgba(255,255,255,.16)', -108 + i * 72, y + 232, 24); if (i < n || won) paw(g, -108 + i * 72, y + 232, 1.1, '#7a4a10'); }
  } else { label('OFFICE HOURS', 0, y + 118, 76, '#8fe6ff', { font: FD }); label('Dudley is in. Bring questions.', 0, y + 176, 36, '#ffffff'); label('And a helmet.', 0, y + 230, 30, '#ffd98a'); }
}
function svYard(g) { // the world behind the action in act 3
  const z = SVX.out;
  if (inView(g, z, 1100)) {
    svFence(g, z + 310, SVX.inlet - 70, 832);
    const cx = z + 560; if (inView(g, cx - 40, 300)) { box(g, '#5d4a5e', cx, 700, 232, 132, 4); for (let i = 0; i < 15; i++) box(g, 'rgba(255,210,170,.16)', cx + 6 + i * 15, 706, 6, 122); box(g, '#2f2b46', cx + 20, 722, 192, 62, 4); svText(g, 'BEWARE OF THE', cx + 116, 746, 19, '#ffdca4'); svText(g, 'ROBODOG', cx + 116, 774, 29, '#ffb03c'); }
  }
  if (inView(g, SVX.outlet, 1500)) { // an open-air classroom
    svFence(g, SVX.outlet + 60, 10700, 832);
    for (let i = 0; i < 9; i++) { const x = SVX.arena + 60 + i * 148; if (Math.abs(x - SVX.screen - 250) < 60 || Math.abs(x - SVX.screen + 250) < 60) continue; line(g, '#4a4260', 5, x - 20, 832, x - 16, 792); line(g, '#4a4260', 5, x + 20, 832, x + 16, 792); box(g, '#a5604a', x - 24, 784, 48, 9, 4); box(g, '#a5604a', x - 28, 742, 9, 48, 4); box(g, '#d8a878', x + 2, 764, 36, 7, 3); line(g, '#4a4260', 4, x + 22, 770, x + 20, 788); }
  }
}

// ------------------------------------------------------------
// TERRAIN AND MACHINERY
// ------------------------------------------------------------
function svBoard(g, x0, x1, y, h, r, act) { // the ground here is, of course, silicon
  const [a, b, c, t1, t2] = [0, ['#31617d', '#214660', '#122a40', '#5fe3e6', '#ffd36b'], ['#263448', '#192537', '#0d1522', '#ffb347', '#6fb7d8'], ['#4b4668', '#332f4f', '#1b1a31', '#ff9f6b', '#8fe0d0']][act];
  box(g, lin(g, 0, y, 0, y + h - 40, a, b, c), x0, y, x1 - x0, h);
  for (let i = 0; i < (x1 - x0) / 40; i++) { // traces with solder pads
    const x = x0 + r() * (x1 - x0), yy = y + 44 + Math.floor(r() * Math.max(20, h - 70) / 17) * 17, col = r() > 0.35 ? t1 : t2, l = 26 + r() * 64, d = (r() > 0.5 ? 1 : -1) * 17;
    if (!inView(g, x - 20, 150)) continue;
    g.globalAlpha = 0.75; line(g, col, 2.4, x, yy, x + l, yy, x + l + 14, yy + d, x + l + 40, yy + d); glow(g, x, yy, 13, col, 0.6); disc(g, col, x, yy, 4); disc(g, c, x, yy, 1.7); disc(g, col, x + l + 40, yy + d, 3.4); g.globalAlpha = 1;
  }
  for (let x = x0 + 60; x < x1 - 70; x += 260 + r() * 160) { box(g, svMix(c, '#000000', 0.25), x, y + 58, 58, 36, 4); box(g, b, x + 5, y + 63, 48, 26, 3); for (let i = 0; i < 6; i++) { box(g, '#cfdbe2', x + 6 + i * 8.6, y + 53, 4, 6); box(g, '#cfdbe2', x + 6 + i * 8.6, y + 93, 4, 6); } }
}
function svCrates(g, x0, x1, y, r) { // stacked cargo boxes: solid, square and climbable
  const cols = [['#7d3a34', '#b05c4e'], ['#2a5262', '#4b8796'], ['#80612a', '#bd964c'], ['#4b4568', '#786f9a']];
  for (let yy = y, j = Math.floor(r() * 4); yy < GROUND_Y; yy += 128, j++) { const h = Math.min(128, GROUND_Y - yy), [d, c] = cols[j % 4]; box(g, d, x0, yy, x1 - x0, h, 3); box(g, lin(g, 0, yy, 0, yy + h, c, d), x0 + 4, yy + 4, x1 - x0 - 8, h - 9, 2); for (let x = x0 + 12; x < x1 - 14; x += 15) { box(g, 'rgba(0,0,0,.2)', x, yy + 14, 6, h - 28); box(g, 'rgba(255,255,255,.12)', x + 6, yy + 14, 2.5, h - 28); } for (const cx of [x0 + 2, x1 - 14]) box(g, svMix(d, '#000000', 0.25), cx, yy, 12, h); }
  box(g, lin(g, 0, y, 0, y + 12, '#ffe7b4', '#d9a03a'), x0, y, x1 - x0, 11, 4); for (let x = x0 + 8; x < x1 - 14; x += 32) poly(g, '#23313f', x, y + 11, x + 11, y + 2, x + 21, y + 2, x + 10, y + 11);
}
function svGround(g, x0, x1, y, r, h) {
  const raised = y < GROUND_Y, mid = (x0 + x1) / 2, zone = svAct(mid);
  g.save(); roundPath(g, x0, y, x1 - x0, h, raised && zone > 1 ? 4 : 12); g.clip();
  const parts = gameState === 'title' ? [[x0, x1, 1]] : [[x0, Math.min(x1, SVX.door), 1], [Math.max(x0, SVX.door), Math.min(x1, SVX.out), 2], [Math.max(x0, SVX.out), x1, 3]].filter(p => p[1] > p[0]);
  for (const [a, b, act] of parts) {
    const seed = seeded(i32(a) + 9); g.save(); g.beginPath(); g.rect(a, y - 4, b - a, h + 8); g.clip();
    if (raised && act > 1) svBoard(g, a, b, GROUND_Y, h - (GROUND_Y - y), seed, act); else svBoard(g, a, b, y, h, seed, act);
    if (raised && act === 2) svCrates(g, a, b, y, seed);
    else if (raised && act === 3) { // steel test blocks
      box(g, lin(g, a, 0, b, 0, '#31475a', '#6d8b9c', '#3b5366'), a, y, b - a, GROUND_Y - y); for (let yy = y + 26; yy < GROUND_Y; yy += 74) { box(g, 'rgba(10,24,38,.45)', a, yy, b - a, 4); box(g, 'rgba(235,248,252,.25)', a, yy + 4, b - a, 2); for (let x = a + 14; x < b; x += 33) disc(g, 'rgba(10,24,38,.45)', x, yy + 13, 2.8); }
      box(g, '#ffd24d', a + (b - a) / 2 - 27, y + 48, 54, 40, 4); svText(g, b - a > 150 ? 'No. 1' : 'No. 2', a + (b - a) / 2, y + 76, 21, '#22364a');
      box(g, lin(g, 0, y, 0, y + 13, '#f4fdff', '#7fc4d8'), a, y, b - a, 13, 3); for (let x = a + 6; x < b - 10; x += 30) poly(g, '#e0a92f', x, y + 20, x + 9, y + 13, x + 20, y + 13, x + 11, y + 20);
    } else if (act === 1) { box(g, lin(g, 0, y + 14, 0, y + 28, '#e8f0f0', '#93abb8'), a, y + 16, b - a, 10); box(g, 'rgba(5,20,35,.35)', a, y + 26, b - a, 5); }
    else if (act === 2) { // polished concrete with a painted guide line
      box(g, lin(g, 0, y, 0, y + 34, '#a9bfcc', '#6d8698', '#465c6e'), a, y, b - a, 32); box(g, '#f0f8fb', a, y, b - a, 5); box(g, '#e0a92f', a, y + 12, b - a, 6); for (let x = Math.ceil(a / 96) * 96; x < b; x += 96) box(g, 'rgba(12,26,40,.35)', x, y + 5, 3, 27); box(g, 'rgba(5,12,22,.5)', a, y + 32, b - a, 6);
    } else for (const [p, q, tunnel] of [[a, Math.min(b, SVX.inlet), 0], [Math.max(a, SVX.inlet), Math.min(b, SVX.outlet), 1], [Math.max(a, SVX.outlet), b, 0]]) if (q > p) {
      if (tunnel) { box(g, lin(g, 0, y, 0, y + 32, '#8fb0be', '#4a6a7c', '#2b4355'), p, y, q - p, 32); box(g, '#f4fdff', p, y, q - p, 5); for (let x = Math.ceil(p / 48) * 48; x < q; x += 48) { box(g, 'rgba(10,24,38,.5)', x, y + 5, 2.5, 27); disc(g, '#7df5e0', x + 24, y + 17, 3); } box(g, 'rgba(8,8,24,.5)', p, y + 32, q - p, 6); }
      else { box(g, lin(g, 0, y, 0, y + 34, '#8d8398', '#5c5570', '#454060'), p, y, q - p, 32); box(g, '#fff0d8', p, y, q - p, 5); for (let x = Math.ceil(p / 104) * 104; x < q - 30; x += 104) box(g, '#ffdca0', x, y + 15, 52, 5, 2); box(g, 'rgba(8,8,24,.5)', p, y + 32, q - p, 6); }
    }
    g.restore();
  }
  if (!raised || zone === 1) for (const [a, b] of [[x0, x0 + 26], [x1, x1 - 26]]) { g.fillStyle = lin(g, a, 0, b, 0, 'rgba(5,20,35,.55)', 'rgba(5,20,35,0)'); g.fillRect(Math.min(a, b), y + 5, 26, h); }
  g.restore();
  if (parts[0][2] === 1) { const end = parts[0][1]; g.save(); if (parts.length > 1) { g.beginPath(); g.rect(x0 - 20, y - 60, end - x0 - 4, h); g.clip(); } grassCap(g, x0, parts.length > 1 ? end + 20 : x1, y, r, 15, ['#2f8f4a', '#5cc255', '#a9ea6b']); g.restore(); }
  if (zone === 3 || parts.length > 1) for (let x = Math.max(x0, SVX.out) + 20; x < x1 - 12; x += 40 + r() * 120) if (parts[parts.length - 1][2] === 3 && !raised && (x < SVX.inlet - 20 || x > SVX.outlet + 20)) for (let i = 0; i < 5; i++) line(g, ['#c98f3f', '#e9bd63', '#8f6a3a'][i % 3], 2.2, x + i * 4, y + 3, x + i * 4 + (r() - 0.5) * 12, y - 6 - r() * 11); // dry summer grass in the cracks
}
const SV_CHIPS = ['CMU\u00b7SV', 'BARK\u00b7RAM', 'WOOF 64', '16 PAWS', 'FETCH\u00b7IO', 'GOOD BIT'];
function svPlatform(g, x0, x1, y, r) {
  const w = x1 - x0, cx = (x0 + x1) / 2, act = svAct(cx);
  if (act === 2) { // steel gantry
    if (y > 320 && w > 400) { // roof of the crate stack
      box(g, '#23313f', x0, y, w, 64, 4); box(g, lin(g, 0, y, 0, y + 64, '#5f7f94', '#2b4255'), x0 + 3, y + 3, w - 6, 56, 3); for (let x = x0 + 14; x < x1 - 30; x += 40) { line(g, 'rgba(10,22,34,.55)', 5, x, y + 54, x + 20, y + 20, x + 40, y + 54); }
    } else { for (const m of [x0 + 26, x1 - 26]) { line(g, '#0a1622', 4, m, y + 6, m, 124); disc(g, '#e0a92f', m, y + 2, 6); } box(g, '#23313f', x0, y, w, 64, 6); box(g, lin(g, 0, y, 0, y + 64, '#6d8ea3', '#304a5e'), x0 + 3, y + 3, w - 6, 57, 5); for (let x = x0 + 12; x < x1 - 22; x += 34) { line(g, '#1a2b3a', 5, x, y + 52, x + 17, y + 22, x + 34, y + 52); } }
    box(g, lin(g, 0, y, 0, y + 14, '#fff1c8', '#e0a92f'), x0, y, w, 13, 5); for (let x = x0 + 10; x < x1 - 20; x += 32) poly(g, '#23313f', x, y + 13, x + 11, y + 3, x + 21, y + 3, x + 10, y + 13); box(g, 'rgba(5,12,22,.4)', x0 + 3, y + 13, w - 6, 4); return;
  }
  if (act === 3) { // riveted test-rig beam
    for (const m of [x0 + 24, x1 - 24]) poly(g, '#3b3658', m - 9, y + 60, m + 9, y + 60, m + 5, y + 78, m - 5, y + 78);
    box(g, '#221f3c', x0 - 1, y, w + 2, 64, 8); box(g, lin(g, 0, y, 0, y + 64, '#8f7fa3', '#4d4670', '#332f52'), x0 + 2, y + 2, w - 4, 59, 7); for (let x = x0 + 20; x < x1 - 12; x += 22) disc(g, 'rgba(255,222,184,.5)', x, y + 53, 2.6);
    box(g, '#221f3c', cx - 48, y + 21, 96, 25, 5); svText(g, y < 400 ? 'STAFF ONLY' : 'RIG No. 4', cx, y + 39, 15, '#ffc98f'); box(g, lin(g, 0, y, 0, y + 13, '#fff3dc', '#ffb56b'), x0, y, w, 12, 6); box(g, 'rgba(12,8,30,.35)', x0 + 3, y + 12, w - 6, 3); return;
  }
  for (let x = x0 + 16; x < x1 - 8; x += 21) box(g, lin(g, 0, y + 60, 0, y + 78, '#fff0b0', '#c08a2e'), x, y + 58, 9, 18, 2);
  box(g, lin(g, 0, y, 0, y + 64, '#46708c', '#1c3a52', '#122a3e'), x0, y, w, 64, 11); g.strokeStyle = 'rgba(95,227,230,.8)'; g.lineWidth = 2; roundPath(g, x0 + 9, y + 20, w - 18, 36, 6); g.stroke(); glow(g, cx, y + 38, 60, '#5fe3e6', 0.35);
  box(g, '#0d2132', cx - 48, y + 26, 96, 24, 5); svText(g, SV_CHIPS[Math.floor(x0 / T) % SV_CHIPS.length], cx, y + 43, 15, '#8ff3f0');
  for (let i = 0; i < 3; i++) { if (w > 150) { line(g, 'rgba(95,227,230,.7)', 2, x0 + 18, y + 29 + i * 9, cx - 58 - i * 5, y + 29 + i * 9); line(g, 'rgba(255,211,107,.8)', 2, cx + 58 + i * 5, y + 29 + i * 9, x1 - 18, y + 29 + i * 9); } disc(g, i ? '#5fe3e6' : '#7dff9a', x0 + 17, y + 29 + i * 9, 2.6); disc(g, '#ffd36b', x1 - 17, y + 29 + i * 9, 2.6); }
  box(g, lin(g, 0, y, 0, y + 12, '#d8fbff', '#5fd6e6'), x0, y, w, 12, 6); box(g, 'rgba(5,20,35,.3)', x0 + 3, y + 11, w - 6, 3); g.strokeStyle = '#0c2234'; g.lineWidth = 3; roundPath(g, x0 - 0.5, y - 0.5, w + 1, 65, 11); g.stroke();
}
function svPit(g, w, t) {
  const act = svAct(svHere(g) + w / 2);
  if (act === 3) { // a floor fan, blowing straight up
    box(g, lin(g, 0, -20, 0, 128, '#0a1826', '#14354a'), -6, -24, w + 12, 160); box(g, '#cfe9f2', -6, -27, w + 12, 4); g.save(); g.translate(w / 2, 62); glow(g, 0, 26, 190, '#7fe6ff', 0.5);
    g.scale(1, 0.25); disc(g, '#0a1826', 0, 0, 158); disc(g, '#8fb0be', 0, 6, 152); disc(g, '#173246', 0, 0, 144); g.rotate(t * 0.21); putSprite(g, svFan(100), 0, 0, 1.4); g.restore();
    for (let i = 0; i < 9; i++) box(g, 'rgba(143,176,190,.55)', w * (i + 0.5) / 9 - 2, -4, 4, 16, 2); box(g, '#6f93a4', -6, 4, w + 12, 5); box(g, 'rgba(255,255,255,.4)', -6, 4, w + 12, 1.5); return;
  }
  const [deep, water, lip] = act === 1 ? ['#040d18', '#3fd4ec', '#ffffff'] : ['#050a12', '#49b8a4', '#ffd98a'];
  box(g, deep, -6, -24, w + 12, 152); box(g, alphaHex(lip, 0.8), -6, -27, w + 12, 4); box(g, lin(g, 0, -23, 0, 26, alphaHex(lip, 0.22), alphaHex(lip, 0)), -6, -23, w + 12, 50);
  if (act === 2) for (let i = 0; i < 4; i++) { const yy = 14 + i * 13; line(g, ['#7f2f3f', '#2f6f7a', '#8a6a2c', '#3f4a7a'][i], 5, -6, yy, w * 0.3, yy + 10 + i * 3, w * 0.7, yy + 8 - i * 2, w + 6, yy + 3); } // trunk cables
  for (let k = 0; k < 2; k++) { g.fillStyle = k ? lin(g, 0, 68, 0, 128, water, deep) : alphaHex(water, 0.5); g.beginPath(); g.moveTo(-6, 128); for (let i = 0; i <= w + 12; i += 12) g.lineTo(-6 + i, 68 + k * 9 + Math.sin(i * 0.05 + t * (0.05 + k * 0.02) + k * 2 + w) * 4); g.lineTo(w + 6, 128); g.fill(); }
  g.globalAlpha = 0.6; for (let i = 0; i < 3; i++) box(g, '#ffffff', (i * 57 + t * 0.4 + w) % w, 89 + i * 11, 20, 2, 1); g.globalAlpha = 1;
}
function svMover(g, w, t, m) {
  if (m.skin === 'car') { svCar(g, w, t, m); return; }
  if (m.skin === 'crane') { // a hoisted pallet
    const top = 104 - m.y, hook = Math.max(top + 26, -176), cx = w / 2; box(g, '#0a1622', cx - 40, top - 4, 80, 20, 5); box(g, '#e0a92f', cx - 36, top - 1, 72, 9, 3); for (const q of [-24, 24]) disc(g, '#8ea9b8', cx + q, top - 4, 7); if (hook > top + 30) { line(g, '#0a1622', 5, cx - 5, top + 14, cx - 5, hook - 8); line(g, '#0a1622', 5, cx + 5, top + 14, cx + 5, hook - 8); line(g, '#9fb8c6', 1.5, cx - 5, top + 14, cx - 5, hook - 8); }
    for (const q of [10, w - 10]) { line(g, '#0a1622', 5, cx, hook + 6, q, 4); line(g, '#c3d5de', 2, cx, hook + 6, q, 4); } box(g, '#0a1622', cx - 17, hook - 14, 34, 28, 7); box(g, '#ffc93c', cx - 13, hook - 10, 26, 20, 5); 
    putSprite(g, sprite('svPallet' + w, w + 12, 44, q => { q.translate(-w / 2, -14); box(q, '#0a1622', -3, -3, w + 6, 32, 7); box(q, lin(q, 0, 0, 0, 26, '#8a97a0', '#3f5464'), 0, 0, w, 26, 5); for (let x = 12; x < w - 14; x += 27) box(q, 'rgba(8,18,28,.5)', x, 13, 17, 8, 3); box(q, lin(q, 0, 0, 0, 10, '#fff4cf', '#ffc93c'), 0, 0, w, 10, 4); for (let x = 8; x < w - 18; x += 30) poly(q, '#1b2630', x, 10, x + 9, 1, x + 19, 1, x + 10, 10); }), w / 2, 14); return;
  }
  // a heavy-lift courier drone
  const tilt = Math.max(-0.03, Math.min(0.03, m.dx * 0.008)), s = Math.abs(Math.sin(t * 0.9)); g.translate(w / 2, 13); g.rotate(tilt); g.translate(-w / 2, -13);
  putSprite(g, sprite('svDrone' + w, w + 130, 110, q => {
    q.translate(-w / 2, -26); for (const [x, m2] of [[0, -1], [w, 1]]) { line(q, '#0f2230', 13, x - m2 * 6, 14, x + m2 * 38, 8); line(q, '#5d7f92', 6, x - m2 * 6, 13, x + m2 * 38, 7); box(q, '#0f2230', x + m2 * 38 - 9, -6, 18, 26, 5); box(q, '#e03a52', x + m2 * 38 - 6, -3, 12, 12, 3); }
    box(q, '#0f2230', -3, -3, w + 6, 32, 9); box(q, lin(q, 0, 0, 0, 26, '#3f6b88', '#1c3a52'), 0, 0, w, 26, 7); box(q, lin(q, 0, 0, 0, 10, '#ffffff', '#5fe0ee'), 0, 0, w, 10, 5); for (let x = 16; x < w - 12; x += 24) disc(q, '#8ff3f0', x, 18, 2.6);
    const c = w / 2; line(q, '#0f2230', 4, c - 34, 26, c - 30, 40); line(q, '#0f2230', 4, c + 34, 26, c + 30, 40); box(q, '#5d3a1e', c - 38, 36, 76, 42, 4); box(q, lin(q, 0, 38, 0, 76, '#e0ab6e', '#b27c42'), c - 35, 38, 70, 38, 3); box(q, 'rgba(255,240,205,.75)', c - 6, 38, 12, 38); paw(q, c - 21, 57, 0.62, '#7a4a22'); box(q, '#f8efe0', c + 12, 46, 18, 13, 1); for (let i = 0; i < 3; i++) box(q, '#5d3a1e', c + 14, 49 + i * 3, 13, 1.4);
  }), w / 2, 26);
  for (const x of [-38, w + 38]) { g.globalAlpha = 0.85; disc(g, 'rgba(15,34,48,.6)', x, -9, 30 * s + 8, 4); disc(g, 'rgba(235,250,255,.8)', x, -10, 30 * s + 6, 2); g.globalAlpha = 1; } disc(g, t % 50 < 25 ? '#ff5a5a' : '#7a1f2c', 9, 18, 3.4); disc(g, t % 50 < 25 ? '#2f7a4a' : '#7dff9a', w - 9, 18, 3.4);
}
function svCar(g, w, t, m) { // drives itself. Would like you to know that it passed its test, eventually
  const dir = Math.sin(TAU * (levelClock / m.period + m.phase)) >= 0 ? 1 : -1, roll = m.x / 21; g.save(); if (dir < 0) { g.translate(w, 0); g.scale(-1, 1); }
  putSprite(g, sprite('svCar', w + 60, 150, q => {
    q.translate(-w / 2, -66); disc(q, 'rgba(12,8,30,.35)', w / 2, 128, 112, 8);
    q.fillStyle = '#17273a'; q.beginPath(); q.moveTo(-14, 112); q.lineTo(-14, 72); q.quadraticCurveTo(-12, 56, 8, 52); q.lineTo(20, 14); q.lineTo(w - 26, 14); q.quadraticCurveTo(w - 4, 50, w + 8, 58); q.quadraticCurveTo(w + 20, 66, w + 18, 112); q.closePath(); q.fill();
    q.fillStyle = lin(q, 0, 14, 0, 112, '#ff8f6b', '#e2553f', '#a82f38'); q.beginPath(); q.moveTo(-10, 108); q.lineTo(-10, 74); q.quadraticCurveTo(-8, 60, 11, 56); q.lineTo(23, 18); q.lineTo(w - 28, 18); q.quadraticCurveTo(w - 8, 54, w + 6, 61); q.quadraticCurveTo(w + 16, 68, w + 14, 108); q.closePath(); q.fill();
    q.fillStyle = lin(q, 0, 22, 0, 56, '#c9f2fb', '#4b8fb0'); q.beginPath(); q.moveTo(30, 24); q.lineTo(w / 2 - 5, 24); q.lineTo(w / 2 - 5, 56); q.lineTo(19, 56); q.closePath(); q.fill(); q.beginPath(); q.moveTo(w / 2 + 5, 24); q.lineTo(w - 32, 24); q.quadraticCurveTo(w - 20, 42, w - 12, 56); q.lineTo(w / 2 + 5, 56); q.closePath(); q.fill(); q.globalAlpha = 0.5; poly(q, '#fff', 46, 24, 62, 24, 46, 56, 30, 56); poly(q, '#fff', w / 2 + 26, 24, w / 2 + 40, 24, w / 2 + 28, 56, w / 2 + 14, 56); q.globalAlpha = 1;
    q.strokeStyle = '#17273a'; q.lineWidth = 3.4; q.beginPath(); q.ellipse(w - 46, 52, 4, 11, 0.4, 0, TAU); q.stroke(); // nobody at the wheel
    box(q, 'rgba(255,255,255,.35)', 0, 66, w, 4, 2); line(q, 'rgba(60,8,20,.4)', 2, w / 2, 60, w / 2, 104); box(q, '#fff3c4', w + 3, 72, 11, 12, 4); box(q, '#ff4d5e', -11, 72, 8, 14, 3);
    for (const x of [30, w - 30]) { disc(q, '#17273a', x, 106, 24); disc(q, '#2b2b3f', x, 106, 21); }
    box(q, '#0f2230', -2, -3, w + 4, 20, 7); box(q, lin(q, 0, 0, 0, 15, '#5d7f92', '#22384b'), 0, 0, w, 15, 5); box(q, lin(q, 0, 0, 0, 9, '#ffffff', '#ffd98a'), 0, 0, w, 9, 4);
  }), w / 2, 66); g.restore();
  for (const x of [30, w - 30]) { const cx = dir < 0 ? w - x : x; disc(g, '#cfdde4', cx, 106, 13); g.save(); g.translate(cx, 106); g.rotate(roll); for (let i = 0; i < 3; i++) { g.rotate(TAU / 6); line(g, '#5d7080', 3, -12, 0, 12, 0); } g.restore(); disc(g, '#c41230', cx, 106, 4); }
  box(g, '#17273a', w / 2 - 65, 55, 130, 25, 4); box(g, '#ffd24d', w / 2 - 62, 58, 124, 19, 3); svText(g, 'STUDENT DRIVER', w / 2, 73, 14.5, '#17273a');
  const k = t * 0.18; box(g, '#17273a', w / 2 - 12, 14, 24, 6, 2); g.globalAlpha = 0.5; glow(g, dir > 0 ? w + 16 : -16, 78, 40, '#fff3c4', 0.8); g.globalAlpha = 1; disc(g, '#7df5e0', w / 2 + Math.cos(k) * 9, 17, 2.4);
}
function svCrumble(g, w, t, wear) { // yesterday's server, holding on
  const i = Math.round(svHere(g) / T), hot = wear > 0; box(g, '#0b1520', 0, -1, w, 33, 5); box(g, lin(g, 0, 0, 0, 30, hot ? '#f0a27c' : '#f3e2b8', hot ? '#a34a3a' : '#b08f58'), 2, 1, w - 4, 28, 4); // that particular shade of beige
  box(g, lin(g, 0, 0, 0, 9, '#ffffff', hot ? '#ffb08a' : '#fff3d0'), 1, 0, w - 2, 8, 4); for (let k = 0; k < 4; k++) box(g, 'rgba(70,46,24,.75)', 6 + k * 5, 13, 3, 12); disc(g, (t + i * 13) % (hot ? 8 : 44) < (hot ? 4 : 20) ? '#ff4d5e' : '#5d1a26', w - 9, 14, 3); disc(g, (t + i * 7) % 60 < 40 ? '#ffc93c' : '#6b4a1a', w - 9, 23, 2.6);
  svText(g, ['v0.9', 'BETA', 'OLD', 'v1.0'][i % 4], w / 2 + 6, 25, 13, '#5a3a1c'); line(g, '#0b1520', 3, 14, 30, 12, 40, 18, 46); line(g, i % 2 ? '#c43a4f' : '#2f8fa0', 3, w - 22, 30, w - 18, 42, w - 26, 50);
  line(g, 'rgba(6,14,24,.75)', 2, 34, 1, 30, 9, 37, 16, 33, 29); if (hot) { line(g, 'rgba(6,14,24,.8)', 2.4, 16, 1, 22, 12, 15, 29); for (let k = 0; k < 3; k++) { const q = (t * 0.13 + k * 0.33) % 1; disc(g, '#ffd98a', w * (0.2 + k * 0.3), 30 + q * 26, 2.6 * (1 - q)); } }
}
function svBeanbag(g, t, sq) { // every campus has one
  g.scale(1 + sq * 0.24, 1 - sq * 0.42); putSprite(g, sprite('svBean', 90, 74, q => {
    q.translate(0, 33); const p = () => { q.beginPath(); q.moveTo(-36, -4); q.bezierCurveTo(-46, -26, -26, -44, -12, -52); q.quadraticCurveTo(0, -64, 13, -52); q.bezierCurveTo(28, -43, 46, -25, 36, -4); q.quadraticCurveTo(0, 6, -36, -4); q.closePath(); }; q.strokeStyle = '#ffffff'; q.lineWidth = 6; p(); q.stroke(); q.strokeStyle = '#7a1f12'; q.lineWidth = 2.5; q.stroke(); q.fillStyle = lin(q, -30, -56, 26, 4, '#ffb14d', '#f26a2c', '#a8321c'); q.fill(); q.save(); p(); q.clip(); for (const k of [-22, 0, 22]) { q.strokeStyle = 'rgba(120,30,10,.45)'; q.lineWidth = 2.4; q.beginPath(); q.moveTo(0, -57); q.quadraticCurveTo(k * 1.7, -30, k * 1.1, 4); q.stroke(); } disc(q, 'rgba(255,255,255,.35)', -15, -40, 10, 5, -0.7); q.restore(); disc(q, '#7a1f12', 0, -56, 5, 3.4); line(q, '#fff', 3.6, -9, -24, 0, -33, 9, -24); line(q, '#fff', 3.6, -9, -14, 0, -23, 9, -14);
  }), 0, -33);
}
function svHazard(g, t) { // tyre spikes: not for paws
  putSprite(g, sprite('svSpikes', 70, 60, q => { q.translate(0, 26); box(q, '#17172b', -32, -11, 64, 12, 2); for (let i = 0; i < 4; i++) poly(q, i % 2 ? '#ffd24d' : '#24243c', -30 + i * 15, -1, -23 + i * 15, -9, -8 + i * 15, -9, -15 + i * 15, -1); for (const x of [-20, 0, 20]) { poly(q, '#ffffff', x - 11, -9, x, -48, x + 11, -9); poly(q, lin(q, x - 8, 0, x + 8, 0, '#ff6a6a', '#d5122f', '#7a0b1f'), x - 8.4, -10, x, -42, x + 8.4, -10); poly(q, 'rgba(255,255,255,.55)', x - 5, -12, x - 0.5, -35, x - 1.5, -12); } }), 0, -26);
  if (t % 40 < 20) glow(g, 0, -8, 26, '#ff4d5e', 0.6);
}
function svVent(g, t, s, k) { // tunnel exhaust: a red lamp and a rattle, then steam
  const warn = s === 'warn', shake = warn ? Math.sin(t * 1.7) * 2 : 0; if (s === 'on') { // edged in slate, so steam stays visible against a bright sky
    const p = Math.min(1, k / 7) * Math.min(1, (VENT_ON - k) / 10); g.save(); g.scale(1, p); const n = 9;
    for (const [c, grow, a] of [['#41406a', 5, 0.55], ['#ffffff', 0, 0.95], ['#ffd9b0', -7, 0.55]]) for (let i = 0; i < n; i++) { const q = (i + (t * 0.16) % 1) / n, y = -16 - q * 170, r = 13 + q * 17; g.globalAlpha = a * (1 - q * 0.45); disc(g, c, Math.sin(t * 0.35 + i * 1.4) * (3 + q * 7), y, r + grow, (r + grow) * 0.92); } g.restore(); g.globalAlpha = 1;
  } else if (warn) for (let i = 0; i < 3; i++) { const q = (t * 0.05 + i / 3) % 1; g.globalAlpha = 0.8 * (1 - q); disc(g, '#41406a', Math.sin(i * 2 + t * 0.2) * 9, -14 - q * 34, 8 + q * 5); disc(g, '#fff3e0', Math.sin(i * 2 + t * 0.2) * 9, -15 - q * 34, 6 + q * 5); g.globalAlpha = 1; }
  g.translate(shake, 0); box(g, '#17172b', -30, -17, 60, 18, 4); box(g, lin(g, 0, -15, 0, 0, '#a8b9c4', '#4d5f70'), -27, -15, 54, 14, 3); for (let i = 0; i < 5; i++) box(g, '#17172b', -21 + i * 9, -12, 5, 8, 2); disc(g, '#17172b', 21, -21, 6); disc(g, warn ? (t % 10 < 5 ? '#ff4d5e' : '#ffb0a0') : s === 'on' ? '#ff4d5e' : '#5fd18a', 21, -21, 4); if (warn) glow(g, 21, -21, 26, '#ff4d5e', 0.8);
}
function svDraft(g, w, h, t) { // rising air, with somebody's lecture notes in it
  const air = sprite('svAir', 80, 180, q => { q.fillStyle = lin(q, 0, -90, 0, 90, 'rgba(160,236,255,0)', 'rgba(160,236,255,.2)', 'rgba(160,236,255,.5)'); q.fillRect(-40, -90, 80, 180); q.globalCompositeOperation = 'destination-in'; q.fillStyle = lin(q, -40, 0, 40, 0, [0, 'rgba(0,0,0,0)'], [0.25, '#000'], [0.75, '#000'], [1, 'rgba(0,0,0,0)']); q.fillRect(-40, -90, 80, 180); });
  g.save(); g.globalCompositeOperation = 'screen'; g.drawImage(air.c, 0, 0, w, h); g.restore();
  for (let i = 0; i < 16; i++) { const x = 16 + (i * 97 % 100) / 100 * (w - 32), sp = 6 + i % 4 * 1.6, l = 46 + (i * 31 % 50), y = h - ((t * sp + i * 131) % (h + 60)); g.globalAlpha = 0.75 * Math.max(0, Math.min(1, y / 120, (h - y) / 60)); line(g, 'rgba(24,60,84,.5)', 6, x, y, x + Math.sin(y * 0.02 + i) * 4, y + l); line(g, i % 3 ? '#e9fbff' : '#8fe9ff', 2.8, x, y, x + Math.sin(y * 0.02 + i) * 4, y + l); }
  for (let i = 0; i < 3; i++) { const y = h * 0.78 - ((t * 1.6 + i * 78) % 234); g.globalAlpha = 0.9 * Math.sin(Math.PI * (h * 0.78 - y) / 234); g.strokeStyle = '#ffd24d'; g.lineWidth = 11; g.beginPath(); g.moveTo(w / 2 - 38, y + 24); g.lineTo(w / 2, y); g.lineTo(w / 2 + 38, y + 24); g.stroke(); } // this way up
  for (let i = 0; i < 4; i++) { const y = h - ((t * 3.4 + i * 197) % (h + 40)), x = w * (0.2 + i * 0.2) + Math.sin(t * 0.03 + i * 2) * 24; g.globalAlpha = Math.max(0, Math.min(1, y / 120, (h - y) / 60)); g.save(); g.translate(x, y); g.rotate(Math.sin(t * 0.06 + i) * 0.9); g.scale(1, 0.55 + 0.45 * Math.cos(t * 0.09 + i)); box(g, '#33506a', -11, -14, 22, 28, 2); box(g, '#fffdf4', -9.5, -12.5, 19, 25, 1.5); for (let j = 0; j < 4; j++) box(g, '#8fb0c4', -6, -8 + j * 5, 12, 1.8); g.restore(); } g.globalAlpha = 1;
}
function svSign(g, lines, w, h) { // freeway green
  const tall = svHere(g) > SVX.out ? 58 : 0; w += 14; for (const m of [-w * 0.3, w * 0.3]) box(g, lin(g, m - 5, 0, m + 5, 0, '#4d5f6b', '#c3d2da', '#4d5f6b'), m - 5, -h - 40 - tall, 10, h + 42 + tall, 2);
  g.translate(0, -h / 2 - 88 - tall); box(g, 'rgba(8,24,30,.4)', -w / 2 + 4, -h / 2 + 7, w, h, 14); box(g, '#0b3d2c', -w / 2, -h / 2, w, h, 14); box(g, lin(g, 0, -h / 2, 0, h / 2, '#178a5c', '#0c6243'), -w / 2 + 3, -h / 2 + 3, w - 6, h - 6, 12); g.strokeStyle = '#f2fbf6'; g.lineWidth = 3; roundPath(g, -w / 2 + 9, -h / 2 + 9, w - 18, h - 18, 8); g.stroke();
  lines.forEach((text, i) => label(text, 0, -h / 2 + 43 + i * 32, i ? 25 : 32, i ? '#eafff2' : '#ffffff', { font: i ? FB : FD, max: w - 36 }));
}

// ------------------------------------------------------------
// DUDLEY — a boss fight with a syllabus
//   1 bouncing textbooks   2 required reading (a tower of books that topples)   3 a pop quiz: stand on the right answer
// After every stomp he shelters under an open book (`guard`) and teaches the next lesson.
// ------------------------------------------------------------
const SV_SAY = ['', 'Open your books!', 'Required reading!', 'Pop quiz!', 'Excellent footwork!', 'Now show your work!', 'Finals week, everyone!', 'Splendid. Class dismissed!', 'Correct! Full credit!', 'Not quite. Try again!'];
const SV_COVERS = ['#c41230', '#2f7fc4', '#2f9e5b', '#8a4fb0', '#d9822b'];
function svSay(i, n = 90) { svState.line = i; svState.lineT = n; }
const SV_REVEAL = 130; // for this last stretch of a quiz the wrong answers are crossed out: enough to run the length of the arena
const svWindup = () => { const two = boss && boss.phase === 2; return [0, two ? 38 : 46, two ? 68 : 72, two ? 290 : 320][svState.mode]; };
function svBook(g, w, h, c) { // closed textbook, spine to the left
  box(g, '#ffffff', -w / 2 - 3, -h / 2 - 3, w + 6, h + 6, 6); box(g, svMix(c, '#000000', 0.45), -w / 2, -h / 2, w, h, 4); box(g, '#fff6e2', -w / 2 + 5, -h / 2 + 2.5, w - 7, h - 5, 2); for (let i = 1; i < 4; i++) line(g, 'rgba(150,120,80,.4)', 1, -w / 2 + 6, -h / 2 + 3 + i * (h - 6) / 4, w / 2 - 3, -h / 2 + 3 + i * (h - 6) / 4);
  box(g, c, -w / 2, -h / 2, w - 1, h * 0.26, 3); box(g, c, -w / 2, h / 2 - h * 0.26, w - 1, h * 0.26, 3); box(g, c, -w / 2, -h / 2, w * 0.2, h, 3); box(g, 'rgba(255,255,255,.45)', -w / 2 + 3, -h / 2 + 2, w - 9, 2, 1); box(g, '#ffd76a', -w / 2 + w * 0.06, -h * 0.2, w * 0.07, h * 0.4, 1);
}
function svBookSprite(i, w, h) { i %= SV_COVERS.length; return sprite('svBook' + i + '_' + w, w + 12, h + 12, g => svBook(g, w, h, SV_COVERS[i])); }
function svUpdateDudley(b) {
  const S = svState, two = b.phase === 2, pace = two ? 4.6 : 3;
  if (S.lineT > 0) S.lineT--;
  if (S.mode && b.guard > 0) b.guard = Math.max(b.guard, 45); // the book stays up until the lesson is over
  if (player.dead) S.mode = 0;
  for (const p of bossProjectiles) {
    if (p.kind === 2) { // a book in the falling tower: swings down about the foot of the stack
      const a = p.age + 1, q = Math.min(1, a / 34), th = Math.PI / 2 * q * q, r = 24 + p.i * 40;
      p.vx = p.base + p.lean * Math.sin(th) * r - p.w / 2 - p.x; p.vy = GROUND_Y - 16 - Math.cos(th) * r - p.h / 2 + (1 - q) * 4 - p.y;
      if (a === 34 && p.i % 2 === 0) dust(p.base + p.lean * r, GROUND_Y, 3, 2.4);
      if (a > 36) p.life = 1;
    } else if (p.kind === 3 && p.y + p.vy + p.h > GROUND_Y - 4) dust(p.x + p.w / 2, GROUND_Y, 2, 2);
  }
  if (!S.begun) { S.begun = 1; b.attackTimer = Math.max(b.attackTimer, b.attackCooldown - 45); }
  if (two && !S.finals) { S.finals = 1; svSay(6, 110); }
  if (S.flee > 0) { S.flee--; b.vx = S.dir * 6.5; if (b.x < b.startX - b.patrol + 8 || b.x > b.startX + b.patrol - 8) S.flee = 0; return; }
  if (!S.mode) { if (Math.abs(b.vx) !== pace) b.vx = (Math.sign(b.vx) || S.dir) * pace; if (two && b.animTimer % 118 === 0 && !b.vy) b.vy = -11.5; return; }
  const c = ++S.clock, ready = svWindup(), side = Math.sign(player.x - b.x) || 1, mid = b.x + b.w / 2, me = player.x + 24;
  b.attackTimer = c < ready && S.mode < 3 ? Math.round(b.attackCooldown * (0.72 + 0.26 * c / ready)) : 0; // glows while winding up
  if (S.mode === 1) {
    b.vx = 0; const n = two ? 3 : 2, gap = two ? 17 : 24;
    if (c >= ready && (c - ready) % gap === 0 && (c - ready) / gap < n) {
      const far = Math.abs(me - mid) + ((c - ready) / gap - 0.5) * 70; const close = Math.abs(me - mid) < 150; // never point-blank: with Scotty beside him, the book sails clear
      bossShoot({ x: mid + side * (close ? 78 : 26) - 18, y: b.y - (close ? 44 : 30), vx: side * Math.max(close ? 5 : 3.2, Math.min(7.4, far / 50)), vy: -7.5, gravity: 0.34, bounces: 2, w: 36, h: 28, life: 190, kind: 1, i: (S.turn + c) % 5 });
    }
    if (c > ready + n * gap + 6) svEndLesson(b);
  } else if (S.mode === 2) {
    b.vx = 0;
    if (c === ready) { const n = two ? 6 : 8; for (const lean of two ? [S.lean, -S.lean] : [S.lean]) for (let i = 0; i < n; i++) bossShoot({ x: S.base - 20, y: GROUND_Y - 40 - i * 40, w: 40, h: 30, life: 60, kind: 2, base: S.base, lean, i }); playSound('crumble'); screenShake = reducedMotion ? 0 : 3; }
    if (c > ready + 52) svEndLesson(b);
  } else {
    b.vx = 0; // he waits for an answer: nobody should be bumped into while reading
    const ok = SV_QUIZ[S.quiz].ok;
    if (c === ready - 26) for (let z = 0; z < 3; z++) if (z !== ok) for (let i = 0; i < 6; i++) bossShoot({ x: svZoneX(z) + 22 + i * 68, y: -60 - (i * 5 % 6) * 16, vy: 9, gravity: 0.55, w: 48, h: 38, life: 90, kind: 3, i: i + z });
    if (c === ready + 17) playSound('crumble');
    if (c === ready + 14) { const right = me > svZoneX(ok) && me < svZoneX(ok) + 432; svSay(right ? 8 : 9, 80); if (right && !player.dead && S.turn < 25) { score += 100; playSound('coin'); popText(me, player.y - 20, '+100 CORRECT', '#8ff3b0'); spawnParticles(me, player.y, '#8ff3b0', 10); } }
    if (c > ready + 40) svEndLesson(b);
  }
}
function svEndLesson(b) { svState.mode = 0; svState.clock = 0; b.attackTimer = 0; b.vx = svState.dir * 3; }
function svTeach(b) { // start the next lesson; every one gives at least 38 frames of warning
  const S = svState; S.dir = Math.sign(b.vx) || S.dir; S.mode = (b.phase === 2 ? [2, 3, 2, 1] : [1, 3, 2, 1])[S.turn++ % 4]; S.clock = 0; svSay(S.mode, 80); playSound(S.mode === 3 ? 'bell' : 'charge');
  if (S.mode === 2) { const me = player.x + 24, mid = b.x + b.w / 2; S.lean = Math.sign(me - mid) || 1; S.base = S.lean > 0 ? Math.max(mid + 74, me - 250) : Math.min(mid - 74, me + 250); if (b.phase === 2) S.base = S.lean > 0 ? Math.max(mid + 74, me - 180) : Math.min(mid - 74, me + 180); }
  if (S.mode === 3) S.quiz = (S.quiz + 1) % SV_QUIZ.length;
}
function svStomped(b) { // well played: he hops clear, puts his book up and carries on teaching
  const S = svState; S.mode = 0; S.clock = 0; S.dir = Math.sign(b.x + 16 - player.x) || 1; if (Math.abs(b.x + S.dir * 150 - b.startX) > b.patrol) S.dir *= -1; S.flee = 44; // away from Scotty if there is room b.vy = -12; b.attackTimer = b.attackCooldown - 58; if (b.hp > Math.ceil(b.maxHP / 2)) svSay(4, 90); else if (b.phase === 2) svSay(5, 90);
}
function svLessonMarks(g) { // floor markings and the tottering tower; origin at the middle of the arena, on the ground
  if (gameState !== 'bossFight' || !boss || !boss.alive) return;
  const S = svState, X = x => x - SVX.screen, ready = svWindup();
  if (S.mode === 3) {
    const ok = SV_QUIZ[S.quiz].ok, late = Math.min(1, Math.max(0, (S.clock - ready + SV_REVEAL) / 24)), beat = 0.5 + 0.5 * Math.sin(S.clock * 0.16 + late * S.clock * 0.1);
    for (let z = 0; z < 3; z++) {
      const x = X(svZoneX(z)) + 6, w = 420, bad = z !== ok, col = bad && late > 0 ? svMix(SV_ZONE[z], '#ff2d46', late) : SV_ZONE[z], a = bad ? 0.3 + late * beat * 0.35 : 0.34 + late * 0.2;
      g.globalAlpha = a; g.fillStyle = lin(g, 0, -330, 0, 0, alphaHex(col, 0), col); g.fillRect(x, -330, w, 330); g.globalAlpha = 1; box(g, col, x, -10, w, 10, 4);
      if (S.clock < ready + 16) { disc(g, '#14243a', x + w / 2, -72, 43); disc(g, col, x + w / 2, -72, 38); if (bad && late > 0.6) { line(g, '#fff', 11, x + w / 2 - 17, -89, x + w / 2 + 17, -55); line(g, '#fff', 11, x + w / 2 + 17, -89, x + w / 2 - 17, -55); } else label('ABC'[z], x + w / 2, -52, 58, '#14243a', { font: FD }); }
    }
  }
  if (S.mode === 2 && S.clock < ready) {
    const k = Math.min(1, S.clock / 22), n = boss.phase === 2 ? 6 : 8, reach = 24 + n * 40, pulse = 0.5 + 0.5 * Math.sin(S.clock * 0.35), sides = boss.phase === 2 ? [S.lean, -S.lean] : [S.lean], bx = X(S.base);
    for (const m of sides) { // where it will land
      g.globalAlpha = (0.13 + pulse * 0.13) * k; g.fillStyle = '#ff2d46'; g.beginPath(); g.moveTo(bx, 0); g.arc(bx, 0, reach, -Math.PI / 2, m > 0 ? 0 : -Math.PI, m < 0); g.closePath(); g.fill(); g.globalAlpha = 1;
      box(g, '#7a0b1f', Math.min(bx, bx + m * reach), -12, reach, 12, 3); for (let i = 0; i < n + 1; i++) { const x = bx + m * (10 + i * 38 + (S.clock * 1.4 % 38)); if (Math.abs(x - bx) < reach - 20) poly(g, '#ffd24d', x, -11, x + m * 11, -6, x, -1, x + m * 9, -1, x + m * 20, -6, x + m * 9, -11); }
    }
    const lean = Math.sin(S.clock * 0.32) * (0.015 + S.clock / ready * 0.05) + (sides.length > 1 ? 0 : S.lean * 0.07 * S.clock / ready);
    for (let i = 0; i < n; i++) { const drop = Math.max(0, i * 2.6 - S.clock) * 26; if (S.clock < i * 2.6 - 8) continue; putSprite(g, svBookSprite(i + S.turn, 62, 36), bx + Math.sin(lean * (i + 1) * 0.9) * (i + 1) * 34 + (i % 2 ? 5 : -5), -20 - i * 38 - drop); }
  }
}
function svBubble(t) { // what Dudley has to say about it
  if (!boss) return; const S = svState, done = gameState === 'bossDefeated' && !usedPassNoPass[currentLevel] && levelIntroTimer > 100, i = done ? 7 : gameState === 'bossFight' && S.lineT > 0 ? S.line : 0; if (!i) return;
  const text = SV_SAY[i]; ctx.save(); ctx.font = '29px ' + FD; const w = ctx.measureText(text).width + 40, x = Math.max(w / 2 + 14, Math.min(W - w / 2 - 14, boss.x + 40 - camera.x)), y = Math.max(230, boss.y - 128), k = done ? 1 : Math.min(1, S.lineT / 8);
  ctx.globalAlpha = k; box(ctx, '#2a1a3a', x - w / 2 - 3, y - 33, w + 6, 56, 20); poly(ctx, '#2a1a3a', x - 15, y + 20, x + 15, y + 20, x + 1, y + 41); box(ctx, '#fffaf0', x - w / 2, y - 30, w, 50, 17); poly(ctx, '#fffaf0', x - 10, y + 18, x + 10, y + 18, x + 1, y + 34); svText(ctx, text, x, y + 5, 29, i === 8 ? '#1f8f55' : '#a80f29'); ctx.restore();
}
function paintDudley(g, p) { // slim, silver hair, tweed and bow tie, an armful of books and a twinkle in his eye
  const S = svState, live = boss && gameState === 'bossFight' && bossIntroTimer <= 0, mode = live && !p.hurt ? S.mode : 0, ready = live && mode ? svWindup() : 1, k = Math.min(1, S.clock / ready), shelter = live && boss.guard > 0 && boss.hitFlash <= 0, trolley = boss && boss.phase === 2 && gameState !== 'bossDefeated' && live;
  if (trolley) { // finals week: the library trolley
    g.save(); for (const m of [-34, 34]) { disc(g, '#17172b', m, -8, 9); g.save(); g.translate(m, -8); g.rotate(p.t * 0.2); line(g, '#cfdde4', 2.4, -6, 0, 6, 0); line(g, '#cfdde4', 2.4, 0, -6, 0, 6); g.restore(); }
    box(g, p.rim, -51, -27, 102, 16, 6); box(g, '#7a4a28', -49, -25, 98, 12, 4); box(g, '#c98d4e', -49, -25, 98, 4, 2); line(g, '#5d3a1e', 6, -46, -26, -52, -66); disc(g, '#ffd24d', -52, -67, 4.5); g.restore(); g.translate(0, -24);
    line(g, '#3d3c4e', 10, -8, -30, -11, -4); line(g, '#3d3c4e', 10, 8, -30, 11, -4); for (const m of [-11, 11]) box(g, '#4a2a1c', m - 7, -7, 23, 9, 4);
  } else bossLegs(g, p, '#3d3c4e', '#4a2a1c', 9.5, 9);
  g.translate(0, -p.hop); if (mode === 1) g.rotate(k < 1 ? -0.1 * k : 0.08); if (mode === 2) g.rotate(-0.05 + Math.sin(S.clock * 0.3) * 0.03);
  const coat = () => { g.beginPath(); g.moveTo(-21, -22); g.quadraticCurveTo(-27, -60, -17, -78); g.quadraticCurveTo(0, -83, 17, -78); g.quadraticCurveTo(27, -60, 22, -22); g.quadraticCurveTo(0, -17, -21, -22); g.closePath(); };
  // far arm, carrying the armful of books
  const stack = () => { for (const [i, c] of ['#c41230', '#2f7fc4', '#2f9e5b', '#d9a02b'].entries()) { const y = -36 - i * 11, dx = [0, 3, -2, 2][i]; box(g, p.rim, -49 + dx, y - 2, 41, 14, 3); box(g, c, -47 + dx, y, 37, 10, 2); box(g, '#fff6e2', -15 + dx, y + 2, 5, 6); box(g, 'rgba(255,255,255,.5)', -43 + dx, y + 1.5, 22, 2); box(g, 'rgba(0,0,0,.2)', -47 + dx, y + 7.5, 37, 2.5); } };
  g.strokeStyle = p.rim; g.lineWidth = 5.5; coat(); g.stroke(); disc(g, p.rim, 0, -80, 12, 7);
  coat(); g.fillStyle = lin(g, -24, 0, 24, 0, '#6e5233', '#a9824f', '#c19a64'); g.fill();
  g.save(); coat(); g.clip(); g.globalAlpha = 0.24; for (let i = -6; i < 14; i++) { line(g, '#4b3320', 1.4, -30 + i * 7, -84, -50 + i * 7, -14); line(g, '#ffe6bd', 1.4, -30 + i * 7, -14, -50 + i * 7, -84); } g.globalAlpha = 1; line(g, 'rgba(60,36,18,.5)', 2, 1, -46, 3, -20); disc(g, '#4b3320', 5, -40, 2); disc(g, '#4b3320', 5.6, -31, 2); g.restore();
  poly(g, '#fdfdff', -9, -80, 9, -80, 2, -46); poly(g, '#2f5d7a', -7, -72, 7, -72, 2, -46); for (let i = 0; i < 3; i++) poly(g, '#e9c46a', 0, -68 + i * 7, 3, -65 + i * 7, 0, -62 + i * 7, -3, -65 + i * 7); // argyle vest
  poly(g, '#8d6b45', -11, -80, -18, -73, 1, -45); poly(g, '#b08a58', 11, -80, 18, -73, 3, -45); poly(g, '#fdfdff', 11, -62, 19, -62, 17, -68, 14, -64, 12, -69);
  for (const m of [-1, 1]) { poly(g, '#c41230', 0, -76, m * 13, -83, m * 13, -69); line(g, '#ffb3bd', 1.4, m * 5, -76, m * 11, -80); } disc(g, '#8e0c22', 0, -76, 3.6);
  // head
  const hair = grow => { g.beginPath(); g.moveTo(-15 - grow, -97 + grow); g.bezierCurveTo(-24 - grow, -108, -22 - grow, -128 - grow, -8, -134 - grow); g.bezierCurveTo(2, -141 - grow, 20, -139 - grow, 25 + grow, -127); g.quadraticCurveTo(26 + grow, -119, 20 + grow, -114 + grow); g.quadraticCurveTo(17, -121, 6, -121); g.quadraticCurveTo(-6, -121, -8, -112); g.quadraticCurveTo(-9, -106, -12, -104); g.closePath(); g.fill(); };
  bossFace(g, p, 2, -104, '#f9d8b8', '#dda883', 19.5, 24.5); g.fillStyle = p.rim; hair(2.6);
  g.fillStyle = lin(g, -20, -110, 24, -134, '#9aa3b8', '#d3d8e4', '#ffffff'); hair(0);
  for (const [a, b, c, d, e, f] of [[-17, -108, -16, -124, -4, -131], [-12, -113, -9, -126, 6, -133], [-5, -120, 4, -130, 17, -130], [3, -122, 12, -128, 22, -124]]) { g.strokeStyle = 'rgba(110,120,148,.5)'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(c, d, e, f); g.stroke(); }
  disc(g, '#e9b995', -14, -100, 4.6, 6.4); g.strokeStyle = 'rgba(160,90,70,.6)'; g.lineWidth = 1.4; g.beginPath(); g.arc(-14, -100, 2.6, 0.6, 4.4); g.stroke();
  for (const x of [-4, 17]) disc(g, 'rgba(236,120,104,.34)', x, -93.5, 5, 3.4);
  bossEyes(g, p, 7, -105, 8, mode === 3 ? 0.6 : 2); if (!p.hurt) for (const m of [-1, 1]) { g.strokeStyle = 'rgba(170,100,76,.55)'; g.lineWidth = 1.4; g.beginPath(); g.arc(7 + m * 8, -103, 7.4, 0.7, 2.4); g.stroke(); line(g, '#a3a9ba', 3.4, 7 + m * 13, -114.5 - (mode ? 2 : 0), 7 + m * 8, -117.5 - (m > 0 && mode ? 3 : 0), 7 + m * 3, -115.5); }
  g.fillStyle = '#e6af8a'; g.beginPath(); g.moveTo(8, -104); g.quadraticCurveTo(16, -97, 14, -93.5); g.quadraticCurveTo(9, -91, 6.5, -94); g.closePath(); g.fill(); disc(g, 'rgba(255,240,225,.6)', 11.5, -96, 1.6);
  if (p.hurt) disc(g, '#8a3f34', 9, -86, 4.2, 4.6); else { g.fillStyle = '#8a3430'; g.beginPath(); g.moveTo(-1, -90); g.quadraticCurveTo(8, -87.6, 17.5, -90.5); g.quadraticCurveTo(15, -81, 8, -81); g.quadraticCurveTo(1.5, -81.5, -1, -90); g.closePath(); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(0.6, -89.2); g.quadraticCurveTo(8, -87, 16, -89.6); g.quadraticCurveTo(15, -86, 8, -85.4); g.quadraticCurveTo(2.4, -85.8, 0.6, -89.2); g.fill(); line(g, 'rgba(170,100,76,.6)', 1.4, -3.4, -92, -2, -89); }
  stack(); line(g, p.rim, 14, -18, -68, -30, -44, -20, -30); line(g, '#a9824f', 10, -18, -68, -30, -44, -20, -30); disc(g, '#4b3320', -28, -46, 4.6, 5.4); disc(g, '#f7d3b0', -18, -29, 5.6);
  // near arm: a wave, a wind-up, a flourish
  g.save(); g.translate(18, -68);
  const arm = shelter ? -2.75 : mode === 1 ? (k < 1 ? -1.2 - k * 1.5 : -0.9 + Math.sin(S.clock * 0.4) * 0.5) : mode === 2 ? -1.65 + Math.sin(S.clock * 0.35) * 0.25 : mode === 3 ? -2.7 : -0.55 - Math.sin(p.t * 0.1) * 0.12;
  g.rotate(arm); line(g, p.rim, 14, 0, 0, 1, 27); line(g, '#c19a64', 10, 0, 0, 1, 27); box(g, '#fdfdff', -5, 24, 12, 5, 2); disc(g, '#f7d3b0', 1, 33, 6);
  if (mode === 1 && !shelter && k < 1) { g.translate(2, 44); g.rotate(0.3); putSprite(g, svBookSprite(S.turn, 36, 28), 0, 0); }
  if (mode === 3 && !shelter) { g.translate(1, 50); g.rotate(-arm); box(g, p.rim, -21, -27, 42, 50, 4); box(g, '#fffdf4', -18, -24, 36, 44, 2); if (boss && player.x <= boss.x) g.scale(-1, 1); svText(g, '?', 0, 12, 36, '#c41230'); }
  g.restore();
  if (shelter) { // tent of learning: stomps bounce off
    const y = -154, f = boss.guard < 40 && boss.guard % 10 < 5 ? 0.35 : 1; g.globalAlpha = f; poly(g, p.rim, -63, y + 25, 0, y - 13, 63, y + 25, 60, y + 36, 0, y + 1, -60, y + 36); poly(g, '#1f5fa0', -58, y + 25, 0, y - 8, 0, y + 1, -55, y + 32); poly(g, '#3f8fd4', 58, y + 25, 0, y - 8, 0, y + 1, 55, y + 32); poly(g, '#fff6e2', -52, y + 32, 0, y + 4, 52, y + 32, 48, y + 38, 0, y + 12, -48, y + 38); line(g, '#ffd76a', 2.6, -40, y + 15, -22, y + 5); line(g, '#ffd76a', 2.6, 40, y + 15, 22, y + 5); g.globalAlpha = 1;
  }
}
function svProjectile(g, p) {
  if (p.kind === 2) { const q = Math.min(1, p.age / 34); g.rotate(p.lean * Math.PI / 2 * q * q); putSprite(g, svBookSprite(p.i, 62, 36), 0, 0); }
  else if (p.kind === 3) { g.rotate(Math.sin(p.age * 0.1 + p.i) * 0.25 - Math.PI / 2); putSprite(g, svBookSprite(p.i, 48, 38), 0, 0, 1.12); }
  else { g.rotate(p.age * 0.13 * Math.sign(p.vx || 1)); putSprite(g, svBookSprite(p.i || 0, 36, 28), 0, 0, 1.2); }
}

registerCity({
  id: 'valley', name: 'Silicon Valley', short: 'Silicon Valley', subtitle: 'CMU-SV Campus', airport: 'SJC',
  rows: [
    '000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000',
    '000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000',
    '000000000000000000000000000000000000000000000000000000000000000000003030000000000030300000000000000000000000000000000000000000000000000000000000000000000000000000000',
    '0000000000000000000000000000000000000000000000000000000000000000000022200000000000222000000000000000000000000000000000000R0000000000000000000000000000000000000000000',
    '0000000000000000R0030000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000022000000000000000000000000000000000000000000',
    '000000000000000000000000003030000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000030000000000000000000000000000000000',
    '000000000000000000000000002220000000000000000030000000000000000000000004000000000000000000000000300000300000000000000000000000300111000001100000000000000000000000000',
    '0000000000000000000000000000000000000000000002220000e000000000011882222222200000000000000000e00000000111000000000000000000000000011100300110000e000000000000000000000',
    '000000000000000000000000000000000000000000000000000000000000000110000000000000000030000000000000000001110000000003300000000000000111000001100000000000000000000000000',
    '000000003030000000003000000000030003000000300000000000000330000110000000000000000000000006000000000001110000000000000000000000300111000001100000060000000000000000000',
    '000000002220000030000000000400000000000002220000000000000000000110000000000000000008880022000000000001110000000000000000000000000111000001100000222000000000000000000',
    '000000000000001111100000001110000000000000000000000000000110000110000000000000088800000000000000000001110000000000000000000000000111000001100000000000000000000005000',
    '0000000000400011111000007011100000000000004000000000000c011000011070R03030000000000000000000c00000000111000000999999900000v0000001110000011000v0000000000000000000000',
    '111111111111111111110011111110000000011111111001111111111111111111111111111111000000001111111111111111111111111111111111111100000111000001111111111111111111111111111',
    '111111111111111111110011111110000000011111111001111111111111111111111111111111000000001111111111111111111111111111111111111100000111000001111111111111111111111111111',
  ],
  movers: [
    { c: 28.6, r: 12, w: 4, dc: 4.6, period: 440, skin: 'drone' },
    { c: 22, r: 6.3, dc: -6.5, period: 520, skin: 'drone' },
    { c: 60, r: 12.6, dr: -5.8, period: 500, skin: 'crane' },
    { c: 71, r: 3, dc: 8, period: 480, skin: 'crane' },
    { c: 96.4, r: 12.6, dc: 1.5, dr: -5.6, period: 540, skin: 'crane' },
    { c: 106.4, r: 11, w: 4, dc: 8, period: 540, skin: 'car' },
  ],
  drafts: [{ c: 124, r: 3, w: 5, h: 12 }, { c: 132, r: 3, w: 5, h: 12 }],
  checkpoints: [39, 76, 105, 139],
  signs: [
    { c: 4.6, lines: ['CMU-SV CAMPUS', 'Building 23,', 'Moffett Field'] },
    { c: 54.4, lines: ['HANGAR ONE', 'Built for airships', 'in the 1930s'] },
    { c: 108.2, lines: ['ROBOT TEST YARD', 'Hitch a ride', 'on the car roof'] },
  ],
  props: [
    { c: 11.4, w: 90, paint: svOwl }, { c: 22.7, w: 240, paint: svSprinkler },
    { c: 118.5, w: 220, y: GROUND_Y, paint: svRobodog }, { c: 110.4, w: 420, y: GROUND_Y, paint: svRobotArm }, { c: 145.9, w: 260, y: GROUND_Y, paint: svRover },
    { c: 152.5, w: 860, y: GROUND_Y, paint: svScreen }, { c: 152.5, w: 1700, y: GROUND_Y, paint: svLessonMarks },
    { c: 81, w: 640, y: GROUND_Y, paint(g, t) { // lights still blinking in the machine room
      const r = seeded(8); for (let i = 0; i < 46; i++) { const x = (77.4 - 81) * T + Math.floor(r() * 7) * 78 + 56 - r() * 10, y = -340 + Math.floor(r() * 13) * 25, p = 40 + r() * 80, c = ['#7dff9a', '#ffc93c', '#ff5a6a', '#6fd8ff'][Math.floor(r() * 4)]; if ((t + i * 17) % p > p * 0.45) { g.globalAlpha = 0.8; box(g, c, x, y, 5, 4, 1); } } g.globalAlpha = 1;
    } },
  ],
  start() { Object.assign(svState, { cover: 1, mode: 0, clock: 0, turn: 0, quiz: -1, base: 0, lean: 1, line: 0, lineT: 0, flee: 0, finals: 0, begun: 0, dir: -1 }); },
  state: svState,
  tick() {
    const mid = player.x + 24, inside = mid > SVX.lab0 && mid < SVX.lab1 && player.y > 8.4 * T;
    svState.cover += ((inside ? 0 : 1) - svState.cover) * 0.13;
    const lid = mid > SVX.inlet - 20 && mid < SVX.outlet + 20 ? 124 : mid > SVX.door && mid < SVX.out ? 10 : -999; // indoors there is a roof, so nobody leaps out of sight
    if (player.y < lid && !player.dead) { player.y = lid; player.vy = Math.max(player.vy, 0); }
    if (player.dead || gameMode === 2 || mid < SVX.inlet + 100 || mid > SVX.outlet) return; // a steady headwind in the tunnel
    const push = player.onGround ? (player.vx > 0.5 ? 2.4 : 0) : 2.6; // standing still, he digs his paws in
    player.x -= push;
    if (isSolid(player.x, player.y + 4) || isSolid(player.x, player.y + player.h - 6)) player.x += push;
  },
  sky(g) {
    g.fillStyle = lin(g, 0, 0, 0, 720, [0, '#1669bd'], [0.4, '#3f9fdd'], [0.75, '#97d2ec'], [1, '#f6edcf']); g.fillRect(0, 0, W, H);
    skyGlow(g, 1360, 150, 700, '#ffe9a8', 0.6); skyGlow(g, 1360, 150, 240, '#ffffff', 0.95); disc(g, '#fffef4', 1360, 150, 48);
    for (const [x, y, w, h, a] of [[300, 120, 460, 12, 0.32], [760, 90, 380, 9, 0.28], [520, 170, 500, 10, 0.24]]) streakCloud(g, x, y, w, h, '#ffffff', a);
  },
  layers: [
    { f: 1, live: svStage },
    // --- act 1
    svActLayer(1, 0.03, 160, 420, (g, w) => { // cloud banks, kept low and blue so that nothing white gets lost in them
      cumulus(g, 250, 470, 1.25, '#d3eaf8', '#83bbe0', 1); cumulus(g, 740, 440, 0.7, '#cfe8f7', '#8cc1e4', 2); cumulus(g, 1120, 490, 1.1, '#d3eaf8', '#8cc1e2', 3); cumulus(g, 1580, 450, 0.85, '#d6ecf8', '#98c9e6', 4);
      haze(g, w, 160, 580, alphaHex('#6cbdec', 0.2), alphaHex('#a9d8f0', 0.36));
    }),
    { f: 0.06, live(x0, t) { if (camera.x < SVX.door || gameState === 'title') airship(((t * 0.35 + 260 + x0) % 2300 + 2300) % 2300 - 300, 236 + Math.sin(t * 0.012) * 8, 1.05, t); } },
    svActLayer(1, 0.07, 440, 330, (g, w) => { // Santa Cruz Mountains
      const b = ridge(535, 40, 33, 1.3), a = ridge(568, 44, 14, 1.5);
      hillPath(g, b, w, 770); g.fillStyle = lin(g, 0, 470, 0, 700, '#6f9dbd', '#b3d5dd'); g.fill();
      hillPath(g, a, w, 770); g.fillStyle = lin(g, 0, 500, 0, 740, '#46799c', '#a3c8cf'); g.fill();
      g.save(); g.clip(); const r = seeded(2); for (let i = 0; i < 90; i++) { const x = r() * w; g.globalAlpha = 0.18; poly(g, '#2d5c80', x, a(x) - 2, x + 34 + r() * 30, a(x) + 90, x - 30, a(x) + 90); } g.restore(); g.globalAlpha = 1;
      for (let i = 0; i < 22; i++) { const x = r() * w; streakCloud(g, x, a(x) + 4 + r() * 20, 110 + r() * 110, 12 + r() * 13, '#ffffff', 0.55); } // the fog
      haze(g, w, 520, 770, alphaHex('#cfe7ee', 0.03), alphaHex('#e6f1e6', 0.6));
    }),
    svActLayer(1, 0.15, 380, 440, (g, w) => { // golden hills
      const a = ridge(648, 48, 27, 1.7);
      radioDish(g, 1010, a(1010) + 4, 1.05); hooverTower(g, 330, 700, 0.95);
      hillPath(g, a, w, 820); g.fillStyle = lin(g, 0, 580, 0, 790, '#e3bd5c', '#efd691'); g.fill();
      g.save(); g.clip(); patchwork(g, a, w, 130, 5, ['#cda048', '#f2db98', '#c0a94f'], 120); g.restore();
      const r = seeded(9); for (let i = 0; i < 90; i++) { const x = r() * w, y = a(x) + 6 + r() * 110, s = 5 + r() * 9; disc(g, '#446b38', x, y, s * 1.3, s); disc(g, '#7fa455', x + 2, y - 3, s * 0.8, s * 0.55); }
      haze(g, w, 600, 820, alphaHex('#fff2cf', 0.05), alphaHex('#fbf1d2', 0.4));
    }),
    svActLayer(1, 0.26, 500, 380, (g, w) => { // the airfield and a few start-ups
      const y = 780, r = seeded(12), names = [0, 0, 'NAPS AS A SERVICE', 0, 0, 'PIVOT, PIVOT & SONS', 0, 'BISCUIT FUTURES', 0, 'SIT, STAY & DEPLOY']; let n = 0;
      for (let x = -20; x < w; x += 64 + r() * 90) if ((x < 260 || x > 1000) && Math.abs(x - 1560) > 280) { const h = 44 + r() * 76, bw = 90 + r() * 90; const tint = ['#9fcbd9', '#b5d8d2', '#8fc0d3'][Math.floor(r() * 3)], name = names[n++ % names.length]; if (inView(g, x - 60, bw + 120)) glassOffice(g, x, y, bw, h, tint, 0, name); }
      hangarOne(g, 470, y, 1.12); ringCampus(g, 1560, y - 6, 1.05);
      for (let i = 0; i < 64; i++) { const x = r() * w, ty = y + 6 + r() * 14, s = 0.5 + r() * 0.36; if (inView(g, x - 50, 100)) leafTree(g, x, ty, s, '#376f42', '#5a974a', '#9cc665', i); }
      g.fillStyle = lin(g, 0, 776, 0, 880, '#8abb62', '#5f9c55'); g.fillRect(0, 784, w, 100);
      haze(g, w, 560, 880, alphaHex('#dff0f2', 0.08), alphaHex('#f2f6dc', 0.3));
    }),
    { f: 0.26, live(x0, t) { if (camera.x < SVX.door || gameState === 'title') for (const [px, py, sp] of [[300, 330, 0.9], [1300, 400, -0.6], [2000, 270, 0.7]]) drone(((px + t * sp + x0) % 2400 + 2400) % 2400 - 200, py + Math.sin(t * 0.04 + px) * 14, t); } },
    svActLayer(1, 0.55, 400, 560, (g, w) => { // Building 23 and its gardens
      const y = 838;
      svBillboard(g, 796, 668, 310, 108, 170, '#ffd24d', '#1c2f45', 'SIT, STAY & DEPLOY', 'Tail-driven development', () => paw(g, 684, 612, 1.7, '#1c2f45'));
      svBillboard(g, 2080, 690, 310, 104, 148, '#f2f7f9', '#a80f29', 'NAPS AS A SERVICE', 'Sleep, now serverless');
      for (const x of [1720, 1770, 1812, 2360]) if (inView(g, x - 60, 120)) cypress(g, x, y, 210 + x % 50);
      if (inView(g, 940, 790)) missionCampus(g, 960, y);
      for (const x of [420, 540, 1900, 2560, 2740]) solarTree(g, x, y, 1.05);
      for (const [x, h, l] of [[80, 320, 10], [200, 270, -12], [330, 300, 8], [620, 338, 12], [1850, 320, -10], [2200, 296, 12], [2480, 332, -12], [2900, 300, 8], [3060, 270, -8], [3300, 310, 10]]) if (inView(g, x - 110, 220)) palmTree(g, x, y, h, { lean: l, seed: x, size: 0.86, trunk: '#755a41', leaf: '#33713d', light: '#8fbf57' });
      const r = seeded(50);
      for (let x = 0; x < w; x += 58 + r() * 30) { const s = 13 + r() * 12; disc(g, '#34763f', x, y, s * 1.5, s); for (let i = 0; i < 9; i++) disc(g, i % 2 ? '#529748' : '#7dba5a', x + (r() - 0.4) * s * 2.1, y - s * (0.15 + r() * 0.62), s * 0.3, s * 0.2); }
      g.fillStyle = lin(g, 0, 834, 0, 960, '#5a9a52', '#27563f'); g.fillRect(0, 836, w, 124);
      haze(g, w, 420, 960, alphaHex('#dff1f4', 0.16), alphaHex('#e6f3dc', 0.1));
    }),
    { f: 0.55, live(x0, t) { if (camera.x < SVX.door && gameState !== 'title') svSidewalkBot(((t * 0.8 + 500 + x0) % 2600 + 2600) % 2600 - 300, 828, t); } },
    // --- act 3
    svActLayer(3, 0, 0, H, svDuskSky),
    svActLayer(3, 0.05, 440, 330, (g, w) => { // the mountains again, violet now
      const b = ridge(520, 46, 71, 1.4), a = ridge(566, 44, 44, 1.6); hillPath(g, b, w, 770); g.fillStyle = lin(g, 0, 460, 0, 700, '#8b79ab', '#e3b0a2'); g.fill();
      hillPath(g, a, w, 770); g.fillStyle = lin(g, 0, 500, 0, 740, '#665a93', '#cf9c9b'); g.fill();
    }),
    { f: 0.07, live(x0, t) { if (camera.x + W > SVX.out && gameState !== 'title') { svFogBank(t, 528, 9, 5, x0, '#ffe6d2', 1.1); svFogBank(t * 1.3, 588, 7, 9, x0, '#f3d3d6', 0.9); } } },
    svActLayer(3, 0.13, 420, 420, (g, w) => {
      const a = ridge(664, 40, 58, 1.7); radioDish(g, 1330, a(1330) + 4, 1.2); hillPath(g, a, w, 840); g.fillStyle = lin(g, 0, 600, 0, 800, '#b97c55', '#e8b377'); g.fill();
      g.save(); g.clip(); patchwork(g, a, w, 140, 15, ['#a86a4c', '#dba066', '#c48a58'], 130); g.restore();
      const r = seeded(19); for (let i = 0; i < 80; i++) { const x = r() * w, y = a(x) + 6 + r() * 100, s = 6 + r() * 9; disc(g, '#53414f', x, y, s * 1.3, s); disc(g, '#8f6d4c', x + 3, y - 3, s * 0.8, s * 0.5); }
      haze(g, w, 600, 840, alphaHex('#ffd9ae', 0.05), alphaHex('#ffdcb4', 0.42));
    }),
    svActLayer(3, 0.28, 480, 400, (g, w) => {
      const y = 792; for (const x of [2010, 2330]) svTimberHangar(g, x, y, 0.86); svWindComplex(g, 2560, y, 1.05); svWindComplex(g, 3740, y, 0.9); svTimberHangar(g, 3600, y, 0.7);
      const r = seeded(77); for (let i = 0; i < 60; i++) { const x = 1700 + r() * (w - 1700), s = 0.42 + r() * 0.4; if (inView(g, x - 50, 100)) svOak(g, x, y + 8 + r() * 12, s, i + 3); }
      g.fillStyle = lin(g, 0, 790, 0, 880, '#c08a62', '#8a6058'); g.fillRect(0, 796, w, 90); haze(g, w, 560, 880, alphaHex('#ffd9b8', 0.12), alphaHex('#ffd2a4', 0.3));
    }),
    svActLayer(3, 0.5, 440, 520, (g, w) => {
      const y = 838, r = seeded(88);
      for (let x = 3000; x < w; x += 260 + r() * 240) { const k = r(), s = 0.9 + r() * 0.5; if (!inView(g, x - 120, 260)) continue; if (k > 0.35) svOak(g, x, y, s * 1.5, i32(x)); else palmTree(g, x, y, 250 + r() * 60, { lean: 10, seed: i32(x), size: 0.8, trunk: '#5a4550', leaf: '#5d5340', light: '#d9a45a' }); }
      for (let x = 2900; x < w; x += 46 + r() * 30) { const s = 11 + r() * 11; disc(g, '#5d4a4c', x, y, s * 1.6, s); disc(g, '#a87c4c', x + 4, y - s * 0.4, s, s * 0.45); }
      g.fillStyle = lin(g, 0, 832, 0, 960, '#8a6250', '#3f3040'); g.fillRect(0, 836, w, 124); haze(g, w, 460, 960, alphaHex('#ffc79c', 0.2), alphaHex('#ffb98a', 0.12));
    }),
    svActLayer(3, 1, 60, 800, g => { svYard(g); svTunnelBack(g); }), { f: 1, live(x0, t) { if (gameState !== 'title') svTunnelLive(x0, t); } },
    // --- act 2, seen only through the walls of the hangar
    { f: 1, live(x0) { ctx.save(); ctx.beginPath(); ctx.rect(SVX.door + x0, 0, SVX.out - SVX.door, H); ctx.clip(); } },
    svActLayer(2, 0.12, 0, 900, svVault), svActLayer(2, 0.5, 0, 860, svHangarMid), svActLayer(2, 1, 0, H, svHangarNear),
    { f: 1, live(x0) { svDoorLight(-x0); ctx.restore(); } },
  ],
  foreground: [
    { f: 1.3, y0: 0, h: 80, paint(g, w) { // eucalyptus overhead, then the hangar's chains
      const r = seeded(77);
      for (let x = 460; x < w; x += 560 + r() * 420) {
        const a = svAct((x - 800) / 1.3 + 800), s = r(); if (a === 3 || !inView(g, x - 170, 340)) continue; const q = seeded(i32(x));
        if (a === 2) { for (const [dx, h] of [[0, 62], [26, 40]]) for (let y = -6; y < h; y += 11) { g.strokeStyle = 'rgba(8,16,26,.95)'; g.lineWidth = 4; g.beginPath(); g.ellipse(x + dx, y, y % 2 ? 3 : 5, 7, 0, 0, TAU); g.stroke(); } continue; }
        for (let i = 0; i < 5; i++) { const bx = x - 120 + i * 54, l = 24 + q() * 36, lean = (q() - 0.5) * 40; line(g, 'rgba(30,62,48,.95)', 4, bx, -8, bx + lean, l); for (let k = 0; k < 7; k++) { const t = k / 7, px = bx + lean * t, py = -8 + (l + 8) * t, d = k % 2 ? 1 : -1, L = 26 + q() * 14; g.fillStyle = k % 3 ? 'rgba(38,86,62,.95)' : 'rgba(74,128,84,.95)'; g.beginPath(); g.moveTo(px, py); g.quadraticCurveTo(px + d * L * 0.7, py + 2, px + d * L * 0.8, py + L); g.quadraticCurveTo(px + d * 4, py + L * 0.6, px, py); g.fill(); } }
      }
    } },
    { f: 1.22, y0: 880, h: 80, paint(g, w) { // out of focus, right under our noses
      const r = seeded(404), act = x => svAct((x - 800) / 1.22 + 800);
      for (let x = 20; x < w; x += 70 + r() * 210) {
        const a = act(x), n = 5 + Math.floor(r() * 6), q = r(); if (!inView(g, x - 80, 220)) { for (let i = 0; i < n; i++) { r(); r(); } continue; }
        if (a === 1) { for (let i = 0; i < n; i++) { const bx = x + i * 11, h = 26 + r() * 28; line(g, i % 2 ? 'rgba(20,74,52,.92)' : 'rgba(34,104,60,.92)', 7, bx, 964, bx + (r() - 0.5) * 26, 960 - h); } if (q > 0.35) for (const [dx, dy] of [[14, -40], [50, -28]]) { const px = x + dx, py = 960 + dy; line(g, 'rgba(34,104,60,.95)', 4, px - 4, 964, px, py + 8); g.fillStyle = 'rgba(214,88,16,.96)'; g.beginPath(); g.moveTo(px, py + 13); g.quadraticCurveTo(px - 24, py + 4, px - 18, py - 13); g.quadraticCurveTo(px, py - 5, px + 18, py - 13); g.quadraticCurveTo(px + 24, py + 4, px, py + 13); g.fill(); g.fillStyle = 'rgba(255,158,44,.96)'; g.beginPath(); g.moveTo(px, py + 10); g.quadraticCurveTo(px - 13, py + 2, px - 8, py - 15); g.quadraticCurveTo(px + 4, py - 17, px + 11, py - 12); g.quadraticCurveTo(px + 13, py + 2, px, py + 10); g.fill(); } } // California poppies
        else if (a === 2) { if (q > 0.5) { g.strokeStyle = 'rgba(8,16,26,.95)'; g.lineWidth = 13; g.beginPath(); g.moveTo(x - 30, 966); g.bezierCurveTo(x + 20, 900 + r() * 20, x + 90, 966, x + 170, 920 + r() * 20); g.stroke(); } else for (let i = 0; i < 2; i++) { const bx = x + i * 74; poly(g, 'rgba(8,16,26,.95)', bx, 964, bx + 14, 912, bx + 26, 912, bx + 40, 964); poly(g, 'rgba(224,122,47,.75)', bx + 9, 934, bx + 14, 918, bx + 26, 918, bx + 31, 934); } }
        else if (q > 0.45 && Math.abs((x - 800) / 1.22 + 800 - 132 * T) > 900) for (let i = 0; i < n + 3; i++) { const bx = x + i * 9, h = 24 + r() * 32; line(g, i % 2 ? 'rgba(74,48,56,.95)' : 'rgba(126,82,58,.95)', 5, bx, 964, bx + (r() - 0.35) * 30, 960 - h); }
      }
    } },
  ],
  over(t) { svLabCover(); svHangarLight(); svBubble(t); },
  wash: ['rgba(255,255,255,0)', 'rgba(255,250,225,.05)'],
  rim: '#ffffff', shadow: '#1b3a52', spark: '#ffffff', vignette: '#0d2a4c',
  pit: ['#3fd4ec', '#040d18'], pitPainter: svPit,
  ambient: { color: '#ffffff', n: 24, kind: 'mote' },
  vignetteStrength: 0.38, dust: '#eef6e8', enamel: ['#eafaff', '#58b4ea'],
  decor(g) { // things that stand in Scotty's own world, behind the ground line
    if (inView(g, 0, SVX.door)) {
      svLamp(g, 330, 832, 'CMU-SV'); svLamp(g, 1500, 832, 'BLDG 23'); svLamp(g, 2560, 832, 'CMU-SV');
      svBikes(g, 2446, 832); svPicnic(g, 2660, 832);
      for (const [x, h] of [[640, 118], [688, 150], [2830, 170], [2880, 132]]) cypress(g, x, 832, h, '#1f4a38', '#2f6b48');
    }
    svDoorLeaf(g, SVX.door, -1); svDoorLeaf(g, SVX.out, 1); svTunnelFrame(g);
  },
  ground: svGround, platform: svPlatform, mover: svMover, crumble: svCrumble, bouncer: svBeanbag, hazard: svHazard, vent: svVent, draft: svDraft, sign: svSign,
  portrait(g) { // Scotty on this city's coins
    g.translate(-14, 2); paintScottyHead(g, {});
    g.strokeStyle = '#e9f6ff'; g.lineWidth = 2; roundPath(g, 9.5, -21, 14, 12.5, 4); g.stroke(); line(g, '#e9f6ff', 2, 9.5, -16, -2, -17);
    box(g, '#25445c', -9, 11, 46, 25, 4); box(g, lin(g, -9, 11, 37, 36, '#7fe9f2', '#3aa7dc'), -6.5, 13.5, 41, 20, 2); line(g, '#ffffff', 2.4, 4, 19, 0, 23.5, 4, 28); line(g, '#ffffff', 2.4, 24, 19, 28, 23.5, 24, 28); line(g, '#ffffff', 2.4, 16, 18, 12, 29); box(g, '#c9d6de', -14, 35, 56, 5, 2.5);
  },
  boss: {
    name: 'Dudley', title: 'Sr. Associate Dean for Education', hp: 4, speed: 3, cooldown: 110, shotSpeed: 4, glow: '#7fd0ff', guard: 330, near: true, // every lesson gives 38 frames of warning or more
   
    paint: paintDudley, projectile: svProjectile, attack: svTeach, update: svUpdateDudley, stomped: svStomped,
  },
});
