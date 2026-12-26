// Bakes the crew logbook's pictures: node tools/logbook/bake.mjs [covers|sketches|paper] [names]. Needs Playwright (npm install)
// and ImageMagick. The drawings are covers.js, sketches.js and paper.js; the results go to assets/logbook/.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../..', import.meta.url)), OUT = join(ROOT, 'assets/logbook'), TMP = process.env.BAKE_TMP ?? '/tmp/logbook-bake', [what = 'covers', ...names] = process.argv.slice(2);
mkdirSync(OUT, { recursive: true }); mkdirSync(TMP, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
const server = createServer((q, s) => { try { const f = join(ROOT, new URL(q.url, 'http://x').pathname); s.writeHead(200, { 'content-type': TYPES[extname(f)] ?? 'application/octet-stream' }).end(readFileSync(f)); } catch { s.writeHead(404).end(); } });
await new Promise(done => server.listen(0, '127.0.0.1', done));
const { chromium } = await import(process.env.PLAYWRIGHT ?? 'playwright'), browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM, args: ['--no-sandbox', '--headless=shell'] } : {});
const page = await browser.newPage({ viewport: { width: 900, height: 1100 } }); page.on('pageerror', e => console.error(e.message));
await page.goto(`http://127.0.0.1:${server.address().port}/tools/logbook/bake.html`);
const all = await page.evaluate(async w => Object.keys(Object.values(await import(`./${w}.js`)).find(v => typeof Object.values(v)[0] === 'function')), what);
for (const name of names.length ? names : all) {
  await page.evaluate(async ([w, n]) => { const set = Object.values(await import(`./${w}.js`)).find(v => typeof v[n] === 'function'); document.querySelector('#a').innerHTML = set[n](); await Promise.all(['800 50px "Saira Condensed"', '40px "Share Tech Mono"', '700 30px Caveat'].map(f => document.fonts.load(f))); }, [what, name]);
  const png = join(TMP, `${what}-${name}.png`); await page.locator('#a').screenshot({ path: png, omitBackground: true });
  const save = (file, ...more) => { execFileSync('convert', [png, ...more, '-define', 'webp:method=6', '-define', 'webp:alpha-quality=80', join(OUT, file)]); console.log(file, Math.round(statSync(join(OUT, file)).size / 1024) + ' KB'); };
  if (what === 'covers') { save(`${name}.webp`, '-quality', '80'); save(`${name}-small.webp`, '-resize', '240x320', '-unsharp', '0x0.6', '-quality', '80'); }
  else if (what === 'sketches') save(`sketch-${name}.webp`, '-quality', '70'); else save(`${name}.webp`, '-quality', '62');
}
await browser.close(); server.close();
