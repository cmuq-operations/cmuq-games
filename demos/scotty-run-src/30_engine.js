// ============================================================
// ART TOOLKIT
// Everything is drawn in code. Scenery is painted once into offscreen layers when a
// level loads, then the layers slide at different speeds; only moving things are
// redrawn every frame.
// ============================================================
const FD = '"Lilita One", "Arial Black", sans-serif';      // display lettering
const FB = 'Fredoka, "Trebuchet MS", "Segoe UI", sans-serif'; // everything else
const TAU = Math.PI * 2;

let renderScale = 1;   // canvas pixels per game unit
let qualityCap = 2;    // lowered automatically on slow devices

function fitCanvas() {
  const css = canvas.getBoundingClientRect().width || W;
  const want = css * (window.devicePixelRatio || 1) / W;
  const next = Math.max(0.6, Math.min(want, qualityCap, 2));
  if (Math.abs(next - renderScale) < 0.02 && canvas.width === Math.round(W * renderScale)) return;
  renderScale = next;
  canvas.width = Math.round(W * renderScale);
  canvas.height = Math.round(H * renderScale);
}

// Small deterministic random generator, so scenery is the same every time
function seeded(seed) {
  let s = seed % 2147483647 || 1;
  const next = () => (s = (s * 16807) % 2147483647) / 2147483647;
  next(); next();
  return next;
}
function alphaHex(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
}
// Gradients: pass colours evenly spaced, or [stop, colour] pairs
function addStops(grad, stops) {
  stops.forEach((c, i) => Array.isArray(c) ? grad.addColorStop(c[0], c[1]) : grad.addColorStop(i / Math.max(1, stops.length - 1), c));
  return grad;
}
function lin(g, x0, y0, x1, y1, ...stops) { return addStops(g.createLinearGradient(x0, y0, x1, y1), stops); }
function rad(g, x, y, r, ...stops) { return addStops(g.createRadialGradient(x, y, 0, x, y, r), stops); }
// Soft round light. On the live canvas it is stamped from a cached sprite, which is far cheaper.
const softSprites = {};
function softSprite(kind, hex, mid) {
  const key = kind + hex;
  if (!softSprites[key]) {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const q = c.getContext('2d');
    q.fillStyle = rad(q, 64, 64, 64, alphaHex(hex, 1), alphaHex(hex, mid), alphaHex(hex, 0));
    q.fillRect(0, 0, 128, 128);
    softSprites[key] = c;
  }
  return softSprites[key];
}
function stamp(sprite, x, y, rx, ry, a) {
  const keep = ctx.globalAlpha;
  ctx.globalAlpha = keep * Math.max(0, Math.min(1, a));
  ctx.drawImage(sprite, x - rx, y - ry, rx * 2, ry * 2);
  ctx.globalAlpha = keep;
}
function glow(g, x, y, r, hex, a) {
  if (g === ctx) { stamp(softSprite('glow', hex, 0.35), x, y, r, r, a); return; }
  g.fillStyle = rad(g, x, y, r, alphaHex(hex, a), alphaHex(hex, a * 0.35), alphaHex(hex, 0));
  g.fillRect(x - r, y - r, r * 2, r * 2);
}
// Light added to a sky: brightens instead of greying it
function skyGlow(g, x, y, r, hex, a) {
  g.save(); g.globalCompositeOperation = 'screen';
  g.fillStyle = rad(g, x, y, r, [0, alphaHex(hex, a)], [0.25, alphaHex(hex, a * 0.55)], [0.6, alphaHex(hex, a * 0.14)], [1, alphaHex(hex, 0)]);
  g.fillRect(x - r, y - r, r * 2, r * 2);
  g.restore();
}
// Filled polygon from a flat list of coordinates
function poly(g, fill, ...p) {
  g.fillStyle = fill;
  g.beginPath();
  for (let i = 0; i < p.length; i += 2) i ? g.lineTo(p[i], p[i + 1]) : g.moveTo(p[i], p[i + 1]);
  g.closePath();
  g.fill();
}
function box(g, fill, x, y, w, h, r) {
  g.fillStyle = fill;
  if (!r) { g.fillRect(x, y, w, h); return; }
  roundPath(g, x, y, w, h, r);
  g.fill();
}
function roundPath(g, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}
function disc(g, fill, x, y, rx, ry = rx, rot = 0) {
  g.fillStyle = fill;
  g.beginPath();
  g.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, TAU);
  g.fill();
}
function line(g, color, width, ...p) {
  g.strokeStyle = color;
  g.lineWidth = width;
  g.beginPath();
  for (let i = 0; i < p.length; i += 2) i ? g.lineTo(p[i], p[i + 1]) : g.moveTo(p[i], p[i + 1]);
  g.stroke();
}

