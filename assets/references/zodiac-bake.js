// The animals of the New Year (js/base/zodiac.js), modelled with the kit and baked into sheets once, like the crew: open
// zodiac-bake.html and save each sheet into assets/base/. Every animal is built facing +x on four legs from the same
// skeleton (quad), and a pose only turns its joints. big: the robot of the year, with a second set of cells where its
// lamps are lit; small: the little ones that jump the fence.
import { cellOf, SMALL, POSES, MINI, OVER } from '../../js/base/zodiac-cells.js';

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
  for (const [k, x, z] of [['ff', s.front, s.wide], ['fb', s.back, s.wide], ['nf', s.front, -s.wide], ['nb', s.back, -s.wide]]) parts.push(move(s.limb ? s.limb(k[1] === 'b', z < 0, ...(pose[k] || [0, 0])) : leg(s.leg, ...(pose[k] || [0, 0])), { at: [x, s.hip, z] }));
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
  // 2026: the horse, dressed the way a Japanese festival horse is: red lacquer scales edged in gold, a saddle cloth with
  // tassels and bells, a face plate, and mane, tail and fetlocks of flame
  horse: lit => {
    const deepRed = mats.paint('#8f1a1c'), cream = mats.paint('#f6ead0'), navy = mats.cloth('#22408e', { two: true }), cord = mats.cloth('#f4ead4'), trimGold = mats.cloth('#e8b23a', { two: true });
    const FIRE = [['#ff5a1e', '#b8430f'], ['#ff7a1e', '#cb5a12'], ['#ff9c28', '#dc7f18'], ['#ffc23a', '#e8a628'], ['#ffe27a', '#f4c648']], fire = i => lit ? mats.glow(FIRE[i % 5][0]) : mats.paint(FIRE[i % 5][1]);
    // a tongue of flame lying back along -x, l long and w wide at its root
    const flame = (l, w, i, t = 3) => join(plate([[2, w * 0.5], [-l * 0.3, w * 0.86], [-l * 0.62, w * 0.62], [-l, w * 1.25], [-l * 0.74, w * 0.02], [-l * 0.4, -w * 0.36], [0, -w * 0.5]], t, fire(i), { bevel: 0.8, fan: true }), over(plate([[0, w * 0.2], [-l * 0.3, w * 0.42], [-l * 0.66, w * 0.34], [-l * 0.36, -w * 0.02], [0, -w * 0.16]], t + 1.4, fire(i + 2), { bevel: 0.6, fan: true }), 2));
    // the barrel of the body: half width, half height and middle at x
    const RIBS = [[-57, 6, 8, 5], [-51, 15, 17, 4], [-40, 20.5, 22.5, 2], [-24, 19.5, 20.5, 0], [-6, 18, 19, -0.5], [12, 19, 21.5, -1.5], [28, 20, 24, -1], [41, 16.5, 21.5, 3], [52, 9, 13, 8]], MID = 88;
    const rib = x => { let i = 0; while (i < RIBS.length - 2 && x > RIBS[i + 1][0]) i++; const [a, b] = [RIBS[i], RIBS[i + 1]], u = Math.min(1, Math.max(0, (x - a[0]) / (b[0] - a[0]))); return [1, 2, 3].map(q => a[q] + (b[q] - a[q]) * u); };
    const skin = (x, a, out = 0) => { const [rx, ry, up] = rib(x), n = [0, Math.sin(a) / ry, Math.cos(a) / rx], l = Math.hypot(...n); return [[x, MID + up + Math.sin(a) * ry + n[1] / l * out, Math.cos(a) * rx + n[2] / l * out], n.map(q => q / l)]; };
    const scale = join(move(plate([[-5.4, -5.4], [5.4, -5.4], [5.9, 2], [0, 8], [-5.9, 2]], 1.8, gold, { bevel: 0.5 }), { turn: [B, 0, 0] }), over(move(plate([[-4.1, -4.6], [4.1, -4.6], [4.5, 1.5], [0, 6], [-4.5, 1.5]], 2, red, { bevel: 0.7 }), { at: [0, 1.4, 0], turn: [B, 0, 0] }), 2));
    const tassel = (m = cord) => join(ball(1.9, gold, 10, 7), move(lathe([[1.3, 0], [2.6, -3], [3.1, -10], [2.4, -11], [0, -11]], 10, m), { at: [0, -1, 0] }));
    const bell = join(ball(2.7, gold, 12, 8), over(move(block(3.6, 0.8, 3.6, dark, { bevel: 0.2 }), { at: [0, -1, 0] }), 1));
    return {
      front: 32, back: -36, wide: 11.5, hip: 70, collar: [37, 94, 0], skull: [27, 42, 0], rump: [-54, 98, 0],
      limb(back, near, hip, knee) {
        const z = near ? -1 : 1, hoofs = join(lathe([[0, -7], [8.2, -7], [7.6, -4.6], [5.2, 2], [0, 2]], 14, ink), over(lathe([[8.4, -6.8], [8.6, -5.6], [7.8, -5]], 14, gold), 2)), fluff = join(...[0, 1, 2, 3].map(i => move(flame(10 + 3 * (i % 2), 5.6, i + 1, 2), { at: [-1.6, 1 + i * 0.6, 0], turn: [0, -1.05 + i * 0.7, 0.42] })));
        // from the knee (or the hock) down: cannon with a guard in front, fetlock, pastern and hoof
        const cannon = join(tube([[0, 0, 0], [0.4, -13, 0], [-0.4, -25, 0]], u => 4.3 - 0.8 * u + 0.8 * u * u, 10, deepRed), over(move(plate([[-2.6, 2], [2.6, 2], [3.2, -8], [0, -19], [-3.2, -8]], 2, gold, { bevel: 0.6 }), { at: [4.3, -2, 0], turn: [0, B, 0] }), 3), over(move(ball(5, gold, 12, 8), { at: [-0.4, -25.5, 0] }), 2), tube([[-0.4, -25.5, 0], [2.6, -31.5, 0]], () => 3.9, 9, red), move(hoofs, { at: [3.6, -34, 0] }), over(move(fluff, { at: [-1, -26.5, 0] }), 1));
        const cap = join(ball(6.1, steel, 14, 9), over(move(lathe([[5, 0], [5.2, 2], [3, 4.4], [0, 5]], 14, gold), { at: [2.6, 0.6, 0], turn: [0, 0, -B] }), 3));
        if (back) { // haunch, stifle, then back to the hock
          const thigh = join(move(loft([sec(12, 11, 8, -2), sec(2, 17, 10, -3), sec(-10, 15.5, 9.4, 1), sec(-20, 11, 7.6, 3), sec(-30, 7, 5.6, -2), sec(-38, 5.2, 4.6, -8)]).mesh(16, 12, red), {}), over(move(join(lathe([[8.6, 0], [8.8, 2], [6, 3.6], [0, 4.2]], 20, gold), over(lathe([[5.4, 3.4], [5.6, 4.6], [0, 5.6]], 18, cream), 2)), { at: [-3, -2, z * 9.4], turn: [z * B, 0, 0] }), 6));
          return move(join(thigh, move(join(cap, move(cannon, { scale: [1, 0.98, 1] })), { at: [-9.4, -37.6, 0], turn: [0, 0, knee] })), { turn: [0, 0, hip] });
        }
        const arm = join(loft([sec(14, 9, 6, -3), sec(4, 13, 8.6, -2), sec(-8, 10.4, 8, 0), sec(-20, 7.4, 6.4, 0.6), sec(-34, 5.4, 5, 0)]).mesh(16, 12, red), over(move(join(plate([[-8, 10], [6, 11], [9, 0], [2, -13], [-8, -4]], 2.4, gold, { bevel: 0.8 }), over(plate([[-6, 8], [4.6, 9], [6.8, 0], [1.6, -9.6], [-6, -3]], 3.6, cream, { bevel: 0.7 }), 2)), { at: [-1, 0, z * 9] }), 6));
        return move(join(arm, move(join(cap, cannon), { at: [0, -36, 0], turn: [0, 0, knee] })), { turn: [0, 0, hip] });
      },
      body() {
        const out = [move(along(RIBS.map(([x, rx, ry, up]) => [x, rx, ry, up]), 26, 22, red), { at: [0, MID, 0] })], lay = (mesh, x, a, up = 0.4, k = 1) => out.push(over(stick(mesh, ...skin(x, a, up), k), 3)), spots = [];
        // scales over the croup and round the chest, each row lying over the one behind
        for (let j = 0; j < 4; j++) for (let i = 0; i < 9; i++) lay(scale, -49 + j * 7.4, -0.35 + (i + (j % 2) * 0.5) * 0.46, 0.4 + j * 0.25, j ? 1 : 0.86);
        for (let j = 0; j < 3; j++) for (let i = 0; i < 9; i++) lay(scale, 43 - j * 7.6, -0.6 + (i + (j % 2) * 0.5) * 0.5, 0.9 - j * 0.2, j ? 1 : 0.84);
        // the saddle cloth over the back and down both sides, gold edged, with a rosette and tassels
        const cloth = (r, x0, x1, lo, m) => M.surface((u, v) => { const x = x0 + (x1 - x0) * u, a = -lo + (Math.PI + 2 * lo) * v, low = Math.max(0, -Math.sin(a)), [p] = skin(x, Math.max(-0.1, Math.min(Math.PI + 0.1, a)), r); return [x, p[1] - low * 26, p[2] * (1 + low * 0.1)]; }, 12, 30, m);
        out.push(over(cloth(1.8, -23.6, 16.6, 0.54, trimGold), 7), over(cloth(2.5, -20.6, 13.6, 0.42, navy), 10));
        for (const s of [-1, 1]) {
          const wall = (x, y, o = 0) => { const k = s < 0 ? Math.PI : 0, a = Math.asin(Math.max(-1, Math.min(1, (y - MID) / 21))); return skin(x, k ? Math.PI - a : a, 2.6 + o); };
          for (const [x, y] of [[-16, 82], [9, 82], [-16, 96], [9, 96]]) out.push(over(stick(join(lathe([[2.4, 0], [2.4, 1], [0, 1.8]], 12, gold)), ...wall(x, y, 0.4)), 14));
          out.push(over(stick(join(lathe([[7, 0], [7, 1], [5.4, 1.6]], 22, gold), over(lathe([[5.4, 1.2], [5, 2], [0, 2.6]], 5, cream), 2), over(lathe([[1.8, 2.6], [1.8, 3.4], [0, 3.8]], 12, red), 3)), ...wall(-3.5, 88, 0.4)), 14));
          for (let i = 0; i < 5; i++) { const x = -20 + i * 8.2, [p] = wall(x, 80, 0.6); out.push(over(move(tassel(i % 2 ? cord : red), { at: [x, 72.4, p[2] * 1.06] }), 16)); if (i < 4) spots.push([[x + 4.1, 76.4, p[2] * 1.08], [0, 0, s]]); }
          // breast strap with bells, and the strap over the croup
          for (let i = 0; i < 5; i++) { const x = 19 + i * 6, y = 86 - i * 1.4, [p, n] = wall(x, y, 1.4); out.push(over(move(bell, { at: [p[0], p[1] - 3.4, p[2] + n[2] * 1.4] }), 14)); if (i % 2 === 0) spots.push([[p[0], p[1] + 3.6, p[2] + n[2] * 1.6], [0, 0.2, s]]); }
          for (let i = 0; i < 3; i++) { const x = -29 - i * 8.6, [p, n] = wall(x, 100 - i * 2.4, 2.4); spots.push([[p[0], p[1], p[2] + n[2]], [0, 0.4, s]]); }
          const strap = (a, b) => over(tube(Array.from({ length: 9 }, (_, i) => { const x = a[0] + (b[0] - a[0]) * i / 8, y = a[1] + (b[1] - a[1]) * i / 8; return wall(x, y, 0.6)[0]; }), 1.7, 7, gold), 12);
          out.push(strap([15, 88], [48, 80]), strap([-22, 100], [-52, 94]));
        }
        // the saddle itself: a gold arch before and behind, a red seat between
        out.push(over(move(lathe([[0, -17], [9, -16], [11, 0], [9, 16], [0, 17]], 18, red), { at: [-3, 108, 0], turn: [0, 0, B], scale: [1, 0.55, 1] }), 18));
        for (const x of [-17, 11]) out.push(over(tube(Array.from({ length: 11 }, (_, i) => { const a = 0.35 + i / 10 * (Math.PI - 0.7); return [x, 101 + Math.sin(a) * 16, Math.cos(a) * 15]; }), 2.6, 9, gold), 20));
        return join(...out, ...bulbs(spots, lit, 2.8));
      },
      neck: () => {
        const at = u => [-9 + 38 * u + 5 * Math.sin(u * 3), -17 + 62 * u, 0], r = u => 19.5 - 9.6 * u ** 0.85, out = [move(tube(Array.from({ length: 9 }, (_, i) => at(i / 8)), r, 18, red), { scale: [1, 1, 0.82] })];
        // five lames of armour down the neck, gold at the lip
        for (let i = 0; i < 5; i++) { const u0 = 0.14 + i * 0.165, u1 = u0 + 0.13, k = [1.9, 1.7, 1.5, 1.3, 1.2][i]; out.push(over(move(tube([at(u0), at((u0 + u1) / 2), at(u1)], () => r((u0 + u1) / 2) + k, 18, i % 2 ? deepRed : red, { caps: false }), { scale: [1, 1, 0.84] }), 3 + i), over(move(tube([at(u0), at(u0 + 0.022)], () => r(u0) + k + 0.5, 18, gold, { caps: false }), { scale: [1, 1, 0.84] }), 4 + i)); }
        // the mane, three tongues deep
        for (let i = 0; i < 10; i++) for (const q of [-1, 0, 1]) { const u = 0.1 + i * 0.094, [x, y] = at(u); out.push(over(move(flame(25 + 8 * Math.sin(i * 1.3 + q) + 4 * (1 - Math.abs(q)), 9.6, i + q + 6), { at: [x - r(u) * 0.8, y + 5, q * 4.4], turn: [0, q * 0.36, -0.62 + 0.5 * u + 0.12 * q] }), q ? 1 : 2)); }
        return join(...out);
      },
      head: () => {
        const out = [along([[-12, 8.6, 10, 2], [-4, 10.6, 12.4, 1], [6, 9.6, 11.4, -1], [18, 7.2, 8.6, -4], [30, 6, 7, -7.4], [38, 6.6, 6.8, -9], [43.5, 4.8, 4.8, -9.6]], 20, 18, red)];
        for (const s of [-1, 1]) {
          out.push(over(move(join(lathe([[8.6, 0], [8.8, 1.6], [6.4, 2.8], [0, 3]], 20, gold), over(lathe([[6, 2.6], [6.2, 3.6], [0, 4.4]], 18, red), 2)), { at: [-1, -5.4, s * 8.4], turn: [s * B, 0, 0] }), 6)); // the cheek
          out.push(over(join(move(ball(5, ink, 16, 10), { scale: [1.25, 0.86, 0.45], at: [6.4, 4, s * 9.2] }), over(move(ball(3.7, eye(lit), 14, 9), { scale: [1.25, 0.86, 0.55], at: [7, 3.8, s * 10.2] }), 6)), s < 0 ? 12 : 1));
          out.push(over(move(plate([[-6, 1.4], [2, 5.6], [10, 3.4], [15, -1.4], [8, 0.8], [0, 1.8]], 3, gold, { bevel: 0.8 }), { at: [5, 5.4, s * 9.6], turn: [s * 0.25, 0, 0] }), s < 0 ? 16 : 1)); // the brow
          out.push(over(move(ball(1.7, ink, 10, 7), { scale: [1.3, 1, 0.6], at: [40.6, -6.6, s * 5] }), s < 0 ? 14 : 5));
          out.push(move(join(lathe([[0, 0], [3.8, 2], [4.4, 7], [2.6, 14], [0, 18]], 12, red), over(move(lathe([[0, 1], [2.4, 3], [2.8, 7], [1.6, 12], [0, 15]], 10, cream), { at: [1.9, 0, 0], scale: [0.9, 0.9, 0.8] }), 3)), { at: [-8, 10.6, s * 5.6], turn: [s * 0.28, 0, 0.14], scale: [1, 1, 0.6] }));
          out.push(over(move(tassel(cream), { at: [-3, -14, s * 8.8] }), s < 0 ? 14 : 0));
        }
        // the face plate, the jaw, and a bridle of white cord
        out.push(over(move(join(plate([[-7, 13.4], [4, 13], [18, 6.6], [32, 1], [39, -2.8], [36, -5], [20, 1.6], [2, 8]], 10, gold, { bevel: 1.4, fan: true }), over(plate([[-4, 13.8], [4, 13.2], [15, 8], [15, 5.6], [2, 10]], 5.4, cream, { bevel: 0.8, fan: true }), 3)), {}), 8));
        out.push(move(along([[-2, 5.6, 4, 0], [12, 5, 4.4, -1.6], [28, 4.6, 3.6, -4], [37, 3.4, 2.6, -5]], 14, 8, deepRed), { at: [0, -9.4, 0] }), over(move(along([[37, 6.7, 6.2, 0], [43, 5, 4.6, -0.6], [45.4, 2, 2, -1]], 16, 5, ink), { at: [0, -9.6, 0] }), 4));
        const loop = (x, ry, rz, y, t = 0) => over(tube(Array.from({ length: 19 }, (_, i) => { const a = i / 18 * tau; return [x + Math.sin(a) * t, y + Math.sin(a) * ry, Math.cos(a) * rz]; }), 1.25, 7, cord), 10);
        out.push(loop(28, 8.8, 7.6, -7.6, 1), loop(-5, 13, 11.4, 0, 2.4));
        for (let i = 0; i < 5; i++) out.push(over(move(flame(20 - 2 * i, 8, i + 1), { at: [2 - i * 2.4, 12 + i * 0.8, (i % 3 - 1) * 3], turn: [0, (i % 3 - 1) * 0.4, -0.85 + i * 0.13] }), 5));
        return join(...out);
      },
      tail: () => join(over(ball(6, gold, 14, 9), 2), ...Array.from({ length: 12 }, (_, i) => { const q = i % 3 - 1, r = Math.floor(i / 3); return move(flame(50 - r * 6 + 6 * Math.sin(i * 2), 13 - r, i + 6), { at: [-2, -1 - r * 1.5, q * 4], turn: [0, q * 0.3, 0.5 + r * 0.28 + 0.05 * q] }); })),
    };
  },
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

