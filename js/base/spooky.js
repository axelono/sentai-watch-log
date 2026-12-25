// Halloween, all of October: the base dressed the way Axel likes it most, badly built and far too much of it. Everything is
// a prop the crew bought or made, and what it is made of follows the stage of the base (spooky-cut.js has the painted
// figures, spooky-cells.js the modelled props and the skeleton). festive.js fetches this file on those days only and calls
// the room functions at the end. What moves is slow, or starts with a tap; Pause motion holds all of it.
import { K, clamp, lerp, noise, tau, frac, rgba, light, deep, fade, line, poly, disc, glow, allFloors, refresh } from './engine.js';
import { sheet, blot, plateFont, flatFont, planks, rivet } from './props.js';
import { SPOOK, SPOOKS, BONE, BONE_SCALE, BONES, JOINT } from './spooky-cells.js';
import { FIGURES, part, foot, tag, stuff, lantern, lampKind } from './spooky-cut.js';
import { strung } from './decor.js';
import { spot, LINES } from './taps.js';
import { now } from './day.js';
import { moved } from './events.js';
import { settle } from './puppet.js';
import { angler } from './spooky-events.js';

// Orange and violet and nothing else; lamp draws the little lantern that takes a bulb's place on the key's ride.
export const HUES = Object.assign(['#ff8a1e', '#9a5cff', '#ff6a12', '#b47bff', '#ffa63d'], { lamp(c, x, y, r, i, make) { lantern(c, x, y, r, lampKind(i), make, false); lantern(c, x, y, r, lampKind(i), make, true); } });
const makeOf = e => e.state.stage ?? 0, order = new Map(SPOOKS.map(([name, size], i) => [name, { i, size }])), bone = new Map(BONES.map((b, i) => [b, i]));
for (const name of ['spooky-props', 'spooky-bones']) sheet(name);
Object.assign(LINES, {
  skeleton: ['The mechanical skeleton', 'Its motor comes from a washing machine, so it only knows three steps and the spin cycle.'],
  ghost: ['The wooden ghost', 'One eye is higher than the other because we ran out of paint halfway through. Now he looks surprised.'],
  kasa: ['The umbrella with one eye', 'It’s a kasa-obake. In Japan’s old stories, an umbrella nobody uses for a hundred years wakes up and hops around on one leg.'],
  chochin: ['The lantern with a tongue', 'It’s a chochin-obake, an old paper lantern that came alive. It mostly sticks its tongue out at people.'],
  lobizon: ['The Lobizón', 'In Argentina the seventh son turns into a Lobizón on Friday nights. Ours has work on Fridays, so he brought a poncho.'],
  hand: ['The hand in the toolbox', 'It keeps taking the 10 millimetre socket. We bought it as a joke and now it has a locker.'],
  cauldron: ['The cauldron', 'It’s mate for the whole crew. Whoever finishes it has to heat the water again.'],
  tools: ['Tools with eyes', 'In Japan, things that get thrown away too soon come back as tsukumogami. We glued eyes on ours, so nobody throws them away.'],
  pumpkins: ['The pumpkins', 'We carved every one with a plasma cutter. The first eleven are soup.'],
  inflatable: ['The giant pumpkin', 'It has a small leak nobody can find, so somebody pumps it up again every half a minute.'],
  moon: ['Our own full moon', 'The real one is only full a few nights a month. Ours is full the whole of October.'],
  luzmala: ['The Luz Mala', 'In the Argentine countryside, a light floating over the field at night is the Luz Mala. This one is a bulb on a fishing rod.'],
  leaves: ['Falling leaves', 'In October it’s spring in Argentina, so these are paper. Somebody goes up and throws them.'],
  broom: ['The broom', 'Parked, inspected and insured. It passed on the second try, because of the lights.'],
  graves: ['The little graveyard', 'Here lie the 10 millimetre socket, a battery that was fine yesterday, and somebody’s lunch.'],
  spider: ['The spider', 'Eight exhaust pipes and two hubcaps. She’s called Marta and she’s very well behaved.'],
  sheet: ['The robot’s costume', 'It took fourteen bedsheets and it still only reaches his chest. He thinks nobody can tell it’s him.'],
  'sheet waiting': ['The robot’s costume', 'The robot has no head yet, so his costume is hanging there. We cut the eye holes twice.'],
  face: ['The face on the vault', 'A vault with a face gets fewer visitors. The two strips are ofuda, paper charms from Japan, to keep anything else out.'],
});

// ---------- the pieces ----------
export function spook(c, name, x, y, u, { flip = false, turn = 0, up = 0, sx = 1, sy = 1, cut = 0 } = {}) {
  const s = sheet('spooky-props'), p = order.get(name); if (!s.ok || !p) return; const w = p.size * u, h = w * SPOOK.h / SPOOK.w, base = w * SPOOK.foot / SPOOK.w, k = 1 - cut;
  c.save(); c.translate(x, y); if (turn) { c.translate(0, -up * u); c.rotate(turn); c.translate(0, up * u); } c.scale(flip ? -sx : sx, sy); c.drawImage(s.pic, p.i % SPOOK.cols * SPOOK.w, Math.floor(p.i / SPOOK.cols) * SPOOK.h, SPOOK.w, SPOOK.h * k, -w / 2, base - h, w, h * k); c.restore();
}
export function put(c, e, name, x, y, z, u, { shade = 0.45, ...o } = {}) {
  const p = order.get(name), k = e.s(z), X = e.X(x, z); if (X + p.size * u * k < -e.W / 2 || X - p.size * u * k > e.W / 2) return;
  if (shade) blot(c, e, x, y, z, p.size * u * 0.36, shade); spook(c, name, X, e.Y(y, z), u * k, o);
}
const pumpkinOf = (e, i) => 'ab'[i % 2] + [0, 1, 1, 2, 2][makeOf(e)];
// Pumpkins with a light that breathes. list: [x, z, u, which, flip]; far to near.
function pumpkins(c, e, list, y = 0) {
  for (const [x, z, u, i, flip] of [...list].sort((a, b) => b[1] - a[1])) { put(c, e, pumpkinOf(e, i), x, y, z, u, { flip }); const [X, Y] = e.at(x, y + 32 * u, z); c.save(); c.globalCompositeOperation = 'lighter'; glow(c, X, Y, 62 * u * e.s(z), '#ff8a1e', e.still ? 0.24 : 0.24 + 0.07 * Math.sin(e.t * 1.7 + x)); c.restore(); }
}
// A figure on its stand. id keeps its pictures apart; h is its height in the room; hang: how far up the cord goes.
const SWING = [0.4, 0.75, 1, 0.8, 1.35];
export function figure(c, e, id, who, x, z, h, { y = 0, flip = false, hang = 0, tap = who, blinks = false, lift = 0, tilt = 0 } = {}) {
  const f = FIGURES[who], make = makeOf(e), k = h / 100, s = e.s(z), X = e.X(x, z), Y = e.Y(y, z), t = e.still ? 0 : e.t, n = x * 0.037 + z * 0.011, wide = f.wide * k * s;
  if (X + wide < -e.W / 2 || X - wide > e.W / 2 || Y - h * 1.2 * s > e.view[1] || Y + 10 < e.view[0]) return;
  const q = Math.min(3, k * s * e.dpr), W = f.wide + 24, pic = (name, w, H, ox, oy, paint) => e.keep(`cut ${who} ${make} ${name} ${Math.round(q * 40)}${hang ? 'h' : ''}`, () => { const p = document.createElement('canvas'); p.width = Math.ceil(w * q); p.height = Math.ceil(H * q); const g = p.getContext('2d'); g.lineCap = g.lineJoin = 'round'; g.scale(q, q); g.translate(ox, oy); paint(g); return p; });
  const crooked = make === 0 ? (noise(n * 7) - 0.5) * 0.16 + 0.03 : 0, rock = [0.012 * Math.sin(t * 0.9 + n), 0.02 * Math.sin(t * 1.5 + n), 0.05 * Math.sin(t * 1.25 + n), 0.015 * Math.sin(t * 0.7 + n), 0.034 * Math.sin(t * 1.05 + n)][make], up = make === 3 && !hang ? 3 + 2 * Math.sin(t * 0.8 + n) : 0;
  if (!hang) blot(c, e, x, y, z, f.wide * k * 0.42, 0.45 / (1 + lift * 0.03));
  c.save(); c.translate(X, Y - lift * s); if (tilt) c.rotate(tilt); if (flip) c.scale(-1, 1); c.scale(k * s, k * s);
  if (hang) { line(c, [[0, -104], [0, -104 - hang / k]], 'rgba(20,16,20,.9)', 1.2 / (k * s)); c.translate(0, -104 - hang / k); c.rotate(rock * 1.6); c.translate(0, 104 + hang / k); } else c.drawImage(pic('foot', W, 118, W / 2, 104, g => foot(g, who, make, hang)), -W / 2, -104, W, 118);
  c.rotate(crooked + (hang ? 0 : rock)); if (make === 3) c.globalAlpha *= 0.9; c.translate(0, -up);
  const arm = name => { const p = f.parts[name]; if (!p) return; const a = p.rest + SWING[make] * (name === 'tongue' ? 0.13 * Math.sin(t * 1.9 + n) : (name === 'armL' ? 1 : -1) * (0.16 * Math.sin(t * 1.35 + n) + (make === 4 ? 0.1 * Math.sin(t * 2.9) : 0))); c.save(); c.translate(...p.at); c.rotate(a); c.drawImage(pic(name, 84, 84, 42, 42, g => part(g, who, name, make)), -42, -42, 84, 84); c.restore(); };
  arm('armL'); arm('armR'); c.drawImage(pic('body', W, 124, W / 2, 116, g => f.paint(g, make)), -W / 2, -116, W, 124); arm('tongue');
  // now and then an eye shuts for a moment, and nobody in the base has ever seen it
  const wink = blinks && !e.still ? (e.t + 14) % 23 : 9; if (f.shut && (wink < 0.24 || (wink > 0.42 && wink < 0.6))) c.drawImage(pic('shut', W, 124, W / 2, 116, g => f.shut(g)), -W / 2, -116, W, 124);
  if (make === 2 || make === 4) { c.save(); c.translate(f.wide * 0.3, -24); c.rotate(0.12 * Math.sin(t * 1.7 + n)); c.drawImage(pic('tag', 24, 24, 12, 2, g => tag(g, make)), -12, -2, 24, 24); c.restore(); }
  c.restore(); if (tap) spot(e, tap, x, y + (hang ? 52 * k : h * 0.52), z, f.wide * k * 0.8, h * 0.95);
}