// True once every `n` game frames, however often the screen refreshes
const lastFired = {};
function everyFrames(key, n) {
  if (frameCount >= (lastFired[key] || 0) && frameCount < (lastFired[key] || 0) + n) return false;
  lastFired[key] = frameCount;
  return true;
}

// --- Streamed layers -------------------------------------------------
// A layer can be thousands of pixels wide. It is painted in slices as they come into view,
// one slice ahead of the camera, and slices left behind are recycled. paint(g, w) draws the
// WHOLE layer every time (the slice clips it), so painters must be deterministic: use
// seeded(), never Math.random(). Skip what is out of sight with inView(g, x, width).
const SLICE = 640;
const spare = []; // recycled canvases
function takeCanvas(w, h) {
  const i = spare.findIndex(c => c.width === w && c.height === h);
  if (i >= 0) { const c = spare.splice(i, 1)[0]; const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); return c; }
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}
function freeCanvas(c) { c.width = c.height = 0; }
function makeStream(w, y0, h, paint, scale) {
  return { w, y0, h, paint, scale: Math.round(SLICE * scale) / SLICE, slices: new Map() };
}
function paintSlice(L, i) {
  const sw = SLICE + 2; // two pixels of overlap hide the joins
  const c = takeCanvas(Math.ceil(sw * L.scale), Math.ceil(L.h * L.scale)), g = c.getContext('2d');
  if (!g) throw new Error('out of canvas memory');
  g.save();
  g.scale(L.scale, L.scale);
  g.translate(-i * SLICE, -L.y0);
  g.lineCap = g.lineJoin = 'round';
  g.view = { x: i * SLICE, y: L.y0, w: sw, h: L.h, scale: L.scale };
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.textAlign = 'left'; g.shadowBlur = 0; g.shadowColor = 'transparent';
  L.paint(g, L.w);
  g.restore();
  L.slices.set(i, c);
  return c;
}
let sliceBudget = 1; // slices that may be painted ahead of time this frame
function drawStream(L, x, target = ctx) {
  const first = Math.max(0, Math.floor(-x / SLICE)), last = Math.min(Math.ceil(L.w / SLICE) - 1, Math.floor((W - x) / SLICE));
  for (let i = first; i <= last; i++) {
    const c = L.slices.get(i) || paintSlice(L, i);
    target.drawImage(c, x + i * SLICE, L.y0, c.width / L.scale, c.height / L.scale);
  }
  for (const i of L.slices.keys()) if (i < first - 1 || i > last + 1) { const c = L.slices.get(i); L.slices.delete(i); if (spare.length < 6) spare.push(c); else freeCanvas(c); }
  if (sliceBudget > 0 && last + 1 < L.w / SLICE && !L.slices.has(last + 1)) { sliceBudget--; paintSlice(L, last + 1); }
}
function freeStream(L) { for (const c of L.slices.values()) freeCanvas(c); L.slices.clear(); }
function inView(g, x, w = 0, pad = 60) { return !g.view || (x + w > g.view.x - pad && x < g.view.x + g.view.w + pad); }
// Mirror what the layer shows above `y` onto water below it
function reflect(g, y, squash = 0.5, alpha = 0.42) {
  const v = g.view, c = document.createElement('canvas');
  c.width = g.canvas.width; c.height = g.canvas.height;
  c.getContext('2d').drawImage(g.canvas, 0, 0);
  return () => { // call after painting the water
    g.save();
    g.beginPath(); g.rect(v.x, y, v.w, v.y + v.h - y); g.clip();
    g.globalAlpha = alpha;
    g.translate(0, y); g.scale(1, -squash); g.translate(0, -y);
    g.drawImage(c, v.x, v.y, c.width / v.scale, c.height / v.scale);
    g.restore();
    freeCanvas(c);
  };
}
// A one-off picture, e.g. the title ground
function makeLayer(w, y0, h, paint, scale = Math.min(renderScale, 1.25)) { return makeStream(w, y0, h, paint, scale); }
function drawLayer(L, x) { drawStream(L, x); }
function freeLayers(list) { for (const L of list) if (L && L.slices) freeStream(L); }

