// The Halloween props and the dancing skeleton's bones, modelled with the kit and baked once: open spooky-bake.html and
// save the two sheets into assets/base/ (?spooky-props or ?spooky-bones for one, &only=a0,box to look at a few).
import { SPOOK, SPOOKS, BONE, BONE_SCALE, BONES, JOINT } from '../../js/base/spooky-cells.js';
import { sec } from './zodiac-bake.js';

const K = window.SentaiKeyTurnKit.canvas, M = K.model, { tau, noise, light, deep, fade, poly, line, disc } = K, B = Math.PI / 2;
const { block, ball, lathe, loft, tube, plate, join, move, mats, over, surface } = M;
const paint = q => mats.paint(q), metal = (q, m = 0.5) => mats.metal(q, { metal: m }), glow = q => mats.glow(q), plastic = q => mats.plastic(q), matte = q => mats.matte(q);
const gold = metal('#e8b23a', 0.55), steel = metal('#98a2ac'), iron = metal('#4c5259', 0.35), dark = plastic('#23272e'), wood = paint('#a9743c'), white = paint('#f4efe2');
const ring = (r, t, m, n = 24) => lathe([[r - t, -t], [r, -t * 0.6], [r + t * 0.4, 0], [r, t * 0.6], [r - t, t]], n, m);
const at = (m, a, o = {}) => move(m, { at: a, ...o });

