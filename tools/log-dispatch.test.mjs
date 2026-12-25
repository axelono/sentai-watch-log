// Tests for direct logging (js/log-dispatch.js): asking for the token, keeping it, and starting the workflow.
// Run: node --test. Storage, prompt and fetch are stand-ins; no real token is used or needed.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, test } from 'node:test';
import { canLogFrom, DISPATCH_URL, TOKEN_KEY, dispatchLog, tokenForLogging, tokenStore } from '../js/log-dispatch.js';
import { ROOT } from './validate.mjs';

const FAKE = 'github_pat_' + 'x'.repeat(30);  // shaped like a token, not one

function memory({ broken = false, dropsWrites = false } = {}) {
  const map = new Map();
  return {
    map,
    getItem: (k) => { if (broken) throw new Error('blocked'); return map.has(k) ? map.get(k) : null; },
    setItem: (k, v) => { if (broken) throw new Error('quota'); if (!dropsWrites) map.set(k, v); },
    removeItem: (k) => { if (broken) throw new Error('blocked'); map.delete(k); },
  };
}

// A fetch stand-in that records calls and answers with the given status (or throws, for "offline").
function github(status, headers = {}) {
  const calls = [];
  const fetchFn = async (url, init) => {
    calls.push({ url, init });
    if (status === 'offline') throw new TypeError('Failed to fetch');
    return { ok: status >= 200 && status < 300, status, headers: new Map(Object.entries(headers)) };
  };
  return { calls, fetchFn };
}

describe('the token', () => {
  test('a saved token is used without asking', () => {
    const storage = memory();
    storage.setItem(TOKEN_KEY, FAKE);
    let asked = 0;
    assert.deepEqual(tokenForLogging(tokenStore(storage), () => { asked++; return 'other'; }), { token: FAKE });
    assert.equal(asked, 0);
  });

  test('first use asks, saves only to this browser, then logs with it', () => {
    const storage = memory();
    assert.deepEqual(tokenForLogging(tokenStore(storage), () => '  ' + FAKE + '\n'), { token: FAKE });
    assert.equal(storage.map.get(TOKEN_KEY), FAKE);
  });

  test('cancelling or an empty answer saves nothing', () => {
    for (const answer of [null, '', '   ']) {
      const storage = memory();
      assert.deepEqual(tokenForLogging(tokenStore(storage), () => answer), { cancelled: true });
      assert.equal(storage.map.size, 0);
    }
  });

  test('a paste that is not a token is not saved', () => {
    const storage = memory();
    assert.deepEqual(tokenForLogging(tokenStore(storage), () => 'my password is hunter2'), { invalid: true });
    assert.equal(storage.map.size, 0);
  });

  test('a browser that cannot keep the token says so, whether it throws or silently drops the write', () => {
    assert.deepEqual(tokenForLogging(tokenStore(memory({ broken: true })), () => FAKE), { unsaved: true });
    assert.deepEqual(tokenForLogging(tokenStore(memory({ dropsWrites: true })), () => FAKE), { unsaved: true });
    assert.deepEqual(tokenForLogging(tokenStore(undefined), () => FAKE), { unsaved: true });
  });

  test('turning it off forgets it, so the next tap asks again', () => {
    const storage = memory();
    const store = tokenStore(storage);
    store.set(FAKE);
    assert.equal(store.forget(), true);
    assert.equal(store.get(), null);
    let asked = 0;
    tokenForLogging(store, () => { asked++; return null; });
    assert.equal(asked, 1);
  });
});

describe('starting the workflow', () => {
  test('sends the command to the log workflow on main, with the token only in the header', async () => {
    const { calls, fetchFn } = github(204);
    assert.deepEqual(await dispatchLog('episode denziman 3', FAKE, fetchFn), { ok: true });
    assert.equal(calls.length, 1);
    const [{ url, init }] = calls;
    assert.equal(url, DISPATCH_URL);
    assert.equal(url, 'https://api.github.com/repos/axelono/sentai-watch-log/actions/workflows/log-from-issue.yml/dispatches');
    assert.equal(init.method, 'POST');
    assert.equal(init.headers.Authorization, 'Bearer ' + FAKE);
    assert.deepEqual(JSON.parse(init.body), { ref: 'main', inputs: { command: 'episode denziman 3' } });
    assert.ok(!init.body.includes(FAKE));
  });

  test('a turned-down token is reported as a token problem', async () => {
    for (const status of [401, 403, 404]) {
      assert.deepEqual(await dispatchLog('special x', FAKE, github(status).fetchFn), { ok: false, reason: 'token', status });
    }
  });

  test('a rate limit or another refusal is GitHub\'s, and keeps the token', async () => {
    assert.deepEqual(await dispatchLog('special x', FAKE, github(403, { 'x-ratelimit-remaining': '0' }).fetchFn),
      { ok: false, reason: 'github', status: 403 });
    for (const status of [422, 500, 503]) {
      assert.deepEqual(await dispatchLog('special x', FAKE, github(status).fetchFn), { ok: false, reason: 'github', status });
    }
  });

  test('no connection is its own failure', async () => {
    assert.deepEqual(await dispatchLog('special x', FAKE, github('offline').fetchFn), { ok: false, reason: 'offline' });
  });

  test('the workflow\'s dispatch input is the one the page sends', () => {
    const wf = readFileSync(join(ROOT, '.github', 'workflows', 'log-from-issue.yml'), 'utf8');
    assert.ok(DISPATCH_URL.endsWith('/workflows/log-from-issue.yml/dispatches'));
    assert.match(wf, /workflow_dispatch:\n    inputs:\n      command:\n[\s\S]*?required: true/);
  });
});

describe('the page', () => {
  const html = readFileSync(join(ROOT, 'index.html'), 'utf8');
  const button = readFileSync(join(ROOT, 'js', 'log-button.js'), 'utf8');
  test('both log controls are buttons, not links, so nothing opens', () => {
    assert.match(html, /<button id="log-next" class="log-button" type="button" hidden><\/button>/);
    assert.match(html, /<button id="log-dock" class="log-button log-dock" type="button" tabindex="-1" aria-hidden="true" hidden><\/button>/);
    assert.ok(!/id="log-(next|dock)"[^>]*(href|target)=/.test(html));
    assert.ok(!button.includes('issues/new'), 'the button must not open an issue');
    assert.ok(!/location\.(href|assign)|window\.open/.test(button), 'the button must not navigate');
  });
  test('no token in the code', () => {
    for (const file of ['js/log-button.js', 'js/log-dispatch.js', 'index.html']) {
      assert.ok(!/gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}/.test(readFileSync(join(ROOT, file), 'utf8')), file);
    }
  });
});

test('logging works on the live page and on one\'s own computer, not on a preview address', () => {
  for (const host of ['axelono.github.io', 'localhost', '127.0.0.1']) assert.equal(canLogFrom(host), true, host);
  for (const host of ['raw.githack.com', 'rawcdn.githack.com', 'evil-axelono.github.io', 'axelono.github.io.example.com', '']) assert.equal(canLogFrom(host), false, host);
});
