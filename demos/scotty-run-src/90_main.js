function calculateGrade() {
  const tookPNP = usedPassNoPass.some(v => v);
  if (tookPNP) return { letter: 'P', label: 'Pass', color: '#4a9' };

  // Grade based on score and remaining lives; anyone who finishes earns at least a C.
  // Best possible score, counted from the level data itself
  const tiles = CITIES.map(c => c.rows.join('')).join('');
  const count = t => tiles.split(t).length - 1;
  const bosses = CITIES.map(c => c.boss).filter(Boolean);
  const maxScore = count('3') * 100 + count('6') * 250 + (count('4') + count('e') + count('c')) * 200
    + bosses.reduce((sum, b) => sum + b.hp * 500 + 2000, 0);
  // Relics and the buggy race are extra credit: they add to the score but not to this total
  const pct = score / Math.max(maxScore, 1);

  let grade;
  if (pct >= 0.85 && lives >= 4 && !retried) grade = { letter: 'A+', label: 'Summa Cum Laude', color: '#FFD700' };
  else if (pct >= 0.75) grade = { letter: 'A', label: 'Magna Cum Laude', color: '#FFD700' };
  else if (pct >= 0.65) grade = { letter: 'B+', label: 'Cum Laude', color: '#aaa' };
  else if (pct >= 0.55) grade = { letter: 'B', label: 'Dean\u2019s List', color: '#aaa' };
  else if (pct >= 0.45) grade = { letter: 'C+', label: 'Good Standing', color: '#ccc' };
  else grade = { letter: 'C', label: 'Satisfactory', color: '#ccc' };

  if (gameMode === 2) return { letter: 'P', label: 'Pass', color: '#88f' };
  if (gameMode === 1) return { letter: 'C', label: 'Satisfactory', color: '#ccc' };
  return grade;
}

// ============================================================
// MAIN GAME LOOP
// ============================================================
function resetGame() {
  score = 0;
  lives = 5;
  retried = false;
  camera.x = 0;
  usedPassNoPass = ROUTE.map(() => false);
  bossDeathCount = 0;
  screenShake = 0;
  bossIntroTimer = 0;
  startLevel(0);
}

// The journey is remembered at the start of each city, so nobody has to replay from Doha
let run = null; // how this city began: { level, score, lives, mode, pnp, retried }
let retried = false; // tried a city again after a game over, with fresh lives: everything but an A+ is still possible
function saveRun() {
  run = { level: currentLevel, score, lives, mode: gameMode, pnp: usedPassNoPass.slice(), retried };
  if (currentLevel > 0) store.set('run', run);
}
function resumeRun(from, again) { // again: after a game over, rather than coming back later
  score = from.score; gameMode = from.mode; usedPassNoPass = ROUTE.map((_, i) => !!from.pnp[i]);
  lives = again ? Math.max(from.lives, 5) : from.lives; retried = !!(again || from.retried);
  bossDeathCount = 0; screenShake = 0; bossIntroTimer = 0;
  startLevel(from.level);
}
function clearSavedRun() { store.set('run', null); } // graduated: the next journey starts fresh
function savedRun() { const r = store.get('run'); return r && CITIES[r.level] && Array.isArray(r.pnp) ? r : null; }

const MENU_SCREENS = ['title', 'levelIntro', 'passNoPass', 'gameover', 'victory'];
let clickedMode = 0; // the mode last shown on the title, so that choosing another one clicks
function update() {
  if (paused) {
    if (pressed.Space) paused = false; else if (pressed.KeyL) openPauseBook();
    pressed = {};
    return;
  }
  frameCount++;
  if (screenShake > 0) screenShake--;
  if (menuLock > 0) { menuLock--; pressed = {}; }
  const from = gameState;
  updateState();
  if (gameState !== from && MENU_SCREENS.includes(from) && (pressed.Space || pressed.KeyP || pressed.KeyC) || gameState === 'title' && gameMode !== clickedMode) playSound('click');
  clickedMode = gameMode;
  if (typeof updateLore === 'function') updateLore();
  pressed = {}; // a press belongs to one update, so it can't also trigger the next screen
}

// After a win: come down to earth, then hop for joy
function settleAndCheer() {
  if (boss && boss.hitFlash > 0) boss.hitFlash--;
  player.invincible = 0;
  player.vx *= 0.85;
  player.vy = Math.min(player.vy + GRAVITY, MAX_FALL);
  player.y += player.vy;
  player.onGround = false;
  if (player.vy > 0 && (isSolid(player.x + 2, player.y + player.h) || isSolid(player.x + player.w - 2, player.y + player.h))) {
    player.y = Math.floor((player.y + player.h) / T) * T - player.h;
    player.vy = levelIntroTimer % 46 === 0 && !reducedMotion ? -8 : 0;
    player.onGround = player.vy === 0;
  }
}

