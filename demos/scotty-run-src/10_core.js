const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const W = 1600, H = 960;

const T = 64; // tile size (2x for high-res)

const LEVEL_H = 15; // rows; every city is 15 tiles tall and as long as it likes

// ============================================================
// THE ROUTE — each city file registers itself here (see README.md for the format)
// ============================================================
const ROUTE = ['doha', 'kigali', 'valley', 'miami', 'pittsburgh'];
const CITIES = [];
function registerCity(city) { CITIES[ROUTE.indexOf(city.id)] = city; }
function city() { return CITIES[currentLevel]; }

let level = [];      // active level: solid tiles only (1 ground, 2 platform, 'i' icy ground, 0 air)
let LEVEL_W = 75;    // its width in tiles
let currentLevel = 0;
let levelClock = 0;  // frames since the level began; everything that moves on rails follows it

function loadLevel(idx) {
  currentLevel = idx;
  LEVEL_W = CITIES[idx].rows[0].length;
  level = CITIES[idx].rows.map(row => [...row].map(ch => ch === '1' ? 1 : ch === '2' ? 2 : ch === 'i' ? 'i' : 0));
}

// Modules outside the core plug extra screens in here: { enter?, update, draw, tap?(x, y), menu?() }
const STATES = {};
// ...and may take over between cities: AFTER_LEVEL.miami = fn, which must end by calling continueJourney()
const AFTER_LEVEL = {};

// Browser storage may be blocked; the game must work without it
const store = {
  get(key) { try { return JSON.parse(localStorage.getItem('scottyRun.' + key)); } catch (e) { return null; } },
  set(key, value) { try { localStorage.setItem('scottyRun.' + key, JSON.stringify(value)); } catch (e) { /* private window */ } },
};

// ============================================================
// GAME STATE
// ============================================================
let gameState = 'title'; // title, levelIntro, playing, levelComplete, bossFight, bossDefeated, passNoPass, gameover, victory
let score = 0;
let lives = 5;
let camera = { x: 0 };
let frameCount = 0;
const INTRO_FRAMES = 210; // how long a boarding pass stays by itself
let levelIntroTimer = 0;
let usedPassNoPass = ROUTE.map(() => false); // track P/NP per level
let bossDeathCount = 0; // deaths during current boss fight
let gameMode = 0; // 0=Normal, 1=Assist (can't die), 2=Invincible (shield + float)
let screenShake = 0;
let bossIntroTimer = 0;
let menuLock = 0;    // frames during which menu screens ignore input, so mashing jump can't skip them
let paused = false;
let muted = false;
const reducedMotion = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

// Input: `keys` holds the directions held down, `pressed` is what was newly pressed since the last update
const keys = {};
let pressed = {};
const GAME_KEYS = ['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Enter', 'KeyP', 'KeyS', 'KeyM', 'KeyN', 'KeyL', 'KeyC', 'KeyT', 'Escape'];

// Up/W also jump and A/D also move
const KEY_ALIAS = { ArrowUp: 'Space', KeyW: 'Space', KeyA: 'ArrowLeft', KeyD: 'ArrowRight' };

const downKeys = new Set(); // physical keys currently down

// Directions follow whatever is physically held: either key, or any finger on a button
function syncHeld() {
  const touching = Object.values(activeTouches);
  keys.ArrowLeft = downKeys.has('ArrowLeft') || downKeys.has('KeyA') || touching.includes('ArrowLeft');
  keys.ArrowRight = downKeys.has('ArrowRight') || downKeys.has('KeyD') || touching.includes('ArrowRight');
  // Up and down steer in Invincible mode; down also drops through thin platforms
  keys.ArrowUp = downKeys.has('ArrowUp') || downKeys.has('KeyW') || downKeys.has('Space') || touching.includes('Space');
  keys.ArrowDown = downKeys.has('ArrowDown') || downKeys.has('KeyS') || touching.includes('ArrowDown');
}

function pressKey(code) {
  if (code === 'KeyM') toggleMute();
  else if (code === 'KeyN' && gameState !== 'title') toggleMusic(); // on the title, N is New game
  else if (code === 'Escape') setPaused(!paused);
  else pressed[code] = true;
}

function isGameplay() {
  return gameState === 'playing' || gameState === 'bossFight';
}

function setPaused(on) {
  paused = on && (isGameplay() || gameState === 'levelIntro' || !!(STATES[gameState] && STATES[gameState].pads));
  pressed = {};
}

window.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return; // leave browser shortcuts alone
  if (!GAME_KEYS.includes(e.code) && !KEY_ALIAS[e.code]) return;
  e.preventDefault();
  if (e.repeat) return;
  downKeys.add(e.code);
  syncHeld();
  pressKey((isGameplay() && !paused && KEY_ALIAS[e.code]) || e.code);
  initAudio();
});
window.addEventListener('keyup', e => {
  downKeys.delete(e.code);
  syncHeld();
});

