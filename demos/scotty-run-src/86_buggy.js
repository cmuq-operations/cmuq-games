// ============================================================
// SWEEPSTAKES BUGGY RACE — extra credit between Miami and Pittsburgh
// Carnegie Mellon has raced buggies since 1920: five pushers relay an engineless torpedo with
// a small driver inside around 0.84 miles by Schenley Park. Hills 1 and 2, a free-roll down
// Schenley Drive, the Chute (a hard right onto Frew Street), then Hills 3, 4 and 5.
//   hills      side-on, streamed scenery: press Jump in time with the pusher ("bump and run")
//   free-roll  seen from behind: steer, hop, take the boost gates, hold the bend in the Chute
// Nobody can fail: mistakes only cost time. Nothing here touches lives.
// ============================================================
const BUGGY_CLOCK = 2;                   // the race clock runs double, so a good run reads like a real one (just over two minutes)
const BUGGY_MEDALS = [['GOLD', 125], ['SILVER', 138], ['BRONZE', 1e9]]; // clock seconds to beat
const BUGGY_RECORD = 122.16;             // the fastest real run: SDC men's team, 2017 (cmubuggy.org)
const BUGGY_BASE = 735;                  // where Scotty's wheels sit on screen in the side-on stretches
const BUGGY_SEG = 200;                   // length of one road segment in the free-roll
const BUGGY_VREF = { front: 9.5, roll: 158, back: 9.8 }; // par speeds, used to space the rivals
const BUGGY_RIVALS = [
  { name: 'ALL-NIGHTER', nice: 'All-Nighter', kind: 'clock', lane: -64, x: -0.5, shell: ['#a78bf5', '#6d46d6', '#3b1f8f'], trim: '#ffe07a', number: '3' },
  { name: 'OFFICE HOURS', nice: 'Office Hours', kind: 'prof', lane: -122, x: 0.5, shell: ['#6fe0b8', '#1f9f7f', '#0c5a4c'], trim: '#fff2cf', number: '9' },
];
let buggy = null; // the race in progress

// --- Hill profiles -------------------------------------------------
// [x, slope] pairs; the slope eases from one to the next and is summed into a height table
function buggyProfile(pts) {
  const slope = x => {
    if (x <= pts[0][0]) return pts[0][1];
    for (let i = 1; i < pts.length; i++) if (x < pts[i][0]) { const [a, p] = pts[i - 1], [b, q] = pts[i], t = (x - a) / (b - a); return p + (q - p) * t * t * (3 - 2 * t); }
    return pts[pts.length - 1][1];
  };
  const step = 16, n = Math.ceil(pts[pts.length - 1][0] / step) + 2, ys = new Float32Array(n);
  for (let i = 1; i < n; i++) ys[i] = ys[i - 1] - slope((i - 0.5) * step) * step;
  const y = x => { const k = Math.max(0, Math.min(n - 1.001, x / step)), i = Math.floor(k); return ys[i] + (ys[i + 1] - ys[i]) * (k - i); };
  return { y, slope };
}
// hills: [first x, name, frames between shoves, pusher]
const BUGGY_LEGS = {
  front: {
    start: 760, end: 9500, w: 11300,
    hills: [[760, 'HILL 1', 48, 0], [5000, 'HILL 2', 44, 1]],
    ...buggyProfile([[0, 0], [900, 0], [1500, 0.13], [4300, 0.14], [5100, 0.03], [7200, 0.01], [7900, -0.05], [9500, -0.12], [11400, -0.13]]),
  },
  back: {
    start: 420, end: 12900, w: 14700,
    hills: [[1000, 'HILL 3', 44, 2], [4300, 'HILL 4', 42, 3], [8300, 'HILL 5', 38, 4]],
    ...buggyProfile([[0, 0.02], [900, 0.03], [1500, 0.13], [3900, 0.13], [4600, 0.05], [5600, 0.1], [7800, 0.08], [8600, 0.03], [12300, 0.03], [12900, 0], [14800, 0]]),
  },
};

// --- The free-roll ---------------------------------------------------
// Seen from behind. curve: right is positive; y: height of the road; things: what is on it
function buggyTrack() {
  const curve = [], y = [], ease = t => t * t * (3 - 2 * t);
  let h = 0;
  const add = (n, c, drop, bump = 0) => { // a stretch easing into and out of its bend
    for (let i = 0; i < n; i++) {
      const k = Math.min(1, i / (n * 0.3), (n - i) / (n * 0.3));
      curve.push(c * ease(k)); h -= drop; y.push(h + Math.sin(i / n * TAU) * bump);
    }
  };
  add(120, 0, 9); add(110, 2.2, 14); add(100, -2.4, 14, 160); add(70, 0, 12, 240);
  add(130, 2.8, 14, 120); add(100, -2.6, 12, 260); add(80, 0, 12, 220); add(120, 2.6, 13, 200); add(100, -1.8, 12, 180); add(110, 0, 9);
  const chute = curve.length; // the Chute: Schenley Drive to Frew Street
  add(150, 9.4, 3);
  const out = curve.length;
  add(140, 0, -3); add(260, 0, -4);
  // [segment, what, across the road -1..1]
  const plan = [
    [64, 'gate', 0], [112, 'hole', 0], [146, 'gate', 0.6], [178, 'bale', -0.35], [206, 'gate', -0.6],
    [232, 'squirrel', 0.6], [262, 'bale', 0.45], [262, 'bale', 0.78], [286, 'gate', 0.2], [314, 'hole', -0.35], [314, 'hoop', -0.35],
    [346, 'mobot', 0], [372, 'bale', -0.6], [372, 'hole', 0.1], [396, 'gate', 0.62], [430, 'squirrel', -0.6],
    [456, 'bale', 0], [456, 'hoop', 0], [456, 'bale', 0.4], [456, 'bale', -0.4], [490, 'gate', -0.62], [520, 'mobot', 0.2],
    [548, 'hole', -0.55], [548, 'hole', 0.35], [574, 'gate', -0.1], [604, 'bale', 0.4], [604, 'hoop', 0.4], [632, 'squirrel', -0.5], [650, 'bale', -0.25],
    [676, 'gate', 0.55], [704, 'hole', 0], [728, 'mobot', -0.2], [752, 'bale', 0.5], [752, 'bale', -0.5], [752, 'gate', 0], [786, 'hole', -0.3], [786, 'hoop', -0.3], [818, 'gate', -0.6], [846, 'squirrel', 0.6], [868, 'bale', -0.2], [868, 'bale', 0.62], [892, 'gate', 0.35], [922, 'mobot', 0], [948, 'gate', -0.5],
    [out + 34, 'gate', 0],
  ];
  const things = plan.map(([s, kind, x], i) => ({ id: i, z: s * BUGGY_SEG, kind, x, x0: x, done: false, gone: 0 }));
  return { curve, y, things, chute, out, end: out + 104, n: curve.length };
}
const BUGGY_SIZE = { hole: 0.2, bale: 0.2, squirrel: 0.15, mobot: 0.2, gate: 0.34, hoop: 0.24 }; // half-width on the road
function buggyRoadY(T, z) { const k = Math.max(0, Math.min(T.n - 1.001, z / BUGGY_SEG)), i = Math.floor(k); return T.y[i] + (T.y[i + 1] - T.y[i]) * (k - i); }
function buggyCurve(T, z) { return T.curve[Math.max(0, Math.min(T.n - 1, Math.floor(z / BUGGY_SEG)))]; }
function buggyLine(T, z) { // the racing line through the Chute: in wide, clip the inside, let it run out
  const u = Math.max(0, Math.min(1, (z / BUGGY_SEG - T.chute) / (T.out - T.chute)));
  return -0.35 + Math.sin(Math.min(1, u * 1.5) * Math.PI / 2) * 0.8 - Math.max(0, u - 0.66) * 1.2;
}

// ============================================================
// RUNNING THE RACE
// ============================================================
function startBuggyRace() {
  dropScene(); // Miami's scenery is finished with
  buggy = {
    phase: 'opening', t: 0, clock: 0, view: 'front', leg: BUGGY_LEGS.front, streams: null, scale: 0,
    x: BUGGY_LEGS.front.start, v: 0, camY: 0, power: 0.2, surge: 0, hill: 0,
    beat: { at: 0, last: -99, period: 48, n: 0 }, combo: 0, bestCombo: 0, perfects: 0, launch: 0,
    pusher: { who: 0, gap: 0, join: 1 }, left: [], phaseRun: 0,
    T: buggyTrack(), roll: null, rivals: BUGGY_RIVALS.map((r, i) => ({ ...r, g: 0, i, rx: r.x, stride: i * 2, said: 0, ahead: false })),
    bits: [], pops: [], wipe: null, skipAsk: 0, crashes: 0, gates: 0, tip: null, tipUntil: 0, shake: 0, cheer: 0,
    chute: null, result: null, place: 1, pan: reducedMotion ? 0 : 1700, warm: buggyWarmList(),
  };
  buggy.camY = buggy.leg.y(buggy.x) - BUGGY_BASE;
  gameState = 'buggy';
  saveBuggyRun();
  menuLock = 70; // a player still hammering jump should see the opening and what to do
  menuVersion++;
}
AFTER_LEVEL.miami = startBuggyRace;

function saveBuggyRun() { store.set('run', { level: currentLevel + 1, score, lives, mode: gameMode, easiest: journeyMode(), pnp: usedPassNoPass.slice(), retried }); } // a reload now goes on to Pittsburgh, not back to Miami
function buggyPhase(p) { buggy.phase = p; buggy.t = 0; menuVersion++; }
function buggyLeave() {
  buggyFree();
  buggy = null;
  menuVersion++;
  continueJourney();
}
function buggyFree() { // hand back every canvas this stage made
  if (buggy && buggy.streams) freeLayers(Object.values(buggy.streams).flat());
  if (buggy) buggy.streams = null;
  if (buggy && buggy.photo) freeCanvas(buggy.photo);
  for (const [k, s] of spriteCache) if (k.startsWith('buggy')) { freeCanvas(s.c); spriteCache.delete(k); }
}
function buggyWindow() { return gameMode ? [8, 16] : [5, 11]; } // frames of grace: perfect, good
function buggyJump() { return pressed.Space || pressed.ArrowUp || pressed.KeyW; }
function buggyTip(text, frames = 200) { buggy.tip = text; buggy.tipUntil = frameCount + frames; }
function buggyPop(text, x, y, color = '#fff', size = 46) {
  const B = buggy;
  if (B.view === 'roll' && x === W / 2) y = B.pops.some(p => p.size > 85 && p.life > 24 && p.y0 < 260) ? 318 : 236; // in the sky, clear of the road ahead
  B.pops = B.pops.filter(p => Math.abs(p.x - x) > 80 || Math.abs(p.y0 - y) > 70); B.pops.push({ text, x, y, y0: y, color, size, life: 62 }); if (B.pops.length > 5) B.pops.shift();
}

function updateBuggy() {
  const B = buggy, jump = buggyJump(), skip = pressed.KeyS;
  B.t++;
  updateBuggyBits();
  if (B.shake > 0) B.shake--;
  if (B.wipe && ++B.wipe.t === 20) B.wipe.go();
  if (B.wipe && B.wipe.t > 46) B.wipe = null;
  if (B.phase === 'opening') {
    B.phaseRun += 0.05;
    if (B.pan) { const k = Math.min(1, B.t / 100); B.pan = 1700 * (1 - k * k * (3 - 2 * k)); } // the camera comes down the hill to the start
    B.camY = B.leg.y(B.x + 120 + B.pan * 0.9) - BUGGY_BASE;
    if (skip) { buggyLeave(); return; }
    if (jump || B.t > 780) { buggyPhase('count'); playSound('checkpoint'); }
    return;
  }
  if (B.phase === 'results') {
    if (((jump || pressed.Enter) && B.t > 40) || B.t > 1100) buggyLeave();
    return;
  }
  if (B.phase === 'photo') { updateBuggyPhoto(); return; }
  // Skipping mid-race takes two presses, so that a stray key cannot end it
  if (B.skipAsk > 0) B.skipAsk--;
  if (skip) { if (B.skipAsk > 0) { buggyLeave(); return; } B.skipAsk = 170; }

  if (B.phase === 'count') {
    // 3, 2, 1 fall on the pushers' rhythm, so GO is already the first shove
    if (B.t % 48 === 1 && B.t < 140) buggySound('beep');
    if (B.t === 1) { B.beat.at = 145; B.beat.period = 48; }
    B.phaseRun += 0.03;
    B.pan = B.pan > 1 ? B.pan * 0.9 : 0; B.camY += (B.leg.y(B.x + 120 + B.pan * 0.9) - BUGGY_BASE - B.camY) * 0.3;
    if (B.t >= 145 - buggyWindow()[1] && jump && !B.jumped) { B.jumped = true; judgeBuggyShove(145 - B.t); }
    if (B.t >= 145) { buggyPhase('front'); buggySound('go'); B.beat.at = B.jumped ? 48 : 0; B.beat.last = 0; buggyPop('GO!', W / 2, 330, GOLD, 150); buggyTip('push', 420); }
    return;
  }
  B.clock++;
  if (B.phase === 'roll') updateBuggyRoll(jump); else updateBuggyHills(jump);
  if (B.phase !== 'photo') updateBuggyRivals();
}

// --- The hills: shove in time -------------------------------------------
function judgeBuggyShove(early) { // frames before (+) or after (-) the beat
  const B = buggy, [perfect, good] = buggyWindow(), d = Math.abs(early), px = B.x - buggyCamX() - 118, py = 500;
  if (d <= perfect) {
    B.power += (1 - B.power) * 0.6; B.combo++; B.perfects++; B.surge = 1; B.cheer = 40;
    buggyPop(B.combo > 2 ? 'PERFECT x' + B.combo : 'PERFECT!', px, py, GOLD, 52); buggySound('shove', 1); if (B.combo > 2) buggySound('bell');
    for (let i = 0; i < 9; i++) buggyBit('spark', px + 10, py + 160, -2 - Math.random() * 5, (Math.random() - 0.6) * 6, '#ffe07a', 26);
  } else if (d <= good) {
    B.power += (0.72 - B.power) * 0.6; B.combo++; B.surge = 0.7;
    buggyPop('GOOD', px, py, '#bff5c9', 44); buggySound('shove', 0.7);
  } else {
    B.power += (0.12 - B.power) * 0.5; B.combo = 0; B.surge = 0.2;
    buggyPop(early > 0 ? 'TOO SOON' : 'TOO LATE', px, py, '#ffd0d0', 38); buggySound('shove', 0.3);
  }
  B.bestCombo = Math.max(B.bestCombo, B.combo);
  B.hits = (B.hits || 0) + 1;
}
function updateBuggyHills(jump) {
  const B = buggy, L = B.leg, b = B.beat, good = buggyWindow()[1];
  // which hill, and is there a fresh pusher to take over?
  let h = 0; L.hills.forEach((q, i) => { if (B.x >= q[0]) h = i; });
  if (h !== B.hill || (B.view === 'back' && !B.pickedUp && B.x >= L.hills[0][0])) {
    B.hill = h; B.pickedUp = true;
    if (B.pusher.who !== null) B.left.push({ who: B.pusher.who, x: B.x - 150, v: B.v });
    B.pusher = { who: L.hills[h][3], gap: 0, join: 0 };
    b.period = L.hills[h][2];
    buggyPop(L.hills[h][1], W / 2, 300, '#fff', 96); buggySound('bell'); B.cheer = 60;
    if (B.view === 'back' && h === 0) { b.at = B.t + 40; b.last = B.t; buggyTip('push', 260); }
    if (h === 2) buggyTip('sprint', 240);
  }
  const pushing = B.pusher.who !== null && !(B.view === 'back' && !B.pickedUp);
  if (pushing) {
    B.pusher.join = Math.min(1, B.pusher.join + 0.035);
    const early = b.at - B.t;
    if (jump && early <= 22 && !B.launched) { judgeBuggyShove(early); nextBuggyBeat(early > good ? 1 : 0); }
    else if (B.t > b.at + good && !B.launched) { B.power += (0.3 - B.power) * 0.5; B.combo = 0; nextBuggyBeat(0); }
    if (B.t === Math.round(b.contact === undefined ? 0 : b.contact)) buggySound('shove', 0.25);
    const u = Math.max(0, Math.min(1, (B.t - b.last) / b.period));
    B.pusher.gap = B.launched ? B.pusher.gap + 3 : Math.sin(u * Math.PI) * (12 + B.power * 30);
  }
  // speed: how well the pushers are doing, plus the kick of each shove
  B.surge *= 0.94;
  const streak = Math.min(B.combo, 8) * 0.09, slope = L.slope(B.x);
  const want = pushing ? 7.2 + B.power * 2.6 + streak - slope * 5 + (B.hill === 2 ? 0.8 : 0) : Math.max(8, B.v - 0.02);
  B.v += (want - B.v) * 0.035;
  B.x += B.v + B.surge * 1.5;
  B.phaseRun += B.v * 0.026;
  for (const q of B.left) { q.v *= 0.955; q.x += q.v; }
  B.left = B.left.filter(q => q.x > buggyCamX() - 200);
  B.camY += (L.y(B.x + 120) - BUGGY_BASE - B.camY) * 0.12;
  if (B.t % 7 === 0 && !reducedMotion) buggyBit('dust', B.x - buggyCamX() - 70, BUGGY_BASE + 8, -B.v * 0.5, -0.8, '#e9e2d2', 24);

  if (B.view === 'front' && !B.launched && B.x > L.end - 330 && B.t > b.last + 8) { // the last shove, then she rolls
    B.launched = true; B.launch = B.power; buggyPop('LET HER ROLL!', W / 2, 300, GOLD, 92); buggySound('cheer'); B.v += 1.5;
  }
  if (B.launched && B.view === 'front') { B.v = Math.min(18, B.v + 0.13); if (B.x > L.end && !B.wipe) B.wipe = { t: 0, go: startBuggyRoll }; }
  if (B.view === 'back' && B.x + 119 >= L.end) finishBuggyRace();
}
function nextBuggyBeat(skipOne) { // the shove itself always lands on the beat
  const b = buggy.beat;
  b.last = b.at; b.contact = b.at; b.at += b.period; b.n++;
  if (skipOne) b.last = buggy.t;
}

// --- The free-roll: steer and hop ---------------------------------------
function startBuggyRoll() {
  const B = buggy;
  buggyFreeView();
  B.view = 'roll'; B.launched = false; B.left = [];
  B.roll = { z: 0, v: 130 + B.launch * 40, x: 0, vx: 0, h: 0, vh: 0, boost: 20 + B.launch * 40, safe: 30, draft: 0, heading: 0, lean: 0, dip: 0, spin: 0, squash: 0, hops: 0, off: false };
  B.chute = { on: 0, total: 0, bales: 0, warned: false, done: false };
  buggyPhase('roll'); buggyTip('steer', 230);
}
function buggyCrash(kind, slow, text) {
  const B = buggy, R = B.roll;
  R.v *= slow; R.boost = 0; R.safe = 80; R.spin = kind === 'hole' ? 0 : 34; B.crashes++; B.shake = reducedMotion ? 0 : 14;
  buggyPop(text, W / 2, 430, '#ffe3b0', 58); playSound('hit');
}
function updateBuggyRoll(jump) {
  const B = buggy, R = B.roll, T = B.T, seg = R.z / BUGGY_SEG, curve = buggyCurve(T, R.z), inChute = seg > T.chute && seg < T.out;
  const left = keys.ArrowLeft, right = keys.ArrowRight, steer = (right ? 1 : 0) - (left ? 1 : 0);
  // speed: rolling downhill, plus boosts and slipstream
  const edge = Math.abs(R.x) > 0.96;
  R.off = edge && R.h <= 0;
  if (R.boost > 0) R.boost--;
  let want = 149 + Math.min(1, R.boost / 45) * 56 + R.draft * 16;
  if (seg > T.out + 50) want -= 26; // the road tips up again towards the Hill 3 pusher
  if (inChute) want -= 14;
  if (R.off) want = 92;
  R.v += Math.max(-3, Math.min(1.05, want - R.v));
  R.z += R.v;
  if (R.safe > 0) R.safe--;
  if (R.spin > 0) R.spin--;
  // steering; the bend throws the buggy outwards. Left alone, Scotty eases back to the middle
  const grip = R.h > 0 ? 0.35 : 1, want2 = steer * 0.033 * grip + (steer ? 0 : -R.x * 0.012);
  R.vx += (want2 - R.vx) * 0.17;
  R.x += R.vx - curve * (R.v / 160) * (gameMode ? 0.00125 : 0.0019);
  R.lean += (steer * 0.7 + curve * 0.05 - R.lean) * 0.14;
  R.heading += curve * R.v / BUGGY_SEG;
  // hop
  if (jump && R.h <= 0) { R.vh = 46; R.h = 1; R.hops++; R.squash = -0.5; playSound('jump'); }
  if (R.h > 0 || R.vh > 0) {
    R.vh -= gameMode === 2 && keys.ArrowUp && R.vh < 0 ? 1.1 : 2.6; // Invincible mode floats down while Up is held
    R.h += R.vh;
    if (R.h <= 0) { R.h = 0; R.vh = 0; R.squash = 0.8; playSound('land'); for (let i = 0; i < 6; i++) buggyBit('dust', W / 2 + R.x * 0 + (i - 2.5) * 40, 806, (i - 2.5) * 1.6, -1 - Math.random() * 2, '#efe8d8', 24); }
  }
  R.squash *= 0.86;
  R.dip += ((buggyRoadY(T, R.z + 900) - buggyRoadY(T, R.z)) / 900 - R.dip) * 0.1;
  // the Chute: straw bales line the outside of the bend
  if (seg > T.chute - 62 && !B.chute.warned) { B.chute.warned = true; buggyPop('THE CHUTE!', W / 2, 270, '#fff', 104); buggyTip('chute', 300); buggySound('whistle'); }
  const limit = seg > T.chute - 20 && seg < T.out + 10 ? 0.98 : 1.16; // two wheels on the grass, never into the crowd
  if (R.x < -limit) {
    if (limit < 1) {
      R.x = -limit; R.vx = 0.034;
      if (R.safe <= 0 && gameMode !== 2) { B.chute.bales++; buggyCrash('bale', 0.5, 'INTO THE STRAW!'); }
      buggyBurst('straw', W / 2 - 110, 740, 22);
    } else { R.x = -limit; R.vx = Math.max(R.vx, 0); }
  }
  if (R.x > limit) { R.x = limit; R.vx = Math.min(R.vx, 0); }
  if (inChute) {
    B.chute.total++;
    const near = Math.abs(R.x - buggyLine(T, R.z)) < (gameMode ? 0.36 : 0.27);
    B.chute.near = near; if (near) { B.chute.on++; if (B.clock % 9 === 0) R.boost = Math.max(R.boost, 7); }
  } else if (seg >= T.out && !B.chute.done) {
    B.chute.done = true;
    const k = B.chute.on / Math.max(1, B.chute.total);
    if (k > 0.62 && !B.chute.bales) { R.boost = 90; buggyPop('PERFECT CHUTE!', W / 2, 300, GOLD, 92); buggySound('cheer'); B.perfectChute = true; }
    else buggyPop(B.chute.bales ? 'STILL ROLLING!' : 'NICE LINE!', W / 2, 300, '#fff', 76);
  }
  updateBuggyThings();
  if (seg > T.end && !B.wipe) B.wipe = { t: 0, go: startBuggyBack };
}
function updateBuggyThings() {
  const B = buggy, R = B.roll, t = B.clock;
  for (const o of B.T.things) {
    if (o.gone > 0) { o.gone++; continue; }
    const dz = o.z - R.z;
    if (dz > 26000) break;
    if (o.kind === 'mobot') o.x = o.x0 + Math.sin(t * 0.03 + o.id) * 0.42;
    if (o.kind === 'squirrel' && dz < 9500 && dz > -2000) { o.run = Math.min(1, (o.run || 0) + 0.0085); o.x = o.x0 * (1 - 2 * Math.min(1, Math.max(0, o.run * 1.5 - 0.18))); } // dashes across, all nerves
    if (o.done || dz > R.v * 0.9 || dz < -R.v) continue;
    const near = Math.abs(o.x - R.x), size = BUGGY_SIZE[o.kind] + (o.kind === 'gate' ? 0.02 : 0.11);
    if (o.kind === 'gate') {
      o.done = true;
      if (near < size) { R.boost = 74; B.gates++; o.lit = 1; buggyPop(B.gates > 1 ? 'BOOST x' + B.gates : 'BOOST!', W / 2, 420, GOLD, 60); playSound('coin'); buggySound('whoosh'); B.cheer = 40; }
    } else if (o.kind === 'hoop') {
      o.done = true;
      if (near < size && R.h > 190) { R.boost = 110; o.lit = 1; B.hoops = (B.hoops || 0) + 1; buggyPop('GOLDEN HOOP!', W / 2, 380, GOLD, 76); buggySound('cheer'); B.cheer = 60; buggyBurst('spark', W / 2, 560, 20); }
    } else {
      o.done = true;
      if (near > size) { if (near < size + 0.12 && o.kind !== 'hole') buggyPop('CLOSE!', W / 2 + (o.x > R.x ? 210 : -210), 600, '#d9f4ff', 40); continue; }
      if (R.h > (o.kind === 'mobot' ? 200 : 110)) { if (o.kind !== 'hole') buggyPop('HOP!', W / 2 + (o.x > R.x ? -220 : 220), 620, '#d9f4ff', 42); continue; }
      if (o.kind !== 'hole') o.gone = 1;
      if (o.kind === 'bale') buggyBurst('straw', W / 2, 740, 26);
      if (gameMode === 2) { buggyPop('BOING!', W / 2, 470, '#b9c8ff', 50); playSound('bounce'); continue; } // the shield shrugs it off
      if (R.safe > 0) continue;
      if (o.kind === 'hole') buggyCrash('hole', 0.62, 'POTHOLE!');
      else buggyCrash(o.kind, 0.42, { bale: 'STRAW!', mobot: 'ROGUE MOBOT!', squirrel: 'SQUIRREL!' }[o.kind]);
    }
  }
}
function startBuggyBack() {
  const B = buggy;
  buggyFreeView();
  B.view = 'back'; B.leg = BUGGY_LEGS.back; B.x = B.leg.start; B.v = 11 + Math.max(0, B.roll.v - 120) * 0.03; B.camY = B.leg.y(B.x) - BUGGY_BASE;
  B.hill = 0; B.pickedUp = false; B.power = 0.4; B.surge = 0; B.combo = 0; B.pusher = { who: null, gap: 0, join: 0 }; B.left = [];
  buggyPhase('back');
}