// ---------- the skeleton ----------
// One picture of it: (x, y) the ground under it, u pixels to a unit (it is 185 tall). Turns are in radians and swing
// outward with +; short makes a leg look bent towards us, turn is the skull going round.
export function bones(c, make, x, y, u, p) {
  const s = sheet('spooky-bones'); if (!s.ok) return; const k = u / BONE_SCALE, o = q => p[q] ?? 0;
  const bit = (name, X, Y, a, sx = 1, sy = 1) => { const [jx, jy] = JOINT[name]; c.save(); c.translate(X * u, Y * u); c.rotate(a); c.scale(sx, sy); c.drawImage(s.pic, bone.get(name) * BONE, make * BONE, BONE, BONE, -jx * k, -jy * k, BONE * k, BONE * k); c.restore(); };
  const legs = [-1, 1].map(q => { const n = q < 0 ? 'L' : 'R', a = -q * o('thigh' + n), b = a + q * o('shin' + n), short = 1 - o('short' + n), kx = q * 12 - Math.sin(a) * 42 * short, ky = 6 + Math.cos(a) * 42 * short; return { q, a, b, short, kx, ky, low: ky + (Math.cos(b) * 46 + 1) * short }; }), hy = -Math.max(...legs.map(l => l.low)) - o('y'), hx = o('x');
  c.save(); c.translate(x, y); const tilt = o('hips');
  for (const l of legs) { bit('thigh', hx + l.q * 12, hy + 6, l.a, l.q, l.short); bit('shin', hx + l.kx, hy + l.ky, l.b, l.q, l.short); }
  const ch = tilt + o('chest'), tx = hx + Math.sin(tilt) * 9, ty = hy - 9, on = (w, h) => [tx + Math.cos(ch) * w + Math.sin(ch) * h, ty + Math.sin(ch) * w - Math.cos(ch) * h]; bit('hips', hx, hy, tilt); bit('ribs', tx, ty, ch);
  const [nx, ny] = on(0, 59), hd = ch + o('head'), face = Math.cos(o('turn')); c.save(); c.translate(nx * u, ny * u); c.rotate(hd); c.scale(Math.abs(face) < 0.16 ? 0.16 * Math.sign(face || 1) : face, 1); c.translate(-nx * u, -ny * u); bit('jaw', nx, ny + 6 + 5 * o('jaw') - 11, 0); bit('skull', nx, ny - 2, 0); c.restore();
  for (const q of [-1, 1]) { const n = q < 0 ? 'L' : 'R', a = ch - q * o('arm' + n), b = a - q * o('fore' + n), [X, Y] = on(q * 22, 50); bit('arm', X, Y, a, q); bit('fore', X - Math.sin(a) * 29, Y + Math.cos(a) * 29, b, q); }
  c.restore();
}
const idle = t => ({ arms: 0, armL: 0.2 + 0.05 * Math.sin(t * 1.2), armR: 0.2 + 0.05 * Math.sin(t * 1.2 + 1), foreL: 0.24, foreR: 0.24 + 0.1 * Math.sin(t * 0.8), chest: 0.03 * Math.sin(t * 0.9), head: 0.07 * Math.sin(t * 0.9 - 0.7), thighL: 0.05, thighR: 0.05, x: 1.6 * Math.sin(t * 0.9) });
// Three steps and the spin cycle, two seconds to each: b counts beats.
const STEPS = [
  b => { const w = Math.sin(b * Math.PI), v = Math.abs(w); return { x: 9 * w, hips: 0.1 * w, chest: -0.16 * w, head: 0.2 * w, armL: 1.45 + 0.2 * w, foreL: 1.5 * (w > 0 ? 1 : -1) * v ** 0.4, armR: 1.45 - 0.2 * w, foreR: 1.5 * (w > 0 ? -1 : 1) * v ** 0.4, thighL: 0.34, shinL: 0.3, thighR: 0.34, shinR: 0.3, shortL: 0.16 * (1 - v), shortR: 0.16 * (1 - v) }; },
  b => { const w = Math.sin(b * Math.PI), l = Math.max(0, w), r = Math.max(0, -w); return { x: -7 * w, y: 9 * Math.abs(w), hips: -0.08 * w, chest: 0.1 * w, head: -0.14 * w, thighL: 0.16 + 0.75 * l, shinL: 0.8 * l, shortL: 0.3 * l, thighR: 0.16 + 0.75 * r, shinR: 0.8 * r, shortR: 0.3 * r, armL: 0.5 + 2 * r, foreL: 0.5, armR: 0.5 + 2 * l, foreR: 0.5 }; },
  b => { const w = Math.sin(b * Math.PI), up = w > 0; return { x: 7 * w, hips: 0.12 * w, chest: 0.06 * w, head: 0.24 * w, armL: up ? 2.5 : 0.95, foreL: up ? 0.1 : -1.9, armR: up ? 0.95 : 2.5, foreR: up ? -1.9 : 0.1, thighL: 0.3, thighR: 0.3, shinL: 0.24, shinR: 0.24, shortL: 0.12 * Math.max(0, w), shortR: 0.12 * Math.max(0, -w) }; },
  b => ({ x: 1.2 * Math.sin(b * 19), y: 1.5 * Math.abs(Math.sin(b * 23)), turn: b * Math.PI, armL: 1.5 + 0.1 * Math.sin(b * 21), armR: 1.5 - 0.1 * Math.sin(b * 21), foreL: 1.45, foreR: 1.45, thighL: 0.3, thighR: 0.3, shinL: 0.28, shinR: 0.28, chest: 0.03 * Math.sin(b * 17) }),
];
export const DANCE = 9.6; // seconds of a whole turn
export function danceAt(t, total = DANCE) {
  const keys = ['x', 'y', 'hips', 'chest', 'head', 'turn', 'armL', 'foreL', 'armR', 'foreR', 'thighL', 'shinL', 'shortL', 'thighR', 'shinR', 'shortR'], b = t / 0.6, n = 4, i = Math.min(STEPS.length - 1, Math.floor(b / n)), q = b - i * n, rest = idle(t), a = i ? STEPS[i - 1](n + Math.min(q, 0.5)) : rest, z = STEPS[i](Math.min(q, 4)), u = settle(clamp(q / 0.5, 0, 1)), out = settle(clamp((total - t) / 0.5, 0, 1)), o = {};
  for (const k of keys) o[k] = lerp(rest[k] ?? 0, k === 'turn' ? z[k] ?? 0 : lerp(a[k] ?? 0, z[k] ?? 0, u), out); o.jaw = 0.5 + 0.5 * Math.sin(b * tau); return o;
}
let wound = -99; // when somebody last set it going
export const windUp = t => { wound = t; };
export const dancing = t => t - wound < DANCE ? t - wound : (t + 4) % 47 < DANCE ? (t + 4) % 47 : -1;
const note = (c, x, y, s, a, text, col) => { c.save(); c.globalAlpha *= a; c.translate(x, y); c.font = plateFont(s); c.textAlign = 'center'; c.lineWidth = s * 0.16; c.strokeStyle = '#1b1020'; c.lineJoin = 'round'; c.strokeText(text, 0, 0); c.fillStyle = col; c.fillText(text, 0, 0); c.restore(); };
export function skeleton(c, e, x, z, h, { at, y = 0 } = {}) {
  const make = makeOf(e), u = h / 185, s = e.s(z), t = at ?? (e.still ? -1 : dancing(e.t)), on = t >= 0, w = h * 0.36, box = h * 0.13, hat = e.state.stage > 1 ? 1 : 0;
  blot(c, e, x, y, z, w * 1.05, 0.5);
  e.layer(c, 'motor', z + 2, [x - w * 1.2, y - 5, x + w * 1.5, y + h * 0.72], g => {
    g.translate(0, -y); const pole = ['#8a6238', '#8a8c7e', '#c9d3dc', '#7fb4e6', '#d8b24a'][make], top = -h * 0.68; line(g, [[x, -box], [x, top]], '#17120f', h * 0.03); line(g, [[x - 0.6, -box], [x - 0.6, top]], pole, h * 0.016);
    if (make === 0) { planks(g, x - w, -box, 2 * w, box, 2, '#c08f58', 5); g.font = plateFont(box * 0.72); g.textAlign = 'center'; g.fillStyle = '#7a1f14'; g.fillText('DANCE', x - w * 0.1, -box * 0.28); } else { const col = [0, '#6b6f62', '#f4f6f8', '#33457a', '#2a2f36'][make]; g.fillStyle = fade(g, 0, -box, 0, 0, light(col, 0.35), col, deep(col, 0.4)); g.beginPath(); g.roundRect(x - w, -box, 2 * w, box, make === 1 ? 1 : box * 0.22); g.fill(); g.strokeStyle = deep(col, 0.55); g.lineWidth = 1; g.stroke(); if (make === 1) for (const q of [-0.92, 0.92]) for (const v of [0.24, 0.76]) rivet(g, x + q * w, -box * v, 1.5, '#a9ada3'); g.font = plateFont(box * 0.66); g.textAlign = 'center'; g.fillStyle = ['', '#ffb347', '#ff7a2a', '#8ff0ff', '#ffd76a'][make]; g.fillText('DANCE', x, -box * 0.27); }
  });
  // the crank, or later the lamp that says it is running
  { const [X, Y] = e.at(x + w, y + box * 0.55, z), r = box * 0.55 * s; if (make < 2) { const a = on ? t * 7 : 0.7; line(c, [[X, Y], [X + r * 0.5, Y]], '#4c4e49', r * 0.3); line(c, [[X + r * 0.5, Y], [X + r * 0.5 + 2, Y + Math.cos(a) * r]], '#8a8c7e', r * 0.3); disc(c, X + r * 0.5 + 3, Y + Math.cos(a) * r, r * 0.26, '#c8302a'); } else for (let i = 0; i < 3; i++) { const col = HUES[i], [p, q] = e.at(x + (i - 1) * w * 0.36 + w * 0.5, y + box * 0.84, z); disc(c, p, q, r * 0.16, on && Math.floor(t * 1.67) % 3 === i ? light(col, 0.4) : deep(col, 0.4)); } }
  const pose = on ? danceAt(t) : idle(e.still ? 1 : e.t), [X, Y] = e.at(x, y + box, z); if (make === 3) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, X, Y - h * 0.5 * s, h * 0.5 * s, '#7fe6ff', 0.4); c.restore(); } bones(c, make, X, Y, u * s, pose);
  if (on) for (let i = 0; i < 4; i++) { const q = frac(t / 2.4 + i / 4), side = i % 2 ? 1 : -1; if (t < q * 2.4) continue; note(c, X + side * h * s * (0.3 + 0.1 * Math.sin(q * 7 + i)), Y - h * s * (0.62 + 0.42 * q), h * 0.13 * s, Math.min(1, q * 6, (1 - q) * 3) * clamp((DANCE - t) * 2, 0, 1), i % 3 ? '♪' : '♫', HUES[i]); }
  spot(e, 'skeleton', x, y + h * 0.62, z, h * 0.5, h * 1.2, { now: () => windUp(e.t) });
}

