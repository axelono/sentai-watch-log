// ?sample&trophies: the ranking room with the test trophies, so Axel can pick a style. Two rows of the same three seasons:
// on a shared base with a name plate, or each its own shape. Every trophy is a still picture with a moving one laid over it
// (tools/trophies renders both). The page never loads this file.
import { planks } from './props.js';
import { measure, refresh } from './engine.js';

const ROWS = [['a', 'Shared base'], ['b', 'Own shape']];
const SEASONS = [['boukenger', 'Boukenger', 'a compass relic half stuck in its stone', 'a compass relic half stuck in a temple guardian\'s head'], ['bioman', 'Bioman', 'bio particles round a helix', 'a giant robot\'s hand letting the bio particles go'], ['lupat', 'Lupinranger VS Patranger', 'a hat, half thief and half police, with the treasure inside', 'a thief\'s arm and a police arm chained to one treasure']];
const make = (tag, name = '', text) => { const n = document.createElement(tag); n.className = name; if (text) n.textContent = text; return n; };
const picture = (id, kind) => new URL(`../../assets/base/trophies/${id}.${kind}`, import.meta.url).href;
const root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)'), hall = document.querySelector('[data-floor="hall"]'), board = document.getElementById('season-board'), all = [];

document.head.append(Object.assign(make('link'), { rel: 'stylesheet', href: new URL('../../css/trophies-preview.css', import.meta.url).href }));

// One trophy: moves(true) lays the moving picture over the still one once it is ready, so nothing pops.
function trophy(id, says) {
  const stage = make('div', 'trophy-stage'), still = make('img'), press = make('button'); let film = null, want = false;
  still.src = picture(id, 'webp'); still.alt = ''; press.type = 'button'; press.setAttribute('aria-label', `Move or stop: ${says}`); stage.append(still, press);
  const me = { stage, moves(on) {
    want = on; press.setAttribute('aria-pressed', String(on));
    if (!on) { film?.classList.remove('on'); const old = film; film = null; setTimeout(() => old?.remove(), 450); return; }
    if (film) return;
    const next = film = make('img', 'moving'); next.alt = ''; next.src = picture(id, 'avif'); next.decode().then(() => { if (film !== next) return; still.after(next); requestAnimationFrame(() => requestAnimationFrame(() => next.classList.add('on'))); }, () => { if (film === next) film = null; });
  } };
  press.onclick = () => { me.moves(!want); tell(); }; Object.defineProperty(me, 'on', { get: () => want }); all.push(me); return stage;
}
function row([style, name], shelf) {
  const list = make('ol', 'trophy-row' + (shelf ? ' on-shelf' : '')); list.dataset.style = style; list.setAttribute('aria-label', name);
  const sign = make('li', 'row-sign', name); list.append(sign);
  SEASONS.forEach(([id, short, ...what], i) => {
    const li = make('li'), block = make('div', shelf ? 'shelf-block' : 'podium-block'), plate = make('div', 'podium-plate'); li.dataset.place = i + 1; if (!shelf) block.dataset.place = i + 1;
    plate.append(make('span', '', short)); li.append(trophy(id + '-' + style, `${short}, ${what[style === 'a' ? 0 : 1]}`), block, plate); list.append(li);
  });
  if (shelf) list.append(hang());
  return list;
}
// The shelf: two thick planks on wooden brackets, painted with the cave's own wood.
function hang() {
  const c = make('canvas', 'trophy-shelf'); c.setAttribute('aria-hidden', 'true');
  new ResizeObserver(() => {
    const w = c.clientWidth, h = c.clientHeight, k = Math.min(2, devicePixelRatio); if (!w) return; c.width = w * k; c.height = h * k; const g = c.getContext('2d'); g.scale(k, k); const top = h * 0.12, deep = h * 0.7;
    for (const u of [0.06, 0.5, 0.94]) { g.fillStyle = '#4d331a'; g.beginPath(); g.moveTo(w * u - 9, top + deep - 2); g.lineTo(w * u + 9, top + deep - 2); g.lineTo(w * u + 5, h); g.lineTo(w * u - 5, h); g.fill(); }
    planks(g, 5, 0, w - 10, top + 2, 1, '#b98a55', 4, true); planks(g, 0, top, w, deep, 2, '#8a6238', 7, true);
    const s = g.createLinearGradient(0, top, 0, top + 9); s.addColorStop(0, 'rgba(255,230,180,.35)'); s.addColorStop(1, 'rgba(255,230,180,0)'); g.fillStyle = s; g.fillRect(0, top, w, 9);
    for (const u of [0.015, 0.985]) for (const v of [0.25, 0.75]) { g.fillStyle = '#2a1a0c'; g.beginPath(); g.arc(w * u, top + deep * v, 3, 0, 7); g.fill(); }
  }).observe(c); return c;
}

const bar = make('div', 'festive-preview trophy-test'), buttons = {}; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Try the trophies');
const button = (key, text, press) => { const b = buttons[key] = make('button', '', text); b.type = 'button'; b.onclick = press; bar.append(b); };
let shown = '';
function show(which) {
  const moving = all.length ? all.some(t => t.on) : !calm.matches && root.dataset.motion !== 'paused'; all.length = 0; shown = which;
  const box = make('div', 'trophy-rows' + (which === 'both' ? ' both' : '')); for (const r of ROWS) if (which === 'both' || which === r[0]) box.append(row(r, which === 'both' && r[0] === 'a'));
  board.replaceChildren(board.querySelector('h3'), box); move(moving); refresh('hall'); measure();
}
function move(on) { for (const t of all) t.moves(on); tell(); }
function tell() { for (const k of ['both', 'a', 'b']) buttons[k].setAttribute('aria-pressed', String(k === shown)); const on = all.every(t => t.on), off = all.every(t => !t.on); buttons.move.setAttribute('aria-pressed', String(on)); buttons.still.setAttribute('aria-pressed', String(off)); }
const land = () => scrollTo({ top: hall.getBoundingClientRect().top + scrollY - bar.offsetHeight + 2 });
button('both', 'Both rows', () => { show('both'); land(); }); button('a', 'Shared base', () => { show('a'); land(); }); button('b', 'Own shape', () => { show('b'); land(); }); bar.append(make('i')); button('move', 'Moving', () => move(true)); button('still', 'Still', () => move(false));
document.body.prepend(bar); show('both'); land(); setTimeout(land, 400);
new MutationObserver(() => move(root.dataset.motion !== 'paused')).observe(root, { attributes: true, attributeFilter: ['data-motion'] });
