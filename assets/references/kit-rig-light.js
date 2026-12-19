// Demo scenes for the kit's figure rig and soft light (SentaiKeyTurnKit.canvas.rig and .soft), used by
// kit-rig-light.html. Each scene draws in theatre units (origin at the centre, short side 1000) on the back plane b
// and the front plane c at t seconds; X and Y are the stage's half sizes.
(function (root) {
  'use strict';
  const K = root.SentaiKeyTurnKit.canvas;
  const { rig, soft, space, fade, poly, disc, rgba, light, deep, noise, rise, glow, label, tau } = K;
  const { figure, flat, formation, track, idle, cycle, face, depthOf } = rig;
  const { bloom, shafts, pool, wash, lightUp, breathe, calm, aura } = soft;

  // ---- A: nine members on a ridge at dusk (flat stage). ----
  const NINE = ['#d23a2e', '#2f6fd8', '#f2c230', '#2f9e55', '#e86aa6', '#2b2b33', '#c9ccd6', '#f08a2a', '#8a4fd0'];
  const nine = NINE.map(col => figure('ranger', { look: { suit: col, light: [0, 0.6, 0.8] } }));
  const P9 = flat(1400, 330);
  const warm = calm(0.25);
  function ridge(b, c, t, X, Y) {
    const sun = lightUp(t, 0, 7), spots = formation(9, { kind: 'arc', spread: Math.min(1500, 2 * X - 120), depth: 420, at: [0, 0, 60] });
    b.fillStyle = fade(b, 0, -Y, 0, 330, '#120f2e', '#4a2a5e', '#d77a5c'); b.fillRect(-X, -Y, 2 * X, Y + 330);
    shafts(b, 0, 300, { angle: -Math.PI / 2, spread: 2.4, length: 1300, n: 11, width: 260, col: '#ffcf8a', a: 0.5 * sun, t, seed: 3, motes: 0 });
    bloom(b, 0, 300, 140 + 30 * sun, '#ffb070', 0.8 * sun);
    for (const [k, col, amp] of [[0, '#3a2346', 70], [1, '#24182f', 45]]) {
      const pts = [[-X, 330]];
      for (let i = 0; i <= 40; i++) { const x = -X + i * 2 * X / 40; pts.push([x, 300 - k * 10 - amp * (0.4 + noise(i * 3 + k * 50)) + 20 * Math.sin(i * 0.7 + k)]); }
      pts.push([X, 330]);
      poly(b, pts, col);
    }
    b.fillStyle = fade(b, 0, 290, 0, Y, '#3a2a3a', '#1e1622', '#0c0910'); b.fillRect(-X, 290, 2 * X, Y);
    const order = spots.map((s, i) => ({ s, i })).sort((p, q) => q.s.z - p.s.z);
    const heads = [];
    for (const { s, i } of order) {
      const g = P9.proj([s.x, 0, s.z]);
      if (g) pool(b, g[0], g[1], 70 * 1400 / g[2], 16 * 1400 / g[2], NINE[i], 0.25 + 0.5 * lightUp(t, 15, 18));
      const call = 5 + i * 1.1;
      const p = t < 2 ? idle('stand', t, i) : t < call ? track([[2 + i * 0.12, 'stand'], [3.2 + i * 0.12, 'ready']], t)
        : t < 15 ? track([[call, 'ready'], [call + 0.5, 'point', 0.4], [call + 1.4, 'ready']], t)
          : track([[15, 'ready'], [15.8, 'henshin', 0.9], [18, 'victory']], t);
      const out = nine[i].draw(b, P9, s, idle(p, t, i, 0.6), t);
      if (out && out.joints.head) heads.push([out.joints.head, NINE[i], out.depth, i]);
    }
    for (const [h, col, d, i] of heads) {
      const lit = Math.max(lightUp(t, 15.5, 18.5), lightUp(t, 5 + i * 1.1, 5.6 + i * 1.1) * (1 - lightUp(t, 6.2 + i * 1.1, 7 + i * 1.1)));
      bloom(c, h[0], h[1], 40 * 1400 / d, col, 0.7 * lit * breathe(t, 3.5, 0.2));
    }
    wash(c, X, Y, '#ffb070', warm(0.4 * lightUp(t, 17, 21), t));
  }

  // ---- B: a giant robot and a monster in a city at sunset (space camera). ----
  const mecha = figure('mecha', { look: { light: [0.7, 0.5, 0.2], haze: ['#e6a07a', 800, 6000, 0.55] } });
  const brute = figure('brute', { look: { light: [0.7, 0.5, 0.2], haze: ['#e6a07a', 800, 6000, 0.55] } });
  const city = space.blocks({ x: [-14, 14], z: [-6, 24], cell: 170, skip: (gx, gz) => Math.hypot(gx * 170, gz * 170 - 620) < 1250 || gz % 6 === 0,
    height: (gx, gz) => 50 + 160 * noise(gx * 7 + gz * 3) * noise(gx + gz * 11) + (gz > 12 ? 120 * noise(gx * 5 + gz) : 0), inset: [55, 70] });
  const pal = ['#2a1d2e', '#8a5f60', '#f3bf8f'];
  const robot = { x: -300, y: 0, z: 620, scale: 3.4 }, monster = { x: 300, y: 0, z: 620, scale: 2.6 };
  // Each faces a point between its foe and the camera, a stage three-quarter turn so neither shows only its side.
  robot.yaw = face([robot.x, 0, robot.z], [monster.x, 0, monster.z - 700]); monster.yaw = face([monster.x, 0, monster.z], [robot.x, 0, robot.z - 700]);
  const glowCalm = calm(0.5);
  function giant(b, c, t, X, Y) {
    const a = -0.35 + 0.7 * rise(t, 0, 24), P = space.aim([Math.sin(a) * 980, 110 + 90 * rise(t, 14, 22), 620 - Math.cos(a) * 980], [0, 330, 620]);
    const hz = P.horizon;
    b.fillStyle = fade(b, 0, -Y, 0, hz + 40, '#3b2a55', '#c86a6a', '#ffcf94'); b.fillRect(-X, -Y, 2 * X, hz + 40 + Y);
    const sunAt = space.farPoint(P, Math.PI * 0.05, 0.05);
    if (sunAt) { bloom(b, sunAt[0], sunAt[1], 120, '#ffd59a', 0.9); shafts(b, sunAt[0], sunAt[1], { angle: Math.PI * 0.5, spread: 2.6, length: 1500, n: 13, width: 220, col: '#ffd9a0', a: 0.28, t, seed: 9, motes: 90 }); }
    space.face(b, P, [[-6000, 0, -2000], [6000, 0, -2000], [6000, 0, 9000], [-6000, 0, 9000]], q => space.vfade(b, q, '#1c1420', '#5a3c40', '#c08a72'));
    const items = [];
    for (const s of city) {
      const v = P.view([s.cx, s.h / 2, s.cz]);
      if (!space.inView(P, v, s.r, X, Y, 7000)) continue;
      items.push({ d: Math.hypot(...v), draw: () => space.solid(b, P, s, { pal, lit: 0.25, t }, v[2]) });
    }
    const rp = t < 3 ? idle('stand', t, 1) : track([[3, 'stand'], [4.5, 'ready', 2.5], [8, 'punch', 0.8], [9.6, 'ready', 4], [15, 'victory']], t);
    const mp = track([[0, 'stand'], [2.5, 'roar', 1.5], [5.5, 'ready', 2.4], [8.6, 'kneel', 2.5], [12, 'ready', 0.5], [13.5, 'roar']], t);
    let eyes = null;
    items.push({ d: depthOf(P, robot), draw: () => { const o = mecha.draw(b, P, robot, idle(rp, t, 2, 0.5), t); if (o) eyes = o.joints.head; } });
    items.push({ d: depthOf(P, monster), draw: () => brute.draw(b, P, monster, idle(mp, t, 5, 0.8), t) });
    space.paint(items);
    // The robot's chest light builds once it stands its ground, then holds (calm, no pulse).
    if (eyes) bloom(c, eyes[0], eyes[1], 70, '#7ff4ff', glowCalm(0.25 + 0.6 * lightUp(t, 14, 17), t));
  }

  // ---- C: the pose sheet: the three bodies side by side, stepping through every pose. ----
  const sheet = [figure('ranger'), figure('mecha'), figure('brute')];
  const PS = flat(1400, 250), names = Object.keys(rig.poses);
  function poses(b, c, t, X, Y) {
    b.fillStyle = fade(b, 0, -Y, 0, Y, '#1c2430', '#141a22', '#0b0e13'); b.fillRect(-X, -Y, 2 * X, 2 * Y);
    shafts(b, 0, -Y, { angle: Math.PI / 2, spread: 0.8, length: 2 * Y, n: 6, width: 300, col: '#cfe6ff', a: 0.25, t, seed: 1, motes: 50 });
    const i = Math.floor(t / 2.2) % (names.length + 1), u = rise(t % 2.2, 0, 0.8);
    const from = i === 0 ? 'stand' : names[(i - 1) % names.length], to = i === names.length ? 'run' : names[i];
    sheet.forEach((f, k) => {
      const x = (k - 1) * 360, g = PS.proj([x, 0, 0]);
      pool(b, g[0], g[1], 120, 26, k === 1 ? '#7ff4ff' : '#ffe2b0', 0.4);
      const p = to === 'run' ? rig.blend(rig.poses[from] || rig.poses.stand, cycle('run', t * 1.4), u) : rig.blend(rig.poses[from] || rig.poses.stand, rig.poses[to], u);
      f.draw(b, PS, { x, y: 0, z: 0, yaw: -0.5 + 0.25 * Math.sin(t * 0.3), scale: 1.35 }, idle(p, t, k, 0.5), t);
    });
    label(b, 0, -Y + 70, (to || '').toUpperCase(), 34, rgba('#ffffff', 0.85));
    aura(c, cc => cc.rect(-X + 40, -Y + 30, 2 * X - 80, 2 * Y - 60), '#7fbfff', 0.35 * breathe(t, 5, 0.3), 12);
  }

  root.KitRigLightScenes = { nine: { ms: 22000, draw: ridge }, giant: { ms: 24000, draw: giant }, poses: { ms: 24200, draw: poses } };
})(typeof window !== 'undefined' ? window : globalThis);
