// Which changes get the short page check (tools/page-check-scope.mjs). Run: node --test
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { scope } from './page-check-scope.mjs';

const timeline = await readFile(new URL('../js/timeline.js', import.meta.url), 'utf8');
const kit = await readFile(new URL('../keys/key-turn-kit.js', import.meta.url), 'utf8');
const M = (...paths) => paths.map(path => ({ status: 'M', path }));
const swap = (text, from, to) => { const after = text.replace(from, to); assert.notEqual(after, text, from + ' is gone'); return after; };
const key = M('keys/seasons/dynaman.js');

test('a key, its docs and its references get the short check, with that key to play', () => {
  assert.deepEqual(scope(M('docs/KEYS.md', 'keys/seasons/go-busters.js', 'assets/references/a.js')), { short: true, keys: ['go-busters'] });
  assert.deepEqual(scope(M('docs/KEYS.md')), { short: true, keys: [] });
});
test('any other file, a removed key or an empty list gets the full check, and changed keys still play', () => {
  for (const path of ['README.md', 'keys/key-models.js', 'keys/vector-keys.js', 'keys/seasons/a/b.js', 'tools/log.mjs', 'assets/base/a.webp', 'js/docs/a.js', 'index.html'])
    assert.deepEqual(scope([...key, ...M(path)]), { short: false, keys: ['dynaman'] }, path);
  assert.equal(scope([{ status: 'D', path: 'keys/seasons/dynaman.js' }]).short, false);
  assert.equal(scope([]).short, false);
});
test("a key's own entry in the timeline and in the kit's list is key work; any other change there is not", () => {
  const ask = (path, before, after) => scope([...key, ...M(path)], () => [before, after]);
  const time = (from, to) => ask('js/timeline.js', timeline, swap(timeline, from, to)), model = (from, to) => ask('keys/key-turn-kit.js', kit, swap(kit, from, to));
  assert.deepEqual(time(/dynaman: \d+/, 'dynaman: 12.5'), { short: true, keys: ['dynaman'] });
  assert.deepEqual(time(/'goggle-v': \d+/, "'goggle-v': 12"), { short: true, keys: ['dynaman', 'goggle-v'] });
  assert.deepEqual(model(/(const MODELLED = \[.*'dynaman')/, "$1, 'new-one'"), { short: true, keys: ['dynaman', 'new-one'] });
  assert.equal(time(/dynaman: \d+/, 'dynaman: alert(1)').short, false);
  assert.equal(time('const stored', 'const  stored').short, false);
  assert.equal(model('const SEASONS = [', "const SEASONS = ['new-one', ").short, false);
  assert.equal(model('const MODELLED = [', 'const MODELLED = [...SEASONS, ').short, false);
});
