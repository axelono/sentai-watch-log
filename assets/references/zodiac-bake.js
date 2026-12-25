// The animals of the New Year (js/base/zodiac.js), modelled with the kit and baked into sheets once, like the crew: open
// zodiac-bake.html and save each sheet into assets/base/. Every animal is built facing +x on four legs from the same
// skeleton (quad), and a pose only turns its joints. big: the robot of the year, with a second set of cells where its
// lamps are lit; small: the little ones that jump the fence.
import { BIG, SMALL, POSES, MINI, OVER } from '../../js/base/zodiac-cells.js';

const K = window.SentaiKeyTurnKit.canvas, M = K.model, { tau, noise, light, deep } = K, B = Math.PI / 2;
const { block, ball, lathe, loft, tube, plate, join, move, mats, over } = M;
const sec = (y, rx, rz, x = 0, z = 0, e = 2) => ({ y, rx, rz, x, z, e });
// A loft lying along +x: sections run from the tail to the nose, y is now how high.
const along = (list, n, rows, m) => move(loft(list.map(([x, rx, ry, up = 0, e = 2]) => sec(x, ry, rx, -up, 0, e))).mesh(n, rows, m), { turn: [0, 0, -B] });
const BULBS = ['#ff4b3e', '#ffd23f', '#3fa7ff', '#54d66a', '#ff7ac0'];

// One leg from its joint down: hip and knee swing it forward (+) or back (-).
function leg({ up, low, r, m, joint, foot, footM }, hip, knee, paw = 0) {
  const shin = join(tube([[0, 0, 0], [0, -low, 0]], u => r * (0.86 - 0.24 * u), 8, m), move(foot, { at: [0, -low, 0], turn: [0, 0, paw] }), over(ball(r * 1.02, joint, 12, 7), 7));
  return move(join(over(ball(r * 1.5, joint, 14, 8), 7), tube([[0, 0, 0], [0, -up, 0]], u => r * (1.35 - 0.4 * u), 8, m), move(shin, { at: [0, -up, 0], turn: [0, 0, knee] })), { turn: [0, 0, hip] });
}
// pose: { y, pitch, nf, ff, nb, fb: [hip, knee, foot], neck, head, tail }. s: the animal.
function quad(s, pose) {
  const parts = [s.body(pose)];
  for (const [k, x, z] of [['ff', s.front, s.wide], ['fb', s.back, s.wide], ['nf', s.front, -s.wide], ['nb', s.back, -s.wide]]) parts.push(move(leg(s.leg, ...(pose[k] || [0, 0])), { at: [x, s.hip, z] }));
  parts.push(move(join(s.neck?.(pose) || { V: [], F: [] }, move(s.head(pose), { at: s.skull, turn: [0, pose.face || 0, pose.head || 0] })), { at: s.collar, turn: [0, 0, pose.neck || 0] }));
  if (s.tail) parts.push(move(s.tail(pose), { at: s.rump, turn: [0, 0, pose.tail || 0] }));
  // the whole of it turns round the middle of the body
  const all = join(...parts), mid = [(s.front + s.back) / 2, s.hip, 0];
  return move(move(move(all, { at: mid.map(q => -q) }), { turn: [0, 0, pose.pitch || 0] }), { at: [mid[0], mid[1] + (pose.y || 0), 0] });
}
// Points spread evenly over a rounded barrel: [x, y, z, how far out].
const spread = (n, rx, ry, rz) => Array.from({ length: n }, (_, i) => { const u = (i + 0.5) / n * 2 - 1, a = i * 2.39996, q = Math.sqrt(1 - u * u); return [u * rx, Math.sin(a) * q * ry, Math.cos(a) * q * rz, [u, Math.sin(a) * q, Math.cos(a) * q]]; });
const toward = d => { const v = M.vec.norm(d); return [Math.acos(Math.max(-1, Math.min(1, v[1]))), Math.atan2(v[0], v[2]), 0]; };
// lay a lathe (its axis up) along the direction d
const stick = (mesh, at, d, scale = 1) => { const v = M.vec.norm(d), up = Math.abs(v[1]) > 0.98 ? [1, 0, 0] : [0, 1, 0], x = M.vec.norm(M.vec.cross(up, v)), z = M.vec.cross(x, v); const R = [x[0], v[0], z[0], x[1], v[1], z[1], x[2], v[2], z[2]]; return { V: mesh.V.map(p => M.vec.add(M.vec.app(R, p.map(q => q * scale)), at)), F: mesh.F.map(f => ({ ...f, ...(f.N ? { N: f.N.map(n => M.vec.app(R, n)) } : { n: M.vec.app(R, f.n) }) })) }; };