// Cached drawings for anything detailed that is drawn every frame. paint(g) uses a w x h box
// with the origin at its centre; stamp it with putSprite.
const spriteCache = new Map();
function sprite(key, w, h, paint) {
  let s = spriteCache.get(key);
  if (!s) {
    const k = 2, c = document.createElement('canvas');
    c.width = Math.ceil(w * k); c.height = Math.ceil(h * k);
    const g = c.getContext('2d');
    g.scale(k, k); g.translate(w / 2, h / 2); g.lineCap = g.lineJoin = 'round';
    paint(g);
    s = { c, w, h };
    spriteCache.set(key, s);
  }
  return s;
}
function putSprite(g, s, x, y, k = 1) { g.drawImage(s.c, x - s.w * k / 2, y - s.h * k / 2, s.w * k, s.h * k); }
function clearSprites() { for (const s of spriteCache.values()) freeCanvas(s.c); spriteCache.clear(); }

// Tint whatever is already painted on a layer: this is what gives distance its haze
function haze(g, w, y0, y1, ...stops) {
  g.save();
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = lin(g, 0, y0, 0, y1, ...stops);
  g.fillRect(0, y0, w, y1 - y0);
  g.restore();
}

// --- Scenery building blocks ---------------------------------------
// Rolling outline made of a few sine waves; returns height at x
function ridge(y, amp, seed, wave = 1) {
  const r = seeded(seed), k = [];
  for (let i = 0; i < 5; i++) k.push([r() * TAU, (0.0012 + r() * 0.0016) * (i + 1) * wave, 1 / (i + 1)]);
  return x => y - amp * k.reduce((s, [p, f, a]) => s + Math.sin(x * f + p) * a, 0) / 1.6;
}
function hillPath(g, fn, w, bottom, step = 12) {
  g.beginPath();
  g.moveTo(-20, bottom);
  for (let x = -20; x <= w + 20; x += step) g.lineTo(x, fn(x));
  g.lineTo(w + 20, bottom);
  g.closePath();
}
function windowGrid(g, x, y, w, h, o) {
  const r = seeded(o.seed || 7), { cw = 5, ch = 6, gx = 5, gy = 7, lit = 0.5, colors = ['#ffd98a'], alpha = 0.9 } = o;
  const cols = Math.floor((w + gx) / (cw + gx)), ox = x + (w - cols * (cw + gx) + gx) / 2;
  for (let yy = y; yy + ch <= y + h; yy += ch + gy) {
    for (let i = 0; i < cols; i++) {
      if (r() > lit) continue;
      g.globalAlpha = alpha * (0.45 + r() * 0.55);
      g.fillStyle = colors[Math.floor(r() * colors.length)];
      g.fillRect(ox + i * (cw + gx), yy, cw, ch);
    }
  }
  g.globalAlpha = 1;
}
function palmTree(g, x, y, h, o = {}) {
  const { lean = 0, seed = 3, trunk = '#2c1a3a', leaf = '#2c1a3a', light = null, size = 1 } = o;
  const r = seeded(seed), tx = x + lean, ty = y - h;
  g.strokeStyle = trunk;
  for (let i = 0; i < 14; i++) { // tapering, ringed trunk
    const a = i / 14, b = (i + 1.25) / 14, q = t => x + lean * t * t;
    g.lineWidth = (9 - 4 * a) * size;
    g.beginPath(); g.moveTo(q(a), y - h * a); g.lineTo(q(b), y - h * b); g.stroke();
  }
  if (light) { g.globalAlpha = 0.5; line(g, light, 1.6 * size, x + 3 * size, y, x + lean * 0.3 + 3 * size, y - h * 0.55, tx + 2 * size, ty); g.globalAlpha = 1; }
  const fronds = 13;
  for (let i = 0; i < fronds; i++) {
    const a = -Math.PI * 1.13 + (i / (fronds - 1)) * Math.PI * 1.26 + (r() - 0.5) * 0.15;
    const L = (58 + r() * 26) * size, ex = tx + Math.cos(a) * L, ey = ty + Math.sin(a) * L * 0.62 + 24 * size;
    const mx = tx + Math.cos(a) * L * 0.55, my = ty + Math.sin(a) * L * 0.95 - 8 * size;
    const lit = light && Math.sin(a) < 0.1;
    g.strokeStyle = leaf;
    for (let k = 1; k <= 15; k++) {
      const t = k / 15, u = 1 - t;
      const px = u * u * tx + 2 * u * t * mx + t * t * ex, py = u * u * ty + 2 * u * t * my + t * t * ey;
      const dx = 2 * u * (mx - tx) + 2 * t * (ex - mx), dy = 2 * u * (my - ty) + 2 * t * (ey - my), d = Math.hypot(dx, dy) || 1;
      const l = (1 - Math.abs(t - 0.42)) * 17 * size;
      g.lineWidth = 2.2 * size;
      g.beginPath();
      g.moveTo(px - (dy / d) * l * 0.75 + (dx / d) * l * 0.7, py + (dx / d) * l * 0.75 + (dy / d) * l * 0.7);
      g.lineTo(px, py);
      g.lineTo(px + (dy / d) * l * 0.5 + (dx / d) * l * 0.8, py - (dx / d) * l * 0.5 + (dy / d) * l * 0.8);
      g.stroke();
      if (lit && k > 2 && k % 2) { // light catching the upper edge
        g.strokeStyle = light; g.lineWidth = 1.3 * size; g.globalAlpha = 0.75;
        g.beginPath(); g.moveTo(px, py - 1); g.lineTo(px + (dy / d) * l * 0.45 + (dx / d) * l * 0.75, py - (dx / d) * l * 0.45 + (dy / d) * l * 0.75); g.stroke();
        g.strokeStyle = leaf; g.globalAlpha = 1;
      }
    }
    g.lineWidth = 2.6 * size;
    g.beginPath(); g.moveTo(tx, ty); g.quadraticCurveTo(mx, my, ex, ey); g.stroke();
  }
}
// Leafy tree: a crown of many small clumps, shaded from the lit side
function leafTree(g, x, y, s, dark, mid, light, seed = 1) {
  const r = seeded(seed * 97 + 11), R = 27 * s, cy = y - 56 * s;
  poly(g, dark, x - 4 * s, y, x - 2 * s, y - 40 * s, x + 2 * s, y - 40 * s, x + 4 * s, y);
  line(g, dark, 2 * s, x, y - 26 * s, x - 12 * s, y - 46 * s); line(g, dark, 2 * s, x, y - 22 * s, x + 13 * s, y - 44 * s);
  const leaves = [];
  for (let i = 0; i < 34; i++) { const a = r() * TAU, d = Math.sqrt(r()); leaves.push([x + Math.cos(a) * d * R * 1.15, cy + Math.sin(a) * d * R * 0.82, (6 + r() * 5) * s]); }
  for (const [a, b, c] of leaves) disc(g, dark, a, b + 2 * s, c * 1.15);
  for (const [a, b, c] of leaves) if (b < cy + R * 0.42) disc(g, mid, a + 1 * s, b, c * 0.92);
  for (const [a, b, c] of leaves) if (b < cy - R * 0.05 || (a > x && b < cy + R * 0.2)) disc(g, light, a + 2 * s, b - 2.5 * s, c * 0.55);
}
function cumulus(g, x, y, s, top, bottom, seed = 1) {
  const r = seeded(seed * 131 + 5), puffs = [];
  for (let i = 0; i < 9; i++) {
    const t = i / 8;
    puffs.push([x + (t - 0.5) * 230 * s, y - Math.sin(t * Math.PI) * (34 + r() * 40) * s, (24 + Math.sin(t * Math.PI) * 34 + r() * 10) * s]);
  }
  g.fillStyle = lin(g, 0, y - 110 * s, 0, y + 30 * s, top, top, bottom);
  g.beginPath();
  for (const [a, b, c] of puffs) { g.moveTo(a + c, b); g.arc(a, b, c, 0, TAU); }
  g.fill();
  g.save();
  g.clip();
  for (const [a, b, c] of puffs) disc(g, rad(g, a + c * 0.25, b - c * 0.35, c, alphaHex('#ffffff', 0.75), alphaHex('#ffffff', 0)), a + c * 0.25, b - c * 0.35, c);
  g.restore();
  g.fillStyle = bottom;
}
function streakCloud(g, x, y, w, h, color, a) {
  if (g === ctx) { stamp(softSprite('mist', color, 0.6), x, y, w, h, a); return; }
  g.save();
  g.translate(x, y); g.scale(w / 100, h / 100);
  g.fillStyle = rad(g, 0, 0, 100, alphaHex(color, a), alphaHex(color, a * 0.6), alphaHex(color, 0));
  g.beginPath(); g.arc(0, 0, 100, 0, TAU); g.fill();
  g.restore();
}