// Leaving the window never delivers keyup, so let go of everything and pause
function onLeave() {
  downKeys.clear();
  for (const id in activeTouches) delete activeTouches[id];
  syncTouchButtons();
  setPaused(true);
}
window.addEventListener('blur', onLeave);
document.addEventListener('visibilitychange', () => { if (document.hidden) onLeave(); });

// ============================================================
// MOBILE TOUCH CONTROLS
// In play, fingers drive the on-screen buttons (sliding between them works).
// On every other screen, tapping the canvas picks the option under the finger.
// ============================================================
const activeTouches = {}; // touch id -> key code it is holding, or null

function syncTouchButtons() {
  syncHeld();
  const held = Object.values(activeTouches);
  for (const b of document.querySelectorAll('.pad button')) {
    b.classList.toggle('down', held.includes(b.dataset.key));
  }
}

function setTouchKey(id, code) {
  const prev = activeTouches[id];
  if (prev === code) return;
  activeTouches[id] = code;
  if (code) pressKey(code);
}

function buttonAt(touch) {
  const el = document.elementFromPoint(touch.clientX, touch.clientY);
  const btn = el && el.closest('.pad button');
  return btn ? btn.dataset.key : null;
}

// Phones held upright leave room under the picture, so menus get full-size buttons there
let menuShown = '';
let menuVersion = 0; // bump to redraw the upright-phone menu for the same screen
function syncMenu() {
  const key = [gameState, gameMode, paused, assistBossHits > 0, menuVersion].join();
  if (key === menuShown || Object.keys(activeTouches).length) return; // never replace a button under a finger
  menuShown = key;
  const go = text => `<button class="go" data-tap="Space">${text}</button>`;
  const contest = '<p>Take a screenshot and send it to falconweekly@andrew.cmu.edu for a chance to win a prize!</p>';
  document.querySelector('.menu').innerHTML =
    paused ? pauseMenu(go)
    : gameState === 'title' ? titleMenu(go)
    : gameState === 'levelIntro' ? go('Go!')
    : gameState === 'passNoPass' ? `<button data-tap="Space"><b>Fight on</b>${gameMode === 1 ? 'Try the boss again' : 'Keep your letter grade. At least 3 lives'}</button><button data-tap="KeyP"><b>Pass/No-Pass</b>Skip this boss. Final grade becomes P</button>`
    : gameState === 'gameover' ? go('Try again') + contest
    : gameState === 'victory' ? go('Play again') + contest
    : STATES[gameState] && STATES[gameState].menu ? STATES[gameState].menu(go) : '';
}
function tapMenu(target) {
  const btn = target && target.closest && target.closest('[data-tap]');
  if (!btn) return false;
  const tap = btn.dataset.tap;
  if (tap.startsWith('mode')) gameMode = +tap[4]; else pressed[tap] = true;
  return true;
}

function tapScreen(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const x = (clientX - rect.left) * (W / rect.width);
  const y = (clientY - rect.top) * (H / rect.height);
  if (paused) {
    pauseTap(x, y);
  } else if (gameState === 'title' && y > MODE_BOX.y - 14 && y < MODE_BOX.y + MODE_BOX.h + 12 && Math.abs(x - W / 2) < 512) {
    gameMode = Math.max(0, Math.min(2, Math.floor((x - MODE_BOX.x + 10) / MODE_BOX.step)));
  } else if (gameState === 'title') {
    titleTap(x, y);
  } else if (gameState === 'passNoPass') {
    if (y < CHOICE_BOX.y || y > CHOICE_BOX.y + CHOICE_BOX.h || Math.abs(x - W / 2) > 490) return; // must tap one of the two boxes
    pressed[x < W / 2 ? 'Space' : 'KeyP'] = true;
  } else if (STATES[gameState] && STATES[gameState].tap) {
    STATES[gameState].tap(x, y);
  } else if (!isGameplay()) {
    pressed.Space = true;
  }
}

if (window.matchMedia && matchMedia('(pointer: coarse)').matches) document.body.classList.add('touch');

window.addEventListener('touchstart', e => {
  e.preventDefault();
  document.body.classList.add('touch');
  for (const t of e.changedTouches) {
    const code = buttonAt(t);
    if (code) setTouchKey(t.identifier, code);
    else {
      activeTouches[t.identifier] = null;
      if (!tapMenu(t.target) && t.target === canvas) tapScreen(t.clientX, t.clientY);
    }
  }
  syncTouchButtons();
  initAudio();
}, { passive: false });

window.addEventListener('touchmove', e => {
  e.preventDefault();
  for (const t of e.changedTouches) {
    const code = buttonAt(t);
    // Pause and mute only react to a fresh tap, not to a finger sliding over them
    setTouchKey(t.identifier, code === 'Escape' || code === 'KeyM' ? null : code);
  }
  syncTouchButtons();
}, { passive: false });

