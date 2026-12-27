// ============================================================
// ENEMIES
// The core moves them (hitbox 56 x 56, origin on the ground between the feet); everything here only acts.
// Each character has a mind (castMind): eased feelings worked out while drawing, never fed back into play.
// Parts that do not change shape are painted once with sprite() and stamped.
// ============================================================
function footShadow(g, x, y, w, a = 0.28) { disc(g, `rgba(10,5,30,${a})`, x, y, w, w * 0.17); }
const castMinds = new WeakMap();
function castMind(e) {
  let s = castMinds.get(e);
  if (!s) castMinds.set(e, s = { f: frameCount, sq: 0, vsq: 0, air: !e.onGround, turn: (e.type === 'charger' ? e.face || -1 : e.vx) < 0 ? -1 : 1, near: 0, fear: 0, gx: 0, gy: 0, seed: Math.abs(Math.round((e.startX || 0) / T * 7 + (e.startY || 0) / T * 3)) % 97, mood: e.mood, since: 99, stomp: -1 });
  const steps = Math.max(0, Math.min(8, frameCount - s.f)); s.f = frameCount;
  if (s.mood !== e.mood) { s.mood = e.mood; s.since = 0; }
  if (!steps) return s;
  const real = e.x !== undefined, dx = real ? player.x + 24 - (e.x + 28) : 400, dy = real ? player.y + 28 - (e.y + 28) : 0, d = Math.hypot(dx, dy) || 1;
  const near = d < 290 && !player.dead ? 1 : 0, fear = near && player.vy > 0 && dy < -44 && Math.abs(dx) < 74 && gameMode !== 2 ? 1 : 0;
  const face = e.type === 'charger' ? e.face || -1 : e.type === 'flyer' ? (near ? Math.sign(dx) : Math.sign(e.vx)) || 1 : e.vx > 0 ? 1 : -1;
  for (let i = 0; i < steps; i++) {
    s.since++;
    s.near += (near - s.near) * 0.14; s.fear += (fear - s.fear) * 0.3;
    s.gx += ((near ? dx / Math.max(d, 60) : face * 0.6) - s.gx) * 0.2; s.gy += ((near ? dy / Math.max(d, 60) : 0) - s.gy) * 0.2;
    s.turn += Math.max(-0.34, Math.min(0.34, face - s.turn));
    if (e.onGround && s.air) s.vsq = 0.2; // landing
    if (!e.onGround && !s.air) s.vsq = -0.12;
    s.air = !e.onGround;
    s.vsq += -s.sq * 0.3; s.vsq *= 0.74; s.sq += s.vsq;
  }
  return s;
}
function castTurn(s) { return Math.abs(s.turn) < 0.3 ? 0.3 * (s.turn < 0 ? -1 : 1) : s.turn; } // never edge-on
function castPart(name, rim, w, h, paint) { return sprite('cast:' + name + ':' + rim, w, h, paint); }
function castFloor(x, y) { for (let k = Math.ceil(y / T) * T; k <= 13 * T; k += T) if (isSolid(x, k + 2)) return k; return H + 200; } // ground below a point

function drawEnemy(e) {
  const x = e.x + e.w / 2 - camera.x, y = e.y + e.h;
  if (x < -90 || x > W + 90) return;
  const rim = city().rim, s = castMinds.get(e);
  if (s && s.stomp >= 0) { castRemains(e, s, x, y, rim); return; }
  if (!e.alive || e.squishTimer > 0) return;
  if (e.onGround) footShadow(ctx, x, y + 2, 26);
  else { const f = castFloor(e.x + e.w / 2, y), k = Math.max(0, 1 - (f - y) / 420); if (f < H) footShadow(ctx, x, f + 3, 26 * (0.5 + k * 0.5), 0.24 * k); } // shows where it would land
  ctx.save(); ctx.translate(x, y + 1); ctx.lineJoin = ctx.lineCap = 'round';
  if (e.type === 'deadline') paintClock(ctx, e, rim); else if (e.type === 'flyer') paintFlyer(ctx, e, rim); else if (e.type === 'charger') paintCharger(ctx, e, rim); else { ctx.scale(castTurn(castMind(e)), 1); paintProfessor(ctx, e, rim); }
  ctx.restore();
}

// --- Small shared touches -------------------------------------------------
function castEye(g, x, y, r, gx, gy, o = {}) { // white, pupil, catchlight
  disc(g, '#fff', x, y, r, r * 1.08); const k = o.pupil || 0.5, m = r * (1 - k) * 0.82;
  disc(g, o.ink || '#1c1018', x + gx * m, y + gy * m, r * k, r * k * 1.14); disc(g, '#fff', x + gx * m + r * 0.16, y + gy * m - r * 0.24, r * 0.17);
}
function castDizzy(g, x, y, r, t) { disc(g, '#fff', x, y, r); g.strokeStyle = '#2a1a22'; g.lineWidth = r * 0.26; g.beginPath(); for (let i = 0; i <= 18; i++) { const a = i * 0.62 + t * 0.2, d = r * 0.86 * i / 18; g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } g.stroke(); }
function castSweat(g, x, y, k) { g.fillStyle = '#bfeaff'; g.beginPath(); g.moveTo(x, y - 5 * k); g.quadraticCurveTo(x + 4.4 * k, y + 1 * k, x, y + 3.6 * k); g.quadraticCurveTo(x - 4.4 * k, y + 1 * k, x, y - 5 * k); g.fill(); }
function castZzz(g, x, y, t, n = 3) { // drifting snores
  g.font = '15px ' + FD; g.textAlign = 'center'; g.lineJoin = 'round';
  for (let i = 0; i < n; i++) { const k = ((t * 0.0085 + i / n) % 1 + 1) % 1, a = Math.min(1, k * 5, (1 - k) * 3); g.save(); g.globalAlpha *= a; g.translate(x + k * 20 + Math.sin(k * 8) * 4, y - k * 36); g.scale(0.55 + k * 0.6, 0.55 + k * 0.6); g.strokeStyle = 'rgba(30,16,50,.85)'; g.lineWidth = 4.6; g.strokeText('Z', 0, 0); g.fillStyle = '#e9ecff'; g.fillText('Z', 0, 0); g.restore(); }
  g.textAlign = 'left';
}
// Something for the weather, or the scenery. (x, y) is where it rests on the wearer's head
const CAST_WEAR = { doha: 'shades', kigali: 'flower', valley: 'propeller', miami: 'straw', pittsburgh: 'beanie' };
function castHat(g, x, y, k, rot, t, rim) {
  const kind = CAST_WEAR[city().id]; if (!kind) return;
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k);
  if (kind === 'propeller') { const w = Math.cos(t * 0.5); line(g, '#3a3550', 2.4, 0, -13, 0, -19); for (const m of [-1, 1]) disc(g, m > 0 ? '#ffd24d' : '#ff6b78', m * 7.5 * w, -19.4, Math.max(1.4, 8.4 * Math.abs(w)), 2.7); disc(g, '#fff', 0, -19.6, 2.2); }
  putSprite(g, castPart('wear' + kind, rim, 60, 48, q => { // rests at y = +10
    q.translate(0, 10);
    const cut = (path, fill) => { q.strokeStyle = rim; q.lineWidth = 3.4; path(); q.stroke(); q.fillStyle = fill; path(); q.fill(); };
    if (kind === 'straw') {
      cut(() => { q.beginPath(); q.ellipse(0, -1, 25, 5.6, 0, 0, TAU); }, lin(q, 0, -6, 0, 5, '#ffeab0', '#d9a24a')); cut(() => { q.beginPath(); q.moveTo(-13, -2); q.bezierCurveTo(-13, -19, 13, -19, 13, -2); q.closePath(); }, lin(q, -12, -14, 13, 0, '#fff3c4', '#f2cd7a', '#c98f3c'));
      disc(q, '#ffe2a0', 0, -1.4, 23, 3.4); q.fillStyle = '#ffe9b4'; q.beginPath(); q.moveTo(-12, -3); q.bezierCurveTo(-12, -17, 12, -17, 12, -3); q.fill(); box(q, '#ff5f8f', -12.8, -7, 25.6, 5, 1); for (let i = -2; i < 3; i++) line(q, 'rgba(160,100,30,.4)', 1, i * 4.6, -13 + Math.abs(i), i * 5, -8);
    } else if (kind === 'beanie') { // black and gold, as the town likes it, with fresh snow
      cut(() => { q.beginPath(); q.arc(0, -19, 5.4, 0, TAU); }, '#ffc928'); cut(() => { q.beginPath(); q.moveTo(-15, 0); q.bezierCurveTo(-16, -21, 16, -21, 15, 0); q.closePath(); }, lin(q, -14, -14, 14, 0, '#4a4658', '#1c1a26'));
      q.save(); q.beginPath(); q.moveTo(-15, 0); q.bezierCurveTo(-16, -21, 16, -21, 15, 0); q.clip(); box(q, '#ffc928', -18, -11.4, 36, 4); q.restore();
      box(q, '#ffd24d', -16, -4.6, 32, 7, 3.4); for (let i = -5; i <= 5; i++) line(q, 'rgba(150,90,0,.5)', 1.1, i * 2.8, -3.2, i * 2.8, 1.2);
      q.fillStyle = '#fff'; q.beginPath(); q.moveTo(-10, -11.4); q.quadraticCurveTo(-6, -18, 1, -16.6); q.quadraticCurveTo(9, -17, 10.6, -11); q.quadraticCurveTo(7, -8.4, 4.4, -11.6); q.quadraticCurveTo(1, -7.6, -2.4, -11.8); q.quadraticCurveTo(-6, -8, -10, -11.4); q.fill(); disc(q, '#fff', -1, -22.4, 3.6, 2);
    } else if (kind === 'propeller') {
      const dome = () => { q.beginPath(); q.moveTo(-15, 0); q.bezierCurveTo(-15, -18, 15, -18, 15, 0); q.closePath(); }; cut(dome, '#3f8fe0'); q.save(); dome(); q.clip(); poly(q, '#e8394f', -16, 1, -16, -16, 0, -14, -6, 1); poly(q, '#ffd24d', -6, 1, 0, -14, 6, 1); poly(q, '#3fae6a', 6, 1, 0, -14, 16, -16, 16, 1); q.fillStyle = lin(q, 0, -14, 0, 1, 'rgba(255,255,255,.45)', 'rgba(20,10,50,.25)'); q.fillRect(-16, -16, 32, 18); q.restore(); disc(q, '#fff', 0, -13.4, 2.4, 1.6);
    } else if (kind === 'flower') {
      for (const a of [2.6, 0.5]) { q.save(); q.translate(0, -3); q.rotate(a); cut(() => { q.beginPath(); q.moveTo(2, 0); q.quadraticCurveTo(11, -7, 19, 0); q.quadraticCurveTo(11, 6, 2, 0); }, lin(q, 0, -4, 0, 5, '#7fd05a', '#2f8a44')); q.restore(); }
      cut(() => { q.beginPath(); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - 0.4; q.moveTo(0, -4); q.arc(Math.cos(a) * 6.4, -4 + Math.sin(a) * 6, 5.4, 0, TAU); } }, '#ff5f8f'); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - 0.4; disc(q, '#ff9dbc', Math.cos(a) * 6.8, -4 + Math.sin(a) * 6.4, 3.2); } disc(q, '#c41250', 0, -4, 3.6); line(q, '#ffe07a', 2, 0, -4, 5, -9); disc(q, '#ffd24d', 5.4, -9.6, 1.8);
    } else { // sunglasses, pushed up now that the sun is down
      line(q, '#2a1a22', 2.6, -15, -4, 15, -4); for (const m of [-1, 1]) { cut(() => { q.beginPath(); q.moveTo(m * 1.8, -8); q.lineTo(m * 15, -8.6); q.quadraticCurveTo(m * 16, 3, m * 8.6, 3); q.quadraticCurveTo(m * 1.8, 2.4, m * 1.8, -8); }, '#1c1420'); q.fillStyle = lin(q, 0, -8, 0, 3, '#6a4a9a', '#ff8a5c', '#ffd98a'); q.beginPath(); q.moveTo(m * 3.4, -6.4); q.lineTo(m * 13.2, -6.8); q.quadraticCurveTo(m * 13.8, 1.4, m * 8.6, 1.4); q.quadraticCurveTo(m * 3.4, 1, m * 3.4, -6.4); q.fill(); line(q, 'rgba(255,255,255,.8)', 1.4, m * 8 - 2, -4.6, m * 8 - 3.4, -1); }
    }
  }), 0, -10);
  g.restore();
}

