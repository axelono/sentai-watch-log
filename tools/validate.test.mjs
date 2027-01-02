// Regression tests for tools/validate.mjs. Run: node --test
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { describe, test } from 'node:test';
import { ROOT, check, parseJson, readJson } from './validate.mjs';

const SAMPLE = readJson(join(ROOT, 'data', 'sample.json'));
const REAL = readJson(join(ROOT, 'data', 'sentai.json'));

function broken(change, base = SAMPLE) {
  const d = structuredClone(base);
  change(d);
  return check(d);
}

const season = (d, sid) => d.seasons.find((s) => s.id === sid);
const fails = (errs) => assert.ok(errs.length > 0, 'expected at least one error');
const mentions = (errs, text) => assert.ok(errs.some((e) => e.includes(text)), JSON.stringify(errs));

describe('shipped files', () => {
  test('the real log passes', () => assert.deepEqual(check(REAL), []));
  test('the sample passes', () => assert.deepEqual(check(SAMPLE), []));
});

describe('container shapes: a wrong container type must fail, never crash or pass (PR #9 review)', () => {
  test('top level not an object', () => fails(check([])));
  test('specials is an object instead of an array', () =>
    mentions(broken((d) => { d.specials = {}; }), "'specials' must be an array"));
  test('seasons is not an array', () => fails(broken((d) => { d.seasons = 'x'; })));
  test('current is not an object', () => fails(broken((d) => { d.current = 'kakuranger'; })));
  test('rankings is not an array', () => fails(broken((d) => { d.rankings = { a: 1 }; })));
  test('a special entry is not an object', () =>
    mentions(broken((d) => { d.specials.push('oops'); }), 'must be an object'));
  test('a season entry is not an object', () => fails(broken((d) => { d.seasons[0] = 5; })));
  test('a ranking entry is not a string', () => fails(broken((d) => { d.rankings.push(3); })));
});

describe('field types: documented types are enforced; missing differs from allowed null (PR #9 review)', () => {
  test('year as a string', () => fails(broken((d) => { season(d, 'denziman').year = 'unknown'; })));
  test('title null', () =>
    mentions(broken((d) => { season(d, 'denziman').title = null; }), "'title' cannot be null"));
  test('title missing', () =>
    mentions(broken((d) => { delete season(d, 'denziman').title; }), "missing required field 'title'"));
  test('note as a number', () => fails(broken((d) => { season(d, 'denziman').note = 7; })));
  test('note blank', () => fails(broken((d) => { season(d, 'denziman').note = '  '; })));
  test('note null is allowed', () => assert.deepEqual(broken((d) => { season(d, 'denziman').note = null; }), []));
  test('special_rankings only take finished specials', () => {
    fails(broken((d) => { d.special_rankings.push('denshi-sentai-denziman-the-movie'); }));
    fails(broken((d) => { d.special_rankings.push('denziman'); }));
  });
  test('episodes null is allowed while not done', () =>
    assert.deepEqual(broken((d) => { season(d, 'kiramager').episodes = null; }), []));
  test('watched written as 50.0 in the file', () => {
    const d = structuredClone(SAMPLE);
    season(d, 'denziman').watched = 'WATCHED';
    mentions(check(parseJson(JSON.stringify(d).replace('"WATCHED"', '50.0'))), "'watched' must be an integer >= 0 (got 50.0)");
  });
  test('the same file with a plain integer passes', () => {
    const d = structuredClone(SAMPLE);
    season(d, 'denziman').watched = 'WATCHED';
    assert.deepEqual(check(parseJson(JSON.stringify(d).replace('"WATCHED"', String(season(SAMPLE, 'denziman').watched)))), []);
  });
  test('short blank', () => fails(broken((d) => { season(d, 'denziman').short = ' '; })));
  test('special year as a string', () => fails(broken((d) => { d.specials[0].year = '1991'; })));
  test('special without a way it came out, or with an unknown one', () => {
    fails(broken((d) => { delete d.specials[0].format; }));
    mentions(broken((d) => { d.specials[0].format = 'vhs'; }), "'format' must be one of");
  });
  test('special released is not a day', () => {
    for (const day of [null, '1980', '1980-02-31']) fails(broken((d) => { d.specials[0].released = day; }));
    fails(broken((d) => { d.specials[0].released = '1981-07-12'; })); // not in its year
  });
  test('special shows_after must name a season and one of its episodes', () => {
    for (const at of [null, 23, { season: 'nope', episode: 1 }, { season: 'denziman', episode: 52 }, { season: 'denziman' }])
      fails(broken((d) => { d.specials[0].shows_after = at; }));
  });
  test('specials out of the order they came out', () => fails(broken((d) => { d.specials.reverse(); })));
  test('a special can be put away, a season cannot', () => {
    assert.deepEqual(broken((d) => { d.specials.at(-1).status = 'skipped'; }), []);
    fails(broken((d) => { season(d, 'denziman').status = 'skipped'; }));
  });
  test("a special is never 'next'", () => fails(broken((d) => { d.specials[0].status = 'next'; })));
  test('a list where text belongs is reported, not a crash', () =>
    mentions(broken((d) => { season(d, 'denziman').status = ['x']; }), "'status' must be one of"));
});

describe('rules', () => {
  test('watched above episodes', () => fails(broken((d) => { season(d, 'denziman').watched = 99; })));
  test('two seasons watching', () =>
    fails(broken((d) => Object.assign(season(d, 'kiramager'), { status: 'watching', watched: 3 }))));
  test('a ranked season that is not done', () => fails(broken((d) => { d.rankings.push('kiramager'); })));
  test('a special after an unknown season', () => fails(broken((d) => { d.specials[0].after = 'nope'; })));
  test('a finished watch-through allows a done current item', () => {
    assert.deepEqual(broken((d) => {
      for (const s of d.seasons) {
        const eps = s.episodes || 1;
        Object.assign(s, { status: 'done', watched: eps, episodes: eps });
      }
      for (const sp of d.specials) sp.status = 'done';
      d.current.id = d.seasons[d.seasons.length - 1].id;
    }), []);
  });
  test('a done current item is rejected while items remain', () =>
    fails(broken((d) => { d.current.id = 'zyuranger'; })));
  test('current names nothing', () => fails(broken((d) => { d.current.id = 'nope'; })));
});
