// Ryusoulger (2019) · The Long Watch. Rebuilt by Claude (2027-01-01) from the plan agreed with Axel that day: the season key is
// stuck in a sacred stone, and for 65 million years everyone pulls at it. Nobody gets it out, because it is a key: it has to be
// turned. Premise only: a tribe of knights and their dinosaur partners has kept watch over the Earth for 65 million years, since a
// meteor drove the enemy away.
//
// From the end of act 1 the camera never moves again. That is what the drawing is built on: kiln() paints models pixel by pixel
// (depth, relief, soft shade in the corners) into pictures, each made once from the one place the film looks from, and the film
// raises, tumbles and wears away those pictures. What really moves (animals, hands, the key as it turns) is painted live by a
// second kiln. Plain canvas, no WebGL. One clock T runs through the three acts. A unit of the world is a metre: x right, y up,
// z away; the stone stands at the origin and the film's place is EYE.
(function (root) {
  'use strict';
  const { themes, pageLayer, svgEl, lerp, clamp } = root.SentaiKeyTurnKit;
  const { rise, noise, fade, glow, theatre, frac, rgba, lightSet, cover, disc } = root.SentaiKeyTurnKit.canvas;
  const { sin, cos, PI, min, max, floor, ceil, hypot, abs, atan2, sqrt, round, exp, sign, pow } = Math, tau = PI * 2;
  const black = '#000000', white = '#ffffff', sides = [-1, 1], LITE = lightSet(), some = (n, k = 0.5) => LITE ? round(n * k) : n;
  const lazy = f => { let v; return () => v ||= f(); }, list = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const unit = x => x < 0 ? 0 : x > 1 ? 1 : x, go = (t, a, b) => unit((t - a) / (b - a)), soft = u => u * u * (3 - 2 * u), step = (a, b, x) => soft(go(x, a, b));
  const hold = (t, a, b, c, d) => rise(t, a, b) * (1 - rise(t, c, d)), bump = (t, a, b) => t <= a || t >= b ? 0 : sin(PI * (t - a) / (b - a));
  const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], mid = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm = a => { const l = hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const ONE = [1, 0, 0, 0, 1, 0, 0, 0, 1], app = (R, p) => [R[0] * p[0] + R[1] * p[1] + R[2] * p[2], R[3] * p[0] + R[4] * p[1] + R[5] * p[2], R[6] * p[0] + R[7] * p[1] + R[8] * p[2]];
  const mul = (A, B) => { const o = []; for (let r = 0; r < 9; r += 3) for (let c = 0; c < 3; c++) o.push(A[r] * B[c] + A[r + 1] * B[c + 3] + A[r + 2] * B[c + 6]); return o; };
  const spin = (ax, a) => { const c = cos(a), s = sin(a); return ax === 0 ? [1, 0, 0, 0, c, -s, 0, s, c] : ax === 1 ? [c, 0, s, 0, 1, 0, -s, 0, c] : [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const turn = (x = 0, y = 0, z = 0) => mul(spin(1, y), mul(spin(0, x), spin(2, z)));
  // The turn that lays the y axis along d.
  const along = d => { const Y = norm(d), q = abs(Y[1]) > 0.95 ? [0, 0, 1] : [0, 1, 0], X = norm(cross(Y, q)), Z = cross(X, Y); return [X[0], Y[0], Z[0], X[1], Y[1], Z[1], X[2], Y[2], Z[2]]; };
  // From one turn to another, by their y and z sides.
  const blendR = (A, B, u) => { const y = norm(mid([A[1], A[4], A[7]], [B[1], B[4], B[7]], u)), z0 = mid([A[2], A[5], A[8]], [B[2], B[5], B[8]], u), x = norm(cross(y, z0)), z = cross(x, y); return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]; };
  function route(keys) { // a smooth path through [t, [numbers]] keys
    return t => {
      const n = keys.length; if (t <= keys[0][0]) return keys[0][1]; if (t >= keys[n - 1][0]) return keys[n - 1][1];
      let i = 0; while (t > keys[i + 1][0]) i++;
      const [t1, b] = keys[i], [t2, d] = keys[i + 1], [t0, a] = keys[i - 1] || [2 * t1 - t2, b], [t3, e] = keys[i + 2] || [2 * t2 - t1, d], h = t2 - t1, u = (t - t1) / h, u2 = u * u, u3 = u2 * u;
      return b.map((v, k) => { const m1 = i ? (d[k] - a[k]) / (t2 - t0) * h : 0, m2 = i < n - 2 ? (e[k] - v) / (t3 - t1) * h : 0; return (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * m1 + (3 * u2 - 2 * u3) * d[k] + (u3 - u2) * m2; });
    };
  }

  // ---- Noise in space: one table, read smoothly. ----
  const NT = new Float32Array(32768); for (let i = 0; i < 32768; i++) NT[i] = frac(sin(i * 12.9898 + 4.1) * 43758.5453);
  function n3(x, y, z) {
    const i = floor(x), j = floor(y), k = floor(z); let u = x - i, v = y - j, w = z - k; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w);
    const a = i & 31, b = (i + 1) & 31, c = (j & 31) << 5, d = ((j + 1) & 31) << 5, e = (k & 31) << 10, f = ((k + 1) & 31) << 10;
    const p = NT[a | c | e], q = NT[a | d | e], r = NT[a | c | f], s = NT[a | d | f], p1 = p + (NT[b | c | e] - p) * u, q1 = q + (NT[b | d | e] - q) * u, r1 = r + (NT[b | c | f] - r) * u, s1 = s + (NT[b | d | f] - s) * u, m = p1 + (q1 - p1) * v;
    return m + (r1 + (s1 - r1) * v - m) * w;
  }
  const fbm = (x, y, z) => 0.55 * n3(x, y, z) + 0.3 * n3(x * 2.1 + 7, y * 2.1, z * 2.1) + 0.15 * n3(x * 4.3, y * 4.3 + 3, z * 4.3);
  const lin = h => [1, 3, 5].map(i => pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.2));
  const LUT = new Uint8Array(4097); for (let i = 0; i <= 4096; i++) { const x = i / 1024, y = x * (1 + x / 9) / (1 + x * 0.62); LUT[i] = min(255, round(255 * pow(y * 1.22, 1 / 2.2))); }

  // ---- Models: points with a direction and a place on the surface (u, v), three to a face, a material to a face. ----
  class Model {
    constructor() { this.P = []; this.N = []; this.U = []; this.I = []; this.M = []; }
    get n() { return this.P.length / 3; }
    v(p, n, u = 0, v = 0) { this.P.push(p[0], p[1], p[2]); this.N.push(n[0], n[1], n[2]); this.U.push(u, v); return this.P.length / 3 - 1; }
    t(a, b, c, m) { this.I.push(a, b, c); this.M.push(m); }
    // A flat face with its corners in order.
    flat(pts, m, uv) { const n = norm(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0]))), i = pts.map((p, k) => this.v(p, n, ...(uv?.[k] || [0, 0]))); for (let k = 1; k < i.length - 1; k++) this.t(i[0], i[k], i[k + 1], m); return this; }
    // A smooth sheet p(u, v), u and v from 0 to 1.
    surf(nu, nv, p, m) {
      const g = [], o = this.n; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) g.push(p(i / nu, j / nv));
      const at = (i, j) => g[j * (nu + 1) + i], d0 = g[0], shut = hypot(...sub(at(nu, nv >> 1), at(0, nv >> 1))) < 1e-4;
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
        const a = shut && i === 0 ? at(nu - 1, j) : at(max(0, i - 1), j), b = shut && i === nu ? at(1, j) : at(min(nu, i + 1), j), c = at(i, max(0, j - 1)), d = at(i, min(nv, j + 1)); let n = cross(sub(b, a), sub(d, c));
        if (hypot(...n) < 1e-9) { const q = j < nv / 2 ? sub(at(i, 0), at(i, min(nv, 2))) : sub(at(i, nv), at(i, max(0, nv - 2))), e = at((i + (nu >> 1)) % (nu + 1), j < nv / 2 ? 1 : nv - 1), h = sub(at(i, j < nv / 2 ? 1 : nv - 1), e); n = add(q, h, -dot(q, h) / (dot(h, h) || 1)); const mm = cross(sub(at(min(nu, i + 1), j < nv / 2 ? 1 : nv - 1), at(max(0, i - 1), j < nv / 2 ? 1 : nv - 1)), sub(at(i, min(nv, j + 1)), at(i, max(0, j - 1)))); if (dot(n, mm) < 0) n = n.map(v => -v); }
        this.v(at(i, j), norm(n), i / nu, j / nv);
      }
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = o + j * (nu + 1) + i, b = a + 1, c = a + nu + 1, e = c + 1; this.t(a, b, c, m); this.t(b, e, c, m); }
      return this;
    }
    // A pipe along points, its thickness r(u) or a number; rings: across.
    tube(pts, r, n, m, { caps = false } = {}) {
      const L = pts.length - 1, R = typeof r === 'number' ? () => r : r; let X = null; const fr = pts.map((p, i) => { const d = norm(sub(pts[min(L, i + 1)], pts[max(0, i - 1)])); if (!X) { X = norm(cross(d, abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])); } X = norm(add(X, d, -dot(X, d))); return [X, cross(d, X)]; });
      this.surf(n, L, (u, v) => { const i = round(v * L), a = -u * tau, [A, B] = fr[i], q = R(v), o = typeof q === 'number'; return add(add(pts[i], A, cos(a) * (o ? q : q[0])), B, sin(a) * (o ? q : q[1])); }, m);
      if (caps) for (const i of [0, L]) { const q0 = R(i / L), q = typeof q0 === 'number' ? q0 : q0[0], ring = list(n, k => add(add(pts[i], fr[i][0], cos(k / n * tau) * q), fr[i][1], sin(k / n * tau) * q)); this.flat(i ? ring : ring.reverse(), m); }
      return this;
    }
    // A box about its middle with its edges cut off.
    box(w, h, d, m, { at = [0, 0, 0], R = ONE, cut = min(w, h, d) * 0.08 } = {}) {
      const s = [w / 2, h / 2, d / 2], P = q => add(at, app(R, q)), c = cut;
      for (let a = 0; a < 3; a++) { const b = (a + 1) % 3, e = (a + 2) % 3; for (const g of sides) { const q = (x, y) => { const p = [0, 0, 0]; p[a] = g * s[a]; p[b] = x * (s[b] - c); p[e] = y * (s[e] - c); return P(p); }, f = [q(-1, -1), q(1, -1), q(1, 1), q(-1, 1)]; this.flat(g > 0 ? f : f.reverse(), m); } }
      if (c) for (let a = 0; a < 3; a++) { const b = (a + 1) % 3, e = (a + 2) % 3; for (const g of sides) for (const k of sides) { const q = (z, o) => { const p = [0, 0, 0]; p[a] = z * (s[a] - c); p[b] = g * (s[b] - (o ? c : 0)); p[e] = k * (s[e] - (o ? 0 : c)); return P(p); }, f = [q(-1, 0), q(1, 0), q(1, 1), q(-1, 1)]; this.flat(g * k > 0 ? f.reverse() : f, m); } }
      return this;
    }
    ball(at, r, n, m, R = ONE) { const q = typeof r === 'number' ? [r, r, r] : r; return this.surf(n, max(4, n >> 1), (u, v) => { const a = -u * tau, b = PI * (v - 0.5); return add(at, app(R, [q[0] * cos(b) * cos(a), q[1] * sin(b), q[2] * cos(b) * sin(a)])); }, m); }
    join(o, R = ONE, at = [0, 0, 0], s = 1) { const k = this.n; for (let i = 0; i < o.P.length; i += 3) { const p = app(R, [o.P[i] * s, o.P[i + 1] * s, o.P[i + 2] * s]), n = app(R, [o.N[i], o.N[i + 1], o.N[i + 2]]); this.P.push(p[0] + at[0], p[1] + at[1], p[2] + at[2]); this.N.push(...n); } for (const u of o.U) this.U.push(u); for (const i of o.I) this.I.push(i + k); for (const m of o.M) this.M.push(m); return this; }
  }

  // ---- The kiln. open(view) clears it, put(model, R, at, s) adds a model, fire(light) gives its pixels. ----
  // A view is { e: eye, r, u, w: right, up, ahead, f, cx, cy, W, H }: f and the middle in its own pixels.
  // A material is { tex(o, x, y, z, u, v, nx, ny, nz), relief, keep, cut }: tex() gets the place on the model and sets o = [red,
  // green, blue, height in metres, shine, glow].
  let blank = null;
  function kiln() {
    let V, W = 0, H = 0, IZ, TI, Nx, Ny, Nz, Ar, Ag, Ab, Hh, Sh, Gl, nv = 0, nt = 0, cap = 4096, tcap = 8192;
    let SX = new Float32Array(cap), SY = new Float32Array(cap), SZ = new Float32Array(cap), OP = new Float32Array(cap * 3), ON = new Float32Array(cap * 3), OU = new Float32Array(cap * 2), TV = new Int32Array(tcap * 3), TM = [], TS = new Int8Array(tcap);
    const more = (a, n) => { const b = new a.constructor(n); b.set(a); return b; }, NEAR = 0.05, o = new Float64Array(8);
    let x0, x1, y0, y1;
    function open(view) {
      V = view; if (V.W * V.H > (IZ?.length || 0)) { const n = ceil(V.W * V.H * 1.05); IZ = new Float32Array(n); TI = new Int32Array(n); Nx = new Float32Array(n); Ny = new Float32Array(n); Nz = new Float32Array(n); Ar = new Float32Array(n); Ag = new Float32Array(n); Ab = new Float32Array(n); Hh = new Float32Array(n); Sh = new Float32Array(n); Gl = new Float32Array(n); }
      W = V.W; H = V.H; IZ.fill(0, 0, W * H); nv = nt = 0; wid = -1; TM.length = 0; x0 = W; y0 = H; x1 = y1 = -1; return K;
    }
    function put(M, R = ONE, at = [0, 0, 0], s = 1) {
      const P = M.P, N = M.N, U = M.U, I = M.I, n = P.length / 3, base = nv, { e, r, u, w, f, cx, cy } = V;
      if (nv + n + 64 > cap) { cap = (nv + n + 64) * 2; SX = more(SX, cap); SY = more(SY, cap); SZ = more(SZ, cap); OP = more(OP, cap * 3); ON = more(ON, cap * 3); OU = more(OU, cap * 2); }
      if (nt + I.length / 3 * 2 + 64 > tcap) { tcap = (nt + I.length / 3 * 2 + 64) * 2; TV = more(TV, tcap * 3); TS = more(TS, tcap); }
      for (let i = 0, j = nv * 3, k = nv; i < n * 3; i += 3, j += 3, k++) {
        const a = P[i] * s, b = P[i + 1] * s, c = P[i + 2] * s, X = R[0] * a + R[1] * b + R[2] * c + at[0] - e[0], Y = R[3] * a + R[4] * b + R[5] * c + at[1] - e[1], Zz = R[6] * a + R[7] * b + R[8] * c + at[2] - e[2];
        const z = X * w[0] + Y * w[1] + Zz * w[2]; SZ[k] = z; SX[k] = X * r[0] + Y * r[1] + Zz * r[2]; SY[k] = X * u[0] + Y * u[1] + Zz * u[2]; if (z > NEAR) { SX[k] = cx + f * SX[k] / z; SY[k] = cy - f * SY[k] / z; }
        OP[j] = P[i]; OP[j + 1] = P[i + 1]; OP[j + 2] = P[i + 2]; const p = N[i], q = N[i + 1], t = N[i + 2]; ON[j] = R[0] * p + R[1] * q + R[2] * t; ON[j + 1] = R[3] * p + R[4] * q + R[5] * t; ON[j + 2] = R[6] * p + R[7] * q + R[8] * t;
      }
      for (let i = 0, j = nv * 2; i < n * 2; i++, j++) OU[j] = U[i]; nv += n;
      for (let i = 0, k = 0; i < I.length; i += 3, k++) { const a = base + I[i], b = base + I[i + 1], c = base + I[i + 2], q = (SZ[a] > NEAR) + (SZ[b] > NEAR) + (SZ[c] > NEAR); if (q === 3) tri(a, b, c, M.M[k]); else if (q) clip([a, b, c], M.M[k]); }
      return K;
    }
    // A face that runs past the lens is cut there. Points behind it are still in lens units (see put).
    function clip(t, m) {
      const { f, cx, cy } = V, out = [];
      for (let i = 0; i < 3; i++) {
        const a = t[i], b = t[(i + 1) % 3], A = SZ[a] > NEAR, B = SZ[b] > NEAR; if (A) out.push(a); if (A === B) continue;
        const lens = k => SZ[k] > NEAR ? [(SX[k] - cx) * SZ[k] / f, (cy - SY[k]) * SZ[k] / f] : [SX[k], SY[k]], p = lens(a), q = lens(b), g = (NEAR * 1.001 - SZ[a]) / (SZ[b] - SZ[a]), k = nv++;
        if (nv + 8 > cap) { cap *= 2; SX = more(SX, cap); SY = more(SY, cap); SZ = more(SZ, cap); OP = more(OP, cap * 3); ON = more(ON, cap * 3); OU = more(OU, cap * 2); }
        SZ[k] = NEAR * 1.001; SX[k] = cx + f * lerp(p[0], q[0], g) / SZ[k]; SY[k] = cy - f * lerp(p[1], q[1], g) / SZ[k]; for (let j = 0; j < 3; j++) { OP[k * 3 + j] = lerp(OP[a * 3 + j], OP[b * 3 + j], g); ON[k * 3 + j] = lerp(ON[a * 3 + j], ON[b * 3 + j], g); } for (let j = 0; j < 2; j++) OU[k * 2 + j] = lerp(OU[a * 2 + j], OU[b * 2 + j], g);
      }
      for (let i = 1; i < out.length - 1; i++) tri(out[0], out[i], out[i + 1], m);
    }
    function tri(a, b, c, m) {
      const ax = SX[a], ay = SY[a], bx = SX[b], by = SY[b], dx = SX[c], dy = SY[c], D = (bx - ax) * (dy - ay) - (dx - ax) * (by - ay); if (abs(D) < 1e-6) return; if (m.solid && D < 0) return;
      const l = max(0, ceil(min(ax, bx, dx) - 0.5)), r = min(W - 1, floor(max(ax, bx, dx) - 0.5)), t = max(0, ceil(min(ay, by, dy) - 0.5)), g = min(H - 1, floor(max(ay, by, dy) - 0.5)); if (l > r || t > g) return;
      const id = nt++; TV[id * 3] = a; TV[id * 3 + 1] = b; TV[id * 3 + 2] = c; TM[id] = m; TS[id] = D > 0 || m.keep ? 1 : -1;
      const ia = 1 / SZ[a], ib = 1 / SZ[b], ic = 1 / SZ[c], k = 1 / D, zx = ((ib - ia) * (dy - ay) - (ic - ia) * (by - ay)) * k, zy = ((ic - ia) * (bx - ax) - (ib - ia) * (dx - ax)) * k, z0 = ia - zx * ax - zy * ay;
      // Three edges, each a straight line in x for a row.
      const ex = [ax, bx, dx], ey = [ay, by, dy], cut = m.cut; if (l < x0) x0 = l; if (r > x1) x1 = r; if (t < y0) y0 = t; if (g > y1) y1 = g;
      for (let y = t; y <= g; y++) {
        const Y = y + 0.5; let p = 1e9, q = -1e9; for (let i = 0, j = 2; i < 3; j = i++) { const y8 = ey[j], y9 = ey[i]; if (y8 <= Y !== y9 <= Y) { const x = ex[j] + (Y - y8) / (y9 - y8) * (ex[i] - ex[j]); if (x < p) p = x; if (x > q) q = x; } }
        const xa = max(l, ceil(p - 0.5)), xb = min(r, ceil(q - 0.5) - 1); let i = y * W + xa, z = z0 + zy * Y + zx * (xa + 0.5);
        for (let x = xa; x <= xb; x++, i++, z += zx) if (z > IZ[i]) { if (cut && gone(id, x, y, cut)) continue; IZ[i] = z; TI[i] = id; }
      }
    }
    let wa = 0, wb = 0, wc = 0;
    let wid = -1, wax = 0, way = 0, q1 = 0, q2 = 0, r1 = 0, r2 = 0, za = 0, zb = 0, zc = 0; // what the last face gave is kept for its next pixel
    function weigh(id, x, y) {
      if (id !== wid) { wid = id; const a = TV[id * 3], b = TV[id * 3 + 1], c = TV[id * 3 + 2]; wax = SX[a]; way = SY[a]; const bx = SX[b] - wax, by = SY[b] - way, dx = SX[c] - wax, dy = SY[c] - way, D = 1 / (bx * dy - dx * by); q1 = dy * D; q2 = -dx * D; r1 = -by * D; r2 = bx * D; za = 1 / SZ[a]; zb = 1 / SZ[b]; zc = 1 / SZ[c]; }
      const X = x + 0.5 - wax, Y = y + 0.5 - way; let q = X * q1 + Y * q2, r = X * r1 + Y * r2; q = q < 0 ? 0 : q > 1 ? 1 : q; r = r < 0 ? 0 : r > 1 - q ? 1 - q : r; wa = (1 - q - r) * za; wb = q * zb; wc = r * zc; const s = 1 / (wa + wb + wc); wa *= s; wb *= s; wc *= s;
    }
    function gone(id, x, y, cut) { weigh(id, x, y); const a = TV[id * 3], b = TV[id * 3 + 1], c = TV[id * 3 + 2], g = (T, n, j) => T[a * n + j] * wa + T[b * n + j] * wb + T[c * n + j] * wc; return cut(g(OP, 3, 0), g(OP, 3, 1), g(OP, 3, 2), g(OU, 2, 0), g(OU, 2, 1)); }
    // Light: { sun: [x, y, z] toward it, sunC, sky, ground (colours as light), rim, ao, pts: [{ at, c, r }], fog: [colour, from, length] }
    function* fire(L, { rows = 24, plain = false, shade = null } = {}) {
      if (x1 < x0) return null; const l = max(0, x0 - 1), t = max(0, y0 - 1), w = min(W - 1, x1 + 1) - l + 1, h = min(H - 1, y1 + 1) - t + 1, im = (blank ||= document.createElement('canvas').getContext('2d')).createImageData(w, h), D = new Uint32Array(im.data.buffer), { e, r: vr, u: vu, w: vw, f, cx, cy } = V;
      for (let y = t; y < t + h; y++) {
        if ((y - t) % rows === rows - 1) yield;
        for (let x = l, i = y * W + l; x < l + w; x++, i++) {
          if (!IZ[i]) continue; const id = TI[i], m = TM[id]; weigh(id, x, y); const a = TV[id * 3], b = TV[id * 3 + 1], c = TV[id * 3 + 2], a3 = a * 3, b3 = b * 3, c3 = c * 3, s = TS[id];
          let nx = (ON[a3] * wa + ON[b3] * wb + ON[c3] * wc) * s, ny = (ON[a3 + 1] * wa + ON[b3 + 1] * wb + ON[c3 + 1] * wc) * s, nz = (ON[a3 + 2] * wa + ON[b3 + 2] * wb + ON[c3 + 2] * wc) * s; const q = 1 / (sqrt(nx * nx + ny * ny + nz * nz) || 1); nx *= q; ny *= q; nz *= q;
          o[3] = o[4] = o[5] = 0; m.tex(o, OP[a3] * wa + OP[b3] * wb + OP[c3] * wc, OP[a3 + 1] * wa + OP[b3 + 1] * wb + OP[c3 + 1] * wc, OP[a3 + 2] * wa + OP[b3 + 2] * wb + OP[c3 + 2] * wc, OU[a * 2] * wa + OU[b * 2] * wb + OU[c * 2] * wc, OU[a * 2 + 1] * wa + OU[b * 2 + 1] * wb + OU[c * 2 + 1] * wc, nx, ny, nz);
          Ar[i] = o[0]; Ag[i] = o[1]; Ab[i] = o[2]; Hh[i] = o[3]; Sh[i] = o[4]; Gl[i] = o[5]; Nx[i] = nx; Ny[i] = ny; Nz[i] = nz;
        }
      }
      yield;
      const { sun, sunC, sky, ground, rim = 0.1, ao = 0.5, pts = [], fog } = L, np = pts.length, taps = plain ? 0 : LITE ? 7 : 12, TX = [], TY = []; for (let k = 0; k < taps; k++) { const q = k * 2.4, d = sqrt((k + 0.7) / taps); TX.push(cos(q) * d); TY.push(sin(q) * d); }
      for (let y = t; y < t + h; y++) {
        if ((y - t) % rows === rows - 1) yield;
        for (let x = l, i = y * W + l, j = (y - t) * w; x < l + w; x++, i++, j++) {
          const iz = IZ[i]; if (!iz) continue; const z = 1 / iz, px = (x + 0.5 - cx) / f * z, py = (cy - y - 0.5) / f * z, X = e[0] + vr[0] * px + vu[0] * py + vw[0] * z, Y = e[1] + vr[1] * px + vu[1] * py + vw[1] * z, Zz = e[2] + vr[2] * px + vu[2] * py + vw[2] * z;
          let nx = Nx[i], ny = Ny[i], nz = Nz[i], occ = 1; const mpp = z / f;
          if (!plain && x > 0 && y > 0 && x < W - 1 && y < H - 1) {
            const h0 = Hh[i], lo = iz * 0.97, hi = iz * 1.03, n1 = IZ[i + 1], n2 = IZ[i - 1], n3b = IZ[i - W], n4 = IZ[i + W], dh = (n1 > lo && n1 < hi ? Hh[i + 1] - h0 : 0) + (n2 > lo && n2 < hi ? h0 - Hh[i - 1] : 0), dv = (n3b > lo && n3b < hi ? Hh[i - W] - h0 : 0) + (n4 > lo && n4 < hi ? h0 - Hh[i + W] : 0);
            if (dh || dv) { const q = 0.5 / mpp, a = clamp(dh * q, -1.6, 1.6), b = clamp(dv * q, -1.6, 1.6), vn = vr[0] * nx + vr[1] * ny + vr[2] * nz, un = vu[0] * nx + vu[1] * ny + vu[2] * nz; nx -= a * (vr[0] - vn * nx) + b * (vu[0] - un * nx); ny -= a * (vr[1] - vn * ny) + b * (vu[1] - un * ny); nz -= a * (vr[2] - vn * nz) + b * (vu[2] - un * nz); const g = 1 / sqrt(nx * nx + ny * ny + nz * nz); nx *= g; ny *= g; nz *= g; }
            const R = clamp(ao / mpp, 2.5, 46); let k0 = 0;
            for (let k = 0; k < taps; k++) { const xx = (x + TX[k] * R) | 0, yy = (y + TY[k] * R) | 0; if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue; const zz = IZ[yy * W + xx]; if (!zz) continue; const Z = 1 / zz, qx = (xx + 0.5 - cx) / f * Z - px, qy = (cy - yy - 0.5) / f * Z - py, qz = Z - z, dx = vr[0] * qx + vu[0] * qy + vw[0] * qz, dy = vr[1] * qx + vu[1] * qy + vw[1] * qz, dz = vr[2] * qx + vu[2] * qy + vw[2] * qz, d2 = dx * dx + dy * dy + dz * dz, d = (dx * nx + dy * ny + dz * nz) / sqrt(d2 + 1e-6); if (d > 0.12) k0 += (d - 0.12) / (1 + d2 / (ao * ao)); }
            occ = max(0.16, 1 - 2.1 * k0 / taps);
          }
          const far = 1 / sqrt(px * px + py * py + z * z), ex = (e[0] - X) * far, ey = (e[1] - Y) * far, ez = (e[2] - Zz) * far, face = nx * ex + ny * ey + nz * ez, sh = Sh[i];
          let d = (nx * sun[0] + ny * sun[1] + nz * sun[2] + 0.12) / 1.12; d = d < 0 ? 0 : d; const own = shade ? shade(X, Y, Zz, nx, ny, nz) : 1, up = ny * 0.5 + 0.5, rm = pow(1 - (face < 0 ? 0 : face), 3) * rim; d *= (0.45 + 0.55 * occ) * own;
          let lr = sunC[0] * d + (ground[0] + (sky[0] - ground[0]) * up) * occ + sky[0] * rm, lg = sunC[1] * d + (ground[1] + (sky[1] - ground[1]) * up) * occ + sky[1] * rm, lb = sunC[2] * d + (ground[2] + (sky[2] - ground[2]) * up) * occ + sky[2] * rm, sr = 0, sg = 0, sb = 0;
          if (sh > 0) { const hx = sun[0] + ex, hy = sun[1] + ey, hz = sun[2] + ez, hl = 1 / sqrt(hx * hx + hy * hy + hz * hz); let q = (nx * hx + ny * hy + nz * hz) * hl; if (q > 0) { q = pow(q, 30) * sh * 1.4 * own; sr += sunC[0] * q; sg += sunC[1] * q; sb += sunC[2] * q; } const rf = 2 * face, ry = rf * ny - ey, g = (ry * 0.5 + 0.5) * sh * 0.5 * occ; sr += sky[0] * g; sg += sky[1] * g; sb += sky[2] * g; }
          for (let k = 0; k < np; k++) { const p = pts[k], dx = p.at[0] - X, dy = p.at[1] - Y, dz = p.at[2] - Zz, d2 = dx * dx + dy * dy + dz * dz, g = 1 / sqrt(d2), n = (nx * dx + ny * dy + nz * dz) * g; let q = (n + 0.25) / 1.25; if (q <= 0) continue; const fall = (0.35 + 0.65 * occ) / (1 + d2 / (p.r * p.r)); q *= fall; lr += p.c[0] * q; lg += p.c[1] * q; lb += p.c[2] * q; if (sh > 0) { const hx = dx * g + ex, hy = dy * g + ey, hz = dz * g + ez, s2 = (nx * hx + ny * hy + nz * hz) / sqrt(hx * hx + hy * hy + hz * hz); if (s2 > 0) { const v = pow(s2, 26) * sh * fall * 1.6; sr += p.c[0] * v; sg += p.c[1] * v; sb += p.c[2] * v; } } }
          const gw = Gl[i]; let R1 = Ar[i] * (lr + gw) + sr, G1 = Ag[i] * (lg + gw) + sg, B1 = Ab[i] * (lb + gw) + sb;
          if (fog) { const q = z < fog[1] ? 0 : 1 - exp((fog[1] - z) / fog[2]); R1 += (fog[0][0] - R1) * q; G1 += (fog[0][1] - G1) * q; B1 += (fog[0][2] - B1) * q; }
          R1 *= 1024; G1 *= 1024; B1 *= 1024; D[j] = 0xff000000 | LUT[B1 > 4096 ? 4096 : B1 | 0] << 16 | LUT[G1 > 4096 ? 4096 : G1 | 0] << 8 | LUT[R1 > 4096 ? 4096 : R1 | 0];
        }
      }
      return { im, l, t, w, h };
    }
    const K = { open, put, fire, now: (L, o2) => { const g = fire(L, { ...o2, rows: 1e9 }); let q; do q = g.next(); while (!q.done); return q.value; } };
    return K;
  }

  // ---- What things are made of. ----
  const put3 = (o, c, k) => { o[0] = c[0] * k; o[1] = c[1] * k; o[2] = c[2] * k; }, blend3 = (o, c, u) => { o[0] += (c[0] - o[0]) * u; o[1] += (c[1] - o[1]) * u; o[2] += (c[2] - o[2]) * u; };
  const C = { rock: lin('#8d8577'), rockD: lin('#4f4a45'), rockW: lin('#b9ab92'), moss: lin('#5f7d2c'), mossD: lin('#2f4a1c'), ochre: lin('#a5401c'), gold: lin('#f0b53a'), lime: lin('#cdbf9f'), limeD: lin('#9b8c70'), slate: lin('#6c7078'), wood: lin('#7d5a38'), woodD: lin('#45301f'), old: lin('#8f8878'), straw: lin('#b79550'), leaf: lin('#4f8a34'), leafD: lin('#21491f'), bark: lin('#5f4a3a'), snow: lin('#e9f2fb'), mud: lin('#6a5240'), red: lin('#b3352a'), iron: lin('#5a5f66') };
  const gritty = (o, x, y, z, k, a) => { const q = n3(x * k, y * k, z * k); o[0] *= 1 + a * (q - 0.5); o[1] *= 1 + a * (q - 0.5); o[2] *= 1 + a * (q - 0.5); return q; };
  const stoneM = (c, d, { k = 1, relief = 0.05, s = 0.05 } = {}) => ({ tex(o, x, y, z) { const a = fbm(x * 1.3 * k, y * 1.3 * k, z * 1.3 * k), b = fbm(x * 5 * k + 9, y * 5 * k, z * 5 * k); put3(o, c, 0.75 + 0.5 * b); blend3(o, d, step(0.5, 0.8, a) * 0.6); o[3] = relief * (a * 1.4 + b * 0.7); o[4] = s; } });
  // Wood: its grain runs along axis a of the model.
  const woodM = (c, d, a = 1, { s = 0.04 } = {}) => ({ tex(o, x, y, z) { const l = a === 0 ? x : a === 1 ? y : z, p = a === 0 ? y : x, q = a === 2 ? y : z, g = n3(p * 16, q * 16, l * 1.1), h = n3(p * 46, q * 46, l * 2.4); put3(o, c, 0.7 + 0.6 * h); blend3(o, d, step(0.4, 0.75, g) * 0.75); o[3] = 0.018 * g + 0.006 * h; o[4] = s; } });
  const plain = (c, s = 0, glow1 = 0) => ({ tex(o) { o[0] = c[0]; o[1] = c[1]; o[2] = c[2]; o[4] = s; o[5] = glow1; } });
  const metalM = (c, s = 1) => ({ tex(o, x, y, z) { put3(o, c, 0.8 + 0.3 * n3(x * 9, y * 9, z * 9)); o[4] = s; } });

  // ---- The sacred stone. Its outline is a function, so everything that lies on it (moss, paint, gold, ice) follows it. ----
  const SLOT = [0, 0, -0.1]; // where the blade goes in
  const FACETS = [[0.05, 1, 0.1, 1.86], [0, 1, 0, 1.94], ...list(17, i => { const a = i * 2.4 + 0.5, b = 0.12 + 0.95 * noise(i * 3.7 + 2), n = [cos(b) * cos(a), sin(b), cos(b) * sin(a)]; return [...n, hypot(n[0] * 2.05, n[1] * 2.0, n[2] * 1.45) * (0.86 + 0.1 * noise(i * 1.9))]; })];
  const rockP = (u, v) => {
    const a = -u * tau, q = pow(v, 0.9) * PI / 2, d = [cos(q) * cos(a), sin(q), cos(q) * sin(a)]; let s = 0; for (const [x, y, z, k] of FACETS) { const g = d[0] * x + d[1] * y + d[2] * z; if (g > 0.05) s += pow(g / k, 22); }
    const t = pow(s, -1 / 22) * (1 + 0.16 * (fbm(d[0] * 2.2 + 3, d[1] * 2.2 + 1, d[2] * 2.2 + 8) - 0.5) + 0.07 * (n3(d[0] * 7, d[1] * 7, d[2] * 7) - 0.5)); return [d[0] * t, d[1] * t - 0.06, d[2] * t];
  };
  // The seam where it will open: a crooked line down the front.
  const seamX = y => 0.13 * (n3(y * 2.3 + 40, 3, 1) - 0.5) + 0.05 * (n3(y * 8 + 3, 3, 9) - 0.5);
  const rockTex = (o, x, y, z) => {
    const a = fbm(x * 1.5, y * 1.5, z * 1.5), b = fbm(x * 6 + 4, y * 6, z * 6), st = n3(x * 0.9, y * 8 + 3 * a + x * 1.2, z * 0.9); put3(o, C.rock, 0.62 + 0.72 * b); blend3(o, C.rockW, step(0.48, 0.75, st) * 0.55); blend3(o, C.rockD, step(0.52, 0.7, a) * 0.55);
    const cr = abs(n3(x * 1.3 + 11, y * 2.6, z * 1.3) - 0.5), k = 1 - unit(cr / 0.014); blend3(o, C.rockD, 0.7 * k); o[3] = 0.1 * a + 0.055 * b + 0.05 * st - 0.02 * k;
    if (z < 0.2) { const d = abs(x - seamX(y)); if (d < 0.05) { const q = 1 - d / 0.05; blend3(o, C.rockD, q * 0.85); o[3] -= 0.06 * q; } }
    // The worn lip of the slot.
    const sx = abs(x) / 0.26, sz = abs(z - SLOT[2]) / 0.085; if (y > 1.5 && sx < 1.5 && sz < 2) { const q = 1 - unit((max(sx, sz) - 0.9) / 0.35); blend3(o, [0.012, 0.01, 0.01], q); o[3] -= 0.07 * q; } o[4] = 0.06;
  };
  const halfCut = s => (x, y, z) => s * (x - (z < 0.55 ? seamX(y) : 0)) < 0;
  const rockM = { tex: rockTex }, rockHalf = s => ({ tex: rockTex, cut: halfCut(s) });
  const rockMesh = m => new Model().surf(LITE ? 56 : 84, LITE ? 24 : 36, rockP, m);
  // A skin over the stone, lifted by h and kept where keepIt(x, y, z) says so.
  const skin = (h, tex, keepIt) => { const M = new Model(); M.surf(LITE ? 56 : 84, LITE ? 24 : 36, (u, v) => { const p = rockP(u, v), n = norm([p[0] / 4, p[1] / 2.3, p[2] / 1.8]); return add(p, n, typeof h === 'function' ? h(...p) : h); }, { tex, cut: (x, y, z) => !keepIt(x, y, z) }); return M; };

  // ---- The season key, modelled from its own drawing: bow, raised visor and guards, collar and blade. ----
  const KEYS = 0.0044, KW = 480, KH = 1090; // metres to a unit of the drawing
  const keyDraw = lazy(() => root.SentaiKeyTurnKit.canvas.model.drawing(root.SentaiKeys.renderKey('ryusoulger', 'after'), KW, KH)); let keyPix = null;
  const keyReady = () => { if (keyPix) return true; const p = keyDraw(); if (!p.width) return false; const cv = document.createElement('canvas'); cv.width = KW; cv.height = KH; const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(p, 0, 0); const d = g.getImageData(0, 0, KW, KH).data; if (!d[(200 * KW + 240) * 4 + 3]) return false; keyPix = new Float32Array(KW * KH * 4); for (let i = 0; i < d.length; i++) keyPix[i] = i % 4 === 3 ? d[i] / 255 : pow(d[i] / 255, 2.2); return true; };
  const pathPts = d => { // the drawing's outlines as points
    const out = []; let q = [], x = 0, y = 0; const T = d.match(/[MLQHVZ]|-?[\d.]+/g); let i = 0, c; const n = () => +T[i++];
    while (i < T.length) { if (/[A-Z]/.test(T[i])) c = T[i++]; if (c === 'Z') { if (q.length) out.push(q); q = []; continue; } if (c === 'M' || c === 'L') { x = n(); y = n(); q.push([x, y]); if (c === 'M') c = 'L'; } else if (c === 'H') { x = n(); q.push([x, y]); } else if (c === 'V') { y = n(); q.push([x, y]); } else if (c === 'Q') { const a = n(), b = n(), e = n(), f = n(); for (let k = 1; k <= 7; k++) { const u = k / 7; q.push([(1 - u) ** 2 * x + 2 * u * (1 - u) * a + u * u * e, (1 - u) ** 2 * y + 2 * u * (1 - u) * b + u * u * f]); } x = e; y = f; } }
    return out.map(p => p.filter((a, k) => { const b = p[(k + 1) % p.length]; return hypot(a[0] - b[0], a[1] - b[1]) > 0.5; }));
  };
  const keyAt = (x, y, z) => [(x - 120) * KEYS, (254 - y) * KEYS, z]; // y 0 at the collar, the bow above it
  const keyTex = { tex(o, x, y, z, u, v, nx, ny, nz) { const i = clamp(round((x / KEYS + 120) * 2), 2, KW - 3), j = clamp(round((254 - y / KEYS) * 2), 2, KH - 3); let k = (j * KW + i) * 4; if (keyPix && keyPix[k + 3] > 0.5) { o[0] = keyPix[k]; o[1] = keyPix[k + 1]; o[2] = keyPix[k + 2]; } else put3(o, C.gold, 0.5); o[4] = 0.22; } };
  const rimM = { tex(o, x, y, z) { put3(o, C.gold, 0.72 + 0.3 * n3(x * 30, y * 30, z * 30)); o[4] = 1.3; } };
  // A plate cut from an outline: both faces and a rounded edge.
  function plate(M, pts, z0, z1, face, edge, b = 0.006) {
    const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length, cy = pts.reduce((s, p) => s + p[1], 0) / pts.length, n = pts.length, area = pts.reduce((s, p, i) => { const q = pts[(i + 1) % n]; return s + p[0] * q[1] - q[0] * p[1]; }, 0), R = area < 0 ? pts.slice().reverse() : pts;
    const inset = R.map((p, i) => { const a = R[(i + n - 1) % n], c = R[(i + 1) % n], d = norm([c[0] - a[0], c[1] - a[1], 0]), k = b / KEYS; return [p[0] - d[1] * k, p[1] + d[0] * k]; }), L = (P, z) => P.map(p => keyAt(p[0], p[1], z)), A = L(inset, z0), B = L(R, z0 + b * sign(z1 - z0)), D = L(R, z1 - b * sign(z1 - z0)), E = L(inset, z1);
    // Ears cut off one by one, so a hollow outline (the cheek guards) keeps its shape.
    const ids = inset.map((_, i) => i), tris = [], side = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (r[0] - p[0]) * (q[1] - p[1]); let guard = 0;
    while (ids.length > 3 && guard++ < 900) { let hit = false; for (let k = 0; k < ids.length; k++) { const a = ids[(k + ids.length - 1) % ids.length], c = ids[k], d = ids[(k + 1) % ids.length], p = inset[a], q = inset[c], r = inset[d]; if (side(p, q, r) <= 0) continue; if (ids.some(j => j !== a && j !== c && j !== d && side(p, q, inset[j]) >= 0 && side(q, r, inset[j]) >= 0 && side(r, p, inset[j]) >= 0)) continue; tris.push([a, c, d]); ids.splice(k, 1); hit = true; break; } if (!hit) break; } tris.push(ids.slice(0, 3));
    for (const [P, z] of [[A, -1], [E, 1]]) { const o = P.map(p => M.v(p, [0, 0, z * sign(z1 - z0)])); for (const t of tris) M.t(o[t[0]], o[t[1]], o[t[2]], { ...face, keep: true }); }
    for (const [P, Q] of [[A, B], [B, D], [D, E]]) for (let i = 0; i < n; i++) { const j = (i + 1) % n; M.flat([P[i], P[j], Q[j], Q[i]], edge); }
  }
  const keyOf = (blade, at) => {
    const M = new Model(), d = root.SentaiKeys.designs.ryusoulger, t = 0.05; plate(M, pathPts(d.frame)[0], -t, t, keyTex, rimM, 0.014);
    for (const s of sides) d.parts.forEach(([p], k) => { const lift = [0.05, 0.03, 0.045, 0.045, 0.05][k]; for (const q of pathPts(p)) plate(M, q, s * (t - 0.004), s * (t + lift), keyTex, k === 1 ? { ...keyTex } : rimM, 0.007); });
    // Collar and blade.
    M.tube([0.01, -0.04, -0.09, -0.14].map(y => [0, y, 0]), u => 0.105 + 0.03 * sin(u * PI), 14, rimM, { caps: true }); M.box(0.15, blade, 0.07, metalM(lin('#c9ced6'), 1.2), { at: [0, -0.05 - blade / 2, 0], cut: 0.018 }); return M;
  }, keyModel = lazy(() => keyOf(1.1)), keyStuck = lazy(() => keyOf(0.45)); // stuck: only what shows above the stone
  const KEYY = 2.14; // the height of its collar while it is stuck

  // ---- The place the film looks from, and pictures baked from there. ----
  // Every camera looks straight ahead: it has a place e, a lens f and the spot (hx, h) on the stage where its horizon's middle lies.
  let X = 500, Y = 900, PX = 1; const EYE = [0, 2, -6], LOCK = { e: EYE, f: 800, hx: 0, h: 200 }; let cam = LOCK;
  const seen = p => { const z = p[2] - cam.e[2]; return z > 0.05 ? [cam.hx + cam.f * (p[0] - cam.e[0]) / z, cam.h - cam.f * (p[1] - cam.e[1]) / z, z] : null; }, px = (y, z) => LOCK.h - LOCK.f * (y - EYE[1]) / (z - EYE[2]), sx = (x, z) => LOCK.f * x / (z - EYE[2]);
  const through = (k, f) => { const o = cam; cam = k; try { return f(); } finally { cam = o; } };
  // A longer lens from the same place: the spot (x, y) of the locked picture comes to (0, y1), z times as large.
  const tele = (z, x, y, y1 = 0) => ({ e: EYE, f: LOCK.f * z, hx: LOCK.hx * z - x * z, h: y1 + (LOCK.h - y) * z, z, x, y, y1 });
  const oven = kiln(), live = kiln(), SS = LITE ? 1.25 : 1.5;
  const daysun = a => norm([sin(a) * 0.9, 0.62, -cos(a) * 0.62 - 0.1]);
  const DAY = { sun: daysun(-0.8), sunC: [1.25, 1.14, 0.94], sky: [0.5, 0.58, 0.72], ground: [0.2, 0.19, 0.15], rim: 0.16, ao: 0.5 };
  // A picture of models seen from EYE. It knows where it belongs on the stage: draw(c) puts it there.
  function* bake(put, L, { box, ao, shade, pad = 0, q = 1, free = false } = {}) {
    const k = PX * SS * q, b = box || [-X, -Y, X, Y], m = free ? 1e5 : 30, l = max(-X - m, b[0] - pad), t = max(-Y - m, b[1] - pad), r = min(X + m, b[2] + pad), g = min(Y + m, b[3] + pad), W = ceil((r - l) * k), H = ceil((g - t) * k); if (W < 2 || H < 2) return null;
    oven.open({ e: cam.e, r: [1, 0, 0], u: [0, 1, 0], w: [0, 0, 1], f: cam.f * k, cx: (cam.hx - l) * k, cy: (cam.h - t) * k, W, H }); put(oven); yield;
    const g1 = oven.fire(ao ? { ...L, ao } : L, { shade }); let o; do { o = g1.next(); if (!o.done) yield; } while (!o.done); return framed(o.value, l, t, k);
  }
  function framed(v, l, t, k) { if (!v) return null; const a = document.createElement('canvas'); a.width = v.w; a.height = v.h; a.getContext('2d').putImageData(v.im, 0, 0); const q = 1 / SS, w = max(1, ceil(v.w * q)), h = max(1, ceil(v.h * q)), pic = document.createElement('canvas'); pic.width = w; pic.height = h; const g = pic.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(a, 0, 0, w, h); return { pic, x: l + v.l / k, y: t + v.t / k, w: v.w / k, h: v.h / k }; }
  // Everything baked is made in small steps while the film plays (stir), or at once when a shot needs it first.
  // There is one oven: a picture that is half done is finished before another one goes in.
  const JOBS = []; let jobAt = 0, busy = null; const paceMs = LITE ? 11 : 8;
  const baked = (make, view) => {
    let gen = null, val; const get = () => { if (val === undefined) { if (busy && busy !== get) busy(); while (!get.step()); } return val; };
    get.step = () => { if (val !== undefined) return true; if (busy && busy !== get) busy(); busy = get; const c0 = cam; cam = view ? view() : LOCK; let q; try { gen ||= make(); q = gen.next(); } finally { cam = c0; } if (q.done) { val = q.value || null; busy = null; } return q.done; };
    get.reset = () => { gen = null; val = undefined; busy = null; }; JOBS.push(get); return get;
  };
  const nowMs = () => root.performance?.now?.() || 0;
  function stir(budget = paceMs) { const t0 = nowMs(); while (jobAt < JOBS.length && nowMs() - t0 < budget) if (JOBS[jobAt].step()) jobAt++; }
  const show = (c, p, dx = 0, dy = 0, a = 1) => { if (!p || a <= 0.004) return; if (a < 1) { c.globalAlpha = a; c.drawImage(p.pic, p.x + dx, p.y + dy, p.w, p.h); c.globalAlpha = 1; } else c.drawImage(p.pic, p.x + dx, p.y + dy, p.w, p.h); };
  // The same picture, turned about one of its points, squashed or scaled.
  const showAt = (c, p, ax, ay, { a = 1, r = 0, sx = 1, sy = 1, dx = 0, dy = 0, skew = 0 } = {}) => { if (!p || a <= 0.004) return; c.save(); c.globalAlpha *= a; c.translate(ax + dx, ay + dy); if (r) c.rotate(r); if (skew) c.transform(1, 0, skew, 1, 0, 0); c.scale(sx, sy); c.drawImage(p.pic, p.x - ax, p.y - ay, p.w, p.h); c.restore(); };
  const boxOf = (pts, pad = 20) => { const q = pts.map(p => seen(p)).filter(Boolean); return [min(...q.map(p => p[0])) - pad, min(...q.map(p => p[1])) - pad, max(...q.map(p => p[0])) + pad, max(...q.map(p => p[1])) + pad]; };

  // ---- Masonry: one picture that goes up (and comes down) stone by stone. cells: [x, y, w, h, born, dies]; what stands is kept on a
  // canvas of its own, only the stones on their way are drawn one by one. ----
  function masonry(get, cellsOf, { fall = 70, slow = 0.55, ground = 1e9 } = {}) {
    let cv, g, at = 1e9, cells, up, down, iu, id, p0;
    const shape = (q, e) => { const [x, y, w, h] = q; g.beginPath(); g.moveTo(x - e, y - e); g.lineTo(x + w + e, y - e); g.lineTo(x + w + e, y + h + e); g.lineTo(x - e, y + h + e); g.closePath(); };
    function start(p) { p0 = p; cells = cellsOf(p); up = cells.slice().sort((a, b) => a[4] - b[4]); down = cells.filter(q => q[5] < 1e8).sort((a, b) => a[5] - b[5]); cv = document.createElement('canvas'); cv.width = p.pic.width; cv.height = p.pic.height; g = cv.getContext('2d'); g.scale(cv.width / p.w, cv.height / p.h); g.translate(-p.x, -p.y); }
    const piece = (c, q, dx, dy, a, r) => { const p = p0, kx = p.pic.width / p.w, ky = p.pic.height / p.h, x = max(q[0], p.x), y = max(q[1], p.y), w = min(q[0] + q[2], p.x + p.w) - x, h = min(q[1] + q[3], p.y + p.h) - y; if (w < 1 || h < 1) return; c.save(); c.globalAlpha *= a; c.translate(x + w / 2 + dx, y + h / 2 + dy); if (r) c.rotate(r); c.drawImage(p.pic, (x - p.x) * kx, (y - p.y) * ky, w * kx, h * ky, -w / 2, -h / 2, w, h); c.restore(); };
    return (c, T, alpha = 1) => {
      const p = get(); if (!p) return; if (p !== p0) { start(p); at = 1e9; }
      if (T < at) { g.clearRect(p.x - 9, p.y - 9, p.w + 18, p.h + 18); iu = id = 0; } at = T;
      for (; iu < up.length && up[iu][4] + slow <= T; iu++) { const q = up[iu], kx = p.pic.width / p.w, ky = p.pic.height / p.h, e = 0.6, x = max(q[0] - e, p.x), y = max(q[1] - e, p.y), w = min(q[0] + q[2] + e, p.x + p.w) - x, h = min(q[1] + q[3] + e, p.y + p.h) - y; if (w > 0 && h > 0) g.drawImage(p.pic, (x - p.x) * kx, (y - p.y) * ky, w * kx, h * ky, x, y, w, h); }
      for (; id < down.length && down[id][5] <= T; id++) { const q = down[id]; g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = black; shape(q, 0.8); g.fill(); g.restore(); }
      if (iu || id) { if (alpha < 1) c.globalAlpha = alpha; c.drawImage(cv, p.x, p.y, p.w, p.h); c.globalAlpha = 1; }
      for (let i = iu; i < up.length && up[i][4] <= T; i++) { const u = (T - up[i][4]) / slow, e = 1 - u; piece(c, up[i], 0, -fall * e * e, unit(u * 3), 0); }
      for (let i = id - 1; i >= 0 && T - down[i][5] < 1.6; i--) { const q = down[i], t = T - q[5], n = noise(q[0] * 0.37 + q[1]); const g1 = ground + 40 * n, d = min(620 * t * t, max(0, g1 - q[1])); piece(c, q, (n - 0.5) * 60 * t, d, 1 - unit((t - (d < 620 * t * t ? 0.75 : 1.1)) / 0.4), (n - 0.5) * 3 * t); }
    };
  }
  // Stones of a wall in courses; when(x, y) says when the stone there is laid, gone(x, y) when it falls.
  const courses = (p, h, w, when, gone1) => { const out = []; let r = 0; for (let y = p.y + p.h; y > p.y - h; y -= h, r++) for (let x = p.x - w * (r % 2 ? 0.5 : 0.1); x < p.x + p.w; ) { const q = w * (0.75 + 0.5 * noise(r * 7.3 + x * 0.11)), mx = x + q / 2, my = y - h / 2; out.push([x, y - h, q, h, when(mx, my) + noise(x * 1.7 + r) * 0.9, gone1 ? gone1(mx, my, noise(x + r * 3.1)) : 1e9]); x += q; } return out; };

  // ---- The cathedral. Nave looking at the far wall; a bay is BAY long. ----
  const WALLZ = 10, WX = 6.5, PXX = 5.3, BAY = 6.2, SPRING = 10.2, TOPY = 17.6, ROSE = [0, 12.4], RR = 3.45;
  const arch = (x, half, spring, top) => { const a = min(1, abs(x) / half), h = top - spring, R = (half * half + h * h) / (2 * half); return spring + sqrt(max(0, R * R - (a * half + R - half) ** 2)); }; // pointed, from two circles
  const LANC = [[0, 2.6, 6.3, 1.15], [-3.1, 2.6, 5.5, 1.0], [3.1, 2.6, 5.5, 1.0]]; // x, sill, spring, half width
  const inLanc = (x, y, g = 0) => { for (const [a, b, s, h] of LANC) { if (abs(x - a) < h + g && y > b - g && y < (y < s ? 1e9 : arch(x - a, h + g, s, s + h * 1.5 + g))) return true; } return false; };
  const inRose = (x, y, g = 0) => hypot(x - ROSE[0], y - ROSE[1]) < RR + g;
  const ashlar = (c, d, { ax = 0, bw = 1.15, bh = 0.52, age = 0 } = {}) => ({ tex(o, x, y, z, u, v, nx) {
    const h = abs(nx) > 0.7 ? z : x, r = floor(y / bh), q = h / bw + (r & 1) * 0.5 + 0.31 * NT[(r * 37) & 1023], b = floor(q), fx = (q - b) * bw, fy = y - r * bh, e = min(fx, bw - fx, fy, bh - fy), t = NT[(b * 131 + r * 57) & 32767], g = fbm(x * 2.4, y * 2.4, z * 2.4), f = n3(x * 17, y * 17, z * 17); put3(o, c, (0.78 + 0.3 * t) * (0.8 + 0.4 * f)); blend3(o, d, step(0.5, 0.85, g) * 0.55); if (e < 0.022) { const k = 1 - e / 0.022; blend3(o, d, 0.75 * k); } o[3] = 0.022 * unit(e / 0.03) + 0.02 * g + 0.008 * t + 0.006 * f; o[4] = 0.05;
  } });
  const LIME = ashlar(C.lime, C.limeD), carved = stoneM(C.lime, C.limeD, { k: 1.6, relief: 0.03 });
  const INSIDE = { sun: norm([0, 0.3, -1]), sunC: [0.2, 0.18, 0.16], sky: [0.19, 0.21, 0.3], ground: [0.16, 0.125, 0.1], rim: 0.08, ao: 0.9, pts: [{ at: [0, 12, 7], c: [0.85, 0.77, 0.72], r: 6 }, { at: [0, 4.5, 8], c: [0.7, 0.62, 0.55], r: 4.5 }, { at: [-5.9, 7, 6.3], c: [0.55, 0.62, 0.8], r: 4 }, { at: [5.9, 7, 6.3], c: [0.75, 0.62, 0.45], r: 4 }, { at: [0, 2.6, -2.5], c: [0.55, 0.36, 0.18], r: 3.2 }] };
  const farWall = () => {
    const M = new Model(), z = WALLZ, H = 26; M.flat([[-9, 0, z], [-9, H, z], [9, H, z], [9, 0, z]].map(p => p), { ...LIME, cut: (x, y) => inRose(x, y) || inLanc(x, y) });
    // The thickness of the wall at each opening, mouldings round it, and the stone lace inside the rose.
    M.surf(64, 1, (u, v) => { const a = -u * tau; return [ROSE[0] + RR * cos(a), ROSE[1] + RR * sin(a), z + v * 0.4]; }, carved);
    for (const [g, r] of [[0.16, 0.13], [0.52, 0.09]]) M.tube(list(65, i => [ROSE[0] + (RR + g) * cos(i / 64 * tau), ROSE[1] + (RR + g) * sin(i / 64 * tau), z - 0.04]), r, 8, carved);
    for (const [a, b, s, h] of LANC) { const line = g => { const o = [[a - h - g, b, 0], [a - h - g, s, 0]]; for (let i = 1; i < 16; i++) { const x = (i / 8 - 1) * (h + g); o.push([a + x, arch(x, h + g, s, s + h * 1.5 + g), 0]); } o.push([a + h + g, s, 0], [a + h + g, b, 0]); return o; }; const L = line(0); for (let i = 0; i < L.length - 1; i++) M.flat([[L[i][0], L[i][1], z], [L[i + 1][0], L[i + 1][1], z], [L[i + 1][0], L[i + 1][1], z + 0.4], [L[i][0], L[i][1], z + 0.4]], carved); M.flat([[a - h, b, z - 0.25], [a + h, b, z - 0.25], [a + h, b, z + 0.4], [a - h, b, z + 0.4]], carved); M.tube(line(0.14).map(p => [p[0], p[1], z - 0.05]), 0.1, 7, carved); M.box(h * 2 + 0.6, 0.22, 0.5, carved, { at: [a, b - 0.1, z - 0.12] }); if (h > 0.7) M.tube([[a, b, z + 0.35], [a, s + h * 0.7, z + 0.35]], 0.05, 6, carved); }
    M.box(14, 0.3, 0.45, carved, { at: [0, 2.05, z - 0.1] }); M.box(14, 0.26, 0.4, carved, { at: [0, 8.5, z - 0.1], cut: 0.05 }); lace(M, z + 0.4); return M;
  };
  // The rose: an open middle as wide as a helmet, twelve spokes that end in arches, a ring of small rounds.
  const R0 = 1.3;
  const lace = (M, z) => { const [cx, cy] = ROSE, at = (r, a) => [cx + r * cos(a), cy + r * sin(a), z], ring = (r, w) => M.tube(list(49, i => at(r, i / 48 * tau)), w, 6, carved); ring(R0, 0.09); ring(2.42, 0.06); for (let i = 0; i < 12; i++) { const a = (i + 0.5) / 12 * tau; M.tube([at(R0, a), at(2.0, a)], 0.07, 6, carved); M.tube(list(9, j => at(2.0 + 0.4 * sin(j / 8 * PI), a + j / 8 * tau / 12)), 0.055, 5, carved); const m = at(2.93, a + tau / 24); M.tube(list(17, j => [m[0] + 0.44 * cos(j / 16 * tau), m[1] + 0.44 * sin(j / 16 * tau), z]), 0.055, 5, carved); } };
  const pillar = (x, z, top = SPRING) => { const M = new Model(); M.box(1.5, 0.5, 1.5, carved, { at: [x, 0.25, z] }); M.box(1.25, 0.35, 1.25, carved, { at: [x, 0.66, z] }); const sh = (a, b, r, n = 10) => M.tube([0.8, 3.4, 6, 8.6, top].map(y => [x + a, y, z + b]), r, n, LIME); sh(0, 0, 0.42, 16); for (const [a, b] of [[0.46, 0], [-0.46, 0], [0, -0.46], [0, 0.46], [0.33, -0.33], [-0.33, -0.33]]) sh(a, b, 0.15); M.surf(18, 5, (u, v) => { const a = -u * tau, r = 0.56 + 0.32 * v * v + 0.05 * sin(v * 9); return [x + r * cos(a), top - 0.1 + v * 0.75, z + r * sin(a)]; }, carved); M.box(1.7, 0.2, 1.7, carved, { at: [x, top + 0.72, z] }); return M; };
  const rib = (M, pts, r = 0.17) => M.tube(pts, r, 8, carved);
  const PILZ = [WALLZ - 0.9, WALLZ - 0.9 - BAY, WALLZ - 0.9 - 2 * BAY];
  const vault = k => { // the bay between pillars k and k + 1: ribs and the webs between them
    const M = new Model(), z1 = PILZ[k], z0 = k < 2 ? PILZ[k + 1] : -9, zc = (z0 + z1) / 2, hz = (z1 - z0) / 2, sp = SPRING + 0.8, prof = (q, h) => arch(q, h, sp, TOPY), webs = { tex(o, x, y, z) { const r = floor(z * 2.6), f = n3(x * 9, y * 9, z * 9), t = NT[(r * 71) & 1023], e = abs(frac(z * 2.6) - 0.5); put3(o, C.lime, (0.72 + 0.2 * t) * (0.8 + 0.4 * f)); blend3(o, C.limeD, 0.5 * step(0.42, 0.5, e) + 0.3 * fbm(x, y, z)); o[3] = 0.012 * f - 0.015 * step(0.42, 0.5, e); } };
    M.surf(28, 20, (u, v) => { const x = (u * 2 - 1) * PXX, z = lerp(z0, z1, v), a = prof(x, PXX), b = prof(z - zc, hz); return [x, max(a, b) + 0.12, z]; }, webs);
    for (const s of sides) rib(M, list(17, i => { const u = i / 8 - 1; return [u * PXX, prof(u * PXX, PXX), zc + s * u * hz]; }), 0.13);
    for (const z of k ? [z1] : [z1]) rib(M, list(21, i => { const u = i / 10 - 1; return [u * PXX, prof(u * PXX, PXX), z]; }), 0.24);
    for (const s of sides) rib(M, list(15, i => { const u = i / 7 - 1; return [s * PXX, prof(u * hz, hz), zc + u * hz]; }), 0.17); M.ball([0, TOPY - 0.02, zc], [0.5, 0.28, 0.5], 12, carved); return M;
  };
  const SW = { s: 3.2, t: 8.8, h: 1.75 }, inSide = (z, y, k) => { const zc = PILZ[k] - BAY / 2; return abs(z - zc) < SW.h && y > SW.s && (y < SW.t || y < arch(z - zc, SW.h, SW.t, SW.t + 2.9)); };
  const sideWall = (s, k) => { const M = new Model(), x = s * WX, z1 = k ? PILZ[k] : WALLZ, z0 = PILZ[k] - BAY, zc = PILZ[k] - BAY / 2; const q = [[x, 0, z0], [x, 19, z0], [x, 19, z1], [x, 0, z1]]; M.flat(s > 0 ? q : q.reverse(), { ...LIME, cut: (a, y, z) => inSide(z, y, k) }); const L = [[SW.h, SW.s]]; for (let i = 0; i <= 12; i++) { const u = SW.h * (1 - i / 6); L.push([u, arch(u, SW.h, SW.t, SW.t + 2.9)]); } L.push([-SW.h, SW.s]); for (let i = 0; i < L.length; i++) { const a = L[i], b = L[(i + 1) % L.length]; M.flat([[x, a[1], zc + a[0]], [x, b[1], zc + b[0]], [x + s * 0.3, b[1], zc + b[0]], [x + s * 0.3, a[1], zc + a[0]]], carved); } M.tube(L.map(a => [x - s * 0.04, a[1], zc + a[0] * 1.08]), 0.1, 6, carved); for (const u of [-0.58, 0.58]) M.tube([[x + s * 0.3, SW.s, zc + u], [x + s * 0.3, SW.t + 2, zc + u]], 0.06, 6, carved); return M; };

  // ---- Act 2's clock. Everything that grows round the stone has its times here. ----
  const AT = { settle: 46, green: 50, ice: 58, thaw: 64.5, grass: 65.5, hand1: 70, menhir: 75, shrine: 82, rope: 88.5, rot: 94, apse: 94.5, wall: 99, hand3: 104, vault: 107, glass: 110.5, lamps: 117, mend: 119, hand4: 121.5, city: 116, today: 128 };

  // ---- Plants. Leaves are small cards turned outward from the middle of their cluster, so a crown shades like one body. ----
  const leafM = (c, d, { round1 = true, lo = 0.55 } = {}) => ({ keep: true, cut: round1 ? (x, y, z, u, v) => (u - 0.5) ** 2 * 4 + (v - 0.5) ** 2 * 4 > 0.96 : (x, y, z, u, v) => abs(u - 0.5) * 2 > sin(v * PI) + 0.06, tex(o, x, y, z, u, v) { const q = n3(x * 2.3, y * 2.3, z * 2.3), f = n3(x * 13, y * 13, z * 13); put3(o, c, lo + 0.9 * f); blend3(o, d, step(0.35, 0.75, q) * 0.7); o[0] *= 0.85 + 0.3 * v; o[1] *= 0.85 + 0.3 * v; } });
  let sd = 1; const rnd = () => noise(sd++ * 1.713 + 0.37);
  const card = (M, p, n, w, h, m, up = [0, 1, 0]) => { let a = cross(up, n); if (hypot(...a) < 0.1) a = [1, 0, 0]; a = norm(add(norm(a), [rnd() - 0.5, rnd() - 0.5, rnd() - 0.5], 0.9)); const b = norm(cross(n, a)), i = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => M.v(add(add(p, a, x * w / 2), b, y * h / 2), n, x / 2 + 0.5, y / 2 + 0.5)); M.t(i[0], i[1], i[2], m); M.t(i[0], i[2], i[3], m); };
  const clump = (M, at, r, n, s, m, flat1 = 1) => { for (let i = 0; i < n; i++) { const a = rnd() * tau, b = Math.asin(rnd() * 2 - 1), d = [cos(b) * cos(a), sin(b), cos(b) * sin(a)], k = r * (0.72 + 0.34 * rnd()); card(M, [at[0] + d[0] * k, at[1] + d[1] * k * flat1, at[2] + d[2] * k], norm(add(d, [rnd() - 0.5, rnd() - 0.2, rnd() - 0.5], 0.7)), s * (0.7 + 0.6 * rnd()), s * (0.7 + 0.6 * rnd()), m); } };
  const TZ = 6; // where a tree stands while its picture is made
  const few = n => LITE ? round(n * 0.6) : n;
  const MT = {
    dead: () => MT.giant(true),
    giant(bare) { sd = 5; const M = new Model(), b = bare ? woodM(lin('#4a423d'), lin('#1d1917')) : woodM(C.bark, lin('#2f221b')), l = leafM(lin('#3f7a3a'), lin('#173420')); M.tube([0, 0.5, 2, 6, 12, 18, 24].map((y, i) => [0.2 * sin(i), y, TZ]), u => 0.95 * (1 - 0.75 * u) + 0.7 * max(0, 0.06 - u) * 12, 14, b); for (let i = 0; i < 26; i++) { const y = 6 + i * 0.68, a = i * 2.4, r = 3.4 * (1 - i / 34), p = [cos(a) * r, y - 0.5, TZ + sin(a) * r]; M.tube([[0.1, y + 0.3, TZ], mid([0.1, y + 0.5, TZ], p, 0.5), p], u => 0.13 * (1 - 0.7 * u), 5, b); if (bare) continue; clump(M, p, 1.25 * (1 - i / 50), few(70), 0.42, l, 0.45); clump(M, mid([0, y, TZ], p, 0.55), 0.9, few(36), 0.38, l, 0.45); } return M; },
    cycad() { sd = 9; const M = new Model(), b = woodM(lin('#5c4630'), lin('#2c2016'), 1), l = leafM(lin('#5b9a3c'), lin('#234d22'), { round1: false }); M.tube([0, 1.5, 3.2, 5].map((y, i) => [0.3 * i * i * 0.12, y, TZ]), u => 0.34 - 0.1 * u + 0.1 * (1 - u) ** 6, 9, b); for (let i = 0; i < 15; i++) { const a = i * 2.4, L = 2.9 + rnd(), q = list(8, k => { const u = k / 7; return [0.4 + cos(a) * L * u, 5 + 1.5 * sin(u * 2.3) - 1.1 * u * u * u, TZ + sin(a) * L * u]; }); M.tube(q, u => 0.05 * (1 - u) + 0.01, 4, b); for (let k = 1; k < 8; k++) for (const s of sides) for (const e of LITE ? [0] : [0, 0.5]) { const p = mid(q[k - 1], q[k], e), d = norm(cross(sub(q[k], q[k - 1]), [0, 1, 0])), w = 0.95 * sin((k - e) / 7.6 * PI) + 0.14; card(M, add(add(p, d, s * w / 2), [0, -0.12 * w, 0]), norm([d[0] * s * 0.4, 1, d[2] * s * 0.4]), w, 0.28, l); } } return M; },
    umbrella() { sd = 61; const M = new Model(), b = woodM(lin('#7a5a44'), lin('#3a281e')), l = leafM(lin('#4f8b45'), lin('#1f4527')); M.tube([0, 1, 5, 10, 14].map((y, i) => [0.35 * sin(i * 1.3), y, TZ]), u => 0.55 * (1 - 0.6 * u) + 0.5 * max(0, 0.07 - u) * 8, 11, b); for (let i = 0; i < 13; i++) { const a = i * 2.4, r = 1.2 + 3.1 * sqrt(i / 13), q = [0.3 + cos(a) * r, 14.6 + 0.8 * noise(i), TZ + sin(a) * r]; M.tube([[0.3, 12 + 0.12 * i, TZ], mid([0.3, 13.2, TZ], q, 0.6), q], u => 0.16 * (1 - 0.7 * u), 5, b); clump(M, q, 1.35, few(74), 0.42, l, 0.42); } return M; },
    oak() { sd = 14; const M = new Model(), b = woodM(C.bark, C.woodD), l = leafM(lin('#6b9a35'), lin('#2f5a22')); const grow = (p, d, L, r, k) => { const q = add(p, d, L); M.tube([p, add(mid(p, q, 0.5), [rnd() - 0.5, 0, rnd() - 0.5], 0.3 * r * 3), q], u => r * (1 - 0.35 * u), max(5, 10 - k * 2), b); if (k > 2) { clump(M, q, 1.5, few(110), 0.42, l, 0.8); return; } for (let i = 0; i < 3; i++) { const a = i * 2.1 + rnd() * 1.2, e = 0.75 + 0.3 * rnd(); grow(q, norm([d[0] * 0.5 + cos(a) * e, d[1] * 0.75 + 0.25, d[2] * 0.5 + sin(a) * e]), L * 0.72, r * 0.62, k + 1); } }; grow([0, -0.1, TZ], norm([0.08, 1, 0]), 2.5, 0.55, 0); return M; },
    pine() { sd = 21; const M = new Model(), b = woodM(C.bark, C.woodD), l = leafM(lin('#335f45'), lin('#142e27')); M.tube([0, 4, 10.5].map(y => [0, y, TZ]), u => 0.28 * (1 - 0.9 * u), 7, b); for (let i = 0; i < 9; i++) { const y = 1.8 + i, r = 2.3 * (1 - i / 9.6); clump(M, [0, y, TZ], r, few(75), 0.55, l, 0.22); } return M; },
    fern() { sd = 31; const M = new Model(), l = leafM(lin('#6aa83f'), lin('#2a5a25'), { round1: false }); for (let i = 0; i < 11; i++) { const a = i * 2.4, L = 1.0 + 0.5 * rnd(), q = list(8, k => { const u = k / 7; return [cos(a) * L * u, 0.95 * sin(u * 2.2) * (0.7 + 0.4 * (i % 3) / 2), TZ + sin(a) * L * u]; }); for (let k = 1; k < 8; k++) for (const s of sides) for (const e of [0, 0.5]) { const p = mid(q[k - 1], q[k], e), d = norm(cross(sub(q[k], q[k - 1]), [0, 1, 0])), w = 0.42 * sin((k - e) / 8 * PI) + 0.05; card(M, add(p, d, s * w / 2), norm([d[0] * s * 0.4, 1, d[2] * s * 0.4]), w, 0.13, l); } } return M; },
    tuft() { sd = 44; const M = new Model(), l = { keep: true, tex(o, x, y, z, u, v) { put3(o, lin('#a8a94a'), 0.35 + 0.8 * v + 0.3 * n3(x * 20, 1, z * 20)); } }; for (let i = 0; i < 46; i++) { const a = rnd() * tau, r = rnd() * 0.3, h = 0.35 + 0.55 * rnd(), b = [cos(a) * r, 0, TZ + sin(a) * r], e = add(b, [cos(a) * 0.3 * h, h, sin(a) * 0.3 * h]), m = add(mid(b, e, 0.55), [0, 0.1 * h, 0]), w = 0.022, q = [b, m, e].map((p, k) => [M.v([p[0] - w * (1 - k / 2.2), p[1], p[2]], [0, 0.8, -0.6], 0, k / 2), M.v([p[0] + w * (1 - k / 2.2), p[1], p[2]], [0, 0.8, -0.6], 1, k / 2)]); for (const k of [0, 1]) { M.t(q[k][0], q[k][1], q[k + 1][1], l); M.t(q[k][0], q[k + 1][1], q[k + 1][0], l); } } return M; }
  };
  const ROOT = [0, 0, TZ], tree = (name, top, wide, q = 1) => baked(() => bake(K => K.put(MT[name]()), DAY, { box: boxOf([[-wide, -0.3, TZ - 1], [wide, top, TZ - 1]], 10), q, free: true }));
  const TREES = { giant: tree('giant', 25, 5, 0.7), dead: tree('dead', 25, 5, 0.7), cycad: tree('cycad', 8, 4), umbrella: tree('umbrella', 19.5, 7.5, 0.8), oak: tree('oak', 11, 5.5), pine: tree('pine', 11, 3), fern: tree('fern', 1.4, 1.8), tuft: tree('tuft', 1.2, 0.9) };
  // Plants a picture at x, z; s its size, u how far it has grown, lean for the wind.
  function plant(c, get, x, z, s, u = 1, lean = 0, a = 1, flip = 1) { if (u <= 0.01) return; const p = get(), q = seen([x, 0, z]), o = rooted(); if (!q || !p) return; const k = s * o[2] / q[2] * cam.f / LOCK.f; showAt(c, p, o[0], o[1], { a, dx: q[0] - o[0], dy: q[1] - o[1], sx: k * flip * (0.35 + 0.65 * u), sy: k * u, skew: lean }); }

  // ---- The ground, age by age. All of it is one plane; the print of a small foot stays in every version of it. ----
  const PRINT = [-0.72, -2.95], toe = (x, z) => { const px = (x - PRINT[0]) / 0.36, pz = (z - PRINT[1]) / 0.36; let d = hypot(px, pz + 0.62) - 0.27; for (const a of [-0.62, 0, 0.62]) { const L = a ? 1.05 : 1.35, u = clamp(px * sin(a) + (pz + 0.6) * cos(a), 0, L), ex = px - u * sin(a), ez = pz + 0.6 - u * cos(a), w = u < L * 0.72 ? 0.17 + 0.05 * sin(u / L * 9) : 0.19 * (1 - (u / L - 0.72) / 0.3); d = min(d, hypot(ex, ez) - max(0.01, w)); } return -d; }; // over 0 inside the print
  const printIn = (o, x, z, k = 1) => { if (abs(x - PRINT[0]) > 0.6 || abs(z - PRINT[1]) > 0.7) return 0; const d = toe(x, z), q = step(-0.02, 0.14, d); o[3] -= 0.07 * k * q; if (d > -0.14) o[3] += 0.018 * k * step(-0.14, -0.03, d) * (1 - q); return q; };
  const GROUND = {
    mud: (o, x, y, z) => { const a = fbm(x * 0.9, 1, z * 0.9), b = fbm(x * 5, 2, z * 5); put3(o, C.mud, 0.6 + 0.6 * b); blend3(o, lin3.ash, 0.55 + 0.35 * a); o[3] = 0.1 * a + 0.03 * b; const q = printIn(o, x, z, 1.1); blend3(o, C.mud, q * 0.5); },
    green: (o, x, y, z) => { const a = fbm(x * 0.8, 1, z * 0.8), b = fbm(x * 6, 2, z * 6), f = n3(x * 24, 3, z * 24); put3(o, C.moss, 0.45 + 0.7 * b * (0.6 + 0.8 * f)); blend3(o, C.mud, step(0.52, 0.66, a) * 0.7); o[3] = 0.1 * a + 0.05 * b + 0.02 * f; const q = printIn(o, x, z); blend3(o, C.mud, q * 0.8); },
    snow: (o, x, y, z) => { const a = fbm(x * 0.5 + 9, 1, z * 0.7), b = fbm(x * 3, 2, z * 3); put3(o, C.snow, 0.72 + 0.24 * b); o[3] = 0.22 * a + 0.05 * b; printIn(o, x, z, 0.5); o[4] = 0.1; },
    grass: (o, x, y, z) => { const a = fbm(x * 0.35, 1, z * 0.35), b = fbm(x * 7, 2, z * 7), f = n3(x * 30, 3, z * 12); put3(o, lin('#8e9440'), 0.45 + 0.75 * f * (0.6 + 0.7 * b)); blend3(o, lin3.dry, step(0.4, 0.7, a) * 0.7); o[3] = 0.06 * b + 0.03 * f; const q = printIn(o, x, z); blend3(o, C.mud, q * 0.85); },
    earth: (o, x, y, z) => { const a = fbm(x * 1.1, 1, z * 1.1), b = fbm(x * 6, 2, z * 6), p = exp(-((x / (1.5 + 0.35 * abs(z))) ** 2)); put3(o, lin('#8a6c4a'), 0.6 + 0.6 * b); blend3(o, lin('#7c8440'), unit(1.25 - p * 1.6 - 0.3 * b) * 0.8); o[3] = 0.05 * a + 0.03 * b - 0.05 * p; printIn(o, x, z); for (let i = 0; i < 2; i++) { const r = hypot(x, z * 1.2) - (2.75 + i * 0.22); if (abs(r) < 0.05) o[3] -= 0.03; } },
    slabs: (o, x, y, z) => { const r = floor(z / 0.9), q = x / 1.3 + (r & 1) * 0.5 + 0.3 * NT[(r * 37) & 1023], b = floor(q), fx = (q - b) * 1.3, fz = z - r * 0.9, e = min(fx, 1.3 - fx, fz, 0.9 - fz), t = NT[(b * 131 + r * 57) & 32767], g = fbm(x * 4, 1, z * 4); put3(o, C.limeD, 0.62 + 0.4 * t + 0.3 * g); if (e < 0.03) blend3(o, C.mossD, 0.8 * (1 - e / 0.03)); o[3] = 0.03 * unit(e / 0.05) + 0.02 * g + 0.012 * t; o[4] = 0.12; fossil(o, x, z); },
    tiles: (o, x, y, z) => { // the finished floor: a sundial of pale and dark stone round the sacred one
      const d = hypot(x, z), a = atan2(x, -z), g = fbm(x * 5, 1, z * 5); let dark = ((floor(x / 0.62 + 400) + floor(z / 0.62 + 400)) & 1) * 0.6, e = min(abs(frac(x / 0.62) - 0.5), abs(frac(z / 0.62) - 0.5)); e = 0.5 - max(abs(frac(x / 0.62) - 0.5), abs(frac(z / 0.62) - 0.5));
      let j = e * 0.62, gold = 0; if (d < 4.7) { const k = a / tau * 24, kk = floor(k), ek = min(frac(k), 1 - frac(k)) * tau / 24 * d, ring = d < 2.5 ? 0 : d < 3.5 ? 1 : d < 3.72 ? 2 : d < 4.5 ? 3 : 4; dark = ring === 1 ? (kk & 1 ? 0.95 : 0.06) : ring === 2 ? 1 : ring === 3 ? (kk & 1 ? 0.3 : 0.75) : 0.45; j = min(abs(d - 2.5), abs(d - 3.5), abs(d - 3.72), abs(d - 4.5), abs(d - 4.7), ring === 1 || ring === 3 ? ek : 9); if (ring === 2) gold = step(0.085, 0.045, abs(d - 3.61)); }
      put3(o, lin('#d3c6ab'), 0.72 + 0.4 * g); blend3(o, lin('#47424a'), dark); if (gold) blend3(o, C.gold, gold * 0.9); if (j < 0.014) blend3(o, C.rockD, 0.7 * (1 - j / 0.014)); o[3] = 0.006 * unit(j / 0.02) + 0.004 * g; o[4] = 0.42; fossil(o, x, z); }
  };
  const lin3 = { ash: lin('#8b8680'), dry: lin('#b49a4c') };
  // By the time there is a floor the print has turned to stone: a dark slab let into it, with a brass edge.
  const fossil = (o, x, z) => { const u = abs(x - PRINT[0]) / 0.46, v = abs(z - PRINT[1] - 0.02) / 0.52, d = max(u, v); if (d > 1.1) return; if (d > 1) { put3(o, C.gold, 0.8); o[3] = 0.01; o[4] = 1; return; } const g = fbm(x * 9, 4, z * 9); put3(o, lin('#6d5b49'), 0.6 + 0.7 * g); o[3] = 0.01 * g; o[4] = 0.1; const q = printIn(o, x, z, 0.8); blend3(o, lin('#2e241d'), q * 0.75); };
  const floorPic = (name, L, far) => baked(() => bake(K => K.put(new Model().flat((w => [[-w, 0, -5.2], [-w, 0, far], [w, 0, far], [w, 0, -5.2]])(far > 50 ? 700 : 26), { tex: GROUND[name] })), L, { box: [-X, cam.h, X, Y + 30], shade: L.shade }));
  const OUT = { ...DAY, fog: [lin('#b9c4c4'), 22, 60] };
  const FLOOR = { mud: floorPic('mud', { ...OUT, sunC: [0.8, 0.74, 0.68] }, 300), green: floorPic('green', OUT, 300), snow: floorPic('snow', { ...OUT, sky: [0.62, 0.72, 0.92] }, 300), grass: floorPic('grass', OUT, 300), earth: floorPic('earth', OUT, 300), slabs: floorPic('slabs', { ...DAY, sunC: [0.8, 0.74, 0.64] }, 11), tiles: floorPic('tiles', INSIDE, 11) };

  // ---- Far country: three shapes the same valley has had. ----
  const landM = (f) => ({ tex: f });
  const LAND = {
    young: [(x, z) => { const r = 1 - abs(n3(x * 0.012 + 3, 1, z * 0.012) * 2 - 1); return 2 + 2 * step(34, 60, z) + 95 * pow(r, 2.2) * step(60, 210, z) + 16 * step(40, 130, z) * fbm(x * 0.05, 2, z * 0.05) + 120 * exp(-((x + 70) ** 2 + (z - 330) ** 2) / 5200); }, (o, x, y, z, u, v, nx, ny) => { const a = fbm(x * 0.15, y * 0.15, z * 0.15); put3(o, lin('#5d8a47'), 0.7 + 0.7 * a); blend3(o, lin('#8a7a66'), step(0.72, 0.5, ny) * 0.8); o[3] = 2.4 * a; }],
    iced: [(x, z) => { const r = 1 - abs(n3(x * 0.011 + 23, 1, z * 0.011) * 2 - 1); return 2 + 120 * pow(r, 1.8) * step(70, 240, z) * (0.35 + 0.65 * step(20, 110, abs(x - 12))) + 8 * fbm(x * 0.06, 2, z * 0.06); }, (o, x, y, z, u, v, nx, ny) => { const a = fbm(x * 0.12, y * 0.12, z * 0.12); put3(o, lin('#6e7a86'), 0.6 + 0.7 * a); blend3(o, C.snow, step(0.6, 0.82, ny + 0.25 * (a - 0.5) + y * 0.0012)); o[3] = 2 * a; }],
    mild: [(x, z) => 1 + 34 * fbm(x * 0.012 + 60, 1, z * 0.012) * step(40, 170, z) + 46 * step(200, 420, z) * fbm(x * 0.008 + 5, 3, z * 0.008), (o, x, y, z) => { const r = fbm(x * 0.03, 1, z * 0.03), cx = floor(x / 26 + 3 * r), cz = floor(z / 34 + 2 * r), t = NT[(cx * 77 + cz * 191) & 32767], a = fbm(x * 0.3, 1, z * 0.3); put3(o, t < 0.33 ? lin('#90a048') : t < 0.66 ? lin('#b6a04e') : lin('#6d8c3f'), 0.75 + 0.45 * a); blend3(o, lin('#32522a'), step(0.55, 0.62, fbm(x * 0.035 + 50, 1, z * 0.035))); o[3] = 0.8 * a; }]
  };
  const landPic = (k, L) => baked(() => bake(K => { const [h, tex] = LAND[k], M = new Model(), W = X > Y ? 620 : 380; M.surf(LITE ? 90 : 150, LITE ? 40 : 64, (u, v) => { const z = 34 + 430 * v * v, x = (u - 0.5) * 2 * W * (0.16 + 0.84 * v); return [x, h(x, z) - 1.5, z]; }, landM(tex)); K.put(M); }, L, { box: [-X - 30, -Y * 0.75, X + 30, cam.h + 60] }));
  const FAR = { ...DAY, ao: 9, rim: 0 }, LANDS = { young: landPic('young', { ...FAR, fog: [lin('#c5cbbd'), 60, 420] }), iced: landPic('iced', { ...FAR, fog: [lin('#c9d6e4'), 60, 460] }), mild: landPic('mild', { ...FAR, fog: [lin('#cfd6d2'), 60, 420] }) };

  // ---- Standing stones, hauled up with ropes. ----
  const MEN = [[-3.5, 1.6, 3.9, 0.62, 1], [3.7, 0.9, 3.5, 0.6, 2], [-2.1, 4.6, 4.6, 0.75, 3], [2.5, 4.9, 4.4, 0.7, 4], [-5.6, 5.5, 4.2, 0.7, 5], [6.2, 4.2, 4.1, 0.72, 6], [0.5, 7.2, 5.2, 0.8, 7]];
  const menhir = baked1 => baked1; const MENS = MEN.map(([x, z, h, w, s]) => baked(() => bake(K => K.put(new Model().surf(LITE ? 18 : 28, LITE ? 16 : 26, (u, v) => { const a = -u * tau, q = pow(sin(min(1, (1.0001 - v) * 2.6) * PI / 2), 0.7), r = w * (1 - 0.25 * v) * q * (1 + 0.42 * (fbm(cos(a) * 1.2 + s * 9, v * 2.4, sin(a) * 1.2) - 0.5)); return [x + r * cos(a) * 1.15 + 0.18 * sin(v * 2 + s), h * v - 0.15, z + r * 0.7 * sin(a)]; }, { tex(o, a, b, c) { rockTex(o, a + s * 5, b, c + 20); const d = hypot(a - x, (b - h * 0.62)) - 0.3; for (const g of [0, 0.13]) if (abs(d + g) < 0.025) { o[3] -= 0.05; blend3(o, C.rockD, 0.6); } } })), DAY)));

  // ---- The wooden shrine: posts, beams, rafters with dragon heads, thatch. Each timber is a picture of its own. ----
  const TIMBER = woodM(C.wood, C.woodD, 1), BEAMX = woodM(C.wood, C.woodD, 0), EAVE = 4.1, RIDGE = 7.1, HALF = 3.1;
  const dragonHead = (M, at, s) => { const q = (x, y) => [at[0] + s * x, at[1] + y, at[2]]; M.tube([q(-0.35, -0.35), q(0, 0), q(0.3, 0.42), q(0.42, 0.82), q(0.3, 1.1)], u => 0.15 - 0.03 * u, 8, TIMBER); M.ball(q(0.44, 1.22), [0.3, 0.17, 0.15], 10, TIMBER, spin(2, s * -0.25)); M.ball(q(0.62, 1.06), [0.22, 0.07, 0.1], 8, TIMBER, spin(2, s * -0.5)); for (const g of sides) M.tube([q(0.22, 1.32), q(0.02, 1.5), q(-0.16, 1.5)].map(p => [p[0], p[1], p[2] + g * 0.09]), u => 0.05 * (1 - u) + 0.01, 5, TIMBER); M.ball([q(0.5, 1.28)[0], q(0.5, 1.28)[1], at[2] - 0.13], 0.035, 6, plain(C.gold, 1)); };
  const SHR = []; { // [model, birth, death, pivot, how it falls]
    const post = (x, z, h, b) => SHR.push([() => new Model().tube([0, h * 0.5, h].map(y => [x, y - 0.1, z]), u => 0.2 - 0.03 * u, 12, TIMBER, { caps: true }).box(0.62, 0.18, 0.62, TIMBER, { at: [x, 0.05, z] }), b, AT.rot + 4.4 + noise(x * 3 + z) * 2, [x, 0, z], x > 0 ? 1 : -1, 'post']);
    for (const s of sides) { post(s * 2.75, 3.3, EAVE, AT.shrine + 0.1 + (s > 0) * 0.3); post(s * 2.95, -0.35, EAVE, AT.shrine + 0.5 + (s > 0) * 0.35); }
    for (const z of [3.3, -0.35]) SHR.push([() => new Model().box(6.9, 0.3, 0.3, BEAMX, { at: [0, EAVE, z] }), AT.shrine + 1.7 + (z < 0) * 0.5, AT.rot + 2.6 + (z > 0) * 1.2, [0, EAVE, z], z < 0 ? 1 : -1, 'beam']);
    for (const [i, z] of [3.4, 2.1, 0.9, -0.5].entries()) for (const s of sides) SHR.push([() => { const M = new Model(), a = [s * (HALF + 0.55), EAVE - 0.35, z], b = [-s * 0.25, RIDGE + 0.2, z], d = sub(b, a); M.box(0.2, hypot(...d), 0.17, TIMBER, { at: mid(a, b, 0.5), R: along(d) }); if (i === 3) dragonHead(M, [-s * 0.3, RIDGE + 0.28, z - 0.1], -s); return M; }, AT.shrine + 2.5 + i * 0.35 + (s > 0) * 0.15, AT.rot + 2.2 + noise(i * 5 + s) * 2.4, [s * HALF, EAVE, z], s, 'rafter']);
    SHR.push([() => new Model().box(0.24, 0.24, 4.5, woodM(C.wood, C.woodD, 2), { at: [0, RIDGE + 0.05, 1.45] }), AT.shrine + 3.9, AT.rot + 3.2, [0, RIDGE, 1.4], 1, 'beam']);
  }
  const SHRP = SHR.map(q => baked(() => bake(K => K.put(q[0]()), DAY)));
  const strawT = { tex(o, x, y, z) { const a = n3(z * 30, y * 2.4, 1), b = n3(x * 3, y * 3, z * 2), r = frac(y * 1.5); put3(o, C.straw, 0.4 + 0.85 * a); blend3(o, C.woodD, 0.55 * step(0.86, 1, r)); blend3(o, C.mossD, 0.5 * step(0.5, 0.75, b)); o[3] = 0.03 * a + 0.07 * (1 - r); } };
  const THATCH = baked(() => bake(K => { const M = new Model(); for (const s of sides) { const g = [[s * (HALF + 0.75), EAVE - 0.45, -0.75], [0, RIDGE + 0.3, -0.75], [0, RIDGE + 0.3, 3.9], [s * (HALF + 0.75), EAVE - 0.45, 3.9]]; M.surf(14, 10, (u, v) => { const a = mid(g[0], g[3], u), b = mid(g[1], g[2], u), p = mid(a, b, v); return [p[0], p[1] + 0.16 * sin(v * PI), p[2]]; }, strawT); M.surf(10, 1, (u, v) => { const p = mid(g[0], g[1], u); return [p[0], p[1] + 0.16 * sin(u * PI) - 0.28 * v, p[2]]; }, strawT); } K.put(M); }, { ...DAY, sunC: [1.1, 1, 0.82] }));
  // The small stone apse that follows it.
  const APSE = baked(() => bake(K => { const M = new Model(), m = ashlar(C.rockW, C.rock, { bw: 0.8, bh: 0.42 }), r = 3.3, zc = 2.2, h = 4.1; const at = (a, y, q = r) => [q * sin(a), y, zc + q * cos(a)]; M.surf(40, 4, (u, v) => at((u - 0.5) * PI, v * h), { ...m, tex(o, x, y, z, u, v, nx) { m.tex(o, atan2(x, z - zc) * r, y, 0, u, v, 0); }, cut: (x, y, z) => hypot(x, (y - 3.1)) < 0.62 && z > 3 }); M.surf(40, 14, (u, v) => { const a = (u - 0.5) * PI, b = v * PI / 2; return [r * cos(b) * sin(a), h + r * sin(b), zc + r * cos(b) * cos(a)]; }, { tex(o, x, y, z, u, v) { m.tex(o, u * 9, y * 1.1 + 0.2, 0, u, v, 0); } }); M.tube(list(25, i => { const a = PI * i / 24; return [0.66 * cos(a * 2), 3.1 + 0.66 * sin(a * 2), 5.42]; }), 0.1, 6, carved); const ar = []; for (const s of [1]) { for (let i = 0; i <= 24; i++) { const a = PI * i / 24; ar.push([(r + 0.25) * cos(a), h + (r + 0.25) * sin(a), zc - 0.1]); } } M.tube([[r + 0.25, 0, zc - 0.1], ...ar, [-r - 0.25, 0, zc - 0.1]], 0.34, 10, stoneM(C.rockW, C.rock)); K.put(M); }, { ...DAY, pts: [{ at: [0, 2.5, 0], c: [0.5, 0.45, 0.4], r: 3 }] }));

  // ---- Animals of the plains, seen far off: a few steps of their walk, baked side on. ----
  const fur = (c, d, k = 9) => ({ tex(o, x, y, z) { const a = n3(x * k, y * k * 0.5, z * k); put3(o, c, 0.6 + 0.7 * a); blend3(o, d, step(0.3, -0.5, (y - 1.4) * 0.8 + a - 0.5)); o[3] = 0.03 * a; } });
  const HERD = {
    mammoth: [ph => { const M = new Model(), m = fur(lin('#6d4a31'), lin('#33231a'), 5), iv = plain(lin('#eadfc4'), 0.5), z = TZ; M.tube([[-1.9, 2.0, z], [-1.3, 2.5, z], [-0.2, 2.6, z], [0.8, 2.9, z], [1.5, 2.7, z]], u => [0.5, 1.0, 1.12, 1.15, 0.6][round(u * 4)], 12, m); M.ball([2.0, 3.1, z], [0.72, 0.85, 0.6], 12, m); M.tube([[2.4, 2.9, z], [2.85, 2.1, z], [2.75, 1.2, z], [2.95, 0.7, z]], u => 0.3 - 0.2 * u, 8, m); for (const s of sides) { M.tube([[2.35, 2.5, z + s * 0.3], [2.9, 1.75, z + s * 0.5], [3.5, 1.7, z + s * 0.45], [3.75, 2.3, z + s * 0.25]], u => 0.13 * (1 - 0.8 * u), 6, iv); for (const [x, k] of [[-1.3, 0], [1.0, 0.5]]) { const a = sin((ph + k + (s > 0 ? 0.5 : 0)) * tau) * 0.4; M.tube([[x, 2.1, z + s * 0.5], [x + a * 0.5, 1.1, z + s * 0.52], [x + a, 0.05 + 0.25 * max(0, cos((ph + k + (s > 0 ? 0.5 : 0)) * tau)), z + s * 0.52]], u => 0.45 - 0.1 * u, 8, m); } } return M; }, 4.2],
    horse: [ph => { const M = new Model(), m = fur(lin('#9a6b3d'), lin('#d8b98a')), d = plain(lin('#2c2018')), z = TZ; M.tube([[-0.85, 1.25, z], [-0.5, 1.3, z], [0, 1.22, z], [0.5, 1.3, z], [0.75, 1.35, z]], u => [0.18, 0.34, 0.36, 0.33, 0.2][round(u * 4)], 10, m); M.tube([[0.6, 1.4, z], [0.95, 1.75, z], [1.15, 2.0, z]], u => 0.22 - 0.08 * u, 8, m); M.tube([[1.08, 2.05, z], [1.3, 1.9, z], [1.52, 1.72, z]], u => 0.14 - 0.06 * u, 8, m); M.tube([[0.55, 1.65, z], [0.85, 1.95, z], [1.08, 2.18, z]], 0.06, 5, d); M.tube([[-0.9, 1.4, z], [-1.2, 1.2, z], [-1.3, 0.75, z]], u => 0.08 * (1 - 0.5 * u), 5, d); for (const s of sides) for (const [x, k] of [[-0.55, 0], [0.5, 0.35]]) { const q = (ph + k + (s > 0 ? 0.18 : 0)) * tau, a = sin(q) * 0.55, l = max(0, cos(q)); M.tube([[x, 1.15, z + s * 0.16], [x + a * 0.5, 0.65, z + s * 0.16], [x + a - 0.1 * l, 0.03 + 0.4 * l, z + s * 0.16]], u => 0.12 - 0.07 * u, 6, m); } return M; }, 2.3],
    deer: [ph => { const M = new Model(), m = fur(lin('#8a6340'), lin('#cdb592')), h = plain(lin('#6b5842')), z = TZ; M.tube([[-0.75, 1.35, z], [-0.3, 1.42, z], [0.3, 1.38, z], [0.65, 1.5, z]], u => [0.2, 0.33, 0.33, 0.2][round(u * 3)], 10, m); M.tube([[0.55, 1.5, z], [0.85, 1.9, z], [0.95, 2.15, z]], u => 0.17 - 0.06 * u, 8, m); M.tube([[0.9, 2.2, z], [1.2, 2.1, z], [1.35, 2.02, z]], u => 0.12 - 0.05 * u, 7, m); for (const s of sides) { const b = [[0.88, 2.28, z + s * 0.06], [0.7, 2.7, z + s * 0.35], [0.95, 3.2, z + s * 0.5], [1.15, 3.35, z + s * 0.45]]; M.tube(b, 0.035, 4, h); M.tube([b[1], [1.0, 2.85, z + s * 0.4]], 0.028, 4, h); M.tube([b[2], [0.7, 3.35, z + s * 0.55]], 0.028, 4, h); for (const [x, k] of [[-0.5, 0], [0.42, 0.5]]) { const q = (ph + k + (s > 0 ? 0.5 : 0)) * tau, a = sin(q) * 0.38, l = max(0, cos(q)); M.tube([[x, 1.25, z + s * 0.14], [x + a * 0.5, 0.7, z + s * 0.14], [x + a, 0.03 + 0.2 * l, z + s * 0.14]], u => 0.11 - 0.06 * u, 6, m); } } return M; }, 3.5]
  };
  const STEPS = LITE ? 8 : 12, HERDP = Object.fromEntries(Object.entries(HERD).map(([k, [f, h]]) => [k, list(STEPS, i => baked(() => bake(K => K.put(f(i / STEPS)), DAY, { box: boxOf([[-4, -0.3, TZ - 1], [4.2, h, TZ - 1]], 6) })))]));
  // One animal at x, z, walking along; the walked distance picks the step.
  function beast(c, kind, x, z, s, dir, a = 1) { const q = seen([x, 0, z]), o = rooted(); if (!q || abs(q[0]) > X + 260) return; const st = { mammoth: 2.6, horse: 2.4, deer: 1.7 }[kind] * s, p = HERDP[kind][floor(frac(dir * x / st) * STEPS)](); const k = s * o[2] / q[2] * cam.f / LOCK.f; showAt(c, p, o[0], o[1], { a, dx: q[0] - o[0], dy: q[1] - o[1], sx: k * dir, sy: k }); }

  // ---- Sky. ----
  const mixc = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u), css = a => 'rgb(' + a.map(v => round(v)).join(',') + ')', hx = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const palette = keys => { const K = keys.map(([t, ...c]) => [t, c.map(hx)]); return T => { let i = 0; while (i < K.length - 1 && T > K[i + 1][0]) i++; const a = K[i], b = K[min(i + 1, K.length - 1)], u = b[0] > a[0] ? soft(go(T, a[0], b[0])) : 0; return a[1].map((c, k) => mixc(c, b[1][k], u)); }; };
  // [time, high, middle, low, cloud]. The seasons change colour, never how bright the whole picture is.
  const skyAt = palette([[44, '#8d8a8e', '#b3a9a0', '#cfc2ae', '#cbc4bb'], [50, '#7c95a4', '#b0bfbb', '#d6d5bd', '#dcdcd2'], [55, '#5f9cc0', '#a4cbd2', '#dfe6cc', '#f4f4ea'], [60, '#8fabc8', '#bed2e2', '#dbe6ee', '#eef4fa'], [66, '#6aa6cf', '#aed2e0', '#ece6c8', '#fbf6e6'], [74, '#6f9ccb', '#b9cfdb', '#f0d9ae', '#fdeed2'], [82, '#7ba3c6', '#c3cfd0', '#eccfa2', '#fae6c8'], [92, '#6e9abf', '#b4cad6', '#e7dcc0', '#f6f0e2'], [104, '#6d9fc9', '#b7d3e2', '#e6e4d2', '#fbf8ee'], [118, '#77a9d2', '#bfdaea', '#e4e6da', '#ffffff'], [170, '#77a9d2', '#bfdaea', '#e4e6da', '#ffffff'], [176, '#7b84b4', '#d7a795', '#f3cf9c', '#ffffff'], [182, '#16224e', '#32487f', '#7488ae', '#9fb0d8'], [200, '#131d45', '#2c4178', '#6a80aa', '#9fb0d8']]);
  const CLOUDS = list(5, k => lazy(() => { const w = 220, h = 90, cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'), im = g.createImageData(w, h); for (let j = 0, i = 0; j < h; j++) for (let x = 0; x < w; x++, i += 4) { const u = x / w * 2 - 1, v = j / h * 2 - 1, n = fbm(x * 0.045 + k * 17, j * 0.075, k * 5 + 1), e = 1 - hypot(u, v * (v > 0 ? 1.5 : 1)), a = step(0.34, 0.72, n * 0.75 + e * 0.5 - 0.12) * step(0, 0.25, e), l = 1 - 0.2 * step(-0.6, 0.9, v) - 0.14 * (1 - n); im.data[i] = im.data[i + 1] = im.data[i + 2] = 255 * l; im.data[i + 3] = 255 * a; } g.putImageData(im, 0, 0); return cv; }));
  function sky(c, T, speed = 1) { const q = skyAt(T), g = c.createLinearGradient(0, -Y, 0, cam.h + 10); g.addColorStop(0, css(q[0])); g.addColorStop(0.55, css(q[1])); g.addColorStop(1, css(q[2])); c.fillStyle = g; c.fillRect(-X - 2, -Y - 2, 2 * X + 4, Y + cam.h + 40); }
  // Clouds stream past at three speeds; the higher, the bigger and faster.
  // The clouds' own clock: a day's pace, then the ages' pace.
  const cloudT = T => 0.3 * min(T, 46) + clamp(T - 46, 0, 82) + 0.12 * clamp(T - 128, 0, 37) + max(0, T - 165);
  function clouds(c, T0, a = 0.8) { const T = cloudT(T0); for (let i = 0; i < 13; i++) { const d = noise(i * 3.1), y = cam.h - 90 - (Y * 0.95) * pow(noise(i * 1.7 + 2), 0.8), k = (cam.h - y) / Y, w = (260 + 520 * k) * (0.7 + 0.7 * d), sp = (26 + 120 * k) * (0.7 + 0.6 * noise(i + 9)), L = 2 * X + 2 * w, x = -X - w + ((i * 377 + T * sp) % L); c.globalAlpha = a * (0.5 + 0.5 * d); c.drawImage(CLOUDS[i % 5](), x, y - w * 0.2, w, w * 0.4); } c.globalAlpha = 1; }

  // ---- People, as time sees them: a smear of cloth that is already somewhere else. ----
  const CLOTH = ['#5b4636', '#6d5a46', '#3f4a52', '#74503a', '#4d4f3c', '#6a3f3c', '#3b3d55', '#82705a'];
  const ghost = lazy(() => CLOTH.map(col => { const cv = document.createElement('canvas'); cv.width = 60; cv.height = 120; const g = cv.getContext('2d'); for (let i = 0; i < 9; i++) { const d = (i - 4) * 2.4, a = 0.15; g.globalAlpha = a; const f = g.createLinearGradient(0, 20, 0, 118); f.addColorStop(0, light1(col, 0.25)); f.addColorStop(1, col); g.fillStyle = f; g.beginPath(); g.moveTo(30 + d - 6, 27); g.quadraticCurveTo(30 + d - 15, 40, 30 + d - 14, 118); g.lineTo(30 + d + 14, 118); g.quadraticCurveTo(30 + d + 15, 40, 30 + d + 6, 27); g.fill(); g.fillStyle = '#b98d6c'; g.beginPath(); g.arc(30 + d, 18, 8.5, 0, tau); g.fill(); } return cv; }));
  const light1 = (h, u) => css(mixc(hx(h), [255, 255, 255], u));
  function person(c, x, z, seed, a, h = 1.68, smear = 1) { const q = seen([x, 0, z]); if (!q || a <= 0.01) return; const k = cam.f / q[2], hh = h * k * 1.05, w = hh * 0.5 * smear; c.globalAlpha = a; c.drawImage(ghost()[floor(noise(seed) * 8)], q[0] - w / 2, q[1] - hh, w, hh); c.globalAlpha = 1; }
  // Everybody's ways: round the stone, up to it, past it. Each shade has its own pace and is gone again in a few moments.
  const WAYS = list(34, i => { const s = noise(i * 7.1) > 0.5 ? 1 : -1, r = 2.5 + 4.5 * noise(i * 2.3), a0 = noise(i * 5.7) * tau; return { born: noise(i * 9.9) * 4.5, len: 2.2 + 2.8 * noise(i * 4.4), s, r, a0, kind: noise(i * 1.1) < 0.45 ? 0 : noise(i * 1.1) < 0.75 ? 1 : 2, seed: i * 3.3 + 1 }; });
  function folk(items, T, dens, { back = 8, front = 1 } = {}) { if (dens <= 0) return; WAYS.forEach((w, i) => { if (i / WAYS.length > dens) return; const t = frac((T + w.born) / (w.len + 1.2)) * (w.len + 1.2); if (t > w.len) return; const u = t / w.len, a = 0.85 * step(0, 0.16, u) * step(1, 0.84, u); let x, z; if (w.kind === 0) { const g = w.a0 + w.s * u * 2.4; x = cos(g) * (w.r * 0.72 + 0.6); z = 1.6 + sin(g) * w.r * 0.8; } else if (w.kind === 1) { x = w.s * (2.3 + w.r * 0.3) * (1 - 0.35 * sin(u * PI)); z = lerp(back, 1.2, sin(u * PI)); } else { x = lerp(-w.s * 8, w.s * 8, u); z = 3 + w.r * 0.7; } if (z < front) return; items.push([z, c => person(c, x, z, w.seed, a, 1.6 + 0.2 * noise(w.seed), 1 + 0.5 * (w.kind === 2))]); }); }

  // ---- The cathedral's pictures, and when each stone of them is laid. ----
  const NAVE = {
    far: baked(() => bake(K => K.put(farWall()), INSIDE, { box: [-X, -Y, X, Y] })),
    pil: [0, 1].map(k => sides.map(s => baked(() => bake(K => K.put(pillar(s * PXX, PILZ[k])), INSIDE)))),
    side: [0, 1].map(k => sides.map(s => baked(() => bake(K => K.put(sideWall(s, k)), INSIDE)))),
    web: [0, 1, 2].map(k => baked(() => bake(K => K.put(vault(k)), { ...INSIDE, pts: [...INSIDE.pts, { at: [0, 8, (PILZ[k] - BAY / 2)], c: [0.4, 0.33, 0.26], r: 7 }] })))
  };
  const RUIN = 168; // when the roof starts to open (act 3's end)
  const riseBy = (t0, t1, yLow, yTop) => (mx, my) => lerp(t0, t1, unit((yLow - my) / (yLow - yTop)));
  const ruin = (t0, t1, keepY, p) => (x, y, n) => y > keepY + 60 * (n - 0.5) + 70 * sin(x * 0.013) ? 1e9 : lerp(t0, t1, unit((y - p.y) / max(1, keepY - p.y))) + 1.6 * n;
  const cell = () => LITE ? [34, 62] : [26, 50];
  const MAS = {
    far: masonry(NAVE.far, p => { const h = cam.f * 0.52 / (WALLZ - EYE[2]), base = cam.h + cam.f * 2 / 16, when = riseBy(AT.wall, AT.vault + 2, base, px(TOPY, WALLZ)); return courses({ ...p, y: p.y, h: base - p.y }, h, h * 2.2, when, ruin(RUIN + 1.5, RUIN + 9, px(4.2, WALLZ), p)); }, { ground: px(0, WALLZ) - 20 }),
    pil: NAVE.pil.map((a, k) => a.map(g => masonry(g, p => { const h = 46 - k * 0, out = []; for (let y = p.y + p.h, i = 0; y > p.y; y -= h, i++) out.push([p.x - 2, y - h, p.w + 4, h, AT.wall + 0.6 + k * 1.3 + i * 5.2 / (p.h / h) + noise(p.x + k) * 0.5, y < px(5.5 - k * 1.5, PILZ[k]) ? RUIN + 3.5 + k + 5 * unit((y - p.y) / p.h) : 1e9]); return out; }, { fall: 130 }))),
    side: NAVE.side.map((a, k) => a.map(g => masonry(g, p => courses(p, ...cell(), riseBy(AT.wall + 0.8 + k * 0.8, AT.vault + 1.6 + k * 0.6, p.y + p.h, p.y), ruin(RUIN + 2, RUIN + 9, px(3.4, PILZ[k] - 3), p))))),
    web: NAVE.web.map((g, k) => masonry(g, p => { const spring = px(SPRING + 1, PILZ[min(k, 2)]), top = p.y; return courses(p, ...cell(), (mx, my) => AT.vault + k * 0.75 + 3.2 * unit((p.y + p.h - my) / p.h) * (1 - 0.15 * abs(mx) / X), (x, y, n) => RUIN + (2 - k) * 1.1 + 6 * n * n + 1.5 * abs(x) / X); }, { ground: px(0, 4) }))
  };
  // Scaffolding: poles and boards in front of the far wall. It goes up ahead of the stones and comes down from the top.
  const SCAF = baked(() => bake(K => { const M = new Model(), p = woodM(lin('#a98a5c'), lin('#6b4f30'), 1), b = woodM(lin('#a98a5c'), lin('#6b4f30'), 0), z = 8.1; for (const x of [-5.2, -3.1, -1.1, 1.1, 3.1, 5.2]) for (const d of [0, 0.9]) M.tube([[x, 0, z + d], [x + 0.06, 8, z + d], [x, 17, z + d]], 0.06, 6, p); for (let y = 2.2; y < 17; y += 2.15) { M.box(11.4, 0.07, 0.95, b, { at: [0, y, z + 0.45], cut: 0 }); M.tube([[-5.7, y + 0.9, z], [5.7, y + 0.9, z]], 0.045, 5, b); } for (let y = 0; y < 15; y += 4.3) for (const s of sides) M.tube([[s * 5.2, y, z - 0.05], [s * 1.1, y + 4.3, z - 0.05]], 0.045, 5, p); K.put(M); }, { ...DAY, sunC: [1, 0.9, 0.75] }));
  const MSCAF = masonry(SCAF, p => courses(p, 44, 70, riseBy(AT.wall - 1.2, AT.vault + 0.6, p.y + p.h, p.y), (x, y, n) => AT.glass + 4.5 + 3.2 * unit((y - p.y) / p.h) + n * 0.5), { fall: 30 });

  // ---- Stained glass: pictures that colour whatever light stands behind them (they are multiplied in, not laid on). ----
  const JEWEL = ['#2f6fe0', '#d8323c', '#f4b62e', '#2fa065', '#8a45c9', '#3fb6d9', '#f07a2c'];
  function glassPic(l, t, w, h, paint) { const k = PX * 1.15, cv = document.createElement('canvas'); cv.width = ceil(w * k); cv.height = ceil(h * k); const g = cv.getContext('2d'); g.scale(k, k); g.translate(-l, -t); paint(g); // old glass: uneven, a little bubbly
    g.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 260; i++) { const x = l + noise(i) * w, y = t + noise(i + 0.5) * h, r = 3 + 11 * noise(i * 2.2); g.globalAlpha = 0.1; g.fillStyle = i % 2 ? white : '#10142a'; g.beginPath(); g.ellipse(x, y, r, r * 0.6, i, 0, tau); g.fill(); } return { pic: cv, x: l, y: t, w, h }; }
  const pane = (g, pts, col) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fillStyle = col; g.fill(); g.strokeStyle = '#0d0f16'; g.lineWidth = 1.5; g.stroke(); };
  const GZ = WALLZ + 0.4, wx = x => sx(x, GZ), wy = y => px(y, GZ), ROSEG = baked(function* () {
    const at = (r, a) => [wx(ROSE[0] + r * cos(a)), wy(ROSE[1] + r * sin(a))], q = wx(RR + 0.3); yield; return glassPic(-q, wy(ROSE[1]) - q, 2 * q, 2 * q, g => {
      for (let i = 0; i < 48; i++) pane(g, [at(2.4, i / 48 * tau), at(RR + 0.25, i / 48 * tau), at(RR + 0.25, (i + 1) / 48 * tau), at(2.4, (i + 1) / 48 * tau)], i % 2 ? '#1d3f9c' : '#274fb8');
      for (let i = 0; i < 12; i++) { const a = (i + 0.5) / 12 * tau, b = a + tau / 12, m = (a + b) / 2, col = [JEWEL[0], JEWEL[1]][i % 2]; for (let k = 0; k < 4; k++) { const r0 = lerp(R0, 2.5, k / 4), r1 = lerp(R0, 2.5, (k + 1) / 4); for (const [u, v] of [[a, m], [m, b]]) pane(g, [at(r0, u), at(r1, u), at(r1, v), at(r0, v)], k === 1 ? JEWEL[2] : k === 3 ? (i % 2 ? '#f07a2c' : '#3fb6d9') : col); } const o = at(2.93, m), rr = wx(0.44); g.beginPath(); g.arc(...o, rr, 0, tau); g.fillStyle = i % 2 ? JEWEL[3] : JEWEL[2]; g.fill(); g.stroke(); g.beginPath(); g.arc(...o, rr * 0.45, 0, tau); g.fillStyle = i % 2 ? '#ffe7a0' : JEWEL[1]; g.fill(); g.stroke(); }
      g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(...at(0, 0), wx(R0), 0, tau); g.fill();
    }); });
  // The three tall windows: the long neck, the key in its stone, the horned one. Cut from jittered panes with lead between.
  const LANCG = LANC.map(([a, b, s, h], n) => baked(function* () {
    yield; const top = s + h * 1.5, l = wx(a - h - 0.15), t = wy(top + 0.15), w = wx(a + h + 0.15) - l, H = wy(b - 0.1) - t, P = (u, v) => [l + w * u, t + H * v]; return glassPic(l, t, w, H, g => {
      const nx = 6, ny = round(6 * H / w), jit = (i, j) => P((i + (i && i < nx ? 0.7 * (noise(i * 3 + j * 7 + n) - 0.5) : 0)) / nx, (j + (j && j < ny ? 0.7 * (noise(i * 5 + j * 11 + n * 3) - 0.5) : 0)) / ny), blue = ['#2b62cf', '#3a7fe0', '#2450a8'], warm = ['#f4b62e', '#f08a2c', '#e8d06a'];
      const inside = [(u, v) => { const k = 0.5 + 0.32 * sin(v * 3.6 - 0.5); return v > 0.66 ? hypot((u - 0.5) / 0.5, (v - 0.84) / 0.19) < 1 ? 3 : 0 : v > 0.16 && abs(u - k) < 0.13 || hypot((u - k - 0.1) / 0.24, (v - 0.17) / 0.045) < 1 ? 3 : 0; }, (u, v) => v > 0.68 ? (hypot((u - 0.5) / 0.5, (v - 0.95) / 0.27) < 1 ? 4 : 0) : hypot((u - 0.5) / 0.3, (v - 0.34) / 0.115) < 1 ? 1 : abs(u - 0.5) < 0.1 && v > 0.4 ? 2 : 0, (u, v) => hypot((u - 0.5) / 0.46, (v - 0.5) / 0.13) < 1 ? 1 : hypot((u - 0.5) / 0.27, (v - 0.64) / 0.13) < 1 ? 3 : abs(abs(u - 0.5) - 0.2 - (0.5 - v) * 0.3) < 0.06 && v > 0.2 && v < 0.52 ? 2 : 0][[1, 0, 2][n]];
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const u = (i + 0.5) / nx, v = (j + 0.5) / ny, k = inside(u, v), r = noise(i * 13 + j * 5 + n * 31), edge = i === 0 || i === nx - 1; pane(g, [jit(i, j), jit(i + 1, j), jit(i + 1, j + 1), jit(i, j + 1)], k === 3 ? ['#5fae3c', '#3f8f45', '#86c04a'][floor(r * 3)] : k === 2 ? ['#fff2c8', '#f7e2a0'][floor(r * 2)] : k === 1 ? warm[floor(r * 3)] : k === 4 ? ['#a79bb5', '#8d86a6'][floor(r * 2)] : edge ? (j % 2 ? '#c92f3a' : '#f0b430') : blue[floor(r * 3)]); }
    }); }));
  const SIDEG = [0, 1].map(k => sides.map(s => baked(function* () { // foreshortened, plain coloured lozenges
    yield; const x = s * (WX + 0.3), zc = PILZ[k] - BAY / 2, q = (u, v) => { const p = seen([x, lerp(SW.s, SW.t + 2.9, v), zc + (u - 0.5) * 2 * (SW.h + 0.1)]); return p ? [clamp(p[0], -3000, 3000), clamp(p[1], -3000, 3000)] : [s * 3000, 0]; }, cs = [q(0, 0), q(1, 0), q(0, 1), q(1, 1)], l = max(-X - 20, min(...cs.map(p => p[0]))), r = min(X + 20, max(...cs.map(p => p[0]))), t = max(-Y - 20, min(...cs.map(p => p[1]))), b = min(Y, max(...cs.map(p => p[1]))); if (r - l < 3) return null;
    return glassPic(l, t, r - l, b - t, g => { const nu = 6, nv = 16; for (let j = -1; j < nv * 2; j++) for (let i = 0; i <= nu; i++) { const cx = (i + (j & 1) * 0.5) / nu, cy = j / nv / 2 * 2, du = 0.5 / nu, dv = 1 / nv; if (cy > 1.1) continue; pane(g, [q(cx - du, cy), q(cx, cy - dv), q(cx + du, cy), q(cx, cy + dv)], JEWEL[floor(noise(i * 7 + j * 3 + k * 50 + s) * 6)]); } });
  })));
  const fillBy = (t0, span, size, f) => p => courses(p, size, size * 1.2, (x, y) => t0 + span * f((x - p.x) / p.w, (y - p.y) / p.h), (x, y, n) => RUIN - 0.8 + 3.6 * n);
  const MGLASS = { rose: masonry(ROSEG, fillBy(AT.glass, 4.2, 15, (u, v) => { const a = frac(atan2(v - 0.5, u - 0.5) / tau + 0.25), i = floor(a * 12); return frac(i * 5 / 12) * 0.85 + 0.15 * hypot(u - 0.5, v - 0.5); }), { fall: -40, slow: 0.5 }), lanc: LANCG.map((g, n) => masonry(g, fillBy(AT.glass + 0.8 + n * 0.9, 3.2, 17, (u, v) => 1 - v), { fall: -40, slow: 0.5 })), side: SIDEG.map((a, k) => a.map((g, i) => masonry(g, fillBy(AT.glass + 0.3 + k * 0.7 + i * 0.5, 3, 30, (u, v) => 1 - v), { fall: -40, slow: 0.5 }))) };

  // ---- What stands outside the windows once there are windows: a town, then towers. ----
  const boxes = (n, seed, f) => { const M = new Model(); for (let i = 0; i < n; i++) f(M, i, j => noise(seed + i * 9.7 + j)); return M; };
  const facade = (c, lit = 0.25) => ({ tex(o, x, y, z, u, v, nx) { const h = abs(nx) > 0.6 ? z : x, a = frac(h / 3.1), b = frac(y / 3.4), w = a > 0.25 && a < 0.8 && b > 0.25 && b < 0.82; put3(o, c, 0.85 + 0.2 * n3(x * 0.3, y * 0.3, z * 0.3)); if (w) { blend3(o, [0.2, 0.3, 0.42], 0.8); o[4] = 1; } else o[3] = 0.3; } });
  const CITYL = { ...DAY, ao: 6, fog: [lin('#cbd8de'), 50, 260] }, CITY = baked(() => bake(K => K.put(boxes(46, 3, (M, i, r) => { const z = 55 + 150 * r(1), x = (i / 46 - 0.5) * (100 + z * 0.9), h = (16 + 46 * r(2) * r(3)) * (0.7 + z / 150), w = 9 + 8 * r(4), m = facade([lin('#c9b9a4'), lin('#a8b4bd'), lin('#8fa3b3'), lin('#d6cfc2'), lin('#b08a72')][floor(r(5) * 5)]); M.box(w, h, w, m, { at: [x, h / 2, z], cut: 0 }); if (r(6) > 0.5) M.box(w * 0.6, h * 0.22, w * 0.6, m, { at: [x, h * 1.1, z], cut: 0 }); if (r(7) > 0.7) M.box(0.5, 12, 0.5, plain(C.iron), { at: [x, h * 1.22 + 5, z], cut: 0 }); })), CITYL, { box: [-X, -Y, X, cam.h + 60] }));
  const MCITY = masonry(CITY, p => courses(p, 26, 30, (x, y) => AT.city + 1.5 + 5 * noise(floor(x / 38)) + 3 * unit((p.y + p.h - y) / p.h), (x, y, n) => RUIN + 1 + 5 * noise(floor(x / 38) + 5) + 2.5 * unit((y - p.y) / p.h) + n), { fall: -14, slow: 0.7 });
  const TOWN = baked(() => bake(K => K.put(boxes(30, 91, (M, i, r) => { const z = 34 + 40 * r(1), x = (i / 30 - 0.5) * (70 + z), h = 6 + 5 * r(2), w = 6 + 3 * r(3), d = 7, m = facade([lin('#dccbb0'), lin('#c8a184'), lin('#e4dbc8')][floor(r(5) * 3)]), rf = plain(lin(['#9a4a35', '#7d5148', '#5f5f68'][floor(r(6) * 3)])); M.box(w, h, d, m, { at: [x, h / 2, z], cut: 0 }); const a = [x - w / 2 - 0.3, h, z - d / 2], b = [x + w / 2 + 0.3, h, z - d / 2], t = [x, h + w * 0.55, z - d / 2], q = p => [p[0], p[1], z + d / 2]; M.flat([a, t, b], m); M.flat([a, q(a), q(t), t], rf); M.flat([t, q(t), q(b), b], rf); M.box(0.9, 3, 0.9, plain(lin('#8a5a48')), { at: [x + w * 0.25, h + w * 0.4, z], cut: 0 }); })), CITYL, { box: [-X, -Y, X, cam.h + 60] }));
  const MTOWN = masonry(TOWN, p => courses(p, 24, 34, (x, y) => AT.wall - 3 + 4 * noise(floor(x / 60)) + 2 * unit((p.y + p.h - y) / p.h), (x, y, n) => AT.city + 1 + 4 * noise(floor(x / 60) + 7) + n), { fall: -14, slow: 0.7 });

  // ---- The stone's own pictures: both halves in morning, evening and window light, and what grows on it. ----
  const LA = { ...DAY, sun: daysun(-1.05) }, LB = { ...DAY, sun: daysun(1.05), sunC: [1.3, 1.1, 0.84] }, ROCKBOX = () => boxOf([[-2.6, -0.3, -1.6], [2.6, 2.2, -1.6]], 16);
  const ROCK = { a: null, b: null, i: null }; for (const [k, L] of [['a', LA], ['b', LB], ['i', INSIDE]]) ROCK[k] = sides.map(s => baked(() => bake(K => K.put(rockMesh(rockHalf(s))), L, { box: ROCKBOX(), ao: 0.45 })));
  const KEYP = {}; for (const [k, L] of [['a', LA], ['b', LB], ['i', INSIDE]]) KEYP[k] = baked(function* () { keyReady(); return yield* bake(K => K.put(keyStuck(), ONE, [SLOT[0], KEYY, SLOT[2]]), { ...L, ao: 0.08 }, { box: boxOf([[-0.6, 1.5, -0.4], [0.6, 3.4, -0.4]], 12) }); });
  const mossOf = (q, lo) => skin((x, y, z) => 0.02 + 0.035 * n3(x * 9, y * 9, z * 9), (o, x, y, z) => { const a = n3(x * 26, y * 26, z * 26), b = fbm(x * 4, y * 4, z * 4); put3(o, C.moss, 0.45 + 0.9 * a); blend3(o, C.mossD, step(0.4, 0.7, b) * 0.6); o[3] = 0.03 * a; }, (x, y, z) => fbm(x * 1.7 + 5, y * 1.5, z * 1.7) + 0.22 * y - 0.05 * x > q && hypot(x, z - SLOT[2]) > 0.26 + 0.1 * n3(x * 9, y * 9, z * 9) && y > lo);
  const MOSS = [0.68, 0.58, 0.5].map(q => baked(() => bake(K => K.put(mossOf(q, 0.02)), DAY, { box: ROCKBOX(), ao: 0.12 })));
  const ICE = baked(() => bake(K => { K.put(skin((x, y, z) => 0.07 + 0.06 * n3(x * 2, y * 2, z * 2), (o, x, y, z) => { const a = fbm(x * 3, y * 3, z * 3); put3(o, C.snow, 0.72 + 0.25 * a); o[3] = 0.05 * a; o[4] = 0.25; }, (x, y, z) => y + 0.5 * fbm(x * 2, y, z * 2) > 1.35 && hypot(x, z - SLOT[2]) > 0.13)); const M = new Model(), m = { tex(o, x, y, z) { put3(o, lin('#bfe0f2'), 0.8 + 0.3 * n3(x * 20, y * 5, z * 20)); o[4] = 1.3; } }; for (let i = 0; i < 26; i++) { const x = -1.75 + 3.5 * i / 25, z = -1.3 * sqrt(max(0, 1 - (x / 2.05) ** 2)) * 0.98, h = 0.2 + 0.5 * noise(i * 3.3), y = 1.12 + 0.24 * noise(i) * (1 - abs(x) / 2); M.tube([[x, y, z], [x, y - h * 0.5, z - 0.02], [x, y - h, z - 0.02]], u => 0.045 * (1 - u) + 0.003, 6, m); } for (const s of sides) for (let i = 0; i < 3; i++) M.tube([[s * (0.1 + i * 0.09), KEYY + 0.12 + i * 0.02, -0.17], [s * (0.1 + i * 0.09), KEYY - 0.02 - 0.1 * noise(i + s), -0.17]], u => 0.018 * (1 - u) + 0.002, 5, m); K.put(M); }, { ...DAY, sky: [0.62, 0.72, 0.92] }, { box: ROCKBOX(), ao: 0.15 }));
  // Hands in ochre, blown round on the stone by the first ones who pulled. They never quite wear off.
  const handShape = (x, y) => { let d = hypot(x, y * 0.9) - 0.065; for (let i = 0; i < 4; i++) { const a = (i - 1.5) * 0.24, u = clamp(x * sin(a) + y * cos(a), 0, 0.17 - 0.015 * abs(i - 1.3)); d = min(d, hypot(x - u * sin(a), y - u * cos(a)) - 0.017); } const u = clamp(x * sin(1.15) + y * cos(1.15), 0, 0.13); return min(d, hypot(x - u * sin(1.15), y - u * cos(1.15)) - 0.02); };
  const HANDS = [[-0.95, 0.72, -0.2, 1], [-0.62, 0.98, 0.15, -1], [0.85, 0.66, 0.3, 1], [1.15, 0.92, -0.1, -1], [0.55, 1.02, 0.05, 1]];
  const skinOf = { paint: () => skin(0.012, (o, x, y, z) => { const a = n3(x * 30, y * 30, z * 30); put3(o, C.ochre, 0.7 + 0.5 * a); o[3] = 0; }, (x, y, z) => z < 0 && HANDS.some(([a, b, r, f]) => { const p = x - a, q = y - b, u = (p * cos(r) + q * sin(r)) * f, v = -p * sin(r) + q * cos(r); return handShape(u, v) < 0.004 * (n3(x * 40, y * 40, 1) * 4 - 2); })),
    gold: () => skin(0.014, (o, x, y, z) => { put3(o, lin('#ffb92e'), 0.95); o[3] = 0.012; o[4] = 1.2; o[5] = 0.55; }, (x, y, z) => z < 0.1 && abs(x - seamX(y)) < 0.017 + 0.012 * n3(y * 9, 1, 1) || z < 0 && y < 1.3 && abs(x - seamX(0.8) - (y - 0.8) * 1.5) < 0.016 && x > 0.02 && x < 0.62 || z < 0 && abs(x - seamX(0.5) + (y - 0.35) * 1.8) < 0.016 && x < 0 && x > -0.6) };
  const PAINT = baked(() => bake(K => K.put(skinOf.paint()), DAY, { box: ROCKBOX() })), GOLDLINE = baked(() => bake(K => K.put(skinOf.gold()), INSIDE, { box: ROCKBOX() }));
  const MGOLD = masonry(GOLDLINE, p => courses(p, 12, 40, (x, y) => AT.mend + 2.2 * unit((y - p.y) / p.h) + 0.7 * abs(x) / 200), { fall: 0, slow: 0.3 });

  // A colder or warmer ground comes in from the side with a ragged edge.
  const maskPic = lazy(() => { const w = 360, h = 120, cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'), im = g.createImageData(w, h); for (let j = 0, i = 3; j < h; j++) for (let x = 0; x < w; x++, i += 4) im.data[i] = 255 * (1 - step(0.5, 0.66, x / w + 0.3 * (fbm(x * 0.05, j * 0.09, 3) - 0.5))); g.putImageData(im, 0, 0); return cv; });
  let scr = null; function wipe(c, p, u, flip = 1) { if (!p || u <= 0) return; if (u >= 1) { show(c, p); return; } const W = p.pic.width, H = p.pic.height; scr ||= document.createElement('canvas'); if (scr.width < W || scr.height < H) { scr.width = W; scr.height = H; } const g = scr.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H); g.drawImage(p.pic, 0, 0); g.globalCompositeOperation = 'destination-in'; g.save(); if (flip < 0) { g.translate(W, 0); g.scale(-1, 1); } g.drawImage(maskPic(), W * -2.45 * (1 - u), 0, W * 3, H); g.restore(); c.drawImage(scr, 0, 0, W, H, p.x, p.y, p.w, p.h); }

  // ---- Where the light is in its round. It goes like the hand of a clock, one slow turn in twelve seconds. ----
  const handOf = T => sin((T - 46) / 12 * tau - 0.6);
  const outdoors = T => T > RUIN ? 0.7 * step(RUIN + 2, RUIN + 7, T) * (1 - step(177, 182, T)) : 1 - step(AT.vault - 2, AT.vault + 2.5, T);
  function stone(c, T, open = 0) {
    const w = 0.5 + 0.5 * handOf(T), o = T > RUIN ? step(RUIN + 1, RUIN + 6, T) : outdoors(T), d = open * cam.f / (-0.4 - EYE[2]), two = (P, dx) => { if (o > 0) { show(c, P.a(), dx); show(c, P.b(), dx, 0, w); } if (o < 1) show(c, P.i(), dx, 0, o > 0 ? 1 - o : 1); };
    for (const k of [0, 1]) two({ a: ROCK.a[k], b: ROCK.b[k], i: ROCK.i[k] }, sides[k] * d); return two;
  }
  // The shadow of stone and key on the ground, turning with the light.
  const SHADE = lazy(() => { const cv = document.createElement('canvas'); cv.width = 200; cv.height = 200; const g = cv.getContext('2d'); g.filter = 'blur(5px)'; g.fillStyle = black; g.beginPath(); g.ellipse(100, 62, 74, 40, 0, 0, tau); g.fill(); g.fillRect(93, 62, 14, 78); g.beginPath(); g.ellipse(100, 150, 24, 28, 0, 0, tau); g.fill(); return cv; });
  function gnomon(c, T, a) { const h = handOf(T), q = seen([0, 0, -0.5]), k = cam.f / q[2]; c.save(); c.globalAlpha = a; c.translate(q[0], q[1]); c.transform(1, 0, h * 2.6, 1, 0, 0); c.scale(k * 2.7 / 100, k * (0.5 + 0.16 * (1 - h * h)) / 100); c.drawImage(SHADE(), -100, -62); c.restore(); }

  const grow = (T, a, b) => { const u = go(T, a, b); return u <= 0 ? 0 : 1 - pow(1 - u, 2.2); };
  // ---- The woods: [kind, x, z, size, sprouts, full grown, falls, side]. ----
  const WOODS = (() => { const o = []; for (let i = 0; i < 22; i++) { const s = i % 2 ? 1 : -1, x = s * (3.6 + 17 * noise(i * 3.7)), z = 4.5 + 30 * noise(i * 2.9); o.push([noise(i * 8.8) > 0.66 ? 'giant' : noise(i * 8.8) > 0.42 ? 'umbrella' : 'cycad', x, z, 0.7 + 0.5 * noise(i), AT.green + 0.4 + 2.5 * noise(i * 1.3), 4.5, AT.ice + 1 + 1.6 * noise(i * 6.1), s]); } o.push(['giant', -6.2, 7, 1.05, AT.green + 0.6, 5, AT.ice + 2, -1], ['umbrella', 7.2, 9, 1.1, AT.green + 1, 5, AT.ice + 1.4, 1], ['cycad', 3.9, 1.8, 0.95, AT.green + 0.8, 3, AT.ice + 1, 1], ['cycad', -4.3, 3, 1.05, AT.green + 1.4, 3, AT.ice + 1.8, -1]);
    for (let i = 0; i < 16; i++) { const s = i % 2 ? 1 : -1; o.push(['pine', s * (4 + 20 * noise(i * 5.1)), 9 + 34 * noise(i * 3.3), 0.7 + 0.5 * noise(i * 2), AT.thaw + 1.5 + 3 * noise(i * 1.9), 5, AT.shrine + 8 * noise(i * 7.7) + 4, s]); }
    for (let i = 0; i < 13; i++) { const s = i % 2 ? 1 : -1; o.push(['oak', s * (5.5 + 17 * noise(i * 4.3 + 1)), 7 + 30 * noise(i * 6.3), 0.7 + 0.4 * noise(i * 3), AT.grass + 3 + 5 * noise(i * 2.2), 7, AT.apse + 2 + 6 * noise(i * 9.1), s]); } o.push(['oak', 4.9, 3.4, 0.8, AT.grass + 1.5, 9, AT.rot + 2, 1]); for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1; o.push([['oak', 'giant', 'umbrella', 'pine'][i % 4], s * (3.9 + 15 * noise(i * 3.9 + 2)), 4 + 22 * noise(i * 2.3 + 4), 0.6 + 0.45 * noise(i * 1.1), RUIN + 3 + 5 * noise(i * 1.7), 7, 1e9, s]); } o.push(['oak', -4.7, 1.8, 0.62, RUIN + 4, 7, 1e9, -1], ['cycad', 4.4, 1.2, 0.8, RUIN + 5, 6, 1e9, 1]); return o; })();
  const LOW = list(LITE ? 34 : 60, i => { const s = noise(i * 2.2) > 0.5 ? 1 : -1, z = -3.6 + 9 * pow(noise(i * 3.1), 1.3); return [s * (z < 1.2 ? 2.1 + 2.6 * noise(i * 1.9) : 6 * noise(i * 1.9)), z, 0.6 + 0.5 * noise(i * 5.5), noise(i * 7.3)]; });
  // What the ash leaves standing: bare trunks, one after another gone.
  const SNAGS = [[-6.2, 7, 1.05, -1], [5.4, 8.5, 0.8, 1], [-9, 15, 0.9, 1], [10.5, 17, 1, -1], [3.2, 21, 0.75, 1], [-3.9, 24, 0.9, -1], [-14, 26, 1, 1], [16, 30, 1.1, -1], [7.6, 33, 0.9, 1], [-7.5, 36, 1, -1]];
  const snags = (items, T) => SNAGS.forEach(([x, z, s, f], i) => { const a = step(41 + 0.25 * i, 43 + 0.25 * i, T), t = max(0, T - 47.6 - 0.55 * i); if (a > 0 && t < 2) items.push([z + 0.02, c => plant(c, TREES.dead, x, z, s, 1 - 0.8 * step(0.4, 1.9, t), f * 0.5 * t * t, a * (1 - step(1.3, 2, t)), f)]); });
  function woods(items, T) {
    if (T < 56) snags(items, T);
    for (const [k, x, z, s, b, g, f, side] of WOODS) { if (T < b || T > f + 1.8) continue; const u = grow(T, b, b + g), t = max(0, T - f), lean = 0.02 * sin(T * 1.9 + x) + side * 0.9 * t * t * 0.4; items.push([z, c => plant(c, TREES[k], x, z, s, u * (1 - 0.75 * step(0.3, 1.8, t)), -lean * side * side, 1 - step(1.1, 1.8, t), x > 0 ? 1 : -1)]); }
    for (const [x, z, s, n] of LOW) { const wind = 0.08 * sin(T * 2.3 + x * 0.8 + z) + 0.05 * sin(T * 3.7 + x); const f = grow(T, AT.green - 1 + 3 * n, AT.green + 3 + 3 * n) * (1 - step(AT.ice + n, AT.ice + 1.4 + n, T)); if (f > 0.02) items.push([z - 0.01, c => plant(c, TREES.fern, x, z, s * 0.9, f, wind, 1, n > 0.5 ? 1 : -1)]); const g = grow(T, AT.grass - 0.6 + 2 * n, AT.grass + 2 + 2 * n) * (1 - step(AT.menhir + 1 + 4 * n, AT.menhir + 3 + 4 * n, T) * (n > 0.35 ? 1 : 0.55)) * (1 - step(AT.apse - 1 + n, AT.apse + 1 + n, T)); const g2 = grow(T, RUIN + 2.5 + 3 * n, RUIN + 7 + 4 * n); if (g2 > 0.02) items.push([z - 0.01, c => plant(c, n > 0.45 ? TREES.fern : TREES.tuft, x, z, s * 0.9, g2, wind, 1, n > 0.5 ? 1 : -1)]); if (g > 0.02) items.push([z - 0.01, c => plant(c, TREES.tuft, x, z, s * 1.2, g, wind * 1.6, 1, n > 0.5 ? 1 : -1)]); }
  }
  // Ice: a wall of it comes down the valley, stands a while and draws back.
  const GLAC = baked(() => bake(K => K.put(new Model().surf(LITE ? 70 : 120, LITE ? 18 : 30, (u, v) => { const x = (u - 0.5) * 90, n = fbm(x * 0.12, v * 2, 4), r = 1 - abs(n3(x * 0.35, v * 1.5, 2) * 2 - 1); return [x, v * (13 + 5 * n3(x * 0.07, 1, 1)) - 0.3, 24 + 6 * v * v + 2.6 * n + 1.5 * r + 0.004 * x * x]; }, { tex(o, x, y, z) { const a = fbm(x * 0.5, y * 0.25, z * 0.5), r = n3(x * 1.4, y * 0.3, z); put3(o, lin('#a9d3ea'), 0.55 + 0.6 * r); blend3(o, C.snow, step(0.45, 0.7, a + y * 0.018)); blend3(o, lin('#3d86b5'), step(0.5, 0.25, r) * 0.5); o[3] = 0.9 * a + 0.5 * r; o[4] = 0.35; } })), { ...DAY, ao: 2.5, sky: [0.6, 0.7, 0.9], fog: [lin('#d3e2ee'), 25, 90] }, { box: [-X - 30, -Y, X + 30, cam.h + 70] }));
  const snowing = (c, T, a, n = some(170)) => { if (a <= 0) return; c.fillStyle = '#ffffff'; for (const b of [0, 1]) { c.globalAlpha = a * (b ? 0.9 : 0.55); c.beginPath(); for (let i = b; i < n; i += 2) { const d = 0.35 + noise(i * 1.3), x = ((noise(i * 2.7) * 2 * X + T * (90 + 130 * d) + 30 * sin(T * 1.5 + i)) % (2 * X + 40)) - X - 20, y = ((noise(i * 3.9) * 2 * Y + T * (170 + 210 * d)) % (2 * Y + 40)) - Y - 20, r = 1.6 + 3.6 * d; c.moveTo(x + r, y); c.arc(x, y, r, 0, tau); } c.fill(); } c.globalAlpha = 1; };
  const HERDS = [['mammoth', 30, 1, 7.2, 60.5, 74, 1, 5], ['deer', 17, 0.95, 9.5, 66.5, 78, -1, 6], ['horse', 23, 1, 15, 66, 84, 1, 11], ['horse', 42, 1, 13, 68, 90, -1, 8]];
  function herds(items, T) { HERDS.forEach(([k, z, s, v, a, b, dir, n], g) => { if (T < a || T > a + 40) return; for (let i = 0; i < n; i++) { const zz = z + (noise(i * 3.3 + g) - 0.5) * z * 0.35, W = 1.3 * X / cam.f * (zz + 6) + 8, x = dir * (-W - i * (k === 'mammoth' ? 6.5 : 3.1) - 2 * noise(i + g) + (T - a) * v * (0.95 + 0.1 * noise(i * 2 + g))); if (abs(x) < W + 6) items.push([zz, c => beast(c, k, x, zz, s * (0.75 + 0.35 * noise(i * 5 + g)), dir)]); } }); }

  function menhirs(items, T) { MEN.forEach(([x, z, h, w, s], i) => { const b = AT.menhir + i * 0.75, e = AT.rot - 1 + i * 0.9; if (T < b || T > e + 3) return; const u = go(T, b, b + 2.2), up = 1 - soft(u), t = max(0, T - e), q = seen([x, 0, z]), sd1 = s % 2 ? 1 : -1; items.push([z, c => { const r = sd1 * (1.45 * up + 1.5 * soft(go(t, 0, 0.9))); showAt(c, MENS[i](), q[0], q[1], { r, dy: (1 - step(0, 0.1, u)) * 40 + 60 * cam.f / 800 * step(1, 3, t), a: step(0, 0.08, u) * (1 - step(2.2, 3, t)) }); if (u < 1 && u > 0.02) { const k = cam.f / q[2], top = [q[0] + sin(r) * h * 0.95 * k, q[1] - cos(r) * h * 0.95 * k]; c.strokeStyle = '#c7a873'; c.lineWidth = 2.4; for (const g of [0, 1, 2]) { const e1 = seen([x - sd1 * (4.2 + g * 0.6), 1.1, z - 0.6 + g * 0.5]); c.beginPath(); c.moveTo(...top); c.quadraticCurveTo((top[0] + e1[0]) / 2, (top[1] + e1[1]) / 2 + 14 * (1 - u), e1[0], e1[1]); c.stroke(); } } }]); if (u < 1 && u > 0.02) for (let g = 0; g < 3; g++) { const xx = x - sd1 * (4.4 + g * 0.6 + 0.9 * u); items.push([z - 0.6 + g * 0.5, c => person(c, xx, z - 0.6 + g * 0.5, i * 5 + g, 0.9)]); } }); }
  function shrine(items, T) {
    if (T < AT.shrine || T > AT.rot + 9) return;
    SHR.forEach(([, b, d, p, s, kind], i) => { if (T < b || T > d + 2.2) return; const u = go(T, b, b + 0.8), e = (1 - soft(u)), t = max(0, T - d), q = seen(p), g = seen([p[0], 0, p[2]]), rot = kind === 'post' ? s * (1.35 * e + 1.35 * soft(go(t, 0, 1.1))) : kind === 'rafter' ? s * 0.9 * e + s * 1.2 * t * t : s * (0.25 * e) + s * 0.5 * t, dy = kind === 'post' ? 0 : -260 * e + min(g[1] - q[1], 900 * t * t); items.push([p[2] + (kind === 'post' ? 0 : -0.02), c => showAt(c, SHRP[i](), q[0], q[1], { r: rot, dy, a: step(0, 0.25, u) * (1 - step(1.5, 2.2, t)) })]); });
    if (T > AT.shrine + 3.6) items.push([-0.9, c => MTHATCH(c, T)]);
  }
  const MTHATCH = masonry(THATCH, p => courses(p, 38, 60, riseBy(AT.shrine + 3.8, AT.shrine + 6, p.y + p.h, p.y), (x, y, n) => AT.rot + 0.2 + 2.8 * n), { fall: 50, ground: 380 });
  const MAPSE = masonry(APSE, p => courses(p, 30, 54, riseBy(AT.apse, AT.apse + 5, p.y + p.h, p.y), (x, y, n) => AT.wall + 2.5 + 4 * unit((y - p.y) / p.h) + n * 0.6), { ground: 330 });

  // Coloured light from the rose, wandering over floor and stone as the sun goes round outside.
  function spill(c, T, a) { const p = ROSEG(); if (a <= 0 || !p) return; const h = handOf(T) * 0.8, q = seen([h * 2.6, 0, -1.2]); c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = a; c.translate(q[0], q[1]); c.transform(1, 0, -h * 1.1, 1, 0, 0); c.scale(1.25, 0.5); c.drawImage(p.pic, -p.w / 2, -p.h / 2, p.w, p.h); c.restore(); }

  const night = (c, T) => { const a = step(177.5, 184, T); if (a <= 0) return; c.save(); c.globalCompositeOperation = 'multiply'; const g = c.createLinearGradient(0, LOCK.h - 120, 0, LOCK.h + 60); g.addColorStop(0, css(mixc([255, 255, 255], [255, 255, 255], a))); g.addColorStop(1, css(mixc([255, 255, 255], [112, 128, 190], a))); c.fillStyle = g; c.fillRect(-X - 2, LOCK.h - 120, 2 * X + 4, Y - LOCK.h + 122); c.restore(); };
  const MOSSH = sides.map(s => baked(() => bake(K => { const M = mossOf(0.56, 0.02), m = M.M[0], keepIt = m.cut, half = halfCut(s), n = { ...m, cut: (x, y, z) => keepIt(x, y, z) || half(x, y, z) }; M.M = M.M.map(() => n); K.put(M); }, DAY, { box: ROCKBOX(), ao: 0.12 })));
  // ---- The locked picture. Everything behind, then whatever stands round the stone from far to near. ----
  function lock(c, T) {
    const walls = T > AT.wall;
    sky(c, T); stars(c, T); clouds(c, T, 0.75 * (1 - 0.8 * step(177, 182, T)));
    const ld = (k, a) => a > 0 && show(c, LANDS[k](), 0, 0, a); ld('young', 1 - step(60.5, 62, T)); { const a = 0.5 * (1 - step(48.5, 53, T)); if (a > 0) { c.globalAlpha = a; c.fillStyle = '#8f8a84'; c.fillRect(-X, px(70, 300), 2 * X, cam.h - px(70, 300) + 30); c.globalAlpha = 1; } } ld('iced', step(AT.ice, AT.ice + 2.6, T) * (1 - step(68, 71, T))); ld('mild', step(66, 69.5, T) * (1 - step(174, 177.5, T))); ld('young', step(172, 176, T)); if (T > 177) { c.globalCompositeOperation = 'multiply'; c.globalAlpha = 0.72 * step(177.5, 183.5, T); c.fillStyle = '#3a4a86'; c.fillRect(-X, px(95, 400), 2 * X, cam.h - px(95, 400) + 10); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
    if (T > AT.wall - 3) MTOWN(c, T); if (T > AT.city) MCITY(c, T); outside(c, T);
    const gl = hold(T, AT.ice + 0.6, AT.ice + 3.4, AT.thaw - 0.4, AT.thaw + 3); if (gl > 0) show(c, GLAC(), 0, 420 * (1 - gl));
    // Floors, one over the other.
    const fl = [['mud', -1, 0], ['green', AT.green - 0.5, 4], ['snow', AT.ice, 3], ['grass', AT.thaw, 3], ['earth', AT.menhir - 1, 5], ['slabs', AT.apse - 1.5, 3.5], ['tiles', AT.vault + 1, 5], ['green', RUIN + 1.5, 7]]; fl.forEach(([k, b, d], i) => { if (T < b) return; const nx = fl[i + 1], nn = fl[i + 2]; if (i === 1 && T > RUIN) return; const gone1 = k === 'slabs' || !nx ? nn && T > nn[1] + nn[2] : T > nx[1] + nx[2] && !(nx[0] === 'slabs' && T < AT.vault); if (!gone1) wipe(c, FLOOR[k](), go(T, b, b + d), i % 2 ? 1 : -1); });
    const items = []; if (T < AT.vault + 3 || T > RUIN) woods(items, T); if (T < AT.vault + 3) { herds(items, T); menhirs(items, T); shrine(items, T); }
    if (T > AT.apse) items.push([5.6, c1 => T < AT.wall + 8 && MAPSE(c1, T)]);
    if (T > AT.wall - 1.5) items.push([8, c1 => T < AT.glass + 10 && MSCAF(c1, T)]);
    if (walls) {
      items.push([WALLZ + 0.1, c1 => { c1.save(); c1.globalCompositeOperation = 'multiply'; if (T > AT.glass) { MGLASS.rose(c1, T); MGLASS.lanc.forEach(f => f(c1, T)); MGLASS.side[0].forEach(f => f(c1, T)); } c1.restore(); leak(c1, T); embers(c1, T); MAS.far(c1, T); }]);
      for (const k of [0, 1]) { for (const i of [0, 1]) { items.push([PILZ[k] - BAY + 0.2, c1 => { if (k && T > AT.glass) { c1.save(); c1.globalCompositeOperation = 'multiply'; MGLASS.side[1][i](c1, T); c1.restore(); } MAS.side[k][i](c1, T); }]); items.push([PILZ[k] - 0.1, c1 => MAS.pil[k][i](c1, T)]); } }
      for (const k of [0, 1, 2]) items.push([PILZ[k] - BAY + 0.1 - (k === 2) * 9, c1 => MAS.web[k](c1, T)]);
    }
    folk(items, T, T < AT.menhir ? 0 : T < ACT3 + 2 ? lerp(0, 0.75, pow(go(T, AT.menhir, AT.lamps), 0.5)) * (1 - step(ACT3 - 2, ACT3 + 1, T)) : 0.6 * hold(T, A3.go - 1, A3.go + 1, RUIN + 0.5, RUIN + 3.5));
    items.push([0, c1 => {
      const o = outdoors(T), gp = gapNow(T), q0 = seen([0, 0, -0.45]), kk = cam.f / q0[2]; gnomon(c1, T, 0.5 * o); c1.fillStyle = 'rgba(14,12,12,0.3)'; for (const r of [1, 0.9]) { c1.beginPath(); c1.ellipse(q0[0], q0[1] + 0.1 * kk, (2.25 + gp) * kk * r, 0.44 * kk * r, 0, 0, tau); c1.fill(); } hollow(c1, gp, T < A3.calm ? step(A3.open, A3.open + 1, T) * (1 - 0.6 * step(141, 144, T)) : 0.25 * (1 - step(RUIN, RUIN + 4, T)), step(RUIN + 2, RUIN + 8, T)); bandOut(c1, T < 141 ? T : 0); if (T > RUIN) for (const [x, z, s, n] of [[0.1, 0.1, 1.15, 0], [-0.3, -0.3, 0.95, 0.2], [0.35, -0.5, 0.8, 0.6], [-0.05, -0.75, 0.6, 0.9]]) plant(c1, TREES.fern, x, z, s, grow(T, RUIN + 3 + n, RUIN + 8 + n), 0.05 * sin(T * 2 + x * 9)); const two = stone(c1, T, gp);
      const m = [0, 1, 2].map(i => step(AT.green + 1 + i * 1.6, AT.green + 2.6 + i * 1.6, T) * (1 - step(AT.ice + 0.5, AT.ice + 2, T)) + step(AT.grass + 1 + i * 3, AT.grass + 4 + i * 3, T) * (i < 1 ? 1 : 1 - step(AT.shrine, AT.shrine + 3, T)) * (1 - step(AT.wall, AT.wall + 5, T))); if (T < A3.open) m.forEach((a, i) => show(c1, MOSS[i](), 0, 0, min(1, a))); else for (const k of [0, 1]) show(c1, MOSSH[k](), sides[k] * gp * cam.f / 5.6, 0, step(RUIN + 2, RUIN + 8, T));
      if (T < A3.open) show(c1, PAINT(), 0, 0, step(AT.hand1 + 1.2, AT.hand1 + 2.4, T) * (1 - 0.45 * step(AT.apse, AT.glass, T))); if (T > AT.mend && T < A3.open) MGOLD(c1, T);
      if (T < KT.on) two(KEYP, 0); else shoot(c1, T < RUIN ? INSIDE : { ...DAY, sunC: mixc(INSIDE.sunC, [0.9, 0.9, 1], step(RUIN, RUIN + 6, T)) }, K => K.put(keyStuck(), mul(spin(2, -0.1 * step(A3.open, A3.open + 1.6, T)), spin(1, keyTurnAt(T))), [SLOT[0] + gp, KEYY, SLOT[2]])); show(c1, ICE(), 0, 0, hold(T, AT.ice + 1.2, AT.ice + 3, AT.thaw - 0.6, AT.thaw + 1.4));
    }]);
    items.sort((a, b) => b[0] - a[0]); for (const q of items) q[1](c);
    bandOut(c, T >= 141 ? T : 0); candles(c, T); const lit = step(AT.glass + 1, AT.glass + 5, T) * (1 - coverAt(T)) * (1 - step(RUIN - 0.5, RUIN + 2, T)); if (lit > 0) { spill(c, T, 0.34 * lit); shafts(c, T, lit); } hush(c, T); night(c, T);
    ashfall(c, T, 1 - step(46.5, 50.5, T)); snowing(c, T, hold(T, AT.ice - 0.3, AT.ice + 1.4, AT.thaw - 1.5, AT.thaw + 0.6));
  }

  // ---- Live painting: whatever moves by itself is fired anew each frame, only as large as it is seen. ----
  const SHOTS = []; let shotAt = 0; const LQ = LITE ? 0.9 : 1;
  function shoot(c, L, put, { plain = LITE, dx = 0, dy = 0, a = 1, q = 1, crop } = {}) { // crop: [left, top, right, bottom], when only that much of it can be seen
    const k = PX * LQ * q, x0 = max(-X - 2, crop ? crop[0] : -1e9), y0 = max(-Y - 2, crop ? crop[1] : -1e9), W = ceil((min(X + 2, crop ? crop[2] : 1e9) - x0) * k), H = ceil((min(Y + 2, crop ? crop[3] : 1e9) - y0) * k); if (W < 4 || H < 4) return null; live.open({ e: cam.e, r: [1, 0, 0], u: [0, 1, 0], w: [0, 0, 1], f: cam.f * k, cx: (cam.hx - x0) * k, cy: (cam.h - y0) * k, W, H }); put(live);
    const v = live.now(L, { plain }); if (!v) return null; const s = SHOTS[shotAt] ||= document.createElement('canvas'); shotAt = (shotAt + 1) % 6; if (s.width < v.w || s.height < v.h) { s.width = max(s.width, v.w); s.height = max(s.height, v.h); } const g = s.getContext('2d'); g.clearRect(0, 0, v.w + 2, v.h + 2); g.putImageData(v.im, 0, 0);
    const x = v.l / k + x0, y = v.t / k + y0; if (a < 1) c.globalAlpha = a; c.drawImage(s, 0, 0, v.w, v.h, x + dx, y + dy, v.w / k, v.h / k); c.globalAlpha = 1; return { x, y, w: v.w / k, h: v.h / k };
  }

  // ---- Dinosaurs. Each is built facing +x with its feet on y 0, from ovals along a spine, and posed by a few numbers. ----
  const hide = (back, side, belly, { stripe = 0, scale = 7, spots = 0 } = {}) => ({ tex(o, x, y, z, u, v, nx, ny, nz) {
    const a = n3(x * scale, y * scale, z * scale), b = n3(x * 1.3, y * 1.3, z * 1.3), up = ny + 0.35 * (b - 0.5); put3(o, side, 0.72 + 0.5 * a); blend3(o, back, step(0.05, 0.75, up)); blend3(o, belly, step(-0.15, -0.75, up)); if (stripe) blend3(o, back, stripe * step(0.56, 0.7, n3(x * 2.6 + b * 2, y * 0.7, 5)) * step(-0.5, 0.2, up)); if (spots) blend3(o, belly, spots * step(0.68, 0.76, n3(x * 3.4, y * 3.4, z * 3.4)) * step(0, 0.4, up)); o[3] = 0.03 * a; o[4] = 0.12; } });
  const HORN = { tex(o, x, y, z) { put3(o, lin('#d9ccae'), 0.7 + 0.4 * n3(x * 9, y * 9, z * 9)); o[4] = 0.4; } }, EYE1 = plain(lin('#e0a524'), 1, 0.25), PUP = plain([0.01, 0.01, 0.01], 1.5), GUM = plain(lin('#8f3a3a'), 0.5), TOOTH = plain(lin('#efe6cf'), 0.6);
  const knee = (h, a, l1, l2, f = 1) => { const d = sub(a, h), L = min(hypot(...d), (l1 + l2) * 0.995), k = (l1 * l1 - l2 * l2 + L * L) / (2 * L), q = sqrt(max(0, l1 * l1 - k * k)), n = norm(d), p = norm([-n[1] * f, n[0] * f, 0]), s = p[0] >= 0 ? 1 : -1; return add(add(h, n, k), p, q * s * f); };
  const KNIGHT = { // proportions of the two hunters
    rex: { hip: 3.3, wide: 0.62, th: 1.5, sh: 1.45, me: 0.95, toe: 0.75, r: 1, seg: 14, tail: [[-6.6, 0.9], [-5, 0.5], [-3.2, 0.2], [-1.5, 0.15]], head: 1.75, hw: 0.5, m: hide(lin('#4a2b22'), lin('#a4532f'), lin('#e2b98a'), { stripe: 0.9 }) },
    run: { hip: 1.06, wide: 0.17, th: 0.46, sh: 0.56, me: 0.42, toe: 0.24, r: 0.27, seg: 10, tail: [[-1.9, 0.36], [-1.4, 0.2], [-0.9, 0.08], [-0.4, 0.04]], head: 0.5, hw: 0.11, m: hide(lin('#1f5360'), lin('#3f97a0'), lin('#f1e3c2'), { stripe: 0.7, scale: 24 }) }
  };
  const PLUME = leafM(lin('#e2593a'), lin('#8b2a24'), { round1: false, lo: 0.7 }), PLUM2 = leafM(lin('#3aa0a8'), lin('#173f4c'), { round1: false, lo: 0.7 });
  // p: { ph: stride, go: how much it strides, lean, nk: neck up (1) or down (0), ny: neck to the side, hp, hy: head, jaw, tail, sink, hold(head frame) }
  function hunter(kind, p) {
    const k = KNIGHT[kind], M = new Model(), r = k.r, n = LITE ? 9 : k.seg, H = [0, k.hip - (p.sink || 0) + (p.go ? 0.05 * r * sin(p.ph * tau * 2) : 0), 0], ln = p.lean || 0, B = (x, y, z = 0) => [H[0] + x * cos(ln) - y * sin(ln), H[1] + x * sin(ln) + y * cos(ln), z], m = k.m, rex = kind === 'rex', sw = p.tail || 0;
    const nk = p.nk ?? 0.6, ny = p.ny || 0, s = rex ? 1 : 0.3, N = [B(2.1 * s, 0.25 * s), B((2.9 + 0.1 * nk) * s, (0.2 + 0.9 * nk) * s, ny * 0.35 * s), B((3.6 - 0.25 * nk) * s, (0.1 + 2.0 * nk) * s, ny * 1.0 * s), B((4.25 - 0.3 * nk) * s, (0 + 2.5 * nk) * s, ny * 1.7 * s)];
    const spine = [...k.tail.map(([x, y], i) => B(x, y, sw * (4 - i) ** 1.5 * 0.22 * r)), B(-0.5 * s, 0.12 * s), B(0.6 * s, 0.02 * s), B(1.5 * s, 0.05 * s), ...N], rad = rex ? [0.05, 0.22, 0.42, 0.66, 0.9, 1.05, 0.98, 0.8, 0.62, 0.52, 0.42] : [0.02, 0.05, 0.085, 0.13, 0.22, 0.26, 0.24, 0.17, 0.11, 0.085, 0.075];
    M.tube(spine, u => { const q = rad[round(u * 10)]; return [q * 0.82, q * 1.05]; }, n, m);
    // Legs: the foot goes round its stride, the knee and ankle follow.
    for (const [i, g] of [[0, -1], [1, 1]]) { const q = (p.ph + i * 0.5) * tau, st = (p.go || 0) * k.hip * 0.52, lift = max(0, cos(q)) * (p.go || 0) * k.hip * 0.32 + (p.hop || 0), f0 = p.feet?.[i] || [0, 0], foot = [f0[0] + st * sin(q) + 0.1 * r, max(0, lift) + (f0[1] || 0), g * k.wide], hp = add(H, [0, -0.1 * r, g * k.wide * 0.85]), an = add(foot, [-k.me * (0.45 + 0.5 * unit(lift / k.hip * 3)), k.me * 0.86, 0]), kn = knee(hp, an, k.th, k.sh);
      M.tube([add(hp, [0, 0.25 * r, 0]), mid(hp, kn, 0.55), kn], u => r * (0.66 - 0.36 * u) * (rex ? 1 : 0.8), n - 2, m); M.tube([kn, mid(kn, an, 0.35), an], u => r * (rex ? [0.32, 0.3, 0.15] : [0.24, 0.22, 0.1])[round(u * 2)], n - 3, m); M.tube([an, mid(an, foot, 0.6), add(foot, [0, 0.09 * r, 0])], r * (rex ? 0.15 : 0.1), 7, m);
      const dr = unit(lift / k.hip * 4); for (const a of [-0.45, 0, 0.45]) { const t = add(foot, [cos(a) * k.toe * (1 - 0.2 * dr), 0.07 * r - dr * k.toe * 0.7, sin(a) * k.toe]); M.tube([add(foot, [0, 0.1 * r, 0]), add(mid(foot, t, 0.6), [0, 0.13 * r, 0]), t], u => r * (0.12 - 0.05 * u), 6, m); M.tube([t, add(t, [cos(a) * 0.16 * r + 0.02, -0.05 * r, sin(a) * 0.16 * r])], u => r * 0.06 * (1 - u) + 0.002, 5, HORN); } }
    for (const g of sides) { const sh = B(1.75 * s, -0.35 * s, g * 0.55 * r), el = add(sh, rex ? [0.15, -0.42, g * 0.1] : [-0.1, -0.16, g * 0.03]), ha = add(el, rex ? [0.38, 0.05, -g * 0.05] : [0.2, -0.05, 0]); M.tube([sh, el, ha], u => r * (0.15 - 0.07 * u), 6, m); if (!rex) for (let i = 0; i < 7; i++) card(M, add(mid(el, ha, i / 6), [-0.09, -0.07, g * 0.02]), [0, 0.3, g], 0.1, 0.26, PLUM2, [1, 0.8, 0]); }
    // The head is a model of its own on the end of the neck.
    const at = N[3], R = mul(spin(1, -(p.hy || 0)), spin(2, p.hp || 0)), h = k.head, w = k.hw, jaw = 0.08 + 0.55 * (p.jaw || 0), P = (x, y, z) => add(at, app(R, [x * h, y * h, z * h]));
    if (rex) {
      M.tube([P(-0.22, 0.0, 0), P(0, 0.06, 0), P(0.25, 0.09, 0), P(0.55, 0.05, 0), P(0.85, 0.02, 0), P(1, -0.03, 0)], u => { const i = round(u * 5); return [[0.36, 0.42, 0.37, 0.27, 0.23, 0.1][i] * w / 0.5, [0.34, 0.42, 0.36, 0.29, 0.24, 0.12][i]]; }, n, m);
      const J = mul(R, spin(2, -jaw)), Q = (x, y, z) => add(P(0.05, -0.1, 0), app(J, [x * h, y * h, z * h])); M.tube([Q(-0.08, -0.05, 0), Q(0.2, -0.1, 0), Q(0.55, -0.07, 0), Q(0.86, -0.05, 0)], u => [[0.26, 0.3, 0.2, 0.1][round(u * 3)] * w / 0.5, [0.16, 0.17, 0.12, 0.08][round(u * 3)]], n, m); M.tube([Q(0.15, 0.0, 0), Q(0.5, 0.02, 0), Q(0.8, 0.02, 0)], u => [0.15 - 0.06 * u, 0.04], 6, GUM);
      for (const g of sides) { for (let i = 0; i < 7; i++) { const x = 0.34 + i * 0.09, z = g * (0.15 - 0.012 * i) * (w / 0.5); M.tube([P(x, -0.07, z), P(x + 0.01, -0.17, z)], u => 0.045 * (1 - u) + 0.003, 5, TOOTH); M.tube([Q(x - 0.05, 0.02, z * 0.85), Q(x - 0.045, 0.1, z * 0.85)], u => 0.035 * (1 - u) + 0.003, 5, TOOTH); }
        M.ball(P(0.2, 0.24, g * 0.185), 0.085, 9, EYE1); M.ball(P(0.215, 0.24, g * 0.215), 0.048, 7, PUP); M.tube([P(0.02, 0.3, g * 0.17), P(0.18, 0.345, g * 0.19), P(0.4, 0.25, g * 0.13)], 0.095, 6, m); M.ball(P(0.93, 0.07, g * 0.07), 0.05, 6, PUP); }
    } else {
      M.tube([P(-0.25, -0.02, 0), P(0, 0.02, 0), P(0.3, 0.04, 0), P(0.62, 0, 0), P(1, -0.06, 0)], u => { const i = round(u * 4); return [[0.08, 0.1, 0.085, 0.05, 0.015][i], [0.08, 0.115, 0.1, 0.055, 0.02][i]]; }, n, m);
      const J = mul(R, spin(2, -jaw * 0.8)), Q = (x, y, z) => add(P(0.05, -0.08, 0), app(J, [x * h, y * h, z * h])); M.tube([Q(0, -0.04, 0), Q(0.45, -0.05, 0), Q(0.88, -0.04, 0)], u => [0.06 - 0.045 * u, 0.045 - 0.03 * u], 7, HORN); M.tube([P(0.55, 0.02, 0), P(0.8, 0.0, 0), P(1.03, -0.09, 0)], u => 0.055 - 0.045 * u, 7, HORN);
      for (const g of sides) { M.ball(P(0.2, 0.1, g * 0.17), 0.05, 10, EYE1); M.ball(P(0.215, 0.1, g * 0.2), 0.034, 8, PUP); M.ball(P(0.235, 0.13, g * 0.255), 0.009, 5, plain([1, 1, 1], 0, 1)); } sd = 70; for (let i = 0; i < 10; i++) card(M, P(-0.05 - 0.03 * i, 0.3 + 0.16 * sin(i * 0.5) + (p.crest || 0) * 0.1, (i % 2 - 0.5) * 0.05), norm([0.1, 0.2, i % 2 ? 1 : -1]), 0.075, 0.34 - 0.012 * i, PLUME, [-0.6, 1, 0]); for (let i = 0; i < 12; i++) { const t = mid(spine[0], spine[2], i / 12); card(M, add(t, [-0.12, 0, (i % 3 - 1) * 0.1]), [0.1, 1, (i % 3 - 1) * 0.4], 0.11, 0.5, i % 3 ? PLUM2 : PLUME, norm(sub(spine[0], spine[2]))); }
    }
    return { M, mouth: P(rex ? 0.62 : 0.72, -0.1, 0), R, head: at };
  }
  // The long neck and the horned one.
  const SLATE = hide(lin('#4b5a68'), lin('#8496a0'), lin('#d5cdb8'), { spots: 0.3, scale: 3 }), OCHRE = hide(lin('#6d4a24'), lin('#b98a45'), lin('#ecd6a3'), { stripe: 0.5, scale: 5 });
  function longneck(p) {
    const M = new Model(), n = LITE ? 9 : 14, nk = p.nk ?? 1, q = (a, b) => lerp(a, b, nk), y0 = 4.4; const N = [[3.1, y0 + 0.6, 0], [q(4.6, 4.3), q(y0 - 0.3, y0 + 2.4), 0], [q(6.4, 5.1), q(y0 - 1.9, y0 + 4.8), (p.sw || 0) * 0.5], [q(7.9, 5.8), q(y0 - 3.5, y0 + 6.9), (p.sw || 0)], [q(8.9, 6.9), q(0.25, y0 + 7.9), (p.sw || 0) * 1.3]];
    M.tube([[-9, 1.8, (p.tail || 0) * 2], [-6.5, 2.5, (p.tail || 0)], [-4.2, 3.5, 0], [-2.2, 4.4, 0], [0, 4.7, 0], [1.8, 4.7, 0], ...N], u => { const r = [0.06, 0.25, 0.6, 1.2, 1.75, 1.65, 1.05, 0.62, 0.46, 0.36, 0.3][round(u * 10)]; return [r * 0.9, r]; }, n, SLATE);
    const h = N[4], hp = lerp(-1.1, -0.25, nk), R = spin(2, hp), P = (x, y, z) => add(h, app(R, [x, y, z])); M.tube([P(-0.25, 0.02, 0), P(0.15, 0.12, 0), P(0.6, 0.02, 0), P(1.0, -0.06, 0), P(1.15, -0.08, 0)], u => [[0.26, 0.36, 0.3, 0.28, 0.1][round(u * 4)], [0.28, 0.4, 0.27, 0.2, 0.08][round(u * 4)]], 10, SLATE); for (const g of sides) { M.ball(P(0.25, 0.2, g * 0.3), 0.09, 7, PUP); M.ball(P(0.3, 0.24, g * 0.37), 0.025, 5, plain([1, 1, 1], 0, 1)); }
    for (const g of sides) for (const [x, k] of [[-1.7, 0], [1.9, 0.5]]) { const a = sin(((p.ph || 0) + k + (g > 0 ? 0.5 : 0)) * tau) * (p.go || 0) * 0.9; M.tube([[x, 4.2, g * 0.85], [x + a * 0.4, 2.2, g * 0.95], [x + a, -0.3, g * 0.95]], u => 0.78 - 0.24 * u, 10, SLATE); } return M;
  }
  function horned(p) {
    const M = new Model(), n = LITE ? 9 : 14, m = OCHRE, ph = p.ph || 0, b = 0.06 * sin(ph * tau * 2); M.tube([[-3.4, 1.1, 0], [-2.5, 1.6, 0], [-1.6, 2.1, 0], [-0.4, 2.4 + b, 0], [0.8, 2.35 + b, 0], [1.6, 2.1 + b, 0], [2.1, 2.0 + b, 0]], u => { const r = [0.06, 0.35, 0.75, 1.15, 1.1, 0.8, 0.5][round(u * 6)]; return [r * 0.9, r]; }, n, m);
    const hp = p.hp || 0, hd = [2.0, 2.0 + b, 0], R = spin(2, hp), P = (x, y, z) => add(hd, app(R, [x, y, z])); M.tube([P(0, 0.05, 0), P(0.5, 0, 0), P(1.05, -0.25, 0), P(1.45, -0.5, 0), P(1.62, -0.78, 0)], u => [[0.5, 0.52, 0.34, 0.2, 0.05][round(u * 4)], [0.55, 0.55, 0.42, 0.3, 0.1][round(u * 4)]], n, m);
    M.surf(18, 3, (u, v) => { const a = (u - 0.5) * PI * 1.25, r = 0.35 + 1.15 * v, w = v === 1 && !LITE ? 0.06 * abs(sin(u * 9 * PI)) : 0; return P(-0.15 - 0.55 * v - 0.25 * cos(a) * v, 0.15 + (r + w) * cos(a) * 1.05, (r + w) * sin(a)); }, { ...m, tex(o, x, y, z, u, v, nx, ny, nz) { m.tex(o, x, y, z, u, v, nx, ny, nz); const e = abs(frac(u * 4) - 0.5); blend3(o, lin('#c4472b'), step(0.22, 0.12, hypot(e, (v - 0.62) * 0.7)) * 0.85); if (v > 0.93) blend3(o, C.woodD, 0.5); } });
    for (const g of sides) { M.tube([P(0.35, 0.4, g * 0.3), P(0.75, 0.85, g * 0.42), P(1.45, 1.1, g * 0.42)], u => 0.15 * (1 - u) + 0.01, 7, HORN); M.ball(P(0.55, 0.2, g * 0.42), 0.085, 7, PUP); for (const [x, k] of [[-1.3, 0], [1.1, 0.5]]) { const q = (ph + k + (g > 0 ? 0.5 : 0)) * tau, a = sin(q) * 0.55 * (p.go ?? 1), l = max(0, cos(q)) * 0.3 * (p.go ?? 1); M.tube([[x, 1.9, g * 0.7], [x + a * 0.4, 1.0, g * 0.75], [x + a, 0.12 + l, g * 0.75], [x + a + 0.1, 0.0 + l, g * 0.75]], u => [0.55, 0.36, 0.28, 0.3][round(u * 3)], 9, m); } } M.tube([P(1.25, -0.2, 0), P(1.5, 0.15, 0)], u => 0.13 * (1 - u) + 0.01, 7, HORN); return M;
  }
  const glider = lazy(() => list(4, i => { const M = new Model(), a = sin(i / 4 * tau) * 0.5, m = hide(lin('#4a3a34'), lin('#a5805f'), lin('#d9bd96'), { scale: 4 }); M.tube([[-0.9, 0, 0], [-0.2, 0.05, 0], [0.6, 0.1, 0], [1.2, 0.35, 0]], u => 0.2 * sin((u * 0.8 + 0.15) * PI) + 0.02, 7, m); M.tube([[1.1, 0.4, 0], [1.9, 0.15, 0], [2.7, -0.05, 0]], u => 0.17 * (1 - u) + 0.01, 6, m); M.tube([[1.2, 0.45, 0], [0.5, 0.85, 0]], u => 0.1 * (1 - u) + 0.01, 5, m); for (const g of sides) M.surf(8, 2, (u, v) => [0.7 - 0.2 * u - v * (0.9 * (1 - u) + 0.15), 0.1 + sin(u * 1.5) * a * 2.6, g * u * 4.2], m); return M; }));

  // ---- Act 1. Dawn by the lake, a runner with the key in its beak, the two of them at the stone, and the day it got dark. ----
  const ACT2 = 46, ACT3 = 128, END = 190, SHOT = { run: 9.5, stone: 19.5, still: 38.5 };
  const TURF = baked(function* () { const S = 12, n = LITE ? 440 : 640, k = n / S; oven.open({ e: [6, 40, 6], r: [1, 0, 0], u: [0, 0, 1], w: [0, -1, 0], f: k * 40, cx: n / 2, cy: n / 2, W: n, H: n }); oven.put(new Model().flat([[-1, 0, -1], [-1, 0, 13], [13, 0, 13], [13, 0, -1]], { tex(o, x, y, z) { const a = fbm(x * 0.8, 7, z * 0.8), b = fbm(x * 4, 2, z * 4), f = n3(x * 22, 3, z * 22); put3(o, C.moss, 0.5 + 0.8 * b * (0.5 + f)); blend3(o, lin('#8c6b48'), step(0.44, 0.6, a) * 0.9); o[3] = 0.18 * a + 0.1 * b + 0.05 * f; } })); yield; const g = oven.fire({ ...DAY, ao: 0.5 }); let q; do { q = g.next(); if (!q.done) yield; } while (!q.done); const v = q.value, a = document.createElement('canvas'); a.width = a.height = n; a.getContext('2d').putImageData(v.im, v.l, v.t); const t = document.createElement('canvas'); t.width = t.height = 2 * n; const d = t.getContext('2d'); for (const i of [0, 1]) for (const j of [0, 1]) { d.save(); d.translate(i * 2 * n, j * 2 * n); d.scale(i ? -1 : 1, j ? -1 : 1); d.drawImage(a, 0, 0); d.restore(); } return { pic: t, S: 2 * S, k }; });
  // The ground under a camera that moves, drawn row by row from a picture of it seen from above.
  function turf(c, far, top = -1e9) {
    const t = TURF(), { S, k } = t, e = cam.e, st = LITE ? 5 : 3, n = S * k; for (let y = Y + st; y > cam.h + 4; y -= st * (y < cam.h + 60 ? 0.6 : 1)) { const z = cam.f * e[1] / (y - cam.h), z2 = cam.f * e[1] / (y + st - cam.h); if (z > 90 || y < top) break; const wz = ((e[2] + z) % S + S) % S, m = z / cam.f, x0 = e[0] - (X + 2) * m, w = S / m; let sxx = ((x0 % S) + S) % S; const row = min(n - 1, n - wz * k), sh = max(1, min(n - row, (z - z2) * k)); for (let x = -X - 2 - sxx / m; x < X + 2; x += w) c.drawImage(t.pic, 0, row, n, sh, x, y - st * 0.1, w, st * 1.25); }
    if (top > -1e8) return; const g = c.createLinearGradient(0, cam.h - 2, 0, cam.h + 150); g.addColorStop(0, rgba(far, 1)); g.addColorStop(0.2, rgba(far, 0.8)); g.addColorStop(1, rgba(far, 0)); c.fillStyle = g; c.fillRect(-X - 2, cam.h - 2, 2 * X + 4, 152);
  }
  const cameraAt = route([[0, [-9, 3.4, -17]], [5, [-3, 2.5, -14.5]], [9.5, [3.5, 1.9, -12.8]]]), settleAt = route([[SHOT.stone, [-1.9, 3.5, -12.5]], [24, [-0.6, 2.8, -10.2]], [28, [1.6, 2.3, -8.4]], [32, [1.3, 2.05, -7.2]], [35.5, [0.25, 2, -6.3]], [SHOT.still, EYE]]);
  const firstCam = T => ({ f: LOCK.f, hx: 0, h: T < SHOT.stone ? LOCK.h + (Y > X ? 130 : 60) : LOCK.h, e: T < SHOT.run ? cameraAt(T) : T < SHOT.stone ? [runX(T) + 1.6 - 1.2 * sin((T - SHOT.run) * 0.5), 1.75 + 0.15 * sin(T * 0.8), -5.3 - 0.5 * sin((T - SHOT.run) * 0.35)] : settleAt(T) });
  const runX = T => 6.6 * (T - SHOT.run);
  // The second light: a star by day that only grows. Where it hangs, how big it is, how much it lights.
  const starOf = T => { const u = go(T, 0, 36); return { x: -X * 0.5 - 20 * u, y: lerp(-Y * 0.62, cam.h - 20, pow(go(T, 20, 37), 2.2)), r: 9 + 20 * u + 90 * pow(go(T, 14, 36), 2), a: 1 - step(35.6, 37.2, T) }; };
  const swell = T => step(35.5, 38.4, T) * (1 - step(39, 43.5, T)), starLight = T => 0.75 * pow(go(T, 8, 36), 1.6) * (1 - step(37, 40, T)) + 0.9 * swell(T);
  const dayOne = T => { const k = starLight(T), low = step(40, 45, T); return { sun: norm([0.55, 0.6, -0.55]), sunC: mixc([1.3, 1.08, 0.82], [0.5, 0.48, 0.46], low), sky: mixc([0.46, 0.54, 0.66], [0.42, 0.42, 0.44], low), ground: [0.2, 0.18, 0.13], rim: 0.25, ao: 0.4, pts: k > 0.02 ? [{ at: [-500, 260, 320], c: [1.9 * k, 1.05 * k, 0.5 * k], r: 1e6 }] : [] }; };
  const sky1 = palette([[0, '#56779f', '#d9a68a', '#f7d9a6'], [9, '#5f8fbb', '#b9c9c6', '#f3ddb0'], [20, '#5d94bd', '#abcbd0', '#eadfb8'], [33, '#6f8dae', '#c9bfae', '#f0cf9a'], [38, '#8a8290', '#dfae86', '#ffcf94'], [44, '#8d8a8e', '#b3a9a0', '#cfc2ae']]);
  function heaven(c, T) {
    const q = T > 44 ? skyAt(T) : sky1(T), g = c.createLinearGradient(0, -Y, 0, cam.h + 10); g.addColorStop(0, css(q[0])); g.addColorStop(0.6, css(q[1])); g.addColorStop(1, css(q[2])); c.fillStyle = g; c.fillRect(-X - 2, -Y - 2, 2 * X + 4, Y + cam.h + 40);
    const s = starOf(T); if (s.a > 0) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, s.x, s.y, s.r * 5, '#ff9a4a', 0.5 * s.a); glow(c, s.x, s.y, s.r * 2, '#ffe0a8', 0.9 * s.a); if (T > 10) { c.globalAlpha = 0.5 * s.a * go(T, 10, 24); c.translate(s.x, s.y); c.rotate(-0.95); const t = c.createLinearGradient(0, 0, s.r * 9, 0); t.addColorStop(0, '#ffd08a'); t.addColorStop(1, 'rgba(255,140,60,0)'); c.fillStyle = t; c.beginPath(); c.moveTo(0, -s.r * 0.55); c.lineTo(s.r * 9, 0); c.lineTo(0, s.r * 0.55); c.fill(); } c.restore(); disc(c, s.x, s.y, s.r * 0.55, rgba('#fff6e0', s.a)); }
    clouds(c, T, 0.75);
    const w = swell(T); if (w > 0) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, -X * 0.55, cam.h, 900, '#ff9c54', 0.62 * w); glow(c, -X * 0.55, cam.h, 380, '#ffe3b0', 0.6 * w); c.restore(); }
  }
  const land1 = (c, dx, lift = 0) => { const p = LANDS.young(); show(c, p, clamp(dx, -p.w * 0.1, p.w * 0.1), cam.h - LOCK.h + lift); };
  const rooted = () => through(LOCK, () => seen(ROOT));
  const flip1 = i => i % 2 ? 1 : -1;

  function lake(c, T) {
    const e = cam.e; heaven(c, T); land1(c, -e[0] * 3, 2); const items = [], W = 0;
    for (let i = 0; i < 26; i++) { const x = -60 + 120 * noise(i * 3.3), z = 34 + 22 * noise(i * 1.7); items.push([z, g => plant(g, i % 3 ? TREES.giant : TREES.cycad, x, z, 0.8 + 0.5 * noise(i), 1, 0.01 * sin(T + i), 1, flip1(i))]); }
    const L = dayOne(T), N = [[-8.5, 2.6, 0.25, step(1.6, 5, T), 0.45], [12, 17, PI, 0.75 + 0.25 * sin(T * 0.5), 0.3], [-21, 24, 0.35, step(5.5, 8.4, T) * 0.9, 0.2]];
    N.forEach(([x, z, yaw, nk, v], i) => { const xx = x + v * T * (yaw > 1 ? -1 : 1); items.push([z, g => { const put = K => K.put(longneck({ nk, ph: T * 0.16 + i * 0.3, go: 0.5, sw: 0.7 * sin(T * 0.5 + i * 2), tail: sin(T * 0.6 + i) }), spin(1, yaw), [xx, -1.5, z]), b = shoot(g, L, put); if (!b) return; const q = seen([xx, 0, z]); // in the water: cut at the surface, mirrored below
      g.save(); g.beginPath(); g.rect(-X, q[1], 2 * X, 2 * Y); g.clip(); g.drawImage(WATER(), -X - 2, cam.h - 2, 2 * X + 4, Y - cam.h + 6); g.globalAlpha = 0.34; const s = SHOTS[(shotAt + 5) % 6], k = PX * LQ; g.translate(0, 2 * q[1]); g.scale(1, -1); g.drawImage(s, 0, 0, b.w * k, b.h * k, b.x, b.y, b.w, b.h); g.restore(); rings(g, q[0], q[1], cam.f * 2.6 / q[2], T + i); }]); });
    items.push([29, g => shoot(g, L, K => { for (let i = 0; i < 3; i++) K.put(glider()[floor(frac(T * 0.5 + i * 0.3) * 4)], mul(spin(1, -0.25), spin(0, 0.2 * sin(T * 0.7 + i))), [-34 + 7.5 * T - i * 9, 13 + 3 * sin(T * 0.4 + i) + i * 2, 22 + i * 9]); })]);
    c.drawImage(WATER(), -X - 2, cam.h - 2, 2 * X + 4, Y - cam.h + 6); items.sort((a, b) => b[0] - a[0]); for (const q of items) { q[1](c); }
    shimmer(c, T); bank(c, T, L);
  }
  const WATER = lazy(() => { const cv = document.createElement('canvas'); cv.width = 8; cv.height = 200; const g = cv.getContext('2d'), f = g.createLinearGradient(0, 0, 0, 200); f.addColorStop(0, '#f0d2a4'); f.addColorStop(0.12, '#c9b9a0'); f.addColorStop(0.4, '#6f93a0'); f.addColorStop(1, '#2f5a68'); g.fillStyle = f; g.fillRect(0, 0, 8, 200); return cv; });
  const rings = (c, x, y, r, t) => { c.strokeStyle = '#fff3d8'; c.lineWidth = 1.6; for (let i = 0; i < 3; i++) { const u = frac(t * 0.35 + i / 3); c.globalAlpha = 0.4 * (1 - u); c.beginPath(); c.ellipse(x, y, r * (0.6 + 0.9 * u), r * (0.6 + 0.9 * u) * 0.16, 0, 0, tau); c.stroke(); } c.globalAlpha = 1; };
  function shimmer(c, T) { c.fillStyle = '#ffe9bd'; for (let i = 0; i < some(120, 0.6); i++) { const d = pow(noise(i * 1.9), 2), y = cam.h + 6 + (Y - cam.h) * d * 0.75, x = ((noise(i * 4.7) * 2400 - cam.e[0] * (14 + 260 * d)) % 1200 + 1200) % 1200 - 600, w = (14 + 90 * d) * (0.6 + 0.4 * sin(T * 1.1 + i)); c.globalAlpha = 0.13 + 0.12 * sin(T * 0.9 + i * 2.1); c.fillRect(x * X / 500 - w / 2, y, w, 1.5 + 3 * d); } c.globalAlpha = 1; }
  // The near shore: mud, ferns and somebody in a hurry.
  function bank(c, T, L) {
    const e = cam.e, y0 = seen([0, 0, -8.5])[1]; turf(c, '#8d8f78', y0 + 12); c.fillStyle = '#5b5138'; c.beginPath(); c.moveTo(-X - 5, y0 + 20); for (let i = 0; i <= 30; i++) { const x = -X - 5 + i * (2 * X + 10) / 30, wx = e[0] + x * 4 / cam.f; c.lineTo(x, y0 + 26 * (n3(wx * 1.3, 1, 4) - 0.5)); } for (let i = 30; i >= 0; i--) { const x = -X - 5 + i * (2 * X + 10) / 30, wx = e[0] + x * 4 / cam.f; c.lineTo(x, y0 + 20 + 9 * n3(wx * 2.3, 7, 4)); } c.fill();
    const it = []; for (let i = 0; i < 30; i++) { const x = -16 + 27 * i / 30 + noise(i), z = -8.3 - 3.4 * noise(i * 2.1); it.push([z, g => plant(g, TREES.fern, x, z, 0.5 + 0.5 * noise(i * 7), 1, 0.06 * sin(T * 1.8 + i), 1, flip1(i))]); }
    for (const [k, x, s] of [['giant', -13.2, 1.15], ['umbrella', 8.6, 0.8], ['cycad', -5.4, 0.62]]) it.push([-5.6, g => plant(g, TREES[k], x, -5.6, s, 1, 0.008 * sin(T), 1, x < 0 ? 1 : -1)]);
    if (T > 5.6) { const x = 1.6 + 5.2 * (T - 8), ph = T * 1.9; it.push([-9.4, g => { const h = hunter('run', { ph, go: 1, lean: 0.06, nk: 0.55, hp: -0.1, tail: 0.4 * sin(ph * tau), crest: 0.5 }); shoot(g, L, K => { K.put(h.M, ONE, [x, 0, -9.4]); carry(K, h, [x, 0, -9.4]); }); }]); }
    it.sort((a, b) => b[0] - a[0]); for (const q of it) q[1](c);
  }
  // The key in the beak: held by its collar, bow ahead, blade along the flank.
  const carry = (K, h, at, tilt = 0) => K.put(keyModel(), mul(h.R, mul(spin(2, -1.25 + tilt), ONE)), add(at, add(h.mouth, app(h.R, [0, -0.02, 0.0]))), 0.8);

  function chase(c, T) {
    const e = cam.e; heaven(c, T); land1(c, -e[0] * 0.5); turf(c, '#a9b291'); const L = dayOne(T), items = [], t = T - SHOT.run;
    const lane = (n, gap, z0, zs, k, s, seed) => { const a = floor((e[0] - 60) / gap), b = a + ceil(130 / gap); for (let i = a; i < b; i++) { const q = i * 1.37 + seed, z = z0 + zs * noise(q + 900), x = (i + 0.7 * noise(q + 500)) * gap, sc = seen([x, 0, z]); if (!sc || abs(sc[0]) > X + cam.f * 7 / sc[2]) continue; items.push([z, g => plant(g, TREES[k], x, z, s * (0.75 + 0.5 * noise(q + 200)), 1, 0.012 * sin(T + i), 1, flip1(i))]); } };
    lane(0, 5.2, 13, 24, 'giant', 1, 3); lane(0, 6.1, 9, 16, 'cycad', 1, 8); lane(0, 2.0, 1.5, 6, 'fern', 1.1, 21); lane(0, 2.6, -2.6, 0.8, 'fern', 0.9, 33); lane(0, 11, 5, 9, 'umbrella', 1, 77); lane(0, 3.1, -3.9, 0.35, 'fern', 0.62, 52);
    // The heavy ones go the other way, unhurried.
    for (const [x0, z, s, k] of [[34, 5.2, 1, 0], [41.5, 7.5, 1.1, 0.4], [44.5, 4.4, 0.5, 0.2]]) { const v = 1.3 / (s < 0.6 ? 0.8 : 1), x = x0 - v * t; if (abs(x - e[0]) < 16) items.push([z, g => { under(g, x, z, 2.9 * s, 1); shoot(g, L, K => K.put(horned({ ph: -t * v / (2.3 * s) + k, hp: 0.08 * sin(T * 1.2 + k * 9) }), spin(1, PI), [x, 0, z], s)); }]); }
    { const x = 66 - 0.9 * t; if (abs(x - e[0]) < 34) items.push([14, g => { under(g, x, 14, 5, 1); shoot(g, L, K => K.put(longneck({ nk: 0.85, ph: T * 0.2, go: 0.8, sw: sin(T * 0.4) }), spin(1, PI), [x, 0, 14], 1.05)); }]); }
    // Two fallen trunks to clear.
    const LOGS = [23.5, 49], jump = x => { let h = 0; for (const l of LOGS) { const u = (x - l + 2.3) / 4.6; if (u > 0 && u < 1) h = max(h, 1.15 * 4 * u * (1 - u)); } return h; }; for (const l of LOGS) if (abs(l - e[0]) < 9) items.push([0.25, g => show1(g, LOG, l, 0.2)]);
    const x = runX(T), h = jump(x), v = jump(x + 0.3) - h, ph = x / 3.3; items.push([0, g => { const q = hunter('run', { ph, go: 1 + 0.15 * unit(h), hop: 0.14 * unit(h * 2), lean: 0.05 + 0.5 * v, nk: 0.5 + 0.06 * sin(ph * tau * 2), hp: -0.1 - 0.3 * v, tail: 0.45 * sin(ph * tau), crest: 0.4 }); dust(g, x, T, h); under(g, x, 0, 1.15 - 0.25 * h, 1 - 0.4 * h); shoot(g, L, K => { K.put(q.M, ONE, [x, h, 0]); carry(K, q, [x, h, 0], 0.08 * sin(ph * tau * 2)); }); }]);
    items.sort((a, b) => b[0] - a[0]); for (const q of items) q[1](c);
  }
  const under = (g, x, z, r, a) => { const q = seen([x, 0, z]); if (!q) return; const k = cam.f / q[2], e = g.createRadialGradient(0, 0, 0, 0, 0, 1); e.addColorStop(0, rgba('#10160c', 0.5 * a)); e.addColorStop(0.6, rgba('#10160c', 0.3 * a)); e.addColorStop(1, rgba('#10160c', 0)); g.save(); g.translate(q[0], q[1]); g.scale(r * k, max(5, r * k * 0.42 * cam.e[1] / q[2] * 2)); g.fillStyle = e; g.beginPath(); g.arc(0, 0, 1, 0, tau); g.fill(); g.restore(); };
  const LOG = baked(() => bake(K => { const M = new Model(), b = woodM(C.bark, C.woodD, 2); M.tube([[0, 0.34, TZ - 2.6], [0.06, 0.4, TZ], [0, 0.36, TZ + 2.4]], 0.4, 12, b, { caps: true }); M.ball([0.05, 0.66, TZ - 0.6], [0.4, 0.16, 1.4], 10, { tex(o, x, y, z) { put3(o, C.moss, 0.5 + 0.8 * n3(x * 22, y * 22, z * 22)); } }); K.put(M); }, DAY, { box: boxOf([[-1.6, -0.2, TZ - 3], [1.6, 1.2, TZ - 3]], 20), free: true }));
  const show1 = (g, get, x, z) => { const q = seen([x, 0, z]), o = rooted(), k = o[2] / q[2] * cam.f / LOCK.f; showAt(g, get(), o[0], o[1], { dx: q[0] - o[0], dy: q[1] - o[1], sx: k, sy: k }); };
  const dust = (g, x, T, h) => { g.fillStyle = '#b79f78'; for (let i = 0; i < 14; i++) { const u = frac(T * 1.7 + i / 14), q = seen([x - 0.3 - 2.6 * u - noise(i), 0.1 + 0.5 * u * noise(i + 4), 0.1 - 0.3 * noise(i + 2)]); if (!q || h > 0.3 && u < 0.25) continue; g.globalAlpha = 0.28 * (1 - u) * unit(u * 6); g.beginPath(); g.arc(q[0], q[1], cam.f / q[2] * (0.07 + 0.3 * u), 0, tau); g.fill(); } g.globalAlpha = 1; };

  // ---- At the stone. gap: how far its halves stand apart, in metres each way. ----
  const gapAt = T => T < 60 ? 1.15 * (1 - step(26.2, 28.2, T)) : 0;
  const stoneAt = (c, get, dx = 0, lift = 0) => { const o = through(LOCK, () => seen([0, 0, 0])), q = seen([0, 0, 0]), k = o[2] / q[2] * cam.f / LOCK.f; showAt(c, get, o[0], o[1], { dx: q[0] - o[0] + dx * cam.f / q[2], dy: q[1] - o[1] - lift * cam.f / q[2], sx: k, sy: k }); };
  // The dark hollow between the halves, warm from inside.
  function hollow(c, g, warm, green = 0) { if (g <= 0.01) return; const a = seen([-g - 0.3, -0.02, 0.2]), b = seen([g + 0.3, 1.42, 0.2]), f = c.createLinearGradient(0, b[1], 0, a[1]), m = (a[0] + b[0]) / 2, w = (b[0] - a[0]) / 2, h = a[1] - b[1]; f.addColorStop(0, css(mixc([93, 84, 74], [74, 104, 48], green))); f.addColorStop(0.3, css(mixc([56, 48, 42], [48, 72, 34], green))); f.addColorStop(1, css(mixc([23, 18, 15], [30, 46, 22], green))); c.fillStyle = f; c.beginPath(); c.moveTo(m - w, a[1]); c.lineTo(m - w, b[1] + h * 0.34); c.lineTo(m - w * 0.62, b[1] + h * 0.1); c.lineTo(m - w * 0.1, b[1]); c.lineTo(m + w * 0.5, b[1] + h * 0.07); c.lineTo(m + w, b[1] + h * 0.3); c.lineTo(m + w, a[1]); c.quadraticCurveTo(m, a[1] + h * 0.12, m - w, a[1]); c.fill(); if (warm > 0) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, (a[0] + b[0]) / 2, a[1] - (a[1] - b[1]) * 0.45, (a[1] - b[1]) * 0.9, '#ffb650', 0.55 * warm); c.restore(); } }
  const BANDS = 0.056, bandModel = lazy(() => { const A = fromKit(root.SentaiKeyTurnKit.canvas.model.robot([40])), y = 535 - 54; for (let i = 0; i < A.P.length; i += 3) { A.P[i] *= BANDS; A.P[i + 1] = (A.P[i + 1] - y) * BANDS; A.P[i + 2] *= BANDS; } return A; });
  function atStone(c, T) {
    const e = cam.e, L = dayOne(T), items = [], wind = step(38.6, 39.8, T) * (1 - 0.6 * step(43, 46, T)), g = gapAt(T), ash = step(40.5, 45.5, T);
    heaven(c, T); land1(c, -e[0] * 4); if (ash > 0) { c.globalAlpha = 0.5 * ash; c.fillStyle = '#8f8a84'; c.fillRect(-X, px(70, 300), 2 * X, cam.h - px(70, 300) + 30); c.globalAlpha = 1; } turf(c, '#a9b291'); if (T > 41) wipe(c, FLOOR.mud(), go(T, 41, 45.4), 1);
    for (const [k, x, z, s, b, gr, f, sd1] of WOODS.slice(0, 26)) { if (abs(x) < 4 && z < 6) continue; const fall = max(0, T - 40.7 - 2.5 * noise(x * 3 + z)); items.push([z, c1 => plant(c1, TREES[k], x * 1.15, z + 1, s, 1 - 0.8 * step(0.4, 2.4, fall), 0.012 * sin(T * 1.3 + x) + wind * (0.16 + 0.03 * sin(T * 5 + x)) + 0.5 * fall * fall * 0.3, 1 - step(1.6, 2.5, fall), sd1)]); }
    for (const [x, z, s, n] of LOW) items.push([z - 0.01, c1 => plant(c1, TREES.fern, x * 1.12, z, s, 1 - step(41 + 2 * n, 43.5 + 2 * n, T), 0.05 * sin(T * 2 + x) + wind * (0.75 + 0.15 * sin(T * 7 + x * 2)), 1, n > 0.5 ? 1 : -1)]);
    if (T < 36) for (let i = 0; i < 22; i++) { const s = i % 2 ? 1 : -1, x = s * (1.3 + 3.4 * noise(i * 3.1)), z = -10.4 + 4 * noise(i * 2.2); items.push([z, c1 => plant(c1, i % 5 ? TREES.fern : TREES.cycad, x * (i % 5 ? 1 : 1.5), z, i % 5 ? 0.55 + 0.4 * noise(i) : 0.45, 1, 0.05 * sin(T * 2 + i), 1, s)]); } snags(items, T);
    // The big one comes from behind the stone, the band across its jaws, and leaves to the left.
    const walk = T < 23 ? T - 23 : 0, off = max(0, T - 39.6), down = step(23, 24.8, T) * (1 - step(25.6, 27.2, T)), up = step(32.6, 34.6, T) * (1 - step(38, 39.6, T)), open = step(25, 25.5, T) * (1 - step(26.4, 27.4, T)), yaw = lerp(2.25, PI, step(39.4, 41.2, T)), rx = 3.55 - walk * 1.25 - 1.9 * pow(max(0, T - 40.2), 1.25), rz = 5.2 - walk * 1.5, st = walk ? T * 0.55 : off * 0.6;
    const rx1 = hunter('rex', { ph: st, go: walk ? 0.8 * step(23, 22.2, T) : 0.9 * step(0.4, 1.4, off), nk: 0.55 - 0.72 * down + 0.12 * up, lean: -0.12 * down + 0.05 * up, hp: -0.1 - 0.35 * down + 0.3 * up, ny: 0.1 * sin(T * 0.7) + 0.35 * up, hy: 0.3 * up + 0.35 * step(27.5, 29, T) * (1 - step(32, 33, T)) * sin(T), jaw: T < 25.5 ? 0.24 + 0.5 * open : 0.5 * open + 0.12 * up, tail: 0.5 * sin(T * 0.9) }), RY = spin(1, yaw), at = [rx, 0, rz], mouth = add(at, app(RY, rx1.mouth));
    const rest = [0, 0.62, 0.15], bp = mid(mouth, rest, soft(go(T, 25.2, 25.9)));
    items.push([rz - 2.5, c1 => { under(c1, rx, rz, 3.4, 1); shoot(c1, L, K => { K.put(rx1.M, RY, at); if (T < 25.2) K.put(bandModel(), ONE, mouth); }); }]);
    items.push([0.4, c1 => { const q = seen([0, 0, -0.4]), k = cam.f / q[2]; c1.fillStyle = 'rgba(20,18,14,0.34)'; c1.beginPath(); c1.ellipse(q[0] + 0.3 * k, q[1] + 0.16 * k, k * (2.35 + g), k * 0.42, 0, 0, tau); c1.fill(); hollow(c1, g, 0); if (T >= 25.2 && g > 0.01) shoot(c1, { ...L, sunC: mixc(L.sunC, [0.3, 0.3, 0.3], go(T, 25.2, 26)) }, K => K.put(bandModel(), ONE, bp)); const lb = (0.5 + 0.5 * handOf(T)) * step(41, 45.5, T); if (T > 41) gnomon(c1, T, 0.5 * step(41, 45.5, T)); for (const k2 of [0, 1]) { stoneAt(c1, ROCK.a[k2](), sides[k2] * g); if (lb > 0) { c1.globalAlpha = lb; stoneAt(c1, ROCK.b[k2]()); c1.globalAlpha = 1; } } if (T > 31 && T < 36) { c1.globalAlpha = hold(T, 31.2, 32.4, 34, 36); stoneAt(c1, GOLDLINE()); c1.globalAlpha = 1; } grit(c1, T); }]);
    // The small one: in from the right, up on the stone, the key in, a turn, and a last look.
    const IN = 27.4, ON = 28.9, SET = 30.2, TURN = 31.2, OFF = 38.2, LANDS1 = 39, GONE = 40.9; if (T > IN - 2.2) {
      const act = T => {
      const j = go(T, IN + 0.6, ON), k = go(T, OFF, LANDS1), top = [1.12, 1.5, -0.1]; let p, o = { ph: T * 1.8, go: 1, nk: 0.55, hp: -0.1 };
      if (T < IN + 0.6) p = [7.4 - 6.6 * (T - IN + 0.35) - 0.35 * 6.6 + 1.6, 0, -0.5]; else if (T < ON) { const a = [7.4 - 6.6 * 0.95 - 2.31 + 1.6, 0, -0.5]; p = add(mid(a, top, j), [0, 1.3 * 4 * j * (1 - j) * 0.6, 0]); o = { ph: 0.2, go: 1 - j, hop: 0.1 * (1 - j), nk: 0.6, hp: -0.1, lean: 0.3 * (1 - 2 * j) }; }
      else if (T < OFF) { p = top; const s = step(ON, SET, T), tn = soft(go(T, TURN - 0.6, TURN + 0.9)), lk = step(32.8, 34, T); o = { ph: 0, go: 0, sink: 0.12 * s * (1 - lk), nk: lerp(lerp(0.75, 0.28, s), 1.0, lk), hp: lerp(-0.5 * s, 0.5, lk), ny: lerp(-0.5 * sin(tn * PI), 0.55, lk), hy: 0.5 * lk, feet: [[0.1, 0.02], [-0.25, 0.05]], tail: 0.4 * sin(T * 2.2), crest: lk }; }
      else if (T < LANDS1) { p = add(mid(top, [PRINT[0] + 0.1, 0, PRINT[1] + 0.08], k), [0, 1.0 * 4 * k * (1 - k) * 0.5, 0]); o = { ph: 0.2, go: 0.8 * (1 - k), hop: 0.1 * (1 - k), nk: 0.7, lean: -0.15 }; }
      else if (T < GONE) { const s = bump(T, LANDS1, LANDS1 + 0.7); p = [PRINT[0] + 0.1, 0, PRINT[1] + 0.08]; o = { ph: 0, go: 0, sink: 0.2 * s, nk: 0.9, ny: -0.7 * step(LANDS1 + 0.6, LANDS1 + 1.1, T), hy: -0.9 * step(LANDS1 + 0.5, LANDS1 + 1.1, T), feet: [[0, 0], [0.12, 0]], tail: 0.3 * sin(T * 3), crest: 1 }; } else { const t = T - GONE; p = [PRINT[0] + 0.1 - 1.5 * t * t - 0.6 * t, 0, PRINT[1] + 0.08 + 0.3 * t]; o = { ph: 0.02 + (p[0] * -0.3), go: min(1, t * 2), nk: 0.55, hp: -0.05 }; }
        return [p, { lean: 0, hop: 0, sink: 0, ny: 0, hy: 0, tail: 0, crest: 0, feet: [[0, 0], [0, 0]], ...o }]; };
      let [p, o] = act(T); for (const b of [IN + 0.6, ON, OFF, LANDS1, GONE]) if (T >= b && T < b + 0.3) { const [p0, o0] = act(b - 0.001), u = soft((T - b) / 0.3); for (const k in o0) o[k] = k === 'feet' ? o[k].map((f, i) => mid(o0.feet[i], f, u)) : lerp(o0[k], o[k], u); p = mid(p0, p, u); }
      const yw = PI, kt = T < ON ? 0 : soft(go(T, TURN - 0.6, TURN + 0.9));
      const q = hunter('run', o), RR1 = spin(1, yw), m = add(p, app(RR1, q.mouth)); items.push([p[2] - 0.35, c1 => { if (p[1] < 1 && (T < ON || T > OFF)) under(c1, p[0], p[2], 1.1, 1 - p[1] * 0.6); shoot(c1, L, K => { K.put(q.M, RR1, p); if (T < SET) { const u = step(ON - 0.1, SET - 0.5, T), R = mul(mul(RR1, q.R), spin(2, -1.25)), a = mid(m, [SLOT[0], lerp(3.0, KEYY, pow(go(T, ON + 0.5, SET), 1.5)), SLOT[2]], u); K.put(T > SET - 0.25 ? keyStuck() : keyModel(), blendR(R, spin(1, PI / 2), u), a, lerp(0.8, 1, u)); } }); }]);
      if (T >= SET) items.push([0.35, c1 => { if (kt < 1 && T < OFF) { through(cam, () => shoot(c1, L, K => K.put(keyStuck(), spin(1, PI / 2 * (1 - kt)), [SLOT[0], KEYY, SLOT[2]]))); } else { stoneAt(c1, KEYP.a()); const lb = (0.5 + 0.5 * handOf(T)) * step(41, 45.5, T); if (lb > 0) { c1.globalAlpha = lb; stoneAt(c1, KEYP.b()); c1.globalAlpha = 1; } } }]);
    }
    items.sort((a, b) => b[0] - a[0]); for (const q of items) q[1](c);
    const wd = step(38.4, 39.6, T) * (1 - step(42.5, 45, T)); if (wd > 0) { c.fillStyle = '#d8c3a2'; for (let i = 0; i < some(190); i++) { const d = 0.3 + noise(i), x = ((noise(i * 2.3) * 2 * X + T * 950 * d) % (2 * X + 200)) - X - 100, y = -Y * 0.5 + 1.4 * Y * noise(i * 3.1) + 22 * sin(T * 3 + i); c.globalAlpha = 0.5 * wd * d; c.fillRect(x, y, 26 * d + 8, 2.2 * d); } c.globalAlpha = 1; } ashfall(c, T, ash);
  }
  const grit = (c, T) => { const a = bump(T, 27.4, 29.8); if (a <= 0) return; c.fillStyle = '#cbbba0'; for (let i = 0; i < 46; i++) { const t = T - 27.9, q = seen([(noise(i) - 0.5) * 2.2 * (1 + t * 0.6), max(0.02, 0.2 + 1.7 * noise(i * 3) + t * (0.5 - 0.9 * t * noise(i + 5))), -1.2]); if (!q) continue; c.globalAlpha = 0.34 * a; c.beginPath(); c.arc(q[0], q[1], (6 + 26 * noise(i * 2.2)) * (0.5 + t * 0.5), 0, tau); c.fill(); } c.globalAlpha = 1; };
  const ashfall = (c, T, a) => { if (a <= 0) return; c.fillStyle = '#6f6862'; for (const b of [0, 1]) { c.globalAlpha = a * (b ? 0.75 : 0.45); c.beginPath(); for (let i = b; i < some(200); i += 2) { const d = 0.35 + noise(i * 1.3), x = ((noise(i * 2.7) * 2 * X + T * (40 + 60 * d) + 40 * sin(T * 0.9 + i)) % (2 * X + 40)) - X - 20, y = ((noise(i * 3.9) * 2 * Y + T * (60 + 90 * d)) % (2 * Y + 40)) - Y - 20, r = 1.5 + 4 * d; c.moveTo(x + r, y); c.ellipse(x, y, r, r * 0.6, i + T * d, 0, tau); } c.fill(); } c.globalAlpha = 1; };
  // A model of the kit's (its robot, or a part of it) as one of ours.
  const METALS = { frame: metalM(lin('#c2c7c9'), 0.9), steel: metalM(lin('#7f888e'), 0.8), dark: metalM(lin('#2c3135'), 0.5), red: metalM(lin('#c8312e'), 0.8), cobalt: metalM(lin('#2846b8'), 0.9), ivory: metalM(lin('#e6dcc0'), 0.5), gold: metalM(lin('#e8b33a'), 1.2), white: metalM(lin('#e4e7ea'), 0.6), green: plain(lin('#2f7a4a'), 0.8), lens: plain(lin('#a5723a'), 0.8), seam: plain(lin('#15181b'), 0.1) };
  function fromKit(A) { const M = new Model(); for (const f of A.F) { const m = METALS[typeof f.m === 'string' ? f.m : f.m?.name] || METALS.frame, i = f.v.map((k, j) => M.v(A.V[k], f.N ? f.N[j] : f.n)); if (i.length < 5) { for (let k = 1; k < i.length - 1; k++) M.t(i[0], i[k], i[k + 1], m); continue; } const q = f.v.map(k => A.V[k]), n = f.n || f.N[0], mid1 = q.reduce((s, p) => add(s, p), [0, 0, 0]).map(v => v / q.length), o = M.v(mid1, n); for (let k = 0; k < i.length; k++) M.t(i[k], i[(k + 1) % i.length], o, m); } return M; }
  function actOne(c, T) { cam = firstCam(T); try { if (T < SHOT.run) lake(c, T); else if (T < SHOT.stone) chase(c, T); else atStone(c, T); } finally { cam = LOCK; } }

  // ---- Everyone who pulls. A hand closes round the edge of the bow: fingers over the front, thumb behind. ----
  const skinM = (a, b) => ({ tex(o, x, y, z) { const q = fbm(x * 30, y * 30, z * 30); put3(o, a, 0.8 + 0.35 * q); blend3(o, b, step(0.5, 0.75, n3(x * 14, y * 14, z * 14)) * 0.35); o[3] = 0.0016 * n3(x * 150, y * 150, z * 150); o[4] = 0.16; } });
  const cloth = (a, b, k = 1) => ({ tex(o, x, y, z, u, v) { const f = sin(v * 26 + 5 * n3(x * 9, y * 9, z * 9)), w = n3(x * 240, y * 240, z * 240); put3(o, a, 0.72 + 0.25 * w + 0.12 * f); if (b) blend3(o, b, step(0.12, 0.08, v) * k); o[3] = 0.006 * f; } });
  const SK = { clay: skinM(lin('#7c4a30'), lin('#a5401c')), fair: skinM(lin('#d9a27e'), lin('#c26a55')), brown: skinM(lin('#8c5a3c'), lin('#5f3826')), old: skinM(lin('#c99c80'), lin('#8a5b4b')), kid: skinM(lin('#e0ab86'), lin('#d77f68')), hide: { tex(o, x, y, z) { const q = fbm(x * 24, y * 24, z * 24); put3(o, lin('#6a4527'), 0.6 + 0.7 * q); o[3] = 0.004 * q; o[4] = 0.2; } }, steel: metalM(lin('#9aa3ad'), 1.1) };
  function grasp(M, { s = 1, size = 1, arm = [0.8, -0.6, 0], skin, sleeve, kind = '', curl = 1, rim = 0.42 }) { // the place it holds is the origin, s the side of the key
    const P = (x, y, z) => [s * (x * size), y * size, z * size], r = size, lo = lerp(-0.11, -0.06, curl) / min(1, size + 0.15), q = lerp(0.03, -0.086, curl), d = norm([arm[0], arm[1], arm[2] || 0]), W = k => add(P(0.105, 0, 0), [s * d[0], d[1], d[2]], k * size);
    M.ball(P(0.07, 0, -0.004), [0.052 * r, 0.06 * r, 0.05 * r], 14, skin); M.tube([P(0.06, 0.005, 0), W(0.02), W(0.1), W(0.34), W(1.6)], u => [0.046, 0.04, 0.046, 0.066, 0.095][round(u * 4)] * r, 14, skin);
    for (let i = 0; i < 4; i++) { const y = 0.052 - 0.033 * i, L = [0.9, 1.06, 1, 0.8][i], f = [P(0.062, y * 0.92, -0.03), P(0.02, y, lo - 0.012), P(0.02 + q * 0.62 * L, y * 1.02, lo - 0.018), P(0.014 + q * L * 1.05, y * 1.02, lo + 0.004)], rr = 0.0168 * r * (i === 3 ? 0.88 : 1); M.tube([f[0], mid(f[0], f[1], 0.7), f[1], mid(f[1], f[2], 0.5), f[2], f[3]], u => rr * [1.1, 1.05, 1.14, 0.95, 1.04, 0.8][round(u * 5)], 10, skin); M.ball(f[3], rr * 0.84, 9, skin); M.ball(f[2], rr * 1.04, 8, skin); if (kind !== 'steel' && kind !== 'hide') M.ball(add(f[3], [-s * 0.004 * r, 0, -0.0085 * r]), [0.008 * r, 0.0095 * r, 0.006 * r], 7, plain(lin('#f0cdb4'), 0.5)); if (kind === 'steel') for (const g of [f[1], f[2]]) M.box(0.036 * r, 0.031 * r, 0.02 * r, SK.steel, { at: add(g, [0, 0, -0.012 * r]), cut: 0.006 }); if (kind === 'ring' && (i === 1 || i === 3)) { const g = mid(f[1], f[2], 0.3); M.tube(list(13, k => add(g, [0, sin(k / 12 * tau) * rr * 1.22, cos(k / 12 * tau) * rr * 1.22])), 0.0042, 5, rimM); M.ball(add(g, [0, 0, -rr * 1.5]), 0.0085, 8, plain(lin(i === 1 ? '#c02c3c' : '#2f6fd0'), 1.6, 0.3)); } if (kind === 'kid' && i === 1) M.tube([mid(f[1], f[2], 0.25), mid(f[1], f[2], 0.75)], rr * 1.16, 9, plain(lin('#f2c9a0'), 0.05)); }
    M.tube([P(0.075, 0.035, 0.03), P(0.035, 0.055, 0.066), P(-0.02, 0.06, 0.074), P(-0.05, 0.055, 0.068)], u => 0.019 * r * (1 - 0.25 * u), 9, skin);
    if (sleeve) { const a0 = W(0.15), D3 = norm([s * d[0], d[1], d[2]]), A = norm(cross(D3, [0, 0, 1])), B3 = cross(D3, A); M.surf(26, 44, (u, v) => { const l = 2.9 * v * v + 0.16 * v, a = -u * tau, f = 0.011 * sin(l * 44 + 2.2 * sin(a + 1) + 3 * n3(l * 6, cos(a), 3)) * unit(l * 9) * (1 - 0.5 * v) + 0.012 * (n3(cos(a) * 1.4 + 4, sin(a) * 1.4, l * 5) - 0.5), b = lerp(0.082, 0.19, pow(v, 0.8)) + f, R0 = (v === 0 ? 0.06 : b) * r, q = add(a0, D3, (l + 0.02 * sin(l * 5)) * r); return add(add(q, A, cos(a) * R0), B3, sin(a) * R0 * 0.9); }, sleeve); M.surf(26, 3, (u, v) => { const a = -u * tau, R0 = (0.088 + 0.012 * sin(v * PI)) * r, q = add(a0, D3, (-0.012 + 0.05 * v) * r); return add(add(q, A, cos(a) * R0), B3, sin(a) * R0 * 0.9); }, sleeve); } if (kind === 'steel') { M.tube([W(0.05), W(0.14), W(0.26)], u => (0.055 + 0.05 * u) * r, 16, SK.steel); M.tube([W(0.25), W(0.275)], 0.11 * r, 16, rimM); } if (kind === 'ring') for (let i = 0; i < 12; i++) { const a = i / 12 * tau, e = norm(cross(d, [0, 0, 1])), h = add([e[0] * cos(a) * s, e[1] * cos(a), 0], [0, 0, 1], sin(a)); card(M, add(W(0.12), h, 0.058 * r), h, 0.045, 0.05, { keep: true, tex(o, x, y, z, u, v) { put3(o, lin('#f2ece0'), 0.75 + 0.3 * v); } }, [s * d[0], d[1], d[2]]); }
  }
  // The cuts: a longer lens from the same place. [from, to, what the stone wears by then, the light]
  const CUTS = [[AT.hand1, AT.hand1 + 3.2, 0], [AT.rope, AT.rope + 3.2, 1], [AT.hand3, AT.hand3 + 3.2, 2], [AT.hand4, AT.hand4 + 3.6, 3], [132, 138, 3]];
  const closeCam = () => tele(Y > X ? 3.1 : 2.9, 0, px(2.5, -0.1), Y > X ? -30 : -10);
  const kidCam = () => tele(Y > X ? 5 : 4.2, sx(0.14, -0.1), px(KEYY + 0.42, -0.1), Y > X ? -20 : 0);
  const cutL = i => { const h = handOf(CUTS[i][0] + 1.5), o = [1, 1, 0.55, 0, 0][i], s = mid(LA.sun, LB.sun, 0.5 + 0.5 * h); return o === 1 ? { ...DAY, sun: norm(s) } : { ...INSIDE, sunC: mixc(INSIDE.sunC, DAY.sunC, o * 0.6), sky: mixc(INSIDE.sky, DAY.sky, o * 0.6) }; };
  const CLOSE = CUTS.map((q, i) => baked(() => bake(K => { K.put(rockMesh(rockM)); if (i < 2) K.put(mossOf(i ? 0.68 : 0.58, 0.02)); if (i) K.put(skinOf.paint()); if (i > 2) K.put(skinOf.gold()); }, { ...cutL(i), ao: 0.2 }, { box: [-X, -Y, X, Y], q: LITE ? 0.72 : 0.9 }), i === 4 ? kidCam : closeCam));
  const ropeM = { tex(o, x, y, z, u, v) { const f = sin(u * tau * 2 + v * 190); put3(o, lin('#b6925c'), 0.66 + 0.3 * f + 0.25 * n3(x * 90, y * 90, z * 90)); o[3] = 0.005 * f; } };
  const KT = { on: 134.3, off: 135.9, angle: 1.28 }, keyTurnAt = T => T < KT.on ? 0 : KT.angle * soft(go(T, KT.on, KT.off));
  function closeUp(c, T, i) {
    const [a, b] = CUTS[i], t = T - a, len = b - a, k = i === 4 ? kidCam() : closeCam(), L = { ...cutL(i), ao: 0.05 }; c.save(); c.translate(-k.x * k.z, k.y1 - k.y * k.z); c.scale(k.z, k.z); lock(c, T); c.restore(); if (i > 1) { c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = i === 2 ? '#d8d4dc' : '#a9a2b8'; c.fillRect(-X - 2, -Y - 2, 2 * X + 4, 2 * Y + 4); c.restore(); }
    cam = k; try {
      show(c, CLOSE[i]()); const C0 = [SLOT[0], KEYY + 0.63, SLOT[2]], put = [], pull = hold(t, 0.55, 0.9, len - 0.75, len - 0.5), jit = pull * 0.0035 * sin(T * 31), come = (d = 0) => 1 - soft(go(t, d, 0.55 + d)), slip = pow(go(t, len - 0.55, len), 2);
      // where a hand is: on the rim at height y, drawn back along its arm while it comes and when it slips off
      const hand = (s, y, arm, o, d = 0, give = 0.02) => { const e = come(d) * 1.3 + slip * 1.5, n = norm([s * arm[0], arm[1], arm[2] || 0]), M = new Model(); grasp(M, { s, arm, curl: 1 - unit(e * 3), ...o, size: (o.size || 1) * 1.4 }); put.push([M, ONE, add(add(C0, [s * 0.425, y, 0]), n, e + give * pull * (0.5 + 0.5 * sin(T * 2.2 + s)) * 0.12 + jit * s)]); };
      let yaw = 0;
      if (i === 0) { hand(1, 0.1, [0.75, 0.66], { skin: SK.clay, size: 1.15 }); hand(-1, -0.12, [0.8, 0.5], { skin: SK.brown, size: 1.1 }, 0.2); hand(1, -0.24, [0.95, 0.1], { skin: SK.brown, size: 0.9 }, 0.45); }
      else if (i === 1) { const y = KEYY + 0.02, u = go(t, 0, 0.5), snap = go(t, 2.25, 2.45), M = new Model(); for (let g = 0; g < 4; g++) M.tube(list(17, j => [0.135 * cos(j / 16 * tau), y - 0.05 + g * 0.045 + 0.012 * sin(j / 16 * tau), SLOT[2] + 0.135 * sin(j / 16 * tau)]), 0.024, 8, ropeM); for (const s of sides) { const e = [s * 2.6, y + 0.75 + 0.06 * sin(T * 3 + s), -0.5 - 0.4 * (s > 0)], gap1 = s > 0 ? snap : 0, pts = list(13, j => { const v = j / 12, p = mid([s * 0.13, y + 0.02, SLOT[2] - 0.05], e, lerp(v, 0.5 + v * 0.9, gap1)); return [p[0], p[1] - (1 - pull) * 0.16 * sin(v * PI) + gap1 * (0.3 * sin(v * 5) - 0.25 * (1 - v)) + jit * 0.6, p[2]]; }); M.tube(pts, j => 0.026 - 0.016 * gap1 * (1 - j), 8, ropeM); if (s > 0 && t > 1.3) for (let f = 0; f < 7; f++) { const p = mid([0.13, y, SLOT[2] - 0.05], e, 0.28), n = 0.1 * go(t, 1.3, 2.3) * (0.5 + noise(f)); M.tube([p, add(p, [0.02 * (f - 3), n * 0.6, -n * 0.3]), add(p, [0.035 * (f - 3), n * (f % 2 ? 1 : -0.7), -0.02])], 0.004, 4, ropeM); } } put.push([M, ONE, [0, 0, 0]]); hand(-1, 0.16, [0.7, 0.7], { skin: SK.hide, kind: 'hide', sleeve: cloth(lin('#7c6a4a'), C.ochre), size: 1.2 }, 0.1); }
      else if (i === 2) { hand(1, 0.02, [0.8, 0.6], { skin: SK.steel, kind: 'steel', sleeve: cloth(lin('#8e2f33')), size: 1.15 }); hand(-1, 0.02, [0.8, 0.6], { skin: SK.steel, kind: 'steel', sleeve: cloth(lin('#8e2f33')), size: 1.15 }, 0.12); }
      else if (i === 3) { hand(1, 0.06, [0.85, -0.42], { skin: SK.fair, kind: 'ring', sleeve: cloth(lin('#3b2f6b'), lin('#d8b04a')), size: 1 }); const w = sin(t * 4.4), M = new Model(), q = rise(t, 0.9, 1.5) * (1 - rise(t, len - 0.6, len - 0.1)), p = [C0[0] - 0.16 + 0.1 * w - (1 - q) * 1.5, C0[1] + 0.2 - 0.1 * cos(t * 4.4) * 0.5 - (1 - q) * 0.5, SLOT[2] - 0.15]; grasp(M, { s: -1, arm: [0.75, -0.7], skin: SK.old, size: 1.3, sleeve: cloth(lin('#56705a'), lin('#e8dfc8')), curl: 0.75 }); M.surf(8, 8, (u, v) => { const x = (u - 0.5) * 0.42, y = (v - 0.5) * 0.36; return [0.05 + x, y - 0.02, 0.085 + 0.012 * sin(u * 9 + v * 4) + 0.03 * abs(u - 0.5)]; }, cloth(lin('#e9e4d6'))); put.push([M, ONE, p]); } // one of them only dusts it
      else { const u = soft(go(t, 0.5, 1.9)), lv = soft(go(T, 136.6, 137.6)), M = new Model(), near1 = 1 - u + lv; yaw = keyTurnAt(T); grasp(M, { s: 1, arm: [0.3, -0.95, -0.1], skin: SK.kid, kind: 'kid', size: 1, sleeve: cloth(lin('#e8a82a'), lin('#c67f22'), 0.5), curl: soft(go(t, 1.5, 2.1)) * (1 - soft(go(T, 136.2, 136.7))) }); const R = spin(1, yaw), h = app(R, [0.43, -0.16, 0]); put.push([M, spin(1, yaw * 0.55), add([C0[0] + h[0], C0[1] + h[1], C0[2] + h[2]], [0.12, -1.1, 0], near1 + 0.02 * sin(T * 2) * (1 - u))]); }
      const ky = keyStuck(); shoot(c, L, K => { K.put(ky, spin(1, yaw), [SLOT[0], KEYY, SLOT[2]]); for (const q of put) K.put(...q); }, { plain: false, q: LITE ? 0.8 : 1 });
      if (i === 4 && T > KT.on) { const q = seen([0, KEYY - 0.1, -0.1]), g = hold(T, KT.on + 0.6, KT.off + 0.3, 137, 139); c.save(); c.globalCompositeOperation = 'lighter'; glow(c, q[0], q[1], 260, '#ffb84a', 0.5 * g); c.restore(); c.fillStyle = '#cdbfa6'; for (let j = 0; j < 30; j++) { const v = T - KT.on - 0.5 * noise(j), x = seen([(noise(j * 3) - 0.5) * 0.5, KEYY - 0.05 + 0.25 * v * noise(j) - 0.9 * v * v * 0.6, -0.25]); if (v <= 0 || v > 1.3 || !x) continue; c.globalAlpha = 0.6 * (1 - v / 1.3); c.beginPath(); c.arc(x[0], x[1], 2 + 5 * noise(j * 7), 0, tau); c.fill(); } c.globalAlpha = 1; }
    } finally { cam = LOCK; }
  }

  // ---- The one who stands outside. ----
  const rigs = lazy(() => { const kit = root.SentaiKeyTurnKit.canvas.model, conv = n => { const r = kit.robotRig(n), b = {}; for (const k in r.bones) b[k] = fromKit(r.bones[k]); return { solve: r.solve, b }; }; return [conv(39), conv([40])]; });
  const POSE = { stand: { armL: [0.05, 0, 0.1], armR: [0.05, 0, -0.1], foreL: [0.18, 0, 0], foreR: [0.18, 0, 0] },
    bend: { chest: [-0.32, 0, 0], head: [0.3, 0, 0], armL: [0.35, 0, 0.16], armR: [0.35, 0, -0.16], foreL: [0.7, 0, 0], foreR: [0.7, 0, 0], legL: [0.55, 0, 0.05], legR: [0.55, 0, -0.05], shinL: [-0.95, 0, 0], shinR: [-0.95, 0, 0], footL: [0.4, 0, 0], footR: [0.4, 0, 0] },
    shield: { chest: [-0.6, 0, 0], head: [0.35, 0, 0], armL: [1.5, 0, 0.75], armR: [1.5, 0, -0.75], foreL: [0.5, 0, 0.1], foreR: [0.5, 0, -0.1], legL: [1.15, 0, 0.18], legR: [1.15, 0, -0.18], shinL: [-1.75, 0, 0], shinR: [-1.75, 0, 0], footL: [0.6, 0, 0], footR: [0.6, 0, 0] } };
  const mixPose = (a, b, u) => { const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) o[k] = mid(a[k] || [0, 0, 0], b[k] || [0, 0, 0], u); return o; };
  // Act 3's clock.
  const A3 = { open: 138.4, rise: 140, out: 143.6, face: 142.6, lock: 146.2, back: 148.6, light: 147, cover: 150.4, hit: 155.2, calm: 161, go: 165, ruin: RUIN };
  const coverAt = T => step(A3.cover, A3.cover + 2.6, T) * (1 - step(A3.calm - 1, A3.calm + 2.4, T)), warmAt = T => step(A3.light, A3.hit - 0.6, T) * 0.72 + 0.38 * step(A3.hit - 1.6, A3.hit + 0.8, T) - 1.1 * step(A3.hit + 1, A3.hit + 6, T);
  function giant(c, T, L, crop, extra) {
    const bend = step(139.4, 142.4, T) * (1 - step(A3.calm + 0.2, A3.calm + 3.2, T)), sh = coverAt(T), p = mixPose(mixPose(POSE.stand, POSE.bend, bend), POSE.shield, sh), look1 = step(A3.back, A3.back + 0.8, T) * (1 - step(A3.cover - 0.2, A3.cover + 0.8, T)), z = lerp(lerp(T < A3.calm ? 31.3 : 22, 23, bend), 13.6, sh); p.head = add(p.head || [0, 0, 0], [0.5 * look1, -0.55 * look1, 0]); p.chest = add(p.chest || [0, 0, 0], [0.08 * look1 + 0.006 * sin(T * 1.1), -0.25 * look1, 0]); if (sh > 0) { const k = bump(T, A3.hit - 0.1, A3.hit + 1.4); p.chest = add(p.chest, [-0.07 * k, 0, 0]); p.head = add(p.head, [-0.05 * k, 0, 0]); }
    const [A, B] = rigs(), place = { x: 0, y: 0, z, scale: BANDS, yaw: 0 }, J0 = A.solve(place, p), hc = add(J0.head.at, app(J0.head.R, [0, 42, 0]), BANDS), up = step(A3.calm + 0.6, A3.calm + 3.2, T), want = lerp(EYE[1] + (ROSE[1] - EYE[1]) * (hc[2] - EYE[2]) / (WALLZ - EYE[2]), hc[1], up), J = A.solve({ ...place, y: want - hc[1] }, p), on = T > A3.lock;
    shoot(c, L, K => { for (const k in A.b) K.put(A.b[k], J[k].R, J[k].at, J[k].scale); if (on) for (const k in B.b) K.put(B.b[k], J[k].R, J[k].at, J[k].scale); extra?.(K, J); }, { plain: true, crop: crop || [sx(-4.4, WALLZ), px(ROSE[1] + RR + 0.2, WALLZ), sx(4.4, WALLZ), px(2.2, WALLZ)] }); return J;
  }
  const brow = J => { const h = J.head, p = app(h.R, [0, (535 - 54) - 436, 0]); return add(h.at, p, h.scale); };
  const GIANT = [0, 1].map(n => baked(() => bake(K => { const [A, B] = rigs(), J0 = A.solve({ x: 0, y: 0, z: n ? 22 : 31.3, scale: BANDS, yaw: 0 }, POSE.stand); for (const k in A.b) K.put(A.b[k], J0[k].R, J0[k].at, J0[k].scale); if (n) for (const k in B.b) K.put(B.b[k], J0[k].R, J0[k].at, J0[k].scale); }, n ? { ...DAY, sun: norm([0.7, 0.5, -0.5]), sunC: [1.35, 1.1, 0.85], sky: [0.34, 0.4, 0.55], ao: 2 } : { ...DAY, ao: 2 })));
  const NIGHTG = baked(() => bake(K => { const [A, B] = rigs(), J0 = A.solve({ x: 0, y: 0, z: 22, scale: BANDS, yaw: 0 }, POSE.stand); for (const R of [A, B]) for (const k in R.b) K.put(R.b[k], J0[k].R, J0[k].at, J0[k].scale); }, { sun: norm([0.75, 0.55, -0.25]), sunC: [1.15, 1.35, 1.7], sky: [0.14, 0.2, 0.42], ground: [0.1, 0.1, 0.12], rim: 1.1, ao: 2 }));
  function outside(c, T) {
    if (T < AT.vault + 1) return; const w = max(0, warmAt(T));
    if (w > 0) { c.save(); const g = c.createLinearGradient(0, -Y, 0, cam.h + 20); g.addColorStop(0, '#ffb25e'); g.addColorStop(0.6, '#ff9350'); g.addColorStop(1, '#e0684a'); c.globalAlpha = min(0.86, 0.9 * w); c.fillStyle = g; c.fillRect(-X, -Y, 2 * X, Y + cam.h + 30); c.globalCompositeOperation = 'lighter'; const u = go(T, A3.light, A3.hit), y = px(ROSE[1] + 2.4 - 2.2 * u, WALLZ), x = lerp(-120, 0, soft(u)) * LOCK.f / 800; glow(c, x, y, lerp(60, 620, pow(u, 1.7)), '#ffd79a', 0.85 * (1 - 0.7 * step(A3.hit + 0.5, A3.hit + 4, T))); glow(c, x, y, lerp(14, 200, pow(u, 1.7)), '#fff3d6', 0.9 * (1 - step(A3.hit, A3.hit + 3, T))); c.restore(); }
    if (T < 139.3) show(c, GIANT[0](), 0, 0, step(AT.vault + 1, AT.vault + 2.4, T)); else if (T < A3.calm + 4.6) { const k = coverAt(T), d = 1 - 0.55 * k; giant(c, T, { sun: norm([-0.2, 0.75, 0.62]), sunC: mixc([0.9, 0.85, 0.75], [2.2, 1.15, 0.5], min(1, w)), sky: [0.42 * d * d, 0.46 * d * d, 0.56 * d * d], ground: [0.2 * d * d, 0.18 * d * d, 0.16 * d * d], rim: 0.5 + 0.6 * w, pts: k > 0 ? [{ at: [0, 9, 9], c: [0.28 * k, 0.17 * k, 0.09 * k], r: 9 }] : [] }); if (k > 0) { c.fillStyle = '#12131b'; for (const s of sides) { c.globalAlpha = 0.9 * step(0.15 + (s > 0) * 0.3, 0.6 + (s > 0) * 0.35, k); const x = s * sx(5.2, WALLZ); c.fillRect(min(x, s * (X + 40)), -Y - 9, abs(s * (X + 40) - x), 2 * Y); } c.globalAlpha = 1; palms(c, T, k, w); } show(c, GIANT[1](), 0, 0, step(A3.calm + 3.3, A3.calm + 4.6, T)); }
    else { const n = step(178, 184, T); show(c, GIANT[1]()); if (n > 0) show(c, NIGHTG(), 0, 0, n); gleam(c, T); }
  }
  // Its hands close over the rose from outside, finger by finger, and the light gets in between them.
  function palms(c, T, k, w, a = 1) { const m = LOCK.f / (WALLZ + 1.2 - EYE[2]), [cx, cy] = [0, px(ROSE[1], WALLZ)]; for (const s of sides) for (let i = 0; i < 4; i++) { const u = soft(go(k, 0.12 + i * 0.13 + (s > 0) * 0.07, 0.55 + i * 0.13 + (s > 0) * 0.07)); if (u <= 0) continue; const y = cy + (-2.75 + 1.72 * i) * m, x1 = s * (5.6 - (5.6 - [1.0, 1.75, 1.8, 1.2][i]) * u) * m, x0 = s * 8 * m, r = 0.7 * m, g = c.createLinearGradient(0, y - r, 0, y + r); const hot = [255, 168, 88], h = min(1, w); g.addColorStop(0, css(mixc([70, 76, 90], hot, h))); g.addColorStop(0.16, '#4a5160'); g.addColorStop(0.78, '#20242e'); g.addColorStop(1, css(mixc([28, 31, 40], hot, 0.85 * h))); c.globalAlpha = a; c.fillStyle = g; c.beginPath(); c.moveTo(x0, y - r); c.lineTo(x1, y - r * 0.92); c.quadraticCurveTo(x1 - s * r * 1.1, y, x1, y + r * 0.92); c.lineTo(x0, y + r); c.fill(); c.strokeStyle = '#12151c'; c.lineWidth = 3; for (const j of [1.3, 2.9]) { c.beginPath(); c.moveTo(x1 + s * j * m, y - r); c.lineTo(x1 + s * (j + 0.1) * m, y + r); c.stroke(); } c.globalAlpha = 1; } }
  // What is left of the windows: its knees shut the tall ones, one after another, and its fingers the rose. The light finds the gaps.
  function leak(c, T) {
    const w = max(0, warmAt(T)), k = coverAt(T); if (k <= 0) return; const gz = WALLZ + 0.4 - EYE[2], off = T > A3.hit ? step(A3.calm - 1, A3.calm + 2.4, T) : 0;
    LANC.forEach(([x, lo, s, h], n) => { const u = soft(go(T, A3.cover + 0.1 + n * 0.55, A3.cover + 0.9 + n * 0.55)) * (1 - off); if (u <= 0) return; const l = wx(x - h - 0.1), r = wx(x + h + 0.1), t = wy(s + h * 1.5 + 0.1), b = wy(lo - 0.1), y = lerp(t, b, u), e = (r - l) * 0.13; c.globalAlpha = 0.9; c.fillStyle = '#15161f'; c.fillRect(l, t, r - l, y - t); c.globalAlpha = 1; if (w > 0) { const sd1 = n === 1 ? 0 : n ? -1 : 1, q = sd1 > 0 ? l : r, g = c.createLinearGradient(q, 0, q + sd1 * e * 2.4, 0); if (sd1) { g.addColorStop(0, rgba('#ffb25a', min(1, w))); g.addColorStop(1, rgba('#ff7a30', 0)); c.fillStyle = g; c.fillRect(min(q, q + sd1 * e * 2.4), t, e * 2.4, y - t); } } });
    const r = (RR + 0.1) * LOCK.f / gz, y = px(ROSE[1], WALLZ), r0 = R0 * LOCK.f / gz; c.save(); c.beginPath(); c.arc(0, y, r, 0, tau); c.arc(0, y, r0, 0, tau, true); c.clip(); if (w > 0) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = min(1, 0.85 * w * k); c.fillStyle = '#ff8c36'; c.fillRect(-r, y - r, 2 * r, 2 * r); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; } palms(c, T, k, w, 0.94 * min(1, k * 1.6)); c.restore();
  }
  // The same light inside: a few slow rays that come between the fingers and open over the floor.
  function rays(c, T) { const w = max(0, warmAt(T)) * coverAt(T); if (w < 0.02) return; c.save(); c.globalCompositeOperation = 'lighter'; const m = LOCK.f / (WALLZ - EYE[2]), cy = px(ROSE[1], WALLZ); for (const s of sides) for (let i = 0; i < 4; i++) { const y = cy + (-1.9 + 1.72 * i) * m, x = s * 2.3 * m, a = s * (0.9 + 0.35 * i) + 0.03 * sin(T * 0.5 + i), L = 2.1 * Y * (1 - 0.13 * i), ex = x + s * L * (0.62 - 0.14 * i), ey = y + L * (0.55 + 0.13 * i), g = c.createLinearGradient(x, y, ex, ey); g.addColorStop(0, rgba('#ffb060', 0.5 * min(1, w))); g.addColorStop(0.35, rgba('#ff8c40', 0.2 * min(1, w))); g.addColorStop(1, rgba('#ff7a30', 0)); c.fillStyle = g; c.beginPath(); c.moveTo(x - s * 30, y - 9); c.lineTo(x - s * 30, y + 9); c.lineTo(ex - s * 70, ey + 130); c.lineTo(ex + s * 70, ey - 90); c.fill(); } c.restore(); }
  // A slow shine over the new band, clean after all this time.
  function gleam(c, T) { const u = frac((T - 166) / 7), q = seen([0, 27, 21]); if (!q) return; const k = cam.f / q[2], x = q[0] + (u * 2 - 1) * 2.4 * k, a = bump(u, 0.25, 0.75); if (a > 0) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, x, q[1], 1.7 * k, '#9fc4ff', 0.75 * a); glow(c, x, q[1], 0.5 * k, '#ffffff', 0.9 * a); c.restore(); } }
  const embers = (c, T) => { const a = hold(T, A3.hit + 0.2, A3.hit + 1.6, 164, 168); if (a <= 0) return; c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < some(420, 0.75); i++) { const d = 0.35 + 0.65 * noise(i * 1.7), y = ((noise(i * 3.3) * 1.5 * Y + (T - A3.hit) * (70 + 120 * d)) % (1.5 * Y)) - Y * 1.02 + 40, x = (noise(i * 5.1) * 2 - 1) * X + 24 * sin(T * 0.9 + i * 2), r = 5 + 10 * d * d, born = step(0, 1, (T - A3.hit) - 2.5 * (y + Y) / (1.5 * Y)); glow(c, x, y, r * 4, '#ff8a3a', 0.8 * a * born * d); disc(c, x, y, r * 0.55, rgba('#ff9d42', a * born)); } c.restore(); };

  // ---- The band on its way: up out of the stone, turned end on, through the open middle of the rose. ----
  const bandWay = route([[138.9, [0, 0.62, 0.15]], [140.4, [0, 2.9, -0.2]], [141.7, [0, 4.4, 0.4]], [142.9, [0, 9.6, 5.4]], [143.8, [0, 12.4, 10.4]], [145, [0, 15.5, 18]]]);
  // On its way the edges of the brow still glow: the light it has lain in all this time.
  const bandHot = lazy(() => { const M = new Model().join(bandModel()), e = [[-22, 8], [22, 8], [28, -8], [-28, -8]].map(([x, y]) => [x * BANDS, y * BANDS, -18.6 * BANDS]), hot = plain(lin('#f2b65a'), 0, 0.75), dim = plain(lin('#9fb6ff'), 1, 0.5); for (let i = 0; i < 4; i++) { const a = e[i], b = e[(i + 1) % 4]; M.tube([a, mid(a, b, 0.5), b], 0.03, 6, hot); M.ball(a, 0.034, 7, hot); } for (const s of sides) M.tube([[s * 3 * BANDS, 6 * BANDS, -19 * BANDS], [s * 20 * BANDS, 4.5 * BANDS, -19 * BANDS]], 0.025, 5, dim); return M; });
  const gapNow = T => T < 130 ? 0 : 0.82 * step(A3.open, A3.open + 1.9, T);
  function bandOut(c, T) { if (T < 138.9 || T > A3.out + 0.2) return; const p = bandWay(T), y = PI / 2 * step(141.9, 143.1, T), q = seen(p), k = cam.f / q[2]; c.save(); c.globalCompositeOperation = 'lighter'; glow(c, q[0], q[1], 2.6 * k, '#ffc766', 0.5 * step(138.9, 140, T)); c.restore(); shoot(c, { ...INSIDE, pts: [...INSIDE.pts, { at: add(p, [0.6, 1.2, -2.2]), c: [1.4, 1.1, 0.7], r: 2 }] }, K => K.put(bandHot(), mul(spin(0, -atan2(p[1] - EYE[1], p[2] - EYE[2]) * (1 - step(141.9, 143.1, T)) + 0.1 * sin(T * 1.3)), spin(1, y + 0.32 * sin((T - 139) * 1.5) * (1 - step(141.6, 142.4, T)))), p), { plain: false }); }
  // The rose through the long lens: a face too big for it, and the band that fits.
  const FACE = [143.7, 148.4], faceCam = () => tele(Y > X ? 4.3 : 4, 0, px(ROSE[1], WALLZ), Y > X ? -20 : 0);
  const ROSEN = baked(() => bake(K => K.put(farWall()), INSIDE, { box: [-X, -Y, X, Y], q: LITE ? 0.72 : 0.9 }), faceCam);
  function faceShot(c, T) {
    const k = faceCam(); cam = k; try {
      sky(c, T); const w = max(0, warmAt(T)); if (w > 0) { c.globalAlpha = min(0.8, w); c.fillStyle = '#ff9f5a'; c.fillRect(-X, -Y, 2 * X, 2 * Y); c.globalAlpha = 1; } const o = seen([0, ROSE[1], WALLZ + 0.4]), r = (R0 + 0.1) * k.f / o[2], hole = [o[0] - r, o[1] - r, o[0] + r, o[1] + r], J = giant(c, T, { sun: norm([-0.45, 0.6, -0.6]), sunC: [1.1, 1, 0.86], sky: [0.44, 0.5, 0.62], ground: [0.2, 0.18, 0.16], rim: 0.4 }, hole, (K, J) => { // the band goes on in the same picture, so the head hides what goes round it
        if (T >= A3.lock) return; const b = brow(J), u = soft(go(T, 143.7, A3.lock)), p = mid([0, 11.5, 12.4], b, u), y = PI / 2 * (1 - step(144, 145.2, T)); p[2] = lerp(12.4, b[2] - 2.2 * (1 - step(0.72, 1, u)), u); K.put(bandHot(), blendR(spin(1, y), J.head.R, step(0.6, 1, u)), p); });
      if (T >= A3.lock - 0.45) { const q = seen(brow(J)), a = hold(T, A3.lock - 0.45, A3.lock + 0.05, A3.lock + 0.9, A3.lock + 2), m = cam.f / q[2]; c.save(); c.globalCompositeOperation = 'lighter'; const x = q[0] + lerp(-2, 2, go(T, A3.lock - 0.45, A3.lock + 1.6)) * m; glow(c, x, q[1], 1.5 * m, '#a9c8ff', 0.8 * a); glow(c, q[0], q[1], 3 * m, '#ffcf80', 0.25 * a); c.restore(); }
      const g = ROSEG(); c.save(); c.globalCompositeOperation = 'multiply'; c.translate(-k.x * k.z, k.y1 - k.y * k.z); c.scale(k.z, k.z); show(c, g); c.restore(); show(c, ROSEN());
    } finally { cam = LOCK; }
  }

  // ---- Light and life inside. ----
  const CANDLES = list(30, i => { const a = -0.25 + 3.65 * noise(i * 3.9), r = 2.35 + 0.75 * noise(i * 1.7), x = cos(a) * r * 1.02, z = -sin(a) * r * 0.86 + 0.1; return [x, z, 0.16 + 0.3 * noise(i * 5.3), AT.lamps + 8 * noise(i * 2.3), i]; }).filter(q => q[1] < 0.6 && hypot(q[0] - PRINT[0], q[1] - PRINT[1]) > 0.75).sort((a, b) => b[1] - a[1]);
  function candles(c, T) {
    const off = 168 + 0; for (const [x, z, h, b, i] of CANDLES) { const t0 = b, q = seen([x, 0, z]); if (T < t0 || !q || T > off + 5) continue; const k = cam.f / q[2], u = soft(go(T, t0, t0 + 0.5)), m = 1 - step(off - 2 + 2 * noise(i), off + 1 + 2 * noise(i), T), H = h * k * u * (0.35 + 0.65 * m), w = 0.036 * k, g = c.createLinearGradient(q[0] - w, 0, q[0] + w, 0); g.addColorStop(0, '#fff1d0'); g.addColorStop(0.5, '#ecd6ab'); g.addColorStop(1, '#a98a63'); c.fillStyle = 'rgba(20,15,10,0.3)'; c.beginPath(); c.ellipse(q[0], q[1], w * 2, w * 0.6, 0, 0, tau); c.fill(); c.fillStyle = g; c.globalAlpha = 1 - step(off + 2, off + 5, T); c.fillRect(q[0] - w, q[1] - H, 2 * w, H); c.globalAlpha = 1; if (m > 0.02) { const s = sway(T, i), fx = q[0] + s * w * 1.5, fy = q[1] - H - w * 1.5; c.save(); c.globalCompositeOperation = 'lighter'; glow(c, fx, fy, k * 0.42, '#ff9f45', 0.42 * m * u); c.restore(); c.fillStyle = rgba('#ffe7a8', m * u); c.beginPath(); c.moveTo(q[0] - w * 0.55, fy + w * 1.2); c.quadraticCurveTo(q[0] - w * 0.9, fy, fx + s * w, fy - w * 2.6); c.quadraticCurveTo(q[0] + w * 0.9, fy, q[0] + w * 0.55, fy + w * 1.2); c.fill(); } }
  }
  const sway = (T, i) => 0.3 * sin(T * 1.7 + i) + 1.6 * bump(T, A3.hit + 0.1, A3.hit + 1.6) * (0.7 + 0.3 * sin(T * 6 + i));
  function shafts(c, T, a) { if (a <= 0) return; const h = handOf(T) * 0.8; c.save(); c.globalCompositeOperation = 'lighter'; for (const [x, y, w] of [[0, ROSE[1], 2.9], [-3.1, 5, 0.85], [3.1, 5, 0.85], [0, 5.3, 1]]) { const p = seen([x - w, y, WALLZ]), q = seen([x + w, y, WALLZ]), r = seen([x + w * 1.5 + h * 3, 0, -2.2]), s = seen([x - w * 1.5 + h * 3, 0, -2.2]), g = c.createLinearGradient(0, p[1], 0, r[1]); g.addColorStop(0, rgba('#ffe9c4', 0.13 * a)); g.addColorStop(0.7, rgba('#ffdcae', 0.035 * a)); g.addColorStop(1, rgba('#ffdcae', 0)); c.fillStyle = g; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.lineTo(r[0], r[1]); c.lineTo(s[0], s[1]); c.fill(); } c.fillStyle = '#fff0cc'; for (let i = 0; i < some(70); i++) { const x = (noise(i) * 2 - 1) * X * 0.8 + 18 * sin(T * 0.35 + i), y = lerp(-Y * 0.5, 420, frac(noise(i * 3) + T * 0.012 * (0.4 + noise(i * 5)))); c.globalAlpha = a * 0.4 * (0.5 + 0.5 * sin(T * 0.8 + i * 1.9)); c.beginPath(); c.arc(x, y, 1 + 1.8 * noise(i * 7), 0, tau); c.fill(); } c.restore(); }
  function hush(c, T) { // the church while it is covered: only its candles, and the glow that gets past
    const k = coverAt(T), w = max(0, warmAt(T)); if (k > 0) { c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = css(mixc([255, 255, 255], [70, 66, 98], k)); c.fillRect(-X - 2, -Y - 2, 2 * X + 4, 2 * Y + 4); c.restore(); c.save(); c.globalCompositeOperation = 'lighter'; const q = seen([0, 0.8, -1.6]); glow(c, q[0], q[1], 560, '#ff9440', 0.42 * k); c.restore(); }
    if (w > 0.02) { c.save(); c.globalCompositeOperation = 'lighter'; for (const s of sides) { const p = seen([s * WX, 6.5, 5.5]); glow(c, p[0], p[1], 430, '#ff8a3e', 0.3 * w * (0.4 + 0.6 * k)); } const r = seen([0, ROSE[1], WALLZ]); glow(c, r[0], r[1], 460, '#ffa050', 0.26 * w); c.restore(); }
    rays(c, T); const t = T - A3.hit; if (t > 0 && t < 6) { c.fillStyle = '#d9c9ac'; for (let i = 0; i < 90; i++) { const u = t - 1.6 * noise(i), y0 = -Y * (0.35 + 0.6 * noise(i * 2.7)), x = (noise(i * 4.1) * 2 - 1) * X * 0.95, y = y0 + 60 * u + 190 * u * u; if (u < 0 || y > 560) continue; c.globalAlpha = 0.55 * (1 - unit(u / 3.4)); c.beginPath(); c.arc(x + 6 * sin(u * 2 + i), y, 1.6 + 5 * noise(i * 9), 0, tau); c.fill(); } c.globalAlpha = 1; }
  }
  const STARS = list(some(900, 0.75), i => [sqrt(noise(i * 1.31)) * 1900, noise(i * 2.77) * tau, 1 + 2.6 * pow(noise(i * 4.9), 3), noise(i * 6.1)]);
  function stars(c, T) { const a = step(177.5, 183, T); if (a <= 0) return; const cx = X * 0.35, cy = -Y * 0.42, w = (T - 176) * 0.045; for (const [r, b, s, n] of STARS) { const x = cx + r * cos(b + w), y = cy + r * sin(b + w); if (x < -X || x > X || y < -Y || y > cam.h) continue; c.globalAlpha = a * (0.45 + 0.55 * n) * step(cam.h, cam.h - 190, y); c.strokeStyle = n > 0.8 ? '#ffdcae' : n > 0.5 ? '#ffffff' : '#bcd4ff'; c.lineWidth = s * 1.7; c.beginPath(); c.arc(cx, cy, r, b + w - 0.018, b + w); c.stroke(); } c.globalAlpha = a * 0.16; c.globalCompositeOperation = 'lighter'; c.drawImage(CLOUDS[2](), -X * 1.5, -Y * 1.05, X * 3.2, Y * 1.1); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; }

  // ---- The page. A frame that throws is skipped, not the act; the canvases keep their scale. ----
  function setView(X0, Y0, k) { if (abs(X0 - X) < 1 && abs(Y0 - Y) < 1 && abs(k - PX) < 0.02 * k) return; X = X0; Y = Y0; PX = k; const tall = Y > X; LOCK.f = tall ? 800 : 620; LOCK.h = tall ? 200 : 165; for (const j of JOBS) j.reset(); jobAt = 0; }
  // The order in which pictures go into the oven: by the moment each is first seen. FIRST is made before the film starts.
  const FIRST = [TREES.giant, TREES.cycad, TREES.fern, TREES.umbrella, LANDS.young, TURF], ORDER = [...FIRST, LOG, ...ROCK.a, GOLDLINE, KEYP.a, TREES.dead, FLOOR.mud, ...ROCK.b, KEYP.b, FLOOR.green, ...MOSS, FLOOR.snow, LANDS.iced, GLAC, ICE, ...HERDP.mammoth, FLOOR.grass, TREES.tuft, TREES.pine, LANDS.mild, ...HERDP.deer, ...HERDP.horse, CLOSE[0], TREES.oak, PAINT, FLOOR.earth, ...MENS, ...SHRP, THATCH, CLOSE[1], FLOOR.slabs, APSE, TOWN, SCAF, NAVE.far, ...NAVE.side.flat(), ...NAVE.pil.flat(), CLOSE[2], ...NAVE.web, ...ROCK.i, KEYP.i, GIANT[0], FLOOR.tiles, ROSEG, ...LANCG, ...SIDEG.flat(), CITY, CLOSE[3], CLOSE[4], ROSEN, GIANT[1], ...MOSSH, NIGHTG];
  JOBS.sort((a, b) => (ORDER.indexOf(a) + 999) % 999 - (ORDER.indexOf(b) + 999) % 999);
  function frameAt(b, c, T, X0, Y0) { setView(X0, Y0, b.getTransform?.().a || 1); keyReady(); const q = CUTS.findIndex(k => T >= k[0] && T < k[1]); if (T < ACT2) actOne(b, T); else if (q >= 0) closeUp(b, T, q); else if (T >= FACE[0] && T < FACE[1]) faceShot(b, T); else { const k = T - A3.hit, s = k > 0 && k < 1.8 ? 5 * pow(1 - k / 1.8, 2) * sin(k * 21) : 0; b.save(); b.translate(s * 0.5, s); lock(b, T); b.restore(); } stir(); }
  function play(stage, ms, t0, rate, frame, end) {
    let told = false; return stage.shoot(ms, (b, c, t) => { const T = t0 + t * rate; b.save(); c.save(); try { frame(b, c, T); } catch (e) { for (const x of [b, c]) { for (let i = 0; i < 64; i++) x.restore(); x.save(); } if (!told) { told = true; root.console?.warn?.('Ryusoulger: skipped a frame', T.toFixed(2), e); } return; } b.restore(); c.restore(); cover(T > 1.1 && T < END - 1.6); }, end);
  }
  let kept = null; const release = () => { kept?.(); kept = null; };
  function keep(...planes) { // an act's last picture stays on the page until the next act's stage is up
    const page = pageLayer(); if (!page) return; const host = svgEl('foreignObject', { width: innerWidth, height: innerHeight }, page), still = document.createElement('canvas');
    still.width = planes[0].canvas.width; still.height = planes[0].canvas.height; still.style.cssText = 'width:100%;height:100%;display:block'; for (const p of planes) still.getContext('2d')?.drawImage(p.canvas, 0, 0);
    host.appendChild(still); const drop = () => page.remove(); kept = drop; setTimeout(drop, 4000);
  }
  const reduced = () => root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const thin = (g, a) => { g.save(); g.globalCompositeOperation = 'destination-in'; g.fillStyle = rgba(black, a); g.fillRect(-X * 1.4 - 60, -Y * 1.4 - 60, 2.8 * X + 120, 2.8 * Y + 120); g.restore(); };
  function veil(b, c, T) { const a = rise(T, 0, 1) * (1 - rise(T, END - 1.4, END - 0.1)); if (a < 1) for (const g of [b, c]) thin(g, a); }
  async function charge() { await keyDraw().ready; const w = innerWidth, h = innerHeight, u = min(w, h) / 1000, rest = () => new Promise(ok => { root.requestAnimationFrame?.(() => ok()); setTimeout(ok, 50); });
    setView(w / 2 / u, h / 2 / u, u * min(root.devicePixelRatio || 1, root.SentaiKeyRes || 1.6, 1850 / max(w, h))); for (const f of FIRST) { await rest(); f(); } const st = theatre();  let last; await play(st, ACT2 * 1000, 0, 1, (b, c, T) => { last = [b, c]; frameAt(b, c, T, st.X, st.Y); veil(b, c, T); }).finished; if (last) keep(...last); }
  function trail({ pieces, duration }) {
    const st = theatre(); for (const p of pieces) p.style.visibility = 'hidden'; let first = true, last;
    const job = play(st, duration, ACT2, (ACT3 - ACT2) * 1000 / duration, (b, c, T) => { last = [b, c]; if (first) { first = false; release(); } frameAt(b, c, T, st.X, st.Y); }, () => { for (const p of pieces) p.style.visibility = ''; });
    return () => { if (last) try { keep(...last); } catch { /* the stage has already gone */ } job.stop(); };
  }
  async function arrive() { const st = theatre(); let first = true; await play(st, (END - ACT3) * 1000, ACT3, 1, (b, c, T) => { if (first) { first = false; release(); } frameAt(b, c, T, st.X, st.Y); veil(b, c, T); }).finished; }
  const flight = { duration: (ACT3 - ACT2) * 1000, wake: false, trail, land: arrive };
  themes.ryusoulger = {
    models: LITE ? 'light' : 'full',
    get charge() { return reduced() ? undefined : charge; },
    get flight() { return reduced() ? undefined : flight; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
