// ============================================================
// SCOTTY — a Scottish terrier: long bearded muzzle, bushy brows, pricked ears,
// low barrel body with a feathered skirt, and a red and green tartan scarf.
// Drawn facing right; the origin is the ground between his feet.
// ============================================================
const FUR = { base: '#242733', far: '#15171f', light: '#454b60', strand: '#6d7590', nose: '#0c0d12' };
let tartanSwatch = null;
function tartan() { // woven once, reused as a repeating pattern
  if (tartanSwatch) return tartanSwatch;
  const c = document.createElement('canvas');
  c.width = c.height = 24;
  const g = c.getContext('2d');
  g.fillStyle = '#c41230'; g.fillRect(0, 0, 24, 24);
  g.fillStyle = 'rgba(28,96,52,.85)'; g.fillRect(4, 0, 7, 24); g.fillRect(0, 4, 24, 7);
  g.fillStyle = 'rgba(10,40,24,.55)'; g.fillRect(4, 4, 7, 7);
  g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(17, 0, 1.4, 24); g.fillRect(0, 17, 24, 1.4);
  g.fillStyle = 'rgba(255,214,80,.75)'; g.fillRect(7, 0, 1, 24); g.fillRect(0, 7, 24, 1);
  return (tartanSwatch = c);
}
function tartanFill(g) { return g.createPattern(tartan(), 'repeat'); }