// ---------- robots ----------
const steel = mats.metal('#8d97a2', { metal: 0.5 }), dark = mats.plastic('#23272e'), gold = mats.metal('#e8b23a', { metal: 0.55 }), white = mats.paint('#f4f1e6'), red = mats.paint('#d3322c'), blue = mats.paint('#2c5fb8'), ink = mats.paint('#2b3140');
const eye = lit => lit ? mats.glow('#8ff6ff') : mats.plastic('#2a4148');
const lampOf = (i, lit) => { const col = BULBS[i % 5]; return lit ? mats.glow(light(col, 0.14)) : mats.paint(deep(col, 0.25)); };
const bulbs = (spots, lit, r = 4.2) => spots.map(([p, d], i) => over(stick(join(lathe([[r * 0.7, -6], [r * 0.7, 1.4]], 8, dark), over(move(ball(r, lampOf(i, lit), 9, 7), { at: [0, r * 1.05, 0] }), 3)), p, d), 8));
const hoof = (r, m) => lathe([[0, -r * 1.5], [r * 1.35, -r * 1.5], [r * 1.25, -r * 0.2], [r * 0.7, r * 0.3], [0, r * 0.3]], 12, m);

const BODY = { ry: 34, rz: 32 };
const robots = {
  // 2027: a ram in enamel curls, gold horns, a bell at its collar
  sheep: lit => ({
    front: 33, back: -33, wide: 17, hip: 52, collar: [48, 78, 0], skull: [24, 14, 0], rump: [-60, 74, 0],
    leg: { up: 25, low: 25, r: 7, m: ink, joint: steel, foot: hoof(6.6, gold) },
    body() {
      const curl = join(lathe([[15.5, -7], [15.8, 0], [12, 7], [6, 10], [0, 10.6]], 14, white), over(lathe([[8.4, 8.4], [9.4, 9.4], [8, 10.4]], 14, steel), 2), over(lathe([[2.6, 10], [2.6, 12], [0, 12.4]], 8, gold), 3));
      const pts = spread(46, 50, 34, 30), out = [move(along([[-52, 8, 8], [-40, 27, 28], [0, 31, 33], [36, 28, 30], [50, 12, 14]], 20, 10, steel), { at: [0, 76, 0] })];
      for (const [x, y, z, n] of pts) out.push(stick(curl, [x * 0.94, 76 + y * 0.94, z * 0.94], [n[0] * 0.7, n[1], n[2]], 0.86 + 0.16 * noise(x)));
      const spots = pts.filter((_, i) => i % 2).map(([x, y, z, n]) => [[x + 6 + n[0] * 9, 76 + y + n[1] * 10.5, z + n[2] * 10.5], [n[0] * 0.7, n[1], n[2]]]);
      return join(...out, ...bulbs(spots, lit));
    },
    neck: () => join(tube([[-8, -8, 0], [10, 4, 0], [20, 12, 0]], u => 17 - 5 * u, 14, ink), move(lathe([[17, -2.6], [18.4, 0], [17, 2.6]], 18, red), { at: [6, 2, 0], turn: [0, 0, -0.95] }), move(join(lathe([[7.4, 0], [7, 4], [5, 9], [2, 11.6], [0, 12]], 14, gold), over(ball(2, dark, 8, 6), 2)), { at: [15, -18, 0] })),
    head() {
      const horn = s => { const p = Array.from({ length: 22 }, (_, i) => { const a = i / 21 * 5.1 + 0.5, r = 19 - 13 * i / 21; return [-7 + Math.cos(a) * r - 3, 4 + Math.sin(a) * r, s * (11 + 9 * i / 21)]; }); return join(tube(p, u => 6.6 * (1 - u) ** 0.75 + 0.8, 10, gold)); };
      const curl = join(lathe([[9.4, -4], [9.6, 0], [7, 4.4], [0, 6.2]], 12, white), over(lathe([[1.8, 5.6], [1.8, 7], [0, 7.2]], 8, gold), 2));
      return join(along([[-14, 12, 12, 2], [-4, 15, 15, 1], [10, 13, 12, -3], [24, 9.4, 9, -8], [33, 8, 7.4, -11], [37, 5, 4, -12]], 18, 12, ink), ...[-1, 1].map(horn),
        ...[[2, 13, 0], [-6, 11, -9], [-6, 11, 9], [-14, 8, 0]].map(p => stick(curl, p, [0.1, 1, p[2] * 0.06])),
        ...[-1, 1].map(s => over(join(move(ball(5.6, steel, 14, 9), { scale: [1, 1, 0.45], at: [9, 2.6, s * 13] }), over(move(ball(4.2, eye(lit), 14, 9), { scale: [1, 1, 0.5], at: [9.6, 2.6, s * 14.6] }), 6)), 9)),
        ...[-1, 1].map(s => move(plate([[0, 0], [7, 12], [2, 20], [-5, 12]], 3, ink, { bevel: 1 }), { at: [-6, 2, s * 14], turn: [s * 1.25, 0, 0.6] })),
        over(move(ball(5, steel, 12, 8), { scale: [0.7, 0.7, 1.3], at: [36, -10, 0] }), 4));
    },
    tail: () => ball(9, white, 12, 8),
  }),
  // 2026: the horse, red lacquer and gold, its mane a row of flame plates
  horse: lit => ({
    front: 34, back: -34, wide: 13, hip: 70, collar: [40, 92, 0], skull: [26, 40, 0], rump: [-52, 96, 0],
    leg: { up: 36, low: 33, r: 6.4, m: red, joint: gold, foot: hoof(6.4, ink) },
    body() {
      const trunk = move(along([[-56, 8, 9], [-46, 20, 23, 2], [-22, 21, 23], [8, 20, 23, -1], [34, 21, 26, 1], [50, 12, 16, 4]], 22, 14, red), { at: [0, 86, 0] });
      const saddle = over(move(along([[-20, 22, 24.6], [-6, 22.6, 25], [10, 22, 25]], 22, 4, gold), { at: [0, 86.6, 0] }), 1), spots = [];
      for (let i = 0; i < 15; i++) { const x = -44 + i * 6.2, a = 0.5 * Math.sin(i * 0.9); for (const s of [-1, 1]) spots.push([[x, 94 + a * 16, s * (22.5 - Math.abs(x) * 0.05)], [0, a * 0.4, s]]); }
      return join(trunk, saddle, ...[-1, 1].map(s => over(move(lathe([[9, 0], [9, 2.4], [6, 3.4], [0, 3.4]], 18, white), { at: [36, 88, s * 19], turn: [s * B, 0, 0] }), 3)), ...bulbs(spots, lit, 3.2));
    },
    neck: () => join(tube([[-6, -10, 0], [4, 8, 0], [16, 26, 0], [26, 40, 0]], u => 16.5 - 6 * u, 16, red), ...[0, 1, 2, 3, 4].map(i => { const u = i / 4, m = lit ? mats.glow(['#ff7a1e', '#ffb02e', '#ffd23f'][i % 3]) : mats.paint(['#c85a14', '#d98a1c', '#e3ab2c'][i % 3]); return move(plate([[0, 0], [-6, 13], [-19, 21], [-13, 8], [-11, -5]], 3.4, m, { bevel: 0.9, fan: true }), { at: [-10 + 24 * u, 6 + 38 * u, 1.7] }); })),
    head: () => join(along([[-13, 9, 11, 1], [-2, 11, 13, 0], [12, 8.6, 9.6, -3], [28, 6.6, 7, -6], [38, 6.4, 6.4, -8], [42, 4, 4, -8]], 18, 12, red), over(move(plate([[-8, 14], [4, 14], [24, 5.4], [37, 0], [35, -4], [22, 1], [0, 9]], 8, gold, { bevel: 1, fan: true }), { at: [0, 0, 4] }), 3),
      ...[-1, 1].map(s => over(join(move(ball(4.6, ink, 14, 9), { scale: [1.2, 0.9, 0.4], at: [4, 2.6, s * 9.6] }), over(move(ball(3.5, eye(lit), 12, 8), { scale: [1.2, 0.9, 0.5], at: [4.4, 2.6, s * 10.8] }), 6)), 9)), ...[-1, 1].map(s => move(plate([[-4, 0], [4, 0], [1, 15]], 3, red, { bevel: 0.8 }), { at: [-8, 9, s * 5 + 1.5] })), move(plate([[-6, 0], [2, 4], [-8, 18], [-13, 9]], 3.4, lit ? mats.glow('#ffb02e') : mats.paint('#d98a1c'), { bevel: 0.8 }), { at: [-6, 10, 1.7] })),
    tail: () => join(...[0, 1, 2].map(i => move(plate([[0, 4], [-14, 8], [-32, -6 - i * 9], [-40, -26 - i * 9], [-26, -14 - i * 7], [-6, -5]], 3.4, lit ? mats.glow(['#ff7a1e', '#ffb02e', '#ffd23f'][i]) : mats.paint(['#c85a14', '#d98a1c', '#e3ab2c'][i]), { bevel: 0.9, fan: true }), { at: [2, 2 - i * 2, i * 4 - 2] }))),
  }),
  // 2028: a snow monkey, silver plate over orange, headphones on
  monkey: lit => { const fur = mats.metal('#b9c2ca', { metal: 0.4 }), rust = mats.paint('#e2632a'), faceM = mats.paint('#e98a72'); return {
    front: 25, back: -27, wide: 15, hip: 50, collar: [34, 74, 0], skull: [18, 22, 0], rump: [-44, 64, 0],
    leg: { up: 26, low: 23, r: 7.4, m: fur, joint: rust, foot: move(block(20, 7, 13, ink, { bevel: 2.6 }), { at: [5, -9, 0] }) },
    body() {
      const spots = []; for (let i = 0; i < 26; i++) { const u = i / 25, a = i * 1.15; spots.push([[-38 + u * 66, 64 + 14 * u + Math.sin(a) * (25 + 3 * u), Math.cos(a) * (24 + 3 * u)], [0, Math.sin(a), Math.cos(a)]]); }
      return join(move(along([[-46, 8, 9, -6], [-34, 21, 22, -5], [-6, 23, 24, 0], [22, 26, 27, 6], [38, 18, 19, 9], [44, 9, 9, 10]], 20, 12, fur), { at: [0, 68, 0] }), over(move(along([[2, 25.4, 26.4, 2], [14, 26.4, 27.6, 5], [26, 25.8, 26.8, 7]], 20, 3, rust), { at: [0, 68, 0] }), 1), ...bulbs(spots, lit, 3.6));
    },
    neck: () => tube([[-6, -4, 0], [8, 10, 0], [16, 20, 0]], u => 15 - 4 * u, 14, rust),
    head: () => join(move(ball(21, fur, 20, 14), { scale: [1, 0.96, 1.06], at: [0, 6, 0] }), over(move(ball(17, white, 20, 12), { scale: [0.62, 1.02, 1.06], at: [11, 4.6, 0] }), 8), over(move(ball(14, faceM, 20, 12), { scale: [0.62, 0.98, 1.05], at: [15.6, 4.4, 0] }), 16), over(move(ball(7.6, faceM, 14, 9), { scale: [0.9, 0.74, 1.05], at: [21.5, -3.6, 0] }), 26), ...[-1, 1].map(s => over(move(ball(1.1, ink, 8, 5), { at: [28, -2.4, s * 2] }), 36)),
      ...[-1, 1].map(s => over(join(move(ball(4.6, ink, 14, 9), { scale: [0.5, 1, 1], at: [22.6, 7.6, s * 6.2] }), over(move(ball(3.3, eye(lit), 12, 8), { scale: [0.6, 1, 1], at: [24, 7.6, s * 6.2] }), 6)), 30)), ...[-1, 1].map(s => move(join(lathe([[10, 0], [11, 3], [10, 7], [6, 8.4], [0, 8.4]], 18, rust), over(lathe([[5, 8.2], [5, 9.4], [0, 9.6]], 14, lit ? mats.glow('#ffd23f') : gold), 3)), { at: [-2, 6, s * 19], turn: [s * B, 0, 0] })),
      over(tube(Array.from({ length: 13 }, (_, i) => { const a = i / 12 * Math.PI; return [-2, 6 + Math.sin(a) * 25, Math.cos(a) * 25]; }), 2.4, 8, ink), 4)),
    tail: () => tube([[4, 0, 0], [-8, 4, 0], [-14, 12, 0]], u => 6 - 2 * u, 8, fur),
  }; },
};

