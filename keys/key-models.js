// Modelled objects for the canvas keys (2026-12-21, Axel: "the engine and models after a certain point look cheap").
// Adds SentaiKeyTurnKit.canvas.model: real meshes with rounded edges, light that falls across each face from lamps in
// the scene, surface detail and cast shadows. A toolbox, not a template: a season builds its own objects from the
// shapes here. See docs/DESIGN.md, "Modelled objects".
// Not part of every visit: SentaiKeyTurnKit.load(id) fetches this file first for the seasons listed in its MODELLED.
// Nothing in key-turn-kit.js changes when it loads, so a key that doesn't call canvas.model looks exactly as before.
//
// World units and cameras are canvas.space's (x east, y up, z north). A mesh is { V: points, F: faces }; a face lists
// its corners counter-clockwise as seen from outside and has one normal (n, a flat face) or one per corner (N, a
// rounded one). m is its material, or the name of one looked up when it is drawn.
(function (root) {
  'use strict';
  const kit = root.SentaiKeyTurnKit, { clamp, lerp } = kit;
  const { tau, noise, line, poly, fade, glow, rgba, light, deep, space, rig } = kit.canvas;
  const { sin, cos, PI, hypot, abs, max, min, floor, ceil, pow, sqrt, atan2, sign } = Math;

  // ---- Vectors and turns. A turn is a 3 x 3 matrix, row by row. ----
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = a => { const l = hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const mid3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
  const mul = (A, B) => {
    const o = new Array(9);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[i * 3 + j] = A[i * 3] * B[j] + A[i * 3 + 1] * B[3 + j] + A[i * 3 + 2] * B[6 + j];
    return o;
  };
  const app = (M, v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];
  const ONE = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  // turn(rx, ry, rz): tip forward, then yaw, with the lean applied first (the same order as the rig's bones).
  function turn(rx = 0, ry = 0, rz = 0) {
    const a = cos(rx), b = sin(rx), c = cos(ry), d = sin(ry), e = cos(rz), f = sin(rz);
    return mul([c, 0, d, 0, 1, 0, -d, 0, c], mul([1, 0, 0, 0, a, -b, 0, b, a], [e, -f, 0, f, e, 0, 0, 0, 1]));
  }

  // ---- Colour and materials. Light adds up in linear colour (a square law) and is taken back for the screen. ----
  const inks = new Map();
  function lin(hex) {
    let v = inks.get(hex);
    if (!v) { v = [1, 3, 5].map(i => pow(parseInt(hex.slice(i, i + 2), 16) / 255, 2)); inks.set(hex, v); }
    return v;
  }
  const soft = v => v <= 0 ? 0 : v < 0.72 ? sqrt(v) : min(1, 0.8485 + 0.1515 * (1 - Math.exp(-(v - 0.72) * 2.2)));
  const css = (q, a = 1) => a >= 1 ? 'rgb(' + (q[0] * 255 | 0) + ',' + (q[1] * 255 | 0) + ',' + (q[2] * 255 | 0) + ')'
    : 'rgba(' + (q[0] * 255 | 0) + ',' + (q[1] * 255 | 0) + ',' + (q[2] * 255 | 0) + ',' + a.toFixed(3) + ')';
  // mat(colour, { spec, gloss, metal, rim, emit, wrap, alpha, two }): spec is how bright its highlight is and gloss how
  // tight, metal 0-1 mirrors the room, rim lights its outline, emit glows by itself, wrap softens the dark side (cloth,
  // skin), alpha lets light through, two shows the back of a thin sheet.
  const mat = (col, o = {}) => ({ col, c: lin(col), spec: 0.12, gloss: 18, metal: 0, rim: 0.12, emit: 0, wrap: 0.15, alpha: 1, two: false, ...o });
  const mats = {
    matte: (col, o) => mat(col, { spec: 0.03, gloss: 6, wrap: 0.3, ...o }),
    paint: (col, o) => mat(col, { spec: 0.5, gloss: 42, rim: 0.22, ...o }),
    plastic: (col, o) => mat(col, { spec: 0.28, gloss: 22, ...o }),
    metal: (col, o) => mat(col, { spec: 1.5, gloss: 46, metal: 0.8, rim: 0.3, ...o }),
    glass: (col, o) => mat(col, { spec: 1.1, gloss: 90, metal: 0.35, rim: 0.7, alpha: 0.35, ...o }),
    cloth: (col, o) => mat(col, { spec: 0.02, gloss: 4, wrap: 0.42, rim: 0.2, ...o }),
    glow: (col, o) => mat(col, { emit: 1, spec: 0, rim: 0, ...o })
  };

  // ---- Lamps. ----
  // lamps({ sun: { dir (toward the light), col, power }, sky, ground, amb, rim, env, haze: [colour, from, to, most],
  // points: [{ at, col, power, reach, aim, cone, edge }] }). A point lamp fades with distance (half strength at reach);
  // with aim (a direction) and cone (half angle) it is a spotlight, soft over edge radians. Keep the object and move
  // points[i].at or change its power as the scene plays.
  function lamps(o = {}) {
    const L = { amb: 0.35, env: 1, rim: '#ffffff', sky: '#cfdcf0', ground: '#4a4038', points: [], ...o };
    if (L.sun) L.sun = { col: '#ffffff', power: 1, ...L.sun, dir: norm(L.sun.dir) };
    return L;
  }
  // The lamps as plain numbers for one frame (they may move or dim between frames).
  function beams(L, eye) {
    const out = { L, eye, sky: lin(L.sky), gr: lin(L.ground), rim: lin(L.rim), amb: L.amb, env: L.env, sun: null, pts: [], haze: null };
    if (L.sun && L.sun.power > 0) { const c = lin(L.sun.col), d = L.sun.dir, k = L.sun.power; out.sun = [d[0], d[1], d[2], c[0] * k, c[1] * k, c[2] * k]; }
    for (const q of L.points) if (q.power > 0) { const c = lin(q.col || '#ffffff'), a = q.aim ? norm(q.aim) : null; out.pts.push({ x: q.at[0], y: q.at[1], z: q.at[2], r: c[0], g: c[1], b: c[2], k: q.power * 2, reach: 1 / ((q.reach || 400) * (q.reach || 400)), a, cone: (q.cone || 0) + (q.edge || 0.2), edge: 1 / (q.edge || 0.2) }); }
    if (L.haze) { const [col, a, b, most = 0.75] = L.haze; out.haze = [...lin(col), a, 1 / (b - a), most]; }
    return out;
  }
  // The colour a surface of material m shows at point p with normal n, under beams() light (0 to 1 per channel). A metal
  // also mirrors a plain room: a bright ceiling, a dark horizon, a lit floor and one tall window.
  function shine(m, n, p, B) {
    const e = B.eye, A = m.c, sky = B.sky, gr = B.gr;
    let vx = e[0] - p[0], vy = e[1] - p[1], vz = e[2] - p[2];
    const dist = sqrt(vx * vx + vy * vy + vz * vz) || 1; vx /= dist; vy /= dist; vz /= dist;
    let nx = n[0], ny = n[1], nz = n[2], nv = nx * vx + ny * vy + nz * vz;
    if (nv < 0 && m.two) { nx = -nx; ny = -ny; nz = -nz; nv = -nv; }
    const h = 0.5 + 0.5 * ny, w = m.wrap, spec = m.spec, gloss = m.gloss, tight = gloss > 30 ? 0.86 : gloss > 12 ? 0.7 : 0;
    let dr = (gr[0] + (sky[0] - gr[0]) * h) * B.amb, dg = (gr[1] + (sky[1] - gr[1]) * h) * B.amb, db = (gr[2] + (sky[2] - gr[2]) * h) * B.amb, sr = 0, sg = 0, sb = 0;
    const one = (lx, ly, lz, r, g, b) => {
      const nd = nx * lx + ny * ly + nz * lz, d = (nd + w) / (1 + w);
      if (d > 0) { dr += r * d; dg += g * d; db += b * d; }
      if (spec > 0 && nd > 0) {
        const hx = lx + vx, hy = ly + vy, hz = lz + vz, q = (nx * hx + ny * hy + nz * hz) / (sqrt(hx * hx + hy * hy + hz * hz) || 1);
        if (q > tight) { const k = pow(q, gloss) * spec; sr += r * k; sg += g * k; sb += b * k; }
      }
    };
    const s = B.sun;
    if (s) one(s[0], s[1], s[2], s[3], s[4], s[5]);
    for (const q of B.pts) {
      let lx = q.x - p[0], ly = q.y - p[1], lz = q.z - p[2];
      const l2 = lx * lx + ly * ly + lz * lz, l = sqrt(l2) || 1; lx /= l; ly /= l; lz /= l;
      let k = q.k / (1 + l2 * q.reach);
      if (q.a) { const c = -(lx * q.a[0] + ly * q.a[1] + lz * q.a[2]); if (c <= 0) continue; k *= clamp((q.cone - Math.acos(min(1, c))) * q.edge, 0, 1); }
      if (k > 0.004) one(lx, ly, lz, q.r * k, q.g * k, q.b * k);
    }
    const M = m.metal, keep = 1 - M * 0.72, f1 = 1 - clamp(nv, 0, 1), fres = f1 * f1 * f1, rim = fres * m.rim * (0.25 + B.amb), sm = M * 0.7;
    let r = A[0] * (dr * keep + m.emit) + sr * (1 + (A[0] - 1) * sm) + B.rim[0] * rim, g = A[1] * (dg * keep + m.emit) + sg * (1 + (A[1] - 1) * sm) + B.rim[1] * rim, b = A[2] * (db * keep + m.emit) + sb * (1 + (A[2] - 1) * sm) + B.rim[2] * rim;
    if (M > 0) {
      const rx = 2 * nv * nx - vx, y = 2 * nv * ny - vy, rz = 2 * nv * nz - vz, up = clamp((y - 0.04) / 0.5, 0, 1), dn = clamp((-0.06 - y) / 0.7, 0, 1);
      const pane = clamp(1 - abs(rx * 0.8 + rz * 0.6 - 0.35) * 5, 0, 1) * clamp((y + 0.1) * 3, 0, 1) * clamp((0.85 - y) * 6, 0, 1), hi = (0.12 + 1.15 * up * up * (3 - 2 * up)) * min(1, up * 6) + 2.6 * pane, lo = (0.15 + 1.5 * dn) * min(1, dn * 6);
      const k = B.env * M * (0.3 + 0.95 * min(1.5, (dr + dg + db) / 3)), f = fres * 0.6;
      r += (0.035 + sky[0] * hi + gr[0] * lo) * k * (A[0] + (1 - A[0]) * f); g += (0.035 + sky[1] * hi + gr[1] * lo) * k * (A[1] + (1 - A[1]) * f); b += (0.035 + sky[2] * hi + gr[2] * lo) * k * (A[2] + (1 - A[2]) * f);
    }
    if (B.haze) { const z = B.haze, u = clamp((dist - z[3]) * z[4], 0, z[5]); r += (z[0] - r) * u; g += (z[1] - g) * u; b += (z[2] - b) * u; }
    return [soft(r), soft(g), soft(b)];
  }
  const shadeAt = (m, n, p, L, eye) => shine(m, n, p, beams(L, eye));

  // ---- Shapes. Each returns a mesh; m is a material or a name. ----
  const face = (v, n, m, more) => ({ v, ...(Array.isArray(n[0]) ? { N: n } : { n }), m, ...more });
  const flatN = (V, v) => {
    let n = [0, 0, 0];
    for (let i = 0; i < v.length; i++) { const a = V[v[i]], b = V[v[(i + 1) % v.length]]; n = [n[0] + (a[1] - b[1]) * (a[2] + b[2]), n[1] + (a[2] - b[2]) * (a[0] + b[0]), n[2] + (a[0] - b[0]) * (a[1] + b[1])]; }
    return norm([-n[0], -n[1], -n[2]]); // corners run counter-clockwise on screen, which is clockwise in x, y, z
  };
  // A box w by h by d standing on y = 0, its edges rounded by bevel. sides: { front, back, left, right, top, bottom }
  // may give a face its own material (front is -z) or { m, tex, d }: a picture or a detail painter (see details).
  function block(w, h, d, m, { bevel = min(w, h, d) * 0.08, sides = {}, y = 0 } = {}) {
    const V = [], F = [], b = min(bevel, w / 2.01, h / 2.01, d / 2.01), X = w / 2, Z = d / 2, idx = {};
    const AX = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], H = [X, h / 2, Z];
    // corner(sx, sy, sz, a): the corner's copy that belongs to the face along axis a
    const corner = (s, a) => {
      const k = s.join() + a;
      if (!(k in idx)) { idx[k] = V.length; V.push([0, 1, 2].map(i => s[i] * (H[i] - (i === a ? 0 : b)) + (i === 1 ? h / 2 + y : 0))); }
      return idx[k];
    };
    const names = { '0,1': 'right', '0,-1': 'left', '1,1': 'top', '1,-1': 'bottom', '2,1': 'back', '2,-1': 'front' };
    for (let a = 0; a < 3; a++) for (const s of [-1, 1]) {
      const n = AX[a].map(q => q * s), name = names[a + ',' + s];
      // u to the viewer's right, w up, as seen from outside
      const up = a === 1 ? [0, 0, s] : [0, 1, 0], rt = cross(n, up);
      const at = (p, q) => corner([0, 1, 2].map(i => n[i] + rt[i] * p + up[i] * q), a);
      const o = sides[name], sm = o && (o.c || typeof o === 'string') ? { m: o } : o || {};
      if (sm.m === null) continue;
      F.push(face([at(-1, -1), at(1, -1), at(1, 1), at(-1, 1)], n, sm.m || m, { ...sm, m: sm.m || m, tag: name }));
    }
    if (b > 0) {
      for (let a = 0; a < 3; a++) { // edges run along axis a, between the faces on the other two axes
        const p = (a + 1) % 3, q = (a + 2) % 3;
        for (const sp of [-1, 1]) for (const sq of [-1, 1]) {
          const s0 = [0, 0, 0], s1 = [0, 0, 0]; s0[a] = -1; s1[a] = 1; s0[p] = s1[p] = sp; s0[q] = s1[q] = sq;
          const np = AX[p].map(k => k * sp), nq = AX[q].map(k => k * sq);
          const v = [corner(s0, p), corner(s1, p), corner(s1, q), corner(s0, q)], N = [np, np, nq, nq];
          if (dot(flatN(V, v), add(np, nq)) < 0) { v.reverse(); N.reverse(); }
          F.push(face(v, N, m, { edge: true }));
        }
      }
      for (const x of [-1, 1]) for (const yy of [-1, 1]) for (const z of [-1, 1]) {
        const s = [x, yy, z], v = [0, 1, 2].map(a => corner(s, a)), N = AX.map((e, i) => e.map(k => k * s[i]));
        if (dot(flatN(V, v), s) < 0) { v.reverse(); N.reverse(); }
        F.push(face(v, N, m, { edge: true }));
      }
    }
    return { V, F };
  }
  // A surface from a function p(u, v) with u, v from 0 to 1, nu by nv faces, smooth. Its outside is the side from which
  // u runs right and v runs up. seam: true when u = 1 meets u = 0, so the light carries across the join.
  function surface(p, nu, nv, m, { seam = false, more } = {}) {
    const V = [], N = [], F = [], e = 1e-3;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const u = i / nu, v = j / nv;
      V.push(p(u, v));
      const du = sub(p(seam ? u + e : min(1, u + e), v), p(seam ? u - e : max(0, u - e), v)), dv = sub(p(u, min(1, v + e)), p(u, max(0, v - e)));
      N.push(cross(dv, du));
    }
    // A pinched end (a sphere's pole) has no direction of its own there: borrow the average of the next row.
    const row = nu + 1;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const k = j * row + i;
      if (hypot(...N[k]) > 1e-9) N[k] = norm(N[k]);
      else { const q = j === 0 ? 1 : j === nv ? nv - 1 : j; let s = [0, 0, 0]; for (let r = 0; r < nu; r++) s = add(s, norm(N[q * row + r])); N[k] = norm(s); }
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const v = [j * row + i, j * row + i + 1, (j + 1) * row + i + 1, (j + 1) * row + i];
      const mm = typeof m === 'function' ? m((i + 0.5) / nu, (j + 0.5) / nv) : m;
      if (mm) F.push(face(v, v.map(k => N[k]), mm, { uv: [i / nu, j / nv, (i + 1) / nu, (j + 1) / nv], ...more }));
    }
    return { V, F };
  }
  // A body lofted through sections along y: [{ y, rx, rz, x, z, e }], bottom to top; e is the cross section's squareness
  // (2 an ellipse, 4 nearly a box). at(a, v) gives a point on it: a is the angle from the front (-z) round to +x, v runs
  // 0 to 1 through the sections. mesh(n, rows, m, caps) builds it; patch() lays a second skin on part of it.
  function loft(sec) {
    const n = sec.length - 1;
    const one = (k, t, d = 0) => {
      const i = min(n - 1, floor(t)), f = t - i, g = j => sec[clamp(j, 0, n)][k] ?? d;
      const a = g(i - 1), b = g(i), c = g(i + 1), e = g(i + 2);
      return b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - e + f * (3 * (b - c) + e - a)));
    };
    const at = (a, v, lift = 0) => {
      const t = clamp(v, 0, 1) * n, i = min(n - 1, floor(t)), y = lerp(sec[i].y, sec[i + 1].y, t - i), e = 2 / one('e', t, 2);
      const s = sin(a), c = cos(a), rx = max(0, one('rx', t)) + lift, rz = max(0, one('rz', t)) + lift;
      return [one('x', t) + rx * sign(s) * pow(abs(s), e), y, one('z', t) - rz * sign(c) * pow(abs(c), e)];
    };
    const wrap = (n0, rows, m, { caps = true, lift = 0, bump } = {}) => {
      const p = (u, v) => at(u * tau, v, lift + (bump ? bump(u, v) : 0));
      const up = sec[n].y > sec[0].y ? p : (u, v) => p(-u, v); // listed top down: go round the other way
      const M = surface(up, n0, rows, m, { seam: true });
      if (caps) for (const j of [0, rows]) {
        const v = Array.from({ length: n0 }, (_, i) => j * (n0 + 1) + i);
        const want = [0, sign(sec[j ? n : 0].y - sec[j ? 0 : n].y), 0];
        let nn = flatN(M.V, v);
        if (dot(nn, want) < 0) { v.reverse(); nn = flatN(M.V, v); }
        M.F.push(face(v, nn, typeof m === 'function' ? m(0, j / rows) || m(0.5, 0.5) : m));
      }
      return M;
    };
    // A raised patch from angle a0 to a1 and v0 to v1; a0 and a1 may be functions of the way up (0 to 1), to cut a shape.
    const patch = (a0, a1, v0, v1, m, { nu = 4, nv = 3, lift = 0.4, bias = 2 } = {}) => {
      const f = q => typeof q === 'function' ? q : () => q, g0 = f(a0), g1 = f(a1), down = sec[n].y < sec[0].y;
      const p = (u, v) => { const w = down ? 1 - v : v; return at(lerp(g0(w), g1(w), u), lerp(v0, v1, w), lift); };
      return surface(p, nu, nv, m, { more: { bias } });
    };
    return { at, sec, mesh: wrap, patch };
  }
  // A turned shape: profile [[radius, y], ...] from the bottom up, spun round y. corner: true for hard rims.
  function lathe(profile, n, m, { hard = false, from = 0, to = tau } = {}) {
    if (!hard) return surface((u, v) => { const t = v * (profile.length - 1), i = min(profile.length - 2, floor(t)), q = [lerp(profile[i][0], profile[i + 1][0], t - i), lerp(profile[i][1], profile[i + 1][1], t - i)], a = from + (to - from) * u; return [cos(a) * q[0], q[1], sin(a) * q[0]]; },
      n, profile.length - 1, m, { seam: to - from >= tau - 1e-6 });
    return join(...profile.slice(1).map((q, i) => lathe([profile[i], q], n, typeof m === 'function' ? m(i) : m, { from, to })).filter((_, i) => !(typeof m === 'function') || m(i)));
  }
  const ball = (r, m, n = 14, rows = 8) => surface((u, v) => { const a = u * tau, b = (v - 0.5) * PI; return [cos(a) * cos(b) * r, sin(b) * r, sin(a) * cos(b) * r]; }, n, rows, m, { seam: true });
  // A tube along points, radius r (a number, or a function of 0 to 1 for a horn or a tail).
  function tube(pts, r, n, m, { closed = false } = {}) {
    const rad = typeof r === 'function' ? r : () => r, N = pts.length, V = [], F = [], nr = [], last = closed ? N : N - 1;
    let up = null;
    for (let i = 0; i < N; i++) {
      const d = norm(sub(pts[closed ? (i + 1) % N : min(N - 1, i + 1)], pts[closed ? (i + N - 1) % N : max(0, i - 1)]));
      if (!up) up = abs(d[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
      const s = norm(cross(d, up)); up = norm(cross(s, d));
      for (let k = 0; k < n; k++) { const a = k * tau / n, q = add([s[0] * cos(a), s[1] * cos(a), s[2] * cos(a)], up, sin(a)); nr.push(q); V.push(add(pts[i], q, rad(i / (N - 1)))); }
    }
    for (let i = 0; i < last; i++) for (let k = 0; k < n; k++) {
      const a = i * n + k, b = i * n + (k + 1) % n, c = ((i + 1) % N) * n + (k + 1) % n, d = ((i + 1) % N) * n + k, v = [a, b, c, d];
      if (dot(flatN(V, v), nr[a]) < 0) v.reverse();
      F.push(face(v, v.map(q => nr[q]), m));
    }
    return { V, F };
  }
  // A flat outline [[x, y], ...] (either way round) cut from a plate depth thick, its front at z = 0 facing -z, the rim
  // rounded by bevel. The outline should be convex, or star-shaped round its centre with fan: true.
  function plate(pts, depth, m, { bevel = 0, side, fan = false, d } = {}) {
    let a = 0;
    pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; });
    const P = a > 0 ? pts : [...pts].reverse(), n = P.length, V = [], F = [], cx = P.reduce((s, p) => s + p[0], 0) / n, cy = P.reduce((s, p) => s + p[1], 0) / n;
    // From the front (looking along +z) x runs right, so the front face keeps the outline's order.
    const inset = P.map((p, i) => {
      const o = P[(i + n - 1) % n], q = P[(i + 1) % n], e = (s, t) => { const l = hypot(t[0] - s[0], t[1] - s[1]) || 1; return [(t[1] - s[1]) / l, -(t[0] - s[0]) / l]; };
      const e0 = e(o, p), e1 = e(p, q), k = 1 + e0[0] * e1[0] + e0[1] * e1[1];
      return { in: [p[0] - (e0[0] + e1[0]) / max(0.3, k) * bevel, p[1] - (e0[1] + e1[1]) / max(0.3, k) * bevel], out: norm([e0[0] + e1[0], e0[1] + e1[1], 0]), e1: [...e1, 0] };
    });
    inset.forEach((q, i) => V.push([...q.in, 0], [...P[i], bevel], [...P[i], depth]));
    const front = [0, 0, -1], sm = side || m;
    if (fan) { V.push([cx, cy, 0]); for (let i = 0; i < n; i++) F.push(face([3 * n, i * 3, ((i + 1) % n) * 3], front, m)); }
    else F.push(face(inset.map((_, i) => i * 3), front, m, { d, tag: 'front' }));
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, e1 = inset[i].e1;
      if (bevel > 0) F.push(face([i * 3 + 1, j * 3 + 1, j * 3, i * 3], [e1, e1, front, front], sm, { edge: true }));
      F.push(face([i * 3 + 2, j * 3 + 2, j * 3 + 1, i * 3 + 1], e1, sm));
    }
    if (!fan) F.push(face(inset.map((_, i) => i * 3 + 2).reverse(), [0, 0, 1], sm));
    for (const f of F) if (dot(flatN(V, f.v), f.n || f.N.reduce((s, q) => add(s, q))) < 0) { f.v.reverse(); if (f.N) f.N = [...f.N].reverse(); }
    return { V, F };
  }

  // ---- Putting shapes together. ----
  function join(...ms) {
    const V = [], F = [];
    for (const M of ms) { if (!M) continue; const k = V.length; for (const v of M.V) V.push(v); for (const f of M.F) F.push({ ...f, v: f.v.map(i => i + k) }); }
    return { V, F };
  }
  // move(mesh, { at, turn: [rx, ry, rz], scale (a number or [x, y, z]) }): a moved copy.
  function move(M, { at = [0, 0, 0], turn: r = null, scale = 1 } = {}) {
    const R = r ? turn(...r) : ONE, s = Array.isArray(scale) ? scale : [scale, scale, scale], flip = s[0] * s[1] * s[2] < 0;
    const nn = n => norm(app(R, [n[0] / s[0], n[1] / s[1], n[2] / s[2]]));
    return {
      V: M.V.map(v => add(app(R, [v[0] * s[0], v[1] * s[1], v[2] * s[2]]), at)),
      F: M.F.map(f => {
        const o = { ...f, v: f.v };
        if (f.n) o.n = nn(f.n); else o.N = f.N.map(nn);
        if (flip) { o.v = [...f.v].reverse(); if (o.N) o.N = o.N.reverse(); }
        return o;
      })
    };
  }
  // over(mesh, bias): its faces win a tie in depth by bias units, for a band round a barrel or a badge on a coat.
  const over = (M, bias = 3) => ({ V: M.V, F: M.F.map(f => ({ ...f, bias: (f.bias || 0) + bias })) });
  // warp(mesh, f): every point moved by f(x, y, z), for a taper or a bend (the light keeps the old faces' directions).
  const warp = (M, f) => ({ V: M.V.map(v => f(...v)), F: M.F });
  const mirror = M => move(M, { scale: [-1, 1, 1] });

  // ---- Pictures for surfaces: a small canvas painted once. ----
  function texture(w, h, paint) {
    const pic = document.createElement('canvas');
    pic.width = w; pic.height = h;
    const c = pic.getContext('2d');
    if (c) { c.lineCap = c.lineJoin = 'round'; paint(c, w, h); }
    return pic;
  }
  // An SVG drawing (the robot, a key) as a picture, for a photo or a screen. It fills in once the browser has decoded it.
  function drawing(svg, w, h, view) {
    const pic = texture(w, h, () => {}), img = new Image();
    let src = svg.replace(/<svg\b([^>]*)>/, (_, at) => {
      let a = at.replace(/\s(width|height|x|y)="[^"]*"/g, '');
      if (view) a = a.replace(/\sviewBox="[^"]*"/, '') + ' viewBox="' + view + '"';
      if (!/xmlns=/.test(a)) a += ' xmlns="http://www.w3.org/2000/svg"';
      return '<svg' + a + ' width="' + w + '" height="' + h + '">';
    });
    pic.ready = new Promise(done => { img.onload = () => { pic.getContext('2d')?.drawImage(img, 0, 0, w, h); done(true); }; img.onerror = () => done(false); });
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(src);
    return pic;
  }
  // Ready surfaces. Each returns a painter for texture(); seed changes the pattern.
  const grain = {
    speckle(c, w, h, n, seed, cols, a = 0.1, r = 1.4) { for (let i = 0; i < n; i++) { c.fillStyle = rgba(cols[i % cols.length], a * noise(i + seed + 2)); const s = r * (0.4 + noise(i + seed + 3)); c.fillRect(noise(i + seed) * w, noise(i + seed + 0.5) * h, s, s); } },
    wood: (cols = ['#6b4226', '#8a5a34', '#4a2c18'], seed = 0, planks = 4) => (c, w, h) => {
      for (let p = 0; p < planks; p++) {
        const y = p * h / planks, ph = h / planks;
        c.fillStyle = fade(c, 0, y, 0, y + ph, light(cols[p % 2], 0.05), cols[p % 2], deep(cols[p % 2], 0.1)); c.fillRect(0, y, w, ph + 1);
        for (let i = 0; i < 46; i++) {
          const yy = y + noise(i + p * 50 + seed) * ph, k = noise(i + p * 50 + seed + 1), pts = [];
          for (let q = 0; q <= 14; q++) pts.push([q * w / 14, clamp(yy + sin(q * 0.8 + k * 9) * ph * 0.05 * k + sin(q * 0.31 + p) * ph * 0.05, y, y + ph)]);
          line(c, pts, rgba(i % 3 ? cols[2] : light(cols[1], 0.3), 0.1 + 0.25 * k), 0.6 + 1.8 * noise(i + seed + 9));
        }
        if (noise(p + seed + 70) > 0.4) { const x = w * noise(p + seed + 71), yy = y + ph * 0.5; for (let r = 5; r > 0; r--) { c.beginPath(); c.ellipse(x, yy, r * ph * 0.1, r * ph * 0.05, 0, 0, tau); c.lineWidth = 1.4; c.strokeStyle = rgba(cols[2], 0.5); c.stroke(); } }
        line(c, [[0, y], [w, y]], rgba('#000000', 0.55), 2.2); line(c, [[0, y + 2.4], [w, y + 2.4]], rgba('#ffffff', 0.12), 1);
      }
    },
    paper: (col = '#efe6d0', seed = 0, age = 0.5) => (c, w, h) => {
      c.fillStyle = col; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 7; i++) { const x = noise(i + seed) * w, y = noise(i + seed + 0.3) * h, r = w * (0.2 + 0.4 * noise(i + seed + 0.6)), g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba('#b08a4a', 0.12 * age)); g.addColorStop(1, rgba('#b08a4a', 0)); c.fillStyle = g; c.fillRect(0, 0, w, h); }
      for (let i = 0; i < w * h / 260; i++) { const x = noise(i * 1.7 + seed) * w, y = noise(i * 2.3 + seed) * h, a = noise(i + seed) * tau; line(c, [[x, y], [x + cos(a) * 5, y + sin(a) * 5]], rgba(i % 2 ? '#8a7a5a' : '#ffffff', 0.13), 0.7); }
      for (const [x, y, a, b] of [[0, 0, w * 0.05, 0], [w, 0, w * 0.95, 0], [0, 0, 0, h * 0.04], [0, h, 0, h * 0.96]]) { c.fillStyle = fade(c, x, y, a, b, rgba('#7a5a2a', 0.2 * age), rgba('#7a5a2a', 0)); c.fillRect(0, 0, w, h); }
    },
    stone: (col = '#8d8a84', seed = 0, cols = 4, rows = 4, gap = 0.012) => (c, w, h) => {
      c.fillStyle = deep(col, 0.6); c.fillRect(0, 0, w, h);
      for (let j = 0; j < rows; j++) for (let i = -1; i < cols; i++) {
        const tw = w / cols, th = h / rows, x = (i + (j % 2) * 0.5) * tw, y = j * th, g = gap * w, k = noise(i * 7 + j * 13 + seed), cc = k > 0.5 ? light(col, (k - 0.5) * 0.3) : deep(col, (0.5 - k) * 0.35);
        c.fillStyle = fade(c, x, y, x + tw, y + th, light(cc, 0.1), cc, deep(cc, 0.12)); c.fillRect(x + g, y + g, tw - 2 * g, th - 2 * g);
        line(c, [[x + g, y + th - g], [x + g, y + g], [x + tw - g, y + g]], rgba('#ffffff', 0.22), g * 0.5);
        line(c, [[x + g, y + th - g], [x + tw - g, y + th - g], [x + tw - g, y + g]], rgba('#000000', 0.28), g * 0.5);
        if (k > 0.72) { const a = [x + tw * noise(k * 90), y + g]; line(c, [a, [a[0] + tw * 0.08, y + th * 0.3], [a[0] + tw * 0.02, y + th * 0.55]], rgba('#000000', 0.3), g * 0.35); }
      }
      grain.speckle(c, w, h, w * h / 90, seed, ['#000000', '#ffffff'], 0.16, 2);
    },
    // Marble or polished floor slabs: veins, and a cool sheen at the joints.
    marble: (col = '#d9d6d0', vein = '#7a7f8a', seed = 0, cols = 2, rows = 2) => (c, w, h) => {
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        const tw = w / cols, th = h / rows, x = i * tw, y = j * th, k = noise(i * 5 + j * 11 + seed), cc = (i + j) % 2 ? deep(col, 0.16 + k * 0.08) : light(col, k * 0.12);
        c.save(); c.beginPath(); c.rect(x, y, tw, th); c.clip();
        c.fillStyle = fade(c, x, y, x + tw, y + th, light(cc, 0.12), cc, deep(cc, 0.08)); c.fillRect(x, y, tw, th);
        for (let v = 0; v < 9; v++) { let p = [x + tw * noise(v + k * 40), y], pts = [p]; for (let q = 0; q < 9; q++) { p = [p[0] + (noise(v * 9 + q + k * 70) - 0.42) * tw * 0.24, p[1] + th * 0.13]; pts.push(p); } line(c, pts, rgba(vein, 0.1 + 0.2 * noise(v + k)), 0.6 + 2.2 * noise(v + 3 + k)); }
        c.restore();
        line(c, [[x, y + th], [x, y], [x + tw, y]], rgba('#000000', 0.45), 1.6); line(c, [[x + 1.6, y + th], [x + 1.6, y + 1.6], [x + tw, y + 1.6]], rgba('#ffffff', 0.3), 1);
      }
    },
    // Painted sheet metal: panels with seams, rivets, worn edges and streaks.
    hull: (col = '#8a94a2', seed = 0, cols = 3, rows = 3) => (c, w, h) => {
      c.fillStyle = col; c.fillRect(0, 0, w, h);
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        const tw = w / cols, th = h / rows, x = i * tw, y = j * th, k = noise(i * 3 + j * 17 + seed), cc = k > 0.5 ? light(col, (k - 0.5) * 0.24) : deep(col, (0.5 - k) * 0.3);
        c.fillStyle = fade(c, x, y, x, y + th, light(cc, 0.08), cc, deep(cc, 0.1)); c.fillRect(x, y, tw, th);
        line(c, [[x, y + th], [x, y], [x + tw, y]], rgba('#000000', 0.5), 2); line(c, [[x + 2, y + th], [x + 2, y + 2], [x + tw, y + 2]], rgba('#ffffff', 0.3), 1.2);
        for (const [a, b] of [[0.08, 0.1], [0.92, 0.1], [0.08, 0.9], [0.92, 0.9], [0.5, 0.1], [0.5, 0.9]]) { const px = x + a * tw, py = y + b * th; c.fillStyle = rgba('#000000', 0.45); c.beginPath(); c.arc(px + 0.7, py + 0.9, 2.3, 0, tau); c.fill(); c.fillStyle = light(cc, 0.35); c.beginPath(); c.arc(px, py, 1.7, 0, tau); c.fill(); }
        for (let q = 0; q < 3; q++) if (noise(q + k * 60) > 0.55) { const sx = x + tw * noise(q + k * 61); c.fillStyle = fade(c, 0, y, 0, y + th * 0.7, rgba('#2a1c10', 0.3), rgba('#2a1c10', 0)); c.fillRect(sx, y + 2, 2 + 4 * noise(q + k), th * 0.7); }
      }
      for (let i = 0; i < w / 5; i++) { const x = noise(i + seed) * w, y = noise(i + seed + 0.4) * h, a = -0.3 + 0.6 * noise(i + seed + 0.8), l = 4 + 18 * noise(i + seed + 0.9); line(c, [[x, y], [x + cos(a) * l, y + sin(a) * l]], rgba(i % 2 ? '#ffffff' : '#000000', 0.16), 0.8); }
    }
  };

  // ---- Detail drawn on a face. A painter gets (c, at, o): at(u, v) is a point on the face in perspective (u right, v up),
  // o = { px: the face's rough width on screen, ink(colour, alpha): that colour under the face's own light }. ----
  const seg = (at, u0, v0, u1, v1) => [at(u0, v0), at(u1, v1)];
  // An engraved line: dark, with a lit lip under it.
  function groove(c, at, u0, v0, u1, v1, w, a = 0.6) {
    line(c, seg(at, u0, v0, u1, v1), 'rgba(0,0,0,' + a + ')', w);
    const e = 0.012; line(c, seg(at, u0 + e, v0 - e, u1 + e, v1 - e), 'rgba(255,255,255,' + a * 0.45 + ')', w * 0.55);
  }
  const details = {
    // Panel seams: inset is the frame round the face, u and v lists of extra cuts across it.
    panel: ({ inset = 0.08, u = [], v = [], a = 0.6 } = {}) => (c, at, o) => {
      const w = max(0.8, o.px * 0.014), i = inset, j = 1 - inset;
      if (i > 0) for (const s of [[i, i, j, i], [j, i, j, j], [j, j, i, j], [i, j, i, i]]) groove(c, at, ...s, w, a);
      for (const x of u) groove(c, at, x, i, x, j, w, a);
      for (const y of v) groove(c, at, i, y, j, y, w, a);
    },
    // Rivets at points [[u, v], ...].
    rivets: (pts, r = 0.025) => (c, at, o) => {
      const q = max(0.7, o.px * r);
      if (q < 1) return;
      for (const [u, v] of pts) { const p = at(u, v); c.fillStyle = 'rgba(0,0,0,.55)'; c.beginPath(); c.arc(p[0] + q * 0.3, p[1] + q * 0.4, q * 1.2, 0, tau); c.fill(); c.fillStyle = o.ink('#c8ccd4'); c.beginPath(); c.arc(p[0], p[1], q, 0, tau); c.fill(); c.fillStyle = 'rgba(255,255,255,.65)'; c.beginPath(); c.arc(p[0] - q * 0.3, p[1] - q * 0.35, q * 0.35, 0, tau); c.fill(); }
    },
    // A grille of n slots in the window u0, v0, u1, v1; lit gives the slots a colour from inside.
    vent: (u0, v0, u1, v1, n = 4, lit) => (c, at, o) => {
      poly(c, [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)], 'rgba(0,0,0,.62)');
      for (let i = 0; i < n; i++) {
        const a = lerp(v0, v1, (i + 0.16) / n), b = lerp(v0, v1, (i + 0.6) / n);
        poly(c, [at(u0 + 0.02, a), at(u1 - 0.02, a), at(u1 - 0.02, b), at(u0 + 0.02, b)], lit || o.ink('#7a828e'));
        line(c, seg(at, u0 + 0.02, b, u1 - 0.02, b), 'rgba(255,255,255,.35)', max(0.5, o.px * 0.008));
      }
    },
    // A coloured inlay with a lit upper edge.
    inlay: (pts, col, glowCol) => (c, at, o) => {
      const q = pts.map(p => at(...p));
      if (glowCol) { const m = q.reduce((s, p) => [s[0] + p[0] / q.length, s[1] + p[1] / q.length], [0, 0]); glow(c, ...m, o.px * 0.5, glowCol, 0.5); }
      poly(c, q, glowCol ? col : o.ink(col), 'rgba(0,0,0,.5)', max(0.6, o.px * 0.012));
      line(c, [q[q.length - 1], q[q.length - 2] || q[0]], 'rgba(255,255,255,.5)', max(0.5, o.px * 0.008));
    },
    all: (...fs) => (c, at, o) => fs.forEach(f => f(c, at, o))
  };

  // ---- Drawing. ----
  // Fill a polygon with the light at its corners: flat when they agree, otherwise a gradient along the way it changes.
  function fillLit(c, q, cols, alpha = 1, seam = 1.1) {
    const n = q.length, lum = cols.map(k => k[0] * 0.3 + k[1] * 0.55 + k[2] * 0.15);
    let lo = 0, hi = 0;
    for (let i = 1; i < n; i++) { if (lum[i] < lum[lo]) lo = i; if (lum[i] > lum[hi]) hi = i; }
    let style;
    const flat = () => { const m = [0, 0, 0]; for (const k of cols) for (let i = 0; i < 3; i++) m[i] += k[i] / n; return css(m, alpha); };
    if (lum[hi] - lum[lo] < 0.014) style = flat();
    else {
      let mx = 0, my = 0, ml = 0, xx = 0, xy = 0, yy = 0, xl = 0, yl = 0;
      for (let i = 0; i < n; i++) { mx += q[i][0] / n; my += q[i][1] / n; ml += lum[i] / n; }
      for (let i = 0; i < n; i++) { const x = q[i][0] - mx, y = q[i][1] - my, l = lum[i] - ml; xx += x * x; xy += x * y; yy += y * y; xl += x * l; yl += y * l; }
      const det = xx * yy - xy * xy;
      let gx, gy;
      if (det > 1e-3 * (xx + yy) * (xx + yy)) { gx = (xl * yy - yl * xy) / det; gy = (yl * xx - xl * xy) / det; } else { const s = xx + yy || 1; gx = xl / s; gy = yl / s; }
      const l = hypot(gx, gy);
      if (!(l > 1e-9)) style = flat();
      else {
        gx /= l; gy /= l;
        let a = Infinity, b = -Infinity;
        for (const p of q) { const d = (p[0] - mx) * gx + (p[1] - my) * gy; a = min(a, d); b = max(b, d); }
        if (b - a < 0.3) style = flat();
        else { style = c.createLinearGradient(mx + gx * a, my + gy * a, mx + gx * b, my + gy * b); style.addColorStop(0, css(cols[lo], alpha)); style.addColorStop(1, css(cols[hi], alpha)); }
      }
    }
    c.beginPath(); c.moveTo(q[0][0], q[0][1]);
    for (let i = 1; i < n; i++) c.lineTo(q[i][0], q[i][1]);
    c.closePath(); c.fillStyle = style; c.fill();
    if (alpha >= 1 && seam > 0) { c.lineWidth = seam; c.strokeStyle = style; c.stroke(); } // closes the hairline between neighbours
  }
  // Clip corners [view point, colour] at the camera's near plane.
  function clipLit(vs, cs, near) {
    const P = [], K = [];
    for (let i = 0; i < vs.length; i++) {
      const j = (i + 1) % vs.length, a = vs[i], b = vs[j], ia = a[2] > near, ib = b[2] > near;
      if (ia) { P.push(a); K.push(cs[i]); }
      if (ia !== ib) { const u = (near + 0.01 - a[2]) / (b[2] - a[2]); P.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u), near + 0.01]); K.push(mid3(cs[i], cs[j], u)); }
    }
    return [P, K];
  }
  // A picture on a four-cornered patch of the world, split nu by nv so it keeps its perspective. wc: corners bottom left,
  // bottom right, top right, top left; part [x, y, w, h] of the picture in pixels. cols are the corners' light.
  function pin(c, P, wc, pic, { nu = 4, nv = 4, cols = null, alpha = false, part, soak = 1 } = {}) {
    const [sx, sy, sw, sh] = part || [0, 0, pic.width, pic.height];
    if (!(sw > 0 && sh > 0)) return;
    const zs = wc.map(p => P.view(p)[2]), bent = min(...zs) > P.near ? max(...zs) / min(...zs) - 1 : 9; // how much it foreshortens
    nu = clamp(ceil(bent * 12), 1, nu); nv = clamp(ceil(bent * 12), 1, nv);
    const vc = wc.map(P.view), at = (u, v) => mid3(mid3(vc[0], vc[1], u), mid3(vc[3], vc[2], u), v), W = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) W.push(at(i / nu, 1 - j / nv));
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const k = j * (nu + 1) + i, vs = [W[k], W[k + 1], W[k + nu + 2], W[k + nu + 1]];
      if (vs.some(v => v[2] <= P.near)) continue;
      const q = vs.map(P.screen);
      sew(c, q, pic, sx + sw * i / nu, sy + sh * j / nv, sw / nu, sh / nv, alpha);
    }
    if (cols) {
      const [vp, kk] = clipLit(vc, cols, P.near);
      c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha *= soak;
      if (vp.length > 2) fillLit(c, vp.map(P.screen), kk, 1, 0);
      c.restore();
    }
  }
  // One cell of a picture onto a screen quad (top left, top right, bottom right, bottom left): two exact triangles, each a
  // hair oversize so they close up, or a single one when the quad is already a parallelogram.
  function sew(c, q, pic, x, y, w, h, seeThrough) {
    const skew = abs(q[0][0] + q[2][0] - q[1][0] - q[3][0]) + abs(q[0][1] + q[2][1] - q[1][1] - q[3][1]);
    const tri = (o, ux, uy, vx, vy, cut) => { // o: the picture cell's top left corner on screen, u and v its edges
      if (abs(ux * vy - uy * vx) < 0.02) return;
      const e = seeThrough ? 0.05 : 0.7;
      c.save(); c.beginPath();
      const mx = cut.reduce((s, p) => s + p[0], 0) / cut.length, my = cut.reduce((s, p) => s + p[1], 0) / cut.length;
      for (const p of cut) { const dx = p[0] - mx, dy = p[1] - my, l = hypot(dx, dy) || 1; c.lineTo(p[0] + dx / l * e * 1.6, p[1] + dy / l * e * 1.6); }
      c.closePath(); c.clip();
      c.transform(ux, uy, vx, vy, o[0], o[1]);
      const m = 0.06, x0 = max(0, x - w * m), y0 = max(0, y - h * m), x1 = min(pic.width, x + w * (1 + m)), y1 = min(pic.height, y + h * (1 + m));
      c.drawImage(pic, x0, y0, x1 - x0, y1 - y0, (x0 - x) / w, (y0 - y) / h, (x1 - x0) / w, (y1 - y0) / h);
      c.restore();
    };
    if (skew < 0.6) return tri(q[0], q[1][0] - q[0][0], q[1][1] - q[0][1], q[3][0] - q[0][0], q[3][1] - q[0][1], q);
    tri(q[0], q[1][0] - q[0][0], q[1][1] - q[0][1], q[2][0] - q[1][0], q[2][1] - q[1][1], [q[0], q[1], q[2]]);
    tri([q[0][0], q[0][1]], q[2][0] - q[3][0], q[2][1] - q[3][1], q[3][0] - q[0][0], q[3][1] - q[0][1], [q[0], q[2], q[3]]);
  }
  // sheet(c, P, p, front, o): a bendable sheet (a page, a flag, a poster) with a picture on it. p(u, v) is its shape, u right
  // and v down the picture. o: { nu, nv, L (its lamps), back (the picture on its other side), alpha (a see-through picture),
  // m (material for its light), dim }. It draws far cells first, so a curling page covers itself properly.
  let spare;
  function scratch(c) {
    const pic = c.canvas;
    if (!spare) spare = document.createElement('canvas');
    if (spare.width !== pic.width || spare.height !== pic.height) { spare.width = pic.width; spare.height = pic.height; }
    const s = spare.getContext('2d');
    s.setTransform(1, 0, 0, 1, 0, 0); s.globalAlpha = 1; s.clearRect(0, 0, pic.width, pic.height); s.setTransform(c.getTransform()); s.lineJoin = 'round';
    return s;
  }
  const plain = mat('#ffffff', { spec: 0, wrap: 0.35, rim: 0, two: true });
  function sheet(c, P, p, front, o = {}) {
    const { nu = 12, nv = 6, L, back, alpha = false, m = plain, dim = 1 } = o, pts = [], cells = [], row = nu + 1, B = L ? beams(L, P.pos) : null;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const w = p(i / nu, j / nv), e = 0.01, n = L ? norm(cross(sub(p(i / nu, min(1, j / nv + e)), p(i / nu, max(0, j / nv - e))), sub(p(min(1, i / nu + e), j / nv), p(max(0, i / nu - e), j / nv)))) : null;
      const v = P.view(w);
      pts.push({ v, s: v[2] > P.near ? P.screen(v) : null, k: L ? shine(m, n, w, B).map(x => x * dim) : null });
    }
    // Cells wholly outside the canvas are left out (and a sheet with none left doesn't touch the light plane).
    const T = c.getTransform(), cw = c.canvas.width, ch = c.canvas.height, onStage = q => { let l = Infinity, r = -Infinity, u = Infinity, d = -Infinity; for (const { s } of q) { const x = T.a * s[0] + T.c * s[1] + T.e, y = T.b * s[0] + T.d * s[1] + T.f; l = min(l, x); r = max(r, x); u = min(u, y); d = max(d, y); } return !(r < 0 || l > cw || d < 0 || u > ch); };
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const q = [pts[j * row + i], pts[j * row + i + 1], pts[(j + 1) * row + i + 1], pts[(j + 1) * row + i]];
      if (q.some(a => !a.s) || !onStage(q)) continue;
      cells.push({ i, j, q, d: q.reduce((a, b) => a + b.v[2], 0) });
    }
    if (!cells.length) return;
    cells.sort((a, b) => b.d - a.d);
    // The light goes on in one go, from a scratch plane, so neighbouring cells don't darken each other's edges.
    const lit = L && !alpha ? scratch(c) : null;
    for (const { i, j, q } of cells) {
      const s = q.map(a => a.s), A = space.area(s), pic = A > 0 ? front : back || front; // y runs down the picture, so a front cell winds the other way
      if (!pic || abs(A) < 0.05) continue;
      if (A > 0 || !back) sew(c, s, pic, i * pic.width / nu, j * pic.height / nv, pic.width / nu, pic.height / nv, alpha);
      else sew(c, [s[1], s[0], s[3], s[2]], pic, (nu - 1 - i) * pic.width / nu, j * pic.height / nv, pic.width / nu, pic.height / nv, alpha);
      if (lit) fillLit(lit, s, q.map(a => a.k), 1, 1);
    }
    if (lit) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'multiply'; c.drawImage(lit.canvas, 0, 0); c.restore(); }
  }

  // CSS pixels per stage unit: how fine a model is worth drawing on this screen.
  const scaleNow = () => min(root.innerWidth || 1000, root.innerHeight || 1000) / 1000;
  // faces(c, P, mesh, place, L, o) -> [{ d, draw }]: the faces of a placed mesh that the camera sees, for paint(). place is
  // { at: [x, y, z], turn: [rx, ry, rz] or R (a matrix), scale }. o: { look (materials by name), alpha, seam, detail
  // (false skips detail painters), tint }.
  function faces(c, P, M, place = {}, L, o = {}) {
    const at = place.at || [0, 0, 0], R = place.R || (place.turn ? turn(...place.turn) : ONE), s = place.scale || 1, out = [], look = o.look || {}, alpha = o.alpha ?? 1;
    if (alpha <= 0) return out;
    const nV = M.V.length, W = new Array(nV), Q = new Array(nV), S = new Array(nV), B = o.beams || beams(L, P.pos), tiny = 2.4 / (scaleNow() * scaleNow() + 0.1);
    const [r0, r1, r2, r3, r4, r5, r6, r7, r8] = R, lastN = new Array(nV), lastM = new Array(nV), lastC = new Array(nV);
    for (let i = 0; i < nV; i++) { const v = M.V[i], x = v[0], y = v[1], z = v[2]; W[i] = [at[0] + (r0 * x + r1 * y + r2 * z) * s, at[1] + (r3 * x + r4 * y + r5 * z) * s, at[2] + (r6 * x + r7 * y + r8 * z) * s]; Q[i] = P.view(W[i]); if (Q[i][2] > P.near) S[i] = P.screen(Q[i]); }
    // A rounded surface shares its corners between faces, so each corner's light is worked out once.
    const lightAt = (i, n, m) => {
      if (lastN[i] === n && lastM[i] === m) return lastC[i];
      const x = n[0], y = n[1], z = n[2], k = shine(m, [r0 * x + r1 * y + r2 * z, r3 * x + r4 * y + r5 * z, r6 * x + r7 * y + r8 * z], W[i], B);
      lastN[i] = n; lastM[i] = m; lastC[i] = k;
      return k;
    };
    for (const f of M.F) {
      const m = typeof f.m === 'string' ? look[f.m] : f.m;
      if (!m) continue;
      const idx = f.v, n = idx.length;
      let hit = 0, cx = 0, cy = 0, cz = 0;
      for (const i of idx) { const v = Q[i]; if (S[i]) hit++; cx += v[0] / n; cy += v[1] / n; cz += v[2] / n; }
      if (!hit) continue;
      let q = null;
      if (hit === n) { q = idx.map(i => S[i]); const A = space.area(q); if ((A >= 0 && !m.two) || abs(A) < tiny) continue; }
      const cols = idx.map((i, k) => lightAt(i, f.n || f.N[k], m));
      let kk = cols;
      if (!q) { const [vp, kp] = clipLit(idx.map(i => Q[i]), cols, P.near); if (vp.length < 3) continue; q = vp.map(P.screen); if (space.area(q) >= 0 && !m.two) continue; kk = kp; }
      out.push({
        d: hypot(cx, cy, cz) - (f.bias || 0) * s,
        draw: () => {
          const a = m.alpha * alpha;
          if (f.tex && n === 4) pin(c, P, idx.map(i => W[i]), f.tex, { nu: f.cut?.[0] || 3, nv: f.cut?.[1] || 3, cols: kk === cols ? cols.map(k => k.map((x, i) => m.c[i] > 0.0001 ? min(1, x / sqrt(m.c[i])) : x)) : null, alpha: f.texAlpha, part: f.uv && f.whole ? [f.uv[0] * f.tex.width, (1 - f.uv[3]) * f.tex.height, (f.uv[2] - f.uv[0]) * f.tex.width, (f.uv[3] - f.uv[1]) * f.tex.height] : null });
          else fillLit(c, q, kk, a, o.seam);
          if (f.d && o.detail !== false && kk === cols && n === 4) {
            const px = max(hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]), hypot(q[2][0] - q[3][0], q[2][1] - q[3][1]));
            if (px > 14) {
              const vc = idx.map(i => Q[i]), mean = [0, 1, 2].map(i => (cols[0][i] + cols[1][i] + cols[2][i] + cols[3][i]) / 4), base = m.c.map(sqrt);
              const lum = clamp((mean[0] + mean[1] + mean[2]) / (base[0] + base[1] + base[2] + 0.05), 0.12, 1.25);
              const pt = (u, v) => P.screen(mid3(mid3(vc[0], vc[1], u), mid3(vc[3], vc[2], u), v)); // a view is a straight map, so corners are enough
              c.save(); c.globalAlpha *= a; f.d(c, pt, { px, lum, ink: (col, al = 1) => css(lin(col).map(x => min(1, sqrt(x) * lum)), al) }); c.restore();
            }
          }
        }
      });
    }
    return out;
  }
  const paint = items => { items.sort((a, b) => b.d - a.d); for (const i of items) i.draw(); };
  // Draw one placed mesh by itself, far faces first.
  const draw = (c, P, M, place, L, o) => paint(faces(c, P, M, place, L, o));
  // The mesh as one item for a scene's own paint() list, at its middle's distance (bias pulls it nearer).
  function item(c, P, M, place, L, o = {}) { const p = place.at || [0, 0, 0]; return { d: space.depthKey(P, o.from || p) - (o.bias || 0), draw: () => draw(c, P, M, place, L, o) }; }

  // The shadow a placed mesh throws on the floor y = level. It comes from the sun, or from the lamp given as from (a
  // point); size is how wide that light is, which softens the shadow the further it falls. Draw it before the object.
  // M may also be a list of { M, place } (a figure's parts()), which then throw one shadow together.
  function shadow(c, P, M, place = {}, L, { level = 0, a = 0.5, col = '#000000', size = 0.05, from, rays = 4, reach = 2000 } = {}) {
    if (a <= 0) return;
    const tiny = 0.6 / (scaleNow() * scaleNow() + 0.1);
    const parts = (Array.isArray(M) ? M : [{ M, place }]).map(q => {
      const at = q.place.at || [0, 0, 0], R = q.place.R || (q.place.turn ? turn(...q.place.turn) : ONE), s = q.place.scale || 1;
      return { F: q.M.F, W: q.M.V.map(v => { const w = app(R, v); return [at[0] + w[0] * s, at[1] + w[1] * s, at[2] + w[2] * s]; }) };
    }), dir = L.sun ? L.sun.dir : [0.2, 1, 0.1];
    c.save(); c.fillStyle = rgba(col, a / rays);
    for (let k = 0; k < rays; k++) {
      const an = k * tau / rays, r = k ? 1 : 0, src = from ? [from[0] + cos(an) * size * r, from[1], from[2] + sin(an) * size * r] : null, dd = from ? null : norm([dir[0] + cos(an) * size * r, dir[1], dir[2] + sin(an) * size * r]);
      c.beginPath();
      for (const { F, W } of parts) {
        const S = W.map(w => {
          if (w[1] <= level + 0.01) return P.proj([w[0], level, w[2]]);
          const d = src ? sub(src, w) : dd;
          if (d[1] <= 0.02) return null;
          const u = (w[1] - level) / d[1], x = [w[0] - d[0] * u, level, w[2] - d[2] * u];
          return abs(x[0] - w[0]) + abs(x[2] - w[2]) > reach ? null : P.proj(x);
        });
        for (const f of F) {
          const q = f.v.map(i => S[i]);
          if (q.some(p => !p)) continue;
          if (space.area(q) > -tiny) continue; // the half that faces the light is enough, and it all winds one way
          c.moveTo(q[0][0], q[0][1]); for (let i = 1; i < q.length; i++) c.lineTo(q[i][0], q[i][1]); // fill() closes each one
        }
      }
      c.fill();
    }
    c.restore();
  }
  // A round pool of light lying on the floor in true perspective (a lamp on a desk, a torch on a wall's foot).
  function spill(c, P, at, r, col, a = 0.6, mode = 'lighter') {
    const o = P.proj(at), x = P.proj([at[0] + r, at[1], at[2]]), z = P.proj([at[0], at[1], at[2] + r]);
    if (!o || !x || !z || a <= 0) return;
    const X = P.proj([at[0] - r, at[1], at[2]]) || [2 * o[0] - x[0], 2 * o[1] - x[1]], Z = P.proj([at[0], at[1], at[2] - r]) || [2 * o[0] - z[0], 2 * o[1] - z[1]];
    c.save(); c.globalCompositeOperation = mode;
    c.transform((x[0] - X[0]) / 2, (x[1] - X[1]) / 2, (z[0] - Z[0]) / 2, (z[1] - Z[1]) / 2, (Z[0] + z[0] + X[0] + x[0]) / 4, (Z[1] + z[1] + X[1] + x[1]) / 4);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    [[0, 1], [0.25, 0.8], [0.55, 0.36], [0.8, 0.09], [1, 0]].forEach(([k, v]) => g.addColorStop(k, rgba(col, a * v)));
    c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore();
  }

  // ---- Buildings: solid() with the same arguments, modelled. ----
  // tower(c, P, s, look, depth): a box from space.blocks() (or any { x0, x1, z0, z1, y1, y0, seed, xf }) with storeys, window
  // bays set into the wall, a lit cornice, a parapet and plant on its roof. look adds to solid()'s pal, lit, lamp and t:
  // sun (a direction toward the light; walls are lit by it), glass (the colour a window reflects), ledge 0-1.
  // Under 34 units tall on screen it falls back to plain lit walls, so a skyline stays cheap.
  function tower(c, P, s, look = {}, depth = 0) {
    const pal = look.pal || space.nightPal(look.heat || 0), sun = norm(look.sun || [0.7, 0.55, -0.45]), y0 = s.y0 || 0, H = s.y1 - y0, V = space.corners(s);
    const wall = [[0, 1, 5, 4, [0, 0, -1]], [3, 2, 6, 7, [0, 0, 1]], [2, 0, 4, 6, [-1, 0, 0]], [1, 3, 7, 5, [1, 0, 0]]], lampC = look.lamp || '#ffd68c', glass = look.glass || mixHex(pal[2], '#ffffff', 0.25);
    const tone = n => 0.34 + 0.8 * max(0, dot(n, sun)) + 0.1 * n[1], under = (col, k) => k > 1 ? light(col, min(0.6, k - 1)) : deep(col, min(0.85, 1 - k));
    const order = [];
    for (const w of wall) {
      const q3 = [w[0], w[1], w[2], w[3]].map(i => P.view(V[i])), v = space.clipNear(q3, P.near);
      if (v.length < 3) continue;
      const q = v.map(P.screen);
      if (-space.area(q) < 5) continue;
      order.push({ w, q, q3, whole: q3.every(p => p[2] > P.near) });
    }
    for (const { w, q, q3, whole } of order) {
      const k = tone(w[4]), base = under(pal[1], k), [ya, yb] = space.span(q), tall = yb - ya;
      poly(c, q, space.vfade(c, q, under(mixHex(pal[0], pal[1], 0.4), k), base, under(pal[2], k)), tall > 40 ? rgba(deep(pal[0], 0.4), 0.5) : null, 1);
      if (!whole || tall < 34 || s.plain) continue;
      // a point on the wall: its corners' view positions are enough, a view being a straight map
      const [a0, b0, c0, d0] = q3, f = P.f, at = (u, v2) => {
        const p = (1 - u) * (1 - v2), r = u * (1 - v2), e = u * v2, g = (1 - u) * v2, z = a0[2] * p + b0[2] * r + c0[2] * e + d0[2] * g;
        return [f * (a0[0] * p + b0[0] * r + c0[0] * e + d0[0] * g) / z, -f * (a0[1] * p + b0[1] * r + c0[1] * e + d0[1] * g) / z];
      }, wide = w[4][0] ? s.z1 - s.z0 : s.x1 - s.x0, across = hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]);
      const px = scaleNow(), rows = clamp(floor(H / 24), 2, max(2, min(40, floor(tall * px / 4)))), cols = clamp(floor(wide / 17), 2, max(2, min(14, floor(across * px / 3.4)))), foot = min(0.12, 26 / H), near = tall * px > 90 && across * px > 26;
      // glass bays, in bins of one fill each: dark, sky, bright sky and three lamps
      const bins = [[], [], [], [], [], []], sills = [], heads = [];
      const style = floor(noise(s.seed + 3) * 3);
      for (let r = 0; r < rows; r++) for (let j = 0; j < cols; j++) {
        const n = noise(s.seed + r * 7.3 + j * 13.1 + w[4][0] * 5 + w[4][2] * 3);
        const gu = style === 1 ? 0.1 : 0.2, gv = style === 2 ? 0.34 : 0.2, u0 = (j + gu) / cols, u1 = (j + 1 - gu) / cols, v0 = foot + (1 - foot - 0.03) * (r + gv) / rows, v1 = foot + (1 - foot - 0.03) * (r + 1 - gv * 0.6) / rows;
        const a = [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)], on = n < (look.lit ?? 0);
        bins[on ? 3 + floor(noise(n * 91) * 3) : n > 0.86 ? 2 : (r * 0.7 + j * 0.5 + s.seed) % 5 < 2.2 ? 1 : 0].push(a);
        if (near) { sills.push([a[0], a[1]]); heads.push([a[3], a[2]], [a[0], a[3]]); }
      }
      const sky = k * 0.55 + 0.35, ink = [under(pal[0], 0.7 + 0.2 * k), mixHex(under(pal[0], 0.9), glass, 0.32 * sky), mixHex(under(pal[1], 0.9), glass, 0.75 * sky), rgba(lampC, 0.55), rgba(lampC, 0.78), light(lampC, 0.3)];
      bins.forEach((b, i) => { if (!b.length) return; c.beginPath(); for (const a of b) { c.moveTo(...a[0]); c.lineTo(...a[1]); c.lineTo(...a[2]); c.lineTo(...a[3]); } c.fillStyle = ink[i]; c.fill(); });
      const strokes = (list, col, wd) => { c.beginPath(); for (const [a, b] of list) { c.moveTo(...a); c.lineTo(...b); } c.strokeStyle = col; c.lineWidth = wd; c.stroke(); };
      if (near) { strokes(heads, rgba('#000000', 0.42), max(0.8, across / cols * 0.05)); strokes(sills, rgba(light(pal[2], 0.3), 0.25 + 0.5 * k), max(0.8, across / cols * 0.055)); }
      // storeys and corner piers, a darker foot, a bright cornice
      if (tall * px > 60) {
        const ledges = [], step = max(1, ceil(rows / 9));
        for (let r = step; r < rows; r += step) { const v2 = foot + (1 - foot - 0.03) * r / rows; ledges.push([at(0, v2), at(1, v2)]); }
        strokes(ledges, rgba('#000000', 0.3), max(1, tall * 0.006)); strokes(ledges.map(([a, b]) => [[a[0], a[1] - tall * 0.005], [b[0], b[1] - tall * 0.005]]), rgba(light(pal[2], 0.25), 0.2 + 0.4 * k), max(0.8, tall * 0.004));
        for (const [a, b] of [[0, 0.045], [0.955, 1]]) poly(c, [at(a, 0), at(b, 0), at(b, 1), at(a, 1)], rgba(under(pal[2], k), 0.75));
      }
      if (tall * px > 40) poly(c, [at(0, 0), at(1, 0), at(1, foot), at(0, foot)], rgba(deep(pal[0], 0.35), 0.75));
      if (near && (look.lit ?? 0) > 0) for (let j = 0; j < 3; j++) if (noise(s.seed + j * 5 + 60) > 0.35) poly(c, [at(j / 3 + 0.05, 0.004), at(j / 3 + 0.28, 0.004), at(j / 3 + 0.28, foot * 0.7), at(j / 3 + 0.05, foot * 0.7)], rgba(lampC, 0.6 * (look.lit > 0 ? 1 : 0)));
      poly(c, [at(-0.012, 0.97), at(1.012, 0.97), at(1.012, 1.006), at(-0.012, 1.006)], under(pal[2], k + 0.25), rgba('#000000', 0.35), 0.8);
      // the wall darkens toward the street, where less sky reaches it
      if (tall * px > 24) poly(c, q, space.vfade(c, q, 'rgba(10,6,16,.5)', 'rgba(10,6,16,.13)', 'rgba(10,6,16,0)'));
    }
    // the roof: a parapet round a sunk deck, and plant on it when it is near enough to see
    const tv = [4, 5, 7, 6].map(i => P.view(V[i])), tq = space.clipNear(tv, P.near);
    if (tq.length < 3) return;
    const q = tq.map(P.screen);
    if (-space.area(q) < 5) return;
    const kt = tone([0, 1, 0]), top = under(pal[1], kt);
    poly(c, q, space.vfade(c, q, under(pal[2], kt), top, under(pal[2], kt + 0.15)), rgba(light(pal[2], 0.3), 0.6), 1);
    if (tv.some(p => p[2] <= P.near) || -space.area(q) < 260) return;
    const deck = (u, v2) => P.screen(P.view(mid3(mid3(V[4], V[5], u), mid3(V[6], V[7], u), v2)));
    poly(c, [deck(0.09, 0.09), deck(0.91, 0.09), deck(0.91, 0.91), deck(0.09, 0.91)], rgba(deep(pal[0], 0.1), 0.62), rgba('#000000', 0.4), 1);
    if (s.xf || depth > 1500) return;
    const w = s.x1 - s.x0, d = s.z1 - s.z0;
    for (let j = 0; j < 3; j++) {
      if (noise(s.seed + j * 9 + 80) < 0.3) continue;
      const bw = w * (0.14 + 0.16 * noise(s.seed + j + 81)), bd = d * (0.14 + 0.16 * noise(s.seed + j + 82)), bx = s.x0 + w * (0.25 + 0.5 * noise(s.seed + j + 83)), bz = s.z0 + d * (0.25 + 0.5 * noise(s.seed + j + 84)), hh = 8 + 22 * noise(s.seed + j + 85);
      space.solid(c, P, { x0: bx - bw / 2, x1: bx + bw / 2, z0: bz - bd / 2, z1: bz + bd / 2, y0: s.y1, y1: s.y1 + hh, seed: s.seed + j, plain: true }, { pal: [under(pal[0], 0.9), under(pal[1], kt * 0.9), under(pal[2], kt)] }, depth);
    }
    if (noise(s.seed + 90) > 0.55) { const x = lerp(s.x0, s.x1, 0.5), z = lerp(s.z0, s.z1, 0.5), h = 40 + 60 * noise(s.seed + 91); space.seg(c, P, [x, s.y1, z], [x, s.y1 + h, z], under(pal[0], 0.8), max(0.8, 1400 / max(200, depth))); }
  }
  const mixHex = (a, b, u) => kit.mix(a, b, u);

  // ---- Figures: the rig's bodies and poses, modelled. ----
  // figure(kind, { look, tall, build, add, L }) works like rig.figure (same poses, places, joints) with kind 'ranger',
  // 'mecha', 'brute' or 'person' (a face, hair or a cap, a jacket and trousers). look takes the rig's colours plus, for a
  // person, skin, hair, jacket, shirt, trousers, shoe and cap; any of them may also be a full material from mat().
  // add: { boneName: mesh } gives a season's own pieces (materials may be the look's names), drawn in the bone's frame:
  // its start at the origin, its length along the bone (chest and head go up, limbs down, feet to -z), front at -z.
  // drop: a list of the built-in extras to leave off ('belt', 'vee', 'crest', 'pack', 'horns', 'spikes', 'cap', 'badge').
  const smooth = (sec, n, rows, m, o) => loft(sec).mesh(n, rows, m, o);
  const sec = (y, rx, rz, z = 0, e = 2, x = 0) => ({ y, rx, rz, z, e, x });
  const has = (drop, k) => !(drop || []).includes(k);

  function limbs(q, out, { arm, fore, hand, leg, shin, foot }) {
    for (const [s, f] of [['L', M => M], ['R', mirror]]) {
      out['arm' + s] = f(arm); out['fore' + s] = f(fore); out['hand' + s] = f(hand);
      out['leg' + s] = f(leg); out['shin' + s] = f(shin); out['foot' + s] = f(foot);
    }
  }
  const fist = (n, m, r = 1) => join(
    smooth([sec(2, 3.4 * r, 3.2 * r, 0, 2.6), sec(-2, 4.6 * r, 3.6 * r, 0, 3), sec(-7, 5 * r, 4 * r, -0.6, 3.2), sec(-10.5, 4.2 * r, 3.6 * r, -0.8, 3)], n, 3, m),
    move(smooth([sec(0, 1.7 * r, 1.7 * r), sec(-4, 1.8 * r, 1.8 * r), sec(-7, 1.2 * r, 1.2 * r)], max(5, n - 4), 2, m), { at: [-3.2 * r, -2, -3 * r], turn: [0.3, 0, 0.25] }));

  function rangerBody(q, drop) {
    const n = q ? 14 : 8, k = q ? 1 : 0.5, r = x => max(2, ceil(x * k)), o = {};
    const torso = loft([sec(-2, 13.2, 9, 0, 2.5), sec(8, 14.4, 9.6, 0, 2.5), sec(20, 18.6, 11.4, -0.6, 2.5), sec(31, 21.6, 11.6, -0.4, 2.6), sec(38.5, 18.4, 9.4, 0.4, 2.3), sec(43, 8.6, 7, 0.8, 2), sec(47, 6.2, 6, 0.4, 2)]);
    const chest = [torso.mesh(n + 4, r(11), 'suit')];
    if (has(drop, 'vee')) for (const s of [-1, 1]) chest.push(torso.patch(v => s > 0 ? 0.02 + 1.1 * v : -0.36 - 1.02 * v, v => s > 0 ? 0.36 + 1.02 * v : -0.02 - 1.1 * v, 0.4, 0.76, 'trim', { nu: 2, nv: r(6), lift: 0.5 }));
    if (has(drop, 'badge')) chest.push(move(lathe([[0, 1.6], [2.4, 1.5], [3.5, 0.6], [3.7, 0]].reverse(), q ? 14 : 8, 'accent'), { at: [0, 17.5, -11.6], turn: [-PI / 2 + 0.12, 0, 0] }));
    chest.push(loft([sec(40.5, 9.6, 8, 0.6), sec(44, 8.2, 7.6, 0.5)]).mesh(n, 1, 'trim'));
    o.chest = join(...chest);
    const pel = loft([sec(-8, 8.6, 8, 0, 2.3), sec(-1, 14.4, 9.8, 0, 2.5), sec(8, 15.2, 10, 0, 2.5), sec(19, 13.2, 9, 0, 2.5)]);
    o.hips = join(pel.mesh(n + 2, r(4), 'suit'), has(drop, 'belt') ? join(loft([sec(8, 15.9, 10.7, 0, 2.6), sec(8.8, 16.6, 11.4, 0, 2.6), sec(14.4, 15.9, 10.8, 0, 2.6), sec(15.2, 15.1, 10, 0, 2.6)]).mesh(n + 2, 3, 'dark'),
      move(block(9.5, 7.6, 3, 'buckle', { bevel: 1.1, sides: { front: { m: 'buckle', d: details.panel({ inset: 0.2 }) } } }), { at: [0, 8, -12] }),
      q ? join(...[-1, 1].map(s => move(block(5.4, 8, 4, 'dark', { bevel: 1 }), { at: [s * 14.6, 5, -4], turn: [0, s * -0.9, 0] }))) : null) : null);
    const skull = loft([sec(-1.5, 6.4, 7, 0.6), sec(3, 9.8, 11, -0.4, 2.2), sec(10, 12.4, 13.4, 0, 2.15), sec(17, 12.6, 13.6, 0.2, 2.1), sec(22.5, 10, 11, 0.6), sec(26, 5.6, 6.4, 0.8), sec(27.4, 0.5, 0.6, 0.8)]);
    o.head = join(skull.mesh(n + 4, q ? 13 : 7, 'suit'),
      skull.patch(v => -1.16 + 0.12 * v, v => 1.16 - 0.12 * v, 0.36, 0.585, 'visor', { nu: q ? 9 : 5, nv: q ? 4 : 2, lift: 0.55, bias: 3 }),
      skull.patch(-1.28, 1.28, 0.585, 0.625, 'trim', { nu: q ? 9 : 5, nv: 1, lift: 1.1, bias: 4 }), skull.patch(-1.1, 1.1, 0.325, 0.36, 'trim', { nu: q ? 9 : 5, nv: 1, lift: 0.9, bias: 4 }),
      skull.patch(v => -0.52 - 0.1 * v, v => 0.52 + 0.1 * v, 0.17, 0.31, 'mouth', { nu: 4, nv: 2, lift: 1, bias: 4 }),
      has(drop, 'crest') ? skull.patch(-0.13, 0.13, 0.63, 0.94, 'trim', { nu: 2, nv: 5, lift: 1.3, bias: 3 }) : null,
      ...[-1, 1].map(s => move(lathe([[3.6, 0], [3.5, 1.4], [2, 2.2], [0, 2.3]], q ? 12 : 7, 'trim'), { at: [s * 12, 12, 0.6], turn: [0, 0, s * -PI / 2] })));
    limbs(q, o, {
      arm: join(smooth([sec(6, 2, 2), sec(4.6, 5.4, 5.4), sec(0, 7.6, 7.4), sec(-7, 6.9, 6.8), sec(-17, 5.7, 5.8), sec(-31, 4.8, 4.9)], n, r(8), 'suit'), loft([sec(-10.4, 7, 7), sec(-13.4, 6.6, 6.7)]).mesh(n, 1, 'trim', { caps: false })),
      fore: join(smooth([sec(3, 4.2, 4.2), sec(-1, 5, 5), sec(-7, 5.5, 5.4), sec(-15, 4.9, 4.9), sec(-20, 4.5, 4.5)], n, r(6), 'suit'), smooth([sec(-12.6, 6.6, 6.6), sec(-14, 7, 7), sec(-20, 5.4, 5.4), sec(-28, 4.5, 4.5)], n, r(4), 'glove')),
      hand: fist(q ? 10 : 6, 'glove'),
      leg: smooth([sec(6, 6.5, 7), sec(0, 9.4, 9.6), sec(-10, 9.3, 9.6), sec(-26, 7.7, 8), sec(-40, 6.3, 6.6), sec(-47, 6.2, 6.6, -0.4)], n, r(8), 'suit'),
      shin: join(smooth([sec(4, 5.8, 6), sec(-2, 6.4, 6.8, -0.6), sec(-10, 6.6, 7, 0.6), sec(-18, 6, 6.4, 0.6)], n, r(4), 'suit'), smooth([sec(-13, 8, 8.6, 0.5), sec(-15.4, 8.4, 9, 0.5), sec(-21, 6.8, 7.4, 0.6), sec(-34, 5.2, 5.6, 0.2), sec(-45, 5.6, 6.4, 0)], n, r(6), 'boot')),
      foot: join(move(smooth([sec(0, 6.4, 8, 0, 2.4), sec(-9, 6.6, 6.6, 0, 2.6), sec(-18, 6.2, 5, 1.2, 2.6), sec(-24, 4, 3, 2.2, 2.4)], q ? 12 : 7, r(5), 'boot'), { turn: [PI / 2, 0, 0], at: [0, -1.6, 6] }), move(block(13.4, 2.6, 30, 'dark', { bevel: 1 }), { at: [0, -7.4, -4] }))
    });
    return o;
  }
  function personBody(q, drop) {
    const n = q ? 14 : 8, k = q ? 1 : 0.5, r = x => max(2, ceil(x * k)), o = {};
    const coat = loft([sec(-12, 17, 11.6, 0, 2.6), sec(-2, 16, 11, 0, 2.6), sec(10, 16.4, 11, 0, 2.6), sec(24, 20, 12, 0, 2.6), sec(34, 21.4, 11.4, 0.4, 2.6), sec(39.5, 17, 8.8, 0.8, 2.3), sec(43, 8, 7, 1, 2)]);
    o.chest = join(coat.mesh(n + 4, r(10), 'jacket', { caps: true }),
      coat.patch(v => -0.03 - 0.3 * v, v => 0.03 + 0.3 * v, 0.44, 0.86, 'shirt', { nu: 4, nv: r(5), lift: 0.4 }), coat.patch(-0.055, 0.055, 0.46, 0.84, 'tie', { nu: 1, nv: r(5), lift: 1.1, bias: 4 }),
      ...[-1, 1].map(s => coat.patch(v => s > 0 ? 0.03 + 0.3 * v : -0.2 - 0.44 * v, v => s > 0 ? 0.2 + 0.44 * v : -0.03 - 0.3 * v, 0.44, 0.85, 'lapel', { nu: 2, nv: r(5), lift: 1, bias: 3 })),
      coat.patch(-0.03, 0.03, 0.02, 0.44, 'lapel', { nu: 1, nv: r(4), lift: 0.7 }),
      has(drop, 'badge') ? move(plate(star(3.6, 1.7), 0.9, 'buckle', { bevel: 0.3, fan: true }), { at: [10.6, 25, -12.6], turn: [0.05, -0.3, 0] }) : null,
      loft([sec(41, 7.6, 7, 0.6), sec(44.5, 7, 6.8, 0.2)]).mesh(n, 1, 'shirt'), loft([sec(42, 5.6, 5.6, 0.6), sec(49, 5.4, 5.6, 0)]).mesh(n, 2, 'skin'));
    o.hips = smooth([sec(-7, 8.6, 8, 0, 2.3), sec(0, 14.4, 9.8, 0, 2.5), sec(18, 13.4, 9.4, 0, 2.5)], n + 2, r(4), 'trousers');
    const f = loft([sec(-1.4, 3.8, 4.4, -3.4, 2.4), sec(1.5, 6, 7, -2, 2.4), sec(7, 7.9, 9.2, -0.6, 2.3), sec(14, 8.9, 10.4, 0, 2.2), sec(20, 8.4, 10, 0.4, 2.1), sec(24.4, 5, 6.4, 0.8), sec(25.8, 0.4, 0.5, 0.8)]);
    const hair = loft([sec(5, 8, 7, 3), sec(12, 9.8, 9.4, 2), sec(18, 9.9, 11, 0.6), sec(23.5, 7.6, 9, 0.4), sec(27, 3, 4, 0.6), sec(27.6, 0.3, 0.4, 0.6)]);
    const eyes = [-1, 1].flatMap(s => [move(ball(1.55, 'eyewhite', 8, 5), { at: [s * 3.5, 13.3, -9], scale: [1, 0.72, 0.7] }), move(ball(0.95, 'eye', 7, 4), { at: [s * 3.4, 13.3, -9.8] }), move(block(4.2, 1, 1.2, 'hair', { bevel: 0.3 }), { at: [s * 3.7, 15.6, -9.6], turn: [0, s * -0.25, s * -0.08] })]);
    o.head = join(f.mesh(n + 2, q ? 11 : 6, 'skin'), ...(q ? eyes : []), move(smooth([sec(0, 1.7, 2.1), sec(3, 1.2, 1.5, 0.3), sec(6, 0.7, 0.7, 0.9)], 7, 3, 'skin'), { at: [0, 8, -9.6] }), q ? move(block(4.6, 0.8, 1, 'lip', { bevel: 0.3 }), { at: [0, 5.3, -9.3] }) : null,
      ...[-1, 1].map(s => move(ball(2.2, 'skin', 8, 5), { at: [s * 9, 11.4, 0.6], scale: [0.45, 1.1, 0.8] })),
      has(drop, 'cap') ? join(hair.mesh(n + 2, 4, (u, v) => v < 0.5 && (u < 0.22 || u > 0.78) ? null : v < 0.55 ? 'hair' : null, { caps: false }), smooth([sec(17, 10, 11.6, 0.2), sec(20.4, 10.2, 11.8, 0.2), sec(22, 13.6, 14.6, 0.6), sec(26, 12, 13.2, 1.4), sec(27.4, 0.4, 0.4, 1)], n + 4, 5, 'cap'), smooth([sec(17.4, 10.3, 11.9, 0.2), sec(20, 10.4, 12, 0.2)], n + 4, 1, 'dark', { caps: false }),
        move(surface((u, v) => { const a = (u - 0.5) * 2.1; return [-sin(a) * (10 + v * 5), -v * 2.2, -cos(a) * (11 + v * 6.6)]; }, 8, 2, 'peak', { more: { bias: 2 } }), { at: [0, 18, 0.2] }), move(plate(star(2.6, 1.2), 0.8, 'buckle', { fan: true }), { at: [0, 22.6, -14.4], turn: [0.2, 0, 0] }))
        : hair.mesh(n + 2, 7, (u, v) => v < 0.62 && (u < 0.17 || u > 0.83) ? null : 'hair', { caps: false }));
    limbs(q, o, {
      arm: smooth([sec(5, 3, 3), sec(3.6, 6, 6), sec(-1, 7.6, 7.4), sec(-8, 7, 7), sec(-31, 5.6, 5.8)], n, r(6), 'jacket'),
      fore: join(smooth([sec(3, 5.2, 5.2), sec(-4, 6, 6), sec(-23, 5.2, 5.2), sec(-24.6, 5.3, 5.3)], n, r(5), 'jacket'), loft([sec(-23, 4.6, 4.6), sec(-26, 4.5, 4.5)]).mesh(n, 1, 'shirt'), loft([sec(-24, 3.4, 3.4), sec(-29, 3.4, 3.2)]).mesh(n, 1, 'skin')),
      hand: fist(q ? 10 : 6, 'skin', 0.86),
      leg: smooth([sec(6, 6.5, 7), sec(0, 9.4, 9.6), sec(-10, 9.2, 9.6), sec(-30, 7.6, 7.8), sec(-47, 6.9, 7)], n, r(6), 'trousers'),
      shin: smooth([sec(4, 6.6, 6.8), sec(-6, 7, 7.2), sec(-30, 6.6, 7), sec(-42, 7, 7.6)], n, r(5), 'trousers'),
      foot: join(move(smooth([sec(0, 5.4, 5, 0.6, 2.4), sec(-9, 5.8, 4.6, 1, 2.6), sec(-18, 5.2, 3.4, 2, 2.6), sec(-23, 3, 2, 2.8, 2.4)], q ? 12 : 7, r(4), 'shoe'), { turn: [PI / 2, 0, 0], at: [0, -2.2, 6] }), move(block(11.4, 2, 27, 'dark', { bevel: 0.8 }), { at: [0, -7.4, -4] }))
    });
    return o;
  }
  const star = (R, r, n = 5) => Array.from({ length: n * 2 }, (_, i) => { const a = PI / 2 + i * PI / n, l = i % 2 ? r : R; return [cos(a) * l, sin(a) * l]; });

  const four = [[0.12, 0.12], [0.88, 0.12], [0.88, 0.88], [0.12, 0.88]];
  function mechaBody(q, drop) {
    const { panel, rivets, vent, inlay, all } = details, o = {}, d = q ? f => f : () => undefined, B = (w, h, z, m, b, sides) => block(w, h, z, m, { bevel: b, sides: sides || {} });
    const side = f => ({ front: { m: 'suit', d: d(f) }, left: { m: 'suit', d: d(f) }, right: { m: 'suit', d: d(f) }, back: { m: 'suit', d: d(panel()) } });
    const drum = (r, l, m = 'dark') => move(lathe([[0, 0], [r * 0.86, 0], [r, r * 0.14], [r, l - r * 0.14], [r * 0.86, l], [0, l]], q ? 14 : 8, m), { at: [l / 2, 0, 0], turn: [0, 0, PI / 2] });
    const taper = (M, a, h) => warp(M, (x, y, z) => { const k = lerp(a, 1, clamp(y / h, 0, 1)); return [x * k, y, z * lerp(k, 1, 0.5)]; });
    const wing = (s, m) => move(plate([[0, 0], [4, 0], [21, 17], [15, 18.5], [0, 7]].map(([x, y]) => [x * s, y]), 3, m, { bevel: 0.8 }), { at: [0, 21, -13.5], turn: [-0.18, 0, 0] });
    o.chest = join(taper(B(54, 41, 27, 'suit', 3.4, side(all(panel({ inset: 0.05, v: [0.5] }), rivets(four)))), 0.72, 26),
      move(plate([[-23, 0], [-13, -13], [13, -13], [23, 0], [23, 13], [15, 17], [-15, 17], [-23, 13]].reverse(), 5, 'plate', { bevel: 1.8, d: d(panel({ inset: 0, u: [0.5] })) }), { at: [0, 21, -17.4], turn: [-0.05, 0, 0] }),
      move(plate([[0, 10], [9, 0], [0, -10], [-9, 0]], 5, 'accent', { bevel: 2.4 }), { at: [0, 23, -20.6] }),
      ...[-1, 1].map(s => move(plate([[0, 0], [11, 0], [9, 7], [0, 7]].map(([x, y]) => [x * s, y]), 3, 'trim', { bevel: 0.9 }), { at: [s * 11, 28.5, -19.4] })),
      ...[-1, 1].map(s => move(B(13, 8, 4, 'dark', 0.8, { front: { m: 'dark', d: d(vent(0.1, 0.1, 0.9, 0.9, 4)) } }), { at: [s * 15, 6, -13.4] })),
      move(B(22, 7, 18, 'dark', 1.6), { at: [0, 39.4, 0] }), move(drum(6, 72), { at: [0, 40, 0] }),
      has(drop, 'pack') ? join(move(B(36, 30, 12, 'plate', 2.6, { back: { m: 'plate', d: d(all(panel({ inset: 0.08, u: [0.5] }), rivets(four))) } }), { at: [0, 8, 18] }), ...[-1, 1].map(s => move(lathe([[5, -12], [6.4, -10], [4.6, 0], [6, 2], [6, 12], [0, 13]], q ? 14 : 8, 'dark'), { at: [s * 11, 12, 27] }))) : null);
    o.hips = join(move(B(33, 15, 22, 'dark', 2.6, { front: { m: 'dark', d: d(panel({ inset: 0.1, v: [0.5] })) } }), { at: [0, 3, 0] }), move(B(12, 19, 25, 'suit', 2.2, side(panel({ inset: 0.14 }))), { at: [0, -6, 0] }), move(B(38, 5, 25, 'trim', 1.6), { at: [0, 13, 0] }),
      ...[-1, 1].map(s => move(plate([[-8, 0], [8, 0], [7, -19], [-5, -16]].map(([x, y]) => [x * s, y]), 3, 'plate', { bevel: 1, d: d(panel({ inset: 0.12 })) }), { at: [s * 13.4, 12, -13.6], turn: [-0.14, 0, 0] })),
      ...[-1, 1].map(s => move(B(4, 20, 17, 'plate', 1.3, { [s > 0 ? 'right' : 'left']: { m: 'plate', d: d(panel({ inset: 0.14 })) } }), { at: [s * 21, -6, 0], turn: [0, 0, s * 0.12] })));
    o.head = join(B(21, 23, 21, 'suit', 3.6, { left: { m: 'suit', d: d(panel({ inset: 0.14 })) }, right: { m: 'suit', d: d(panel({ inset: 0.14 })) } }),
      move(plate([[-6.4, 0], [6.4, 0], [8, 8], [7.4, 13], [-7.4, 13], [-8, 8]], 3, 'face', { bevel: 1, d: d((c, at, i) => { groove(c, at, 0.5, 0.02, 0.5, 0.4, max(0.8, i.px * 0.03)); groove(c, at, 0.3, 0.12, 0.7, 0.12, max(0.8, i.px * 0.03)); groove(c, at, 0.34, 0.24, 0.66, 0.24, max(0.8, i.px * 0.03)); }) }), { at: [0, 1.2, -12.4] }),
      move(B(18, 5.6, 3, 'visor', 0.8), { at: [0, 13, -11.4] }), ...[-1, 1].map(s => move(plate([[0.8, 0.4], [7.4, 1.6], [7.8, 4.4], [1, 3.4]].map(([x, y]) => [x * s, y]), 1, 'eyes', {}), { at: [0, 13.3, -13.6] })),
      move(B(23, 3.4, 10, 'suit', 1.2), { at: [0, 18.6, -8.4], turn: [0.12, 0, 0] }), has(drop, 'crest') ? join(wing(1, 'trim'), wing(-1, 'trim'), move(plate([[0, 9], [4, 2], [0, -4], [-4, 2]], 3, 'accent', { bevel: 1 }), { at: [0, 21.6, -14.6] })) : null,
      ...[-1, 1].map(s => join(move(lathe([[5, 0], [5, 2.4], [3, 4], [0, 4]], q ? 12 : 7, 'dark'), { at: [s * 10.4, 11, 1], turn: [0, 0, s * -PI / 2] }), move(B(2.6, 18, 4, 'trim', 0.9), { at: [s * 13.4, 11, 2] }))));
    const pad = join(move(B(26, 21, 28, 'trim', 4, { right: { m: 'trim', d: d(all(panel({ inset: 0.14 }), rivets(four))) }, front: { m: 'trim', d: d(panel({ inset: 0.14 })) }, back: { m: 'trim', d: d(panel({ inset: 0.14 })) }, top: { m: 'trim', d: d(rivets(four)) } }), { at: [2, -13, 0], turn: [0, 0, 0.1] }), move(B(29, 5, 31, 'plate', 1.6), { at: [2.6, -15.6, 0], turn: [0, 0, 0.1] }), move(B(9, 3.4, 17, 'accent', 1), { at: [2, 8, 0], turn: [0, 0, 0.1] }));
    o.padL = pad; o.padR = mirror(pad);
    limbs(q, o, {
      arm: join(move(B(14, 24, 15, 'suit', 2.4, side(panel({ inset: 0.14 }))), { at: [0, -26, 0] }), move(drum(6.4, 17), { at: [0, -32, 0] }), smooth([sec(4, 7, 7), sec(-12, 6, 6)], q ? 12 : 7, 2, 'dark')),
      fore: join(move(B(19, 25, 20, 'suit', 3, { ...side(all(panel({ inset: 0.12 }), rivets(four))), front: { m: 'suit', d: d(all(panel({ inset: 0.1 }), vent(0.28, 0.24, 0.72, 0.66, 4))) } }), { at: [0, -28.6, 0] }), move(B(21, 5, 22, 'trim', 1.6), { at: [0, -29.6, 0] }),
        move(plate([[-6, 0], [6, 0], [4, 22], [-3, 26]], 3, 'plate', { bevel: 1 }), { at: [12, -25, 0], turn: [0, -PI / 2, 0] })),
      hand: join(move(B(11, 7, 9, 'dark', 1.6), { at: [0, -8, 0] }), ...[0, 1, 2, 3].map(i => join(move(B(2.6, 5, 5, 'plate', 0.8), { at: [-4.4 + i * 2.95, -12.6, -2.4] }), move(B(2.5, 3.4, 5.4, 'dark', 0.8), { at: [-4.4 + i * 2.95, -14.4, 1.6] }))), move(B(3.2, 6, 3.6, 'plate', 0.9), { at: [-6.4, -9.6, -3.6], turn: [0.3, 0, 0.4] })),
      leg: join(move(B(18, 34, 19, 'suit', 3, side(panel({ inset: 0.1, v: [0.66] }))), { at: [0, -40, 0] }), smooth([sec(5, 7.4, 7.4), sec(-9, 6.6, 6.6)], q ? 12 : 7, 2, 'dark'), move(drum(7.6, 20), { at: [0, -46, 0] }), move(B(20, 5, 21, 'trim', 1.4), { at: [0, -40, 0] })),
      shin: join(move(warp(B(24, 37, 26, 'suit', 3.4, { ...side(all(panel({ inset: 0.1 }), rivets(four))), back: { m: 'suit', d: d(vent(0.24, 0.4, 0.76, 0.8, 5)) } }), (x, y, z) => { const k = lerp(1, 0.78, clamp(y / 37, 0, 1)); return [x * k, y, z * k]; }), { at: [0, -42, 0.6] }),
        move(plate([[-9.4, 4], [-6, 12], [6, 12], [9.4, 4], [6, -11], [-6, -11]].reverse(), 5, 'trim', { bevel: 1.9, d: d(panel({ inset: 0.16 })) }), { at: [0, -3, -14], turn: [0.06, 0, 0] }), move(plate([[-5.6, 9], [5.6, 9], [7.6, -10], [-7.6, -10]], 3, 'plate', { bevel: 1, d: d(vent(0.3, 0.14, 0.7, 0.6, 4)) }), { at: [0, -28, -14.6], turn: [-0.05, 0, 0] })),
      foot: join(move(warp(B(23, 11, 34, 'dark', 2.8, { front: { m: 'dark', d: d(panel({ inset: 0.12, u: [0.5] })) } }), (x, y, z) => [x, y * (z < 0 ? lerp(1, 0.62, clamp(-z / 17, 0, 1)) : 1), z]), { at: [0, -5, -5] }), move(warp(B(24.4, 7.4, 11, 'trim', 2.2), (x, y, z) => [x, y * (z < 0 ? 0.8 : 1), z]), { at: [0, -4.6, -18] }), move(B(17, 9, 18, 'suit', 2.4), { at: [0, 1, 1] }))
    });
    return o;
  }
  function bruteBody(q, drop) {
    const n = q ? 16 : 9, k = q ? 1 : 0.5, r = x => max(2, ceil(x * k)), o = {}, rough = (s, a) => q && ((u, v) => a * (noise(floor(u * 9.999) * 3.1 + floor(v * 7.999) * 7.7 + s) - 0.5) * sin(v * PI));
    const spike = (at, rx, rz, l = 13, w = 4.4) => move(tube([[0, 0, 0], [0, l * 0.5, 0], [0, l, l * 0.16]], u => w * (1 - u) + 0.15, q ? 8 : 5, 'horn'), { at, turn: [rx, 0, rz] });
    const torso = loft([sec(-6, 23, 19, 0, 2.4), sec(8, 26, 22, -2, 2.4), sec(24, 34, 24, 0, 2.5), sec(38, 38, 23, 2, 2.5), sec(49, 27, 17, 2, 2.2), sec(56, 11, 10, -4, 2)]);
    o.chest = join(torso.mesh(n + 4, r(11), 'suit', { bump: rough(3, 2.6) }), ...[0, 1, 2, 3].map(i => torso.patch(-0.62 + i * 0.04, 0.62 - i * 0.04, 0.08 + i * 0.155, 0.215 + i * 0.155, 'belly', { nu: 5, nv: 2, lift: 1.7, bias: 3 })),
      has(drop, 'spikes') ? join(...[0, 1, 2, 3].map(i => spike([0, 6 + i * 13, 20 + (i > 1 ? 3 : 0)], 1.15 - i * 0.12, 0, 15 + i * 2, 5)), ...[-1, 1].flatMap(s => [spike([s * 32, 45, 4], 0.2, s * -0.7, 19, 6), spike([s * 24, 50, 8], 0.4, s * -0.4, 15, 5)])) : null);
    o.hips = smooth([sec(-8, 14, 13, 0, 2.3), sec(0, 23, 18, 0, 2.4), sec(14, 24, 19, 0, 2.4), sec(20, 22, 18, 0, 2.4)], n + 2, r(5), 'suit', { bump: rough(9, 2) });
    const sk = loft([sec(-4, 12, 14, -3, 2.2), sec(4, 17, 19, -4, 2.2), sec(12, 18.6, 18.6, -1, 2.2), sec(20, 15, 15.6, 1, 2.1), sec(26, 7, 8, 2), sec(28, 0.6, 0.6, 2)]);
    const horn = s => tube([[s * 13, 19, 2], [s * 23, 23, 0], [s * 30, 32, -3], [s * 30, 44, -8], [s * 24, 53, -12]], u => 5.6 * (1 - u) + 0.3, q ? 10 : 6, 'horn');
    o.head = join(sk.mesh(n + 2, r(9), 'suit', { bump: rough(21, 1.6) }), has(drop, 'horns') ? join(horn(1), horn(-1)) : null,
      move(smooth([sec(0, 13, 9, 0, 2.6), sec(5, 14.6, 10.4, 0, 2.6), sec(9, 11, 8, 1, 2.4)], n, 3, 'dark'), { at: [0, -4, -17] }), move(smooth([sec(0, 13.6, 10, 0, 2.6), sec(6, 13, 9, 0.4, 2.6), sec(11, 8, 5, 2, 2.4)], n, 3, 'suit'), { at: [0, 3.4, -17.6] }),
      ...[-2.5, -1.5, -0.5, 0.5, 1.5, 2.5].map((i, j) => move(tube([[0, 0, 0], [0, -5.4, 0]], u => (abs(i) === 1.5 ? 2 : 1.5) * (1 - u) + 0.1, 5, 'tooth'), { at: [i * 3.7, 5, -26.4 + abs(i) * 0.9], scale: [1, abs(i) === 1.5 ? 1.5 : 1, 1] })),
      ...[-1, 1].flatMap(s => [move(ball(3.4, 'eyes', 9, 5), { at: [s * 8, 14, -19.6], scale: [1.15, 0.6, 0.6], turn: [0, 0, s * 0.3] }), move(block(13, 4, 7, 'suit', { bevel: 1.5 }), { at: [s * 8, 15.4, -18.6], turn: [0.25, s * -0.2, s * 0.32] })]));
    limbs(q, o, {
      arm: smooth([sec(9, 5, 5), sec(5, 12, 12), sec(-4, 14.6, 14), sec(-16, 11.6, 11.6), sec(-38, 9, 9)], n, r(7), 'suit', { bump: rough(31, 1.6) }),
      fore: join(smooth([sec(3, 8.4, 8.4), sec(-8, 11.6, 11.4), sec(-22, 10, 10), sec(-35, 7.4, 7.4)], n, r(7), 'suit', { bump: rough(41, 1.6) }), has(drop, 'spikes') ? join(...[0, 1, 2].map(i => spike([9.6, -6 - i * 8, 3], 0.2, -1.9, 10 - i, 3.4))) : null),
      hand: join(smooth([sec(3, 7, 6), sec(-5, 9.6, 7.4), sec(-12, 8.4, 6.6)], n, 3, 'suit'), ...[-1.5, -0.5, 0.5, 1.5].map(i => move(tube([[0, 0, 0], [0, -7, -1], [0, -14, -6]], u => 2.8 * (1 - u) + 0.15, 6, 'horn'), { at: [i * 4.6, -11, -1] })), move(tube([[0, 0, 0], [-4, -5, -2], [-5, -11, -5]], u => 2.6 * (1 - u) + 0.15, 6, 'horn'), { at: [-7, -4, -3] })),
      leg: smooth([sec(8, 9, 10), sec(0, 15.6, 16), sec(-14, 15, 15.6), sec(-32, 11, 11.6), sec(-40, 10.6, 11)], n, r(7), 'suit', { bump: rough(51, 1.8) }),
      shin: smooth([sec(4, 9.6, 10), sec(-4, 11.4, 12, -1), sec(-14, 11.6, 12.4, 1.4), sec(-28, 8.4, 9, 1), sec(-39, 10.4, 11, 0)], n, r(7), 'suit', { bump: rough(61, 1.6) }),
      foot: join(move(smooth([sec(0, 10, 7.4, 0, 2.6), sec(-14, 12, 6.4, 1.4, 2.8), sec(-24, 11, 4, 3.4, 2.8)], n, r(4), 'suit'), { turn: [PI / 2, 0, 0], at: [0, -1, 9] }), ...[-1, 0, 1].map(i => move(tube([[0, 0, 0], [0, -1, -6], [0, -4.6, -11]], u => 3.4 * (1 - u) + 0.15, 6, 'horn'), { at: [i * 7, -3, -14] })))
    });
    return o;
  }
  const BODIES = { ranger: rangerBody, person: personBody, mecha: mechaBody, brute: bruteBody };
  const LOOKS = {
    ranger: { suit: '#d23a2e', trim: '#f4f1ea', dark: '#1c1d24', accent: '#f2c230', visor: '#121828', glove: null, boot: null, mouth: '#c9ced8', buckle: '#e0b445' },
    person: { skin: '#e0ab86', hair: '#2a1c14', jacket: '#2b3a5c', lapel: null, shirt: '#eef0f2', tie: '#16181f', trousers: '#232a3a', shoe: '#15161a', dark: '#101116', cap: '#24314f', peak: '#0e1016', buckle: '#e0b445', eye: '#1c1410', eyewhite: '#f6f2ea', lip: '#a8655a', suit: '#2b3a5c' },
    mecha: { suit: '#e8e3d8', trim: '#d23a2e', plate: null, dark: '#3a3f4c', accent: '#3a8fe0', visor: '#151b2a', eye: '#7ff4ff', eyes: null, face: '#c4cad4' },
    brute: { suit: '#5b3d7a', trim: '#e0d6c2', belly: null, dark: '#2a1f33', accent: '#b23aff', horn: '#ead9b0', tooth: '#f6eed8', eye: '#ffd23a', eyes: null }
  };
  const FINISH = {
    ranger: { suit: 'paint', trim: 'paint', glove: 'paint', boot: 'paint', dark: 'plastic', accent: 'metal', buckle: 'metal', mouth: 'metal', visor: 'visor' },
    person: { skin: 'skin', hair: 'plastic', jacket: 'cloth', lapel: 'cloth', shirt: 'cloth', tie: 'cloth', trousers: 'cloth', shoe: 'paint', dark: 'plastic', cap: 'cloth', peak: 'paint', buckle: 'metal', eye: 'paint', eyewhite: 'paint', lip: 'skin', suit: 'cloth' },
    mecha: { suit: 'armour', trim: 'armour', plate: 'metal', dark: 'metal', accent: 'paint', visor: 'visor', eyes: 'glow', face: 'metal' },
    brute: { suit: 'hide', trim: 'plastic', belly: 'plastic', dark: 'hide', accent: 'plastic', horn: 'paint', tooth: 'paint', eyes: 'glow' }
  };
  const finish = {
    ...mats, visor: col => mat(col, { spec: 1.3, gloss: 70, metal: 0.5, rim: 0.5 }), armour: col => mat(col, { spec: 0.6, gloss: 34, metal: 0.18, rim: 0.3 }),
    skin: col => mat(col, { spec: 0.1, gloss: 10, wrap: 0.4, rim: 0.2 }), hide: col => mat(col, { spec: 0.32, gloss: 14, wrap: 0.2, rim: 0.4 })
  };
  function dress(kind, look) {
    const l = { ...LOOKS[kind], ...look }, o = {};
    if (kind === 'ranger') { l.glove ||= l.trim; l.boot ||= l.trim; }
    if (kind === 'person') l.lapel ||= typeof l.jacket === 'string' ? deep(l.jacket, 0.22) : l.jacket;
    if (kind === 'mecha') { l.plate ||= typeof l.suit === 'string' ? deep(l.suit, 0.28) : l.suit; l.eyes ||= l.eye; }
    if (kind === 'brute') { l.belly ||= typeof l.suit === 'string' ? light(l.suit, 0.38) : l.suit; l.eyes ||= l.eye; }
    for (const k in l) if (typeof l[k] === 'string') o[k] = finish[(FINISH[kind] || {})[k] || 'plastic'](l[k]); else if (l[k] && l[k].c) o[k] = l[k];
    return o;
  }
  function figure(kind = 'ranger', opts = {}) {
    const bones = kind === 'person' ? 'ranger' : kind, base = rig.figure(bones, { tall: opts.tall, build: opts.build, look: opts.look }), make = BODIES[kind] || rangerBody;
    const look = { ...LOOKS[kind], ...opts.look }, ty = opts.tall || 1, bx = opts.build || 1, sets = [], wear = new Map();
    const set = q => {
      if (!sets[q]) {
        const o = make(q, opts.drop);
        for (const b in opts.add || {}) o[b] = join(o[b] || { V: [], F: [] }, opts.add[b]);
        if (ty !== 1 || bx !== 1) for (const b in o) o[b] = move(o[b], { scale: b.startsWith('foot') ? [bx, bx, ty] : [bx, ty, bx] });
        sets[q] = o;
      }
      return sets[q];
    };
    const clothes = lk => { const key = lk || opts; if (!wear.has(key)) wear.set(key, dress(kind, { ...opts.look, ...lk })); return wear.get(key); };
    let told = false;
    const parts = (place, pose, fine = 1) => { const J = base.solve(place, pose), S = set(fine); return Object.keys(S).filter(b => J[b]).map(b => ({ b, j: J[b], M: S[b], place: { at: J[b].a, R: J[b].WY, scale: J[b].s } })); };
    // draw(c, P, place, pose, t, { L, look, alpha, also }) returns { depth, joints } like the rig's. also(fine) may give more
    // parts() to paint as one body with these (a second pair of arms, something held).
    function draw(c, P, place, pose, t = 0, more = {}) {
      const v = P.view([place.x || 0, (place.y || 0) + 95 * (place.scale || 1), place.z || 0]);
      if (v[2] <= P.near * 2) return null;
      const L = more.L || opts.L || lamps({ sun: { dir: look.light || [-0.5, 0.8, -0.4], power: 0.85 }, amb: 0.42, haze: look.haze });
      const tall = P.f * (place.scale || 1) * 185 / v[2], px = tall * scaleNow(), ps = [...parts(place, pose, px > 170 ? 1 : 0), ...(more.also ? more.also(px > 170 ? 1 : 0) : [])], items = [], joints = {}, wear1 = clothes(more.look), B = beams(L, P.pos);
      for (const p of ps) {
        const a = P.view(p.j.a), z = P.view(p.j.z);
        if (!(p.b in joints) && a[2] > P.near && z[2] > P.near) { joints[p.b] = P.screen(z); joints[p.b + 'Start'] = P.screen(a); }
        try { items.push(...faces(c, P, p.M, p.place, L, { look: wear1, alpha: more.alpha, detail: px > 90, beams: B })); } catch (e) { if (!told) { told = true; root.console?.warn?.('model: skipped a part', p.b, e); } }
      }
      paint(items);
      return { depth: v[2], joints };
    }
    // The shadow it throws; o as shadow().
    const cast = (c, P, place, pose, L, o) => shadow(c, P, parts(place, pose, 0), null, L, o);
    return { kind, look, draw, parts, shadow: cast, solve: base.solve };
  }

  kit.canvas.model = { turn, mat, mats, lamps, shadeAt, block, surface, loft, lathe, ball, tube, plate, star, join, move, mirror, over, warp, texture, drawing, grain,
    details, groove, faces, paint, draw, item, shadow, spill, pin, sheet, tower, figure, fillLit, css, vec: { add, sub, dot, cross, norm, mix: mid3, mul, app } };
})(typeof window !== 'undefined' ? window : globalThis);
