// The crew's logbooks (Axel, 2026-12-26: "crew logbooks should be next"; "have the thoughts summarized do not log the full
// thought"; "each book cover is the key drawing"; "Drawings and short remarks"). One worn paper book per season. The book of the
// season being watched lies on the main screen, in its own place at each stage of the base but never any more modern; a finished
// one is in the vault with its key and opens from the season's details. data/logbook.json holds his thoughts, one to an entry;
// logbook-pages.js fills the pages with them.
// Opening one is picking it up: it comes off the screen, its cover swings open, and its pages turn under the finger.
import { element, make, press, still } from './dom.js';
import { dataFile } from './storage.js';
import { DASH, GAP, LINE, SIZE, layOut } from './logbook-pages.js';

// The seasons whose cover is drawn (tools/logbook/covers.js). Another one gets a plain cloth cover with its key on it.
const COVERS = new Set(['denziman', 'sunvulcan', 'goggle-v', 'dynaman', 'bioman']);
const art = file => new URL(`../assets/logbook/${file}.webp`, import.meta.url).href, nameOf = season => season.short ?? season.title, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const chance = (i, seed = 0) => { const v = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453; return v - Math.floor(v); };
const hidden = node => { node.setAttribute('aria-hidden', 'true'); return node; };
const picture = (file, name) => { const img = make('img', name); img.src = art(file); img.alt = ''; img.draggable = false; return img; };

// ---------- what is written ----------
let thoughts = null;
export const readBooks = () => thoughts ??= Promise.all([dataFile === 'data/sample.json' ? 'data/logbook-sample.json' : null, 'data/logbook.json'].filter(Boolean)
  .map(file => fetch(file, { cache: 'no-cache' }).then(r => r.ok ? r.json() : {}).catch(() => ({})))).then(all => Object.assign({}, ...all));
// How many of a season's thoughts this device has opened: the pencil marks the first one it hasn't.
const PLACE = 'sentai-hq:logbook:' + dataFile;
const places = () => { try { return JSON.parse(localStorage.getItem(PLACE)) ?? {}; } catch { return {}; } };
const readTo = (id, n) => { const all = places(); if ((all[id] ?? 0) >= n) return; all[id] = n; try { localStorage.setItem(PLACE, JSON.stringify(all)); } catch { /* no storage: the pencil stays */ } };

