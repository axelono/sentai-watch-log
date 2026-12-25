// What happens in October: four small events with three endings each, on the joints of puppet.js, in the shape events.js
// asks for. The jump scare is Halloween's own (Axel, 2026-12-25) and stays here.
import { clamp, lerp, tau, noise, disc, line, fade } from './engine.js';
import { mood } from './props.js';
import { along, settle } from './puppet.js';
import { EVENTS, POSE, at, hop, startle, laugh, cheer, wave, steady, one, say, puff, moved } from './events.js';
import { day } from './day.js';
import { figure, maskAt, inflatable, giantAt, air, rodAt, rod, luzMala, spook, costume, grab, windUp } from './spooky.js';

const between = (t, a, b) => t >= a && t < b, RED = '#c9252f', fades = (k, a = 0.35) => Math.min(at(k.t, 0, a), 1 - at(k.t, k.len - a, k.len));
const tiptoe = u => ({ chest: -0.3 + 0.04 * Math.sin(u * 7), head: 0.2, armL: 1.0 + 0.1 * Math.sin(u * 7), foreL: 1.3, armR: 0.8 - 0.1 * Math.sin(u * 7), foreR: 1.4 }), carry = { chest: 0.04, head: 0.08, armL: 1.5, foreL: 0.5, armR: 1.35, foreR: 0.6 };
const flee = u => ({ chest: -0.26, head: 0.2, armL: 2.5 + 0.3 * Math.sin(u * 15), foreL: 0.5, armR: 2.2 - 0.3 * Math.sin(u * 15), foreR: 0.6 });
// A thing thrown up at t0 from (x0, y0), landing at x1 after d seconds; null before and after.
const toss = (t, t0, d, x0, y0, x1, high) => { const u = (t - t0) / d; return u < 0 || u > 1 ? null : { x: lerp(x0, x1, u), y: Math.max(0, y0 * (1 - u) + high * 4 * u * (1 - u)), u }; };
function gourd(k, x, y, z, turn = 0, r = k.T * 0.095) { const { c, e } = k, [a, b] = e.at(x, y, z), q = r * e.s(z); c.save(); c.translate(a, b); c.rotate(turn); disc(c, 0, 0, q, fade(c, -q, 0, q, 0, '#a4662e', '#7a4a22', '#4a2a10')); c.fillStyle = '#4f8f3a'; c.fillRect(-q * 0.75, -q * 0.95, q * 1.5, q * 0.5); line(c, [[0, -q * 0.4], [-q * 0.75, -q * 2.2]], '#dfe6ea', Math.max(1.2, q * 0.24)); c.restore(); }
function wrench(k, x, y, z, turn, r = k.T * 0.2) { const { c, e } = k, [a, b] = e.at(x, y, z), q = r * e.s(z); c.save(); c.translate(a, b); c.rotate(turn); c.lineCap = 'round'; line(c, [[0, -q * 0.5], [0, q * 0.5]], '#1c2126', q * 0.34); line(c, [[0, -q * 0.5], [0, q * 0.5]], '#c3ced6', q * 0.2); for (const s of [-1, 1]) { disc(c, 0, s * q * 0.6, q * 0.28, '#1c2126'); disc(c, 0, s * q * 0.6, q * 0.21, '#c3ced6'); disc(c, 0, s * q * 0.72, q * 0.11, '#3a2a1c'); } c.restore(); }
function boo(k, x, y, z, a, b) { const { c, e, t } = k, u = at(t, a, a + 0.16) * (1 - at(t, b - 0.3, b)); if (u <= 0) return; const s = k.T * 0.44 * e.s(z), [X, Y] = e.at(x, y, z), w = clamp(X, -e.W / 2 + s * 1.2, e.W / 2 - s * 1.2); c.save(); c.globalAlpha *= u; c.translate(w, Y); c.rotate(-0.08 + 0.03 * Math.sin(t * 30) * (1 - at(t, a, a + 0.7))); c.scale(0.6 + 0.4 * settle(at(t, a, a + 0.24)), 0.6 + 0.4 * settle(at(t, a, a + 0.24))); c.font = `italic 800 ${s}px "Saira Condensed","Arial Narrow",Arial,sans-serif`; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = s * 0.24; c.strokeStyle = '#2a0f36'; c.strokeText('BOO!', 0, 0); c.fillStyle = '#ff9a2a'; c.fillText('BOO!', 0, 0); c.restore(); }