function endTouch(e) {
  e.preventDefault();
  for (const t of e.changedTouches) {
    setTouchKey(t.identifier, null);
    delete activeTouches[t.identifier];
  }
  syncTouchButtons();
  initAudio(); // iOS only unlocks sound on touchend
}
window.addEventListener('touchend', endTouch, { passive: false });
window.addEventListener('touchcancel', endTouch, { passive: false });

// Mouse or trackpad: same buttons, same menus
window.addEventListener('mousedown', e => {
  if (e.button !== 0) return;
  const code = buttonAt(e);
  if (code) { setTouchKey('mouse', code); syncTouchButtons(); }
  else if (!tapMenu(e.target) && e.target === canvas) tapScreen(e.clientX, e.clientY);
  initAudio();
});
window.addEventListener('mouseup', () => {
  delete activeTouches.mouse;
  syncTouchButtons();
});

// ============================================================
// PLAYER
// ============================================================
const player = {
  x: 128, y: 0,
  w: 48, h: 56,
  vx: 0, vy: 0,
  onGround: false,
  facing: 1,
  animFrame: 0,
  animTimer: 0,
  invincible: 0,
  dead: false,
  deadTimer: 0,
  jumps: 0,
  maxJumps: 2,
  jumpBuffer: 0,      // frames left in which an early jump press still counts
  safeX: 128, safeY: 0, // last solid footing, for Assist Mode rescues
  ride: null,         // the moving or crumbling platform he is standing on
};

function resetPlayer() {
  player.x = 128;
  player.y = groundRow(2) * T - player.h;
  player.vx = 0;
  player.vy = 0;
  player.onGround = false;
  player.facing = 1;
  player.invincible = 0;
  player.dead = false;
  player.deadTimer = 0;
  player.jumps = 0;
  player.jumpBuffer = 0;
  player.ride = player.carry = null;
  player.lifeTaken = false;
  player.safeX = player.x;
  player.safeY = player.y;
}

// Row of the walking surface in a column, or null over a pit. Ground always reaches the bottom.
function groundRow(c) {
  if (c < 0 || c >= LEVEL_W || !level[13] || !isGround(level[13][c])) return null;
  let r = 13;
  while (r > 0 && isGround(level[r - 1][c])) r--;
  return r;
}
function isGround(t) { return t === 1 || t === 'i'; }

// Nearest column at or left of `c` with two tiles of open, level ground to stand on
function findGround(c) {
  const open = i => {
    const r = groundRow(i);
    return r !== null && r === groundRow(i + 1) && [i, i + 1].every(k => level[r - 1][k] === 0 && level[r - 2][k] === 0
      && !hazards.some(h => Math.abs(h.x / T - k) < 2) && !vents.some(v => Math.abs(v.x / T - k) < 2) && !bouncers.some(b => Math.abs(b.x / T - k) < 1));
  };
  while (c > 2 && !open(c)) c--;
  return c;
}

function placePlayer(col) {
  resetPlayer();
  player.x = col * T;
  player.y = groundRow(col) * T - player.h;
  player.safeX = player.x;
  player.safeY = player.y;
  player.invincible = 120;
}

// After a boss-fight death, return to the arena instead of the far end of the level
function respawnInArena() {
  placePlayer(findGround(Math.floor(boss.startX / T) - 5));
  // Clear the landing spot, so nothing walks into you as the grace period ends
  for (const e of enemies) if (Math.abs(e.x - player.x) < 200) e.alive = false;
  bossProjectiles = [];
  camera.x = Math.max(0, Math.min(player.x - W / 3, LEVEL_W * T - W));
}

// ============================================================
// ENTITIES
// ============================================================
let collectibles = [];
let enemies = [];
let healthPickups = [];
let particles = [];
let goalX = 0;
let checkpoints = [];  // columns, left to right
let checkpointAt = -1; // index of the last one reached
let assistBossHits = 0; // Assist Mode can't die, so hits decide when to offer Pass/No-Pass

// Boss state
let boss = null;
let bossProjectiles = [];

// Level machinery (see 15_mechanics.js)
let movers = [], crumbles = [], bouncers = [], hazards = [], vents = [], drafts = [], relics = [];

