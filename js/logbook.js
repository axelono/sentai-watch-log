// The crew's logbooks (Axel, 2026-12-26: "crew logbooks should be next"; "have the thoughts summarized do not log the full
// thought"; "each book cover is the key drawing"; "Drawings and short remarks"). One worn paper book per season. The book of the
// season being watched lies on the main screen, in its own place at each stage of the base but never any more modern; a finished
// one is in the vault with its key and opens from the season's details. data/logbook.json holds his thoughts, one to a page.
// Opening one is picking it up: it comes off the screen, its cover swings open, and its pages turn under the finger.
import { element, make, press, still } from './dom.js';
import { dataFile } from './storage.js';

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
function emblem(id) {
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
// Drawn behind the book and in front of it, 200 x 92 with the top of the screen's set along y = 92.
const STEEL = '<linearGradient id="lb-steel" x2="0" y2="1"><stop stop-color="#e3e9ed"/><stop offset=".45" stop-color="#8b969e"/><stop offset="1" stop-color="#424b53"/></linearGradient>';
const PLACES = [
  ['<ellipse cx="98" cy="87" rx="84" ry="6" fill="#000" opacity=".45"/>', ''], // straight on the wood, where somebody dropped it
  [`${STEEL}<path d="M22 60 L34 40 H166 L178 60 V92 H22Z" fill="#2a3036" stroke="#0e1216" stroke-width="2.500"/><path d="M34 40 H166" stroke="#b9c3ca" stroke-width="3"/>`,
    `<path d="M16 72 H184 V90 Q184 94 180 94 H20 Q16 94 16 90Z" fill="url(#lb-steel)" stroke="#0e1216" stroke-width="2.500"/><path d="M20 75 H180" stroke="#fff" stroke-width="2" opacity=".7"/><g fill="#5c666e" stroke="#14191d" stroke-width="1.500"><circle cx="28" cy="84" r="4"/><circle cx="172" cy="84" r="4"/></g><rect x="66" y="78" width="68" height="13" rx="2" fill="#ffcb42" stroke="#1a1405" stroke-width="1.500"/><text x="100" y="88.500" text-anchor="middle" font-size="11" fill="#1a1405" letter-spacing=".5">CREW LOG</text><g fill="none" stroke="#d5dde2" stroke-width="2.200">${Array.from({ length: 7 }, (_, i) => `<ellipse cx="${(36 - 14 * Math.sin(i * 0.5)).toFixed(1)}" cy="${66 - i * 6.4}" rx="${i % 2 ? 1.6 : 3.4}" ry="4.400"/>`).join('')}</g>`],
  [`${STEEL}<path d="M44 92 h64 l-8 -7 h-48Z" fill="url(#lb-steel)" stroke="#12171b" stroke-width="2"/><path d="M76 88 V66" stroke="#12171b" stroke-width="9"/><path d="M76 88 V66" stroke="#aeb9c0" stroke-width="5"/><path d="M42 80 L48 16 H106 L112 80Z" fill="#39444d" stroke="#12171b" stroke-width="2.500"/>`,
    `<path d="M38 80 h78 v6 q0 2 -2 2 h-74 q-2 0 -2 -2Z" fill="url(#lb-steel)" stroke="#12171b" stroke-width="2"/><g transform="translate(-17 0)"><path d="M128 92 h34 l-5 -6 h-24Z" fill="url(#lb-steel)" stroke="#12171b" stroke-width="2"/><path d="M145 88 Q172 52 138 24" fill="none" stroke="#12171b" stroke-width="6"/><path d="M145 88 Q172 52 138 24" fill="none" stroke="#c4ced5" stroke-width="3"/><path d="M146 14 L122 27 L131 42 Q147 36 152 22Z" fill="#d23b3f" stroke="#12171b" stroke-width="2.500"/><path d="M124 28 L131 40 Q126 43 121 36 T124 28Z" fill="#fff6cf"/></g><path class="lb-glow" d="M107 30 L40 34 L52 88 L112 88 L114 40Z" fill="#fff0b0" opacity=".2"/>`],
  [`<linearGradient id="lb-glass" x2="0" y2="1"><stop stop-color="#e9fdff"/><stop offset="1" stop-color="#5cc9e6"/></linearGradient><path class="lb-glow" d="M28 84 L52 4 H120 L144 84Z" fill="#8fe9ff" opacity=".26"/>`,
    `<path d="M22 82 H150 l7 5 H15Z" fill="#c8f6ff" opacity=".85"/><rect x="15" y="87" width="142" height="5" rx="1.500" fill="url(#lb-glass)"/><path d="M15 87.500 H157" stroke="#fff" stroke-width="1.500"/><g fill="#7ee8ff"><circle cx="30" cy="89.500" r="1.600"/><circle cx="142" cy="89.500" r="1.600"/></g>`],
  ['<linearGradient id="lb-beam" x2="0" y2="1"><stop stop-color="#bff4ff" stop-opacity="0"/><stop offset="1" stop-color="#bff4ff" stop-opacity=".85"/></linearGradient><path class="lb-glow" d="M62 90 L36 0 H136 L110 90Z" fill="url(#lb-beam)"/><ellipse cx="86" cy="89" rx="34" ry="5" fill="#e9fdff"/><ellipse cx="86" cy="89" rx="44" ry="7" fill="none" stroke="#7ee8ff" stroke-width="2"/>',
    '<g class="lb-motes" fill="#fff"><circle cx="58" cy="60" r="1.600"/><circle cx="118" cy="42" r="1.800"/><circle cx="50" cy="28" r="1.300"/><circle cx="112" cy="74" r="1.300"/><circle cx="124" cy="16" r="1.200"/></g>'],
];
let onSet = null;
// The book on the main screen. No season being watched: no book.
export async function layBook(season, number) {
  onSet?.remove(); onSet = null; const set = document.querySelector('.console.frame'); if (!season || !set) return;
  const book = onSet = press('set-book', `Crew log: open the ${nameOf(season)} book`, () => openBook(season, { from: book.querySelector('.vol'), number, back: () => { mark(); book.focus({ preventScroll: true }); } }));
  const behind = hidden(document.createElementNS('http://www.w3.org/2000/svg', 'svg')), before = behind.cloneNode(), stand = () => { const at = PLACES[set.dataset.set] ?? PLACES[0]; behind.innerHTML = at[0]; before.innerHTML = at[1]; };
  for (const [svg, name] of [[behind, 'behind'], [before, 'before']]) { svg.setAttribute('viewBox', '0 0 200 92'); svg.setAttribute('class', name); }
  book.append(behind, volume(season), before); stand(); new MutationObserver(stand).observe(set, { attributes: true, attributeFilter: ['data-set'] });
  const all = (await readBooks())[season.id] ?? [], mark = () => { const fresh = (places()[season.id] ?? 0) < all.length; book.classList.toggle('fresh', fresh); book.setAttribute('aria-label', `Crew log: open the ${nameOf(season)} book${fresh ? ', with pages you haven’t read' : ''}`); };
  mark(); if (onSet === book) set.append(book); book.season = season;
}
// The book for the ride to the vault (js/base/book-drop.js): the one on the screen if it is this season's, or a copy in its
// place. hide() once somebody has it, end() when the ride is over; a season still being watched gets its book back.
export function lendBook(season, number) {
  const other = onSet?.season?.id === season.id ? null : onSet, set = document.querySelector('.console.frame'); let book = onSet;
  if (other || !onSet) { if (other) other.style.display = 'none'; book = hidden(make('div', 'set-book')); const at = PLACES[set.dataset.set] ?? PLACES[0]; book.innerHTML = at.map((art, i) => `<svg viewBox="0 0 200 92" class="${i ? 'before' : 'behind'}">${art}</svg>`).join(''); book.firstChild.after(volume(season)); set.append(book); }
  const vol = book.querySelector('.vol');
  return { book, vol, hide() { vol.style.visibility = 'hidden'; }, end() { vol.style.visibility = ''; if (book !== onSet) book.remove(); else if (season.status !== 'watching') { onSet.remove(); onSet = null; } if (other) other.style.display = ''; } };
}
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
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], day = date => { const [, m, d] = date.split('-'); return `${MONTHS[m - 1]} ${+d}`; };
// Written by hand: no two words sit quite the same on the line.
// mark: { circle: 'some words' } or { under: 'some words' }, which somebody else went over with a pencil.
const RINGS = { circle: 'M4 58 Q0 8 48 6 Q101 4 97 48 Q95 95 46 95 Q2 94 5 44 Q10 10 60 11', under: 'M1 92 Q30 86 52 91 T99 86 M12 99 Q50 93 88 97' };
function hand(node, text, seed, mark) {
  const words = (into, some, at) => some.split(' ').forEach((word, i) => { if (i) into.append(' '); if (!word) return; const w = make('span', 'w', word); w.style.transform = `translateY(${((chance(i + at, seed) - 0.5) * 0.09).toFixed(3)}em) rotate(${((chance(i + at, seed + 9) - 0.5) * 2.6).toFixed(2)}deg)`; into.append(w); });
  const [kind, some] = Object.entries(mark ?? {})[0] ?? [], at = some ? text.indexOf(some) : -1; if (at < 0) { words(node, text, 0); return node; }
  const ring = make('span', 'lb-mark ' + kind); words(node, text.slice(0, at), 0); words(ring, some, 50); ring.insertAdjacentHTML('beforeend', `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${RINGS[kind]}"/></svg>`); node.append(ring); words(node, text.slice(at + some.length), 80); return node;
}
// Something the mechanics left on the page, wherever the pencil happened to be: at is the middle of it across and down in
// hundredths of the page, then a drawing's width, then its slant.
function scribble({ draw, note, at }) { const n = draw ? picture('sketch-' + draw, 'lb-scribble') : make('p', 'lb-scribble lb-pencil', note), [x, y, w] = at; n.style.cssText = `left:${x}%;top:${y}%;${draw ? `width:${w}%;` : ''}rotate:${at.at(-1)}deg`; return n; }
function sheet(i, ...inside) { const page = make('div', 'lb-page'); page.style.setProperty('--paper', `url("${art('paper-' + (i % 3 + 1))}")`); page.append(...inside); return page; }
function bookPages(season, all, number, done) {
  const plate = make('div', 'lb-plate'); plate.append(make('small', '', `Crew logbook no. ${number}`), make('h2', '', nameOf(season)), make('small', '', `${season.year} · ${season.episodes} episodes`)); if (done) plate.append(make('b', 'lb-stamp', 'Watched'));
  const end = make('div', 'lb-end'); end.append(make('p', 'lb-pencil', done ? 'That was the last one. It stays down here with the key.' : all.length ? 'Room for the next one.' : 'Nothing written yet. The pencil is sharp.')); if (!done) end.insertAdjacentHTML('beforeend', PENCIL);
  return [sheet(1, plate, make('p', 'lb-pencil lb-owner', 'If found, bring it back to the hangar.'), scribble({ note: 'found it!', at: [68, 82, -11] })), ...all.map((t, i) => {
    const eps = String(t.ep ?? ''), ep = make('p', 'lb-ep'); ep.append(make('b', '', eps ? (eps.includes('-') ? 'Episodes ' + eps.replace('-', ' to ') : 'Episode ' + eps) : 'The season'), make('small', '', day(t.date)));
    const page = sheet(i + 2, ep); for (const old of t.was ?? []) { const gone = make('del', 'lb-ink'); gone.append(make('span', 'lb-say', 'Crossed out: ')); hand(gone, old.text, i + 40); page.append(gone); }
    page.append(hand(make('p', 'lb-ink'), t.text, i, t.mark)); page.append(...(t.scribbles ?? []).map(scribble)); page.append(make('i', 'lb-no', i + 1)); return page;
  }), sheet(0, end)];
}

