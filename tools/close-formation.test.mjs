import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { one } from '../arcade/close-formation/level-1.js';
import { SLOTS } from '../arcade/close-formation/sounds.js';

const here = new URL('../arcade/close-formation/', import.meta.url);

test('every sprite the game draws is on the sheet', () => {
  const sheet = JSON.parse(fs.readFileSync(new URL('sheet.json', here)));
  const need = { bird0: 7, bird1: 7, bird2: 7, bird3: 7, bird4: 7, hunter: 5, face: 3, thorn: 5, crown: 6, ray: 3, drone: 3, 'cloud-dawn': 4, 'cloud-noon': 4, 'cloud-storm': 2, shed: 1, tower: 1, trainer: 1, truck: 1, dish: 1 };
  for (const [name, n] of Object.entries(need)) {
    assert.ok(sheet.cells[name]?.length >= n, name);
    for (const [x, y, w, h] of sheet.cells[name]) assert.ok(x >= 0 && y >= 0 && x + w <= sheet.w && y + h <= sheet.h, name);
  }
});

test('the level always leaves a way through', () => {
  const S = { vy: 660, H: 892, clearRows() {} };
  one.reset(S, 0, {});
  assert.equal(S.falls.length, 2);
  for (const F of S.falls) { // a fallen tower leaves room for a jet beside it
    const row = Math.floor((F.at - S.cityFrom) / 150), [l, r] = S.wide[row];
    assert.ok(r - l - F.long >= 100, 'gap beside a fallen tower');
  }
  for (const [row, dx] of Object.entries(S.isles)) {
    const [l, r] = S.wide[row], c = (l + r) / 2 + dx;
    assert.ok(Math.max(c - 36 - l, r - c - 36) >= 100, 'gap beside a tower in the street');
  }
  assert.ok(one.parts.every((t, i) => !i || t > one.parts[i - 1]));
});

test('each sound slot says what it is for', () => {
  for (const [name, s] of Object.entries(SLOTS)) assert.ok(s.about && s.gain > 0 && s.gain <= 1, name);
});
