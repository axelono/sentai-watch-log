#!/usr/bin/env node
// Undo the last logged change to data/sentai.json (the "log: undo" issue).
//
// It only undoes a change the watch-log bot made from a "log: ..." issue, and only when that
// change is still the newest change to the data file. So it never throws away a hand edit, a
// merged pull request, or anything logged after it. Running it twice in a row does not undo
// two logs: the newest change is then the undo itself, and it refuses.
//
//   node tools/undo.mjs            restore the file and print what was undone
//   node tools/undo.mjs --dry-run  only print what would be undone
//
// Exit codes: 0 done, 2 nothing safe to undo.
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ROOT } from './validate.mjs';
import { followLog } from './photo-days.mjs';

export const BOT = 'watch-log bot';
export const DATA = 'data/sentai.json';

export class UndoError extends Error {}

const git = (repo, ...args) =>
  execFileSync('git', ['-C', String(repo), ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });

// [sha, author, subject] of the newest commit that touched the data file.
function lastChange(repo) {
  const out = git(repo, 'log', '-1', '--format=%H%x00%an%x00%s', '--', DATA).trim();
  if (!out) throw new UndoError('the data file has no history');
  const [sha, author, ...rest] = out.split('\x00');
  return [sha, author, rest.join('\x00')];
}

export function undo(repo, dryRun = false) {
  const [sha, author, subject] = lastChange(repo);
  if (author !== BOT || !subject.toLowerCase().startsWith('log:'))
    throw new UndoError(`the newest change to the log was not made by the log button: “${subject}”`);
  if (subject.toLowerCase().startsWith('log: undo'))
    throw new UndoError('the newest change is already an undo; log the right value instead');
  let before;
  try {
    before = git(repo, 'show', `${sha}^:${DATA}`);
  } catch {
    throw new UndoError('that change created the data file; there is nothing before it');
  }
  if (!dryRun) { writeFileSync(join(String(repo), DATA), before, 'utf8'); followLog(join(String(repo), DATA)); }
  return `Undid “${subject}”`;
}

export function main(argv, print = console.log) {
  let dryRun = false;
  let repo = ROOT;
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--dry-run') dryRun = true;
    else if (argv[i] === '--repo' && i + 1 < argv.length) repo = argv[++i];
    else if (argv[i].startsWith('--repo=')) repo = argv[i].slice('--repo='.length);
    else {
      console.error(`usage: undo.mjs [--dry-run] [--repo REPO]\nundo.mjs: error: unrecognized arguments: ${argv[i]}`);
      return 2;
    }
  }
  try {
    print(undo(repo, dryRun));
  } catch (e) {
    if (!(e instanceof UndoError)) throw e;
    print(`ERROR: ${e.message}`);
    return 2;
  }
  return 0;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2));
