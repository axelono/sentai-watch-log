// ?sample&base puts one slim line on the sample page to try the base: its five stages, two drawers and a fold. "Look" is how
// it looks (LOOK below), "Play" is what can be played in it (PLAY). Only for looking at a change before it goes live; the
// live page never loads this file or its style, css/base-preview.css.
// A NEW CONTROL IS ONE ROW in one of the two tables; nothing else. &hall opens on the trophy hall, &films on the screen.
import { EVENTS, trigger } from './events.js';
import { change } from '../log-lamp.js';
import { tryFeed } from './feed.js';
const BASES = [['Cave', 'Cave', 0], ['Workshop', 'Shop', 6], ['Assembly line', 'Line', 17], ['Control room', 'Room', 28], ['Launch silo', 'Silo', 38]]; // name, name on a phone, seasons in
const BOOKS = [['Denziman', 'denziman'], ['Sun Vulcan', 'sunvulcan'], ['Goggle-V', 'goggle-v'], ['Dynaman', 'dynaman'], ['Bioman', 'bioman'], ['Changeman', 'changeman'], ['GoGoFive', 'gogofive'], ['Timeranger', 'timeranger']];
const q = new URLSearchParams(location.search), [date = '', clock = ''] = (q.get('date') ?? '').split('T');

// ---------- the drawer "Look" ----------
// name: its parameter in the address (day and hour are the two halves of &date). rows: [text, value]. The first row is the
// normal one, unless `normal` names another; an empty value leaves the parameter out.
const LOOK = [
  { name: 'hour', label: 'Hour', normal: '15:00', rows: [['Morning', '09:00'], ['Afternoon', '15:00'], ['Sunset', '20:30'], ['Night', '22:30'], ['4 AM', '04:00']] },
  { name: 'day', label: 'Day', rows: [['Ordinary day', '2026-11-20'], ['Christmas', '2026-12-25'], ['Halloween', '2027-10-31'], ['Early October', '2027-10-05'], ['New Year sheep', '2027-01-03'], ['Three Kings eve', '2027-01-05'], ['Three Kings', '2027-01-06']] },
  { name: 'ep', label: 'The part', rows: [['Chalk sketch', '6'], ['Raw metal', '16'], ['Cut out', '26'], ['Welded', '36'], ['Painted', '47']] },
  { name: 'ranked', label: 'Trophy hall', rows: [['3 ranked', '3'], ['5 ranked', '5'], ['12 ranked', '12'], ['42 ranked', '42']] },
  { name: 'book', label: 'Book', rows: [['The sample log', ''], ...BOOKS] }, // whose logbook lies on the screen; every season before it is finished
  { name: 'films', label: 'Films', rows: [['The sample log', ''], ['Tape, disc, TV special', 'tape,disc,tv'], ['Cinema, tape, TV special', 'cinema,tape,tv'], ['Cinema, disc, TV special', 'cinema,disc,tv'], ['3-D glasses, tape, disc', '3d,tape,disc']] },
  { name: 'dozer', label: 'Crate', rows: [['By the clock', ''], ['Somebody on it', '1'], ['Nobody on it', '0']] },
];
const DAY = LOOK.find(c => c.name === 'day');
const given = { hour: clock, day: date }, set = {};
for (const c of LOOK) { c.normal ??= c.rows[0][1]; set[c.name] = (c.name in given ? given[c.name] : q.get(c.name)) || c.normal; }
const changed = LOOK.filter(c => set[c.name] !== c.normal);
// To the same page with something else set. What only belongs to one visit is dropped, the rest of the address stays.
const go = (other = {}, more = {}) => {
  const to = new URLSearchParams(q), { day, hour, ...rest } = { ...set, ...other };
  if (date) for (const once of ['preview', 'event', 'hall', 't']) to.delete(once);
  for (const [name, value] of Object.entries({ seen: '', hangar: q.get('hangar') ?? 0, ...rest, date: day + 'T' + hour, ...more })) if (value === '' && name !== 'seen') to.delete(name); else to.set(name, value);
  location.search = '?' + to.toString().replace(/=(?=&|$)/g, '').replaceAll('%3A', ':').replaceAll('%2C', ',');
};

