// Small things that happen in the base now and then (Axel, 2026-12-23): one at a time, a while apart, on the floor you are
// looking at, a few seconds long, never the same ending twice in a row. They only draw in the room, behind the page's
// controls. Pause motion and reduced motion keep them from starting. A holiday adds its own by adding rows to EVENTS:
//   name, label, floor, when() (is it up today?), ends: [seconds each ending takes], play(k): draws second k.t of it.
// ?event=mistletoe:1 plays one by itself with its second ending, ?event=mistletoe:1@5 holds it at five seconds.
import { clamp, lerp, tau, ease, noise, rgba, fade, line, poly, disc, glow, allFloors } from './engine.js';
import { crew, couple, mood, headOf, blot, models, forklift, plateFont, FRAME, CELLS, STEPS } from './props.js';
import { prop, guest } from './festive-art.js';
import { small } from './zodiac.js';
import { crewHat } from './hats.js';
import { day } from './day.js';

const at = (t, a, b) => clamp((t - a) / (b - a), 0, 1), up = (t, a, b) => ease(at(t, a, b)), between = (t, a, b) => t >= a && t < b;
const pieces = q => day.up.has(q), little = () => day.animal === 'monkey' ? 'monkey' : 'sheep', partyHat = crewHat('party'), santa = crewHat('santa');
// What a room leaves out or moves while an event has it: names of its own pieces.
export const moved = { hide: new Set(), sleigh: 0, bow: 0 };
const calm = () => { moved.hide.clear(); moved.sleigh = moved.bow = 0; };

// ---------- actors ----------
// Somebody with their feet at (x, y, z): turn tips them over about their feet, mid lifts that point to their middle.
function person(k, who, x, y, z, { flip = false, turn = 0, tall = k.T, lift = 0, hat = mood.hats, alpha = 1 } = {}) {
  if (!who || alpha <= 0) return; const { c, e } = k, s = e.s(z), hh = tall * FRAME.tall * s, two = !!who.part, [sx, sy, sw, sh] = who.part ?? [who.x, who.y, CELLS.w, CELLS.h], w = hh * sw / sh;
  blot(c, e, x, y, z, tall * 0.26, 0.42 * alpha); c.save(); c.globalAlpha *= alpha; c.translate(e.X(x, z), e.Y(y + lift, z)); if (turn) c.rotate(turn); if (flip) c.scale(-1, 1);
  c.drawImage(who.pic, sx, sy, sw, sh, -w / 2, -hh * (1 - FRAME.foot), w, hh); const top = !two && hat ? headOf(who) : null, q = hh / CELLS.h; if (top) hat(c, who, (top[0] - CELLS.w / 2) * q, -(CELLS.h * (1 - FRAME.foot) - top[1]) * q, q); c.restore();
}
// Walking from x0 to x1 between t0 and t1; before and after that they stand in the pose rest.
function walk(k, i, x0, x1, t0, t1, z, { rest = 'stand', kind = 'worker', y = 0, by, look = 1, fast = 1, ...o } = {}) {
  const u = at(k.t, t0, t1), x = lerp(x0, x1, u), going = u > 0 && u < 1, right = x1 > x0, step = Math.floor((k.t - t0) * 9 * fast + 80) % STEPS;
  if (by) person(k, couple(by + (going ? 'walk' + step : rest)), x, y, z, { flip: going ? (by === 'a') !== right : look < 0, ...o });
  else person(k, crew(k.era, i, going ? 'walk' + step : rest, kind), x, y, z, { flip: going ? right : look < 0, ...o });
  return x;
}
function sheep(k, pose, x, y, z, tall, o) { const { c, e } = k; blot(c, e, x, 0, z, tall * 0.4, 0.4); small(c, little(), pose, e.X(x, z), e.Y(y, z), tall / 60 * e.s(z), o); }
const trot = t => 'walk' + Math.floor(t * 8 + 80) % 4;
function thing(k, name, x, y, z, u, o = {}) { const { c, e } = k; if (o.shade !== 0) blot(c, e, x, o.floor ?? 0, z, 60 * u, 0.36); prop(c, name, e.X(x, z), e.Y(y, z), u * e.s(z), o); }
const wool = (c, x, y, r, col = '#f6f2ea') => { for (const [a, b, q] of [[-0.8, 0.1, 0.62], [0.8, 0.1, 0.62], [-0.45, -0.45, 0.66], [0.45, -0.45, 0.66], [0, -0.7, 0.66], [0, 0, 0.8]]) { disc(c, x + a * r, y + b * r + r * 0.1, r * q, 'rgba(120,120,140,.45)'); disc(c, x + a * r, y + b * r, r * q, col); } };
// What somebody thinks, in a small balloon over their head.
function say(k, x, y, z, text, a, b, col = '#1b1f2a') {
  const { c, e, t } = k, u = at(t, a, a + 0.22) * (1 - at(t, b - 0.2, b)); if (u <= 0) return; const r = (k.full ? 15 : 13) * (0.6 + 0.4 * u), X = clamp(e.X(x, z), -e.W / 2 + r + 6, e.W / 2 - r - 6), Y = e.Y(y, z) - r * 1.5;
  c.save(); c.globalAlpha *= u; c.beginPath(); c.arc(X, Y, r, 0, tau); c.moveTo(X - r * 0.35, Y + r * 0.8); c.lineTo(X, Y + r * 1.55); c.lineTo(X + r * 0.35, Y + r * 0.8); c.fillStyle = 'rgba(0,0,0,.35)'; c.translate(1.5, 2.5); c.fill(); c.translate(-1.5, -2.5); c.fillStyle = '#fffaf0'; c.fill(); c.strokeStyle = '#1b1f2a'; c.lineWidth = 1.4; c.beginPath(); c.arc(X, Y, r, 0, tau); c.stroke();
  if (text === 'heart') { c.translate(X, Y + r * 0.06); c.scale(r * 0.52, r * 0.52); c.beginPath(); c.moveTo(0, 0.95); c.bezierCurveTo(-1.5, -0.1, -0.95, -1.15, 0, -0.42); c.bezierCurveTo(0.95, -1.15, 1.5, -0.1, 0, 0.95); c.fillStyle = '#ff4f6d'; c.fill(); }
  else { c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = plateFont(r * (text.length > 1 ? 1.1 : 1.5)); c.fillText(text, X - r * 0.05, Y + r * 0.08); }
  c.restore();
}
function hearts(k, x, y, z, a, b, n = 3) { const { c, e, t } = k; for (let i = 0; i < n; i++) { const u = at(t, a + i * 0.7, a + i * 0.7 + 2.4); if (u <= 0 || u >= 1 || t > b + 2) continue; const s = e.s(z) * k.T * (0.07 + 0.04 * u); c.save(); c.globalAlpha *= Math.min(1, u * 5, (1 - u) * 3); c.translate(e.X(x + (i - 1) * k.T * 0.16 + 5 * Math.sin(u * 6 + i), z), e.Y(y + u * k.T * 0.5, z)); c.scale(s, s); c.beginPath(); c.moveTo(0, 0.95); c.bezierCurveTo(-1.5, -0.1, -0.95, -1.15, 0, -0.42); c.bezierCurveTo(0.95, -1.15, 1.5, -0.1, 0, 0.95); c.fillStyle = '#ff4f6d'; c.fill(); c.lineWidth = 0.18; c.strokeStyle = '#ffe3e8'; c.stroke(); c.restore(); } }
const shiver = (t, w = 1) => w * Math.sin(t * 24) * 0.12;
const puff = (k, x, y, z, a, r) => { const u = at(k.t, a, a + 0.8); if (u <= 0 || u >= 1) return; const { c, e } = k; for (let i = 0; i < 6; i++) { const q = i * tau / 6; glow(c, e.X(x + Math.cos(q) * r * u, z), e.Y(y + Math.abs(Math.sin(q)) * r * 0.5 * u, z), r * (0.3 + 0.4 * u) * e.s(z), '#d8cbb8', 0.6 * (1 - u)); } };

