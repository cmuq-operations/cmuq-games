// ============================================================
// HEADS-UP DISPLAY AND SCREENS
// ============================================================
function isTouchUI() { return document.body.classList.contains('touch'); }
const INK = '#1a1030', CREAM = '#fff8e8', RED = '#c41230', GOLD = '#ffd24d';
const MODE_BOX = { x: W / 2 - 500, y: 338, w: 320, h: 176, step: 340 }; // also the tap areas
const CHOICE_BOX = { y: 430, w: 460, h: 284, x: [W / 2 - 480, W / 2 + 20] };
const MODE_NAMES = ['Normal', 'Assist', 'Invincible'];

function label(text, x, y, size, color, o) { labelOn(ctx, text, x, y, size, color, o); }
function labelOn(g, text, x, y, size, color, o = {}) { // the same lettering on any canvas, e.g. inside sprite()
  const { font = FB, align = 'center', outline = 0, ink = 'rgba(26,16,48,.9)', max } = o;
  g.font = (font === FD ? '' : '600 ') + size + 'px ' + font; g.textAlign = align; g.lineJoin = 'round';
  if (outline) { g.strokeStyle = ink; g.lineWidth = outline; g.strokeText(text, x, y, max); }
  g.fillStyle = color; g.fillText(text, x, y, max); g.textAlign = 'left';
}
function panel(x, y, w, h, r = 22, fill = 'rgba(26,16,48,.74)', edge = 'rgba(255,255,255,.28)') {
  box(ctx, fill, x, y, w, h, r); ctx.strokeStyle = edge; ctx.lineWidth = 2; roundPath(ctx, x + 1, y + 1, w - 2, h - 2, r - 1); ctx.stroke();
}
function card(x, y, w, h, r, fill) { // raised paper card
  box(ctx, 'rgba(20,8,40,.35)', x + 6, y + 14, w - 12, h, r); box(ctx, fill, x, y, w, h, r);
}
function breathe(speed = 0.07) { return reducedMotion ? 0 : Math.sin(frameCount * speed); }
function keycap(text, x, y, h = 40) { // centred on x, y; returns its width
  const w = text.length > 1 ? text.length * h * 0.36 + h * 0.62 : h;
  box(ctx, 'rgba(20,8,40,.5)', x - w / 2, y - h / 2 + 4, w, h, h * 0.24); box(ctx, '#fff', x - w / 2, y - h / 2, w, h - 2, h * 0.24); box(ctx, '#ece4f6', x - w / 2 + 3, y + h / 2 - 9, w - 6, 5, 2);
  label(text, x, y + h * 0.2, h * 0.58, INK);
  return w;
}

// --- What each city brings to every screen: colours, a woven border and some manners -----
// `poster` [size, x, y] and `face` [size, x, y] frame a boss who is not built like the others
const FLAVOUR = {
  doha: { ribbon: ['#ff8f5e', '#a81e4c'], stage: ['#e2596a', '#7d1238'], ink: '#96193f', hello: 'Marhaba!', note: 'Education City', thanks: 'Shukran, Doha!', rest: 'Even falcons come in to land.' },
  kigali: { ribbon: ['#58b95c', '#14653a'], stage: ['#46b25c', '#0f5a32'], ink: '#1c743a', hello: 'Murakaza neza!', note: 'Kigali Innovation City', thanks: 'Murakoze, Kigali!', rest: 'A thousand hills, one more try.' },
  valley: { ribbon: ['#49aef0', '#1b4fa6'], stage: ['#3a9ae8', '#143f8c'], ink: '#1c59b0', hello: 'Hello, world!', note: 'Moffett Field', thanks: 'Shipped!', rest: 'Fail fast, then try again.' },
  miami: { ribbon: ['#ff78b4', '#b5157a'], stage: ['#ff68ae', '#8d1275'], ink: '#bb1a78', hello: '\u00a1Bienvenidos!', thanks: '\u00a1Gracias, Miami!', rest: 'Shake off the sand.', note: 'Planned campus', win: 'SPRING BREAK IS OVER!', poster: [2.55, 46, -52], face: [1.02, 22, -160] },
  pittsburgh: { ribbon: ['#56507c', '#1a1632'], stage: ['#ffcb45', '#b8720a'], ink: '#2f2a4a', hello: 'Welcome home!', note: 'Est. 1900', thanks: 'Home at last!', rest: 'Pittsburgh winters build character.' },
};
function flavour(i = currentLevel) { return FLAVOUR[CITIES[i].id]; }
const TRIMS = { // one 48 x 24 repeat of each border
  doha(g) { box(g, '#12666e', -24, -12, 48, 24); for (const x of [-24, 0, 24]) starTile(g, x, 0, 10.5, '#ffe9c4', '#12666e'); for (const x of [-12, 12]) poly(g, '#e8a04e', x, -6, x + 4, 0, x, 6, x - 4, 0); },
  kigali(g) { box(g, '#f7ecd6', -24, -12, 48, 24); g.lineJoin = 'miter'; for (const [c, y, w] of [['#2a1712', -9, 5], ['#a8391f', 0, 5], ['#2a1712', 9, 5]]) line(g, c, w, -30, y + 6, -24, y + 6, -12, y - 6, 0, y + 6, 12, y - 6, 24, y + 6, 30, y); },
  valley(g) { box(g, '#0f2b52', -24, -12, 48, 24); line(g, '#4fc3ff', 2, -24, 0, -15, 0, -9, -6, 5, -6); line(g, '#4fc3ff', 2, -6, 6, 9, 6, 15, 0, 24, 0); line(g, '#2b6cb0', 2, -24, 8, -16, 8); line(g, '#2b6cb0', 2, 14, -7, 24, -7); for (const [x, y] of [[5, -6], [-6, 6], [-16, 8], [14, -7]]) { disc(g, '#ffd24d', x, y, 3.2); disc(g, '#0f2b52', x, y, 1.3); } },
  miami(g) { box(g, '#0f8f92', -24, -12, 48, 24); for (const [x, y] of [[-12, 0], [12, 0], [-24, 12], [0, 12], [24, 12]]) for (const [r, c] of [[12, '#0b6d72'], [10.6, '#fff1dc'], [7.6, '#ff6fae'], [4.4, '#fff1dc'], [2, '#0f8f92']]) disc(g, c, x, y, r); },
  pittsburgh(g) { box(g, '#221d3a', -24, -12, 48, 24); for (const x of [-24, 0]) { line(g, '#f2b632', 3.4, x, -8, x + 24, 8); line(g, '#c98a12', 3.4, x, 8, x + 24, -8); } for (const y of [-10.5, 10.5]) box(g, '#ffd35c', -24, y - 1.8, 48, 3.6); for (const x of [-24, 0, 24]) disc(g, '#fff0b8', x, 0, 0); for (const x of [-12, 12]) { disc(g, '#ffe08a', x, 0, 3.6); disc(g, '#8a5a0c', x, 0, 1.4); } },
};
function cityTrim(id, x, y, w, h = 24) { // that border, laid along a strip
  const s = sprite('trim' + id, 48, 24, g => { g.lineCap = 'butt'; TRIMS[id](g); }), tw = 2 * h;
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  for (let i = 0; i * tw < w; i++) ctx.drawImage(s.c, x + i * tw, y, tw + 0.5, h);
  ctx.restore();
}
// The whole route as a ribbon of coins; a little plane flies from stop `at` towards the next (0..1)
function routeRibbon(y, at, along, faded = 99) {
  const h = 58, size = 27, gap = 78; ctx.font = '600 ' + size + 'px ' + FB;
  const wide = CITIES.map(c => 60 + ctx.measureText(c.short).width), total = wide.reduce((a, b) => a + b, 0) + gap * (CITIES.length - 1), x0 = W / 2 - total / 2;
  panel(x0 - 22, y, total + 50, h, h / 2);
  let x = x0, plane = null;
  CITIES.forEach((c, i) => {
    const on = i === at; ctx.globalAlpha = i > faded ? 0.5 : 1;
    if (on) glow(ctx, x + 22, y + h / 2, 48, '#ffd98a', 0.7);
    drawCoin(x + 22, y + h / 2, 1, i, on ? 0.8 : 0.68); label(c.short, x + 54, y + 38, size, on ? GOLD : CREAM, { align: 'left' }); ctx.globalAlpha = 1;
    const x1 = x + wide[i] - 1, x2 = x1 + gap;
    if (i < CITIES.length - 1) { for (let k = 0; k < 5; k++) disc(ctx, on && k / 4 < along ? GOLD : 'rgba(255,255,255,.4)', x1 + 15 + k * 12, y + h / 2, 2.6); if (on) plane = x1 + 27 + (x2 - x1 - 54) * along; }
    x += wide[i] + gap;
  });
  if (plane !== null) putSprite(ctx, airwaysJet(), plane, y + h / 2, 0.36);
}
function airwaysJet() { // Scotty Airways, seen from above, nose to the right
  return sprite('jet', 150, 130, g => {
    for (const m of [-1, 1]) {
      g.fillStyle = lin(g, 0, 0, 0, m * 58, '#ffffff', '#cdd8ec'); g.beginPath(); g.moveTo(17, m * 6); g.lineTo(-16, m * 55); g.quadraticCurveTo(-20, m * 59, -27, m * 57); g.lineTo(-13, m * 6); g.closePath(); g.fill();
      poly(g, RED, -10, m * 46, -16, m * 55, -20, m * 58, -27, m * 57, -24, m * 46);
      box(g, '#8fa1c4', -8, m * 24 - 5, 22, 10, 5); box(g, '#5a6a92', 8, m * 24 - 5, 6, 10, 3);
      g.fillStyle = tartanFill(g); g.beginPath(); g.moveTo(-42, m * 4); g.lineTo(-61, m * 25); g.lineTo(-68, m * 25); g.lineTo(-60, m * 3); g.closePath(); g.fill(); g.strokeStyle = 'rgba(60,0,12,.5)'; g.lineWidth = 1.2; g.stroke();
    }
    const hull = () => { g.beginPath(); g.moveTo(66, 0); g.quadraticCurveTo(58, -10, 36, -10); g.lineTo(-40, -8); g.quadraticCurveTo(-60, -5, -66, 0); g.quadraticCurveTo(-60, 5, -40, 8); g.lineTo(36, 10); g.quadraticCurveTo(58, 10, 66, 0); g.closePath(); };
    hull(); g.fillStyle = lin(g, 0, -10, 0, 10, '#ffffff', '#f7f9ff', '#b9c6e2'); g.fill(); g.save(); g.clip(); g.fillStyle = tartanFill(g); g.fillRect(-70, -12, 26, 24); box(g, RED, -44, -12, 4, 24); g.restore();
    g.fillStyle = '#24406e'; g.beginPath(); g.moveTo(55, -5.5); g.quadraticCurveTo(48, -8, 43, -7.5); g.lineTo(43, 7.5); g.quadraticCurveTo(48, 8, 55, 5.5); g.quadraticCurveTo(51, 0, 55, -5.5); g.fill();
    line(g, '#8e0c22', 3, -66, 0, -44, 0);
  });
}
function mortarboard(g, sway = 0) { // origin at the middle of the cap
  poly(g, '#221f36', -26, -3, 2, -13, 30, -3, 2, 7); box(g, '#16141f', -12, -1, 27, 11, 3); poly(g, '#3f3b5e', -24, -3.5, 2, -12, 28, -3.5, 2, 5);
  g.strokeStyle = GOLD; g.lineWidth = 1.8; g.beginPath(); g.moveTo(2, -4); g.quadraticCurveTo(-14, -4, -20, 1); g.lineTo(-20 + sway, 11); g.stroke(); box(g, GOLD, -22.5 + sway, 10, 5, 8, 1);
}
function gradScotty(x, y, s, o = {}) { // Scotty in his cap; the ground between his feet is at x, y
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  paintScotty(ctx, { t: reducedMotion ? 0 : frameCount, scarf: anim.scarf, blink: frameCount % 170 < 7, ...o });
  if (o.cap !== false) { ctx.translate(20, -73 + (o.bob || 0)); ctx.rotate(-0.08 + (o.tilt || 0)); mortarboard(ctx, breathe(0.1)); }
  ctx.restore();
}