// --- The deadline: an alarm clock that means it ------------------------------
function clockBody(rim) {
  return castPart('clock', rim, 60, 60, g => {
    disc(g, rim, 0, 0, 25.6); disc(g, '#5d0918', 0, 0.8, 24); disc(g, rad(g, -8, -9, 36, '#ff8a86', '#e0213c', '#a50f28', '#6d0a1c'), 0, 0, 23.8);
    disc(g, '#5d0918', 0, 0, 18.9); disc(g, '#ffd98a', 0.4, 0.5, 18.2); disc(g, rad(g, -4, -5, 24, '#ffffff', '#fff6e2', '#e6cfa6'), 0, 0, 17.2);
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; line(g, '#8d6c54', i % 3 ? 1.1 : 2.2, Math.cos(a) * 15.6, Math.sin(a) * 15.6, Math.cos(a) * 13.4, Math.sin(a) * 13.4); }
    g.globalAlpha = 0.65; g.strokeStyle = '#fff'; g.lineWidth = 2.8; g.beginPath(); g.arc(0, 0, 21.2, Math.PI * 1.06, Math.PI * 1.4); g.stroke(); g.beginPath(); g.arc(0, 0, 21.2, Math.PI * 1.47, Math.PI * 1.5); g.stroke();
    g.globalAlpha = 0.35; g.strokeStyle = '#ffb0a0'; g.lineWidth = 1.8; g.beginPath(); g.arc(0, 0, 21.8, 0.12 * Math.PI, 0.45 * Math.PI); g.stroke(); g.globalAlpha = 1;
  });
}
function clockBell(rim) { return castPart('bell', rim, 30, 24, g => { g.translate(0, 6); disc(g, rim, 0, -3, 12, 10.4); g.fillStyle = '#7a4a08'; g.beginPath(); g.arc(0, 0.4, 10.4, Math.PI, 0); g.closePath(); g.fill(); g.fillStyle = lin(g, -9, -10, 9, 2, '#fff6cf', '#ffcf5a', '#c98414', '#8f5a10'); g.beginPath(); g.arc(0, 0, 10, Math.PI, 0); g.closePath(); g.fill(); box(g, '#b87a10', -11, -1.4, 22, 3.2, 1.6); line(g, 'rgba(255,255,255,.9)', 2, -6, -4, -3, -7.4); }); }
function clockWord(text, color, size) { return sprite('clockWord:' + text, 40, 18, g => { g.font = size + 'px ' + FD; g.textAlign = 'center'; g.strokeStyle = '#fff6e2'; g.lineWidth = 2.6; g.strokeText(text, 0, size * 0.36); g.fillStyle = color; g.fillText(text, 0, size * 0.36); }); }
function clockShoe(rim) { return castPart('shoe', rim, 24, 16, g => { box(g, rim, -9, -5.6, 19, 11.4, 5.4); box(g, '#3a2030', -7.4, -4, 16, 8.4, 4.2); box(g, '#6b3f52', -5.4, -3.2, 8, 2.6, 1.3); box(g, '#1c0f18', -7.4, 2, 16, 2.4, 1.2); }); }
function castGlove(g, rim, x, y, r = 4.6) { disc(g, rim, x, y, r + 1.4); disc(g, '#f4e9ff', x, y, r); disc(g, '#fff', x - r * 0.25, y - r * 0.3, r * 0.5); }
function paintClock(g, e, rim) {
  const s = castMind(e), t = e.animTimer, air = !e.onGround, dir = e.vx > 0 ? 1 : -1, wait = air ? 99 : e.jumpTimer;
  const dip = wait < 18 ? Math.sin(Math.max(0, 1 - wait / 18) * Math.PI / 2) : 0; // winding up for the hop
  const loud = Math.max(wait < 34 ? 1 : 0, s.near * 0.7, air ? 0.5 : 0), ring = Math.sin(t * 0.95) * (0.5 + loud * 2.1), fear = s.fear;
  const q = s.sq * 0.9 + dip * 0.2 - (air ? Math.min(0.16, Math.abs(e.vy) * 0.017) : 0), k = Math.sin(t * 0.22), walk = air ? 0 : 1 - dip;
  const bodyY = -33 - (air ? 0 : Math.abs(Math.cos(t * 0.22)) * 1.8 * walk) + dip * 5;
  // legs: a stiff little march, knees out in the crouch, trailing in the air
  for (const m of [-1, 1]) {
    const fx = m * 10 + (air ? -dir * (e.vy < 0 ? 5 : -3) + m * 3 : m * k * 4.6 * dir * walk + m * dip * 3), fy = air ? 1 - Math.min(0, e.vy) * 0.5 - 4 : -Math.max(0, m * Math.cos(t * 0.22)) * 4 * walk;
    g.strokeStyle = '#4d0c1a'; g.lineWidth = 5; g.beginPath(); g.moveTo(m * 8, bodyY + 18); g.quadraticCurveTo(m * (11 + dip * 9), (bodyY + 18 + fy - 8) / 2, fx, fy - 7); g.stroke();
    putSprite(g, clockShoe(rim), fx + dir * 2, fy - 4);
  }
  g.translate(0, -1); g.scale(1 + q * 0.7, 1 - q); g.translate(ring * 0.7, bodyY + 1); g.rotate(ring * 0.02 + dir * (air ? 0.12 : 0.045) - dir * dip * 0.1);
  // arms: marching, shaken fists when Scotty is near, thrown up in the hop, over his head if about to be flattened
  for (const m of [-1, 1]) {
    const shake = Math.sin(t * 0.55 + m) * 3 * s.near; let hx = m * 29, hy = 7 + m * k * 4 * dir;
    const to = (x, y, w) => { hx += (x - hx) * w; hy += (y - hy) * w; };
    to(m * 31, -11 + shake, s.near * 0.9); to(m * 31, 12, dip); if (air) to(m * 30, e.vy < 0 ? -18 : -9, 0.9); to(m * 16, -25 + Math.sin(t * 0.9) * 1, fear);
    g.strokeStyle = rim; g.lineWidth = 6.4; g.beginPath(); g.moveTo(m * 21, 3); g.quadraticCurveTo(m * 32, 5, hx, hy); g.stroke(); g.strokeStyle = '#8d1226'; g.lineWidth = 3.8; g.stroke(); castGlove(g, rim, hx, hy);
  }
  // bells and hammer
  for (const m of [-1, 1]) { g.save(); g.rotate(m * 0.62 + (Math.sign(ring) === m ? m * 0.03 * loud : 0)); putSprite(g, clockBell(rim), 0, -28); g.restore(); }
  line(g, rim, 6, 0, -22, ring * 2, -31); line(g, '#7a4a12', 3.4, 0, -22, ring * 2, -31); disc(g, rim, ring * 2, -32.6, 5.6); disc(g, '#e9b13c', ring * 2, -32.6, 4.2); disc(g, '#fff3c0', ring * 2 - 1.2, -34, 1.4);
  if (loud > 0.4 && !reducedMotion) for (const m of [-1, 1]) for (let i = 0; i < 2; i++) { const a = (t * 0.09 + i * 0.5) % 1; g.strokeStyle = `rgba(255,246,200,${(1 - a) * 0.9 * loud})`; g.lineWidth = 2.6; g.beginPath(); g.arc(m * 17, -24, 13 + a * 13, m > 0 ? -1.15 : Math.PI + 0.35, m > 0 ? -0.35 : Math.PI + 1.15); g.stroke(); } // ringing
  putSprite(g, clockBody(rim), 0, 0);
  // face
  const cross = 1 + s.near * 0.5 + dip * 0.4, gx = s.gx, gy = dip ? -0.8 : s.gy;
  for (const m of [-1, 1]) {
    castEye(g, m * 6.5, -4.4, 5 + fear * 1.2, gx, gy, { pupil: fear > 0.5 ? 0.3 : 0.5 });
    const inner = -8 + cross * 1.2 - 1.2, outer = -11.4 - cross * 1.2; // brows: cross by habit, pleading when it looks up and sees paws
    line(g, '#6b0a1c', 3.2, m * 12, outer + fear * 5.5, m * 2.2, inner - fear * 6.5);
  }
  const w = fear > 0.5 ? clockWord('WAIT!', '#5a4a8a', 9.4) : clockWord('DUE!', '#c41230', 10.8), beat = 1 + s.near * (0.1 + Math.sin(t * 0.3) * 0.1) + dip * 0.12; putSprite(g, w, 0, 8, beat);
  castHat(g, dir * -2, -23 - Math.abs(ring) * 0.7, 0.84, ring * 0.03, t, rim);
  if (fear > 0.5) castSweat(g, -dir * 25, -16 + Math.sin(t * 0.5) * 2, 1.1);
}