// ---------- the hand, the cauldron, the tools ----------
let grabbed = -99;
export const grab = t => { grabbed = t; };
export function handBox(c, e, x, z, u) {
  const s = e.s(z), X = e.X(x, z), Y = e.Y(0, z), t = e.still ? 99 : e.t - grabbed, peek = e.still ? 0.34 : 0.3 + 0.12 * Math.sin(e.t * 0.9) + 0.05 * Math.sin(e.t * 2.3), q = t < 3.2 ? t : -1;
  // up it shoots, snaps shut twice, and slides back
  const high = q < 0 ? peek : lerp(peek, 1, settle(clamp(q / 0.3, 0, 1))) * (1 - settle(clamp((q - 2.5) / 0.6, 0, 1))) + peek * settle(clamp((q - 2.5) / 0.6, 0, 1)), shut = q > 0.42 && q < 0.72 || q > 1.0 && q < 1.3 || q > 1.65 && q < 2.7, sway = q < 0 ? 0.08 * Math.sin((e.still ? 0 : e.t) * 1.3) : 0.2 * Math.sin(q * 9) * (1 - clamp(q / 2.6, 0, 1));
  blot(c, e, x, 0, z, 56 * u, 0.5); const w = 130 * u * s; spook(c, 'box', X, Y, u * s);
  c.save(); c.beginPath(); c.rect(X - w, Y - 300 * u * s, 2 * w, 267 * u * s); c.clip(); spook(c, shut ? 'fist' : 'hand', X, Y + lerp(46, -22, high) * u * s, u * s, { turn: sway }); c.restore();
  spot(e, 'hand', x, 46 * u, z, 92 * u, 96 * u, { now: () => grab(e.t) });
}
export function cauldron(c, e, x, z, u, tap = true) {
  put(c, e, 'cauldron', x, 0, z, u); const s = e.s(z) * u, [X, Y] = e.at(x, 60 * u, z);
  if (!e.still) for (let i = 0; i < 5; i++) { const q = frac(e.t * 0.34 + i * 0.2), a = noise(i * 7 + Math.floor(e.t * 0.34 + i * 0.2)) - 0.5; if (q < 0.4) { const r = (2 + 9 * q) * s; disc(c, X + a * 48 * s, Y - 2 * s, r, '#9cc455'); disc(c, X + a * 48 * s - r * 0.3, Y - 2 * s - r * 0.35, r * 0.3, '#eaf6c0'); } glow(c, X + a * 40 * s + 6 * s * Math.sin(q * 5 + i), Y - (8 + 58 * q) * s, (8 + 14 * q) * s, '#cfe8b8', 0.3 * (1 - q)); }
  if (tap) spot(e, 'cauldron', x, 44 * u, z, 92 * u, 88 * u);
}
// A board of tools with glued-on eyes. The pupils roll, as they do.
const TOOLS = [
  [-36, g => { line(g, [[0, 26], [0, -10]], '#1c2126', 9); line(g, [[0, 26], [0, -10]], '#aab4bd', 6); disc(g, 0, -18, 13, '#1c2126'); disc(g, 0, -18, 11.4, fade(g, -11, -29, 11, -7, '#dfe7ec', '#7f8b95')); poly(g, [[-5, -34], [5, -34], [4, -21], [-4, -21]], '#5b4a3a'); disc(g, 0, 27, 6.4, '#1c2126'); disc(g, 0, 27, 5, '#aab4bd'); disc(g, 0, 27, 2.6, '#5b4a3a'); }, -13, 6],
  [-6, g => { line(g, [[0, 32], [0, -8]], '#3a2410', 9); line(g, [[0, 32], [0, -8]], '#c98a4a', 6); g.beginPath(); g.moveTo(-17, -30); g.lineTo(9, -30); g.quadraticCurveTo(18, -29, 21, -18); g.lineTo(8, -20); g.lineTo(8, -10); g.lineTo(-17, -10); g.closePath(); g.fillStyle = fade(g, 0, -30, 0, -10, '#c6ced6', '#6b7681'); g.fill(); g.strokeStyle = '#1c2126'; g.lineWidth = 1.6; g.stroke(); }, -20, 6],
  [32, g => { for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 2, -6); g.quadraticCurveTo(s * 15, 6, s * 9, 32); g.strokeStyle = '#3a0d0a'; g.lineWidth = 9; g.stroke(); g.strokeStyle = '#d8392f'; g.lineWidth = 6; g.stroke(); poly(g, [[0, -8], [s * 9, -14], [s * 7, -24], [s * 1.4, -36], [s * 0.8, -20]], fade(g, 0, -36, 0, -8, '#dfe7ec', '#7f8b95'), '#1c2126', 1.4); } disc(g, 0, -8, 4, '#59636c'); }, -17, 4.8],
];
export function eyed(c, e, x, y, z, w) {
  const k = w / 118, make = makeOf(e); e.layer(c, 'eyed', z, [x - w * 0.54, y - w * 0.36, x + w * 0.54, y + w * 0.42], g => { g.translate(x, -y); g.scale(k, k); const col = ['#7a5230', '#4d5347', '#33475a', '#2b3863', '#dfe6ea'][make]; g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(-57, -42, 118, 84); if (make) { g.fillStyle = fade(g, 0, -44, 0, 40, light(col, 0.2), col); g.fillRect(-59, -44, 118, 84); g.strokeStyle = deep(col, 0.5); g.lineWidth = 2; g.strokeRect(-59, -44, 118, 84); } else planks(g, -59, -44, 118, 84, 4, col, 3, true); for (let i = 0; i < 40; i++) disc(g, -52 + (i % 10) * 11.6, -37 + Math.floor(i / 10) * 22, 1, 'rgba(0,0,0,.35)'); for (const [X, draw] of TOOLS) { g.save(); g.translate(X, 0); draw(g); g.restore(); } });
  const s = e.s(z) * k, t = e.still ? 0 : e.t; for (const [i, [X, , ey, r]] of TOOLS.entries()) for (const q of [-1, 1]) { const [a, b] = e.at(x + (X + q * r * 1.02) * k, y - ey * k, z), R = r * s * (q < 0 ? 1.08 : 0.94), roll = t * 0.9 + i * 2 + Math.sin(t * 1.7 + i * 3) * 1.4 + q * 0.4; disc(c, a, b + 0.6, R * 1.12, 'rgba(0,0,0,.5)'); disc(c, a, b, R, '#ffffff'); disc(c, a + Math.cos(roll) * R * 0.38, b + Math.abs(Math.sin(roll)) * R * 0.42, R * 0.5, '#14161c'); }
  spot(e, 'tools', x, y, z, w, w * 0.72);
}

