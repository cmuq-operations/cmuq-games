// Shared helpers for the test tools. Playwright and Chromium are preinstalled in this environment.
import { createRequire } from 'module';
import { execFileSync } from 'child_process';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { mkdirSync, existsSync, rmSync } from 'fs';
import { tmpdir } from 'os';
const require = createRequire(import.meta.url);
let pw; try { pw = require('playwright'); } catch { pw = require(execFileSync('npm', ['root', '-g']).toString().trim() + '/playwright'); }
export const SRC = join(dirname(fileURLToPath(import.meta.url)), '..');
// Builds into a private file so that helpers working side by side never disturb each other
export function build(tag = String(process.pid)) {
  const dir = process.env.SCOTTY_OUT || join(tmpdir(), 'scotty-run');
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  const file = join(dir, `game-${tag}.html`);
  execFileSync('node', [join(SRC, 'build.mjs'), file], { stdio: ['ignore', 'ignore', 'inherit'] });
  if (tag === String(process.pid)) process.on('exit', () => rmSync(file, { force: true })); // private copies tidy up after themselves
  return file;
}
export async function launch() { return pw.chromium.launch(); }
// frozen: the loop never runs by itself; step update()/draw() by hand
export async function open(browser, file, { frozen = false, ...ctx } = {}) {
  const context = await browser.newContext({ viewport: { width: 1600, height: 960 }, ...ctx });
  const page = await context.newPage();
  page.errors = [];
  page.on('pageerror', e => page.errors.push(e.message));
  if (frozen) await page.addInitScript(() => { window.requestAnimationFrame = () => 0; });
  await page.goto('file://' + file);
  await page.waitForFunction('typeof gameState !== "undefined" && document.fonts.status === "loaded"');
  await page.waitForTimeout(150);
  await page.evaluate('autoQuality = false; fitCanvas();');
  return page;
}
