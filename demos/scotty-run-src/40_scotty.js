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

// Head, with its origin at the neck joint. `p`: blink, hurt, dead, pant, ear, look
function scottyHeadShapes(g) { // outline, shared by the rim light and the fill
  g.beginPath();
  g.moveTo(-9, 2); g.bezierCurveTo(-13, -14, -7, -25, 5, -26); g.lineTo(18, -25);
  g.quadraticCurveTo(24, -24, 25, -18); g.lineTo(40, -16); g.bezierCurveTo(46, -15, 46, -6, 41, -5);
  g.lineTo(41, 2); g.lineTo(39, 11); g.lineTo(34, 6); g.lineTo(32, 17); g.lineTo(27, 8); g.lineTo(23, 15); g.lineTo(19, 5); g.lineTo(12, 8);
  g.closePath();
}
function scottyEar(g, x, tilt, fill, inner) {
  g.save(); g.translate(x, -22); g.rotate(tilt);
  g.fillStyle = fill; g.beginPath(); g.moveTo(-7, 4); g.quadraticCurveTo(-6, -12, 0, -23); g.quadraticCurveTo(7, -11, 8, 4); g.closePath(); g.fill();
  if (inner) { g.fillStyle = '#a65f6c'; g.beginPath(); g.moveTo(-2, 2); g.quadraticCurveTo(-1, -9, 1.4, -15); g.quadraticCurveTo(5, -8, 5, 2); g.closePath(); g.fill(); }
  g.restore();
}
function paintScottyHead(g, p = {}) {
  const ear = p.ear || 0, t = p.t || 0;
  if (p.rim) { // light catching his outline, so black fur reads against any sky
    g.strokeStyle = p.rim; g.lineWidth = p.rimWidth || 4; g.lineJoin = 'round';
    scottyHeadShapes(g); g.stroke();
    for (const [x, tl] of [[-1, -0.12 - ear], [12, 0.1 - ear * 0.7]]) { g.save(); g.translate(x, -22); g.rotate(tl); g.beginPath(); g.moveTo(-7, 4); g.quadraticCurveTo(-6, -12, 0, -23); g.quadraticCurveTo(7, -11, 8, 4); g.stroke(); g.restore(); }
  }
  if (!p.hideEars) scottyEar(g, 12, 0.1 - ear * 0.7, FUR.far, false);
  scottyHeadShapes(g); g.fillStyle = lin(g, 0, -28, 6, 16, '#333849', FUR.base, FUR.far); g.fill();
  if (!p.hideEars) scottyEar(g, -1, -0.12 - ear, FUR.base, true);
  // muzzle and beard, a shade lighter with long strands
  g.fillStyle = lin(g, 0, -16, 0, 16, '#4b5268', '#2f3444');
  g.beginPath(); g.moveTo(17, -10); g.quadraticCurveTo(24, -17, 40, -15); g.quadraticCurveTo(45, -10, 41, -5); g.lineTo(41, 1); g.lineTo(38.5, 9); g.lineTo(34, 4); g.lineTo(31.5, 15); g.lineTo(27, 6); g.lineTo(23, 13); g.lineTo(20, 3); g.closePath(); g.fill();
  g.lineCap = 'round';
  for (const [a, b, c, d] of [[24, -3, 23, 8], [28, -3, 27.5, 4], [32, -3, 31.6, 11], [36, -3, 36.6, 5], [21, -8, 19, 0]]) line(g, FUR.strand, 1.2, a, b, c, d);
  // cheek and skull highlights
  g.globalAlpha = 0.55; for (const [a, b, c, d] of [[-6, -8, -7, 0], [-1, -4, -3, 4], [5, -2, 4, 5], [2, -23, 9, -24]]) line(g, FUR.light, 1.8, a, b, c, d); g.globalAlpha = 1;
  // mouth
  if (p.pant) { g.fillStyle = '#7a2334'; g.beginPath(); g.moveTo(25, -4); g.quadraticCurveTo(33, -1, 40, -5); g.quadraticCurveTo(36, 4, 28, 1); g.fill(); g.fillStyle = '#f0818c'; g.beginPath(); g.ellipse(34, 2 + Math.sin(t * 0.3) * 1, 3.6, 5.6, -0.15, 0, TAU); g.fill(); }
  else { g.strokeStyle = '#0f1016'; g.lineWidth = 1.7; g.beginPath(); g.moveTo(40, -5); g.quadraticCurveTo(33, -1, 25, p.hurt || p.dead ? -1 : -5); g.stroke(); }
  // nose
  disc(g, FUR.nose, 42, -12.5, 4.6, 3.8); disc(g, '#9aa4c0', 43, -14, 1.5, 0.9);
  // eye
  if (p.dead) { line(g, '#fff', 2.4, 13, -18, 20, -11); line(g, '#fff', 2.4, 20, -18, 13, -11); }
  else if (p.blink || p.hurt) { g.strokeStyle = '#e8ecf8'; g.lineWidth = 2.2; g.beginPath(); if (p.hurt) { g.moveTo(12, -17); g.lineTo(18, -13.5); g.lineTo(12, -10.5); } else g.arc(16, -15, 4.4, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); }
  else { disc(g, '#fbfcff', 16, -14.5, 5.4, 5.8); disc(g, '#6b3d18', 17.6, -14.2, 3.9, 4.3); disc(g, '#0b0b10', 18, -14.2, 2.7, 3.2); disc(g, '#fff', 19, -16, 1.5); }
  // brow: swept tufts over the eye
  g.fillStyle = lin(g, 6, -26, 28, -16, '#5d6580', '#3b4154');
  g.beginPath(); g.moveTo(5, -23); g.quadraticCurveTo(15, -30, 25, -24); g.lineTo(31, -19.5); g.lineTo(24.5, -20); g.lineTo(24, -16.6); g.lineTo(19.5, -20); g.lineTo(16, -17.6); g.lineTo(13, -20.6); g.lineTo(9, -18.6); g.closePath(); g.fill();
}
function scottyLeg(g, hx, hy, a, lift, col, rim) { // short, feathered legs
  const w = 9.5, fx = hx + Math.sin(a) * 15, fy = -3 - lift;
  if (col) g.fillStyle = col;
  g.beginPath(); g.moveTo(hx - w * 0.75, hy); g.lineTo(hx + w * 0.75, hy);
  g.quadraticCurveTo(hx + w * 0.7 + (fx - hx) * 0.5, (hy + fy) / 2, fx + w * 0.52, fy); g.lineTo(fx + w * 0.86, fy + 3); g.lineTo(fx - w * 0.62, fy + 3); g.lineTo(fx - w * 0.52, fy - 2);
  g.quadraticCurveTo(hx - w * 0.8 + (fx - hx) * 0.5, (hy + fy) / 2, hx - w * 0.75, hy);
  if (rim) { g.strokeStyle = rim; g.lineWidth = 4; g.stroke(); } else g.fill();
}
// Whole dog. `p`: phase (stride), move 0..1, air -1..1 (rising..falling), t, squash, tail, plus the head options
function paintScotty(g, p) {
  const m = p.move || 0, ph = p.phase || 0, air = p.air, t = p.t || 0;
  const inAir = air !== undefined, rise = inAir ? Math.max(0, -air) : 0, drop = inAir ? Math.max(0, air) : 0, top = inAir ? 1 - Math.max(rise, drop) : 0;
  const bob = inAir ? -5 : m ? (Math.sin(ph * 2 + 0.6) - 1) * 2.4 * m : Math.sin(t * 0.06) * 0.8;
  const sq = p.squash || 0;
  g.save();
  g.lineJoin = 'round'; g.lineCap = 'round';
  g.scale(1 + sq * 0.5, 1 - sq * 0.55);
  if (p.hurt) { g.translate(-4, -2); g.rotate(-0.2); } // recoil
  else if (inAir) g.rotate(air * 0.2);
  else if (m) g.rotate(Math.sin(ph) * 0.06 * m); // pitch of the gallop
  // Legs. Running is a gallop: the front pair and the back pair work half a stride apart.
  // In the air there are three poses blended by speed: stretched on the way up, tucked at
  // the top, front feet reaching down to land.
  const swing = o => inAir ? 0 : Math.sin(ph + o) * 1.05 * m;
  const lift = o => inAir ? 0 : Math.max(0, Math.cos(ph + o)) * 8 * m;
  const front = inAir ? rise * 1.15 + top * 0.5 + drop * 0.42 : p.hurt ? 0.7 : 0, back = inAir ? -rise * 1.15 - top * 0.25 + drop * 0.5 : p.hurt ? 0.6 : 0;
  const frontUp = inAir ? rise * 1 + top * 3 - drop * 6 : 0, backUp = inAir ? -rise * 4 + top * 3 + drop * 1 : 0;
  const far = [[14, 0.55, front * 0.75, frontUp], [-20, Math.PI + 0.55, back * 0.75, backUp]], near = [[9, 0, front, frontUp], [-25, Math.PI, back, backUp]];
  const legs = (set, y, col, rim) => { for (const [x, o, a, up] of set) scottyLeg(g, x, y - (inAir ? 4 : 0), swing(o) + a, lift(o) + up, col, rim); };
  if (p.rim) { legs(far, -20, null, p.rim); legs(near, -19, null, p.rim); }
  legs(far, -20, FUR.far);
  g.translate(0, bob);
  const body = () => {
    g.beginPath(); g.moveTo(-28, -39); g.bezierCurveTo(-14, -47, 4, -46, 15, -45); g.lineTo(23, -32); g.quadraticCurveTo(24, -18, 15, -12);
    const n = 8; for (let i = 0; i <= n; i++) { const x = 14 - i * 5.4; g.lineTo(x, -7 + (i % 2) * 1.5 + Math.sin(t * 0.12 + i) * 0.7 * (m + 0.3) - (inAir ? 3 : 0)); g.lineTo(x - 2.7, -13 - (inAir ? 2 : 0)); }
    g.bezierCurveTo(-39, -14, -39, -32, -28, -39); g.closePath();
  };
  // tail: upright carrot, wagging
  const wag = Math.sin(t * (m ? 0.5 : 0.22)) * (m ? 0.2 : 0.28) + (air !== undefined ? -air * 0.35 : 0);
  const tail = () => { g.beginPath(); g.moveTo(-7, 6); g.quadraticCurveTo(-13, -10, -5, -26); g.quadraticCurveTo(0, -14, 8, 0); g.closePath(); };
  g.save(); g.translate(-28, -36); g.rotate(-0.12 + wag); if (p.rim) { g.strokeStyle = p.rim; g.lineWidth = 4; tail(); g.stroke(); } tail(); g.fillStyle = lin(g, -10, 0, 6, 0, FUR.light, FUR.base); g.fill(); g.restore();
  if (p.rim) { g.strokeStyle = p.rim; g.lineWidth = 4; body(); g.stroke(); }
  body(); g.fillStyle = lin(g, 0, -47, 0, -8, '#3b4155', FUR.base, FUR.far); g.fill();
  g.globalAlpha = 0.7; for (let i = 0; i < 9; i++) { const x = 12 - i * 5; line(g, FUR.light, 1.5, x, -20 + (i % 3), x - 2.4, -11 + (i % 2)); } // skirt strands
  for (let i = 0; i < 5; i++) line(g, FUR.light, 1.6, -22 + i * 7, -40 - (i > 1 ? 2 : 0), -27 + i * 7, -36); g.globalAlpha = 1;
  g.translate(0, -bob);
  legs(near, -19, FUR.base);
  g.translate(0, bob);
  // scarf tails streaming behind
  if (p.scarf) for (const [k, w] of [[1, 9], [0, 8]]) {
    const s = p.scarf[k];
    g.beginPath(); g.moveTo(2, -45);
    for (let i = 1; i < s.length; i++) g.lineTo(s[i][0], s[i][1] - w * 0.5);
    for (let i = s.length - 1; i > 0; i--) g.lineTo(s[i][0], s[i][1] + w * 0.5);
    g.lineTo(2, -36); g.closePath(); g.fillStyle = tartanFill(g); g.fill(); g.strokeStyle = 'rgba(60,0,12,.45)'; g.lineWidth = 1.3; g.stroke();
  }
  // head, then the scarf wrapped at the throat
  g.save(); g.translate(13, -45 + (m ? Math.sin(ph * 2) * 1.2 : Math.sin(t * 0.06 + 0.6) * 0.9)); g.rotate((air !== undefined ? air * 0.1 : 0) + (m ? Math.sin(ph) * 0.03 : 0)); paintScottyHead(g, p); g.restore();
  g.beginPath(); g.moveTo(-1, -51); g.quadraticCurveTo(7, -36, 25, -34); g.lineTo(25, -25); g.quadraticCurveTo(4, -25, -6, -44); g.closePath(); g.fillStyle = tartanFill(g); g.fill(); g.strokeStyle = 'rgba(60,0,12,.5)'; g.lineWidth = 1.4; g.stroke();
  g.beginPath(); g.moveTo(8, -33); g.lineTo(24, -29); g.lineTo(13, -14); g.closePath(); g.fillStyle = tartanFill(g); g.fill(); g.stroke();
  g.restore();
}

