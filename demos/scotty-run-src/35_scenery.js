// ============================================================
// SCENERY AND TERRAIN — streamed from the painters in each city file
// ============================================================
function starTile(g, x, y, r, a, b) { // eight-pointed star
  g.fillStyle = a;
  g.beginPath();
  for (let i = 0; i < 16; i++) { const q = (i / 16) * TAU - Math.PI / 2, d = i % 2 ? r * 0.72 : r; g.lineTo(x + Math.cos(q) * d, y + Math.sin(q) * d); }
  g.closePath(); g.fill();
  disc(g, b, x, y, r * 0.36);
}
function snowCap(g, x0, x1, y, seed, thick = 14, ice = true) {
  const r = seeded(seed);
  if (ice) for (let x = x0 + 14; x < x1 - 10; x += 16 + r() * 30) { const h = 10 + r() * 20; poly(g, lin(g, 0, y + thick, 0, y + thick + h, '#ffffff', 'rgba(190,215,255,.55)'), x - 3.5, y + thick - 3, x + 3.5, y + thick - 3, x, y + thick + h); }
  g.fillStyle = lin(g, 0, y - 8, 0, y + thick + 8, '#ffffff', '#f1f5ff', '#bccbf3');
  g.beginPath(); g.moveTo(x0 - 5, y + 3); g.quadraticCurveTo(x0 - 4, y - 6, x0 + 10, y - 6);
  for (let x = x0 + 10; x < x1 - 10; x += 32) g.quadraticCurveTo(x + 16, y - 9 + r() * 4, Math.min(x + 32, x1 - 10), y - 6);
  g.quadraticCurveTo(x1 + 4, y - 6, x1 + 5, y + 3);
  for (let x = x1 + 5; x > x0 - 5;) { const nx = Math.max(x0 - 5, x - 15 - r() * 17), d = y + thick * (0.45 + r() * 0.85); g.quadraticCurveTo((x + nx) / 2, d + 7, nx, y + thick * 0.35); x = nx; }
  g.closePath(); g.fill();
}
function grassCap(g, x0, x1, y, r, thick, cols = ['#2c7f3f', '#4fae4c', '#a3dc63']) {
  const drip = (off, k) => { g.beginPath(); g.moveTo(x0 - 4, y + 6); g.quadraticCurveTo(x0 - 3, y - 2 + off, x0 + 8, y - 2 + off); g.lineTo(x1 - 8, y - 2 + off); g.quadraticCurveTo(x1 + 3, y - 2 + off, x1 + 4, y + 6); for (let x = x1 + 4; x > x0 - 4;) { const nx = Math.max(x0 - 4, x - 9 - r() * 12); g.lineTo((x + nx) / 2, y + thick * k * (0.7 + r() * 0.6)); g.lineTo(nx, y + thick * k * 0.42); x = nx; } g.closePath(); g.fill(); };
  g.fillStyle = cols[0]; drip(0, 1.15); g.fillStyle = cols[1]; drip(0, 0.72);
  for (let x = x0 + 3; x < x1 - 2; x += 4 + r() * 5) line(g, cols[r() > 0.55 ? 2 : 1], 2.4, x, y + 3, x + (r() - 0.5) * 9, y - 5 - r() * 10);
  box(g, cols[2], x0 + 4, y - 1, x1 - x0 - 8, 3, 1.5);
  for (let x = x0 + 26 + r() * 60; x < x1 - 20; x += 70 + r() * 150) { const h = 13 + r() * 7, c = ['#fff', '#ffd84d', '#ff7d8f', '#ffffff'][Math.floor(r() * 4)]; line(g, cols[0], 2, x, y, x + 2, y - h); for (let i = 0; i < 5; i++) disc(g, c, x + 2 + Math.cos(i * 1.257) * 3.4, y - h + Math.sin(i * 1.257) * 3.4, 2.5); disc(g, '#f2a43a', x + 2, y - h, 2.1); }
}