// ---------- the drawer "Play" ----------
if (set.day.includes('-10-')) await import('./spooky.js'); // October's own events
if (/-01-0[56]/.test(set.day)) await import('./kings.js'); // and the Three Kings'
const show = (what, then, wait) => { document.querySelector(what).scrollIntoView({ block: 'center', behavior: 'smooth' }); setTimeout(then, wait); };
const toSet = what => show('.feed-slot', () => tryFeed(what), 500);
const changeLamp = (id, from) => show('#log-next .log-lamp', () => change(document.querySelector('#log-next .log-lamp'), id, from), 700);
// Only the last part of it, as often as it is pressed: the key and its book on their way down, without the key's film first.
let riding = false; const ride = async () => {
  if (riding) return; riding = true; const [{ sendOff, seasonsNow }, { holdScroll }] = await Promise.all([import('./main.js'), import('../animations.js')]), all = seasonsNow(), id = set.book || 'denziman', season = all.find(s => s.id === id), slot = document.getElementById('keys').children[all.indexOf(season)], well = document.getElementById('keywell'), had = [slot.firstElementChild.innerHTML, slot.querySelector('small').textContent, slot.dataset.status];
  slot.parentElement.scrollLeft = slot.offsetLeft - slot.parentElement.clientWidth / 2 + slot.offsetWidth / 2; const hold = holdScroll(document.getElementById('stage'), slot.firstElementChild); well.innerHTML = SentaiKeys.renderKey(id, 'after'); slot.firstElementChild.innerHTML = SentaiKeys.renderKey(id, 'empty'); slot.dataset.status = 'watching';
  try { await sendOff({ key: well.firstElementChild, slot, season, hold }); } finally { hold.release(); well.replaceChildren(); [slot.firstElementChild.innerHTML, slot.querySelector('small').textContent, slot.dataset.status] = had; riding = false; }
};
// An event that is up today plays at once, as often as it is pressed; another one goes to its day first.
const happen = e => { if (!trigger(e.name)) go({ day: DAY.rows.find(([, d]) => d.endsWith(e.day))?.[1] ?? set.day }, { event: e.name + ':0' }); };
// at: where on the page it happens, the heading it stands under.
const PLAY = [
  { at: 'TV', label: 'Feed it', play: () => toSet('more') },
  { at: 'TV', label: 'Last episode left', play: () => toSet('last') },
  { at: 'TV', label: 'A new season', play: () => toSet('fresh') },
  { at: 'TV', label: 'Spit one back', play: () => toSet('back') },
  { at: 'Workbench', label: 'Log an episode', play: () => show('.bench', () => dispatchEvent(new Event('sentai:sample-log')), 700) },
  ...BOOKS.slice(1, 5).map(([name, id], i) => ({ at: 'Log lamp, to', label: name, play: () => changeLamp(id, BOOKS[i][1]) })),
  { at: 'Key ride', label: 'Send a key down', play: () => go({}, { preview: set.book ? BOOKS[Math.max(0, BOOKS.findIndex(b => b[1] === set.book) - 1)][1] : 'kakuranger' }) }, // with a book on the screen, the season before it and its book
  { at: 'Key ride', label: 'Only the book’s ride', play: ride },
  ...(set.day === DAY.normal ? [] : EVENTS.map(e => ({ at: 'Crew', label: e.label, play: () => happen(e) }))),
];