// ---------- the little ones ----------
const wool = mats.cloth('#f7f0de', { wrap: 0.55, rim: 0.3 }), wool2 = mats.cloth('#e9dfc8', { wrap: 0.5 }), black = mats.matte('#2c2a30'), pink = mats.matte('#d98e86'), eyeW = mats.paint('#ffffff'), eyeB = mats.paint('#15151a');
const cloven = move(lathe([[0, -4], [4, -4], [3.4, 0], [0, 0]], 8, mats.matte('#19181c')), {});
const eyes = (x, y, z, shut) => [-1, 1].flatMap(s => shut ? [over(move(block(5, 1.1, 1.2, white, { bevel: 0.2 }), { at: [x + 1, y - 1, s * (z + 1.6)] }), 12)] : [over(move(ball(3.3, eyeW, 10, 7), { at: [x, y, s * z] }), 12), over(move(ball(1.8, eyeB, 8, 6), { at: [x + 1.7, y, s * (z + 1.9)] }), 18)]);
const minis = {
  sheep: () => ({
    front: 15, back: -16, wide: 9, hip: 26, collar: [26, 48, 0], skull: [8, 6, 0], rump: [-32, 46, 0],
    leg: { up: 12, low: 12, r: 3.4, m: black, joint: black, foot: cloven },
    body() { return move(join(...spread(40, 24, 14, 13).map(([x, y, z], i) => move(ball(11.5 + 3 * noise(i * 3), i % 4 ? wool : wool2, 10, 7), { at: [x, y, z] })), move(ball(20, wool2, 10, 7), { scale: [1.3, 0.8, 0.8] })), { at: [0, 44, 0] }); },
    head: p => join(along([[-9, 7, 7], [-2, 9, 9.4], [8, 7.6, 7.6, -2], [17, 5.6, 5, -4], [20, 3, 3, -4]], 14, 9, black), ...[[-4, 8, 0], [-7, 6, -5], [-7, 6, 5], [1, 9.4, 2], [-10, 2, 0]].map((q, i) => move(ball(6.2, i % 2 ? wool2 : wool, 10, 7), { at: q })), ...[-1, 1].map(s => move(ball(1, black, 10, 6), { scale: [3, 2.2, 8], at: [-3, 1, s * 14], turn: [s * 0.35, 0, 0] })), ...eyes(6.5, 3.6, 8, p.shut)),
    tail: () => ball(6, wool, 10, 7),
  }),
  monkey: () => { const fur = mats.cloth('#a2937f', { wrap: 0.5 }), fur2 = mats.cloth('#c9bda8', { wrap: 0.5 }), f = mats.matte('#dc7f6c'); return {
    front: 12, back: -14, wide: 8, hip: 25, collar: [15, 40, 0], skull: [8, 11, 0], rump: [-21, 34, 0],
    leg: { up: 12, low: 11, r: 3.8, m: fur, joint: fur, foot: move(block(9, 4, 6, f, { bevel: 1.6 }), { at: [2, -3, 0] }) },
    body: () => move(along([[-24, 5, 6, -3], [-16, 11, 12, -2], [0, 12, 13, 0], [12, 12, 13, 3], [20, 7, 8, 5]], 16, 9, fur), { at: [0, 35, 0] }),
    neck: () => ball(9, fur, 10, 7),
    head: p => join(...spread(20, 11, 11, 11).map(([x, y, z], i) => move(ball(6.4, i % 3 ? fur2 : fur, 8, 6), { at: [x - 3, y + 3, z] })), over(move(ball(10.4, f, 16, 10), { scale: [0.7, 1, 1.04], at: [9, 2, 0] }), 8), over(move(ball(5, f, 12, 8), { scale: [1, 0.8, 1.1], at: [14.4, -3, 0] }), 14), over(eyes(12.6, 4.4, 5.6, p.shut).reduce((a, b) => join(a, b)), 12), ...[-1, 1].map(s => over(move(ball(4, f, 10, 6), { scale: [0.7, 1, 0.6], at: [-1, 3, s * 17] }), 4))),
    tail: () => ball(4.4, fur, 8, 6),
  }; },
};

