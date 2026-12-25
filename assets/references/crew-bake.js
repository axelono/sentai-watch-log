// Draws the sheets that js/base/props.js shows, from the kit's models: the crew in three kinds of overalls
// (assets/base/crew-<name>.webp) and the experts, the five heroes and the mascot (assets/base/team.webp). Open
// crew-bake.html in a window at least 1000 px on its short side (the kit models more finely on a big window) and save each
// sheet; SHEET and TEAM in js/base/props.js are the order of the cells.
import { CREWS } from '../../js/base/looks.js';
import { SHEET, TEAM, COLS, COUPLE, COUPLE_COLS } from '../../js/base/props.js';

const { canvas: K } = window.SentaiKeyTurnKit, { noise, light, deep, rig } = K, M = K.model;
const CELL = { w: 150, h: 184, x: 95, lo: -12, hi: 222 }, B = Math.PI / 2, OVER = 3;
const P = { pos: [0, 100, -2600], f: 2600, near: 60, view: p => [p[0], p[1] - 100, p[2] + 2600], screen: v => [2600 * v[0] / v[2], -2600 * v[1] / v[2]] };
P.proj = p => { const v = P.view(p); return [...P.screen(v), v[2]]; };
const { sym, cycle, poses } = rig;
const POSES = {
  stand: poses.stand,
  look: { ...poses.stand, head: [-0.35, 0, 0], armL: [0.1, 0, 0.16] },
  board: { ...poses.stand, armL: [0.55, 0, 0.1], foreL: [1.35, -0.4, 0], armR: [0.75, 0, -0.1], foreR: [1.1, 0.4, 0], head: [0.3, 0, 0] },
  type0: { ...poses.stand, armL: [0.9, 0, 0.12], foreL: [0.75, -0.15, 0], armR: [0.75, 0, -0.12], foreR: [1.0, 0.15, 0], head: [0.12, 0, 0] },
  type1: { ...poses.stand, armL: [0.7, 0, 0.12], foreL: [1.05, -0.15, 0], armR: [0.95, 0, -0.12], foreR: [0.7, 0.15, 0], head: [0.05, 0.12, 0] },
  weld: { ...poses.kneel, armL: [1.15, 0, 0.1], foreL: [0.35, 0, 0], armR: [1.0, 0, -0.1], foreR: [0.5, 0, 0], head: [0.25, 0, 0] },
  reach: { ...poses.stand, armL: [2.5, 0, 0.1], foreL: [0.3, 0, 0], armR: [2.2, 0, -0.1], foreR: [0.5, 0, 0], head: [-0.4, 0, 0] },
  wave0: { ...poses.stand, armL: [0.3, 0, 2.5], foreL: [0.1, 0, 0.35] },
  wave1: { ...poses.stand, armL: [0.3, 0, 2.7], foreL: [0.1, 0, -0.35] },
  sit: { ...poses.stand, root: [0, -34, 0], legL: [1.5, 0, 0.08], legR: [1.5, 0, -0.08], shinL: [-1.4, 0, 0], shinR: [-1.4, 0, 0], armL: [0.95, 0, 0.1], foreL: [0.6, 0, 0], armR: [0.95, 0, -0.1], foreR: [0.6, 0, 0] },
  salute: { ...poses.stand, armR: [1.5, 0, -1.1], foreR: [2.2, 0, 0], head: [0, 0, 0] },
  cheer: poses.victory,
};
const STEPS = 8;
for (let i = 0; i < STEPS; i++) { const q = cycle('walk', i / STEPS); const deepStep = { ...q }; for (const b of ['legL', 'legR']) deepStep[b] = [q[b][0] * 1.35, 0, q[b][2]]; POSES['walk' + i] = deepStep; }

const SKINS = ['#e0ab86', '#c68a62', '#f0c6a2', '#8d5a3c'], HAIRS = ['#2a1c14', '#1a1416', '#4a2c1a', '#6a5a4a'];

