#!/usr/bin/env node
// Check the watch-log data files against the rules in docs/DATA.md.
//
// Usage: node tools/validate.mjs [file ...]
// With no arguments it checks data/sentai.json and data/sample.json.
// Exits with status 1 if any rule is broken.
import { readFileSync } from 'node:fs';
import { dirname, isAbsolute, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const STATUSES = ['done', 'next', 'planned', 'watching'];
const ERAS = ['Heisei', 'Reiwa', 'Showa'];
const SPECIAL_STATUSES = [...STATUSES, 'skipped'].sort(); // put away unwatched ("not for me")
const SPECIAL_TYPES = ['movie', 'special', 'vcinema', 'vs'];
const SPECIAL_FORMATS = ['3d', 'cinema', 'disc', 'tape', 'tv']; // how it first came out: what hangs on the page's screen
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

// JSON.parse turns 50.0 into 50, so a non-integer literal is kept as a Float to fail the
// integer checks the same way it would in the data file. Its value still compares as a number.
export class Float {
  constructor(value) { this.value = value; }
  valueOf() { return this.value; }
  toString() { return Number.isInteger(this.value) ? `${this.value}.0` : String(this.value); }
}

export function parseJson(text) {
  return JSON.parse(text, (key, value, context) =>
    typeof value === 'number' && context && !/^-?\d+$/.test(context.source) ? new Float(value) : value);
}

export function readJson(path) {
  return parseJson(readFileSync(path, 'utf8'));
}

export const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v) && !(v instanceof Float);
const has = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const isInt = (v) => Number.isInteger(v);
const isText = (v) => typeof v === 'string' && v.trim() !== '';

export function typeName(v) {
  if (v === null) return 'NoneType';
  if (v instanceof Float) return 'float';
  if (Array.isArray(v)) return 'list';
  if (typeof v === 'object') return 'dict';
  if (typeof v === 'string') return 'str';
  if (typeof v === 'boolean') return 'bool';
  return Number.isInteger(v) ? 'int' : 'float';
}