// --- The professor: red pen at the ready ---------------------------------------
function profCoat(rim) {
  return castPart('coat', rim, 44, 40, g => { // feet of the coat at y = +13
    g.translate(0, 25);
    const coat = () => { g.beginPath(); g.moveTo(-14, -12); g.quadraticCurveTo(-18, -31, -7, -36); g.lineTo(8, -36); g.quadraticCurveTo(18, -30, 14.6, -12); g.quadraticCurveTo(8, -9, 4, -12); g.quadraticCurveTo(-4, -8.6, -14, -12); g.closePath(); };
    g.strokeStyle = rim; g.lineWidth = 4; coat(); g.stroke(); coat(); g.fillStyle = lin(g, -15, 0, 15, 0, '#5b3d2c', '#8f6545', '#b98a5e'); g.fill();
    g.save(); coat(); g.clip(); for (let y = -36; y < -8; y += 4) for (let x = -18; x < 18; x += 5) line(g, (x + y) % 2 ? 'rgba(255,225,180,.16)' : 'rgba(40,20,10,.16)', 1, x, y, x + 2.5, y + 2, x + 5, y); g.restore(); // tweed
    poly(g, '#fff6e6', -1, -36, 10, -36, 6.4, -21); poly(g, '#1f6b3e', 3.2, -35, 7.4, -35, 8, -24, 5.6, -20, 3.4, -24); line(g, '#7fd08f', 1, 4, -31, 7.4, -29); line(g, '#7fd08f', 1, 4, -27, 7.6, -25); poly(g, '#17522e', 3, -36, 8, -36, 7, -33, 4, -33);
    poly(g, '#4d3122', -2, -36, 6, -20, 1, -24, -5, -33); poly(g, '#6b4a34', 10, -36, 6.4, -20, 11, -25, 13, -33);
    disc(g, '#f0c860', 5.6, -16.6, 1.3); box(g, '#5b3d2c', -11, -19, 7, 1.8, 0.8);
  });
}
function profHead(rim) {
  return castPart('profHead', rim, 44, 44, g => {
    const hair = [[-11, -4, 7.4], [-12, 4, 5.6], [-9, -11, 7]]; disc(g, rim, 1, 0, 15.4, 15); for (const [x, y, r] of hair) disc(g, rim, x, y, r + 2);
    disc(g, '#c98a64', 1, 0.6, 13.6, 13.2); disc(g, rad(g, 5, -5, 24, '#ffdcb8', '#f0c39c', '#d79a72'), 1, 0, 13.4, 13);
    for (const [x, y, r] of hair) { disc(g, '#cfcfe0', x, y + 1, r); disc(g, '#f6f6fb', x + 0.6, y - 0.6, r * 0.86); }
    disc(g, '#e0a882', -4, 3, 3, 3.8); disc(g, '#c98a64', -4, 3.4, 1.4, 2); disc(g, 'rgba(230,110,90,.35)', 5, 6, 3.6, 2.4);
  });
}
function profTuft(rim) { return castPart('tuft', rim, 40, 28, g => { const c = [[-9, 3, 6.6], [-2, -2, 7.4], [6, -1, 6], [11, 3, 3.8]]; for (const [x, y, r] of c) disc(g, rim, x, y, r + 2); for (const [x, y, r] of c) disc(g, '#cfcfe0', x, y + 1, r); for (const [x, y, r] of c) disc(g, '#ffffff', x + 0.6, y - 0.8, r * 0.84); }); }
function profPen(rim) { return castPart('pen', rim, 46, 20, g => { g.translate(-14, 0); box(g, rim, -4, -6.6, 38, 12.6, 5.6); box(g, lin(g, 0, -5, 0, 5, '#ff8a90', '#dc1a34', '#8f0a1e'), -2, -4.8, 27, 9.2, 3); box(g, '#7a0a1a', -2.4, -4.8, 4, 9.2, 2); poly(g, '#ffe2c2', 25, -4.4, 32, 0, 25, 4.4); poly(g, '#c41230', 30, -1.4, 33, 0, 30, 1.4); box(g, '#f5d06a', 5, -5.4, 3, 10.4); line(g, 'rgba(255,255,255,.8)', 1.6, 10, -2.6, 22, -2.6); }); }
function profPapers(rim) { return castPart('papers', rim, 30, 32, g => { for (const [r, c] of [[-0.16, '#d9d3e6'], [0.1, '#efeaf6'], [0, '#ffffff']]) { g.save(); g.rotate(r); if (r < 0) box(g, rim, -10.6, -12.6, 21, 25, 2.4); box(g, c, -9, -11, 18, 22, 1.4); g.restore(); } for (let i = 0; i < 3; i++) line(g, '#b7b3cc', 1.3, -6, 1 + i * 3.4, 6 - i * 2, 1 + i * 3.4); for (const m of [-1, 1]) line(g, '#d5122f', 2.4, -4 * m, -9.4, 4 * m, -2.6); }); }
function paintProfessor(g, e, rim) { // drawn facing right; the caller turns him round
  const s = castMind(e), t = e.animTimer, a = t * 0.2, near = s.near, fear = s.fear, dir = s.turn < 0 ? -1 : 1, b = Math.abs(Math.cos(a)) * 2.2, gx = s.gx * dir;
  const jab = Math.pow(Math.max(0, Math.sin(t * 0.17)), 3) * near; // stabs the air to make a point
  for (const [m, col] of [[-1, '#23203a'], [1, '#36324c']]) { // strides, heel first
    const st = Math.sin(a) * m, up = Math.max(0, Math.cos(a) * m) * 4.4, fx = m * 2 + st * 8, fy = -3 - up;
    g.strokeStyle = col; g.lineWidth = 6.4; g.beginPath(); g.moveTo(m * 4, -17); g.quadraticCurveTo(m * 3 + st * 5 + up * 0.7, -10, fx, fy - 2); g.stroke();
    g.save(); g.translate(fx + 1, fy); g.rotate(-st * 0.25 * (up ? 1 : 0.3)); box(g, rim, -6.4, -4, 16, 8, 4); box(g, m > 0 ? '#5a3527' : '#40261c', -5, -2.8, 13.4, 5.8, 2.9); g.restore();
  }
  g.translate(0, -b); g.rotate(0.03 + near * 0.05 + jab * 0.07 - fear * 0.12);
  // the marking pile: clutched to his side, or held overhead when paws come down
  const px = -13 + fear * 13, py = -23 - fear * 47 + Math.sin(a * 2) * 0.7;
  if (fear < 0.5) { g.save(); g.translate(px, py); g.rotate(-0.24 + Math.sin(a) * 0.05); putSprite(g, profPapers(rim), 0, 0, 0.86); g.restore(); }
  g.save(); g.translate(0, -12); g.transform(1, 0, Math.sin(a) * -0.05, 1, 0, 0); putSprite(g, profCoat(rim), 0, -13); g.restore();
  // arms
  const penA = -0.55 + Math.sin(t * 0.12) * 0.2 * (1 - near) + near * (0.32 - Math.cos(t * 0.17) * 0.4) + fear * 1.3, hx = 13 + jab * 8, hy = -23 - near * 3 + fear * 6;
  if (jab > 0.15 && !reducedMotion) { g.strokeStyle = `rgba(225,20,50,${jab * 0.85})`; g.lineWidth = 3.4; g.beginPath(); g.arc(hx - 4, hy, 40, penA - 0.75, penA - 0.08); g.stroke(); } // a red stroke through the air
  g.strokeStyle = '#7a5439'; g.lineWidth = 8; g.beginPath(); g.moveTo(8, -30); g.quadraticCurveTo(7, -20, hx - 2, hy); g.stroke();
  g.save(); g.translate(hx, hy); g.rotate(penA); putSprite(g, profPen(rim), 14, 0); disc(g, '#c98a64', 1, 1.4, 5); disc(g, '#f6cda8', 1, 0.6, 4.6); g.restore();
  g.strokeStyle = '#6b4a34'; g.lineWidth = 8; g.beginPath(); g.moveTo(-10, -30); g.quadraticCurveTo(-18 - fear * 2, -20 - fear * 16, px + 4 - fear * 11, py + 7 + fear * 4); g.stroke(); if (fear < 0.5) disc(g, '#4d3122', -14.4, -21, 3.4, 4.2); disc(g, '#f0c39c', px + 5 - fear * 12, py + 7 + fear * 4, 4.2);
  // head, nodding a beat behind the walk
  const nod = Math.sin(a * 2 + 0.7) * 0.8; g.translate(1, -44 + nod); g.rotate(gx > 0 ? s.gy * 0.18 : 0);
  putSprite(g, profHead(rim), 0, 1);
  disc(g, '#e6ae86', 13, 3, 4.4, 3.7); disc(g, '#ffdcb8', 14, 1.8, 1.6, 1.2);
  const ex = Math.max(-0.4, gx);
  g.lineWidth = 2; for (const x of [2.6, 11]) { disc(g, 'rgba(240,250,255,.96)', x, -1.4, 4.9 + fear); g.strokeStyle = '#33263a'; g.beginPath(); g.arc(x, -1.4, 4.9 + fear, 0, TAU); g.stroke(); disc(g, '#1c1018', x + ex * 2, -1 + s.gy * 2 * near, fear > 0.5 ? 1.2 : 1.9); }
  line(g, '#33263a', 1.8, -6, -2.4, -2.2, -1.8);
  if (near > 0.5 && !fear) { const k = (t * 0.02) % 1; if (k < 0.25) glint(g, 13, -4, Math.sin(k * 4 * Math.PI) * 0.45, '#ffffff'); } // spectacles flash
  const fr = near * 1.6 - fear * 6; line(g, '#a9a4b6', 3.4, -2, -9 - fr * 0.4 - fear * 1.5, 5, -6.4 + fr); line(g, '#a9a4b6', 3.4, 14.4, -9 - fr * 0.4 - fear * 1.5, 9, -6.4 + fr);
  if (near > 0.3 || fear > 0.3) disc(g, '#6d1c2e', 9, 11, 3, 1 + Math.max(fear * 2.4, near * (1 + Math.sin(t * 0.34)) * 1.3)); // tutting
  g.fillStyle = '#c4c4d6'; g.beginPath(); g.moveTo(1.6, 8.6); g.quadraticCurveTo(8, 2.4, 16.6, 8.2); g.quadraticCurveTo(9, 12, 1.6, 8.6); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(2.6, 7.8); g.quadraticCurveTo(8, 2.8, 15.6, 7.4); g.quadraticCurveTo(9, 10, 2.6, 7.8); g.fill();
  g.save(); g.translate(-2, -10); g.scale(1, 1 + fear * 0.5 - Math.sin(a * 2) * 0.05); putSprite(g, profTuft(rim), 0, -3 - fear * 2); g.restore();
  castHat(g, 0, -17, 0.8, -0.1, t, rim);
  if (fear >= 0.5) { g.save(); g.translate(0, -29); g.rotate(Math.PI / 2 + Math.sin(t * 0.8) * 0.06); putSprite(g, profPapers(rim), 0, 0, 0.95); g.restore(); }
}

