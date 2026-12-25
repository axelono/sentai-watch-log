// index.html asks for every file of the page and of the base at once, so they don't wait for each other one import at a time.
// This keeps that list the same as what the code imports. Run: node --test
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, posix } from 'node:path';
import { test } from 'node:test';
import { ROOT } from './validate.mjs';

const read = file => readFileSync(join(ROOT, file), 'utf8');
export function graph(entry, seen = new Set()) {
  if (seen.has(entry)) return seen;
  seen.add(entry);
  for (const [, from] of read(entry).matchAll(/^(?:import|export)\s(?:[^;'"()]*?\sfrom\s+)?['"](\.[^'"]+)['"]/gm)) graph(posix.join(posix.dirname(entry), from), seen);
  return seen;
}

test('index.html preloads exactly what the page and its base import', () => {
  const page = graph('app.js'), base = graph('js/base/main.js');
  const links = [...read('index.html').matchAll(/<link rel="modulepreload" href="([^"]+)"( fetchpriority="low")?>/g)];
  assert.deepEqual(links.filter(l => !l[2]).map(l => l[1]).sort(), [...page].filter(f => f !== 'app.js').sort());
  assert.deepEqual(links.filter(l => l[2]).map(l => l[1]).sort(), [...base].filter(f => !page.has(f)).sort());
});