// ---------- the events ----------
// Where the mistletoe hangs in the hangar, and how tall the two under it are.
export const mistle = e => ({ x: e.open * (e.full ? -0.66 : -0.45), z: e.full ? 60 : 24, tall: e.full ? 110 : 92 });
function mistletoe(k) {
  const { t, end, c, e, full } = k, m = mistle(e), H = m.tall, z = m.z, bar = [m.x - H * 0.86, m.x + H * 1.9], o = { tall: H, hat: null }, kiss = [[4.7, 9.4], [9.4, 12], [10.4, 13]][end], [k0, k1] = kiss, apart = H * 0.24;
  if (between(t, k0, k1)) { person(k, couple('kiss'), m.x, 0, z, o); hearts(k, m.x, H * 1.02, z, k0 + 0.3, k1); }
  else {
    const shy = end === 1 && between(t, 5.8, 8.6), lean = end === 2 ? between(t, 3.7, 4.9) || between(t, 7.3, 8) || between(t, 9.6, k0) : between(t, k0 - 0.6, k0), rest = shy ? 'shy' : lean ? 'lean' : 'stand', near = apart - (lean ? H * 0.05 : 0) + (shy ? H * 0.14 : 0);
    if (t < k1) { walk(k, 0, bar[0], m.x - near, 0, 2.6, z, { ...o, by: 'a', rest }); walk(k, 0, bar[1], m.x + near, 0.3, 3.1, z - 1, { ...o, by: 'b', rest }); }
    else { walk(k, 0, m.x - apart, bar[0], k1, k1 + 2.2, z, { ...o, by: 'a', alpha: 1 - at(t, k1 + 1.7, k1 + 2.2) }); walk(k, 0, m.x + apart, bar[1], k1 + 0.2, k1 + 2.6, z - 1, { ...o, by: 'b', alpha: 1 - at(t, k1 + 2.1, k1 + 2.6) }); }
  }
  if (end === 1) { // somebody with their arms full walks right in between
    const out = t > 7.4, X = out ? walk(k, 2, m.x + H * 0.02, bar[1] + H * 0.4, 7.4, 9.2, z - 6, { fast: 1.5, tall: H * 0.92, alpha: 1 - at(t, 8.8, 9.2) }) : walk(k, 2, bar[1] + H * 0.4, m.x + H * 0.02, 3.3, 5.7, z - 6, { rest: 'look', tall: H * 0.92, alpha: at(t, 3.3, 3.7) });
    if (t > 3.3 && t < 9.2) thing(k, 'gift1', X + (out ? 1 : -1) * H * 0.18, H * 0.4, z - 9, H * 0.0042, { shade: 0, turn: between(t, 5.7, 7.2) ? shiver(t, 0.3) : 0 });
    say(k, m.x + H * 0.04, H * 1.12, z, '!', 5.8, 7.4, '#c9252f'); say(k, m.x - H * 0.42, H * 1.08, z, '♪', 6.4, 8.4);
  }
  if (end === 2) for (const [a, b, dir] of [[4.4, 7, 1], [7.7, 10, -1]]) if (between(t, a, b)) traffic(k, lerp(-e.open * 1.25, e.open * (full ? 0.3 : 0.95), dir > 0 ? at(t, a, b) : 1 - at(t, a, b)), z - 20, dir);
  if (end === 2) { say(k, m.x + H * 0.3, H * 1.1, z, '…', 7, 7.9); say(k, m.x - H * 0.3, H * 1.12, z, 'heart', 9.7, 10.5); } else if (end === 0) say(k, m.x + H * 0.26, H * 1.06, z, 'heart', 3.4, 4.8);
}
// The worst moment to drive past: a forklift with the presents, or in the cave a cart and somebody pushing it.
function traffic(k, x, z, dir) {
  const { c, e, t } = k, big = e.full ? 1.15 : 0.95;
  if (!k.stage) { person(k, crew(k.era, 1, 'walk' + Math.floor(t * 10) % STEPS), x - dir * 84 * big, 0, z, { flip: dir > 0, tall: k.T * 1.1 }); thing(k, 'wagon0', x, 0, z - 2, big * 0.98, { flip: dir < 0 }); return; }
  const M = models(), f = forklift(k.era), L = e.keep('forklamps', () => M.lamps({ ...k.era.lights, amb: 0.5 })), at3 = { at: [x, 0, z + 6], turn: [0, dir > 0 ? -0.16 : Math.PI + 0.16, 0], scale: big }; blot(c, e, x, 0, z, 60 * big, 0.5);
  M.draw(c, e.P, f.body, at3, L, { seam: 0.6 }); M.draw(c, e.P, f.forks, { ...at3, at: [x, 9, z + 6] }, L, { seam: 0.6 }); person(k, crew(k.era, 1, 'sit'), x - dir * 10 * big, 24 * big, z, { flip: dir > 0, tall: k.T * 0.82 });
  thing(k, 'gift0', x + dir * 62 * big, 12, z - 6, 0.66 * big, { shade: 0 }); thing(k, 'gift2', x + dir * 60 * big, 12 + 42 * big, z - 7, 0.56 * big, { shade: 0, turn: 0.06 * Math.sin(t * 7), up: 0 });
}
const treeAt = (e, h) => ({ x: e.full ? h.half * 0.07 : e.open * 0.68, z: e.full ? 70 : 30, tall: e.full ? 210 : 158 });
// On a phone the robot stands in front of the middle, so there it happens before the tree, coming in from the right.
function shake(k) {
  const { t, end, c, e, T } = k, tr = treeAt(e, k.h), d = e.full ? 1 : -1, X = e.full ? tr.x - tr.tall * 0.52 : tr.x + T * 0.06, z = e.full ? 6 : -6, from = X - d * T * (e.full ? 3 : 2), u = 0.5 * T / 76, look = -d;
  const back = [8, 10.6, 7.7][end], had = between(t, 2.7, [7.8, 10.6, 7.6][end]), alone = !(end === 1 && t > 7.2), gone = back + (end === 2 ? 1.3 : 2);
  // the colleague who comes to see
  if (end === 1) { const Y = X - d * T * 0.6; if (t < 11) walk(k, 1, from, Y, 5, 6.9, z + 5, { rest: !alone && had ? 'type1' : 'look', look }); else walk(k, 1, Y, from, 11, 12.4, z + 5, { alpha: 1 - at(t, 12, 12.4) }); say(k, Y, T * 1.14, z, '!', 6.6, 7.5, '#c9252f'); say(k, X, T * 1.14, z, '♪', 8, 10); }
  if (t < back) walk(k, 0, from, X, 0, 2.2, z, { rest: had && alone ? 'type0' : 'stand', look, fast: 0.8 }); else walk(k, 0, X, from, back, gone, z, { fast: end === 2 ? 1.9 : 1.1, alpha: 1 - at(t, gone - 0.4, gone) });
  // the present: on the floor, in their hands, shaken, and what comes of it
  let g = 0.66, y = 0, turn = 0; if (had) { const l = up(t, 2.7, 3.2); g = lerp(0.66, alone ? 0.32 : -0.08, l); y = T * 0.36 * l; if (between(t, 3.4, 5.4) || (!alone && t > 7.6 && t < 10)) { turn = shiver(t); y += 3 * Math.sin(t * 19); } }
  let gx = X + d * T * g;
  if (end === 0) { const q = at(t, 5.6, 7.2); if (q > 0 && q < 1) { const [a, b] = e.at(gx + d * T * 0.8 * q, T * (0.75 + 1.3 * 4 * q * (1 - q)) * (1 - q * 0.6), z - 3), r = T * 0.13; disc(c, a, b, r, fade(c, a - r, b - r, a + r, b + r, '#ffe28a', '#ffb52e', '#a8610c')); disc(c, a - r * 0.3, b - r * 0.35, r * 0.24, 'rgba(255,255,255,.8)'); } say(k, X, T * 1.14, z, '!', 5.7, 7.2, '#c9252f'); }
  if (end === 2) { if (between(t, 6.2, 7.6)) turn = shiver(t, 1.8); if (t > 7.6) { const f = at(t, 8.2, 10.8); gx = lerp(X + d * T * 0.32, from, f); y = t < 8 ? T * 0.36 * (1 - at(t, 7.6, 7.85) ** 2) : Math.abs(Math.sin(f * Math.PI * 5)) * T * 0.24; turn = 0.18 * Math.sin(f * Math.PI * 5); } say(k, X, T * 1.14, z, '?', 5.6, 6.6); say(k, X, T * 1.14, z, '!', 6.7, 7.7, '#c9252f'); }
  else say(k, X, T * 1.14, z, '?', 3.9, 5.2);
  thing(k, 'gift2', gx, y, z - 4, u, { turn, up: 30 });
}
function reindeer(k) {
  const { t, end, c, e, T } = k, full = e.full, U = full ? 0.72 : 0.46, n = full ? 3 : 2, x0 = full ? e.open * 0.02 : -e.open * 0.02, lead = x0 + (n - 0.65) * 118 * U, z = 52, face = lead + 62 * U, X = face + T * 0.42, from = Math.min(e.W / 2 + T * 0.4, face + T * 4), roll = end === 1 ? T * 1.1 * (up(t, 5, 7.6) - up(t, 8.4, 11)) : 0;
  moved.sleigh = roll; const leave = [9.4, 11.6, 10][end], hat = end !== 0 || t < 5.4;
  const x = t < leave ? walk(k, 0, from, X + roll, 0, 2.4, z, { rest: end === 1 && t > 5 ? 'reach' : between(t, 2.8, 4.8) ? 'type0' : 'stand', hat: hat ? santa : null, turn: end === 1 && between(t, 8.4, 11) ? -0.16 : 0 }) : walk(k, 0, X, from, leave, leave + 2.2, z, { hat: hat ? santa : null });
  if (between(t, 2.6, 4.6)) { const [a, b] = e.at(x - T * 0.32, T * 0.62, z - 2), r = T * 0.13 * (1 - at(t, 3.6, 4.6) * 0.7); poly(c, [[a - r * 1.5, b], [a + r * 0.7, b - r * 0.42], [a + r * 0.7, b + r * 0.42]], '#ff8a2a', '#8a3c08', 0.8); line(c, [[a + r * 0.7, b], [a + r * 1.4, b - r * 0.5]], '#5fbf4a', 2); }
  if (end === 0) { moved.bow = 0.13 * (up(t, 4.8, 5.4) - up(t, 5.9, 6.6)); if (t > 5.4) { const [a, b] = e.at(lead + 34 * U, (150 - 210 * moved.bow) * U, z - 3), s = 0.5 * T / 60; santa(c, { kind: 'crew', n: 0 }, a, b, s * e.s(z) * 1.3); } say(k, X, T * 1.14, z, '!', 5.7, 7.2, '#c9252f'); say(k, lead, 178 * U, z, '♪', 7.4, 9.2); }
  if (end === 1) { say(k, X + roll, T * 1.14, z, '!', 5.2, 6.8, '#c9252f'); puff(k, x0 - 120 * U, 4, z, 5.1, T * 0.6); say(k, X + roll, T * 1.14, z, '…', 10.6, 11.8); }
  if (end === 2) { const a = t < 5.4 ? 0 : 0.15 + 0.85 * up(t, 5.6, 7.2) * (1 - up(t, 8.8, 9.8)), [p, q] = e.at(lead + 53 * U, 113 * U, z - 3); c.save(); c.globalCompositeOperation = 'lighter'; glow(c, p, q, T * 1.5 * a, '#ff4a3a', 0.85 * a); glow(c, p, q, T * 0.5 * a, '#ffd0c0', 0.9 * a); c.restore(); say(k, X, T * 1.14, z, 'heart', 7, 9); }
}
function salute(k) {
  const { t, end, e, T } = k, full = e.full, q = full ? 0.17 : 0.27, u = full ? 0.56 : 0.36, sx = -e.open * q, z = 22, X = sx - T * 0.62, from = -e.open - T * 0.4; let turn = 0;
  if (end === 0) { moved.hide.add('soldier'); turn = -0.52 * up(t, 5.4, 6) + 0.52 * up(t, 7.4, 8.4) + (between(t, 6, 7.4) ? 0.03 * Math.sin(t * 12) : 0); thing(k, 'soldier', sx, 0, 26, u, { turn }); }
  const leave = [9.6, 11, 11.4][end], held = end === 0 && between(t, 5.5, 8.4), at1 = end === 1 && between(t, 7, 10);
  if (t < leave) walk(k, 0, from, X, 0, 2.6, z, { kind: 'officer', rest: held ? 'cheer' : at1 || between(t, 2.9, 5.2) ? 'salute' : 'stand', look: at1 ? -1 : -1, hat: mood.hats }); else walk(k, 0, X, from, leave, leave + 2, z, { kind: 'officer' });
  if (end === 0) { say(k, X, T * 1.16, z, '!', 5.5, 7, '#c9252f'); say(k, X, T * 1.16, z, '…', 8.6, 9.7); }
  if (end === 1) { const Y = X - T * 0.8; if (t < 10.4) walk(k, 2, from, Y, 4.6, 6.4, z - 3, { rest: between(t, 6.5, 7) ? 'reach' : 'look', look: -1 }); else walk(k, 2, Y, from, 10.4, 12, z - 3, {}); say(k, Y, T * 1.16, z, '?', 7.4, 9.4); say(k, X, T * 1.16, z, '!', 6.7, 7.5, '#c9252f'); }
  if (end === 2) { const [a, b] = e.at(X + T * (between(t, 8.4, 10.8) ? 0.1 : 0.3), T * (between(t, 8.4, 10.8) ? 0.8 : 0.62), z - 2), r = T * 0.12; if (between(t, 5.4, 11.2)) { disc(k.c, a, b, r, '#7a4a22'); k.c.fillStyle = '#4f8f3a'; k.c.fillRect(a - r * 0.75, b - r * 0.95, r * 1.5, r * 0.5); line(k.c, [[a, b - r * 0.4], [a - r * 0.9, b - r * 2.4]], '#dfe6ea', 1.6); } say(k, X, T * 1.16, z, '?', 5.7, 7); say(k, sx, 196 * u, 26, '…', 7.1, 8.5); say(k, X, T * 1.16, z, '♪', 8.8, 10.8); }
}
function hatThief(k) {
  const { t, end, c, e, T, o } = k, z = 14, S = T * 0.6, X = -o * (k.full ? 0.5 : 0.62), top = [T * 1.0, S * 1.02], hatAt = (x, y, turn = 0, s = 1) => { const [a, b] = e.at(x, y, z - 4); c.save(); c.translate(a, b); c.rotate(turn); partyHat(c, { kind: 'crew', n: 42 }, 0, 0, s * 1.75 * T * FRAME.tall / CELLS.h * e.s(z)); c.restore(); };
  // the sheep: in from the left behind the owner, up, and off to the right with it
  const G = k.full ? 0.3 : 0.62, out = o + S, stop = end === 0 ? 6.2 : 99, sx = t < 1.8 ? lerp(-o - S, X - T * 0.36, at(t, 0, 1.8)) : t < 2.5 ? lerp(X - T * 0.36, X + T * 0.5, at(t, 1.8, 2.5)) : end === 0 ? t < stop ? lerp(X + T * 0.5, o * G, at(t, 2.5, 6)) : t < 8.2 ? o * G : lerp(o * G, out, at(t, 8.2, 10.4)) : lerp(X + T * 0.5, out, at(t, 2.5, 9.4)), W = k.full ? 1.4 : 0.5, jump = Math.sin(at(t, 1.8, 2.5) * Math.PI), again = end === 0 ? Math.sin(at(t, 7.4, 8.1) * Math.PI) : 0, has = t > 2.1 && !(end === 0 && between(t, 6.4, 7.7));
  const chase = t > 3.2, px = end === 1 ? (t < 5.6 ? walk(k, 0, X, X + T * W, 3.2, 5, z + 6, { hat: null, rest: 'stand', look: -1 }) : walk(k, 0, X + T * W, X + T * W, 98, 99, z + 6, { hat: null, rest: t > 7.4 ? 'cheer' : 'look', look: -1 })) : end === 0 ? walk(k, 0, X, o * G - T * 0.66, 3.2, 6.2, z + 6, { hat: null, rest: between(t, 6.1, 7) ? 'type0' : t > 8.3 ? 'look' : 'stand', look: -1 }) : walk(k, 0, X, out + T, 3.2, 11.6, z + 6, { hat: null, look: -1 }); void chase;
  sheep(k, jump > 0 && t < 2.5 || again > 0 ? 'leap' : end === 0 && between(t, stop, 8.2) ? 'look' : sx >= out ? 'stand' : trot(t), sx, S * 0.5 * Math.max(jump, 0) + S * 0.35 * again, z, S);
  if (end === 2 && t > 4) { const bx = lerp(-o - S, out, at(t, 4, 11.8)); sheep(k, trot(t + 0.4), bx, 0, z - 6, S); hatAt(bx + S * 0.8, top[1] + 1.5 * Math.sin(t * 9), 0.1); }
  if (!has) hatAt(t < 2.1 ? X : px, top[0]); else hatAt(sx + S * 0.8, top[1] + S * 0.5 * Math.max(jump, 0) + S * 0.35 * again + 1.5 * Math.sin(t * 8), 0.12);
  say(k, X, T * 1.2, z, '!', 2.4, 3.5, '#c9252f'); if (end === 0) say(k, o * G - T * 0.66, T * 1.2, z, '…', 8.4, 10.2);
  if (end === 1) { say(k, X + T * W, T * 1.16, z, '…', 5.4, 6.9); if (t > 7.2) { const [a, b] = e.at(X + T * W, T * 1.0, z + 2); wool(c, a, b, T * 0.13 * up(t, 7.2, 7.6)); } say(k, X + T * W, T * 1.24, z, '♪', 7.8, 10); }
  if (end === 2) say(k, px, T * 1.16, z, '?', 5.4, 7.2);
}
function cork(k) {
  const { t, end, c, e, T, o } = k, z = 20, dx = o * (k.full ? 0.26 : 0.28), X = dx + T * 1.55, Y = X + T * 0.78, opened = [3.6, 3.6, 6.4][end], tug = between(t, 1.4, opened) ? shiver(t, 0.6) : 0;
  let roll = 0; if (end === 0) { moved.hide.add('daruma'); const q = t - 4.05; roll = q > 0 ? -0.62 * Math.exp(-q * 0.55) * Math.sin(q * 3.6) : 0; thing(k, 'daruma', dx, 0, 26, k.full ? 0.62 : 0.42, { turn: roll }); }
  const fade1 = Math.min(at(t, 0, 0.5), 1 - at(t, k.len - 0.6, k.len)), joy = t > opened && (end !== 1 || t < 5 || t > 7), P = guest(4, joy ? 'cheer' : 'stand'), Q = guest(5, t > opened ? (end === 2 ? 'cheer' : 'wave' + Math.floor(t * 3) % 2) : 'look');
  person(k, Q, Y, 0, z + 5, { alpha: fade1 }); person(k, P, X, 0, z, { alpha: fade1, turn: tug * 0.3 });
  const [bx, by] = e.at(X - T * 0.27, T * 0.52, z - 3), r = T * 0.05; c.save(); c.globalAlpha *= fade1; c.translate(bx, by); c.rotate((end === 1 ? -0.1 : -0.75) + tug); c.fillStyle = fade(c, -r, 0, r, 0, '#2f7a42', '#5fc27a', '#14401f'); c.beginPath(); c.roundRect(-r, -r * 1.5, r * 2, r * 5, r * 0.5); c.fill(); c.fillRect(-r * 0.42, -r * 4, r * 0.84, r * 3); c.fillStyle = '#f0c14a'; c.fillRect(-r * 0.5, -r * 3.6, r, r * 1.3); c.restore();
  if (end < 2 && t > opened) { const q = t - opened; let p = null; if (end === 0) { const u = at(t, opened, 4.05), v = at(t, 4.05, 5.2); p = v > 0 ? [dx + T * 0.4 * v, T * (0.5 + 0.9 * 4 * v * (1 - v)) * (1 - v)] : [lerp(X - T * 0.4, dx + T * 0.2, u), T * (0.72 + 0.1 * Math.sin(u * 3))]; if (v >= 1) p = null; } else { const u = at(t, 5.6, 6.1); p = t < 4.3 ? [X - T * 0.2, T * (0.8 + 7 * (q / 0.7))] : t < 5.6 ? null : t < 6.1 ? [X, T * lerp(4, 1.02, u * u)] : [X + T * 0.5 * at(t, 6.1, 6.7), T * (1.02 + 0.5 * 4 * at(t, 6.1, 6.7) * (0.6 - at(t, 6.1, 6.7)))]; if (t > 6.7) p = null; } if (p) { const [a, b] = e.at(p[0], Math.max(0, p[1]), z - 4); c.save(); c.translate(a, b); c.rotate(t * 13); c.fillStyle = '#e0b070'; c.strokeStyle = '#5a3a14'; c.lineWidth = 1; c.beginPath(); c.roundRect(-r * 1.1, -r * 1.5, r * 2.2, r * 3, r * 0.5); c.fill(); c.stroke(); c.restore(); } }
  if (t > opened) for (let i = 0; i < (end === 2 ? 26 : 10); i++) { const q = (t - opened - i * (end === 2 ? 0.09 : 0.03)) / 1.1; if (q <= 0 || q >= 1) continue; const s = (noise(i * 3) - 0.5) * T * (end === 2 ? 0.7 : 0.5), [a, b] = e.at(X - T * 0.3 - (end === 2 ? 0 : T * 0.3 * q) + s * q, T * (0.75 + (end === 2 ? 1.1 : 0.4) * q - 1.5 * q * q), z - 5); disc(c, a, b, r * (0.7 + 0.6 * noise(i)), rgba('#fffbe8', 0.95 * (1 - q * 0.6))); }
  if (end === 2 && t > 7) { const [a, b] = e.at(X, T * 1.02, z - 4), g = up(t, 7, 7.8); wool(c, a, b, T * 0.15 * g, '#fffdf2'); for (const q of [-1, 1]) wool(c, a + q * T * 0.2, b + T * 0.24, T * 0.08 * g, '#fffdf2'); }
  say(k, X, T * 1.2, z, end === 2 ? '?' : '…', 2.2, end === 2 ? 5 : 3.4); if (end === 0) say(k, X, T * 1.24, z, '!', 4.3, 5.8, '#c9252f'); if (end === 1) { say(k, Y, T * 1.2, z, '?', 4.5, 5.8); say(k, X, T * 1.2, z, '!', 6.1, 7.4, '#c9252f'); } if (end === 2) say(k, Y, T * 1.2, z, '♪', 7.8, 9.8);
}
function counting(k) {
  const { t, end, c, e, T, o } = k, z = 16, S = T * 0.7, X = -o * (e.full ? 0.4 : 0.45), fx = o * (e.full ? 0.36 : 0.52), fw = S * 0.8, start = o + S, gone = 1 - at(t, k.len - 0.7, k.len);
  { const [a, b] = e.at(fx, 0, z + 2), s = e.s(z); c.save(); c.globalAlpha *= Math.min(1, t * 2) * gone; for (const q of [-0.5, 0.5]) { c.fillStyle = '#8a6238'; c.fillRect(a + q * fw * 0.3 * s - 2.5, b - S * 0.62 * s, 5, S * 0.62 * s); } for (const q of [0.28, 0.52]) { c.fillStyle = '#b98a55'; c.fillRect(a - fw * 0.3 * s, b - S * q * s - 3, fw * 0.6 * s, 5); } c.restore(); }
  const sleepy = end === 1 ? 99 : 7.2, off = t > sleepy; let said = '';
  const hop = (t0, x1 = -o - S) => { const v = o * 0.55, x = start - v * (t - t0) * (e.full ? 1 : 1), near = Math.abs(x - fx) / (S * 0.75); return [Math.max(x, x1), near < 1 ? S * 0.72 * (1 - near * near) : 0, near < 1]; };
  const list = [[0.6, 1], [2.5, 2], [4.4, 3]];
  for (const [t0, n] of list) { const last = n === 3, stop = last && end === 0 ? X + T * 0.75 : last && end === 1 ? fx + S : -o - S, [x, y, over] = hop(t0, stop), there = x <= stop + 0.1 && last && end < 2; if (t < t0) continue; const cross = t0 + (start - fx) / (o * 0.55); if (t > cross) said = String(n); if (last && end === 2) { person(k, crew(k.era, 1, over ? 'cheer' : 'walk' + Math.floor(t * 9) % STEPS), x, 0, z - 2, { lift: y, tall: T * 0.96 }); { const [a, b] = e.at(x, y + T * 0.97, z - 3); wool(c, a, b, T * 0.13); wool(c, a + T * 0.16, b + T * 0.42, T * 0.13); } continue; } if (x > -o - S * 0.9) sheep(k, there ? (t > t0 + 5.6 ? 'sleep' : 'look') : over ? 'leap' : trot(t), x, y, z - 2, S, { flip: true }); }
  if (end === 1) { // the last one won't, so he shows it how
    const t1 = 8.4, x = lerp(X, fx + S * 0.1, at(t, t1, t1 + 1.8)), j = at(t, 10.2, 11), jx = lerp(fx - S * 0.9, fx + S * 0.55, j), walkTo = lerp(X, fx - S * 0.9, at(t, t1, 10.2)); void x;
    if (t < 10.2) walk(k, 0, X, fx - S * 0.9, t1, 10.2, z, { rest: 'look', look: -1, alpha: at(t, 0, 0.5) }); else person(k, crew(k.era, 0, 'cheer'), jx, 0, z, { lift: S * 0.8 * 4 * j * (1 - j), flip: true, alpha: gone }); void walkTo;
    say(k, X, T * 1.18, z, '…', 7, 8.4); say(k, fx + S, S * 1.15, z, '!', 10.9, 12.4, '#c9252f');
  } else person(k, crew(k.era, 0, off ? 'stand' : 'look'), X, 0, z, { flip: true, turn: off ? 0.16 + 0.03 * Math.sin(t * 1.6) : 0, alpha: Math.min(at(t, 0, 0.5), gone) });
  if (said && t < (end === 1 ? 7 : sleepy)) say(k, X, T * 1.18, z, said, 0, 99, '#c9252f'); if (off) { if (end === 2) say(k, X, T * 1.18, z, '?', 7.2, 8.6); say(k, X, T * 1.18, z, 'zz', end === 2 ? 8.7 : 7.4, k.len - 0.7); }
}
function grass(k) {
  const { t, end, c, e, T } = k, tr = treeAt(e, k.h), s = tr.tall * 0.085, bx = tr.x - tr.tall * 0.41, z = 8, u = e.full ? 0.74 : 0.56, stop = bx - 52 * u, from = -e.open - 90 * u, leave = [7.6, 8.6, 8.6][end], u1 = at(t, 0, 4), going = u1 < 1, back = at(t, leave, leave + 3.4);
  const x = back > 0 ? lerp(stop, from, back) : lerp(from, stop, u1), flip = back > 0, bob = going || back > 0 ? Math.abs(Math.sin(t * 5)) * 3 : 0, dip = 0.34 * (up(t, 4.1, 4.8) - up(t, 6, 6.8)) + (end === 2 && between(t, 6.8, 8.2) ? shiver(t, 0.9) : 0) + (between(t, 4.8, 6) ? 0.03 * Math.sin(t * 13) : 0), own = bx - (e.full ? 130 : 262) * u; if (end !== 1 && t > 6) moved.hide.add('boot');
  thing(k, 'camel0', x, bob, z, u, { flip, turn: flip ? -0.03 * Math.sin(t * 5) : dip + (going ? 0.03 * Math.sin(t * 5) : 0), up: 30 });
  if (between(t, 4.8, 6.4)) for (let i = 0; i < 7; i++) { const q = (t * 1.6 + i * 0.31) % 1, [a, b] = e.at(bx + (noise(i) - 0.5) * 30 * u, s * 1.8 + 30 * u * q * (1 - q) * 4, z - 4); line(c, [[a, b], [a + 5 * Math.cos(i + t * 5), b + 5 * Math.sin(i + t * 5)]], '#6fc04a', 1.8); }
  // the boot, on its nose
  const boot = (X, Y, q, r = s) => { const [a, b] = e.at(X, Y, z - 5), m = r * e.s(z); c.save(); c.translate(a, b); c.rotate(q); poly(c, [[-0.55, 0], [-0.55, 1.8], [0.45, 1.8], [0.45, 0.85], [1.05, 0.62], [1.15, 0]].map(([p, v]) => [p * m, -v * m]), fade(c, -m, 0, m, 0, '#ff7a6a', '#e2332b', '#8a0f14'), 'rgba(0,0,0,.6)', 1.2); c.fillStyle = '#1b1d22'; c.fillRect(-m * 0.62, -m * 0.2, m * 1.84, m * 0.24); c.restore(); };
  const nose = flip ? [x - 78 * u, 118 * u + bob] : [x + 78 * u, 118 * u + bob - 150 * u * Math.max(0, dip)];
  if (end === 0 && t > 6 && back < 1) { boot(nose[0] + (flip ? -6 : 6) * u, nose[1] - 6 * u, flip ? -1.9 : 1.9, s * 0.95); }
  if (end === 0) { if (t > 6.6) { const py = walk(k, 0, e.open + T, from + T * 1.6, 6.9, 11.6, z - 3, { fast: 1.6, rest: 'cheer' }); say(k, Math.min(py, e.open - T * 0.5), T * 1.16, z, '!', 7.2, 9.2, '#c9252f'); } }
  if (end === 1) { say(k, x + 60 * u, 150 * u, z, '♪', 6.2, 7.6); walk(k, 1, from, stop - 66 * u, 3.4, 6.8, z - 4, { rest: between(t, 6.9, 8.5) ? 'type0' : 'stand', look: -1, alpha: 1 - at(t, 11.4, 12) }); say(k, stop - 66 * u, T * 1.16, z, 'heart', 7.1, 8.8); }
  if (end === 2) { const f = at(t, 8, 8.9), hx = own; if (t > 6 && t < 8) boot(nose[0] + 6 * u, nose[1] - 4 * u, 1.9, s * 0.95); else if (t >= 8 && t < 8.9) boot(lerp(nose[0], hx, f), lerp(100 * u, T * 1.02, f) + T * 0.9 * 4 * f * (1 - f), 1.9 - 8 * f, s * 0.95); if (t < 11.8) { walk(k, 1, from, own, 3.6, 7, z - 4, { rest: t > 8.9 ? 'stand' : 'look', look: -1, hat: null, alpha: 1 - at(t, 11.4, 11.8) }); if (t >= 8.9) boot(hx - s * 0.2, T * 0.98, 0, s * 1.05); } say(k, own, T * 1.4, z, '!', 9, 10.6, '#c9252f'); }
  void own;
}
function visitor(k) {
  const { t, end, c, e, T, o } = k, z = 18, u = e.full ? 0.62 : 0.42, out = o + 100 * u, stop = o * 0.36, px = stop - 128 * u, pull = between(t, 4.4, 7) ? 1 : 0;
  let x = lerp(out, stop, at(t, 0.4, 4)), flip = true, p = lerp(out - 128 * u, px, at(t, 0.4, 4)), pose = t < 4 ? 'walk' + Math.floor(t * 9) % STEPS : 'reach', turn = pull ? -0.24 + 0.04 * Math.sin(t * 9) : 0, face = false, slack = t < 4 ? 6 : 0, lift = 0;
  if (end === 0) { const f = at(t, 7, 7.35); if (f > 0) { turn = -1.5 * f ** 2; slack = 20; p = px - T * 0.2 * f; } if (t > 7.6) x = lerp(stop, p + 96 * u, at(t, 7.8, 9)); if (t > 11) { x = lerp(p + 96 * u, out, at(t, 11, 13.4)); flip = false; } if (t > 10.4) turn = -1.5 * (1 - up(t, 10.4, 11)); }
  if (end === 1 && t > 7) { const q = at(t, 8.4, 12.4); p = lerp(px, -o - T, q); x = lerp(stop, -o - 110 * u, q); turn = 0; pose = q > 0 && q < 1 ? 'walk' + Math.floor(t * 12) % STEPS : 'type0'; slack = 18; face = q <= 0; }
  if (end === 2 && t > 7) { const q = at(t, 7, 11) ** 1.3; x = lerp(stop, out + 140 * u, q); p = x - 128 * u; flip = false; turn = 0.3; pose = 'reach'; face = true; puffs(k, p, z); }
  const bob = (t > 0.4 && t < 4) || (t > 7.6 && !(end === 0 && t < 11 && t > 9)) ? Math.abs(Math.sin(t * 5)) * 2.4 : 0;
  { const a = e.at(p + T * (face ? 0.2 : 0.24), T * 0.62, z), b = e.at(x + (flip ? -72 : -20) * u, (flip ? 112 : 96) * u + bob, z); c.save(); c.beginPath(); c.moveTo(...a); c.quadraticCurveTo((a[0] + b[0]) / 2, Math.max(a[1], b[1]) + slack, ...b); c.strokeStyle = '#3a2512'; c.lineWidth = 3.4; c.stroke(); c.strokeStyle = '#d9bf86'; c.lineWidth = 1.8; c.stroke(); c.restore(); }
  thing(k, 'camel1', x, bob, z + 2, u, { flip, turn: 0.02 * Math.sin(t * 5) * (bob ? 1 : 0), up: 20 }); person(k, crew(k.era, 0, pose), p, 0, z, { flip: face || end === 2 && t > 7, turn, lift });
  if (end === 1 && between(t, 7, 12.4)) { const [a, b] = e.at(p + T * (face ? 0.36 : 0.3), T * 0.62, z - 3); for (let i = 0; i < 6; i++) line(c, [[a, b], [a + (i - 2.5) * 2.4, b - 10 - 3 * noise(i)]], i % 2 ? '#7fd24e' : '#4c9a34', 2); }
  say(k, p, T * 1.18, z, '…', 5, 6.8); if (end === 0) { say(k, x - 60 * u, 150 * u, z, '?', 8.6, 9.6); hearts(k, p - T * 0.3, T * 0.5, z, 9, 10); } if (end === 1) say(k, x - 60 * u, 150 * u, z, 'heart', 7.3, 8.6); if (end === 2) say(k, p, T * 1.18, z, '!', 7.1, 8.6, '#c9252f');
}
const puffs = (k, x, z) => { for (const q of [7.1, 7.8, 8.5]) puff(k, x, 2, z - 2, q, k.T * 0.4); };

