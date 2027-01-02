// The crew's logbooks: every thought belongs to a season he has started, to episodes he has seen, and has its picture; and the pages hold all of them. Run: node --test
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { ROOT } from './validate.mjs';
import { EDGE, LINE, MARGIN, SKETCHES, layOut, strings } from '../js/logbook-pages.js';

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
  const covers = read('js/logbook.js').match(/COVERS = new Set\(\[([^\]]+)\]/)[1].match(/[a-z-]+/g);
  for (const id of covers) assert.ok(has(id) && has(id + '-small') && seasons.some(s => s.id === id), `cover of ${id}`);
  for (const name of ['paper-1', 'paper-2', 'paper-3', 'board']) assert.ok(has(name), name);
});

test('thoughts about the same stretch from about the same day run on under one heading', () => {
  const t = (ep, date) => ({ ep, date, text: 'x' }), heads = list => strings(list).map(({ head, label }) => head ? head[0] : label);
  assert.deepEqual(heads([t('1-9', '2026-12-23'), t('1-9', '2026-12-23'), t('8', '2026-12-23'), t('1-10', '2026-12-24')]), ['Episodes 1 to 9', '', 'Ep 8', 'Eps 1 to 10, Dec 24']);
  assert.deepEqual(heads([t('1', '2026-12-23'), t('2', '2026-12-23'), t('1-9', '2026-12-23')]), ['Episode 1', 'Episode 2', 'Episodes 1 to 9']);
  assert.deepEqual(heads([t('1-9', '2026-12-23'), t('1-9', '2026-12-26'), t(undefined, '2026-12-26')]), ['Episodes 1 to 9', 'Episodes 1 to 9', 'The season']);
});

test('the pages hold every word once and in order, on the lines, and nothing the mechanics left is on top of his words', () => {
  // a made-up hand, a little wider or narrower than the real ones
  for (const wide of [0.036, 0.04, 0.045]) for (const rows of [8, 11, 13, 15]) for (const [id, all] of Object.entries(books)) {
    const pages = layOut(all, rows, text => text.length * wide), said = all.map(() => []); let notes = 0;
    for (const { items, notes: left } of pages) {
      let r = 0; const words = [];
      for (const it of items) { if (it.kind === 'head') { const high = r ? 2 : 1; r += high; continue; } if (it.kind === 'line') { if (!it.gone) said[it.i].push(...it.words.map(w => w.text)); assert.ok(it.words.end <= EDGE + 1e-9 || it.words.length === 1, `${id}: a line runs off the page`); words.push([MARGIN, (r + 1.2) * LINE, it.words.end, (r + 1.8) * LINE]); } r++; }
      assert.ok(r <= rows, `${id}: ${r} lines on a page of ${rows}`); notes += left.length;
      for (const { box: [a, b, c, d], draw, note } of left) for (const [e, f, g, h] of words) assert.ok(a >= g || c <= e || b >= h - 1e-9 || d <= f + 1e-9, `${id}: ${draw ?? note} is on his words`);
    }
    assert.deepEqual(said.map(w => w.join(' ')), all.map(t => t.text)); assert.equal(pages.at(-1).until, all.length); assert.equal(notes, all.flatMap(t => t.scribbles ?? []).length, `${id}: a scribble got lost at ${rows} lines`);
  }
});

test('the sizes of the sketches are the real ones', () => {
  for (const [name, size] of Object.entries(SKETCHES)) { const b = readFileSync(join(ROOT, `assets/logbook/sketch-${name}.webp`)), kind = b.toString('latin1', 12, 16); const real = kind === 'VP8X' ? [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)] : kind === 'VP8L' ? [1 + (b.readUInt32LE(21) & 0x3fff), 1 + (b.readUInt32LE(21) >> 14 & 0x3fff)] : [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff]; assert.deepEqual(size, real, name); }
  for (const { draw } of Object.values(books).flat().flatMap(t => t.scribbles ?? [])) if (draw) assert.ok(SKETCHES[draw], `no size for ${draw}`);
});
