// Tests for tools/undo.mjs, on a throwaway git repo. Run: node --test
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, test } from 'node:test';
import { BOT, DATA, UndoError, undo } from './undo.mjs';

describe('undo', () => {
  let repo;
  const git = (...args) => execFileSync('git', ['-C', repo, ...args], { stdio: 'pipe' });
  const commitFile = (file, text, author, subject) => {
    writeFileSync(join(repo, file), text, 'utf8');
    git('add', file);
    git('-c', `user.name=${author}`, '-c', 'user.email=x@example.com', 'commit', '-q', '-m', subject);
  };
  const commit = (text, author, subject) => commitFile(DATA, text, author, subject);
  const data = () => readFileSync(join(repo, DATA), 'utf8');

  beforeEach(() => {
    repo = mkdtempSync(join(tmpdir(), 'undo-'));
    git('init', '-q');
    mkdirSync(join(repo, 'data'));
    commit('v0', 'Axel', 'Add the log');
  });
  afterEach(() => rmSync(repo, { recursive: true, force: true }));

  test('undoes the last log', () => {
    commit('v1', BOT, 'log: episode denziman 1 (#1)');
    commit('v2', BOT, 'log: episode denziman 2 (#2)');
    assert.equal(undo(repo), 'Undid “log: episode denziman 2 (#2)”');
    assert.equal(data(), 'v1');
  });

  test('a dry run changes nothing', () => {
    commit('v1', BOT, 'log: episode denziman 1 (#1)');
    undo(repo, true);
    assert.equal(data(), 'v1');
  });

  test('refuses after a hand edit', () => {
    commit('v1', BOT, 'log: episode denziman 1 (#1)');
    commit('v2', 'Axel', 'Fix a title');
    assert.throws(() => undo(repo), UndoError);
    assert.equal(data(), 'v2');
  });

  test('refuses a second undo', () => {
    commit('v1', BOT, 'log: episode denziman 1 (#1)');
    commit('v0', BOT, 'log: undo (#2)');
    assert.throws(() => undo(repo), UndoError);
  });

  test('commits to other files do not count', () => {
    commit('v1', BOT, 'log: episode denziman 1 (#1)');
    commitFile('README.md', 'hi', 'Axel', 'Docs');
    undo(repo);
    assert.equal(data(), 'v0');
  });

  test('refuses when the log change created the file', () => {
    rmSync(repo, { recursive: true, force: true });
    repo = mkdtempSync(join(tmpdir(), 'undo-'));
    git('init', '-q');
    mkdirSync(join(repo, 'data'));
    commit('v1', BOT, 'log: episode denziman 1 (#1)');
    assert.throws(() => undo(repo), /nothing before it/);
  });
});
