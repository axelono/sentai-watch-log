// What can be done with the medals on the crew room's board (js/room-boards.js paints it, js/medals.js draws them):
// pressing one goes in close on its slot, where it moves (Axel, 2026-12-28: "the medals run on trophy logic where they are
// animated when zoomed in"), and when a season is finished somebody of the crew climbs up and locks its medal in, the first
// time the board comes into view after that (his words: "to actually have the animation of them locked").
import { make, press, still } from './dom.js';
import { clamp, tau, noise, line, disc, fade, glow, ease } from './base/engine.js';
import { planks, sheet } from './base/props.js';
import { person, settle } from './base/puppet.js';
import { bodyOf, disguise } from './clock-show.js';
import { TEAM } from './clock-art.js';
import { dataFile } from './storage.js';
import { MEDAL, drawMedal } from './medals.js';
import { MEDALS, SIZE, clips, lay, shade, slot } from './room-boards.js';

const INK = '#17100b', PLACE = 'sentai-hq:medals:' + dataFile, sample = dataFile === 'data/sample.json', hidden = node => { node.setAttribute('aria-hidden', 'true'); return node; };
const nameOf = season => season.short ?? season.title, part = (t, a, b) => clamp((t - a) / (b - a), 0, 1);

// The medals there are: for every finished season, in the order of the log, its id, or null while nobody has made it.
export const medalsOf = finished => finished.map(season => MEDAL[season.id] ? season.id : null);
// The one that still has to be locked in: the newest, unless this device has seen that. The sample page shows it every time.
export function pending(won) {
  const i = won.length - 1; if (i < 0 || !won[i] || still()) return -1; if (sample) return i; try { return JSON.parse(localStorage.getItem(PLACE)) === won[i] ? -1 : i; } catch { return -1; }
}
export function locked(id) { if (!sample) try { localStorage.setItem(PLACE, JSON.stringify(id)); } catch { /* no storage: it is locked in again next time */ } }

