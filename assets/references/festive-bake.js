// The holiday props and the party guests, modelled with the kit and baked once: open festive-bake.html and save the sheets
// into assets/base/ (?festive-props or ?guests for one of them, &only=soldier,deer to look at a few).
import { PROP, PROPS, GUESTS, GUEST_POSES } from '../../js/base/festive-cells.js';
import { sec, along, leg, quad, stick, hoof } from './zodiac-bake.js';

const K = window.SentaiKeyTurnKit.canvas, M = K.model, { tau, noise, light, deep, rig } = K, B = Math.PI / 2;
const { block, ball, lathe, loft, tube, plate, join, move, mats, over, surface } = M;
const FIVE = ['#e2332b', '#ffcb3a', '#2f86e0', '#35b25a', '#f06aa8'];
const paint = q => mats.paint(q), metal = q => mats.metal(q, { metal: 0.5 }), cloth = q => mats.cloth(q, { two: true }), glow = q => mats.glow(q);
const gold = mats.metal('#e8b23a', { metal: 0.55 }), steel = metal('#98a2ac'), dark = mats.plastic('#23272e'), white = paint('#f8f4ea'), red = paint('#d3322c'), black = paint('#1f2127'), wood = paint('#a9743c');
const ring = (r, t, m, n = 24) => lathe([[r - t, -t], [r, -t * 0.6], [r + t * 0.4, 0], [r, t * 0.6], [r - t, t]], n, m);
const bulb = (at, d, i, r = 3) => over(stick(join(lathe([[r * 0.7, -2], [r * 0.7, 1.4]], 8, dark), over(move(ball(r, glow(light(FIVE[i % 5], 0.12)), 10, 7), { at: [0, r, 0] }), 3)), at, d), 8);
// A bow lying on top of something: two loops, two tails and the knot.
const bow = (s, m, m2 = m) => join(...[-1, 1].flatMap(q => [
  surface((u, v) => { const a = u * tau; return [q * s * (0.52 - 0.52 * Math.cos(a)) * 1.02, s * 0.44 * Math.sin(a) * (0.55 + 0.45 * (0.5 - 0.5 * Math.cos(a))) + s * 0.16, (v - 0.5) * s * 0.5 * (0.6 + 0.4 * Math.abs(Math.sin(a / 2)))]; }, 16, 3, m),
  surface((u, v) => [q * s * (0.1 + 0.8 * u), s * (0.12 + 0.12 * Math.sin(u * 5) - 0.42 * u * u), (v - 0.5) * s * 0.36 - u * s * 0.42], 8, 2, m2)]), over(move(ball(s * 0.2, m, 12, 8), { at: [0, s * 0.18, 0], scale: [1, 1, 1.3] }), 6));

