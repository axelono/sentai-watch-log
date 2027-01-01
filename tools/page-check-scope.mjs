// How much of the page check a change needs (.github/workflows/page-check.yml). A change that only touches keys gets the
// short one: the page loads, the button logs, and each changed key's film plays to its end. Anything else, and anything
// that can't be read, gets the full one. Run: node tools/page-check-scope.mjs [commit before]; without one it compares a
// pull request's merge commit with the branch it goes into. Prints lines for $GITHUB_OUTPUT: script=... and keys=...
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const KEY = /^keys\/seasons\/([a-z0-9-]+)\.js$/;
const BESIDE = /^(docs|assets\/references)\//;
// The one list in each of these shared files that a new key adds itself to. The rest of the file is the page's.
const LISTS = {
  'js/timeline.js': { list: /const LAST = \{([^{}]*)\};/g, entry: /^(?:'([a-z0-9-]+)'|([a-z0-9]+)): \d+(?:\.\d+)?$/ },
  'keys/key-turn-kit.js': { list: /const MODELLED = \[([^[\]]*)\];/g, entry: /^'([a-z0-9-]+)'$/ }
};

// The keys whose entry differs, or null when anything else in the file does.
function listed({ list, entry }, before, after) {
  const read = text => {
    const found = [...text.matchAll(list)];
    if (found.length !== 1) return null;
    const entries = new Map();
    for (const item of found[0][1].split(',').map(s => s.trim())) {
      const id = item.match(entry);
      if (!id) return null;
      entries.set(id[1] ?? id[2], item);
    }
    return { entries, rest: text.replace(list, '') };
  };
  const a = read(before), b = read(after);
  if (!a || !b || a.rest !== b.rest) return null;
  return [...new Set([...a.entries.keys(), ...b.entries.keys()])].filter(id => a.entries.get(id) !== b.entries.get(id));
}

// changes: [{ status: 'M', path }]; textOf(path) gives that file's [before, after]
export function scope(changes, textOf) {
  const keys = new Set();
  let short = changes.length > 0;
  for (const { status, path } of changes) {
    const id = path.match(KEY)?.[1];
    if (id && (status === 'A' || status === 'M')) keys.add(id);
    else if (LISTS[path] && status === 'M') {
      const ids = listed(LISTS[path], ...textOf(path));
      if (ids) ids.forEach(one => keys.add(one)); else short = false;
    } else if (!BESIDE.test(path)) short = false;
  }
  return { short, keys: [...keys] };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  let found = { short: false, keys: [] };
  try {
    const git = (...args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 1 << 28 });
    const before = process.argv[2] || 'HEAD^1';
    if (process.argv[2]) git('fetch', '--quiet', '--depth=1', 'origin', before);
    const parts = git('diff', '--name-status', '--no-renames', '-z', before, 'HEAD').split('\0').slice(0, -1), changes = [];
    for (let i = 0; i < parts.length; i += 2) changes.push({ status: parts[i], path: parts[i + 1] });
    found = scope(changes, path => [git('show', `${before}:${path}`), git('show', `HEAD:${path}`)]);
  } catch (error) {
    console.error('The changed files could not be read, so the full check runs.', error.message);
  }
  console.log(`script=test:${found.short ? 'key' : 'page'}\nkeys=${found.keys.join(',')}`);
}