// --- Head -------------------------------------------------------------
// Origin at the neck joint. Options (all optional):
//   blink hurt dead pant   expressions          ear    both ears back (+) or forward (-), radians
//   happy                  smiling, eyes closed flop   ear tips trailing back (+) or forward (-)
//   wide                   startled, eyes round flutter ears streaming straight up, 0..1
//   yawn 0..1              mouth wide open      look   -1 up .. 1 down (eyes only; the neck is the caller's)
//   gaze [x, y]            pupil offset, -1..1  bone   a bone in his mouth
//   hat   'cap' | 'helmet' | 'hardhat' | 'shades' | 'earmuffs'
//   goggles                true over the eyes, 'up' pushed onto the forehead
//   rim, rimWidth          outline colour       hideEars
function scottyHeadShapes(g) { // outline, shared by the rim light and the fill
  g.beginPath();
  g.moveTo(-9, 2); g.bezierCurveTo(-13, -14, -7, -25, 5, -26); g.lineTo(18, -25);
  g.quadraticCurveTo(24, -24, 25, -18); g.lineTo(40, -16); g.bezierCurveTo(46, -15, 46, -6, 41, -5);
  g.lineTo(41, 2); g.lineTo(39, 11); g.lineTo(34, 6); g.lineTo(32, 17); g.lineTo(27, 8); g.lineTo(23, 15); g.lineTo(19, 5); g.lineTo(12, 8);
  g.closePath();
}
function scottyEarPath(g, flop, up) { g.beginPath(); g.moveTo(-7, 4); g.quadraticCurveTo(-6 - flop * 3, -12, -flop * 11, -23 - up * 8 + Math.abs(flop) * 4); g.quadraticCurveTo(7 - flop * 4, -11, 8, 4); g.closePath(); }
function scottyEar(g, x, tilt, fill, inner, flop = 0, up = 0) {
  g.save(); g.translate(x, -22); g.rotate(tilt);
  g.fillStyle = fill; scottyEarPath(g, flop, up); g.fill();
  if (inner) { g.fillStyle = '#a65f6c'; g.beginPath(); g.moveTo(-2, 2); g.quadraticCurveTo(-1 - flop * 2, -9, 1.4 - flop * 7, -15 - up * 4 + Math.abs(flop) * 2); g.quadraticCurveTo(5 - flop * 3, -8, 5, 2); g.closePath(); g.fill(); }
  g.restore();
}
function scottyBeard(g, k) { // chin whiskers, dropping open with the jaw
  g.save(); g.translate(21, -3); g.rotate(k * 0.34); g.translate(-21, 3 + k * 5);
  g.beginPath(); g.moveTo(17, -3); g.lineTo(39, -3); g.lineTo(38.5, 7); g.lineTo(34, 3); g.lineTo(31.5, 13); g.lineTo(27, 5); g.lineTo(23, 11); g.lineTo(20, 2); g.closePath();
  g.restore();
}
function paintScottyHead(g, p = {}) {
  const ear = p.ear || 0, t = p.t || 0, yawn = p.yawn || 0, open = Math.max(yawn, p.happy ? 0.42 : 0);
  const flop = p.flop || 0, up = p.flutter || 0, topHat = p.hat === 'cap' || p.hat === 'hardhat', splay = topHat ? 1 : 0;
  // near and far ear: x, tilt. Under a hat with a crown they lean out to either side of it
  const flap = up ? Math.sin(t * 0.9) * 0.1 * up : 0;
  const near = [-1 - splay * 5, -0.12 - ear * (1 - up) - splay * 0.5 + flap], far = [12 + splay * 6, 0.1 - ear * 0.7 * (1 - up) + splay * 0.42 - flap];
  if (p.rim) { // light catching his outline, so black fur reads against any sky
    g.strokeStyle = p.rim; g.lineWidth = p.rimWidth || 4; g.lineJoin = 'round';
    if (open > 0.1) { scottyBeard(g, open); g.stroke(); }
    scottyHeadShapes(g); g.stroke();
    for (const [x, tl] of [near, far]) { g.save(); g.translate(x, -22); g.rotate(tl); scottyEarPath(g, flop, up); g.stroke(); g.restore(); }
  }
  if (!p.hideEars) scottyEar(g, far[0], far[1], FUR.far, false, flop, up);
  scottyHeadShapes(g); g.fillStyle = lin(g, 0, -28, 6, 16, '#333849', FUR.base, FUR.far); g.fill();
  if (!p.hideEars && p.hat !== 'helmet') scottyEar(g, near[0], near[1], FUR.base, true, flop, up);
  if (open > 0.1) { // jaw dropped behind the upper lip
    scottyBeard(g, open); g.fillStyle = '#3a4054'; g.fill();
  }
  // muzzle and beard, a shade lighter with long strands
  g.fillStyle = lin(g, 0, -16, 0, 16, '#4b5268', '#2f3444');
  g.beginPath(); g.moveTo(17, -10); g.quadraticCurveTo(24, -17, 40, -15); g.quadraticCurveTo(45, -10, 41, -5); g.lineTo(41, 1); g.lineTo(38.5, 9); g.lineTo(34, 4); g.lineTo(31.5, 15); g.lineTo(27, 6); g.lineTo(23, 13); g.lineTo(20, 3); g.closePath(); g.fill();
  g.lineCap = 'round';
  for (const [a, b, c, d] of [[24, -3, 23, 8], [28, -3, 27.5, 4], [32, -3, 31.6, 11], [36, -3, 36.6, 5], [21, -8, 19, 0]]) line(g, FUR.strand, 1.2, a, b, c, d);
  // cheek and skull highlights
  g.globalAlpha *= 0.55; for (const [a, b, c, d] of [[-6, -8, -7, 0], [-1, -4, -3, 4], [5, -2, 4, 5], [2, -23, 9, -24]]) line(g, FUR.light, 1.8, a, b, c, d); g.globalAlpha /= 0.55;
  // mouth
  if (open > 0.1) {
    const d = 4 + open * 15;
    g.fillStyle = '#6d1c2e'; g.beginPath(); g.moveTo(23, -6); g.quadraticCurveTo(33, -3, 41.5, -7); g.quadraticCurveTo(41, d - 4, 33, d); g.quadraticCurveTo(25, d - 2, 23, -6); g.fill();
    disc(g, '#f0818c', 32.6, d * 0.62, 5.6, 3 + open * 3.4, -0.25);
    poly(g, '#fff', 37.4, -5.4, 40.6, -6.6, 39.4, -1.6); if (open > 0.6) poly(g, '#fff', 27, -4.8, 30, -4.2, 28.4, -0.8);
  } else if (p.pant) { g.fillStyle = '#7a2334'; g.beginPath(); g.moveTo(25, -4); g.quadraticCurveTo(33, -1, 40, -5); g.quadraticCurveTo(36, 4, 28, 1); g.fill(); g.fillStyle = '#f0818c'; g.beginPath(); g.ellipse(34, 2 + Math.sin(t * 0.3) * 1, 3.6, 5.6, -0.15, 0, TAU); g.fill(); }
  else if (p.wide) { disc(g, '#6d1c2e', 34, -2.6, 3.4, 3); }
  else { g.strokeStyle = '#0f1016'; g.lineWidth = 1.7; g.beginPath(); g.moveTo(40, -5); g.quadraticCurveTo(33, -1, 25, p.hurt || p.dead ? -1 : -5); g.stroke(); }
  if (p.bone) { // his prize, held across the jaw
    g.save(); g.translate(33, -1); g.rotate(0.06); g.fillStyle = '#c9b993'; scottyBone(g, 1.6); g.fill(); g.fillStyle = '#fff8e4'; scottyBone(g, 0); g.fill(); g.restore();
    for (const x of [28, 32, 36]) line(g, FUR.strand, 1.4, x, -6, x - 0.4, -0.5);
  }
  // nose
  disc(g, FUR.nose, 42, -12.5, 4.6, 3.8); disc(g, '#9aa4c0', 43, -14, 1.5, 0.9);
  // eye
  const lift = p.wide ? -3 : p.happy ? -1.6 : yawn * -1.5;
  if (p.dead) { line(g, '#fff', 2.4, 13, -18, 20, -11); line(g, '#fff', 2.4, 20, -18, 13, -11); }
  else if (p.happy) { g.strokeStyle = '#f4f6ff'; g.lineWidth = 2.5; g.beginPath(); g.arc(16, -11.6, 4.6, 1.1 * Math.PI, 1.9 * Math.PI); g.stroke(); }
  else if (p.blink || p.hurt || yawn > 0.45) { g.strokeStyle = '#e8ecf8'; g.lineWidth = 2.2; g.beginPath(); if (p.hurt) { g.moveTo(12, -17); g.lineTo(18, -13.5); g.lineTo(12, -10.5); } else g.arc(16, -15, 4.4, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); }
  else {
    const big = p.wide ? 1.16 : 1, small = p.wide ? 0.72 : 1, q = p.gaze || [0, p.look || 0], dx = Math.max(-1, Math.min(1, q[0])) * 1.7, dy = Math.max(-1, Math.min(1, q[1])) * 2.1;
    disc(g, '#fbfcff', 16, -14.5, 5.4 * big, 5.8 * big); disc(g, '#6b3d18', 17.6 + dx, -14.2 + dy, 3.9 * small, 4.3 * small); disc(g, '#0b0b10', 18 + dx, -14.2 + dy, 2.7 * small, 3.2 * small); disc(g, '#fff', 19 + dx * 0.7, -16 + dy * 0.7, 1.5);
  }
  if (p.goggles && p.goggles !== 'up') scottyGoggles(g, 0);
  if (p.hat === 'shades') scottyShades(g);
  // brow: swept tufts over the eye
  g.save(); g.translate(0, lift);
  g.fillStyle = lin(g, 6, -26, 28, -16, '#5d6580', '#3b4154');
  g.beginPath(); g.moveTo(5, -23); g.quadraticCurveTo(15, -30, 25, -24); g.lineTo(31, -19.5); g.lineTo(24.5, -20); g.lineTo(24, -16.6); g.lineTo(19.5, -20); g.lineTo(16, -17.6); g.lineTo(13, -20.6); g.lineTo(9, -18.6); g.closePath(); g.fill();
  g.restore();
  if (p.hat && p.hat !== 'shades') scottyHat(g, p, near, flop, up, t);
  if (p.goggles === 'up') scottyGoggles(g, 1);
}
function scottyBone(g, dy) { g.beginPath(); g.moveTo(-9, -2.4 + dy); g.lineTo(9, -2.4 + dy); for (const [x, a] of [[10, 0], [-10, Math.PI]]) for (const m of [-1, 1]) { g.moveTo(x + 4.2, m * 2.9 + dy); g.arc(x, m * 2.9 + dy, 4.2, 0, TAU); } g.rect(-10, -2.8 + dy, 20, 5.6); }

