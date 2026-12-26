#!/usr/bin/env node
// Log watch progress in data/sentai.json.
//
// Commands (also accepted as an issue title starting with "log:"):
//   episode <season-id> <n>   set that season's watched count to n (idempotent)
//   special <special-id>      mark a special as watched (idempotent)
//   unspecial <special-id>    undo a special
//   rank <id> <pos>           put a finished season or special at that place in its ranking
//                             (1 = best; seasons and specials are ranked separately);
//                             moves it if it is already ranked
//   unrank <id>               take a season or special out of its ranking
//   note <id> <text>          set the one-line note shown beside a season or special
//   note <id>                 clear that note
// Options:
//   --file PATH               data file to edit (default data/sentai.json)
//   --dry-run                 print the result instead of writing it
//   --only-forward            an episode number below the one saved changes nothing (the page's log button: a page
//                             opened before the last log would otherwise put the count back)
//
// Only `watched` counts and special `done` flags are stored decisions. Every status and the
// current pointer are derived from them by walking the watch order, so the file always ends up
// consistent with docs/DATA.md and passes tools/validate.mjs.
import { readFileSync, writeFileSync } from 'node:fs';
import { isAbsolute, join } from 'node:path';
import { followLog } from './photo-days.mjs';
import { fileURLToPath } from 'node:url';
import { Float, ROOT, check, parseJson } from './validate.mjs';

export class LogError extends Error {}

const nameOf = (item) => (Object.prototype.hasOwnProperty.call(item, 'short') ? item.short : item.title);

// The watch-order steps: ['ep', season, k] and ['sp', special].
export function* watchOrder(data) {
  const bySeason = new Map();
  for (const sp of data.specials) {
    if (!bySeason.has(sp.after)) bySeason.set(sp.after, []);
    bySeason.get(sp.after).push(sp);
  }
  for (const s of data.seasons) {
    const eps = s.episodes;
    if (!Number.isInteger(eps)) throw new LogError(`season '${s.id}' has no episode count; fill it in before logging`);
    const attached = bySeason.get(s.id) || [];
    const mid = attached.filter((x) => x.after_episode).sort((a, b) => a.after_episode - b.after_episode);
    const end = attached.filter((x) => !x.after_episode);
    for (let k = 1; k <= eps; k++) {
      yield ['ep', s, k];
      for (const sp of mid) if (sp.after_episode === k) yield ['sp', sp];
    }
    for (const sp of end) yield ['sp', sp];
  }
}

// Derive every status and current.id from watched counts and done specials.
export function normalize(data) {
  let firstOpen = null;
  for (const step of watchOrder(data)) {
    const done = step[0] === 'ep' ? step[1].watched >= step[2] : step[1].status === 'done';
    if (!done) { firstOpen = step; break; }
  }
  for (const s of data.seasons) {
    if (s.watched >= s.episodes) s.status = 'done';
    else if (s.watched > 0) s.status = 'watching';
    else s.status = 'planned';
  }
  for (const sp of data.specials) if (sp.status !== 'done') sp.status = 'planned';

  if (firstOpen === null) {
    // Everything watched: keep the pointer on the last season, which is done.
    data.current = { id: data.seasons[data.seasons.length - 1].id };
    return;
  }
  const item = firstOpen[1];
  data.current = { id: item.id };
  if (firstOpen[0] !== 'ep' || item.watched === 0) item.status = 'next';
}