let scene = { idx: -1, scale: 0 };
function dropScene() {
  if (scene.sky) freeLayers([scene.sky, scene.terrain, ...scene.layers.map(l => l.img), ...scene.front.map(l => l.img)]);
  scene = { idx: -1, scale: 0 };
}
function runsInRow(rows, r, tiles) {
  const out = [], n = rows[0].length;
  for (let c = 0; c < n; c++) if (tiles.includes(rows[r][c])) { const s = c; while (c < n && tiles.includes(rows[r][c])) c++; out.push([s, c]); }
  return out;
}
// Stretches of ground at one height: [firstColumn, endColumn, topRow, icy]
function groundRuns(rows) {
  const n = rows[0].length, out = [];
  const top = c => { if (!'1i'.includes(rows[13][c])) return null; let r = 13; while (r > 0 && '1i'.includes(rows[r - 1][c])) r--; return r; };
  for (let c = 0; c < n;) {
    const r = top(c);
    if (r === null) { c++; continue; }
    const s = c, icy = rows[r][c] === 'i';
    while (c < n && top(c) === r && (rows[r][c] === 'i') === icy) c++;
    out.push([s, c, r, icy]);
  }
  return out;
}
function paintTerrain(g, look, scale) {
  const rows = look.rows, n = rows[0].length, runs = groundRuns(rows);
  if (look.decor) look.decor(g, n * T);
  for (let r = 0; r < 13; r++) for (const [a, b] of runsInRow(rows, r, '2')) {
    const x0 = a * T, x1 = b * T, y = r * T;
    if (!inView(g, x0, x1 - x0)) continue;
    g.save(); g.shadowColor = alphaHex(look.shadow, 0.55); g.shadowBlur = 22 * scale; g.shadowOffsetY = 12 * scale; box(g, look.shadow, x0 + 4, y + 6, x1 - x0 - 8, 54, 10); g.restore();
    g.save(); look.platform(g, x0, x1, y, seeded(a * 31 + r * 7 + 1)); g.restore();
  }
  // taller ground first, so lower neighbours overlap its base neatly
  for (const [a, b, r, icy] of [...runs].sort((p, q) => p[2] - q[2])) {
    const x0 = a ? a * T : -40, x1 = b === n ? b * T + 40 : b * T, y = r * T;
    if (!inView(g, x0, x1 - x0)) continue;
    g.save(); look.ground(g, x0, x1, y, seeded(a * 17 + 5), H - y + 40); g.restore();
    if (icy) { g.save(); (look.ice || paintIce)(g, x0, x1, y, seeded(a + 3)); g.restore(); }
    for (const [x, m, near] of [[x0, 1, a - 1], [x1, -1, b]]) { // broken, brightly lit lip beside every drop into a pit
      if (near < 0 || near >= n || '1i'.includes(rows[13][near])) continue;
      g.globalAlpha = 0.95; poly(g, lin(g, 0, y, 0, y + 100, look.rim, alphaHex(look.rim, 0)), x, y + 14, x + m * 7, y + 14, x + m * 4, y + 38, x + m * 8, y + 52, x + m * 3, y + 70, x + m * 5, y + 100, x, y + 100); g.globalAlpha = 1;
    }
  }
}
// Bright edge = safe to stand on. The same light line, with a dark one under it, along the top of every raised block and platform
const SAFE_EDGE = '#ffe68c';
function safeEdge(g, x0, x1, y, k = 1) {
  g.save(); g.globalAlpha = 0.5 * k; box(g, '#1a0b2e', x0 + 3, y + 3.5, x1 - x0 - 6, 4.5, 2);
  g.globalAlpha = k; box(g, SAFE_EDGE, x0 + 2, y - 2, x1 - x0 - 4, 5.5, 2.7); g.restore();
}
function paintIce(g, x0, x1, y, r) {
  box(g, lin(g, 0, y - 3, 0, y + 15, '#ffffff', '#a9e2ff', '#5fb4e6'), x0 + 2, y - 3, x1 - x0 - 4, 17, 8);
  for (let x = x0 + 16; x < x1 - 30; x += 40 + r() * 50) line(g, 'rgba(255,255,255,.9)', 2.4, x, y + 7, x + 12, y + 2, x + 26, y + 2);
}
function paintEdges(g, look) { // painted last, over snow, grass and paint
  const rows = look.rows;
  const n = rows[0].length, solid = '12i', open = (r, c) => solid.includes(rows[r][c]) && rows[r][c] !== 'i' && !(r && (solid + '7').includes(rows[r - 1][c])); // only where there is air above to stand in, not under a bounce pad
  for (let r = 1; r < 13; r++) for (let c = 0; c < n; c++) if (open(r, c)) { const s = c, kind = rows[r][c]; while (c < n && open(r, c) && rows[r][c] === kind) c++; if (inView(g, s * T, (c - s) * T) && !(r < 3 && c - s > 30)) safeEdge(g, s * T, c * T, r * T); c--; }
}
function loadScene(idx) { // sets up a city's layers; keeps only one city in memory
  const scale = Math.min(renderScale, 1.25);
  if (scene.idx === idx && Math.abs(scene.scale - scale) < 0.05) return;
  dropScene();
  const c = CITIES[idx], width = c.rows[0].length * T, scroll = width - W;
  const stream = l => l.paint ? { f: l.f, img: makeStream(Math.ceil(W + scroll * l.f) + 4, l.y0, l.h, l.paint, scale) } : l;
  scene = {
    idx, scale,
    sky: makeStream(W, 0, H, g => c.sky(g), Math.min(1, scale)),
    layers: c.layers.map(stream), front: (c.foreground || []).map(stream),
    terrain: makeStream(width, 0, H, g => { paintTerrain(g, c, scale); paintEdges(g, c); }, scale),
    pits: runsInRow(c.rows, 13, '0'),
  };
}
function drawBackground(cam = camera.x) {
  loadScene(currentLevel);
  const t = reducedMotion ? 0 : frameCount, c = city();
  drawStream(scene.sky, 0);
  for (const l of scene.layers) l.img ? drawStream(l.img, -cam * l.f) : l.live(-cam * l.f, t);
  // A veil of light keeps the scenery behind the action
  ctx.fillStyle = lin(ctx, 0, 0, 0, GROUND_Y, ...c.wash);
  ctx.fillRect(0, 0, W, H);
}
function drawPits() { // cut-away shafts with water at the bottom
  const c = city(), t = reducedMotion ? 0 : frameCount;
  for (const [a, b] of scene.pits) {
    const x = a * T - camera.x, w = (b - a) * T;
    if (x > W || x + w < 0) continue;
    if (c.pitPainter) { ctx.save(); ctx.translate(x, GROUND_Y); c.pitPainter(ctx, w, t); ctx.restore(); continue; }
    // hard-edged, near-black mouth with the far rim catching the light
    box(ctx, c.pit[1], x - 6, GROUND_Y - 24, w + 12, H - GROUND_Y + 24);
    box(ctx, alphaHex(c.rim, 0.8), x - 6, GROUND_Y - 27, w + 12, 4);
    box(ctx, lin(ctx, 0, GROUND_Y - 23, 0, GROUND_Y + 26, alphaHex(c.rim, 0.22), alphaHex(c.rim, 0)), x - 6, GROUND_Y - 23, w + 12, 50);
    for (let k = 0; k < 2; k++) {
      ctx.fillStyle = k ? lin(ctx, 0, 900, 0, H, c.pit[0], c.pit[1]) : alphaHex(c.pit[0], 0.5);
      ctx.beginPath(); ctx.moveTo(x - 6, H);
      for (let i = 0; i <= w + 12; i += 12) ctx.lineTo(x - 6 + i, 900 + k * 9 + Math.sin(i * 0.05 + t * (0.05 + k * 0.02) + k * 2 + a) * 4);
      ctx.lineTo(x + w + 6, H); ctx.fill();
    }
    ctx.globalAlpha = 0.6; for (let i = 0; i < 3; i++) box(ctx, '#ffffff', x + ((i * 57 + t * 0.4 + a * 13) % w), 921 + i * 11, 20, 2, 1); ctx.globalAlpha = 1;
  }
}
function drawTiles() {
  loadScene(currentLevel);
  drawPits();
  drawStream(scene.terrain, -camera.x);
}
function drawForeground() { for (const l of scene.front) l.img ? drawStream(l.img, -camera.x * l.f) : l.live(-camera.x * l.f, reducedMotion ? 0 : frameCount); }