const day31 = () => ['asado', 'party', 'morning'].includes(day.part);
export const EVENTS = [
  { name: 'mistletoe', label: 'Mistletoe', floor: 'hangar', when: () => pieces('mistletoe') && day.part !== 'morning', ends: [11.8, 14.6, 15.6], play: mistletoe, day: '-12-25' },
  { name: 'present', label: 'Shaking a present', floor: 'hangar', when: () => pieces('presents'), ends: [10.2, 12.4, 11], play: shake, day: '-12-25' },
  { name: 'reindeer', label: 'Feeding the reindeer', floor: 'roof', when: () => pieces('sleigh'), ends: [11.6, 13.8, 12.2], play: reindeer, day: '-12-25' },
  { name: 'salute', label: 'Saluting the officer', floor: 'deck', when: () => pieces('toys') && !pieces('lucky'), ends: [11.6, 13, 13.4], play: salute, day: '-12-25' },
  { name: 'hat', label: 'The hat thief', floor: 'hangar', when: () => day.part === 'party' || pieces('flock') && !pieces('crown'), ends: [10.6, 10.6, 12], play: hatThief, day: '-01-03' },
  { name: 'cork', label: 'The cork', floor: 'deck', when: () => pieces('lucky') && day.part !== 'morning' && !pieces('crown'), ends: [9.6, 9, 11.4], play: cork, day: '-01-03' },
  { name: 'counting', label: 'Counting sheep', floor: 'deck', when: () => pieces('year') && !day31() && !pieces('crown'), ends: [13, 13, 12.4], play: counting, day: '-01-03' },
  { name: 'grass', label: 'The wrong boot', floor: 'hangar', when: () => pieces('boots'), ends: [11.8, 12, 12], play: grass, day: '-01-05' },
  { name: 'visitor', label: 'A camel on the deck', floor: 'deck', when: () => pieces('crown'), ends: [13.4, 12.6, 11.2], play: visitor, day: '-01-06' },
];

