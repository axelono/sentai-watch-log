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
  const { sin, cos, PI, hypot, abs, max, min, floor, ceil, pow, sqrt, atan2, sign, round } = Math;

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
  // The answer lands in LIT, and the lamps are gone through in a plain loop: with an inner function every sum would be a new
  // object, which came to half of all the memory a frame with thousands of faces throws away.
  const LIT = new Float64Array(3);
  function shine(m, n, p, B) { shineIn(m, n[0], n[1], n[2], p[0], p[1], p[2], B); return [LIT[0], LIT[1], LIT[2]]; }
  function shineIn(m, nx, ny, nz, px, py, pz, B) {
    const e = B.eye, A = m.c, sky = B.sky, gr = B.gr;
    let vx = e[0] - px, vy = e[1] - py, vz = e[2] - pz;
    const dist = sqrt(vx * vx + vy * vy + vz * vz) || 1; vx /= dist; vy /= dist; vz /= dist;
    let nv = nx * vx + ny * vy + nz * vz;
    if (nv < 0 && m.two) { nx = -nx; ny = -ny; nz = -nz; nv = -nv; }
    const h = 0.5 + 0.5 * ny, w = m.wrap, spec = m.spec, gloss = m.gloss, tight = gloss > 30 ? 0.86 : gloss > 12 ? 0.7 : 0;
    let dr = (gr[0] + (sky[0] - gr[0]) * h) * B.amb, dg = (gr[1] + (sky[1] - gr[1]) * h) * B.amb, db = (gr[2] + (sky[2] - gr[2]) * h) * B.amb, sr = 0, sg = 0, sb = 0;
    const s = B.sun, pts = B.pts, count = pts.length;
    for (let i = s ? -1 : 0; i < count; i++) {
      let lx, ly, lz, r, g, b;
      if (i < 0) { lx = s[0]; ly = s[1]; lz = s[2]; r = s[3]; g = s[4]; b = s[5]; } else {
        const q = pts[i]; lx = q.x - px; ly = q.y - py; lz = q.z - pz;
        const l2 = lx * lx + ly * ly + lz * lz, l = sqrt(l2) || 1; lx /= l; ly /= l; lz /= l;
        let k = q.k / (1 + l2 * q.reach);
        if (q.a) { const c = -(lx * q.a[0] + ly * q.a[1] + lz * q.a[2]); if (c <= 0) continue; k *= clamp((q.cone - Math.acos(min(1, c))) * q.edge, 0, 1); }
        if (!(k > 0.004)) continue;
        r = q.r * k; g = q.g * k; b = q.b * k;
      }
      const nd = nx * lx + ny * ly + nz * lz, d = (nd + w) / (1 + w);
      if (d > 0) { dr += r * d; dg += g * d; db += b * d; }
      if (spec > 0 && nd > 0) {
        const hx = lx + vx, hy = ly + vy, hz = lz + vz, q = (nx * hx + ny * hy + nz * hz) / (sqrt(hx * hx + hy * hy + hz * hz) || 1);
        if (q > tight) { const k = pow(q, gloss) * spec; sr += r * k; sg += g * k; sb += b * k; }
      }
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
    LIT[0] = soft(r); LIT[1] = soft(g); LIT[2] = soft(b);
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
    if (alpha >= 1 && seam > 0) { c.lineWidth = max(seam, 0.85 * seam / scaleNow()); c.strokeStyle = style; c.stroke(); } // closes the hairline between neighbours, on a phone's smaller stage too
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
  function pin(c, P, wc, pic, { nu = 4, nv = 4, cols = null, alpha = false, part, soak = 1, steady = false } = {}) {
    const [sx, sy, sw, sh] = part || [0, 0, pic.width, pic.height];
    if (!(sw > 0 && sh > 0)) return;
    const zs = wc.map(p => P.view(p)[2]), bent = min(...zs) > P.near ? max(...zs) / min(...zs) - 1 : 9; // how much it foreshortens
    if (!steady) { nu = clamp(ceil(bent * 12), 1, nu); nv = clamp(ceil(bent * 12), 1, nv); } // steady: as many cells as asked, for a picture that would jump when their number changes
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
  // Kept until the window changes size: asking the page for its size in every mesh can make it lay itself out again.
  let scale0 = 0; root.addEventListener?.('resize', () => { scale0 = 0; });
  const scaleNow = () => scale0 || (scale0 = min(root.innerWidth || 1000, root.innerHeight || 1000) / 1000);
  // faces(c, P, mesh, place, L, o) -> [{ d, draw }]: the faces of a placed mesh that the camera sees, for paint(). place is
  // { at: [x, y, z], turn: [rx, ry, rz] or R (a matrix), scale }. o: { look (materials by name), alpha, seam, detail
  // (false skips detail painters), tint, lean (see leanFaces: for scenes with thousands of faces), only (with lean:
  // what depth.only gave, for the part number `part` of it) }.
  function faces(c, P, M, place = {}, L, o = {}) {
    if (o.lean) return leanFaces(c, P, M, place, L, o);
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
      if (hit === n) { q = idx.map(i => S[i]); const A = space.area(q); if ((A >= 0 && !m.two && !f.bent) || abs(A) < tiny) continue; }
      const cols = idx.map((i, k) => lightAt(i, f.n || f.N[k], m));
      let kk = cols;
      if (!q) { const [vp, kp] = clipLit(idx.map(i => Q[i]), cols, P.near); if (vp.length < 3) continue; q = vp.map(P.screen); if (space.area(q) >= 0 && !m.two && !f.bent) continue; kk = kp; }
      out.push({
        d: hypot(cx, cy, cz) - (f.bias || 0) * s, f, c, box: null,
        draw: (_, see) => { // see: the box of the piece that will show, when there is only a piece
          const a = m.alpha * alpha;
          if (f.tex && n === 4) pin(c, P, idx.map(i => W[i]), f.tex, { nu: f.cut?.[0] || 3, nv: f.cut?.[1] || 3, cols: kk === cols ? cols.map(k => k.map((x, i) => m.c[i] > 0.0001 ? min(1, x / sqrt(m.c[i])) : x)) : null, alpha: f.texAlpha, part: f.uv && f.whole ? [f.uv[0] * f.tex.width, (1 - f.uv[3]) * f.tex.height, (f.uv[2] - f.uv[0]) * f.tex.width, (f.uv[3] - f.uv[1]) * f.tex.height] : null });
          else fillLit(c, q, kk, a, o.seam);
          if (f.d && o.detail !== false && kk === cols && n === 4) {
            const px = max(hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]), hypot(q[2][0] - q[3][0], q[2][1] - q[3][1]));
            if (px > 14) {
              const vc = idx.map(i => Q[i]), mean = [0, 1, 2].map(i => (cols[0][i] + cols[1][i] + cols[2][i] + cols[3][i]) / 4), base = m.c.map(sqrt);
              const lum = clamp((mean[0] + mean[1] + mean[2]) / (base[0] + base[1] + base[2] + 0.05), 0.12, 1.25);
              const pt = (u, v) => P.screen(mid3(mid3(vc[0], vc[1], u), mid3(vc[3], vc[2], u), v)); // a view is a straight map, so corners are enough
              c.save(); c.globalAlpha *= a; f.d(c, pt, { px, lum, see, z: min(vc[0][2], vc[1][2], vc[2][2], vc[3][2]), ink: (col, al = 1) => css(lin(col).map(x => min(1, sqrt(x) * lum)), al) }); c.restore();
            }
          }
        }
      });
    }
    return out;
  }
  // ---- The lean way to draw a mesh, for scenes with thousands of faces (2026-12-23, first used by Gingaman). A season asks
  // for it: faces(…, { lean: { x0, y0, x1, y1, px, fine } }). The box is the part of the stage that will be seen, in stage units
  // (fine: a face narrower than that many units goes without its detail painter; a painter's own `least` comes first);
  // whatever lies wholly outside it is dropped, a whole mesh at a time where it can be. px is canvas pixels per stage unit.
  // Each face is painted once, grown by half a seam, instead of filled and then outlined, and a face only a few pixels
  // wide gets one flat colour, not a gradient. The picture stays as it was but for a shade here and there.
  let room = 0, QT, QX, QY, QZ, KX, KY, KN, KM, KR, KG, KB; const ex = new Float64Array(64), ey = new Float64Array(64), ox = new Float64Array(64), oy = new Float64Array(64), er = new Float64Array(64), eg = new Float64Array(64), eb = new Float64Array(64), inkOf = new Map();
  const ink8 = (r, g, b) => { const k = (r * 255 | 0) << 16 | (g * 255 | 0) << 8 | (b * 255 | 0); let s = inkOf.get(k); if (!s) { if (inkOf.size > 30000) inkOf.clear(); inkOf.set(k, s = 'rgb(' + (k >> 16) + ',' + (k >> 8 & 255) + ',' + (k & 255) + ')'); } return s; };
  // One face, ready to paint: its corners, and one colour or two with the line they run along. The numbers live in one long
  // ring (a frame uses a small part of it), so a face costs one small object; paint it in the frame that made it.
  const RING = 1 << 18, ring = new Float64Array(RING + 140); let ringAt = 0;
  // What a face's detail painter needs, kept with its chip (scenes that ask for `fine`), so the face under it is shaded like all others.
  class Detail {
    constructor(d, idx, f, px, lum, a) { this.d = d; this.f = f; this.px = px; this.lum = lum; this.a = a; this.v = idx.map(j => [QX[j], QY[j], QZ[j]]); this.ink = null; }
    draw(c, see, piece) { // piece: { n, X, Y, clip }, the outline of the part of the face that shows; a painter with .trims keeps to it itself, or calls clip()
      const { d, f, px, lum, a, v: [p, q, r, s] } = this; if (px <= 14) return; const g = c.globalAlpha;
      const pt = (u, v) => { const w = 1 - u, y = 1 - v, a0 = w * y, a1 = u * y, a2 = u * v, a3 = w * v, z = p[2] * a0 + q[2] * a1 + r[2] * a2 + s[2] * a3; return [f * (p[0] * a0 + q[0] * a1 + r[0] * a2 + s[0] * a3) / z, -f * (p[1] * a0 + q[1] * a1 + r[1] * a2 + s[1] * a3) / z]; };
      if (piece && d.trims) { d(c, pt, { px, lum, see, piece, a, memo: this, z: min(p[2], q[2], r[2], s[2]), ink: (col, al = 1) => css(lin(col).map(x => min(1, sqrt(x) * lum)), al) }); return; } piece?.clip();
      c.save(); c.globalAlpha = g * a; d(c, pt, { px, lum, see, z: min(p[2], q[2], r[2], s[2]), ink: (col, al = 1) => css(lin(col).map(x => min(1, sqrt(x) * lum)), al) }); c.restore();
    }
  }
  class Chip {
    line() { const q = []; for (let i = 0; i < this.n; i++) q.push([ring[this.o + i * 2], ring[this.o + i * 2 + 1]]); return q; }
    constructor(d, c, o, n, ink, far1) { this.d = d; this.c = c; this.o = o; this.n = n; this.ink = ink; this.far = far1; this.s = null; this.det = null; }
    dye() { if (this.s) return this.s; if (this.far === null) return this.ink; const e = this.o + this.n * 2, s = this.c.createLinearGradient(ring[e], ring[e + 1], ring[e + 2], ring[e + 3]); s.addColorStop(0, this.ink); s.addColorStop(1, this.far); return this.s = s; }
    draw() {
      const c = this.c, o = this.o, e = o + this.n * 2, s = this.dye();
      c.beginPath(); c.moveTo(ring[o], ring[o + 1]); for (let i = o + 2; i < e; i += 2) c.lineTo(ring[i], ring[i + 1]); c.fillStyle = s; c.fill(); if (this.det) this.det.draw(c);
    }
  }
  const ballOf = M => M.ball ||= (() => { let a = [Infinity, Infinity, Infinity], b = [-Infinity, -Infinity, -Infinity], r = 0; for (const v of M.V) for (let i = 0; i < 3; i++) { if (v[i] < a[i]) a[i] = v[i]; if (v[i] > b[i]) b[i] = v[i]; } const m = mid3(a, b, 0.5); for (const v of M.V) r = max(r, (v[0] - m[0]) ** 2 + (v[1] - m[1]) ** 2 + (v[2] - m[2]) ** 2); return [...m, sqrt(r)]; })();
  function leanFaces(c, P, M, place, L, o) {
    const at = place.at || [0, 0, 0], R = place.R || (place.turn ? turn(...place.turn) : ONE), s = place.scale || 1, out = [], look = o.look || {}, alpha = o.alpha ?? 1, box = o.lean, nV = M.V.length, only = o.only; let fi = only ? (only.at[o.part || 0]) - 1 : 0;
    if (alpha <= 0 || !nV) return out;
    const { x0, y0, x1, y1, px, grain = 1 } = box, f = P.f, near = P.near, e = P.pos, cy = cos(P.yaw), sy = sin(P.yaw), cp = cos(P.pitch), sp = sin(P.pitch), [r0, r1, r2, r3, r4, r5, r6, r7, r8] = R;
    // Is any of it in the box? Its ball is enough to tell for most of what is out of sight.
    const b = ballOf(M), rad = b[3] * s * hypot(r0, r3, r6) * 1.001; let inside = false;
    { const dx = at[0] + (r0 * b[0] + r1 * b[1] + r2 * b[2]) * s - e[0], dy = at[1] + (r3 * b[0] + r4 * b[1] + r5 * b[2]) * s - e[1], dz = at[2] + (r6 * b[0] + r7 * b[1] + r8 * b[2]) * s - e[2], vx = dx * cy - dz * sy, z1 = dx * sy + dz * cy, vy = dy * cp - z1 * sp, vz = dy * sp + z1 * cp;
      if (vz + rad <= near) return out;
      if (vz - rad > near) { const n1 = f / (vz - rad), n2 = f / (vz + rad), hi = v => max(v * n1, v * n2), lo = v => min(v * n1, v * n2), l = lo(vx - rad), r = hi(vx + rad), t = -hi(vy + rad), d = -lo(vy - rad); if (l > x1 || r < x0 || t > y1 || d < y0) return out; inside = l > x0 && r < x1 && t > y0 && d < y1; } }
    if (nV > room) { room = nV * 2; [QX, QY, QZ, KX, KY, KR, KG, KB] = [0, 0, 0, 0, 0, 0, 0, 0].map(() => new Float64Array(room)); KN = new Array(room).fill(null); KM = new Array(room).fill(null); QT = new Uint8Array(room); }
    const corner = i => {
      const v = M.V[i], x = v[0], y = v[1], z = v[2], dx = at[0] + (r0 * x + r1 * y + r2 * z) * s - e[0], dy = at[1] + (r3 * x + r4 * y + r5 * z) * s - e[1], dz = at[2] + (r6 * x + r7 * y + r8 * z) * s - e[2], z1 = dx * sy + dz * cy, vz = dy * sp + z1 * cp;
      QX[i] = dx * cy - dz * sy; QY[i] = dy * cp - z1 * sp; QZ[i] = vz; KN[i] = null; if (vz > near) { KX[i] = f * QX[i] / vz; KY[i] = -f * QY[i] / vz; }
    };
    if (only) QT.fill(0, 0, nV); else for (let i = 0; i < nV; i++) corner(i); // with faces left out, only the corners that are used
    const B = o.beams || beams(L, e), scale1 = scaleNow(), tiny = 2.4 / (scale1 * scale1 + 0.1), seam = o.seam ?? 1.1, grow = seam > 0 ? max(seam, 0.85 * seam / scale1) / 2 : 0;
    const ax = at[0], ay = at[1], az = at[2], lightAt = (i, n, m) => { // into KR, KG and KB
      if (KN[i] === n && KM[i] === m) return;
      const x = n[0], y = n[1], z = n[2], v = M.V[i], a = v[0], b2 = v[1], d = v[2];
      shineIn(m, r0 * x + r1 * y + r2 * z, r3 * x + r4 * y + r5 * z, r6 * x + r7 * y + r8 * z, ax + (r0 * a + r1 * b2 + r2 * d) * s, ay + (r3 * a + r4 * b2 + r5 * d) * s, az + (r6 * a + r7 * b2 + r8 * d) * s, B);
      KN[i] = n; KM[i] = m; KR[i] = LIT[0]; KG[i] = LIT[1]; KB[i] = LIT[2];
    };
    // A bent face (depth.tree marks them) still shows while either half of it is turned to the eye.
    const turned = n => { for (let i = 1; i < n - 1; i++) if ((ex[i] - ex[0]) * (ey[i + 1] - ey[0]) - (ex[i + 1] - ex[0]) * (ey[i] - ey[0]) < 0) return true; return false; };
    for (const fc of M.F) {
      if (only && !only.f[++fi]) continue;
      if (fc.draw) { out.push(fc); continue; } // another thing standing among the faces keeps its place in the list
      const m = typeof fc.m === 'string' ? look[fc.m] : fc.m; if (!m) continue;
      const idx = fc.v; let n = idx.length; if (n > 60) { for (const q of faces(c, P, { V: M.V, F: [fc] }, place, L, { ...o, lean: null })) { q.f = fc; out.push(q); } continue; }
      if (only) for (let i = 0; i < n; i++) if (!QT[idx[i]]) { QT[idx[i]] = 1; corner(idx[i]); }
      let hit = 0, vx = 0, vy = 0, vz = 0, A = 0;
      for (let i = 0; i < n; i++) { const j = idx[i]; if (QZ[j] > near) hit++; vx += QX[j]; vy += QY[j]; vz += QZ[j]; }
      if (!hit) continue;
      const whole = hit === n, d = sqrt(vx * vx + vy * vy + vz * vz) / n - (fc.bias || 0) * s;
      if (whole) {
        for (let i = 0; i < n; i++) { ex[i] = KX[idx[i]]; ey[i] = KY[idx[i]]; }
        for (let i = 0, j = n - 1; i < n; j = i++) A += ex[j] * ey[i] - ex[i] * ey[j]; A /= 2;
        if ((A >= 0 && !m.two || abs(A) < tiny) && !(fc.bent && turned(n))) continue; // the halves of a bent face can cancel out
      } else {
        const [vp, kp] = clipLit(idx.map(i => [QX[i], QY[i], QZ[i]]), idx.map((i, k) => { lightAt(i, fc.n || fc.N[k], m); return [KR[i], KG[i], KB[i]]; }), near); n = vp.length; if (n < 3) continue;
        for (let i = 0; i < n; i++) { ex[i] = f * vp[i][0] / vp[i][2]; ey[i] = -f * vp[i][1] / vp[i][2]; }
        for (let i = 0, j = n - 1; i < n; j = i++) A += ex[j] * ey[i] - ex[i] * ey[j]; A /= 2; if (A >= 0 && !m.two && !(fc.bent && turned(n))) continue; for (let i = 0; i < n; i++) { er[i] = kp[i][0]; eg[i] = kp[i][1]; eb[i] = kp[i][2]; }
      }
      let l = Infinity, r = -Infinity, t = Infinity, u = -Infinity; for (let i = 0; i < n; i++) { const x = ex[i], y = ey[i]; if (x < l) l = x; if (x > r) r = x; if (y < t) t = y; if (y > u) u = y; }
      if (!inside && (l > x1 || r < x0 || t > y1 || u < y0)) continue;
      const a = m.alpha * alpha, rich = whole && n === 4 && (fc.tex || (fc.d && o.detail !== false && (!box.fine || max(hypot(ex[1] - ex[0], ey[1] - ey[0]), hypot(ex[2] - ex[3], ey[2] - ey[3])) > (fc.d.least || box.fine))));
      if (rich && (!box.fine || fc.tex)) { // a face with a picture or fine detail on it is drawn the usual way
        const one = faces(c, P, { V: idx.map(i => M.V[i]), F: [{ ...fc, v: [0, 1, 2, 3] }] }, place, L, { ...o, beams: B, lean: null }); for (const q of one) { q.f = fc; q.box = [l, t, r, u]; out.push(q); } continue;
      }
      if (o.fill && abs(A) > 1600) { // a key can shade its big faces itself: fill(c, corners, their light, alpha, seam)
        if (whole) for (let i = 0; i < n; i++) lightAt(idx[i], fc.n || fc.N[i], m);
        const q = [], k = []; for (let i = 0; i < n; i++) { const j = idx[i]; q.push([ex[i], ey[i]]); k.push(whole ? [KR[j], KG[j], KB[j]] : [er[i], eg[i], eb[i]]); }
        out.push({ d, draw: () => o.fill(c, q, k, a, seam) }); continue;
      }
      // The light: one colour when the corners agree or the face is only a few pixels wide.
      let lo = 0, hi = 0, kl = Infinity, kh = -Infinity, cr = 0, cg = 0, cb = 0;
      for (let i = 0; i < n; i++) { if (whole) { const j = idx[i]; lightAt(j, fc.n || fc.N[i], m); er[i] = KR[j]; eg[i] = KG[j]; eb[i] = KB[j]; } const w = er[i] * 0.3 + eg[i] * 0.55 + eb[i] * 0.15; if (w < kl) { kl = w; lo = i; } if (w > kh) { kh = w; hi = i; } cr += er[i]; cg += eg[i]; cb += eb[i]; }
      let run = false, g0 = 0, g1 = 0, g2 = 0, g3 = 0; const size = max(r - l, u - t) * px;
      if (kh - kl >= 0.014 && size > 9 * grain && (size > 24 * grain || kh - kl > 0.05)) {
        let mx = 0, my = 0, ml = 0, xx = 0, xy = 0, yy = 0, xl = 0, yl = 0;
        for (let i = 0; i < n; i++) { mx += ex[i] / n; my += ey[i] / n; ml += (er[i] * 0.3 + eg[i] * 0.55 + eb[i] * 0.15) / n; }
        for (let i = 0; i < n; i++) { const x = ex[i] - mx, y = ey[i] - my, w = er[i] * 0.3 + eg[i] * 0.55 + eb[i] * 0.15 - ml; xx += x * x; xy += x * y; yy += y * y; xl += x * w; yl += y * w; }
        const soft = box.fine ? 0.004 * (xx + yy) : 0; xx += soft; yy += soft; const det = xx * yy - xy * xy; let gx, gy; if (det > 1e-3 * (xx + yy) * (xx + yy)) { gx = (xl * yy - yl * xy) / det; gy = (yl * xx - xl * xy) / det; } else { const w = xx + yy || 1; gx = xl / w; gy = yl / w; }
        const len = sqrt(gx * gx + gy * gy); if (len > 1e-9) { gx /= len; gy /= len; let p0 = Infinity, p1 = -Infinity; for (let i = 0; i < n; i++) { const w = (ex[i] - mx) * gx + (ey[i] - my) * gy; if (w < p0) p0 = w; if (w > p1) p1 = w; } if (p1 - p0 >= 0.3) { run = true; g0 = mx + gx * p0; g1 = my + gy * p0; g2 = mx + gx * p1; g3 = my + gy * p1; } }
      }
      // Grown outward by half a seam, which closes the hairline between neighbours in the same stroke.
      if (ringAt > RING) ringAt = 0;
      const o1 = ringAt; ringAt += n * 2 + 4;
      if (a >= 1 && grow > 0) {
        const k = A > 0 ? 1 : -1; let bx = 0, by = 0;
        for (let i = 0; i < n; i++) { const j = i + 1 < n ? i + 1 : 0, dx = ex[j] - ex[i], dy = ey[j] - ey[i], w = sqrt(dx * dx + dy * dy); if (w > 1e-6) { bx = dy / w * k; by = -dx / w * k; ox[i] = bx; oy[i] = by; } else { ox[i] = NaN; } }
        for (let i = 0; i < n; i++) if (ox[i] !== ox[i]) { ox[i] = i ? ox[i - 1] : bx; oy[i] = i ? oy[i - 1] : by; }
        for (let i = 0, j = n - 1; i < n; j = i++) { const w = grow / max(0.5, 1 + ox[i] * ox[j] + oy[i] * oy[j]); ring[o1 + i * 2] = ex[i] + (ox[i] + ox[j]) * w; ring[o1 + i * 2 + 1] = ey[i] + (oy[i] + oy[j]) * w; }
      } else for (let i = 0; i < n; i++) { ring[o1 + i * 2] = ex[i]; ring[o1 + i * 2 + 1] = ey[i]; }
      let ink, far1 = null;
      if (run && box.fine) { // each end takes the colour of the corners near it, so neither jumps when two of them change places
        const dx = g2 - g0, dy = g3 - g1, l2 = dx * dx + dy * dy, C = [0, 0, 0, 0, 0, 0]; let w0 = 0, w1 = 0;
        for (let i = 0; i < n; i++) { const p = ((ex[i] - g0) * dx + (ey[i] - g1) * dy) / l2, a0 = max(0, 1 - 2.5 * p), a1 = max(0, 2.5 * p - 1.5); w0 += a0; w1 += a1; C[0] += er[i] * a0; C[1] += eg[i] * a0; C[2] += eb[i] * a0; C[3] += er[i] * a1; C[4] += eg[i] * a1; C[5] += eb[i] * a1; }
        w0 ||= 1; w1 ||= 1; const e = o1 + n * 2; ring[e] = g0; ring[e + 1] = g1; ring[e + 2] = g2; ring[e + 3] = g3; ink = a >= 1 ? ink8(C[0] / w0, C[1] / w0, C[2] / w0) : css([C[0] / w0, C[1] / w0, C[2] / w0], a); far1 = a >= 1 ? ink8(C[3] / w1, C[4] / w1, C[5] / w1) : css([C[3] / w1, C[4] / w1, C[5] / w1], a);
      } else if (run) { const e = o1 + n * 2; ring[e] = g0; ring[e + 1] = g1; ring[e + 2] = g2; ring[e + 3] = g3; ink = a >= 1 ? ink8(er[lo], eg[lo], eb[lo]) : css([er[lo], eg[lo], eb[lo]], a); far1 = a >= 1 ? ink8(er[hi], eg[hi], eb[hi]) : css([er[hi], eg[hi], eb[hi]], a); } else ink = a >= 1 ? ink8(cr / n, cg / n, cb / n) : css([cr / n, cg / n, cb / n], a);
      const chip = new Chip(d, c, o1, n, ink, far1); chip.f = fc; chip.box = [l, t, r, u]; if (rich) chip.det = new Detail(fc.d, idx, f, max(hypot(ex[1] - ex[0], ey[1] - ey[0]), hypot(ex[2] - ex[3], ey[2] - ey[3])), clamp((cr + cg + cb) / n / (sqrt(m.c[0]) + sqrt(m.c[1]) + sqrt(m.c[2]) + 0.05), 0.12, 1.25), a); out.push(chip);
    }
    return out;
  }
  const paint = items => { items.sort((a, b) => a.d < b.d ? 1 : a.d > b.d ? -1 : 0); for (const i of items) i.draw(); };
  // Draw one placed mesh by itself, far faces first.
  const draw = (c, P, M, place, L, o) => paint(faces(c, P, M, place, L, o));
  // The mesh as one item for a scene's own paint() list, at its middle's distance (bias pulls it nearer).
  function item(c, P, M, place, L, o = {}) { const p = place.at || [0, 0, 0]; return { d: space.depthKey(P, o.from || p) - (o.bias || 0), draw: () => draw(c, P, M, place, L, o) }; }

  // The outline round some points (their convex hull), always wound the same way.
  const outline = pts => {
    const q = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const half = list => { const o = []; for (const p of list) { while (o.length > 1 && (o[o.length - 1][0] - o[o.length - 2][0]) * (p[1] - o[o.length - 2][1]) <= (o[o.length - 1][1] - o[o.length - 2][1]) * (p[0] - o[o.length - 2][0])) o.pop(); o.push(p); } o.pop(); return o; };
    return [...half(q), ...half(q.reverse())];
  };
  // The shadow a placed mesh throws on the floor y = level. It comes from the sun, or from the lamp given as from (a
  // point); size is how wide that light is, which softens the shadow the further it falls. Draw it before the object.
  // M may also be a list of { M, place } (a figure's parts()), which then throw one shadow together. For a cheap one, hull
  // casts each of those as its outline only (right for limbs and heads), and least drops faces under that many pixels.
  function shadow(c, P, M, place = {}, L, { level = 0, a = 0.5, col = '#000000', size = 0.05, from, rays = 4, reach = 2000, hull = false, least = 0.6 } = {}) {
    if (a <= 0) return;
    const tiny = least / (scaleNow() * scaleNow() + 0.1);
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
        if (hull && !S.includes(null)) { const q = outline(S); q.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); continue; }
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

  // ---- Buildings lit by the scene: highrise() (GoGoFive on the new models, 2026-12-21). ----
  // highrise(c, P, s, look, depth): a box like tower()'s, but its walls take their light from lamps(), corner to corner, so
  // a fire, a searchlight or a beacon falls on the side that faces it. Up close its windows are set back into the wall and
  // shift with the camera, with sills, balconies, shopfronts, signs, a parapet, a tank and plant on the roof; from far it is
  // plain lit walls with specks of window light. look: { L (lamps) or B (beams(L, eye), shared by many), col (the wall),
  // lit 0-1, lamp, t, burn(p) 0-1 (how much a window near p is on fire), map 0-1 (solid()'s blueprint), wash [r, g, b]
  // (light added over the whole box), style 0-3 (flats, office bands, concrete fins, curtain wall), detail (0 plain to 1),
  // lean (true for a city of hundreds: walls are painted once instead of filled and outlined, and the windows of a far wall
  // come from a small picture of them, see farWalls; call highrise.bake(lit) before each frame's buildings, or bake(-1) for
  // none) }.
  const wallMats = new Map(), LAMP = '#ffd68c';
  const wallOf = col => { let m = wallMats.get(col); if (!m) wallMats.set(col, m = mat(col, { spec: 0.05, gloss: 8, wrap: 0.22, rim: 0.05 })); return m; };
  const WALLS = [[0, 1, 4], [3, 2, 7], [2, 0, 6], [1, 3, 5]]; // bottom left, bottom right, top left, seen from outside
  const quadsFill = (c, list, style) => { if (!list.length) return; c.beginPath(); for (const q of list) { c.moveTo(q[0][0], q[0][1]); c.lineTo(q[1][0], q[1][1]); c.lineTo(q[2][0], q[2][1]); c.lineTo(q[3][0], q[3][1]); } c.fillStyle = style; c.fill(); };
  const strokesOf = (c, list, col, wd) => { if (!list.length) return; c.beginPath(); for (const [a, b] of list) { c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); } c.strokeStyle = col; c.lineWidth = wd; c.stroke(); };
  let grit;
  const gritPic = () => grit ||= texture(256, 256, (c, w, h) => {
    grain.speckle(c, w, h, 3000, 5, ['#000000', '#000000', '#ffffff'], 0.16, 1.7);
    for (let i = 0; i < 26; i++) { const x = noise(i + 8) * w, y = noise(i + 9) * h * 0.7, l = h * (0.15 + 0.4 * noise(i + 10)); c.fillStyle = fade(c, 0, y, 0, y + l, 'rgba(0,0,0,.2)', 'rgba(0,0,0,0)'); c.fillRect(x, y, 2 + 7 * noise(i + 11), l); }
    for (let i = 0; i <= 8; i++) line(c, [[0, i * h / 8], [w, i * h / 8]], 'rgba(0,0,0,.16)', 1);
  });
  // A lit box standing in the world, for plant, slabs and kerbs: its colour comes from the lamps at the middle of each side.
  function crate(c, P, s, m, B, add3, least = 0.4, lean = false) {
    const V = space.corners(s), e = P.pos, o = [0, 1, 2].map(i => (V[0][i] + V[7][i]) / 2);
    for (const f of [[0, 1, 5, 4], [3, 2, 6, 7], [2, 0, 4, 6], [1, 3, 7, 5], [4, 5, 7, 6], [2, 3, 1, 0]]) {
      const a = V[f[0]], b = V[f[1]], d = V[f[3]], mid = [0, 1, 2].map(i => (V[f[0]][i] + V[f[2]][i]) / 2), n = norm(sub(mid, o));
      if (dot(sub(e, a), norm(cross(sub(d, a), sub(b, a)))) <= 0) continue;
      const q3 = f.map(i => P.view(V[i])), v = space.clipNear(q3, P.near), tint1 = k => add3 ? k.map((x, i) => min(1, x + add3[i])) : k;
      if (v.length < 3) continue;
      const q = v.map(P.screen), A = -space.area(q);
      if (A < least) continue;
      if (A > 500 && q3.every(p => p[2] > P.near)) { const k = f.map(i => tint1(shine(m, n, V[i], B))); if (lean) fillLit(c, grown(q, 0.55), k, 1, 0); else fillLit(c, q, k); } else poly(c, q, css(tint1(shine(m, n, mid, B))));
      if (A > 90) { c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = 0.7; c.beginPath(); for (const p of q) c.lineTo(p[0], p[1]); c.closePath(); c.stroke(); }
    }
  }
  // slab(c, P, corners, m, B, { nu, nv, n, tex, soak }): a flat rectangle of the world (a floor, a wall) in nu by nv cells, each
  // corner lit for itself, so lamps pool on it. corners run bottom left, bottom right, top right, top left as seen; tex is
  // a see-through picture (seams, grime) laid over it.
  function slab(c, P, wc, m, B, { nu = 6, nv = 4, tex, cut = [4, 4], dim, lean } = {}) {
    const one = lean ? (q, k) => fillLit(c, grown(q, 0.55), k, 1, 0) : (q, k) => fillLit(c, q, k);
    const n = norm(cross(sub(wc[3], wc[0]), sub(wc[1], wc[0]))), W = [], K = [], S = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const p = mid3(mid3(wc[0], wc[1], i / nu), mid3(wc[3], wc[2], i / nu), j / nv), v = P.view(p); W.push(v); let k = shine(m, n, p, B); if (dim) { const d = dim(i / nu, j / nv); k = k.map(x => x * d); } K.push(k); S.push(v[2] > P.near ? P.screen(v) : null); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const a = j * (nu + 1) + i, id = [a, a + 1, a + nu + 2, a + nu + 1], live = id.filter(q => S[q]).length;
      if (!live) continue;
      if (live === 4) one(id.map(q => S[q]), id.map(q => K[q])); else { const [vp, kk] = clipLit(id.map(q => W[q]), id.map(q => K[q]), P.near); if (vp.length > 2) one(vp.map(P.screen), kk); }
    }
    if (tex) pin(c, P, wc, tex, { nu: cut[0], nv: cut[1], alpha: true });
  }
  // Where a wall's windows go, as shares of its width and height.
  const wallPlan = (style, H, lu) => { const foot = min(0.3, 27 / H), head = min(0.06, 9 / H), rows = max(1, round((H - 27) / 29)); return { style, foot, head, rows, cols: max(2, round(lu / (style === 3 ? 13 : style === 1 ? 24 : 19))), rh: (1 - foot - head) / rows, gu: [0.24, 0.05, 0.16, 0.07][style], g0: [0.24, 0.3, 0.18, 0.1][style], g1: [0.2, 0.16, 0.14, 0.06][style] }; };
  // farWalls: small pictures of the windows on far walls (2026-12-25). From far a wall is a few hundred corners for windows a
  // few pixels big, and a city shows a thousand walls. Each wall's windows, bands and shopfronts are painted once into a
  // corner of a shared sheet, see-through where the wall is bare, so the wall's own light still shows, and then laid on it
  // as one picture. Four sizes: rows of 5.5 to 16 pixels. highrise() asks for a picture while it paints and uses plain
  // windows until bake() has made it at the start of a later frame (a sheet that changes while in use would be copied each time).
  const farWalls = (() => {
    const SIDE = 2048, SHEETS = 3; let sheets = [], have = new Map(), want = [], x = 1, y = 1, tall1 = 0, lit = -1, soon;
    const lits = new Set(), clear = () => { have.clear(); lits.clear(); want = []; for (const c of sheets) c.clearRect(0, 0, SIDE, SIDE); x = y = 1; tall1 = 0; at = 0; };
    let at = 0;
    const ROW = [5.5, 8, 10.5, 16], MID = [4.4, 6.2, 8, 11.5];
    const paint1 = ({ key, seed, style, H, lu, ia, fine, thin, low, lit }) => {
      const p = wallPlan(style, H, lu), k = ROW[fine] / (p.rh * H), w = Math.ceil(lu * k * (thin ? 0.42 : 1)), h = Math.ceil(H * k * (low ? 0.42 : 1)), ch = MID[fine];
      if (x + w + 2 > SIDE) { x = 1; y += tall1 + 2; tall1 = 0; }
      if (y + h + 2 > SIDE) { if (at + 1 >= SHEETS) return false; at++; x = y = 1; tall1 = 0; }
      if (!sheets[at]) { const cv = document.createElement('canvas'); cv.width = cv.height = SIDE; sheets[at] = cv.getContext('2d'); }
      const c = sheets[at], bins = [[], [], [], [], []], X = u => x + u * w, Y = v => y + (1 - v) * h;
      const put = (list, a, b, v, v2) => list.push([[X(a), Y(v)], [X(b), Y(v)], [X(b), Y(v2)], [X(a), Y(v2)]]);
      for (let r = 0; r < p.rows; r++) for (let j = 0; j < p.cols; j++) { const q = noise(seed + r * 7.3 + j * 13.1 + ia * 5), on = q < lit * (style === 1 ? 0.42 : 0.36) * clamp(0.5 + ch / 24, 0.6, 1); put(bins[on ? 2 + floor(noise(q * 91) * 3) : (r * 0.7 + j * 0.5 + seed) % 5 < 2.2 ? 1 : 0], (j + p.gu) / p.cols, (j + 1 - p.gu) / p.cols, p.foot + p.rh * (r + p.g0), p.foot + p.rh * (r + 1 - p.g1)); }
      quadsFill(c, bins[0], 'rgba(6,9,15,.83)'); quadsFill(c, bins[1], 'rgba(16,19,27,.7)');
      quadsFill(c, bins[2], mixHex(LAMP, '#a8622a', 0.45)); quadsFill(c, bins[3], mixHex(LAMP, '#c8823c', 0.2)); quadsFill(c, bins[4], light(LAMP, 0.35));
      if (style !== 3) strokesOf(c, Array.from({ length: p.rows + 1 }, (_, r) => [[X(0), Y(p.foot + p.rh * r)], [X(1), Y(p.foot + p.rh * r)]]), fine ? 'rgba(0,0,0,.4)' : 'rgba(0,0,0,.26)', max(0.75, ROW[fine] * 0.055) * (low ? 0.5 : 1));
      if (fine > 1) { const bays = max(2, round(lu / 34)), g = [], d = []; for (let j = 0; j < bays; j++) put(noise(seed + j * 5 + ia + 60) < 0.5 && lit > 0 ? g : d, (j + 0.1) / bays, (j + 0.9) / bays, 1.5 / H, p.foot * 0.72); quadsFill(c, d, 'rgba(0,0,0,.75)'); quadsFill(c, g, rgba(mixHex(LAMP, '#ffffff', 0.12), 0.45 + 0.4 * lit)); }
      have.set(key, { cv: c.canvas, x, y, w, h }); x += w + 2; tall1 = max(tall1, h); return true;
    };
    return {
      // Start of a frame: paint what the last one asked for, a few hundred at most. Lights that are still changing get none.
      // next: the lights to come, so that their pictures are made a few at a time before they are needed (now may be -1).
      bake(now, next) {
        this.on = now >= 0; soon = next === now ? undefined : next;
        if (now >= 0 && now !== lit) { if (!lits.has(now)) { this.on = false; if (lits.size > 2) clear(); lits.add(now); } lit = now; }
        if (soon !== undefined) lits.add(soon);
        if (!want.length) return; const list = [...want.filter(q => q.lit === lit && this.on).slice(0, 500), ...want.filter(q => q.lit === soon).slice(0, 60)]; want = [];
        for (const q of list) if (!have.has(q.key) && !paint1(q)) { if (q.lit !== lit) continue; const keep = lit; clear(); lits.add(keep); break; }
      },
      on: false,
      // The windows of wall ia, laid on it in as few pieces as follow its perspective to a pixel, cut between the windows.
      // q: its corners on the screen (bottom left, bottom right, top right, top left); at(u, v): a point of it there.
      lay(c, s, ia, plan, H, lu, q, ch, px, at) {
        if (!this.on && soon === undefined) return false;
        const mid = (a, b, m) => max(abs(a[0] + b[0] - 2 * m[0]), abs(a[1] + b[1] - 2 * m[1])) * px / 2, skew = max(abs(q[0][0] + q[2][0] - q[1][0] - q[3][0]), abs(q[0][1] + q[2][1] - q[1][1] - q[3][1])) * px / 4;
        const nu = max(1, min(plan.cols, Math.ceil(sqrt(mid(q[0], q[1], at(0.5, 0)) / 0.7)))), nv = max(1, min(plan.rows, max(Math.ceil(skew / 0.9 / nu), Math.ceil(sqrt(mid(q[0], q[3], at(0, 0.5)) / 0.7)))));
        if (nu * nv > 9) return false;
        // A wall seen edge on squeezes its picture, and too much of that would make its windows sparkle: such a wall gets a
        // narrower (thin) or lower (low) picture, and one that is almost a line keeps plain windows.
        const fine = ch < 5.3 ? 0 : ch <= 7 ? 1 : ch < 9.3 ? 2 : 3, size = abs(space.area(q)) * px * px / (ROW[fine] / (plan.rh * H)), wide = size / (hypot(q[3][0] - q[0][0], q[3][1] - q[0][1]) * px * lu), high = size / (hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]) * px * H);
        if (wide < 0.17 || high < 0.17) return false;
        const thin = wide < 0.42, low = high < 0.42, wall = s.seed * 64 + ia * 16 + fine * 4 + (thin ? 2 : 0) + (low ? 1 : 0), ask = l => { const key = wall + ':' + l, p = have.get(key); if (!p) want.push({ key, seed: s.seed, style: plan.style, H, lu, ia, fine, thin, low, lit: l }); return p; };
        if (soon !== undefined) ask(soon);
        if (!this.on) return false;
        const p = ask(lit);
        if (!p) return false;
        const U = [0], V = [0]; for (let i = 1; i < nu; i++) U.push(round(i / nu * plan.cols) / plan.cols); for (let i = 1; i < nv; i++) V.push(plan.foot + plan.rh * round((i / nv - plan.foot) / plan.rh)); U.push(1); V.push(1);
        const one = nu * nv === 1;
        for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
          const u = U[i], u2 = U[i + 1], v = V[j], v2 = V[j + 1]; if (u2 <= u || v2 <= v) continue;
          const [a, b, d, e] = one ? q : [at(u, v), at(u2, v), at(u2, v2), at(u, v2)], w = p.w * (u2 - u), h = p.h * (v2 - v), ax = (b[0] - a[0] + d[0] - e[0]) / 2, ay = (b[1] - a[1] + d[1] - e[1]) / 2, bx = (a[0] - e[0] + b[0] - d[0]) / 2, by = (a[1] - e[1] + b[1] - d[1]) / 2;
          c.save(); c.transform(ax / w, ay / w, bx / h, by / h, (a[0] + b[0] + d[0] + e[0]) / 4 - (ax + bx) / 2, (a[1] + b[1] + d[1] + e[1]) / 4 - (ay + by) / 2);
          c.drawImage(p.cv, p.x + p.w * u, p.y + p.h * (1 - v2), w, h, 0, 0, w, h); c.restore();
        }
        return true;
      }
    };
  })();
  // An outline moved outward by g, to paint a face once where fillLit() would fill it and then outline it.
  const grown = (q, g) => { const n = q.length, k = space.area(q) > 0 ? 1 : -1, o = q.map((a, i) => { const b = q[(i + 1) % n], w = hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / w * k, (a[0] - b[0]) / w * k]; }); return q.map((p, i) => { const a = o[i], b = o[(i + n - 1) % n], w = g / max(0.5, 1 + a[0] * b[0] + a[1] * b[1]); return [p[0] + (a[0] + b[0]) * w, p[1] + (a[1] + b[1]) * w]; }); };
  function highrise(c, P, s, look = {}, depth = 0) {
    const B = look.B || beams(look.L || lamps(), P.pos), m = wallOf(look.col || '#5b6780'), y0 = s.y0 || 0, H = s.y1 - y0, V = space.corners(s), eye = P.pos, px = scaleNow(), F = P.f, near = P.near + 1.5;
    const map = look.map || 0, lit = (look.lit || 0) * (1 - map), lampC = look.lamp || LAMP, lean = !!look.lean, seam = max(0.55, 0.47 / px), one = lean ? (q, k) => fillLit(c, grown(q, seam), k, 1, 0) : (q, k) => fillLit(c, q, k), rough = look.detail ?? 1, style = look.style ?? floor(noise(s.seed + 3) * 4), wash = look.wash;
    const burn = look.burn, shadeOf = (mm, n, p) => { const k = shine(mm, n, p, B); return wash ? [min(1, k[0] + wash[0] * mm.c[0] ** 0.5), min(1, k[1] + wash[1] * mm.c[1] ** 0.5), min(1, k[2] + wash[2] * mm.c[2] ** 0.5)] : k; };
    const scr = v => [F * v[0] / v[2], -F * v[1] / v[2]];
    for (const [ia, ib, id] of WALLS) {
      const A = V[ia], U = sub(V[ib], A), W = sub(V[id], A), n = norm(cross(W, U)), E = sub(eye, A), D = dot(E, n);
      if (D <= 0) continue;
      const lu = hypot(...U), lw = hypot(...W), ue = dot(E, U) / (lu * lu), ve = dot(E, W) / (lw * lw);
      const va = P.view(A), vb = P.view(V[ib]), vd = P.view(V[id]), vn = sub(P.view(add(A, n)), va), vu = sub(vb, va), vw = sub(vd, va);
      const view = (u, v, o = 0) => [va[0] + vu[0] * u + vw[0] * v + vn[0] * o, va[1] + vu[1] * u + vw[1] * v + vn[1] * o, va[2] + vu[2] * u + vw[2] * v + vn[2] * o];
      const at = (u, v, o = 0) => scr(view(u, v, o)), pt = (u, v, o = 0) => [A[0] + U[0] * u + W[0] * v + n[0] * o, A[1] + U[1] * u + W[1] * v + n[1] * o, A[2] + U[2] * u + W[2] * v + n[2] * o];
      // the part of the wall in front of the camera
      let u0 = 0, u1 = 1;
      for (const v of [0, 1]) { const z0 = va[2] + vw[2] * v, dz = vu[2]; if (abs(dz) < 1e-6) { if (z0 <= near) u1 = -1; } else { const q = (near - z0) / dz; if (dz > 0) u0 = max(u0, q); else u1 = min(u1, q); } }
      if (u1 - u0 < 1e-3) continue;
      const q4 = [at(u0, 0), at(u1, 0), at(u1, 1), at(u0, 1)];
      if (-space.area(q4) < 3) continue;
      const tall = max(abs(q4[3][1] - q4[0][1]), abs(q4[2][1] - q4[1][1])) * px, across = abs(q4[1][0] - q4[0][0]) * px, plan = wallPlan(style, H, lu), { foot, head, rows, cols, rh, gu, g0, g1 } = plan, ch = tall / H * (rh * H), far = lean && ch < 9, close = tall > 130 && across > 24 && rough > 0 && !far;
      const ao = v => lerp(0.42, 1, min(1, (v * H + 6) / 90));
      const light3 = (u, v) => { const k = shadeOf(m, n, pt(u, v)), a = ao(v); return [k[0] * a, k[1] * a, k[2] * a]; };
      if (map > 0) { c.save(); c.globalAlpha *= 1 - map * 0.9; }
      const nu = close ? clamp(ceil(across / 90), 1, 4) : 1, nv = tall > 60 ? clamp(ceil(tall / 90), 2, 6) : 1, grid = [];
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) grid.push(light3(lerp(u0, u1, i / nu), j / nv));
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = lerp(u0, u1, i / nu), b = lerp(u0, u1, (i + 1) / nu), k = j * (nu + 1) + i; one([at(a, j / nv), at(b, j / nv), at(b, (j + 1) / nv), at(a, (j + 1) / nv)], [grid[k], grid[k + 1], grid[k + nu + 2], grid[k + nu + 1]]); }
      if (map > 0) c.restore();
      if (close && across > 90) pin(c, P, [pt(u0, 0), pt(u1, 0), pt(u1, 1), pt(u0, 1)], gritPic(), { nu: lean ? 2 : 3, nv: lean ? 2 : 4, alpha: true });
      if (map > 0.6 || tall < 13) continue;
      const mean = grid.reduce((a, k) => [a[0] + k[0] / grid.length, a[1] + k[1] / grid.length, a[2] + k[2] / grid.length], [0, 0, 0]), tone = (k, a = 1) => css(mean.map(x => clamp(x * k, 0, 1)), a), lum = mean[0] * 0.3 + mean[1] * 0.55 + mean[2] * 0.15;
      if (ch < 3.4) { // far: only the lit windows, as specks
        const sp = [], stepR = ch < 1.7 ? 2 : 1;
        for (let r = 0; r < rows; r += stepR) for (let j = 0; j < cols; j++) if (noise(s.seed + r * 7.3 + j * 13.1 + ia * 5) < lit * 0.2) { const a = (j + 0.25) / cols, b = (j + 0.75) / cols; if (a < u0 || b > u1) continue; const y = foot + rh * (r + 0.3), y2 = foot + rh * (r + 0.3 + 0.5 * stepR); sp.push([at(a, y), at(b, y), at(b, y2), at(a, y2)]); }
        quadsFill(c, sp, rgba(lampC, 0.46)); continue;
      }
      const pic = lean && !close && ch < 14 && !burn && u0 === 0 && u1 === 1 && farWalls.lay(c, s, ia, plan, H, lu, q4, ch, px, at);
      const deep3 = close ? 3.4 : 0, kd = D / (D + deep3), inU = u => ue + (u - ue) * kd, inV = v => ve + (v - ve) * kd;
      const holes = [], sills = [], bars = [], bins = [[], [], [], [], [], [], []], blinds = [], fires = [];
      if (!pic) for (let r = 0; r < rows; r++) for (let j = 0; j < cols; j++) {
        const a = max(u0, (j + gu) / cols), b = min(u1, (j + 1 - gu) / cols), y = foot + rh * (r + g0), y2 = foot + rh * (r + 1 - g1);
        if (b - a < 0.2 / cols) continue;
        const h = noise(s.seed + r * 7.3 + j * 13.1 + ia * 5), on = h < lit * (style === 1 ? 0.42 : 0.36) * clamp(0.5 + ch / 24, 0.6, 1);
        let gl = [a, b, y, y2];
        if (deep3) { holes.push([at(a, y), at(b, y), at(b, y2), at(a, y2)]); gl = [max(a, inU(a)), min(b, inU(b)), max(y, inV(y)), min(y2, inV(y2))]; if (gl[1] <= gl[0] || gl[3] <= gl[2]) continue; }
        const q = [at(gl[0], gl[2]), at(gl[1], gl[2]), at(gl[1], gl[3]), at(gl[0], gl[3])], hot = burn ? burn(pt((a + b) / 2, (y + y2) / 2)) : 0;
        if (hot > 0.3 && h > 0.2) { bins[hot > 0.62 ? 6 : 5].push(q); fires.push([q, hot]); }
        else bins[on ? 2 + floor(noise(h * 91) * 3) : (r * 0.7 + j * 0.5 + s.seed) % 5 < 2.2 ? 1 : 0].push(q);
        if (deep3 && ch > 15) {
          sills.push([at(a, y, 1.5), at(b, y, 1.5)]);
          const mu = (gl[0] + gl[1]) / 2, mv = lerp(gl[2], gl[3], 0.64);
          if (style !== 3) bars.push([at(mu, gl[2]), at(mu, gl[3])]);
          if (style === 0 || style === 2) bars.push([at(gl[0], mv), at(gl[1], mv)]);
          if (on && noise(h * 37) > 0.45) { const d = lerp(gl[3], gl[2], 0.2 + 0.5 * noise(h * 53)); blinds.push([at(gl[0], d), at(gl[1], d), at(gl[1], gl[3]), at(gl[0], gl[3])]); }
        }
      }
      quadsFill(c, holes, tone(0.42));
      const sheen = clamp(0.25 + lum * 0.9, 0, 1), refl = mean.map((x, i) => clamp(x * 0.65 + B.sky[i] ** 0.5 * 0.16, 0, 1));
      quadsFill(c, bins[0], css([0.02 + mean[0] * 0.16, 0.03 + mean[1] * 0.17, 0.05 + mean[2] * 0.2])); quadsFill(c, bins[1], css(refl.map(x => x * sheen + 0.02)));
      quadsFill(c, bins[2], mixHex(lampC, '#a8622a', 0.45)); quadsFill(c, bins[3], mixHex(lampC, '#c8823c', 0.2)); quadsFill(c, bins[4], light(lampC, 0.35));
      quadsFill(c, blinds, rgba('#6a4322', 0.5)); quadsFill(c, bins[5], '#ff7a22'); quadsFill(c, bins[6], '#ffcf5e');
      if (bars.length) strokesOf(c, bars, tone(0.32), clamp(ch * 0.035 / px, 0.8, 5));
      if (sills.length) { strokesOf(c, sills, tone(1.35), clamp(ch * 0.06 / px, 0.9, 7)); }
      if (tall > 46 && !pic) { // storey bands and corner piers
        const bands = []; for (let r = 0; r <= rows; r++) bands.push([at(u0, foot + rh * r), at(u1, foot + rh * r)]);
        if (style !== 3) strokesOf(c, bands, tone(0.6), clamp(ch * 0.05 / px, 0.7, 5)); if (close && style === 1) strokesOf(c, bands.map(([a, b]) => [[a[0], a[1] - ch * 0.05 / px], [b[0], b[1] - ch * 0.05 / px]]), tone(1.25), clamp(ch * 0.05 / px, 0.7, 5));
      }
      // things that stand out from the wall: each is a slab, its sides lit by their own direction
      const uN = norm(U), wN = norm(W), flat1 = lean ? 1.6 * H / tall : 0, slab = (a, b, y, y2, out, mm, front) => { // one that stands out less than a pixel or two shows its front only
        a = max(a, u0); b = min(b, u1); if (b <= a) return;
        if ([view(a, y, out), view(b, y, out), view(b, y2, out), view(a, y2, out)].some(v => v[2] <= near)) return;
        const mid = pt((a + b) / 2, (y + y2) / 2, out), go = (q, nn, k) => poly(c, q, css(shadeOf(mm, nn, mid).map(x => x * (k || 1))));
        if (out > flat1) {
        if (ue < a) go([at(a, y), at(a, y, out), at(a, y2, out), at(a, y2)], uN.map(x => -x)); if (ue > b) go([at(b, y), at(b, y, out), at(b, y2, out), at(b, y2)], uN);
        if (ve < y) go([at(a, y), at(b, y), at(b, y, out), at(a, y, out)], wN.map(x => -x), 0.7); if (ve > y2) go([at(a, y2), at(b, y2), at(b, y2, out), at(a, y2, out)], wN);
        }
        if (D > out) { const q = [at(a, y, out), at(b, y, out), at(b, y2, out), at(a, y2, out)]; if (typeof front === 'function') front(q); else go(q, n); }
      };
      const order = Array.from({ length: cols }, (_, j) => j).sort((a, b) => abs((b + 0.5) / cols - ue) - abs((a + 0.5) / cols - ue));
      if (close && ch > 11) {
        if (style === 2) for (const j of [...order, cols].sort((a, b) => abs(b / cols - ue) - abs(a / cols - ue))) slab(j / cols - 0.035, j / cols + 0.035, foot, 1, 3.6, m);
        if (style === 0) for (let r = rows - 1; r >= 0; r--) for (const j of order) {
          const h = noise(s.seed + r * 3.1 + j * 17 + ia), y = foot + rh * r;
          if (j % 3 === floor(noise(s.seed + 9) * 3)) { slab((j + 0.06) / cols, (j + 0.94) / cols, y - 1.6 / H, y, 8, m); slab((j + 0.06) / cols, (j + 0.94) / cols, y + 1 / H, y + 9.5 / H, 8, wallOf(h > 0.5 ? '#8a93a6' : '#6a7488')); }
          else if (h > 0.82) slab((j + 0.3) / cols, (j + 0.62) / cols, y + 1.4 / H, y + 6.6 / H, 4.6, wallOf('#aab2bf'));
        }
        if (style !== 3 && noise(s.seed + ia + 60) > 0.35) { const u = noise(s.seed + 61) > 0.5 ? 0.985 : 0.015; slab(u - 0.012, u + 0.012, 0, 1 - head, 2, wallOf('#3b4353')); }
      }
      if (ch > 7 && !pic) { // the street floor: shop windows with a lit inside, an awning or a sign over them
        const bays = max(2, round(lu / 34)), glass = [], dark = [];
        for (let j = 0; j < bays; j++) { const h = noise(s.seed + j * 5 + ia + 60), a = max(u0, (j + 0.1) / bays), b = min(u1, (j + 0.9) / bays); if (b <= a) continue; const q = [at(a, 1.5 / H), at(b, 1.5 / H), at(b, foot * 0.72), at(a, foot * 0.72)]; if (h < 0.5 && lit > 0) glass.push(q); else dark.push(q); }
        quadsFill(c, dark, tone(0.25)); quadsFill(c, glass, rgba(mixHex(lampC, '#ffffff', 0.12), 0.45 + 0.4 * lit));
        if (close && ch > 14) {
          strokesOf(c, glass.concat(dark).flatMap(q => [[mid2(q[0], q[1], 0.5), mid2(q[3], q[2], 0.5)], [q[3], q[2]], [q[0], q[1]]]), tone(0.5), clamp(ch * 0.04 / px, 0.8, 5));
          for (let j = 0; j < bays; j++) { const h = noise(s.seed + j * 5 + ia + 60); if (h < 0.75) slab((j + 0.06) / bays, (j + 0.94) / bays, foot * 0.74, foot * 0.86, h < 0.3 ? 9 : 3, wallOf(['#7a3a34', '#38557a', '#6d6a4a', '#3f5e58'][floor(h * 99) % 4])); }
        }
      }
      if (close && ch > 11 && noise(s.seed + ia * 3 + 70) > 0.62 && H > 90) { // a tall sign on the corner, lit from inside
        const hue = ['#ffd9a0', '#bfe9ff', '#ff9a86'][floor(noise(s.seed + 71) * 3)], y = foot + 0.12, y2 = min(0.9, y + 70 / H), u = ue < 0.5 ? 0.07 : 0.93, w = 1.6 / lu;
        slab(u - w, u + w, y, y2, 15, wallOf('#2a3040'), q => poly(c, q, rgba(hue, 0.8)));
        const side = ue < u ? u - w : u + w, n5 = 5; if ([0.8, 14].every(o => view(side, y, o)[2] > near)) for (let i = 0; i < n5; i++) { const a = lerp(y, y2, (i + 0.12) / n5), b = lerp(y, y2, (i + 0.88) / n5); poly(c, [at(side, a, 2), at(side, a, 13.6), at(side, b, 13.6), at(side, b, 2)], mixHex('#1a2030', hue, 0.25 + 0.6 * lit)); const bar = (v, o0, o1) => line(c, [at(side, lerp(a, b, v), o0), at(side, lerp(a, b, v), o1)], 'rgba(20,24,36,.62)', max(0.8, ch * 0.06 / px)); bar(0.74, 4, 11.6); bar(0.5, 4, 5 + 6 * noise(s.seed + i)); bar(0.27, 4, 11.6 - 5 * noise(s.seed + i + 4)); }
      }
      if (tall > 60) slab(-0.02, 1.02, 1 - head * 0.7, 1.002, 3, m);
      for (const [q, hot] of fires) { const x = (q[0][0] + q[2][0]) / 2, y = (q[0][1] + q[2][1]) / 2, r = max(abs(q[2][0] - q[0][0]), abs(q[2][1] - q[0][1])); glow(c, x, y, r * 1.5, '#ff7a22', 0.35 * hot); }
    }
    // the roof: a parapet round a sunk deck
    const A = V[4], U = sub(V[5], A), W = sub(V[6], A), n = norm(cross(W, U)), E = sub(eye, A), D = dot(E, n);
    if (D <= 0) return;
    const vs = [V[4], V[5], V[7], V[6]], v4 = vs.map(P.view), cl = space.clipNear(v4, P.near);
    if (cl.length < 3) return;
    const q = cl.map(P.screen), ar = -space.area(q) * px * px;
    if (ar < 2) return;
    const top = shadeOf(m, n, mid3(V[4], V[7], 0.5)), blue = map > 0.02;
    if (cl.length === 4 && ar > 60 && !blue && v4.every(p => p[2] > P.near)) one(v4.map(P.screen), vs.map(p => shadeOf(m, n, p))); else poly(c, q, blue ? css(top.map((x, i) => lerp(x, [0.04, 0.16, 0.28][i], map))) : css(top));
    if (blue) { poly(c, q, 'rgba(0,0,0,0)', rgba('#95e3ef', 0.35 * map + 0.5 * map), 1 + 0.4 * map); if (map > 0.4) return; }
    if (ar < 90 || v4.some(p => p[2] <= P.near)) return;
    const lu = hypot(...U), lw = hypot(...W), t1 = 3.4 / lu, t2 = 3.4 / lw, dp = 7, k = D / (D + dp), ue = dot(E, U) / (lu * lu), ve = dot(E, W) / (lw * lw), va = v4[0], vu = sub(v4[1], va), vw = sub(v4[3], va), at = (u, v) => scr([0, 1, 2].map(i => va[i] + vu[i] * u + vw[i] * v));
    const inn = [at(t1, t2), at(1 - t1, t2), at(1 - t1, 1 - t2), at(t1, 1 - t2)], a = max(t1, ue + (t1 - ue) * k), b = min(1 - t1, ue + (1 - t1 - ue) * k), y = max(t2, ve + (t2 - ve) * k), y2 = min(1 - t2, ve + (1 - t2 - ve) * k);
    poly(c, inn, css(top.map(x => x * 0.42)));
    if (b > a && y2 > y) poly(c, [at(a, y), at(b, y), at(b, y2), at(a, y2)], css(top.map(x => x * 0.74)));
    if (ar < 420 || rough <= 0) return;
    const wd = s.x1 - s.x0, dd = s.z1 - s.z0, grey = wallOf('#7d8798'), bits = [], big = P.f / v4[0][2] * px;
    for (let j = 0; j < 4; j++) {
      if (noise(s.seed + j * 9 + 80) < 0.3) continue;
      const bw = wd * (0.13 + 0.15 * noise(s.seed + j + 81)), bd = dd * (0.13 + 0.15 * noise(s.seed + j + 82)), bx = s.x0 + wd * (0.22 + 0.56 * noise(s.seed + j + 83)), bz = s.z0 + dd * (0.22 + 0.56 * noise(s.seed + j + 84)), hh = (j ? 6 : 17) + 9 * noise(s.seed + j + 85);
      const g = lean ? clamp((big * min(bw, bd) - 3) / 2, 0, 1) / 2 : 0.5; if (g <= 0) continue; // too small to make out from far; it grows in
      bits.push({ d: hypot(bx - eye[0], bz - eye[2]), s: { x0: bx - bw * g, x1: bx + bw * g, z0: bz - bd * g, z1: bz + bd * g, y0: s.y1 - 5, y1: s.y1 - 5 + (hh + 5) * g * 2, xf: s.xf }, m: j ? grey : m });
    }
    bits.sort((a2, b2) => b2.d - a2.d); for (const o of bits) crate(c, P, o.s, o.m, B, wash, lean ? 3 / (px * px) : undefined);
    if (noise(s.seed + 90) > 0.5) { const f = s.xf || (p => p), x = lerp(s.x0, s.x1, 0.3 + 0.4 * noise(s.seed + 92)), z = lerp(s.z0, s.z1, 0.3 + 0.4 * noise(s.seed + 93)), h = 26 + 46 * noise(s.seed + 91), wdth = max(0.7, 1300 / max(200, depth)); space.seg(c, P, f([x, s.y1, z]), f([x, s.y1 + h, z]), css(top.map(x2 => x2 * 0.8)), wdth); if (ar > 1500) for (const q2 of [0.6, 0.8]) space.seg(c, P, f([x - 6 * q2, s.y1 + h * q2, z]), f([x + 6 * q2, s.y1 + h * q2, z]), css(top.map(x2 => x2 * 0.8)), wdth * 0.7); }
  }
  highrise.bake = (lit, next) => farWalls.bake(lit, next);
  const mid2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];

  // ---- Smoke and fire. ----
  // puff(seed, { hi, mid, lo, from }) paints one billow of smoke, dust, steam or cloud, lit from the side from ([x, y], y
  // down): hi is its colour there, lo the far side. billow() draws it soft at x, y with radius r. Paint a few seeds once and reuse them.
  const puff = (seed = 0, { hi = '#c8b8a8', mid = '#6a5a58', lo = '#1c1620', from = [0, 1], size = 192, lobes = 46 } = {}) => texture(size, size, (c, w) => {
    const l = hypot(...from) || 1, fx = from[0] / l, fy = from[1] / l, R = w / 2, blobs = [];
    for (let i = 0; i < lobes; i++) { const a = noise(i * 1.7 + seed) * tau, d = sqrt(noise(i * 2.3 + seed + 5)) * 0.56, r = (0.17 + 0.17 * noise(i + seed + 9)) * (1.12 - d * 0.7); blobs.push([R + cos(a) * d * R, R + sin(a) * d * R * 0.92, r * w * 0.62, noise(i + seed + 13)]); }
    blobs.sort((a, b) => a[3] - b[3]);
    for (const [x, y, r, z] of blobs) {
      const face1 = clamp(0.5 + ((x - R) * fx + (y - R) * fy) / R * 0.95, 0, 1), top = mixHex(mixHex(lo, mid, min(1, face1 * 1.7)), hi, max(0, face1 - 0.42) * 1.5), g = c.createRadialGradient(x + fx * r * 0.42, y + fy * r * 0.42, r * 0.05, x, y, r);
      g.addColorStop(0, rgba(top, 0.72)); g.addColorStop(0.45, rgba(mixHex(top, lo, 0.35), 0.5 * (0.7 + 0.3 * z))); g.addColorStop(0.8, rgba(lo, 0.16)); g.addColorStop(1, rgba(lo, 0));
      c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
  });
  function billow(c, pic, x, y, r, a = 1, turn1 = 0) {
    if (a <= 0.004 || r <= 0.3) return;
    c.save(); c.globalAlpha *= min(1, a); c.translate(x, y); if (turn1) c.rotate(turn1); c.drawImage(pic, -r * 1.18, -r * 1.18, r * 2.36, r * 2.36); c.restore();
  }
  // flames(c, x, y, w, h, t, { seed, a, lean, cols }): a fire w wide and about h tall whose foot is at (x, y): three skins
  // of curling tongues, sparks of flame that break off, and the glow it gives. Calm enough to look at; it never strobes.
  function flames(c, x, y, w, h, t, { seed = 0, a = 1, lean = 0, cols = ['#d8280a', '#ff7a18', '#ffc33c', '#fff3bd'], glowing = 0.5 } = {}) {
    if (a <= 0.01 || h < 1.2) return;
    if (glowing > 0) glow(c, x + lean * 0.3, y - h * 0.32, max(w, h) * 1.15, cols[1], glowing * a);
    const skins = w * scaleNow() < 9 ? [0, 2] : [0, 1, 2];
    for (const k of skins) {
      const n = [9, 7, 5][k] - (skins.length < 3 ? 4 : 0), size = [1, 0.72, 0.42][k], span1 = w * [1, 0.76, 0.42][k], b0 = h * [0.07, 0.05, 0][k];
      c.beginPath();
      for (let i = 0; i < n; i++) {
        const s = seed + i * 3.7 + k * 19, u = n > 1 ? i / (n - 1) - 0.5 : 0, hh = h * size * (0.5 + 0.5 * noise(s)) * (1 - 0.9 * u * u) * (0.84 + 0.16 * sin(t * (4.6 + 2 * noise(s + 1)) + s)), b = span1 / n * (0.95 + 0.4 * noise(s + 2)), bx = x + u * span1, sw = w * 0.13 * sin(t * (2.6 + noise(s + 3)) + s * 2) + lean * hh / h;
        const tx = bx + sw, ty = y - hh;
        const yb = y + b0 * (1 - 3 * u * u); c.moveTo(bx - b * 0.5, yb);
        c.bezierCurveTo(bx - b * 1.5, y - hh * 0.34, bx - b * 0.2 - sw * 0.55, y - hh * 0.6, tx, ty);
        c.bezierCurveTo(bx + b * 0.75 - sw * 0.25, y - hh * 0.62, bx + b * 1.6, y - hh * 0.26, bx + b * 0.5, yb);
      }
      const q = h * size, g = c.createLinearGradient(0, y + b0, 0, y - q), [lo, hi, a0] = [[cols[1], cols[0], 0.85], [cols[2], cols[1], 0.9], [cols[3], cols[2], 0.55]][k], f0 = [0.12, 0.12, 0.3][k];
      for (const [p, col, o] of [[0, lo, 0], [f0, lo, 0.3 - k * 0.12], [0.32 + k * 0.07, lo, 0.95], [0.62, hi, 0.92], [1, hi, 0.1]]) g.addColorStop(p, rgba(col, o * a0 * a));
      c.fillStyle = g;
      c.fill();
    }
    if (w * scaleNow() > 14) { c.beginPath(); for (let i = 0; i < 5; i++) { const q = t * (0.5 + 0.3 * noise(seed + i)) + noise(seed + i + 7), u = q - floor(q), r = w * 0.075 * (1 - u), cx = x + (noise(floor(q) + i * 5 + seed) - 0.5) * w * 0.8 + w * 0.1 * sin(u * 6 + i) + lean * u, cy = y - h * (0.6 + 0.62 * u); c.moveTo(cx, cy - r * 2.4); c.bezierCurveTo(cx + r * 1.4, cy - r * 0.6, cx + r, cy + r, cx, cy + r); c.bezierCurveTo(cx - r, cy + r, cx - r * 1.2, cy - r * 0.4, cx, cy - r * 2.4); } c.fillStyle = rgba(cols[1], 0.75 * a); c.fill(); }
  }

  // ---- Figures: the rig's bodies and poses, modelled. ----
  // figure(kind, { look, tall, build, add, L }) works like rig.figure (same poses, places, joints) with kind 'ranger',
  // 'mecha', 'brute' or 'person' (a face, hair or a cap, a jacket and trousers). look takes the rig's colours plus, for a
  // person, skin, hair, jacket, shirt, trousers, shoe and cap; any of them may also be a full material from mat().
  // add: { boneName: mesh } gives a season's own pieces (materials may be the look's names), drawn in the bone's frame:
  // its start at the origin, its length along the bone (chest and head go up, limbs down, feet to -z), front at -z.
  // drop: a list of the built-in extras to leave off ('belt', 'vee', 'crest', 'pack', 'horns', 'spikes', 'cap', 'badge',
  // and 'face': a person's eyes, brows, nose and lips, for a season that hangs its own on the head).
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
    o.head = join(f.mesh(n + 2, q ? 11 : 6, 'skin'), ...(q && has(drop, 'face') ? eyes : []), !has(drop, 'face') ? null : move(smooth([sec(0, 1.7, 2.1), sec(3, 1.2, 1.5, 0.3), sec(6, 0.7, 0.7, 0.9)], 7, 3, 'skin'), { at: [0, 8, -9.6] }), q && has(drop, 'face') ? move(block(4.6, 0.8, 1, 'lip', { bevel: 0.3 }), { at: [0, 5.3, -9.3] }) : null,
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
      const tall = P.f * (place.scale || 1) * 185 / v[2], px = tall * scaleNow(), fine = px > (more.fine || 170) ? 1 : 0, ps = [...parts(place, pose, fine), ...(more.also ? more.also(fine) : [])], items = [], joints = {}, wear1 = clothes(more.look), B = beams(L, P.pos);
      for (const p of ps) {
        const a = P.view(p.j.a), z = P.view(p.j.z);
        if (!(p.b in joints) && a[2] > P.near && z[2] > P.near) { joints[p.b] = P.screen(z); joints[p.b + 'Start'] = P.screen(a); }
        try { items.push(...faces(c, P, p.M, p.place, L, { look: wear1, alpha: more.alpha, detail: px > 90, beams: B, lean: more.lean })); } catch (e) { if (!told) { told = true; root.console?.warn?.('model: skipped a part', p.b, e); } }
      }
      paint(items);
      return { depth: v[2], joints };
    }
    // The shadow it throws; o as shadow().
    const cast = (c, P, place, pose, L, o) => shadow(c, P, parts(place, pose, 0), null, L, o);
    return { kind, look, draw, parts, shadow: cast, solve: base.solve };
  }

  // ---- The Hangar robot as solid armour, cut from its own drawing. ----
  // robot(parts) builds the first N parts (or a list of part numbers) of robot/vector-robot.js in its own units: x from its
  // middle, y up from its soles, front at -z, 400 by 560 like the drawing, so it stands exactly over the SVG when seen from
  // the front. Its materials are the names frame, steel, dark, red, cobalt, ivory, gold, white, green and lens; robotLook()
  // gives them. robotAt(x, y) turns a point of the drawing into these units.
  const robotAt = (x, y, z = 0) => [x - 200, 535 - y, z];
  const robotLook = (o = {}) => ({ frame: mats.metal('#c2c7c9', { metal: 0.55 }), steel: mats.metal('#7f888e', { metal: 0.5 }), dark: mats.plastic('#2c3135'), red: finish.armour('#c8312e'), cobalt: finish.armour('#2846b8'), ivory: finish.armour('#e6dcc0'),
    gold: mats.metal('#e8b33a'), white: finish.armour('#e4e7ea'), green: mats.glow('#4fe07a'), lens: mats.glow('#ffa53a'), seam: mats.matte('#15181b'), ...o });
  // part: [materials by shape (the last repeats), front z, depth, bevel]; mirrored shapes come in pairs.
  const SHELLS = { 1: [['dark', 'frame'], 6, 14, 1.5], 2: [['frame'], -3, 20, 1.6], 3: [['frame', 'frame', 'steel', 'frame', 'steel', 'steel'], -2, 11, 1.6], 4: [['frame'], -12, 34, 1.4], 5: [['frame'], -4, 9, 1.4], 6: [['steel', 'frame'], -5, 14, 2],
    7: [['frame', 'frame', 'steel', 'frame', 'steel'], -2, 10, 1.6], 8: [['frame', 'steel', 'frame'], -5, 11, 1.2], 9: [['frame'], 0, 14, 1.4], 10: [['cobalt'], -21, 36, 6], 11: [['red'], -17, 36, 6], 12: [['steel'], -15, 28, 3.6], 13: [['ivory'], -11, 25, 4.6],
    14: [['cobalt'], -13, 27, 5], 15: [['red'], -27, 56, 7], 16: [['cobalt'], -15, 30, 5], 17: [['steel'], -15, 32, 7], 18: [['steel', 'dark'], -12, 28, 4], 19: [['steel'], -15, 30, 4], 20: [['red'], -20, 14, 5], 21: [['steel', 'red'], -17, 32, 2.6], 22: [['dark', 'frame'], -25, 6, 1.2],
    23: [['white', 'red'], 16, 16, 3], 24: [['steel', 'dark'], 10, 26, 2.4], 25: [['gold'], -18, 36, 3], 26: [['ivory', 'dark'], -21, 10, 2.4], 27: [['gold', 'gold', 'gold', 'red'], -21, 6, 1.2], 28: [['steel', 'green'], -17, 20, 1.6], 29: [['gold'], -20, 40, 1.8], 30: [['gold', 'gold', 'red'], -27, 7, 1.8],
    31: [['steel'], -14, 26, 3], 32: [['gold'], -18, 30, 1.4], 33: [['frame'], -18, 8, 1.6], 34: [['gold'], -30, 60, 1.2], 35: [['steel'], -10, 14, 2], 36: [['frame', 'green'], -4, 5, 1], 37: [['gold', 'lens'], -18, 8, 2], 38: [['red'], -17, 34, 1], 39: [['gold'], -25, 5, 1], 40: [['cobalt'], -18, 34, 3], 41: [['green', 'lens'], -31, 3, 0.6] };
  const PAIRED = new Set([3, 4, 6, 7, 8, 11, 12, 13, 14, 15, 16, 20, 22, 23, 24, 25, 28, 29, 31, 32, 33, 34, 35, 36, 38, 39]);
  // A plate whose front rises to a point off its middle, so it is cut into facets like a gem.
  function crown(pts, depth, m, { bevel = 2, rise: up = 4, x = -0.12, y = 0.14 } = {}) {
    const M = plate(pts, depth, m, { bevel }), i = M.F.findIndex(f => f.tag === 'front'), f = M.F[i], v = f.v, xs = v.map(k => M.V[k][0]), ys = v.map(k => M.V[k][1]), w = max(...xs) - min(...xs), h = max(...ys) - min(...ys);
    M.F.splice(i, 1); M.V.push([(max(...xs) + min(...xs)) / 2 + x * w, (max(...ys) + min(...ys)) / 2 + y * h, -up]);
    const t = M.V.length - 1; v.forEach((k, j) => { const q = [k, v[(j + 1) % v.length], t]; M.F.push(face(q, flatN(M.V, q), m)); });
    return M;
  }
  // Small pieces the drawing only paints: [outline, material, front z, depth, bevel, mirrored].
  const EXTRAS = {
    10: [[[[173, 129], [176, 129], [172, 147], [169, 147]], 'frame', -25, 5, 0.6, true], [[[176, 195], [184, 188], [194, 188], [194, 191], [186, 191], [178, 198]], 'frame', -25, 4, 0.5, true]],
    14: [[[[154, 432], [158, 432], [156, 476], [152, 476]], 'seam', -17.5, 5, 0.4, true], [[[174, 432], [178, 432], [180, 476], [176, 476]], 'seam', -17.5, 5, 0.4, true]],
    15: [[[[120, 529], [197, 529], [196, 535], [122, 535]], 'dark', -30, 60, 1, true], [[[140, 500], [178, 500], [180, 505], [138, 505]], 'seam', -33, 6, 0.5, true]],
    16: [[[[101, 250], [105, 249], [103, 280], [98, 281]], 'frame', -20, 5, 0.6, true], [[[122, 249], [126, 250], [128, 281], [124, 280]], 'seam', -20, 5, 0.4, true]],
    17: [[[[175, 76], [185, 67], [192, 72], [188, 88], [196, 96], [179, 95]], 'dark', -22, 9, 1.2, true], [[[179, 79], [184, 75], [185, 78], [181, 83]], 'white', -23.5, 3, 0.5, true]],
    18: [[[[186, 234], [194, 227], [208, 227], [216, 234], [216, 252], [207, 260], [193, 260], [184, 251]], 'dark', -18, 9, 2, false], [[[189, 236], [195, 230], [207, 230], [211, 236], [211, 250], [206, 256], [194, 256], [189, 250]], 'steel', -20, 6, 2, false]],
    19: [[[[172, 106], [190, 106], [188, 110], [176, 110]], 'seam', -19, 5, 0.4, true], [[[168, 115], [190, 115], [188, 119], [170, 119]], 'seam', -19, 5, 0.4, true]],
    11: [[[[116, 154], [122, 153], [122, 159], [117, 160]], 'dark', -23, 7, 1.4, true]], 13: [[[[157, 316], [161, 316], [158, 344], [154, 344]], 'seam', -15, 4, 0.4, true]], 12: [[[[158, 298], [170, 299], [169, 303], [158, 302]], 'dark', -19, 6, 0.6, true]]
  };
  const GEMS = { 10: [6, 0, 0.16], 11: [5, -0.1, 0.1], 13: [4, -0.12, 0.2], 14: [4, -0.12, 0.16], 15: [6, 0, 0.2], 16: [4, 0, 0.1], 17: [6, 0, 0.1], 19: [4, 0, 0.1], 12: [3, 0, 0.1], 20: [5, 0, 0.02], 31: [4, 0, 0], 40: [3, 0, 0], 21: [3, 0, 0], 26: [3, 0, 0] };
  function robot(parts) {
    const all = root.SentaiRobot?.shapes || [], list = typeof parts === 'number' ? all.filter(p => p.n <= parts) : all.filter(p => parts.includes(p.n)), out = [];
    for (const p of list) {
      const [ms, zf, deepth, bev] = SHELLS[p.n] || [['steel'], -10, 12, 1.5];
      p.d.forEach((d, i) => {
        const k = PAIRED.has(p.n) ? i >> 1 : i, m = ms[min(k, ms.length - 1)], z = zf - (k && p.n !== 1 && p.n !== 3 && p.n !== 7 ? 1.6 : 0);
        const hub1 = /^M([-\d.]+) ([-\d.]+) a([-\d.]+)/.exec(d);
        if (hub1) { const r = +hub1[3], c = robotAt(+hub1[1] + r, +hub1[2], z - 1.5), h = deepth + 3; out.push(move(lathe([[0, 0], [r * 0.9, 0], [r, r * 0.16], [r, h - r * 0.2], [r * 0.78, h], [r * 0.7, h], [r * 0.6, h - 1.4], [0, h - 1.4]], 14, m), { at: [c[0], c[1], z - 1.5 + h], turn: [-PI / 2, 0, 0] })); return; }
        const rings = d.split('Z').filter(q => q.trim()).map(q => [...q.matchAll(/([-\d.]+) ([-\d.]+)/g)].map(a => robotAt(+a[1], +a[2]).slice(0, 2)));
        if (rings.length > 1) { const [A, B] = rings; A.forEach((a, j) => { const j2 = (j + 1) % A.length; out.push(move(plate([a, A[j2], B[j2], B[j]], deepth, m, { bevel: bev }), { at: [0, 0, z] })); }); return; }
        const pts = rings[0], turns = pts.map((a, j) => { const b = pts[(j + 1) % pts.length], e = pts[(j + 2) % pts.length]; return sign((b[0] - a[0]) * (e[1] - b[1]) - (b[1] - a[1]) * (e[0] - b[0])); }).filter(Boolean);
        const sm = min(bev, min(...pts.map((a, j) => hypot(a[0] - pts[(j + 1) % pts.length][0], a[1] - pts[(j + 1) % pts.length][1]))) * 0.42);
        const gem = GEMS[p.n], fan = turns.some(t => t !== turns[0]);
        out.push(move(gem && !k ? crown(pts, deepth, m, { bevel: sm, rise: gem[0], x: gem[1] * (pts[0][0] > 0 ? -1 : 1), y: gem[2] }) : plate(pts, deepth, m, { bevel: sm, fan }), { at: [0, 0, z] }));
      });
      for (const [q, m, z, deepth, bevel, two] of EXTRAS[p.n] || []) { const one = move(plate(q.map(([x, y]) => robotAt(x, y).slice(0, 2)), deepth, m, { bevel, fan: q.length > 4 }), { at: [0, 0, z] }); out.push(over(one, 6)); if (two) out.push(over(mirror(one), 6)); }
    }
    return join(...out);
  }

  // ---- The bay's robot with working joints (Go-Busters, 2026-12-21). ----
  // robotRig(parts, { add }) is robot(parts) cut at its joints, so it can kneel, walk or fall. Bones are the figures' (hips,
  // chest, head, arm/fore/hand and leg/shin/foot with L at +x and R), and so are poses: { bone: [rx, ry, rz], root:
  // [dx, dy, dz] } in the robot's own units, rx swinging a limb forward. It stands by itself: whatever the legs do, its lowest
  // sole rests on place.y (pose.lift raises it off the ground). add: { bone: mesh } hangs a season's own pieces on it, given
  // in robot() units at rest. faces() gives its faces for a shared paint(); draw() paints it; point(J, bone, p) says where a
  // resting point p has gone, with J from solve().
  const HINGES = [['hips', null, 0, 241], ['chest', 'hips', 0, 252], ['head', 'chest', 0, 436], ['arm', 'chest', 72, 397], ['fore', 'arm', 88, 305], ['hand', 'fore', 87, 236], ['leg', 'hips', 36, 241], ['shin', 'leg', 35, 123], ['foot', 'shin', 38, 29]]
    .flatMap(([b, up, x, y]) => x ? [[b + 'L', up === 'chest' || up === 'hips' ? up : up + 'L', [x, y, 0]], [b + 'R', up === 'chest' || up === 'hips' ? up : up + 'R', [-x, y, 0]]] : [[b, up, [0, y, 0]]]);
  const HINGE = Object.fromEntries(HINGES.map(h => [h[0], h[2]]));
  const HOLDS = { head: [9, 17, 26, 27, 28, 36, 40], hips: [2, 12, 21, 32], arm: [6, 11, 29], fore: [16, 25, 31, 38], hand: [8, 35], leg: [13], shin: [14, 20, 33], foot: [4, 15, 24, 34] };
  function boneOf(n, [x, y]) {
    const s = x >= 0 ? 'L' : 'R';
    for (const b in HOLDS) if (HOLDS[b].includes(n)) return b === 'head' || b === 'hips' ? b : b + s;
    if (n === 3) return (y > 128 ? 'leg' : 'shin') + s;
    if (n === 7) return (y > 306 ? 'arm' : 'fore') + s;
    if (n === 41 && abs(x) > 28) return (y > 40 ? 'shin' : 'foot') + s;
    return n === 41 && y > 440 ? 'head' : 'chest';
  }
  // The separate solids in a joined mesh.
  function solidsOf(M) {
    const up = M.V.map((_, i) => i), top = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; };
    for (const f of M.F) for (const i of f.v) up[top(i)] = top(f.v[0]);
    const out = new Map();
    M.F.forEach(f => { const k = top(f.v[0]); if (!out.has(k)) out.set(k, []); out.get(k).push(f); });
    return [...out.values()].map(F => { const at = new Map(), V = []; return { F: F.map(f => ({ ...f, v: f.v.map(i => { if (!at.has(i)) { at.set(i, V.length); V.push(M.V[i]); } return at.get(i); }) })), V }; });
  }
  function robotRig(parts, { add: extra = {} } = {}) {
    const list = typeof parts === 'number' ? Array.from({ length: parts }, (_, i) => i + 1) : parts, bones = {}, put = (b, M) => (bones[b] ||= []).push(M);
    for (const n of list) for (const S of solidsOf(robot([n]))) { const xs = S.V.map(v => v[0]), ys = S.V.map(v => v[1]); put(boneOf(n, [(max(...xs) + min(...xs)) / 2, (max(...ys) + min(...ys)) / 2]), S); }
    for (const b in extra) put(b, extra[b]);
    for (const b in bones) bones[b] = move(join(...bones[b]), { at: HINGE[b].map(v => -v) });
    const soles = ['L', 'R'].flatMap(s => [-26, 27].map(z => ['foot' + s, [s === 'L' ? 38 : -38, 0, z]]));
    const point = (J, b, p) => add(J[b].at, app(J[b].R, sub(p, HINGE[b])), J[b].scale);
    function solve(place = {}, pose = {}) {
      const s = place.scale || 1, root = pose.root || [0, 0, 0], Y = turn(0, place.yaw || 0, 0), J = {};
      for (const [b, up, h] of HINGES) {
        const r = pose[b], R0 = up ? J[up].R : ONE, R = r ? mul(R0, turn(...r)) : R0;
        J[b] = { at: up ? add(J[up].at, app(R0, sub(h, HINGE[up]))) : add(h, root), R, scale: 1 };
      }
      const low = min(...soles.map(([b, p]) => point(J, b, p)[1])), dy = (pose.lift || 0) - low;
      for (const b in J) { const q = J[b], v = app(Y, [q.at[0], q.at[1] + dy, q.at[2]]); q.at = [(place.x || 0) + v[0] * s, (place.y || 0) + v[1] * s, (place.z || 0) + v[2] * s]; q.R = mul(Y, q.R); q.scale = s; }
      return J;
    }
    const placed = J => Object.keys(bones).map(b => ({ b, M: bones[b], place: { at: J[b].at, R: J[b].R, scale: J[b].scale } }));
    // o as faces(); o.J saves solving twice, o.looks gives a bone its own look.
    const all = (c, P, place, pose, L, o = {}) => placed(o.J || solve(place, pose)).flatMap(p => faces(c, P, p.M, p.place, L, o.looks?.[p.b] ? { ...o, look: o.looks[p.b] } : o));
    return { bones, solve, point, parts: (place, pose, J) => placed(J || solve(place, pose)), faces: all, draw: (c, P, place, pose, L, o) => paint(all(c, P, place, pose, L, o)), shadow: (c, P, place, pose, L, o = {}) => shadow(c, P, placed(o.J || solve(place, pose)), null, L, o) };
  }
  // ---- Pictures worked out pixel by pixel (Kyuranger, 2026-12-22): planets, a black hole, a dot-matrix screen. ----
  // Still plain canvas: a small picture is computed each frame and laid on the scene. fbm(x, y, octaves, per, seed) is
  // cloudy noise from 0 to 1; per wraps x, so a map closes round a globe. raster(w, h, (u, v, o) => …) paints a picture by
  // setting o to [r, g, b, a], each 0 to 1.
  const hash2 = (x, y, s) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s | 0, 1442695041); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  function fbm(x, y, oct = 4, per = 0, s = 0) {
    let sum = 0, amp = 0.5, all = 0;
    for (let o = 0; o < oct; o++) {
      const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), a = per ? ((xi % per) + per) % per : xi, b = per ? (a + 1) % per : xi + 1, k = s + o * 7;
      const p = hash2(a, yi, k), q = hash2(b, yi, k), r = hash2(a, yi + 1, k), t = hash2(b, yi + 1, k);
      sum += amp * (p + (q - p) * u + (r - p + (p - q - r + t) * u) * v); all += amp; amp *= 0.5; x *= 2; y *= 2; per *= 2;
    }
    return sum / all;
  }
  const texels = new WeakMap();
  const raster = (w, h, f) => rasterSlow(w, h, f, 1)();
  // raster.slow(w, h, f, n) is the same picture in n pieces, for a film that makes it while it already plays: call each of
  // .steps in a frame of its own. Calling it as a function gives the picture, and does whatever is still missing.
  raster.slow = rasterSlow;
  function rasterSlow(w, h, f, n) {
    let pic, k = 0, im; const o = [0, 0, 0, 1];
    function step() {
      if (k >= n) return;
      if (!pic) pic = texture(w, h, c => { im = c.createImageData(w, h); });
      if (im) {
        const D = im.data, j0 = round(k * h / n), j1 = round((k + 1) * h / n);
        for (let j = j0, q = j0 * w * 4; j < j1; j++) for (let i = 0; i < w; i++, q += 4) { o[3] = 1; f((i + 0.5) / w, (j + 0.5) / h, o); D[q] = o[0] * 255; D[q + 1] = o[1] * 255; D[q + 2] = o[2] * 255; D[q + 3] = o[3] * 255; }
        // The numbers are kept for globe(): reading a picture back makes the page wait for the graphics card.
        if (j1 === h) { pic.getContext('2d').putImageData(im, 0, 0); texels.set(pic, { w, h, D }); im = null; }
      }
      k++;
    }
    const whole = () => { while (k < n) step(); return pic; };
    whole.steps = Array.from({ length: n }, () => step);
    return whole;
  }
  // A square scratch picture n pixels wide, reused by whoever asks next: { pic, c, im }.
  const plates = new Map();
  function plateOf(n) {
    let q = plates.get(n);
    if (!q) { const pic = document.createElement('canvas'); pic.width = pic.height = n; const c = pic.getContext('2d', { willReadFrequently: true }); plates.set(n, q = { pic, c, im: c.createImageData(n, n) }); }
    return q;
  }
  const texelsOf = pic => { let t = texels.get(pic); if (!t) texels.set(pic, t = { w: pic.width, h: pic.height, D: pic.getContext('2d').getImageData(0, 0, pic.width, pic.height).data }); return t; };
  // The camera's own right, up and forward at a point of the world.
  function facing(P, at) { const F = norm(sub(at, P.pos)), Rt = norm(cross([0, 1, 0], F)); return { F, Rt, Up: cross(F, Rt), d: hypot(...sub(at, P.pos)) }; }
  // Is a ball at this place worth drawing? Its middle and size on screen, or null.
  function discOf(P, at, r) { const v = P.view(at), d = hypot(...v); if (v[2] < P.near + r * 0.2 || d <= r * 1.02) return null; const s = P.screen(v); return { x: s[0], y: s[1], r: P.f * r / sqrt(d * d - r * r), d }; }

  // globe(c, P, at, r, tex, o): a planet, moon or marble with a painted surface. tex is a map twice as wide as high (left
  // to right once round, north at the top). o: { R (a matrix) or turn, L (lamps; the sun and the point lamps light it), air
  // (the colour of its atmosphere), airy (how thick), emit (0-1, lit from inside), gloss, alpha }.
  // Every planet in sight is worked out again in every frame, so this is written for speed: what depends only on the size of
  // the picture is kept (orbs), the angles come from short sums instead of atan2 and asin (right to a hundredth of a texel),
  // the lamps are plain numbers, and only the part inside the canvas is worked out and handed over.
  const orbs = new Map();
  function orbOf(n) { // for a ball n pixels wide: how far each pixel's surface stands out, its share of the rim light, its edge
    let q = orbs.get(n);
    if (!q) {
      q = { z: new Float32Array(n * n), rim: new Float32Array(n * n), a: new Uint8Array(n * n) }; orbs.set(n, q);
      for (let j = 0, k = 0; j < n; j++) for (let i = 0; i < n; i++, k++) { const x = (i + 0.5) / n * 2 - 1, y = 1 - (j + 0.5) / n * 2, rr = x * x + y * y; if (rr >= 1) { q.z[k] = -1; continue; } const z = sqrt(1 - rr), e = 1 - z; q.z[k] = z; q.rim[k] = e * e * e; q.a[k] = 255 * min(1, (1 - sqrt(rr)) * n * 0.5) + 0.5; }
    }
    return q;
  }
  // atan2 as a share of a full turn (-0.5 to 0.5), within 0.000002 of one.
  const around = (y, x) => { const a = y < 0 ? -y : y, b = x < 0 ? -x : x, hi = a > b ? a : b; if (hi === 0) return 0; const t = (a > b ? b : a) / hi, s = t * t; let r = ((((0.0208351 * s - 0.085133) * s + 0.180141) * s - 0.3302995) * s + 0.999866) * t / tau; if (a > b) r = 0.25 - r; if (x < 0) r = 0.5 - r; return y < 0 ? -r : r; };
  // The part of a square picture laid at x, y (stage units, size wide) that falls on the canvas: [i0, j0, i1, j1] in its pixels.
  function onCanvas(c, x, y, size, n) {
    const T = c.getTransform(); if (T.b || T.c) return [0, 0, n, n];
    const k = size / n * T.a, l = size / n * T.d, u = T.a * x + T.e, v = T.d * y + T.f;
    return [clamp(floor(-u / k) - 2, 0, n), clamp(floor(-v / l) - 2, 0, n), clamp(ceil((c.canvas.width - u) / k) + 2, 0, n), clamp(ceil((c.canvas.height - v) / l) + 2, 0, n)];
  }
  const lampRow = new Float64Array(6 * 32);
  function globe(c, P, at, r, tex, o = {}) {
    const q = discOf(P, at, r); if (!q || q.r < 0.6 || !tex) return null;
    const { F, Rt, Up } = facing(P, at), M = o.R || (o.turn ? turn(...o.turn) : ONE), n = clamp(ceil(q.r * 2 * scaleNow() * 1.5 / 16) * 16, 32, o.res || 256);
    const [i0, j0, i1, j1] = onCanvas(c, q.x - q.r, q.y - q.r, q.r * 2, n); if (i1 <= i0 || j1 <= j0) return q;
    const { pic, c: s, im } = plateOf(n), D = im.data, { w: tw, h: th, D: TD } = texelsOf(tex), { z: Z, rim: E, a: A } = orbOf(n);
    const L = o.L || lamps(), amb = L.amb * 0.9 + 0.05, sky = lin(L.sky), emit = o.emit || 0, air = o.air ? lin(o.air) : null, airy = o.airy ?? 1, gloss = o.gloss || 0, K = lampRow; let count = 0;
    const lamp = (d, cl, k) => { if (count === 32) return; const m = count++ * 6; K[m] = d[0]; K[m + 1] = d[1]; K[m + 2] = d[2]; K[m + 3] = cl[0] * k; K[m + 4] = cl[1] * k; K[m + 5] = cl[2] * k; };
    if (L.sun) lamp(L.sun.dir, lin(L.sun.col), L.sun.power);
    for (const p of L.points) { const v = sub(p.at, at), l = hypot(...v), k = p.power * 2 / (1 + (l * l) / ((p.reach || 400) ** 2)); if (k > 0.03) lamp(norm(v), lin(p.col || '#ffffff'), k); }
    const last = count * 6, [f0, f1, f2] = F, [a0, a1, a2] = Rt, [u0, u1, u2] = Up, [m0, m1, m2, m3, m4, m5, m6, m7, m8] = M, ar = air ? air[0] * airy : 0, ag = air ? air[1] * airy : 0, ab = air ? air[2] * airy : 0, s0 = sky[0] * amb + emit, s1 = sky[1] * amb + emit, s2 = sky[2] * amb + emit;
    for (let j = j0; j < j1; j++) {
      const y = 1 - (j + 0.5) / n * 2, yx = y * u0, yy = y * u1, yz = y * u2;
      for (let i = i0, e = j * n + i0, k = e * 4; i < i1; i++, e++, k += 4) {
        const z = Z[e]; if (z < 0) { D[k + 3] = 0; continue; }
        const x = (i + 0.5) / n * 2 - 1, nx = x * a0 + yx - z * f0, ny = x * a1 + yy - z * f1, nz = x * a2 + yz - z * f2;
        const qx = m0 * nx + m3 * ny + m6 * nz, qy = m1 * nx + m4 * ny + m7 * nz, qz = m2 * nx + m5 * ny + m8 * nz;
        // where on the map: once round for u, pole to pole for v
        let u = around(qz, qx); if (u < 0) u += 1; u *= tw; let ui = u | 0; if (ui >= tw) ui = 0; const fu = u - ui;
        const hy = qy < 0 ? -qy : qy, up = hy < 1 ? sqrt(1 - hy) * (((-0.0187293 * hy + 0.074261) * hy - 0.2121144) * hy + 1.5707288) / PI : 0; let vi = (qy < 0 ? 1 - up : up) * th | 0; if (vi >= th) vi = th - 1;
        const a = (vi * tw + ui) * 4, b = (vi * tw + (ui + 1 === tw ? 0 : ui + 1)) * 4;
        let lr = s0, lg = s1, lb = s2, day = 0, sp = 0;
        for (let m = 0; m < last; m += 6) {
          const w = nx * K[m] + ny * K[m + 1] + nz * K[m + 2];
          if (w > -0.12) { const g = (w + 0.12) / 1.12; lr += K[m + 3] * g; lg += K[m + 4] * g; lb += K[m + 5] * g; day += g; }
          if (gloss) { const h = -(f0 * (2 * w * nx - K[m]) + f1 * (2 * w * ny - K[m + 1]) + f2 * (2 * w * nz - K[m + 2])); if (h > 0.7) { const h2 = h * h, h4 = h2 * h2, h8 = h4 * h4, h16 = h8 * h8; sp += h16 * h16 * h8 * gloss; } }
        }
        const rim = air ? E[e] * (0.25 + (day < 1.4 ? day : 1.4)) : 0, tr = (TD[a] + (TD[b] - TD[a]) * fu) / 255, tg = (TD[a + 1] + (TD[b + 1] - TD[a + 1]) * fu) / 255, tb = (TD[a + 2] + (TD[b + 2] - TD[a + 2]) * fu) / 255;
        const r1 = tr * tr * lr + ar * rim + sp, g1 = tg * tg * lg + ag * rim + sp, b1 = tb * tb * lb + ab * rim + sp;
        D[k] = 255 * (r1 < 0.72 ? sqrt(r1) : soft(r1)); D[k + 1] = 255 * (g1 < 0.72 ? sqrt(g1) : soft(g1)); D[k + 2] = 255 * (b1 < 0.72 ? sqrt(b1) : soft(b1)); D[k + 3] = A[e];
      }
    }
    s.putImageData(im, 0, 0, i0, j0, i1 - i0, j1 - j0);
    const g = q.r * 2 / n, w = i1 - i0, h = j1 - j0; c.save(); c.globalAlpha *= o.alpha ?? 1; c.drawImage(pic, i0, j0, w, h, q.x - q.r + i0 * g, q.y - q.r + j0 * g, w * g, h * g); c.restore();
    return q;
  }

  // How a black hole bends light: u = 1 / r along the path of a ray, in units of the hole's mass, for a ray that passes at
  // distance b and has swung round by psi. One table for every hole, worked out once.
  const BC = sqrt(27), BMAX = 24, BN = 176, BK = 60, PN = 224, PMAX = tau * 1.06;
  let bent;
  const bRow = b => b < BC ? BK * (1 - sqrt(1 - b / BC)) : BK + (BN - 1 - BK) * sqrt(min(1, (b - BC) / (BMAX - BC)));
  const bOf = i => i < BK ? BC * (1 - (1 - i / BK) ** 2) : BC + (BMAX - BC) * ((i - BK) / (BN - 1 - BK)) ** 2;
  function bending() {
    if (bent) return bent;
    bent = new Float32Array(BN * PN);
    for (let i = 0; i < BN; i++) {
      let u = 0, w = 1 / max(0.04, bOf(i)), gone = 0; const h = PMAX / (PN - 1) / 8;
      for (let j = 0; j < PN; j++) {
        bent[i * PN + j] = gone || u;
        for (let q = 0; q < 8 && !gone; q++) { // Runge-Kutta on u'' = 3 u² - u
          const f = x => 3 * x * x - x, a1 = w, b1 = f(u), a2 = w + h / 2 * b1, b2 = f(u + h / 2 * a1), a3 = w + h / 2 * b2, b3 = f(u + h / 2 * a2), a4 = w + h * b3, b4 = f(u + h * a3);
          u += h / 6 * (a1 + 2 * a2 + 2 * a3 + a4); w += h / 6 * (b1 + 2 * b2 + 2 * b3 + b4);
          if (u > 0.5) gone = 2; else if (u < -0.4) gone = -0.4;
        }
      }
    }
    return bent;
  }
  const lightPath = (b, psi) => { const T = bending(), x = min(BN - 1.001, bRow(b)), y = clamp(psi / PMAX * (PN - 1), 0, PN - 1.001), i = x | 0, j = y | 0, p = x - i, q = y - j, k = i * PN + j; return (T[k] * (1 - q) + T[k + 1] * q) * (1 - p) + (T[k + PN] * (1 - q) + T[k + PN + 1] * q) * p; };
  // The gas: long streaks along the rings, brighter bundles and dark lanes. Rows are rings, from the inside out.
  const GW = 512, GH = 88;
  let gasMap, heatRamp;
  function gas() {
    if (gasMap) return gasMap;
    gasMap = new Float32Array(GW * GH);
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
      const u = i / GW, v = j / GH, bed = fbm(u * 5, v * 13, 3, 5, 3), fine = fbm(u * 7, v * 58, 3, 7, 11), ridge = 1 - abs(2 * fbm(u * 6, v * 36, 3, 6, 23) - 1), lane = fbm(u * 3, v * 22, 2, 3, 41);
      gasMap[j * GW + i] = max(0.03, 0.22 + 0.9 * (bed - 0.35) + 1.1 * (fine - 0.42) + 1.5 * pow(ridge, 7)) * (lane > 0.56 ? 1 - 2.2 * (lane - 0.56) : 1);
    }
    return gasMap;
  }
  // For the disk of gas: what depends on the distance alone, in RN steps of u = 1 / r: which ring, the slowing of time, the
  // speed, the heat, the inner edge, the outer edge and the brightness.
  const RN = 4096; let ringTable, ringKey, skyTable;
  function ringsOf(inner, outer, lr) {
    if (ringKey === inner + ':' + outer) return ringTable;
    const q = new Float32Array((RN + 1) * 7), a = 1 / outer * 0.96, b = 1 / inner;
    for (let i = 0; i <= RN; i++) { const r = 1 / (a + (b - a) * (i + 0.5) / RN); q.set([clamp(Math.log(r / inner) / lr, 0, 0.9999) * (GH - 1), sqrt(max(0.05, 1 - 3 / r)) * 1.25, 0.86 / (r * sqrt(r)), pow(inner / r, 0.95), clamp((r - inner) / 0.7, 0, 1), (r / outer - 0.45) / 0.45, inner / r], i * 7); }
    ringKey = inner + ':' + outer; return ringTable = q;
  }
  // For the picture: each pixel's distance from the middle, its row in the table of bent light and its share of the halo.
  function skyOf(n, ext) {
    if (skyTable?.n === n && skyTable.ext === ext) return skyTable;
    const room1 = skyTable?.b.length >= n * n ? skyTable : { b: new Float64Array(n * n), row: new Float32Array(n * n), halo: new Float32Array(n * n) }, q = { ...room1, n, ext };
    for (let j = 0, k = 0; j < n; j++) for (let i = 0; i < n; i++, k++) { const x = ((i + 0.5) / n * 2 - 1) * ext, y = (1 - (j + 0.5) / n * 2) * ext, b = sqrt(x * x + y * y) || 1e-4, dr = (b - BC * 1.012) / 0.1; q.b[k] = b > ext ? -1 : b; q.row[k] = min(BN - 1.001, bRow(b)); q.halo[k] = dr > -3 && dr < 5 ? Math.exp(-dr * dr * (dr < 0 ? 1.4 : 0.35)) * 0.75 : 0; }
    return skyTable = q;
  }
  const HEAT = ['#2a0402', '#7a1604', '#d8480c', '#ff8a2a', '#ffc26a', '#fff0d2', '#f4f6ff', '#c4d8ff', '#9cc0ff'];
  // blackHole(c, P, at, M, o): a spinning black hole at a point of a space camera's world. M is its size: the dark disc looks
  // 5.2 M wide each way, the disk of gas runs from o.inner to o.outer (4.2 to 16 M). Every pixel follows its ray round the
  // hole, so the far side of the disk stands up over it and shows again underneath. o: { R or turn (the disk lies flat in
  // the hole's own x and z), t (seconds), spin (how fast it turns), power (0-1, how bright the gas is), warm (moves the
  // whole ramp from cool gas to hot), res, alpha }. Draw what lies behind it first, call lens() there, then this.
  function blackHole(c, P, at, M, o = {}) {
    const { inner = 4.2, outer = 16, t = 0, spin = 1, power = 1, warm = 1, alpha = 1 } = o, v0 = P.view(at);
    if (M <= 0 || alpha <= 0 || v0[2] < P.near * 2) return null;
    if (!heatRamp) heatRamp = Float32Array.from({ length: 256 * 3 }, (_, i) => { const k = (i / 3 | 0) / 255 * (HEAT.length - 1), a = min(HEAT.length - 2, k | 0); return lerp(lin(HEAT[a])[i % 3], lin(HEAT[a + 1])[i % 3], k - a); });
    const T = bending(), G = gas(), s0 = P.screen(v0), unit = P.f * M / v0[2], ext = outer * 1.12 + 1.2, half = ext * unit, n = clamp(ceil(half * 2 * scaleNow() * 1.15 / 16) * 16, 64, o.res || 352), { pic, c: s, im } = plateOf(n), D = im.data;
    const { F, Rt, Up } = facing(P, at), R0 = o.R || (o.turn ? turn(...o.turn) : ONE), ax = [R0[0], R0[3], R0[6]], dn = [R0[1], R0[4], R0[7]], az = [R0[2], R0[5], R0[8]], N = [-F[0], -F[1], -F[2]], nd = dot(N, dn);
    const lr = Math.log(outer / inner), turned = Float32Array.from({ length: GH }, (_, j) => { const r = inner * Math.exp(lr * (j + 0.5) / GH); return (((spin * t * 2.1 * pow(inner / r, 1.5) + noise(j + 5) * 0.12 * tau) / tau) % 1 + 1) % 1 * GW; });
    // Everything that depends on the distance alone comes from a table, and so does what depends on the pixel alone.
    const U = ringsOf(inner, outer, lr), S = skyOf(n, ext), [i0, j0, i1, j1] = onCanvas(c, s0[0] - half, s0[1] - half, half * 2, n); if (i1 <= i0 || j1 <= j0) return { x: s0[0], y: s0[1], r: BC * unit, half, unit };
    const [n0, n1, n2] = N, [d0, d1, d2] = dn, [x0, x1, x2] = ax, [z0, z1, z2] = az, umin = 1 / outer * 0.96, umax = 1 / inner, back = nd < 0;
    let h0 = 0, h1 = 0, h2 = 0, h3 = 0;
    const shineAt = (u, cp, sp, ex, ey, ez, bside) => { // the gas met at 1 / u, seen under its own speed; false when there is none
      if (u <= umin || u >= umax) return false;
      const px = cp * n0 + sp * ex, py = cp * n1 + sp * ey, pz = cp * n2 + sp * ez, phi = around(px * z0 + py * z1 + pz * z2, px * x0 + py * x1 + pz * x2);
      const m = ((u - umin) / (umax - umin) * RN | 0) * 7, y = U[m], j = y | 0, fy = y - j; let g0 = (phi + 1) * GW + turned[j], g1 = (phi + 1) * GW + turned[j + 1]; while (g0 >= GW) g0 -= GW; while (g1 >= GW) g1 -= GW;
      const a0 = g0 | 0, a1 = g1 | 0, f0 = g0 - a0, f1 = g1 - a1, r0 = j * GW, r1 = r0 + GW, b0 = a0 + 1 === GW ? 0 : a0 + 1, b1 = a1 + 1 === GW ? 0 : a1 + 1;
      const den = (G[r0 + a0] * (1 - f0) + G[r0 + b0] * f0) * (1 - fy) + (G[r1 + a1] * (1 - f1) + G[r1 + b1] * f1) * fy;
      const q = 1 + bside * U[m + 2], g = U[m + 1] / (q > 0.35 ? q : 0.35), out = U[m + 5] - 0.2 / 0.45 * den, fall = out <= 0 ? 1 : out >= 1 ? 0 : pow(1 - out, 1.4), edge = U[m + 4] * fall;
      if (edge <= 0) { h0 = h1 = h2 = h3 = 0; return true; }
      const temp = U[m + 3] * (0.66 + 0.42 * den) * g * warm * 0.86 + 0.06, i = ((temp < 0 ? 0 : temp > 1 ? 1 : temp) * 255 | 0) * 3, w = 2.5 * power * U[m + 6] * g * g * g * (0.16 + 1.5 * den) * edge;
      h0 = heatRamp[i] * w; h1 = heatRamp[i + 1] * w; h2 = heatRamp[i + 2] * w; h3 = (1 - Math.exp(-3.6 * edge * (0.25 + den))) * (w < 0.2 ? w * 5 : 1);
      return true;
    };
    const PK = (PN - 1) / PMAX;
    for (let j = j0; j < j1; j++) for (let i = i0, e = j * n + i0, k = e * 4; i < i1; i++, e++, k += 4) {
      const b = S.b[e]; if (b < 0) { D[k + 3] = 0; continue; }
      const cx = ((i + 0.5) / n * 2 - 1) * ext / b, cy = (1 - (j + 0.5) / n * 2) * ext / b, ex = cx * Rt[0] + cy * Up[0], ey = cx * Rt[1] + cy * Up[1], ez = cx * Rt[2] + cy * Up[2], ed = ex * d0 + ey * d1 + ez * d2;
      const psi = (back ? around(-nd, ed) : around(nd, -ed)) * tau, l = sqrt(nd * nd + ed * ed) || 1, sp = (back ? -nd : nd) / l, cp = (back ? ed : -ed) / l, row = S.row[e], ri = row | 0, rf = row - ri;
      let q = psi * PK, qi = q | 0, qf = q - qi, m = ri * PN + qi; const near = (T[m] * (1 - qf) + T[m + 1] * qf) * (1 - rf) + (T[m + PN] * (1 - qf) + T[m + PN + 1] * qf) * rf;
      q = (psi + PI) * PK; qi = q | 0; if (qi > PN - 2) qi = PN - 2; qf = q - qi; m = ri * PN + qi; const far = (T[m] * (1 - qf) + T[m + 1] * qf) * (1 - rf) + (T[m + PN] * (1 - qf) + T[m + PN + 1] * qf) * rf;
      const bside = b * (d0 * (n1 * ez - n2 * ey) + d1 * (n2 * ex - n0 * ez) + d2 * (n0 * ey - n1 * ex));
      let r = 0, g = 0, bl = 0, a = 0;
      if (shineAt(near, cp, sp, ex, ey, ez, bside)) { a = h3; r = h0 * a; g = h1 * a; bl = h2 * a; }
      if (shineAt(far, -cp, -sp, ex, ey, ez, bside)) { const w = h3 * (1 - a); r += h0 * w; g += h1 * w; bl += h2 * w; a += w; }
      const halo = S.halo[e] * power * (1 - a * 0.7); // light that has gone round the hole
      if (halo > 0.004) { r += halo; g += halo * 0.8; bl += halo * 0.56; a = max(a, min(1, halo * 1.4)); }
      if (b < BC) a = max(a, min(1, (BC - b) * unit * scaleNow() + 0.4)); // nothing comes back from in here
      const am = 0.8 / max(a, 0.004); D[k] = 255 * soft(r * am); D[k + 1] = 255 * soft(g * am); D[k + 2] = 255 * soft(bl * am); D[k + 3] = 255 * a;
    }
    s.putImageData(im, 0, 0, i0, j0, i1 - i0, j1 - j0);
    const px = half * 2 / n; c.save(); c.globalAlpha *= alpha; c.drawImage(pic, i0, j0, i1 - i0, j1 - j0, s0[0] - half + i0 * px, s0[1] - half + j0 * px, (i1 - i0) * px, (j1 - j0) * px); c.restore();
    return { x: s0[0], y: s0[1], r: BC * unit, half, unit };
  }
  // lens(c, x, y, ring, reach): bends whatever is already drawn on c round the point (x, y), the way a heavy thing bends the
  // light behind it. ring is where a star straight behind it would open into a circle; nothing past reach moves.
  let glassPic;
  function lens(c, x, y, ringR, reach, { steps = 80 } = {}) {
    if (ringR <= 0.5 || reach <= ringR) return;
    const T = c.getTransform(), k = T.a, W = c.canvas.width, H = c.canvas.height, cx = T.a * x + T.e, cy = T.d * y + T.f, R = reach * k;
    const x0 = max(0, floor(cx - R)), y0 = max(0, floor(cy - R)), x1 = min(W, ceil(cx + R)), y1 = min(H, ceil(cy + R)), w = x1 - x0, h = y1 - y0;
    if (w < 4 || h < 4) return;
    if (!glassPic) glassPic = document.createElement('canvas');
    if (glassPic.width < w || glassPic.height < h) { glassPic.width = max(glassPic.width, w); glassPic.height = max(glassPic.height, h); }
    const g = glassPic.getContext('2d'); g.clearRect(0, 0, w, h); g.drawImage(c.canvas, x0, y0, w, h, 0, 0, w, h);
    for (let i = 0; i < steps; i++) {
      const u0 = 1 - i / steps, u1 = 1 - (i + 1) / steps, r0 = reach * (0.1 + 0.9 * u0 * u0), th = reach * (0.1 + 0.9 * ((u0 + u1) / 2) ** 2), f = 1 - (th / reach) ** 3, be = th - ringR * ringR / th * f, s = th / (abs(be) < th * 0.09 ? th * 0.09 * (be < 0 ? -1 : 1) : be);
      if (abs(s - 1) < 0.004) continue;
      c.save(); c.beginPath(); c.arc(x, y, r0, 0, tau); c.clip(); c.translate(x, y); c.scale(s, s); c.translate(-x, -y);
      c.drawImage(glassPic, 0, 0, w, h, (x0 - T.e) / T.a, (y0 - T.f) / T.d, w / T.a, h / T.d); c.restore();
    }
  }

  // dotMatrix(cols, rows, { cell, fine, ramp, second }): a pinball or station display. show(frame, paint) paints a picture cols by
  // rows units big (paint(c)) and turns it into dots with a few steps of brightness; it is only worked out again when frame
  // changes. Red in the painting is how bright a dot is, blue how bright it is in the second colour. pic is the screen dot
  // by dot, plain the same without the gaps, for when it is small or far away. fine is how many points across a dot are
  // looked at (4, or 2 for half the work and nearly the same dots).
  function dotMatrix(cols, rows, { cell = 8, fine = 4, ramp = ['#170a04', '#4a2006', '#8c430a', '#d07414', '#ffa62c', '#ffe09a'], second = ['#170a04', '#4a0a08', '#8e1410', '#d6261c', '#ff4c38', '#ffb8a4'] } = {}) {
    const make = (w, h) => { const p = document.createElement('canvas'); p.width = w; p.height = h; return p; }, rgbs = list => list.map(q => [1, 3, 5].map(i => parseInt(q.slice(i, i + 2), 16)));
    const big = make(cols * fine, rows * fine), small = make(cols, rows), pic = make(cols * cell, rows * cell), plain = make(cols * 3, rows * 3), mask = make(cols * cell, rows * cell), A = rgbs(ramp), B = rgbs(second), n = A.length - 1;
    // The painting is read back dot by dot, so it is kept where the code can reach it: fetching it from the graphics card would
    // hold up the frame until everything queued there is done.
    const paper = big.getContext('2d', { willReadFrequently: true }), sc = small.getContext('2d', { willReadFrequently: true }), m = mask.getContext('2d'); let im;
    if (m) { m.fillStyle = '#060302'; m.fillRect(0, 0, mask.width, mask.height); m.globalCompositeOperation = 'destination-out'; m.beginPath(); for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const x = (i + 0.5) * cell, y = (j + 0.5) * cell; m.moveTo(x + cell * 0.41, y); m.arc(x, y, cell * 0.41, 0, tau); } m.fill(); }
    let last;
    function show(frame, paintIt) {
      if (frame === last) return pic;
      last = frame;
      const g = paper; g.save(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#000000'; g.fillRect(0, 0, big.width, big.height); g.scale(fine, fine); g.lineJoin = g.lineCap = 'round'; try { paintIt(g); } finally { g.restore(); }
      const S = g.getImageData(0, 0, big.width, big.height).data, W = big.width * 4, each = 1 / (fine * fine * 255), D = (im ||= sc.createImageData(cols, rows)).data;
      for (let y = 0, k = 0; y < rows; y++) for (let x = 0; x < cols; x++, k += 4) {
        let r = 0, b2 = 0; for (let j = 0, l = y * fine * W + x * fine * 4; j < fine; j++, l += W) for (let i = 0, q = l; i < fine; i++, q += 4) { r += S[q]; b2 += S[q + 2]; }
        r *= each; b2 *= each; const a = A[min(n, r * n + 0.5 | 0)], b = B[min(n, b2 * n + 0.5 | 0)], two = b2 > 0.102; for (let i = 0; i < 3; i++) D[k + i] = two ? max(b[i], a[i] * 0.4) : a[i]; D[k + 3] = 255;
      }
      sc.putImageData(im, 0, 0);
      const p = pic.getContext('2d'); p.globalCompositeOperation = 'source-over'; p.imageSmoothingEnabled = false; p.drawImage(small, 0, 0, pic.width, pic.height); p.drawImage(mask, 0, 0);
      p.globalCompositeOperation = 'lighter'; p.globalAlpha = 0.3; p.imageSmoothingEnabled = true; p.drawImage(small, 0, 0, pic.width, pic.height); p.globalAlpha = 1;
      const q = plain.getContext('2d'); q.imageSmoothingEnabled = true; q.drawImage(small, 0, 0, plain.width, plain.height);
      return pic;
    }
    return { cols, rows, pic, plain, small, show };
  }

  // ---- A kaleidoscope (Flashman, 2026-12-22). ----
  // kaleido(c, pic, R, o) lays one wedge of a picture round the middle in 2n mirrored copies, out to radius R. pic is a
  // canvas holding the wedge from angle 0 to PI / n, its tip at the picture's own (o.margin, o.margin) and o.res of its
  // pixels to a stage unit; paint a little past the edges, so that the joins don't show. o: { n (8 mirrors), margin, res,
  // spin (the whole pattern), dim (0-1, how much darker each further reflection is, as in a real one), tint, clear (the radius that
  // stays bright), slip(i) (how far wedge i has slid out of true: [x, y, angle]), lap (how far wedges overlap) }.
  function kaleido(c, pic, R, { n = 8, margin = 8, res = 1, spin = 0, dim = 0.14, tint = '#04020c', clear = 0, slip, lap = 0.6 } = {}) {
    const W = PI / n, ex = R * cos(W), ey = R * sin(W), far = pic.width / res, tall = pic.height / res;
    let shadeOf; const dusk = () => { const g = c.createRadialGradient(0, 0, clear * 0.7, 0, 0, clear * 2.2); g.addColorStop(0, rgba(tint, 0)); g.addColorStop(1, tint); return g; };
    for (let i = 0; i < 2 * n; i++) {
      const back = min(i, 2 * n - i) / n, s = slip?.(i);
      c.save();
      if (s) { c.translate(s[0], s[1]); c.rotate(s[2]); }
      c.rotate(spin + ceil(i / 2) * 2 * W); if (i & 1) c.scale(1, -1);
      c.beginPath(); c.moveTo(-lap * 2, -lap); c.lineTo(R, -lap); c.lineTo(R * 1.02, ey * 0.5); c.lineTo(ex - lap * 0.4, ey + lap); c.lineTo(-lap, lap * 1.4); c.closePath(); c.clip();
      c.drawImage(pic, -margin, -margin, far, tall);
      if (dim > 0 && back > 0) { c.globalAlpha *= dim * back; if (clear) { c.fillStyle = shadeOf ||= dusk(); } else c.fillStyle = tint; c.fillRect(-margin, -margin, far, tall); }
      c.restore();
    }
  }

  // ---- True order (Sun Vulcan, 2026-12-25). Sorting faces by how far off their middles are goes wrong wherever a big face
  // meets a small one: a deck paints over the crane that stands on it, and pops back as the camera moves. A depth tree does
  // not. It parts a scene plane by plane, once; from any place it is then read from far to near, and nothing is worked out
  // twice. The large pieces go into it face by face, and one that runs through a plane is cut there. A small prop (atom:
  // true on its mesh) goes in whole and is sorted inside the old way. A face that sticks through a plane by less than its
  // mesh's slack (3 units) is not cut for it. What moves is sent down the tree each frame to the
  // space it is in. A season asks for it; paint() stays as it was.
  //   const still = depth.tree([depth.bake(mesh, place), ...])       once, for all that never moves
  //   depth.paint(P, still, still.parts.flatMap(M => faces(c, P, M, {}, L, { lean })), movers, lean)      each frame, where a mover is
  //     depth.body(P, faces(c, P, mesh, place, L, { lean }), mesh, place, { cut, floor })
  //         a moving mesh. cut: its faces are cut where it is sunk into something. floor: what is under that height is left out
  //     depth.spot(P, at, draw, lift)      a puff, a glow: drawn at a point, lift units nearer the eye
  //     depth.shape(points, draw)          a flat shape or a line of the season's own; draw(q) gets the piece to draw on the stage
  //     depth.patch(c, face, corners, colour, blend)      goes with the faces: a flat patch laid in the tree, in the colour of the moment
  //     depth.group([movers])              many small ones that belong together, sent down as one
  const depthKit = (() => {
    const flatOf = p => { let x = 0, y = 0, z = 0, a = 0, b = 0, c = 0; const n = p.length; for (let i = 0, j = n - 1; i < n; j = i++) { const u = p[j], v = p[i]; x += (u[1] - v[1]) * (u[2] + v[2]); y += (u[2] - v[2]) * (u[0] + v[0]); z += (u[0] - v[0]) * (u[1] + v[1]); a += v[0]; b += v[1]; c += v[2]; } const l = hypot(x, y, z) || 1; x /= l; y /= l; z /= l; return [x, y, z, (x * a + y * b + z * c) / n, l]; };
    // A mesh set down in the world, with faces of its own.
    function bake(M, place = {}) {
      const R = place.R || (place.turn ? turn(...place.turn) : ONE), s = place.scale || 1, at = place.at || [0, 0, 0];
      return { V: M.V.map(v => add(at, app(R, v), s)), F: M.F.map(f => ({ ...f, ...(f.n ? { n: app(R, f.n) } : { N: f.N.map(n => app(R, n)) }) })), name: M.name, atom: M.atom, slack: M.slack };
    }
    const H = new Float64Array(4096), over = (q, v) => q[0] * v[0] + q[1] * v[1] + q[2] * v[2] - q[3];
    // 1: p is all in front of the plane q, -1: all behind it, 2: on both sides, 0: in it.
    const sideOf = (p, q, eps) => { let hi = -Infinity, lo = Infinity; for (let i = 0; i < p.length; i++) { const h = over(q, p[i]); H[i] = h; if (h > hi) hi = h; if (h < lo) lo = h; } return hi > eps ? (lo < -eps ? 2 : 1) : lo < -eps ? -1 : 0; };
    // The two parts of p, straight after sideOf() said 2.
    function split(p, eps) {
      const f = [], b = [], n = p.length;
      for (let i = 0; i < n; i++) { const j = (i + 1) % n, u = p[i], v = p[j], x = H[i], y = H[j]; if (x >= -eps) f.push(u); if (x <= eps) b.push(u); if ((n > 2 || i === 0) && ((x > eps && y < -eps) || (x < -eps && y > eps))) { const k = x / (x - y), m = [u[0] + (v[0] - u[0]) * k, u[1] + (v[1] - u[1]) * k, u[2] + (v[2] - u[2]) * k]; f.push(m); b.push(m); } }
      return [f, b];
    }
    const boxOf = P1 => { const b = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity]; for (const v of P1) for (let k = 0; k < 3; k++) { if (v[k] < b[k]) b[k] = v[k]; if (v[k] > b[k + 3]) b[k + 3] = v[k]; } return b; }, touch = (a, b) => a[0] < b[3] && a[3] > b[0] && a[1] < b[4] && a[4] > b[1] && a[2] < b[5] && a[5] > b[2];
    const wallsOf = b => [1, 0, 2].flatMap(k => [b[k], b[k + 3]].map(d => [k === 0 ? 1 : 0, k === 1 ? 1 : 0, k === 2 ? 1 : 0, d]));
    function tree(parts, { eps = 0.35, tries = 24, w = 20, slack = 3, fine = 260, plan = '', sides = 24, first = null } = {}) {
      const nodes = [], of = new Map(), took = []; let told = null; let all = [], lump = 0; const shut = [];
      for (const M of parts) {
        if (M.atom) { const box = boxOf(M.V), c = [(box[0] + box[3]) / 2, (box[1] + box[4]) / 2, (box[2] + box[5]) / 2]; all.push({ atom: true, faces: M.F, p: M.V, c, lump: ++lump, free: wallsOf(box), rims: [], slack }); continue; }
        const part = { walls: wallsOf(boxOf(M.V)) }, up = M.V.map((_, i) => i), top = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }; for (const f of M.F) for (const i of f.v) { const a = top(i), b = top(f.v[0]); if (a !== b) up[a] = b; }
        const whole = new Map(); for (const f of M.F) {
          const p = f.v.map(i => M.V[i]), q = flatOf(p); if (q[4] < 1e-6) continue; const n = f.n || f.N[0]; if (dot(q, n) < 0) for (let i = 0; i < 4; i++) q[i] = -q[i];
          const k = top(f.v[0]); if (!whole.has(k)) whole.set(k, []); whole.get(k).push({ f, p, q, cut: false, slack: M.slack ?? slack, part });
        }
        for (const L of whole.values()) {
          // Faces that hang together and bulge nowhere inward (a box, a drum, a length of pipe) never cover each other, so they stay
          // one lump. What does bulge inward falls apart into runs that do not: the lengths of a bent pipe, the rings of a post.
          const runs = [], hide = (g, v) => over(g.q, v) > eps * 1.5;
          for (const g of L) { let r = null; for (let k = runs.length - 1; k >= max(0, runs.length - 6); k--) if (runs[k].every(h => !h.p.some(v => hide(g, v)) && !g.p.some(v => hide(h, v)))) { r = runs[k]; break; } if (r) r.push(g); else runs.push([g]); }
          const rims = [], pts = runs.map(r => new Set(r.flatMap(g => g.p))); // the flat loops where two runs meet part them best
          for (let a = 1; a < runs.length; a++) for (let b = max(0, a - 3); b < a; b++) { const both = [...pts[b]].filter(v => pts[a].has(v)); if (both.length < 3) continue; let q = null; for (let i = 1; i < both.length - 1; i++) { const z = flatOf([both[0], both[i], both[i + 1]]); if (!q || z[4] > q[4]) q = z; } if (both.every(v => abs(over(q, v)) < eps)) rims.push(q); }
          runs.forEach((r, a) => {
            const box = boxOf(pts[a]), free = r.length > 1 ? wallsOf(box) : [], seen = new Map(); lump++;
            for (const g of r) {
              let off = 0; if (r.length === 1) for (const v of g.p) off = max(off, abs(over(g.q, v)));
              if (off > eps && g.p.length > 3) { if (off > eps * 3) g.f.bent = true; for (let i = 1; i < g.p.length - 1; i++) { const p = [g.p[0], g.p[i], g.p[i + 1]], q = flatOf(p); if (dot(q, g.q) < 0) for (let k = 0; k < 4; k++) q[k] = -q[k]; if (q[4] > 1e-6) all.push({ ...g, p, q, cut: true, lump: ++lump, free, rims }); } } // a bent face goes as triangles
              else all.push({ ...g, lump, free, rims });
              for (let i = 0; i < g.f.v.length; i++) { const u = g.f.v[i], v = g.f.v[(i + 1) % g.f.v.length], k = min(u, v) * 1e6 + max(u, v); seen.set(k, (seen.get(k) || 0) + 1); }
            }
            if (r.length > 3 && [...seen.values()].every(n => n === 2)) shut.push({ lump, box, planes: r.map(g => g.q) });
          });
        }
      }
      // What is sunk into something closed can never show, so it is trimmed off here, once.
      all = all.flatMap(g => {
        if (g.atom) return [g]; let L = [g.p]; const box = boxOf(g.p);
        for (const z of shut) {
          if (z.lump === g.lump || !touch(box, z.box)) continue; const next = [];
          for (const p of L) { let rest = p; const out = []; for (const q of z.planes) { const k = sideOf(rest, q, 0.02); if (k === 1 || k === 0) { rest = null; break; } if (k === 2) { const [f, b] = split(rest, 0.02); if (f.length > 2) out.push(f); rest = b; if (b.length < 3) { rest = null; break; } } } if (rest === null || out.length > 2) next.push(p); else next.push(...out); }
          L = next; if (!L.length) break;
        }
        if (L.length === 1 && L[0] === g.p) return [g]; return L.map(p => ({ ...g, p, cut: true }));
      });
      let straddles = false; const side1 = (g, q) => { const s = sideOf(g.p, q, eps); straddles = false; if (s !== 2) return s; let hi = 0, lo = 0; for (let i = 0; i < g.p.length; i++) { hi = max(hi, H[i]); lo = max(lo, -H[i]); } if (g.atom) { straddles = min(hi, lo) > g.slack; return over(q, g.c) >= 0 ? 1 : -1; } return min(hi, lo) < g.slack ? (hi > lo ? 1 : -1) : 2; };
      function build(list) {
        if (!list.length) return -1;
        const id = nodes.length, node = { q: list[0].q || list[0].free[0], f: -1, b: -1, atom: false }; nodes.push(node); let on = [];
        if (list.every(g => g.lump === list[0].lump)) {
          // One lump, so nothing to sort inside it; but something that moves may stand on any side of it. So it gets a plane for
          // every side: its own faces while they are few, else the walls of its box with all of it in the middle.
          const own = !list[0].atom && list.length <= sides, walls = own ? list.map(g => g.q) : list[0].free; on = own ? [] : list; let at = node;
          for (let i = 0; i < walls.length; i++) {
            if (i) { const k = nodes.length, next = { q: walls[i], f: -1, b: -1, atom: false, wall: !own }; nodes.push(next); if (own || (i - 1) % 2) at.b = k; else at.f = k; at = next; } else { at.q = walls[0]; at.wall = !own; }
            if (own) { const g = list[i]; g.node = nodes.length - 1; const L = of.get(g.f); if (L) L.push(g); else of.set(g.f, [g]); }
          }
          at.atom = !!list[0].atom; if (!own) { const last = nodes.length - 1; for (const g of list) { g.node = last; for (const f of g.atom ? g.faces : [g.f]) { const L = of.get(f); if (L) L.push(g); else of.set(f, [g]); } } } return id;
        }
        else {
          let best = null, plane = null, low = Infinity; const n = list.length, step = max(1, floor(n / fine)), F = [], B = [], say = told?.[id]; let code = '';
          const judge = (q, g, k) => { let cuts = 0, a = 0, b = 0; for (let i = 0; i < n; i += step) { const z = list[i], s = side1(z, q); if (s === 2) cuts += z.f.d ? 3 : 1; else if (z.atom && straddles) cuts += 6; else if (s > 0) a++; else if (s < 0) b++; } if (!g && (!a || !b)) return; const score = cuts * w + abs(a - b) + (g ? 0 : 0.5); if (score < low) { low = score; best = g; plane = q; code = k; } };
          if (first && id === 0) plane = first; // a cut the season asks for ahead of all others
          else if (say !== undefined) { if (say) { const v = parseInt(say, 36), g = list[min(n - 1, floor(v / 64))], i = v % 64; if (i === 0 && g.q) { best = g; plane = g.q; } else plane = (i > 56 ? g.part.walls[i - 57] : [...g.free, ...g.rims][i - 1]) || (best = g.q ? g : null, g.q) || null; } }
          else for (let k = 0; k < min(tries, n); k++) { const at = floor((k + 0.5) * n / min(tries, n)), g = list[at]; if (g.q) judge(g.q, g, at * 64); if (k % 2 === 0 || g.atom) g.free.forEach((q, i) => judge(q, null, at * 64 + 1 + i)); if (k % 3 === 0) g.rims.forEach((q, i) => i + g.free.length < 56 && judge(q, null, at * 64 + 1 + g.free.length + i)); }
          if (say === undefined && !(first && id === 0)) { const seen = new Set(); list.forEach((g, i) => { if (g.part && !seen.has(g.part)) { seen.add(g.part); g.part.walls.forEach((q, j) => judge(q, null, i * 64 + 57 + j)); } }); }
          if (plane && say === undefined && !(first && id === 0)) took[id] = code.toString(36);
          if (!plane) { on = list; node.atom = true; } else {
            node.q = plane;
            for (const g of list) { const s = side1(g, plane); if (g === best || (s === 0 && best)) on.push(g); else if (s >= 0 && s < 2) F.push(g); else if (s === -1) B.push(g); else { const [f, b] = split(g.p, eps); if (f.length > 2) F.push({ ...g, p: f, cut: true }); if (b.length > 2) B.push({ ...g, p: b, cut: true }); } }
            if (!on.length && (!F.length || !B.length || F.length + B.length > 1.9 * n)) { on = list; node.atom = true; } else { node.f = build(F); node.b = build(B); }
          }
        }
        for (const g of on) { g.node = id; for (const f of g.atom ? g.faces : [g.f]) { const L = of.get(f); if (L) L.push(g); else of.set(f, [g]); } }
        return id;
      }
      // plan: the planes a long search chose (this function's own .plan from an earlier run on the same parts), so a phone can
      // skip the search. One that was made for other parts is left aside.
      const [size, ...rest] = plan.split(' '); if (+size === all.length) told = rest;
      build(all);
      let pieces = 0; for (const M of parts) for (const f of M.F) for (const g of of.get(f) || []) g.no ??= pieces++; // numbered, for `only`
      return { nodes, of, parts, eps, pieces, get plan() { return [all.length, ...nodes.map((_, i) => took[i] ?? told?.[i] ?? '')].join(' '); } };
    }
    // What a season knows to be hidden, for a film whose camera path is known: p holds 1 at pat + n where piece n of this tree (or of
    // the mesh of a body) may show. -> what faces(), body() and paint() take as `only`, with at[i] the first face of part i, or null
    // when nothing shows.
    function only(T, p, pat, was) {
      T = ready(T); let k = 0, any = 0; const n = T.parts.reduce((s, M) => s + M.F.length, 0), f = was?.f || new Uint8Array(n), at = [];
      for (const M of T.parts) { at.push(k); for (const fc of M.F) { let v = 0; for (const g of T.of.get(fc) || []) if (p[pat + g.no]) { v = 1; break; } any |= f[k++] = v; } }
      return any ? { f, p, pat, at, box: boxes(T, p, pat, was?.box) } : null;
    }
    // ---- Movers: { L: pieces from far to near, c, r }. A piece is { it, c } or, where it may be cut, { it, p, cut }. ----
    const BB = new Float64Array(6), grow1 = v => { for (let k = 0; k < 3; k++) { const x = v[k]; if (x < BB[k]) BB[k] = x; if (x > BB[k + 3]) BB[k + 3] = x; } };
    const ballOf = L => { BB.fill(Infinity, 0, 3); BB.fill(-Infinity, 3); for (const g of L) if (g.p) for (const v of g.p) grow1(v); else grow1(g.c); const x = (BB[3] - BB[0]) / 2, y = (BB[4] - BB[1]) / 2, z = (BB[5] - BB[2]) / 2; return { c: [BB[0] + x, BB[1] + y, BB[2] + z], r: sqrt(x * x + y * y + z * z), half: [x, y, z] }; };
    // A moving mesh is put in its own true order by a tree of its own, made once; other movers beside it are sorted by the same tree.
    const treeOf = M => M.tree1 ||= tree([M], { eps: 0.1, tries: 16, slack: M.slack ?? 3, sides: 130, plan: M.plan || '' });
    const ready = T => { if (!T.nodes) T = treeOf(T); if (!T.Q) { const S = openAt(T); T.spare.push(S); } return T; }; // made ahead of the shot that needs it
    function body(P, items, M, place = {}, o = {}) {
      let floor = o.floor;
      const R = place.R || (place.turn ? turn(...place.turn) : ONE), s = place.scale || 1, at = place.at || [0, 0, 0], L = [], list = [], T = treeOf(M), mine = openAt(T), cache = [];
      const planes = id => cache[id] ||= (q => { const n = app(R, q); return [n[0], n[1], n[2], q[3] * s + dot(n, at)]; })(T.nodes[id].q), wall = q => { const n = app(R, q); return [n[0], n[1], n[2], q[3] * s + dot(n, at)]; };
      for (const it of items) { const H1 = T.of.get(it.f); if (H1) for (const g of H1) if (!o.only || o.only.p[o.only.pat + g.no]) { g.it = it; putAt(mine, g.node, g); } }
      const d1 = sub(P.pos, at), eye = [(R[0] * d1[0] + R[3] * d1[1] + R[6] * d1[2]) / s, (R[1] * d1[0] + R[4] * d1[1] + R[7] * d1[2]) / s, (R[2] * d1[0] + R[5] * d1[1] + R[8] * d1[2]) / s]; // the eye, as the mesh sees it
      if (floor !== undefined) { const b = T.ball ||= boxOf(M.V), h = [0, 1, 2].map(i => (b[i + 3] - b[i]) / 2); if (at[1] + s * (R[3] * (b[0] + h[0]) + R[4] * (b[1] + h[1]) + R[5] * (b[2] + h[2]) - abs(R[3]) * h[0] - abs(R[4]) * h[1] - abs(R[5]) * h[2]) > floor) floor = undefined; }
      readAt(mine, eye, (H1, atom) => { if (atom) H1.sort(byFar); for (const h of H1) list.push(h); });
      const out = v => add(at, app(R, v), s);
      for (const g of list) {
        const it = g.it;
        if (it.f.bent && g.q && over(g.q, eye) <= 0) continue; // a bent face goes half by half
        if (o.cut || g.cut || floor !== undefined) {
          let p = (g.cut ? g.p : it.f.v.map(i => M.V[i])).map(out), cut = g.cut;
          if (floor !== undefined) { const k = sideOf(p, [0, 1, 0, floor], 0.01); if (k < 0) continue; if (k === 2) { p = split(p, 0.01)[0]; cut = true; if (p.length < 3) continue; } }
          L.push({ it, p, cut, keep: !o.cut, at1: g.node, no: g.no });
        } else { let x = 0, y = 0, z = 0; const v = it.f.v, n = v.length; for (const i of v) { const q = M.V[i]; x += q[0]; y += q[1]; z += q[2]; } L.push({ it, c: out([x / n, y / n, z / n]), at1: g.node, no: g.no }); }
      }
      return L.length ? { L, ...ballOf(L), T, planes, wall, eye, box: o.only?.box } : null;
    }
    const spot = (P, at, draw, lift = 0) => { const v = sub(P.pos, at), l = hypot(...v) || 1, p = lift ? add(at, v, min(lift, l * 0.9) / l) : at; return { L: [{ c: p, it: { draw } }], c: p, r: 0 }; };
    // A flat patch that lies in the tree as a face f of a mesh with no material, corners p: painted here in a colour of the moment.
    const patch = (c, f, p, col, mode) => ({ f, p, c, mode, dye: () => col });
    const shape = (p, draw, keep = false) => { const L = [{ p, it: { draw, own: true }, cut: false, keep }]; // keep: never cut, it goes by its middle
       return { L, ...ballOf(L) }; };
    const group = A => { const L = A.flatMap(m => m ? m.L : []); return L.length ? { L, ...ballOf(L) } : null; };
    // Which side of the wall q a mover is on: 1, 0, or 2 for both. out(q, m): how much of its box lies beyond the wall, 0 to 1.
    const reach = (q, m) => abs(q[0]) * m.half[0] + abs(q[1]) * m.half[1] + abs(q[2]) * m.half[2];
    const out = (q, m) => { const h = over(q, m.c); if (m.r === 0) return h >= 0 ? 1 : 0; const e = reach(q, m); return h >= e ? 1 : h <= -e ? 0 : (h + e) / (2 * e); };
    // The mover parted at the wall q, into one for each side; a side with nothing on it is null.
    function part(q, m, eps, wall, two) {
      const h = over(q, m.c); two[0] = two[1] = null; if (m.r === 0 || abs(h) >= reach(q, m)) { two[h >= 0 ? 1 : 0] = m; return two; }
      const A = [], B = [];
      for (const g of m.L) {
        if (!g.p || g.keep || wall) { let h1 = 0; if (g.p) for (const v of g.p) h1 += over(q, v); else h1 = over(q, g.c); (h1 >= 0 ? A : B).push(g); continue; } // the walls round a lump cut nothing
        const s = sideOf(g.p, q, eps); if (s === 2) { const [f, b] = split(g.p, eps), least = g.p.length > 2 ? 2 : 1; if (f.length > least) A.push({ ...g, p: f, cut: true }); if (b.length > least) B.push({ ...g, p: b, cut: true }); } else (s >= 0 ? A : B).push(g);
      }
      if (!B.length) two[1] = m; else if (!A.length) two[0] = m; else { two[1] = { ...m, L: A, ...ballOf(A) }; two[0] = { ...m, L: B, ...ballOf(B) }; } return two;
    }
    // Send movers down the tree together. Before a branch takes them, whatever lies clear of the branch's own box is set aside at the
    // box's wall (S.aside), so the planes inside, which have no end, never cut it; a branch that shows nothing takes them as they are.
    const SIX = [[1, 0, 0], [0, 1, 0], [0, 0, 1], [-1, 0, 0], [0, -1, 0], [0, 0, -1]], TWO = [null, null];
    function send(T, Ms, S, id, host, box = T.box) {
      const n = T.nodes[id];
      while (Ms.length) {
        if (S.solid[id] !== S.t) { S.whole[id] = Ms; S.sent[id] = S.t; markAt(S, id); return; }
        // The wall of the box that keeps the most away from the branch.
        let all = 0, best = null, most = 0; for (const m of Ms) if (m.r) all += m.L.length;
        if (all > 3) for (let k = 0; k < 6; k++) { const v = box[id * 6 + (k + 3) % 6], l = SIX[k], q0 = [l[0], l[1], l[2], (k < 3 ? v : -v) + 0.05], q = host ? host.wall(q0) : q0; let w = 0; for (const m of Ms) if (m.r) w += m.L.length * out(q, m); if (w > most) { most = w; best = q; } }
        if (best && most > all * 0.12 && most > 2) {
          const away = [], left = []; for (const m of Ms) { part(best, m, T.eps, false, TWO); if (TWO[1]) away.push(TWO[1]); if (TWO[0]) left.push(TWO[0]); }
          if (away.length) { if (S.has[id] !== S.t) { S.has[id] = S.t; S.aside[id] = []; markAt(S, id); } S.aside[id].push(best, away); Ms = left; continue; }
        }
        const q = host ? host.planes(id) : n.q, F = [], B = []; for (const m of Ms) { part(q, m, T.eps, n.wall, TWO); if (TWO[1]) F.push(TWO[1]); if (TWO[0]) B.push(TWO[0]); }
        for (const [L, to, k] of [[F, n.f, 1], [B, n.b, 0]]) if (L.length) { if (to < 0) for (const m of L) gapAt(S, id * 2 + k, m); else send(T, L, S, to, host, box); }
        return;
      }
    }
    const on2 = (P, p) => { const v = space.clipNear(p.map(P.view), P.near); return v.length < min(3, p.length) ? null : v.map(w => { const s = P.screen(w); return [s[0], s[1], w[2]]; }); };
    // A piece on the stage: its corners, cut at the near plane, go into PX and PY; the answer is how many there are.
    const VX = new Float64Array(200), VY = new Float64Array(200), VZ = new Float64Array(200), PX = new Float64Array(200), PY = new Float64Array(200), eye1 = { P: null };
    function look1(P) { if (eye1.P === P) return; eye1.P = P; eye1.c = Math.cos(P.yaw); eye1.s = Math.sin(P.yaw); eye1.cp = Math.cos(P.pitch); eye1.sp = Math.sin(P.pitch); eye1.x = P.pos[0]; eye1.y = P.pos[1]; eye1.z = P.pos[2]; }
    function onto(P, p) {
      const { c, s, cp, sp, x, y, z } = eye1, near = P.near, f = P.f, n = p.length; let m = 0, all = true;
      for (let i = 0; i < n; i++) { const v = p[i], dx = v[0] - x, dy = v[1] - y, dz = v[2] - z, h = dx * s + dz * c; VX[i] = dx * c - dz * s; VY[i] = dy * cp - h * sp; const w = VZ[i] = dy * sp + h * cp; if (w <= near) all = false; }
      if (all) { for (let i = 0; i < n; i++) { const k = f / VZ[i]; PX[i] = VX[i] * k; PY[i] = -VY[i] * k; } return n; }
      for (let i = 0; i < n; i++) { const j = i + 1 < n ? i + 1 : 0, a = VZ[i] > near, b = VZ[j] > near; if (a) { const k = f / VZ[i]; PX[m] = VX[i] * k; PY[m++] = -VY[i] * k; } if (a !== b) { const w = near + 0.01, u = (w - VZ[i]) / (VZ[j] - VZ[i]), k = f / w; PX[m] = (VX[i] + (VX[j] - VX[i]) * u) * k; PY[m++] = -(VY[i] + (VY[j] - VY[i]) * u) * k; } }
      return m;
    }
    // The outline of what onto() left, grown by g on every side.
    function path1(c, n, g, more) {
      let A = 0; for (let i = 0, j = n - 1; i < n; j = i++) A += PX[j] * PY[i] - PX[i] * PY[j]; const s = A >= 0 ? g : -g;
      let px = PX[n - 1], py = PY[n - 1], x = PX[0], y = PY[0], l = sqrt((x - px) * (x - px) + (y - py) * (y - py)) || 1, x1 = (y - py) / l, y1 = (px - x) / l; if (!more) c.beginPath();
      for (let i = 0; i < n; i++) { const j = i + 1 < n ? i + 1 : 0, qx = PX[j], qy = PY[j]; l = sqrt((qx - x) * (qx - x) + (qy - y) * (qy - y)) || 1; const x2 = (qy - y) / l, y2 = (x - qx) / l, w = s / max(0.5, 1 + x1 * x2 + y1 * y2); if (i) c.lineTo(x + (x1 + x2) * w, y + (y1 + y2) * w); else c.moveTo(x + (x1 + x2) * w, y + (y1 + y2) * w); x = qx; y = qy; x1 = x2; y1 = y2; }
      c.closePath();
    }
    let view = null; // the part of the stage that is seen, as faces() takes it in `lean`
    // Pieces of one face that follow each other go down as one path: open1 is the face whose path is still open.
    let open1 = null;
    function shut1() { const it = open1; open1 = null; it.c.fillStyle = it.dye(); it.c.fill(); }
    function show(P, g) {
      const it = g.it; if (open1 && open1 !== it) shut1();
      if (it.own) { const q = on2(P, g.p); if (q) it.draw(q); return; } if (!g.cut && !it.mode && !it.p) { it.draw(); return; }
      const n = onto(P, g.cut ? g.p : it.p || g.p); if (n < 3) return; let l = Infinity, r = -Infinity, t = Infinity, u = -Infinity; for (let i = 0; i < n; i++) { const x = PX[i], y = PY[i]; if (x < l) l = x; if (x > r) r = x; if (y < t) t = y; if (y > u) u = y; }
      if (view && (l > view.x1 || r < view.x0 || t > view.y1 || u < view.y0 || (r - l) * (u - t) * view.px * view.px < 2)) return;
      const c = it.c;
      if (it.det) { c.fillStyle = it.dye(); path1(c, n, 0.55); c.fill(); let shut = false; it.det.draw(c, [l, t, r, u], { n, X: PX, Y: PY, clip() { if (shut) return; shut = true; c.save(); path1(c, n, 0.55); c.clip(); } }); if (shut) c.restore(); return; }
      if (it.dye && !it.mode) { path1(c, n, 0.55, open1 !== null); open1 = it; return; }
      if (it.dye) { c.fillStyle = it.dye(); path1(c, n, 0.55); c.globalCompositeOperation = it.mode; c.fill(); c.globalCompositeOperation = 'source-over'; return; }
      c.save(); path1(c, n, 0.55); c.clip(); it.draw(null, [l, t, r, u]); c.restore();
    }
    function paintAll(P, T, items, movers = [], box = null, only = null) {
      view = box; eye1.P = null; look1(P);
      if (!T.nodes.length) return; const S = openAt(T), e = P.pos; turn1++;
      for (const it of items) { const L = T.of.get(it.f); if (L) for (const g of L) if ((!only || only.p[only.pat + g.no]) && (!it.f.bent || !g.q || over(g.q, e) > 0)) { if (g.seen === turn1) putAt(S, g.node, { ...g, it }); else { g.seen = turn1; g.it = it; putAt(S, g.node, g); } } } // two layers may lie on one face
      send(T, movers.filter(m => m), S, 0, null, only?.box);
      readAt(S, e, (L, atom) => { if (atom) L.sort(byFar); for (const g of L) show(P, g); }, M => mixed(P, M), e); if (open1) shut1();
    }
    // The box round all that hangs below each node, of the pieces that may show (p, pat: see only).
    function boxes(T, p, pat, B = new Float64Array(T.nodes.length * 6)) {
      for (let i = 0; i < B.length; i += 6) for (let k = 0; k < 3; k++) { B[i + k] = Infinity; B[i + k + 3] = -Infinity; }
      if (!T.all) { T.all = [...new Set([...T.of.values()].flat())]; for (const g of T.all) g.box = boxOf(g.p); }
      for (const g of T.all) if (!p || p[pat + g.no]) { const b = g.box, o = g.node * 6; for (let k = 0; k < 3; k++) { if (b[k] < B[o + k]) B[o + k] = b[k]; if (b[k + 3] > B[o + k + 3]) B[o + k + 3] = b[k + 3]; } }
      for (let i = T.nodes.length - 1; i > 0; i--) { const u = T.up[i] * 6; if (u >= 0) for (let k = 0; k < 3; k++) { if (B[i * 6 + k] < B[u + k]) B[u + k] = B[i * 6 + k]; if (B[i * 6 + k + 3] > B[u + k + 3]) B[u + k + 3] = B[i * 6 + k + 3]; } }
      return B;
    }
    // One reading of a tree. What is to be painted is put at its nodes (putAt) and in the gaps, the spaces beside a node where no
    // node is (gapAt, id * 2 + side); then readAt goes through it from far to near, down only the branches that hold something.
    // The lists are kept from frame to frame, a set for each reading that is open at the same time.
    let turn1 = 0; const byFar = (a, b) => b.it.d - a.it.d;
    function openAt(T) {
      if (!T.Q) { const N = T.nodes.length; T.Q = new Float64Array(N * 4); T.kid = new Int32Array(N * 2); T.up = new Int32Array(N).fill(-1); T.spare = []; T.nodes.forEach((n, i) => { for (let k = 0; k < 4; k++) T.Q[i * 4 + k] = n.q[k]; T.kid[i * 2] = n.b; T.kid[i * 2 + 1] = n.f; if (n.f >= 0) T.up[n.f] = i; if (n.b >= 0) T.up[n.b] = i; }); T.box = boxes(T); }
      const N = T.nodes.length, S = T.spare.pop() || { T, t: 0, used: new Int32Array(N), full: new Int32Array(N), held: new Int32Array(N * 2), solid: new Int32Array(N), sent: new Int32Array(N), has: new Int32Array(N), L: new Array(N), G: new Array(N * 2), whole: new Array(N), aside: new Array(N) }; S.t++; return S;
    }
    const markAt = (S, id) => { const a = S.used, t = S.t, up = S.T.up; while (id >= 0 && a[id] !== t) { a[id] = t; id = up[id]; } };
    function putAt(S, id, g) { if (S.full[id] !== S.t) { S.full[id] = S.t; markAt(S, id); { const a = S.solid, t = S.t, up = S.T.up; let i = id; while (i >= 0 && a[i] !== t) { a[i] = t; i = up[i]; } } if (S.L[id]) S.L[id].length = 0; else S.L[id] = []; } S.L[id].push(g); }
    function gapAt(S, k, m) { if (S.held[k] !== S.t) { S.held[k] = S.t; markAt(S, k >> 1); S.G[k] = []; } S.G[k].push(m); }
    function readAt(S, e, visit, gap, eye = e) {
      const { t, used, full, held, sent, has, L, G } = S, { Q, kid } = S.T, x = e[0], y = e[1], z = e[2];
      const go = (id, at = 0) => {
        if (has[id] === t && at < S.aside[id].length) { const A = S.aside[id], near = over(A[at], eye) > 0; if (!near) gap(A[at + 1]); go(id, at + 2); if (near) gap(A[at + 1]); return; } // set aside at a wall of its box
        if (sent[id] === t) { gap(S.whole[id]); return; }
        const q = id * 4, near = Q[q] * x + Q[q + 1] * y + Q[q + 2] * z > Q[q + 3] ? 1 : 0, k = id * 2 + 1 - near, a = kid[k], b = kid[k ^ 1];
        if (a >= 0) { if (used[a] === t) go(a); } else if (held[k] === t) gap(G[k]);
        if (full[id] === t) visit(L[id], S.T.nodes[id].atom);
        if (b >= 0) { if (used[b] === t) go(b); } else if (held[k ^ 1] === t) gap(G[k ^ 1]);
      };
      if (used[0] === t) go(0); S.T.spare.push(S);
    }
    // Movers that share a space: the largest one's tree sorts the rest.
    function mixed(P, M) {
      if (M.length === 1) { for (const g of M[0].L) show(P, g); return; }
      { const top = M.filter(m => m.last); if (top.length && top.length < M.length) { mixed(P, M.filter(m => !m.last)); mixed(P, top); return; } } // last: a cloud that lies over all else in its space
      let host = null; for (const m of M) if (m.T && (!host || m.L.length > host.L.length)) host = m; const e = P.pos;
      if (!host) { M.sort((a, b) => hypot(...sub(b.c, e)) - hypot(...sub(a.c, e))); for (const m of M) for (const g of m.L) show(P, g); return; }
      const S = openAt(host.T); for (const g of host.L) putAt(S, g.at1, g);
      send(host.T, M.filter(m => m !== host), S, 0, host, host.box);
      readAt(S, host.eye, L => { for (const g of L) show(P, g); }, M1 => mixed(P, M1), e);
    }
    return { bake, tree, body, spot, shape, patch, group, only, ready, paint: paintAll };
  })();

  kit.canvas.model = { turn, mat, mats, lamps, shadeAt, block, surface, loft, lathe, ball, tube, plate, star, join, move, mirror, over, warp, texture, drawing, grain,
    details, groove, faces, paint, draw, item, depth: depthKit, shadow, outline, spill, pin, sheet, tower, highrise, crate, slab, beams, shine, puff, billow, flames, robot, robotAt, robotLook, robotRig, solidsOf, kaleido, crown, figure, fillLit, clipLit, sew, css,
    fbm, raster, globe, blackHole, lightPath, lens, dotMatrix, vec: { add, sub, dot, cross, norm, mix: mid3, mul, app } };
})(typeof window !== 'undefined' ? window : globalThis);