// ---------- strings, webs, graves, leaves, fog ----------
const bat = (g, r, col = '#1a1222') => { g.beginPath(); g.moveTo(0, r * 0.7); for (const s of [1, -1]) { const p = [[0.24, 0.55], [0.2, 1.0], [0.62, 0.86], [0.8, 1.24], [1.24, 0.96], [1.5, 1.34], [2, 0.7], [1.5, 0.34], [0.9, 0.42], [0.3, 0.66]]; for (const [x, y] of s > 0 ? p : [...p].reverse()) g.lineTo(s * x * r, y * r); } g.closePath(); g.fillStyle = col; g.fill(); g.strokeStyle = 'rgba(190,150,255,.5)'; g.lineWidth = Math.max(0.6, r * 0.05); g.stroke(); poly(g, [[-r * 0.3, r * 0.6], [-r * 0.26, r * 0.16], [-r * 0.06, r * 0.42], [r * 0.06, r * 0.42], [r * 0.26, r * 0.16], [r * 0.3, r * 0.6]], col); for (const s of [-1, 1]) disc(g, s * r * 0.13, r * 0.62, r * 0.075, '#ffcf4a'); };
const HANG = {
  bat: (g, r) => bat(g, r * 1.05), pump(g, r) { K.glow(g, 0, r * 1.3, r * 2, '#ff8a1e', 0.5); for (const [x, w] of [[-0.62, 0.62], [0.62, 0.62], [-0.3, 0.68], [0.3, 0.68], [0, 0.52]]) { g.beginPath(); g.ellipse(x * r, r * 1.3, r * w, r, 0, 0, tau); g.fillStyle = fade(g, (x - w) * r, 0, (x + w) * r, 0, '#ffb24a', '#ff8a1e', '#b9500c'); g.fill(); } g.fillStyle = '#4f7a34'; g.fillRect(-r * 0.14, r * 0.06, r * 0.28, r * 0.36); for (const s of [-1, 1]) poly(g, [[s * r * 0.7, r * 0.92], [s * r * 0.2, r * 1.2], [s * r * 0.62, r * 1.34]], '#fff0a0', '#7a2c06', 0.7); poly(g, [[-0.75, 1.55], [-0.4, 1.66], [-0.2, 1.52], [0, 1.68], [0.2, 1.52], [0.4, 1.66], [0.75, 1.55], [0.3, 2.02], [-0.3, 2.02]].map(([x, y]) => [x * r, y * r]), '#fff0a0', '#7a2c06', 0.7); },
  boo(g, r) { poly(g, [[-0.85, 2.5], [-0.8, 0.9], [-0.45, 0.25], [0.1, 0.08], [0.6, 0.4], [0.82, 1.1], [0.9, 2.4], [0.5, 2.1], [0.2, 2.6], [-0.15, 2.15], [-0.5, 2.6]].map(([x, y]) => [x * r, y * r]), fade(g, -r, 0, r, 0, '#ffffff', '#efeadb', '#b9b0c8'), '#5a5068', Math.max(0.7, r * 0.05)); for (const s of [-0.25, 0.28]) { g.beginPath(); g.ellipse(s * r, r * 0.95, r * 0.13, r * 0.22, 0, 0, tau); g.fillStyle = '#241a1c'; g.fill(); } disc(g, 0, r * 1.4, r * 0.12, '#241a1c'); },
};
export const dangle = (c, e, name, list) => strung(c, e, name, list.map(([kind, ...q]) => [HANG[kind], ...q]));
export function web(g, x, y, r, a0, a1, col = 'rgba(236,232,248,.75)') { const n = 6, w = Math.max(0.6, r * 0.011); for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); line(g, [[x, y], [x + Math.cos(a) * r * (0.86 + 0.2 * noise(i * 3 + r)), y + Math.sin(a) * r * (0.86 + 0.2 * noise(i * 3 + r))]], col, w); } g.strokeStyle = col; g.lineWidth = w; for (let q = 1; q < 6; q++) { g.beginPath(); for (let i = 0; i < n; i++) { const a = lerp(a0, a1, i / n), b = lerp(a0, a1, (i + 1) / n), m = (a + b) / 2, d = r * q / 6 * (1 + 0.06 * (noise(i + q * 5) - 0.5)); if (!i) g.moveTo(x + Math.cos(a) * d, y + Math.sin(a) * d); g.quadraticCurveTo(x + Math.cos(m) * d * 0.84, y + Math.sin(m) * d * 0.84, x + Math.cos(b) * d, y + Math.sin(b) * d); } g.stroke(); } }
const corners = (c, e, name, z, top, r, half = e.open) => { for (const s of [-1, 1]) e.layer(c, name + s, z, [s < 0 ? -half : half - r, top - r, s < 0 ? -half + r : half, top], g => web(g, s * half, -top, r, s < 0 ? 0 : Math.PI / 2, s < 0 ? Math.PI / 2 : Math.PI)); };
// Marta comes down on her thread, has a look and goes back up.
export function spiderling(c, e, x, z, top, low, u) { const t = e.still ? 9 : e.t, q = (t + x) % 31 / 31, d = q < 0.24 ? settle(q / 0.24) : q < 0.6 ? 1 : 1 - clamp((q - 0.6) / 0.34, 0, 1) ** 1.4, y = lerp(top - 30 * u, low, d), [X, Y] = e.at(x, y, z), s = e.s(z) * u; line(c, [[X, e.Y(top, z)], [X, Y - 80 * s]], 'rgba(240,236,250,.7)', 1); spook(c, 'spider', X, Y, s, { turn: 0.06 * Math.sin(t * 1.4), up: 90 }); spot(e, 'spider', x, y + 48 * u, z, 130 * u, 90 * u); }
const STONES = [['10 MM', 'SOCKET', 'it was right here'], ['BATTERY', '', 'fine yesterday'], ['MY LUNCH', '', 'who was it?'], ['WI-FI', '', 'try the roof']];
export function graves(c, e, list, tap = true) {
  const make = makeOf(e), col = ['#a8a49a', '#8a8c86', '#8d8a9c', '#7f8fd0', '#c3c8d2'][make];
  for (const [i, x, z, h, lean] of [...list].sort((a, b) => b[2] - a[2])) { const w = h * 0.36; blot(c, e, x, 0, z, w * 1.2, 0.45); e.layer(c, 'grave' + i, z, [x - w * 1.7, -5, x + w * 1.7, h * 1.12], g => { g.translate(x, 0); g.rotate(lean); const k = h / 100; g.scale(k, k); if (make === 0) { line(g, [[9, 0], [5, -60]], '#5a3a1c', 5); } const [a, b, d] = STONES[i]; stuff(g, make, [[-34, 0], [-34, 0], [-34, -66], [-26, -92], [0, -101], [26, -92], [34, -66], [34, 0], [34, 0]], col, { seed: i * 3 + 2, inner(q) { q.textAlign = 'center'; q.fillStyle = 'rgba(30,24,40,.86)'; q.font = flatFont(17); q.fillText('R.I.P.', 0, -72); let s = a.length > 6 ? 17 : 21; q.font = plateFont(s); q.fillText(a, 0, -50); if (b) q.fillText(b, 0, -33); q.font = flatFont(9.4, 700); q.fillText(d, 0, b ? -20 : -34); if (!b) line(q, [[-16, -25], [16, -25]], 'rgba(30,24,40,.5)', 1.4); } }); for (let q = 0; q < 12; q++) line(g, [[-38 + q * 7, 1], [-39 + q * 7 + 5 * noise(q + i), -5 - 8 * noise(q * 3 + i)]], q % 2 ? '#5f8a3a' : '#3f6a2c', 1.8); }); }
  if (tap && list.length) { const [, x, z, h] = list[0]; spot(e, 'graves', x, h * 0.5, z, h * 0.8, h); }
}
// Paper leaves off the roof: they turn over as they fall, and what lies on the floor stays there.
export function leaves(c, e, n, z0, z1, high, size, half = e.open * 1.02) {
  const pics = e.keep('leafpics', () => ['#e8641a', '#f0a02a', '#c8372c', '#a8641e'].map(col => { const p = document.createElement('canvas'); p.width = p.height = 40; const g = p.getContext('2d'); g.translate(20, 20); g.lineJoin = 'round'; poly(g, [[0, -17], [5, -10], [12, -12], [10, -4], [17, 0], [9, 4], [10, 11], [3, 9], [0, 17], [-3, 9], [-10, 11], [-9, 4], [-17, 0], [-10, -4], [-12, -12], [-5, -10]], fade(g, -12, -14, 12, 14, light(col, 0.3), col, deep(col, 0.25)), deep(col, 0.5), 1); line(g, [[0, 18], [0, -12]], deep(col, 0.45), 1.3); for (const s of [-1, 1]) line(g, [[0, 4], [s * 10, -3]], deep(col, 0.4), 0.9); return p; }));
  const t = e.still ? 12 : e.t; for (let i = 0; i < n; i++) { const z = lerp(z0, z1, noise(i * 3.3)), run = 9 + 7 * noise(i * 1.7), q = frac(t / run + noise(i * 9.1)), lap = Math.floor(t / run + noise(i * 9.1)), x0 = (noise(i * 5.7 + lap * 1.3) * 2 - 1) * half, y = high * (1 - q), [X, Y] = e.at(x0 + 26 * Math.sin(q * 9 + i) + 30 * q, y, z), s = size * e.s(z) * (0.7 + 0.5 * noise(i)); if (Math.abs(X) > e.W / 2 + 20 || Y < e.view[0] - 20 || Y > e.view[1] + 20) continue; c.save(); c.globalAlpha *= Math.min(1, q * 8, (1 - q) * 12); c.translate(X, Y); c.rotate(q * 7 + i); c.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(q * 13 + i))); c.drawImage(pics[i % 4], -s / 2, -s / 2, s, s); c.restore(); }
}
// Fog low over the floor, out of a kettle: one long soft picture that drifts.
export function fog(c, e, z, h, a = 0.5) {
  const w = e.open * 2.6, pic = e.keep('fog', () => { const p = document.createElement('canvas'); p.width = 512; p.height = 64; const g = p.getContext('2d'); for (let i = 0; i < 40; i++) { const x = noise(i * 3.1) * 512, y = 40 + 20 * noise(i * 1.3), r = 24 + 34 * noise(i * 2.2); for (const d of [-512, 0, 512]) { g.save(); g.translate(x + d, y); g.scale(1, 0.42); K.glow(g, 0, 0, r, '#d9d2ee', 0.42); g.restore(); } } return p; });
  const s = e.s(z), [X, Y] = e.at(0, 0, z), off = e.still ? 0 : (e.t * 9) % w; c.save(); c.globalAlpha *= a; for (const d of [-w, 0]) c.drawImage(pic, X + (d + off - w / 2 + w * 0) * s, Y - h * s, w * s + 1, h * s * 1.16); c.drawImage(pic, X + (off + w / 2) * s, Y - h * s, w * s, h * s * 1.16); c.restore();
}
// Lanterns along a line with a paper flag between each two, on a black cord. They burn like candles, all of them all the time:
// bulbs that take turns are Christmas. bare: lanterns only; room: how far down there is before
// something would cut them off.
const CORDS = [['#17101c', 2.2], ['#141217', 2.8], ['#3a2c4c', 2], ['rgba(180,130,255,.55)', 1.3], null];
export function lights(c, e, name, z, x0, x1, y, o) {
  const make = makeOf(e), n = Math.max(1, Math.round((x1 - x0) / o.wide)), w = (x1 - x0) / n, step = o.gap * (o.bare ? 3.4 : 1.55), k = Math.floor((x1 - x0) / step), r = Math.min(o.gap * (o.bare ? 0.6 : 0.71), (o.room ?? 1e3) / 2.2), q = Math.min(step * 0.42, (o.room ?? 1e3) / 2.1), skip = o.skip || (() => false);
  const hang = x => { const u = ((x - x0) / w) % 1; return o.drop * 4 * u * (1 - u); }, all = Array.from({ length: k }, (_, i) => [x0 + (i + 0.5) * (x1 - x0) / k, i]).filter(([x]) => !skip(x)), lamps = all.filter(([, i]) => o.bare || i % 2).map(([x, i]) => [x, hang(x) - y + r * 1.1, r, lampKind(o.bare ? i : i >> 1)]);
  const box = [x0, y - o.drop - r * 3.4, x1, y + 14];
  e.layer(c, name, z, box, g => {
    g.save(); g.translate(0, -y); if (CORDS[make]) { let run = []; const end = () => { if (run.length > 1) line(g, run, ...CORDS[make]); run = []; }; for (let x = x0; x <= x1; x += 4) if (skip(x)) end(); else run.push([x, hang(x)]); end(); }
    if (!o.bare) for (const [x, i] of all) if (i % 2 === 0) flag(g, x, hang(x), q, i >> 1); g.restore();
    for (const [x, q, ...b] of lamps) lantern(g, x, q, ...b, make, false);
  });
  for (const i of [0, 1]) e.layer(c, name + 'lit' + i, z, box, g => lamps.forEach(([x, q, ...b], j) => { if (j % 2 === i) lantern(g, x, q, ...b, make, true); }), { mode: 'lighter', alpha: e.still ? 0.85 : 0.84 + 0.1 * Math.sin(e.t * 1.9 + i * 2.4) + 0.06 * Math.sin(e.t * 4.3 + i * 5) });
}
function flag(g, x, y, q, i) { const col = ['#2a1c36', '#6b3fa0', '#ff7f1c'][i % 3]; poly(g, [[x - q, y - 1], [x + q, y - 1], [x + q * 0.1, y + q * 2.1]], fade(g, 0, y, 0, y + q * 2, light(col, 0.14), deep(col, 0.2)), deep(col, 0.55), 0.7); }