// --- Rivals ----------------------------------------------------------------
// Each is so many seconds ahead of Scotty (g). They have good and bad patches, stay close enough
// to see, and never let anyone get lonely; how fast Scotty goes is entirely up to the player.
function updateBuggyRivals() {
  const B = buggy, roll = B.phase === 'roll', ref = BUGGY_VREF[B.phase];
  const rate = roll ? B.roll.v / ref : (B.v + B.surge * 1.5) / ref;
  const u = B.phase === 'front' ? (B.x - B.leg.start) / (B.leg.end - B.leg.start) * 0.22 : roll ? 0.22 + B.roll.z / (B.T.end * BUGGY_SEG) * 0.42 : 0.64 + (B.x - B.leg.start) / (B.leg.end - B.leg.start) * 0.36;
  const plan = [[[0, 0], [0.04, 0.36], [0.12, 0.3], [0.22, 1.1], [0.42, 0.3], [0.6, -0.5], [0.7, -0.1], [0.78, 0.55], [0.9, 0.5], [1, -0.05]], [[0, 0], [0.04, -0.34], [0.12, -0.3], [0.22, 0.6], [0.34, -0.1], [0.6, -0.9], [0.75, -0.5], [1, -0.32]]];
  const split = buggySplit(buggyProgress()), now = buggyTime(B.clock);
  let ahead = 0;
  for (const r of B.rivals) {
    const p = plan[r.i]; let want = p[p.length - 1][1];
    for (let k = 1; k < p.length; k++) if (u < p[k][0]) { want = p[k - 1][1] + (p[k][1] - p[k - 1][1]) * (u - p[k - 1][0]) / (p[k][0] - p[k - 1][0]); break; }
    const pull = (want - r.g) * (B.phase === 'front' ? 0.5 : roll ? 0.14 : 0.25), loose = B.phase === 'front' ? 0.45 : roll ? 0.08 : 0.12;
    let pace = (B.phase === 'front' ? rate : 1) + Math.max(-loose, Math.min(loose, pull));
    if (r.g > 2.2) pace = Math.min(pace, rate); // waits for no one, but not by much
    if (now - r.g * BUGGY_CLOCK - split > 7) pace = Math.max(1.02, pace); // but nobody waits for ever: they never finish much slower than a silver run
    if (r.g < -1.6) pace = Math.max(pace, rate);
    r.g += (pace - rate) / 60;
    r.stride += 0.3 * pace;
    if (roll) {
      const dz = r.g * 60 * ref, R = B.roll;
      const goal = r.x + Math.sin(B.clock * 0.011 + r.i * 2.2) * 0.22;
      r.rx += (goal - r.rx) * 0.02;
      if (Math.abs(dz) < 620 && R.h < 150 && Math.abs(r.rx - R.x) < 0.36) { // a gentle nudge apart
        const m = Math.sign(r.rx - R.x) || 1; r.rx += m * 0.05; R.vx -= m * 0.02;
        if (R.safe <= 0) { R.v *= 0.93; R.safe = 34; buggyPop('EXCUSE ME!', W / 2, 520, '#fff', 44); playSound('clang'); }
      }
      if (dz > 700 && dz < 5200 && Math.abs(r.rx - R.x) < 0.26) R.drafting = 8;
    }
    const isAhead = r.g > 0;
    if (isAhead) ahead++;
    if (r.ahead && !isAhead && r.g < -0.02 && B.clock - r.said > 150) { r.said = B.clock; buggyPop('PASSED ' + r.name + '!', W / 2, 210, '#d9f4ff', 50); buggySound('bell'); B.cheer = 40; }
    if (Math.abs(r.g) > 0.02) r.ahead = isAhead;
  }
  if (roll) { const R = B.roll; if (R.drafting > 0) R.drafting--; const on = R.drafting > 0; R.draft += ((on ? 1 : 0) - R.draft) * 0.05; if (on && !B.toldDraft) { B.toldDraft = true; buggyPop('SLIPSTREAM!', W / 2, 340, '#d9f4ff', 52); } }
  B.place = 1 + ahead;
}

// --- The line ------------------------------------------------------------------
function buggyTime(frames) { return frames * BUGGY_CLOCK / 60; }
function buggyClockText(s) { const m = Math.floor(s / 60), r = s - m * 60; return m + ':' + (r < 10 ? '0' : '') + r.toFixed(2); }
function buggyPoints(time) { return Math.round(Math.max(500, Math.min(2000, 2000 - (time - 122) * 45)) / 10) * 10; }
function finishBuggyRace() {
  const B = buggy, time = Math.round(buggyTime(B.clock) * 100) / 100, before = store.get('buggyBest');
  const medal = BUGGY_MEDALS.findIndex(m => time <= m[1]), points = buggyPoints(time), best = typeof before === 'number' && before > 0 ? before : null;
  score += points;
  saveBuggyRun();
  if (best === null || time < best) store.set('buggyBest', time);
  B.result = { time, medal, points, best: best === null ? time : Math.min(best, time), record: best === null || time < best, place: B.place, margin: Math.min(...B.rivals.map(r => Math.abs(r.g))) * BUGGY_CLOCK };
  B.finish = { x: B.x, slow: 1 };
  buggyPhase('photo');
  B.shake = 0; B.pops = []; B.tip = null; B.skipAsk = 0;
  buggySound('shutter'); buggySound('cheer'); playSound('bossDefeat');
}
function updateBuggyPhoto() { // slow motion over the line, the photograph, then the results
  const B = buggy;
  const k = Math.max(0.18, Math.min(1, (B.t - 40) / 60));
  if (B.t > 200) { B.v *= 0.96; }
  const v = B.v * (B.t < 175 ? k * 0.35 : 0.6);
  B.x = Math.min(B.x + v, B.leg.w - 1150); B.phaseRun += v * 0.026;
  for (const r of B.rivals) { r.stride += 0.3 * v / 11; r.g += (r.g > 0 ? 1 : -1) * 0; }
  B.camY += (B.leg.y(B.x + 120) - BUGGY_BASE - B.camY) * 0.12;
  B.pusher.gap = 0;
  if (B.t % 3 === 0 && !reducedMotion) buggyBit('confetti', Math.random() * W, -10, (Math.random() - 0.5) * 3, 2 + Math.random() * 3, ['#c41230', '#ffd24d', '#ffffff', '#3fae6a', '#ff9fc0'][Math.floor(Math.random() * 5)], 210);
  if (B.t > 230 || (buggyJump() && B.t > 80)) buggyPhase('results');
}
function buggyCamX() { return Math.max(0, Math.min(buggy.leg.w - W, buggy.x - 500 + buggy.pan)); }

// --- Bits: straw, petals, sparks, dust, confetti ----------------------------------
function buggyBit(kind, x, y, vx, vy, color, life) { if (buggy.bits.length < 150) buggy.bits.push({ kind, x, y, vx, vy, color, life, max: life, a: Math.random() * 6 }); }
function buggyBurst(kind, x, y, n) { if (reducedMotion) n = Math.ceil(n / 3); for (let i = 0; i < n; i++) { const a = Math.random() * TAU, s = 3 + Math.random() * 9; buggyBit(kind, x, y, Math.cos(a) * s, Math.sin(a) * s - 5, kind === 'spark' ? '#ffe07a' : ['#f6d36b', '#e2b144', '#fff0b0'][i % 3], 40 + Math.random() * 25); } }
function updateBuggyBits() {
  const B = buggy;
  for (const p of B.bits) { p.x += p.vx; p.y += p.vy; p.life--; if (p.kind === 'straw' || p.kind === 'spark') p.vy += 0.42; if (p.kind === 'confetti') p.vx += Math.sin(p.life * 0.1 + p.a) * 0.1; }
  B.bits = B.bits.filter(p => p.life > 0);
  for (const p of B.pops) p.life--;
  B.pops = B.pops.filter(p => p.life > 0);
  if (B.cheer > 0) B.cheer--;
}

// --- Sounds of the day, made on the spot like the rest of the game's ----------------
function buggySound(kind, k = 1) {
  if (!audioCtx || muted) return;
  const bus = soundOut(); if (!bus) return;
  const t = audioCtx.currentTime, out = audioCtx.createGain(); out.connect(bus);
  out.gain.value = { beep: 2.9, go: 2.1, shove: 2.8, bell: 5.6, cheer: 4.2, whoosh: 3.2, whistle: 3.5, shutter: 4.1 }[kind] || 1; // level with the other effects
  const tone = (type, f0, f1, at, len, vol) => { const o = audioCtx.createOscillator(), g = audioCtx.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t + at); o.frequency.exponentialRampToValueAtTime(f1, t + at + len); g.gain.setValueAtTime(vol, t + at); g.gain.exponentialRampToValueAtTime(0.0008, t + at + len); o.connect(g); g.connect(out); o.start(t + at); o.stop(t + at + len + 0.02); };
  const hiss = (f, q, len, vol, rise = 0.01) => {
    const n = Math.floor(audioCtx.sampleRate * len), buf = audioCtx.createBuffer(1, n, audioCtx.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const s = audioCtx.createBufferSource(), b = audioCtx.createBiquadFilter(), g = audioCtx.createGain(); s.buffer = buf; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q;
    g.gain.setValueAtTime(0.0008, t); g.gain.linearRampToValueAtTime(vol, t + rise); g.gain.exponentialRampToValueAtTime(0.0008, t + len); s.connect(b); b.connect(g); g.connect(out); s.start(t); };
  if (kind === 'beep') tone('triangle', 520, 520, 0, 0.2, 0.16);
  else if (kind === 'go') { tone('triangle', 1040, 1040, 0, 0.45, 0.18); hiss(900, 0.7, 0.9, 0.1, 0.2); }
  else if (kind === 'shove') { tone('sine', 130, 60, 0, 0.14, 0.18 * k); tone('triangle', 720, 420, 0, 0.12, 0.1 * k); hiss(1100, 0.8, 0.12, 0.17 * k); }
  else if (kind === 'bell') for (const d of [0, 0.13, 0.26]) { tone('square', 812, 800, d, 0.16, 0.022); tone('square', 545, 540, d, 0.2, 0.026); } // cowbell
  else if (kind === 'cheer') { hiss(1150, 0.8, 1.5, 0.12, 0.3); hiss(700, 0.9, 1.3, 0.09, 0.22); }
  else if (kind === 'whoosh') hiss(1500, 0.7, 0.45, 0.12, 0.12);
  else if (kind === 'whistle') { tone('square', 2300, 2500, 0, 0.16, 0.03); tone('square', 2300, 2600, 0.2, 0.34, 0.03); }
  else if (kind === 'shutter') { hiss(3200, 1.5, 0.05, 0.2); tone('square', 1800, 900, 0.07, 0.05, 0.05); }
}