// --- In play -------------------------------------------------------------
const hudRelic = { n: 0, at: -99 };
function relicPip(x, y, r, on, k = 1) { // a lit relic, or the empty setting for one
  if (!on) { disc(ctx, 'rgba(174,245,255,.14)', x, y, r); ctx.strokeStyle = 'rgba(174,245,255,.5)'; ctx.lineWidth = 2; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.arc(x, y, r - 1, 0, TAU); ctx.stroke(); ctx.setLineDash([]); return; }
  glow(ctx, x, y, r * 2.4 * k, '#8ff0ff', 0.7);
  putSprite(ctx, sprite('relicPip', 64, 64, g => { disc(g, '#0f3b52', 0, 0, 30); disc(g, rad(g, -9, -11, 42, '#ffffff', '#c9f6ff', '#4fb8d6'), 0, 0, 26.5); star(g, 0, 1, 18, '#0f4a66'); }), x, y, r * k / 30);
}
function drawHUD() {
  const info = city(), got = collectibles.filter(c => c.collected).length, found = relics.filter(r => r.collected).length;
  if (mapArt) freeMap();
  if (found !== hudRelic.n) { if (found > hudRelic.n) hudRelic.at = frameCount; hudRelic.n = found; }
  panel(16, 12, 500, 62, 31);
  drawCoin(50, 43, Math.cos(frameCount * 0.03), currentLevel, 0.72);
  label(got + '/' + collectibles.length, 82, 54, 32, '#fff', { font: FD, align: 'left', max: 122 });
  const pop = Math.max(0, 1 - (frameCount - hudRelic.at) / 30);
  relics.forEach((r, i) => relicPip(232 + i * 33, 43, 13.5, i < found, i === found - 1 ? 1 + Math.sin(pop * Math.PI) * 0.8 : 1));
  label(String(score).padStart(6, '0'), 494, 55, 34, GOLD, { font: FD, align: 'right', max: 168 });
  panel(W / 2 - 222, 12, 444, 62, 31);
  box(ctx, RED, W / 2 - 214, 20, 62, 46, 23); label(String(currentLevel + 1), W / 2 - 183, 54, 33, '#fff', { font: FD });
  label(info.name, W / 2 + 32, 44, 28, '#fff', { font: FD, max: 350 }); label(info.subtitle, W / 2 + 32, 66, 20, '#e0d8f2', { max: 350 });
  if (gameMode > 0) {
    panel(W - 286, 12, 270, 62, 31);
    label(MODE_NAMES[gameMode].toUpperCase(), W - 151, 45, 28, gameMode === 1 ? '#7ff0cf' : '#b9c8ff', { font: FD }); label(gameMode === 1 ? 'You can\u2019t die' : 'Shield on', W - 151, 66, 20, '#e8e2f6');
  } else {
    const n = Math.max(lives, 0), w = Math.max(5, n) * 50 + 26;
    panel(W - w - 16, 12, w, 62, 31);
    for (let i = 0; i < Math.max(5, n); i++) { ctx.globalAlpha = i < n ? 1 : 0.22; drawScottyHead(W - 45 - i * 50, 43, 21); } ctx.globalAlpha = 1;
  }
  if (gameState === 'bossFight' && boss && bossIntroTimer <= 0) drawBossBar();
}
let badge = null;
function drawScottyHead(x, y, r) { // round life badge, painted once
  if (!badge) {
    badge = document.createElement('canvas'); badge.width = badge.height = 144;
    const g = badge.getContext('2d'); g.translate(72, 72); g.scale(3, 3); g.lineJoin = g.lineCap = 'round';
    disc(g, '#fff', 0, 0, 22.8); disc(g, rad(g, -6, -8, 34, '#fff4d6', '#f0b46a'), 0, 0, 21);
    g.beginPath(); g.arc(0, 0, 21, 0, TAU); g.clip(); g.translate(-9, 7); g.scale(0.58, 0.58); paintScottyHead(g, {}); g.fillStyle = tartanFill(g); g.fillRect(-24, 15, 70, 20);
  }
  const k = r / 21 * 24;
  ctx.drawImage(badge, x - k, y - k, k * 2, k * 2);
}
function drawBossBar() { // turns steel blue while the boss is guarding, with the time left underneath
  const w = 700, x = W / 2 - w / 2, y = 88, seg = (w - 28) / boss.maxHP, guard = boss.guard > 0 && gameMode !== 2, full = Math.max(city().boss.guard || 0, boss.guard, 1);
  const cols = guard ? ['#d8ecff', '#6f93bd'] : ['#ff7a7a', '#d5122f'];
  panel(x, y, w, 78, 20, guard ? 'rgba(16,38,72,.9)' : 'rgba(40,6,24,.84)', guard ? '#a9d8ff' : 'rgba(255,150,150,.5)');
  label(boss.name.toUpperCase(), x + 20, y + 33, 30, '#fff', { font: FD, align: 'left', max: 300 });
  if (guard) label('Guard up! Wait\u2026', x + w - 20, y + 32, 25, '#cfeaff', { align: 'right' }); else label(boss.title, x + w - 20, y + 32, 22, '#ffd0d0', { align: 'right', max: 380 });
  for (let i = 0; i < boss.maxHP; i++) { const on = i < boss.hp; box(ctx, on ? lin(ctx, 0, y + 43, 0, y + 63, ...cols) : 'rgba(255,255,255,.14)', x + 16 + i * seg, y + 43, seg - 6, 20, 7); if (on) box(ctx, 'rgba(255,255,255,.45)', x + 22 + i * seg, y + 46, seg - 18, 4, 2); }
  if (guard) {
    box(ctx, 'rgba(255,255,255,.16)', x + 16, y + 68, w - 34, 5, 2.5); box(ctx, '#8fd0ff', x + 16, y + 68, (w - 34) * boss.guard / full, 5, 2.5);
    const k = 1.15 + breathe(0.25) * 0.05; ctx.save(); ctx.translate(x - 25, y + 40); ctx.scale(k, k); crestPath(ctx, 1.12); ctx.fillStyle = '#0f2b52'; ctx.fill(); crestPath(ctx, 1); ctx.fillStyle = lin(ctx, -20, -26, 22, 30, '#ffffff', '#a9d0f2', '#4f7fb4'); ctx.fill(); crestPath(ctx, 0.66); ctx.strokeStyle = 'rgba(15,43,82,.55)'; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
  }
}

