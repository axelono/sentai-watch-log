// How his thoughts fill the pages of a crew logbook (js/logbook.js puts them on paper). Axel, 2027-01-02: "my notes feel too
// isolated, with a lot of space between each page, i like the small crew drawings but i feel if it's a string of thoughts do
// not separate them too much". So thoughts about the same stretch from about the same day run on under one heading, the next
// heading follows on the same page, and a thought that doesn't fit goes over to the next one, like in any notebook.
// data/logbook.json stays one thought to an entry and in his order; nothing here changes a word. Everything is measured in
// page widths, so a page looks the same at any size: only how many lines go on it (rows) depends on the window.
export const LINE = 0.1, MARGIN = 0.1, EDGE = 0.915; // a ruled line, and where writing starts and ends
export const DASH = 0.062, GAP = 0.03;               // the dash before the next thought of a string, and the space after a label
export const SIZE = { ink: 0.08, run: 0.074, note: 0.07 };
// Width and height of the mechanics' sketches (assets/logbook/sketch-*.webp; tools/logbook.test.mjs compares them).
export const SKETCHES = { ace: [208, 162], boom: [240, 198], bubbles: [167, 442], clock: [312, 172], dummy: [250, 219], film: [104, 390], game: [219, 219], hat: [120, 130], landed: [234, 115], masks: [312, 162], phone: [219, 193], route: [312, 390], run: [286, 182], stick: [390, 68], swirl: [234, 120], tally: [260, 104], throw: [598, 312] };

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const day = date => { const [, m, d] = date.split('-'); return `${MONTHS[m - 1]} ${+d}`; };
export const named = (ep, short) => { const eps = String(ep ?? ''); return !eps ? 'The season' : (eps.includes('-') ? (short ? 'Eps ' : 'Episodes ') : short ? 'Ep ' : 'Episode ') + eps.replace('-', ' to '); };

// Which thoughts belong together. A heading about a stretch takes in what he wrote about that stretch, or about an episode of
// it, within a day; a heading about one episode only takes in that episode. Gives each thought its heading, or a label of its
// own where it is about something else than the line above it.
export function strings(all) {
  let head = null, said = null, last = null; const span = ep => { const [a, b = a] = String(ep).split('-').map(Number); return [a, b]; }, time = d => Date.parse(d + 'T00:00Z') / 864e5;
  return all.map(({ ep, date }) => {
    const eps = String(ep ?? ''), same = head && Math.abs(time(date) - time(last)) <= 1 && (eps === head.ep || (eps && head.ep.includes('-') && span(eps)[0] <= span(head.ep)[1] && span(eps)[1] >= span(head.ep)[0]));
    const label = same ? [eps !== said && named(eps, true), date !== last && day(date)].filter(Boolean).join(', ') : ''; if (!same) head = { ep: eps }; said = eps; last = date;
    return same ? { label } : { head: [named(eps), day(date)] };
  });
}

// A thought as the pieces that stay together on a line: words, and the words somebody went round with a pencil.
export function pieces(text, mark) {
  const [kind, some] = Object.entries(mark ?? {})[0] ?? [], at = some ? text.indexOf(some) : -1, plain = t => t.split(' ').map(word => ({ text: word })); if (at < 0) return plain(text);
  const before = text.slice(0, at).split(' '), after = text.slice(at + some.length).split(' '), pre = before.pop(), post = after.shift();
  return [...before.map(t => ({ text: t })), { text: pre + some + post, ring: kind, pre, some, post }, ...after.map(t => ({ text: t }))];
}