// ============================================================
// THE CAST — buggies, pushers and spectators
// ============================================================
const BUGGY_TIRE = '#2b2438';
function buggyHelmet(g, main, stripe, ears) { // over a head whose neck is at the origin
  g.beginPath(); g.moveTo(-15, -3); g.bezierCurveTo(-19, -26, -6, -40, 10, -38); g.bezierCurveTo(22, -37, 28, -29, 28, -21); g.quadraticCurveTo(14, -25, 4, -20); g.quadraticCurveTo(-4, -14, -5, -1); g.quadraticCurveTo(-10, 0, -15, -3); g.closePath();
  g.fillStyle = lin(g, -14, -34, 22, -10, main[2], main[1], main[0]); g.fill();
  g.save(); g.clip(); g.strokeStyle = stripe; g.lineWidth = 6; g.beginPath(); g.moveTo(-18, -22); g.quadraticCurveTo(0, -46, 30, -27); g.stroke(); g.restore();
  g.strokeStyle = 'rgba(40,10,30,.35)'; g.lineWidth = 1.4; g.stroke();
  if (ears) for (const [x, tl, far] of [[13, 0.16, 1], [-3, -0.14, 0]]) { disc(g, 'rgba(40,0,16,.55)', x, -32 + far, 7.5, 3.4, -0.1); g.save(); g.translate(0, -9); scottyEar(g, x, tl - ears, far ? FUR.far : FUR.base, !far); g.restore(); }
  g.globalAlpha = 0.6; g.strokeStyle = '#fff'; g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(17, -34); g.quadraticCurveTo(23, -31, 25, -26); g.stroke(); g.globalAlpha = 1;
}
function buggyGoggles(g, x, y, r, strap, lens = '#ffb347') {
  g.strokeStyle = strap; g.lineWidth = 5.5; g.beginPath(); g.moveTo(-15, -14); g.quadraticCurveTo(x - 14, y - 4, x - r + 2, y); g.stroke();
  disc(g, '#3a2230', x, y, r + 2.6, r + 2); disc(g, '#e9c46a', x, y, r + 1.2, r + 0.6);
  disc(g, '#fffdf6', x, y, r - 0.6, r - 1); disc(g, '#6b3d18', x + 1.8, y + 0.3, r * 0.55, r * 0.6); disc(g, '#0b0b10', x + 2.2, y + 0.3, r * 0.36, r * 0.42); // the eye behind the glass
  g.globalAlpha = 0.38; disc(g, lens, x, y, r - 0.4, r - 0.8); g.globalAlpha = 0.9; g.strokeStyle = '#fff'; g.lineWidth = 1.8; g.beginPath(); g.arc(x, y, r - 2.6, Math.PI * 1.08, Math.PI * 1.5); g.stroke(); g.globalAlpha = 1;
}
function buggyDriver(g, kind, p) { // head and shoulders, neck at the origin, facing right
  const t = p.t || 0;
  if (kind === 'scotty') {
    // scarf tails stream out behind
    for (const k of [1, 0]) {
      g.beginPath(); const w = i => Math.sin(t * 0.32 - i * 0.9 + k * 1.4) * i * 1.5, n = 8, L = 9 + (p.fast || 0) * 3;
      g.moveTo(-8, -14 + k * 3); for (let i = 1; i <= n; i++) g.lineTo(-8 - i * L, -14 - i * 1.9 + w(i) + k * 7); for (let i = n; i > 0; i--) g.lineTo(-8 - i * L, -3 - i * 1.6 + w(i) + k * 7); g.lineTo(-4, 6 + k * 2); g.closePath();
      g.fillStyle = tartanFill(g); g.fill(); g.strokeStyle = 'rgba(60,0,12,.5)'; g.lineWidth = 1.3; g.stroke();
    }
    paintScottyHead(g, { t, hideEars: true, rim: '#fff6df', rimWidth: 4, pant: p.happy, hurt: p.hurt });
    buggyHelmet(g, ['#ff6a7c', '#d81f3a', '#8f0a22'], '#fff6e2', 0.05 + (p.fast || 0) * 0.5 + Math.sin(t * 0.5) * 0.04);
    buggyGoggles(g, 17, p.gogglesUp ? -30 : -14, 8.4, '#7a4a20');
    g.beginPath(); g.moveTo(-13, -4); g.quadraticCurveTo(2, 7, 16, 4); g.lineTo(14, 14); g.lineTo(-14, 12); g.closePath(); g.fillStyle = tartanFill(g); g.fill(); g.strokeStyle = 'rgba(60,0,12,.5)'; g.lineWidth = 1.3; g.stroke();
  } else if (kind === 'clock') { // an alarm clock that has been up all night
    const a = Math.sin(t * 0.9) * 1.2; g.save(); g.translate(8 + a * 0.4, -14); g.rotate(a * 0.03);
    disc(g, '#fff6df', 0, 0, 24.5); disc(g, rad(g, 8, -9, 34, '#ff8d86', '#d81f3a', '#7d0c22'), 0, 0, 23); disc(g, '#6b0a1c', 0, 0, 18); disc(g, rad(g, 4, -5, 22, '#fff', '#fff6e2', '#ecd9b8'), 0, 0, 17);
    for (const m of [-1, 1]) { disc(g, '#fff', m * 6.5 + 2, -3, 5.6, 6); disc(g, '#1c1018', m * 6.5 + 4, -2, 2.6, 3); line(g, '#6b0a1c', 2.6, m * 12 + 2, -10, m * 3 + 2, -8); line(g, '#b99', 1.5, m * 9 + 1, 5, m * 4 + 2, 6); }
    g.strokeStyle = '#6b0a1c'; g.lineWidth = 2.2; g.beginPath(); g.arc(2, 7, 5, 0.1 * Math.PI, 0.9 * Math.PI); g.stroke();
    g.beginPath(); g.arc(0, -2, 24.5, Math.PI * 1.02, Math.PI * 1.98); g.quadraticCurveTo(0, -18, -24.5, -3); g.fillStyle = lin(g, -20, -20, 20, -10, '#4a2a9a', '#8f6bef', '#c9b5ff'); g.fill();
    for (const m of [-1, 1]) disc(g, lin(g, m * 12 - 8, -30, m * 12 + 8, -20, '#ffe9a0', '#c78a1a'), m * 13, -25, 9, 7, m * 0.6);
    g.restore();
  } else { // the professor, holding office hours at thirty miles an hour
    g.save(); g.translate(6, -14);
    disc(g, '#fff6df', 0, 0, 20.5, 21.5); disc(g, '#efc29c', 0, 0, 18.5, 19.5); disc(g, '#dfa67e', 19, 2, 5, 4.2);
    for (const [a, b, r] of [[-17, 4, 8], [-18, -4, 7], [-14, 11, 6]]) disc(g, '#f3f3f8', a, b, r);
    g.fillStyle = '#e9e9f2'; g.beginPath(); g.moveTo(6, 9); g.quadraticCurveTo(14, 2, 24, 9); g.quadraticCurveTo(14, 14, 6, 9); g.fill();
    g.translate(-6, 14); buggyHelmet(g, ['#a6f0d4', '#2fae8c', '#0f6b59'], '#fff2cf', 0); buggyGoggles(g, 16, -15, 7.6, '#0c4a3c', '#9fe8ff'); g.restore();
  }
}
// Side view, facing right; the origin is the road under its middle, about 230 long
function buggySide(g, o) {
  const t = o.t || 0, roll = o.roll || 0, S = o.shell || ['#ff6a7c', '#c41230', '#7d0a20'], tr = o.trim || '#ffd98a';
  const wheel = (x, y, r, far) => {
    g.save(); g.translate(x, y); disc(g, far ? '#1d1828' : BUGGY_TIRE, 0, 0, r); disc(g, far ? '#8f7a4a' : tr, 0, 0, r * 0.7); disc(g, far ? '#6f6248' : '#fff8e6', 0, 0, r * 0.5); g.rotate(roll);
    if (!far) { for (let i = 0; i < 3; i++) { g.rotate(TAU / 3); box(g, S[1], -1.6, -r * 0.62, 3.2, r * 0.55, 1.5); } disc(g, '#5a4a3a', 0, 0, r * 0.17); } g.restore(); };
  footShadow(g, 0, 2, 118, 0.3);
  wheel(-58, -15, 15, true); wheel(86, -13, 13, true);
  // pushbar: a bent tube with a taped grip
  g.lineCap = 'round'; for (const [c, w] of [['#4c4660', 9], ['#d9dcea', 5]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(-66, -34); g.quadraticCurveTo(-112, -44, -140, -92); g.stroke(); }
  line(g, '#4c4660', 7, -124, -66, -96, -34); line(g, '#c6cadb', 3.4, -124, -66, -96, -34);
  g.save(); g.translate(-141, -95); g.rotate(-0.15); box(g, '#3a2230', -9, -9, 18, 19, 8); box(g, tr, -7, -7, 14, 15, 6); g.restore();
  const bob = o.bob || 0; g.save(); g.translate(0, bob);
  // the driver sits low in the cockpit
  g.save(); g.translate(28, -57 + (o.duck || 0)); buggyDriver(g, o.driver, { t, happy: o.happy, hurt: o.hurt, gogglesUp: o.gogglesUp, fast: o.fast }); g.restore();
  const shell = () => { g.beginPath(); g.moveTo(-114, -30); g.bezierCurveTo(-86, -52, -52, -60, -14, -60); g.quadraticCurveTo(4, -58, 12, -50); g.quadraticCurveTo(34, -40, 60, -50); g.bezierCurveTo(88, -46, 116, -36, 121, -26); g.quadraticCurveTo(120, -14, 96, -11); g.lineTo(-78, -9); g.quadraticCurveTo(-106, -14, -114, -30); g.closePath(); };
  shell(); g.strokeStyle = '#fff6df'; g.lineWidth = 6; g.stroke();
  g.fillStyle = o.tartan ? tartanFill(g) : lin(g, 0, -60, 0, -8, S[0], S[1], S[2]); g.fill();
  g.save(); shell(); g.clip();
  g.fillStyle = lin(g, 0, -62, 0, -8, 'rgba(255,255,255,.38)', 'rgba(255,255,255,0)', 'rgba(60,0,30,.5)'); g.fillRect(-120, -64, 250, 60);
  g.fillStyle = tr; g.beginPath(); g.moveTo(-120, -27); g.quadraticCurveTo(10, -36, 126, -27); g.lineTo(126, -22); g.quadraticCurveTo(10, -30, -120, -21); g.fill();
  if (!o.tartan) { g.globalAlpha = 0.25; for (let i = 0; i < 4; i++) poly(g, '#fff', -96 + i * 13, -60, -89 + i * 13, -60, -103 + i * 13, -8, -110 + i * 13, -8); g.globalAlpha = 1; }
  g.restore();
  disc(g, '#fff8e8', -36, -33, 17); g.strokeStyle = S[2]; g.lineWidth = 2; g.beginPath(); g.arc(-36, -33, 15, 0, TAU); g.stroke();
  if (o.tartan) paw(g, -36, -32, 0.82, '#c41230'); else { g.fillStyle = S[2]; g.font = '23px ' + FD; g.textAlign = 'center'; g.fillText(o.number, -36, -25); g.textAlign = 'left'; }
  // windscreen
  g.beginPath(); g.moveTo(66, -49); g.quadraticCurveTo(84, -72, 92, -72); g.quadraticCurveTo(100, -56, 104, -40); g.quadraticCurveTo(84, -46, 66, -49); g.closePath(); g.fillStyle = 'rgba(214,244,255,.62)'; g.fill(); g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 2.2; g.stroke(); line(g, 'rgba(255,255,255,.9)', 2.4, 86, -65, 95, -50);
  g.globalAlpha = 0.55; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.moveTo(-84, -47); g.quadraticCurveTo(-52, -55, -18, -55); g.stroke(); g.globalAlpha = 1;
  g.restore();
  wheel(-74, -17, 17); wheel(74, -15, 15);
}
// From behind: tail towards us, driver's helmet over the top. Origin on the road, about 240 wide
function buggyRear(g, o) {
  const S = o.shell || ['#ff6a7c', '#c41230', '#7d0a20'], tr = o.trim || '#ffd98a', roll = o.roll || 0, st = o.steer || 0, t = o.t || 0;
  const wheel = (x, y, w, h, a) => { g.save(); g.translate(x, y); g.rotate(a); box(g, BUGGY_TIRE, -w / 2, -h / 2, w, h, w * 0.45); g.save(); roundPath(g, -w / 2, -h / 2, w, h, w * 0.45); g.clip(); for (let i = -1; i < 4; i++) box(g, 'rgba(255,255,255,.2)', -w / 2, -h / 2 + ((i * h / 3 + roll * 14) % (h * 1.34)), w, 4); g.restore(); box(g, tr, x < 0 ? w / 2 - 4 : -w / 2 - 1, -h * 0.26, 5, h * 0.52, 2); g.restore(); };
  // front axle and wheels, a little further away
  line(g, '#4c4660', 9, -92, -46, 92, -46); line(g, '#cfd4e6', 4, -92, -48, 92, -48);
  wheel(-98, -40, 20, 56, st * 0.24); wheel(98, -40, 20, 56, st * 0.24);
  // the driver, looking down the course
  g.save(); g.translate(st * 9, -112); g.rotate(st * 0.12);
  if (o.driver === 'scotty') {
    const tail = k => { g.beginPath(); const n = 7, w = i => Math.sin(t * 0.34 - i * 0.8 + k * 1.7) * i * 1.7 + (k ? 1 : -1) * i * 5; g.moveTo(-6, 26); for (let i = 1; i <= n; i++) g.lineTo(w(i) - 8 - i * 0.4, 26 + i * 4.5); for (let i = n; i > 0; i--) g.lineTo(w(i) + 9 + i * 0.4, 26 + i * 4.5); g.lineTo(8, 26); g.closePath(); g.fillStyle = tartanFill(g); g.fill(); g.strokeStyle = 'rgba(60,0,12,.55)'; g.lineWidth = 1.6; g.stroke(); };
    const flap = Math.sin(t * 0.5) * 0.05 + (o.air || 0) * 0.25;
    for (const m of [-1, 1]) { g.save(); g.translate(m * 23, -22); g.rotate(m * (0.26 + flap)); g.scale(1.55, 1.55); g.lineWidth = 3; g.strokeStyle = '#fff6df'; g.beginPath(); g.moveTo(-8, 4); g.quadraticCurveTo(-6, -12, 0, -23); g.quadraticCurveTo(7, -11, 8, 4); g.stroke(); g.fillStyle = lin(g, -6, 0, 8, 0, FUR.far, FUR.light); g.fill(); g.restore(); }
    disc(g, '#fff6df', 0, 0, 42, 40); disc(g, FUR.base, 0, 14, 35, 26);
    g.beginPath(); g.arc(0, 0, 39, Math.PI * 0.94, Math.PI * 2.06); g.quadraticCurveTo(0, 26, -38, 9); g.closePath(); g.fillStyle = lin(g, -36, -20, 34, 0, '#8f0a22', '#d81f3a', '#ff7a88'); g.fill();
    g.save(); g.clip(); box(g, '#fff6e2', -7, -44, 14, 70); g.restore();
    g.strokeStyle = '#7a4a20'; g.lineWidth = 8; g.beginPath(); g.moveTo(-39, 2); g.quadraticCurveTo(0, 17, 39, 2); g.stroke(); box(g, '#e9c46a', -8, 5, 16, 11, 3);
    for (const m of [-1, 1]) disc(g, 'rgba(40,0,16,.5)', m * 23, -25, 11, 5, m * 0.5);
    g.globalAlpha = 0.6; g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 31, Math.PI * 1.68, Math.PI * 1.88); g.stroke(); g.globalAlpha = 1;
    tail(0); tail(1); box(g, tartanFill(g), -30, 22, 60, 15, 7);
  } else if (o.driver === 'clock') {
    for (const m of [-1, 1]) disc(g, lin(g, m * 22 - 14, -40, m * 22 + 14, -20, '#ffe9a0', '#b9790f'), m * 23, -30, 16, 13, m * 0.6);
    disc(g, '#fff6df', 0, 0, 40); disc(g, rad(g, 12, -12, 60, '#ff8d86', '#c41230', '#6b0a1c'), 0, 0, 37); g.beginPath(); g.arc(0, 0, 38, Math.PI, 0); g.quadraticCurveTo(0, 14, -38, 0); g.fillStyle = lin(g, -30, 0, 34, 0, '#3b1f8f', '#8f6bef', '#c9b5ff'); g.fill(); box(g, tr, -6, -37, 12, 42, 4);
  } else {
    for (const m of [-1, 1]) for (const [a, b, r] of [[31, 8, 13], [30, 20, 11], [22, 26, 11]]) disc(g, '#f3f3f8', m * a, b, r);
    disc(g, '#fff6df', 0, 0, 38); disc(g, '#e9b995', 0, 4, 34); g.beginPath(); g.arc(0, -2, 36, Math.PI, 0); g.quadraticCurveTo(0, 20, -36, -2); g.fillStyle = lin(g, -30, 0, 34, 0, '#0c5a4c', '#2fae8c', '#a6f0d4'); g.fill(); box(g, tr, -6, -37, 12, 44, 4);
  }
  g.restore();
  // torpedo body, rounding down to its tail
  const shell = () => { g.beginPath(); g.moveTo(-62, -52); g.bezierCurveTo(-64, -92, -34, -104, 0, -104); g.bezierCurveTo(34, -104, 64, -92, 62, -52); g.bezierCurveTo(58, -20, 26, -12, 0, -12); g.bezierCurveTo(-26, -12, -58, -20, -62, -52); g.closePath(); };
  shell(); g.strokeStyle = '#fff6df'; g.lineWidth = 7; g.stroke();
  g.save(); if (o.tartan) { g.fillStyle = tartanFill(g); g.scale(1.7, 1.7); g.beginPath(); g.moveTo(-36.5, -30.6); g.bezierCurveTo(-37.6, -54, -20, -61.2, 0, -61.2); g.bezierCurveTo(20, -61.2, 37.6, -54, 36.5, -30.6); g.bezierCurveTo(34, -11.8, 15.3, -7, 0, -7); g.bezierCurveTo(-15.3, -7, -34, -11.8, -36.5, -30.6); g.fill(); } else { g.fillStyle = lin(g, -50, 0, 60, 0, S[2], S[1], S[0]); g.fill(); } g.restore();
  g.save(); shell(); g.clip(); g.fillStyle = rad(g, 22, -84, 100, 'rgba(255,255,255,.5)', 'rgba(255,255,255,0)', 'rgba(50,0,30,.55)'); g.fillRect(-70, -110, 140, 110); box(g, 'rgba(40,0,20,.28)', -70, -30, 140, 26);
  g.strokeStyle = tr; g.lineWidth = 5; g.beginPath(); g.moveTo(-66, -44); g.quadraticCurveTo(0, -26, 66, -44); g.stroke(); g.restore();
  disc(g, '#fff8e8', 0, -66, 21, 20); g.strokeStyle = S[2]; g.lineWidth = 2.4; g.beginPath(); g.ellipse(0, -66, 18, 17, 0, 0, TAU); g.stroke();
  if (o.tartan) paw(g, 0, -65, 0.98, '#c41230'); else { g.fillStyle = S[2]; g.font = '28px ' + FD; g.textAlign = 'center'; g.fillText(o.number, 0, -56); g.textAlign = 'left'; }
  // rear wheel, then the pushbar hooped over the tail
  wheel(0, -20, 22, 42, 0);
  for (const [c, w] of [['#4c4660', 12], ['#dfe3f0', 7]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(-44, -34); g.quadraticCurveTo(-60, -62, -54, -88); g.moveTo(44, -34); g.quadraticCurveTo(60, -62, 54, -88); g.stroke(); }
  g.strokeStyle = '#3a2230'; g.lineWidth = 15; g.beginPath(); g.moveTo(-56, -90); g.lineTo(56, -90); g.stroke(); g.strokeStyle = tr; g.lineWidth = 9; g.beginPath(); g.moveTo(-55, -91); g.lineTo(55, -91); g.stroke(); g.setLineDash([3, 9]); g.strokeStyle = S[1]; g.stroke(); g.setLineDash([]);
}

// --- Pushers: five for Scotty, one relay face each for the rivals ------------------
const BUGGY_PUSHERS = [
  { skin: '#8a5636', shade: '#6d4028', hair: '#1c1420', style: 'short', band: '#ffd24d', top: '#c41230', shoe: '#ffd24d' },
  { skin: '#f3c5a2', shade: '#dba27c', hair: '#c4572a', style: 'tail', top: '#c41230', shoe: '#58b4ea' },
  { skin: '#d79f74', shade: '#b97f55', hair: '#2b3a78', style: 'hijab', top: '#c41230', sleeves: true, shoe: '#ff8fb8' },
  { skin: '#e6b48a', shade: '#c8926a', hair: '#4a2c1c', style: 'beard', top: '#c41230', shoe: '#8ee08a' },
  { skin: '#f0c79a', shade: '#d3a273', hair: '#191522', style: 'bob', band: '#ffffff', top: '#c41230', shoe: '#ffb347' },
  { skin: '#6f452d', shade: '#54321f', hair: '#17121c', style: 'puff', top: '#6d46d6', shoe: '#ffe07a' },
  { skin: '#efc29c', shade: '#cf9c75', hair: '#8a5a32', style: 'short', top: '#1f9f7f', shoe: '#ffffff' },
];
// Side view, running right; origin on the ground under the hips; reach: where the hands go, or null to pump the arms
function buggyRunner(g, who, o) {
  const P = BUGGY_PUSHERS[who], ph = o.phase, L1 = 38, L2 = 40, tired = o.tired || 0, m = 1 - tired * 0.85;
  const leg = q => { const a = 0.12 + Math.sin(ph + q) * 0.88 * m, b = 0.22 + Math.max(0, Math.cos(ph + q)) * 1.35 * m, kx = Math.sin(a) * L1, ky = Math.cos(a) * L1, fx = kx + Math.sin(a - b) * L2, fy = ky + Math.cos(a - b) * L2; return [kx, ky, fx, fy, a - b]; };
  const near = leg(0), far = leg(Math.PI), low = Math.max(near[3], far[3]), lift = Math.abs(Math.sin(ph)) * 5 * m;
  const hy = -low - 5 - lift, lean = o.reach ? 0.42 : 0.2 + tired * 0.4, sx = Math.sin(lean) * 48, sy = hy - Math.cos(lean) * 48, hx = sx + 9 + lean * 6, hhy = sy - 22 + tired * 8;
  g.save(); g.lineCap = g.lineJoin = 'round';
  const limb = (c, w, ...p) => line(g, c, w, ...p);
  const drawLeg = (q, dark, r) => { const [kx, ky, fx, fy, a] = q, skin = P.sleeves ? (dark ? '#1f2a5c' : '#2b3a78') : dark ? P.shade : P.skin;
    if (r) { limb(r, 19, 0, hy, kx, hy + ky, fx, hy + fy); limb(r, 14, fx, hy + fy, fx + Math.cos(a) * 13, hy + fy - Math.sin(a) * 13 + 2); return; }
    limb(skin, 13, 0, hy, kx, hy + ky); limb(skin, 11, kx, hy + ky, fx, hy + fy); if (!P.sleeves) limb('#fff', 9, fx - Math.sin(a) * 9, hy + fy - Math.cos(a) * 9, fx, hy + fy - 2);
    limb(dark ? '#1c2036' : '#2a3050', 19, 0, hy, kx * 0.62, hy + ky * 0.62);
    g.save(); g.translate(fx, hy + fy); g.rotate(-a); box(g, P.shoe, -7, -5, 23, 9, 5); box(g, '#fff', -7, 2, 23, 4, 2); g.restore(); };
  const drawArm = (side, dark, r) => {
    let ex, ey, ax, ay; const x0 = sx - 3, y0 = sy + 5;
    if (o.reach) { ax = o.reach[0] + side * 3; ay = o.reach[1] + side * 2; const dx = ax - x0, dy = ay - y0, d = Math.hypot(dx, dy) || 1, b = Math.sqrt(Math.max(0, 31 * 31 - d * d / 4)); ex = x0 + dx / 2 - dy / d * b * -0.6; ey = y0 + dy / 2 + dx / d * b * 0.9; }
    else if (o.cheer) { ex = x0 + side * 14; ey = y0 - 24; ax = ex + side * 6; ay = ey - 28 + Math.sin(o.phase * 2 + side) * 3; }
    else { const s = Math.sin(ph + (side > 0 ? Math.PI : 0)) * m; ex = x0 - 4 + s * 24; ey = y0 + 25 - Math.abs(s) * 5; ax = ex + 16 + s * 10; ay = ey + 2 - s * 18; }
    if (r) { limb(r, 17, x0, y0, ex, ey, ax, ay); return; }
    limb(P.sleeves ? P.top : dark ? P.shade : P.skin, 10.5, x0, y0, ex, ey, ax, ay); limb(dark ? '#8f0a22' : P.top, 14, x0, y0, x0 + (ex - x0) * 0.45, y0 + (ey - y0) * 0.45); disc(g, dark ? P.shade : P.skin, ax, ay, 6.4); };
  const torso = () => { g.beginPath(); g.moveTo(-11, hy + 5); g.lineTo(sx - 15, sy + 6); g.quadraticCurveTo(sx - 12, sy - 7, sx + 2, sy - 6); g.quadraticCurveTo(sx + 15, sy - 2, sx + 13, sy + 12); g.lineTo(12, hy + 4); g.closePath(); };
  const rim = '#fff6df'; drawArm(-1, true, rim); drawLeg(far, true, rim); drawLeg(near, false, rim); torso(); g.strokeStyle = rim; g.lineWidth = 6; g.stroke(); disc(g, rim, hx, hhy, 20, 21); drawArm(1, false, rim);
  drawArm(-1, true); drawLeg(far, true); drawLeg(near, false);
  torso(); g.fillStyle = P.top; g.fill(); g.save(); torso(); g.clip();
  if (who < 5) { g.save(); g.translate(sx - 6, sy + 24); g.rotate(lean + 0.5); g.fillStyle = tartanFill(g); g.fillRect(-30, -8, 60, 15); g.restore(); } else box(g, 'rgba(255,255,255,.75)', -30, sy + 18, 80, 6);
  g.fillStyle = lin(g, -14, 0, sx + 16, 0, 'rgba(40,0,30,.38)', 'rgba(255,255,255,0)', 'rgba(255,255,255,.22)'); g.fillRect(-40, sy - 20, 100, 90); g.restore();
  // head
  g.save(); g.translate(hx, hhy); g.rotate(lean * 0.35 + tired * 0.3); limb(P.sleeves ? P.hair : P.shade, 11, -4, 12, -7, 20);
  const H = P.hair, back = Math.sin(ph * 2) * 3;
  if (P.style === 'tail') { g.fillStyle = H; g.beginPath(); g.moveTo(-10, -10); g.quadraticCurveTo(-34, -14 + back, -36, 8 + back); g.quadraticCurveTo(-24, 2, -9, 2); g.fill(); }
  if (P.style === 'puff') disc(g, H, -13, -14, 13);
  disc(g, P.skin, 0, 0, 14.5, 16); disc(g, P.skin, 13, 3, 4, 3.4);
  g.fillStyle = H;
  if (P.style === 'hijab') { g.beginPath(); g.moveTo(9, -14); g.bezierCurveTo(-6, -23, -20, -12, -18, 4); g.quadraticCurveTo(-18, 18, -10, 24); g.lineTo(10, 24); g.quadraticCurveTo(10, 16, 4, 13); g.quadraticCurveTo(-5, 2, 3, -9); g.closePath(); g.fill(); }
  else { g.beginPath(); g.moveTo(13, -10); g.bezierCurveTo(8, -22, -16, -22, -16, -2); g.quadraticCurveTo(-16, P.style === 'bob' ? 16 : 8, P.style === 'bob' ? -4 : -10, P.style === 'bob' ? 14 : 9); g.quadraticCurveTo(-6, 0, -2, -4); g.quadraticCurveTo(6, -6, 13, -10); g.fill(); }
  if (P.style === 'beard') { g.beginPath(); g.moveTo(-7, 3); g.quadraticCurveTo(-4, 18, 8, 17); g.quadraticCurveTo(14, 13, 12, 7); g.quadraticCurveTo(4, 9, -1, 1); g.fill(); disc(g, H, -6, -19, 6.5); }
  if (P.band) { g.strokeStyle = P.band; g.lineWidth = 4.4; g.beginPath(); g.moveTo(-15, -4); g.quadraticCurveTo(0, -13, 13.5, -9); g.stroke(); }
  disc(g, '#241724', 8, -1.5, 2, 2.6); disc(g, '#ff9c8f', 4, 6, 3.2, 2); g.strokeStyle = '#7a2334'; g.lineWidth = 2; g.beginPath(); if (o.effort) { g.moveTo(8, 8); g.lineTo(12.5, 7); } else g.arc(8.5, 5.5, 4, 0.1 * Math.PI, 0.85 * Math.PI); g.stroke();
  g.restore();
  drawArm(1, false); g.restore();
}

// --- Spectators ------------------------------------------------------------------------
const BUGGY_FANS = [ // skin, top, hair colour, hair style, what they brought, sign text
  ['#f3c5a2', '#c41230', '#6b3f24', 'long', 'sign', 'GO|SCOTTY!'], ['#8a5636', '#ffd24d', '#1c1420', 'short', 'bell'], ['#d79f74', '#3f8fd0', '#c41230', 'hijab', 'flag'], ['#efc29c', '#7ac0a0', '#f1f1f6', 'gran', 'bell'],
  ['#6f452d', '#ff8fb8', '#1c1420', 'afro', 'sign', 'PUSH!'], ['#f0c79a', '#4a5fb8', '#191522', 'bob', 'arms'], ['#f3c5a2', '#f4f0e6', '#c4572a', 'beard', 'child'], ['#e6b48a', '#c41230', '#2a1c18', 'cap', 'sign', 'NO ENGINE|ALL HEART'],
  ['#8a5636', '#59b06a', '#221620', 'long', 'phone'], ['#f0c79a', '#ff9f45', '#33221a', 'short', 'paw'], ['#d79f74', '#7a56c4', '#1c1420', 'bob', 'sign', 'WOOF!'], ['#efc29c', '#5f6f9a', '#c9c4d0', 'cap', 'arms'],
  ['#c98f64', '#e2506a', '#1f1720', 'turban', 'flag'], ['#f3c5a2', '#2fae8c', '#e8c25a', 'long', 'bell'], ['#6f452d', '#f4f0e6', '#17121c', 'short', 'sign', 'HI, MOM!'], ['#e6b48a', '#ffd24d', '#4a2c1c', 'beard', 'arms'],
];
function buggyFan(i, up) { // standing, facing us; feet at the bottom of a 170 x 270 box
  return sprite('buggyFan' + i + (up ? 'u' : 'd'), 170, 270, g => {
    const [skin, top, hair, style, prop, text] = BUGGY_FANS[i], y = up ? -7 : 0; g.translate(0, 128); // feet at y 0
    disc(g, 'rgba(20,10,40,.22)', 0, 0, 38, 7);
    const pants = ['#3a4468', '#5a4a60', '#2f5a72', '#6a5a48'][i % 4];
    if (up) { line(g, pants, 14, -9, -62 + y, -12, -16 + y); line(g, pants, 14, 9, -62 + y, 13, -16 + y); } else { line(g, pants, 14, -9, -62, -10, -9); line(g, pants, 14, 9, -62, 10, -9); }
    for (const m of [-1, 1]) box(g, '#f7f2ea', m * 11 - 9, -9 + y, 18, 9, 4);
    g.translate(0, y);
    const arm = (m, ex, ey, hx, hy) => { line(g, top, 14, m * 18, -104, m * ex, ey); line(g, skin, 11, m * ex, ey, m * hx, hy); disc(g, skin, m * hx, hy, 7.5); };
    if (prop === 'child') { for (const m of [-1, 1]) { line(g, '#5a78c4', 10, m * 8, -150, m * 14, -112); } } // legs over the shoulders
    // body
    g.fillStyle = lin(g, -24, 0, 24, 0, top, top); g.beginPath(); g.moveTo(-19, -52); g.lineTo(-24, -100); g.quadraticCurveTo(-20, -114, 0, -114); g.quadraticCurveTo(20, -114, 24, -100); g.lineTo(19, -52); g.closePath(); g.fill();
    g.save(); g.clip(); g.fillStyle = lin(g, -24, 0, 24, 0, 'rgba(40,10,50,.3)', 'rgba(255,255,255,0)', 'rgba(255,255,255,.25)'); g.fillRect(-30, -120, 60, 80); if (i % 3 === 0) box(g, tartanFill(g), -30, -84, 60, 13); g.restore();
    if (prop === 'sign') line(g, '#b9793f', 6, 0, up ? -190 : -176, 0, -118); // the pole goes behind the head
    line(g, skin, 12, 0, -112, 0, -120);
    // hair behind the head
    if (style === 'long') { g.fillStyle = hair; g.beginPath(); g.moveTo(-21, -138); g.quadraticCurveTo(-26, -104, -19, -94); g.lineTo(19, -94); g.quadraticCurveTo(26, -104, 21, -138); g.fill(); } if (style === 'afro') disc(g, hair, 0, -146, 30, 28); if (style === 'hijab') { g.fillStyle = hair; g.beginPath(); g.moveTo(-22, -138); g.quadraticCurveTo(-26, -104, -20, -98); g.quadraticCurveTo(0, -88, 20, -98); g.quadraticCurveTo(26, -104, 22, -138); g.fill(); disc(g, hair, 0, -140, 22, 23); }
    disc(g, skin, 0, -137, 17.5, 19); g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.ellipse(6, -139, 10, 15, 0, 0, TAU); g.fill();
    g.fillStyle = hair;
    if (style === 'short' || style === 'beard') { g.beginPath(); g.moveTo(-18, -134); g.quadraticCurveTo(-21, -161, 0, -160); g.quadraticCurveTo(21, -161, 18, -134); g.quadraticCurveTo(14, -148, 2, -149); g.quadraticCurveTo(-12, -148, -18, -134); g.fill(); }
    if (style === 'beard') { g.beginPath(); g.moveTo(-17, -134); g.quadraticCurveTo(-17, -113, 0, -112); g.quadraticCurveTo(17, -113, 17, -134); g.quadraticCurveTo(8, -128, 0, -129); g.quadraticCurveTo(-8, -128, -17, -134); g.fill(); }
    if (style === 'long' || style === 'bob' || style === 'gran') { g.beginPath(); g.moveTo(-19, -128 + (style === 'bob' ? 8 : 0)); g.quadraticCurveTo(-24, -162, 0, -161); g.quadraticCurveTo(24, -162, 19, -128 + (style === 'bob' ? 8 : 0)); g.quadraticCurveTo(15, -146, 6, -150); g.quadraticCurveTo(-10, -148, -13, -136); g.closePath(); g.fill(); }
    if (style === 'gran') { disc(g, hair, 0, -164, 11); g.strokeStyle = '#a0405a'; g.lineWidth = 2; for (const m of [-1, 1]) { g.beginPath(); g.arc(m * 7, -137, 5.6, 0, TAU); g.stroke(); } }
    if (style === 'cap') { g.fillStyle = i % 2 ? '#c41230' : '#3a4468'; g.beginPath(); g.arc(0, -142, 19, Math.PI, 0); g.fill(); box(g, i % 2 ? '#8f0a22' : '#262f50', -21, -145, 42, 7, 4); }
    if (style === 'afro') { g.beginPath(); g.moveTo(-18, -140); g.quadraticCurveTo(0, -158, 18, -140); g.quadraticCurveTo(0, -166, -18, -140); g.fill(); }
    if (style === 'turban') { g.fillStyle = '#e2506a'; g.beginPath(); g.moveTo(-20, -138); g.quadraticCurveTo(-26, -166, 0, -167); g.quadraticCurveTo(26, -166, 20, -138); g.quadraticCurveTo(0, -153, -20, -138); g.fill(); line(g, '#b8344e', 2.4, -18, -146, 4, -160); line(g, '#b8344e', 2.4, 18, -146, -2, -158); g.fillStyle = hair; g.beginPath(); g.moveTo(-16, -130); g.quadraticCurveTo(-14, -113, 0, -113); g.quadraticCurveTo(14, -113, 16, -130); g.quadraticCurveTo(0, -122, -16, -130); g.fill(); }
    // face
    for (const m of [-1, 1]) { disc(g, '#2a1a24', m * 6.6, -137, 2.1, 2.8); disc(g, 'rgba(255,110,110,.4)', m * 11, -130, 4, 2.6); }
    if (up) { g.fillStyle = '#7a2334'; g.beginPath(); g.moveTo(-6.5, -129); g.quadraticCurveTo(0, -118, 6.5, -129); g.closePath(); g.fill(); g.fillStyle = '#fff'; g.fillRect(-5, -129, 10, 2.4); } else { g.strokeStyle = '#7a2334'; g.lineWidth = 2.2; g.beginPath(); g.arc(0, -131, 5.4, 0.12 * Math.PI, 0.88 * Math.PI); g.stroke(); }
    if (prop === 'child') { g.save(); g.translate(0, -52); disc(g, '#ffb84d', 0, -124, 14, 17); for (const m of [-1, 1]) { line(g, '#ffb84d', 8, m * 10, -130, m * 22, up ? -152 : -140); disc(g, skin, m * 23, up ? -154 : -141, 5); } disc(g, skin, 0, -148, 13, 13.5); g.fillStyle = hair; g.beginPath(); g.arc(0, -151, 13.5, Math.PI, 0); g.quadraticCurveTo(0, -158, -13.5, -151); g.fill(); for (const m of [-1, 1]) disc(g, '#2a1a24', m * 4.6, -147, 1.7, 2.2); g.strokeStyle = '#7a2334'; g.lineWidth = 2; g.beginPath(); g.arc(0, -143, 4, 0.1 * Math.PI, 0.9 * Math.PI); g.stroke(); g.restore(); for (const m of [-1, 1]) arm(m, 30, -98, 14, -118); }
    if (prop === 'arms') for (const m of [-1, 1]) up ? arm(m, 34, -126, 38, -164) : arm(m, 34, -92, 26, -120);
    if (prop === 'sign') { const s = up ? -206 : -192, lines = text.split('|'); for (const m of [-1, 1]) arm(m, 36, -124, 40, s + 30); g.save(); g.translate(0, s); g.rotate(up ? -0.04 : 0.05); box(g, '#3a1a30', -65, -29, 130, 58, 5); box(g, ['#fff8e8', '#ffe07a', '#ffd6e4', '#dff3ff'][i % 4], -62, -26, 124, 52, 4); g.fillStyle = ['#c41230', '#2b3a78', '#1f7f5a'][i % 3]; g.textAlign = 'center'; const z = lines.length > 1 ? 23 : 36; g.font = z + 'px ' + FD; lines.forEach((q, k) => g.fillText(q, 0, (lines.length > 1 ? -2 + k * 23 : 13), 112)); g.textAlign = 'left'; g.restore(); }
    if (prop === 'bell') { arm(-1, 30, -88, 24, -64); arm(1, 36, up ? -124 : -112, 40, up ? -160 : -146); g.save(); g.translate(40, up ? -168 : -152); g.rotate(up ? -0.6 : 0.5); box(g, '#7a4a12', -4, -8, 8, 8, 3); poly(g, lin(g, -12, 0, 12, 0, '#b9790f', '#ffd98a', '#e2a53a'), -7, 0, 7, 0, 14, 22, -14, 22); disc(g, '#5a3a10', 0, 24, 4.5); g.restore(); for (const m of [-1, 1]) line(g, 'rgba(255,255,255,.85)', 2.6, 40 + m * 20, up ? -166 : -152, 40 + m * 28, up ? -170 : -157); }
    if (prop === 'flag') { arm(-1, 32, -90, 22, -70); arm(1, 34, -122, 36, -154); line(g, '#8a5a32', 4, 36, -148, 40, -212); g.fillStyle = tartanFill(g); g.beginPath(); g.moveTo(40, -212); g.quadraticCurveTo(up ? 60 : 56, up ? -220 : -204, 80, up ? -206 : -198); g.lineTo(78, up ? -176 : -170); g.quadraticCurveTo(58, up ? -190 : -176, 39, -180); g.closePath(); g.fill(); g.strokeStyle = 'rgba(60,0,12,.5)'; g.lineWidth = 1.5; g.stroke(); }
    if (prop === 'phone') { arm(-1, 33, -88, 13, -102); arm(1, 33, -88, 13, -102); box(g, '#3a2f55', -18, -115, 36, 23, 5); box(g, '#f2ecff', -16, -113, 32, 19, 4); disc(g, '#3a2f55', 8, -104, 4.6); disc(g, '#8fd0ff', 8, -104, 2.6); }
    if (prop === 'paw') { arm(-1, 34, -96, 24, -118); arm(1, 34, -124, 36, up ? -158 : -150); g.save(); g.translate(38, up ? -188 : -178); g.rotate(up ? 0.14 : -0.1); disc(g, '#8f0a22', 0, 2, 27, 30); disc(g, '#e2203f', 0, 0, 25, 28); paw(g, 0, 0, 1.35, '#fff'); g.restore(); }
  });
}
function buggyMarshal(flag, up) { // course marshal in a safety vest; flag: with the chute flag
  return sprite('buggyMarshal' + (flag ? 'f' : 'm') + (up ? 'u' : 'd'), 230, 270, g => {
    g.translate(0, 128); disc(g, 'rgba(20,10,40,.22)', 0, 0, 38, 7);
    line(g, '#3a4468', 14, -9, -62, -10, -9); line(g, '#3a4468', 14, 9, -62, 10, -9); for (const m of [-1, 1]) box(g, '#2a2234', m * 11 - 9, -9, 18, 9, 4);
    g.fillStyle = '#d8ec3a'; g.beginPath(); g.moveTo(-20, -50); g.lineTo(-25, -100); g.quadraticCurveTo(-20, -114, 0, -114); g.quadraticCurveTo(20, -114, 25, -100); g.lineTo(20, -50); g.closePath(); g.fill();
    g.save(); g.clip(); for (const m of [-1, 1]) box(g, '#ff7a2f', m * 13 - 4, -116, 8, 70); box(g, '#f4f7ff', -30, -78, 60, 8); g.fillStyle = lin(g, -24, 0, 24, 0, 'rgba(40,30,10,.25)', 'rgba(255,255,255,0)', 'rgba(255,255,255,.3)'); g.fillRect(-30, -120, 60, 80); g.restore();
    line(g, '#c98f64', 12, 0, -112, 0, -120); disc(g, '#c98f64', 0, -137, 17.5, 19); g.fillStyle = '#c41230'; g.beginPath(); g.arc(0, -142, 19, Math.PI, 0); g.fill(); box(g, '#8f0a22', -21, -145, 42, 7, 4);
    for (const m of [-1, 1]) disc(g, '#2a1a24', m * 6.6, -136, 2.1, 2.8); g.strokeStyle = '#7a2334'; g.lineWidth = 2.2; g.beginPath(); g.arc(0, -131, 5.4, 0.12 * Math.PI, 0.88 * Math.PI); g.stroke();
    const arm = (m, ex, ey, hx, hy) => { line(g, '#3a4468', 13, m * 18, -104, m * ex, ey); line(g, '#c98f64', 11, m * ex, ey, m * hx, hy); disc(g, '#c98f64', m * hx, hy, 7.5); };
    if (flag) { // tartan flag, dropped when it is time to turn
      arm(-1, 32, -90, 20, -72); if (up) { arm(1, 34, -122, 34, -156); line(g, '#8a5a32', 5, 34, -146, 38, -232); g.fillStyle = tartanFill(g); g.beginPath(); g.moveTo(38, -232); g.quadraticCurveTo(70, -244, 104, -226); g.lineTo(102, -176); g.quadraticCurveTo(70, -194, 37, -182); g.closePath(); g.fill(); g.strokeStyle = 'rgba(60,0,12,.5)'; g.lineWidth = 2; g.stroke(); }
      else { arm(1, 40, -96, 62, -92); line(g, '#8a5a32', 5, 56, -92, 108, -62); g.fillStyle = tartanFill(g); g.beginPath(); g.moveTo(108, -62); g.quadraticCurveTo(112, -30, 96, -4); g.lineTo(52, -24); g.quadraticCurveTo(66, -52, 72, -82); g.closePath(); g.fill(); g.strokeStyle = 'rgba(60,0,12,.5)'; g.lineWidth = 2; g.stroke(); }
    } else { arm(-1, 34, -92, 14, -118); box(g, '#22202e', -20, -132, 11, 22, 3); arm(1, 38, up ? -112 : -100, 58, up ? -128 : -108); }
  });
}

// ============================================================
// THE COURSE — Schenley Park in April
// ============================================================
const BUGGY_AIR = '#cfe9f5'; // the colour distance fades to
function buggyTree(g, x, y, s, kind, seed) { // kind 0 cherry, 1 white pear, 2 redbud, 3 fresh green, 4 deep green
  const [dark, mid, light] = [['#c9638c', '#f59abb', '#ffd9e6'], ['#b9b6d6', '#efeaf8', '#ffffff'], ['#9a4aa0', '#d177c9', '#f3b9ea'], ['#4f9440', '#86c454', '#c9ea85'], ['#2f7048', '#4f9e58', '#8fcf74']][kind];
  const r = seeded(seed * 71 + 13), bark = kind < 3 ? '#5b3a45' : '#5a4436', R = 34 * s, cy = y - 78 * s;
  poly(g, bark, x - 6 * s, y, x - 3 * s, y - 48 * s, x + 3 * s, y - 48 * s, x + 7 * s, y);
  for (const [a, b] of [[-20, -72], [20, -76], [-6, -88], [10, -92]]) line(g, bark, 3.4 * s, x, y - 36 * s, x + a * s * 0.5, y - 56 * s, x + a * s, y + b * s);
  const q = []; for (let i = 0; i < 30; i++) { const a = r() * TAU, d = Math.sqrt(r()); q.push([x + Math.cos(a) * d * R * 1.25, cy + Math.sin(a) * d * R * 0.95, (9 + r() * 8) * s]); }
  g.fillStyle = dark; g.beginPath(); for (const [a, b, c] of q) { g.moveTo(a + c * 1.1, b + 4 * s); g.arc(a, b + 4 * s, c * 1.1, 0, TAU); } g.fill();
  g.fillStyle = mid; g.beginPath(); for (const [a, b, c] of q) if (b < cy + R * 0.55) { g.moveTo(a + 2 * s + c * 0.92, b - 1 * s); g.arc(a + 2 * s, b - 1 * s, c * 0.92, 0, TAU); } g.fill();
  g.fillStyle = light; g.beginPath(); for (const [a, b, c] of q) if (b < cy || a > x + R * 0.3) { g.moveTo(a + 4 * s + c * 0.5, b - 4 * s); g.arc(a + 4 * s, b - 4 * s, c * 0.5, 0, TAU); } g.fill();
  for (let i = 0; i < 46; i++) { const a = r() * TAU, d = Math.sqrt(r()), px = x + Math.cos(a) * d * R * 1.5, py = cy + Math.sin(a) * d * R * 1.15; g.globalAlpha = 0.5; disc(g, light, px, py, (1.6 + r() * 1.8) * s, (1.2 + r()) * s, a); } g.globalAlpha = 1;
  if (kind < 3) for (let i = 0; i < 14; i++) disc(g, light, x + (r() - 0.5) * R * 3, y + (r() - 0.3) * 7 * s, 2.3 * s, 1.3 * s);
}
function buggyWindows(g, x, y, w, n, ww, hh, arch, glass = ['#5d7ea6', '#a9d4ee']) { // a row of tall windows with pale frames
  for (let i = 0; i < n; i++) { const cx = x + (i + 0.5) * w / n, p = (a, b) => { g.beginPath(); g.moveTo(cx - a, y + b); g.lineTo(cx - a, y - hh); if (arch) g.arc(cx, y - hh, a, Math.PI, 0); else g.lineTo(cx + a, y - hh); g.lineTo(cx + a, y + b); g.closePath(); g.fill(); };
    g.fillStyle = '#fff4dc'; p(ww / 2 + 3, 3); g.fillStyle = lin(g, 0, y - hh - ww / 2, 0, y, glass[1], glass[0]); p(ww / 2, 0); box(g, '#fff4dc', cx - 1, y - hh - (arch ? ww / 2 : 0), 2, hh + (arch ? ww / 2 : 0)); box(g, '#fff4dc', cx - ww / 2, y - hh * 0.55, ww, 2); }
}
const BUGGY_BRICK = ['#d8b98c', '#efd8ab', '#fbeccb'];
function buggyHall(g, x, y, w, h, o = {}) { // buff brick campus hall: base, storeys of windows, cornice, tiled roof
  const { floors = 2, bays = Math.round(w / 46), roof = '#5fa08e', roofH = 44, arch = 1, col = BUGGY_BRICK } = o;
  if (!inView(g, x - 20, w + 40)) return;
  if (roofH) { poly(g, lin(g, 0, y - h - roofH, 0, y - h, '#86c4ae', roof), x - 10, y - h, x + roofH * 0.8, y - h - roofH, x + w - roofH * 0.8, y - h - roofH, x + w + 10, y - h); for (let i = 1; i < w / 26; i++) line(g, 'rgba(20,60,60,.16)', 2, x + i * 26, y - h - roofH, x + i * 26, y - h); }
  box(g, lin(g, x, 0, x + w, 0, ...col), x, y - h, w, h); box(g, 'rgba(120,70,50,.16)', x, y - h, w * 0.22, h);
  for (let i = 0; i < floors; i++) { const fy = y - 20 - i * (h - 34) / floors, hh = (h - 34) / floors - 32; buggyWindows(g, x + 14, fy, w - 28, bays, Math.min(24, w / bays * 0.5), hh, arch && i === floors - 1); if (i) box(g, '#fff4dc', x, fy + 10, w, 4); }
  box(g, '#fff6e2', x - 8, y - h - 6, w + 16, 11, 2); box(g, 'rgba(120,70,50,.25)', x - 4, y - h + 5, w + 8, 4); box(g, '#c9a87c', x - 4, y - 12, w + 8, 12);
}
function buggyColumns(g, x, y, w, h, n) { // colonnade with an entablature
  box(g, 'rgba(80,50,70,.5)', x, y - h, w, h); for (let i = 0; i < n; i++) { const cx = x + (i + 0.5) * w / n; box(g, lin(g, cx - 7, 0, cx + 7, 0, '#d9bf98', '#fffaf0'), cx - 6, y - h, 12, h); box(g, '#fff6e2', cx - 9, y - h, 18, 6); box(g, '#fff6e2', cx - 9, y - 7, 18, 7); }
  box(g, lin(g, x, 0, x + w, 0, '#dcc49c', '#fff3d8'), x - 8, y - h - 24, w + 16, 25, 2); box(g, '#fff8e8', x - 13, y - h - 29, w + 26, 7, 2);
}
function buggyLettering(g, text, x, y, size, color) { g.fillStyle = color; g.font = size + 'px ' + FD; g.textAlign = 'center'; g.fillText(text, x, y); g.textAlign = 'left'; }
function buggyMorrison(g, x, y) { // Margaret Morrison Carnegie Hall and its round porch
  if (!inView(g, x - 360, 720)) return;
  buggyHall(g, x - 340, y, 260, 210, { bays: 5 }); buggyHall(g, x + 80, y, 260, 210, { bays: 5 });
  buggyHall(g, x - 120, y, 240, 236, { bays: 4, roofH: 0 });
  poly(g, '#fff6e2', x - 132, y - 236, x, y - 290, x + 132, y - 236); poly(g, '#e6cb9e', x - 100, y - 241, x, y - 279, x + 100, y - 241);
  buggyColumns(g, x - 104, y, 208, 138, 7); box(g, 'rgba(255,255,255,.35)', x + 40, y - 162, 64, 22);
  buggyLettering(g, 'MARGARET MORRISON', x, y - 147, 17, '#8a5a3c');
}
function buggyFineArts(g, x, y) { // College of Fine Arts: broad front, arched niches, balustrade
  if (!inView(g, x - 330, 660)) return;
  buggyHall(g, x - 320, y, 640, 246, { bays: 11, roof: '#c98a5e', roofH: 34 });
  for (let i = 0; i < 5; i++) { const cx = x - 176 + i * 88, d = i === 2 ? 1.18 : 1; g.fillStyle = '#fff8e8'; g.beginPath(); g.arc(cx, y - 104 * d, 35 * d, Math.PI, 0); g.lineTo(cx + 35 * d, y); g.lineTo(cx - 35 * d, y); g.fill(); g.fillStyle = lin(g, cx - 26, 0, cx + 26, 0, '#a8794f', '#e0b888'); g.beginPath(); g.arc(cx, y - 102 * d, 26 * d, Math.PI, 0); g.lineTo(cx + 26 * d, y); g.lineTo(cx - 26 * d, y); g.fill(); if (i === 2) box(g, '#6b3a34', cx - 17, y - 82, 34, 82, 3); else { disc(g, '#fff3d8', cx, y - 74, 9, 10); poly(g, '#fff3d8', cx - 15, y - 18, cx - 11, y - 60, cx + 11, y - 60, cx + 15, y - 18); box(g, '#f1dcb2', cx - 19, y - 20, 38, 20); } }
  for (let i = 0; i < 32; i++) box(g, '#fff6e2', x - 312 + i * 20, y - 266, 9, 20, 3); box(g, '#fff8e8', x - 322, y - 272, 644, 8, 3);
}
function buggyHamerschlag(g, x, y) { // Hamerschlag Hall: great arch below, round colonnaded tower above
  if (!inView(g, x - 180, 360)) return;
  for (const [w, h] of [[300, 190], [220, 214]]) box(g, lin(g, x - w / 2, 0, x + w / 2, 0, ...BUGGY_BRICK), x - w / 2, y - h, w, h);
  poly(g, '#fff6e2', x - 128, y - 214, x, y - 262, x + 128, y - 214); poly(g, '#e6cb9e', x - 100, y - 218, x, y - 252, x + 100, y - 218);
  g.fillStyle = '#fff6e2'; g.beginPath(); g.arc(x, y - 100, 66, Math.PI, 0); g.lineTo(x + 66, y); g.lineTo(x - 66, y); g.fill(); g.fillStyle = lin(g, 0, y - 160, 0, y, '#a9d4ee', '#53739b'); g.beginPath(); g.arc(x, y - 98, 54, Math.PI, 0); g.lineTo(x + 54, y); g.lineTo(x - 54, y); g.fill(); for (let i = -2; i < 3; i++) box(g, '#fff6e2', x + i * 20 - 1.5, y - 152 + Math.abs(i) * 8, 3, 152); box(g, '#fff6e2', x - 54, y - 70, 108, 4);
  buggyWindows(g, x - 146, y - 26, 64, 2, 16, 90, 1); buggyWindows(g, x + 82, y - 26, 64, 2, 16, 90, 1);
  box(g, lin(g, x - 56, 0, x + 56, 0, '#cba878', '#fff0cf'), x - 54, y - 296, 108, 60); box(g, '#fff6e2', x - 62, y - 302, 124, 9, 2);
  box(g, 'rgba(80,60,90,.55)', x - 44, y - 384, 88, 84); for (let i = 0; i < 7; i++) { const a = (i + 0.5) / 7 * Math.PI, cx = x - Math.cos(a) * 46; box(g, lin(g, cx - 5, 0, cx + 5, 0, '#d9bf98', '#fffaf0'), cx - 5, y - 384, 10, 84); }
  box(g, '#fff6e2', x - 58, y - 396, 116, 14, 3); g.fillStyle = lin(g, x - 40, 0, x + 40, 0, '#4f9483', '#9ad6bf'); g.beginPath(); g.ellipse(x, y - 396, 44, 28, 0, Math.PI, 0); g.fill(); box(g, '#e6cb9e', x - 12, y - 452, 24, 32, 3); box(g, '#fff6e2', x - 15, y - 456, 30, 7, 2);
}
function buggyScaife(g, x, y) { // the new Scaife Hall: brick and glass, five storeys, a rounded prow
  if (!inView(g, x - 260, 520)) return;
  box(g, lin(g, x - 230, 0, x + 60, 0, '#cfae82', '#f3dfb8'), x - 230, y - 262, 300, 262); for (let f = 0; f < 5; f++) for (let i = 0; i < 9; i++) if ((i * 7 + f * 3) % 5) box(g, lin(g, 0, y - 246 + f * 50, 0, y - 212 + f * 50, '#bfe4f7', '#6a93bb'), x - 218 + i * 32, y - 246 + f * 50, 21, 33, 2);
  g.fillStyle = lin(g, x + 60, 0, x + 240, 0, '#7fb0d2', '#d9f3ff', '#8fc0de'); g.beginPath(); g.moveTo(x + 60, y); g.lineTo(x + 60, y - 284); g.lineTo(x + 170, y - 284); g.quadraticCurveTo(x + 238, y - 284, x + 238, y - 222); g.lineTo(x + 238, y); g.fill();
  for (let f = 1; f < 6; f++) box(g, '#fff6e2', x + 60, y - 284 + f * 50, 178, 5); for (let i = 1; i < 9; i++) box(g, 'rgba(255,255,255,.65)', x + 60 + i * 20, y - 280 + (i > 6 ? (i - 6) * 14 : 0), 2.4, 280);
  box(g, '#fff6e2', x - 236, y - 270, 306, 9, 2); box(g, '#5a6f86', x - 170, y - 292, 120, 23, 3); buggyLettering(g, 'SCAIFE HALL', x - 78, y - 6, 19, '#8a5a3c');
}
function buggyHunt(g, x, y) { // Hunt Library: aluminium fins and glass
  if (!inView(g, x - 200, 400)) return;
  box(g, lin(g, 0, y - 230, 0, y, '#bfe4f7', '#6f9cc4'), x - 180, y - 226, 360, 200); for (let i = 0; i <= 24; i++) box(g, lin(g, 0, y - 230, 0, y, '#ffffff', '#c3cede'), x - 182 + i * 15, y - 230, 4, 206); for (let i = 1; i < 4; i++) box(g, 'rgba(255,255,255,.8)', x - 180, y - 230 + i * 50, 360, 4); box(g, '#eef3f9', x - 190, y - 240, 380, 14, 3); box(g, '#7f8ea6', x - 150, y - 26, 300, 26);
}
function buggyPhipps(g, x, y, s) { // Phipps Conservatory: ranks of white-ribbed glass vaults around the Palm Court
  g.save(); g.translate(x, y); g.scale(s, s);
  const vault = (cx, w, h, base, n, dome) => {
    const path = () => { g.beginPath(); g.moveTo(cx - w / 2, base); g.lineTo(cx - w / 2, base - h * 0.42); g.bezierCurveTo(cx - w / 2, base - h * 0.86, cx - w * 0.2, base - h, cx, base - h); g.bezierCurveTo(cx + w * 0.2, base - h, cx + w / 2, base - h * 0.86, cx + w / 2, base - h * 0.42); g.lineTo(cx + w / 2, base); g.closePath(); };
    path(); g.fillStyle = lin(g, cx - w / 2, base - h, cx + w / 2, base, '#a5d8d8', '#e6fbf6', '#8cc7c4'); g.fill(); g.save(); g.clip();
    const r = seeded(Math.round(cx + 900)); for (let i = 0; i < w / 14; i++) { const px = cx - w / 2 + r() * w, ph = 24 + r() * h * 0.45; g.globalAlpha = 0.55; for (let k = 0; k < 5; k++) line(g, ['#3f8f55', '#5fb06a', '#2f7a58'][i % 3], 4, px, base, px + (k - 2) * 5, base - ph * 0.7, px + (k - 2) * 14, base - ph + Math.abs(k - 2) * 7); g.globalAlpha = 1; } // palms inside
    g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.moveTo(cx + w * 0.12, base - h); g.lineTo(cx + w * 0.3, base - h); g.lineTo(cx + w * 0.1, base); g.lineTo(cx - w * 0.06, base); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.92)'; g.lineWidth = 3; for (let i = 1; i < n; i++) { const u = i / n * 2 - 1; g.beginPath(); g.moveTo(cx + u * w / 2, base); g.lineTo(cx + u * w / 2, base - h * 0.4); g.quadraticCurveTo(cx + u * w / 2, base - h * 0.85, cx + u * w * 0.12, base - h); g.stroke(); } for (let i = 1; i < 5; i++) line(g, 'rgba(255,255,255,.7)', 2.2, cx - w, base - h * i * 0.2, cx + w, base - h * i * 0.2); g.restore();
    path(); g.strokeStyle = '#ffffff'; g.lineWidth = 5; g.stroke();
    if (dome) { g.fillStyle = lin(g, cx - 30, 0, cx + 30, 0, '#9ad2d0', '#f2fffb'); g.beginPath(); g.arc(cx, base - h, 26, Math.PI, 0); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 4; g.stroke(); line(g, '#fff', 4, cx, base - h - 26, cx, base - h - 48); disc(g, '#ffd98a', cx, base - h - 50, 5); }
  };
  vault(-330, 150, 120, -24, 8); vault(330, 150, 120, -24, 8); vault(-205, 170, 160, -24, 9); vault(205, 170, 160, -24, 9); vault(0, 280, 236, -24, 14, true);
  box(g, lin(g, 0, -26, 0, 0, '#f3e2c2', '#cbb18c'), -420, -26, 840, 26, 3);
  g.fillStyle = '#fff8e8'; g.beginPath(); g.arc(0, -66, 34, Math.PI, 0); g.lineTo(34, 0); g.lineTo(-34, 0); g.fill(); g.fillStyle = '#4f8f8a'; g.beginPath(); g.arc(0, -64, 25, Math.PI, 0); g.lineTo(25, 0); g.lineTo(-25, 0); g.fill(); box(g, '#fff', -1.5, -88, 3, 88);
  const r = seeded(9); for (let i = 0; i < 60; i++) { const px = -420 + i * 14.2; if (Math.abs(px) < 44) continue; disc(g, ['#4f9e4c', '#6cb858'][i % 2], px, -6, 13, 11); disc(g, ['#ff7fa8', '#ffd24d', '#ffffff', '#c86adf'][Math.floor(r() * 4)], px + r() * 8, -13 + r() * 6, 3.6); }
  g.restore();
}
function buggyCathedral(g, x, y, s) { // Cathedral of Learning, Pitt's Gothic tower, on the skyline
  if (!inView(g, x - 100 * s, 200 * s)) return;
  g.save(); g.translate(x, y); g.scale(s, s);
  for (const [w, h] of [[150, 90], [112, 170], [82, 250], [58, 306]]) { box(g, lin(g, -w / 2, 0, w / 2, 0, '#9a9ab0', '#d9d2cd'), -w / 2, -h, w, h); for (let i = 0; i <= Math.floor(w / 14); i++) { const px = -w / 2 + i * w / Math.floor(w / 14); poly(g, '#e6ded6', px - 3, -h, px, -h - 15, px + 3, -h); box(g, 'rgba(70,70,110,.18)', px + 3, -h + 6, 3.4, h - 10); } }
  g.restore();
}
function buggyHollowBridge(g, x, y) { // Panther Hollow Bridge: a wide steel arch, a bronze panther at each end
  if (!inView(g, x - 330, 660)) return;
  g.strokeStyle = '#6f8f9c'; for (const [w, dy] of [[11, 0], [6, 24]]) { g.lineWidth = w; g.beginPath(); g.moveTo(x - 210, y + 60); g.quadraticCurveTo(x, y - 150 + dy * 2, x + 210, y + 60); g.stroke(); }
  for (let i = -6; i <= 6; i++) { const px = x + i * 31, u = i / 6.8; line(g, '#6f8f9c', 4, px, y - 70, px, y - 45 + u * u * 92); }
  box(g, lin(g, 0, y - 86, 0, y - 64, '#f1e2c4', '#b9a486'), x - 320, y - 84, 640, 18, 3); for (let i = 0; i < 44; i++) box(g, '#e6d5b4', x - 316 + i * 14.6, y - 98, 6, 15, 2); box(g, '#f7ebd2', x - 322, y - 102, 644, 6, 2);
  for (const m of [-1, 1]) { box(g, lin(g, x + m * 222 - 26, 0, x + m * 222 + 26, 0, '#c9b48e', '#f7e9cc'), x + m * 222 - 26, y - 112, 52, 190, 3); g.save(); g.translate(x + m * 222, y - 112); g.scale(-m * 1.05, 1.05); g.fillStyle = '#4a6a5e'; g.beginPath(); g.moveTo(-24, 0); g.quadraticCurveTo(-28, -16, -14, -18); g.lineTo(8, -20); g.quadraticCurveTo(12, -30, 22, -28); g.quadraticCurveTo(30, -26, 27, -18); g.lineTo(18, -12); g.lineTo(20, 0); g.lineTo(12, 0); g.lineTo(9, -9); g.lineTo(-10, -8); g.lineTo(-12, 0); g.closePath(); g.fill(); g.strokeStyle = '#4a6a5e'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(-23, -8); g.quadraticCurveTo(-38, -10, -36, -24); g.stroke(); g.restore(); }
}
function buggyPlaced(g, x, y, k, fn) { // paint something at another size, keeping the out-of-sight test honest
  const v = g.view; g.save(); g.translate(x, y); g.scale(k, k); if (v) g.view = { ...v, x: (v.x - x) / k, w: v.w / k }; fn(); g.view = v; g.restore();
}
function buggyBush(g, w, y, amp, seed, cols, bottom) { // a rounded band of trees or hedge
  const r = seeded(seed), step = 26;
  cols.forEach((c, k) => { g.fillStyle = c; g.beginPath(); for (let x = -40; x < w + 40; x += step) { const h = r(), q = amp * (0.7 + h * 0.6), px = x + r() * 12, cy = y - amp * (0.5 - k * 0.24) * (0.6 + h) + k * 5; if (!inView(g, px - q, q * 2)) continue; g.moveTo(px + q, cy); g.arc(px + (k ? 6 : 0), cy, q * (1 - k * 0.27), 0, TAU); } g.fill(); });
  if (bottom) box(g, lin(g, 0, y, 0, bottom, cols[0], cols[0]), 0, y, w, bottom - y);
}

