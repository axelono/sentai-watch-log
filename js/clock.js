// The roll call clock (Axel, 2026-12-23: "SENTAI HAS NEITHER, IT HAS A ROLL CALL MINUTE"; 2026-12-26: "Merge and start the
// clock"). A cuckoo clock on the wall of the crew room (js/room.js) whose face is an episode, 25 minutes round, with its hand on the minute the
// season being watched does its roll call. It goes off by itself when it is that time where he is (17:30 for Denziman), and
// close up it shows a pin for every episode he timed. data/roll-call.json holds the minutes, one line to an episode.
// js/clock-art.js draws it and js/clock-show.js is the roll call.
import { make, press, still } from './dom.js';
import { dataFile } from './storage.js';
import { now } from './base/day.js';
import { clamp, lerp } from './base/engine.js';
import { sheet } from './base/props.js';
import { FACE, HANGERS, TEAM, doorX, door, paintCase, paintFace, paintPendulum, paintWeights } from './clock-art.js';
import { LASTS, POSED, SPOTS, drawShow, peek, spoken } from './clock-show.js';

// Where the full name would be cut off or squeezed, Axel's own short word for the season (2026-12-26).
const ABBREVIATED = { lupat: 'LuPat' };
export const tagOf = season => ABBREVIATED[season.id] ?? season.short ?? season.title;
const nameOf = season => season.short ?? season.title, hidden = node => { node.setAttribute('aria-hidden', 'true'); return node; };
const minutes = at => { const [m, s] = at.split(':').map(Number); return m + s / 60; };
// The room the clock needs around it, in its own units: x from the middle, y from the tip of the roof.
const BOX = { x: -200, y: -110, w: 400, h: 590 }, STAGE = { x: -870, y: -520, w: 1070, h: 1000 }, DESK = { ...BOX, x: -260, w: 520 }; // close up with room for elbows and smoke, and out on the wall

// ---------- what he timed ----------
let read = null;
export const readMinutes = () => read ??= Promise.all([dataFile === 'data/sample.json' ? 'data/roll-call-sample.json' : null, 'data/roll-call.json'].filter(Boolean)
  .map(file => fetch(file, { cache: 'no-cache' }).then(r => r.ok ? r.json() : {}).catch(() => ({})))).then(all => Object.assign({}, ...all));
// A season's minutes, ready to draw. typical: the one he saw most often, the middle one if none stands out. Only exact minutes
// count for it (Axel, 2027-01-01: "Yes, exact only"); a rough one (about) still has its pin, and stands in while there is no other.
export function summary(season, entry) {
  const times = (entry?.times ?? []).map(t => ({ ...t, min: minutes(t.at) })).sort((a, b) => a.ep - b.ep), kept = times.filter(t => !t.broke).sort((a, b) => a.min - b.min), exact = kept.filter(t => !t.about), sure = exact.length ? exact : kept, count = new Map();
  for (const t of sure) count.set(t.at, (count.get(t.at) ?? 0) + 1); const most = Math.max(0, ...count.values()), often = sure.filter(t => count.get(t.at) === most), typical = often[Math.floor((often.length - 1) / 2)] ?? null;
  return { season, times, kept, crew: entry?.crew ?? '', length: entry?.length ? minutes(entry.length) : null, typical, low: kept[0]?.min ?? -1, high: kept.at(-1)?.min ?? -1, from: kept[0]?.at, to: kept.at(-1)?.at, colour: window.SentaiKeys?.designs?.[season.id]?.base ?? '#d8322c' };
}
const range = s => s.from === s.to ? `at ${s.from}` : `${s.from} to ${s.to}`;

