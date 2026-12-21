// Draws the crew sheets that js/base/props.js shows (assets/base/crew-<era>.webp), from the kit's person model. Open
// crew-bake.html in a window at least 1000 px on its short side (the kit models more finely on a big window) and save each
// sheet; SHEET in js/base/props.js is the order of the cells.
import { ERAS } from '../../js/base/looks.js';
import { SHEET, COLS } from '../../js/base/props.js';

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
  const key = era.name + i + kind;
  if (!people.has(key)) {
    const suit = era.suits[i % 3], skin = SKINS[(i * 5 + 1) % 4], hair = HAIRS[(i * 3) % 4], officer = kind === 'o';
    const look = officer ? { jacket: era.trim, trousers: '#20242e', shirt: '#f4efe0', tie: '#1b1d24', cap: era.trim, peak: '#14161c', skin: SKINS[0], hair: HAIRS[0] }
      : { jacket: suit, trousers: suit, shirt: light(suit, 0.45), tie: light(suit, 0.45), lapel: deep(suit, 0.2), shoe: '#2a2420', skin, hair };
    people.set(key, M.figure('person', { tall: 0.95 + 0.08 * noise(i * 7 + 2), drop: officer ? ['badge'] : ['badge', 'cap'], look, L: M.lamps(era.lights), add: officer ? {} : { head: hat(kind === 'x' ? '#39424c' : era.hat) } }));
  }
  return people.get(key);
}
export function bake(name) {
  const era = ERAS[name], big = document.createElement('canvas'), out = document.createElement('canvas');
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
if (document.getElementById('sheets')) for (const name of Object.keys(ERAS)) {
  const sheet = bake(name), link = document.createElement('a');
  link.textContent = 'Save crew-' + name.toLowerCase() + '.webp'; link.download = 'crew-' + name.toLowerCase() + '.webp'; link.href = sheet.toDataURL('image/webp', 0.9);
  document.getElementById('sheets').append(link, sheet);
}