// ---------- the closed book ----------
// A season whose cover isn't drawn yet: the picture on its key, big, on cloth in the key's colour.
export function emblem(id) {
  if (!window.SentaiKeys?.designs?.[id]) return ''; const box = make('div'); box.innerHTML = SentaiKeys.renderKey(id, 'after'); const svg = box.firstChild;
  svg.setAttribute('viewBox', '18 18 204 236'); for (const part of [...svg.children]) if (part.localName !== 'defs' && !part.querySelector('[id$="-emblem"]') && !/-(emblem|lines)$/.test(part.id)) part.remove(); return svg.outerHTML;
}
function cover(season, small) {
  if (COVERS.has(season.id)) return picture(season.id + (small ? '-small' : ''), 'lb-art');
  const d = window.SentaiKeys?.designs?.[season.id], cloth = make('span', 'lb-art lb-cloth'); cloth.style.setProperty('--cloth', d?.base ?? '#5a4632'); cloth.style.setProperty('--gilt', d?.accent ?? '#e3ae3c');
  cloth.innerHTML = emblem(season.id); return cloth;
}
const PENCIL = '<svg class="lb-pencil-prop" viewBox="0 0 16 140" aria-hidden="true"><path d="M3 118h10l-5 20z" fill="#ecc896" stroke="#3a2405"/><path d="M6.300 131h3.400L8 138z" fill="#26272b"/><path d="M3 22h10v96H3z" fill="#e8a91d"/><path d="M3 22h3v96H3z" fill="#ffd35c"/><path d="M10.500 22H13v96h-2.500z" fill="#a86f0a"/><path d="M3 12h10v11H3z" fill="#c3cbd2"/><path d="M3 15h10M3 19h10" stroke="#6d767e" stroke-width="1.200"/><path d="M3 12V6q0-4 5-4t5 4v6z" fill="#e2746e"/><path d="M3 118V22h10v96" fill="none" stroke="#3a2405" stroke-width="1"/></svg>';
// The cover as a picture for the ride down to the vault (js/base/sendoff.js).
export function bookPicture(season) {
  const img = new Image(); if (COVERS.has(season.id)) { img.src = art(season.id + '-small'); return img; }
  const d = window.SentaiKeys?.designs?.[season.id]; img.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="240" height="320"><rect width="240" height="320" fill="${d?.base ?? '#5a4632'}"/><rect width="38" height="320" opacity=".3"/><rect x="7" y="7" width="226" height="306" fill="none" stroke="${d?.accent ?? '#e3ae3c'}" stroke-width="2"/>${emblem(season.id).replace('<svg ', '<svg x="46" y="54" width="184" height="213" ')}</svg>`); return img;
}
// A box with the cover on it: spine to the left, the block of pages on the other three sides. css/logbook.css turns it over.
function volume(season) {
  const vol = hidden(make('span', 'vol')), spine = make('i', 'spine'), front = make('i', 'front'), d = window.SentaiKeys?.designs?.[season.id];
  vol.style.setProperty('--cloth', d?.base ?? '#5a4632'); if (COVERS.has(season.id)) spine.style.backgroundImage = `linear-gradient(90deg,#0008,#fff3 30%,#0000 55%,#0009),url("${art(season.id + '-small')}")`; front.append(cover(season, true));
  vol.append(make('i', 'back'), make('i', 'pages top'), make('i', 'pages foot'), make('i', 'pages fore'), spine, front); vol.insertAdjacentHTML('beforeend', PENCIL); return vol;
}

// ---------- where it lies, one place for each stage of the base ----------
// Drawn behind the book and in front of it, 200 x 92 standing on the table along y = 92; it leans on something in all five.
const STEEL = '<linearGradient id="lb-steel" x2="0" y2="1"><stop stop-color="#e3e9ed"/><stop offset=".45" stop-color="#8b969e"/><stop offset="1" stop-color="#424b53"/></linearGradient>';
const SHADE = '<radialGradient id="lb-shade"><stop stop-color="#0a0503" stop-opacity=".8"/><stop offset=".6" stop-color="#0a0503" stop-opacity=".45"/><stop offset="1" stop-color="#0a0503" stop-opacity="0"/></radialGradient>', falls = (x, rx, y = 88) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="9" fill="url(#lb-shade)"/>`;
const PLACES = [
  // leaning on a crate somebody sawed in half, with a spanner across its foot so that it doesn't slide
  [`${SHADE}<linearGradient id="lb-crate" x2="1"><stop stop-color="#b9864e"/><stop offset=".6" stop-color="#94643a"/><stop offset="1" stop-color="#5e3c1f"/></linearGradient>${falls(108, 84)}<path d="M66 34 L74 26 H150 L144 34Z" fill="#c9975c" stroke="#2a1508" stroke-width="1.200"/><path d="M144 34 L150 26 V82 L144 90Z" fill="#573619" stroke="#2a1508" stroke-width="1.200"/><path d="M66 34 H144 V90 H66Z" fill="url(#lb-crate)" stroke="#2a1508" stroke-width="1.200"/><g stroke="#2a1508" stroke-opacity=".7" stroke-width="1.600"><path d="M66 52.500 H144 M66 71 H144"/></g><g stroke="#ffe3b0" stroke-opacity=".35"><path d="M67 35.500 H143 M67 54 H143 M67 72.500 H143"/></g><g fill="#3a2110"><circle cx="138" cy="43" r="1.300"/><circle cx="138" cy="62" r="1.300"/><circle cx="138" cy="81" r="1.300"/></g>`,
    '<ellipse cx="94" cy="90" rx="44" ry="3.500" fill="#0a0503" opacity=".45"/><linearGradient id="lb-spanner" x2="0" y2="1"><stop stop-color="#f1f5f7"/><stop offset=".5" stop-color="#a9b4bb"/><stop offset="1" stop-color="#5b666d"/></linearGradient><path d="M58 84.500 q-6 -3 -9 1 l5 1.500 -1 3 -5 .5 q4 4.500 10 1 L126 91 q7 3.500 11 -.5 q2 -5 -4 -6.500 q-5 -1 -8 2Z M131 86 a2 1.500 0 1 0 .1 0Z" fill="url(#lb-spanner)" fill-rule="evenodd" stroke="#23292d" stroke-width="1.100"/>'],
  // against the red toolbox it is chained to, in a rail bent out of a spare bracket
  [`${SHADE}${STEEL}<linearGradient id="lb-red" x2="0" y2="1"><stop stop-color="#e2604c"/><stop offset=".4" stop-color="#b8352a"/><stop offset="1" stop-color="#6e1a14"/></linearGradient>${falls(106, 88)}<path d="M84 24 v-9 q0 -4 4 -4 h38 q4 0 4 4 v9" fill="none" stroke="#1d2226" stroke-width="5"/><path d="M84 24 v-9 q0 -4 4 -4 h38 q4 0 4 4 v9" fill="none" stroke="#aeb9c0" stroke-width="2.600"/><path d="M50 40 L60 24 H154 L164 40Z" fill="#cf4a3a" stroke="#2a0c08" stroke-width="1.200"/><path d="M50 40 H164 V90 H50Z" fill="url(#lb-red)" stroke="#2a0c08" stroke-width="1.200"/><path d="M50 58 H164" stroke="#2a0c08" stroke-opacity=".7" stroke-width="1.500"/><path d="M51 59.500 H163 M51 41.500 H163" stroke="#ffc2b2" stroke-opacity=".5"/><g fill="url(#lb-steel)" stroke="#1d2226"><rect x="138" y="52" width="14" height="13" rx="1.500"/></g>`,
    `<path d="M50 80 H146 V88 Q146 91 143 91 H53 Q50 91 50 88Z" fill="url(#lb-steel)" stroke="#1d2226" stroke-width="1.200"/><path d="M52 81.500 H144" stroke="#fff" stroke-opacity=".8"/><rect x="74" y="82" width="48" height="8" rx="1" fill="#ffcb42" stroke="#3a2a08" stroke-width=".7"/><text x="98" y="88.600" text-anchor="middle" font-size="7.500" fill="#1a1405" letter-spacing=".4">CREW LOG</text><g fill="none" stroke="#1d2226" stroke-width="3">${Array.from({ length: 8 }, (_, i) => `<ellipse cx="${(128 + i * 2.6 + 3 * Math.sin(i * 0.5)).toFixed(1)}" cy="${(79 - i * 2.9 + 5 * Math.sin(i / 7 * Math.PI)).toFixed(1)}" rx="${i % 2 ? 1.2 : 2.6}" ry="2.600"/>`).join('')}</g><g fill="none" stroke="#dfe6ea" stroke-width="1.500">${Array.from({ length: 8 }, (_, i) => `<ellipse cx="${(128 + i * 2.6 + 3 * Math.sin(i * 0.5)).toFixed(1)}" cy="${(79 - i * 2.9 + 5 * Math.sin(i / 7 * Math.PI)).toFixed(1)}" rx="${i % 2 ? 1.2 : 2.6}" ry="2.600"/>`).join('')}</g>`],
  [`${SHADE}${falls(90, 80)}${STEEL}<path d="M44 92 h64 l-8 -7 h-48Z" fill="url(#lb-steel)" stroke="#12171b" stroke-width="2"/><path d="M76 88 V66" stroke="#12171b" stroke-width="9"/><path d="M76 88 V66" stroke="#aeb9c0" stroke-width="5"/><path d="M42 80 L48 16 H106 L112 80Z" fill="#39444d" stroke="#12171b" stroke-width="2.500"/>`,
    `<path d="M38 80 h78 v6 q0 2 -2 2 h-74 q-2 0 -2 -2Z" fill="url(#lb-steel)" stroke="#12171b" stroke-width="2"/><g transform="translate(-17 0)"><path d="M128 92 h34 l-5 -6 h-24Z" fill="url(#lb-steel)" stroke="#12171b" stroke-width="2"/><path d="M145 88 Q172 52 138 24" fill="none" stroke="#12171b" stroke-width="6"/><path d="M145 88 Q172 52 138 24" fill="none" stroke="#c4ced5" stroke-width="3"/><path d="M146 14 L122 27 L131 42 Q147 36 152 22Z" fill="#d23b3f" stroke="#12171b" stroke-width="2.500"/><path d="M124 28 L131 40 Q126 43 121 36 T124 28Z" fill="#fff6cf"/></g><path class="lb-glow" d="M107 30 L40 34 L52 88 L112 88 L114 40Z" fill="#fff0b0" opacity=".2"/>`],
  [`${SHADE}${falls(88, 84)}<linearGradient id="lb-glass" x2="0" y2="1"><stop stop-color="#e9fdff"/><stop offset="1" stop-color="#5cc9e6"/></linearGradient><path class="lb-glow" d="M36 84 L54 4 H120 L138 84Z" fill="#8fe9ff" opacity=".26"/>`,
    `<path d="M34 82 H140 l7 5 H27Z" fill="#c8f6ff" opacity=".85"/><rect x="27" y="87" width="120" height="5" rx="1.500" fill="url(#lb-glass)"/><path d="M27 87.500 H147" stroke="#fff" stroke-width="1.500"/><g fill="#7ee8ff"><circle cx="38" cy="89.500" r="1.600"/><circle cx="136" cy="89.500" r="1.600"/></g>`],
  ['<linearGradient id="lb-beam" x2="0" y2="1"><stop stop-color="#bff4ff" stop-opacity="0"/><stop offset="1" stop-color="#bff4ff" stop-opacity=".85"/></linearGradient><path class="lb-glow" d="M62 90 L36 0 H136 L110 90Z" fill="url(#lb-beam)"/><ellipse cx="86" cy="89" rx="34" ry="5" fill="#e9fdff"/><ellipse cx="86" cy="89" rx="44" ry="7" fill="none" stroke="#7ee8ff" stroke-width="2"/>',
    '<g class="lb-motes" fill="#fff"><circle cx="58" cy="60" r="1.600"/><circle cx="118" cy="42" r="1.800"/><circle cx="50" cy="28" r="1.300"/><circle cx="112" cy="74" r="1.300"/><circle cx="124" cy="16" r="1.200"/></g>'],
];
let onSet = null;
// The book on the table of the crew room (js/room.js). No season being watched: no book.
export async function layBook(season, number) {
  onSet?.remove(); onSet = null; const set = document.querySelector('.cr-table'); if (!season || !set) return;
  const book = onSet = press('set-book', `Crew log: open the ${nameOf(season)} book`, () => openBook(season, { from: book.querySelector('.vol'), number, back: () => { mark(); book.focus({ preventScroll: true }); } }));
  const behind = hidden(document.createElementNS('http://www.w3.org/2000/svg', 'svg')), before = behind.cloneNode(), stand = () => { const at = PLACES[set.dataset.set] ?? PLACES[0]; behind.innerHTML = at[0]; before.innerHTML = at[1]; };
  for (const [svg, name] of [[behind, 'behind'], [before, 'before']]) { svg.setAttribute('viewBox', '0 0 200 92'); svg.setAttribute('class', name); }
  book.append(behind, volume(season), before); stand(); new MutationObserver(stand).observe(set, { attributes: true, attributeFilter: ['data-set'] });
  const all = (await readBooks())[season.id] ?? [], mark = () => { const fresh = (places()[season.id] ?? 0) < all.length; book.classList.toggle('fresh', fresh); dispatchEvent(new CustomEvent('sentai:page', { detail: fresh })); book.setAttribute('aria-label', `Crew log: open the ${nameOf(season)} book${fresh ? ', with pages you haven’t read' : ''}`); };
  mark(); if (onSet === book) set.append(book); book.season = season;
}
// The season's book has left for the vault with its key (js/base/book-drop.js), so it is no longer on the table.
export function takeBook(season) { if (onSet?.season?.id === season.id && season.status !== 'watching') { onSet.remove(); onSet = null; } }
// A finished season's book lies in the key's case, its spine to the glass (css/logbook.css).
export function shelveBook(slot, season) {
  const there = slot.querySelector('.rack-book'); if (there) return there;
  const book = hidden(make('i', 'rack-book')), spine = make('i'); book.style.setProperty('--cloth', window.SentaiKeys?.designs?.[season.id]?.base ?? '#5a4632'); if (COVERS.has(season.id)) spine.style.backgroundImage = `url("${art(season.id + '-small')}")`;
  book.append(spine); slot.querySelector('.rack-key').after(book); return book;
}
// The same book in a finished season's details, down in the vault.
export function bookInVault(season, number, back) {
  const row = press('vault-book', '', () => openBook(season, { from: row.querySelector('.vol'), number, done: true, back })), text = make('span', 'vault-book-text');
  text.append(make('strong', '', 'Crew logbook'), make('small', '', 'Take it out and read it')); row.append(volume(season), text); return row;
}

// ---------- the pages ----------
// Written by hand: no two words sit quite the same on the line.
// mark: { circle: 'some words' } or { under: 'some words' }, which somebody else went over with a pencil.
const RINGS = { circle: 'M4 58 Q0 8 48 6 Q101 4 97 48 Q95 95 46 95 Q2 94 5 44 Q10 10 60 11', under: 'M1 92 Q30 86 52 91 T99 86 M12 99 Q50 93 88 97' };
const ringed = (kind, text) => { const ring = make('span', 'lb-mark ' + kind, text); ring.insertAdjacentHTML('beforeend', `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${RINGS[kind]}"/></svg>`); return ring; };
function hand(node, words, seed) {
  words.forEach((p, i) => { if (i) node.append(' '); const w = make('span', 'w'); w.style.transform = `translateY(${((chance(i, seed) - 0.5) * 0.09).toFixed(3)}em) rotate(${((chance(i, seed + 9) - 0.5) * 2.6).toFixed(2)}deg)`; w.append(...p.ring ? [p.pre, ringed(p.ring, p.some), p.post] : [p.text]); node.append(w); }); return node;
}
// How wide some words are in one of the book's hands, in page widths. The fonts have to be there by then.
let pen = null; const HANDS = { ink: '400 100px Kalam,"Comic Sans MS",cursive', run: '700 100px Caveat,cursive', note: '700 100px Caveat,cursive' }; const measure = (text, kind) => { pen ??= document.createElement('canvas').getContext('2d'); pen.font = HANDS[kind]; return pen.measureText(text).width / 100 * SIZE[kind]; };
const fonts = () => Promise.race([Promise.all(['20px Kalam', '700 20px Caveat'].map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 1200))]).catch(() => {});
// Something the mechanics left on the page, wherever the pencil happened to be: x and y are the middle of it in page widths.
function scribble({ draw, note, lines = [note], x, y, w, slant }) { const n = draw ? picture('sketch-' + draw, 'lb-scribble') : make('p', 'lb-scribble lb-pencil'); if (!draw) lines.forEach((t, i) => { if (i) n.append(' ', make('br')); n.append(t); }); n.style.cssText = `left:calc(var(--pw) * ${x.toFixed(4)});top:calc(var(--pw) * ${y.toFixed(4)});${draw ? `width:calc(var(--pw) * ${w.toFixed(4)});` : ''}rotate:${slant}deg`; return n; }
function sheet(i, ...inside) { const page = make('div', 'lb-page'); page.style.setProperty('--paper', `url("${art('paper-' + (i % 3 + 1))}")`); page.append(...inside); return page; }
// One page of writing: headings, lines and empty lines, each a whole number of ruled lines high.
function written({ items, notes }, no, all) {
  const page = sheet(no + 1), [first] = items; let p = null, of = '';
  // a page that starts halfway down a string of thoughts says in its corner which episode it is about (Axel, 2027-01-02: "Add the tiny number")
  if (first?.kind === 'line' && all[first.i].ep && !/^Ep/.test(first.label)) page.append(make('span', 'lb-about', `ep ${all[first.i].ep}`));
  items.forEach((it, k) => {
    if (it.kind !== 'line') { p = null; if (it.kind === 'empty') { page.append(hidden(make('i', 'lb-line'))); return; } const ep = make('p', 'lb-ep' + (k ? ' next' : '')); ep.append(make('b', '', it.head[0]), ' ', make('small', '', it.head[1])); page.append(ep); return; }
    const is = `${it.i}${it.gone ? 'x' : ''}`; if (!p || is !== of || (it.start && it.gone)) { p = make(it.gone ? 'del' : 'p', 'lb-ink'); of = is; if (it.gone) p.append(make('span', 'lb-say', 'Crossed out: ')); page.append(p); }
    const line = make('span', 'lb-line'); if (it.dash) { const dash = hidden(make('i', 'lb-dash')); dash.style.width = `calc(var(--pw) * ${DASH})`; line.append(dash); if (it.label) { const label = make('b', 'lb-run', it.label); label.style.marginRight = `calc(var(--pw) * ${GAP})`; line.append(label); } }
    hand(line, it.words, it.i * 31 + k); p.append(line, ' ');
  });
  page.append(...notes.map(scribble), make('i', 'lb-no', no)); return page;
}
function bookPages(season, all, number, done, rows) {
  const plate = make('div', 'lb-plate'); plate.append(make('small', '', `Crew logbook no. ${number}`), make('h2', '', nameOf(season)), make('small', '', `${season.year} · ${season.episodes} episodes`)); if (done) plate.append(make('b', 'lb-stamp', 'Watched'));
  const end = make('div', 'lb-end'); end.append(make('p', 'lb-pencil', done ? 'That was the last one. It stays down here with the key.' : all.length ? 'Room for the next one.' : 'Nothing written yet. The pencil is sharp.')); if (!done) end.insertAdjacentHTML('beforeend', PENCIL);
  const found = make('p', 'lb-scribble lb-pencil', 'found it!'); found.style.cssText = 'left:68%;top:82%;rotate:-11deg'; const laid = all.length ? layOut(all, rows, measure) : [];
  return { laid, pages: [sheet(1, plate, make('p', 'lb-pencil lb-owner', 'If found, bring it back to the hangar.'), found), ...laid.map((page, i) => written(page, i + 1, all)), sheet(0, end)] };
}