// ---------- the open book ----------
const STRIPS = 7; // a turning page is this many strips, each bent a little further than the one before, so it curls
let desk = null;
const tell = open => dispatchEvent(new CustomEvent('sentai:book', { detail: open })); // the rooms hold still behind an open book (js/hq.js)
async function openBook(season, { from, number, done = false, back }) {
  if (desk?.open) return; const all = (await readBooks())[season.id] ?? [];
  if (!desk) { desk = make('dialog', 'logbook'); desk.setAttribute('aria-labelledby', 'logbook-name'); document.body.append(desk); }
  const scene = make('div', 'lb-scene'), book = make('div', 'lb-book'), left = make('div', 'lb-side left'), right = make('div', 'lb-side right'), jacket = hidden(make('div', 'lb-jacket')), keys = make('div', 'lb-keys'), says = make('p', 'lb-say'), name = make('h2', 'lb-say', `Crew logbook: ${nameOf(season)}`);
  const pages = bookPages(season, all, number, done), n = pages.length, seen = places()[season.id] ?? 0;
  let wide = false, view = 0, turning = null, busy = true, closed = true, waiting = 0, lock = document.documentElement.style.overflow;
  name.id = 'logbook-name'; says.setAttribute('aria-live', 'polite'); book.style.setProperty('--cloth', window.SentaiKeys?.designs?.[season.id]?.base ?? '#5a4632'); book.style.setProperty('--board', `url("${art('board')}")`);
  // a phone sees one page and the edge of the one before it; a wide window sees both
  const plain = kind => hidden(make('div', kind));
  // the inside of the cover, where the mechanics keep their own count
  const inside = () => { const b = plain('lb-board'), count = make('p', 'lb-pencil', 'Days since the last giant monster: '); for (const gone of ['4', '2']) count.append(make('del', '', gone), ' '); count.append(make('b', '', '0')); b.append(count); return b; };
  const last = () => wide ? Math.ceil((n - 1) / 2) : n - 1;
  const rightOf = v => (wide ? pages[2 * v] : pages[v]) ?? plain('lb-board'), leftOf = v => v === 0 ? inside() : wide ? pages[2 * v - 1] : (() => { const p = hidden(sheet(v)); p.classList.add('verso'); return p; })();
  const copy = node => hidden(node.cloneNode(true)), upTo = v => wide ? 2 * v : v;
  function size() {
    const W = innerWidth, H = innerHeight, was = wide; wide = W >= 760 && W > H; const high = H - 112, w = Math.floor(wide ? Math.min((W - 90) / 2, high / 1.42, 470) : Math.min(W - 38, 470, Math.max(250, high / 1.42))); desk.style.setProperty('--pw', w + 'px'); desk.style.setProperty('--ph', Math.floor(Math.min(high, w * 1.5)) + 'px'); desk.classList.toggle('wide', wide);
    if (was !== wide) view = clamp(wide ? Math.ceil(view / 2) : view * 2, 0, last());
  }
  function show() {
    left.replaceChildren(leftOf(view), plain('lb-shade')); right.replaceChildren(rightOf(view), plain('lb-shade'));
    prev.disabled = false; next.disabled = view === last(); const at = Math.min(all.length, upTo(view)); readTo(season.id, at);
    says.textContent = view === 0 ? 'The first page' : at < n - 1 && !(view === last()) ? `Page ${at} of ${all.length}` : 'The last page';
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
  const away = () => { const r = from.getBoundingClientRect(), b = book.getBoundingClientRect(), look = getComputedStyle(from); if (!r.width) return 'translateY(60vh) scale(.6)'; const x = r.left + r.width / 2 - (b.left + b.width / 2), y = r.top + r.height / 2 - (b.top + b.height / 2); return `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${(parseFloat(look.width) / b.width).toFixed(4)}) rotateX(${look.getPropertyValue('--rx') || '0deg'}) rotateY(${look.getPropertyValue('--ry') || '0deg'}) rotateZ(${look.getPropertyValue('--rz') || '0deg'})`; };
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
    await Promise.race([Promise.all([jacket.querySelector('.lb-front img')?.decode(), document.fonts.load('20px Kalam'), document.fonts.load('700 20px Caveat')]), new Promise(r => setTimeout(r, 1200))]).catch(() => {});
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
  size(); const start = seen > 0 && seen < all.length ? seen + 1 : 0; view = wide ? Math.ceil(start / 2) : start; document.documentElement.style.overflow = 'hidden'; tell(true); desk.showModal(); show(); addEventListener('resize', fit); next.focus({ preventScroll: true });
  await open();
}
