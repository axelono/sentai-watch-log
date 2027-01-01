// Small things that happen in the base now and then (Axel, 2026-12-23): one at a time, a while apart, on the floor you are
// looking at, a few seconds long, never the same ending twice in a row. They only draw in the room, behind the page's
// controls. Pause motion and reduced motion keep them from starting. A holiday adds its own by adding rows to EVENTS:
//   name, label, floor, when() (is it up today?), ends: [seconds each ending takes], play(k): draws second k.t of it.
// ?event=mistletoe:1 plays one by itself with its second ending, ?event=mistletoe:1@5 holds it at five seconds.
import { clamp, lerp, tau, ease, noise, rgba, fade, line, poly, disc, glow, allFloors } from './engine.js';
import { mood, blot, models, forklift, plateFont, sheet, FRAME, CELLS } from './props.js';
import { actor, along, herd, settle } from './puppet.js';
import { prop } from './festive-art.js';
import { small } from './zodiac.js';
import { crewHat } from './hats.js';
import { day } from './day.js';

export const at = (t, a, b) => clamp((t - a) / (b - a), 0, 1), up = (t, a, b) => ease(at(t, a, b)), between = (t, a, b) => t >= a && t < b;
const pieces = q => day.up.has(q), little = () => day.animal === 'monkey' ? 'monkey' : 'sheep', partyHat = crewHat('party'), santa = crewHat('santa');
// What a room leaves out or moves while an event has it: names of its own pieces.
export const moved = { hide: new Set(), sleigh: 0, behind: null, was: new Set() }; // behind: draws somebody hidden behind a piece, when the room gets to it; was: hide, a frame ago
const calm = () => { moved.was = moved.hide; moved.hide = new Set(); moved.sleigh = 0; moved.behind = null; };

// ---------- actors ----------
// Poses for puppet.js, in radians: arms and legs swing forward with +, the chest and head lean back with +.
export const POSE = {
  hold: { chest: 0.05, armL: 0.55, foreL: 1.1, armR: 0.42, foreR: 1.15 }, crouch: { chest: -0.62, head: 0.3, armL: 1.15, foreL: 0.2, armR: 1.0, foreR: 0.25, legL: 1.2, shinL: -1.5, footL: 0.3, legR: 0.3, shinR: -1.6, footR: 0.85 },
  reach: { chest: -0.12, head: 0.06, armL: 1.45, foreL: 0.15, armR: 0.2, foreR: 0.5, legL: 0.16, legR: -0.2, footR: 0.2 }, salute: { chest: 0.09, head: 0.02, armL: 1.3, foreL: 2.25, armR: -0.06, foreR: 0.02, legL: 0, legR: 0, shinL: 0, shinR: 0 },
  shrug: { chest: 0.06, head: 0.14, armL: 0.6, foreL: 1.3, armR: 0.35, foreR: 1.35 }, slump: { chest: -0.2, head: -0.34, armL: 0.16, foreL: 0.06, armR: 0.1, foreR: 0.06 }, up: { head: 0.42, chest: 0.07 }, down: { head: -0.36, chest: -0.05 },
  push: { chest: -0.36, head: 0.2, armL: 1.5, foreL: 0.25, armR: 1.35, foreR: 0.35, legL: 0.5, shinL: -0.45, legR: -0.55, shinR: -0.05, footR: 0.4 }, sit: { chest: -0.04, armL: 0.9, foreL: 0.5, armR: 0.8, foreR: 0.55, legL: 1.42, shinL: -1.3, footL: 0, legR: 1.3, shinR: -1.25, footR: 0 }, hip: { armL: -0.35, foreL: 1.25, armR: -0.3, foreR: 1.2, chest: 0.06 },
};
export const hop = (u, a = 0, d = 0.32) => Math.sin(at(u, a, a + d) * Math.PI);
export const startle = u => ({ chest: 0.26, head: 0.1, armL: 1.7, foreL: 1.3, armR: 1.35, foreR: 1.35, legL: 0.4, shinL: -0.3, footL: 0.1, legR: -0.12, y: 16 * hop(u, 0.02, 0.34) });
export const cheer = u => { const b = Math.abs(Math.sin(u * 6.4)); return { chest: 0.1, head: 0.2, armL: 2.75 + 0.2 * b, foreL: 0.35 - 0.3 * b, armR: 2.5 + 0.25 * b, foreR: 0.4 - 0.3 * b, legL: 0.2 * (1 - b), shinL: -0.35 * (1 - b), legR: 0.05, shinR: -0.3 * (1 - b), y: 11 * b }; };
export const laugh = u => ({ chest: 0.12 + 0.06 * Math.sin(u * 17), head: 0.24 + 0.07 * Math.sin(u * 17 - 0.9), armL: 0.5, foreL: 1.6 + 0.06 * Math.sin(u * 17), armR: 0.1, foreR: 0.5 });
export const wave = u => ({ chest: 0.04, head: 0.08, armL: 2.35, foreL: 0.4 + 0.5 * Math.sin(u * 9.5) });
const rattle = u => ({ chest: 0.06 + 0.05 * Math.sin(u * 17 - 0.9), head: -0.14 + 0.09 * Math.sin(u * 8.5), armL: 0.95 + 0.2 * Math.sin(u * 17), foreL: 1.35 + 0.22 * Math.sin(u * 17 - 0.6), armR: 0.8 + 0.2 * Math.sin(u * 17), foreR: 1.4 + 0.22 * Math.sin(u * 17 - 0.6), legL: 0.1, shinL: -0.14, legR: -0.08, shinR: -0.1 });
export const steady = (u, a, w = 9, d = 2.4) => u < 0 ? 0 : a * Math.exp(-u * d) * Math.sin(u * w); // rocks and comes to rest
// Somebody of the crew. i: which overalls, or 'o' for the officer; o goes on to puppet.js.
export const one = (k, i, o) => actor(k, k.era.sheet + (i === 'o' ? i : i % 3), { hat: mood.hats, seed: typeof i === 'number' ? i * 3 : 5, ...o });
// A picture squeezed (+) or stretched (-) about its feet, as if it had some give.
const give = (c, x, y, q, draw) => { c.save(); c.translate(x, y); c.scale(1 + q * 0.6, 1 - q); c.translate(-x, -y); draw(); c.restore(); };
// A small sheep on a path: a springy trot, a stretch when it leaps, a squash when it lands. jump: [when, how long, how high].
function sheep(k, path, { z, S, y = 0, pose, jumps = [], face = [], hurry = 1 }) {
  const { c, e, t } = k, p = along(path, t), v = (along(path, t + 0.03).far - along(path, t - 0.03).far) / 0.06, go = clamp(v / (S * 0.8), 0, 1), ph = p.far / (S * 0.95 * hurry); let q = 0, h = y, air = false, tip = 0, dir = p.dir || 1; for (const [t0, d] of face) if (t >= t0) dir = d;
  for (const [a, d, H] of jumps) { const u = at(t, a, a + d); if (u > 0 && u < 1) { air = true; h += H * 4 * u * (1 - u); q -= 0.13 * Math.sin(u * Math.PI); tip = -0.3 * (1 - 2 * u); } else if (t <= a) q += 0.16 * hop(t, a - 0.22, 0.24); else q += 0.2 * Math.exp(-(t - a - d) * 7) * Math.cos((t - a - d) * 16); }
  if (!air) { h += go * S * 0.07 * Math.abs(Math.sin(ph * tau)); q += go * 0.05 * Math.cos(ph * 2 * tau) + 0.012 * Math.sin(t * 3); tip = go * 0.05 * Math.sin(ph * tau); }
  blot(c, e, p.x, 0, z, S * 0.4, 0.4); const X = e.X(p.x, z), Y = e.Y(h, z); give(c, X, Y, q, () => small(c, little(), air ? 'leap' : go > 0.15 ? 'walk' + Math.floor(ph * 4 + 80) % 4 : pose || 'stand', X, Y, S / 60 * e.s(z), { flip: dir < 0, turn: tip * dir })); return { x: p.x, y: h, dir, tip };
}
function thing(k, name, x, y, z, u, o = {}) { const { c, e } = k; if (o.shade !== 0) blot(c, e, x, o.floor ?? 0, z, 60 * u, 0.36); const X = e.X(x, z), Y = e.Y(y, z); give(c, X, Y, o.squash || 0, () => prop(c, name, X, Y, u * e.s(z), o)); }
// Something in both hands of h: carried, it follows them.
const between2 = h => [(h.near[0] + h.far[0]) / 2 + h.d * 3, (h.near[1] + h.far[1]) / 2];
const wool = (c, x, y, r, col = '#f6f2ea') => { if (r > 0) for (const [a, b, q] of [[-0.8, 0.1, 0.62], [0.8, 0.1, 0.62], [-0.45, -0.45, 0.66], [0.45, -0.45, 0.66], [0, -0.7, 0.66], [0, 0, 0.8]]) { disc(c, x + a * r, y + b * r + r * 0.1, r * q, 'rgba(120,120,140,.45)'); disc(c, x + a * r, y + b * r, r * q, col); } };
// What somebody thinks, in a small balloon over their head.
export function say(k, x, y, z, text, a, b, col = '#1b1f2a') {
  const { c, e, t } = k, u = at(t, a, a + 0.22) * (1 - at(t, b - 0.2, b)); if (u <= 0) return; const r = (k.full ? 15 : 13) * (0.6 + 0.4 * u), X = clamp(e.X(x, z), -e.W / 2 + r + 6, e.W / 2 - r - 6), Y = e.Y(y, z) - r * 1.5;
  c.save(); c.globalAlpha *= u; c.beginPath(); c.arc(X, Y, r, 0, tau); c.moveTo(X - r * 0.35, Y + r * 0.8); c.lineTo(X, Y + r * 1.55); c.lineTo(X + r * 0.35, Y + r * 0.8); c.fillStyle = 'rgba(0,0,0,.35)'; c.translate(1.5, 2.5); c.fill(); c.translate(-1.5, -2.5); c.fillStyle = '#fffaf0'; c.fill(); c.strokeStyle = '#1b1f2a'; c.lineWidth = 1.4; c.beginPath(); c.arc(X, Y, r, 0, tau); c.stroke();
  if (text === 'heart') { c.translate(X, Y + r * 0.06); c.scale(r * 0.52, r * 0.52); c.beginPath(); c.moveTo(0, 0.95); c.bezierCurveTo(-1.5, -0.1, -0.95, -1.15, 0, -0.42); c.bezierCurveTo(0.95, -1.15, 1.5, -0.1, 0, 0.95); c.fillStyle = '#ff4f6d'; c.fill(); }
  else { c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = plateFont(r * (text.length > 1 ? 1.1 : 1.5)); c.fillText(text, X - r * 0.05, Y + r * 0.08); }
  c.restore();
}
function hearts(k, x, y, z, a, b, n = 3) { const { c, e, t } = k; for (let i = 0; i < n; i++) { const u = at(t, a + i * 0.7, a + i * 0.7 + 2.4); if (u <= 0 || u >= 1 || t > b + 2) continue; const s = e.s(z) * k.T * (0.07 + 0.04 * u); c.save(); c.globalAlpha *= Math.min(1, u * 5, (1 - u) * 3); c.translate(e.X(x + (i - 1) * k.T * 0.16 + 5 * Math.sin(u * 6 + i), z), e.Y(y + u * k.T * 0.5, z)); c.scale(s, s); c.beginPath(); c.moveTo(0, 0.95); c.bezierCurveTo(-1.5, -0.1, -0.95, -1.15, 0, -0.42); c.bezierCurveTo(0.95, -1.15, 1.5, -0.1, 0, 0.95); c.fillStyle = '#ff4f6d'; c.fill(); c.lineWidth = 0.18; c.strokeStyle = '#ffe3e8'; c.stroke(); c.restore(); } }
export const puff = (k, x, y, z, a, r) => { const u = at(k.t, a, a + 0.8); if (u <= 0 || u >= 1) return; const { c, e } = k; for (let i = 0; i < 6; i++) { const q = i * tau / 6; glow(c, e.X(x + Math.cos(q) * r * u, z), e.Y(y + Math.abs(Math.sin(q)) * r * 0.5 * u, z), r * (0.3 + 0.4 * u) * e.s(z), '#d8cbb8', 0.6 * (1 - u)); } };

