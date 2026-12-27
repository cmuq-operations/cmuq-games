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

  if (journeyMode() === 2) return { letter: 'P', label: 'Pass', color: '#88f' };
  if (journeyMode() === 1) return { letter: 'C', label: 'Satisfactory', color: '#ccc' };
  return grade;
}

// ============================================================
// MAIN GAME LOOP
// ============================================================
let easiest = 0; // the gentlest mode used on this journey: modes may be changed on the way, and this one decides the grade
function journeyMode() { return Math.max(easiest, gameMode); }
function resetGame() {
  score = 0;
  easiest = gameMode;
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
let run = null; // how this city began: { level, score, lives, mode, easiest, pnp, retried, over }
let retried = false; // tried a city again after a game over, with fresh lives: everything but an A+ is still possible
function saveRun() {
  run = { level: currentLevel, score, lives, mode: gameMode, easiest: journeyMode(), pnp: usedPassNoPass.slice(), retried };
  if (currentLevel > 0) store.set('run', run);
}
function resumeRun(from, again) { // again: after a game over, rather than coming back later. Goes on in the mode now chosen
  again = again || from.over;
  score = from.score; usedPassNoPass = ROUTE.map((_, i) => !!from.pnp[i]);
  easiest = Math.max(from.easiest || 0, from.mode, gameMode);
  lives = again ? Math.max(from.lives, 5) : from.lives; retried = !!(again || from.retried);
  bossDeathCount = 0; screenShake = 0; bossIntroTimer = 0;
  startLevel(from.level);
}
function clearSavedRun() { store.set('run', null); } // graduated: the next journey starts fresh
function savedRun() { // null unless it makes sense in every part: storage can hold anything
  const r = store.get('run'), int = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
  return r && int(r.level, 1, CITIES.length - 1) && int(r.score, 0, 1e6) && int(r.lives, 1, 7) && int(r.mode, 0, 2) && Array.isArray(r.pnp) ? r : null;
}
// Ways out: back to the title (the journey is kept from the start of this city), or on in Assist mode
function quitToTitle() {
  if (gameState === 'buggy') { buggyFree(); buggy = null; }
  paused = false; pressed = {}; boss = null; bossProjectiles = []; particles = []; screenShake = 0; bossIntroTimer = 0; menuLock = 20;
  resetPlayer(); camera.x = 0; gameState = 'title'; menuVersion++;
}
function switchToAssist() {
  gameMode = clickedMode = 1; easiest = Math.max(easiest, 1); assistBossHits = 0; paused = false; pressed = {}; menuVersion++;
  if (gameState === 'gameover') resumeRun(run, true);
  say('Assist mode: you can\u2019t die');
}
// A short message at the foot of the picture, e.g. after the mute key; keeps its own time, so it also works while paused
let said = { text: '', until: 0 };
function say(text) { said = { text, until: performance.now() + 1500 }; }

const MENU_SCREENS = ['title', 'levelIntro', 'passNoPass', 'gameover', 'victory'];
let clickedMode = 0; // the mode last shown on the title, so that choosing another one clicks
function update() {
  if (paused) {
    if (pressed.Space) paused = false; else if (pressed.KeyL) openPauseBook(); else if (pressed.KeyT) quitToTitle(); else if (pressed.KeyA && !gameMode) switchToAssist();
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
    const kept = savedRun(); // with a journey under way, going on is the easy choice and starting over a deliberate one
    if (kept ? pressed.KeyN : pressed.Space) resetGame();
    else if (kept && (pressed.KeyC || pressed.Space)) resumeRun(kept, false);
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
  } else if (gameState === 'gameover' && (pressed.Space || pressed.KeyA && !gameMode)) {
    if (pressed.Space) resumeRun(run, true); else switchToAssist(); // try this city again
  } else if (gameState === 'gameover' && pressed.KeyT) {
    quitToTitle();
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
{ const kept = savedRun(); if (kept) gameMode = clickedMode = kept.mode; } // the title opens on the mode of the journey under way
loadLevel(0);
initEntities();
resetPlayer();
fitCanvas();
// Lettering is painted into images, so wait for the embedded fonts (or give up after a moment)
const fontsReady = document.fonts ? Promise.all([document.fonts.load('40px "Lilita One"'), document.fonts.load('600 20px Fredoka')]) : Promise.resolve();
Promise.race([fontsReady, new Promise(done => setTimeout(done, 1500))]).catch(() => {}).then(() => requestAnimationFrame(gameLoop));
fontsReady.then(() => { logoArt = null; coinFaces.length = 0; flagCloth = null; clearSprites(); dropScene(); }).catch(() => {}); // repaint lettering if fonts came late
