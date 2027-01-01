// Three Kings: what stands in the hangar on the eve (January 5) and on the day (January 6), and the two small events that
// go with it. festive.js fetches this file on those two days only, as it does with Halloween's; the drawings are in
// kings-art.js and how an event is written is explained in events.js.
import { clamp, lerp, noise, line, glow, allFloors, refresh } from './engine.js';
import { mood } from './props.js';
import { day } from './day.js';
import { spot } from './taps.js';
import { crownHat } from './hats.js';
import { herd, settle } from './puppet.js';
import { EVENTS, POSE, at, hop, startle, cheer, laugh, wave, steady, between, one, say, moved, treeAt } from './events.js';
import { boot, grassIn, giftIn, trough, hay, farol, rosca, slice, figure, table, mate } from './kings-art.js';

// The five boots at the foot of the tree, tr as treeAt() has it: how big they are, and where number i stands.
const sizeOf = tr => tr.tall * (tr.tall > 180 ? 0.104 : 0.098), bootX = (tr, i) => tr.x - tr.tall * 0.1 + (i - 2) * tr.tall * 0.172;
// Everything but what stands at the very front. x, z, tall: the tree's.
export function hangar(c, e, { full, stage }, tr) {
  const eve = day.up.has('boots'), m = sizeOf(tr), name = eve ? 'boots' : 'gifts', z = tr.z - 14;
  if (eve) for (const i of full ? [2, 1, 0] : [0, 1, 2]) lantern(c, e, i, stage);
  e.layer(c, name + (moved.hide.has('boot') ? ' less one' : ''), z, [bootX(tr, 0) - m * 1.5, -6, bootX(tr, 4) + m * 1.9, m * 4.4], g => {
    // the second and the fourth a step further back
    for (const i of [1, 3, 0, 2, 4]) if (i || !moved.hide.has('boot')) boot(g, bootX(tr, i), i % 2 ? -m * 0.24 : 0, m, i, { fill: eve ? grassIn : giftIn });
  });
  spot(e, name, bootX(tr, 2), m * 1.4, z, tr.tall * 0.86, m * 3);
}
export function front(c, e, { stage }) { if (day.up.has('boots')) drink(c, e, stage); else if (!moved.hide.has('rosca')) laid(c, e, stage, plate); }

// ---------- the eve ----------
const WAY = { full: [[-0.8, 10, 92], [-0.56, 10, 96], [-0.155, 8, 92]], phone: [[-0.745, 14, 68], [-0.56, 12, 70], [-0.375, 10, 72]] };
function lantern(c, e, i, stage) {
  const [u, z, h] = WAY[e.full ? 'full' : 'phone'][i], x = u * e.open, box = [x - h * 0.66, -h * 0.16, x + h * 0.86, h * 1.1];
  e.layer(c, 'farol' + i, z, box, g => farol(g, x, h, i, stage)); e.layer(c, 'farol lit' + i, z, box, g => farol(g, x, h, i, stage, true), { mode: 'lighter', alpha: e.still ? 0.9 : 0.84 + 0.1 * Math.sin(e.t * 0.8 + i * 2.1) + 0.05 * Math.sin(e.t * 1.9 + i) });
  if (i === 1) spot(e, 'farol', x + h * 0.2, h * 0.6, z, h * 0.5, h * 0.7);
}
const DRINK = { full: { x: -0.36, z: 3, w: 104, h: 36, bale: 1.06, hay: [48, 32] }, phone: { x: -0.6, z: 2, w: 58, h: 25, bale: 0.98, hay: [30, 21] } };
function drink(c, e, stage) {
  const q = DRINK[e.full ? 'full' : 'phone'], x = q.x * e.open, X = x + q.w * 0.5 + q.hay[0] * 0.5 * q.bale;
  e.layer(c, 'trough', q.z, [x - q.w * 0.6, -6, X + q.hay[0] * 0.9, q.h * 1.5], g => { trough(g, x, q.w, q.h, stage); hay(g, X, ...q.hay); });
  spot(e, 'trough', (x + X) / 2, q.h * 0.5, q.z, q.w + q.hay[0], q.h * 1.3);
}

