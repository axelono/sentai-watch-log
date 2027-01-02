// Runs inside keys/seasons/jetman.js (bake.mjs puts it there in its own copy, never in the file itself), so the game flies
// the film's own models. Everything is seen from behind and above, 62 degrees up, the nose toward the top of the picture.
root.bakeSheet = () => {
  const EL = 62 * PI / 180, FAR = 620, cv = document.createElement('canvas'), SW = 2048, SH = 2048; cv.width = SW; cv.height = SH;
  const g = cv.getContext('2d'), cells = {}; let px = 2, py = 2, rowH = 0, B, D;
  const H = hour('noon'), sun = norm([-0.5, 0.78, 0.12]);
  const day = lamps({ amb: 0.62, sky: '#a9cdf0', ground: '#5c6f86', rim: light('#e8f4ff', 0.55), sun: { dir: sun, power: 1.45, col: '#fff3d8' } });
  const dusk = lamps({ amb: 0.72, sky: '#b9b4ff', ground: '#6a4a86', rim: light('#e6c8ff', 1.1), sun: { dir: sun, power: 1.5, col: '#f0e4ff' } });
  // A cell w x h pixels, px pixels to a metre.
  function cell(name, w, h, per, draw, el = EL) {
    if (px + w + 2 > SW) { px = 2; py += rowH + 2; rowH = 0; } if (py + h > SH) throw new Error('sheet full at ' + name);
    const P = camera([0, sin(el) * FAR, -cos(el) * FAR], 0, -el, 0, { f: FAR * per, near: 1 }); P.spin = 0;
    SX = w / 2; SY = h / 2; seen1 = { x0: -w / 2, y0: -h / 2, x1: w / 2, y1: h / 2, px: 1, fine: true };
    g.save(); g.beginPath(); g.rect(px, py, w, h); g.clip(); g.translate(px + w / 2, py + h / 2); const items = []; B = beams(day, P.pos); D = beams(dusk, P.pos); draw(items, P); items.sort((a, b) => b.d - a.d).forEach(i => i.draw()); g.restore();
    (cells[name] ||= []).push([px, py, w, h]); px += w + 2; rowH = max(rowH, h);
  }
  const mesh = (items, P, M, R, lit = B, scale = 1, at = [0, 0, 0]) => put(items, g, P, M, { at, R, scale }, lit);
  // ---- What the crew practises on: an orange drone with a target painted on its back. ----
  const orange = mats.paint('#ff7a1f', { spec: 0.6 }), cream = mats.paint('#fff2d6'), gun = mats.metal('#46505c'), ring = (r, y, m) => at(lathe([[r, 0], [r, 0.07], [0, 0.07]], 18, m), 0, y, 0);
  const drone = join(at(lathe([[0.6, -0.9], [2.1, -0.5], [2.5, 0], [2.1, 0.55], [1.9, 0.62], [0, 0.66]], 18, orange), 0, 0, 0), over(ring(1.8, 0.66, cream), 0.5), over(ring(1.25, 0.74, orange), 0.8), over(ring(0.62, 0.82, cream), 1.1),
    ...[0.25, 0.75, 1.25, 1.75].map(q => { const x = cos(q * PI), z = sin(q * PI); return join(tube([[x * 2, 0, z * 2], [x * 4.2, 0.2, z * 4.2]], 0.24, 6, gun), at(lathe([[1.3, -0.3], [1.5, 0], [1.3, 0.35], [1.05, 0.35], [1, -0.1], [0, -0.1]], 16, cream), x * 4.6, 0.1, z * 4.6), over(at(lathe([[0.34, 0], [0.3, 0.5], [0, 0.6]], 8, gun), x * 4.6, 0, z * 4.6), 0.5)); }));
  // ---- The attacker's brood, cut from its own bone: a thorn, a turning crown, and a wide ray. ----
  const bone = mats.metal('#3a3152', { metal: 0.35, rim: 0.7, gloss: 34 }), edge = mats.metal('#a396b8', { metal: 0.4 }), ember = mats.glow('#ff3558', { emit: 0.95 }), vein = mats.glow('#b25cff', { emit: 0.85 });
  const arc1 = (a, b, m, n = 7) => Array.from({ length: n }, (_, i) => { const u = i / (n - 1); return [0, 1, 2].map(j => (1 - u) * (1 - u) * a[j] + 2 * (1 - u) * u * m[j] + u * u * b[j]); });
  const horn = (pts, r, m = bone) => tube(pts, u => r * pow(sin(PI * min(0.98, u * 0.8 + 0.2)), 0.7) * (1 - u * 0.75) + 0.03, 7, m);
  const eyeBall = (x, y, z, r) => join(over(at(lathe([[r * 1.15, 0], [r * 1.35, r * 0.3], [r * 1.02, r * 0.6]], 12, edge), x, y, z), 0.5), over(move(ball(r, ember, 10, 6), { at: [x, y + r * 0.35, z] }), 1));
  const thorn = join(hull([[-3.6, 0.1, 0.1, 0.3], [-2, 0.6, 0.5, 0.2], [0, 1, 0.8, 0.1], [2, 0.7, 0.6], [4.4, 0.08, 0.1, -0.3]], 10, 9, bone), ...[-1.6, -0.5, 0.6].map(z => over(tube([[-1, 0, z - 0.4], [0, 0.95, z], [1, 0, z - 0.4]], 0.16, 5, edge), 0.5)), eyeBall(0, 0.5, 1.9, 0.5),
    both(() => join(horn(arc1([0.6, 0.2, -1.4], [3.2, 0.5, 5.4], [5.2, -0.3, 1]), 0.75), over(tube(arc1([0.7, 0.75, -1.2], [3.2, 0.9, 4], [5.2, 0.8, 1.2]), 0.09, 4, vein), 0.8), horn(arc1([0.5, 0.1, -2.2], [2.4, 1, -5.6], [1.6, 0.2, -2]), 0.4))));
  const crown = join(at(lathe([[1, -0.6], [1.9, -0.2], [2, 0.2], [1.3, 0.8], [0, 0.9]], 14, bone), 0, 0, 0), eyeBall(0, 0.8, 0, 0.9), ...Array.from({ length: 6 }, (_, i) => move(join(horn(arc1([1.2, 0, 0], [5, 0, 5], [5.8, 0.2, 0.5]), 0.8), over(tube(arc1([1.4, 0.66, 0.1], [5, 0.7, 4.4], [5.7, 0.5, 1]), 0.1, 4, vein), 0.8)), { at: [0, 0, 0], turn: [0, i / 6 * tau, 0] })));
  const ray = join(hull([[-6, 0.3, 0.3, 0.3], [-4, 1.8, 1, 0.2], [0, 3, 1.6, 0.1], [3.6, 2.2, 1.2], [6.4, 0.5, 0.4, -0.4]], 14, 12, bone), ...[-3.4, -1.8, -0.2, 1.4].map((z, i) => over(tube([[-3 + i * 0.1, -0.2, z - 0.8], [-1.8, 1.4, z], [0, 1.95, z + 0.5], [1.8, 1.4, z], [3 - i * 0.1, -0.2, z - 0.8]], 0.28, 5, edge), 0.5)), eyeBall(0, 0.9, 4, 0.9), eyeBall(-1.5, 1, 2.9, 0.5), eyeBall(1.5, 1, 2.9, 0.5),
    both(() => join(horn(arc1([2, 0.3, 1.6], [9, 0.6, 9], [13, -0.6, 1]), 1.7), horn(arc1([2, 0.3, -1.4], [8, 1, 3], [10.6, -0.4, -4]), 1.3), horn(arc1([1.6, 0.3, -3.6], [5, 1, -3], [5, 0, -9]), 0.9), over(tube(arc1([2.4, 1.6, 1.4], [9, 1.5, 7], [12.6, 0.6, 1.4]), 0.14, 4, vein), 1))));

  const banks = [-54, -36, -18, 0, 18, 36, 54];
  for (let i = 0; i < 5; i++) for (const b of banks) cell('bird' + i, 198, 176, 8, (it, P) => jet(it, g, P, i, { at: [0, 0, 0], R: basis(0, 0.05, -b * PI / 180) }, B, { boost: 0 }));
  for (const b of [-40, -20, 0, 20, 40]) cell('hunter', 352, 336, 8, (it, P) => mesh(it, P, reaver(), basis(0, 0, -b * PI / 180), D, 1.5));
  for (const b of [-36, 0, 36]) cell('face', 236, 130, 7, (it, P) => hunter(it, g, P, { at: [0, 0, 0], R: basis(PI, 0, -b * PI / 180) }, D, { heat: 0.01, scale: 1.1 }), 0.2);
  for (const b of [-50, -25, 0, 25, 50]) cell('thorn', 116, 116, 10, (it, P) => mesh(it, P, thorn, basis(PI, 0, -b * PI / 180), D));
  for (let i = 0; i < 6; i++) cell('crown', 132, 120, 10, (it, P) => mesh(it, P, crown, basis(i * 10 * PI / 180, 0, 0), D));
  for (const b of [-16, 0, 16]) cell('ray', 250, 210, 9, (it, P) => mesh(it, P, ray, basis(PI, 0, -b * PI / 180), D));
  for (let i = 0; i < 3; i++) cell('drone', 124, 112, 9, (it, P) => mesh(it, P, drone, basis(0.2, [-0.25, 0, 0.25][i], [0.2, 0, -0.2][i]), B));
  const top = 80 * PI / 180, yaw = a => basis(a, 0, 0);
  cell('shed', 200, 150, 2.5, (it, P) => mesh(it, P, move(shed(), { at: [0, 0, -26] }), yaw(-PI / 2)), top); cell('tower', 120, 150, 3.4, (it, P) => mesh(it, P, towerMesh(), yaw(0.4), B, 1, [0, -18, 0]), 60 * PI / 180);
  cell('trainer', 90, 90, 7, (it, P) => mesh(it, P, trainer(), yaw(0.5)), top); cell('truck', 76, 96, 6, (it, P) => mesh(it, P, truckMesh(), yaw(0.3), B, 1, [0, -2, -3]), 1.1); cell('dish', 110, 120, 4.6, (it, P) => mesh(it, P, dishMesh(), yaw(2.4), B, 1, [0, -9, 0]), 1.1);
  cell('feather', 90, 190, 11, (it, P) => it.push({ d: 1, draw: () => feather(g, P, { at: [0, 0, 0], R: turn(0, 0, 0), scale: 1 }, 1.4) }), 0);
  // Clouds: four heaped ones and two wisps for each hour, painted by the film.
  for (const [n, h] of [['noon', hour('noon')], ['dawn', hour('dawn')], ['storm', hour('storm')]]) for (const k of n === 'storm' ? [0, 1] : [0, 1, 2, 3, 4]) { const p = cloudPic(h, k); cell('cloud-' + n, 230, 230, 1, it => it.push({ d: 0, draw: () => g.drawImage(p, -114, -114, 228, 228) })); }
  return { cells, used: py + rowH + 2, cv };
};