// --- Title ------------------------------------------------------------
const titleShow = { city: 0, x: 0, ground: null, run: null, asked: -99 };
let logoArt = null;
function logo() { // tartan lettering, rendered once the display font is ready
  if (logoArt) return logoArt;
  const c = document.createElement('canvas'); c.width = 2400; c.height = 560;
  const g = c.getContext('2d'); g.scale(2, 2); g.lineJoin = 'round';
  g.font = '196px ' + FD; const size = Math.min(196, 196 * 1130 / g.measureText('SCOTTY RUN').width); g.font = size + 'px ' + FD;
  const word = (dy, fn) => { let x = 600 - g.measureText('SCOTTY RUN').width / 2; g.textAlign = 'left'; [...'SCOTTY RUN'].forEach((ch, i) => { g.save(); g.translate(x, 196 + dy + Math.sin(i * 1.15) * 7); g.rotate(Math.sin(i * 1.7) * 0.035); fn(ch); g.restore(); x += g.measureText(ch).width; }); };
  word(15, ch => { g.strokeStyle = '#2a0b2e'; g.lineWidth = 40; g.strokeText(ch, 0, 0); });
  word(0, ch => { g.strokeStyle = '#2a0b2e'; g.lineWidth = 38; g.strokeText(ch, 0, 0); });
  word(0, ch => { g.strokeStyle = '#fff6df'; g.lineWidth = 22; g.strokeText(ch, 0, 0); });
  const sheet = document.createElement('canvas'); sheet.width = 2400; sheet.height = 560; const q = sheet.getContext('2d'); q.scale(2, 2);
  q.font = g.font; { let x = 600 - q.measureText('SCOTTY RUN').width / 2; [...'SCOTTY RUN'].forEach((ch, i) => { q.save(); q.translate(x, 196 + Math.sin(i * 1.15) * 7); q.rotate(Math.sin(i * 1.7) * 0.035); q.fillText(ch, 0, 0); q.restore(); x += q.measureText(ch).width; }); }
  q.globalCompositeOperation = 'source-in'; q.save(); q.scale(1.7, 1.7); q.fillStyle = tartanFill(q); q.fillRect(0, 0, 800, 200); q.restore();
  q.globalCompositeOperation = 'source-atop'; q.fillStyle = lin(q, 0, 50, 0, 210, 'rgba(255,255,255,.42)', 'rgba(255,255,255,0)', 'rgba(70,0,25,.4)'); q.fillRect(0, 0, 1200, 280);
  g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(sheet, 0, 0);
  return (logoArt = c);
}
function modeIcon(i, x, y) {
  ctx.save(); ctx.translate(x, y);
  if (i === 0) { ctx.scale(0.94, 0.94); drawCoin(0, 0, 1, titleShow.city, 1); }
  else if (i === 1) { crestPath(ctx, 1); ctx.fillStyle = lin(ctx, 0, -30, 0, 32, '#8ff5d5', '#1fa583'); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke(); ctx.lineCap = 'round'; line(ctx, '#fff', 7, -11, 0, -3, 9, 13, -10); ctx.lineCap = 'butt'; }
  else { disc(ctx, rad(ctx, -8, -10, 40, 'rgba(255,255,255,.9)', '#9db4ff', '#5a6fe0'), 0, 0, 31); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 31, 0, TAU); ctx.stroke(); ctx.translate(-9, 7); ctx.scale(0.55, 0.55); paintScottyHead(ctx, {}); }
  ctx.restore();
}
// Where the title's buttons are; `resume` and `book` only when there is something to open
function titleButtons(run) {
  const y = 536, h = 86;
  return {
    resume: run ? { x: W / 2 - 500, y, w: 560, h } : null, start: run ? { x: W / 2 + 90, y, w: 410, h } : { x: W / 2 - 230, y, w: 460, h },
    book: typeof loreCount === 'function' && typeof openScrapbook === 'function' ? { x: 1312, y: 690, w: 272, h: 212 } : null,
    paper: keptDiploma() ? { x: 16, y: 690, w: 272, h: 212 } : null,
  };
}
function titleTap(x, y) { // a tap on the title that did not land on a mode
  const b = titleButtons(savedRun()), hit = (q, m) => q && x > q.x - m && x < q.x + q.w + m && y > q.y - m && y < q.y + q.h + m;
  if (hit(b.book, 8)) pressed.KeyL = true;
  else if (hit(b.paper, 8)) openDiploma();
  else if (hit(b.resume, 14)) pressed.KeyC = true;
  else if (!b.resume) pressed.Space = true;
  else if (hit(b.start, 14)) pressed.KeyN = true; // with a saved game, a stray tap must not start a new one
}
function titleMenu(go) { // the same choices as full-size buttons, for phones held upright
  const run = savedRun(), info = [run && bestGrade(run, 0) !== 'A+' ? '5 lives. A+ in a new game' : '5 lives. Play for an A+', 'You can\u2019t die. Best grade: C', 'Fly with a shield. Grade: Pass'], on = i => gameMode === i ? 'on' : '';
  const modes = innerHeight > 750 ? MODE_NAMES.map((n, i) => `<button data-tap="mode${i}" class="${on(i)}"><b>${n}</b>${info[i]}</button>`).join('')
    : '<div style="display:flex;gap:8px">' + MODE_NAMES.map((n, i) => `<button data-tap="mode${i}" class="${on(i)}" style="flex:1 1 auto;padding:8px 4px"><b style="font-size:19px">${n}</b></button>`).join('') + `</div><p>${info[gameMode]}</p>`;
  const paper = keptDiploma(), extra = [[titleButtons(run).book, 'KeyL', () => 'Scrapbook ' + loreCount() + '/15'], [paper, 'diploma', () => 'Diploma ' + paper.grade]].filter(e => e[0]);
  return (run ? `<button class="go" data-tap="KeyC" style="background:#ffc93c;border-color:#fff0b8;color:${INK};font-size:24px">Continue: ${CITIES[run.level].short}<span style="display:block;font:600 15px Fredoka,sans-serif">${runWords(run)}</span></button>` : '') + modes + (run ? '<button class="go" data-tap="KeyN">New game</button>' : go('Start'))
    + (extra.length ? '<div style="display:flex;gap:8px">' + extra.map(([, tap, text]) => `<button data-tap="${tap}" style="flex:1 1 auto;min-height:48px;padding:8px 6px"><b style="font-size:19px">${text()}</b></button>`).join('') + '</div>' : '');
}
// The best grade a saved journey can still reach if it goes on in this mode
function bestGrade(run, mode) { const soft = Math.max(run.easiest || 0, run.mode, mode); return run.pnp.some(v => v) || soft === 2 ? 'P' : soft ? 'C' : run.over || run.retried ? 'A' : 'A+'; }
function runWords(run) { // what Continue will do: the mode is the one highlighted now
  const n = run.over ? Math.max(run.lives, 5) : run.lives, best = bestGrade(run, gameMode);
  return MODE_NAMES[gameMode] + ' mode' + (gameMode ? '' : '  \u2022  ' + n + (n === 1 ? ' life' : ' lives')) + '  \u2022  ' + (best === ['A+', 'C', 'P'][gameMode] ? run.score + ' points' : 'best grade: ' + best);
}
function bigButton(b, text, sub, key, cols, ink, beat) {
  const p = beat ? 1 + breathe(0.09) * 0.022 : 1, w = b.w, h = b.h;
  ctx.save(); ctx.translate(b.x + w / 2, b.y + h / 2); ctx.scale(p, p);
  box(ctx, cols[2], -w / 2, -h / 2 + 6, w, h + 4, h / 2); box(ctx, lin(ctx, 0, -h / 2, 0, h / 2, cols[0], cols[1]), -w / 2, -h / 2, w, h, h / 2); box(ctx, 'rgba(255,255,255,.32)', -w / 2 + 24, -h / 2 + 7, w - 48, 11, 5.5);
  let x = 0, room = w - 56; const tall = h > 100, fit = (t, size, f) => { ctx.font = (f === FD ? '' : '600 ') + size + 'px ' + f; return Math.min(size, size * room / ctx.measureText(t).width); };
  if (key && !isTouchUI()) { const kw = keycap(key, -w / 2 + 26 + (key.length > 1 ? 50 : 22), 2, 44); x = (kw + 14) / 2; room -= kw + 14; }
  label(text, x, sub ? (tall ? 0 : 4) : 14, fit(text, sub && !tall ? 36 : 42, FD), ink, { font: FD }); if (sub) label(sub, x, tall ? 38 : 31, fit(sub, tall ? 28 : 24, FB), ink);
  ctx.restore();
}
function scrapbook(b, found) { // a tartan album standing in the corner
  const s = sprite('scrapbook', 190, 170, g => {
    g.rotate(-0.07); g.save(); g.shadowColor = 'rgba(20,8,40,.45)'; g.shadowBlur = 16; g.shadowOffsetY = 8; box(g, '#5a0818', -70, -66, 140, 136, 9); g.restore();
    g.save(); g.translate(30, -62); g.rotate(0.12); box(g, '#fff', -24, -16, 46, 40, 2); box(g, lin(g, 0, -12, 0, 14, '#ff9a5a', '#7a3a7e'), -20, -12, 38, 26); disc(g, '#ffe9b0', -4, 2, 6); g.restore();
    for (let i = 0; i < 5; i++) box(g, i % 2 ? '#e6d6b4' : '#fff6df', -62, -60 + i * 1.6, 130 - i * 1.4, 128);
    g.save(); roundPath(g, -74, -64, 136, 132, 8); g.clip(); g.fillStyle = tartanFill(g); g.save(); g.scale(1.4, 1.4); g.fillRect(-60, -60, 120, 120); g.restore(); g.fillStyle = lin(g, -74, -64, 62, 68, 'rgba(255,255,255,.3)', 'rgba(255,255,255,0)', 'rgba(60,0,20,.4)'); g.fillRect(-74, -64, 136, 132); box(g, 'rgba(60,0,16,.55)', -74, -64, 20, 132); g.restore();
    for (const [x, y, a] of [[62, -64, 0], [62, 68, 1]]) poly(g, '#ffd35c', x, y, x - 24, y, x, y + (a ? -24 : 24));
    box(g, '#8a5a0c', -42, -36, 92, 62, 6); box(g, CREAM, -40, -34, 88, 58, 5); paw(g, 4, -2, 1.55, RED);
    line(g, '#ffd35c', 3, -48, -64, -48, 68);
  });
  const hop = reducedMotion ? 0 : Math.max(0, Math.sin(frameCount * 0.05)) * 3;
  putSprite(ctx, s, b.x + b.w / 2, b.y + 78 - hop, 1.02);
  panel(b.x, b.y + b.h - 54, b.w, 50, 25, 'rgba(26,16,48,.86)');
  const key = !isTouchUI(), x = b.x + (key ? 62 : 22), y = b.y + b.h - 20;
  if (key) keycap('L', b.x + 32, b.y + b.h - 30, 34);
  label('Scrapbook', x, y, 26, CREAM, { align: 'left' }); label(found + '/15', b.x + b.w - 20, y, 27, '#aef5ff', { font: FD, align: 'right' });
}
function diplomaButton(b, grade) { // rolled up in the other corner, ready to unroll again
  const s = sprite('titleDiploma', 250, 170, g => { g.save(); g.shadowColor = 'rgba(20,8,40,.45)'; g.shadowBlur = 16; g.shadowOffsetY = 8; g.rotate(-0.2); box(g, '#8a6a34', -96, -31, 192, 62, 26); g.restore(); g.rotate(-0.2); g.scale(3.1, 3.1); paintScroll(g); });
  putSprite(ctx, s, b.x + b.w / 2, b.y + 82 - (reducedMotion ? 0 : Math.max(0, Math.sin(frameCount * 0.05 + 2)) * 3));
  panel(b.x, b.y + b.h - 54, b.w, 50, 25, 'rgba(26,16,48,.86)');
  const key = !isTouchUI(), y = b.y + b.h - 20;
  if (key) keycap('P', b.x + 32, b.y + b.h - 30, 34);
  label('Diploma', b.x + (key ? 62 : 22), y, 26, CREAM, { align: 'left' }); label(grade, b.x + b.w - 22, y, 27, GOLD, { font: FD, align: 'right' });
}
function paintScroll(g) { // 62 x 40, centred
  box(g, '#8a6a34', -31, -10.5, 62, 21, 9); box(g, lin(g, 0, -9, 0, 9, '#fffdf2', '#f0dcae'), -29.5, -9, 59, 18, 8); disc(g, '#d9b980', 27, 0, 3.4, 7.4); disc(g, '#fff6df', 27, 0, 1.6, 4); box(g, RED, -6, -10.5, 11, 21, 2); poly(g, RED, -4, 8, -11, 19, -2, 16, 5, 19, 3, 8); disc(g, GOLD, -0.5, 0, 4.6);
}
function drawTitle() {
  const S = titleShow, span = 2200, t = frameCount;
  if (S.mode !== undefined) { gameMode = clickedMode = S.mode; S.mode = undefined; } // back from looking at an old diploma
  if (typeof freeCommencement === 'function') freeCommencement();
  if (mapArt) freeMap();
  if (!reducedMotion) S.x += 5 * Math.max(0, Math.min(8, t - (S.seen === undefined ? t : S.seen)));
  S.seen = t;
  if (S.x > span) { S.x = 0; S.city = (S.city + 1) % CITIES.length; }
  currentLevel = S.city;
  if (S.ground && S.ground.city !== S.city) { freeLayers([S.ground]); S.ground = null; }
  if (!S.ground || S.ground.city !== S.city || Math.abs(S.ground.scale - Math.min(renderScale, 1.25)) > 0.05) { S.ground = makeLayer(W + span + 20, 760, 200, (g, w) => CITIES[S.city].ground(g, -40, w + 40, GROUND_Y, seeded(S.city + 3), 168)); S.ground.city = S.city; }
  const cam = 200 + S.x * 1.2; drawBackground(cam); const keep = camera.x; camera.x = cam; drawAir(false); drawLayer(S.ground, -S.x);
  footShadow(ctx, W / 2 - 6, GROUND_Y + 4, 88);
  // Scotty, forever running
  ctx.save(); ctx.translate(W / 2 - 12, GROUND_Y + 2); ctx.scale(1.9, 1.9);
  if (!reducedMotion) { for (const [k, s] of anim.scarf.entries()) { s[0] = [0, -41]; for (let i = 1; i < s.length; i++) s[i] = [-i * 5.6, -41 - i * 0.6 + Math.sin(t * 0.3 - i * 0.9 + k * 1.2) * i * 0.95 + k * 3]; } }
  paintScotty(ctx, { t, move: reducedMotion ? 0 : 1, phase: t * 0.32, rim: CITIES[S.city].rim, scarf: anim.scarf, ear: Math.sin(t * 0.6) * 0.06, blink: t % 170 < 7 }); ctx.restore();
  if (!reducedMotion && everyFrames('titleDust', 5)) dust(cam + W / 2 - 60, GROUND_Y + 2, 1, 1.6);
  drawParticles(); drawAir(true); drawVignette(); camera.x = keep;

  const lg = logo(), bob = breathe(0.04) * 4; ctx.drawImage(lg, W / 2 - 600, 2 + bob, 1200, 280);
  routeRibbon(258, S.city, S.x / span);

  if (t - S.asked > 30 || t < S.asked) { S.run = savedRun(); S.asked = t; }
  const touch = isTouchUI(), modes = [
    { name: 'NORMAL', color: GOLD, info: ['5 lives', S.run && bestGrade(S.run, 0) !== 'A+' ? 'A+ in a new game' : 'Play for an A+'] },
    { name: 'ASSIST', color: '#7ff0cf', info: ['You can\u2019t die', 'Best grade: C'] },
    { name: 'INVINCIBLE', color: '#b9c8ff', info: ['Fly with a shield', 'Grade: Pass'] },
  ];
  modes.forEach((m, i) => {
    const on = gameMode === i, x = MODE_BOX.x + i * MODE_BOX.step, y = MODE_BOX.y - (on ? 3 + breathe() * 2 : 0);
    if (on) putSprite(ctx, sprite('modeGlow' + i, MODE_BOX.w + 100, MODE_BOX.h + 100, g => { g.shadowColor = m.color; g.shadowBlur = 68; box(g, m.color, -MODE_BOX.w / 2 - 5, -MODE_BOX.h / 2 - 5, MODE_BOX.w + 10, MODE_BOX.h + 10, 31); }), x + MODE_BOX.w / 2, y + MODE_BOX.h / 2); // a blurred edge is slow, so it is painted once
    panel(x, y, MODE_BOX.w, MODE_BOX.h, 26, on ? 'rgba(30,18,58,.97)' : 'rgba(26,16,48,.78)');
    ctx.globalAlpha = on ? 1 : 0.84; modeIcon(i, x + 50, y + 54);
    label(m.name, x + 92, y + 66, 35, on ? m.color : '#fff', { font: FD, align: 'left', max: 212 }); label(m.info[0], x + MODE_BOX.w / 2, y + 118, 28, '#fff'); label(m.info[1], x + MODE_BOX.w / 2, y + 153, 28, '#e3dbf5'); ctx.globalAlpha = 1;
  });
  const b = titleButtons(S.run), red = ['#ff5a6e', '#c41230', '#6d0a1c'];
  if (b.resume) {
    bigButton(b.resume, 'CONTINUE: ' + CITIES[S.run.level].short.toUpperCase(), runWords(S.run), 'SPACE', ['#ffe58a', '#f0a51e', '#8a5205'], INK, true);
    bigButton(b.start, 'NEW GAME', '', 'N', red, '#fff');
  } else bigButton(b.start, touch ? 'TAP TO START' : 'PRESS SPACE', '', '', red, '#fff', true);
  if (b.book) scrapbook(b.book, loreCount());
  if (b.paper) diplomaButton(b.paper, keptDiploma().grade);
  const how = gameMode === 2 ? (touch ? 'Hold UP or DOWN to fly' : 'Arrow keys fly   \u2022   ESC pause   \u2022   M sound') : (touch ? 'Tap JUMP again in the air to double jump' : '\u2190 \u2192 move   \u2022   SPACE jump, twice to double jump   \u2022   ESC pause   \u2022   M sound');
  panel(W / 2 - 440, 890, 880, 52, 26); label(how, W / 2, 925, 27, CREAM, { max: 840 });
}