// ---------- the events ----------
// Where the mistletoe hangs in the hangar, and how tall the two under it are.
export const mistle = e => ({ x: e.open * (e.full ? -0.66 : -0.45), z: e.full ? 60 : 24, tall: e.full ? 110 : 92 });
function mistletoe(k) {
  const { t, end, e, full } = k, m = mistle(e), H = m.tall, z = m.z, A = q => m.x - H * q, B = q => m.x + H * q, [k0, k1] = [[5, 9.4], [9.6, 12.3], [10.4, 13]][end], coy = u => ({ chest: -0.04, head: -0.24 + 0.05 * Math.sin(u * 5), armR: 2.15, foreR: 1.75 + 0.14 * Math.sin(u * 11), armL: 0.1, foreL: 0.2, legL: 0.16 + 0.08 * Math.sin(u * 2.4) });
  const bob = u => 0.035 * Math.sin(u * 2.6), hugA = u => ({ hips: bob(u), chest: -0.1, head: -0.12 + 0.05 * Math.sin(u * 1.7), armL: 1.2, foreL: 0.75, armR: 1.0, foreR: 0.95, legL: 0.12, shinL: -0.05, legR: -0.16, footR: 0.14 }), hugB = u => ({ hips: -bob(u), chest: -0.08, head: 0.16 + 0.05 * Math.sin(u * 1.7), armL: 1.75, foreL: 0.42, armR: 1.55, foreR: 0.6, legL: 0.1, legR: -0.1, shinR: -1.75 * settle(at(u, 0.5, 1)) + 0.12 * Math.sin(u * 3), footR: -0.3 });
  const lean = { chest: -0.17, head: 0.05, armL: 0.7, foreL: 0.7, armR: 0.3 }, S = 0.29, L = 0.22, C = 0.115;
  const pa = [[0.1, A(1.5)], [2.7, A(S)]], pb = [[0.3, B(2.2)], [3.2, B(S)]], ka = [[2.9, POSE.up], [3.9, coy]], kb = [[3.3, POSE.up], [4.1, coy, 0.5]], fa = [], fb = [];
  if (end === 1) { pa.push([4.8, A(S)], [5.4, A(L)], [5.8, A(L)], [6.15, A(0.5)], [8.9, A(0.5)]); pb.push([4.8, B(S)], [5.4, B(L)], [5.8, B(L)], [6.15, B(0.55)], [8.9, B(0.55)]); ka.push([4.8, lean], [5.75, startle, 0.22], [6.6, POSE.hip], [7.3, POSE.up], [8.3, laugh]); kb.push([4.8, lean], [5.8, startle, 0.22], [6.7, coy], [8.2, laugh]); fa.push([5.76, 1], [6.6, -1], [8.1, 1]); fb.push([5.8, -1], [6.7, 1], [8, -1]); }
  if (end === 2) { const n1 = 3.8, n2 = 7.3; pa.push([n1, A(S)], [n1 + 0.6, A(L)], [n2, A(L)], [n2 + 0.5, A(0.17)], [8, A(0.17)], [8.4, A(S)]); pb.push([n1, B(S)], [n1 + 0.6, B(L)], [n2, B(L)], [n2 + 0.5, B(0.17)], [8, B(0.17)], [8.4, B(S)]); ka.push([n1, lean], [4.9, u => ({ chest: 0.12, head: 0.05 })], [n2, lean], [8, startle, 0.22], [8.6, { ...POSE.hip, head: -0.05 }], [9.6, lean]); kb.push([n1, lean], [5.1, POSE.hip], [n2, lean], [8.05, startle, 0.22], [8.7, POSE.shrug], [9.6, lean]); fa.push([full ? 4.3 : 4.8, -1], [full ? 5 : 5.75, 1], [8.05, 1]); fb.push([full ? 5.3 : 6, 1], [7.1, -1], [8.1, 1], [8.95, -1]); }
  pa.push([k0 - 0.5, A(end === 1 ? 0.5 : S)], [k0, A(C)], [k1, A(C)], [k1 + 0.5, A(0.24)], [k1 + 0.75, A(0.24)], [k1 + 2.6, A(1.7)]); pb.push([k0 - 0.5, B(end === 1 ? 0.55 : S)], [k0, B(C)], [k1, B(C)], [k1 + 0.5, B(0.24)], [k1 + 1.1, B(0.24)], [k1 + 2.8, B(2)]);
  ka.push([k0 - 0.3, hugA, 0.5], [k1 - 0.1, { head: -0.1, armL: 1.25, foreL: 0.1 }], [k1 + 0.9, u => ({ armL: 2.5 + 0.25 * Math.sin(u * 13), foreL: 0.9, head: 0.12 })]); kb.push([k0 - 0.2, hugB, 0.5], [k1 - 0.1, { head: -0.05, armL: 1.25, foreL: 0.1 }], [k1 + 0.55, wave], [k1 + 1.3, u => ({ head: 0.1 + 0.08 * Math.sin(u * 8), armL: 0.5 * Math.sin(u * 8) })]);
  fa.push([k1, 1], [k1 + 1.55, 1], [k1 + 2, -1]); fb.push([k1, -1]);
  if (end === 2) for (const [a, b, dir] of [[4.4, 7, 1], [7.7, 10, -1]]) if (between(t, a - 0.5, b + 0.5)) traffic(k, [[a - 0.5, -dir * e.open * 1.6], [b + 0.5, dir * e.open * 1.6]], z + 26, dir);
  const o = { z, tall: H, hat: null }, out = 1 - at(t, k1 + 2, k1 + 2.4); actor(k, 'b', { ...o, z: z + 1, tall: H * 0.96, path: pb, keys: kb, face: fb, seed: 7, alpha: Math.min(at(t, 0.3, 0.6), out) }); actor(k, 'a', { ...o, path: pa, keys: ka, face: fa, seed: 2, alpha: Math.min(at(t, 0.1, 0.4), out) }); hearts(k, m.x, H * 1.02, z, k0 + 0.4, k1);
  if (end === 1 && between(t, 3.3, 9.4)) { // somebody with their arms full walks right in between
    const X0 = B(2.3), h = one(k, 2, { z: z - 8, tall: H * 0.94, alpha: Math.min(at(t, 3.3, 3.7), 1 - at(t, 8.9, 9.3)), path: [[3.3, X0], [5.7, B(0.06)], [7.5, B(0.06)], [9.2, X0]], face: [[6.3, 1], [6.95, -1]], keys: [[3.2, POSE.hold], [5.75, u => ({ ...POSE.hold, head: 0.1, chest: 0.05 })], [6.35, { ...POSE.hold, head: -0.12 }], [6.95, u => ({ ...POSE.hold, armL: 0.9, armR: 0.8, head: -0.3, chest: -0.1, y: 5 * hop(u, 0, 0.25) })], [7.5, { ...POSE.hold, chest: -0.3 }]] }), [x, y] = between2(h);
    thing(k, 'gift1', x, y - H * 0.16 + 1.5 * Math.sin(t * 9), z - 10, H * 0.0044, { shade: 0, turn: -0.06 * h.d + (between(t, 5.7, 7.2) ? 0.05 * Math.sin(t * 20) : 0) }); say(k, B(0.06), H * 1.14, z, '!', 5.85, 7.4, '#c9252f'); say(k, A(0.55), H * 1.1, z, '♪', 6.8, 8.2);
  }
  if (end === 2) { say(k, B(0.36), H * 1.1, z, '…', 8.6, 9.5); say(k, A(0.3), H * 1.12, z, 'heart', 9.6, 10.4); } else if (end === 0) say(k, B(0.28), H * 1.08, z, 'heart', 3.7, 4.7);
}
// The two of them while nothing on the page moves.
export const embrace = (c, e) => mistletoe({ c, e, t: 6.4, end: 0, full: e.full });
// The worst moment to drive past: a forklift with the presents, or in the cave a cart and somebody pushing it.
function traffic(k, path, z, dir) {
  const { c, e, t } = k, big = e.full ? 1.15 : 0.95, { x, far } = along(path, t), bump = Math.abs(Math.sin(far / 23)) * 1.6;
  if (!k.stage) { one(k, 1, { z, tall: k.T * 1.1, path: path.map(([a, q]) => [a, q - dir * 76 * big]), keys: [[-9, u => ({ ...POSE.push, legL: undefined, shinL: undefined, legR: undefined, shinR: undefined, footR: undefined, chest: -0.3 + 0.04 * Math.sin(far / 12) })]] }); thing(k, 'wagon0', x, bump, z - 2, big * 0.98, { flip: dir < 0, turn: 0.025 * Math.sin(far / 17), up: 10 }); return; }
  const M = models(), f = forklift(k.era), L = e.keep('forklamps', () => M.lamps({ ...k.era.lights, amb: 0.5 })), at3 = { at: [x, bump * 0.7, z + 6], turn: [0, dir > 0 ? -0.16 : Math.PI + 0.16, 0], scale: big }, w = Math.sin(far / 19); blot(c, e, x, 0, z, 60 * big, 0.5);
  M.draw(c, e.P, f.body, at3, L, { seam: 0.6 }); M.draw(c, e.P, f.forks, { ...at3, at: [x, 9 + bump * 0.7, z + 6] }, L, { seam: 0.6 });
  one(k, 1, { z, tall: k.T * 0.82, y: 14 * big + bump, shade: 0, path: [[0, x - dir * 14 * big]], face: [[-1, dir]], keys: [[-9, u => ({ ...POSE.sit, chest: -0.04 + 0.03 * w, head: 0.05 * w, ...(Math.abs(x - mistle(e).x) < k.T * 1.6 ? { armL: 2.4, foreL: 0.5 + 0.4 * Math.sin(t * 10) } : {}) })]] });
  thing(k, 'gift0', x + dir * 62 * big, 12 + bump, z - 6, 0.66 * big, { shade: 0 }); thing(k, 'gift2', x + dir * 60 * big, 12 + 42 * big + bump * 1.8, z - 7, 0.56 * big, { shade: 0, turn: 0.08 * Math.sin(far / 19 - 0.8), up: 0 });
}
export const treeAt = (e, h) => ({ x: e.full ? h.half * 0.07 : e.open * 0.68, z: e.full ? 70 : 30, tall: e.full ? 210 : 158 });
// On a phone the robot stands in front of the middle, so there it happens before the tree, coming in from the right.
function shake(k) {
  const { t, end, c, e, T } = k, tr = treeAt(e, k.h), d = e.full ? 1 : -1, X = e.full ? tr.x - tr.tall * 0.52 : tr.x + T * (end === 1 ? -0.36 : 0.06), z = e.full ? 6 : -6, from = X - d * T * (e.full ? 3 : 2), u = 0.5 * T / 76, gx0 = X + d * T * 0.56, Y = X - d * T * 0.86, fin = k.len;
  const wary = u => ({ ...POSE.hold, armL: 1.15, foreL: 0.5, armR: 1.05, foreR: 0.6, chest: 0.12, head: 0.02 + 0.05 * Math.sin(u * 6) }), keys = [[2.15, POSE.crouch, 0.5], [2.85, POSE.hold, 0.5], [3.35, u => ({ ...POSE.hold, head: -0.2, armL: 0.75, foreL: 1.2 })], [3.75, rattle, 0.35]], path = [[0, from], [2.1, X]], face = [];
  let bx = gx0, by = 0, turn = 0, squash = 0;
  if (end === 0) { keys.push([5.5, u => ({ ...POSE.hold, ...startle(u), armL: 0.7, foreL: 1.3, armR: 0.6, foreR: 1.3 }), 0.2], [6.3, { ...POSE.hold, head: -0.3, chest: -0.12 }], [7.3, { ...POSE.crouch, head: 0.1 }, 0.45], [7.9, { ...POSE.shrug, chest: 0.12 }, 0.4], [8.5, u => ({ chest: -0.2, head: 0.1, armL: 0.5 + 0.12 * Math.sin(u * 9), foreL: 1.1, armR: 0.45, foreR: 1.1, y: 3 * Math.abs(Math.sin(u * 9)) })]); path.push([8.3, X], [10.1, from]); face.push([8, -d], [8.2, d]); }
  if (end === 1) { keys.push([6.7, { ...POSE.hold, armL: 0.95, foreL: 0.75, armR: 0.85, foreR: 0.8 }], [7.6, rattle, 0.35], [9.6, laugh], [10.3, POSE.crouch, 0.5], [10.95, wave]); path.push([11.3, X], [12.3, lerp(X, from, 0.5)]); face.push([6.7, -d], [10.1, d], [10.9, -d]); }
  if (end === 2) { keys.push([5.6, u => ({ ...POSE.hold, head: -0.28 })], [6.2, wary, 0.25], [7.45, startle, 0.2], [8, u => ({ chest: -0.28, armL: 2.3 + 0.3 * Math.sin(u * 16), foreL: 0.7, armR: 2.1 - 0.3 * Math.sin(u * 16), foreR: 0.8, head: 0.2 })]); path.push([7.45, X], [7.75, X - d * T * 0.3], [7.95, X - d * T * 0.3], [9.4, from - d * T * 0.5]); }
  if (end === 1 && t > 5) { one(k, 1, { z: z + 5, alpha: Math.min(at(t, 5, 5.3), 1 - at(t, fin - 0.4, fin)), path: [[5, from], [6.6, Y], [10.9, Y], [12.4, from]], keys: [[5.9, POSE.up], [6.8, { chest: -0.14, armL: 0.9, foreL: 0.8, armR: 0.75, foreR: 0.9 }], [7.6, u => rattle(u + 0.18), 0.35], [9.6, laugh], [10.6, wave]], face: [[10.95, -d]] }); say(k, Y, T * 1.14, z, '!', 6.2, 7.1, '#c9252f'); }
  const h = one(k, 0, { path, keys, face, z, alpha: Math.min(at(t, 0, 0.3), 1 - at(t, fin - 0.5, fin)) }), [hx, hy] = between2(h), lift = settle(at(t, 2.75, 3.25)), low = hy - T * 0.17, down = end === 0 ? settle(at(t, 7.4, 7.85)) : end === 1 ? settle(at(t, 10.35, 10.85)) : 0;
  const held = lift * (1 - down); if (t > 2.7) { const mx = end === 1 ? lerp(hx + d * T * 0.1, (X + Y) / 2, settle(at(t, 6.75, 7.2)) * (1 - at(t, 10, 10.4))) : hx + d * T * 0.1; bx = lerp(gx0, mx, held); by = Math.max(0, lerp(0, low, held)); turn = held * (between(t, 3.75, 5.5) || (end === 1 && between(t, 7.6, 9.6)) ? 0.2 * Math.sin(t * 17 + 0.5) : 0.05 * Math.sin(t * 2)) + 0.1 * hop(t, 2.75, 0.5) * d; }
  if (down >= 1 || t < 2.75) squash = down ? 0.16 * Math.exp(-(t - 7.8) * 6) * (end === 0 ? 1 : 0) : 0;
  if (end === 0) { // something falls out and bounces away
    const q = t - 5.5; if (between(q, 0, 2.4)) { const w = [[0, 0.42, 0.62], [0.42, 0.42, 0.3], [0.84, 0.32, 0.14], [1.16, 0.24, 0.05]], j = w.findLast(v => q >= v[0]), v = (q - j[0]) / j[1], hh = v < 1 ? j === w[0] ? 0.55 * (1 - v * v) : j[2] * 4 * v * (1 - v) : 0, [a, b] = e.at(hx + d * T * (0.18 + 0.8 * (1 - (1 - Math.min(1, q / 2.2)) ** 2)), T * hh, z - 3), r = T * 0.13; give(c, a, b, 0.3 * Math.max(0, 1 - v * 7) * (j === w[0] ? 0 : 1), () => { c.globalAlpha *= 1 - at(q, 2, 2.4); disc(c, a, b - r, r, fade(c, a - r, b - r * 2, a + r, b, '#ffe28a', '#ffb52e', '#a8610c')); disc(c, a - r * 0.3 * Math.cos(q * 6), b - r * 1.3, r * 0.24, 'rgba(255,255,255,.8)'); c.globalAlpha = 1; }); } say(k, X, T * 1.16, z, '!', 5.6, 7, '#c9252f'); say(k, X, T * 1.16, z, '…', 7.95, 8.9);
  } else say(k, X, T * 1.16, z, '?', 3.9, 5.2);
  if (end === 2) { if (between(t, 6.05, 7.5)) { turn = 0.24 * Math.sin(t * 27); by += 3 * Math.abs(Math.sin(t * 23)); } if (t > 7.5) { const x0 = X + d * T * 0.42, f = t - 7.5, fall = 0.28; if (f < fall) { bx = x0; by = low * (1 - (f / fall) ** 2); } else { const n = 0.52, g = Math.max(0, f - fall - 0.25), i = Math.floor(g / n), v = (g / n) % 1, j = clamp((v - 0.24) / 0.76, 0, 1), done = Math.min(6, i); bx = x0 - d * T * 0.72 * (done + (i < 6 ? j : 0)); by = i < 6 ? T * 0.34 * 4 * j * (1 - j) : 0; turn = -d * 0.22 * Math.sin(j * tau) * (i < 6 ? 1 : 0); squash = f < fall + 0.25 ? 0.3 * Math.exp(-(f - fall) * 9) : j <= 0 ? 0.26 * Math.sin(Math.min(1, v / 0.24) * Math.PI) : -0.14 * Math.sin(j * Math.PI); } } say(k, X, T * 1.16, z, '!', 6.3, 7.5, '#c9252f'); }
  if (end === 1) say(k, X, T * 1.16, z, '♪', 8, 9.6);
  if (t < fin - 0.05) thing(k, 'gift2', bx, by, z - 4, u, { turn, up: 30, squash });
}
function reindeer(k) {
  const { t, end, c, e, T } = k, full = e.full, U = full ? 0.72 : 0.46, n = full ? 3 : 2, x0 = full ? e.open * 0.02 : -e.open * 0.02, lead = x0 + (n - 0.65) * 118 * U, z = 52, X = lead + 62 * U + T * 0.5, from = Math.min(e.W / 2 + T * 0.4, X + T * 3.6), far = T * 1.1, sled = [[5, 0], [7.6, far], [8.5, far], [11, 0]], roll = end === 1 ? along(sled, t).x : 0, leave = [9.4, 11.6, 10][end];
  moved.sleigh = roll; moved.hide.add('deer');
  const chew = 0.05 * Math.sin(t * 11), neck = (0.16 + (between(t, 3, 4.9) ? chew : 0)) * (settle(at(t, 2.7, 3.2)) - settle(at(t, 4.7, 5.2))) + (end === 0 ? 0.55 * hop(t, 5.1, 0.6) - 0.24 * settle(at(t, 5.6, 6)) * (1 - at(t, 8.6, 9.2)) + (between(t, 7, 8.6) ? 0.07 * Math.sin(t * 9) : 0) : 0) + (end === 1 ? 0.2 * (settle(at(t, 4.8, 5.4)) - settle(at(t, 7.6, 8.1))) : 0) + (end === 2 ? -0.16 * (settle(at(t, 5.4, 5.9)) - settle(at(t, 9, 9.6))) : 0) + 0.02 * Math.sin(t * 1.4);
  const D = herd(k, 'deer', { path: end === 1 ? sled.map(([a, q]) => [a, lead + q]) : [[0, lead]], face: end === 1 ? [[-1, 1], [8.5, 1]] : [[-1, 1]], z, u: U, neck, pitch: end === 1 ? 0.05 * (at(t, 5, 5.5) - at(t, 7.2, 7.8)) : 0, step: 60 });
  const path = [[0, from], [2.4, X]], face = [], keys = [[2.2, { ...POSE.reach, armL: 1.55 }], [4.7, laugh]]; let bald = false;
  if (end === 0) { bald = t > 5.42; keys.push([5.45, u => ({ head: -0.2, chest: 0.1, armL: 0.9, foreL: 0.8 }), 0.2], [5.9, u => ({ armL: 2.6, foreL: 1.0 + 0.12 * Math.sin(u * 9), head: 0.16 })], [6.6, { ...POSE.up, armL: 1.5, foreL: 0.2 }], [7.4, laugh], [9.1, wave]); path.push([leave, X], [leave + 2.1, from]); }
  if (end === 1) { path.push([5, X], [7.6, X + far], [8.5, X + far], [11, X], [leave, X], [leave + 2.1, from]); face.push([5, -1], [8.4, -1]); keys.push([4.95, startle, 0.2], [5.4, u => ({ ...POSE.push, head: 0.05 + 0.1 * Math.sin(u * 9), legL: undefined, legR: undefined, shinL: undefined, shinR: undefined, footR: undefined, chest: -0.2 })], [7.7, { ...POSE.slump, armL: 0.5 }], [8.35, u => ({ ...POSE.push, legL: undefined, legR: undefined, shinL: undefined, shinR: undefined, footR: undefined, chest: -0.42 })], [11, u => ({ chest: -0.34 + 0.08 * Math.sin(u * 7), head: -0.1, armL: 0.7, foreL: 0.2, armR: 0.6 })]); }
  if (end === 2) { keys.push([5.5, startle, 0.22], [6.1, { armL: 1.9, foreL: 1.5, head: 0.1, chest: 0.16 }], [7, cheer], [9.2, wave]); path.push([5.5, X], [5.85, X + T * 0.3], [leave, X + T * 0.3], [leave + 2, from]); }
  const h = one(k, 0, { path, face, keys, z: z - 4, hat: bald ? null : santa, alpha: Math.min(at(t, 0, 0.3), 1 - at(t, k.len - 0.4, k.len)) });
  if (between(t, 0, 4.7)) { const [a, b] = e.at(h.near[0] - T * 0.04, h.near[1], z - 6), r = T * 0.13 * (1 - 0.7 * at(t, 3.4, 4.7)); c.save(); c.translate(a, b); c.rotate(0.12 * Math.sin(t * 11) * at(t, 3, 3.2)); poly(c, [[-r * 1.5, 0], [r * 0.7, -r * 0.42], [r * 0.7, r * 0.42]], '#ff8a2a', '#8a3c08', 0.8); line(c, [[r * 0.7, 0], [r * 1.4, -r * 0.5]], '#5fbf4a', 2); c.restore(); }
  if (end === 0) { if (bald) { const f = at(t, 5.42, 6.05), s = e.s(z) * U * 1.0, hx = D.nose[0] - 20 * U, hy = D.nose[1] + 21 * U, [a, b] = e.at(lerp(h.crown[0], hx, f), lerp(h.crown[1], hy, f) + T * 0.5 * 4 * f * (1 - f), z - 5), q = f < 1 ? 7 * f : steady(t - 6.05, 0.3) + (between(t, 7, 8.6) ? 0.12 * Math.sin(t * 9 - 0.8) : 0) - 0.12; c.save(); c.translate(a, b); c.rotate(f < 1 ? q * (1 - f) : q); santa(c, { kind: 'crew', n: 0 }, 0, 0, s * 1.25); c.restore(); } say(k, X, T * 1.16, z, '!', 5.8, 7.2, '#c9252f'); say(k, lead + 20 * U, 186 * U, z, '♪', 7.3, 8.8); }
  if (end === 1) { say(k, h.x, T * 1.16, z, '!', 5.2, 6.8, '#c9252f'); puff(k, x0 - 120 * U, 4, z, 5.1, T * 0.6); say(k, h.x, T * 1.16, z, '…', 11, 11.8); }
  if (end === 2) { const a = t < 5.4 ? 0 : 0.15 + 0.85 * up(t, 5.6, 7.2) * (1 - up(t, 8.8, 9.8)), [p, q] = e.at(D.nose[0] - 1.5 * U, D.nose[1], z - 3); c.save(); c.globalCompositeOperation = 'lighter'; glow(c, p, q, T * 1.5 * a, '#ff4a3a', 0.85 * a); glow(c, p, q, T * 0.5 * a, '#ffd0c0', 0.9 * a); c.restore(); say(k, h.x, T * 1.2, z, 'heart', 7, 9); }
}
function salute(k) {
  const { t, end, c, e, T } = k, full = e.full, q = full ? 0.17 : 0.27, u = full ? 0.56 : 0.36, sx = -e.open * q, z = 22, X = sx - T * 0.72, from = Math.max(-e.open - T * 0.4, X - T * 4), leave = [9.8, 11, 11.4][end], fin = 1 - at(t, k.len - 0.4, k.len);
  const crisp = u => ({ ...POSE.salute, chest: 0.09 + steady(u, 0.05, 14, 5) }), proud = { chest: 0.08, head: 0.03, armL: -0.05, foreL: 0.03, armR: -0.05, foreR: 0.03 }, path = [[0, from], [2.5, X]], keys = [[2.4, proud, 0.25], [2.95, crisp, 0.26], [4.9, proud, 0.3]], face = [];
  // the toy rocks on its base when somebody stops short next to it
  if (end === 0) { // it keels over, and has to be caught
    moved.hide.add('soldier'); const f = at(t, 5.1, 5.75), hold = t > 5.75, heave = settle(at(t, 7.5, 8.35)), turn = t < 5.1 ? steady(t - 2.5, 0.03) : hold ? -0.5 * (1 - heave) + (heave < 1 ? 0.035 * Math.sin(t * 13) * (1 - heave) : steady(t - 8.35, 0.09, 11, 2.6)) : -0.5 * f * f;
    keys.push([5.25, startle, 0.22], [5.62, u => ({ ...POSE.push, chest: 0.05 + 0.04 * Math.sin(u * 13), head: 0.25, legL: 0.32, shinL: -0.5, legR: -0.4, shinR: -0.35 + 0.08 * Math.sin(u * 13), armL: 1.75, foreL: 0.3, armR: 1.6, foreR: 0.35 }), 0.24], [7.35, u => ({ ...POSE.push, legL: 0.6, shinL: -0.9, shinR: -0.6 }), 0.3], [7.75, { ...POSE.push, chest: -0.3 }, 0.5], [8.5, u => ({ chest: -0.12 + 0.05 * Math.sin(u * 10), head: -0.15, armL: 0.8 + 0.4 * Math.sin(u * 15), foreL: 1.1, armR: 0.8 - 0.4 * Math.sin(u * 15), foreR: 1.1 })], [9.25, proud, 0.25]); path.push([leave, X], [leave + 1.8, from]); face.push([9.25, -1], [9.55, 1], [9.75, -1]);
    thing(k, 'soldier', sx, 0, 26, u, { turn }); say(k, X, T * 1.18, z, '!', 5.4, 6.9, '#c9252f'); say(k, X, T * 1.18, z, '…', 8.7, 9.6);
  }
  if (end === 1) { // caught at it
    const Y = X - T * 1.05; path.push([6.95, X], [7.2, X + T * 0.12], [leave, X + T * 0.12], [leave + 1.9, from]); face.push([7, -1]); keys.push([5.2, crisp, 0.26], [6.95, startle, 0.2], [7.7, proud, 0.3], [8.2, crisp, 0.26], [9.8, proud, 0.3]);
    if (t > 4.4) one(k, 2, { z: z - 3, alpha: Math.min(at(t, 4.4, 4.7), fin), path: [[4.4, from - T * 0.6], [6.2, Y], [10.2, Y], [12.2, from - T * 0.6]], keys: [[5.9, { chest: -0.16, head: 0.1 }], [6.45, u => ({ armL: 1.5, foreL: 0.15 + 0.3 * Math.sin(u * 9), chest: -0.18 }), 0.3], [7.05, startle, 0.2], [7.7, POSE.shrug], [8.5, u => ({ ...POSE.salute, armL: 1.5, foreL: 1.9 + 0.1 * Math.sin(u * 6), chest: -0.05, legL: 0.1 })], [10.2, u => ({ head: 0.12 * Math.sin(u * 5) })]] });
    say(k, Y, T * 1.18, z, '?', 7.6, 9.2); say(k, X, T * 1.18, z, '!', 7.05, 7.9, '#c9252f');
  }
  const mate = end === 2 && t > 5.3, sip = settle(at(t, 8.5, 9)) - settle(at(t, 10.4, 10.9));
  if (end === 2) { keys.push([5.2, { armL: 0.45, foreL: 1.2, armR: 0.2, foreR: 0.4 }], [5.9, u => ({ chest: -0.12, armL: 1.35, foreL: 0.35 + 0.05 * Math.sin(u * 3), armR: 0.05 })], [7.1, u => ({ chest: -0.2, head: 0.18, armL: 1.45, foreL: 0.35 + 0.1 * Math.sin(u * 11), armR: 0.05 }), 0.3], [7.9, { ...POSE.shrug, armL: 0.5, foreL: 1.0 }], [8.5, u => ({ chest: 0.12, head: 0.24 + 0.02 * Math.sin(u * 8), armL: 0.95, foreL: 1.85, armR: -0.35, foreR: 1.2 })], [10.4, { armL: 0.45, foreL: 1.2, chest: 0.05 }], [10.9, { armL: 0.4, foreL: 1.0 }]); path.push([leave, X], [leave + 1.9, from]); }
  const h = one(k, 'o', { path, keys, face, z, alpha: Math.min(at(t, 0, 0.3), fin) });
  if (mate) { const [a, b] = e.at(h.near[0] + h.d * T * 0.03, h.near[1] + T * 0.04, z - 2), r = T * 0.1 * at(t, 5.3, 5.5); c.save(); c.translate(a, b); c.rotate(-0.35 * sip * h.d); disc(c, 0, 0, r, fade(c, -r, 0, r, 0, '#a4662e', '#7a4a22', '#4a2a10')); c.fillStyle = '#4f8f3a'; c.fillRect(-r * 0.75, -r * 0.95, r * 1.5, r * 0.5); line(c, [[0, -r * 0.4], [-r * 0.75 * h.d, -r * 2.2]], '#dfe6ea', 1.6); c.restore(); say(k, X, T * 1.18, z, '?', 6, 7.1); say(k, sx, 196 * u, 26, '…', 7, 8.4); say(k, X, T * 1.18, z, '♪', 9, 10.8); }
}
function hatThief(k) {
  const { t, end, c, e, T, o } = k, z = 14, S = T * 0.6, X = -o * (k.full ? 0.5 : 0.62), G = o * (k.full ? 0.3 : 0.62), W = k.full ? 1.4 : 0.5, out = o + S, up1 = 2.12, hatU = 1.75 * T * FRAME.tall / CELLS.h;
  const hatAt = (x, y, turn = 0) => { const [a, b] = e.at(x, y, z - 4); c.save(); c.translate(a, b); c.rotate(turn); partyHat(c, { kind: 'crew', n: 42 }, 0, 0, hatU * e.s(z)); c.restore(); };
  // the sheep: in from the left behind the owner, up over their shoulder, and off to the right with it
  const sp = [[0, -o - S], [1.72, X - T * 0.42], [2.55, X + T * 0.62]], sj = [[1.8, 0.72, S * 0.9]], sf = []; if (end === 0) { sp.push([2.6, X + T * 0.62], [6, G], [8.4, G], [10.4, out]); sj.push([7.25, 0.55, S * 0.42]); sf.push([6.15, -1], [8.4, 1]); } else { sp.push([2.6, X + T * 0.62], [end === 1 ? 7.4 : 8.6, out]); sj.push([4.4, 0.5, S * 0.3]); }
  // the owner: hand to a bare head, then after it
  const caught = end === 0 && t > 7.5, bare = t > up1 && !caught, keys = [[2.1, u => ({ head: -0.26, chest: -0.12, armL: 0.7, foreL: 0.9, armR: 0.6, foreR: 1 }), 0.16], [2.55, u => ({ head: 0.12, armL: 2.55, foreL: 1.15 + 0.16 * Math.sin(u * 13) }), 0.3]], path = [[3.25, X]], face = [[-1, 1]], after = u => ({ armL: 1.6 + 0.2 * Math.sin(u * 12), foreL: 0.35, armR: 1.4 - 0.2 * Math.sin(u * 12), foreR: 0.5, chest: -0.3, head: 0.2 });
  if (end === 0) { path.push([5.9, G - T * 0.95]); keys.push([3.2, after], [5.95, u => ({ chest: -0.3, head: 0.1, armL: 0.5, foreL: 0.3, armR: 0.45, y: 0 })], [6.5, u => ({ armL: 1.45, foreL: 0.2 + 0.18 * Math.sin(u * 10), chest: -0.06, head: 0.04 })], [7.3, startle, 0.2], [7.8, u => ({ armL: 2.45, foreL: 1.1, armR: 2.3, foreR: 1.2, head: 0.05 })], [8.5, POSE.hip], [9.1, laugh]); }
  if (end === 1) { path.push([4.9, X + T * W]); keys.push([3.2, after], [4.95, u => ({ chest: -0.42 + 0.07 * Math.sin(u * 8), head: 0.1, armL: 0.55, foreL: 0.1, armR: 0.5, legL: 0.3, shinL: -0.35, legR: -0.1, shinR: -0.2 })], [6.2, POSE.shrug], [7, u => ({ armL: 2.35, foreL: 1.2, armR: 2.2, foreR: 1.3, head: -0.05 }), 0.4], [7.7, u => ({ ...POSE.hip, chest: 0.12, head: 0.1 + 0.06 * Math.sin(u * 5), hips: 0.05 * Math.sin(u * 5) })], [8.9, cheer]); }
  if (end === 2) { path.push([10.6, out + T]); keys.push([3.2, after], [5.3, u => ({ head: 0.1, armL: 1.5 + 0.3 * Math.sin(u * 12), foreL: 0.3, chest: -0.12 }), 0.4], [7, after]); }
  const s = sheep(k, sp, { z: z + 3, S, jumps: sj, face: sf }), h = one(k, 0, { path, keys, face, z: z + 5, alpha: Math.min(at(t, 0, 0.4), 1 - at(t, k.len - 0.4, k.len)), hat: bare ? null : partyHat });
  const mouth = q => [q.x + q.dir * S * 0.78, q.y + S * 0.96 + 1.6 * Math.sin(t * 17)];
  if (bare) { const f = at(t, up1, up1 + 0.2), [a, b] = mouth(s), g = end === 0 ? at(t, 7.12, 7.5) : 0; hatAt(lerp(lerp(h.crown[0], a, f), h.crown[0], g), lerp(lerp(h.crown[1], b, f), h.crown[1], g) + T * 0.45 * 4 * g * (1 - g), 0.12 * s.dir + s.tip * s.dir + 0.16 * Math.sin(t * 15) * (1 - g) - g * 6.2); }
  if (end === 2 && t > 4) { const b = sheep(k, [[4, -o - S], [10.4, out]], { z: z - 4, S, jumps: [[6.2, 0.5, S * 0.35]] }), [p, q] = mouth(b); hatAt(p, q, 0.12 + b.tip + 0.14 * Math.sin(t * 15)); }
  say(k, X, T * 1.22, z, '!', 2.35, 3.4, '#c9252f'); if (end === 0) say(k, h.x, T * 1.24, z, '…', 8.5, 10);
  if (end === 1) { say(k, h.x, T * 1.2, z, '…', 5.4, 6.8); if (t > 7) { const [a, b] = e.at(h.crown[0], h.crown[1] - T * 0.02, z + 2); give(c, a, b, steady(t - 7.35, 0.35, 16, 5), () => wool(c, a, b, T * 0.14 * settle(at(t, 7, 7.4)))); } say(k, h.x, T * 1.3, z, '♪', 7.9, 10); }
  if (end === 2 && h.x < o) say(k, h.x, T * 1.2, z, '?', 5.4, 7);
}
function cork(k) {
  const { t, end, c, e, T, o } = k, z = 20, dx = o * (k.full ? 0.26 : 0.28), X = dx + T * 1.55, Y = X + T * 0.8, bang = [3.6, 3.6, 6.4][end], from = Math.min(o + T * 0.6, X + T * 3), fin = k.len, hit = 4.02;
  if (end === 0) { moved.hide.add('daruma'); thing(k, 'daruma', dx, 0, 26, k.full ? 0.62 : 0.42, { turn: t > hit ? -steady(t - hit, 0.75, 3.8, 0.55) : 0, squash: t > hit ? 0.12 * Math.exp(-(t - hit) * 8) : 0 }); }
  const tug = u => { const q = Math.sin(u * 21) * (0.4 + 0.6 * Math.abs(Math.sin(u * 2.6))); return { chest: 0.12 + 0.05 * q, head: 0.1 + 0.05 * q, armL: 0.75 + 0.05 * q, foreL: 1.2 + 0.1 * q, armR: 0.95 - 0.05 * q, foreR: 1.05 - 0.1 * q, legL: 0.32, shinL: -0.4, legR: -0.12, shinR: -0.2 }; }, pop = u => ({ chest: 0.34 - 0.2 * at(u, 0.2, 0.7), head: -0.05, armL: 1.25, foreL: 0.6, armR: 0.4, foreR: 1.4, legL: 0.5, shinL: -0.3, y: 8 * hop(u, 0, 0.25) }), toast = u => ({ chest: 0.1, head: 0.18, armL: 2.2 + 0.12 * Math.sin(u * 6), foreL: 0.4, armR: 2.3, foreR: 0.4 + 0.2 * Math.sin(u * 6), y: 6 * Math.abs(Math.sin(u * 6)) });
  const kp = [[-1, { armL: 0.6, foreL: 1.1, armR: 0.5, foreR: 1.0 }], [1.7, tug, 0.35]], kq = [[1.6, { chest: -0.1, head: 0.05 }], [2.4, u => ({ armL: 1.0 + 0.1 * Math.sin(u * 8), foreL: 1.4, armR: 0.9, foreR: 1.4, chest: -0.05 })]];
  if (end === 0) { kp.push([bang, pop, 0.12], [4.5, { ...startle(9), chest: 0.05 }, 0.3], [6.2, u => ({ chest: -0.1, armL: 1.3, foreL: 0.6, head: 0.05 })], [7.2, laugh]); kq.push([bang, startle, 0.14], [4.7, u => ({ armL: 1.6, foreL: 0.1, chest: -0.05 })], [6.8, laugh]); }
  if (end === 1) { kp.push([bang, pop, 0.12], [4.3, { ...POSE.up, head: 0.6, armL: 0.6, foreL: 1 }], [6.02, u => ({ head: -0.42 * Math.exp(-u * 3), chest: -0.2 * Math.exp(-u * 3), armL: 0.6, foreL: 0.9, armR: 2.5 * at(u, 0.3, 0.7), foreR: 1.2 + 0.15 * Math.sin(u * 14), legL: 0.35, shinL: -0.6 * Math.exp(-u * 4), shinR: -0.5 * Math.exp(-u * 4) }), 0.1], [7.6, toast]); kq.push([bang, startle, 0.14], [4.3, { ...POSE.up, head: 0.6 }], [6.1, startle, 0.18], [6.7, laugh], [7.8, wave]); }
  if (end === 2) { kp.push([4.4, u => ({ ...tug(u), chest: -0.12, head: -0.3 }), 0.3], [5.2, tug, 0.3], [bang, u => ({ ...pop(u), chest: 0.3 + 0.05 * Math.sin(u * 19), armL: 1.5 + 0.1 * Math.sin(u * 23), foreL: 0.5 }), 0.12], [9.1, { armL: 0.6, foreL: 0.4, armR: 0.5, foreR: 0.4, chest: 0, head: -0.05 }], [9.8, u => ({ armR: 0.6, armL: 1.0, foreL: 1.9 + 0.25 * Math.sin(u * 10), head: -0.04 })]); kq.push([bang, startle, 0.14], [7.1, u => ({ armL: 1.9, foreL: 1.4, armR: 1.7, foreR: 1.5, chest: 0.12 })], [8.6, laugh]); }
  const goes = [[fin - 1.3, 0], [fin, 1]], away = x => [[0, from + (x - X)], [1.5, x], [goes[0][0], x], [fin, from + (x - X)]], al = Math.min(at(t, 0, 0.3), 1 - at(t, fin - 0.3, fin)); kq.push([fin - 1.3, {}]); if (end !== 2) kp.push([fin - 1.3, { armL: 0.6, foreL: 1.1 }]); else kp.push([fin - 1.3, { armL: 0.6, foreL: 0.9 }]);
  actor(k, 'g5', { path: away(Y).map(([a, x]) => [a + 0.15, x]), keys: kq, z: z + 5, alpha: al, seed: 9, hat: null }); const P = actor(k, 'g4', { path: away(X), keys: kp, z, alpha: al, seed: 4, hat: null });
  // the bottle, in the near hand
  const tilt = t < 1.7 ? -0.15 : t < bang ? -0.55 + 0.05 * Math.sin(t * 21) : -0.62 - 0.35 * Math.exp(-(t - bang) * 4) * Math.cos((t - bang) * 14) + (end === 1 ? 0.45 : 0) * (1 - at(t, 7.4, 7.8)), [bx, by] = e.at(P.near[0], P.near[1], z - 3), r = T * 0.05 * e.s(z), dirr = P.d < 0 ? 1 : -1; c.save(); c.globalAlpha *= al; c.translate(bx, by); c.rotate(tilt * dirr); c.fillStyle = fade(c, -r, 0, r, 0, '#2f7a42', '#5fc27a', '#14401f'); c.beginPath(); c.roundRect(-r, -r * 1.8, r * 2, r * 5, r * 0.5); c.fill(); c.fillRect(-r * 0.42, -r * 4.2, r * 0.84, r * 3); c.fillStyle = '#f0c14a'; c.fillRect(-r * 0.5, -r * 3.8, r, r * 1.3); if (t < bang) { c.fillStyle = '#e0b070'; c.fillRect(-r * 0.45, -r * 4.9, r * 0.9, r * 0.9); } c.restore();
  const B = [X - T * 0.32, T * 0.72];
  if (end < 2 && t > bang) { let p = null; if (end === 0) { const u = at(t, bang, hit), v = at(t, hit, 5.3); p = v >= 1 ? null : v > 0 ? [dx + T * 0.55 * v, T * (0.55 + 1.9 * v - 2.45 * v * v)] : [lerp(B[0], dx + T * 0.2, u), T * (0.72 + 0.12 * Math.sin(u * 3) - 0.14 * u)]; } else { const q = (t - bang) / 0.7, u = at(t, 5.5, 6.02), v = at(t, 6.02, 6.9); p = q < 1 ? [B[0] + T * 0.1 * q, T * (0.8 + 7 * q)] : t < 5.5 ? null : u < 1 ? [P.crown[0], T * lerp(4, 1.02, u * u)] : v < 1 ? [P.crown[0] + T * 0.6 * v, T * (1.02 + 1.3 * v - 2.32 * v * v)] : null; } if (p) { const [a, b] = e.at(p[0], Math.max(0, p[1]), z - 4); c.save(); c.translate(a, b); c.rotate(t * 13); c.fillStyle = '#e0b070'; c.strokeStyle = '#5a3a14'; c.lineWidth = 1; c.beginPath(); c.roundRect(-r * 1.1, -r * 1.5, r * 2.2, r * 3, r * 0.5); c.fill(); c.stroke(); c.restore(); } }
  if (t > bang) for (let i = 0; i < (end === 2 ? 30 : 12); i++) { const q = (t - bang - i * (end === 2 ? 0.08 : 0.03)) / 1.1; if (q <= 0 || q >= 1) continue; const s = (noise(i * 3) - 0.5) * T * (end === 2 ? 0.7 : 0.5), [a, b] = e.at(B[0] + (end === 2 ? 0 : -T * 0.3 * q) + s * q, Math.max(0, B[1] + T * ((end === 2 ? 1.1 : 0.4) * q - 1.5 * q * q)), z - 5); disc(c, a, b, r * (0.7 + 0.6 * noise(i)), rgba('#fffbe8', 0.95 * (1 - q * 0.6))); }
  if (end === 2 && t > 7) { const [a, b] = e.at(P.crown[0], P.crown[1], z - 4), g = settle(at(t, 7, 7.7)) * (1 - at(t, fin - 0.4, fin)), s = e.s(z); wool(c, a, b, T * 0.14 * g * s, '#fffdf2'); wool(c, a + P.d * T * 0.07 * s, b + T * 0.2 * s, T * 0.06 * g * s, '#fffdf2'); wool(c, a - T * 0.05 * s, b + T * 0.31 * s, T * 0.08 * g * s, '#fffdf2'); }
  say(k, X, T * 1.22, z, end === 2 ? '?' : '…', 2.2, end === 2 ? 5 : 3.4); if (end === 0) say(k, X, T * 1.24, z, '!', 4.2, 5.8, '#c9252f'); if (end === 1) { say(k, Y, T * 1.22, z, '?', 4.5, 5.8); say(k, X, T * 1.24, z, '!', 6.1, 7.4, '#c9252f'); } if (end === 2) say(k, Y, T * 1.22, z, '♪', 8.4, 9.9);
}
function counting(k) {
  const { t, end, c, e, T, o } = k, z = 16, S = T * 0.7, X = -o * (e.full ? 0.4 : 0.45), fx = o * (e.full ? 0.36 : 0.52), fw = S * 0.8, start = o + S, gone = 1 - at(t, k.len - 0.7, k.len), v = o * 0.55, leap = Math.min(0.62, S * 1.9 / v), shook = [];
  const list = [[0.6, 1], [2.5, 2], [4.4, 3]].map(([t0, n]) => ({ n, t0, over: t0 + (start - fx) / v })), odd = n => n === 3 && end > 0; for (const q of list) if (!odd(q.n)) shook.push(q.over); if (end === 1) shook.push(10.75);
  { const [a, b] = e.at(fx, 0, z + 2), s = e.s(z), w = shook.reduce((n, a) => n + (t > a ? steady(t - a, 0.05, 20, 5) : 0), 0); c.save(); c.globalAlpha *= Math.min(1, t * 2) * gone; c.translate(a, b); c.rotate(w); for (const q of [-0.5, 0.5]) { c.fillStyle = '#8a6238'; c.fillRect(q * fw * 0.3 * s - 2.5, -S * 0.62 * s, 5, S * 0.62 * s); } for (const q of [0.28, 0.52]) { c.fillStyle = '#b98a55'; c.fillRect(-fw * 0.3 * s, -S * q * s - 3, fw * 0.6 * s, 5); } c.restore(); }
  let said = '';
  for (const { n, t0, over } of list) {
    if (t > over - 0.1) said = String(n); if (t < t0) continue; const last = n === 3;
    if (last && end === 2) { const x = t < 0 ? 0 : along([[t0, start], [t0 + (start + o + S) / v, -o - S]], t).x, near = (x - fx) / (S * 0.95), y = Math.abs(near) < 1 ? S * 0.78 * (1 - near * near) : 0, air = y > 0, h = one(k, 1, { path: [[t0, start], [t0 + (start + o + S) / v, -o - S]], z: z - 2, y, tall: T * 0.96, hat: null, keys: [[-1, u => ({ armL: 0.75, foreL: 1.35, armR: 0.6, foreR: 1.4, head: 0.04 })], ...(air ? [[t - 0.55 * at(y, 0, S * 0.5), () => ({ chest: -0.2, armL: 2.3, foreL: 0.4, armR: 2.0, foreR: 0.5, legL: 1.3, shinL: -0.7, legR: -0.7, shinR: -0.9 })]] : [])] }); for (const [q, w, r] of [[1, 0, 0.13], [0.62, 0.1, 0.15], [0.5, -0.02, 0.15]]) { const [a, b] = e.at(h.x + (q === 1 ? h.crown[0] - h.x : 0) + w * T, (q === 1 ? h.crown[1] : y + T * 0.96 * q), z - 3); wool(c, a, b, T * r); } continue; }
    const stop = last ? end === 0 ? X + T * 0.95 : end === 1 ? fx + S * 1.15 : -o - S : -o - S, path = [[t0, start], [t0 + (start - stop) / v, stop]], there = path[1][0]; if (stop < -o && t > there) continue;
    sheep(k, path, { z: z - 2, S, face: [[t0, -1]], jumps: odd(n) ? [] : [[over - leap / 2, leap, S * 0.74]], pose: t > there + 2.4 && end === 0 ? 'sleep' : t > there ? 'look' : 'stand' });
  }
  // the one counting: a finger for each, and the head goes down
  const keys = [[-1, u => ({ armL: 0.4, foreL: 1.0 })]], path = [[0, X]], face = [[-1, 1]], sleepy = end === 1 ? 99 : 7.2, off = t > sleepy; for (const q of list) keys.push([q.over - 0.3, u => ({ armL: 1.75 - 0.4 * at(u, 0.25, 0.5), foreL: 0.1, chest: -0.05, head: 0.08 - 0.14 * hop(u, 0.2, 0.4) }), 0.26], [q.over + 0.75, { armL: 0.3, foreL: 0.8, head: -0.04 * q.n, chest: -0.03 * q.n }]);
  if (end !== 1) { const w = end === 2 ? 1.2 : 0; if (end === 2) keys.push([6.9, u => ({ armL: 2.0, foreL: 1.8 + 0.1 * Math.sin(u * 15), head: 0.02 }), 0.3]); keys.push([sleepy + w, { ...POSE.slump, head: -0.55 }, 1], [sleepy + w + 1.5, { head: 0.12, chest: 0.06, armL: 0.3, foreL: 0.4 }, 0.16], [sleepy + w + 1.9, u => ({ ...POSE.slump, head: -0.6 + 0.05 * Math.sin(u * 2), chest: -0.26 + 0.05 * Math.sin(u * 2), legL: 0.12, shinL: -0.2, legR: -0.02, shinR: -0.16 }), 1.3]); }
  if (end === 1) { // the last one won't, so he shows it how
    const run = [8.2, 10], j0 = 10.1, j = at(t, j0, j0 + 0.8); path.push([run[0], X], [run[1], fx - S * 0.95], [j0, fx - S * 0.95]); keys.push([7.1, POSE.hip], [7.7, u => ({ armL: 1.5, foreL: 0.25 * Math.sin(u * 12), chest: -0.04 }), 0.3], [8.2, {}], [9.85, u => ({ chest: -0.34, armL: -0.7, foreL: 0.2, armR: -0.6, legL: 0.75, shinL: -1.2, footL: 0.45, legR: 0.5, shinR: -1.1, footR: 0.5 }), 0.22], [j0, () => ({ chest: -0.14, head: 0.1, armL: 2.4, foreL: 0.2, armR: 2.1, foreR: 0.3, legL: 1.35, shinL: -0.5, legR: -0.75, shinR: -0.8 }), 0.2], [j0 + 0.72, () => ({ chest: -0.3, armL: 1.2, foreL: 0.4, armR: 0.9, legL: 0.8, shinL: -1.25, footL: 0.45, legR: 0.55, shinR: -1.15, footR: 0.55 }), 0.14], [j0 + 1.1, cheer, 0.4]); if (t > j0) path.push([j0 + 0.8, fx + S * 0.45]);
    one(k, 0, { path: t > j0 ? [[0, lerp(fx - S * 0.95, fx + S * 0.38, j)]] : path, keys, face, z, y: S * 0.86 * 4 * j * (1 - j), alpha: Math.min(at(t, 0, 0.5), gone) }); say(k, X, T * 1.2, z, '…', 7, 8.2); say(k, fx + S * 1.1, S * 1.2, z, '!', 10.8, 12.3, '#c9252f');
  } else one(k, 0, { path, keys, face, z, turn: off ? 0.05 * at(t, sleepy, sleepy + 2) * Math.sin(t * 1.5) : 0, alpha: Math.min(at(t, 0, 0.5), gone) });
  if (said && t < (end === 1 ? 7 : sleepy)) say(k, X, T * 1.2, z, said, 0, 99, '#c9252f'); if (off) { if (end === 2) say(k, X, T * 1.2, z, '?', 7.2, 8.4); say(k, X, T * 1.2, z, 'zz', end === 2 ? 10.3 : 9.1, k.len - 0.7); }
}
function visitor(k) {
  const { t, end, c, e, T, o } = k, z = 18, u = e.full ? 0.62 : 0.42, out = Math.min(o + 100 * u, o * 0.36 + 620 * u), stop = o * 0.36, gap = 140 * u, px = stop - gap;
  const strain = q => ({ chest: 0.3 + 0.05 * Math.sin(q * 9), head: 0.14, armL: 1.45, foreL: 0.12 + 0.08 * Math.sin(q * 9), armR: 1.3, foreR: 0.2, legL: 0.75, shinL: -0.25, footL: -0.2, legR: 0.35, shinR: -0.55 + 0.1 * Math.sin(q * 9), footR: 0.1 }), lead = { armR: -0.55, foreR: 0.15 };
  const cp = [[0.4, out], [4, stop]], pp = [[0.4, out - gap], [4, px]], cf = [], pf = [[4.1, 1]], keys = [[-1, lead], [4.4, strain, 0.45]]; let turn = -0.2 * settle(at(t, 4.4, 4.9)) + (between(t, 4.4, 7) ? 0.04 * Math.sin(t * 9) : 0), slack = t < 4.3 ? 9 : 0, neck = 0.12 * hop(t, 3.9, 0.5) + (between(t, 4.4, 7) ? 0.18 + 0.03 * Math.sin(t * 9) : 0), pitch = between(t, 4.4, 7) ? -0.05 : 0, green = false;
  if (end === 0) { // lets go: down they go, and it comes to say sorry
    const f = at(t, 7, 7.42), g = f * f, get = settle(at(t, 10.3, 11)); turn = f > 0 ? lerp(-0.2, -1.42, g) * (1 - get) + (f >= 1 && get === 0 ? 0.09 * Math.exp(-(t - 7.42) * 6) * Math.cos((t - 7.42) * 20) : 0) : turn; slack = t > 7 ? 22 : slack; const lie = px - T * 0.2; pp.push([7, px], [7.42, lie]); pf.push([7, 1]);
    keys.push([7, q => ({ armL: 2.5, foreL: 0.3, armR: 2.3, foreR: 0.4, legL: 0.9 - 0.5 * at(q, 0.4, 0.8), legR: 0.3, shinL: -0.4, chest: 0.1 }), 0.2], [8, q => ({ armL: 0.4, foreL: 0.2, armR: 2.2, foreR: 0.3, legL: 0.5, shinL: -0.9, legR: 0.05, head: -0.12 })], [9.2, q => ({ armL: 1.5 + 0.25 * Math.sin(q * 11), foreL: 0.9, armR: 1.2 - 0.2 * Math.sin(q * 11), foreR: 1.0, legL: 0.6 + 0.2 * Math.sin(q * 9), shinL: -0.9, legR: 0.3 - 0.2 * Math.sin(q * 9), shinR: -0.5, head: -0.1 })], [10.4, { armL: 0.6, foreL: 0.8 }], [11.1, wave]);
    cp.push([7.7, stop], [8.9, lie + 118 * u], [11, lie + 118 * u], [13.4, out]); neck = t > 7 ? 1.05 * (settle(at(t, 8.7, 9.2)) - settle(at(t, 10.2, 10.7))) + (between(t, 9.2, 10.2) ? 0.06 * Math.sin(t * 12) : 0) : neck; pitch = t > 7 ? 0 : pitch;
  }
  if (end === 1 && t > 6.9) { green = true; slack = 18; turn = -0.2 * (1 - settle(at(t, 6.9, 7.3))); pp.push([8.3, px], [12.4, -o - T]); cp.push([8.5, stop], [12.4, -o - T + gap]); keys.push([6.9, POSE.hip, 0.3], [7.4, q => ({ armL: 1.45, foreL: 0.3 + 0.22 * Math.sin(q * 9), armR: 0.4, foreR: 0.8, chest: -0.05 })], [8.3, q => ({ armR: -0.85, foreR: 0.1 + 0.2 * Math.sin(q * 9), chest: -0.12, head: 0.06 })]); neck = t < 8.5 ? 0.3 * settle(at(t, 7.4, 7.9)) : 0.12; pitch = 0; }
  if (end === 2 && t > 7) { cp.push([7, stop], [10.6, out + 200 * u]); pp.push([7.15, px], [10.75, out + 200 * u - gap]); cf.push([6.9, 1]); slack = 0; turn = lerp(-0.2, 0.16 + 0.05 * Math.sin(t * 14), settle(at(t, 7, 7.3))); keys.push([7, q => ({ chest: 0.24, head: 0.1, armL: 1.6, foreL: 0.05, armR: 1.4, foreR: 0.1, legL: 1.0 + 0.1 * Math.sin(q * 14), shinL: -0.5, footL: -0.45, legR: 0.75, shinR: -0.35, footR: -0.35 }), 0.2]); neck = 0; pitch = -0.03; }
  if (end === 2 && t > 7) for (const q of [7.2, 7.8, 8.4]) puff(k, along(pp, q).x, 2, z - 2, q, T * 0.4);
  const C = herd(k, 'camel1', { path: cp, face: cf, z: z + 2, u, neck, pitch }), h = one(k, 0, { path: pp, face: pf, keys, z, turn });
  { const back = t < 4.1 || (end === 1 && t > 8.4), H = back ? h.far : h.near, hold = !(end === 0 && t > 7 && t < 11), a = hold ? e.at(H[0], H[1], z) : e.at(C.nose[0] - 14 * u, Math.max(3, C.nose[1] - 62 * u), z), b = e.at(C.nose[0] + (C.side < 0 ? 16 : -16) * u, C.nose[1] - 2 * u, z); if (t < 11 || end !== 0) { c.save(); c.beginPath(); c.moveTo(...a); c.quadraticCurveTo((a[0] + b[0]) / 2, Math.max(a[1], b[1]) + (hold ? slack : 2), ...b); c.strokeStyle = '#3a2512'; c.lineWidth = 3.4; c.stroke(); c.strokeStyle = '#d9bf86'; c.lineWidth = 1.8; c.stroke(); c.restore(); } }
  if (green) { const H = t > 8.4 ? h.far : h.near, [a, b] = e.at(...H, z - 3); for (let i = 0; i < 7; i++) line(c, [[a, b + 3], [a + (i - 3) * 2.4 + 1.5 * Math.sin(t * 6 + i), b - 10 - 3 * noise(i)]], i % 2 ? '#7fd24e' : '#4c9a34', 2); }
  say(k, h.x, T * 1.2, z, '…', 5, 6.8); if (end === 0) { say(k, C.x - 60 * u, 156 * u, z, '?', 7.9, 8.9); hearts(k, h.x - T * 0.5, T * 0.5, z, 9.2, 10); } if (end === 1) say(k, C.x - 60 * u, 156 * u, z, 'heart', 7.3, 8.5); if (end === 2) say(k, Math.min(h.x, o - T * 0.4), T * 1.2, z, '!', 7.1, 8.6, '#c9252f');
}