// ---------- the day ----------
// Where the table is, and the rosca on it; plate: how many of its eight pieces are gone. It stays as the crew leaves it.
const TABLE = { full: { u: -0.76, z: 24, w: 108, h: 37, dep: 14, r: 36 }, phone: { u: -0.6, z: 6, w: 56, h: 27, dep: 8, r: 20 } };
const tableAt = e => { const q = TABLE[e.full ? 'full' : 'phone']; return { ...q, x: q.u * e.open, top: q.h + q.dep * 0.42 }; };
let plate = 1;
function laid(c, e, stage, gone) {
  const q = tableAt(e); e.layer(c, 'rosca' + gone, q.z, [q.x - q.w * 0.62, -6, q.x + q.w * 0.62, q.h + q.dep + q.r * 1.1], g => { table(g, q.x, q.w, q.h, q.dep, stage); mate(g, q.x + q.w * 0.36, -q.h - q.dep * 0.6, q.r * 0.72); rosca(g, q.x - q.w * 0.07, -q.top, q.r, gone); });
  spot(e, 'rosca', q.x, q.h + q.dep, q.z, q.w, q.r * 1.9);
}
// Once this file is in: the hangar paints itself again, dressed.
export const ready = () => { for (const f of allFloors()) if (f.name === 'hangar') refresh(f.name); };