// ---------- locking one in ----------
const TALL = 1.1, T = { ladder: 0.9, up: 3.7, reach: 4.7, pressed: 5.05, held: 5.3, wipe: 6.9, down: 9.1, gone: 9.8 }, RUNGS = 7;
const REACH = { armL: 2.5, foreL: 0.45, armR: 1.5, foreR: 0.9, legL: 0.35, shinL: -0.55, legR: 0.1, shinR: -0.2, chest: -0.05, head: 0.22 };
const mixed = (a, b, u) => Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map(k => [k, (a[k] ?? 0) + ((b[k] ?? 0) - (a[k] ?? 0)) * u]));
// Hand over hand: n rungs gone. The medal is in the near hand, held to the chest, or that hand is free again.
const climbing = (n, loaded) => { const s = Math.sin(n * Math.PI), c = Math.cos(n * Math.PI); return { legL: 0.55 + 0.45 * s, shinL: -0.85 - 0.45 * s, legR: 0.55 - 0.45 * s, shinR: -0.85 + 0.45 * s, armR: 2.1 + 0.42 * c, foreR: 0.5, armL: loaded ? 0.75 : 2.1 - 0.42 * c, foreL: loaded ? 1.5 : 0.5, chest: 0.05 * s, head: 0.14, y: 0 }; };
// at: the middle of its slot on the wall, p the board's pitch, floor how deep the floor is there. Returns a way to paint any moment.
export function scene({ at: [sx, sy], p, id, stage, foot }) {
  const dry = document.createElement('canvas'); dry.width = dry.height = 1; const who = 1, body = bodyOf(who, stage), hand = person(dry.getContext('2d'), body, 0, 0, TALL, REACH, { side: -1 })?.near; if (!hand) return null;
  const hold = [-0.2 * p, 0.3 * p], x = sx + hold[0] - hand[0], y = sy + hold[1] - hand[1], under = foot + 260, top = y - 150, lx = x + 10, step = (under - y) / RUNGS;
  const ladder = (g, off) => { g.save(); g.translate(lx, off); const wood = stage < 2, col = ['#a8733c', '#b58a52', '#c3d0da', '#7c93d8', '#eef3f5'][stage]; for (let q = top + 16; q < foot + 4; q += 31) { line(g, [[-25, q], [25, q]], INK, 9); line(g, [[-25, q - 0.6], [25, q - 0.6]], col, 5.6); line(g, [[-23, q - 2], [23, q - 2]], 'rgba(255,255,255,.35)', 1.2); } for (const s of [-1, 1]) { line(g, [[s * 24, top], [s * 29, foot + 8]], INK, 12); line(g, [[s * 24, top], [s * 29, foot + 8]], col, 8); line(g, [[s * 24 - 2, top + 2], [s * 29 - 2, foot + 4]], 'rgba(255,255,255,.3)', 1.8); } if (wood) for (let q = top + 47; q < foot; q += 93) for (const s of [-1, 1]) line(g, [[s * 25 - 5, q - 4], [s * 25 + 5, q + 3]], '#e2c48c', 3); g.restore(); };
  const medal = (g, mx, my, turn, k) => { g.save(); g.translate(mx, my); g.rotate(turn); g.scale(p * SIZE * k, p * SIZE * k); drawMedal(g, id); g.restore(); };
  return (g, t) => {
    const out = part(t, T.down - 0.25, T.gone); ladder(g, (1 - settle(part(t, 0, T.ladder))) * 700 + 700 * out * out);
    const rise = t < T.up ? part(t, T.ladder - 0.3, T.up) : 1 - part(t, T.wipe, T.down), n = rise * RUNGS, steps = Math.floor(n) + ease(clamp((n % 1) * 1.35, 0, 1)), py = under - steps * step, loaded = t < T.pressed; let pose = climbing(steps, loaded);
    const reach = t < T.wipe ? ease(part(t, T.up, T.reach)) : 1 - ease(part(t, T.wipe, T.wipe + 0.4)); pose = mixed(pose, REACH, reach); if (t > T.held && t < T.wipe) { const w = Math.min(1, (t - T.held) * 3, (T.wipe - t) * 4); pose.armL += 0.13 * w * Math.sin(t * 13); pose.foreL += 0.16 * w * Math.cos(t * 13); pose.head += 0.07 * w * Math.sin(t * 6.5); } // a wipe with the sleeve
    if (t > T.reach && t < T.held) { const push = Math.sin(Math.PI * part(t, T.reach, T.held)); pose.chest -= 0.06 * push; }
    const hands = person(g, body, x, py, TALL, pose, { side: -1, hat: disguise(TEAM[who], 0.08 * Math.sin(t * 5)) });
    if (hands && loaded) { const v = ease(part(t, T.up + 0.3, T.reach)), on = part(t, T.reach, T.pressed), [hx, hy] = hands.near, mx = hx + 0.2 * p * v + 8 * (1 - v), my = hy - 0.3 * p * v - 8 * (1 - v); medal(g, mx + (sx - mx) * on, my + (sy - my) * on, -0.5 * (1 - v), 1.12 - 0.12 * on * on); }
    if (t >= T.pressed && t < T.held) clips(g, sx, sy, p, ease(part(t, T.pressed, T.held - 0.05)));
    const puff = part(t, T.held - 0.08, T.held + 0.8); if (puff > 0 && puff < 1) for (let i = 0; i < 12; i++) { const a = i * tau / 12 + noise(i), r = p * (0.46 + 0.3 * puff * (0.6 + 0.6 * noise(i * 3))); g.globalAlpha = (1 - puff) * 0.8; disc(g, sx + Math.cos(a) * r, sy + Math.sin(a) * r, 1 + 2.4 * puff, '#e9d8b4'); g.globalAlpha = 1; }
  };
}
// Waits for the board to be in view, then plays it once. sheetFor and penFor are the room's; held() once its clips are shut.
export function lockIn({ board, view, high, sheetFor, penFor, S, place, ready, free, held, ...what }) {
  let over = false; const eye = new IntersectionObserver(([e]) => { if (!e.isIntersecting || over) return; eye.disconnect(); play(); }, { root: view, threshold: 0.7 }); eye.observe(board);
  async function play() {
    await sheet('puppets').ready; await new Promise(r => setTimeout(r, 450)); if (over || !board.isConnected) return; ready(); const draw = scene(what); if (!draw || still()) { free(); held(); return; }
    const x0 = what.at[0] - 130, pic = place(sheetFor([x0, 0, x0 + 215, high + 140], S, 'cr-climber'), x0, 0); board.after(pic); const t0 = performance.now(); let last = 0, stuck = 0;
    (function frame(now) { if (!pic.isConnected) return; const t = (now - t0) / 1000; if (now - last > 24) { last = now; if (stuck < 1 && t >= T.pressed) { stuck = 1; free(); } if (stuck < 2 && t >= T.held) { stuck = 2; held(); } draw(penFor(pic), t); } if (t < T.gone) requestAnimationFrame(frame); else pic.remove(); })(t0);
  }
  return () => { over = true; eye.disconnect(); };
}

