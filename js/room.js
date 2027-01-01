// The crew room (Axel, 2026-12-26: "how about we put all three in it's own space, not a new floor but still like a space they
// can reside like a separate room", "there are no rooms inside"). From the hangar it is a hut under the workbench with a lit
// window; its door opens on one long wall that slides sideways: the photos (js/photos.js) on a cork board, the medal board and the roll call clock (js/clock.js)
// on it, the logbook (js/logbook.js) on the table in front. js/room-art.js paints it, once for each stage of the base.
import { make, press, still } from './dom.js';
import { clamp, noise, tau } from './base/engine.js';
import { sheet } from './base/props.js';
import { person } from './base/puppet.js';
import { bodyOf, disguise } from './clock-show.js';
import { TEAM } from './clock-art.js';
import { JUNK, furnish, paintAttract, paintEntrance, paintLamp, paintPiece, paintRack, paintTable, paintWall } from './room-art.js';
import { away, cast, paintLight } from './room-wall.js';
import { HUT, paintHut, paintHutFront, paintInside, paintLeaf, paintPencil, windowOf } from './hut-art.js';
import { now } from './base/day.js';
import { piecesOn } from './holidays.js';
import { MEDALS, medalBoard, paintCork, paintMedals, pinned, slotAt } from './room-boards.js';
import { lockIn, locked, medalsOf, openMedal, pending } from './medal-show.js';
import { album, drawPhoto, openPhoto, says } from './photos.js';

const hidden = node => { node.setAttribute('aria-hidden', 'true'); return node; }, dpr = () => Math.min(2, window.devicePixelRatio || 1);
// A canvas for x0..x1 by y0..y1 of some drawing, s page pixels to its unit; paint(g) draws in its units.
function sheetFor([x0, y0, x1, y1], s, name, paint) { const pic = hidden(make('canvas', name)), k = s * dpr(); pic.width = Math.ceil((x1 - x0) * k); pic.height = Math.ceil((y1 - y0) * k); pic.style.width = (x1 - x0) * s + 'px'; pic.style.height = (y1 - y0) * s + 'px'; if (paint) paint(penFor(pic, [x0, y0], k)); pic.box = [x0, y0, x1, y1]; pic.k = k; return pic; }
function penFor(pic, [x0, y0] = pic.box, k = pic.k) { const g = pic.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, pic.width, pic.height); g.lineCap = g.lineJoin = 'round'; g.scale(k, k); g.translate(-x0, -y0); return g; }
const fonts = () => Promise.all(['16px Kalam', '800 20px "Saira Condensed"', 'italic 800 20px "Saira Condensed"'].map(f => document.fonts.load(f))).catch(() => {});

let hut = null, room = null, stage = 0, finished = () => [], page = false;