// A camel helps itself from the wrong boot: 0 it makes off with it, 1 it gets a scratch for it, 2 the boot comes down on
// somebody's head.
function grass(k) {
  const { t, end, c, e, T } = k, tr = treeAt(e, k.h), m = sizeOf(tr), bx = bootX(tr, 0), z = 8, u = e.full ? 0.74 : 0.56, stop = bx - 58 * u, from = Math.max(-e.open - 90 * u, stop - 620 * u), leave = [7.6, 8.8, 9][end], home = leave + 3.4, low = settle(at(t, 4, 4.7)) - settle(at(t, 6, 6.7)), munch = between(t, 4.6, 6.1) ? 1 : 0; if (end !== 1 && t > 6) moved.hide.add('boot');
  const own = bx - (e.full ? 150 : 262) * u, shakes = end === 2 && between(t, 6.8, 8.1) ? 0.13 * Math.sin(t * 19) : 0;
  const A = herd(k, 'camel0', { path: [[0, from], [4, stop], [leave, stop], [home, from]], z, u, neck: 1.15 * low + 0.05 * munch * Math.sin(t * 12) + shakes + (end === 1 ? 0.12 * Math.sin(t * 2.2) * at(t, 6.8, 7.2) : 0) - (end === 2 ? 0.34 * hop(t, 7.95, 0.35) : 0), pitch: 0.1 * low, shade: 0.4 }), dir = Math.sign(A.side);
  if (munch) for (let i = 0; i < 7; i++) { const q = (t * 1.6 + i * 0.31) % 1, [a, b] = e.at(bx + (noise(i) - 0.5) * 30 * u, m * 2.5 + 26 * u * q * (1 - q) * 4, z - 4); line(c, [[a, b], [a + 5 * Math.cos(i + t * 5), b + 5 * Math.sin(i + t * 5)]], '#6fc04a', 1.8); }
  drink(c, e, k.stage);
  // the same boot the others are beside: its opening at (X, Y), turned by q, a toe in the air when the camel has it on
  const onto = (X, Y, q, flip = 1) => { const [a, b] = e.at(X, Y, z - 5), r = m * e.s(z); c.save(); c.translate(a, b); c.scale(flip, 1); c.rotate(q); boot(c, 0, 2.05 * r, r, 0, { shade: false }); c.restore(); };
  const [nx, ny] = A.nose, stuck = -1.35 + shakes * 2, ox = nx - 7 * u * dir, oy = ny + 1 * u;
  if (end === 0 && between(t, 6, home)) onto(ox, oy, stuck + 0.1 * Math.sin(t * 8), dir);
  if (end === 0 && t > 6.7) { const out = e.open + T, P = one(k, 0, { path: [[6.7, Math.min(out, bx + T * 5)], [11.4, from + T * 1.4]], z: z - 3, alpha: at(t, 6.7, 6.9), keys: [[-1, q => ({ chest: -0.22, head: 0.18, armL: 2.4 + 0.35 * Math.sin(q * 13), foreL: 0.5, armR: 2.1 - 0.35 * Math.sin(q * 13), foreR: 0.6 })]] }); say(k, Math.min(P.x, e.open - T * 0.5), T * 1.2, z, '!', 7.2, 9.2, '#c9252f'); }
  if (end === 1) { const Y = stop - 74 * u, P = one(k, 1, { z: z - 4, alpha: Math.min(at(t, 3.4, 3.8), 1 - at(t, 11.5, 11.9)), path: [[3.4, Math.max(from, Y - T * 3)], [6.2, Y], [8.7, Y], [11.9, Math.max(from, Y - T * 3)]], face: [[6.2, 1]], keys: [[6.3, q => ({ chest: -0.08, head: 0.14, armL: 1.55 + 0.1 * Math.sin(q * 6), foreL: 0.35 + 0.28 * Math.sin(q * 6), armR: 0.1 })], [8.6, wave]] }); say(k, A.nose[0] - 14 * u, 158 * u, z, '♪', 6.4, 7.8); say(k, P.x, T * 1.18, z, 'heart', 7.1, 8.6); }
  if (end === 2) { const f = at(t, 8.1, 8.95), worn = t >= 8.95, P = t < 11.9 && t > 3.6 ? one(k, 1, { z: z - 4, hat: null, alpha: Math.min(at(t, 3.6, 4), 1 - at(t, 11.5, 11.9)), path: [[3.6, Math.max(from, own - T * 3)], [6.6, own], [8.4, own], [8.8, own - T * 0.12]], face: [[-1, 1]], keys: [[6.6, POSE.hip], [7.2, laugh], [8.3, q => ({ ...POSE.up, armL: 1.9, foreL: 0.4, armR: 1.7, foreR: 0.5 }), 0.25], [8.95, q => ({ head: -0.3 * Math.exp(-q * 3), chest: -0.1, armL: 1.6, foreL: 0.4 + 0.3 * Math.sin(q * 5), armR: 1.4, foreR: 0.5 - 0.3 * Math.sin(q * 5), shinL: -0.7 * Math.exp(-q * 4), legL: 0.4 * Math.exp(-q * 4) }), 0.12], [10.2, q => ({ armL: 2.45, foreL: 1.1, armR: 2.3, foreR: 1.2, head: 0.05 + 0.06 * Math.sin(q * 14), chest: 0.05 })]] }) : null;
    if (t > 6 && t < 8.1) onto(ox, oy, stuck); else if (!worn && t >= 8.1) onto(lerp(ox, own - T * 0.12, f), lerp(oy, T * 0.97, f) + T * 0.95 * 4 * f * (1 - f), lerp(stuck, -3 * Math.PI, f)); else if (worn && P) onto(P.crown[0], P.crown[1] - T * 0.06, Math.PI + steady(t - 8.95, 0.3, 13, 3) + (t > 10.2 ? 0.1 * Math.sin(t * 14) : 0)); say(k, own, T * 1.72, z, '!', 9.1, 10.6, '#c9252f'); }
}

