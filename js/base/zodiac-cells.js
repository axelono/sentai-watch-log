// The sheets of New Year animals (assets/references/zodiac-bake.js paints them, zodiac.js reads them): the size of a cell,
// what part of the animal's world it shows, and the poses in it, in order. A pose turns joints: hips and knees in radians,
// forward is positive.
export const OVER = 3;
export const BIG = { w: 300, h: 270, x0: -110, x1: 115, y1: 192, cols: 5 }; // y1: the top of the cell; its foot is below the ground
export const SMALL = { w: 128, h: 104, x0: -52, x1: 58, y1: 82, cols: 6 };
export const footOf = C => (C.h * (C.x1 - C.x0) / C.w - C.y1) / (C.h * (C.x1 - C.x0) / C.w); // how much of a cell is under the feet
const run = [
  { y: 6, pitch: 0.1, nf: [0.95, -0.35], ff: [0.7, -0.6], nb: [-0.85, -0.3], fb: [-1.05, -0.35], neck: -0.12, tail: -0.3 },
  { y: 2, pitch: 0.02, nf: [0.45, -0.1], ff: [0.95, -0.15], nb: [-0.35, -0.9], fb: [-0.6, -0.9], neck: -0.02, tail: -0.1 },
  { y: -4, pitch: -0.05, nf: [-0.35, -0.2], ff: [0.25, -0.1], nb: [0.5, -0.95], fb: [0.2, -1.1], neck: 0.08, tail: 0.12 },
  { y: 3, pitch: -0.1, nf: [-0.7, -1], ff: [-0.5, -1.2], nb: [0.85, -0.5], fb: [0.65, -0.6], neck: 0.12, tail: 0.1 },
  { y: -2, pitch: 0.02, nf: [0.4, -1.4], ff: [0.1, -1.5], nb: [0.2, -0.2], fb: [0.45, -0.3], neck: 0.02, tail: -0.1 },
];
const still = { stand: {}, look: { face: 0.55, neck: 0.1 }, crouch: { y: -13, pitch: 0.12, nf: [0.6, -1.15], ff: [0.5, -1.05], nb: [0.75, -1.35], fb: [0.65, -1.3], neck: -0.2 }, leap: { y: 8, pitch: 0.24, nf: [1.05, -0.5], ff: [0.85, -0.75], nb: [-1, -0.25], fb: [-1.2, -0.2], neck: -0.1, tail: -0.4 }, land: { y: -10, pitch: -0.16, nf: [0.5, -0.75], ff: [0.65, -0.95], nb: [0.45, -1.1], fb: [0.65, -1.2], neck: -0.35 }, butt: { y: -3, pitch: -0.12, nf: [0.1, -0.1], ff: [0.3, -0.4], nb: [-0.35, -0.05], fb: [-0.15, -0.2], neck: -0.75, head: -0.35 } };
const poses = (...names) => names.map(n => [n, still[n]]);
export const POSES = {
  sheep: [...poses('stand', 'look', 'crouch', 'leap', 'land', 'butt'), ...run.map((p, i) => ['run' + i, p])],
  monkey: [...poses('stand', 'look', 'crouch', 'leap', 'land', 'butt'), ...run.map((p, i) => ['run' + i, p])],
  horse: [...poses('stand', 'look'), ['rear', { y: 12, pitch: 0.5, nf: [1.1, -1.5], ff: [0.8, -1.2], nb: [-0.42, -0.12], fb: [-0.3, -0.3], neck: 0.1, tail: 0.3 }], ...run.map((p, i) => ['run' + i, p])],
};
const step = i => { const a = i * Math.PI / 2, s = q => 0.42 * Math.sin(a + q), k = q => -Math.max(0, 0.75 * Math.cos(a + q)); return { y: Math.abs(Math.sin(a)) * -1.2, nf: [s(0), k(0)], fb: [s(0.4), k(0.4)], ff: [s(Math.PI), k(Math.PI)], nb: [s(Math.PI + 0.4), k(Math.PI + 0.4)] }; };
export const MINI = [...[0, 1, 2, 3].map(i => ['walk' + i, step(i)]), ['stand', {}], ['look', { yaw: 0.95, face: 0.25 }], ['graze', { neck: -1, head: 0.15 }], ['leap', { y: 4, pitch: 0.22, nf: [1.1, -0.5], ff: [0.8, -0.7], nb: [-1.05, -0.2], fb: [-1.2, -0.1] }], ['land', { y: -2, pitch: -0.18, nf: [0.6, -0.4], ff: [0.8, -0.6], nb: [-0.4, -0.7], fb: [-0.6, -0.8] }],
  ['sleep', { y: -21, nf: [1.5, -2.9], ff: [1.5, -2.9], nb: [1.45, -2.9], fb: [1.45, -2.9], neck: -0.55, head: 0.1, shut: true }]];
