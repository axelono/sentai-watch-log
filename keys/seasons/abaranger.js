// Abaranger (2003) · Rodeo. Rebuilt by Claude on the modelled kit (2026-12-26), from the plan agreed with Axel on 2026-12-20
// and 26. Two Earths share one crust and stand on it sole to sole: what is down in one is up in the other. The part (the heel
// jets, a pair) is wild. Every stamp leaves a heel print, and a print is a hole into the other Earth. The robot gets one foot
// in and is dragged through both, and each trip leaves something on the wrong side, until the crust turns over piece by
// piece and both Earths are the same mixture. Then the jets choose the robot by themselves.
// One clock T runs through the three acts. World: robot units (it is 535 tall), a person is PH tall; the crossing is at the
// origin, the avenue runs along z, the camera mostly looks to +z. Dino Earth is the city's plan seen from below: a point p of
// the city is over(p) there, half a turn round the x axis, so its ground is the lower face of the same crust.
// shows what it is as soon as the camera walks round it.
(function (root) {
  'use strict';
  const { themes, pageLayer, svgEl, lerp, clamp, mix: tint } = root.SentaiKeyTurnKit;
  const { tau, rise, noise, line, poly, disc, fade, glow, theatre, frac, rgba, light, deep, space, model, rig } = root.SentaiKeyTurnKit.canvas;
  const { aim, camera, farPoint, face: flat, seg } = space;
  const { mats, lamps, loft, lathe: lathe0, ball: ball0, tube: tube0, plate: plate0, block: block0, surface, join, move, mirror, over, texture, faces: facesOf, paint, robotRig, robotLook, robot, turn, beams, shine, vec, drawing, sheet, puff, billow, figure, highrise, crate, shadow } = model;
  const { sin, cos, PI, min, max, floor, ceil, hypot, abs, atan2, sqrt, round } = Math;
  const { add, sub, dot, cross, norm, mix: mid, app, mul } = vec;
  const white = '#ffffff', black = '#000000', sides = [-1, 1];
  const ACT2 = 46, ACT3 = 106, END = 158, PH = 52, PS = PH / 185, CR = 40;
  // On a phone the models come in a light set: the same shapes and movements with fewer faces (kit: canvas.lightSet).
  const LITE = root.SentaiKeyTurnKit.canvas.lightSet(), some = (n, k = 0.5) => LITE ? round(n * k) : n, less = (n, least, k = 0.6) => LITE ? min(n, max(least, round(n * k))) : n;
  let seen = { x0: -800, y0: -500, x1: 800, y1: 500, px: 1 };
  const faces = (c, P, M, pl, B, o) => facesOf(c, P, M, pl, null, { beams: B, ...o, lean: seen });
  const tube = (pts, r, n, m, o) => tube0(pts, r, less(n, 4), m, o), ball = (r, m, n = 12, rows = 7) => ball0(r, m, less(n, 6), less(rows, 4)), lathe = (p, n, m, o) => lathe0(p, less(n, 8), m, o);
  // A box about its own middle; stand: a box on y.
  const box = (w, h, d, m, at = [0, 0, 0], turn1) => move(block0(w, h, d, m, { bevel: 0 }), { at: turn1 ? at : [at[0], at[1] - h / 2, at[2]], turn: turn1 });
  const stand = (w, h, d, m, at) => move(block0(w, h, d, m, { bevel: 0 }), { at });
  const lazy = f => { let v; return () => v ||= f(); };
  const list = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const hold = (t, a, b, c, d) => rise(t, a, b) * (1 - rise(t, c, d));
  const unit = x => clamp(x, 0, 1), go = (t, a, b) => unit((t - a) / (b - a));
  const lay = (c, f, mode = 'lighter') => { c.save(); c.globalCompositeOperation = mode; f(); c.restore(); };
  const spot = (c, P, p, r, col, a) => { if (a <= 0.004) return; const q = P.proj(p); if (q && q[2] > 20) glow(c, q[0], q[1], min(1100, r * P.f / q[2]), col, min(1, a) * unit((q[2] - 20) / 60)); };
  const at3 = (p, R, s, v) => add(p, app(R, v), s), away = (P, p) => hypot(p[0] - P.pos[0], p[1] - P.pos[1], p[2] - P.pos[2]);
  const rod = (a, b, r, m, n = 6) => tube([a, b], r, n, m);
  // Flat facets for things that should look cut or grown (rocks, tree crowns): every face gets its own light.
  function facet(M, pick) {
    return { V: M.V, F: M.F.map(f => {
      let n = [0, 0, 0]; const v = f.v; for (let i = 0; i < v.length; i++) { const a = M.V[v[i]], b = M.V[v[(i + 1) % v.length]]; n = [n[0] + (a[1] - b[1]) * (a[2] + b[2]), n[1] + (a[2] - b[2]) * (a[0] + b[0]), n[2] + (a[0] - b[0]) * (a[1] + b[1])]; }
      if (hypot(...n) < 1e-6) return null; n = norm([-n[0], -n[1], -n[2]]); return { v, n, m: pick ? pick(n, M.V[v[0]]) : f.m };
    }).filter(Boolean) };
  }
  // A smooth path through [t, [numbers]] keys, for cameras and flights.
  function route(keys) {
    return t => {
      const n = keys.length; if (t <= keys[0][0]) return keys[0][1]; if (t >= keys[n - 1][0]) return keys[n - 1][1];
      let i = 0; while (t > keys[i + 1][0]) i++;
      const [t1, b] = keys[i], [t2, d] = keys[i + 1], [t0, a] = keys[i - 1] || [2 * t1 - t2, b], [t3, e] = keys[i + 2] || [2 * t2 - t1, d], h = t2 - t1, u = (t - t1) / h, u2 = u * u, u3 = u2 * u;
      return b.map((v, k) => { const m1 = i ? (d[k] - a[k]) / (t2 - t0) * h : 0, m2 = i < n - 2 ? (e[k] - v) / (t3 - t1) * h : 0; return (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * m1 + (3 * u2 - 2 * u3) * d[k] + (u3 - u2) * m2; });
    };
  }
  // Between two turns: the columns are blended and squared up again.
  const mixR = (A, B, u) => { if (u <= 0) return A; if (u >= 1) return B; const col = (M, i) => [M[i], M[i + 3], M[i + 6]], x = mid(col(A, 0), col(B, 0), u), y = mid(col(A, 1), col(B, 1), u), X1 = norm(x), Z = norm(cross(X1, y)), Y1 = cross(Z, X1); return [X1[0], Y1[0], Z[0], X1[1], Y1[1], Z[1], X1[2], Y1[2], Z[2]]; };
  // A thud: starts at once, dies away.
  const thud = (T, at, d = 0.7) => T < at || T > at + d ? 0 : (1 - (T - at) / d) ** 2 * sin((T - at) * 42);

  const mul3 = (a, k) => [a[0] * k, a[1] * k, a[2] * k], bump = (t, a, b) => t <= a || t >= b ? 0 : sin(PI * (t - a) / (b - a));

  // ---- The other Earth. flipP() takes a point of one world to the same point seen from the other, and back again. ----
  const FLIP = [1, 0, 0, 0, -1, 0, 0, 0, -1], flipP = p => [p[0], -CR - p[1], -p[2]], flipR = R => mul(FLIP, R);
  const overCam = P => camera(flipP(P.pos), PI - P.yaw, -P.pitch, 0, { f: P.f, near: P.near });

  // ---- The season key: a horned dinosaur's frill. y runs up from the tip of the blade, its front at -z. ----
  const KEYH = 545, outline = pts => pts.map(([x, y]) => [x - 120, KEYH - y]).reverse();
  const keyArt = lazy(() => drawing(root.SentaiKeys.renderKey('abaranger', 'after'), 480, 1090)), BOWZ = 16, BLADEZ = 8;
  const keyMesh = lazy(() => {
    const st = mats.metal('#d2d7dc', { metal: 0.5 }), brass = mats.metal('#eab845', { metal: 0.55 }), dark = mats.metal('#6d7478'), brown = mats.paint('#88523f'), mint = mats.metal('#88d992', { metal: 0.3 }), bone = mats.paint('#f2e6c8');
    const frill = k => list(28, i => { const a = -PI / 2 + i * PI / 14, r = (i % 2 ? 100 : 118) * k; return [120 + r * cos(a), 126 + r * sin(a)]; });
    const bit = (x0, x1, y0, y1, z) => move(block0(x1 - x0, y1 - y0, 2 * z, brass, { bevel: 0 }), { at: [(x0 + x1) / 2 - 120, KEYH - y1, 0] });
    const slabOf = (pts, z, m) => move(plate0(outline(pts), 2 * z, m, { bevel: 0, fan: true }), { at: [0, 0, -z] }), dot1 = (x, y, r, z, m) => slabOf(list(12, i => [x + r * cos(i / 12 * tau), y + r * sin(i / 12 * tau)]), z, m);
    return join(slabOf(frill(1), BOWZ, st), slabOf(frill(0.88), BOWZ + 0.6, brown), slabOf([[150, 150], [168, 126], [160, 96], [140, 80], [118, 82], [96, 92], [84, 106], [68, 116], [88, 126], [100, 146], [120, 154]], BOWZ + 5, mint), slabOf([[150, 150], [172, 138], [186, 116], [182, 82], [146, 64], [160, 96], [168, 126]], BOWZ + 3, mint), slabOf([[110, 84], [92, 52], [122, 80]], BOWZ + 7, bone), slabOf([[136, 78], [132, 44], [148, 74]], BOWZ + 7, bone),
      move(block0(40, 78, 26, st, { bevel: 0 }), { at: [0, 283, 0] }), dot1(120, 216, 17, BOWZ + 2, st), dot1(120, 216, 10.5, BOWZ + 4, mint), move(block0(56, 38, 22, dark, { bevel: 0 }), { at: [0, 253, 0] }), bit(114, 158, 290, 536, BLADEZ), bit(96, 114, 290, 326, BLADEZ), ...[98, 90, 98, 90, 98].map((x, i) => bit(x, 114, 348 + 38 * i, 364 + 38 * i, BLADEZ)));
  });
  // What is left of a solid above y0 of its own height: the rest is inside the lock.
  function above(M, y0) {
    const V = [...M.V], F = []; for (const f of M.F) {
      const q = f.v, n = q.length; let low = 0; for (const i of q) if (M.V[i][1] < y0) low++; if (low === n) continue; if (!low) { F.push(f); continue; }
      const v = []; for (let i = 0; i < n; i++) { const a = M.V[q[i]], b = M.V[q[(i + 1) % n]]; if (a[1] >= y0) v.push(q[i]); if ((a[1] < y0) !== (b[1] < y0)) { V.push(mid(a, b, (y0 - a[1]) / (b[1] - a[1]))); v.push(V.length - 1); } }
      if (v.length > 2) F.push({ ...f, v, ns: undefined });
    } return { V, F };
  }
  // The drawing in two strips, one for the depth of the star and one for that of the blade.
  const strips = new Map();
  function strip(y0, y1) {
    const id = y0 + ':' + y1, pic = keyArt(), h = pic.height, sy = (KEYH - y1) / KEYH * h, sh = (y1 - y0) / KEYH * h; let t = strips.get(id); if (t) return t;
    const lay1 = g => { g.clearRect(0, 0, g.canvas.width, g.canvas.height); g.drawImage(pic, 0, sy, pic.width, sh, 0, 0, pic.width, sh); }; t = texture(pic.width, round(sh), lay1); strips.set(id, t); pic.ready?.then(() => lay1(t.getContext('2d'))); return t;
  }
  // One thing in the scene's order: its solid first, then its drawing on the side we see, gone as that side turns away.
  // k: { at (the tip), R, s, cut (how much of the blade, in key units, is inside a lock) }.
  function keyFaces(c, P, k, B) {
    const M = add(k.at, app(k.R, [0, 330 * k.s, 0])), cut = k.cut || 0, body = faces(c, P, cut > 0 ? above(keyMesh(), cut) : keyMesh(), { at: k.at, R: k.R, scale: k.s }, B); if (!body.length) return [];
    return [{ d: away(P, M), draw: () => {
      paint(body); const eye = sub(P.pos, add(k.at, app(k.R, [0, 400 * k.s, 0]))), el = hypot(...eye);
      for (const f of sides) { const face1 = dot(app(k.R, [0, 0, f]), eye) / el, a = unit((face1 - 0.42) / 0.3); if (a <= 0.01) continue; c.save(); c.globalAlpha *= a;
        for (const [y0, y1, z] of [[0, 255, BLADEZ + 0.2], [255, KEYH, BOWZ + 0.8]]) {
          const p = (x, y) => at3(k.at, k.R, k.s, [x, y, f * z]); c.save();
          if (cut > y0) { const A = P.proj(p(-200, cut)), C = P.proj(p(200, cut)), D = P.proj(p(200, KEYH + 200)), E = P.proj(p(-200, KEYH + 200)); if (!A || !C || !D || !E) { c.restore(); continue; } c.beginPath(); c.moveTo(A[0], A[1]); for (const q of [C, D, E]) c.lineTo(q[0], q[1]); c.closePath(); c.clip(); }
          sheet(c, P, (u, v) => p(-f * (u - 0.5) * 240, lerp(y1, y0, v)), strip(y0, y1), { nu: 2, nv: 3, alpha: true }); c.restore();
        } c.restore(); }
    } }];
  }



  // ---- The noon city: one crossing, a crosswalk, an avenue. Road |x| < RW, pavement to SW, house fronts at FX. ----
  const RW = 250, SW = 420, FX = 432;
  const noonL = lazy(() => lamps({ sun: { dir: norm([0.5, 0.92, -0.42]), col: '#fff4dc', power: 0.92 }, amb: 0.62, sky: '#cfe6f6', ground: '#b9ab98', rim: '#ffffff', env: 0.9, haze: ['#d3e6ee', 1500, 6200, 0.72] }));
  // When both are one: the same noon, under leaves.
  const mixL = lazy(() => lamps({ sun: { dir: norm([0.5, 0.92, -0.42]), col: '#fff0c4', power: 0.84 }, amb: 0.5, sky: '#bfe0cc', ground: '#8f9a78', rim: '#f4ffe0', env: 0.8, haze: ['#a9c6ac', 700, 4200, 0.78] })), mixS = lazy(() => lamps({ ...mixL(), haze: ['#a9c6ac', 700 / HK, 4200 / HK, 0.78] }));
  function blendL(A, B1, u) { if (u <= 0) return A; if (u >= 1) return B1; const q = (a, b) => tint(a, b, u); return lamps({ sun: { dir: A.sun.dir, col: q(A.sun.col, B1.sun.col), power: lerp(A.sun.power, B1.sun.power, u) }, amb: lerp(A.amb, B1.amb, u), sky: q(A.sky, B1.sky), ground: q(A.ground, B1.ground), rim: q(A.rim, B1.rim), env: lerp(A.env, B1.env, u), haze: A.haze.map((v, i) => i ? lerp(v, B1.haze[i], u) : q(v, B1.haze[i])) }); }
  const oneness = T => rise(T, 111.6, 118);
  // Dino Earth: under the leaves of a giant forest. What light there is hangs in the mist behind things.
  const woodL = lazy(() => lamps({ sun: { dir: norm([-0.35, 0.8, 0.62]), col: '#d8f0b8', power: 0.5 }, amb: 0.4, sky: '#7fae98', ground: '#2c3c2c', rim: '#cfeebc', env: 0.6, haze: ['#5d8272', 380, 3300, 0.86] }));
  const HOUSES = lazy(() => { const cols = ['#f4eee0', '#d6e2ea', '#eab899', '#fff8ea', '#b8d0de', '#eccfa6', '#dfe8dc', '#f6d8c0'], o = [];
    for (const d of sides) for (const [z0, dir, n] of [[SW + 12, 1, 8], [-SW - 12, -1, 4]]) { let z = z0; for (let i = 0; i < n; i++) { const s = i + (d + 1) * 9 + (dir + 1) * 23, w = 230 + 130 * noise(s * 3 + 1), h = [620, 940, 520, 1240, 760, 1080, 680, 900][(i * 3 + (d > 0 ? 2 : 0) + (dir > 0 ? 0 : 5)) % 8] * (0.9 + 0.3 * noise(s)), a = dir > 0 ? z : z - w; o.push({ x0: d > 0 ? FX : -FX - 330, x1: d > 0 ? FX + 330 : -FX, z0: a, z1: a + w, y0: 0, y1: h, seed: s, col: cols[(s * 5 + i) % 8], style: (s + i) % 4 }); z += dir * (w + 10); } }
    for (const d of sides) for (const e of sides) for (let i = 0; i < 2; i++) { const s = 70 + i + d * 3 + e * 9, x = d * (FX + 345 + i * 330); o.push({ x0: min(x, x + d * 310), x1: max(x, x + d * 310), z0: e > 0 ? SW + 12 : -SW - 312, z1: e > 0 ? SW + 312 : -SW - 12, y0: 0, y1: 560 + 700 * noise(s), seed: s, col: cols[(s * 3) % 8 | 0] || cols[2], style: s % 4 }); }
    return o; });
  const SIGNS = lazy(() => HOUSES().slice(0, 24).flatMap((h, i) => { const d = h.x0 > 0 ? 1 : -1, x = d > 0 ? h.x0 : h.x1, z = lerp(h.z0, h.z1, 0.25 + 0.5 * noise(i * 7)), col = ['#d8402f', '#2f6fb8', '#e8a92a', '#2f8a5a', '#b0487a', '#f2efe6'][i % 6]; return [{ x0: min(x, x - d * 46), x1: max(x, x - d * 46), y0: 150 + 40 * noise(i), y1: 330 + 130 * noise(i * 3), z0: z - 6, z1: z + 6, col, n: i }, { x0: min(x, x - d * 34), x1: max(x, x - d * 34), y0: 74, y1: 88, z0: h.z0 + 14, z1: h.z1 - 14, col: ['#c8452f', '#3c7a58', '#e2b13c', '#39638c'][i % 4], awn: true }]; }));
  const blot = (c, P, x, z, rx, rz, a, col = '#2b3040', y = 0.6, n = 14) => { if (a > 0.01) flat(c, P, list(n, i => [x + rx * cos(i / n * tau), y, z + rz * sin(i / n * tau)]), rgba(col, a)); };
  const rect = (c, P, x0, x1, z0, z1, col, y = 0.4) => flat(c, P, [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], col);
  const CLOUD = lazy(() => list(3, k => puff(5 + k * 11, { hi: '#ffffff', mid: '#eef4f6', lo: '#bcd4e0', from: [-0.4, -0.9], size: LITE ? 160 : 224 })));
  const CLOUDS = [[-2600, 3000, 7000, 1500, 0], [1900, 3600, 7600, 1700, 1], [300, 2300, 9000, 1500, 2], [-900, 5400, 5200, 1500, 1], [2600, 6400, 2600, 1300, 0], [-2400, 7200, 700, 1400, 2], [900, 7600, -900, 1100, 0], [-3000, 4200, -5200, 1500, 1], [2400, 3700, -6000, 1500, 2]];
  function noonSky(c, P, T) {
    const h = P.horizon, x0 = seen.x0 - 10, w = seen.x1 - seen.x0 + 20, y0 = seen.y0 - 10, y1 = seen.y1 + 10, g = c.createLinearGradient(0, h - 1700, 0, h + 10); ['#2f86cf', '#62abdc', '#a9d3e8', '#e4f0ec'].forEach((q, i) => g.addColorStop([0, 0.4, 0.8, 1][i], q)); c.fillStyle = g; c.fillRect(x0, y0, w, y1 - y0);
    for (const [x, y, z, r, k] of CLOUDS) { const p = P.proj([x + T * 9, y, z]); if (!p) continue; const s = r * P.f / p[2]; if (p[0] + s < x0 || p[0] - s > x0 + w || p[1] + s < y0 || p[1] - s > y1) continue; c.save(); c.translate(p[0], p[1]); c.scale(1, 0.52); billow(c, CLOUD()[k], 0, 0, s, 0.95, 0); c.restore(); }
    const m = oneness(T); if (m > 0) { const g2 = c.createLinearGradient(0, h - 1500, 0, h + 10); g2.addColorStop(0, rgba('#1d4a3c', 0.5 * m)); g2.addColorStop(0.55, rgba('#4f8a70', 0.42 * m)); g2.addColorStop(1, rgba('#d4e6b8', 0.5 * m)); c.fillStyle = g2; c.fillRect(x0, y0, w, y1 - y0); }
  }
  // The street, flat on the ground. wild (0 to 1): how much moss has come through.
  const TAR = '#6b6f78', PAVE = '#c9c1b2';
  const PATCHES = list(some(30, 0.7), i => [lerp(-RW, RW, noise(i * 3 + 2)), lerp(-1500, 2400, noise(i * 7 + 5)), 26 + 60 * noise(i * 5), 14 + 26 * noise(i * 11), i % 2]);
  function noonGround(c, P, T) {
    rect(c, P, -4000, 4000, -2600, 5200, '#b7b2a6', 0); rect(c, P, -RW, RW, -2600, 5200, TAR, 0.1); rect(c, P, -4000, 4000, -RW, RW, TAR, 0.1);
    for (const [x, z, a, b, k] of PATCHES) blot(c, P, x, z, a, b, 0.1, k ? '#000000' : '#ffffff', 0.15, 9);
    for (const d of sides) for (const e of sides) { const X0 = d * RW, X1 = d * (FX + 700), Z0 = e * RW, Z1 = e * 2600, q = [[X0, 0, Z0], [d * SW, 0, Z0], [d * SW, 0, Z1], [X0, 0, Z1]]; flat(c, P, q.map(v => [v[0], 5, v[2]]), PAVE); flat(c, P, [[X0, 5, Z0], [X1, 5, Z0], [X1, 5, e * SW], [X0, 5, e * SW]], PAVE);
      flat(c, P, [[X0, 0, Z0], [X0, 0, Z1], [X0, 5, Z1], [X0, 5, Z0]], '#9a9488'); flat(c, P, [[X0, 0, Z0], [X1, 0, Z0], [X1, 5, Z0], [X0, 5, Z0]], '#a8a296');
      for (let i = 1; i < 26; i++) { const z = Z0 + e * i * 62; seg(c, P, [X0, 5.2, z], [d * SW, 5.2, z], 'rgba(90,80,70,.28)', 1); } seg(c, P, [d * 335, 5.2, Z0], [d * 335, 5.2, Z1], 'rgba(90,80,70,.28)', 1); }
    const w = 'rgba(246,244,236,.94)';
    for (const e of sides) { for (let i = 0; i < 9; i++) { const x = -226 + i * 56.5; rect(c, P, x - 15, x + 15, e * 268, e * 346, w); rect(c, P, e * 268, e * 346, x - 15, x + 15, w); } rect(c, P, e > 0 ? 8 : -RW + 6, e > 0 ? RW - 6 : -8, e * 366, e * 376, w); }
    for (const e of sides) for (let i = 0; i < 22; i++) { const z = e * (420 + i * 100); rect(c, P, -3.5, 3.5, z, z + e * 54, w); }
    for (const e of sides) for (let i = 0; i < 8; i++) { const x = e * (420 + i * 100); rect(c, P, x, x + e * 54, -3.5, 3.5, w); }
  }
  // The kit's towers have storeys for people of half this size, so they are drawn in a world HK times smaller: the same picture.
  const HK = 2.1, HL = lazy(() => HOUSES().map(h => ({ ...h, small: { x0: h.x0 / HK, x1: h.x1 / HK, y0: 0, y1: h.y1 / HK, z0: h.z0 / HK, z1: h.z1 / HK, seed: h.seed }, r: hypot(h.x1 - h.x0, h.y1, h.z1 - h.z0) / 2, mid: [(h.x0 + h.x1) / 2, h.y1 / 2, (h.z0 + h.z1) / 2] }))), noonS = lazy(() => lamps({ ...noonL(), haze: ['#d3e6ee', 1500 / HK, 6200 / HK, 0.72] }));
  function houses(c, P, T, B) {
    const LS = blendL(noonS(), mixS(), oneness(T));
    if (highrise.bake) highrise.bake(0);
    const P2 = camera(mul3(P.pos, 1 / HK), P.yaw, P.pitch, 0, { f: P.f, near: P.near / HK }), B2 = beams(LS, P2.pos), L = [], wide = max(abs(seen.x0), abs(seen.x1)) / P.f; for (const h of HL()) { const v = P.view(h.mid); if (v[2] < -h.r || abs(v[0]) > max(0, v[2]) * wide + h.r * 1.2) continue; const x = clamp(P.pos[0], h.x0, h.x1), z = clamp(P.pos[2], h.z0, h.z1), d = hypot(x - P.pos[0], z - P.pos[2]); L.push({ d, draw: () => highrise(c, P2, h.small, { B: B2, col: h.col, lit: 0, style: h.style, lean: true, detail: LITE ? 0 : 1 }, d) }); }
    for (const s of SIGNS()) { const x = (s.x0 + s.x1) / 2, z = clamp(P.pos[2], s.z0, s.z1), d = hypot(x - P.pos[0], z - P.pos[2]); if (d > 2600) continue; L.push({ d: d - 60, draw: () => { crate(c, P, s, signMat(s.col), B, null, 0.4, true); if (!s.awn) signMarks(c, P, s); } }); }
    paint(L);
  }
  const signMats = new Map(), signMat = col => { let m = signMats.get(col); if (!m) signMats.set(col, m = mats.paint(col, { spec: 0.1 })); return m; };
  function signMarks(c, P, s) { const near = P.pos[2] < s.z0, z = near ? s.z0 - 0.5 : s.z1 + 0.5, x = u => lerp(s.x0, s.x1, u), y = v => lerp(s.y1, s.y0, v), n = 3 + s.n % 2, ink = s.n % 6 === 5 ? '#c8402f' : '#fffaf0', p0 = P.proj([x(0.5), y(0.5), z]); if (!p0 || (s.y1 - s.y0) * P.f / p0[2] < 26) return; for (let i = 0; i < n; i++) { const a = (i + 0.24) / n, b = (i + 0.82) / n, k = (s.n * 3 + i * 5) % 4, bar = (u0, u1, v0, v1) => { const q = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => P.proj([x(lerp(0.2, 0.8, u)), y(lerp(a, b, v)), z])); if (q.every(Boolean)) poly(c, q, ink); }; bar(0, 1, 0.1, 0.24); if (k !== 1) bar(0.42, 0.58, 0, 1); else { bar(0, 0.16, 0.1, 1); bar(0.84, 1, 0.1, 1); } bar(k === 2 ? 0.2 : 0, k === 2 ? 0.8 : 1, 0.5, 0.63); if (k !== 3) bar(0.05, 0.95, 0.86, 1); else { bar(0.1, 0.24, 0.6, 1); bar(0.76, 0.9, 0.6, 1); } } }

  // ---- Dino Earth: trunks as wide as houses where the houses stand, mist, a few shafts of light. ----
  const BARK = lazy(() => [mats.matte('#6a5442', { rim: 0.3 }), mats.matte('#54443a', { rim: 0.3 }), mats.matte('#5c6a44', { rim: 0.3 })]);
  const trunkM = lazy(() => list(3, k => { const n = LITE ? 11 : 20, rows = LITE ? 6 : 10, H = 2200, [a, b, moss] = BARK(); return surface((u, v) => { const y = H * v ** 1.8, an = u * tau, root1 = Math.exp(-y / 95), r = (82 + 16 * k) * (1 - 0.3 * v) * (1 + 1.05 * root1 * (0.55 + 0.45 * cos(an * 5 + k * 2) ** 2) + 0.07 * sin(an * 7 + k + y * 0.004) + 0.05 * sin(an * 13 + k * 3)); return [cos(an) * r + 40 * sin(v * 2 + k) * v, y - 6, sin(an) * r + 30 * sin(v * 3 + k * 2) * v]; }, n, rows, (u, v) => v < 0.3 && noise(floor(u * n) * 3 + floor(v * rows) * 7 + k) > 0.5 ? moss : floor(u * n) % 2 ? a : b); }));
  // [x, z, kind, turn, size]: near ones are modelled, the rest are pictures in the mist.
  const TRUNKS = [[-560, 640, 0, 0, 1.2], [590, 560, 1, 1, 1.25], [-600, 1180, 2, 2, 1.1], [610, 1260, 0, 3, 1.3], [-590, -620, 1, 4, 1.2], [570, -680, 2, 5, 1.1], [-1050, 260, 0, 1.5, 1.4], [1060, 180, 1, 2.5, 1.3], [-560, -1250, 0, 2.2, 1.1], [600, -1300, 1, 0.4, 1.2]], FARS = list(26, i => { const a = i / 26 * tau + 0.2 * noise(i), r = 1700 + 1500 * noise(i * 3 + 1); return [sin(a) * r, cos(a) * r + 100, 90 + 70 * noise(i * 5), noise(i * 11)]; });
  const LEAFY = lazy(() => list(3, k => puff(61 + k * 9, { hi: '#6f9a58', mid: '#2f5a40', lo: '#10261f', from: [0.3, 0.9], size: LITE ? 160 : 224, lobes: 64 }))), MIST = lazy(() => puff(91, { hi: '#dcebd0', mid: '#a9c4ae', lo: '#7fa08c', size: 160, lobes: 30 }));
  const CANOPY = list(some(46, 0.72), i => { const a = i * 2.399, r = 300 + 2700 * sqrt((i + 0.5) / 46); return [sin(a) * r, 1500 + 420 * noise(i * 3), cos(a) * r + 100, 520 + 260 * noise(i * 7), i % 3]; });
  function woodSky(c, P, T) {
    const h = P.horizon, x0 = seen.x0 - 10, w = seen.x1 - seen.x0 + 20, y0 = seen.y0 - 10, y1 = seen.y1 + 10, up = unit(P.pitch / 1.2), g = c.createLinearGradient(0, h - 1500, 0, h + 20); ['#0c211e', '#1b3d34', '#457060', '#8fae88'].forEach((q, i) => g.addColorStop([0, 0.45, 0.82, 1][i], q)); c.fillStyle = g; c.fillRect(x0, y0, w, y1 - y0);
    // the bright gap high up, where the shafts come from
    const s = P.proj([P.pos[0] - 900, P.pos[1] + 2300, P.pos[2] + 1700]); if (s) glow(c, s[0], s[1], 700, '#dcedb0', 0.6);
    const L = CANOPY.map(q => [q, P.proj(q)]).filter(q => q[1]).sort((a, b) => b[1][2] - a[1][2]); for (const [q, p] of L) { const r = q[3] * P.f / p[2]; if (p[0] + r < x0 || p[0] - r > x0 + w || p[1] + r < y0 || p[1] - r > y1) continue; c.save(); c.translate(p[0], p[1]); c.scale(1, lerp(0.5, 0.9, up)); billow(c, LEAFY()[q[4]], 0, 0, min(r, 900), 1, q[0]); c.restore(); }
    if (up > 0.3) { const z = P.proj([P.pos[0], P.pos[1] + 3800, P.pos[2] + 90]); if (z) { glow(c, z[0], z[1], 620, '#a9cf9c', 0.75 * (up - 0.3)); glow(c, z[0], z[1], 260, '#e6f4c0', 0.8 * (up - 0.3)); } }
    for (const [x, z, r, n] of FARS) { const a = P.view([x, 0, z]); if (a[2] < 300) continue; const k = P.f / a[2], b = P.view([x + 60 * (n - 0.5), 4600, z]), q = [[-r * 1.7, 0], [-r, 160], [-r * 0.7, 4600], [r * 0.7, 4600], [r, 160], [r * 1.7, 0]].map(([dx, y]) => { const v = P.view([x + y * 0.03 * (n - 0.5), y, z]); return v[2] > 20 ? [P.f * (v[0] + dx) / v[2], -P.f * v[1] / v[2]] : null; }); if (q.some(v => !v)) continue; if (max(...q.map(v => v[0])) < x0 || min(...q.map(v => v[0])) > x0 + w) continue; const u = unit((a[2] - 1500) / 2200), col = tint('#2c4a40', '#6f927c', u); poly(c, q, fade(c, q[0][0], 0, q[5][0], 0, light(col, 0.12), col, deep(col, 0.2))); }
    wings(c, P, T);
  }
  // A few leather wings high up between the trunks, so what we look down at through a print is alive.
  function wings(c, P, T) { for (let i = 0; i < 4; i++) { const u = frac((T - 23.9 - i * 0.4) / 11), x = lerp(-1100, 1100, u), y = 620 + 60 * i, z = 300 + 90 * i + 160 * sin(u * 5 + i), f = sin(T * 5.2 - i) * 0.5 + 0.12, at = (a, h, b) => P.proj([x + b, y + h, z + a]), q = [at(0, 0, 40), at(46, 60 * f, 6), at(118, 78 * f, -34), at(44, 34 * f, -26), at(0, 0, -44), at(-44, 34 * f, -26), at(-118, 78 * f, -34), at(-46, 60 * f, 6)]; if (q.some(p => !p)) continue; poly(c, q, '#0e1d1a'); const h = at(0, 6, 78); if (h) line(c, [q[0], h], '#0e1d1a', max(1, 12 * P.f / h[2])); } }
  const MOSS = list(some(60, 0.65), i => [lerp(-1500, 1500, noise(i * 3 + 1)), lerp(-1900, 2300, noise(i * 5 + 3)), 90 + 200 * noise(i * 7), 50 + 90 * noise(i * 13), ['#4a6b3a', '#38543a', '#5d7a42', '#2f4838'][i % 4]]);
  function woodGround(c, P, T) {
    const h = P.horizon, y1 = seen.y1 + 10; if (h < y1) { const g = c.createLinearGradient(0, h, 0, h + 620); ['#789a78', '#48694e', '#2b4835', '#1d3428'].forEach((q, i) => g.addColorStop([0, 0.12, 0.5, 1][i], q)); c.fillStyle = g; const top = max(h, seen.y0 - 10); if (P.pitch < 1.2) c.fillRect(seen.x0 - 10, top, seen.x1 - seen.x0 + 20, y1 - top); }
    for (const [x, z, a, b, col] of MOSS) { const d = hypot(x - P.pos[0], z - P.pos[2]); if (P.view([x, 0, z])[2] < -a) continue; const u = unit((d - 300) / 1900); flat(c, P, list(9, i => { const an = i / 9 * tau, r = 0.8 + 0.3 * noise(i * 3 + x); return [x + a * r * cos(an), 0.3, z + b * r * sin(an)]; }), rgba(tint(deep(col, 0.2), '#6a8c70', u * 0.8), 0.75)); }
  }
  function trunks(items, c, P, B) { const M = trunkM(); for (const [x, z, k, r, s] of TRUNKS) { const d = hypot(x - P.pos[0], z - P.pos[2]); items.push({ d: d - 60, draw: () => { paint(faces(c, P, M[k], { at: [x, 0, z], R: turn(0, r, 0), scale: s }, B)); } }); } }
  // Shafts of light and mist lie between the trunks: drawn in the depth order like everything else.
  const SHAFTS = [[-380, 520, 1], [260, 860, 0.8], [90, 300, 0.7], [-160, 1300, 1.1], [420, -420, 0.8], [-420, -760, 1], [60, -1000, 0.8]];
  function shafts(items, c, P, T, k = 1) {
    for (const [i, [x, z, s]] of SHAFTS.entries()) { const a = 0.13 * k * (0.75 + 0.25 * sin(T * 0.5 + i * 2)), v = P.view([x, 0, z]); if (v[2] < 60) continue; const q = [[0, 0], [-1000, 2600]].map(([X, y]) => { const p = P.view([x + X, y, z + y * 0.35]); return p[2] > 12 ? [...P.screen(p), P.f / p[2]] : null; }); if (!q[0] || !q[1]) continue; items.push({ d: v[2], draw: () => lay(c, () => { const near = unit((v[2] - 60) / 260), [A, B1] = q, l = hypot(B1[0] - A[0], B1[1] - A[1]) || 1, nx = -(B1[1] - A[1]) / l, ny = (B1[0] - A[0]) / l; for (const w of [1, 0.66, 0.36]) { const wa = 84 * s * w * A[2], wb = 60 * s * w * B1[2]; poly(c, [[A[0] - nx * wa, A[1] - ny * wa], [A[0] + nx * wa, A[1] + ny * wa], [B1[0] + nx * wb, B1[1] + ny * wb], [B1[0] - nx * wb, B1[1] - ny * wb]], fade(c, B1[0], B1[1], A[0], A[1], rgba('#e8f6c4', a * near), rgba('#cfe6a8', a * 0.6 * near), rgba('#cfe6a8', 0.02))); } const m = P.proj([x, 2, z]); if (m) glow(c, m[0], m[1], 170 * s * P.f / m[2], '#d8ecb0', 0.26 * k * near); }) }); }
  }
  const FOGS = list(some(15, 0.75), i => [lerp(-900, 900, noise(i * 3 + 8)), lerp(-1300, 1900, (i + 0.5) / 15), 300 + 200 * noise(i * 7)]);
  function mist(items, c, P, T, k = 1) { for (const [i, [x0, z, r]] of FOGS.entries()) { const x = x0 + 120 * sin(T * 0.12 + i * 1.7), v = P.view([x, 26, z]); if (v[2] < 150) continue; items.push({ d: v[2], draw: () => { const p = P.screen(v), s = min(1100, r * P.f / v[2]); if (p[0] + s < seen.x0 || p[0] - s > seen.x1 || p[1] - s > seen.y1) return; c.save(); c.translate(p[0], p[1]); c.scale(1, 0.24); billow(c, MIST(), 0, 0, s, 0.3 * k * unit((v[2] - 150) / 300), 0); c.restore(); } }); } }
  // Ferns: painted once, planted as standing pictures that sway. day: the ones that grow in the noon street.
  const fernPic = lazy(() => [0, 1].map(day => list(3, k => texture(260, 200, (g, w, h) => {
    const n = 7 + k * 2; for (let j = 0; j < n; j++) { const u = (j + 0.5) / n * 2 - 1, order = abs(u) < 0.4 ? 1 : 0, len = h * (0.95 - 0.35 * abs(u)) * (0.85 + 0.3 * noise(j + k * 7)), bend = u * 1.25, hue = day ? ['#5fae3e', '#3f8f38', '#86c552'][j % 3] : ['#3f6a42', '#2a5038', '#5c8a4a'][j % 3], at = s => { const a = bend * (0.25 + 0.75 * s); return [w / 2 + sin(a) * len * s * 1.0, h - 2 - cos(a) * len * s * 0.94 + s * s * abs(u) * 40]; };
      g.strokeStyle = deep(hue, 0.3); g.lineWidth = 2.4; g.beginPath(); for (let i = 0; i <= 10; i++) { const p = at(i / 10); i ? g.lineTo(...p) : g.moveTo(...p); } g.stroke(); for (let i = 2; i <= 14; i++) { const s = i / 14, p = at(s), q = at(min(1, s + 0.02)), an = atan2(q[1] - p[1], q[0] - p[0]), l = 27 * sin(PI * (0.16 + 0.8 * s)) ; for (const d of sides) { const a = an + d * 1.05, e = [p[0] + cos(a) * l, p[1] + sin(a) * l]; g.fillStyle = d > 0 ? hue : light(hue, 0.16); g.beginPath(); g.moveTo(p[0], p[1]); g.quadraticCurveTo(p[0] + cos(a - 0.35) * l * 0.6, p[1] + sin(a - 0.35) * l * 0.6, e[0], e[1]); g.quadraticCurveTo(p[0] + cos(a + 0.4) * l * 0.5, p[1] + sin(a + 0.4) * l * 0.5, p[0], p[1]); g.fill(); } } }
  }))));
  function fern(items, c, P, T, x, z, s, k, day, grow = 1, y = 0) { if (grow <= 0.01) return; const p = P.proj([x, y, z]); if (!p || p[2] < 40) return; const r = s * P.f / p[2]; if (p[0] + r < seen.x0 || p[0] - r > seen.x1 || p[1] - r > seen.y1 || p[1] < seen.y0) return; items.push({ d: p[2], draw: () => { c.save(); c.translate(p[0], p[1] + r * 0.03); c.transform(1, 0, 0.05 * sin(T * 1.3 + x), 1, 0, 0); c.scale(lerp(0.4, 1, grow), grow); c.globalAlpha *= unit((p[2] - 40) / 80); c.drawImage(fernPic()[day ? 1 : 0][k % 3], -r * 0.65, -r, r * 1.3, r); c.restore(); } }); }
  const FERNS = list(some(84, 0.7), i => { const d = i % 2 ? 1 : -1, near = i % 3; return [d * (330 + 420 * noise(i * 3 + 1) - (near ? 0 : 60)), lerp(-1300, 1900, noise(i * 7 + 2)), 70 + 90 * noise(i * 5), i]; });

  // ---- Bodies with joints. Each is a chain of bones; a bone turns about its own hinge. Front is -z. ----
  const along = (sec, n, rows, m, o) => move(loft(sec.map(([s, w, h, y = 0, e = 2.2]) => ({ y: s, rx: w, rz: h, z: y, e }))).mesh(less(n, 7), less(rows, 3, 0.7), m, o), { turn: [-PI / 2, 0, 0] });
  const limb = (sec, n, m) => loft(sec.map(([y, x, z, dz = 0]) => ({ y, rx: x, rz: z, z: dz, e: 2.4 }))).mesh(less(n, 6), sec.length - 1, m);
  const blob = (at, r, m, n = 10, rows = 6) => move(ball(1, m, n, rows), { at, scale: r }), pair = f => sides.map(f), NONE = { V: [], F: [] };
  const spike = (l, r, m, at, t, n = 7) => move(lathe([[r, 0], [r * 0.66, l * 0.5], [0, l]], n, m), { at, turn: t });
  const hide = (col, o) => mats.matte(col, { rim: 0.24, spec: 0.1, gloss: 14, ...o }), INK = mats.plastic('#17181c'), CLAW = mats.matte('#efe4c8');
  // bones: [name, the bone it hangs on, where, mesh]
  function creature(bones, o) {
    function solve(pl, pose = {}) {
      const s = pl.scale || 1, J = {}; for (const [b, up, h] of bones) { const r = pose[b], q = up ? J[up] : null, R0 = q ? q.R : pl.R || turn(...(pl.turn || [0, 0, 0])); J[b] = { at: q ? add(q.at, app(q.R, h), s) : add(pl.at, app(R0, add(h, pose.root || [0, 0, 0])), s), R: r ? mul(R0, turn(r[0], r[1], r[2])) : R0, scale: s }; }
      if (pl.stand) { let low = Infinity; for (const [b, p] of o.soles) low = min(low, at3(J[b].at, J[b].R, s, p)[1]); shift(J, [0, pl.at[1] - low, 0]); }
      return J;
    }
    return { bones: Object.fromEntries(bones.filter(b => b[3]).map(b => [b[0], b[3]])), solve, ...o };
  }
  const shift = (J, d) => { for (const b in J) J[b].at = add(J[b].at, d); return J; };
  const crossed = J => { const o = {}; for (const b in J) if (J[b]?.at) o[b] = { ...J[b], at: flipP(J[b].at), R: flipR(J[b].R) }; return o; };
  // What stands higher than Y, as a mesh of the world.
  function outOf(M, j, Y) {
    const V = M.V.map(v => at3(j.at, j.R, j.scale, v)), F = []; let hi = false, lo = false; for (const v of V) if (v[1] < Y) lo = true; else hi = true; if (!hi) return null; if (!lo) return M;
    for (const f of M.F) { const q = f.v, n = q.length, low = q.filter(i => V[i][1] < Y).length; if (low === n) continue; const nn = app(j.R, f.n || f.N[0]); if (!low) { F.push({ v: q, m: f.m, n: nn }); continue; }
      const v = []; for (let i = 0; i < n; i++) { const a = V[q[i]], b = V[q[(i + 1) % n]]; if (a[1] >= Y) v.push(q[i]); if ((a[1] < Y) !== (b[1] < Y)) { V.push(mid(a, b, (Y - a[1]) / (b[1] - a[1]))); v.push(V.length - 1); } } if (v.length > 2) F.push({ v, m: f.m, n: nn }); }
    return { V, F, world: true };
  }
  // All of a body for a scene's list. o: { cut (only what is above that height), look, eyes: draw after the head }
  function bodyFaces(out, c, P, B, bones, J, o = {}) {
    for (const b in bones) { if (!J[b]) continue; let M = bones[b], pl = J[b]; if (o.cut !== undefined) { const W = outOf(M, J[b], o.cut); if (!W) continue; if (W !== M) { M = W; pl = {}; } } out.push(...faces(c, P, M, pl, B, { look: o.look })); }
    return out;
  }
  // An eye on a head: a dark bead with a lid and a spark. e: { at, n, s, lid }, open 0 to 1.
  function eyes(out, c, P, J, E, open = 1, glad = 0) {
    for (const d of sides) { const H = J.head, n = app(H.R, norm([E.n[0] * d, E.n[1], E.n[2]])), p = at3(H.at, H.R, H.scale, [E.at[0] * d, E.at[1], E.at[2]]), to = norm(sub(P.pos, p)), v = dot(n, to); if (v < 0.1) continue; const q = P.proj(p); if (!q) continue; const r = E.s * H.scale * P.f / q[2]; if (r < 0.5) continue;
      out.push({ d: away(P, p) - E.s * H.scale * 2.4, draw: () => { const u = P.proj(add(p, app(H.R, [0, 1, 0]), 10)), an = u ? atan2(u[0] - q[0], q[1] - u[1]) : 0; c.save(); c.translate(q[0], q[1]); c.rotate(an); c.scale(0.45 + 0.55 * v, 1); disc(c, 0, 0, r * 1.22, E.lid); if (open < 0.15 || glad > 0.5) { c.beginPath(); c.moveTo(-r, 0.1 * r); c.quadraticCurveTo(0, (glad > 0.5 ? -0.9 : 0.7) * r, r, 0.1 * r); c.strokeStyle = '#17181c'; c.lineWidth = max(1, r * 0.32); c.stroke(); } else { c.scale(1, open); disc(c, 0, 0, r, '#121214'); disc(c, -r * 0.3, -r * 0.36, r * 0.34, white); disc(c, r * 0.32, r * 0.34, r * 0.16, rgba(white, 0.7)); } c.restore(); } }); }
  }

  // ---- The heel jets: two small wild animals of steel. y = 0 is the mouth of the nozzle, the window with the eyes is at -z.
  // The two prongs on top are what will clamp a heel; until then they are its ears. ----
  const JS = 1.5, JLOOK = lazy(() => ({ st: mats.metal('#8d989f', { metal: 0.5 }), st2: mats.metal('#c4ccd0', { metal: 0.5 }), dk: mats.plastic('#24282d'), mint: mats.paint('#88d992'), br: mats.paint('#88523f') }));
  const jetC = lazy(() => {
    const n = LITE ? 10 : 16, sec = [[7, 9, 12.4, 0, 3.4], [12, 9.4, 13.4], [20, 9, 13], [28, 8.3, 11.6, 1], [33, 7.2, 9, 2], [35, 5, 6.4, 2.4]];
    const body = join(loft(sec.map(([y, x, z, dz = 0, e = 3.4]) => ({ y, rx: x, rz: z, z: dz, e }))).mesh(n + 4, LITE ? 5 : 8, 'st'), lathe([[0, 5], [4.4, 5], [5.4, 0], [7.4, 0], [6.6, 5], [7, 8], [0, 8]], n, 'dk', { hard: true }), over(move(block0(13.6, 10.4, 2.4, 'dk', { bevel: 1.2 }), { at: [0, 17.2, -13.1], turn: [0.03, 0, 0] }), 1), over(move(block0(16, 2.2, 1.6, 'mint', { bevel: 0 }), { at: [0, 11.6, -13.2] }), 1), ...pair(d => join(...list(3, i => over(move(block0(1.4, 2.2, 12 - i * 2, 'dk', { bevel: 0 }), { at: [d * 8.9, 15 + i * 4.4, 2], turn: [0, 0, 0] }), 1)))), over(move(block0(4, 10, 2.6, 'br', { bevel: 0 }), { at: [0, 18, 12.6] }), 1));
    const ear = d => join(move(block0(4.6, 15, 6.4, 'st2', { bevel: 1.4 }), { at: [0, 0, 0] }), over(move(block0(2.4, 9, 1, 'mint', { bevel: 0 }), { at: [0, 3.6, -3.3] }), 1));
    return creature([['head', null, [0, 0, 0], body], ['earL', 'head', [5, 31, 1], ear(1)], ['earR', 'head', [-5, 31, 1], ear(-1)]], { soles: [['head', [0, 0, 0]]] });
  });
  // j: { at, R, ears: [back, apart], eyes: { open, look: [x, y], slant, glad }, fire }
  const jetJ = j => jetC().solve({ at: j.at, R: j.R, scale: (j.s || 1) * JS }, { earL: [j.ears?.[0] || 0, 0, -(0.16 + (j.ears?.[1] || 0))], earR: [j.ears?.[0] || 0, 0, 0.16 + (j.ears?.[1] || 0)] });
  function jet(items, c, P, B, T, j, o = {}) {
    let J = jetJ(j); if (o.crossed) J = crossed(J); const out = [], H = J.head, s = H.scale; if (o.cut !== undefined && at3(H.at, H.R, s, [0, 40, 0])[1] < o.cut && H.at[1] < o.cut) return; bodyFaces(out, c, P, B, jetC().bones, J, { look: JLOOK(), cut: o.cut });
    const e = { open: 1, look: [0, 0], slant: 0, glad: 0, ...j.eyes }, n = app(H.R, [0, 0, -1]), p0 = at3(H.at, H.R, s, [0, 22.4, -14.5]);
    if (dot(n, sub(P.pos, p0)) > 0 && (o.cut === undefined || p0[1] > o.cut)) out.push({ d: away(P, p0) - 5 * s, draw: () => { const pt = (x, y) => P.proj(at3(H.at, H.R, s, [x, 22.4 + y, -14.6])), q0 = pt(0, 0); if (!q0) return; const px = s * P.f / q0[2];
      for (const d of sides) { const cx = d * 3.1 + e.look[0] * 1.5, cy = e.look[1] * 1.5, hh = 2.9 * (e.wide || 1), q = []; for (let i = 0; i < 14; i++) { const a = i / 14 * tau, x = cos(a) * 2.05, y0 = sin(a) * hh, top = hh * (2 * e.open - 1) + e.slant * x * d * 0.9; const y = e.glad > 0.5 ? (y0 < 0 ? y0 * 0.05 + 1.5 - x * x * 0.35 : y0 * 0.55 + 0.7) : min(y0, top); q.push(pt(cx + x, cy + max(y, -hh))); } if (q.some(v => !v)) return; poly(c, q, '#c8ffd4'); }
      lay(c, () => glow(c, q0[0], q0[1], 11 * px, '#88ffa8', 0.3 * unit(e.open + 0.2))); } });
    const d0 = P.view(at3(H.at, H.R, s, [0, 18, 0]))[2] + (o.bias || 0); if (o.into) { o.into.push(...out); if (j.fire > 0.02) items.push({ d: d0, draw: () => fire(c, P, T, H, s, j.fire, o.cut) }); return; }
    items.push({ d: d0, draw: () => { if (j.fire > 0.02) fire(c, P, T, H, s, j.fire, o.cut); paint(out); } });
  }
  // Its fire: fat licks, sparks that fly wide. Down is the way the nozzle points.
  function fire(c, P, T, H, s, k, cut) {
    lay(c, () => { const at = p => { const v = at3(H.at, H.R, s, p); return cut !== undefined && v[1] < cut ? null : P.proj(v); }, b = at([0, -4, 0]); if (b) glow(c, b[0], b[1], 60 * s * k * P.f / b[2], '#ff9a3c', 0.5 * unit(k)); const n = some(26, 0.7); for (let i = 0; i < n; i++) { const u = frac(T * (2.4 + noise(i)) + noise(i * 7)), r = (1 - u) * (6.5 - 2 * noise(i)) * k, a = noise(i * 3) * tau, w = 4.6 * u * noise(i * 5) * 2, q = at([cos(a) * w, -2 - 44 * u * k, sin(a) * w]); if (q) glow(c, q[0], q[1], r * 2.2 * s * P.f / q[2], u < 0.3 ? '#fff0c0' : u < 0.62 ? '#ffb040' : '#ff6a28', 0.55 * (1 - u * u)); }
      for (let i = 0; i < some(34, 0.7); i++) { const u = frac(T * (1.3 + noise(i * 2)) + noise(i * 9)), a = noise(i * 13) * tau, w = 60 * u * (0.3 + noise(i * 4)), q = at([cos(a) * w, -46 * u * k + 40 * u * u, sin(a) * w]); if (q) disc(c, q[0], q[1], max(0.7, (1.7 - 1.3 * u) * s * P.f / q[2] * k), i % 3 ? '#ffc870' : '#c8ffd4'); } });
  }

  // ---- The robot as the log has it before this part, on its joints. ----
  const rigR = lazy(() => robotRig(23)), RLOOK = lazy(() => ({ ...robotLook(), green: mats.glow('#8effa0') })), HEEL = d => [d * 40, 3, 30];
  // Where a jet sits when it has hold of a heel: behind the boot, its window looking back.
  const onHeel = (J, d, more = {}) => { const f = J[d > 0 ? 'footL' : 'footR'], s = f.scale; return { at: rigR().point(J, d > 0 ? 'footL' : 'footR', [d * 38, 0, 44]), R: mul(f.R, turn(0, PI, 0)), s, ears: [-0.7, -0.1], ...more }; };
  const robotFaces = (c, P, B, J, o) => bodyFaces([], c, P, B, rigR().bones, J, { look: RLOOK(), ...o });

  // ---- Dino Earth's own. ----
  // A long-neck: five times a person at the shoulder, slow, polite, curious.
  const longC = lazy(() => {
    const back = hide('#5f8078'), dark = hide('#41605e'), belly = hide('#d9cfa8'), coat = (u, v) => u < 0.17 || u > 0.83 ? belly : (floor(v * 9) % 2 && u > 0.36 && u < 0.64) ? dark : back;
    const NK = [[54, 46, 58], [44, 37, 56], [36, 31, 56], [31, 27, 54], [27, 24, 52], [24, 22, 48]], seg1 = ([a, b, l], i) => along([[-10, a * 0.96, a * 0.98], [l * 0.5, (a + b) / 2, (a + b) / 2], [l + 6, b * 0.98, b]], 12, 3, (u, v) => u < 0.2 || u > 0.8 ? belly : i % 2 && u > 0.34 && u < 0.66 ? dark : back);
    const bones = [['chest', null, [0, 0, 0], along([[-150, 78, 84, 4], [-90, 94, 102, 6], [-20, 100, 108, 4], [50, 88, 96, 10], [100, 62, 70, 26], [122, 40, 46, 36]], 16, 9, coat)]];
    let up = 'chest', at = [0, 38, -92]; NK.forEach((q, i) => { bones.push(['neck' + i, up, at, seg1(q, i)]); up = 'neck' + i; at = [0, 0, -q[2]]; });
    bones.push(['head', up, at, join(along([[-16, 21, 20], [6, 26, 25, 3], [28, 25, 22, 1], [48, 21, 15, -5], [64, 17, 12, -7], [72, 9, 7, -7]], 13, 6, (u, v) => u < 0.24 || u > 0.76 ? belly : back), blob([0, 24, -14], [11, 9, 17], dark, 9, 5), ...pair(d => blob([d * 7, 5, -64], [3, 3, 3], INK, 6, 4)))], ['jaw', 'head', [0, -9, -14], along([[0, 17, 6], [28, 16, 6], [50, 9, 4]], 9, 3, belly)]);
    up = 'chest'; at = [0, 12, 138]; [[60, 46, 90], [44, 32, 90], [30, 20, 90], [19, 10, 90], [10, 2, 90]].forEach(([a, b, l], i) => { bones.push(['tail' + i, up, at, move(along([[-10, a, a], [l * 0.5, (a + b) / 2, (a + b) / 2], [l + 6, b, b]], 11, 3, (u, v) => u < 0.2 || u > 0.8 ? belly : i % 2 ? dark : back), { turn: [0, PI, 0] })]); up = 'tail' + i; at = [0, 0, l]; });
    const upM = limb([[26, 34, 44], [-20, 38, 48], [-66, 31, 34], [-92, 27, 28]], 11, back), loM = limb([[8, 26, 27], [-34, 24, 25], [-78, 26, 27], [-92, 33, 35, -3], [-100, 33, 35, -3]], 11, (u, v) => v > 0.86 ? dark : back), toe = join(...[-1, 0, 1].map(k => blob([k * 18, -93, -32 + 5 * abs(k)], [8, 7, 7], CLAW, 7, 4)));
    for (const [s, d] of [['L', 1], ['R', -1]]) bones.push(['fu' + s, 'chest', [d * 62, -34, -62], upM], ['fl' + s, 'fu' + s, [0, -90, 0], join(loM, toe)], ['hu' + s, 'chest', [d * 62, -30, 88], upM], ['hl' + s, 'hu' + s, [0, -90, 0], join(loM, toe)]);
    return creature(bones, { hgt: 224, n: 6, soles: ['flL', 'flR', 'hlL', 'hlR'].flatMap(b => [[b, [0, -100, -28]], [b, [0, -100, 24]]]), eye: { at: [23, 9, -26], n: [0.95, 0.12, -0.35], s: 6.4, lid: '#38524e' } });
  });
  // The key's own head: a small horned one with a frill.
  const hornC = lazy(() => {
    const coat = hide('#a8623f'), dark = hide('#7c4430'), belly = hide('#ecd3a6'), mint = hide('#88d992'), f1 = (u, v) => u < 0.18 || u > 0.82 ? belly : floor(v * 7) % 2 && u > 0.38 && u < 0.62 ? dark : coat;
    const frill = (() => { const n = LITE ? 11 : 17, V = [[0, 8, 2]], F = []; for (let i = 0; i < n; i++) { const a = lerp(-2.15, 2.15, i / (n - 1)), r = i % 2 ? 33 : 40; V.push([sin(a) * 19, 8 + cos(a) * 18, 0], [sin(a) * r, 10 + cos(a) * r, 15]); } for (let i = 0; i < n - 1; i++) { const a = 1 + i * 2; F.push({ v: [0, a + 2, a], m: coat }, { v: [a, a + 2, a + 3, a + 1], m: i % 2 ? mint : coat }); } const back = F.map(f => ({ v: [...f.v].reverse(), m: dark })); return facet({ V, F: [...F, ...back] }); })();
    const bones = [['chest', null, [0, 0, 0], along([[-62, 24, 26, 2], [-34, 33, 34, 4], [2, 35, 36, 3], [34, 29, 31, 3], [52, 19, 22, 4]], 13, 6, f1)], ['head', 'chest', [0, 8, -48], join(along([[-10, 20, 20], [16, 24, 23, 0], [38, 18, 17, -4], [54, 9, 11, -8], [62, 3, 5, -12]], 12, 5, (u, v) => v > 0.8 ? CLAW : u < 0.22 || u > 0.78 ? belly : coat), move(frill, { at: [0, 4, 6] }), ...pair(d => spike(38, 5, CLAW, [d * 12, 18, -18], [-0.85, 0, -d * 0.2])), spike(16, 5, CLAW, [0, 8, -46], [-0.5, 0, 0]))]];
    let up = 'chest', at = [0, 4, 58]; [[18, 12, 34], [12, 6, 34], [6, 1.5, 32]].forEach(([a, b, l], i) => { bones.push(['tail' + i, up, at, move(along([[-8, a, a], [l + 4, b, b]], 9, 3, f1), { turn: [0, PI, 0] })]); up = 'tail' + i; at = [0, 0, l]; });
    const U = limb([[10, 13, 16], [-14, 13, 15], [-28, 10, 11]], 9, coat), Lo = limb([[4, 10, 10.5], [-16, 9, 9.5], [-26, 12, 13, -2], [-30, 12, 13, -2]], 9, dark); for (const [s, d] of [['L', 1], ['R', -1]]) bones.push(['fu' + s, 'chest', [d * 23, -12, -30], U], ['fl' + s, 'fu' + s, [0, -27, 0], Lo], ['hu' + s, 'chest', [d * 24, -10, 36], U], ['hl' + s, 'hu' + s, [0, -27, 0], Lo]);
    return creature(bones, { hgt: 68, soles: ['flL', 'flR', 'hlL', 'hlR'].map(b => [b, [0, -30, 0]]), eye: { at: [20, 7, -27], n: [0.92, 0.15, -0.4], s: 5, lid: '#6a3a28' } });
  });
  // The small two-legged ones that turn up wherever something is going on.
  const compC = lazy(() => [['#c9b24a', '#7a8a3c', '#f2e8bc'], ['#7fb05c', '#3f6f4a', '#eaf0c4']].map(([a, b, d1]) => {
    const coat = hide(a), dark = hide(b), belly = hide(d1), f1 = (u, v) => u < 0.2 || u > 0.8 ? belly : floor(v * 8) % 2 && u > 0.3 && u < 0.7 ? dark : coat;
    const bones = [['chest', null, [0, 0, 0], along([[-13, 6, 6.5, 0], [-4, 8.4, 9, 0], [8, 8, 8.6, 0], [18, 5, 5.6, 3]], 11, 5, f1)], ['neck', 'chest', [0, 4, -15], along([[-3, 5, 5.4], [9, 3.9, 4.2], [19, 3.6, 3.8]], 9, 3, f1)], ['head', 'neck', [0, 0, -18], join(along([[-6, 5, 5], [3, 6.2, 5.8, 0.6], [12, 4.6, 3.8, -0.4], [21, 2.6, 2, -1], [23, 1, 1, -1]], 10, 5, (u, v) => u < 0.26 || u > 0.74 ? belly : coat), spike(9, 2.6, dark, [0, 4, 2], [0.7, 0, 0], 5))], ['jaw', 'head', [0, -3, -4], along([[0, 3.8, 1.4], [15, 2, 0.9]], 7, 2, belly)]];
    let up = 'chest', at = [0, 1, 12]; [[5.4, 3.4, 15], [3.4, 1.8, 15], [1.8, 0.4, 16]].forEach(([p, q, l], i) => { bones.push(['tail' + i, up, at, move(along([[-3, p, p], [l + 2, q, q]], 7, 2, i % 2 ? dark : coat), { turn: [0, PI, 0] })]); up = 'tail' + i; at = [0, 0, l]; });
    const U = limb([[3, 4.4, 5.6], [-7, 3.8, 4.4], [-13, 2.2, 2.4]], 7, coat), Lo = limb([[1, 2.2, 2.4], [-13, 1.5, 1.6]], 6, dark), Ft = join(...[-0.4, 0, 0.4].map(a => move(along([[-1, 1.2, 1], [8, 0.6, 0.6]], 5, 2, dark), { turn: [0, a, 0] }))), Ar = limb([[1, 1.5, 1.6], [-8, 0.9, 1]], 5, coat);
    for (const [s, d] of [['L', 1], ['R', -1]]) bones.push(['hu' + s, 'chest', [d * 6, -2, 4], U], ['hl' + s, 'hu' + s, [0, -13, 0], Lo], ['hp' + s, 'hl' + s, [0, -13, 0], Ft], ['fu' + s, 'chest', [d * 6, -3, -12], Ar]);
    return creature(bones, { hgt: 27, soles: ['hpL', 'hpR'].flatMap(b => [[b, [0, -1, 0]], [b, [0, -1, -8]]]), eye: { at: [5.4, 2.4, -6], n: [0.92, 0.2, -0.35], s: 2.3, lid: '#4a5230' } });
  }));
  // Poses. gait: a walk on four legs, ph in steps, k how long the stride is. The far ends always come a little later.
  const gait4 = (ph, k) => { const o = {}, leg = (u, l, q) => { const s = sin(q * tau), c2 = cos(q * tau); o[u] = [0.42 * k * s, 0, 0]; o[l] = [-0.7 * k * max(0, c2), 0, 0]; }; leg('fuL', 'flL', ph); leg('huR', 'hlR', ph + 0.06); leg('fuR', 'flR', ph + 0.5); leg('huL', 'hlL', ph + 0.56); o.root = [2 * k * sin(ph * tau), 3 * k * abs(cos(ph * tau)), 0]; o.chest = [0.012 * k * sin(ph * 2 * tau), 0.03 * k * sin(ph * tau), 0.03 * k * cos(ph * tau)]; return o; };
  // up: how high the neck is carried (1 upright, 0 level, -1 to the ground); side: which way it looks; tip: the head's own nod.
  function longPose(T, o = {}) {
    const { up = 0.8, side = 0, tip = 0, ph = 0, k = 0, jaw = 0, seed = 0, curl = 0, still = 0 } = o, p = gait4(ph, k), a = 0.27 * up, w = 1 - still; let sum = 0; for (let i = 0; i < 6; i++) sum += (p['neck' + i] = [a * (i < 2 ? 1.35 : i < 4 ? 0.9 : 0.55) - (i > 1 ? 0.42 * curl : 0) + 0.03 * w * sin(T * 0.9 - i * 0.55 + seed) + 0.04 * k * sin(ph * tau * 2 - i * 0.5), side * 0.17 + 0.035 * w * sin(T * 0.6 - i * 0.6 + seed * 2), 0])[0];
    p.head = [-sum - 0.5 * curl + tip + 0.05 * w * sin(T * 0.9 - 3.4 + seed), 0.12 * side, 0.08 * w * sin(T * 0.5 + seed)]; p.jaw = [-jaw * 0.5, 0, 0]; for (let i = 0; i < 5; i++) p['tail' + i] = [-0.05 + (i < 2 ? -0.1 : 0.09) + 0.03 * sin(T * 1.1 - i * 0.7 + seed), 0.13 * sin(T * 0.8 - i * 0.65 + seed) - 0.05 * k * sin(ph * tau - i), 0]; return p;
  }
  function hornPose(T, o = {}) { const { nod = 0, side = 0, ph = 0, k = 0, seed = 0, sleep = 0, tilt = 0 } = o, p = gait4(ph, k * 1.2); p.head = [nod + 0.05 * sin(T * 1.7 + seed) + 0.06 * k * sin(ph * tau * 2 - 0.6), side + 0.06 * sin(T * 0.7 + seed), tilt]; for (let i = 0; i < 3; i++) p['tail' + i] = [-0.12 + 0.04 * i, 0.24 * sin(T * 2.3 - i * 0.8 + seed) * (1 - 0.7 * sleep), 0]; if (sleep > 0) for (const s of ['L', 'R']) { const d = s === 'L' ? 1 : -1; p['fu' + s] = [1.35 * sleep, 0, d * 0.5 * sleep]; p['fl' + s] = [0.2 * sleep, 0, 0]; p['hu' + s] = [1.2 * sleep, 0, d * 0.5 * sleep]; p['hl' + s] = [0.2 * sleep, 0, 0]; } return p; }
  // hop: 0 on the ground to 1; run: phase; peck: head down
  function compPose(T, o = {}) {
    const { ph = 0, k = 0, side = 0, up = 0.6, peck = 0, jaw = 0, seed = 0, crouch = 0, tilt = 0 } = o, dart = (() => { const q = floor(T * 1.3 + seed), u = frac(T * 1.3 + seed), a = noise(q * 7.1 + seed), b = noise(q * 7.1 + 7.1 + seed); return lerp(a, b, rise(u, 0, 0.18)) - 0.5; })(), o1 = { root: [0, 1.6 * k * abs(cos(ph * tau)), 0], chest: [lerp(0.16, -0.5, peck) - 0.2 * k + 0.02 * sin(T * 3 + seed), 0.06 * k * sin(ph * tau), 0], neck: [lerp(0.95 * up, -0.55, peck) + 0.12 * k * sin(ph * tau * 2 - 0.7), side * 0.6 + 0.5 * dart * (1 - k), 0], head: [lerp(-1.0 * up - 0.1, 0.1, peck) - 0.1 * k * sin(ph * tau * 2 - 1.3), side * 0.5 + 0.7 * dart * (1 - k), tilt + 0.4 * dart * (1 - k)], jaw: [-0.6 * jaw, 0, 0], fuL: [0.6, 0, 0.1], fuR: [0.6, 0, -0.1] };
    for (const [s, d] of [['L', 0], ['R', 0.5]]) { const q = (ph + d) * tau, a = sin(q), b = max(0, cos(q)); o1['hu' + s] = [0.62 + 0.72 * k * a + 0.5 * crouch, 0, 0]; o1['hl' + s] = [-1.25 - 0.55 * k * b - 0.9 * crouch, 0, 0]; o1['hp' + s] = [0.63 - 0.72 * k * a + 0.55 * k * b + 0.4 * crouch - lerp(0.16, -0.5, peck), 0, 0]; }
    for (let i = 0; i < 3; i++) o1['tail' + i] = [0.12 - 0.05 * i + 0.1 * k * sin(ph * tau * 2 - i) + 0.4 * peck * (i ? 0 : 1), 0.2 * sin(T * 2.6 - i * 0.9 + seed) + 0.2 * k * sin(ph * tau - i * 0.8), 0]; return o1;
  }
  function beast(items, c, P, B, C, pl, pose, o = {}) {
    const p0 = pl.at, r = C.hgt * 2.6 * (pl.scale || 1), v = P.view(add(p0, [0, C.hgt * 0.5, 0])); if (o.J === undefined && (v[2] < -r || abs(v[0]) > max(0, v[2]) * (seen.x1 / P.f) + r * 1.5)) return null;
    let J = o.J || C.solve({ stand: true, R: turn(0, pl.yaw || 0, 0), ...pl }, pose); if (o.crossed) J = crossed(J); const out = []; bodyFaces(out, c, P, B, C.bones, J, o); if (o.cut === undefined || J.head.at[1] > o.cut) eyes(out, c, P, J, C.eye, o.eyes ?? blink(o.T || 0, pl.at[0]), o.glad); const m = o.at || J.chest.at; items.push({ d: P.view(m)[2] + (o.bias || 0), draw: () => paint(out) }); return J;
  }
  const blink = (T, n) => 1 - bump(frac((T + n * 1.7) / 4.3) * 4.3, 0.1, 0.32);

  // ---- The people of the crossing. ----
  const FOLK = lazy(() => { const p = (look, o = {}) => figure('person', { look, drop: ['badge', 'face', ...(o.cap ? [] : ['cap'])], tall: o.tall || 1, build: o.build || 1, add: o.add });
    return { clerk: p({ jacket: '#3a4660', shirt: '#eef0f0', tie: '#c8402f', trousers: '#2c3444', hair: '#1f1a1a' }), mum: p({ jacket: '#d86a5a', shirt: '#f4e6d0', tie: '#f4e6d0', trousers: '#4a5a78', hair: '#4a2c1e' }, { tall: 0.95, build: 0.92 }), kid: p({ jacket: '#f0b632', shirt: '#f0b632', tie: '#e0a020', trousers: '#3c6a9a', hair: '#2a1a14', cap: '#f4d24a', peak: '#e8b82a' }, { tall: 0.66, build: 0.76, cap: true }), oldie: p({ jacket: '#8a7a9a', shirt: '#e8dcc8', tie: '#e8dcc8', trousers: '#5a5260', hair: '#d8d4cc' }, { tall: 0.86 }), girl: p({ jacket: '#4aa08a', shirt: '#ffffff', tie: '#ffffff', trousers: '#e8e0d0', hair: '#6a3a22' }, { tall: 0.93, build: 0.9 }), cook: p({ jacket: '#f6f2e8', shirt: '#f6f2e8', tie: '#d8402f', trousers: '#3a4048', cap: '#d8402f', peak: '#b83224' }, { cap: true, build: 1.12 }) }; });
  const WAIT = [{ armL: [0.1, 0, 0.1], armR: [0.1, 0, -0.1], foreL: [0.25, 0, 0], foreR: [0.25, 0, 0], legL: [0.02, 0, 0.05], legR: [-0.02, 0, -0.05] }, { armL: [0.5, 0, 0.16], foreL: [1.5, 0, 0.2], armR: [0.05, 0, -0.1], foreR: [0.2, 0, 0], hips: [0, 0.12, 0.04], legL: [0.04, 0, 0.1], legR: [0, 0, -0.03], head: [0.28, 0.1, 0] }, { armL: [0.35, 0, 0.3], foreL: [1.3, 0, -0.9], armR: [0.35, 0, -0.3], foreR: [1.3, 0, 0.9], hips: [0, -0.1, -0.03], legL: [0.02, 0, 0.03], legR: [0.05, 0, -0.1] }];
  const SHY = { root: [0, -7, 6], chest: [-0.34, 0.1, 0], head: [-0.1, 0, 0.1], armL: [1.5, 0, 0.7], armR: [1.35, 0, -0.8], foreL: [0.8, 0, 0], foreR: [0.95, 0, 0], legL: [0.75, 0, 0.12], shinL: [-0.5, 0, 0], legR: [-0.3, 0, -0.14], shinR: [-0.35, 0, 0] }, PEER = { root: [0, -9, 0], hips: [-0.1, 0, 0], chest: [0.72, 0, 0], head: [-0.15, 0, 0], armL: [0.4, 0, 0.2], armR: [0.4, 0, -0.2], foreL: [1.1, 0, 0], foreR: [1.1, 0, 0], legL: [0.42, 0, 0.12], legR: [0.38, 0, -0.12], shinL: [-0.75, 0, 0], shinR: [-0.7, 0, 0], footL: [0.3, 0, 0], footR: [0.3, 0, 0] }, POINT = { armR: [1.9, 0, 0.1], foreR: [0.1, 0, 0], head: [-0.4, 0, 0], chest: [-0.1, 0, 0] }, REACH = { chest: [0.3, 0, 0], armR: [1.4, 0, 0], foreR: [0.2, 0, 0], head: [-0.25, 0, 0] };
  const blendP = rig.blend;
  // Alive while it stands: weight goes from leg to leg, the head finds things to look at.
  const alive = (p, T, n) => { const q = rig.idle(p, T, n * 3.1, 1.2), w = sin(T * 0.7 + n * 2.3), h = q.head || [0, 0, 0], r = q.root || [0, 0, 0], i = floor(T * 0.45 + n * 0.37), u = rise(frac(T * 0.45 + n * 0.37), 0, 0.22), g = lerp(noise(i * 5 + n), noise(i * 5 + 5 + n), u) - 0.5; return { ...q, root: [r[0] + 2 * w, r[1], r[2]], hips: add(q.hips || [0, 0, 0], [0, 0.05 * w, 0.04 * w]), chest: add(q.chest || [0, 0, 0], [0, -0.06 * w + 0.25 * g, -0.05 * w]), head: add(h, [0.1 * (noise(i * 9 + n) - 0.5), 0.9 * g, -0.03 * w]) }; };
  // q: { who, x, z, y, yaw, pose, mouth (0 to 1 open), eyes }
  function person(items, c, P, B, L, T, q, i = 0) {
    const F = FOLK()[q.who], place = { x: q.x, y: q.y || 0, z: q.z, yaw: q.yaw || 0, scale: PS }, m = P.view([q.x, (q.y || 0) + 26, q.z]); if (m[2] < 12 || abs(m[0]) > m[2] * seen.x1 / P.f + 40) return;
    items.push({ d: m[2], draw: () => { F.draw(c, P, place, q.pose, T, { L, lean: seen, fine: LITE ? 300 : 200 }); const px = P.f / m[2] * PS; if (px < 0.5) return; const J = F.solve(place, q.pose).head, at = v => at3(J.a, J.WY, J.s, v), to = norm(sub(P.pos, at([0, 12, 0]))), fw = app(J.WY, [0, 0, -1]); if (dot(fw, to) < 0.2) return; const o = q.eyes ?? blink(T, i);
      for (const d of sides) { const s = P.proj(at([d * 3.7, 12.6, -9.4])); if (!s || dot(app(J.WY, norm([d * 0.5, 0, -1])), to) < 0.1) continue; const k = P.f / s[2] * J.s; c.save(); c.translate(s[0], s[1]); c.scale(1, max(0.15, 1.4 * o)); disc(c, 0, 0, 1.9 * k, '#2a1a14'); c.restore(); } const a = P.proj(at([0, 5.4, -9.6])); if (a) { const k = P.f / a[2] * J.s; if (q.mouth > 0.05) { c.save(); c.translate(a[0], a[1]); c.scale(1, 1.2); disc(c, 0, 0, 2.6 * k * q.mouth, '#6a2420'); c.restore(); } else { c.beginPath(); c.moveTo(a[0] - 2.4 * k, a[1]); c.quadraticCurveTo(a[0], a[1] + 1.4 * k, a[0] + 2.4 * k, a[1]); c.strokeStyle = '#9a4a3c'; c.lineWidth = k; c.stroke(); } } } });
  }

  // ---- Things of the street. ----
  const GLASSM = mats.paint('#3f5866', { spec: 0.9, gloss: 40 }), TYRE = mats.matte('#23252a'), CHROME = mats.metal('#c8ced2', { metal: 0.5 }), WARM = mats.glow('#ffe6a0'), REDL = mats.glow('#ff5a48');
  const CAB = [-318, 5, -424], CH = 82; // the signal box at the corner: the chute
  const cabM = lazy(() => { const g = mats.metal('#9fb0a6', { metal: 0.25 }), g2 = mats.metal('#7c8d86', { metal: 0.3 }), dk = mats.matte('#101614'); return join(stand(64, 6, 46, g2, [0, 0, 0]), box(4, CH - 12, 42, g, [-29, 41, 0]), box(4, CH - 12, 42, g, [29, 41, 0]), box(62, CH - 12, 3, dk, [0, 41, 19.5]), stand(66, 6, 48, g2, [0, CH - 6, 0]), over(stand(22, 1.4, 14, CHROME, [0, CH, 0]), 1), over(stand(13, 0.8, 5, dk, [0, CH + 1.4, 0]), 2)); });
  const doorM = lazy(() => { const g = mats.metal('#a9b9af', { metal: 0.25 }), dk = mats.matte('#101614'), mk = d => join(box(27.4, CH - 14, 3, g, [d * 13.7, 40, 0]), ...list(3, i => over(box(20, 5.6, 1, dk, [d * 13.7, 57 - i * 9.4, -1.8]), 1)), over(box(5, 9, 3, CHROME, [d * 24, 26, -2.4]), 1)); return { L: mk(1), R: mk(-1) }; });
  const poleOf = arm => lazy(() => { const g = mats.metal('#8b969b', { metal: 0.4 }); return join(lathe([[6, 0], [6, 14], [4, 16], [4, 250], [0, 251]], 10, g), ...(arm ? [box(120, 5, 5, g, [58, 240, 0]), box(62, 22, 12, mats.matte('#3a4248'), [96, 240, -4])] : []), box(15, 34, 10, mats.matte('#3a4248'), [0, 128, -7])); }), poleS = poleOf(true), poleN = poleOf(false);
  const lampM = lazy(() => { const g = mats.metal('#5f7a78', { metal: 0.35 }), n = LITE ? 8 : 12; return join(lathe([[9, 0], [9, 16], [5, 22], [3.6, 40], [3, 236], [0, 238]], n, g), ...pair(d => join(tube(list(7, i => { const u = i / 6; return [d * 34 * sin(u * PI / 2), 226 + 20 * (1 - cos(u * PI)) / 2 + 2, 0]; }), 2.2, 6, g), move(lathe([[0, 0], [9, 0], [11, 5], [8, 12], [0, 15]], n, g), { at: [d * 36, 243, 0] }), move(lathe([[0, -9], [6, -7], [8.4, 0], [0, 0]], n, 'bulb'), { at: [d * 36, 243, 0] })))); });
  const car = (col, o = {}) => { const b = mats.paint(col, { spec: 0.7, gloss: 30 }), wh = d => z => move(lathe([[0, 0], [11.5, 0], [11.5, 8], [6, 8.6], [0, 8]], LITE ? 9 : 14, TYRE), { at: [d * 27, 11.5, z], turn: [0, 0, -d * PI / 2] }), sec = [[-66, 24, 9, 0], [-62, 28, 12, 1], [-24, 29, 13, 2], [30, 29, 13, 2], [62, 28, 12, 1], [66, 25, 9, 0]];
    return join(move(along(sec, 14, 6, b), { at: [0, 24, 0] }), move(along([[-46, 21, 6, 0, 3], [-30, 23, 12, 3, 3], [16, 23, 12, 3, 3], [36, 20, 5, 0, 3]], 12, 5, (u, v) => u < 0.32 || u > 0.68 ? GLASSM : b), { at: [0, 42, 0] }), ...sides.flatMap(d => [-38, 40].map(wh(d))), ...pair(d => over(box(10, 6, 3, WARM, [d * 18, 27, -64]), 1)), ...pair(d => over(box(9, 6, 3, REDL, [d * 18, 28, 64]), 1)), over(box(56, 5, 3, CHROME, [0, 15, -65]), 1), ...(o.taxi ? [box(16, 8, 8, WARM, [0, 62, 0])] : [])); };
  const cars = lazy(() => [car('#f2c22e', { taxi: true }), car('#c83c34'), car('#e9ecec'), car('#3a6ea8')]);
  const BUSL = 300, busM = lazy(() => { const cream = mats.paint('#f3ead2', { spec: 0.4 }), grn = mats.paint('#3f9a62', { spec: 0.4 }), dk = mats.matte('#2a2e30'), wh = (d, z) => move(lathe([[0, 0], [16, 0], [16, 9], [8, 10], [0, 9]], LITE ? 10 : 16, TYRE), { at: [d * 37, 16, z], turn: [0, 0, -d * PI / 2] }), W = 7;
    return join(box(84, 96, BUSL, cream, [0, 62, 0]), ...pair(d => join(over(box(2, 22, BUSL - 4, grn, [d * 42.4, 30, 0]), 1), ...list(W, i => over(box(2, 32, 32, GLASSM, [d * 42.6, 78, -118 + i * 39.4]), 2)))), over(box(70, 40, 2, GLASSM, [0, 78, -150.4]), 1), over(box(60, 10, 2, mats.glow('#ffd070'), [0, 104, -150.6]), 1), over(box(64, 30, 2, GLASSM, [0, 80, 150.4]), 1), over(box(84.6, 14, 2, grn, [0, 30, -150.6]), 1), ...pair(d => over(box(12, 8, 3, WARM, [d * 30, 32, -151.4]), 2)), ...pair(d => over(box(10, 8, 3, REDL, [d * 32, 32, 151.4]), 2)), box(80, 4, BUSL - 20, dk, [0, 13, 0]), ...sides.flatMap(d => [-96, 92].map(z => wh(d, z)))); });
  const vendM = lazy(() => join(stand(44, 92, 34, mats.paint('#d2382e'), [0, 0, 0]), over(box(34, 46, 2, mats.glow('#f4f8ff'), [0, 62, -17]), 1), ...list(LITE ? 6 : 12, i => over(box(6.4, 11, 2, mats.paint(['#3a8ad0', '#f0b030', '#4aa860', '#e8e4da'][i % 4]), [-12 + (i % 4) * 8, 76 - floor(i / 4) * 14, -18.4]), 2)), over(box(26, 9, 2, mats.matte('#1c1f22'), [0, 18, -17.2]), 1)));
  const TUBE = [338, 560], tubeM = lazy(() => { const w = mats.matte('#d8d4c8'), b = mats.paint('#2f62a8'), y = mats.glow('#ffffff'); return join(...pair(d => stand(8, 40, 150, w, [d * 56, 5, 0])), stand(120, 40, 8, w, [0, 5, 75]), ...pair(d => stand(6, 128, 6, b, [d * 56, 5, -72])), box(124, 26, 8, b, [0, 126, -72]), over(box(50, 14, 2, y, [0, 126, -76.4]), 1)); });
  const treeM = lazy(() => { const b = mats.matte('#7a5a42'), n = LITE ? 7 : 11; return tube(list(6, i => [5 * sin(i * 1.3), i * 42, 4 * cos(i * 1.7)]), u => 13 - 6 * u + 6 * (1 - u) ** 6, n, b); }); // a tree fern: its crown is painted
  const thing = (items, c, P, B, M, at, R, o = {}) => { const v = P.view(add(at, [0, o.h || 40, 0])); let J = { at, R: R || turn(0, 0, 0), scale: o.s || 1 }; if (o.crossed) J = { ...J, at: flipP(at), R: flipR(J.R) }; items.push({ d: (o.crossed ? P.view(flipP(add(at, [0, o.h || 40, 0])))[2] : v[2]) + (o.bias || 0), draw: () => { let m = M, pl = J; if (o.cut !== undefined) { const W = outOf(M, J, o.cut); if (!W) return; if (W !== M) { m = W; pl = {}; } } paint(faces(c, P, m, pl, B, { look: o.look })); } }); };
  const dot2 = (c, P, p, r, col, a = 0) => { const q = P.proj(p); if (!q) return; const k = P.f / q[2]; disc(c, q[0], q[1], r * k, col); if (a) lay(c, () => glow(c, q[0], q[1], r * 5 * k, col, a)); };

  // ---- Prints. One list for both worlds: x and z as in the city, r how wide, a its turn, t when it was stamped. ----
  const SOLE = list(20, i => { const a = i / 20 * tau, x = cos(a), y = sin(a); return y < -0.45 ? [x * 1.02 / max(0.6, abs(x) + 0.35), -0.62 - 0.05 * (i % 2)] : [x * (0.93 + 0.1 * (i % 3 === 0)), y * (1.05 + 0.08 * (i % 2)) + 0.1]; });
  const printPt = (h, i, k, W, y) => { const q = SOLE[i], j = 0.9 + 0.2 * noise(i * 7 + h.x), x = q[0] * h.r * k * j, z = q[1] * h.r * k * j, X = h.x + x * cos(h.a) - z * sin(h.a), Z = h.z + x * sin(h.a) + z * cos(h.a); return [X, y, W ? -Z : Z]; };
  const openAt = (h, T) => { if (T <= h.t) return 0; const u = (T - h.t) / 0.5, s = h.shut !== undefined ? 1 - rise(T, h.shut, h.shut + 1) : 1; return s * (u < 1 ? 1 - (1 - u) ** 3 : 1 + 0.05 * rise(T, h.t + 0.5, h.t + 2)); };
  const boxOf = q => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of q) { x0 = min(x0, p[0]); x1 = max(x1, p[0]); y0 = min(y0, p[1]); y1 = max(y1, p[1]); } return { x0, y0, x1, y1 }; };
  // All the open prints of a frame: their broken edges, then their walls, then the other Earth, once, through all of them.
  function prints(c, P, W, T, list1, other) {
    const n = SOLE.length, open = [], up = P.pos[1] > 0.8;
    for (const h of list1) { const k = openAt(h, T); if (k < 0.02) continue; const v = P.view([h.x, 0, W ? -h.z : h.z]); if (v[2] < -h.r * 2 || abs(v[0]) - h.r * 1.3 > max(0, v[2] + h.r) * seen.x1 * 1.02 / P.f + 4) continue; if (list1.some(b => b !== h && b.r > h.r && b.t < h.t - 0.6 && hypot(b.x - h.x, b.z - h.z) + h.r * 1.05 < b.r * 0.92)) continue; open.push({ h, k, v, top: list(n, i => printPt(h, i, k, W, 0.7)), low: list(n, i => printPt(h, i, k * 0.97, W, -CR)) }); }
    if (!open.length) return;
    for (const { h, k, v } of open) { const px = P.f / max(40, v[2]); if (h.r * px < 10) continue; flat(c, P, list(n, i => printPt(h, i, k * (1.09 + 0.08 * (i % 2)), W, 0.6)), W ? '#5a4c36' : '#4b4d55'); if (h.calm) continue; c.beginPath(); for (let i = 0; i < 9; i++) { const a0 = i / 9 * tau + noise(i + h.x), L = h.r * (0.5 + 0.9 * noise(i * 3 + h.z)) * unit((T - h.t) * 2.4) * min(1, k); let p = [h.x + cos(a0) * h.r * k, h.z + sin(a0) * h.r * k], a = a0, on = false; for (let j = 0; j < 4; j++) { const s = P.proj([p[0], 0.7, W ? -p[1] : p[1]]); if (s) { on ? c.lineTo(s[0], s[1]) : c.moveTo(s[0], s[1]); on = true; } a = a0 + (noise(i * 5 + j * 3 + h.x) - 0.5) * 1.6; p = [p[0] + cos(a) * L / 3, p[1] + sin(a) * L / 3]; } } c.strokeStyle = W ? 'rgba(16,20,12,.7)' : 'rgba(34,36,44,.8)'; c.lineWidth = clamp(3 * px, 0.8, 5); c.stroke(); }
    const cutOf = q => { const v = space.clipNear(q.map(p => P.view(p)), P.near); return v.length < 3 ? null : v.map(P.screen); }, put = s => { s.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); }, all = [[seen.x0, seen.y0], [seen.x1, seen.y0], [seen.x1, seen.y1], [seen.x0, seen.y1]];
    const tops = [], lows = []; for (const q of open) { q.s = up ? cutOf(q.top) : all; if (!q.s) continue; const b0 = boxOf(q.s); if (b0.x1 < seen.x0 || b0.x0 > seen.x1 || b0.y1 < seen.y0 || b0.y0 > seen.y1) { q.s = null; continue; } tops.push(q.s); const l = cutOf(q.low); if (l) lows.push(l); }
    if (!tops.length) return;
    const bands = W ? ['#3f4f30', '#574430', '#706d66'] : ['#5c5e66', '#8a7860', '#54463a'];
    c.save(); for (const { h, s, top, low, v } of open) { if (!s) continue; c.save(); c.beginPath(); put(s); c.clip(); c.fillStyle = W ? '#4a3e30' : '#2c3a2c'; const b = boxOf(s); c.fillRect(max(b.x0, seen.x0) - 2, max(b.y0, seen.y0) - 2, min(b.x1, seen.x1) - max(b.x0, seen.x0) + 4, min(b.y1, seen.y1) - max(b.y0, seen.y0) + 4); if (h.r * P.f / max(40, v[2]) > 16) for (let i = 0; i < n; i++) { const j = (i + 1) % n, l = 0.62 + 0.3 * abs(sin(i * 0.31 + 0.4)), m0 = [0, 0.3, 0.72, 1]; for (let q = 0; q < 3; q++) flat(c, P, [mid(top[i], low[i], m0[q]), mid(top[j], low[j], m0[q]), mid(top[j], low[j], m0[q + 1]), mid(top[i], low[i], m0[q + 1])], deep(bands[q], 1 - l)); } c.restore(); }
    if (lows.length) { c.beginPath(); tops.forEach(put); c.clip(); c.beginPath(); lows.forEach(put); c.clip(); const b1 = boxOf(lows.flat()), b2 = boxOf(tops.flat()), z = { x0: max(b1.x0, b2.x0, seen.x0), y0: max(b1.y0, b2.y0, seen.y0), x1: min(b1.x1, b2.x1, seen.x1), y1: min(b1.y1, b2.y1, seen.y1) }; if (z.x1 > z.x0 && z.y1 > z.y0) { c.rotate(PI); const was = seen; seen = { x0: -z.x1, y0: -z.y1, x1: -z.x0, y1: -z.y0, px: was.px }; try { other(c, overCam(P), W ? 0 : 1); } finally { seen = was; } } }
    c.restore();
  }
  // What comes out of a print: cold fog in the noon street, a beam of noon in the dark forest.
  function breath(items, c, P, W, T, h, few = 1) {
    const k = openAt(h, T) * few; if (k < (W ? 0.03 : 0.16)) return; const z = W ? -h.z : h.z, v = P.view([h.x, 10, z]); if (v[2] < 50) return; const near = unit((v[2] - 50) / 200);
    if (W) items.push({ d: v[2] - 1, draw: () => lay(c, () => { const hgt = 380 + h.r * 3, q = [[-h.r * 0.8, 0], [h.r * 0.8, 0], [h.r * 1.25, hgt], [-h.r * 1.25, hgt]].map(([x, y]) => [P.f * (P.view([h.x, y, z])[0] + x) / P.view([h.x, y, z])[2], -P.f * P.view([h.x, y, z])[1] / max(20, P.view([h.x, y, z])[2])]); poly(c, q, fade(c, q[0][0], q[0][1], q[3][0], q[3][1], rgba('#e8f8ff', 0.2 * k * near), rgba('#dff0f4', 0.08 * k * near), rgba('#dff0f4', 0))); const p = P.proj([h.x, 4, z]); if (p) glow(c, p[0], p[1], h.r * 2.4 * P.f / p[2], '#e8f8ff', 0.22 * k * near); }) });
    else items.push({ d: v[2] - 1, draw: () => { for (let i = 0; i < some(9, 0.7); i++) { const u = frac(T * 0.16 + i / 9), a = i * 2.4 + h.x, p = P.proj([h.x + cos(a) * h.r * (0.3 + 1.2 * u) + 20 * u, 6 + 60 * u * (0.4 + noise(i)), z + sin(a) * h.r * (0.3 + 1.2 * u)]); if (!p || p[2] < 50) continue; const s = h.r * (0.5 + 0.9 * u) * P.f / p[2]; c.save(); c.translate(p[0], p[1]); c.scale(1, 0.5); billow(c, MIST(), 0, 0, min(s, 700), 0.34 * k * near * sin(PI * u), i); c.restore(); } } });
  }
  // A blow on the ground: lumps, dust and a ring of grit. p in the world's own coordinates.
  function burst(items, c, P, T, t0, p, s, W, n = 34) {
    const u = T - t0; if (u <= 0 || u > 2.4) return; const v = P.view(add(p, [0, 30, 0])); if (v[2] < 30) return; const cols = W ? ['#5f4a34', '#4a6b3a', '#7a6248'] : ['#5c5e66', '#7d8088', '#9a8a70'];
    items.push({ d: v[2] - s * 0.4, draw: () => { const N = T > 93.6 && T < 107 ? 7 : 13; for (let i = 0; i < N; i++) { const a = i / N * tau + noise(i), g = 1 - Math.exp(-u * 3), q = P.proj([p[0] + cos(a) * s * (0.5 + 1.7 * g), p[1] + s * 0.5 * g * noise(i * 3) + 6, p[2] + sin(a) * s * (0.5 + 1.7 * g)]); if (q && q[2] > 40) billow(c, W ? MIST() : dustP(), q[0], q[1], min(600, s * (0.35 + 0.8 * g) * P.f / q[2]), 0.62 * unit((q[2] - 40) / 90) * (1 - u / 2.4) ** 1.4 * unit(u * 12), i); }
      for (let i = 0; i < some(n, 0.75); i++) { const a = noise(i * 3 + s) * tau, vy = (300 + 420 * noise(i * 7)) * sqrt(s / 60), y = vy * u - 560 * u * u; if (y < 0) continue; const r = (60 + 240 * noise(i * 11)) * sqrt(s / 60) * u + s * 0.4, q = P.proj([p[0] + cos(a) * r, p[1] + y, p[2] + sin(a) * r]); if (!q || q[2] < 25) continue; const z = (2 + 7 * noise(i * 5) ** 2) * (0.6 + s / 150) * P.f / q[2], b = u * (4 + 6 * noise(i)) + i; poly(c, list(5, j => { const e = b + j * tau / 5; return [q[0] + cos(e) * z * (0.8 + 0.4 * noise(i + j)), q[1] + sin(e) * z]; }), cols[i % 3]); } } });
  }
  const dustP = lazy(() => puff(17, { hi: '#f0ebe0', mid: '#cfc8ba', lo: '#a39c90', size: 160, lobes: 30 }));

  // ---- Hops. The jets never walk: they jump from stamp to stamp. A stamp: [when it lands, x, z (as in the city), side (0 the
  // city, 1 Dino Earth), how high it came, how long it was in the air, r of the print it leaves]. ----
  const yOf = side => side ? -CR : 0, dirYaw = (dx, dz) => atan2(-dx, -dz);
  const axisR = (a, th) => { const [x, y, z] = a, s = sin(th), k = cos(th), t = 1 - k; return [t * x * x + k, t * x * y - s * z, t * x * z + s * y, t * x * y + s * z, t * y * y + k, t * y * z - s * x, t * x * z - s * y, t * y * z + s * x, t * z * z + k]; };
  // Where on its way a jumper is at T: { p (continuous through the crust), u (0 to 1 in the air, else 0), side, turnover, since, next, v }
  function hopper(L, T) {
    let i = 0; while (i < L.length - 1 && T >= L[i + 1][0]) i++; const a = L[i], b = L[i + 1], since = T - a[0];
    if (!b || T < b[0] - b[5] || T < a[0]) { const flying = b && T >= b[0] - b[5]; if (!flying) return { p: [a[1], yOf(a[3]), a[2]], u: 0, side: a[3], over: a[3] ? PI : 0, since: max(0, since), last: max(0, since), next: b ? b[0] - b[5] - T : 99, i, dir: b ? [b[1] - a[1], b[2] - a[2]] : [0, 1] }; }
    const u = unit((T - (b[0] - b[5])) / b[5]), x = lerp(a[1], b[1], u), z = lerp(a[2], b[2], u), up = sin(PI * u) ** 0.9, sg = b[3] ? -1 : 1, through = a[3] !== b[3], y = through ? lerp(yOf(a[3]), yOf(b[3]), rise(u, 0, 0.3)) + sg * b[4] * up : yOf(b[3]) + sg * b[4] * up;
    return { p: [x, y, z], u, side: y < -CR / 2 ? 1 : 0, over: through ? (b[3] ? PI * rise(u, 0.36, 0.84) : PI * (1 - rise(u, 0.36, 0.84))) : a[3] ? PI : 0, since: 9, next: 0, i, dir: [b[1] - a[1], b[2] - a[2]], through, dur: b[5], last: T - a[0] };
  }
  // The ride. Everything the robot's foot does is one of these.
  const ON = 51.6, OFFT = 120.6, LEAD0 = [2, 16], RIDE = (() => { const o = [[ON, LEAD0[0], LEAD0[1], 0, 0, 1, 0]], put = (...a) => o.push(a);
    put(53.5, 120, 90, 0, 90, 0.8, 78); put(54.6, -125, 200, 0, 120, 0.8, 84); put(55.8, 118, 446, 0, 130, 0.9, 118); put(57.1, -20, 130, 0, 150, 1, 196);
    put(59.6, -10, -170, 1, 560, 2.4, 84); put(60.8, 130, -60, 1, 130, 0.9, 88); put(62, -140, -230, 1, 130, 0.9, 84); put(63.2, 100, -380, 1, 130, 0.9, 80); put(64.5, 10, -90, 1, 150, 1, 196);
    put(67, 150, 330, 0, 560, 2.4, 70); [[-100, 560], [110, 800], [-80, 1040], [100, 1240], [-110, 1130], [70, 1290], [-60, 1060], [90, 880], [-70, 690], [60, 500]].forEach(([x, z], i) => put(68.2 + i * 1.15, x, z, 0, 130 + 30 * (i % 3), 0.9, 60)); put(79.9, -130, 300, 0, 130, 0.9, 80); put(81.2, 40, 250, 0, 150, 1, 196);
    put(83.7, -40, -160, 1, 560, 2.4, 84); put(84.9, 130, -300, 1, 140, 0.9, 80); put(86.2, 20, -170, 1, 160, 1, 190); put(88.6, -150, -40, 0, 560, 2.3, 180); put(90.2, 130, 100, 1, 330, 1.5, 180); put(92.6, -40, 330, 0, 560, 2.3, 100);
    let t = 93.4, n = 17; for (let i = 0; i < n; i++) { const u = i / (n - 1), d = lerp(0.86, 0.5, u), a = 1.2 + i * 2.05, r = lerp(300, 150, u); t += d; put(t, cos(a) * r, 40 + sin(a) * r * 0.9, 0, lerp(110, 60, u), d * 0.86, i > n - 3 ? 96 : 104); } put(t + 1.5, 38, 104, 0, 190, 1.2, 0); return o; })();
  const LANDED = RIDE[RIDE.length - 1][0];
  // Its mate jumps along a moment later, beside it, through the same big prints.
  const MATE = (() => { const o = [[52.4, -118, -30, 0, 0, 1, 0]]; RIDE.slice(1).forEach((q, i) => { const big = q[6] > 170, a = i * 2.1, r = big ? 74 : 112; o.push([q[0] + 0.24, q[1] + cos(a) * r, q[2] + sin(a) * r, q[3], q[4] * 0.8, q[5] * 0.92, i === RIDE.length - 2 ? 0 : big ? 0 : 44]); }); const l = o[o.length - 1]; l[1] = -118; l[2] = 60; return o; })();

  // ---- What the two do before and after the ride. [lands, x, z, 0, height, air, print] ----
  const FIRST1 = 22.7, HOLE1 = [-160, -305];
  const WILD_L = [[0, CAB[0] + 13, CAB[2] - 8, 0, 0, 1, 0], [16.75, -286, -540, 0, 46, 0.72, 0], [18.2, -128, -470, 0, 74, 0.8, 0], [19.3, HOLE1[0] + 34, HOLE1[1] + 8, 0, 60, 0.72, 0], [21.2, HOLE1[0] + 78, HOLE1[1] + 6, 0, 34, 0.4, 0], [FIRST1, HOLE1[0] + 8, HOLE1[1], 0, 104, 0.92, 0], [23.7, HOLE1[0] + 118, HOLE1[1] + 34, 0, 40, 0.62, 0], [46.4, -70, -150, 0, 46, 0.7, 0], [48.4, 20, -28, 0, 40, 0.7, 0], [50.7, LEAD0[0], LEAD0[1], 0, 12, 0.4, 0]];
  const WILD_R = [[0, CAB[0] - 13, CAB[2] - 4, 0, 0, 1, 0], [17.1, -336, -520, 0, 40, 0.7, 0], [18.75, -196, -500, 0, 70, 0.8, 0], [19.75, HOLE1[0] - 34, HOLE1[1] - 12, 0, 54, 0.7, 0], [21.35, HOLE1[0] + 122, HOLE1[1] - 30, 0, 60, 0.6, 0], [47, -150, -170, 0, 46, 0.7, 0], [49, -118, -30, 0, 40, 0.7, 0]];
  // After: the lead lets go, they stand off, come closer, and choose.
  const SEAT = [0, 60], SITF = { L: null, R: null }, CLICK_R = 135.8, CLICK_L = 138;
  const TAME_L = [[LANDED, 38, 104, 0, 0, 1, 0], [121.4, 150, -40, 0, 70, 0.7, 0], [122.7, 176, -250, 0, 60, 0.8, 0], [130.2, 156, -140, 0, 36, 0.5, 0], [132.2, 118, -30, 0, 30, 0.45, 0]], TAME_R = [[LANDED + 0.24, -118, 60, 0, 0, 1, 0], [121.9, -170, -110, 0, 60, 0.7, 0], [123.1, -168, -266, 0, 60, 0.8, 0], [130.9, -150, -150, 0, 36, 0.5, 0], [132.7, -116, -36, 0, 30, 0.45, 0]];

  // ---- Prints: every stamp that broke through. They shut again while the crust turns over. ----
  const HOLES = (() => { const o = [{ x: HOLE1[0], z: HOLE1[1], r: 66, a: 0.35, t: FIRST1 }]; for (const L of [RIDE, MATE]) L.forEach((q, i) => { if (q[6]) { const n = L[i + 1] || q, k = q[6]; o.push({ x: q[1], z: q[2], r: k, a: atan2(n[1] - q[1], n[2] - q[2]) * -1, t: q[0], side: q[3] }); } }); return o; })();
  const TURN = 109.4, shutAt = (x, z) => TURN + 0.6 + hypot(x, z - 60) / 95; for (const h of HOLES) h.shut = shutAt(h.x, h.z);
  const KICK = 152.4, LASTP = { x: -442, z: -60, r: 26, a: PI / 2, t: KICK, calm: false }; HOLES.push(LASTP);

  // ---- The crust: plates that turn over like coins, about every second one. ----
  const CATCH = LANDED - 1.5; // the first one comes up under the robot and catches it
  const PLATES = (() => { const xs = [-420, -250, -84, 84, 250, 420], zs = list(11, i => -590 + i * 156), at = (i, j) => [xs[i] + (i % 5 ? 30 * (noise(i * 7 + j * 3) - 0.5) : 0), zs[j] + 34 * (noise(i * 3 + j * 11) - 0.5)], o = [];
    for (let j = 0; j < 10; j++) for (let i = 0; i < 5; i++) { const q = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)], x = q.reduce((s, p) => s + p[0] / 4, 0), z = q.reduce((s, p) => s + p[1] / 4, 0); if ((i + j) % 2 && !(i === 2 && j === 3) || (j === 1 && i < 2)) continue; o.push({ q, x, z, t: i === 2 && j === 4 ? CATCH : i === 2 && j === 3 ? CATCH + 0.3 : shutAt(x, z), n: o.length, pave: i === 0 || i === 4, big: (i === 0 || i === 4) && j > (i ? 1 : 3) && noise(i * 5 + j * 9) > 0.3, tree: noise(i * 3 + j * 5) > 0.45 && (j > 5 || i === 4 && j < 2) }); } return o; })();
  const TARM = mats.matte('#767a83'), PAVEM = mats.matte('#d0c8b9'), MOSSM = mats.matte('#6f9a4c'), EARTH = mats.matte('#7a6448');
  const plateM = lazy(() => PLATES.map(p => { const v = p.q.map(([x, z]) => [x - p.x, z - p.z]), up = v.map(([x, z]) => [x, CR / 2, z]), dn = v.map(([x, z]) => [x, -CR / 2, z]); return facet({ V: [...up, ...dn], F: [{ v: [0, 1, 2, 3], m: p.pave ? PAVEM : TARM }, { v: [7, 6, 5, 4], m: MOSSM }, ...list(4, i => ({ v: [i, i + 4, (i + 1) % 4 + 4, (i + 1) % 4], m: EARTH }))] }); }));
  const turnOf = (p, T) => { const u = unit((T - p.t) / 1.7), e = u < 1 ? u * u * (3 - 2 * u) : 1, wob = u >= 1 ? 0.05 * Math.exp(-(T - p.t - 1.7) * 3) * sin((T - p.t - 1.7) * 14) : 0; return { u, a: PI * e + wob, lift: 36 * sin(PI * u) }; };
  const crownPic = lazy(() => [0, 1].map(day => texture(420, 230, (g, w, h) => { const n = 13; for (let j = 0; j < n; j++) { const u = (j + 0.5) / n * 2 - 1, hue = day ? ['#5fae3e', '#3f8f38', '#86c552'][j % 3] : ['#4a7a48', '#32603f', '#6a9a52'][j % 3], L = w * 0.47 * (0.75 + 0.25 * noise(j)), at = s => [w / 2 + u * L * s * (1.02 - 0.1 * s), h * 0.62 - (1 - abs(u) ** 1.5) * h * 0.52 * sin(s * 1.9) - 26 * s + 0.45 * h * s * s * (0.5 + abs(u))]; g.strokeStyle = deep(hue, 0.3); g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= 12; i++) { const p = at(i / 12); i ? g.lineTo(...p) : g.moveTo(...p); } g.stroke(); for (let i = 1; i <= 16; i++) { const s = i / 16, p = at(s), q = at(min(1, s + 0.02)), an = atan2(q[1] - p[1], q[0] - p[0]), l = 30 * sin(PI * (0.12 + 0.82 * s)); for (const d of sides) { const a = an + d * 1.15; g.fillStyle = d > 0 ? hue : light(hue, 0.18); g.beginPath(); g.moveTo(p[0], p[1]); g.quadraticCurveTo(p[0] + cos(a - 0.3) * l * 0.6, p[1] + sin(a - 0.3) * l * 0.6, p[0] + cos(a) * l, p[1] + sin(a) * l); g.quadraticCurveTo(p[0] + cos(a + 0.4) * l * 0.5, p[1] + sin(a + 0.4) * l * 0.5, p[0], p[1]); g.fill(); } } } })));
  // A tree fern, standing on at along the axis up (it swings with its plate).
  function fernTree(items, c, P, B, T, at, up, k, seed, day = 1) { if (k <= 0.02) return; const h = (190 + 90 * noise(seed)) * k, top = add(at, up, h), v = P.view(mid(at, top, 0.5)); if (v[2] < 30 || abs(v[0]) > v[2] * seen.x1 / P.f + 200) return; const ax = norm(cross([0, 1, 0.001], up)), an = Math.acos(clamp(up[1], -1, 1)); items.push({ d: v[2], draw: () => { paint(faces(c, P, treeM(), { at, R: an > 0.01 ? axisR(ax, an) : turn(0, seed, 0), scale: h / 212 }, B)); const p = P.proj(top), q = P.proj(add(top, up, 10)); if (!p || !q || up[1] < -0.3) return; const s = 1.15 * h * P.f / p[2]; c.save(); c.translate(p[0], p[1]); c.rotate(atan2(q[0] - p[0], p[1] - q[1]) + 0.03 * sin(T * 1.1 + seed)); c.drawImage(crownPic()[day], -s / 2, -s * 0.34, s, s * 0.55); c.restore(); } }); }
  // Giant trees of the other Earth swing up behind the roofs.
  const GIANTS = [[-860, 700, 112.4], [880, 1050, 113.6], [-900, 1500, 114.6], [850, 260, 115.4], [-880, 60, 116.2], [900, 1900, 113]];

  // ---- The robot, whatever holds it. ----
  const SITP = { root: [0, 0, 0], hips: [-0.05, 0, 0], chest: [0.16, 0, 0], head: [0.1, 0, 0], armL: [-0.35, 0, 0.3], armR: [-0.35, 0, -0.3], foreL: [0.2, 0, 0], foreR: [0.2, 0, 0], legL: [2.12, 0, 0.1], legR: [2.12, 0, -0.1], shinL: [-2.02, 0, 0], shinR: [-2.02, 0, 0], footL: [-0.1, 0, 0], footR: [-0.1, 0, 0], lift: 0 };
  const STANDP = { armL: [0.05, 0, 0.1], armR: [0.05, 0, -0.1], foreL: [0.2, 0, 0], foreR: [0.2, 0, 0], legL: [0, 0, 0.05], legR: [0, 0, -0.05], footL: [0, 0, -0.05], footR: [0, 0, 0.05] };
  const breatheR = (p, T, k = 1) => ({ ...p, chest: add(p.chest || [0, 0, 0], [0.02 * k * sin(T * 1.5), 0, 0]), head: add(p.head || [0, 0, 0], [-0.015 * k * sin(T * 1.5 - 0.5), 0, 0]) });
  const mulPose = (p, k) => { const o = {}; for (const b in p) o[b] = Array.isArray(p[b]) ? p[b].map(v => v * k) : p[b] * k; return o; };
  function sitJ(T, seat = 0) { // it sits with its feet to us; hips on the ground
    const tired = 1 - rise(T, 126, 130), heave = 0.06 * tired * sin(T * 4.4), away1 = hold(T, 129.4, 130.2, 134.6, 135.4), sees = rise(T, 136, 136.6), startle = hold(T, 135.8, 135.95, 136.2, 137) + 0.6 * hold(T, 138, 138.1, 138.4, 139);
    const p = { ...SITP, chest: [0.2 * tired + heave - 0.14 * startle, 0.05 * sin(T * 0.8), 0], head: [0.3 * tired - heave - 0.05 + 0.22 * sees * (1 - tired) , 0.95 * away1 + 0.25 * hold(T, 126, 126.8, 128.4, 129.2), 0.1 * away1], armR: add(SITP.armR, [0.1 * heave, 0, -0.3 * startle]), armL: add(SITP.armL, [0.1 * heave, 0, 0.3 * startle]) }, scr = hold(T, 131, 131.5, 133.4, 134); p.armR = mid(p.armR, [2.5, 0, 0.25], scr); p.foreR = mid(p.foreR, [1.9 + 0.12 * sin(T * 11), 0, 0], scr);
    const J = rigR().solve({ x: SEAT[0], z: SEAT[1], yaw: 0 }, p), h = J.hips.at[1]; return shift(J, [0, 60 - h, 0]);
  }
  // On the ride the foot is what is held and the rest comes after it.
  function rideJ(T, seatO) {
    const H = hopper(RIDE, T), v = [H.p, hopper(RIDE, T - 0.12).p, hopper(RIDE, T - 0.3).p], vel = sub(v[0], v[1]), lag = mul3(sub(v[1], v[2]), 1 / 150), first = rise(T, 52.7, 53.2), end = rise(T, LANDED + 0.3, LANDED + 1.4), k = first * (1 - end), air = H.u ? sin(PI * H.u) : 0, land = H.i ? min(1, H.last / 0.09) * Math.exp(-H.last * 4.6) : 0, crouch = H.u ? max(0, 1 - H.u * H.dur / 0.16) : unit(1 - H.next / 0.25), w = T * 4.3, sq = (land + 0.7 * crouch * (1 - land)) * k;
    const yaw0 = PI + 0.0, spin = H.i ? RIDE.slice(1, H.i + 1).reduce((s, q, i) => s + 0.9 * (i % 2 ? 1 : -1), 0) * 0.5 : 0, spinN = spin + (H.u ? (0.45 * (H.i % 2 ? 1 : -1)) * rise(H.u, 0, 1) : 0), yaw = lerp(PI + spinN * first, PI * (T > 104 ? 2 : 1), rise(T, LANDED - 1.2, LANDED - 0.1));
    const wild = { root: [0, 0, 0], hips: [0.16 * air, 0.1 * sin(w * 0.7), 0.1 * sin(w * 0.9)], chest: [-0.34 * air + 0.5 * sq + 0.1 * sin(w), 0.2 * sin(w * 0.8), clamp(-lag[0] * 0.5, -0.4, 0.4)], head: [0.36 * air - 0.35 * sq + 0.12 * sin(w - 0.8), 0.25 * sin(w * 0.8 - 0.7), 0.14 * sin(w - 0.6)], armR: [0.35 * sin(w * 0.9), 0, -2.35 - 0.45 * air + 0.5 * sin(w * 1.1)], foreR: [0.35 + 0.4 * sin(w * 1.1 - 0.7), 0, 0], armL: [0.9 * sin(w * 0.8 + 1), 0, 1.15 + 0.6 * air + 0.3 * sin(w * 1.3)], foreL: [0.7 + 0.4 * sin(w * 1.3 - 0.8), 0, 0], legL: [0.25 * sq + 0.12, 0, 0.1], shinL: [-0.62 * sq - 0.1, 0, 0], footL: [0.3 * sq, 0, 0], legR: [0.5 + 0.55 * sin(w * 0.75) + 0.3 * air, 0, -0.38 - 0.3 * air], shinR: [-0.75 - 0.45 * sin(w * 0.75 - 0.6), 0, 0], footR: [0.3 * sin(w * 0.75 - 1), 0, 0] };
    const mount = holdFoot(T), p = blendP(blendP(mount, wild, first), { ...STANDP, chest: [0.3 + 0.05 * sin(T * 4), 0, 0], head: [0.24, 0, 0], armL: [0.5, 0, 0.1], armR: [0.5, 0, -0.1], legL: [0.24, 0, 0.12], legR: [0.24, 0, -0.12], shinL: [-0.45, 0, 0], shinR: [-0.45, 0, 0], footL: [0.2, 0, 0], footR: [0.2, 0, 0] }, end);
    const J = rigR().solve({ yaw }, p), at = rigR().point(J, 'footL', HEELP), goal = add(H.p, [0, lerp(8, -8, H.over / PI) * k, 0]), O = H.over ? turn(H.over, 0, 0) : null, d = H.u && H.over > 0 && H.over < PI ? 0 : 0;
    for (const b in J) { const q = sub(J[b].at, at); J[b].at = add(goal, O ? app(O, q) : q); if (O) J[b].R = mul(O, J[b].R); } return Object.assign(J, { H, d });
  }
  const HEELP = [38, 0, 44];
  // Before: it steps in, looks over its shoulder, and lowers one heel as if the thing could be got round.
  function holdFoot(T) { const u = hold(T, 49.4, 50.6, 51.2, 51.6), tense = hold(T, 51.6, 51.7, 52.2, 52.8); return { ...STANDP, hips: [0, 0, 0.03 * u], chest: [0.05 + 0.1 * u - 0.12 * tense, -0.42, 0], head: [0.24, -0.75, 0.05], armL: [0.1, 0, 0.3 + 0.5 * u], armR: [0.1, 0, -0.3 - 0.5 * u - 0.3 * tense], foreL: [0.3, 0, 0], foreR: [0.3, 0, 0], legL: [-0.12 - 0.12 * u, 0, 0.05], shinL: [-0.1 - 0.6 * u, 0, 0], footL: [0.22 + 0.4 * u, 0, -0.05] }; }
  function enterJ(T) { // it comes from down the avenue: two big steps, then stands with its back to us
    const at = [40, 60], st = go(T, 43.2, 46.6), g = rise(T, 46, 47), ph = st * 1.5, w = rig.cycle('walk', ph + 0.25), p = blendP({ ...w, chest: [0.08, 0, 0], armL: [w.armL[0], 0, 0.16], armR: [w.armR[0], 0, -0.16], foreL: [0.4, 0, 0], foreR: [0.4, 0, 0] }, holdFoot(T), g), J = rigR().solve({ x: at[0], z: lerp(520, at[1], st), yaw: PI * rise(T, 46.2, 48) }, p), near1 = rise(T, 50.2, ON); return near1 > 0 ? shift(J, mul3(sub([LEAD0[0], 0, LEAD0[1]], rigR().point(J, 'footL', HEELP)), near1)) : J;
  }
  const WAITX = -350, WAITZ = -96;
  function endJ(T) { const k = bump(T, KICK - 0.7, KICK + 0.02), sway = 0.02 * sin(T * 0.8); return rigR().solve({ x: WAITX, z: WAITZ, yaw: -PI / 2 }, breatheR({ ...STANDP, head: [0.12, -0.25 + 0.12 * sin(T * 0.6), 0.03], chest: [0.02, 0.03 * sin(T * 0.5), sway], legL: [0.3 * k, 0, 0.05], shinL: [-0.5 * k, 0, 0], footL: [0.2 * k, 0, -0.05] }, T)); }
  function robotJ(T) {
    if (T < 43) return null; if (T < ON) return enterJ(T); if (T < OFFT + 0.4) return rideJ(T); if (T < 139.6) { const u = rise(T, OFFT + 0.4, 121.8); if (u >= 1) return sitJ(T); const A = rideJ(OFFT + 0.4), Bq = sitJ(T), J = {}; const drop = 1 - (1 - go(T, OFFT + 0.4, 121.8)) ** 0.5; for (const b in Bq) J[b] = { at: mid(A[b].at, Bq[b].at, lerp(u, drop, 0.3)), R: mixR(A[b].R, Bq[b].R, u), scale: 1 }; return J; }
    if (T < 145.6) { const u = rise(T, 139.6, 142.2), A = sitJ(139.6), hop = bump(T, 142.9, 143.5) * 46 + bump(T, 143.7, 144.5) * 90, sq = max(bump(T, 142.6, 143), bump(T, 143.4, 143.8), bump(T, 144.4, 144.9)), Bq = rigR().solve({ x: SEAT[0], z: SEAT[1], yaw: 0, y: hop }, breatheR({ ...STANDP, chest: [0.1 * sq, 0, 0], head: [T < 144 ? 0.35 : 0.1, 0.25 * sin(T * 2), 0], armL: [0.1, 0, 0.2 + 0.02 * hop], armR: [0.1, 0, -0.2 - 0.02 * hop], legL: [0.26 * sq, 0, 0.05], legR: [0.26 * sq, 0, -0.05], shinL: [-0.5 * sq, 0, 0], shinR: [-0.5 * sq, 0, 0], footL: [0.24 * sq, 0, -0.05], footR: [0.24 * sq, 0, 0.05] }, T)); if (u >= 1) return Bq; const J = {}; for (const b in Bq) J[b] = { at: add(mid(A[b].at, Bq[b].at, u), [0, 0, 40 * bump(u, 0, 1)]), R: mixR(A[b].R, Bq[b].R, u), scale: 1 }; return J; }
    return endJ(T);
  }

  // ---- The jets, moment by moment. ----
  const wag = (T, t, k = 1, f = 21, d = 5) => T > t ? k * Math.exp(-(T - t) * d) * sin((T - t) * f) : 0;
  const swing = (a, b) => ((b - a + PI * 7) % tau) - PI;
  function jetPath(L, T, o = {}) { // tilt into the jump, throw back before the landing, shake it off
    const H = hopper(L, T), a = L[H.i], z = L[H.i - 1], was = z ? dirYaw(a[1] - z[1], a[2] - z[2]) : dirYaw(...H.dir), yaw = o.yaw ?? (H.u ? dirYaw(...H.dir) : was + swing(was, dirYaw(...H.dir)) * rise(H.since, 0, min(0.4, max(0.05, H.since + H.next)))), ant = H.u ? 0 : unit(1 - H.next / 0.3), pitch = H.u ? (H.u < 0.22 ? lerp(0.32, -0.45, rise(H.u, 0, 0.22)) : H.u < 0.8 ? lerp(-0.45, 0.36, rise(H.u, 0.22, 0.8)) : lerp(0.36, 0, rise(H.u, 0.8, 1))) : 0.32 * ant ** 2, roll = wag(T, a[0], 0.14, 17), R0 = mul(turn(0, yaw, 0), turn(-pitch - wag(T, a[0], 0.2), 0, roll)), R1 = H.over ? mul(turn(H.over, 0, 0), R0) : R0;
    return { at: add(H.p, [0, (H.side ? -1 : 1) * 2 * ant, 0]), R: R1, H, ears: [H.u ? -0.5 - 0.3 * bump(H.u, 0, 1) - 0 : -0.5 * max(ant, H.since < 8 ? 1 - rise(H.since, 0, 0.2) : 0) + wag(T, a[0], 0.4, 15), 0.1], fire: H.u ? lerp(0.5, 1.1, rise(H.u, 0, 0.1)) * (1 - H.u) : ant * 0.5, eyes: { open: 1, wide: H.u ? 1.12 : 1 } };
  }
  const BANGS = [10.3, 11.5, 12.9, 13.7, 14.4, 15, 15.45], bang = T => { let k = 0; for (const [i, b] of BANGS.entries()) k += wag(T, b, 0.5 + 0.1 * i, 40, 7); return k; };
  // Which way to look and how: [from, look x, look y, open, wide, ears back, ears apart]
  const face4 = (T, keys) => { let i = 0; while (i < keys.length - 1 && T >= keys[i + 1][0]) i++; const a = keys[max(0, i - 1)], b = keys[i], u = rise(T, b[0], b[0] + 0.22); return b.slice(1).map((v, k) => lerp(a[k + 1], v, u)); };
  const MOOD_L = [[0, 0, 0, 0.9, 1, 0, 0], [16, 0, 0, 1, 1.2, -0.8, 0], [19.4, -1, 0.2, 1, 1.2, -0.7, 0.1], [20, 1, 0.2, 1, 1.2, -0.7, 0.1], [20.65, 0.2, -0.3, 1, 1.35, -1, 0.3], [21.5, 0, -0.4, 0.55, 1, -0.9, 0], [22.8, 0, -0.9, 1, 1.35, 0.3, 0.4], [26.4, 0.4, 0, 0.9, 1.1, 0.2, 0.3], [27.4, 0, -0.9, 1, 1.2, 0.3, 0.2], [45, 0, 0.9, 1, 1.35, 0.2, 0.5], [48.2, -0.5, 0.6, 0.55, 1, -0.6, 0.1], [50, 0, 0.9, 0.45, 1, -0.8, 0.1]], MOOD_R = MOOD_L.map((q, i) => [q[0] + 0.3, i % 3 === 0 ? -q[1] : q[1] * 0.6, ...q.slice(2)]);
  const CALM_L = [[120, 0, 0, 0.6, 1, -0.8, 0], [122.8, -0.7, 0.5, 0.55, 1, -0.6, 0.1], [125, -0.7, 0.5, 1, 1, -0.2, 0.2], [128.6, -1, 0.1, 1, 1.05, 0, 0.3], [129.6, 0, 0.4, 1, 1, 0.1, 0.2], [133, 0, 0.1, 1, 1.15, 0.4, 0.1], [134.2, -1, 0, 1, 1, 0.2, 0.2], [135, 0, 0, 0.75, 1, 0.2, 0], [136, -1, 0.2, 1, 1.3, 0.1, 0.4], [137, 0, 0.3, 0.8, 1, 0, 0.1]], CALM_R = CALM_L.map(q => [q[0] + 0.25, -q[1], ...q.slice(2)]);
  const asleepish = T => (T > 142.8 && T < 145 ? 1 : 0);
  // Both, in the city's coordinates. The one that holds the robot's heel is where the heel is.
  function jetsAt(T, J) {
    const out = [], mood = (j, M) => { const [x, y, o, w, e1, e2] = face4(T, M); j.eyes = { ...j.eyes, look: [x, y], open: min(o, blink(T, M === MOOD_L || M === CALM_L ? 0 : 2)), wide: w }; j.ears = [max(-1.1, (j.ears?.[0] || 0) + e1), e2]; return j; };
    const seat = (d, o = {}) => { const s = d > 0 ? 'footL' : 'footR', f = J[s]; return { at: rigR().point(J, s, [d * 38, 0, 44]), R: mul(f.R, turn(0, -d * 2.05, 0)), ears: [-0.25, -0.3], fire: 0, eyes: { open: 1 }, seat: true, ...o }; };
    const facing = (from, to) => dirYaw(to[0] - from[0], to[1] - from[1]);
    if (T < 16.02) { const b = bang(T); for (const [i, L] of [WILD_L, WILD_R].entries()) { const a = L[0], j = { at: [a[1], 9 + max(0, 5 * b * (i ? -1 : 1)), a[2] + 2], R: turn(0.06 * b, 0.12 * b, 0.1 * b * (i ? 1 : -1)), s: 0.94, ears: [-0.5, -0.1], eyes: {}, fire: 0.12 + 0.3 * abs(b) }; mood(j, i ? MOOD_R : MOOD_L); j.eyes.look = [0.9 * sin(T * 1.7 + i), 0.3 * sin(T * 1.3)]; out.push(j); } return out; }
    if (T < ON) { for (const [i, L] of [WILD_L, WILD_R].entries()) { const H = hopper(L, T), p = H.p, u = H.since < 9 ? rise(H.since, 0, 0.35) : 0, base = dirYaw(...(H.u ? H.dir : [L[H.i][1] - (L[H.i - 1] || L[0])[1], L[H.i][2] - (L[H.i - 1] || L[0])[2]])); let yaw = base; if (!H.u) for (const [t, q] of [[19.5, [p[0] + 60 * sin((T - 19.5) * 5) * (1 - rise(T, 20.4, 20.8)) + 20 * rise(T, 20.4, 20.8), p[2] - 200]], [22.75, HOLE1], [44.4, [40, 60]]]) if (T > t) yaw += u * rise(T, t, t + 0.4) * swing(yaw, facing([p[0], p[2]], q)); if (!H.u && H.next < 0.35 && H.next > 0) { const n1 = dirYaw(...H.dir), w = rise(0.35 - H.next, 0, 0.3); yaw += w * swing(yaw, n1); }
      const j = mood(jetPath(L, T, { yaw }), i ? MOOD_R : MOOD_L); if (!i && T > 21.7 && T < FIRST1) { const r = hold(T, 21.78, 22.15, 22.4, 22.7); j.R = mul(j.R, turn(0.75 * r, 0, 0)); j.fire = max(j.fire, 1.3 * r); } if (T > 23.9 && T < 44) j.R = mul(j.R, turn(-0.34 * hold(T, 24.4, 25.4, 31, 32), 0, 0)); if (T > 20.5 && T < 21.1) j.at = add(j.at, [0, 22 * bump(T, 20.55 + i * 0.05, 20.95 + i * 0.05), 0]); if (!i && T > 51.15 && J) { const s = seat(1), w = rise(T, 51.15, ON); j.at = mid(j.at, s.at, w); j.R = mixR(j.R, s.R, w); j.fire = max(j.fire, 0.35 * w); } out.push(j); } return out; }
    if (T < OFFT) { const H = J.H, j = seat(1, { H, fire: H.u ? lerp(1.35, 0.35, H.u) : 0.35 + unit(1 - H.next / 0.3), ears: [-0.25, -0.34] }), e = T < 52.4 ? [0, 0.7, 1, 1.4] : T > LANDED ? [0, -0.6, 1, 1.25] : [0.3 * sin(T * 5), 0.2, 0.5, 1.05]; j.eyes = { look: [e[0], e[1]], open: e[2], wide: e[3], slant: T > 52.4 && T < LANDED ? 0.35 : 0 }; out.push(j); const m = jetPath(MATE, T); m.eyes = { open: 1, wide: 1.15, look: [0.4 * sin(T * 3), 0.2], glad: T > 60 && T < 104 ? 1 : 0 }; m.fire *= 1.2; out.push(m); return out; }
    if (T < 145.6) { for (const [i, L] of [TAME_L, TAME_R].entries()) { const d = i ? -1 : 1, t1 = i ? CLICK_R : CLICK_L, t0 = t1 - 0.55, H = hopper(L, T), p = H.p, y0 = facing([p[0], p[2]], [d * 38 * rise(T, 129.4, 130.6), 4 * rise(T, 129.4, 130.6)]), j = mood(jetPath(L, T, { yaw: y0 }), i ? CALM_R : CALM_L);
      if (T > 129 && T < t0) j.R = mul(j.R, turn(-0.22 * hold(T, 132.9, 133.4, 134, 134.4), 0, 0.12 * sin(T * 2 + i) * hold(T, 132.9, 133.4, 134, 134.4))); if (T >= t0) { const u = go(T, t0, t1), s = seat(d), w = rise(u, 0.1, 0.95); if (u >= 1) { out.push({ ...s, clicked: T - t1, ears: [-0.25 + wag(T, t1, 0.4), -0.34], fire: T > 142.5 ? 0.9 * max(bump(T, 142.8, 143.5), bump(T, 143.6, 144.5)) : 0.1 * unit(1 - (T - t1)), eyes: { open: T < t1 + 1.6 ? 1 : 1, wide: 1.1, look: [0, 0], glad: T > t1 + 0.7 ? 1 : 0 } }); continue; } j.at = add(mid(p, s.at, w), [d * 16 * sin(PI * u), 74 * sin(PI * u), 0]); j.R = mixR(j.R, s.R, w); j.fire = 1.1 * bump(u, 0, 0.9); j.ears = [-0.4, 0.5 * bump(u, 0.3, 1)]; } out.push(j); } return out; }
    for (const d of [1, -1]) out.push(seat(d, { fire: d > 0 ? 0.8 * bump(T, KICK - 0.5, KICK + 0.1) : 0, eyes: { open: blink(T, d + 1), glad: T > KICK - 0.2 && T < KICK + 2 && d > 0 ? 1 : 0, look: [0.5 * sin(T * 0.8 + d), 0.1], wide: 1.05 } })); return out;
  }

  // ---- What falls from one Earth to the other. ----
  const LAMP0 = [-262, 5, -236], LFALL = 31.4;
  function lampAt(T) { const k = go(T, LFALL, 33), a = 1.9 * k * k, slide = rise(T, 32.7, 33.8), b = add([LAMP0[0], 5, LAMP0[2]], [0, 0, 0]), dir = norm([HOLE1[0] - LAMP0[0], 0, HOLE1[1] - LAMP0[2]]), ax = norm(cross([0, 1, 0], dir)), ang = T < 32.7 ? a : lerp(1.9 * go(32.7, LFALL, 33) ** 2, PI, slide), shake = 0.03 * hold(T, 30, 30.6, 31.2, 31.5) * sin(T * 30);
    if (T < 32.7) return { at: b, R: axisR(ax, ang + shake) }; const y = T < 33.8 ? lerp(5, 262, rise(T, 32.7, 33.7)) - (T > 33.5 ? 0 : 0) : 0; const f = T - 33.8, x = lerp(b[0], HOLE1[0], slide), z = lerp(b[2], HOLE1[1], slide); if (f < 0) return { at: [x, y, z], R: axisR(ax, ang) };
    const yy = f < 1.05 ? 262 - 380 * f * f : -10 - 110 * Math.exp(-(f - 1.05) * 1.7) * sin((f - 1.05) * 5.2) - 147 * Math.exp(-(f - 1.05) * 3.4); return { at: [HOLE1[0], yy, HOLE1[1]], R: mul(axisR(ax, PI), turn(0.07 * Math.exp(-max(0, f - 1) * 1.1) * sin(f * 6), 0, 0.09 * Math.exp(-max(0, f - 1) * 1) * sin(f * 5))) };
  }
  const lampLit = T => 0.4 * bump(T, 37.2, 37.6) + rise(T, 37.7, 38.5);
  const BUS0 = [118, 0, 630], BSLIP = 65.3;
  function busAt(T) { // front (-z) over the edge of a print at z = 446; then nose down, through, and onto its wheels
    const teeter = T > 55.8 ? rise(T, 55.8, 56.3) * (0.16 + 0.05 * sin((T - 56) * 2.6)) : 0; if (T < BSLIP) return { at: [BUS0[0], teeter * -10, BUS0[2]], R: turn(teeter, 0, 0) };
    const f = T - BSLIP, down = rise(f, 0, 0.9), z = lerp(BUS0[2], 446, down), p1 = lerp(0.2, PI / 2, down), y = -60 * down - 330 * max(0, f - 0.4) ** 2; if (f < 1.5) return { at: add([BUS0[0], 0, z], [0, y + 150 * down - (f > 0.9 ? 0 : 0), 0]), R: turn(p1, 0, 0) };
    const y1 = -210 - 330 * 0; const g = f - 1.5, top = -60 + 150 - 330 * 1.21, hang = 1 - (1 - go(g, 0, 0.9)) ** 2, tip = go(g, 0.7, 1.75), a = PI / 2 + PI / 2 * tip * tip, Y = lerp(top, -CR - 150, hang), hit = g > 1.75 ? 9 * abs(wag(g, 1.75, 1, 12, 3)) : 0; const at = [BUS0[0], lerp(Y, -CR, tip * tip) - hit, lerp(446, 446 - 150, tip)]; return { at, R: turn(a, 0, 0.02 * wag(g, 1.75, 2, 14, 3)) };
  }

  // ---- Who stands where. ----
  const CROWD = [['kid', -284, -352, 0], ['mum', -300, -334, 1], ['clerk', -286, -300, 2], ['oldie', -292, -272, 0], ['girl', -322, -312, 1], ['cook', -330, -270, 2]], RIM = [[-238, -330], [-250, -344], [-246, -292], [-262, -262], [-262, -314], [-276, -286]];
  const FANS = [['girl', -300, 60], ['clerk', -318, 130], ['cook', -296, 210], ['mum', 302, 20], ['oldie', 318, 110], ['clerk', 300, 180], ['kid', 288, 60], ['kid', -286, 100], ['girl', 312, 260], ['oldie', -310, 290]];
  const CHEER = { armL: [0.2, 0, 2.5], armR: [0.2, 0, -2.5], foreL: [0.4, 0, 0], foreR: [0.4, 0, 0], head: [-0.3, 0, 0] };
  function crowd(add1, T) {
    if (T < 52) CROWD.forEach(([who, x, z, w], i) => { const d = i * 0.08, near = hold(T, 16.2 + d, 16.45 + d, 18.6, 19.4) + hold(T, 22.72 + d, 22.86 + d, 24, 24.8), walk = rise(T, 25 + i * 0.22, 26.8 + i * 0.22), back = rise(T, 30.6 + d, 31.5 + d), go1 = walk * (1 - back * 0.9), bend = hold(T, 26.6 + i * 0.2, 27.4 + i * 0.2, 30.2, 30.8 + d), X1 = lerp(x, RIM[i][0], go1), Z1 = lerp(z, RIM[i][1], go1), stepping = max(bump(walk, 0.02, 0.98), bump(back, 0.02, 0.98)), box1 = T > 10 && T < 16 ? 1 : 0, toHole = rise(T, 24.6, 25.2), boot = rise(T, 44.4, 45);
      let p = alive(WAIT[w], T, i); p = blendP(p, rig.cycle('walk', T * 1.7 + i * 0.3), stepping); if (who === 'kid' && box1) p = blendP(p, { ...p, head: [0.1, 0.9, 0] }, hold(T, 10.6, 11, 14, 15)); p = blendP(p, SHY, unit(near)); p = blendP(p, alive(PEER, T, i), bend); const pt = who === 'kid' ? hold(T, 29.4, 29.8, 30.8, 31.2) : 0; if (pt) p = blendP(p, { ...p, ...POINT, head: [0, 0, 0] }, pt); if (boot) p = blendP(p, { ...p, head: [-0.75, 0.2, 0], chest: [-0.18, 0, 0] }, boot);
      const yh = dirYaw(HOLE1[0] - X1, HOLE1[1] - Z1), jy = lerp(-PI / 2, yh, toHole), y2 = lerp(jy, -2.4, boot); add1({ who, x: X1, z: Z1, y: X1 < -RW - 2 ? 5 : lerp(5, 0, unit((X1 + RW + 2) / 8)), yaw: y2 - (who === 'kid' && box1 ? -0.9 * hold(T, 10.4, 11, 14, 15) : 0), pose: p, mouth: max(near, 0.7 * bend, pt, boot * 0.8) * (who === 'cook' || who === 'kid' || near > 0.2 ? 1 : 0.6) }, i); });
    if (T > 43 && T < 121) FANS.forEach(([who, x, z], i) => { const H = hopper(RIDE, T), look = dirYaw(H.p[0] - x, H.p[2] - z), hit = H.since < 9 ? unit(1 - H.since / 0.7) : 0, wild1 = T > 53, jump = wild1 ? abs(sin((T + i * 0.37) * 5.2)) * (0.35 + 0.65 * (i % 3 === 0)) : 0; let p = alive(WAIT[i % 3], T, i + 7); if (wild1 && T < LANDED) p = blendP(p, i % 3 === 1 ? SHY : { ...p, ...CHEER, foreL: [0.4 + 0.3 * sin(T * 9 + i), 0, 0], foreR: [0.4 - 0.3 * sin(T * 9 + i), 0, 0] }, i % 3 === 1 ? 0.3 + 0.7 * hit : 0.55 + 0.45 * sin(T * 1.1 + i) ** 2); add1({ who, x, z, y: 5 + 7 * jump * (i % 3 === 1 ? 0.2 : 1), yaw: look, pose: p, mouth: wild1 ? 1 : 0.5 }, i + 10); });
    // the subway: people wait for whoever is coming up to come up first
    if (T > 71 && T < 81) [['kid', TUBE[0] - 66, TUBE[1] - 128, 0], ['mum', TUBE[0] - 96, TUBE[1] - 108, 1], ['clerk', TUBE[0] + 52, TUBE[1] - 150, 2], ['oldie', TUBE[0] + 70, TUBE[1] - 118, 0]].forEach(([who, x, z, w], i) => { const shy = hold(T, 72.7 + i * 0.1, 73 + i * 0.1, 74, 74.8), give = who === 'kid' ? hold(T, 75, 75.5, 77.2, 77.7) : 0, bow = who === 'clerk' ? hold(T, 74.8, 75.2, 75.7, 76.2) : 0; let p = blendP(alive({ ...WAIT[w], head: [-0.45, 0, 0] }, T, i), SHY, shy); if (give) p = blendP(p, { ...p, armR: [2.2, 0, 0.1], foreR: [0.2, 0, 0], head: [-0.6, 0, 0], legL: [0, 0, 0.02], legR: [0, 0, -0.02] }, give); if (bow) p = blendP(p, { ...p, chest: [0.8, 0, 0], head: [0.2, 0, 0] }, bow); if (T > 77.2 && who === 'kid') p = blendP(p, { ...p, ...CHEER }, rise(T, 77.2, 77.6)); add1({ who, x, z, y: 5 + (who === 'kid' && T > 77.2 ? 8 * abs(sin(T * 6)) : 0), yaw: dirYaw(TUBE[0] - 10 - x, TUBE[1] - 90 - z), pose: p, mouth: max(shy, who === 'kid' ? 1 : 0.3), leaf: give > 0.5 && T < 76.5 }, i + 30); });
    // one place: they share the crossing
    if (T >= 121 && T < 145.6) { [['kid', -6, -446, 1.5], ['mum', 74, -404, 1.2], ['clerk', 262, -350, 1.2], ['cook', 292, -300, 1.3], ['girl', -282, -160, -1.3], ['oldie', 300, -120, 1.4]].forEach(([who, x, z, yaw], i) => { let p = alive(WAIT[i % 3], T, i + 3); const pat = who === 'kid' ? hold(T, 125, 125.8, 128.4, 129.2) : 0; if (pat) p = blendP(p, { ...PEER, armR: [1.0 + 0.16 * sin(T * 5), 0, 0], foreR: [0.4, 0, 0] }, pat); add1({ who, x, z, y: abs(x) > RW ? 5 : 0, yaw, pose: p, mouth: pat }, i + 40); }); }
    if (T >= 145.6) QUEUE.forEach(([who, x, z, w], i) => { const up = i === 0 ? hold(T, 147, 147.8, 149.6, 150.4) + hold(T, 155, 155.6, 160, 161) : 0; let p = alive(WAIT[w], T, i + 5); if (up) p = blendP(p, { ...p, head: [-0.7, 0.5, 0] }, up); add1({ who, x, z, y: 5, yaw: -PI / 2 + 0.1 * sin(i * 3), pose: p, mouth: up }, i + 60); });
  }
  const QUEUE = [['kid', -276, -262, 0], ['mum', -286, -286, 1], ['clerk', -280, -236, 2], ['oldie', -282, -206, 0], ['girl', -312, -224, 1], ['cook', -316, -262, 2]];
  // Its kind: [T from, to, ...]. All in the world they stand in.
  function wildlife(add1, T, W) {
    const L = longC(), H = hornC(), [C0, C1] = compC(), run = (C, seed, keys, o = {}) => { const p = route(keys)(T), q = route(keys)(T + 0.06), v = hypot(q[0] - p[0], q[1] - p[1]) / 0.06, k = unit(v / 110), yaw = v > 8 ? dirYaw(q[0] - p[0], q[1] - p[1]) : o.yaw ?? 0; add1(C, { at: [p[0], (o.y || 0) + (o.hop || 0), p[1]], yaw, scale: o.s || 1 }, compPose(T, { ph: T * 2.6 + seed, k, seed, ...o }), o); };
    if (W) { // Dino Earth, in its own coordinates
      if (T > 33.4 && T < 46) { const c1 = [HOLE1[0], -HOLE1[1]], k = lampLit(T); run(C0, 1, [[33, [c1[0] + 330, c1[1] + 260]], [38.8, [c1[0] + 300, c1[1] + 240]], [40.4, [c1[0] + 92, c1[1] - 34]], [47, [c1[0] + 80, c1[1] - 40]]], { yaw: 1.7, up: 0.7 + 0.3 * k, side: 0.1, tilt: 0.35 * hold(T, 41.6, 42, 43, 43.4) }); run(C1, 4, [[33, [c1[0] - 380, c1[1] + 200]], [40, [c1[0] - 330, c1[1] + 170]], [41.8, [c1[0] - 96, c1[1] - 20]], [47, [c1[0] - 92, c1[1] - 24]]], { yaw: -1.5, up: 0.9 }); add1(H, { at: [lerp(210, -6, rise(T, 39.4, 43)), 0, 420], yaw: 1.2 }, hornPose(T, { ph: T * 1.1, k: bump(rise(T, 39.4, 43), 0.03, 0.97), nod: 0.1, side: 0.3 }), {}); add1(L, { at: [-300, 0, 860], yaw: -0.9 }, longPose(T, { up: lerp(-0.1, 0.72, rise(T, 36.4, 40)), side: 0.5 * rise(T, 37, 40.6), seed: 2 }), {}); }
      if (T > 57 && T < 65.2) { add1(L, { at: [330, 0, 640], yaw: 2.3 }, longPose(T, { up: 0.8, side: 0.9 * sin(T * 0.8), jaw: 0.6 * hold(T, 59.8, 60.4, 61.6, 62.4), tip: 0.1, seed: 1 }), {}); add1(H, { at: [-330, 0, 420 + 30 * (T - 57)], yaw: PI - 0.3 }, hornPose(T, { ph: T * 1.9, k: 1 }), {}); run(C0, 2, [[57, [-60, 520]], [59.8, [-40, 420]], [61, [230, 330]], [63, [300, 120]], [66, [360, -100]]], { up: 0.8, jaw: 0.6 }); run(C1, 5, [[57, [90, 560]], [59.8, [120, 470]], [61.4, [-220, 380]], [66, [-420, 100]]], { up: 0.8, jaw: 0.6 }); }
      if (T >= 65.2 && T < 72.2) { const near1 = rise(T, 68.4, 70.6); add1(H, { at: [lerp(-250, 6, near1), 0, lerp(-420, -500, near1)], yaw: lerp(-1.9, -1.35, near1) }, hornPose(T, { ph: T * 1.7, k: bump(near1, 0.02, 0.98), nod: 0.15 - 0.45 * hold(T, 70.9, 71.1, 71.5, 72), side: -0.3 }), {}); const jp = bump(T, 69.6, 70.4), on = rise(T, 69.6, 70.4); run(C0, 3, [[65, [330, -420]], [68.2, [300, -430]], [69.6, [206, -420]], [70.4, [128, -430]], [73, [120, -370]]], { y: lerp(0, 112, on), hop: 60 * jp, up: 0.8, yaw: 0.4 }); run(C1, 6, [[65, [-300, -300]], [68.6, [-280, -320]], [70.4, [-50, -390]], [73, [-44, -400]]], { yaw: -1.2, up: 0.8, tilt: 0.3 * hold(T, 70.8, 71.2, 72, 73) }); }
      if (T >= 81 && T < 88.6) { add1(H, { at: [118, 116, -330], yaw: 0.5 }, hornPose(T, { sleep: 1, nod: -0.2 + 0.05 * sin(T), side: 0.4 }), { eyes: 1 }); run(C0, 3, [[80, [30, -420]], [88, [32, -424]]], { yaw: 0.7, up: 0.9 }); run(C1, 6, [[80, [202, -470]], [88, [200, -466]]], { yaw: -0.4, up: 0.9 }); add1(L, { at: [-350, 0, 720], yaw: -2.4 }, longPose(T, { up: 0.8, side: -0.7 * sin(T * 0.9), jaw: 0.4, seed: 4 }), {}); }
      return;
    }
    if (T > 31 && T < 46) { }
    if (T > 71 && T < 81) { // the long-neck comes up out of the subway
      const up = rise(T, 72.2, 74), tk = hold(T, 75.4, 76.3, 76.7, 77.8), chew = T > 76.6 ? 0.4 * abs(sin((T - 76.6) * 6)) : 0.7 * tk; const p = longPose(T, { up: 0.92 - 0.1 * tk, side: -0.5 * sin((T - 73) * 1.3) * (1 - tk) + 0.25 * tk, curl: 0.62 * tk, tip: 0.1, jaw: chew, seed: 3 }); add1(L, { at: [TUBE[0], lerp(-760, -235, up), TUBE[1] + 78], yaw: 0, scale: 0.86, free: true }, p, { cut: 6, bias: -40 }); }
    if (T > 60 && T < 109) { const t = T; run(C0, 1, [[60, [-300, 420]], [79, [-270, 420]], [82, [-330, 200]], [87, [-300, 20]], [89.4, [-330, 180]], [96, [-300, 60]], [110, [-330, 300]]], { up: 0.8, y: 5 }); run(C1, 2, [[60, [290, 700]], [71, [274, 400]], [80, [270, 330]], [83, [320, 180]], [88, [300, -20]], [91, [330, 40]], [110, [310, 250]]], { up: 0.8, y: 5 }); if (T > 78) add1(H, { at: [330, 5, lerp(520, 300, unit((T - 79) / 14))], yaw: 0.1 }, hornPose(T, { ph: T * 1.3, k: T < 93 ? 0.8 : 0, seed: 2 }), {}); }
    if (T >= 113 && T < 145.6) { const pt = hold(T, 124.6, 125.4, 128.6, 129.6); add1(H, { at: [-130, 0, -470], yaw: -1.85 }, hornPose(T, { nod: 0.1 + 0.25 * pt, seed: 1, side: 0.2 * pt, tilt: 0.15 * pt }), { glad: pt > 0.6 ? 1 : 0 }); add1(L, { at: [215, 0, 560], yaw: 0.35 }, longPose(T, { up: 0.75, side: 0.6 * sin(T * 0.45), seed: 2, tip: 0.12 }), {}); run(C0, 1, [[112, [60, 700]], [122, [250, -120]], [125.6, [150, -300]], [127.4, [62, -470]], [133, [58, -474]], [136, [-150, -330]], [146, [-154, -330]]], { yaw: 1.2, up: 0.8 }); run(C1, 3, [[112, [-60, 600]], [123, [-300, -60]], [128, [-296, -300]], [132, [-240, -380]], [146, [-236, -390]]], { yaw: -0.7, up: 0.8, y: 0 }); }
    if (T >= 145.6) { add1(L, { at: [-440, 5, -372], yaw: -PI / 2 }, longPose(T, { up: 0.84, side: 0.35 * sin(T * 0.6) - 0.2 * hold(T, 147, 148, 150, 151), tip: -0.4, seed: 3 }), {}); add1(H, { at: [-292, 5, -330], yaw: -PI / 2 }, hornPose(T, { side: 0.4 * sin(T * 0.5), seed: 3 }), {}); run(C1, 5, [[145, [-262, -224]], [160, [-262, -224]]], { yaw: -PI / 2, y: 5, up: 0.8 }); }
  }
  // The last one: something small in a new print, with a cone on its head.
  const coneM = lazy(() => join(lathe([[8, 0], [8, 1.4], [5, 1.4], [3.4, 6], [0, 14]], LITE ? 7 : 10, mats.matte('#f0641e')), over(lathe([[4.3, 4.2], [3.2, 7.2]], LITE ? 7 : 10, mats.matte('#fff8ee')), 1)));
  // Ferns in the city, by the prints they came through; the first one is the one we watch.
  const CFERN = HOLES.slice(0, -1).flatMap((h, i) => list(h.t > 94 ? 0 : h.r > 150 ? 4 : h.r > 70 ? 2 : 0, j => { const a = i * 1.7 + j * tau / 5, r = h.r * 1.12; return { x: h.x + cos(a) * r, z: h.z + sin(a) * r, s: 34 + 34 * noise(i * 3 + j), k: i + j, t: h.t + 2 + 1.5 * noise(i + j * 5) }; })).map(f => ({ ...f, end: min(...HOLES.filter(h => h !== LASTP && hypot(h.x - f.x, h.z - f.z) < h.r * 1.04).map(h => h.t), 999) })).filter(f => f.end > f.t + 2), HEROF = { x: HOLE1[0] - 40, z: HOLE1[1] - 58, s: 74, t: 28.6 };

  // ---- The key: out of the page, into the lock on the signal box, one turn. ----
  const KS = 0.17, LOCKY = CAB[1] + CH + 1.4, KEYOUT = 14.9;
  function keyAt(T, P, from) {
    const u = rise(T, 0.7, 3.3), v = rise(T, 4.6, 6.6), turned = rise(T, 8, 9), tip = lerp(LOCKY + 26, LOCKY - 246 * KS, v), jig = bang(T) * 0.05, yaw = T < 4 ? 0.5 * sin(T * 0.7) : lerp(lerp(0.5 * sin(2.8), 1.25, rise(T, 4, 4.9)), -0.25, turned), off = T > KEYOUT + 1.1 ? T - KEYOUT - 1.1 : 0, a = [CAB[0], tip + 2 * sin(T * 1.7) * (1 - rise(T, 3.6, 4.6)), CAB[2]], R1 = mul(turn(0, yaw, 0), turn(jig, 0, jig)), k = { at: a, R: R1, s: KS, cut: max(0, (LOCKY - tip) / KS) };
    if (u >= 1 || !P) return k; const f = from || { x: 0, y: 0, w: 120 }, d = P.f * 240 * KS / f.w, F = norm([sin(P.yaw) * cos(P.pitch), sin(P.pitch), cos(P.yaw) * cos(P.pitch)]), X1 = [cos(P.yaw), 0, -sin(P.yaw)], U = cross(F, X1), c0 = add(add(add(P.pos, F, d), X1, f.x / P.f * d), U, -f.y / P.f * d), I3 = turn(0, P.yaw, 0);
    return { at: mid(add(c0, app(I3, [0, -272 * KS, 0])), a, u), R: mixR(I3, R1, u), s: KS, cut: 0 };
  }

  // ---- Everything in one world at one moment, seen by P. inner: through a print, from below. ----
  let S = null;
  const plan = T => { if (S?.T === T) return S; const J = robotJ(T); return S = { T, J, jets: jetsAt(T, J), holes: HOLES.filter(h => T > h.t && T < (h.shut + 1 || 999) || h === LASTP && T > h.t) }; };
  const straddles = (J, W) => { let lo = 1e9, hi = -1e9; for (const b in J) if (J[b].at) { lo = min(lo, J[b].at[1]); hi = max(hi, J[b].at[1]); } return [lo - 60, hi + 60]; };
  function world(c, P, W, T, inner, o = {}) {
    if (!inner && !W && P.pos[1] <= 0.4) { const s = seen; c.save(); c.rotate(PI); seen = { x0: -s.x1, y0: -s.y1, x1: -s.x0, y1: -s.y0, px: s.px }; try { world(c, overCam(P), 1, T, true, o); } finally { seen = s; c.restore(); } return; } // inside the crust: already the other sky
    const Q = plan(T), L = W ? woodL() : blendL(noonL(), mixL(), oneness(T)), B = beams(L, P.pos), items = [], CUT = inner ? -CR : 0, mixed = rise(T, 112, 119), low = P.pos[1] <= 0.4;
    if (W) woodSky(c, P, T); else noonSky(c, P, T);
    if (!inner && !low) { if (W) woodGround(c, P, T); else { noonGround(c, P, T); moss(c, P, T); } marks(c, P, W, T); prints(c, P, W, T, Q.holes, (c2, P2, W2) => world(c2, P2, W2, T, true)); if (!W) turnedPlates(c, P, T); shades(c, P, W, T, Q); }
    if (W) { if (lampLit(T) > 0 && T > 36) L.points = [{ at: [HOLE1[0], 235, -HOLE1[1]], col: '#ffc878', power: 0.9 * lampLit(T), reach: 260 }]; else L.points = []; trunks(items, c, P, beams(L, P.pos)); } else { giants(c, P, T, B, mixed); houses(c, P, T, B); }
    const BL = W ? beams(L, P.pos) : B;
    if (W) { shafts(items, c, P, T); mist(items, c, P, T); if (!inner) for (const f of FERNS) fern(items, c, P, T, f[0], f[1], f[2], f[3], false); if (!inner || P.f / max(80, abs(P.pos[1])) > 2) woodThings(items, c, P, BL, L, T, inner); }
    else cityThings(items, c, P, B, L, T, inner, mixed, o);
    if (!inner) { const some1 = min(1, 2.6 / max(1, Q.holes.length)); for (const h of Q.holes) breath(items, c, P, W, T, h, W ? some1 : min(1, some1 * 1.4)); }
    // the two that cross
    let body = null; if (Q.J) { const [lo, hi] = straddles(Q.J), a = W ? lo < -CR + 2 : hi > 0; if (a) { const J = W ? crossed(Q.J) : Q.J, part = lo < 0 && hi > -CR, mm = J.hips.at; body = robotFaces(c, P, BL, J, part || inner ? { cut: CUT } : {}); const all = body; items.push({ d: P.view(mm)[2] + 20, draw: () => paint(all) }); } }
    for (const j of Q.jets) { const y = j.at[1], in1 = W ? y < (inner ? -1 : -CR + 1) || y < 60 && y > -CR && y < 0 : y > -60 - CR && !(inner && y < -CR); if (in1) jet(items, c, P, BL, T, j, { crossed: !!W, into: j.seat ? body : null, cut: (W ? y > -CR - 1 : y < 0) || inner ? CUT : undefined, bias: T < 16.02 ? 4 : j.clicked !== undefined || T > ON && T < OFFT || T > 145.6 ? -6 : 0 }); }
    if (!inner) stamps(items, c, P, W, T);
    wildlife((C, pl, pose, k = {}) => { const J = beast(items, c, P, BL, C, pl, pose, { T, ...k }); return J; }, T, W);
    if (o.extra && !inner) o.extra(items, B); paint(items);
    if (!W && mixed > 0 && !inner) { const it = []; shafts(it, c, P, T, 0.8 * mixed); mist(it, c, P, T, 0.5 * mixed); paint(it); }
    if (o.after) o.after(B);
  }
  // Moss that has come through round the prints, and the ground under plates that have turned.
  function moss(c, P, T) { for (const [i, h] of HOLES.entries()) { if (h === LASTP || T < h.t + 1) continue; const g = rise(T, h.t + 1, h.t + 5), v = P.view([h.x, 0, h.z]); if (v[2] < -h.r) continue; flat(c, P, list(13, k => { const a = k / 13 * tau, r = h.r * (1.15 + 0.5 * noise(i * 3 + k) * g); return [h.x + cos(a) * r, 0.45, h.z + sin(a) * r]; }), rgba('#6f9a4c', 0.75 * g)); } }
  function turnedPlates(c, P, T) {
    if (T < CATCH) return; for (const p of PLATES) { const u = turnOf(p, T).u; if (u <= 0) continue; const v = P.view([p.x, 0, p.z]); if (v[2] < -130) continue; const y = p.pave ? 5.4 : 0.8, q = p.q.map(([x, z]) => [x, y, z]);
      if (u < 1) { flat(c, P, q, '#1f3228'); flat(c, P, q.map(k => mid(k, [p.x, y, p.z], 0.2)), '#355240'); continue; }
      flat(c, P, q.map(k => mid(k, [p.x, y, p.z], -0.025)), '#54492f'); flat(c, P, q, '#5f8a46'); for (let i = 0; i < 4; i++) { const a = noise(i * 3 + p.n) * tau, r = 46 * noise(i * 7 + p.n); flat(c, P, list(9, k => { const e = k / 9 * tau, w = 17 + 15 * noise(i + p.n * 3); return [p.x + cos(a) * r + w * 1.5 * cos(e), y + 0.1, p.z + sin(a) * r + w * sin(e)]; }), ['#4d7640', '#739c50', '#557f45', '#6a9650'][i]); } }
  }
  const platesUp = (items, c, P, B, T) => { if (T < CATCH) return; for (const p of PLATES) { const { u, a, lift } = turnOf(p, T); if (u <= 0) { const k = rise(T, p.t - 0.7, p.t); if (k > 0 && P.view([p.x, 0, p.z])[2] > -140) { paint(faces(c, P, plateM()[p.n], { at: [p.x, -CR / 2 + (p.pave ? 5 : 0), p.z] }, B, { alpha: k })); const y = p.pave ? 5.6 : 0.9; p.q.forEach((q, i) => { const r = p.q[(i + 1) % 4]; seg(c, P, [q[0], y, q[1]], [r[0], y, r[1]], rgba('#22242a', 0.85 * k), 2.5); }); } continue; } const v = P.view([p.x, 0, p.z]); if (v[2] < (p.big ? -1400 : -160)) continue; const R = axisR([1, 0, 0], a), at = [p.x, -CR / 2 + lift + (p.pave ? 5 : 0), p.z], y = p.pave ? 5 : 0; if (u < 1) items.push({ d: v[2] + 30, draw: () => { const J = { at, R, scale: 1 }, W = outOf(plateM()[p.n], J, y); if (W) paint(faces(c, P, W, W === plateM()[p.n] ? J : {}, B)); } });
    const dn = app(R, [0, -1, 0]), foot = add(at, dn, CR / 2); if (dn[1] < -0.12) continue; if (p.big) { const f0 = add(foot, app(R, [p.x < 0 ? -20 : 20, 0, 0])), an = Math.acos(clamp(dn[1], -1, 1)), RT = an > 0.01 ? axisR(norm(cross([0, 1, 0.0001], dn)), an) : turn(0, p.n, 0), vv = P.view(f0); items.push({ d: vv[2] + 20, draw: () => { const J = { at: f0, R: RT, scale: 0.56 }, Mt = trunkM()[p.n % 3], W = dn[1] < 0.12 ? outOf(Mt, J, 0) : Mt, show = unit((dn[1] + 0.02) / 0.22); if (W) paint(faces(c, P, W, W === Mt ? J : {}, B)); if (show > 0) for (const [dx, h, r, k] of [[-120, 900, 230, 0], [150, 960, 250, 1], [0, 1120, 300, 2]]) { const q = P.proj(add(add(f0, dn, h), [dx, 0, 0])); if (q && q[2] > 130) billow(c, CROWNB()[k], q[0], q[1], min(900, r * P.f / q[2]), 0.96 * show * unit((q[2] - 130) / 420), p.n + dx); } } }); } else if (p.tree) fernTree(items, c, P, B, T, add(foot, app(R, [(p.x < 0 ? -30 : 30), 0, 20])), dn, p.pave ? 1.25 : 0.95, p.n + 1); if (u >= 1 && !(abs(p.x) < 200 && p.z < 200) && !(T > 145 && p.x < -200 && p.z < 40)) for (let i = 0; i < 3; i++) fern(items, c, P, T, p.x + 96 * (noise(p.n * 3 + i) - 0.5), p.z + 100 * (noise(p.n * 7 + i) - 0.5), 34 + 34 * noise(i + p.n), i + p.n, true, rise(T, p.t + 1.7, p.t + 2.6), y); } };
  function giants(c, P, T, B, k) { if (T < 111) return; for (const [i, [x, z, t]] of GIANTS.entries()) { const u = go(T, t, t + 3.2), e = u * u * (3 - 2 * u); if (u <= 0) continue; const a = PI * (1 - e) + (u >= 1 ? 0.02 * Math.exp(-(T - t - 3.2) * 1.4) * sin((T - t - 3.2) * 5) : 0), up = [0, cos(a), -sin(a)], v = P.view([x, 600, z]); if (v[2] < 100 || abs(v[0]) > v[2] * seen.x1 / P.f + 700) continue; const seg1 = h => P.proj(add([x, 0, z], up, h)), A = seg1(0), M = seg1(700), E = seg1(1250), s = P.f / v[2]; if (!A || !M || !E) continue; c.save(); const nx = (E[1] - A[1]), ny = -(E[0] - A[0]), l = hypot(nx, ny) || 1, w = q => [nx / l * q * s, ny / l * q * s], a1 = w(74), a2 = w(44); poly(c, [[A[0] - a1[0], A[1] - a1[1]], [A[0] + a1[0], A[1] + a1[1]], [E[0] + a2[0], E[1] + a2[1]], [E[0] - a2[0], E[1] - a2[1]]], fade(c, A[0] - a1[0], A[1] - a1[1], A[0] + a1[0], A[1] + a1[1], '#a08468', '#7f6852', '#5c4a3e')); for (const [dx, h, r, n] of [[-190, 1130, 300, 0], [210, 1180, 310, 1], [0, 1330, 360, 2], [-40, 1060, 250, 1]]) { const q = P.proj(add(add([x, 0, z], up, h), [dx, 0, 0])); if (q) { c.save(); c.translate(q[0], q[1]); c.scale(1, 0.72); billow(c, CROWNB()[n], 0, 0, r * P.f / q[2], 1, i + dx); c.restore(); } } c.restore(); } }
  const CROWNB = lazy(() => list(3, k => puff(71 + k * 9, { hi: '#a4cc72', mid: '#5c9a52', lo: '#2c5f48', from: [-0.4, -0.9], size: LITE ? 160 : 224, lobes: 64 })));
  // Skid marks and scorched grit: every landing leaves some, prints or not.
  function marks(c, P, W, T) { for (const [L, n] of [[WILD_L, 0], [WILD_R, 1], [RIDE, 0], [MATE, 1]]) for (const q of L) if (q[4] && T > q[0] && T < q[0] + 9 && (q[3] === W || 0) && T < TURN) blot(c, P, q[1], W ? -q[2] : q[2], 17, 15, 0.3 * (1 - go(T, q[0] + 5, q[0] + 9)), '#1c1a1c', 0.5, 9); }
  function stamps(items, c, P, W, T) { for (const L of T < ON + 2.4 ? [WILD_L, WILD_R, RIDE, MATE] : T < OFFT ? [RIDE, MATE] : [TAME_L, TAME_R]) for (const q of L) if (q[4] && q[3] === W && T > q[0] && T < q[0] + 2.4) burst(items, c, P, T, q[0], [q[1], 0, W ? -q[2] : q[2]], q[6] > 150 ? 130 : q[6] > 60 ? (T > 93.6 ? 48 : 74) : q[6] ? 46 : 22, W, q[6] > 60 ? 46 : 16);
    if (T > FIRST1 && T < FIRST1 + 2.4) burst(items, c, P, T, FIRST1, W ? [HOLE1[0], 0, -HOLE1[1]] : [HOLE1[0], 0, HOLE1[1]], 66, W, 50); for (const h of [2, 3]) if (!W && h && T > 43 && T < 50) { const t = [44.35, 46.55][h - 2]; burst(items, c, P, T, t, [40 + 30 * (h ? 1 : -1), 0, h === 2 ? 330 : 80], 60, 0, 20); } if (!W && T > 121 && T < 125) burst(items, c, P, T, 121.65, [0, 0, 70], 110, 0, 40);
    if (!W && T > KICK && T < KICK + 2.4) burst(items, c, P, T, KICK, [LASTP.x, 0, LASTP.z], 20, 0, 18); if (W && T > BSLIP + 1.4) burst(items, c, P, T, BSLIP + 3.25, [118, 0, -300], 130, 1, 40); if (W && T > 34) burst(items, c, P, T, 34.1, [HOLE1[0], 0, -HOLE1[1]], 40, 1, 24); for (const t of [CLICK_R, CLICK_L]) if (T > t && T < t + 2.4) burst(items, c, P, T, t, [t === CLICK_R ? -40 : 40, 16, 10], 16, 0, 12); }
  // The sun is nearly overhead, so a shade is a small pool to one side.
  function shades(c, P, W, T, Q) { const a = W ? 0.3 : 0.26, one = (x, z, r, h = 0, k = 1) => { const f = max(0, 1 - h / 700) * k; blot(c, P, x - 0.3 * r - 0.5 * h, z + (W ? -0.2 : 0.25) * r + 0.3 * h * (W ? -1 : 1), r * 1.15, r * 0.7, a * f, W ? '#08130e' : '#2b3040', 0.62, 12); };
    if (Q.J) { const h = W ? -CR - Q.J.footL.at[1] : min(Q.J.footL.at[1], Q.J.footR.at[1]); if (h > -20) { const z = Q.J.hips.at; one(z[0], W ? -z[2] : z[2], 130, max(0, h - 25)); for (const f of ['footL', 'footR']) { const y = W ? -CR - Q.J[f].at[1] : Q.J[f].at[1]; if (y < 120) one(Q.J[f].at[0], W ? -Q.J[f].at[2] : Q.J[f].at[2], 48, max(0, y - 25)); } } }
    for (const j of Q.jets) { const h = W ? -CR - j.at[1] : j.at[1]; if (h > -4 && T >= 16) one(j.at[0], W ? -j.at[2] : j.at[2], 19, h); }
    crowd(q => { if (!W) blot(c, P, q.x - 5, q.z + 4, 15, 9, a * 1.2, '#2b3040', abs(q.x) > RW ? 5.5 : 0.7, 9); }, T);
    wildlife((C, pl) => { if (pl.free) return; const r = C.hgt * (C.n ? 0.62 : 0.6) * (pl.scale || 1); blot(c, P, pl.at[0] - r * 0.25, pl.at[2] + r * 0.15, r * 1.1, r * 0.8, a * (pl.at[1] > 20 ? 0 : 1), W ? '#08130e' : '#2b3040', (pl.at[1] || 0) + 0.7, 12); }, T, W);
    if (!W) { for (const [x, z, , i] of CARS(T)) blot(c, P, x - 8, z + 4, 40, 74, a * 1.3, '#2b3040', 0.7, 12); if (T < BSLIP) blot(c, P, BUS0[0] - 14, BUS0[2], 56, 160, a * 1.3, '#2b3040', 0.7, 12); } }
  const CARS = T => [[-58, T < 20.3 ? lerp(-760, -430, rise(T, 17.2, 20.3)) : lerp(-430, -640, rise(T, 23, 25.4)), PI, 0], [-58, lerp(-1080, -800, rise(T, 18, 20.8)), PI, 1], [132, 372 + 74, 0, 2], [330 + 90, 130, PI / 2, 3], [590, 130, PI / 2, 1]].filter((q, i) => !(T > 52 && i < 3) && !(T > 60 && i > 2 && T < 121));
  const pedGreen = T => T > 9 && T < 16.6;
  const POLES = [[-272, -368, 0, 0], [272, 368, PI, 1], [272, -372, PI / 2, 0], [-258, -172, PI / 2, 0]];
  function cityThings(items, c, P, B, L, T, inner, mixed, o) {
    for (const [x, z, yaw, arm] of POLES) { if (inner && x > 0 || arm && T > 57 || z === -172 && T < 145.6) continue; thing(items, c, P, B, arm ? poleS() : poleN(), [x, 5, z], turn(0, yaw, 0), { h: 100 }); const R = turn(0, yaw, 0), at = p => add([x, 5, z], app(R, p)); items.push({ d: P.view(at([60, 200, -14]))[2] - 14, draw: () => { if (dot(app(R, [0, 0, -1]), sub(P.pos, at([0, 128, 0]))) < 0) return; const red = !pedGreen(T); dot2(c, P, at([0, 136, -12.6]), 5.4, red ? '#ff5244' : '#5a2622', red ? 0.5 : 0); dot2(c, P, at([0, 120, -12.6]), 5.4, red ? '#1f4a36' : '#5cf09a', red ? 0 : 0.5); if (arm) for (let i = 0; i < 3; i++) { const on = i === (red ? 0 : 2); dot2(c, P, at([78 + i * 18, 240, -10.6]), 7, [['#2a5a44', '#58f0a8'], ['#5a4a1e', '#ffc840'], ['#5a2622', '#ff5244']][i][on ? 1 : 0], on ? 0.4 : 0); } } }); }
    if (T < 36.4) { const q = lampAt(T); if (q.at[1] > -40 || inner) thing(items, c, P, B, lampM(), q.at, q.R, { look: { bulb: WHITEB }, h: 100, cut: T > 33 ? (inner ? -CR : 0) : undefined }); }
    if (!inner) { for (const [x, z, yaw, i] of CARS(T)) thing(items, c, P, B, cars()[i], [x, 0, z], turn(0, yaw, 0), { h: 30 }); if (T < 72 || T > 0 && T < BSLIP + 1) { const q = busAt(T); if (T < BSLIP + 2) thing(items, c, P, B, busM(), q.at, q.R, { h: 60, cut: T > BSLIP ? 0 : undefined }); }
      thing(items, c, P, B, tubeM(), [TUBE[0], 0, TUBE[1]], null, { h: 60, bias: T > 71 && T < 81 ? 60 : 0 }); thing(items, c, P, B, vendM(), [-398, 5, -520], turn(0, -PI / 2, 0));
      // the chute: a box that rattles until its doors give
      { const b = bang(T), open = T > 16 ? 1 - Math.exp(-(T - 16) * 6) * cos((T - 16) * 16) : 0, R = turn(0.05 * b, 0, 0.07 * b), at = add(CAB, [2 * b, 2 * abs(b), 0]); if (P.pos[2] < CAB[2] + 900) { thing(items, c, P, B, cabM(), at, R, { bias: T < 17 ? 14 : 0 }); for (const [k, d] of [['L', -1], ['R', 1]]) thing(items, c, P, B, doorM()[k], add(at, app(R, [d * 27.6, 0, -21.5])), mul(R, turn(0, d * (2.15 * open + 0.1 * max(0, b) * (T > 13 ? 1 : 0)), 0)), { bias: T < 16 ? -16 : -10, h: 40 }); if (T < 16) items.push({ d: P.view(add(at, [0, 40, -24]))[2] - 30, draw: () => slats(c, P, T, at, R) }); } }
      platesUp(items, c, P, B, T); if (T > HEROF.t && T < TURN) fern(items, c, P, T, HEROF.x, HEROF.z, HEROF.s, 1, true, rise(T, HEROF.t, HEROF.t + 2.4) * (1 + 0.12 * wag(T, HEROF.t + 2.2, 1, 9, 2)), 0.5); for (const f of CFERN) if (T > f.t && T < 113 && T < f.end + 0.4) fern(items, c, P, T, f.x, f.z, f.s, f.k, true, rise(T, f.t, f.t + 2) * (1 - rise(T, 111, 113)) * (1 - rise(T, f.end, f.end + 0.35)), 0.5);
      crowd((q, i) => person(items, c, P, B, L, T, q, i), T); if (T > KICK) last(items, c, P, B, T); if (T > 145.6) { thing(items, c, P, B, lampM(), [306, 5, -236], null, { look: { bulb: WHITEB }, h: 100 }); }
      if (T > 121 && T < 145.6) { thing(items, c, P, B, busM(), [118, 0, 760], null, { h: 60 }); } }
  }
  // In the dark behind the slats: two pairs of eyes.
  function slats(c, P, T, at, R) {
    const on = rise(T, 9.4, 10.2); if (on <= 0) return; const p = (x, y, z) => P.proj(add(at, app(R, [x, y, z]))); if (dot(app(R, [0, 0, -1]), sub(P.pos, at)) < 0) return; c.save(); c.beginPath(); for (const d of sides) for (let i = 0; i < 3; i++) { const q = [[-10, -2.8], [10, -2.8], [10, 2.8], [-10, 2.8]].map(([a, b]) => p(d * 13.7 + a, 57 - i * 9.4 + b, -24)); if (q.some(v => !v)) { c.restore(); return; } q.forEach((v, k) => k ? c.lineTo(v[0], v[1]) : c.moveTo(v[0], v[1])); c.closePath(); } c.clip();
    for (const d of sides) { const b = bang(T - 0.03 * d), s = d * 0.7, o = blink(T, d + 1) * on, hop = 9 * bump(frac(T * 0.55 + 0.3 * d), 0.7, 1), lx = 3.2 * sin(T * 1.6 + d) * (T > 11.6 && T < 13 ? 0.2 : 1); for (const e of sides) { const q = p(d * 13.7 + e * 4.7 + lx + 3 * b, 47.4 + s + hop + 4 * b, -21); if (!q) continue; const k = P.f / q[2]; lay(c, () => glow(c, q[0], q[1], 13 * k, '#88ffa8', 0.5 * on)); c.save(); c.translate(q[0], q[1]); c.scale(1, max(0.08, o)); c.beginPath(); c.ellipse(0, 0, 3 * k, 4.6 * k, 0, 0, tau); c.fillStyle = '#d2ffdc'; c.fill(); c.restore(); } }
    c.restore();
  }
  const WHITEB = mats.paint('#f6f2e2'), NESTM = lazy(() => join(...list(some(22, 0.6), i => { const a = i / some(22, 0.6) * tau, r = 32 + 5 * noise(i); return move(rod([-17, 0, 0], [17, 3, 0], 3.2, [mats.matte('#7a6a3a'), mats.matte('#5a7a3c')][i % 2], 5), { at: [cos(a) * r, 3 + 5 * noise(i * 3), sin(a) * r * 1.3], turn: [0, a + PI / 2 + 0.4 * (noise(i) - 0.5), 0.2 * (noise(i * 5) - 0.5)] }); }))), EGG = lazy(() => join(...[[-9, 0], [8, -8], [6, 11]].map(([x, z]) => blob([x, 9, z], [6, 8.4, 6], mats.paint('#f4ead0'), 9, 6))));
  function woodThings(items, c, P, B, L, T, inner) {
    if (T > 33.6) { const q = lampAt(T), k = lampLit(T); thing(items, c, P, B, lampM(), q.at, q.R, { crossed: true, look: { bulb: k > 0.4 ? WARM : WHITEB }, h: 100, cut: T < 40 ? (inner ? -CR : 0) : 0 }); if (k > 0) items.push({ d: P.view([HOLE1[0], 200, -HOLE1[1]])[2] - 8, draw: () => lay(c, () => { for (const d of sides) { const p = P.proj(flipP(add(q.at, app(q.R, [d * 36, 238, 0])))); if (p) { glow(c, p[0], p[1], 150 * P.f / p[2], '#ffc878', 0.5 * k); glow(c, p[0], p[1], 34 * P.f / p[2], '#fff2cc', 0.8 * k); } } const g = P.proj([HOLE1[0], 4, -HOLE1[1]]); if (g) { c.save(); c.translate(g[0], g[1]); c.scale(1, 0.3); glow(c, 0, 0, 260 * P.f / g[2], '#ffb860', 0.4 * k); c.restore(); } }) }); }
    if (T > 58) for (const [x, z, a, t] of [[214, 250, 0.06, 0], [-236, 470, -0.08, 0], [240, 760, 0.04, 78], [-250, 60, 0.05, 78]]) if (T > t) { thing(items, c, P, B, lampM(), [x, -4, z], turn(0, x, a), { look: { bulb: WARM }, h: 100 }); items.push({ d: P.view([x, 200, z])[2] - 8, draw: () => lay(c, () => { for (const d of sides) { const p = P.proj([x + d * 36 * cos(x) - a * 240, 238, z - d * 36 * sin(x)]); if (p) glow(c, p[0], p[1], 90 * P.f / p[2], '#ffc878', 0.5); } }) }); }
    if (T > 65 && T < 100) thing(items, c, P, B, vendM(), [-300, -3, -330], turn(0.03, -2.2, 0.07)); if (T > 57 && T < 100 && !inner) thing(items, c, P, B, poleS(), [320, -4, 300], turn(0.05, 0.5, -0.08), { h: 100 });
    if (T > BSLIP + 0.3) { const q = busAt(T); thing(items, c, P, B, busM(), q.at, q.R, { crossed: true, h: 60, cut: T < BSLIP + 3.2 ? (inner ? -CR : 0) : undefined, bias: 30 }); if (T > 81) { thing(items, c, P, B, NESTM(), [118, 109, -230], null, { bias: -40 }); thing(items, c, P, B, EGG(), [118, 109, -230], null, { bias: -44 }); } }
  }
  function last(items, c, P, B, T) { const u = rise(T, KICK + 1.4, KICK + 2.2), look = T - KICK - 2.4, C = compC()[0], p = compPose(T, { up: 1, side: look < 0 ? 0 : -0.5 * hold(look, 0.2, 0.5, 1.2, 1.5) + 0.35 * hold(look, 1.4, 1.7, 9, 10), seed: 9 }); const pl = { at: [LASTP.x, lerp(-62, -17, u) + 1.4 * wag(T, KICK + 2.1, 1, 14, 4), LASTP.z + 3], yaw: PI / 2 - 0.35 }, J = C.solve({ R: turn(0, pl.yaw, 0), at: add(pl.at, [0, 14, 0]) }, p); beast(items, c, P, B, C, pl, p, { T, J, cut: 0.5 }); if (u > 0.3) thing(items, c, P, B, coneM(), at3(J.head.at, J.head.R, 1, [0, 4.2, -2]), mul(J.head.R, turn(0.1, 0, 0.16)), { bias: -8, s: 0.72, cut: 0.5 }); }

  // ---- Cameras. [from, world, kind, path, lift]. 'A': where from, where to, lens; 'C': where from, yaw, pitch, lens. ----
  const M = (...k) => route(k), SHOTS = [
    [0, 0, 'A', M([0, [-190, 120, -700, -262, 120, -300, 780]], [4, [-204, 112, -650, -296, 98, -380, 860]], [7.6, [-262, 110, -560, -318, 92, -420, 900]], [9.6, [-282, 104, -540, -318, 88, -420, 940]])],
    [9.6, 0, 'A', M([9.6, [-292, 60, -560, -318, 48, -440, 900]], [11.2, [-312, 58, -506, -318, 54, -440, 1300]], [13.4, [-310, 57, -502, -319, 53, -440, 1360]], [14.6, [-292, 60, -580, -316, 56, -440, 980]], [16, [-280, 58, -664, -312, 50, -470, 800]])],
    [16, 0, 'A', M([16, [-280, 58, -664, -312, 50, -470, 800]], [16.9, [-274, 50, -676, -306, 40, -530, 860]], [18.3, [-216, 74, -700, -166, 58, -440, 1050]], [19.6, [-204, 58, -510, -142, 46, -300, 1120]], [21.6, [-196, 46, -490, -126, 46, -300, 1160]])],
    [21.6, 0, 'A', M([21.6, [-170, 30, -450, -146, 60, -300, 900]], [22.7, [-172, 34, -446, -152, 48, -300, 900]], [23.6, [-176, 110, -470, -150, 12, -300, 880]], [25.4, [-160, 170, -470, -158, 0, -302, 840]])],
    [25.4, 0, 'A', M([25.4, [-160, 170, -470, -158, 0, -302, 840]], [27.4, [-156, 250, -372, -160, 0, -304, 1000]], [30, [-160, 236, -352, -164, 0, -306, 1240]])],
    [30, 0, 'A', M([30, [40, 74, -560, -200, 90, -262, 820]], [32.4, [50, 90, -560, -190, 90, -270, 820]], [33.6, [-20, 240, -470, -160, 40, -304, 820]], [34, [-60, 280, -420, -160, 0, -305, 820]])],
    [34, 0, 'C', M([34, [-150, 300, -330, -0.1, -1.36, 820]], [34.55, [-160, 120, -307, 0, -1.55, 800]], [34.9, [-160, -22, -305, 0, -1.57, 780]])],
    [34.9, 1, 'C', M([34.9, [-160, -18, 305, 0, 1.57, 780]], [35.6, [-168, 40, 250, 0, 1.3, 780]], [36.6, [-160, 60, 90, 0, 0.42, 760]], [38, [-150, 70, 20, 0.02, 0.24, 760]], [44.2, [-120, 76, -60, -0.02, 0.2, 800]])],
    [44.2, 0, 'A', M([44.2, [-110, 34, -440, -20, 150, 100, 760]], [46.4, [-116, 34, -430, 0, 190, 60, 740]], [48.6, [-120, 40, -390, 10, 190, 40, 760]])],
    [48.6, 0, 'A', M([48.6, [-96, 34, -250, -4, 90, 40, 760]], [50.4, [-74, 34, -200, 0, 52, 30, 820]], [52.2, [-66, 34, -180, 2, 44, 24, 900]], [52.7, [-90, 50, -260, 2, 80, 40, 800]])],
    [52.7, 0, 'A', M([52.7, [-190, 70, -420, 20, 190, 40, 700]], [54, [-210, 110, -470, 20, 220, 120, 740]], [55.8, [-150, 150, -440, 30, 230, 280, 860]], [57, [-60, 270, -400, -10, 210, 150, 760]])],
    [57, 0, 'C', M([57, [-60, 330, -330, 0.05, -0.36, 640]], [57.9, [-30, 400, -60, 0.02, -1.0, 700]], [58.5, [-22, 220, 110, 0, -1.5, 640]], [58.8, [-20, -21, 130, 0, -1.57, 640]])],
    [58.8, 1, 'C', M([58.8, [-20, -19, -130, 0, 1.57, 640]], [59.4, [-10, 60, -230, 0, 1.0, 660]], [60.2, [-10, 100, -400, 0.02, 0.3, 780]], [62, [-60, 110, -390, 0.1, 0.22, 860]], [64.2, [-50, 120, -370, 0.1, 0.18, 900]], [65.2, [-30, 150, -420, 0.06, 0.08, 860]])],
    [65.2, 1, 'A', M([65.2, [-100, 84, -830, 110, 110, -430, 760]], [67.2, [-120, 86, -850, 110, 130, -400, 760]], [70, [-90, 90, -790, 80, 90, -400, 820]], [72.2, [-60, 86, -750, 70, 84, -400, 860]])],
    [72.2, 0, 'A', M([72.2, [196, 70, 262, 322, 150, 560, 640]], [74.4, [190, 78, 250, 326, 210, 560, 640]], [76.4, [170, 84, 280, 300, 150, 500, 700]], [79.4, [176, 90, 250, 310, 190, 540, 640]])],
    [79.4, 0, 'A', M([79.4, [-170, 120, -340, 0, 190, 280, 860]], [81.9, [-130, 160, -290, 20, 120, 240, 860]])],
    [81.9, 1, 'A', M([81.9, [-160, 150, -700, 40, 330, 60, 760]], [83.7, [-150, 120, -760, 30, 200, 60, 900]], [86.6, [-110, 130, -770, 50, 190, 60, 980]])],
    [86.6, 0, 'A', M([86.6, [-40, 170, -700, 0, 280, 60, 720]], [88.6, [-20, 200, -660, -60, 230, 0, 740]], [89.9, [0, 460, -330, 0, 0, 40, 720]], [91.2, [10, 440, -420, 0, 60, 80, 700]], [92.4, [10, 250, -640, 0, 230, 160, 720]], [94, [10, 300, -700, 0, 200, 120, 720]])],
    [94, 0, 'A', M([94, [0, 420, -760, 0, 60, 40, 700]], [98, [40, 900, -560, 0, 0, 40, 900]], [103, [10, 1120, -400, 0, 0, 44, 1080]], [106, [0, 1000, -420, 0, 0, 50, 1000]])],
    [106, 0, 'A', M([106, [0, 1000, -420, 0, 0, 50, 1000]], [107.4, [-60, 380, -560, 10, 150, 60, 800]], [109.4, [-110, 300, -600, 0, 120, 70, 760]], [112, [-150, 420, -760, 0, 90, 80, 700]], [116, [-60, 480, -960, 0, 170, 200, 680]], [120.6, [60, 230, -860, 0, 200, 140, 760]])],
    [120.6, 0, 'A', M([120.6, [120, 90, -700, 20, 190, 60, 740]], [123.6, [90, 80, -640, 0, 150, 60, 800]], [125, [30, 70, -680, -30, 90, -300, 800]], [126.4, [-6, 54, -636, -34, 50, -450, 860]], [128.8, [-14, 52, -622, -34, 50, -450, 900]])],
    [128.8, 0, 'A', M([128.8, [70, 60, -480, 0, 130, 0, 760]], [131, [60, 54, -430, 0, 120, 0, 760]], [134.6, [40, 50, -380, 0, 100, 0, 780]])],
    [134.6, 0, 'A', M([134.6, [-256, 60, -40, -74, 48, 0, 820]], [136.7, [-226, 54, -12, -50, 44, 0, 860]])],
    [136.7, 0, 'A', M([136.7, [256, 60, -40, 74, 48, 0, 820]], [138.9, [226, 56, -14, 50, 50, 0, 860]], [140.6, [200, 84, -300, 10, 180, 30, 760]], [142.4, [150, 70, -390, 6, 230, 50, 760]], [145.6, [120, 60, -400, 6, 240, 50, 800]])],
    [145.6, 0, 'A', M([145.6, [-40, 60, -330, -430, 470, -330, 700]], [147, [-44, 60, -326, -420, 400, -324, 700]], [148.8, [-90, 46, -300, -330, 122, -262, 760]], [150.2, [-104, 44, -298, -330, 116, -262, 780]])],
    [150.2, 0, 'A', M([150.2, [-690, 150, -176, -200, 150, -196, 640]], [152, [-630, 90, -150, -270, 100, -150, 700]], [153.8, [-574, 56, -108, -300, 78, -92, 740]], [158, [-562, 50, -106, -300, 80, -88, 780]])]
  ];
  function shotAt(T, X, Y) { let s = SHOTS[0]; for (const q of SHOTS) if (T >= q[0]) s = q; const tall = Y >= X, v = s[3](T), k = tall ? 1 : 0.74; let P; if (s[2] === 'A') { const shake = quake(T, s[1]), n = [sin(T * 47) * shake, sin(T * 53 + 1) * shake, 0]; P = aim(add(v.slice(0, 3), n), v.slice(3, 6), 0, { f: v[6] * k }); } else P = camera(v.slice(0, 3), v[3], v[4], 0, { f: v[5] * k }); return { P, W: s[1] }; }
  // A blow shakes the camera a little, once.
  function quake(T, W) { let k = 0; for (const [t, a] of [[FIRST1, 5], [44.35, 4], [46.55, 4], [121.65, 7], [CLICK_R, 1.5], [CLICK_L, 1.5]]) if (T > t) k += a * min(1, (T - t) * 22) * Math.exp(-(T - t) * 6); if (T > ON && T < 106) for (const q of RIDE) if (q[3] === W && T > q[0] && T < q[0] + 1 && !(T > 67 && T < 77)) k += 4 * min(1, (T - q[0]) * 22) * Math.exp(-(T - q[0]) * 7); if (T > 109 && T < 121) k += 1.6 * hold(T, 109, 111, 119, 121); return k; }
  function frameAt(b, c0, T, X, Y, o = {}) {
    const { P, W } = shotAt(T, X, Y); seen = { x0: -X - 4, y0: -Y - 4, x1: X + 4, y1: Y + 4, px: seen.px };
    world(b, P, W, T, false, { extra: T < 44 ? (items, B) => { if (W) return; const k = keyAt(T, P, o.from), m = add(k.at, [0, 60, 0]); for (const f of keyFaces(b, P, k, B)) items.push({ d: T < 3.4 ? 1 : P.view(m)[2] - 8, draw: f.draw }); } : null });
  }
  // ---- The page. A frame that throws is skipped, not the act; the canvases keep their scale. ----
  function play(stage, ms, t0, rate, frame, end) {
    let told = false; return stage.shoot(ms, (b, c, t) => { const T = t0 + t * rate; b.save(); c.save(); try { frame(b, c, T); } catch (e) { for (const x of [b, c]) { for (let i = 0; i < 64; i++) x.restore(); x.save(); } if (!told) { told = true; root.console?.warn?.('Abaranger: skipped a frame', T.toFixed(2), e); } return; } b.restore(); c.restore(); root.SentaiKeyTurnKit.canvas.cover(T > 1.1 && T < END - 1.6); }, end);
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
  // Models are made before the shot that needs them, one each frame, so no cut and no frame waits.
  // The pictures come before the film, one each frame; the giant and the cloths are made while the calm street plays.
  const FIRST = [keyArt, keyMesh, HOUSES, SIGNS, CLOUD, cabM, doorM, poleS, lampM, cars, FOLK, jetC, MIST, dustP, fernPic];
  const READY = [...FIRST, BARK, trunkM, LEAFY, compC, longC, hornC, rigR, RLOOK, busM, vendM, tubeM, treeM];
  let done1 = 0; const make = () => { if (done1 < READY.length) { try { READY[done1](); } catch { /* it is made again where it is used */ } done1++; } };

  const prepare = () => make();
  const frame1 = () => new Promise(ok => { root.requestAnimationFrame?.(() => ok()); setTimeout(ok, 60); });
  async function charge({ rotor }) {
    while (done1 < FIRST.length) { make(); await frame1(); }
    const st = theatre(), { X, Y, k } = st, r = rotor.getBoundingClientRect(), from = { x: (r.left + r.width / 2) / k - X, y: (r.top + r.height / 2) / k - Y, w: r.width / k }; let last;
    await play(st, ACT2 * 1000, 0, 1, (b, c, T) => { last = [b, c]; if (T > 1.2) prepare(); frameAt(b, c, T, X, Y, { from }); veil(b, c, T, X, Y); }).finished;
    if (last) keep(...last);
  }
  function trail({ pieces, duration }) {
    const st = theatre(), { X, Y } = st; for (const p of pieces) p.style.visibility = 'hidden'; let first = true, last;
    const job = play(st, duration, ACT2, (ACT3 - ACT2) * 1000 / duration, (b, c, T) => { last = [b, c]; if (first) { first = false; release(); } prepare(); frameAt(b, c, T, X, Y); }, () => { for (const p of pieces) p.style.visibility = ''; });
    return () => { if (last) try { keep(...last); } catch { /* the stage has already gone */ } job.stop(); };
  }
  async function arrive() {
    const st = theatre(), { X, Y } = st; let first = true;
    await play(st, (END - ACT3) * 1000, ACT3, 1, (b, c, T) => { if (first) { first = false; release(); } prepare(); frameAt(b, c, T, X, Y); veil(b, c, T, X, Y); }).finished;
  }
  const flight = { duration: (ACT3 - ACT2) * 1000, wake: false, trail, land: arrive };
  themes.abaranger = {
    models: LITE ? 'light' : 'full',
    bench: { covers: true, moments: [3, 12, 18, 24, 29, 36, 42, 48, 54, 60, 68, 75, 84, 92, 100, 110, 116, 124, 134, 142, 150], ready: () => { while (done1 < READY.length) make(); } },
    get charge() { return reduced() ? undefined : charge; },
    get flight() { return reduced() ? undefined : flight; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