// ---------- the bar ----------
const KEPT = 'sentai-preview-bar', kept = { open: '', folded: false }; // what was open and folded, for the next time
try { Object.assign(kept, JSON.parse(localStorage.getItem(KEPT))); } catch { /* nothing kept */ }
const el = (tag, props = {}, ...inside) => { const e = Object.assign(document.createElement(tag), props); e.append(...inside); return e; };
const key = (text, press, props) => el('button', { type: 'button', textContent: text, onclick: press, ...props });
const field = c => {
  const text = c.rows.find(r => r[1] === set[c.name]), off = changed.includes(c);
  const list = el('select', { onchange: () => go({ [c.name]: list.value }) }, ...c.rows.map(([t, v]) => new Option(t, v)), ...(text ? [] : [new Option(set[c.name] + ' (from the link)', set[c.name])]));
  list.value = set[c.name]; return el('label', { className: off ? 'changed' : '' }, el('span', { textContent: c.label + (off ? ', changed' : '') }), list);
};
const group = at => { const g = el('div', { className: 'group' }, el('span', { textContent: at }), el('div', {}, ...PLAY.filter(p => p.at === at).map(p => key(p.label, () => { keep({ open: '' }); p.play(); })))); g.setAttribute('role', 'group'); g.setAttribute('aria-label', at); return g; };
const drawers = {
  look: el('div', { id: 'preview-look', className: 'drawer' }, ...LOOK.map(field), key(changed.length ? 'Back to normal' : 'All normal', () => go(Object.fromEntries(LOOK.map(c => [c.name, c.normal]))), { className: 'reset', disabled: !changed.length })),
  play: el('div', { id: 'preview-play', className: 'drawer' }, ...[...new Set(PLAY.map(p => p.at))].map(group), ...(PLAY.some(p => p.at === 'Crew') ? [] : [el('p', { textContent: 'The crew has events on a holiday: pick one under Look, Day.' })])),
};
const badge = () => changed.length ? [el('b', { textContent: changed.length, title: changed.length + ' changed' })] : [], seasons = +(q.get('hangar') ?? 0), base = BASES.findLast(b => b[2] <= seasons) ?? BASES[0];
const bases = el('div', { className: 'bases' }, ...BASES.map(b => { const k = key('', () => b !== base && go({}, { hangar: b[2] }), { title: b[0] }); k.append(el('span', { textContent: b[0] }), el('span', { textContent: b[1] })); k.setAttribute('aria-pressed', b === base); return k; }));
bases.setAttribute('role', 'group'); bases.setAttribute('aria-label', 'Stage of the base');
const opener = (name, text, ...more) => { const k = key(text, () => keep({ open: kept.open === name ? '' : name }), { className: 'opener' }); k.append(...more); k.setAttribute('aria-controls', 'preview-' + name); return k; };
const openers = { look: opener('look', 'Look', ...badge()), play: opener('play', 'Play') }, fold = key('', () => keep({ folded: !kept.folded }), { className: 'fold' });
const summary = el('span', { className: 'summary', textContent: changed.map(c => c.label + ': ' + (c.rows.find(r => r[1] === set[c.name])?.[0] ?? set[c.name])).join(' · ') });
const bar = el('section', { className: 'preview-bar' }, el('div', { className: 'line' }, bases, openers.look, openers.play, summary, fold), drawers.look, drawers.play);
bar.setAttribute('aria-label', 'Preview the base');
function keep(what) {
  Object.assign(kept, what); try { localStorage.setItem(KEPT, JSON.stringify(kept)); } catch { /* private window */ }
  bar.classList.toggle('folded', kept.folded); fold.replaceChildren(...kept.folded ? ['Test', ...badge()] : []); fold.setAttribute('aria-expanded', !kept.folded); fold.setAttribute('aria-label', kept.folded ? 'Open the preview bar' : 'Fold the preview bar away');
  for (const name in drawers) { const open = kept.open === name && !kept.folded; drawers[name].hidden = !open; openers[name].setAttribute('aria-expanded', open); }
}
bar.addEventListener('keydown', e => { if (e.key === 'Escape' && kept.open && !kept.folded) { openers[kept.open].focus(); keep({ open: '' }); } });
const style = el('link', { rel: 'stylesheet', href: new URL('../../css/base-preview.css', import.meta.url).href });
const styled = new Promise(done => { style.onload = style.onerror = done; }); document.head.append(style); await styled;
keep({}); document.body.prepend(bar);
if (q.has('hall')) { const hall = document.querySelector('[data-floor="hall"]'), land = () => scrollTo({ top: hall.getBoundingClientRect().top + scrollY - bar.offsetHeight }); land(); setTimeout(land, 500); }
if (q.has('films')) { const glass = document.getElementById('films'), look = () => glass.scrollIntoView({ block: 'center' }); look(); setTimeout(look, 900); }
if (!date) go();