// --- The unread email: flutters, peers, nags ---------------------------------------
function mailBody(rim) {
  return castPart('mail', rim, 64, 48, g => {
    box(g, rim, -29, -21, 58, 42, 7); box(g, '#8f97c4', -27, -19, 54, 38, 5); box(g, lin(g, -20, -19, 20, 19, '#ffffff', '#f4f4ff', '#cfd3ee'), -27, -19, 54, 37, 5);
    g.save(); roundPath(g, -27, -19, 54, 37, 5); g.clip(); // airmail edging
    for (let i = -9; i < 10; i++) { const c = i % 2 ? '#d5122f' : '#2f62c4'; poly(g, c, i * 7, 18, i * 7 + 4.4, 18, i * 7 + 6.4, 14, i * 7 + 2, 14); }
    line(g, '#aab0d4', 1.6, -27, 18, -6, 2); line(g, '#aab0d4', 1.6, 27, 18, 6, 2); g.restore();
  });
}
function mailWing(rim) {
  return castPart('wing', rim, 60, 48, g => { // shoulder at (-26, 8), tip to the right
    const f = [[31, -21, 7], [40, -11, 7.4], [39, 0, 7], [31, 9, 6.4]], quill = (x, y, w) => { g.beginPath(); g.moveTo(0, -5); g.quadraticCurveTo(x * 0.55, y - w * 1.1, x, y - w * 0.3); g.quadraticCurveTo(x + w * 0.75, y + w * 0.5, x - w * 0.6, y + w * 0.75); g.quadraticCurveTo(x * 0.5, y * 0.7 + w * 1.1, 0, 6); g.closePath(); };
    g.translate(-24, 6); g.strokeStyle = rim; g.lineWidth = 4; for (const q of f) { quill(...q); g.stroke(); }
    for (const q of [...f].reverse()) { quill(...q); g.fillStyle = lin(g, 0, -14, 34, 10, '#ffffff', '#eceffc', '#b9c2ea'); g.fill(); g.strokeStyle = 'rgba(110,122,180,.55)'; g.lineWidth = 1.2; g.stroke(); }
    disc(g, '#ffffff', 5, -1, 8, 7); disc(g, '#e3e8fa', 8, 1.4, 4.6, 3.6);
  });
}
function mailBadge(text, color) { return sprite('badge:' + text + color, 30, 26, g => { const w = text.length > 2 ? 11.4 : 9; box(g, '#fff', -w - 1.8, -10.6, w * 2 + 3.6, 21.2, 10.6); box(g, color, -w, -8.8, w * 2, 17.6, 8.8); box(g, 'rgba(255,255,255,.35)', -w + 3.4, -7.4, w * 2 - 6.8, 4, 2); g.font = (text.length > 2 ? 10.5 : 14) + 'px ' + FD; g.textAlign = 'center'; g.fillStyle = '#fff'; g.fillText(text, 0, text.length > 2 ? 4 : 5.2); }); }
function mailFeet(g, t) { for (const m of [-1, 1]) { const sw = Math.sin(t * 0.12 + m) * 2.4, x = m * 6; line(g, '#c9741a', 2.8, x, 17, x + sw * 0.6, 23); line(g, '#f2a03a', 2.2, x + sw * 0.6 - 3, 26, x + sw * 0.6, 23, x + sw * 0.6 + 3.4, 25.6); } }
function paintFlyer(g, e, rim) {
  const s = castMind(e), t = e.animTimer, near = s.near, fear = s.fear, a = t * 0.35, beat = Math.sin(a), dir = s.turn < 0 ? -1 : 1;
  g.translate(0, -31 + Math.cos(a) * 1.8); g.rotate((e.vx || 0) * 0.05 + dir * near * 0.12);
  for (const m of [-1, 1]) { g.save(); g.translate(m * 21, -5); g.scale(m, 1); g.rotate(-0.1 - beat * 0.62 - fear * 0.3); g.scale(0.86 + Math.cos(a) * 0.1, 0.92 + Math.abs(beat) * 0.12); putSprite(g, mailWing(rim), 20, -6, 0.86); g.restore(); }
  mailFeet(g, t);
  const lift = fear; // the flap is his brow: low and cross, thrown open in alarm
  if (lift > 0.25) { poly(g, rim, -25, -17, 0, -24 - lift * 22, 25, -17); poly(g, '#dfe3f6', -23, -18, 0, -21 - lift * 20, 23, -18); box(g, '#fff', -17, -24 - lift * 5, 34, 12, 2); for (let i = 0; i < 2; i++) line(g, '#b3b9dc', 1.6, -12, -21 - lift * 5 + i * 4, 12 - i * 7, -21 - lift * 5 + i * 4); }
  putSprite(g, mailBody(rim), 0, 0);
  // eyes peer out from under the flap
  const shut = near < 0.2 && t % 170 < 8, big = 6.6 + near * 0.8 + fear * 1.2, ey = 1.6 - fear * 3;
  for (const m of [-1, 1]) { if (shut) line(g, '#4a3f6b', 2.4, m * 9.4 - 4.4, ey + 2, m * 9.4 + 4.4, ey + 2); else { disc(g, '#8a90ba', m * 9.4, ey + 0.6, big + 1.2, big * 1.08 + 1.2); castEye(g, m * 9.4, ey, big, s.gx, s.gy, { pupil: fear > 0.5 ? 0.3 : 0.54, ink: '#241a3a' }); } }
  if (lift <= 0.5) {
    const tip = 4 - near * 1.2, flap = c => { g.fillStyle = c; g.beginPath(); g.moveTo(-26, -19); g.quadraticCurveTo(-12, -5.6, -3, tip - 1); g.quadraticCurveTo(0, tip + 1.6, 3, tip - 1); g.quadraticCurveTo(12, -5.6, 26, -19); g.closePath(); g.fill(); };
    g.save(); g.translate(0, 2.2); flap('rgba(70,70,130,.35)'); g.restore(); flap('#ffffff'); g.globalAlpha *= 0.5; g.save(); g.scale(0.8, 0.8); g.translate(0, -5.6); flap('#e9ecfb'); g.restore(); g.globalAlpha /= 0.5;
    g.strokeStyle = '#7f88ba'; g.lineWidth = 2; g.beginPath(); g.moveTo(-25, -17.6); g.quadraticCurveTo(-12, -5, -3, tip); g.quadraticCurveTo(0, tip + 2.4, 3, tip); g.quadraticCurveTo(12, -5, 25, -17.6); g.stroke();
  }
  // mouth: a flat "per my last email", then a full reply-all
  if (fear > 0.5) disc(g, '#5a2140', 0, 11, 3.4, 4); else if (near > 0.45) { g.fillStyle = '#5a2140'; g.beginPath(); g.moveTo(-6, 9.6); g.quadraticCurveTo(0, 7.4, 6, 9.6); g.quadraticCurveTo(5, 13 + Math.sin(t * 0.3) * 1.6, 0, 13 + Math.sin(t * 0.3) * 1.6); g.quadraticCurveTo(-5, 13, -6, 9.6); g.fill(); line(g, '#fff', 1.6, -3.6, 9.6, 3.6, 9.6); } else line(g, '#4a3f6b', 2.2, -4.4, 11.4, 4.4, 10.4);
  castHat(g, -8, -18 - lift * 20, 0.78, -0.14, t, rim);
  const nag = near > 0.5, hop = Math.max(0, Math.sin(t * (nag ? 0.34 : 0.12))) * (nag ? 4 : 1.6); putSprite(g, mailBadge(nag ? '!' : ['1', '7', '99+'][s.seed % 3], '#d5122f'), 23, -19 - hop, 1 + near * 0.16);
  if (fear > 0.5) castSweat(g, -26, -20 + Math.sin(t * 0.5) * 2, 1.1);
}