function initEntities() {
  collectibles = [];
  enemies = [];
  healthPickups = [];
  particles = [];
  bossProjectiles = [];
  goalX = 0;
  boss = null;
  movers = []; crumbles = []; bouncers = []; hazards = []; vents = []; drafts = []; relics = [];
  const rows = city().rows, bob = () => Math.random() * Math.PI * 2;
  const item = (c, r) => ({ x: c * T + 8, y: r * T + 8, w: 48, h: 48, collected: false, bobOffset: bob() });
  for (let r = 0; r < LEVEL_H; r++) for (let c = 0; c < LEVEL_W; c++) {
    const ch = rows[r][c];
    if (ch === '3') collectibles.push(item(c, r));
    else if (ch === '6') healthPickups.push(item(c, r));
    else if (ch === 'R') relics.push({ ...item(c, r), index: relics.length });
    else if (ch === '4') addEnemy(enemies.filter(e => e.ground).length % 2 ? 'profRedPen' : 'deadline', c, r);
    else if (ch === 'e') addEnemy('flyer', c, r);
    else if (ch === 'c') addEnemy('charger', c, r);
    else if (ch === '5') goalX = c * T;
    else if (ch === '7') bouncers.push({ x: c * T, y: r * T, w: T, h: T, squash: 0 });
    else if (ch === '8') crumbles.push({ x: c * T, y: r * T, w: T, h: 26, timer: 0, gone: 0, thin: true });
    else if (ch === '9') hazards.push({ x: c * T, y: r * T, w: T, h: T });
    else if (ch === 'v') vents.push({ x: c * T, y: r * T, w: T, h: 200, phase: (c * 37) % VENT_PERIOD });
  }
  relics.sort((a, b) => a.x - b.x || a.y - b.y).forEach((r, i) => { r.index = i; }); // numbered in walking order
  for (const m of city().movers || []) movers.push({ dc: 0, dr: 0, period: 240, phase: 0, w: 3, ...m, x: 0, y: 0, dx: 0, dy: 0, h: 26, thin: true, wpx: (m.w || 3) * T, lift: Math.abs(m.dr || 0) >= 3 });
  for (const d of city().drafts || []) drafts.push({ x: d.c * T, y: d.r * T, w: (d.w || 2) * T, h: d.h * T, lift: d.lift || 1.15 });
  moveMovers();
}

function addEnemy(type, c, r) {
  const ground = type !== 'flyer';
  let ec = c;
  if (ground) { // never over a pit or on a sliver of ground: use the nearest spot with room to walk
    const roomy = i => [i - 1, i, i + 1].every(k => groundBelow(k * T + T / 2, r * T));
    for (let d = 1; !roomy(ec) && d < LEVEL_W; d++) ec = roomy(c - d) ? c - d : c + d;
  }
  const n = Math.min(currentLevel, 4);
  enemies.push({
    type, ground, x: ec * T + 4, y: r * T + 8, w: 56, h: 56,
    vx: (Math.random() > 0.5 ? -1 : 1) * (2 + n * 0.4 + Math.random()),
    alive: true, animTimer: Math.random() * 100, startX: ec * T, startY: r * T + 8,
    patrol: 160 + n * 15, jumpTimer: Math.floor(Math.random() * 120), vy: 0, onGround: false,
    mood: 'idle', moodTimer: 0,
  });
}

function spawnBoss() {
  const b = city().boss;
  if (!b) return;
  boss = {
    x: goalX - 440, // far side of the arena, so the fight never opens on top of the player
    y: GROUND_Y - 88,
    w: 80, h: 88, vy: 0,
    vx: b.speed || 3,
    hp: b.hp, maxHP: b.hp,
    name: b.name, title: b.title,
    alive: true,
    animTimer: 0, attackTimer: 0, attackCooldown: b.cooldown || 110, shots: 0,
    hitFlash: 0,
    guard: 0, // frames left in which stomps bounce off harmlessly
    startX: goalX - 240, patrol: 200,
    phase: 1,
  };
}

// ============================================================
// PHYSICS & COLLISION
// ============================================================
const GROUND_Y = 13 * T; // height of the lowest walking surface
const GRAVITY = 0.6;
const MAX_FALL = 14;
const MOVE_SPEED = 5.5;
const JUMP_FORCE = -15.5;
const FRICTION = 0.85;

function getTile(px, py) {
  const c = Math.floor(px / T);
  const r = Math.floor(py / T);
  if (c < 0 || c >= LEVEL_W || r < 0 || r >= LEVEL_H) return 0;
  return level[r][c];
}

function isSolid(px, py) {
  const t = getTile(px, py);
  return t === 1 || t === 2 || t === 'i';
}

// Is there anything to land on in the column under this point?
function groundBelow(px, py) {
  for (let y = py; y < LEVEL_H * T; y += T) if (isSolid(px, y)) return true;
  return isSolid(px, LEVEL_H * T - 1);
}