// --- Animation state, advanced once per game step --------------------
const anim = { phase: 0, squash: 0, vsq: 0, air: false, scarf: [[], []], landV: 0, blink: 0, face: 1 };
for (const s of anim.scarf) for (let i = 0; i < 6; i++) s.push([-i * 6, -40]);
function animateScotty() {
  const vx = player.vx, grounded = player.onGround;
  anim.phase += Math.abs(vx) * 0.105; // matches foot travel to ground speed
  if (grounded && anim.air) { // landing: squash and dust
    anim.vsq = Math.min(0.16, 0.05 + Math.abs(anim.landV) * 0.009);
    if (anim.landV > 5) dust(player.x + player.w / 2, player.y + player.h, 7, 2.6);
  }
  if (!grounded && !anim.air && player.vy < 0) { anim.vsq = -0.1; dust(player.x + player.w / 2, player.y + player.h, 5, 1.8); }
  anim.air = !grounded; anim.landV = player.vy || anim.landV * 0.9;
  anim.vsq += -anim.squash * 0.28; anim.vsq *= 0.74; anim.squash += anim.vsq;
  if (grounded && Math.abs(vx) > 4 && frameCount % 9 === 0) dust(player.x + player.w / 2 - Math.sign(vx) * 22, player.y + player.h, 2, 1.2);
  if (gameMode === 2 && frameCount % 3 === 0 && Math.hypot(vx, player.vy) > 2) particles.push({ x: player.x + player.w / 2 - vx * 4, y: player.y + player.h / 2 - player.vy * 4, vx: (Math.random() - 0.5), vy: (Math.random() - 0.5), life: 30, color: '#a9c8ff', size: 5, kind: 'spark' });
  // scarf: a little chain that drags behind him (in his own, always-facing-right space)
  const back = -Math.abs(vx) * 1.25 - 1.4, up = -player.vy * 0.5;
  anim.scarf.forEach((s, k) => {
    s[0] = [0, -41];
    for (let i = 1; i < s.length; i++) {
      const w = Math.sin(frameCount * 0.24 - i * 0.9 + k * 1.3) * (0.5 + Math.abs(vx) * 0.28);
      let tx = s[i][0] * 0.55 + (s[i - 1][0] + back) * 0.45, ty = s[i][1] * 0.55 + (s[i - 1][1] + up + w + 3.2 - Math.abs(vx) * 0.42) * 0.45;
      const dx = tx - s[i - 1][0], dy = ty - s[i - 1][1], d = Math.hypot(dx, dy) || 1, L = 5.6 - k;
      s[i] = [s[i - 1][0] + (dx / d) * L, s[i - 1][1] + (dy / d) * L];
    }
  });
}
function dust(x, y, n, v) {
  const c = city().dust;
  for (let i = 0; i < n; i++) particles.push({ x: x + (Math.random() - 0.5) * 26, y: y - 3, vx: (Math.random() - 0.5) * v * 2, vy: -Math.random() * v * 0.6, life: 18 + Math.random() * 12, color: c, size: 5 + Math.random() * 6, kind: 'dust' });
}
function drawScotty(x, y, facing, animFrame, invincible) {
  if (!player.dead && invincible > 0 && screenShakeAge() > 12 && Math.floor(invincible / 4) % 2 === 0) return;
  const rim = city().rim, flying = !player.onGround;
  ctx.save();
  if (player.dead) { // tumbling out of the scene
    ctx.translate(x + 24, y + 28); ctx.rotate(player.deadTimer * 0.15 * facing); ctx.translate(0, 30);
  } else ctx.translate(x + 24, y + 57);
  ctx.scale(facing * 0.92, 0.92);
  paintScotty(ctx, {
    t: frameCount, phase: anim.phase, move: flying ? 0 : Math.min(1, Math.abs(player.vx) / 4), rim,
    air: flying ? Math.max(-1, Math.min(1, player.vy / 13)) : undefined,
    squash: anim.squash, scarf: anim.scarf, ear: flying ? player.vy * 0.018 : Math.sin(anim.phase * 2) * 0.05 * Math.min(1, Math.abs(player.vx)),
    blink: frameCount % 190 < 7, hurt: gameMode !== 2 && screenShakeAge() < 26, dead: player.dead,
    pant: !flying && Math.abs(player.vx) < 0.5 && frameCount % 520 > 300,
  });
  ctx.restore();
}
let lastHitFrame = -999;
function screenShakeAge() { return frameCount - lastHitFrame; }