// --- The 3 a.m. coffee: dozes, startles, charges, collapses --------------------------
function cupBody(rim, hot) {
  return castPart(hot ? 'cupHot' : 'cup', rim, 56, 52, g => { // y = -20 is the brim, +20 the base
    const cup = (d = 0) => { g.beginPath(); g.moveTo(-21 - d, -20 - d); g.lineTo(21 + d, -20 - d); g.lineTo(16 + d, 17 + d); g.quadraticCurveTo(15.4 + d, 20 + d, 12, 20 + d); g.lineTo(-12, 20 + d); g.quadraticCurveTo(-15.4 - d, 20 + d, -16 - d, 17 + d); g.closePath(); };
    if (hot) { cup(1.4); g.fillStyle = lin(g, 0, -20, 0, 20, '#ff2a1a', '#ff7a2a'); g.fill(); return; }
    cup(2); g.fillStyle = rim; g.fill(); cup(); g.fillStyle = lin(g, -20, 0, 20, 0, '#d8c8b0', '#fffdf4', '#fff6e2', '#d9c4a4'); g.fill();
    g.save(); cup(); g.clip(); box(g, '#5a3420', -24, -14, 48, 25.4); box(g, lin(g, -20, 0, 20, 0, '#8a5836', '#c98f5c', '#b97d4c', '#7f4f30'), -24, -13, 48, 23); for (let x = -20; x <= 20; x += 3.6) line(g, 'rgba(70,35,15,.22)', 1.2, x * 1.06, -13, x * 0.92, 10); box(g, 'rgba(255,230,190,.35)', -24, -13, 48, 1.8); box(g, 'rgba(80,40,30,.2)', -24, -20, 48, 3.4); g.restore();
  });
}
function cupLabel(g, face) { castMirror(g, sprite('cast:3am', 40, 12, q => { q.font = '7.6px ' + FD; q.textAlign = 'center'; q.fillStyle = '#5a3420'; q.fillText('3 A.M.', 0, 2.6); }), 0, -4.2, face); } // reads the right way round whichever way he faces
function castMirror(g, s, x, y, face) { g.save(); g.translate(x, y); g.scale(face < 0 ? -1 : 1, 1); putSprite(g, s, 0, 0); g.restore(); }
function cupLid(rim) { return castPart('lid', rim, 58, 24, g => { box(g, rim, -25.4, -1.6, 50.8, 10.4, 5); poly(g, rim, -18, 0, -16, -8.4, 16, -8.4, 18, 0); box(g, lin(g, 0, -7, 0, 1, '#7a4c36', '#3d2218'), -15.4, -6.8, 30.8, 9, 3); box(g, lin(g, -24, 0, 24, 0, '#3d2218', '#8a5a40', '#5b3424', '#2c1710'), -23.6, 0, 47.2, 7.2, 3.6); box(g, 'rgba(255,235,210,.5)', -18, 1.4, 22, 1.8, 0.9); box(g, '#1c0d08', 4, -5.4, 8, 2.4, 1.2); }); }
function cupPuff() { return sprite('cast:steam', 40, 40, g => { g.fillStyle = rad(g, 0, 0, 19, 'rgba(255,255,255,.95)', 'rgba(255,250,240,.6)', 'rgba(255,250,240,0)'); g.fillRect(-20, -20, 40, 40); }); }
function cupSteam(g, x, y, t, k) { // lazy curls
  for (let i = 0; i < 2; i++) { g.strokeStyle = `rgba(255,255,255,${0.62 * k})`; g.lineWidth = 3.2; g.beginPath(); for (let j = 0; j <= 8; j++) { const v = j / 8; g.lineTo(x + i * 11 - 6 + Math.sin(v * 5 - t * 0.07 + i * 2) * (1.6 + v * 4), y - v * (20 + i * 5)); } g.stroke(); }
}
function castAlert(g, x, y, k, t, now = false) { // the warning: impossible to miss, never confused with anything else. `now`: he is coming, in red
  const beat = reducedMotion ? 0 : Math.sin(t * 0.7) * 0.07, s = now ? 0.84 + beat * 1.4 : k < 0.16 ? 0.4 + k / 0.16 * 0.95 : 1.12 + beat, flash = !reducedMotion && Math.floor(t / 5) % 2;
  g.save(); g.translate(x, y); g.scale(s, s);
  putSprite(g, sprite('cast:alert' + (flash ? 1 : 0) + (now ? 'now' : ''), 64, 64, q => {
    const ink = now ? (flash ? '#d5122f' : '#ffffff') : '#d5122f', face = now ? (flash ? '#ffffff' : '#e8182f') : flash ? '#ffffff' : '#ffd21f';
    const burst = (r1, r2, c) => { q.fillStyle = c; q.beginPath(); for (let i = 0; i < 20; i++) { const a = i / 20 * TAU, d = i % 2 ? r2 : r1; q.lineTo(Math.cos(a) * d, Math.sin(a) * d); } q.closePath(); q.fill(); };
    burst(31, 24, '#3a0612'); burst(28, 21, face); q.fillStyle = ink; q.beginPath(); q.moveTo(-5.4, -17); q.lineTo(5.4, -17); q.lineTo(3, 4.6); q.lineTo(-3, 4.6); q.closePath(); q.fill(); disc(q, ink, 0, 11.6, 4.2);
  }), 0, 0); g.restore();
}
function paintCharger(g, e, rim) {
  const s = castMind(e), t = e.animTimer, mood = e.mood || 'idle', timer = e.moodTimer || 0, face = castTurn(s), calm = reducedMotion ? 0 : 1;
  const wind = mood === 'windup' ? Math.max(0, Math.min(1, 1 - timer / 34)) : 0, dash = mood === 'dash', tired = mood === 'tired', idle = mood === 'idle';
  const skid = tired ? Math.min(1, Math.abs(e.vx || 0) / 5) : 0, recover = tired ? Math.max(0, 1 - timer / 16) : 0, peek = idle && e.x !== undefined && Math.abs(player.x - e.x) < 620 && !player.dead ? 1 : 0;
  const shake = calm * Math.sin(t * 2.4) * (wind * 2.6 + (dash ? 0.8 : 0)), hot = mood === 'windup' ? 0.18 + wind * 0.5 : dash ? 0.3 : 0;
  g.save(); g.scale(face < 0 ? -1 : 1, 1); // from here on he always charges to the right
  if (mood === 'windup') { // where he is about to go
    glow(ctx, 0, -30, 58 + wind * 26 + Math.sin(t * 0.8) * 5 * calm, '#ff4a1f', 0.35 + wind * 0.5);
    for (let i = 0; i < 4; i++) { const on = calm ? Math.max(0, Math.sin(t * 0.5 - i * 1.1)) : 0.7, x = 40 + i * 21; g.globalAlpha = (0.35 + on * 0.65) * (1 - i * 0.14); for (const [w, c] of [[11, '#4a0614'], [6, on > 0.5 ? '#fff3b0' : '#ff7a2a']]) line(g, c, w, x, -23, x + 10, -13, x, -3); } g.globalAlpha = 1;
  }
  g.scale(Math.abs(face), 1);
  if (dash) { // speed lines and slopped coffee
    for (let i = 0; i < 4; i++) { const L = 34 + (t * 13 + i * 31) % 40; line(g, `rgba(255,255,255,${0.75 - i * 0.12})`, 4 - i * 0.6, -26 - i * 3, -10 - i * 13, -26 - i * 3 - L, -10 - i * 13); }
    for (const [d, a] of [[34, 0.16], [17, 0.3]]) { g.save(); g.globalAlpha = a; g.translate(-d, -27); g.transform(1, 0, -0.24, 1, 0, 0); putSprite(g, cupBody(rim), 0, 0); g.restore(); }
    for (let i = 0; i < 5; i++) { const k = (t * 0.045 + i * 0.2) % 1; disc(g, i % 2 ? '#7a4526' : '#5a2f18', -16 - k * 52, -56 - Math.sin(k * 2.6 + i) * 14 + k * k * 48, 4.4 * (1 - k * 0.6), 3.4 * (1 - k * 0.5), 0.4); }
  }
  // stance: sitting, rearing back, flat out, or on his last legs
  const sat = idle ? 1 : 0, up = mood === 'windup' ? Math.sin(Math.min(1, wind * 4) * Math.PI) * 9 : 0, breath = Math.sin(t * (tired ? 0.3 : 0.055)) * (tired ? 0.045 * (1 - skid) : 0.026) * (idle || tired ? 1 : 0);
  const base = idle ? -3 : tired ? -5 + recover * -3 : -9 - up + wind * 1.5, squash = (mood === 'windup' ? Math.sin(wind * Math.PI * 0.5) * 0.12 : dash ? -0.07 : tired ? 0.13 * (1 - recover) * (1 - skid) : 0.04) + breath + s.sq * 0.4;
  const lean = idle ? 0.07 + Math.sin(t * 0.028) * 0.05 : mood === 'windup' ? -0.1 - wind * 0.24 : dash ? 0.2 + Math.sin(t * 0.9) * 0.025 : -0.3 * skid + 0.1 * (1 - skid) * (1 - recover);
  const shoe = (x, y, r) => { g.save(); g.translate(x, y); g.rotate(r); putSprite(g, clockShoe(rim), 1, 0, 0.94); g.restore(); };
  if (dash) { // feet too fast to count
    disc(g, 'rgba(58,32,48,.32)', 0, -7, 17, 7.6); for (let i = 0; i < 4; i++) { const a = t * 0.95 + i * TAU / 4; shoe(Math.cos(a) * 13, -7 + Math.sin(a) * 5, Math.cos(a) * 0.5); }
  } else if (idle) { shoe(-10, -4, -0.5); shoe(12, -4, -0.5); }
  else {
    const paw = mood === 'windup' ? Math.sin(t * 0.55) : 0; // paws the ground like a bull
    for (const m of [-1, 1]) { const fx = m * 8 + skid * 11 + (m > 0 ? paw * 6 * calm : -wind * 4), fy = -4 - (m > 0 && mood === 'windup' ? Math.max(0, Math.cos(t * 0.55)) * 5 * calm : 0); line(g, '#4a2b20', 5, m * 7, base - 1, fx, fy - 2); shoe(fx, fy, -skid * 0.5); }
    if (mood === 'windup' && calm) for (let i = 0; i < 3; i++) { const k = (t * 0.06 + i / 3) % 1; g.globalAlpha = (1 - k) * 0.8; putSprite(g, fxPuff(city().dust), -8 - k * 30, -5 - k * 9, 0.3 + k * 0.45); g.globalAlpha = 1; }
  }
  g.translate(shake, base); g.rotate(lean); g.scale(1 + squash * 0.7, 1 - squash);
  const slosh = Math.sin(t * 0.4) * 2;
  // arms, behind the cup when they trail
  const arm = (x0, y0, bx, by, x1, y1) => { g.strokeStyle = rim; g.lineWidth = 6.4; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(bx, by, x1, y1); g.stroke(); g.strokeStyle = '#5a3420'; g.lineWidth = 3.8; g.stroke(); castGlove(g, rim, x1, y1, 4.4); };
  if (dash) { arm(-14, -20, -26, -16, -34, -22 + slosh); arm(-10, -14, -24, -8, -32, -11 - slosh); }
  else if (tired) { arm(-17, -20, -24, -10, -22 - skid * 8, -3 - skid * 26); arm(17, -20, 25, -10, 23 + skid * 6, -3 - skid * 24); }
  else if (idle) { arm(-17, -18, -23, -10, -15, -6); arm(17, -18, 23, -10, 14, -5); }
  else { const f = Math.sin(t * 1.3) * 2 * calm; arm(-18, -22, -29, -26, -26, -39 + f); arm(18, -22, 29, -24, 27, -37 - f); }
  // steam
  const pop = mood === 'windup' ? 3 + Math.abs(Math.sin(t * 1.1)) * 6 * (0.4 + wind) : dash ? 3 + Math.abs(Math.sin(t * 0.8)) * 5 : 0;
  if (idle) cupSteam(g, 0, -52, t, 0.9); else if (tired) { const k = (t * 0.02) % 1; g.globalAlpha = (1 - k) * 0.7; putSprite(g, cupPuff(), 9 + k * 6, -54 - k * 20, 0.3 + k * 0.4); g.globalAlpha = 1; }
  if (mood === 'windup') for (const m of [-1, 1]) for (let i = 0; i < 3; i++) { const k = (t * 0.075 + i / 3) % 1; g.globalAlpha = (1 - k) * (0.5 + wind * 0.5); putSprite(g, cupPuff(), m * (22 + k * 34), -46 - k * 15, 0.3 + k * (0.5 + wind * 0.4)); } g.globalAlpha = 1; // whistling like a kettle
  if (pop > 2) { box(g, '#2c1710', -20, -44 - pop * 0.6, 40, 6 + pop * 0.6, 3); disc(g, '#7a4526', slosh * 2, -43 - pop * 0.4, 17, 3.4); }
  putSprite(g, cupBody(rim), 0, -20); cupLabel(g, face);
  if (hot) { g.globalAlpha = hot * (0.7 + Math.sin(t * 0.8) * 0.3 * calm); putSprite(g, cupBody(rim, true), 0, -20); g.globalAlpha = 1; }
  g.save(); g.translate(tired ? 3 * (1 - recover) : 0, -44 - pop); g.rotate(tired ? 0.16 * (1 - recover) : pop ? Math.sin(t * 1.1) * 0.1 : 0); putSprite(g, cupLid(rim), 0, 0); castHat(g, dash ? -4 : 0, -5, 0.84, dash ? -0.25 : 0, t, rim); g.restore();
  // face, on the cardboard sleeve
  const L = -4, R = 10, y = -26;
  if (idle) {
    for (const x of [L, R]) { const open = x === R && peek ? 0.5 + Math.sin(t * 0.04) * 0.5 : 0; disc(g, 'rgba(70,30,40,.5)', x, y + 3.4, 6, 4); if (open > 0.3) { castEye(g, x, y, 5, s.gx * (face < 0 ? -1 : 1), s.gy); box(g, '#b07848', x - 6.4, y - 6.6, 12.8, 6.4 - open * 2, 2); line(g, '#3d2218', 2, x - 5, y - open * 1.6, x + 5, y - open * 1.6); } else { g.strokeStyle = '#3d2218'; g.lineWidth = 2.4; g.beginPath(); g.arc(x, y - 1.6, 4.4, 0.12 * Math.PI, 0.88 * Math.PI); g.stroke(); } }
    const bub = (t * 0.018) % 1, r = bub < 0.86 ? 1 + Math.sin(bub / 0.86 * Math.PI * 0.55) * 5.4 : 0; disc(g, '#5a2f18', 3.4, y + 10.6, 2.4, 1.6 + breath * 30); if (r) { disc(g, 'rgba(225,245,255,.5)', 10 + r * 0.3, y + 9 - r * 0.3, r); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 1.2; g.beginPath(); g.arc(10 + r * 0.3, y + 9 - r * 0.3, r, 0, TAU); g.stroke(); } // snore bubble
  } else if (tired) {
    for (const x of [L, R]) { disc(g, 'rgba(70,30,40,.55)', x, y + 4, 6.4, 4.4); if (skid > 0.35 || s.since < 26) castDizzy(g, x, y, 5.4, t); else { castEye(g, x, y, 5.4, 0.1, 0.5); box(g, '#a87044', x - 6.6, y - 7, 13.2, 7.2 - recover * 5, 3); line(g, '#3d2218', 2.2, x - 5.6, y + 0.2 - recover * 5, x + 5.6, y + 0.2 - recover * 5); } }
    disc(g, '#4a1420', 3.4, y + 11, 5, 3 + breath * 30); disc(g, '#f0818c', 4.4, y + 14 + breath * 40, 3.2, 4.4);
    for (const [m, o] of [[-1, 0], [1, 0.5]]) { const k = (t * 0.022 + o) % 1; g.globalAlpha = 1 - k; castSweat(g, m * (22 + k * 7), -42 + k * k * 24, 1.1); g.globalAlpha = 1; }
  } else {
    const p = mood === 'windup' ? 0.28 : 0.36, j = calm * Math.sin(t * 3.1) * 0.24;
    for (const x of [L, R]) { disc(g, 'rgba(90,20,30,.5)', x, y + 2.4, 8, 7.4); castEye(g, x, y - 0.6, 6.8, (dash ? 0.7 : 0.35) + j, dash ? 0.1 : j, { pupil: p }); if (mood === 'windup') for (const a of [2.6, 3.6]) line(g, 'rgba(225,40,50,.8)', 0.9, x + Math.cos(a) * 6.4, y - 0.6 + Math.sin(a) * 6.4, x + Math.cos(a) * 3.6, y - 0.4 + Math.sin(a) * 3.2); }
    line(g, '#3d2218', 3.4, L - 7, y - 10.6, L + 4, y - 6.6); line(g, '#3d2218', 3.4, R + 7, y - 10.6, R - 4, y - 6.6);
    box(g, '#3a0f16', L - 3.4, y + 7.4, 18, dash ? 9 : 7.4, 3); box(g, '#fff', L - 2.2, y + 8.5, 15.6, dash ? 6.8 : 5.2, 1.6); for (let i = 1; i < 5; i++) line(g, '#8a7a80', 0.9, L - 2.2 + i * 3.1, y + 8.6, L - 2.2 + i * 3.1, y + (dash ? 15 : 13.4));
  }
  g.restore();
  if (idle) castZzz(g, 17, -58, t); else if (mood === 'windup') castAlert(g, (face < 0 ? 1 : -1) * wind * 14, -98 - up, wind, t); else if (dash) castAlert(g, (face < 0 ? -1 : 1) * 12, -94, 1, t, true);
}