// ---------- from outside ----------
// Called before the book and the clock are laid out, since both live in here. done(): the seasons whose part is in.
export function setUpRoom(done) {
  finished = done; const box = byStage(); if (!box) return;
  const button = press('crew-hut', '', () => enter()), leaf = make('span', 'hut-leaf'); box.append(button); hut = { button, leaf, w: 0, calls: 0 };
  const dialog = make('dialog', 'crew-room'), view = make('div', 'cr-view'), scroll = make('div', 'cr-scroll'), wall = make('div', 'cr-wall'), table = make('div', 'cr-table'), out = press('console-btn cr-out', '', () => leave()), name = make('h2', 'lb-say', 'The crew room'); out.textContent = '◀ Hangar'; name.id = 'cr-name'; dialog.setAttribute('aria-labelledby', 'cr-name');
  scroll.append(wall); view.append(scroll, table, out); dialog.append(name, view); document.body.append(dialog); room = { dialog, view, scroll, wall, table, out, painted: '' };
  scroll.tabIndex = 0; scroll.setAttribute('role', 'region'); scroll.setAttribute('aria-label', 'The wall, sliding sideways');
  scroll.addEventListener('scroll', follow, { passive: true }); scroll.addEventListener('wheel', event => { if (Math.abs(event.deltaY) > Math.abs(event.deltaX)) { event.preventDefault(); scroll.scrollLeft += event.deltaY; } }, { passive: false });
  dialog.oncancel = event => { if (event.target !== dialog) return; event.preventDefault(); leave(); };
  addEventListener('sentai:page', ({ detail }) => { page = detail; label(); }); addEventListener('sentai:roll-call', () => { hut.calls = performance.now(); }); addEventListener('resize', () => { drawHut(); if (dialog.open) furnishRoom(); }); setInterval(tick, 90); label();
}
const byStage = () => document.querySelector('#stage'), label = () => { hut.button.setAttribute('aria-label', 'Crew room: the photos, the medal board, the logbook and the roll call clock' + (room.arcade ? ', and the arcade' : '') + (page ? '. There is a page you haven’t read' : '')); hut.leaf.classList.toggle('page', page); };
export async function dressRoom(look) {
  stage = look; if (!hut) return; room.arcade = cartridges().length > 0; label(); room.wall.dataset.set = room.table.dataset.set = stage; await fonts(); drawHut(true);
}
// What hangs on the cable inside and along the roof outside, on a holiday.
const festive = () => { const up = piecesOn(now()); return up.has('spooky') ? { day: 'spooky', lights: ['#ff8a1c', '#a45cff', '#ff8a1c', '#7be04a'] } : up.has('lights') ? { day: 'xmas', lights: ['#ff4b3e', '#ffd23f', '#54d66a', '#3fa7ff', '#ff7ac0'] } : { day: null, lights: null }; };
function drawHut(again) {
  const w = Math.round(hut.button.clientWidth); if (!w || (w === hut.w && !again)) return; hut.w = w; const all = [-6, -HUT.h - 4, w + 6, 26], win = windowOf(w), glass = [win.x, win.y, win.x + win.w, win.y + win.h], door = HUT.door, { day, lights } = festive(), inside = (name, paint) => { const pic = sheetFor(glass, 1, name, paint); pic.style.left = win.x + 'px'; pic.style.bottom = -(win.y + win.h) + 'px'; return pic; }, back = sheetFor(all, 1, 'hut-back', g => paintHut(g, stage, w)), front = sheetFor(all, 1, 'hut-front', g => paintHutFront(g, stage, w, lights));
  hut.heads = inside('hut-heads'); hut.photos = inside('hut-photos'); hut.hung = ''; hut.smoke = sheetFor([-6, -HUT.h - 46, w + 6, 12], 1, 'hut-smoke'); hut.leaf.replaceChildren(sheetFor([-2, -2, door.w + 12, door.h + 2], 1, 'hut-door', g => paintLeaf(g, stage, day)), sheetFor([-2, -2, door.w + 12, door.h + 2], 1, 'hut-pencil', paintPencil)); hut.leaf.style.cssText = `left:${door.x}px;width:${door.w}px;height:${door.h}px`; label();
  hut.button.replaceChildren(back, inside('hut-inside', g => paintInside(g, stage, w, null, lights)), hut.photos, hut.heads, front, hut.leaf, hut.smoke); heads(0);
}
// The newest photos, as they hang in there, once somebody has the hut in view. They come up on the wall, they don't pop.
async function hangSmall() {
  const pic = hut.photos, all = await album(finished()), key = stage + '-' + all.length; if (hut.hung === key || pic !== hut.photos) return; hut.hung = key; const small = []; for (const p of all.slice(0, Math.floor(windowOf(hut.w).w / 34))) { small.push(await drawPhoto(p, 34 * dpr())); await new Promise(r => setTimeout(r, 60)); } if (pic !== hut.photos) return;
  await fonts(); paintInside(penFor(pic), stage, hut.w, small, festive().lights); pic.classList.add('hung');
}
// Two of them behind the glass: one going up and down, one who talks with his hands.
function heads(t) {
  const pic = hut.heads, s = sheet('puppets'); if (!pic || !s.ok) return; const g = penFor(pic), win = windowOf(hut.w), w = win.w, foot = win.y + win.h + 31, walk = Math.sin(t * 0.22), going = Math.cos(t * 0.22);
  person(g, bodyOf(1, stage), win.x + w * (0.5 + 0.42 * walk), foot, 0.385, { chest: -0.05, head: 0.04 * Math.sin(t * 3), armL: 0.3 * Math.sin(t * 4), armR: -0.3 * Math.sin(t * 4), y: 2 * Math.abs(Math.sin(t * 4)) }, { side: going > 0 ? -1 : 1, hat: disguise(TEAM[1], 0.1 * Math.sin(t * 4)) }); person(g, bodyOf(0, stage), win.x + w * 0.78, foot + 3, 0.42, { chest: 0.05 * Math.sin(t * 1.1), head: 0.12 * Math.sin(t * 1.7), armL: 1.3 + 0.8 * Math.sin(t * 2.3) * Math.max(0, Math.sin(t * 0.5)), foreL: 1.1 + 0.5 * Math.sin(t * 3.1), armR: 0.2, foreR: 0.9 }, { side: 1, hat: disguise(TEAM[0], 0.1 * Math.sin(t * 2)) });
  g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(96,42,8,.3)'; g.fillRect(win.x, win.y, win.w, win.h); // they stand between the lamp and the glass
}
// It is the season's roll call minute, and they are at it in there: smoke in five colours comes out from under the door.
function smoke(t, on) {
  const pic = hut.smoke, g = penFor(pic), d = HUT.door; if (on <= 0) return false; for (let i = 0; i < 46; i++) { const life = 3.6 + 1.6 * noise(i), u = ((t + i * 0.37) % life) / life, col = TEAM[i % 5], x = d.x + d.w * noise(i + 5) + (noise(i + 9) - 0.3) * 130 * u, y = 2 - (18 + 118 * noise(i + 2)) * u ** 1.4, r = (5 + 15 * noise(i + 7)) * (0.35 + u); g.globalAlpha = on * 0.75 * Math.min(1, u * 6) * (1 - u) ** 0.8; g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, tau); g.fill(); g.globalAlpha *= 0.5; g.fillStyle = '#fff'; g.beginPath(); g.arc(x - r * 0.3, y - r * 0.35, r * 0.5, 0, tau); g.fill(); } return true;
}
let steps = 0, smoking = false;
function tick() {
  if (still() || document.hidden) return; steps++; const t = performance.now() / 1000;
  if (room.dialog.open) {
    if (!document.querySelector('.crew-room ~ dialog[open]')) {
      sleeper(t);
      const d = room.demo, left = room.scroll.scrollLeft;
      if (d && d.right > left && d.left < left + innerWidth) paintAttract(d.g, d.seconds += .09, d.bioman, d.rally);
    }
    return;
  }
  if (!hut.w || document.querySelector('dialog[open]') || document.querySelector('#keys[inert]')) return; const box = hut.button.getBoundingClientRect(); if (box.bottom < 0 || box.top > innerHeight) return;
  sheet('puppets'); heads(t); if (!hut.hung) hangSmall(); const since = (performance.now() - hut.calls) / 1000, on = hut.calls ? clamp(2.6 - since, 0, 1.4) / 1.4 : 0; smoking = on > 0 || smoking ? smoke(t, on) : false; hut.button.classList.toggle('calling', on > 0);
}
// For the season's last act, when the book leaves for the vault: where the door is, and a hand on it.
export function doorway() { const box = hut?.button.getBoundingClientRect(); if (!box?.width) return null; const d = HUT.door; return { x: box.left + d.x, w: d.w, foot: box.bottom, h: d.h, swing(v) { hut.leaf.style.transition = 'none'; hut.leaf.style.transform = v > 0 ? `rotateY(${(-108 * v).toFixed(1)}deg)` : ''; } }; }

