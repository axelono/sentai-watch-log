// ?sample&trophies: the ranking room with the test trophies, so Axel can pick a style. Two rows of the same three seasons:
// on a shared base with a name plate, or each its own shape. Every trophy is a still picture with a moving one laid over it
// (tools/trophies renders both). One style alone shows the whole room at 42 ranked seasons, with copies as stand-ins.
// The page never loads this file.
import { planks } from './props.js';
import { measure, refresh } from './engine.js';

const ROWS = [['a', 'Shared base'], ['b', 'Own shape']];
const YEARS = { boukenger: 2006, bioman: 1984, lupat: 2018 };
const SEASONS = [['boukenger', 'Boukenger', 'a compass relic half stuck in its stone', 'a compass relic half stuck in a temple guardian\'s head'], ['bioman', 'Bioman', 'bio particles round a helix', 'a giant robot\'s hand letting the bio particles go'], ['lupat', 'Lupinranger VS Patranger', 'a hat, half thief and half police, with the treasure inside', 'a thief\'s arm and a police arm chained to one treasure']];
const make = (tag, name = '', text) => { const n = document.createElement(tag); n.className = name; if (text) n.textContent = text; return n; };
const picture = (id, kind) => new URL(`../../assets/base/trophies/${id}.${kind}`, import.meta.url).href;
const root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)'), hall = document.querySelector('[data-floor="hall"]'), board = document.getElementById('season-board'), all = [];

document.head.append(Object.assign(make('link'), { rel: 'stylesheet', href: new URL('../../css/trophies-preview.css', import.meta.url).href }));

// One trophy: moves(true) lays the moving picture over the still one once it is ready, so nothing pops.
function trophy(id, says, place) {
  const stage = make('div', 'trophy-stage'), still = make('img'), press = make('button'); let film = null, want = false;
  still.src = picture(id, 'webp'); still.alt = ''; press.type = 'button'; press.setAttribute('aria-label', `Showcase: ${says}`); stage.append(still, press);
  const me = { stage, moves(on) {
    want = on;
    if (!on) { film?.classList.remove('on'); const old = film; film = null; setTimeout(() => old?.remove(), 450); return; }
    if (film) return;
    const next = film = make('img', 'moving'); next.alt = ''; next.src = picture(id, 'avif'); next.decode().then(() => { if (film !== next) return; still.after(next); requestAnimationFrame(() => requestAnimationFrame(() => next.classList.add('on'))); }, () => { if (film === next) film = null; });
  } };
  press.onclick = () => showcase(place, id.slice(-1)); Object.defineProperty(me, 'on', { get: () => want }); all.push(me); return stage;
}
function row([style, name], shelf) {
  const list = make('ol', 'trophy-row' + (shelf ? ' on-shelf' : '')); list.dataset.style = style; list.setAttribute('aria-label', name);
  const sign = make('li', 'row-sign', name); list.append(sign);
  SEASONS.forEach(([id, short, ...what], i) => {
    const li = make('li'), block = make('div', shelf ? 'shelf-block' : 'podium-block'), plate = make('div', 'podium-plate'); li.dataset.place = i + 1; if (!shelf) block.dataset.place = i + 1;
    plate.append(make('span', '', short)); li.append(trophy(id + '-' + style, `${short}, ${what[style === 'a' ? 0 : 1]}`, i + 1), block, plate); list.append(li);
  });
  if (shelf) list.append(hang());
  return list;
}
const LAST = 42, standIn = place => SEASONS[place <= 3 ? place - 1 : (place * 7 + (place >> 2)) % 3];
// Places 4 to 42: the cabinet the podium stands on, small still trophies in ranking order, as many to a shelf as fit.
function cabinet(style) {
  const list = make('ol', 'trophy-cabinet'); list.start = 4; list.setAttribute('aria-label', 'Places 4 to 42');
  for (let place = 4; place <= LAST; place++) {
    const [id, short] = standIn(place), li = make('li'), press = make('button'), img = make('img'), tag = make('span', 'tag'); press.type = 'button'; press.onclick = () => showcase(place, style); img.src = picture(id + '-' + style, 'webp'); img.alt = ''; img.loading = 'lazy'; img.decoding = 'async';
    tag.append(make('b', '', String(place)), make('span', '', short)); press.append(img, tag); li.append(press); list.append(li);
  }
  const rest = make('li', 'rest'); rest.setAttribute('aria-hidden', 'true'); list.append(rest);
  const wood = document.createElement('canvas'); wood.width = 480; wood.height = 40; planks(wood.getContext('2d'), 0, 0, 480, 40, 1, '#9a6f42', 11, true); list.style.setProperty('--plank', `url(${wood.toDataURL()})`);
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

// The showcase: one trophy large and moving with his review beside it; the arrows walk through the ranking.
let box = null;
function showcase(place, style) {
  if (!box) {
    box = make('dialog', 'showcase'); box.setAttribute('aria-labelledby', 'showcase-name'); box.onclick = e => { if (e.target === box) box.close(); }; box.onclose = () => box.replaceChildren();
    box.onkeydown = e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) box.go(d); }; document.body.append(box);
  }
  const [id, name] = standIn(place), light = make('div', 'showcase-light'), still = make('img'), film = make('img', 'moving'), text = make('div', 'showcase-text'), title = make('h3', '', name), keys = make('div', 'showcase-keys');
  still.src = picture(`${id}-${style}`, 'webp'); still.alt = ''; film.alt = ''; light.append(still);
  if (!calm.matches && root.dataset.motion !== 'paused') { film.src = picture(`${id}-${style}`, 'avif'); film.decode().then(() => { light.append(film); requestAnimationFrame(() => requestAnimationFrame(() => film.classList.add('on'))); }, () => {}); }
  title.id = 'showcase-name'; const key = (label, sign, press, off) => { const b = make('button', 'console-btn', sign); b.type = 'button'; b.setAttribute('aria-label', label); b.disabled = off; b.onclick = press; keys.append(b); return b; };
  box.go = d => { const to = place + d; if (to >= 1 && to <= LAST) showcase(to, style); };
  text.append(make('b', 'showcase-place', '#' + place), title, make('small', '', String(YEARS[id])), make('p', '', `Your review of ${name} goes here, in your own words. (Sample text)`));
  key('The one ranked above', '◀', () => box.go(-1), place === 1); const shut = key('Close', 'Close', () => box.close()); key('The one ranked below', '▶', () => box.go(1), place === LAST);
  box.replaceChildren(light, text, keys); if (!box.open) box.showModal(); shut.focus({ preventScroll: true });
}