// ---------- props, feet at 0; { mesh, after(c, k): painted on top, in world units with up negative } ----------
const PUMP = [['#e8761a', '#ff9d2e'], ['#a5623a', '#c98350'], ['#ff8f3a', '#ffc27a']];
function pumpkin(face, make) {
  const R = 45, H = 34, lobes = 10, [low, top] = PUMP[make], mat = make === 1 ? metal(low, 0.45) : make === 2 ? mats.metal(top, { metal: 0.3 }) : paint(low);
  const r = a => 1 - 0.13 * (1 - Math.abs(Math.sin(a * lobes / 2)) ** 0.55), skin = surface((u, v) => { const a = u * tau + 0.157, b = v * Math.PI, q = r(a), s = Math.sin(b) ** 0.82; return [Math.sin(a) * R * q * s, H + Math.cos(b) * H * (0.86 + 0.14 * q) - 5 * Math.exp(-((b / 0.34) ** 2)), -Math.cos(a) * R * q * s * 0.94]; }, 80, 22, mat, { seam: true });
  const stem = make === 2 ? join(at(lathe([[7, 0], [5, 7], [6.4, 9], [0, 13]], 16, steel), [0, 63, 0]), over(at(ball(3, glow('#8ffbe4'), 12, 8), [0, 77, 0]), 4)) : tube([[0, 60, 0], [1, 68, 0], [5, 76, -2], [11, 80, -3]], u => 6.4 - 2.6 * u, 8, make ? iron : paint('#5f7a34'));
  const leaf = make ? null : join(at(plate([[0, 0], [9, 7], [15, 4], [22, 9], [20, -2], [25, -8], [14, -9], [7, -7]], 1.4, paint('#4f8a34'), { bevel: 0.4, fan: true }), [2, 65, -7], { turn: [0.6, 0, -0.2] }), tube([[-2, 64, -4], [-12, 72, -8], [-17, 65, -11], [-21, 70, -12], [-25, 63, -13]], () => 1.1, 6, paint('#5f8a3a')));
  const bolts = make === 1 ? Array.from({ length: 14 }, (_, i) => { const a = (i - 6.5) * 0.2; return over(at(ball(1.5, steel, 8, 5), [Math.sin(a) * 43.4, 41 + 5 * Math.cos(a * 2), -Math.cos(a) * 41]), 6); }) : [];
  // the cuts: outline of each, a dark rim for how thick the wall is, and the light behind
  const cuts = face === 'a' ? [[[-26, 52], [-9, 45], [-22, 36]], [[26, 53], [9, 45], [23, 37]], [[-4, 38], [4, 38], [0, 45]], [[-29, 28], [-20, 31], [-16, 25], [-9, 30], [-3, 24], [4, 30], [10, 25], [17, 31], [29, 29], [21, 15], [13, 11], [9, 16], [2, 9], [-6, 15], [-12, 10], [-22, 16]]]
    : [[[-27, 45], [-24, 53], [-15, 56], [-8, 49], [-9, 40], [-18, 37]], [[11, 47], [13, 54], [20, 55], [25, 49], [22, 41], [14, 41]], [[-3, 36], [3, 37], [1, 42]], [[-24, 23], [-14, 27], [-13, 21], [-6, 21], [-5, 28], [8, 28], [9, 21], [16, 21], [16, 27], [26, 24], [18, 12], [4, 7], [-12, 10]]];
  return { mesh: join(skin, stem, ...(leaf ? [leaf] : []), ...bolts), after(c) {
    for (const p of cuts) { const q = p.map(([x, y]) => [x, -y]), [mx, my] = [q.reduce((n, v) => n + v[0], 0) / q.length, q.reduce((n, v) => n + v[1], 0) / q.length]; poly(c, q.map(([x, y]) => [mx + (x - mx) * 1.07, my + (y - my) * 1.1]), deep(low, 0.62)); c.save(); c.beginPath(); q.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.clip(); c.fillStyle = fade(c, 0, -58, 0, -6, '#ff8a1e', '#ffd34f', '#fff3b4'); c.fillRect(-60, -70, 120, 80); c.translate(1.6, 2.6); poly(c, q, 'rgba(0,0,0,0)', make === 2 ? '#ffb45a' : deep(low, 0.35), 4.6); c.restore(); }
    c.globalCompositeOperation = 'lighter'; for (const [x, y, r2] of [[-17, -46, 24], [17, -46, 24], [0, -20, 38]]) K.glow(c, x, y, r2, '#ff9a2a', 0.34); c.globalCompositeOperation = 'source-over';
  } };
}
// A toolbox as a mechanic carries it, seen a little from above, lid up behind.
const toolbox = () => join(block(92, 34, 40, paint('#c8302a'), { bevel: 2.4 }), over(at(block(94, 4, 42, steel, { bevel: 1 }), [0, 31, 0]), 2), over(at(block(80, 3, 28, dark), [0, 33.4, 0]), 4), at(move(block(92, 36, 5, paint('#a8231f'), { bevel: 2 }), { turn: [0.32, 0, 0] }), [0, 34, 21]),
  ...[-28, 28].map(x => over(at(block(12, 13, 3, steel, { bevel: 1 }), [x, 21, -21]), 8)), over(at(tube([[-13, 0, 0], [-13, 8, 0], [13, 8, 0], [13, 0, 0]], () => 1.9, 8, iron), [0, 12, -22.6]), 9), ...[[-34, '#ffcf4a', 0.2], [36, '#3f8fe0', -0.24]].map(([x, q, a]) => over(at(join(lathe([[2.2, 0], [2.2, 18]], 8, steel), at(lathe([[4.4, 0], [5, 4], [4.4, 14], [0, 16]], 10, paint(q)), [0, 17, 0])), [x, 30, -2], { turn: [0, 0, a] }), 5)));