// ---------- inside ----------
// The first stretch has the photos, the clock and the table, so all three are there when the door opens (js/room-boards.js has the boards).
const LOW = 140, FIRST = 390, TILE = 560;
async function furnishRoom() {
  const games = cartridges(), seasons = finished(), won = medalsOf(seasons);
  const S = clamp(innerHeight / 800, 0.7, 1.2), all = await album(finished()), { lights } = festive(), key = [stage, innerWidth, innerHeight, all.length, games.length, lights, won].join(); if (room.painted === key) return; room.painted = key; room.all = all; room.unlock?.(); const late = pending(won), hung = won.map((id, i) => i === late ? null : id);
  const high = innerHeight / S - LOW, { wall, table } = room; for (const node of [...wall.children, ...table.children]) if (!node.matches('.wall-clock, .set-book')) node.remove();
  // the cork board and the clock over the table. The medals hang over the sofa; in a low room there is a stretch of bare wall for them, and the cork board grows sideways
  const low = high < 576, first = low ? FIRST + 130 : FIRST, edge = Math.min(innerWidth / S, first), cork = { x: 13, y: 130, w: edge - 146 - 13 - 15, h: Math.min(292, high - 150 - 130) }, medals = medalBoard(first + 8, 130, 300, (low ? high - 20 : high - 138) - 130, stage), from = low ? medals.x + medals.w + 24 : first;
  const pieces = furnish(from, 12000, games.length > 0).all, past = Math.max(from, medals.x + medals.w) + 22, upTo = innerWidth / S, kept = pieces.filter((p, i) => i < (games.length ? 4 : 3) + Math.floor(all.length / 9) || p.x < upTo - 60), wide = kept.at(-1).x + kept.at(-1).w + 30, lamps = []; for (let x = 196; x < wide - 40; x += 430) lamps.push(x); wall.style.width = wide * S + 'px'; room.S = S;
  // the rest of the wall, in columns as high as what stands there lets them be: a wide shelf cut into it every so often, and what the crew hung up
  const rows = Math.max(1, Math.floor((high - 185) / 112)), column = c => { const x = past + c * 132, over = pieces.find(p => x + 115 > p.x && x < p.x + p.w), tall = over && !['sofa', 'crates'].includes(over.what) ? 206 : 116; return { x, most: Math.max(over?.what === 'arcade' ? 0 : 1, Math.min(rows, Math.floor((high - tall - 115) / 112))) }; }, holes = [], taken = new Set(), spots = [], ends = Math.floor((wide - 20 - past) / 132);
  for (let c = 1, n = 0; c + 1 < ends; c += 4, n++) { const a = column(c), r = Math.min(1 - n % 2, Math.min(a.most, column(c + 1).most) - 1); if (r < 0) continue; holes.push({ x: a.x + 6, y: 134 + r * 112 - high, w: 240, h: 88 }); taken.add(c + '.' + r).add(c + 1 + '.' + r); }
  for (let pass = 0, n = 0; pass < 3; pass++) for (let c = 0; c < ends && n < JUNK.length; c++) { const { x, most } = column(c), r = (c + pass) % 3; if (r >= most || taken.has(c + '.' + r)) continue; taken.add(c + '.' + r); spots.push([JUNK[n++], x + 5 + 8 * (noise(n * 3) - 0.5), 128 + r * 112 + (c % 2) * 9 + 9 * (noise(n * 5) - 0.5)]); }
  const place = (node, x, y) => { node.style.left = x * S + 'px'; node.style.top = y * S + 'px'; return node; }, near = (x, y, gap) => away(x, y, gap, lamps), paint = (g, x0, x1) => { g.translate(0, high); paintWall(g, stage, x0, x1, high, LOW, lamps, holes); if (x0 < 330) paintEntrance(g, stage, 330); for (const [b, hang] of [[cork, paintCork], [medals, paintMedals]]) if (b.x < x1 + 40 && b.x + b.w > x0 - 40) hang(g, stage, b, high, lamps, hung); for (const p of kept) if (p.x < x1 + 60 && p.x + p.w > x0 - 60) paintPiece(g, stage, p, high, lamps); paintLight(g, stage, x0, x1, high, LOW, lamps, lights, [0, wide]); };
  // the wall in stretches, the first ones before the door opens and the rest while nobody is looking there yet
  const later = []; for (let x = 0; x < wide; x += TILE) { const x1 = Math.min(wide, x + TILE), pic = place(sheetFor([x, 0, x1 + 1, high + LOW], S, 'cr-tile'), x, 0), go = () => { paint(penFor(pic), x - 2, x1 + 3); }; wall.append(pic); if (x * S < innerWidth) go(); else later.push(go); }
  for (const x of lamps) wall.append(place(sheetFor([-80, 0, 80, 200], S, 'cr-lamp', paintLamp), x - 80, 0));
  const sofa = kept[0]; room.sleeper = place(sheetFor([-10, -150, 290, 0], S, 'cr-sleeper'), sofa.x - 10, high - 150); const wake = press('cr-sofa', 'The sofa: somebody is asleep on it', () => { room.woken = performance.now(); if (still()) sleeper(0); }); place(wake, sofa.x + 14, high - 104).style.cssText += `;width:${240 * S}px;height:${100 * S}px`; wall.append(room.sleeper, wake); sheet('puppets').ready.then(() => sleeper(performance.now() / 1000));
  const cabinet = kept.find(p => p.what === 'arcade');
  room.demo = null;
  if (cabinet) placeArcade(cabinet, games, place, high, S);
  const kettle = kept.find(p => p.what === 'kitchen'); if (kettle) { const steam = place(hidden(make('i', 'cr-steam')), kettle.x + 140, high - 178); steam.append(make('b'), make('b'), make('b')); wall.append(steam); }
  const small = 0.68; for (const [what, x, y] of spots) { const s = near(x + 52, y + 49, 5).map(v => v / small); wall.append(place(sheetFor([-110, -80, 110, 104], S * small, 'cr-junk', g => { cast(g, what, [-80, -60, 160, 122], 0, 0, s, 0.62); what(g); }), x - 2 - 30 * small, y + 8 - 20 * small)); }
  // the photos on the cork, the newest on top; the first ones are on their paper before the door opens
  const { s: size, at } = pinned(all.length, cork, stage), W = 142 * size, holder = place(make('div', 'cr-cork'), cork.x, cork.y), shots = [], prints = []; room.prints = []; holder.style.setProperty('--wall', S); wall.append(holder); all.forEach((what, i) => {
    const [x, y] = at[all.length - 1 - i], print = press('cr-photo', says(what), () => openPhoto(all, i, q => { const p = room.prints[q]; show(p); return p; })); print.style.setProperty('--lean', ((noise(what.seed * 9.1) - 0.5) * 11).toFixed(1) + 'deg'); print.style.setProperty('--s', S * size); print.style.setProperty('--pin', TEAM[Math.floor(5 * noise(what.seed * 3.7))]); print.style.zIndex = all.length - i; place(print, x, y); const [dx, dy, blur] = near(cork.x + x + 78 * size, cork.y + y + 68 * size, 3); print.style.setProperty('--fall', `${(dx * S).toFixed(1)}px ${(dy * S).toFixed(1)}px ${(blur * S).toFixed(1)}px`); print.append(make('span', '', what.tag)); holder.append(print); room.prints[i] = print;
    const draw = async () => { const pic = await drawPhoto(what, W * S * dpr()); if (print.isConnected) { print.prepend(pic); print.classList.add('taken'); } }; if (i < 9) shots.push(draw()); else prints.push(draw);
  }); later.unshift(...prints);
  // a medal on the board is a button that goes in close on it. One that is still to be locked in has its slot empty until somebody has climbed up to it
  const named = place(make('div', 'cr-medals'), medals.x, medals.y), made = won.map((id, i) => ({ id, i, season: seasons[i] })).filter(m => m.id), count = made.length; named.setAttribute('role', 'group'); named.setAttribute('aria-label', `Medal board: a slot for each of the ${MEDALS} seasons, ${count ? `${count} with a medal` : 'all still empty'}`); named.style.width = medals.w * S + 'px'; named.style.height = medals.h * S + 'px'; wall.append(named);
  const face = made.map((m, n) => { const [x, y] = slotAt(medals, m.i), b = press('cr-medal', `Medal: ${m.season.short ?? m.season.title}. Look at it up close`, () => openMedal(made.filter(q => !face[made.indexOf(q)].hidden), n, k => { show(face[k]); return face[k]; })); b.style.cssText = `left:${(x - medals.p / 2) * S}px;top:${(y - medals.p / 2) * S}px;width:${medals.p * S}px;height:${medals.p * S}px`; b.hidden = m.i === late; named.append(b); return b; });
  if (late >= 0) {
    // what the wall looks like there with the medal in, clips open and clips shut: painted beforehand, lit like the rest, and put over it at the right moment
    const [x, y] = slotAt(medals, late), r = medals.p * 0.62, [cx, cy] = [medals.x + x, medals.y + y], patch = free => place(sheetFor([cx - r, cy - r, cx + r, cy + r], S, 'cr-patch', g => { g.translate(0, high); paintMedals(g, stage, medals, high, lamps, won, free); paintLight(g, stage, cx - r, cx + r, high, LOW, lamps, lights, [0, wide]); }), cx - r, cy - r); let loose = null, tight = null;
    room.unlock = lockIn({ board: named, view: room.scroll, high, sheetFor, penFor, S, place, at: [cx, cy], p: medals.p, id: won[late], stage, foot: high + 62, ready() { loose = patch(late); tight = patch(-1); }, free() { named.before(loose); }, held() { named.before(tight); loose.remove(); const b = face[made.findIndex(m => m.i === late)]; b.hidden = false; locked(won[late]); } });
  }
  wall.style.setProperty('--clock', (0.335 * S).toFixed(4)); wall.style.setProperty('--clock-x', (edge - 146) * S + 'px'); wall.style.setProperty('--clock-y', 132 * S + 'px'); const [cx, cy] = near(edge - 79, 212, 15); wall.style.setProperty('--clock-fall', `${(cx * S).toFixed(1)}px ${(cy * S).toFixed(1)}px`);
  table.style.cssText = `--s:${S};left:${10 * S}px;width:${356 * S}px`; table.prepend(sheetFor([-6, -66, 362, 100], S, 'cr-top', g => paintTable(g, stage, 350, 90))); follow();
  const rest = async () => { for (const go of later) { await new Promise(r => setTimeout(r, 30)); if (room.painted !== key) return; await go(); } }; room.rest = rest; await Promise.race([Promise.all(shots), new Promise(r => setTimeout(r, 2500))]); if (room.dialog.open) rest();
}
const show = node => { const r = node.getBoundingClientRect(); if (r.left < 8 || r.right > innerWidth - 8) room.scroll.scrollLeft += r.left + r.width / 2 - innerWidth / 2; };
// The table is nearer than the wall, so it goes by faster.
function follow() { room.table.style.transform = `translateX(${(-room.scroll.scrollLeft * 1.22).toFixed(1)}px)`; }
// One of them is always asleep on the sofa. Pressing it helps for a moment.
function sleeper(t) {
  const pic = room.sleeper; if (!pic?.isConnected || !sheet('puppets').ok) return; const g = penFor(pic), up = room.woken ? (performance.now() - room.woken) / 1000 : 99, v = up < 3.2 ? Math.min(1, up * 5) * Math.min(1, (3.2 - up) * 3) : 0, breath = still() ? 0 : Math.sin(t * 1.5), hat = disguise(TEAM[3], 0.5);
  g.save(); g.translate(20, -47); person(g, 'b', 0, 0, 1.12, { chest: 0.03 * breath - 0.35 * v, head: 0.1 + 0.03 * breath - 0.3 * v, armL: 0.3 + 0.04 * breath + 1.2 * v, foreL: 0.95, armR: 0.25, foreR: 0.7, legL: 0.12, shinL: -0.2, legR: -0.05, shinR: -0.06 }, { side: 1, turn: Math.PI / 2, hat }); g.restore();
  g.lineJoin = 'round'; if (v > 0.05) { g.globalAlpha = v; g.fillStyle = '#fffbe9'; g.strokeStyle = '#17100b'; g.lineWidth = 2.4; g.beginPath(); g.roundRect(120, -146, 146, 34, 12); g.fill(); g.stroke(); g.fillStyle = '#2a1a10'; g.font = '17px Kalam'; g.textAlign = 'center'; g.fillText('Five more minutes…', 193, -123); } else for (let i = 0; i < 3; i++) { const u = still() ? 0.25 + i * 0.25 : (t * 0.3 + i / 3) % 1; g.globalAlpha = Math.sin(u * Math.PI); g.font = `italic 800 ${12 + 12 * u}px "Saira Condensed"`; g.strokeStyle = '#17100b'; g.lineWidth = 3.4; g.fillStyle = '#fff'; const x = 232 + 18 * u + 5 * Math.sin(u * 7), y = -78 - 58 * u; g.strokeText('Z', x, y); g.fillText('Z', x, y); }
}