// ---------- drawing it ----------
const sheetOf = (box, k, name = '') => { const pic = hidden(make('canvas', name)); pic.width = Math.ceil(box.w * k); pic.height = Math.ceil(box.h * k); return pic; };
const pen = (pic, box, k) => { const g = pic.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, pic.width, pic.height); g.lineCap = g.lineJoin = 'round'; g.scale(k, k); g.translate(-box.x, -box.y); return g; };
const fonts = () => Promise.all([document.fonts.load('23px Kalam'), document.fonts.load('italic 800 24px "Saira Condensed"')]).catch(() => {});

// ---------- on the wall of the crew room ----------
let hung = null, seasons = [], ringing = null, rung = '';
export async function hangClock(season, all) {
  const set = document.querySelector('.cr-wall'); if (!set) return; seasons = all; const data = await readMinutes(); await fonts();
  const subject = season ?? all.findLast(s => data[s.id]) ?? all[0], s = summary(subject, data[subject.id]); hung?.button.remove();
  const button = press('wall-clock', '', () => openClock(subject)), k = parseFloat(getComputedStyle(set).getPropertyValue('--clock') || 0.218) * Math.min(3, window.devicePixelRatio || 1);
  button.setAttribute('aria-label', `Roll call clock: ${nameOf(subject)}${s.typical ? ' at ' + s.typical.at : ', not timed yet'}. Take it down and set it off`);
  const hook = sheetOf(BOX, k), body = make('span', 'wc-body'), weights = sheetOf(BOX, k), swing = sheetOf(BOX, k, 'wc-swing'), front = sheetOf(BOX, k); body.append(weights, swing, front); button.append(hook, body);
  const hang = () => (HANGERS[set.dataset.set] ?? HANGERS[0])(pen(hook, BOX, k)); hang(); new MutationObserver(hang).observe(set, { attributes: true, attributeFilter: ['data-set'] });
  paintWeights(pen(weights, BOX, k)); paintPendulum(pen(swing, BOX, k)); const g = pen(front, BOX, k); paintCase(g, tagOf(subject)); paintFace(g, s, s.typical?.min ?? 0); for (let i = 0; i < 5; i++) door(g, i, 0);
  // its shadow on the wall; which way it falls is up to the lamps (--clock-fall, js/room.js)
  const wide = { x: BOX.x - 60, y: BOX.y - 60, w: BOX.w + 120, h: BOX.h + 120 }, fall = sheetOf(wide, k, 'wc-fall'), sh = pen(fall, wide, k); sh.shadowColor = 'rgba(10,4,2,.72)'; sh.shadowBlur = 26 * k; sh.shadowOffsetX = 9000 * k; for (const pic of [weights, front]) sh.drawImage(pic, BOX.x - 9000, BOX.y, BOX.w, BOX.h); hook.after(fall);
  set.append(button); hung = { button, body, s, k, set };
}
// Once a second: is it that minute here? It goes off once, if he is looking at it and nothing else is on.
const busy = () => still() || document.hidden || ringing || document.querySelector('dialog[open]:not(.crew-room)') || document.documentElement.dataset.base !== 'open' || document.querySelector('#skip:not([hidden])');
setInterval(() => {
  if (!hung?.s.typical || busy()) return; const d = now(), [h, m] = hung.s.typical.at.split(':').map(Number); if (d.getHours() !== h || d.getMinutes() !== m || rung === d.toDateString()) return;
  if (!document.querySelector('.crew-room[open]')) { dispatchEvent(new Event('sentai:roll-call')); return; } // from outside there is only the smoke (js/room.js)
  const box = hung.button.getBoundingClientRect(); if (box.right < 0 || box.left > innerWidth || !box.width) return; rung = d.toDateString(); ring();
}, 1000);
// Out on the wall there is no room for five people in front of the clock, so the planks come out much further.
async function ring() {
  const { button, s, k, set } = hung, pic = sheetOf(STAGE, k, 'wc-show'); ringing = pic; sheet('puppets'); await sheet('puppets').ready; button.append(pic);
  const front = SPOTS.map((_, i) => ({ x: 92 - 165 * (4 - i), y: 345, tall: 215 })); let t = 0, last = performance.now();
  (function step(at) { if (!button.isConnected || !pic.isConnected) { ringing = null; return; } const dt = Math.min(0.06, Math.max(0, (at - last) / 1000)); last = at; if (!still()) { t += dt; drawShow(pen(pic, STAGE, k), t, { front, sky: STAGE.y, say: { x: -300, y: -12, size: 92, wide: 1000 }, denzi: s.crew, stage: +set.dataset.set || 0 }); } if (t < LASTS) requestAnimationFrame(step); else { pic.remove(); ringing = null; } })(last);
}

