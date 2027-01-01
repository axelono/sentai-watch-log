// The crew's logbooks: every page belongs to a season he has started, to episodes he has seen, and has its picture. Run: node --test
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { ROOT } from './validate.mjs';

const read = file => readFileSync(join(ROOT, file), 'utf8'), has = name => existsSync(join(ROOT, `assets/logbook/${name}.webp`));
const books = JSON.parse(read('data/logbook.json')), { seasons } = JSON.parse(read('data/sentai.json'));

test('every thought is about episodes already watched, short, dated and in order of its own changes', () => {
  for (const [id, thoughts] of Object.entries(books)) {
    const season = seasons.find(s => s.id === id); assert.ok(season, `${id} is not a season of the log`);
    for (const { ep, date, text, mark, was = [] } of thoughts) {
      if (ep !== undefined) { assert.match(ep, /^\d+(-\d+)?$/); assert.ok(Math.max(...ep.split('-').map(Number)) <= season.watched + 1, `${id}: "${text}" is past episode ${season.watched + 1}, the one he may be watching`); }
      for (const line of [{ date, text }, ...was]) { assert.match(line.date, /^\d{4}-\d\d-\d\d$/); assert.ok(line.text.length && line.text.length <= 145, `${id}: too long for a page: "${line.text}"`); }
      for (const some of Object.values(mark ?? {})) assert.ok(text.includes(some), `${id}: "${some}" is not in "${text}"`);
      assert.ok(was.every(old => old.date <= date), `${id}: a crossed-out line is newer than what replaced it`);
    }
  }
});

test('every sketch, cover and sheet of paper is there', () => {
  for (const { draw } of Object.values(books).flat().flatMap(t => t.scribbles ?? [])) if (draw) assert.ok(has('sketch-' + draw), `no sketch called ${draw}`);
  const covers = [...read('js/logbook.js').match(/COVERS = new Map\(Object\.entries\(\{(.+?)\}\)\)/)[1].matchAll(/([a-z-]+)'?: \[/g)].map(m => m[1]); assert.ok(covers.length >= 5);
  for (const id of covers) assert.ok(has(id) && has(id + '-small') && seasons.some(s => s.id === id), `cover of ${id}`);
  for (const name of ['paper-1', 'paper-2', 'paper-3', 'board']) assert.ok(has(name), name);
});
