// Browser check of the page itself: what the mobile audits checked by hand, run on every pull request.
// Needs Playwright and axe-core (npm install, then npx playwright install chromium). Run: npm run test:page
// Not picked up by a plain `node --test`, so the data tools still need nothing installed.
// npm run test:key is the short check for a change that only touches keys (tools/page-check-scope.mjs decides): the tests
// marked `only`. KEYS=kyoryuger,maskman names the keys whose films play, in either check.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { extname, join, normalize } from 'node:path';
import { after, before, describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { apply, dump } from './log.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const AXE = await readFile(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const PHONE = { width: 412, height: 915 };
const DESKTOP = { width: 1280, height: 900 };
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp' };

// A plain static server for the repo, mounted under the project path like GitHub Pages
// (https://axelono.github.io/sentai-watch-log/), so a root-relative URL such as /data/... 404s here too.
const PREFIX = '/sentai-watch-log/';
// Like GitHub Pages it lets the browser keep every file for ten minutes and answers "not changed" to a known tag.
// served: files a test puts in place of the repo's own, by path.
const served = new Map();
const server = createServer(async (req, res) => {
  const url = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  try {
    if (!url.startsWith(PREFIX)) throw new Error('outside the project path');
    let path = normalize(url.slice(PREFIX.length));
    if (path.startsWith('..')) throw new Error('outside the repo');
    if (path === '.' || path.endsWith('/')) path = join(path, 'index.html');
    const body = served.get(path) ?? await readFile(join(ROOT, path));
    const head = { 'content-type': TYPES[extname(path)] ?? 'application/octet-stream', 'cache-control': 'max-age=600', etag: `"${createHash('sha1').update(body).digest('hex')}"` };
    if (req.headers['if-none-match'] === head.etag) res.writeHead(304, head).end(); else res.writeHead(200, head).end(body);
  } catch {
    res.writeHead(404).end();
  }
});
let base, browser;
before(async () => {
  await new Promise(done => server.listen(0, '127.0.0.1', done));
  base = `http://127.0.0.1:${server.address().port}${PREFIX}`;
  browser = await chromium.launch();
});
after(async () => {
  await browser?.close();
  server.close();
});

// A fresh browser (empty localStorage) that records every console message, page error and failed request.
async function open(query = '', { viewport = PHONE, reducedMotion = 'no-preference' } = {}) {
  const context = await browser.newContext({ viewport, reducedMotion });
  // from January 1 to 6 a first visit plays midnight over the page; only the test about it wants that
  await context.addInitScript(() => { const d = new Date(); localStorage.setItem('sentai-hq:new-year', d.getFullYear() + (d.getMonth() === 11 ? 1 : 0)); });
  const page = await context.newPage();
  const problems = [], logRequests = [];
  page.on('request', r => { const m = new URL(r.url()).pathname.match(/data\/[^/]+\.json$/); if (m && !/^data\/(logbook|roll-call|photos)/.test(m[0])) logRequests.push(m[0]); });
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') problems.push(`console ${m.type()}: ${m.text()}`); });
  page.on('pageerror', e => problems.push('page error: ' + e.message));
  page.on('requestfailed', r => problems.push(`request failed: ${r.url()} ${r.failure()?.errorText}`));
  page.on('response', r => { if (r.status() >= 400) problems.push(`HTTP ${r.status()}: ${r.url()}`); });
  await page.goto(base + query, { waitUntil: 'networkidle' });
  await page.locator('#hq').waitFor();
  return { page, problems, logRequests, close: () => context.close() };
}

// The sample log shows his own pages and minutes too, in place of the sample's for a season he has written about. A test
// that counts pages or waits for a minute leaves his out, so that nothing he adds can break it. Returns what puts them back.
const onlySample = (...files) => { for (const file of files) served.set(file, '{}'); return () => { for (const file of files) served.delete(file); }; };
// What the roll-call screen should show for a log: the season hq.js picks, by the same rule.
async function expectedActive(file) {
  const { seasons } = JSON.parse(await readFile(join(ROOT, file), 'utf8'));
  const active = seasons.find(s => s.status === 'watching') ?? seasons.find(s => s.status === 'next')
    ?? seasons.find(s => s.status !== 'done');
  return active ? active.short ?? active.title : 'Watch-through complete';
}
const LOGS = [['real log', '', 'data/sentai.json'], ['sample', '?sample', 'data/sample.json']];

const overflow = page => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const looping = page => page.evaluate(() =>
  document.getAnimations().filter(a => a.effect.getComputedTiming().iterations === Infinity).length);

async function until(ask, want) { for (let i = 0; i < 60; i++) { if (await ask() === want) return; await new Promise(done => setTimeout(done, 250)); } assert.equal(await ask(), want); }

for (const [name, query, file] of LOGS) {
  describe(`${name} at 412 px`, () => {
    test('loads its own log with no console messages, failed requests or horizontal overflow', { only: true }, async () => {
      const { page, problems, logRequests, close } = await open(query);
      await page.waitForTimeout(1000);
      assert.deepEqual(problems, []);
      assert.equal(await overflow(page), 0, 'page is wider than the screen');
      assert.deepEqual(logRequests, [file], 'the page requested the wrong watch log');
      assert.equal(await page.textContent('#active'), await expectedActive(file));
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

    test('axe: no WCAG 2.2 A/AA or best-practice violations', async () => {
      const { page, close } = await open(query);
      await page.addScriptTag({ content: AXE });
      const { violations } = await page.evaluate(() =>
        axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa', 'best-practice'] }));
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

test('trophy hall: the cabinet opens, slides and closes, and the showcase walks through the ranking', async () => {
  const { page, problems, close } = await open('?sample&ranked=42', { reducedMotion: 'reduce' });
  const where = page.locator('#season-board .cabinet-where'), keys = page.locator('#season-board .cabinet-foot button'), place = page.locator('.showcase-place');
  assert.equal(await where.textContent(), '39 more trophies'); assert.equal(await page.locator('#season-board .cabinet-page').count(), 0, 'the shelves were drawn before anybody asked');
  await page.locator('#season-board .cabinet-doors').click(); assert.equal(await where.textContent(), 'Places 4 to 11'); assert.equal(await overflow(page), 0);
  await keys.last().click(); await until(() => where.textContent(), 'Places 12 to 19');
  await page.locator('#season-board .cabinet-page').nth(1).locator('button').first().click(); assert.equal(await place.textContent(), '#12');
  await page.keyboard.press('ArrowLeft'); assert.equal(await place.textContent(), '#11'); await page.keyboard.press('Escape');
  await page.locator('#season-board .trophy').first().click(); assert.equal(await place.textContent(), '#1'); await page.keyboard.press('Escape');
  await keys.nth(1).click(); assert.equal(await where.textContent(), '39 more trophies');
  assert.deepEqual(problems, []);
  await close();
});

test('trophy hall: a moving trophy takes the still one\'s place, on the podium and in the showcase', async () => {
  const { page, close } = await open('?sample&ranked=42');
  const shown = where => page.locator(where).locator('.as-trophy').evaluateAll(all => all.filter(img => getComputedStyle(img).visibility !== 'hidden').map(img => img.classList.contains('film') ? 'film' : 'still').join());
  await page.locator('#season-board .trophy').first().scrollIntoViewIfNeeded(); await until(() => shown('#season-board .trophy >> nth=0'), 'film');
  await page.locator('#season-board .trophy').first().evaluate(b => b.click()); await until(() => shown('.showcase-light'), 'film');
  await close();
});

// The book, the clock and the photos are in the crew room, behind the door of the hut under the workbench.
const enter = async page => { await page.locator('.crew-hut').evaluate(b => b.click()); await until(() => page.evaluate(() => document.querySelector('.crew-room').open && !document.querySelector('.cr-view').getAnimations().length && document.activeElement.className), 'console-btn cr-out'); };
const clean = async (page, ...inside) => { await page.addScriptTag({ content: AXE }); for (const root of inside) { const { violations } = await page.evaluate(root => axe.run(root, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa'] }), root); assert.deepEqual(violations.map(v => `${v.id}: ${v.nodes.map(n => n.target.join(' ')).join(' ; ')}`), [], root); } };

test('medals: the newest is locked in once its board is in view, and each one opens up close', async () => {
  const { page, problems, close } = await open('?sample&book=changeman&date=2026-12-20T15:00'); await enter(page); const medals = page.locator('.cr-medal:visible'); assert.equal(await medals.count(), 4);
  await page.locator('.cr-medals').evaluate(b => { const s = document.querySelector('.cr-scroll'); s.scrollLeft = b.offsetLeft - (innerWidth - b.offsetWidth) / 2; }); await until(() => medals.count(), 5); await until(() => page.locator('.cr-climber').count(), 0);
  const name = page.locator('#md-name'), desk = page.locator('.medal-desk'), idle = () => page.evaluate(() => !document.querySelector('.md-view').getAnimations({ subtree: true }).length); await medals.nth(3).click(); await until(() => name.textContent(), 'Dynaman'); assert.equal(await overflow(page), 0); await clean(page, '.medal-desk'); await until(idle, true);
  await page.keyboard.press('ArrowRight'); await until(() => name.textContent(), 'Bioman'); await until(idle, true); await page.keyboard.press('Escape'); await until(() => desk.evaluate(d => d.open), false); assert.match(await page.evaluate(() => document.activeElement.getAttribute('aria-label')), /^Medal: Bioman/); assert.equal(await page.locator('.crew-room').evaluate(d => d.open), true); assert.deepEqual(problems, []); await close();
});

test('crew room: the door is clear of everything else, and a photo comes down, turns over and goes back', async t => {
  t.after(onlySample('data/roll-call.json')); // the minute on the back of the photo
  const { page, problems, close } = await open('?sample&book=bioman&date=2026-12-20T15:00'), hut = page.locator('.crew-hut'), box = await hut.boundingBox(); assert.ok(box.width >= 44 && box.height >= 44); assert.equal(await overflow(page), 0);
  assert.deepEqual(await page.evaluate(() => { const a = document.querySelector('.crew-hut').getBoundingClientRect(); return [...document.querySelectorAll('.bench, #robot > svg, .tap')].filter(b => { const r = b.getBoundingClientRect(); return r.width && r.left < a.right && r.right > a.left && r.top < a.bottom && r.bottom > a.top; }).map(b => b.className.baseVal ?? b.className); }), []);
  await enter(page); assert.equal(await page.locator('.cr-photo').count(), 5); await until(() => page.locator('.cr-photo.taken').count(), 5);
  // the newest photo lies on top of the others on the cork, and the medal board beside it has all its slots
  assert.equal(await page.evaluate(() => { const p = document.querySelector('.cr-photo'), r = p.getBoundingClientRect(); return p.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)); }), true); assert.match(await page.locator('.cr-medals').getAttribute('aria-label'), /42 seasons, 4 with a medal/);
  const said = page.locator('.photo-desk > .lb-say').last(); await page.locator('.cr-photo').first().click(); await until(() => said.textContent(), 'The day Dynaman was finished, the front'); assert.equal(await overflow(page), 0);
  await page.waitForTimeout(900); await page.locator('.pd-flip').click(); await until(() => said.textContent(), 'The day Dynaman was finished, the back'); assert.match(await page.locator('.pd-back').textContent(), /39 days for \d+ episodes.*at 14:10/); await page.waitForTimeout(900);
  await page.keyboard.press('ArrowRight'); await until(() => said.textContent(), 'The day Goggle-V was finished, the front'); await page.waitForTimeout(900);
  // one step back at a time: the photo, then the room
  await page.keyboard.press('Escape'); await until(() => page.locator('.photo-desk').evaluate(d => d.open), false); assert.equal(await page.evaluate(() => document.querySelector('.crew-room').open && document.activeElement.textContent), 'Goggle-V');
  await page.keyboard.press('Escape'); await until(() => page.locator('.crew-room').evaluate(d => d.open), false); assert.equal(await page.evaluate(() => document.activeElement.className.split(' ')[0]), 'crew-hut'); assert.deepEqual(problems, []); await close();
});

test('crew room: held still when asked to, and passes axe with a photo in hand', async () => {
  const { page, problems, close } = await open('?sample&book=bioman', { reducedMotion: 'reduce' }); await enter(page); await until(() => page.locator('.cr-photo.taken').count(), 5); assert.equal(await looping(page), 0); await clean(page, '.crew-room');
  await page.locator('.cr-photo').first().click(); await page.locator('.pd-flip').click(); await until(() => page.locator('.pd-flip').textContent(), 'Turn it back'); await clean(page, '.photo-desk'); assert.deepEqual(problems, []); await close();
});

test('crew room: only installed seasons supply cartridges, with Denziman first', async () => {
  const file = 'data/sample.json';
  const sample = JSON.parse(await readFile(join(ROOT, file), 'utf8'));
  try {
    for (const n of [0, 1, 9]) {
      sample.seasons.forEach((season, i) => {
        season.status = i < n ? 'done' : i === n ? 'watching' : 'planned';
        season.watched = i < n ? season.episodes : 0;
      });
      sample.current.id = sample.seasons[n].id;
      served.set(file, Buffer.from(JSON.stringify(sample)));
      const { page, problems, close } = await open('?sample', { reducedMotion: 'reduce' });
      await enter(page);
      assert.equal(await page.locator('.cr-arcade').count(), Number(n>0));
      assert.equal(await page.locator('.cr-sign').count(), Number(n>0));
      if (n) {
        await page.locator('.cr-arcade').click();
        if (n===9) {
          assert.equal(await page.locator('.cr-game-card').count(), 2);
          assert.equal(await page.locator('[data-game="notebook-rally"]').count(), 0);
          await page.locator('[data-game="short-circuit"]').click();
        }
        await page.frameLocator('.cr-game').locator('#grid').waitFor();
        assert.equal(await page.locator('.cr-game-card').count(), 0);
        assert.match(await page.locator('.cr-game').getAttribute('src'), /short-circuit/);
      }
      assert.deepEqual(problems, []);
      await close();
    }
  } finally { served.delete(file); }
});

test('crew room: Bioman loads on selection and a paused tower stays quiet', async () => {
  const { page, problems, close } = await open('?sample', { reducedMotion: 'reduce' });
  await enter(page);
  await page.locator('.cr-arcade').click();
  assert.equal(await page.locator('.cr-game-card').count(), 3);
  assert.equal(await page.locator('[data-game="fatal-error"]').count(), 0);
  await clean(page, '.cr-deck');
  await page.locator('[data-game="one-cell"]').click();
  const game = page.frameLocator('.cr-game');
  await game.locator('#map button').first().waitFor();
  const frame = page.frames().find(f => f.url().includes('/arcade/one-cell/'));
  await clean(frame, 'main');
  await game.locator('#plan').click();
  const beats = game.locator('#beats button');
  assert.equal(await beats.count(), 4);
  await beats.first().click();
  const first = await game.locator('#board').evaluate(c => c.toDataURL());
  await beats.last().press('4');
  assert.equal(await beats.last().getAttribute('aria-pressed'), 'true');
  assert.ok(await game.locator('#board').evaluate((c, png) => c.toDataURL() !== png, first));
  await clean(frame, 'main');
  await game.locator('#accept').click();
  await game.locator('#walk').waitFor();
  await game.locator('#pause').click();
  await game.locator('#modal').waitFor();
  const board = game.locator('#board');
  const paused = await board.evaluate(c => c.toDataURL());
  await page.waitForTimeout(240);
  assert.ok(await board.evaluate(c => c.toDataURL()) === paused);
  await page.locator('.cr-eject').click();
  await page.locator('.cr-deck').waitFor({ state: 'detached' });
  assert.deepEqual(problems, []);
  await close();
});

test('crew room: Fatal Error only boots after Megaranger and the game pauses and ejects', async () => {
  const {page, problems, logRequests, close} = await open('?sample&book=gingaman', {reducedMotion:'reduce'});
  try {
    assert.deepEqual(logRequests, ['data/sample.json']);
    assert.equal(await page.locator('#active').innerText(), 'Gingaman');
    assert.equal(await page.locator('#log-next').getAttribute('aria-disabled'), 'true');
    await enter(page);
    await page.locator('.cr-arcade').click();
    assert.equal(await page.locator('.cr-game-card').count(), 4);
    await clean(page, '.cr-deck');
    assert.equal(await page.locator('[data-game="dispatch-55"]').count(), 0);
    await page.locator('[data-game="fatal-error"]').click();
    const game = page.frameLocator('.cr-game');
    await game.locator('#run').waitFor();
    const frame = page.frames().find(f => f.url().includes('/arcade/fatal-error/'));
    assert.equal(await overflow(frame), 0);
    await clean(frame, 'main');
    await game.locator('#run').click();
    await game.locator('#tools button').nth(2).click();
    await game.locator('#desk').press('p');
    await game.locator('#modal').waitFor();
    const time = await game.locator('#time').innerText();
    await clean(frame, '#modal');
    await page.waitForTimeout(240);
    assert.equal(await game.locator('#time').innerText(), time);
    await game.locator('#resume').click();
    await game.locator('#modal').waitFor({state:'hidden'});
    await page.locator('.cr-eject').click();
    await page.locator('.cr-deck').waitFor({state:'detached'});
    assert.deepEqual(problems, []);
  } finally { await close(); }
});

test('crew room: Dispatch 55 unlocks after GoGoFive, takes orders and pauses', async () => {
  const {page, problems, logRequests, close} = await open('?sample=advanced', {reducedMotion:'reduce'});
  try {
    assert.deepEqual(logRequests, ['data/sample.json']);
    assert.equal(await page.locator('#active').innerText(), 'Timeranger');
    assert.equal(await page.locator('#log-next').getAttribute('aria-disabled'), 'true');
    await enter(page);
    await page.locator('.cr-arcade').click();
    assert.equal(await page.locator('.cr-game-card').count(), 5);
    await clean(page, '.cr-deck');
    await page.locator('[data-game="dispatch-55"]').click();
    const game = page.frameLocator('.cr-game');
    await game.locator('#start').waitFor();
    const frame = page.frames().find(f => f.url().includes('/arcade/dispatch-55/'));
    assert.equal(await overflow(frame), 0);
    await clean(frame, 'main');
    await game.locator('#start').click();
    await game.locator('.unit').first().click();
    await game.locator('.unit').last().click();
    assert.match(await game.locator('.unit').last().innerText(), / A$/i);
    await clean(frame, 'main');
    await game.locator('#pause').click();
    await game.locator('#manual').waitFor();
    const time = await game.locator('#time').innerText();
    await clean(frame, '#manual');
    await page.waitForTimeout(240);
    assert.equal(await game.locator('#time').innerText(), time);
    await game.locator('#back').click();
    await game.locator('#manual').waitFor({state:'hidden'});
    await page.locator('.cr-eject').click();
    await page.locator('.cr-deck').waitFor({state:'detached'});
    assert.deepEqual(problems, []);
  } finally { await close(); }
});

test('crew room: Notebook Rally loads on demand, starts, pauses and ejects', async () => {
  const { page, problems, close } = await open('?sample', { reducedMotion: 'reduce' });
  await enter(page);
  await page.locator('.cr-arcade').click();
  assert.equal(await page.locator('.cr-game').count(), 0);
  await page.locator('[data-game="notebook-rally"]').click();
  const game = page.frameLocator('.cr-game');
  await game.locator('#next').click();
  assert.equal(await game.locator('#name').innerText(), 'Dog Ear');
  const frame = page.frames().find(f => f.url().includes('/arcade/notebook-rally/'));
  await clean(frame, 'main');
  assert.equal(await overflow(frame), 0);
  await game.locator('#study').click();
  await game.locator('#sectors button').nth(3).click();
  assert.equal(await game.locator('#delta').textContent(), 'Turn 4 / 5');
  await clean(frame, 'main');
  await game.locator('#go').click();
  await game.locator('#go').press('p');
  await game.locator('[data-act="notes"]').click();
  await game.locator('#study').click();
  assert.equal(await game.locator('#best').textContent(), '--:--.--');
  await game.locator('#go').click();
  await game.locator('#go').press('p');
  await game.locator('#modal').waitFor();
  assert.equal(await game.locator('#title').textContent(), 'Paused');
  await clean(frame, '#modal');
  await page.locator('.cr-eject').click();
  await page.locator('.cr-deck').waitFor({ state: 'detached' });
  assert.deepEqual(problems, []);
  await close();
});

test('crew room: a hand puts the cartridge in, the game comes up on the television, and Eject throws it back in the box', async () => {
  const { page, problems, close } = await open('?sample');
  const deck = page.locator('.cr-deck'), view = () => page.evaluate(() => { const { transform, visibility, willChange } = document.querySelector('.cr-view').style; return [transform, visibility, willChange].join(''); });
  await enter(page);
  await page.locator('.cr-arcade').click();
  await page.locator('.cr-back').waitFor();
  await page.keyboard.press('Escape'); // put the box down again
  await deck.waitFor({ state: 'detached' });
  assert.equal(await view(), '');
  await page.locator('.cr-arcade').click();
  await page.locator('[data-game="short-circuit"]').click();
  await page.locator('.cr-deck.playing').waitFor();
  await page.frameLocator('.cr-game').locator('#grid').waitFor();
  assert.equal(await page.evaluate(() => document.activeElement.className), 'cr-eject');
  await page.locator('.cr-eject').click();
  await deck.waitFor({ state: 'detached' });
  assert.equal(await view(), '');
  assert.equal(await page.evaluate(() => document.activeElement.className), 'cr-arcade');
  // pressing anywhere goes straight to the game
  await page.locator('.cr-arcade').click();
  await page.locator('[data-game="one-cell"]').click();
  await page.locator('.cr-skip').click();
  assert.equal(await page.locator('.cr-deck.playing').count(), 1);
  assert.deepEqual(problems.filter(p => !p.includes('preloaded using link preload')), []); // it stays long enough for the browser to grumble about a key's preload
  await close();
});

test('crew room: Short Circuit, loaded on demand, a playable board, and Eject back to the sofa', async () => {
  const { page, problems, close } = await open('?sample', { reducedMotion: 'reduce' });
  const cabinet = page.locator('.cr-arcade'), deck = page.locator('.cr-deck');
  await enter(page);
  assert.equal(await cabinet.count(), 1);
  assert.equal(await page.locator('.cr-game').count(), 0);
  await page.locator('.cr-sign').click();
  assert.ok(await cabinet.evaluate(b => b.getBoundingClientRect().right <= innerWidth));
  await cabinet.click();
  assert.equal(await page.locator('.cr-game').count(), 0);
  await deck.locator('[data-game="short-circuit"]').click();
  const game = page.frameLocator('.cr-game'), tile = game.locator('[data-cell="6"]');
  await tile.waitFor();
  const before = await tile.getAttribute('aria-label');
  await tile.press('Enter');
  assert.notEqual(await tile.getAttribute('aria-label'), before);
  await tile.press('p');
  assert.equal(await game.locator('#title').textContent(), 'Paused');
  await page.keyboard.press('Escape');
  await game.locator('#panel').waitFor({ state: 'hidden' });
  await clean(page.frames().find(f => f.url().includes('/arcade/short-circuit/')), '#cabinet');
  await deck.locator('.cr-eject').click();
  await deck.waitFor({ state: 'detached' });
  assert.equal(await page.evaluate(() => document.activeElement.className), 'cr-arcade');
  assert.equal(await page.locator('.crew-room[open]').count(), 1);
  assert.deepEqual(problems, []);
  await close();
});

test('crew logbook: the book on the table opens, its pages turn, and it remembers the first one not read', async t => {
  t.after(onlySample('data/logbook.json')); // three thoughts on two pages
  const { page, problems, close } = await open('?sample&book=sunvulcan'), book = page.locator('.set-book.fresh'), says = page.locator('.logbook > .lb-say').last(), keys = page.locator('.logbook .lb-keys button'); await enter(page);
  const box = await book.boundingBox(); assert.ok(box.width >= 44 && box.height >= 44);
  await book.evaluate(b => b.click()); await page.locator('.lb-book.spread').waitFor(); await until(() => says.textContent(), 'The first page'); assert.equal(await overflow(page), 0);
  await page.keyboard.press('ArrowRight'); await until(() => says.textContent(), 'Page 1 of 2'); await keys.nth(1).click(); await until(() => page.locator('.logbook').evaluate(d => d.open), false);
  assert.equal(await page.evaluate(() => document.activeElement.className), 'set-book fresh', 'one page is still unread');
  await page.keyboard.press('Enter'); await page.locator('.lb-book.spread').waitFor(); await until(() => says.textContent(), 'Page 2 of 2'); await keys.last().click(); await until(() => says.textContent(), 'The last page');
  await page.keyboard.press('Escape'); await until(() => page.locator('.set-book').getAttribute('class'), 'set-book');
  assert.deepEqual(problems, []); await close();
});

test('crew logbook: a finished book opens from its season in the vault, passes axe, and holds still when asked to', async () => {
  const { page, problems, close } = await open('?sample&book=sunvulcan', { reducedMotion: 'reduce' });
  assert.equal(await page.locator('.set-book').count(), 1); await page.locator('#keys button').first().evaluate(b => b.click()); await page.locator('.vault-book').click(); await page.locator('.lb-book.spread').waitFor();
  assert.equal(await page.locator('.lb-stamp').textContent(), 'Watched'); await page.keyboard.press('ArrowRight'); assert.equal(await page.locator('.lb-leaf').count(), 0);
  await page.addScriptTag({ content: AXE }); const { violations } = await page.evaluate(() => axe.run('.logbook', { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa'] }));
  assert.deepEqual(violations.map(v => `${v.id}: ${v.nodes.map(n => n.target.join(' ')).join(' ; ')}`), []);
  await page.keyboard.press('Escape'); await until(() => page.evaluate(() => document.activeElement.className), 'vault-book');
  assert.deepEqual(problems, []); await close();
});

test('roll call clock: it hangs clear of every other button, comes down, does its roll call and goes back', async () => {
  // what it should show is read from the data, so his next episodes only have to be added there
  const [sample, real] = await Promise.all(['data/roll-call-sample.json', 'data/roll-call.json'].map(async file => JSON.parse(await readFile(join(ROOT, file), 'utf8')))), { crew, times } = { ...sample, ...real }.sunvulcan, kept = real.denziman.times.filter(t => !t.broke && !t.about).map(t => t.at); // rough minutes don't count for it
  const { page, problems, close } = await open('?sample&book=sunvulcan'), clock = page.locator('.wall-clock'); await enter(page); await clock.waitFor(); assert.equal(await overflow(page), 0);
  assert.deepEqual(await page.evaluate(() => { const a = document.querySelector('.wall-clock').getBoundingClientRect(); return [...document.querySelectorAll('.set-book, .cr-photo, .cr-out, .cr-sofa')].filter(b => { const r = b.getBoundingClientRect(); return r.width && r.left < a.right && r.right > a.left && r.top < a.bottom && r.bottom > a.top; }).map(b => b.className); }), []);
  const box = await clock.boundingBox(); assert.ok(box.width >= 44 && box.height >= 44);
  await clock.evaluate(b => b.click()); await until(() => page.locator('.clock-desk > .lb-say').textContent(), `${crew ?? ''} Wrench!`.trim()); assert.equal(await overflow(page), 0);
  assert.equal(await page.locator('.rc-tag').count(), times.length); assert.equal(await page.locator('.rc-tag.broke q').count(), times.filter(t => t.broke).length);
  // the first season beside it is his own, at the minute its row gives
  const row = page.locator('.rc-row').first(), at = await row.locator('strong').textContent(); assert.ok(kept.includes(at), `${at} is not one of ${kept}`); await row.evaluate(b => b.click()); await until(() => page.locator('.rc-about strong').textContent(), at);
  await page.keyboard.press('Escape'); await until(() => page.locator('.clock-desk').evaluate(d => d.open), false); assert.equal(await page.evaluate(() => document.activeElement.className), 'wall-clock');
  assert.deepEqual(problems, []); await close();
});

test('roll call clock: held still when asked to, and passes axe', async () => {
  const { page, problems, close } = await open('?sample&book=sunvulcan&date=2026-11-20T16:40', { reducedMotion: 'reduce' }); await enter(page); await page.locator('.wall-clock').evaluate(b => b.click()); await page.locator('.rc-go').click();
  await until(async () => (await page.locator('.clock-desk > .lb-say').textContent()).startsWith('All five'), true); assert.equal(await page.locator('.wc-show').count(), 0);
  // it still fades in, and axe would measure the words halfway through that
  await page.evaluate(() => Promise.all(document.querySelector('.clock-desk').getAnimations({ subtree: true }).filter(a => a.effect.getComputedTiming().endTime < Infinity).map(a => a.finished)));
  await page.addScriptTag({ content: AXE }); const { violations } = await page.evaluate(() => axe.run('.clock-desk', { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa'] }));
  assert.deepEqual(violations.map(v => `${v.id}: ${v.nodes.map(n => n.target.join(' ')).join(' ; ')}`), []); assert.deepEqual(problems, []); await close();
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

test('each gallery scene keeps its own nonblank reduced-motion canvas', async () => {
  const context = await browser.newContext({ viewport: PHONE, reducedMotion: 'reduce' });
  try {
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(base + 'assets/references/scenes.html', { waitUntil: 'networkidle' });
    const cards = page.locator('.art');
    const expected = await page.evaluate(async () => (await import('../../js/scenes.js')).SCENES.size);
    await page.waitForFunction(n => document.querySelectorAll('.art canvas').length === n, expected);
    const samples = await cards.evaluateAll(boxes => boxes.map(box => {
      const canvas = box.querySelector('canvas');
      const pixels = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
      return { resting: box.hasAttribute('data-fx-resting'), painted: pixels.some((v, i) => i % 4 === 3 && v > 0) };
    }));
    assert.ok(samples.every(s => s.resting && s.painted), JSON.stringify(samples));
    assert.deepEqual(errors, []);
  } finally {
    await context.close();
  }
});

test('install preview plays through, with one named key image during the turn', { timeout: 90_000 }, async () => {
  const id = 'denziman';
  const { page, problems, close } = await open(`?sample&preview=${id}`);
  const season = JSON.parse(await readFile(join(ROOT, 'data/sample.json'), 'utf8')).seasons.find(s => s.id === id);
  const short = season.short ?? season.title;
  await page.locator('#keywell .kt-key').waitFor({ timeout: 20_000 });
  assert.equal(await page.locator('#keywell').ariaSnapshot(), `- img "${short} key"`);
  // Denziman runs for 140 seconds. Accelerate this tab's animation timeline
  // after inspecting the key, so all three acts still run within the timeout.
  const session = await page.context().newCDPSession(page);
  await session.send('Animation.setPlaybackRate', { playbackRate: 5 });
  await page.waitForFunction(() => !document.getElementById('keys').inert, null, { timeout: 75_000, polling: 250 });
  // Centred on the selected slot, or as close as the rack's scroll range allows (first and last slots).
  const { actual, wanted } = await page.evaluate(() => {
    const r = document.getElementById('keys'), s = r.querySelector('[aria-pressed="true"]');
    const centred = s.offsetLeft - (r.clientWidth - s.offsetWidth) / 2;
    return { actual: r.scrollLeft, wanted: Math.min(Math.max(centred, 0), r.scrollWidth - r.clientWidth) };
  });
  assert.ok(Math.abs(actual - wanted) <= 1, `rack scrolled to ${actual} px, expected ${wanted} px after the install`);
  assert.deepEqual(problems, []);
  await close();
});

// A changed key's own film, from the turn to the page being back. It is taken through in steps instead of waited for: every
// act is stopped, painted each half second of it, and let run over its last half second, so each act hands over to the next
// by itself and the last one ends as it does for him. A frame that throws is skipped by the key with a warning, which fails.
for (const id of (process.env.KEYS ?? '').split(',').filter(Boolean)) test(`key film: ${id} plays all three acts and ends on the page`, { only: true, timeout: 240_000 }, async () => {
  const { page, problems, close } = await open(`?sample&preview=${id}`);
  const acts = await page.evaluate(async () => {
    const keys = document.getElementById('keys'), frame = () => new Promise(requestAnimationFrame), long = a => a.effect.getTiming().duration;
    const alive = a => a.playState === 'running' || a.playState === 'paused', acts = [], seen = new Set();
    for (const late = performance.now() + 200_000; performance.now() < late; await frame()) {
      if (seen.size && !keys.inert) break;
      const clock = document.getAnimations().find(a => alive(a) && !seen.has(a) && a.effect?.target?.localName === 'foreignObject' && long(a) > 5000);
      if (!clock) continue;
      seen.add(clock);
      const all = document.getAnimations().filter(a => alive(a) && long(a) === long(clock)), end = long(clock) - 500; // the part's flight runs beside the second act
      for (const a of all) a.pause();
      for (let t = clock.currentTime; ; t = Math.min(t + 500, end)) {
        for (const a of all) a.currentTime = t;
        await frame(); await frame();
        if (t >= end) break;
      }
      for (const a of all) a.play();
      acts.push(Math.round(long(clock) / 1000));
    }
    return { acts, home: !keys.inert };
  });
  assert.deepEqual(problems, []);
  assert.equal(acts.acts.length, 3, 'acts played, in seconds: ' + acts.acts);
  assert.ok(acts.home, 'the film never gave the page back');
  await page.waitForTimeout(500);
  assert.equal(await page.locator('foreignObject canvas').count(), 0, 'left behind');
  assert.equal(await page.evaluate(() => document.documentElement.classList.contains('key-covers')), false);
  assert.deepEqual(problems, []);
  await close();
});

// The timeline of the key previews (js/timeline.js): dragged with a thumb inside an act, on to the last act, back to the
// first, and let go near the end, with nothing of the skipped acts left on the page.
for (const id of ['dynaman']) test(`timeline: ${id} jumps on and back, and still ends on the page`, { timeout: 120_000 }, async () => {
  const { page, problems, close } = await open(`?sample&preview=${id}&fps&t=0:20`);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: true });
  const now = () => page.evaluate(() => { const [m, s] = document.querySelector('#timeline output').textContent.split(':'); return m * 60 + parseInt(s, 10); });
  const near = async (t, why) => { for (let i = 0; i < 120; i++) { if (!await page.locator('.skip-curtain').count() && Math.abs(await now() - t) < 6) return; await page.waitForTimeout(250); } assert.fail(`${why}: at ${await now()} s, wanted ${t} s`); };
  const wake = async () => { if (await page.locator('#timeline.idle').count()) await page.touchscreen.tap(200, 400).catch(() => page.locator('#timeline-tap').click({ position: { x: 200, y: 400 } })); };
  const slide = page.locator('#timeline input'), touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const total = () => slide.evaluate(s => +s.max);
  async function drag(t) {
    await wake();
    const box = await slide.boundingBox(), all = await total(), at = v => box.x + 8 + (box.width - 16) * v / all, y = box.y + box.height / 2, from = at(await now());
    await touch('touchStart', from, y);
    for (let i = 1; i <= 8; i++) await touch('touchMove', from + (at(t) - from) * i / 8, y);
    await touch('touchEnd');
  }
  await page.waitForFunction(() => document.querySelector('#timeline:not([hidden])'), null, { timeout: 30_000 });
  await near(20, '&t=');
  const all = await total();
  await drag(35); await near(35, 'inside the act');
  await wake(); await page.getByRole('button', { name: 'Pause', exact: true }).click();
  const held = await now(); await page.waitForTimeout(1500); assert.equal(await now(), held, 'paused');
  await page.getByRole('button', { name: 'Forward 10 seconds' }).click(); await near(held + 10, 'forward 10 s');
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  await drag(all - 25); await near(all - 25, 'on to the last act');
  assert.equal(await total(), all, 'the length was known from the start');
  await drag(12); await near(12, 'back to the first act');
  await drag(all - 1);
  await page.waitForFunction(() => !document.getElementById('keys').inert, null, { timeout: 60_000 });
  await page.waitForTimeout(500);
  assert.equal(await page.locator('foreignObject canvas, .skip-curtain').count(), 0, 'left behind');
  assert.equal(await page.evaluate(() => document.documentElement.classList.contains('key-covers')), false);
  assert.match(await page.locator('body > output').textContent(), /average/);
  assert.deepEqual(problems, []);
  await close();
});

test('a key whose file is slow and fails once says it is loading, then plays its own animation; Skip ends the wait', { timeout: 90_000 }, async () => {
  const start = async answer => {
    const page = await (await browser.newContext({ viewport: PHONE })).newPage(); let asked = 0;
    await page.route('**/keys/seasons/bioman.js*', route => answer(route, ++asked));
    await page.goto(base + '?sample&preview=bioman', { waitUntil: 'commit' }); return page;
  };
  const page = await start(async (route, n) => { if (n === 1) return route.fulfill({ status: 503, body: '' }); await new Promise(done => setTimeout(done, 3000)); await route.continue(); });
  await until(() => page.locator('#part').textContent(), 'Loading the Bioman key…');
  await page.locator('#keywell .kt-key').waitFor({ timeout: 30_000 });
  assert.ok(await page.evaluate(() => !!SentaiKeyTurn.themes.bioman), 'the default animation played');
  await page.context().close();
  const stuck = await start(route => route.fulfill({ status: 503, body: '' }));
  await until(() => stuck.locator('#part').textContent(), 'Loading the Bioman key…');
  await stuck.locator('#skip').click();
  await stuck.waitForFunction(() => !document.getElementById('keys').inert, null, { timeout: 40_000 });
  await stuck.context().close();
});

describe('base', () => {
  test('base: a room opens behind every floor, and a wing opening ends with the wing on the page', { timeout: 90_000 }, async () => {
    const { page, problems, close } = await open('?sample&remodel=20');
    await page.waitForFunction(() => document.documentElement.dataset.base === 'open', null, { timeout: 30_000 });
    assert.equal(await page.locator('.floor > canvas.room').count(), await page.locator('.floor').count());
    await page.locator('canvas.remodel').waitFor({ state: 'attached', timeout: 20_000 });
    const session = await page.context().newCDPSession(page);
    await session.send('Animation.setPlaybackRate', { playbackRate: 6 });
    await page.locator('canvas.remodel').waitFor({ state: 'detached', timeout: 60_000 });
    assert.equal(await page.evaluate(() => scrollY), 0);
    assert.deepEqual(problems, []);
    await close();
  });

  test('base: the hangar is rebuilt at its milestones, and the page keeps the stage it had until the doors shut', { timeout: 90_000 }, async () => {
    const stage = page => page.evaluate(() => document.documentElement.dataset.stage);
    for (const [seasons, wanted] of [[0, '0'], [7, '1'], [17, '2'], [27, '3'], [37, '4']]) {
      const { page, problems, close } = await open('?sample&hangar=' + seasons);
      await page.waitForFunction(() => document.documentElement.dataset.base === 'open', null, { timeout: 30_000 });
      assert.equal(await stage(page), wanted, seasons + ' seasons');
      assert.deepEqual(problems, []);
      await close();
    }
    const { page, problems, close } = await open('?sample&remodel=25');
    await page.locator('canvas.remodel').waitFor({ state: 'attached', timeout: 30_000 });
    assert.equal(await stage(page), '2');
    const session = await page.context().newCDPSession(page);
    await session.send('Animation.setPlaybackRate', { playbackRate: 6 });
    await page.locator('canvas.remodel').waitFor({ state: 'detached', timeout: 60_000 });
    assert.equal(await stage(page), '3');
    assert.deepEqual(problems, []);
    await close();
  });

  // Opening ?book= used to make the next sample link play every finished sample season before the key it named.
  test('base: a preview link plays only the key it names, and leaves the next real visit alone', { timeout: 90_000 }, async () => {
    const { page, problems, close } = await open('?sample&book=denziman');
    const first = async query => {
      await page.goto(base + query, { waitUntil: 'commit' });
      await page.waitForFunction(() => document.getElementById('keys')?.inert, null, { timeout: 30_000 });
      return page.evaluate(() => [...document.getElementById('keys').children].flatMap((slot, n) => /Installing/.test(slot.textContent) ? [n + 1] : []));
    };
    assert.deepEqual(await first('?sample&preview=bioman'), [5]); // the fifth season
    const seen = '["none"]'; // a real visit with everything still to play
    await page.evaluate(value => localStorage.setItem('sentai-hq:installed:data/sentai.json', value), seen);
    assert.deepEqual(await first('?preview=bioman'), [5]);
    assert.equal(await page.evaluate(() => localStorage.getItem('sentai-hq:installed:data/sentai.json')), seen);
    assert.deepEqual(problems, []);
    await close();
  });

  test('base: Skip ends the scene that is playing, one press each, and the season still installs', { timeout: 90_000 }, async () => {
    const { page, problems, close } = await open('?sample&preview=kakuranger');
    for (const label of ['Skip key scene', 'Skip ride']) {
      const button = page.locator('#skip', { hasText: label });
      await button.waitFor({ state: 'visible', timeout: 30_000 });
      await button.evaluate(b => b.click());
      await page.waitForFunction(l => { const b = document.getElementById('skip'); return b.hidden || b.textContent !== l; }, label, { timeout: 20_000 });
    }
    await page.waitForFunction(() => document.getElementById('skip').hidden && !document.querySelector('.skip-curtain'), null, { timeout: 20_000 });
    assert.deepEqual(problems, []);
    await close();
  });

  test('base: every stage has its own main screen, a smack clears the cave\'s picture, and the part is at the step the log says', { timeout: 90_000 }, async () => {
    for (const [seasons, set, ep, job] of [[0, '0', 6, '1/5 Chalk sketch'], [6, '1', 16, '2/5 Raw metal'], [17, '2', 26, '3/5 Cutting it out'], [28, '3', 36, '4/5 Welding'], [38, '4', 47, '5/5 Painting']]) {
      const { page, problems, close } = await open('?sample&hangar=' + seasons + '&ep=' + ep);
      await page.waitForFunction(() => document.documentElement.dataset.base === 'open', null, { timeout: 30_000 });
      assert.equal(await page.evaluate(() => document.querySelector('.console').dataset.set), set);
      assert.equal(await page.locator('#job').textContent(), job);
      await page.waitForFunction(() => { const c = document.querySelector('#tray canvas'); return c.getContext('2d').getImageData(0, 0, c.width, c.height).data.some(v => v); }, null, { timeout: 15_000 });
      assert.equal(await page.locator('.screen-smack').isVisible(), set === '0');
      if (set === '0') {
        await page.locator('.screen-smack').evaluate(b => b.click());
        await page.waitForFunction(() => document.querySelector('.console').dataset.picture === 'clear', null, { timeout: 25_000 });
        // an episode logged from here moves the part on without a reload
        const before = await page.locator('#assembly').textContent();
        await page.evaluate(() => dispatchEvent(new Event('sentai:sample-log')));
        assert.notEqual(await page.locator('#assembly').textContent(), before);
      }
      assert.deepEqual(problems, []);
      await close();
    }
  });

  for (const [seasons, name] of [[0, 'basket'], [6, 'mine cart'], [17, 'conveyor'], [38, 'rings']]) test('base: the key rides down by ' + name + ', and Skip ride ends it', { timeout: 60_000 }, async () => {
    const { page, problems, close } = await open('?sample&preview=kakuranger&hangar=' + seasons);
    const skip = async label => { const b = page.locator('#skip', { hasText: label }); await b.waitFor({ state: 'visible', timeout: 30_000 }); return b; };
    await (await skip('Skip key scene')).evaluate(b => b.click());
    const ride = await skip('Skip ride'); await page.waitForTimeout(1500); await ride.evaluate(b => b.click());
    await page.waitForFunction(() => document.getElementById('skip').hidden && !document.querySelector('.skip-curtain'), null, { timeout: 20_000 });
    assert.deepEqual(problems, []);
    await close();
  });

  test('base: the vault door opens when pressed and stays open until Close door', { timeout: 90_000 }, async () => {
    const { page, problems, close } = await open('?sample');
    await page.waitForFunction(() => document.documentElement.dataset.base === 'open', null, { timeout: 30_000 });
    const door = page.getByRole('button', { name: 'Open the vault' }), shut = page.getByRole('button', { name: 'Close door' });
    const inert = () => page.evaluate(() => document.querySelector('.rack-rail').inert);
    await door.evaluate(b => b.scrollIntoView({ block: 'center' }));
    await page.waitForTimeout(1000);
    assert.equal(await door.isVisible(), true, 'scrolling alone leaves it shut');
    assert.equal(await inert(), true);
    await door.evaluate(b => { b.focus(); b.click(); });
    await shut.waitFor({ state: 'visible', timeout: 30_000 });
    assert.equal(await door.isVisible(), false);
    assert.equal(await inert(), false);
    assert.equal(await page.evaluate(() => !!document.activeElement.closest('#keys')), true, 'the keyboard goes in too');
    await shut.evaluate(b => { b.focus(); b.click(); });
    await page.waitForFunction(() => document.activeElement?.matches('.vault-door:not(.moving)'), null, { timeout: 30_000 });
    assert.deepEqual(problems, []);
    await close();
  });

  test('base: on a phone the season details are a sheet that closes from outside, with nothing left behind', async () => {
    const { page, problems, close } = await open('?sample');
    await page.locator('#keys button').nth(12).evaluate(b => b.click());
    const panel = page.locator('#panel');
    assert.equal(await panel.evaluate(p => p.matches(':popover-open')), true);
    assert.equal(await page.evaluate(() => document.activeElement.id), 'close');
    assert.ok(await panel.evaluate(p => Math.abs(p.getBoundingClientRect().bottom - innerHeight) < 400));
    await page.mouse.click(200, 30);
    await page.waitForFunction(() => document.getElementById('panel').hidden, null, { timeout: 5_000 });
    assert.equal(await panel.evaluate(p => p.hasAttribute('popover')), false);
    assert.deepEqual(problems, []);
    await close();
  });

  test('holidays: a random event plays on its floor, and Pause motion ends it', { timeout: 90_000 }, async () => {
    const { page, problems, close } = await open('?date=2026-12-25T15:00&event=salute:0');
    const playing = () => page.evaluate(async () => (await import(new URL('js/base/events.js', document.baseURI).href)).playing('salute'));
    await page.locator('[data-floor="deck"]').scrollIntoViewIfNeeded();
    await until(playing, true);
    await page.getByRole('button', { name: 'Pause motion' }).click();
    await until(playing, false);
    assert.deepEqual(problems, []);
    await close();
  });

  test('holidays: Halloween dresses every floor, the skeleton dances on a tap and the robot takes its sheet off', { timeout: 90_000 }, async () => {
    const { page, problems, close } = await open('?date=2027-10-31T15:00&event=scare:0');
    await page.locator('[data-floor="hangar"]').scrollIntoViewIfNeeded();
    await until(() => page.evaluate(async () => (await import(new URL('js/base/events.js', document.baseURI).href)).playing('scare')), true);
    for (const name of ['The giant pumpkin', 'The wooden ghost', 'The hand in the toolbox']) await page.getByRole('button', { name: name + ': what is it?' }).first().waitFor({ state: 'attached' });
    await page.getByRole('button', { name: 'The mechanical skeleton: what is it?' }).click();
    assert.ok(await page.evaluate(async () => { const at = p => import(new URL('js/base/' + p, document.baseURI).href), [{ dancing }, { now }] = await Promise.all([at('spooky.js'), at('engine.js')]); return dancing(now()) >= 0; }));
    await page.getByRole('button', { name: 'The robot’s costume: what is it?' }).click();
    await page.getByRole('button', { name: 'Take it off' }).click();
    assert.equal(await page.locator('.robot-wear.off').count(), 1);
    assert.deepEqual(problems, []);
    await close();
  });

  test('holidays: midnight plays on the first visit of the year, Skip ends it, and a decoration says what it is', { timeout: 90_000 }, async () => {
    const { page, problems, close } = await open('?date=2027-01-02T10:00');
    await page.locator('canvas.new-year').waitFor({ state: 'attached', timeout: 30_000 });
    const skip = page.getByRole('button', { name: 'Skip midnight' });
    await skip.waitFor();
    await skip.click();
    await page.locator('canvas.new-year').waitFor({ state: 'detached', timeout: 20_000 });
    const sheep = page.getByRole('button', { name: 'The robot sheep: what is it?' });
    await sheep.click();
    await page.getByRole('button', { name: 'Play midnight again' }).waitFor();
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('.tap-says').count(), 0);
    assert.equal(await sheep.evaluate(n => n === document.activeElement), true);
    assert.deepEqual(problems, []);
    await close();
  });

  test('holidays: Pause motion and reduced motion keep midnight from playing by itself', { timeout: 60_000 }, async () => {
    const { page, close } = await open('?date=2027-01-02T10:00', { reducedMotion: 'reduce' });
    await page.waitForFunction(() => document.documentElement.dataset.base === 'open', null, { timeout: 30_000 });
    await page.waitForTimeout(1500);
    assert.equal(await page.locator('canvas.new-year').count(), 0);
    await close();
  });

  test('base: the second visit opens on last time\'s picture, in the stage\'s look, and nothing moves when the rooms take over', { timeout: 90_000 }, async () => {
    const context = await browser.newContext({ viewport: PHONE }), page = await context.newPage(), problems = [];
    // four minutes after the sky has gone from dawn to day, in the middle of a half hour: no picture was found then
    await context.clock.setFixedTime(new Date(2027, 0, 2, 6, 50));
    await context.addInitScript(() => {
      if (location.protocol === 'about:') return;
      localStorage.setItem('sentai-hq:new-year', 2027);
      window.moved = 0; new PerformanceObserver(l => { for (const e of l.getEntries()) window.moved += e.value; }).observe({ type: 'layout-shift', buffered: true });
      addEventListener('DOMContentLoaded', () => { const d = document.documentElement; window.first = { look: 'look' in d.dataset, stage: d.dataset.stage, picture: getComputedStyle(d).backgroundImage.startsWith('url("data:image/') }; });
      window.bare = false; new MutationObserver(() => { const el = document.querySelector('#hq:not([hidden]) .console.frame'); if (el && !el.dataset.set) window.bare = true; }).observe(document, { subtree: true, attributes: true, attributeFilter: ['hidden', 'data-set'] });
    });
    page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') problems.push(m.text()); }); page.on('pageerror', e => problems.push(e.message));
    const open = () => page.locator(':root[data-base="open"]').waitFor({ timeout: 40_000 }), visit = async () => { await page.goto('about:blank'); await page.goto(base); await open(); return page.evaluate(() => window.first); };
    assert.deepEqual(await visit(), { look: false, stage: undefined, picture: false });
    const kept = () => Object.keys(localStorage).find(k => k.startsWith('sentai-hq:look:'));
    await page.waitForFunction(kept, null, { timeout: 40_000 });
    const text = await page.evaluate(() => JSON.stringify({ ...JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => k.startsWith('sentai-hq:look:')))), pic: 0 }) + localStorage.getItem('sentai-hq:look'));
    assert.ok(!/watched|episode/.test(text), 'a look says nothing about the log');
    const { look, stage, picture } = await visit();
    assert.deepEqual([look, picture], [true, true]);
    assert.equal(stage, await page.evaluate(() => document.documentElement.dataset.stage));
    assert.equal(await page.evaluate(() => window.bare), false, 'the screen never shows without its set');
    assert.equal(await page.locator(':root[data-look], #first-look').count(), 0, 'the picture makes way for the rooms');
    assert.ok(await page.evaluate(() => window.moved) < 0.01, 'moved ' + await page.evaluate(() => window.moved));
    // dressed otherwise by now: not that picture
    await page.evaluate(() => { const k = Object.keys(localStorage).find(k => k.startsWith('sentai-hq:look:')); localStorage.setItem(k, JSON.stringify({ ...JSON.parse(localStorage.getItem(k)), until: 1 })); });
    assert.equal((await visit()).look, false);
    assert.deepEqual(problems, []);
    await context.close();
  });

  test('base: every season has a premise line', async () => {
    const { PREMISES } = await import('../js/premises.js');
    const { seasons } = JSON.parse(await readFile(join(ROOT, 'data/sentai.json'), 'utf8'));
    assert.deepEqual(seasons.filter(s => !PREMISES[s.id]).map(s => s.id), []);
  });
});

// The log button logs directly (js/log-button.js, js/log-dispatch.js). GitHub is never reached: the dispatch
// endpoint is answered here, and the token is a made-up string shaped like one.
describe('log button', () => {
  const FAKE = 'github_pat_' + 'x'.repeat(30);
  const tokenIn = page => page.evaluate(() => localStorage.getItem('sentai-log-token'));
  async function logPage(query = '', status = 204) {
    const opened = await open(query);
    const sent = [], popups = [];
    await opened.page.route('https://api.github.com/**', route => { sent.push(route.request()); return route.fulfill({ status }); });
    opened.page.context().on('page', p => popups.push(p.url()));
    return { ...opened, sent, popups, start: opened.page.url() };
  }

  test('is a button; the first tap asks for a token, and cancelling sends and opens nothing', async () => {
    const { page, sent, popups, start, close } = await logPage();
    const button = page.locator('#log-next');
    assert.equal(await button.evaluate(b => b.tagName + ' ' + b.type), 'BUTTON button');
    const dialogs = [];
    page.once('dialog', d => { dialogs.push(d.type()); d.dismiss(); });
    await button.click();
    await page.waitForTimeout(300);
    assert.deepEqual(dialogs, ['prompt']);
    assert.equal(sent.length, 0);
    assert.deepEqual(popups, []);
    assert.equal(page.url(), start);
    assert.equal(await tokenIn(page), null);
    assert.equal(await button.getAttribute('data-state'), null);
    await close();
  });

  test('a token logs directly, shows Logged and moves on to the next episode', { only: true }, async () => {
    const { page, sent, popups, start, close } = await logPage();
    const data = JSON.parse(await readFile(join(ROOT, 'data/sentai.json'), 'utf8'));
    const season = data.seasons.find(s => s.id === data.current.id);
    const button = page.locator('#log-next');
    page.once('dialog', d => d.accept(FAKE));
    await button.click();
    await page.locator('#log-next[data-state="logged"]').waitFor({ timeout: 5000 });
    assert.equal(await tokenIn(page), FAKE);
    assert.equal(sent.length, 1);
    assert.equal(sent[0].method(), 'POST');
    assert.ok(sent[0].url().endsWith('/repos/axelono/sentai-watch-log/actions/workflows/log-from-issue.yml/dispatches'));
    assert.equal(sent[0].headers().authorization, 'Bearer ' + FAKE);
    if (season && season.status !== 'done') {
      const n = season.watched + 1;
      assert.deepEqual(JSON.parse(sent[0].postData()), { ref: 'main', inputs: { command: `episode ${season.id} ${n}` } });
      if (n < season.episodes) {
        await page.waitForFunction(next => document.querySelector('#log-next .log-ep')?.textContent === next
          && !document.getElementById('log-next').dataset.state, 'EP ' + (n + 1), { timeout: 5000 });
        // the season's sign is still lit beside it, here and on the pinned copy
        assert.deepEqual(await page.locator('.log-lamp i').evaluateAll(all => all.map(i => getComputedStyle(i, '::before').maskImage.startsWith('url("data:image/svg+xml'))), [true, true]);
        // the next tap uses the saved token without asking
        let asked = 0;
        page.on('dialog', d => { asked++; d.dismiss(); });
        await button.click();
        await page.locator('#log-next[data-state="logged"]').waitFor({ timeout: 5000 });
        assert.equal(asked, 0);
        assert.deepEqual(JSON.parse(sent[1].postData()).inputs, { command: `episode ${season.id} ${n + 1}` });
      }
    }
    assert.deepEqual(popups, []);
    assert.equal(page.url(), start);
    await close();
  });

  test('the next season takes the lamp over once the finished one is installed, and never stands in the way of logging', { timeout: 90000 }, async () => {
    const data = JSON.parse(await readFile(join(ROOT, 'data/sentai.json'), 'utf8')), now = id => { const at = data.seasons.findIndex(s => s.id === id); data.seasons.forEach((s, i) => { s.status = i < at ? 'done' : i === at ? 'watching' : 'planned'; s.watched = i < at ? s.episodes : 0; }); data.current = { ...data.current, id }; served.set('data/sentai.json', JSON.stringify(data)); };
    try {
      now('denziman'); const { page, sent, problems, close } = await logPage(), sign = () => page.locator('#log-next .log-lamp').evaluate(l => l.style.getPropertyValue('--sign')), lit = name => page.evaluate(async id => (await import('./js/log-lamp.js')).sign(id), name);
      assert.equal(await sign(), await lit('denziman')); // a first visit has nothing to change from
      now('sunvulcan'); await page.reload({ waitUntil: 'domcontentloaded' }); const skip = page.locator('#skip'); await skip.waitFor(); assert.equal(await sign(), await lit('denziman'));
      await until(async () => { if (await skip.isVisible()) await skip.evaluate(b => b.click()); return page.locator('#log-next').evaluate(b => b.inert); }, false); await page.locator('#log-next').scrollIntoViewIfNeeded();
      await page.locator('.log-lamp.changing').waitFor(); page.once('dialog', d => d.accept(FAKE)); await page.locator('#log-next').evaluate(b => b.click()); await page.locator('#log-next[data-state="logged"]').waitFor({ timeout: 5000 });
      assert.deepEqual(JSON.parse(sent[0].postData()).inputs, { command: 'episode sunvulcan 1' }); await until(() => page.locator('.log-lamp.changing').count(), 0); assert.equal(await sign(), await lit('sunvulcan')); assert.deepEqual(problems.filter(p => !p.includes('api.github.com')), []); await close(); // the stand-in's empty 204 can count as an aborted request
    } finally { served.delete('data/sentai.json'); }
  });

  test('the television eats one episode for each one logged, and spits it back when that fails', async () => {
    const { page, sent, problems, close } = await logPage(), n = Number((await page.locator('#log-next .log-ep').textContent()).slice(3)), all = await page.locator('#episodes progress').evaluate(p => p.max), left = () => page.locator('.feed-slot').getAttribute('data-left').then(Number), button = page.locator('#log-next');
    await button.scrollIntoViewIfNeeded(); await until(left, all - n + 1); assert.equal(await page.locator('.feed-strip').evaluate(s => s.closest('button') || getComputedStyle(s).pointerEvents), 'none');
    await page.evaluate(t => localStorage.setItem('sentai-log-token', t), FAKE); await button.evaluate(b => b.click()); await until(left, all - n); assert.equal(sent.length, 1);
    await page.waitForFunction(() => !document.getElementById('log-next').dataset.state); await page.route('https://api.github.com/**', route => route.fulfill({ status: 500 })); await button.evaluate(b => b.click()); await page.locator('#log-next[data-state="failed"]').waitFor(); await until(left, all - n);
    assert.equal(await overflow(page), 0); assert.deepEqual(problems.filter(p => !/api\.github\.com|status of 500/.test(p)), []); await close();
  });
  test('the last set’s ring goes down once for a log, leaves the page’s own numbers behind it, and comes back up when one fails', async () => {
    const { page, sent, problems, close } = await logPage('?hangar=38'), n = Number((await page.locator('#log-next .log-ep').textContent()).slice(3)), all = await page.locator('#episodes progress').evaluate(p => p.max), left = () => page.locator('.feed-slot').getAttribute('data-left').then(Number), button = page.locator('#log-next');
    await page.locator('.console[data-set="4"]').waitFor(); await button.evaluate(b => b.scrollIntoView({ block: 'center' })); await until(left, all - n + 1); await page.locator('.feed-far').waitFor({ state: 'attached' });
    await page.evaluate(t => localStorage.setItem('sentai-log-token', t), FAKE); await button.evaluate(b => b.click()); await until(left, all - n); assert.equal(sent.length, 1);
    await page.waitForFunction(() => !document.getElementById('log-next').dataset.state && !document.querySelector('.feed-scan,[data-as]')); assert.equal(await page.locator('#log-next .log-ep').textContent(), `EP ${n + 1}`); assert.equal(await page.locator('#episodes strong').textContent(), String(n));
    await page.route('https://api.github.com/**', route => route.fulfill({ status: 500 })); await button.evaluate(b => b.click()); await page.locator('#log-next[data-state="failed"]').waitFor(); await until(left, all - n); await page.waitForFunction(() => !document.querySelector('[data-as]'));
    assert.equal(await overflow(page), 0); assert.deepEqual(problems.filter(p => !/api\.github\.com|status of 500/.test(p)), []); await close();
  });

  test('a turned-down token is forgotten and the next tap asks for a new one', async () => {
    const { page, sent, close } = await logPage('', 401);
    const button = page.locator('#log-next');
    page.once('dialog', d => d.accept(FAKE));
    await button.click();
    await page.locator('#log-next[data-state="failed"]').waitFor({ timeout: 5000 });
    assert.equal(await button.locator('.log-kicker').textContent(), 'Token not accepted');
    assert.equal(await tokenIn(page), null);
    assert.equal(await page.locator('#log-setup').textContent(), 'Set up logging on this device');
    const dialogs = [];
    page.once('dialog', d => { dialogs.push(d.type()); d.dismiss(); });
    await button.click();
    await page.waitForTimeout(300);
    assert.deepEqual(dialogs, ['prompt']);
    assert.equal(sent.length, 1);
    await close();
  });

  test('turning it off asks first, says the token must be set up again, and removes it', async () => {
    const { page, close } = await logPage();
    await page.evaluate(t => localStorage.setItem('sentai-log-token', t), FAKE);
    await page.reload({ waitUntil: 'networkidle' });
    const setup = page.locator('#log-setup');
    assert.equal(await setup.textContent(), 'Logging on this device · turn off');
    let message = '';
    page.once('dialog', d => { message = d.message(); d.accept(); });
    await setup.click();
    assert.match(message, /set up again/);
    assert.equal(await tokenIn(page), null);
    assert.equal(await setup.textContent(), 'Set up logging on this device');
    await close();
  });

  // The page on a log of the test's own, with GitHub answered inside the page: page.route would switch the browser's cache
  // off, and what the cache keeps is the point here. now(...commands) moves the log on, as the workflow does.
  async function logOf(...commands) {
    const data = JSON.parse(await readFile(join(ROOT, 'data/sentai.json'), 'utf8'));
    const now = (...more) => { for (const c of more) apply(data, c); served.set('data/sentai.json', Buffer.from(dump(data))); };
    now(...commands);
    const context = await browser.newContext({ viewport: PHONE });
    await context.addInitScript(token => {
      localStorage.setItem('sentai-log-token', token); localStorage.setItem('sentai-hq:new-year', new Date().getFullYear() + (new Date().getMonth() === 11 ? 1 : 0));
      localStorage['sentai-hq:installed:data/sentai.json'] ??= '[]';
      const real = window.fetch; window.sent = [];
      window.fetch = (url, options) => String(url).startsWith('https://api.github.com') ? (window.sent.push(JSON.parse(options.body).inputs.command), Promise.resolve(new Response(null, { status: 204 }))) : real(url, options);
    }, FAKE);
    const page = await context.newPage();
    await page.goto(base); await page.locator('#log-next:not([hidden])').waitFor();
    return { page, now, headline: () => page.locator('#log-next .log-ep').textContent(), sent: () => page.evaluate(() => window.sent),
      tap: () => page.evaluate(() => document.getElementById('log-next').click()), close: async () => { served.clear(); await context.close(); } };
  }

  test('the last episode of a season: the page opens again on the new log, and the key plays', { timeout: 60_000 }, async () => {
    const { page, now, tap, close } = await logOf('episode denziman 50');
    await page.evaluate(() => { window.before = true; });
    await tap();
    now('episode denziman 51');
    await page.waitForFunction(() => !window.before && document.getElementById('keys')?.inert, null, { timeout: 40_000 });
    assert.match(await page.locator('#tally').textContent(), /^1 \/ 42/);
    await close();
  });

  // Films are a log of their own (js/films.js): a ticket from the episode they came out after, which never holds up the button
  test('a film comes out as a ticket after its episode, tears off when it is watched, and never blocks the button', { timeout: 60_000 }, async () => {
    const film = 'denshi-sentai-denziman-the-movie';
    const { page, headline, sent, tap, close } = await logOf('episode denziman 22');
    assert.equal(await page.locator('.ticket').count(), 0);
    assert.match(await page.locator('#specials').textContent(), /Next one after EP 23/);
    await tap();
    await page.locator(`.ticket[data-film="${film}"]`).waitFor({ timeout: 20_000 });
    await page.waitForFunction(() => document.querySelector('#log-next .log-ep')?.textContent === 'EP 24', null, { timeout: 20_000 });
    await page.waitForFunction(() => !document.querySelector('#log-next').dataset.state, null, { timeout: 20_000 });
    await page.evaluate(() => document.querySelector('.ticket').click());
    await page.locator('.ticket').waitFor({ state: 'detached', timeout: 20_000 });
    assert.deepEqual(await sent(), ['episode denziman 23', 'special ' + film]);
    assert.match(await page.locator('#specials').textContent(), /1 \/ \d+ watched/);
    assert.equal(await headline(), 'EP 24');
    await close();
  });

  test('a tape, a disc and a clipping hang like tickets, do their own thing when marked, save nothing on the sample page and pass axe', { timeout: 60_000 }, async () => {
    const { page, problems, close } = await open('?sample&films=tape,disc,tv');
    const all = page.locator('#films .ticket'); await all.nth(2).waitFor();
    assert.deepEqual((await all.evaluateAll(list => list.map(b => b.dataset.format))).sort(), ['disc', 'tape', 'tv']);
    assert.equal(await overflow(page), 0);
    await clean(page, '#films');
    for (const format of ['tape', 'disc', 'tv']) {
      const one = page.locator(`.ticket[data-format="${format}"]`);
      await one.evaluate(b => b.click());
      assert.equal(await one.getAttribute('data-state'), 'torn');
      assert.match(await one.locator('.ticket-kicker').textContent(), /not saved/);
    }
    assert.ok(await page.locator('.clip-strike path').getAttribute('d'), 'the marker has a line to follow');
    await page.waitForFunction(() => !document.querySelector('#films [data-state]'), null, { timeout: 20_000 }); // all three are taped back up
    assert.equal(await all.count(), 3);
    assert.deepEqual(problems, []); await close();
  });

  test('the 3-D glasses unfold, save nothing on the sample page and pass axe', { timeout: 60_000 }, async () => {
    const { page, problems, close } = await open('?sample&films=3d'), one = page.locator('.ticket[data-format="3d"]');
    await one.waitFor(); assert.equal(await overflow(page), 0); await clean(page, '#films');
    await one.evaluate(b => b.click()); assert.equal(await one.getAttribute('data-state'), 'torn'); assert.equal(await overflow(page), 0);
    await page.waitForFunction(() => !document.querySelector('#films [data-state]'), null, { timeout: 20_000 });
    assert.deepEqual(problems, []); await close();
  });

  test('not for me: two presses put a film away, its season has it, and it can come back or count as watched', { timeout: 60_000 }, async () => {
    const film = 'denshi-sentai-denziman-the-movie', { page, sent, close } = await logOf('episode denziman 23');
    const skip = page.locator('.film-skip'), press = async () => { await skip.evaluate(b => b.click()); await page.waitForTimeout(700); }, again = words => page.locator('.film-again button', { hasText: words });
    const details = () => page.locator('.films-away button').evaluate(b => b.click());
    await press(); assert.match(await skip.textContent(), /Press again/); assert.deepEqual(await sent(), []);
    await press(); await page.locator('.ticket').first().waitFor({ state: 'detached', timeout: 20_000 });
    assert.deepEqual(await sent(), ['skip ' + film]);
    assert.match(await page.locator('#specials').textContent(), /0 \/ 82 watched.*Put away:Denziman · 1/);
    await details(); await clean(page, '#details', '#specials'); await again('Bring it back').evaluate(b => b.click());
    await page.locator('#films .ticket').waitFor(); assert.equal(await page.locator('.film-again').count(), 0);
    await press(); await press(); await page.locator('.ticket').first().waitFor({ state: 'detached', timeout: 20_000 });
    await details(); await again('I did watch it').evaluate(b => b.click());
    await page.waitForFunction(() => /1 \/ 83 watched/.test(document.getElementById('specials').textContent));
    assert.deepEqual(await sent(), ['skip ' + film, 'unspecial ' + film, 'skip ' + film, 'special ' + film]);
    await close();
  });

  test('a season ends with its film unwatched: the button goes on to the next season and the ticket stays', { timeout: 60_000 }, async () => {
    const { page, headline, close } = await logOf('episode denziman 51');
    assert.equal(await headline(), 'EP 1');
    assert.match(await page.locator('#log-next .log-season').textContent(), /Sun Vulcan/);
    assert.equal(await page.locator('.ticket').count(), 1);
    await close();
  });

  test('a page opened again right after a log shows the next episode, not the old one', async () => {
    const { page, now, headline, close } = await logOf('episode denziman 11');
    assert.equal(await headline(), 'EP 12');
    now('episode denziman 13');
    await page.goto('about:blank'); await page.goto(base); await page.locator('#log-next:not([hidden])').waitFor();
    assert.equal(await headline(), 'EP 14');
    await close();
  });

  test('a second tap about a second later does not log the next episode', async () => {
    const { page, headline, sent, tap, close } = await logOf('episode denziman 11');
    for (const pause of [350, 550, 800, 0]) { await tap(); await page.waitForTimeout(pause); }
    await page.waitForFunction(() => document.querySelector('#log-next .log-ep').textContent === 'EP 13', null, { timeout: 5000 });
    assert.deepEqual(await sent(), ['episode denziman 12']);
    assert.equal(await headline(), 'EP 13');
    await tap();
    assert.deepEqual(await sent(), ['episode denziman 12', 'episode denziman 13']);
    await close();
  });

  test('a page that was left open reads the log again when it comes back, and only opens afresh if it is behind', async () => {
    const { page, now, headline, close } = await logOf('episode denziman 11');
    const away = minutes => page.evaluate(m => {
      const real = Date.now, turn = hidden => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden }); document.dispatchEvent(new Event('visibilitychange')); };
      turn(true); Date.now = () => real() + m * 60000; turn(false); Date.now = real;
    }, minutes);
    await page.evaluate(() => { window.before = true; });
    await away(5); await page.waitForTimeout(600);
    assert.equal(await page.evaluate(() => window.before), true, 'the same log: nothing happens');
    now('episode denziman 14');
    await away(5);
    await page.waitForFunction(() => !window.before && document.querySelector('#log-next .log-ep')?.textContent === 'EP 15', null, { timeout: 10_000 });
    assert.equal(await headline(), 'EP 15');
    await close();
  });

  test('is off on a preview address, where a saved token could be read by others', async () => {
    const context = await browser.newContext({ viewport: PHONE }), page = await context.newPage();
    let asked = 0;
    page.on('dialog', d => { asked++; d.dismiss(); });
    await page.goto(base.replace('127.0.0.1', 'preview.localhost')); // any name that isn't the live page's
    const button = page.locator('#log-next');
    await button.waitFor();
    assert.equal(await button.getAttribute('aria-disabled'), 'true');
    assert.equal(await button.locator('.log-go').textContent(), 'Preview');
    await button.dispatchEvent('click'); await page.waitForTimeout(300);
    assert.equal(asked, 0);
    assert.equal(await page.locator('#log-setup').count(), 0);
    await context.close();
  });

  test('stays inactive on the sample page', async () => {
    const { page, sent, popups, start, close } = await logPage('?sample');
    const button = page.locator('#log-next');
    assert.equal(await button.getAttribute('aria-disabled'), 'true');
    let asked = 0;
    page.on('dialog', d => { asked++; d.dismiss(); });
    // Playwright won't click an aria-disabled button, so send the click straight to it
    await button.dispatchEvent('click');
    await page.waitForTimeout(300);
    assert.equal(asked, 0);
    assert.equal(sent.length, 0);
    assert.deepEqual(popups, []);
    assert.equal(page.url(), start);
    assert.ok(await page.locator('#log-setup').isHidden());
    await close();
  });
});
