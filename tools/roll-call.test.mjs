// The roll call clock's minutes: every one belongs to an episode already watched, fits the face, and a broken pattern has its reason. Run: node --test
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { ROOT } from './validate.mjs';

const read = file => JSON.parse(readFileSync(join(ROOT, file), 'utf8')), { seasons } = read('data/sentai.json');

for (const [file, real] of [['data/roll-call.json', true], ['data/roll-call-sample.json', false]]) test(`${file}: episodes he has seen, once each, on a face of 25 minutes`, () => {
  for (const [id, { length, times }] of Object.entries(read(file))) {
    const season = seasons.find(s => s.id === id); assert.ok(season, `${id} is not a season of the log`); assert.equal(new Set(times.map(t => t.ep)).size, times.length, `${id} has an episode twice`);
    for (const { ep, at, broke } of times) {
      assert.ok(Number.isInteger(ep) && ep >= 1 && ep <= (real ? season.watched + 1 : season.episodes), `${id} episode ${ep} is not watched yet`); assert.match(at, /^\d{1,2}:[0-5]\d$/); assert.ok(Number(at.split(':')[0]) < Number((length ?? '25:00').split(':')[0]), `${id} episode ${ep}: ${at} is past the end`);
      if (broke !== undefined) { assert.ok(broke.length > 0 && broke.length <= 90, `${id} episode ${ep}: keep the reason under 90 characters`); if (!real) assert.match(broke, /^Sample/); }
    }
  }
});