// ---------- the board under it: a pin for each episode ----------
// The string runs from pin to pin. Where an episode broke the pattern it snapped, and that one dangles with his reason.
function board(s) {
  const wrap = make('div', s.kept.length < s.times.length ? 'rc-board tall' : 'rc-board'), strip = make('ol', 'rc-pins'); let x = 50; const at = [], y = t => 46 + (s.high > s.low ? (s.high - t.min) / (s.high - s.low) : 0.5) * 28;
  for (const t of s.times) { if (t.broke) x += 78; at.push({ t, x, y: t.broke ? 62 : y(t) }); x += t.broke ? 150 : 76; }
  const wide = x - 20, svg = [`<rect x="0" y="34" width="100%" height="52" fill="${s.colour}" opacity=".72"/>`], sag = (a, b, dip = 9) => `M${a.x} ${a.y} Q${(a.x + b.x) / 2} ${(a.y + b.y) / 2 + dip} ${b.x} ${b.y}`, string = d => `<path d="${d}" stroke="#5d0d0a" stroke-width="4"/><path d="${d}" stroke="#e23a30" stroke-width="2.200"/>`, frayed = (px, py, q) => string(`M${px} ${py} q${q * 26} 4 ${q * 41} 12 q${q * 9} 7 ${q * 7} 40`) + `<path d="M${px + q * 48} ${py + 52} l${q * 5} 9 m${-q * 5} -9 l${-q * 4} 10 m${q * 4} -10 l${q} 13" stroke="#e23a30" stroke-width="1.300"/>`;
  at.forEach((p, i) => { const prev = at[i - 1]; if (prev && !p.t.broke && !prev.t.broke) svg.push(string(sag(prev, p))); if (p.t.broke) { if (prev && !prev.t.broke) svg.push(frayed(prev.x, prev.y, 1)); const next = at[i + 1]; if (next && !next.t.broke) svg.push(frayed(next.x, next.y, -1)); } });
  strip.style.setProperty('--wide', wide + 'px'); strip.innerHTML = `<svg aria-hidden="true" width="100%" height="236" fill="none" stroke-linecap="round">${svg.join('')}</svg>`;
  for (const { t, x: px, y: py } of at) { const tag = make('li', t.broke ? 'rc-tag broke' : 'rc-tag'); tag.style.left = px + 'px'; tag.style.top = (t.broke ? 26 : py) + 'px'; tag.style.setProperty('--lean', ((Math.sin(t.ep * 12.9) * 4).toFixed(1)) + 'deg'); const paper = make('div'); paper.append(make('b', '', 'Ep ' + t.ep), ' ', make('span', '', (t.about ? '~' : '') + t.at)); if (t.broke) paper.append(' ', make('q', '', t.broke)); tag.append(paper); strip.append(tag); }
  wrap.append(strip); wrap.tabIndex = 0; wrap.setAttribute('role', 'region'); wrap.setAttribute('aria-label', 'Episodes timed, a pin for each'); requestAnimationFrame(() => { wrap.scrollLeft = wrap.scrollWidth; }); return wrap;
}

