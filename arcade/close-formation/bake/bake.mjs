// Draws sheet.webp and sheet.json (the game's sprites) from the film's models. Needs playwright-core and @sparticuz/chromium
// in the folder it is run from: node <this file> <repo>
import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path';
const load = createRequire(path.join(process.cwd(), 'x.js')), { chromium } = load('playwright-core'), sp = (m => m.default || m)(load('@sparticuz/chromium'));
const repo = path.resolve(process.argv[2]), here = path.join(repo, 'arcade/close-formation'), read = f => fs.readFileSync(path.join(repo, f), 'utf8');
const mark = '  themes.jetman = {', film = read('keys/seasons/jetman.js'); if (!film.includes(mark)) throw new Error('jetman.js has changed near: ' + mark);
const b = await chromium.launch({ executablePath: await sp.executablePath(), args: [...sp.args.filter(a => !/use-gl|use-angle|swiftshader|single-process|in-process-gpu/.test(a)), '--no-sandbox', '--disable-gpu'], headless: true }), p = await b.newPage({ viewport: { width: 1400, height: 900 } });
p.on('pageerror', e => console.log('page error:', e.message));
await p.setContent('<!doctype html><body></body>');
for (const f of ['keys/vector-keys.js', 'robot/vector-robot.js', 'robot/hangar-bay.js', 'keys/key-turn-kit.js', 'keys/key-models.js']) await p.addScriptTag({ content: read(f) });
await p.addScriptTag({ content: film.replace(mark, () => fs.readFileSync(path.join(here, 'bake/sheet.js'), 'utf8') + '\n' + mark) });
const r = await p.evaluate(() => { const s = window.bakeSheet(), c = document.createElement('canvas'); c.width = 2048; c.height = s.used; c.getContext('2d').drawImage(s.cv, 0, 0); return { cells: s.cells, h: s.used, pic: c.toDataURL('image/webp', 0.86) }; });
fs.writeFileSync(path.join(here, 'sheet.webp'), Buffer.from(r.pic.split(',')[1], 'base64')); fs.writeFileSync(path.join(here, 'sheet.json'), JSON.stringify({ w: 2048, h: r.h, cells: r.cells }));
console.log('sheet', 2048, r.h, Math.round(fs.statSync(path.join(here, 'sheet.webp')).size / 1024) + ' KB'); await b.close();
