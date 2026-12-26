// The photo wall (Axel, 2026-12-26: "Start the photo wall", "build it"): when a season is finished the crew takes one photo of
// themselves in the hangar, and never gets it right. The wall is in the crew room (js/room.js), a photo taken down turns over,
// and js/photo-art.js draws them. data/photos.json keeps only what the log can't tell: the days, and what went wrong.
import { make, press, still } from './dom.js';
import { dataFile } from './storage.js';
import { piecesOn } from './holidays.js';
import { stageOf } from './base/looks.js';
import { readBooks } from './logbook.js';
import { readMinutes, summary, tagOf } from './clock.js';
import { GAGS, W, H, paintPhoto, photoReady } from './photo-art.js';

const nameOf = season => season.short ?? season.title, hidden = node => { node.setAttribute('aria-hidden', 'true'); return node; };
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], parts = date => date.split('-').map(Number), long = date => { const [y, m, d] = parts(date); return `${MONTHS[m - 1]} ${d}, ${y}`; };
export const daysOf = p => p.started && p.finished ? Math.round((Date.UTC(...ymd(p.finished)) - Date.UTC(...ymd(p.started))) / 864e5) + 1 : null, ymd = date => { const [y, m, d] = parts(date); return [y, m - 1, d]; };
// What the hangar was dressed up as that day.
export function dressed(date) { if (!date) return 'plain'; const up = piecesOn(new Date(...ymd(date))); return up.has('spooky') ? 'spooky' : up.has('party hats') ? 'year' : up.has('tree') ? 'xmas' : 'plain'; }

let read = null;
const readPhotos = () => read ??= Promise.all([dataFile === 'data/sample.json' ? 'data/photos-sample.json' : null, 'data/photos.json'].filter(Boolean).map(file => fetch(file, { cache: 'no-cache' }).then(r => r.ok ? r.json() : {}).catch(() => ({})))).then(([a, b = {}]) => ({ ...b, ...a }));
const names = Object.keys(GAGS);
// Every photo there is, the newest first: finished is the seasons whose part is in, in the order of the log. The last one is
// from before any of it: two mechanics and an empty cave.
export async function album(finished) {
  const data = await readPhotos(), shots = finished.map((season, i) => { const d = data[season.id] ?? {}, n = Math.min(i + 1, 41); return { ...d, season, name: nameOf(season), tag: tagOf(season), number: i + 1, stage: stageOf(i + 1), parts: n, day: dressed(d.finished), seed: i + 1, gag: d.gag ?? names[(i * 7 + 3) % names.length] }; });
  const first = data.first ?? {}; return [{ ...first, name: 'Day one', tag: 'Day one', stage: 0, parts: 0, day: 'plain', seed: 1, people: [0, 2], first: true }, ...shots].map(p => ({ ...p, stamp: p.stage && p.finished ? `'${p.finished.slice(2).replaceAll('-', ' ')}` : null })).reverse();
}
export const drawPhoto = async (p, wide) => { await Promise.race([Promise.all([photoReady(p), document.fonts.load('27px "Share Tech Mono"')]), new Promise(r => setTimeout(r, 4000))]); const pic = hidden(make('canvas')); pic.width = Math.round(wide); pic.height = Math.round(wide * H / W); const g = pic.getContext('2d'); g.scale(pic.width / W, pic.width / W); paintPhoto(g, p); return pic; };
export const says = p => p.first ? 'Photo: day one, two mechanics in an empty cave. Take it down' : `Photo: ${p.tag === p.name ? '' : p.tag + ', '}the day ${p.name} was finished. Take it down`;

// ---------- on the back ----------
// What one of them wrote there about what went wrong.
const NOTES = { stick: 'Nobody knows where the stick went.', bucket: 'It was fine until the bucket.', thumb: 'Whose thumb is this?', heads: 'The box was too low. AGAIN.', tilt: 'The camera fell. It still works. Mostly.', smoke: 'We said ONE smoke bomb.', asleep: 'He says he was resting his eyes.', dummy: 'The dummy looks better than all of us.', ladder: 'Somebody forgot who was up there.', trip: 'He tripped over the timer cable.', none: 'Only two of us, and he still didn’t make it.' };
async function backOf(p) {
  const back = make('div', 'pd-back'), put = (tag, name, text) => back.append(make(tag, name, text)); put('h2', '', p.name);
  if (p.first) put('p', 'pd-ink', p.finished ? `${long(p.finished)}. No robot yet, only the place for one.` : 'No robot yet, only the place for one.');
  else {
    const books = (await readBooks())[p.season.id] ?? [], minute = summary(p.season, (await readMinutes())[p.season.id]).typical?.at, days = daysOf(p), list = make('ul', 'pd-list'), li = (a, b) => { const row = make('li'); row.append(make('b', '', a), ' ', make('span', '', b)); list.append(row); };
    if (p.started && p.finished) li('From', `${long(p.started)} to ${long(p.finished)}`); if (days) li('Took', `${days} day${days === 1 ? '' : 's'} for ${p.season.episodes} episodes`); if (minute) li('Roll call', `at ${minute}`); li('In the robot', p.season.launch ? 'everything: it flies' : `${p.parts} of 41 parts`); back.append(list);
    const word = p.review ?? books.findLast(t => !t.ep)?.text; if (word) put('blockquote', 'pd-ink', word); else put('p', 'pd-wait', 'His last word on it goes here.');
  }
  put('p', 'pd-note', NOTES[p.gag] ?? NOTES.none); return back;
}