const L = M.lamps({ sun: { dir: [-0.4, 0.85, -0.5], col: '#fff0d8', power: 0.95 }, sky: '#c3cbe6', ground: '#4a3a3a', amb: 0.46, rim: '#ffe0b0' });
// Drawn eight times too big and scaled back down, or the kit would leave out the smallest faces (eyes, lamps).
const S = 8, P = { pos: [0, 90, -1500], f: 1500 * S, near: 60, view: p => [p[0], p[1] - 90, p[2] + 1500], screen: v => [1500 * S * v[0] / v[2], -1500 * S * v[1] / v[2]] };
P.proj = p => { const v = P.view(p); return [...P.screen(v), v[2]]; };

export function bake(kind, small) {
  const C = small ? SMALL : BIG, names = small ? MINI : POSES[kind], rows = small ? 1 : 2, out = document.createElement('canvas'), big = document.createElement('canvas');
  out.width = C.w * C.cols; out.height = C.h * Math.ceil(names.length / C.cols) * rows; big.width = C.w * OVER; big.height = C.h * OVER;
  const c = big.getContext('2d'), o = out.getContext('2d'), k = C.w / (C.x1 - C.x0) * OVER; c.lineJoin = c.lineCap = 'round'; o.imageSmoothingQuality = 'high';
  for (let lit = 0; lit < rows; lit++) names.forEach(([, pose], n) => {
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, big.width, big.height); c.setTransform(k / S, 0, 0, k / S, -C.x0 * k, (C.y1 - 90) * k);
    const mesh = quad((small ? minis : robots)[kind](lit), pose);
    M.draw(c, P, mesh, { at: [0, 0, 0], turn: [0, pose.yaw ?? 0.62, 0] }, L, { seam: 0.7 * S });
    // a halo on every lamp that faces us
    if (lit) { c.globalCompositeOperation = 'lighter'; const yaw = move(mesh, { turn: [0, pose.yaw ?? 0.62, 0] }); for (const f of yaw.F) { const n = f.N ? f.N[0] : f.n; if (f.m.emit < 1 || n[2] > -0.94) continue; const q = P.proj(yaw.V[f.v[0]]); K.glow(c, q[0], q[1], 12 * S, f.m.col, 0.16); } c.globalCompositeOperation = 'source-over'; }
    const i = n + lit * Math.ceil(names.length / C.cols) * C.cols;
    o.drawImage(big, i % C.cols * C.w, Math.floor(i / C.cols) * C.h, C.w, C.h);
  });
  return out;
}
if (document.getElementById('sheets')) for (const [kind, small] of [['sheep', 0], ['horse', 0], ['monkey', 0], ['sheep', 1], ['monkey', 1]]) {
  const name = 'year-' + kind + (small ? '-small' : ''); if (location.search && location.search !== '?' + name) continue;
  const sheet = bake(kind, small), link = document.createElement('a');
  link.download = name + '.webp'; link.textContent = 'Save ' + link.download; link.href = sheet.toDataURL('image/webp', 0.88);
  document.getElementById('sheets').append(link, sheet);
}
