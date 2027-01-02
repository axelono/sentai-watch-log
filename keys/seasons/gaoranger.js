// Gaoranger (2001) · The Balance. Rebuilt by Claude on the modelled kit (2027-01-01) from "The Leap", whose island, animals
// and valley it keeps (paint by ChatGPT). A key in a stone lion's mouth holds Animarium up in the sky. An ogre wrenches it out,
// the island's heart drops into the valley, and the island begins to rock. Its animals almost keep it level. Then a small bird
// sits down. The robot that stands in the fields with an empty chest catches it, gets its heart, and throws it back.
// One clock T runs through the three acts. World: RB units to one of the robot's, the fields at y = 0, front is -z.
(function (root) {
  'use strict';
  const { themes, pageLayer, svgEl, lerp, clamp, mix: tint } = root.SentaiKeyTurnKit;
  const { tau, rise, noise, line, poly, disc, fade, glow, theatre, frac, rgba, light, deep, space, model } = root.SentaiKeyTurnKit.canvas;
  const { aim, farPoint, face: flat, seg, vfade } = space;
  const { mats, lamps, loft, lathe: lathe0, ball: ball0, tube: tube0, plate: plate0, block: block0, join, move, mirror, over, texture, faces: facesOf, paint, robotRig, robotLook, robot, solidsOf, turn, beams, vec, drawing, sheet } = model;
  const { sin, cos, PI, min, max, floor, hypot, abs, atan2, pow, sqrt, round, ceil } = Math;
  const { add, sub, dot, cross, norm, mix: mid, app, mul } = vec;
  const white = '#ffffff', black = '#000000', sides = [-1, 1], gold = '#ffd27a', ember = '#ffb050';
  const ACT2 = 44, ACT3 = 91, END = 135, RB = 3.6, BS = 1.9, SL = 1.9; // the robot's, the animals' and the stone lion's size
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
  const HIGH = 9000, DECK = 5200, soft = (a, b, x) => { const u = unit((x - a) / (b - a)); return u * u * (3 - 2 * u); };
  let OFF = [0, HIGH, 0]; const I = p => [p[0] + OFF[0], p[1] + OFF[1], p[2] + OFF[2]];
  const rim = a => 1720 * (1 + 0.09 * sin(3 * a + 1) + 0.05 * sin(5 * a)) + 190 * Math.exp(-((atan2(sin(a), cos(a)) / 0.42) ** 2)) + 150 * Math.exp(-(((atan2(sin(a), cos(a)) - 0.34) / 0.2) ** 2)), polarOf = (x, z) => [atan2(x, -z), hypot(x, z)];
  const LAKE = [-640, 90, 470, 380], PEAK = [860, 560], lakeD = (x, z) => hypot((x - LAKE[0]) / LAKE[2], (z - LAKE[1]) / LAKE[3]);
  const BROW = -rim(0) + 40, HEADAT = [0, 4, BROW + 250], ROCK = [-1040, 128, -640], GROVE = [690, 0, -420];
  const top = (x, z) => { const [a, r] = polarOf(x, z), e = r / rim(a); return 60 * soft(0.95, 0.4, e) * (0.6 + 0.4 * sin(x / 310 + 1) * cos(z / 270)) * soft(1.05, 1.7, lakeD(x, z)) * soft(0, 500, z - BROW) - 26 * soft(0.93, 1, e); };
  const GREEN = ['#418551', '#498958', '#387d54', '#589556', '#48874e'].map(c => mats.matte(c, { rim: 0.06 })), EARTH = ['#b57651', '#80505a', '#ca8a65', '#674152'].map(c => mats.matte(c, { rim: 0.1 }));
  const topM = lazy(() => {
    // Keep the full rim. The textured meadow needs fewer rings inside it.
    const na = LITE ? 32 : 48, nr = LITE ? 9 : 11, V = [[0, top(0, 0), 0]], F = [];
    for (let j = 1; j <= nr; j++) for (let i = 0; i < na; i++) { const a = i / na * tau, r = rim(a) * (j / nr) ** 0.82, x = sin(a) * r, z = -cos(a) * r; V.push([x, top(x, z), z]); }
    for (let i = 0; i < na; i++) { const k = (i + 1) % na; F.push({ v: [0, 1 + i, 1 + k], m: GREEN[i % 5] }); for (let j = 0; j < nr - 1; j++) { const p = 1 + j * na, q = p + na; const m = GREEN[floor(noise(i * 7 + j * 13) * 5)]; F.push({ v: [p + i, q + i, q + k], m }, { v: [p + i, q + k, p + k], m }); } }
    return upward({ V, F }, [0, 1, 0]);
  });
  // Flat faces turned toward d.
  const upward = (M, d) => { const m = facet(M); return { V: m.V, F: m.F.map(f => dot(f.n, d) < 0 ? { ...f, v: [...f.v].reverse(), n: mul3(f.n, -1) } : f) }; };
  const DEEP = 1560; // how far down its flat foot is
  const rootM = lazy(() => {
    const na = LITE ? 32 : 48, nr = LITE ? 4 : 6, V = [], F = [], jut = (i, j) => 0.86 + 0.3 * noise(i * 5 + j * 11);
    for (let j = 0; j <= nr; j++) for (let i = 0; i < na; i++) { const a = i / na * tau, u = j / nr, r = rim(a) * (j ? (1 - u ** 1.5 * 0.66) * lerp(jut(i, j), 1, u ** 3) * (u < 0.2 ? 1.02 : 1) : 0.985); V.push([sin(a) * r, j ? -34 - (DEEP - 34) * u ** 1.3 * lerp(0.8 + 0.4 * noise(i * 3 + j), 1, u ** 4) : top(sin(a) * r, -cos(a) * r) - 5, -cos(a) * r]); }
    for (let j = 0; j < nr; j++) for (let i = 0; i < na; i++) { const k = (i + 1) % na; for (const v of [[j * na + i, j * na + k, (j + 1) * na + i], [j * na + k, (j + 1) * na + k, (j + 1) * na + i]]) F.push({ v, m: j === 0 ? GREEN[i % 5] : EARTH[(j + (noise(i * 9 + j) > 0.7 ? 1 : 0)) % 4] }); }
    F.push({ v: list(na, i => nr * na + i), m: EARTH[3] }); const M = facet({ V, F });
    return { V: M.V, F: M.F.map(f => { const q = f.v.reduce((s, i) => add(s, M.V[i], 1 / f.v.length), [0, 0, 0]); return dot(f.n, [q[0], (q[1] + 500) * 0.5, q[2]]) < 0 ? { ...f, v: [...f.v].reverse(), n: mul3(f.n, -1) } : f; }) };
  });
  const spikeM = lazy(() => join(...list(LITE ? 6 : 10, i => { const a = noise(i * 3) * tau, r = 760 + 560 * noise(i * 7), l = 240 + 260 * noise(i * 5); return outward(move(lathe([[0, -l], [60, -l * 0.55], [130 + 60 * noise(i), 0], [0, 40]], 6, EARTH[i % 4]), { at: [sin(a) * r, -1500 + (r - 560) * 0.82, -cos(a) * r] })); })));
  // A crag: rings of rock, narrower and rougher as they rise, with a flat top to stand on.
  const crag = (R, H, topR, seed, n = 11, rows = 7) => { n = less(n, 7); rows = less(rows, 4); const V = [], F = []; for (let j = 0; j <= rows; j++) for (let i = 0; i < n; i++) { const u = j / rows, a = i / n * tau + 0.3 * j, r = lerp(R, topR, 1 - (1 - u) ** 1.7) * (j < rows ? 0.84 + 0.34 * noise(i * 3 + j * 7 + seed) : 1); V.push([sin(a) * r, H * u + (j && j < rows ? H * 0.05 * (noise(i + j * 5 + seed) - 0.5) : 0) - (j ? 0 : 40), cos(a) * r]); }
    const st = ['#a89a92', '#948680', '#b8aaa0', '#84787a'].map(c => mats.matte(c, { rim: 0.12 })), grass = mats.matte('#5ea450'), snow = mats.matte('#f4f6ff'); for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) { const k = (i + 1) % n, m = H > 700 && j > rows * 0.62 && noise(i * 5 + j + seed) > 0.35 ? snow : j === 0 || noise(i * 3 + j * 9 + seed) > 0.86 ? grass : st[floor(noise(i + j * 11 + seed) * 4)]; F.push({ v: [j * n + i, j * n + k, (j + 1) * n + i], m }, { v: [j * n + k, (j + 1) * n + k, (j + 1) * n + i], m }); } F.push({ v: list(n, i => rows * n + i), m: H > 700 ? snow : st[2] }); return outward({ V, F }); };
  const CRAGS = lazy(() => [{ at: [PEAK[0], 0, PEAK[1]], M: crag(400, 860, 70, 1, 13, 9) }, { at: [470, 0, 1010], M: crag(330, 520, 60, 5) }, { at: [-240, 0, 1230], M: crag(420, 640, 60, 9) }, { at: [-960, 0, 960], M: crag(330, 430, 70, 14) }, { at: [ROCK[0], 0, ROCK[2]], M: crag(270, ROCK[1], 196, 21, 13, 3) }]);
  const leafC = ['#3f8a44', '#57a04a', '#2f7848', '#7ab04c'];
  const trunkM = lazy(() => join(tube0([[0, -0.3, 0], [0.05, 0.7, 0], [0, 1.4, 0.04]], u => 0.15 - 0.05 * u, LITE ? 4 : 6, mats.matte('#7a5240')), tube0([[0.03, 0.75, 0], [0.4, 1.3, 0.1]], 0.05, 4, mats.matte('#7a5240'))));
  const CLEAR = [[ROCK[0], ROCK[2], 330], [0, BROW, 620], [-640, 90, 640], [GROVE[0], GROVE[2], 235], [-60, -1000, 260], [PEAK[0], PEAK[1], 380], [470, 1010, 300], [-240, 1230, 390], [-960, 960, 320], [480, -830, 240], [-1010, -560, 260], [-800, -420, 240]], MEADOW = (x, z) => z < -520 && abs(x) < 1180;
  const WOODS = lazy(() => { const o = []; for (let i = 0; o.length < (LITE ? 46 : 84) && i < 1500; i++) { const a = noise(i * 3 + 1) * tau, r = rim(a) * 0.93 * sqrt(noise(i * 7 + 2)), x = sin(a) * r, z = -cos(a) * r; if (MEADOW(x, z) || CLEAR.some(q => hypot(q[0] - x, q[1] - z) < q[2]) || abs(x - riverX(z)) < 120 && z < 0 || o.some(t => hypot(t.x - x, t.z - z) < 130)) continue; o.push({ x, z, y: top(x, z), s: 105 + 70 * noise(i * 11), k: i % 4, n: i }); }
    for (const [dx, dz, s] of [[-250, 120, 170], [-150, 290, 190], [80, 300, 165], [265, 170, 180], [300, -40, 160]]) o.push({ x: GROVE[0] + dx, z: GROVE[2] + dz, y: top(GROVE[0] + dx, GROVE[2] + dz), s, k: abs(dx) % 4, n: dx }); return o; });
  const tuftM = lazy(() => ['#6ab84e', '#8cc858', '#4ea050'].map((c, k) => { const m = mats.matte(c, { two: true, wrap: 0.5 }), fl = mats.paint(['#ffd84a', '#ff7a5a', '#fff4e0'][k], { two: true }), V = [], F = []; for (let i = 0; i < 6; i++) { const a = i / 6 * tau + k, l = 0.7 + 0.5 * noise(i + k * 9), q = V.length; V.push([cos(a) * 0.12 - sin(a) * 0.08, 0, sin(a) * 0.12 + cos(a) * 0.08], [cos(a) * 0.12 + sin(a) * 0.08, 0, sin(a) * 0.12 - cos(a) * 0.08], [cos(a) * 0.62 * l, l, sin(a) * 0.62 * l]); F.push({ v: [q, q + 1, q + 2], m }); if (i % 3 === 0) { const h = [cos(a) * 0.3, l * 1.15, sin(a) * 0.3], p = V.length; for (let j = 0; j < 5; j++) V.push([h[0] + cos(j * tau / 5) * 0.13, h[1] + 0.03, h[2] + sin(j * tau / 5) * 0.13]); F.push({ v: list(5, j => p + j), m: fl }); } } return facet({ V, F }); }));
  const TUFTS = lazy(() => { const o = [], put = (cx, cz, r0, r1, n, seed, big = 1) => { for (let i = 0; i < some(n, 0.6); i++) { const a = noise(i * 3 + seed) * tau, r = lerp(r0, r1, sqrt(noise(i * 7 + seed))), x = cx + cos(a) * r, z = cz + sin(a) * r; if (hypot(x, z) > rim(polarOf(x, z)[0]) * 0.985 || lakeD(x, z) < 1.12) continue; o.push({ x, z, low: big < 1, y: top(x, z), s: (30 + 34 * noise(i * 5 + seed)) * big, k: i % 3, n: i + seed }); } }; put(GROVE[0], GROVE[2], 60, 300, 34, 3); put(-170, -1215, 0, 165, 44, 61); put(40, -1290, 0, 130, 16, 77); put(-270, -1425, 0, 135, 110, 91, 0.36); put(LAKE[0] - 60, LAKE[1] - 440, 0, 300, 30, 60); put(0, BROW + 190, 120, 520, 44, 100); put(-500, -1050, 60, 560, 46, 210); put(480, -1000, 60, 620, 46, 300); put(ROCK[0] - 260, ROCK[2] + 120, 0, 260, 20, 160); return o; });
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
      if (size < least || size > (uv === turfUV ? 9000 : 2300) || x > seen.x1 || r < seen.x0 || y > seen.y1 || b < seen.y0) continue;
      const p = face.line(), area = abs(space.area(p)), pixels = area * detailScale ** 2;
      if (area < 48 || pixels <= limit) continue;
      const a = strength * rise(size, least, least * 2) * (1 - (uv === turfUV ? rise(size, 6000, 9000) : rise(size, 1300, 2300))) * rise(pixels, limit, limit * 2.5);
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

  // Wind in the leaves; more of it while the island moves. LEAN: how far the slant pulls a tree over, east and south.
  let GUST = 0, LEAN = [0, 0]; const gust = (T, x) => GUST * (0.5 + 0.5 * sin(T * 5 + x / 160));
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
    const centre = add(at, [LEAN[0] * t.s * 1.5, t.s * 1.62, (sway + LEAN[1]) * t.s]), p = P.proj(centre);
    if (!p || p[2] < 45) return;
    const k = t.s * P.f / p[2], x = p[0], y = p[1];
    if (abs(x) > seen.x1 + 1.4 * k || abs(y) > seen.y1 + 1.58 * k) return;
    items.push({ d: away(P, centre) - t.s * 0.25, draw() {
      c.save();
      const tilt = (0.03 * sin(t.n) + sway * 0.32 + LEAN[0] * 0.8) * rise(k * detailScale, 50, 85);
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
    for (let i = 0; i < 260; i++) { const x = r() * 2300 - 1150, z = -420 - 1400 * r(); if (abs(riverX(z) - x) > 92 && hypot(x, z) < rim(atan2(x, -z)) * 0.95) bank.push({ x, z, y: top(x, z), s: 34 + 50 * r(), k: i % 3, n: i + 700 }); }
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
        const wind = 0.063 * sin(T * 1.6 + t.n) + 0.32 * gust(T, t.x);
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
  const MOUTH = [0, 58 * SL, -100 * SL], lookS = lazy(() => list(9, i => mats.glow(tint('#4a4038', '#ffd060', i / 8))));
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
    const p = (x, y, z) => P.proj(add(at, [x, y, z], SL));
    const k = SL * P.f / away(P, at);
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

  // wake: how lit its eyes are; jaw: how far the mouth stands open.
  function stoneFaces(items, c, P, B, wake, jaw) {
    const at = HEADAT; items.push(...chasing(faces(c, P, stoneM(), { at, scale: SL }, B), true));
    const angle = (at[2] - P.pos[2]) / away(P, at);
    if (angle > 0.42 && away(P, at) < 3400) items.push({ d: away(P, add(at, [0, 145, -106], SL)) - 35, draw() {
      c.save(); c.globalAlpha *= rise(angle, 0.42, 0.79) * (1 - rise(away(P, at), 2400, 3400));
      goldwork(c, P, at, wake); c.restore();
    } });
    items.push(...faces(c, P, jawM(), { at: add(at, [0, 82, -28], SL), R: turn(-jaw, 0, 0), scale: SL }, B));
    const m = add(at, [0, 78, -76], SL); if (P.pos[2] < at[2] - 40) items.push({ d: away(P, m) + 40, draw: () => { const o = jaw * 62; flat(c, P, [[-46, 90, -50], [46, 90, -50], [44, 78 - o, -52], [-44, 78 - o, -52]].map(p => add(at, p, SL)), tint('#1a1210', '#ffb84a', wake)); if (wake > 0.05) lay(c, () => spot(c, P, m, 190, '#ffc860', 0.7 * wake)); } });
    for (const d of sides) { const p = add(at, [d * 46, 160, -70], SL); if (P.pos[2] < at[2]) items.push({ d: away(P, p) - 34 * SL, draw: () => { flat(c, P, [[-20, 3], [0, 11], [20, 6], [16, -7], [-14, -8]].map(([x, y]) => add(p, [d * x, y, -2 + abs(x) * 0.3], SL)), tint('#153437', '#ffda62', wake), '#452837', 2.2 * P.f / away(P, p)); if (wake > 0.05) lay(c, () => spot(c, P, add(p, [0, 0, -14]), 120, ember, 0.56 * wake)); } }); }
  }

  // Paint the lake in its own plane. The bank, foam and surface glints
  // have the same depth as the swimming shark. One small, bounded clip.
  // SLOP: how the lake's surface slants, east and south; it lags behind the island.
  let SLOP = [0, 0]; const lakeY = (x, z) => 5 + clamp((x - LAKE[0]) * SLOP[0] + (z - LAKE[1]) * SLOP[1], -60, 130);
  function lagoon(c, P, T, edge) {
    if (away(P, I([LAKE[0], 4, LAKE[1]])) > 4200) return;
    const path = onStage(edge);
    if (path.length < 3) return;
    c.save(); c.beginPath(); for (const p of path) c.lineTo(...p); c.closePath(); c.clip();
    const center = P.proj(I([LAKE[0], 4, LAKE[1]]));
    if (center && center[2] > 60) wash(c, center[0], center[1], 390 * P.f / center[2], 176 * P.f / center[2], '#075997ac');
    for (let i = 0; i < some(230); i++) {
      const a = noise(i + 2) * tau, d = sqrt(noise(i + 74));
      const lx = LAKE[0] + cos(a) * d * 470 + 4 * sin(i + T), lz = LAKE[1] + sin(a) * d * 380, p = P.proj([lx, lakeY(lx, lz), lz]);
      if (!p || p[2] < 50 || abs(p[0]) > seen.x1 + 150 || abs(p[1]) > seen.y1) continue;
      const k = P.f / p[2], w = 0.5 + 0.44 * sin(i + T * 2);
      dab(c, p[0], p[1], (3 + noise(i) * 31) * k, 0.72 * k, -0.03, i % 3 ? rgba('#f1ffde', w * 0.75) : '#0d4c835c');
    }
    line(c, path, '#dbfff05e', 17); line(c, path, '#fbffcfca', 4); c.restore();
  }

  const droplet = lazy(() => texture(48, 48, c => {
    const g = c.createRadialGradient(20, 22, 3, 24, 24, 21);
    for (const [pos, col] of [[0,'#91eaff50'],[0.64,'#86c9f088'],[0.93,'#f3fffedd'],[1,'#ffffff00']]) g.addColorStop(pos, col);
    disc(c, 24, 24, 22, g);
    dab(c, 15, 13, 7, 3.8, -0.63, '#ffffffed'); dab(c, 32, 34, 4, 2.6, -0.6, '#edfffc');
  }));
  LATER.push(droplet);

  // ---- Water that falls off the edge. lip: where it leaves; dir: outward; lag: 0 falls, 1 streams upward as the island drops away. ----
  let DN = [0, -1, 0]; // the world's down, as the island feels it
  function fall(c, P, lip, dir, w, len, T, { lag = 0, a = 1, spread = 1.4, n = LITE ? 5 : 8, push = 30 } = {}) {
    if (a <= 0.01) return; const S = [dir[2], 0, -dir[0]], K = LITE ? 9 : 13, at = (x, s) => { const u = s / len, k = 1 + spread * u; return [lip[0] + S[0] * x * k + dir[0] * (6 + push * sqrt(s / 60)), lip[1] + 10 * sin(s / 90 - T * 3 + x), lip[2] + S[2] * x * k + dir[2] * (6 + push * sqrt(s / 60))].map((v, i) => v + DN[i] * s * (1 - 1.55 * lag * min(1, u * 1.6 + 0.15))); };
    const g0 = P.proj(at(0, 0)), g1 = P.proj(at(0, len)) || P.proj(at(0, len * 0.5)); if (!g0 && !g1) return; const A = g0 || [g1[0], g1[1] - 900], Z = g1 || [A[0], A[1] + 900], y1 = abs(Z[1] - A[1]) < 4 ? A[1] + 4 : Z[1];
    for (let i = 0; i < n; i++) {
      const x0 = ((i + 0.02) / n - 0.5) * w, x1 = ((i + 0.98) / n - 0.5) * w, L = [], R = []; for (let k = 0; k <= K; k++) { const s = (k / K) ** 1.5 * len * (0.82 + 0.18 * noise(i * 3)), wv = w * 0.05 * sin(s / 130 - T * 2.2 + i * 2) * min(1, s / 200), p = P.proj(at(x0 + wv, s)), q = P.proj(at(x1 + wv, s)); if (p && q) { L.push([p[0], p[1]]); R.push([q[0], q[1]]); } }
      if (L.length < 2) continue; const c0 = i % 3 === 1 ? '#37b6da' : i % 3 ? '#edffff' : '#7ae4ed', g = c.createLinearGradient(A[0], A[1], Z[0], y1); g.addColorStop(0, rgba(c0, 0.92 * a)); g.addColorStop(0.55, rgba(c0, 0.6 * a)); g.addColorStop(1, rgba(c0, 0)); poly(c, [...L, ...R.reverse()], g);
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
  // o: { flow (0 dry, 1 full), mouth (the spring in the stone lion's mouth), lag, long }
  function falls(c, P, T, near1, o) {
    for (const q of FALLS()) { const dir = [sin(q.a), 0, -cos(q.a)], lip = q.p, side = dot(dir, sub(P.pos, lip)) > 0; if (side !== near1) continue; const draw = () => fall(c, P, lip, dir, q.w * (0.25 + 0.75 * o.flow), q.l * (o.long || 1) * o.flow, T, { lag: o.lag, a: min(1, o.flow * 2) }); if (o.into) o.into.push({ d: away(P, lip), draw }); else draw(); }
    if (o.into) return;
    if ((P.pos[2] < BROW + 60) === near1 && o.mouth > 0.01) fall(c, P, add(HEADAT, MOUTH), [0, 0, -1], 150 * (0.3 + 0.7 * o.mouth), (o.spout || 2000) * o.mouth, T, { lag: o.lag, spread: 2.2, push: o.push ?? 84 });
  }

  // The same three banks seen at different distances. The light breaks on
  // the left edges. Quiet, long streaks above the peaks leave room for faces.
  const banks = list(3, i => lazy(() => texture(512, 288, c => {
    const r = rng(732 + i * 55);
    wash(c, 256, 164, 256, 118, '#6f9fd0be');
    for (let j = 0; j < 35; j++) {
      const x = 76 + r() * 360, y = 75 + 76 * (j / 35) + 61 * abs(x - 256) / 180;
      const w = 18 + r() * 56, h = 0.93 * w, k = j / 35;
      const shadow = tint('#a9c6e4', '#7aa4d0', k), sun = tint('#ffffff', '#f4f8fb', k);
      const g = fade(c, x - w / 3, y - h, x + w * 0.28, y + h * 0.75, sun, '#eef5fb', shadow, shadow);
      dab(c, x, y, w, h, 0, g);
      for (let u = 0; u < 24; u++) {
        const a = r() * PI + PI, rad = r() * w * 0.26;
        const cx = x + cos(a) * w * 0.84, cy = y + sin(a) * h * 0.82;
        dab(c, cx, cy, rad, rad, 0, fade(c, cx, cy - rad, cx, cy + rad, rgba(sun, 0.88), '#f2f8fc82', '#eaf4fb00'));
      }
    }
    for (let j = 0; j < 84; j++) {
      const x = 55 + r() * 405, y = 180 + r() * 56;
      dab(c, x, y, 12 + 54 * r(), r() * 7, -0.05, '#e6f2fa4b');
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
        dab(c, cx, cy, r() * w * 0.62, 0.36 + r() * 3.3, -0.09, i % 3 ? '#ffffff26' : '#dff2ff1e');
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
  const dayAt = () => 1;
  const skyCols = (T, up) => { const d = dayAt(T), low = ['#1f6cc4', '#59ade9', '#bfe6f4', '#fff3d2'], high = ['#0f4c9e', '#2f8ddb', '#8fdcf6', '#f2fbf4']; return low.map((c, i) => tint(c, high[i], up)); };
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
    const s = P.proj(add(P.pos, SUN, 5e4)); if (s) { lay(b, () => { glow(b, s[0], s[1], 620, '#fff0c0', 0.5); glow(b, s[0], s[1], 260, '#fffbe0', 0.8); }); disc(b, s[0], s[1], 44, '#fff6dc'); }
  }
  const SUN = norm([-0.5, 0.72, -0.5]);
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
  function cloudFloor(b, P, X, Y) { const h = P.horizon; if (P.pos[1] < DECK) return; const g = b.createLinearGradient(0, h - 6, 0, h + 1320); g.addColorStop(0, '#eef9f6'); g.addColorStop(0.12, '#b9def0'); g.addColorStop(0.5, '#7fb8dc'); g.addColorStop(1, '#5b93c4'); b.fillStyle = g; b.fillRect(-X * 1.3, h - 2, X * 2.6, max(Y * 3, Y * 1.4 - h)); }
  // The valley from high up: fields, a river, woods and villages, laid flat under the clouds.
  const MAPR = 15000, mapTex = lazy(() => texture(LITE ? 768 : 1152, LITE ? 768 : 1152, c => {
    const r = rng(4410), S = c.canvas.width / 1000; c.scale(S, S); c.fillStyle = '#6fa85a'; c.fillRect(0, 0, 1000, 1000);
    const riverAt = y => 430 + 130 * sin(y / 150) + 50 * sin(y / 57);
    for (let j = -1; j < 46; j++) for (let i = -1; i < 34; i++) { const x = i * 31 + (j % 2) * 12 + 4 * r(), y = j * 22 + 3 * r(), k = r(); if (noise(floor(i / 4) * 7 + floor(j / 5) * 13) > 0.72) continue; poly(c, [[x, y], [x + 28, y + 2 * r()], [x + 27, y + 19], [x + 1, y + 18]], k < 0.34 ? '#8fd0e6' : k < 0.5 ? '#b9e2ec' : k < 0.68 ? '#a9c65a' : k < 0.84 ? '#7fb552' : '#d9cf72', '#4f8746', 1.3); }
    for (let i = 0; i < 2600; i++) { const j = floor(r() * 46), q = floor(r() * 34); if (noise(floor(q / 4) * 7 + floor(j / 5) * 13) <= 0.72) continue; const x = q * 31 + r() * 31, y = j * 22 + r() * 22; dab(c, x + 2, y + 3, 5, 4, 0, '#1f5a3c'); dab(c, x, y, 5, 4, 0, ['#2f7d47', '#3f9450', '#58a854'][i % 3]); }
    const q = list(60, i => [riverAt(i * 17.5), i * 17.5 - 10]); line(c, q, '#3f7f4a', 27); line(c, q, '#3c9ccb', 21); line(c, q, '#8fdcf0', 9); line(c, [[0, 610], [300, 590], [640, 640], [1000, 600]], '#e8dfbf', 3.4);
    for (let v = 0; v < 17; v++) { const x = 60 + r() * 880, y = 60 + r() * 880; for (let i = 0; i < 9; i++) { const a = x + (r() - 0.5) * 62, b = y + (r() - 0.5) * 44; c.fillStyle = '#23504a66'; c.fillRect(a + 2, b + 2, 9, 7); c.fillStyle = ['#b9653f', '#8a744e', '#5a6a80'][i % 3]; c.fillRect(a, b, 9, 3.4); c.fillStyle = ['#d98a5a', '#b29a6a', '#8496ac'][i % 3]; c.fillRect(a, b + 3.4, 9, 3.4); } }
  }));
  function landBelow(c, P, X, Y) {
    const h = P.horizon; c.fillStyle = fade(c, 0, h, 0, h + 1100, '#e4f4f4', '#a8d2d8', '#7fb884', '#6fa85a'); c.fillRect(-X * 1.3, h - 2, X * 2.6, max(Y * 3, Y * 1.4 - h));
    const n = LITE ? 7 : 10; sheet(c, P, (u, v) => [(u - 0.5) * 2 * MAPR, 0, lerp(-6000, 24000, v)], mapTex(), { nu: n, nv: n, alpha: true });
    c.fillStyle = fade(c, 0, h, 0, h + 1500, '#e4f4f4', '#cfe8f0a0', '#b4dcec66', '#9fd0e640'); c.fillRect(-X * 1.3, h - 2, X * 2.6, max(Y * 3, Y * 1.4 - h));
  }
  LATER.push(mapTex);
  const mist = (c, X, Y, a, col = '#f8e8e0') => { if (a > 0.004) { c.fillStyle = rgba(col, min(1, a)); c.fillRect(-X * 1.3, -Y * 1.3, 2.6 * X, 2.6 * Y); } };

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


  // The island in its own place: its middle at the origin, y up. o: { inside, far, belly, flow, mouth, lag, wake, jaw }.
  // From under the rim: can what stands on the island still be seen over its edge?
  const nearTop = Q => Q.pos[1] > -max(900, 3.2 * (hypot(Q.pos[0], Q.pos[2]) - 1900));
  function isle(b, P, T, B, items, o = {}) {
    const above1 = P.pos[1] > -40, place = { at: OFF }; falls(b, P, T, false, o);
    const small = () => {
      for (const q of CRAGS()) summit(items, b, P, B, q); stoneFaces(items, b, P, B, o.wake, o.jaw);
      for (const t of WOODS()) { const w = gust(T, t.x), sway = 0.03 * sin(T * 0.9 + t.n) + 0.12 * w, at = [t.x, t.y, t.z]; if (LITE && away(P, at) > 2600 && t.n % 3 === 0 && o.far) continue; items.push(...faces(b, P, trunkM(), { at, R: turn(LEAN[1] * 0.7, 0, -LEAN[0] * 0.75), scale: t.s }, B)); canopy(items, b, P, t, at, sway); }
      if (!o.far) { undergrowth(items, b, P, T); for (const t of TUFTS()) { if (t.low && (T < 52 || T > 57)) continue; const at = [t.x, t.y, t.z]; if (away(P, at) < 1500) items.push(...faces(b, P, tuftM()[t.k], { at, R: turn(-0.1 * sin(T * 1.6 + t.n) - 0.4 * gust(T, t.x), t.n, 0), scale: t.s }, B)); } }
    };
    const under = () => paint([...cliffs(b, P, B), ...faces(b, P, spikeM(), place, B)]);
    if (!above1) { if (!o.belly || nearTop(P)) { paint(glaze(faces(b, P, topM(), place, B), topM(), turf(), turfUV, 1, LITE ? 28 : 17)); water(b, P, T, o.river ?? 1); o.ground?.(); small(); paint(items); } under(); o.skin?.(); falls(b, P, T, true, o); return; }
    under(); o.skin?.(); const grass = faces(b, P, topM(), place, B);
    paint(glaze(grass, topM(), turf(), turfUV, 1, LITE ? 28 : 17)); water(b, P, T, o.river ?? 1); o.ground?.(); small(); falls(b, P, T, true, { ...o, into: items }); paint(items); vines(b, P); falls(b, P, T, true, { ...o, flow: 0 });
  }
  function water(b, P, T, river) {
    const n = 34, ringp = (k, flat1) => list(n, i => { const a = i / n * tau, w = k * (1 + 0.05 * sin(a * 3) + 0.03 * sin(a * 7)), x = LAKE[0] + cos(a) * LAKE[2] * w, z = LAKE[1] + sin(a) * LAKE[3] * w, y = lakeY(x, z); if (flat1) return [x, 3, z]; const over = max(0, y - 30) * 0.9; return [x + cos(a) * over, max(y, 3), z + sin(a) * over]; });
    flat(b, P, ringp(1.07, 1), '#d8c890'); if (hypot(...SLOP) > 0.03) flat(b, P, ringp(1, 1), '#8a8a5a'); const q = flat(b, P, ringp(1), p => { let a = 1e9, z = -1e9; for (const v of onStage(p)) { a = min(a, v[1]); z = max(z, v[1]); } return fade(b, 0, a, 0, z, '#60beb9', '#47bdd8', '#116199'); });
    if (q) lagoon(b, P, T, q);
    const { L, R } = RIVER(), wide = (a, z) => add(a, sub(a, z), 0.16), wet = tint('#8f8a58', '#24a2b9', river); for (let i = 0; i < L.length - 1; i++) flat(b, P, [wide(L[i], R[i]), wide(R[i], L[i]), wide(R[i + 1], L[i + 1]), wide(L[i + 1], R[i + 1])], '#d2c48c', '#d2c48c', 1.4); for (let i = 0; i < L.length - 1; i++) flat(b, P, [L[i], R[i], R[i + 1], L[i + 1]], wet, wet, 1.4);
    if (river > 0.1) for (let i = 0; i < some(26); i++) { const u = frac(noise(i * 3) + T * 0.12), z = lerp(LAKE[1] - 330, HEADAT[2], u), x = riverX(z) + (noise(i * 7) - 0.5) * 80; seg(b, P, [x, top(x, z) + 8, z], [riverX(z - 60) + x - riverX(z), top(x, z - 60) + 8, z - 60], rgba(white, 0.5 * river), 2); }
  }
  const lightI = (T, o = {}) => lamps({ sun: { dir: o.sun || SUN, col: '#fff0d4', power: 1.02 }, amb: 0.46, sky: '#a7d8ff', ground: '#81658b', rim: '#ffdf9b', env: 1.04, haze: ['#d8ecf6', 3600, 13000, 0.5], points: o.points || [] });
  LATER.push(topM, rootM, spikeM, CRAGS, trunkM, WOODS, tuftM, TUFTS, RIVER, stoneM, jawM, FALLS, CLOUDS);
  // Each animal comes in two sizes of model: one to stand before, and on phones a plainer one for the shots from far away.
  let FAR1 = false; const two = f => { const near = lazy(f), far = lazy(() => { FAR1 = true; try { return f(); } finally { FAR1 = false; } }); return g => g ? far() : near(); }, few = (n, k) => FAR1 ? max(k, round(n * 0.5)) : n;
  const latheF = (p, n, ...r) => lathe(p, few(n, 5), ...r), blobF = (at, r, m, n = 8, k = 6, ...q) => blob(at, r, m, few(n, 5), few(k, 3), ...q), ball0F = (r, m, n, k, ...q) => ball0(r, m, few(n, 5), few(k, 4), ...q), tubeF = (p, r, n, ...q) => tube(p, r, few(n, 4), ...q);
  // ---- The five animals. Each is a jointed body of enamelled plates with two living eyes; front is -z, soles on y = 0. ----
  // A body laid along z: sections [how far forward, half width, half height, lift, squareness], back to front.
  // m may be a function (round, along): round 0 is the belly, 0.5 the back.
  const along = (sec, n, rows, m, o) => move(loft(sec.map(([s, w, h, y = 0, e = 2.2]) => ({ y: s, rx: w, rz: h, z: y, e }))).mesh(FAR1 ? 6 : less(n, 7), FAR1 ? 2 : less(rows, 3, 0.7), m, o), { turn: [-PI / 2, 0, 0] });
  const limb = (sec, n, m) => loft(sec.map(([y, x, z, dz = 0]) => ({ y, rx: x, rz: z, z: dz, e: 2.5 }))).mesh(FAR1 ? 5 : less(n, 6), sec.length - 1, m);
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
    const up = app(H.R, [0, 1, 0]), U = norm(cross(up, n)), V = cross(n, U), sd = dot(U, app(H.R, [d, 0, 0])) > 0 ? 1 : -1, s = E.s * H.s * (1 + 0.5 * ((e.wide || 1) - 1)), pt = (x, y) => P.proj(add(add(p0, U, x * s * sd), V, y * s)); // x runs outward, away from the nose
    const N = 9, top = x => 0.86 * sqrt(max(0, 1 - x * x)) + 0.1 * x, bot = x => -0.66 * sqrt(max(0, 1 - x * x)) + 0.1 * x, open = unit(e.open), lidY = x => lerp(-0.5, 0.95, open) + (e.slant || 0) * (x + 0.2) * 0.9, sq = (f, g) => { const q = []; for (let i = 0; i <= N; i++) { const x = i / N * 2 - 1; q.push(pt(x, f(x))); } for (let i = N; i >= 0; i--) { const x = i / N * 2 - 1; q.push(pt(x, g(x))); } return q.some(v => !v) ? null : q; };
    const rim = sq(x => top(x) * 1.28 + 0.05, x => bot(x) * 1.3 - 0.04); if (!rim) return; poly(c, rim, '#17141a');
    const sk = sq(x => top(x) * 1.08, x => bot(x) * 1.08); if (!sk) return; poly(c, sk, E.lid);
    if (open < 0.07) { const q = []; for (let i = 0; i <= N; i++) { const x = i / N * 2 - 1; q.push(pt(x, -0.32 - 0.2 * (1 - x * x) * (1))); } line(c, q, '#17141a', max(1.2, s * 0.2 * P.f / away(P, p0))); return; }
    const low = x => max(bot(x), -9), q = sq(x => max(low(x), min(top(x), lidY(x))), low); if (!q) return;
    c.save(); c.beginPath(); q.forEach((v, i) => i ? c.lineTo(v[0], v[1]) : c.moveTo(v[0], v[1])); c.closePath(); c.clip();
    const all1 = sq(x => 1.2, x => -1.2); if (all1) poly(c, all1, fade(c, ...(pt(0, 0.9) || [0, 0]).slice(0, 2), ...(pt(0, -0.8) || [0, 1]).slice(0, 2), deep(E.col, 0.76), E.col, light(E.col, 0.76)));
    const lx = clamp(e.look?.[0] || 0, -0.5, 0.5), ly = clamp(e.look?.[1] || 0, -0.4, 0.4), round1 = (cx, cy, rx, ry, col) => { const o = []; for (let i = 0; i < 12; i++) o.push(pt(cx + cos(i / 12 * tau) * rx, cy + sin(i / 12 * tau) * ry)); if (!o.some(v => !v)) poly(c, o, col); };
    round1(lx * sd - 0.04, ly + 0.02, 0.3, 0.36, '#0d0a10'); round1(lx * sd + 0.1 * sd, ly + 0.2, 0.09, 0.1, white); c.restore();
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
    const cuff = move(latheF([[r * 0.98, 0], [r * 1.12, 5], [r * 1.12, 13], [r * 0.95, 18]], 10, trim), { at: [0, -b * 0.93, 0] }), disc1 = d => move(latheF([[0, 0], [r * 1.15, 0], [r * 1.02, 6], [r * 0.45, 9], [0, 9]], 10, trim, { hard: false }), { at: [d * r * 1.2, -a * 0.12, 0], turn: [0, 0, -d * PI / 2] });
    const paw = join(move(along([[-r * 0.8, r * 0.7, r * 0.5, 0], [0, r * 1.05, r * 0.72, 0], [r * 0.9, r * 1.12, r * 0.55, -r * 0.1], [r * 1.35, r * 0.7, r * 0.3, -r * 0.24]], 9, 3, q.paw || low), { at: [0, -r * 0.45, 0] }), ...(q.hoof ? [] : [-0.55, 0, 0.55].map(x => move(petal(r * 0.55, r * 0.17, r * 0.16, INK), { at: [x * r, -r * 0.72, -r * 1.05], turn: [-PI / 2 - 0.25, 0, 0] }))));
    const cs = [[-46, w * 0.86, h * 0.86], [-6, w * 0.98, h * 0.98, 1], [34, w * 1.05, h * 1.08, 4 + (q.hump || 0)], [66, w * 0.96, h * 1.0, 8 + (q.hump || 0) * 0.7], [92, w * 0.6, h * 0.68, 14]], hs = [[-L - 26, w * 0.34, h * 0.4, 6], [-L, w * 0.8, h * 0.82, 2], [-L * 0.55, w * 0.94, h * 0.92, 1], [0, w * 0.86, h * 0.86], [34, w * 0.8, h * 0.8]];
    const bones = [['chest', null, [0, 0, 0], join(along(cs, n, 7, (u, v) => back(u, v * 0.5 + 0.5)), ...(q.onChest || []))], ['hips', 'chest', [0, 0, 44], along(hs, n, 7, (u, v) => back(u, v * 0.5))]];
    let t = 'hips', p = [0, h * 0.42, L + 14]; q.tail.forEach((M, i) => { bones.push(['tail' + i, t, p, M]); t = 'tail' + i; p = [0, 0, q.tl]; });
    for (const [s, d] of [['L', 1], ['R', -1]]) { bones.push(['fu' + s, 'chest', [d * w * 0.82, -h * 0.28, -48], join(up, disc1(d))], ['fl' + s, 'fu' + s, [0, -a, 0], join(lowL, cuff)], ['fp' + s, 'fl' + s, [0, -b, 0], paw], ['hu' + s, 'hips', [d * w * 0.78, -h * 0.2, L * 0.62], join(move(up, { scale: [1.12, 1, 1.25] }), disc1(d * 1.12))], ['hl' + s, 'hu' + s, [0, -a, 0], join(lowL, cuff)], ['hp' + s, 'hl' + s, [0, -b, 0], paw]); }
    bones.push(...q.head); const f = -r * 0.98;
    return creature(bones, { ...q.o, kind: 'four', hgt: a + b + r + h * 0.28, soles: [...['fpL', 'fpR', 'hpL', 'hpR'].flatMap(k => [[k, [0, f, -r]], [k, [0, f, r * 0.6]]]), ['chest', [0, -h * 1.02, -30]], ['hips', [0, -h * 0.94, 30]]] });
  }
  const CONE = (l, r, m, at, t) => move(latheF([[r, 0], [r * 0.62, l * 0.5], [0, l]], 6, m), { at, turn: t });
  const lionC = two(() => {
    const red = enamel('#dc2132'), dark = enamel('#931534'), amber = enamel('#f2a332'), rust = enamel('#d2602a');
    const mane = (n, r0, len, w, z, tip, m, m2, off) => list(n, i => { const a = (i + off) / n * tau, big = 1 + 0.16 * -cos(a); return move(petal(len * big, w, 9, m, m2), { at: [sin(a) * r0, cos(a) * r0 * 1.02, z], turn: [tip, 0, -a] }); }); // the turn goes lean, tip, so the plate points outward and back
    const tip = (M, k) => ({ V: M.V.map(v => [v[0], v[1], v[2] + max(0, hypot(v[0], v[1]) - 44) * k]), F: M.F }), k = LITE ? 9 : 13;
    const head = join(along([[-14, 40, 42], [18, 47, 47, 2], [46, 43, 40, 0], [66, 31, 30, -6]], 13, 5, red), along([[48, 29, 22, -13], [78, 28, 19, -15], [98, 20, 13, -13], [104, 10, 6, -11]], 11, 4, IVORY), move(petal(30, 13, 5, INK), { at: [0, 6, -98], turn: [PI / 2 + 0.9, 0, 0], scale: [1, 0.8, 1] }), blobF([0, -2, -103], [11, 7, 6], INK, 8, 5),
      move(petal(62, 15, 7, GOLD), { at: [0, 16, -66], turn: [0.95, 0, 0] }), ...pair(d => move(petal(30, 13, 6, red, amber), { at: [d * 30, 36, -10], turn: [0.1, 0, -d * 0.5] })), ...pair(d => CONE(17, 5, white1, [d * 15, -26, -84], [PI, 0, 0])), ...pair(d => move(petal(34, 8, 5, amber), { at: [d * 18, 27, -58], turn: [0.5, 0, -d * 1.1] })));
    const jaw = join(along([[0, 25, 8], [34, 23, 8, -1], [54, 14, 6, 0]], 10, 3, IVORY), move(block0(34, 3, 44, GUM, { bevel: 0 }), { at: [0, 5.5, -22] }), move(block0(18, 3, 34, TONGUE, { bevel: 0 }), { at: [0, 8, -24] }), ...pair(d => CONE(12, 4, white1, [d * 11, 6, -46], [0, 0, 0])), move(petal(34, 12, 7, amber, rust), { at: [0, -4, -34], turn: [PI - 0.5, 0, 0] }));
    return fourLegs({ a: 78, b: 70, w: 52, h: 54, L: 88, r: 19, coat: (u, v) => u < 0.16 || u > 0.84 ? amber : red, low: dark, paw: IVORY, trim: GOLD, tl: 44, onChest: [move(petal(70, 26, 12, GOLD, amber), { at: [0, 26, -84], turn: [PI - 0.35, 0, 0] })],
      tail: [tubeF([[0, 0, 0], [0, 0, 46]], u => 9 - 2 * u, 7, red), tubeF([[0, 0, 0], [0, 0, 46]], u => 7 - u, 7, red), join(tubeF([[0, 0, 0], [0, 0, 30]], 6, 7, red), move(petal(58, 17, 15, amber, rust), { at: [0, 0, 22], turn: [-PI / 2, 0, 0] }))],
      head: [['neck', 'chest', [0, 34, -66], along([[-20, 44, 46], [20, 42, 46], [56, 38, 42]], 12, 3, rust)], ['mane', 'neck', [0, 14, -46], join(tip(join(...mane(k, 30, 88, 19, 16, 0, rust, amber, 0.5)), 0.75), tip(join(...mane(k, 34, 62, 16, -4, 0, amber, enamel('#ffc44e'), 0)), 0.5))], ['head', 'neck', [0, 16, -52], head], ['jaw', 'head', [0, -26, -42], jaw]],
      o: { name: 'lion', eye: { at: [27, 13, -58], n: [0.5, 0.12, -0.86], s: 8.4, col: '#e09a2a', lid: '#b83428', near: 17 } } });
  });
  const white1 = mats.paint('#fffaf0');
  const tigerC = two(() => {
    const w0 = enamel('#f4f2ee'), ink = enamel('#25252e'), ice = mats.metal('#8fc4e8', { metal: 0.35 }), pink = mats.matte('#f09aa8');
    const stripe = (x, y, z, l, w, t) => move(petal(l, w, 3, ink), { at: [x, y, z], turn: t });
    const head = join(along([[-16, 42, 42], [16, 52, 49, 3], [44, 48, 43, 1], [64, 33, 32, -5]], 13, 5, w0), along([[48, 28, 20, -14], [70, 26, 17, -16], [84, 15, 10, -14]], 11, 3, white1), blobF([0, -5, -86], [9, 6, 5], pink, 8, 5),
      ...pair(d => join(move(blobF([0, 0, 0], [19, 21, 8], ink, 9, 6), { at: [d * 36, 46, -8] }), move(blobF([0, 0, 0], [12, 14, 6], pink, 8, 5), { at: [d * 36, 45, -13] }))), stripe(0, 40, -52, 34, 6, [1.0, 0, 0]), ...pair(d => stripe(d * 14, 42, -44, 28, 5, [0.9, 0, -d * 0.25])), ...pair(d => stripe(d * 53, 4, -26, 26, 6, [0.2, 0, d * 1.45])), ...pair(d => stripe(d * 53, -14, -24, 24, 6, [0.2, 0, d * 1.2])), ...pair(d => move(petal(34, 11, 6, white1, w0), { at: [d * 40, -14, -18], turn: [-0.6, 0, -d * 2.1] })), ...pair(d => CONE(11, 3.6, white1, [d * 12, -27, -72], [PI, 0, 0])));
    const jaw = join(along([[0, 24, 8], [28, 21, 8], [44, 12, 6]], 10, 3, white1), move(block0(32, 3, 34, GUM, { bevel: 0 }), { at: [0, 5.5, -17] }), move(block0(16, 3, 28, TONGUE, { bevel: 0 }), { at: [0, 8, -20] }));
    const band = (u, v) => u < 0.2 || u > 0.8 ? white1 : (v * 14.02 | 0) % 2 ? ink : w0, ring1 = i => mats1[i % 2], mats1 = [w0, ink];
    return fourLegs({ a: 70, b: 62, w: 46, h: 48, L: 80, r: 18, coat: band, leg: w0, low: w0, paw: white1, trim: ice, tl: 40, tail: list(4, i => join(tubeF([[0, 0, 0], [0, 0, 42]], 8 - i * 0.6, 7, ring1(i)), i === 3 ? blobF([0, 0, 42], [8, 8, 12], ink, 8, 5) : { V: [], F: [] })),
      head: [['neck', 'chest', [0, 30, -62], along([[-20, 38, 40], [18, 37, 40], [48, 36, 38]], 11, 3, (u, v) => v > 0.35 && v < 0.7 && u > 0.2 && u < 0.8 ? ink : w0)], ['head', 'neck', [0, 16, -46], head], ['jaw', 'head', [0, -26, -36], jaw]],
      o: { name: 'tiger', eye: { at: [28, 11, -56], n: [0.5, 0.1, -0.86], s: 7.6, col: '#7f9fae', lid: '#d8d6d4', near: 18 } } });
  });
  const bisonC = two(() => {
    const coal = enamel('#34323e'), wool = mats.matte('#5c3c2c', { rim: 0.25 }), wool2 = mats.matte('#6e4a34', { rim: 0.25 }), sn = mats.matte('#4a3a3a');
    const shag = (at, r, seed, n = 9) => { const M = ball0F(1, wool, LITE ? 7 : n, LITE ? 5 : 6); return move(facet({ V: M.V.map((v, i) => mul3(v, 0.84 + 0.3 * noise(i * 3.7 + seed))), F: M.F.map((f, i) => ({ ...f, m: i % 3 ? wool : wool2 })) }), { at, scale: r }); };
    const horn = d => tubeF(list(LITE ? 6 : 9, i => { const u = i / (LITE ? 5 : 8); return [d * (34 + 62 * sin(u * 2.0)), 26 + 74 * u * u - 6 * u, -8 - 26 * u]; }), u => 13 * (1 - u) ** 0.8 + 1, 8, SILVER);
    const head = join(along([[-14, 42, 46], [26, 43, 44, -8], [62, 34, 34, -22], [88, 29, 25, -30], [98, 20, 16, -30]], 12, 5, coal), shag([0, 30, -14], [47, 34, 42], 3), blobF([0, -28, -97], [21, 15, 8], sn, 9, 5), ...pair(d => blobF([d * 9, -26, -104], [4.6, 4, 3], INK, 6, 4)), horn(1), horn(-1), ...pair(d => move(petal(36, 11, 6, coal, wool2), { at: [d * 42, 8, -4], turn: [0, -d * 0.3, -d * 1.9] })), move(petal(56, 16, 8, GOLD), { at: [0, 10, -62], turn: [0.55, 0, 0] }));
    const jaw = join(along([[0, 25, 12], [38, 22, 10, 2], [50, 13, 7, 4]], 10, 3, sn), move(petal(56, 20, 13, wool, wool2), { at: [0, -6, -22], turn: [PI - 0.15, 0, 0] }));
    return fourLegs({ a: 60, b: 52, w: 62, h: 64, L: 84, r: 22, hump: 16, coat: coal, low: coal, paw: mats.metal('#6a7078'), hoof: true, trim: SILVER, tl: 40, onChest: [shag([0, 34, -20], [70, 62, 74], 11, 12)], tail: [tubeF([[0, 0, 0], [0, 0, 42]], 6, 6, coal), join(tubeF([[0, 0, 0], [0, 0, 34]], 4.5, 6, coal), move(petal(36, 10, 9, wool), { at: [0, 0, 28], turn: [-PI / 2, 0, 0] }))],
      head: [['neck', 'chest', [0, 14, -66], along([[-24, 52, 56], [16, 47, 52], [44, 42, 46]], 11, 3, wool)], ['head', 'neck', [0, 2, -40], head], ['jaw', 'head', [0, -48, -44], jaw]],
      o: { name: 'bison', perch: [96, 78, -34], eye: { at: [35, 2, -50], n: [0.72, 0.1, -0.66], s: 7.6, col: '#6e4426', lid: '#2c2a34', near: 18 } } });
  });
  const eagleC = two(() => {
    const y = enamel('#f4bf2c'), red = enamel('#d8482c'), cream = enamel('#fbf3dc'), beak = mats.paint('#ff9a2a', { spec: 0.6 });
    // A wing along +x: an arm with long feathers hanging back from it.
    const wing = (len, n, l0, l1, tipM) => join(move(along([[0, 11, 10], [len * 0.5, 12, 9], [len, 8, 7]], 8, 3, y), { turn: [0, -PI / 2, 0] }), ...list(n, i => { const u = (i + 0.5) / n; return move(petal(lerp(l0, l1, u), len / n * 0.72, 5, i % 2 ? y : red, tipM, 0.6), { at: [len * u, -2 - (i % 2) * 2, 4], turn: [-PI / 2 - 0.02, 0, 0] }); }), ...list(max(2, n - 2), i => move(petal(lerp(l0, l1, i / n) * 0.55, len / n * 0.8, 4, cream, y, 0.55), { at: [len * (i + 0.5) / max(2, n - 2), 5, 0], turn: [-PI / 2 + 0.05, 0, 0] })));
    const wa = wing(92, LITE ? 4 : 6, 84, 104, red), wb = wing(104, LITE ? 5 : 7, 106, 74, red);
    const head = join(along([[-16, 26, 28], [14, 32, 33, 3], [38, 29, 27, 2], [50, 18, 17, -2]], 12, 5, cream), along([[40, 14, 13, -3], [62, 12, 12, -4], [80, 7, 9, -10], [88, 2, 4, -19]], 9, 4, beak), ...list(5, i => move(petal(40 - 4 * abs(i - 2), 9, 5, i % 2 ? y : red), { at: [(i - 2) * 9, 30, 2], turn: [-0.9, 0, -(i - 2) * 0.16] })), ...pair(d => move(petal(30, 8, 5, y), { at: [d * 10, 16, -39], turn: [0.9, 0, -d * 1.0] })));
    const jaw = along([[0, 11, 5], [22, 8, 4], [32, 3, 2]], 8, 2, beak), leg = d => join(limb([[4, 13, 15], [-24, 10, 11], [-44, 6, 6]], 8, cream), limb([[-42, 5, 5], [-66, 5, 5]], 6, beak), ...[-0.5, 0, 0.5, PI].map(a => move(petal(24, 5, 5, beak, INK, 0.3), { at: [0, -66, 0], turn: [-PI / 2, a, 0] })));
    return creature([['chest', null, [0, 0, 0], along([[-78, 16, 14, 4], [-40, 36, 34], [0, 43, 41], [36, 36, 36, 2], [58, 24, 25, 6]], 12, 6, (u, v) => u < 0.2 || u > 0.8 ? cream : y)], ['tail0', 'chest', [0, 2, 66], join(...list(5, i => move(petal(84, 13, 4, i % 2 ? red : y, red, 0.7), { at: [(i - 2) * 9, 0, 0], turn: [-PI / 2, 0, 0] })).map((M, i) => move(M, { turn: [0, -(i - 2) * 0.17, 0] })))],
      ['wuL', 'chest', [32, 20, -24], wa], ['wlL', 'wuL', [90, 0, 0], wb], ['wuR', 'chest', [-32, 20, -24], mirror(wa)], ['wlR', 'wuR', [-90, 0, 0], mirror(wb)], ['legL', 'chest', [17, -26, 18], leg(1)], ['legR', 'chest', [-17, -26, 18], leg(-1)], ['neck', 'chest', [0, 14, -46], along([[-16, 26, 27], [14, 25, 26], [30, 23, 24]], 10, 3, cream)], ['head', 'neck', [0, 8, -28], head], ['jaw', 'head', [0, -12, -40], jaw]],
      { name: 'eagle', kind: 'bird', hgt: 92, soles: [['legL', [0, -69, 0]], ['legR', [0, -69, 0]]], eye: { at: [21, 9, -36], n: [0.72, 0.08, -0.68], s: 6.8, col: '#e8b42a', lid: '#e8dcc0', near: 13 } });
  });
  const sharkC = two(() => {
    const blue = enamel('#1976f5'), navy = enamel('#112c8b'), pale = enamel('#eef4fa'), coat = (u, v) => u < 0.23 || u > 0.77 ? pale : u > 0.4 && u < 0.6 ? navy : blue;
    const fin = (l, w, t) => petal(l, w, t, blue, navy, 0.3), teeth = (n, r, z, y, up) => list(n, i => { const a = (i / (n - 1) - 0.5) * 2.4; return CONE(9, 4, white1, [sin(a) * r, y, z - cos(a) * r * 1.25], [up ? 0 : PI, 0, 0]); });
    const head = join(along([[-44, 53, 50], [0, 57, 53], [44, 49, 43, 3], [84, 34, 27, 8], [112, 17, 13, 11], [122, 5, 4, 12]], 14, 7, coat), ...teeth(LITE ? 5 : 8, 27, -46, -16, false), move(block0(50, 4, 44, GUM, { bevel: 0 }), { at: [0, -20, -46] }), ...list(3, i => pair(d => move(petal(38, 3.4, 3, navy), { at: [d * 55, -16, -2 + i * 13], turn: [0.3, 0, d * 0.12] }))).flat());
    const jaw = join(along([[-4, 40, 13, 0], [30, 34, 12, 0], [56, 17, 8, 3]], 11, 3, pale), move(block0(44, 3, 44, GUM, { bevel: 0 }), { at: [0, 9, -24] }), ...teeth(LITE ? 5 : 7, 23, -14, 11, true));
    return creature([['chest', null, [0, 0, 0], move(fin(86, 28, 10), { at: [0, 44, 10], turn: [-0.5, 0, 0] })], ['head', 'chest', [0, 0, -10], head], ['jaw', 'head', [0, -32, -30], jaw], ['mid', 'chest', [0, 0, 30], along([[-86, 27, 29, 2], [-40, 41, 42, 1], [0, 51, 49], [20, 50, 48]], 13, 5, coat)], ['tail0', 'mid', [0, 1, 80], along([[-64, 6, 11, 3], [-30, 15, 19, 2], [0, 26, 28], [14, 27, 28]], 11, 4, coat)], ['tail1', 'tail0', [0, 3, 56], join(move(fin(96, 24, 7), { turn: [-0.75, 0, 0] }), move(fin(66, 20, 6), { turn: [PI + 0.6, 0, 0] }))], ['pL', 'chest', [46, -22, -4], move(fin(92, 25, 6), { turn: [0, -PI / 2 + 0.5, 0] })].slice(0, 3).concat([move(fin(92, 25, 6), { turn: [-PI / 2, -PI / 2 - 0.5, 0] })]), ['pR', 'chest', [-46, -22, -4], mirror(move(fin(92, 25, 6), { turn: [-PI / 2, -PI / 2 - 0.5, 0] }))]],
      { name: 'shark', kind: 'fish', hgt: 50, soles: [['chest', [0, -52, 0]]], eye: { at: [40, 14, -62], n: [0.8, 0.16, -0.58], s: 6.6, col: '#2c3c4c', lid: '#1f62ba', near: 13 } });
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
  const POOLS = lazy(() => { const o = []; for (let j = -10; j <= 26; j++) for (let i = -14; i <= 14; i++) { const x = i * CX + (j % 2 ? 90 : 0) * (j ? 1 : 0), z = j * CZ, w = CX / 2 - 19, h = CZ / 2 - 19; o.push({ x, z, i, j, far: j < -8 || j > 15 || abs(i) > 9, q: [[-w, -h], [w, -h], [w, h], [-w, h]].map(([a, b], k) => [x + a + jitterP(i, j, k), 0, z + b + jitterP(i, j, k + 4)]), dry: noise(i * 5 + j * 3) > 0.86 && hypot(x, z) > 900 }); } return o; });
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
    for (const p of POOLS()) { if (abs(p.x) > 2100 || p.z > 1700 || p.z < -3300) continue; const c0 = [p.x, 0, p.z], up = p.q.map(a => [a[0], 11, a[2]]), out1 = p.q.map(a => [c0[0] + (a[0] > c0[0] ? 1 : -1) * CX / 2, 11, c0[2] + (a[2] > c0[2] ? 1 : -1) * CZ / 2]); for (let k = 0; k < 4; k++) { const l = (k + 1) % 4; quad([up[k], up[l], out1[l], out1[k]], m[(p.i + p.j + k + 99) % 3]); quad([p.q[k], p.q[l], up[l], up[k]], side); } }
    const M = facet({ V, F }); return { V: M.V, F: M.F.map(f => { const c = POOLS().reduce((b, p) => { const d = hypot(p.x - M.V[f.v[0]][0], p.z - M.V[f.v[0]][2]); return d < b[0] ? [d, p] : b; }, [1e9])[1], q = f.v.reduce((s, i) => add(s, M.V[i], 0.25), [0, 0, 0]), want = f.m === side ? [c.x - q[0], 0, c.z - q[2]] : [0, 1, 0]; return dot(f.n, want) < 0 ? { ...f, v: [...f.v].reverse(), n: mul3(f.n, -1) } : f; }) };
  });
  const farmM = lazy(() => { const wall = mats.matte('#e4d6bc'), wood = mats.matte('#6a4a38'), roof = mats.matte('#5a6470'), thatch = mats.matte('#8a744e'), gable = (w, h, d, r, m) => outward({ V: [[-w, h, -d], [w, h, -d], [w, h, d], [-w, h, d], [-w * 0.72, h + r, 0], [w * 0.72, h + r, 0]], F: [[0, 1, 5, 4], [2, 3, 4, 5], [1, 2, 5], [3, 0, 4], [3, 2, 1, 0]].map(v => ({ v, m })) }); const win = (x, w) => ({ V: [[x - w, 14, -51], [x + w, 14, -51], [x + w, 38, -51], [x - w, 38, -51]], F: [{ v: [0, 1, 2, 3], n: [0, 0, -1], m: mats.glow('#ffd890'), bias: 5 }] }); return [join(move(block0(190, 56, 100, wall, { bevel: 0 }), { at: [0, 0, 0] }), move(block0(196, 8, 106, wood, { bevel: 0 }), { at: [0, 0, 0] }), gable(122, 52, 72, 62, thatch), win(-46, 20), win(40, 26)), join(move(block0(84, 40, 60, wood, { bevel: 0 }), { at: [0, 0, 0] }), gable(54, 38, 42, 30, roof))]; });
  // The village stands round the robot's feet: [x, z, turned, house or shed].
  const FARMS = [[-900, -700, 0.35, 0], [-1130, -430, -0.2, 1], [960, -860, -0.5, 0], [1230, -560, 0.4, 1], [-1380, -1180, 0.15, 0], [1420, -1330, -0.2, 0], [-820, 760, 0.35, 0], [900, 620, -0.2, 0], [1560, 1100, -0.5, 0], [-1700, 420, 0.1, 0], [-620, -1700, 0.25, 0], [760, -1980, -0.35, 1], [-1980, 2700, 0.1, 0], [420, 3300, 0.3, 0]], COPSE = lazy(() => list(LITE ? 30 : 46, i => { const f = FARMS[i % 14], a = noise(i * 3) * tau; return { x: f[0] + cos(a) * (190 + 160 * noise(i * 5)), z: f[1] + 60 + sin(a) * (170 + 120 * noise(i * 7)), s: 62 + 40 * noise(i), k: i % 4, n: i }; }).filter(t => hypot(t.x, t.z) > 720 && !(abs(t.x) < 620 && t.z < 0) && !(t.x > -760 && t.x < 0 && t.z < -1300)));
  const poleM = lazy(() => join(tube0([[0, 0, 0], [0, 210, 0]], 4, 5, mats.matte('#6e6258')), move(block0(56, 5, 5, mats.matte('#6e6258'), { bevel: 0 }), { at: [0, 192, 0] }))), POLES = list(9, i => [-2900 + i * 700, 1180]);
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
  const lightL = (T, o = {}) => { const d = dayAt(T), s = o.shade || 0; return lamps({ sun: { dir: norm([SUN[0], lerp(0.14, SUN[1], d), SUN[2]]), col: tint('#8aa0d0', '#ffe2ba', d), power: lerp(0.58, 1.04, d) * (1 - 0.35 * s) }, amb: lerp(0.36, 0.46, d), sky: tint('#aaaccf', '#bfdaff', d), ground: tint('#4a5468', '#8a8a70', d), rim: '#ffe8c8', env: 0.9, haze: [tint('#7890b0', '#dcecf4', d), 4200, 15000, 0.5], points: o.points || [] }); };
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
    if (poolPath(b, P)) { const g = b.createLinearGradient(0, h - 10, 0, h + 900); q.slice().reverse().forEach((c, i) => g.addColorStop([0, 0.2, 0.55, 1][i], deep(c, 0.07 + 0.06 * i))); b.fillStyle = g; b.fill(); }
    if (o.mirror) reflect(b, P, X, Y, o.mirror);
    if (poolPath(b, P, false)) { b.fillStyle = tint('#4a5a48', '#a8a460', d); b.fill(); }
    
    if (o.high) aerialHaze(b, P, X, Y);
    else sheen(b, P, T, X, Y, o.shade);
    if (o.drawn) o.drawn(b); if (!o.high) seedlings(b, P, T, o.rings || [], o.bare ?? 60);
    paint(faces(b, P, bankM(), {}, B));
    if (!o.high && P.pos[1] < 280) bankGrass(b, P, T);
    for (const f of FARMS) items.push(...faces(b, P, farmM()[f[3]], { at: [f[0], 0, f[1]], R: turn(0, f[2], 0) }, B));
    for (const t of COPSE()) {
      const at = [t.x, 0, t.z]; if (o.high && P.pos[1] > 5000) continue;
      items.push(...faces(b, P, trunkM(), { at, scale: t.s }, B));
      canopy(items, b, P, t, at, 0.03 * sin(T + t.n));
    }
    o.dark?.();
    if (!o.high) { for (const [x, z] of POLES) items.push(...faces(b, P, poleM(), { at: [x, 0, z] }, B)); {  for (let i = 0; i < 8; i++) for (const e of [-24, 24]) { let run = []; for (let k = 0; k <= 8; k++) { const u = k / 8, s = P.proj([POLES[i][0] + 700 * u + e, 194 - 46 * 4 * u * (1 - u), 1180]); if (s) run.push([s[0], s[1]]); } if (run.length > 1) line(b, run, rgba('#3a3a44', 0.55), 1.2); } } }
  }
  // What stands over the water, seen again in it: the same scene from an eye as far under the water, turned over.
  function reflect(b, P, X, Y, draw1, a = 0.62) {
    const Q = space.camera([P.pos[0], -P.pos[1], P.pos[2]], P.yaw, -P.pitch, 0, { f: P.f, near: P.near }); b.save(); b.beginPath(); b.rect(-X * 1.3, max(-Y, P.horizon), X * 2.6, Y * 3); b.clip(); b.globalAlpha *= a; b.scale(1, -1); draw1(b, Q); b.restore();
  }
  LATER.push(POOLS, bankM, farmM, COPSE, poleM, partM, partR, heartL);
  // ---- Drops thrown up from a place: n of them, u seconds after. ----
  function drops(c, P, at, u, { n = 60, up = 260, out: o1 = 160, size = 5, g = 420, r0 = 0, dir = [0, 0, 0], seed = 0, life = 1.6, col = '#e8f6ff', flat: dull = false, big = 16 } = {}) { if (u < 0 || u > life) return; c.save(); c.globalAlpha *= (1 - (u / life) ** 3) * min(1, u * 14); c.beginPath(); for (let i = 0; i < some(n, 0.6); i++) { const a = noise(i * 3 + seed) * tau, r = o1 * (0.3 + 0.9 * noise(i * 5 + seed)), v = up * (0.4 + 0.8 * noise(i * 7 + seed)), y = at[1] + v * u - g * u * u / 2; if (at[1] < 5 && y < 0) continue; const p = P.proj([at[0] + cos(a) * r0 + (cos(a) * r + dir[0]) * u, y + (at[1] < 60 ? 0 : sin(a * 3 + i) * r0), at[2] + (sin(a) * r + dir[2]) * u]); if (!p) continue; const s = clamp(size * (0.5 + noise(i)) * P.f / p[2], 0.7, big); if (!dull && s > (LITE ? 4.5 : 3)) c.drawImage(droplet(), p[0] - s, p[1] - s * 1.22, s * 2, s * 2.44);
      else { c.moveTo(p[0] + s, p[1]); c.arc(p[0], p[1], s, 0, tau); }
    }
    c.fillStyle = rgba(col, 0.88); c.fill(); c.restore(); }
  // ---- The film. Everything on the island is given in the island's own place and seen by a camera carried into it, whose
  // lean is laid on the canvas; so the whole island can tip over while the horizon stays level. ----
  const HZ = HEADAT[2], swing = (keys, t) => { const n = keys.length; if (t <= keys[0][0]) return keys[0][1]; if (t >= keys[n - 1][0]) return keys[n - 1][1]; let i = 0; while (t > keys[i + 1][0]) i++; const u = (t - keys[i][0]) / (keys[i + 1][0] - keys[i][0]); return lerp(keys[i][1], keys[i + 1][1], u * u * (3 - 2 * u)); };
  // How far the island leans: + lifts its right side. It overshoots, comes level under the bison, and goes over for the bird.
  const OVER = 84.9, HIT = 102.7, HEAVE = 126.9, LETGO = 128.3, PLANT = 123.3, POP = 31.4, BIRD = 81.6;
  const TILT = [[38.6, 0], [40.6, -0.06], [42.6, 0.07], [47.4, 0.34], [52.6, -0.4], [54, -0.34], [58.2, 0.37], [62.4, -0.36], [66.2, 0.31], [70, -0.14], [72.4, 0.05], [73.8, 0], [83.3, 0], [OVER, -0.08], [91, -1.72], [95, -0.62], [98.6, 0.3], [101.4, -0.16], [HIT + 0.3, 0.03], [104.4, 0], [126, 0], [HEAVE, 0.05], [LETGO, -0.06], [129.9, -0.3], [133.2, 0.05], [136, 0.1]];
  const tiltZ = T => swing(TILT, T), tiltX = T => 0.07 * sin((T - 44) * 0.62) * hold(T, 44, 47, 70, 73) + 0.16 * hold(T, 92, 95, 99, 102);
  const SINK = [[HIT, 0], [HIT + 0.3, 385], [104.6, 400], [107, 420], [121.6, 430], [HEAVE, 450], [LETGO, 250], [129.2, 200], [132, 215]], sinkAt = T => swing(SINK, T);
  // How far its knees are bent: driven down by the blow, slowly pushed out, down once more to fetch, and straight for the throw.
  const KNEE = [[HIT, 0], [HIT + 0.3, 1], [105.5, 0.62], [112, 0.5], [121, 0.34], [126, 0.34], [HEAVE, 1.25], [LETGO, 0]], kneeAt = T => swing(KNEE, T), lowAt = T => sinkAt(T) + 190 * kneeAt(T);
  const PALM = 2150, FALLY = route([[OVER, [HIGH]], [88, [8500]], [91, [7500]], [95, [6300]], [99, [5500]]]);
  const height = T => T < OVER ? HIGH + 16 * sin(T * 0.8) * (1 - rise(T, 31, 33)) - 60 * rise(T, 38, 44) + 60 * rise(T, 70, 74) : T < 99 ? FALLY(T)[0] : T < HIT ? lerp(5500, PALM + DEEP, go(T, 99, HIT) ** 1.5) : T < LETGO ? PALM + DEEP - lowAt(T) + 3 * sin(T * 31) * hold(T, 105, 107, 120, 123) : PALM + DEEP - 250 + 900 * (1 - Math.exp(-(T - LETGO) / 0.7)) + 230 * (T - LETGO);
  let AT = [0, HIGH, 0], TR = [1, 0, 0, 0, 1, 0, 0, 0, 1], TI = TR; const flip3 = R => [R[0], R[3], R[6], R[1], R[4], R[7], R[2], R[5], R[8]], PIV = [0, -700, 0];
  const W = p => add(AT, app(TR, p)), toIsle = p => app(TI, sub(p, AT));
  function settle(T) {
    TR = turn(tiltX(T), 0, tiltZ(T)); TI = flip3(TR); const k = 1 - rise(T, HIT - 2, HIT) + rise(T, LETGO, LETGO + 1), c0 = mul3(PIV, k); AT = add([0, height(T), 0], sub(c0, app(TR, c0))); OFF = [0, 0, 0]; DN = app(TI, [0, -1, 0]);
    const late = turn(tiltX(T - 0.35), 0, tiltZ(T - 0.35)), d = app(flip3(late), [0, -1, 0]), dy = max(0.3, -d[1]), sp = abs(tiltZ(T + 0.05) - tiltZ(T - 0.05)) * 10;
    SLOP = [clamp(0.62 * d[0] / dy, -0.22, 0.22) + 0.02 * sin(T * 4) * min(1, sp * 4), clamp(0.62 * d[2] / dy, -0.2, 0.2)]; LEAN = [clamp(0.75 * DN[0], -0.6, 0.6), clamp(0.5 * DN[2], -0.3, 0.3)]; GUST = min(1, 0.12 + sp * 1.3 + 0.8 * hold(T, 88, 91, 101, 103));
  }
  // The level camera P, carried into the island's place: { ...camera, roll } to lay on the canvas.
  function isleCam(P) {
    const cy = cos(P.yaw), sy = sin(P.yaw), cp = cos(P.pitch), sp = sin(P.pitch), f = app(TI, [sy * cp, sp, cy * cp]), r = app(TI, [cy, 0, -sy]), Q = space.camera(toIsle(P.pos), atan2(f[0], f[2]), atan2(f[1], hypot(f[0], f[2])), 0, { f: P.f, near: P.near });
    const qy = cos(Q.yaw), qs = sin(Q.yaw), qp = cos(Q.pitch), qz = sin(Q.pitch); Q.roll = atan2(dot(r, [-qs * qz, qp, -qy * qz]), dot(r, [qy, 0, -qs])); return Q;
  }
  function onIsle(b, c, P, X, Y, f) {
    const Q = isleCam(P), s0 = seen, k = abs(cos(Q.roll)), s = abs(sin(Q.roll)), x = X * k + Y * s, y = X * s + Y * k; seen = { ...s0, x0: -x - 10, x1: x + 10, y0: -y - 10, y1: y + 10 };
    b.save(); c.save(); b.rotate(Q.roll); c.rotate(Q.roll); try { f(Q); } finally { seen = s0; } b.restore(); c.restore();
  }
  const isleLight = (T, points) => lightI(T, { sun: app(TI, SUN), points });

  // ---- What holds it up: the key in the stone lion's teeth, gold through the grass and the rock, and the heart in its foot. ----
  const power = T => rise(T, 3.5, 4.3) * (1 - rise(T, POP - 0.05, POP + 0.5)) + rise(T, PLANT, PLANT + 0.5), glowTo = T => T < 60 ? go(T, 3.7, 12) : go(T, PLANT + 0.1, PLANT + 2.2), glowFrom = T => T > 60 ? 0 : go(T, POP, POP + 2.2);
  const jawAt = T => 0.54 - 0.16 * rise(T, 3.25, 3.5) + 0.3 * rise(T, POP - 0.1, POP + 0.05) + 0.05 * sin(T * 30) * hold(T, 27, 27.2, 30, POP) - 0.3 * rise(T, PLANT - 0.12, PLANT + 0.06);
  const flowAt = T => 0.12 + 0.88 * (T < 60 ? rise(T, 4, 7) * (1 - rise(T, POP + 0.3, 41)) : rise(T, PLANT + 0.6, PLANT + 2.6)), springAt = T => T < 60 ? rise(T, 3.9, 5.2) * (1 - rise(T, POP, POP + 1.6)) : rise(T, PLANT + 0.2, PLANT + 1.2);
  const PATHS = lazy(() => { const o = []; const { L, R } = RIVER(); for (const S of [L, R]) o.push(S.slice().reverse().map((p, i) => add(p, [S === L ? -26 : 26, 4, 0]))); for (const [a, l] of [[-1.15, 1500], [1.1, 1700], [-0.62, 1900], [0.62, 2100]]) o.push(list(13, i => { const u = i / 12, x = sin(a) * l * u + 60 * sin(u * 9 + a * 5) * u, z = HZ + 120 + cos(a) * l * u; return [x, top(x, z) + 9, z]; }).filter(p => lakeD(p[0], p[2]) > 1.05)); return o; });
  const SEAMS = lazy(() => { const na = LITE ? 32 : 48, nr = LITE ? 4 : 6, V = rootM().V; return [-5, -3, -1, 0, 2, 4, 6].map(k => { const i = (k * (LITE ? 1 : 1.5) + na | 0) % na; return [...list(nr + 1, j => mul3(V[j * na + (i + (j % 2)) % na], 1.012)), [0, -DEEP - 30, 0]]; }); });
  // A lit line from u0 to u1 of its length (both 0 to 1).
  function vein(c, P, pts, u0, u1, a, w) { if (u1 <= u0 || a <= 0.01) return; const n = pts.length - 1, q = []; let z = 0; const at = u => { const x = min(n - 1e-6, u * n), i = floor(x); return mid(pts[i], pts[i + 1], x - i); }; let was = null; for (const u of [u0, ...list(n + 1, i => i / n).filter(v => v > u0 && v < u1), u1]) { const v = P.view(at(u)), N = P.near * 1.5; if (was && (v[2] > N) !== (was[2] > N)) { const s = P.screen(mid(was, v, (N - was[2]) / (v[2] - was[2]))); q.push([s[0], s[1]]); z += N; } if (v[2] > N) { const s = P.screen(v); q.push([s[0], s[1]]); z += v[2]; } was = v; } if (q.length < 2) return; const k = w * P.f / (z / q.length); line(c, q, rgba(ember, 0.34 * a), clamp(k * 4.5, 2, 70)); line(c, q, rgba('#ffe9a0', 0.9 * a), clamp(k, 0.8, 16)); }
  const beat = T => 0.72 + 0.28 * max(0, sin(T * 2.6)) ** 3;
  const topVeins = (b, Q, T) => { const u0 = glowFrom(T) * 1.7, u1 = glowTo(T) * 2; if (u1 > u0) lay(b, () => PATHS().forEach(p => vein(b, Q, p, min(1, u0), min(1, u1), beat(T), 8))); };
  function belly(b, Q, T) {
    if (Q.pos[1] < -DEEP) flat(b, Q, list(18, i => { const a = i / 18 * tau; return [sin(a) * 250, -DEEP - 3, cos(a) * 200]; }), '#2a1a20', '#c9963e', 9 * Q.f / away(Q, [0, -DEEP, 0])); const u0 = glowFrom(T) * 1.7 - 0.6, u1 = glowTo(T) * 2 - 0.9; if (u1 > max(0, u0)) lay(b, () => SEAMS().forEach(p => { const m = p[2], k = Q.pos[1] < -DEEP ? 1 : rise(dot(norm([m[0], 0, m[2]]), norm([Q.pos[0] - m[0], 0, Q.pos[2] - m[2]])), 0, 0.3); vein(b, Q, p, max(0, u0), min(1, u1) * (Q.pos[1] < -DEEP ? 1 : 0.7), k * beat(T), 11); }));
  }

  // ---- The heart (part 22, the robot's chest vents): in the island's foot, in the field, in the lion's jaws, in the chest. ----
  const DROP = 32.3, PLOP = 36.1, SIT = [430, 30, -860], TOSS = 113.5, CATCH = 115.3, SEAT = 116.9, TOP1 = [330, 1960, -1750];
  // The robot: it stands in the fields from the start with an empty chest.
  const rigOld = lazy(() => robotRig(21)), rigNew = lazy(() => robotRig(22)), robotLk = lazy(() => robotLook({ ivory: mats.paint('#f0e4c6', { spec: 0.7 }) }));
  // A limb of two bones laid from its root to a target. J: joints of robotRig; down their length runs -y.
  const along1 = (d, side) => { const Y = mul3(norm(d), -1), Z = norm(cross(side, Y)), X = cross(Y, Z); return [X[0], Y[0], Z[0], X[1], Y[1], Z[1], X[2], Y[2], Z[2]]; };
  function bend(A, l1, l2, to, pole) { const d = sub(to, A), L = clamp(hypot(...d), abs(l1 - l2) + 1, (l1 + l2) * 0.998), n = norm(d), a = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = sqrt(max(0, l1 * l1 - a * a)), o = norm(sub(pole, mul3(n, dot(pole, n)))); return { mid: add(add(A, n, a), o, h), end: add(A, n, L) }; }
  function robotAtT(T) {
    const up = rise(T, 98.4, 101.6), held = T < LETGO, sq = rise(T, HIT, HIT + 0.5) * (1 - rise(T, HEAVE, LETGO)), brth = 0.02 * sin(T * 1.5), look1 = rise(T, 97, 98.6), fling = rise(T, LETGO - 0.1, LETGO + 0.5), sh = 0.02 * sin(T * 37) * hold(T, 108, 110, 120, 123);
    const kn = kneeAt(T), pose = { legL: [0.95 * kn, 0, 0.1 + 0.1 * sq], legR: [0.7 * kn, 0, -0.1 - 0.1 * sq], shinL: [-1.5 * kn, 0, 0], shinR: [-1.3 * kn, 0, 0], footL: [0.5 * kn, 0, -0.1], footR: [0.55 * kn, 0, 0.1], hips: [-0.1 * kn, 0, 0], chest: [0.03 + brth * 0.5 + 0.06 * kn + 0.12 * fling + sh * 0.4, 0, 0], head: [0.34 * look1 * (1 - sq) - 0.16 * hold(T, 103, 104.5, 117, 118) + 0.24 * rise(T, 124, 126), 0, sh], armL: [0.06, 0, 0.14 + brth], armR: [0.06, 0, -0.14 - brth], foreL: [0.22, 0, 0], foreR: [0.22, 0, 0] };
    const J = (T >= SEAT ? rigNew() : rigOld()).solve({ x: 0, y: -sinkAt(T), z: 0, scale: RB, yaw: 0.05 * (1 - up) }, pose);
    if (up > 0) for (const d of sides) { const s = d > 0 ? 'L' : 'R', A = J['arm' + s].at, rest = J['hand' + s].at, foot = held && T > HIT - 0.01 ? height(T) - DEEP - 112 : PALM - 112 - lowAt(T), over1 = [d * 262, foot + 40 * fling, -60], to = mid(rest, over1, up), sw = sin(PI * up) * 420; to[2] -= sw; const q = bend(A, 93 * RB, 69 * RB, to, [d, -0.35, 0.1]), side1 = [0, 0, -d]; 
      J['arm' + s] = { ...J['arm' + s], R: mixR(J['arm' + s].R, along1(sub(q.mid, A), [1, 0, 0.001]), unit(up * 4)) }; J['fore' + s] = { ...J['fore' + s], at: mid(J['fore' + s].at, q.mid, unit(up * 4)), R: mixR(J['fore' + s].R, along1(sub(q.end, q.mid), [1, 0, 0.001]), unit(up * 4)) }; J['hand' + s] = { ...J['hand' + s], at: mid(J['hand' + s].at, q.end, unit(up * 4)), R: mixR(J['hand' + s].R, along1([d * 0.75, 0.2, -0.62], [0.62 * d, 0, 0.75]), rise(up, 0.5, 1)) }; }
    return J;
  }
  const LOWER = new Set(['footL', 'footR', 'shinL', 'shinR', 'legL', 'legR']);
  function robotFaces(items, c, P, B, J, T) { const rig = T >= SEAT ? rigNew() : rigOld(), sunk = sinkAt(T) > 2; for (const b in rig.bones) { const j = J[b]; if (sunk && LOWER.has(b)) { const M = outOf(rig.bones[b], { at: j.at, R: j.R, s: j.scale }, 4); if (M) items.push(...faces(c, P, M, {}, B, { look: robotLk() })); } else items.push(...faces(c, P, rig.bones[b], { at: j.at, R: j.R, scale: j.scale }, B, { look: robotLk() })); } }
  const chestSeat = (J, out1 = 0) => at3(J.chest.at, J.chest.R, RB, [0, PART[1] - 252, PART[2] - out1]);
  function heartGlow(c, P, J, a) { if (a <= 0.01) return; for (const d of sides) { const h = J.chest, p = z => at3(h.at, h.R, h.scale, [d * 25, 119, z]); if (dot(app(h.R, [0, 0, -1]), sub(P.pos, h.at)) < 0) continue; const box1 = (y0, y1) => flat(c, P, [[-14, y0], [14, y0], [14, y1], [-14, y1]].map(([x, y]) => at3(h.at, h.R, h.scale, [d * 25 + x, 119 + y, -26.2])), rgba('#ffe7a0', a)); box1(-10, -7.4); box1(-3, 0.4); box1(4, 7.4); bezel(c, P, p(-21), h.R, h.scale, d, a); lay(c, () => spot(c, P, p(-34), 300, ember, 0.62 * a)); } }
  // Where the heart is: { at, R, s, glow, gap, isle (its place is the island's) } or null once it is the robot's.
  function heartAt(T) {
    const g = (T < 60 ? 0.15 + 0.85 * rise(T, 11, 12.4) : 0) * beat(T); if (T < DROP) return { isle: true, at: [5 * sin(T * 26) * rise(T, POP + 0.1, DROP), -DEEP - 76, 0], R: turn(-0.62, 0, 0.04 * sin(T * 26) * rise(T, POP + 0.1, DROP)), s: RB, glow: g * (1 - rise(T, POP + 0.3, DROP)), gap: 19 };
    if (T < PLOP) { const u = T - DROP, y = T < 35 ? W([0, -DEEP - 76, 0])[1] - 60 * u - 250 * u * u : lerp(2600, SIT[1], go(T, 35, PLOP) ** 1.1); return { at: [T < 35 ? 0 : SIT[0], y, T < 35 ? 0 : SIT[2]], R: turn(-0.2 - u * 1.1, u * 0.7, u * 0.5), s: RB, glow: 0.05, gap: 19 }; }
    const lie = turn(0.62, 0.3, 0.12); if (T < TOSS) { const u = T - PLOP; return { at: add(SIT, [0, 10 * Math.exp(-u * 1.5) * cos(u * 6), 0]), R: lie, s: RB, glow: 0.05 + 0.1 * beat(T) * rise(T, 104, 108), gap: 19 }; }
    if (T < CATCH) { const u = go(T, TOSS, CATCH), v = T - TOSS; return { at: [lerp(SIT[0], TOP1[0], u), lerp(SIT[1], TOP1[1], 1 - (1 - u) ** 2), lerp(SIT[2], TOP1[2], u)], R: mixR(mul(turn(v * 3.1, v * 1.2, 0), lie), turn(0, PI, 0), rise(u, 0.7, 1)), s: RB, glow: 0.3 + 0.4 * u, gap: 19 }; }
    return null;
  }
  const inChest = T => T < SEAT ? 0 : 0.55 + 0.45 * rise(T, SEAT + 0.6, SEAT + 1.6) * beat(T);

  // ---- The season key's road: off the page, into the stone teeth, out of them, and back. ----
  const KS = 0.36 * SL, BITE = add(HEADAT, [0, 68, -86], SL), AXIS = norm([0.97, 0.2, -0.06]), keyR = (d, face1) => { const Z = norm(sub(mul3(face1, -1), mul3(d, -dot(face1, d)))), X = cross(d, Z); return [X[0], d[0], Z[0], X[1], d[1], Z[1], X[2], d[2], Z[2]]; }, INMOUTH = keyR(AXIS, [0, 0.12, -1]);
  const inMouth = (slide = 0, wob = 0) => ({ at: add(BITE, AXIS, -150 * KS + slide), R: mul(turn(0, 0, wob), INMOUTH), s: KS });
  function keyAt(T, Pw, from, O) { // in the island's place
    if (T < 3.4) { const k = inMouth(), u = rise(T, 0.8, 3.1), q = inMouth(260 * (1 - rise(T, 2.5, 3.35))); if (u >= 1 || !Pw) return q; const f = from || { x: 0, y: 0, w: 120 }, d = Pw.f * 240 * KS / f.w, cy = cos(Pw.yaw), sy = sin(Pw.yaw), cp = cos(Pw.pitch), sp = sin(Pw.pitch), Rt = [cy, 0, -sy], Up = [-sy * sp, cp, -cy * sp], Fw = [sy * cp, sp, cy * cp], c0 = toIsle(add(add(add(Pw.pos, Fw, d), Rt, f.x / Pw.f * d), Up, -f.y / Pw.f * d)), Rp = [Rt[0], Up[0], Fw[0], Rt[1], Up[1], Fw[1], Rt[2], Up[2], Fw[2]]; return { at: mid(add(c0, app(Rp, [0, -272 * KS, 0])), q.at, u), R: mixR(Rp, k.R, rise(T, 0.8, 2.6)), s: KS }; }
    if (T < POP) { const jerk = [27.5, 28.5, 29.4].reduce((s, t) => s + hold(T, t - 0.25, t, t + 0.08, t + 0.3), 0); return inMouth(20 * jerk + 60 * rise(T, 29.9, POP) ** 2, 0.07 * sin(T * 19) * hold(T, 26.9, 27.2, 29.8, 30.2) + 0.05 * jerk); }
    if (T < 88.2) return O?.key; if (T < 92.6) { const u = T - 88.2; return { at: add(toIsle(W([900, -500, -2300])), [0, 0, 0]), R: turn(u * 4, u, 0), s: KS, world: u }; }
    return T < PLANT ? null : inMouth(0, 0.03 * sin((T - PLANT) * 40) * Math.exp(-(T - PLANT) * 5));
  }

  // ---- The ogre: an old one out of the mountain, bent double, with arms far too long for it. Made for this film. ----
  // Front is -z, soles on y = 0; HIP is how high its hips are, UPPER and LOWERA its arm bones.
  const OS = 3.5, HIP = 66, UPPER = 50 * OS, LOWERA = 54 * OS;
  const ogreM = two(() => {
    const clay = mats.matte('#96523f', { rim: 0.3 }), clay2 = mats.matte('#7f4233', { rim: 0.3 }), pale = mats.matte('#b98563', { rim: 0.2 }), stone = mats.matte('#8d867b', { rim: 0.3 }), stone2 = mats.matte('#6d675f'), root1 = mats.matte('#4d3626', { rim: 0.25 }), moss = mats.matte('#75853c'), nail = mats.paint('#33241f'), bone = mats.paint('#ddc9a0'), tooth = mats.paint('#f2e4c0'), pit = mats.matte('#2a1410'), glow = mats.glow('#ffcf3a');
    // A lump of it, hewn rather than smooth.
    const hewn = (at, r, seed, a = clay, b = clay2, n = 9, k = 6, j = 0.2) => { const M = ball0F(1, a, LITE ? max(5, n - 4) : n, LITE ? max(3, k - 2) : k); return move(facet({ V: M.V.map((v, i) => mul3(v, 1 - j / 2 + j * noise(i * 3.7 + seed))), F: M.F.map((f, i) => ({ ...f, m: noise(i * 5 + seed) > 0.72 ? b : a })) }), { at, scale: r }); };
    const branch = (pts, r, n = 5) => tubeF(pts, u => r * (1 - 0.75 * u), n, root1);
    const back1 = join(...[[-17, 62, 20, 11, 1], [8, 68, 15, 13, 2], [24, 54, 22, 10, 3], [-4, 50, 33, 12, 4], [-28, 46, 20, 9, 5], [15, 40, 34, 8, 6]].map(([x, y, z, r, s]) => hewn([x, y, z], [r, r * 0.86, r], s * 9, stone, stone2, 7, 5, 0.34)),
      branch([[-13, 58, 22], [-22, 74, 40], [-20, 84, 62], [-32, 84, 80]], 6), branch([[-21, 78, 50], [-36, 92, 56], [-40, 92, 70]], 3.2), hewn([-32, 84, 81], [4, 4, 4], 33, pale, bone, 6, 4, 0.5), branch([[12, 54, 34], [16, 54, 54], [8, 40, 66], [14, 24, 70]], 3.6), branch([[-6, 50, 38], [-12, 44, 58], [-8, 22, 62], [-14, 4, 58]], 3),
      branch([[30, 58, 10], [41, 40, 14], [36, 18, 18], [40, 2, 12]], 3), branch([[-30, 56, 12], [-40, 38, 18], [-33, 14, 20]], 3), ...list(5, i => move(petal(17, 6, 3, moss), { at: [-26 + i * 13, 60 - 3 * abs(i - 2), 20 + 4 * (i % 2)], turn: [1.5 + 0.3 * (i % 2), 0, (2 - i) * 0.5] })));
    const chest = join(hewn([0, 8, -6], [30, 25, 27], 3, pale, clay, 10, 6, 0.1), hewn([0, 32, -8], [37, 27, 29], 5, clay, clay2, 11, 6, 0.14), hewn([0, 46, 12], [34, 24, 25], 8, clay2, clay, 10, 6, 0.16), back1);
    const hips = join(hewn([0, 2, 2], [26, 18, 21], 12), ...list(9, i => { const a = i / 9 * tau; return move(petal(24 + 9 * noise(i * 3), 8, 3, root1), { at: [sin(a) * 23, -2, cos(a) * 19 + 2], turn: [PI - 0.2, a + PI, 0] }); }));
    const head = join(hewn([0, 2, -10], [18, 16, 19], 21, clay, clay2, 10, 6, 0.1), hewn([0, 10, -24], [17, 5.5, 8], 24, clay2, clay, 8, 4, 0.16), hewn([0, -11, -17], [18, 9, 16], 27, clay, clay2, 9, 5, 0.12), hewn([1, -2, -32], [7, 6.5, 9], 30, clay2, clay, 7, 5, 0.2),
      ...pair(d => blobF([d * 8.6, 3.4, -26.5], [4.4, 3.4, 4], pit, 7, 4)), ...pair(d => blobF([d * 8.6, 3.2, -29.6], [1.9, 1.7, 1.6], glow, 6, 4)), move(block0(23, 2.6, 5, pit, { bevel: 0 }), { at: [0, -6.5, -30] }),
      move(petal(13, 3.6, 3, tooth), { at: [-10, -8, -31], turn: [0.1, 0, 0.12] }), move(petal(8, 3.2, 3, tooth), { at: [9, -8, -31], turn: [0.1, 0, -0.2] }), move(petal(5, 2.4, 2, tooth), { at: [2, -8, -32] }),
      ...pair(d => move(petal(25, 7, 4, clay, clay2), { at: [d * 15, 3, -4], turn: [0.3, 0, -d * 1.75] })),
      tubeF([[10, 11, -12], [19, 21, -14], [24, 34, -10], [20, 46, -4]], u => 7.6 - 2.2 * u, 7, bone), hewn([20, 47, -4], [6, 3, 5.4], 40, stone2, pit, 6, 4, 0.5), hewn([-11, 14, -12], [6.4, 5, 6.4], 43, bone, stone2, 7, 4, 0.4));
    const arm = join(hewn([0, -2, 0], [14, 14, 14], 50), limb([[4, 11, 12], [-20, 9.5, 10.5], [-50, 8, 9]], 8, clay)), fore = join(hewn([0, 1, 1], [10.5, 10.5, 10.5], 55, clay2, clay, 8, 5, 0.1), limb([[5, 8.5, 9], [-18, 13, 13], [-40, 14.5, 14], [-55, 9.5, 9]], 8, clay), ...[-20, -28, -36].map((y, i) => move(latheF([[13.2, 0], [15.6, 2], [15.2, 5], [13, 6]], 8, root1), { at: [0, y, 0], turn: [0.12 - 0.1 * i, 0, 0.14 - 0.12 * i] })));
    const finger = (x, l, y = -21) => join(tubeF([[x, y, -2], [x * 1.14, y - l * 0.62, -7], [x * 1.1, y - l * 0.86, -18], [x, y - l * 0.7, -27]], u => 4.9 - 1.6 * u, 6, clay2), move(petal(9, 2.8, 2, nail), { at: [x, y - l * 0.72, -25], turn: [-PI / 2 - 0.5, 0, 0] }));
    const hand = join(hewn([0, -12, 0], [14, 14, 8], 60, clay, clay2, 8, 5, 0.1), finger(-11, 22), finger(-3.8, 26), finger(3.8, 26), finger(11, 21), tubeF([[11, -6, -2], [20, -14, -8], [18, -20, -19]], u => 5 - 1.4 * u, 6, clay2));
    const leg = limb([[7, 13, 14], [-12, 13, 14], [-29, 9, 10]], 8, clay), shin = limb([[4, 9, 10], [-12, 10.5, 12], [-27, 9, 9]], 8, clay2), foot = join(hewn([0, -1, -7], [12, 6, 19], 70, clay2, clay, 9, 5, 0.08), ...[-7.5, 0, 7.5].map(x => join(blobF([x, -2, -25 + abs(x) * 0.25], [4.4, 4, 5.4], clay, 6, 4), move(petal(6, 2.6, 2, nail), { at: [x, -1, -28 + abs(x) * 0.25], turn: [-PI / 2, 0, 0] }))));
    return creature([['hips', null, [0, 0, 0], hips], ['chest', 'hips', [0, 14, 0], chest], ['head', 'chest', [0, 38, -36], head],
      ...sides.flatMap(d => { const s = d > 0 ? 'L' : 'R', m = M => d > 0 ? M : mirror(M); return [['arm' + s, 'chest', [d * 36, 38, -8], m(arm)], ['fore' + s, 'arm' + s, [0, -50, 0], m(fore)], ['hand' + s, 'fore' + s, [0, -54, 0], m(hand)], ['leg' + s, 'hips', [d * 15, -6, 0], m(leg)], ['shin' + s, 'leg' + s, [0, -28, 0], m(shin)], ['foot' + s, 'shin' + s, [0, -26, 0], m(foot)]]; })], { name: 'ogre', hgt: HIP, soles: [] });
  });
  const EDGE = x => { let z = -1900; for (let i = 0; i < 9; i++) z = -sqrt(rim(atan2(x, -z)) ** 2 - x * x); return [x, -14, z + 26]; };
  const HANGS = (() => { const a = 0.4; return [sin(a) * rim(a), -30, -cos(a) * rim(a) + 6]; })();
  function ogreAt(T) { // { place, pose, hands: { L, R } (island's place), key }
    if (T < 20 || T > 91) return null; const z0 = BITE[2] + 4, o = { s: OS }, gy = -20;
    if (T < 26.7) { const c1 = EDGE(470), c2 = EDGE(715), u = rise(T, 22.2, 24.6), v = rise(T, 24.5, 26), w = rise(T, 25.7, 26.7); return { place: { x: lerp(590, 612, w), y: lerp(-690, -250, u) + (250 + gy) * v, z: lerp(EDGE(590)[2] - 120, z0, v), yaw: lerp(PI, PI / 2, rise(T, 24.9, 26.4)), scale: OS }, pose: { root: [0, -38 * w, 0], chest: [-0.28 * u * (1 - w) - 0.85 * w, 0, 0], head: [0.25 * u - 0.1, 0.35 * hold(T, 23.4, 23.8, 24.4, 25), 0], legL: [1.1 * hold(T, 24.5, 25.1, 25.4, 26) + 1.05 * w, 0, 0.12], shinL: [-1.3 * hold(T, 24.5, 25.1, 25.4, 26) - 1.35 * w, 0, 0], footL: [0.3 * w, 0, 0], legR: [0.55 * w, 0, -0.12], shinR: [-1.6 * w, 0, 0], footR: [0.9 * w, 0, 0] }, hands: { L: v < 0.6 ? add(c1, [0, -500 * (1 - rise(T, 21.5, 21.9)), -60 * (1 - rise(T, 21.5, 21.9))]) : null, R: v < 0.6 ? add(c2, [0, -500 * (1 - rise(T, 20.5, 20.9)), -60 * (1 - rise(T, 20.5, 20.9))]) : null }, free: rise(v, 0.3, 0.6), claw: v < 0.6 }; }
    if (T < POP) { const k = keyAt(T), g = s => at3(k.at, k.R, k.s, [s * 96, 424, 0]), pull = rise(T, 29.8, POP), j = [27.5, 28.5, 29.4].reduce((s, t) => s + hold(T, t - 0.25, t, t + 0.08, t + 0.3), 0), on1 = rise(T, 26.7, 27.15); return { place: { x: 612 + 20 * j + 10 * pull, y: gy, z: z0, yaw: PI / 2, scale: OS }, pose: { root: [0, -38 - 12 * pull, 0], chest: [-0.85 + 0.16 * j + 0.5 * pull, 0, 0], head: [lerp(0.15, 0.5, on1) - 0.2 * j, 0, 0.1 * sin(T * 30) * pull], legL: [1.05 + 0.25 * pull, 0, 0.14], shinL: [-1.35 + 0.5 * pull, 0, 0], footL: [0.3, 0, 0], legR: [0.55 - 0.1 * pull, 0, -0.14], shinR: [-1.6, 0, 0], footR: [0.9, 0, 0] }, hands: { L: g(1), R: g(-1) }, grip: 1, free: 1 - on1, key: k }; }
    const hug = (pl, tip, up = 20, out1 = 50, lean = 0.5) => { const Y = turn(0, pl.yaw, 0), B0 = mul(Y, turn(tip, 0, 0)), at = add([pl.x, pl.y + HIP * OS, pl.z], app(B0, [0, up, -out1]), OS), R = mul(B0, mul(turn(0.1, 0, lean), [1, 0, 0, 0, 1, 0, 0, 0, 1])), k = { at: add(at, app(R, [0, -300 * KS, 0])), R, s: KS }; return k; };
    if (T < 50.4) { const u = go(T, POP, POP + 0.75), f = u * u, sit = rise(T, 38.6, 40.6), br = hold(T, 41, 43, 49, 50.4), sl = 60 * swing([[40, 0], [46, -1], [50.4, 0]], T), pl = { x: 622 + 130 * u + sl, y: gy - HIP * OS * f * 0.78 + 40 * sin(PI * u), z: z0 + 150 * f + 40 * br, yaw: lerp(PI / 2, PI / 2 - 0.75, f), scale: OS }, tip = lerp(1.35 * f, 0.3, sit); let key = hug(pl, tip, lerp(12, 4, u), 56, lerp(1.35, 0.95, u)); const got = rise(T, POP, POP + 0.4); if (got < 1) { const k = inMouth(60); key = { at: add(mid(k.at, key.at, got), [0, 150 * sin(PI * got), 0]), R: mixR(k.R, key.R, got), s: KS }; } return { place: pl, pose: { root: [0, -50 * (1 - u), 0], hips: [tip, 0, 0], chest: [-0.35 * (1 - u), 0, 0], head: [-0.35 * f, 0.5 * sin(T * 1.7) * sit, 0], legL: [lerp(1.3, lerp(0.5, 1.15, sit), u), 0, 0.35], legR: [lerp(0.45, lerp(0.2, 1.05, sit), u), 0, -0.3], shinL: [-0.6 - 0.2 * sit, 0, 0], shinR: [-0.9 - 0.7 * (1 - u), 0, 0] }, hands: { L: at3(key.at, key.R, KS, [lerp(96, 88, got), 424, 0]), R: at3(key.at, key.R, KS, [lerp(-96, -10, got), lerp(424, 180, got), 0]) }, grip: 1 - got, free: 0, key }; }
    const over1 = rise(T, 50.4, 52.2), lost = T > 86.6 ? T - 86.6 : 0, a = clamp(atan2(DN[0], -DN[1]), -0.9, 1.1), H = HANGS, hx = H[0] + 560 * lost ** 2, sw = a + 0.1 * sin(T * 2.3), reach1 = 205 * OS, drop = lerp(0, 1, over1), base = [lerp(752, H[0] + sin(sw) * reach1, drop) + 560 * lost ** 2, lerp(gy - HIP * OS * 0.78, H[1] - cos(sw) * reach1, drop ** 1.5) + 30 * sin(PI * over1), lerp(z0 + 150, H[2] - 120, drop)];
    const pl = { x: base[0], y: base[1], z: base[2], yaw: lerp(PI / 2 - 0.75, PI * 0.82, drop), scale: OS }, kick = 0.35 * sin(T * 5) * drop, side1 = [pl.x + 330, pl.y + 300, pl.z - 60], R = mul(turn(0, 0, -2.5 + 0.1 * sin(T * 3)), turn(0, 0.25, 0)), kh = { at: sub(side1, app(R, [0, 440 * KS, 0])), R, s: KS }, was = hug({ ...pl, x: 752, y: gy - HIP * OS * 0.78, z: z0 + 150, yaw: PI / 2 - 0.75 }, 0.3, 4, 56, 0.95), key = drop >= 1 ? kh : { at: mid(was.at, kh.at, drop), R: mixR(was.R, kh.R, drop), s: KS };
    return { place: pl, pose: { hips: [lerp(0.3, 0, drop) - 0.1 * lost, 0, 0], chest: [0.1 * drop, 0, 0], head: [lerp(-0.35, 0.3, drop), 0.5 * sin(T * 1.7) * (1 - drop) + 0.5 * drop * sin(T * 1.1), 0], legL: [lerp(1.15, 0.5 + kick, drop), 0, 0.2], legR: [lerp(1.05, 0.2 - kick, drop), 0, -0.2], shinL: [-0.8, 0, 0], shinR: [lerp(-0.9, -0.7, drop) + 0.4 * kick, 0, 0] }, hands: { R: lost > 0.45 ? null : mid(at3(key.at, key.R, KS, [-10, 180, 0]), add(H, [0, 12, 30]), rise(T, 50.4, 51.4)), L: at3(key.at, key.R, KS, [88 * (1 - drop), 424 + 16 * drop, 0]) }, letGo: { R: rise(lost, 0, 0.4) }, curl: over1 > 0.6 ? { R: [-0.39, 0, 0.92] } : null, free: 0, key };
  }
  // Its hand takes hold of a place: curl is the way the fingers close. Without one the two palms face each other.
  const grasp = (d, curl) => { const Y = mul3(norm(d), -1), c = mul3(curl, -1), Z = norm(sub(c, mul3(Y, dot(c, Y)))), X = cross(Y, Z); return [X[0], Y[0], Z[0], X[1], Y[1], Z[1], X[2], Y[2], Z[2]]; };
  function ogreFaces(items, c, P, B, O, T) {
    const C = ogreM(distant(T)), pl = O.place, r0 = O.pose.root || [0, 0, 0], J = C.solve({ at: [pl.x, pl.y + (HIP + r0[1] * 0.72) * OS, pl.z], turn: [0, pl.yaw, 0], scale: OS }, { armL: [0.3, 0, 0.3], armR: [0.3, 0, -0.3], foreL: [0.45, 0, -0.2], foreR: [0.45, 0, 0.2], ...O.pose }), sd = app(turn(0, pl.yaw, 0), [1, 0, 0]), g = O.grip || 0;
    for (const d of sides) { const s = d > 0 ? 'L' : 'R', to = O.hands[s], k = 1 - (O.letGo?.[s] ?? O.free); if (!to) continue; const A = J['arm' + s], E = J['fore' + s], H = J['hand' + s], way = O.claw ? [0, -0.4, 0.92] : O.curl?.[s] ? [0, 1, 0] : norm(sub(to, A.at)), q = bend(A.at, UPPER, LOWERA, add(to, way, -25 * OS), [sd[0] * d * (1 - 0.7 * g), -0.5 - 0.5 * g, sd[2] * d * (1 - 0.7 * g)]);
      A.R = mixR(A.R, along1(sub(q.mid, A.at), sd), k); E.at = mid(E.at, q.mid, k); E.R = mixR(E.R, along1(sub(q.end, q.mid), sd), k); H.at = mid(H.at, q.end, k); H.R = mixR(H.R, grasp(way, O.claw ? [0, -0.92, -0.4] : O.curl?.[s] || mul3(sd, -d)), k); }
    for (const [b, , , M] of C.bones) items.push(...faces(c, P, M, { at: J[b].at, R: J[b].R, scale: J[b].s }, B));
  }

  // ---- The five animals. TRACK: [when, x, how it gets to the next], run or slide. Each faces uphill and digs in when it slides. ----
  const SIZE = { lion: 1.05 * BS, tiger: 0.95 * BS, bison: 1.12 * BS, eagle: 1.7, shark: 1.05 * BS }, blink = (T, n, every = 4.3) => 1 - hold(frac((T + n * 1.7) / every) * every, 0.1, 0.17, 0.2, 0.3);
  const ROWS = { lion: -1290, tiger: -1010, bison: -680 }, tailWag = (T, k = 1, v = 1.6) => ({ tail0: [0, 0.3 * k * sin(T * v), 0], tail1: [0, 0.35 * k * sin(T * v - 0.7), 0], tail2: [0, 0.4 * k * sin(T * v - 1.4), 0], tail3: [0, 0.4 * k * sin(T * v - 2), 0] });
  // The lane each runs in; the lion changes to the far side of the bison, and both close up to it at the end.
  const laneOf = (n, T) => n === 'lion' ? lerp(ROWS.lion, -430, rise(T, 62.2, 64.6)) : lerp(ROWS.tiger, -420, rise(T, 69.8, 72));
  const TRACK = {
    lion: [[41.6, -560, 'slide'], [44.4, -640, 'run'], [48.3, 560, 'run'], [49.6, 640, 'slide'], [52.4, 770, 'slide'], [55.3, 830, 'run'], [58.2, -560, 'slide'], [58.9, -680, 'run'], [61, 560, 'slide'], [62.4, 760, 'run'], [65.4, -430, 'slide'], [66.8, -560, 'run'], [69.4, 330, 'slide'], [70.6, 430, 'slide'], [72, 560, 'slide']],
    tiger: [[42.2, -260, 'slide'], [45.2, -420, 'run'], [49, 800, 'slide'], [52.3, 1010, 'run'], [54.2, 60, 'slide'], [56.9, -600, 'slide'], [58.2, -860, 'run'], [61, 680, 'slide'], [63, 930, 'run'], [66.2, -700, 'slide'], [67.4, -820, 'run'], [70, -330, 'slide'], [71, -430, 'slide'], [72.2, -560, 'slide']]
  };
  function track(n, T) { // x, which way it faces (1 is right), how hard it runs, how hard it slides
    const K = TRACK[n]; let i = 0; while (i < K.length - 2 && T >= K[i + 1][0]) i++; const [t0, x0, how] = K[i], [t1, x1] = K[i + 1], u = go(T, t0, t1), run = how === 'run', x = lerp(x0, x1, run ? u * u * (3 - 2 * u) * 0.5 + u * 0.5 : 1 - (1 - u) ** 2), dirOf = j => { const q = K[j], r = K[min(K.length - 1, j + 1)]; return sign(r[1] - q[1]) * (q[2] === 'run' ? 1 : -1); };
    const d0 = dirOf(max(0, i - 1)), d1 = dirOf(i), f = lerp(d0, d1, rise(T, t0, t0 + min(1, t1 - t0))); return { x, f, run: run ? min(1, u * 6, (1 - u) * 6) : 0, slide: run || T > K[K.length - 1][0] ? 0 : min(1, u * 8) * (1 - u), u };
  }
  const sign = Math.sign, yawTo = f => -f * PI / 2 * 0.86;
  // Standing on a slant: legs follow the world's down, the body sinks, the head looks level.
  function brace(pose, yaw, k = 1, low = 1) {
    const F = [-sin(yaw), 0, -cos(yaw)], Rr = [cos(yaw), 0, -sin(yaw)], gf = clamp(dot(DN, F), -0.55, 0.55) * k, gr = clamp(dot(DN, Rr), -0.45, 0.45) * k, h = min(1, hypot(gf, gr) * 3) * low;
    const p = h > 0.02 ? mixP(pose, { ...pose, ...plus(CROUCH, {}, 1), jaw: pose.jaw || [0, 0, 0], tail0: pose.tail0, tail1: pose.tail1, tail2: pose.tail2, tail3: pose.tail3 }, 0.45 * h) : pose, l = [gf * 0.95, 0, gr * 0.95];
    return plus(p, { fuL: l, fuR: l, huL: l, huR: l, fpL: [-gf * 0.9, 0, 0], fpR: [-gf * 0.9, 0, 0], hpL: [-gf * 0.9, 0, 0], hpR: [-gf * 0.9, 0, 0], neck: [gf * 0.5, 0, gr * 0.5], head: [gf * 0.4, 0, gr * 0.3], tail0: [0.3 * h, -gr, 0] });
  }
  const gallop = (x, n, k) => step(x / 620 + (n === 'tiger' ? 0.3 : 0), 1.55 * k), still = T => hold(T, 73, 74.4, 84, 85), cling = T => rise(T, OVER + 0.4, OVER + 2.4) * (1 - rise(T, 103.4, 105));
  // Everybody who stands on the grass: { at, turn, s, stand, pose, eyes, wet }.
  const ACTS = {
    eagle(T) {
      const s = SIZE.eagle; if (T < 43.6) { const p = [PEAK[0], 860, PEAK[1]], fly = go(T, 40.4, 43.6), to = [0, 462, HZ + 30], at = mid(p, to, fly * fly * (3 - 2 * fly)), f = 0.5 * sin(T * 10) * unit(min(fly, 1 - fly) * 8), up = rise(T, 38.8, 39.2); return { at: add(at, [0, 260 * sin(PI * fly), 0]), turn: [0, 0.3 * (1 - fly) + 0.5 * sin(PI * fly), 0], s, stand: true, pose: plus(mixP(PERCH, GLIDE(f), unit(min(fly, 1 - fly) * 8)), { head: [0, dart(T * 0.8, i => 0.8 * sin(i * 2.1)) * (1 - up), 0], neck: [0.1 * up, 0, 0] }), eyes: { open: 1, slant: 0.3, wide: 1 + 0.15 * up } }; }
      if (T > 91) return null; const a = clamp(DN[0], -0.6, 0.6), q = still(T), see = rise(T, 79.6, 80.2) * (1 - rise(T, 84, 85)), flap = 0.16 * sin(T * 9) * (1 - q), off = T > 86 ? T - 86 : 0, K = rise(T, 43.6, 44.3); // its wings are the balance pole
      return { at: [90 * off * off, 462 + 130 * off, HZ + 30 - 60 * off], turn: [0, 0.35 * see, a * 0.7 * K], s, stand: true, pose: plus(mixP(PERCH, GLIDE(flap + 0.35), K * lerp(0.85, 0.3, q)), { head: [(-0.5 * see + 0.3) * K, K * lerp(0.5 * sin(T * 1.9) * (1 - q), 0.7, see), 0.4 * see] , neck: [0.1 * (1 - K), 0, 0], wuL: [0, 0, 0.5 * a * K], wuR: [0, 0, 0.5 * a * K] }), eyes: { open: 1, slant: 0.35 - 0.3 * q, wide: 1 + 0.14 * q } };
    },
    lion(T) {
      const s = SIZE.lion; if (T < 41.6) { const up = rise(T, 39, 40), lp = go(T, 40.2, 41.6), ear = hold(T, 27.5, 27.7, 28, 28.4), a = [ROCK[0], ROCK[1] - 2, ROCK[2]], b = [-560, top(-560, ROWS.lion), ROWS.lion], at = mid(a, b, lp); at[1] += 190 * sin(PI * lp); return { at, turn: [0.3 * cos(PI * lp) * sin(PI * lp), lerp(-0.35, yawTo(1), lp), 0], s, stand: true, pose: plus(mixP(mixP(LIE, STAND, up), LEAP, sin(PI * lp)), { ...tailWag(T, 0.25 + up, 1.2), neck: [lerp(-0.42, 0.05, up), 0, 0], head: [lerp(-0.12, 0.05, up) + 0.03 * sin(T * 1.2) * (1 - up), 0.1 * ear, 0], mane: [0, 0, 0, 1 + 0.015 * sin(T * 1.2) + 0.08 * up] }), eyes: { open: max(0.9 * up, 0.25 * ear), slant: 0.3 } }; }
      if (T > TOSS) return null; const q = track('lion', T), yaw = lerp(yawTo(q.f), yawTo(-1) * 0.6, still(T)), h = still(T), g = cling(T), z = laneOf('lion', T); return { x: q.x, slide: q.slide, yaw, at: [q.x + 130 * g, top(q.x, z), z], turn: [0, lerp(yaw, yawTo(-1), g), 0], s, stand: true, pose: brace(plus(STAND, { ...gallop(q.x * sign(q.f || 1), 'lion', q.run), ...tailWag(T, 0.9 * (1 - h), 3), jaw: [-0.5 * q.slide - 0.1 * q.run - 0.4 * g, 0, 0], head: [0, 0.25 * h * rise(T, 79.4, 80.2), 0], mane: [0, 0, 0, 1 + 0.06 * q.slide] }), yaw, lerp(1, 1.5, g), 1 + g), eyes: { open: h ? blink(T, 5) : 1, slant: 0.42 - 0.3 * h, wide: 1 + 0.12 * (h + g), look: [0.5 * h * rise(T, 79.4, 80.2), 0.1] } };
    },
    tiger(T) {
      const s = SIZE.tiger; if (T < 42.2) { const up = rise(T, 38.9, 39.3), w = rise(T, 40, 42.2), x = lerp(-470, -260, w), z = lerp(-520, ROWS.tiger, w); return { at: [x, top(x, z), z], turn: [0, lerp(PI - 0.35, yawTo(1), rise(T, 39.2, 41)), 0], s, stand: true, pose: brace(plus(mixP(CROUCH, STAND, up), { ...step(z / 420, 0.9 * hold(T, 40, 40.3, 41.8, 42.2)), ...tailWag(T, 1, 3.4), head: [0, 0.3 * sin(T * 1.3) * (1 - up), 0], fuR: [0.7 * hold(frac(T / 5) * 5, 1, 1.4, 1.6, 2) * (1 - up), 0, 0] }), yawTo(1)), eyes: { open: blink(T, 2), wide: 1 + 0.2 * up, big: 1 - up } }; }
      const q = track('tiger', T), h = still(T), g = cling(T), yaw = lerp(yawTo(q.f), yawTo(1) * 0.55, h), wet = hold(T, 54.2, 54.5, 56.4, 57.4), hop = T > 54.15 && T < 54.95 ? 120 * sin(PI * go(T, 54.15, 54.95)) : 0, sh = hold(T, 57.2, 57.4, 58.4, 58.8) * sin(T * 36), z = laneOf('tiger', T), pawUp = h * 0.9, see = rise(T, 79.5, 80.3) * h;
      return { x: q.x, slide: q.slide, yaw, at: [q.x + 150 * g, top(q.x, z) + hop, z], turn: [0, lerp(yaw, yawTo(-1), g), 0.1 * sh], s, stand: true, pose: brace(plus(mixP(STAND, SPLAY, 0.55 * hold(T, 54.15, 54.3, 54.8, 55.1)), { ...gallop(q.x * sign(q.f || 1), 'tiger', q.run), ...tailWag(T, 1.1 * (1 - h), 4), tail0: [0.8 * max(wet, h), 0, 0], fuR: [pawUp + (q.run ? gallop(q.x * sign(q.f || 1), 'tiger', q.run).fuR[0] : 0), 0, 0], flR: [-0.9 * pawUp + (q.run ? gallop(q.x * sign(q.f || 1), 'tiger', q.run).flR[0] : 0), 0, 0], jaw: [-0.55 * max(wet, q.slide * 0.6, 0.8 * g), 0, 0], head: [0.1 * h, -0.5 * see, 0.5 * sh], chest: [0, 0, 0.15 * sh] }), yaw, lerp(1, 1.5, g), 1 + g), eyes: { open: 1, wide: 1.1 + 0.25 * max(wet, h, g), slant: -0.25, big: 0.1, look: [-0.5 * see, 0.15] } };
    },
    bison(T) {
      const s = SIZE.bison, walk = gait(T, 46, 71), x = lerp(GROVE[0] - 60, 0, go(T, 46, 71)), z = lerp(GROVE[2] - 40, ROWS.bison, rise(T, 46, 56)), chewT = 1 - hold(T, 82, 82.2, 83.1, 83.5), h = still(T), g = cling(T), see = rise(T, 82.1, 82.9) * (1 - g), yaw = T < 46 ? 0.55 : lerp(lerp(0.55, yawTo(-1) * 0.8, rise(T, 46, 48)), 0.06, rise(T, 70.4, 72.4)), yw = lerp(yaw, yawTo(-1), g);
      return { x, yaw, at: [x + 90 * g, top(x, z), z], turn: [0, yw, 0], s, stand: true, pose: brace(plus(STAND, { ...step(x / 330, 0.8 * walk), ...tailWag(T, 0.9, 1.3), jaw: [-0.13 * chewT * (1 + sin(T * 5.2)), 0.18 * chewT * sin(T * 2.6), 0], neck: [lerp(-0.55, -0.16, rise(T, 46, 48)) - 0.03 * hold(T, BIRD, BIRD + 0.1, BIRD + 0.2, BIRD + 0.6), 0, 0], head: [-0.02, 0.06 * sin(T * 0.6) * (1 - h), 0.05 * sin(T * 2.6) * chewT] }), yw, 0.75, 0.4 + 1.2 * g), eyes: { open: lerp(0.5 * blink(T, 3, 3.6), 1, max(see, g)), slant: -0.12, wide: 1 + 0.18 * see + 0.15 * g, L: { look: [0.5 * see, 0.4 * see] }, R: { look: [-0.35 * see, 0.35 * see] } } };
    },
    shark(T) { // it takes the slopping lake as a game
      const s = SIZE.shark; if (T < 41) { const a = T * 0.62 + 1.4, r = 250; return { at: [LAKE[0] + cos(a) * r * 1.1, -34, LAKE[1] + 30 + sin(a) * r * 0.75], turn: [0, -a + PI, 0], s: s * 0.9, pose: SWIM(T * 4, 0.7), wet: true }; }
      const surf = go(T, 53.2, 55.2), back = go(T, 56.2, 58.4); if (surf > 0 && back < 1) { const x = lerp(lerp(-420, -60, surf), -520, back * back), z = lerp(lerp(-120, -900, surf * (2 - surf)), -80, back * back); return { at: [x, top(x, z) + 84 + 190 * sin(PI * surf) * (1 - back), z], turn: [0.12 * sin(T * 5), lerp(0.55, 0.9, surf), 0.12 * sin(T * 7)], s, pose: plus(SWIM(T * 9, 0.7), { jaw: [-0.5, 0, 0] }), eyes: { open: 1, glad: 1, wide: 1.1 }, x }; }
      const h = still(T), k = clamp(SLOP[0] * 1500, -230, 230), x = lerp(LAKE[0] + k + 40 * sin(T), -235, h), z = lerp(LAKE[1] - 120 + 60 * cos(T * 0.8), -40, h), g = cling(T); return { at: [x + 200 * g, lakeY(x, z) - lerp(12, -6, h) + 130 * g, z], turn: [0.25 * h + 0.3 * g, lerp(0.4 + 0.5 * sin(T * 1.1), -0.35, h), clamp(SLOP[0], -0.3, 0.3)], s, pose: plus(SWIM(T * (h ? 1.2 : 6), h ? 0.15 : 0.9), { jaw: [-0.35 * (1 - h) - 0.3 * g, 0, 0] }), eyes: { open: 1, glad: 1 - h, wide: 1 + 0.15 * h }, wet: g < 0.02 };
    }
  };
  const mixYaw = lerp, dart = (x, f) => { const i = floor(x), u = unit((x - i) * 7); return lerp(f(i - 1), f(i), u * u * (3 - 2 * u)); }, gait = (T, a, b) => hold(T, a, a + 0.5, b - 0.6, b);
  // A soft dark under whoever stands, so nobody floats.
  function under(b, P, x, z, r, a, y = top(x, z) + 3) { const q = list(14, i => { const u = i / 14 * tau; return [x + cos(u) * r, y, z + sin(u) * r * 0.62]; }); flat(b, P, q, rgba('#06302c', a)); flat(b, P, q.map(p => [lerp(x, p[0], 0.66), y + 0.4, lerp(z, p[2], 0.66)]), rgba('#06302c', a)); }
  const distant = T => LITE && (T >= 44 && T < 52.3 || T >= 69.6 && T < 73.4 || T >= OVER && T < 97.4);
  let SOLVED = {}; const jointsOf = (n, T) => { const a = ACTS[n](T); if (!a) return null; return { a, C: HERD[n](distant(T)), J: HERD[n](distant(T)).solve({ at: a.at, turn: a.turn, scale: a.s, stand: a.stand }, a.pose) }; };
  const HORN = [91, 92, -33], hornTip = T => { const q = SOLVED.bison || jointsOf('bison', T); return at3(q.J.head.at, q.J.head.R, q.J.head.s, HORN); };
  // The small yellow bird that settles it all.
  const birdM = lazy(() => join(blob([0, 9, 0], [7, 8, 9], enamel('#ffd83a'), 8, 5), blob([0, 19, -4], [5.6, 5.6, 5.6], enamel('#ffe25a'), 8, 5), CONE(6, 1.9, mats.paint('#ff8a2a'), [0, 18.6, -8], [-PI / 2, 0, 0]), move(petal(16, 4, 2, enamel('#e8a020')), { at: [0, 9, 6], turn: [-PI / 2 + 0.35, 0, 0] }), ...pair(d => blob([d * 4.5, 20.4, -7.2], [0.9, 1.1, 0.9], INK, 5, 4)), ...pair(d => move(petal(10, 1, 1, mats.paint('#ff8a2a')), { at: [d * 3, 2, -1], turn: [PI, 0, 0] })))), wingM = lazy(() => move(petal(17, 5.5, 1.6, enamel('#ffc92a'), enamel('#fff0a0'), 0.5), { turn: [-0.15, 0, -PI / 2] }));
  const BIRDS = 3.6;
  function birdAt(T) { // in the island's place
    if (T < 78.6 || T > 90) return null; const tip = hornTip(T), u = go(T, 78.6, BIRD), e = 1 - (1 - u) ** 2, off = T > OVER + 0.5 ? T - OVER - 0.5 : 0; const at = u < 1 ? add(tip, [lerp(900, 0, e) + 60 * sin(u * 9) * (1 - u), lerp(720, 0, e) + 46 * sin(u * 13) * (1 - u) + 60 * sin(PI * min(1, u * 1)) * (1 - u), lerp(-500, 0, e)]) : add(tip, [0, off * 160 + 90 * off * off, -40 * off]); const fly = max(1 - rise(u, 0.96, 1), min(1, off * 8)); return { at, fly, yaw: u < 1 ? lerp(1.2, -0.1, e) : -0.1 + dart(T * 1.3, i => 0.55 * sin(i * 2.3)) * (1 - min(1, off)), bob: u >= 1 ? 1 - 0.16 * hold(T, BIRD, BIRD + 0.08, BIRD + 0.12, BIRD + 0.3) : 1 };
  }
  function birdFaces(items, c, P, B, T) { const q = birdAt(T); if (!q) return; const R = turn(-0.25 * q.fly, q.yaw, 0), f = sin(T * 34) * q.fly; items.push(...faces(c, P, birdM(), { at: q.at, R, scale: BIRDS * q.bob }, B)); for (const d of sides) items.push(...faces(c, P, d > 0 ? wingM() : wingR(), { at: at3(q.at, R, BIRDS, [d * 5.5, 12, 1]), R: mul(R, turn(0, d * lerp(1.15, 0.1, q.fly), d * (0.2 + 0.9 * f) * lerp(0.3, 1, q.fly))), scale: BIRDS }, B)); }
  const wingR = lazy(() => mirror(wingM()));

  // ---- Stones that roll with the slant, and the lake where it comes over its rim. ----
  const ROLL = lazy(() => [[300, -850, 92, 41.5], [-640, -1160, 74, 44.6], [-760, -850, 96, 64.9]].map(([x0, z, r, t0], k) => { const o = []; let x = x0, v = 0, a = 0, y = 0, vy = 0; for (let t = 38; t < 92; t += 0.05) { if (t > t0) { v += (-1500 * sin(tiltZ(t)) - v * 0.42) * 0.05; x += v * 0.05; if (abs(x) > sqrt(rim(atan2(x, -z)) ** 2 - z * z)) { vy -= 45; y += vy * 0.05; } a += v * 0.05 / r; } o.push([x, a, y]); } return { z, r, o, k }; }));
  const rockM = lazy(() => list(3, k => facet({ V: ball0(1, EARTH[k], LITE ? 6 : 8, LITE ? 4 : 6).V.map((v, i) => mul3(v, 0.84 + 0.24 * noise(i * 3 + k * 20))), F: ball0(1, EARTH[k], LITE ? 6 : 8, LITE ? 4 : 6).F })));
  function stones(items, c, P, B, T, b) { for (const q of ROLL()) { const n = clamp((T - 38) / 0.05, 0, q.o.length - 1.01), i = floor(n), x = lerp(q.o[i][0], q.o[i + 1][0], n - i), a = lerp(q.o[i][1], q.o[i + 1][1], n - i), y = lerp(q.o[i][2], q.o[i + 1][2], n - i); if (y < -4000) continue; items.push(...faces(c, P, rockM()[q.k], { at: [x, (y < 0 ? -26 : top(x, q.z)) + q.r * 0.86 + y, q.z], R: turn(0, 0, -a), scale: q.r }, B)); } }
  const SLIDE = lazy(() => { const o = []; let x = 0, v = 0; for (let t = 38; t < 92; t += 0.05) { v += (-1300 * sin(tiltZ(t)) - v * 1.5) * 0.05; x += v * 0.05; o.push(x); } return o; });
  function pebbles(b, P, T) { const n = clamp((T - 38) / 0.05, 0, SLIDE().length - 1.01), i = floor(n), s = lerp(SLIDE()[i], SLIDE()[i + 1], n - i); for (let k = 0; k < some(90, 0.7); k++) { const g = 0.7 + 0.6 * noise(k * 3), z = -560 - 1250 * noise(k * 7), x = (frac((noise(k * 5) * 2400 + s * g) / 2400) - 0.5) * 2400, r = 9 + 16 * noise(k * 11) ** 2, p = P.proj([x, top(x, z) + r * 0.5, z]); if (!p || hypot(x, z) > rim(atan2(x, -z)) * 0.97) continue; const w = r * P.f / p[2], a = rise(1200 - abs(x), 0, 160); if (w < 0.7) continue; c2(b, a, () => { dab(b, p[0] + w * 0.4, p[1] + w * 0.5, w * 1.25, w * 0.5, 0, '#0a3a30a0'); dab(b, p[0], p[1], w, w * 0.78, 0.3, ['#a5775a', '#8c8a92', '#c2a27e'][k % 3]); dab(b, p[0] - w * 0.25, p[1] - w * 0.28, w * 0.5, w * 0.3, 0.3, '#ffffff50'); }); } }
  const c2 = (c, a, f) => { c.save(); c.globalAlpha *= a; f(); c.restore(); };
  const SPILL = [[46.2, -1, 0.7], [53, 1, 1], [57.6, -1, 0.7], [62, 1, 0.8]]; // when a slop leaves the lake, to which side, how big
  function spills(b, c, P, T, items) {
    for (const [t0, d, k] of SPILL) { const u = (T - t0) / 3.4; if (u <= 0 || u >= 1) continue; const reach = 1080 * k * sin(PI * min(1, u * 1.25) ** 0.7 * 0.5) , a = (1 - rise(u, 0.55, 1)), dir = d > 0 ? norm([0.5, 0, -0.87]) : norm([-0.8, 0, -0.6]), S = [-dir[2], 0, dir[0]], from = [LAKE[0] + dir[0] * 330, 0, LAKE[1] + dir[2] * 300], n = 15, back = u > 0.6 ? (u - 0.6) * 2.5 * reach * 0.9 : 0, F = [], K = []; for (let i = 0; i <= n; i++) { const v = i / n - 0.5, l = reach * (1 - 2.2 * v * v) + 46 * sin(i * 2.3 + T * 5) * (0.4 + k), w = v * 620 * (0.7 + 0.5 * u), p = (m, h) => { const x = from[0] + dir[0] * m + S[0] * w, z = from[2] + dir[2] * m + S[2] * w; return [x, top(x, z) + 8 + h, z]; }; F.push(p(max(20, l), 0)); K.push(p(min(back, max(20, l) - 10), 0)); }
      flat(b, P, [...F, ...K.reverse()], rgba('#4cc4dc', 0.8 * a)); const edge = F.map(P.proj).filter(Boolean); if (edge.length > 2) { const w = P.f / away(P, F[7]); line(b, edge, rgba('#eafcff', 0.95 * a), clamp(26 * w, 2, 26)); line(b, edge, rgba(white, a), clamp(10 * w, 1, 12)); }
      const hi = 340 * k * rise(u, 0, 0.12) * (1 - rise(u, 0.42, 0.72)); if (hi > 4) for (let i = 0; i < n; i++) { // the wave's own wall, curling over at its front
        const crest = m => { const v = m / n - 0.5, h = hi * (1 - 2.6 * v * v) * (0.8 + 0.3 * sin(m * 1.9 + T * 6)); return [[F[m][0] - dir[0] * 90, F[m][1] - 8, F[m][2] - dir[2] * 90], [F[m][0] - dir[0] * 10, F[m][1] + h * 0.6, F[m][2] - dir[2] * 10], [F[m][0] + dir[0] * 50, F[m][1] + h, F[m][2] + dir[2] * 50]]; }, A = crest(i), D = crest(i + 1), G0 = F[i], G1 = F[i + 1];
        items.push({ d: away(P, A[1]), draw: () => { flat(b, P, [A[0], A[1], A[2], D[2], D[1], D[0]], rgba('#2f9fc8', 0.9), '#2f9fc8', 1); flat(b, P, [G0, A[1], A[2], D[2], D[1], G1], q => vfade(b, q, '#1f86b8', '#5fd0e6', '#e9fbff'), '#8fe0f0', 1); const s = [A[2], mid(A[2], D[2], 0.5), D[2]].map(P.proj); if (s.every(Boolean)) for (const q of s) disc(b, q[0], q[1], (16 + 12 * noise(i * 3)) * P.f / q[2], rgba(white, 0.92)); } }); }
      if (u < 0.5) for (let i = 1; i < n; i += 3) drops(c, P, add(F[i], [0, 12, 0]), frac(u * 3.4 * 1.4 + i * 0.3) / 1.4, { n: 22, up: 460 * k, out: 160, dir: mul3(dir, 300), size: 13, life: 0.71, seed: i * 9 + floor(u * 3.4 * 1.4 + i * 0.3) * 5 }); }
  }
  // Clods and grass thrown by paws that dig in.
  function dig(c, P, T, n, a) { if (!a?.slide || a.slide < 0.15) return; for (let k = 0; k < 3; k++) { const u = frac(T * 1.9 + k / 3), f = floor(T * 1.9 + k / 3), d = sign(DN[0]) || 1; drops(c, P, [a.at[0] + d * (90 + 90 * (k % 2)), a.at[1] + 14, a.at[2] - 60 + 60 * k], u / 1.9, { n: 20, up: 210, out: 110, dir: [d * 230, 0, -40], size: 8, g: 620, life: 0.53, seed: f * 7 + k * 31, col: k % 2 ? '#7a5234' : '#8fc24c', flat: true }); } }
  function furrows(b, P, n, T) { const K = TRACK[n]; for (let i = 0; i < K.length - 1; i++) { const z = laneOf(n, K[i][0]); if (K[i][2] === 'slide' && T > K[i][0] && K[i][0] < 72) { const q = T < K[i + 1][0] ? track(n, T).x : K[i + 1][1], a = 0.55 * (1 - rise(T, K[i + 1][0] + 4, K[i + 1][0] + 9)); if (a > 0.02) for (const d of [-46, -28, 34, 52]) { const d2 = sign(K[i][1] - K[i + 1][1]) * 120; seg(b, P, [K[i][1] + d2, top(K[i][1], z) + 5, z + d], [q + d2, top(q, z) + 5, z + d], rgba('#5a3a22', a), 15 * P.f / away(P, [q, 0, z])); } } } }
  // ---- The shots: when one begins, what its camera belongs to (L the island's place without its lean, R with it, W the
  // world, B the bird's horn, H the heart's road) and its path: where it stands and what it looks at. ----
  const SHOTS = [
    [0, 'L', [[0, [110, 330, HZ - 1000, 20, 210, HZ]], [3.1, [250, 300, HZ - 690, 70, 190, HZ - 100]], [4.6, [230, 250, HZ - 760, 50, 150, HZ - 100]], [7, [-620, 760, HZ - 1500, 0, 60, -1200]], [9.6, [-1700, 1250, HZ - 1500, -60, -60, -500]], [11.8, [-1900, 100, HZ - 1500, 0, -620, -400]], [13.6, [-900, -1700, HZ - 500, 0, -1350, -100]], [15.2, [-200, -1900, -860, 0, -1620, 0]], [16.9, [-90, -1850, -560, 0, -1640, 0]]]],
    [16.9, 'W', [[16.9, [-760, 120, -2500, -60, 700, 0]], [20.4, [-430, 150, -2050, 0, 1240, 0]]]],
    [20.4, 'L', [[20.4, [40, 340, HZ - 1330, 270, 20, HZ - 150]], [24.4, [90, 300, HZ - 1230, 290, 40, HZ - 150]], [27, [60, 280, HZ - 980, 250, 170, HZ - 150]], [29.6, [110, 240, HZ - 830, 220, 170, HZ - 150]], [32.1, [60, 310, HZ - 1050, 330, 170, HZ - 100]]]],
    [32.1, 'L', [[32.1, [260, -1960, -980, 0, -1560, 0]], [32.7, [270, -1930, -960, 0, -1640, 0]], [35, [260, -1700, -760, 0, -3600, 0]]]],
    [35, 'W', [[35, [-260, 90, -1700, 120, 560, -500]], [36.1, [-240, 90, -1660, 130, 420, -600]], [38.3, [-150, 84, -1560, 150, 480, -500]]]],
    [38.3, 'L', [[38.3, [-640, 560, HZ - 1020, 30, 100, -1260]], [44, [-420, 640, HZ - 1160, 40, 60, -1240]]]],
    [44, 'L', [[44, [-160, 800, -3250, 0, -120, -900]], [48, [0, 720, -3200, 0, -170, -900]], [52.3, [160, 680, -3200, 0, -190, -900]]]],
    [52.3, 'L', [[52.3, [-280, 170, -1560, 20, 385, -620]], [54.5, [-310, 160, -1540, 60, 440, -620]], [55.3, [-340, 160, -1540, -70, 415, -620]], [56.9, [-420, 160, -1560, -190, 385, -620]]]],
    [56.9, 'L', [[56.9, [1000, 900, -2900, 420, -60, -1480]], [59.6, [1160, 420, -2900, 460, -110, -1480]], [63.6, [1060, 300, -2940, 380, -80, -1400]]]],
    [63.6, 'R', [[63.6, [500, 190, -1520, 240, 270, -680]], [69.6, [130, 180, -1480, 20, 280, -680]]]],
    [69.6, 'L', [[69.6, [0, 640, -3200, 0, -100, -900]], [73.4, [0, 520, -3000, 0, -60, -900]]]],
    [73.4, 'L', [[73.4, [10, 130, -1560, 0, 300, -680]], [79.2, [10, 120, -1480, 0, 330, -680]]]],
    [79.2, 'B', [[79.2, [-90, -60, -560, -110, 20, 0]], [BIRD, [-90, -100, -340, -66, 10, 0]], [OVER, [-80, -104, -300, -66, 6, 0]]]],
    [OVER, 'L', [[OVER, [-150, 600, -3350, 40, -120, -700]], [87.4, [-250, 520, -3600, 60, -300, -500]], [91, [-420, 420, -4000, 100, -760, -300]]]],
    [91, 'L', [[91, [1900, 500, -2900, 200, -40, -300]], [94, [1300, 900, -3000, 120, -60, -300]], [97.4, [500, 1300, -3000, 0, -160, -300]]]],
    [97.4, 'W', [[97.4, [-620, 120, -2300, 0, 1350, 0]], [99.6, [-560, 120, -2400, 0, 1900, 0]], [HIT, [-500, 120, -2650, 0, 2000, 0]], [104.5, [-440, 130, -2700, 0, 1750, 0]], [110.2, [-300, 140, -2500, 0, 1500, 0]]]],
    [110.2, 'W', [[110.2, [420, 620, -1500, 0, 1180, 0]], [113.4, [330, 640, -1380, 0, 1230, 0]]]],
    [113.4, 'H', [[113.4, [1000, -500, -1700, 0, 160, 0]], [115.3, [820, -420, -1000, -20, 60, 0]], [116.9, [760, -160, -980, 0, 60, 0]], [118, [700, -240, -900, 0, 90, 0]], [121.4, [480, -320, -1000, 0, 190, 0]]]],
    [121.4, 'L', [[121.4, [-330, 420, HZ - 1150, 90, 260, HZ - 100]], [PLANT, [-210, 300, HZ - 820, 60, 170, HZ - 100]], [125.1, [-300, 330, HZ - 1050, 20, 110, HZ - 100]]]],
    [125.1, 'W', [[125.1, [360, 120, -2050, 0, 1050, 0]], [HEAVE, [330, 110, -2080, 0, 1100, 0]], [LETGO, [300, 110, -2250, 0, 1650, 0]], [130.4, [290, 110, -2380, 0, 2400, 0]], [135.2, [280, 110, -2450, 0, 2850, 0]]]]
  ].map(([t, k, r]) => [t, k, route(r)]);
  const shotAt = T => { let s = SHOTS[0]; for (const q of SHOTS) if (T >= q[0]) s = q; return s; };

  // ---- The scenes. ----
  const isleBase = (T, o = {}) => ({ flow: flowAt(T), mouth: springAt(T), river: T < 60 ? 1 - rise(T, 33, 40) : rise(T, PLANT + 1, PLANT + 3), lag: 0.9 * hold(T, 88, 90.5, 101, 103), wake: power(T), jaw: jawAt(T), ...o });
  // Above the clouds: the island close to.
  function islandScene(b, c, T, P, X, Y, o) {
    const dI = away(P, AT); backdrop(b, P, T, X, Y, P.pos[1] > DECK ? 1 : 0, g => { landBelow(g, P, X, Y); clouds(g, P, T, X, Y, false, min(dI, 9000)); });
    const H = heartAt(T), fall1 = T > 91 && T < 97.4, drawHeart = (g, Q, B, q) => { const it = []; partFaces(it, g, Q, q, B); paint(it); };
    if (T > OVER) rush(b, T, X, Y, 0.5 * rise(T, 87, 91) * (1 - rise(T, 104, 105)));
    onIsle(b, c, P, X, Y, Q => {
      const below = Q.pos[1] < -40, pts = H?.isle && H.glow > 0.05 ? [{ at: add(H.at, [0, 40, -160]), col: ember, power: 0.9 * H.glow, reach: 420 }] : power(T) > 0.05 ? [{ at: add(HEADAT, [60, 130, -330]), col: '#ffd070', power: 0.5 * power(T), reach: 260 }] : [], B = beams(isleLight(T, pts), Q.pos), items = [], near1 = Q.pos[1] < 700 && nearTop(Q);
      if (!below || near1) {
        SOLVED = {}; for (const n in HERD) { const q = jointsOf(n, T); if (!q) continue; SOLVED[n] = q; beastFaces(items, b, Q, B, q.C, q.J, q.a.eyes, q.a.wet ? { water: lakeY(q.a.at[0], q.a.at[2]) + 2 } : {}); }
        birdFaces(items, b, Q, B, T); if (T > 38) stones(items, b, Q, B, T, b);
        const O = ogreAt(T); if (O) ogreFaces(items, b, Q, B, O, T); if (T > 120 && T < 126) planter(items, b, Q, B, T);
        const K = keyAt(T, P, o.from, O); if (K) { if (K.world) { const u = K.world; K.at = add(toIsle(W([HANGS[0] + 260 + 220 * u, 330 + 420 * u - 330 * u * u, HANGS[2] - 160 * u])), [0, 0, 0]); } const ks = keyFaces(b, Q, K, B); for (const k of ks) k.d -= T < POP ? 46 : T < 91 ? 30 : 0; items.push(...ks); }
      }
      isle(b, Q, T, B, items, isleBase(T, { far: away(Q, [0, 0, 0]) > 4300, belly: below && !near1, skin: () => { belly(b, Q, T); if (H?.isle && below) drawHeart(b, Q, B, H); }, ground: () => {
        topVeins(b, Q, T); if (T > 42 && T < 92) { furrows(b, Q, 'lion', T); furrows(b, Q, 'tiger', T); pebbles(b, Q, T); spills(b, c, Q, T, items); }
        for (const n of ['lion', 'tiger', 'bison']) if (SOLVED[n]) { const a = SOLVED[n].a, y = top(a.at[0], a.at[2]), up = clamp((a.at[1] - y) / 260, 0, 1); under(b, Q, a.at[0], a.at[2], 210, 0.3 * (1 - up), n === 'lion' && T < 40.3 ? a.at[1] + 3 : undefined); }
        const O = ogreAt(T); if (O && T > 25.4 && T < 51) under(b, Q, O.place.x, O.place.z, 230, 0.32);
      } }));
      if (H?.isle && !below) { /* hidden by the island */ }
      if (T > 42 && T < 91) for (const n of ['lion', 'tiger']) dig(c, Q, T, n, SOLVED[n]?.a);
      if (T < 7) { drops(c, Q, add(HEADAT, [0, 62, -112], SL), T - 4, { n: 110, up: 210, out: 200, dir: [0, 20, -300], size: 9, life: 1.7 }); lay(c, () => spot(c, Q, add(BITE, [0, 0, -40]), 420, '#ffd070', 0.6 * hold(T, 3.3, 3.6, 3.9, 5))); }
      chipsOff(c, Q, T); if (T > 120) { drops(c, Q, add(HEADAT, [0, 62, -112], SL), T - PLANT - 0.5, { n: 170, up: 330, out: 320, dir: [0, 40, -460], size: 12, life: 1.9 }); lay(c, () => spot(c, Q, add(BITE, [0, 0, -40]), 560, '#ffd070', 0.8 * hold(T, PLANT, PLANT + 0.3, PLANT + 0.7, 125))); }
    });
    if (H && !H.isle && T < 36) { const B = beams(lightI(T), P.pos); drawHeart(b, P, B, H); }
    if (T > 90.5 && T < 104) spew(b, P, T);
    if (T < 120) clouds(b, P, T, X, Y, true, min(dI, 9000)); if (T > OVER) rush(c, T, X, Y, 0.4 * rise(T, 88, 91) * (1 - rise(T, 104, 105)));
    if (fall1) mist(c, X, Y, 0.9 * hold(T, 96.1, 97.2, 97.5, 98), '#f2fafd');
  }
  // Splinters of stone when the ogre pulls, and when the key comes out.
  function chipsOff(c, P, T) { const at = add(HEADAT, [70, 70, -90], SL); for (const [t, n, k] of [[27.5, 14, 0.5], [28.5, 18, 0.7], [29.4, 22, 0.8], [POP, 70, 1.5]]) { const u = T - t; drops(c, P, at, u, { n, up: 260 * k, out: 200 * k, dir: [180 * k, 0, -80], size: 9, g: 700, life: 1.1, seed: t, col: '#d8bb86', flat: true }); drops(c, P, at, u, { n, up: 160 * k, out: 260 * k, dir: [60, 20, -60], size: 14, g: 120, life: 0.8, seed: t + 9, col: '#8b7358', flat: true }); } if (T > OVER && T < 91) for (let k = 0; k < 4; k++) { const u = frac(T * 0.9 + k / 4), f = floor(T * 0.9 + k / 4); drops(c, P, [lerp(-500, 900, noise(k + f * 3)), 30, lerp(-1500, -500, noise(k * 5 + f))], u / 0.9, { n: 26, up: 260, out: 260, dir: mul3(DN, 500), size: 13, g: 60, life: 1.1, seed: f * 11 + k, col: k % 2 ? '#7a5234' : '#8fc24c', flat: true }); } }
  // Water, stones and leaves the falling island leaves behind it.
  function spew(c, P, T) { c.save(); for (let i = 0; i < some(150, 0.7); i++) { const u = frac(noise(i * 3) + T * (0.35 + 0.25 * noise(i))), a = noise(i * 7) * tau, r = 500 + 1500 * noise(i * 5), p0 = W([cos(a) * r, 60, sin(a) * r]), p = P.proj(add(p0, [60 * sin(i), 100 + 2600 * u, 0])); if (!p) continue; const s = clamp((i % 5 ? 13 : 30) * P.f / p[2], 0.8, 14), col = i % 5 ? '#dff6fd' : i % 2 ? '#7a5038' : '#5c9a44'; c.globalAlpha = 0.8 * (1 - u) * min(1, u * 8); dab(c, p[0], p[1], s * 0.7, i % 5 ? s * 3 : s, 0, col); } c.restore(); }
  // The eagle brings the key home.
  function planter(items, c, P, B, T) {
    const u = go(T, 121.2, PLANT), v = go(T, PLANT + 0.15, PLANT + 1.6), C = HERD.eagle(), k0 = inMouth(), e = u * u, d = add(k0.at, app(k0.R, [0, 424 * KS, 0])), R0 = turn(0, 0, 0), f = 0.55 * sin(T * 11) * (1 - 0.6 * hold(u, 0.5, 0.7, 0.95, 1)), grip = add(mid(add(d, [700, 620, 700]), d, e), [0, 90 * sin(PI * e), 0]), at = add(add(grip, [0, 168, 30]), [-160 * v * v, 560 * v * v, 300 * v]);
    const J = C.solve({ at, turn: [-0.25 * (1 - u) + 0.3 * v, lerp(0.75, 0.35, u), 0.2 * (1 - u)], scale: 1.9 }, plus(GLIDE(f + 0.1), { legL: [0.95, 0, -0.1], legR: [0.95, 0, 0.1], head: [-0.25, 0, 0] })); beastFaces(items, c, P, B, C, J, { open: 1, slant: 0.35 });
    if (u < 1) { const ft = mid(at3(J.legL.at, J.legL.R, 1.9, [0, -66, 0]), at3(J.legR.at, J.legR.R, 1.9, [0, -66, 0]), 0.5), R = mixR(mul(turn(0.5, 0.4, 0.5), k0.R), k0.R, e); items.push(...keyFaces(c, P, { at: mid(sub(ft, app(R, [0, 500 * KS, 0])), k0.at, rise(u, 0.8, 1)), R, s: KS }, B)); }
  }

  // ---- Down in the valley. ----
  const beatRings = T => [[PLOP, 0.7, 330], [HIT, 3, 900], [HIT + 0.4, 2.2, 620], [SEAT, 0.6, 360], [LETGO, 2, 560]].map(([t, k, v]) => [(T - t) * v, T > t && T < t + 7 ? k * (1 - (T - t) / 7) : 0]).filter(q => q[1] > 0);
  const shadeAt = T => 0.8 * rise(T, 98, HIT) * (1 - rise(T, 128.6, 132.5));
  const mudM = lazy(() => join(...list(LITE ? 11 : 16, i => { const n = LITE ? 11 : 16, a = i / n * tau, r = 205 + 34 * noise(i * 3), s = 62 + 34 * noise(i * 7); const M = ball0(1, mats.matte(['#6b4a30', '#7d5a3a', '#5a3d28'][i % 3], { rim: 0.12 }), 6, 4); return facet({ V: M.V.map((v, j) => [cos(a) * r + v[0] * s * (0.8 + 0.4 * noise(i + j)), v[1] * s * 0.62, sin(a) * r + v[2] * s]), F: M.F }); })));
  function lionWorld(T) { // it leaps off the brink, takes the heart out of the air, sets it in, and stays on the robot's shoulder
    if (T < TOSS) return null; const s = SIZE.lion, J0 = robotAtT(T), seat = chestSeat(J0, 0), paws = add(seat, [0, -30, -345]), from = W([300, 40, BROW + 60]), u1 = go(T, TOSS + 0.2, CATCH), u2 = go(T, CATCH, SEAT), climb = rise(T, 117.25, 118.7), sh = [-610, 11, -760];
    const a1 = add(TOP1, [0, 62 * s, 215 * s * -1]), bite = add(TOP1, [20, 34, -230]), at = T < CATCH ? mid(from, bite, u1) : mid(bite, paws, u2 * u2 * (3 - 2 * u2) * 0.5 + 0.5 * u2); if (T < CATCH) at[1] = lerp(from[1], bite[1], u1 ** 1.7) + 40 * sin(PI * u1); else at[1] += 130 * sin(PI * u2) * (1 - u2);
    const push = T > SEAT ? rise(T, SEAT, SEAT + 0.15) * (1 - climb) : 0; if (climb > 0) { const q = mid(paws, sh, climb); at[0] = q[0]; at[1] = q[1] + 330 * sin(PI * climb); at[2] = q[2] - 260 * sin(PI * climb); }
    const yaw = T < CATCH ? lerp(0.35, 2.1, rise(u1, 0.2, 1)) : lerp(lerp(2.1, PI, rise(u2, 0, 0.6)), lerp(PI, 4.1, climb), rise(climb, 0.15, 0.9)), pit = T < CATCH ? lerp(0.1, -0.95, u1) : lerp(-0.95, 0.12, u2) * (1 - climb), roarT = hold(T, LETGO - 0.1, LETGO + 0.3, 132, 133);
    return { at, turn: [pit, yaw, 0], s, stand: climb > 0.9, pose: plus(mixP(mixP(LEAP, { ...STAND, fuL: [0.9, 0, 0.25], fuR: [0.9, 0, -0.25], flL: [0.5, 0, 0], flR: [0.5, 0, 0], huL: [0.5, 0, 0.1], huR: [0.5, 0, -0.1], neck: [0.05, 0, 0], head: [0, 0, 0] }, max(push, rise(u2, 0.6, 1)) * (1 - climb)), STAND, rise(climb, 0.7, 1)), { ...tailWag(T, 0.9, 2.2), jaw: [T < CATCH ? -0.75 * rise(u1, 0.45, 0.75) * (1 - 0.55 * rise(T, CATCH - 0.08, CATCH)) : T < SEAT + 0.3 ? -0.34 : -0.8 * roarT, 0, 0], neck: [0.25 * roarT, 0, 0], head: [0.3 * roarT + 0.25 * climb, 0, 0], mane: [0, 0, 0, 1 + 0.1 * roarT] }), eyes: { open: 1, slant: 0.4 } };
  }
  function landScene(b, c, T, P, X, Y) {
    const shade = shadeAt(T), late = T > 90, H = heartAt(T), J = robotAtT(T), hit = T - HIT, lit = inChest(T), A = lionWorld(T);
    backdrop(b, P, T, X, Y, 0, g => clouds(g, P, T, X, Y, false, 0));
    const B = beams(lightL(T, { shade, points: lit > 0 ? [{ at: add(chestSeat(J), [0, 0, -260]), col: ember, power: 1.1 * lit, reach: 520 }] : [] }), P.pos), items = [];
    const low = [[0, -DEEP - 90, 0], ...list(8, i => [sin(i * tau / 8) * 2000, -40, cos(i * tau / 8) * 2000])].some(p => { const v = P.view(W(p)); return v[2] > P.near && P.screen(v)[1] > -Y - 40; }); if (late || low) onIsle(b, c, P, X, Y, Q => { const BI = beams(isleLight(T, []), Q.pos); isle(b, Q, T, BI, [], isleBase(T, { belly: true, far: true, long: T > PLANT ? 1.9 : 1, push: 14, spout: 1300, skin: () => belly(b, Q, T) })); });
    const bot = (g, Q) => { const it = [], BQ = beams(lightL(T, { shade }), Q.pos); robotFaces(it, g, Q, BQ, J, T); paint(it); };
    const mirror1 = (g, Q) => { if (late && !LITE) onIsle(g, c, Q, X, Y, q => paint(cliffs(g, q, beams(isleLight(T, []), q.pos), true))); bot(g, Q); if (H && !H.isle && T > 35 && T < CATCH) { const it = []; partFaces(it, g, Q, H, beams(lightL(T, { shade }), Q.pos)); paint(it); } };
    fields(b, P, T, B, X, Y, items, { shade, rings: beatRings(T).map(([r, k]) => [r, k * 0.8]), bare: 330, mirror: mirror1, drawn: g => {
      ripples(g, P, T, [[PLOP, SIT[0], SIT[2], 1.3], [PLOP + 0.5, SIT[0], SIT[2], 0.8], [HIT, 0, 0, 3, 620, 6], [HIT + 0.5, 0, 0, 2.4, 480, 6], [HIT + 1.3, 0, 0, 1.6, 340, 6], [LETGO - 0.3, 0, 0, 2.6, 620, 6]]);
      if (late) shadowOn(g, P, T, X, Y); if (sinkAt(T) > 4) { const a = rise(T, HIT, HIT + 0.3); for (const [r, col] of [[760, '#6a5238'], [600, '#5a4430'], [420, '#4a3626']]) { const q = onStage(space.clipNear(list(26, i => { const u = i / 26 * tau, k = r * a * (0.86 + 0.24 * noise(i * 3 + r)); return P.view([cos(u) * k * 1.15, 3, sin(u) * k]); }), P.near).map(P.screen)); if (q.length > 2) poly(g, q, rgba(col, 0.5)); } }
    } });
    if (sinkAt(T) > 4) { const k = rise(T, HIT + 0.02, HIT + 0.5); for (const d of sides) items.push(...faces(b, P, mudM(), { at: [J['leg' + (d > 0 ? 'L' : 'R')].at[0] * 1.15, -34 + 26 * k, J['leg' + (d > 0 ? 'L' : 'R')].at[2]], R: turn(0, d, 0), scale: 0.9 * k + 0.02 }, B)); }
    robotFaces(items, b, P, B, J, T); if (H && !H.isle && T > 35) partFaces(items, b, P, H, B, 20);
    if (A) { const C = HERD.lion(), K = C.solve({ at: A.at, turn: A.turn, scale: A.s, stand: A.stand }, A.pose); beastFaces(items, b, P, B, C, K, A.eyes); if (T >= CATCH && T < SEAT) { const u = rise(T, SEAT - 0.35, SEAT), jawP = at3(K.head.at, K.head.R, K.head.s, [0, -32, -112]), fl = mul(K.head.R, turn(0, PI, 0)); partFaces(items, b, P, { at: mid(jawP, chestSeat(J), u), R: mixR(fl, J.chest.R, u), s: RB, glow: 0.75 + 0.25 * u, gap: lerp(19, 25, u) }, B, 30); } }
    paint(items); if (T >= SEAT) { heartGlow(b, P, J, lit * rise(T, 117.5, 118.1)); veins(c, P, J, T - SEAT - 2.7); }
    if (T > 35 && T < 39) { const u = T - PLOP; drops(c, P, add(SIT, [0, -20, 0]), u, { n: 120, up: 620, out: 240, size: 13, life: 1.9, g: 620, seed: 4 }); crownOf(b, c, P, u, SIT, 0.42); }
    if (hit > 0 && hit < 5) { ringWall(b, c, P, hit, 420, 1250, 430); ringWall(b, c, P, hit - 0.35, 420, 900, 260); drops(c, P, [0, 10, 0], hit, { n: 260, up: 820, out: 1500, r0: 430, size: 22, life: 2.6, g: 620, seed: 3, big: 26 }); drops(c, P, [0, 10, 0], hit - 0.04, { n: 200, up: 560, out: 1500, r0: 430, size: 24, life: 2, g: 700, seed: 70, col: '#6a4a30', flat: true, big: 24 }); }
    for (const [t, k] of [[HEAVE + 0.1, 0.7], [LETGO - 0.35, 1]]) { const u = T - t; if (u > 0 && u < 3) { ringWall(b, c, P, u, 400, 820 * k, 340 * k); drops(c, P, [0, 10, 0], u, { n: 190, up: 1500 * k, out: 420, r0: 430, size: 20, life: 2.8, g: 640, seed: t, big: 24 }); drops(c, P, [0, 10, 0], u, { n: 150, up: 1250 * k, out: 360, r0: 400, size: 24, life: 2.5, g: 640, seed: t + 7, col: '#6a4a30', flat: true, big: 24 }); } }
    if (T > LETGO - 0.2) trailing(c, P, T);
    if (T > HIT && T < LETGO) crumbs(c, P, T, J); if (T > TOSS && T < 116) { const u = T - TOSS; drops(c, P, SIT, u, { n: 130, up: 1250, out: 260, dir: [120, 0, -260], size: 16, life: 2.2, g: 760, seed: 21, big: 20 }); crownOf(b, c, P, u, SIT, 0.7); }
    if (T > PLANT + 1) rainFrom(c, P, T, X, Y);
    if (T > 97 && T < 98.6) mist(c, X, Y, 0.9 * (1 - rise(T, 97.4, 98.3)), '#f2fafd');
  }
  // The island's shadow; it slides away behind the robot as the island goes up.
  function shadowOn(c, P, T, X, Y) { const a = 0.5 * rise(T, 97.5, HIT) * (1 - rise(T, 131, 133.5)), y = AT[1] - DEEP, k = lerp(0.35, 1, rise(T, 97.5, HIT)), off = max(0, y - PALM) * 0.95; if (a < 0.01) return; for (const s of [1.02, 0.9]) { const q = onStage(space.clipNear(list(30, i => { const u = i / 30 * tau, r = rim(u) * k * s; return P.view([sin(u) * r + off * 0.7, 2, -cos(u) * r + off]); }), P.near).map(P.screen)); if (q.length > 2) poly(c, q, rgba('#0c2440', a * 0.6)); } }
  // Water or mud thrown up in a ring of sheets round a place.
  function crownOf(b, c, P, u, at, k) { if (u < 0 || u > 2) return; const n = LITE ? 24 : 38; for (const [k0, r0, h0, a0] of [[0, 260, 620, 0.85], [0.1, 420, 380, 0.7]]) { const v = u - k0; if (v < 0 || v > 1.7) continue; const h = k * h0 * sin(PI * min(1, v / 1.7) ** 0.75), r = k * r0 * (0.6 + 1.1 * v); for (let i = 0; i < n; i++) { const a = i / n * tau, w = tau / n * 0.66, tall = h * (0.5 + 0.7 * noise(i * 3 + k0 * 50)), p = (an, rr, y) => P.proj([at[0] + sin(an) * rr, y, at[2] + cos(an) * rr]), A = p(a - w, r, 0), D = p(a + w, r, 0), M = p(a, r + k * (80 + 170 * v), tall), A2 = p(a - w * 0.55, r + k * (40 + 80 * v), tall * 0.55), D2 = p(a + w * 0.55, r + k * (40 + 80 * v), tall * 0.55); if (A && D && M && A2 && D2) poly(cos(a) > 0 ? b : c, [A, A2, M, D2, D].map(q => [q[0], q[1]]), rgba(['#e4f6fc', '#9fd6ec', '#7d6248'][i % 3], a0 * (1 - v / 1.75))); } } }
  // A wall of water that runs outward from a blow and sinks as it goes; it starts clear of the feet.
  function ringWall(b, c, P, u, r0, v, h0) { if (u <= 0 || u > 1.9) return; const n = LITE ? 30 : 46, r = r0 + v * u * (1 - 0.18 * u), h = h0 * sin(PI * min(1, u / 1.9) ** 0.5), a0 = 0.88 * (1 - (u / 1.9) ** 2), S = []; for (let i = 0; i < n; i++) { const a = i / n * tau, w = tau / n * 0.6, tall = h * (0.6 + 0.6 * noise(i * 3)), p = (an, rr, y) => P.proj([sin(an) * rr, y, cos(an) * rr]), q = [p(a - w, r - 60, 2), p(a - w * 0.9, r, tall * 0.62), p(a, r + 90, tall), p(a + w * 0.9, r, tall * 0.62), p(a + w, r - 60, 2)]; if (!q.every(Boolean)) continue; S.push([q[2][2], i, cos(a) > 0 ? b : c, q]); } S.sort((p, q) => q[0] - p[0]); for (const [d, i, g, q] of S) { poly(g, q.map(s => [s[0], s[1]]), fade(g, q[2][0], q[2][1], q[2][0], q[0][1], rgba('#f4fdff', a0), rgba(['#7cc6e6', '#57b0da', '#8a7050'][i % 3], a0), rgba('#3a86b4', a0 * 0.8))); disc(g, q[2][0], q[2][1], 24 * min(1, u * 4) * P.f / d, rgba(white, a0)); } }
  // Water and mud pulled up after the island as it leaves the hands.
  function trailing(c, P, T) { const y0 = AT[1] - DEEP, a = rise(T, LETGO - 0.1, LETGO + 0.2) * (1 - rise(T, 132.6, 134)); c.save(); for (let i = 0; i < some(170, 0.7); i++) { const u = frac(noise(i * 3) + T * (0.5 + 0.3 * noise(i))), an = noise(i * 7) * tau, r = 120 + 760 * noise(i * 5), p = P.proj([cos(an) * r * (1 - 0.3 * u), y0 + 300 * noise(i * 11) - 2300 * u * u, sin(an) * r * (1 - 0.3 * u)]); if (!p) continue; const s = clamp((14 + 18 * noise(i * 9)) * P.f / p[2], 0.8, 14), col = ['#dff6fd', '#8fd4ee', '#6a4a30'][i % 3]; c.globalAlpha = a * (1 - u) * min(1, u * 9); dab(c, p[0], p[1], s * 0.8, s * (i % 3 === 2 ? 1 : 2.6), 0, col); } c.restore(); }
  // Grit that trickles from the rock over the robot's hands.
  function crumbs(c, P, T, J) { const a = T < LETGO ? 1 : 0.4; for (const d of sides) { const H = J['hand' + (d > 0 ? 'L' : 'R')].at; for (let k = 0; k < 2; k++) { const u = frac(T * 0.8 + k / 2 + (d > 0 ? 0.25 : 0)), f = floor(T * 0.8 + k / 2); drops(c, P, add(H, [0, 20, -50]), u / 0.8, { n: 16, up: 20, out: 110, size: 13 * a, g: 560, life: 1.25, seed: f * 5 + d, col: '#8a6246', flat: true }); } } }
  function rainFrom(c, P, T, X, Y) { const a = 0.55 * rise(T, PLANT + 2, PLANT + 4); if (a <= 0) return; c.beginPath(); for (let i = 0; i < some(90); i++) { const x = (noise(i * 3) - 0.5) * 2600, z = P.pos[2] + 260 + 2600 * noise(i * 7), y = 2600 * (1 - frac(noise(i * 5) + T * (0.5 + 0.2 * noise(i)))), p = P.proj([x, y, z]), q = P.proj([x, y + 90, z]); if (p && q) { c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); } } c.strokeStyle = rgba('#ffffff', a); c.lineWidth = 1.7; c.stroke(); }
  // Gold runs from the heart into the robot's limbs.
  function veins(c, P, J, u) { if (u < 0.2 || u > 3.4) return; const S = add(chestSeat(J), app(J.chest.R, [0, 0, -60])); lay(c, () => { for (const path of [['hips', 'legL', 'shinL'], ['hips', 'legR', 'shinR'], ['armR', 'foreR', 'handR'], ['armL', 'foreL', 'handL'], ['head']]) vein(c, P, [S, ...path.map(b => add(J[b].at, [0, 0, -110])).filter(p => p[1] > 10)], unit((u - 1.2) / 2), unit((u - 0.2) / 1.5), 1 - rise(u, 2.8, 3.4), 12); }); }
  // Air rushing up past what falls.
  function rush(c, T, X, Y, a) { if (a <= 0.01) return; c.beginPath(); for (let i = 0; i < some(54); i++) { const x = (noise(i * 3 + 0.4) - 0.5) * 2.3 * X, v = 1.1 + 0.9 * noise(i * 5), y = Y * 1.2 - frac(noise(i * 7) + T * v * 0.8) * 2.4 * Y, l = 60 + 180 * noise(i); c.moveTo(x, y); c.lineTo(x, y + l); } c.strokeStyle = rgba('#f2faff', a); c.lineWidth = 2.4; c.stroke(); }
  const cloudLow = (b, P, T, X, Y) => { const h = P.horizon, g = b.createLinearGradient(0, h, 0, h + 800); g.addColorStop(0, '#d6ecf2'); g.addColorStop(0.2, '#9cc49a'); g.addColorStop(1, '#5f9a50'); b.fillStyle = g; b.fillRect(-X * 1.3, h, 2.6 * X, max(3 * Y, Y * 1.4 - h)); if (poolPath(b, P)) { const w = b.createLinearGradient(0, h, 0, h + 1100); ['#e6f4f4', '#a4d2ea', '#5ca6d8', '#2f78b4'].forEach((q, i) => w.addColorStop([0, 0.25, 0.6, 1][i], q)); b.fillStyle = w; b.fill(); } aerialHaze(b, P, X, Y); };

  const THUDS = [[3.4, 7], [27.5, 5], [28.5, 7], [29.4, 8], [POP, 16], [PLOP, 14], [66.1, 0], [HIT, 80], [SEAT, 22], [LETGO, 26], [PLANT, 12]];
  function frameAt(b, c, T, X, Y, o = {}) {
    seen = { x0: -X - 10, y0: -Y - 10, x1: X + 10, y1: Y + 10, px: b.canvas ? b.canvas.width / (2 * X) : 1, grain: LITE ? 2.2 : 1.6 }; detailScale = min(seen.px, LITE ? 0.4 : 0.72);
    settle(T); SOLVED = {}; const [, kind, path] = shotAt(T), v = path(T).slice(); let j = 0; for (const [t, k] of THUDS) j += k * thud(T, t, 0.8);
    if (X > Y) for (let i = 0; i < 3; i++) v[i] = lerp(v[i], 2 * v[i] - v[i + 3], kind === 'W' ? 0.16 : 0.02);
    let eye = v.slice(0, 3), to = v.slice(3); if (kind === 'B') { const q = hornTip(T); eye = W(add(eye, q)); to = W(add(to, q)); } else if (kind === 'L') { eye = add(eye, AT); to = add(to, AT); } else if (kind === 'R') { eye = W(eye); to = W(to); }
    else if (kind === 'H') { const A = lionWorld(max(T, TOSS + 1e-6)), q = T < CATCH ? mid(heartAt(T).at, A.at, 0.45) : T < 118 ? mid(A.at, chestSeat(robotAtT(T)), rise(T, CATCH, 118)) : chestSeat(robotAtT(T)); eye = add(eye, q); to = add(to, q); }
    eye[1] += j; to[1] += j * 0.5; if (kind === 'W' || kind === 'H') eye[1] = max(46, eye[1]);
    const P = aim(eye, to, 0, { f: 700, near: 6 }); if (kind === 'W' || kind === 'H') landScene(b, c, T, P, X, Y); else islandScene(b, c, T, P, X, Y, o);
  }
  LATER.push(ogreM, PATHS, SEAMS, ROLL, rockM, birdM, wingM, wingR, rigOld, rigNew, robotLk, mudM);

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
  const READY = [...FIRST, lionC, eagleC, tigerC, bisonC, sharkC, ...LATER, ...(LITE ? [lionC, eagleC, tigerC, bisonC, sharkC].map(f => () => f(1)) : [])];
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
    bench: { covers: true, moments: [4, 12, 18, 29, 42, 48, 54, 67, 76, 82, 89, 95, 105, 116, 123, 130], ready: () => { while (done1 < READY.length) prepare(); } },
    get charge() { return reduced() ? undefined : charge; },
    get flight() { return reduced() ? undefined : flight; }
  };
})(typeof window !== 'undefined' ? window : globalThis);