// The plastic hand off a joke shop's shelf; its foot is where the box's rim cuts it.
function hand(shut) {
  const skin = paint('#7fc45a'), nail = paint('#2c3a22'), out = [loft([sec(0, 9, 7.6), sec(22, 7.6, 6.4), sec(33, 9.6, 6), sec(47, 13.4, 6.6, -1, 2.4), sec(57, 13, 6, -1, 2.4), sec(60, 9, 4)]).mesh(20, 14, skin), at(ring(9, 1.6, paint('#5d9a3e'), 20), [0, 3, 0]), ...[0, 1, 2].map(i => over(at(tube([[-5, 0, 0], [0, -1.4, 0], [5, 0, 0]], () => 0.6, 5, paint('#4c8a34')), [0, 10 + i * 5, -7.4]), 6))];
  [[-10.4, 54, 17, -0.24], [-3.6, 58, 21, -0.08], [3.4, 58, 20, 0.06], [10, 54, 16, 0.24]].forEach(([x, y, l, a]) => { const p = shut ? [[0, 0, 0], [0, 7, -5], [0, 4, -12], [0, -5, -13]] : [[0, 0, 0], [Math.sin(a) * l * 0.5, l * 0.5, 0], [Math.sin(a) * l * 0.95, l * 0.9, -4], [Math.sin(a) * l * 1.1, l * 1.16, -10]], e = p.at(-1); out.push(over(at(tube(p, u => 3.7 - 1.1 * u, 9, skin), [x, y, -1]), shut ? 8 : 2), over(at(lathe([[2.6, 0], [2.4, 3], [0, 7]], 8, nail), [x + e[0], y + e[1], -1 + e[2]], { turn: shut ? [Math.PI, 0, 0] : [-0.5, 0, -a] }), 11)); });
  out.push(over(at(tube(shut ? [[0, 0, 0], [6, 4, -6], [0, 8, -12]] : [[0, 0, 0], [8, 7, -3], [13, 16, -7]], u => 4.2 - 1.3 * u, 9, skin), [12, 38, -2]), 7));
  return join(...out);
}
// A cauldron of mate for the whole crew, with a bombilla to match.
const cauldron = () => join(lathe([[0, 6], [18, 6], [32, 12], [42, 26], [43, 40], [37, 53], [41, 57], [41, 61], [36, 61]], 34, iron), over(lathe([[36, 58], [0, 58.6]], 30, paint('#6f9a35')), 3), ...Array.from({ length: 26 }, (_, i) => { const a = i * 2.4, q = 33 * Math.sqrt((i + 0.5) / 26); return over(at(ball(2.6 + 2 * noise(i), paint(i % 3 ? '#8fb84a' : '#c2d97c'), 9, 6), [Math.cos(a) * q, 58, Math.sin(a) * q], { scale: [1, 0.55, 1] }), 5); }),
  ...[-26, 26].map(x => at(lathe([[5, 0], [3.4, 5], [4.6, 13], [0, 14]], 10, iron), [x, 0, -12])), at(lathe([[5, 0], [3.4, 5], [4.6, 13], [0, 14]], 10, iron), [0, 0, 22]), ...[-1, 1].map(s => over(at(move(ring(7, 1.7, steel, 16), { turn: [B, 0, 0] }), [s * 43, 42, -8]), 6)),
  over(tube([[10, 56, 4], [24, 88, 2], [30, 98, 0], [40, 101, -2]], u => 2.6 - 0.5 * u, 10, steel), 9), over(at(ring(3.4, 1, gold, 12), [19, 76, 2.6], { turn: [0, 0, -0.42] }), 11), ...[-1, 0, 1].map(i => over(at(block(9, 3, 9, wood, { bevel: 1 }), [i * 22, 0, -20 + Math.abs(i) * 6], { turn: [0, i * 0.7, 0] }), 8)));