// The crew shares the rosca. Everybody takes a piece, everybody bites, and somebody finds the little king the hard way:
// 0 it goes with a crown, and with the bill for the next one; 1 it goes down; 2 it goes into somebody else's piece.
const HOLD = { chest: 0.03, armL: 0.5, foreL: 1.3, armR: 0.05, foreR: 0.2 }, BITE = { chest: -0.1, head: -0.06, armL: 1.15, foreL: 2.05, armR: 0.05, foreR: 0.25 }, TOAST = { chest: -0.1, head: 0.12, armL: 1.75, foreL: 0.2, armR: -0.15, foreR: 0.2 };
const chew = u => ({ ...HOLD, head: 0.03 + 0.07 * Math.sin(u * 13), chest: 0.03 + 0.015 * Math.sin(u * 13 - 0.8) }), rub = u => ({ chest: -0.14, head: -0.12, armL: 0.72 + 0.09 * Math.sin(u * 15), foreL: 1.25, armR: 0.68 - 0.09 * Math.sin(u * 15), foreR: 1.3 }), take = { chest: -0.3, head: 0.02, armL: 1.15, foreL: 0.1, armR: -0.2, foreR: 0.3, legR: -0.25, footR: 0.25 };
const saw = u => ({ chest: -0.3, head: -0.12, armL: 0.95 + 0.14 * Math.sin(u * 15), foreL: 0.35 - 0.16 * Math.sin(u * 15), armR: 0.75, foreR: 0.6 }), ouch = u => ({ chest: -0.12 + 0.05 * Math.sin(u * 12), head: -0.1 + 0.1 * Math.sin(u * 12), armL: 0.4, foreL: 1.2, armR: 1.1, foreR: 2.3, legL: 0.5 * Math.abs(Math.sin(u * 6)), shinL: -0.8 * Math.abs(Math.sin(u * 6)), y: 5 * Math.abs(Math.sin(u * 6)) });
const show = { chest: 0.1, head: 0.28, armL: 2.45, foreL: 0.12, armR: 0.0, foreR: 0.3 }, point = u => ({ ...laugh(u), armL: 1.5 + 0.05 * Math.sin(u * 17), foreL: 0.06 }), belly = u => ({ chest: -0.1 + 0.03 * Math.sin(u * 5), head: -0.3, armL: 0.42 + 0.1 * Math.sin(u * 8), foreL: 1.25, armR: 0.35 - 0.1 * Math.sin(u * 8), foreR: 1.3 }), tiptoe = { chest: -0.34, head: 0.26, armL: 0.95, foreL: 0.5, armR: -0.3, foreR: 0.9 };
const crown = tilt => (c, who, x, y, k) => { c.save(); c.translate(x, y + Math.abs(k) * 2); c.rotate(tilt); crownHat(c, Math.abs(k) * 29); c.restore(); };
let began = -1, from = 1;
function share(k) {
  const { t, end, c, e, T, stage } = k, q = tableAt(e), z = q.z, fin = k.len, L0 = e.full ? q.x - q.w * 0.5 - T * 0.22 : q.x - q.w * 0.46, R0 = q.x + q.w * 0.5 + T * (e.full ? 0.24 : 0.16), M0 = q.x + q.w * (e.full ? -0.04 : 0.08), off = -e.open - T * 0.6, far = e.full ? R0 + T * 3.4 : R0 + T * 1.7;
  if (began < 0 || t < began) from = plate > 6 ? 1 : plate; began = t; plate = from + [3, 3.6, 4.2].filter(a => t >= a).length; moved.hide.add('rosca');
  const gone = 1 - at(t, fin - 0.5, fin), A = a => at(t, a, a + 0.35) * gone;
  // paths, moves and looks of the three: l on the left, r on the right, m behind the table with the knife
  const l = { path: [[0.2, off], [2.1, L0]], keys: [[2.1, rub], [3.05, take, 0.3], [3.5, HOLD], [4.75, TOAST, 0.35], [5.4, BITE, 0.4], [5.95, chew], [6.9, BITE, 0.35]], face: [[2.1, 1]], hat: mood.hats, z: z + 3 };
  const r = { path: [[0, far], [2.3, R0]], keys: [[2.3, rub], [3.65, take, 0.3], [4.1, HOLD], [4.75, TOAST, 0.35], [5.45, BITE, 0.4], [6, chew], [6.95, BITE, 0.35]], face: [[2.3, -1]], hat: mood.hats, z: z + 3 };
  const m = { path: [[0, off - T * 0.4], [2, M0]], keys: [[2.1, POSE.down], [2.5, saw, 0.3], [4.45, HOLD], [4.8, TOAST, 0.35], [5.5, BITE, 0.4], [6.05, chew], [7, BITE, 0.35]], face: [[2, 1], [3.1, -1], [3.45, 1], [4.8, 1]], hat: mood.hats, z: z + 17 };
  const has = { l: [3.2, 99], r: [3.8, 99], m: [4.3, 99] }, ate = { l: 0, r: 0, m: 0 }; for (const [w, a] of [['l', 0], ['r', 0.05], ['m', 0.1]]) ate[w] = 0.34 * at(t, 5.7 + a, 5.8 + a) + 0.33 * at(t, 7.15 + a, 7.25 + a);
  let king = null, top = null, rest = null; // king: who holds him, or where he flies; top: who wears the crown; rest: a piece lying on the table
  if (end === 0) { // the one on the left gets the crown
    l.keys.push([7.25, startle, 0.2], [7.75, ouch, 0.3], [9, show, 0.45], [10.3, { ...show, head: 0.34 }], [11.35, { chest: 0.14, head: 0.06, armL: -0.3, foreL: 1.2, armR: -0.3, foreR: 1.2 }, 0.35], [13.1, { ...POSE.up, head: -0.1 }, 0.3], [13.8, { ...POSE.slump, armL: undefined, foreL: undefined }, 0.6]); has.l[1] = 7.9; if (between(t, 8.5, 11.2)) king = 'l';
    r.keys.push([7.6, chew], [8, { ...HOLD, chest: -0.12, head: 0.06 }], [9.2, point, 0.3], [11.3, cheer], [13.2, { ...HOLD, armL: 1.5, foreL: 0.1, head: 0.05 }, 0.3], [14, laugh]); has.r[1] = 9.1;
    m.keys.push([7.6, chew], [8.2, { ...HOLD, head: 0.1 }], [9.25, { ...POSE.crouch, y: -24 }, 0.35], [9.95, { chest: 0.04, armL: 1.2, foreL: 0.75, armR: 1.1, foreR: 0.85 }, 0.35], [10.6, { chest: -0.34, head: 0.1, armL: 2.1, foreL: 0.1, armR: 1.95, foreR: 0.2 }, 0.45], [11.3, cheer], [13.2, { armL: 1.5, foreL: 0.1, head: 0.05 }, 0.3], [14, wave]); m.face.push([7.7, -1]); m.path.push([10.2, M0], [10.75, L0 + T * 0.38]); m.face.push([10.25, -1]); has.m[1] = 9.2;
    top = t >= 11.1 ? 'l' : t >= 10 ? 'm' : null; l.path.push([14, L0], [16.4, off]); l.face.push([13.95, 1]);
  }
  if (end === 1) { // down it goes, and out again, and down again
    r.keys.push([7.25, { chest: 0.14, head: 0.42, armL: 0.7, foreL: 1.9, armR: 0.1 }, 0.2], [7.8, { chest: 0, head: -0.12, armL: 0.5, foreL: 1.7 }, 0.25], [8.3, belly], [9.8, u => { let j = 0; for (const a of [0.55, 1.15, 1.8]) j += hop(u, a, 0.36); return { chest: -0.16 - 0.42 * j, head: -0.1 + 0.3 * j, armL: 0.6 + 0.8 * j, foreL: 0.5, armR: 0.4 + 0.7 * j, foreR: 0.5, legL: 0.15 + 0.2 * j, shinL: -0.25 * j }; }, 0.3], [11.95, { chest: 0.05, head: 0.1, armL: 0.3, foreL: 1.5 }], [12.8, point]); has.r[1] = 8.1;
    l.path.push([8.5, L0], [9.8, R0 + T * 0.4]); l.face.push([7.9, 1], [9.8, -1]); l.z = t > 8.5 ? z - 5 : l.z; l.keys.push([7.5, chew], [8, { ...POSE.up, head: 0.1 }], [8.5, {}], [9.9, u => { let j = 0; for (const a of [0.45, 1.05, 1.7]) j += hop(u, a - 0.24, 0.36); return { chest: 0.12 - 0.3 * j, armL: 2.3 - 0.95 * j, foreL: 0.5 - 0.35 * j, armR: 0.2, foreR: 0.4, legL: 0.2, legR: -0.2 }; }, 0.3], [12, cheer], [12.9, point]); has.l[1] = 8.4;
    m.keys.push([7.5, chew], [8.1, { ...HOLD, head: 0.1 }], [8.9, { chest: -0.25, head: 0.05, armL: 1.4, foreL: 0.1 }], [9.7, laugh], [12.18, { chest: 0.1, head: 0.35, armL: 0.9, foreL: 0.5, armR: 0.8, foreR: 0.5 }, 0.12], [12.6, startle, 0.2], [13.3, belly]); m.face.push([7.8, 1], [13.9, 1]); has.m[1] = 8.8; m.path.push([14.2, M0], [16.6, off]);
  }
  if (end === 2) { // nobody saw that
    m.keys.push([7.4, chew], [7.9, take, 0.3], [8.4, { ...POSE.shrug, chest: 0.02 }], [9, u => ({ chest: 0, head: 0.06 * Math.sin(u * 5), armL: 1.1 + 0.25 * Math.sin(u * 5), foreL: 0.8, armR: 0.8 - 0.25 * Math.sin(u * 5), foreR: 0.9 })], [10.9, take, 0.3], [11.35, BITE, 0.35], [11.85, startle, 0.2], [12.5, show, 0.35], [13.35, { ...POSE.hip, chest: -0.1, head: -0.05 }, 0.3], [14, { chest: -0.3, head: 0.15, armL: 2.4, foreL: 0.5, armR: 0.3 }, 0.25]);
    m.face.push([8.35, 1], [10.85, -1], [12.3, 1], [12.75, -1]); has.m = between(t, 8.1, 11.05) ? [99, 99] : [4.3, 12.2]; if (between(t, 8.1, 11.05)) rest = 1; m.path.push([14, M0], [15.7, off]);
    r.keys.push([7.5, chew], [9, { ...HOLD, head: 0.1 }], [9.6, chew], [12.1, { ...HOLD, head: 0.1 }], [12.75, { armL: 1.5, foreL: 0.06, armR: 0.2, foreR: 0.8, chest: -0.08, head: 0.06 }, 0.3], [13.5, laugh], [15, BITE, 0.4], [15.6, chew]); ate.r = Math.min(ate.r, 0.67);
    l.keys.push([7.25, { ...HOLD, y: 6, head: 0.14 }, 0.15], [7.55, { chest: 0.06, head: 0.02, armL: 0.9, foreL: 1.5, armR: 0.1 }, 0.3], [8.9, tiptoe, 0.3], [9.35, { chest: -0.5, head: 0.34, armL: 1.5, foreL: 0.02, armR: -0.5, foreR: 0.6, legR: -0.35, footR: 0.35 }, 0.3], [9.95, { chest: 0.1, head: 0.3, armL: -0.25, foreL: 0.5, armR: -0.3, foreR: 0.55 }, 0.3], [12.95, startle, 0.2], [13.35, POSE.shrug, 0.25], [13.75, {}, 0.2]); l.face.push([7.75, -1], [8.25, 1], [9.95, -1], [12.2, 1], [13.7, -1]); l.path.push([8.7, L0], [9.2, L0 + T * 0.12], [9.75, L0 + T * 0.12], [10.1, L0], [13.7, L0], [14.5, off]); has.l[1] = 7.5; if (between(t, 7.5, 9.6)) king = 'l'; else if (between(t, 9.6, 11.05)) king = 'rest'; else if (between(t, 12.1, 13.7)) king = 'm';
  }
  for (const w of [l, r, m]) w.path.at(-1)[0] < fin && w.path.at(-1)[1] !== off && w.path.push([fin, w.path.at(-1)[1]]);
  const wear = (w, o) => top === w && !(w === 'm') ? crown(0.1) : o.hat, hold = {}, put = (w, i, o) => { hold[w] = one(k, i, { ...o, hat: wear(w, o), alpha: A(w === 'r' ? 0 : 0.1) }); c.save(); c.globalAlpha *= gone; things(w, hold[w], o.z - 1); c.restore(); };
  const size = T * (e.full ? 0.21 : 0.23);
  function things(w, h, zz) { // what each has in their hands
    const d = h.d < 0 ? -1 : 1, [a, b] = e.at(h.near[0], h.near[1], zz);
    if (w === 'm' && between(t, 2.45, 4.25)) { line(c, [[a - 3 * d, b + 1], [a + T * 0.2 * d, b + T * 0.07]], '#1b1f24', 3.6); line(c, [[a + T * 0.02 * d, b + 1], [a + T * 0.2 * d, b + T * 0.07]], '#eef3f6', 2); }
    if (w === 'm' && top === 'm') { const X = (h.near[0] + h.far[0]) / 2, Y = Math.max(h.near[1], h.far[1]), [p, v] = e.at(X, Y, zz); c.save(); c.translate(p, v - T * 0.02); c.rotate(0.1 * Math.sin(t * 7)); crownHat(c, T * 0.25); c.restore(); }
    const [t0, t1] = has[w]; if (between(t, t0, t1)) { const u = settle(at(t, t0, t0 + 0.4)), [p, v] = e.at(q.x - q.w * 0.07, q.top + 2, q.z); c.save(); c.translate(lerp(p, a, u), lerp(v, b, u) - T * 0.02); c.scale(d * 1, 1); const lift = clamp((h.near[1] - T * 0.55) / (T * 0.2), 0, 1); slice(c, -size * 0.1, 0, size, 0.5 * lift - 0.1, ate[w]); c.restore(); }
    if (king === w) hero(a, b - T * 0.02, T * (end === 2 && w === 'l' ? 0.17 : 0.23));
  }
  function hero(x, y, h, a = 0.06 * Math.sin(t * 3)) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, x, y - h * 0.5, h * 1.5, '#ffcf5a', 0.6); c.restore(); figure(c, x, y, h, a); }
  put('m', 2, m); laid(c, e, stage, plate);
  if (rest) { const [a, b] = e.at(q.x - q.w * 0.3, q.top + 1, q.z); slice(c, a, b, size, 0, 0.67); if (king === 'rest') figure(c, a - size * 0.16, b + size * 0.05, size * 0.42, -1.2); }
  if (l.z > r.z) { put('l', 0, l); put('r', 1, r); } else { put('r', 1, r); put('l', 0, l); }
  const H = T * 1.17, bang = '#c9252f', { l: hl, r: hr, m: hm } = hold;
  for (const [w, a] of [['l', 5.9], ['r', 5.95], ['m', 6.05], ['l', 7.2], ['r', 7.25], ['m', 7.3]]) for (let i = 0; i < 4; i++) { const u = at(t, a, a + 0.55), h = hold[w]; if (u <= 0 || u >= 1) continue; const [x, y] = e.at(h.x + h.d * T * (0.13 + 0.1 * noise(i + a) * u), T * (0.84 - 0.5 * u * u), z); c.fillStyle = '#d99a48'; c.fillRect(x + (i - 1.5) * 2, y, 2, 2); } // crumbs
  say(k, hm.x, H, z + 17, '♪', 6.1, 7); 
  if (end === 0) { say(k, hl.x, H, z, '!', 7.3, 8.6, bang); say(k, hr.x, H, z, '?', 8.1, 9.1); say(k, hl.x, T * 1.36, z, '$', 12.9, 14.6, bang); say(k, hm.x, H, z + 17, '♪', 11.5, 13); }
  if (end === 1) {
    say(k, hr.x, H, z, '…', 7.9, 9.3); say(k, hm.x, H, z + 17, '?', 8.5, 9.6); const a = 11.66, b = 12.2; if (between(t, a, b)) { const u = (t - a) / (b - a), x0 = hr.x - T * 0.14, x1 = hm.x + T * 0.1, [x, y] = e.at(lerp(x0, x1, u), T * 0.86 + T * 0.42 * 4 * u * (1 - u), z); hero(x, y, T * 0.18, -9 * u); }
    say(k, hm.x, H, z + 17, '!', 12.3, 13.3, bang); say(k, hm.x, H, z + 17, '…', 13.6, 15.2); say(k, hr.x, H, z, '♪', 13, 14.6);
  }
  if (end === 2) { say(k, hl.x, H, z, '!', 7.3, 8.3, bang); say(k, hl.x, H, z, '♪', 10.1, 11.7); say(k, hm.x, H, z + 17, '!', 11.85, 12.55, bang); say(k, hl.x, H, z, '!', 12.95, 13.9, bang); say(k, hr.x, H, z, '♪', 15, 16); }
}

EVENTS.push(
  { name: 'grass', label: 'The wrong boot', floor: 'hangar', when: () => day.up.has('boots'), ends: [11.8, 12, 12], play: grass, day: '-01-05' },
  { name: 'rosca', label: 'The rosca', floor: 'hangar', when: () => day.up.has('gifts'), ends: [17, 17, 17], play: share, day: '-01-06' },
);
