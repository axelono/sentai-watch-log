// People and animals with joints, for the small events (events.js). They are cut-outs like the rest of the crew, but cut
// into the pieces a joint turns (assets/base/puppets.webp), so a move can start slowly, go too far and settle, and no
// two frames are the same drawing. Everything here is worked out from the time alone, so any moment can be shown at once.
//   A pose is a turn in radians for each piece: arms and legs swing forward with +, the chest and head lean back with +;
//   y lifts the whole body. What a pose leaves out keeps walking or breathing.
import { clamp, lerp, tau } from './engine.js';
import { sheet, blot } from './props.js';
import { BIT, SCALE, BITS, PIVOT, CAST, BEASTS, BEAST, BUILD, PEOPLE_H } from './puppet-cells.js';

const col = new Map(BITS.map((b, i) => [b, i])), row = new Map(CAST.map((q, i) => [q, i]));
const LEG = 46, SHIN = 44, SOLE = 5, HIPS = 18, CHEST = 42, ARM = 30, FORE = 33, SHOULDER = 5.5, HIP = 2.5;
// Starts gently, goes a little past and comes back: what makes a move look alive.
export const settle = u => { if (u <= 0) return 0; if (u >= 1) return 1; const s = 1.35, v = u * 2; return v < 1 ? v * v * ((s * 0.55 + 1) * v - s * 0.55) / 2 : ((v - 2) ** 2 * ((s + 1) * (v - 2) + s) + 2) / 2; };
const at = (t, a, b) => clamp((t - a) / (b - a), 0, 1);

// One person with their soles at (x, y) on the page, u pixels to a figure's unit. side: 1 looks left, -1 right, in
// between they are turning. Returns where the hands and the top of the head are, on the page.
export function person(c, id, x, y, u, pose, { side = 1, turn = 0, hat, alpha = 1 } = {}) {
  const s = sheet('puppets'), r = row.get(id); if (!s.ok || r === undefined || alpha <= 0) return null;
  const p = q => pose[q] || 0, h = p('hips'), legs = ['L', 'R'].map(q => { const a = h + p('leg' + q), b = a + p('shin' + q); return Math.cos(a) * LEG + Math.cos(b) * SHIN; }), ground = Math.max(...legs) + SOLE;
  const k = u / SCALE, down = PIVOT.down, up = PIVOT.up, sx = Math.sign(side || 1) * Math.max(0.42, Math.abs(side));
  const bit = (name, X, Y, a, [px, py]) => { c.save(); c.translate(X * u, Y * u); c.rotate(a); c.drawImage(s.pic, col.get(name) * BIT, r * BIT, BIT, BIT, -px * k, -py * k, BIT * k, BIT * k); c.restore(); };
  c.save(); c.globalAlpha *= alpha; c.translate(x, y); if (turn) c.rotate(turn); c.scale(sx, 1);
  const hy = -ground - p('y'), top = [Math.sin(h) * HIPS, hy - Math.cos(h) * HIPS], ch = h + p('chest'), on = (l, w = 0) => [top[0] + Math.sin(ch) * l + w, top[1] - Math.cos(ch) * l], hd = ch + p('head'), hands = [];
  const arm = q => { const w = q === 'L' ? SHOULDER : -SHOULDER, [X, Y] = on(CHEST - 6, w), a = ch + p('arm' + q), b = a + p('fore' + q), E = [X - Math.sin(a) * ARM, Y + Math.cos(a) * ARM]; bit('arm' + q, X, Y, a, down); bit('fore' + q, E[0], E[1], b, down); hands.push([E[0] - Math.sin(b) * FORE, E[1] + Math.cos(b) * FORE]); };
  const leg = q => { const X = q === 'L' ? HIP : -HIP, a = h + p('leg' + q), b = a + p('shin' + q), N = [X - Math.sin(a) * LEG, hy + Math.cos(a) * LEG], F = [N[0] - Math.sin(b) * SHIN - 1.9, N[1] + Math.cos(b) * SHIN]; bit('leg' + q, X, hy, a, down); bit('foot' + q, F[0], F[1], b + p('foot' + q), down); bit('shin' + q, N[0], N[1], b, down); };
  arm('R'); leg('R'); leg('L'); bit('hips', 0, hy, h, up); const neck = on(CHEST + 4); bit('chest', top[0], top[1], ch, up); bit('head', neck[0], neck[1], hd, up);
  if (hat) { c.save(); c.translate(neck[0] * u, neck[1] * u); c.rotate(hd); hat(c, { kind: 'crew', n: r * 21 }, 2 * u, -25 * u, u * 1.08); c.restore(); }
  arm('L'); c.restore();
  const out = ([a, b]) => { a *= u * sx; b *= u; const C = Math.cos(turn), S = Math.sin(turn); return [x + a * C - b * S, y + a * S + b * C]; };
  return { near: out(hands[1]), far: out(hands[0]), crown: out([neck[0] + Math.sin(hd) * 27, neck[1] - Math.cos(hd) * 27]), k: sx };
}

