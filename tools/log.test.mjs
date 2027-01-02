// Tests for tools/log.mjs. Run: node --test
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, test } from 'node:test';
import { LogError, apply, dump } from './log.mjs';
import { allSettled, filmsOut, nextFilm } from '../js/films-out.js';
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

  test('a finished season moves on to the next one, whatever films are still unwatched', () => {
    const d = fresh();
    assert.match(apply(d, 'episode denziman 51'), /Up next: Sun Vulcan\. Out now: .*Denziman: The Movie/);
    assert.equal(season(d, 'denziman').status, 'done');
    assert.equal(d.current.id, 'sunvulcan');
    assert.equal(season(d, 'sunvulcan').status, 'next');
    assert.deepEqual(check(d), []);
  });

  test('a film is out from the episode it came out after, holds nothing up, and goes once it is marked', () => {
    const d = fresh();
    const out = () => filmsOut(d.seasons, d.specials).map((f) => f.id);
    apply(d, 'episode denziman 22');
    assert.deepEqual(out(), []);
    assert.equal(nextFilm(d.seasons, d.specials).id, MOVIE);
    apply(d, 'episode denziman 23');
    assert.deepEqual(out(), [MOVIE]);
    assert.equal(d.current.id, 'denziman');
    apply(d, 'episode denziman 24');
    assert.deepEqual(out(), [MOVIE]);
    apply(d, `special ${MOVIE}`);
    assert.deepEqual(out(), []);
    assert.equal(d.current.id, 'denziman');
    assert.deepEqual(check(d), []);
  });

  test('a film that opened during the next season waits for that season', () => {
    const d = finished('denziman', 'sunvulcan', 'goggle-v', 'dynaman', 'bioman', 'changeman', 'flashman');
    const titanBoy = 'choushinsei-flashman-big-rally-titan-boy';
    const isOut = () => filmsOut(d.seasons, d.specials).some((f) => f.id === titanBoy);
    apply(d, 'episode maskman 1');
    assert.equal(isOut(), false);
    apply(d, 'episode maskman 2');
    assert.equal(isOut(), true);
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

  test('a film put away leaves the screen, is not watched, comes back, and the launch does not wait for it', () => {
    const d = fresh(), out = () => filmsOut(d.seasons, d.specials).map((f) => f.id);
    for (const s of d.seasons) apply(d, `episode ${s.id} ${s.episodes}`);
    const [first, second, ...rest] = d.specials.map((sp) => sp.id);
    for (const id of rest) apply(d, `special ${id}`);
    assert.match(apply(d, `skip ${first}`), /put away/);
    apply(d, `skip ${first}`); // twice is the same
    assert.deepEqual(check(d), []);
    assert.equal(special(d, first).status, 'skipped');
    assert.deepEqual(out(), [second]);
    assert.equal(allSettled(d.specials), false); // one is still hanging
    apply(d, `special ${second}`);
    assert.equal(allSettled(d.specials), true); // all watched but the one put away: it launches
    apply(d, `unspecial ${first}`);
    assert.deepEqual(out(), [first]);
    assert.equal(allSettled(d.specials), false);
    apply(d, `skip ${first}`);
    apply(d, `special ${first}`); // watched after all
    assert.equal(special(d, first).status, 'done');
    assert.throws(() => apply(d, `skip ${first}`), LogError);
    assert.throws(() => apply(d, 'skip nope'), LogError);
    apply(d, `unspecial ${second}`); apply(d, `skip ${second}`);
    assert.throws(() => apply(d, `rank ${second} 1`), LogError);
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
