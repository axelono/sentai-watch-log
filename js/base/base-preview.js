// ?sample&base puts a small bar on the sample page to try the base: its stage, the hour, a holiday, how far the part is, how much is ranked (&hall opens on the trophy hall), whose logbook lies on the screen (every season before it is finished), which films hang on it, the log button's lamp changing season, the television eating, a
// logged episode and a key's ride to the vault. Only for looking at a change before it goes live; the page never loads it.
import { EVENTS, trigger } from './events.js';
import { change } from '../log-lamp.js';
import { tryFeed } from './feed.js';
const STAGES = [['Cave', 0], ['Workshop', 6], ['Assembly line', 17], ['Control room', 28], ['Launch silo', 38]];
const HOURS = [['Morning', '09:00'], ['Afternoon', '15:00'], ['Sunset', '20:30'], ['Night', '22:30'], ['4 AM', '04:00']];
const DAYS = [['Ordinary day', '2026-11-20'], ['Christmas', '2026-12-25'], ['Halloween', '2027-10-31'], ['Early October', '2027-10-05'], ['New Year sheep', '2027-01-03'], ['Three Kings eve', '2027-01-05'], ['Three Kings', '2027-01-06']];
const WORK = [['Chalk sketch', 6], ['Raw metal', 16], ['Cut out', 26], ['Welded', 36], ['Painted', 47]];
const BOOKS = [['Book: the sample log', ''], ...['Denziman', 'Sun Vulcan', 'Goggle-V', 'Dynaman', 'Bioman', 'Changeman', 'GoGoFive', 'Timeranger'].map((name, i) => [name + '’s book', ['denziman', 'sunvulcan', 'goggle-v', 'dynaman', 'bioman', 'changeman', 'gogofive', 'timeranger'][i]])];
const DOZER = [['Crate: by the clock', ''], ['Somebody on it', '1'], ['Nobody on it', '0']];
const LAMPS = [['Log lamp…', ''], ['to Sun Vulcan', 'sunvulcan', 'denziman'], ['to Goggle-V', 'goggle-v', 'sunvulcan'], ['to Dynaman', 'dynaman', 'goggle-v'], ['to Bioman', 'bioman', 'dynaman']];
const RANKED = [['3 ranked', 3], ['5 ranked', 5], ['12 ranked', 12], ['42 ranked', 42]];
const FILMS = [['Films: the sample log', ''], ['Tape, disc, TV special', 'tape,disc,tv'], ['Cinema, tape, TV special', 'cinema,tape,tv'], ['Cinema, disc, TV special', 'cinema,disc,tv'], ['3-D glasses, tape, disc', '3d,tape,disc']];
const q = new URLSearchParams(location.search), [date, hour] = (q.get('date') ?? '').split('T'), bar = document.createElement('form');
bar.className = 'festive-preview'; bar.setAttribute('aria-label', 'Preview the base');
const list = (label, rows, value) => { const s = document.createElement('select'); s.className = 'console-select'; s.setAttribute('aria-label', label); for (const [text, v] of rows) s.add(new Option(text, v)); s.value = value; if (s.selectedIndex < 0) s.selectedIndex = 0; bar.append(s); return s; };
const button = (text, press) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = text; b.onclick = press; bar.append(b); return b; };
const stage = list('Stage of the base', STAGES, q.get('hangar') ?? 0), time = list('Hour', HOURS, hour ?? '15:00'), day = list('Day', DAYS, date), work = list('The part', WORK, q.get('ep') ?? 6), ranked = list('The ranking', RANKED, q.get('ranked') ?? 3), book = list('The book on the screen', BOOKS, q.get('book') ?? ''), films = list('What hangs on the screen', FILMS, q.get('films') ?? ''), dozer = list('The crate in the hangar', DOZER, q.get('dozer') ?? '');
const go = (more = '') => { location.search = `?sample&base&seen&hangar=${stage.value}&date=${day.value}T${time.value}&ep=${work.value}&ranked=${ranked.value}${book.value ? '&book=' + book.value : ''}${films.value ? '&films=' + films.value : ''}${dozer.value ? '&dozer=' + dozer.value : ''}${q.has('fps') ? '&fps' : ''}${more}`; };
if (day.value.includes('-10-')) await import('./spooky.js'); // October's own events
if (/-01-0[56]/.test(day.value)) await import('./kings.js'); // and the Three Kings'
const happens = day.selectedIndex ? list('Random event', [['Random events', ''], ...EVENTS.map(e => [e.label, e.name])], '') : null;
const lamp = list('The lamp on the log button', LAMPS, '');
const changeLamp = id => { const on = document.querySelector('#log-next .log-lamp'); on.scrollIntoView({ block: 'center', behavior: 'smooth' }); setTimeout(() => change(on, id, LAMPS.find(l => l[1] === id)[2]), 700); }; // as often as it is picked
const toSet = what => { document.querySelector('.feed-slot').scrollIntoView({ block: 'center', behavior: 'smooth' }); setTimeout(() => tryFeed(what), 500); }, strip = list('The episodes round the television', [['TV episodes…', ''], ['Only the last one left', 'last'], ['A whole new season', 'fresh'], ['Spit one back', 'back']], '');
button('Feed the TV', () => toSet('more'));
button('Log an episode', () => { document.querySelector('.bench').scrollIntoView({ block: 'center', behavior: 'smooth' }); setTimeout(() => dispatchEvent(new Event('sentai:sample-log')), 700); });
button('Send a key down', () => go('&preview=' + (book.value ? BOOKS[Math.max(1, book.selectedIndex - 1)][1] : 'kakuranger'))); // with a book on the screen, the season before it and its book
// Only the last part of it, as often as it is pressed: the key and its book on their way down, without the key's film first.
let riding = false; const ride = async () => {
  if (riding) return; riding = true; const [{ sendOff, seasonsNow }, { holdScroll }] = await Promise.all([import('./main.js'), import('../animations.js')]), all = seasonsNow(), id = book.value || 'denziman', season = all.find(s => s.id === id), slot = document.getElementById('keys').children[all.indexOf(season)], well = document.getElementById('keywell'), had = [slot.firstElementChild.innerHTML, slot.querySelector('small').textContent, slot.dataset.status];
  slot.parentElement.scrollLeft = slot.offsetLeft - slot.parentElement.clientWidth / 2 + slot.offsetWidth / 2; const hold = holdScroll(document.getElementById('stage'), slot.firstElementChild); well.innerHTML = SentaiKeys.renderKey(id, 'after'); slot.firstElementChild.innerHTML = SentaiKeys.renderKey(id, 'empty'); slot.dataset.status = 'watching';
  try { await sendOff({ key: well.firstElementChild, slot, season, hold }); } finally { hold.release(); well.replaceChildren(); [slot.firstElementChild.innerHTML, slot.querySelector('small').textContent, slot.dataset.status] = had; riding = false; }
};
button('The book’s ride', ride);
bar.addEventListener('change', event => { if (event.target === lamp) { const id = lamp.value; lamp.value = ''; if (id) changeLamp(id); return; } if (event.target === strip) { const what = strip.value; strip.value = ''; if (what) toSet(what); return; } if (event.target !== happens) { go(); return; } const pick = EVENTS.find(e => e.name === happens.value); happens.value = ''; if (pick && !trigger(pick.name)) { day.value = DAYS.find(([, d]) => d.endsWith(pick.day))?.[1] ?? day.value; go('&event=' + pick.name + ':0'); } });
document.body.prepend(bar);
if (q.has('hall')) { const hall = document.querySelector('[data-floor="hall"]'), land = () => scrollTo({ top: hall.getBoundingClientRect().top + scrollY - bar.offsetHeight }); land(); setTimeout(land, 500); }
if (q.has('films')) { const glass = document.getElementById('films'), look = () => glass.scrollIntoView({ block: 'center' }); look(); setTimeout(look, 900); }
if (!date) go();
