import { test } from 'node:test';
import assert from 'node:assert/strict';
import { piecesOn, newYear, asked } from '../js/holidays.js';

const on = (y, m, d, h = 12) => [...piecesOn(new Date(y, m - 1, d, h))].sort().join(' ');

test('the lights and the tree go up on December 8 and come down after January 6', () => {
  assert.equal(on(2026, 12, 7, 23), '');
  assert.equal(on(2026, 12, 8, 0), 'lights mistletoe tree');
  assert.equal(on(2027, 1, 4), 'lights mistletoe tree');
  assert.equal(on(2027, 1, 6, 23), 'boots lights mistletoe tree');
  assert.equal(on(2027, 1, 7, 0), '');
});
test('each day has its own extras', () => {
  assert.equal(on(2026, 12, 25), 'lights mistletoe presents tree');
  assert.equal(on(2026, 12, 31), 'lights mistletoe tree year');
  assert.equal(on(2027, 1, 2), 'lights mistletoe tree year');
  assert.equal(on(2026, 7, 9), '');
});
test('the New Year sign says the coming year', () => {
  assert.equal(newYear(new Date(2026, 11, 31)), 2027);
  assert.equal(newYear(new Date(2027, 0, 2)), 2027);
});
test('?date= takes a real date only', () => {
  assert.equal(asked('?sample&date=2026-12-31').getDate(), 31);
  assert.equal(asked('?date=2026-02-31'), null);
  assert.equal(asked('?date=soon'), null);
  assert.equal(asked(''), null);
});
