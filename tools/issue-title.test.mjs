// Tests for what the page's log button sends. Run: node --test
//
// The button (js/log-button.js) starts the log workflow with a command; the workflow turns it into the
// title "log: <command>", the same title a hand-opened "log: ..." issue carries, and passes it to
// tools/log.mjs unchanged. These tests press the button, as the page would, through the whole real
// log, and check how log.mjs's command line treats the title around it.
import assert from 'node:assert/strict';
import { copyFileSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, test } from 'node:test';
import * as log from './log.mjs';
import { filmsOut } from '../js/films-out.js';
import { ROOT } from './validate.mjs';

const REAL = join(ROOT, 'data', 'sentai.json');

function run(...argv) {
  const lines = [];
  const code = log.main(argv, (s) => lines.push(s));
  return [code, lines.join('\n')];
}

// What the workflow hands tools/log.mjs for a dispatched command: format('log: {0}', inputs.command).
const title = (command) => 'log: ' + command;

// The command js/log-button.js builds for the season being watched, or null when nothing is left.
function buttonCommand(data) {
  const cur = data.current.id;
  const season = data.seasons.find((s) => s.id === cur);
  if (season && season.status !== 'done') return `episode ${season.id} ${season.watched + 1}`;
  return null;
}

describe('button titles', () => {
  let dir;
  let file;
  const read = () => JSON.parse(readFileSync(file, 'utf8'));
  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'titles-'));
    file = join(dir, 'sentai.json');
    copyFileSync(REAL, file);
  });
  afterEach(() => rmSync(dir, { recursive: true, force: true }));

  test('js/log-button.js still builds the commands tested here, and the workflow turns them into titles', () => {
    const app = readFileSync(join(ROOT, 'js', 'log-button.js'), 'utf8');
    assert.ok(app.includes("command = 'episode ' + season.id + ' ' + n;"));
    assert.ok(app.includes('dispatchLog(command, '));
    assert.ok(readFileSync(join(ROOT, 'js', 'films.js'), 'utf8').includes("send('special ' + film.id, "));
    assert.ok(readFileSync(join(ROOT, 'js', 'films.js'), 'utf8').includes("send('skip ' + film.id, "));
    const wf = readFileSync(join(ROOT, '.github', 'workflows', 'log-from-issue.yml'), 'utf8');
    assert.ok(wf.includes("format('log: {0}', inputs.command)"));
  });

  test('pressing the button walks the whole log', () => {
    // Press the button for every remaining episode, as the page would, without ever marking a film; then tear every ticket.
    let presses = 0;
    for (let command = buttonCommand(read()); command; command = buttonCommand(read())) {
      const [code, out] = run(title(command), '--file', file);
      assert.equal(code, 0, `${command}: ${out}`);
      presses++;
    }
    assert.ok(read().seasons.every((s) => s.status === 'done'));
    for (let film = filmsOut(read().seasons, read().specials)[0]; film; film = filmsOut(read().seasons, read().specials)[0]) {
      const [code, out] = run(title(`special ${film.id}`), '--file', file);
      assert.equal(code, 0, `${film.id}: ${out}`);
    }
    const data = read();
    assert.ok(data.specials.every((sp) => sp.status === 'done'));
    assert.ok(presses > 0);
  });

  test('the prefix takes any case and spacing', () => {
    for (const t of ['log: episode denziman 2', 'Log:episode denziman 2', 'LOG:   episode denziman 2']) {
      const [code, out] = run(t, '--file', file, '--dry-run');
      assert.equal(code, 0, `${t}: ${out}`);
    }
  });

  test('a dry run writes nothing', () => {
    const before = readFileSync(file);
    run('log: episode denziman 3', '--file', file, '--dry-run');
    assert.deepEqual(readFileSync(file), before);
  });

  test('a real run writes in the saved format', () => {
    const [code] = run('log: episode denziman 3', '--file', file);
    assert.equal(code, 0);
    const text = readFileSync(file, 'utf8');
    assert.equal(text, log.dump(JSON.parse(text)));
    assert.equal(JSON.parse(text).seasons[0].watched, 3);
  });

  test('a bad title changes nothing and says why', () => {
    const before = readFileSync(file);
    for (const t of ['log: episode nosuchseason 1', 'log: dance', 'log:', 'log: episode denziman 999']) {
      const [code, out] = run(t, '--file', file);
      assert.equal(code, 2, t);
      assert.ok(out.startsWith('ERROR:'), out);
    }
    assert.deepEqual(readFileSync(file), before);
  });

  test('the button only moves the count forward, as the workflow runs it', () => {
    run('log: episode denziman 20', '--file', file);
    const before = readFileSync(file);
    const [code, out] = run('--only-forward', 'log: episode denziman 19', '--file', file);
    assert.equal(code, 0, out);
    assert.deepEqual(readFileSync(file), before);
    const wf = readFileSync(join(ROOT, '.github', 'workflows', 'log-from-issue.yml'), 'utf8');
    assert.ok(wf.includes("ONLY_FORWARD: \"${{ github.event_name == 'workflow_dispatch' && '--only-forward' || '' }}\""));
    assert.ok(wf.includes('node tools/log.mjs $ONLY_FORWARD "$TITLE"'));
  });

  test('the workflow only logs for the owner, from an issue or from the button', () => {
    const wf = readFileSync(join(ROOT, '.github', 'workflows', 'log-from-issue.yml'), 'utf8');
    // hand-opened "log: ..." issues (undo, rank, a device without a token) keep working
    assert.match(wf, /^  issues:\n    types: \[opened\]/m);
    assert.ok(wf.includes('github.event.issue.user.login == github.repository_owner'));
    assert.ok(wf.includes("startsWith(github.event.issue.title, 'log:')"));
    // the button's direct start
    assert.match(wf, /^  workflow_dispatch:\n    inputs:\n      command:/m);
    assert.ok(wf.includes("github.event_name == 'workflow_dispatch' && github.actor == github.repository_owner"));
  });
});