// ---------- taken down off the wall ----------
let desk = null;
const tell = open => dispatchEvent(new CustomEvent('sentai:book', { detail: open })); // the rooms hold still meanwhile (js/hq.js)
async function openClock(first) {
  if (desk?.open || ringing) return; const data = await readMinutes(), all = seasons.filter(q => q === first || data[q.id]?.times.length).map(q => summary(q, data[q.id])), stage = +hung.set.dataset.set || 0, from = hung; sheet('puppets');
  if (!desk) { desk = make('dialog', 'clock-desk'); desk.setAttribute('aria-labelledby', 'rc-name'); document.body.append(desk); }
  let s = all.find(q => q.season === first), t = -1, last = performance.now(), hand0 = s.typical?.min ?? 0, hand1 = hand0, turned = 9, grow = 1, idle = 0, clock = 0, raf = 0, plate = null, said = '', leaving = false;
  const page = make('div', 'rc-page'), left = make('div', 'rc-left'), right = make('div', 'rc-right'), name = make('h2', 'nameplate', ''), about = make('p', 'rc-about'), minute = make('strong'), words = make('span'), says = make('p', 'lb-say'), keys = make('div', 'rc-keys');
  name.id = 'rc-name'; name.append(make('span', '', 'Roll call')); says.setAttribute('aria-live', 'polite'); about.append(minute, words);
  const wide = innerWidth >= 860 && innerWidth > innerHeight, w = Math.floor(Math.min(innerWidth, 520, (innerHeight - (wide ? 90 : 190)) / BOX.h * BOX.w)), k = w / BOX.w * Math.min(2.5, window.devicePixelRatio || 1), pic = sheetOf(DESK, k, 'rc-clock'); pic.style.width = w / BOX.w * DESK.w + 'px';
  const bake = () => { plate = sheetOf(DESK, k); paintCase(pen(plate, DESK, k), tagOf(s.season)); }, spots = SPOTS;
  function draw() {
    const g = pen(pic, DESK, k), swing = still() ? 0 : 0.13 * Math.sin(clock * 3.1), u = clamp(turned / 1.1, 0, 1), hand = lerp(hand0, hand1, u >= 1 ? 1 : 1 - Math.exp(-6 * turned) * Math.cos(9 * turned)); paintWeights(g, still() ? 0 : 2 * Math.sin(clock * 0.7)); paintPendulum(g, swing); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(plate, 0, 0); g.restore(); paintFace(g, s, hand + (still() ? 0 : 0.05 * Math.exp(-((clock * 3.1 / Math.PI) % 1) * 9)), grow);
    if (t >= 0) drawShow(g, t, { front: spots, sky: BOX.y, say: { x: 0, y: -54, size: 50, wide: 376 }, denzi: s.crew, stage }); else for (let i = 0; i < 5; i++) if (!still() && Math.floor(idle / 7) % 5 === [3, 1, 4, 0, 2][i] && idle > 7) peek(g, i, idle % 7, stage); else door(g, i, 0);
  }
  function step(at) {
    if (!desk.open) return; const dt = Math.min(0.06, Math.max(0, (at - last) / 1000)); last = at; if (!still() && !leaving) { clock += dt; turned += dt; if (t >= 0) { t += dt; if (t > LASTS) { t = -1; idle = 0; } else { const now = spoken(t, s.crew); if (now !== said) says.textContent = said = now; } } else idle += dt; } draw(); raf = requestAnimationFrame(step);
  }
  // Paused: the last pose, held still, and the same button puts them back in.
  const go = press('console-btn rc-go', '', () => { if (still()) { t = t < 0 ? POSED : -1; says.textContent = t < 0 ? 'Back inside' : `All five: ${s.crew} Wrench, Bucket, Mate, Stick and Boss`; draw(); return; } said = ''; t = 0; pic.scrollIntoView({ block: 'nearest' }); }), shut = press('console-btn', '', () => close()); go.textContent = 'Roll call!'; shut.textContent = 'Hang it back'; pic.onclick = () => go.click();
  function show(next, turn) {
    s = next; bake(); hand0 = turn ? hand1 : s.typical?.min ?? 0; hand1 = s.typical?.min ?? 0; turned = turn && !still() ? 0 : 9; minute.textContent = s.typical?.at ?? '--:--'; const broke = s.times.length - s.kept.length;
    words.textContent = s.typical ? `${nameOf(s.season)}’s roll call minute. ${s.from === s.to ? `The same in ${s.kept.length === 1 ? 'the one episode' : `all ${s.kept.length} episodes`} timed` : `Between ${s.from} and ${s.to}`}${s.from === s.to ? '' : broke ? ` in ${s.kept.length} of the ${s.times.length} episodes timed` : ` in all ${s.kept.length} episodes timed`}${broke ? `, and the string snapped ${broke === 1 ? 'once' : broke + ' times'}` : ''}.` : `${nameOf(s.season)} hasn’t been timed yet. Say the episode and the minute in the chat, and its pin goes up here.`;
    right.replaceChildren(about, ...(s.times.length ? [board(s)] : []), rows()); draw();
  }
  function rows() {
    const box = make('div', 'rc-rows'); box.append(make('h3', '', 'Side by side')); if (all.filter(q => q.typical).length < 2) { box.append(make('p', '', 'Finished seasons line up here, to compare their minutes.')); return box; }
    for (const q of all) { if (!q.typical) continue; const row = press('rc-row', '', () => { if (q !== s) { show(q, true); right.querySelector('.rc-row[aria-pressed="true"]').focus(); } }), bar = hidden(make('i', 'rc-bar')), part = make('i'); row.setAttribute('aria-pressed', q === s); bar.style.setProperty('--end', (q.length ?? FACE) / FACE * 100 + '%'); part.style.cssText = `left:${q.low / FACE * 100}%;width:${Math.max(1.6, (q.high - q.low) / FACE * 100)}%;background:${q.colour}`; bar.append(part); row.append(make('b', '', nameOf(q.season)), ' ', make('strong', '', q.typical.at), ' ', make('small', '', range(q)), bar); box.append(row); } return box;
  }
  // From the wall into his hands and back: the same clock, seen from nearer and nearer.
  const away = () => { const a = from.body.getBoundingClientRect(), b = pic.getBoundingClientRect(), z = a.width / w; return `translate(${(a.left - z * (b.width - w) / 2 - b.left).toFixed(1)}px,${(a.top - b.top).toFixed(1)}px) scale(${z.toFixed(4)})`; };
  const fly = (frames, time, easing) => pic.animate(frames, { duration: still() ? 0 : time, easing, fill: 'both' }).finished;
  // the browser's own close event comes a moment later, too late for whoever is on the keyboard
  async function close() { if (leaving) return; leaving = true; desk.classList.add('leaving'); t = -1; draw(); page.scrollTop = 0; await fly([{ transform: 'none' }, { transform: away() }], 480, 'cubic-bezier(.5,0,.5,1)'); desk.close(); over(); }
  desk.oncancel = event => { event.preventDefault(); close(); };
  const lock = document.documentElement.style.overflow, over = () => { desk.onclose = null; cancelAnimationFrame(raf); from.body.style.visibility = ''; tell(false); document.documentElement.style.overflow = lock; desk.classList.remove('leaving'); desk.replaceChildren(); from.button.focus({ preventScroll: true }); }; desk.onclose = over;
  left.append(pic); page.append(left, right); keys.append(go, shut); desk.replaceChildren(name, page, keys, says); desk.classList.toggle('wide', wide); document.documentElement.style.overflow = 'hidden'; tell(true); desk.showModal(); show(s, false); go.focus({ preventScroll: true });
  from.body.style.visibility = 'hidden'; pic.style.transformOrigin = '0 0'; await fly([{ transform: away() }, { transform: 'none' }], 620, 'cubic-bezier(.3,.05,.2,1)'); for (const a of pic.getAnimations()) a.cancel(); if (!desk.open || leaving) return;
  await sheet('puppets').ready; last = performance.now(); if (!still()) t = 0; step(last);
}