// Two hubcaps and eight exhaust pipes: a spider that has seen the inside of a lorry.
function spider() {
  const out = [at(ball(27, paint('#3a2a55'), 28, 18), [0, 66, 14], { scale: [1.08, 0.94, 1.05] }), at(ball(17, paint('#2a1f3e'), 24, 16), [0, 50, -20])];
  for (const [i, x, y, r] of [[0, -7, 57, 5.4], [1, 7, 57, 5.4], [2, -13, 50, 3], [3, 13, 50, 3], [4, 0, 62, 2.6]]) out.push(over(at(ball(r, white, 14, 9), [x, y, -34 + Math.abs(x) * 0.3], { scale: [1, 1, 0.6] }), 9), over(at(ball(r * 0.5, dark, 10, 7), [x + (i < 2 ? 1.4 : 0), y - 1, -37 + Math.abs(x) * 0.3], { scale: [1, 1, 0.6] }), 12));
  for (const s of [-1, 1]) { out.push(over(at(lathe([[2.6, 0], [2, 5], [0, 9]], 8, white), [s * 4.6, 42, -34], { turn: [Math.PI, 0, s * 0.16] }), 10)); for (let i = 0; i < 4; i++) { const z = -20 + i * 12, l = [46, 58, 60, 50][i], a = [[s * 14, 52, z], [s * (22 + l * 0.32), 88 + i * 3, z - 4 + i * 3], [s * (34 + l * 0.72), 44, z - 14 + i * 10], [s * (30 + l), 0, z - 18 + i * 12]]; for (let q = 0; q < 3; q++) out.push(over(tube([a[q], a[q + 1]], () => 4 - q, 8, q % 2 ? steel : iron), 3)); for (const q of [1, 2]) out.push(over(at(ball(5 - q, paint('#ff8a1e'), 12, 8), a[q]), 6)); } }
  for (let i = 0; i < 3; i++) out.push(over(at(ball(5.4 - i, paint('#ff8a1e'), 12, 8), [0, 91 - i * 1.5, 4 + i * 11], { scale: [1.5, 0.4, 1] }), 6)); return join(...out);
}
// A broom that passed its yearly inspection: a lamp, a saddle and a number plate.
const broom = () => join(at(tube([[-66, 24, 0], [0, 32, 0], [72, 44, 0]], () => 2.8, 9, wood), [0, 0, 0]), ...Array.from({ length: 34 }, (_, i) => { const a = i * 2.4, q = Math.sqrt((i + 0.5) / 34); return tube([[-42, 27 + Math.sin(a) * 3 * q, Math.cos(a) * 3 * q], [-58, 25 + Math.sin(a) * 10 * q, Math.cos(a) * 10 * q], [-80 - 5 * noise(i), 22 + Math.sin(a) * 13 * q, Math.cos(a) * 12 * q]], u => 1.6 - 0.8 * u, 5, paint(i % 3 ? '#d9a94a' : '#a8772c')); }),
  ...[-45, -51].map(x => over(at(ring(6, 1.3, paint('#c8302a'), 16), [x, 26.4, 0], { turn: [0, 0, B + 0.12] }), 6)), over(at(loft([sec(0, 13, 5), sec(4, 15, 6.4), sec(7, 11, 4)]).mesh(18, 5, plastic('#2a2320')), [2, 34, 0], { turn: [0, 0, 0.1] }), 5), over(at(join(lathe([[0, 0], [6, 0], [7.4, 7], [6.4, 9]], 18, steel), over(at(ball(6, glow('#fff0b0'), 14, 9), [0, 8, 0], { scale: [1, 0.4, 1] }), 3)), [66, 47, -3], { turn: [0, 0, -B + 0.2] }), 8), over(at(block(25, 11, 1.8, white, { bevel: 0.6 }), [-28, 15, -4]), 9), over(at(block(27, 13, 1.4, dark, { bevel: 0.6 }), [-28, 14, -3]), 7), ...[-9, 9].map(x => over(tube([[-28 + x, 28, -2], [-28 + x, 26, -4]], () => 0.9, 5, steel), 8)), ...[-36, 52].flatMap(x => [tube([[x, 27 + (x + 66) * 0.13, 0], [x - 6, 0, -8]], () => 1.6, 6, iron), tube([[x, 27 + (x + 66) * 0.13, 0], [x + 6, 0, 8]], () => 1.6, 6, iron)]));