// ---------- the roof ----------
// The giant pumpkin: a picture at full size, laid down in slices so it can sag, lean and be pumped up again.
export const PUMP = 30; // seconds from full to full
export const air = t => { const q = frac(t / PUMP); return q < 0.7 ? 1 - 0.62 * (q / 0.7) ** 1.5 : lerp(0.38, 1, settle((q - 0.7) / 0.24)); };
export function inflatable(c, e, x, z, h, full, { dx = 0, dy = 0, tilt = 0, sx = 1 } = {}) {
  const make = makeOf(e), W = h * 1.42, s = e.s(z), k = Math.min(2, s * e.dpr), pic = e.keep('inflatable', () => {
    const p = document.createElement('canvas'); p.width = Math.ceil(W * k); p.height = Math.ceil(h * k); const g = p.getContext('2d'); g.lineCap = g.lineJoin = 'round'; g.scale(W * k / 142, h * k / 100); g.translate(71, 100); const base = ['#d9721c', '#e07a1e', '#ff8a1e', '#ff9d3a', '#ff8420'][make];
    for (const [x1, w, a] of [[-46, 25, 0.35], [46, 25, 0.35], [-29, 28, 0.2], [29, 28, 0.2], [0, 24, 0]]) { g.beginPath(); g.ellipse(x1, -45, w, 44 - Math.abs(x1) * 0.12, 0, 0, tau); g.save(); if (make === 3) g.globalAlpha = 0.8; g.fillStyle = fade(g, x1 - w, 0, x1 + w, 0, deep(base, 0.12 + a * 0.4), light(base, 0.28 - a * 0.5), base, deep(base, 0.3)); g.fill(); g.restore(); g.strokeStyle = make === 3 ? '#fff0c0' : deep(base, 0.5); g.lineWidth = make === 3 ? 1.4 : 1; g.stroke(); }
    if (make < 2) for (const [x1, y1, r, col] of [[-44, -58, 9, '#c9a24a'], [36, -24, 8, '#8a9a4a'], [52, -56, 7, '#a8322a'], [-20, -14, 7, '#c9a24a']]) { g.save(); g.translate(x1, y1); g.rotate(x1 * 0.02); g.fillStyle = col; g.fillRect(-r, -r * 0.8, r * 2, r * 1.6); g.setLineDash([2, 2]); g.strokeStyle = '#2a1a0c'; g.lineWidth = 0.9; g.strokeRect(-r, -r * 0.8, r * 2, r * 1.6); g.restore(); } else { g.beginPath(); g.ellipse(-33, -66, 5, 14, 0.4, 0, tau); g.fillStyle = 'rgba(255,255,255,.4)'; g.fill(); }
    K.glow(g, 0, -40, 44, '#ffd34f', 0.5); const cut = (p, o = 1) => { poly(g, p, deep(base, 0.7)); poly(g, p.map(([a, b]) => { const [mx, my] = [p.reduce((n, v) => n + v[0], 0) / p.length, p.reduce((n, v) => n + v[1], 0) / p.length]; return [mx + (a - mx) * 0.86, my + (b - my) * 0.82 + o]; }), fade(g, 0, -70, 0, -14, '#ffb52e', '#fff3b4')); };
    cut([[-36, -72], [-10, -58], [-28, -46]]); cut([[36, -74], [10, -58], [30, -46]]); cut([[-5, -48], [5, -48], [0, -57]]); cut([[-42, -38], [-30, -34], [-24, -40], [-13, -32], [-5, -39], [5, -32], [14, -39], [24, -33], [30, -39], [42, -38], [28, -16], [12, -21], [2, -12], [-10, -20], [-28, -15]]);
    g.beginPath(); g.moveTo(-6, -86); g.quadraticCurveTo(-4, -96, 6, -99); g.lineTo(13, -96); g.quadraticCurveTo(6, -92, 8, -86); g.closePath(); g.fillStyle = fade(g, -6, 0, 12, 0, '#7fae4a', '#3f6a2c'); g.fill(); return p;
  });
  const a = 1 - full, X = e.X(x + dx, z), Y = e.Y(dy, z), n = e.full ? 22 : 14, wob = e.still ? 0 : 0.012 * Math.sin(e.t * 1.6); if (dy < 4) blot(c, e, x + dx, 0, z, W * 0.46, 0.5);
  c.save(); c.translate(X, Y); if (tilt) { c.translate(0, -h * 0.4 * s); c.rotate(tilt); c.translate(0, h * 0.4 * s); } let y = 0; // from the ground up: the lower slices carry the rest, and the top flops over
  for (let i = 0; i < n; i++) { const v = i / n, th = h * s / n * (1 - a * (0.45 + 0.4 * v)), lean = (a * 0.34 * v ** 2 + wob * v) * h * s * 1.2, w = W * s * sx * (1 + a * 0.16 * (1 - v) - a * 0.1 * v); c.drawImage(pic, 0, pic.height * (1 - (i + 1) / n), pic.width, pic.height / n, -w / 2 + lean, -y - th - 0.4, w, th + 0.9); y += th; } c.restore(); return { top: y / s, lean: a * 0.34 * h * 1.2 };
}
export const giantAt = e => e.full ? { x: -e.open * 0.06, z: 150, h: 150 } : { x: -e.open * 0.02, z: 60, h: 66 };
function moon(c, e, x, y, z, r) {
  const make = makeOf(e), [X, Y] = e.at(x, y, z), s = e.s(z); glow(c, X, Y, r * 1.9 * s, '#ffe9b0', 0.42); if (make < 3) for (const q of [-1, 1]) line(c, [[X + q * r * 0.5 * s, Y], [X + q * r * 0.62 * s, e.Y(0, z)]], ['#6d4a28', '#5d6156', '#59697a'][make], r * 0.09 * s);
  e.layer(c, 'moon', z, [x - r * 1.1, y - r * 1.1, x + r * 1.1, y + r * 1.1], g => {
    g.translate(x, -y); const k = r / 50; g.scale(k, k); const pts = Array.from({ length: 24 }, (_, i) => { const a = i / 24 * tau; return [Math.cos(a) * 50, Math.sin(a) * 50]; });
    stuff(g, make, pts, '#f6e7b0', { seed: 4, drips: false, inner(q) { for (const [a, b, d] of [[-18, -14, 12], [14, -24, 8], [20, 12, 13], [-10, 20, 9], [-30, 10, 6], [3, 2, 5], [6, 36, 6]]) { disc(q, a, b, d, 'rgba(190,160,90,.45)'); q.beginPath(); q.arc(a, b, d, 0.4, 2.6); q.strokeStyle = 'rgba(255,255,240,.6)'; q.lineWidth = 1.2; q.stroke(); } K.glow(q, 0, 0, 56, '#fff6d0', 0.4); } });
    for (const [a, b, d, t] of [[-22, -30, 7, -0.2], [20, -8, 9, 0.16], [-2, 22, 6, 0.1]]) { g.save(); g.translate(a, b); g.rotate(t); bat(g, d); g.restore(); }
  }); spot(e, 'moon', x, y, z, r * 1.5, r * 1.5);
}
// The rod is as long as it had to be: a mechanic at the edge of the roof, and a light that floats out over the field.
export const rodAt = e => e.full ? { x: e.open * 0.4, z: 40, T: 66, d: 1, far: 1.5 } : { x: -e.open * 0.4, z: 34, T: 46, d: -1, far: 1.05 };
export function luzMala(c, e, X, Y, r, a = 1) { c.save(); c.globalCompositeOperation = 'lighter'; const b = e.still ? 1 : 0.9 + 0.1 * Math.sin(e.t * 2.1); glow(c, X, Y, r * 4.4 * b, '#8dffc0', 0.6 * a); glow(c, X, Y, r * 1.9, '#eafff0', 0.9 * a); c.restore(); disc(c, X, Y, r * 0.62, rgba('#ffffff', a)); }
export function rod(c, e, hx, hy, tx, ty, z, a = 1) { const [x0, y0] = e.at(hx, hy, z), [x1, y1] = e.at(tx, ty, z), d = Math.sign(x1 - x0) || 1, s = e.s(z), sway = e.still ? 0 : 5 * Math.sin(e.t * 1.1), drop = 20 * s, r = (e.full ? 4.6 : 3.4); c.beginPath(); c.moveTo(x0 - d * 6 * s, y0 + 5 * s); c.quadraticCurveTo((x0 + x1) / 2, y1 - 3 * s, x1, y1); c.strokeStyle = '#2a1a0c'; c.lineWidth = 3 * s; c.stroke(); c.strokeStyle = '#c98a4a'; c.lineWidth = 1.7 * s; c.stroke(); line(c, [[x1, y1], [x1 + sway, y1 + drop]], 'rgba(240,240,255,.8)', 0.9); luzMala(c, e, x1 + sway, y1 + drop + r, r, a); return [x1 + sway, y1 + drop + r]; }
export function roofBack(c, e) {
  const full = e.full, o = e.open; moon(c, e, full ? o * 0.27 : o * 0.62, full ? 150 : 76, full ? 320 : 240, full ? 92 : 50);
  graves(c, e, full ? [[0, -o * 0.36, 90, 62, -0.05], [1, -o * 0.44, 120, 54, 0.06], [3, -o * 0.29, 130, 52, 0.04]] : [[0, -o * 0.72, 40, 38, -0.06], [1, -o * 0.88, 60, 34, 0.07]]);
  figure(c, e, 'wolf', 'lobizon', full ? o * 0.23 : o * 0.5, full ? 200 : 130, full ? 128 : 70);
}
export function roofFront(c, e) {
  const full = e.full, o = e.open, g = giantAt(e), r = rodAt(e);
  if (!moved.hide.has('giant')) inflatable(c, e, g.x, g.z, g.h, e.still ? 1 : air(e.t)); spot(e, 'inflatable', g.x, g.h * 0.4, g.z, g.h * 1.1, g.h * 0.8);
  put(c, e, 'broom', full ? o * 0.74 : o * 0.8, 0, full ? 74 : 40, full ? 0.72 : 0.4); spot(e, 'broom', full ? o * 0.74 : o * 0.8, full ? 24 : 14, full ? 74 : 40, full ? 116 : 62, full ? 44 : 30);
  pumpkins(c, e, full ? [[-o * 0.2, 44, 0.42, 0], [-o * 0.24, 60, 0.56, 1, true], [o * 0.42, 50, 0.52, 0], [o * 0.93, 40, 0.5, 1], [o * 0.6, 66, 0.4, 1, true]] : [[-o * 0.32, 30, 0.24, 1], [o * 0.28, 24, 0.3, 0], [o * 0.7, 34, 0.24, 1, true]]);
  put(c, e, 'kettle', full ? o * 0.14 : o * 0.56, 0, full ? 60 : 26, full ? 0.4 : 0.22);
  if (!moved.hide.has('rod')) angler({ c, e, t: e.still ? 0 : e.t, T: r.T, full, era: e.state.era, stage: makeOf(e) }); spot(e, 'luzmala', r.x + r.d * r.T * r.far, r.T * 1.2, r.z, 34, 34);
  fog(c, e, 20, full ? 52 : 26, 0.55); leaves(c, e, full ? 24 : 12, 10, 260, full ? 300 : 150, full ? 17 : 11);
  lights(c, e, 'raillamps', 4, -o - 30, o + 30, full ? 28 : 15, { wide: full ? 116 : 62, drop: full ? 8 : 4, gap: full ? 25 : 14, bare: true });
}

