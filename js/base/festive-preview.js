// ?festive puts a small bar on the page to try the holidays: a moment, a size of the base and a year. Only for looking at
// a change before it goes live; the page itself never loads this file.
import { EVENTS, trigger } from './events.js';
const MOMENTS = [
  ['Christmas Day', y => `${y - 1}-12-25`], ['Dec 31, afternoon', y => `${y - 1}-12-31T16:00`], ['Dec 31, night', y => `${y - 1}-12-31T22:00`], ['Just before midnight', y => `${y - 1}-12-31T23:59:40`],
  ['First visit of the year', y => `${y}-01-02T10:00`], ['Jan 1, morning', y => `${y}-01-01T09:00&seen`], ['Jan 5, Three Kings eve', y => `${y}-01-05&seen`], ['Jan 6, Three Kings', y => `${y}-01-06&seen`], ['An ordinary day', y => `${y}-06-01`],
];
const BASES = [['As it is now', ''], ['Cave', 0], ['Workshop, 5', 6], ['Assembly line, 15', 17], ['Control room, 25', 28], ['Launch silo, 35', 38]];
const q = new URLSearchParams(location.search), date = q.get('date') ?? '', bar = document.createElement('form');
bar.className = 'festive-preview'; bar.setAttribute('aria-label', 'Preview the holidays');
const year = /^2027-(0[2-9]|1)|^2028/.test(date) ? 2028 : 2027;
const list = (name, label, rows, value) => { const s = document.createElement('select'); s.className = 'console-select'; s.setAttribute('aria-label', label); for (const [text, v] of rows) s.add(new Option(text, v)); s.value = value; s.name = name; bar.append(s); return s; };
const now = MOMENTS.findIndex(([, f]) => f(year).replace('&seen', '') === date);
const moment = list('moment', 'Moment', MOMENTS.map(([t], i) => [t, i]), Math.max(0, now)), base = list('base', 'Base', BASES, q.get('hangar') ?? ''), when = list('year', 'New year', [['2027', 2027], ['2028', 2028]], year);
if (/-01-0[56]/.test(date)) await import('./kings.js'); // the events of those two days
const happens = list('event', 'Random event', [['Random events', ''], ...EVENTS.map(q => [q.label, q.name])], '');
bar.addEventListener('change', event => {
  // an event that is up today plays at once, another one goes to its day first; picking it again plays its next ending
  const pick = event.target === happens ? EVENTS.find(q => q.name === happens.value) : null; happens.value = ''; if (event.target === happens && (!pick || trigger(pick.name))) return;
  if (pick) { location.search = '?festive&date=' + (pick.day.startsWith('-12') ? when.value - 1 : when.value) + pick.day + '&seen&event=' + pick.name + ':0' + (base.value === '' ? '' : '&hangar=' + base.value); return; }
  location.search = '?festive&date=' + MOMENTS[+moment.value][1](+when.value) + (base.value === '' ? '' : '&hangar=' + base.value) + (q.has('fps') ? '&fps' : ''); });
document.body.prepend(bar);
if (now < 0 && !q.has('event')) bar.dispatchEvent(new Event('change'));