// Cartridges follow installations, including the wait for a just-finished season's key turn.
const arcade = [
  { season: 'denziman', label: '01   DENZIMAN', title: 'Short Circuit', game: 'short-circuit', detail: '8 circuits', icon: 'ϟ' },
  { season: 'bioman', label: '02   BIOMAN', title: 'One Cell', game: 'one-cell', detail: '7 floors', icon: '◉' },
  { season: 'turboranger', label: '03   TURBORANGER', title: 'Notebook Rally', game: 'notebook-rally', detail: '6 tracks', icon: '' }
];
function cartridges() {
  const done = finished();
  const unlocked = arcade.filter(cart => done.some(s => s.id === cart.season));
  return unlocked[0] === arcade[0] ? unlocked : [];
}
function placeArcade(cabinet, games, place, high, S) {
  const play = press('cr-arcade', games.length > 1 ? 'Arcade, choose a cartridge' : 'Arcade, play Short Circuit', () => playCartridge(games));
  play.title = games.length > 1 ? 'Choose a cartridge' : games[0].title;
  place(play, cabinet.x, high - 205);
  play.style.scale = S;
  const crt = hidden(make('canvas', 'cr-crt')), bioman = games.some(cart => cart.game === 'one-cell');
  const rally = games.some(cart => cart.game === 'notebook-rally');
  crt.width = 188; crt.height = 112;
  const g = crt.getContext('2d');
  g.scale(2, 2); g.lineCap = g.lineJoin = 'round';
  paintAttract(g, 0, bioman, rally);
  play.append(crt);
  room.demo = { g, bioman, rally, seconds: 0, left: cabinet.x * S, right: (cabinet.x + cabinet.w) * S };
  if ((cabinet.x + cabinet.w) * S > innerWidth) {
    const sign = press('cr-sign', 'Arcade, go to the cabinet beside the sofa', () => {
      play.focus({ preventScroll: true });
      play.scrollIntoView({ behavior: still() ? 'instant' : 'smooth', block: 'nearest', inline: 'center' });
    });
    sign.textContent = 'Arcade →';
    room.table.append(sign);
  }
  room.wall.append(play);
}