// ---------- the hangar ----------
// The stand somebody can hide behind, and carry (spooky-events.js): the ghost on a wide page, the umbrella on a phone.
export const maskAt = e => e.full ? { who: 'ghost', x: -e.open * 0.86 - 4, z: 150, h: 138 } : { who: 'kasa', x: e.open * 0.66, z: 70, h: 96 };
function mask(c, e) { const m = maskAt(e); moved.behind?.(c, e); if (!moved.hide.has('mask')) figure(c, e, m.who, m.who, m.x, m.z, m.h, { blinks: true }); }
export function hangar(c, e, { half, top, full, R }) {
  const o = e.open; if (e.robot) return;
  corners(c, e, 'web', full ? 60 : 40, top * (full ? 0.98 : 0.93), full ? 150 : 84);
  lights(c, e, 'hangarlamps', full ? 60 : 44, -o * 1.02, o * 1.02, top * (full ? 0.86 : 0.87), { wide: full ? 260 : 140, drop: full ? 44 : 27, gap: full ? 34 : 21 });
  const list = [], n = full ? 10 : 6; for (let i = 0; i < n; i++) { const u = (i + 0.5) / n * 2 - 1, z = 80 + 150 * noise(i * 5 + 3), low = top * (full ? 0.58 + 0.16 * noise(i * 7) : 0.68 + 0.1 * noise(i * 7)); if (!full && Math.abs(u) < 0.3) continue; list.push([['bat', 'pump', 'bat', 'boo'][i % 4], u * o, low, z, (full ? 17 : 10.5) * (0.85 + 0.35 * noise(i * 3)), '#ff8a1e', top - low]); } dangle(c, e, 'spooks', list);
  if (full) { // left of the robot, between it and the bench, and what stands further in
    const a = -o * 0.86, b = -o * 0.02; figure(c, e, 'lamp', 'chochin', 0, 210, 100, { y: top * 0.5, hang: top * 0.36 }); eyed(c, e, -o * 0.86, 236, 150, 112);
    mask(c, e); graves(c, e, [[2, b - 34, 170, 66, 0.05]], false); skeleton(c, e, a + 128, 70, 172); figure(c, e, 'kasa', 'kasa', b + 18, 104, 158, { blinks: true });
    cauldron(c, e, b + 122, 40, 0.86); pumpkins(c, e, [[a - 34, 40, 0.86, 0], [a + 26, 22, 0.62, 1, true], [b - 60, 60, 0.7, 1], [b + 66, 14, 0.5, 0, true]]); spot(e, 'pumpkins', a - 20, 28, 40, 110, 60); handBox(c, e, a + 224, 14, 0.62); put(c, e, 'kettle', b - 16, 0, 20, 0.42); spiderling(c, e, -o * 0.62, 90, top * 0.98, top * 0.6, 0.62);
  } else {
    figure(c, e, 'lamp', 'chochin', o * 0.66, 130, 62, { y: top * 0.6, hang: top * 0.24 }); eyed(c, e, -o * 0.62, top * 0.47, 130, 66);
    figure(c, e, 'ghost', 'ghost', -o * 0.86, 90, 92); mask(c, e); if (!moved.hide.has('skeleton')) skeleton(c, e, -o * 0.55, 20, 112);
    pumpkins(c, e, [[-o * 0.88, 12, 0.42, 1], [o * 0.9, 34, 0.5, 0], [o * 0.86, 2, 0.34, 1, true]]); spot(e, 'pumpkins', o * 0.88, 18, 20, 48, 44); cauldron(c, e, o * 0.44, 26, 0.4); handBox(c, e, o * 0.6, -4, 0.38); spiderling(c, e, -o * 0.36, 60, top * 0.92, top * 0.66, 0.3);
  }
  fog(c, e, 10, full ? 84 : 44, 0.5); leaves(c, e, full ? 12 : 6, 20, 240, top * 0.9, full ? 17 : 11);
}

// ---------- the command deck ----------
export function deckBack(c, e, top) {
  const full = e.full, o = e.open; corners(c, e, 'deckweb', 180, top * 0.99, full ? 150 : 70, o * 1.1); lights(c, e, 'decklamps', full ? 230 : 20, -o * 1.25, o * 1.25, top * (full ? 0.985 : 0.97), { wide: full ? 250 : 170, drop: full ? 46 : 26, gap: full ? 34 : 22 });
  dangle(c, e, 'deckspooks', Array.from({ length: full ? 9 : 5 }, (_, i) => { const n = full ? 9 : 5, u = (i + 0.5) / n * 2 - 1, cord = full ? 26 : 11; return [['bat', 'pump', 'boo'][i % 3], u * o * 1.05, top - cord - (full ? 0 : 14), full ? 190 : 30, full ? 14 : 8, '#ff8a1e', cord]; }));
}
export function deckFront(c, e) {
  const full = e.full, o = e.open;
  if (full) { for (const [who, x, h] of [['lobizon', -0.74, 108], ['kasa', 0.72, 108]]) figure(c, e, 'd' + who, who, o * x, 30, h); if (!moved.hide.has('bucket')) put(c, e, 'bucket', o * 0.1, 0, 24, 0.5); cauldron(c, e, o * 0.52, 26, 0.6); pumpkins(c, e, [[-o * 0.93, 24, 0.7, 0], [-o * 0.56, 20, 0.5, 1], [o * 0.93, 24, 0.7, 1, true], [-o * 0.16, 26, 0.4, 0, true]]); }
  else { figure(c, e, 'dghost', 'ghost', -o * 0.6, 20, 62); figure(c, e, 'dkasa', 'kasa', o * 0.82, 20, 64); if (!moved.hide.has('bucket')) put(c, e, 'bucket', o * 0.2, 0, 16, 0.36); pumpkins(c, e, [[-o * 0.86, 12, 0.36, 0], [-o * 0.37, 14, 0.26, 1], [o * 0.95, 8, 0.32, 1, true]]); cauldron(c, e, o * 0.42, 26, 0.36, false); }
  fog(c, e, 10, full ? 50 : 26, 0.4);
}
// What the middle monitor says: the days that are left.
export function deckSign() { const d = 31 - now().getDate(); return d ? ['BOO!', d + (d === 1 ? ' DAY LEFT' : ' DAYS LEFT')] : ['BOO!', 'IT IS TONIGHT']; }

