import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hoursOf } from '../js/base/day-off.js';

test('whoever sleeps on the crate is there three to five hours of the day, never in the small ones, and at other hours each day', () => {
  const from = new Set();
  for (let i = 0; i < 400; i++) {
    const day = new Date(2027, 0, 1 + i), [a, b] = hoursOf(day);
    assert.ok(a >= 7 && b <= 23 && b - a >= 3 && b - a <= 5, `${day.toDateString()}: ${a} to ${b}`);
    assert.deepEqual(hoursOf(new Date(2027, 0, 1 + i, 22, 15)), [a, b]); // the same all day long
    from.add(Math.floor(a));
  }
  assert.ok(from.size >= 8, 'the hours hardly change from day to day');
});
