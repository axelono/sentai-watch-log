// The trophy hall's things to press: the podium's three trophies, the cabinet with everything ranked below them, and the
// showcase that opens on any of them. js/base/hall.js draws the room, and the blocks where each .podium-block sits.
// Axel, 2026-12-25: "the collection is the idea"; only the top three move, the rest are still pictures, two shelves at a time
// so the page never gets longer; the showcase plays any trophy "with my review on the side".
import { byId, element } from './dom.js';

// The seasons whose trophy is made (tools/trophies). The others stand there as their key until theirs is.
const TROPHIES = new Set(['denziman', 'sunvulcan', 'goggle-v', 'dynaman', 'bioman', 'boukenger', 'lupat']);
const REEL = `<svg viewBox="0 0 100 100"><defs><linearGradient id="reel-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3c0"/><stop offset=".5" stop-color="#e3ae3c"/><stop offset="1" stop-color="#8f5f12"/></linearGradient></defs>
  <circle cx="50" cy="50" r="44" fill="url(#reel-gold)" stroke="#5a3a08" stroke-width="3"/><g fill="#2a1d0a"><circle cx="50" cy="24" r="10"/><circle cx="74.7" cy="42" r="10"/><circle cx="65.3" cy="71" r="10"/><circle cx="34.7" cy="71" r="10"/><circle cx="25.3" cy="42" r="10"/><circle cx="50" cy="50" r="5"/></g></svg>`;
const root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)'), wide = matchMedia('(min-width: 741px)');
const still = () => calm.matches || root.dataset.motion === 'paused';
const make = (tag, name, text) => { const n = element(tag, text ?? ''); if (name) n.className = name; return n; };
const press = (name, label, act) => { const b = make('button', name); b.type = 'button'; if (label) b.setAttribute('aria-label', label); b.onclick = act; return b; };
const file = (id, kind) => new URL(`../assets/base/trophies/${id}${kind}`, import.meta.url).href;
const nameOf = item => item.short ?? item.title;

// What stands for an item: its trophy's picture, its key, or a gold film reel for a movie.
function figure(item, kind = '.webp') {
  if (!TROPHIES.has(item.id)) { const key = make('span', 'as-key'); key.setAttribute('aria-hidden', 'true'); key.innerHTML = window.SentaiKeys?.designs?.[item.id] ? SentaiKeys.renderKey(item.id, 'after') : REEL; return key; }
  const img = make('img', 'as-trophy'); img.src = file(item.id, kind); img.alt = ''; img.decoding = 'async'; return img;
}
// Puts the moving picture in the still one's place inside holder; run(false) brings the still back. The film's first frame is
// the still, and a blob of its own makes every film start there (the browser plays all copies of one address in step), so the
// two change places unseen. The still has to go: left behind the film, it shows wherever the trophy has moved away from it.
function mover(holder, item) {
  let film = null;
  return on => {
    if (!on || !TROPHIES.has(item.id)) { const old = film; film = null; holder.classList.remove('moving'); old?.classList.add('off'); if (old) setTimeout(() => old.remove(), 350); return; }
    if (film) return;
    const next = film = make('img', 'as-trophy film'); next.alt = ''; next.decoding = 'sync';
    (async () => {
      const answer = await fetch(file(item.id, '.avif')); if (!answer.ok) throw new Error(answer.status);
      const own = URL.createObjectURL(await answer.blob()); next.src = own; try { await next.decode(); } finally { URL.revokeObjectURL(own); }
      if (film !== next) return;
      holder.append(next); requestAnimationFrame(() => requestAnimationFrame(() => { if (film === next) holder.classList.add('moving'); }));
    })().catch(() => { if (film === next) film = null; });
  };
}
// The podium's trophies move while they are on screen and motion is allowed.
const movers = new Map(), seen = new Set(), run = holder => movers.get(holder)?.(seen.has(holder) && !still());
const eye = new IntersectionObserver(all => { for (const { target, isIntersecting } of all) { if (isIntersecting) seen.add(target); else seen.delete(target); run(target); } }, { rootMargin: '80px' });
const everyone = () => { for (const holder of movers.keys()) run(holder); };
new MutationObserver(everyone).observe(root, { attributes: true, attributeFilter: ['data-motion'] }); calm.addEventListener('change', everyone);

function podiumBlock(place) { const block = element('div', ''); block.className = 'podium-block'; block.dataset.place = place; return block; }

// The ranking order is the rating: one list per kind, best first, each with Axel's one-line note.
export function showRanking(listId, ids, items, empty) {
  const list = byId(listId), board = list.parentElement;
  for (const holder of list.querySelectorAll('.trophy')) { eye.unobserve(holder); movers.delete(holder); seen.delete(holder); }
  list.replaceChildren(); board.querySelector('.cabinet')?.remove();
  const ranked = ids.map(id => items.find(item => item.id === id)).filter(Boolean);
  if (!ranked.length) {
    // no ranking yet: the podium waits, with nothing on it
    const row = element('li', '');
    for (const place of [1, 2, 3]) row.append(podiumBlock(place));
    row.append(element('span', empty));
    list.append(row);
  }
  list.classList.toggle('empty', !ranked.length);
  ranked.slice(0, 3).forEach((item, i) => {
    const row = element('li', ''), trophy = press('trophy', `Showcase: ${nameOf(item)}`, () => showcase(ranked, i)), plate = make('div', 'podium-plate'), name = element('span', nameOf(item));
    row.dataset.place = i + 1; name.title = item.title; trophy.append(figure(item)); plate.append(name); if (item.note) plate.append(element('small', item.note));
    row.append(trophy, podiumBlock(i + 1), plate); list.append(row);
    if (TROPHIES.has(item.id)) { movers.set(trophy, mover(trophy, item)); eye.observe(trophy); }
  });
  if (ranked.length > 3) board.append(cabinet(ranked));
}