function hat(col) {
  const m = M.mats.paint(col), rim = M.mats.paint(deep(col, 0.15));
  return M.join(M.move(M.loft([{ y: 17.5, rx: 11, rz: 12.6 }, { y: 21, rx: 11.6, rz: 13.2 }, { y: 27, rx: 9.6, rz: 11 }, { y: 31, rx: 5, rz: 5.8 }, { y: 32, rx: 0.4, rz: 0.4 }]).mesh(16, 6, m), {}),
    M.move(M.loft([{ y: 17, rx: 13, rz: 16, z: -1.6 }, { y: 18.6, rx: 13.2, rz: 16.2, z: -1.6 }]).mesh(16, 1, rim), {}),
    M.over(M.move(M.block(3.4, 1.8, 22, rim, { bevel: 0.7 }), { at: [0, 30, 0] }), 4));
}
const people = new Map();
function person(era, i, kind) {
  const key = era.suits[0] + era.hat + i + kind;
  if (!people.has(key)) {
    const suit = era.suits[i % 3], skin = SKINS[(i * 5 + 1) % 4], hair = HAIRS[(i * 3) % 4], officer = kind === 'o';
    const look = officer ? { jacket: era.trim, trousers: '#20242e', shirt: '#f4efe0', tie: '#1b1d24', cap: era.trim, peak: '#14161c', skin: SKINS[0], hair: HAIRS[0] }
      : { jacket: suit, trousers: suit, shirt: light(suit, 0.45), tie: light(suit, 0.45), lapel: deep(suit, 0.2), shoe: '#2a2420', skin, hair };
    people.set(key, M.figure('person', { tall: 0.95 + 0.08 * noise(i * 7 + 2), drop: officer ? ['badge'] : ['badge', 'cap'], look, L: M.lamps(era.lights), add: officer ? {} : { head: hat(kind === 'x' ? '#39424c' : era.hat) } }));
  }
  return people.get(key);
}
export function bake(name) {
  const era = CREWS[name], big = document.createElement('canvas'), out = document.createElement('canvas');
  out.width = CELL.w * COLS; out.height = CELL.h * Math.ceil(SHEET.length / COLS); big.width = CELL.w * OVER; big.height = CELL.h * OVER;
  const c = big.getContext('2d'), o = out.getContext('2d'), k = CELL.w / (2 * CELL.x) * OVER;
  o.imageSmoothingQuality = 'high'; c.lineJoin = 'round';
  SHEET.forEach((id, n) => {
    const kind = id[0], i = kind === 'w' ? +id[1] : kind === 'x' ? 1 : 3, back = id.endsWith('b'), pose = id.slice(kind === 'w' ? 2 : 1).replace(/b$/, '');
    const yaw = back ? Math.PI - 0.12 : /^walk|^sit/.test(pose) || kind === 'x' ? B * 0.86 : pose.startsWith('type') ? 0.5 : 0.35;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, big.width, big.height);
    c.setTransform(k, 0, 0, k, CELL.x * k, (CELL.hi - 100) * k);
    person(era, i, kind).draw(c, P, { x: 0, y: 0, z: 0, yaw, scale: 1 }, POSES[pose], 0);
    o.drawImage(big, n % COLS * CELL.w, Math.floor(n / COLS) * CELL.h, CELL.w, CELL.h);
  });
  return out;
}