// ---------- props, feet at 0 ----------
function gift(w, h, d, a, b, spots) {
  const A = paint(a), C = paint(light(b, 0.05)), dots = spots ? Array.from({ length: 12 }, (_, i) => over(move(ball(2.4, paint(light(a, 0.55)), 10, 6), { at: [((i % 4) - 1.5) * w * 0.22 + (Math.floor(i / 4) % 2) * w * 0.1, h * (0.2 + 0.25 * Math.floor(i / 4)), -d / 2 - 0.4], scale: [1, 1, 0.3] }), 4)) : Array.from({ length: 5 }, (_, i) => over(move(block(w * 0.055, h - 5, 0.8, paint(light(a, 0.3)), { bevel: 0.2 }), { at: [(i - 2) * w * 0.2, 1, -d / 2 - 0.3] }), 3));
  return join(block(w, h, d, A, { bevel: 2 }), ...dots, over(move(block(w + 3, h * 0.2, d + 3, A, { bevel: 1.4 }), { at: [0, h * 0.86, 0] }), 2),
    over(move(block(w * 0.17, h + 2, d + 1.6, C, { bevel: 0.6 }), {}), 6), over(move(block(w * 0.17, h * 0.21, d + 4.4, C, { bevel: 0.6 }), { at: [0, h * 0.86, 0] }), 8), over(move(block(w + 1.6, h + 2, d * 0.17, C, { bevel: 0.6 }), {}), 6), over(move(block(w + 4.4, h * 0.21, d * 0.17, C, { bevel: 0.6 }), { at: [0, h * 0.86, 0] }), 8),
    over(move(bow(w * 0.46, C), { at: [0, h * 1.06, 0], turn: [0, 0.3, 0] }), 12));
}
const wheel = (r, m, z) => move(join(lathe([[0, -2], [r * 0.7, -2], [r, -1.4], [r, 1.4], [r * 0.7, 2], [0, 2]], 18, m), over(lathe([[r * 0.42, 2], [r * 0.4, 3.4], [0, 3.8]], 14, gold), 3), over(lathe([[r * 1.04, -0.8], [r * 1.04, 0.8]], 18, steel), 2)), { at: [0, 0, z], turn: [z > 0 ? B : -B, 0, 0] });
const MAKE = {
  // A nutcracker the height of a door, with a spanner where the sword would be.
  soldier() {
    const out = [], add = (m, o = {}, b = 0) => out.push(b ? over(move(m, o), b) : move(m, o));
    add(lathe([[0, 0], [34, 0], [34, 6], [31, 9], [0, 9]], 28, paint('#2d6b3f'))); add(lathe([[34.4, 2], [35, 4], [34.4, 6]], 28, gold), {}, 3);
    for (const s of [-1, 1]) { add(loft([sec(9, 8, 10, 0, -2), sec(13, 8.6, 11, 0, -2.4), sec(18, 7.4, 8), sec(48, 8.2, 8.4)]).mesh(16, 6, black), { at: [s * 10, 0, 0] }); add(ring(8.4, 1.4, gold), { at: [s * 10, 47, 0] }, 3); add(loft([sec(48, 8, 8.2), sec(72, 9.4, 9.6)]).mesh(16, 3, white), { at: [s * 10, 0, 0] }); add(block(1.6, 22, 1, gold), { at: [s * 10 + s * 7, 49, -5.4] }, 4); }
    add(loft([sec(66, 21, 15, 0, 0, 2.4), sec(74, 20, 14.4, 0, 0, 2.4), sec(96, 22, 15, 0, 0, 2.4), sec(108, 23, 14, 0, 0, 2.4), sec(113, 12, 9)]).mesh(26, 10, red)); add(loft([sec(74, 20.8, 15.2, 0, 0, 2.4), sec(79, 20.8, 15.2, 0, 0, 2.4)]).mesh(26, 2, gold), {}, 4); add(block(8, 7, 2.4, paint('#fff0b8'), { bevel: 0.8 }), { at: [0, 73, -15] }, 8);
    for (let i = 0; i < 4; i++) { add(block(25 - i * 2, 1.8, 1.4, gold, { bevel: 0.4 }), { at: [0, 84 + i * 6.4, -15 + i * 0.2] }, 6); for (const s of [-1, 1]) add(ball(1.9, gold, 10, 6), { at: [s * (12.4 - i), 85 + i * 6.4, -14.6 + i * 0.2] }, 8); }
    for (const s of [-1, 1]) {
      add(join(lathe([[0, 0], [11, 0], [11.6, 2], [9, 4.4], [0, 5.4]], 20, gold), ...Array.from({ length: 14 }, (_, i) => { const a = i / 14 * tau; return move(lathe([[1, 0], [1.3, -7], [0, -7.4]], 6, gold), { at: [Math.cos(a) * 10, 1, Math.sin(a) * 10] }); })), { at: [s * 25, 105, 0], turn: [0, 0, -s * 0.2] }, 3);
      add(join(tube([[0, 0, 0], [s * 3, -16, -1], [s * 1, -30, -6]], u => 6.4 - 0.8 * u, 12, red), over(move(lathe([[6.4, -2], [6.8, 0], [6.4, 3]], 16, gold), { at: [s * 1, -29, -6] }), 3), move(ball(5.6, white, 12, 8), { at: [s * 1, -35, -7] })), { at: [s * 26, 104, 0] });
    }
    add(join(block(4, 58, 3, steel, { bevel: 1 }), move(plate([[-8, 0], [-3, -4], [3, -4], [8, 0], [8, 11], [3.6, 13], [3.6, 5], [-3.6, 5], [-3.6, 13], [-8, 11]], 5, steel, { bevel: 1.2 }), { at: [0, 60, 0] })), { at: [27, 52, -13], turn: [0.06, 0, -0.1] }, 6);
    // the head: big eyes, moustache, the lever of a jaw, white beard, and a tall hat with a crest
    add(loft([sec(110, 13, 12), sec(116, 15.6, 14.6), sec(134, 16, 15), sec(140, 14, 13)]).mesh(24, 8, paint('#f0bf98'))); add(block(20, 9, 5, paint('#e6ae85'), { bevel: 1.4 }), { at: [0, 111, -12.6] }, 6); add(block(17, 4.6, 1.4, white, { bevel: 0.4 }), { at: [0, 116.6, -15.4] }, 9); for (let i = 1; i < 6; i++) add(block(0.6, 4.4, 0.6, dark), { at: [-8.5 + i * 2.9, 116.7, -16.4] }, 11);
    add(plate([[-15, 0], [0, 4], [15, 0], [11, -5], [3, -1.4], [0, -2.6], [-3, -1.4], [-11, -5]], 3, black, { bevel: 0.9, fan: true }), { at: [0, 123, -16] }, 14); add(ball(3.4, paint('#dc8f70'), 12, 8), { at: [0, 127, -16.4] }, 13);
    for (const s of [-1, 1]) { add(ball(4, white, 14, 9), { at: [s * 6.6, 131, -13.4], scale: [1, 1.1, 0.5] }, 10); add(ball(2.1, paint('#24527e'), 12, 8), { at: [s * 6.4, 130.6, -15.2], scale: [1, 1.1, 0.5] }, 12); add(block(8, 1.8, 1.6, black, { bevel: 0.5 }), { at: [s * 6.6, 136, -14], turn: [0, 0, -s * 0.14] }, 12); add(ball(2.6, paint('#ef8d86'), 10, 6), { at: [s * 10, 124.6, -12], scale: [1, 0.8, 0.4] }, 9); add(ball(4.6, white, 10, 7), { at: [s * 15.4, 122, 0], scale: [0.7, 2.2, 1.4] }, 2); }
    add(loft([sec(104, 5, 2, 0, -14), sec(111, 9, 3, 0, -14.6)]).mesh(14, 3, white), {}, 7);
    add(loft([sec(139, 16.8, 15.8), sec(143, 17.2, 16.2), sec(166, 18.6, 17.4), sec(172, 14, 13), sec(174, 0.6, 0.6)]).mesh(26, 8, black)); add(ring(17.4, 1.8, gold, 28), { at: [0, 141, 0], scale: [1, 1, 0.95] }, 4); add(plate([[-9, 8], [0, 1], [9, 8], [6, -5], [0, -11], [-6, -5]], 3, gold, { bevel: 1 }), { at: [0, 156, -18] }, 9);
    add(lathe([[0, 0], [3, 2], [4.6, 9], [3, 17], [0, 20]], 12, red), { at: [0, 170, -8] }, 5);
    return join(...out);
  },
  // Two sticks of candy, crossed and tied.
  cane() {
    const one = s => { const path = u => u < 0.66 ? [0, 104 * u / 0.66, 0] : [19 - 19 * Math.cos((u - 0.66) / 0.34 * 3.5), 104 + 19 * Math.sin((u - 0.66) / 0.34 * 3.5), 0], n = 22; return join(...Array.from({ length: n }, (_, i) => move(tube([0, 1, 2, 3].map(q => path((i + q / 3) / n)), () => 7.4, 14, i % 2 ? red : white, { caps: i === n - 1 || !i }), {}))); };
    return join(move(one(1), { at: [14, 0, 3], turn: [0, 0, 0.24] }), move(one(-1), { at: [-14, 0, -8], turn: [0, 0, -0.24], scale: [-1, 1, 1] }), over(move(bow(24, paint('#2f9e52')), { at: [0, 52, -17], turn: [0.7, 0, 0] }), 20));
  },
  gift0: () => gift(52, 60, 46, '#d8302a', '#ffd458'), gift1: () => gift(66, 42, 48, '#2a6fd0', '#f7f3ea', true), gift2: () => gift(46, 50, 44, '#2f9e52', '#ff8ac0'),
  // A reindeer from the workshop: brass joints, a lamp for a nose and antlers of spanners.
  deer(raw) {
    const coat = paint('#8a5a34'), pale = paint('#ead2a8'), harness = paint('#c92f2a');
    const s = { front: 27, back: -29, wide: 11, hip: 56, collar: [32, 76, 0], skull: [18, 32, 0], rump: [-45, 78, 0], leg: { up: 29, low: 27, r: 4.6, m: coat, joint: gold, foot: hoof(4.8, black) },
      body: () => join(move(along([[-47, 6, 7, 2], [-38, 15, 17, 1], [-14, 15.6, 16.6], [10, 16, 18, -1], [28, 15, 19, 1], [42, 8, 12, 5]], 20, 14, coat), { at: [0, 72, 0] }), over(move(along([[-30, 11, 4, -13], [0, 12, 4, -15], [26, 10, 4, -15]], 14, 5, pale), { at: [0, 72, 0] }), 2), ...[-20, 14].map(x => over(move(lathe([[17.4, -1.8], [18, 0], [17.4, 1.8]], 24, harness), { at: [x, 72, 0], turn: [0, 0, B], scale: [1.06, 1, 0.94] }), 5)),
        ...Array.from({ length: 9 }, (_, i) => { const x = -34 + i * 8, a = 0.28 * Math.sin(i * 1.4); return bulb([x, 80 + a * 14, -15.6], [0, a, -1], i, 2.9); }), ...[0, 1, 2, 3].map(i => over(move(ball(3.2, gold, 12, 8), { at: [36 + i * 1.4, 84 - i * 6, -13 + i * 2.4] }), 9))),
      neck: () => join(tube([[-6, -8, 0], [6, 12, 0], [17, 30, 0]], u => 13 - 4.6 * u, 16, coat), over(move(join(ring(12.6, 2, harness), ...Array.from({ length: 7 }, (_, i) => { const a = i / 7 * tau; return move(ball(2.4, gold, 10, 7), { at: [Math.cos(a) * 13, 0, Math.sin(a) * 13] }); })), { at: [2, 2, 0], turn: [0, 0, -0.7] }), 4)),
      head: () => { const horn = q => { const pts = u => [-7 - 9 * u, 10 + 34 * u, q * (6 + 17 * Math.sin(u * 2.2))]; return join(tube([0, 0.25, 0.5, 0.75, 1].map(pts), u => 2.8 - 1.3 * u, 8, steel), ...[[0.3, 11, 7], [0.58, 9, 10], [0.8, 5, 9]].map(([u, x, y]) => { const p = pts(u); return tube([p, [p[0] + x, p[1] + y, p[2] + q * 2]], v => 1.9 - 0.9 * v, 7, steel); }), over(move(ball(3.6, steel, 12, 8), { at: pts(1) }), 2), bulb([pts(1)[0], pts(1)[1] + 3, pts(1)[2]], [0, 1, 0], q + 1, 2.6)); };
        return join(along([[-11, 7.4, 8.6, 1], [-2, 9.4, 10.4], [9, 7.4, 8, -3], [21, 5.4, 5.6, -5.4], [27, 5.4, 5, -6], [30, 3, 3, -6]], 18, 12, coat), over(move(along([[14, 5.2, 4, -7], [27, 5.6, 4.2, -8], [30.6, 3, 2.6, -8]], 14, 5, pale), {}), 3), ...[-1, 1].map(horn), ...[-1, 1].map(q => over(join(move(ball(4.2, black, 14, 9), { scale: [1, 1.1, 0.5], at: [4, 3, q * 7.8] }), over(move(ball(1.3, white, 8, 6), { at: [5.2, 4.8, q * 9.8] }), 4)), q < 0 ? 9 : 1)), ...[-1, 1].map(q => move(lathe([[0, 0], [3, 3], [3.4, 8], [0, 15]], 10, coat), { at: [-7, 6, q * 8], turn: [q * 1.15, 0, 0.3], scale: [1, 1, 0.6] })), over(move(ball(4.4, glow('#ff5a4a'), 14, 9), { at: [31, -4, 0] }), 12)); },
      tail: () => ball(6, pale, 12, 8) };
    return raw ? s : quad(s, { neck: 0.02, nf: [0.12, 0], fb: [-0.14, 0] });
  },
  // A snowman for a country where it is summer: three painted barrels, a cone for a nose, a hard hat.
  snowman() {
    const out = [], add = (m, o = {}, b = 0) => out.push(b ? over(move(m, o), b) : move(m, o)), drum = (r, h) => join(lathe([[0, 0], [r * 0.9, 0], [r, 3], [r * 1.06, h * 0.33], [r * 1.02, h * 0.36], [r * 1.09, h * 0.5], [r * 1.02, h * 0.64], [r * 1.06, h * 0.67], [r, h - 3], [r * 0.9, h], [0, h]], 30, white), over(lathe([[r * 1.075, h * 0.3], [r * 1.09, h * 0.335], [r * 1.075, h * 0.37]], 30, steel), 2), over(lathe([[r * 1.075, h * 0.63], [r * 1.09, h * 0.665], [r * 1.075, h * 0.7]], 30, steel), 2));
    add(drum(39, 54)); add(drum(30, 42), { at: [0, 53, 0] }); add(drum(23, 34), { at: [0, 94, 0] });
    for (let i = 0; i < 5; i++) add(join(lathe([[0, 0], [4.4, 0], [4.2, 2], [0, 2.4]], 6, dark), over(lathe([[1.8, 2], [1.8, 3.4], [0, 3.6]], 10, steel), 2)), { at: [0, 20 + i * 15.4 - (i > 2 ? 2 : 0), i < 2 ? -43 : -33], turn: [-B, 0, 0] }, 8);
    for (const s of [-1, 1]) { add(join(lathe([[0, 0], [4.6, 0], [4.4, 2.2], [0, 2.8]], 18, dark), over(move(ball(1.2, white, 8, 5), { at: [1.4, 2.6, 1.2] }), 3)), { at: [s * 8.4, 114, -24], turn: [-B, 0, 0] }, 8); add(tube([[0, 0, 0], [s * 20, 9, -3], [s * 34, 27, -5]], u => 2.6 - 0.6 * u, 8, wood), { at: [s * 29, 76, 0] }); for (const [a, b] of [[0.2, 12], [-0.6, 9]]) add(tube([[0, 0, 0], [s * 8 * Math.cos(a) + s * 2, b, -2]], () => 1.5, 6, wood), { at: [s * 60, 101, -5] }); }
    add(join(lathe([[8, 0], [2, 24], [0, 25]], 18, paint('#ff7a2a')), over(lathe([[6.2, 7.4], [5.3, 10.4]], 18, white), 3), over(lathe([[4.1, 14.6], [3.3, 17.4]], 18, white), 3)), { at: [0, 107, -22], turn: [-B, 0, 0] }, 12);
    for (let i = 0; i < 7; i++) { const a = (i - 3) * 0.2; add(ball(1.7, dark, 9, 6), { at: [Math.sin(a) * 25, 101.4 + 6 * Math.abs(a), -Math.cos(a) * 24.4] }, 7); }
    add(lathe([[27, -5], [31, -2], [31.4, 3], [27, 7]], 28, cloth('#d8302a')), { at: [0, 95, 0] }, 5); for (let i = 0; i < 9; i++) add(block(5, 11, 1.6, cloth('#f7f0de'), { bevel: 0.4 }), { at: [Math.sin(i * 0.7) * 31, 91, Math.cos(i * 0.7) * 31], turn: [0, i * 0.7, 0] }, 7);
    add(surface((u, v) => [17 + 4 * Math.sin(v * 5) + (u - 0.5) * 13, 95 - 40 * v, -31 - 9 * v], 4, 8, cloth('#d8302a')), {}, 10); for (let i = 0; i < 3; i++) add(surface((u, v) => { const w = 0.2 + i * 0.27 + v * 0.1; return [17 + 4 * Math.sin(w * 5) + (u - 0.5) * 13.2, 95 - 40 * w, -31.6 - 9 * w]; }, 4, 1, cloth('#f7f0de')), {}, 12);
    add(join(loft([{ y: 0, rx: 24, rz: 26 }, { y: 5, rx: 24.6, rz: 26.6 }, { y: 15, rx: 19, rz: 21 }, { y: 21, rx: 9, rz: 10 }, { y: 22.6, rx: 0.4, rz: 0.4 }]).mesh(26, 9, paint('#f1c232')), loft([{ y: -1.4, rx: 28, rz: 33, z: -3 }, { y: 1, rx: 28.4, rz: 33.4, z: -3 }]).mesh(26, 1, paint('#d9a81e')), over(move(block(6, 3, 44, paint('#d9a81e'), { bevel: 1 }), { at: [0, 18.6, 0] }), 4)), { at: [2, 127, 0], turn: [0, 0, -0.12] }, 3);
    return join(...out);
  },
  // The little train that goes round the tree. Side on, engine to the right.
  engine() {
    const green = paint('#2f7d46'), out = [], add = (m, o = {}, b = 0) => out.push(b ? over(move(m, o), b) : move(m, o)), x = B;
    add(block(104, 7, 38, red, { bevel: 2 }), { at: [0, 15, 0] }); add(lathe([[0, -30], [15, -30], [16, -27], [16, 26], [15, 30], [0, 30]], 26, green), { at: [16, 38, 0], turn: [0, 0, -x] }); for (const q of [-18, 2, 22, 38]) add(lathe([[16.2, -1.3], [16.9, 0], [16.2, 1.3]], 26, gold), { at: [q, 38, 0], turn: [0, 0, -x] }, 3);
    add(join(lathe([[0, 0], [15.6, 0], [15.6, 2.4], [11, 3.4], [0, 3.8]], 24, black), over(lathe([[4, 3.4], [4, 5], [0, 5.6]], 14, gold), 3)), { at: [46, 38, 0], turn: [0, 0, -x] }, 2);
    add(lathe([[5, 0], [5, 13], [9.6, 21], [9, 23.4], [6, 23.4]], 18, black), { at: [34, 52, 0] }); add(ring(9.6, 1.3, gold, 18), { at: [34, 73.4, 0] }, 3); add(lathe([[7, 0], [7, 6], [4, 11], [0, 12]], 18, gold), { at: [11, 52, 0] }); add(ball(3.6, gold, 10, 7), { at: [-3, 56, 0] });
    add(block(34, 40, 36, green, { bevel: 2 }), { at: [-33, 22, 0] }); add(block(21, 15, 37.4, paint('#ffe6a0'), { bevel: 1 }), { at: [-33, 40, 0] }, 4); add(block(1.8, 15, 38, green), { at: [-33, 40, 0] }, 6); add(block(43, 4.6, 45, red, { bevel: 1.8 }), { at: [-33, 62, 0] }, 3);
    add(join(lathe([[0, 0], [5.4, 0], [6, 5], [4.6, 6]], 14, gold), over(lathe([[4.6, 5.4], [3, 7], [0, 7.6]], 14, glow('#fff0b0')), 3)), { at: [49, 54, 0], turn: [0, 0, -x] }, 5); add(plate([[0, 0], [15, 0], [3, 13], [0, 13]], 36, red, { bevel: 1.2 }), { at: [50, 3, 0] });
    for (const z of [-20, 20]) { for (const [q, r] of [[-34, 14], [-3, 14], [25, 9.4], [43, 9.4]]) add(move(wheel(r, red, z), {}), { at: [q, r, 0] }, z < 0 ? 7 : 0); add(block(36, 3, 2, steel, { bevel: 0.6 }), { at: [-18, 11, z * 1.25] }, z < 0 ? 12 : 0); }
    add(bow(13, paint('#ffd458')), { at: [-33, 67, 0] }, 8); return join(...out);
  },
  wagon0: () => wagon('#2a6fd0', [gift(24, 26, 24, '#d8302a', '#ffd458'), gift(22, 19, 24, '#35b25a', '#f7f3ea', true), gift(18, 32, 22, '#f06aa8', '#ffffff')]),
  wagon1: () => wagon('#f0b429', [ball(12, paint('#e2332b'), 16, 10), move(ball(11, paint('#2f86e0'), 16, 10), {}), ball(12, paint('#35b25a'), 16, 10)], true),
  // A manger scene as the workshop makes one: a tin roof, nuts and bolts for the family, a cog for the star.
  crib() {
    const out = [], add = (m, o = {}, b = 0) => out.push(b ? over(move(m, o), b) : move(m, o)), straw = paint('#e0b95a');
    add(block(150, 6, 62, wood, { bevel: 1.6 })); for (const x of [-66, 66]) for (const z of [-22, 24]) add(block(6, 62, 6, paint('#7a4e28'), { bevel: 1 }), { at: [x, 5, z] }); add(block(134, 60, 3, paint('#5f3b1e')), { at: [0, 5, 27] });
    for (const s of [-1, 1]) add(block(92, 4, 66, metal('#9a5a3c'), { bevel: 1 }), { at: [s * 38, 78, 0], turn: [0, 0, -s * 0.42] }, 2); for (const s of [-1, 1]) for (let i = 0; i < 8; i++) add(block(2, 1.8, 67, metal('#c07a52')), { at: [s * (6 + i * 10.4), 97 - i * 4.7, 0] }, 5);
    const gear = join(plate(Array.from({ length: 32 }, (_, i) => { const a = i / 32 * tau, r = i % 4 < 2 ? 15 : 11.4; return [Math.cos(a) * r, Math.sin(a) * r]; }), 4, gold, { bevel: 0.8, fan: true }), over(move(ball(6, glow('#fff2b0'), 14, 9), { scale: [1, 1, 0.6], at: [0, 0, -2] }), 5)); add(gear, { at: [0, 108, -26] }, 14); for (const [a, l] of [[2.7, 40], [2.95, 34], [2.45, 32]]) add(tube([[0, 0, 0], [Math.cos(a) * l, Math.sin(a) * l * 0.6, 4]], u => 2 * (1 - u) + 0.4, 6, glow('#ffd98a')), { at: [-8, 110, -22] }, 10);
    const person = (robe, veil, h) => join(lathe([[0, 0], [13, 0], [13, 4], [9, h * 0.42], [6, h * 0.62], [0, h * 0.64]], 6, metal(robe)), move(ball(7, metal('#d6b48c'), 14, 9), { at: [0, h * 0.74, 0] }), over(lathe([[8.6, h * 0.62], [8.4, h * 0.8], [5, h * 0.93], [0, h * 0.95]], 6, metal(veil)), 1), ...[-1, 1].map(s => tube([[s * 6, h * 0.55, -2], [s * 7, h * 0.4, -11], [s * 1, h * 0.42, -15]], () => 2, 7, metal(robe))));
    add(person('#4d7fc8', '#a9c8ee', 44), { at: [-27, 6, 0], turn: [0, -0.5, 0] }); add(person('#8f5a34', '#5a3a22', 52), { at: [28, 6, 4], turn: [0, 0.5, 0] }); add(tube([[0, 0, 0], [0, 50, 0], [6, 56, 0], [11, 51, 0]], () => 1.7, 7, wood), { at: [45, 6, -8] });
    add(join(block(26, 9, 15, wood, { bevel: 1 }), move(ball(12, straw, 12, 7), { scale: [1.1, 0.5, 0.66], at: [0, 9, 0] }), over(move(ball(5, white, 12, 8), { scale: [1.8, 0.9, 1], at: [2, 13, -1] }), 5), over(move(ball(3.4, metal('#e6c49c'), 12, 8), { at: [-8.6, 15, -1.4] }), 7)), { at: [0, 6, -14] }, 3);
    add(join(move(ball(9, white, 12, 8), { scale: [1.4, 1, 1] }), move(ball(5, black, 12, 8), { at: [13, 5, -1] }), ...[[-7, -4], [7, -4], [-7, 4], [7, 4]].map(([x, z]) => tube([[x, -4, z], [x, -13, z]], () => 1.6, 6, black))), { at: [-55, 19, -18] }); for (let i = 0; i < 40; i++) add(tube([[0, 0, 0], [9 * Math.cos(i * 2.4), 1.4, 6 * Math.sin(i * 2.4)]], () => 0.6, 4, straw), { at: [-62 + 124 * noise(i), 6.4, -26 + 34 * noise(i * 3)] }, 2);
    for (let i = 0; i < 9; i++) out.push(bulb([-72 + i * 18, 66 + 32 * (1 - Math.abs(i - 4) / 4) - 4, -35], [0, -0.3, -1], i, 3));
    return join(...out);
  },
  // Two bells on a ribbon; hung, so its top is what is fixed.
  bells() {
    const bell = join(lathe([[4, 46], [12, 44], [16, 36], [18, 20], [23, 8], [29, 2], [29, 0], [26, 1]], 28, gold), over(lathe([[18.4, 18], [18.9, 20], [18.4, 22]], 28, paint('#fff0b8')), 2), over(lathe([[27.4, 4.6], [27.8, 6.4], [26, 8]], 28, paint('#fff0b8')), 2), move(ball(6.4, gold, 12, 8), { at: [0, -3, 0] }), move(ring(5, 1.4, gold, 16), { at: [0, 49, 0], turn: [B, 0, 0] })), holly = q => plate([[0, 0], [7, 6], [10, 4], [15, 10], [20, 7], [27, 12], [22, 2], [24, -3], [16, -3], [13, -7], [8, -3]].map(([x, y]) => [x * q, y]), 2, paint('#2f8a48'), { bevel: 0.6, fan: true });
    return join(move(bell, { at: [-35, 44, 0], turn: [0, 0, -0.55] }), move(bell, { at: [35, 44, -6], turn: [0, 0, 0.55] }), ...[1, -1].map(q => over(move(holly(q), { at: [0, 100, -9] }), 12)), over(move(bow(30, red), { at: [0, 96, -12], turn: [0.7, 0, 0] }), 20), ...[[-5, 92], [5, 91], [0, 86]].map(([x, y]) => over(move(ball(4, paint('#ff4b3e'), 12, 8), { at: [x, y, -28] }), 30)));
  },
  // The doll that gets one eye with the wish and the other when it comes true.
  daruma() {
    const body = loft([sec(0, 30, 28), sec(6, 40, 38), sec(24, 47, 45), sec(48, 45, 43), sec(68, 36, 34), sec(82, 22, 20), sec(89, 6, 6), sec(90, 0.6, 0.6)]).mesh(34, 22, red), face = (pts, t, m, at, b) => over(move(plate(pts, t, m, { bevel: 0.8, fan: true }), { at, turn: [-0.06, 0, 0] }), b), arc = (s, k) => [-1, 1].map(q => over(tube(Array.from({ length: 12 }, (_, i) => { const a = 0.35 + i / 11 * 2.1; return [q * (k + 9 * Math.sin(a) + 7), 20 + 30 * i / 11, -Math.sqrt(Math.max(0, 46 ** 2 - (q * (k + 9 * Math.sin(a) + 7)) ** 2)) - 0.6 + 5 * (i / 11) ** 2]; }), 1.5, 6, gold), 6));
    return join(body, over(move(ball(26, paint('#f5dcc0'), 26, 16), { scale: [1.12, 0.92, 0.5], at: [0, 55, -31] }), 5), ...[-1, 1].flatMap(s => [over(move(ball(8.4, white, 18, 12), { scale: [1, 1, 0.5], at: [s * 11.6, 57, -43] }), 9), over(tube(Array.from({ length: 9 }, (_, i) => [s * (3 + i * 2.9), 69 + 7 * Math.sin(i / 8 * 2.7) - 1.2 * i * 0.4, -43.4 + 0.14 * i * i]), u => 3.2 * Math.sin(0.5 + u * 2.2) + 0.5, 8, black), 12), over(tube(Array.from({ length: 8 }, (_, i) => [s * (2 + i * 2.4), 45 - 6 * Math.sin(i / 7 * 2.4), -45.4 + 0.2 * i * i]), u => 2.2 * (1 - u) + 0.6, 7, black), 11)]),
      over(move(ball(4.6, black, 14, 9), { scale: [1, 1, 0.5], at: [-11.6, 57, -47] }), 13), over(move(ball(2.6, paint('#e6b48c'), 12, 8), { at: [0, 53, -46.4] }), 12), over(move(block(8, 2, 1.4, paint('#c92f2a'), { bevel: 0.6 }), { at: [0, 37.6, -45.4] }), 12), ...arc(1, 14), ...arc(1, 22),
      over(tube(Array.from({ length: 21 }, (_, i) => { const a = i / 20 * 9.6, q = 1.4 + a * 0.98; return [Math.cos(a) * q, 20 + Math.sin(a) * q, -48.6 + 0.9 * Math.abs(Math.sin(a) * q) * 0.3]; }), () => 1.5, 7, gold), 9));
  },
  // Two round rice cakes and an orange on a stand of pale wood.
  mochi() {
    const cake = (r, h) => lathe([[0, 0], [r * 0.86, 0], [r, h * 0.3], [r * 0.97, h * 0.62], [r * 0.7, h * 0.95], [0, h * 1.03]], 34, mats.cloth('#fbf7ee', { wrap: 0.5 })), pale = paint('#e8cfa0');
    return join(block(62, 26, 56, pale, { bevel: 1.4 }), over(move(ball(8, dark, 16, 10), { scale: [1, 1, 0.12], at: [0, 13, -28.4] }), 5), move(block(84, 5, 76, pale, { bevel: 1.2 }), { at: [0, 26, 0] }), ...[-40, 40].map(x => move(block(3, 9, 76, paint('#d6b67e'), { bevel: 0.6 }), { at: [x, 31, 0] })), move(block(84, 9, 3, paint('#d6b67e'), { bevel: 0.6 }), { at: [0, 31, 37] }),
      over(surface((u, v) => [(u - 0.5) * 40, 32 - 27 * v, -38.6 - 0.8 * Math.sin(v * 3)], 2, 5, cloth('#fffaf0')), 8), ...[-1, 1].map(s => over(surface((u, v) => [s * 17 + (u - 0.5) * 3.4, 31 - 26 * v, -39.8 - 0.8 * Math.sin(v * 3)], 1, 5, cloth('#d8302a')), 10)), move(cake(35, 25), { at: [0, 31, 0] }), move(cake(25, 20), { at: [0, 55, 0] }), move(ball(12, paint('#ff9426'), 22, 14), { at: [0, 85, 0], scale: [1, 0.9, 1] }), over(move(ball(2, paint('#4f7a34'), 9, 6), { at: [0, 96, 0] }), 4), ...[-1, 1].map(s => over(move(plate([[0, 0], [9, 5], [21, 3], [9, -4]].map(([x, y]) => [x * s, y]), 1.6, paint('#3f8a3a'), { bevel: 0.5 }), { at: [0, 96, -2], turn: [0, 0, s * 0.3] }), 5)),
      ...[-1, 1].flatMap(s => [0, 1, 2].map(i => { const w = 6.4, x = s * (28 + i * 5), y = 50 - i * 10; return over(move(plate([[-w, 0], [w, 2.4], [w, -9], [-w, -11.4]], 0.9, white, { bevel: 0.2 }), { at: [x, y, -36], turn: [0, 0, s * 0.1] }), 9 + i); })));
  },
  // Rice wine barrels in straw, stacked as they are at a shrine.
  barrels() {
    const one = i => { const col = FIVE[[0, 2, 1, 0, 3, 2][i]]; return join(lathe([[0, 0], [21, 0], [22, 2], [23, 16], [22, 34], [20.6, 36], [0, 36]], 26, mats.cloth('#f1e6c8', { wrap: 0.4 })), over(lathe([[21, 35.4], [18, 37.6], [0, 38]], 26, paint('#d9b878')), 2), ...[4, 31].map(y => over(move(ring(22.8, 1.5, paint('#c9a052'), 26), { at: [0, y, 0] }), 3)), over(move(ball(12.6, paint(col), 22, 12), { scale: [1, 1, 0.2], at: [0, 17.6, -21.6] }), 6), over(move(plate([[-1, -0.55], [0, 0.02], [1, -0.55], [0.66, 0.2], [0, 0.72], [-0.66, 0.2]].map(([x, y]) => [x * 7, -y * 7.6]), 1.6, white, { bevel: 0.4, fan: true }), { at: [0, 17.6, -24.4] }), 10), ...[-1, 1].map(s => over(tube([[s * 14, 33, -17], [s * 19, 18, -14], [s * 15, 3, -17]], () => 1, 6, paint('#c9a052')), 7))); };
    return join(block(142, 6, 50, wood, { bevel: 1.4 }), ...[[-46, 0], [0, 0], [46, 0], [-23, 1], [23, 1], [0, 2]].map(([x, r], i) => move(one(i), { at: [x, 6 + r * 38, 0] })));
  },
  // The star the Three Kings follow, as a lantern with a tail of ribbons. Hung.
  star() {
    const pts = (r, q, n = 8) => Array.from({ length: n * 2 }, (_, i) => { const a = i / (n * 2) * tau + B, l = i % 2 ? r * 0.4 : r * (i % 4 ? 0.74 : 1); return [Math.cos(a) * l * q, Math.sin(a) * l * q]; }), out = [], hub = [0, 104, 0], cols = ['#ffcf4a', '#ff9a3c'];
    pts(52, 1).forEach(([x, y], i, all) => { const [x2, y2] = all[(i + 1) % all.length]; out.push({ V: [[0, 0, -13], [x, y, 0], [x2, y2, 0]].map(p => [p[0] + hub[0], p[1] + hub[1], p[2]]), F: [{ v: [0, 1, 2], n: M.vec.norm([(x + x2) * 0.012, (y + y2) * 0.012, -1]), m: glow(light(cols[i % 2], i % 4 > 1 ? 0.3 : 0.05)) }] }); });
    out.push(over(move(tube([...pts(53, 1), pts(53, 1)[0]].map(([x, y]) => [x, y, 0]), () => 1.5, 6, gold), { at: hub }), 5), over(move(ball(8, glow('#fffbe0'), 16, 10), { at: [0, 104, -13], scale: [1, 1, 0.6] }), 9));
    for (let i = 0; i < 5; i++) out.push(surface((u, v) => [(i - 2) * 8 + (u - 0.5) * 7 + 5 * Math.sin(v * 6 + i) + (i - 2) * 7 * v, 74 - 72 * v, -3 - 2 * Math.cos(v * 5 + i)], 2, 12, cloth(FIVE[i])));
    return join(...out);
  },
  camel0: raw => camel('#c8302a', '#ffcb3a', 0, raw), camel1: raw => camel('#2a62c4', '#f7f3ea', 1, raw), camel2: () => camel('#2f8f52', '#ffb0d0', 2),
};
function wagon(col, load, balls) {
  const m = paint(col), out = [move(block(84, 6, 36, red, { bevel: 1.6 }), { at: [0, 15, 0] }), move(block(80, 21, 34, m, { bevel: 1.6 }), { at: [0, 21, 0] }), over(move(block(84, 3.4, 38, gold, { bevel: 1 }), { at: [0, 41, 0] }), 3)];
  for (let i = 0; i < 5; i++) out.push(over(move(block(3, 19, 35.4, paint(deep(col, 0.18)), { bevel: 0.6 }), { at: [-32 + i * 16, 22, 0] }), 3)); for (const z of [-19, 19]) for (const x of [-26, 26]) out.push(over(move(wheel(10, paint('#2f7d46'), z), { at: [x, 10, 0] }), z < 0 ? 7 : 0)); out.push(move(block(20, 3, 4, dark), { at: [52, 16, 0] }));
  load.forEach((g, i) => out.push(move(g, { at: [-26 + i * 26, balls ? 49 : 40, 0], turn: [0, 0.2 - i * 0.2, 0] }))); if (balls) [0, 1].forEach(i => out.push(move(ball(11, paint(FIVE[(i * 3 + 1) % 5]), 16, 10), { at: [-13 + i * 26, 64, 0] })));
  return join(...out);
}
function camel(robe, trim, n, raw) {
  const coat = mats.cloth('#c99a5e', { wrap: 0.4 }), tuft = mats.cloth('#a87a42', { wrap: 0.4 }), R = cloth(robe), T = cloth(trim), knee = mats.cloth('#b98a50', { wrap: 0.4 });
  const s = { front: 29, back: -31, wide: 11, hip: 66, collar: [38, 84, 0], skull: [31, 43, 0], rump: [-49, 88, 0], leg: { up: 35, low: 31, r: 5, m: coat, joint: knee, foot: move(ball(7.4, tuft, 14, 8), { scale: [1.2, 0.6, 1], at: [1.4, -4.6, 0] }) },
    body: () => { const out = [move(along([[-52, 6, 8, 2], [-42, 17, 20], [-14, 19, 22, -1], [12, 18.6, 22, -2], [32, 16, 20, -1], [44, 9, 12, 2]], 22, 16, coat), { at: [0, 84, 0] }), move(loft([sec(0, 22, 14), sec(12, 17, 11), sec(24, 9, 7), sec(30, 1, 1)]).mesh(18, 9, tuft), { at: [-6, 99, 0] })];
      const drape = (r, x0, x1, lo, m, y1 = 58) => surface((u, v) => { const a = -lo + (Math.PI + 2 * lo) * v, top = Math.sin(a), x = x0 + (x1 - x0) * u, hump = Math.exp(-(((x + 6) / 17) ** 2)) * 24 * Math.max(0, top) ** 3; return [x, top > 0 ? 84 + top * (22 + r) + hump : 84 + top * 60 * (84 - y1) / 34, Math.cos(a) * (20.4 + r) * (top < 0 ? 1.05 : 1)]; }, 16, 30, m);
      out.push(over(drape(1.4, -33, 21, 0.5, T), 5), over(drape(2.4, -30, 18, 0.42, R), 9));
      for (const q of [-1, 1]) { for (let i = 0; i < 7; i++) out.push(over(move(join(ball(2, gold, 9, 6), move(lathe([[1.6, 0], [2.8, -3], [3, -9], [0, -9.6]], 9, i % 2 ? T : paint('#ffcb3a')), { at: [0, -1, 0] })), { at: [-32 + i * 8.6, 56, q * 22.4] }), 13)); for (let i = 0; i < 3; i++) out.push(over(move(plate([[0, 6], [6, 0], [0, -6], [-6, 0]], 1.4, gold, { bevel: 0.5 }), { at: [-22 + i * 16, 74, q * 23.6] }), 13)); }
      // what each of them brings: a chest, a censer, a jar; and a sack of presents
      const gifts = [join(block(26, 14, 18, wood, { bevel: 1.2 }), over(move(block(28, 4, 20, gold, { bevel: 1 }), { at: [0, 12, 0] }), 2), ...Array.from({ length: 9 }, (_, i) => move(ball(3, gold, 9, 6), { at: [-9 + (i % 5) * 4.6, 16 + (i > 4 ? 3 : 0), i % 2 ? 3 : -3] }))), join(lathe([[0, 0], [8, 0], [5, 4], [11, 10], [12, 16], [8, 22], [9, 24], [3, 30], [0, 34]], 20, gold), over(move(ball(2, glow('#ff9a3c'), 9, 6), { at: [0, 18, -11.4] }), 5)), join(lathe([[0, 0], [8, 0], [13, 8], [12, 18], [6, 25], [7.4, 28], [0, 28]], 20, paint('#7a4fb0')), over(lathe([[12.6, 11], [13, 13], [12.4, 15]], 20, gold), 3))][n];
      out.push(over(move(gifts, { at: [-8, 129, 0] }), 12)); out.push(over(move(join(ball(15, cloth(deep(robe, 0.2)), 18, 12), over(move(ring(6, 1.6, gold, 14), { at: [0, 13.4, 0] }), 3), move(ball(5.4, cloth(deep(robe, 0.2)), 12, 8), { at: [0, 18, 0] })), { at: [-30, 84, -26], scale: [1, 1.15, 0.8] }), 14)); return join(...out); },
    neck: () => join(tube([[-12, -8, 0], [6, -9, 0], [18, 4, 0], [24, 24, 0], [30, 41, 0]], u => 12.6 - 5 * u, 16, coat), tube([[8, -17, 0], [21, -7, 0], [29, 10, 0]], u => 5 - 2 * u, 9, tuft), over(move(join(ring(9.6, 1.8, R, 20), ...Array.from({ length: 6 }, (_, i) => { const a = i / 6 * tau; return move(ball(2.3, gold, 9, 6), { at: [Math.cos(a) * 9.6, -2, Math.sin(a) * 9.6] }); })), { at: [23, 19, 0], turn: [0, 0, -0.3] }), 4)),
    head: () => join(along([[-10, 7, 8, 1], [-1, 8.6, 9.4, 1], [10, 6.6, 7, -2], [20, 5.8, 6, -4], [27, 6.4, 6, -5], [31, 4, 4, -5.6]], 18, 12, coat), move(ball(6.4, tuft, 12, 8), { at: [-5, 8, 0], scale: [1.2, 0.8, 0.9] }), over(tube([[24, -9.4, -5], [29.6, -8, 0], [24, -9.4, 5]], () => 0.8, 6, dark), 8), ...[-1, 1].map(q => over(join(move(ball(3.4, black, 14, 9), { scale: [1.1, 1, 0.5], at: [4, 3.4, q * 7.2] }), over(tube([[-0.4, 6.2, q * 7.6], [4, 7.4, q * 8.6], [8.4, 5.4, q * 7.6]], () => 1.4, 6, tuft), 3), over(move(ball(0.9, white, 7, 5), { at: [5, 4.8, q * 8.8] }), 4)), q < 0 ? 9 : 1)), ...[-1, 1].map(q => move(ball(3.6, coat, 10, 7), { at: [-7, 8, q * 6.6], scale: [0.7, 1.4, 0.8] })), over(move(ball(1.2, dark, 8, 5), { at: [28.6, -2.4, -4.6] }), 9),
      ...[[13, 7.6, -3], [-2, 10.4, 0]].map(([x, r, y]) => over(tube(Array.from({ length: 15 }, (_, i) => { const a = i / 14 * tau; return [x, y + Math.sin(a) * r, Math.cos(a) * r * 0.9]; }), () => 1.1, 6, R), 7)), over(move(ball(3, gold, 10, 7), { at: [4, 9, 0] }), 8), ...[0, 1, 2].map(i => over(tube([[3, 10, 0], [-3 - i * 3, 19 + i * 2, (i - 1) * 3]], u => 1.6 * (1 - u) + 0.5, 6, paint(FIVE[(n * 2 + i) % 5])), 9))),
    tail: () => join(tube([[0, 0, 0], [-7, -8, 0], [-9, -22, 0]], () => 1.8, 7, coat), move(ball(3.8, tuft, 10, 7), { at: [-9, -25, 0], scale: [0.8, 1.7, 0.8] })) };
  return raw ? s : quad(s, { nf: [0.05, 0], fb: [-0.08, 0], neck: 0.04 });
}
// how each one is turned to the viewer
const YAW = { engine: 0.16, wagon0: 0.16, wagon1: 0.16, deer: 0.62, camel0: 0.62, camel1: 0.62, camel2: 0.62, soldier: 0.3, snowman: 0.28, gift0: 0.5, gift1: 0.36, gift2: 0.6, mochi: 0.36, barrels: 0.22, crib: 0.2, daruma: 0.2 };
export const beast = name => MAKE[name](true); // its parts and measures, for puppet-bake.js
const L = M.lamps({ sun: { dir: [-0.4, 0.85, -0.5], col: '#fff0d8', power: 0.95 }, sky: '#c9cce0', ground: '#4a3a3a', amb: 0.48, rim: '#ffe0b0' }), S = 8, OVER = 3;
const P = { pos: [0, 90, -1500], f: 1500 * S, near: 60, view: p => [p[0], p[1] - 90, p[2] + 1500], screen: v => [1500 * S * v[0] / v[2], -1500 * S * v[1] / v[2]] }; P.proj = p => { const v = P.view(p); return [...P.screen(v), v[2]]; };
export function bakeProps(only) {
  const C = PROP, out = document.createElement('canvas'), big = document.createElement('canvas'), o = out.getContext('2d'), c = big.getContext('2d');
  out.width = C.w * C.cols; out.height = C.h * Math.ceil(PROPS.length / C.cols); big.width = C.w * OVER; big.height = C.h * OVER; c.lineJoin = c.lineCap = 'round'; o.imageSmoothingQuality = 'high';
  PROPS.forEach(([name, { size }], n) => {
    if (only && !only.includes(name)) return; const k = C.w / size * OVER, turn = [0, YAW[name] ?? 0, 0];
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, big.width, big.height); c.setTransform(k / S, 0, 0, k / S, big.width / 2, big.height - C.foot * OVER - 90 * k);
    const mesh = MAKE[name](); M.draw(c, P, mesh, { at: [0, 0, 0], turn }, L, { seam: 0.7 * S });
    c.globalCompositeOperation = 'lighter'; const seen = move(mesh, { turn }), done = new Set(); for (const f of seen.F) { const q = f.N ? f.N[0] : f.n; if (!(f.m?.emit >= 1) || q[2] > -0.9) continue; const p = P.proj(seen.V[f.v[0]]), id = Math.round(p[0] / 40) + ',' + Math.round(p[1] / 40); if (done.has(id)) continue; done.add(id); K.glow(c, p[0], p[1], 13 * S, f.m.col, 0.3); } c.globalCompositeOperation = 'source-over';
    o.drawImage(big, n % C.cols * C.w, Math.floor(n / C.cols) * C.h, C.w, C.h);
  });
  return out;
}