// ---------- taken down off the wall ----------
let desk = null;
// all: the album; at: which one; from(i): its place on the wall, brought into view if need be.
export async function openPhoto(all, at, from) {
  if (desk?.open) return; if (!desk) { desk = make('dialog', 'photo-desk'); desk.setAttribute('aria-labelledby', 'pd-name'); document.body.append(desk); }
  const scene = make('div', 'pd-scene'), keys = make('div', 'lb-keys'), name = make('h2', 'lb-say'), said = make('p', 'lb-say'); name.id = 'pd-name'; said.setAttribute('aria-live', 'polite'); let i = at, card = null, turned = false, busy = false, closing = false, left = from(i);
  const prev = press('console-btn', 'A newer photo', () => go(-1)), next = press('console-btn', 'An older photo', () => go(1)), flip = press('console-btn pd-flip', '', () => turn()), shut = press('console-btn', '', () => close()); prev.textContent = '◀'; next.textContent = '▶'; shut.textContent = 'Hang it back'; keys.append(prev, flip, next, shut);
  const time = ms => still() ? 0 : ms, size = () => Math.floor(Math.min(innerWidth - 28, 640, (innerHeight - 150) * 1.16));
  async function build(p) {
    const w = size(), node = make('div', 'pd-card'), front = make('div', 'pd-front'), rear = await backOf(p); node.style.setProperty('--w', w + 'px'); front.append(await drawPhoto(p, Math.min(1200, w * Math.min(2, devicePixelRatio || 1))), make('span', '', p.name)); hidden(rear); node.append(front, rear); node.onclick = () => turn(); return node;
  }
  const label = () => { const p = all[i]; name.textContent = p.first ? 'Day one' : `The day ${p.name} was finished`; flip.textContent = turned ? 'Turn it back' : 'Turn it over'; prev.disabled = i === 0; next.disabled = i === all.length - 1; said.textContent = `${name.textContent}, ${turned ? 'the back' : 'the front'}`; card.lastChild.toggleAttribute('aria-hidden', !turned); if (!turned) card.lastChild.setAttribute('aria-hidden', 'true'); };
  const lying = node => { const a = node.getBoundingClientRect(), b = card.getBoundingClientRect(), z = node.offsetWidth / card.offsetWidth; return `translate(${(a.left + a.width / 2 - b.left - b.width / 2).toFixed(1)}px,${(a.top + a.height / 2 - b.top - b.height / 2).toFixed(1)}px) scale(${z.toFixed(4)}) rotate(${getComputedStyle(node).getPropertyValue('--lean') || '0deg'})`; };
  async function turn() { if (busy) return; busy = true; turned = !turned; label(); const [a, b] = turned ? [0, 180] : [180, 0]; await card.animate([{ transform: `rotateY(${a}deg)` }, { transform: `translateY(-14px) scale(1.04) rotateY(${(a + b) / 2}deg)`, offset: 0.5 }, { transform: `rotateY(${b}deg)` }], { duration: time(620), easing: 'cubic-bezier(.4,.05,.35,1)' }).finished; card.style.transform = b ? 'rotateY(180deg)' : ''; busy = false; }
  // the next one slides in from its side of the wall while this one leaves by the other
  async function go(d) {
    if (busy || closing || !all[i + d]) return; busy = true; const old = card, was = left; i += d; turned = false; card = await build(all[i]); left = from(i); was.style.visibility = ''; left.style.visibility = 'hidden'; scene.append(card); label(); const far = innerWidth * 0.9 * d;
    old.animate([{ translate: '0' }, { translate: `${-far}px 0`, rotate: `${-6 * d}deg` }], { duration: time(420), easing: 'cubic-bezier(.5,0,.7,1)', fill: 'both' }); await card.animate([{ translate: `${far}px 0`, rotate: `${7 * d}deg` }, { translate: '0', rotate: '0deg' }], { duration: time(480), easing: 'cubic-bezier(.2,.7,.25,1)' }).finished; old.remove(); busy = false;
  }
  async function close() { if (closing) return; closing = true; while (busy) await new Promise(r => setTimeout(r, 30)); if (turned) await turn(); busy = true; desk.classList.add('leaving'); await card.animate([{ transform: 'none' }, { transform: lying(left) }], { duration: time(440), easing: 'cubic-bezier(.5,0,.4,1)', fill: 'both' }).finished; desk.close(); over(); }
  const over = () => { desk.onclose = null; left.style.visibility = ''; desk.classList.remove('leaving'); desk.replaceChildren(); left.focus({ preventScroll: true }); }; desk.onclose = over; desk.oncancel = event => { event.preventDefault(); close(); };
  desk.onkeydown = event => { const d = { ArrowLeft: -1, ArrowRight: 1 }[event.key]; if (d) { event.preventDefault(); go(d); } }; let pull = null; scene.onpointerdown = event => { pull = event.clientX; }; scene.onpointerup = event => { const dx = event.clientX - (pull ?? event.clientX); pull = null; if (Math.abs(dx) > 50) { event.stopPropagation(); scene.dataset.pulled = ''; setTimeout(() => delete scene.dataset.pulled); go(dx > 0 ? -1 : 1); } else if (event.target === scene) close(); };
  scene.addEventListener('click', event => { if ('pulled' in scene.dataset) event.stopPropagation(); }, true);
  card = await build(all[i]); scene.append(card); desk.replaceChildren(name, scene, keys, said); label(); desk.showModal(); flip.focus({ preventScroll: true }); left.style.visibility = 'hidden'; busy = true; await card.animate([{ transform: lying(left) }, { transform: 'none' }], { duration: time(560), easing: 'cubic-bezier(.25,.05,.2,1)' }).finished; busy = false;
}