// --- After the stomp: a short comic exit, harmless and out of the way -------------------
const CAST_EXIT = 58;
const CAST_QUIPS = { deadline: ['SNOOZED!', 'EXTENDED!', 'SUBMITTED!'], profRedPen: ['CURVED!', 'FULL CREDIT!', 'DISMISSED!'], flyer: ['INBOX ZERO!', 'ARCHIVED!', 'UNSUBSCRIBED!'], charger: ['DECAF!', 'SPILLED!', 'NAP TIME!'] };
let castStomps = 0;
function castQuip(e) { const q = CAST_QUIPS[e.type] || ['NICE!']; return q[(castStomps - 1) % q.length]; }
function castStomped(e) { // called once, at the moment of the stomp
  const s = castMind(e), x = e.x + e.w / 2, y = e.y + 26; s.stomp = frameCount; s.floor = castFloor(x, e.y + e.h - 6); castStomps++;
  if (e.type === 'profRedPen') for (let i = 0; i < 5; i++) fxAdd({ under: true, x: x + (i - 2) * 9, y, vx: (i - 2) * 1.3, vy: -3.4 - (i % 2) * 1.6, g: 0.11, drag: 0.97, kind: 'confetti', look: 'sheet', life: 74 + i * 6, size: 1 });
  else if (e.type === 'flyer') for (let i = 0; i < 7; i++) fxAdd({ under: true, x: x + (i - 3) * 8, y, vx: (i - 3) * 0.9, vy: -1.6 - (i % 3), g: 0.05, drag: 0.96, kind: 'confetti', look: 'feather', life: 62 + i * 5, size: 1 });
  else if (e.type === 'charger') for (let i = 0; i < 14; i++) { const a = -Math.PI * (0.1 + 0.8 * i / 13); fxAdd({ under: true, x, y: y + 8, vx: Math.cos(a) * 5, vy: Math.sin(a) * 6.4, g: 0.24, kind: 'bit', look: 'drop', color: i % 3 ? '#6b3a1c' : '#c99058', size: 3 + i % 4, life: 44 }); }
  else for (let i = 0; i < 7; i++) fxAdd({ under: true, x, y, vx: (i - 3) * 1.4, vy: -4 - (i % 3), g: 0.2, kind: 'bit', look: 'cog', color: i % 2 ? '#e9b13c' : '#c3cad8', size: 4 + i % 3, life: 46 });
}
const CAST_LOOK = { // extra particle looks, see FX_LOOK in 60_items.js
  sheet(p, x) { ctx.save(); ctx.translate(x, p.y); ctx.rotate(Math.sin(p.life * 0.09) * 0.7); ctx.scale(1, 0.45 + Math.abs(Math.cos(p.life * 0.11)) * 0.55); putSprite(ctx, sprite('cast:sheet', 26, 30, g => { box(g, '#b7b3cc', -9.6, -12, 20, 25, 1.6); box(g, '#ffffff', -10.4, -13, 20, 25, 1.6); for (let i = 0; i < 3; i++) line(g, '#c3c0d6', 1.3, -7, 2 + i * 3.6, 6 - i * 2, 2 + i * 3.6); g.font = '13px ' + FD; g.textAlign = 'center'; g.fillStyle = '#1f9f5f'; g.fillText('A+', 0, -1.4); }), 0, 0); ctx.restore(); },
  feather(p, x) { ctx.save(); ctx.translate(x, p.y); ctx.rotate(Math.sin(p.life * 0.09 + p.vx) * 0.9); putSprite(ctx, sprite('cast:feather', 24, 14, g => { g.fillStyle = '#9aa5d8'; g.beginPath(); g.moveTo(-10, 1.6); g.quadraticCurveTo(0, -8, 11, 0.6); g.quadraticCurveTo(0, 8, -10, 1.6); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(-9, 0.8); g.quadraticCurveTo(0, -6.6, 10, 0); g.quadraticCurveTo(0, 5.8, -9, 0.8); g.fill(); line(g, '#c3cbee', 1, -11, 1.4, 8, 0); }), 0, 0); ctx.restore(); },
  cog(p, x) { ctx.save(); ctx.translate(x, p.y); ctx.rotate(p.life * 0.2); ctx.fillStyle = p.color; ctx.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, d = p.size * (i % 4 < 2 ? 1.3 : 0.95); ctx.lineTo(Math.cos(a) * d, Math.sin(a) * d); } ctx.fill(); disc(ctx, 'rgba(60,30,20,.75)', 0, 0, p.size * 0.4); ctx.restore(); },
};
function castSpring(g, x, y, h, w, n) { g.strokeStyle = '#4d566b'; g.lineWidth = 4.4; const path = () => { g.beginPath(); for (let i = 0; i <= n * 6; i++) { const k = i / (n * 6); g.lineTo(x + Math.sin(k * n * TAU) * w, y - k * h); } g.stroke(); }; path(); g.strokeStyle = '#dfe5f0'; g.lineWidth = 2.2; path(); }
function castRemains(e, s, x, y, rim) {
  const age = frameCount - s.stomp, g = ctx; if (age < 0 || age > CAST_EXIT) return;
  const drop = e.type === 'flyer' ? Math.max(0, age - 5) : Math.max(0, age - 3), Y = Math.min(s.floor, y + 0.28 * drop * drop), down = Y >= s.floor, dir = s.turn < 0 ? -1 : 1, t = age;
  if (Y > H + 60) return;
  const boing = Math.exp(-age * 0.1) * Math.cos(age * 0.62), flat = age < 5 ? 1 : 0; // held flat for an instant, then it springs
  if (down) footShadow(g, x, s.floor + 2, 30, 0.26 * Math.min(1, (CAST_EXIT - age) / 14));
  g.save(); g.globalAlpha = Math.min(1, (CAST_EXIT - age) / 14); g.translate(x, Y + 1); g.lineJoin = g.lineCap = 'round';
  if (e.type === 'deadline') {
    const sy = flat ? 0.26 : 0.46 + boing * 0.16, sx = flat ? 1.5 : 1.26 - boing * 0.1, L = flat ? 4 : 30 + Math.sin(age * 0.55) * 13 * Math.exp(-age * 0.045), sw = Math.sin(age * 0.33) * 7 * Math.exp(-age * 0.03);
    for (const m of [-1, 1]) { const k = Math.max(0, age - 4), bx = m * (20 + Math.min(34, k * 1.7)), by = -4 - Math.abs(Math.sin(k * 0.21)) * 26 * Math.exp(-k * 0.07); g.save(); g.translate(bx, by); g.rotate(m * k * 0.14 * Math.exp(-k * 0.03)); putSprite(g, clockBell(rim), 0, 0, 0.94); g.restore(); }
    if (!flat) { castSpring(g, 0, -20, L, 6.5, 4); disc(g, rim, sw * 0.4, -24 - L, 6.6); disc(g, '#e9b13c', sw * 0.4, -24 - L, 5.2); disc(g, '#fff3c0', sw * 0.4 - 1.4, -25.6 - L, 1.7); castHat(g, sw * 0.4, -28 - L, 0.84, sw * 0.03, t, rim); }
    g.save(); g.translate(0, -24 * sy); g.scale(sx, sy); putSprite(g, clockBody(rim), 0, 0); g.restore();
    const ey = -28 * sy; for (const m of [-1, 1]) { g.strokeStyle = '#6b0a1c'; g.lineWidth = 2.4; g.beginPath(); g.arc(m * 9, ey - 1, 4, 0.1 * Math.PI, 0.9 * Math.PI); g.stroke(); } disc(g, '#6b0a1c', 0, ey + 7, 2.6, 1.8 + Math.sin(age * 0.25)); if (age > 14) castZzz(g, 18, -34, age * 2.4 + 20, 2);
  } else if (e.type === 'flyer') { // crumpled, and finally dealt with
    g.translate(0, -16); const hop = down ? Math.abs(Math.sin(Math.min(1, (age - 5 - Math.sqrt(Math.max(0, s.floor - y) / 0.28)) / 14) * Math.PI)) * 12 : 0; g.translate(0, -hop);
    if (flat) { g.scale(1.3, 0.42); putSprite(g, mailBody(rim), 0, 0); }
    else {
      g.save(); g.rotate(dir * Math.min(age * 0.13, 5)); const k = 1 + boing * 0.14; g.scale(k, 2 - k);
      putSprite(g, castPart('ball', rim, 48, 48, q => { const n = 11, P = [], r = seeded(31); for (let i = 0; i < n; i++) { const a = i / n * TAU, d = 15 + r() * 4.4; P.push([Math.cos(a) * d, Math.sin(a) * d]); } const path = () => { q.beginPath(); for (const v of P) q.lineTo(...v); q.closePath(); }; path(); q.strokeStyle = rim; q.lineWidth = 5; q.stroke(); q.fillStyle = '#e9ecfb'; q.fill(); const c = ['#ffffff', '#cdd3ee', '#f6f7ff', '#b3bbe0', '#e3e7f8']; for (let i = 0; i < n; i++) { const [a, b] = P[i], [d, f] = P[(i + 1) % n]; poly(q, c[i % 5], a, b, d, f, (r() - 0.5) * 9, (r() - 0.5) * 9); } line(q, '#d5122f', 2.6, -13, 6, -8, 10); line(q, '#2f62c4', 2.6, -6, 12, 0, 14.6); path(); q.strokeStyle = '#8f97c4'; q.lineWidth = 1.4; q.stroke(); }), 0, 0);
      for (const m of [-1, 1]) for (const d of [-1, 1]) line(g, '#3a2f5a', 2.6, m * 6.4 - 3, -1 - d * 3, m * 6.4 + 3, -1 + d * 3); g.restore();
      const b = Math.min(1, (age - 4) / 10); putSprite(g, mailBadge('0', '#1f9f5f'), 16, -14 - b * 30 - Math.sin(b * Math.PI) * 10 + hop, 0.6 + b * 0.6); // inbox zero
    }
  } else if (e.type === 'charger') { // asleep at last
    const sy = flat ? 0.24 : 0.44 + boing * 0.12, sx = flat ? 1.5 : 1.3 - boing * 0.1, k = Math.max(0, age - 3), pd = Math.min(1, k / 16);
    if (down) { disc(g, '#4a2512', 0, 1, 46 * pd, 7.4 * pd); disc(g, '#7a4526', -4, -0.4, 34 * pd, 4.4 * pd); disc(g, 'rgba(255,235,210,.5)', -14 * pd, -1.6, 8 * pd, 1.3 * pd); }
    g.scale(dir, 1); g.save(); g.scale(sx, sy); putSprite(g, cupBody(rim), 0, -21); g.translate(0, -1); cupLabel(g, dir); g.restore();
    const top = -42 * sy, fly = k < 30 ? Math.sin(k / 30 * Math.PI) * 62 : 0; g.save(); g.translate(k < 30 ? Math.sin(k * 0.2) * 5 : 3, top - fly - 2); g.rotate(k < 30 ? k / 30 * TAU : 0.12); putSprite(g, cupLid(rim), 0, 0); castHat(g, 0, -5, 0.84, 0, t, rim); g.restore();
    for (const m of [-1, 1]) { g.strokeStyle = '#3d2218'; g.lineWidth = 2.6; g.beginPath(); g.arc(3 + m * 8, -25 * sy, 4.4, 0.1 * Math.PI, 0.9 * Math.PI); g.stroke(); } g.beginPath(); g.arc(3, -25 * sy + 4, 3, 0.1 * Math.PI, 0.9 * Math.PI); g.stroke(); g.scale(dir, 1); if (age > 16) castZzz(g, 20, -30, age * 2.4 + 20, 2);
  } else { // under his own marking
    g.scale(dir, 1); const sy = flat ? 0.2 : 0.4 + boing * 0.12, sx = flat ? 1.6 : 1.34 - boing * 0.1, k = Math.max(0, age - 3);
    for (const m of [-1, 1]) { g.save(); g.translate(m * 20, -4); g.rotate(m * 0.5); putSprite(g, clockShoe(rim), 0, 0, 0.9); g.restore(); }
    g.save(); g.scale(sx, sy); putSprite(g, profCoat(rim), 0, -13); g.restore();
    const hy = -10 - 34 * sy; g.save(); g.translate(0, hy); g.rotate(boing * 0.1); g.scale(1.12, flat ? 0.5 : 0.8 + boing * 0.1); putSprite(g, profHead(rim), 0, 0); disc(g, '#e6ae86', 13, 3, 4.4, 3.7);
    for (const x of [2.6, 11]) { castDizzy(g, x, -1.4, 4.8, age); g.strokeStyle = '#33263a'; g.lineWidth = 2; g.beginPath(); g.arc(x, -1.4, 4.9, 0, TAU); g.stroke(); } disc(g, '#6d1c2e', 9, 11, 2.6, 2.4); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(2, 8.6); g.quadraticCurveTo(8, 2.4, 16.6, 8.2); g.quadraticCurveTo(9, 11, 2, 8.6); g.fill(); g.scale(1, 1.2 - boing * 0.5); putSprite(g, profTuft(rim), -2, -13); g.restore();
    const f = Math.min(1, k / 26), py = f < 1 ? -34 - Math.sin(f * Math.PI) * 78 + f * 16 : -15; g.save(); g.translate(18 + f * 18, py); g.rotate(f < 1 ? -0.5 + f * (TAU + 0.5 + Math.PI / 2) : Math.PI / 2 + Math.sin(k * 0.9) * 0.22 * Math.exp(-(k - 26) * 0.12)); putSprite(g, profPen(rim), 0, 0); g.restore(); // the pen lands point first
    if (f < 0.9) castHat(g, -6 - f * 8, hy - 20 - Math.sin(f * Math.PI) * 30, 0.8, -f * 3, t, rim); else castHat(g, -14, hy - 14, 0.8, -0.3, t, rim);
  }
  if (age < 3 && !reducedMotion) { g.globalCompositeOperation = 'lighter'; disc(g, 'rgba(255,255,255,.55)', 0, -8, 40, 11); g.globalCompositeOperation = 'source-over'; }
  g.restore();
}