// The pages between the first and the last: [{ items, notes, first, until }]. items are headings (two lines high, one at
// the top of a page), lines of writing and empty lines; notes are what the mechanics left, with their place on the page; until is how many thoughts end by
// the foot of it. measure(text, 'ink' | 'run' | 'note') gives a width in page widths.
export function layOut(all, rows, measure) {
  const pages = [], about = strings(all), space = measure(' ', 'ink'); let page, r, ends, full;
  const turn = () => { page = { items: [], notes: [], first: null, until: pages.at(-1)?.until ?? 0 }; pages.push(page); r = 0; ends = []; full = rows; };
  const empty = n => { for (; n > 0; n--) { page.items.push({ kind: 'empty' }); ends[r++] = 0; } };
  const broken = (parts, from) => { const lines = [[]]; let x = MARGIN + from; for (const p of parts) { const w = measure(p.text, 'ink'), gap = lines.at(-1).length ? space : 0; if (x + gap + w > EDGE && (lines.at(-1).length || lines.length === 1 && from)) { lines.at(-1).end = x; lines.push([p]); x = MARGIN + w; } else { lines.at(-1).push(p); x += gap + w; } } lines.at(-1).end = x; return lines; };
  turn();
  // Writes a thought down. false: no room was left on the page for what the mechanics drew beside it.
  function write(t, i, last) {
    const { head, label } = about[i], lead = head ? 0 : label ? DASH + measure(label, 'run') + GAP : DASH;
    const blocks = [...(t.was ?? []).map(old => ({ gone: true, lines: broken(pieces(old.text), 0) })), { lines: broken(pieces(t.text, t.mark), lead) }], total = blocks.reduce((n, b) => n + b.lines.length, 0);
    if (r && r + (head ? 2 : 0) + Math.min(2, total) > full) turn();
    page.first ??= i; if (head) { const high = r ? 2 : 1; page.items.push({ kind: 'head', head }); for (let k = 0; k < high; k++) ends[r++] = 1; }
    let from = r;
    for (const { gone, lines } of blocks) lines.forEach((words, k) => {
      const left = lines.length - k; if (r >= full || (left === 2 && k > 0 && r === full - 1)) { turn(); page.first ??= i; from = 0; } // never one line alone at the top
      page.items.push({ kind: 'line', i, gone, words, start: k === 0, dash: k === 0 && !gone && !head, label: k === 0 && !gone ? label : '' }); ends[r++] = words.end;
    });
    page.until = i + 1;
    return (t.scribbles ?? []).every(s => leave(s, from, last));
  }
  // Then its last two lines go over to the next page as well (a short one goes whole), so that the drawing stays with the words.
  all.forEach((t, i) => {
    const n = pages.length, was = { ...page, items: [...page.items], notes: [...page.notes] }, at = [r, [...ends]]; if (write(t, i)) return;
    const alone = pages.length === n && r - at[0] < 5; pages.length = n; page = pages[n - 1] = was; [r, ends] = at; full = alone ? r : rows - 2; write(t, i, true);
  });
  // Something the mechanics left: in the nearest gap to the thought it is about, never on his words. First what is free already
  // (the end of a last line, the margin), a little smaller if need be, and only then an empty line is left for it.
  function leave(s, from, last) {
    const slant = s.at.at(-1), turned = slant * Math.PI / 180, c = Math.abs(Math.cos(turned)), q = Math.abs(Math.sin(turned)), note = s.note && folded(s.note);
    const w0 = s.draw ? s.at[2] / 100 : note.w, h0 = s.draw ? w0 * SKETCHES[s.draw][1] / SKETCHES[s.draw][0] : note.lines.length * 0.072, most = s.draw ? Math.min(1, 0.36 / w0, 0.3 / h0) : 1;
    for (const again of [false, true]) {
      for (const [blank, scale] of [[0, 1], [0, 0.85], [1, 1], [0, 0.7], [1, 0.8], [2, 1], [2, 0.8], [3, 1], [3, 0.7]]) {
        if (r + blank > rows) continue; const k = s.draw ? scale * most : 1, w = w0 * k, h = h0 * k, at = spot(w * c + h * q, h * c + w * q, from, r + blank, s.at[0] / 100); if (!at) continue;
        empty(blank); page.notes.push({ ...s, lines: note?.lines, x: at[0], y: at[1], w, slant, box: at[2] }); return true;
      }
      if (!last) return false; if (again) return true; const until = page.until; turn(); page.until = until; from = 0; // the page is full: the mechanics had to turn it
    }
  }
  function folded(text) { const w = measure(text, 'note'); if (w <= 0.6) return { lines: [text], w }; const words = text.split(' '); let best = null; for (let i = 1; i < words.length; i++) { const two = [words.slice(0, i).join(' '), words.slice(i).join(' ')], wide = Math.max(...two.map(t => measure(t, 'note'))); if (!best || wide < best.w) best = { lines: two, w: wide }; } return best; }
  function spot(w, h, from, to, want) {
    const SLACK = LINE * 0.2, free = (x0, y0) => page.notes.every(({ box: [a, b, e, d] }) => x0 >= e || x0 + w <= a || y0 >= d || y0 + h <= b); let best = null;
    for (let y = (to + 1) * LINE + SLACK - h; y >= (from + 1) * LINE - SLACK; y -= LINE / 4) {
      let end = 0; for (let k = 0; k < to; k++) if ((k + 1) * LINE + SLACK < y + h && (k + 2) * LINE - SLACK > y) end = Math.max(end, ends[k] ?? 0);
      const tries = []; if (end + 0.03 + w <= 1.005) tries.push(Math.min(Math.max(want - w / 2, end + 0.03, 0.05), 1.005 - w)); if (w <= 0.088) tries.push(0.008);
      for (const x of tries) if (free(x, y)) { const far = Math.abs(x + w / 2 - want) + (to * LINE - y) * 0.25; if (!best || far < best.far) best = { far, at: [x + w / 2, y + h / 2, [x, y, x + w, y + h]] }; }
    }
    return best?.at;
  }
  return pages;
}