// ---------- in close on one ----------
let desk = null;
// all: [{ id, i, season }], the medals on the board; at: which of them; from(n): its button there, brought into view if need be.
export function openMedal(all, at, from) {
  if (desk?.open) return; if (!desk) { desk = make('dialog', 'medal-desk'); desk.setAttribute('aria-labelledby', 'md-name'); document.body.append(desk); }
  const view = make('div', 'md-view'), text = make('div', 'md-text'), keys = make('div', 'lb-keys'), name = make('h2', '', ''), line1 = make('p', '', ''), count = make('small', '', ''); name.id = 'md-name'; text.setAttribute('aria-live', 'polite'); text.append(count, name, line1);
  const prev = press('console-btn', 'The medal before', () => go(-1)), next = press('console-btn', 'The next medal', () => go(1)), shut = press('console-btn', '', () => close()); prev.textContent = '◀'; next.textContent = '▶'; shut.textContent = 'Back to the board'; keys.append(prev, shut, next);
  let n = at, busy = false, closing = false, now = null; const W = Math.round(Math.min(innerWidth, 620, Math.max(220, innerHeight - 190))), P = W * 0.76, dpr = Math.min(2, devicePixelRatio || 1), time = ms => still() ? 0 : ms; view.style.width = view.style.height = W + 'px';
  const label = () => { const { id, i, season } = all[n]; count.textContent = `Medal ${i + 1} of ${MEDALS}`; name.textContent = nameOf(season); line1.textContent = MEDAL[id].what; prev.disabled = n === 0; next.disabled = n === all.length - 1; };
  const sheetOf = paint => { const pic = document.createElement('canvas'); pic.width = pic.height = Math.round(W * dpr); const g = pic.getContext('2d'); g.lineCap = g.lineJoin = 'round'; g.scale(dpr, dpr); g.translate(W / 2, W / 2); paint(g); return pic; };
  // the piece of the board round it, painted once, and the medal over it again and again
  function pane({ id, i }) {
    const near = new Map(all.map(m => [m.i, m.id])), z = P / 45, fall = [4, 9];
    const back = sheetOf(g => { g.save(); g.scale(z, z); planks(g, -36, -51, 72, 102, 3, '#7a4b2a', 23 + i, true); for (let q = 0; q < 26; q++) { const a = -34 + 60 * noise(q * 2.1 + i), c = -34 + 68 * noise(q * 4.7 + i); line(g, [[a, c], [a + 6 + 12 * noise(q), c + 0.3]], q % 3 ? 'rgba(40,18,6,.28)' : 'rgba(255,214,160,.16)', 0.5); }
      for (let dy = -1; dy < 2; dy++) for (let dx = -1; dx < 2; dx++) { const other = dy ? null : near.get(i + dx), what = i + dx + dy * 7; if (what < 0 || what >= MEDALS) continue; slot(g, dx * 45, dy * 45, 45, what + 1, [2, 5], dx || dy ? other : id); if ((dx || dy) && other) { lay(g, dx * 45, 0, 45, other, fall); clips(g, dx * 45, 0, 45, 1); } } shade(g, 0, 0, 45, id, [5, 11]); g.restore();
      g.globalCompositeOperation = 'multiply'; const lamp = g.createRadialGradient(-W * 0.1, -W * 0.16, W * 0.12, 0, 0, W * 0.62); lamp.addColorStop(0, '#fff2d8'); lamp.addColorStop(0.55, '#d8b48c'); lamp.addColorStop(1, '#4a2f28'); g.fillStyle = lamp; g.fillRect(-W / 2, -W / 2, W, W); });
    const front = sheetOf(g => { g.scale(z, z); clips(g, 0, 0, 45, 1); }), pic = hidden(make('canvas')); pic.width = pic.height = back.width; const g = pic.getContext('2d');
    const draw = t => { g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(back, 0, 0); g.translate(pic.width / 2, pic.height / 2); g.scale(P * SIZE * dpr, P * SIZE * dpr); drawMedal(g, id, t); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(front, 0, 0); };
    draw(0); return { pic, draw };
  }
  function move(p) { let t0 = 0, last = 0; (function frame(at) { if (now !== p || !p.pic.isConnected) return; if (at && !still() && !document.hidden) { t0 ||= at; if (at - last > 24) { last = at; p.draw((at - t0) / 1000); } } requestAnimationFrame(frame); })(0); }
  const lying = () => { const a = from(n).getBoundingClientRect(), b = view.getBoundingClientRect(); return `translate(${(a.left + a.width / 2 - b.left - b.width / 2).toFixed(1)}px,${(a.top + a.height / 2 - b.top - b.height / 2).toFixed(1)}px) scale(${(a.width / P).toFixed(4)})`; };
  async function go(d) {
    if (busy || closing || !all[n + d]) return; busy = true; const old = now; n += d; now = pane(all[n]); view.append(now.pic); label(); from(n); const how = { duration: time(520), easing: 'cubic-bezier(.45,0,.2,1)' }; old.pic.animate([{ translate: '0' }, { translate: `${-76 * d}%` }], { ...how, fill: 'both' }); await now.pic.animate([{ translate: `${76 * d}%`, opacity: 0 }, { opacity: 1, offset: 0.35 }, { translate: '0', opacity: 1 }], how).finished; old.pic.remove(); busy = false; move(now); // along the board to the slot beside it
  }
  async function close() { if (closing) return; closing = true; while (busy) await new Promise(r => setTimeout(r, 30)); now.draw(0); now = null; desk.classList.add('leaving'); await view.animate([{ transform: 'none', opacity: 1 }, { opacity: 1, offset: 0.7 }, { transform: lying(), opacity: 0 }], { duration: time(460), easing: 'cubic-bezier(.5,0,.4,1)', fill: 'both' }).finished; desk.close(); over(); }
  const over = () => { now = null; desk.onclose = null; desk.classList.remove('leaving'); desk.replaceChildren(); from(n).focus({ preventScroll: true }); }; desk.onclose = over; desk.oncancel = event => { event.preventDefault(); close(); };
  desk.onkeydown = event => { const d = { ArrowLeft: -1, ArrowRight: 1 }[event.key]; if (d) { event.preventDefault(); go(d); } }; let pull = null; desk.onpointerdown = event => { pull = event.target.closest('button') ? null : event.clientX; }; desk.onpointerup = event => { if (pull === null) return; const dx = event.clientX - pull; pull = null; if (Math.abs(dx) > 50) go(dx > 0 ? -1 : 1); else if (event.target === desk) close(); };
  const first = now = pane(all[n]); view.append(first.pic); desk.replaceChildren(view, text, keys); label(); desk.showModal(); shut.focus({ preventScroll: true }); busy = true; view.animate([{ transform: lying(), opacity: 0 }, { opacity: 1, offset: 0.25 }, { transform: 'none', opacity: 1 }], { duration: time(620), easing: 'cubic-bezier(.3,.05,.2,1)' }).finished.then(() => { busy = false; if (now === first) move(first); });
}