// --- Things to wear -----------------------------------------------------
function scottyRimmed(g, rim, path, fill, w = 3.4) { if (rim) { g.strokeStyle = rim; g.lineWidth = w; path(); g.stroke(); } path(); g.fillStyle = fill; g.fill(); }
function scottyHat(g, p, near, flop, up, t) {
  const rim = p.rim;
  if (p.hat === 'cap') { // mortarboard
    g.save(); g.translate(6, -27); g.rotate(-0.09);
    const band = () => { g.beginPath(); g.moveTo(-13, -6); g.lineTo(14, -6); g.quadraticCurveTo(16, 2, 14, 5.6); g.quadraticCurveTo(0, 2.6, -13, 7); g.quadraticCurveTo(-14, 0, -13, -6); g.closePath(); }, board = () => { g.beginPath(); g.moveTo(-26, -7); g.lineTo(3, -16); g.lineTo(31, -7); g.lineTo(2, 2.5); g.closePath(); };
    if (rim) { g.strokeStyle = rim; g.lineWidth = 3.4; band(); g.stroke(); board(); g.stroke(); }
    band(); g.fillStyle = lin(g, -13, 0, 14, 0, '#2b2747', '#4a4576', '#1f1b36'); g.fill(); board(); g.fillStyle = '#151226'; g.fill();
    g.fillStyle = lin(g, -26, -14, 30, 0, '#5a5686', '#35315a', '#27233f'); g.beginPath(); g.moveTo(-26, -8.4); g.lineTo(3, -17); g.lineTo(31, -8.4); g.lineTo(2, 0.6); g.closePath(); g.fill();
    line(g, 'rgba(255,255,255,.35)', 1.2, -23, -8.6, 3, -16);
    const s = Math.sin(t * 0.1) * 2.4 + flop * -7; // tassel
    g.strokeStyle = '#c98f1a'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(2, -8.4); g.quadraticCurveTo(-13, -9, -20, -5); g.quadraticCurveTo(-22, 0, -21.6 + s * 0.6, 5); g.stroke();
    g.strokeStyle = '#ffd24d'; g.lineWidth = 1.2; g.stroke();
    for (const i of [-1.6, 0, 1.6]) line(g, i ? '#e9b13c' : '#ffe08a', 2, -21.6 + s * 0.6, 5, -21.6 + s + i * 1.3, 14);
    disc(g, '#ffd24d', -21.6 + s * 0.6, 5, 2.7, 2.3); disc(g, '#ffd24d', 2, -8.4, 2.4, 1.6);
    g.restore();
  } else if (p.hat === 'hardhat') {
    g.save(); g.translate(6, -24); g.rotate(-0.05);
    scottyRimmed(g, rim, () => { g.beginPath(); g.moveTo(-15, 1); g.bezierCurveTo(-15, -22, 17, -24, 19, 0); g.closePath(); }, lin(g, -14, -18, 16, 2, '#fff0a0', '#ffc928', '#e09a10'));
    g.fillStyle = '#ffdf6a'; g.beginPath(); g.moveTo(-2, 0); g.bezierCurveTo(-3, -17, 6, -21, 8, -18.6); g.bezierCurveTo(5, -14, 4, -8, 4.4, 0); g.closePath(); g.fill();
    scottyRimmed(g, rim, () => roundPath(g, -18, -2, 46, 5.4, 2.7), lin(g, 0, -2, 0, 4, '#ffd84a', '#c98410'), 3);
    line(g, 'rgba(255,255,255,.8)', 2, -10, -8, -5, -13); g.restore();
  } else if (p.hat === 'helmet') { // buggy driver's helmet, with holes for the ears
    scottyRimmed(g, rim, () => { g.beginPath(); g.moveTo(-13, -5); g.bezierCurveTo(-18, -34, 13, -40, 25, -22); g.lineTo(23, -18.6); g.quadraticCurveTo(10, -23, 5, -16); g.quadraticCurveTo(4, -9, -1, -4); g.closePath(); }, lin(g, -12, -32, 14, -4, '#ff6b78', '#d0142f', '#86091f'));
    g.save(); g.beginPath(); g.moveTo(-13, -5); g.bezierCurveTo(-18, -34, 13, -40, 25, -22); g.lineTo(23, -18.6); g.quadraticCurveTo(10, -23, 5, -16); g.quadraticCurveTo(4, -9, -1, -4); g.closePath(); g.clip();
    g.strokeStyle = '#fff'; g.lineWidth = 4.4; g.beginPath(); g.moveTo(-14, -16); g.bezierCurveTo(-6, -31, 10, -33, 25, -24); g.stroke(); g.restore();
    line(g, 'rgba(255,255,255,.65)', 1.8, -9, -21, -4, -27);
    line(g, '#2a1a22', 2.4, 1, -5, 8, 6, 17, 8); // chin strap
    if (!p.hideEars) { disc(g, '#5a0716', -2.4, -24, 9, 5.4, -0.2); scottyEar(g, near[0], near[1], FUR.base, true, flop, up); }
  } else if (p.hat === 'earmuffs') {
    g.strokeStyle = '#7f0f24'; g.lineWidth = 4.6; g.beginPath(); g.moveTo(-3, -20); g.bezierCurveTo(-2, -37, 15, -37, 17, -23); g.stroke(); g.strokeStyle = '#ff7484'; g.lineWidth = 2; g.stroke();
    const fluff = (x, y, r, c1, c2) => { const path = () => { g.beginPath(); for (let i = 0; i < 11; i++) { const a = i / 11 * TAU; g.moveTo(x, y); g.arc(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.44, 0, TAU); } }; scottyRimmed(g, rim, path, c1, 3); disc(g, c2, x - r * 0.12, y - r * 0.16, r * 0.66); disc(g, 'rgba(255,255,255,.45)', x - r * 0.3, y - r * 0.38, r * 0.24); };
    fluff(-2, -17, 11, '#c41230', '#e8394f');
  }
}
function scottyShades(g) {
  line(g, '#0d0d14', 3.6, -3, -18.5, 12, -18.4);
  const lens = (x, w, grow) => { g.beginPath(); g.moveTo(x - grow, -21 - grow); g.lineTo(x + w + grow, -20.4 - grow); g.quadraticCurveTo(x + w + grow + 0.6, -7 + grow, x + w * 0.52, -6.6 + grow); g.quadraticCurveTo(x - grow - 0.6, -7.4 + grow, x - grow, -21 - grow); g.closePath(); };
  for (const [x, w] of [[27.4, 6.4], [8.6, 15.4]]) {
    lens(x, w, 1.2); g.fillStyle = '#0d0d14'; g.fill(); lens(x, w, -0.9); g.fillStyle = lin(g, x, -21, x + w * 0.6, -6, '#2d3f7c', '#8a4a9c', '#ff8f6a'); g.fill();
    line(g, 'rgba(255,255,255,.85)', w * 0.13, x + w * 0.24, -17, x + w * 0.42, -11.6);
  }
  line(g, '#0d0d14', 3, 9, -20.6, 33.6, -19.6);
}
function scottyGoggles(g, up) {
  g.save(); if (up) { g.translate(-4, -9.5); g.rotate(-0.12); }
  g.strokeStyle = '#3b2416'; g.lineWidth = 5.4; g.beginPath(); g.moveTo(-11, -10); g.quadraticCurveTo(-2, -16, 9, -15.6); g.stroke(); g.strokeStyle = '#8a5a34'; g.lineWidth = 2.4; g.stroke();
  disc(g, '#3b2416', 29, -14.6, 5.2, 6.2); disc(g, '#cfeefa', 29.6, -14.6, 3.2, 4.4);
  if (up) { disc(g, '#3b2416', 17, -14.6, 9.4, 9); disc(g, '#c98f3c', 17, -14.6, 8, 7.6); disc(g, lin(g, 11, -20, 23, -8, '#eafaff', '#9fdcf2', '#5aa6cc'), 17, -14.6, 6.4, 6); }
  else { // his eye shows through the glass
    g.globalAlpha *= 0.3; disc(g, '#9fe4ff', 17, -14.6, 8, 7.6); g.globalAlpha /= 0.3;
    for (const [w, c] of [[5, '#3b2416'], [2.6, '#d9a24a']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.ellipse(17, -14.6, 8.2, 7.8, 0, 0, TAU); g.stroke(); }
  }
  line(g, 'rgba(255,255,255,.9)', 1.8, 13.4, -17, 16, -19); g.restore();
}

// --- Limbs ----------------------------------------------------------------
function scottyLimb(g, hx, hy, fx, fy, col, rim) { // short, feathered legs, from hip to foot
  const w = 9.5;
  if (col) g.fillStyle = col;
  g.beginPath(); g.moveTo(hx - w * 0.75, hy); g.lineTo(hx + w * 0.75, hy);
  g.quadraticCurveTo(hx + w * 0.7 + (fx - hx) * 0.5, (hy + fy) / 2, fx + w * 0.52, fy); g.lineTo(fx + w * 0.86, fy + 3); g.lineTo(fx - w * 0.62, fy + 3); g.lineTo(fx - w * 0.52, fy - 2);
  g.quadraticCurveTo(hx - w * 0.8 + (fx - hx) * 0.5, (hy + fy) / 2, hx - w * 0.75, hy);
  if (rim) { g.strokeStyle = rim; g.lineWidth = 4; g.stroke(); } else g.fill();
}
function scottyLeg(g, hx, hy, a, lift, col, rim) { scottyLimb(g, hx, hy, hx + Math.sin(a) * 15, -3 - lift, col, rim); }
function scottyPaw(g, x0, y0, bx, by, x1, y1, col, rim, side = 1, w0 = 7.6) { // a raised leg: shoulder, elbow, paw; `side` is where its feathers hang
  const n = 7, up = [], down = [];
  for (let i = 0; i <= n; i++) {
    const k = i / n, u = 1 - k, x = u * u * x0 + 2 * u * k * bx + k * k * x1, y = u * u * y0 + 2 * u * k * by + k * k * y1;
    let dx = 2 * u * (bx - x0) + 2 * k * (x1 - bx), dy = 2 * u * (by - y0) + 2 * k * (y1 - by); const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
    const w = w0 + (4.6 - w0) * k; up.push([x + dy * w * side, y - dx * w * side]); down.push([x - dy * w * side, y + dx * w * side]);
    if (i && i < n - 1) down.push([x - dy * (w + 3.6) * side - dx * 1.5, y + dx * (w + 3.6) * side - dy * 1.5]); // tufts
  }
  const path = () => { g.beginPath(); for (const p of up) g.lineTo(...p); for (const p of down.reverse()) g.lineTo(...p); g.closePath(); down.reverse(); };
  if (rim) { // the outline fades in along the leg, so it grows out of his coat
    g.strokeStyle = lin(g, x0, y0, x1, y1, [0, alphaHex(rim, 0)], [0.42, alphaHex(rim, 0)], [0.62, rim]); g.lineWidth = 4; path(); g.stroke(); disc(g, rim, x1, y1, 8, 7.4);
  }
  g.fillStyle = col; path(); g.fill(); disc(g, col, x1, y1, 6.2, 5.6);
  const a = Math.atan2(y1 - by, x1 - bx); for (const k of [-0.55, 0.05, 0.6]) line(g, FUR.light, 1.2, x1 + Math.cos(a + k) * 2.6, y1 + Math.sin(a + k) * 2.6, x1 + Math.cos(a + k) * 5.4, y1 + Math.sin(a + k) * 5.4);
}

// --- Whole dog --------------------------------------------------------------
// `p`: phase (stride), move 0..1, air -1..1 (rising..falling), t, squash, tail, scarf (see anim.scarf), rim, plus every head option.
// Poses, each 0..1 and safe to ease in and out: sit, wave (a front paw), scratch (use with sit), dig, stand (up on his hind
// legs), skid (braced), slip (scrabbling on ice), float (riding rising air), tuck (legs pulled in), and
// teeter -1..1 (losing his balance backwards..forwards), flip (turns, 0..1 is one somersault), turn 1..-1 (head looks behind him).
function paintScotty(g, p) {
  const m = p.move || 0, ph = p.phase || 0, air = p.air, t = p.t || 0;
  const sit = +p.sit || 0, wave = +p.wave || 0, scratch = +p.scratch || 0, dig = +p.dig || 0, stand = +p.stand || 0, skid = +p.skid || 0, slip = +p.slip || 0, float = +p.float || 0, tuck = +p.tuck || 0, teeter = +p.teeter || 0;
  const inAir = air !== undefined, rise = inAir ? Math.max(0, -air) : 0, drop = inAir ? Math.max(0, air) : 0, top = inAir ? 1 - Math.max(rise, drop) : 0;
  const bob = inAir ? -5 : m ? (Math.sin(ph * 2 + 0.6) - 1) * 2.4 * m : Math.sin(t * 0.06) * 0.8 + slip * 3 + skid * 2;
  const sq = p.squash || 0, look = p.look || 0;
  g.save();
  g.lineJoin = 'round'; g.lineCap = 'round';
  g.scale(1 + sq * 0.5, 1 - sq * 0.55);
  if (p.flip) { g.translate(0, -27); g.rotate(p.flip * TAU); g.translate(0, 27); }
  if (p.hurt) { g.translate(-4, -2); g.rotate(-0.2); } // recoil
  else if (inAir) g.rotate(air * 0.2 * (1 - float) + (Math.sin(t * 0.07) * 0.1 - 0.1) * float);
  else if (m) g.rotate(Math.sin(ph) * 0.06 * m); // pitch of the gallop
  if (slip) g.rotate(Math.sin(t * 0.31) * 0.07 * slip);
  if (teeter) { const px = teeter > 0 ? -22 : 14; g.translate(px, 0); g.rotate(teeter * (0.1 + Math.sin(t * 0.24) * 0.1)); g.translate(-px, 0); }
  // The torso may tilt about a joint; `at` tells where any point of it ends up
  let A = 0, px = 0, py = 0, dy = 0;
  if (sit) { A = -0.4 * sit; px = 9; py = -30; dy = -2.5 * sit; }
  else if (stand) { A = -0.92 * stand; px = -21; py = -17; dy = -3 * stand + Math.sin(t * 0.3) * 1.2 * stand; }
  else if (dig) { A = 0.24 * dig; px = -22; py = -28; dy = dig * (1 + Math.sin(t * 0.9) * 1.2); }
  else if (skid) { A = -0.13 * skid; px = -14; py = -10; }
  const ca = Math.cos(A), sa = Math.sin(A);
  const at = (x, y) => A ? [px + (x - px) * ca - (y - py) * sa, py + dy + (x - px) * sa + (y - py) * ca] : [x, y];
  // Legs. Running is a gallop: the front pair and the back pair work half a stride apart.
  // In the air there are three poses blended by speed: stretched on the way up, tucked at
  // the top, front feet reaching down to land.
  const swing = o => inAir ? 0 : Math.sin(ph + o) * 1.05 * m;
  const lift = o => inAir ? 0 : Math.max(0, Math.cos(ph + o)) * 8 * m;
  const front = inAir ? rise * 1.15 + top * 0.5 + drop * 0.42 : p.hurt ? 0.7 : 0, back = inAir ? -rise * 1.15 - top * 0.25 + drop * 0.5 : p.hurt ? 0.6 : 0;
  const frontUp = inAir ? rise * 1 + top * 3 - drop * 6 : 0, backUp = inAir ? -rise * 4 + top * 3 + drop * 1 : 0;
  const pairs = { far: [[14, 0.55, front * 0.75, frontUp, 1], [-20, Math.PI + 0.55, back * 0.75, backUp, 0]], near: [[9, 0, front, frontUp, 1], [-25, Math.PI, back, backUp, 0]] };
  const raised = isFront => isFront ? stand > 0.3 || teeter > 0 : false;
  const legs = (set, y, col, rim) => {
    for (const [x, o, a, up, isFront] of pairs[set]) {
      if (raised(isFront) || (isFront && set === 'near' && wave > 0.3) || (!isFront && sit > 0.3) || (!isFront && teeter < 0) || (isFront && dig > 0.3)) continue;
      const far = set === 'far' ? 1 : 0;
      let [hx, hy] = at(x, y - (inAir ? 4 : 0)), fx = x + Math.sin(swing(o) + a) * 15, fy = -3 - lift(o) - up;
      if (skid) fx += skid * (isFront ? 13 : 9);
      if (slip) { fx += slip * (isFront ? 12 + Math.sin(t * 0.75 + far * 2.2) * 9 : -9 + Math.sin(t * 0.7 + 1.4 + far * 2.2) * 10); fy -= slip * Math.max(0, Math.sin(t * 0.75 + far * 2.2 + (isFront ? 1.5 : 3))) * 5; }
      if (sit && isFront) fx += sit * 2;
      if (float) { fx += float * (isFront ? 10 : -9) + Math.sin(t * 0.22 + far * 2 + (isFront ? 0 : 1.4)) * 6 * float; fy -= float * (2 + Math.cos(t * 0.22 + far * 2) * 3); }
      if (tuck) { fx += tuck * (isFront ? -3 : 7); fy -= tuck * 9; hy += tuck * 2; }
      scottyLimb(g, hx, hy, fx, fy, col, rim);
    }
    if (sit > 0.3 && set === 'far') { const [qx] = at(-20, -14); if (rim) disc(g, rim, qx + 21, -4, 9.4, 5.6); else disc(g, col, qx + 21, -4, 7.6, 3.8); } // far hind foot
  };
  const haunch = rim => { // folded hind leg, seen when sitting
    const [hx] = at(-22, -14), k = Math.min(1, sit * 1.2), kick = scratch > 0.3;
    if (rim) { disc(g, rim, hx + 1, -14, 16.6 * k, 15.4 * k); if (!kick) { roundPath(g, hx - 6, -9.6, 27, 11, 5); g.fillStyle = rim; g.fill(); } return; }
    if (!kick) { box(g, FUR.base, hx - 4, -7.6, 23, 7.2, 3.6); line(g, FUR.light, 1.3, hx + 14, -4.6, hx + 18, -4.2); }
    disc(g, lin(g, hx - 8, -28, hx + 8, 0, '#3a4054', FUR.base, FUR.far), hx + 1, -14, 14.6 * k, 13.4 * k);
    g.strokeStyle = FUR.light; g.lineWidth = 1.7; g.globalAlpha *= 0.7; g.beginPath(); g.arc(hx + 1, -13, 10.6 * k, -2.5, -0.9); g.stroke(); g.globalAlpha /= 0.7;
  };
  if (p.rim) { legs('far', -20, null, p.rim); legs('near', -19, null, p.rim); if (sit > 0.3) haunch(p.rim); }
  legs('far', -20, FUR.far);
  g.translate(0, bob);
  const body = () => {
    g.beginPath(); g.moveTo(-28, -39); g.bezierCurveTo(-14, -47, 4, -46, 15, -45); g.lineTo(23, -32); g.quadraticCurveTo(24, -18, 15, -12);
    const n = 8; for (let i = 0; i <= n; i++) { const x = 14 - i * 5.4, up = sit * (14 - x) * 0.24 + dig * (x + 30) * 0.13; g.lineTo(x, -7 - up + (i % 2) * 1.5 + Math.sin(t * 0.12 + i) * 0.7 * (m + 0.3) - (inAir ? 3 : 0)); g.lineTo(x - 2.7, -13 - up * 0.8 - (inAir ? 2 : 0)); }
    g.bezierCurveTo(-39, -14, -39, -32, -28, -39); g.closePath();
  };
  g.save();
  if (A) { g.translate(px, py + dy); g.rotate(A); g.translate(-px, -py); }
  // tail: upright carrot, wagging
  const glad = p.happy || stand || dig || wave ? 1 : 0;
  const wag = (glad ? Math.sin(t * 0.55) * 0.42 : Math.sin(t * (m ? 0.5 : 0.22)) * (m ? 0.2 : 0.28)) + (air !== undefined ? -air * 0.35 : 0) + skid * 0.3 - Math.abs(teeter) * 0.4;
  const tail = () => { g.beginPath(); g.moveTo(-7, 6); g.quadraticCurveTo(-13, -10, -5, -26); g.quadraticCurveTo(0, -14, 8, 0); g.closePath(); };
  g.save(); g.translate(-28, -36); g.rotate(-0.12 + wag - A * 0.4); if (p.rim) { g.strokeStyle = p.rim; g.lineWidth = 4; tail(); g.stroke(); } tail(); g.fillStyle = lin(g, -10, 0, 6, 0, FUR.light, FUR.base); g.fill(); g.restore();
  if (p.rim) { g.strokeStyle = p.rim; g.lineWidth = 4; body(); g.stroke(); }
  body(); g.fillStyle = lin(g, 0, -47, 0, -8, '#3b4155', FUR.base, FUR.far); g.fill();
  g.globalAlpha *= 0.7; for (let i = 0; i < 9; i++) { const x = 12 - i * 5, up = sit * (14 - x) * 0.24 + dig * (x + 30) * 0.13; line(g, FUR.light, 1.5, x, -20 - up + (i % 3), x - 2.4, -11 - up + (i % 2)); } // skirt strands
  for (let i = 0; i < 5; i++) line(g, FUR.light, 1.6, -22 + i * 7, -40 - (i > 1 ? 2 : 0), -27 + i * 7, -36); g.globalAlpha /= 0.7;
  g.restore();
  g.translate(0, -bob);
  legs('near', -19, FUR.base);
  if (sit > 0.3) haunch();
  g.translate(0, bob);
  const [nx, ny] = at(13, -45), ox = nx - 13, oy = ny + 45; // how far the neck has moved
  // scarf tails streaming behind
  g.save(); g.translate(ox, oy);
  if (p.scarf) for (const [k, w] of [[1, 9], [0, 8]]) {
    const s = p.scarf[k];
    g.beginPath(); g.moveTo(2, -45);
    for (let i = 1; i < s.length; i++) g.lineTo(s[i][0], s[i][1] - w * 0.5);
    for (let i = s.length - 1; i > 0; i--) g.lineTo(s[i][0], s[i][1] + w * 0.5);
    g.lineTo(2, -36); g.closePath(); g.fillStyle = tartanFill(g); g.fill(); g.strokeStyle = 'rgba(60,0,12,.45)'; g.lineWidth = 1.3; g.stroke();
  }
  g.restore();
  // head, then the scarf wrapped at the throat
  const turn = p.turn === undefined ? 1 : Math.abs(p.turn) < 0.3 ? (p.turn < 0 ? -0.3 : 0.3) : p.turn;
  g.save(); g.translate(nx - (1 - turn) * 1.5, ny + (m ? Math.sin(ph * 2) * 1.2 : Math.sin(t * 0.06 + 0.6) * 0.9));
  g.rotate((air !== undefined ? air * 0.1 : 0) + (m ? Math.sin(ph) * 0.03 : 0) + look * 0.34 * turn + dig * 0.2 - wave * 0.26 - (+p.yawn || 0) * 0.3 + skid * 0.1 + scratch * (0.2 + Math.sin(t * 0.95) * 0.05) - stand * 0.12);
  if (turn !== 1) g.scale(turn, 1); paintScottyHead(g, p); g.restore();
  g.save(); g.translate(ox, oy); if (A) { g.translate(13, -45); g.rotate(A * 0.45); g.translate(-13, 45); }
  g.beginPath(); g.moveTo(-1, -51); g.quadraticCurveTo(7, -36, 25, -34); g.lineTo(25, -25); g.quadraticCurveTo(4, -25, -6, -44); g.closePath(); g.fillStyle = tartanFill(g); g.fill(); g.strokeStyle = 'rgba(60,0,12,.5)'; g.lineWidth = 1.4; g.stroke();
  g.beginPath(); g.moveTo(8, -33); g.lineTo(24, -29); g.lineTo(13, -14); g.closePath(); g.fillStyle = tartanFill(g); g.fill(); g.stroke();
  g.restore();
  // paws off the ground
  const thin = p.rim;
  if (wave > 0.3) { const [sx, sy] = at(11, -22), k = Math.sin(t * 0.32); scottyPaw(g, sx, sy, sx + 17, sy + 9, sx + 25 + k * 3.5, sy - 8 * wave - k * 4, FUR.base, thin); }
  if (stand > 0.3) for (const f of [1, 0]) { const [sx, sy] = at(10 + f * 4, -20), k = Math.sin(t * 0.3 + f * 2.6); scottyPaw(g, sx, sy, sx + 13, sy + 7, sx + 20 + k * 3, sy - 7 - k * 9, f ? FUR.far : FUR.base, thin); }
  if (dig > 0.3) for (const f of [1, 0]) { const [sx, sy] = at(12 + f * 4, -20), a = t * 0.85 + f * Math.PI; scottyPaw(g, sx, sy, sx + 12, sy + 2, 33 + Math.cos(a) * 9, -7 + Math.sin(a) * 5, f ? FUR.far : FUR.base, thin); }
  if (teeter > 0) for (const f of [1, 0]) { const a = t * 0.42 + f * 2.4; scottyPaw(g, 12 + f * 4, -20, 19, -13, 24 + Math.cos(a) * 9, -11 + Math.sin(a) * 8, f ? FUR.far : FUR.base, thin); }
  if (teeter < 0) for (const f of [1, 0]) { const a = t * 0.42 + f * 2.4; scottyPaw(g, -22 + f * 4, -18, -27, -9, -30 + Math.cos(a) * 8, -7 + Math.sin(a) * 6, f ? FUR.far : FUR.base, thin, -1); }
  if (scratch > 0.3) { const [hx] = at(-22, -14), k = Math.sin(t * 0.95); scottyPaw(g, hx + 1, -13, hx - 13, -47, nx - 5 + k * 3, ny + 2 + k * 5, FUR.base, thin, -1, 9.5); }
  g.restore();
}

// --- Animation state, advanced once per game step --------------------
// For drawing only: nothing here may change how Scotty moves.
const anim = {
  phase: 0, squash: 0, vsq: 0, air: false, scarf: [[], []], landV: 0, blink: 0, face: 1,
  t: 0, still: 0, jumps: 0, flip: 0, sit: 0, wave: 0, scratch: 0, yawn: 0, dig: 0, bone: 0, skid: 0, slip: 0, float: 0, teeter: 0, stand: 0,
  turn: 1, head: 1, look: 0, gaze: [0, 0], cheer: 0, hops: 0, launch: 0, x: 0, y: 0, vx: 0, step: 0,
};
for (const s of anim.scarf) for (let i = 0; i < 6; i++) s.push([-i * 6, -40]);
const FLIP_TIME = 24;
// What he gets up to when nobody is steering: [from, to, what], in steps since he last moved
const SCOTTY_IDLE = [[110, 210, 'around'], [250, 1040, 'sit'], [430, 540, 'wave'], [640, 730, 'scratch'], [850, 930, 'yawn'], [1070, 1230, 'dig'], [1240, 1460, 'sit'], [1236, 1460, 'bone'], [1480, 1580, 'around']];
const SCOTTY_IDLE_LOOP = [1600, 240];
function scottyDoing(what) { return SCOTTY_IDLE.some(([a, b, w]) => w === what && anim.still >= a && anim.still < b); }
function scottySurface(x, y) { // what is underfoot: decides what his feet kick up
  if (player.ride) return 'board';
  const under = getTile(x, y + 6);
  return under === 'i' ? 'ice' : under === 2 ? 'board' : city().surface || { doha: 'sand', kigali: 'grass', valley: 'grass', miami: 'sand', pittsburgh: 'snow' }[city().id];
}
function animateScotty() {
  const vx = player.vx, grounded = player.onGround, mid = player.x + player.w / 2, feet = player.y + player.h, A = anim;
  const ease = (key, to, k) => { A[key] += (to - A[key]) * k; if (Math.abs(to - A[key]) < 0.01) A[key] = to; };
  if (Math.hypot(player.x - A.x, player.y - A.y) > 220) { A.still = 0; A.flip = 0; A.turn = player.facing; A.sit = 0; } // moved elsewhere
  A.t++;
  const cheering = gameState === 'bossDefeated' || gameState === 'levelComplete', calm = grounded && !player.dead && Math.abs(vx) < 0.3;
  A.phase += Math.abs(vx) * (player.onIce && grounded ? 0.19 : 0.105); // matches foot travel to ground speed, except on ice
  if (grounded && A.air) { // landing: squash and dust
    A.vsq = Math.min(0.16, 0.05 + Math.abs(A.landV) * 0.009);
    if (A.landV > 5) { dust(mid, feet, 7, 2.6); playSound('land'); if (A.landV > 11) fxLanding(mid, feet); }
    A.flip = 0;
  }
  if (!grounded && !A.air && player.vy < 0) { A.vsq = -0.1; dust(mid, feet, 5, 1.8); }
  if (player.vy <= BOUNCE_FORCE + 1.5 && A.landV > -15) { A.vsq = -0.25; A.launch = 26; A.flip = 0; fxLaunch(mid, feet); } // off a bounce pad
  if (player.jumps >= 2 && A.jumps < 2 && player.vy < 0) { A.flip = reducedMotion ? 0 : FLIP_TIME; A.vsq = -0.08; fxDoubleJump(mid, feet); }
  A.jumps = player.jumps;
  if (A.flip > 0) A.flip--;
  if (A.launch > 0) A.launch--;
  if (A.launch > 6 && player.vy < -8 && A.t % 2 === 0) fxTrail(mid, feet - 16);
  if (cheering && !grounded && !A.air && !reducedMotion && ++A.hops % 2 === 0) A.flip = FLIP_TIME; // a somersault every other hop
  A.air = !grounded; A.landV = player.vy || A.landV * 0.9;
  A.vsq += -A.squash * 0.28; A.vsq *= 0.74; A.squash += A.vsq;
  if (grounded && Math.abs(vx) > 4 && frameCount % 9 === 0) dust(mid - Math.sign(vx) * 22, feet, 2, 1.2);
  if (grounded && Math.abs(vx) > 4 && frameCount % 11 === 0) playSound('step');
  if (gameMode === 2 && frameCount % 3 === 0 && Math.hypot(vx, player.vy) > 2) particles.push({ x: mid - vx * 4, y: player.y + player.h / 2 - player.vy * 4, vx: (Math.random() - 0.5), vy: (Math.random() - 0.5), life: 30, color: '#a9c8ff', size: 5, kind: 'spark' });

  // braking, reversing and losing his grip
  const steering = keys.ArrowLeft || keys.ArrowRight, reversed = grounded && A.vx * vx < 0 && Math.abs(A.vx) > 4;
  if (reversed) { A.skid = 1.25; dust(mid + Math.sign(A.vx) * 20, feet, 8, 2.8); }
  const sliding = grounded && !player.dead && !cheering && !steering && Math.abs(vx) > 0.8;
  if (sliding && !player.onIce && A.skid < 0.2 && Math.abs(vx) > 3.5 && A.step > 12) { A.skid = 1; dust(mid + Math.sign(vx) * 20, feet, 4, 1.6); }
  ease('skid', 0, sliding ? 0.09 : 0.2);
  A.step = steering ? A.step + 1 : 0;
  ease('slip', grounded && player.onIce && !cheering && (sliding || reversed || (steering && A.step < 26)) ? 1 : 0, 0.2);
  if (A.slip > 0.5 && A.t % 5 === 0) dust(mid + Math.sign(vx) * 18, feet, 2, 1.8);
  A.vx = vx;

  // riding rising air
  const cy = player.y + player.h / 2, lifted = !grounded && gameMode !== 2 && !player.dead && drafts.some(d => mid > d.x && mid < d.x + d.w && cy > d.y && cy < d.y + d.h);
  ease('float', lifted ? 1 : 0, lifted ? 0.14 : 0.08); if (A.float) A.flip = 0;

  // standing with half his feet over a drop
  let tip = 0;
  if (calm && gameMode !== 2 && !cheering) {
    const held = x => player.ride ? x > player.ride.x && x < player.ride.x + (player.ride.wpx || player.ride.w) : isSolid(x, feet + 2);
    if (!held(mid)) tip = held(player.x + 4) ? 1 : -1; // which side is empty: right or left
  }
  ease('teeter', tip * player.facing, 0.16);

  // idling, unless something nearby deserves his attention
  const threat = enemies.some(e => e.alive && Math.abs(e.x - player.x) < 300 && Math.abs(e.y - player.y) < 180) || gameState !== 'playing';
  A.still = calm && !tip && !keys.ArrowDown ? A.still + 1 : 0;
  if (threat && A.still > 90) A.still = 60;
  if (A.still >= SCOTTY_IDLE_LOOP[0]) A.still = SCOTTY_IDLE_LOOP[1];
  const lazy = A.still > 0;
  for (const [key, k] of [['sit', 0.16], ['wave', 0.2], ['scratch', 0.2], ['yawn', 0.12], ['dig', 0.14]]) ease(key, lazy && scottyDoing(key) ? 1 : 0, lazy ? k : 0.4);
  A.bone = lazy && scottyDoing('bone');
  if (A.dig > 0.8 && A.t % 4 === 0) fxDig(mid + player.facing * 26, feet, player.facing);
  const S = A.still, back = lazy && scottyDoing('around') && (S % 200 > 120 || S % 200 < 20) ? -1 : 1; // over his shoulder and back
  A.head += Math.max(-0.45, Math.min(0.45, (tip * player.facing < 0 ? -1 : back) - A.head));

  // where he looks: whatever is worth looking at, down when asked to, along his path in the air
  let gx = 0, gy = 0;
  if (keys.ArrowDown && calm) gy = 1;
  else if (!grounded) gy = player.vy > 5 ? 0.6 : player.vy < -4 ? -0.5 : 0;
  else if (tip) gy = 0.9;
  else if (calm && S > 14 && !A.dig && !A.scratch) {
    if (A.t % 12 === 0) A.target = scottyInterest(mid, player.y);
    if (A.target) { gx = A.target[0]; gy = A.target[1]; }
  }
  ease('look', gy, 0.14); A.gaze[0] += (gx - A.gaze[0]) * 0.18; A.gaze[1] = A.look;
  ease('cheer', cheering ? 1 : 0, 0.2);
  ease('stand', cheering && grounded ? 1 : 0, 0.26); if (!cheering) A.hops = 0;
  A.turn += Math.max(-0.5, Math.min(0.5, player.facing - A.turn)); // a quick turn on the spot
  A.x = player.x; A.y = player.y;

  // scarf: a little chain that drags behind him (in his own, always-facing-right space)
  const pull = -Math.abs(vx) * 1.25 - 1.4 - A.float * 5, up = A.float > 0.2 ? -8 * A.float : -player.vy * 0.5;
  A.scarf.forEach((s, k) => {
    s[0] = [0, -41];
    for (let i = 1; i < s.length; i++) {
      const w = Math.sin(frameCount * 0.24 - i * 0.9 + k * 1.3) * (0.5 + Math.abs(vx) * 0.28 + A.float * 2.4);
      let tx = s[i][0] * 0.55 + (s[i - 1][0] + pull) * 0.45, ty = s[i][1] * 0.55 + (s[i - 1][1] + up + w + 3.2 - Math.abs(vx) * 0.42) * 0.45;
      const dx = tx - s[i - 1][0], dy = ty - s[i - 1][1], d = Math.hypot(dx, dy) || 1, L = 5.6 - k;
      s[i] = [s[i - 1][0] + (dx / d) * L, s[i - 1][1] + (dy / d) * L];
    }
  });
  fxStep();
}
function scottyInterest(x, y) { // the nearest treat or troublemaker, as a direction to look in
  let best = null, near = 330;
  const see = (o, w) => { const dx = o.x + 24 - x, dy = o.y + 24 - y - 20, d = Math.hypot(dx, dy) * w; if (d < near && Math.abs(dx) < 300) { near = d; best = [Math.max(-1, Math.min(1, dx * player.facing / 90)), Math.max(-1, Math.min(1, dy / 130))]; } };
  for (const r of relics) if (!r.collected) see(r, 0.5);
  for (const h of healthPickups) if (!h.collected) see(h, 0.7);
  for (const c of collectibles) if (!c.collected) see(c, 1);
  for (const e of enemies) if (e.alive) see(e, 0.6);
  return best;
}
// What his feet kick up: soft puffs in the city's own colour, plus a little of whatever he is standing on
function dust(x, y, n, v) {
  const c = city().dust, puffs = scottySurface(x, y) === 'ice' ? n >> 2 : n; // ice throws splinters, not dust
  for (let i = 0; i < puffs; i++) { // a big puff parts to either side, so it never hides him
    const m = i % 2 ? 1 : -1, big = n > 4;
    particles.push({ x: x + (big ? m * (14 + Math.random() * 14) : (Math.random() - 0.5) * 26), y: y - 3, vx: big ? m * (0.3 + Math.random() * 0.7) * v : (Math.random() - 0.5) * v * 2, vy: -Math.random() * v * (big ? 0.35 : 0.6), life: 16 + Math.random() * 12, color: c, size: 4 + Math.random() * 5, kind: 'dust' });
  }
  fxSurface(x, y, n, v);
}
function drawScotty(x, y, facing, animFrame, invincible) {
  drawParticles(true); // scores and flashes go behind him
  if (!player.dead && invincible > 0 && screenShakeAge() > 12 && Math.floor(invincible / 4) % 2 === 0) return;
  const A = anim, rim = city().rim, flying = !player.onGround, speed = Math.min(1, Math.abs(player.vx) / 4), hurt = gameMode !== 2 && screenShakeAge() < 26;
  const hold = fxHold(); // a stomp lingers for an instant, in the drawing only
  if (hold) { x += hold[0]; y += hold[1]; }
  ctx.save();
  if (player.dead) { // tumbling out of the scene
    ctx.translate(x + 24, y + 28); ctx.rotate(player.deadTimer * 0.15 * facing); ctx.translate(0, 30);
  } else ctx.translate(x + 24, y + 57);
  const side = !player.dead && facing === player.facing && Math.abs(A.turn) < 1 ? (Math.abs(A.turn) < 0.35 ? 0.35 * facing : A.turn) : facing;
  ctx.scale(side * 0.92, 0.92);
  const v = player.vy, rising = Math.max(0, Math.min(1, -v / 13)), falling = Math.max(0, Math.min(1, v / 13)), run = Math.sin(A.phase * 2) * 0.05 * Math.min(1, Math.abs(player.vx));
  const lying = A.sit > 0.5, joy = A.cheer > 0.4 && !player.dead, spin = A.flip > 0 && !player.dead ? 1 - A.flip / FLIP_TIME : 0;
  const turned = spin ? 1 - Math.pow(1 - spin, 1.7) : 0;
  paintScotty(ctx, {
    t: frameCount, phase: A.phase, move: flying ? 0 : speed * (1 - Math.min(1, A.skid)), rim,
    air: flying ? Math.max(-1, Math.min(1, v / 13)) * (1 - A.float * 0.7) : undefined,
    squash: A.squash + (keys.ArrowDown && !flying && speed < 0.1 ? 0.08 : 0), scarf: A.scarf,
    ear: flying ? rising * 0.5 - falling * 0.12 : run + speed * 0.2 + (A.sit > 0.5 && frameCount % 150 < 8 ? 0.25 : 0),
    flop: flying ? rising * 0.55 - falling * 0.1 : Math.min(0.55, speed * 0.3 + run * 2) - A.skid * 0.45, flutter: Math.max(A.float, falling * 0.5),
    blink: frameCount % 190 < 7, hurt, dead: player.dead,
    pant: !flying && speed < 0.12 && !A.bone && (frameCount % 520 > 300 || lying && frameCount % 520 > 160),
    sit: A.sit, wave: A.wave, scratch: A.scratch, yawn: A.yawn, dig: A.dig, bone: A.bone,
    skid: hurt ? 0 : Math.min(1, A.skid), slip: A.slip, float: A.float, teeter: Math.abs(A.teeter) > 0.25 ? A.teeter : 0, stand: A.stand,
    tuck: spin ? Math.sin(Math.min(1, spin * 1.15) * Math.PI) : 0, flip: turned,
    turn: A.head, look: spin ? 0 : A.look, gaze: A.gaze,
    wide: !joy && (Math.abs(A.teeter) > 0.25 || A.slip > 0.5 || (flying && v > 11)),
    happy: !hurt && (joy || A.scratch > 0.5 || A.launch > 0 || A.float > 0.6 || A.wave > 0.5 || (A.bone && A.still % 220 > 60)),
  });
  if (hurt && !player.dead && !reducedMotion) for (let i = 0; i < 3; i++) { // seeing stars
    const a = frameCount * 0.26 + i * TAU / 3; putSprite(ctx, fxStar('#ffd24d'), 22 + Math.cos(a) * 25, -92 + Math.sin(a) * 6, 0.44 + Math.sin(a) * 0.1);
  }
  ctx.restore();
}
let lastHitFrame = -999;
function screenShakeAge() { return frameCount - lastHitFrame; }