function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function updatePlayer() {
  if (player.dead) {
    player.deadTimer++;
    player.vy += GRAVITY;
    player.y += player.vy;
    if (player.deadTimer > 60) {
      lives = Math.max(lives - (player.lifeTaken ? 0 : 1), 0);
      player.lifeTaken = false;
      if (gameState === 'bossFight') {
        bossDeathCount++;
        respawnInArena();
        // Out of lives, or 2 deaths on this boss: offer Pass/No-Pass instead of game over
        if (lives <= 0 || bossDeathCount >= 2) {
          lives = Math.max(lives, 1);
          gameState = 'passNoPass';
          menuLock = 40;
        }
      } else if (lives <= 0) {
        gameState = 'gameover';
        menuLock = 40;
        if (run) { run.over = true; if (currentLevel > 0) store.set('run', run); }
      } else if (checkpointAt >= 0) {
        placePlayer(checkpoints[checkpointAt]);
      } else {
        resetPlayer();
      }
    }
    return;
  }

  // Horizontal movement
  if (keys['ArrowLeft']) {
    player.vx = -MOVE_SPEED;
    player.facing = -1;
  } else if (keys['ArrowRight']) {
    player.vx = MOVE_SPEED;
    player.facing = 1;
  } else {
    player.vx *= player.onIce ? 0.965 : FRICTION;
    if (Math.abs(player.vx) < 0.1) player.vx = 0;
  }

  // Jump (double jump)
  if (pressed.Space) player.jumpBuffer = 8;
  else if (player.jumpBuffer > 0) player.jumpBuffer--;
  if (gameMode !== 2 && player.jumpBuffer > 0 && player.jumps < player.maxJumps) {
    player.vy = player.jumps === 0 ? JUMP_FORCE : JUMP_FORCE * 0.9;
    playSound(player.jumps === 0 ? 'jump' : 'doubleJump');
    player.jumps++;
    player.onGround = false;
    player.jumpBuffer = 0;
  }

  applyDrafts();

  // Gravity
  if (gameMode === 2) {
    // Invincible: float with up/down
    if (keys.ArrowUp) player.vy = -MOVE_SPEED;
    else if (keys.ArrowDown) player.vy = MOVE_SPEED;
    else player.vy = Math.abs(player.vy) < 0.1 ? 0 : player.vy * 0.8;
  } else {
    player.vy += GRAVITY;
    if (player.vy > MAX_FALL) player.vy = MAX_FALL;
  }

  // Move X
  player.x += player.vx;
  if (player.x < 0) player.x = 0;
  if (player.x + player.w > LEVEL_W * T) player.x = LEVEL_W * T - player.w;

  // X collision
  if (player.vx > 0) {
    if (isSolid(player.x + player.w, player.y + 2) || isSolid(player.x + player.w, player.y + player.h - 2)) {
      player.x = Math.floor((player.x + player.w) / T) * T - player.w;
      player.vx = 0;
    }
  } else if (player.vx < 0) {
    if (isSolid(player.x, player.y + 2) || isSolid(player.x, player.y + player.h - 2)) {
      player.x = Math.floor(player.x / T) * T + T;
      player.vx = 0;
    }
  }

  // Move Y
  const feetBefore = player.y + player.h;
  player.y += player.vy;

  // Y collision
  player.onGround = false;
  player.onIce = false;
  player.ride = null;
  if (player.vy > 0) {
    if (isSolid(player.x + 2, player.y + player.h) || isSolid(player.x + player.w - 2, player.y + player.h)) {
      player.y = Math.floor((player.y + player.h) / T) * T - player.h;
      player.vy = 0;
      player.onGround = true;
      player.jumps = 0;
      if (isSolid(player.x + 2, player.y + player.h + 2) && isSolid(player.x + player.w - 2, player.y + player.h + 2)) {
        player.safeX = player.x;
        player.safeY = player.y;
      }
      player.onIce = getTile(player.x + player.w / 2, player.y + player.h + 2) === 'i';
      boardLift();
    } else landOnThin(feetBefore);
  } else if (player.vy < 0) {
    if (isSolid(player.x + 2, player.y) || isSolid(player.x + player.w - 2, player.y)) {
      player.y = Math.floor(player.y / T) * T + T;
      player.vy = 0;
    }
  }

  if (gameMode === 2) {
    // The shield keeps Scotty on screen, even over a pit
    const y = Math.max(70, Math.min(player.y, LEVEL_H * T - player.h)); // high enough to pass over a platform in row 2
    if (y !== player.y) { player.y = y; player.vy = 0; }
  }

  // Fall off screen
  if (player.y > LEVEL_H * T + 50) {
    if (gameMode === 1) {
      player.x = player.safeX;
      player.y = player.safeY;
      player.vx = 0;
      player.vy = 0;
      player.jumps = 0;
      player.invincible = 90;
      playSound('hit');
      noteAssistSetback();
    } else {
      player.dead = true;
      player.deadTimer = 0;
      player.vy = -17; // pop back into view so the fall reads as a death
      playSound('splash');
      playSound('hit');
    }
  }

  // Invincibility countdown
  if (player.invincible > 0) player.invincible--;

  // Animation
  if (Math.abs(player.vx) > 0.5 && player.onGround) {
    player.animTimer++;
    if (player.animTimer > 8) {
      player.animTimer = 0;
      player.animFrame = (player.animFrame + 1) % 2;
    }
  } else {
    player.animFrame = 0;
    player.animTimer = 0;
  }

  const nextFlag = checkpoints[checkpointAt + 1];
  if (nextFlag !== undefined && gameState === 'playing' && (player.onGround || gameMode === 2) && player.x > nextFlag * T) {
    checkpointAt++;
    playSound('checkpoint');
    spawnParticles(nextFlag * T + 20, groundRow(nextFlag) * T - 128, '#FFD700', 14);
  }

  // Check goal — in playing mode, reaching goal triggers next level or boss
  if (gameState === 'playing' && player.x + player.w / 2 > goalX && goalX > 0) {
    if (city().boss) {
      // Start boss fight
      gameState = 'bossFight';
      bossDeathCount = 0;
      assistBossHits = 0;
      spawnBoss();
      bossIntroTimer = 60;
      playSound('thunder');
    } else {
      gameState = 'levelComplete';
      levelIntroTimer = 130;
      playSound('bossDefeat');
    }
  }
}