// ---------- the open book ----------
const STRIPS = 7; // a turning page is this many strips, each bent a little further than the one before, so it curls
let desk = null, fetching = false;
const tell = open => dispatchEvent(new CustomEvent('sentai:book', { detail: open })); // the rooms hold still behind an open book (js/hq.js)
async function openBook(season, { from, number, done = false, back }) {
  if (desk?.open || fetching) return; fetching = true; const [books] = await Promise.all([readBooks(), fonts()]), all = books[season.id] ?? []; fetching = false; if (!from.isConnected) return;
  if (!desk) { desk = make('dialog', 'logbook'); desk.setAttribute('aria-labelledby', 'logbook-name'); document.body.append(desk); }
  const scene = make('div', 'lb-scene'), book = make('div', 'lb-book'), left = make('div', 'lb-side left'), right = make('div', 'lb-side right'), jacket = hidden(make('div', 'lb-jacket')), keys = make('div', 'lb-keys'), says = make('p', 'lb-say'), name = make('h2', 'lb-say', `Crew logbook: ${nameOf(season)}`);
  const seen = places()[season.id] ?? 0; let pages = [], laid = [], n = 0, rows = 0;
  let wide = false, view = 0, turning = null, busy = true, closed = true, waiting = 0, lock = document.documentElement.style.overflow;
  name.id = 'logbook-name'; says.setAttribute('aria-live', 'polite'); book.style.setProperty('--cloth', window.SentaiKeys?.designs?.[season.id]?.base ?? '#5a4632'); book.style.setProperty('--board', `url("${art('board')}")`);
  // a phone sees one page and the edge of the one before it; a wide window sees both
  const plain = kind => hidden(make('div', kind));
  // the inside of the cover, where the mechanics keep their own count
  const inside = () => { const b = plain('lb-board'), count = make('p', 'lb-pencil', 'Days since the last giant monster: '); for (const gone of ['4', '2']) count.append(make('del', '', gone), ' '); count.append(make('b', '', '0')); b.append(count); return b; };
  const pageOf = thought => Math.max(0, laid.findIndex(p => p.until > thought)) + 1;
  const last = () => wide ? Math.ceil((n - 1) / 2) : n - 1;
  const rightOf = v => (wide ? pages[2 * v] : pages[v]) ?? plain('lb-board'), leftOf = v => v === 0 ? inside() : wide ? pages[2 * v - 1] : (() => { const p = hidden(sheet(v)); p.classList.add('verso'); return p; })();
  const copy = node => hidden(node.cloneNode(true)), upTo = v => wide ? 2 * v : v;
  function size() {
    const W = innerWidth, H = innerHeight, was = wide; wide = W >= 760 && W > H; const high = H - 112, w = Math.floor(wide ? Math.min((W - 90) / 2, high / 1.42, 470) : Math.min(W - 38, 470, Math.max(250, high / 1.42))); desk.style.setProperty('--pw', w + 'px'); desk.style.setProperty('--ph', Math.floor(Math.min(high, w * 1.5)) + 'px'); desk.classList.toggle('wide', wide);
    // how much goes on a page depends on its shape: fill them again, and stay with the thought that was open
    const fit = Math.max(6, Math.floor((parseInt(desk.style.getPropertyValue('--ph')) / parseInt(desk.style.getPropertyValue('--pw')) - 1.9 * LINE) / LINE + 0.02)), at = was ? 2 * view : view, kept = laid[at - 1]?.first;
    if (fit !== rows) { const end = at > 0 && at === n - 1; rows = fit; ({ laid, pages } = bookPages(season, all, number, done, rows)); n = pages.length; if (kept != null) { const now = pageOf(kept); view = wide ? Math.ceil(now / 2) : now; } else if (end) view = last(); }
    else if (was !== wide) view = wide ? Math.ceil(view / 2) : view * 2;
    view = clamp(view, 0, last());
  }
  function show() {
    left.replaceChildren(leftOf(view), plain('lb-shade')); right.replaceChildren(rightOf(view), plain('lb-shade'));
    prev.disabled = false; next.disabled = view === last(); const at = Math.min(laid.length, upTo(view)); readTo(season.id, laid[at - 1]?.until ?? 0);
    says.textContent = view === 0 ? 'The first page' : at < n - 1 && !(view === last()) ? `Page ${at} of ${laid.length}` : 'The last page';
  }
  // The page between views a and a + 1, at t of its way over: 0 lies to the right, 1 to the left.
  function leaf(a) {
    const root = hidden(make('div', 'lb-leaf')), w = 1 / STRIPS, strips = [], front = rightOf(a), rear = leftOf(a + 1); let holder = root;
    for (let i = 0; i < STRIPS; i++) {
      const strip = make('div', 'lb-strip'), f = make('div', 'lb-face'), b = make('div', 'lb-face rear'); f.append(copy(front), make('i')); b.append(copy(rear), make('i')); f.firstChild.style.left = `calc(var(--pw) * ${-i * w})`; b.firstChild.style.left = `calc(var(--pw) * ${-(STRIPS - 1 - i) * w})`;
      strip.append(f, b); holder.append(strip); holder = strip; strips.push([strip, f.lastChild, b.lastChild]);
    }
    left.replaceChildren(a === 0 ? leftOf(0) : copy(leftOf(a)), plain('lb-shade')); right.replaceChildren(copy(rightOf(a + 1)), plain('lb-shade')); book.append(root);
    const under = [left.lastChild, right.lastChild];
    return { a, root, set(t) {
      this.t = t; const root0 = 180 * t ** 1.45, edge = 180 * (1 - (1 - t) ** 1.45), each = (edge - root0) / (STRIPS - 1); let at = root0;
      strips.forEach(([strip, fs, bs], i) => { strip.style.transform = `rotateY(${-(i ? each : root0)}deg)`; if (i) at += each; const lean = Math.sin(at * Math.PI / 180); fs.style.opacity = (0.5 * lean).toFixed(3); bs.style.opacity = (0.42 * lean).toFixed(3); });
      const lift = Math.sin(t * Math.PI); under[0].style.opacity = (t > 0.5 ? lift * 0.5 : 0).toFixed(3); under[1].style.opacity = (t < 0.5 ? 0.18 + lift * 0.4 : lift * 0.55).toFixed(3);
    } };
  }
  function settle(t1) { const l = turning; if (!l) return; cancelAnimationFrame(l.raf); turning = null; view = l.a + t1; show(); l.root.remove(); }
  function run(t1, pace = 620) { const l = turning, t0 = l.t, start = performance.now(), time = Math.max(160, pace * Math.abs(t1 - t0)); l.goal = t1; (function step() { const u = clamp((performance.now() - start) / time, 0, 1), e = t0 === 0 || t0 === 1 ? u * u * (3 - 2 * u) : 1 - (1 - u) ** 2; l.set(t0 + (t1 - t0) * e); if (u < 1) l.raf = requestAnimationFrame(step); else settle(t1); })(); }
  function turn(d) { if (busy) return; if (closed) { if (d > 0) unfold(); return; } if (d < 0 && view === 0 && !turning) { fold(620).then(held); return; } if (turning) settle(turning.goal ?? 0); if (view + d < 0 || view + d > last()) return; if (still()) { view += d; show(); return; } turning = leaf(d > 0 ? view : view - 1); turning.set(d > 0 ? 0 : 1); run(d > 0 ? 1 : 0); }

  const prev = press('console-btn', 'Back a page', () => turn(-1)), next = press('console-btn', 'The next page', () => turn(1)), shut = press('console-btn', '', () => close()); prev.textContent = '◀'; next.textContent = '▶'; shut.textContent = done ? 'Put it back' : 'Close the book';
  // The finger takes the page with it; let go past a third of the way, or with a flick, and it falls over.
  let grab = null;
  scene.onpointerdown = event => { if (busy || event.button) return; grab = { x: event.clientX, y: event.clientY, at: event.timeStamp, id: event.pointerId, dx: 0 }; };
  scene.onpointermove = event => {
    if (!grab || event.pointerId !== grab.id) return; const dx = event.clientX - grab.x; grab.dx = dx;
    if (!grab.on) { if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(event.clientY - grab.y)) return; if (turning) settle(turning.goal ?? 0); grab.d = dx < 0 ? 1 : -1; if (closed || view + grab.d < 0 || view + grab.d > last()) { const back = grab.d; grab = null; if (closed ? back > 0 : back < 0) turn(back); return; } grab.on = true; scene.setPointerCapture(grab.id); if (!still()) { turning = leaf(grab.d > 0 ? view : view - 1); turning.set(grab.d > 0 ? 0 : 1); } }
    if (turning) { const far = clamp(-dx * grab.d / (book.clientWidth * 0.92), 0, 1); turning.set(grab.d > 0 ? far : 1 - far); }
  };
  const drop = event => {
    const g = grab; grab = null; if (!g) return; const fast = Math.abs(g.dx) / Math.max(1, event.timeStamp - g.at) > 0.45;
    if (g.on) { const over = event.type === 'pointerup' && -g.dx * g.d > 0 && (Math.abs(g.dx) > book.clientWidth * 0.3 || fast); if (turning) { const t1 = over === (g.d > 0) ? 1 : 0; if (turning.t === t1) settle(t1); else run(t1, 520); } else if (over) { view += g.d; show(); } }
    else if (event.type === 'pointerup' && Math.abs(event.clientY - g.y) < 12) { const box = book.getBoundingClientRect(); if (event.target === scene) close(); else if (closed) unfold(); else turn(event.clientX < box.left + (wide ? 0 : box.width * 0.3) ? -1 : 1); }
  };
  scene.onpointerup = scene.onpointercancel = drop;
  desk.onkeydown = event => { const d = { ArrowLeft: -1, ArrowRight: 1, PageUp: -1, PageDown: 1 }[event.key]; if (d) { event.preventDefault(); turn(d); } };

  // Picking it up and putting it back: the same book, from where it lay to the reader's hands.
  const away = () => { const r = from.getBoundingClientRect(), b = book.getBoundingClientRect(), look = getComputedStyle(from), at = from.parentElement; if (!r.width) return 'translateY(60vh) scale(.6)'; const x = r.left + r.width / 2 - (b.left + b.width / 2), y = r.top + r.height / 2 - (b.top + b.height / 2), size = (parseFloat(look.width) * at.getBoundingClientRect().width / at.offsetWidth / b.width).toFixed(4); return `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale3d(${size},${size},${size}) rotateX(${look.getPropertyValue('--rx') || '0deg'}) rotateY(${look.getPropertyValue('--ry') || '0deg'}) rotateZ(${look.getPropertyValue('--rz') || '0deg'})`; };
  const middle = () => wide ? 'translateX(-50%)' : 'translateX(-6px)', move = (node, frames, time, easing) => node.animate(frames.map(transform => ({ transform })), { duration: time, easing, fill: 'both' });
  // Its cover first. It is held up for a while, turning a little in the hands, and opens by itself or on a press; going back
  // from the first page shuts it again, and then it stays shut until it is asked to open.
  const HOLD = 3200, quick = time => still() ? 0 : time;
  const glide = (to, time, easing) => { const before = book.getAnimations(), go = move(book, [getComputedStyle(book).transform, to], quick(time), easing); for (const a of before) a.cancel(); return go.finished; };
  const hinge = (shut, time, easing) => { const before = jacket.getAnimations(), go = move(jacket, shut ? ['rotateY(-180deg)', 'rotateY(0deg)'] : ['rotateY(0deg)', 'rotateY(-180deg)'], quick(time), easing); for (const a of before) a.cancel(); return go.finished; };
  const lining = () => jacket.lastChild.replaceChildren(copy(leftOf(view)));
  function held() { closed = true; busy = false; prev.disabled = true; next.disabled = false; says.textContent = 'The cover'; }
  async function unfold() {
    if (!closed || busy) return; clearTimeout(waiting); busy = true; closed = false; lining(); book.classList.remove('shut'); glide('none', 700, 'cubic-bezier(.45,.05,.3,1)'); await hinge(false, 780, 'cubic-bezier(.5,.05,.35,1)');
    for (const a of book.getAnimations()) a.cancel(); book.classList.add('spread'); jacket.hidden = true; busy = false; show();
  }
  async function fold(time) { busy = true; lining(); jacket.hidden = false; book.classList.remove('spread'); glide(middle(), time, 'ease-in-out'); await hinge(true, time, 'cubic-bezier(.5,.05,.5,1)'); book.classList.add('shut'); }
  async function open() {
    jacket.replaceChildren(make('div', 'lb-front'), make('div', 'lb-inside')); jacket.firstChild.append(cover(season)); lining(); book.classList.add('shut'); const rest = still() ? middle() : away(); book.style.visibility = 'hidden';
    await Promise.race([Promise.all([jacket.querySelector('.lb-front img')?.decode()]), new Promise(r => setTimeout(r, 1200))]).catch(() => {});
    book.style.visibility = ''; from.style.visibility = 'hidden'; await move(book, [rest, middle()], quick(760), 'cubic-bezier(.3,.05,.2,1)').finished; if (!desk.open) return;
    held(); waiting = setTimeout(unfold, HOLD);
    if (!still()) book.animate(['', 'rotateY(13deg) rotateX(5deg)', 'rotateY(-11deg) rotateX(-3deg)', ''].map(lean => ({ transform: `${middle()} ${lean}` })), { duration: HOLD, easing: 'ease-in-out' });
  }
  async function close() {
    if (busy) return; clearTimeout(waiting); if (turning) settle(turning.goal ?? 0); desk.classList.add('leaving');
    if (!still() && from.isConnected) { if (!closed) await fold(480); busy = true; await new Promise(r => setTimeout(r, 260)); await glide(away(), 460, 'cubic-bezier(.5,0,.6,1)'); }
    desk.close();
  }
  desk.oncancel = event => { event.preventDefault(); if (busy) return; close(); };
  desk.onclose = () => { removeEventListener('resize', fit); from.style.visibility = ''; tell(false); document.documentElement.style.overflow = lock; desk.classList.remove('leaving'); desk.replaceChildren(); back?.(); };
  const fit = () => { if (turning) settle(turning.goal ?? 0); size(); show(); };
  book.append(make('div', 'lb-under left'), make('div', 'lb-under right'), left, right, jacket); scene.append(book); keys.append(prev, shut, next); desk.replaceChildren(name, scene, keys, says);
  size(); const start = seen > 0 && seen < all.length ? pageOf(seen) : 0; view = wide ? Math.ceil(start / 2) : start; document.documentElement.style.overflow = 'hidden'; tell(true); desk.showModal(); show(); addEventListener('resize', fit); next.focus({ preventScroll: true });
  await open();
}
