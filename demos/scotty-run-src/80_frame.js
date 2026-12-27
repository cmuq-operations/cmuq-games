// ============================================================
// FRAME
// ============================================================
function drawWorld() { // scenery, terrain, characters and effects; no interface
  drawBackground();
  drawAir(false);
  sliceBudget = 1;
  drawProps(city().props);
  drawTiles();
  drawDrafts();
  drawGoal();
  drawCheckpoints();
  drawSigns();
  drawMachinery();
  drawRelics();
  for (const c of collectibles) drawCollectible(c);
  for (const h of healthPickups) drawHealthPickup(h);
  for (const e of enemies) drawEnemy(e);
  if (gameState === 'bossFight' || gameState === 'passNoPass' || gameState === 'bossDefeated') { drawBoss(); for (const p of bossProjectiles) drawBossProjectile(p); }
  if (gameState !== 'gameover' && gameState !== 'victory') {
    if (player.onGround && !player.dead) footShadow(ctx, player.x + 24 - camera.x, player.y + player.h + 3, 36);
    if (gameMode === 2) drawShield();
    drawScotty(player.x - camera.x, player.y, player.facing, player.animFrame, player.invincible);
  }
  if (city().over) city().over(reducedMotion ? 0 : frameCount);
  drawForeground();
  drawAir(true);
  drawVignette();
}
let shownState = '', irisStart = -99, irisCity = -1;
function drawIris() { // opening circle whenever a new scene begins
  if (gameState !== shownState || (gameState === 'title' && irisCity !== titleShow.city)) {
    if (['title', 'levelIntro', 'playing', 'gameover', 'victory'].includes(gameState)) irisStart = frameCount;
    shownState = gameState; irisCity = titleShow.city;
  }
  const age = frameCount - irisStart, len = 26;
  if (reducedMotion || paused || age >= len || age < 0) return;
  const inPlay = gameState === 'playing', x = inPlay ? player.x + 24 - camera.x : W / 2, y = inPlay ? player.y + 20 : gameState === 'title' ? 760 : H / 2;
  const r = Math.pow(age / len, 1.8) * 1500 + 40;
  if (gameState === 'title') { ctx.globalAlpha = Math.max(0, 1 - age / 16) * 0.95; box(ctx, '#fff8e8', 0, 0, W, H); ctx.globalAlpha = 1; return; }
  ctx.fillStyle = '#1a0b26'; ctx.beginPath(); ctx.rect(-20, -20, W + 40, H + 40); ctx.arc(x, y, r, 0, TAU, true); ctx.fill('evenodd');
  ctx.strokeStyle = GOLD; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
}
function drawSaid() {
  ctx.font = '600 32px ' + FB; const w = ctx.measureText(said.text).width + 64, a = Math.min(1, (said.until - performance.now()) / 250);
  ctx.globalAlpha = a; box(ctx, 'rgba(26,11,46,.88)', W / 2 - w / 2, 866, w, 60, 30); label(said.text, W / 2, 907, 32, '#fff8e8'); ctx.globalAlpha = 1;
}
function draw() {
  ctx.setTransform(renderScale, 0, 0, renderScale, 0, 0);
  ctx.globalAlpha = 1;
  const shaking = screenShake > 0;
  ctx.save();
  if (shaking) { // a slight zoom keeps the shifted picture covering the edges
    ctx.translate(W / 2 + (Math.random() - 0.5) * 10, H / 2 + (Math.random() - 0.5) * 8);
    ctx.scale(1.014, 1.014);
    ctx.translate(-W / 2, -H / 2);
  }
  if (gameState === 'title') drawTitle();
  else if (gameState === 'levelIntro') drawLevelIntro();
  else if (isGameplay() || gameState === 'levelComplete') {
    drawWorld();
    drawParticles();
    drawHUD();
    if (gameState === 'levelComplete') { drawBanner('LEVEL COMPLETE!', 'Next stop: ' + CITIES[currentLevel + 1].name, 0.25, RED, 130 - levelIntroTimer - 14); drawParticles(); }
    else if (bossIntroTimer > 0) drawBossIntro();
  } else if (gameState === 'passNoPass') drawPassNoPass();
  else if (gameState === 'bossDefeated') drawBossDefeated();
  else if (gameState === 'gameover') drawGameOver();
  else if (gameState === 'victory') drawVictory();
  else if (STATES[gameState]) STATES[gameState].draw();
  if (typeof drawLore === 'function') drawLore();
  drawIris();
  if (performance.now() < said.until) drawSaid();
  if (paused) drawBanner('PAUSED', isTouchUI() ? 'Tap to continue' : 'Press SPACE or ESC to continue', 0.55);
  ctx.restore();
}

// --- Keep it smooth: step the resolution down if frames are running long ---
// Only when it is sustained, and only if it helps: a phone in low-power mode is simply capped
// at 30 frames a second, and blurring the picture would gain nothing.
let autoQuality = true;
const pace = { total: 0, count: 0, slowRuns: 0, steps: 0, before: 0, goodRuns: 0, restored: false, hitches: 0 };
function noteFrameTime(dt) {
  if (!autoQuality) return;
  if (dt <= 250) pace.hitches = 0;
  else if (dt > 2000 || ++pace.hitches < 3) return; // a tab switch or a one-off load; several in a row are a slow device
  pace.total += dt;
  if (++pace.count < 90 && pace.total < 3000) return;
  const avg = pace.total / pace.count;
  pace.total = pace.count = 0;
  if (avg <= 23) {
    pace.slowRuns = 0;
    // a rough start may have cost sharpness: once, give it back if things now run smoothly
    if (pace.steps && !pace.restored && avg < 18 && ++pace.goodRuns >= 5) { pace.restored = true; pace.steps = 0; qualityCap = 2; fitCanvas(); }
    return;
  }
  pace.goodRuns = 0;
  if (++pace.slowRuns < 2) return;
  pace.slowRuns = 0;
  if (!pace.steps) pace.before = avg;
  if (pace.steps >= 2 && avg > pace.before * 0.9) { qualityCap = 2; autoQuality = false; } // no gain: put it back
  else if (renderScale > 0.62) { qualityCap = Math.max(0.6, renderScale * 0.78); pace.steps++; }
  else { autoQuality = false; return; }
  fitCanvas();
}
// If a phone runs out of canvas memory, drop the resolution and carry on
let drawFailures = 0;
function safeDraw() {
  try { draw(); }
  catch (err) {
    if (++drawFailures > 6) throw err;
    console.warn('Redrawing at lower quality:', err);
    autoQuality = false; dropScene(); titleShow.ground = null;
    qualityCap = Math.max(0.5, renderScale * 0.7); fitCanvas();
  }
}
window.addEventListener('resize', () => fitCanvas());
