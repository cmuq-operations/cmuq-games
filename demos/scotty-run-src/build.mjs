// Joins shell.html, fonts.css and every numbered .js file into ../scotty-run.html
// usage: node build.mjs [output.html]
import { readFileSync, writeFileSync, readdirSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
const here = dirname(fileURLToPath(import.meta.url)), read = f => readFileSync(join(here, f), 'utf8');
const js = readdirSync(here).filter(f => /^\d+_.*\.js$/.test(f)).sort().map(f => read(f).trimEnd() + '\n').join('\n');
try { new Function(js); } catch (e) { console.error('Syntax error in the joined script:', e.message); process.exit(1); }
const out = process.argv[2] || join(here, '..', 'scotty-run.html');
writeFileSync(out, read('shell.html').replace('/*FONTS*/\n', () => read('fonts.css')).replace('/*SCRIPT*/\n', () => js));
console.log(out, Math.round(js.length / 1024) + ' KB of script');