// ---------- the vault ----------
// The door is the biggest pumpkin in the base: a face stuck on round the emblem, which makes its nose, and two paper charms.
export function dressDoor(g, R, make) {
  for (let i = 0; i < 16; i++) { const a = (i + 0.5) * tau / 16; for (const on of [false, true]) lantern(g, Math.cos(a) * R * 0.89, Math.sin(a) * R * 0.89, R * 0.058, lampKind(i), make, on); }
  g.save(); g.scale(R / 100, R / 100); const lit = make === 3 ? '#ffb45a' : '#ff9a2a', put = (pts, seed) => { K.glow(g, pts.reduce((n, p) => n + p[0], 0) / pts.length, pts.reduce((n, p) => n + p[1], 0) / pts.length, 40, '#ff8a1e', 0.42); stuff(g, make, pts.flatMap(p => [p, p]), lit, { seed, drips: make === 0 }); };
  put([[-66, -34], [-30, -62], [-20, -30]], 3); put([[66, -36], [32, -64], [20, -30]], 5); put([[-68, 30], [-50, 40], [-42, 30], [-28, 44], [-16, 36], [-4, 46], [8, 36], [22, 45], [34, 32], [48, 41], [68, 28], [52, 62], [36, 72], [28, 62], [14, 78], [-4, 68], [-20, 78], [-32, 66], [-50, 64]], 8);
  for (const [x, y, a] of [[-74, -2, -0.3], [75, 2, 0.24]]) { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-6.4, -16.4, 14.6, 35); g.fillStyle = '#fbf3da'; g.fillRect(-7.4, -17.4, 14.6, 35); poly(g, [[-1, -0.55], [0, 0.02], [1, -0.55], [0.66, 0.2], [0, 0.72], [-0.66, 0.2]].map(([p, q]) => [p * 5, -11 + q * 5]), '#c8302a'); for (let i = 0; i < 4; i++) line(g, [[-3 + noise(i) * 2, -5 + i * 5], [0.6, -6 + i * 5 + noise(i * 3) * 2], [3.4, -4 + i * 5]], '#1b1310', 1.5); line(g, [[0, -6], [0.6, 14]], '#1b1310', 1.3); g.restore(); }
  g.restore();
}
export function vaultWall(c, G) {
  const full = G.full, r = full ? 150 : 74; web(c, 0, full ? 0 : G.h * 0.2, r, 0, Math.PI / 2); web(c, G.w, full ? 0 : G.h * 0.2, r, Math.PI / 2, Math.PI); const y = G.h - 12, i = [0, 1, 1, 2, 2][G.stage];
  if (!full) { spook(c, 'a' + i, 26, y, 0.42); spook(c, 'b' + i, G.w - 28, y, 0.46, { flip: true }); return; }
  for (const [name, x, u, flip] of [['spider', -2.75, 1.0], ['a' + i, -1.62, 0.98], ['b' + i, -2.02, 0.66, true], ['cauldron', 1.7, 1.02], ['a' + i, 2.28, 0.72, true], ['b' + i, 2.74, 1.06]]) spook(c, name, G.cx + x * G.R, y, u, { flip });
}

// ---------- the trophy hall ----------
export function hallBack(c, e, top, z, columns) {
  const full = e.full, o = e.open; corners(c, e, 'hallweb', z, top * 0.96, full ? 190 : 100, o * 1.12); lights(c, e, 'halllamps', z, -o * 1.25, o * 1.25, top * 0.88, { wide: full ? 210 : 130, drop: full ? 38 : 24, gap: full ? 30 : 19 });
  for (const [x, w, cz] of columns) e.layer(c, 'streamer' + Math.round(x), cz, [x - w, 0, x + w, top * 0.96], g => { for (const [q, col] of [[0, '#ff7f1c'], [0.5, '#5b3a8a']]) for (let i = 0; i < 5; i++) { const y = -top * (0.08 + 0.17 * (i + q)); poly(g, [[x - w * 0.56, y], [x + w * 0.56, y - top * 0.075], [x + w * 0.56, y - top * 0.045], [x - w * 0.56, y + top * 0.03]], fade(g, x - w * 0.56, 0, x + w * 0.56, 0, light(col, 0.24), deep(col, 0.36)), deep(col, 0.5), 0.8); } });
  dangle(c, e, 'hallspooks', Array.from({ length: full ? 8 : 4 }, (_, i) => { const n = full ? 8 : 4, u = (i + 0.5) / n * 2 - 1, cord = top * (full ? 0.16 : 0.12) * (0.7 + 0.6 * noise(i)); return [['bat', 'boo'][i % 2], u * o * 1.1, top * 0.9 - cord, z - 20, full ? 15 : 8.5, '', cord]; }));
}
export function hallFront(c, e, places) {
  const full = e.full, o = e.open, x0 = places.length ? Math.min(...places.map(p => p.x - p.w / 2)) : -o * 0.5, x1 = places.length ? Math.max(...places.map(p => p.x + p.w / 2)) : o * 0.5;
  for (const p of places) { const r = Math.min(p.w * 0.44, 62); e.layer(c, 'podweb' + p.place, 0, [p.x + p.w / 2 - r, p.y1 - 14 - r, p.x + p.w / 2, p.y1 - 12], g => web(g, p.x + p.w / 2, -(p.y1 - 13), r, Math.PI / 2, Math.PI, 'rgba(250,246,255,.7)')); }
  if (full) { figure(c, e, 'hlamp', 'chochin', x0 - 142, 60, 156); figure(c, e, 'hkasa', 'kasa', x1 + 142, 60, 160); pumpkins(c, e, [[x0 - 40, 6, 0.74, 0], [x1 + 44, 6, 0.7, 1, true], ...places.length ? [[x0 + 60, -14, 0.4, 1], [x1 - 60, -14, 0.4, 0, true]] : []]); }
  else { figure(c, e, 'hlamp', 'chochin', -o * 0.6, -6, 66); figure(c, e, 'hkasa', 'kasa', o * 0.6, -6, 70); pumpkins(c, e, [[-o * 0.3, -8, 0.36, 0], [o * 0.28, -8, 0.4, 1, true], [0, -10, 0.28, 1]]); }
  fog(c, e, -8, full ? 60 : 32, 0.4);
}

// ---------- the slabs and the small screen's scene ----------
export function slab(c, e, from, to) { const h = e.slab, half = e.open, full = e.full, o = { wide: full ? 150 : 84, drop: h * 0.14, room: h * 0.86 - 5, gap: full ? 25 : 17, skip: x => x > from - 8 && x < to + 8 }; lights(c, e, 'slablamps', 0, -half, half, -e.rise - 3, o); }
export const SCENE = '<path d="M2 42h114M30 42V24l-5 2 15-14 15 14-5-2v18M36 42v-9h8v9M34 26h5v4h-5zM42 26h5v4h-5zM62 42V20l-4 1 9-12 9 12-4-1v22M64 26h6v5h-6z"/><circle cx="98" cy="12" r="8"/><path d="M8 42q-1-9 5-9t5 9M10 36v2M15 36v2M88 42q-4-1-4-5t5-4q5 0 5 4t-4 5M86 36l1.500 1.500M91 36l-1.500 1.500"/><g class="flit"><path d="M0 8q3-4 6 0q2-3 4 0q3-4 6 0q-3 0-4 3l-2-1-2 1-2-1q-2-2-6-2z"/></g><g class="flit b"><path d="M0 8q3-4 6 0q2-3 4 0q3-4 6 0q-3 0-4 3l-2-1-2 1-2-1q-2-2-6-2z"/></g>';

