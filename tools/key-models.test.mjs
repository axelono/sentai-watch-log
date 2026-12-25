// The shapes in keys/key-models.js: every face must wind counter-clockwise as seen from outside and carry a normal that
// points out, or it is drawn inside out or lit from behind.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import vm from 'node:vm';

const page = vm.createContext({ console, innerWidth: 412, innerHeight: 915, setTimeout,
  document: { createElement: () => ({ style: {}, getContext: () => null }) } });
page.window = page;
for (const file of ['key-turn-kit', 'key-models']) vm.runInContext(await readFile(new URL(`../keys/${file}.js`, import.meta.url), 'utf8'), page);
const { model } = page.SentaiKeyTurnKit.canvas, { vec } = model, m = model.mats.paint('#cc3322');

// The outward normal of a face from its corners alone (Newell's method, turned round for this handedness).
const wound = (M, f) => f.v.reduce((n, i, k) => vec.add(n, vec.cross(M.V[i], M.V[f.v[(k + 1) % f.v.length]]), -1), [0, 0, 0]);
const said = f => f.n ?? f.N.reduce((a, b) => vec.add(a, b));
const flipped = M => M.F.filter(f => { const n = wound(M, f); return Math.hypot(...n) > 1e-6 && vec.dot(n, said(f)) <= 0; }).length;
const inward = M => {
  const mid = M.V.reduce((a, v) => vec.add(a, v, 1 / M.V.length), [0, 0, 0]);
  return M.F.filter(f => vec.dot(wound(M, f), vec.sub(f.v.reduce((a, i) => vec.add(a, M.V[i], 1 / f.v.length), [0, 0, 0]), mid)) < -1e-6).length;
};
const cone = [{ y: 0, rx: 6, rz: 5 }, { y: 10, rx: 5, rz: 4 }];
const solids = {
  block: model.block(10, 20, 30, m, { bevel: 2 }), ball: model.ball(5, m), tube: model.tube([[0, 0, 0], [0, 10, 0], [5, 20, 0]], 3, 8, m),
  'turned cup': model.lathe([[3, 0], [5, 5], [2, 10]], 12, m), 'hard drum': model.lathe([[0, 0], [5, 0], [5, 10], [0, 10]], 12, m, { hard: true }),
  plate: model.plate([[-5, -5], [5, -5], [5, 5], [-5, 5]], 3, m, { bevel: 1 }), 'plate listed clockwise': model.plate([[-5, 5], [5, 5], [5, -5], [-5, -5]], 3, m, { bevel: 1 }),
  'loft upward': model.loft(cone).mesh(10, 3, m), 'loft downward': model.loft([...cone].reverse()).mesh(10, 3, m)
};
for (const [name, M] of Object.entries(solids)) test(`${name} faces outward`, () => {
  for (const [how, S] of [['as built', M], ['mirrored', model.mirror(M)], ['moved', model.move(M, { at: [3, 4, 5], turn: [0.4, 0.5, 0.6], scale: 2 })]]) {
    assert.equal(flipped(S), 0, `${how}: normals against their winding`);
    assert.equal(inward(S), 0, `${how}: faces pointing in`);
  }
});
for (const kind of ['ranger', 'person', 'mecha', 'brute']) test(`${kind} parts are lit from outside`, () => {
  for (const fine of [0, 1]) for (const { b, M } of model.figure(kind).parts({}, 'stand', fine)) assert.equal(flipped(M), 0, b);
});
test('a faceted plate faces outward', () => assert.equal(flipped(model.crown([[-8, -6], [8, -6], [10, 4], [0, 9], [-10, 4]], 4, m)), 0));
test('dot-matrix sampling lowers output resolution without changing its logical canvas size', () => {
  const full = model.dotMatrix(100, 120), light = model.dotMatrix(100, 120, { sample: 0.6 });
  assert.deepEqual([full.small.width, full.small.height], [100, 120]);
  assert.deepEqual([light.cols, light.rows], [100, 120]);
  assert.deepEqual([light.small.width, light.small.height], [60, 72]);
  assert.deepEqual([light.pic.width, light.pic.height], [480, 576]);
});
test("the bay's robot is lit from outside at every stage", async () => {
  vm.runInContext(await readFile(new URL('../robot/vector-robot.js', import.meta.url), 'utf8'), page);
  for (const parts of [1, 20, 42]) { const M = model.robot(parts); assert.ok(M.F.length > 0); assert.equal(flipped(M), 0, `${parts} parts`); }
});
test("the bay's robot keeps its shape and its footing when its joints work", () => {
  const rig = model.robotRig(33), size = M => M.F.length, whole = model.robot(33);
  assert.equal(rig.parts({}, {}).reduce((n, p) => n + size(p.M), 0), size(whole), 'a piece was lost at a joint');
  for (const p of rig.parts({}, {})) assert.equal(flipped(p.M), 0, p.b);
  const rest = rig.solve({}, {}), at = rig.point(rest, 'shinL', [34, 80, -14]);
  [34, 80, -14].forEach((v, i) => assert.ok(Math.abs(at[i] - v) < 1e-9, 'standing at rest it is robot() itself'));
  const low = pose => { const J = rig.solve({ y: 5 }, pose); return Math.min(...['L', 'R'].flatMap(s => [-26, 27].map(z => rig.point(J, 'foot' + s, [s === 'L' ? 38 : -38, 0, z])[1]))); };
  for (const pose of [{}, { legL: [0.8, 0, 0], shinL: [-1.4, 0, 0], legR: [0.8, 0, 0], shinR: [-1.4, 0, 0] }, { legL: [1.2, 0, 0], shinL: [-1.3, 0, 0] }]) assert.ok(Math.abs(low(pose) - 5) < 1e-9, 'its lowest sole is on the ground');
});
test('light bends round the black hole, more the closer it passes', () => {
  // lightPath(b, psi) is 1 / distance for a ray that would pass at b, once it has swung round by psi; it goes back below 0 as the ray leaves.
  const turns = Array.from({ length: 320 }, (_, i) => i * 0.02), leaves = b => turns.find(psi => psi > 1 && model.lightPath(b, psi) <= 0);
  assert.equal(leaves(4), undefined, 'a ray inside the ring falls in');
  assert.ok(leaves(7) > leaves(12) && leaves(12) > leaves(22), 'a closer ray is turned further');
  assert.ok(leaves(22) > Math.PI && leaves(22) < Math.PI + 0.3, 'a far one goes nearly straight');
});
test('the outline round some points keeps the outer ones only, always wound the same way', () => {
  const area = q => q.reduce((n, a, i) => { const b = q[(i + 1) % q.length]; return n + a[0] * b[1] - b[0] * a[1]; }, 0) / 2;
  for (const pts of [[[0, 0], [4, 0], [4, 4], [0, 4], [2, 2], [1, 3]], [[1, 3], [0, 4], [2, 2], [4, 4], [4, 0], [0, 0]]]) { const q = model.outline(pts); assert.equal(q.length, 4); assert.equal(area(q), 16); }
});