// ---------- the jump scare ----------
// One hides behind the wooden stand and leaps out with it; the other only wanted to drink their mate.
function scare(k) {
  if (!k.full) k.T *= 0.88; const { t, end, c, e, T, o, full, len } = k, m = maskAt(e), half = m.h * 0.33, d = full ? 1 : -1, z1 = full ? 6 : -14, x1 = full ? m.x + 60 : o * 0.79, V = x1 + d * (half + T * (full ? 1.15 : 0.68)), edge = -d * (o + T * 0.6), J = 5.3, home = [9.6, 11.4, 12.2][end], away = full ? V + d * T * 5 : d * o * 1.02 + d * T, front = t >= J && t < home + 1.7;
  // where the stand is: behind it all, over the pumpkins in one leap, and carried back at the end
  const f = settle(at(t, J, J + 0.42)), g = settle(at(t, home, home + 1.6)), go = f * (1 - g), arc = Math.sin(at(t, J, J + 0.42) * Math.PI), S = { x: lerp(m.x, x1, go), z: lerp(m.z, z1, go) };
  // how far the one who jumped has stepped out from behind it
  const [s0, s1] = [[6.8, home - 0.6], [7.2, home - 0.7], [99, 100]][end], step = settle(at(t, s0, s0 + 0.5)) * (1 - settle(at(t, s1, s1 + 0.5)));
  const held = front && !(end === 2 && between(t, 6.55, home - 0.35)), lift = T * (0.62 * arc + (held ? 0.2 * Math.min(1, go * 6) * (1 - step) : 0) + 0.05 * Math.sin(at(t, home, home + 1.6) * Math.PI) * 2);
  const tilt = end === 0 ? 0.05 * Math.sin((t - J) * 17) * (1 - at(t, J, J + 1.6)) * f : end === 1 ? -d * 0.1 * settle(at(t, 6.9, 7.3)) * (1 - at(t, home, home + 0.4)) : end === 2 && t > 6.55 ? steady(t - 6.55, 0.22, 7, 1.5) * (1 - at(t, home - 0.35, home)) : 0;
  // the one hiding: comes in behind, peeps out twice, then holds the stand in front of them
  const hidden = t < J || t > home + 1.6, out = [len - 1.7, home + 1.8, 0][end], peep = (hop(t, 2.9, 0.7) + hop(t, 4.1, 0.8)) * T * (full ? 0.5 : 0.36), hideX = m.x - d * T * 0.06, runs = end === 2 && t > 6.5;
  const lurker = (kk, z, more) => one(kk, 1, { z, alpha: fades(k), path: [[0.1, edge], [2.3, hideX], [J, hideX]], face: [[2.3, d]], keys: [[-9, tiptoe], [2.5, { ...POSE.crouch, head: 0.35 }]], ...more });
  if (t < J) moved.behind = (cc, ee) => lurker({ ...k, c: cc, e: ee }, m.z + 10, { y: 0, path: [[0.1, edge], [2.3, hideX], [2.9, hideX], [3.2, hideX + (full ? d * T * 0.46 : -T * 0.42)], [3.55, hideX + (full ? d * T * 0.46 : -T * 0.42)], [3.8, hideX], [4.1, hideX], [4.4, hideX + (full ? d * T * 0.46 : -T * 0.42)], [4.8, hideX + (full ? d * T * 0.46 : -T * 0.42)], [5.05, hideX]] });
  else if (front) moved.hide.add('mask');
  // the one with the mate
  const stroll = u => ({ armL: 0.75, foreL: 1.4 + 0.08 * Math.sin(u * 3), chest: 0.05, head: 0.08 + 0.05 * Math.sin(u * 2) }), sip = u => ({ chest: 0.1, head: 0.2, armL: 0.95, foreL: 1.85, armR: -0.3, foreR: 1.15 }), vk = [[-9, stroll], [4.2, sip]], vp = [[full ? 0.4 : 1.6, full ? away : d * (o + T * 0.6)], [4.3, V]], vf = [[4.3, d]], drops = end === 0 && t > J + 0.16;
  if (end === 0) { vf.push([J + 0.1, -d], [6.2, d]); vk.push([J + 0.14, startle, 0.16], [6.15, flee, 0.2]); vp.push([6.2, V], [7.6, away]); }
  if (end === 1) { vk.push([J + 0.5, sip], [6.6, { chest: 0.02, head: -0.05, armL: 0.8, foreL: 1.4 }], [7.9, u => ({ chest: -0.1, armL: 1.45, foreL: 0.3, head: 0.02 })], [9.7, { armL: 0.2, foreL: 0.4 }], [10.7, u => ({ chest: -0.08, armL: 1.4, foreL: 0.4 })], [11.3, stroll]); vf.push([6.5, -d], [len - 2.2, d]); vp.push([len - 2.2, V], [len, away]); }
  if (end === 2) { vf.push([J + 0.4, -d]); vk.push([J + 0.4, { ...POSE.shrug, armL: 0.8, foreL: 1.4, armR: 0.2 }], [6.9, laugh], [home - 0.9, { ...carry, chest: -0.1 }], [home, carry], [home + 1.6, laugh]); vp.push([home - 0.9, V], [home - 0.3, S.x + d * T * 0.05], [home, x1], [home + 1.6, m.x]); if (t > home + 1.7) moved.behind = (cc, ee) => one({ ...k, c: cc, e: ee }, 0, { z: m.z + 10, alpha: fades(k), path: [[home + 1.6, m.x], [len, edge]], keys: [[-9, stroll]] }); }
  const carrying = end === 2 && t > home - 0.5, draw = () => one(k, 0, { path: vp, face: vf, keys: vk, z: carrying ? S.z + 3 : z1 - 2, y: carrying ? lift * 0.3 : 0, alpha: Math.min(fades(k), full ? at(t, 0.4, 0.8) : 1, end === 0 ? 1 - at(t, 7.25, 7.6) : 1) });
  // the leaper, behind the stand, and the stand
  const leaper = () => { const base = [[-9, carry], [J + 0.4, u => ({ ...carry, chest: 0.04 + 0.05 * Math.sin(u * 17) * (1 - at(u, 0, 1)) })]]; if (runs) { const b = one(k, 1, { z: S.z + 3, path: [[6.9, x1 + d * half * 0.35], [8.3, edge]], face: [[-9, d], [6.75, -d]], keys: [[-9, carry], [6.5, startle, 0.2], [7.0, flee, 0.2]], alpha: 1 }); return b; } if (end === 1) base.push([6.9, { ...carry, head: -0.3, chest: -0.12 }], [8.3, { chest: 0, head: 0.06, armL: 1.2, foreL: 0.4 }], [8.9, u => ({ chest: 0.1, head: 0.2, armL: 0.95, foreL: 1.85, armR: 1.2, foreR: 0.6 })], [10.6, { armL: 1.3, foreL: 0.4 }], [home - 0.3, carry]); if (end === 0) base.push([6.9, u => ({ ...laugh(u), armR: 1.3, foreR: 0.6 })], [home - 0.3, carry]); return one(k, 1, { z: S.z + 3, y: T * 0.5 * arc, path: [[t, S.x + d * (half * 0.35 + (half * 0.75 + T * 0.2) * step)]], face: [[-9, d]], keys: base }); };
  if (!front && moved.was.has('mask')) figure(c, e, m.who, m.who, m.x, m.z, m.h, { tap: null });
  let L = null, H = null; if (front) { if (carrying) H = draw(); if (!(end === 2 && t > 8.3)) if (!runs) L = leaper(); if (runs && t < 8.3) leaper(); figure(c, e, 'mask', m.who, S.x, S.z, m.h, { lift, tilt, tap: null, blinks: true }); }
  if (t >= home + 1.6 && end < 2) moved.behind = (cc, ee) => one({ ...k, c: cc, e: ee }, 1, { z: m.z + 10, alpha: fades(k), path: [[home + 1.6, m.x], [len, edge]], keys: [[-9, u => ({ head: end ? -0.1 : 0.1 })], ...(end ? [] : [[home + 1.7, laugh]])] });
  if (!carrying && !(end === 0 && t > 7.6)) H = draw();
  if (H && !carrying) { if (!drops && !(end === 1 && between(t, 8.6, 10.9)) && !(end === 2 && t > home - 1)) gourd(k, H.near[0] + H.d * T * 0.03, H.near[1] + T * 0.04, z1 - 4, -0.3 * H.d * at(t, 4.3, 4.6)); }
  if (end === 1 && L && between(t, 8.6, 10.9)) gourd(k, L.near[0] + L.d * T * 0.03, L.near[1] + T * 0.04, z1 - 5, -0.35 * d * at(t, 8.9, 9.2));
  if (drops) { // everything they had in their hands goes up
    const G = toss(t, J + 0.16, 1.1, V, T * 0.62, V + d * T * 0.3, T * 0.8); if (G) gourd(k, G.x, G.y + T * 0.08, z1 - 6, G.u * 9); else gourd(k, V + d * T * 0.3, T * 0.08, z1 - 6, 1.6 + steady(t - J - 1.26, 0.5, 9, 3), T * 0.095 * (1 - at(t, len - 0.5, len)));
    for (let i = 0; i < 3; i++) { const q = toss(t, J + 0.16 + i * 0.03, 0.95 + i * 0.16, V, T * 0.5, V + (i - 1) * T * 0.42, T * (0.75 + i * 0.24)), x = V + (i - 1) * T * 0.42; if (q) wrench(k, q.x, q.y + T * 0.05, z1 - 5, q.u * (8 + i * 3) * (i % 2 ? -1 : 1)); else if (t > J) wrench(k, x, T * 0.04, z1 - 5, 1.4 + i * 0.22, T * 0.2 * (1 - at(t, len - 0.5, len))); }
    for (let i = 0; i < 9; i++) { const q = toss(t, J + 0.18, 0.7 + 0.3 * noise(i), V, T * 0.6, V + (noise(i * 3) - 0.5) * T * 1.4, T * (0.4 + 0.6 * noise(i * 5))); if (q) disc(c, ...e.at(q.x, q.y, z1 - 6), T * 0.022, '#8fc46a'); }
  }
  if (end === 2 && between(t, 6.2, 6.3)) { if (full) windUp(e.t); else grab(e.t); }
  boo(k, x1, m.h * (full ? 1.02 : 1.16), z1, J + 0.1, end === 1 ? 6.9 : 6.5); say(k, V, T * 1.18, z1, '♪', 2.6, J); if (end === 0) { say(k, V, T * 1.2, z1, '!', J + 0.15, 6.4, RED); say(k, x1 + d * half, T * 1.24, z1, '♪', 7.4, 8.9); }
  if (end === 1) { say(k, V, T * 1.2, z1, '…', 5.9, 7.4); say(k, x1 + d * (half + T * 0.2), T * 1.24, z1, 'heart', 9.4, 10.6); } if (end === 2) { say(k, x1, m.h * 1.02, z1, '!', 6.6, 7.4, RED); say(k, V, T * 1.2, z1, '♪', 7.6, 9.8); }
}