// --- Side-on scenery: streamed layers -----------------------------------------------
function buggySky(g, w) {
  g.fillStyle = lin(g, 0, 0, 0, 660, '#3f9fe0', '#7cc6ef', '#c4e8f4', '#fff0d8'); g.fillRect(0, 0, w, H);
  skyGlow(g, 1290, 150, 620, '#fff3c4', 0.95); disc(g, '#fffbe8', 1290, 150, 52); glow(g, 1290, 150, 130, '#fffbe0', 0.8);
  for (const [x, y, ww, h, a] of [[320, 120, 420, 20, 0.5], [820, 70, 520, 16, 0.4], [1150, 300, 480, 16, 0.4], [180, 330, 380, 14, 0.45]]) streakCloud(g, x, y, ww, h, '#ffffff', a);
}
function buggyFarPaint(leg) {
  return (g, w) => {
    const r = seeded(leg === 'front' ? 5 : 8);
    for (let x = 140; x < w; x += 330 + r() * 160) { const s = 0.7 + r() * 0.6, y = 170 + r() * 190; if (inView(g, x - 200, 400)) cumulus(g, x, y, s, '#ffffff', '#d3e6f6', Math.round(x)); }
    for (let x = 80; x < w; x += 34 + r() * 40) { const bh = 40 + r() * 90, bw = 26 + r() * 26; if (inView(g, x, bw)) box(g, lin(g, x, 0, x + bw, 0, '#a9b8cf', '#d2dbe4'), x, 500 - bh, bw, bh + 60); }
    buggyCathedral(g, leg === 'front' ? w - 560 : 1180, 500, 1.05);
    const hill = ridge(470, 26, 21, 2); hillPath(g, hill, w, 760); g.fillStyle = lin(g, 0, 430, 0, 600, '#8fc0a6', '#7fb98a'); g.fill();
    haze(g, w, 0, 780, [0, 'rgba(207,233,245,.12)'], [0.6, 'rgba(207,233,245,.5)'], [1, 'rgba(207,233,245,.7)']);
  };
}
function buggyCampusPaint(leg) {
  return (g, w) => {
    const y = 524, at = c => c * 0.24 + W / 2, put = (c, fn, dy = 0, k = 1.22) => buggyPlaced(g, at(c), y + dy, k, fn);
    buggyBush(g, w, 500, 46, 3, ['#5f9f6c', '#7fb878', '#a6d18a'], 0);
    if (leg === 'front') {
      put(500, () => buggyMorrison(g, 0, 0)); put(500, () => buggyHall(g, 372, 0, 280, 180, { bays: 6 })); put(5000, () => buggyFineArts(g, 0, 0));
      put(9000, () => buggyHollowBridge(g, 0, -50));
    } else {
      put(300, () => buggyScaife(g, 0, 0)); put(3100, () => buggyHamerschlag(g, 0, 0), -34); put(4000, () => buggyHall(g, 0, 0, 540, 204, { bays: 12, floors: 3 })); put(6900, () => buggyHall(g, 0, 0, 480, 190, { bays: 11, floors: 3 }));
      put(9900, () => buggyHunt(g, 0, 0)); put(12500, () => buggyFineArts(g, 0, 0));
    }
    haze(g, w, 60, 640, [0, 'rgba(214,236,245,.24)'], [0.7, 'rgba(222,238,236,.3)'], [1, 'rgba(210,235,205,.5)']);
    const r = seeded(17); for (let x = 30; x < w; x += 120 + r() * 210) { const s = 0.8 + r() * 0.45, k = Math.floor(r() * 5); if (inView(g, x - 80, 160)) buggyTree(g, x, y + 16, s, k, Math.round(x)); }
    buggyBush(g, w, 552, 24, 6, ['#5a9a52', '#7dbb5c', '#aad973'], 1000);
  };
}
function buggyMidPaint(g, w) { // lamp posts with carnival banners, blossom, tents
  const r = seeded(33); buggyBush(g, w, 590, 26, 12, ['#4a8f48', '#6cb24f', '#a0d566'], 1040);
  for (let x = 60, i = 0; x < w; x += 330 + r() * 420, i++) {
    const q = r(), s = 1.45 + r() * 0.7; if (!inView(g, x - 190, 380)) continue;
    if (i % 5 === 2) { // striped carnival tent
      const c = ['#e2203f', '#3f8fd0', '#ffb347'][Math.floor(q * 3)]; g.save(); g.translate(x, 596); g.scale(1.3, 1.3); box(g, '#fff8ec', -78, -78, 156, 78); for (let k = 0; k < 4; k++) box(g, c, -78 + k * 40, -78, 20, 78); poly(g, '#fff8ec', -96, -74, 0, -158, 96, -74); for (const k of [-1, 0, 1]) poly(g, c, k * 62 - 15, -74, 0, -158, k * 62 + 15, -74); for (let k = 0; k < 12; k++) { g.fillStyle = k % 2 ? c : '#fff8ec'; g.beginPath(); g.arc(-88 + k * 16, -74, 8, 0, Math.PI); g.fill(); } line(g, '#8a5a32', 3, 0, -156, 0, -184); poly(g, '#ffd24d', 0, -184, 26, -176, 0, -168); g.fillStyle = 'rgba(60,20,60,.18)'; g.fillRect(-96, -74, 50, 74); g.restore();
    } else buggyTree(g, x, 600, s, Math.floor(q * 4.4), i + 3);
  }
  for (let x = 150; x < w; x += 420) if (inView(g, x - 60, 120)) { g.save(); g.translate(0, -178); box(g, lin(g, x - 4, 0, x + 4, 0, '#2b3a44', '#5f7a80'), x - 4, 520, 8, 250, 3); g.strokeStyle = '#3f5560'; g.lineWidth = 5; g.beginPath(); g.moveTo(x, 526); g.quadraticCurveTo(x, 500, x + 20, 502); g.stroke(); disc(g, '#fffbe8', x + 26, 508, 12, 10); const c = Math.floor(x / 420) % 2 ? '#c41230' : '#1f7f66'; box(g, c, x - 46, 552, 40, 92, 3); box(g, tartanFill(g), x - 46, 624, 40, 16); buggyLettering(g, 'CMU', x - 26, 586, 17, '#fff'); paw(g, x - 26, 606, 0.6, '#ffe07a'); g.restore(); }
}
// The road itself, painted in world coordinates with a window that follows the hill
function buggyRoadPaint(L, leg) {
  return g => {
    const v = g.view, x0 = Math.max(-40, v.x - 40), x1 = v.x + v.w + 40, Y = L.y, step = 24;
    const band = (a, b, fill) => { g.fillStyle = fill; g.beginPath(); for (let x = x0; x <= x1 + step; x += step) g.lineTo(x, Y(x) + a); for (let x = x1 + step; x >= x0 - step; x -= step) g.lineTo(x, Y(x) + b); g.closePath(); g.fill(); };
    const every = (gap, seed, fn) => { for (let i = Math.floor(x0 / gap) - 1; i * gap < x1 + gap; i++) { if (i < 0) continue; const r = seeded(i * 97 + seed); fn(i * gap + r() * gap * 0.7, r, i); } };
    band(-230, 1200, '#79bd52'); every(26, 1, (x, r) => disc(g, ['#8fce5f', '#6cb24b', '#a5da6e'][Math.floor(r() * 3)], x, Y(x) - 226 + r() * 8, 22 + r() * 16, 9 + r() * 8));
    band(-222, -174, '#8ccb5c'); every(19, 2, (x, r) => line(g, r() > 0.5 ? '#6cb24b' : '#b4e27c', 2.4, x, Y(x) - 182 - r() * 34, x + r() * 6 - 3, Y(x) - 194 - r() * 34)); every(74, 3, (x, r) => { const yy = Y(x) - 184 - r() * 30; disc(g, ['#ffffff', '#ffd84d', '#ff9fc0'][Math.floor(r() * 3)], x, yy, 4); disc(g, '#f2a43a', x, yy, 1.6); });
    band(-180, -154, '#ddd5cf'); band(-180, -175, '#f3ece4'); every(64, 4, x => line(g, 'rgba(120,100,120,.3)', 2, x, Y(x) - 179, x - 8, Y(x) - 155));
    band(-155, -145, '#f8f2e6'); band(-147, -141, '#a59eb0');
    // asphalt, with lanes, patches, tar seams and fallen petals
    band(-142, 50, '#8d8a9b'); band(-142, -100, 'rgba(60,50,90,.12)'); band(10, 50, 'rgba(255,245,225,.1)');
    every(230, 5, (x, r) => { const yy = -112 + r() * 130, w = 60 + r() * 90; g.fillStyle = r() > 0.5 ? 'rgba(60,54,84,.14)' : 'rgba(255,250,240,.1)'; g.beginPath(); g.moveTo(x, Y(x) + yy); g.lineTo(x + w, Y(x + w) + yy); g.lineTo(x + w - 14, Y(x + w) + yy + 26); g.lineTo(x - 14, Y(x) + yy + 26); g.fill(); });
    every(150, 6, (x, r) => { let px = x, py = -124 + r() * 145; g.strokeStyle = 'rgba(56,48,78,.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(px, Y(px) + py); for (let i = 0; i < 5; i++) { px += 16 + r() * 18; py += (r() - 0.5) * 18; g.lineTo(px, Y(px) + py); } g.stroke(); });
    for (const yy of [-88, -32]) every(120, 7, (x, r, i) => { const a = i * 120; if (leg.hills.some(h => a > h[0] - 60 && a < h[0] + 430)) return; g.fillStyle = 'rgba(255,250,235,.85)'; g.beginPath(); g.moveTo(a, Y(a) + yy); g.lineTo(a + 62, Y(a + 62) + yy); g.lineTo(a + 60, Y(a + 62) + yy + 5); g.lineTo(a - 2, Y(a) + yy + 5); g.fill(); });
    every(13, 8, (x, r) => { const near = r(), yy = near < 0.5 ? -140 + Math.pow(r(), 2) * 46 : 48 - Math.pow(r(), 2) * 44; g.globalAlpha = 0.8; disc(g, r() > 0.4 ? '#ffd3e2' : '#ffffff', x, Y(x) + yy, 3, 1.7, r() * 3); g.globalAlpha = 1; });
    band(50, 58, '#f8f2e6'); band(57, 66, '#aaa2ac');
    // paint on the road where one pusher hands over to the next
    for (const [hx, name] of leg.hills) { if (!inView(g, hx - 200, 700)) continue; if (hx > leg.start || name === 'HILL 1') { const c = (a, b) => { g.fillStyle = b; g.beginPath(); g.moveTo(a + 48, Y(a + 48) - 142); g.lineTo(a + 70, Y(a + 70) - 142); g.lineTo(a + 4, Y(a + 4) + 50); g.lineTo(a - 22, Y(a - 22) + 50); g.fill(); }; c(hx, '#fff8e8'); c(hx + 34, 'rgba(255,248,232,.55)'); } g.save(); g.translate(hx + 240, Y(hx + 240) - 6); g.transform(1, -L.slope(hx + 240), -0.36, 0.72, 0, 0); buggyLettering(g, name, 0, 0, 108, 'rgba(255,250,235,.88)'); g.restore(); }
    if (leg === BUGGY_LEGS.back && inView(g, leg.end - 60, 200)) for (let k = 0; k < 3; k++) for (let j = 0; j < 9; j++) { const a = leg.end + k * 22, yy = -142 + j * 21.4, q = 48 - j * 7.8; g.fillStyle = (k + j) % 2 ? '#fffdf6' : '#2b2438'; g.beginPath(); g.moveTo(a + q, Y(a) + yy); g.lineTo(a + q + 22, Y(a) + yy); g.lineTo(a + q + 14.2, Y(a) + yy + 21.4); g.lineTo(a + q - 7.8, Y(a) + yy + 21.4); g.fill(); }
    // Flagstaff Hill side: the grass we are standing on
    band(66, 1200, '#86c952'); for (let k = 0; k < 9; k++) band(82 + k * 20 + k * k * 1.4, 1200, 'rgba(34,112,58,.085)'); band(66, 74, '#b2e476');
    every(15, 9, (x, r) => { const yy = Y(x) + 72 + Math.pow(r(), 1.5) * 300; line(g, ['#4f9a3e', '#96d25e', '#5da845'][Math.floor(r() * 3)], 3, x, yy, x + r() * 8 - 4, yy - 13 - r() * 9); });
    every(105, 10, (x, r) => { const yy = Y(x) + 96 + r() * 170, c = ['#ffffff', '#ffd84d', '#ffffff', '#ffb3cc'][Math.floor(r() * 4)]; for (let i = 0; i < 6; i++) disc(g, c, x + Math.cos(i * 1.047) * 6, yy + Math.sin(i * 1.047) * 4.4, 4.2, 3.2); disc(g, '#f2a43a', x, yy, 3.6, 3); });
  };
}
function buggyOverPaint(g, w) { // close to the camera: blossom overhead
  for (let k0 = 0, x = 260; x < w; k0++) {
    const r = seeded(k0 * 53 + 44), n = 5 + Math.floor(r() * 3), dir = r() > 0.5 ? 1 : -1, len = 260 + r() * 140, pts = [[x, -20], [x + dir * len * 0.35, 40], [x + dir * len * 0.7, 74 + r() * 24], [x + dir * len, 82 + r() * 30]], next = x + 1000 + r() * 800;
    if (inView(g, x - 480, 960)) {
      g.strokeStyle = '#4d3340'; g.lineCap = 'round'; for (let i = 0; i < 3; i++) { g.lineWidth = 15 - i * 5; g.beginPath(); g.moveTo(...pts[i]); g.lineTo(...pts[i + 1]); g.stroke(); }
      for (let i = 0; i < n * 13; i++) { const u = r() * 3, k = Math.min(2, Math.floor(u)), f = u - k, bx = pts[k][0] + (pts[k + 1][0] - pts[k][0]) * f + (i * 37 % 70) - 35, by = pts[k][1] + (pts[k + 1][1] - pts[k][1]) * f + (i * 53 % 56) - 26, z = 9 + i % 4 * 2; for (let q = 0; q < 5; q++) disc(g, i % 3 ? '#ffb3cd' : '#ffe0ea', bx + Math.cos(q * 1.257 + i) * z * 0.7, by + Math.sin(q * 1.257 + i) * z * 0.7, z * 0.62); disc(g, '#e0567f', bx, by, z * 0.26); }
    }
    x = next;
  }
}
function buggyForePaint(g, w) { // and the meadow at our feet
  for (let i = 0, x = -20; x < w; x += 15, i++) if (inView(g, x, 40)) { const h = 24 + buggyHash(i) * 46; g.fillStyle = ['#2f7a3a', '#3f9142', '#26663a'][i * 7 % 3]; g.beginPath(); g.moveTo(x - 7, 970); g.quadraticCurveTo(x, 960 - h * 0.5, x + 10 + buggyHash(i * 3) * 14, 960 - h); g.quadraticCurveTo(x + 9, 960 - h * 0.4, x + 9, 970); g.fill(); }
}
function buggyMakeStreams() {
  const B = buggy, scale = Math.min(renderScale, 1.25);
  buggyFreeView(); B.scale = scale;
  if (B.view === 'roll') { B.streams = { sky: makeStream(W, 0, 520, buggySky, Math.min(1, scale)), pano: makeStream(3500, 0, 520, buggyPanorama, scale) }; return; }
  const L = B.leg, span = f => Math.ceil(W + (L.w - W) * f) + 4;
  const road = makeStream(L.w, 0, 880, null, scale); road.paint = buggyRoadPaint(L, L);
  road.top = i => { let m = 1e9; for (let x = 0; x <= SLICE; x += 64) m = Math.min(m, L.y(i * SLICE + x)); return Math.floor(m) - 280; };
  B.streams = { sky: makeStream(W, 0, 620, buggySky, Math.min(1, scale)), far: makeStream(span(0.06), 40, 520, buggyFarPaint(B.view), scale), campus: makeStream(span(0.24), -60, 680, buggyCampusPaint(B.view), scale), mid: makeStream(span(0.52), 250, 440, buggyMidPaint, scale), road, over: makeStream(span(1.5), -20, 215, buggyOverPaint, Math.min(1, scale)), fore: makeStream(span(1.5), 885, 85, buggyForePaint, Math.min(1, scale)) };
}
function buggyFreeView() { if (buggy.streams) { freeLayers(Object.values(buggy.streams)); buggy.streams = null; } }
function buggyDrawRoad(L, camX, camY) { // like drawStream, but each slice has its own height
  const first = Math.max(0, Math.floor(camX / SLICE)), end = Math.ceil(L.w / SLICE) - 1, last = Math.min(end, Math.floor((camX + W) / SLICE));
  const paint = i => { L.y0 = L.top(i); return paintSlice(L, i); };
  for (let i = first; i <= last; i++) { const c = L.slices.get(i) || paint(i); ctx.drawImage(c, i * SLICE - camX, L.top(i) - camY, c.width / L.scale, c.height / L.scale); }
  for (const i of L.slices.keys()) if (i < first - 1 || i > last + 1) { const c = L.slices.get(i); L.slices.delete(i); if (spare.length < 6) spare.push(c); else freeCanvas(c); }
  if (sliceBudget > 0 && last < end && !L.slices.has(last + 1)) { sliceBudget--; paint(last + 1); }
}

// --- Side-on, live ---------------------------------------------------------------------
function buggyBarrier() { return sprite('buggyBarrier', 176, 92, g => { g.translate(0, 40); for (const m of [-1, 1]) line(g, '#8d95a8', 6, m * 70, 4, m * 70, -58); box(g, '#c41230', -80, -62, 160, 44, 5); box(g, tartanFill(g), -80, -30, 160, 12); box(g, 'rgba(255,255,255,.25)', -80, -62, 160, 8, 4); buggyLettering(g, 'SPRING CARNIVAL', 0, -38, 18, '#fff8e8'); g.strokeStyle = '#eef1f7'; g.lineWidth = 5; roundPath(g, -84, -66, 168, 54, 7); g.stroke(); }); }
function buggyHash(i) { const q = Math.sin(i * 12.9898) * 43758.5453; return q - Math.floor(q); }
function drawBuggyCrowd(camX, camY, t) {
  const B = buggy, L = B.leg, hot = x => Math.max(0.42, 1 - Math.abs(x - L.start) / 1700, ...L.hills.map(h => 1 - Math.abs(x - h[0]) / 1300), B.view === 'back' ? 1.2 - Math.abs(x - L.end) / 2300 : 0);
  for (let row = 0; row < 2; row++) for (let i = Math.floor(camX / 62) - 2; i < (camX + W) / 62 + 2; i++) {
    const h = buggyHash(i * 2 + row + 7), x = i * 62 + row * 31 + h * 20; if (buggyHash(i * 3 + row) > hot(x) - row * 0.05) continue;
    const near = Math.max(0, 1 - Math.abs(x - B.x) / 520), who = (((i * 7 + row * 5 + Math.floor(buggyHash(i * 5 + row) * 3)) % 16) + 16) % 16, beat = t * (0.13 + h * 0.06) + h * 9, up = Math.sin(beat) > 0.35 - near * 0.7 - (B.cheer > 0 ? 0.4 : 0), s = 0.72 + row * 0.07;
    const y = L.y(x) - camY - 192 + row * 22, hop = up && !reducedMotion ? Math.abs(Math.sin(beat * 2)) * (4 + near * 11) : 0;
    putSprite(ctx, buggyFan(who, up), x - camX, y - 128 * s + 3 - hop, s);
  }
  const bar = buggyBarrier(); for (let i = Math.floor(camX / 172) - 1; i < (camX + W) / 172 + 1; i++) { const x = i * 172 + 86; if (i < 0) continue; ctx.save(); ctx.translate(x - camX, L.y(x) - camY - 162); ctx.transform(1, -L.slope(x), 0, 1, 0, 0); putSprite(ctx, bar, 0, -40); ctx.restore(); }
}
function buggyArch(front, x, y, text, color) { // start and finish arch: far leg and banner first, near leg after the racers have gone under
  ctx.save(); ctx.translate(x, y); const leg = (lx, ly, h) => { box(ctx, lin(ctx, lx - 9, 0, lx + 9, 0, '#c9cede', '#ffffff', '#a9b0c4'), lx - 8, ly - h, 16, h, 5); for (let i = 0; i < 6; i++) box(ctx, color, lx - 8, ly - h + 24 + i * 52, 16, 20); box(ctx, '#5a5468', lx - 22, ly - 9, 44, 13, 4); };
  if (!front) { leg(66, -146, 296); const s = sprite('buggyArch' + text, 300, 130, g => { g.save(); g.transform(1, 0.0, 0, 1, 0, 0); box(g, '#3a1a30', -146, -50, 292, 92, 12); box(g, lin(g, 0, -46, 0, 38, '#ff5a6e', color), -141, -45, 282, 82, 9); for (let k = 0; k < 2; k++) for (let i = 0; i < 24; i++) box(g, (i + k) % 2 ? '#fffdf6' : '#2b2438', -141 + i * 11.75, 18 + k * 9.5, 11.75, 9.5); buggyLettering(g, text, 0, 6, 52, '#fff'); g.restore(); }); putSprite(ctx, s, 18, -420); }
  else { leg(-30, 62, 446); } ctx.restore();
}
function buggySideActor(x, laneY, scale, slope, fn) { ctx.save(); ctx.translate(x, laneY); ctx.rotate(-Math.atan(slope)); ctx.scale(scale, scale); fn(); ctx.restore(); }
function drawBuggySideWorld(t) {
  const B = buggy, L = B.leg, S = B.streams, camX = buggyCamX(), drift = Math.min(150, (L.y(L.start) - B.camY - BUGGY_BASE) * 0.1), run = t;
  drawStream(S.sky, 0);
  ctx.save(); ctx.translate(0, drift * 0.25); drawStream(S.far, -camX * 0.06); ctx.restore();
  ctx.save(); ctx.translate(0, drift * 0.6); drawStream(S.campus, -camX * 0.24); ctx.restore();
  ctx.save(); ctx.translate(0, drift * 0.2); drawStream(S.mid, -camX * 0.52); ctx.restore();
  buggyDrawRoad(S.road, camX, B.camY);
  drawBuggyCrowd(camX, B.camY, t);
  const ground = x => L.y(x) - B.camY;
  // marshals keep an eye on things
  for (let i = 0; i < 9; i++) { const x = 1500 + i * 1500; if (x > camX - 100 && x < camX + W + 100) putSprite(ctx, buggyMarshal(false, Math.sin(t * 0.1 + i) > 0), x - camX, ground(x) - 150 - 128 * 0.84, 0.84); }
  const arch = B.view === 'front' ? [L.start + 172, 'START', '#1f7f66'] : [L.end + 20, 'FINISH', '#c41230'];
  buggyArch(false, arch[0] - camX, ground(arch[0]), arch[1], arch[2]);
  const pusher = (who, x, y, slope, scale, o) => { ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale); footShadow(ctx, 0, 1, 34, 0.25); buggyRunner(ctx, who, o); ctx.restore(); };
  // the next pusher waits at the roadside, ready to go
  L.hills.forEach(([hx, , , who], i) => { if ((B.view === 'back' ? (B.pickedUp ? i > B.hill : true) : i > B.hill)) { const x = hx - 130, sx = x - camX; if (sx < W + 120 && sx > -100) { const go = Math.max(0, Math.min(1, (B.x - x + 420) / 420)); pusher(who, sx - (1 - go) * 0 + go * 30, ground(x) - 4, 0, 0.94, { phase: go > 0.2 ? run * 0.3 : 0.5 + Math.sin(t * 0.08) * 0.12, tired: 0 }); } } });
  // rivals, one lane further away each
  for (const r of [...B.rivals].reverse()) {
    const x = B.x + r.g * 60 * BUGGY_VREF[B.view], sx = x - camX; if (sx < -330 || sx > W + 330) continue;
    const k = r.i ? 0.84 : 0.91, y = ground(x) + r.lane, slope = L.slope(x), beat = Math.sin(r.stride * 0.42), rolling = B.launched || (B.view === 'back' && x < L.hills[0][0]);
    const gap = 8 + Math.abs(beat) * 24; if (!rolling) pusher(5 + r.i, sx - (204 + gap) * k, y + slope * 200, slope, k, { phase: r.stride, reach: gap < 20 ? [58 + gap, -96] : null, effort: true });
    buggySideActor(sx, y, k, slope, () => buggySide(ctx, { ...r, driver: r.kind, t, roll: x / 17, fast: 0.4, bob: Math.sin(t * 0.6 + r.i) * 0.8 }));
  }
  for (const q of B.left) pusher(q.who, q.x - camX, ground(q.x) + 2, 0, 1, { phase: B.phaseRun * 0.5, tired: 0.8, cheer: q.v < 3 });
  // Scotty's own team
  const x = B.x + (B.shove || 0), y = ground(B.x), slope = L.slope(B.x), P = B.pusher, still = B.phase === 'opening' || B.phase === 'count';
  if (P.who !== null) { const j = 1 - Math.pow(1 - P.join, 2), px = B.x - camX - 206 - P.gap - (1 - j) * 150, touching = P.gap < 15 && j > 0.8; pusher(P.who, px, ground(B.x - 206) + 2, slope, 1, { phase: still ? 0.45 + Math.sin(t * 0.07) * 0.08 : B.phaseRun, tired: 0, effort: B.power > 0.5, reach: touching || still ? [60 + P.gap, -96 - slope * 40] : null, cheer: B.phase === 'results' }); }
  buggySideActor(x - camX, y, 1, slope, () => buggySide(ctx, { driver: 'scotty', tartan: true, t, roll: B.x / 17, fast: Math.min(1, B.v / 13) * (still ? 0 : 1), happy: B.power > 0.7 || B.phase === 'photo' || B.phase === 'results', gogglesUp: B.phase === 'opening', bob: still ? 0 : Math.sin(t * 0.7) * 1.1 }));
  buggyArch(true, arch[0] - camX, ground(arch[0]), arch[1], arch[2]);
  drawStream(S.over, -camX * 1.5); drawStream(S.fore, -camX * 1.5);
}

// ============================================================
// THE FREE-ROLL, from behind
// ============================================================
const BUGGY_EYE = { D: 672, back: 2240, up: 1330, road: 1800, far: 210 };
function buggyPanorama(g, w) { // the view turning past: Oakland and the Hollow first, campus once we are round the bend
  const r = seeded(12), y = 400;
  for (let x = 100; x < w; x += 360 + r() * 200) { const cy = 110 + r() * 150, s = 0.7 + r() * 0.6; if (inView(g, x - 200, 400)) cumulus(g, x, cy, s, '#ffffff', '#d3e6f6', Math.round(x)); }
  for (let x = 700; x < 2300; x += 30 + r() * 34) { const bh = 24 + r() * 74, bw = 24 + r() * 22; if (inView(g, x, bw)) box(g, lin(g, x, 0, x + bw, 0, '#a9b8cf', '#d2dbe4'), x, y - 30 - bh, bw, bh + 40); }
  buggyCathedral(g, 1560, y, 0.92);
  const hill = ridge(y - 46, 24, 31, 2); hillPath(g, hill, w, 640); g.fillStyle = lin(g, 0, y - 80, 0, y + 40, '#93c3a4', '#7fb98a'); g.fill();
  haze(g, w, 0, 480, [0, 'rgba(207,233,245,.1)'], [0.7, 'rgba(207,233,245,.4)'], [1, 'rgba(207,233,245,.6)']);
  buggyPlaced(g, 600, y + 24, 0.72, () => buggyHollowBridge(g, 0, 0));
  buggyPlaced(g, 2560, y + 14, 0.72, () => { buggyHall(g, 110, 0, 640, 200, { bays: 14, floors: 3 }); buggyHamerschlag(g, 40, 0); });
  g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(214,236,245,.3)'; g.fillRect(2200, 0, 1400, 460); g.restore();
  for (let x = 0; x < w; x += 44 + r() * 50) { const s = 0.5 + r() * 0.34, k = Math.floor(r() * 5); if (inView(g, x - 60, 120)) buggyTree(g, x, y + 20, s, k, Math.round(x)); }
  buggyBush(g, w, y + 24, 19, 4, ['#5a9a52', '#7dbb5c', '#aad973'], 640);
}
const BUGGY_ROADSIDE = { // sprite, units per pixel
  tree: k => [sprite('buggyTree' + k, 300, 330, g => { g.translate(0, 160); disc(g, 'rgba(30,70,40,.25)', 0, 0, 80, 12); buggyTree(g, 0, 0, 2.25, k, k + 5); }), 9.5],
  crowd: (k, up) => [sprite('buggyCrowd' + k + (up ? 'u' : 'd'), 470, 270, g => { g.translate(0, 128); for (let i = 0; i < 5; i++) { const s = buggyFan((k * 5 + i * 3) % 16, (i + (up ? 1 : 0)) % 2 === 0); g.drawImage(s.c, -190 + i * 92 - s.w / 2, -128 - s.h / 2 - (i % 2) * 7, s.w, s.h); } const b = buggyBarrier(); for (const m of [-1, 0, 1]) g.drawImage(b.c, m * 158 - 88, -78, 176, 92); }), 4.6],
  bales: () => [sprite('buggyBales', 330, 150, g => { g.translate(0, 70); for (const [x, y] of [[-82, 0], [82, 0], [0, -58]]) buggyBale(g, x, y, 1.05); }), 3.6],
  chevron: () => [sprite('buggyChevron', 220, 200, g => { g.translate(0, 96); for (const m of [-1, 1]) box(g, '#6b5a50', m * 66 - 5, -80, 10, 80); box(g, '#fff8e8', -104, -188, 208, 112, 10); box(g, '#c41230', -97, -181, 194, 98, 7); for (let i = 0; i < 3; i++) poly(g, '#fff8e8', -82 + i * 58, -172, -52 + i * 58, -172, -22 + i * 58, -132, -52 + i * 58, -92, -82 + i * 58, -92, -52 + i * 58, -132); }), 5.4],
  lamp: k => [sprite('buggyLamp' + k, 150, 330, g => { g.translate(0, 160); box(g, lin(g, -5, 0, 5, 0, '#2b3a44', '#6f8a90'), -5, -290, 10, 290, 3); g.strokeStyle = '#3f5560'; g.lineWidth = 6; g.beginPath(); g.moveTo(0, -286); const m = k ? 1 : -1; g.quadraticCurveTo(0, -314, m * 24, -312); g.stroke(); disc(g, '#fffbe8', m * 32, -304, 15, 12); g.translate(-m * 33, 0); box(g, k ? '#c41230' : '#1f7f66', -25, -256, 50, 112, 3); box(g, tartanFill(g), -25, -166, 50, 18); buggyLettering(g, 'CMU', 0, -214, 21, '#fff'); paw(g, 0, -190, 0.75, '#ffe07a'); }), 8.6],
  tent: k => [sprite('buggyTent' + k, 260, 230, g => { const c = ['#e2203f', '#3f8fd0', '#ffb347'][k]; g.translate(0, 108); disc(g, 'rgba(30,70,40,.25)', 0, 0, 110, 10); box(g, '#fff8ec', -96, -92, 192, 92); for (let i = 0; i < 4; i++) box(g, c, -96 + i * 49, -92, 25, 92); box(g, '#4a2a3a', -26, -66, 52, 66, 4); poly(g, '#fff8ec', -116, -88, 0, -188, 116, -88); for (const i of [-1, 0, 1]) poly(g, c, i * 76 - 18, -88, 0, -188, i * 76 + 18, -88); for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? c : '#fff8ec'; g.beginPath(); g.arc(-107 + i * 19.4, -88, 9.8, 0, Math.PI); g.fill(); } line(g, '#8a5a32', 4, 0, -186, 0, -216); poly(g, '#ffd24d', 0, -216, 30, -206, 0, -196); }), 9],
  marshal: (k, up) => [buggyMarshal(false, up), 4.8], flagger: (k, up) => [buggyMarshal(true, up), 6.4],
  phipps: () => [sprite('buggyPhipps', 900, 330, g => buggyPhipps(g, 0, 160, 1)), 16], scaife: () => [sprite('buggyScaife', 520, 330, g => { g.view = null; buggyScaife(g, 0, 160); }), 13],
  sign: k => [sprite('buggySign' + k, 300, 230, g => { g.translate(0, 110); for (const m of [-1, 1]) box(g, lin(g, m * 92 - 6, 0, m * 92 + 6, 0, '#6b3d2a', '#a8683f'), m * 92 - 6, -120, 12, 120); box(g, '#4d2820', -142, -212, 284, 118, 12); box(g, k ? '#c41230' : '#1f7f66', -136, -206, 272, 106, 9); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 3; roundPath(g, -128, -198, 256, 90, 7); g.stroke(); const q = [['SCHENLEY', 'DRIVE'], ['THE CHUTE', 'BEAR RIGHT'], ['FREW', 'STREET'], ['PHIPPS', 'CONSERVATORY']][k]; buggyLettering(g, q[0], 0, -158, 42, '#fff8e8'); buggyLettering(g, q[1], 0, -121, 31, '#ffe07a'); }), 5.6],
};
function buggyBale(g, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); disc(g, 'rgba(40,20,40,.25)', 0, 0, 80, 9); box(g, '#9a6a22', -76, -60, 152, 62, 9); poly(g, '#ffe9a0', -70, -58, -52, -80, 86, -80, 74, -58); poly(g, '#b9822e', 74, -58, 86, -80, 86, -20, 76, 0); box(g, lin(g, 0, -60, 0, 0, '#f6d36b', '#dba63c'), -74, -58, 149, 58, 7); const r = seeded(6); for (let i = 0; i < 34; i++) { const a = -68 + r() * 130, b = -52 + r() * 46; line(g, r() > 0.5 ? '#fff0b0' : '#c08a2a', 2, a, b, a + 8 + r() * 9, b + (r() - 0.5) * 8); } for (const m of [-34, 34]) line(g, '#c41230', 4.4, m, 0, m, -58, m + 14, -80); g.restore(); }
const BUGGY_THINGS = {
  hole: () => [sprite('buggyHole', 270, 130, g => { g.translate(0, 20); disc(g, '#5f5a72', 0, 0, 116, 33); disc(g, '#b5aebc', -4, 4, 110, 29); disc(g, '#3a3150', 0, 0, 102, 26); disc(g, '#1c152c', 4, 5, 86, 19); line(g, '#5f5a72', 4, -96, -14, -124, -26); line(g, '#5f5a72', 4, 92, 14, 126, 20); g.translate(-96, -4); poly(g, '#ff7a2f', -20, 0, -4, -56, 4, -56, 20, 0); poly(g, '#fff8e8', -14, -20, -9, -37, 9, -37, 14, -20); box(g, '#d85a18', -26, -4, 52, 9, 3); }), 2.9, 20],
  bale: () => [sprite('buggyOneBale', 190, 110, g => buggyBale(g, 0, 44, 1)), 3.7, 44],
  squirrel: (o, t) => [sprite('buggySquirrel' + (Math.floor(t / 5) % 2), 150, 120, g => { const k = Math.floor(t / 5) % 2; g.translate(0, 52); disc(g, 'rgba(30,20,40,.3)', 0, 0, 46, 7); g.lineWidth = 7; g.strokeStyle = '#fff6df'; const tail = () => { g.beginPath(); g.moveTo(-20, -14); g.bezierCurveTo(-64, -6, -70, -62, -44, -86 + k * 6); g.bezierCurveTo(-22, -100, -12, -74, -28, -66); g.bezierCurveTo(-42, -56, -30, -34, -14, -34); g.closePath(); }; tail(); g.stroke(); g.fillStyle = lin(g, -60, 0, -14, 0, '#8f4a1e', '#d9843c'); g.fill(); for (const [x, m] of [[-14, 1], [18, -1]]) line(g, '#8f4a1e', 8, x, -12, x + (k ? 12 : -10) * m, -2); disc(g, '#fff6df', 0, -22, 31, 19); disc(g, '#c26f2c', 0, -22, 28, 16); disc(g, '#f6d3a2', 6, -15, 17, 8); disc(g, '#fff6df', 30, -42, 19, 18); disc(g, '#c26f2c', 30, -42, 16, 15); poly(g, '#c26f2c', 20, -52, 22, -70, 32, -56); disc(g, '#f6d3a2', 38, -37, 8, 6); disc(g, '#fff', 34, -46, 5.4, 6); disc(g, '#1c1018', 36, -46, 3, 3.8); disc(g, '#3a1a18', 46, -40, 3); disc(g, '#8a5a24', 40, -24, 8, 9); box(g, '#5a3a18', 33, -34, 14, 5, 2); }), 4.6, 52],
  mobot: (o, t) => [sprite('buggyMobot' + (Math.floor(t / 14) % 2), 170, 190, g => { const k = Math.floor(t / 14) % 2; g.translate(0, 86); disc(g, 'rgba(30,20,40,.3)', 0, 0, 70, 9); for (const m of [-1, 1]) { box(g, '#2b2438', m * 54 - 14, -42, 28, 44, 10); box(g, '#6a6380', m * 54 - 14, -30, 28, 4); box(g, '#6a6380', m * 54 - 14, -16, 28, 4); } box(g, '#fff6df', -51, -86, 102, 76, 14); box(g, lin(g, -46, 0, 46, 0, '#5f8fd0', '#a9d4ff'), -46, -81, 92, 66, 10); box(g, '#24486e', -46, -36, 92, 10); for (let i = 0; i < 4; i++) disc(g, k === i % 2 ? '#ffe07a' : '#ff6a5a', -27 + i * 18, -31, 4); buggyLettering(g, 'MOBOT', 0, -44, 23, '#fff'); line(g, '#4c4660', 7, 0, -82, 0, -108); box(g, '#fff6df', -37, -152, 74, 50, 16); box(g, lin(g, 0, -148, 0, -106, '#f7f4ff', '#bfc6dc'), -32, -147, 64, 40, 12); for (const m of [-1, 1]) { disc(g, '#22334e', m * 14, -127, 11.5, 12); disc(g, '#7ff0ff', m * 14 + (k ? 3 : -3), -127, 6); disc(g, '#fff', m * 14 + (k ? 5 : -1), -130, 2.4); } line(g, '#4c4660', 4, 0, -148, 0, -166); disc(g, k ? '#ff4a5a' : '#ffb0b8', 0, -170, 7); }), 3.5, 86],
  gate: o => [sprite('buggyGate' + (o.lit ? 1 : 0), 470, 370, g => { g.translate(0, 170); const n = 22, cols = ['#e2203f', '#ffd24d', '#fff8ec', '#3fae6a']; if (o.lit) for (let i = 0; i < 10; i++) { const a = Math.PI + (i + 0.5) / 10 * Math.PI; line(g, 'rgba(255,240,170,.8)', 8, Math.cos(a) * 190, -90 + Math.sin(a) * 200, Math.cos(a) * 225, -90 + Math.sin(a) * 235); } for (let i = 0; i <= n; i++) { const a = Math.PI * i / n, x = -Math.cos(a) * 172, y = -96 - Math.sin(a) * 178, yy = i === 0 || i === n ? -20 : y; for (const [ox, oy] of [[-9, 6], [10, -5]]) { disc(g, 'rgba(60,10,50,.35)', x + ox + 1, yy + oy + 3, 21, 23); disc(g, rad(g, x + ox + 6, yy + oy - 8, 26, '#ffffff', cols[(i + (ox > 0 ? 1 : 0)) % 4], cols[(i + (ox > 0 ? 1 : 0)) % 4]), x + ox, yy + oy, 20, 22); } } for (const m of [-1, 1]) for (let i = 0; i < 2; i++) { const q = cols[(i + 1) % 4]; disc(g, rad(g, m * 172 + 6, -58 - i * 0 - 8, 26, '#ffffff', q, q), m * 172, -56 + i * 20, 20, 22); } box(g, '#3a1a30', -108, -232, 216, 62, 12); box(g, lin(g, 0, -228, 0, -176, '#ffe88a', '#f2b632'), -103, -227, 206, 52, 9); buggyLettering(g, 'BOOST', 0, -185, 45, '#a50f28'); }), 3.05, 170],
  hoop: o => [sprite('buggyHoop' + (o.lit ? 1 : 0), 250, 250, g => { g.strokeStyle = '#fff6df'; g.lineWidth = 27; g.beginPath(); g.arc(0, 0, 92, 0, TAU); g.stroke(); g.strokeStyle = lin(g, -90, -90, 90, 90, '#fff3b0', '#ffcf3a', '#c9860c', '#ffe48a'); g.lineWidth = 19; g.stroke(); g.setLineDash([26, 46]); g.strokeStyle = '#c41230'; g.lineWidth = 19; g.stroke(); g.setLineDash([]); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 97, Math.PI * 1.1, Math.PI * 1.6); g.stroke(); }), 3.2, 92],
};
function buggyDressTrack(T) { // what stands beside the road, segment by segment
  const side = [], put = (s, kind, x, k = 0) => { if (s >= 0) (side[s] = side[s] || []).push([kind, x, k]); }, r = seeded(61);
  for (let s = 14; s < T.n; s++) {
    const chute = s > T.chute - 16 && s < T.out + 14;
    if (s % 5 === 0) { put(s, 'tree', 2.1 + r() * 2.4, Math.floor(r() * 4.6)); const open = s > T.chute - 74; if (!open || s > T.out + 12) put(s, 'tree', -2.1 - r() * 2.4, Math.floor(r() * 5)); }
    if (s % 9 === 4) { put(s, 'tree', 5 + r() * 5, 3 + Math.floor(r() * 2)); put(s, 'tree', (s > T.chute - 74 && s < T.out + 14 ? -9 : -5) - r() * 5, 3 + Math.floor(r() * 2)); }
    if (s % 24 === 7) put(s, 'lamp', s % 48 === 7 ? (chute ? -2.1 : -1.62) : 1.72, s % 48 === 7 ? 1 : 0);
    if (s % 7 === 0 && (chute || s < 70 || r() > 0.36)) put(s, 'crowd', chute ? -2.24 : -2.06, Math.floor(r() * 4)); if (s % 11 === 3 && r() > 0.4) put(s, 'crowd', 2.06, Math.floor(r() * 4));
    if (s % 61 === 30) put(s, 'tent', (s % 2 ? 3 : -3.1), Math.floor(r() * 3)); if (s % 83 === 20) put(s, 'marshal', 1.66);
    if (chute && s % 2 === 0) put(s, 'bales', -1.46); if (chute && s % 8 === 1) put(s, 'chevron', -1.86);
  }
  for (const [s, x, k] of [[26, 1.92, 0], [T.chute - 70, 1.92, 1], [T.chute - 150, -1.94, 3], [T.out + 26, 1.92, 2]]) { for (let q = s - 9; q < s + 14; q++) if (side[q]) side[q] = side[q].filter(e => e[0] !== 'crowd' || e[1] * x < 0); put(s, 'sign', x, k); }
  put(T.chute - 14, 'flagger', 1.72); put(T.chute + 16, 'phipps', -6.3); put(T.out + 50, 'scaife', -4.6);
  return side;
}
function drawBuggyRollWorld(t) {
  const B = buggy, R = B.roll, T = B.T, E = BUGGY_EYE, S = B.streams, N = E.far, seg = R.z / BUGGY_SEG, kick = Math.min(1, R.boost / 40);
  if (!T.side) T.side = buggyDressTrack(T);
  R.pull = (R.pull || 0) + (kick - (R.pull || 0)) * 0.16; R.kick = (R.kick || 0) + (R.pull - (R.kick || 0)) * 0.16; const D = E.D * (1 - (reducedMotion ? 0 : R.kick * 0.13));
  const camZ = R.z - E.back, base = Math.floor(camZ / BUGGY_SEG), frac = camZ / BUGGY_SEG - base, camY = buggyRoadY(T, Math.max(0, camZ)) + E.up + R.h * 0.12, camX = R.x * E.road * 0.78, hor = 372 + R.dip * 620;
  const inChute = seg > T.chute && seg < T.out;
  R.roll = (R.roll || 0) + ((reducedMotion ? 0 : -buggyCurve(T, R.z + 1500) * 0.0062 - R.vx * 0.5) - (R.roll || 0)) * 0.07;
  ctx.save(); ctx.translate(W / 2, 560); ctx.rotate(R.roll); ctx.scale(1 + Math.abs(R.roll) * 1.75, 1 + Math.abs(R.roll) * 1.75); ctx.translate(-W / 2, -560);
  drawStream(S.sky, 0);
  ctx.save(); ctx.translate(0, hor - 400); drawStream(S.pano, -Math.max(0, Math.min(1890, 90 + R.heading * 1.28))); ctx.restore();
  // project the road ahead
  const X = R.X || (R.X = new Float32Array(N + 1)), Yy = R.Y || (R.Y = new Float32Array(N + 1)), K = R.K || (R.K = new Float32Array(N + 1)), vis = [];
  let ox = buggyCurve(T, camZ) * frac, dx = -ox, // so the bend flows from one segment to the next
    top = H + 400;
  for (let n = 0; n <= N; n++) {
    const z = Math.max(260, (n - frac) * BUGGY_SEG), k = D / z, i = Math.max(0, Math.min(T.n - 1, base + n));
    K[n] = k; X[n] = W / 2 + (ox - camX) * k; Yy[n] = hor + (camY - T.y[i]) * k;
    ox += dx; dx += T.curve[i];
    if (Yy[n] < top) { vis.push(n); top = Yy[n]; } // hidden behind a rise otherwise
  }
  ctx.fillStyle = lin(ctx, 0, hor, 0, H, '#a5d684', '#84c85a', '#6db74a', '#4f9c40'); ctx.fillRect(-90, top - 1, W + 180, H - top + 120);
  const strip = (fill, a, b, pick) => { // quads between a and b (in half-road widths) for the chosen segments
    ctx.fillStyle = fill; ctx.beginPath(); for (let q = 1; q < vis.length; q++) { const m = vis[q - 1], n = vis[q]; if (!pick(base + m, m)) continue; const w0 = E.road * K[m], w1 = E.road * K[n], fa = typeof a === 'function' ? a(base + m) : a, fb = typeof b === 'function' ? b(base + m) : b, ga = typeof a === 'function' ? a(base + n) : a, gb = typeof b === 'function' ? b(base + n) : b; ctx.moveTo(X[m] + fa * w0, Yy[m]); ctx.lineTo(X[n] + ga * w1, Yy[n]); ctx.lineTo(X[n] + gb * w1, Yy[n]); ctx.lineTo(X[m] + fb * w0, Yy[m]); } ctx.fill(); };
  const mod = (a, b) => ((a % b) + b) % b;
  strip('rgba(40,110,40,.16)', -60, 60, s => mod(s, 8) < 4);
  const whole = (a, b, fill) => { ctx.fillStyle = fill; ctx.beginPath(); for (const n of vis) ctx.lineTo(X[n] + a * E.road * K[n], Yy[n]); for (let q = vis.length - 1; q >= 0; q--) { const n = vis[q]; ctx.lineTo(X[n] + b * E.road * K[n], Yy[n]); } ctx.fill(); };
  whole(-1.34, 1.34, '#e4dcd4'); strip('rgba(120,100,120,.22)', -1.34, 1.34, s => mod(s, 3) === 0); // pavements
  whole(-1.13, 1.13, '#fffaf0'); strip('#d5213d', -1.13, 1.13, (s, n) => mod(s, 6) < 3 && s > T.chute - 40 && s < T.out + 12); // painted kerb at the Chute
  whole(-1.06, 1.06, lin(ctx, 0, hor, 0, H, '#aaa6b6', '#8d8a9b', '#7b7789')); strip('rgba(50,42,80,.085)', -1.06, 1.06, s => mod(s, 6) < 3);
  strip('rgba(50,42,76,.16)', -0.62, -0.18, s => mod(s, 57) < 5); strip('rgba(50,42,76,.16)', 0.24, 0.7, s => mod(s + 23, 71) < 6); strip('rgba(255,250,235,.12)', -0.9, 0.9, s => mod(s, 43) === 11);
  strip('#ffd15a', -0.022, -0.006, () => true); strip('#ffd15a', 0.006, 0.022, () => true); strip('rgba(255,250,235,.9)', -0.98, -0.955, () => true); strip('rgba(255,250,235,.9)', 0.955, 0.98, () => true);
  strip('rgba(255,250,235,.8)', -0.5, -0.482, s => mod(s, 8) < 4); strip('rgba(255,250,235,.8)', 0.482, 0.5, s => mod(s, 8) < 4);
  if (seg > T.chute - 90 && seg < T.out) { const L = s => buggyLine(T, s * BUGGY_SEG), on = s => s >= T.chute - 14 && s < T.out, wide = gameMode ? 0.3 : 0.23; ctx.globalAlpha = B.chute.near ? 0.62 : 0.4; strip('#ffd24d', s => L(s) - wide, s => L(s) + wide, on); ctx.globalAlpha = 0.9; strip('#fff6cf', s => L(s) - wide * 0.72, s => L(s) + wide * 0.72, s => on(s) && mod(s - Math.floor(t * 0.2), 7) < 2); ctx.globalAlpha = 1; }
  // haze where the road meets the park
  ctx.fillStyle = lin(ctx, 0, hor - 30, 0, hor + 84, 'rgba(216,238,240,0)', 'rgba(216,238,236,.62)', 'rgba(216,238,236,0)'); ctx.fillRect(-90, hor - 30, W + 180, 114);
  // everything that stands on or beside the road, far to near
  const spot = dz => { const q = Math.max(0, Math.min(N - 1.01, dz / BUGGY_SEG + frac)), n = Math.floor(q), f = q - n, k = D / Math.max(260, dz); const y = Yy[n] + (Yy[n + 1] - Yy[n]) * (k - K[n]) / (K[n + 1] - K[n] || 1), x = X[n] + (X[n + 1] - X[n]) * (k - K[n]) / (K[n + 1] - K[n] || 1); return { x, y, k, n }; };
  const stand = (s, u, foot, x, y, k, lift = 0) => { const z = k * u; ctx.drawImage(s.c, x - s.w * z / 2, y - (s.h / 2 + foot) * z - lift, s.w * z, s.h * z); };
  const live = []; for (const o of T.things) { const dz = o.z - camZ; if (dz > 300 && dz < N * BUGGY_SEG && (!o.gone || (gameMode === 2 && o.gone < 26))) live.push([dz, o]); }
  for (const r of B.rivals) { const dz = r.g * 60 * BUGGY_VREF.roll + E.back; if (dz > 520 && dz < 40000) live.push([dz, r]); }
  live.push([E.back, 'scotty']); live.sort((a, b) => b[0] - a[0]);
  let at = 0;
  const low = []; { let m = H + 400; for (let n = 0; n <= N; n++) { low[n] = m; m = Math.min(m, Yy[n]); } } // the crest line in front of each segment
  const paintLive = ([dz, o]) => {
    const p = spot(dz);
    if (o === 'scotty') {
      const x = p.x + R.x * E.road * p.k, k = p.k * 3, wob = R.spin > 0 ? Math.sin(R.spin * 0.55) * R.spin * 0.012 : 0; R.sx = x; R.sy = p.y;
      disc(ctx, `rgba(24,14,48,${0.34 - Math.min(0.2, R.h / 2200)})`, x, p.y + 2, 118 * k * (1 - R.h / 1500), 17 * k * (1 - R.h / 1500));
      if (R.kick > 0.04 && R.h <= 0) for (const m of [-1, 1]) for (const [w, l, c] of [[13, 150, '#ffd24d'], [6, 110, '#fffbe0']]) { // gold streaks off the wheels
        const f = reducedMotion ? 1 : 0.8 + Math.sin(t * 1.3 + m) * 0.2, x0 = x + m * 98 * k; ctx.globalAlpha = Math.min(1, R.kick * 1.3) * 0.75; poly(ctx, c, x0 - w * k, p.y - 14 * k, x0 + w * k, p.y - 14 * k, x0 + (m * 34 + w * 0.3) * k, p.y + l * f * k, x0 + (m * 34 - w * 0.3) * k, p.y + l * f * k); } ctx.globalAlpha = 1;
      ctx.save(); ctx.translate(x, p.y - R.h * p.k + (R.off && !reducedMotion ? Math.sin(t * 1.9) * 3 : 0)); ctx.rotate(R.lean * 0.13 + wob - R.roll * 0.6); ctx.scale(k * (1 + R.squash * 0.1), k * (1 - R.squash * 0.16)); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      if (R.safe > 0 && !reducedMotion && Math.floor(R.safe / 4) % 2) ctx.globalAlpha = 0.62;
      buggyRear(ctx, { driver: 'scotty', tartan: true, t, steer: Math.max(-1, Math.min(1, R.lean)), roll: R.z / 260, air: R.h > 0 ? Math.sign(-R.vh) : 0 }); ctx.globalAlpha = 1;
      if (gameMode === 2) { const r = 136 + Math.sin(t * 0.1) * 4; ctx.fillStyle = rad(ctx, 0, -74, r, 'rgba(110,165,255,.05)', 'rgba(110,165,255,.12)', 'rgba(70,130,255,.5)'); ctx.beginPath(); ctx.arc(0, -74, r, 0, TAU); ctx.fill(); ctx.strokeStyle = '#e9f4ff'; ctx.lineWidth = 4; ctx.stroke(); }
      ctx.restore(); return;
    }
    if (p.y > low[p.n] + 6) return; // still behind the rise
    if (o.kind === 'clock' || o.kind === 'prof') { const x = p.x + o.rx * E.road * p.k, s = sprite('buggyRival' + o.i, 270, 200, g => { g.translate(0, 90); disc(g, 'rgba(24,14,48,.3)', 0, 2, 118, 15); buggyRear(g, { ...o, driver: o.kind, t: 0 }); }); stand(s, 3, 90, x, p.y, p.k, Math.abs(Math.sin(t * 0.5 + o.i)) * 6 * p.k); if (dz < 16000) { const z = Math.max(20, Math.min(34, 130 * p.k)); label(o.name, x, p.y - 175 * 3 * p.k - 8, z, '#fff', { font: FD, outline: z * 0.28 }); } return; }
    const [s, u, foot] = BUGGY_THINGS[o.kind](o, reducedMotion ? 0 : t), x = p.x + o.x * E.road * p.k, a = Math.min(1, (N * BUGGY_SEG - dz) / 6000); ctx.globalAlpha = a * (o.done && o.kind === 'gate' ? Math.max(0, Math.min(1, (dz - 1100) / 1100)) : 1);
    if (o.gone) { const q = o.gone; ctx.save(); ctx.translate(x + (o.x >= R.x ? 1 : -1) * q * 34, p.y - q * 40 + q * q * 0.9); ctx.rotate(q * 0.2); stand(s, u, foot, 0, 0, p.k); ctx.restore(); }
    else if (o.kind === 'hoop') { const bob = reducedMotion ? 0 : Math.sin(t * 0.08) * 20; disc(ctx, 'rgba(255,214,90,.4)', x, p.y, 300 * p.k, 40 * p.k); glow(ctx, x, p.y - (520 + bob) * p.k, 480 * p.k, '#ffe07a', 0.5); stand(s, u, 0, x, p.y, p.k, (520 + bob) * p.k); }
    else { if (o.kind === 'gate') { ctx.save(); ctx.globalAlpha *= 0.85; ctx.fillStyle = '#ffd24d'; for (let i = 0; i < 3; i++) { const q = spot(dz - 300 - i * 420 + (reducedMotion ? 0 : (t * 22) % 420)), qx = q.x + o.x * E.road * q.k, z = 260 * q.k; poly(ctx, i % 2 ? '#fff6cf' : '#ffd24d', qx - z, q.y, qx, q.y - z * 0.3, qx + z, q.y, qx + z, q.y + z * 0.14, qx, q.y - z * 0.14, qx - z, q.y + z * 0.14); } ctx.restore(); } stand(s, u, foot, x, p.y, p.k); }
    ctx.globalAlpha = 1;
  };
  const cheer = B.cheer > 0 ? 0.5 : 0, sideFar = 125;
  for (let n = Math.min(N - 1, sideFar + 40); n >= 1; n--) {
    while (at < live.length && live[at][0] > (n - frac) * BUGGY_SEG) paintLive(live[at++]);
    const items = T.side[base + n]; if (!items) continue;
    const y = Yy[n], k = K[n], hid = y > low[n] + 4;
    for (const [kind, x, v] of items) {
      const big = kind === 'phipps' || kind === 'scaife'; if (!big && n > sideFar) continue;
      const sx = X[n] + x * E.road * k; if (sx < -1500 * k * 3 - 200 || sx > W + 1500 * k * 3 + 200 || (hid && !big && kind !== 'tree')) continue;
      const up = Math.sin(t * 0.17 + (base + n)) > 0.1 - cheer, [s, u] = BUGGY_ROADSIDE[kind](v, kind === 'flagger' ? n > 24 : up), foot = { tree: 160, crowd: 128, bales: 70, chevron: 96, lamp: 160, tent: 108, marshal: 128, flagger: 128, phipps: 160, scaife: 160, sign: 110 }[kind];
      ctx.globalAlpha = Math.min(1, ((big ? N : sideFar) - n) / 26); stand(s, u, foot, sx, y, k, kind === 'crowd' && up && !reducedMotion ? 60 * k : 0); ctx.globalAlpha = 1;
    }
  }
  while (at < live.length) paintLive(live[at++]);
  ctx.restore();
  drawBuggyRush(t, hor, inChute);
}
function drawBuggyRush(t, hor, inChute) { // petals streaming past, wind lines, a darker edge in the bend
  const R = buggy.roll; if (reducedMotion) return;
  ctx.lineCap = 'round';
  for (let i = 0; i < 46; i++) { const q = buggyHash(i + 3), z = 1 - ((R.z * (0.00016 + q * 0.00005) + buggyHash(i * 7)) % 1), k = 1 / (z * 2.6 + 0.16), x = W / 2 + (buggyHash(i * 3) - 0.5) * 900 * k, y = hor - 20 + (buggyHash(i * 5) - 0.35) * 420 * k; if (x < -30 || x > W + 30 || y < -20 || y > H + 20) continue; ctx.globalAlpha = Math.min(0.85, (1 - z) * 1.5); disc(ctx, i % 3 ? '#ffd3e2' : '#ffffff', x, y, 1.5 * k + 1, 0.9 * k + 0.6, i + t * 0.05); }
  const fast = Math.max(R.kick || 0, R.draft * 0.7); if (fast > 0.05) for (let i = 0; i < 26; i++) { const a = buggyHash(i * 13 + Math.floor(t / 3)) * TAU, d = 560 + buggyHash(i * 3 + Math.floor(t / 3)) * 260, e = d + 120 + fast * 260; ctx.globalAlpha = fast * 0.5; line(ctx, '#ffffff', 3 + buggyHash(i) * 4, W / 2 + Math.cos(a) * d, 500 + Math.sin(a) * d * 0.62, W / 2 + Math.cos(a) * e, 500 + Math.sin(a) * e * 0.62); }
  ctx.globalAlpha = 1; ctx.lineCap = 'butt';
  if (inChute) { ctx.globalAlpha = 0.55; ctx.fillStyle = rad(ctx, W / 2, 520, 1000, [0, 'rgba(80,0,40,0)'], [0.62, 'rgba(80,0,40,0)'], [1, 'rgba(80,0,40,.75)']); ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
}

// ============================================================
// SCREENS — opening, race display, photo finish, results
// ============================================================
const BUGGY_BTN = { go: { x: W / 2 - 330, y: 806, w: 420, h: 92 }, skip: { x: W / 2 + 120, y: 814, w: 210, h: 76 }, quit: { x: W - 176, y: 84, w: 160, h: 52 } };
function buggyKey() { return isTouchUI() ? (gameMode === 2 ? 'UP' : 'JUMP') : 'SPACE'; }
function buggyIn(b, x, y, pad = 14) { return x > b.x - pad && x < b.x + b.w + pad && y > b.y - pad && y < b.y + b.h + pad; }
function buggyButton(b, text, hot, size = 40) { box(ctx, hot ? '#6d0a1c' : 'rgba(20,8,40,.55)', b.x, b.y + 6, b.w, b.h, b.h / 2); box(ctx, hot ? lin(ctx, 0, b.y, 0, b.y + b.h, '#ff5a6e', '#c41230') : 'rgba(26,16,48,.86)', b.x, b.y, b.w, b.h - 2, b.h / 2); if (hot) box(ctx, 'rgba(255,255,255,.3)', b.x + 24, b.y + 7, b.w - 48, 11, 6); label(text, b.x + b.w / 2, b.y + b.h / 2 + size * 0.34, size, '#fff', { font: FD, max: b.w - 36 }); }
function buggyKeycap(x, y, text, w = 0) { const z = Math.max(w, 34 + text.length * 19); box(ctx, '#0f0820', x - z / 2, y - 27, z, 60, 13); box(ctx, lin(ctx, 0, y - 30, 0, y + 24, '#ffffff', '#e6dcf2'), x - z / 2, y - 30, z, 54, 13); label(text, x, y + 9, 33, INK, { font: FD }); return z; }
function buggyMapPath() { // Tech Street, down Schenley Drive, right at the Chute, back up Frew Street
  const p = [[204, 6], [190, 24], [184, 40], [178, 52], [160, 62], [138, 68], [112, 76], [84, 80], [56, 84], [30, 86], [14, 78], [12, 62], [24, 50], [48, 45], [80, 42], [112, 40], [146, 36], [174, 33]]; return p; }
function buggyMapAt(u) { const p = buggyMapPath(), k = Math.max(0, Math.min(0.9999, u)) * (p.length - 1), i = Math.floor(k), f = k - i; return [p[i][0] + (p[i + 1][0] - p[i][0]) * f, p[i][1] + (p[i + 1][1] - p[i][1]) * f]; }
function buggyProgress(lead = 0) {
  const B = buggy, L = B.leg;
  if (B.view === 'front') return 0.21 * Math.max(0, (B.x + lead * 60 * 11 - L.start) / (L.end - L.start));
  if (B.view === 'roll') return 0.21 + 0.44 * Math.min(1, (B.roll.z + lead * 60 * 160) / (B.T.end * BUGGY_SEG));
  return 0.65 + 0.35 * Math.min(1, (B.x + lead * 60 * 11 - L.start) / (L.end - L.start));
}
function buggySplit(u) { // the clock a run just missing gold would show at this point of the course
  const s = [[0, 0], [0.21, 32], [0.65, 86.5], [1, 128]];
  for (let i = 1; i < s.length; i++) if (u <= s[i][0]) return s[i - 1][1] + (s[i][1] - s[i - 1][1]) * (u - s[i - 1][0]) / (s[i][0] - s[i - 1][0]);
  return 128;
}
function buggyPace() { // which medal this race is heading for
  return BUGGY_MEDALS.findIndex(m => BUGGY_MEDALS[0][1] - 1 + buggyTime(buggy.clock) - buggySplit(buggyProgress()) <= m[1]);
}
function drawBuggyHud(t) {
  const B = buggy, time = buggyTime(B.clock);
  panel(16, 12, 300, 62, 31); disc(ctx, '#fff8e8', 50, 44, 19); disc(ctx, RED, 50, 44, 16); disc(ctx, '#fff8e8', 50, 44, 12.5); box(ctx, RED, 46, 18, 8, 7, 2); { const a = time * 0.4 - Math.PI / 2; ctx.lineCap = 'round'; line(ctx, INK, 3, 50, 44, 50 + Math.cos(a) * 9, 44 + Math.sin(a) * 9); ctx.lineCap = 'butt'; }
  label(buggyClockText(time), 86, 57, 38, '#fff', { font: FD, align: 'left' });
  // where everyone is on the course
  const mx = W / 2 - 118, my = 16; panel(W / 2 - 222, 12, 444, 112, 26); ctx.lineJoin = ctx.lineCap = 'round';
  for (const [c, w] of [['rgba(0,0,0,.35)', 15], ['#fff8e8', 10]]) line(ctx, c, w, ...buggyMapPath().flatMap(p => [mx + p[0], my + p[1]]));
  { const pts = []; for (let u = 0; u <= buggyProgress(); u += 0.02) { const q = buggyMapAt(u); pts.push(mx + q[0], my + q[1]); } if (pts.length > 3) line(ctx, RED, 10, ...pts); } ctx.lineJoin = 'miter'; ctx.lineCap = 'butt';
  for (const r of B.rivals) { const q = buggyMapAt(buggyProgress(r.g)); disc(ctx, '#fff', mx + q[0], my + q[1], 9); disc(ctx, r.shell[1], mx + q[0], my + q[1], 6.6); }
  { const q = buggyMapAt(buggyProgress()); drawScottyHead(mx + q[0], my + q[1] - 3, 15); }
  label(B.view === 'front' ? 'HILL ' + (B.hill + 1) : B.view === 'roll' ? (B.roll.z / BUGGY_SEG > B.T.chute - 20 ? 'CHUTE' : 'ROLL') : 'HILL ' + (B.hill + 3), W / 2 - 172, 78, 25, GOLD, { font: FD, max: 88 });
  label(['1st', '2nd', '3rd'][B.place - 1], W / 2 + 166, 74, 40, B.place === 1 ? GOLD : '#fff', { font: FD }); label('of 3', W / 2 + 166, 101, 22, '#d9d0ee');
  const m = buggyPace(); panel(W - 296, 12, 280, 62, 31); disc(ctx, BUGGY_TONES[m][2], W - 262, 43, 21); disc(ctx, lin(ctx, W - 280, 25, W - 244, 61, ...BUGGY_TONES[m]), W - 262, 43, 18.5); paw(ctx, W - 262, 43, 0.74, BUGGY_TONES[m][2]); label(BUGGY_MEDALS[m][0] + ' PACE', W - 134, 54, 31, BUGGY_TONES[m][1], { font: FD, max: 196 });
  const q = BUGGY_BTN.quit, ask = B.skipAsk > 0; box(ctx, ask ? RED : 'rgba(26,16,48,.66)', q.x, q.y, q.w, q.h, 26); label(isTouchUI() ? 'SKIP' : 'S  skip', q.x + q.w / 2, q.y + 36, 27, '#fff');
  if (ask) { panel(W - 556, 146, 540, 62, 26, 'rgba(120,6,30,.94)', '#ffd0d0'); label(isTouchUI() ? 'Tap SKIP again to leave the race' : 'Press S again to leave the race', W - 286, 187, 30, '#fff', { max: 510 }); }
}
function drawBuggyRing(x, y, wait, period, t) { // closes on the pushbar: jump when the rings meet
  const good = buggyWindow()[1], R = 50, r = R + Math.max(0, wait) * 3.1, on = Math.abs(wait) <= good, a = Math.min(1, (period - 4 - wait) / 9);
  if (a <= 0) return;
  ctx.globalAlpha = 0.95 * a; ctx.strokeStyle = 'rgba(40,10,50,.7)'; ctx.lineWidth = 15; ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.stroke(); ctx.strokeStyle = on ? '#8dff9a' : '#ffffff'; ctx.lineWidth = 8; ctx.stroke();
  if (on) glow(ctx, x, y, 120, '#8dff9a', 0.5);
  if (wait > 0) { ctx.strokeStyle = 'rgba(40,10,50,.55)'; ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke(); ctx.strokeStyle = GOLD; ctx.lineWidth = 7; ctx.stroke(); }
  ctx.globalAlpha = 1;
}
function drawBuggyTip() {
  const B = buggy; if (!B.tip || frameCount > B.tipUntil) return;
  const a = Math.min(1, (B.tipUntil - frameCount) / 18), y = 872, key = buggyKey(); ctx.globalAlpha = a;
  const parts = { push: [[key], 'when the rings meet'], sprint: [[key], 'Last hill! Keep the rhythm'], steer: [['\u25C0', '\u25B6'], 'steer', [key], 'hop'], chute: [['\u25B6'], 'Hold right! Stay on the gold line'] }[B.tip];
  ctx.font = '600 38px ' + FB; let w = 0; const size = parts.map(p => { const z = Array.isArray(p) ? p.reduce((s, k) => s + Math.max(64, 34 + k.length * 19) + 10, 0) : ctx.measureText(p).width; w += z + 22; return z; });
  panel(W / 2 - w / 2 - 28, y - 44, w + 34, 90, 45, 'rgba(26,16,48,.88)', GOLD); let x = W / 2 - w / 2;
  parts.forEach((p, i) => { if (Array.isArray(p)) { let kx = x; for (const k of p) { const z = Math.max(64, 34 + k.length * 19); buggyKeycap(kx + z / 2, y + 4, k, 64); kx += z + 10; } } else label(p, x, y + 14, 38, '#fff', { align: 'left' }); x += size[i] + 22; });
  ctx.globalAlpha = 1;
}
function drawBuggyBits() {
  const B = buggy;
  for (const p of B.bits) {
    const a = Math.min(1, p.life / 16); ctx.globalAlpha = a;
    if (p.kind === 'straw') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a + p.life * 0.2); box(ctx, p.color, -13, -2.4, 26, 4.8, 2); ctx.restore(); }
    else if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a + p.life * 0.09); ctx.scale(1, Math.cos(p.life * 0.17 + p.a)); box(ctx, p.color, -8, -5, 16, 10); ctx.restore(); }
    else if (p.kind === 'dust') { ctx.globalAlpha = a * 0.6; disc(ctx, p.color, p.x, p.y, 7 + (p.max - p.life) * 0.5); }
    else { glow(ctx, p.x, p.y, 20, p.color, 0.6); disc(ctx, '#fffbe6', p.x, p.y, 4 * a + 1); }
  }
  ctx.globalAlpha = 1;
  for (const p of B.pops) {
    const age = 62 - p.life, k = Math.min(1, age / 9), s = reducedMotion ? 1 : 0.5 + k * 0.5 + Math.sin(k * Math.PI) * 0.22;
    ctx.save(); ctx.globalAlpha = Math.min(1, p.life / 14); ctx.translate(p.x, p.y - (reducedMotion ? 0 : age * 0.7)); ctx.scale(s, s); ctx.rotate(-0.03); label(p.text, 0, 0, p.size, p.color, { font: FD, outline: p.size * 0.24, max: 1300 }); ctx.restore();
  }
}
function drawBuggyWipe(t) { // a gust of blossom carries us from one stretch to the next
  const w = buggy.wipe; if (!w) return;
  const u = w.t / 46, a = Math.min(1, Math.sin(Math.min(1, Math.max(0, u)) * Math.PI) * 1.9); ctx.globalAlpha = a; box(ctx, lin(ctx, 0, 0, W, H, '#fff3ea', '#ffdbe7', '#fff8ee'), 0, 0, W, H);
  if (!reducedMotion) for (let i = 0; i < 120; i++) { const q = buggyHash(i), x = ((buggyHash(i * 3) * 2.4 - 1.5 + u * (1.7 + q * 0.6)) * W), y = buggyHash(i * 7) * H + Math.sin(u * 7 + i) * 60, z = 14 + q * 34; ctx.save(); ctx.translate(x, y); ctx.rotate(u * 9 * (q - 0.3) + i); ctx.fillStyle = ['#ff9fc0', '#ffc4d8', '#ffffff', '#f77fa9'][i % 4]; ctx.beginPath(); ctx.moveTo(-z, 0); ctx.bezierCurveTo(-z * 0.5, -z * 0.9, z * 0.7, -z * 0.7, z, -z * 0.12); ctx.lineTo(z * 0.8, 0); ctx.lineTo(z, z * 0.12); ctx.bezierCurveTo(z * 0.7, z * 0.7, -z * 0.5, z * 0.9, -z, 0); ctx.fill(); ctx.restore(); }
  ctx.globalAlpha = 1;
}
function drawBuggyOpening(t) {
  const B = buggy, k = reducedMotion ? 1 : Math.max(0, Math.min(1, (B.t - 44) / 24)), e = 1 - Math.pow(1 - k, 3), touch = isTouchUI();
  ctx.globalAlpha = k; ctx.fillStyle = lin(ctx, 0, 0, 0, 560, 'rgba(26,10,48,.62)', 'rgba(26,10,48,.4)', 'rgba(26,10,48,0)'); ctx.fillRect(0, 0, W, 560); ctx.globalAlpha = 1;
  ctx.save(); ctx.translate(W / 2, 128 - (1 - e) * 340); ctx.rotate(-0.02);
  for (const m of [-1, 1]) poly(ctx, '#5a0818', m * 500, -46, m * 640, -46, m * 602, 14, m * 640, 76, m * 500, 76);
  box(ctx, 'rgba(20,8,40,.4)', -560, -66, 1120, 172, 18); ctx.save(); roundPath(ctx, -560, -84, 1120, 172, 18); ctx.clip(); ctx.fillStyle = tartanFill(ctx); ctx.scale(2, 2); ctx.fillRect(-300, -60, 600, 120); ctx.restore(); box(ctx, 'rgba(130,0,28,.55)', -560, -84, 1120, 172, 18); ctx.strokeStyle = '#ffe07a'; ctx.lineWidth = 5; roundPath(ctx, -548, -72, 1096, 148, 12); ctx.stroke();
  label('SWEEPSTAKES', 0, -22, 44, '#ffe07a', { font: FD, outline: 9, ink: 'rgba(70,0,20,.9)' }); label('BUGGY RACE', 0, 66, 98, '#fff', { font: FD, outline: 18, ink: 'rgba(70,0,20,.9)' }); ctx.restore();
  ctx.save(); ctx.globalAlpha = reducedMotion ? 1 : Math.max(0, Math.min(1, (B.t - 72) / 18));
  label('A Carnegie Mellon tradition since 1920: no engine, five pushers, one small driver', W / 2, 262, 34, '#fff', { outline: 9 });
  // three things to know
  const key = buggyKey(), cards = [['1', 'PUSH', [key], 'when the rings meet'], ['2', 'ROLL', ['\u25C0', '\u25B6', key], 'steer and hop'], ['3', 'THE CHUTE', ['\u25B6'], 'hold right in the turn']];
  cards.forEach(([n, h, ks, text], i) => { const x = W / 2 - 600 + i * 408, y = 300, w = 384; panel(x, y, w, 190, 24, 'rgba(26,16,48,.86)', 'rgba(255,255,255,.35)'); disc(ctx, RED, x + 42, y + 42, 24); label(n, x + 42, y + 54, 33, '#fff', { font: FD }); label(h, x + 80, y + 55, 38, GOLD, { font: FD, align: 'left' }); let tw = ks.reduce((s, q) => s + Math.max(60, 34 + q.length * 19) + 12, -12), kx = x + w / 2 - tw / 2; for (const q of ks) { const z = Math.max(60, 34 + q.length * 19); buggyKeycap(kx + z / 2, y + 103, q, 60); kx += z + 12; } label(text, x + w / 2, y + 170, 31, '#fff', { max: w - 24 }); });
  panel(W / 2 - 390, 742, 780, 52, 26); label('Extra credit! Mistakes only cost time. Up to 2,000 points.', W / 2, 778, 30, '#fff', { max: 750 });
  const p = 1 + breathe(0.09) * 0.02; ctx.save(); ctx.translate(BUGGY_BTN.go.x + 210, 852); ctx.scale(p, p); ctx.translate(-BUGGY_BTN.go.x - 210, -852); buggyButton(BUGGY_BTN.go, touch ? 'TAP TO RACE' : 'SPACE: RACE!', true, 44); ctx.restore(); buggyButton(BUGGY_BTN.skip, touch ? 'SKIP' : 'S: SKIP', false, 32);
  const best = store.get('buggyBest'); if (typeof best === 'number') label('Your best: ' + buggyClockText(best), W / 2, 936, 28, '#fff', { outline: 8 }); else if (B.t > 480) label('Starting by itself in ' + Math.ceil((780 - B.t) / 60), W / 2, 936, 28, '#fff', { outline: 8 });
  ctx.restore();
}
function drawBuggyCount(t) {
  const B = buggy, n = 3 - Math.floor((B.t - 1) / 48), f = ((B.t - 1) % 48) / 48; if (n < 1) return;
  const s = reducedMotion ? 1 : 1.5 - Math.min(1, f * 4) * 0.5; ctx.save(); ctx.translate(W / 2 + 210, 300); ctx.scale(s, s); ctx.globalAlpha = f > 0.8 ? (1 - f) * 5 : 1; label(String(n), 0, 60, 210, '#fff', { font: FD, outline: 34 }); ctx.restore(); ctx.globalAlpha = 1;
}
const BUGGY_TONES = [['#fff6c4', '#ffcf3a', '#b97a0c'], ['#ffffff', '#cfd6e4', '#7f8aa0'], ['#ffe0c0', '#d98d4e', '#8a4a1c']];
function drawBuggyMedal(x, y, s, m, t) {
  const c = BUGGY_TONES[m]; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); for (const d of [-1, 1]) { ctx.save(); ctx.rotate(d * 0.24); ctx.beginPath(); ctx.rect(-20, -150, 40, 110); ctx.fillStyle = tartanFill(ctx); ctx.fill(); ctx.strokeStyle = 'rgba(60,0,12,.5)'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore(); }
  disc(ctx, 'rgba(40,10,40,.35)', 4, 8, 74); disc(ctx, c[2], 0, 0, 74); disc(ctx, lin(ctx, -60, -60, 60, 60, ...c), 0, 0, 70); disc(ctx, c[2], 0, 0, 56); disc(ctx, lin(ctx, 50, 50, -50, -50, ...c), 0, 0, 53); paw(ctx, 0, 2, 2.5, c[2]); paw(ctx, -1.5, 0, 2.4, '#fffdf2');
  const g = reducedMotion ? 0.3 : (t * 0.012) % 1.8; if (g < 1) { ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 70, 0, TAU); ctx.clip(); ctx.globalAlpha = 0.5; const q = -130 + g * 260; poly(ctx, '#fff', q, -80, q + 26, -80, q - 24, 80, q - 50, 80); ctx.restore(); } ctx.restore();
}
function takeBuggyPhoto() { // what the camera on the line saw, copied from the picture before anything is written over it
  const B = buggy, k = canvas.width / W, w = 760, h = 430, c = B.photo = document.createElement('canvas'); c.width = 760; c.height = 430;
  const x = Math.max(0, Math.min(W - w, B.leg.end - buggyCamX() - 500)), g = c.getContext('2d');
  g.drawImage(canvas, x * k, 440 * k, w * k, h * k, 0, 0, 760, 430);
  g.globalCompositeOperation = 'soft-light'; g.fillStyle = lin(g, 0, 0, 0, 430, '#ffe2a8', '#c98a70'); g.fillRect(0, 0, 760, 430); g.globalCompositeOperation = 'source-over';
  const lx = B.leg.end - buggyCamX() - x + 8; line(g, 'rgba(255,255,255,.95)', 3, lx, 0, lx, 430); line(g, 'rgba(196,18,48,.9)', 1.5, lx + 3, 0, lx + 3, 430); // the timing line
  g.fillStyle = 'rgba(20,8,40,.72)'; g.fillRect(0, 394, 760, 36); g.font = '600 24px ' + FB; g.fillStyle = '#ffe07a'; g.fillText('LINE CAM   ' + buggyClockText(B.result.time), 18, 420);
}
function drawBuggyPhoto(t) { // the finish-line camera
  const B = buggy, u = B.t, q = B.result, close = q.margin < 0.8, near = [...B.rivals].sort((a, b) => Math.abs(a.g) - Math.abs(b.g))[0];
  if (u < 16) { ctx.globalAlpha = (1 - u / 16) * (reducedMotion ? 0.35 : 0.95); box(ctx, '#ffffff', 0, 0, W, H); ctx.globalAlpha = 1; }
  if (u > 8) { const k = Math.min(1, (u - 8) / 12), s = reducedMotion ? 1 : 1 + (1 - k) * 0.8; ctx.save(); ctx.globalAlpha = k; ctx.translate(W / 2, 150); ctx.scale(s, s); ctx.rotate(-0.02); label(close ? 'PHOTO FINISH!' : q.place === 1 ? 'FIRST OVER THE LINE!' : 'ACROSS THE LINE!', 0, 0, 108, '#fff', { font: FD, outline: 26, max: 1400 }); ctx.restore(); }
  if (u > 34 && B.photo) { // the print drops in
    const k = reducedMotion ? 1 : Math.min(1, (u - 34) / 16), e = 1 - Math.pow(1 - k, 3); ctx.save(); ctx.translate(W / 2, 500 - (1 - e) * 720); ctx.rotate(0.035 + (1 - e) * 0.5);
    box(ctx, 'rgba(20,8,40,.4)', -404, -252, 820, 580, 8); box(ctx, '#fffdf7', -410, -264, 820, 580, 8); ctx.drawImage(B.photo, -380, -236);
    const by = Math.abs(near.g) * BUGGY_CLOCK, nose = near.nice; label(buggyClockText(q.time), -376, 274, 62, RED, { font: FD, align: 'left' });
    label(q.place === 1 ? 'Scotty wins by ' + by.toFixed(2) + ' seconds!' : by < 0.8 ? nose + ' takes it by a nose' : ['', 'Second in the heat', 'Third in the heat'][q.place - 1] + '. Good roll!', 376, 266, 34, INK, { align: 'right', max: 500 }); ctx.restore();
  }
}
function drawBuggyResults(t) {
  const B = buggy, q = B.result, u = B.t, touch = isTouchUI(), e = reducedMotion ? 1 : 1 - Math.pow(1 - Math.min(1, u / 24), 3), medal = BUGGY_MEDALS[q.medal][0];
  box(ctx, `rgba(20,8,40,${0.5 * e})`, 0, 0, W, H); const x = W / 2 - 560, y = 82 + (1 - e) * 800, w = 1120, h = 690;
  card(x, y, w, h, 26, lin(ctx, 0, y, 0, y + h, '#fffaf0', '#f8e9c9')); ctx.save(); roundPath(ctx, x, y, w, h, 26); ctx.clip(); ctx.fillStyle = tartanFill(ctx); ctx.fillRect(x, y, w, 104); box(ctx, 'rgba(130,0,28,.62)', x, y, w, 104); ctx.restore();
  label('SWEEPSTAKES RESULTS', x + 40, y + 70, 54, '#fff', { font: FD, align: 'left' }); label('EXTRA CREDIT', x + w - 40, y + 68, 34, '#ffe07a', { font: FD, align: 'right' });
  const pop = reducedMotion ? 1 : u < 26 ? 0 : 1 + Math.max(0, 1 - (u - 26) / 12) * 1.1; if (pop) { glow(ctx, x + 224, y + 320, 220, BUGGY_TONES[q.medal][1], 0.45); drawBuggyMedal(x + 224, y + 330, 1.32 * pop, q.medal, t); }
  label(medal, x + 224, y + 494, 66, BUGGY_TONES[q.medal][2], { font: FD }); label(['1st', '2nd', '3rd'][q.place - 1] + ' in your heat', x + 224, y + 538, 31, '#6d5c86');
  const cx = x + 450; label('YOUR TIME', cx, y + 158, 26, '#7a6993', { align: 'left' }); label(buggyClockText(q.time), cx, y + 236, 88, INK, { font: FD, align: 'left' });
  if (q.record) { const z = 1 + breathe(0.12) * 0.03; ctx.save(); ctx.translate(x + w - 160, y + 204); ctx.rotate(0.09); ctx.scale(z, z); box(ctx, RED, -118, -34, 236, 62, 14); label('NEW BEST!', 0, 12, 38, '#fff', { font: FD }); ctx.restore(); } else label('Best ' + buggyClockText(q.best), x + w - 40, y + 230, 34, '#6d5c86', { align: 'right' });
  const pts = Math.round(q.points * Math.min(1, Math.max(0, (u - 30) / 40))); label('+' + (reducedMotion ? q.points : pts), cx, y + 332, 74, RED, { font: FD, align: 'left' }); label('points added', cx + 230, y + 328, 32, '#5b4a75', { align: 'left' });
  // how the time was made
  const rows = [['Best rhythm', B.bestCombo + ' in a row'], ['Boost gates', B.gates + (B.hoops ? ' + ' + B.hoops + ' golden hoop' + (B.hoops > 1 ? 's' : '') : '')], ['Crashes', B.crashes ? String(B.crashes) : 'None!']];
  rows.forEach(([a, b], i) => { const ry = y + 366 + i * 46; box(ctx, i % 2 ? 'rgba(120,80,40,0)' : 'rgba(190,140,70,.16)', cx - 14, ry, 640, 44, 10); label(a, cx, ry + 32, 30, '#5b4a75', { align: 'left' }); label(b, cx + 612, ry + 32, 30, INK, { align: 'right' }); });
  const next = q.medal === 0 ? (q.time < BUGGY_RECORD ? 'Quicker than any real buggy, ever!' : 'Gold! Can you catch the real record?') : 'Next medal: ' + BUGGY_MEDALS[q.medal - 1][0] + ' at ' + buggyClockText(BUGGY_MEDALS[q.medal - 1][1]); label(next, cx, y + 548, 31, RED, { align: 'left', max: 640 });
  box(ctx, 'rgba(196,18,48,.09)', x + 34, y + 578, w - 68, 84, 16); label('TRUE STORY', x + 60, y + 630, 28, RED, { font: FD, align: 'left' }); label('Real teams take just over two minutes for 0.84 miles.', x + 232, y + 612, 28, '#4a3a60', { align: 'left', max: 830 }); label('The fastest ever is 2:02.16, by the team SDC in 2017.', x + 232, y + 646, 28, '#4a3a60', { align: 'left', max: 830 });
  if (u > 40) { const p = 1 + breathe(0.09) * 0.02; ctx.save(); ctx.translate(W / 2, 850); ctx.scale(p, p); buggyButton({ x: -300, y: -44, w: 600, h: 88 }, touch ? 'TAP FOR PITTSBURGH' : 'SPACE: ON TO PITTSBURGH', true, 40); ctx.restore(); }
}
function buggyWarmList() { // pictures the free-roll will want, painted one a frame beforehand so that nothing stutters later
  const R = BUGGY_ROADSIDE, T = BUGGY_THINGS, o = { lit: 0 }, list = [];
  for (let k = 0; k < 5; k++) list.push(() => R.tree(k)); for (let k = 0; k < 4; k++) for (const up of [0, 1]) list.push(() => R.crowd(k, up)); for (let k = 0; k < 3; k++) list.push(() => R.tent(k)); for (let k = 0; k < 4; k++) list.push(() => R.sign(k));
  for (const k of [0, 1]) list.push(() => R.lamp(k), () => R.marshal(0, k), () => R.flagger(0, k), () => T.gate({ lit: k }), () => T.hoop({ lit: k }), () => T.squirrel(o, k * 5), () => T.mobot(o, k * 14));
  list.push(R.bales, R.chevron, R.phipps, R.scaife, T.hole, T.bale); for (let i = 0; i < 16; i++) for (const up of [0, 1]) list.push(() => buggyFan(i, up));
  return list;
}
function drawBuggy() {
  const B = buggy; if (!B) return;
  const t = reducedMotion ? 0 : B.phase === 'photo' || B.phase === 'results' ? frameCount * 0.6 : frameCount;
  sliceBudget = 1;
  if (B.warm.length && B.streams) B.warm.pop()();
  if (!B.streams || Math.abs(B.scale - Math.min(renderScale, 1.25)) > 0.05) buggyMakeStreams();
  ctx.save();
  if (B.shake > 0) { ctx.translate(W / 2 + (Math.random() - 0.5) * B.shake, H / 2 + (Math.random() - 0.5) * B.shake); ctx.scale(1.02, 1.02); ctx.translate(-W / 2, -H / 2); }
  if (B.view === 'roll') drawBuggyRollWorld(t); else drawBuggySideWorld(t);
  ctx.restore();
  if (B.phase === 'photo' && !B.photo) takeBuggyPhoto();
  if (B.phase === 'front' || B.phase === 'back' || B.phase === 'count') {
    const wait = B.beat.at - B.t, live = B.phase === 'count' ? B.t > 97 && !B.jumped : B.pusher.who !== null && !B.launched && !(B.view === 'back' && !B.pickedUp);
    if (live && !B.wipe) drawBuggyRing(B.x - buggyCamX() - 146, B.leg.y(B.x) - B.camY - 100, wait, B.beat.period, t);
  }
  if (B.phase === 'opening') drawBuggyOpening(t);
  else {
    if (B.phase !== 'photo' && B.phase !== 'results') drawBuggyHud(t);
    if (B.phase === 'count') drawBuggyCount(t);
    if (B.phase === 'results') drawBuggyResults(t);
    drawBuggyBits();
    if (B.phase === 'photo') drawBuggyPhoto(t);
    drawBuggyTip();
  }
  drawBuggyWipe(t);
}

STATES.buggy = {
  update: () => { if (buggy) updateBuggy(); },
  draw: drawBuggy,
  music: 'buggy',
  // the buttons show while there is something to steer; the opening and results are plain menus
  get pads() { return !!buggy && !['opening', 'results'].includes(buggy.phase); },
  tap(x, y) {
    if (!buggy) return;
    if (buggy.phase === 'opening') pressed[buggyIn(BUGGY_BTN.skip, x, y) ? 'KeyS' : 'Space'] = true;
    else if (buggy.phase === 'results' || buggy.phase === 'photo') pressed.Space = true;
    else if (buggyIn(BUGGY_BTN.quit, x, y, 24)) pressed.KeyS = true;
  },
  menu: go => !buggy ? '' : buggy.phase === 'opening' ? go('Race!') + '<button data-tap="KeyS"><b>Skip</b>Go straight to Pittsburgh</button>' : buggy.phase === 'results' ? go('On to Pittsburgh') : '',
};