// A single cartridge stays in the reader. Once there are two, the crew keeps them in a case.
function playCartridge(games) {
  const deck = make('dialog', 'cr-deck'), reader = make('div', 'cr-reader');
  const eject = press('cr-eject', 'Eject cartridge and return to the crew room', () => deck.close());
  deck.setAttribute('aria-label', 'The engineers’ arcade');
  eject.textContent = '⏏︎  Eject';
  function insert(entry) {
    const game = make('iframe', 'cr-game'), cart = make('div', 'cr-cart');
    game.title = entry.title + ', cartridge ' + entry.label;
    game.src = 'arcade/' + entry.game + '/index.html' + (still() ? '?still' : '');
    cart.append(make('span', '', entry.label));
    reader.append(make('span', 'cr-maker', 'HQ • ENGINEERING'), cart, eject);
    deck.replaceChildren(reader, game);
    if (deck.open) eject.focus();
    if (games.length === 1 && !still()) cart.animate([{ transform: 'translateY(-36px)' }, { transform: 'translateY(2px)', offset: .82 }, { transform: 'translateY(0)' }], { duration: 420, easing: 'ease-in-out' });
  }
  deck.onclose = () => {
    deck.remove();
    // Turning the phone can replace the original button while a game is open.
    const button = room.wall.querySelector('.cr-arcade');
    if (button && room.dialog.open) { show(button); button.focus({ preventScroll: true }); }
  };
  document.body.append(deck);
  if (games.length === 1) insert(games[0]);
  else {
    const tray = make('div', 'cr-tray'), row = make('div', 'cr-slots');
    const face = make('div', 'cr-rack'), plate = hidden(make('canvas', 'cr-plate'));
    plate.width = 1200; plate.height = 1152;
    const pen = plate.getContext('2d');
    pen.scale(2, 2); paintRack(pen, games.length);
    row.dataset.count = games.length;
    face.append(plate, make('small', '', 'HQ • ENGINEERING'), make('h2', '', 'Choose a cartridge'), hidden(make('i', 'cr-led')), row);
    tray.append(face);
    async function choose(entry, button) {
      if (row.inert) return;
      if (still()) return insert(entry);
      row.inert = true;
      button.classList.add('inserting');
      // Lift out of the retainer, centre over the reader, then disappear behind its lip.
      const pitch = games.length === 3 ? 29 : 42;
      const centre = 'translateX(' + ((games.length - 1) / 2 - games.indexOf(entry)) * pitch + 'cqw)';
      const slide = button.animate([
        { transform: 'none', easing: 'ease-out' },
        { transform: 'translateY(-1.6cqw) scale(1.04)', offset: .21, easing: 'ease-in-out' },
        { transform: centre + ' translateY(9cqw) scale(.94)', offset: .61, easing: 'ease-in' },
        { transform: centre + ' translateY(53cqw) scale(.94)', offset: .9, easing: 'ease-out' },
        { transform: centre + ' translateY(52cqw) scale(.94)' }
      ], { duration: 620, fill: 'forwards' });
      await slide.finished.catch(() => {});
      if (deck.open) insert(entry);
    }
    for (const entry of games) {
      const button = press('cr-game-card', '', () => choose(entry, button));
      button.dataset.game = entry.game;
      const paper = make('span', 'cr-paper');
      paper.append(make('small', '', entry.label), make('strong', '', entry.title), hidden(make('i', '', entry.icon)), make('small', '', entry.detail));
      button.append(paper);
      row.append(button);
    }
    const back = press('console-btn', '', () => deck.close());
    back.textContent = '◀ Crew room';
    tray.append(back);
    deck.append(tray);
  }
  deck.showModal();
}