const day31 = () => ['asado', 'party', 'morning'].includes(day.part);
export const EVENTS = [
  { name: 'mistletoe', label: 'Mistletoe', floor: 'hangar', when: () => pieces('mistletoe') && day.part !== 'morning', ends: [11.8, 14.6, 15.6], play: mistletoe, day: '-12-25' },
  { name: 'present', label: 'Shaking a present', floor: 'hangar', when: () => pieces('presents'), ends: [10.2, 12.4, 11], play: shake, day: '-12-25' },
  { name: 'reindeer', label: 'Feeding the reindeer', floor: 'roof', when: () => pieces('sleigh'), ends: [11.6, 13.8, 12.2], play: reindeer, day: '-12-25' },
  { name: 'salute', label: 'Saluting the officer', floor: 'deck', when: () => pieces('toys') && !pieces('lucky'), ends: [11.6, 13, 13.4], play: salute, day: '-12-25' },
  { name: 'hat', label: 'The hat thief', floor: 'hangar', when: () => day.part === 'party' || pieces('flock') && !pieces('crown'), ends: [10.6, 10.6, 12], play: hatThief, day: '-01-03' },
  { name: 'cork', label: 'The cork', floor: 'deck', when: () => pieces('lucky') && day.part !== 'morning' && !pieces('crown'), ends: [9.6, 9, 11.4], play: cork, day: '-01-03' },
  { name: 'counting', label: 'Counting sheep', floor: 'deck', when: () => pieces('year') && !day31() && !pieces('crown'), ends: [13, 13, 12.4], play: counting, day: '-01-03' },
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
  if (e.robot) return; if (!e.still && EVENTS.some(q => q.floor === floor && q.when())) sheet('puppets'); if (e.still) { if (on) { on = null; calm(); } return; }
  if (on && now - on.seen > 5000) finish();
  if (asked && !asked.used && allFloors().length) { const event = EVENTS.find(q => q.name === asked[1]); if (event?.when()) { if (event.floor === floor) { asked.used = true; begin(event, asked[2] ? +asked[2] : undefined); } } }
  if (want && want.event.floor === floor && now > want.from) { begin(want.event, want.end); want = null; }
  if (!on && !want && now > due) { // the floor's front has to be in the window, clear of the bar at the bottom of a phone
    const ground = e.f.top + e.fy - scrollY; if (ground > innerHeight * 0.3 && ground < innerHeight - (e.full ? 20 : 104)) { const list = EVENTS.filter(q => q.floor === floor && q.when()), fresh = list.filter(q => q.name !== lately); if (list.length) begin((fresh.length ? fresh : list)[Math.floor(Math.random() * (fresh.length || list.length))]); }
  }
  if (!on || on.event.floor !== floor) return;
  on.t = asked?.[3] && asked.used ? +asked[3] : on.t + Math.min(0.1, (now - on.at) / 1000); on.at = on.seen = now; const len = on.event.ends[on.end]; const over = on.t >= len; if (over) on.t = len - 0.001; // the last moment once more, so what it borrowed is never missing for a frame
  if (!sheet('puppets').ok) { on.t = 0; return; }
  try { calm(); c.save(); on.event.play({ c, e, h, t: on.t, end: on.end, len, o: e.open, full: e.full, era: e.state.era, stage: e.state.stage ?? 0, T: floor === 'roof' ? (e.full ? 66 : 46) : floor === 'deck' ? (e.full ? 78 : 58) : e.full ? 88 : 74 }); } catch (error) { console.error(error); finish(); } finally { c.restore(); }
  if (over && on) finish();
}