function updateState() {
  if (gameState === 'title') {
    updateParticles();
    if (pressed.ArrowLeft || pressed.KeyA) gameMode = Math.max(0, gameMode - 1);
    if (pressed.ArrowRight || pressed.KeyD) gameMode = Math.min(2, gameMode + 1);
    if (pressed.Space) resetGame();
    else if (pressed.KeyC && savedRun()) resumeRun(savedRun(), false);
    else if (pressed.KeyL && typeof openScrapbook === 'function') openScrapbook();
  } else if (gameState === 'levelIntro') {
    levelIntroTimer--;
    if (levelIntroTimer <= 0 || pressed.Space) gameState = 'playing';
  } else if (gameState === 'playing') {
    updateMechanics();
    updatePlayer();
    animateScotty();
    updateEnemies();
    updateCollectibles();
    updateHealthPickups();
    updateRelics();
    updateParticles();
    updateCamera();
  } else if (gameState === 'bossFight') {
    // Hold the action while the boss is being introduced
    if (bossIntroTimer > 0) { bossIntroTimer--; updateCamera(); return; }
    updateMechanics();
    updatePlayer();
    animateScotty();
    if (gameState !== 'bossFight') return; // died and moved to another screen
    updateEnemies();
    if (gameState === 'bossFight') updateBoss();
    if (gameState === 'bossFight') updateBossProjectiles();
    updateCollectibles();
    updateHealthPickups();
    updateRelics();
    updateParticles();
    updateCamera();
  } else if (gameState === 'passNoPass') {
    // Waiting for player choice
    if (pressed.Space) {
      // Fight on — top lives up to 3
      lives = Math.max(lives, 3);
      bossDeathCount = 0;
      gameState = 'bossFight';
      respawnInArena();
    } else if (pressed.KeyP) {
      // Take Pass/No-Pass — skip boss
      usedPassNoPass[currentLevel] = true;
      if (boss) boss.alive = false;
      score += 500; // consolation points
      spawnParticles(W / 2, H / 2, '#4a9', 15);
      gameState = 'bossDefeated';
      levelIntroTimer = 150;
      lives = Math.max(lives, 3);
    }
  } else if (gameState === 'bossDefeated' || gameState === 'levelComplete') {
    if (gameState === 'levelComplete' || !usedPassNoPass[currentLevel]) updateFireworks();
    settleAndCheer();
    animateScotty();
    updateParticles();
    levelIntroTimer--;
    if (levelIntroTimer <= 0) {
      advanceLevel();
    }
  } else if (gameState === 'gameover' && pressed.Space) {
    resumeRun(run, true); // try this city again
  } else if (gameState === 'gameover' || gameState === 'victory') {
    updateParticles();
    if (pressed.Space) {
      resetPlayer(); // clears the death pose, which the title screen would otherwise show
      gameState = 'title';
    }
  } else if (STATES[gameState]) STATES[gameState].update();
}


// Fixed 60 updates per second, so the game runs at the same speed on every display
const jumpBtn = document.querySelector('[data-key=Space]');
const STEP = 1000 / 60;
let lastTime = null;
let acc = 0;

function musicTrack() {
  if (gameState === 'title') return 'title';
  if (gameState === 'bossFight') return boss && boss.phase === 2 ? 'bossRage' : 'boss';
  if (gameState === 'gameover' || gameState === 'passNoPass') return 'quiet';
  if (gameState === 'levelComplete' || gameState === 'bossDefeated' || gameState === 'victory') return 'victory';
  if (STATES[gameState]) return STATES[gameState].music || 'title';
  return city().id;
}

function gameLoop(now) {
  requestAnimationFrame(gameLoop); // first, so one bad frame can never stop the game
  if (lastTime !== null) {
    let dt = now - lastTime;
    noteFrameTime(dt);
    if (Math.abs(dt - STEP) < 1.5) dt = STEP; // absorb timer jitter on 60Hz displays
    acc = Math.min(acc + dt, STEP * 5);       // after a stall, slow down rather than leap ahead
  }
  lastTime = now;
  while (acc >= STEP - 0.01) { update(); acc -= STEP; }
  setMusic(musicTrack());
  document.body.classList.toggle('ingame', (isGameplay() || !!(STATES[gameState] && STATES[gameState].pads)) && !paused);
  document.body.classList.toggle('float', gameMode === 2);
  jumpBtn.textContent = gameMode === 2 ? 'UP' : 'JUMP';
  safeDraw();
  syncMenu();
}

// Initialize and start
loadLevel(0);
initEntities();
resetPlayer();
fitCanvas();
// Lettering is painted into images, so wait for the embedded fonts (or give up after a moment)
const fontsReady = document.fonts ? Promise.all([document.fonts.load('40px "Lilita One"'), document.fonts.load('600 20px Fredoka')]) : Promise.resolve();
Promise.race([fontsReady, new Promise(done => setTimeout(done, 1500))]).catch(() => {}).then(() => requestAnimationFrame(gameLoop));
fontsReady.then(() => { logoArt = null; coinFaces.length = 0; flagCloth = null; clearSprites(); dropScene(); }).catch(() => {}); // repaint lettering if fonts came late
