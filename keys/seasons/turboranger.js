// Turboranger (1989) · Detention. ChatGPT's story, rebuilt by Claude on the modelled kit (2026-12-25).
// After school in an empty classroom. A doodle in the margin of a punishment page comes alive, and the only ones who can
// stop it are locked in the confiscation tin: five toy cars and a half built robot. A fairy turns the season key in the
// tin's lock. The cars' tyres draw the seal that the page was missing, and the robot stamps it shut with its new chest.
// One clock T runs through the three acts. World units: x right, y up, z toward the blackboard; the page is y = 0 and a car
// is about 165 long. The desk stands by the windows, so the evening sun comes in low from the left.
(function (root) {
  'use strict';
  const { themes, pageLayer, svgEl, lerp, clamp, mix: tint } = root.SentaiKeyTurnKit;
  const { tau, rise, noise, line, poly, disc, fade, glow, theatre, frac, rgba, light, deep, space, model } = root.SentaiKeyTurnKit.canvas;
  const { aim, depthKey, farPoint, face: flat, seg } = space;
  const { mats, lamps, lathe: lathe0, ball: ball0, tube: tube0, plate: plate0, block: block0, loft, surface, join, move, over, warp, texture, faces: facesOf, paint, shadow: shadow0, spill, robotRig, robotLook, robotAt, robot, turn, beams, vec, drawing, sheet, slab } = model;
  const { sin, cos, PI, min, max, floor, hypot, abs, atan2, pow, sqrt, round, ceil, sign, acos } = Math;
  const { add, sub, dot, cross, norm, mix: mid, app, mul } = vec;
  const white = '#ffffff', black = '#000000', sides = [-1, 1], ink = '#140f24', gold = '#ffc45e', mint = '#6dffe0', coral = '#ff5a48', printed = '#c4262f';
  // Red, black, blue, yellow and pink: a sports car, a truck, a jeep, a buggy and a wagon.
  const COL = ['#e8291f', '#343a4c', '#1f86e0', '#f6c21c', '#f2609f'];
  const ACT2 = 50, ACT3 = 114, END = 162;
  // On a phone the models come in a light set: the same shapes and movements with fewer faces (kit: canvas.lightSet).
  const LITE = root.SentaiKeyTurnKit.canvas.lightSet(), less = (n, least, k = 0.6) => LITE ? min(n, max(least, round(n * k))) : n, bare = o => LITE ? { ...o, bevel: 0 } : o, some = (n, k = 0.5) => LITE ? round(n * k) : n;
  // The part of the stage that will be seen, so nothing out of sight costs anything (kit: faces(…, { lean })).
  let seen = { x0: -800, y0: -500, x1: 800, y1: 500, px: 1 }, vX = 800, vY = 500; const wide = () => vX > vY * 1.05;
  const faces = (c, P, M, pl, B, o) => facesOf(c, P, M, pl, null, { beams: B, ...o, lean: seen });
  const tube = (pts, r, n, m, o) => tube0(pts, r, less(n, 4), m, o), ball = (r, m, n = 12, rows = 7) => ball0(r, m, less(n, 6), less(rows, 4)), lathe = (p, n, m, o) => lathe0(p, less(n, 8), m, o), plate = (p, h, m, o) => plate0(p, h, m, bare(o));
  // A box about its own middle, or standing at y (stand).
  const box = (w, h, d, m, at = [0, 0, 0], turn1, o) => move(block0(w, h, d, m, bare({ y: -h / 2, bevel: 0, ...o })), { at, turn: turn1 });
  const stand = (w, h, d, m, at, turn1, o) => box(w, h, d, m, [at[0], at[1] + h / 2, at[2]], turn1, o);
  const lazy = f => { let v; return () => v ||= f(); };
  const list = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const hold = (t, a, b, c, d) => rise(t, a, b) * (1 - rise(t, c, d));
  const unit = x => clamp(x, 0, 1);
  const lay = (c, f, mode = 'lighter') => { c.save(); c.globalCompositeOperation = mode; f(); c.restore(); };
  const spot = (c, P, p, r, col, a) => { if (a <= 0.004) return; const q = P.proj(p); if (q && q[2] > 20) glow(c, q[0], q[1], min(1100, r * P.f / q[2]), col, min(1, a) * clamp((q[2] - 20) / 130, 0, 1)); };
  const at3 = (p, R, s, v) => add(p, app(R, v), s);
  const rod = (a, b, r, m, n = 6) => tube([a, mid(a, b, 0.5), b], r, n, m);

  // ---- Lines lying on the desk or the page, as real strokes: sharp at any distance. lines are [[x, z], ...] runs; the width
  // is in the world, so near ink is thick and far ink thin. All of one width go down in one stroke. ----
  const FINE = 22; // steps of width, too small to see one go to the next
  function strokes(c, P, lines, w, col, { y = 0.6, a = 1, least = 0.5, most = 60, cap = a < 0.8 ? 'butt' : 'round' } = {}) { // see-through lines end flat, or every joint would show as a bead
    if (a <= 0.004) return; const bins = new Map(), { x0, y0, x1, y1 } = seen;
    const near = P.near + 6; // a line that runs past the camera is cut there, not dropped
    for (const run of lines) {
      let p = null;
      for (const v of run) {
        const e = P.view([v[0], v[2] ?? y, v[1]]); let q = e, a1 = p;
        if (p && (p[2] > near || e[2] > near)) {
          if (p[2] <= near) a1 = mid(p, e, (near - p[2]) / (e[2] - p[2])); else if (e[2] <= near) q = mid(p, e, (p[2] - near) / (p[2] - e[2]));
          const s1 = P.screen(a1), s2 = P.screen(q);
          if (!((s1[0] < x0 && s2[0] < x0) || (s1[0] > x1 && s2[0] > x1) || (s1[1] < y0 && s2[1] < y0) || (s1[1] > y1 && s2[1] > y1))) {
            const k = round(Math.log(clamp(w * P.f / ((a1[2] + q[2]) / 2), least, most)) * FINE); let b = bins.get(k); if (!b) bins.set(k, b = []);
            b.push(s1[0], s1[1], s2[0], s2[1]);
          }
        }
        p = e;
      }
    }
    c.save(); c.globalAlpha *= a; c.strokeStyle = col; c.lineCap = cap; c.lineJoin = 'round';
    for (const [k, b] of bins) { c.lineWidth = Math.exp(k / FINE); c.beginPath(); for (let i = 0; i < b.length; i += 4) { c.moveTo(b[i], b[i + 1]); c.lineTo(b[i + 2], b[i + 3]); } c.stroke(); }
    c.restore();
  }
  // A flat patch on the desk, soft at its edge.
  const patch = (c, P, pts, col, a, soft = 3, mode = 'lighter', y = 0.4) => {
    if (a <= 0.004) return; const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length, cz = pts.reduce((s, p) => s + p[1], 0) / pts.length;
    lay(c, () => { for (let i = 0; i < soft; i++) { const g = 1 + 0.07 * (i - (soft - 1) / 2); flat(c, P, pts.map(([x, z]) => [cx + (x - cx) * g, y, cz + (z - cz) * g]), rgba(col, a / soft)); } }, mode);
  };
  // A lamp's round pool of light. Close to the camera it draws in, so its edge never passes behind the lens.
  const lightPool = (c, P, at, r, col, a) => { const o = P.view(at), m = max(abs(P.view([at[0] + 1, at[1], at[2]])[2] - o[2]), abs(P.view([at[0], at[1], at[2] + 1])[2] - o[2]), 1e-4), r1 = min(r, 0.72 * (o[2] - 20) / m); if (r1 > 20) spill(c, P, at, r1, col, a * min(1, r1 / 160)); };
  // A wide level sheet (the desk, the page), lit: one gradient from near the camera to far off, so it has no cells to show.
  const sheen = (c, P, pts, m, B) => {
    const o = P.view([0, 0, 0])[2], fx = P.view([1, 0, 0])[2] - o, fz = P.view([0, 0, 1])[2] - o, l = hypot(fx, fz) + 1e-6, y = pts[0][1], on = d => [P.pos[0] + fx / l * d, y, P.pos[2] + fz / l * d], a = on(260), b = on(2400), lit = p => '#' + model.shine(m, [0, 1, 0], p, B).map(v => round(clamp(v, 0, 1) * 255).toString(16).padStart(2, '0')).join('');
    flat(c, P, pts, run2(c, P, a, b, lit(a), lit(b)));
  };
  // A gradient between two points of the world.
  // When one end is behind the camera the gradient is cut in front of it, with the colour it has there; with both behind, all
  // that shows has the colour of the farther end.
  const ends = (P, a, b) => { let p = P.view(a), q = P.view(b), u = 0, v = 1; const n = 130; if (p[2] < n && q[2] < n) return clamp(0.5 + 2 * (q[2] - p[2]) / hypot(...sub(b, a)), 0, 1); if (p[2] < n) { u = (n - p[2]) / (q[2] - p[2]); p = mid(p, q, u); } else if (q[2] < n) { const w = (p[2] - n) / (p[2] - q[2]); v = w; q = mid(p, q, w); } return [P.screen(p), P.screen(q), u, v]; };
  const run2 = (c, P, a, b, col0, col1) => { const e = ends(P, a, b); if (!Array.isArray(e)) return tint(col0, col1, e); const [p, q, u, v] = e; return fade(c, p[0], p[1], q[0] + 0.01, q[1], tint(col0, col1, u), tint(col0, col1, v)); };
  const runA = (c, P, a, b, col, a0, a1) => { const e = ends(P, a, b); if (!Array.isArray(e)) return rgba(col, lerp(a0, a1, e)); const [p, q, u, v] = e; return fade(c, p[0], p[1], q[0] + 0.01, q[1], rgba(col, lerp(a0, a1, u)), rgba(col, lerp(a0, a1, v))); };

  // ---- Cameras: a shot is [t, where, looking at, lens, lens on a tall screen]; a smooth path runs through them. ----
  function route(keys) {
    return t => {
      const n = keys.length; if (t <= keys[0][0]) return keys[0][1]; if (t >= keys[n - 1][0]) return keys[n - 1][1];
      let i = 0; while (t > keys[i + 1][0]) i++;
      const [t1, b] = keys[i], [t2, d] = keys[i + 1], [t0, a] = keys[i - 1] || [2 * t1 - t2, b], [t3, e] = keys[i + 2] || [2 * t2 - t1, d], h = t2 - t1, u = (t - t1) / h, u2 = u * u, u3 = u2 * u;
      return b.map((v, k) => { const m1 = i ? (d[k] - a[k]) / (t2 - t0) * h : 0, m2 = i < n - 2 ? (e[k] - v) / (t3 - t1) * h : 0; return (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * m1 + (3 * u2 - 2 * u3) * d[k] + (u3 - u2) * m2; });
    };
  }

  // ---- Light. gloom 0 is the golden hour, 1 the violet dark that comes with the demon. ----
  const SUN = [-0.72, 0.5, -0.36];
  const deskLight = (g, points = []) => lamps({ sun: { dir: SUN, col: tint('#ffd9a0', '#c78ad8', g), power: lerp(1.02, 0.42, g) }, amb: lerp(0.4, 0.3, g), sky: tint('#ffe6d0', '#9a8cf0', g), ground: tint('#b9764c', '#4a2a5a', g), rim: tint('#ffd8a4', '#8fa0ff', g), env: 0.9, points });
  const roomLight = g => lamps({ sun: { dir: [-0.86, 0.34, -0.38], col: tint('#ffc98a', '#8a62c0', g), power: lerp(0.86, 0.26, g) }, amb: lerp(0.46, 0.3, g), sky: tint('#ffdcbc', '#8a78d8', g), ground: tint('#a8643e', '#3c2450', g), rim: tint('#ffc488', '#7a6ad8', g), env: 0.8, haze: [tint('#e79a62', '#2c1c48', g), 9000, 60000, 0.5] });
  // ---- The classroom. Our desk is by the window: the floor is 4300 below its top, the blackboard 17000 ahead. ----
  const FLOOR = -4300, WALLX = -9500, FRONT = 17000, BACK = -21000, EAST = 25500, CEIL = 13800, SILL = 700, LINTEL = 9700;
  const wood = mats.matte('#b9713c'), darkwood = mats.matte('#7c4526'), steel = mats.metal('#aab0b8', { metal: 0.35 }), cream = mats.matte('#e8cfa2'), wallM = mats.matte('#dcbb8b'), green = mats.matte('#1f5e4a'), chalk = mats.matte('#f7f1df'), leafM = mats.matte('#5d8a3c', { two: true });
  // Another pupil's desk with its chair turned up on top, the way a class leaves the room after cleaning.
  const chairMesh = lazy(() => join(box(2300, 130, 2150, wood, [0, 0, 0]), box(2250, 900, 120, wood, [0, -1900, 1000], [0.1, 0, 0]),
    ...sides.flatMap(s => [box(110, 2900, 110, steel, [s * 1020, -1350, 1010]), box(110, 2500, 110, steel, [s * 1020, 1300, 950], [0.06, 0, 0]), box(110, 2500, 110, steel, [s * 1020, 1300, -950], [-0.06, 0, 0]), box(80, 80, 1900, steel, [s * 1020, 1500, 0])])));
  const schoolDesk = lazy(() => join(box(4600, 170, 2950, wood, [0, -85, 0]), box(4200, 620, 2500, steel, [0, -500, 60], null, { sides: { front: { m: mats.matte('#4a3a34') } } }),
    ...sides.flatMap(s => [box(130, 3600, 130, steel, [s * 2080, -2470, -1250]), box(130, 3600, 130, steel, [s * 2080, -2470, 1250]), box(130, 130, 2500, steel, [s * 2080, -3700, 0])]), box(4100, 110, 110, steel, [0, -3300, 1250])));
  const deskSet = lazy(() => join(schoolDesk(), move(chairMesh(), { at: [80, 70, 120] })));
  const bagMesh = lazy(() => join(box(1700, 1250, 620, mats.paint('#6b2f2a'), [0, 0, 0], null, { bevel: 120 }), box(1500, 620, 60, mats.paint('#8a3d33'), [0, 200, -330], null, { bevel: 20 }), box(180, 200, 40, mats.metal('#e0b050'), [0, -60, -370])));
  const boardPic = lazy(() => texture(LITE ? 700 : 1300, LITE ? 232 : 431, (c, w, h) => {
    c.scale(w / 1300, h / 431); c.fillStyle = fade(c, 0, 0, 1300, 431, '#2c7359', '#1f5a48', '#174638'); c.fillRect(0, 0, 1300, 431);
    for (let i = 0; i < 26; i++) { c.fillStyle = 'rgba(220,240,225,0.028)'; c.save(); c.translate(noise(i) * 1300, noise(i + 9) * 431); c.rotate(noise(i + 4) * 0.7 - 0.3); c.fillRect(-190, -26, 380, 52); c.restore(); }
    c.strokeStyle = '#eef6e6'; c.lineWidth = 3.2; c.globalAlpha = 0.9;
    const word = (x, y, n, s, k) => { for (let i = 0; i < n; i++) { c.beginPath(); for (let j = 0; j < 4; j++) c.lineTo(x + i * s * 1.15 + noise(i * 7 + j + k) * s * 0.8, y + noise(i * 5 + j * 3 + k) * s); c.stroke(); } };
    // A road curve worked out in chalk: the bend, its radius, the forces on a car.
    c.lineWidth = 4; c.beginPath(); c.arc(330, 380, 250, PI * 1.05, PI * 1.72); c.stroke(); c.beginPath(); c.arc(330, 380, 180, PI * 1.05, PI * 1.74); c.stroke(); c.setLineDash([16, 14]); c.beginPath(); c.arc(330, 380, 215, PI * 1.05, PI * 1.73); c.stroke(); c.setLineDash([]);
    c.strokeStyle = '#ffd86a'; c.strokeRect(300, 146, 54, 30); c.beginPath(); c.moveTo(327, 160); c.lineTo(327, 60); c.lineTo(317, 78); c.moveTo(327, 60); c.lineTo(337, 78); c.stroke(); c.strokeStyle = '#ff9a8a'; c.beginPath(); c.moveTo(327, 162); c.lineTo(327, 300); c.lineTo(317, 282); c.moveTo(327, 300); c.lineTo(337, 282); c.stroke(); c.strokeStyle = '#eef6e6'; c.lineWidth = 3.2;
    word(420, 60, 7, 26, 3); word(420, 104, 5, 26, 14); word(640, 60, 9, 24, 31); word(640, 102, 11, 24, 44); word(640, 144, 7, 24, 51); word(640, 214, 10, 24, 77); word(640, 256, 8, 24, 90); c.beginPath(); c.moveTo(636, 182); c.lineTo(930, 182); c.stroke();
    // The duty corner: the date, and five names under one word.
    c.beginPath(); c.moveTo(1010, 24); c.lineTo(1010, 407); c.stroke(); c.fillStyle = '#ff9a8a'; c.font = '900 44px monospace'; c.textAlign = 'center'; c.fillText('DETENTION', 1152, 78); c.lineWidth = 4;
    COL.forEach((k, i) => { word(1050, 112 + i * 56, 5, 28, 100 + i * 9); c.fillStyle = light(k, 0.25); c.beginPath(); c.arc(1252, 128 + i * 56, 11, 0, tau); c.fill(); });
  }));
  // Everything that stands against the blackboard wall, about the wall's foot.
  const frontMesh = lazy(() => {
    const X0 = 5200, z = FRONT;
    return join(box(23000, 280, 260, darkwood, [X0, 9200, z - 110]), box(23000, 280, 260, darkwood, [X0, 1100, z - 110]), ...sides.map(s => box(280, 8300, 260, darkwood, [X0 + s * 11500, 5150, z - 110])), box(23000, 120, 700, wood, [X0, 1010, z - 420]),
      ...list(6, i => box(620, 110, 110, [chalk, mats.matte('#ff8f8a'), chalk, mats.matte('#ffe07a'), chalk, mats.matte('#8fd0ff')][i], [X0 - 6000 + i * 830, 1130, z - 480], [0, 0.1 * (i % 3), 0])), box(1300, 330, 480, mats.matte('#3f6fb0'), [X0 + 6400, 1240, z - 450]), box(1300, 330, 480, mats.matte('#3f6fb0'), [X0 + 8100, 1240, z - 450], [0, 0.16, 0]),
      // the platform, the teacher's lectern, a globe and a vase of flowers
      box(27000, 620, 5200, wood, [X0, FLOOR + 310, z - 2700]), box(5200, 3700, 2100, wood, [X0 + 1500, FLOOR + 2470, z - 3300]), box(5700, 240, 2500, darkwood, [X0 + 1500, FLOOR + 4400, z - 3300]),
      move(lathe([[520, 0], [520, 90], [90, 160], [90, 420]], 12, darkwood, { hard: true }), { at: [X0 - 260, 220, z - 3300] }), move(ball(620, mats.paint('#3f8fc0'), 14, 9), { at: [X0 - 260, 1240, z - 3300] }), over(move(tube(list(14, i => [cos(i / 14 * tau) * 730, sin(i / 14 * tau) * 730, 0]), 45, 5, mats.metal('#d8a850'), { closed: true }), { at: [X0 - 260, 1240, z - 3300], turn: [0, 0.6, 0.4] }), 60),
      move(lathe([[200, 0], [330, 320], [180, 720], [230, 860]], 10, mats.paint('#e8e4f0')), { at: [X0 + 3300, 220, z - 3300] }), ...list(7, i => move(ball(210 + 50 * noise(i), mats.matte(['#f2788a', '#ffd35c', '#ff9ab0'][i % 3]), 8, 5), { at: [X0 + 3300 + 420 * cos(i * 2.4), 1350 + 330 * noise(i + 3), z - 3300 + 300 * sin(i * 2.4)] })),
      // the clock's case, a loudspeaker, two framed papers and the timetable
      box(2100, 1500, 700, wood, [X0 + 7600, 11300, z - 350]), box(1700, 1100, 60, mats.matte('#3a2a26'), [X0 + 7600, 11300, z - 730]), ...[-9000, -5600].map(x => join(box(2700, 1900, 160, darkwood, [X0 + x, 11300, z - 80]), box(2350, 1550, 60, chalk, [X0 + x, 11300, z - 180]))),
      box(4200, 5600, 160, darkwood, [X0 + 15200, 5400, z - 80]), box(3900, 5300, 60, mats.matte('#c9a36a'), [X0 + 15200, 5400, z - 180]), ...list(9, i => box(1050, 1400, 30, mats.matte(['#fff3d6', '#cfe6f2', '#ffe0dc'][i % 3]), [X0 + 13950 + (i % 3) * 1250, 7050 - floor(i / 3) * 1680, z - 230], [0, 0, 0.05 * (noise(i) - 0.5)])),
      box(700, CEIL - FLOOR, 700, wallM, [WALLX + 350, (CEIL + FLOOR) / 2, z - 350]));
  });
  // The far side of the room behind us: pigeonholes with the class's bags, a broom cupboard, paintings on a line.
  const backMesh = lazy(() => join(...list(5, i => box(200, 5200, 2600, wood, [-6000 + i * 6400 - 3200, FLOOR + 2600, BACK + 1300])), ...list(3, j => box(25800, 200, 2600, wood, [6400, FLOOR + 100 + j * 2500, BACK + 1300])), box(25800, 5200, 100, mats.matte('#6b3f26'), [6400, FLOOR + 2600, BACK + 100]),
    ...list(some(16, 0.6), i => box(1750, 1350, 1300, mats.paint(['#8a3d33', '#2f3a5a', '#6a4a2c', '#2d2a35'][i * 3 % 4]), [-5400 + (i % 8) * 3050 + 300 * noise(i), FLOOR + 900 + floor(i / 8) * 2500, BACK + 1900], [0, 0.2 * (noise(i + 4) - 0.5), 0])), box(3900, 9800, 2300, mats.metal('#8d9aa2', { metal: 0.2 }), [21800, FLOOR + 4900, BACK + 1200]),
    ...list(9, i => box(2050, 2700, 40, mats.matte(['#ffe9bc', '#cfe7ff', '#ffd3c4', '#d9f0c6'][i % 4]), [-5200 + i * 3000, 5200 + 260 * sin(i * 2), BACK + 120], [0, 0, 0.05 * sin(i * 3)])), ...list(9, i => box(1300, 1000, 50, mats.matte(['#e8573e', '#3f7fd0', '#f0b430', '#4f9a58', '#8a5ac0'][i % 5]), [-5200 + i * 3000, 5000 + 260 * sin(i * 2), BACK + 150], [0, 0, i]))));
  // The corridor side: two sliding doors with panes, hooks, and the ceiling's lamps.
  const eastMesh = lazy(() => join(...[11500, -14500].flatMap(z => [box(200, 11000, 4600, wood, [EAST - 100, FLOOR + 5500, z]), box(60, 3600, 3400, mats.glass('#ffe2b0', { alpha: 0.9, emit: 0.35 }), [EAST - 230, FLOOR + 8100, z])]), ...list(4, i => box(160, 3300, 3900, mats.matte('#a97a4a'), [EAST - 80, 8000, 6500 - i * 4800])), ...list(4, i => box(60, 2800, 3400, mats.glass('#ffdca4', { alpha: 0.9, emit: 0.3 }), [EAST - 190, 8000, 6500 - i * 4800])), box(260, 300, 19000, darkwood, [EAST - 130, 1500, -1500]),
    ...list(6, i => move(bagMesh(), { at: [EAST - 700, 200, 5000 - i * 2600], turn: [0, PI / 2, 0] })), ...list(6, i => box(900, 260, 5200, mats.glow('#ffedd0', { emit: 0.55 }), [-2000 + (i % 3) * 10500, CEIL - 420, 6500 - floor(i / 3) * 13000]))));
  // The posts between the windows with their curtains, drawn back; the wind moves them a little.
  const POSTS = [16300, 7800, -700, -9200, -17700];
  const curtain = lazy(() => surface((u, v) => { const k = 0.35 + 0.65 * (1 - v) ** 0.6 * 0.6 + 0.35 * v * v; return [sin(u * tau * 4.5) * 190 * (0.6 + 0.4 * v), lerp(SILL + 300, LINTEL + 900, v), (u - 0.5) * 2900 * k]; }, less(28, 16, 0.6), 5, mats.cloth('#ffdca0', { emit: 0.26, two: true, wrap: 0.6 })));
  function windowSky(c, P, g, T) {
    // The opening, as one clipped polygon, with the evening behind it.
    const c4 = [[WALLX, SILL, BACK], [WALLX, SILL, FRONT], [WALLX, LINTEL, FRONT], [WALLX, LINTEL, BACK]], v = space.clipNear(c4.map(P.view), P.near); if (v.length < 3) return; const q = v.map(P.screen);
    c.save(); c.beginPath(); q.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.clip();
    const h = P.horizon, k = P.f / 720; c.fillStyle = fade(c, 0, h - 560 * k, 0, h, tint('#5a78c4', '#1a1038', g), tint('#f7a56a', '#5a2a78', g), tint('#ffd98a', '#a8487a', g)); c.fillRect(seen.x0, seen.y0, seen.x1 - seen.x0, seen.y1 - seen.y0);
    const az = -1.04, s = farPoint(P, az, 0.2); if (s) { glow(c, s[0], s[1], 620 * k, tint('#ffb45a', '#a04a90', g), 0.75); glow(c, s[0], s[1], 190 * k, tint('#fff0c0', '#ff8a9a', g), 0.95); disc(c, s[0], s[1], 46 * k, tint('#fffbe6', '#ffb0a0', g)); }
    // Long evening clouds, then hills, the town's roofs and the pylons beyond the school yard.
    for (let i = 0; i < 9; i++) { const p = farPoint(P, -2.5 + i * 0.3 + 0.1 * noise(i) + T * 0.0006, 0.1 + 0.36 * noise(i + 5)); if (!p) continue; const w = (170 + 190 * noise(i + 2)) * k; for (let j = 0; j < 4; j++) { c.fillStyle = rgba(tint(j < 2 ? '#fff0d0' : '#f0906a', '#6a3a80', g), 0.34); c.beginPath(); c.ellipse(p[0] + (j - 1.5) * w * 0.3, p[1] + (j % 2) * 9 * k, w * (0.5 - 0.06 * j), (9 + 5 * j) * k, 0, 0, tau); c.fill(); } }
    const sky = (hgt, n, col) => { c.fillStyle = col; c.beginPath(); let first = true; for (let i = 0; i <= n; i++) { const p = farPoint(P, lerp(-2.9, -0.35, i / n), hgt(i)); if (!p) continue; first ? c.moveTo(p[0], h + 900 * k) : 0; first = false; c.lineTo(p[0], p[1]); var last = p[0]; } if (!first) { c.lineTo(last, h + 900 * k); c.fill(); } };
    sky(i => 0.06 + 0.03 * sin(i * 0.5) + 0.02 * sin(i * 1.3), 40, tint('#c0726a', '#33204e', g)); sky(i => (i % 2 ? 0 : 0.0) + 0.018 + 0.035 * noise(floor(i / 2) * 3.7), 90, tint('#7d4250', '#22153a', g)); sky(i => 0.004 + 0.012 * noise(i), 60, tint('#4c2c3c', '#170e2a', g));
    // With the demon, ink runs down the panes from above.
    if (g > 0.05) { c.fillStyle = rgba('#150c26', 0.8); for (let i = 0; i < 46; i++) { const z = lerp(FRONT, -13000, i / 45), a = P.proj([WALLX, LINTEL, z - 330]), b = P.proj([WALLX, LINTEL, z + 330]), d = P.proj([WALLX, LINTEL - (LINTEL - SILL) * unit(g * (0.5 + 0.8 * noise(i * 3.3)) * (1 - 0.1 * sin(T * 0.7 + i))), z]); if (!a || !b || !d) continue; c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(d[0], (a[1] + d[1]) / 2, d[0], d[1]); c.quadraticCurveTo(d[0], (b[1] + d[1]) / 2, b[0], b[1]); c.fill(); } }
    c.restore();
  }
  function room(c, P, g, T) {
    const B = beams(roomLight(g), P.pos), look = P.view([P.pos[0], P.pos[1], P.pos[2] + 1000])[2], north = look > -800, south = look < 800, D = (a, b) => tint(a, b, g);
    // Walls and floor, brighter by the windows.
    const W = seen.x1 - seen.x0; c.fillStyle = D('#e5b27c', '#2b1c46'); c.fillRect(seen.x0, seen.y0, W, seen.y1 - seen.y0);
    flat(c, P, [[WALLX, CEIL, BACK], [EAST, CEIL, BACK], [EAST, CEIL, FRONT], [WALLX, CEIL, FRONT]], run2(c, P, [WALLX, CEIL, 9000], [EAST, CEIL, 9000], D('#f6d3a2', '#4a3470'), D('#b98a68', '#241838')));
    for (let i = 1; i < 9; i++) seg(c, P, [WALLX, CEIL, FRONT - i * 4200], [EAST, CEIL, FRONT - i * 4200], rgba(D('#8a5a40', '#120a20'), 0.35), 1.5);
    const wallOn = (z, s) => { flat(c, P, [[WALLX, FLOOR, z], [EAST, FLOOR, z], [EAST, CEIL, z], [WALLX, CEIL, z]].map(p => p), run2(c, P, [WALLX, 5000, z], [EAST, 5000, z], D('#eac08c', '#4c3a78'), D('#c9966c', '#2a1c48'))); flat(c, P, [[WALLX, FLOOR, z - s * 60], [EAST, FLOOR, z - s * 60], [EAST, 300, z - s * 60], [WALLX, 300, z - s * 60]], run2(c, P, [WALLX, 0, z], [EAST, 0, z], D('#a8683e', '#38245a'), D('#80482c', '#1e1232'))); };
    if (north) wallOn(FRONT, 1); if (south) wallOn(BACK, -1);
    flat(c, P, [[EAST, FLOOR, FRONT], [EAST, FLOOR, BACK], [EAST, CEIL, BACK], [EAST, CEIL, FRONT]], run2(c, P, [EAST, CEIL, 0], [EAST, FLOOR, 0], D('#e8b984', '#40305e'), D('#b47c54', '#251840')));
    // The window side.
    flat(c, P, [[WALLX, FLOOR, BACK], [WALLX, FLOOR, FRONT], [WALLX, CEIL, FRONT], [WALLX, CEIL, BACK]], D('#a86e4c', '#231639')); windowSky(c, P, g, T);
    flat(c, P, [[WALLX, FLOOR, BACK], [EAST, FLOOR, BACK], [EAST, FLOOR, FRONT], [WALLX, FLOOR, FRONT]], run2(c, P, [WALLX, FLOOR, 6000], [EAST, FLOOR, 6000], D('#d08850', '#4a2c5c'), D('#8f5230', '#22142f')));
    { const L = []; for (let i = 0; i < 24; i++) { const x = WALLX + 700 + i * 1460; L.push([[x, BACK], [x, -6000], [x, 6000], [x, FRONT]]); } strokes(c, P, L, 60, D('#6e3a20', '#120a20'), { y: FLOOR + 5, a: 0.5 }); }
    // The sun lies on the floor in panes.
    for (let i = 0; i < 4; i++) { const z = POSTS[i + 1] + 700; for (const k of [0, 1]) patch(c, P, [[-2800 + k * 5200, z + 2600], [2000 + k * 5200, z + 4600], [2000 + k * 5200, z + 4600 + 5800], [-2800 + k * 5200, z + 2600 + 5800]], '#ffc070', 0.3 * (1 - g), 2, 'lighter', FLOOR + 8); }
    const items = [], put = (M, at, turn1, far) => items.push({ d: hypot(...sub(at, P.pos)) + (far || 0), draw: () => paint(faces(c, P, M, { at, turn: turn1 }, B)) });
    if (north) {
      paint(faces(c, P, frontMesh(), { at: [0, 0, 0] }, B).map(f => f));
      const bq = [[-6100, 1240, FRONT - 120], [16500, 1240, FRONT - 120], [16500, 9060, FRONT - 120], [-6100, 9060, FRONT - 120]]; c.save(); model.pin(c, P, bq, boardPic(), { nu: 6, nv: 2, cols: [0, 1, 2, 3].map(() => [lerp(0.98, 0.5, g), lerp(0.9, 0.42, g), lerp(0.8, 0.62, g)]) }); c.restore();
      paint(faces(c, P, lecternOnly(), {}, B)); clock(c, P, [2600, 11400, FRONT - 260], 1080, T, g);
    }
    if (south) paint(faces(c, P, backMesh(), {}, B));
    paint(faces(c, P, eastMesh(), {}, B));
    // Sills, posts, curtains.
    for (const z of POSTS) { put(postMesh(), [WALLX + 60, 0, z]); put(curtain(), [WALLX + 620, 0, z - 80], [0, 0.03 * sin(T * 0.7 + z), 0.012 * sin(T * 0.9 + z * 0.3)], -500); }
    for (let i = 0; i < 4; i++) { const z = (POSTS[i] + POSTS[i + 1]) / 2; put(frameMesh(), [WALLX + 60, 0, z], null, 400); }
    // The other desks.
    for (let j = 1; j >= -2; j--) for (let i = 0; i < 4; i++) { if (!i && !j) continue; const at = [i * 7300 - (i ? 0 : 0), -30 - 40 * noise(i * 3 + j), j * 7700 + 260 * (noise(i + j * 5) - 0.5)]; if (P.view(at)[2] < -3500) continue; put(deskSet(), at, [0, 0.05 * (noise(i * 5 + j) - 0.5), 0]); }
    items.sort((a, b) => b.d - a.d); for (const i of items) i.draw();
    // The sun's shafts through the room, with dust in them.
    const day = 1 - g; if (day > 0.03) lay(c, () => { for (let i = 0; i < 4; i++) { const z = POSTS[i + 1] + 900, dz = 3300, dx = 9800; for (const k of LITE ? [0.5] : [0.25, 0.75]) { const z1 = z + 6000 * k; flat(c, P, [[WALLX, SILL, z1], [WALLX, LINTEL, z1], [WALLX + dx, LINTEL - 5600, z1 + dz], [WALLX + dx, SILL - 5000, z1 + dz]], () => runA(c, P, [WALLX, 5000, z1], [WALLX + dx, 0, z1 + dz], '#ffb868', 0.16 * day, 0)); } } });
  }
  // The lectern again, over the board's picture.
  const lecternOnly = lazy(() => { const M = frontMesh(), F = M.F.filter(f => f.v.every(i => M.V[i][2] < FRONT - 300 && M.V[i][1] < 2600)); return { V: M.V, F }; });
  const postMesh = lazy(() => box(420, LINTEL - SILL + 400, 620, wallM, [0, (LINTEL + SILL) / 2, 0]));
  const frameMesh = lazy(() => { const w = 7700, al = mats.metal('#c9b9a4', { metal: 0.2 }); return join(box(240, 200, w, al, [0, SILL, 0]), box(240, 200, w, al, [0, LINTEL, 0]), box(160, 130, w, al, [0, 6900, 0]), ...[-0.25, 0, 0.25].map(k => box(170, LINTEL - SILL, 150, al, [0, (LINTEL + SILL) / 2, k * w])), box(1000, 170, w + 800, wood, [420, SILL - 120, 0]),
    ...list(2, i => join(move(lathe([[230, 0], [330, 520], [360, 540], [360, 620], [0, 600]], 9, mats.matte('#b8593a'), { hard: true }), { at: [430, SILL - 30, 1500 - 3300 * i] }), ...list(7, j => move(ball(1, leafM, 6, 4), { scale: [170, 420, 60], turn: [0.7, j * 0.9, 0], at: [430 + 260 * sin(j * 0.9), SILL + 800 + 130 * (j % 2), 1500 - 3300 * i + 260 * cos(j * 0.9)] }))))); });
  function clock(c, P, at, r, T, g) {
    const q = P.proj(at); if (!q) return; const s = r * P.f / q[2] / 100; c.save(); c.translate(q[0], q[1]); c.scale(s, s);
    disc(c, 4, 6, 112, rgba(black, 0.25)); disc(c, 0, 0, 110, tint('#7a4426', '#2a1838', g)); disc(c, 0, 0, 97, fade(c, -60, -70, 60, 80, tint('#fffdf0', '#a99ac8', g), tint('#e8d3ac', '#6a5a90', g)));
    c.strokeStyle = '#2a2030'; for (let i = 0; i < 12; i++) { const a = i * tau / 12; c.lineWidth = i % 3 ? 4 : 9; c.beginPath(); c.moveTo(cos(a) * 88, sin(a) * 88); c.lineTo(cos(a) * 74, sin(a) * 74); c.stroke(); }
    const hand = (a, l, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(-sin(a) * 12, cos(a) * 12); c.lineTo(sin(a) * l, -cos(a) * l); c.stroke(); };
    hand((4 + (38 + T / 60) / 60) / 12 * tau, 48, 10, '#2a2030'); hand((38 + T / 60) / 60 * tau, 74, 7, '#2a2030'); hand(floor(T) / 60 * tau + 0.1 * rise(frac(T), 0, 0.12), 80, 2.6, coral); disc(c, 0, 0, 6, coral); c.restore();
  }
  // ---- Our desk: its top is y = -16, the page of the notebook y = 0. ----
  const DX = 2350, DZ0 = -1300, DZ1 = 1750, TOP = -16, PX = 1030, PZ = 760;
  const hull2 = pts => { const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]), half = q => { const h = []; for (const v of q) { while (h.length > 1 && (h[h.length - 1][0] - h[h.length - 2][0]) * (v[1] - h[h.length - 2][1]) - (h[h.length - 1][1] - h[h.length - 2][1]) * (v[0] - h[h.length - 2][0]) <= 0) h.pop(); h.push(v); } h.pop(); return h; }; return [...half(p), ...half(p.reverse())]; };
  // The shadow a solid throws on the desk: its corners sent along the sunlight, and the shape round them.
  const cast = (pts, level = TOP) => hull2(pts.map(p => { const h = max(0, p[1] - level); return [p[0] - SUN[0] / SUN[1] * h, p[2] - SUN[2] / SUN[1] * h]; }));
  const boxPts = (at, R, w, h, d, s = 1) => [0, 1, 2, 3, 4, 5, 6, 7].map(i => at3(at, R, s, [(i & 1 ? 0.5 : -0.5) * w, i & 2 ? h : 0, (i & 4 ? 0.5 : -0.5) * d]));
  const shadeOf = (c, P, H, a, level = TOP + 0.5, col = '#2a1220') => { if (a <= 0.01 || H.length < 3) return; const cx = H.reduce((s, p) => s + p[0], 0) / H.length, cz = H.reduce((s, p) => s + p[1], 0) / H.length; for (const g of LITE ? [1] : [1.05, 0.96]) flat(c, P, H.map(([x, z]) => [cx + (x - cx) * g, level, cz + (z - cz) * g]), rgba(col, LITE ? a : a * 0.56)); };

  // Block letters as a pupil prints them, each a few strokes in a box one high and 0.62 wide.
  const ABC = { I: [[[0.3, 0], [0.3, 1]]], W: [[[0, 1], [0.15, 0], [0.31, 0.7], [0.47, 0], [0.62, 1]]], L: [[[0.08, 1], [0.08, 0], [0.56, 0]]], N: [[[0.06, 0], [0.06, 1], [0.54, 0], [0.54, 1]]], O: [[[0.3, 1], [0.05, 0.75], [0.05, 0.25], [0.3, 0], [0.56, 0.25], [0.56, 0.75], [0.3, 1]]], T: [[[0, 1], [0.6, 1]], [[0.3, 1], [0.3, 0]]], R: [[[0.06, 0], [0.06, 1], [0.45, 0.95], [0.5, 0.7], [0.4, 0.52], [0.06, 0.5], [0.56, 0]]], A: [[[0, 0], [0.3, 1], [0.6, 0]], [[0.12, 0.36], [0.48, 0.36]]], C: [[[0.56, 0.85], [0.3, 1], [0.05, 0.7], [0.05, 0.3], [0.3, 0], [0.56, 0.15]]], E: [[[0.56, 1], [0.06, 1], [0.06, 0], [0.56, 0]], [[0.06, 0.52], [0.46, 0.52]]], S: [[[0.55, 0.88], [0.3, 1], [0.08, 0.8], [0.14, 0.58], [0.48, 0.42], [0.54, 0.2], [0.3, 0], [0.05, 0.13]]], D: [[[0.06, 0], [0.06, 1], [0.38, 0.9], [0.56, 0.5], [0.38, 0.1], [0.06, 0]]] };
  function printed1(text, x, z, size, wob = 0, seed = 0, tilt = 0) {
    const out = []; let k = 0;
    for (const ch of text) { const g = ABC[ch]; k++; if (g) for (const s of g) out.push(s.map(([u, v], j) => { const px = x + (k - 1) * size * 0.86 + u * size + wob * (noise(k * 7 + j + seed) - 0.5), pz = z + v * size + wob * (noise(k * 5 + j * 3 + seed) - 0.5) + tilt * (k - 1) * size; return [px, pz]; })); }
    return out;
  }
  const LINES = lazy(() => list(5, r => printed1(['I WILL NOT RACE IN CLASS', 'I WILL NOT RACE IN CLASS', 'I WILL NOT RACE IN CLASS', 'I WILL NOT RACE IN CLASS', 'I WILL NOT RA'][r], -770, 640 - r * 72, 46, 7, r * 31, 0.0016 * (r - 2))).flat());
  const RULES = lazy(() => { const L = []; for (let z = -688; z < 740; z += 72) L.push(list(9, i => [lerp(-PX + 12, PX - 12, i / 8), z])); return L; });
  const circle = (x, z, r, n = 16, a0 = 0, a1 = tau) => list(n + 1, i => { const a = lerp(a0, a1, i / n); return [x + r * cos(a), z + r * sin(a)]; });
  // What a bored pupil draws in a margin: a car, a star, a rocket, a chessboard of noughts and crosses, a sleeping cat.
  const DOODLES = lazy(() => { const o = [], at = (x, z, s, L) => o.push(...L.map(r => r.map(([a, b]) => [x + a * s, z + b * s])));
    at(735, 560, 1, [[[-90, 0], [-90, 30], [-50, 38], [-28, 70], [40, 70], [62, 38], [100, 30], [100, 0], [-90, 0]], circle(-48, 0, 19), circle(56, 0, 19), [[-20, 62], [-20, 40], [48, 40]], [[-150, 50], [-110, 50]], [[-160, 26], [-112, 26]]]);
    at(860, 120, 1, [list(11, i => [58 * (i % 2 ? 0.42 : 1) * cos(PI / 2 + i * PI / 5), 58 * (i % 2 ? 0.42 : 1) * sin(PI / 2 + i * PI / 5)])]);
    at(850, -560, 1, [[[-30, 90], [-30, -80]], [[30, 90], [30, -80]], [[-90, 34], [90, 34]], [[-90, -26], [90, -26]], [[-84, 88], [-40, 44]], [[-40, 88], [-84, 44]], circle(0, 4, 20), [[42, -34], [84, -76]], [[84, -34], [42, -76]], circle(60, 62, 20)]);
    at(-905, -560, 1, [circle(0, 0, 60, 12, 0.3, 5.6), [[-40, 48], [-52, 84], [-14, 62]], [[16, 60], [46, 84], [44, 42]], [[-24, 12], [-10, 6], [-2, 14]], [[14, 14], [24, 6], [36, 12]], [[60, -20], [96, 0], [90, 36]]]);
    at(-905, 80, 1, [[[-22, -60], [-22, 26], [0, 74], [22, 26], [22, -60], [-22, -60]], [[-22, -30], [-46, -66], [-22, -56]], [[22, -30], [46, -66], [22, -56]], circle(0, 14, 11, 10), [[-10, -66], [0, -104], [10, -66]]]);
    return o; });
  const GRAIN = lazy(() => list(some(44, 0.6), i => { const z = lerp(DZ0 + 20, DZ1 - 20, noise(i * 1.7)), a = noise(i + 7), n = 9, x0 = i % 3 ? -DX : lerp(-DX, 200, noise(i + 40)), x1 = i % 3 ? DX : x0 + 1500 + 700 * a; return list(n + 1, j => { const x = lerp(x0, x1, j / n), k = Math.exp(-(((x - 1500) / 420) ** 2)) * 90 * Math.exp(-(((z + 200) / 260) ** 2)) * sign(z + 200); return [x, z + 16 * sin(x * 0.002 + i) + 7 * sin(x * 0.007 + i * 2) + k]; }); }));
  // Old carvings in the wood: initials, a heart, a tally of days.
  const CARVED = lazy(() => [...circle(1700, -300, 0, 1).slice(0, 0).map(() => []), ...printed1('S', 1640, -330, 110), ...printed1('A', 1820, -330, 110), [[1420, -240], [1370, -190], [1330, -230], [1420, -350], [1510, -230], [1470, -190], [1420, -240]], ...list(4, i => [[-1900 + i * 42, -960], [-1890 + i * 42, -830]]), [[-1930, -870], [-1735, -920]], ...list(4, i => [[-1690 + i * 42, -960], [-1680 + i * 42, -830]]), [[-1500, 1610], [-900, 1540]]]);
  const CLIPS = lazy(() => [[-1240, -1010, 0.4], [-1120, -920, 1.7], [-1350, -900, 2.6], [1250, -1130, 0.9], [2050, 210, 2.2], [420, 1130, 0.3]].map(([x, z, a]) => [[-46, 14], [40, 14], [54, 0], [40, -14], [-34, -14], [-44, -4], [-34, 7], [30, 7]].map(([u, v]) => [x + u * cos(a) - v * sin(a), z + u * sin(a) + v * cos(a)])));
  const SHAVINGS = lazy(() => list(14, i => circle(-1990 + 300 * noise(i), 10 + 170 * noise(i + 5), 20 + 16 * noise(i + 8), 6, noise(i) * 6, noise(i) * 6 + 3.6)));

  // ---- The things on it. ----
  const book = (w, h, d, col, o = {}) => { const M = mats.paint(col, { spec: 0.25 }), pg = mats.matte('#f4e6c4'); const lay1 = o.lay || 0; return join(over(box(w, 9, d, M, [0, 5, 0]), lay1), over(box(w - 26, h - 18, d - 30, pg, [-8, h / 2, 0], null, { sides: { front: { m: pg, d: pagesOf }, right: { m: pg, d: pagesOf } } }), lay1 + 90), over(box(w, 9, d, M, [0, h - 5, 0]), lay1 + 560), over(box(14, h, d, M, [-w / 2 + 5, h / 2, 0], null, { sides: { left: { m: M, d: (c, at) => { for (const u of [0.12, 0.2, 0.86]) line(c, [at(u, 0), at(u, 1)], gold, 2); } } } }), lay1 + 180), over(box(w * 0.56, 3, d * 0.3, mats.matte(o.tag || '#fff3d2'), [0, h, d * 0.16]), lay1 + 640), over(box(w * 0.7, 3, 16, mats.matte(gold), [0, h, -d * 0.3]), lay1 + 640)); };
  const pagesOf = (c, at, o) => { if (o.px < 60) return; c.globalAlpha *= 0.4; for (const v of [0.25, 0.5, 0.75]) line(c, [at(0, v), at(1, v)], '#8a6a4a', 1); };
  const RAMP = { a: [2190, 700], b: [1090, 345], h: 318, w: 250 }; RAMP.len = hypot(RAMP.b[0] - RAMP.a[0], RAMP.b[1] - RAMP.a[1]); RAMP.dir = [(RAMP.b[0] - RAMP.a[0]) / RAMP.len, (RAMP.b[1] - RAMP.a[1]) / RAMP.len]; RAMP.yaw = atan2(-RAMP.dir[0], -RAMP.dir[1]); RAMP.tip = atan2(RAMP.h - 14, RAMP.len);
  const booksMesh = lazy(() => join(move(book(560, 104, 470, '#a52a30'), { turn: [0, 0.05, 0] }), move(book(530, 92, 450, '#1f6b6a', { tag: '#ffe08a', lay: 1000 }), { at: [8, 105, 4], turn: [0, -0.07, 0] }), move(book(500, 84, 430, '#3c3f86', { lay: 2000 }), { at: [-6, 198, -4], turn: [0, 0.04, 0] })));
  const wallBooks = lazy(() => join(...list(6, i => { const w = 90 + 50 * noise(i * 3), h = 620 + 130 * noise(i + 2); return move(join(box(w, h, 470, mats.paint(['#c2433a', '#2f6b8f', '#e0a83a', '#4b7a4a', '#7a4a8a', '#c9c0ae'][i], { spec: 0.25 }), [0, h / 2, 0]), box(w - 18, 10, 440, mats.matte('#f4e6c4'), [0, h - 2, 4]), over(box(w * 0.66, h * 0.2, 4, mats.matte('#fff1cf'), [0, h * 0.7, -236]), 12), over(box(w, 16, 5, mats.matte(gold), [0, h * 0.16, -236]), 12)), { at: [i * 128, 0, 0], turn: [0, 0, i === 5 ? 0.16 : 0] }); })));
  const rulerMesh = lazy(() => { const m = mats.paint('#eebf62', { spec: 0.35 }), L = RAMP.len + 60, n = 9; return join(...list(n, i => box(RAMP.w, 14, L / n + 0.5, m, [0, 0, -L / 2 + (i + 0.5) * L / n])), ...list(n, i => box(14, 4, L / n + 0.5, mats.metal('#c9ccd2'), [-RAMP.w / 2 + 5, 8, -L / 2 + (i + 0.5) * L / n]))); });
  const bottleMesh = lazy(() => join(box(210, 200, 210, mats.glass('#2a2450', { alpha: 1, metal: 0.25, spec: 1.4 }), [0, 100, 0], null, { bevel: 26 }), over(box(150, 90, 6, mats.matte('#fff0cc'), [0, 100, -106]), 10), over(box(100, 10, 7, mats.matte(ink), [0, 112, -108]), 16), over(box(70, 10, 7, mats.matte(printed), [0, 86, -108]), 16), move(lathe([[62, 0], [62, 46], [72, 48], [72, 60], [54, 60]], 12, mats.glass('#3a3270', { alpha: 1 }), { hard: true }), { at: [0, 200, 0] }), move(lathe([[0, 0], [50, 0]], 12, mats.matte(ink)), { at: [0, 258, 0] })));
  const capMesh = lazy(() => lathe([[0, 0], [78, 0], [80, 70], [70, 78], [0, 78]], 12, mats.paint('#22202c'), { hard: true }));
  const pen = (len, r, col, o = {}) => join(lathe([[1, 0], [r * 0.34, r * 1.1], [r, r * 3.6]], 6, mats.matte(o.tip || '#eec48e'), { hard: true }), move(lathe([[0, 0], [r * 0.3, r * 0.95]], 6, mats.matte(o.lead || '#2b2733')), { at: [0, -1, 0] }), move(lathe([[r, 0], [r, len - r * 6.2]], 6, mats.paint(col), { hard: true }), { at: [0, r * 3.6, 0] }), move(lathe([[r * 1.04, 0], [r * 1.04, r * 1.5]], 8, mats.metal('#d9b25a')), { at: [0, len - r * 2.7, 0] }), move(lathe([[r * 0.98, 0], [r * 0.98, r * 1.3], [r * 0.6, r * 1.7], [0, r * 1.7]], 8, mats.matte('#e8788a')), { at: [0, len - r * 1.2, 0] }));
  const pencil = lazy(() => pen(760, 25, '#f0a92c'));
  const cupMesh = lazy(() => join(lathe([[205, 0], [215, 20], [215, 540], [196, 540], [190, 60], [0, 60]], 16, mats.paint('#2f7f86'), { hard: true }), over(lathe([[218, 150], [218, 230]], 16, mats.paint('#ffe2a0')), 8), ...[[-90, 40, 0.1, -0.12, '#e24a3a', 980], [70, 90, -0.12, -0.05, '#3f86d0', 1060], [20, -90, 0.12, 0.1, '#58a05a', 900], [110, -40, 0.02, -0.16, '#f0a92c', 1000]].map(([x, z, a, b, col, h]) => move(pen(h, 24, col), { at: [x * 0.3, 60 + h, z * 0.3], turn: [PI + a, 0, b] })),
    ...sides.map(s => join(move(tube(list(10, i => [cos(i / 10 * tau) * 78, sin(i / 10 * tau) * 105, 0]), 20, 5, mats.paint('#d8443a'), { closed: true }), { at: [-60 + s * 72, 860, -20], turn: [0, 0.4, s * 0.2] }), box(34, 520, 12, mats.metal('#c9ced6'), [-60 + s * 14, 500, -20], [0, 0.4, -s * 0.06])))));
  const milkMesh = lazy(() => { const p = mats.paint('#f6f2ea', { spec: 0.3 }), b = mats.paint('#2f78c8', { spec: 0.3 }), w = 310; const side = { m: p, d: (c, at, o) => { poly(c, [at(0, 0), at(1, 0), at(1, 0.34), at(0.75, 0.42), at(0.5, 0.33), at(0.25, 0.42), at(0, 0.34)], o.ink('#2f78c8')); disc(c, ...at(0.5, 0.68).slice(0, 2), o.px * 0.14, o.ink('#e8503c')); } };
    return join(box(w, 470, w, p, [0, 235, 0], null, { sides: { front: side, left: side, right: side } }), { V: [[-w / 2, 470, -w / 2], [w / 2, 470, -w / 2], [w / 2, 470, w / 2], [-w / 2, 470, w / 2], [-w / 2, 610, 0], [w / 2, 610, 0]], F: [{ v: [0, 1, 5, 4], n: norm([0, 1, -1]), m: b }, { v: [2, 3, 4, 5], n: norm([0, 1, 1]), m: b }, { v: [1, 2, 5], n: [1, 0, 0], m: p }, { v: [3, 0, 4], n: [-1, 0, 0], m: p }] }, box(w, 74, 16, b, [0, 640, 0]), tube([[70, 560, -70], [80, 760, -90], [150, 850, -100]], 15, 6, mats.paint('#ff8a9a'))); });
  // A long soft pencil case lying open, with pens in it.
  const caseMesh = lazy(() => { const cl = mats.cloth('#3f5fa0'), li = mats.cloth('#e8c890'); return join(over(surface((u, v) => { const a = lerp(-0.2, PI + 0.2, v); return [lerp(-430, 430, u), max(2, 74 + sin(a) * -74), cos(a) * -145]; }, 6, less(8, 6), cl), -700), over(box(850, 8, 250, li, [0, 66, 0]), -300), ...[['#e24a3a', -70, 0.04], ['#2f8f7a', -10, -0.03], ['#f0a92c', 48, 0.02], ['#6a58b0', 96, -0.05]].map(([k, z, a], i) => over(move(pen(690 - i * 40, 24, k), { at: [-330 + i * 12, 92, z], turn: [0, a, -PI / 2] }), 400)), ...sides.map(s => move(tube(list(7, i => [lerp(-430, 430, i / 6), 74 + 10 * sin(i), s * 146]), 12, 5, mats.metal('#d8b04a')), {}))); });
  // A rubber in its paper sleeve: bands stacked end to end, with no faces where two meet, so none can show through another.
  const rubber = lazy(() => { const band = (y0, y1, m, w = 124, d = 80, ends0 = {}) => box(w, y1 - y0, d, m, [0, (y0 + y1) / 2, 0], null, { sides: { top: { m: null }, bottom: { m: null }, ...ends0 } }), blue = mats.paint('#2b62b8', { spec: 0.2 }), gum = mats.matte('#fbf6ea');
    return join(band(0, 31, blue, 124, 80, { bottom: gum }), band(31, 45, mats.paint('#e23c36')), band(45, 51, blue), band(51, 81, mats.matte(white)), band(81, 132, blue), over(box(124, 0.5, 80, blue, [0, 131.7, 0], null, { sides: { front: { m: null }, back: { m: null }, left: { m: null }, right: { m: null }, bottom: { m: null } } }), -30), band(132, 196, gum, 118, 74), warp(band(196, 210, gum, 118, 74, { top: gum }), (x, y, z) => y > 200 ? [x * 0.88, y, z * 0.82] : [x, y, z])); });
  const sharpener = lazy(() => join(box(130, 74, 84, mats.metal('#d8b258', { metal: 0.6 }), [0, 37, 0], null, { bevel: 10 }), over(box(120, 6, 40, mats.metal('#eef2f6'), [0, 76, -8], [0.12, 0, 0]), 8), over(box(16, 5, 16, mats.metal('#55606a'), [10, 82, -8]), 14)));
  const ballPaper = lazy(() => { const M = ball0(1, mats.matte('#fff2d4', { two: true }), 9, 6), V = M.V.map((v, i) => { const k = 0.78 + 0.42 * noise(round(v[0] * 50) + round(v[1] * 90) * 3 + round(v[2] * 70) * 7); return v.map(x => x * k); }); return { V, F: M.F.map(f => { const a = V[f.v[0]], b = V[f.v[1]], d = V[f.v[2]], e = V[f.v[3] ?? f.v[2]], n = cross(sub(d, a), sub(e, b)), l = hypot(...n); const mid1 = add(a, d); const nn = l > 1e-6 ? n.map(x => x / l) : norm(mid1); return { v: f.v, m: f.m, n: dot(nn, mid1) < 0 ? nn.map(x => -x) : nn }; }) }; });
  // The red stamp pad, its lid open behind it.
  const PAD = { at: [-1420, TOP, -470], yaw: 0.35 };
  const padMesh = lazy(() => join(box(560, 60, 420, mats.metal('#59626e', { metal: 0.4 }), [0, 30, 0], null, { bevel: 12 }), over(box(490, 16, 350, mats.cloth('#c01f2c', { spec: 0.3, gloss: 20 }), [0, 66, 0], null, { bevel: 6 }), 10), move(join(box(560, 420, 22, mats.metal('#59626e', { metal: 0.4 }), [0, 210, 0], null, { bevel: 8 }), over(box(440, 210, 4, mats.matte('#e9dcbc'), [0, 220, -13]), 8), over(box(300, 26, 5, mats.matte(printed), [0, 250, -16]), 12), over(box(220, 18, 5, mats.matte('#3a3a48'), [0, 200, -16]), 12)), { at: [0, 58, 214], turn: [-0.32, 0, 0] })));
  // Things that never move: [mesh, at, turn, size of the box that throws the shadow].
  const STILL = lazy(() => [
    [booksMesh(), [1330, TOP, 422], [0, RAMP.yaw - PI / 2 + PI, 0], [560, 282, 470]], [wallBooks(), [420, TOP, 1520], [0, 0.06, 0], null], [cupMesh(), [1750, TOP, 1420], [0, 0.5, 0], [380, 620, 380]], [milkMesh(), [1290, TOP, 1330], [0, -0.35, 0], [310, 620, 310]],
    [caseMesh(), [1620, TOP, -860], [0, 0.2, 0], [860, 110, 290]], [sharpener(), [-1830, TOP, 90], [0, 0.5, 0], [130, 74, 84]], [padMesh(), PAD.at, [0, PAD.yaw, 0], [560, 74, 420]],
    [ballPaper(), [-2080, 95, -240], [0.3, 0, 0], [180, 190, 180], 118], [ballPaper(), [2060, 70, -330], [1.3, 2, 0], [150, 160, 150], 92], [ballPaper(), [-760, 60, 1330], [2.3, 1, 0], [150, 150, 150], 84], [rubber(), [-1980, TOP, 330], [0, 0.6, 0], [120, 210, 80]]
  ].map(([M, at, turn1, b, s]) => { const R = turn(...turn1); return { M, at, R, scale: s || 1, H: b ? cast(boxPts([at[0], TOP, at[2]], turn(0, turn1[1], 0), ...b)) : cast(boxPts([at[0] + 320, TOP, at[2]], R, 760, 680, 470)), tall: b ? b[1] : 700 }; }));

  const STICKERS = [[-720, -1120, 92, 0.2, '#e23c36', 0], [60, -985, 74, 0.5, '#f6c21c', 1], [-60, -1175, 80, -0.3, '#2b7fd8', 2], [-1130, -1130, 66, 0.9, '#f2609f', 1], [1420, -110, 80, -0.4, '#36a46a', 1], [-420, 1330, 80, 0.3, '#2b7fd8', 0]];
  // The desk itself with all that lies flat on it. o: { rip (the page's wave), wet, flatInk(c) draws what is on the page }.
  function deskTop(c, P, g, T, B, o = {}) {
    const edge = tint('#7a4022', '#24142e', g), w1 = mats1.desk, corners = [[-DX, TOP, DZ0], [DX, TOP, DZ0], [DX, TOP, DZ1], [-DX, TOP, DZ1]];
    flat(c, P, [[-DX, TOP - 150, DZ0], [DX, TOP - 150, DZ0], [DX, TOP, DZ0], [-DX, TOP, DZ0]], edge); for (const s of sides) flat(c, P, [[s * DX, TOP - 150, DZ0], [s * DX, TOP - 150, DZ1], [s * DX, TOP, DZ1], [s * DX, TOP, DZ0]], edge);
    sheen(c, P, corners, w1, B);
    strokes(c, P, GRAIN(), 13, tint('#7c4222', '#1c0f26', g), { y: TOP + 0.2, a: 0.4, most: 26 }); strokes(c, P, GRAIN().map(r => r.map(([x, z]) => [x, z - 17])), 6, tint('#eda868', '#7a5aa0', g), { y: TOP + 0.2, a: 0.28, most: 14 });
    strokes(c, P, CARVED(), 12, tint('#5e2f18', '#160b20', g), { y: TOP + 0.3, a: 0.75 }); strokes(c, P, CARVED().map(r => r.map(([x, z]) => [x + 5, z - 6])), 4, tint('#f2b878', '#8a6ab0', g), { y: TOP + 0.3, a: 0.6 });
    // A test handed back, half under the notebook, and a set square.
    const test = [[620, -1210], [1240, -1130], [1140, -300], [520, -380]]; flat(c, P, test.map(([x, z]) => [x + 26, TOP + 0.4, z - 4]), rgba('#2a1220', 0.3)); flat(c, P, test.map(([x, z]) => [x, TOP + 1, z]), tint('#fbeccb', '#7a6a98', g)); { const f = (u, v) => [lerp(620, 1240, u) - 100 * v, lerp(-1210, -1130, u) + 830 * v]; strokes(c, P, [...list(7, i => list(5, j => f(0.1 + j * 0.16, 0.12 + i * 0.09))), [f(0.1, 0.9), f(0.5, 0.9)]], 5, tint('#7a7a98', '#3a3458', g), { y: TOP + 1.4, a: 0.7 }); strokes(c, P, [[f(0.62, 0.9), f(0.74, 0.9), f(0.67, 0.82), f(0.75, 0.75), f(0.66, 0.68), f(0.6, 0.71)], [f(0.8, 0.86), f(0.86, 0.91), f(0.92, 0.85), f(0.8, 0.7), f(0.93, 0.7)], list(17, i => f(0.77 + 0.2 * cos(i / 16 * tau), 0.8 + 0.15 * sin(i / 16 * tau)))], 13, printed, { y: TOP + 1.4 }); }
    { const s = [[-2180, -1180], [-1480, -1240], [-2120, -610]], inn = [[-2090, -1090], [-1740, -1120], [-2058, -800]]; for (const [q, a] of [[s, 0.36]]) flat(c, P, q.map(([x, z]) => [x, TOP + 5, z]), rgba('#5fd0a0', a)); strokes(c, P, [[...s, s[0]], [...inn, inn[0]], ...list(20, i => { const u = 0.04 + i * 0.045, x = lerp(s[0][0], s[1][0], u), z = lerp(s[0][1], s[1][1], u); return [[x, z], [x + 3, z + (i % 5 ? 24 : 44)]]; })], 5, tint('#1d6f58', '#24204a', g), { y: TOP + 6 }); }
    // Stickers, and the ring a cup left.
    strokes(c, P, [circle(-330, -1110, 118, 26, 0.4, 6.1), circle(-322, -1104, 104, 20, 1.2, 5)], 9, tint('#6a3216', '#1c0f26', g), { y: TOP + 0.5, a: 0.5 });
    for (const [x, z, s, a, col, kind] of STICKERS) { const at = ([u, v]) => [x + (u * cos(a) - v * sin(a)) * s, TOP + 1, z + (u * sin(a) + v * cos(a)) * s], shape = kind === 1 ? list(10, i => [(i % 2 ? 0.5 : 1.12) * cos(PI / 2 + i * PI / 5), (i % 2 ? 0.5 : 1.12) * sin(PI / 2 + i * PI / 5)]) : kind === 2 ? [[-0.2, 1.1], [0.55, 1.1], [0.2, 0.25], [0.7, 0.25], [-0.35, -1.15], [-0.05, -0.1], [-0.6, -0.1]] : circle(0, 0, 1, 18).slice(1); flat(c, P, shape.map(p => at([p[0] * 1.16, p[1] * 1.16])), tint('#fff6e6', '#9a8ac4', g)); flat(c, P, shape.map(at), tint(col, '#3a2060', g * 0.45)); if (!kind) strokes(c, P, [[[0.32, 0.55], [-0.3, 0.55], [-0.34, 0.06], [0.1, 0.12], [0.34, -0.14], [0.2, -0.5], [-0.34, -0.5]].map(p => { const q = at(p); return [q[0], q[2]]; })], s * 0.17, tint('#fff6e6', '#b0a0d8', g), { y: TOP + 2 }); }
    strokes(c, P, CLIPS(), 8, tint('#8d939c', '#4a4668', g), { y: TOP + 3 }); strokes(c, P, SHAVINGS(), 13, tint('#f4cf94', '#7a5f90', g), { y: TOP + 4 }); strokes(c, P, SHAVINGS().map(r => r.slice(1)), 4, '#c9502e', { y: TOP + 5 });
    for (const s of STILL()) shadeOf(c, P, s.H, lerp(0.42, 0.26, g));
    // The notebook: a block of pages, the ruled page on top with one corner turned up.
    const under = cast(boxPts([0, TOP, 0], turn(), 2 * PX + 30, 30, 2 * PZ + 20)); shadeOf(c, P, under, 0.4);
    const pg = tint('#fbe6d2', '#a694c4', g), side = tint('#d9bd8c', '#54406c', g);
    flat(c, P, [[-PX - 8, TOP, -PZ - 6], [PX + 10, TOP, -PZ - 6], [PX + 10, -3, -PZ - 6], [-PX - 8, -3, -PZ - 6]], side); for (const s of sides) flat(c, P, [[s * (PX + 9), TOP, -PZ - 6], [s * (PX + 9), TOP, PZ + 6], [s * (PX + 9), -3, PZ + 6], [s * (PX + 9), -3, -PZ - 6]], side);
    flat(c, P, [[-PX - 8, -3, -PZ - 6], [PX + 10, -3, -PZ - 6], [PX + 10, -3, PZ + 6], [-PX - 8, -3, PZ + 6]], tint(pg, '#b98a5a', 0.16));
    const rip = o.rip;
    if (rip) { // the page throws a wave when it is hit
      const nx = LITE ? 14 : 22, nz = LITE ? 10 : 16, m = mats1.page, Q = [], K = [], pt = (i, j) => { const x = lerp(-PX, PX, i / nx), z = lerp(-PZ, PZ, j / nz); return [x, rip(x, z), z]; };
      for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const p = pt(i, j); Q.push(P.proj(p)); K.push(model.shine(m, norm(cross(sub(pt(i, j + 1), pt(i, j - 1)), sub(pt(i + 1, j), pt(i - 1, j)))), p, B)); }
      const cells = []; for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, id = [a, a + 1, a + nx + 2, a + nx + 1], q = id.map(k => Q[k]); if (q.some(p => !p)) continue; cells.push({ d: q[0][2] + q[2][2], q, k: K[a].map((v, z) => (v + K[a + nx + 2][z]) / 2) }); }
      cells.sort((a, b) => b.d - a.d); for (const { q, k } of cells) { const col = model.css(k); poly(c, q, col, col, 1.4); }
    } else sheen(c, P, [[-PX, 0, -PZ], [PX, 0, -PZ], [PX, 0, PZ], [-PX, 0, PZ]], mats1.page, B);
    const yOf = rip ? (r => r.map(([x, z]) => [x, z, rip(x, z) + 1])) : r => r, day = lerp(0.95, 0.6, g);
    const fine = rip ? L => L.map(yOf) : L => L;
    strokes(c, P, fine(RULES()), 3.4, tint('#7f9fc4', '#4a4a86', g), { a: 0.75 * day, most: 7 }); strokes(c, P, fine([list(9, i => [-840, lerp(-PZ, PZ, i / 8)])]), 5, '#d8564e', { a: 0.8 * day });
    strokes(c, P, fine(LINES()), 5, tint('#3a4a8c', '#2a2450', g), { a: 0.85 }); strokes(c, P, fine(DOODLES()), 6, tint('#5a5468', '#2c2444', g), { a: 0.75 });
    // Two window panes of sun across the page and the desk.
    for (const [x, z, w, d] of [[-1500, -900, 760, 1750], [-560, -540, 760, 1750], [700, 60, 760, 1500]]) patch(c, P, [[x, z], [x + w, z + w * 0.42], [x + w + d * 0.42, z + w * 0.42 + d], [x + d * 0.42, z + d]].map(([a, b]) => [clamp(a, -DX, DX), clamp(b, DZ0, DZ1)]), '#ff9a4a', 0.24 * (1 - g), 3, 'lighter', 1);
    // The wire binding: loops through a row of holes.
    const loops = [], hi = []; for (let i = 0; i < 24; i++) { const z = -705 + i * 61.3; const w3 = list(6, k => [-PX - 26 + 44 * cos(k / 5 * PI), -4 + 40 * sin(k / 5 * PI), z]), q = w3.map(P.proj); if (q.some(p => !p)) { if (q.some(Boolean)) { const v = max(...w3.map(p => P.view(p)[2])), k1 = P.f / max(12, v); for (let j = 0; j < 5; j++) seg(c, P, w3[j], w3[j + 1], tint('#4a4a58', '#1a1428', g), 13 * k1); } continue; } const h = P.proj([-PX + 22, 0.8, z]); if (h) disc(c, h[0], h[1], max(0.6, 10 * P.f / h[2] * 0.7), rgba('#3a2230', 0.8)); loops.push(q); }
    for (const q of loops) { const k = P.f / q[2][2]; line(c, q, tint('#4a4a58', '#1a1428', g), 13 * k); line(c, q, tint('#d9dce4', '#8a80b4', g), 6.5 * k); line(c, q.slice(2, 5), white, 1.8 * k); }
  }
  const mats1 = { desk: mats.matte('#c98248', { spec: 0.16, gloss: 14 }), page: mats.matte('#ffeadf', { wrap: 0.4 }) };
  const curlMesh = lazy(() => surface((u, v) => { const a = u * 2.5, r = 72, along = lerp(0, 330, v), taper = 0.25 + 0.75 * sin(v * PI); return [PX - 4 - 150 * taper + r * sin(a) * taper + along * 0 + 60 * u * taper, 3 + r * (1 - cos(a)) * 0.8 * taper, -PZ + 8 + along]; }, 6, 6, mats.matte('#ffeec4', { two: true })));
  function stillThings(items, c, P, B) {
    for (const s of STILL()) { if (P.view(s.at)[2] < -500) continue; items.push({ d: hypot(...sub([s.at[0], min(P.pos[1], s.tall / 2), s.at[2]], P.pos)), draw: () => paint(faces(c, P, s.M, s, B)) }); }
    const mid1 = [(RAMP.a[0] + RAMP.b[0]) / 2, TOP + 8 + RAMP.h / 2, (RAMP.a[1] + RAMP.b[1]) / 2];
    items.push(...faces(c, P, rulerMesh(), { at: mid1, R: turn(RAMP.tip, RAMP.yaw, 0) }, B).map(f => (f.d += 30, f)));
  }
  // ---- The key: a tread wheel for a bow, a steering wheel on it. y runs up from the tip of the blade, its front at -z. ----
  const KEYH = 545, outline = pts => pts.map(([x, y]) => [x - 120, KEYH - y]).reverse();
  const keyArt = lazy(() => drawing(root.SentaiKeys.renderKey('turboranger', 'after'), 480, 1090));
  const keyMesh = lazy(() => {
    const st = mats.metal('#c9ced3', { metal: 0.5 }), brass = mats.metal('#e8b440', { metal: 0.55 }), dark = mats.metal('#6d7478');
    const bow = list(44, i => { const k = floor(i / 4), j = i % 4, a = (k + [-0.3, -0.17, 0.17, 0.3][j]) * tau / 11 - PI / 2, r = j === 0 || j === 3 ? 101 : 119; return [120 + r * cos(a), 132 + r * sin(a)]; });
    const blade = [[96, 290], [158, 290], [158, 512], [140, 536], [114, 536], [114, 516], [98, 516], [98, 500], [114, 500], [114, 478], [90, 478], [90, 462], [114, 462], [114, 440], [98, 440], [98, 424], [114, 424], [114, 402], [90, 402], [90, 386], [114, 386], [114, 364], [98, 364], [98, 348], [114, 348], [114, 326], [96, 326]];
    return join(move(plate0(outline(bow), 30, st, { bevel: 3, fan: true }), { at: [0, 0, -15] }), move(block0(56, 44, 26, st, { bevel: 3 }), { at: [0, 254, 0] }), move(block0(42, 50, 20, dark, { bevel: 2 }), { at: [0, 290, 0] }), move(plate0(outline(blade), 14, brass, { bevel: 1.6, fan: true }), { at: [0, 0, -7] }));
  });
  function keyFaces(c, P, k, B) {
    const out = faces(c, P, keyMesh(), { at: k.at, R: k.R, scale: k.s }, B), eye = sub(P.pos, add(k.at, app(k.R, [0, 400 * k.s, 0])));
    for (const f of sides) { const n = app(k.R, [0, 0, f]); if (dot(n, eye) <= 0) continue; const p = (u, v) => at3(k.at, k.R, k.s, [-f * (u - 0.5) * 240, lerp(KEYH, 0, v), f * 15.8]); out.push({ d: hypot(...eye) - 60 * k.s, draw: () => sheet(c, P, p, keyArt(), { nu: 2, nv: 4, alpha: true }) }); }
    return out;
  }

  // ---- The confiscation tin: a row of five bays behind a flap, a lid on top, and the lock on the lid's front edge. Local
  // units about the middle of its foot; its front is -z. ----
  const TIN = { at: [-1395, TOP, 985], yaw: -0.62, w: 1240, h: 400, d: 560, deck: 205 }; TIN.R = turn(0, TIN.yaw, 0); const tinP = v => at3(TIN.at, TIN.R, 1, v);
  const LOCK = [0, TIN.h + 34, -TIN.d / 2 + 74];
  const tagPic = lazy(() => texture(520, 120, (c, w, h) => { c.fillStyle = '#fff0cc'; c.fillRect(0, 0, w, h); c.strokeStyle = c.fillStyle = printed; c.lineWidth = 6; c.strokeRect(14, 14, w - 28, h - 28); c.font = '900 66px monospace'; c.textAlign = 'center'; c.fillText('CONFISCATED', w / 2, 82, w - 60); }));
  const tinParts = lazy(() => {
    const { w, h, d, deck } = TIN, body = mats.metal('#6fa8b2', { metal: 0.22 }), inside = mats.matte('#2b2a3a'), trim = mats.metal('#c9b27a', { metal: 0.5 }), shelf = mats.metal('#8d98a4', { metal: 0.3 }), W2 = w / 2, D2 = d / 2;
    const rivets = (nu, nv) => (c, at, o) => { if (o.px < 60) return; for (let i = 0; i <= nu; i++) for (const v of nv) { const u = lerp(0.03, 0.97, i / nu), p = at(u, v), q = at(u + 0.01, v), r = 0.5 * hypot(q[0] - p[0], q[1] - p[1]); if (abs(p[0]) < vX * 1.1 && abs(p[1]) < vY * 1.1 && r < 60) disc(c, p[0], p[1], max(0.6, r), o.ink('#d8c490')); } };
    // Each bay door has a frame and a band in the colour of the car behind it.
    const door = i => (c, at, o) => { if (o.px < 16) return; poly(c, [at(0.1, 0.14), at(0.9, 0.14), at(0.9, 0.3), at(0.1, 0.3)], o.ink(light(COL[i], i === 1 ? 0.25 : 0))); for (const v of [0.46, 0.62, 0.78]) line(c, [at(0.1, v), at(0.9, v)], rgba('#0c2028', 0.45), max(0.8, min(1600, o.px) * 0.012)); line(c, [at(0.04, 0.06), at(0.96, 0.06), at(0.96, 0.94), at(0.04, 0.94), at(0.04, 0.06)], rgba('#0c2028', 0.6), max(1, min(1600, o.px) * 0.014)); };
    const sideFace = { m: body, d: rivets(5, [0.06, 0.94]) };
    return {
      // walls: back, two ends, floor, shelf and bay walls, with thickness
      shell: join(over(box(w, h, 14, body, [0, h / 2, D2 - 7], null, { sides: { back: { m: body, d: rivets(12, [0.06, 0.94]) }, front: inside } }), -700), ...sides.map(s => box(14, h, d, body, [s * (W2 - 7), h / 2, 0], null, { sides: { left: s < 0 ? sideFace : { m: inside, bias: -500 }, right: s > 0 ? sideFace : { m: inside, bias: -500 } } })), over(box(w - 20, 8, d - 14, inside, [0, 4, 0]), -600), over(box(w - 20, 12, d - 14, shelf, [0, deck, 0]), -420), ...[-1.5, -0.5, 0.5, 1.5].map(k => over(box(10, deck, d - 40, shelf, [k * 238, deck / 2, 10]), -450))),
      front: join(box(w - 20, h - deck, 12, body, [0, (h + deck) / 2, -D2 + 6], null, { sides: { back: inside, front: { m: body, d: rivets(12, [0.12, 0.88]) } } }), over(box(520, 120, 5, mats.matte('#fff0cc', { emit: 0.25 }), [0, 312, -D2 - 2], [0, 0, -0.03], { sides: { front: { tex: tagPic(), cut: [5, 2] } } }), 70)),
      flap: join(...list(5, i => box(w / 5 - 0.5, deck - 6, 12, body, [(i - 2) * w / 5, (deck - 6) / 2, 0], null, { sides: { back: shelf, front: { m: body, d: door(i) } } })), ...sides.map(s => box(60, 40, 22, trim, [s * 520, 20, -4]))),
      lid: join(box(w + 24, 30, d + 24, body, [0, 15, -D2], null, { sides: { bottom: inside, top: { m: body, d: (c, at, o) => { for (const [a, b, e, f] of [[0.05, 0.1, 0.95, 0.1], [0.95, 0.1, 0.95, 0.9], [0.95, 0.9, 0.05, 0.9], [0.05, 0.9, 0.05, 0.1]]) line(c, [at(a, b), at(e, f)], o.ink('#7fb0b8'), max(1, min(2400, o.px) * 0.006)); } } } }), box(w + 24, 34, 10, body, [0, -10, -d - 8]), ...sides.map(s => box(90, 44, 26, trim, [s * 500, -4, -d - 6]))),
      // what stands on the lid: only drawn while its top can be seen
      lidTop: join(over(box(250, 24, 120, trim, [0, 40, -d + 74], null, { bevel: 6 }), 8), over(box(60, 5, 16, mats.matte('#171420'), [0, 54, -d + 74]), 20), tube(list(9, i => [-150 + 300 * i / 8, 30 + 74 * sin(i / 8 * PI), -D2]), 13, 6, trim))
    };
  });
  // o: open (0-1, the flap), up (0-1, the lid), lamp (0-1). Returns faces; the bays' light is added after.
  function tinFaces(c, P, B, o = {}) {
    const t = tinParts(), { d, h } = TIN, R = TIN.R, out = [];
    for (const f of faces(c, P, t.shell, { at: TIN.at, R }, B)) out.push(f);
    // the front plate hides what stands in the open tin; with the lid shut the lid's lip lies over it
    const on = lerp(-150, 330, rise(o.up || 0, 0, 0.12)); for (const f of faces(c, P, t.front, { at: TIN.at, R }, B)) { f.d -= on; out.push(f); }
    out.push(...faces(c, P, t.flap, { at: tinP([0, 6, -d / 2 - 2]), R: mul(R, turn(-(PI / 2 + 0.035) * (o.open || 0), 0, 0)) }, B).map(f => { if ((o.open || 0) < 0.03) f.d -= 330; return f; }));
    const lid = lidPlace(o.up || 0), top = lidP(o.up || 0, [0, h + 30, 0]); out.push(...faces(c, P, t.lid, lid, B));
    if ((o.up || 0) < 0.35 || dot(sub(P.pos, top), app(lid.R, [0, 1, 0])) > 0) out.push(...faces(c, P, t.lidTop, lid, B));
return out;
  }
  const lidPlace = up => ({ at: tinP([0, TIN.h, TIN.d / 2]), R: mul(TIN.R, turn(1.92 * up, 0, 0)) }), lidP = (up, v) => { const p = lidPlace(up); return at3(p.at, p.R, 1, [v[0], v[1] - TIN.h, v[2] - TIN.d / 2]); };
  const BAY = i => tinP([(i - 2) * 240, 14, 20]); // where car i waits

  // ---- The five cars. Nose at -z, wheels on y = 0; about 105 wide and 200 long before their scale. ----
  const CAR = 0.82, tyre = mats.matte('#23222c'), glassM = mats.glass('#16324e', { alpha: 1, metal: 0.45, spec: 1.6 }), chrome = mats.metal('#dfe4ea', { metal: 0.6 }), lampM = mats.glow('#ffe9a8'), tail = mats.glow('#ff4a3a');
  const WHEELS = [[[50, 22, -58], 22], [[50, 23, 60], 23]], carWheel = lazy(() => [22, 28, 31].map(r => join(...[move(lathe([[0, -11], [r * 0.86, -11], [r, -7], [r, 7], [r * 0.86, 11], [0, 11]], 14, tyre, { hard: true }), { turn: [0, 0, PI / 2] }), ...sides.map(s => over(move(lathe([[r * 0.62, 0], [r * 0.5, 2.5], [0, 1]], 10, chrome, { hard: true }), { at: [s * 11, 0, 0], turn: [0, 0, -s * PI / 2] }), 3)), ...list(LITE ? 0 : 7, i => move(block0(20, 3.4, r * 0.34, tyre, { bevel: 0 }), { at: [0, cos(i * tau / 7) * r * 0.985, sin(i * tau / 7) * r * 0.985], turn: [i * tau / 7, 0, 0] }))])));
  const wheelsOf = [{ r: 0, x: 48, f: -60, b: 58 }, { r: 1, x: 50, f: -62, b: 60 }, { r: 1, x: 49, f: -52, b: 54 }, { r: 2, x: 56, f: -60, b: 60 }, { r: 0, x: 47, f: -62, b: 62 }], RAD = [22, 28, 31];
  // A body from its side view: the outline [[z, y], ...] made w wide, narrower toward the top by taper.
  const side = (pts, w, m, taper = 0, y0 = 30) => { const n = pts.length, V = [], F = []; let A = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % n]; A += p[0] * q[1] - q[0] * p[1]; }); const p = A > 0 ? pts : [...pts].reverse(); for (const s of sides) for (const [z, y] of p) V.push([s * (w / 2 - max(0, y - y0) * taper), y, z]); const c1 = p.reduce((q, v) => [q[0] + v[0] / n, q[1] + v[1] / n], [0, 0]); for (const s of [0, 1]) { const k = V.length, x = V.slice(s * n, s * n + n).reduce((q, v) => q + v[0] / n, 0); V.push([x, c1[1], c1[0]]); for (let i = 0; i < n; i++) { const a = s * n + i, b = s * n + (i + 1) % n, v = s ? [k, b, a] : [k, a, b]; F.push({ v, n: norm([s ? 1 : -1, taper, 0]), m }); } } for (let i = 0; i < n; i++) { const j = (i + 1) % n, dz = p[j][0] - p[i][0], dy = p[j][1] - p[i][1]; F.push({ v: [i, i + n, j + n, j], n: norm([0, -dz, dy]), m }); } for (const f of F) { const a = V[f.v[0]], e = V[f.v[1]], g = V[f.v[2]], q = cross(sub(e, a), sub(g, a)); if (dot(q, f.n) > 0) f.v.reverse(); } return { V, F }; };
  const bodies = lazy(() => COL.map((col, i) => {
    const m = mats.paint(col, { spec: 0.8 }), dk = mats.plastic('#1e1f2b'), wt = mats.paint('#fff4dc'), lights = (y, z, x, w = 22, h = 12) => sides.flatMap(s => [over(box(w + 5, h + 5, 5, chrome, [s * x, y, z + 1]), 2), over(box(w, h, 6, lampM, [s * x, y, z - 1]), 5)]), rears = (y, z, x) => sides.map(s => over(box(24, 9, 5, tail, [s * x, y, z]), 4)), arches = (x, r, zs, k = m) => sides.flatMap(s => zs.map(z => move(tube(list(6, j => [0, sin(lerp(0.05, PI - 0.05, j / 5)) * (r + 7), cos(lerp(0.05, PI - 0.05, j / 5)) * (r + 7)]), 7, 4, k), { at: [s * x, r, z] })));
    if (i === 0) return join(side([[-100, 14], [-104, 26], [-92, 36], [-40, 46], [60, 48], [96, 52], [100, 40], [98, 14]], 104, m, 0.12), side([[-34, 45], [-4, 74], [36, 76], [74, 50]], 84, glassM, 0.42, 45), over(side([[-6, 73], [0, 79], [36, 80], [42, 74]], 62, m, 0.2, 72), 4), box(108, 7, 26, m, [0, 78, 88], [-0.1, 0, 0]), ...sides.map(s => box(5, 28, 15, m, [s * 40, 62, 88])), over(box(22, 2.5, 60, wt, [0, 43.5, -68], [-0.19, 0, 0]), 6), over(box(22, 2.5, 34, wt, [0, 81, 19]), 6), box(112, 6, 26, dk, [0, 14, -96]), over(box(44, 8, 4, dk, [0, 24, -104]), 3), ...lights(31, -99, 37, 24, 9), ...rears(42, 100, 36), ...arches(48, 22, [-60, 58]), ...sides.map(s => box(9, 9, 82, dk, [s * 53, 16, 0])));
    if (i === 1) return join(side([[-100, 22], [-102, 54], [-94, 62], [-52, 66], [-48, 28]], 108, m, 0.05), side([[-54, 30], [-54, 66], [-38, 108], [18, 110], [20, 30]], 104, m, 0.1, 66), over(side([[-51, 68], [-37, 102], [-2, 103], [-2, 68]], 107, glassM, 0.1, 66), 3), box(108, 34, 80, m, [0, 45, 60], null, { sides: { top: dk } }), ...sides.map(s => box(9, 24, 82, m, [s * 50, 73, 60])), box(108, 24, 8, m, [0, 73, 98]), ...sides.map(s => box(8, 46, 8, chrome, [s * 40, 100, 27])), box(90, 8, 8, chrome, [0, 126, 27]), ...list(4, j => over(box(15, 13, 10, lampM, [-30 + j * 20, 136, 26]), 3)), box(114, 16, 12, chrome, [0, 32, -105]), ...list(5, j => over(box(4, 22, 4, chrome, [-16 + j * 8, 52, -103]), 3)), ...lights(52, -102, 38, 22, 18), ...rears(52, 103, 42), ...arches(52, 28, [-62, 60], dk), box(70, 30, 50, mats.matte('#c98a4a'), [0, 78, 62], [0, 0.2, 0]));
    if (i === 2) return join(box(92, 40, 186, m, [0, 50, 0]), box(98, 8, 70, m, [0, 71, -58]), over(box(84, 46, 6, chrome, [0, 96, -22], [0.16, 0, 0]), 1), over(box(74, 36, 8, glassM, [0, 97, -23], [0.16, 0, 0]), 4), ...sides.flatMap(s => [box(8, 66, 8, dk, [s * 42, 104, 34]), box(8, 60, 8, dk, [s * 42, 100, 84]), box(8, 8, 116, dk, [s * 42, 134, 32]), box(30, 34, 22, mats.matte('#7a5a3c'), [s * 22, 84, 26]), box(30, 14, 34, mats.matte('#7a5a3c'), [s * 22, 72, 6])]), box(92, 8, 8, dk, [0, 134, 88]), box(92, 8, 8, dk, [0, 134, -22]), move(lathe([[0, -9], [28, -9], [31, -4], [31, 4], [28, 9], [0, 9]], 12, tyre, { hard: true }), { at: [0, 66, 104], turn: [PI / 2, 0, 0] }), over(move(lathe([[14, 0], [0, 2]], 10, chrome), { at: [0, 66, 113], turn: [PI / 2, 0, 0] }), 4), ...list(6, j => over(box(6, 22, 4, dk, [-20 + j * 8, 52, -94]), 3)), ...lights(54, -95, 34, 20, 20), box(104, 12, 10, dk, [0, 32, -100]), ...rears(48, 95, 40), ...arches(48, 28, [-52, 54]));
    if (i === 3) return join(side([[-104, 34], [-84, 44], [-20, 58], [40, 62], [74, 52], [74, 28], [-60, 26]], 54, m, 0.06), ...sides.flatMap(s => [rod([s * 24, 58, -18], [s * 26, 116, 14], 5, dk), rod([s * 26, 116, 14], [s * 24, 60, 72], 5, dk), rod([s * 26, 30, -60], [s * 54, 30, -60], 4.5, chrome), rod([s * 26, 44, 60], [s * 54, 30, 60], 5, chrome), rod([s * 27, 74, -6], [s * 26, 92, 44], 4, dk)]), rod([-26, 116, 14], [26, 116, 14], 5, dk), box(44, 34, 40, chrome, [0, 62, 74]), ...sides.map(s => tube([[s * 14, 72, 84], [s * 18, 86, 104], [s * 18, 96, 118]], 6, 6, chrome)), box(42, 40, 12, mats.matte('#2b2a34'), [0, 78, 26], [-0.2, 0, 0]), box(118, 6, 30, m, [0, 124, 40], [-0.16, 0, 0]), over(box(16, 2.5, 60, wt, [0, 51, -54], [-0.2, 0, 0]), 5), ...lights(46, -92, 19, 16, 16), ...rears(56, 98, 14));
    return join(side([[-98, 18], [-102, 40], [-92, 50], [-46, 54], [-20, 92], [82, 92], [98, 54], [100, 18]], 100, m, 0.1, 50), over(side([[-41, 56], [-17, 87], [78, 87], [91, 56]], 103, glassM, 0.1, 50), 3), ...[2, 46].flatMap(z => sides.map(s => over(box(4, 34, 9, m, [s * 49.6, 72, z], [0, 0, s * 0.1]), 7))), over(box(86, 28, 5, glassM, [0, 72, -34], [0.72, 0, 0]), 5), over(box(82, 26, 5, glassM, [0, 73, 92], [-0.42, 0, 0]), 5), ...sides.map(s => box(5, 6, 92, chrome, [s * 36, 99, 32])), box(60, 20, 46, mats.paint('#7fd0c8'), [0, 109, 34], [0, 0.05, 0]), over(box(103, 5, 170, wt, [0, 44, 4]), 4), box(108, 12, 10, chrome, [0, 24, -101]), ...lights(40, -102, 35, 20, 14), ...rears(42, 101, 38), ...arches(47, 22, [-62, 62]));
  }));
  const carHull = list(8, i => [(i & 1 ? 1 : -1) * 52, i & 2 ? 84 : 4, (i & 4 ? 1 : -1) * 92]);
  // q: { at, R, spin (how far the wheels have rolled), steer, on (0-1, headlights), s }. Pushes faces; returns nothing.
  function carFaces(items, c, P, B, i, q) {
    const s = q.s || CAR, w = wheelsOf[i], add1 = (M, at, R) => { for (const f of faces(c, P, M, { at, R, scale: s }, B)) items.push(f); };
    add1(bodies()[i], at3(q.at, q.R, s, [0, q.bob || 0, 0]), q.R); const r = RAD[w.r];
    for (const x of sides) for (const z of [w.f, w.b]) add1(carWheel()[w.r], at3(q.at, q.R, s, [x * w.x, r, z]), mul(q.R, turn(0, z < 0 ? q.steer || 0 : 0, 0).length ? mul(turn(0, z < 0 ? q.steer || 0 : 0, 0), turn(-(q.spin || 0) / r, 0, 0)) : q.R));
  }
  const LAMPY = [31, 52, 54, 46, 40], LAMPX = [37, 38, 34, 19, 35], LAMPZ = [-101, -104, -97, -94, -104];
  function carGlow(c, P, i, q) { // headlights, and their two beams when it is dark
    const s = q.s || CAR, on = q.on ?? 1; if (on <= 0.01) return; const n = app(q.R, [0, 0, -1]);
    for (const x of sides) { const p = at3(q.at, q.R, s, [x * LAMPX[i], LAMPY[i], LAMPZ[i]]), v = sub(P.pos, p), k = dot(n, v) / hypot(...v); if (k > 0) spot(c, P, p, 60 * s * (0.6 + k), '#ffd890', 0.85 * on * min(1, k * 2)); else { const b = at3(q.at, q.R, s, [x * 38, 48, 100]); spot(c, P, b, 24 * s, coral, 0.6 * on); } }
  }
  function carBeam(c, P, i, q, a, len = 520) { if (a <= 0.01) return; const s = q.s || CAR, A = at3(q.at, q.R, s, [0, 0, -96]), d = app(q.R, [0, 0, -1]), r = app(q.R, [1, 0, 0]); patch(c, P, [[-40, 0], [40, 0], [150, len], [-150, len]].map(([x, l]) => [A[0] + r[0] * x + d[0] * l, A[2] + r[2] * x + d[2] * l]), '#ffdf9a', a, LITE ? 1 : 3, 'lighter', max(1.2, q.at[1] + 1)); }
  const carShade = (c, P, q, a) => shadeOf(c, P, cast(carHull.map(v => at3(q.at, q.R, q.s || CAR, v)), q.floor ?? 0), a, (q.floor ?? 0) + 0.8);

  // ---- The fairy: a slip of a girl in a dress of folded paper, with four wings of tracing paper. About 95 tall. ----
  const fairyBody = lazy(() => { const skin = mats.cloth('#ffdcc0', { rim: 0.5 }), dress = mats.matte('#eafff6', { two: true, emit: 0.12 }), hair = mats.cloth('#3fae96', { rim: 0.6 }), dk = mats.matte('#20303a'); return join(lathe([[25, 0], [15, 20], [8, 34], [6, 40]], 9, dress, { hard: true }), over(lathe([[8.6, 30], [8.6, 34]], 9, mats.matte(gold)), 2), move(ball(15, skin, 12, 8), { at: [0, 57, 0] }), over(move(ball(16.6, hair, 12, 8), { at: [0, 60, 4], scale: [1.02, 0.98, 0.98] }), -1), move(ball(8, hair, 8, 5), { at: [0, 78, 4] }), ...sides.flatMap(s => [over(move(ball(2.3, dk, 6, 4), { at: [s * 5.6, 56, -14] }), 6), over(box(3.4, 1.2, 1, mats.matte('#ff9a8a'), [s * 8.6, 51, -12.4]), 5), tube([[s * 7, 37, 0], [s * 17, 30, -7], [s * 21, 35, -16]], 2.6, 5, skin), tube([[s * 5, 4, 0], [s * 6, -12, 2], [s * 5, -24, 6]], 3, 5, skin), move(ball(5, hair, 6, 4), { at: [s * 15, 48, 5], scale: [1, 1.7, 1] })]), over(tube([[-3, 50.4, -14.2], [0, 49.4, -14.6], [3, 50.4, -14.2]], 0.7, 4, dk), 6)); });
  const wingMesh = lazy(() => { const m = mats.glass('#aaffea', { alpha: 0.62, emit: 0.55, two: true }); return [plate0([[0, 0], [16, 34], [44, 52], [62, 40], [54, 14], [24, -2]], 1.2, m, { fan: true }), plate0([[0, 0], [30, -2], [42, -18], [30, -34], [12, -24]], 1.2, m, { fan: true })]; });
  function fairyFaces(items, c, P, B, q) { // q: { at, yaw, lean, s, a }
    const s = q.s || 1, R = turn(q.lean || 0, q.yaw || 0, q.roll || 0), T = q.t || 0; if (s < 0.02) return; const n0 = items.length; items.push(...faces(c, P, fairyBody(), { at: q.at, R, scale: s }, B));
    for (const x of sides) wingMesh().forEach((M, j) => { const M1 = x > 0 ? M : wingL()[j]; items.push(...faces(c, P, M1, { at: at3(q.at, R, s, [x * 3, 36 - j * 5, 8]), R: mul(R, turn(0, x * (-0.5 - 0.55 * sin(T * 13 - j)), 0)), scale: s }, B)); });
    // at the tin's front she is in front of all of it, its big plates included
    const z = dot(sub(q.at, TIN.at), app(TIN.R, [0, 0, 1])); if (z < -TIN.d / 2 && z > -TIN.d / 2 - 420) for (let i = n0; i < items.length; i++) items[i].d -= 520;
  }
  const wingL = lazy(() => wingMesh().map(M => { const V = M.V.map(v => [-v[0], v[1], v[2]]); return { V, F: M.F.map(f => ({ ...f, v: [...f.v].reverse(), n: f.n && [-f.n[0], f.n[1], f.n[2]], N: f.N && [...f.N].reverse().map(n => [-n[0], n[1], n[2]]) })) }; }));
  function fairyGlow(c, P, q, T) { const s = q.s || 1; spot(c, P, add(q.at, [0, 40 * s, 0]), 170 * s, mint, 0.2); if (q.trail) for (let i = 1; i < 16; i++) { const p = q.trail(i * 0.09); if (p) spot(c, P, add(p, [10 * sin(i * 4), 36 * s - i * i * 0.5, 10 * cos(i * 7)]), (15 - i * 0.7) * s, i % 3 ? mint : '#fff6c0', 0.8 * (1 - i / 16)); } }

  // ---- The demon. Its face is the doodle, stood up as a mask; the rest is wet ink, on six legs that end in pen nibs. ----
  const maskLine = [[-143, 69], [-212, 191], [-196, 36], [-137, -66], [-59, -121], [0, -147], [59, -121], [137, -66], [196, 36], [212, 191], [143, 69], [70, 110], [0, 68], [-70, 110], [-143, 69]], eyeLine = d => [[17 * d, 8], [112 * d, 54], [96 * d, 4], [54 * d, -19], [17 * d, 8]], teethLine = list(9, i => [(i - 4) * 22, -51 - 29 * (i % 2)]);
  const SKETCH = lazy(() => [maskLine, eyeLine(-1), eyeLine(1), teethLine]);
  const inkM = mats.glass('#1c1238', { alpha: 1, spec: 1.7, gloss: 60, metal: 0.2, rim: 0.9 }), maskM = mats.paint('#7a4bb0', { spec: 0.35 }), maskD = mats.paint('#56308a', { spec: 0.35 }), nibM = mats.metal('#f2b23e', { metal: 0.5 });
  // A mesh of flat facets from points and triangles, lit face by face.
  const facets = (V, T) => ({ V, F: T.map(([a, b, d, m]) => { let n = norm(cross(sub(V[d], V[a]), sub(V[b], V[a]))), v = [a, b, d]; if (n[2] > 0) { n = n.map(x => -x); v = [a, d, b]; } return { v, n, m }; }) });
  const demonFace = lazy(() => {
    const rim = maskLine.slice(0, 14).map(([x, y]) => [x, y, abs(x) * 0.16 + (y > 150 ? 26 : 0)]), inn = [[0, 40, -86], [0, -20, -104], [0, -96, -70], [-78, 62, -62], [78, 62, -62], [-116, -14, -34], [116, -14, -34], [-62, -74, -52], [62, -74, -52]], V = [...rim, ...inn], o = 14, A = maskM, D1 = maskD, BACK = mats.matte('#e9d9b4');
    const T = [[0, 1, 2, A], [0, 2, o + 5, A], [2, 3, o + 5, D1], [3, 4, o + 7, D1], [3, o + 7, o + 5, A], [4, 5, o + 2, D1], [4, o + 2, o + 7, A], [5, 6, o + 2, D1], [6, o + 8, o + 2, A], [6, 7, o + 8, D1], [7, o + 6, o + 8, A], [7, 8, o + 6, D1], [8, 9, 10, A], [8, 10, o + 6, A], [10, 11, o + 4, D1], [10, o + 4, o + 6, A], [11, 12, o + 4, D1], [12, o, o + 4, A], [12, 13, o + 3, D1], [12, o + 3, o, A], [13, 0, o + 3, D1], [0, o + 5, o + 3, A], [o, o + 3, o + 1, A], [o + 3, o + 5, o + 1, D1], [o + 5, o + 7, o + 1, A], [o + 7, o + 2, o + 1, D1], [o, o + 1, o + 4, D1], [o + 4, o + 1, o + 6, A], [o + 6, o + 1, o + 8, D1], [o + 8, o + 1, o + 2, A]];
    const contour = over(tube(maskLine.slice(0, 14).map(([x, y]) => [x, y, abs(x) * 0.16 + (y > 150 ? 26 : 0) - 4]), 8, 5, mats.matte(ink), { closed: true }), 10);
    return join(facets(V, T), contour, { V: V.map(([x, y, z]) => [x * 0.98, y * 0.98, z + 9]), F: facets(V, T).F.map(f => ({ v: [...f.v].reverse(), n: f.n.map(q => -q), m: BACK })) },
      ...sides.flatMap(s => [tube(list(9, i => { const u = i / 8; return [s * (104 + 96 * sin(u * 1.7)), 70 + 210 * u, 20 - 46 * sin(u * 2.4)]; }), u => 34 * (1 - u) ** 0.8 + 1, 8, nibM), over(tube(eyeLine(s).slice(0, 4).map(([x, y]) => [x * 1.06, y + 8, -100 + abs(x) * 0.42]), 7, 5, mats.matte(ink), { closed: true }), 16)]));
  });
  const eyeMesh = lazy(() => sides.map(s => { const p = eyeLine(s).slice(0, 4).map(([x, y]) => [x * 1.06, y + 8, -103 + abs(x) * 0.42]); return facets(p, [[0, 1, 2, mats.glow('#ff6a3c')], [0, 2, 3, mats.glow('#ffb347')]]); }));
  const jawMesh = lazy(() => join(...list(7, i => { const x = (i - 3) * 27, h = 40 - abs(i - 3) * 3; return over(move(plate0([[-12, 0], [12, 0], [0, -h]], 10, mats.matte('#fff3d6')), { at: [x, -34 - abs(i - 3) * 2, -102 + abs(x) * 0.5], turn: [0, -x * 0.004, 0] }), 12); })));
  const chinMesh = lazy(() => join(...list(6, i => { const x = (i - 2.5) * 27; return over(move(plate0([[-11, 0], [0, 30], [11, 0]], 10, mats.matte('#fff3d6')), { at: [x, -96, -92 + abs(x) * 0.5] }), 12); }), tube([[-100, -84, -34], [-52, -104, -66], [0, -112, -82], [52, -104, -66], [100, -84, -34]], 17, 6, inkM)));
  const blobMesh = lazy(() => surface((u, v) => { const a = u * tau, b = (v - 0.5) * PI, k = 1 + 0.09 * sin(a * 3 + b * 4) + 0.06 * sin(a * 5 - b * 3); return [cos(a) * cos(b) * 168 * k, sin(b) * 142 * k, sin(a) * cos(b) * 158 * k + 138]; }, less(16, 10), less(10, 7), inkM, { seam: true }));
  const thigh = lazy(() => tube([[0, 0, 0], [0, 0.5, 0], [0, 1, 0]].map(p => p.map(v => v * 100)), u => 30 - 15 * u, 7, inkM)), nib = lazy(() => join(lathe([[17, 0], [18, 14], [15, 34]], 7, mats.paint('#2a2038')), facets([[-15, 34, -3], [15, 34, -3], [20, 62, -5], [-20, 62, -5], [0, 128, 0], [0, 62, -11]], [[0, 1, 5, nibM], [1, 2, 5, nibM], [0, 5, 3, nibM], [3, 5, 4, nibM], [5, 2, 4, nibM]]), move(facets([[-15, 34, -3], [15, 34, -3], [20, 62, -5], [-20, 62, -5], [0, 128, 0], [0, 62, -11]], [[0, 1, 5, nibM], [1, 2, 5, nibM], [0, 5, 3, nibM], [3, 5, 4, nibM], [5, 2, 4, nibM]]), { turn: [0, PI, 0] })));
  const globMesh = lazy(() => surface((u, v) => { const a = u * tau, b = (v - 0.5) * PI, k = 58 * (1 + 0.16 * sin(a * 2 + b * 3)); return [cos(a) * cos(b) * k, sin(b) * k, sin(a) * cos(b) * k]; }, 9, 6, mats.glass('#5a35b8', { alpha: 1, spec: 1.8, gloss: 40, metal: 0.15, rim: 1 }), { seam: true }));
  // A frame whose y axis runs from a to b.
  const along = (a, b, side1 = [0, 0, 1]) => { const y = norm(sub(b, a)); let x = cross(y, side1); x = hypot(...x) < 0.05 ? [1, 0, 0] : norm(x); const z = cross(x, y); return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]; };
  // q: { at (its middle over the page), h, s, yaw, lean, open (jaw), feet: [[x, y, z] x 6], melt }. Its legs bend at a high knee.
  function demonFaces(items, c, P, B, q, T) {
    const s = q.s; if (s <= 0.02) return; const R = turn(q.lean || 0, q.yaw || 0, (q.roll || 0) + 0.04 * sin(T * 1.7)), O = [q.at[0], q.h, q.at[2]], low = q.h < 260, kz = q.k ?? 1; let gh = 1; const put = (M, at, R1, sc = s) => { if (low) { // what is still under the page is cut off at it
        const y = M.V.map(v => at[1] + (R1[3] * v[0] + R1[4] * v[1] + R1[5] * v[2]) * sc); if (min(...y) < -3) { const n = [0, 1, 2].map(i => R1[3 + i] / (R1[i] ** 2 + R1[3 + i] ** 2 + R1[6 + i] ** 2 + 1e-9) / sc); M = { V: M.V.map((v, i) => y[i] < -2 ? add(v, n, -2 - y[i]) : v), F: M.F.filter(f => f.v.some(i => y[i] > -2)) }; if (!M.F.length) return; } } for (const f of faces(c, P, M, { at, R: R1, scale: sc }, B, gh < 1 ? { alpha: gh } : undefined)) items.push(f); };
    if ((q.bulk ?? 1) > 0.03) put(blobMesh(), at3(O, R, s, [0, 0, -60 * (1 - (q.bulk ?? 1))]), mul(R, turn(0.05 * sin(T * 2.1), 0, 0.05 * cos(T * 1.6))), s * (q.bulk ?? 1)); const RF = kz < 1 ? R.map((v, i) => i % 3 === 2 ? v * kz : v) : R; gh = q.ghost ?? 1; if (gh > 0.01) { put(demonFace(), O, RF); eyeMesh().forEach(M => put(M, O, RF)); put(jawMesh(), O, RF); } gh = 1; if (kz > 0.5) put(chinMesh(), at3(O, R, s, [0, -44 * (q.open || 0) + 6, 8 * (q.open || 0)]), R);
    for (const f of q.feet) { const f1 = f.p, a = f.a, hip = at3(O, R, s, [cos(a) * 128, -34, sin(a) * 128 + 80]), d = [f1[0] - hip[0], 0, f1[2] - hip[2]], out = hypot(...d) || 1, knee = [hip[0] + d[0] * 0.56, max(hip[1], f1[1]) + (120 + 0.12 * out) * s * (f.up ?? 1), hip[2] + d[2] * 0.56], shin = sub(f1, knee), L = hypot(...shin) || 1, ank = add(f1, shin, -118 * s / L);
      const thick = clamp(0.03 + (f.up ?? 1) * 3, 0, 1), seg1 = (A, C, r0) => { const r = r0 * thick, l = hypot(...sub(C, A)); const R2 = along(A, C); put({ V: thigh().V, F: thigh().F, ball: null }, A, R2.map((v, i) => i % 3 === 1 ? v * l / 100 / (r * s) : v), r * s); };
      seg1(hip, add(knee, sub(knee, hip), 0.04), 1); seg1(knee, ank, 0.62); put(nib(), add(ank, shin, -10 * s / L), along(ank, f1, [P.pos[0] - f1[0], 0, P.pos[2] - f1[2]].map((v, i) => v / 1000 + (i === 2 ? 0.001 : 0))), s * thick); }
  }
  function demonGlow(c, P, q, T, a = 1) { const s = q.s, R = turn(q.lean || 0, q.yaw || 0, 0), O = [q.at[0], q.h, q.at[2]], n = app(R, [0, 0, -1]), v = sub(P.pos, O), k = dot(n, v) / (hypot(...v) || 1); if (k > 0.05) for (const d of sides) spot(c, P, at3(O, R, s, [d * 66, 20, -90]), 105 * s, coral, 0.62 * a * min(1, k * 2)); }
  const demonHull = (q) => { const R = turn(q.lean || 0, q.yaw || 0, 0), O = [q.at[0], q.h, q.at[2]]; return [[-212, 191, 0], [212, 191, 0], [-200, 280, 0], [200, 280, 0], [0, -140, 0], [-170, -60, 0], [170, -60, 0], [0, 60, 240], [-140, 40, 160], [140, 40, 160]].map(v => at3(O, R, q.s, v)); };
  // ---- Who is where. t is the time inside the second act. ----
  const A2 = T => T - ACT2, A3 = T => T - ACT3;
  // The race: one line that every car follows, each a little later than the one before.
  const RUN = route([[-1.2, [0, -540]], [0, [10, -190]], [1.2, [60, 420]], [2.3, [250, 930]], [3.1, [500, 1130]], [3.9, [770, 960]], [5, [650, 380]], [6.2, [330, -130]], [7.5, [-170, -520]], [8.7, [-150, -930]], [10, [420, -1020]], [11.4, [1010, -700]], [12.6, [1500, -480]], [13.8, [1960, -330]], [15.05, [2190, -10]], [16.15, [2262, 310]], [16.95, [2272, 556]], [17.26, [2250, 652]], [17.5, RAMP.a]]);
  const RUN2 = route([[21.7, [330, 120]], [22.6, [-32, -20]], [23.7, [-470, -190]], [24.95, [-790, -420]], [26.25, [-740, -830]], [27.42, [-380, -930]], [28.78, [60, -760]], [29.8, [430, -440]], [30.6, [556 * cos(-0.2), 556 * sin(-0.2)]]]);
  const UP0 = 17.5, UP1 = 19.7, AIR = 22.6, RING = 556;
  const lagOf = t => 0.62;
  const bearing = j => tau * j / 5 + 0.35, ringTurn = t => { const u = (t - 30.6) / 13; return lerp(-0.2, 0.35 + 2 * tau, u + 0.035 * sin(u * tau)); };
  function runAt(t) { // the leader's line: [x, y, z, pitch, roll]
    if (t < UP0) { const p = RUN(t); return [p[0], 0, p[1], 0, 0]; }
    if (t < UP1) { const u = (t - UP0) / (UP1 - UP0), v = u * (0.86 + 0.14 * u), y = TOP + 16 + v * (RAMP.h - 14); return [lerp(RAMP.a[0], RAMP.b[0], v), y, lerp(RAMP.a[1], RAMP.b[1], v), RAMP.tip, 0]; }
    if (t < AIR) { const u = (t - UP1) / (AIR - UP1); return [lerp(RAMP.b[0], -32, u), lerp(RAMP.h - 6, 0, u) + 1050 * u * (1 - u), lerp(RAMP.b[1], -20, u), lerp(RAMP.tip, -0.3, rise(u, 0, 1)) * (1 - rise(u, 0.9, 1)), tau * rise(u, 0.08, 0.9)]; }
    if (t < 30.6) { const p = RUN2(t); return [p[0], 0, p[1], 0, 0]; }
    const a = ringTurn(t); return [RING * cos(a), 0, RING * sin(a), 0, 0];
  }
  const onPage = (x, z) => { const k = max(abs(x) - PX - 8, abs(z) - PZ - 8); return k < -40 ? 0 : lerp(0, TOP, clamp((k + 40) / 60, 0, 1)); };
  // The five loops of the seal, as the tyres lay them (ChatGPT's figure). j is the loop, u how far round.
  const loopAt = (j, u) => { const a = bearing(j) + tau * 2 * u / 5, r = RING - 355 * sin(PI * u) ** 2; return [r * cos(a), r * sin(a)]; };
  const DRAW0 = 43.6, DRAW1 = 52.3, slotOf = i => (5 - i) % 5;
  const outAt = j => [900 * cos(bearing(j) + 0.8 * PI + 0.2), 630 * sin(bearing(j) + 0.8 * PI + 0.2)];
  // Car i at time t of the act: { at, R, spin, roll }. Speed and heading come from the line itself.
  const LANE = [0, 1, -1, 1, -1], LINEX = [2, 0, 3, 1, 4].map(k => (k - 2) * 196); // where each waits in the line
  // The car whose finished line the demon scratches out: it brakes, comes back for the gap and lays it again. Its way along its
  // loop is its own; the other four go round evenly. All five close the seal together.
  const REDO = { i: 2, top: 0.72, from: 0.4, to: 0.53, cut0: 47.4, cut1: 47.95, stop: 48.25, back: 49.02, go: 49.2 }, redoJ = (5 - REDO.i) % 5;
  const evenly = t => clamp((t - DRAW0) / (DRAW1 - DRAW0), 0, 1);
  function progress(j, t) {
    if (j !== redoJ || t <= DRAW0 || t >= DRAW1) return evenly(t); const q = REDO;
    if (t < q.stop) { const x = (t - DRAW0) / (q.stop - DRAW0); return q.top * (x < 0.86 ? x * 1.075 : 0.9245 + 0.0755 * sin((x - 0.86) / 0.14 * PI / 2)); }
    if (t < q.go) return lerp(q.top, q.from - 0.03, rise(t, q.stop + 0.1, q.back));
    const x = (t - q.go) / (DRAW1 - q.go); return lerp(q.from - 0.03, 1, 0.55 * x + 0.45 * x * x * (3 - 2 * x));
  }
  // What is on the page of loop j: runs of [from, to].
  function laid(j, t) {
    const u = progress(j, t), q = REDO; if (j !== redoJ || t < q.cut0) return [[0, u]]; if (t >= DRAW1) return [[0, 1]];
    const end = lerp(q.from, q.to, rise(t, q.cut0, q.cut1)), top = t < q.stop ? u : q.top; if (t < q.go || u < q.from) return [[0, q.from], [end, top]];
    return u < q.to ? [[0, u], [q.to, top]] : [[0, max(u, top)]];
  }
  function carLine(i, t) { // where car i would be if nobody struck at it
    const lag = t - i * 0.62;
    if (t >= DRAW0) { const j = slotOf(i), u = progress(j, t), p = loopAt(j, u), v = rise(t, DRAW1 - 0.2, DRAW1 + 4.2), o = outAt(j); let cx = 0, cz = 0; if (t > DRAW1) { const e = loopAt(j, 0.995), k = (j === redoJ ? 1.6 : 1) * 200 / (DRAW1 - DRAW0) * 0.45 * (1 - Math.exp(-(t - DRAW1) / 0.45)) * (1 - v); cx = (p[0] - e[0]) * k; cz = (p[1] - e[1]) * k; } // rolls on a little as it turns out of the loop
      return [lerp(p[0], o[0], v) + cx, 0, lerp(p[1], o[1], v) + cz, 0, 0]; }
    const a0 = ringTurn(t), k = rise(t, 33, 42);
    if (lag >= 30.6) { const back = lerp(ringTurn(t) - ringTurn(lag), i * tau / 5, k), a = a0 - back; return [RING * cos(a), 0, RING * sin(a), 0, 0]; }
    if (lag < -1.2) return [LINEX[i], 0, -540, 0, 0];
    const p = runAt(lag), wideness = 62 * LANE[i] * (1 - rise(lag, 14.5, 16)) * rise(lag, -1.2, 1) + 48 * LANE[i] * hold(lag, 23, 24.5, 29, 30.5); if (lag < 1) p[0] += LINEX[i] * (1 - rise(lag, -1.2, 0.8)); if (!wideness) return p;
    const q = runAt(lag + 0.05), dx = q[0] - p[0], dz = q[2] - p[2], l = hypot(dx, dz) || 1; return [p[0] - dz / l * wideness, p[1], p[2] + dx / l * wideness, p[3], p[4]];
  }
  const carPos = (i, t) => react(i, t, carLine(i, t));
  // At the foot of the ramp the heading is read over a longer stretch, so a car turns on to it and does not snap round.
  function carState(i, t) {
    const h = 0.04 + 0.26 * max(0, 1 - abs(t - i * 0.62 - UP0) / 0.4), p = carPos(i, t), a = carPos(i, t - h), b = carPos(i, t + h); let dx = b[0] - a[0], dz = b[2] - a[2]; const v = hypot(dx, dz) / h / 2; let yaw = v < 2 ? PI : atan2(-dx, -dz); if (t - i * 0.62 < 2 && t < DRAW0) yaw = PI + atan2(sin(yaw - PI), cos(yaw - PI)) * rise(v, 2, 160);
    const far = carPos(i, t + 0.3), old = carPos(i, t - 0.3), y1 = atan2(-(far[0] - p[0]), -(far[2] - p[2])), y0 = atan2(-(p[0] - old[0]), -(p[2] - old[2])); let bendy = y1 - y0; bendy = t - i * 0.62 < 0.3 ? 0 : atan2(sin(bendy), cos(bendy));
    const lag = t - i * 0.62, up = lag < UP0 + 0.3 ? rise(lag, UP0 - 0.12, UP0 + 0.1) : 1, drift = clamp(bendy, -1, 1) * 0.55 * (lag < AIR ? 1 - rise(lag, UP0 - 0.5, UP0) : rise(lag, AIR + 0.05, AIR + 0.6)), deskY = onPage(p[0], p[2]); let still = 0;
    if (t > DRAW1 + 1.6) { const w = rise(t, DRAW1 + 1.6, DRAW1 + 4), face = atan2(p[0], p[2]); let d = face - yaw; d = atan2(sin(d), cos(d)); yaw = v < 4 && w > 0.98 ? face : yaw + d * w; still = w; }
    const wild = spinOut(i, t); if (i === REDO.i && t > DRAW0 + 1 && t < DRAW1 - 0.05) { // round on the handbrake, twice
      const u = progress(redoJ, t), e = loopAt(redoJ, u + 0.004), f = loopAt(redoJ, u - 0.004); yaw = atan2(f[0] - e[0], f[1] - e[1]) + PI * (rise(t, REDO.stop - 0.45, REDO.stop + 0.3) + rise(t, REDO.back - 0.15, REDO.go + 0.2)); still = rise(t, REDO.stop - 0.6, REDO.stop - 0.4) * (1 - rise(t, REDO.go + 0.2, REDO.go + 0.6)); }
    yaw += wild.yaw; const y = lag < UP1 ? lerp(deskY, p[1], up) : p[1] > 2 ? p[1] : deskY;
    return { at: [p[0], y, p[2]], R: turn(p[3] * (lag < UP1 ? rise(lag, UP0 - 0.06, UP0 + 0.2) : 1), yaw + drift * (1 - still), p[4] - clamp(bendy, -1, 1) * 0.08), spin: roll1(i, t), steer: clamp(bendy, -0.6, 0.6), v, slide: max(abs(drift) * v, wild.slide), air: p[1] > 2 && t - i * 0.62 > UP1 ? 1 : 0, floor: lag < UP1 ? lerp(deskY, p[1] - 2, up) : p[1] > 2 ? 0 : deskY, yaw };
  }
  const roll1 = (i, t) => t * 640; // how far the wheels have turned, near enough at toy speed

  // ---- The dominoes: rubbers stood on end along the front of the desk. The first goes when a leg hits it. ----
  const DOMINO = list(8, i => ({ at: [330 + i * 124, TOP, -1195 + 10 * sin(i * 0.9)], yaw: 0.04 * sin(i * 3), t: 10.3 + i * 0.2 }));
  const dominoTurn = (d, t) => { const u = clamp((t - d.t) / 0.62, 0, 1), a = 1.02 * u * u; return t > d.t + 0.62 ? 1.02 + 0.05 * Math.exp(-(t - d.t - 0.62) * 6) * sin((t - d.t) * 26) : a; };

  // ---- Where the fairy flies: [t of the film, place]. ----
  const lockAt = tinP([0, TIN.h + 54, LOCK[2]]), KEY0 = [-640, TOP + 14, 1040], KS = 0.5;
  const spinKey = T => tau * rise(T, 29.2, 32) * 1.25;
  const FLY = route([[22.4, add(lockAt, [150, -60, 200])], [23.6, add(lockAt, [140, 140, 0])], [24.8, [-560, 150, 900]], [25.6, [-600, 60, 985]], [26.4, [-640, 70, 1010]], [27.6, [-900, 560, 900]], [28.4, add(lockAt, [0, 330, 0])], [29, add(lockAt, [0, 120, -80])]]);
  const FLY2 = route([[32.2, add(lockAt, [0, 190, -120])], [33.6, tinP([60, 470, -420])], [35.6, [-990, 600, 640]], [37, [-800, 470, -60]], [38, [-470, 300, -520]], [41, [-420, 240, -620]], [43, [-90, 190, -700]], [47, [170, 180, -760]], [50, [60, 230, -640]]]);
  function fairyAt(T) {
    if (T < 29) return FLY(T);
    if (T < 32.2) { const a = -spinKey(T) - PI / 2, w = rise(T, 29, 29.3) * (1 - rise(T, 31.9, 32.2)); return add(lockAt, [cos(a) * 84 * w, lerp(120, 96, w) + (1 - w) * (T > 31 ? 90 : 0), sin(a) * 84 * w - (1 - w) * 90]); }
    if (T < 50) return FLY2(T);
    if (T < ACT3 - 7) { const t = A2(T), p = carPos(0, t), q = carPos(0, t + 0.2), up = 150 + 34 * sin(T * 2.3), near = [p[0] * 0.7 + q[0] * 0.3 - 40, p[1] + up, p[2] * 0.7 + q[2] * 0.3 + 60], far = [-720, 430, -120], w = rise(t, 38, 43); return mid(near, far, w); }
    return FLY3(T - ACT3);
  }
  const FLY3 = route([[-7, [-720, 430, -120]], [-5.4, [-1010, 640, 640]], [-3, [-1660, 800, 900]], [2, [-1680, 760, 880]], [5, [-1080, 1330, 860]], [8, [-1060, 900, 420]], [12, [-900, 620, -640]], [17, [-860, 460, -560]], [22, [-900, 520, -640]], [27, [-560, 420, 300]], [31, [420, 480, 540]], [34, [-700, 200, -640]]]);
  // ---- The fight. The cars are drawing the seal and the demon knows it: it hunts them, stabs at them, blots and scratches
  // out what they have laid, and tries the seal when it closes. t is when the blow lands, in the second act's time (the
  // third act starts at 64). who: the car it is meant for; at: a place, when it is meant for no car.
  const IN3 = 64, FIGHT = [
    { t: 1.3, who: 2 }, { t: 5.3, who: 1 }, { t: 7.15, who: 2 }, { t: 8.55, who: 3 },
    { t: 10.3, kind: 'swat', at: [330, -1185] },
    { t: 13.1, who: 3 }, { t: 24.2, who: 1 }, { t: 26.9, who: 2, brief: 0.12 }, { t: 29.1, who: 2, brief: 0.24 },
    { t: 33.5, who: 0 }, { t: 35.7, who: 2 }, { t: 36.6, who: 2 },
    { t: 38.75, kind: 'spit', who: 3 },
    { t: 41.3, kind: 'sweep' },
    { t: REDO.cut0, kind: 'scratch', leg: 5 },
    { t: 54, kind: 'ram', at: [120, -556] }, { t: 55.9, kind: 'bounce', at: [470, -330] },
    { t: IN3 + 10.7, kind: 'ram', at: [-520, -200] }, { t: IN3 + 13.9, kind: 'bounce', at: [-530, -230] },
    { t: IN3 + 15.62, kind: 'break', at: [-700, -330] },
    { t: IN3 + 17.5, kind: 'claw', at: [-190, -260] }, { t: IN3 + 18.5, kind: 'claw', at: [210, -260] }
  ];
  const WIND = 0.8, LEGGED = a => a.kind !== 'spit' && a.kind !== 'ram';
  // Its walk: after the cars through the first half, then in the middle of the ring.
  const HAUNT = route([[-40, [0, 150]], [0, [0, 150]], [2, [40, 230]], [3.5, [130, 360]], [5, [210, 330]], [6.3, [200, 170]], [7.5, [60, -110]], [8.6, [-90, -330]], [9.6, [40, -420]], [10.6, [130, -420]], [12.2, [420, -360]], [13.2, [560, -280]], [15, [600, -150]], [17.5, [420, 60]], [20, [-300, 330]], [22.6, [-430, 330]], [24.2, [-470, 180]], [25.6, [-480, 0]], [27, [-400, -200]], [28.4, [-250, -300]], [29.6, [-120, -200]], [31, [0, -30]], [32, [0, 0]]]);
  const SWEEP = { a0: -0.2, a1: -2.95, r: 590, dur: 0.8 }; // along the ring's front, low
  const spitAhead = 0.3, scratchAt = u => { const p = loopAt(redoJ, lerp(REDO.from, REDO.to, u)); return p; };
  // Every blow, worked out once: where it lands, which way that is.
  const BLOWS = lazy(() => FIGHT.map((f, n) => {
    const kind = f.kind || 'stab', c = f.who === undefined ? null : carLine(f.who, f.t + (kind === 'spit' ? spitAhead : 0)), at = kind === 'scratch' ? scratchAt(0) : kind === 'sweep' ? [SWEEP.r * cos(SWEEP.a0), SWEEP.r * sin(SWEEP.a0)] : c ? [c[0], c[2]] : f.at;
    const h = HAUNT(f.t), d = [at[0] - h[0], at[1] - h[1]], l = hypot(...d) || 1; return { ...f, n, kind, at, dir: [d[0] / l, d[1] / l], far: l, end: f.t + (kind === 'sweep' ? 1.3 : kind === 'scratch' ? 1.4 : 0.9) };
  }));
  const blowsNear = (t, before = WIND, after = 0) => BLOWS().filter(b => t > b.t - before && t < b.end + after);
  // What the cars do about it: swerve round the nib, spin in the blot, jump the leg.
  const DODGES = lazy(() => {
    const out = []; for (const b of BLOWS()) {
      if (b.t > DRAW0 - 0.5 || (b.kind !== 'stab' && b.kind !== 'sweep' && b.kind !== 'spit')) continue;
      for (let i = 0; i < 5; i++) {
        if (b.kind === 'sweep') { // the moment the leg passes under it
          let was = 0; for (let k = 0; k <= 60; k++) { const t = b.t - 0.12 + (SWEEP.dur + 0.12) * k / 60, p = carLine(i, t), a = atan2(p[2], p[0]), s = lerp(SWEEP.a0, SWEEP.a1, max(0, (t - b.t) / SWEEP.dur)), g = atan2(sin(a - s), cos(a - s)); if (k && g * was <= 0 && abs(g) < 1) { out.push({ i, t, hop: 215 }); break; } was = g; } continue; }
        let best = 1e9, when = 0; for (let k = 0; k <= 26; k++) { const t = b.t - 0.1 + k * 0.045, p = carLine(i, t), d = hypot(p[0] - b.at[0], p[2] - b.at[1]); if (d < best) { best = d; when = t; } }
        if (b.kind === 'spit') { if (i === b.who) out.push({ i, t: b.t + spitAhead, spin: 1 }); continue; }
        if (best > 120 || (i !== b.who && when < b.t)) continue; if (i === b.who) when = b.t + 0.03;
        const p = carLine(i, when - 0.05), q = carLine(i, when + 0.05), h = HAUNT(when), dx = q[0] - p[0], dz = q[2] - p[2], l = hypot(dx, dz) || 1; let nx = -dz / l, nz = dx / l; if (nx * (p[0] - h[0]) + nz * (p[2] - h[1]) < 0) { nx = -nx; nz = -nz; }
        out.push({ i, t: when, v: [nx * 138, nz * 138], w: i === b.who ? 0.34 : 0.4 });
      } } return out;
  });
  function react(i, t, p) {
    if (t < 0 || t > DRAW0) return p; let [x, y, z, a, b] = p;
    for (const d of DODGES()) { if (d.i !== i) continue; const u = t - d.t; if (d.v && abs(u) < 3 * d.w) { const k = Math.exp(-((u / d.w) ** 2)); x += d.v[0] * k; z += d.v[1] * k; } else if (d.hop && abs(u) < 0.4) { y += d.hop * (1 - (u / 0.4) ** 2); a += 0.8 * u / 0.4 * (1 - (u / 0.4) ** 2); } }
    return [x, y, z, a, b];
  }
  function spinOut(i, t) { for (const d of DODGES()) if (d.i === i && d.spin && t > d.t && t < d.t + 1.4) return { yaw: tau * (1 - (1 - (t - d.t) / 1.4) ** 2.2), slide: 420 * (1 - rise(t, d.t + 0.7, d.t + 1.3)) }; return { yaw: 0, slide: 0 }; }

  // Where it looks. Hunting, at the car in front; before a blow, at the one it is meant for; otherwise it stays as it is.
  // Its body can only turn so fast: worked out once, so it never flips round in a frame.
  function wants(t) {
    const h = HAUNT(t), to = (x, z) => atan2(-(x - h[0]), -(z - h[1]));
    const b = BLOWS().find(q => t > q.t - 1.35 && t < q.t + (q.kind === 'sweep' || q.kind === 'scratch' ? 0.75 : 0.35)); if (b) { if (b.kind === 'sweep') { const a = lerp(SWEEP.a0, SWEEP.a1, 0.5); return to(cos(a) * 500, sin(a) * 500); } return to(...b.at); }
    if (t < 31) { let sx = 0, sz = 0; for (let k = 0; k < 5; k++) { const p = t < -1.5 ? [0, 0, -520] : carPos(0, t - 0.25 - k * 0.22), l = hypot(p[0] - h[0], p[2] - h[1]) || 1; sx += (p[0] - h[0]) / l; sz += (p[2] - h[1]) / l; } return atan2(-sx, -sz); }
    if (t > IN3 + 1.5 && t < IN3 + 15.4) return to(-1100, 500 - 90 * clamp(t - IN3 - 1.5, 0, 11)); if (t > 56.5) return 0; return null;
  }
  const YAW1 = 88, spins = lazy(() => { let y = wants(-4); return list((YAW1 + 4) * 20 + 1, i => { const t = -4 + i / 20, w = wants(t); if (w === null) return y; const d = w - y; return y += clamp(atan2(sin(d), cos(d)) * 0.3, -0.15, 0.15); }); });
  const DEM = {
    size: t => 1.32 - 0.3 * rise(t, 41, 45) + 0.3 * rise(t, 53, 57),
    stance: t => 1.32 - 0.3 * rise(t, 29, 31) - 0.12 * rise(t, 41, 44) + 0.4 * rise(t, 53, 57),
    yaw: t => { const k = clamp((t + 4) * 20, 0, (YAW1 + 4) * 20 - 0.001), i = floor(k); return lerp(spins()[i], spins()[i + 1], k - i); }
  };
  const homeOf = (i, t) => { const y = DEM.yaw(t), s = DEM.stance(t), a = i / 6 * tau + 0.02, p = HAUNT(t), x = cos(a) * 395 * s, z = sin(a) * 320 * s + 70 * s; return [p[0] + x * cos(y) + z * sin(y), 0, p[1] - x * sin(y) + z * cos(y)]; };
  // A foot is put down where nothing stands and no car will pass while it is there.
  const SOLID = [[930, -170, 165], [760, -330, 95], [1330, 422, 340], [420, 1520, 200], [780, 1520, 260], ...list(4, k => [-960 + 62 * k, -690 + 170 * k, 60]), ...list(8, i => [330 + i * 124, -1195, 105])], STEP = 0.84, phase = i => (i % 2) * 0.5 + 0.08 * i, plants = new Map();
  function plant(i, n) {
    const key = i * 1000 + n; let v = plants.get(key); if (v) return v;
    const t0 = (n + 0.3 - phase(i)) * STEP, t1 = (n + 1.12 - phase(i)) * STEP, h = homeOf(i, (n + 0.45 - phase(i)) * STEP), seenCars = []; if (t1 > -1.5 && t0 < DRAW1 + 5) for (let k = 0; k <= 8; k++) for (let j = 0; j < 5; j++) { const p = carPos(j, lerp(t0, t1, k / 8)); if (p[1] < 120) seenCars.push([p[0], p[2], 114]); }
    const cost = (x, z) => { let c = hypot(x - h[0], z - h[2]) * 0.35; for (const [a, b, r] of seenCars) { const d = hypot(x - a, z - b); if (d < r) c += 400 + (r - d) * 6; } for (const [a, b, r] of SOLID) { const d = hypot(x - a, z - b); if (d < r) c += 400 + (r - d) * 6; } return c; };
    let best = cost(h[0], h[2]); v = h; if (best > 1) for (let q = 1; q <= 5; q++) for (let a = 0; a < 12; a++) { const x = h[0] + 62 * q * cos(a * PI / 6), z = h[2] + 62 * q * sin(a * PI / 6), c = cost(x, z); if (c < best) { best = c; v = [x, 0, z]; } }
    plants.set(key, v); return v;
  }
  // The leg for each blow: the one that stands nearest the place and is not in the middle of another.
  const LEGS = lazy(() => { const L = []; for (const b of BLOWS()) { if (!LEGGED(b)) { L.push(-1); continue; } if (b.leg !== undefined) { L.push(b.leg); continue; } const taken = BLOWS().filter((q, k) => k < b.n && L[k] >= 0 && q.end > b.t - WIND).map(q => L[q.n]), to = b.kind === 'sweep' ? [cos(-1.6) * 500, sin(-1.6) * 500] : b.at; let best = 1e9, leg = 0; for (let i = 0; i < 6; i++) { if (taken.includes(i)) continue; const h = homeOf(i, b.t), d = hypot(h[0] - to[0], h[2] - to[1]); if (d < best) { best = d; leg = i; } } L.push(leg); } return L; });
  function strikeFoot(b, t, rest) { // the way of a leg through one blow
    const u = t - b.t, h = HAUNT(t), out = min(b.far, 560) * 0.66, high = b.kind === 'swat' ? 330 : b.kind === 'sweep' ? 210 : b.kind === 'claw' ? 250 : b.kind === 'break' ? 620 : 520, back = b.kind === 'swat' ? [-260, 40] : [-b.dir[1] * 70, b.dir[0] * 70];
    const up = [h[0] + b.dir[0] * out + back[0], high + 7 * sin(t * 55) * rise(u, -0.4, -0.25), h[1] + b.dir[1] * out + back[1]], w = rise(u, -WIND, -0.3); let p = mid(rest, up, w); p[1] += 60 * sin(PI * w);
    const hitY = b.kind === 'swat' ? 95 : b.kind === 'bounce' ? 150 : b.kind === 'claw' ? 690 : onPage(...b.at), s = clamp((u + 0.13) / 0.13, 0, 1) ** 2, to = [b.at[0], hitY, b.at[1]]; p = mid(p, to, s); let hold1 = b.brief ?? 0.4, back1 = hold1 + 0.45;
    if (b.kind === 'sweep' && u > 0) { const k = clamp(u / SWEEP.dur, 0, 1), a = lerp(SWEEP.a0, SWEEP.a1, k); p = [SWEEP.r * cos(a), 14, SWEEP.r * sin(a)]; hold1 = SWEEP.dur; back1 = 1.25; }
    if (b.kind === 'scratch' && u > 0) { const k = clamp(u / (REDO.cut1 - REDO.cut0), 0, 1), q = scratchAt(k), j = 56 * min(1, 2.5 * k) * sin(k * 3 * tau); p = [q[0] + j, 14 * abs(sin(k * 6 * tau)), q[1] + j * 0.5]; hold1 = REDO.cut1 - REDO.cut0 + 0.1; back1 = 1.35; }
    if (b.kind === 'swat' && u > 0) { const k = rise(u, 0, 0.3); p = [b.at[0] + 230 * k, 95 + 120 * k, b.at[1] + 30 * k]; hold1 = 0.32; }
    if (b.kind === 'bounce') { hold1 = 0.04; back1 = 0.6; } if (b.kind === 'claw') { hold1 = 0.1; back1 = 0.7; }
    if (u > hold1) { const k = rise(u, hold1, back1); p = mid(p, rest, k); p[1] += (b.kind === 'bounce' ? 330 : 190) * sin(PI * k ** 0.6); }
    return p;
  }
  function feetAt(t) {
    const on = blowsNear(t); return list(6, i => {
      const x = t / STEP + phase(i), n = floor(x), u = x - n, a = plant(i, n - 1), b = plant(i, n), w = rise(u, 0, 0.4), far = hypot(b[0] - a[0], b[2] - a[2]); let p = [lerp(a[0], b[0], w), sin(PI * w) * min(190, far < 6 ? 22 : 50 + far * 0.5), lerp(a[2], b[2], w)], hit = far < 40 ? 9 : (u - 0.4) * STEP;
      for (const q of on) if (LEGS()[q.n] === i) { p = strikeFoot(q, t, p); hit = 9; }
      return { a: i / 6 * tau + 0.02, p: [p[0], max(p[1], p[1] < 20 ? onPage(p[0], p[2]) : p[1]), p[2]], hit, b };
    });
  }
  // How its body goes with a blow: back and up first, then into it. Thrown back when the seal holds.
  function bodyAt(t) {
    let x = 0, z = 0, lean = 0, open = 0, up = 0, roll = 0;
    for (const b of blowsNear(t, 0.95, 0.5)) {
      const u = t - b.t, ram = b.kind === 'ram', w = rise(u, -0.95, -0.3) * (1 - rise(u, -0.16, 0)), s = clamp((u + 0.16) / 0.16, 0, 1) ** 2 * (1 - rise(u, ram ? 0.03 : 0.3, ram ? 0.4 : 0.95)), rec = ram || b.kind === 'bounce' || b.kind === 'break' ? hold(u, 0.04, 0.3, 0.45, 1.2) : 0, k = ram ? 300 : b.kind === 'claw' ? 40 : min(150, max(0, b.far - 470) * 0.75 + 45);
      const go = -0.35 * k * w + k * s - (ram ? 190 : 90) * rec; x += b.dir[0] * go; z += b.dir[1] * go; const jaw = b.kind === 'spit' ? 1.1 : 0.6;
      lean += (b.kind === 'claw' ? 0.35 : 0.34) * w + (b.kind === 'claw' ? 0.5 : -0.3) * s + 0.35 * rec; open += jaw * w + 0.35 * s + 0.5 * rec; up += (ram ? 20 : 70) * w - (ram ? 120 : b.kind === 'scratch' ? 5 : 55) * s + 40 * rec; roll += 0.12 * rec * sin(u * 22);
    }
    return { x, z, lean, open, up, roll };
  }
  // Ink thrown at the ring: where the ball of it is, from the jaw to the page.
  const SPIT = 0.62;
  function globAt(t) { for (const b of BLOWS()) if (b.kind === 'spit' && t > b.t - SPIT && t < b.t) { const u = (t - b.t + SPIT) / SPIT, h = HAUNT(t), a = [h[0] + b.dir[0] * 150, 300, h[1] + b.dir[1] * 150]; return { p: [lerp(a[0], b.at[0], u), lerp(a[1], 0, u) + 620 * u * (1 - u), lerp(a[2], b.at[1], u)], u }; } return null; }
  // ---- Ink on the page. ----
  const pool = (cx, cz, r, seed, T, n = 26) => list(n, i => { const a = i / n * tau, k = 0.8 + 0.2 * sin(a * 3 + seed) + 0.13 * sin(a * 7 + seed * 2) + 0.05 * sin(T * 1.8 + a * 5); return [cx + cos(a) * r * k, cz + sin(a) * r * k]; });
  function puddle(c, P, pts, a = 1, y = 1.2, g = 0.5) {
    if (a <= 0.01) return; flat(c, P, pts.map(([x, z]) => [x + 5, y - 0.3, z - 6]), rgba('#2a1550', 0.5 * a)); flat(c, P, pts.map(([x, z]) => [x, y, z]), rgba(ink, 0.96 * a));
    const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length, cz = pts.reduce((s, p) => s + p[1], 0) / pts.length, n = pts.length, arc = (k, i0, i1) => list(i1 - i0, i => { const p = pts[(i0 + i) % n]; return [cx + (p[0] - cx) * k, cz + (p[1] - cz) * k]; });
    strokes(c, P, [arc(0.86, floor(n * 0.42), floor(n * 0.78))], 13, tint('#ffd6a0', '#a99aff', g), { y: y + 0.4, a: 0.75 * a }); strokes(c, P, [arc(0.7, floor(n * 0.5), floor(n * 0.62))], 7, white, { y: y + 0.4, a: 0.6 * a });
  }
  const BOTTLE = [905, -170], LAKE = [500, 95], spillT = 17.2;
  const lakeR = T => 300 * rise(T, spillT + 0.4, spillT + 6) * (1 - rise(T, ACT2 + 32, ACT2 + 41));
  function lake(c, P, T, g) { const r = lakeR(T); if (r < 4) return; const pts = pool(LAKE[0], LAKE[1], r, 2, T, 30).map(([x, z]) => [x, LAKE[1] + (z - LAKE[1]) * 0.82]); puddle(c, P, pts, 1, 1, g); const w = 34 * min(1, r / 160); flat(c, P, [[BOTTLE[0] - 110, 1.2, BOTTLE[1] + 40 - w], [BOTTLE[0] - 100, 1.2, BOTTLE[1] + 40 + w], [lerp(BOTTLE[0], LAKE[0], 0.62), 1.2, lerp(BOTTLE[1], LAKE[1], 0.62) + w * 1.6], [lerp(BOTTLE[0], LAKE[0], 0.62), 1.2, lerp(BOTTLE[1], LAKE[1], 0.62) - w * 1.6]], ink); }
  // Drops thrown up from a point, falling back. n of them, from time 0.
  function splash(c, P, at, t, r, up, n, col, seed = 0, life = 1.3) {
    if (t <= 0 || t > life) return; const cols = Array.isArray(col) ? col : [col];
    for (let i = 0; i < n; i++) { const a = i * 2.399 + seed, k = 0.35 + 0.65 * noise(i + seed), u = t / life, q = P.proj([at[0] + cos(a) * r * k * u, at[1] + max(0, up * (0.4 + 0.6 * noise(i * 3 + seed)) * 4 * u * (1 - u)), at[2] + sin(a) * r * k * u]); if (!q) continue; disc(c, q[0], q[1], min(26, (3 + 9 * noise(i * 7 + seed)) * (1 - u * 0.6) * P.f / q[2]), cols[i % cols.length]); }
  }
  // Smoke from a spinning tyre.
  const PUFFS = lazy(() => [0, 1].map(i => model.puff(i * 9 + 5, { hi: '#fff6ea', mid: '#d9cfe0', lo: '#8d80a8', from: [-1, -1], size: 128 })));
  function smoke(c, P, at, dir, t, a, n = 9, r = 60) { if (a <= 0.01) return; for (let i = 0; i < n; i++) { const u = frac(t * 0.9 + i / n), q = P.proj([at[0] + dir[0] * u * 260 + 30 * sin(i * 3), at[1] + 16 + u * 90, at[2] + dir[2] * u * 260 + 30 * cos(i * 5)]); if (q) model.billow(c, PUFFS()[i % 2], q[0], q[1], min(420, r * (0.4 + 1.5 * u) * P.f / q[2]), a * (1 - u) * min(1, u * 6), i + u); } }

  // ---- The doodle, drawn by the pencil: u from 0 to 1 along its strokes. ----
  const DS = 1.46, sketchLen = lazy(() => SKETCH().map(r => r.slice(1).reduce((s, p, i) => s + hypot(p[0] - r[i][0], p[1] - r[i][1]), 0)));
  function sketchTo(u) { // the lines so far, and where the pencil's point is; between two lines it lifts and moves over
    const L = sketchLen(), R = SKETCH(), hop = R.map((r, i) => i ? 0.8 * hypot(r[0][0] - R[i - 1][R[i - 1].length - 1][0], r[0][1] - R[i - 1][R[i - 1].length - 1][1]) + 30 : 0), all = L.reduce((a, b) => a + b) + hop.reduce((a, b) => a + b), out = []; let left = u * all, tip = [R[0][0][0] * DS, R[0][0][1] * DS], lift = 0;
    for (const [n, run] of R.entries()) {
      if (hop[n]) { const k = min(1, left / hop[n]), a = tip, e = [run[0][0] * DS, run[0][1] * DS]; tip = [lerp(a[0], e[0], k), lerp(a[1], e[1], k)]; lift = 70 * sin(PI * k); left -= hop[n]; if (left <= 0) break; lift = 0; }
      const o = [[run[0][0] * DS, run[0][1] * DS]]; for (let i = 1; i < run.length; i++) { const [a, b] = [run[i - 1], run[i]], l = hypot(b[0] - a[0], b[1] - a[1]), k = min(1, left / l); for (let j = 1; j <= 4; j++) { const v = k * j / 4; o.push([lerp(a[0], b[0], v) * DS + 2.4 * sin(v * PI) * sin(i * 5), lerp(a[1], b[1], v) * DS + 2.4 * sin(v * PI) * cos(i * 3)]); } left -= l; tip = o[o.length - 1]; if (left <= 0) break; } out.push(o); if (left <= 0) break; }
    return { lines: out, tip, lift };
  }

  // ---- The seal. ----
  const loopLine = lazy(() => list(5, j => list(61, i => loopAt(j, i / 60)))), ringLine = [circle(0, 0, RING + 4, 80), circle(0, 0, RING + 22, 80)];
  // Tyre marks: a dark band with tread bars across it and the car's colour down the middle.
  const treads = lazy(() => list(5, j => list(86, i => { const u = (i + 0.5) / 86, p = loopAt(j, u), q = loopAt(j, u + 0.004), dx = q[0] - p[0], dz = q[1] - p[1], l = hypot(dx, dz) || 1, nx = -dz / l * 19, nz = dx / l * 19, k = i % 2 ? 5 : -5; return [[p[0] - nx + dx / l * k, p[1] - nz + dz / l * k], [p[0] + dx / l * -k, p[1] + dz / l * -k], [p[0] + nx + dx / l * k, p[1] + nz + dz / l * k]]; })));
  function sealTracks(c, P, t, power, T, g, yOf) { // t: the second act's time; loops may have a gap scratched in them
    const w = yOf ? r => r.map(([x, z]) => [x, z, yOf(x, z) + 1.6]) : r => r;
    for (let j = 0; j < 5; j++) { const i = j === 0 ? 0 : 5 - j; for (const [u0, u1] of laid(j, t)) { if (u1 - u0 < 0.004) continue; const n0 = ceil(60 * u0 + 0.01), n1 = floor(60 * u1), run = w([loopAt(j, u0), ...loopLine()[j].slice(n0, n1 + 1), loopAt(j, u1)]); strokes(c, P, [run], 46, '#1b1526', { a: 1, cap: 'butt' }); strokes(c, P, treads()[j].slice(ceil(86 * u0), floor(86 * u1)).map(w), 7, tint('#6a5a78', '#8f80b8', g), { y: 0.9, a: 0.85 }); strokes(c, P, [run], 13, COL[i] === COL[1] ? '#aab4d0' : COL[i], { y: 1.1 }); if (power > 0.02) lay(c, () => { strokes(c, P, [run], 60, COL[i] === COL[1] ? '#8fa0ff' : COL[i], { y: 1.2, a: 0.26 * power, most: 90, cap: 'butt' }); strokes(c, P, [run], 7, '#fff2d0', { y: 1.3, a: 0.85 * power }); }); } }
  }
  // What the blows leave: holes punched in the page with the paper turned up round them, a blot, a stretch scratched out.
  const HOLE = lazy(() => list(3, k => ({ rim: list(LITE ? 14 : 20, i => { const a = i / (LITE ? 14 : 20) * tau, r = i % 2 ? 62 + 22 * noise(i + k * 9) : 42; return [cos(a) * r, sin(a) * r * 0.92]; }), in: list(11, i => { const a = i / 11 * tau, r = 34 + 9 * noise(i * 3 + k); return [cos(a) * r, sin(a) * r * 0.9]; }), dots: list(LITE ? 5 : 8, i => { const a = i * 2.4 + k, r = 90 + 70 * noise(i + k * 5); return [cos(a) * r, sin(a) * r, 6 + 9 * noise(i * 7 + k)]; }) })));
  function wounds(c, P, t, g) {
    const heal = 1 - rise(t, IN3 + SLAM, IN3 + SLAM + 0.25); if (heal <= 0) return;
    for (const b of BLOWS()) {
      const u = t - b.t; if (u <= 0) continue; const [x, z] = b.at, y = onPage(x, z), k = min(1, u / 0.07);
      if (b.kind === 'stab' || b.kind === 'break') { if (b.t > 51 && b.t < 52 || Math.abs(y) > 0 && b.kind === 'stab' && false) continue; const H = HOLE()[b.n % 3], s = 1.05 * k, put = (pts, dy, m = 1) => pts.map(([a, d]) => [x + a * s * m, y + dy, z + d * s * m]);
        for (const [a, d, r] of H.dots) flat(c, P, circle(x + a * s, z + d * s, r * k, 7).map(p => [p[0], y + 1, p[1]]), rgba(ink, 0.85 * heal)); if (y > -4) flat(c, P, put(H.rim, 1.1), rgba(tint('#fffaf0', '#dccdf4', g), heal)); flat(c, P, put(H.in, 1.3), rgba('#120a22', heal)); }
      if (b.kind === 'spit' && u < 5) { const r = 135 * (1 - (1 - min(1, u / 0.18)) ** 2) * (1 - 0.75 * rise(u, 1.6, 4.6)), fade1 = 1 - rise(u, 3.8, 5); puddle(c, P, pool(x, z, r, 7, 0, LITE ? 16 : 24), fade1, 1.15, g); }
      if (b.kind === 'scratch') { const n = rise(u, 0, REDO.cut1 - REDO.cut0), L = list(13, i => { const v = i / 12 * n, p = scratchAt(v), q = scratchAt(min(1, v + 0.02)), dx = q[0] - p[0], dz = q[1] - p[1], l = hypot(dx, dz) || 1, o = (i % 2 ? 1 : -1) * (66 + 22 * noise(i)); return [p[0] - dz / l * o, p[1] + dx / l * o]; });
        strokes(c, P, [L], 38, tint('#fffaf0', '#d8c8f0', g), { y: 0.8, a: 0.95 * heal, most: 90 }); strokes(c, P, [L.map(p => [p[0] + 9, p[1] - 7])], 8, ink, { y: 0.9, a: 0.85 * heal }); }
      if (b.kind === 'sweep' && u < 3) { const n = clamp(u / SWEEP.dur, 0, 1); strokes(c, P, [list(LITE ? 14 : 22, i => { const a = lerp(SWEEP.a0, SWEEP.a1, n * i / (LITE ? 13 : 21)); return [cos(a) * SWEEP.r, sin(a) * SWEEP.r]; })], 15, ink, { y: 0.9, a: 0.75 * (1 - rise(u, 1.2, 3)) }); }
    }
  }
  // The seal holding: a piece of its wall shows where it was struck, and goes out again.
  function wallFlash(c, P, t) {
    for (const b of BLOWS()) { const u = t - b.t; if (!(b.kind === 'ram' || b.kind === 'bounce' || b.kind === 'break') || u < -0.03 || u > 1.1) continue;
      const a0 = atan2(b.at[1], b.at[0]), k = rise(u, -0.03, 0.05) * (1 - rise(u, 0.15, 1.1)), wide1 = lerp(0.35, 0.95, rise(u, 0, 0.5)), n = LITE ? 8 : 14, H = 330;
      lay(c, () => { for (let i = 0; i < n; i++) { const v = (i + 0.5) / n * 2 - 1, a = a0 + v * wide1, d = wide1 / n, f = k * (1 - v * v), q = [a - d, a + d].map(q => [cos(q) * (RING + 13), sin(q) * (RING + 13)]); flat(c, P, [[q[0][0], 2, q[0][1]], [q[1][0], 2, q[1][1]], [q[1][0], H * 0.5, q[1][1]], [q[0][0], H * 0.5, q[0][1]]], rgba(COL[(i + b.n) % 5], 0.34 * f)); flat(c, P, [[q[0][0], 2, q[0][1]], [q[1][0], 2, q[1][1]], [q[1][0], H, q[1][1]], [q[0][0], H, q[0][1]]], rgba('#ffd98a', 0.26 * f)); }
        strokes(c, P, [list(17, i => { const a = a0 + (i / 8 - 1) * wide1; return [cos(a) * (RING + 13), sin(a) * (RING + 13)]; })], 22, '#fff2d0', { y: 3, a: 0.8 * k, most: 60 }); spot(c, P, [b.at[0], 150, b.at[1]], 190, gold, 0.55 * k); }); }
  }
  function sealRing(c, P, u, col, a) { if (u > 0) strokes(c, P, ringLine.map(r => r.slice(0, max(2, floor(81 * u)))), 9, col, { a, y: 1.2 }); }
  // The print the chest leaves: the whole seal in red, one word in a box, and the demon flat in the middle of it.
  const WORD = lazy(() => { const s = 78, w = printed1('DETENTION', -9 * s * 0.43 + 8, -s / 2, s, 0), r = -0.1, m = ([x, z]) => [x * cos(r) + z * sin(r), -455 - x * sin(r) * -1 + z * cos(r)]; return { text: w.map(l => l.map(m)), box: [[-350, -66], [350, -66], [350, 66], [-350, 66]].map(m) }; });
  const flatLegs = lazy(() => list(6, i => { const a = i / 6 * tau + 0.52, r0 = 190, k = i % 2 ? 0.34 : -0.34; return [[cos(a) * r0 * 0.7, sin(a) * r0 * 0.6], [cos(a + k) * 330, sin(a + k) * 290], [cos(a) * 455, sin(a) * 400]]; }));
  function print(c, P, a, g, yOf, sulk = 0) {
    if (a <= 0.01) return; const w = yOf ? r => r.map(([x, z]) => [x, z, yOf(x, z) + 1.2]) : r => r, pap = tint('#fbe3cf', '#a694c4', g);
    strokes(c, P, loopLine().map(w), 40, '#e8a294', { a: 0.55 * a, cap: 'butt' }); strokes(c, P, treads().flat().map(w), 8, printed, { y: 0.8, a: 0.8 * a }); strokes(c, P, loopLine().map(w), 10, printed, { y: 0.9, a }); strokes(c, P, ringLine.map(w), 11, printed, { y: 0.9, a });
    // The demon, flat: ink pressed thin, with the paper showing through as its lines.
    const blob = pool(0, 10, 268, 5, 0, 34).map(([x, z]) => [x * 1.12, z]), f = r => (yOf ? w(r) : r), lift = p => yOf ? yOf(p[0], p[1]) + 2 : 2;
    strokes(c, P, flatLegs().map(f), 30, ink, { y: 1.4, a }); strokes(c, P, flatLegs().map(r => f([r[1], r[2]])), 7, '#e6b04a', { y: 1.7, a });
    flat(c, P, blob.map(p => [p[0], lift(p), p[1]]), rgba('#1d1338', 0.97 * a)); for (let i = 0; i < 13; i++) { const an = i * 2.4, r = 300 + 90 * noise(i), x = cos(an) * r, z = sin(an) * r * 0.9; flat(c, P, circle(x, z, 7 + 15 * noise(i + 3), 9).map(p => [p[0], lift(p), p[1]]), rgba('#1d1338', 0.95 * a)); }
    const face1 = r => r.map(([x, y]) => [x * 1.02, y * 1.02 - 4]); flat(c, P, face1(maskLine.slice(0, 14)).map(p => [p[0], lift(p) + 0.4, p[1]]), rgba('#6b4aa6', a)); strokes(c, P, [f(face1(maskLine))], 13, '#f3e2c8', { y: 2.8, a });
    for (const d of sides) { const e = face1(eyeLine(d)), q = sulk ? e.map(([x, z]) => [x, lerp(z, -2 + (x * d - 60) * 0.16, sulk)]) : e; flat(c, P, q.map(p => [p[0], lift(p) + 1, p[1]]), rgba('#ff8a4a', a)); strokes(c, P, [f(q)], 8, '#f3e2c8', { y: 3.4, a }); }
    strokes(c, P, [f(face1(teethLine)), f(face1([[-88, -51], [88, -51]]))], 9, '#f3e2c8', { y: 3.4, a });
    const W = WORD(); flat(c, P, W.box.map(p => [p[0], lift(p) + 2, p[1]]), rgba(pap, a)); strokes(c, P, [f([...W.box, W.box[0]])], 11, printed, { y: 4.6, a }); strokes(c, P, W.text.map(f), 17, printed, { y: 4.6, a });
  }

  // ---- The robot: the bay's own armour on its joints, as far as the log has built it. ----
  const RS = 2, bot = lazy(() => robotRig([1, 2, 3, 4, 5, 6, 7, 8, 9])), chestM = lazy(() => robot([10])), look = lazy(() => robotLook({ frame: mats.metal('#d3d8da', { metal: 0.42 }), cobalt: mats.paint('#2f55d8', { spec: 0.9 }) })), wetLook = lazy(() => list(33, i => ({ ...look(), cobalt: mats.paint(tint('#2f55d8', '#d8232f', i / 32), { spec: 0.9 + 0.3 * i / 32 }) }))); // blue, and in steps to wet with red ink
  const CHEST = [0, 371, 0]; // the middle of the chest in the robot's units
  // hips at a place, turned by R; pose as the kit's figures. on: 0 no plate, 1 blue, 2 wet with red ink.
  function robotJ(q) { const J = bot().solve({}, q.pose || {}), h = J.hips.at, out = {}; for (const b in J) out[b] = { at: at3(q.at, q.R, RS, sub(J[b].at, h)), R: mul(q.R, J[b].R), scale: RS }; return out; }
  function robotFaces(items, c, P, B, q) {
    const J = q.J ||= robotJ(q); for (const b in bot().bones) items.push(...faces(c, P, bot().bones[b], J[b], B, { look: look() }));
    if (q.on) items.push(...faces(c, P, chestM(), { at: at3(J.chest.at, J.chest.R, RS, [0, -252, 0]), R: J.chest.R, scale: RS }, B, { look: wetLook()[round(32 * clamp(q.on - 1, 0, 1))] }));
  }
  const chestAt = q => at3((q.J ||= robotJ(q)).chest.at, q.J.chest.R, RS, [CHEST[0], CHEST[1] - 252, -30]);
  const BONEBOX = { chest: [150, 190, 50, 0], head: [50, 60, 40, 0], hips: [100, 40, 40, 0], armL: [30, 95, 30, -95], armR: [30, 95, 30, -95], foreL: [28, 80, 28, -80], foreR: [28, 80, 28, -80], legL: [34, 118, 34, -118], legR: [34, 118, 34, -118], shinL: [40, 125, 60, -125], shinR: [40, 125, 60, -125] };
  function robotShade(c, P, q, a, level) { const J = q.J ||= robotJ(q); for (const b in BONEBOX) { if (LITE && (b === 'head' || b === 'hips')) continue; const [w, h, d, y] = BONEBOX[b]; shadeOf(c, P, cast(boxPts(at3(J[b].at, J[b].R, RS, [0, y, 0]), J[b].R, w, h, d, RS), level), a, level + 0.7); } }
  const blendPose = (a, b, u) => { const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const x = a[k] || [0, 0, 0], y = b[k] || [0, 0, 0]; o[k] = x.map((v, i) => lerp(v, y[i], u)); } return o; };
  const STANDP = { armL: [0.05, 0, 0.16], armR: [0.05, 0, -0.16], foreL: [0.18, 0, 0], foreR: [0.18, 0, 0], legL: [0, 0, 0.07], legR: [0, 0, -0.07] }, HERO = { armL: [-0.15, 0, 0.75], armR: [-0.15, 0, -0.75], foreL: [0.3, 0, 0.5], foreR: [0.3, 0, -0.5], legL: [0, 0, 0.16], legR: [0, 0, -0.16], head: [0.1, 0, 0] }, FLYP = { armL: [0, 0, 1.75], armR: [0, 0, -1.75], foreL: [0.1, 0, 0.3], foreR: [0.1, 0, -0.3], legL: [-0.1, 0, 0.3], legR: [-0.1, 0, -0.3] }, TUCK = { armL: [1.5, 0, 0.2], armR: [1.5, 0, -0.2], foreL: [1.4, 0, 0], foreR: [1.4, 0, 0], legL: [1.9, 0, 0.1], legR: [1.9, 0, -0.1], shinL: [-2.1, 0, 0], shinR: [-2.1, 0, 0], head: [-0.5, 0, 0] }, PUSH = { armL: [1.5, 0, 0.34], armR: [1.5, 0, -0.34], foreL: [0.2, 0, 0], foreR: [0.2, 0, 0], head: [0.5, 0, 0] }, SITP = { legL: [1.52, 0, 0.12], legR: [1.52, 0, -0.12], shinL: [-1.4, 0, 0], shinR: [-1.4, 0, 0], armL: [0.3, 0, 0.3], armR: [0.3, 0, -0.3], foreL: [0.5, 0, 0], foreR: [0.5, 0, 0], head: [-0.25, 0.2, 0] };
  const HIP = 241 * RS, SLAM = 21.8, PADTOP = TOP + 76;
  const upright = (x, z, yaw, y) => ({ at: [x, y + HIP, z], R: turn(0, yaw, 0) });
  const prone = (x, z, head, y) => { const R = mul(turn(0, head, 0), turn(-PI / 2, 0, 0)); return { at: sub([x, y, z], app(R, [0, (371 - 241) * RS, -21 * RS])), R }; }; // chest at a place, face down; head is the yaw its head points away from
  // Blend two placements: turn the shorter way round by mixing the axes.
  const mixR = (A, B, u) => { const x = [0, 1, 2].map(i => lerp(A[i * 3], B[i * 3], u)), y0 = [0, 1, 2].map(i => lerp(A[i * 3 + 1], B[i * 3 + 1], u)), y = norm(y0), z = norm(cross(x, y)), x1 = cross(y, z); return [x1[0], y[0], z[0], x1[1], y[1], z[1], x1[2], y[2], z[2]]; };
  function robotAtT(t) { // the third act's robot: { at, R, pose, on }
    const D = TOP + TIN.deck + 8, sitR = chi => mul(TIN.R, mul(turn(0, -PI / 2, 0), turn(chi, 0, 0)));
    const padY = PADTOP, pr = prone(PAD.at[0], PAD.at[2], PAD.yaw - PI / 2, padY + 4), page = prone(0, 0, PI, 6);
    if (t < 6.4) { const chi = PI / 2 * (1 - rise(t, 0.9, 3)) + 0.05, up = rise(t, 4.7, 6.2), seat = tinP([50, 0, 0]), leg = PI / 2 - chi; const A = { at: [seat[0], D + 44 * RS * 0.6, seat[2]], R: sitR(chi) }, Bq = { at: [TIN.at[0], D + HIP, TIN.at[2]], R: TIN.R }, crouch = { legL: [leg, 0, 0.06], legR: [leg, 0, -0.06], armL: [0.02 + 0.7 * rise(t, 0.2, 2.2), 0, 0.35], armR: [0.02 + 0.7 * rise(t, 0.4, 2.4), 0, -0.35], foreL: [0.4 * rise(t, 0.2, 1.6), 0, 0], foreR: [0.4 * rise(t, 0.4, 1.8), 0, 0], head: [0.25 * rise(t, 2.6, 3.4), 0.5 * hold(t, 2.9, 3.4, 3.7, 4.3), 0] };
      const k = up; return { at: [lerp(A.at[0], Bq.at[0], k), lerp(A.at[1], Bq.at[1], k), lerp(A.at[2], Bq.at[2], k)], R: mixR(A.R, Bq.R, k), pose: blendPose({ ...crouch, shinL: [-1.5 * hold(t, 4.6, 5.1, 5.3, 6), 0, 0], shinR: [-1.5 * hold(t, 4.6, 5.1, 5.3, 6), 0, 0] }, STANDP, rise(t, 5, 6.3)), on: t > 3.75 ? 1 : 0 }; }
    if (t < 8.6) return { at: [TIN.at[0], D + HIP, TIN.at[2]], R: TIN.R, pose: blendPose(blendPose(STANDP, HERO, hold(t, 6.4, 7, 7.7, 8.2)), { ...TUCK }, 0.35 * rise(t, 8.1, 8.6)), on: 1 };
    if (t < 9.8) { const u = (t - 8.6) / 1.2, a = [TIN.at[0], D + HIP, TIN.at[2]]; return { at: [lerp(a[0], pr.at[0], u), lerp(a[1], pr.at[1], u * u) + 620 * u * (1 - u), lerp(a[2], pr.at[2], u)], R: mixR(TIN.R, pr.R, rise(u, 0.1, 0.92)), pose: blendPose(blendPose(STANDP, TUCK, 0.35 + 0.65 * rise(u, 0, 0.3)), FLYP, rise(u, 0.22, 0.72)), on: 1 }; }
    if (t < 10.7) return { ...pr, at: add(pr.at, [0, -5 * hold(t, 9.8, 9.95, 10, 10.3), 0]), pose: blendPose(FLYP, { ...PUSH }, rise(t, 10.2, 10.7)), on: 1 + rise(t, 9.8, 10.7) };
    const st = upright(-1130, -520, -1.85, TOP); // up from the pad, facing the page
    if (t < 12.4) { const u = rise(t, 10.7, 12.2); return { at: [lerp(pr.at[0], st.at[0], u), lerp(pr.at[1], st.at[1], u) + 190 * sin(PI * u), lerp(pr.at[2], st.at[2], u)], R: mixR(pr.R, st.R, u), pose: blendPose(PUSH, STANDP, rise(t, 11, 12.3)), on: 2 }; }
    if (t < 15.4) { const u = clamp((t - 12.5) / 2.9, 0, 1), w = u * tau * 1.5, k = rise(t, 12.5, 12.9) * (1 - rise(t, 15, 15.4)), dip = rise(t, 14.7, 15.4), x = lerp(-1130, -700, u * u), z = lerp(-520, -330, u * u); return { at: [x, TOP + HIP + 22 * abs(sin(w)) * k - 90 * dip, z], R: turn(-0.16 * k, lerp(-1.85, -1.95, rise(t, 12.5, 13.5)), 0), pose: blendPose(STANDP, { legL: [0.75 * sin(w) * k + 0.8 * dip, 0, 0.05], legR: [-0.75 * sin(w) * k + 0.8 * dip, 0, -0.05], shinL: [-0.9 * max(0, cos(w)) * k - 1.5 * dip, 0, 0], shinR: [-0.9 * max(0, -cos(w)) * k - 1.5 * dip, 0, 0], armL: [-0.8 * sin(w) * k - 0.9 * dip, 0, 0.2], armR: [0.8 * sin(w) * k - 0.9 * dip, 0, -0.2], foreL: [0.9 * k, 0, 0], foreR: [0.9 * k, 0, 0] }, rise(t, 12.4, 12.8)), on: 2 }; }
    if (t < SLAM) { // up, one slow turn at the top, then straight down
      const u = (t - 15.4) / (SLAM - 15.4), a = [-700, TOP + HIP - 90, -330], v = rise(u, 0, 0.6), drop = u > 0.8 ? ((u - 0.8) / 0.2) ** 2 : 0, y = lerp(a[1], 1210, 1 - (1 - min(1, u / 0.62)) ** 2) - 40 * sin(max(0, u - 0.62) * 8), top = [0, 0, 0]; const over1 = page.at;
      const at = [lerp(a[0], over1[0], v), lerp(y, over1[1], drop), lerp(a[2], over1[2], v)], flip = rise(u, 0.05, 0.66), R0 = mul(turn(0, lerp(-1.95, PI, rise(u, 0.05, 0.6)), 0), turn(-PI / 2 * flip - tau * rise(u, 0.08, 0.62) , 0, 0));
      return { at, R: R0, pose: blendPose(blendPose({ legL: [0.8, 0, 0.05], legR: [0.8, 0, -0.05], shinL: [-1.5, 0, 0], shinR: [-1.5, 0, 0], armL: [-0.9, 0, 0.2], armR: [-0.9, 0, -0.2] }, TUCK, rise(u, 0, 0.18)), FLYP, rise(u, 0.5, 0.7)), on: 2 }; }
    const back = upright(0, 1010, 0, TOP);
    if (t < 26.6) return { ...page, pose: blendPose(FLYP, PUSH, rise(t, 25.6, 26.6)), on: 2 };
    if (t < 30) { const u = rise(t, 26.6, 28.6), v = rise(t, 27.6, 30), up = { at: [0, TOP + HIP + 10, 260], R: turn(0, PI, 0) }; return { at: [0, lerp(page.at[1], up.at[1], u) + 24 * abs(sin(v * PI * 3)) * (v < 1 ? 1 : 0), lerp(lerp(page.at[2], up.at[2], u), back.at[2], v)], R: mul(mixR(page.R, up.R, u), turn(0, PI * rise(t, 28.6, 30), 0)), pose: blendPose(PUSH, { ...STANDP, legL: [0.35 * sin(v * PI * 3), 0, 0.07], legR: [-0.35 * sin(v * PI * 3), 0, -0.07] }, rise(t, 26.8, 28.4)), on: 2 - rise(t, 26.6, 29) }; }
    if (t < 33.4) { const w = hold(t, 30.4, 30.9, 32.4, 33); return { ...back, pose: blendPose(STANDP, { armL: [0.95, 0, -0.25 + 0.16 * sin(t * 13)], armR: [0.95, 0, 0.25 - 0.16 * sin(t * 13)], foreL: [0.7, 0, -0.5], foreR: [0.7, 0, 0.5], head: [-0.25, 0, 0] }, w), on: 1 }; }
    return { at: tinP([-180, TIN.h + 62, -TIN.d / 2 + 50]), R: TIN.R, pose: { ...SITP, legL: [1.5, 0, 0.12], shinL: [-1.45 + 0.16 * sin(t * 1.9), 0, 0], shinR: [-1.45 - 0.16 * sin(t * 1.9), 0, 0] }, on: 1 };
  }
  // ---- The first act's cars: out of the tin, down the page, round into a line in front of the demon. ----
  const SLOT = [2, 0, 3, 1, 4], lineX = i => LINEX[i], LINEZ = -540;
  const OUT = lazy(() => list(5, i => { const b = BAY(i), f = tinP([(i - 2) * 240, 14, -560]), x = lineX(i); return route([[0, [b[0], b[2]]], [1, [f[0], f[2]]], [2.3, [-790 + 0.12 * x, -60 - 40 * i]], [3.5, [-520 + 0.62 * x, -800]], [4.4, [x - 60, -900]], [5.6, [x, LINEZ]]]); }));
  function carOne(i, T) { // the car's state in the first act
    const k = [0, 3, 1, 4, 2][SLOT[i]], t = clamp((T - 34.2 - k * 0.42) * 0.92, 0, 5.6), lag = A2(T) - i * 0.62; if (lag > -1.2) { const q = carState(i, A2(T)); return { ...q, on: 1, burn: 1 - rise(lag, -1.2, -0.2), spin: q.spin + 900 }; } const R1 = OUT()[i], p = R1(t), a = R1(t - 0.05), b = R1(t + 0.05); let yaw = atan2(-(b[0] - a[0]), -(b[1] - a[1]));
    if (t <= 0.05) yaw = TIN.yaw; if (t > 4.4) { const w = rise(t, 4.4, 5.5); let d = PI - yaw; d = atan2(sin(d), cos(d)); yaw = t >= 5.58 ? PI : yaw + d * w; }
    const inTin = 1 - rise(t, 0.5, 1.02), z = p[1], burn = rise(T, 45.6, 46.6), f = max(onPage(p[0], z), TOP); const y = lerp(f, TOP + 16, inTin);
    return { at: [p[0], y, z], R: turn(-0.05 * burn, yaw + 0.05 * burn * sin(T * 9 + i), 0), spin: t * 330 + 900 * max(0, T - 45.6) * burn, steer: 0, on: rise(T, 32.6 + 0.24 * SLOT[i], 32.9 + 0.24 * SLOT[i]), floor: y, burn, slide: burn * 500, bob: 1.6 * sin(T * 26 + i * 2) * rise(T, 33, 33.5) };
  }
  // The last scene: the red car follows the margin while the fairy watches, and stops beside the demon.
  function carLast(i, t) {
    if (i === 0) { const u = rise(t, 34.4, 43.6), x = lerp(-905, 330, u), v = 1 - rise(t, 43.4, 44); return { at: [x, 0, -668 - 14 * sin(u * 9)], R: turn(0, -PI / 2 - 0.1 * cos(u * 9) * v - 0.5 * rise(t, 43, 44.4), 0), spin: x, steer: 0, on: 1 - 0.55 * rise(t, 45, 47), floor: 0, bob: v * 1.2 * sin(t * 24) }; }
    const p = tinP([-330 + i * 175, 0, -470]); return { at: [p[0], TOP, p[2]], R: turn(0, TIN.yaw + 0.12 * (i - 2.5), 0), spin: 0, on: 0.6, floor: TOP };
  }
  function carThird(i, t) {
    if (t >= 33.4) return carLast(i, t); const q = carState(i, 66), j = slotOf(i), back = rise(t, 13.5, 17.5), jump = t > SLAM ? 74 * Math.exp(-(t - SLAM) * 2.2) * abs(sin((t - SLAM) * 7)) : 0, d = norm([q.at[0], 0, q.at[2]]); const at = add(q.at, d, 150 * back); at[1] = onPage(at[0], at[2]) + jump; return { ...q, at, spin: -150 * back, slide: 0, floor: onPage(at[0], at[2]), R: mul(q.R, turn(0.004 * jump, 0, 0.003 * jump * (j % 2 ? 1 : -1))) };
  }

  // ---- The demon through the film. ----
  function demonAt(T) {
    const t = A2(T), t3 = A3(T);
    if (T < 15.6) return null;
    if (T < ACT2) { const up = rise(T, 18, 21.6), w = rise(T, 18.4, 21.4), at = [0, 0, 150 * w], roar = hold(T, 21.6, 22.3, 23.4, 24.4) + hold(T, 39.4, 40.2, 42, 43) + hold(T, 47, 47.6, 49, 50); const base = list(6, i => ({ a: i / 6 * tau + 0.02, p: homeOf(i, -3) }));
      return { at, h: lerp(5, 388, up) + 10 * sin(T * 1.6) * up, s: lerp(DS, 1.32, up), yaw: DEM.yaw(-3) * w + 0.16 * sin(T * 0.8) * w, k: 0.03 + 0.97 * rise(T, 17.9, 20.4), ghost: rise(T, 17, 17.8), lean: PI / 2 * (1 - up) - 0.18 * rise(T, 35, 38) - 0.1 * roar, open: 0.25 * up + roar, feet: base.map((f, i) => { const o = rise(T, 15.9 + i * 0.34, 17 + i * 0.34), c1 = [cos(f.a) * 60, 0, sin(f.a) * 60]; return { a: f.a, p: [lerp(c1[0], f.p[0], o), 210 * sin(PI * o) - 70 * (1 - o), lerp(c1[2], f.p[2], o)], b: f.p, hit: T - 17 - i * 0.34, up: rise(T, 15.7 + i * 0.3, 16.8 + i * 0.3) }; }), face: rise(T, 17.6, 18.1), bulk: rise(T, 18.2, 21) }; }
    if (t3 > SLAM + 0.05) return null;
    // Second and third act: one body, one set of feet; it hunts, strikes, is shut in, and at the end looks up.
    const m = bodyAt(t), p = HAUNT(t), fear = rise(t3, 18.9, 20.2), sq = rise(t3, SLAM - 0.16, SLAM + 0.04), held = hold(t, 44, 46, 52, 54), sees = hold(t, 30.9, 31.5, 32.3, 32.9), bite = hold(t, 5.4, 6, 6.6, 7.4) + hold(t, 20.4, 21.2, 22, 23) + hold(t, 27.2, 27.7, 28, 28.6) + hold(t, 57, 58, 62, 64) + 0.6 * hold(t3, 12, 13, 14.6, 15), leap = hold(t, 20.5, 21.3, 21.5, 22.5), s = DEM.size(t) * (1 - 0.1 * fear) * (1 - 0.5 * sq), rear = hold(t3, 12.4, 13.2, 15, 15.5);
    return { at: [p[0] + m.x, 0, p[1] + m.z], h: lerp((292 - 60 * held) * DEM.size(t) + m.up + 150 * leap + 60 * rear - 110 * fear + 12 * sin(T * 4.4), 40, sq), s, yaw: DEM.yaw(t), lean: -0.2 - 0.25 * bite + 0.2 * held - 0.35 * sees + 0.3 * leap + m.lean + 1.15 * rise(t3, 16.2, 17.2), open: 0.35 + 0.7 * bite + m.open + 0.9 * sees + 0.8 * fear, feet: feetAt(t), face: 1, roll: 0.07 * sin(T * 22) * fear + m.roll };
  }
  const gloomAt = T => T < ACT3 ? lerp(0.92 * rise(T, 15.4, 21.5), 0.72, rise(T, 34, 50)) : 0.72 * (1 - rise(T, ACT3 + SLAM + 0.1, ACT3 + SLAM + 3));
  const tinState = T => ({ open: rise(T, 32.1, 32.75) * (1 - rise(T, 43, 43.9)) + 0.05 * hold(T, 32.75, 32.8, 32.85, 33.1), up: rise(T, ACT2 + 57.2, ACT2 + 58.3) * (1 - rise(T, ACT3 + 28.6, ACT3 + 30.4)) });
  // The chest plate on its way: out of the tin, up into the light, and down on to the robot.
  const PLATE0 = ACT2 + 58, CLICK = 3.75, clickAt = lazy(() => { const q = robotAtT(CLICK); q.J = robotJ(q); return { p: at3(q.J.chest.at, q.J.chest.R, RS, [0, 119, 0]), R: q.J.chest.R }; });
  function plateAt(T) {
    const t3 = A3(T); if (T < PLATE0 || t3 >= CLICK) return null; const u = rise(T, PLATE0, PLATE0 + 3.2), v = t3 > 0 ? rise(t3, 1.7, 3.1) : 0, home = t3 > 0 ? rise(t3, 3.1, CLICK) ** 1.6 : 0, c1 = clickAt(), front = add(c1.p, app(c1.R, [0, 0, -1]), 400), a = tinP([-300, 280, 0]), top = add(c1.p, [0, 640, 0]), p = u < 1 ? [lerp(a[0], top[0], u), lerp(a[1], top[1], u), lerp(a[2], top[2], u)] : add(mid(mid(top, front, v), c1.p, home), [0, 16 * sin(T * 2.2) * (1 - v), 0]);
    const spin = (T - PLATE0) * 1.9, w = rise(t3, 1.5, 3.2); let R = turn(0.2 * (1 - w), lerp(spin, TIN.yaw - PI / 2 + tau * round(((ACT3 + 3.2 - PLATE0) * 1.9 - TIN.yaw + PI / 2) / tau), w), 0); return { p, R };
  }
  const waveOf = t3 => { const t = t3 - SLAM; if (t < 0 || t > 3.4) return null; return (x, z) => { const r = hypot(x, z), f = r - t * 720; return abs(f) < 300 ? 95 * Math.exp(-t * 0.95) * cos(f / 300 * PI / 2) ** 2 * (1 - 0.4 * r / 1300) + 1 : 1; }; };

  // ---- The camera: [from, T => [place, looking at, lens, lens on a tall screen]]. ----
  const cam = keys => { const r = route(keys.map(k => [k[0], [...k[1], ...k[2], k[3] || 720, k[4] || (k[3] || 720) * 0.74]])); return T => { const v = r(T); return [v.slice(0, 3), v.slice(3, 6), v[6], v[7]]; }; };
  const lead = (t, k = 0) => { const p = carPos(k, t); return [p[0], p[1], p[2]]; };
  // Rides with the cars: the place is measured from where they are going. ahead, right and up are in units.
  const ride = (k, ahead, right, up, look, f, ft, lagT = 0.35) => T => { const t = A2(T), s = [0, 1, 2, 3].map(i => lead(t - i * lagT * 0.5, k)), p = s.reduce((a, b) => add(a, b, 0.25), [0, 0, 0]), a = lead(t - 0.7, k), b = lead(t + 0.7, k), d = norm([b[0] - a[0], 0, b[2] - a[2]]), r = [d[2], 0, -d[0]]; const val = x => typeof x === 'function' ? x(t) : x; return [[p[0] + d[0] * val(ahead) + r[0] * val(right), max(p[1] * 0.5 + val(up), 30), p[2] + d[2] * val(ahead) + r[2] * val(right)], add(add(p, d, val(look)), [0, 60, 0]), f, ft || f * 0.8]; };
  const SHOTS = [
    [0, cam([[0, [1100, 1500, -2500], [300, 900, 3000], 620, 470], [4, [380, 1010, -1900], [-60, 330, 600], 660, 470], [7.4, [-160, 700, -1080], [-90, 60, 30], 720, 520]])],
    [7.4, cam([[7.4, [-420, 640, -760], [-40, 0, 30], 720, 520], [11, [-60, 760, -640], [10, 0, 20], 720, 520], [14.4, [150, 520, -640], [0, 0, 40], 760, 560]])],
    [14.4, cam([[14.4, [240, 150, -900], [40, 40, 0], 720, 500], [17.6, [60, 130, -960], [20, 120, 60], 700, 470], [21.5, [-240, 130, -1080], [20, 400, 160], 680, 450], [23.2, [-280, 120, -1040], [10, 430, 160], 700, 460]])],
    [23.2, cam([[23.2, [-560, 300, 330], [-720, 330, 1000], 720, 560], [26.2, [-470, 190, 560], [-660, 110, 1010], 720, 560], [28.4, [-900, 480, 400], add(lockAt, [40, 60, 0]), 740, 600]])],
    [28.4, cam([[28.4, [-930, 640, 520], add(lockAt, [10, 60, 0]), 760, 640], [32, [-1010, 690, 420], add(lockAt, [0, 50, 0]), 760, 640]])],
    [32, cam([[32, tinP([120, 210, -1130]), tinP([0, 190, -100]), 700, 420], [34.6, tinP([-40, 130, -1040]), tinP([0, 150, -100]), 700, 430], [36.4, [-650, 430, -70], tinP([0, 90, -330]), 660, 420]])],
    [36.4, cam([[36.4, [-560, 250, -1560], [-420, 160, -200], 700, 440], [39.6, [120, 190, -1300], [0, 330, 100], 680, 420], [41.4, [90, 170, -1220], [0, 350, 100], 680, 420]])],
    [41.4, cam([[41.4, [-70, 235, -80], [0, 70, -560], 660, 400], [44.8, [110, 120, -50], [-10, 80, -560], 660, 400]])],
    [44.8, cam([[44.8, [-250, 95, -300], [-20, 44, -520], 760, 640], [47.4, [-150, 62, -372], [-28, 36, -494], 760, 680], [48.9, [-128, 62, -350], [-30, 42, -486], 720, 660]])],
    [48.9, cam([[48.9, [-120, 190, -1110], [0, 230, 0], 660, 440], [50, [-90, 200, -1010], [10, 220, 60], 660, 440]])],
    // second act
    [ACT2, cam([[ACT2 + 0, [-360, 95, -700], [60, 170, -150], 600, 430], [ACT2 + 1.3, [-390, 100, -650], [80, 140, -60], 620, 440], [ACT2 + 2.6, [-430, 110, -560], [180, 130, 420], 640, 440]])],
    [ACT2 + 2.6, cam([[ACT2 + 2.6, [960, 560, -380], [500, 120, 760], 760, 540], [ACT2 + 4.4, [930, 520, -390], [520, 190, 480], 780, 540], [ACT2 + 5.6, [820, 400, -470], [450, 170, 330], 780, 540]])],
    [ACT2 + 5.6, ride(2, t => 1120, t => -190 + 330 * rise(t, 5, 9), t => 250 + 50 * sin(t), -160, 960, 780)],
    [ACT2 + 9.4, cam([[ACT2 + 9.4, [640, 560, -2020], [330, 130, -760], 720, 560], [ACT2 + 11.4, [960, 560, -1940], [760, 90, -700], 720, 560], [ACT2 + 13.2, [1230, 560, -1650], [960, 90, -460], 720, 560], [ACT2 + 14.6, [1370, 640, -1250], [2010, 20, 60], 720, 580]])],
    [ACT2 + 14.6, cam([[ACT2 + 14.6, [1560, 150, -340], [2130, 60, 180], 700, 680], [ACT2 + 17, [1420, 210, 60], [2230, 60, 620], 700, 680], [ACT2 + 18.6, [1040, 560, -430], [1540, 220, 500], 760, 580], [ACT2 + 20, [330, 540, -420], [1040, 430, 330], 760, 580]])],
    [ACT2 + 20, cam([[ACT2 + 20, [330, 110, -600], [760, 470, 250], 820, 680], [ACT2 + 21.6, [150, 100, -660], [440, 470, 130], 820, 680], [ACT2 + 23.6, [-60, 130, -820], [80, 330, 40], 760, 640], [ACT2 + 25.4, [-330, 200, -960], [-330, 190, -80], 700, 480]])],
    [ACT2 + 25.4, cam([[ACT2 + 25.4, [-640, 230, -1440], [-790, 80, -640], 780, 600], [ACT2 + 27.6, [-330, 170, -1400], [-470, 110, -780], 780, 600], [ACT2 + 30.6, [250, 330, -1330], [250, 110, -400], 760, 560]])],
    [ACT2 + 30.6, cam([[ACT2 + 30.6, [620, 250, -1190], [60, 190, -60], 760, 560], [ACT2 + 32.2, [-120, 240, -1230], [0, 230, -20], 860, 605], [ACT2 + 33.5, [-860, 190, -760], [-330, 200, -40], 900, 650], [ACT2 + 34.6, [-960, 190, -820], [-270, 170, -70], 860, 627]])],
    [ACT2 + 34.6, cam([[ACT2 + 34.6, [-560, 200, -1120], [-260, 220, -200], 940, 672], [ACT2 + 35.7, [-400, 190, -1180], [-230, 190, -280], 960, 694], [ACT2 + 36.6, [-120, 180, -1230], [-50, 190, -330], 960, 694], [ACT2 + 37.4, [60, 190, -1240], [30, 190, -300], 940, 672]])],
    [ACT2 + 37.4, cam([[ACT2 + 37.4, [380, 190, -1180], [40, 250, -150], 920, 672], [ACT2 + 38.6, [330, 170, -1240], [50, 210, -330], 920, 672], [ACT2 + 40, [200, 210, -1290], [170, 130, -420], 920, 672]])],
    [ACT2 + 40, cam([[ACT2 + 40, [-60, 350, -1420], [0, 200, -200], 920, 672], [ACT2 + 42.1, [-60, 400, -1440], [0, 170, -260], 920, 672], [ACT2 + 43.8, [-140, 1060, -1080], [0, 20, -60], 760, 582]])],
    [ACT2 + 43.8, cam([[ACT2 + 43.8, [-160, 1330, -760], [0, 0, 0], 720, 500], [ACT2 + 46.4, [-90, 1500, -520], [0, 0, 10], 730, 540]])],
    [ACT2 + 46.4, cam([[ACT2 + 46.4, [430, 430, -900], [60, 130, -190], 860, 650], [ACT2 + 47.6, [330, 390, -900], [50, 90, -230], 860, 650], [ACT2 + 48.6, [260, 400, -960], [60, 60, -270], 860, 650], [ACT2 + 50.3, [60, 520, -1150], [20, 50, -250], 860, 650]])],
    [ACT2 + 50.3, cam([[ACT2 + 50.3, [-30, 1560, -430], [0, 0, 10], 740, 580], [ACT2 + 52.9, [40, 1440, -470], [0, 0, 20], 750, 600]])],
    [ACT2 + 52.9, cam([[ACT2 + 52.9, [-250, 300, -1480], [0, 230, -60], 860, 627], [ACT2 + 55, [60, 260, -1450], [60, 210, -90], 880, 627], [ACT2 + 57, [260, 420, -1380], [0, 200, 0], 700, 470]])],
    [ACT2 + 57, cam([[ACT2 + 57, [260, 420, -1380], [0, 200, 0], 700, 470], [ACT2 + 58.6, [20, 270, -1290], [-160, 290, 60], 700, 480], [ACT2 + 60.6, [-80, 210, -1200], [-190, 320, 100], 700, 480]])],
    [ACT2 + 60.6, cam([[ACT2 + 60.6, [-690, 560, 60], add(TIN.at, [-20, 560, 0]), 700, 520], [ACT3, [-640, 520, 130], add(TIN.at, [-60, 900, 0]), 700, 520]])],
    // third act
    [ACT3, cam([[ACT3, [-870, 900, 330], add(TIN.at, [-90, 440, 0]), 720, 540], [ACT3 + 3, [-800, 760, 440], add(TIN.at, [-110, 620, 0]), 740, 560], [ACT3 + 4.9, [-760, 640, 390], add(TIN.at, [-80, 650, 0]), 720, 540]])],
    [ACT3 + 4.9, cam([[ACT3 + 4.9, [-700, 300, 60], add(TIN.at, [20, 640, 0]), 700, 500], [ACT3 + 8.4, [-640, 170, -60], add(TIN.at, [10, 760, 0]), 700, 500]])],
    [ACT3 + 8.4, cam([[ACT3 + 8.4, [-760, 330, -1240], [-1350, 560, 200], 660, 470], [ACT3 + 9.8, [-900, 340, -1250], [-1390, 190, -430], 700, 500], [ACT3 + 12.6, [-640, 260, -1310], [-1180, 440, -480], 700, 480]])],
    [ACT3 + 12.6, cam([[ACT3 + 12.6, [-190, 210, -1230], [-1010, 470, -480], 700, 560], [ACT3 + 15.4, [60, 190, -1230], [-520, 480, -240], 680, 520], [ACT3 + 17.4, [120, 150, -1220], [-160, 840, -60], 680, 500], [ACT3 + 19.7, [110, 140, -1210], [0, 900, 0], 680, 500]])],
    [ACT3 + 19.7, cam([[ACT3 + 19.7, [60, 2560, -420], [0, 0, 10], 700, 660], [ACT3 + 20.9, [40, 2380, -420], [0, 0, 10], 760, 700]])],
    [ACT3 + 20.9, cam([[ACT3 + 20.9, [150, 210, -1240], [0, 560, 0], 620, 420], [ACT3 + 21.8, [150, 210, -1240], [0, 190, 0], 620, 420], [ACT3 + 24.6, [110, 330, -1260], [0, 170, 0], 620, 420], [ACT3 + 27, [60, 660, -1330], [0, 260, 60], 680, 440], [ACT3 + 30.4, [0, 1330, -780], [0, 120, 180], 700, 460], [ACT3 + 33.4, [0, 1420, -700], [0, 0, 40], 720, 500]])],
    [ACT3 + 33.4, cam([[ACT3 + 33.4, [-1060, 160, -1140], [-760, 90, -520], 700, 520], [ACT3 + 37.6, [-560, 210, -1230], [-330, 70, -480], 720, 520], [ACT3 + 42.6, [120, 620, -1270], [70, 20, -330], 720, 520], [END, [110, 1010, -1130], [50, 0, -190], 760, 520]])]
  ];
  // A tall screen shows more desk and ceiling than the shot needs, so there the camera comes in and looks down more, except
  // where a shot looks up at something high (the list of its starting times).
  const LOW = new Set([32, 44.8, ACT2 + 14.6, ACT2 + 20, ACT2 + 60.6, ACT3 + 4.9, ACT3 + 12.6, ACT3 + 19.7]);
  function cameraAt(T) { let i = 0; while (i < SHOTS.length - 1 && T >= SHOTS[i + 1][0]) i++; let [p, q, f, ft] = SHOTS[i][1](T); if (!wide()) { const d = hypot(q[0] - p[0], q[2] - p[2]), k = LOW.has(SHOTS[i][0]) ? 0 : clamp(1.25 - (p[1] - q[1]) / (d + 1), 0, 1); p = [lerp(p[0], q[0], 0.08 * k), p[1] + 0.3 * d * k, lerp(p[2], q[2], 0.08 * k)]; q = [q[0], q[1] + 0.07 * d * k, q[2]]; ft *= 1.16; } const t3 = A3(T) - SLAM, sh = t3 > 0 && t3 < 1.2 ? 16 * Math.exp(-t3 * 5) : 0; return aim([p[0] + sh * sin(t3 * 47), p[1] + sh * cos(t3 * 39), p[2]], q, 0, { f: wide() ? f : ft, near: 8 }); }
  const unview = (P, v) => { const cy = cos(P.yaw), sy = sin(P.yaw), cp = cos(P.pitch), sp = sin(P.pitch), z1 = -v[1] * sp + v[2] * cp; return [P.pos[0] + v[0] * cy + z1 * sy, P.pos[1] + v[1] * cp + v[2] * sp, P.pos[2] - v[0] * sy + z1 * cy]; };

  // The pencil's way through the last letters of the line, lifted from stroke to stroke.
  const lastWords = lazy(() => { const s = LINES().slice(-5), out = []; for (const [i, r] of s.entries()) { if (i) out.push([...mid([...s[i - 1][s[i - 1].length - 1], 0], [...r[0], 0], 0.5).slice(0, 2), 26]); for (const p of r) out.push([p[0], p[1], 0]); } return out; });
  // Which way the fairy faces: along her flight when she is fast, to the camera when she hangs still. Worked out once for the
  // whole film with a limit on how fast she turns, so she never flips round between two frames.
  const YAWS = {}, YSTEP = 1 / 20;
  function fairyYaw(T) {
    const Y = YAWS[wide()] ||= (() => {
      const out = []; let y = 0, shot = -1;
      for (let n = 0; n <= (END + 1) / YSTEP; n++) {
        const u = n * YSTEP; if (u > 29.2 && u < 32) { out.push(y = -spinKey(u) + PI); continue; }
        const a = fairyAt(u - 0.12), b = fairyAt(u + 0.12), at = fairyAt(u), C = cameraAt(u).pos, vx = b[0] - a[0], vz = b[2] - a[2], w = rise(hypot(vx, vz), 12, 70), to = atan2(-(C[0] - at[0]), -(C[2] - at[2])), way = w > 0.5 ? atan2(-vx, -vz) : to;
        let i = 0; while (i < SHOTS.length - 1 && u >= SHOTS[i + 1][0]) i++;
        const d = atan2(sin(way - y), cos(way - y)); y += i !== shot ? d : clamp(d * 0.24, -0.26, 0.26); shot = i; out.push(y);
      }
      return out;
    })(), k = clamp(T / YSTEP, 0, Y.length - 1.001), i = floor(k), d = Y[i + 1] - Y[i]; return abs(d) > 0.6 ? Y[i] : Y[i] + d * (k - i);
  }
  // ---- One picture of the film. b is the canvas, c the plane in front of it. ----
  function frameAt(b, c, T, X, Y, o = {}) {
    vX = X; vY = Y; const TR = b.getTransform?.(), px = TR ? hypot(TR.a, TR.b) : 1; seen = { x0: -X * 1.03, y0: -Y * 1.03, x1: X * 1.03, y1: Y * 1.03, px };
    const P = cameraAt(T), g = gloomAt(T), t = A2(T), t3 = A3(T), items = [], D = demonAt(T), fly = fairyAt(T), F = { at: fly, t: T, s: T < 22.4 ? 0 : T < 34 ? 1.25 * rise(T, 22.4, 23) : 1.15, trail: k => fairyAt(T - k) };
    const fv = sub(fairyAt(T + 0.12), fairyAt(T - 0.12)); F.yaw = fairyYaw(T); F.lean = -clamp(hypot(fv[0], fv[2]) * 0.004, 0, 0.7);
    const cars = T >= 32 ? list(5, i => T < ACT2 ? carOne(i, T) : T < ACT3 ? carState(i, t) : carThird(i, t3)) : [], tin = tinState(T);
    if (t3 > 33.4) { const q = cars[0], sit = rise(t3, 44, 45.6); F.at = mid(add(q.at, [-60 - 30 * sin(t3), 170 + 30 * sin(t3 * 2), 70]), add(q.at, [0, 78, 0]), sit); F.trail = sit > 0.5 ? null : k => add(F.at, [-k * 150, 20 * sin((t3 - k) * 3), 0]); F.yaw = lerp(-PI / 2, -0.15, sit); F.s = 1.15; F.lean = 0; }
    const points = []; if (F.s > 0) { const v = norm(sub(P.pos, F.at)); points.push({ at: add(add(F.at, [0, 80, 0]), v, 130), col: '#c8fff0', power: 0.9, reach: 240 }); }; if (D && D.face) points.push({ at: [D.at[0], D.h * 0.6, D.at[2] - 120], col: coral, power: 0.7 * g, reach: 330 });
    const power = hold(t, 50.5, 53, 63.9, 64.1) * (0.8 + 0.2 * sin(T * 2.1)) + (t3 > 0 ? 0.75 * (1 - rise(t3, SLAM - 0.3, SLAM)) : 0); if (power > 0.05) points.push({ at: [0, 120, 0], col: '#ffd9a0', power: 0.8 * power, reach: 620 }); if (tin.open > 0.3) points.push({ at: tinP([0, 150, -330]), col: '#ffd890', power: 0.7 * rise(tin.open, 0.3, 1), reach: 420 });
    room(b, P, g, T); const B = beams(deskLight(g, points), P.pos), rip = waveOf(t3); deskTop(b, P, g, T, beams(deskLight(g), P.pos), { rip });
    // The lamps' light on the desk, as round pools: cell by cell it would show the cells.
    for (const p of points) lightPool(b, P, [p.at[0], 1.5, p.at[2]], p.reach * 1.5, p.col, 0.34 * p.power * (0.4 + 0.6 * g));
    // Flat on the page: the doodle, the ink, the tracks, the print.
    const u1 = clamp((T - 4.6) / 8, 0, 1); const doodle = () => { if (!(T > 4.6 && T < 18.4)) return; const s = sketchTo(u1), wet = rise(T, 13.6, 15.4); strokes(b, P, s.lines, 9 + 9 * wet, wet > 0 ? tint('#3b3350', '#7a5ad0', wet) : '#3b3350', { y: 1.6, a: 1 - rise(T, 17.8, 18.4) }); if (wet) strokes(b, P, s.lines, 5, '#e6d8ff', { y: 1.9, a: 0.7 * wet * (1 - rise(T, 17.4, 18)) }); };
    if (T > 14.6 && t3 < SLAM) { const gone = t3 > 0 ? 1 : 1, r = 330 * rise(T, 14.8, 20.5) * (1 - 0.42 * rise(T, 34, 41)) * (1 - rise(t, 0, 7)) * gone; if (r > 3) puddle(b, P, pool(0, 10, r, 1, T, LITE ? 20 : 30), 1, 1, g); if (T > ACT2 && D) puddle(b, P, pool(D.at[0], D.at[2] + 40, 150 * D.s, 4, T, 20), 1, 1.1, g); }
    doodle(); lake(b, P, T, g);
    if (t > DRAW0 && t3 < SLAM) { sealRing(b, P, rise(t, 33.5, DRAW0), '#1b1526', 0.85); wounds(b, P, t, g); sealTracks(b, P, t, power, T, g); } else if (T > ACT2 && t3 < SLAM + 0.3) { if (t > 33.5 && t3 < 0) sealRing(b, P, rise(t, 33.5, DRAW0), '#1b1526', 0.85); wounds(b, P, t, g); }
    if (t3 >= SLAM) print(b, P, 1, g, rip, hold(t3, 45.2, 45.5, 46.6, 47));
    if (t3 > 34.4) strokes(b, P, list(28, i => [[-905 + i * 46, -668 - 14 * sin((i * 46) / 1235 * 9)], [-882 + i * 46, -668 - 14 * sin((i * 46 + 23) / 1235 * 9)]]).filter(r => r[1][0] < cars[0].at[0] - 60), 8, '#3b3350', { y: 1 });
    // Skids behind sliding tyres, for half a second: two bands in one piece each, fading toward the old end.
    if (T >= ACT2 && t < DRAW0) for (let i = 0; i < 5; i++) { const mark = [], n = LITE ? 9 : 13; for (let k = 0; k < n; k++) { const q = carPos(i, t - k * 0.06), e = carPos(i, t - k * 0.06 + 0.03), dx = e[0] - q[0], dz = e[2] - q[2], l = hypot(dx, dz); if (q[1] > 2 || l < 1.5) break; mark.push([q[0], q[2], -dz / l, dx / l, onPage(q[0], q[2]) + 1.4]); } for (let a = 0; a < 3; a++) { const part = mark.slice(a * (n - 1) / 3 | 0, ((a + 1) * (n - 1) / 3 | 0) + 1); if (part.length > 1) for (const s of sides) flat(b, P, [...part.map(m => [m[0] + m[2] * 43 * s, m[4], m[1] + m[3] * 43 * s]), ...part.slice().reverse().map(m => [m[0] + m[2] * 32 * s, m[4], m[1] + m[3] * 32 * s])], rgba('#1c1238', 0.4 - 0.12 * a)); } }
    // Shadows, then everything that stands.
    cars.forEach(q => { if (!(T < 35 && q.at[1] > TOP + 12 && q.floor > TOP + 12)) carShade(b, P, q, lerp(0.42, 0.34, g)); });
    if (T > 32.4) lay(b, () => cars.forEach((q, i) => carBeam(b, P, i, q, (0.17 - 0.09 * hold(T, 32, 32.1, 49.5, 51)) * (q.on ?? 1) * (0.25 + 0.75 * g), 430)));
    if (D && D.h > 60) { shadeOf(b, P, cast(demonHull(D), 0), 0.34, 1.6); for (const f of D.feet) shadeOf(b, P, circle(f.p[0] + 14, f.p[2] + 10, 30 * D.s, 8), 0.3, 1.8); }
    const Q = t3 >= 0 || t > 57.1 ? robotAtT(max(0, t3)) : null; if (Q) { if (t3 > 8.4) robotShade(b, P, Q, 0.3 * rise(t3, 8.4, 8.8), onPage(Q.at[0], Q.at[2]) + 1); robotFaces(items, b, P, B, Q); }
    stillThings(items, b, P, B); items.push(...tinFaces(b, P, B, tin)); cars.forEach((q, i) => carFaces(items, b, P, B, i, q)); if (D) { demonFaces(items, b, P, B, D, T); }
    { // the ink bottle, knocked over when the demon comes up
      const u = clamp((T - spillT) / 0.55, 0, 1) ** 2, k = u * (PI / 2 - 0.02) + (T > spillT + 0.55 ? 0.05 * Math.exp(-(T - spillT - 0.55) * 5) * sin((T - spillT) * 30) : 0), shudder = hold(T, 15.8, 16, 17, 17.2) * 0.03 * sin(T * 50); items.push(...faces(b, P, bottleMesh(), { at: [BOTTLE[0] + 60 * u, 105 * (1 - u) * 0 + 96 * u, BOTTLE[1]], turn: [0, -0.5, k + shudder] }, B));
      const cu = clamp((T - spillT - 0.2) / 0.9, 0, 1); items.push(...faces(b, P, capMesh(), { at: [lerp(BOTTLE[0] + 160, 760, cu), TOP + 20 + 150 * sin(PI * cu), lerp(BOTTLE[1] - 120, -330, cu)], turn: [cu * 3.1 * 2 + (cu >= 1 ? PI : 0) * 0, 0, 0] }, B)); }
    for (const d of DOMINO) { const R = mul(turn(0, d.yaw + PI / 2, 0), turn(dominoTurn(d, t), 0, 0)); shadeOf(b, P, cast(boxPts(d.at, R, 118, 205, 74)), 0.34); items.push(...faces(b, P, rubber(), { at: d.at, R }, B)); }
    { // the pencil: writes the last letters, draws the doodle, then is let go
      let at, tn = [0.5, -0.6, -0.42]; if (T < 2.6) { const l = lastWords(), v = min(1, T / 2.5) * (l.length - 1.001), i = floor(v), p = mid(l[i], l[i + 1], v - i); at = [p[0], 2 + p[2], p[1]]; } else { const sk = sketchTo(u1), s = sk.tip, e = lastWords()[lastWords().length - 1], w = rise(T, 2.6, 4.5); at = [lerp(e[0], s[0], w), 2 + 150 * sin(PI * w) + sk.lift, lerp(e[1], s[1], w)]; }
      if (T > 12.6) { const f = rise(T, 12.7, 13.5) ** 1.6, roll = rise(T, 13.3, 15.8); at = [lerp(at[0], -520, f) - 440 * roll, lerp(at[1], 25, f), lerp(at[2], -520, f) - 190 * roll]; tn = [lerp(0.5, PI / 2, f), lerp(-0.6, 0.35, f) - 0.31 * roll, lerp(-0.42, 0, f)]; }
      if (t3 > SLAM) { const u = clamp((t3 - SLAM) / 1.5, 0, 1); at = [lerp(-960, 660, u), 25 + 1500 * u * (1 - u), lerp(-710, 130, u)]; tn = [PI / 2 + tau * u, 0.04 + 0.75 * u, 0]; }
      if (T < 13.5 || (t3 > SLAM && t3 < SLAM + 1.5)) shadeOf(b, P, cast([at, at3(at, turn(...tn), 1, [30, 760, 0]), at3(at, turn(...tn), 1, [-30, 760, 0])], 0), 0.24, 1.5); else shadeOf(b, P, [[-26, 0], [30, 6], [34, 740], [-10, 750]].map(([x, z]) => { const q = at3(at, turn(0, tn[1], 0), 1, [x + 14, 0, z]); return [q[0], q[2]]; }), 0.32, 1.5);
      const hit1 = t > 0 && t < 44 ? 1 : 1; items.push(...faces(b, P, pencil(), { at, turn: tn, scale: hit1 }, B)); }
    items.push(...faces(b, P, curlMesh(), {}, B)); if (F.s > 0) fairyFaces(items, b, P, B, F);
    { // the key: off the page, on to the desk, then into the lock with the fairy
      const lid = tin.up, up = rise(T, 25.7, 28.5), sunk = rise(T, 28.5, 29), cy = keyPose(T, P, o.from, X, Y, up, sunk, lid); if (sunk > 0) { const lockY = P.proj(lidP(lid, [0, TIN.h + 57, LOCK[2]])); if (lockY && lid < 0.02) items.push(...clipKey(b, keyFaces(b, P, cy, B), lockY[1] + 1.5)); else if (lid >= 0.02) items.push(...keyFaces(b, P, cy, B)); } else { if (T > 2.6) shadeOf(b, P, cast(boxPts(at3(cy.at, cy.R, KS, [0, 0, 0]), cy.R, 180, 520, 24, KS)), 0.34); const K = keyFaces(T < 3 ? c : b, P, cy, B), z = dot(sub(cy.at, TIN.at), app(TIN.R, [0, 0, 1])); if (z < -TIN.d / 2 && T > 20) for (const f of K) f.d -= 700; items.push(...K); } }
    const GL = T > ACT2 ? globAt(t) : null; if (GL) { shadeOf(b, P, circle(GL.p[0], GL.p[2], 40, 8), 0.3, 1.8); items.push(...faces(b, P, globMesh(), { at: GL.p, turn: [T * 7, T * 5, 0], scale: (0.8 + 0.5 * GL.u) * rise(GL.u, -0.05, 0.22) }, B)); for (let k = 1; k < 6; k++) { const q = globAt(t - k * 0.035); if (q) items.push(...faces(b, P, globMesh(), { at: add(q.p, [14 * sin(k * 5), 12 * cos(k * 3), 0]), turn: [k, T * 5, 0], scale: (0.42 - 0.06 * k) * rise(q.u, 0, 0.3) }, B)); } }
    const PL = plateAt(T); if (PL) items.push(...faces(b, P, chestM(), { at: at3(PL.p, PL.R, RS, [0, -371, 0]), R: PL.R, scale: RS }, B, { look: look() }));
    if (F.s > 0.02) spot(b, P, add(F.at, [0, 40 * F.s, 0]), 210 * F.s, mint, 0.7); // her halo lights the air behind everything near
    paint(items);
    after(b, c, P, T, t, t3, g, { cars, D, F, tin, PL, Q, power, B });
  }
  const clipKey = (c, fs, y) => fs.map(f => ({ d: f.d - 40, draw: () => { c.save(); c.beginPath(); c.rect(-3000, -3000, 6000, 3000 + y); c.clip(); f.draw(); c.restore(); } }));
  function keyPose(T, P, from, X, Y, up, sunk, lid) {
    const rest = { at: [KEY0[0], KEY0[1], KEY0[2]], R: turn(PI / 2, 0.5, 0), s: KS };
    if (T < 3) { const f = from || { x: X * 0.35, y: 0, w: 200 }, d = 900, s = 0.62, z = P.f * 240 * s / f.w, R0 = turn(P.pitch * -1, P.yaw, 0), mid0 = unview(P, [(f.x) * z / P.f, -f.y * z / P.f, z]), a = sub(mid0, app(R0, [0, KEYH / 2 * s, 0])), u = rise(T, 0.7, 2.6), fall = u * u, b1 = rest.at; return { at: [lerp(a[0], b1[0], u), lerp(a[1], b1[1], fall) + 260 * sin(PI * u), lerp(a[2], b1[2], u)], R: mul(mixR(R0, rest.R, u), turn(0, tau * u, 0)), s: lerp(s, KS, u) }; }
    if (T < 3.9) { const h = 40 * abs(sin((T - 3) * 7)) * (1 - rise(T, 3, 3.9)); return { ...rest, at: add(rest.at, [0, h, 0]) }; }
    if (up <= 0) return rest;
    const R = lid > 0 ? mul(lidPlace(lid).R, turn(0, spinKey(99) , 0)) : mul(TIN.R, turn(0, spinKey(T), 0)), tip = lidP(lid, [0, TIN.h + 57 - 255 * KS * 0.86 * sunk, LOCK[2]]);
    if (up < 1) { const hang = fairyAt(T), u = rise(T, 25.7, 26.7), pos = add(hang, [0, -KEYH * KS - 6, -8]), k = rise(T, 28, 28.5); return { at: mid(mid(rest.at, pos, u), tip, k), R: mixR(mul(rest.R, turn(0, 0, 0)), mul(TIN.R, turn(0.16 * sin(T * 3) * (1 - k), 0, 0.12 * sin(T * 4) * (1 - k))), u), s: KS }; }
    return { at: tip, R, s: KS };
  }

  // ---- Light and small things in the air, over the picture. ----
  function after(b, c, P, T, t, t3, g, S) {
    const { cars, D, F, tin, PL, Q, power } = S;
    lay(b, () => {
      cars.forEach((q, i) => carGlow(b, P, i, { ...q, on: (q.on ?? 1) * (0.45 + 0.55 * g) })); if (D && D.face) demonGlow(b, P, D, T, D.face * (0.35 + 0.65 * g)); if (F.s > 0) fairyGlow(b, P, F, T);
      if (tin.open > 0.1 && T < 44) for (let i = 0; i < 5; i++) spot(b, P, BAY(i).map((v, k) => k === 1 ? v + 60 : v), 150, '#ffcf80', 0.3 * tin.open);
      if (PL) { const k = rise(T, PLATE0, PLATE0 + 0.7); spot(b, P, PL.p, 330, '#8fb6ff', 0.42 * k); spot(b, P, PL.p, 150, white, 0.3 * k); }
      if (power > 0.05) for (let i = 0; i < (LITE ? 24 : 46); i++) { const u = frac(T * 0.16 + noise(i * 3)), p = loopAt(i % 5, noise(i + 7)), q = P.proj([p[0], 260 * u, p[1]]); if (q) glow(b, q[0], q[1], min(40, 16 * P.f / q[2]), i % 5 === 1 ? '#aebcff' : COL[i % 5], power * (1 - u) * 0.9); }
    });
    // The key turns: the clunk of the lock, and light in the gap.
    if (T > 31.8 && T < 33.2) splash(b, P, lockAt, T - 31.9, 150, 60, 18, ['#ffe6a0', '#ffc45e'], 3, 0.7);
    // Smoke from the tyres.
    if (T > 45.4 && T < 50) cars.forEach((q, i) => sides.forEach(s => smoke(b, P, add(q.at, [s * 42, 0, i === 0 ? 40 : -50]), [0.25 * s, 0, -1], T + i * 0.31 + s, 0.62 * q.burn, LITE ? 4 : 7, 66)));
    if (t > 1.6 && t < DRAW1) cars.forEach((q, i) => { if (!q.air && q.slide > 130) smoke(b, P, q.at, [0, 0, 0], T + i * 0.4, min(0.5, q.slide / 700), LITE ? 2 : 4, 46); });
    // Ink where a foot comes down, and drops off the climbing legs.
    if (D && T < ACT3) for (const [i, f] of D.feet.entries()) { if (f.hit > 0 && f.hit < 0.7) splash(b, P, f.b, f.hit, 120, 46, LITE ? 7 : 12, [ink, '#2a1a50'], i * 3, 0.7); }
    // A blow that lands: a crown of ink. A blow on the seal: its wall shows there.
    if (T > ACT2 && t3 < SLAM) { for (const q of blowsNear(t, 0, 0.3)) { const u = t - q.t; if (q.kind === 'stab' || q.kind === 'break') splash(b, P, [q.at[0], onPage(...q.at) + 4, q.at[1]], u, 230, 95, LITE ? 14 : 26, [ink, '#2a1a50', '#6a4fc0'], q.n, 0.8); if (q.kind === 'spit') splash(b, P, [q.at[0], 4, q.at[1]], u, 330, 110, LITE ? 18 : 34, [ink, '#2a1a50'], q.n, 0.9); if (q.kind === 'swat') splash(b, P, [q.at[0], 90, q.at[1]], u, 170, 60, 12, ['#fbf6ea', '#d9cfe0'], q.n, 0.7); if (q.kind === 'ram' || q.kind === 'bounce' || q.kind === 'break') splash(b, P, [q.at[0] * (RING / hypot(...q.at)), 140, q.at[1] * (RING / hypot(...q.at))], u, 260, 80, LITE ? 14 : 26, ['#fff2d0', gold, ...COL], q.n, 0.8); } wallFlash(b, P, t); }
    if (T > 15 && T < 22) for (let i = 0; i < 30; i++) { const u = frac(T * 0.5 + noise(i)), a = i * 2.4, r = 300 * rise(T, 15, 19) * noise(i + 5), q = P.proj([cos(a) * r, 190 * sin(PI * u) * noise(i + 9) * rise(T, 15, 16.5), sin(a) * r]); if (q) disc(b, q[0], q[1], min(16, 8 * (1 - u * 0.5) * (1 - rise(T, 21, 22)) * P.f / q[2]), i % 4 ? ink : '#3a2470'); }
    if (T > spillT + 0.4 && T < spillT + 2) splash(b, P, [BOTTLE[0] - 100, 10, BOTTLE[1] + 40], T - spillT - 0.5, 260, 90, 22, [ink, '#2a1a50'], 5, 1.2);
    // The lake throws up arms at the cars that fly over it.
    if (t > 19 && t < 27) for (let i = 0; i < 6; i++) { const u = clamp((t - 19.6 - i * 0.62) / 1.7, 0, 1); if (u <= 0 || u >= 1) continue; const h = 430 * sin(PI * u), x = LAKE[0] + 170 * sin(i * 2.3), z = LAKE[1] + 130 * cos(i * 1.7), lean1 = -120 * u, pts = list(8, k => P.proj([x + lean1 * (k / 7) ** 2 + 18 * sin(k + T * 4), h * k / 7, z])).filter(Boolean); if (pts.length < 8) continue; const L = [], R = []; pts.forEach((p, k) => { const w = (38 * (1 - k / 7) ** 0.7 + (k === 6 ? 9 : 0) + 3) * P.f / p[2]; L.push([p[0] - w, p[1]]); R.unshift([p[0] + w, p[1]]); }); poly(b, [...L, ...R], '#1a1036'); line(b, pts.slice(1, 6).map((p, k) => [p[0] - (22 - k * 3) * P.f / p[2], p[1]]), rgba('#a99aff', 0.7), 5 * P.f / pts[3][2]); }
    // Sparks where the plate goes home.
    if (t3 > CLICK && t3 < CLICK + 1.2 && Q) { const p = chestAt(Q); lay(b, () => { const k = 1 - rise(t3, CLICK, CLICK + 0.35); spot(b, P, p, 330, '#8fb6ff', 0.42 * k); spot(b, P, p, 150, white, 0.3 * k); spot(b, P, p, 420, gold, 0.6 * rise(t3, CLICK, CLICK + 0.2) * (1 - (t3 - CLICK) / 1.2)); }); splash(b, P, p, t3 - CLICK, 420, 70, LITE ? 22 : 46, ['#fff3c8', '#ffc45e', '#ff9a4a'], 2, 1.1); }
    // Red ink: off the pad, then off the chest.
    if (t3 > 9.8 && t3 < 11.2) splash(b, P, PAD.at, t3 - 9.8, 420, 90, 34, [printed, '#e8453e'], 4, 1.2);
    if (t3 > 11 && t3 < SLAM && Q) { const p = chestAt(Q); for (let i = 0; i < 8; i++) { const u = frac(t3 * 1.1 + i / 8), q = P.proj([p[0] + 60 * sin(i * 3), p[1] - 60 - u * u * 420, p[2] + 20 * cos(i)]); if (q) disc(b, q[0], q[1], min(14, 8 * (1 - u) * P.f / q[2]), printed); } }
    // The stamp comes down: a crown of ink, scraps of paper, dust in the returning sun.
    const k = t3 - SLAM; if (k > 0 && k < 6) {
      splash(b, P, [0, 10, 0], k, 1150, 230, LITE ? 60 : 130, [ink, '#2a1a50', printed, ink], 1, 1.7); lay(b, () => { spot(b, P, [0, 60, 0], 900, '#ffcf8a', 0.5 * hold(k, 0, 0.5, 0.8, 3)); });
      for (let r = 0; r < 2; r++) { const u = (k - r * 0.22) / 1.5; if (u > 0 && u < 1) strokes(b, P, [circle(0, 0, 160 + 1250 * u, 60)], 40 * (1 - u), r ? '#ffe0b0' : ink, { a: 0.6 * (1 - u), y: 4, most: 40 }); }
      for (let i = 0; i < (LITE ? 40 : 84); i++) { const a = i * 2.4, life = 3 + 2.6 * noise(i), u = k / life; if (u >= 1) continue; const r = 260 + 1300 * noise(i + 3) * (1 - (1 - u) ** 2), q = P.proj([cos(a) * r, 760 * noise(i + 8) * 4 * u * (1 - u) * (1 - 0.3 * u) + 4, sin(a) * r * 0.8]); if (!q) continue; const s = min(30, 15 * P.f / q[2]), w = abs(cos(k * 5 + i)); b.save(); b.translate(q[0], q[1]); b.rotate(a + k * 2); b.fillStyle = tint(i % 5 ? '#fff2da' : COL[i % 5 === 0 ? floor(i / 5) % 5 : 0], '#8a78b0', g * 0.6); b.fillRect(-s, -s * 0.7 * w, 2 * s, 1.4 * s * w); b.restore(); }
    }
    // Dust hanging in the sun.
    const day = 1 - g; if (day > 0.05) { b.fillStyle = rgba('#fff0c4', 0.55 * day); b.beginPath(); for (let i = 0; i < some(70, 0.55); i++) { const x = P.pos[0] + 2600 * (frac(noise(i) + T * 0.006 * (1 + noise(i + 3))) - 0.5) + sin(P.yaw) * 1300, y = 40 + 1300 * frac(noise(i + 20) + T * 0.008), z = P.pos[2] + 2600 * (noise(i + 40) - 0.5) + cos(P.yaw) * 1300, q = P.proj([x, y, z]); if (q && q[2] > 200) { const r = min(3.4, 2.6 * P.f / q[2] * (0.6 + noise(i))); b.moveTo(q[0] + r, q[1]); b.arc(q[0], q[1], r, 0, tau); } } b.fill(); }
    void c;
  }
  // A frame that throws is skipped, not the act; the canvases keep their scale.
  function play(stage, ms, t0, rate, frame, end) {
    let told = false; return stage.shoot(ms, (b, c, t) => { b.save(); c.save(); try { frame(b, c, t0 + t * rate); } catch (e) { for (const x of [b, c]) { for (let i = 0; i < 64; i++) x.restore(); x.save(); } if (!told) { told = true; root.console?.warn?.('Turboranger: skipped a frame', e); } return; } b.restore(); c.restore(); const T = t0 + t * rate; root.SentaiKeyTurnKit.canvas.cover(T > 1.1 && T < END - 1.6); }, end);
  }
  // Keeps an act's last picture on the page until the next act's stage is up.
  let kept = null; const release = () => { kept?.(); kept = null; };
  function keep(...planes) {
    const page = pageLayer(); if (!page) return; const host = svgEl('foreignObject', { width: innerWidth, height: innerHeight }, page), still = document.createElement('canvas');
    still.width = planes[0].canvas.width; still.height = planes[0].canvas.height; still.style.cssText = 'width:100%;height:100%;display:block'; for (const p of planes) still.getContext('2d')?.drawImage(p.canvas, 0, 0);
    host.appendChild(still); const drop = () => page.remove(); kept = drop; setTimeout(drop, 4000);
  }
  const reduced = () => root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  // The picture comes up out of the page, and at the end the bay comes back through it.
  const thin = (g, a, X, Y) => { g.save(); g.globalCompositeOperation = 'destination-in'; g.fillStyle = rgba(black, a); g.fillRect(-X * 1.4 - 60, -Y * 1.4 - 60, 2.8 * X + 120, 2.8 * Y + 120); g.restore(); };
  function veil(b, c, T, X, Y) { const a = rise(T, 0, 1); if (a < 1) thin(b, a, X, Y); const z = 1 - rise(T, END - 1.4, END - 0.1); if (z < 1) for (const g of [b, c]) thin(g, z, X, Y); }
  // Models and pictures are made before the shot that needs them, one each frame, so no cut and no frame waits.
  const FIRST = [keyArt, keyMesh, boardPic, frontMesh, lecternOnly, backMesh, eastMesh, curtain, postMesh, frameMesh, deskSet, LINES, RULES, DOODLES, GRAIN, CARVED, CLIPS, SHAVINGS, STILL, rulerMesh, bottleMesh, capMesh, pencil, rubber, curlMesh, tinParts, SKETCH, sketchLen];
  const READY = [...FIRST, blobMesh, demonFace, eyeMesh, jawMesh, chinMesh, thigh, nib, fairyBody, wingMesh, wingL, bodies, carWheel, OUT, PUFFS, loopLine, treads, WORD, flatLegs, bot, chestM, look, wetLook, clickAt];
  let done1 = 0; const prepare = () => { if (done1 < READY.length) { const f = READY[done1++]; try { f(); } catch { /* it is made again where it is used */ } } };
  /*TEST*/
  // Act 1: the key leaves the page, lands on the desk and ends up in the tin's lock.
  async function charge({ rotor }) {
    while (done1 < FIRST.length) prepare();
    const st = theatre(), { X, Y, k } = st, r = rotor.getBoundingClientRect(), from = { x: (r.left + r.width / 2) / k - X, y: (r.top + r.height / 2) / k - Y, w: r.width / k }; let last;
    await play(st, ACT2 * 1000, 0, 1, (b, c, T) => { last = [b, c]; if (T > 1.2) prepare(); frameAt(b, c, T, X, Y, { from }); veil(b, c, T, X, Y); }).finished;
    if (last) keep(...last);
  }
  // Act 2: the race. The part on the page waits; the plate in the picture is that part.
  function trail({ pieces, duration }) {
    const st = theatre(), { X, Y } = st; for (const p of pieces) p.style.visibility = 'hidden'; let first = true, last;
    const job = play(st, duration, ACT2, (ACT3 - ACT2) * 1000 / duration, (b, c, T) => { last = [b, c]; if (first) { first = false; release(); } prepare(); frameAt(b, c, T, X, Y); }, () => { for (const p of pieces) p.style.visibility = ''; });
    return () => { if (last) try { keep(...last); } catch { /* the stage has already gone */ } job.stop(); };
  }
  // Act 3: the stamp, and the margin.
  async function arrive() {
    const st = theatre(), { X, Y } = st; let first = true;
    await play(st, (END - ACT3) * 1000, ACT3, 1, (b, c, T) => { if (first) { first = false; release(); } prepare(); frameAt(b, c, T, X, Y); veil(b, c, T, X, Y); }).finished;
  }
  const flight = { duration: (ACT3 - ACT2) * 1000, wake: false, trail, land: arrive };
  themes.turboranger = {
    models: LITE ? 'light' : 'full', // which set this device got, for the readouts
    bench: { covers: true, moments: [3, 40, 57, 79, 98, 129, 136, 158], ready: () => { while (done1 < READY.length) prepare(); } },
    get charge() { return reduced() ? undefined : charge; },
    get flight() { return reduced() ? undefined : flight; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