const SWEET = ['#ff4b6e', '#ffd23f', '#54c8ff', '#8be05a', '#b06aff', '#ff8a1e'];
const sweets = (r, y, n) => Array.from({ length: n }, (_, i) => { const a = i * 2.4, q = Math.sqrt((i + 0.5) / n), m = paint(SWEET[i % 6]); return over(at(join(ball(4.2, m, 12, 8), ...[-1, 1].map(s => at(lathe([[1, 0], [3.4, 4.4], [0, 4]], 8, m), [s * 3.6, 0, 0], { turn: [0, 0, -s * B] }))), [Math.cos(a) * r * q, y + 7 * (1 - q * q), Math.sin(a) * r * q], { turn: [noise(i) * 2, noise(i * 3) * 6, noise(i * 7) * 2] }), 4); });
const MAKE = {
  a0: () => pumpkin('a', 0), b0: () => pumpkin('b', 0), a1: () => pumpkin('a', 1), b1: () => pumpkin('b', 1), a2: () => pumpkin('a', 2), b2: () => pumpkin('b', 2),
  box: () => ({ mesh: toolbox(), yaw: 0.16, tip: -0.12 }), hand: () => ({ mesh: hand(false), yaw: 0.24 }), fist: () => ({ mesh: hand(true), yaw: 0.24 }), cauldron: () => ({ mesh: cauldron(), yaw: 0.1, tip: -0.2 }), spider: () => ({ mesh: spider(), yaw: 0.16, tip: -0.06 }), broom: () => ({ mesh: broom(), yaw: 0.12, after(c) { c.font = '800 9px "Saira Condensed","Arial Narrow",Arial,sans-serif'; c.textAlign = 'center'; c.fillStyle = '#1b1f2a'; c.fillText('W1TCH', -26, -17.6); } }),
  bucket: () => ({ mesh: join(lathe([[0, 0], [22, 0], [29, 14], [30, 26], [27, 38], [28, 41], [24, 41]], 30, paint('#ff7f1c')), over(lathe([[24, 37], [0, 37]], 20, dark), 2), tube([[-28, 38, 0], [-24, 58, 0], [0, 66, 0], [24, 58, 0], [28, 38, 0]], () => 1.4, 7, dark), ...sweets(20, 40, 15)), tip: -0.14, after(c) { for (const [p, d] of [[[[-16, -29], [-5, -25], [-14, -19]]], [[[16, -29], [5, -25], [14, -19]]], [[[-17, -14], [-8, -16], [-5, -12], [0, -16], [5, -12], [8, -16], [17, -14], [8, -6], [-8, -6]]]]) poly(c, p, '#1f1712'); } }),
  // a kettle that makes the fog
  kettle: () => ({ mesh: join(lathe([[0, 0], [26, 0], [29, 6], [27, 22], [18, 35], [13, 38], [0, 40]], 30, steel), over(at(ball(3.4, dark, 10, 7), [0, 42, 0]), 3), tube([[23, 14, 0], [34, 22, 0], [40, 34, 0]], u => 5 - 2 * u, 10, steel), tube([[-20, 30, 0], [-17, 52, 0], [13, 54, 0], [18, 34, 0]], () => 2.2, 8, dark), over(lathe([[28.6, 9], [29, 11], [28.4, 13]], 30, paint('#c8302a')), 3)), yaw: 0.12, tip: -0.1 }),
};
const L = M.lamps({ sun: { dir: [-0.4, 0.85, -0.5], col: '#fff0d8', power: 0.95 }, sky: '#c3bede', ground: '#4a3340', amb: 0.46, rim: '#ffc98a' }), S = 8, OVER = 3;
const lens = y => { const P = { pos: [0, y, -1500], f: 1500 * S, near: 60, view: p => [p[0], p[1] - y, p[2] + 1500], screen: v => [1500 * S * v[0] / v[2], -1500 * S * v[1] / v[2]] }; P.proj = p => { const v = P.view(p); return [...P.screen(v), v[2]]; }; return P; };
export function bakeProps(only) {
  const C = SPOOK, out = document.createElement('canvas'), big = document.createElement('canvas'), o = out.getContext('2d'), c = big.getContext('2d'), P = lens(50);
  out.width = C.w * C.cols; out.height = C.h * Math.ceil(SPOOKS.length / C.cols); big.width = C.w * OVER; big.height = C.h * OVER; c.lineJoin = c.lineCap = 'round'; o.imageSmoothingQuality = 'high';
  SPOOKS.forEach(([name, size], n) => {
    if (only && !only.includes(name)) return; const k = C.w / size * OVER, { mesh, yaw = 0, tip = 0, after } = MAKE[name]();
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, big.width, big.height); c.setTransform(k / S, 0, 0, k / S, big.width / 2, big.height - C.foot * OVER - 50 * k);
    M.draw(c, P, mesh, { at: [0, 0, 0], turn: [tip, yaw, 0] }, L, { seam: 0.7 * S });
    if (after) { c.setTransform(k, 0, 0, k, big.width / 2, big.height - C.foot * OVER); after(c); }
    o.drawImage(big, n % C.cols * C.w, Math.floor(n / C.cols) * C.h, C.w, C.h);
  });
  return out;
}