// ============================================================
// BOSSES — each is recognisable by silhouette, face and prop
// ============================================================
function drawBoss() {
  if (!boss || bossIntroTimer > 0) return;
  const beaten = gameState === 'bossDefeated' && !usedPassNoPass[currentLevel] ? 180 - levelIntroTimer : -1;
  if (!boss.alive && (beaten < 0 || beaten > 58)) return;
  const x = boss.x + boss.w / 2 - camera.x, y = boss.y + boss.h, t = boss.animTimer, rage = boss.phase === 2;
  const charge = beaten >= 0 ? 0 : Math.max(0, (boss.attackTimer / boss.attackCooldown - 0.72) / 0.28), flash = boss.hitFlash > 0;
  footShadow(ctx, x, y + 2, 54, 0.34);
  if (rage) { glow(ctx, x, y - 60, 120 + Math.sin(t * 0.15) * 10, '#ff3b3b', 0.42); }
  if (charge) glow(ctx, x, y - 70, 60 + charge * 60, '#fff0a8', 0.4 * charge);
  ctx.save(); ctx.translate(x, y); ctx.lineJoin = ctx.lineCap = 'round';
  ctx.scale(player.x > boss.x ? 1 : -1, 1);
  if (beaten >= 0) { // staggers, then keels over backwards
    const k = Math.max(0, beaten - 16) / 26, fall = Math.min(1, k * k);
    ctx.globalAlpha = Math.min(1, (58 - beaten) / 12);
    ctx.translate(beaten < 16 ? Math.sin(beaten * 1.4) * 5 : -fall * 26, -Math.sin(Math.min(1, k) * Math.PI) * 26);
    ctx.rotate(-fall * 1.45);
  }
  const hop = Math.abs(Math.sin(t * 0.12)) * 3; ctx.rotate(Math.sin(t * 0.12) * 0.025);
  if (flash) { const k = boss.hitFlash / 30; ctx.scale(1 + k * 0.16, 1 - k * 0.2); if (Math.floor(boss.hitFlash / 3) % 2) ctx.globalAlpha = 0.55; }
  const p = { t, hop, step: Math.sin(t * 0.12) * 7, charge, rage, hurt: flash || beaten >= 0, rim: city().rim };
  city().boss.paint(ctx, p);
  ctx.restore();
  if (beaten >= 0) for (let i = 0; i < 5; i++) { const a = beaten * 0.16 + (i / 5) * TAU; star(ctx, x - (player.x > boss.x ? 1 : -1) * Math.min(1, beaten / 40) * 60 + Math.cos(a) * 48, y - 128 + Math.min(1, beaten / 40) * 70 + Math.sin(a) * 13, 9, '#ffd24d'); }
}
function star(g, x, y, r, color) { g.fillStyle = color; g.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU - Math.PI / 2, d = i % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } g.fill(); }
function bossLegs(g, p, col, shoe, w = 11, gap = 13) { for (const m of [-1, 1]) { line(g, col, w, m * gap, -30, m * gap + p.step * m * 0.5, -8); box(g, shoe, m * gap + p.step * m * 0.5 - 8, -10, 25, 10, 5); } }
function bossFace(g, p, x, y, skin, shade, w, h) {
  disc(g, p.rim, x, y, w + 2.4, h + 2.4); disc(g, rad(g, x + w * 0.25, y - h * 0.35, w * 1.7, skin, skin, shade), x, y, w, h);
}
function bossEyes(g, p, x, y, gap, look = 2) { for (const m of [-1, 1]) { if (p.hurt) { line(g, '#2a1a22', 3, x + m * gap - 4, y - 3, x + m * gap + 4, y + 3); line(g, '#2a1a22', 3, x + m * gap + 4, y - 3, x + m * gap - 4, y + 3); } else { disc(g, '#fff', x + m * gap, y, 6, 6.4); disc(g, '#2a1a22', x + m * gap + look, y + 0.6, 3, 3.5); disc(g, '#fff', x + m * gap + look + 1, y - 1, 1.1); } } }
function brows(g, p, x, y, gap, col, w = 4) { const a = p.rage ? 5 : 2.4; for (const m of [-1, 1]) line(g, col, w, x + m * (gap + 6), y - a * 0.6, x + m * (gap - 6), y + a); }
function drawBossProjectile(p) {
  const x = p.x + p.w / 2 - camera.x, y = p.y + p.h / 2, look = city().boss;
  for (let i = 5; i > 0; i--) { ctx.globalAlpha = 0.3 - i * 0.045; disc(ctx, look.glow, x - p.vx * i * 2.6, y - p.vy * i * 2.6, 14 - i * 1.9); } ctx.globalAlpha = 1;
  glow(ctx, x, y, 38, look.glow, 0.6);
  ctx.save(); ctx.translate(x, y); ctx.lineJoin = 'round';
  look.projectile(ctx, p);
  ctx.restore();
}