// ---------- in and out ----------
const tell = open => dispatchEvent(new CustomEvent('sentai:book', { detail: open })); // the rooms hold still meanwhile (js/hq.js)
// The room as it is seen through the doorway: small, and cut to the door.
function through() { const d = doorway(); if (!d) return null; const z = Math.max(d.w / innerWidth, d.h / innerHeight), cx = d.x + d.w / 2, cy = d.foot - d.h / 2, ix = (innerWidth - d.w / z) / 2, iy = (innerHeight - d.h / z) / 2; return { transform: `translate(${(cx - innerWidth / 2).toFixed(1)}px,${(cy - innerHeight / 2).toFixed(1)}px) scale(${z.toFixed(4)})`, clipPath: `inset(${iy.toFixed(1)}px ${ix.toFixed(1)}px round 2px)` }; }
const WHOLE = { transform: 'none', clipPath: 'inset(0px 0px round 0px)' }, leafTo = (open, time) => { const a = hut.leaf.animate([{ transform: `rotateY(${open ? 0 : -108}deg)` }, { transform: `rotateY(${open ? -108 : 0}deg)` }], { duration: still() ? 0 : time, easing: open ? 'cubic-bezier(.4,0,.3,1)' : 'cubic-bezier(.5,0,.8,.6)', fill: 'both' }); return a.finished; };
let busy = false, going = false, lock = '';
async function enter() {
  if (busy || room.dialog.open) return; busy = true; hut.button.classList.add('open'); room.scroll.scrollLeft = 0; const ready = furnishRoom(); await leafTo(true, 520); await ready; lock = document.documentElement.style.overflow; document.documentElement.style.overflow = 'hidden'; tell(true); const from = still() ? null : through(); room.dialog.showModal(); follow();
  room.dialog.onclose = gone; if (from) await room.view.animate([from, WHOLE], { duration: 900, easing: 'cubic-bezier(.6,0,.25,1)' }).finished; room.out.focus({ preventScroll: true }); busy = false; room.rest?.();
}
async function leave() {
  if (going || !room.dialog.open) return; going = true; while (busy) await new Promise(r => setTimeout(r, 30)); busy = true; const to = still() ? null : through(); room.dialog.classList.add('leaving'); if (to) await room.view.animate([WHOLE, to], { duration: 700, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' }).finished; room.dialog.close(); gone(); await leafTo(false, 420); for (const a of hut.leaf.getAnimations()) a.cancel(); hut.button.classList.remove('open'); busy = going = false;
}
function gone() { room.dialog.onclose = null; room.dialog.classList.remove('leaving'); for (const a of room.view.getAnimations()) a.cancel(); document.documentElement.style.overflow = lock; tell(false); hut.button.focus({ preventScroll: true }); }