// ---------- the giant pumpkin ----------
function pumping(k) {
  const { t, end, e, T, full, len } = k, g = giantAt(e), z = g.z - 26, s = full ? 1 : 1, X = g.x + s * g.h * (full ? 0.98 : 0.94), from = X + T * (full ? 5 : 3.2), stop = [7.6, 7.2, 6.6][end], beat = 0.62, n = Math.min(1, at(t, 2.6, stop)), step = Math.floor((t - 2.6) / beat), press = between(t, 2.6, stop) ? Math.sin(((t - 2.6) / beat % 1) * Math.PI) : 0;
  moved.hide.add('giant'); let F = lerp(0.45, 1, n) + 0.03 * press, dx = 0, dy = 0, tilt = 0, sx = 1;
  const work = u => { const q = Math.sin((u / beat % 1) * Math.PI); return { chest: -0.12 - 0.22 * q, head: 0.12, armL: 0.95 - 0.25 * q, foreL: 0.5 + 0.7 * (1 - q), armR: 0.8 - 0.25 * q, foreR: 0.6 + 0.7 * (1 - q), legL: 0.18 + 0.18 * q, shinL: -0.36 * q, legR: -0.08, shinR: -0.32 * q }; };
  const keys = [[2.4, work]], path = [[0, from], [2.4, X]], face = [[2.4, -1]]; let y = 0, turn = 0, zz = z;
  if (end === 0) { keys.push([stop, { ...POSE.hip, chest: 0.1 }], [8.5, u => ({ chest: -0.1, armL: 1.5, foreL: 0.2 + 0.24 * Math.sin(u * 12) })], [10.1, u => ({ chest: 0.2, head: 0.12, armL: 1.5, foreL: 1.2 })], [10.9, laugh]); sx = 1 + 0.03 * Math.sin((t - 8.5) * 12) * (between(t, 8.5, 9.8) ? 1 : 0) + 0.1 * hop(t, 9.95, 0.4); path.push([12, X], [len, from]); puff(k, g.x + g.h * 0.2, g.h * 0.3, g.z - 20, 10.05, g.h * 0.5); say(k, g.x, g.h * 1.02, g.z, '♪', 10.1, 11.6); }
  if (end === 1) { // one stroke too many: it gets away
    const L = 7.9, D = 3.6, u = at(t, L, L + D), wide = full ? 230 : 104; F = t < stop ? F : t < L ? 1.06 + 0.02 * Math.sin(t * 40) : lerp(1.02, 0.4, u ** 0.8); sx = t < L ? 1 + 0.14 * settle(at(t, 6.2, stop)) + 0.012 * Math.sin(t * 37) * at(t, 6.4, stop) : 1;
    if (u > 0 && u < 1) { const w = Math.sin(u * Math.PI); dx = wide * Math.sin(u * tau * 1.5) * w; dy = (full ? 96 : 34) * w * (0.75 + 0.25 * Math.sin(u * 17)); tilt = 0.9 * Math.sin(u * tau * 1.5 + 0.6) * w; for (const q of [0.05, 0.2, 0.35, 0.5, 0.65, 0.8]) { const v = L + D * q, a = Math.sin(q * Math.PI); puff(k, g.x + wide * Math.sin(q * tau * 1.5) * a, (full ? 96 : 34) * a + 12, g.z - 10, v, g.h * 0.36); } }
    keys.push([6.5, u => ({ ...work(u + 6.5 - 2.4), head: 0.3 })], [stop, { ...startle(9), chest: 0.15 }, 0.3], [L, startle, 0.16], [8.5, u => ({ head: 0.36 + 0.1 * Math.sin(u * 5), chest: 0.1, armL: 2.0 + 0.3 * Math.sin(u * 9), foreL: 0.6, armR: 1.6 - 0.3 * Math.sin(u * 9), foreR: 0.8 })], [11.5, POSE.slump], [12.6, work]); path.push([L, X], [8.2, X + T * 0.5], [11.6, X + T * 0.5], [12.4, X], [len - 1.7, X], [len, from]); face.push([8.2, -1], [12.4, -1]); say(k, X, T * 1.2, z, '!', stop, 8.7, RED); say(k, X, T * 1.2, z, '…', 11.6, 12.7);
  }
  if (end === 2) { // it floats, and he hasn't let go
    const rise = settle(at(t, 7.4, 9)) * (1 - settle(at(t, 11.4, 12.9))), bob = Math.sin(t * 2.1); dy = rise * ((full ? 92 : 30) + 4 * bob); dx = rise * (full ? -50 : -12) * Math.sin((t - 7.4) * 0.7); tilt = 0.08 * rise * bob; F = t < stop ? F : 1.04; const hug = g.x + dx + g.h * 0.62, hang = u => ({ chest: 0.12, head: 0.3, armL: 2.7, foreL: 0.1, armR: 2.5, foreR: 0.2, legL: 0.5 * Math.sin(u * 7), shinL: -0.5 - 0.4 * Math.sin(u * 7), legR: -0.5 * Math.sin(u * 7), shinR: -0.5 + 0.4 * Math.sin(u * 7) });
    keys.push([stop, u => ({ ...POSE.reach, head: 0.2 })], [7.3, hang, 0.4], [12.8, u => ({ chest: -0.3 + 0.06 * Math.sin(u * 9), armL: 0.6, foreL: 0.2, armR: 0.5, legL: 0.2, shinL: -0.3 })], [13.8, wave]); path.push([stop, X], [7.2, g.x + g.h * 0.62]); if (t > 7.2) path.push([12.9, g.x + g.h * 0.62], [13.4, X], [len - 1.6, X], [len, from]); if (between(t, 7.2, 12.9)) { path.length = 0; path.push([0, hug]); face.push([7.2, -1]); y = dy; turn = 0.1 * bob * rise; } if (t > 7.2) face.push([13.4, -1]);
    const Q = X + T * 0.1; if (t > 8.4) one(k, 2, { z: z - 2, alpha: Math.min(at(t, 8.4, 8.7), fades(k)), path: [[8.4, from], [10.2, Q], [12.9, Q], [13.2, Q + T * 0.8], [len - 1.4, Q + T * 0.8], [len, from]], face: [[10.2, -1], [13.2, -1]], keys: [[8.4, u => ({ chest: -0.22, armL: 2.2 + 0.3 * Math.sin(u * 13), foreL: 0.5, armR: 2.0 - 0.3 * Math.sin(u * 13) })], [10.3, u => ({ chest: 0.16 + 0.06 * Math.sin(u * 9), head: 0.24, armL: 2.0, foreL: 0.2, armR: 1.8, foreR: 0.3, legL: 0.4, shinL: -0.3, legR: -0.1 })], [13.2, laugh]] }); say(k, g.x, dy + g.h * 0.96, z, '!', 7.9, 9.4, RED);
    if (between(t, 10.3, 12.9)) { const [a, b] = e.at(hug, y + 3, z - 4), [p, q] = e.at(Q - T * 0.2, T * 1.0, z - 4); line(k.c, [[a, b], [p, q]], '#3a2512', 2.6); line(k.c, [[a, b], [p, q]], '#d9bf86', 1.4); }
  }
  // from whatever it was to this, and back
  const now = air(e.t), mix = settle(at(t, 0, 1.4)) * (1 - settle(at(t, len - 1.4, len))); inflatable(k.c, e, g.x, g.z, g.h, lerp(now, F, mix), { dx, dy, tilt, sx: lerp(1, sx, mix) });
  one(k, 0, { path, keys, face, z: zz, y, turn, alpha: fades(k), shade: y > 3 ? 0 : 0.42 });
  if (t < 7 || end === 0 || (end === 1 && t < 7.8)) { const px = X - T * 0.3, a = Math.min(at(t, 1.9, 2.2), 1 - at(t, stop + 0.6, stop + 1)); if (a > 0) { const [x, y0] = e.at(px, 0, z - 3), q = T * 0.12 * e.s(z), down = press * q; k.c.save(); k.c.globalAlpha *= a; line(k.c, [[x - q * 2, y0 - 2], [x - q * 4, y0 - 1]], '#23272e', 2.4); k.c.fillStyle = '#6b1a14'; k.c.fillRect(x - q * 1.5, y0 - q * 1.9 + down, q * 3, q * 1.9 - down); k.c.fillStyle = '#c8302a'; k.c.fillRect(x - q * 1.7, y0 - q * 2.2 + down, q * 3.4, q * 0.5); k.c.restore(); } }
  if (step >= 0 && t < stop && end !== 2) say(k, X, T * 1.18, z, String(step + 1), 2.6, stop);
}