// --- Level intro: a boarding pass over the airline's route map ---------------------------
// Coastlines from Natural Earth (public domain), thinned out; land only, no borders.
const LAND = 'AUOOsbs9sj_s_s_s_s_s_s_r_s^s_s_s_s_s_s_s_s_s_s_s_r_s_s_s_s^s_s_s_s_s_s_s_s_s_r_s_s_s_s_s_s_s^s_s_s_s_s_r_s_s_s_s_s_s_s_s_s_s^s_s_r_s_s_s_s_s_ssxsAsAsAsAsAsAsAs@s?sjjqzxntx7CV9c7z4pslamie;Pas+lci+prkQOxlNTWmk0sjNjrio4fwZjhY&IyQofUksmnvxmkwwmeku7a0m5bxtzislDxsyX?Z3FO7g[a+y[m:m,j0ebl0nnw8h+xsb6b?oaqzolrxelq0hXMVLVqRpRjlxoZhj0c}b}q@p?mtqhdod770bss0hrg9mrgqmuRpjvRvntp2pvmsdmjug1jvd.nqmxqnkstooqwszb6iqsuoqqzgv3vuuptkpnsp0p*u.=seunym8o2gfZpuporgiqokjqokisdnopsnQhlnlrgnhqlnhqotpyp8qvt5n1myj+hyoyp1tzm3iypxsxY!mtw7kai0l5rpvl0ixf4Xympruj3kxirivf3l1Svotwvn2o=Wroknzt3hyr1w0r0x!vzxxqpewsnrrjeUeTYYVcVQnrromprmjeoezjqntnrowc1lqmtmtIOXOX1ARdpSTNARQoQodxm7v3P_o:o,R_s=2,2.l:k:0ujtb;a;z1yrlww[e0Wmm5a2QjPjUxLjU7U7g:b5v0bxt15tewl17%j>:_78!72&.62+>l&6^w~w5ommyhkd:m,lxi&h3xs53z3t1puo9qun8s.l*00ruqqurqvqtuwq8uxy1.wvq+wxkqluimjqc0mtqmlrntqwdszvjsuuoxtvjvtvvpwupuuupwuvkrtxxw.sqtut0tlusv=r80=txoxtvowt8n2u1r3wwyozU5U4-1lx4zGjql6mTle23zau0vkytnhrgjsjlteUxnuo1orqdsfjtuxvlsiwfptpwpmuupnvvppsnyprsnzkotupnr6mtmmvnrxnprnuxhnwpppxqpqusxmxvvyt1pvtkvgroyvtosmyk0v6M*M*jotg/Y>Ycvokzlhho/K=J=RfQtrfThifxlVYJkf5Xpu/lp0[n17y@q?p1=ync-wvSyoz(un2.p67,xlt0spw76^vb*t22tjtvv*yphyqfjvi7m8x8kkx^z5o94nmyrq9z2!pt3lsp0)w(vb0RoQnc0t;<+k1WscYKeqa+jQgzrjVNks4V&UbSx01gt+1Zjx3mv;uVroz+tcv#xes1w2ps0=ryxaq%6muzy|s|s|s>s|s|s|sMsNsMs?sue:kzvdzvw@myum05w^s~s^s~s^s~s^s^s~s^s~s^s^s~s^s~s^s~s^sAsAsAsAsAsAsAsAsBsAsAsAsAsAsAsAsAsAsAsAsAsAsAsAsBsAsAsAsAsAsAsAsAsAsAsAsAsAsAsAsAsBsAsAsAsAsAsAsAsAsAsAsAsAsAsAsAsBsAsAsAsAsAsAsAsAs ItOO^s_s^sRsRszsblHz_jMdJx#iTlcZqezk3wwa=v;i;h#stX-cnp0u0nowwwwouvpuuvr+k1&+o5c145j0z0mz_u.f-qqjir6ljn+rmk#x7-3hmr3omo1uln5rno4ngq=ipl&nPf/1=lujnryoAaMsMroqnljreifv3prnfjOfvqlp3wwy!2225y!z4oqrvrrpiomukq0rvq1smmxsvj9m0vyprqxrSmsqlssqgkmvrvvxqr90vpsuzudsywptqphoruoplttohoptrqpssvomiqmiuqopynwsrvuokqsunqtuptroerhnswtpoovrrmsukhsumwwxoqrpyhjgu0qsswosvupttxvvlqujptwojvuxpn2nqqmx0mqppuxoiuyrupxsxho1tmpunprusqysspuvtqooktxqppputqyqjqrtnkrvspkqhilqsqqttqlite0fsmryrqrxtozcriommrsuuskzpxuuqrswproyvwptsprtt3i2muiopyqrluutjquvioutqwrpkslqmuqptsyttputsqpqzooqkxsoquoqnutvluoqdtsvrpjpvtpssvnkjnutmtuqkotrpqtrroouvptlvnmcqatnxnrpsvowyf6Zyrzn/xwsxqutrvzxu5vw/x0qruvsvqrnkfvspqurpjqtsvoovqqcml0qwu0r1u2szqxopsvqvsruuquqqqunpmsfrvqqsmtpqp0f9g@y8d5=uxyxxrrqvx0s93vrupjowjomwhw2p29xsuorrvvvwl0rwqvl-tvp0q6wmt,tiquout9kkk,nzkqjzw0f?w&a5PQQ+zxh3vpi=/!hsd50)n?Y+oyRcVcVjqrUqTaBijSqDVrMMJ69lweNdcIum0u4pa5hxcdeDorXRttf6qrnftyqgXYh9htlXXhsyqhe3kVpphlslw4yan7zanuygw8puymwxojqc47tix0yk84qfxw1et95okzwrkt30snwzxmw2!gpnz0-n-3.3.s}z{z{p%R-Q-e#d#U!r889rxnmmws40-4w+!p!i7ysc1hkxlkppzTye8puullxtyquuuY+wsqxiqYzjtT/ivrrurencvixYzh0dvnxixk3wuquvzoxqyY-vsntpxvskwqstuorrwvvqug0symtmxi7o0twkwprkwvb9aum0hurrvuqvjyjsmvqtu1krpnpozb4s0pymwqvoqe2zuuqquvxj2kwa[jwrvXysxf4tymvrvtvvpqx0tjsrpnutukzr1nxu4o5w1t:0sjtuwquvtpsm6-ptqonxxsmoqyvuynwuwlvvvortwppnuwtpssxqolupwuxqootnrotxtax2xhswzzppzhis3hy5qmyhmlwz+oos0ngn6hnxyZ2vzW7vgh0ks1nnpM50vouVsUsH4koyponLkzyjsx1.uiv0vHgvpdk0oTfSeUmUl@6@5z8Yrqmezbnxxk4xwYjdz+wS0+7[xmzywSrSrkyztaw^s_s^t^s_s^s^s_s^t_s^s^s_s^s^t_s^s g?FjsFsGsFsFsFsGsFs}s}sTXsVhT0y;g?g!xpo10lk-y:tm;+~235s&s& gUHs:fWa-ShtpZjqoXikmpo2fvhlqzere<z38mv5<.69 P/OO{s{s}s{s{sFsGsFsFsFsGsFsSj1meq3mUizrtljejtylXvzxfrtyTrjxxxdwxxb04whv5ujxunfoo26xXq*wRs]sHsGsHsGsHsGs^s^s~s^s^s^s^s~s^s^s Y7Ff2OpmnxkNjNkNbkdyl!y6v,u.!09#zs Y!MBMgli8R3g1njqrknntjup1q2l3r+ur/mwqstvwrrwntsqqvt12oxtvwl0itrkpvs5V94snwwx+rs6Tu d>Hd2s!W!Von2v4N4pqPhrX9Z%Y#N@q04o S.Ncij.rdhyrhq9q*aunkt2opo9ofi2phoPpOo&8drev4wsymrwv8uj5ywZpv4nvmjx7jr3--r JhOO~s~s^s~s~s~sWrria12uHq{XpnnyxjopG3;aTyTyY7VsUrz2+lpx=ukx=sIsIsIsIs RgOO-iTkSkEw30Uv8vXv4vnu,svlzz:s,s M(MvfZyx0i+unj3vjj2vshgqr3ci20WsVs.(7x SaM<3tylknsaKllyyu2whr2yguxwnx@0 g?G&sldunmzf50lfzksXh5t0lqtRlrj#7{9qs1sl fPGG5k}rxk6rrkFyFygz005r J{Jf*pxn+nwppstr8osozs0orqkqasksyyivm0lsazrqntpuwtrujsfkjsyurvwv=x JyOH.l.kLvciYx1xx91n g-I#1rmMyUs2slqzgrv0kvp3ytu,xt LdA@<XQuQuyrq1vl4rgx0xhu5x LBI|2u2qvoxsoq1qwpoohugrrqpnlyesoqmwvv6pwuoxtvlvxu1q cIH%-Tgfk0x!ov E?Mm9pzk0pyntqpqntiwvwlplxW54r g+JZpmm4z73vjU NvG*4qighqpyu12t fyI_jcfvy48t U&LDndV1ry@s UQLesbipr1p36s B}NVypXorx8u MVL]utqpwtwxvoqqhrqvy1xurlmo MOMXavkwut5q3osq KlI@1pupirmtnwwuys W^K=mpuphopsoxytsu8u V;K/+qtqxurpergwsuvs L8I?xsqpirossx3r L<L~8surnqsqntsuprkupvwwrpvp K|Lfytkpgqvv5vqq MWH)jswurwztrl V/LLzouovrrrptqvhwxu';
const LAKES = [[-92.1, 46.7, -90.4, 47.6, -88.2, 48.6, -86.5, 48.7, -84.8, 47.9, -84.6, 46.5, -86.6, 46.5, -87.6, 46.6, -88.2, 47.4, -89.5, 46.9], [-87.8, 42, -87.2, 41.7, -86.4, 42.2, -86.3, 44.7, -85.4, 45.2, -85, 45.9, -87, 45.8, -87.9, 44.7, -87.6, 43.8], [-84.6, 45.9, -82.4, 46, -80.9, 45.8, -80.2, 44.6, -81.5, 44.6, -81.8, 43.3, -82.5, 43.1, -82.7, 44, -83.9, 43.8, -83.3, 45], [-83.3, 41.8, -82.4, 41.5, -81.2, 41.8, -79, 42.8, -80.3, 42.7, -81.8, 42.4], [-79.7, 43.3, -78.8, 43.4, -76.6, 43.5, -76.3, 44, -77.7, 44, -79.2, 43.8], [31.8, -0.9, 32.4, 0.2, 34, 0.2, 34.2, -1, 33.4, -2.4, 31.9, -2.6], [29.1, -3.4, 29.6, -4.5, 30.7, -7, 31.2, -8.6, 30.5, -8.4, 29.6, -6.6, 29.1, -5]];
const RANGES = [[-122, 49, -106, 34, 17], [-82.5, 36, -77.5, 40.4, 5], [6, 45, 14, 47, 4], [70, 30, 78, 32, 4], [36, 9, 40, 12, 3], [29.3, -4, 30.4, 1.6, 4], [-8, 31, 4, 35, 4], [44, 32, 54, 38, 4], [41, 43, 47, 42, 3]]; // mountains: from, to, how many
const mercator = lat => Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360)) * 180 / Math.PI;
const STOPS = { DOH: [51.6, 25.3], KGL: [30.1, -2], SJC: [-121.9, 37.4], MIA: [-80.3, 25.8], PIT: [-80.2, 40.5] };
// One per leg: [longitude, latitude, pixels per degree] in the middle of the picture, and the point the route bends towards
const LEGS = [{ see: [-14, 32.5, 8.6], bend: [-14, 56] }, { see: [42, 11.9, 11.6], bend: [51, 8] }, { see: [-46, 20.8, 7.2], bend: [-45, 50] }, { see: [-101, 33.4, 18.5], bend: [-100, 41] }, { see: [-87, 33.4, 18.5], bend: [-72, 33] }], MAP_Y = 335;
let mapArt = null; // { level, scale, c }
function freeMap() { if (mapArt) freeCanvas(mapArt.c); mapArt = null; }
function mapPoint(leg, lon, lat) { const [a, b, k] = LEGS[leg].see; return [W / 2 + (lon - a) * k, MAP_Y - (mercator(lat) - mercator(b)) * k]; }
function readLand() { // two letters a point: steps of a tenth of a degree
  const C = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+-*/=.,:;!?@#%&()[]{}<>|~^_', n = C.length;
  return LAND.split(' ').map(s => { const v = i => C.indexOf(s[i]); let x = v(0) * n + v(1) - 1700, y = v(2) * n + v(3) - 600; const out = [[x / 10, y / 10]]; for (let i = 4; i < s.length; i += 2) { x += v(i) - 44; y += v(i + 1) - 44; out.push([x / 10, y / 10]); } return out; });
}
function paintMap(g, leg) {
  const k = LEGS[leg].see[2], P = (lon, lat) => mapPoint(leg, lon, lat), r = seeded(leg * 7 + 3), z = k / 10;
  const trace = rings => { g.beginPath(); for (const q of rings) { q.forEach(([a, b], i) => { const [x, y] = P(a, b); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); } };
  const land = readLand(), coast = () => trace(land);
  g.lineJoin = g.lineCap = 'round';
  g.fillStyle = lin(g, 0, 0, 0, H, '#1d6f8f', '#1a5a86', '#1b3f73', '#1c2a5c'); g.fillRect(0, 0, W, H);
  g.fillStyle = rad(g, 620, 200, 900, 'rgba(150,235,230,.38)', 'rgba(120,210,220,.1)', 'rgba(0,0,0,0)'); g.fillRect(0, 0, W, H);
  for (let i = -180; i <= 135; i += 15) { const x = P(i, 0)[0]; line(g, 'rgba(255,255,255,.1)', 1.6, x, 0, x, H); } for (let i = -45; i <= 75; i += 15) { const y = P(0, i)[1]; line(g, i ? 'rgba(255,255,255,.1)' : 'rgba(255,226,160,.35)', i ? 1.6 : 2.4, 0, y, W, y); }
  for (let i = 0; i < 90; i++) { const x = r() * W, y = r() * H; g.strokeStyle = 'rgba(210,245,250,.28)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 13, y); g.quadraticCurveTo(x - 7, y - 6, x, y); g.quadraticCurveTo(x + 7, y - 6, x + 13, y); g.stroke(); }
  coast(); for (const [w, a] of [[34, 0.1], [22, 0.14], [11, 0.2]]) { g.strokeStyle = `rgba(170,240,235,${a})`; g.lineWidth = w; g.stroke(); }
  g.save(); g.translate(3, 9); g.fillStyle = 'rgba(8,20,56,.42)'; coast(); g.fill('evenodd'); g.restore();
  coast(); g.strokeStyle = '#fff3d0'; g.lineWidth = 4; g.stroke(); g.fillStyle = '#ecd9a4'; g.fill('evenodd');
  g.save(); coast(); g.clip('evenodd'); // climates, very roughly
  const wash = (lon, lat, rx, ry, col, a) => { const [x, y] = P(lon, lat); g.save(); g.translate(x, y); g.scale(rx * z / 100, ry * z / 100); g.fillStyle = rad(g, 0, 0, 100, alphaHex(col, a), alphaHex(col, a * 0.75), alphaHex(col, 0)); g.fillRect(-100, -100, 200, 200); g.restore(); };
  for (const [lon, lat, rx, ry, col, a] of [[-82, 40, 210, 130, '#6fb35a', 0.95], [-92, 33, 150, 90, '#8fc060', 0.7], [-120, 47, 110, 130, '#5da15c', 0.8], [-112, 34, 110, 70, '#e9b46a', 0.75], [-62, -6, 230, 200, '#4c9f58', 0.95], [-92, 15, 130, 70, '#5fae58', 0.8], [22, -1, 180, 120, '#4c9f58', 0.95], [30, -2, 120, 90, '#63b45a', 0.7], [8, 23, 330, 110, '#f2c274', 0.8], [48, 23, 130, 100, '#f2c274', 0.8], [15, 50, 260, 90, '#7dba62', 0.85], [28, -20, 150, 110, '#b8c06a', 0.8], [78, 22, 90, 120, '#8fbf60', 0.8], [-85, 62, 460, 110, '#f4f7fb', 0.95], [-42, 72, 260, 260, '#ffffff', 1], [40, 66, 400, 90, '#e8eff2', 0.8]]) wash(lon, lat, rx, ry, col, a);
  coast(); g.strokeStyle = 'rgba(120,80,30,.35)'; g.lineWidth = 9; g.stroke();
  g.fillStyle = lin(g, 0, 0, W, H, 'rgba(255,255,255,.22)', 'rgba(255,255,255,0)', 'rgba(80,30,60,.2)'); g.fillRect(0, 0, W, H);
  g.restore();
  trace(LAKES.map(q => { const o = []; for (let i = 0; i < q.length; i += 2) o.push([q[i], q[i + 1]]); return o; })); g.fillStyle = '#3f93ae'; g.fill(); g.strokeStyle = '#fff3d0'; g.lineWidth = 2; g.stroke();
  for (const [a, b, c, d, n] of RANGES) for (let i = 0; i < n; i++) { const t = n > 1 ? i / (n - 1) : 0, [x, y] = P(a + (c - a) * t + (r() - 0.5) * (n > 9 ? 9 : 1), b + (d - b) * t), s = (8 + r() * 5) * Math.sqrt(z); poly(g, '#a5744f', x - s, y, x, y - s * 1.35, x + s, y); poly(g, '#7f5544', x, y - s * 1.35, x + s, y, x + s * 0.15, y); poly(g, '#fff', x - s * 0.34, y - s * 0.9, x, y - s * 1.35, x + s * 0.34, y - s * 0.9, x + s * 0.08, y - s * 0.72); }
  if (leg === 0 || leg === 2) { // a whale out in the Atlantic, minding her own business
    const [x, y] = P(-34, leg ? 22 : 27); g.save(); g.translate(x, y); g.scale(0.9, 0.9); g.fillStyle = lin(g, 0, -20, 0, 18, '#3d6fa8', '#24406e'); g.beginPath(); g.moveTo(-46, 6); g.quadraticCurveTo(-40, -24, -4, -22); g.quadraticCurveTo(24, -18, 38, -4); g.quadraticCurveTo(44, -10, 40, -22); g.quadraticCurveTo(52, -16, 54, -8); g.quadraticCurveTo(62, -16, 70, -12); g.quadraticCurveTo(66, 4, 48, 6); g.quadraticCurveTo(20, 16, -46, 6); g.fill();
    disc(g, '#fff', -30, -4, 3); disc(g, INK, -30.6, -4, 1.6); g.strokeStyle = '#dff6fb'; g.lineWidth = 3; g.beginPath(); g.moveTo(-18, -26); g.quadraticCurveTo(-18, -42, -30, -42); g.moveTo(-18, -26); g.quadraticCurveTo(-18, -42, -6, -42); g.stroke(); box(g, 'rgba(210,245,250,.5)', -56, 8, 116, 3, 1.5); g.restore();
  }
  { const [x, y] = [[96, 1350, 110, 1450, 1330][leg], [500, 420, 400, 330, 330][leg]]; g.save(); g.translate(x, y); g.globalAlpha = 0.9; g.strokeStyle = '#ffe9b8'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 40, 0, TAU); g.stroke(); for (let i = 0; i < 8; i++) { g.save(); g.rotate(i * Math.PI / 4); const l = i % 2 ? 34 : 56; poly(g, '#ffe9b8', 0, -l, 7, -8, 0, 0); poly(g, i ? '#c79a4a' : RED, 0, -l, -7, -8, 0, 0); g.restore(); } labelOn(g, 'N', 0, -62, 24, '#ffe9b8', { font: FD }); g.restore(); }
  g.fillStyle = rad(g, W / 2, 360, 1080, [0, 'rgba(20,8,50,0)'], [0.6, 'rgba(20,8,50,0)'], [1, 'rgba(20,8,50,.6)']); g.fillRect(0, 0, W, H);
}
function routePoint(leg, view, t) { // where the plane is on a leg, and which way it points
  const a = STOPS[leg ? CITIES[leg - 1].airport : 'PIT'], b = STOPS[CITIES[leg].airport], c = LEGS[leg].bend;
  const p = [a, c, b].map(q => mapPoint(view, q[0], q[1])), u = 1 - t, f = i => u * u * p[0][i] + 2 * u * t * p[1][i] + t * t * p[2][i], d = i => 2 * u * (p[1][i] - p[0][i]) + 2 * t * (p[2][i] - p[1][i]);
  return [f(0), f(1), Math.atan2(d(1), d(0))];
}
function warmCity() { // while the map is up, paint the city below a few slices a frame, so play starts without a hitch
  loadScene(currentLevel); const start = performance.now();
  for (const L of [scene.sky, ...scene.layers.map(l => l.img), scene.terrain, ...scene.front.map(l => l.img)]) if (L) for (let i = 0; i <= Math.min(Math.ceil(L.w / SLICE) - 1, Math.floor(W / SLICE) + 1); i++) if (!L.slices.has(i)) { paintSlice(L, i); if (performance.now() - start > 5) return; }
}
function drawLevelIntro() {
  const v = Math.min(currentLevel, LEGS.length - 1), info = city(), fl = flavour(), age = INTRO_FRAMES - levelIntroTimer, scale = Math.min(renderScale, 1.25);
  camera.x = 0;
  if (!mapArt || mapArt.level !== v || Math.abs(mapArt.scale - scale) > 0.05) {
    freeMap(); const c = document.createElement('canvas'); c.width = Math.round(W * scale); c.height = Math.round(H * scale); const g = c.getContext('2d'); g.scale(scale, scale); paintMap(g, v); mapArt = { level: v, scale, c };
  } else warmCity();
  const zoom = reducedMotion ? 1 : 1.07 - 0.07 * Math.min(1, age / 150);
  ctx.save(); ctx.translate(W / 2, MAP_Y); ctx.scale(zoom, zoom); ctx.translate(-W / 2, -MAP_Y); ctx.drawImage(mapArt.c, 0, 0, W, H);
  // the route so far, the leg being flown, and what is still to come
  const fly = reducedMotion ? 0.6 : Math.min(1, Math.max(0, (age - 8) / 112)), at = fly * fly * (3 - 2 * fly);
  for (let leg = v ? 1 : 0; leg < CITIES.length; leg++) {
    const [ax, ay] = routePoint(leg, v, 0), [bx, by] = routePoint(leg, v, 1), n = Math.max(6, Math.min(70, Math.round(Math.hypot(bx - ax, by - ay) / (leg === v ? 23 : 17))));
    for (let i = 1; i < n; i++) { const t = i / n, [x, y] = routePoint(leg, v, t); if (x < -20 || x > W + 20 || y < -20) continue; const done = leg < v || (leg === v && t < at); if (leg === v) disc(ctx, 'rgba(20,8,50,.35)', x + 1, y + 3, done ? 5.5 : 4); disc(ctx, done ? (leg === v ? '#ffffff' : GOLD) : 'rgba(255,255,255,.55)', x, y, leg === v ? (done ? 5.5 : 3.6) : 3); }
  }
  CITIES.map((c, i) => i).sort((a, b) => (a === v) - (b === v)).forEach(i => { // pins, the destination last
    const [x, y] = mapPoint(v, ...STOPS[CITIES[i].airport]), here = i === v, land = here ? Math.max(0, Math.min(1, (age - 116) / 14)) : 0, s = here ? 1.1 + Math.sin(land * Math.PI) * 0.25 : 0.78;
    if (x < -40 || x > W + 40) return;
    if (here) { const k = reducedMotion ? 0.5 : (frameCount % 50) / 50; ctx.globalAlpha = 1 - k; ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(x, y, 14 + k * 46, 7 + k * 23, 0, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; }
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); disc(ctx, 'rgba(10,5,40,.4)', 0, 2, 14, 6);
    const pin = r => { ctx.beginPath(); ctx.moveTo(0, 2); ctx.quadraticCurveTo(-8, -20, -r, -44); ctx.arc(0, -52, r + 1, Math.PI * 0.89, Math.PI * 0.11); ctx.quadraticCurveTo(8, -20, 0, 2); ctx.closePath(); };
    pin(31); ctx.fillStyle = '#fff'; ctx.fill(); pin(27); ctx.fillStyle = here ? RED : i < v ? '#e0a020' : '#8d86a8'; ctx.fill(); ctx.globalAlpha = i > v ? 0.75 : 1; drawCoin(0, -52, 1, i, 0.72); ctx.globalAlpha = 1; ctx.restore();
    const side = here && v !== 1 && v !== 2 ? 1 : -1, tx = x + side * 40 * s, w = here ? 92 : 68; box(ctx, here ? RED : 'rgba(26,16,48,.85)', side > 0 ? tx : tx - w, y - (here ? 82 : 60), w, here ? 44 : 34, 10); label(CITIES[i].airport, tx + side * w / 2, y - (here ? 48 : 34), here ? 34 : 25, '#fff', { font: FD });
  });
  if (at < 1 || age < 124) { const [x, y, a] = routePoint(v, v, at), up = Math.sin(Math.PI * at), s = 0.82 + up * 0.3; for (const [dy, sh] of [[16 + up * 26, 1], [0, 0]]) { ctx.save(); ctx.translate(x + (sh ? 8 : 0), y + dy); ctx.rotate(a); ctx.scale(s, s); if (sh) { ctx.globalAlpha = 0.28; disc(ctx, '#0a0528', 0, 0, 58, 9); poly(ctx, '#0a0528', 16, 0, -20, 56, -28, 56, -10, 0, -28, -56, -20, -56); } else putSprite(ctx, airwaysJet(), 0, 0); ctx.restore(); } }
  ctx.restore();
  const flying = v > 0 && at < 1; routeRibbon(16, flying ? v - 1 : v, flying ? at : 0, v);
  drawPass(info, fl, v, age);
  label(isTouchUI() ? 'Tap to go' : 'Press SPACE to go', W / 2, 944, 31, '#fff', { outline: 8 });
}
function drawPass(info, fl, v, age) {
  const slide = reducedMotion ? 0 : Math.pow(Math.max(0, 1 - age / 24), 3), w = 1120, h = 366, x = W / 2 - w / 2, y = 528 + slide * 560, stub = 286, sx = x + w - stub;
  ctx.save(); ctx.translate(W / 2, y + h / 2); ctx.rotate(-0.012 + slide * 0.1); ctx.translate(-W / 2, -y - h / 2);
  card(x, y, w, h, 28, CREAM);
  ctx.save(); roundPath(ctx, x, y, w, h, 28); ctx.clip();
  ctx.fillStyle = tartanFill(ctx); ctx.fillRect(x, y, w, 70); box(ctx, 'rgba(120,0,25,.62)', x, y, w, 70); label('SCOTTY AIRWAYS', x + 34, y + 49, 38, '#fff', { font: FD, align: 'left' }); label('BOARDING PASS', sx - 28, y + 47, 27, '#ffe3e3', { align: 'right' }); label(info.airport, sx + stub / 2, y + 50, 40, '#fff', { font: FD });
  box(ctx, '#f6e6c8', sx, y + 70, stub, h); cityTrim(info.id, x, y + 70, w, 18); ctx.restore();
  ctx.setLineDash([4, 13]); ctx.lineCap = 'round'; line(ctx, '#c9b48e', 5, sx, y + 100, sx, y + h - 14); ctx.setLineDash([]); ctx.lineCap = 'butt';
  const from = v ? CITIES[v - 1].airport : 'PIT';
  label(from, x + 34, y + 168, 76, '#8d7fa6', { font: FD, align: 'left' }); line(ctx, '#b9a9cf', 5, x + 190, y + 142, x + 262, y + 142); poly(ctx, '#b9a9cf', x + 258, y + 130, x + 280, y + 142, x + 258, y + 154); label(info.airport, x + 300, y + 168, 76, RED, { font: FD, align: 'left' });
  label(info.name, x + 34, y + 226, 46, INK, { font: FD, align: 'left', max: 460 }); label(info.subtitle, x + 34, y + 260, 27, '#6d5c86', { align: 'left', max: 460 });
  label(fl.hello, sx - 30, y + 152, 42, fl.ink, { font: FD, align: 'right', max: 300 });
  const f = (k, t, fx, max) => { label(k, fx, y + 304, 21, '#8a769a', { align: 'left' }); label(t, fx, y + 338, 32, INK, { align: 'left', max }); };
  f('PASSENGER', 'Scotty', x + 34, 150); f('LEVEL', (v + 1) + ' of ' + CITIES.length, x + 214, 130); f('WAITING AT THE GATE', info.boss ? info.boss.name : 'Nobody. Enjoy!', x + 370, sx - x - 392);
  { // rubber stamp
    const k = reducedMotion ? 1 : Math.min(1, Math.max(0, (age - 34) / 7)); if (k > 0) { ctx.save(); ctx.translate(sx - 170, y + 222); ctx.rotate(-0.09); ctx.scale(2 - k, 2 - k); ctx.globalAlpha = k * 0.92; ctx.strokeStyle = fl.ink; ctx.lineWidth = 5; roundPath(ctx, -142, -31, 284, 62, 10); ctx.stroke(); ctx.lineWidth = 2; roundPath(ctx, -134, -23, 268, 46, 6); ctx.stroke(); ctx.font = '36px ' + FD; const size = Math.min(36, 36 * 250 / ctx.measureText(fl.note).width); label(fl.note, 0, size * 0.35, size, fl.ink, { font: FD }); ctx.restore(); }
  }
  drawCoin(sx + stub / 2, y + 168, 1, v, 1.95); const r = seeded(v + 40); for (let bx = sx + 34; bx < x + w - 34;) { const bw = 2 + r() * 6; box(ctx, INK, bx, y + 250, Math.min(bw, x + w - 34 - bx), 64); bx += bw + 2 + r() * 5; } label('SEAT 1A', sx + stub / 2, y + 345, 25, '#6d5c86');
  ctx.restore();
}

// --- Boss introduction ----------------------------------------------------
function drawBossIntro() {
  const age = 60 - bossIntroTimer, k = reducedMotion ? 1 : Math.min(1, age / 11), out = Math.max(0, (age - 50) / 10), e = 1 - Math.pow(1 - k, 3), [hi, lo] = flavour().stage, [big, px, py] = flavour().poster || [3.5, 0, 0];
  ctx.save(); ctx.globalAlpha = 1 - out;
  box(ctx, 'rgba(20,4,24,.62)', 0, 0, W, H);
  ctx.save(); ctx.translate(W / 2, H / 2 + 30); ctx.rotate(-0.06); ctx.scale(1, e);
  box(ctx, lin(ctx, 0, -170, 0, 170, hi, lo), -W, -160, W * 2, 320); ctx.save(); ctx.beginPath(); ctx.rect(-W, -160, W * 2, 320); ctx.clip(); ctx.globalAlpha *= 0.13; for (let i = -14; i < 16; i++) poly(ctx, '#fff', i * 130 + age * 3, -160, i * 130 + 60 + age * 3, -160, i * 130 - 60 + age * 3, 160, i * 130 - 120 + age * 3, 160); ctx.restore();
  for (const yy of [-186, 158]) { box(ctx, GOLD, -W, yy - 4, W * 2, 38); cityTrim(city().id, -W - 68 + (yy < 0 ? age : 68 - age), yy, W * 2 + 68, 30); }
  ctx.restore();
  const bx = W + 260 - e * 620 - age * 0.7; ctx.save(); // cropped by the band, like a poster portrait
  ctx.beginPath(); ctx.moveTo(W / 2 - 260, -50); ctx.lineTo(W + 50, -50); ctx.lineTo(W + 50, H / 2 + 138); ctx.lineTo(W / 2 - 260, H / 2 + 200); ctx.clip();
  glow(ctx, bx, H / 2 - 40, 380, '#fff0c0', 0.35);
  ctx.translate(bx + px, H / 2 + 300 + py); ctx.scale(-big, big); ctx.lineJoin = ctx.lineCap = 'round';
  city().boss.paint(ctx, { t: age * 1.4, hop: 0, step: 0, charge: 0.35 + Math.sin(age * 0.2) * 0.2, rage: true, hurt: false, rim: '#ffffff' }); ctx.restore();
  const tx = -700 + e * 830 + age * 0.7; box(ctx, INK, tx - 8, H / 2 - 94, 252, 54, 12); label('BOSS FIGHT', tx + 8, H / 2 - 52, 42, GOLD, { font: FD, align: 'left' }); const name = (boss ? boss.name : '').toUpperCase(); ctx.font = '132px ' + FD; const size = Math.min(132, 132 * 790 / ctx.measureText(name).width); label(name, tx - 6, H / 2 + 28 + size * 0.35, size, '#fff', { font: FD, align: 'left', outline: 22 }); label(boss ? boss.title : '', tx, H / 2 + 130, 35, '#fff', { align: 'left', outline: 9, max: 760 });
  ctx.restore();
}

// --- Ways on and ways out: the pause and game over screens -------------------------------
const TONES = { go: [['#ff5a6e', '#c41230', '#6d0a1c'], '#fff'], gold: [['#ffe58a', '#f0a51e', '#8a5205'], INK], mint: [['#b4f9e2', '#4fcfa9', '#1c7a62'], INK], plain: [['#75659f', '#4b3b78', '#241748'], '#fff'] };
function hasScrapbook() { return typeof openScrapbook === 'function' && typeof loreCount === 'function'; }
function openPauseBook() { if (hasScrapbook()) openScrapbook(currentLevel + 1); } // at this city's page; closing it returns to the pause
function menuGrid(first, y, list) { // the main choice across the top, the others in pairs under it
  const w = 500, h = 112, gap = 20; list.forEach((b, i) => Object.assign(b, { x: i === list.length - 1 && !(i % 2) ? W / 2 - w / 2 : W / 2 - w - gap / 2 + (i % 2) * (w + gap), y: y + (1 + Math.floor(i / 2)) * (h + gap), w, h }));
  return [{ ...first, x: W / 2 - w - gap / 2, y, w: w * 2 + gap, h }, ...list];
}
function assistOffer(text) { return gameMode ? [] : [{ text, sub: 'You can\u2019t die' + (usedPassNoPass.some(v => v) ? '' : '. Best grade: C'), tap: 'KeyA', key: 'A', tone: 'mint' }]; }
function titleOffer() { // says truthfully what will be waiting there
  const kept = savedRun(), race = gameState === 'buggy', same = kept && kept.level === currentLevel + (race ? 1 : 0);
  return { text: 'TITLE SCREEN', sub: !same ? CITIES[0].short + ' will start again' : race ? 'Continue later in ' + CITIES[kept.level].short : 'Continue later from this city', tap: 'KeyT', key: 'T', tone: 'plain' };
}
function pauseButtons() {
  return menuGrid({ text: 'CONTINUE', sub: '', tap: 'Space', key: 'SPACE', tone: 'go' }, 312, [
    ...(hasScrapbook() ? [{ text: 'SCRAPBOOK ' + loreCount() + '/15', sub: 'Stories, and hints for the rest', tap: 'KeyL', key: 'L', tone: 'gold' }] : []),
    { text: 'MUSIC: ' + (musicOn() ? 'ON' : 'OFF'), sub: musicOn() ? 'Turn the tune off' : 'Turn the tune on', tap: 'music', key: 'N', tone: 'plain' },
    ...assistOffer('SWITCH TO ASSIST'), titleOffer()]);
}
function overButtons() {
  return menuGrid({ text: 'TRY ' + city().short.toUpperCase() + ' AGAIN', sub: Math.max(run ? run.lives : 0, 5) + ' lives, from the start of the city', tap: 'Space', key: 'SPACE', tone: 'go' }, 460, [...assistOffer('TRY IN ASSIST MODE'), titleOffer()]);
}
function drawButtons(list) { for (const b of list) bigButton(b, b.text, b.sub, b.key, ...TONES[b.tone]); }
function tapButtons(list, x, y) { const b = list.find(q => x > q.x - 10 && x < q.x + q.w + 10 && y > q.y - 10 && y < q.y + q.h + 10); if (b) MENU_ACTS[b.tap] ? MENU_ACTS[b.tap]() : pressed[b.tap] = true; }
function pauseTap(x, y) { tapButtons(pauseButtons(), x, y); }
STATES.gameover = { tap(x, y) { tapButtons(overButtons(), x, y); } }; // its picture is wanted for the contest, so a stray tap does nothing
// The same buttons under the picture, on phones held upright
function uprightButtons(list) {
  const [first, ...rest] = list, name = t => t[0] + t.slice(1).toLowerCase().replace(/\b(assist|silicon|valley|kigali|miami|doha|pittsburgh)\b/g, w => w[0].toUpperCase() + w.slice(1));
  return `<button class="go" data-tap="${first.tap}">${name(first.text)}</button><div class="two">` + rest.map(b => `<button data-tap="${b.tap}"><b>${name(b.text)}</b>${b.sub}</button>`).join('') + '</div>';
}
function pauseMenu() { return uprightButtons(pauseButtons()); }
const MENU_ACTS = { music: () => toggleMusic(), diploma: () => openDiploma() }; // choices the core does not know by a key

// --- Banners ----------------------------------------------------------------
function drawBanner(title, subtitle, dim, color = RED, age = 99) { // `age`: frames since it should appear
  if (age < 0) return;
  const k = Math.min(1, age / 12), pop = reducedMotion ? 1 : 1 + Math.pow(1 - k, 2) * 0.7 - Math.sin(k * Math.PI) * 0.08;
  const won = !paused && (gameState === 'levelComplete' || gameState === 'bossDefeated'), id = city().id, [hi, lo] = won ? flavour().ribbon : ['#ff5266', color];
  box(ctx, `rgba(20,8,40,${dim * k})`, 0, 0, W, H);
  ctx.save(); ctx.globalAlpha = k; ctx.translate(W / 2, H / 2 - 30 - (paused ? 246 : 0)); ctx.scale(pop, pop); ctx.translate(-W / 2, -H / 2 + 30);
  ctx.font = '96px ' + FD; const w = Math.min(1300, Math.max(640, ctx.measureText(title).width + 170)), y = H / 2 - 96, x0 = W / 2 - w / 2, tall = won ? 168 : 132, top = won ? y - 18 : y;
  for (const m of [-1, 1]) { const x = W / 2 + m * w / 2; box(ctx, lo, Math.min(x - m * 26, x + m * 60), top + 34, 86, tall - 16); poly(ctx, lo, x + m * 58, top + 34, x + m * 92, top + 34, x + m * 60, top + 26 + tall / 2, x + m * 92, top + tall + 18, x + m * 58, top + tall + 18); box(ctx, 'rgba(20,8,40,.38)', Math.min(x - m * 26, x + m * 60), top + 34, 86, tall - 16); poly(ctx, 'rgba(20,8,40,.38)', x + m * 58, top + 34, x + m * 92, top + 34, x + m * 60, top + 26 + tall / 2, x + m * 92, top + tall + 18, x + m * 58, top + tall + 18); }
  box(ctx, 'rgba(20,8,40,.4)', x0, top + 14, w, tall, 14); box(ctx, lin(ctx, 0, top, 0, top + tall, hi, lo), x0, top, w, tall, 14);
  if (won) { ctx.save(); roundPath(ctx, x0, top, w, tall, 14); ctx.clip(); cityTrim(id, x0, top, w, 22); cityTrim(id, x0, top + tall - 22, w, 22); ctx.restore(); ctx.strokeStyle = '#fff3d0'; ctx.lineWidth = 3; roundPath(ctx, x0 + 1.5, top + 1.5, w - 3, tall - 3, 13); ctx.stroke(); }
  else { ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 3; ctx.setLineDash([12, 9]); roundPath(ctx, x0 + 10, y + 10, w - 20, 112, 9); ctx.stroke(); ctx.setLineDash([]); }
  label(title, W / 2, y + 100, 92, '#fff', { font: FD, outline: 14, ink: 'rgba(30,8,40,.72)', max: w - 90 });
  if (won) { // the city's coin, a thank-you, and what was collected on the way
    glow(ctx, W / 2, y - 92, 150, '#fff0b0', 0.55); drawCoin(W / 2, y - 92, reducedMotion ? 1 : Math.cos(Math.max(0, 40 - age) * 0.16), currentLevel, 1.9);
    label(flavour().thanks, W / 2, y + 214, 52, GOLD, { font: FD, outline: 14 }); label(subtitle, W / 2, y + 268, 38, '#fff', { outline: 10 });
    const got = collectibles.filter(c => c.collected).length; panel(W / 2 - 216, y + 294, 432, 60, 30);
    drawCoin(W / 2 - 176, y + 324, 1, currentLevel, 0.7); label(got + '/' + collectibles.length, W / 2 - 142, y + 336, 34, '#fff', { font: FD, align: 'left', max: 140 });
    relics.forEach((r, i) => relicPip(W / 2 + 92 + i * 42, y + 324, 17, i < relics.filter(q => q.collected).length));
    line(ctx, 'rgba(255,255,255,.3)', 2, W / 2 + 34, y + 306, W / 2 + 34, y + 342);
  } else if (!paused) label(subtitle, W / 2, y + 208, 38, '#fff', { outline: 10 });
  ctx.restore();
  if (paused) drawButtons(pauseButtons());
}
function drawBossDefeated() { // first the boss's goodbye, then the caption: never both
  const passed = usedPassNoPass[currentLevel], age = passed ? 99 : 180 - levelIntroTimer - 62;
  if (age >= 0) { usedPassNoPass[currentLevel] = true; if (boss) boss.sayT = 0; } // how the city painters know that there is nothing more to say
  drawWorld(); usedPassNoPass[currentLevel] = passed;
  const name = (boss ? boss.name : 'Boss').toUpperCase(), next = CITIES[currentLevel + 1];
  drawBanner(passed ? name + ': PASSED' : flavour().win || name + ' DEFEATED!', !next ? 'Next: commencement!' : AFTER_LEVEL[city().id] ? 'Next: a race to ' + next.short + '!' : 'Next stop: ' + next.name, 0.3, passed ? '#1f7f66' : RED, age);
  drawParticles();
}

// --- Pass/No-Pass -------------------------------------------------------------
function drawPassNoPass() {
  drawWorld(); box(ctx, 'rgba(20,8,40,.86)', 0, 0, W, H);
  cityTrim(city().id, 0, 0, W, 30); cityTrim(city().id, 0, H - 30, W, 30);
  const name = boss ? boss.name : 'The boss', n = gameMode === 1 ? assistBossHits : bossDeathCount;
  if (boss && city().boss) { // the examiner looks on
    ctx.save(); ctx.beginPath(); ctx.arc(W / 2, 134, 84, 0, TAU); ctx.fillStyle = lin(ctx, 0, 50, 0, 218, ...flavour().stage); ctx.fill(); ctx.save(); ctx.clip(); const [k, fx, fy] = flavour().face || [1.75, 0, -98]; ctx.translate(W / 2 - fx * k, 134 - fy * k); ctx.scale(k, k); ctx.lineJoin = ctx.lineCap = 'round'; city().boss.paint(ctx, { t: reducedMotion ? 0 : frameCount, hop: 0, step: 0, charge: 0, rage: false, hurt: false, rim: '#fff' }); ctx.restore(); ctx.strokeStyle = GOLD; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(W / 2, 134, 84, 0, TAU); ctx.stroke(); ctx.restore();
  }
  label('ACADEMIC OPTIONS', W / 2, 308, 88, GOLD, { font: FD, outline: 16 });
  label(name + ' is tough! You\u2019ve ' + (gameMode === 1 ? 'taken ' + n + (n === 1 ? ' hit.' : ' hits.') : 'lost ' + n + (n === 1 ? ' round.' : ' rounds.')), W / 2, 372, 36, '#fff');
  const touch = isTouchUI(), opts = [
    { title: 'FIGHT ON', key: 'SPACE', color: GOLD, deep: '#e09a18', lines: gameMode === 1 ? ['Try the boss again', 'You still can\u2019t die'] : ['Keep your letter grade', 'At least 3 lives'] },
    { title: 'PASS/NO-PASS', key: 'P', color: '#7ff0cf', deep: '#2fb08e', lines: ['Skip this boss', 'Final grade becomes P'] },
  ];
  opts.forEach((o, i) => {
    const x = CHOICE_BOX.x[i], y = CHOICE_BOX.y, mid = x + CHOICE_BOX.w / 2;
    card(x, y, CHOICE_BOX.w, CHOICE_BOX.h, 28, CREAM); ctx.save(); roundPath(ctx, x, y, CHOICE_BOX.w, CHOICE_BOX.h, 28); ctx.clip(); box(ctx, lin(ctx, 0, y, 0, y + 96, o.color, o.deep), x, y, CHOICE_BOX.w, 96); ctx.restore();
    label(o.title, mid, y + 66, 52, INK, { font: FD, max: 420 }); label(o.lines[0], mid, y + 148, 35, INK); label(o.lines[1], mid, y + 192, 35, '#5b4a75');
    if (!touch) keycap(o.key, mid, y + 243, 46); else if (i) label('P', mid, y + 262, 54, '#1f7f66', { font: FD }); else paw(ctx, mid, y + 242, 1.5, RED);
  });
}

// --- End screens ----------------------------------------------------------------
// Falcon Weekly screenshot contest, shown on both
function drawContest(y) {
  panel(W / 2 - 480, y, 960, 92, 24, 'rgba(26,16,48,.88)', GOLD);
  label('\u2B50  Take a screenshot of this screen!  \u2B50', W / 2, y + 38, 30, GOLD); label('Send it to falconweekly@andrew.cmu.edu for a chance to win a prize!', W / 2, y + 74, 27, '#fff', { max: 920 });
}
function drawGameOver() {
  drawWorld(); box(ctx, 'rgba(20,8,40,.66)', 0, 0, W, H);
  const w = 900, h = 402, x = W / 2 - w / 2, y = 26, mid = x + 555, fl = flavour(); ctx.save(); ctx.translate(W / 2, y + h / 2); ctx.rotate(-0.014); ctx.translate(-W / 2, -y - h / 2);
  card(x, y, w, h, 14, CREAM); ctx.save(); roundPath(ctx, x, y, w, h, 14); ctx.clip(); cityTrim(city().id, x, y, w, 26); ctx.restore();
  for (let i = 0; i < 7; i++) line(ctx, 'rgba(90,140,210,.28)', 2, x, y + 138 + i * 38, x + w, y + 138 + i * 38); line(ctx, 'rgba(220,60,80,.5)', 2.5, x + 74, y + 26, x + 74, y + h);
  label('GAME OVER', mid, y + 114, 88, RED, { font: FD }); label('Reached ' + city().name, mid, y + 168, 37, INK, { max: 560 }); label(String(score), mid, y + 266, 100, INK, { font: FD, max: 560 }); label('points', mid, y + 303, 30, '#7a6993'); label(fl.rest, mid, y + 360, 34, fl.ink, { max: 610 });
  disc(ctx, 'rgba(90,60,20,.14)', x + 172, y + 350, 88, 10); ctx.save(); ctx.translate(x + 168, y + 350); ctx.scale(1.85, 1.85); paintScotty(ctx, { t: frameCount, blink: frameCount % 120 < 60, ear: 0.5, scarf: anim.scarf }); ctx.restore(); ctx.restore();
  drawButtons(overButtons());
  drawContest(732);
}
function bestBuggyMedal() { // 'gold', 'silver', 'bronze', or null before the first race
  const best = store.get('buggyBest'); if (typeof best !== 'number' || !(best > 0) || typeof BUGGY_MEDALS !== 'object') return null;
  const m = BUGGY_MEDALS.find(q => best <= q[1]); return m && MEDAL_TONES[m[0].toLowerCase()] ? m[0].toLowerCase() : null;
}
const MEDAL_TONES = { gold: ['#fff2b0', '#f0b429', '#a86c08'], silver: ['#ffffff', '#b9c4d6', '#6e7b92'], bronze: ['#ffd9b0', '#cd7f3e', '#7d451a'] };
function inkStamp(i, passed) { // a passport stamp for each city, in its own shape and colour
  return sprite('inkStamp' + i + passed, 232, 158, g => {
    const c = CITIES[i], col = FLAVOUR[c.id].ink, w = 216, h = 142;
    const shape = [
      d => { g.beginPath(); for (const [a, b] of [[-0.5, -0.24], [-0.34, -0.5], [0.34, -0.5], [0.5, -0.24], [0.5, 0.24], [0.34, 0.5], [-0.34, 0.5], [-0.5, 0.24]]) g.lineTo(a * (w - d), b * (h - d)); g.closePath(); },
      d => { g.beginPath(); for (let k = 0; k < 90; k++) { const a = k / 90 * TAU, q = v => Math.sign(v) * Math.pow(Math.abs(v), 0.68); g.lineTo(q(Math.cos(a)) * (w - d) / 2, q(Math.sin(a)) * (h - d) / 2); } g.closePath(); },
      d => roundPath(g, -(w - d) / 2, -(h - d) / 2, w - d, h - d, 20),
      d => { g.beginPath(); const n = 26; for (let k = 0; k <= n * 4; k++) { const a = k / (n * 4) * TAU, q = 1 + 0.035 * Math.cos(a * n), s = Math.pow(Math.pow(Math.abs(Math.cos(a)), 4) + Math.pow(Math.abs(Math.sin(a)), 4), -0.25); g.lineTo(Math.cos(a) * s * q * (w - d) / 2.07, Math.sin(a) * s * q * (h - d) / 2.07); } g.closePath(); },
      d => { g.beginPath(); for (const [a, b] of [[-0.5, 0], [-0.39, -0.5], [0.39, -0.5], [0.5, 0], [0.39, 0.5], [-0.39, 0.5]]) g.lineTo(a * (w - d), b * (h - d)); g.closePath(); },
    ][i % 5];
    g.rotate([-0.06, 0.04, -0.03, 0.06, -0.045][i % 5]);
    shape(0); g.fillStyle = alphaHex(col, 0.09); g.fill(); g.strokeStyle = col; g.lineWidth = 6; g.stroke(); shape(17); g.lineWidth = 2.2; g.stroke();
    labelOn(g, c.short, 0, -31, 27, col, { max: 158 }); labelOn(g, c.airport, 0, 22, 58, col, { font: FD }); labelOn(g, passed ? 'Pass/No-Pass' : 'Complete', 0, passed ? 50 : 52, passed ? 23 : 24, col, { max: 134 });
    for (const m of [-1, 1]) star(g, m * 76, 4, 10, col);
    const r = seeded(i * 13 + 5); g.globalCompositeOperation = 'destination-out'; for (let k = 0; k < 90; k++) { g.globalAlpha = 0.3 + r() * 0.4; disc(g, '#000', (r() - 0.5) * w, (r() - 0.5) * h, 0.5 + r() * 1.3); } // worn ink
  });
}
function medalIcon(x, y, r, kind) {
  const c = MEDAL_TONES[kind];
  for (const m of [-1, 1]) poly(ctx, m < 0 ? RED : '#8e0c22', x + m * 2, y - r * 0.6, x + m * r * 0.95, y - r * 1.9, x + m * r * 0.35, y - r * 1.9, x - m * r * 0.4, y - r * 0.6);
  disc(ctx, c[2], x, y + 1.5, r + 1); disc(ctx, lin(ctx, x - r, y - r, x + r, y + r, ...c), x, y, r); disc(ctx, c[1], x, y, r * 0.7); star(ctx, x, y, r * 0.55, c[0]);
}
// The last diploma is kept from the moment the ceremony starts, so neither a stray tap nor a closed page can lose it
const diploma = { kept: undefined, year: new Date().getFullYear() };
function keptDiploma() { if (diploma.kept === undefined) { const d = store.get('diploma'); diploma.kept = d && Array.isArray(d.pnp) && MODE_NAMES[d.mode] && typeof d.score === 'number' && typeof d.grade === 'string' ? d : null; } return diploma.kept; }
function keepDiploma() { diploma.year = new Date().getFullYear(); diploma.kept = { score, lives, mode: journeyMode(), pnp: usedPassNoPass.slice(), retried, grade: calculateGrade().letter, year: diploma.year }; store.set('diploma', diploma.kept); }
function openDiploma() {
  const d = keptDiploma(); if (!d || gameState !== 'title') return;
  titleShow.mode = gameMode; score = d.score; lives = d.lives; retried = !!d.retried; gameMode = easiest = d.mode; usedPassNoPass = ROUTE.map((_, i) => !!d.pnp[i]); diploma.year = d.year;
  gameState = 'victory'; menuLock = 30; pressed = {}; particles = []; camera.x = 0; playSound('page');
}
const PLAY_AGAIN = { x: W / 2 - 200, y: 886, w: 400, h: 56 };
STATES.victory = { tap(x, y) { if (y > PLAY_AGAIN.y - 8) pressed.Space = true; } }; // people tap the diploma while taking its picture: only the button leaves
function drawVictory() {
  if (typeof drawCutAtDawn === 'function') drawCutAtDawn(); else drawWorld();
  box(ctx, 'rgba(20,8,40,.42)', 0, 0, W, H); drawParticles();
  const grade = calculateGrade(), w = 1300, h = 752, x = W / 2 - w / 2, y = 16, by = reducedMotion ? 0 : frameCount;
  card(x, y, w, h, 18, lin(ctx, 0, y, 0, y + h, '#fffaf0', '#f8e9c9'));
  // tartan frame, gold rule and corner pieces
  ctx.save(); roundPath(ctx, x + 14, y + 14, w - 28, h - 28, 10); ctx.lineWidth = 17; ctx.strokeStyle = tartanFill(ctx); ctx.stroke(); ctx.restore(); ctx.strokeStyle = '#c99a2e'; ctx.lineWidth = 3; roundPath(ctx, x + 31, y + 31, w - 62, h - 62, 6); ctx.stroke(); ctx.lineWidth = 1.2; roundPath(ctx, x + 38, y + 38, w - 76, h - 76, 4); ctx.stroke();
  for (const mx of [0, 1]) for (const my of [0, 1]) { const cx = x + 31 + mx * (w - 62), cy = y + 31 + my * (h - 62); disc(ctx, '#a8741c', cx, cy, 19); disc(ctx, rad(ctx, cx - 5, cy - 6, 24, '#fff3c0', '#ffc93c', '#c68a1c'), cx, cy, 17); paw(ctx, cx, cy - 1, 0.75, '#8a5205'); }
  { const cx = W / 2 - 6, cy = y + 318; for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; poly(ctx, 'rgba(240,180,60,.10)', cx, cy, cx + Math.cos(a) * 270, cy + Math.sin(a) * 210, cx + Math.cos(a + 0.13) * 270, cy + Math.sin(a + 0.13) * 210); } }
  label('GRADUATED!', W / 2, y + 126, 100, RED, { font: FD }); label('Scotty has visited every city and earned the grade of', W / 2, y + 174, 31, '#5b4a75', { max: 1100 });
  // Scotty, class of this year
  const lx = x + 236; disc(ctx, 'rgba(90,60,20,.16)', lx - 6, y + 456, 120, 13); gradScotty(lx - 14, y + 456, 2.35, { pant: true });
  { const c = 'CLASS OF ' + diploma.year, ry = y + 474; for (const m of [-1, 1]) poly(ctx, '#7d0a20', lx + m * 108, ry + 10, lx + m * 158, ry + 10, lx + m * 142, ry + 31, lx + m * 158, ry + 52, lx + m * 108, ry + 52); box(ctx, lin(ctx, 0, ry, 0, ry + 46, '#e2203f', '#a50f28'), lx - 130, ry, 260, 46, 5); label(c, lx, ry + 34, 31, '#fff', { font: FD, max: 240 }); }
  // grade seal
  const sx = W / 2 - 6, sy = y + 318; ctx.save(); ctx.translate(sx, sy); for (const m of [-1, 1]) { poly(ctx, '#c41230', m * 14, 60, m * 62, 60, m * 74, 172, m * 44, 150, m * 20, 172); poly(ctx, '#8e0c22', m * 14, 60, m * 26, 60, m * 36, 160, m * 20, 172); } disc(ctx, 'rgba(90,60,20,.25)', 3, 8, 116); ctx.fillStyle = lin(ctx, -100, -100, 100, 100, '#fff0a8', '#f2b632', '#b9790f'); ctx.beginPath(); for (let i = 0; i < 48; i++) { const a = (i / 48) * TAU + by * 0.003, d = i % 2 ? 108 : 118; ctx.lineTo(Math.cos(a) * d, Math.sin(a) * d); } ctx.fill(); disc(ctx, '#fffaf0', 0, 0, 92); ctx.strokeStyle = '#c99a2e'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 84, 0, TAU); ctx.stroke(); label(grade.letter, grade.letter.length > 1 ? -2 : 0, grade.letter.length > 1 ? 35 : 42, grade.letter.length > 1 ? 98 : 122, RED, { font: FD }); ctx.restore();
  label(grade.label, sx, y + 526, 36, INK, { max: 430 });
  // the record
  const rx = x + w - 398, rw = 336; label('FINAL SCORE', rx + rw / 2, y + 248, 26, '#7a6993'); label(String(score), rx + rw / 2, y + 322, 80, INK, { font: FD, max: rw });
  const rows = [['Mode', MODE_NAMES[journeyMode()]]]; if (typeof loreCount === 'function') rows.push(['Relics found', loreCount() + ' of 15']); const m = bestBuggyMedal(); if (m) rows.push(['Best buggy', m[0].toUpperCase() + m.slice(1)]);
  rows.forEach(([k, v], i) => { const ry = y + 382 + i * 54; line(ctx, 'rgba(201,154,46,.55)', 2, rx, ry - 38, rx + rw, ry - 38); label(k, rx + 4, ry, 29, '#6d5c86', { align: 'left' }); label(v, rx + rw - 4, ry + 1, 33, INK, { font: FD, align: 'right' }); if (k === 'Best buggy') medalIcon(rx + rw - 30 - ctx.measureText(v).width, ry - 7, 15, m); });
  CITIES.forEach((c, i) => putSprite(ctx, inkStamp(i, !!usedPassNoPass[i]), x + w / 2 + (i - 2) * 238, y + 632));
  drawContest(784);
  bigButton(PLAY_AGAIN, 'PLAY AGAIN', '', 'SPACE', ['#ff5a6e', '#c41230', '#6d0a1c'], '#fff');
  if (!reducedMotion && everyFrames('confetti', 3)) particles.push({ x: Math.random() * W + camera.x, y: -12, vx: (Math.random() - 0.5) * 2, vy: 1 + Math.random() * 2, life: 170, color: ['#c41230', '#ffd24d', '#ffffff', '#3fae6a', '#58b4ea'][Math.floor(Math.random() * 5)], size: 5 + Math.random() * 4, kind: 'confetti' });
}

