// Gaoranger (2001) · The Leap. Rebuilt by Claude on the modelled kit (2026-12-25), from the plan agreed with Axel on
// 2026-12-20. The robot's heart falls off Animarium, the island in the sky, and lies alone in a flooded rice field at dawn.
// It calls. Up there five animals hear it, each in its own way; the island sinks down through the clouds, and they leap off
// its edge through the falling water, fold into one body as they fall, and land with the part at its heart.
// One clock T runs through the three acts. World: 1.6 units to one of the robot's, the fields at y = 0, front is -z.
(function (root) {
  'use strict';
  const { themes, pageLayer, svgEl, lerp, clamp, mix: tint } = root.SentaiKeyTurnKit;
  const { tau, rise, noise, line, poly, disc, fade, glow, theatre, frac, rgba, light, deep, space, model } = root.SentaiKeyTurnKit.canvas;
  const { aim, farPoint, face: flat, seg } = space;
  const { mats, lamps, loft, lathe: lathe0, ball: ball0, tube: tube0, plate: plate0, block: block0, join, move, mirror, over, texture, faces: facesOf, paint, robotRig, robotLook, robot, solidsOf, turn, beams, vec, drawing, sheet } = model;
  const { sin, cos, PI, min, max, floor, hypot, abs, atan2, pow, sqrt, round, ceil } = Math;
  const { add, sub, dot, cross, norm, mix: mid, app, mul } = vec;
  const white = '#ffffff', black = '#000000', sides = [-1, 1], gold = '#ffd27a', ember = '#ffb050';
  const ACT2 = 50, ACT3 = 118, END = 186, RS = 1.6;
  // On a phone the models come in a light set: the same shapes and movements with fewer faces (kit: canvas.lightSet).
  const LITE = root.SentaiKeyTurnKit.canvas.lightSet(), some = (n, k = 0.5) => LITE ? round(n * k) : n, less = (n, least, k = 0.6) => LITE ? min(n, max(least, round(n * k))) : n;
  // Cap the scale for small details so a high-DPI phone keeps the light model.
  let detailScale = 1;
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

  // A ring on its plane (centre C, axes U and V of length 1) from angle a0 to a1, in one colour with a soft halo.
  function hoop(c, P, C, U, V, r, a0, a1, n, col, w, a = 1, halo = 0) {
    if (a <= 0.01) return; let run = [], z = 0; const flush = () => { if (run.length > 1) { const k = P.f / (z / run.length); if (halo) line(c, run, rgba(halo, a * 0.3), max(1.5, w * k * 4)); line(c, run, rgba(col, a), max(0.6, w * k)); } run = []; z = 0; };
    for (let i = 0; i <= n; i++) { const an = lerp(a0, a1, i / n), x = cos(an) * r, y = sin(an) * r, s = P.proj([C[0] + U[0] * x + V[0] * y, C[1] + U[1] * x + V[1] * y, C[2] + U[2] * x + V[2] * y]); if (s && s[2] > P.near + 6) { run.push([s[0], s[1]]); z += s[2]; } else flush(); }
    flush();
  }

  // ---- The season key: the lion in its sunburst mane. y runs up from the tip of the blade, its front at -z. ----
  const KEYH = 545, outline = pts => pts.map(([x, y]) => [x - 120, KEYH - y]).reverse();
  const keyArt = lazy(() => drawing(root.SentaiKeys.renderKey('gaoranger', 'after'), 480, 1090));
  // Its solid, part by part with real depth: the mane is 32 deep, the collar 26, the blade 16; the red field lies
  // sunk behind its rim and the lion stands out of it, so it is a key from every side and not a picture.
  const BOWZ = 16, BLADEZ = 8;
  const keyMesh = lazy(() => {
    const st = mats.metal('#d2d7dc', { metal: 0.5 }), brass = mats.metal('#eab845', { metal: 0.55 }), dark = mats.metal('#6d7478'), red = mats.paint('#a54437'), au = mats.metal('#edc655', { metal: 0.4 }), bev = LITE ? 0 : 2.4;
    const star = (r0, r1, k = 18) => list(k * 2, i => { const a = -PI / 2 + i * PI / k, r = i % 2 ? r0 : r1; return [120 + r * cos(a), 124 + r * sin(a)]; });
    const face1 = list(14, i => { const a = i / 14 * tau; return [120 + 46 * cos(a), 116 + 55 * sin(a)]; }), nose = list(10, i => { const a = i / 10 * tau; return [120 + 21 * cos(a), 141 + 19 * sin(a)]; });
    const bit = (x0, x1, y0, y1, z) => move(block0(x1 - x0, y1 - y0, 2 * z, brass, { bevel: 0 }), { at: [(x0 + x1) / 2 - 120, KEYH - y1, 0] }); // the blade: a shaft and its teeth
    const slabOf = (pts, z, m, b = 0) => move(plate0(outline(pts), 2 * z, m, { bevel: b, fan: true }), { at: [0, 0, -z] });
    return join(slabOf(star(96, 118), BOWZ, st, bev), slabOf(star(80, 98), BOWZ + 0.6, red), slabOf(face1, BOWZ + 3.4, au), slabOf(nose, BOWZ + 7, mats.paint('#f0e4c6')), ...sides.map(d => slabOf([[120 + d * 38, 76], [120 + d * 48, 50], [120 + d * 20, 64]], BOWZ + 3, au)), move(block0(56, 60, 26, st, { bevel: 0 }), { at: [0, 238, 0] }), move(block0(42, 44, 20, dark, { bevel: 0 }), { at: [0, 252, 0] }), bit(114, 158, 290, 536, BLADEZ), bit(96, 114, 290, 326, BLADEZ), ...[98, 90, 98, 90, 98].map((x, i) => bit(x, 114, 348 + 38 * i, 364 + 38 * i, BLADEZ)));
  });
  // What is left of a solid above y0 of its own height: the rest is inside the lock.
  function above(M, y0) {
    const V = [...M.V], F = []; for (const f of M.F) {
      const q = f.v, n = q.length; let low = 0; for (const i of q) if (M.V[i][1] < y0) low++; if (low === n) continue; if (!low) { F.push(f); continue; }
      const v = []; for (let i = 0; i < n; i++) { const a = M.V[q[i]], b = M.V[q[(i + 1) % n]]; if (a[1] >= y0) v.push(q[i]); if ((a[1] < y0) !== (b[1] < y0)) { V.push(mid(a, b, (y0 - a[1]) / (b[1] - a[1]))); v.push(V.length - 1); } }
      if (v.length > 2) F.push({ ...f, v, ns: undefined });
    } return { V, F };
  }
  // The drawing in two strips, one for the depth of the mane and one for that of the blade.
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

  const LATER = []; // models made while the film already plays
  // ---- Animarium: a sky island with a lake, a peak, a grove and a stone lion at its brow (the south edge, -z). ----
  // Everything up there is given in the island's own place; OFF is where the island is now (up: how high it hangs).
  const HIGH = 9000, HOVER = 2900, DECK = 5200, soft = (a, b, x) => { const u = unit((x - a) / (b - a)); return u * u * (3 - 2 * u); };
  let OFF = [0, HIGH, 0]; const I = p => [p[0] + OFF[0], p[1] + OFF[1], p[2] + OFF[2]];
  const height = T => T < 100 ? HIGH : lerp(HIGH, HOVER, soft(100.4, 118.5, T));
  const rim = a => 1720 * (1 + 0.09 * sin(3 * a + 1) + 0.05 * sin(5 * a)) + 190 * Math.exp(-((atan2(sin(a), cos(a)) / 0.42) ** 2)), polarOf = (x, z) => [atan2(x, -z), hypot(x, z)];
  const LAKE = [-640, 90, 470, 380], PEAK = [860, 560], lakeD = (x, z) => hypot((x - LAKE[0]) / LAKE[2], (z - LAKE[1]) / LAKE[3]);
  const BROW = -rim(0) + 40, HEADAT = [0, 0, BROW + 74], ROCK = [470, 128, -1420], GROVE = [690, 0, -420];
  const top = (x, z) => { const [a, r] = polarOf(x, z), e = r / rim(a); return 60 * soft(0.95, 0.4, e) * (0.6 + 0.4 * sin(x / 310 + 1) * cos(z / 270)) * soft(1.05, 1.7, lakeD(x, z)) * soft(0, 500, z - BROW) - 26 * soft(0.93, 1, e); };
  const GREEN = ['#418551', '#498958', '#387d54', '#589556', '#48874e'].map(c => mats.matte(c, { rim: 0.06 })), EARTH = ['#b57651', '#80505a', '#ca8a65', '#674152'].map(c => mats.matte(c, { rim: 0.1 }));
  const topM = lazy(() => {
    // Keep the full rim. The textured meadow needs fewer rings inside it.
    const na = LITE ? 32 : 48, nr = LITE ? 5 : 7, V = [[0, top(0, 0), 0]], F = [];
    for (let j = 1; j <= nr; j++) for (let i = 0; i < na; i++) { const a = i / na * tau, r = rim(a) * (j / nr) ** 0.82, x = sin(a) * r, z = -cos(a) * r; V.push([x, top(x, z), z]); }
    for (let i = 0; i < na; i++) { const k = (i + 1) % na; F.push({ v: [0, 1 + i, 1 + k], m: GREEN[i % 5] }); for (let j = 0; j < nr - 1; j++) { const p = 1 + j * na, q = p + na; const m = GREEN[floor(noise(i * 7 + j * 13) * 5)]; F.push({ v: [p + i, q + i, q + k], m }, { v: [p + i, q + k, p + k], m }); } }
    return upward({ V, F }, [0, 1, 0]);
  });
  // Flat faces turned toward d.
  const upward = (M, d) => { const m = facet(M); return { V: m.V, F: m.F.map(f => dot(f.n, d) < 0 ? { ...f, v: [...f.v].reverse(), n: mul3(f.n, -1) } : f) }; };
  const rootM = lazy(() => {
    const na = LITE ? 32 : 48, nr = LITE ? 4 : 6, V = [], F = [], jut = (i, j) => 0.86 + 0.3 * noise(i * 5 + j * 11);
    for (let j = 0; j <= nr; j++) for (let i = 0; i < na; i++) { const a = i / na * tau, u = j / nr, r = rim(a) * (j ? (1 - u ** 1.5 * 0.94) * jut(i, j) * (u < 0.2 ? 1.02 : 1) : 0.985); V.push([sin(a) * r, j ? -34 - 2100 * u ** 1.55 * (0.8 + 0.4 * noise(i * 3 + j)) : top(sin(a) * r, -cos(a) * r) - 5, -cos(a) * r]); }
    for (let j = 0; j < nr; j++) for (let i = 0; i < na; i++) { const k = (i + 1) % na; for (const v of [[j * na + i, j * na + k, (j + 1) * na + i], [j * na + k, (j + 1) * na + k, (j + 1) * na + i]]) F.push({ v, m: j === 0 ? GREEN[i % 5] : EARTH[(j + (noise(i * 9 + j) > 0.7 ? 1 : 0)) % 4] }); }
    F.push({ v: list(na, i => nr * na + i), m: EARTH[3] }); const M = facet({ V, F });
    return { V: M.V, F: M.F.map(f => { const q = f.v.reduce((s, i) => add(s, M.V[i], 1 / f.v.length), [0, 0, 0]); return dot(f.n, [q[0], (q[1] + 500) * 0.5, q[2]]) < 0 ? { ...f, v: [...f.v].reverse(), n: mul3(f.n, -1) } : f; }) };
  });
  const spikeM = lazy(() => join(...list(LITE ? 6 : 10, i => { const a = noise(i * 3) * tau, r = 350 + 800 * noise(i * 7), l = 380 + 420 * noise(i * 5); return outward(move(lathe([[0, -l], [60, -l * 0.55], [130 + 60 * noise(i), 0], [0, 40]], 6, EARTH[i % 4]), { at: [sin(a) * r, -1500 + r * 0.62, -cos(a) * r] })); })));
  // A crag: rings of rock, narrower and rougher as they rise, with a flat top to stand on.
  const crag = (R, H, topR, seed, n = 11, rows = 7) => { n = less(n, 7); rows = less(rows, 4); const V = [], F = []; for (let j = 0; j <= rows; j++) for (let i = 0; i < n; i++) { const u = j / rows, a = i / n * tau + 0.3 * j, r = lerp(R, topR, 1 - (1 - u) ** 1.7) * (j < rows ? 0.84 + 0.34 * noise(i * 3 + j * 7 + seed) : 1); V.push([sin(a) * r, H * u + (j && j < rows ? H * 0.05 * (noise(i + j * 5 + seed) - 0.5) : 0) - (j ? 0 : 40), cos(a) * r]); }
    const st = ['#a89a92', '#948680', '#b8aaa0', '#84787a'].map(c => mats.matte(c, { rim: 0.12 })), grass = mats.matte('#5ea450'), snow = mats.matte('#f4f6ff'); for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) { const k = (i + 1) % n, m = H > 700 && j > rows * 0.62 && noise(i * 5 + j + seed) > 0.35 ? snow : j === 0 || noise(i * 3 + j * 9 + seed) > 0.86 ? grass : st[floor(noise(i + j * 11 + seed) * 4)]; F.push({ v: [j * n + i, j * n + k, (j + 1) * n + i], m }, { v: [j * n + k, (j + 1) * n + k, (j + 1) * n + i], m }); } F.push({ v: list(n, i => rows * n + i), m: H > 700 ? snow : st[2] }); return outward({ V, F }); };
  const CRAGS = lazy(() => [{ at: [PEAK[0], 0, PEAK[1]], M: crag(400, 860, 70, 1, 13, 9) }, { at: [470, 0, 1010], M: crag(330, 520, 60, 5) }, { at: [-240, 0, 1230], M: crag(420, 640, 60, 9) }, { at: [-960, 0, 960], M: crag(330, 430, 70, 14) }, { at: [ROCK[0], 0, ROCK[2]], M: crag(270, ROCK[1], 196, 21, 13, 3) }]);
  const leafC = ['#3f8a44', '#57a04a', '#2f7848', '#7ab04c'];
  const trunkM = lazy(() => join(tube0([[0, -0.3, 0], [0.05, 0.7, 0], [0, 1.4, 0.04]], u => 0.15 - 0.05 * u, LITE ? 4 : 6, mats.matte('#7a5240')), tube0([[0.03, 0.75, 0], [0.4, 1.3, 0.1]], 0.05, 4, mats.matte('#7a5240'))));
  const CLEAR = [[ROCK[0], ROCK[2], 330], [0, BROW, 620], [-640, 90, 640], [GROVE[0], GROVE[2], 235], [-60, -1000, 260], [PEAK[0], PEAK[1], 380], [470, 1010, 300], [-240, 1230, 390], [-960, 960, 320], [480, -830, 240], [-1010, -560, 260], [-800, -420, 240]];
  const WOODS = lazy(() => { const o = []; for (let i = 0; o.length < (LITE ? 46 : 84) && i < 1500; i++) { const a = noise(i * 3 + 1) * tau, r = rim(a) * 0.93 * sqrt(noise(i * 7 + 2)), x = sin(a) * r, z = -cos(a) * r; if (CLEAR.some(q => hypot(q[0] - x, q[1] - z) < q[2]) || abs(x - riverX(z)) < 120 && z < 0 || o.some(t => hypot(t.x - x, t.z - z) < 130)) continue; o.push({ x, z, y: top(x, z), s: 105 + 70 * noise(i * 11), k: i % 4, n: i }); }
    for (const [dx, dz, s] of [[-250, 120, 170], [-150, 290, 190], [80, 300, 165], [265, 170, 180], [300, -40, 160]]) o.push({ x: GROVE[0] + dx, z: GROVE[2] + dz, y: top(GROVE[0] + dx, GROVE[2] + dz), s, k: abs(dx) % 4, n: dx }); return o; });
  const tuftM = lazy(() => ['#6ab84e', '#8cc858', '#4ea050'].map((c, k) => { const m = mats.matte(c, { two: true, wrap: 0.5 }), fl = mats.paint(['#ffd84a', '#ff7a5a', '#fff4e0'][k], { two: true }), V = [], F = []; for (let i = 0; i < 6; i++) { const a = i / 6 * tau + k, l = 0.7 + 0.5 * noise(i + k * 9), q = V.length; V.push([cos(a) * 0.12 - sin(a) * 0.08, 0, sin(a) * 0.12 + cos(a) * 0.08], [cos(a) * 0.12 + sin(a) * 0.08, 0, sin(a) * 0.12 - cos(a) * 0.08], [cos(a) * 0.62 * l, l, sin(a) * 0.62 * l]); F.push({ v: [q, q + 1, q + 2], m }); if (i % 3 === 0) { const h = [cos(a) * 0.3, l * 1.15, sin(a) * 0.3], p = V.length; for (let j = 0; j < 5; j++) V.push([h[0] + cos(j * tau / 5) * 0.13, h[1] + 0.03, h[2] + sin(j * tau / 5) * 0.13]); F.push({ v: list(5, j => p + j), m: fl }); } } return facet({ V, F }); }));
  const TUFTS = lazy(() => { const o = [], put = (cx, cz, r0, r1, n, seed) => { for (let i = 0; i < some(n, 0.6); i++) { const a = noise(i * 3 + seed) * tau, r = lerp(r0, r1, sqrt(noise(i * 7 + seed))), x = cx + cos(a) * r, z = cz + sin(a) * r; if (hypot(x, z) > rim(polarOf(x, z)[0]) * 0.985 || lakeD(x, z) < 1.12) continue; o.push({ x, z, y: top(x, z), s: 30 + 34 * noise(i * 5 + seed), k: i % 3, n: i + seed }); } }; put(GROVE[0], GROVE[2], 60, 300, 34, 3); put(LAKE[0] - 60, LAKE[1] - 440, 0, 300, 30, 60); put(0, BROW + 190, 120, 520, 44, 100); put(ROCK[0] - 260, ROCK[2] + 120, 0, 260, 20, 160); return o; });
  // The river: from the lake to the back of the stone lion.
  const riverX = z => { const u = unit((z - (LAKE[1] - 330)) / (HEADAT[2] - LAKE[1] + 330)); return lerp(LAKE[0] + 60, 0, u * u * (3 - 2 * u)) + 60 * sin(u * 7) * sin(PI * u); };
  const RIVER = lazy(() => { const L = [], R = [], n = 18, z0 = LAKE[1] - 330, z1 = HEADAT[2] + 40; for (let i = 0; i <= n; i++) { const z = lerp(z0, z1, i / n), x = riverX(z), w = 62 + 12 * sin(i); L.push([x - w, top(x - w, z) + 5, z]); R.push([x + w, top(x + w, z) + 5, z]); } return { L, R }; });

  // Paint for Animarium. All the grain and brush marks live on the island, so
  // the same rocks and trees turn up again under the water and in the dive.
  const rng = seed => () => noise(++seed);
  function dab(c, x, y, w, h, angle, col) {
    c.fillStyle = col; c.beginPath(); c.ellipse(x, y, w, h, angle, 0, tau); c.fill();
  }
  function wash(c, x, y, w, h, col) {
    c.save(); c.translate(x, y); c.scale(w, h);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, col); g.addColorStop(1, col.slice(0, 7) + '00');
    c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore();
  }
  // The kit leaves the lit triangle on the current path for its detail pass.
  // Fill that path again with the wash. No extra clip or cropped picture per
  // face. Cache the inverse texture coordinates on the fixed mesh.
  const patterns = new WeakMap(), mappings = new WeakMap();
  function glaze(chips, mesh, picture, uv, strength, least) {
    // Thin strips of cliff still carry visible strata. Grass needs
    // more screen area before individual strokes resolve.
    const limit = uv === turfUV ? 240 : uv === cliffUV ? 56 : 82;
    let pattern = patterns.get(picture);
    for (const face of chips) {
      if (face.n !== 3 || face.f.v.length !== 3) continue;
      const [x, y, r, b] = face.box, size = max(r - x, b - y);
      if (size < least || size > 2300 || x > seen.x1 || r < seen.x0 || y > seen.y1 || b < seen.y0) continue;
      const p = face.line(), area = abs(space.area(p)), pixels = area * detailScale ** 2;
      if (area < 48 || pixels <= limit) continue;
      const a = strength * rise(size, least, least * 2) * (1 - rise(size, 1300, 2300)) * rise(pixels, limit, limit * 2.5);
      if (!pattern) {
        pattern = face.c.createPattern(picture, 'no-repeat');
        patterns.set(picture, pattern);
      }
      let m = mappings.get(face.f);
      if (!m) {
        const [u, v, w] = face.f.v.map(i => uv(mesh.V[i], face.f.n));
        const ux = v[0] - u[0], uy = v[1] - u[1], vx = w[0] - u[0], vy = w[1] - u[1];
        const det = ux * vy - uy * vx;
        if (abs(det) < 0.4) continue;
        m = { x: u[0], y: u[1], ux: ux / det, uy: uy / det, vx: vx / det, vy: vy / det };
        mappings.set(face.f, m);
      }
      face.det = { draw(c) {
        const [A, B, C] = p;
        const dx = B[0] - A[0], dy = B[1] - A[1], ex = C[0] - A[0], ey = C[1] - A[1];
        const xx = dx * m.vy - ex * m.uy, xy = dy * m.vy - ey * m.uy;
        const yx = ex * m.ux - dx * m.vx, yy = ey * m.ux - dy * m.vx;
        pattern.setTransform({ a: xx, b: xy, c: yx, d: yy,
          e: A[0] - xx * m.x - yx * m.y, f: A[1] - xy * m.x - yy * m.y });
        const alpha = c.globalAlpha;
        c.globalAlpha = alpha * a; c.fillStyle = pattern; c.fill(); c.globalAlpha = alpha;
      } };
    }
    return chips;
  }
  // Measured from the same centre as the actual grove, river and shrine.
  const turfSize = LITE ? 768 : 1280, turfUV = ([x, y, z]) => [(x + 2200) * turfSize / 4400, (z + 2200) * turfSize / 4400];
  const turf = lazy(() => texture(turfSize, turfSize, c => {
    const r = rng(181);
    c.scale(turfSize / 4400, turfSize / 4400); c.translate(2200, 2200);
    c.fillStyle = fade(c, -1550, -1900, 800, 1100, '#d0de5a8a', '#5bad46ab', '#027a60b5', '#004e49cc');
    c.fillRect(-2200, -2200, 4400, 4400);
    for (const t of WOODS()) {
      const { x, z, s } = t;
      wash(c, x + s * 0.8, z + s, s * 2.9, s * 2.5, '#002d35c0');
      wash(c, x, z, s * 0.7, s * 0.6, '#002220fa');
      line(c, [[x, z], [x + 1.6 * s, z + 1.9 * s]], '#002e3966', 0.19 * s);
    }
    for (const [x, z, w] of [[0, BROW + 70, 164], [470, -1420, 340], [860, 560, 610], [-640, 90, 620]]) {
      wash(c, x + w * 0.45, z + w * 0.45, w * 2, w * 1.64, '#003e39be');
      wash(c, x, z, w, w * 0.85, '#00283cf4');
    }
    for (let i = 0; i < 950; i++) {
      const x = r() * 4100 - 2050, y = r() * 4100 - 2050, w = 20 + r() * 95;
      const col = r() < 0.57 ? '#073f472b' : '#edff702e';
      for (let j = 0; j < 8; j++) dab(c, x + r() * w, y + r() * w, w * r(), w * 0.16 * r(), -0.45, col);
    }
  }));
  const shale = lazy(() => texture(768, 512, c => {
    const r = rng(3200);
    c.fillStyle = fade(c, 0, 0, 0, 480, '#144432af', '#57374762', '#23253c84', '#211a30d0');
    c.fillRect(0, 0, 768, 512);
    for (let j = 0; j < 48; j++) {
      const y = j * 11 - 5, line1 = [];
      for (let x = -20; x <= 790; x += 10) line1.push([x, y + 2.5 * sin(x / 23) + 5 * sin(x / 84 + y / 92) + r() * 3]);
      line(c, line1, j % 4 ? '#39243858' : '#191d32ae', 1 + 5 * r());
      line(c, line1.map(([x, v]) => [x, v + 3]), '#ffc98066', 0.6 + r() * 2);
    }
    for (let i = 0; i < 720; i++) {
      const x = r() * 768, y = r() * 512, w = r() * 24, h = r() ** 2 * 72, slant = (384 - x) * h / 460;
      poly(c, [[x, y], [x + w, y - 4], [x + w * 0.62 + slant, y + h * 0.72], [x + slant, y + h]], i % 3 ? '#22173348' : '#ffce892c');
      line(c, [[x, y], [x + slant, y + h]], i % 4 ? '#26203956' : '#ffdda376', r() * 1.9);
    }
    // The lip of the island carries a wet, irregular fringe of moss.
    for (let i = 0; i < 360; i++) {
      const x = r() * 768, y = 1 + r() * 18, h = 8 + r() ** 3 * 35;
      line(c, [[x, y], [x + 3, y + h]], '#0d352dd0', r() * 6);
      for (let j = 0; j < 11; j++) dab(c, x + r() * 16, y + r() ** 2 * h, 1 + r() * 7, 1 + r() * 4, -0.3, ['#1b6142c8', '#438341a0', '#c4d05c88'][j % 3]);
    }
  }));
  const cliffUV = ([x, y, z], n) =>
    [384 + (abs(n[0]) > abs(n[2]) ? z : x) * 0.16, 2 + max(0, -y - 25) * 0.175 + 34 * rise(-y, 25, 150)];
  // In the spray and the phone reflection the silhouette comes through,
  // but individual brush marks are smaller than the moving ripples.
  function cliffs(c, P, B, obscured = false) {
    const m = rootM(), a = faces(c, P, m, { at: OFF }, B);
    if (!obscured && a.length) glaze(a, m, shale(), cliffUV, 0.72, LITE ? 37 : 23);
    return a;
  }

  // Sunlit crowns, deep undersides, exposed boughs and hanging vines. Each
  // tree still has its own trunk and follows the wind and the heart's call.
  const crowns = list(4, k => lazy(() => texture(384, 344, c => {
    const r = rng(498 + k * 269), bright = ['#c3de63', '#ffdb65', '#a2d77a', '#dee76a'][k];
    for (let i = -3; i <= 3; i++) {
      const x = 190 + i * 44, y = 128 + 28 * r();
      line(c, [[192, 270], [188 + i * 16, 208], [x, y]], '#3b2b33', 11);
      line(c, [[187, 265], [184 + i * 16, 206], [x, y]], '#956344', 3);
      for (let j = 0; j < 4; j++) {
        const a = x + 36 * (r() - 0.5), end = 187 + r() ** 2 * 124;
        c.strokeStyle = '#184938'; c.lineWidth = 1.3 + r(); c.beginPath(); c.moveTo(a, y);
        c.bezierCurveTo(a - 7, 196, a + 6, end - 38, a, end); c.stroke();
        for (let u = y; u < end; u += 7 + 8 * r()) dab(c, a - 3 + 7 * r(), u, 2, 4.5, r() - 0.5, r() < 0.3 ? bright : '#387545');
      }
    }
    for (let j = 0; j < 48; j++) {
      const a = j * 2.4, t = sqrt(r()), f = j / 48;
      const x = 188 + t * 132 * cos(a), y = 163 - f * 92 + t * 42 * sin(a) + abs(x - 192) * 0.29;
      const w = 27 + r() * 30, lo = tint('#073033', '#237044', f), hi = tint('#287648', bright, f);
      dab(c, x, y, w, w * 0.58, -0.12, fade(c, x - 10, y - w * 0.62, x + 5, y + w * 0.3, hi, lo));
      for (let i = 0; i < 67; i++) {
        const an = r() * tau, d = sqrt(r()), dx = w * cos(an) * d, dy = w * sin(an) * 0.62 * d, lit = unit(0.42 - dy / w - dx / (3 * w) + 0.42 * (r() - 0.5));
        const col = tint(lo, hi, lit), l = 1 + r() * 8;
        dab(c, x + dx, y + dy, l, l * 0.54, r() - 0.7, col);
        dab(c, x + dx - 3, y + dy - 2, l * 0.75, 1.5, -0.48, i % 8 ? col : tint(col, '#fff7a6', 0.48));
      }
    }
  })));
  function canopy(items, c, P, t, at, sway) {
    const centre = add(at, [0, t.s * 1.62, sway * t.s]), p = P.proj(centre);
    if (!p || p[2] < 45) return;
    const k = t.s * P.f / p[2], x = p[0], y = p[1];
    if (abs(x) > seen.x1 + 1.4 * k || abs(y) > seen.y1 + 1.58 * k) return;
    items.push({ d: away(P, centre) - t.s * 0.25, draw() {
      c.save();
      const tilt = (0.03 * sin(t.n) + sway * 0.32) * rise(k * detailScale, 50, 85);
      c.translate(x, y);
      if (tilt) c.rotate(tilt);
      c.globalAlpha *= rise(p[2], 45, 110);
      c.drawImage(crowns[t.k](), -1.23 * k, -0.93 * k, 2.46 * k, 2.2 * k); c.restore();
    } });
  }
  const groundClumps = list(3, k => lazy(() => texture(196, 96, c => {
    const r = rng(570 + k * 25);
    wash(c, 96, 78, 96, 18, '#092f2bbd');
    for (let i = 0; i < 125; i++) {
      const t = r() * 2 - 1, x = 97 + 79 * t, y = 76 + r() * 6, h = (8 + r() ** 2 * 67) * (1 - 0.85 * abs(t));
      const wind = 14 * (r() - 0.5) + t * 19, col = tint('#0a5340', '#e7ee63', (0.18 + 0.74 * r()) * (1 - h / 120));
      poly(c, [[x - 2, y], [x + wind * 0.26, y - h * 0.7], [x + wind, y - h], [x + 3, y]], col);
      if (i % 12 === 0) {
        const petal = ['#ffe69b', '#ff9578', '#fff9ea'][k];
        for (let j = 0; j < 5; j++) dab(c, x + wind + cos(j * 1.26) * 3, y - h + sin(j * 1.26) * 2, 2.8, 1.9, j, petal);
        disc(c, x + wind, y - h, 1.8, '#d9762a');
      }
    }
  })));
  const brush = lazy(() => {
    const r = rng(6812), bank = [];
    for (let i = 0; i < 540; i++) {
      const x = r() * 3600 - 1800, z = r() * 3800 - 2000;
      if (lakeD(x,z) < 1.05 || (z < -175 && abs(riverX(z) - x) < 92) || hypot(x,z) > rim(atan2(x,-z)) * 0.96) continue;
      bank.push({x, z, y: top(x,z), s: 28 + 55 * r(), k: i % 3, n: i});
    }
    return bank;
  });
  function undergrowth(items, c, P, T) {
    for (const t of brush()) {
      const at = I([t.x, t.y, t.z]), p = P.proj(at);
      if (!p || p[2] < 75 || p[2] > 2150) continue;
      const s = t.s * P.f / p[2];
      if (abs(p[0]) > seen.x1 + s || abs(p[1]) > seen.y1 + s) continue;
      const a = rise(p[2], 75, 210) * (1 - rise(p[2], 1340, 2150));
      items.push({ d: away(P, at), draw() {
        // Distant grasses sway by a fraction of a pixel. Shift the
        // clump there and ease into a pivot at its roots up close.
        const wind = 0.063 * sin(T * 1.6 + t.n) + 0.32 * swell(T, t.x, t.z);
        const pivot = rise(s * detailScale, 30, 52);
        c.save(); c.globalAlpha *= a; c.translate(p[0] + wind * s * 0.4 * (1 - pivot), p[1]);
        if (pivot) c.rotate(wind * pivot);
        c.drawImage(groundClumps[t.k](), -s, -s * 0.8, s * 2, s); c.restore();
      } });
    }
  }
  LATER.push(...crowns, ...groundClumps, brush, turf, shale);


  // ---- The stone lion: a carved head with a lock in its crown. Its mouth is the island's spring. ----
  const stoneTex = k => mats.matte(['#b99b74', '#93745a', '#dfbb80', '#655154'][k], { rim: 0.14 });
  const stoneM = lazy(() => {
    const s0 = stoneTex(0), s1 = stoneTex(1), s2 = stoneTex(2), s3 = stoneTex(3), n = LITE ? 9 : 13;
    return join(facet(along([[-90, 118, 110, 122, 3], [10, 112, 108, 124, 3], [44, 92, 86, 130, 3]], 14, 3, s1)), ...list(n, i => { const a = (i / (n - 1) - 0.5) * tau * 0.8; return move(petal(98, 27, 20, i % 2 ? s0 : s3, s2), { at: [sin(a) * 78, 128 + cos(a) * 80, -20 + 9 * (i % 2)], turn: [0.25, 0, -a] }); }),
      ...pair(d => facet(move(block0(66, 44, 40, s2, { bevel: 7 }), { at: [d * 34, 90, -66] }))), facet(move(block0(44, 66, 38, s0, { bevel: 8 }), { at: [0, 116, -64] })), move(petal(30, 20, 10, s3), { at: [0, 142, -92], turn: [PI, 0, 0] }), ...pair(d => facet(move(block0(66, 20, 34, s2, { bevel: 5 }), { at: [d * 46, 176, -52], turn: [0.1, 0, d * 0.2] }))), ...pair(d => CONE(26, 9, stoneTex(2), [d * 26, 92, -78], [PI, 0, 0])), move(block0(150, 40, 130, s3, { bevel: 8 }), { at: [0, -36, -10] }),
      move(block0(78, 16, 60, GOLD, { bevel: 3 }), { at: [0, 226, 14] }), move(block0(60, 6, 34, mats.matte('#1c1712'), { bevel: 0 }), { at: [0, 239.5, 14] }));
  });
  const jawM = lazy(() => join(facet(move(block0(104, 30, 74, stoneTex(0), { bevel: 7 }), { at: [0, -30, -36] })), ...pair(d => CONE(20, 8, stoneTex(2), [d * 38, -2, -62], [0, 0, 0]))));
  const MOUTH = [0, 58, -100], jawDrop = T => 0.02 + 0.52 * rise(T, 8.6, 10.4), lookS = lazy(() => list(9, i => mats.glow(tint('#4a4038', '#ffd060', i / 8))));
  // Sunburst inlays follow the ridges of the carving and of the living mane.
  // Everything stays in the face list, including when a paw crosses a tooth.
  function chasing(chips, stone = false) {
    for (const f of chips) {
      if (!f.line || f.box[2] - f.box[0] < 5 || f.box[3] - f.box[1] < 5 || f.det) continue;
      const size = max(f.box[2] - f.box[0], f.box[3] - f.box[1]);
      if (size < (LITE ? 22 : 13) || size > 970) continue;
      const seed = f.f.v[0] * 13 + f.f.v[1];
      f.det = { draw(c) {
        const p = f.line(), area = abs(space.area(p)), w = area / size;
        const pixels = area * detailScale ** 2;
        if (w < 2.5 || pixels < (stone ? 95 : 115)) return;
        const mid1 = p.reduce((a, v) => [a[0] + v[0] / p.length, a[1] + v[1] / p.length], [0, 0]);
        const inset = k => p.map(([x, y]) => [lerp(x, mid1[0], k), lerp(y, mid1[1], k)]);
        const weight = clamp(w * 0.08, 0.6, 3.2);
        c.save(); c.globalAlpha *= rise(size, 12, 34) * rise(pixels, stone ? 95 : 115, stone ? 235 : 290);
        if (stone) {
          const g = fade(c, ...p[0], ...p[1], '#63444457', '#fff2ba2c', '#07332d4d');
          poly(c, p, g, '#30173053', weight);
          if (w > 7 && pixels > 340) {
            const q = inset(0.16);
            line(c, q, '#372c3580', weight * 1.3);
            line(c, inset(0.215), '#fff4b589', weight * 0.6);
            const r = rng(seed);
            for (let i = 0; i < min(18, w * 0.5, floor(pixels / 200)); i++) {
              const k = i % p.length, v = r(), h = sqrt(r());
              const x = lerp(mid1[0], lerp(p[k][0], p[(k + 1) % p.length][0], v), h);
              const y = lerp(mid1[1], lerp(p[k][1], p[(k + 1) % p.length][1], v), h);
              dab(c, x, y, weight * r(), weight * 0.34, i, i % 3 ? '#212a2a4d' : '#ffefad95');
            }
          }
        } else {
          poly(c, p, fade(c, ...p[0], ...p[1], '#fffcd556', '#fffad500', '#610f354a'), '#51142658', 0.65);
          if (p.length === 3 && w > 4) {
            const [a, b, d] = inset(0.16);
            poly(c, [a, [lerp(a[0], b[0], 0.28), lerp(a[1], b[1], 0.28)], d], '#fff6ac80');
            line(c, inset(0.27), '#fffad590', min(1.7, weight));
          }
        }
        c.restore();
      } };
    }
    return chips;
  }

  function goldwork(c, P, at, wake) {
    const p = (x, y, z) => P.proj(add(at, [x, y, z]));
    const k = P.f / away(P, at);
    const stroke = (pts, col, w) => { if (pts.every(Boolean)) line(c, pts, col, w * k); };
    const inlay = (pts, col) => {
      if (!pts.every(Boolean)) return;
      poly(c, pts, col, '#3a2529', 4.1 * k);
      poly(c, pts, col, '#e8b857', 1.8 * k);
    };
    // Jade channels on the two muzzle blocks, a gold sun above the bridge.
    for (const d of sides) {
      const cheek = (x, y) => p(d * x, y, -86.3);
      const chain = [[10, 99], [37, 99], [54, 106], [54, 123], [36, 123], [30, 116], [38, 109], [46, 110]];
      const q = chain.map(a => cheek(...a));
      stroke(q, '#35252b', 6); stroke(q, '#eac16e', 4); stroke(q, '#235453', 2.3);
      for (let i = 0; i < 3; i++) {
        const a = cheek(13 + i * 5, 121 - i * 4);
        if (a) disc(c, ...a.slice(0, 2), 1.5 * k, '#382329');
      }
    }
    inlay([[0, 181], [12, 172], [0, 150], [-12, 172]].map(([x, y]) => p(x, y, -84)), tint('#216260', '#f49228', wake));
    const sun = p(0, 169, -85);
    if (sun) disc(c, sun[0], sun[1], k * 4, tint('#edc174', '#fffac2', wake));
    // Teeth point down to the lip. The same five studs sit under the key.
    for (let i = -2; i <= 2; i++) {
      const x = i * 22;
      inlay([[x - 7, -16], [x, -8], [x + 7, -16], [x, -24]].map(([u, y]) => p(u, y, -75.3)), ['#187169','#286381','#b32c26','#f5e5ba','#2d2e3a'][i + 2]);
    }
  }
  const ledge = lazy(() => texture(440, 440, c => {
    const r = rng(581);
    c.translate(220, 220);
    wash(c, 0, 20, 170, 148, '#34202ee0');
    for (let i = 0; i < 850; i++) {
      const a = r() * tau, rad = 208 * sqrt(r()), x = cos(a) * rad, y = sin(a) * rad;
      dab(c, x, y, 0.5 + r() * 8, 0.7 + r() * 2, -0.2, i % 2 ? '#f9dbaa61' : '#341a393e');
      if (rad > 175) dab(c, x, y, 4 + r() * 17, 1 + r() * 6, a + PI / 2, i % 4 ? '#27594294' : '#8bb438b0');
    }
    for (const rad of [126, 164, 171]) {
      c.lineWidth = 3; c.strokeStyle = '#352233ad'; c.beginPath(); c.arc(0, 0, rad, 0, tau); c.stroke();
      c.lineWidth = 1; c.strokeStyle = '#ffe2a1ab'; c.beginPath(); c.arc(0, 0, rad + 2, 0, tau); c.stroke();
    }
    for (let i = 0; i < 36; i++) {
      c.rotate(tau / 36);
      poly(c, [[-8, 142],[0, 131],[8, 142],[0, 160]], i % 3 ? '#4a343983' : '#e7ab47cb', '#ffdc8aab', 1.4);
    }
  }));
  function summit(items, c, P, B, rock) {
    const at = I(rock.at), faces1 = faces(c, P, rock.M, { at }, B);
    const peak = rock.at[0] === ROCK[0] && rock.at[2] === ROCK[2];
    if (faces1.length) glaze(faces1, rock.M, shale(), ([x,y,z],n) =>
      [384 + (abs(n[0]) > abs(n[2]) ? z : x) * 0.68, 65 + (1 - y / (peak ? 128 : 870)) * 217], 0.58, LITE ? 28 : 18);
    const eagle = rock.at[0] === PEAK[0] && rock.at[2] === PEAK[1];
    if (eagle || peak) for (const f of faces1) if (f.n >= 7 && f.f.n[1] > 0.98 && f.box[2] - f.box[0] > 65) {
      f.det = { draw(b) {
        const q = f.line();
        b.save(); b.beginPath(); for (const p of q) b.lineTo(...p); b.closePath(); b.clip();
        if (eagle) {
          const p = P.proj(add(at, [0, 860, 0]));
          if (p) {
            const k = P.f / p[2];
            wash(b, p[0], p[1], k * 62, k * 19, '#302344b8');
            for (const d of sides) wash(b, p[0] + d * 17 * k, p[1] + 2 * k, k * 16, k * 6, '#271529aa');
          }
        } else sheet(b, P, (u, v) => add(at, [(u - 0.5) * 440, 128, (0.5 - v) * 440]), ledge(), { alpha: true, nu: 3, nv: 3 });
        b.restore();
      } };
    }
    items.push(...faces1);
  }
  LATER.push(ledge);

  function stoneFaces(items, c, P, B, T) {
    const at = I(HEADAT), wake = T < 8 ? rise(T, 7.2, 8.6) : 1; items.push(...chasing(faces(c, P, stoneM(), { at }, B), true));
    const angle = (at[2] - P.pos[2]) / away(P, at);
    if (angle > 0.42 && away(P, at) < 3400) items.push({ d: away(P, add(at, [0, 145, -106])) - 35, draw() {
      c.save(); c.globalAlpha *= rise(angle, 0.42, 0.79) * (1 - rise(away(P, at), 1800, 3400));
      goldwork(c, P, at, wake); c.restore();
    } });
    items.push(...faces(c, P, jawM(), { at: add(at, [0, 82, -28]), R: turn(-jawDrop(T), 0, 0) }, B));
    const m = add(at, [0, 78, -82]); if (P.pos[2] < at[2] - 40) items.push({ d: away(P, m) + 30, draw: () => { const o = jawDrop(T) * 62; flat(c, P, [[-46, 90, -50], [46, 90, -50], [44, 78 - o, -52], [-44, 78 - o, -52]].map(p => add(at, p)), '#1a1210'); } });
    for (const d of sides) { const p = add(at, [d * 46, 160, -70]); if (P.pos[2] < at[2]) items.push({ d: away(P, p) - 34, draw: () => { flat(c, P, [[-20, 3], [0, 11], [20, 6 * 1], [16, -7], [-14, -8]].map(([x, y]) => add(p, [d * x, y, -2 + abs(x) * 0.3])), tint('#153437', '#ffda62', wake), '#452837', 2.2 * P.f / away(P, p)); if (wake > 0.05) lay(c, () => spot(c, P, add(p, [0, 0, -8]), 64, ember, 0.56 * wake)); } }); }
  }

  // Paint the lake in its own plane. The bank, foam and surface glints
  // have the same depth as the swimming shark. One small, bounded clip.
  function lagoon(c, P, T, edge) {
    if (away(P, I([LAKE[0], 4, LAKE[1]])) > 2600) return;
    const path = onStage(edge);
    if (path.length < 3) return;
    c.save(); c.beginPath(); for (const p of path) c.lineTo(...p); c.closePath(); c.clip();
    const center = P.proj(I([LAKE[0], 4, LAKE[1]]));
    if (center && center[2] > 60) wash(c, center[0], center[1], 390 * P.f / center[2], 176 * P.f / center[2], '#075997ac');
    for (let i = 0; i < some(230); i++) {
      const a = noise(i + 2) * tau, d = sqrt(noise(i + 74));
      const p = P.proj(I([LAKE[0] + cos(a) * d * 470 + 4 * sin(i + T), 4, LAKE[1] + sin(a) * d * 380]));
      if (!p || p[2] < 50 || abs(p[0]) > seen.x1 + 150 || abs(p[1]) > seen.y1) continue;
      const k = P.f / p[2], w = 0.5 + 0.44 * sin(i + T * 2);
      dab(c, p[0], p[1], (3 + noise(i) * 31) * k, 0.72 * k, -0.03, i % 3 ? rgba('#f1ffde', w * 0.75) : '#0d4c835c');
    }
    line(c, path, '#dbfff05e', 17); line(c, path, '#fbffcfca', 4); c.restore();
  }

  // Threadlike clear streaks between broad curtains of blue. Wrap the
  // brushwork vertically so a long section can run past the lens.
  const cascade = lazy(() => texture(512, 640, c => {
    const r = rng(7351);
    c.fillStyle = fade(c, 0, 0, 512, 0, '#167aaa9c', '#0e92adb9', '#36ccc8ab', '#167aaa9c');
    c.fillRect(0,0,512,640);
    for (let i = 0; i < 370; i++) {
      const x = 3 + r() * 506, y = r() * 640, l = 18 + r() ** 2 * 520, w = 0.55 + r() ** 3 * 5.2;
      const col = ['#2cc5e2b2', '#0b5b945c', '#f9ffffd1', '#92efffb3', '#28679c8e'][i % 5];
      for (const yy of [y, y - 640]) {
        c.strokeStyle = fade(c, x, yy, x, yy + l, col.slice(0,7) + '00', col, col.slice(0,7) + '00');
        c.lineWidth = w; c.beginPath(); c.moveTo(x, yy);
        c.bezierCurveTo(x + 1, yy + 0.3 * l, x - 5, yy + 0.8 * l, x, yy + l); c.stroke();
      }
    }
    for (let i = 0; i < 950; i++) {
      const x = r() * 512, y = r() * 640, a = 0.2 + 1.56 * r();
      dab(c, x, y, a, a * (1.28 + r() ** 2 * 9), 0, '#f2fffea3');
    }
  }));
  function veilWater(c, P, O, T, X, Y) {
    const p = P.proj(O);
    if (!p) return;
    const k = P.f / p[2], w = k * 506, h = k * 858;
    c.save(); c.globalAlpha = 0.84;
    for (let i = -3; i < 3; i++) {
      const x = p[0] + w * i;
      if (x > X || x + w < -X) continue;
      const y = p[1] + h * frac(T * (0.84 + 0.13 * noise(i)) + noise(i * 3));
      for (let j = y - ceil((y + Y) / h) * h; j < Y; j += h) c.drawImage(cascade(), x, j, w, h);
    }
    c.restore();
    wash(c, p[0], p[1], X * 1.12, Y, '#024e8275');
  }
  const droplet = lazy(() => texture(48, 48, c => {
    const g = c.createRadialGradient(20, 22, 3, 24, 24, 21);
    for (const [pos, col] of [[0,'#91eaff50'],[0.64,'#86c9f088'],[0.93,'#f3fffedd'],[1,'#ffffff00']]) g.addColorStop(pos, col);
    disc(c, 24, 24, 22, g);
    dab(c, 15, 13, 7, 3.8, -0.63, '#ffffffed'); dab(c, 32, 34, 4, 2.6, -0.6, '#edfffc');
  }));
  // Keep the centre of the spray open to see the expression on each face.
  function surf(c, P, at, age, radius, T) {
    const a = rise(age, -0.1, 0.13) * (1 - rise(age, 0.29, 1.04));
    if (!a) return;
    const p = P.proj(at); if (!p) return;
    const k = P.f / p[2], r = radius * k;
    c.save(); c.translate(p[0], p[1]); c.globalAlpha *= a;
    for (let i = 0; i < some(68, 0.68); i++) {
      const t = i * 2.4 + age * 0.07, u = (0.85 + noise(i) * 0.36) * r;
      const l = r * (0.22 + 0.59 * noise(i * 7)) * (0.6 + age), width = 0.025 + noise(i * 5) * 0.11;
      const pt = (d, a) => [d * cos(a), d * sin(a)];
      const pts = [pt(u, t), pt(u + l * 0.52, t + 0.05), pt(u + l, t - 0.01), pt(u + l * 0.48, t + width), pt(u * 0.91, t + width)];
      poly(c, pts, i % 2 ? '#d9ffff95' : '#49bde37c');
      line(c, pts.slice(0,3), '#f8ffffbf', k * (1.3 + noise(i) * 2));
      const [x,y] = pt(u + l * 1.18, t);
      disc(c, x, y, (1.6 + 2.7 * sin(T + i) ** 2) * k, '#e7ffffdd');
    }
    c.restore();
  }
  LATER.push(cascade, droplet);

  // ---- Water that falls off the edge. lip: where it leaves; dir: outward; lag: 0 falls, 1 streams upward as the island drops away. ----
  function fall(c, P, lip, dir, w, len, T, { lag = 0, a = 1, spread = 1.4, n = LITE ? 5 : 8, push = 30 } = {}) {
    if (a <= 0.01) return; const S = [dir[2], 0, -dir[0]], K = LITE ? 9 : 13, at = (x, s) => { const u = s / len, k = 1 + spread * u; return [lip[0] + S[0] * x * k + dir[0] * (6 + push * sqrt(s / 60)), lip[1] - s * (1 - 1.55 * lag * min(1, u * 1.6 + 0.15)) + 10 * sin(s / 90 - T * 3 + x), lip[2] + S[2] * x * k + dir[2] * (6 + push * sqrt(s / 60))]; };
    const g0 = P.proj(at(0, 0)), g1 = P.proj(at(0, len)) || P.proj(at(0, len * 0.5)); if (!g0 && !g1) return; const A = g0 || [g1[0], g1[1] - 900], Z = g1 || [A[0], A[1] + 900], y1 = abs(Z[1] - A[1]) < 4 ? A[1] + 4 : Z[1];
    for (let i = 0; i < n; i++) {
      const x0 = ((i + 0.02) / n - 0.5) * w, x1 = ((i + 0.98) / n - 0.5) * w, L = [], R = []; for (let k = 0; k <= K; k++) { const s = (k / K) ** 1.5 * len * (0.82 + 0.18 * noise(i * 3)), wv = w * 0.05 * sin(s / 130 - T * 2.2 + i * 2) * min(1, s / 200), p = P.proj(at(x0 + wv, s)), q = P.proj(at(x1 + wv, s)); if (p && q) { L.push([p[0], p[1]]); R.push([q[0], q[1]]); } }
      if (L.length < 2) continue; const c0 = i % 3 === 1 ? '#37b6da' : i % 3 ? '#edffff' : '#7ae4ed', g = c.createLinearGradient(A[0], A[1], A[0], y1); g.addColorStop(0, rgba(c0, 0.92 * a)); g.addColorStop(0.55, rgba(c0, 0.6 * a)); g.addColorStop(1, rgba(c0, 0)); poly(c, [...L, ...R.reverse()], g);
      if (len > 40 && L.length > 3 && push > 2) {
        const k = clamp(w * P.f / max(120, away(P, lip)) / n, 0.8, 25);
        if (k * detailScale < 2) continue;
        line(c, L, rgba(white, 0.58 * a), 0.23 * k);
        line(c, R, rgba('#f9ffff', 0.29 * a), 0.32 * k);
      }
    }
    c.beginPath(); for (let i = 0; i < some(64); i++) { const u = frac(noise(i * 3) + T * (0.32 + 0.16 * noise(i))), s = u * u * len, x = (noise(i * 7) - 0.5) * w * 0.96, p = P.proj(at(x, s)), q = P.proj(at(x, s + 30 + 170 * u)); if (p && q) { c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); } } c.strokeStyle = rgba(white, 0.62 * a); c.lineWidth = clamp(3.4 * P.f / max(120, away(P, lip)), 0.8, 9); c.stroke();
  }
  const FALLS = lazy(() => [{ p: [-rim(-1.25) * sin(1.25) + 20, -20, -rim(-1.25) * cos(1.25)], a: -1.25, w: 210, l: 1700 }, { p: [rim(1.0) * sin(1.0) - 10, -20, -rim(1.0) * cos(1.0)], a: 1.0, w: 150, l: 1500 }, { p: [rim(2.3) * sin(2.3), -20, -rim(2.3) * cos(2.3)], a: 2.3, w: 170, l: 1500 }, { p: [-rim(-2.5) * sin(2.5), -20, -rim(-2.5) * cos(2.5)], a: -2.5, w: 170, l: 1500 }]);
  const lagAt = T => hold(T, 101, 103.5, 113.5, 117);
  function falls(c, P, T, near1, dry) {
    const lag = lagAt(T), open = rise(T, 10.2, 11.6);
    for (const q of FALLS()) { const dir = [sin(q.a), 0, -cos(q.a)], lip = I(q.p), side = dot(dir, sub(P.pos, lip)) > 0; if (side === near1) fall(c, P, lip, dir, q.w, q.l * (T > 112.2 ? lerp(1, 1.5, rise(T, 112, 118)) : 1), T, { lag }); }
    if ((P.pos[2] < OFF[2] + BROW + 60) === near1 && open > 0 && !dry) fall(c, P, I(add(HEADAT, MOUTH)), [0, 0, -1], 74, (T > 167.2 ? 3300 : T > 112.2 ? 2500 : 1700) * open, T, { lag, spread: 2.6, push: 44 });
  }

  // The same three banks seen at different distances. The light breaks on
  // the left edges. Quiet, long streaks above the peaks leave room for faces.
  const banks = list(3, i => lazy(() => texture(512, 288, c => {
    const r = rng(732 + i * 55);
    wash(c, 256, 164, 256, 118, '#7174aebe');
    for (let j = 0; j < 35; j++) {
      const x = 76 + r() * 360, y = 75 + 76 * (j / 35) + 61 * abs(x - 256) / 180;
      const w = 18 + r() * 56, h = 0.93 * w, k = j / 35;
      const shadow = tint('#ae9cc4', '#7a88b3', k), sun = tint('#fffeee', '#ffcaac', k);
      const g = fade(c, x - w / 3, y - h, x + w * 0.28, y + h * 0.75, sun, '#f8d4ca', shadow, shadow);
      dab(c, x, y, w, h, 0, g);
      for (let u = 0; u < 24; u++) {
        const a = r() * PI + PI, rad = r() * w * 0.26;
        const cx = x + cos(a) * w * 0.84, cy = y + sin(a) * h * 0.82;
        dab(c, cx, cy, rad, rad, 0, fade(c, cx, cy - rad, cx, cy + rad, rgba(sun, 0.88), '#f7d7d282', '#fad6c700'));
      }
    }
    for (let j = 0; j < 84; j++) {
      const x = 55 + r() * 405, y = 180 + r() * 56;
      dab(c, x, y, 12 + 54 * r(), r() * 7, -0.05, '#f1d4d14b');
    }
    c.globalCompositeOperation = 'destination-in';
    c.fillStyle = fade(c, 0, 124, 0, 257, white, '#ffffffde', '#ffffff46', '#ffffff00');
    c.fillRect(0, 0, 512, 288);
    c.fillStyle = fade(c, 0, 0, 512, 0, '#ffffff00', white, white, white, '#ffffff00');
    c.fillRect(0, 0, 512, 288);
  })));
  const maresTails = lazy(() => texture(1024, 364, c => {
    const r = rng(929);
    for (let i = 0; i < 73; i++) {
      const x = r() * 1024, y = 349 - 300 * r() ** 2, w = 32 + 180 * r();
      for (let j = 0; j < 17; j++) {
        const cx = x + (r() - 0.5) * w, cy = y - r() ** 2 * w * 0.11 - 0.09 * (cx - x);
        dab(c, cx, cy, r() * w * 0.62, 0.36 + r() * 3.3, -0.09, i % 3 ? '#fff9d821' : '#ffb39b1b');
      }
    }
    c.globalCompositeOperation = 'destination-in';
    c.fillStyle = fade(c, 0, 0, 1024, 0, '#ffffff00', white, white, white, '#ffffff00'); c.fillRect(0, 0, 1024, 364);
  }));
  function skyPaint(c, P, T, X, Y, up) {
    const h = P.horizon;
    if (h < -Y - 40 || h > Y + 660) return;
    const delta = frac(P.yaw * 6 / tau - T * 0.0024) * 820;
    c.save(); c.globalAlpha *= 0.83;
    for (let x = -delta - 1640; x < X; x += 820) c.drawImage(maresTails(), x, h - 409, 1060, 406);
    if (up) {
      for (let i = 0; i < 13; i++) {
        const p = farPoint(P, i * tau / 13 + 0.0015 * T, 0.008 + 0.033 * sin(i));
        if (!p || abs(p[0]) > X + 560) continue;
        const w = 392 + 300 * noise(i * 7), v = w * (0.23 + noise(i) * 0.15);
        c.globalAlpha = 0.85; c.drawImage(banks[i % 3](), p[0] - w / 2, p[1] - v * 0.76, w, v);
      }
    }
    c.restore();
  }
  LATER.push(maresTails, ...banks);


  // ---- Sky and clouds. One look for morning above the clouds (up 1), one for the dawn under them (up 0). ----
  const dayAt = T => T < ACT2 ? rise(T, 26, 40) : 1;
  const skyCols = (T, up) => { const d = dayAt(T), low = ['#29294e', '#575b91', '#ee8a81', '#ffcb89'].map((c, i) => tint(c, ['#234593', '#649edb', '#ffa573', '#ffe5a1'][i], d)), high = ['#162450', '#215fa6', '#64c5ed', '#ffdaac']; return low.map((c, i) => tint(c, high[i], up)); };
  // Only the soft distance goes through this reusable canvas. Composite
  // overlapping banks here, then scale once behind the sharp foreground.
  let skyCard;
  function backdrop(b, P, T, X, Y, up, draw) {
    const scale = LITE ? 0.23 : 0.3;
    const w = ceil(2 * X * scale), h = ceil(2 * Y * scale);
    if (!b.canvas || b.canvas.width <= w * 1.2) {
      sky(b, P, T, X, Y, up); draw(b); return;
    }
    if (!skyCard || skyCard.canvas.width !== w || skyCard.canvas.height !== h)
      skyCard = texture(w, h, () => {}).getContext('2d');
    skyCard.setTransform(w / (2 * X), 0, 0, h / (2 * Y), w / 2, h / 2);
    sky(skyCard, P, T, X, Y, up);
    draw(skyCard);
    b.drawImage(skyCard.canvas, -X, -Y, 2 * X, 2 * Y);
  }
  function sky(b, P, T, X, Y, up) {
    const h = P.horizon, q = skyCols(T, up), g = b.createLinearGradient(0, h - 1300, 0, h + 30); q.forEach((c, i) => g.addColorStop([0, 0.5, 0.84, 1][i], c)); b.fillStyle = g; b.fillRect(-X * 1.3, -Y * 1.3, 2.6 * X, 2.6 * Y);
    skyPaint(b, P, T, X, Y, up);
    const s = P.proj([P.pos[0] + SUN[0] * 5e4, P.pos[1] + lerp(-0.02, SUN[1] * 0.62, up > 0.5 ? 1 : rise(T, 28, 48)) * 5e4, P.pos[2] + SUN[2] * 5e4]); if (s) { lay(b, () => { glow(b, s[0], s[1], 620, '#ffb060', 0.5); glow(b, s[0], s[1], 260, '#ffe0a0', 0.8); }); disc(b, s[0], s[1], 44, '#fff6dc'); }
  }
  const SUN = norm([-0.62, 0.42, -0.66]);
  const CLOUDS = lazy(() => list(LITE ? 66 : 120, i => { const a = i * 2.39996, r = 700 + 11500 * ((i + 0.5) / (LITE ? 66 : 120)) ** 0.72; return { x: sin(a) * r, z: -cos(a) * r, y: DECK + 260 * (noise(i * 3) - 0.5), r: 620 + 260 * noise(i) + r * 0.1, k: i % 3, n: i }; }));
  // The cloud sea; near1: only what is nearer than the island's middle, or only the rest. under: seen from below.
  function clouds(b, P, T, X, Y, near1, dI, part = 0) {
    const under = P.pos[1] < DECK, q = []; for (const s of CLOUDS()) { const hole = part * Math.exp(-((hypot(s.x, s.z) / 2300) ** 4)), p = [s.x * (1 + 0.5 * hole) + 60 * sin(T * 0.05 + s.n), s.y - (under ? 0 : 200 * hole), s.z * (1 + 0.5 * hole)], v = P.proj(p); if (!v || v[2] < 260 || (v[2] < dI) !== near1) continue; const r = s.r * P.f / v[2]; if (abs(v[0]) > X + r * 2.05 || abs(v[1]) > Y + r) continue; q.push([v[2], v[0], v[1], r, s.k, s.n]); }
    q.sort((a, c) => c[0] - a[0]); for (const [d, x, y, r, k, n] of q) {
      const w = min(3200, r * (2.65 + noise(n * 5) * 1.4)), h = w * (0.22 + noise(n * 13) * 0.16);
      if (abs(x) > X + w / 2 || abs(y) > Y + h * 0.52) continue;
      b.save(); b.globalAlpha *= unit((d - 260) / 700) * (under ? 0.7 : 0.96);
      b.drawImage(banks[k](), x - 0.5 * w, y - h * 0.52, w, h); b.restore();
    }
  }
  function cloudFloor(b, P, X, Y) { const h = P.horizon; if (P.pos[1] < DECK) return; const g = b.createLinearGradient(0, h - 6, 0, h + 1320); g.addColorStop(0, '#f9d9b5'); g.addColorStop(0.25, '#ebacac'); g.addColorStop(0.85, '#827da9'); g.addColorStop(1, '#685c96'); b.fillStyle = g; b.fillRect(-X * 1.3, h - 2, X * 2.6, max(Y * 3, Y * 1.4 - h)); }
  const mist = (c, X, Y, a, col = '#f8e8e0') => { if (a > 0.004) { c.fillStyle = rgba(col, min(1, a)); c.fillRect(-X * 1.3, -Y * 1.3, 2.6 * X, 2.6 * Y); } };

  // ---- The part calls. CALLS: when a ring crosses the island, and whom it reaches. It runs in from the brow. ----
  const VC = 900, CALLS = [[57.6, [PEAK[0], PEAK[1]]], [66.4, [LAKE[0], LAKE[1]]], [75.4, [GROVE[0], GROVE[2]]], [82, [ROCK[0], ROCK[2]]]].map(([t, [x, z]]) => t - hypot(x, z - BROW) / VC);
  const swell = (T, x, z) => { let s = 0; const d = hypot(x, z - BROW); for (const t0 of CALLS) { const R = (T - t0) * VC; if (R > -300 && R < 4600) s += Math.exp(-(((d - R) / 150) ** 2)); } const r2 = (T - 88.7) * 1300; if (r2 > 0 && r2 < 4600) s += 1.6 * unit(r2 / 500) * Math.exp(-(((hypot(x - ROCK[0], z - ROCK[2]) - r2) / 200) ** 2)); return s; };
  function ringOnIsle(c, P, T) {
    lay(c, () => { for (const t0 of CALLS) for (const [lag, al] of [[0, 1], [70, 0.5]]) { const R = (T - t0) * VC - lag; if (R < 20 || R > 4200) continue; const n = LITE ? 44 : 72; let run = [], z = 0; const flush = () => { if (run.length > 1) { const k = P.f / (z / run.length); line(c, run, rgba(ember, 0.36 * al), clamp(56 * k, 3, 60)); line(c, run, rgba('#fff0c0', 0.85 * al), clamp(11 * k, 1.2, 14)); } run = []; z = 0; };
      for (let i = 0; i <= n; i++) { const a = (i / n - 0.5) * PI * 1.1, x = sin(a) * R, z1 = BROW + cos(a) * R, [pa, r] = polarOf(x, z1), s = r < rim(pa) * 0.99 ? P.proj(I([x, max(lakeD(x, z1) < 1 ? 6 : 0, top(x, z1)) + 8, z1])) : null; if (s && s[2] > 30) { run.push([s[0], s[1]]); z += s[2]; } else flush(); } flush(); } });
  }

  // Trailing plants hide the join between turf and cut rock at the
  // spring. Root each mat on the rim, with a clear channel for the water.
  const fringe = list(3, k => lazy(() => texture(208, 192, c => {
    const r = rng(1247 * k);
    for (let i = 0; i < 47; i++) {
      const x = 13 + r() * 180, f = sin(PI * x / 208);
      const h = 23 + (16 + 120 * r() ** 4) * f, a = (r() - 0.5) * 10;
      line(c, [[x, 13], [x + a, h]], '#193734', 1 + r() * 2.6);
      for (let j = 0; j < 24; j++) {
        const y = r() ** 2 * h, w = (0.5 + 5 * r()) * (1 - y / (1.4 * h));
        const col = tint('#063a35', '#bdd742', (0.22 + r() * 0.78) * (1 - y / (1.6 * h)));
        dab(c, x + y * a / h + (r() - 0.5) * 9, 13 + y, 1.3 * w, w, r() * PI, col);
      }
    }
  })));
  function vines(c, P) {
    const facing = BROW + OFF[2] - P.pos[2];
    if (facing < 80 || P.pos[1] > OFF[1] + 300 || facing > 2400) return;
    c.save();
    for (const side of sides) for (let i = 0; i < 10; i++) {
      const a = side * (0.032 + i * 0.042), d = rim(a), x = sin(a) * d, z = -cos(a) * d;
      const p = P.proj(I([x, top(x, z), z]));
      if (!p || p[2] < 90) continue;
      const w = (88 + 62 * noise(i + side)) * P.f / p[2];
      if (abs(p[0]) > seen.x1 + w || abs(p[1]) > seen.y1 + w) continue;
      c.globalAlpha = rise(facing, 80, 300) * (1 - rise(facing, 1200, 2400)) * (1 - rise(P.pos[1] - OFF[1], 80, 300));
      c.drawImage(fringe[(i + side + 1) % 3](), p[0] - w * 0.46, p[1] - w * 0.09, w, w * 0.92);
    }
    c.restore();
  }
  LATER.push(...fringe);


  function isle(b, P, T, B, X, Y, items, o = {}) {
    const above1 = P.pos[1] > OFF[1] - 40, place = { at: OFF }; falls(b, P, T, false, o.dry);
    const small = () => {
      for (const q of CRAGS()) summit(items, b, P, B, q); stoneFaces(items, b, P, B, T);
      for (const t of WOODS()) { const w = swell(T, t.x, t.z), sway = 0.03 * sin(T * 0.9 + t.n) + 0.24 * w, at = I([t.x, t.y, t.z]); items.push(...faces(b, P, trunkM(), { at, scale: t.s }, B)); canopy(items, b, P, t, at, sway); }
      if (!o.far) undergrowth(items, b, P, T);
      if (!o.far) for (const t of TUFTS()) { const at = I([t.x, t.y, t.z]); if (away(P, at) < 1500) items.push(...faces(b, P, tuftM()[t.k], { at, R: turn(-0.1 * sin(T * 1.6 + t.n) - 0.5 * swell(T, t.x, t.z), t.n, 0), scale: t.s }, B)); }
    };
    if (!above1) { if (!o.belly) { small(); paint(items); } paint([...cliffs(b, P, B, o.dry), ...faces(b, P, spikeM(), place, B)]); falls(b, P, T, true, o.dry); return; }
    if (!o.inside) paint([...faces(b, P, spikeM(), place, B), ...cliffs(b, P, B)]); const grass = faces(b, P, topM(), place, B);
    paint(o.far ? grass : glaze(grass, topM(), turf(), turfUV, 1, LITE ? 28 : 17)); water(b, P, T); ringOnIsle(b, P, T); if (T > 62.8 && T < 73.4) lakeRings(b, P, T); small(); paint(items); if (!o.inside) vines(b, P); falls(b, P, T, true);
  }
  function water(b, P, T) {
    const n = 34, ringp = k => list(n, i => { const a = i / n * tau, w = k * (1 + 0.05 * sin(a * 3) + 0.03 * sin(a * 7)); return I([LAKE[0] + cos(a) * LAKE[2] * w, 4, LAKE[1] + sin(a) * LAKE[3] * w]); });
    flat(b, P, ringp(1.07), '#d8c890'); const q = flat(b, P, ringp(1), p => { let a = 1e9, z = -1e9; for (const v of onStage(p)) { a = min(a, v[1]); z = max(z, v[1]); } return fade(b, 0, a, 0, z, '#60beb9', '#47bdd8', '#116199'); });
    if (q) lagoon(b, P, T, q);
    const { L, R } = RIVER(), wide = (a, z) => add(a, sub(a, z), 0.16); for (let i = 0; i < L.length - 1; i++) flat(b, P, [wide(L[i], R[i]), wide(R[i], L[i]), wide(R[i + 1], L[i + 1]), wide(L[i + 1], R[i + 1])].map(I), '#d2c48c', '#d2c48c', 1.4); for (let i = 0; i < L.length - 1; i++) flat(b, P, [L[i], R[i], R[i + 1], L[i + 1]].map(I), '#24a2b9', '#24a2b9', 1.4);
    if (!q) return; for (let i = 0; i < some(46); i++) { const a = noise(i * 3) * tau, r = 0.9 * sqrt(noise(i * 5)), x = LAKE[0] + cos(a) * r * LAKE[2] + 16 * sin(T * 0.5 + i), z = LAKE[1] + sin(a) * r * LAKE[3], l = 26 + 46 * noise(i); seg(b, P, I([x - l, 6, z]), I([x + l, 6, z]), rgba('#fff4e0', 0.28 + 0.24 * sin(T * 1.4 + i)), 1.6); }
    for (let i = 0; i < some(26); i++) { const u = frac(noise(i * 3) + T * 0.12), z = lerp(LAKE[1] - 330, HEADAT[2], u), x = riverX(z) + (noise(i * 7) - 0.5) * 80; seg(b, P, I([x, top(x, z) + 8, z]), I([riverX(z - 60) + x - riverX(z), top(x, z - 60) + 8, z - 60]), rgba(white, 0.5), 2); }
  }
  const lightI = (T, o = {}) => lamps({ sun: { dir: SUN, col: '#ffe2ba', power: 0.98 }, amb: 0.44, sky: '#a7d8ff', ground: '#81658b', rim: '#ffdf9b', env: 1.04, haze: ['#e8d8e0', 2600, 11000, 0.62], points: o.points || [] });
  LATER.push(topM, rootM, spikeM, CRAGS, trunkM, WOODS, tuftM, TUFTS, RIVER, stoneM, jawM, FALLS, CLOUDS);
  // ---- The five animals. Each is a jointed body of enamelled plates with two living eyes; front is -z, soles on y = 0. ----
  // A body laid along z: sections [how far forward, half width, half height, lift, squareness], back to front.
  // m may be a function (round, along): round 0 is the belly, 0.5 the back.
  const along = (sec, n, rows, m, o) => move(loft(sec.map(([s, w, h, y = 0, e = 2.2]) => ({ y: s, rx: w, rz: h, z: y, e }))).mesh(less(n, 7), less(rows, 3, 0.7), m, o), { turn: [-PI / 2, 0, 0] });
  const limb = (sec, n, m) => loft(sec.map(([y, x, z, dz = 0]) => ({ y, rx: x, rz: z, z: dz, e: 2.5 }))).mesh(less(n, 6), sec.length - 1, m);
  // A pointed plate with a ridge (mane, tuft, claw, feather): it grows from the origin along +y, its face to -z.
  function petal(len, w, thick, m, m2 = m, belly = 0.42) {
    const V = [[-w * 0.5, 0, 0], [w * 0.5, 0, 0], [w, len * belly, 0], [0, len, 0], [-w, len * belly, 0], [0, len * belly * 0.9, -thick], [0, len * belly * 0.9, thick * 0.6]], F = [];
    for (let i = 0; i < 5; i++) { const a = i, b = (i + 1) % 5; F.push({ v: [b, a, 5], m: i === 2 || i === 1 ? m2 : m }, { v: [a, b, 6], m }); }
    return outward({ V, F });
  }
  // Flat faces, every one turned away from the middle.
  const outward = M => { const m = facet(M); let c0 = [0, 0, 0]; for (const v of M.V) c0 = add(c0, v, 1 / M.V.length); return { V: m.V, F: m.F.map(f => { const q = f.v.reduce((s, i) => add(s, M.V[i], 1 / f.v.length), [0, 0, 0]); return dot(f.n, sub(q, c0)) < 0 ? { ...f, v: [...f.v].reverse(), n: mul3(f.n, -1) } : f; }) }; };
  const mul3 = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const blob = (at, r, m, n = 10, rows = 6) => move(ball(1, m, n, rows), { at, scale: r });
  const pair = f => sides.map(f), both = M => [M, mirror(M)];
  const enamel = (col, o) => mats.paint(col, { rim: 0.36, spec: 0.74, ...o });
  const INK = mats.plastic('#1b1a20'), IVORY = enamel('#f6ead0'), GOLD = mats.metal('#ffc344', { metal: 0.65 }), SILVER = mats.metal('#d1e6ff', { metal: 0.7 }), GUM = mats.matte('#8a2a34'), TONGUE = mats.matte('#e06a70');
  // bones: [name, the bone it hangs on, where, mesh]. eyes: { at, n (which way it looks), s, col, lid }.
  function creature(bones, o) {
    const at0 = Object.fromEntries(bones.map(b => [b[0], b]));
    function solve(pl, pose = {}) {
      const s = pl.scale || 1, J = {}; for (const [b, up, h] of bones) { const r = pose[b], q = up ? J[up] : null, R0 = q ? q.R : pl.R || turn(...(pl.turn || [0, 0, 0])); J[b] = { at: q ? add(q.at, app(q.R, h), s) : add(pl.at, app(R0, add(h, pose.root || [0, 0, 0])), s), R: r ? mul(R0, turn(r[0], r[1], r[2])) : R0, s: s * (r?.[3] || 1) }; }
      if (pl.stand) { let low = Infinity; for (const [b, p] of o.soles) low = min(low, at3(J[b].at, J[b].R, s, p)[1]); const dy = pl.at[1] - low; for (const b in J) J[b].at = [J[b].at[0], J[b].at[1] + dy, J[b].at[2]]; }
      return J;
    }
    return { bones: bones.filter(b => b[3]), at0, solve, ...o };
  }
  // The heart and the installed vents share a bezel. Leave the gaps open
  // for the lamp, and turn the brass out of sight with the face of the vent.
  function bezel(c, P, at, R, s, sign, heat) {
    const v = dot(app(R, [0, 0, -1]), norm(sub(P.pos, at))), k = s * P.f / away(P, at);
    if (v < 0.15 || k < 0.42) return;
    const pt = (x, y) => P.proj(at3(at, R, s, [sign * x, y, -5.75]));
    const path = q => q.map(([x,y]) => pt(x,y));
    const rim = path([[-16, 13], [16, 13], [12, -13], [-14, -13], [-16, 13]]);
    if (rim.some(p => !p)) return;
    c.save(); c.globalAlpha *= rise(v, 0.15, 0.58) * rise(k, 0.42, 1);
    const gild = fade(c, ...rim[0].slice(0,2), ...rim[2].slice(0,2), '#fff5c5', '#b46129', '#ffe193', '#935338');
    line(c, rim, '#321d23', 2.2 * k); line(c, rim, gild, 1.16 * k);
    for (const y of [7.5, 0.5, -6.5]) {
      const bar = path([[-12, y + 1.4], [12, y + 1.4], [11, y - 1.35], [-11, y - 1.35]]);
      if (bar.some(p => !p)) continue;
      poly(c, bar, fade(c, ...bar[0].slice(0,2), ...bar[1].slice(0,2), '#83746a', '#fff6c5', '#b7d8ea', '#576e96', '#eead68'));
      line(c, bar.slice(0,2), rgba('#fff9bd', 0.5 + 0.5 * heat), k * 0.62);
    }
    for (const [x,y] of [[-13,10.6],[13,10.6],[-11,-10.6],[9.6,-10.6]]) {
      const p = pt(x, y);
      if (!p) continue;
      disc(c, p[0], p[1], 1.28 * k, '#180e19');
      disc(c, p[0], p[1] - k * 0.28, 0.78 * k, '#fede82');
    }
    c.restore();
  }

  // Paint into the same pupil opening as the lids. Highlights are in the
  // upper hemisphere even while a head is looking down or rolling over.
  function iris(c, pt, col, x, y, w, h) {
    const ring = (a, r) => pt(x + cos(a) * w * r, y + sin(a) * h * r);
    for (let i = 0; i < 26; i++) {
      const a = i * tau / 26;
      const ray = [ring(a, 1.07), ring(a - 0.11, 1.62 + noise(i) * 0.25), ring(a + 0.08, 1.49)];
      if (ray.every(Boolean)) poly(c, ray, i % 3 ? rgba(deep(col, 0.77), 0.42) : '#ffffeaa0');
    }
    const edge = list(28, i => ring(i * tau / 28, 1.12));
    if (edge.every(Boolean)) poly(c, edge, '#260f33e6');
  }
  // Short whiskers sit on the muzzle, not on the screen. Roll them away
  // as the cheek turns under the nose.
  function whiskers(items, c, P, H, lion) {
    for (const d of sides) {
      const p = (x,y,z) => at3(H.at, H.R, H.s, [x * d, y, z]);
      const cheek = p(lion ? 15 : 14, -15, lion ? -98 : -83);
      const z = lion ? -102 : -86, k = H.s * P.f / away(P, cheek);
      const a = dot(app(H.R, [d * 0.67, 0, -0.74]), norm(sub(P.pos, cheek)));
      if (k < 0.4 || a < 0.08) continue;
      items.push({ d: away(P, cheek) - 11 * H.s, draw() {
        c.save(); c.globalAlpha *= rise(k, 0.4, 1.7) * rise(a, 0.08, 0.55);
        for (let i = 0; i < 3; i++) {
          const y = -11 - 3.6 * i, root1 = 12 + (i === 1 ? 4 : 0);
          const q = [p(root1, y, z), p(29, y + 2 - i, z + 2), p(46 - 2 * i, y + 3 - 3.6 * i, z + 5)].map(P.proj);
          if (q.some(a => !a)) continue;
          disc(c, q[0][0], q[0][1], max(0.73, k * 1.1), '#693341');
          line(c, q, '#59253aa3', 0.7 * k);
          line(c, q.slice(1), '#fff9d5c9', 0.46 * k);
        }
        c.restore();
      } });
    }
  }


  const eyeOf = (c, P, E, J, d, e) => { // e: { open, slant, look: [x, y], wide }
    const H = J.head, n = app(H.R, [E.n[0] * d, E.n[1], E.n[2]]), p0 = at3(H.at, H.R, H.s, [E.at[0] * d, E.at[1], E.at[2]]), vis = dot(n, norm(sub(P.pos, p0))); if (vis < 0.08) return;
    const up = app(H.R, [0, 1, 0]), U = norm(cross(up, n)), V = cross(n, U), sd = dot(U, app(H.R, [d, 0, 0])) > 0 ? 1 : -1, s = E.s * H.s * (e.wide || 1), pt = (x, y) => P.proj(add(add(p0, U, x * s * sd), V, y * s)); // x runs outward, away from the nose
    const N = 9, top = x => 0.86 * sqrt(max(0, 1 - x * x)) + 0.1 * x, bot = x => -0.66 * sqrt(max(0, 1 - x * x)) + 0.1 * x, open = unit(e.open), lidY = x => lerp(-0.5, 0.95, open) + (e.slant || 0) * (x + 0.2) * 0.9, sq = (f, g) => { const q = []; for (let i = 0; i <= N; i++) { const x = i / N * 2 - 1; q.push(pt(x, f(x))); } for (let i = N; i >= 0; i--) { const x = i / N * 2 - 1; q.push(pt(x, g(x))); } return q.some(v => !v) ? null : q; };
    const rim = sq(x => top(x) * 1.28 + 0.05, x => bot(x) * 1.3 - 0.04); if (!rim) return; poly(c, rim, '#17141a');
    const sk = sq(x => top(x) * 1.08, x => bot(x) * 1.08); if (!sk) return; poly(c, sk, E.lid);
    if (open < 0.07) { const q = []; for (let i = 0; i <= N; i++) { const x = i / N * 2 - 1; q.push(pt(x, -0.32 - 0.2 * (1 - x * x) * (e.glad ? -2 : 1))); } line(c, q, '#17141a', max(1.2, s * 0.2 * P.f / away(P, p0))); return; }
    const low = x => max(bot(x), e.glad ? -0.34 + 0.3 * (1 - x * x) * e.glad : -9), q = sq(x => max(low(x), min(top(x), lidY(x))), low); if (!q) return;
    c.save(); c.beginPath(); q.forEach((v, i) => i ? c.lineTo(v[0], v[1]) : c.moveTo(v[0], v[1])); c.closePath(); c.clip();
    const all1 = sq(x => 1.2, x => -1.2); if (all1) poly(c, all1, fade(c, ...(pt(0, 0.9) || [0, 0]).slice(0, 2), ...(pt(0, -0.8) || [0, 1]).slice(0, 2), deep(E.col, 0.76), E.col, light(E.col, 0.76)));
    const lx = clamp(e.look?.[0] || 0, -0.5, 0.5), ly = clamp(e.look?.[1] || 0, -0.4, 0.4), round1 = (cx, cy, rx, ry, col) => { const o = []; for (let i = 0; i < 12; i++) o.push(pt(cx + cos(i / 12 * tau) * rx, cy + sin(i / 12 * tau) * ry)); if (!o.some(v => !v)) poly(c, o, col); };
    if (s * P.f / away(P, p0) > 5) iris(c, pt, E.col, lx * sd - 0.06, ly + 0.04,
      E.slit ? 0.24 : 0.4 + 0.1 * (e.big || 0), 0.52 + 0.1 * (e.big || 0));
    round1(lx * sd - 0.06, ly + 0.04, E.slit ? 0.24 + 0.12 * (e.big || 0) : 0.4 + 0.1 * (e.big || 0), 0.52 + 0.1 * (e.big || 0), '#120d14'); round1(lx * sd + 0.14 * sd, ly + 0.28, 0.15, 0.17, white); round1(lx * sd - 0.2 * sd, ly - 0.2, 0.08, 0.08, rgba(white, 0.8)); c.restore();
    line(c, q.slice(0, N + 1), '#17141a', max(1, s * 0.12 * P.f / away(P, p0)));
  };
  // All of one animal for a scene's list. face1: { open, slant, look, ... } for both eyes, or { L, R }.
  // What stands out of the water at height Y, as a mesh of the world.
  function outOf(M, j, Y) {
    const V = M.V.map(v => at3(j.at, j.R, j.s, v)), F = []; if (V.every(v => v[1] < Y)) return null; for (const f of M.F) {
      const q = f.v, n = q.length, low = q.filter(i => V[i][1] < Y).length; if (low === n) continue; if (!low) { F.push(f.n ? { ...f, n: app(j.R, f.n) } : { ...f, N: f.N.map(a => app(j.R, a)) }); continue; }
      const v = []; for (let i = 0; i < n; i++) { const a = V[q[i]], b = V[q[(i + 1) % n]]; if (a[1] >= Y) v.push(q[i]); if ((a[1] < Y) !== (b[1] < Y)) { V.push(mid(a, b, (Y - a[1]) / (b[1] - a[1]))); v.push(V.length - 1); } } if (v.length > 2) F.push({ v, m: f.m, n: app(j.R, f.n || f.N[0]) });
    } return { V, F };
  }
  function beastFaces(items, c, P, B, C, J, face1 = {}, o = {}) {
    if (o.water !== undefined) { for (const [b, , , M] of C.bones) { const W = outOf(M, J[b], o.water); if (W) items.push(...faces(c, P, W, {}, B)); } if (J.head.at[1] < o.water - 20) return; }
    else for (const [b, , , M] of C.bones) if (!o.hide?.has(b)) {
      const parts = faces(c, P, M, { at: J[b].at, R: J[b].R, scale: J[b].s }, B, o);
      if (b === 'mane' || b[0] === 'w' && C.name === 'eagle' || C.name === 'shark' && b !== 'head') chasing(parts);
      items.push(...parts);
    }
    if (!o.hide?.has('head') && (C.name === 'lion' || C.name === 'tiger')) whiskers(items, c, P, J.head, C.name === 'lion');
    if (!o.hide?.has('head')) for (const d of sides) { const e = { open: 1, ...face1, ...(d > 0 ? face1.L : face1.R) }, p = at3(J.head.at, J.head.R, J.head.s, [C.eye.at[0] * d, C.eye.at[1], C.eye.at[2]]); items.push({ d: away(P, p) - (C.eye.near || 14) * J.head.s, draw: () => eyeOf(c, P, C.eye, J, d, e) }); }
  }
  // Four legs, a chest, hips and a tail. q: a, b (leg lengths), w, h (body), L (hips' length), r (leg), coat, low, trim, paw.
  function fourLegs(q) {
    const { a, b, w, h, L, r, coat, low, trim } = q, H = [], n = 13, back = typeof coat === 'function' ? coat : () => coat;
    const up = limb([[14, r * 1.1, r * 1.5], [-a * 0.2, r * 1.35, r * 1.75], [-a * 0.65, r * 1.05, r * 1.25], [-a, r * 0.8, r * 0.9]], 9, q.leg || back(0.5, 0.5)), lowL = limb([[6, r * 0.86, r * 0.95], [-b * 0.35, r * 0.84, r * 0.95], [-b * 0.8, r * 0.7, r * 0.75], [-b, r * 0.86, r * 0.86]], 9, low);
    const cuff = move(lathe([[r * 0.98, 0], [r * 1.12, 5], [r * 1.12, 13], [r * 0.95, 18]], 10, trim), { at: [0, -b * 0.93, 0] }), disc1 = d => move(lathe([[0, 0], [r * 1.15, 0], [r * 1.02, 6], [r * 0.45, 9], [0, 9]], 10, trim, { hard: false }), { at: [d * r * 1.2, -a * 0.12, 0], turn: [0, 0, -d * PI / 2] });
    const paw = join(move(along([[-r * 0.8, r * 0.7, r * 0.5, 0], [0, r * 1.05, r * 0.72, 0], [r * 0.9, r * 1.12, r * 0.55, -r * 0.1], [r * 1.35, r * 0.7, r * 0.3, -r * 0.24]], 9, 3, q.paw || low), { at: [0, -r * 0.45, 0] }), ...(q.hoof ? [] : [-0.55, 0, 0.55].map(x => move(petal(r * 0.55, r * 0.17, r * 0.16, INK), { at: [x * r, -r * 0.72, -r * 1.05], turn: [-PI / 2 - 0.25, 0, 0] }))));
    const cs = [[-46, w * 0.86, h * 0.86], [-6, w * 0.98, h * 0.98, 1], [34, w * 1.05, h * 1.08, 4 + (q.hump || 0)], [66, w * 0.96, h * 1.0, 8 + (q.hump || 0) * 0.7], [92, w * 0.6, h * 0.68, 14]], hs = [[-L - 26, w * 0.34, h * 0.4, 6], [-L, w * 0.8, h * 0.82, 2], [-L * 0.55, w * 0.94, h * 0.92, 1], [0, w * 0.86, h * 0.86], [34, w * 0.8, h * 0.8]];
    const bones = [['chest', null, [0, 0, 0], join(along(cs, n, 7, (u, v) => back(u, v * 0.5 + 0.5)), ...(q.onChest || []))], ['hips', 'chest', [0, 0, 44], along(hs, n, 7, (u, v) => back(u, v * 0.5))]];
    let t = 'hips', p = [0, h * 0.42, L + 14]; q.tail.forEach((M, i) => { bones.push(['tail' + i, t, p, M]); t = 'tail' + i; p = [0, 0, q.tl]; });
    for (const [s, d] of [['L', 1], ['R', -1]]) { bones.push(['fu' + s, 'chest', [d * w * 0.82, -h * 0.28, -48], join(up, disc1(d))], ['fl' + s, 'fu' + s, [0, -a, 0], join(lowL, cuff)], ['fp' + s, 'fl' + s, [0, -b, 0], paw], ['hu' + s, 'hips', [d * w * 0.78, -h * 0.2, L * 0.62], join(move(up, { scale: [1.12, 1, 1.25] }), disc1(d * 1.12))], ['hl' + s, 'hu' + s, [0, -a, 0], join(lowL, cuff)], ['hp' + s, 'hl' + s, [0, -b, 0], paw]); }
    bones.push(...q.head); const f = -r * 0.98;
    return creature(bones, { ...q.o, kind: 'four', hgt: a + b + r + h * 0.28, soles: [...['fpL', 'fpR', 'hpL', 'hpR'].flatMap(k => [[k, [0, f, -r]], [k, [0, f, r * 0.6]]]), ['chest', [0, -h * 1.02, -30]], ['hips', [0, -h * 0.94, 30]]] });
  }
  const CONE = (l, r, m, at, t) => move(lathe([[r, 0], [r * 0.62, l * 0.5], [0, l]], 6, m), { at, turn: t });
  const lionC = lazy(() => {
    const red = enamel('#dc2132'), dark = enamel('#931534'), amber = enamel('#f2a332'), rust = enamel('#d2602a');
    const mane = (n, r0, len, w, z, tip, m, m2, off) => list(n, i => { const a = (i + off) / n * tau, big = 1 + 0.16 * -cos(a); return move(petal(len * big, w, 9, m, m2), { at: [sin(a) * r0, cos(a) * r0 * 1.02, z], turn: [tip, 0, -a] }); }); // the turn goes lean, tip, so the plate points outward and back
    const tip = (M, k) => ({ V: M.V.map(v => [v[0], v[1], v[2] + max(0, hypot(v[0], v[1]) - 44) * k]), F: M.F }), k = LITE ? 9 : 13;
    const head = join(along([[-14, 40, 42], [18, 47, 47, 2], [46, 43, 40, 0], [66, 31, 30, -6]], 13, 5, red), along([[48, 29, 22, -13], [78, 28, 19, -15], [98, 20, 13, -13], [104, 10, 6, -11]], 11, 4, IVORY), move(petal(30, 13, 5, INK), { at: [0, 6, -98], turn: [PI / 2 + 0.9, 0, 0], scale: [1, 0.8, 1] }), blob([0, -2, -103], [11, 7, 6], INK, 8, 5),
      move(petal(62, 15, 7, GOLD), { at: [0, 16, -66], turn: [0.95, 0, 0] }), ...pair(d => move(petal(30, 13, 6, red, amber), { at: [d * 30, 36, -10], turn: [0.1, 0, -d * 0.5] })), ...pair(d => CONE(17, 5, white1, [d * 15, -26, -84], [PI, 0, 0])), ...pair(d => move(petal(34, 8, 5, amber), { at: [d * 18, 27, -58], turn: [0.5, 0, -d * 1.1] })));
    const jaw = join(along([[0, 25, 8], [34, 23, 8, -1], [54, 14, 6, 0]], 10, 3, IVORY), move(block0(34, 3, 44, GUM, { bevel: 0 }), { at: [0, 5.5, -22] }), move(block0(18, 3, 34, TONGUE, { bevel: 0 }), { at: [0, 8, -24] }), ...pair(d => CONE(12, 4, white1, [d * 11, 6, -46], [0, 0, 0])), move(petal(34, 12, 7, amber, rust), { at: [0, -4, -34], turn: [PI - 0.5, 0, 0] }));
    return fourLegs({ a: 78, b: 70, w: 52, h: 54, L: 88, r: 19, coat: (u, v) => u < 0.16 || u > 0.84 ? amber : red, low: dark, paw: IVORY, trim: GOLD, tl: 44, onChest: [move(petal(70, 26, 12, GOLD, amber), { at: [0, 26, -84], turn: [PI - 0.35, 0, 0] })],
      tail: [tube([[0, 0, 0], [0, 0, 46]], u => 9 - 2 * u, 7, red), tube([[0, 0, 0], [0, 0, 46]], u => 7 - u, 7, red), join(tube([[0, 0, 0], [0, 0, 30]], 6, 7, red), move(petal(58, 17, 15, amber, rust), { at: [0, 0, 22], turn: [-PI / 2, 0, 0] }))],
      head: [['neck', 'chest', [0, 34, -66], along([[-20, 44, 46], [20, 42, 46], [56, 38, 42]], 12, 3, rust)], ['mane', 'neck', [0, 14, -46], join(tip(join(...mane(k, 30, 88, 19, 16, 0, rust, amber, 0.5)), 0.75), tip(join(...mane(k, 34, 62, 16, -4, 0, amber, enamel('#ffc44e'), 0)), 0.5))], ['head', 'neck', [0, 16, -52], head], ['jaw', 'head', [0, -26, -42], jaw]],
      o: { name: 'lion', eye: { at: [27, 13, -58], n: [0.5, 0.12, -0.86], s: 13.5, col: '#ffb52a', lid: '#b83428', near: 17 } } });
  });
  const white1 = mats.paint('#fffaf0');
  const tigerC = lazy(() => {
    const w0 = enamel('#f4f2ee'), ink = enamel('#25252e'), ice = mats.metal('#8fc4e8', { metal: 0.35 }), pink = mats.matte('#f09aa8');
    const stripe = (x, y, z, l, w, t) => move(petal(l, w, 3, ink), { at: [x, y, z], turn: t });
    const head = join(along([[-16, 42, 42], [16, 52, 49, 3], [44, 48, 43, 1], [64, 33, 32, -5]], 13, 5, w0), along([[48, 28, 20, -14], [70, 26, 17, -16], [84, 15, 10, -14]], 11, 3, white1), blob([0, -5, -86], [9, 6, 5], pink, 8, 5),
      ...pair(d => join(move(blob([0, 0, 0], [19, 21, 8], ink, 9, 6), { at: [d * 36, 46, -8] }), move(blob([0, 0, 0], [12, 14, 6], pink, 8, 5), { at: [d * 36, 45, -13] }))), stripe(0, 40, -52, 34, 6, [1.0, 0, 0]), ...pair(d => stripe(d * 14, 42, -44, 28, 5, [0.9, 0, -d * 0.25])), ...pair(d => stripe(d * 53, 4, -26, 26, 6, [0.2, 0, d * 1.45])), ...pair(d => stripe(d * 53, -14, -24, 24, 6, [0.2, 0, d * 1.2])), ...pair(d => move(petal(34, 11, 6, white1, w0), { at: [d * 40, -14, -18], turn: [-0.6, 0, -d * 2.1] })), ...pair(d => CONE(11, 3.6, white1, [d * 12, -27, -72], [PI, 0, 0])));
    const jaw = join(along([[0, 24, 8], [28, 21, 8], [44, 12, 6]], 10, 3, white1), move(block0(32, 3, 34, GUM, { bevel: 0 }), { at: [0, 5.5, -17] }), move(block0(16, 3, 28, TONGUE, { bevel: 0 }), { at: [0, 8, -20] }));
    const band = (u, v) => u < 0.2 || u > 0.8 ? white1 : (v * 14.02 | 0) % 2 ? ink : w0, ring1 = i => mats1[i % 2], mats1 = [w0, ink];
    return fourLegs({ a: 70, b: 62, w: 46, h: 48, L: 80, r: 18, coat: band, leg: w0, low: w0, paw: white1, trim: ice, tl: 40, tail: list(4, i => join(tube([[0, 0, 0], [0, 0, 42]], 8 - i * 0.6, 7, ring1(i)), i === 3 ? blob([0, 0, 42], [8, 8, 12], ink, 8, 5) : { V: [], F: [] })),
      head: [['neck', 'chest', [0, 30, -62], along([[-20, 38, 40], [18, 37, 40], [48, 36, 38]], 11, 3, (u, v) => v > 0.35 && v < 0.7 && u > 0.2 && u < 0.8 ? ink : w0)], ['head', 'neck', [0, 16, -46], head], ['jaw', 'head', [0, -26, -36], jaw]],
      o: { name: 'tiger', eye: { at: [28, 11, -56], n: [0.5, 0.1, -0.86], s: 16.5, col: '#5cc8ff', lid: '#d8d6d4', near: 18 } } });
  });
  const bisonC = lazy(() => {
    const coal = enamel('#34323e'), wool = mats.matte('#5c3c2c', { rim: 0.25 }), wool2 = mats.matte('#6e4a34', { rim: 0.25 }), sn = mats.matte('#4a3a3a');
    const shag = (at, r, seed, n = 9) => { const M = ball0(1, wool, LITE ? 7 : n, LITE ? 5 : 6); return move(facet({ V: M.V.map((v, i) => mul3(v, 0.84 + 0.3 * noise(i * 3.7 + seed))), F: M.F.map((f, i) => ({ ...f, m: i % 3 ? wool : wool2 })) }), { at, scale: r }); };
    const horn = d => tube(list(LITE ? 6 : 9, i => { const u = i / (LITE ? 5 : 8); return [d * (34 + 62 * sin(u * 2.0)), 26 + 74 * u * u - 6 * u, -8 - 26 * u]; }), u => 13 * (1 - u) ** 0.8 + 1, 8, SILVER);
    const head = join(along([[-14, 42, 46], [26, 43, 44, -8], [62, 34, 34, -22], [88, 29, 25, -30], [98, 20, 16, -30]], 12, 5, coal), shag([0, 30, -14], [47, 34, 42], 3), blob([0, -28, -97], [21, 15, 8], sn, 9, 5), ...pair(d => blob([d * 9, -26, -104], [4.6, 4, 3], INK, 6, 4)), horn(1), horn(-1), ...pair(d => move(petal(36, 11, 6, coal, wool2), { at: [d * 42, 8, -4], turn: [0, -d * 0.3, -d * 1.9] })), move(petal(56, 16, 8, GOLD), { at: [0, 10, -62], turn: [0.55, 0, 0] }));
    const jaw = join(along([[0, 25, 12], [38, 22, 10, 2], [50, 13, 7, 4]], 10, 3, sn), move(petal(56, 20, 13, wool, wool2), { at: [0, -6, -22], turn: [PI - 0.15, 0, 0] }));
    return fourLegs({ a: 60, b: 52, w: 62, h: 64, L: 84, r: 22, hump: 16, coat: coal, low: coal, paw: mats.metal('#6a7078'), hoof: true, trim: SILVER, tl: 40, onChest: [shag([0, 34, -20], [70, 62, 74], 11, 12)], tail: [tube([[0, 0, 0], [0, 0, 42]], 6, 6, coal), join(tube([[0, 0, 0], [0, 0, 34]], 4.5, 6, coal), move(petal(36, 10, 9, wool), { at: [0, 0, 28], turn: [-PI / 2, 0, 0] }))],
      head: [['neck', 'chest', [0, 14, -66], along([[-24, 52, 56], [16, 47, 52], [44, 42, 46]], 11, 3, wool)], ['head', 'neck', [0, 2, -40], head], ['jaw', 'head', [0, -48, -44], jaw]],
      o: { name: 'bison', perch: [96, 78, -34], eye: { at: [35, 2, -50], n: [0.72, 0.1, -0.66], s: 12, col: '#c98a4a', lid: '#2c2a34', near: 18 } } });
  });
  const eagleC = lazy(() => {
    const y = enamel('#f4bf2c'), red = enamel('#d8482c'), cream = enamel('#fbf3dc'), beak = mats.paint('#ff9a2a', { spec: 0.6 });
    // A wing along +x: an arm with long feathers hanging back from it.
    const wing = (len, n, l0, l1, tipM) => join(move(along([[0, 11, 10], [len * 0.5, 12, 9], [len, 8, 7]], 8, 3, y), { turn: [0, -PI / 2, 0] }), ...list(n, i => { const u = (i + 0.5) / n; return move(petal(lerp(l0, l1, u), len / n * 0.72, 5, i % 2 ? y : red, tipM, 0.6), { at: [len * u, -2 - (i % 2) * 2, 4], turn: [-PI / 2 - 0.02, 0, 0] }); }), ...list(max(2, n - 2), i => move(petal(lerp(l0, l1, i / n) * 0.55, len / n * 0.8, 4, cream, y, 0.55), { at: [len * (i + 0.5) / max(2, n - 2), 5, 0], turn: [-PI / 2 + 0.05, 0, 0] })));
    const wa = wing(92, LITE ? 4 : 6, 84, 104, red), wb = wing(104, LITE ? 5 : 7, 106, 74, red);
    const head = join(along([[-16, 26, 28], [14, 32, 33, 3], [38, 29, 27, 2], [50, 18, 17, -2]], 12, 5, cream), along([[40, 14, 13, -3], [62, 12, 12, -4], [80, 7, 9, -10], [88, 2, 4, -19]], 9, 4, beak), ...list(5, i => move(petal(40 - 4 * abs(i - 2), 9, 5, i % 2 ? y : red), { at: [(i - 2) * 9, 30, 2], turn: [-0.9, 0, -(i - 2) * 0.16] })), ...pair(d => move(petal(30, 8, 5, y), { at: [d * 10, 16, -39], turn: [0.9, 0, -d * 1.0] })));
    const jaw = along([[0, 11, 5], [22, 8, 4], [32, 3, 2]], 8, 2, beak), leg = d => join(limb([[4, 13, 15], [-24, 10, 11], [-44, 6, 6]], 8, cream), limb([[-42, 5, 5], [-66, 5, 5]], 6, beak), ...[-0.5, 0, 0.5, PI].map(a => move(petal(24, 5, 5, beak, INK, 0.3), { at: [0, -66, 0], turn: [-PI / 2, a, 0] })));
    return creature([['chest', null, [0, 0, 0], along([[-78, 16, 14, 4], [-40, 36, 34], [0, 43, 41], [36, 36, 36, 2], [58, 24, 25, 6]], 12, 6, (u, v) => u < 0.2 || u > 0.8 ? cream : y)], ['tail0', 'chest', [0, 2, 66], join(...list(5, i => move(petal(84, 13, 4, i % 2 ? red : y, red, 0.7), { at: [(i - 2) * 9, 0, 0], turn: [-PI / 2, 0, 0] })).map((M, i) => move(M, { turn: [0, -(i - 2) * 0.17, 0] })))],
      ['wuL', 'chest', [32, 20, -24], wa], ['wlL', 'wuL', [90, 0, 0], wb], ['wuR', 'chest', [-32, 20, -24], mirror(wa)], ['wlR', 'wuR', [-90, 0, 0], mirror(wb)], ['legL', 'chest', [17, -26, 18], leg(1)], ['legR', 'chest', [-17, -26, 18], leg(-1)], ['neck', 'chest', [0, 14, -46], along([[-16, 26, 27], [14, 25, 26], [30, 23, 24]], 10, 3, cream)], ['head', 'neck', [0, 8, -28], head], ['jaw', 'head', [0, -12, -40], jaw]],
      { name: 'eagle', kind: 'bird', hgt: 92, soles: [['legL', [0, -69, 0]], ['legR', [0, -69, 0]]], eye: { at: [21, 9, -36], n: [0.72, 0.08, -0.68], s: 10.5, col: '#ffd23a', lid: '#e8dcc0', near: 13 } });
  });
  const sharkC = lazy(() => {
    const blue = enamel('#1976f5'), navy = enamel('#112c8b'), pale = enamel('#eef4fa'), coat = (u, v) => u < 0.23 || u > 0.77 ? pale : u > 0.4 && u < 0.6 ? navy : blue;
    const fin = (l, w, t) => petal(l, w, t, blue, navy, 0.3), teeth = (n, r, z, y, up) => list(n, i => { const a = (i / (n - 1) - 0.5) * 2.4; return CONE(9, 4, white1, [sin(a) * r, y, z - cos(a) * r * 1.25], [up ? 0 : PI, 0, 0]); });
    const head = join(along([[-44, 53, 50], [0, 57, 53], [44, 49, 43, 3], [84, 34, 27, 8], [112, 17, 13, 11], [122, 5, 4, 12]], 14, 7, coat), ...teeth(LITE ? 5 : 8, 27, -46, -16, false), move(block0(50, 4, 44, GUM, { bevel: 0 }), { at: [0, -20, -46] }), ...list(3, i => pair(d => move(petal(38, 3.4, 3, navy), { at: [d * 55, -16, -2 + i * 13], turn: [0.3, 0, d * 0.12] }))).flat());
    const jaw = join(along([[-4, 40, 13, 0], [30, 34, 12, 0], [56, 17, 8, 3]], 11, 3, pale), move(block0(44, 3, 44, GUM, { bevel: 0 }), { at: [0, 9, -24] }), ...teeth(LITE ? 5 : 7, 23, -14, 11, true));
    return creature([['chest', null, [0, 0, 0], move(fin(86, 28, 10), { at: [0, 44, 10], turn: [-0.5, 0, 0] })], ['head', 'chest', [0, 0, -10], head], ['jaw', 'head', [0, -32, -30], jaw], ['mid', 'chest', [0, 0, 30], along([[-86, 27, 29, 2], [-40, 41, 42, 1], [0, 51, 49], [20, 50, 48]], 13, 5, coat)], ['tail0', 'mid', [0, 1, 80], along([[-64, 6, 11, 3], [-30, 15, 19, 2], [0, 26, 28], [14, 27, 28]], 11, 4, coat)], ['tail1', 'tail0', [0, 3, 56], join(move(fin(96, 24, 7), { turn: [-0.75, 0, 0] }), move(fin(66, 20, 6), { turn: [PI + 0.6, 0, 0] }))], ['pL', 'chest', [46, -22, -4], move(fin(92, 25, 6), { turn: [0, -PI / 2 + 0.5, 0] })].slice(0, 3).concat([move(fin(92, 25, 6), { turn: [-PI / 2, -PI / 2 - 0.5, 0] })]), ['pR', 'chest', [-46, -22, -4], mirror(move(fin(92, 25, 6), { turn: [-PI / 2, -PI / 2 - 0.5, 0] }))]],
      { name: 'shark', kind: 'fish', hgt: 50, soles: [['chest', [0, -52, 0]]], eye: { at: [40, 14, -62], n: [0.8, 0.16, -0.58], s: 13, col: '#7ff0ff', lid: '#1f62ba', near: 13 } });
  });
  const HERD = { lion: lionC, tiger: tigerC, bison: bisonC, eagle: eagleC, shark: sharkC };

  // ---- How they move. A pose is { bone: [tip, yaw, lean, size] }; tip lifts a head and swings a leg forward. ----
  const mixP = (a, b, u) => { if (u <= 0) return a; if (u >= 1) return b; const o = {}; for (const k in { ...a, ...b }) { const p = a[k] || [0, 0, 0], q = b[k] || [0, 0, 0]; o[k] = [0, 1, 2].map(i => lerp(p[i] || 0, q[i] || 0, u)); o[k].push(lerp(p[3] || 1, q[3] || 1, u)); } return o; };
  const plus = (a, b, k = 1) => { const o = { ...a }; for (const n in b) { const p = a[n] || [0, 0, 0]; o[n] = [0, 1, 2].map(i => (p[i] || 0) + k * (b[n][i] || 0)); o[n].push((p[3] || 1) * (1 + k * ((b[n][3] || 1) - 1))); } return o; };
  const legs4 = (f, h) => ({ fuL: f, fuR: f, huL: h, huR: h });
  const STAND = { fuL: [-0.08, 0, 0.03], fuR: [-0.08, 0, -0.03], flL: [0.1, 0, 0], flR: [0.1, 0, 0], huL: [0.32, 0, 0.03], huR: [0.32, 0, -0.03], hlL: [-0.5, 0, 0], hlR: [-0.5, 0, 0], hpL: [0.18, 0, 0], hpR: [0.18, 0, 0], neck: [0.35, 0, 0], head: [-0.3, 0, 0], tail0: [0.9, 0, 0], tail1: [-0.35, 0, 0], tail2: [-0.4, 0, 0], tail3: [-0.4, 0, 0] };
  const LIE = { ...STAND, fuL: [-0.62, 0, 0.12], fuR: [-0.62, 0, -0.12], flL: [2.1, 0, 0], flR: [2.1, 0, 0], fpL: [-1.35, 0, 0], fpR: [-1.35, 0, 0], huL: [1.25, 0, 0.3], huR: [1.25, 0, -0.3], hlL: [-2.75, 0, 0], hlR: [-2.75, 0, 0], hpL: [1.5, 0, 0], hpR: [1.5, 0, 0], tail0: [0.1, 0.5, 0], tail1: [0, 0.5, 0], tail2: [0, 0.4, 0], tail3: [0, 0.3, 0] };
  const CROUCH = { ...STAND, chest: [-0.16, 0, 0], hips: [0.02, 0, 0], fuL: [-0.75, 0, 0.1], fuR: [-0.75, 0, -0.1], flL: [1.35, 0, 0], flR: [1.35, 0, 0], fpL: [-0.45, 0, 0], fpR: [-0.45, 0, 0], huL: [0.75, 0, 0.12], huR: [0.75, 0, -0.12], hlL: [-1.2, 0, 0], hlR: [-1.2, 0, 0], hpL: [0.6, 0, 0], hpR: [0.6, 0, 0], neck: [0.2, 0, 0], head: [0, 0, 0], tail0: [0.35, 0, 0], tail1: [0.3, 0, 0], tail2: [0.4, 0, 0], tail3: [0.4, 0, 0] };
  const LEAP = { ...STAND, chest: [0.12, 0, 0], hips: [-0.16, 0, 0], fuL: [1.25, 0, 0.1], fuR: [1.0, 0, -0.1], flL: [0.15, 0, 0], flR: [0.3, 0, 0], fpL: [0.3, 0, 0], fpR: [0.3, 0, 0], huL: [-0.95, 0, 0.1], huR: [-0.75, 0, -0.1], hlL: [-0.35, 0, 0], hlR: [-0.5, 0, 0], hpL: [-0.6, 0, 0], hpR: [-0.6, 0, 0], neck: [0.3, 0, 0], head: [-0.05, 0, 0], tail0: [0.2, 0, 0], tail1: [0.15, 0, 0], tail2: [0.15, 0, 0], tail3: [0.1, 0, 0] };
  const SPLAY = { ...STAND, fuL: [0.7, 0, 1.1], fuR: [0.9, 0, -1.0], flL: [0.3, 0, 0.2], flR: [0.1, 0, -0.3], huL: [-0.5, 0, 0.9], huR: [-0.3, 0, -1.0], hlL: [-0.2, 0, 0.3], hlR: [-0.4, 0, -0.2], neck: [0.5, 0, 0], head: [0.1, 0, 0], tail0: [1.4, 0, 0], tail1: [0.4, 0, 0], tail2: [0.2, 0.3, 0], tail3: [-0.3, 0.4, 0] };
  const step = (ph, amp) => { const o = {}; for (const [f, h, k] of [['fuL', 'flL', 0], ['fuR', 'flR', 0.5], ['huL', 'hlL', 0.75], ['huR', 'hlR', 0.25]]) { const a = (ph + k) * tau, back1 = f[0] === 'h'; o[f] = [sin(a) * 0.42 * amp, 0, 0]; o[h] = [-max(0, cos(a)) * (back1 ? 0.5 : 0.75) * amp, 0, 0]; } o.chest = [0, 0, 0.03 * amp * sin(ph * tau)]; o.neck = [0.05 * amp * sin(ph * 2 * tau), 0, 0]; return o; };
  const PERCH = { chest: [0.75, 0, 0], neck: [0.1, 0, 0], head: [-0.75, 0, 0], legL: [-0.75, 0, 0.05], legR: [-0.75, 0, -0.05], tail0: [0.25, 0, 0], wuL: [-0.5, -1.25, -0.5], wlL: [0, -0.12, 0.1], wuR: [-0.5, 1.25, 0.5], wlR: [0, 0.12, -0.1] };
  const GLIDE = f => ({ legL: [-1.1, 0, 0], legR: [-1.1, 0, 0], neck: [0.1, 0, 0], head: [-0.05, 0, 0], tail0: [0.05, 0, 0], wuL: [0, -0.12, 0.18 + f], wlL: [0, -0.2, -0.12 + 0.5 * f], wuR: [0, 0.12, -0.18 - f], wlR: [0, 0.2, 0.12 - 0.5 * f] });
  const SWIM = (t, k = 1) => ({ chest: [0, 0.1 * k * sin(t), 0], mid: [0, 0.24 * k * sin(t - 0.8), 0], tail0: [0, 0.34 * k * sin(t - 1.6), 0], tail1: [0, 0.4 * k * sin(t - 2.2), 0], pL: [0, 0, -0.25 + 0.1 * sin(t * 0.7)], pR: [0, 0, 0.25 - 0.1 * sin(t * 0.7)] });
  // ---- Below the clouds: flooded rice fields at dawn, a sheet of mirrors between green banks. The part comes down here, at the origin. ----
  const CX = 660, CZ = 470, jitterP = (i, j, k) => 20 * (noise(i * 7 + j * 13 + k) - 0.5);
  const POOLS = lazy(() => { const o = []; for (let j = -10; j <= 26; j++) for (let i = -14; i <= 14; i++) { const x = i * CX + (j % 2 ? 90 : 0) * (j ? 1 : 0), z = j * CZ, w = CX / 2 - 19, h = CZ / 2 - 19; o.push({ x, z, i, j, far: j < -5 || j > 15 || abs(i) > 9, q: [[-w, -h], [w, -h], [w, h], [-w, h]].map(([a, b], k) => [x + a + jitterP(i, j, k), 0, z + b + jitterP(i, j, k + 4)]), dry: noise(i * 5 + j * 3) > 0.86 && hypot(x, z) > 900 }); } return o; });
  // A shape cut to the stage: a browser pays dearly for a fill as wide as the horizon.
  function onStage(q) { for (const [k, v, d] of [[0, seen.x0 - 8, 1], [0, seen.x1 + 8, -1], [1, seen.y0 - 8, 1], [1, seen.y1 + 8, -1]]) { const o = []; for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length], ia = (a[k] - v) * d >= 0, ib = (b[k] - v) * d >= 0; if (ia) o.push(a); if (ia !== ib) { const u = (v - a[k]) / (b[k] - a[k]); o.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u)]); } } q = o; if (q.length < 3) return q; } return q; }
  function poolPath(c, P, wet = true) {
    c.beginPath();
    let n = 0;
    const high = P.pos[1] > 700, x = seen.x1 + 8, y = seen.y1 + 8;
    for (const p of POOLS()) {
      if (p.dry === wet || p.far && !high) continue;
      // Most fields are completely on or off screen. Only cut those
      // crossing a plane, including the one the camera is standing in.
      const points = p.q.map(P.view);
      let visible = 0;
      for (const v of points) if (v[2] > P.near) visible++;
      if (!visible) continue;
      const screen = (visible === points.length ? points : space.clipNear(points, P.near)).map(P.screen);
      // The four bits are the sides of the screen. A shared bit rejects the whole field.
      let inside = true, outside = 15;
      for (const v of screen) {
        const code = (v[0] < -x ? 1 : v[0] > x ? 2 : 0) | (v[1] < -y ? 4 : v[1] > y ? 8 : 0);
        if (code) inside = false;
        outside &= code;
      }
      if (outside) continue;
      const w = inside ? screen : onStage(screen);
      if (w.length < 3) continue;
      c.moveTo(w[0][0], w[0][1]);
      for (let i = 1; i < w.length; i++) c.lineTo(w[i][0], w[i][1]);
      c.closePath(); n++;
    }
    return n;
  }
  const bankM = lazy(() => { // raised banks round the fields near the part
    const m = ['#719936', '#487448', '#99ab48'].map(c => mats.matte(c)), side = mats.matte('#7a5a3c'), V = [], F = []; const quad = (a, k) => { const q = V.length; V.push(...a); F.push({ v: [q, q + 1, q + 2, q + 3], m: k }); };
    for (const p of POOLS()) { if (abs(p.x) > 1500 || p.z > 1700 || p.z < -1100) continue; const c0 = [p.x, 0, p.z], up = p.q.map(a => [a[0], 11, a[2]]), out1 = p.q.map(a => [c0[0] + (a[0] > c0[0] ? 1 : -1) * CX / 2, 11, c0[2] + (a[2] > c0[2] ? 1 : -1) * CZ / 2]); for (let k = 0; k < 4; k++) { const l = (k + 1) % 4; quad([up[k], up[l], out1[l], out1[k]], m[(p.i + p.j + k + 99) % 3]); quad([p.q[k], p.q[l], up[l], up[k]], side); } }
    const M = facet({ V, F }); return { V: M.V, F: M.F.map(f => { const c = POOLS().reduce((b, p) => { const d = hypot(p.x - M.V[f.v[0]][0], p.z - M.V[f.v[0]][2]); return d < b[0] ? [d, p] : b; }, [1e9])[1], q = f.v.reduce((s, i) => add(s, M.V[i], 0.25), [0, 0, 0]), want = f.m === side ? [c.x - q[0], 0, c.z - q[2]] : [0, 1, 0]; return dot(f.n, want) < 0 ? { ...f, v: [...f.v].reverse(), n: mul3(f.n, -1) } : f; }) };
  });
  const farmM = lazy(() => { const wall = mats.matte('#e4d6bc'), wood = mats.matte('#6a4a38'), roof = mats.matte('#5a6470'), thatch = mats.matte('#8a744e'), gable = (w, h, d, r, m) => outward({ V: [[-w, h, -d], [w, h, -d], [w, h, d], [-w, h, d], [-w * 0.72, h + r, 0], [w * 0.72, h + r, 0]], F: [[0, 1, 5, 4], [2, 3, 4, 5], [1, 2, 5], [3, 0, 4], [3, 2, 1, 0]].map(v => ({ v, m })) }); const win = (x, w) => ({ V: [[x - w, 14, -51], [x + w, 14, -51], [x + w, 38, -51], [x - w, 38, -51]], F: [{ v: [0, 1, 2, 3], n: [0, 0, -1], m: mats.glow('#ffd890'), bias: 5 }] }); return [join(move(block0(190, 56, 100, wall, { bevel: 0 }), { at: [0, 0, 0] }), move(block0(196, 8, 106, wood, { bevel: 0 }), { at: [0, 0, 0] }), gable(122, 52, 72, 62, thatch), win(-46, 20), win(40, 26)), join(move(block0(84, 40, 60, wood, { bevel: 0 }), { at: [0, 0, 0] }), gable(54, 38, 42, 30, roof))]; });
  const FARMS = [[-760, 1120, 0.35, 0], [-560, 1210, -0.2, 1], [1240, 1880, -0.5, 0], [1500, 1760, 0.4, 1], [-1980, 2700, 0.1, 0], [420, 3300, 0.3, 0]], COPSE = lazy(() => list(LITE ? 16 : 26, i => { const f = FARMS[i % 6]; return { x: f[0] + (noise(i * 3) - 0.5) * 620 + 60, z: f[1] + 160 + 260 * noise(i * 7), s: 56 + 36 * noise(i), k: i % 4, n: i }; }));
  const poleM = lazy(() => join(tube0([[0, 0, 0], [0, 210, 0]], 4, 5, mats.matte('#6e6258')), move(block0(56, 5, 5, mats.matte('#6e6258'), { bevel: 0 }), { at: [0, 192, 0] }))), POLES = list(9, i => [-2900 + i * 700, 705]);
  const egretC = lazy(() => { const w = enamel('#ffffff'), gray = mats.matte('#c8ccd8'), blackM = mats.plastic('#2a2a30'), y = mats.paint('#f0b030'), wing = join(...list(LITE ? 4 : 6, i => move(petal(30 - 2 * i, 5, 2, w, gray, 0.6), { at: [4 + i * 7, 0, 0], turn: [-PI / 2, -i * 0.12, 0] })));
    return creature([['chest', null, [0, 0, 0], join(along([[-22, 3, 3, -2], [-8, 9, 9], [8, 8, 9, 1], [18, 4, 5, 4]], 9, 4, w))], ['legL', 'chest', [3, -6, 0], tube([[0, 0, 0], [0, -30, 0]], 1, 4, blackM)], ['legR', 'chest', [-3, -6, 0], tube([[0, 0, 0], [0, -30, 0]], 1, 4, blackM)], ['neck', 'chest', [0, 4, -14], tube([[0, 0, 0], [0, 10, -7], [0, 20, -4], [0, 30, -7]], u => 3.6 - 1.2 * u, 6, w)], ['head', 'neck', [0, 31, -8], join(blob([0, 0, 0], [4, 4, 6], w, 8, 5), CONE(20, 1.7, y, [0, -0.5, -4], [-PI / 2 - 0.12, 0, 0]))], ['wuL', 'chest', [5, 6, -4], wing], ['wuR', 'chest', [-5, 6, -4], mirror(wing)]],
      { name: 'egret', kind: 'bird', soles: [['legL', [0, -30, 0]], ['legR', [0, -30, 0]]], eye: { at: [3.6, 0.8, -3], n: [0.95, 0.05, -0.3], s: 1.7, col: '#ffe060', lid: '#f0f0f0', near: 4 } }); });
  // The part itself, one half: its slats out of the robot's drawing, on a housing with a lamp behind them. Middle at 0.
  const PART = [25, 371, -21], partM = lazy(() => { const all = robot([22]), half = { V: all.V.map(v => sub(v, PART)), F: all.F.filter(f => f.v.every(i => all.V[i][0] > 0)) }, m = mats.metal('#7f888e', { metal: 0.5 }), back1 = move(block0(29, 23, 13, m, { bevel: LITE ? 0 : 2 }), { at: [0, -11.5, 8] }), lampM = { V: [[-12, -8, -4.4], [12, -8, -4.4], [12, 9, -4.4], [-12, 9, -4.4]], F: [{ v: [0, 1, 2, 3], n: [0, 0, -1], m: 'heart', bias: 0.4 }] }; return join(back1, over(lampM, 0.6), over(half, 1.4)); });
  const heartL = lazy(() => list(13, i => ({ ...robotLook(), heart: mats.glow(tint('#2a2220', '#ffcf6a', i / 12)) })));
  const HEART = (at, R, s, side1, gap = 25) => at3(at, R, s, [side1 * gap, 0, 0]);
  // q: { at (the middle of the pair), R, s, glow, gap }
  function partFaces(items, c, P, q, B, near1 = 0) {
    for (const d of sides) { const p = HEART(q.at, q.R, q.s, d, q.gap), fs = faces(c, P, d > 0 ? partM() : partR(), { at: p, R: q.R, scale: q.s }, B, { look: heartL()[round(12 * unit(q.glow))] }); if (fs.length) items.push({ d: away(P, p) - near1, draw: () => { paint(fs); bezel(c, P, p, q.R, q.s, d, q.glow); if (q.glow > 0.05) lay(c, () => spot(c, P, at3(p, q.R, q.s, [0, 0, -12]), 52 * q.s, ember, 0.55 * q.glow)); } }); }
  }
  const partR = lazy(() => mirror(partM()));
  // A ring on the water, only as much of it as the stage shows.
  function ringW(c, P, x, z, r, col, w, y = 2, n = 48) { let run = []; const X = seen.x1 + 260, Y = seen.y1 + 260, flush = () => { if (run.length > 1) line(c, run, col, w); run = []; }; for (let i = 0; i <= n; i++) { const a = i / n * tau, s = P.proj([x + r * cos(a), y, z + r * sin(a)]); if (s && s[2] > 24 && abs(s[0]) < X && abs(s[1]) < Y) run.push([s[0], s[1]]); else flush(); } flush(); }
  // Rings on the water: [when, x, z, how strong].
  function ripples(c, P, T, rows) { for (const [t0, x, z, k = 1, v = 90, life = 5] of rows) { const u = T - t0; if (u < 0 || u > life) continue; for (let i = 0; i < 4; i++) { const r = u * v - i * 26 * k; if (r > 4) ringW(c, P, x, z, r, rgba(i % 2 ? '#5a7a98' : white, 0.62 * k * (1 - u / life) * unit(r / 40) * (1 - i * 0.18)), clamp(2.6 * k * P.f / max(90, away(P, [x, 0, z])), 0.7, 8), 1.2, LITE ? 32 : 52); } } }
  // A valley, seen along the tops of the flooded rows. Keep a break in
  // the hills for the first light. The near bank has a ragged line of pines.
  const valley = [0, 1].map(day => lazy(() => texture(2400, 204, c => {
    const r = rng(2091), sky1 = day ? '#ffdc98' : '#ff9271';
    for (let j = 0; j < 4; j++) {
      const ink = (day ? ['#cf8a80', '#976e86', '#435d78', '#234e51'] : ['#9b526e', '#57385e', '#2f365a', '#152f46'])[j];
      const q = [];
      for (let i = 0; i <= 800; i++) {
        const x = i * 3, z = 1 - 0.74 * Math.exp(-(((x - 931) / 184) ** 2));
        const a = 0.76 + sin(i * 0.033 + j * 4) * 0.25 + 0.17 * sin(i * 0.078 + j) + 0.06 * cos(i * 0.29) + 0.05 * r();
        const y = 194 - [133, 90, 61, 31][j] * a * z;
        q.push([x, y]);
      }
      poly(c, [...q, [2400, 204], [0, 204]], fade(c, 0, 58, 0, 215, ink, ink, tint(ink, sky1, j === 3 ? 0.11 : 0.68)));
      if (j < 3) for (let i = 5; i < 800; i += 3) {
        const [x, y] = q[i], a = 8 + 42 * r();
        if (q[i-4][1] > y) poly(c, [q[i], q[i-4], [x - a, y + a * 0.6]], '#ffd8a132');
      }
      if (j === 3) for (const [x,y] of q) {
        const a = 1.5 + 10 * r() ** 2;
        poly(c, [[x - 4, y + 3], [x, y - a], [x + 4, y + 3]], ink);
      }
    }
    for (let i = 0; i < 112; i++) dab(c, 2400 * r(), 147 + 44 * r(), 18 + 154 * r(), 0.36 + 1.54 * r(), 0, '#ffe1ae26');
    wash(c, 931, 148, 382, 101, day ? '#fff3c2ba' : '#ffa36292');
  })));
  function ridges(c, P, T, X, Y) {
    const h = P.horizon;
    if (h < -Y || h > Y + 220) return;
    const d = dayAt(T), x = -1200 - 660 * P.yaw;
    c.save();
    for (let i = 0; i < 2; i++) {
      if ((i && !d) || (!i && d === 1)) continue;
      c.globalAlpha *= i ? d : 1;
      for (let u = x - 2400; u < X; u += 2400) if (u + 2400 > -X) c.drawImage(valley[i](), u, h - 193);
    }
    c.restore();
  }

  // Break the reflections in short brush strokes. Bounded to the window,
  // without clipping the page to the hundreds of distant rice fields.
  const glass = lazy(() => texture(864, 512, c => {
    const r = rng(6345);
    for (let i = 0; i < 1550; i++) {
      const x = r() * 864, y = r() ** 1.3 * 512, w = (0.12 + y / 512) * (4 + r() ** 2 * 74);
      const g = r() < 0.57 ? '#fff0b883' : '#2b224454';
      dab(c, x, y, w, 0.26 + 1.24 * r(), (r() - 0.5) * 0.05, g);
    }
    c.globalCompositeOperation = 'destination-in';
    c.fillStyle = fade(c, 0, 0, 864, 0, '#ffffff00', white, white, white, '#ffffff00');
    c.fillRect(0, 0, 864, 512);
  }));
  function sheen(c, P, T, X, Y, shade) {
    const h = P.horizon;
    if (h > Y || h < -Y - 340) return;
    const d = dayAt(T), x = -269 - 660 * P.yaw, a = 1 - 0.62 * (shade || 0);
    c.save(); c.beginPath(); c.rect(-X, h, X * 2, 1550); c.clip();
    wash(c, x, h, 436, 493, rgba(tint('#ff9f78', '#fff1a0', d), 0.48 * a));
    for (let j = 0; j < 2; j++) {
      const t = T * 6 * (j ? 1 : -1) - 330 * P.yaw;
      c.globalAlpha = a * (j ? 0.27 : 0.41);
      for (let u = frac(t / 760) * 760 - X - 940; u < X; u += 760) c.drawImage(glass(), u, h, 969, 540 + j * 530);
    }
    c.globalAlpha = a * 0.87;
    for (let i = 0; i < some(160); i++) {
      const v = noise(i + 67), y = h + 12 + 457 * v ** 2;
      const u = x + (noise(i * 2 + 71) - 0.5) * (52 + 240 * v) + 7 * sin(T + i);
      if (abs(u) > X + 25 || y > Y + 2) continue;
      const f = 0.5 + 0.5 * sin(T * 2 + i * 1.37);
      dab(c, u, y, 0.6 + 24 * f * v, 0.45 + f, 0, rgba('#fff9c3', (1 - v * 0.8) * f));
    }
    c.restore();
  }
  function aerialHaze(c, P, X, Y) {
    const h = P.horizon;
    if (h > Y || h < -Y - 1200) return;
    c.fillStyle = fade(c, 0, h, 0, h + 1060, '#ffdeaf', '#f0bb9987', '#7787aa4a', '#28658020');
    c.fillRect(-X, h, X * 2, Y - h);
  }
  LATER.push(...valley, glass);


  function seedlings(c, P, T, rings, bare) {
    const g = LITE ? 74 : 50, reach1 = LITE ? 1150 : 1700; for (const p of POOLS()) { const d0 = hypot(p.x - P.pos[0], p.z - P.pos[2]); if (d0 > reach1 + 300) continue; const q = [[], []], n = floor((CX - 90) / g), m = floor((CZ - 80) / (g * 0.86)); for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const x = p.x - CX / 2 + 45 + i * g + 7 * noise(i * 3 + j * 5 + p.i), z = p.z - CZ / 2 + 40 + j * g * 0.86, r = hypot(x, z); if (r < bare) continue; const s = P.proj([x, 0, z]); if (!s || s[2] > reach1 || abs(s[0]) > seen.x1 + 30 || abs(s[1]) > seen.y1 + 30) continue; let bend = 1.6 * sin(T * 1.3 + x / 90 + z / 130); for (const [R, k] of rings) bend += 15 * k * Math.exp(-(((r - R) / 60) ** 2)); const ux = x / (r || 1), k = P.f / s[2], h = (18 + 6 * noise(i + j * 7)) * k, w = bend * ux * k, b = i % 2; q[b].push(s[0], s[1], s[0] + w, s[1] - h, s[0] - 5 * k + w, s[1] - h * 0.8, s[0] + 5 * k + w, s[1] - h * 0.76, s[2]); }
    q.forEach((a, b) => {
      if (!a.length) return;
      for (const pass of [0, 1, 2]) {
        c.beginPath();
        for (let i = 0; i < a.length; i += 9) {
          const x = a[i], y = a[i + 1], width = clamp(680 / a[i + 8], 0.84, 5);
          if (pass !== 1 && width < 1.45) continue;
          for (let k = 2; k < 8; k += 2) {
            const tx = a[i + k], ty = pass ? a[i + k + 1] : 1.83 * y - 0.83 * a[i + k + 1];
            c.moveTo(x - width * 0.6, y); c.lineTo(tx, ty);
            c.lineTo(x + width * (pass === 2 ? -0.18 : 0.66), y);
          }
        }
        c.fillStyle = [b ? '#20425094' : '#27254379', b ? '#528438' : '#205947', '#d8ed79'][pass]; c.fill();
      }
    }); }
  }
  const lightL = (T, o = {}) => { const d = dayAt(T), s = o.shade || 0; return lamps({ sun: { dir: norm([SUN[0], lerp(0.14, SUN[1], d), SUN[2]]), col: tint('#8aa0d0', '#ffe2ba', d), power: lerp(0.58, 1.04, d) * (1 - 0.35 * s) }, amb: lerp(0.36, 0.46, d), sky: tint('#aaaccf', '#bfdaff', d), ground: tint('#4a5468', '#8a8a70', d), rim: '#ffe8c8', env: 0.9, haze: [tint('#7890b0', '#f0dcd0', d), 1700, 7500, 0.7], points: o.points || [] }); };
  // Ragged banks nearest the lens. Pick in world space so every blade
  // and yellow seed head stays put on a pan.
  function bankGrass(c, P, T) {
    for (const field of POOLS()) {
      if (abs(field.z - P.pos[2]) > 640 || abs(field.x - P.pos[0]) > 700) continue;
      for (let j = 0; j < 4; j++) {
        const v = field.q[j], w = field.q[(j + 1) % 4];
        const dx = w[0] - v[0], dz = w[2] - v[2], length = hypot(dx, dz);
        const r = rng(1709 * j + field.i * 173 + field.j * 3019);
        for (let i = 0; i < 88; i++) {
          const u = (i + r()) / 88, d = r() * 17;
          const x = v[0] + u * dx + dz * d / length, z = v[2] + u * dz - dx * d / length;
          const p = P.proj([x, 11, z]);
          if (!p || p[2] < 16 || p[2] > 470) continue;
          const k = P.f / p[2];
          if (abs(p[0]) > seen.x1 + 12 * k || abs(p[1]) > seen.y1 + 12 * k) continue;
          const a = (1 - rise(p[2], 220, 470)) * (0.5 + dayAt(T) * 0.42);
          const ink = rise(k * detailScale, 1, 2);
          if (ink) dab(c, p[0], p[1], k * (1 + noise(i) * 5), k * 0.32, 0, rgba(i % 3 ? '#225134' : '#dcde69', 0.56 * a * ink));
          if (i % 4 === 1) {
            c.save(); c.globalAlpha *= a;
            const s = k * (3 + noise(i + j * 8) * 8);
            c.drawImage(groundClumps[i % 3](), p[0] - s, p[1] - s * 0.8, s * 2, s);
            c.restore();
          }
        }
      }
    }
  }


  // rings: the call's circles running over the fields [[radius, strength]]; bare: how far round the middle nothing grows.
  function fields(b, P, T, B, X, Y, items, o = {}) {
    const h = P.horizon, q = skyCols(T, 0), d = dayAt(T), g0 = b.createLinearGradient(0, h, 0, h + 700); g0.addColorStop(0, tint('#5a7088', '#d8d0a8', d)); g0.addColorStop(o.high ? 0.9 : 0.16, tint('#3a5a50', '#8aa85c', d)); g0.addColorStop(1, tint(o.high ? '#3a5a50' : '#2e4a40', '#6e9446', d)); b.fillStyle = g0; b.fillRect(-X * 1.3, h, X * 2.6, max(Y * 4, Y * 1.4 - h));
    if (!o.high) ridges(b, P, T, X, Y);
    if (poolPath(b, P)) { const g = b.createLinearGradient(0, h - 10, 0, h + 1150); q.slice().reverse().forEach((c, i) => g.addColorStop([0, 0.2, 0.55, 1][i], deep(c, 0.07 + 0.06 * i))); b.fillStyle = g; b.fill(); }
    if (o.mirror) reflect(b, P, X, Y, o.mirror);
    if (poolPath(b, P, false)) { b.fillStyle = tint('#4a5a48', '#a8a460', d); b.fill(); }
    if (o.shade > 0) { flat(b, P, list(30, i => { const a = i / 30 * tau, r = rim(a) * 0.98; return [sin(a) * r, 0, -cos(a) * r]; }), rgba('#1c2c48', 0.42 * o.shade)); }
    if (o.high) aerialHaze(b, P, X, Y);
    else sheen(b, P, T, X, Y, o.shade);
    if (o.drawn) o.drawn(b); if (!o.high) seedlings(b, P, T, o.rings || [], o.bare ?? 60);
    paint(faces(b, P, bankM(), {}, B));
    if (!o.high && P.pos[1] < 280) bankGrass(b, P, T);
    for (const f of FARMS) items.push(...faces(b, P, farmM()[f[3]], { at: [f[0], 0, f[1]], R: turn(0, f[2], 0) }, B));
    for (const t of COPSE()) {
      const at = [t.x, 0, t.z];
      items.push(...faces(b, P, trunkM(), { at, scale: t.s }, B));
      canopy(items, b, P, t, at, 0.03 * sin(T + t.n));
    }
    if (!o.high) { for (const [x, z] of POLES) items.push(...faces(b, P, poleM(), { at: [x, 0, z] }, B)); items.push({ d: 1200, draw: () => { for (let i = 0; i < 8; i++) for (const e of [-24, 24]) { let run = []; for (let k = 0; k <= 8; k++) { const u = k / 8, s = P.proj([POLES[i][0] + 700 * u + e, 194 - 46 * 4 * u * (1 - u), 705]); if (s) run.push([s[0], s[1]]); } if (run.length > 1) line(b, run, rgba('#3a3a44', 0.55), 1.2); } } }); }
  }
  // What stands over the water, seen again in it: the same scene from an eye as far under the water, turned over.
  function reflect(b, P, X, Y, draw1, a = 0.62) {
    const Q = space.camera([P.pos[0], -P.pos[1], P.pos[2]], P.yaw, -P.pitch, 0, { f: P.f, near: P.near }); b.save(); b.beginPath(); b.rect(-X * 1.3, max(-Y, P.horizon), X * 2.6, Y * 3); b.clip(); b.globalAlpha *= a; b.scale(1, -1); draw1(b, Q); b.restore();
  }
  LATER.push(POOLS, bankM, farmM, COPSE, poleM, egretC, partM, partR, heartL);
  // ---- The film. SHOTS: when a shot begins, whether its camera belongs to the island (I) or to the world below (W), its path. ----
  const HZ = HEADAT[2], SHOTS = [
    [0, 'I', [[0, [300, 330, HZ - 560, 10, 290, HZ]], [2.6, [230, 390, HZ - 420, 0, 330, HZ]], [5.6, [150, 380, HZ - 300, 0, 290, HZ + 10]], [7.4, [110, 330, HZ - 340, 0, 250, HZ]], [8.8, [50, 170, HZ - 470, 0, 130, HZ]], [11, [-70, 110, HZ - 420, 0, 90, HZ - 60]], [13.4, [-150, 20, HZ - 330, 0, 46, HZ - 100]], [14, [-160, 0, HZ - 330, 0, 20, HZ - 110]]]],
    [14, 'I', [[14, [-760, 240, HZ - 1250, 0, -60, HZ - 100]], [15.6, [-900, -200, HZ - 1500, 0, -360, HZ - 150]], [17.6, [-1100, -700, HZ - 1900, 0, -800, HZ - 200]]]],
    [17.6, 'P', [[17.6, [40, 420, -230, 0, 0, 40]], [20.4, [-40, 460, -170, 0, 0, 30]], [23.4, [-20, 380, -190, 0, 0, 30]]]],
    [23.4, 'W', [[23.4, [-120, 46, -226, -28, 38, 0]], [25, [-118, 46, -224, -28, 32, 0]], [30.6, [-96, 40, -206, -40, 30, 20]]]],
    [30.6, 'W', [[30.6, [120, 34, -230, 0, 24, 0]], [37.4, [60, 30, -170, 0, 20, 0]]]],
    [37.4, 'W', [[37.4, [-60, 170, -520, 0, 10, 60]], [41, [-80, 230, -640, 0, 20, 130]], [44.4, [-40, 160, -690, 0, 60, 160]], [47, [-20, 90, -660, 0, 900, 200]], [50, [0, 90, -640, 0, 2300, 420]]]],
    [50, 'I', [[50, [-2700, 1000, -4500, 0, -420, -700]], [53.6, [-2100, 850, -3700, 100, -160, -700]], [57, [-1700, 1050, -3000, 260, -60, -300]]]],
    [56.8, 'I', [[56.8, [690, 1000, 250, 850, 958, 560]], [59.4, [745, 985, 320, 858, 962, 560]], [61, [750, 982, 310, 852, 958, 540]], [62.8, [710, 960, 180, 790, 980, 420]]]],
    [62.8, 'I', [[62.8, [-1010, 150, -560, -600, 40, -230]], [66, [-960, 130, -540, -590, 50, -230]], [67.8, [-970, 170, -580, -580, 90, -200]], [68.6, [-900, 130, -560, -570, 70, -290]]]],
    [68.9, 'I', [[68.9, [-880, 120, -150, -560, 95, -330]], [71, [-830, 130, -160, -575, 100, -320]], [73.4, [-880, 170, -110, -590, 70, -270]]]],
    [73.4, 'I', [[73.4, [500, 110, -770, 700, 112, -440]], [76.4, [545, 122, -725, 690, 120, -450]], [78.4, [560, 128, -735, 680, 125, -460]], [80.4, [440, 130, -870, 625, 100, -520]]]],
    [80.4, 'I', [[80.4, [330, 250, -1800, 470, 190, -1540]], [83.6, [370, 235, -1760, 475, 198, -1560]], [84.8, [350, 240, -1800, 470, 200, -1540]], [87, [230, 250, -2010, 470, 240, -1450]], [88.6, [350, 170, -1950, 470, 300, -1540]], [91.4, [330, 165, -1980, 470, 300, -1540]]]],
    [91.4, 'I', [[91.4, [90, 40, BROW - 700, 60, 130, BROW + 120]], [96.4, [-10, 80, BROW - 560, 20, 140, BROW + 140]]]],
    [96.4, 'I', [[96.4, [60, 760, BROW + 330, 20, 0, BROW - 40]], [98, [40, 960, BROW - 30, 10, -300, BROW - 420]], [99.6, [40, 920, BROW - 90, 10, -400, BROW - 460]]]],
    [99.6, 'W', [[99.6, [-1900, 9450, -4100, 0, 8800, -500]], [103.4, [-1800, 9000, -3800, 0, 8550, -500]], [107, [-1700, 7900, -3700, 0, 7450, -500]]]],
    [107, 'W', [[107, [-1500, 6150, -4300, 0, 6900, -300]], [109.6, [-1300, 5950, -4100, 0, 5900, -300]], [112.2, [-1200, 5800, -4000, 0, 5250, -300]]]],
    [112.2, 'W', [[112.2, [-170, 46, -560, 0, 900, 160]], [118.4, [-120, 34, -430, 0, 700, 160]], [120.4, [-90, 40, -290, 0, 50, 40]], [121.6, [-70, 34, -205, 0, 26, 0]], [123, [-60, 32, -196, 0, 24, 0]]]],
    [123, 'I', [[123, [200, 60, BROW - 700, -60, 150, BROW + 120]], [126, [150, 20, BROW - 660, 0, 100, BROW + 100]], [128.4, [60, -20, BROW - 640, 130, 110, BROW + 150]], [131, [-30, -140, BROW - 640, 110, 50, BROW - 60]]]],
    [131, 'I', [[131, [-190, 200, BROW - 330, -300, 100, BROW + 240]], [134.4, [-200, 200, BROW - 270, -305, 110, BROW + 240]], [136.4, [-200, 190, BROW - 310, -300, 90, BROW + 190]], [138.8, [-190, 150, BROW - 400, -300, 10, BROW + 90]]]],
    [138.8, 'S', [[138.8, [0, 80, -700, 0, 50, 0]], [141.8, [-50, 90, -690, 0, 50, 0]], [144.4, [40, 80, -680, 0, 30, 0]], [147.6, [0, 60, -680, 0, 20, 0]]]],
    [147.6, 'F', [[147.6, [-200, 420, -1300, 0, 330, 0]], [149.4, [-260, 330, -1000, 0, 280, 0]], [151.2, [-300, 260, -800, 0, 270, 0]], [152.4, [-420, 480, -720, -70, 450, 0]], [153.6, [-380, 500, -740, -70, 450, 0]], [154.8, [400, 520, -740, 70, 460, 0]], [156, [340, 530, -760, 60, 480, 0]], [157.2, [100, 580, -820, 0, 550, 0]], [158.4, [60, 620, -800, 0, 580, 0]], [159.6, [60, 800, -600, 0, 730, 0]], [161, [0, 520, -1080, 0, 450, 0]]]],
    [161, 'W', [[161, [-90, 30, -200, 0, 28, 0]], [162.4, [-95, 34, -206, 0, 80, 0]], [163.2, [-90, 34, -206, 0, 330, 0]]]],
    [163.2, 'F', [[163.2, [110, 470, -430, 0, 520, 0]], [165.2, [50, 590, -330, 0, 590, 0]], [167.2, [-60, 600, -470, 0, 580, 0]]]],
    [167.2, 'W', [[167.2, [-300, 60, -1050, 0, 430, 0]], [168.6, [-290, 60, -1030, 0, 340, 0]], [172, [-230, 70, -960, 0, 400, 0]], [176, [-130, 60, -1100, 0, 560, 0]], [180, [30, 50, -1140, 0, 610, 0]], [186, [60, 46, -1150, 0, 640, 0]]]]
  ].map(([t, k, r]) => [t, k, route(r)]);
  const shotAt = T => { let s = SHOTS[0]; for (const q of SHOTS) if (T >= q[0]) s = q; return s; };
  // ---- The part: out of the stone lion's mouth, down through the clouds, into the field, and up again. ----
  const PLOP = 24.3, RISE = 161.6, LOCK = 165.4, HIT = 168.1;
  const dropY = T => T < 17.6 ? 0 : T < 23.4 ? lerp(6900, 700, go(T, 17.6, 23.4)) : max(0, 1300 * (1 - go(T, 23.4, PLOP) ** 1.15));
  function partAt(T) {
    const heart = T < 34 ? 0.1 : T < ACT2 ? 0.3 * rise(T, 34, 36) + 0.6 * call(T) + 0.1 : 0.5 + 0.4 * call(T);
    if (T < 14.0) { const u = rise(T, 10.7, 11.7), tip = go(T, 13.2, 14.4) ** 2, rock1 = hold(T, 11.6, 11.8, 13, 13.4) * sin(T * 5.2); return { at: I(add(HEADAT, [4 * rock1, lerp(66, 64, u) - 150 * tip, lerp(-20, -122, u) - 50 * tip])), R: turn(-0.35 * u - 1.6 * tip + 0.12 * rock1, 0, 0.1 * rock1), s: RS, glow: 0.4, gap: 19 }; }
    if (T < 17.6) { const u = T - 13.2; return { at: I(add(HEADAT, [30 * sin(u), 64 - 104 * u ** 1.9, -170 - 40 * u])), R: turn(-2.2 * u, 0.5 * u, 0.4 * u), s: RS * 1.5, glow: 0.5, gap: 19 }; }
    if (T < PLOP) return { at: [0, dropY(T) + 12, 0], R: mixR(turn(T * 1.7, 0.4 * T, 0.3), turn(0.45, 0.35, 0.22), rise(T, 23, PLOP)), s: RS, glow: 0.4 * (1 - rise(T, 23.6, 26)) + 0.1, gap: 19 };
    const lift = rise(T, RISE, RISE + 1.6), u = T - PLOP, bob = 5 * Math.exp(-u * 1.6) * cos(u * 6), y = 13 + bob + 1.5 * sin(T * 0.9) + 60 * lift + 900 * go(T, RISE + 0.9, 163.4) ** 2;
    return { at: [0, y, 0], R: mixR(turn(0.45 + 0.05 * bob, 0.35 + 0.04 * sin(T * 0.6), 0.22), turn(0, 0, 0), lift), s: RS, glow: heart * (1 - lift) + lift, gap: lerp(19, 25, lift) };
  }
  const RINGS = [38.2, 41.2, 44.2, 47.2], call = T => T < ACT2 ? RINGS.reduce((s, t) => s + hold(T, t - 1, t, t + 0.5, t + 2), 0) : T < 112 ? 0 : [114, 118.8, 121.4].reduce((s, t) => s + hold(T, t - 1, t, t + 0.5, t + 2), 0);
  const fieldRings = T => (T < ACT2 ? RINGS : [114, 118.8, 121.4]).map(t => [(T - t) * 210, unit(1 - (T - t) / 9) * (T > t ? 1 : 0)]).filter(q => q[1] > 0);
  // ---- The season key: off the page, over the lock, in, and a quarter turn. It stays in the lock. ----
  function keyAt(T, P, from) {
    const s = 0.36, topY = 244.6, u = rise(T, 0.9, 3), v = rise(T, 3.4, 5.6), turned = rise(T, 6.2, 7.3), tip = lerp(topY + 62, topY - 250 * s, v), a = I(add(HEADAT, [0, tip + 3 * sin(T * 2) * (1 - v), 14])), R = turn(0, lerp(1.45, 0, turned), 0); const k = { at: a, R, s, cut: max(0, (topY - tip) / s) };
    if (u >= 1 || !P) return k; const f = from || { x: 0, y: 0, w: 120 }, d = P.f * 240 * s / f.w, cy = cos(P.yaw), sy = sin(P.yaw), cp = cos(P.pitch), sp = sin(P.pitch), Rt = [cy, 0, -sy], Up = [-sy * sp, cp, -cy * sp], Fw = [sy * cp, sp, cy * cp], c0 = add(add(add(P.pos, Fw, d), Rt, f.x / P.f * d), Up, -f.y / P.f * d), Rp = [Rt[0], Up[0], Fw[0], Rt[1], Up[1], Fw[1], Rt[2], Up[2], Fw[2]];
    return { at: mid(add(c0, app(Rp, [0, -272 * s, 0])), a, u), R: mixR(Rp, R, u), s, cut: 0 };
  }
  // ---- What each animal does. Gives { at, R or turn, scale, stand, pose, eyes } or null when it is not on the island. ----
  const SIZE = { lion: 1.05, tiger: 0.95, bison: 1.08, eagle: 1, shark: 1.05 }, blink = (T, n, every = 4.3) => 1 - hold(frac((T + n * 1.7) / every) * every, 0.1, 0.17, 0.2, 0.3);
  const on = (x, z, y) => I([x, y ?? top(x, z), z]), walkTo = (T, t0, t1, a, b) => { const u = go(T, t0, t1), v = u * u * (3 - 2 * u); return [lerp(a[0], b[0], v), lerp(a[1], b[1], v), v]; };
  const SPOTS = { lion: [250, BROW + 250], bison: [560, BROW + 340], tiger: [-250, BROW + 230], eagle: [-520, BROW + 280] };
  const jawP = (a, neck = 0) => ({ jaw: [-a, 0, 0], head: [a * 0.35, 0, 0], neck: [neck, 0, 0] });
  const tailWag = (T, k = 1, v = 1.6) => ({ tail0: [0, 0.3 * k * sin(T * v), 0], tail1: [0, 0.35 * k * sin(T * v - 0.7), 0], tail2: [0, 0.4 * k * sin(T * v - 1.4), 0], tail3: [0, 0.4 * k * sin(T * v - 2), 0] });
  // A look that darts from one place to the next, with a short turn between; how strongly a walk shows between two times.
  const dart = (x, f) => { const i = floor(x), u = unit((x - i) * 7); return lerp(f(i - 1), f(i), u * u * (3 - 2 * u)); }, gait = (T, a, b) => hold(T, a, a + 0.3, b - 0.45, b);
  const ACTS = {
    eagle(T) {
      const s = SIZE.eagle; if (T < 91.4) {
        const p = [PEAK[0], 860, PEAK[1]], hear = rise(T, 57.7, 57.9), tilt = hold(T, 58.9, 59.2, 60.3, 60.6), cry = hold(T, 60.7, 61, 61.5, 61.8), fly = go(T, 61.9, 64), open = hold(T, 57.7, 58.1, 58.6, 59.2) * 0.35 + rise(T, 61.3, 62), look1 = lerp(dart(T * 1.1, i => 0.9 * sin(i * 2.1)), -0.15, hear), f = 0.5 * sin(T * 11) * unit(fly * 8);
        return { at: I(add(p, [-190 * fly, 90 * sin(fly * 2.4) - 40 * fly, -620 * fly * fly - 60 * fly])), turn: [0, 0.22, 0], s, stand: true, pose: plus(mixP(PERCH, GLIDE(f + 0.3), open), { ...jawP(0.5 * cry, 0.3 * cry), head: [0.35 * cry, look1 - 0.1, 0.55 * tilt], neck: [0.1 * hear, 0, 0] }), eyes: { open: 1, slant: 0.3 + 0.05 * hear - 0.45 * tilt, wide: 1 + 0.14 * hold(T, 57.7, 57.9, 59, 59.4), look: [0, -0.15 * hear], big: 0.4 * hear } };
      }
      const land = 1 - rise(T, 92, 94), go1 = rise(T, 123.5, 124.4), dive = go(T, 124.3, 128), q = SPOTS.eagle, f = 0.55 * sin(T * 9) * max(unit(land * 5), unit(dive * 8));
      return { at: I([q[0] + 260 * dive + 260 * land, 246 + 300 * land + 60 * sin(PI * min(1, dive * 2.5)) - 900 * dive ** 2, q[1] - 1200 * dive + 200 * land]), turn: [-0.5 * unit(dive * 2) + 0.2 * land, 0.35 * (1 - dive) - 0.2 * dive, 0], s, stand: true, pose: plus(mixP(PERCH, GLIDE(f), max(land, go1)), { head: [-0.35 * rise(T, 94, 95) * (1 - go1), 0, 0.2 * hold(T, 95, 95.3, 96, 96.3)] }), eyes: { open: blink(T, 1), slant: 0.35, look: [0, -0.25] } };
    },
    tiger(T) {
      const s = SIZE.tiger; if (T < 91.4) {
        const dab = hold(T, 63.6, 64, 64.2, 64.6) + hold(T, 65, 65.4, 65.7, 66), wet = T > 67.7, shock = hold(T, 67.6, 67.75, 68.6, 69.4), shake = hold(T, 69.7, 70, 71, 71.3), sh = shake * sin(T * 34), hear = rise(T, 71.8, 72.4), prowl = T < 67.6;
        return { at: on(-560, -385, top(-560, -385) + 26 * sin(PI * go(T, 67.65, 68.05))), turn: [0, PI - 0.12 + 0.05 * sin(T * 3) * (1 - rise(T, 67.4, 67.6)) - 0.9 * hear, 0.1 * sh], s, stand: true, pose: plus(mixP(CROUCH, STAND, rise(T, 67.6, 67.9)), { ...tailWag(T, lerp(1.3, 0.4, rise(T, 67.4, 67.8)), 4), fuR: [0.85 * dab, 0, 0], flR: [-0.5 * dab, 0, 0], head: [0.1 * dab - 0.25 * hold(T, 68.2, 68.8, 69.6, 69.8) + 0.2 * hear, 0.35 * sin(T * 1.25) * (1 - rise(T, 67.5, 67.8)) - 0.3 * hear, 0.6 * sh], chest: [0, 0, 0.2 * sh], hips: [0, 0, -0.24 * sh], tail0: [0, 0.8 * sh, 0] }), eyes: { open: shake > 0.1 ? 0 : prowl ? 1 : lerp(1, blink(T, 2), rise(T, 71.4, 72)) * (1 - 0.5 * hold(T, 68.7, 69, 69.5, 69.8)), wide: 1 + 0.2 * shock + 0.1 * dab, big: prowl ? 1 : 0.2, slant: wet && T < 71.3 ? 0.55 * rise(T, 68.6, 69) : 0, look: [prowl ? 0.2 * sin(T * 1.25) : 0, shock * 0.2] } };
      }
      const w = walkTo(T, 92.6, 95, [-330, BROW + 760], [SPOTS.tiger[0], SPOTS.tiger[1]]), peek = hold(T, 95, 95.4, 95.9, 96.2), y0 = rise(T, 129, 131), at = [lerp(w[0], -300, y0), lerp(w[1], BROW + 160, y0)], paw = hold(T, 131.8, 132.2, 132.6, 132.9), flick = hold(T, 132.9, 133.1, 133.8, 134.1), askB = hold(T, 134.4, 134.8, 135.8, 136), no = hold(T, 135, 135.2, 135.7, 135.9) * sin(T * 13), push = go(T, 136.15, 136.7), f = T > 136.6 ? T - 136.6 : 0, moving = gait(T, 92.6, 95);
      return { at: I([at[0] - 10 * f, top(...at) + 24 * sin(PI * min(1, f * 1.5)) * (f < 0.7 ? 1 : 0) - 240 * max(0, f - 0.12) ** 2, at[1] - 90 * push - 90 * f]), turn: [-0.35 * push - 0.5 * min(1, f), 0.25 * (1 - rise(T, 96, 97)) - 0.18 * askB - 0.35 * (1 - rise(T, 131, 131.1)), 0.5 * min(1, f)], s, stand: true, pose: plus(mixP(mixP(STAND, CROUCH, max(0.65 * peek, 0.55 * rise(T, 131, 131.6))), SPLAY, min(1, f * 3)), { ...step(T * 1.5, moving), ...tailWag(T, 0.8, 2.4), head: [-0.3 * rise(T, 95, 95.5) * (1 - f) + 0.3 * askB, -1.05 * askB + 0.28 * no, 0], fuL: [1.1 * paw + 0.75 * flick, 0, 0], flL: [-0.4 * paw - 0.8 * flick + 0.5 * flick * sin(T * 26), 0, 0], jaw: [-0.5 * min(1, f * 2), 0, 0] }), eyes: { open: f > 0 ? 1 : blink(T, 2, 3.1), wide: 1 + 0.22 * peek + 0.3 * min(1, f * 4) + 0.12 * askB, big: askB > 0.4 ? 1 : f > 0 ? 0 : 0.4, slant: -0.4 * askB - 0.4 * hold(T, 132.7, 132.9, 134, 134.3), look: [askB * -0.35, f > 0 ? -0.2 : -0.2 * (1 - askB)] } };
    },
    shark(T) {
      const s = SIZE.shark; if (T < 91.4) {
        if (T < 67) { const a = T * 0.9 + 1.4, r = 105; return { at: I([-560 + cos(a) * r, -26 * s, -95 + sin(a) * r * 0.72]), turn: [0, -a + PI, 0], s, pose: SWIM(T * 5, 0.7), eyes: { open: 1 }, wet: 1 }; }
        const u = go(T, 67, 68.1); if (u < 1) return { at: I([-690 + 40 * u, -60 + 290 * sin(PI * min(1, u * 1.05)), 60 - 240 * u]), turn: [0.95 - 2.1 * u, -0.2, 0.3 * sin(u * 3)], s, pose: plus(SWIM(T * 9, 1), { jaw: [-0.55, 0, 0] }), eyes: { open: 1, glad: 1, wide: 1.1 }, wet: 1 };
        const p = rise(T, 70.9, 71.5), h = rise(T, 72, 72.5); return { at: I([-660, -120 + 134 * p + 4 * sin(T * 2.4), -205]), turn: [0.5, 2.6 - 1.9 * h, 0], s, pose: plus(SWIM(T * 2, 0.4), { jaw: [-0.32 * p * (1 - h), 0, 0] }), eyes: { open: blink(T, 4, 2.9), glad: 1 - h, look: [0, 0.1] }, wet: 1 };
      }
      const out1 = rise(T, 93.6, 94.6), go1 = go(T, 126, 128.6); if (T < 93.4) return null; const v = go1 * go1; // it looks out of the stone lion's mouth, then comes out like a cork
      return { at: I(add(HEADAT, [-260 * go1, 62 + 170 * sin(PI * min(1, go1 * 1.3)) * go1 - 700 * v * go1, lerp(110, 34, out1) - 40 * rise(T, 125.4, 126) - 1150 * go1])), turn: [0.5 * hold(go1, 0, 0.1, 0.3, 0.6) - 0.9 * go1, 0, 2.6 * go1], s: s * lerp(0.78, 1, unit(go1 * 3)), pose: plus(SWIM(T * (go1 > 0 ? 9 : 3), go1 > 0 ? 1 : 0.25), { jaw: [-0.2 - 0.35 * go1, 0, 0] }), eyes: { open: blink(T, 4), glad: 1, look: [0, go1 ? 0 : -0.25], wide: 1.05 } };
    },
    bison(T) {
      const s = SIZE.bison; if (T < 91.4) {
        const chew = 1 - rise(T, 75.6, 75.9), look1 = rise(T, 76.6, 78.2), st = T > 78.6 ? T - 78.6 : 0;
        return { at: on(GROVE[0] - 40 * st, GROVE[2] - 55 * st), turn: [0, 0.75 - 0.15 * look1, 0], s, stand: true, pose: plus(STAND, { ...step(T * 0.9, 0.7 * unit(st * 4)), ...tailWag(T, 0.9, 1.3), jaw: [-0.12 * chew * (1 + sin(T * 5.4)), 0.16 * chew * sin(T * 2.7), 0], neck: [-0.55 + 0.32 * look1, 0, 0], head: [-0.12 + 0.2 * look1, 0.25 * chew * sin(T * 0.5) - 0.35 * look1, 0.05 * chew * sin(T * 2.7)] }), eyes: { open: lerp(0.42 + 0.08 * sin(T), 0.72, look1) * blink(T, 3, 3.6), slant: -0.12, look: [0, 0.05] } };
      }
      const w = walkTo(T, 91.8, 95.4, [880, BROW + 800], [SPOTS.bison[0], SPOTS.bison[1]]), w2 = walkTo(T, 129.6, 133.6, [SPOTS.bison[0], SPOTS.bison[1]], [-150, BROW + 410]), k = T > 129.6 ? w2 : w, nud = hold(T, 135.8, 136.2, 136.5, 137), st = T > 137.2 ? T - 137.2 : 0, walk = gait(T, 91.8, 95.4) + gait(T, 129.6, 133.6) + hold(st, 0, 0.2, 0.7, 1);
      const zz = k[1] - 75 * nud - 330 * min(1, st) - 60 * max(0, st - 1), fallen = max(0, st - 0.95); return { at: I([k[0] - 62 * nud - 70 * min(1, st), top(k[0], min(zz, BROW + 900)) - 260 * fallen ** 2, zz]), turn: [-0.3 * min(1, fallen), T > 129.6 ? lerp(1.2, 0.55 - 0.5 * rise(T, 137, 138), rise(T, 132.4, 133.8)) : 0.3, 0], s, stand: true, pose: plus(mixP(STAND, LEAP, 0.5 * min(1, fallen * 2)), { ...step(T * 1.0, 0.8 * walk), ...tailWag(T, 0.8, 1.2), neck: [-0.35 - 0.35 * nud + 0.15 * hold(T, 134.6, 135, 135.6, 135.8), 0, 0], head: [-0.05 - 0.15 * nud, 0, 0], jaw: [-0.08 * (1 + sin(T * 5)) * (1 - rise(T, 95, 96)), 0, 0] }), eyes: { open: 0.6 * (T > 134.7 && T < 135.7 ? blink(T - 134.95, 0, 9) : blink(T, 3, 3.6)), slant: -0.1, look: [T > 133 && st === 0 ? 0.1 : 0, -0.15] } };
    },
    lion(T) {
      const s = SIZE.lion, ry = ROCK[1]; if (T < 91.4) {
        const up = rise(T, 85, 87), one = rise(T, 82.6, 83.3), two = rise(T, 83.8, 84.3), wind = swell(T, ROCK[0], ROCK[2]), br = sin(T * 1.25), ro = hold(T, 88.5, 89, 90.4, 91.2), inh = hold(T, 87.6, 88.4, 88.6, 88.9);
        return { at: on(ROCK[0], ROCK[2], ry - 1), turn: [0, 0.12, 0], s, stand: true, pose: plus(mixP(LIE, STAND, up), { ...tailWag(T, up ? 0.7 : 0.15, 1.1), neck: [lerp(-0.42, 0.05, max(up, 0.35 * two)) + 0.02 * br + 0.3 * inh + 0.12 * ro, 0, 0], head: [lerp(-0.12, 0.02, up) + 0.1 * inh + 0.34 * ro, 0.1 * (1 - up), lerp(0.12, 0, two)], jaw: [-0.85 * ro - 0.05 * (1 - up) * max(0, br), 0, 0], mane: [-0.25 * unit(wind), 0, 0, 1 + 0.012 * br + 0.1 * unit(wind) + 0.17 * ro], chest: [0.05 * inh, 0, 0] }), eyes: { L: { open: 0.92 * two * blink(T, 5) }, R: { open: 0.92 * one * (two > 0.9 ? blink(T, 5) : 1) }, open: 0, slant: 0.16 + 0.34 * ro + 0.2 * up, look: [0, -0.05] } };
      }
      const q = SPOTS.lion, w = walkTo(T, 91.4, 93, [q[0] + 90, q[1] + 260], q), run = go(T, 128, 129.4), lp = T > 129.4 ? T - 129.4 : 0, crouch1 = hold(T, 127.2, 127.8, 128, 128.4), nod = hold(T, 98.2, 98.8, 98.9, 99.4);
      return { at: I([lerp(w[0], 170, run), top(...q) + 250 * lp - 260 * lp * lp, w[1] - 230 * run * run - 620 * lp]), turn: [0.25 * min(1, lp * 3) - 0.55 * lp, 0.05, 0], s, stand: true, pose: plus(mixP(mixP(STAND, CROUCH, 0.7 * crouch1), LEAP, max(unit(lp * 5), 0)), { ...step(T * (T > 120 ? 2.6 : 1.3), T > 120 ? 1.5 * unit(run * 6) * (1 - unit(lp * 6)) : 0.9 * gait(T, 91, 93.1)), ...tailWag(T, 0.6, 1.1), head: [-0.28 * rise(T, 94, 95) * (1 - run) - 0.2 * nod, 0, 0], jaw: [-0.7 * unit(lp * 3), 0, 0], mane: [0, 0, 0, 1 + 0.08 * unit(lp * 3)] }), eyes: { open: blink(T, 5), slant: 0.32, look: [0, -0.2] } };
    }
  };
  function cast(items, c, P, B, T, who) {
    for (const n of who) { const a = ACTS[n](T); if (!a) continue; const C = HERD[n](), J = C.solve({ at: a.at, turn: a.turn, R: a.R, scale: a.s, stand: a.stand }, a.pose); beastFaces(items, c, P, B, C, J, a.eyes, a.wet ? { water: OFF[1] + 5 } : {});
      if (n === 'bison' && T < 91.4) birdOn(items, c, P, B, T, J); }
  }
  // A small yellow bird rides on the bison's horn.
  const birdM = lazy(() => join(blob([0, 9, 0], [7, 8, 9], enamel('#ffd83a'), 8, 5), blob([0, 19, -4], [5.4, 5.4, 5.4], enamel('#ffe25a'), 8, 5), CONE(6, 1.8, mats.paint('#ff8a2a'), [0, 18, -8], [-PI / 2, 0, 0]), move(petal(14, 3.5, 2, enamel('#e8a020')), { at: [0, 9, 6], turn: [-PI / 2 + 0.3, 0, 0] }), ...pair(d => blob([d * 4.4, 20.4, -6.6], [1.3, 1.5, 1.3], INK, 5, 4))));
  function birdOn(items, c, P, B, T, J) { const p = at3(J.head.at, J.head.R, J.head.s, [91, 88, -33]), hop = 6 * abs(sin(T * 7)) * hold(T, 74, 74.2, 74.8, 75) + 16 * hold(T, 75.5, 75.65, 75.75, 76); items.push(...faces(c, P, birdM(), { at: add(p, [0, hop, 0]), R: turn(0, 0.5 + dart(T * 1.4, i => 0.8 * sin(i)), 0), scale: 1.5 }, B)); }
  // ---- Drops thrown up from a place: n of them, u seconds after. ----
  function drops(c, P, at, u, { n = 60, up = 260, out: o1 = 160, size = 5, g = 420, r0 = 0, dir = [0, 0, 0], seed = 0, life = 1.6, col = '#e8f6ff' } = {}) { if (u < 0 || u > life) return; c.save(); c.globalAlpha *= 1 - (u / life) ** 3; c.beginPath(); for (let i = 0; i < some(n, 0.6); i++) { const a = noise(i * 3 + seed) * tau, r = o1 * (0.3 + 0.9 * noise(i * 5 + seed)), v = up * (0.4 + 0.8 * noise(i * 7 + seed)), y = at[1] + v * u - g * u * u / 2; if (at[1] < 5 && y < 0) continue; const p = P.proj([at[0] + cos(a) * r0 + (cos(a) * r + dir[0]) * u, y + sin(a * 3 + i) * r0, at[2] + (sin(a) * r + dir[2]) * u]); if (!p) continue; const s = clamp(size * (0.5 + noise(i)) * P.f / p[2], 0.7, 16); if (s > (LITE ? 4.5 : 3)) c.drawImage(droplet(), p[0] - s, p[1] - s * 1.22, s * 2, s * 2.44);
      else { c.moveTo(p[0] + s, p[1]); c.arc(p[0], p[1], s, 0, tau); }
    }
    c.fillStyle = rgba(col, 0.88); c.fill(); c.restore(); }
  function frameAt(b, c, T, X, Y, o = {}) { filmAt(b, c, T, X, Y, o); }
  // ---- The leap and the fold. Free fall has its own place: the body's soles at the origin of FREE, everything else rushes by. ----
  const rigOld = lazy(() => robotRig(21)), rigNew = lazy(() => robotRig(22, LITE ? {} : {}));
  // Who becomes what, and when. at: where the animal hangs before it folds (robot units), R: how it lies there.
  const FOLD = 1.55, JOIN = {
    bison: { t: 149.9, bones: ['hips', 'legL', 'legR', 'shinL', 'shinR', 'footL', 'footR'], at: [0, 170, 0], turn: [0, 0, 0], from: [-60, -150, 500], tuck: { neck: [-0.7, 0, 0], head: [-0.7, 0, 0], tail0: [-0.6, 0, 0] } },
    tiger: { t: 152.1, bones: ['armR', 'foreR', 'handR'], at: [-100, 300, 0], turn: [-PI / 2, 0, 0], from: [-480, 160, 0], tuck: { fuL: [1.5, 0, 0], fuR: [1.5, 0, 0], huL: [-1.4, 0, 0], huR: [-1.4, 0, 0], neck: [0, 0, 0], head: [0, 0, 0], tail0: [0, 0, 0] } },
    shark: { t: 154.3, bones: ['armL', 'foreL', 'handL'], at: [100, 300, 0], turn: [-PI / 2, 0, 0], from: [600, -200, 60], tuck: {} },
    lion: { t: 156.5, bones: ['chest'], at: [0, 340, 0], turn: [0.55, 0, 0], from: [-430, 760, 440], tuck: { fuL: [0.9, 0, 0.5], fuR: [0.9, 0, -0.5], huL: [-0.9, 0, 0], huR: [-0.9, 0, 0] } },
    eagle: { t: 158.7, bones: ['head'], at: [0, 470, 0], turn: [0.3, 0, 0], from: [430, 900, 320], tuck: { wuL: [-0.5, -1.25, -0.7], wlL: [0, -0.12, 0.1], wuR: [-0.5, 1.25, 0.7], wlR: [0, 0.12, -0.1] } }
  };
  // The robot's armour in single plates, each about its own middle, limb by limb.
  const PLATES = lazy(() => { const o = {}; for (const n in JOIN) { o[n] = []; for (const b of JOIN[n].bones) for (const S of solidsOf(rigOld().bones[b] || { V: [], F: [] })) { let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const v of S.V) for (let i = 0; i < 3; i++) { lo[i] = min(lo[i], v[i]); hi[i] = max(hi[i], v[i]); } const m = mid(lo, hi, 0.5); o[n].push({ b, m, M: { V: S.V.map(v => sub(v, m)), F: S.F } }); } } return o; });
  const fallPose = T => { const a = 0.04 * sin(T * 1.7); return { armL: [0.1, 0, 0.34 + a], armR: [0.1, 0, -0.34 + a], foreL: [0.35, 0, 0], foreR: [0.35, 0, 0], legL: [0.12, 0, 0.12], legR: [-0.05, 0, -0.12], shinL: [-0.3, 0, 0], shinR: [-0.2, 0, 0], chest: [0.02, 0, 0] }; };
  const beastAt = (n, T) => { // an animal in free fall, before and while it folds
    const q = JOIN[n], u = rise(T, q.t - 1.7, q.t + 0.15), v = go(T, q.t, q.t + FOLD * 0.7), wob = 1 - u, i = Object.keys(JOIN).indexOf(n), home = mul3(q.at, RS), at = add(mid(q.from, home, u), [24 * wob * sin(T * 1.3 + i * 2), 30 * wob * sin(T * 1.7 + i), 0]);
    const base = n === 'eagle' ? GLIDE(0.35 * sin(T * 8) * wob) : n === 'shark' ? SWIM(T * 6, wob) : n === 'tiger' ? mixP(SPLAY, { ...STAND }, u) : n === 'bison' ? mixP(LEAP, STAND, u) : mixP(LEAP, STAND, u);
    const spin = turn(lerp(-0.45, q.turn[0], u), lerp([0.5, -0.5, 0.4, -0.3, 0.6][i] * sin(T * 0.7 + i), q.turn[1], u), lerp(0.3 * sin(T + i), q.turn[2], u));
    return { at, R: spin, s: SIZE[n], pose: mixP(base, plus(base, q.tuck), u), v, eyes: { open: n === 'bison' ? 0.75 : 1, wide: n === 'tiger' ? 1.22 : 1.04, glad: n === 'tiger' || n === 'shark' ? 0.9 : 0, slant: n === 'lion' || n === 'eagle' ? 0.35 * u : 0, look: [0, 0] } };
  };
  function foldItems(items, c, P, B, T, at0, J) {
    for (const n in JOIN) { const q = JOIN[n], w = (T - q.t) / FOLD; if (w >= 1) continue; const a = beastAt(n, T), C = HERD[n](), K = C.solve({ at: add(at0, a.at), R: a.R, scale: a.s }, a.pose);
      if (w <= 0) { beastFaces(items, c, P, B, C, K, a.eyes); continue; }
      // Its own plates close in on the limb and go under the armour that opens out of them.
      const bones = C.bones, L = J[q.bones[0]].at, goal = q.bones.reduce((s, b) => add(s, J[b].at, 1 / q.bones.length), [0, 0, 0]), k = w * w * (3 - 2 * w), hide = new Set();
      bones.forEach(([b, , , M], i) => { const v = unit((w - 0.28 * noise(i * 3)) / 0.62), e = v * v * (3 - 2 * v); if (v >= 1) return; const p = J[q.bones[i % q.bones.length]].at; items.push(...faces(c, P, M, { at: add(mid(K[b].at, mid(p, goal, 0.3), e), [0, 26 * sin(PI * v), -34 * sin(PI * v)]), R: mul(turn(0.9 * e, 1.3 * e * (i % 2 ? 1 : -1), 0), K[b].R), scale: K[b].s * (1 - 0.86 * e) }, B)); });
      plates(items, c, P, B, n, w, K, J);
    }
  }
  function plates(items, c, P, B, n, w, K, J) {
    const from = HERD[n]().bones, look = robotLk(); PLATES()[n].forEach((q, i) => { const v = unit((w - 0.1 - 0.34 * noise(i * 7 + 2)) / 0.52); if (v <= 0) return; const e = v < 1 ? 1 - (1 - v) ** 3 : 1, h = J[q.b], home = at3(h.at, h.R, h.scale, q.m), src = K[from[i % from.length][0]].at, a = 1 - e; items.push(...faces(c, P, q.M, { at: add(mid(src, home, e), [0, 0, -46 * sin(PI * e)]), R: mul(h.R, turn(2.4 * a, 2.9 * a * (i % 2 ? 1 : -1), 1.2 * a)), scale: h.scale * lerp(0.25, 1, e) }, B, { look })); });
  }
  const robotLk = lazy(() => robotLook({ ivory: mats.paint('#f0e4c6', { spec: 0.7 }) }));
  function robotFaces(items, c, P, B, rig, J, T, bones) { for (const b in rig.bones) if (!bones || bones.has(b)) items.push(...faces(c, P, rig.bones[b], { at: J[b].at, R: J[b].R, scale: J[b].scale }, B, { look: robotLk(), lean: seen })); }
  // The lamp behind the slats once the part sits in the chest, as the robot's own part 22.
  function heartGlow(c, P, J, a, r = 1) { if (a <= 0.01) return; for (const d of sides) { const h = J.chest, p = z => at3(h.at, h.R, h.scale, [d * 25, 371 - 252, z]); if (dot(app(h.R, [0, 0, -1]), sub(P.pos, h.at)) < 0) continue; const box1 = (y0, y1) => flat(c, P, [[-14, y0], [14, y0], [14, y1], [-14, y1]].map(([x, y]) => at3(h.at, h.R, h.scale, [d * 25 + x, 119 + y, -26.2])), rgba('#ffd884', a)); box1(-10, -7.4); box1(-3, 0.4); box1(4, 7.4); bezel(c, P, p(-21), h.R, h.scale, d, a); lay(c, () => spot(c, P, p(-34), 90 * r * RS, ember, 0.6 * a)); } }
  const HUES = { bison: '#b8b4d8', tiger: '#f4f8ff', shark: '#58a8ff', lion: '#ff6a4a', eagle: '#ffd84a' };
  // A clank: a ring of spray off the joint.
  function clank(c, P, p, u, col) { if (u < 0 || u > 0.9) return; drops(c, P, p, u, { n: 46, up: 210, out: 330, g: 60, size: 6, seed: 5, life: 0.9 }); lay(c, () => { spot(c, P, p, 260 * (0.5 + u), col, 0.6 * (1 - u / 0.9)); }); }

  // ---- The scenes. ----
  function skyScene(b, P, T, X, Y, up, part, mid1) {
    const dI = away(P, mid1);
    backdrop(b, P, T, X, Y, up, g => {
      cloudFloor(g, P, X, Y); clouds(g, P, T, X, Y, false, dI, part);
    });
    return dI;
  }
  function islandScene(b, c, T, P, X, Y, o) {
    const part = rise(T, 96, 99) * (T < 99.6 ? 0.7 : 0), dI = skyScene(b, P, T, X, Y, 1, part, OFF), pt = T < 18 ? partAt(T) : null, B = beams(lightI(T, { points: pt && T < 13.4 ? [{ at: add(pt.at, [0, 0, -60]), col: ember, power: 0.3 * (1 - rise(T, 12.9, 13.4)), reach: 200 }] : [] }), P.pos), items = [];
    if (P.pos[1] < DECK) cloudLow(b, P, T, X, Y);
    const who = T < 50 ? [] : T < 56.8 ? [] : T < 62.8 ? ['eagle'] : T < 73.4 ? ['tiger', 'shark'] : T < 80.4 ? ['bison'] : T < 91.4 ? ['lion'] : T < 99.6 ? ['lion', 'tiger', 'bison', 'shark', 'eagle'] : T < 123 ? [] : T < 131 ? ['lion', 'tiger', 'bison', 'shark', 'eagle'] : ['tiger', 'bison'];
    cast(items, b, P, B, T, who); if (T > 91) items.push(...faces(b, P, perchM(), { at: I([SPOTS.eagle[0], -8, SPOTS.eagle[1]]) }, B));
    const K = T < 100 || T > 122 ? keyAt(T, P, o.from) : null; if (K) items.push(...keyFaces(b, P, K, B)); if (pt && T > 10.4) partFaces(items, b, P, pt, B, T < 14 ? 40 : 0);
    if (T > 50 && T < 56) ringUp(b, P, T);
    if (T > 96.4 && T < 99.6) lay(b, () => { const p = [-150, DECK, BROW - 900], k = rise(T, 96.8, 97.6); spot(b, P, p, 900, ember, 0.75 * k); spot(b, P, p, 260, '#fff2c8', 0.9 * k); for (const t of [97, 98.3]) { const u = (T - t) / 2.2; if (u > 0 && u < 1) hoop(b, P, add(p, [0, 1800 * u, 0]), [1, 0, 0], [0, 0, 1], 200 + 500 * u, 0, tau, 44, '#fff0c0', 22, 0.9 * (1 - u), ember); } });
    const small1 = T > 60 && T < 99 || T > 122; isle(b, P, T, B, X, Y, items, { inside: small1 && T < 91.4 || T > 96.4 && T < 99.6, far: T > 99.6 && T < 118 || T > 50 && T < 56.8 });
    if (T < 14) lay(c, () => { const u = go(T, 6.4, 8.6), p = I(add(HEADAT, [0, 240, 14])); if (u > 0) spot(c, P, p, 190, ember, 0.5 * sin(PI * u)); });
    if (T > 8 && T < 14) drops(c, P, I(add(HEADAT, [0, 60, -112])), T - 10.4, { n: 70, up: 120, out: 120, dir: [0, 0, -120], size: 5, life: 1.5 });
    if (T > 62.8 && T < 73.4) lake2(b, c, P, T);
    if (T > 73.4 && T < 80.4) leaves(c, P, T, I([GROVE[0], 260, GROVE[2]]), 75.3);
    if (T > 88 && T < 93) roar(c, P, T);
    if (T > 123 && T < 131) drops(c, P, I(add(HEADAT, [0, 60, -110])), T - 126.1, { n: 120, up: 260, out: 240, dir: [0, 0, -260], size: 7, life: 1.8 });
    if (T > 131 && T < 139) { drops(c, P, I([-300, top(-300, BROW + 60) + 40, BROW + 40]), frac((T - 131.4) / 0.9) * 0.9, { n: 22, up: 90, out: 60, size: 4, life: 0.9, seed: floor(T) }); }
    if (T > 100 && T < 113) rocks(b, P, T, B);
    clouds(b, P, T, X, Y, true, dI, part);
  }
  const perchM = lazy(() => crag(120, 254, 56, 33, 9, 5));
  function ringUp(c, P, T) { const u = go(T, 51, 54.8); if (u <= 0 || u >= 1) return; lay(c, () => { const y = DECK + lerp(0, HIGH - DECK - 60, u), r = lerp(500, 700, u), a = min(1, u * 5) * (1 - rise(u, 0.9, 1)); hoop(c, P, [0, y, BROW - 600], [1, 0, 0], [0, 0, 1], r, 0, tau, 56, '#fff0c0', 14, a, ember); hoop(c, P, [0, y - 60, BROW - 600], [1, 0, 0], [0, 0, 1], r * 0.8, 0, tau, 48, ember, 9, 0.6 * a, ember); }); }
  function lake2(b, c, P, T) {
    const s = T < 67 ? ACTS.shark(T) : null; if (s) lay(c, () => { const p = s.at, d = [-sin(s.turn[1]), 0, -cos(s.turn[1])], S = [d[2], 0, -d[0]]; for (const k of sides) { const q = list(7, i => P.proj([p[0] - d[0] * i * 30 + S[0] * k * i * 11, OFF[1] + 7, p[2] - d[2] * i * 30 + S[2] * k * i * 11])).filter(Boolean); if (q.length > 1) line(c, q.map(v => [v[0], v[1]]), rgba(white, 0.5), 2.4); } });
    drops(c, P, I([-690, 6, 50]), T - 67.05, { n: 90, up: 330, out: 120, size: 6, life: 1.4 }); drops(c, P, I([-650, 6, -180]), T - 68.05, { n: 170, up: 380, out: 190, dir: [70, 0, -190], size: 7, life: 1.5, seed: 40 }); drops(c, P, I([-560, 130, -400]), T - 69.9, { n: 90, up: 160, out: 330, size: 4.4, life: 1.3, seed: 90 }); drops(c, P, I([-660, 6, -215]), T - 71, { n: 40, up: 150, out: 80, size: 4, life: 1, seed: 120 });
  }
  function lakeRings(b, P, T) {
    for (const [t, x, z] of [[67, -690, 50], [68.05, -650, -180], [70.95, -660, -215]]) { const u = T - t; if (u > 0 && u < 3) for (let i = 0; i < 3; i++) { const r = u * 120 - i * 34; if (r > 5) hoop(b, P, I([x, 7, z]), [1, 0, 0], [0, 0, 1], r, 0, tau, 34, white, 4, 0.5 * (1 - u / 3)); } }
  }
  function leaves(c, P, T, at, t0) { const u = T - t0; for (let i = 0; i < some(60); i++) { const v = u - 1.2 * noise(i), y = at[1] - 60 * v + 90 * noise(i * 3); if (v < 0 || y < OFF[1]) continue; const p = P.proj([at[0] + (noise(i * 5) - 0.5) * 760 + 40 * sin(v * 2 + i), y, at[2] + (noise(i * 7) - 0.5) * 700]); if (!p) continue; const L = clamp(9 * P.f / p[2], 1.4, 20), a = v * 2 + i, q = cos(v * 3 + i); poly(c, [[p[0] - cos(a) * L, p[1] - sin(a) * L], [p[0] - sin(a) * L * 0.5 * q, p[1] + cos(a) * L * 0.5 * q], [p[0] + cos(a) * L, p[1] + sin(a) * L], [p[0] + sin(a) * L * 0.5 * q, p[1] - cos(a) * L * 0.5 * q]], leafC[i % 4]); } }
  function roar(c, P, T) { lay(c, () => { for (let i = 0; i < 4; i++) { const u = (T - 88.8 - i * 0.38) / 1.9; if (u <= 0 || u >= 1) continue; const C = I([ROCK[0] - 100 * u, ROCK[1] + 236 - 70 * u, ROCK[2] - 170 - 330 * u]); hoop(c, P, C, [0.97, 0, -0.24], [0, 1, 0], 30 + 210 * u, 0, tau, 40, '#ffd9a0', 9 * (1 - u) + 1, 0.8 * (1 - u) * unit(u * 6), '#ff7a40'); } }); }
  const rockM = lazy(() => list(3, k => facet({ V: ball0(1, EARTH[k], 6, 4).V.map((v, i) => mul3(v, 0.7 + 0.6 * noise(i * 3 + k * 20))), F: ball0(1, EARTH[k], 6, 4).F })));
  function rocks(c, P, T, B) { const o = []; for (let i = 0; i < some(26); i++) { const u = T - 100.6 - 5 * noise(i * 3); if (u < 0 || u > 5) continue; const a = noise(i * 7) * tau, r = rim(a) * (0.8 + 0.25 * noise(i)); o.push(...faces(c, P, rockM()[i % 3], { at: I([sin(a) * r, -260 - 700 * noise(i * 5) + (u > 1.6 ? 0 : 0) - 190 * u * u, -cos(a) * r]), R: turn(u * 2, u + i, 0), scale: 26 + 60 * noise(i * 9) }, B)); } paint(o); }

  function landScene(b, c, T, P, X, Y) {
    const act3 = T > 100, shade = act3 ? rise(T, 114, 119) * 0.75 : 0, q = partAt(T), high = P.pos[1] > 700, shown = T < LOCK && (T > 17.6), B = beams(lightL(T, { shade, points: shown && q.glow > 0.05 ? [{ at: add(q.at, [0, 20, -50]), col: ember, power: 1.2 * q.glow, reach: 170 }] : [] }), P.pos), items = [], up = P.pos[1] > DECK ? 1 : 0;
    const hit = T - HIT, robot1 = T >= 167.2, J = robot1 ? robotLand(T) : null, isleIn = act3 && T > 108 && T < 161;
    backdrop(b, P, T, X, Y, up, g => {
      if (up) {
        cloudFloor(g, P, X, Y);
        if (P.pitch < -0.6) mist(g, X, Y, 1, '#c8b8d0');
        const depth = P.pos[1] - DECK + 300;
        clouds(g, P, T, X, Y, false, depth); clouds(g, P, T, X, Y, true, depth);
      } else {
        if (T > 168) rainbow(g, P, rise(T, 173, 178));
        if (P.pitch > 0.05 || act3) clouds(g, P, T, X, Y, false, 0);
      }
    });
    if (!up && act3) {
      OFF = [0, height(T), T > 167.2 ? 2500 : T > 161 ? 1500 : 300];
      isle(b, P, T, B, X, Y, [], { belly: true });
      clouds(b, P, T, X, Y, true, 0);
    }
    if (!up) {
      const paintBot = (g, Q) => { const it = []; const BQ = beams(lightL(T, { shade }), Q.pos); robotFaces(it, g, Q, BQ, rigNew(), J, T); paint(it); };
      const small2 = (g, Q) => { const it = [], BQ = beams(lightL(T, { shade }), Q.pos); if (shown && T < 163.4) partFaces(it, g, Q, q, BQ); egret(it, g, Q, BQ, T); paint(it); };
      fields(b, P, T, B, X, Y, items, { high, shade, rings: fieldRings(T).concat(hit > 0 && hit < 6 ? [[hit * 420, 2.2 * (1 - hit / 6)]] : []), bare: robot1 ? 250 : 64, mirror: robot1 ? paintBot : isleIn ? (g, Q) => { paint(cliffs(g, Q, beams(lightL(T, { shade }), Q.pos), LITE)); small2(g, Q); } : !high ? small2 : null, drawn: g => {
        ripples(g, P, T, [[PLOP, 0, 0, 1], [PLOP + 0.7, 0, 0, 0.5], [RISE + 0.1, 0, 0, 0.8], [HIT, 0, 0, 2.4, 330, 6], [HIT + 0.5, 0, 0, 1.8, 260, 6], [HIT + 1.5, 0, 0, 1.2, 160, 6]].concat(act3 ? list(18, i => [118.4 + i * 0.28, (noise(i * 3) - 0.5) * 420, (noise(i * 7) - 0.4) * 420, 0.32, 50, 2]) : []));
        lay(g, () => { for (const [R, a] of fieldRings(T).concat(robot1 ? [174.4, 178.2, 182].map(t => [(T - t) * 330, T > t ? unit(1 - (T - t) / 6) : 0]) : [])) if (R > 6 && a > 0) { const w = P.f / max(140, P.pos[1] * 1.5 + 0.35 * R); ringW(g, P, 0, 0, R, rgba(ember, 0.4 * a), clamp(34 * w, 4, 60), 3, LITE ? 44 : 72); ringW(g, P, 0, 0, R, rgba('#fff0c0', 0.95 * a), clamp(7 * w, 1.4, 14), 3, LITE ? 44 : 72); } });
      } });
    }
    if (shown && T < 163.4) partFaces(items, b, P, q, B); if (!high && !robot1) egret(items, b, P, B, T); if (robot1 && T > 178.6) egretEnd(items, b, P, B, T, J);
    if (robot1) robotFaces(items, b, P, B, rigNew(), J, T); paint(items);
    if (robot1) heartGlow(b, P, J, 0.45 + 0.5 * heartBeat(T));
    drops(c, P, [0, 2, 0], T - PLOP, { n: 34, up: 130, out: 40, size: 3, life: 0.9 }); drops(c, P, [0, 20, 0], T - RISE - 0.2, { n: 40, up: 60, out: 40, size: 3, life: 1.2, seed: 9 });
    if (hit > 0 && hit < 4) splash(b, c, P, hit); if (act3) rain(c, P, T);
    for (const t of [44.2, 47.2]) { const u = (T - t - 0.4) / 5.4; if (!act3 && u > 0 && u < 1) lay(c, () => hoop(c, P, [0, 10 + 5600 * u ** 1.7, 60 * u], [1, 0, 0], [0, 0, 1], 60 + 640 * u ** 0.8, 0, tau, 52, '#fff0c0', 12, min(1, u * 6) * (1 - rise(u, 0.8, 1)), ember)); }
    // Through the cloud on the way down: a soft veil that comes and goes over two seconds.
    if (T < 23.4) mist(c, X, Y, hold(T, 18.6, 19.5, 19.9, 21.2) * 0.95, '#ecdfe2');
  }
  const heartBeat = T => [170.4, 174, 177.8, 181.6].reduce((s, t) => s + hold(T, t - 0.2, t + 0.5, t + 1, t + 2.8), 0);
  function robotLand(T) {
    const f = go(T, 167.2, HIT), y = 1500 * (1 - f ** 1.2) - 0, u = T - HIT, sq = u < 0 ? 0 : hold(u, 0, 0.16, 0.5, 1.9), brth = T > 170 ? 0.03 * sin((T - 170) * 1.65) : 0, lookUp = rise(T, 176, 178.4), open = rise(T, 173.4, 175) ;
    const p = fallPose(T), low = { legL: [0.95, 0, 0.2], legR: [0.5, 0, -0.24], shinL: [-1.35, 0, 0], shinR: [-1.25, 0, 0], footL: [0.4, 0, -0.1], footR: [0.75, 0, 0.1], chest: [-0.35, 0, 0], head: [-0.15, 0, 0], armL: [0.5, 0, 0.5], armR: [-0.3, 0, -0.75], foreL: [0.9, 0, 0], foreR: [0.4, 0, 0] }, stand1 = { legL: [0, 0, 0.09], legR: [0, 0, -0.09], footL: [0, 0, -0.09], footR: [0, 0, 0.09], armL: [0.04, 0, 0.16 + 0.24 * open + brth], armR: [0.04, 0, -0.16 - 0.24 * open - brth], foreL: [0.2, 0, 0], foreR: [0.2, 0, 0], chest: [0.02 + brth + 0.05 * open, 0, 0], head: [-0.05 + 0.3 * lookUp, 0, 0] };
    return rigNew().solve({ x: 0, y: max(0, y) - 2, z: 0, scale: RS, yaw: 0.0 + 0.16 * (1 - rise(T, 176, 180)) }, u < 0 ? p : mixP(stand1, low, sq));
  }
  // The water it throws up: a crown of sheets that rises, leans out and falls back.
  function splash(b, c, P, u) {
    const n = LITE ? 26 : 40; for (const [k0, r0, h0, a0] of [[0, 210, 520, 0.8], [0.09, 330, 300, 0.7]]) { const v = u - k0; if (v < 0 || v > 1.7) continue; const h = h0 * sin(PI * min(1, v / 1.7) ** 0.8), r = r0 * (0.5 + 0.9 * v); for (let i = 0; i < n; i++) { const a = i / n * tau, w = tau / n * 0.62, tall = h * (0.5 + 0.7 * noise(i * 3 + k0 * 50)), p = (an, rr, y) => P.proj([sin(an) * rr, y, cos(an) * rr]), A = p(a - w, r, 0), D = p(a + w, r, 0), M = p(a, r + 60 + 130 * v, tall), A2 = p(a - w * 0.5, r + 30 + 60 * v, tall * 0.55), D2 = p(a + w * 0.5, r + 30 + 60 * v, tall * 0.55); if (A && D && M && A2 && D2) poly(cos(a) > 0 ? b : c, [A, A2, M, D2, D].map(q => [q[0], q[1]]), rgba(i % 2 ? '#dff2fb' : '#aed8ee', a0 * (1 - v / 1.75))); } }
    drops(c, P, [0, 2, 0], u, { n: 210, up: 720, out: 420, size: 10, life: 2.6, g: 560, seed: 3 }); drops(c, P, [0, 2, 0], u - 0.12, { n: 120, up: 420, out: 640, size: 7, life: 2, g: 500, seed: 70 });
  }
  // Water from the island's falls comes down as fine rain round the place.
  function rain(c, P, T) { const a = rise(T, 117.6, 120) * 0.5; if (a <= 0) return; c.beginPath(); for (let i = 0; i < some(80); i++) { const x = (noise(i * 3) - 0.5) * 1500, z = P.pos[2] + 140 + 1300 * noise(i * 7), y = 1300 * (1 - frac(noise(i * 5) + T * (0.5 + 0.2 * noise(i)))), p = P.proj([x, y, z]), q = P.proj([x, y + 46, z]); if (p && q) { c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); } } c.strokeStyle = rgba('#e8f6ff', a); c.lineWidth = 1.5; c.stroke(); }
  function rainbow(c, P, a) { if (a <= 0) return; const A = norm([0.1, -0.1, 0.99]), U = norm(cross(A, [0, 1, 0])), V = cross(U, A); lay(c, () => { ['#ff5a5a', '#ffa44a', '#ffe45a', '#6adc7a', '#5aa8ff', '#a878ff'].forEach((col, i) => { const th = (33 - i * 0.62) * PI / 180, q = []; for (let k = 0; k <= 40; k++) { const f = k / 40 * tau, d = add(add(mul3(A, cos(th)), U, sin(th) * cos(f)), V, sin(th) * sin(f)), s = d[1] > 0.0 ? P.proj(add(P.pos, d, 5e4)) : null; if (s) q.push([s[0], s[1]]); else if (q.length) break; } if (q.length > 1) line(c, q, rgba(col, 0.34 * a), P.f * 0.0125); }); }, 'screen'); }
  // An egret that was fishing here first.
  function egret(items, c, P, B, T) {
    const C = egretC(), s = T > 100 ? 1 : go(T, PLOP + 0.05, 27.6), a = [-104, 0, -40], d = T > 100 ? [-190, 0, 60] : [-215, 0, 95], k = unit(min(s, 1 - s) * 9), f = sin(T * 15), tilt = hold(T, 32.4, 32.7, 34, 34.4);
    const at = [lerp(a[0], d[0], s), 74 * sin(PI * s), lerp(a[2], d[2], s)], tu = T > 100 ? -0.9 : lerp(-0.4, -1.0, s), rest = { wuL: [0, -0.12, -1.35, 0.8], wuR: [0, 0.12, 1.35, 0.8], neck: [0.12 - 0.5 * hold(T, 23.4, 23.5, 23.8, 24.1), 0, 0], head: [0, 0, 0.6 * tilt] }, pose = mixP(rest, { wuL: [0, 0, 0.7 * f + 0.2], wuR: [0, 0, -0.7 * f - 0.2], legL: [-1.2, 0, 0], legR: [-1.2, 0, 0] }, k);
    const J = C.solve({ at, turn: [0, tu, 0], scale: 1.15, stand: true }, pose); beastFaces(items, c, P, B, C, J, { open: 1 });
  }
  function egretEnd(items, c, P, B, T, J) { const s = rise(T, 178.8, 182.2), C = egretC(), to = add(J.armL.at, [10, 34, 0]), at = add(mid([900, 1300, -500], to, s), [0, 60 * sin(PI * s), 0]), f = sin(T * 13); const K = C.solve({ at, turn: [0, lerp(1.0, 0.3, s), 0], scale: 1.9, stand: true }, mixP({ wuL: [0, -0.12, -1.35, 0.8], wuR: [0, 0.12, 1.35, 0.8] }, { wuL: [0, 0, 0.7 * f + 0.2], wuR: [0, 0, -0.7 * f - 0.2], legL: [-0.9, 0, 0], legR: [-0.9, 0, 0] }, unit((1 - s) * 9))); beastFaces(items, c, P, B, C, K, { open: 1 }); }

  // The signature: five animals leap out through a wall of falling water, toward us, one after the other.
  const BURST = [['lion', 139.9, 60, 0], ['shark', 141.5, -190, 60], ['eagle', 142.9, 170, 150], ['bison', 144.2, -110, -70], ['tiger', 145.6, 40, -30]];
  function leapScene(b, c, T, P, X, Y) {
    const O = [0, HOVER - 430, BROW - 150], Q = space.camera(add(P.pos, O), P.yaw, P.pitch, 0, { f: P.f, near: P.near }); OFF = [0, HOVER, 0];
    const B = beams(lightI(T), Q.pos), behind = [], ahead = [];
    backdrop(b, Q, T, X, Y, 0, g => {
      clouds(g, Q, T, X, Y, false, 0); cloudLow(g, Q, T, X, Y);
      isle(g, Q, T, B, X, Y, [], { belly: true, dry: true });
      lay(g, () => glow(g, -X * 0.2, -Y * 0.35, 900, '#ffe6b0', 0.3));
    });
    const list1 = BURST.map(([n, t, x, y], i) => { const u = T - t, z = u < 0 ? -u * 400 : -u * 420, C = HERD[n](), yy = y + 60 * u - 95 * u * u + (n === 'eagle' ? 40 * u : 0), poseN = n === 'eagle' ? plus(GLIDE(0.5 * sin(T * 6)), {}) : n === 'shark' ? plus(SWIM(T * 7, 1), { jaw: [-0.5, 0, 0] }) : n === 'tiger' ? plus(mixP(SPLAY, LEAP, rise(u, 0.1, 0.7)), { jaw: [-0.55 * rise(u, 0.2, 0.5), 0, 0] }) : plus(LEAP, n === 'lion' ? { jaw: [-0.7 * hold(u, -0.1, 0.2, 0.9, 1.3), 0, 0], mane: [0, 0, 0, 1.08] } : { neck: [-0.3, 0, 0], chest: [0.03 * sin(T * 2), 0, 0] });
      const eyes = n === 'tiger' ? { open: rise(u, 0.12, 0.42), wide: 1 + 0.3 * rise(u, 0.2, 0.5), glad: rise(u, 0.5, 0.8), big: 0.6 } : n === 'bison' ? { open: 0.7, slant: -0.1 } : n === 'shark' ? { open: 1, glad: 1 } : { open: 1, slant: 0.35 };
      return { n, u, x, yy, z, C, J: C.solve({ at: add(O, [x * (1 + 0.5 * max(0, u)), yy, z]), turn: [0.04 - 0.26 * u, x > 0 ? 0.16 : -0.16, n === 'shark' ? 1.2 * u : 0.05 * sin(T)], scale: SIZE[n] * 1.05 }, poseN), eyes }; });
    for (const q of list1) { if (q.u < -1.3 || q.u > 2.2) continue; const goal = q.u < 0.32 ? behind : ahead; beastFaces(goal, b, Q, B, q.C, q.J, q.eyes); }
    const curtain = a => { for (const [x, w, z, k] of X > Y ? [[-620, 420, 40, 0], [-250, 400, 22, 1], [90, 380, 34, 2], [440, 420, 16, 3], [820, 420, 30, 4]] : [[-370, 440, 30, 0], [0, 400, 14, 1], [370, 440, 24, 2]]) fall(b, Q, add(O, [x, 1800, z]), [0, 0, -1], w, 3900, T * 0.55 + k, { a: a * [0.74, 0.84][k % 2], spread: 0.1, push: 2, n: LITE ? 5 : 8 }); };
    // Behind the water they are shapes; the nose comes out of it first.
    paint(behind.filter(i => i.d > away(Q, add(O, [0, 0, 0])) - 20)); curtain(0.8); veilWater(b, Q, O, T, X, Y); for (const q of list1) burst(b, Q, add(O, [q.x, q.yy, 0]), q.u, T); paint(behind.filter(i => i.d <= away(Q, add(O, [0, 0, 0])) - 20));
    paint(ahead); for (const q of list1) { drops(c, Q, add(O, [q.x, q.yy, -20]), q.u, { n: 110, up: 170, out: 330, r0: 150, dir: [0, 0, -330], size: 6, life: 1.7, g: 170, seed: q.x }); if (q.u > 0.3 && q.u < 1.75) drops(c, Q, q.J.chest.at, frac(q.u * 1.7) / 1.7, { n: 20, up: 60, out: 150, r0: 90, size: 3.6, life: 0.59, seed: q.x + floor(q.u * 1.7) }); }
  }
  // The hole an animal leaves in the water, with a torn white rim.
  function burst(c, P, p, u, T) { if (u < -0.12 || u > 1.1) return; const v = unit((u + 0.12) / 1.22), r = 60 + 230 * v ** 0.6, a = 0.7 * (1 - v) ** 0.9, n = 36, q = k => { const o = []; for (let i = 0; i < n; i++) { const an = i / n * tau, s = P.proj(add(p, [cos(an) * r * k * (0.8 + 0.42 * noise(i * 3 + p[0]) * (k > 1 ? 1 : 0.5)), sin(an) * r * k * (0.8 + 0.42 * noise(i * 3 + p[0]) * (k > 1 ? 1 : 0.5)), -30 - 60 * (k - 1)])); if (s) o.push([s[0], s[1]]); } return o; }; const A = q(1.22), D = q(0.9); if (A.length < n || D.length < n) return; c.save(); c.beginPath(); A.forEach((s, i) => i ? c.lineTo(...s) : c.moveTo(...s)); c.closePath(); D.forEach((s, i) => i ? c.lineTo(...s) : c.moveTo(...s)); c.closePath(); c.fillStyle = rgba('#f4fbff', 0.8 * a); c.fill('evenodd'); c.restore(); surf(c, P, p, u, r, T); }
  const cloudLow = (b, P, T, X, Y) => { const h = P.horizon, g = b.createLinearGradient(0, h, 0, h + 800); g.addColorStop(0, '#f0dcd0'); g.addColorStop(0.2, '#a8bca0'); g.addColorStop(1, '#6e9a58'); b.fillStyle = g; b.fillRect(-X * 1.3, h, 2.6 * X, max(3 * Y, Y * 1.4 - h)); if (poolPath(b, P)) { const w = b.createLinearGradient(0, h, 0, h + 1100); ['#ffcd96', '#9cb9d5', '#6197c0', '#335e94'].forEach((q, i) => w.addColorStop([0, 0.25, 0.6, 1][i], q)); b.fillStyle = w; b.fill(); } aerialHaze(b, P, X, Y); };

  // Free fall: the five fold into one body, limb by limb, then the part comes up to meet it.
  function freeScene(b, c, T, P, X, Y) {
    const h0 = T < 161 ? lerp(2500, 1700, go(T, 147.6, 161)) : lerp(1500, 700, go(T, 163.2, 167.2)), O = [0, h0, 0], Q = space.camera(add(P.pos, O), P.yaw, P.pitch, 0, { f: P.f, near: P.near }); OFF = [0, h0 + 1500 + 700 * go(T, 147, 161), 3000];
    backdrop(b, Q, T, X, Y, 0, g => {
      clouds(g, Q, T, X, Y, false, 0); cloudLow(g, Q, T, X, Y);
    });
    const B = beams(lightI(T, { points: T > 163 ? [{ at: add(O, [0, 590 + min(0, (T - LOCK) * 300), -160]), col: ember, power: 0.9 * hold(T, 163, 164.6, 166.4, 167.4), reach: 260 }] : [] }), Q.pos); isle(b, Q, T, B, X, Y, [], { belly: true });
    rush(b, T, X, Y, 0.5); const J = rigOld().solve({ x: O[0], y: O[1], z: O[2], scale: RS, yaw: 0 }, fallPose(T)), items = [], done = new Set(); for (const n in JOIN) if (T >= JOIN[n].t + FOLD) for (const q of JOIN[n].bones) done.add(q);
    if (T < 160.5) foldItems(items, b, Q, B, T, O, J); robotFaces(items, b, Q, B, T >= LOCK ? rigNew() : rigOld(), J, T, done);
    if (T > 163.2 && T < LOCK) { const u = go(T, 163.3, LOCK - 0.35), v = go(T, LOCK - 0.4, LOCK), H = J.chest, seat = at3(H.at, H.R, RS, [0, PART[1] - 252, PART[2] - 26 * (1 - v ** 2)]), at = mid(add(seat, [0, -900 * (1 - u) ** 2, -200 * (1 - u)]), seat, u * u); partFaces(items, b, Q, { at, R: mixR(turn(0.5 * (1 - u), 2.4 * (1 - u), 0), H.R, u), s: RS, glow: 1, gap: 25 + 16 * sin(PI * u) }, B, 14); }
    paint(items); for (const n in JOIN) { const q = JOIN[n], p = q.bones.reduce((s, k) => add(s, J[k].at, 1 / q.bones.length), [0, 0, 0]); clank(c, Q, add(p, [0, -40, -60]), T - q.t - FOLD * 0.86, HUES[n]); }
    if (T >= LOCK) { heartGlow(b, Q, J, 0.85 + 0.15 * rise(T, LOCK, LOCK + 0.3), lerp(0.58, 1, rise(T, LOCK, LOCK + 0.4))); veins(c, Q, J, T - LOCK); clank(c, Q, add(J.chest.at, [0, 190, -50]), T - LOCK, ember); }
    rush(c, T, X, Y, 0.35);
  }
  // Each animal's colour runs from the heart out into the limb it became.
  function veins(c, P, J, u) { if (u < 0.1 || u > 2) return; const h = J.chest, S = at3(h.at, h.R, RS, [0, 119, -30]); lay(c, () => { for (const [n, path] of [['bison', ['hips', 'legL', 'shinL', 'footL']], ['bison', ['hips', 'legR', 'shinR', 'footR']], ['tiger', ['armR', 'foreR', 'handR']], ['shark', ['armL', 'foreL', 'handL']], ['eagle', ['head']]]) { const pts = [S, ...path.map(b => add(J[b].at, [0, 0, -40]))], f = unit((u - 0.1) / 1.1) * (pts.length - 1), a = 1 - rise(u, 1.2, 1.9); let q = []; for (let i = 0; i < pts.length && i < f + 1; i++) { const k = min(1, f - i + 1), w = i ? mid(pts[i - 1], pts[i], k) : pts[0], s = P.proj(w); if (s) q.push([s[0], s[1]]); } if (q.length > 1) { line(c, q, rgba(HUES[n], 0.35 * a), 22); line(c, q, rgba(white, 0.8 * a), 4); const e = q[q.length - 1]; glow(c, e[0], e[1], 70, HUES[n], 0.8 * a); } } }); }
  // Air and spray rushing upward past a falling body.
  function rush(c, T, X, Y, a) { c.beginPath(); for (let i = 0; i < some(54); i++) { const x = (noise(i * 3 + a) - 0.5) * 2.3 * X, v = 1.1 + 0.9 * noise(i * 5), y = Y * 1.2 - frac(noise(i * 7) + T * v * 0.8) * 2.4 * Y, l = 40 + 130 * noise(i); c.moveTo(x, y); c.lineTo(x, y + l); } c.strokeStyle = rgba('#f2faff', 0.34 * a + 0.1); c.lineWidth = 2.2; c.stroke(); }

  function filmAt(b, c, T, X, Y, o) {
    seen = { x0: -X - 10, y0: -Y - 10, x1: X + 10, y1: Y + 10, px: b.canvas ? b.canvas.width / (2 * X) : 1, grain: LITE ? 2.2 : 1.6 };
    detailScale = min(seen.px, LITE ? 0.4 : 0.72);
    OFF = [0, height(T), 0];
    const [, kind, path] = shotAt(T); let v = path(T).slice(), j = 0; for (const [t, k] of [[6.95, 3], [9.4, 5], [HIT, 26], [PLOP, 2.5], [77.9, 0]]) j += k * thud(T, t, 0.7); v[1] += j; v[4] += j * 0.5; if (T > 100.4 && T < 104) { const s = 3 * hold(T, 100.4, 100.7, 102, 104) * sin(T * 31); v[1] += s * 9; v[4] += s * 9; }
    if (X > Y) { const k = kind === 'W' && T > 167 ? 0.12 : 0.1; for (let i = 0; i < 3; i++) v[i] = lerp(v[i], 2 * v[i] - v[i + 3], k); }
    if (kind === 'W' && T < 99.6 || kind === 'W' && T > 112) v[1] = max(30, v[1]);
    const lens = { f: 700, near: 6 }; if (kind === 'P') { const p = partAt(T).at; for (let i = 0; i < 6; i++) v[i] += p[i % 3]; }
    const P = kind === 'I' ? aim(I(v.slice(0, 3)), I(v.slice(3)), 0, lens) : aim(v.slice(0, 3), v.slice(3), 0, lens);
    if (kind === 'I' || kind === 'W' && T > 99 && T < 112.2) islandScene(b, c, T, P, X, Y, o); else if (kind === 'S') leapScene(b, c, T, P, X, Y); else if (kind === 'F') freeScene(b, c, T, P, X, Y); else landScene(b, c, T, P, X, Y);
  }
  LATER.push(perchM, birdM, rockM, rigOld, rigNew, PLATES, robotLk);

  // ---- The page. A frame that throws is skipped, not the act; the canvases keep their scale. ----
  function play(stage, ms, t0, rate, frame, end) {
    let told = false; return stage.shoot(ms, (b, c, t) => { const T = t0 + t * rate; b.save(); c.save(); try { frame(b, c, T); } catch (e) { for (const x of [b, c]) { for (let i = 0; i < 64; i++) x.restore(); x.save(); } if (!told) { told = true; root.console?.warn?.('Gaoranger: skipped a frame', T.toFixed(2), e); } return; } b.restore(); c.restore(); root.SentaiKeyTurnKit.canvas.cover(T > 1.1 && T < END - 1.6); }, end);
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
  const FIRST = [keyArt, keyMesh];
  const READY = [...FIRST, lionC, eagleC, tigerC, bisonC, sharkC, ...LATER];
  let done1 = 0; const prepare = () => { if (done1 < READY.length) { const f = READY[done1++]; try { f(); } catch { /* it is made again where it is used */ } } };
  async function charge({ rotor }) {
    while (done1 < FIRST.length) prepare();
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
  themes.gaoranger = {
    models: LITE ? 'light' : 'full',
    bench: { covers: true, moments: [4, 12, 20, 34, 54, 68, 88, 96, 108, 122, 142, 152, 168, 180], ready: () => { while (done1 < READY.length) prepare(); } },
    get charge() { return reduced() ? undefined : charge; },
    get flight() { return reduced() ? undefined : flight; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
