// Browser check of the page itself: what the mobile audits checked by hand, run on every pull request.
// Needs Playwright and axe-core (npm install, then npx playwright install chromium). Run: npm run test:page
// Not picked up by a plain `node --test`, so the data tools still need nothing installed.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { extname, join, normalize } from 'node:path';
import { after, before, describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const AXE = await readFile(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const PHONE = { width: 412, height: 915 };
const DESKTOP = { width: 1280, height: 900 };
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp' };

// A plain static server for the repo, like GitHub Pages.
const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^([/\\])+/, '');
  try {
    if (path.startsWith('..')) throw new Error('outside the repo');
    const body = await readFile(join(ROOT, path || 'index.html'));
    res.writeHead(200, { 'content-type': TYPES[extname(path)] ?? 'application/octet-stream' }).end(body);
  } catch {
    res.writeHead(404).end();
  }
});
let base, browser;
before(async () => {
  await new Promise(done => server.listen(0, '127.0.0.1', done));
  base = `http://127.0.0.1:${server.address().port}/index.html`;
  browser = await chromium.launch();
});
after(async () => {
  await browser?.close();
  server.close();
});

// A fresh browser (empty localStorage) that records every console message, page error and failed request.
async function open(query = '', { viewport = PHONE, reducedMotion = 'no-preference' } = {}) {
  const context = await browser.newContext({ viewport, reducedMotion });
  const page = await context.newPage();
  const problems = [];
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') problems.push(`console ${m.type()}: ${m.text()}`); });
  page.on('pageerror', e => problems.push('page error: ' + e.message));
  page.on('requestfailed', r => problems.push(`request failed: ${r.url()} ${r.failure()?.errorText}`));
  page.on('response', r => { if (r.status() >= 400) problems.push(`HTTP ${r.status()}: ${r.url()}`); });
  await page.goto(base + query, { waitUntil: 'networkidle' });
  await page.locator('#hq').waitFor();
  return { page, problems, close: () => context.close() };
}

const overflow = page => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const looping = page => page.evaluate(() =>
  document.getAnimations().filter(a => a.effect.getComputedTiming().iterations === Infinity).length);

for (const [name, query] of [['real log', ''], ['sample', '?sample']]) {
  describe(`${name} at 412 px`, () => {
    test('loads with no console messages, failed requests or horizontal overflow', async () => {
      const { page, problems, close } = await open(query);
      await page.waitForTimeout(1000);
      assert.deepEqual(problems, []);
      assert.equal(await overflow(page), 0, 'page is wider than the screen');
      assert.notEqual(await page.textContent('#active'), '');
      await close();
    });

    test('headings: one h1, first, and no skipped levels', async () => {
      const { page, close } = await open(query);
      const levels = await page.evaluate(() => [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')]
        .filter(h => h.checkVisibility()).map(h => [Number(h.tagName[1]), h.textContent.trim()]));
      assert.equal(levels.filter(([level]) => level === 1).length, 1, JSON.stringify(levels));
      assert.equal(levels[0][0], 1, 'the first heading is not the h1');
      levels.forEach(([level, text], i) => {
        if (i) assert.ok(level <= levels[i - 1][0] + 1, `"${text}" (h${level}) skips a level after h${levels[i - 1][0]}`);
      });
      await close();
    });

    test('axe: no WCAG 2.2 AA or best-practice violations', async () => {
      const { page, close } = await open(query);
      await page.addScriptTag({ content: AXE });
      const { violations } = await page.evaluate(() =>
        axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'] }));
      assert.deepEqual(violations.map(v => `${v.id} (${v.impact}): ${v.nodes.map(n => n.target.join(' ')).join(' ; ')}`), []);
      await close();
    });
  });
}

test('sample at 1280 px: no horizontal overflow', async () => {
  const { page, problems, close } = await open('?sample', { viewport: DESKTOP });
  assert.deepEqual(problems, []);
  assert.equal(await overflow(page), 0);
  await close();
});

describe('motion', () => {
  test('Pause motion stops the looping effects and is remembered', async () => {
    const { page, problems, close } = await open('?sample');
    const toggle = page.locator('#motion-toggle');
    assert.ok(await looping(page) > 0, 'expected looping effects before pausing');
    await toggle.click();
    assert.equal(await toggle.textContent(), 'Play motion');
    assert.equal(await looping(page), 0);
    await page.reload({ waitUntil: 'networkidle' });
    assert.equal(await toggle.textContent(), 'Play motion');
    assert.equal(await looping(page), 0, 'paused choice lost after reload');
    await toggle.click();
    assert.equal(await toggle.textContent(), 'Pause motion');
    assert.ok(await looping(page) > 0);
    assert.deepEqual(problems, []);
    await close();
  });

  test('reduced motion: no looping effects and no motion button', async () => {
    const { page, problems, close } = await open('?sample', { reducedMotion: 'reduce' });
    assert.equal(await looping(page), 0);
    assert.equal(await page.locator('#motion-toggle').evaluate(b => b.offsetWidth), 0, 'button still takes space');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.locator('#motion-toggle').waitFor({ state: 'visible', timeout: 2000 }); // the media query's change event
    assert.deepEqual(problems, []);
    await close();
  });
});

test('install preview plays through, with one named key image during the turn', { timeout: 90_000 }, async () => {
  const id = 'denziman';
  const { page, problems, close } = await open(`?sample&preview=${id}`);
  const short = await page.evaluate(id => fetch('data/sample.json').then(r => r.json())
    .then(d => { const s = d.seasons.find(s => s.id === id); return s.short ?? s.title; }), id);
  await page.locator('#keywell .kt-key').waitFor({ timeout: 20_000 });
  assert.equal(await page.locator('#keywell').ariaSnapshot(), `- img "${short} key"`);
  await page.waitForFunction(() => !document.getElementById('keys').inert, null, { timeout: 75_000, polling: 250 });
  const rack = await page.evaluate(() => {
    const r = document.getElementById('keys'), s = r.querySelector('[aria-pressed="true"]');
    const a = r.getBoundingClientRect(), b = s.getBoundingClientRect();
    return Math.round(b.left + b.width / 2 - (a.left + a.width / 2));
  });
  assert.ok(Math.abs(rack) <= 1, `selected rack slot is ${rack} px off centre after the install`);
  assert.deepEqual(problems, []);
  await close();
});