// --- Keyboard and assistive technology ------------------------------------------------
// Buttons under the picture answer to Enter, Space and a plain click(), and Enter works wherever Space does on a menu.
function pressMenu(btn) {
  const tap = btn.dataset.tap; if (MENU_ACTS[tap]) MENU_ACTS[tap](); else tapMenu(btn);
  setTimeout(() => { const b = document.querySelector(`.menu [data-tap="${tap}"]`); if (b && document.activeElement === document.body) b.focus(); }, 80); // the menu is rebuilt: keep the place
}
window.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const btn = e.target.closest && e.target.closest('.menu [data-tap]');
  if (btn && (e.code === 'Enter' || e.code === 'Space')) { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) { pressMenu(btn); initAudio(); } }
  else if (e.repeat) return;
  else if (e.code === 'Enter' && (paused || !document.body.classList.contains('ingame'))) pressed.Space = true;
  else if (e.code === 'KeyP' && gameState === 'title') openDiploma();
}, true);
document.querySelector('.menu').addEventListener('click', e => { const btn = e.target.closest('[data-tap]'); if (btn && e.detail === 0) pressMenu(btn); });
for (const type of ['touchstart', 'mousedown']) document.querySelector('.menu').addEventListener(type, e => { const btn = e.target.closest('[data-tap]'); if (btn && MENU_ACTS[btn.dataset.tap]) MENU_ACTS[btn.dataset.tap](); }, { passive: true });
window.addEventListener('resize', () => { menuVersion++; }); // the menu is laid out for the height of the screen
// The core rebuilds the menu whenever the screen changes: a good moment to add what it leaves out
function menuChanged() {
  const pads = STATES[gameState] && STATES[gameState].pads, menu = document.querySelector('.menu');
  document.body.classList.toggle('hud', paused || isGameplay() || gameState === 'levelComplete' || !!pads); // the sound button keeps clear of the bar at the top
  if (!paused && gameState === 'gameover' && !menu.querySelector('.two')) { menu.querySelector('button').remove(); menu.insertAdjacentHTML('afterbegin', uprightButtons(overButtons())); }
}
{ const eye = new MutationObserver(menuChanged); eye.observe(document.querySelector('.menu'), { childList: true }); eye.observe(document.body, { attributes: true, attributeFilter: ['class'] }); }