// ---------- moving about ----------
// Where somebody is along path [[t, x], ...]: they set off and pull up over a moment, and ground tells how far their feet
// have come, so that no foot slides.
export function along(path, t) {
  let x = path[0][1], far = 0, dir = 0;
  for (let i = 1; i < path.length; i++) { const [t0, x0] = path[i - 1], [t1, x1] = path[i]; if (x1 !== x0 && t >= t0) dir = Math.sign(x1 - x0); const u = at(t, t0, t1), a = Math.min(0.42, 0.3 / Math.max(0.05, t1 - t0)), m = 1 / (1 - a), v = u < a ? u * u / (2 * a) * m : u > 1 - a ? 1 - (1 - u) ** 2 / (2 * a) * m : (u - a / 2) * m; if (t > t0) { x = lerp(x0, x1, v); far += Math.abs(x1 - x0) * v; } }
  return { x, far, dir };
}
export function stride(p, v, run = 0) {
  const o = {}, A = lerp(0.46, 0.8, run) * v;
  for (const [q, d] of [['L', 0], ['R', 0.5]]) { const a = (p + d) * tau, s = Math.sin(a), fwd = Math.max(0, Math.cos(a)); o['leg' + q] = A * s + 0.06 * v; o['shin' + q] = -(0.08 + lerp(0.8, 1.5, run) * fwd ** 1.4) * v; o['foot' + q] = -(o['leg' + q] + o['shin' + q]) * 0.7 - 0.25 * v * Math.max(0, -s) * (1 - fwd); o['arm' + q] = -A * 0.95 * Math.sin(a - 0.25) + 0.05; o['fore' + q] = lerp(0.18, lerp(0.42, 1.5, run) + 0.22 * Math.max(0, -s), v); }
  o.chest = -(0.05 + 0.2 * run) * v + 0.025 * v * Math.sin(p * 2 * tau); o.head = (0.03 + 0.1 * run) * v + 0.05 * v * Math.sin(p * 2 * tau - 0.8); o.hips = 0.03 * v * Math.sin(p * tau); o.y = run * v * 7 * Math.abs(Math.cos(p * tau)); return o;
}
const breath = (t, n) => ({ chest: 0.022 * Math.sin(t * 1.8 + n), head: 0.05 * Math.sin(t * 0.7 + n * 2) + 0.02 * Math.sin(t * 1.8 + n - 0.6), armL: 0.05 + 0.035 * Math.sin(t * 1.3 + n), armR: 0.02 + 0.035 * Math.sin(t * 1.1 + n + 2), foreL: 0.2 + 0.03 * Math.sin(t * 1.3 + n - 0.5), foreR: 0.2, legL: 0.05, legR: -0.05, shinL: -0.04, shinR: -0.02, footL: 0.03, footR: 0.05 });
// what follows late: the head and the forearms trail the body by a moment
const LATE = { head: 0.09, foreL: 0.07, foreR: 0.1, armR: 0.03, footL: 0.05, footR: 0.05 }, ALL = ['y', 'hips', 'chest', 'head', 'armL', 'foreL', 'armR', 'foreR', 'legL', 'shinL', 'footL', 'legR', 'shinR', 'footR'];
// keys: [[t, pose or (t) => pose, seconds to get there], ...], each on top of the one before.
export function posed(base, keys, t) {
  const o = { ...base };
  for (const [t0, pose, d = 0.42] of keys) { if (t < t0) break; const P = typeof pose === 'function' ? pose(t - t0, t) : pose ?? {}; for (const b of ALL) o[b] = lerp(o[b] || 0, P[b] ?? (base[b] || 0), settle((t - t0 - (LATE[b] || 0)) / d)); }
  return o;
}
// Which way they look: the last of where the path went and what face says, turned over a fifth of a second.
function facing(path, face, t, over = 0.17) {
  const turns = [...path.slice(1).flatMap(([, x1], i) => x1 === path[i][1] ? [] : [[path[i][0], Math.sign(x1 - path[i][1])]]), ...face].sort((a, b) => a[0] - b[0]); let d = turns[0]?.[1] ?? 1; for (const [t0, q] of turns) if (t >= t0) d = lerp(d, q, at(t, t0, t0 + over)); return d;
}
// Somebody in a room. path, keys and face [[t, 1 or -1], ...] (right, left; they face where they go unless it says so).
export function actor(k, id, { path, keys = [], face = [], z, tall = k.T, hat = null, y = 0, turn = 0, alpha = 1, seed = 0, shade = 0.42 }) {
  const { c, e, t } = k, p = along(path, t), dt = 0.03, v = (along(path, t + dt).far - along(path, t - dt).far) / (2 * dt), go = clamp(v / (tall * 0.5), 0, 1), run = clamp((v / tall - 1.7) / 0.9, 0, 1);
  const still = breath(t, seed), step = stride(p.far / (tall * lerp(0.86, 1.35, run)), 1, run), base = {}; for (const b of ALL) base[b] = lerp(still[b] || 0, step[b] || 0, go);
  const d = facing(path, face, t);
  const s = e.s(z), u = tall / 185 * s; if (shade) blot(c, e, p.x, y, z, tall * 0.26, shade * alpha);
  const pose = posed(base, keys, t), r = person(c, id, e.X(p.x, z), e.Y(y, z), u, pose, { side: -d, turn, hat, alpha }); if (!r) return { x: p.x, d, near: [p.x, tall * 0.4], far: [p.x, tall * 0.4], crown: [p.x, tall] };
  const back = ([X, Y]) => [p.x + (X - e.X(p.x, z)) / s, y + (e.Y(y, z) - Y) / s]; return { x: p.x, d, near: back(r.near), far: back(r.far), crown: back(r.crown) };
}