// ---------- trick or treat ----------
const sheeted = (...o) => costume(5)(...o);
function treat(k) {
  const { t, end, c, e, T, o, full, len } = k, z = full ? 8 : 6, bx = o * (full ? 0.1 : 0.2), X = bx + T * (full ? 0.5 : 0.36), Y = X + T * 1.05, small = T * 0.8, fromL = full ? Y + T * 3.4 : o + T, fromR = full ? X - T * 3.4 : -o - T, gone = [10.6, 13.2, 14.4][end]; // the grown-up comes from the left, the ghost from the right
  moved.hide.add('bucket');
  // the grown-up steps up to the bucket, the small ghost comes with a paper bag
  const hold = u => ({ chest: 0.04, armL: 0.7, foreL: 1.2 + 0.03 * Math.sin(u * 3), armR: 0.4, foreR: 1.0 }), offer = u => ({ chest: -0.12, head: -0.08, armL: 1.25 + 0.05 * Math.sin(u * 5), foreL: 0.35, armR: 0.4, foreR: 0.9 }), gk = [[1.9, { ...POSE.crouch, legL: 0.9, shinL: -1.2 }, 0.35], [2.5, hold], [4.6, { ...hold(0), head: -0.24, chest: -0.1 }], [5.4, offer]], gp = [[0, fromR], [1.9, X]], gf = [[1.9, 1]], sk = [[-9, { armL: 0.9, foreL: 0.9 }], [3.9, u => ({ armL: 1.5 + 0.12 * Math.sin(u * 9), foreL: 0.4, armR: 1.3, foreR: 0.5 })]], sp = [[1.2, fromL], [3.9, Y]], sf = []; let bag = true;
  const back = [10, 11.4, 11.6][end];
  if (end === 0) { gk.push([6.6, hold], [7.4, laugh]); sk.push([6.2, u => ({ armL: 2.5, armR: 2.4, foreL: 0.2, foreR: 0.2, y: 9 * Math.abs(Math.sin(u * 6)) })], [8.2, u => ({ armL: 0.9, foreL: 0.9, y: 5 * Math.abs(Math.sin(u * 8)) })]); sp.push([8.2, Y], [10.6, fromL]); }
  if (end === 1) { gk.push([6.4, { ...POSE.shrug, armL: 0.7, foreL: 1.2 }], [8.2, u => ({ armL: 2.3, foreL: 1.9, chest: 0.08, head: -0.08 })], [8.9, offer], [9.8, hold], [10.3, laugh]); sk.push([6.4, { head: -0.4, armL: 0.8, foreL: 1.2 }], [7.6, u => ({ head: 0.1, armL: 0.2, armR: 0.2, legL: 0.12 * Math.max(0, Math.sin(u * 12)) })], [9.7, u => ({ armL: 2.5, armR: 2.4, y: 9 * Math.abs(Math.sin(u * 6)) })]); sp.push([11, Y], [13.2, fromL]); }
  const theft = end === 2, take = 6.1, there = -o * 0.62; if (theft) { gk.push([5.95, startle, 0.16], [6.7, flee, 0.2], [8.6, u => ({ chest: -0.35 + 0.06 * Math.sin(u * 9), armL: 0.6, foreL: 0.1, armR: 0.5, legL: 0.3, shinL: -0.35 })], [10.4, POSE.hip], [11.6, hold]); gp.push([6.7, X], [8.6, there + T * 1.2], [9.6, there + T * 1.2], [10.6, X]); gf.push([10.6, 1]); sk.push([5.7, u => ({ armL: 1.6, foreL: 0.2, chest: -0.3 }), 0.25], [6.2, { armL: 2.3, foreL: 0.4, armR: 2.2, foreR: 0.4 }], [9.2, u => ({ head: -0.35, armL: 0.8, foreL: 1.1, armR: 0.7, foreR: 1.1 })]); sp.push([6.2, Y], [7.8, there - T * 0.3], [9.2, there - T * 0.3], [11.2, Y], [12.4, Y], [14.4, fromL]); sf.push([7.9, 1], [11.2, -1]); }
  gk.push([back + 0.1, { ...POSE.crouch, legL: 0.9, shinL: -1.2 }, 0.35], [back + 0.8, wave]); gp.push([back + 1.3, X], [len, fromR]);
  const a = fades(k), s = one(k, 2, { path: sp, keys: sk, face: sf, z: z - 3, tall: small, hat: sheeted, alpha: Math.min(at(t, 1.2, 1.5), a, 1 - at(t, gone - 0.35, gone)) }), g = one(k, 0, { path: gp, keys: gk, face: gf, z, alpha: a, hat: mood.hats });
  // the bucket: on the floor, in the near hand, or gone with the ghost
  const u = full ? 0.5 : 0.36, up = settle(at(t, 2.05, 2.5)) * (1 - settle(at(t, back + 0.1, back + 0.5))), stolen = theft ? settle(at(t, take, take + 0.25)) * (1 - settle(at(t, 11.3, 11.6))) : 0, own = [g.near[0] - T * 0.02, Math.max(0, g.near[1] - 62 * u)], his = [s.near[0] + s.d * 4, s.near[1] - 34 * u], hx = lerp(lerp(bx, own[0], up), his[0], stolen), hy = lerp(lerp(0, own[1], up), Math.max(0, his[1]), stolen), zb = lerp(full ? 24 : 16, z - 4, Math.min(1, up * 3)), [p, q] = e.at(hx, hy, zb); spook(c, 'bucket', p, q, u * e.s(zb), { turn: up * 0.06 * Math.sin(t * 5), up: 62 });
  if (!stolen && between(t, 1.2, gone)) { const [m, n] = e.at(s.near[0] + s.d * 3, s.near[1] - T * 0.02, z + 1), r = T * 0.12 * e.s(z); c.save(); c.globalAlpha *= Math.min(at(t, 1.2, 1.5), a, 1 - at(t, gone - 0.35, gone)); c.fillStyle = fade(c, m - r, 0, m + r, 0, '#d9b47c', '#c49a5c', '#8a6430'); c.fillRect(m - r, n - r * 0.4, r * 2, r * 2.3); c.fillStyle = '#ff7f1c'; disc(c, m, n + r * 0.8, r * 0.5, '#ff7f1c'); c.restore(); }
  const drop = (t0, draw) => { const v = toss(t, t0, 0.5, g.near[0], g.near[1], s.near[0] + s.d * 3, T * 0.16); if (v) draw(v.x, v.y + s.near[1] * v.u, v.u); }, sweet = (x, y, v) => { const [m, n] = e.at(x, y, z - 5), r = T * 0.05; c.save(); c.translate(m, n); c.rotate(v * 7); for (const d of [-1, 1]) { c.beginPath(); c.moveTo(0, 0); c.lineTo(d * r * 2, -r); c.lineTo(d * r * 2, r); c.fillStyle = '#ffd23f'; c.fill(); } disc(c, 0, 0, r, '#ff4b6e'); c.restore(); };
  if (end === 0) for (const w of [5.6, 5.8, 6]) drop(w, sweet); if (end === 1) { drop(5.7, (x, y, v) => wrench(k, x, y, z - 5, v * 6, T * 0.22)); for (const w of [9, 9.2, 9.4]) drop(w, sweet); }
  say(k, Y, small * 1.3, z, '?', 4, 5.4); if (end === 0) { say(k, Y, small * 1.3, z, 'heart', 6.4, 8); } if (end === 1) { say(k, Y, small * 1.3, z, '…', 6.5, 8.6); say(k, X, T * 1.2, z, '!', 8.2, 9, RED); say(k, Y, small * 1.3, z, '♪', 9.8, 11); } if (theft) { say(k, X, T * 1.2, z, '!', 6, 7, RED); say(k, there + T * 1.2, T * 1.2, z, '…', 8.9, 9.8); say(k, s.x, small * 1.3, z, '…', 10.2, 11.4); say(k, X, T * 1.2, z, 'heart', 11.7, 12.8); }
}