export function apply(data, command, { onlyForward = false } = {}) {
  const words = command.split(/\s+/).filter(Boolean);
  if (!words.length) throw new LogError('empty command');
  const verb = words[0].toLowerCase();
  const args = words.slice(1);
  const seasons = new Map(data.seasons.map((s) => [s.id, s]));
  const specials = new Map(data.specials.map((sp) => [sp.id, sp]));
  const find = (id) => seasons.get(id) || specials.get(id);
  let summary;

  if (verb === 'episode') {
    if (args.length !== 2 || !/^\d+$/.test(args[1])) throw new LogError('usage: episode <season-id> <n>');
    const sid = args[0].toLowerCase();
    const n = Number(args[1]);
    if (!seasons.has(sid)) throw new LogError(`unknown season '${sid}'`);
    const s = seasons.get(sid);
    if (!Number.isInteger(s.episodes)) throw new LogError(`season '${sid}' has no episode count`);
    if (n > s.episodes) throw new LogError(`${sid} has ${s.episodes} episodes, cannot log ${n}`);
    if (onlyForward && n < s.watched) return `${nameOf(s)} is already at ${s.watched} / ${s.episodes}. Nothing changed.`;
    s.watched = n;
    summary = `${nameOf(s)}: ${n} / ${s.episodes} episodes`;
  } else if (verb === 'special' || verb === 'unspecial') {
    if (args.length !== 1) throw new LogError(`usage: ${verb} <special-id>`);
    const spid = args[0].toLowerCase();
    if (!specials.has(spid)) throw new LogError(`unknown special '${spid}'`);
    specials.get(spid).status = verb === 'special' ? 'done' : 'planned';
    summary = `${specials.get(spid).title}: ${verb === 'special' ? 'watched' : 'not watched'}`;
  } else if (verb === 'rank' || verb === 'unrank') {
    const want = verb === 'rank' ? 2 : 1;
    if (args.length !== want || (verb === 'rank' && !/^[1-9]\d*$/.test(args[1])))
      throw new LogError(verb === 'rank' ? 'usage: rank <id> <position>' : 'usage: unrank <id>');
    const rid = args[0].toLowerCase();
    const item = find(rid);
    if (!item) throw new LogError(`unknown season or special '${rid}'`);
    const [key, kind] = seasons.has(rid) ? ['rankings', 'season'] : ['special_rankings', 'special'];
    const name = nameOf(item);
    const ranks = data[key].filter((r) => r !== rid);
    if (verb === 'unrank') {
      if (ranks.length === data[key].length) throw new LogError(`${rid} is not ranked`);
      data[key] = ranks;
      return `${name}: taken out of the ${kind} ranking`;
    }
    if (item.status !== 'done') throw new LogError(`${rid} is not finished yet; only finished items can be ranked`);
    const pos = Math.min(Number(args[1]), ranks.length + 1);
    ranks.splice(pos - 1, 0, rid);
    data[key] = ranks;
    return `${name}: ${kind} ranking #${pos} of ${ranks.length}`;
  } else if (verb === 'note') {
    if (!args.length) throw new LogError('usage: note <id> <text>');
    const rid = args[0].toLowerCase();
    const item = find(rid);
    if (!item) throw new LogError(`unknown season or special '${rid}'`);
    const text = args.slice(1).join(' ').trim() || null;
    item.note = text;
    return `${nameOf(item)}: note ${text ? 'set to “' + text + '”' : 'cleared'}`;
  } else {
    throw new LogError(`unknown command '${verb}' (use episode, special, unspecial, rank, unrank or note)`);
  }

  normalize(data);
  return `${summary}. Up next: ${nameOf(find(data.current.id))}`;
}

// One JSON value on one line, spaced as ", " and ": " (the file's saved format).
function line(v) {
  if (v instanceof Float) return String(v);
  if (Array.isArray(v)) return '[' + v.map(line).join(', ') + ']';
  if (v !== null && typeof v === 'object')
    return '{' + Object.entries(v).map(([k, x]) => JSON.stringify(k) + ': ' + line(x)).join(', ') + '}';
  return JSON.stringify(v);
}

// The saved format: one top-level key per line, and one season or special per line.
export function dump(data) {
  const block = (v) => '[\n' + v.map((x) => '    ' + line(x)).join(',\n') + '\n  ]';
  return '{\n' + Object.entries(data).map(([k, v]) =>
    `  ${JSON.stringify(k)}: ` + (k === 'seasons' || k === 'specials' ? block(v) : line(v))).join(',\n') + '\n}\n';
}

const USAGE = 'usage: log.mjs [--file FILE] [--dry-run] [--only-forward] command [command ...]';

function parseArgs(argv) {
  const out = { command: [], file: 'data/sentai.json', dryRun: false, onlyForward: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--') { out.command.push(...argv.slice(i + 1)); break; }
    if (a === '--dry-run') out.dryRun = true;
    else if (a === '--only-forward') out.onlyForward = true;
    else if (a === '--file') {
      if (i + 1 >= argv.length) return { error: 'argument --file: expected one argument' };
      out.file = argv[++i];
    } else if (a.startsWith('--file=')) out.file = a.slice('--file='.length);
    else if (a === '-h' || a === '--help') return { help: true };
    else if (a.startsWith('-') && !/^-\d/.test(a)) return { error: `unrecognized arguments: ${a}` };
    else out.command.push(a);
  }
  if (!out.command.length) return { error: 'the following arguments are required: command' };
  return out;
}

export function main(argv, print = console.log) {
  const a = parseArgs(argv);
  if (a.help) {
    print(readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(1)
      .filter((l) => l.startsWith('//')).map((l) => l.replace(/^\/\/ ?/, '')).join('\n'));
    return 0;
  }
  if (a.error) {
    console.error(`${USAGE}\nlog.mjs: error: ${a.error}`);
    return 2;
  }
  const command = a.command.join(' ').trim().replace(/^log:\s*/i, '');
  const path = isAbsolute(a.file) ? a.file : join(ROOT, a.file);
  const data = parseJson(readFileSync(path, 'utf8'));
  let message;
  try {
    message = apply(data, command, a);
  } catch (e) {
    if (!(e instanceof LogError)) throw e;
    print(`ERROR: ${e.message}`);
    return 2;
  }
  const errors = check(data);
  if (errors.length) {
    print('ERROR: result breaks the data rules:\n  - ' + errors.join('\n  - '));
    return 3;
  }
  if (!a.dryRun) { writeFileSync(path, dump(data), 'utf8'); followLog(path); }
  print(message);
  return 0;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2));