// ---------- the team ----------
// Cells of TEAM: who + pose. e the robotics engineer, s the scientist, d the driver, c the flight commander, x the welder
// (all people); r0 to r4 the five heroes; m1 to m3 the mascot, which is rebuilt with the hangar.
Object.assign(POSES, {
  arms: { ...poses.stand, armL: [0.62, 0, 0.1], foreL: [1.5, 0.95, 0], armR: [0.62, 0, -0.1], foreR: [1.6, -0.95, 0] },
  work0: { ...poses.stand, chest: [0.12, 0, 0], armL: [0.95, 0, 0.1], foreL: [0.6, -0.2, 0], armR: [1.35, 0, -0.1], foreR: [0.5, 0.2, 0], head: [0.3, 0, 0] },
  work1: { ...poses.stand, chest: [0.16, 0.06, 0], armL: [0.95, 0, 0.1], foreL: [0.7, -0.2, 0], armR: [0.95, 0, -0.1], foreR: [1.0, 0.2, 0], head: [0.34, 0, 0] },
  direct: { ...poses.stand, armR: [2.1, 0, -0.55], foreR: [0.15, 0, 0], armL: [0.2, 0, 0.5], foreL: [1.7, -0.7, 0], head: [-0.2, -0.25, 0] },
  proud: { ...poses.stand, armL: [0.1, 0, 0.75], foreL: [1.5, 1.35, 0], armR: [0.1, 0, -0.75], foreR: [1.5, -1.35, 0], legL: [0, 0, 0.14], legR: [0, 0, -0.14], head: [-0.08, 0, 0] },
});
const L0 = { sun: { dir: [-0.5, 0.8, -0.55], col: '#fff2dc', power: 0.98 }, sky: '#cfd6e2', ground: '#4a3c30', amb: 0.46, rim: '#fff0cc' };
const paint = c => M.mats.paint(c), sheetOf = c => M.mats.cloth(c, { two: true }), metal = c => M.mats.metal(c), dark = M.mats.plastic('#23262c');
const lens = (r, col, y, z, x = 0) => M.move(M.join(M.lathe([[r * 1.25, 0], [r * 1.3, 2], [r, 3]], 18, metal('#aeb6bf')), M.lathe([[r, 2.4], [r * 0.7, 3.4], [0, 4]], 18, M.mats.glow(col))), { at: [x, y, z], turn: [-B, 0, 0] });
const HEADS = {
  e: () => M.join(M.move(M.ball(7, M.mats.plastic('#5a2f1c'), 12, 8), { at: [0, 25, 7] }), M.loft([{ y: 17.4, rx: 10.4, rz: 12 }, { y: 20.4, rx: 10.2, rz: 11.8 }]).mesh(16, 1, dark, { caps: false }), ...[-1, 1].map(s => lens(3.4, '#ffd25a', 19.5, -10.4, s * 4.6))),
  s: () => M.join(...Array.from({ length: 13 }, (_, i) => { const a = i * 2.4, r = 7.5 + 2 * noise(i); return M.move(M.ball(4.4 + 1.6 * noise(i + 4), M.mats.matte('#eceae4'), 9, 6), { at: [Math.sin(a) * r, 19 + 6 * noise(i + 9), Math.abs(Math.cos(a)) * r * 0.9 + 1] }); }),
    ...[-1, 1].map(s => M.move(M.lathe([[3.2, 0], [3.9, 0.8], [3.2, 1.4]], 14, dark), { at: [s * 4.1, 13.2, -9.6], turn: [-B, 0, 0] })), M.move(M.block(2.4, 0.9, 0.9, dark), { at: [0, 13.2, -10.6] })),
  d: () => M.join(M.loft([{ y: -1, rx: 9.6, rz: 11 }, { y: 3, rx: 12.6, rz: 14 }, { y: 12, rx: 14, rz: 15.6 }, { y: 20, rx: 13, rz: 14.6 }, { y: 26, rx: 8.6, rz: 9.6 }, { y: 29, rx: 0.4, rz: 0.4 }]).mesh(20, 10, paint('#f3f1ea')),
    M.over(M.loft([{ y: 8, rx: 14.3, rz: 16 }, { y: 16.5, rx: 13.9, rz: 15.6 }]).mesh(24, 2, (u) => u > 0.27 && u < 0.73 ? null : M.mats.visor ? M.mats.visor('#141c2c') : paint('#141c2c'), { caps: false }), 5),
    M.over(M.move(M.block(5, 3, 27, paint('#e0392e'), { bevel: 1 }), { at: [0, 26, 0] }), 6)),
};
const LOOK = {
  e: { jacket: '#f0a326', trousers: '#f0a326', shirt: '#2b4f7a', tie: '#2b4f7a', lapel: '#c67d10', shoe: '#3a2a20', skin: SKINS[1], hair: '#5a2f1c' },
  s: { jacket: '#f7f7f4', trousers: '#3b4658', shirt: '#9fd0e4', tie: '#b8322b', lapel: '#dfe3e6', shoe: '#1c1d22', skin: SKINS[0], hair: '#eceae4' },
  d: { jacket: '#d8342c', trousers: '#d8342c', shirt: '#f4f1ea', tie: '#f4f1ea', lapel: '#f4f1ea', shoe: '#f4f1ea', skin: SKINS[2], hair: HAIRS[1] },
  c: { jacket: '#f6f3ea', trousers: '#f6f3ea', shirt: '#f6f3ea', tie: '#1b1d24', lapel: '#d9a93a', cap: '#f6f3ea', peak: '#14161c', shoe: '#14161c', skin: SKINS[3], hair: HAIRS[1] },
  x: { jacket: '#5a4a3c', trousers: '#46505a', shirt: '#c98a3a', tie: '#c98a3a', lapel: '#46392e', shoe: '#2a2420', skin: SKINS[0], hair: HAIRS[0] },
};
const HERO = [['#d9302a', '#f6f1e6', '#f2c230'], ['#2456c4', '#f6f1e6', '#f2c230'], ['#f1b61c', '#f6f1e6', '#e8e4da'], ['#1f9a56', '#f6f1e6', '#f2c230'], ['#ec7fa9', '#f6f1e6', '#f2c230']];
const crewOf = new Map();
function member(k) {
  if (!crewOf.has(k)) {
    const L = M.lamps(L0), add = {};
    if (HEADS[k]) add.head = HEADS[k]();
    if (k === 'x') add.head = hat('#39424c');
    // the long coat, the tool belt and the cape hang from the hips and the chest
    if (k === 's') add.hips = M.over(M.loft([{ y: 14, rx: 16.4, rz: 12.4, n: 2.5 }, { y: 0, rx: 20, rz: 15.4, n: 2.5 }, { y: -36, rx: 23, rz: 18.6, n: 2.5 }]).mesh(18, 5, 'jacket', { caps: false }), 14);
    if (k === 'e') add.hips = M.join(M.loft([{ y: 8, rx: 16.4, rz: 11.6, n: 2.6 }, { y: 14, rx: 15.8, rz: 11.2, n: 2.6 }]).mesh(16, 1, M.mats.plastic('#6a3f22')), ...[-1, 1].map(s => M.move(M.block(7, 10, 5, M.mats.plastic('#7a4a28'), { bevel: 1 }), { at: [s * 14.4, 1, -4], turn: [0, s * -0.7, 0] })));
    if (k === 'e') add.handR = M.move(M.join(M.block(3, 17, 2.4, metal('#c2cad2'), { bevel: 0.6 }), M.move(M.block(8, 4, 2.8, metal('#c2cad2'), { bevel: 0.8 }), { at: [0, 16, 0] })), { at: [0, -7, -3], turn: [-1.3, 0, 0] });
    if (k === 'c') { const cape = (z, m) => M.surface((u, v) => { const a = (u - 0.5) * (1.7 + v * 0.5), r = 13 + 15 * v; return [Math.sin(a) * r * 1.6, 37 - 104 * v, z + Math.cos(a) * r * 0.75 + 1.4 * Math.sin(u * 17) * v]; }, 12, 7, m); add.chest = M.join(cape(2.4, sheetOf('#1f3f86')), cape(0, sheetOf('#c62f34')), ...[-1, 1].map(s => M.move(M.block(11, 3, 10, metal('#e8b83a'), { bevel: 1.2 }), { at: [s * 19, 38, 0], turn: [0, 0, s * -0.25] }))); }
    crewOf.set(k, k[0] === 'r' ? (() => { const [suit, trim, gold] = HERO[+k[1]]; return M.figure('ranger', { tall: [1.02, 1.0, 0.97, 1.03, 0.95][+k[1]], look: { suit, trim, accent: gold, glove: trim, boot: trim }, L,
      add: { chest: M.join(M.loft([{ y: 39, rx: 11.4, rz: 10.2 }, { y: 45.5, rx: 9.6, rz: 9 }]).mesh(16, 2, paint(gold)), M.surface((u, v) => [(u - 0.5) * (9 + 9 * v) + 8 + 12 * v, 42 - 40 * v, 10 + 9 * v + 2 * Math.sin(u * 6 + v * 5)], 4, 7, sheetOf(gold))) } }); })()
      : M.figure('person', { tall: { e: 0.96, s: 0.98, d: 0.99, c: 1.03, x: 1 }[k], drop: k === 'c' ? ['belt'] : ['badge', 'cap'], look: LOOK[k], L, add }));
  }
  return crewOf.get(k);
}
// The mascot: an oil drum, a car's headlight for an eye and a traffic cone for a hat. The shape stays the same when it is
// rebuilt (1 scraps, 2 factory shell, 3 hero armour), so it is always the same little robot.
const TONES = {
  1: { drum: '#5f8154', band: '#8d9298', pot: '#8f959b', cone: '#f0742a', arm: '#3a3d42', hand: '#b98a4a', boot: '#7a5232', eye: '#ffe08a', leg: '#8d9298' },
  2: { drum: '#f3f5f4', band: '#2f6fd0', pot: '#dfe6ec', cone: '#ff7a2e', arm: '#5b6876', hand: '#2f6fd0', boot: '#2f6fd0', eye: '#7ff0ff', leg: '#aab4be' },
  3: { drum: '#db2f2b', band: '#f0bb3a', pot: '#f7f3ea', cone: '#f0bb3a', arm: '#f7f3ea', hand: '#f0bb3a', boot: '#f0bb3a', eye: '#fff0a0', leg: '#f7f3ea' },
};
const MPOSE = {
  stand: {}, look: { head: [-0.2, 0.3] }, wave0: { armR: [0.1, 2.5] }, wave1: { armR: [0.1, 2.05] }, cheer: { armL: [0.1, 2.4], armR: [0.1, 2.4], up: 5 }, salute: { armR: [1.4, 1.5] },
  walk0: { leg: 0.5, armL: [-0.5, 0.25], armR: [0.5, 0.25] }, walk1: { up: 4, armL: [0, 0.25], armR: [0, 0.25] }, walk2: { leg: -0.5, armL: [0.5, 0.25], armR: [-0.5, 0.25] }, walk3: { up: 4, armL: [0, 0.25], armR: [0, 0.25] },
};
function mascot(v, pose = 'stand', built = 5) {
  const T = TONES[v], q = MPOSE[pose] || {}, up = q.up || 0, body = paint(T.drum), band = v === 1 ? metal(T.band) : paint(T.band), out = [], y0 = 33 + up;
  const at = (m, o) => out.push(M.move(m, o));
  // the drum: ribs, a dial, and what each rebuild bolts onto it
  at(M.lathe([[0, 0], [24, 0], [27, 3], [27.5, 26], [27, 50], [23, 55], [0, 55]], 24, body), { at: [0, y0, 0] });
  for (const y of [9, 45]) at(M.over(M.lathe([[27.4, -2.4], [29.6, -1], [29.6, 1.4], [27.4, 2.8]], 24, band), 2), { at: [0, y0 + y, 0] });
  if (v === 1) { at(M.over(M.block(17, 15, 2.4, paint('#b8412e'), { bevel: 0.8, sides: { front: { m: paint('#b8412e'), d: M.details.rivets([[0.12, 0.12], [0.88, 0.12], [0.88, 0.88], [0.12, 0.88]]) } } }), 4), { at: [-10, y0 + 20, -26.4], turn: [0, 0.4, 0.1] }); at(M.over(lens(5, '#ffcf6a', 0, 0), 4), { at: [11, y0 + 28, -23.6], turn: [0, -0.42, 0] }); }
  if (v === 2) { at(M.over(M.block(24, 20, 3, paint('#22314a'), { bevel: 1.4 }), 4), { at: [0, y0 + 17, -27.6] }); at(M.over(M.block(16, 4, 1.6, M.mats.glow('#7ff0ff'), { bevel: 0.6 }), 5), { at: [0, y0 + 29, -29.6] }); at(M.over(M.block(10, 3, 1.6, M.mats.glow('#ffcb42'), { bevel: 0.6 }), 5), { at: [-3, y0 + 22, -29.6] }); }
  if (v === 3) {
    at(M.over(M.plate([[-20, 16], [0, 0], [20, 16], [13, 18], [0, 8], [-13, 18]], 4, metal('#f2c445'), { bevel: 1, fan: true }), 5), { at: [0, y0 + 22, -30] }); at(M.over(M.ball(4.4, M.mats.glow('#7ff0ff'), 12, 8), 6), { at: [0, y0 + 22, -29] });
    for (const s of [-1, 1]) at(M.over(M.ball(12.5, metal('#f2c445'), 14, 9), 2), { at: [s * 29, y0 + 47, 0], });
    // a scarf, streaming to one side
    at(M.over(M.lathe([[22, 0], [25.5, 3], [24, 7], [20, 9]], 22, paint('#2456c4')), 5), { at: [0, y0 + 51, 0] }); at(M.surface((u, w) => [16 + 40 * w, 54 - 26 * w + (u - 0.5) * (9 + 12 * w), 20 + 8 * w + 3 * Math.sin(w * 7 + u)], 4, 8, sheetOf('#2456c4')), { at: [0, y0, 0] });
  }
  if (built >= 5) for (const s of [-1, 1]) { const a = (q.leg || 0) * s; at(M.join(M.move(M.lathe([[7, -24], [7.6, -22], [7, -20], [7.6, -14], [7, -12], [7.6, -6], [7, 2]], 12, M.mats.metal(T.leg)), {}), M.move(M.block(21, 11, 30, v === 1 ? M.mats.matte(T.boot) : paint(T.boot), { bevel: 4 }), { at: [0, -34, -4] })), { at: [s * 13, y0 + 1, 0], turn: [a, 0, 0] }); }
  const arm = (s, [x, z]) => { const hand = v === 1 && s < 0 ? M.join(M.move(M.block(7, 9, 5, metal('#b9c0c8'), { bevel: 1 }), { at: [0, -9, 0] }), ...[-1, 1].map(k => M.move(M.block(4, 11, 5, metal('#b9c0c8'), { bevel: 1 }), { at: [k * 5.4, -18, 0], turn: [0, 0, k * -0.12] }))) : M.move(M.ball(8.4, v === 1 ? M.mats.matte(T.hand) : paint(T.hand), 14, 9), { at: [0, -8, 0] });
    at(M.join(M.ball(7.6, metal('#9aa3ac'), 12, 8), M.move(M.lathe([[5, -30], [6, -27], [5, -24], [6, -18], [5, -15], [6, -9], [5, 0]], 12, v === 1 ? M.mats.plastic(T.arm) : paint(T.arm)), {}), M.move(hand, { at: [0, -28, 0] })), { at: [s * 30, y0 + 43, 0], turn: [x, 0, s * z] }); };
  if (built >= 2) arm(-1, q.armL || [0.06, 0.24]); if (built >= 3) arm(1, q.armR || [0.06, 0.24]);
  if (built >= 4) {
    const [hx = 0, hy = 0] = q.head || [], bits = [], add = (m, o = {}) => bits.push(M.move(m, o)), lit = built >= 5 && !(pose === 'off');
    add(M.lathe([[0, 0], [20, 0], [22.4, 4], [22, 17], [17, 27], [8, 32], [0, 33]], 24, v === 1 ? metal(T.pot) : paint(T.pot)));
    add(M.join(M.lathe([[14, 0], [16.4, 1.6], [16, 6], [12.6, 7]], 22, v === 3 ? metal('#f2c445') : metal('#c5ccd3')), M.lathe([[12.8, 5], [9, 7.4], [0, 8.6]], 22, lit ? M.mats.glow(T.eye) : M.mats.glass('#39424c', { alpha: 1 }))), { at: [0, 15, -17], turn: [-B, 0, 0] });
    for (const s of [-1, 1]) add(M.lathe([[6, 0], [6, 3], [3.6, 5], [0, 5]], 14, band), { at: [s * 21, 13, 0], turn: [0, 0, s * -B] });
    if (built >= 5) { add(M.over(M.join(M.move(M.block(34, 3, 34, paint(T.cone), { bevel: 1.4 }), {}), M.lathe([[14, 3], [10.8, 13]], 18, paint(T.cone)), M.lathe([[10.8, 13], [8, 21]], 18, paint(v === 3 ? '#db2f2b' : '#fbf6ea')), M.lathe([[8, 21], [3, 35], [2, 37], [0, 37]], 18, paint(T.cone))), 3), { at: [0, 30, 1], turn: [v === 1 ? -0.1 : 0, 0, v === 1 ? 0.16 : 0] }); if (v === 3) for (const s of [-1, 1]) add(M.over(M.plate([[0, 0], [24, 24], [22, 5], [10, -9]].map(([x, y]) => [s * x, y]), 4, metal('#f2c445'), { bevel: 1, fan: true }), 4), { at: [s * 17, 20, -4] }); }
    if (v === 2) { add(M.tube([[-15, 28, 4], [-21, 52, 6]], 1.3, 6, metal('#aab4be'))); add(M.ball(3.6, M.mats.glow('#ff5a4a'), 10, 7), { at: [-21, 54, 6] }); }
    at(M.join(...bits), { at: [0, y0 + 56, 0], turn: [hx, hy, 0] });
  }
  return M.join(...out);
}
export function bakeTeam() {
  const big = document.createElement('canvas'), out = document.createElement('canvas'), L = M.lamps(L0);
  out.width = CELL.w * COLS; out.height = CELL.h * Math.ceil(TEAM.length / COLS); big.width = CELL.w * OVER; big.height = CELL.h * OVER;
  const c = big.getContext('2d'), o = out.getContext('2d'), k = CELL.w / (2 * CELL.x) * OVER;
  o.imageSmoothingQuality = 'high'; c.lineJoin = c.lineCap = 'round';
  TEAM.forEach((id, n) => {
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, big.width, big.height); c.setTransform(k, 0, 0, k, CELL.x * k, (CELL.hi - 100) * k);
    if (id[0] === 'm') {
      const pose = id.slice(2), part = /^part(\d)/.exec(pose);
      M.draw(c, P, mascot(+id[1], pose, part ? +part[1] : 5), { at: [0, part ? -33 : 0, 0], turn: [part && part[1] === '1' ? 0 : 0, pose.startsWith('walk') ? B * 0.8 : 0.34, 0], scale: 1.12 }, L, { seam: 0.8 });
    } else { const who = id[0] === 'r' ? id.slice(0, 2) : id[0], pose = id.slice(who.length); member(who).draw(c, P, { x: 0, y: 0, z: 0, yaw: pose.startsWith('work') ? 0.75 : pose.startsWith('type') ? 0.5 : 0.28, scale: 1 }, POSES[pose], 0); }
    o.drawImage(big, n % COLS * CELL.w, Math.floor(n / COLS) * CELL.h, CELL.w, CELL.h);
  });
  return out;
}
// The couple under the mistletoe (js/base/festive.js): two of the crew off duty, helmets left behind, in one picture.
const HUG = {
  left: { ...poses.stand, chest: [-0.12, 0, 0], armL: [0.5, 0, 0.3], foreL: [0.95, -0.7, 0], armR: [0.35, 0, -0.35], foreR: [1.05, 0.8, 0], head: [-0.12, 0, 0.1] },
  right: { ...poses.stand, chest: [-0.1, 0, 0], armL: [1.5, 0, 0.45], foreL: [0.85, -0.9, 0], armR: [1.6, 0, -0.45], foreR: [0.7, 0.9, 0], head: [0.22, 0, 0.1], shinR: [-1.15, 0, 0], legR: [0.12, 0, -0.04] },
};
// The same two on their own as well, for walking there and away (js/base/events.js): COUPLE in props.js is the order.
const SOLO = { ...Object.fromEntries(Object.keys(POSES).filter(k => /^walk\d$/.test(k)).map(k => [k, POSES[k]])), stand: poses.stand, lean: { ...poses.stand, chest: [-0.2, 0, 0], head: [-0.1, 0, 0], armL: [-0.35, 0, 0.12], armR: [-0.35, 0, -0.12] }, shy: { ...poses.stand, armR: [2.5, 0, -0.5], foreR: [1.7, 0, 0], head: [0.16, 0, 0.12] } };
export function bakeCouple() {
  const out = document.createElement('canvas'), big = document.createElement('canvas'), W = 220, H = 184, k = W / 280;
  out.width = W * COUPLE_COLS; out.height = H * Math.ceil(COUPLE.length / COUPLE_COLS); big.width = W * OVER; big.height = H * OVER;
  const c = big.getContext('2d'), L = M.lamps(CREWS.showa.lights), hairCol = '#6b2f1c', hair = M.mats.paint(hairCol);
  const long = M.join(M.move(M.loft([{ y: -20, rx: 5, rz: 3, z: 11 }, { y: -8, rx: 10, rz: 5, z: 10.5 }, { y: 8, rx: 11.6, rz: 7, z: 7.5 }, { y: 19, rx: 9, rz: 7, z: 4 }]).mesh(16, 8, hair), {}));
  const look = (suit, skin, h) => ({ jacket: suit, trousers: suit, shirt: light(suit, 0.45), tie: light(suit, 0.45), lapel: deep(suit, 0.2), shoe: '#2a2420', skin, hair: h });
  const one = M.figure('person', { tall: 1.03, drop: ['badge', 'cap'], look: look('#d8642a', '#c68a62', '#1a1416'), L });
  const two = M.figure('person', { tall: 0.96, drop: ['badge', 'cap'], look: look('#d9b878', '#f0c6a2', hairCol), L, add: { head: long } });
  const o = out.getContext('2d'); o.imageSmoothingQuality = 'high'; c.lineJoin = 'round';
  COUPLE.forEach((id, n) => {
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, big.width, big.height); c.setTransform(k * OVER, 0, 0, k * OVER, big.width / 2, (CELL.hi - 100) * k * OVER);
    if (id === 'kiss') { one.draw(c, P, { x: -GAP, y: 0, z: 0, yaw: -B * 0.9, scale: 1 }, HUG.left, 0); two.draw(c, P, { x: GAP, y: 0, z: -6, yaw: B * 0.9, scale: 1 }, HUG.right, 0); }
    else { const first = id[0] === 'a', pose = id.slice(1), turn = pose === 'shy' ? 0.25 : 0.9; (first ? one : two).draw(c, P, { x: 0, y: 0, z: 0, yaw: (first ? -B : B) * turn, scale: 1 }, SOLO[pose], 0); }
    o.drawImage(big, n % COUPLE_COLS * W, Math.floor(n / COUPLE_COLS) * H, W, H);
  });
  return out;
}
const GAP = 15.5;
if (document.getElementById('sheets')) for (const name of [...Object.keys(CREWS), 'team', 'couple'].filter(n => !location.search || location.search === '?' + n)) { // ?team or ?couple bakes that one alone
  const sheet = name === 'team' ? bakeTeam() : name === 'couple' ? bakeCouple() : bake(name), link = document.createElement('a');
  link.download = name === 'team' || name === 'couple' ? name + '.webp' : 'crew-' + name + '.webp'; link.textContent = 'Save ' + link.download; link.href = sheet.toDataURL('image/webp', 0.9);
  document.getElementById('sheets').append(link, sheet);
}
