import test from 'node:test';
import assert from 'node:assert/strict';
import Matter from 'matter-js';
import { createBumperPath } from '../keys/kyuranger-physics.js';

const makePath = () => createBumperPath(Matter, {
  start: [-127, 1134],
  bumpers: [
    { at: [-130, 860], k: 82 },
    { at: [95, 985], k: 64 },
    { at: [85, 775], k: 60 }
  ],
  flippers: [
    { heel: [-120, 168], tip: [-56, 119] },
    { heel: [70, 168], tip: [6, 119] }
  ],
  duration: 9.1
});

test('physics path is repeatable and stays finite', () => {
  const a = makePath(), b = makePath();
  for (const time of [0, 1, 4.5, 8, 9.1]) {
    const position = a.at(time);
    assert.equal(position.length, 3);
    assert.ok(position.every(Number.isFinite));
    assert.deepEqual(position, b.at(time));
  }
});

test('physics path reports contacts with bumper bodies', () => {
  const path = makePath();
  assert.deepEqual([...new Set(path.hits.map(hit => hit.bumper))], [0, 1, 2]);
  assert.ok(path.hits.every(hit => hit.bumper >= 0 && hit.bumper < 3 && hit.time >= 0 && hit.time <= 9.1));
});