// ---------- costumes ----------
// The crew's: whatever was in the locker. w: about how wide a head is; (0, 0) is the brow, up is negative.
const WEAR = [
  function witch(g, w) { g.beginPath(); g.ellipse(0, 0, w * 0.86, w * 0.17, 0, 0, tau); g.fillStyle = '#1c1426'; g.fill(); g.beginPath(); g.moveTo(-w * 0.5, 0); g.quadraticCurveTo(-w * 0.2, -w * 0.6, -w * 0.06, -w * 1.12); g.quadraticCurveTo(w * 0.12, -w * 1.34, w * 0.42, -w * 1.02); g.quadraticCurveTo(w * 0.2, -w * 1.02, w * 0.26, -w * 0.7); g.quadraticCurveTo(w * 0.34, -w * 0.3, w * 0.5, 0); g.quadraticCurveTo(0, w * 0.12, -w * 0.5, 0); g.fillStyle = fade(g, -w * 0.5, 0, w * 0.5, 0, '#5a4080', '#2f2044', '#150e20'); g.fill(); g.strokeStyle = '#0e0916'; g.lineWidth = w * 0.03; g.stroke(); poly(g, [[-w * 0.49, -w * 0.06], [w * 0.49, -w * 0.06], [w * 0.4, -w * 0.25], [-w * 0.39, -w * 0.25]], '#ff8a1e'); g.strokeStyle = '#ffe28a'; g.lineWidth = w * 0.05; g.strokeRect(-w * 0.1, -w * 0.25, w * 0.2, w * 0.19); },
  function pumpkin(g, w) { const y = w * 0.22; for (const [x, q] of [[-0.42, 0.36], [0.42, 0.36], [-0.2, 0.4], [0.2, 0.4], [0, 0.32]]) { g.beginPath(); g.ellipse(x * w, y, q * w, w * 0.66, 0, 0, tau); g.fillStyle = fade(g, (x - q) * w, 0, (x + q) * w, 0, '#ffb04a', '#f0801c', '#a8480c'); g.fill(); } g.fillStyle = '#4f7a34'; g.fillRect(-w * 0.08, -w * 0.66, w * 0.18, w * 0.26); for (const s of [-1, 1]) poly(g, [[s * w * 0.46, y - w * 0.24], [s * w * 0.12, y - w * 0.06], [s * w * 0.4, y + w * 0.04]], '#2a1206'); poly(g, [[-0.48, 0.16], [-0.26, 0.24], [-0.12, 0.14], [0, 0.24], [0.14, 0.14], [0.26, 0.24], [0.48, 0.16], [0.2, 0.44], [-0.2, 0.44]].map(([a, b]) => [a * w, y + b * w]), '#2a1206'); },
  function headcloth(g, w) { line(g, [[-w * 0.5, w * 0.02], [w * 0.5, w * 0.02]], '#fffdf6', w * 0.13); poly(g, [[-w * 0.28, w * 0.06], [w * 0.28, w * 0.06], [0, -w * 0.5]], '#fffdf6', '#a8a4b8', w * 0.03); },
  function bag(g, w) { poly(g, [[-0.56, 0.86], [-0.5, -0.46], [-0.3, -0.52], [-0.1, -0.44], [0.12, -0.52], [0.34, -0.45], [0.5, -0.5], [0.58, 0.84], [0.3, 0.92], [0, 0.84], [-0.3, 0.92]].map(([a, b]) => [a * w, b * w]), fade(g, -w * 0.5, 0, w * 0.5, 0, '#d9b47c', '#c49a5c', '#8a6430'), '#5a3f1c', w * 0.03); line(g, [[-w * 0.2, -w * 0.44], [-w * 0.16, w * 0.8]], 'rgba(90,60,20,.4)', w * 0.03); for (const [a, r] of [[-0.22, 0.14], [0.24, 0.11]]) disc(g, a * w, w * 0.12, r * w, '#1b1310'); line(g, [[-0.3, 0.52], [-0.14, 0.44], [0, 0.54], [0.14, 0.44], [0.3, 0.52]].map(([a, b]) => [a * w, b * w]), '#1b1310', w * 0.06); },
  function horns(g, w) { line(g, [[-w * 0.5, w * 0.04], [0, -w * 0.12], [w * 0.5, w * 0.04]], '#5a0f12', w * 0.1); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * w * 0.12, -w * 0.1); g.quadraticCurveTo(s * w * 0.24, -w * 0.52, s * w * 0.56, -w * 0.6); g.quadraticCurveTo(s * w * 0.54, -w * 0.24, s * w * 0.4, -w * 0.02); g.closePath(); g.fillStyle = fade(g, 0, -w * 0.6, 0, 0, '#ff6a4a', '#b3201c'); g.fill(); g.strokeStyle = '#5a0f12'; g.lineWidth = w * 0.03; g.stroke(); } },
  function sheet(g, w) { poly(g, [[-0.62, 3.1], [-0.72, 1.5], [-0.58, 0.3], [-0.42, -0.32], [0, -0.52], [0.42, -0.32], [0.58, 0.3], [0.74, 1.5], [0.7, 3], [0.46, 2.76], [0.24, 3.12], [0, 2.8], [-0.24, 3.14], [-0.44, 2.8]].map(([a, b]) => [a * w, b * w]), fade(g, -w * 0.7, 0, w * 0.7, 0, '#ffffff', '#ece6d8', '#b3aac4'), '#7a7290', w * 0.03); for (const [a, b] of [[-0.3, 1], [0.1, 1.3], [0.36, 0.9]]) line(g, [[a * w, b * w], [a * w * 1.2, w * 2.7]], 'rgba(110,100,140,.35)', w * 0.05); for (const [a, r] of [[-0.2, 0.13], [0.2, 0.15]]) { g.beginPath(); g.ellipse(a * w, w * 0.2, r * w, r * w * 1.3, 0, 0, tau); g.fillStyle = '#1b1310'; g.fill(); } },
  function cone(g, w) { g.fillStyle = '#c8501a'; g.fillRect(-w * 0.62, -w * 0.06, w * 1.24, w * 0.16); poly(g, [[-w * 0.46, -w * 0.04], [w * 0.46, -w * 0.04], [w * 0.1, -w * 1.2], [-w * 0.1, -w * 1.2]], fade(g, -w * 0.4, 0, w * 0.4, 0, '#ffa050', '#f0651c', '#a83a08'), '#6d2406', w * 0.03); poly(g, [[-w * 0.36, -w * 0.36], [w * 0.36, -w * 0.36], [w * 0.27, -w * 0.62], [-w * 0.27, -w * 0.62]], '#fff6e6'); for (const s of [-1, 1]) { disc(g, s * w * 0.13, -w * 0.52, w * 0.13, '#ffffff'); disc(g, s * w * 0.13 + w * 0.04, -w * 0.48, w * 0.06, '#1b1310'); } },
  function bolt(g, w) { line(g, [[-w * 0.95, -w * 0.06], [w * 0.95, -w * 0.06]], '#2a2f36', w * 0.17); line(g, [[-w * 0.95, -w * 0.08], [w * 0.95, -w * 0.08]], '#c3ced6', w * 0.1); for (const s of [-1, 1]) { g.fillStyle = fade(g, 0, -w * 0.32, 0, w * 0.2, '#eef4f8', '#59636c'); g.fillRect(s * w * 0.86 - w * 0.09, -w * 0.3, w * 0.18, w * 0.46); } g.fillStyle = '#c9b48a'; g.beginPath(); g.ellipse(0, w * 0.02, w * 0.5, w * 0.36, 0, Math.PI, tau); g.fill(); },
];
const worn = new Map(), HEAD = 26;
function wornPic(i) { if (!worn.has(i)) { const p = document.createElement('canvas'); p.width = 100; p.height = 190; const g = p.getContext('2d'); g.lineCap = g.lineJoin = 'round'; g.translate(50, 62); WEAR[i](g, 40); worn.set(i, p); } return worn.get(i); }
// Draws the costume number i on a head: k screen pixels to a pixel of the crew's sheet, as in hats.js.
export const costume = i => (c, who, x, y, k) => { const s = Math.abs(k) * HEAD / 40; c.save(); c.translate(x, y + Math.abs(k) * 7); c.scale(k < 0 ? -s : s, s); c.drawImage(wornPic(i), -50, -62); c.restore(); };
// Who wears what: by overalls and by floor, so nobody changes costume between two poses.
export const costumes = (c, who, x, y, k) => costume(((who.kind === 'crew' ? Math.floor(who.n / 21) : who.kind.charCodeAt(0) + (+who.kind[1] || 0)) + 3 * Math.max(0, allFloors().findIndex(f => f.c === c))) % 8)(c, who, x, y, k);
export const witchHat = WEAR[0];

// The robot's, over its drawing (400 by 560): fourteen bedsheets sewn together with two holes for the eyes. n < 9: no head yet.
export function bedsheet(g, waits) {
  const pts = waits ? [[148, 96], [164, 60], [200, 48], [236, 60], [252, 96], [262, 160], [270, 214], [250, 202], [234, 220], [216, 204], [198, 222], [180, 204], [162, 220], [148, 202], [130, 214], [140, 160]] : [[156, 60], [172, 26], [200, 16], [228, 26], [244, 60], [262, 84], [306, 104], [322, 150], [328, 216], [328, 216], [306, 200], [286, 222], [286, 222], [264, 202], [240, 226], [240, 226], [218, 204], [196, 226], [196, 226], [174, 204], [152, 226], [152, 226], [132, 202], [110, 222], [110, 222], [92, 200], [72, 214], [72, 214], [78, 150], [94, 104], [138, 84]];
  const path = () => { g.beginPath(); const n = pts.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; g.moveTo(...m(pts[n - 1], pts[0])); for (let i = 0; i < n; i++) g.quadraticCurveTo(...pts[i], ...m(pts[i], pts[(i + 1) % n])); g.closePath(); };
  path(); g.fillStyle = fade(g, 90, 0, 320, 0, '#ffffff', '#f3eee2', '#dcd4e2', '#aaa0be'); g.fill(); g.save(); path(); g.clip(); const y1 = 226, seams = waits ? [[200, 40, 200, 230], [130, 140, 270, 150]] : [[158, 40, 126, 230], [244, 40, 276, 230], [70, 128, 330, 138], [200, 100, 200, 230]];
  poly(g, waits ? [[200, 145], [270, 150], [270, 230], [200, 230]] : [[243, 60], [340, 90], [340, 136], [258, 134]], 'rgba(150,190,240,.36)'); poly(g, waits ? [[120, 60], [200, 40], [200, 146], [120, 140]] : [[126, 132], [200, 134], [200, 230], [112, 230]], 'rgba(250,190,190,.3)'); for (let i = 0; i < 6; i++) line(g, waits ? [[126 + i * 14, 60], [126 + i * 14, 150]] : [[118 + i * 14, 132], [116 + i * 14, 230]], 'rgba(230,120,120,.26)', 2.4);
  for (const [a, b, d, f] of seams) { g.setLineDash([]); line(g, [[a, b], [d, f]], 'rgba(90,80,120,.4)', 1.6); g.setLineDash([5, 5]); line(g, [[a + 3, b], [d + 3, f]], 'rgba(60,50,90,.7)', 1.1); } g.setLineDash([]);
  for (const [a, b, d, f] of waits ? [[160, 100, 150, 214], [186, 120, 182, 214], [228, 100, 240, 214]] : [[150, 90, 104, 210], [176, 100, 164, 214], [226, 100, 238, 214], [252, 92, 300, 208], [200, 110, 202, 214]]) { g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo((a + d) / 2 + 6, (b + f) / 2, d, f); g.strokeStyle = 'rgba(110,98,140,.3)'; g.lineWidth = 7; g.stroke(); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 2; g.stroke(); } g.restore();
  path(); g.strokeStyle = '#5a5274'; g.lineWidth = 2.2; g.stroke();
  // the holes are holes: the robot's own eyes look out of them
  const y = waits ? 92 : 58; for (const [x, rx, ry, a] of [[182, 11, 13, -0.1], [219, 13, 12, 0.14]]) { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, tau); if (waits) { g.fillStyle = '#17121f'; g.fill(); } else { g.globalCompositeOperation = 'destination-out'; g.fill(); g.globalCompositeOperation = 'source-over'; } g.strokeStyle = '#5a5274'; g.lineWidth = 2.4; g.stroke(); g.setLineDash([3, 4]); g.beginPath(); g.ellipse(0, 0, rx + 4, ry + 4, 0, 0, tau); g.strokeStyle = 'rgba(90,80,120,.8)'; g.lineWidth = 1.2; g.stroke(); g.restore(); }
}
// Once this file is in: every room paints itself again, dressed.
export const ready = () => { for (const f of allFloors()) refresh(f.name); };