// only: the poses to draw, to look at a change without waiting for the whole sheet (?year-horse&poses=stand,run2).
export function bake(kind, small, only) {
  const C = small ? SMALL : cellOf(kind), names = small ? MINI : POSES[kind], rows = small ? 1 : 2, out = document.createElement('canvas'), big = document.createElement('canvas');
  out.width = C.w * C.cols; out.height = C.h * Math.ceil(names.length / C.cols) * rows; big.width = C.w * OVER; big.height = C.h * OVER;
  const c = big.getContext('2d'), o = out.getContext('2d'), k = C.w / (C.x1 - C.x0) * OVER; c.lineJoin = c.lineCap = 'round'; o.imageSmoothingQuality = 'high';
  for (let lit = 0; lit < rows; lit++) names.forEach(([name, pose], n) => {
    if (only && !only.includes(name)) return;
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
  const name = 'year-' + kind + (small ? '-small' : ''); const asked = new URLSearchParams(location.search); if (location.search && !asked.has(name)) continue;
  const sheet = bake(kind, small, asked.get('poses')?.split(',')), link = document.createElement('a');
  link.download = name + '.webp'; link.textContent = 'Save ' + link.download; link.href = sheet.toDataURL('image/webp', 0.88);
  document.getElementById('sheets').append(link, sheet);
}
export { sec, along, leg, quad, stick, hoof, bulbs }; // festive-bake.js builds on them