// ---------- the light over the field ----------
// Whoever holds the rod is always up there; reach: how far the light hangs out, tip: how high.
const ROD = u => ({ chest: 0.06, head: 0.1, armL: 1.5 + 0.05 * Math.sin(u * 1.1), foreL: 0.5, armR: 1.25 + 0.05 * Math.sin(u * 1.1), foreR: 0.8 });
export function angler(k, { path, face, keys = [], far = 0, tip = 0, lit = 1 } = {}) {
  const r = rodAt(k.e), P = one(k, 1, { path: path ?? [[0, r.x]], face: face ?? [[-1, r.d]], keys: [[-99, ROD], ...keys], z: r.z, tall: r.T, hat: mood.hats }), hx = P.near[0], hy = P.near[1]; return { P, at: rod(k.c, k.e, hx, hy, P.x + r.d * r.T * (r.far + far), r.T * (1.5 + tip), r.z, lit), r };
}
function light(k) {
  const { t, end, c, e, T, len } = k, r = rodAt(e), d = r.d, X = r.x + d * T * (r.far + 1.15), from = d * (e.W / 2 + T * 0.6), z = r.z - 8, near = settle(at(t, 3.4, 4.6)); moved.hide.add('rod');
  // somebody comes along the edge of the roof, and the light comes down behind them
  const vk = [[3, POSE.hip]], vp = [[0, from], [2.9, X]], vf = [[2.9, d], [5.2, -d]], ak = []; let far = 0.95 * near * (1 - settle(at(t, len - 1.6, len))), tip = -0.32 * near * (1 - settle(at(t, len - 1.6, len))), lit = 1, ap, af;
  if (end === 0) { vk.push([5.3, startle, 0.16], [6.1, flee, 0.2]); vp.push([6.1, X], [7.8, from]); vf.push([6.05, d]); ak.push([6.4, u => ({ ...ROD(u), ...laugh(u), armL: 1.5, foreL: 0.5 })], [8.8, ROD]); say(k, X, T * 1.2, z, '!', 5.35, 6.8, RED); say(k, r.x, T * 1.24, z, '♪', 6.8, 8.8); }
  if (end === 1) { vk.push([5.3, { head: 0.2, chest: 0.05 }], [6.2, u => ({ armL: 1.7, foreL: 0.4 + 0.1 * Math.sin(u * 6), head: 0.15 })], [7.4, u => ({ chest: -0.32, head: 0.05, armL: 1.7, foreL: 0.3, armR: 0.5, foreR: 1.1 })], [10, wave]); vp.push([10.6, X], [len, from]); vf.push([10.7, d]); ak.push([6.6, { ...ROD(0), head: -0.2 }], [9.6, ROD]); lit = 1 + 0.35 * at(t, 6.3, 6.8) * (1 - at(t, 9.8, 10.3)); say(k, X, T * 1.2, z, '♪', 7.6, 9.8); say(k, r.x, T * 1.24, z, '…', 7, 8.8); }
  const other = end === 2 ? Math.min(at(t, 5.6, 7), 1 - at(t, 10.6, 11.6)) : 0;
  if (end === 2) { // and then there are two
    vk.push([5.3, laugh], [7.4, startle, 0.18], [8.3, flee, 0.2]); vp.push([8.3, X], [9.9, from]); vf.push([6.9, -d], [8.2, d]); ap = [[0, r.x], [8.3, r.x], [8.6, r.x], [9.7, r.x - d * T * 2.2], [10.9, r.x - d * T * 2.2], [13, r.x]]; af = [[-1, d], [7.3, -d], [7.9, d], [9.8, d]]; ak.push([5.6, u => ({ ...ROD(u), ...laugh(u), armL: 1.5, foreL: 0.5 })], [7.3, { ...ROD(0), head: 0.1 }], [8.0, { ...startle(9), armL: 1.6, foreL: 0.6 }, 0.18], [8.6, u => ({ ...ROD(u), chest: -0.24 })], [9.9, u => ({ ...ROD(u), chest: -0.2, head: -0.1 })], [11.2, ROD]); say(k, X, T * 1.2, z, '!', 7.4, 8.6, RED); say(k, r.x, T * 1.24, z, '?', 7.2, 8); }
  angler(k, { far, tip, lit, keys: ak, path: ap, face: af }); one(k, 0, { path: vp, keys: vk, face: vf, z, tall: r.T, alpha: fades(k) });
  if (end === 1 && between(t, 7.3, 10)) wrench(k, X - d * T * 0.42, T * 0.5 + 2 * Math.sin(t * 8), z - 3, 0.5 * Math.sin(t * 8), T * 0.18);
  if (other > 0) { const [a, b] = e.at(r.x - d * T * (1.1 + 0.25 * Math.sin(t * 0.9)), T * (1.55 + 0.14 * Math.sin(t * 1.4)), r.z + 20); luzMala(c, e, a, b, k.full ? 5 : 3.6, other); }
}

const up = () => day.up.has('spooky');
EVENTS.push(
  { name: 'scare', label: 'The jump scare', floor: 'hangar', when: up, ends: [13, 15.4, 16], play: scare, day: '-10-31' },
  { name: 'pump', label: 'The giant pumpkin', floor: 'roof', when: up, ends: [13.4, 16.4, 16.4], play: pumping, day: '-10-31' },
  { name: 'treat', label: 'Trick or treat', floor: 'deck', when: up, ends: [12.6, 14.2, 14.8], play: treat, day: '-10-31' },
  { name: 'light', label: 'The Luz Mala', floor: 'roof', when: up, ends: [10.8, 13, 14.2], play: light, day: '-10-31' },
);
