// The photo wall: the days of a season follow the log, and every photo has what it is drawn from. Run: node --test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './validate.mjs';
import { dumpPhotos, stampDays, today } from './photo-days.mjs';

const read = file => readFileSync(join(ROOT, file), 'utf8'), json = file => JSON.parse(read(file)), ids = new Set(json('data/sentai.json').seasons.map(s => s.id)), gags = [...read('js/photo-art.js').match(/GAGS = \{([\s\S]*?)\n\};/)[1].matchAll(/^ {2}([a-z]+): \{/gm)].map(m => m[1]);
for (const file of ['data/photos.json', 'data/photos-sample.json']) test(`${file}: real seasons, days in order, and something that can go wrong`, () => {
  for (const [id, p] of Object.entries(json(file))) { assert.ok(id === 'first' || ids.has(id), id); assert.ok(p.gag === undefined || p.gag === 'none' || gags.includes(p.gag), `${id}: ${p.gag}`); for (const day of [p.started, p.finished]) assert.match(day ?? '2026-12-09', /^20\d\d-[01]\d-[0-3]\d$/); if (p.started && p.finished) assert.ok(p.started <= p.finished, id); }
});
test('data/photos.json has no review and no finished day for a season that is not done', () => { const log = json('data/sentai.json').seasons; for (const [id, p] of Object.entries(json('data/photos.json'))) { assert.equal(p.review, undefined); if (id !== 'first') assert.equal(!!p.finished, log.find(s => s.id === id).status === 'done', id); } });
test('the hangar has its picture for every stage and every kind of day', () => { for (const day of ['plain', 'xmas', 'spooky', 'year']) for (let i = 0; i < 5; i++) assert.ok(existsSync(join(ROOT, `assets/photos/${day}-${i}.webp`)), day + i); });
test('the first episode starts a season, the last one finishes it, and undoing takes the day back', () => {
  const s = { id: 'a', watched: 1, status: 'watching' }, p = {}; stampDays(p, [s], '2027-01-01'); assert.deepEqual(p, { a: { started: '2027-01-01' } }); p.a.gag = 'stick'; stampDays(p, [{ ...s, watched: 2, status: 'done' }], '2027-02-01'); assert.deepEqual(p.a, { started: '2027-01-01', finished: '2027-02-01', gag: 'stick' });
  stampDays(p, [{ ...s, watched: 2, status: 'done' }], '2027-03-01'); assert.equal(p.a.finished, '2027-02-01'); stampDays(p, [s], '2027-03-01'); assert.equal(p.a.finished, undefined); assert.deepEqual(JSON.parse(dumpPhotos(p)), p); stampDays(p, [{ ...s, watched: 0, status: 'planned' }], '2027-03-01'); assert.deepEqual(p, { a: { gag: 'stick' } }); assert.match(today(new Date('2027-01-01T01:00:00Z')), /^2026-12-31$/);
});
