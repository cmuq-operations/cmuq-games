// ============================================================
// ENEMIES
// ============================================================
function footShadow(g, x, y, w, a = 0.28) { disc(g, `rgba(10,5,30,${a})`, x, y, w, w * 0.17); }
function drawEnemy(e) {
  if (!e.alive) return;
  const x = e.x + e.w / 2 - camera.x, y = e.y + e.h;
  if (x < -90 || x > W + 90) return;
  const rim = city().rim;
  if (e.onGround) footShadow(ctx, x, y + 2, 26);
  ctx.save(); ctx.translate(x, y + 1); ctx.lineJoin = ctx.lineCap = 'round';
  if (e.squishTimer > 0) ctx.scale(1.35, 0.3);
  if (e.type === 'deadline') paintClock(ctx, e, rim); else if (e.type === 'flyer') paintFlyer(ctx, e, rim); else if (e.type === 'charger') paintCharger(ctx, e, rim); else { ctx.scale(e.vx > 0 ? 1 : -1, 1); paintProfessor(ctx, e, rim); }
  ctx.restore();
}
function paintClock(g, e, rim) { // an alarm clock that means it
  const t = e.animTimer, ring = Math.sin(t * 0.9) * (e.jumpTimer < 26 ? 2.4 : 0.7), air = !e.onGround, k = Math.sin(t * 0.22) * 5;
  for (const m of [-1, 1]) { const ly = air ? -4 : -Math.max(0, m * k) * 0.7; line(g, '#5d0f1f', 5, m * 9, -14, m * 11 + (air ? m * 4 : k * 0.4), ly - 4); box(g, '#3a2430', m * 11 - 7 + (air ? m * 4 : k * 0.4), ly - 7, 15, 8, 4); }
  g.translate(ring, -33 + (air ? 0 : Math.abs(k) * 0.3)); g.rotate(ring * 0.025);
  for (const m of [-1, 1]) { g.save(); g.rotate(m * 0.62); disc(g, rim, 0, -25, 11.5, 10); g.fillStyle = lin(g, -9, -34, 9, -18, '#ffe9a0', '#dd9a22', '#8f5a10'); g.beginPath(); g.arc(0, -22, 10, Math.PI, 0); g.closePath(); g.fill(); g.restore(); }
  line(g, '#7a4a12', 3.4, 0, -22, ring * 1.6, -32); disc(g, '#e9b13c', ring * 1.6, -33, 4);
  disc(g, rim, 0, 0, 25.5); disc(g, rad(g, -8, -9, 34, '#ff7d7a', '#d81f3a', '#7d0c22'), 0, 0, 24);
  disc(g, '#6b0a1c', 0, 0, 18.6); disc(g, rad(g, -4, -5, 22, '#ffffff', '#fff6e2', '#ecd9b8'), 0, 0, 17.4);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; line(g, '#9a7a62', i % 3 ? 1.1 : 2.2, Math.cos(a) * 15.4, Math.sin(a) * 15.4, Math.cos(a) * 13.2, Math.sin(a) * 13.2); }
  for (const m of [-1, 1]) { disc(g, '#fff', m * 6.4, -4.5, 5, 5.4); disc(g, '#1c1018', m * 6.4 + (e.vx > 0 ? 1.6 : -1.6), -3.6, 2.5, 2.9); line(g, '#6b0a1c', 3, m * 12, -12.5, m * 2.4, -8); }
  g.fillStyle = '#c41230'; g.font = '10.5px ' + FD; g.textAlign = 'center'; g.fillText('DUE!', 0, 11.5); g.textAlign = 'left';
  g.globalAlpha = 0.55; g.strokeStyle = '#fff'; g.lineWidth = 2.6; g.beginPath(); g.arc(0, 0, 21.2, Math.PI * 1.08, Math.PI * 1.42); g.stroke(); g.globalAlpha = 1;
}
function paintProfessor(g, e, rim) { // red pen at the ready
  const t = e.animTimer, k = Math.sin(t * 0.2), b = Math.abs(Math.cos(t * 0.2)) * 1.6;
  for (const m of [-1, 1]) { line(g, '#2d2a3c', 6, m * 5, -16, m * 5 + k * m * 6, -5); box(g, '#4a2b20', m * 5 + k * m * 6 - 5, -6, 13, 6, 3); }
  g.translate(0, -b);
  const coat = () => { g.beginPath(); g.moveTo(-13, -12); g.quadraticCurveTo(-17, -31, -7, -35); g.lineTo(8, -35); g.quadraticCurveTo(17, -30, 14, -12); g.closePath(); };
  g.strokeStyle = rim; g.lineWidth = 4; coat(); g.stroke(); disc(g, rim, 1, -44, 16.5, 15.5);
  coat(); g.fillStyle = lin(g, -14, 0, 14, 0, '#6b4a34', '#a87b54'); g.fill();
  poly(g, '#fff6e6', -1, -35, 9, -35, 6, -22); poly(g, '#2d7a4a', 3, -34, 7, -34, 7, -23, 5, -20, 3, -23); disc(g, '#4d3122', -10, -20, 3.6, 5);
  // giant red pen, jabbing
  g.save(); g.translate(13, -23); g.rotate(-0.55 + Math.sin(t * 0.12) * 0.22);
  box(g, rim, -2, -6, 35, 11, 5); box(g, lin(g, 0, -5, 0, 5, '#ff6a72', '#d0142e', '#8f0a1e'), 0, -4.6, 25, 8.6, 3); poly(g, '#ffe2c2', 25, -4.2, 32, 0, 25, 4); disc(g, '#c41230', 32, 0, 1.8); box(g, '#f5d06a', 4, -5.4, 3, 10); line(g, 'rgba(255,255,255,.7)', 1.6, 9, -2.4, 22, -2.4);
  disc(g, '#f0c39c', 1, 1, 4.6); g.restore();
  // head
  disc(g, '#f0c39c', 1, -43, 13.4, 13); disc(g, '#e0a882', 12, -40, 4, 3.4);
  g.fillStyle = '#f1f1f6'; for (const [x, y, r] of [[-11, -46, 7], [-10, -53, 7], [-3, -57, 6.4], [5, -57, 5.4], [-13, -39, 5]]) disc(g, '#f1f1f6', x, y, r);
  g.strokeStyle = '#33263a'; g.lineWidth = 2; for (const x of [3, 11]) { disc(g, 'rgba(235,248,255,.92)', x, -45, 4.6); g.beginPath(); g.arc(x, -45, 4.6, 0, TAU); g.stroke(); disc(g, '#1c1018', x + 1.3, -44.6, 1.7); }
  line(g, '#8b8594', 3, -1, -51.5, 5.5, -49); line(g, '#8b8594', 3, 14, -51.5, 9, -49);
  g.fillStyle = '#e4e4ee'; g.beginPath(); g.moveTo(3, -36); g.quadraticCurveTo(9, -41, 16, -36); g.quadraticCurveTo(9, -33.5, 3, -36); g.fill();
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
// Placeholder looks for the newer enemies; origin on the ground between the feet, 56 x 56
function paintFlyer(g, e, rim) { // an unread email on wings
  const f = Math.sin(e.animTimer * 0.35); g.translate(0, -28);
  for (const m of [-1, 1]) { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(m * 18, -4); g.quadraticCurveTo(m * 40, -22 * f - 8, m * 46, -10 * f); g.quadraticCurveTo(m * 34, 4, m * 18, 6); g.fill(); }
  box(g, rim, -26, -19, 52, 38, 7); box(g, '#fff', -24, -17, 48, 34, 5); line(g, '#9fb0cc', 3, -22, -14, 0, 4, 22, -14); disc(g, '#d5122f', 20, -16, 9); label('!', 20, -10, 15, '#fff', { font: FD });
}
function paintCharger(g, e, rim) { // the 3 a.m. coffee
  const k = e.mood === 'windup' ? Math.sin(e.animTimer * 1.6) * 3 : 0; g.scale(e.face || 1, 1); g.translate(k, 0); if (e.mood === 'dash') g.transform(1, 0, -0.25, 1, 0, 0);
  poly(g, rim, -24, -50, 24, -50, 19, 2, -19, 2); poly(g, '#fff6e6', -21, -47, 21, -47, 17, 0, -17, 0); poly(g, '#8a5a3a', -20, -34, 20, -34, 18, -14, -18, -14); box(g, '#4a2b20', -24, -54, 48, 9, 4);
  for (const m of [-5, 9]) { disc(g, '#fff', m, -24, 5.5); disc(g, '#1c1018', m + 1.5, -23, 2.6); } if (e.mood !== 'tired') { line(g, '#4a2b20', 3, -11, -33, -1, -29); line(g, '#4a2b20', 3, 15, -33, 5, -29); }
}