// ---------- the guests ----------
const { poses } = rig, CELL = { w: 150, h: 184, x: 95, lo: -12, hi: 222 };
const POSE = { stand: poses.stand, look: { ...poses.stand, head: [-0.35, 0, 0], armL: [0.1, 0, 0.16] }, wave0: { ...poses.stand, armL: [0.3, 0, 2.5], foreL: [0.1, 0, 0.35] }, wave1: { ...poses.stand, armL: [0.3, 0, 2.7], foreL: [0.1, 0, -0.35] }, cheer: poses.victory };
const SK = ['#e0ab86', '#c68a62', '#f0c6a2', '#8d5a3c'];
// a band of the jacket's own shape round the chest: y0 to y1 in the chest's space, a little proud of it
const band = (y0, y1, m, k = 1) => loft([{ y: y0, rx: 18.6 * k, rz: 12.8 * k, n: 2.6 }, { y: y1, rx: 19.4 * k, rz: 13 * k, n: 2.6 }]).mesh(22, 1, m, { caps: false });
const apron = (y1, m, r = 20) => loft([{ y: 12, rx: 16.6, rz: 12.6, n: 2.5 }, { y: 0, rx: 18.4, rz: 14.4, n: 2.5 }, { y: y1, rx: r, rz: 16.6, n: 2.5 }]).mesh(22, 5, m, { caps: false });
const mop = (col, n = 15, r = 5) => join(...Array.from({ length: n }, (_, i) => { const a = i * 2.4, q = Math.sqrt((i + 0.5) / n); return move(ball(r, mats.matte(i % 3 ? col : light(col, 0.12)), 10, 7), { at: [Math.sin(a) * 9 * q, 25 - 9 * q * q + 2 * noise(i), Math.cos(a) * 9.6 * q + 2.6] }); }));
const PEOPLE = [
  // a knitted jumper with a tree on it
  { skin: 2, hair: '#6b2f1c', jacket: '#1f7a45', trousers: '#33415c', shirt: '#1f7a45', chest: () => join(...[0, 1, 2].map(i => over(band(6 + i * 10, 9 + i * 10, cloth(i % 2 ? '#d8302a' : '#f7f0de'), 1.03), 4)), over(move(plate([[-7, 0], [7, 0], [0, 15]], 1.6, paint('#f7f0de'), { bevel: 0.4 }), { at: [0, 13, -14.4] }), 9), over(move(ball(1.8, glow('#ffcb3a'), 9, 6), { at: [0, 29, -15] }), 11)), head: () => mop('#6b2f1c', 16, 5.4) },
  // a happi coat and a twisted headband
  { skin: 0, hair: '#1a1416', jacket: '#2450a8', trousers: '#f2ead8', shirt: '#f2ead8', chest: () => join(...[-1, 1].map(s => over(surface((u, v) => [s * (3 + u * 5 + 1.6 * v), 36 - 40 * v, -13.4 - 0.6 * Math.sin(v * 3)], 2, 6, cloth('#f7f3ea')), 8)), over(band(1, 5, cloth('#d8302a'), 1.03), 6)), hips: () => apron(-15, cloth('#2450a8')), head: () => join(over(move(ring(12.4, 2.2, cloth('#f7f3ea'), 22), { at: [0, 17.6, 0], scale: [0.92, 1, 1.02] }), 4), over(move(ball(3.4, cloth('#d8302a'), 10, 7), { at: [6, 19, -11.6] }), 6)) },
  // the national team's shirt
  { skin: 1, hair: '#2a1c14', jacket: '#f6f8fa', trousers: '#20304c', shirt: '#7fc0ea', chest: () => join(...[-2, -1, 0, 1, 2].filter(i => i % 2 === 0).map(i => over(surface((u, v) => { const x = i * 6.4 + (u - 0.5) * 6; return [x, 37 - 40 * v, -13.6 - 0.02 * (36 - x * x * 0.16)]; }, 2, 5, cloth('#6fb6e8')), 6)), over(move(ball(2.4, gold, 10, 7), { at: [-6.4, 29, -14.6], scale: [1, 1, 0.4] }), 9)), head: () => null },
  // a poncho and a gaucho's hat
  { skin: 1, hair: '#1a1416', jacket: '#b3402f', trousers: '#4a3a2c', shirt: '#f2ead8', chest: () => join(over(loft([{ y: 40, rx: 9, rz: 8, n: 2.3 }, { y: 30, rx: 25, rz: 16, n: 2.3 }, { y: 6, rx: 30, rz: 20, n: 2.3 }, { y: -12, rx: 32, rz: 22, n: 2.3 }]).mesh(24, 8, cloth('#b3402f'), { caps: false }), 8), ...[22, 2, -8].map(y => over(loft([{ y, rx: 27.4 + (22 - y) * 0.17, rz: 17.6 + (22 - y) * 0.17, n: 2.3 }, { y: y - 3, rx: 28 + (22 - y) * 0.17, rz: 18.2 + (22 - y) * 0.17, n: 2.3 }]).mesh(24, 1, cloth(y === 2 ? '#f0d9a8' : '#2a2420'), { caps: false }), 12))), head: () => join(over(lathe([[0, 0], [21, -0.6], [21.6, 1], [12, 2.4], [11.4, 10], [8, 13], [0, 13.4]], 26, mats.matte('#2a2420')), 2), over(lathe([[11.9, 2.6], [11.8, 6]], 26, paint('#c92f2a')), 5)), at: 18 },
  // a gold dinner jacket
  { skin: 3, hair: '#1a1416', jacket: '#e6ab2a', trousers: '#1d2029', shirt: '#ffffff', lapel: '#1d2029', tie: '#c92f2a', chest: () => join(over(move(bow(7, paint('#c92f2a')), { at: [0, 36, -11.6], turn: [0.9, 0, 0] }), 12), over(move(ball(2.4, paint('#f06aa8'), 9, 6), { at: [9, 27, -13.6] }), 10)), head: () => mop('#1a1416', 18, 4.6) },
  // a summer kimono with a wide sash
  { skin: 2, hair: '#1a1416', jacket: '#ee7fae', trousers: '#ee7fae', shirt: '#fff4f8', chest: () => join(over(band(-2, 11, cloth('#3a56a8'), 1.04), 8), over(band(4, 6, cloth('#ffcb3a'), 1.08), 11), ...Array.from({ length: 7 }, (_, i) => over(move(ball(2.2, paint('#ffffff'), 9, 6), { at: [-12 + 24 * noise(i * 3), 15 + 18 * noise(i * 7), -13.6], scale: [1, 1, 0.3] }), 7))), hips: () => join(apron(-72, cloth('#ee7fae'), 19), ...Array.from({ length: 12 }, (_, i) => over(move(ball(2.8, paint(i % 3 ? '#ffffff' : '#ffd86a'), 9, 6), { at: [-15 + 30 * noise(i * 3.1), -8 - 58 * noise(i * 1.9), -17], scale: [1, 1, 0.3] }), 6))), head: () => join(move(ball(8, mats.matte('#1a1416'), 14, 9), { at: [0, 27, 4] }), over(move(ball(3.4, paint('#ff5a7a'), 10, 7), { at: [8, 24, -3] }), 6), over(tube([[-10, 32, 4], [10, 26, 6]], () => 0.9, 6, gold), 5)) },
  // overalls with the lights wound round them
  { skin: 0, hair: '#4a2c1a', jacket: '#d8642a', trousers: '#d8642a', shirt: '#ffd9a0', chest: () => join(over(tube(Array.from({ length: 30 }, (_, i) => { const a = i * 0.62; return [Math.sin(a) * 19.6, 34 - i * 1.15, Math.cos(a) * 13.8]; }), () => 0.7, 5, dark), 5), ...Array.from({ length: 15 }, (_, i) => { const a = i * 1.24, z = Math.cos(a) * 14.6; return bulb([Math.sin(a) * 20.4, 34 - i * 2.3, z], [Math.sin(a), 0, Math.cos(a)], i, 2.3); })), head: () => mop('#4a2c1a', 15, 5) },
  // a waistcoat of five colours, grey hair and glasses
  { skin: 3, hair: '#d8d4cc', jacket: '#f7f3ea', trousers: '#5a3d6b', shirt: '#f7f3ea', chest: () => join(...FIVE.map((q, i) => over(band(-1 + i * 7, 6 + i * 7, cloth(q), 1.04 - (i > 3 ? 0.03 : 0)), 5 + i * 0.2)), over(surface((u, v) => [(u - 0.5) * (4 + 6 * (1 - v)), 36 - 38 * v, -14.6], 2, 5, cloth('#f7f3ea')), 9)), head: () => join(mop('#d8d4cc', 16, 4.8), ...[-1, 1].map(s => over(move(ring(3.6, 0.7, gold, 16), { at: [s * 4.2, 13, -10.6], turn: [B, 0, 0] }), 8))) },
];
// plain dark eyes and a small smile, nothing more
const FACE = join(...[-1, 1].map(s => over(move(ball(1.5, dark, 10, 7), { at: [s * 4.2, 13, -10.4], scale: [0.9, 1.25, 0.5] }), 7)), over(tube([-1, -0.5, 0, 0.5, 1].map(q => [q * 3.4, 6.6 + 1.5 * q * q, -10.6 + 0.5 * q * q]), () => 0.62, 5, paint('#7a3b30')), 7));
export function guestFigure(i) {
  const q = PEOPLE[i], add = {}, head = q.head?.(); if (q.chest) add.chest = q.chest(); if (q.hips) add.hips = q.hips(); if (head) add.head = q.at ? move(head, { at: [0, q.at, 0] }) : head;
  add.head = join(...[add.head, FACE].filter(Boolean));
  return M.figure('person', { tall: 0.95 + 0.08 * noise(i * 7 + 2), drop: ['badge', 'cap'], look: { jacket: q.jacket, trousers: q.trousers, shirt: q.shirt, tie: q.tie ?? q.shirt, lapel: q.lapel ?? deep(q.jacket, 0.2), shoe: '#2a2420', skin: SK[q.skin], hair: q.hair }, L: M.lamps({ sun: { dir: [-0.5, 0.8, -0.55], col: '#fff2dc', power: 0.98 }, sky: '#cfd6e2', ground: '#4a3c30', amb: 0.46, rim: '#fff0cc' }), add });
}
export function bakeGuests(only) {
  const cols = 10, out = document.createElement('canvas'), big = document.createElement('canvas'), o = out.getContext('2d'), c = big.getContext('2d'), k = CELL.w / (2 * CELL.x) * OVER;
  const Q = { pos: [0, 100, -2600], f: 2600 * S, near: 60, view: p => [p[0], p[1] - 100, p[2] + 2600], screen: v => [2600 * S * v[0] / v[2], -2600 * S * v[1] / v[2]] }; Q.proj = p => { const v = Q.view(p); return [...Q.screen(v), v[2]]; };
  out.width = CELL.w * cols; out.height = CELL.h * Math.ceil(GUESTS * GUEST_POSES.length / cols); big.width = CELL.w * OVER; big.height = CELL.h * OVER; c.lineJoin = 'round'; o.imageSmoothingQuality = 'high';
  PEOPLE.forEach((q, i) => {
    if (only && !only.includes(String(i))) return; const f = guestFigure(i);
    GUEST_POSES.forEach((pose, p) => { const n = i * GUEST_POSES.length + p; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, big.width, big.height); c.setTransform(k / S, 0, 0, k / S, CELL.x * k, (CELL.hi - 100) * k); f.draw(c, Q, { x: 0, y: 0, z: 0, yaw: 0.35, scale: 1 }, POSE[pose], 0); o.drawImage(big, n % cols * CELL.w, Math.floor(n / cols) * CELL.h, CELL.w, CELL.h); });
  });
  return out;
}
const q = new URLSearchParams(location.search), only = q.get('only')?.split(',');
if (document.getElementById('props')) for (const [name, make] of [['festive-props', bakeProps], ['guests', bakeGuests]]) {
  if (location.search && !q.has(name)) continue; const sheet = make(only), link = document.createElement('a');
  link.download = name + '.webp'; link.textContent = 'Save ' + link.download; link.href = sheet.toDataURL('image/webp', 0.88); document.getElementById('props').append(link, sheet);
}