// ---------- when ----------
const asked = /[?&]event=([a-z]+)(?::(\d))?(?:@([\d.]+))?/.exec(location.search), last = new Map();
let on = null, due = performance.now() + 14000 + Math.random() * 16000, lately = '', want = null;
export const playing = name => on?.event.name === name;
function begin(event, end) { calm(); if (end === undefined) { const n = event.ends.length, was = last.get(event.name); end = was === undefined ? Math.floor(Math.random() * n) : (was + 1 + Math.floor(Math.random() * (n - 1))) % n; } last.set(event.name, end); lately = event.name; on = { event, end, t: 0, seen: performance.now(), at: performance.now() }; }
function finish() { on = null; calm(); due = performance.now() + 50000 + Math.random() * 90000; }
// Plays one now, from the preview bar: scrolls to its floor and goes through its endings in order.
export function trigger(name) {
  const event = EVENTS.find(q => q.name === name), f = event && allFloors().find(q => q.name === event.floor); if (!f || !event.when()) return false;
  scrollTo({ top: f.top + f.e.fy - innerHeight * (f.e.full ? 0.86 : 0.74), behavior: 'smooth' }); want = { event, end: last.has(name) ? (last.get(name) + 1) % event.ends.length : 0, from: performance.now() + 700 }; on = null; calm(); return true;
}
// A room calls this where its foreground is drawn.
export function events(c, e, floor, h) {
  const now = performance.now();
  if (e.robot) return; if (e.still) { if (on) { on = null; calm(); } return; }
  if (on && now - on.seen > 5000) finish();
  if (asked && !asked.used && allFloors().length) { const event = EVENTS.find(q => q.name === asked[1]); if (event?.when()) { if (event.floor === floor) { asked.used = true; begin(event, asked[2] ? +asked[2] : undefined); } } }
  if (want && want.event.floor === floor && now > want.from) { begin(want.event, want.end); want = null; }
  if (!on && !want && now > due) { // the floor's front has to be in the window, clear of the bar at the bottom of a phone
    const ground = e.f.top + e.fy - scrollY; if (ground > innerHeight * 0.3 && ground < innerHeight - (e.full ? 20 : 104)) { const list = EVENTS.filter(q => q.floor === floor && q.when()), fresh = list.filter(q => q.name !== lately); if (list.length) begin((fresh.length ? fresh : list)[Math.floor(Math.random() * (fresh.length || list.length))]); }
  }
  if (!on || on.event.floor !== floor) return;
  on.t = asked?.[3] && asked.used ? +asked[3] : on.t + Math.min(0.1, (now - on.at) / 1000); on.at = on.seen = now; const len = on.event.ends[on.end]; if (on.t >= len) { finish(); return; }
  try { calm(); c.save(); on.event.play({ c, e, h, t: on.t, end: on.end, len, o: e.open, full: e.full, era: e.state.era, stage: e.state.stage ?? 0, T: floor === 'roof' ? (e.full ? 66 : 46) : floor === 'deck' ? (e.full ? 78 : 58) : e.full ? 88 : 74 }); } catch (error) { console.error(error); finish(); } finally { c.restore(); }
}
