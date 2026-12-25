// Tests for tools/log.mjs. Run: node --test
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, test } from 'node:test';
import { LogError, apply, dump } from './log.mjs';
import { ROOT, check, parseJson, readJson } from './validate.mjs';

const REAL = readJson(join(ROOT, 'data', 'sentai.json'));
const fresh = () => structuredClone(REAL);
const season = (d, sid) => d.seasons.find((s) => s.id === sid);
const special = (d, spid) => d.specials.find((s) => s.id === spid);
const MOVIE = 'denshi-sentai-denziman-the-movie';

function finished(...ids) {
  const d = fresh();
  for (const sid of ids) apply(d, `episode ${sid} ${season(d, sid).episodes}`);
  return d;
}

function finishDenzimanAndItsSpecials(d) {
  apply(d, 'episode denziman 51');
  for (const sp of d.specials.filter((x) => x.after === 'denziman')) apply(d, `special ${sp.id}`);
}

describe('logging', () => {
  test('first episode', () => {
    const d = fresh();
    apply(d, 'episode denziman 1');
    assert.equal(season(d, 'denziman').status, 'watching');
    assert.equal(d.current.id, 'denziman');
    assert.deepEqual(check(d), []);
  });

  test('logging the same episode twice changes nothing', () => {
    const a = fresh();
    const b = fresh();
    apply(a, 'episode denziman 5');
    apply(b, 'episode denziman 5');
    apply(b, 'episode denziman 5');
    assert.deepEqual(a, b);
  });

  test('from the button a number below the saved one changes nothing; by hand it still can', () => {
    const d = fresh();
    apply(d, 'episode denziman 20');
    const before = structuredClone(d);
    assert.match(apply(d, 'episode denziman 19', { onlyForward: true }), /already at 20 \/ 51\. Nothing changed/);
    assert.deepEqual(d, before);
    apply(d, 'episode denziman 21', { onlyForward: true });
    assert.equal(season(d, 'denziman').watched, 21);
    apply(d, 'episode denziman 19');
    assert.equal(season(d, 'denziman').watched, 19);
  });

  test('finishing a season moves to its end special', () => {
    const d = fresh();
    apply(d, 'episode denziman 51');
    assert.equal(season(d, 'denziman').status, 'done');
    const cur = d.current.id;
    assert.equal(special(d, cur).after, 'denziman');
    assert.equal(special(d, cur).status, 'next');
    assert.deepEqual(check(d), []);
  });

  test('after the end specials the next season is next', () => {
    const d = fresh();
    finishDenzimanAndItsSpecials(d);
    assert.equal(d.current.id, 'sunvulcan');
    assert.equal(season(d, 'sunvulcan').status, 'next');
    assert.deepEqual(check(d), []);
  });

  test('a mid-season special pauses the season', () => {
    const d = fresh();
    finishDenzimanAndItsSpecials(d);
    const mid = d.specials.find((x) => x.after === 'sunvulcan' && x.after_episode);
    apply(d, `episode sunvulcan ${mid.after_episode}`);
    assert.equal(d.current.id, mid.id);
    assert.equal(season(d, 'sunvulcan').status, 'watching');
    assert.deepEqual(check(d), []);
    apply(d, `special ${mid.id}`);
    assert.equal(d.current.id, 'sunvulcan');
    assert.equal(season(d, 'sunvulcan').status, 'watching');
    assert.deepEqual(check(d), []);
  });

  test('correcting down reopens the season', () => {
    const d = fresh();
    apply(d, 'episode denziman 51');
    apply(d, 'episode denziman 50');
    assert.equal(season(d, 'denziman').status, 'watching');
    assert.equal(d.current.id, 'denziman');
    assert.deepEqual(check(d), []);
  });

  test('the command line accepts the issue title prefix', () => {
    const out = execFileSync(process.execPath,
      [join(ROOT, 'tools', 'log.mjs'), 'log:', 'episode', 'denziman', '2', '--dry-run'], { encoding: 'utf8' });
    assert.match(out, /2 \/ 51/);
  });

  test('bad commands are refused', () => {
    for (const cmd of ['episode nope 1', 'episode denziman 99', 'episode denziman x', 'special nope', 'dance', ''])
      assert.throws(() => apply(fresh(), cmd), LogError, cmd);
  });

  test('the saved format round-trips, byte for byte', () => {
    const d = fresh();
    assert.deepEqual(parseJson(dump(d)), d);
    const raw = readFileSync(join(ROOT, 'data', 'sentai.json'), 'utf8');
    assert.equal(dump(parseJson(raw)), raw);
  });

  test('the whole watch-through', () => {
    const d = fresh();
    for (const s of d.seasons) {
      apply(d, `episode ${s.id} ${s.episodes}`);
      for (const sp of d.specials) if (sp.after === s.id) apply(d, `special ${sp.id}`);
      assert.deepEqual(check(d), [], s.id);
    }
    assert.ok(d.seasons.every((s) => s.status === 'done'));
    assert.ok(d.specials.every((sp) => sp.status === 'done'));
  });
});

describe('rankings and notes', () => {
  test('rank inserts and moves', () => {
    const d = finished('denziman', 'sunvulcan', 'goggle-v');
    apply(d, 'rank denziman 1');
    apply(d, 'rank sunvulcan 1');
    apply(d, 'rank goggle-v 9'); // past the end goes last
    assert.deepEqual(d.rankings, ['sunvulcan', 'denziman', 'goggle-v']);
    apply(d, 'rank goggle-v 1'); // moving keeps one entry
    assert.deepEqual(d.rankings, ['goggle-v', 'sunvulcan', 'denziman']);
    apply(d, 'unrank sunvulcan');
    assert.deepEqual(d.rankings, ['goggle-v', 'denziman']);
    assert.deepEqual(check(d), []);
  });

  test('specials rank separately, and notes', () => {
    const d = finished('denziman');
    apply(d, `special ${MOVIE}`);
    apply(d, `rank ${MOVIE} 1`);
    apply(d, 'rank denziman 1');
    assert.deepEqual(d.rankings, ['denziman']);
    assert.deepEqual(d.special_rankings, [MOVIE]);
    apply(d, 'note denziman Better than I expected');
    assert.equal(season(d, 'denziman').note, 'Better than I expected');
    apply(d, `note ${MOVIE} Short and loud`);
    assert.equal(special(d, MOVIE).note, 'Short and loud');
    apply(d, 'note denziman');
    assert.equal(season(d, 'denziman').note, null);
    assert.deepEqual(check(d), []);
    assert.deepEqual(parseJson(dump(d)), d);
  });

  test('rank errors', () => {
    const d = finished('denziman');
    apply(d, 'episode sunvulcan 3');
    for (const cmd of ['rank sunvulcan 1', 'rank nope 1', 'rank denziman 0', 'rank denziman x',
      'rank denziman', 'unrank denziman', 'unrank', `rank ${MOVIE} 1`, 'note', 'note nope hi'])
      assert.throws(() => apply(structuredClone(d), cmd), LogError, cmd);
  });
});