// The cabinet under the podium: closed until its doors are pressed, two shelves tall, and the next shelves slide in sideways.
function cabinet(ranked) {
  const box = make('div', 'cabinet'), rail = make('div', 'cabinet-rail'), doors = press('cabinet-doors', '', () => turn(true)), foot = make('div', 'cabinet-foot'), where = make('span', 'cabinet-where');
  const back = press('console-btn', 'Earlier shelves', () => slide(-1)), next = press('console-btn', 'Later shelves', () => slide(1)), shut = press('console-btn', '', () => turn(!open)), n = ranked.length - 3;
  let open = false, pages = [], per = 0;
  back.textContent = '◀'; next.textContent = '▶'; rail.tabIndex = -1; rail.setAttribute('role', 'group'); rail.setAttribute('aria-label', 'The rest of the ranking');
  doors.append(make('span', 'leaf'), make('span', 'leaf'), make('span', 'cabinet-sign', 'Open the collection')); where.setAttribute('aria-live', 'polite');
  foot.append(back, where, shut, next); box.append(rail, make('div', 'cabinet-dark'), doors, foot);
  // as many to a shelf as fit; only what is asked for gets drawn
  function fill() {
    const across = wide.matches ? 8 : 4, first = pages.length ? page() * per : 0; per = Math.min(across * 2, Math.max(across, Math.ceil(n / across) * across)); box.style.setProperty('--across', across); box.style.setProperty('--shelves', per / across); if (!open) return;
    pages = [];
    for (let at = 0; at < n; at += per) {
      const shelf = make('ol', 'cabinet-page'), some = ranked.slice(3 + at, 3 + at + per); shelf.start = at + 4; shelf.setAttribute('aria-label', `Places ${at + 4} to ${at + 3 + some.length}`);
      some.forEach((item, i) => { const li = make('li'), b = press('', '', () => showcase(ranked, 3 + at + i)), tag = make('span', 'tag'); tag.append(make('b', '', at + i + 4), make('span', '', nameOf(item))); const pic = figure(item, '-small.webp'); if (pic.src) pic.loading = 'lazy'; b.append(pic, tag); b.title = item.title; li.append(b); shelf.append(li); });
      for (let i = some.length; i < per; i++) { const gap = make('li', 'gap'); gap.setAttribute('aria-hidden', 'true'); shelf.append(gap); }
      pages.push(shelf);
    }
    rail.replaceChildren(...pages); rail.scrollLeft = Math.floor(first / per) * rail.clientWidth; tell();
  }
  const page = () => Math.min(pages.length - 1, Math.max(0, Math.round(rail.scrollLeft / Math.max(1, rail.clientWidth))));
  const slide = d => rail.scrollTo({ left: (page() + d) * rail.clientWidth, behavior: still() ? 'auto' : 'smooth' });
  function tell() {
    const at = open && pages.length ? page() : 0, from = at * per + 4, to = Math.min(ranked.length, from + per - 1);
    shut.textContent = open ? 'Close' : 'Open'; shut.setAttribute('aria-expanded', String(open)); where.textContent = open ? (from === to ? `Place ${from}` : `Places ${from} to ${to}`) : `${n} more ${n === 1 ? 'trophy' : 'trophies'}`;
    for (const [b, off] of [[back, !open || at === 0], [next, !open || at >= pages.length - 1]]) { b.disabled = off; b.hidden = pages.length < 2 && n <= per; }
  }
  function turn(on) { open = on; if (on) fill(); box.dataset.open = on; rail.inert = !on; doors.inert = on; tell(); if (on) shut.focus({ preventScroll: true }); }
  let waiting = 0; rail.addEventListener('scroll', () => { cancelAnimationFrame(waiting); waiting = requestAnimationFrame(tell); }, { passive: true });
  wide.addEventListener('change', fill); fill(); box.dataset.open = false; rail.inert = true; tell(); return box;
}

// The showcase: one trophy large and moving, with Axel's note beside it. The arrows walk through the ranking.
let stage = null;
function showcase(ranked, at) {
  if (!stage) {
    stage = make('dialog', 'showcase'); stage.setAttribute('aria-labelledby', 'showcase-name'); document.body.append(stage);
    stage.onclick = event => { if (event.target === stage) stage.close(); }; stage.onclose = () => { stage.stop(); stage.replaceChildren(); };
    stage.onkeydown = event => { const d = { ArrowLeft: -1, ArrowRight: 1 }[event.key]; if (d) stage.step(d); };
  }
  stage.stop?.(); const item = ranked[at], light = make('div', 'showcase-light'), text = make('div', 'showcase-text'), keys = make('div', 'showcase-keys'), name = make('h3', '', nameOf(item)), move = mover(light, item);
  stage.stop = () => move(false); stage.step = d => { if (ranked[at + d]) showcase(ranked, at + d); };
  name.id = 'showcase-name'; light.append(figure(item)); if (!still()) move(true);
  text.append(make('b', 'showcase-place', '#' + (at + 1)), name); if (item.year) text.append(make('small', '', item.year)); text.append(make('p', item.note ? '' : 'none', item.note ?? 'No review yet.'));
  const back = press('console-btn', 'The one ranked above', () => stage.step(-1)), next = press('console-btn', 'The one ranked below', () => stage.step(1)), shut = press('console-btn', '', () => stage.close());
  back.textContent = '◀'; next.textContent = '▶'; shut.textContent = 'Close'; back.disabled = at === 0; next.disabled = at === ranked.length - 1; keys.append(back, shut, next);
  stage.replaceChildren(light, text, keys); if (!stage.open) stage.showModal(); shut.focus({ preventScroll: true });
}