// Values in messages read the same as before the move to Node: 'text', None, [1, 2], {'a': 1}.
export function repr(v) {
  if (v === null) return 'None';
  if (v === true) return 'True';
  if (v === false) return 'False';
  if (typeof v === 'string') {
    const q = v.includes("'") && !v.includes('"') ? '"' : "'";
    const body = v.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/\r/g, '\\r').replace(/\t/g, '\\t');
    return q + (q === "'" ? body.replace(/'/g, "\\'") : body) + q;
  }
  if (Array.isArray(v)) return '[' + v.map(repr).join(', ') + ']';
  if (isObject(v)) return '{' + Object.entries(v).map(([k, x]) => `${repr(k)}: ${repr(x)}`).join(', ') + '}';
  return String(v);
}

const oneOf = (list) => `one of ${repr(list)}`;
const slug = (v) => typeof v === 'string' && SLUG.test(v);

const isDay = (v) => typeof v === 'string' && /^\d{4}-\d\d-\d\d$/.test(v) && new Date(v + 'T00:00:00Z').toJSON()?.slice(0, 10) === v;

// Field specs: [name, required, nullable, type check, type description]
const SEASON_FIELDS = [
  ['id', true, false, slug, 'a lowercase slug'],
  ['title', true, false, isText, 'a non-empty string'],
  ['short', false, false, isText, 'a non-empty string'],
  ['year', true, false, isInt, 'an integer'],
  ['era', true, false, (v) => ERAS.includes(v), oneOf(ERAS)],
  ['episodes', true, true, (v) => isInt(v) && v > 0, 'a positive integer or null'],
  ['watched', true, false, (v) => isInt(v) && v >= 0, 'an integer >= 0'],
  ['status', true, false, (v) => STATUSES.includes(v), oneOf(STATUSES)],
  ['note', true, true, isText, 'a non-empty string or null'],
  ['enamel_episode', false, true, (v) => isInt(v) && v >= 1, 'a positive integer or null'],
  ['launch', false, false, (v) => v === true, 'true (leave it out otherwise)'],
];
const SPECIAL_FIELDS = [
  ['id', true, false, slug, 'a lowercase slug'],
  ['title', true, false, isText, 'a non-empty string'],
  ['year', true, false, isInt, 'an integer'],
  ['type', true, false, (v) => SPECIAL_TYPES.includes(v), oneOf(SPECIAL_TYPES)],
  ['format', true, false, (v) => SPECIAL_FORMATS.includes(v), oneOf(SPECIAL_FORMATS)],
  ['released', true, false, isDay, 'a date like "1980-07-12"'],
  ['after', true, false, isText, 'a season id'],
  ['shows_after', true, false, (v) => isObject(v) && isText(v.season) && isInt(v.episode) && v.episode >= 1, '{ season, episode }'],
  ['status', true, false, (v) => SPECIAL_STATUSES.includes(v), oneOf(SPECIAL_STATUSES)],
  ['note', false, true, isText, 'a non-empty string or null'],
];

// Report missing/null/mistyped fields. Returns true if all present fields are valid.
function checkFields(obj, spec, where, err) {
  let ok = true;
  for (const [name, required, nullable, test, desc] of spec) {
    if (!has(obj, name)) {
      if (required) { err(`${where}: missing required field '${name}'`); ok = false; }
      continue;
    }
    const v = obj[name];
    if (v === null) {
      if (!nullable) { err(`${where}: '${name}' cannot be null (must be ${desc})`); ok = false; }
      continue;
    }
    if (!test(v)) { err(`${where}: '${name}' must be ${desc} (got ${repr(v)})`); ok = false; }
  }
  return ok;
}

export function check(data) {
  const errors = [];
  const err = (e) => errors.push(e);

  // Container shapes first: nothing below may iterate a non-list or read a non-object.
  if (!isObject(data)) return ['top level must be a JSON object'];
  const shapes = { current: 'object', seasons: 'array', specials: 'array', rankings: 'array', special_rankings: 'array' };
  for (const [key, kind] of Object.entries(shapes)) {
    if (!has(data, key)) err(`missing top-level field '${key}'`);
    else if (kind === 'object' ? !isObject(data[key]) : !Array.isArray(data[key]))
      err(`'${key}' must be ${kind === 'object' ? 'an object' : 'an array'} (got ${typeName(data[key])})`);
  }
  if (errors.length) return errors;
  for (const key of ['seasons', 'specials'])
    data[key].forEach((item, n) => { if (!isObject(item)) err(`${key}[${n}] must be an object (got ${typeName(item)})`); });
  for (const key of ['rankings', 'special_rankings'])
    data[key].forEach((rid, n) => { if (typeof rid !== 'string') err(`${key}[${n}] must be an id string (got ${typeName(rid)})`); });
  if (errors.length) return errors;

  const { seasons, specials } = data;
  const ids = new Map();

  // Seasons
  // 41 seasons install the robot's 41 parts; the 42nd, the launch season (Zenkaiger), comes last and installs none.
  if (seasons.length !== 42) err(`expected 42 seasons, found ${seasons.length}`);
  const launches = seasons.filter((s) => isObject(s) && s.launch === true);
  if (launches.length !== 1 || seasons[seasons.length - 1]?.launch !== true) err('exactly one season, the last, must have launch: true');
  let lastYear = 0;
  seasons.forEach((s, n) => {
    const sid = s.id;
    const where = typeof sid === 'string' ? `season '${sid}'` : `seasons[${n}]`;
    const valid = checkFields(s, SEASON_FIELDS, where, err);
    if (typeof sid === 'string') {
      if (ids.has(sid)) err(`${where}: duplicate id`);
      ids.set(sid, s);
    }
    if (!valid) return; // cross-field rules need well-typed fields
    if (s.year < lastYear) err(`${where}: seasons must be in broadcast order`);
    lastYear = s.year;
    const { episodes: eps, watched, status } = s;
    if (eps !== null && watched > eps) err(`${where}: watched (${watched}) is above episodes (${eps})`);
    if ((status === 'planned' || status === 'next') && watched !== 0) err(`${where}: status '${status}' requires watched = 0`);
    if (status === 'watching') {
      if (watched === 0) err(`${where}: status 'watching' requires watched > 0`);
      if (eps !== null && watched >= eps) err(`${where}: status 'watching' requires watched < episodes`);
    }
    if (status === 'done') {
      if (eps === null) err(`${where}: status 'done' requires episodes to be filled in`);
      else if (watched !== eps) err(`${where}: status 'done' requires watched = episodes`);
    }
    const ee = s.enamel_episode;
    if (isInt(ee) && eps !== null && ee > eps) err(`${where}: enamel_episode (${ee}) is above episodes (${eps})`);
  });
  if (seasons.filter((s) => s.status === 'watching').length > 1) err("more than one season is 'watching'");

  // Specials
  const seenSpecial = new Set();
  let lastDay = '', lastAt = 0;
  specials.forEach((sp, n) => {
    const sid = sp.id;
    const where = typeof sid === 'string' ? `special '${sid}'` : `specials[${n}]`;
    const valid = checkFields(sp, SPECIAL_FIELDS, where, err);
    if (typeof sid === 'string') {
      if (ids.has(sid) || seenSpecial.has(sid)) err(`${where}: duplicate id`);
      seenSpecial.add(sid);
    }
    if (!valid) return;
    const after = sp.after;
    if (!ids.has(after)) { err(`${where}: 'after' must be a season id (got ${repr(after)})`); return; }
    if (sp.year !== Number(sp.released.slice(0, 4))) err(`${where}: released (${sp.released}) is not in its year (${sp.year})`);
    if (sp.released < lastDay) err(`${where}: specials must be in the order they came out`);
    lastDay = sp.released;
    const { season: on, episode: ep } = sp.shows_after;
    if (!ids.has(on)) { err(`${where}: 'shows_after' must name a season id (got ${repr(on)})`); return; }
    const eps = ids.get(on).episodes;
    if (isInt(eps) && ep > eps) err(`${where}: shows_after episode (${ep}) is above ${on}'s episodes (${eps})`);
    const at = seasons.findIndex((s) => s.id === on) * 1000 + ep;
    if (at < lastAt) err(`${where}: shows up before a film that came out earlier`);
    lastAt = at;
  });
  if (specials.filter((sp) => sp.status === 'watching').length > 1) err("more than one special is 'watching'");

  // Current pointer and 'next'
  const cur = has(data.current, 'id') ? data.current.id : null;
  if (typeof cur !== 'string' || !ids.has(cur)) {
    err(`current.id ${repr(cur)} does not name a season`);
  } else if (!['next', 'watching'].includes(ids.get(cur).status)) {
    const everythingDone = seasons.every((x) => x.status === 'done');
    if (!everythingDone) err(`current item '${cur}' must have status 'next' or 'watching'`);
  }
  if (specials.some((sp) => sp.status === 'next')) err("a special is never 'next': films wait in their own log");
  const nexts = [...ids].filter(([, x]) => x.status === 'next').map(([i]) => i);
  if (nexts.length > 1) err(`more than one item is 'next': ${repr(nexts)}`);
  if (nexts.length && nexts[0] !== cur) err(`'${nexts[0]}' is 'next' but is not current.id`);

  // Rankings
  for (const rid of data.rankings) {
    if (!ids.has(rid)) err(`rankings: unknown season id ${repr(rid)}`);
    else if (ids.get(rid).status !== 'done') err(`rankings: '${rid}' is ranked but not done`);
  }
  if (new Set(data.rankings).size !== data.rankings.length) err('rankings: duplicate season');
  const specialIds = new Map(specials.map((sp) => [has(sp, 'id') ? sp.id : null, sp]));
  for (const rid of data.special_rankings) {
    if (!specialIds.has(rid)) err(`special_rankings: unknown special id ${repr(rid)}`);
    else if (specialIds.get(rid).status !== 'done') err(`special_rankings: '${rid}' is ranked but not done`);
  }
  if (new Set(data.special_rankings).size !== data.special_rankings.length) err('special_rankings: duplicate special');

  return errors;
}

export function main(argv, print = console.log) {
  const files = argv.length ? argv : ['data/sentai.json', 'data/sample.json'];
  let failed = false;
  for (const name of files) {
    const path = isAbsolute(name) ? name : join(ROOT, name);
    let data;
    try {
      data = readJson(path);
    } catch (e) {
      print(`FAIL ${name}: cannot read JSON (${e.message})`);
      failed = true;
      continue;
    }
    const errors = check(data);
    if (errors.length) {
      failed = true;
      print(`FAIL ${name}`);
      for (const e of errors) print(`  - ${e}`);
    } else {
      print(`OK   ${name}`);
    }
  }
  return failed ? 1 : 0;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2));
