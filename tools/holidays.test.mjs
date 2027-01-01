import { test } from 'node:test';
import assert from 'node:assert/strict';
import { piecesOn, newYear, newYearPart, animalOf, asked } from '../js/holidays.js';

const on = (y, m, d, h = 12) => [...piecesOn(new Date(y, m - 1, d, h))].sort().join(' ');
const has = (y, m, d, ...pieces) => { const up = piecesOn(new Date(y, m - 1, d, 12)); return pieces.every(p => up.has(p)); };

test('the lights and the tree go up on December 8 and come down after January 6', () => {
  assert.equal(on(2026, 12, 7, 23), '');
  assert.ok(has(2026, 12, 8, 'lights', 'mistletoe', 'tree'));
  assert.ok(has(2027, 1, 4, 'lights', 'mistletoe', 'tree'));
  assert.ok(has(2027, 1, 6, 'lights', 'mistletoe', 'tree'));
  assert.equal(on(2027, 1, 7, 0), '');
  assert.equal(on(2026, 7, 9), '');
});
test('Halloween is up all of October, and only then', () => {
  assert.equal(on(2027, 9, 30, 23), '');
  for (const d of [1, 15, 31]) assert.equal(on(2027, 10, d), 'spooky');
  assert.equal(on(2027, 11, 1, 0), '');
});
test('each day has its own extras', () => {
  assert.ok(has(2026, 12, 25, 'presents', 'santa') && !has(2026, 12, 25, 'year'));
  assert.ok(has(2026, 12, 31, 'year', 'party hats') && !has(2026, 12, 31, 'santa'));
  assert.ok(has(2027, 1, 2, 'year', 'flock'));
  assert.ok(has(2027, 1, 5, 'boots', 'crown') && !has(2027, 1, 5, 'gifts'));
  assert.ok(has(2027, 1, 6, 'gifts', 'crown') && !has(2027, 1, 6, 'boots'));
});
test('Three Kings shares the roof with the zodiac animal and changes at local midnight', () => {
  for (const year of [2027, 2028]) {
    const up = (d, h = 0) => piecesOn(new Date(year, 0, d, h));
    assert.equal(up(4, 23).has('reyes'), false);
    for (const d of [5, 6]) {
      for (const h of [0, 23]) {
        const pieces = up(d, h);
        for (const piece of ['reyes', 'year', 'pine', 'lucky', 'star', 'crown']) assert.ok(pieces.has(piece), piece);
        for (const piece of ['boots', 'caravan']) assert.equal(pieces.has(piece), d === 5, piece);
        for (const piece of ['gifts', 'camels']) assert.equal(pieces.has(piece), d === 6, piece);
      }
    }
    assert.equal(up(7).size, 0);
  }
});
test('the robot wears one thing at a time', () => {
  for (let d = new Date(2026, 11, 8, 12); d < new Date(2027, 0, 7); d.setDate(d.getDate() + 1)) assert.equal(['santa', 'party hats', 'crown'].filter(q => piecesOn(d).has(q)).length, 1, String(d));
});
test('New Year goes from the barbecue to the first morning', () => {
  const part = (y, m, d, h, min = 0) => newYearPart(new Date(y, m - 1, d, h, min));
  assert.equal(part(2026, 12, 30, 23, 59), null);
  assert.equal(part(2026, 12, 31, 15), 'asado');
  assert.equal(part(2026, 12, 31, 19), 'party');
  assert.equal(part(2027, 1, 1, 0), 'morning');
  assert.equal(part(2027, 1, 6, 12), 'after');
  assert.equal(part(2027, 1, 7, 0), null);
});
test('the New Year sign says the coming year, with its animal', () => {
  assert.equal(newYear(new Date(2026, 11, 31)), 2027);
  assert.equal(newYear(new Date(2027, 0, 2)), 2027);
  assert.deepEqual([2026, 2027, 2028, 2029].map(animalOf), ['horse', 'sheep', 'monkey', null]);
});
test('?date= takes a real date only, with or without a time', () => {
  assert.equal(asked('?sample&date=2026-12-31').getDate(), 31);
  assert.equal(asked('?date=2026-12-31T23:59:44').getSeconds(), 44);
  assert.equal(asked('?date=2026-12-31T23%3A59&hangar=5').getMinutes(), 59);
  assert.equal(asked('?date=2026-12-31').getHours(), 12);
  for (const bad of ['?date=2026-02-31', '?date=2026-12-31T25:00', '?date=soon', '']) assert.equal(asked(bad), null);
});