// ---------- the skeleton ----------
// What it is made of, from broomsticks to chrome: bone, joint, what is inside the eyes, and how thick it is.
const LOOK = [
  { bone: paint('#d9bf8e'), joint: iron, eye: dark, glint: paint('#ffb52e'), r: 1.05 }, { bone: metal('#9aa19c', 0.4), joint: metal('#a8562f', 0.35), eye: dark, glint: glow('#ffb040'), r: 1.1 }, { bone: plastic('#f6f3ea'), joint: plastic('#2a2e36'), eye: dark, glint: glow('#ff5a3a'), r: 1.15 },
  { bone: glow('#a9f0ff'), joint: metal('#56679a', 0.4), eye: plastic('#17204a'), glint: glow('#ff7ae0'), r: 0.9 }, { bone: metal('#e6edf2', 0.6), joint: gold, eye: dark, glint: glow('#ff3d3d'), r: 1.15 },
];
const long = (l, r, q) => join(tube([[0, 0, 0], [0, -l * 0.5, 0], [0, -l, 0]], u => r * (0.72 + 0.62 * Math.abs(u * 2 - 1) ** 3), 12, q.bone), ...[0, l].flatMap(y => [-1, 1].map(s => at(ball(r * 0.95, q.bone, 12, 8), [s * r * 0.62, -y + (y ? 1 : -1), 0])))), pin = (r, q) => over(at(join(lathe([[0, 0], [r, 0], [r, 2], [r * 0.7, 3], [0, 3.2]], 14, q.joint), over(at(block(r * 1.5, 0.9, 0.9, dark), [0, 3.2, 0]), 3)), [0, 0, -r * 1.1], { turn: [-B, 0, 0] }), 9);
const PART = {
  skull: q => join(at(ball(19, q.bone, 28, 20), [0, 31, 1], { scale: [0.98, 0.94, 1.04] }), at(loft([sec(6, 9, 8, -5), sec(12, 12.6, 11, -4, 2.4), sec(22, 15.4, 13, -3, 2.3)]).mesh(20, 5, q.bone), [0, 0, 0]), ...[-1, 1].flatMap(s => [over(at(ball(6.3, q.eye, 16, 10), [s * 7.6, 26, -16.6], { scale: [1, 1.12, 0.5] }), 8), over(at(ball(2.1, q.glint, 10, 7), [s * 7.2, 25.6, -20]), 12)]), over(at(plate([[-2.8, 0], [2.8, 0], [0, 6]], 1.4, q.eye, { bevel: 0.3 }), [0, 14.6, -18]), 9), ...[-2, -1, 0, 1, 2].map(i => over(at(block(3, 4.6, 2, q.bone, { bevel: 0.8 }), [i * 3.5, 4.6, -13.6 + Math.abs(i) * 0.9]), 8)), over(at(tube([[-9, 0, 0], [0, 1.5, -2], [9, 0, 0]], () => 0.7, 5, q.joint), [0, 45, -10]), 5), ...[-6, 0, 6].map(x => over(at(tube([[x, -1.8, -11.6], [x, 3.6, -9.6]], () => 0.55, 5, q.joint), [0, 45, 0]), 6))),
  jaw: q => join(tube([[-12, 0, 4], [-10.6, -8, -5], [-5, -13, -11], [5, -13, -11], [10.6, -8, -5], [12, 0, 4]], () => 3, 10, q.bone), ...[-2, -1, 0, 1, 2].map(i => over(at(block(2.9, 4.4, 2, q.bone, { bevel: 0.7 }), [i * 3.4, -11 + Math.abs(i) * 0.7, -13.6 + Math.abs(i) * 1.1]), 6)), ...[-1, 1].map(s => over(at(ball(2, q.joint, 10, 7), [s * 12.6, 0, 1]), 5))),
  ribs: q => join(tube([[0, 0, 3], [0, 24, 4], [0, 48, 3], [0, 58, 0]], () => 2.6 * q.r, 9, q.joint), ...Array.from({ length: 8 }, (_, i) => at(lathe([[2.6, -1.6], [4.4, 0], [2.6, 1.6]], 12, q.bone), [0, 2 + i * 6.8, 3.4])), ...Array.from({ length: 5 }, (_, i) => { const w = [13, 16.4, 18, 17.4, 13][i], y = 20 + i * 7; return tube(Array.from({ length: 17 }, (_, j) => { const a = B + (j / 16) * (tau - 0.5) + 0.25; return [Math.cos(a) * w, y - 4.6 * Math.max(0, -Math.sin(a)) ** 1.4 + (i < 1 ? -2 : 0), Math.sin(a) * w * 0.62]; }).filter((_, j) => i > 0 || (j < 6 || j > 10)), () => 1.75 * q.r, 8, q.bone); }), over(tube([[0, 24, -11.6], [0, 47, -9.6]], () => 2.4, 8, q.bone), 6), ...[-1, 1].map(s => tube([[0, 50, -8], [s * 11, 53, -6], [s * 21, 50, 1]], () => 2 * q.r, 8, q.bone)), ...[-1, 1].map(s => at(ball(4.2, q.joint, 12, 8), [s * 21, 50, 0]))),
  hips: q => join(...[-1, 1].map(s => at(plate([[1, -3], [5, 2], [9, 9], [16, 11], [20, 6], [17, -1], [12, -5], [12, -11], [7, -15], [2, -12]].map(([x, y]) => [x * s, y]), 5, q.bone, { bevel: 1.6, fan: true }), [0, 0, 0], { turn: [0, s * 0.3, 0] })), ...[-1, 1].map(s => over(at(ball(2.6, q.eye, 12, 8), [s * 7, -8, -4], { scale: [1, 1.2, 0.4] }), 6)), over(at(plate([[-5, 6], [5, 6], [3, -3], [0, -8], [-3, -3]], 5, q.bone, { bevel: 1.2, fan: true }), [0, 0, -1]), 5), ...[-1, 1].map(s => over(at(ball(4, q.joint, 12, 8), [s * 12, -5, -2]), 7))),
  arm: q => join(long(29, 3.3 * q.r, q), pin(3.4, q)),
  fore: q => join(...[-1, 1].map(s => at(tube([[s * 1.6, 0, 0], [s * 2.6, -13, 0], [s * 1.4, -26, 0]], () => 1.7 * q.r, 8, q.bone), [0, 0, 0])), at(ball(4, q.bone, 12, 8), [0, -28, 0], { scale: [1.2, 0.9, 0.7] }), ...[-1.5, -0.5, 0.5, 1.5].map(i => tube([[i * 2.2, -30, 0], [i * 3.2, -38, -1], [i * 3.6, -45 + Math.abs(i), -4]], u => 1.35 - 0.3 * u, 7, q.bone)), tube([[4, -29, 0], [8.6, -34, -2], [9.4, -39, -4]], () => 1.25, 7, q.bone), pin(3.2, q)),
  thigh: q => join(long(42, 3.9 * q.r, q), pin(3.8, q)),
  shin: q => join(...[[0, 2.5], [3.8, 1.5]].map(([x, r]) => tube([[x, 0, 0], [x * 1.3, -20, 0], [x * 0.6, -39, 0]], () => r * q.r, 9, q.bone)), at(ball(3.4, q.joint, 12, 8), [0, -40, 0]), at(loft([sec(0, 5, 9, -4, 2.6), sec(3, 5, 9, -4, 2.6), sec(6, 3, 4, 0)]).mesh(16, 4, q.bone), [1, -46, 0]), ...[-1, 0, 1].map(i => over(at(ball(1.9, q.bone, 9, 6), [1 + i * 3.2, -44.4, -13]), 5)), pin(3.6, q)),
};
export function bakeBones(only) {
  const out = document.createElement('canvas'), big = document.createElement('canvas'), o = out.getContext('2d'), c = big.getContext('2d'), P = lens(0), k = BONE_SCALE * OVER; out.width = BONE * BONES.length; out.height = BONE * LOOK.length; big.width = big.height = BONE * OVER; c.lineJoin = c.lineCap = 'round'; o.imageSmoothingQuality = 'high';
  LOOK.forEach((look, row) => { if (only && !only.includes(String(row))) return; BONES.forEach((name, col) => { const [x, y] = JOINT[name]; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, big.width, big.height); c.setTransform(k / S, 0, 0, k / S, x * OVER, y * OVER); M.draw(c, P, PART[name](look), { at: [0, 0, 0], turn: [0, 0, 0] }, L, { seam: 0.7 * S }); o.drawImage(big, col * BONE, row * BONE, BONE, BONE); }); });
  return out;
}
const q = new URLSearchParams(location.search), only = q.get('only')?.split(',');
if (document.getElementById('spooks')) for (const [name, make] of [['spooky-props', bakeProps], ['spooky-bones', bakeBones]]) {
  if (location.search && !q.has(name)) continue; const sheet = make(only), link = document.createElement('a');
  link.download = name + '.webp'; link.textContent = 'Save ' + link.download; link.href = sheet.toDataURL('image/webp', 0.88); document.getElementById('spooks').append(link, sheet);
}