// Leaving a city: a module may add something on the way (see AFTER_LEVEL)
function advanceLevel() {
  const detour = AFTER_LEVEL[city().id];
  if (detour) detour(); else continueJourney();
}
function continueJourney() {
  if (currentLevel >= CITIES.length - 1) {
    clearSavedRun();
    gameState = 'victory';
    menuLock = 90; // so tapping jump can't skip the grade
  } else startLevel(currentLevel + 1);
}

function startLevel(idx) {
  if (idx !== currentLevel) clearSprites(); // small pictures of the last city are no longer needed
  loadLevel(idx);
  levelClock = 0;
  initEntities();
  resetPlayer();
  checkpointAt = -1;
  checkpoints = [];
  for (const at of city().checkpoints || [LEVEL_W / 3, LEVEL_W * 2 / 3]) {
    const c = findGround(Math.floor(at));
    if (c > 4 && !checkpoints.includes(c)) checkpoints.push(c);
  }
  camera.x = 0;
  if (city().start) city().start();
  gameState = 'levelIntro';
  levelIntroTimer = INTRO_FRAMES;
  menuLock = 45; // someone still hammering jump should see where they are going
  saveRun();
}

// ============================================================
// ENEMY UPDATE
// ============================================================
function updateEnemies() {
  for (const e of enemies) {
    if (!e.alive) continue;

    // Squish animation countdown
    if (e.squishTimer > 0) {
      e.squishTimer--;
      if (e.squishTimer <= 0) e.alive = false;
      continue;
    }

    if (e.type === 'flyer') { updateFlyer(e); touchEnemy(e); continue; }
    if (e.type === 'charger') updateCharger(e);

    // Horizontal movement
    e.x += e.vx;
    if (e.type === 'charger') { /* sets its own pace */ }
    else if (e.x < e.startX - e.patrol) e.vx = Math.abs(e.vx);
    else if (e.x > e.startX + e.patrol) e.vx = -Math.abs(e.vx);

    // Turn around at walls and pit edges, on foot or in mid-hop
    const dir = Math.sign(e.vx);
    const front = dir > 0 ? e.x + e.w : e.x;
    if (isSolid(front, e.y + (e.onGround ? e.h - 4 : e.h / 2)) || !groundBelow(front, e.y + e.h + 2)) {
      e.x -= e.vx;
      e.vx = -e.vx;
      if (e.type === 'charger') { e.vx = 0; if (e.mood === 'dash') { e.mood = 'tired'; e.moodTimer = 70; } }
    }

    // Vertical — jumping enemies (deadline clocks hop around)
    if (e.type === 'deadline') {
      e.jumpTimer--;
      if (e.jumpTimer <= 0 && e.onGround) {
        e.vy = -8;
        e.jumpTimer = 80 + Math.floor(Math.random() * 60);
      }
    }
    // Gravity for enemies
    e.vy = (e.vy || 0) + 0.4;
    if (e.vy > 8) e.vy = 8;
    const feetBefore = e.y + e.h;
    e.y += e.vy;
    e.onGround = false;
    // Land on ground
    const top = Math.floor((e.y + e.h) / T) * T;
    if (e.vy > 0 && feetBefore <= top && (isSolid(e.x + 4, e.y + e.h) || isSolid(e.x + e.w - 4, e.y + e.h))) {
      e.y = top - e.h;
      e.vy = 0;
      e.onGround = true;
    }
    // Fall off check
    if (e.y > LEVEL_H * T + 100) { e.alive = false; continue; }

    e.animTimer++;

    touchEnemy(e);
  }
}

function touchEnemy(e) {
  if (player.dead) return;
  if (rectsOverlap(player, e)) {
    if (gameMode === 2 || (player.vy > 0 && player.y + player.h - 16 < e.y + e.h / 2)) {
      e.squishTimer = 8;
      if (gameMode !== 2) { player.vy = -10; player.jumps = Math.min(player.jumps, 1); } // one more jump after a stomp
      score += 200;
      playSound('stomp');
      popText(e.x + e.w / 2, e.y - 8, '+200');
      spawnParticles(e.x + e.w / 2, e.y + e.h / 2, gameMode === 2 ? '#4af' : '#ff4444', 8);
    } else if (player.invincible <= 0) {
      playerHit();
    }
  }
}