const bar = make('div', 'festive-preview trophy-test'), buttons = {}; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Try the trophies');
const button = (key, text, press) => { const b = buttons[key] = make('button', '', text); b.type = 'button'; b.onclick = press; bar.append(b); };
let shown = '';
function show(which) {
  const moving = all.length ? all.some(t => t.on) : !calm.matches && root.dataset.motion !== 'paused'; all.length = 0; shown = which;
  const box = make('div', 'trophy-rows' + (which === 'both' ? ' both' : '')); for (const r of ROWS) if (which === 'both' || which === r[0]) { box.append(row(r, which === 'both' && r[0] === 'a')); if (which !== 'both') box.append(cabinet(which)); }
  board.replaceChildren(board.querySelector('h3'), box); move(moving); refresh('hall'); measure();
}
function move(on) { for (const t of all) t.moves(on); tell(); }
function tell() { for (const k of ['both', 'a', 'b']) buttons[k].setAttribute('aria-pressed', String(k === shown)); const on = all.every(t => t.on), off = all.every(t => !t.on); buttons.move.setAttribute('aria-pressed', String(on)); buttons.still.setAttribute('aria-pressed', String(off)); }
const land = () => scrollTo({ top: hall.getBoundingClientRect().top + scrollY - bar.offsetHeight + 2 });
button('both', 'Both rows', () => { show('both'); land(); }); for (const [k, name] of ROWS) button(k, name, () => { const flip = shown !== 'both', y = scrollY; show(k); if (flip) scrollTo({ top: y }); else land(); }); bar.append(make('i')); button('move', 'Moving', () => move(true)); button('still', 'Still', () => move(false));
document.body.prepend(bar); show(new URLSearchParams(location.search).get('trophies') || 'both'); land(); setTimeout(land, 400);
new MutationObserver(() => move(root.dataset.motion !== 'paused')).observe(root, { attributes: true, attributeFilter: ['data-motion'] });