// ---------- animals ----------
// A camel or the reindeer, looking right, with its feet at (x, y). p: how far through its stride, go: how much of a stride,
// neck and pitch in radians (+ is down towards the front).
export function beast(c, id, x, y, u, { p = 0, go = 0, neck = 0, pitch = 0, side = 1, lift = 0 } = {}) {
  const s = sheet('puppets'), n = BEASTS.indexOf(id); if (!s.ok || n < 0) return null; const q = BUILD[id], k = BEAST.w / BEAST.size[id], S = u / k, cos = Math.cos(BEAST.yaw), sin = Math.sin(BEAST.yaw), y0 = PEOPLE_H + n * BEAST.h, L = BEAST.leg;
  const bob = go * 2.2 * Math.abs(Math.sin(p * tau)) + lift; c.save(); c.translate(x, y); const sx = Math.sign(side || 1) * Math.max(0.42, Math.abs(side)); c.scale(sx * u, u); c.translate(0, -bob);
  // camels move both legs of a side together
  const limb = i => { const near = i < 2, front = i % 2 === 0, a = (p + (near ? 0 : 0.5) + (front ? 0.06 : 0)) * tau, hip = 0.36 * go * Math.sin(a), bend = go * 0.75 * Math.max(0, Math.cos(a)) ** 1.5, X = (front ? q.front : q.back) * cos + (near ? -1 : 1) * q.wide * sin, Y = -q.hip; c.save(); c.translate(X, Y + bob * 0.6); c.rotate(-hip); const put = j => c.drawImage(s.pic, BEAST.w * 2 + (i * 2 + j) * L.w, y0, L.w, L.h, -L.x / k, -L.y / k, L.w / k, L.h / k); c.save(); c.translate(0, q.up); c.rotate(bend); put(1); c.restore(); put(0); c.restore(); };
  c.translate(0, -q.hip); c.rotate(pitch); c.translate(0, q.hip); limb(2); limb(3);
  c.drawImage(s.pic, 0, y0, BEAST.w, BEAST.h, -BEAST.w / 2 / k, (BEAST.foot - BEAST.h) / k, BEAST.w / k, BEAST.h / k); limb(1); limb(0);
  const [nx, ny] = [q.collar[0] * cos, -q.collar[1]], a = neck + go * 0.05 * Math.sin(p * 2 * tau - 0.6); c.translate(nx, ny); c.rotate(a); c.drawImage(s.pic, BEAST.w, y0, BEAST.w, BEAST.h, -BEAST.w / 2 / k - nx, (BEAST.foot - BEAST.h) / k - ny, BEAST.w / k, BEAST.h / k); c.restore();
  // the tip of its nose, in the same units, from its feet
  const tip = id === 'deer' ? [54, 113] : [76, 121], dx = tip[0] - nx, dy = -tip[1] - ny; return { nose: [sx * (nx + dx * Math.cos(a) - dy * Math.sin(a)) * u, -(ny + dx * Math.sin(a) + dy * Math.cos(a) - bob) * u], S };
}
// One of them in a room, walking along a path; o.face as for a person, o.neck and o.pitch may move. Tells where its nose is.
export function herd(k, id, { path, face = [], z, u, step = 74, y = 0, shade = 0.36, ...o }) {
  const { c, e, t } = k, p = along(path, t), dt = 0.03, v = (along(path, t + dt).far - along(path, t - dt).far) / (2 * dt), go = clamp(v / (u * 40), 0, 1), s = e.s(z), side = facing(path, face, t, 0.45);
  blot(c, e, p.x, 0, z, 60 * u, shade); const r = beast(c, id, e.X(p.x, z), e.Y(y, z), u * s, { p: p.far / (step * u), go, side, ...o }); return { x: p.x, go, side, nose: r ? [p.x + r.nose[0] / s, y + r.nose[1] / s] : [p.x, 90 * u] };
}