// In Assist Mode, every 8th hit or fall in a boss fight offers a way past the boss
function noteAssistSetback() {
  if (gameState !== 'bossFight') return;
  assistBossHits++;
  if (assistBossHits % 8 === 0) {
    gameState = 'passNoPass';
    menuLock = 40;
  }
}

function playerHit() {
  if (gameMode === 2) return; // the shield absorbs everything
  lastHitFrame = frameCount;
  playSound('hit');
  screenShake = reducedMotion ? 0 : 6;
  player.invincible = 90;
  player.vy = -8;
  player.vx = player.facing * -5;
  if (gameMode === 1) {
    noteAssistSetback();
  } else {
    lives--;
    if (lives <= 0) {
      player.dead = true;
      player.deadTimer = 0;
      player.lifeTaken = true;
      player.vy = -12;
    }
  }
  spawnParticles(player.x + player.w / 2, player.y + player.h / 2, '#ffffff', 5);
}

// ============================================================
// BOSS UPDATE
// ============================================================
function updateBoss() {
  if (!boss || !boss.alive) return;

  boss.animTimer++;
  if (boss.hitFlash > 0) boss.hitFlash--;
  if (boss.guard > 0) boss.guard--;

  // Movement — pace back and forth
  boss.x += boss.vx;
  if (boss.x < boss.startX - boss.patrol) boss.vx = Math.abs(boss.vx);
  else if (boss.x > boss.startX + boss.patrol) boss.vx = -Math.abs(boss.vx);

  // Bosses may jump
  if (boss.vy || boss.y < GROUND_Y - boss.h) {
    boss.vy += GRAVITY;
    boss.y += boss.vy;
    if (boss.y >= GROUND_Y - boss.h) { boss.y = GROUND_Y - boss.h; boss.vy = 0; if (city().boss.land) city().boss.land(boss); }
  }
  if (city().boss.update) city().boss.update(boss);

  // Attack — throw projectiles
  boss.attackTimer++;
  if (boss.attackTimer >= boss.attackCooldown) {
    // Hold fire at close range: a point-blank shot lands before anyone could react.
    // Bosses whose every attack gives fair warning first say so with `near: true`, and may start one at any distance
    if (!city().boss.near && Math.abs((player.x + player.w / 2) - (boss.x + boss.w / 2)) < 250) {
      boss.attackTimer = boss.attackCooldown;
    } else {
      boss.attackTimer = 0;
      boss.shots++;
      if (city().boss.attack) city().boss.attack(boss); else aimAtPlayer();
    }
  }

  // Enrage at low HP — faster movement and attacks
  if (boss.hp <= Math.ceil(boss.maxHP / 2) && boss.phase === 1) {
    boss.phase = 2;
    boss.vx *= 1.5;
    boss.attackCooldown = Math.max(50, boss.attackCooldown - 30);
    playSound('rage');
  }

  // Collision with player
  // hitFlash doubles as a grace period, so bouncing off the boss never counts as being hit
  if (!player.dead && boss.hitFlash <= 0 && rectsOverlap(player, boss)) {
    if (gameMode === 2 || (player.vy > 0 && player.y + player.h - 16 < boss.y + boss.h / 2)) {
      if (boss.guard > 0 && gameMode !== 2) { // still recovering: springs Scotty clear, nobody is hurt
        player.vy = -13;
        player.jumps = 1;
        boss.hitFlash = 14;
        playSound('clang');
        return;
      }
      // Stomp boss (the Invincible shield hurts it on any contact)
      boss.hp--;
      boss.hitFlash = gameMode === 2 ? 48 : 24;
      player.vy = gameMode === 2 ? -6 : -12;
      boss.guard = city().boss.guard || 0;
      if (boss.hp > 0 && city().boss.stomped) city().boss.stomped(boss);
      score += 500;
      playSound('bossHit');
      popText(boss.x + boss.w / 2, boss.y - 50, '+500', '#ffe07a');
      screenShake = reducedMotion ? 0 : 8;
      spawnParticles(boss.x + boss.w / 2, boss.y + 10, '#FFD700', 10);
      if (boss.hp <= 0) {
        boss.alive = false;
        score += 2000;
        playSound('bossDefeat');
        spawnParticles(boss.x + boss.w / 2, boss.y + boss.h / 2, '#C41230', 20);
        spawnParticles(boss.x + boss.w / 2, boss.y + boss.h / 2, '#FFD700', 20);
        gameState = 'bossDefeated';
        levelIntroTimer = 180;
        bossProjectiles = [];
      }
    } else if (player.invincible <= 0) {
      playerHit();
    }
  }
}

// Throw something. Options: vx, vy, gravity, bounces (off the ground), w, h, life, kind (for the painter), x, y
function bossShoot(o) {
  playSound('throw');
  bossProjectiles.push({
    x: boss.x + boss.w / 2 - 12, y: boss.y + boss.h / 2 - 12, vx: 0, vy: 0, gravity: 0, bounces: 0,
    w: 24, h: 24, life: 220, kind: 0, age: 0, ...o,
  });
}
// The basic attack: straight at Scotty. `spread` adds extra shots fanned by that many radians.
function aimAtPlayer(speed = city().boss.shotSpeed || 4, extra = 0, spread = 0.22, o = {}) {
  const a = Math.atan2(player.y - boss.y, player.x - boss.x);
  for (let i = 0; i <= extra; i++) {
    const b = a + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * spread;
    bossShoot({ vx: Math.cos(b) * speed, vy: Math.sin(b) * speed, ...o });
  }
}

function updateBossProjectiles() {
  for (let i = bossProjectiles.length - 1; i >= 0; i--) {
    const p = bossProjectiles[i];
    p.vy += p.gravity;
    p.x += p.vx;
    p.y += p.vy;
    p.age++;
    if (p.gravity && p.y + p.h > GROUND_Y) {
      if (p.bounces-- > 0) { p.y = GROUND_Y - p.h; p.vy *= -0.78; } else p.life = 0;
    }
    if (--p.life <= 0) { bossProjectiles.splice(i, 1); continue; }

    // Hit player
    if (!player.dead && player.invincible <= 0 && rectsOverlap(player, p)) {
      playerHit();
      bossProjectiles.splice(i, 1);
    }
  }
}

// ============================================================
// COLLECTIBLES & PARTICLES
// ============================================================
function updateCollectibles() {
  for (const c of collectibles) {
    if (c.collected) continue;
    c.bobOffset += 0.05;
    if (!player.dead && rectsOverlap(player, { x: c.x, y: c.y + Math.sin(c.bobOffset) * 3, w: c.w, h: c.h })) {
      c.collected = true;
      score += 100;
      playSound('coin');
      popText(c.x + c.w / 2, c.y - 6, '+100', '#ffe07a');
      spawnParticles(c.x + c.w / 2, c.y + c.h / 2, '#FFD700', 6);
      // Expanding ring effect
      particles.push({ x: c.x + c.w / 2, y: c.y + c.h / 2, vx: 0, vy: 0, life: 30, color: '#FFD700', size: 0, ring: true });
    }
  }
}

function updateHealthPickups() {
  for (const h of healthPickups) {
    if (h.collected) continue;
    h.bobOffset += 0.04;
    if (!player.dead && rectsOverlap(player, { x: h.x, y: h.y + Math.sin(h.bobOffset) * 4, w: h.w, h: h.h })) {
      h.collected = true;
      lives = Math.min(lives + 2, 7);
      score += 250;
      playSound('shield');
      popText(h.x + h.w / 2, h.y - 10, gameMode ? '+250' : '+2 LIVES', '#ffffff');
      spawnParticles(h.x + h.w / 2, h.y + h.h / 2, '#C41230', 10);
      spawnParticles(h.x + h.w / 2, h.y + h.h / 2, '#FFD700', 10);
    }
  }
}

function spawnParticles(x, y, color, count) {
  for (let i = 0; i < count; i++) {
    particles.push({
      x, y,
      vx: (Math.random() - 0.5) * 6,
      vy: (Math.random() - 0.5) * 6 - 3,
      life: 30 + Math.random() * 20,
      color,
      size: 4 + Math.random() * 6,
    });
  }
}

// Fireworks for finishing a level
function updateFireworks() {
  if (reducedMotion) return;
  if (frameCount % 14 !== 0) return;
  const colors = ['#C41230', '#FFD700', '#ffffff', '#4fc3f7', '#00e676'];
  const x = camera.x + W * (0.15 + Math.random() * 0.7);
  const y = H * (0.12 + Math.random() * 0.4);
  const color = colors[Math.floor(Math.random() * colors.length)];
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2, v = 3 + Math.random() * 3;
    particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 35 + Math.random() * 15, color, size: 6 });
  }
}

function updateParticles() {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    if (p.kind === 'text') p.vy *= 0.95;
    else if (p.kind === 'confetti') p.x += Math.sin(p.life * 0.08) * 0.8;
    else if (!p.ring && p.kind !== 'dust' && p.kind !== 'spark') p.vy += 0.1;
    p.life--;
    if (p.life <= 0) particles.splice(i, 1);
  }
}

// ============================================================
// CAMERA
// ============================================================
function updateCamera() {
  const targetX = player.x - W / 3;
  camera.x += (targetX - camera.x) * 0.1;
  if (camera.x < 0) camera.x = 0;
  if (camera.x > LEVEL_W * T - W) camera.x = LEVEL_W * T - W;
}
