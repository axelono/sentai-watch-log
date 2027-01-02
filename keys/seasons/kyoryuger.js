// Kyoryuger (2013) · Hold On Tight. Rebuilt by Claude (2027-01-01) from the plan agreed with Axel that day: "can the floats be so
// big the robot flies away". Carnival night. The giant robot walks down the avenue with five dinosaur balloons on strings, like a
// child at a fair. The T. rex hangs limp, so it puts the season key in the valve and lets the gas in, and all five grow to the size
// of a city block and carry it off through the clouds. Up there the T. rex gives it back the gold that had weighed it down, with one
// bite round both boots (part 34), and the robot falls all the way home, into the same avenue, with the five behind it.
// Premise only: a brave, festive team with the spirits of dinosaurs.
//
// How it is drawn: the painter of Lupinranger VS Patranger (2018), a depth for every pixel, so nothing paints over what stands in
// front of it. New here: pictures that shine (seams and stripes on a tight balloon), and skins that fill with air: every balloon is
// built twice, limp and full, and drawn in between. Plain canvas, no WebGL. One clock T runs through the three acts.
// A unit is a tenth of the robot's own: it stands 53 tall, people 2.4. x is its right, y is up, z is the way it walks.
(function (root) {
  'use strict';
  const { themes, pageLayer, svgEl, lerp, clamp, mix: tint } = root.SentaiKeyTurnKit;
  const { tau, rise, noise, disc, fade, glow, theatre, frac, rgba, model } = root.SentaiKeyTurnKit.canvas;
  const { sin, cos, PI, min, max, floor, ceil, hypot, abs, atan2, sqrt, round, exp, sign, pow } = Math;
  const black = '#000000', white = '#ffffff';
  const LITE = root.SentaiKeyTurnKit.canvas.lightSet(), some = (n, k = 0.6) => LITE ? max(3, round(n * k)) : n;
  const lazy = f => { let v; return () => v ||= f(); }, list = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const unit = x => x < 0 ? 0 : x > 1 ? 1 : x, go = (t, a, b) => unit((t - a) / (b - a)), soft = u => u * u * (3 - 2 * u), hold = (t, a, b, c, d) => rise(t, a, b) * (1 - rise(t, c, d)), bump = (t, a, b) => t <= a || t >= b ? 0 : sin(PI * (t - a) / (b - a));
  const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], mid = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm = a => { const l = hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  // Turns are nine numbers, row by row. app(R, p) turns a point, back(R, p) turns it back.
  const ONE = [1, 0, 0, 0, 1, 0, 0, 0, 1], O3 = [0, 0, 0], app = (R, p) => [R[0] * p[0] + R[1] * p[1] + R[2] * p[2], R[3] * p[0] + R[4] * p[1] + R[5] * p[2], R[6] * p[0] + R[7] * p[1] + R[8] * p[2]], back = (R, p) => [R[0] * p[0] + R[3] * p[1] + R[6] * p[2], R[1] * p[0] + R[4] * p[1] + R[7] * p[2], R[2] * p[0] + R[5] * p[1] + R[8] * p[2]];
  const mul = (A, B) => { const o = []; for (let r = 0; r < 9; r += 3) for (let c = 0; c < 3; c++) o.push(A[r] * B[c] + A[r + 1] * B[c + 3] + A[r + 2] * B[c + 6]); return o; };
  const spin = (ax, a) => { const c = cos(a), s = sin(a); return ax === 0 ? [1, 0, 0, 0, c, -s, 0, s, c] : ax === 1 ? [c, 0, s, 0, 1, 0, -s, 0, c] : [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const turn3 = (x, y, z) => mul(spin(1, y), mul(spin(0, x), spin(2, z)));
  // A frame whose columns are x, y and z: z is kept, y is bent to fit.
  const frame = (z, y) => { const Z = norm(z), X = norm(cross(y, Z)), Y = cross(Z, X); return [X[0], Y[0], Z[0], X[1], Y[1], Z[1], X[2], Y[2], Z[2]]; };
  // A smooth path through [t, [numbers]] keys, for cameras, hands and flights. It never swings past a key where it turns back.
  function route(keys) {
    return t => {
      const n = keys.length; if (t <= keys[0][0]) return keys[0][1]; if (t >= keys[n - 1][0]) return keys[n - 1][1];
      let i = 0; while (t > keys[i + 1][0]) i++;
      const [t1, b] = keys[i], [t2, d] = keys[i + 1], [t0, a] = keys[i - 1] || [2 * t1 - t2, b], [t3, e] = keys[i + 2] || [2 * t2 - t1, d], h = t2 - t1, u = (t - t1) / h, u2 = u * u, u3 = u2 * u;
      return b.map((v, k) => { let m1 = i ? (d[k] - a[k]) / (t2 - t0) * h : 0, m2 = i < n - 2 ? (e[k] - v) / (t3 - t1) * h : 0; if ((d[k] - v) * (v - a[k]) <= 0) m1 = 0; if ((e[k] - d[k]) * (d[k] - v) <= 0) m2 = 0; return (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * m1 + (3 * u2 - 2 * u3) * d[k] + (u3 - u2) * m2; });
    };
  }

  // ---- The painter. Colours are light, and a table turns them into what a screen shows. ----
  const LUT = new Uint8Array(4096); for (let i = 0; i < 4096; i++) { const x = i / 1024, y = x * (1 + x / 6) / (1 + x * 0.78); LUT[i] = min(255, round(255 * pow(y * 1.3, 1 / 2.1))); }
  const hex3 = h => [1, 3, 5].map(i => pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.1));
  let W = 0, H = 0, Z, C, ST, stamp = 0, img, pic, pc, PL, PR, CX, CY, F = 1, cam, SX = 500, SY = 900, K = 1, clock = 0;
  const look = (pos, at, f = 700, up = [0, 1, 0]) => { const w = norm(sub(at, pos)), r = norm(cross(up, w)), u = cross(w, r); return { pos, r, u, w, f, x: 0, y: 0 }; };
  const rolled = (c, a) => ({ ...c, r: add(c.r.map(v => v * cos(a)), c.u, sin(a)), u: add(c.u.map(v => v * cos(a)), c.r, -sin(a)) });
  // How fine the picture is follows what the device can do: it gives way a little at a time until a frame takes about a twentieth of a second.
  let fineness = LITE ? 0.95 : 1, spent = 0, began = 0, judged = 0;
  function judge(now) { if (began) { const d = now - began; if (d < 400) spent = spent ? spent * 0.85 + d * 0.15 : d; } began = now; if (now - judged < 900 || root.SentaiZRes) return; judged = now; if (spent > 52) fineness = max(LITE ? 0.68 : 0.6, fineness * 0.9); else if (spent && spent < 24) fineness = min(1, fineness * 1.06); }
  function open(X, Y) {
    judge(root.performance?.now?.() || 0); const k = (root.SentaiZRes || (LITE ? 1.1 : (root.devicePixelRatio || 1) > 1 ? 1.5 : 1.25) * fineness), un = min(root.innerWidth, root.innerHeight) / 1000, top = LITE ? 440e3 : 1400e3;
    let w = ceil(2 * X * un * k), h = ceil(2 * Y * un * k); const q = sqrt(min(1, top / (w * h))); w = ceil(w * q); h = ceil(h * q);
    if (w !== W || h !== H || !pic) { W = w; H = h; pic = document.createElement('canvas'); pic.width = W; pic.height = H; pc = pic.getContext('2d'); img = pc.createImageData(W, H); C = new Uint32Array(img.data.buffer); Z = new Float32Array(W * H); ST = new Uint16Array(W * H); PL = new Int32Array(H); PR = new Int32Array(H); }
    Z.fill(0); C.fill(0); SX = X; SY = Y; K = W / (2 * X); pane(null);
  }
  // What part of the picture is painted from now on: the side of a line where n · p > d, in stage units, or all of it.
  function pane(n, d = 0) {
    for (let y = 0; y < H; y++) { let a = 0, b = W; if (n) { const e = d - n[1] * ((y + 0.5) / K - SY); if (abs(n[0]) < 1e-6) { if (e > 0) b = 0; } else { const x = clamp(ceil((e / n[0] + SX) * K - 0.5), 0, W); if (n[0] > 0) a = x; else b = x; } } PL[y] = a; PR[y] = b; }
  }
  const see = c => { cam = c; CX = W / 2 + c.x * K; CY = H / 2 + c.y * K; F = c.f * K; return c; };
  function close(c) { edges(); pc.putImageData(img, 0, 0); c.imageSmoothingEnabled = true; c.drawImage(pic, -SX, -SY, 2 * SX, 2 * SY); }
  const half = (p, q) => ((p >>> 1) & 0x7f7f7f7f) + ((q >>> 1) & 0x7f7f7f7f);
  // Softens the steps where a near thing stands before a far one.
  function edges() {
    const z9 = 1.015, z1 = 0.985;
    for (let y = 1; y < H - 1; y++) { let k = y * W + 1; for (let x = 1; x < W - 1; x++, k++) { const z = Z[k], a = Z[k + 1], b = Z[k + W];
      if (a > z * z9 || a < z * z1) { const p = C[k], q = C[k + 1]; if (p && q) { const m = half(p, q); if (a > z) C[k] = half(p, m) | 0xff000000; else C[k + 1] = half(q, m) | 0xff000000; } else if (p || q) C[p ? k + 1 : k] = ((p || q) & 0xffffff) | 0x60000000; }
      if (b > z * z9 || b < z * z1) { const p = C[k], q = C[k + W]; if (p && q) { const m = half(p, q); if (b > z) C[k] = half(p, m) | 0xff000000; else C[k + W] = half(q, m) | 0xff000000; } else if (p || q) C[p ? k + W : k] = ((p || q) & 0xffffff) | 0x60000000; } } }
  }
  // A picture painted aside, for a mirror: into(target, c, top, low, paint) fills it with a sky from top to low and paints from camera c.
  const target = (w, h) => ({ w, h, C: new Uint32Array(w * h), Z: new Float32Array(w * h), ST: new Uint16Array(w * h), PL: new Int32Array(h), PR: new Int32Array(h).fill(w) });
  function into(q, c, paint, sky) {
    const old = [W, H, Z, C, ST, PL, PR, CX, CY, F, cam, SX, SY, K]; W = q.w; H = q.h; Z = q.Z; C = q.C; ST = q.ST; PL = q.PL; PR = q.PR; SX = W / 2; SY = H / 2; K = 1; Z.fill(0); sky(); see(c);
    try { paint(); edges(); } finally { [W, H, Z, C, ST, PL, PR, CX, CY, F, cam, SX, SY, K] = old; }
  }
  const view = p => { const d = sub(p, cam.pos); return [dot(d, cam.r), dot(d, cam.u), dot(d, cam.w)]; };
  // Where a point of the world is on the stage, or null behind the lens; seen() says how clear the way to it is.
  const proj = p => { const v = view(p); return v[2] > 0.05 ? [cam.x + cam.f * v[0] / v[2], cam.y - cam.f * v[1] / v[2], v[2]] : null; };
  const seen = (p, slack = 0.97) => { const q = proj(p); if (!q) return 0; const x = (q[0] + SX) * K, y = (q[1] + SY) * K; let n = 0; for (const [a, b] of [[0, 0], [5, 0], [-5, 0], [0, 5], [0, -5]]) { const i = (x + a) | 0, j = (y + b) | 0; if (j >= 0 && j < H && i >= PL[j] && i < PR[j] && Z[j * W + i] * slack < 1 / q[2]) n++; } return n / 5; };

  // Sheens: how a surface shines for each way it can face, as the lens sees it (x right, y up), so metal and satin need no lamp sums.
  const sheen = f => { const d = new Float32Array(4096); for (let j = 0; j < 64; j++) for (let i = 0; i < 64; i++) { const x = (i - 31.5) / 31.5, y = (j - 31.5) / 31.5, q = min(1, hypot(x, y)); d[j * 64 + i] = max(0, f(x, y, q)); } return d; };
  const spotS = (x, y, a, b, w) => exp(-((x - a) ** 2 + (y - b) ** 2) / w);
  const SHEEN = {
    metal: sheen((x, y, q) => { const h = y + 0.25 * x; return 0.2 + 1.5 * exp(-((h - 0.5) ** 2) / 0.02) + 0.9 * exp(-((h + 0.12) ** 2) / 0.05) * (h < 0 ? 1 : 0.5) + 0.35 * max(0, h) + 2.2 * spotS(x, y, -0.35, 0.45, 0.02) + 0.5 * q ** 6; }),
    satin: sheen((x, y, q) => 0.42 * spotS(x, y, -0.32, 0.45, 0.14) + 0.5 * q ** 5 * (0.5 + 0.5 * y)),
    velvet: sheen((x, y, q) => 1.3 * q ** 3 * (0.65 + 0.35 * y)),
    skin: sheen((x, y, q) => 1.5 * spotS(x, y, -0.36, 0.5, 0.03) + 0.5 * spotS(x, y, -0.3, 0.42, 0.16) + 0.22 * spotS(x, y, 0.35, -0.45, 0.12) + 0.6 * q ** 6),
    gloss: sheen((x, y, q) => 2.6 * spotS(x, y, -0.34, 0.5, 0.012) + 0.45 * spotS(x, y, 0.4, 0.2, 0.05) + 0.35 * q ** 5)
  };
  // What something is made of: its colour, its sheen and how strong, a picture, its own light.
  const mat = (c, o = {}) => ({ c: typeof c === 'string' ? hex3(c) : c, sh: null, sc: null, tex: null, glow: 0, two: false, ...o });
  const metal = (c, k = 1, o) => { const q = hex3(c); return mat(q.map(v => v * 0.34), { sh: SHEEN.metal, sc: q.map(v => v * 0.9 * k), ...o }); };
  const satin = (c, k = 1, o) => { const q = hex3(c); return mat(q, { sh: SHEEN.satin, sc: q.map(v => (v * 0.6 + 0.16) * k), ...o }); }, velvet = (c, k = 1, o) => { const q = hex3(c); return mat(q.map(v => v * 0.8), { sh: SHEEN.velvet, sc: q.map(v => (v * 1.3 + 0.03) * k), ...o }); };
  const gloss = (c, k = 1, o) => mat(c, { sh: SHEEN.gloss, sc: [0.5 * k, 0.5 * k, 0.5 * k], ...o }), lit = (c, k = 1, o) => mat(c, { glow: k, ...o });
  // A picture for a surface, painted once, with smaller copies of itself for far walls. Sides are powers of two.
  function texture(w, h, paint) {
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d', { willReadFrequently: true }); g.lineCap = g.lineJoin = 'round'; paint(g, w, h);
    const px = g.getImageData(0, 0, w, h).data, TO = texture.to ||= Float32Array.from({ length: 256 }, (_, i) => pow(i / 255, 2.1)); let d = new Float32Array(w * h * 3); for (let i = 0, j = 0; i < px.length; i += 4) { d[j++] = TO[px[i]]; d[j++] = TO[px[i + 1]]; d[j++] = TO[px[i + 2]]; }
    const lv = [{ w, h, d }]; while (w > 4 && h > 4) { const a = d, w2 = w; w >>= 1; h >>= 1; d = new Float32Array(w * h * 3); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let c = 0; c < 3; c++) { const i = (y * 2 * w2 + x * 2) * 3 + c; d[(y * w + x) * 3 + c] = (a[i] + a[i + 3] + a[i + w2 * 3] + a[i + w2 * 3 + 3]) / 4; } lv.push({ w, h, d }); }
    return { lv };
  }

  // ---- Models: corners, which way they face, a place on a picture, and triangles in groups of one material. ----
  class Mesh {
    constructor(nv = 256, nt = 512) { this.V = new Float32Array(nv * 3); this.N = new Float32Array(nv * 3); this.U = new Float32Array(nv * 2); this.T = new Uint16Array(nt * 3); this.clear(); }
    clear() { this.n = 0; this.t = 0; this.G = []; this.rad = -1; return this; }
    use(m) { const g = this.G[this.G.length - 1]; if (g?.m === m) return this; if (g) { g.to = this.t; if (g.from === g.to) this.G.pop(); } this.G.push({ m, from: this.t, to: -1 }); return this; }
    v(x, y, z, a, b, c, u = 0, w = 0) { const n = this.n, i = n * 3; if (i + 3 > this.V.length) for (const k of ['V', 'N', 'U']) { const q = new Float32Array(this[k].length * 2); q.set(this[k]); this[k] = q; } this.V[i] = x; this.V[i + 1] = y; this.V[i + 2] = z; this.N[i] = a; this.N[i + 1] = b; this.N[i + 2] = c; this.U[n * 2] = u; this.U[n * 2 + 1] = w; return this.n++; }
    f(a, b, c) { if (this.t + 3 > this.T.length) { const q = new Uint16Array(this.T.length * 2); q.set(this.T); this.T = q; } this.T[this.t++] = a; this.T[this.t++] = b; this.T[this.t++] = c; }
    q(a, b, c, d) { this.f(a, b, c); this.f(a, c, d); }
    // A flat face from its corners; it is seen from the side that (second - first) x (third - first) points to.
    flat(ps, uv) { const n = norm(cross(sub(ps[1], ps[0]), sub(ps[2], ps[0]))), i0 = this.n; ps.forEach((p, i) => this.v(p[0], p[1], p[2], n[0], n[1], n[2], uv ? uv[i][0] : 0, uv ? uv[i][1] : 0)); for (let i = 2; i < ps.length; i++) this.f(i0, i0 + i - 1, i0 + i); return this; }
    // A wall, floor or table top cut into patches, so lamps make pools on it. o is a corner, a and b its sides; a x b points at whoever
    // looks at it, b is up, and a runs to the left.
    sheet(o, a, b, nu, nv, tu = 1, tv = 1, u0 = 0, v0 = 0) { const n = norm(cross(a, b)), i0 = this.n; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const p = i / nu, q = j / nv; this.v(o[0] + a[0] * p + b[0] * q, o[1] + a[1] * p + b[1] * q, o[2] + a[2] * p + b[2] * q, n[0], n[1], n[2], u0 + tu * (1 - p), v0 + tv * (1 - q)); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const k = i0 + j * (nu + 1) + i; this.q(k, k + 1, k + nu + 2, k + nu + 1); } return this; }
    box(x0, y0, z0, x1, y1, z1, skip = '') {
      const A = [x0, y0, z0], X = [x1 - x0, 0, 0], Y = [0, y1 - y0, 0], Q = [0, 0, z1 - z0], nX = [x0 - x1, 0, 0], nQ = [0, 0, z0 - z1], F4 = (k, o, a, b) => { if (!skip.includes(k)) this.flat([o, add(o, a), add(add(o, a), b), add(o, b)], [[1, 1], [0, 1], [0, 0], [1, 0]]); };
      F4('f', add(A, X), nX, Y); F4('b', add(A, Q), X, Y); F4('l', A, Q, Y); F4('r', add(add(A, X), Q), nQ, Y); F4('t', add(A, Y), Q, X); F4('u', A, X, Q); return this;
    }
    // Rings of corners joined into a skin: { c: middle, a, b: half axes (a x b points along the row of rings), m: material from here on, sq: rounder (1) to squarer (0.5) }
    skin(rings, n, { shut = [0, 0], sq = 1, flip = 1, arc = tau, a0 = 0 } = {}) {
      const i0 = this.n, R = rings.length, full = arc >= tau - 1e-6, m = full ? n : n + 1, bend = (c, e) => e === 1 ? c : sign(c) * pow(abs(c), e);
      rings.forEach((r, i) => {
        const p = rings[max(0, i - 1)], q = rings[min(R - 1, i + 1)], al = sub(q.c, p.c), t = norm(al), la = dot(r.a, r.a) || 1, lb = dot(r.b, r.b) || 1, k = r.t ?? -(hypot(...q.a) + hypot(...q.b) - hypot(...p.a) - hypot(...p.b)) / 2 / (hypot(...al) || 1), e = r.sq ?? sq;
        for (let j = 0; j < m; j++) { const an = a0 + j / n * arc, c0 = cos(an), s0 = sin(an), c = bend(c0, e), s = bend(s0, e), u = norm([r.a[0] * c0 / la + r.b[0] * s0 / lb, r.a[1] * c0 / la + r.b[1] * s0 / lb, r.a[2] * c0 / la + r.b[2] * s0 / lb]), w = norm(add(u, t, k)); this.v(r.c[0] + r.a[0] * c + r.b[0] * s, r.c[1] + r.a[1] * c + r.b[1] * s, r.c[2] + r.a[2] * c + r.b[2] * s, w[0] * flip, w[1] * flip, w[2] * flip, j / n, i / (R - 1)); }
      });
      for (let i = 0; i < R - 1; i++) { if (rings[i].m) this.use(rings[i].m); for (let j = 0; j < n; j++) { const a = i0 + i * m + j, b = i0 + i * m + (full ? (j + 1) % n : j + 1); if (flip > 0) this.q(a, b, b + m, a + m); else this.q(a, a + m, b + m, b); } }
      shut.forEach((s, e) => { if (!s) return; const k = e ? R - 1 : 0, r = rings[k], t = norm(sub(rings[e ? R - 1 : 1].c, rings[e ? R - 2 : 0].c)).map(v => e ? v : -v), c = this.v(...r.c, ...t, 0.5, 0.5), j0 = this.n; for (let j = 0; j < n; j++) { const q = (i0 + k * m + j) * 3; this.v(this.V[q], this.V[q + 1], this.V[q + 2], ...t, 0.5, 0.5); } for (let j = 0; j < n; j++) { const a = j0 + j, b = j0 + (j + 1) % n; if (e) this.f(c, a, b); else this.f(c, b, a); } });
      return this;
    }
    // A round thing turned on a lathe: profile [[radius, height, material]...] round an axis from o along d.
    lathe(prof, n, o = O3, d = [0, 1, 0], { shut = [1, 1] } = {}) { const t = norm(d), a = norm(cross(abs(t[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0], t)), b = cross(t, a); return this.skin(prof.map(([r, h, m]) => ({ c: add(o, t, h), a: a.map(v => v * max(r, 1e-4)), b: b.map(v => v * max(r, 1e-4)), m })), n, { shut }); }
    // A tube along points: r a number or one for each point.
    tube(ps, r, n, o = {}) { let up = o.up || [0.13, 1, 0.21]; const R = ps.map((p, i) => { const t = norm(sub(ps[min(ps.length - 1, i + 1)], ps[max(0, i - 1)])), a = norm(cross(up, t)), b = cross(t, a), q = typeof r === 'number' ? r : r[i]; up = b; return { c: p, a: a.map(v => v * q * (o.wide || 1)), b: b.map(v => v * q), m: o.mats?.[i] }; }); return this.skin(R, n, { shut: [1, 1], ...o }); }
    ball(o, r, n, k = [1, 1, 1]) { const m = max(3, n >> 1), R = []; for (let i = 0; i <= m; i++) { const a = PI * i / m, q = max(1e-3, sin(a)) * r; R.push({ c: [o[0], o[1] - cos(a) * r * k[1], o[2]], a: [0, 0, q * k[2]], b: [q * k[0], 0, 0], t: -cos(a) / max(0.05, sin(a)) }); } return this.skin(R, n); }
    // A flat outline (anticlockwise, x right and y up, front at -z) with thickness and a cut edge.
    plate(out, z0, z1, { bevel = 0, side = null, back: bk = true, uv = p => p } = {}) {
      const n = out.length, inn = bevel ? out.map((p, i) => { const a = out[(i + n - 1) % n], b = out[(i + 1) % n], u = norm([p[1] - a[1], a[0] - p[0], 0]), v = norm([b[1] - p[1], p[0] - b[0], 0]), m = [u[0] + v[0], u[1] + v[1]], l = max(0.5, m[0] * u[0] + m[1] * u[1]); return [p[0] - m[0] / l * bevel, p[1] - m[1] / l * bevel]; }) : out;
      const tris = ears(inn), i0 = this.n; for (const p of inn) { const q = uv(p); this.v(p[0], p[1], z0, 0, 0, -1, q[0], q[1]); } for (const [a, b, c] of tris) this.f(i0 + a, i0 + c, i0 + b);
      if (bk) { const i1 = this.n; for (const p of out) { const q = uv(p); this.v(p[0], p[1], z1, 0, 0, 1, q[0], q[1]); } for (const [a, b, c] of tris) this.f(i1 + a, i1 + b, i1 + c); }
      if (side) this.use(side); for (let i = 0; i < n; i++) { const a = out[i], b = out[(i + 1) % n], c = inn[i], d = inn[(i + 1) % n], zb = z0 + bevel; this.flat([[a[0], a[1], z1], [a[0], a[1], zb], [b[0], b[1], zb], [b[0], b[1], z1]]); if (bevel) this.flat([[a[0], a[1], zb], [c[0], c[1], z0], [d[0], d[1], z0], [b[0], b[1], zb]]); } return this;
    }
    // Lays another model in, turned and moved.
    put(M, o = O3, R = ONE, s = 1) { const i0 = this.n, k = typeof s === 'number' ? [s, s, s] : s, mir = k[0] * k[1] * k[2] < 0; for (let i = 0; i < M.n; i++) { const j = i * 3, p = app(R, [M.V[j] * k[0], M.V[j + 1] * k[1], M.V[j + 2] * k[2]]), q = norm(app(R, [M.N[j] / k[0], M.N[j + 1] / k[1], M.N[j + 2] / k[2]])); this.v(p[0] + o[0], p[1] + o[1], p[2] + o[2], q[0], q[1], q[2], M.U[i * 2], M.U[i * 2 + 1]); } for (const g of M.G) { this.use(g.m); for (let t = g.from, e = g.to < 0 ? M.t : g.to; t < e; t += 3) { const a = i0 + M.T[t], b = i0 + M.T[t + 1], c = i0 + M.T[t + 2]; if (mir) this.f(a, c, b); else this.f(a, b, c); } } return this; }
    size() { if (this.rad < 0) { let r = 0; for (let i = 0; i < this.n * 3; i += 3) r = max(r, this.V[i] ** 2 + this.V[i + 1] ** 2 + this.V[i + 2] ** 2); this.rad = sqrt(r); } return this.rad; }
  }
  // Cuts an outline into triangles.
  function ears(p) {
    const I = p.map((_, i) => i), out = [], ar = (a, b, c) => (p[b][0] - p[a][0]) * (p[c][1] - p[a][1]) - (p[b][1] - p[a][1]) * (p[c][0] - p[a][0]); let guard = 400;
    while (I.length > 3 && guard--) { let hit = false; for (let i = 0; i < I.length; i++) { const a = I[(i + I.length - 1) % I.length], b = I[i], c = I[(i + 1) % I.length]; if (ar(a, b, c) <= 1e-9 || I.some(k => k !== a && k !== b && k !== c && ar(a, b, k) > 0 && ar(b, c, k) > 0 && ar(c, a, k) > 0)) continue; out.push([a, b, c]); I.splice(i, 1); hit = true; break; } if (!hit) break; }
    for (let i = 2; i < I.length; i++) out.push([I[0], I[i - 1], I[i]]); return out;
  }
  const mesh = f => { const m = new Mesh(); f(m); return m; }, made = f => lazy(() => mesh(f));

  // ---- Light: what is above and below, and a few lamps: where, colour and strength, reach, where it points and how wide (cosine). ----
  let LT = { up: [0.2, 0.2, 0.25], down: [0.1, 0.1, 0.12], lamps: [] };
  const lamp = (at, c, k, r, d, w) => ({ at, c: (typeof c === 'string' ? hex3(c) : c).map(v => v * k), q: 1 / (r * r), d: d && norm(d), w });
  const NV = 12000, [WX, EX, EY, EZ, LR, LG, LB, NX, NY, TU, TV, QX, QY, IZ] = list(14, () => new Float32Array(NV)), NEAR = 0.12;
  // Far things go toward the colour of the air: HAZE.c, from HAZE.from on, a share k more for each unit.
  let HAZE = { c: [0.6, 0.72, 0.8], from: 120, k: 0 }, h0z = 0, h1z = 0, h2z = 0;
  // Paints a model. o: where, R: turned how, s: how big (one number, or three), swap: other materials, dim: how much light.
  function put(M, { o = O3, R = ONE, s = 1, swap = null, dim = 1, haze = true, near = NEAR } = {}) {
    const kx = typeof s === 'number' ? s : s[0], ky = typeof s === 'number' ? s : s[1], kz = typeof s === 'number' ? s : s[2], mir = (kx * ky * kz < 0) !== !!cam.flip, cp = cam.pos, cr = cam.r, cu = cam.u, cw = cam.w, scaled = s !== 1;
    { const c = view(o), r = M.size() * max(abs(kx), abs(ky), abs(kz)); if (c[2] < NEAR - r) return; const hx = (SX + abs(cam.x)) / cam.f, hy = (SY + abs(cam.y)) / cam.f, e = r * 1.5; if (abs(c[0]) > max(0, c[2] + r) * hx + e || abs(c[1]) > max(0, c[2] + r) * hy + e) return; }
    if (HAZE.k && haze) { const c = view(o), q = 1 - exp(-max(0, c[2] - HAZE.from) * HAZE.k); h0z = HAZE.c[0] * q * 1024; h1z = HAZE.c[1] * q * 1024; h2z = HAZE.c[2] * q * 1024; dim *= 1 - q; } else h0z = h1z = h2z = 0;
    const n = M.n, V = M.V, N = M.N, U = M.U, ls = LT.lamps, nl = ls.length, u0 = LT.up[0], u1 = LT.up[1], u2 = LT.up[2], d0 = LT.down[0], d1 = LT.down[1], d2 = LT.down[2];
    for (let i = 0; i < n; i++) {
      const j = i * 3, x = V[j] * kx, y = V[j + 1] * ky, z = V[j + 2] * kz, wx = R[0] * x + R[1] * y + R[2] * z + o[0], wy = R[3] * x + R[4] * y + R[5] * z + o[1], wz = R[6] * x + R[7] * y + R[8] * z + o[2];
      let a = N[j], b = N[j + 1], c = N[j + 2]; if (scaled) { a /= kx; b /= ky; c /= kz; const l = 1 / (sqrt(a * a + b * b + c * c) || 1); a *= l; b *= l; c *= l; } const nx = R[0] * a + R[1] * b + R[2] * c, ny = R[3] * a + R[4] * b + R[5] * c, nz = R[6] * a + R[7] * b + R[8] * c;
      const ex = wx - cp[0], ey = wy - cp[1], ez = wz - cp[2], vz = ex * cw[0] + ey * cw[1] + ez * cw[2], vx = ex * cr[0] + ey * cr[1] + ez * cr[2], vy = ex * cu[0] + ey * cu[1] + ez * cu[2]; EX[i] = vx; EY[i] = vy; EZ[i] = vz;
      const up = 0.5 + 0.5 * ny; let lr = d0 + (u0 - d0) * up, lg = d1 + (u1 - d1) * up, lb = d2 + (u2 - d2) * up;
      for (let q = 0; q < nl; q++) { const l = ls[q], p = l.at, dx = p[0] - wx, dy = p[1] - wy, dz = p[2] - wz, D = dx * dx + dy * dy + dz * dz, iv = 1 / sqrt(D + 1e-6); let e = (dx * nx + dy * ny + dz * nz) * iv; e = (0.12 + 0.88 * (e > 0 ? e : 0)) / (1 + D * l.q); const g = l.d; if (g) { let w = (-(dx * g[0] + dy * g[1] + dz * g[2]) * iv - l.w) / (1 - l.w) * 1.6; w = w < 0 ? 0 : w > 1 ? 1 : w; e *= w * w * (3 - 2 * w); } lr += l.c[0] * e; lg += l.c[1] * e; lb += l.c[2] * e; }
      LR[i] = lr * dim; LG[i] = lg * dim; LB[i] = lb * dim; NX[i] = (nx * cr[0] + ny * cr[1] + nz * cr[2]) * 31 + 32; NY[i] = (nx * cu[0] + ny * cu[1] + nz * cu[2]) * 31 + 32; TU[i] = U[i * 2]; TV[i] = U[i * 2 + 1];
      if (vz > near) { const q = 1 / vz; IZ[i] = q; QX[i] = CX + F * vx * q; QY[i] = CY - F * vy * q; } else IZ[i] = 0;
    }
    const T = M.T; for (const g of M.G) { const m = swap?.get(g.m) || g.m; if (m.gone) continue; const end = g.to < 0 ? M.t : g.to; for (let t = g.from; t < end; t += 3) { const a = T[t], b = T[t + 1], c = T[t + 2], k = (IZ[a] > 0) + (IZ[b] > 0) + (IZ[c] > 0); if (k === 3) { if (mir) tri(a, c, b, m); else tri(a, b, c, m); } else if (k) cut(a, mir ? c : b, mir ? b : c, m, near); } }
  }
  // A triangle that reaches behind the lens is cut there first; the new corners go at the end of the list.
  const ALL = [EX, EY, LR, LG, LB, NX, NY, TU, TV];
  function cut(a, b, c, m, NEAR9 = NEAR) {
    const I = [a, b, c], out = []; let n = NV - 4;
    for (let i = 0; i < 3; i++) { const p = I[i], q = I[(i + 1) % 3]; if (EZ[p] > NEAR9) out.push(p); if (EZ[p] > NEAR9 !== EZ[q] > NEAR9) { const u = (NEAR9 - EZ[p]) / (EZ[q] - EZ[p]), k = n++, v = 1 / NEAR9; for (const A of ALL) A[k] = A[p] + (A[q] - A[p]) * u; IZ[k] = v; QX[k] = CX + F * EX[k] * v; QY[k] = CY - F * EY[k] * v; out.push(k); } }
    for (let i = 2; i < out.length; i++) tri(out[0], out[i - 1], out[i], m);
  }
  function tri(a, b, c, m) {
    const ax = QX[a], ay = QY[a], bx = QX[b], by = QY[b], cx = QX[c], cy = QY[c], e1x = bx - ax, e1y = by - ay, e2x = cx - ax, e2y = cy - ay, A = e1x * e2y - e2x * e1y;
    if (!m.two && A <= 0 || A === 0 || A !== A) return; if (max(ay, by, cy) < 0 || min(ay, by, cy) > H || max(ax, bx, cx) < 0 || min(ax, bx, cx) > W) return;
    // corners from top to bottom
    let p = a, q = b, r = c, t; if (QY[q] < QY[p]) { t = p; p = q; q = t; } if (QY[r] < QY[q]) { t = q; q = r; r = t; if (QY[q] < QY[p]) { t = p; p = q; q = t; } }
    const px = QX[p], py = QY[p], qx = QX[q], qy = QY[q], rx = QX[r], ry = QY[r], y0 = max(0, ceil(py - 0.5)), y1 = min(H - 1, ceil(ry - 0.5) - 1); if (y0 > y1) return;
    const s1 = (rx - px) / (ry - py), s2 = qy > py ? (qx - px) / (qy - py) : 0, s3 = ry > qy ? (rx - qx) / (ry - qy) : 0, left = (qx - px) * (ry - py) - (rx - px) * (qy - py) < 0; // the middle corner lies left of the long edge
    const iA = 1 / A, x2 = e2y * iA, x1 = -e1y * iA, w2 = -e2x * iA, w1 = e1x * iA; // across: u * x2 + v * x1, down: u * w2 + v * w1
    const z0 = IZ[a], zb = IZ[b] - z0, zc = IZ[c] - z0, dzx = zb * x2 + zc * x1, dzy = zb * w2 + zc * w1, alb = m.c, emit = m.glow, LU = LUT, ZZ = Z, CC = C, sh = m.sh;
    if (m.shade) { // a shadow: darkens what lies just there, once
      const id = stamp, D = m.shade, fl = m.flat, dx9 = fl ? fl[1] : dzx, t0 = 1 - (m.tol || 0.006), t1 = 2 - t0; for (let y = y0; y <= y1; y++) { const Yy = y + 0.5, lx = px + (Yy - py) * s1, sx = Yy < qy ? px + (Yy - py) * s2 : qx + (Yy - qy) * s3, xa = max(PL[y], ceil((left ? sx : lx) - 0.5)), xb = min(PR[y], ceil((left ? lx : sx) - 0.5)); let k = y * W + xa, iz = fl ? fl[0] + fl[1] * (xa + 0.5 - CX) + fl[2] * (Yy - CY) : z0 + dzx * (xa + 0.5 - ax) + dzy * (Yy - ay); for (let x = xa; x < xb; x++, k++, iz += dx9) { const d = iz / ZZ[k]; if (d > t0 && d < t1 && ST[k] !== id) { ST[k] = id; const v = CC[k]; CC[k] = 0xff000000 | ((v >>> 16 & 255) * D[2] | 0) << 16 | ((v >>> 8 & 255) * D[1] | 0) << 8 | (v & 255) * D[0]; } } } return;
    }
    const r0 = LR[a], g0 = LG[a], b0 = LB[a], rb = LR[b] - r0, rc = LR[c] - r0, gb = LG[b] - g0, gc = LG[c] - g0, bb = LB[b] - b0, bc = LB[c] - b0, drx = rb * x2 + rc * x1, dry = rb * w2 + rc * w1, dgx = gb * x2 + gc * x1, dgy = gb * w2 + gc * w1, dbx = bb * x2 + bc * x1, dby = bb * w2 + bc * w1, a0 = alb[0] * 1024, a1 = alb[1] * 1024, a2 = alb[2] * 1024;
    if (m.pic) { // a mirror: the picture painted for it, as it is
      const Q = m.pic, D = Q.C, tw = Q.w, th = Q.h, du0 = TU[a] * z0, dv0 = TV[a] * z0, ub = TU[b] * IZ[b] - du0, uc = TU[c] * IZ[c] - du0, vb = TV[b] * IZ[b] - dv0, vc = TV[c] * IZ[c] - dv0, dux = ub * x2 + uc * x1, duy = ub * w2 + uc * w1, dvx = vb * x2 + vc * x1, dvy = vb * w2 + vc * w1;
      for (let y = y0; y <= y1; y++) {
        const Yy = y + 0.5, lx = px + (Yy - py) * s1, sx = Yy < qy ? px + (Yy - py) * s2 : qx + (Yy - qy) * s3, xa = max(PL[y], ceil((left ? sx : lx) - 0.5)), xb = min(PR[y], ceil((left ? lx : sx) - 0.5)), ox = xa + 0.5 - ax, oy = Yy - ay; let k = y * W + xa, iz = z0 + dzx * ox + dzy * oy, u = du0 + dux * ox + duy * oy, v = dv0 + dvx * ox + dvy * oy;
        for (let x = xa; x < xb; x++, k++, iz += dzx, u += dux, v += dvx) if (iz > ZZ[k]) {
          ZZ[k] = iz; const z = 1 / iz; let fu = u * z * tw - 0.5, fv = v * z * th - 0.5; fu = fu < 0 ? 0 : fu > tw - 1.001 ? tw - 1.001 : fu; fv = fv < 0 ? 0 : fv > th - 1.001 ? th - 1.001 : fv; const iu = fu | 0, iv = fv | 0, i = iv * tw + iu, p0 = D[i], p1 = D[i + 1], p2 = D[i + tw], p3 = D[i + tw + 1];
          if (p0 === p1 && p0 === p2) { CC[k] = p0; continue; } const e = fu - iu, g = fv - iv, q3 = e * g, q1 = e - q3, q2 = g - q3, q0 = 1 - e - g + q3;
          CC[k] = 0xff000000 | ((p0 >> 16 & 255) * q0 + (p1 >> 16 & 255) * q1 + (p2 >> 16 & 255) * q2 + (p3 >> 16 & 255) * q3) << 16 | ((p0 >> 8 & 255) * q0 + (p1 >> 8 & 255) * q1 + (p2 >> 8 & 255) * q2 + (p3 >> 8 & 255) * q3) << 8 | ((p0 & 255) * q0 + (p1 & 255) * q1 + (p2 & 255) * q2 + (p3 & 255) * q3);
        }
      }
      return;
    }
    if (m.tex) {
      const m0x = NX[a], m0y = NY[a], mbx = NX[b] - m0x, mcx = NX[c] - m0x, mby = NY[b] - m0y, mcy = NY[c] - m0y, dmx = mbx * x2 + mcx * x1, dnx = mbx * w2 + mcx * w1, dmy = mby * x2 + mcy * x1, dny = mby * w2 + mcy * w1;
      const u0 = TU[a] * z0, v0 = TV[a] * z0, ub = TU[b] * IZ[b] - u0, uc = TU[c] * IZ[c] - u0, vb = TV[b] * IZ[b] - v0, vc = TV[c] * IZ[c] - v0, dux = ub * x2 + uc * x1, duy = ub * w2 + uc * w1, dvx = vb * x2 + vc * x1, dvy = vb * w2 + vc * w1;
      const lv = m.tex.lv, ratio = abs((TU[b] - TU[a]) * (TV[c] - TV[a]) - (TU[c] - TU[a]) * (TV[b] - TV[a])) * lv[0].w * lv[0].h / abs(A), L = lv[clamp(round(0.5 * Math.log2(ratio || 1) - 0.15), 0, lv.length - 1)], tw = L.w, th = L.h, mu = tw - 1, mv = th - 1, D = L.d, near = ratio < 0.55;
      for (let y = y0; y <= y1; y++) {
        const Yy = y + 0.5, lx = px + (Yy - py) * s1, sx = Yy < qy ? px + (Yy - py) * s2 : qx + (Yy - qy) * s3, xa = max(PL[y], ceil((left ? sx : lx) - 0.5)), xb = min(PR[y], ceil((left ? lx : sx) - 0.5)); if (xa >= xb) continue;
        const ox = xa + 0.5 - ax, oy = Yy - ay; let k = y * W + xa, iz = z0 + dzx * ox + dzy * oy, u = u0 + dux * ox + duy * oy, v = v0 + dvx * ox + dvy * oy, R = r0 + drx * ox + dry * oy, G = g0 + dgx * ox + dgy * oy, B = b0 + dbx * ox + dby * oy;
        for (let x = xa; x < xb; x++, k++, iz += dzx, u += dux, v += dvx, R += drx, G += dgx, B += dbx) if (iz > ZZ[k]) {
          ZZ[k] = iz; const z = 1 / iz, tu = u * z * tw, tv = v * z * th; let tr, tg, tb;
          if (near) { const fu = floor(tu - 0.5), fv = floor(tv - 0.5), du = tu - 0.5 - fu, dv = tv - 0.5 - fv, i = (fv & mv) * tw, j = ((fv + 1) & mv) * tw, x0 = fu & mu, x9 = (fu + 1) & mu, p0 = (i + x0) * 3, p1 = (i + x9) * 3, p2 = (j + x0) * 3, p3 = (j + x9) * 3, q0 = (1 - du) * (1 - dv), q1 = du * (1 - dv), q2 = (1 - du) * dv, q3 = du * dv; tr = D[p0] * q0 + D[p1] * q1 + D[p2] * q2 + D[p3] * q3; tg = D[p0 + 1] * q0 + D[p1 + 1] * q1 + D[p2 + 1] * q2 + D[p3 + 1] * q3; tb = D[p0 + 2] * q0 + D[p1 + 2] * q1 + D[p2 + 2] * q2 + D[p3 + 2] * q3; }
          else { const i = ((floor(tv) & mv) * tw + (floor(tu) & mu)) * 3; tr = D[i]; tg = D[i + 1]; tb = D[i + 2]; }
          let rr = (R + emit) * tr * a0 + h0z, gg = (G + emit) * tg * a1 + h1z, b2 = (B + emit) * tb * a2 + h2z; if (sh) { const X0 = x + 0.5 - ax, Y0 = Yy - ay, ny = m0y + dmy * X0 + dny * Y0, nx = m0x + dmx * X0 + dnx * Y0, e = sh[((ny < 0 ? 0 : ny > 63 ? 63 : ny | 0) << 6) + (nx < 0 ? 0 : nx > 63 ? 63 : nx | 0)]; rr += R * m.sc[0] * 1024 * e; gg += G * m.sc[1] * 1024 * e; b2 += B * m.sc[2] * 1024 * e; } CC[k] = 0xff000000 | LU[b2 > 4095 ? 4095 : b2 < 0 ? 0 : b2 | 0] << 16 | LU[gg > 4095 ? 4095 : gg < 0 ? 0 : gg | 0] << 8 | LU[rr > 4095 ? 4095 : rr < 0 ? 0 : rr | 0];
        }
      }
      return;
    }
    const m0 = a0 * emit + h0z, m1 = a1 * emit + h1z, m2 = a2 * emit + h2z, sc = m.sc, s0 = sh ? sc[0] * 1024 : 0, sg = sh ? sc[1] * 1024 : 0, sb = sh ? sc[2] * 1024 : 0;
    const n0 = NX[a], h0 = NY[a], nb = NX[b] - n0, nc = NX[c] - n0, hb = NY[b] - h0, hc = NY[c] - h0, dnx = nb * x2 + nc * x1, dny = nb * w2 + nc * w1, dhx = hb * x2 + hc * x1, dhy = hb * w2 + hc * w1;
    for (let y = y0; y <= y1; y++) {
      const Yy = y + 0.5, lx = px + (Yy - py) * s1, sx = Yy < qy ? px + (Yy - py) * s2 : qx + (Yy - qy) * s3, xa = max(PL[y], ceil((left ? sx : lx) - 0.5)), xb = min(PR[y], ceil((left ? lx : sx) - 0.5)); if (xa >= xb) continue;
      const ox = xa + 0.5 - ax, oy = Yy - ay; let k = y * W + xa, iz = z0 + dzx * ox + dzy * oy, R = r0 + drx * ox + dry * oy, G = g0 + dgx * ox + dgy * oy, B = b0 + dbx * ox + dby * oy, nx = n0 + dnx * ox + dny * oy, ny = h0 + dhx * ox + dhy * oy;
      for (let x = xa; x < xb; x++, k++, iz += dzx, R += drx, G += dgx, B += dbx, nx += dnx, ny += dhx) if (iz > ZZ[k]) {
        ZZ[k] = iz; let rr = R * a0 + m0, gg = G * a1 + m1, b2 = B * a2 + m2; if (sh) { const e = sh[((ny < 0 ? 0 : ny > 63 ? 63 : ny | 0) << 6) + (nx < 0 ? 0 : nx > 63 ? 63 : nx | 0)]; rr += R * s0 * e; gg += G * sg * e; b2 += B * sb * e; }
        CC[k] = 0xff000000 | LU[b2 > 4095 ? 4095 : b2 < 0 ? 0 : b2 | 0] << 16 | LU[gg > 4095 ? 4095 : gg < 0 ? 0 : gg | 0] << 8 | LU[rr > 4095 ? 4095 : rr < 0 ? 0 : rr | 0];
      }
    }
  }
  // The shadow of a model on a flat surface (a point p of it and where it faces, n), thrown by a lamp at l.
  const SHADES = new Map(), soot = [0.5, 0.48, 0.55], newShadow = () => { stamp = (stamp + 1) & 65535 || 1; };
  const SNEAR = 2.5; // a shadow's corner nearer than this is cut off; nothing on the ground is that near the lens
  function shade(M, place, l, p, n, k = soot) {
    const { o = O3, R = ONE, s = 1 } = place, kk = typeof s === 'number' ? [s, s, s] : s, hl = dot(sub(l, p), n) - 0.02, cp = cam.pos, cr = cam.r, cu = cam.u, cw = cam.w; let m = SHADES.get(k); if (!m) SHADES.set(k, m = { shade: k, two: true, c: k, glow: 0 }); const hp = dot(sub(p, cp), n) - dot(p, n); m.flat = abs(hp) > 1e-6 ? [dot(n, cw) / hp, dot(n, cr) / F / hp, -dot(n, cu) / F / hp] : null; // how deep the lit plane lies under each dot, exactly
    for (let i = 0; i < M.n; i++) { const j = i * 3, x = M.V[j] * kk[0], y = M.V[j + 1] * kk[1], z = M.V[j + 2] * kk[2], wx = R[0] * x + R[1] * y + R[2] * z + o[0], wy = R[3] * x + R[4] * y + R[5] * z + o[1], wz = R[6] * x + R[7] * y + R[8] * z + o[2], h = (wx - p[0]) * n[0] + (wy - p[1]) * n[1] + (wz - p[2]) * n[2] - 0.02, u = hl / (hl - clamp(h, 0, hl * 0.92)), ex = l[0] + (wx - l[0]) * u - cp[0], ey = l[1] + (wy - l[1]) * u - cp[1], ez = l[2] + (wz - l[2]) * u - cp[2], vz = ex * cw[0] + ey * cw[1] + ez * cw[2]; const vx = ex * cr[0] + ey * cr[1] + ez * cr[2], vy = ex * cu[0] + ey * cu[1] + ez * cu[2]; EX[i] = vx; EY[i] = vy; EZ[i] = vz; if (vz < SNEAR) { IZ[i] = 0; continue; } IZ[i] = 1 / vz; QX[i] = CX + F * vx / vz; QY[i] = CY - F * vy / vz; }
    for (let t = 0; t < M.t; t += 3) { const a = M.T[t], b = M.T[t + 1], c = M.T[t + 2]; const k9 = (IZ[a] > 0) + (IZ[b] > 0) + (IZ[c] > 0); if (k9 === 3) tri(a, b, c, m); else if (k9) cut(a, b, c, m, SNEAR); }
  }

  // ---- Hands. Fingers along z, the back of the hand up (y), the thumb on the +x side: side 1 is a left hand, -1 a right one. ----
  // A grip is twelve numbers: how far each finger bends at its root and its middle (index, middle, ring, little), spread, how far
  // the thumb comes round, how far it bends, and how far the wrist is cocked.
  const G0 = (i, m, r, l, sp = 0.1, op = 0.2, tb = 0.2) => [...i, ...m, ...r, ...l, sp, op, tb], same = (a, b, sp, op, tb) => G0([a, b], [a, b * 1.03], [a * 1.03, b * 1.05], [a * 1.05, b * 1.05], sp, op, tb);
  const GRIP = {
    flat: same(0.06, 0.08, 0.16, 0.05, 0.1), rest: G0([0.3, 0.4], [0.42, 0.5], [0.5, 0.55], [0.55, 0.6], 0.14, 0.35, 0.3), wide: same(-0.12, 0.12, 0.5, -0.1, 0.05), claw: same(0.3, 0.9, 0.42, 0.3, 0.5),
    fist: same(1.42, 1.72, 0, 1.05, 0.85), point: G0([0.02, 0.06], [1.35, 1.6], [1.4, 1.65], [1.4, 1.65], 0, 1, 0.8), two: G0([0.02, 0.06], [0.02, 0.06], [1.4, 1.65], [1.4, 1.65], 0.02, 1, 0.75),
    pole: same(1.18, 1.35, 0.02, 1, 0.62), bar: same(1.0, 1.05, 0.03, 1, 0.5), jar: same(0.72, 0.72, 0.16, 0.95, 0.35), pinch: G0([0.78, 0.72], [0.95, 0.9], [1.02, 1.0], [1.05, 1.05], 0.06, 0.94, 0.34), card: G0([0.62, 0.5], [0.7, 0.55], [0.78, 0.62], [0.9, 0.75], 0.05, 0.82, 0.12),
    plate: G0([1.02, 0.45], [1.05, 0.5], [1.08, 0.55], [1.12, 0.6], 0.05, 0.95, 0.1)
  };
  const blend = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
  const FING = [[0.31, 0.84, 0.128], [0.105, 0.95, 0.132], [-0.105, 0.87, 0.126], [-0.3, 0.68, 0.11]];
  // Where the joints of a finger are, and how it points there; the thumb's the same way.
  function finger(k, g) {
    const [x0, len, r] = FING[k], phi = g[8] * [1, 0.25, -0.5, -1.25][k] + [0.05, 0, -0.04, -0.09][k], a1 = g[k * 2], a2 = g[k * 2 + 1], A = [a1, a1 + a2, a1 + a2 * 1.72], L = [0.46, 0.3, 0.24].map(v => v * len), P = [[x0, 0.02, 0.9 - 0.06 * abs(k - 1.2)]], D = A.map(a => [sin(phi) * cos(a), -sin(a), cos(phi) * cos(a)]), N = A.map(a => [sin(phi) * sin(a), cos(a), cos(phi) * sin(a)]);
    D.forEach((d, i) => P.push(add(P[i], d, L[i]))); return { P, D, N, S: [cos(phi), 0, -sin(phi)], r };
  }
  function thumb(g) {
    const op = g[9], be = g[10], d0 = norm(mid([0.74, -0.12, 0.66], [0.3, -0.72, 0.62], op)), to = norm(mid([-0.1, -0.2, 0.97], [-0.55, -0.12, 0.8], op)), q = norm(sub(to, d0.map(v => v * dot(to, d0)))), D = [0, be, be * 2].map(a => add(d0.map(v => v * cos(a)), q, sin(a))), N = [0, be, be * 2].map(a => add(d0.map(v => v * sin(a)), q, -cos(a))), P = [[0.24, -0.08, 0.2]], L = [0.46, 0.34, 0.28];
    D.forEach((d, i) => P.push(add(P[i], d, L[i]))); return { P, D, N, S: cross(N[0], D[0]), r: 0.148 };
  }
  const tipOf = (k, g) => { const f = k < 0 ? thumb(g) : finger(k, g); return add(f.P[3], f.N[2], -f.r * 0.5); };
  const pinchAt = g => mid(tipOf(0, g), tipOf(-1, g), 0.5);
  function digit(M, f, n, base) {
    const { P, D, N, S, r } = f, R = [], ring = (c, d, nn, q, k = 1) => R.push({ c, a: S.map(v => v * q), b: nn.map(v => v * q * k) }), mean = (i, j) => norm(add(N[i], N[j]));
    const r1 = r * 0.95, r2 = r * 0.88, r3 = r * 0.8; ring(add(P[0], D[0], -0.12), D[0], N[0], r * base); ring(add(P[0], D[0], 0.1), D[0], N[0], r * 1.04);
    if (!LITE) ring(add(P[1], D[0], -0.09), D[0], N[0], r1); ring(add(P[1], mean(0, 1), 0.012), D[0], mean(0, 1), r1 * 1.05); if (!LITE) ring(add(P[1], D[1], 0.09), D[1], N[1], r1 * 0.96);
    if (!LITE) ring(add(P[2], D[1], -0.07), D[1], N[1], r2); ring(add(P[2], mean(1, 2), 0.008), D[1], mean(1, 2), r2 * 1.03); ring(add(P[2], D[2], 0.09), D[2], N[2], r2 * 0.97);
    ring(add(P[3], D[2], -r3 * 0.9), D[2], N[2], r3); ring(add(P[3], D[2], -r3 * 0.3), D[2], N[2], r3 * 0.76); ring(P[3], D[2], N[2], r3 * 0.12); M.skin(R, n, { shut: [0, 1] });
  }
  const PALM = [[0, -0.1, 0.27, 0.2, 0], [0, 0.1, 0.32, 0.235, 0.01], [0.02, 0.34, 0.415, 0.26, 0.005], [0.01, 0.62, 0.455, 0.235, 0.01], [0, 0.86, 0.45, 0.185, 0.015], [0, 0.97, 0.41, 0.13, 0.01], [0, 1.02, 0.3, 0.06, 0.005]];
  // An upper arm in one piece, rounded off inside the shoulder and round the elbow, where the sleeve takes over with the same width.
  function limb(M, a, b, r0, r1, r2, n) { const d = norm(sub(b, a)), cap = [1.3, 0.9, 0.45], cup = cap.slice().reverse(); M.tube([...cap.map(q => add(a, d, -r0 * sin(q))), a, mid(a, b, 0.5), b, ...cup.map(q => add(b, d, r2 * sin(q)))], [...cap.map(q => r0 * cos(q)), r0, r1, r2, ...cup.map(q => r2 * cos(q))], n); }
  function bendy(a, b, l1, l2, hint) { const d = sub(b, a), D = clamp(hypot(...d), 0.01, l1 + l2 - 0.02), t = norm(d), x = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = sqrt(max(0, l1 * l1 - x * x)), n = norm(sub(hint, t.map(v => v * dot(hint, t)))); return [add(add(a, t, x), n, h), add(a, t, D)]; }
  // Everything a hand needs to know about itself: p where the wrist is (or hold: a spot of the hand that is there), f where its fingers
  // point, d where its palm faces, side (1 left, -1 right), s how big.
  function handAt({ p, f, d, side = 1, s = 1.25, hold = null, g = GRIP.rest, R: R9, ...more }) { const R = R9 || frame(f, d.map(v => -v)), at = q => app(R, [q[0] * side * s, q[1] * s, q[2] * s]), o = hold ? sub(p, at(hold)) : p; return { ...more, o, R, side, s, g, w: q => add(o, at(q)) }; }
  // A hand that holds something flat at a place p: n is the way the thing faces (toward the forefinger), along where the fingers point.
  function pinching(p, n, along, side, more) {
    const g = GRIP.pinch, m = v => [v[0] * side, v[1], v[2]], a = norm(m(sub(tipOf(0, g), tipOf(-1, g)))), square = (x, y) => { const Y = norm(sub(y, x.map(v => v * dot(x, y)))), Q = cross(x, Y); return [x[0], Y[0], Q[0], x[1], Y[1], Q[1], x[2], Y[2], Q[2]]; }, L = square(a, [0, -0.25, 1]), Wd = square(norm(n), along), R = mul(Wd, [L[0], L[3], L[6], L[1], L[4], L[7], L[2], L[5], L[8]]);
    return { p, hold: pinchAt(g), R, f: app(R, [0, 0, 1]), d: app(R, [0, -1, 0]), g, side, ...more };
  }

  // A patch of a curved surface from a function of two numbers; out says which way is outside.
  function surf(M, f, u0, u1, nu, v0, v1, nv, out = null) {
    const i0 = M.n, e = 1e-3; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = lerp(u0, u1, i / nu), v = lerp(v0, v1, j / nv), p = f(u, v), a = sub(f(u + e, v), f(u - e, v)), b = sub(f(u, v + e), f(u, v - e)); let n = norm(cross(a, b)); if (out && dot(n, sub(p, out)) < 0) n = n.map(x => -x); M.v(...p, ...n, i / nu, j / nv); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const k = i0 + j * (nu + 1) + i; M.q(k, k + 1, k + nu + 2, k + nu + 1); } return M;
  }
  // A smooth line through [z, value] pairs.
  const along = ps => { const r = route(ps.map(([z, v]) => [z, [v]])); return z => r(z)[0]; };
  const sharp = (v, e) => sign(v) * pow(abs(v), e);
  // ---- The bay's own robot, told to this painter: every bone a model of its own, in the robot's drawing units. ----
  const R_ = { frame: metal('#c2c7c9', 1), steel: metal('#8a939a', 1), dark: satin('#2c3135', 1), red: gloss('#c8312e', 0.8), cobalt: gloss('#2846b8', 0.8), ivory: gloss('#e6dcc0', 0.6), gold: metal('#e8b33a', 1), white: gloss('#e4e7ea', 0.6), green: lit('#4fe07a', 1), lens: lit('#ffa53a', 1), seam: mat('#15181b') };
  // A model of the kit's (V, F) as one of this painter's: flat faces, in groups by material.
  function told(Q) { const by = new Map(); for (const f of Q.F) { const k = typeof f.m === 'string' ? f.m : 'steel'; (by.get(k) || by.set(k, []).get(k)).push(f); } return mesh(M => { for (const [k, F] of by) { M.use(R_[k] || R_.steel); for (const f of F) M.flat(f.v.map(i => Q.V[i]).reverse()); } }); }
  const RIG = lazy(() => model.robotRig(33)), BONES = lazy(() => Object.fromEntries(Object.entries(RIG().bones).map(([k, b]) => [k, told(b)]))), SHELL = lazy(() => told(model.robotRig([17]).bones.head));
  // What the bay leaves open is filled in here, so nobody sees through the driver: a core for the chest, bellows for the waist, a neck.
  // All in the robot's own units (front at -z), each from its bone's hinge.
  const CORE = made(M => { const n = some(18, 0.7); M.use(R_.dark); M.skin([[52, 34, 10], [64, 44, 13], [110, 52, 15], [150, 50, 14], [166, 36, 12], [170, 18, 9]].map(([y, a, b]) => ({ c: [0, y, 5], a: [0, 0, b], b: [a, 0, 0] })), n, { sq: 0.6, shut: [1, 1] }); M.use(R_.steel); for (const s of [1, -1]) { M.lathe([[20, 0], [22, 4], [22, 16], [17, 20], [0.1, 20]], n, [s * 50, 145, 0], [s, 0, 0], { shut: [1, 0] }); M.box(s > 0 ? 24 : -44, 92, 15, s > 0 ? 44 : -24, 150, 28); } M.use(R_.red); M.box(-12, 76, 15, 12, 156, 30); });
  const BELLOW = made(M => { const n = some(18, 0.7); M.skin(list(13, i => { const r = i % 2 ? 27 : 31; return { c: [0, i * 5.2 - 4, 2], a: [0, 0, r * 0.72], b: [r, 0, 0], m: i % 4 > 1 ? R_.steel : R_.dark }; }), n, { shut: [1, 1] }); });
  const PELVIS = made(M => { M.use(R_.dark); M.skin([[-4, 24, 14], [-2, 44, 18], [0, 50, 19], [6, 40, 17], [10, 26, 14]].map(([y, a, b]) => ({ c: [0, y, 2], a: [0, 0, b], b: [a, 0, 0] })), some(18, 0.7), { sq: 0.6, shut: [1, 1] }); });
  const NECK = made(M => M.skin(list(9, i => { const r = i % 2 ? 11 : 13.5; return { c: [0, i * 4.4 - 16, 3], a: [0, 0, r], b: [r, 0, 0], m: i % 2 ? R_.dark : R_.steel }; }), some(14, 0.8), { shut: [1, 1] }));
  const BALL = made(M => { M.use(R_.dark); M.ball(O3, 1, some(14, 0.7)); });
  const CAPB = made(M => { M.use(R_.steel); M.ball(O3, 1, some(16, 0.7)); });
  // The head: a skull of steel bars round a dark face, with a visor and a plate in front.
  // Below the visor: a plate with an edge down the middle and three slots on each side.
  const faceplate = M => { const P = (u, v) => { const y = lerp(1, 17.5, v) + 3.4 * abs(u) ** 1.3 * v, k = 1 - 0.16 * (1 - v), e = 3.2 * (1 - min(1, abs(u) * 2.2)); return [25.6 * k * sharp(sin(u * 1.1), 0.7), y, -(21.6 * sharp(cos(u * 1.1), 0.7) + e) * k]; }; M.use(R_.steel); surf(M, P, -1, 1, some(18, 0.7), 0, 1, 3, [0, 10, 0]); M.use(R_.dark); for (const s of [1, -1]) for (const v of [0.3, 0.5, 0.7]) M.tube([0.24, 0.36, 0.5].map(u => { const p = P(s * u, v); return [p[0] * 1.01, p[1], p[2] * 1.012]; }), 0.85, 5); };
  const SKULL = made(M => { const n = some(20, 0.7); M.use(R_.dark); M.skin([[-4, 11, 10, 2], [0, 17, 15, 1], [10, 22, 18, 0], [24, 25, 19, 0], [38, 23, 18, 1], [46, 17, 14, 2], [49, 8, 7, 2]].map(([y, a, b, z]) => ({ c: [0, y, z], a: [0, 0, b], b: [a, 0, 0] })), n, { sq: 0.62, shut: [1, 1] });
    M.use(R_.frame); for (const s of [1, -1]) { M.box(s > 0 ? 21 : -26, 6, -6, s > 0 ? 26 : -21, 40, 7); M.lathe([[7.5, 0], [7.5, 4], [5, 6], [0.1, 6]], 14, [s * 25, 24, 1], [s, 0, 0], { shut: [0, 0] }); } M.box(-20, 41, -14.5, 20, 46, -9); M.box(-4, 46, -12, 4, 51.5, 12); M.skin([[-3.5, 12, 7], [1, 16, 8.5], [6.5, 17, 9]].map(([y, a, b]) => ({ c: [0, y, -8], a: [0, 0, b], b: [a, 0, 0] })), n, { sq: 0.55, shut: [1, 1] });
    faceplate(M); });
  const M_EYE = mat('#fff6d8', { glow: 0.72, sh: SHEEN.gloss, sc: [0.5, 0.5, 0.5] }), M_BULB = mat('#1b2030', { sh: SHEEN.gloss, sc: [1.2, 1.2, 1.2] }), M_GLINT = lit('#ffffff', 3); // the balloons' eyes
  // The visor: one band of steady light round the front of the face, lower in the middle than at the sides. It never changes; what the
  // robot feels is in the tilt of its head, its shoulders, its free arm and its legs.
  const ROUND = (u, y, a, b) => { const t = u * 1.16; return [a * sharp(sin(t), 0.62), y, -b * sharp(cos(t), 0.62)]; }, M_VISOR = mat('#62e6bd', { glow: 0.62, sh: SHEEN.gloss, sc: [0.9, 0.9, 0.9] }), M_VCORE = lit('#c8fff0', 1.25);
  const VISOR = made(M => { const lo = u => 17 + 4 * abs(u) ** 1.3, hi = u => 31.5 + 3.5 * abs(u) ** 1.2, n = some(22, 0.7); M.use(M_VISOR); surf(M, (u, v) => ROUND(u, lerp(lo(u), hi(u), v), 27.4, 23.6), 1, -1, n, 0, 1, 2, [0, 22, 0]); M.use(M_VCORE); surf(M, (u, v) => ROUND(u, lerp(lo(u), hi(u), 0.52 + 0.2 * v), 27.8, 24), 0.86, -0.86, n, 0, 1, 1, [0, 22, 0]);
    M.use(R_.frame); for (const [f, r] of [[lo, 1.3], [hi, 1.9]]) M.tube(list(n + 1, i => { const u = i / n * 2 - 1; return ROUND(u, f(u), 27.3, 23.7); }), r, 6); });
  // ---- Posing. Everything a body needs, in the frame it sits in (the car's: x right, y up, z ahead). k is 0 for its left side, 1 for its right. ----
  const RS = 0.1, HS = 0.125, ARM = [9.34, 7.9], LEG = [11.8, 9.6], NOPOSE = {};
  const within = (pl, o, R = ONE, s = 1) => ({ o: add(pl.o, app(pl.R, o)), R: mul(pl.R, R), s }), HOME = { o: O3, R: ONE };
  // A limb's frame: its bone hangs from a along d, its front (the model's -z) toward face.
  const limbR = (d, face) => { const Y = d.map(v => -v), X = norm(cross(Y, face.map(v => -v))), q = cross(X, Y); return [X[0], Y[0], q[0], X[1], Y[1], q[1], X[2], Y[2], q[2]]; };
  const STAND = { hip: [1.5, 3.1, -1.4], lean: 0, twist: 0, roll: 0, rise: 0, shrug: [0, 0], head: [0, 0, 0], knee: null, foot: null };
  // Part 34: two gold bands on each boot, made to the size of the boot they close round.
  const M_GOLD = metal('#ffc23a', 1.5, { glow: 0.1 }), BANDH = [[46 - 123, 9, 'shin'], [12 - 29, 10, 'foot']];
  const BANDS = lazy(() => { const out = {}; for (const N of ['L', 'R']) for (const [y, h, b] of BANDH) { const V = BONES()[b + N], e = [1e9, -1e9, 1e9, -1e9]; for (let i = 0; i < V.n; i++) if (abs(V.V[i * 3 + 1] - y) < 13) { e[0] = min(e[0], V.V[i * 3]); e[1] = max(e[1], V.V[i * 3]); e[2] = min(e[2], V.V[i * 3 + 2]); e[3] = max(e[3], V.V[i * 3 + 2]); } const c = [(e[0] + e[1]) / 2, y, (e[2] + e[3]) / 2], a = (e[1] - e[0]) / 2 + 5, d = (e[3] - e[2]) / 2 + 5; out[b + N] = mesh(M => { M.use(M_GOLD); M.skin([[-h, a - 2, d - 2], [-h * 0.8, a + 1, d + 1], [h * 0.8, a + 1, d + 1], [h, a - 2, d - 2]].map(([dy, p, q]) => ({ c: [c[0], c[1] + dy, c[2]], a: [0, 0, q], b: [p, 0, 0] })), 24, { sq: 0.42, shut: [1, 1] }); }); } return out; });
  const robotHandM = new Mesh(2400, 4200);
  function drawRobotHand(h, pl, o = {}) {
    const M = robotHandM.clear(), { g, side, s } = h, n = some(10, 0.75); M.use(R_.steel); M.skin(PALM.map(([x, z, a, b, y]) => ({ c: [x, y, z], a: [a * 1.02, 0, 0], b: [0, b * 1.05, 0] })), some(16, 0.75), { sq: 0.55, shut: [1, 1] });
    const t = thumb(g); M.use(R_.dark); M.ball(add(mid(t.P[0], t.P[1], 0.3), [-0.05, 0.03, 0.06]), 0.21, n, [1, 0.92, 1.3]); M.use(R_.cobalt); M.skin([[0.16, 0.3, 0.2], [0.24, 0.35, 0.27], [0.8, 0.39, 0.25], [0.88, 0.33, 0.18]].map(([z, a, b]) => ({ c: [0, 0.06, z], a: [a, 0, 0], b: [0, b, 0] })), some(14, 0.7), { sq: 0.5, shut: [1, 1] });
    // a finger: three blocks of armour with dark joints that reach into both
    for (let k = -1; k < 4; k++) { const f = k < 0 ? t : finger(k, g), r = f.r * 1.04; for (let i = 0; i < 3; i++) { const a = f.P[i], b = f.P[i + 1], d = f.D[i], N = f.N[i], q = r * [1, 0.93, 0.85][i]; M.use(R_.dark); M.ball(a, q * 0.97, n); M.use(i === 2 ? R_.steel : R_.frame); const ring = (p, w, m) => ({ c: p, a: f.S.map(v => v * w), b: N.map(v => v * w), m }); M.skin([ring(add(a, d, q * 0.18), q * 0.84), ring(add(a, d, q * 0.42), q * 1.04), ring(add(b, d, -q * (i < 2 ? 0.5 : 0.55)), q * 0.98), ring(add(b, d, i < 2 ? -q * 0.22 : -q * 0.05), q * (i < 2 ? 0.8 : 0.5))], n, { sq: 0.68, shut: [1, 1] }); } }
    const p = within(pl, h.o, h.R, [side * s, s, s]); put(M, { ...p, ...o }); if (o.shadow) o.shadow(M, p); return h;
  }
  // Draws the driver. hands: [left, right], each what handAt() takes, in the car's frame. Gives back where things are, for whatever it holds.
  function driver(pl, P = NOPOSE, o = {}) {
    const q = { ...STAND, ...P }, B = BONES(), R0 = spin(1, PI), out = { hands: [] }, Rt = mul(spin(1, q.twist), mul(spin(0, q.lean), spin(2, q.roll))), C = add(q.hip, [0, 1.1, 0]), up = v => add(C, app(Rt, v)), each = (M, oo, R, s) => { const p = within(pl, oo, R, s); put(M, { ...p, dim: o.dim ?? 1 }); o.shadow?.(M, p); };
    const TR = mul(Rt, R0), br = 1 + q.rise * 0.03; each(PELVIS(), q.hip, mul(spin(1, q.twist * 0.3), R0), RS); each(BELLOW(), C, TR, RS); each(B.chest, C, TR, [RS, RS, RS * 1.3 * br]); each(CORE(), C, TR, [RS, RS, RS * 1.3 * br]);
    // legs
    for (const k of [0, 1]) { const s = k ? 1 : -1, top = add(q.hip, [3.4 * s, 0, 0.2]), kn = add(q.knee?.[k] || [k ? 10.6 : -9.9, 13.5, 2.7], [0, q.rise * 0.1, 0]), en = q.foot?.[k] || [1.5 + 4 * s, 5.4, 6.2]; out[k ? 'kneeR' : 'kneeL'] = kn; if (o.legs === false) continue;
      const N = k ? 'R' : 'L', v1 = sub(kn, top), v2 = sub(en, kn), d1 = norm(v1), d2 = norm(v2), face = norm(add(add(d1, d2, -1), [0.3 * s, 0, 0])); each(BALL(), top, ONE, 1.5); core(pl, top, kn, en, 1.3, null, { dim: o.dim ?? 1 }); each(B['leg' + N], top, limbR(d1, face), [RS * 0.9, hypot(...v1) / 118, RS * 1.05]); each(CAPB(), kn, ONE, 1.75); each(B['shin' + N], kn, limbR(d2, face), [RS * 0.84, hypot(...v2) / 96, RS * 0.84]); each(BALL(), en, ONE, 1.1); const tr = mul(spin(1, 0.12 * s), mul(spin(0, q.toe?.[k] || 0), R0)); each(B['foot' + N], en, tr, RS * 0.9); if (q.gold) { each(BANDS()['shin' + N], kn, limbR(d2, face), [RS * 0.84, hypot(...v2) / 96, RS * 0.84]); each(BANDS()['foot' + N], en, tr, RS * 0.9); } out[k ? 'footR' : 'footL'] = en; }
    // arms: shoulder, elbow, wrist; each bone reaches into the next one's ball
    for (const k of [0, 1]) { const s = k ? 1 : -1, N = k ? 'R' : 'L', sh = up([7.2 * s, 14.5 + q.shrug[k] + q.rise * 0.25, 0.1]), h0 = q.hands?.[k] || { p: add(sh, [2 * s, -15.5, 1]), f: [0, -1, 0.1], d: [-s, 0, 0] }, h = handAt({ side: k ? -1 : 1, s: 2.5, ...h0 }), [el, end] = bendy(sh, add(h.o, norm(h0.f), -0.35), ...ARM, h0.elbow || [s, -0.35, 0.1]); root.__arm?.push([clock, k, hypot(...sub(end, add(h.o, norm(h0.f), -0.35)))]);
      const d1 = norm(sub(el, sh)), d2 = norm(sub(end, el)), face = h0.face || norm(add([0.25 * s, 0.2, 1], d1, 0.2)), tilt = spin(2, 0.172 * s); each(BALL(), sh, ONE, 1.6); core(pl, sh, el, end, 1.02, R_.ivory, { dim: o.dim ?? 1 }); each(B['arm' + N], sh, mul(limbR(d1, face), tilt), [RS * 1.05, RS, RS * 1.15]); each(CAPB(), el, ONE, 1.5); each(B['fore' + N], el, limbR(d2, h0.face2 || face), [RS * 0.86, RS * 1.14, RS * 0.98]); each(BALL(), end, ONE, 0.85);
      const hh = { ...h, o: add(end, norm(h0.f), 0.35) }; if (o.hands !== false) drawRobotHand(hh, pl, { dim: o.dim ?? 1, shadow: o.shadow }); hh.w = v => add(hh.o, app(hh.R, [v[0] * hh.side * hh.s, v[1] * hh.s, v[2] * hh.s])); out.hands.push(hh); out[k ? 'elbowR' : 'elbowL'] = el; out[k ? 'shR' : 'shL'] = sh; }
    // neck and head
    const nk = up([0, 18.1 + q.rise * 0.25, 0]), HR = mul(Rt, mul(spin(1, q.head[0]), mul(spin(0, q.head[1]), spin(2, q.head[2])))), H0 = mul(HR, R0), ho = add(nk, app(HR, [0, 0.25, 0.2])), hat = v => add(ho, app(H0, v), HS); each(NECK(), nk, mul(mul(Rt, spin(1, q.head[0] * 0.5)), R0), RS); each(SKULL(), ho, H0, HS); helmet(pl, { o: ho, R: H0, s: HS }, 0, { dim: o.dim ?? 1 });
    each(VISOR(), ho, H0, HS);
    out.head = { o: ho, R: H0, s: HS, hat }; out.neck = nk; out.Rt = Rt; out.up = up; return out;
  }
  // What joins a limb: one unbroken cable-clad core from inside the body, round the joint and into the next part, with a sleeve on the upper half.
  const coreM = new Mesh(400, 800);
  function core(pl, a, j, b, r, sleeve, o = {}) {
    const M = coreM.clear(), n = some(12, 0.75), d1 = norm(sub(j, a)), d2 = norm(sub(b, j)), L = hypot(...sub(j, a)); M.use(R_.dark); M.tube([a, mid(a, j, 0.5), add(j, d1, -r * 0.9), add(j, norm(sub(d1, d2)), r * 0.25), add(j, d2, r * 0.9), mid(j, b, 0.5), b], [r, r, r * 1.02, r * 1.08, r, r * 0.92, r * 0.85], n);
    if (sleeve) { const k = u => add(a, d1, L * u), X = norm(cross(abs(d1[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0], d1)), Y = cross(d1, X), ring = (u, q, m) => ({ c: k(u), a: X.map(v => v * q), b: Y.map(v => v * q), m }); M.skin([ring(0.12, r * 1.05, sleeve), ring(0.17, r * 1.42, sleeve), ring(0.44, r * 1.55, R_.steel), ring(0.47, r * 1.55, R_.steel), ring(0.5, r * 1.5, sleeve), ring(0.76, r * 1.34, sleeve), ring(0.8, r * 1.02, sleeve)], n, { sq: 0.78, shut: [1, 1] }); }
    put(M, { ...pl, ...o });
  }

  // ---- The helmet: the log's seventeenth part, in the head's own units. Two cheek guards stand open until it is on, and then they close. ----
  const H_ = { shell: metal('#d3dae0', 1.15, { two: true }), rim: metal('#8d979f', 1), dark: satin('#23272c', 1), red: gloss('#c8312e', 0.9), glint: lit('#ffffff', 1.3) };
  const HELMET = made(M => { const n = some(28, 0.75), A = 112 / 180 * PI, back = (y, a, b, z) => ({ c: [0, y, z], a: [0, 0, b], b: [a, 0, 0] }); M.use(H_.shell);
    M.skin([back(-3, 25, 20, 4), back(8, 30.5, 25, 3), back(24, 33, 27, 2), back(38, 32.5, 26.5, 1)], n, { sq: 0.72, arc: 2 * A, a0: -A }); M.skin([back(37, 32.6, 27.5, 0), back(44, 31, 26.5, 0), back(53, 25.5, 21.5, 0.5), back(59, 16, 13.5, 1), back(61.5, 2, 2, 1)], n, { sq: 0.72, shut: [0, 1] });
    M.use(H_.rim); M.tube(list(21, i => { const a = lerp(0.62, 1.38, i / 20) * PI; return [32.8 * sharp(sin(a), 0.72), 38, 27.9 * sharp(cos(a), 0.72)]; }), 1.9, 7); for (const s of [1, -1]) M.tube([[-3, 24.5, 20], [8, 30, 25], [24, 32.4, 27], [38, 32, 26.5]].map(([y, a, b], i) => [s * a * sharp(sin(A), 0.72), y, b * sharp(cos(A), 0.72) + [4, 3, 2, 1][i]]), 1.2, 6);
    // the ridge, and the dark and white flashes the part has on its sides
    M.use(H_.red); M.skin([[-22, 47, 1.8, 2.2], [-15, 55, 3, 5], [0, 62, 3.4, 6], [14, 58, 3, 5.5], [23, 46, 2, 2.5]].map(([z, y, a, b]) => ({ c: [0, y, z], a: [a, 0, 0], b: [0, b, 0] })), 10, { shut: [1, 1] }); for (const s of [1, -1]) { M.use(H_.dark); M.skin([[6, 2, 6], [14, 5, 7], [26, 3.5, 6], [31, 0.5, 2]].map(([y, , b]) => ({ c: [s * 32.6, y, 6], a: [0, 0, b], b: [2, 0, 0] })), 10, { shut: [1, 1] }); M.use(H_.glint); M.ball([s * 34.4, 24, 3.4], 1.5, 8, [0.5, 2, 1]); M.use(H_.rim); M.lathe([[6.5, 0], [6.5, 2.6], [4.6, 4], [0.1, 4]], 16, [s * 32, 20, -8], [s, 0, 0], { shut: [0, 0] }); } });
  const CHEEK = made(M => { const f = (u, v) => { const a = lerp(0.655, 1.0, u) * PI, y = lerp(-6, 11.5 - 3.2 * sin(u * PI), v), w = lerp(25, 31, v); return [w * sharp(sin(a), 0.72) - 32, y - 20, (lerp(23, 27, v)) * sharp(cos(a), 0.72) + 8]; }; M.use(H_.shell); surf(M, f, 0, 1, 9, 0, 1, 4, [-32, -18, 8]); M.use(H_.rim); M.tube(list(10, i => f(i / 9, 1)), 1.4, 6); M.tube(list(10, i => f(i / 9, 0)), 1.3, 6); M.tube(list(4, i => f(0, i / 3)), 1.3, 6); M.use(H_.rim); M.tube([[0.8, 0, 0], add(f(0.04, 0.6), [0.6, 0, 0.3]), f(0.1, 0.5)], [2.2, 1.7, 1.2], 7); M.use(H_.dark); for (const u of [0.45, 0.62, 0.79]) M.tube([add(f(u, 0.28), [0, 0, -0.5]), add(f(u, 0.72), [0, 0, -0.5])], 0.9, 5); });
  // p is a place for the head's units; open swings the cheek guards out.
  function helmet(pl, p, open = 0, o = {}) { const w = { ...within(pl, p.o, p.R, p.s) }; put(HELMET(), { ...w, ...o }); for (const s of [1, -1]) { const c = { o: add(w.o, app(w.R, [s * 32, 20, -8]), p.s), R: mul(w.R, spin(1, -s * open * 0.85)), s: [p.s * s, p.s, p.s] }; put(CHEEK(), { ...c, ...o }); } }

  // ---- The five balloons. Each is a handful of skins (body, head, jaw, legs) built twice, limp and full; fill() draws what is between.
  // They face +z. Their own units are the world's when they are full: the four are about a hundred long, the T. rex a hundred and ninety.
  const TAPE = tau - 1e-4, NB = some(22, 0.64), NS = some(12, 0.7);
  const skinTex = (base, belly, seam, mark) => mat('#ffffff', { sh: SHEEN.skin, sc: [0.62, 0.6, 0.64], tex: texture(256, 256, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h); mark?.(g, w, h);
    const q = g.createLinearGradient(w * 0.56, 0, w * 0.94, 0); q.addColorStop(0, rgba(belly, 0)); q.addColorStop(0.22, belly); q.addColorStop(0.78, belly); q.addColorStop(1, rgba(belly, 0)); g.fillStyle = q; g.fillRect(w * 0.56, 0, w * 0.38, h);
    // panels: each a little lighter in its middle, sewn to the next
    for (let i = 0; i < 8; i++) { const x = i * w / 8, r = g.createLinearGradient(x, 0, x + w / 8, 0); r.addColorStop(0, 'rgba(20,0,30,.34)'); r.addColorStop(0.16, 'rgba(20,0,30,0)'); r.addColorStop(0.5, 'rgba(255,255,255,.13)'); r.addColorStop(0.84, 'rgba(20,0,30,0)'); r.addColorStop(1, 'rgba(20,0,30,.34)'); g.fillStyle = r; g.fillRect(x, 0, w / 8 + 1, h); }
    g.strokeStyle = seam; g.lineWidth = 2.6; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * w / 8, 0); g.lineTo(i * w / 8, h); g.stroke(); } for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(0, i * h / 5); g.lineTo(w, i * h / 5); g.stroke(); }
  }) });
  const stripes = col => (g, w, h) => { g.fillStyle = col; for (let i = 0; i < 7; i++) { const y = (i + 0.5) * h / 7; g.beginPath(); g.moveTo(w * 0.02, y - 4); g.quadraticCurveTo(w * 0.25, y - 20, w * 0.25, y); g.quadraticCurveTo(w * 0.25, y + 20, w * 0.02, y + 6); g.moveTo(w * 0.48, y - 4); g.quadraticCurveTo(w * 0.25, y - 20, w * 0.25, y); g.quadraticCurveTo(w * 0.25, y + 20, w * 0.48, y + 6); g.fill(); } };
  const spots = col => (g, w, h) => { g.fillStyle = col; for (let i = 0; i < 26; i++) { const x = w * (0.03 + 0.46 * frac(i * 0.618)), y = h * (i + 0.5) / 26, r = 7 + 9 * noise(i * 3.7); g.beginPath(); g.ellipse(x, y, r, r * 1.25, 0, 0, tau); g.fill(); } };
  const stars5 = col => (g, w, h) => { g.fillStyle = col; for (let i = 0; i < 14; i++) { const x = w * (0.06 + 0.4 * frac(i * 0.618)), y = h * (i + 0.5) / 14, r = 13; g.beginPath(); for (let k = 0; k < 10; k++) { const a = k / 10 * tau, q = k % 2 ? r * 0.45 : r; g[k ? 'lineTo' : 'moveTo'](x + q * sin(a), y - q * cos(a)); } g.fill(); } };
  const SKINS = { S: lazy(() => skinTex('#2d6fe0', '#a9dcff', '#153a86', stripes('#1b4bb0'))), T: lazy(() => skinTex('#f0559f', '#ffd9ea', '#96245e', spots('#c92f7c'))), P: lazy(() => skinTex('#6a3fc0', '#e6c8ff', '#331a6e', stripes('#ffc13a'))), R: lazy(() => skinTex('#2fae55', '#e9f7a0', '#12602c', stripes('#0f7a3a'))), X: lazy(() => skinTex('#e5352b', '#ffe2a8', '#8a1410', stars5('#ffcb3c'))) };
  const vinyl = (c, k = 1, o) => mat(c, { sh: SHEEN.skin, sc: [0.5 * k, 0.5 * k, 0.5 * k], ...o });
  const D_ = { plate: vinyl('#ffb52e'), plate2: vinyl('#ff7a2e'), ivory: vinyl('#fff3d6', 0.8), mouth: vinyl('#8e1f34', 0.5), tongue: vinyl('#ff7d8c', 0.7), white: mat('#ffffff', { sh: SHEEN.gloss, sc: [0.5, 0.5, 0.5], glow: 0.22 }), black: mat('#16121f', { sh: SHEEN.gloss, sc: [1.4, 1.4, 1.4] }), knot: vinyl('#ffe08a', 0.8), teal: vinyl('#27d0c0'), pinkd: vinyl('#ffd23f'), claw: vinyl('#fff0c8', 0.8) };
  // A skin from rings along the middle plane: [y, z, half width, half height across the spine, material?].
  function spine(M, L, n, o = {}) {
    const c = L.map(q => [o.x || 0, q[0], q[1]]), i0 = M.n; M.skin(L.map((q, i) => { const t = norm(sub(c[min(L.length - 1, i + 1)], c[max(0, i - 1)])), b = cross(t, [1, 0, 0]); return { c: c[i], a: [q[2], 0, 0], b: b.map(v => v * q[3]), m: q[4] }; }), n, { shut: [1, 1], arc: TAPE, ...o });
    mark(M, i0, c, n + 1); return M;
  }
  const mark = (M, i0, c, m) => { M.cen ||= []; for (let i = i0; i < M.n; i++) { const r = min(c.length - 1, floor((i - i0) / m)), e = i - i0 >= c.length * m ? (i - i0 - c.length * m > m - 1 ? c.length - 1 : 0) : r; M.cen[i] = c[e]; } };
  const egg = (M, o, r, n, k) => { const i0 = M.n; M.ball(o, r, n, k); for (let i = i0; i < M.n; i++) (M.cen ||= [])[i] = o; return M; };
  const horn = (M, ps, rs, n, o) => { const i0 = M.n; M.tube(ps, rs, n, o); mark(M, i0, ps, n); return M; };
  // The limp twin of a full skin: fallen in on its own middle and full of creases.
  function airy(f) {
    const A = mesh(f), L = new Mesh(A.n + 2, A.t / 3 + 2), out = Object.assign(new Mesh(A.n + 2, A.t / 3 + 2), {}); for (const q of [L, out]) { q.n = A.n; q.t = A.t; q.T = A.T; q.U = A.U; q.G = A.G; } L.V = new Float32Array(A.n * 3); L.N = new Float32Array(A.n * 3); out.V = new Float32Array(A.n * 3); out.N = new Float32Array(A.n * 3); out.rad = A.size() * 1.15;
    for (let i = 0; i < A.n; i++) { const j = i * 3, c = A.cen?.[i] || O3, d = [A.V[j] - c[0], A.V[j + 1] - c[1], A.V[j + 2] - c[2]], h = hypot(...d), w = sin(A.V[j] * 1.1 + A.V[j + 2] * 0.55) * cos(A.V[j + 1] * 0.9 - A.V[j + 2] * 0.35), k = 0.56 + 0.2 * w; for (let q = 0; q < 3; q++) L.V[j + q] = c[q] + d[q] * k * (q === 0 ? 0.6 : 1); const m = norm([A.N[j] + 0.9 * w, A.N[j + 1] + 0.8 * cos(w * 3 + h), A.N[j + 2] + 0.7 * sin(w * 5)]); for (let q = 0; q < 3; q++) L.N[j + q] = m[q]; }
    return { A, L, out, at: -1 };
  }
  const air = f => lazy(() => airy(f));
  function fill(q, f) {
    if (f >= 0.999) return q.A; const u = round(f * 200) / 200; if (q.at === u) return q.out; q.at = u; const { A, L, out } = q; for (let i = 0; i < A.n * 3; i++) { out.V[i] = L.V[i] + (A.V[i] - L.V[i]) * u; out.N[i] = L.N[i] + (A.N[i] - L.N[i]) * u; } return out;
  }
  const leg = (L, toe, mt) => f => { f.use(mt); spineY(f, L); f.use(D_.claw); for (const s of [-1, 0, 1]) egg(f, [s * toe[0], toe[1], toe[2]], toe[3], 7, [0.9, 0.8, 1.2]); };
  // Rings going down: [y, z, half width, half depth].
  function spineY(M, L) { const c = L.map(q => [0, q[0], q[1]]), i0 = M.n; M.skin(L.map(q => ({ c: [0, q[0], q[1]], a: [0, 0, q[3]], b: [-q[2], 0, 0] })), NS, { shut: [1, 1], arc: TAPE }); mark(M, i0, c, NS + 1); }
  // at: where the string is tied; neck, jaw, hips: where the pieces turn; ball: the spheres that keep it out of the others' way.
  const DINO = {
    S: { at: [0, -18, 4], neck: [0, -8, 37], eye: [6.3, 3.2, 6, 3.4], hips: [[11, -11, 15], [12, -9, -17]], ball: [[0, 2, 24, 17], [0, 8, -2, 29], [0, 2, -32, 15]],
      body: air(M => { M.use(SKINS.S()); spine(M, [[13, -66, 0.8, 0.8], [7, -54, 3.4, 3.4], [2, -41, 7.5, 8], [3, -26, 14.5, 16], [5, -9, 19.5, 23], [4, 8, 19.5, 22], [-2, 23, 14, 15.5], [-7, 34, 9, 9.5], [-8, 40, 7.5, 8]], NB);
        for (let i = 0; i < 8; i++) { const u = i / 7, z = lerp(27, -46, u), y = [13, 21, 27, 28.5, 26, 20, 13, 9.5][i], r = [5, 7.6, 10, 11.4, 11, 8.6, 6.2, 4.4][i], s = i % 2 ? 1 : -1; M.use(i % 2 ? D_.plate : D_.plate2); const P = new Mesh(); P.use(M.G[M.G.length - 1].m); const i0 = M.n; P.lathe([[0.1, -0.9], [0.62, -0.5], [1, 0.05], [0.62, 0.7], [0.08, 1.32]], 8); M.put(P, [s * 4.4, y + r * 0.45, z], spin(2, -s * 0.24), [r * 0.3, r, r * 0.86]); for (let k = i0; k < M.n; k++) M.cen[k] = [s * 4, y, z]; }
        M.use(D_.ivory); for (const [x, z] of [[1, -50], [-1, -50], [1, -59], [-1, -59]]) horn(M, [[x * 2, 9 - (z + 50) * 0.5, z], [x * 7, 13 - (z + 50) * 0.5, z - 1], [x * 13, 19 - (z + 50) * 0.5, z - 3]], [2.3, 1.7, 0.2], 7); }),
      head: air(M => { M.use(SKINS.S()); spine(M, [[0, -6, 7, 7.2], [0.5, 3, 8.6, 8.4], [-0.8, 12, 7.2, 6.4], [-2.4, 19, 4.6, 4], [-3, 22.5, 1.2, 1.2]], NB); M.use(D_.plate2); egg(M, [0, 9.6, 2], 3.2, 8, [0.4, 1.3, 1]); egg(M, [0, 8.4, -4], 3.6, 8, [0.4, 1.4, 1]); }),
      leg: air(M => leg([[5, 0, 6.5, 7], [-3, 0, 7.4, 8], [-12, 0.4, 6.4, 6.8], [-18, 1, 7.4, 8], [-20, 1, 6.6, 7.2]], [4.3, -18.4, 7.2, 2.2], SKINS.S())(M)) },
    T: { at: [0, -17, 4], neck: [0, 3, 27], eye: [11.2, 4.8, 12, 3.8], hips: [[13, -11, 15], [13, -10, -18]], ball: [[0, 2, 34, 23], [0, 2, 6, 23], [0, 1, -26, 16]],
      body: air(M => { M.use(SKINS.T()); spine(M, [[-3, -58, 0.8, 0.8], [-2, -46, 4.4, 4.4], [0, -31, 12.5, 13], [2, -14, 20, 20.5], [3, 4, 21.5, 21], [3, 20, 17.5, 17], [3, 30, 12, 12]], NB); }),
      head: air(M => { M.use(SKINS.T()); spine(M, [[0, -6, 11, 11], [0, 5, 14.5, 13], [-3, 18, 11.5, 10], [-7, 28, 6.4, 6.6]], NB); M.use(D_.ivory); spine(M, [[-7.2, 26, 5.6, 5.8], [-9, 33, 3.6, 4.6], [-12, 36, 1, 1.4]], NS); M.use(D_.pinkd); const i0 = M.n, P = new Mesh(); P.use(D_.pinkd); P.ball(O3, 1, NB); M.put(P, [0, 12, -6], spin(0, -0.42), [25, 22, 4.2]); for (let k = i0; k < M.n; k++) M.cen[k] = [0, 8, -6]; for (let i = 0; i < 9; i++) { const a = lerp(-0.25, PI + 0.25, i / 8); M.use(i % 2 ? D_.teal : vinyl('#f0559f')); egg(M, [25 * cos(a), 12 + 21 * sin(a) * 0.93, -6 - 8.4 * sin(a)], 5, 8, [1, 1, 0.8]); }
        M.use(D_.ivory); for (const s of [1, -1]) horn(M, [[s * 7, 9, 7], [s * 8.6, 16, 13], [s * 9.6, 21, 22], [s * 9.4, 23, 30]], [4, 3.2, 2, 0.3], 9); horn(M, [[0, 3, 23], [0, 9, 27], [0, 14, 29]], [3.3, 2.2, 0.3], 8); }),
      leg: air(M => leg([[5, 0, 7.2, 7.6], [-4, 0, 8, 8.6], [-13, 0.4, 7, 7.4], [-19, 1, 8, 8.6], [-21, 1, 7, 7.8]], [4.8, -19.4, 7.8, 2.4], SKINS.T())(M)) },
    P: { at: [0, -16, 6], neck: [0, 31, 33], eye: [6.4, 3.4, 6, 3.3], hips: [[10, -8, -6]], arms: [8, 2, 20], ball: [[0, 30, 34, 13], [0, 3, 2, 21], [0, 1, -32, 12]],
      body: air(M => { M.use(SKINS.P()); spine(M, [[6, -74, 0.8, 0.8], [3, -58, 4, 4.4], [0, -40, 8, 9], [-1, -22, 14, 15], [1, -4, 18, 19], [7, 12, 15.5, 16], [18, 24, 10, 10.5], [28, 30, 7.4, 7.6], [34, 33, 6.8, 7]], NB); }),
      head: air(M => { M.use(SKINS.P()); spine(M, [[0, -6, 6.8, 7], [1.5, 3, 8.4, 8], [0, 12, 7, 5.8], [-2, 20, 6.2, 3.8]], NB); M.use(D_.plate); spine(M, [[-1.6, 18, 6.2, 3.6], [-2.4, 25, 8, 3], [-2.8, 30, 5.6, 1.8], [-3, 32, 1, 0.6]], NS); M.use(D_.pinkd); horn(M, [[0, 4, 6], [0, 12, 0], [0, 20, -10], [0, 26, -24], [0, 27, -38], [0, 25, -46]], [4.4, 5.2, 5, 4.6, 4.4, 1.4], NS); }),
      leg: air(M => leg([[8, 0, 7, 9], [-1, 1, 8.4, 11], [-10, -2, 5.6, 6.4], [-20, -4, 4, 4.4], [-25, -1, 5.4, 7.4], [-27, 1, 5, 7]], [3.6, -25.6, 7.6, 2], SKINS.P())(M)),
      arm: air(M => { M.use(SKINS.P()); spineY(M, [[3, 0, 3, 3.4], [-5, 2, 3.4, 3.6], [-12, 6, 2.6, 2.8], [-16, 9, 3.2, 3.4]]); }) },
    R: { at: [0, -12, 4], neck: [0, 27, 27], eye: [5.4, 3.2, 5.5, 2.9], hips: [[8, -6, -6]], arms: [7, 4, 15], ball: [[0, 26, 32, 12], [0, 3, 0, 18], [0, 3, -30, 10]],
      body: air(M => { M.use(SKINS.R()); spine(M, [[12, -76, 0.6, 0.6], [9, -58, 3, 3.2], [5, -38, 5.8, 6.4], [1, -20, 10.6, 11.6], [2, -3, 14, 15], [7, 11, 11.5, 12.4], [16, 20, 7.6, 8.4], [24, 25, 6, 6.4], [29, 28, 5.8, 6]], NB); }),
      head: air(M => { M.use(SKINS.R()); spine(M, [[0, -5, 5.8, 6], [1, 3, 7.2, 6.8], [0, 13, 5.6, 4.8], [-1, 23, 4.2, 3.6], [-1.4, 30, 3, 2.6], [-1.6, 32, 0.8, 0.8]], NB); for (let i = 0; i < 4; i++) { M.use(i % 2 ? D_.plate2 : D_.plate); horn(M, [[0, 5.5 - i * 1.2, 2 - i * 2.4], [0, 13 - i * 2.4, -3 - i * 4.6], [0, 15.6 - i * 4, -10 - i * 6.6]], [2.2, 2.6, 0.4], 7); } }),
      leg: air(M => { leg([[7, 0, 5.6, 7.6], [-2, 2, 6.6, 9], [-10, -3, 3.8, 4.6], [-19, -6, 2.9, 3.2], [-24, -2, 4, 6], [-25.6, 0, 3.6, 5.6]], [2.8, -24.4, 5.6, 1.6], SKINS.R())(M); M.use(D_.claw); horn(M, [[-1.4, -22, 5], [-2, -17, 8], [-2, -15, 12]], [1.6, 1.3, 0.2], 6); }),
      arm: air(M => { M.use(SKINS.R()); spineY(M, [[2, 0, 2.6, 3], [-5, 1, 2.8, 3], [-10, 6, 2.2, 2.4], [-13, 10, 2.4, 2.6]]); M.use(D_.plate); egg(M, [0, -8, -2], 7, 9, [0.24, 0.6, 1.1]); }) },
    X: { at: [0, -31, 16], neck: [0, 41, 55], eye: [13.6, 14.5, 9, 6.6], jaw: [0, -7, -3], hips: [[20, -14, -12]], arms: [17, 2, 42], ball: [[0, 48, 74, 30], [0, 6, 20, 40], [0, 2, -30, 34], [0, 8, -72, 15]],
      body: air(M => { M.use(SKINS.X()); spine(M, [[20, -118, 1, 1], [14, -98, 5.4, 5.6], [7, -76, 11.5, 12], [1, -52, 21, 22], [0, -24, 31, 33], [4, 4, 34, 36], [14, 28, 29, 31], [28, 43, 21.5, 23], [39, 52, 17, 18], [44, 57, 16, 17]], NB); M.use(D_.plate); for (let i = 0; i < 7; i++) { const z = 36 - i * 20, y = [49, 42, 37, 32, 25, 20, 19][i]; egg(M, [0, y, z], [7, 8, 8, 7.4, 6.4, 5, 4][i], 9, [0.42, 1.1, 1]); } }),
      head: air(M => { M.use(SKINS.X()); spine(M, [[3, -14, 15, 15], [6, 0, 19.5, 17], [5, 16, 18, 14], [2, 32, 15, 10.6], [0.6, 46, 12.6, 8.6], [0, 55, 7, 5], [-0.4, 57.5, 1.4, 1.2]], NB); M.use(D_.mouth); spine(M, [[-6, -6, 12, 2.4], [-7.6, 14, 14.4, 2.6], [-7.2, 34, 12.4, 2.4], [-6.4, 50, 8, 1.6]], NS);
        M.use(D_.ivory); for (const s of [1, -1]) for (let i = 0; i < 6; i++) { const z = 12 + i * 7.6; horn(M, [[s * [14.6, 14.2, 13.3, 12.2, 10.8, 8.4][i], -5, z], [s * [14.4, 14, 13, 11.8, 10.4, 7.8][i], -10.5, z + 0.5], [s * [13.6, 13.2, 12.2, 11, 9.6, 7][i], -15, z + 1]], [3.3, 2.5, 0.3], 7); }
        M.use(D_.plate); for (const s of [1, -1]) { horn(M, [[s * 7, 17, 20], [s * 12, 22.5, 10], [s * 15, 21, -2]], [2.4, 3.6, 2], 8); egg(M, [s * 5.4, 7, 53], 2.3, 7); } }),
      jawM: air(M => { M.use(SKINS.X()); spine(M, [[-3, -6, 12, 4], [-4, 8, 15, 6.6], [-3.4, 26, 13, 6.4], [-2, 42, 10.4, 5.4], [-1, 51, 6, 3.6], [-0.6, 54, 1.2, 1]], NB, { a0: PI }); M.use(D_.tongue); spine(M, [[2, 0, 7, 2.6], [3.6, 16, 8.6, 3], [3.6, 32, 7, 2.6], [3, 42, 2.4, 1.4]], NS); M.use(D_.ivory); for (const s of [1, -1]) for (let i = 0; i < 5; i++) { const z = 15 + i * 7.8, x = [13, 12.2, 11, 9.6, 7.4][i]; horn(M, [[s * x, 1, z], [s * x, 6, z + 0.4], [s * (x - 0.6), 10.6, z + 0.6]], [3, 2.3, 0.3], 7); } }),
      leg: air(M => leg([[16, 0, 14, 19], [0, 3, 17, 23], [-17, -3, 11.5, 14], [-35, -8, 8, 9], [-46, -3, 10, 14], [-51, 1, 10, 15]], [7.4, -48, 15, 4.4], SKINS.X())(M)),
      arm: air(M => { M.use(SKINS.X()); spineY(M, [[4, 0, 5, 5.6], [-7, 2, 5.4, 5.8], [-15, 8, 4, 4.4], [-20, 13, 4.6, 5]]); M.use(D_.claw); for (const s of [1, -1]) egg(M, [s * 2.4, -21, 17], 2.2, 7, [0.8, 0.8, 1.5]); }) }
  };
  const EYEB = made(M => { M.use(D_.white); M.ball(O3, 1, some(18, 0.75)); }), PUPB = made(M => { M.use(D_.black); M.ball(O3, 1, some(14, 0.75)); M.use(M_GLINT); M.ball([-0.4, 0.45, 0.6], 0.28, 6); }), LIDB = {};
  const lidOf = k => LIDB[k] ||= mesh(M => { M.use({ S: vinyl('#2d6fe0'), T: vinyl('#f0559f'), P: vinyl('#6a3fc0'), R: vinyl('#2fae55'), X: vinyl('#c4241e') }[k]); surf(M, (u, v) => { const a = u * PI, b = v * PI * 0.5; return [cos(a) * cos(b), sin(b), sin(a) * cos(b)]; }, 0, 1, 12, 0, 1, 6, [0, 0, -9]); });
  const KINDS = ['S', 'T', 'P', 'R', 'X'];
  // Draws one. q: { o, R, s, f (how full), head: [yaw, pitch, roll], jaw (how far open), legs (how they swing), tail?, eye: [x, y], wide (1 is calm), lid }.
  // Gives back a function that puts a point of the head (or the body) into the world.
  function dino(k, q, o = {}) {
    const D = DINO[k], f = q.f ?? 1, s = q.s, sq = q.sq || [1, 1, 1], S3 = [s * sq[0], s * sq[1], s * sq[2]], at = v => add(q.o, app(q.R, [v[0] * S3[0], v[1] * S3[1], v[2] * S3[2]])), part = (M, p, R, sc = S3) => { const w = { o: p, R, s: sc }; put(M, { ...w, ...o }); o.shadow?.(M, w); };
    part(fill(D.body(), f), q.o, q.R); const limp = 1 - f, L = q.legs || 0;
    D.hips.forEach(([x, y, z], j) => { for (const e of [1, -1]) part(fill(D.leg(), f), at([e * x, y, z]), mul(q.R, mul(spin(0, (j ? 1 : -1) * 0.12 + 0.34 * sin(L + j * 2.1 + e * 0.9) + limp * 0.3), spin(2, e * 0.12)))); });
    if (D.arms) for (const e of [1, -1]) part(fill(D.arm(), f), at([e * D.arms[0], D.arms[1], D.arms[2]]), mul(q.R, mul(spin(0, -0.3 + 0.3 * sin(L * 1.3 + e)), spin(2, e * 0.3))));
    const h = q.head || O3, HR = mul(q.R, turn3(h[1] + limp * 1.75, h[0], h[2])), hp = at(D.neck), hat = v => add(hp, app(HR, [v[0] * S3[0], v[1] * S3[1], v[2] * S3[2]])); part(fill(D.head(), f), hp, HR);
    let jat = null; if (D.jaw) { const JR = mul(HR, spin(0, q.jaw || 0)), jp = hat(D.jaw); part(fill(D.jawM(), f), jp, JR); jat = v => add(jp, app(JR, [v[0] * S3[0], v[1] * S3[1], v[2] * S3[2]])); }
    const [ex, ey, ez, er] = D.eye, fl = 0.45 + 0.55 * f, e = q.eye || [0, 0], wd = q.wide || 1; for (const g of [1, -1]) { const c = hat([g * ex * fl, ey * fl, ez]), look = q.atUs ? norm(add([g * 0.12, 0, 0], norm(back(HR, sub(cam.pos, c))))) : norm([g * 0.72 + e[0], 0.12 + e[1], 0.72]), r = er * s * (0.9 + 0.1 * wd) * fl, ER1 = mul(HR, frame(look, [0, 1, 0])); part(EYEB(), c, HR, r); part(PUPB(), add(c, app(HR, look), r * (1.12 - 0.5 / wd ** 0.8)), ER1, r * 0.5 / wd ** 0.8); const ld = clamp((q.lid ?? 0.18) + limp * 0.7, 0, 1); if (ld > 0.01) part(lidOf(k), c, mul(mul(HR, frame([g * 0.72, 0, 0.72], [0, 1, 0])), spin(0, lerp(-1.2, 0.5, ld))), r * 1.06); }
    return { at, hat, jat, HR };
  }

  // ---- Carnival night. The avenue runs along z; the robot walks toward +z. Houses stand with their fronts at x = -36 and 36. ----
  const kf = (T, ...k) => { if (T <= k[0]) return k[1]; for (let i = 2; i < k.length; i += 2) if (T < k[i]) { const u = soft((T - k[i - 2]) / (k[i] - k[i - 2])), a = k[i - 1], b = k[i + 1]; return typeof a === 'number' ? lerp(a, b, u) : mid(a, b, u); } return k[k.length - 1]; };
  const rnd = (i, k = 0) => noise(i * 12.9898 + k * 78.233 + 3.1);
  const GLOWS = [], fog = (p, r, col, a) => { const q = proj(p); if (!q || a < 0.01) return; const R = min(700, r * cam.f / q[2]); if (R > 1.2) GLOWS.push([q[0], q[1], R, col, min(1, a) * unit((q[2] - 2) / 12)]); };
  const HOUSEX = 36, CURB = 22.5, LAMPZ = 44, MOON = norm([0.12, 0.95, -0.8]);
  // House fronts after dark: rows of windows, some lit, over a shop that is open tonight.
  const nightFront = (wall, trim, sign, i) => texture(128, 256, (g, w, h) => {
    const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, deep2(wall, 0.45)); q.addColorStop(0.7, deep2(wall, 0.18)); q.addColorStop(1, wall); g.fillStyle = q; g.fillRect(0, 0, w, h);
    for (let r = 0; r < 5; r++) { g.fillStyle = rgba(trim, 0.55); g.fillRect(0, 38 * r + 3, w, 3); for (let c = 0; c < 3; c++) { const x = 11 + c * 40, y = 38 * r + 11, on = rnd(i * 31 + r * 7 + c, 2) < 0.62; g.fillStyle = trim; g.fillRect(x - 3, y - 3, 32, 30); if (on) { const k = g.createLinearGradient(0, y, 0, y + 24); k.addColorStop(0, '#fff0b8'); k.addColorStop(1, rnd(i + c + r, 5) < 0.3 ? '#ff8f5a' : '#ffbe58'); g.fillStyle = k; } else g.fillStyle = '#26264a'; g.fillRect(x, y, 26, 24); g.fillStyle = trim; g.fillRect(x + 12, y, 2.5, 24); g.fillRect(x, y + 11, 26, 2); } }
    g.fillStyle = '#4a2432'; g.fillRect(0, 196, w, 60); const k = g.createLinearGradient(0, 212, 0, 256); k.addColorStop(0, '#fff2b0'); k.addColorStop(1, '#ff9a48'); g.fillStyle = k; g.fillRect(7, 214, 70, 42); g.fillRect(88, 210, 30, 46); g.fillStyle = sign; g.fillRect(4, 198, w - 8, 12); g.fillStyle = '#7a3040'; for (let j = 0; j < 6; j++) g.fillRect(12 + j * 11, 240 - 12 * rnd(j, i), 7, 20);
  });
  const deep2 = (c, k) => tint(c, '#1a1440', k), HCOL = [['#c8603c', '#f0d8a8', '#2f8f88'], ['#d9a040', '#fff0cc', '#b8324a'], ['#3f8f8a', '#d8f0e0', '#e0a030'], ['#a8508c', '#f6d8f0', '#3a62b8'], ['#5a74c0', '#e0e8ff', '#d85a3a'], ['#b8484a', '#ffe0c8', '#2f7a50']];
  const FRONTS = HCOL.map((c, i) => lazy(() => mat('#ffffff', { glow: 0.5, tex: nightFront(...c, i) }))), SIDES = HCOL.map(c => lazy(() => mat(deep2(c[0], 0.3)))), ROOFS = ['#5b3a5c', '#3f4a78', '#6a3f48', '#37405e'].map(c => mat(c)), W_ = { stone: mat('#e8d6c0'), wood: satin('#8a5638', 0.5), iron: metal('#4a5560', 0.8), bulb: lit('#ffd98a', 1.5), brass: metal('#e0a838', 1.1), rail: mat('#c23a48'), rail2: mat('#f3b73c'), canvas1: mat('#f4ead2', { two: true, glow: 0.1 }), goods: ['#ff6a4d', '#ffc53a', '#35c495', '#5b8dff', '#ff92c4'].map(c => mat(c, { glow: 0.16 })), dark: mat('#241a30') };
  const ROWH = (() => { const out = []; for (const s of [-1, 1]) { let z = -330, i = s > 0 ? 40 : 0; while (z < 420) { const w = 15 + 10 * rnd(i, 1), h = 34 + 24 * rnd(i, 2); out.push({ s, i, z: z + w / 2, w, h, d: 26, bal: rnd(i, 7) < 0.62 ? round(1 + 2 * rnd(i, 8)) : 0 }); z += w + 0.4; i++; } } return out; })();
  const houseM = new Map();
  const house = r => { let M = houseM.get(r); if (M) return M; houseM.set(r, M = mesh(M => { const { s, w, h, d, i } = r, a = w / 2, k = i % 6, fl = h * 0.77 / 5; M.use(FRONTS[k]()); const P = [[0, 0, a * s], [0, h, a * s], [0, h, -a * s], [0, 0, -a * s]]; M.flat(P, [[0, 1], [0, 0], [1, 0], [1, 1]]); M.use(SIDES[k]()); const x0 = s > 0 ? 0.01 : -d, x1 = s > 0 ? d : -0.01; M.box(x0, 0, -a, x1, h, a, s > 0 ? 'utl' : 'utr'); M.use(ROOFS[i % 4]); M.box(x0 - 0.8, h, -a - 0.1, x1 + 0.8, h + 1.3, a + 0.1, 'u');
      if (i % 3 === 0) { M.use(ROOFS[(i + 1) % 4]); M.lathe([[d * 0.3, 0], [d * 0.24, 4], [0.1, 9]], 4, [s * d / 2, h + 1.2, 0]); } else if (i % 3 === 1) { M.use(SIDES[(k + 2) % 6]()); M.box(s * d * 0.5 - 2, h, -2, s * d * 0.5 + 2, h + 6, 2, 'u'); } else { M.use(W_.wood); M.lathe([[3, 0], [3, 5], [0.1, 7.4]], 8, [s * d * 0.4, h + 1.2, a * 0.2]); }
      for (let b = 0; b < r.bal; b++) { const y = h * 0.23 + fl * (b + 0.9), out1 = s > 0 ? -3.4 : 3.4; M.use(W_.stone); M.box(min(0, out1), y - 0.7, -a * 0.72, max(0, out1), y, a * 0.72); M.use(b % 2 ? W_.rail : W_.rail2); M.box(min(out1, out1 * 0.93), y, -a * 0.72, max(out1, out1 * 0.93), y + 1.5, a * 0.72, 'u'); } })); return M; };
  // The rest of the town: blocks of roofs, and past those a picture of more of the same.
  const DIMF = FRONTS.map(f => lazy(() => ({ ...f(), c: [0.5, 0.48, 0.66], glow: 0.36 })));
  const TILE = 130, CHUNKS = list(5, k => lazy(() => mesh(M => { for (let i = 0; i < 9; i++) { const x = (i % 3 - 1) * 36, z = (floor(i / 3) - 1) * 36, h = 22 + 34 * rnd(i * 3 + k * 11, 1), q = 15 + 3 * rnd(i + k, 2), c = (i + k) % 6; M.use(DIMF[c]()); for (const [A, B] of [[[-q, -q], [q, -q]], [[q, -q], [q, q]], [[q, q], [-q, q]], [[-q, q], [-q, -q]]]) M.flat([[x + A[0], 0, z + A[1]], [x + A[0], h, z + A[1]], [x + B[0], h, z + B[1]], [x + B[0], 0, z + B[1]]].reverse(), [[1, 1], [1, 0], [0, 0], [0, 1]]); M.use(ROOFS[(i + k) % 4]); M.flat([[x - q - 1, h, z - q - 1], [x - q - 1, h, z + q + 1], [x + q + 1, h, z + q + 1], [x + q + 1, h, z - q - 1]]); } })));
  const TOWN = (() => { const out = []; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) for (let j = -4; j < 5; j++) out.push([s * (36 + 26 + 72 + i * TILE), j * TILE, (i * 7 + j * 3 + 40 + (s > 0 ? 2 : 0)) % 5]); return out; })();
  const plain2 = (n, f) => lazy(() => mat('#ffffff', { glow: 0.62, tex: texture(n, n, f) })), plain = (n, f) => lazy(() => mat('#ffffff', { glow: 0.55, tex: texture(n, n, f) }));
  // Five pictures of a town from the air, laid like tiles; only the wide roads on their edges meet, so each can have its own streets.
  // kind: 0 quiet, 1 lively, 2 a river with two bridges, 3 a dark park with a lake, 4 a square where the streets run together.
  const cityPic = kind => plain2(512, (g, w) => {
    const r = (a, b = 0) => rnd(a * 7 + kind * 131, b + 40), cuts = s => { const c = [0]; while (c[c.length - 1] < w - 60) c.push(c[c.length - 1] + 30 + 42 * r(c.length + s * 30)); c[c.length - 1] = w; return c; }, A = cuts(1), B = cuts(2), lamps = (pts, s, col, gap) => { g.fillStyle = col; for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], L = hypot(x1 - x0, y1 - y0); for (let d = 0; d < L; d += gap) g.fillRect(x0 + (x1 - x0) * d / L - s / 2, y0 + (y1 - y0) * d / L - s / 2, s, s); } }, road = (pts, lw, col, s, lc, gap) => { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); lamps(pts, s, lc, gap); };
    g.fillStyle = '#171433'; g.fillRect(0, 0, w, w);
    for (let i = 1; i < A.length; i++) for (let j = 1; j < B.length; j++) { const n = i * 20 + j, x = A[i - 1], y = B[j - 1], W = A[i] - x, H1 = B[j] - y, near = 1 - min(1, hypot(x + W / 2 - 256 - 90 * (r(1) - 0.5), y + H1 / 2 - 256) / 330), lively = clamp((kind === 1 ? 0.35 : kind === 4 ? 0.25 : 0) + 0.75 * near * (kind ? 1 : 0.5) + 0.5 * (r(n, 1) - 0.5), 0, 1); g.fillStyle = tint('#16132f', '#4a3460', lively); g.fillRect(x + 3, y + 3, W - 6, H1 - 6); const nx = max(1, round(W / 17)), ny = max(1, round(H1 / 17)); for (let a = 0; a < nx; a++) for (let b = 0; b < ny; b++) { const m = n * 31 + a * 7 + b, cx = x + 5 + a * (W - 8) / nx, cy = y + 5 + b * (H1 - 8) / ny; g.fillStyle = ['#2c2a58', '#3a2c50', '#27305c', '#40304a'][floor(r(m, 2) * 3.99)]; g.fillRect(cx, cy, (W - 8) / nx - 2, (H1 - 8) / ny - 2); if (r(m, 3) < 0.12 + 0.8 * lively) { const s = lively > 0.6 ? 5 : 4; g.fillStyle = r(m, 4) < 0.7 ? '#ffce7a' : '#ff9a5a'; g.fillRect(cx + 9 * r(m, 5), cy + 9 * r(m, 6), s, s); } } }
    for (const c of A.slice(1, -1)) road([[c, 0], [c, w]], 3, 'rgba(200,120,90,.34)', 3, '#e0a868', 21); for (const c of B.slice(1, -1)) road([[0, c], [w, c]], 3, 'rgba(200,120,90,.34)', 3, '#e0a868', 21);
    const big = pts => road(pts, 9, 'rgba(255,170,90,.72)', 5, '#fff0c0', 15), curve = f => list(17, i => f(i / 16));
    if (kind === 0) big(curve(u => [w * u, 300 - 150 * sin(u * PI) * u])); if (kind === 1) { big(curve(u => [180 + 130 * sin(u * PI), w * u])); big([[0, 360], [w, 130]]); }
    if (kind === 2) { const mid1 = u => 256 + 70 * sin(u * tau), bank = d => curve(u => [mid1(u) + d, w * u]); g.lineWidth = 84; g.strokeStyle = '#0c1a44'; g.beginPath(); bank(0).forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); g.lineWidth = 30; g.strokeStyle = '#1a3a72'; g.stroke(); for (const d of [-44, 44]) big(bank(d)); for (const y of [150, 390]) big([[0, y], [w, y]]); }
    if (kind === 3) { g.fillStyle = '#0d2530'; g.beginPath(); g.ellipse(262, 250, 168, 132, 0.3, 0, tau); g.fill(); g.fillStyle = '#21487e'; g.beginPath(); g.ellipse(300, 262, 62, 36, -0.4, 0, tau); g.fill(); big(list(33, i => { const a = i / 32 * tau, c = 1.04, x = 168 * c * cos(a), y = 132 * c * sin(a); return [262 + x * 0.955 - y * 0.296, 250 + x * 0.296 + y * 0.955]; })); lamps(curve(u => [120 + 290 * u, 200 + 70 * sin(u * 5)]), 4, '#ffd890', 17); }
    if (kind === 4) { for (let i = 0; i < 7; i++) { const a = i / 7 * tau + 0.3; big([[256, 256], [256 + 250 * cos(a), 256 + 250 * sin(a)]]); } g.fillStyle = '#8a5a4a'; g.beginPath(); g.arc(256, 256, 46, 0, tau); g.fill(); big(list(25, i => [256 + 46 * cos(i / 24 * tau), 256 + 46 * sin(i / 24 * tau)])); g.fillStyle = '#fff0c0'; g.beginPath(); g.arc(256, 256, 12, 0, tau); g.fill(); }
    big([[0, 0], [w, 0]]); big([[0, 0], [0, w]]); big([[0, w], [w, w]]); big([[w, 0], [w, w]]);
  }), TOWNPICS = list(5, k => lazy(() => cityPic(k)()));
  const ROADPIC = plain(256, (g, w) => { g.fillStyle = '#8a4f46'; g.fillRect(0, 0, w, w); for (let i = 0; i < 420; i++) { g.fillStyle = rgba(i % 2 ? '#ffd0a0' : '#2a1030', 0.1); g.fillRect(rnd(i, 1) * w, rnd(i, 2) * w, 9, 6); } g.strokeStyle = 'rgba(40,16,40,.35)'; g.lineWidth = 1.5; for (let i = 0; i <= 16; i++) { g.beginPath(); g.moveTo(0, i * 16); g.lineTo(w, i * 16); g.stroke(); for (let j = 0; j < 9; j++) { const x = j * 32 + (i % 2) * 16; g.beginPath(); g.moveTo(x, i * 16); g.lineTo(x, i * 16 + 16); g.stroke(); } }
    g.strokeStyle = 'rgba(255,214,150,.8)'; g.lineWidth = 13; for (const x0 of [26, 62, 194, 230]) { g.beginPath(); for (let y = -8; y <= w + 8; y += 8) g.lineTo(x0 + 9 * sin(y / w * tau * 2), y); g.stroke(); } g.fillStyle = 'rgba(255,190,120,.55)'; for (const y of [64, 192]) { g.beginPath(); for (let k = 0; k < 16; k++) { const a = k / 16 * tau, r = k % 2 ? 11 : 24; g[k ? 'lineTo' : 'moveTo'](128 + r * sin(a), y + r * cos(a)); } g.fill(); } });
  const WALKPIC = plain(64, (g, w) => { g.fillStyle = '#a06a58'; g.fillRect(0, 0, w, w); g.fillStyle = '#b87f62'; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2) g.fillRect(i * 8, j * 8, 8, 8); });
  const ROAD = lazy(() => mesh(M => { M.use(ROADPIC()); for (let z = -352; z < 440; z += 44) M.sheet([CURB, 0, z], [-2 * CURB, 0, 0], [0, 0, 44], 6, 5); M.use(WALKPIC()); for (let z = -352; z < 440; z += 44) for (const s of [-1, 1]) { const x0 = s > 0 ? HOUSEX + 1 : -CURB; M.sheet([x0, 0.5, z], [-14.5, 0, 0], [0, 0, 44], 1, 2, 2, 6); M.flat(s > 0 ? [[CURB, 0, z], [CURB, 0, z + 44], [CURB, 0.5, z + 44], [CURB, 0.5, z]] : [[-CURB, 0, z + 44], [-CURB, 0, z], [-CURB, 0.5, z], [-CURB, 0.5, z + 44]]); } }));
  const PLAIN = list(5, k => lazy(() => mesh(M => { M.use(TOWNPICS[k]()); M.sheet([520, 0, 0], [-1040, 0, 0], [0, 0, 1040], 1, 1, 1, 1); })));
  const plainAt = (i, j) => i === -1 ? 2 : i === 0 && j === -2 || i === 1 && j === 1 ? 4 : i === 1 && j === -1 || i === -2 && j === 0 ? 3 : (i * 5 + j * 3 + 70) % 7 < 3 ? 1 : i * j % 5 === 4 ? 3 : 0;
  // ---- Street furniture. ----
  const LAMPM = made(M => { M.use(W_.iron); M.lathe([[1.5, 0], [1.5, 1.4], [0.7, 2.4], [0.5, 20], [0.45, 24]], 8); M.lathe([[1.1, 23.6], [1.9, 24.4], [0.4, 24.8]], 8); M.use(W_.bulb); M.ball([0, 26.6, 0], 2.1, 10); M.use(W_.iron); M.lathe([[2.2, 28], [0.3, 30]], 8); });
  const bendM = new Mesh(400, 800);
  function bentLamp(o, top) { // the one it grabs: foot at o, bowed so that its lamp is at top
    const M = bendM.clear(), d = sub(top, o), p = u => { const q = u * u; return [d[0] * q, 24.6 * u * (1 - q) + d[1] * q, d[2] * q]; }, n = 9; M.use(W_.iron); M.lathe([[1.5, 0], [1.5, 1.4], [0.7, 2.4]], 8); M.tube(list(n, i => p(i / (n - 1))), list(n, i => lerp(0.62, 0.45, i / (n - 1))), 7); const t = norm(sub(p(1), p(0.9))); M.lathe([[1.1, -1], [1.9, -0.2], [0.4, 0.2]], 8, p(1), t); M.use(W_.bulb); M.ball(add(p(1), t, 2), 2.1, 10); M.use(W_.iron); M.lathe([[2.2, 3.4], [0.3, 5.4]], 8, p(1), t); M.rad = 60; put(M, { o }); return add(add(o, p(1)), t, 2);
  }
  const STALL = list(3, k => made(M => { M.use(W_.wood); M.box(-5, 0, -2.4, 5, 3.2, 2.4, 'u'); for (const [x, z] of [[-5, -2.6], [5, -2.6], [-5, 2.6], [5, 2.6]]) M.tube([[x, 0, z], [x, 8.6, z]], 0.24, 5); for (let i = 0; i < 8; i++) { M.use(i % 2 ? W_.canvas1 : mat(['#d8324a', '#2f8f88', '#e08a24'][k], { two: true, glow: 0.1 })); const x0 = -5.8 + i * 1.45, x1 = x0 + 1.45; M.flat([[x0, 8.4, -3.8], [x0, 11, 0], [x1, 11, 0], [x1, 8.4, -3.8]].reverse()); M.flat([[x1, 8.4, 3.8], [x1, 11, 0], [x0, 11, 0], [x0, 8.4, 3.8]].reverse()); M.flat([[x0, 8.4, 3.8], [x0, 7.2, 3.9], [x1, 7.2, 3.9], [x1, 8.4, 3.8]]); M.flat([[x0, 8.4, -3.8], [x0, 7.2, -3.9], [x1, 7.2, -3.9], [x1, 8.4, -3.8]]); } for (let i = 0; i < 9; i++) { M.use(W_.goods[(i + k) % 5]); M.ball([-4.2 + i * 1.05, 3.9 + 0.3 * (i % 2), -0.6 + (i % 3)], 0.72, 6); } M.use(W_.bulb); for (let i = 0; i < 5; i++) M.ball([-4.6 + i * 2.3, 7.4, 3.9], 0.34, 5); }));
  const LANT = list(5, k => made(M => { const c = ['#ffb02e', '#ff5a4a', '#ff8ac0', '#5ad0c0', '#ffe05a'][k]; M.use(mat(c, { glow: 1.25 })); M.skin([[-1.3, 0.5], [-0.9, 1.1], [0, 1.45], [0.9, 1.1], [1.3, 0.5]].map(([y, r]) => ({ c: [0, y, 0], a: [0, 0, r], b: [r, 0, 0] })), 8, { shut: [1, 1] }); M.use(W_.dark); M.lathe([[0.55, 1.3], [0.55, 1.6]], 6); M.lathe([[0.55, -1.6], [0.55, -1.3]], 6); }));
  const LCOL = ['#ffb02e', '#ff5a4a', '#ff8ac0', '#5ad0c0', '#ffe05a'], ROPES = [-264, -220, -176, -132, -88, 176, 220, 264];
  const ropeY = u => 43 - 7 * 4 * u * (1 - u), FENCE = made(M => { M.use(W_.rail); M.box(-0.12, 1.2, 0, 0.12, 1.5, 44); M.use(W_.rail2); for (let i = 0; i < 11; i++) { M.tube([[0, 0, i * 4], [0, 1.5, i * 4]], 0.11, 4); M.use(W_.goods[i % 5]); M.flat([[0.14, 1.2, i * 4], [0.14, 1.2, i * 4 + 4], [0.14, 0.2, i * 4 + 2]]); M.flat([[-0.14, 1.2, i * 4 + 4], [-0.14, 1.2, i * 4], [-0.14, 0.2, i * 4 + 2]]); M.use(W_.rail2); } });
  const GASZ = 7, GASX = 15.5, CART = made(M => { M.use(W_.wood); M.box(-3, 1.5, -5.4, 3, 2.3, 5.4); M.use(W_.brass); for (const z of [-3.4, 3.4]) for (const s of [1, -1]) M.lathe([[1.6, 0], [1.6, 0.5]], 12, [s * 3.1, 1.6, z], [s, 0, 0]); for (let i = 0; i < 3; i++) { const z = -3.3 + i * 3.3; M.use([gloss('#2f8f88', 0.8), gloss('#d8324a', 0.8), gloss('#3a62b8', 0.8)][i]); M.lathe([[1.4, 2.3], [1.5, 3], [1.5, 9.6], [1.1, 11.1], [0.45, 11.9]], 12, [0, 0, z]); M.use(W_.brass); M.lathe([[0.45, 11.8], [0.45, 13], [0.8, 13.1], [0.8, 13.5]], 8, [0, 0, z]); M.use(mat('#ffe9b0')); M.lathe([[1.53, 6], [1.53, 7]], 12, [0, 0, z], [0, 1, 0], { shut: [0, 0] }); } M.use(W_.brass); M.tube([[0, 13.2, -3.3], [0, 13.2, 3.3]], 0.35, 6); });
  // ---- People: a small body, a head, two arms; down, up in the air, or a hand over the eyes, looking up. ----
  const PC = [['#ff6a4d', '#33486e', '#3a2216'], ['#ffc53a', '#5a4470', '#1c1512'], ['#35c495', '#8a5240', '#4a2c1e'], ['#5b8dff', '#2f3346', '#2a1a14'], ['#ff92c4', '#3f6a8c', '#7a4e2a'], ['#fff3dc', '#7a3a5a', '#241a18'], ['#b07cf2', '#2f4a4a', '#55341e'], ['#4fc9e6', '#6a3a34', '#120e10']], SKIN = ['#eab890', '#c98f68', '#8d5a3c', '#f2c6a2', '#a8714c'];
  const folkM = PC.flatMap(([c, d, h], i) => list(3, pose => made(M => { const n = LITE ? 5 : 7, sk = mat(SKIN[i % 5], { glow: 0.05 }), up = pose === 1, hi = pose === 2; M.use(mat(d)); M.skin([[0, 0.34, 0.2], [0.95, 0.36, 0.25]].map(([y, a, b]) => ({ c: [0, y, 0], a: [0, 0, b], b: [a, 0, 0] })), n, { shut: [0, 0] }); M.use(mat(c, { glow: 0.06 })); M.skin([[0.9, 0.4, 0.27], [1.35, 0.42, 0.28], [1.75, 0.46, 0.27], [1.9, 0.2, 0.18]].map(([y, a, b]) => ({ c: [0, y, up || hi ? 0.02 : 0], a: [0, 0, b], b: [a, 0, 0] })), n, { shut: [0, 1] });
    for (const s of [1, -1]) { const sh = [s * 0.45, 1.68, 0], e = up ? [s * 0.72, 2.15, 0.1] : hi && s > 0 ? [0.72, 1.9, 0.38] : [s * 0.62, 1.28, 0.02], w = up ? [s * (0.62 + 0.1 * (i % 3)), 2.7, 0.14] : hi && s > 0 ? [0.22, 2.24, 0.42] : [s * 0.55, 0.9, 0.16]; M.use(mat(c)); M.tube([sh, e, w], [0.15, 0.13, 0.11], LITE ? 3 : 4); M.use(sk); M.ball(w, 0.13, LITE ? 4 : 5); } M.use(sk); const t = up || hi ? -0.06 : 0; M.ball([0, 2.18, t + 0.03], 0.28, LITE ? 6 : 8, [0.95, 1.1, 1]); M.use(mat(h)); M.ball([0, 2.28, t - 0.07], 0.3, LITE ? 6 : 8, [0.98, 0.95, 0.9]); }))), HATS = list(5, k => made(M => { M.use(mat(['#f4e2b0', '#d8324a', '#3a62b8', '#35a070', '#8a4fc0'][k], { glow: 0.08 })); M.lathe([[0.55, 0], [0.56, 0.06], [0.32, 0.1], [0.3, 0.42], [0.1, 0.5]], 8); M.use(W_.rail2); M.lathe([[0.335, 0.1], [0.33, 0.19]], 8, O3, [0, 1, 0], { shut: [0, 0] }); }));
  // Where they stand: two rows behind each fence, some on the road itself, some on the balconies.
  const FOLK = (() => { const out = [], step = LITE ? 4.6 : 3.3; let n = 0; const one = (x, y, z, yaw, k = 1) => { n++; out.push({ x, y, z, yaw: yaw + 0.5 * (rnd(n, 3) - 0.5), who: floor(rnd(n, 4) * 7.99), a: rnd(n, 5), s: (0.92 + 0.22 * rnd(n, 6)) * (rnd(n, 9) < 0.14 ? 0.66 : 1) * 1.12 * k, hat: rnd(n, 7) < 0.36 ? n % 5 : -1, n }); };
    for (const s of [-1, 1]) for (let r = 0; r < 2; r++) for (let z = -150; z < 190; z += step) if (rnd(z * 1.7 + r * 31 + s, 1) > 0.08) one(s * (24.1 + r * 2.1 + 0.7 * rnd(z, r)), 0.5, z + rnd(z + r, 2) * 2 + r, -s * PI / 2);
    for (const r of ROWH) if (abs(r.z) < 190) for (let b = 0; b < r.bal; b++) for (let i = 0; i < (LITE ? 2 : 3); i++) one(r.s * (HOUSEX - 1.7), r.h * 0.23 + r.h * 0.77 / 5 * (b + 0.9), r.z + (i - 1) * r.w * 0.2 + rnd(r.i + i, b), -r.s * PI / 2); return out; })();
  // People on the road, for the shots from among them: [x, z, yaw].
  const crowdAt = (L, seed = 1) => L.map(([x, z, yaw], i) => ({ x, y: 0, z, yaw: yaw + 0.4 * (rnd(i, seed) - 0.5), who: floor(rnd(i, seed + 1) * 7.99), a: rnd(i, seed + 2), s: (1 + 0.2 * rnd(i, seed + 3)) * (rnd(i, seed + 5) < 0.16 ? 0.68 : 1) * 1.12, hat: rnd(i, seed + 4) < 0.45 ? i % 5 : -1, n: i + seed * 50 }));
  const rowsOf = (x0, x1, z, n, yaw, k = 0) => list(n, i => [lerp(x0, x1, (i + 0.5) / n) + 1.2 * (rnd(i, k) - 0.5), z + 1.6 * (rnd(i, k + 1) - 0.5), yaw]);
  // ---- What the landing throws into the air. HIT is the moment, slow() the time that has passed for what flies. ----
  let HITT = -1, AIRT = 0; // set each frame by the film: the time since the landing, as the picture shows it
  const HITP = [0, 0, 2], FALLG = 62;
  function tossed(x, z, n, k = 1) { // [height, how long in the air]
    if (HITT < 0) return 0; const d = hypot(x - HITP[0], z - HITP[2]), t = AIRT - d / 420; if (t <= 0) return 0; const v = k * (52 + 30 * n) * (0.35 + 0.65 * exp(-d / 110)), y = v * t - FALLG / 2 * t * t; return y > 0 ? y : 0;
  }
  // How dark it is under the T. rex: set by the film, a list of [x, z, radius].
  let SHADOWS = []; const shadeAt = (x, z) => { let k = 1; for (const [a, b, r, d] of SHADOWS) { const q = hypot(x - a, z - b); k = min(k, 1 - d * (1 - rise(q, r * 0.8, r * 1.15))); } return k; };
  function folk(L, o = {}) { // o.mood: 0 calm, 1 cheering, 2 looking up
    const mood = o.mood ?? 0, far = o.far || 200; for (const p of L) {
      const v = view([p.x, p.y + 1, p.z]); if (v[2] < 1 || v[2] > far || abs(v[0]) > v[2] * SX / cam.f + 3 || v[1] * cam.f / v[2] > SY + 60 || v[1] * cam.f / v[2] < -SY - 200 - 2 * cam.f / v[2]) continue; if (LITE && v[2] > 90 && p.n % 2) continue;
      const m = mood > 1 ? (p.a < mood - 1 ? 2 : p.a < 0.9 ? 1 : 0) : p.a < mood ? 1 : 0, up = tossed(p.x, p.z, p.a, 0.85), air1 = up > 0.1, w = clock * (4 + 3 * p.a) + p.n * 1.7, hop = m === 1 ? 0.28 * abs(sin(w)) : 0, tilt = air1 ? (p.a - 0.5) * 1.4 * min(1, AIRT * 2.2) : 0.05 * sin(w * 0.5), y = p.y + hop + up, R = mul(spin(1, p.yaw + (air1 ? (p.a - 0.5) * 2 * AIRT : 0)), spin(2, tilt)), k = shadeAt(p.x, p.z), dim = 0.25 + 0.75 * k;
      put(folkM[p.who * 3 + (air1 ? 1 : m)](), { o: [p.x, y, p.z], R, s: p.s, dim }); if (p.hat >= 0 && v[2] < 130) { const hu = tossed(p.x, p.z, p.a, 1.25) - up; put(HATS[p.hat](), { o: add([p.x, y, p.z], app(R, [0, 2.36 + (hu > 0 ? hu / p.s : 0), -0.06]), p.s), R: hu > 0.1 ? mul(R, turn3(AIRT * 3 * (p.a - 0.4), AIRT * 2, AIRT * 2.6 * (p.a - 0.5))) : R, s: p.s, dim }); }
    }
  }
  const lampsAt = lazy(() => { const out = []; for (let j = -6; j < 8; j++) for (const s of [-1, 1]) out.push([s * 21.6, j * LAMPZ + (s > 0 ? 0 : 22)]); return out; }), STALLS = [[-30.5, -46, 0], [30.5, -24, 1], [-30.5, -4, 2], [30.5, 30, 0], [-30.5, 40, 1], [30.5, 68, 2], [-30.5, 84, 0], [30.5, 108, 1], [-30.5, 124, 2], [30.5, -70, 2], [-30.5, -92, 1]];
  const GRABZ = 66, tilted = (x, z, n) => { const y = tossed(x, z, n); return y > 0.05 ? turn3((n - 0.5) * 1.1 * min(1.2, AIRT * 2), n * 0.8 * AIRT, (rnd(n * 9, 2) - 0.5) * 1.3 * min(1.2, AIRT * 2)) : ONE; };
  // Everything that stands on the avenue. high: seen from above the roofs (the town shows). lamp: where the grabbed post's head is.
  function avenue({ high = 0, grab = null, far = 420, glow1 = 1, tiles = false, cart = null, ropes = true } = {}) {
    if (!tiles) { newShadow(); } put(ROAD(), { haze: false, near: 2.5 }); const cz = cam.pos[2], cy = cam.pos[1];
    for (const r of ROWH) { if (abs(r.z - cz) > far) continue; if (!high && (r.z - cz) * cam.w[2] < -30 - r.w && abs(cam.w[2]) > 0.5) continue; put(house(r), { o: [r.s * HOUSEX, 0, r.z], dim: 0.35 + 0.65 * shadeAt(r.s * (HOUSEX - 4), r.z) }); }
    if (high) { for (const [x, z, k] of TOWN) put(CHUNKS[k](), { o: [x, 0, z], R: spin(1, k * PI / 2) }); for (let i = -7; i < 7; i++) for (let j = -7; j < 7; j++) put(PLAIN[plainAt(i, j)](), { o: [i * 1040, -0.4, j * 1040] }); }
    if (cy < 420) {
      for (const [x, z] of lampsAt()) { if (abs(z - cz) > 240 || x < 0 && (z === 110 || grab && z === GRABZ)) continue; const n = rnd(z, 1 + x), y = tossed(x, z, n, 0.55), R = tilted(x, z, n); put(LAMPM(), { o: [x, y, z], R }); const L = add([x, y, z], app(R, [0, 26.6, 0])); if (glow1 && seen(L, 0.94) > 0.2) fog(L, 10, '#ffb04a', 0.4 * glow1); }
      STALLS.forEach(([x, z, k], i) => { if (abs(z - cz) < 260) { const y = tossed(x, z, rnd(i, 3), 0.5); put(STALL[k](), { o: [x, 0.5 + y, z], R: mul(tilted(x, z, rnd(i, 3)), spin(1, x > 0 ? PI / 2 : -PI / 2)), dim: 0.35 + 0.65 * shadeAt(x, z) }); } });
      for (const s of [-1, 1]) for (let j = -4; j < 5; j++) if (abs(j * 44 - cz) < 200) put(FENCE(), { o: [s * 22.7, tossed(s * 22, j * 44 + 22, 0.3, 0.3), j * 44], dim: 0.4 + 0.6 * shadeAt(s * 20, j * 44 + 22) });
      // strings of lanterns: across the street where nothing large has to go up, and along both rows of houses
      if (ropes) for (const z of ROPES) { if (abs(z - cz) > 230) continue; for (let i = 0; i < 13; i++) { const u = (i + 0.5) / 13, x = lerp(-HOUSEX, HOUSEX, u), L = [x, ropeY(u) - 1.6 + tossed(x, z, rnd(i, z), 0.4), z + 0.9 * sin(clock * 1.1 + i + z)]; put(LANT[i % 5](), { o: L, R: spin(0, 0.2 * sin(clock * 1.1 + i)) }); if (glow1 && (!LITE || i % 2)) fog(L, 4.6, LCOL[i % 5], 0.42 * glow1); } cord(list(9, i => { const u = i / 8; return [lerp(-HOUSEX, HOUSEX, u), ropeY(u), z]; }), 0.14, W_.dark); }
      for (const s of [-1, 1]) for (let i = -14; i < 18; i++) { const z = i * 11 + 5, x = s * (HOUSEX - 2.2); if (abs(z - cz) > 170) continue; const L = [x, 29.5 - 2 * abs(sin(i * 1.571)) + tossed(x, z, rnd(i, s), 0.5), z]; put(LANT[(i + 20) % 5](), { o: L, R: spin(2, 0.15 * sin(clock + i)) }); if (glow1 && !LITE) fog(L, 4, LCOL[(i + 20) % 5], 0.34 * glow1); }
      if (cart) { put(CART(), { o: cart, R: cart[3] || ONE, dim: 0.4 + 0.6 * shadeAt(cart[0], cart[2]) }); }
    }
  }
  const cordM = new Mesh(600, 1200);
  // A string, hose or rope along points: never thinner than a phone can show.
  function cord(ps, r, m, n = 4, o = {}) { const M = cordM.clear(); M.use(m); const th = ps.map((p, i) => max(typeof r === 'number' ? r : r[i], (o.thin ?? 0.0011) * max(1, view(p)[2]) * 700 / cam.f)); M.tube(ps.map(p => sub(p, ps[0])), th, n); put(M, { o: ps[0], haze: o.haze ?? true }); }
  // Confetti: big paper, always falling where the party is. Everything on the ground jumps when the robot lands.
  const CONF = ['#ffcf3a', '#ff5a6a', '#4ad0c8', '#ff9ad0', '#7ad05a', '#fff4d8', '#8a7aff'].map(c => mat(c, { two: true, glow: 0.3 })), confM = CONF.map(() => new Mesh(420, 840));
  const FLAKES = lazy(() => list(LITE ? 420 : 820, i => ({ x: (rnd(i, 1) - 0.5) * 68, z: -95 + 250 * rnd(i, 2), n: rnd(i, 3), k: i % 7, s: 0.38 + 0.36 * rnd(i, 4) })));
  function confetti(u = 1, { lie = false, top = 46 } = {}) {
    for (const M of confM) M.clear(); CONF.forEach((m, k) => confM[k].use(m)); FLAKES().forEach((f, i) => {
      if (f.n > u) return; const sp = 4.5 + 4 * f.n, air1 = HITT >= 0 ? tossed(f.x, f.z, f.n, 1.5) : 0, y = lie ? 0.15 + air1 : (top + 4) * frac(rnd(i, 7) - clock * sp / (top + 4)) + 0.15, x = f.x + (lie ? 0 : 1.6 * sin(clock * 1.4 + i)), z = f.z + (lie ? 0 : 1.3 * cos(clock * 1.1 + i * 2)), v = view([x, y, z]); if (v[2] < 6 || v[2] > 190 || abs(v[0]) > v[2] * SX / cam.f + 1 || abs(v[1]) > v[2] * SY / cam.f + 1) return;
      const a = lie ? (air1 ? AIRT * 7 * (f.n + 0.4) : 0) + i : clock * (2 + 3 * f.n) + i, b = lie && !air1 ? 0 : a * 1.3, c = cos(a), s = sin(a), e = cos(b), g = sin(b), q = f.s * (1 + min(1.2, v[2] / 120)), A = [c * q, 0, s * q], B = [-s * e * q * 0.7, g * q * 0.7, c * e * q * 0.7], M = confM[f.k], i0 = M.n, N = [s * g, e, -c * g]; for (const [p, r] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) M.v(x + A[0] * p + B[0] * r, y + A[1] * p + B[1] * r, z + A[2] * p + B[2] * r, N[0], abs(N[1]), N[2]); M.q(i0, i0 + 1, i0 + 2, i0 + 3);
    }); for (const M of confM) { M.rad = 400; if (M.n) put(M); }
  }

  // ---- The sky: painted behind everything, on the page's own canvas. ----
  const STARS = list(110, i => [rnd(i, 1) * tau, 0.02 + 1.35 * rnd(i, 2), rnd(i, 3)]), farDir = (a, e) => [sin(a) * cos(e), sin(e), cos(a) * cos(e)];
  const toStage = d => { const z = dot(d, cam.w); return z > 0.04 ? [cam.x + cam.f * dot(d, cam.r) / z, cam.y - cam.f * dot(d, cam.u) / z] : null; };
  function sky(b, X, Y, { high = 0, moon = 1 } = {}) {
    const pitch = Math.asin(clamp(cam.w[1], -1, 1)), hz = clamp(cam.y + cam.f * Math.tan(clamp(pitch, -1.3, 1.3)), -4 * Y, 4 * Y), g = b.createLinearGradient(0, hz - 1500, 0, hz + 60); g.addColorStop(0, tint('#0d0a2c', '#0a1038', high)); g.addColorStop(0.55, tint('#2a1a5c', '#1c3070', high)); g.addColorStop(0.86, tint('#5a2d72', '#4668ac', high)); g.addColorStop(1, tint('#a8486c', '#8fb0dc', high)); b.fillStyle = tint('#' + HAZE.c.map(v => LUT[min(4095, v * 1024 | 0)].toString(16).padStart(2, '0')).join(''), '#7c94d2', rise(high, 0.86, 1)); b.fillRect(-X - 20, -Y - 20, 2 * X + 40, 2 * Y + 40); b.fillStyle = g; b.fillRect(-X - 20, -Y - 20, 2 * X + 40, clamp(hz + 24, -Y, Y) + Y + 20);
    b.fillStyle = '#fff4dc'; for (const [a, e, n] of STARS) { const p = toStage(farDir(a, e)); if (!p || abs(p[0]) > X || abs(p[1]) > Y) continue; b.globalAlpha = 0.25 + 0.6 * n; b.beginPath(); b.arc(p[0], p[1], 1 + 1.8 * n, 0, tau); b.fill(); } b.globalAlpha = 1;
    const m = toStage(MOON); if (m && moon) { const r = cam.f * 0.105; b.save(); b.globalCompositeOperation = 'lighter'; glow(b, m[0], m[1], r * 4.6, '#8fb4ff', 0.5); b.restore(); const q = b.createRadialGradient(m[0] - r * 0.3, m[1] - r * 0.3, r * 0.1, m[0], m[1], r); q.addColorStop(0, '#fffef4'); q.addColorStop(0.75, '#fdf0cc'); q.addColorStop(1, '#e8d4a4'); b.fillStyle = q; b.beginPath(); b.arc(m[0], m[1], r, 0, tau); b.fill(); b.fillStyle = 'rgba(190,160,110,.28)'; for (const [x, y, s] of [[-0.3, -0.2, 0.2], [0.25, 0.1, 0.26], [-0.1, 0.45, 0.16], [0.35, -0.42, 0.12]]) { b.beginPath(); b.arc(m[0] + x * r, m[1] + y * r, s * r, 0, tau); b.fill(); } }
  }
  // ---- The light: down in the street everything glows from below, up there the moon does it all. h is 0 in the street, 1 above the clouds. ----
  function night(h = 0, dimmed = 0) {
    const k = 1 - 0.35 * dimmed; LT = { up: [lerp(0.2, 0.34, h) * k, lerp(0.2, 0.42, h) * k, lerp(0.38, 0.72, h) * k], down: [lerp(0.62, 0.2, h), lerp(0.36, 0.27, h), lerp(0.24, 0.5, h)], lamps: [lamp(MOON.map(v => v * 9000), h > 0.5 ? '#dfe9ff' : '#cdd8ff', lerp(0.5, 1.0, h) * k, 1e7)] };
    HAZE = { c: [lerp(0.16, 0.05, h), lerp(0.075, 0.08, h), lerp(0.24, 0.24, h)], from: lerp(150, 500, h), k: lerp(0.0016, 0.00016, sqrt(h)) };
  }
  // ---- The sea of clouds, at CLOUDY: round heaps with the hole in them that the robot went up through. ----
  const CLOUDY = 2600, M_CLOUD = mat('#98a8dc', { sh: SHEEN.velvet, sc: [0.2, 0.26, 0.42] });
  const GAP = [262, 580, 150];
  const HEAPS = (() => { const out = []; for (let i = -24; i < 25; i++) for (let j = -24; j < 25; j++) { const q = max(abs(i), abs(j)), step = 92; if (q > 14 && (i + j) % 2) continue; const k = i * 50 + j, x = (i + 0.9 * (rnd(k, 1) - 0.5)) * step * (1 + q * q * 0.0026), z = (j + 0.9 * (rnd(k, 2) - 0.5)) * step * (1 + q * q * 0.0026), d = hypot(x, z), r = (62 + 62 * rnd(k, 3)) * (1 + q * q * 0.0042); if (d < 96 + r * 0.75 || hypot(x - GAP[0], z - GAP[1]) < GAP[2] + r * 0.8) continue; out.push([x, z, r, (rnd(k, 4) - 0.65) * 46 - (z > 10 && z < 420 && abs(x) < 420 ? 112 : 0) + 26 * sin(x * 0.006) * cos(z * 0.005) - (d < 320 ? 12 : 0)]); } return out; })();
  const CLOUDSEA = lazy(() => mesh(M => { // a skin over all heaps: for each corner the highest heap there
    const n = LITE ? 74 : 116, R = 5200, at = i => { const u = i / n * 2 - 1; return sign(u) * pow(abs(u), 2.05) * R; }, cell = new Map(), C0 = 260; for (const h of HEAPS) for (let a = floor((h[0] - h[2]) / C0); a <= floor((h[0] + h[2]) / C0); a++) for (let b = floor((h[1] - h[2]) / C0); b <= floor((h[1] + h[2]) / C0); b++) { const k = a * 999 + b; (cell.get(k) || cell.set(k, []).get(k)).push(h); }
    M.use(M_CLOUD); const idx = new Int32Array((n + 1) * (n + 1)).fill(-1); for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const x = at(i), z = at(j); let y = -90, N = [0, 1, 0]; for (const h of cell.get(floor(x / C0) * 999 + floor(z / C0)) || []) { const dx = x - h[0], dz = z - h[1], q = h[2] * h[2] - dx * dx - dz * dz; if (q > 0) { const e = sqrt(q), yy = e * 0.82 + h[3]; if (yy > y) { y = yy; N = norm([dx, e * 1.2 + 6, dz]); } } } const d = hypot(x, z); if (y < -80 && (d < 210 || hypot(x - GAP[0], z - GAP[1]) < GAP[2] + 120)) continue; const b = 5 * sin(x * 0.09 + z * 0.05) * cos(z * 0.08) + 2.5 * sin(x * 0.21) * sin(z * 0.19); idx[j * (n + 1) + i] = M.v(x, y + b, z, N[0] + 0.1 * cos(x * 0.09), N[1], N[2] - 0.1 * sin(z * 0.08)); }
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = idx[j * (n + 1) + i], b = idx[j * (n + 1) + i + 1], c = idx[(j + 1) * (n + 1) + i + 1], d = idx[(j + 1) * (n + 1) + i]; if (min(a, b, c, d) < 0) continue; M.q(a, d, c, b); }
  }));
  const HEAP = made(M => { M.use(M_CLOUD); M.ball(O3, 1, some(26, 0.7)); });
  function clouds({ dent = 0, t = 0 } = {}) {
    HAZE.k *= 1.9; put(CLOUDSEA(), { o: [0, CLOUDY, 0], haze: false }); HAZE.k /= 1.9;
    // loose heaps round the hole, drawn in again where the robot has passed
    for (let i = 0; i < 16; i++) { const a = i / 16 * tau + rnd(i, 2); if (abs(sin(a) - 0.05) < 0.28) continue; const fr = sin(a) > 0.3 ? 1 : 0, r = 128 + 40 * rnd(i, 3) + dent * 46 + fr * 40, s = (34 + 24 * rnd(i, 4)) * (1 + 0.5 * fr); put(HEAP(), { o: [r * cos(a), CLOUDY - 6 - 74 * fr + 12 * rnd(i, 5) + 3 * sin(clock * 0.5 + i) - dent * 14, r * sin(a)], s: [s, s * 0.8, s] }); }
    if (cam.pos[1] > CLOUDY + 300) for (let i = 0; i < 18; i++) { const a = i / 18 * tau, r = GAP[2] + 54 + 26 * rnd(i, 6), s = (52 + 30 * rnd(i, 7)) * (LITE ? 1.4 : 1); put(HEAP(), { o: [GAP[0] + r * cos(a), CLOUDY - 14 + 16 * rnd(i, 8), GAP[1] + r * sin(a)], s: [s, s * 0.75, s] }); }
  }
  // Single clouds to fly past, on the way up and on the way down: [x, y, z, size].
  const LOOSE = list(26, i => { const a = rnd(i, 1) * tau, r = 190 + 330 * rnd(i, 2); return [r * cos(a), 520 + 1950 * rnd(i, 3), r * sin(a), 50 + 60 * rnd(i, 4)]; });
  function loose(u = 1) { if (u <= 0) return; LOOSE.forEach(([x, y, z, s], i) => { if (abs(y - cam.pos[1]) > 1500) return; for (let k = 0; k < 4; k++) { const q = u * s * (0.62 + 0.4 * rnd(i * 5 + k, 2)); put(HEAP(), { o: [x + (k - 1.5) * s * 0.72, y + q * 0.25 * (k % 2), z + (rnd(i + k, 3) - 0.5) * s], s: [q, q * 0.72, q] }); } }); }
  // ---- The season key, its star the valve's wheel. Its own units: a hundredth of the drawing, the star round the origin, the blade along -z... ----
  const KSC = 0.025, KY = 124, KEYTEX = lazy(() => texture(256, 256, g => { const k = 256 / 244; g.scale(k, k); g.translate(2, -2); g.fillStyle = '#E0A823'; g.fillRect(-4, 0, 256, 256); const q = g.createRadialGradient(100, 96, 10, 120, 124, 124); q.addColorStop(0, '#f6cf6a'); q.addColorStop(0.6, '#E0A823'); q.addColorStop(1, '#a87a16'); g.fillStyle = q; g.fillRect(-4, 0, 256, 256); g.lineJoin = 'round'; for (const s of ['M62 104 Q76 70 120 64 Q152 62 178 74 L186 92 L172 90 L166 100 L158 92 L150 102 L142 94 L134 104 L126 96 L118 106 Q88 108 70 120 Z', 'M78 132 Q108 122 132 124 L140 134 L148 126 L156 136 L164 128 L172 142 Q142 160 96 154 Z']) { const p = new Path2D(s); g.strokeStyle = '#5a1a18'; g.lineWidth = 7; g.stroke(p); g.fillStyle = '#D9433A'; g.fill(p); } g.fillStyle = '#fffbe9'; g.beginPath(); g.arc(108, 80, 5.5, 0, tau); g.fill(); for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(84 + i * 18, 190, 6, 0, tau); g.fill(); } }));
  const KEYM = lazy(() => mesh(M => { const n = 144, out = list(n, i => { const a = i / n * tau, k = ((a + PI / 2) / tau * 16 % 1 + 1) % 1, r = 90 + 28 * (1 - k); return [r * cos(a) * KSC, -r * sin(a) * KSC]; }).reverse(), uv = ([x, y]) => [(x / KSC + 122) / 244, (-y / KSC + 122) / 244], st = metal('#e2e6ea', 1.2); M.use(mat('#ffffff', { tex: KEYTEX(), glow: 0.16, sh: SHEEN.satin, sc: [0.5, 0.5, 0.5] })); for (const f of [1, -1]) { const P = new Mesh(); P.use(M.G[0].m); P.plate(out, -0.36, 0, { bevel: 0.12, back: false, uv, side: st }); M.put(P, O3, f > 0 ? spin(1, PI) : ONE); }
    M.use(metal('#c8ccd0', 1.2)); const b = (x0, x1, y0, y1, z) => M.box(x0 * KSC, y0 * KSC, -z, x1 * KSC, y1 * KSC, z); b(-24, 24, -150, -104, 0.34); M.use(metal('#f0c050', 1.4)); b(-15, 12, -410, -148, 0.22); for (let i = 0; i < 4; i++) b(-28 + 4 * (i % 2), -14, -300 - 30 * i, -284 - 30 * i, 0.22); b(10, 28, -388, -160, 0.18); }));
  // The valve in the robot's fist: a bar to hold, a brass ball with five nozzles, a barrel for the key, a socket for the hose.
  // Its own frame: y up the bar, the barrel looks along z.
  const VY = 3.7, BARZ = 4.1, KEYOUT = 3.5, VALVE = made(M => { M.use(R_.dark); M.lathe([[0.55, -3.2], [0.72, -2.9], [0.72, 2.2], [0.9, 2.5]], 12); M.use(W_.brass); M.lathe([[0.9, -3.9], [1.15, -3.7], [1.15, -3.1], [0.7, -2.9]], 12); M.ball([0, VY, 0], 1.75, some(20, 0.8), [1, 0.9, 1]); M.lathe([[1.5, 0.6], [1.15, 1.4], [1.12, BARZ - 0.8], [1.45, BARZ - 0.7], [1.45, BARZ], [0.62, BARZ + 0.02]], some(18, 0.8), [0, VY, 0], [0, 0, 1], { shut: [1, 0] }); M.use(W_.dark); M.lathe([[0.62, BARZ], [0.6, BARZ - 1.2], [0.01, BARZ - 1.2]], 14, [0, VY, 0], [0, 0, 1], { shut: [0, 0] }); M.use(W_.brass); for (let i = 0; i < 5; i++) { const d = NOZ[i]; M.lathe([[0.42, 1.2], [0.42, 2.3], [0.55, 2.35], [0.55, 2.7]], 9, [0, VY, 0], d); } });
  const NOZ = list(5, i => norm([sin(i / 5 * tau) * 0.75, 1, cos(i / 5 * tau) * 0.75 - 0.15])), KEYBACK = mul(spin(2, -PI / 2), spin(0, PI / 2));
  // v: { o, R }; turn: how far the key has gone round; out: how far it still has to go in (0 is home).
  function valve(v, { turned = 0, out = 0, key = true } = {}) {
    put(VALVE(), v); const c = { o: add(v.o, app(v.R, [0, VY, BARZ + KEYOUT + out])), R: mul(v.R, mul(spin(2, turned), KEYBACK)) }; if (key) put(KEYM(), c); return c;
  }
  const nozzle = (v, i) => add(v.o, app(v.R, add([0, VY, 0], NOZ[i], 2.6)));
  const STRC = { S: lazy(() => vinyl('#8fc4ff', 0.8, { glow: 0.12 })), T: lazy(() => vinyl('#ffb0d4', 0.8, { glow: 0.12 })), P: lazy(() => vinyl('#c8a0ff', 0.8, { glow: 0.12 })), R: lazy(() => vinyl('#a8f0a0', 0.8, { glow: 0.12 })), X: lazy(() => vinyl('#ff8a70', 0.8, { glow: 0.12 })) };
  // A string from a to b, slack by sag; lumps of gas run along it while gas is on (0 to 1), one every 7 units of its length.
  function string(k, a, b, { sag = 0, gas = 0, r = 0.3, wind = O3 } = {}) {
    const L = hypot(...sub(b, a)), n = gas > 0.01 ? (LITE ? 30 : 44) : sag > 0.5 ? 14 : 8, near = gas > 0.01 ? min(1, 60 / L) : 1, ps = [], rs = []; for (let i = 0; i <= n; i++) { const u = gas > 0.01 ? (i < n * 0.8 ? i / (n * 0.8) * near * 0.999 : lerp(near * 0.999, 1, (i - n * 0.8) / (n * 0.2))) : i / n, q = 4 * u * (1 - u); ps.push(add([lerp(a[0], b[0], u), lerp(a[1], b[1], u) - sag * q, lerp(a[2], b[2], u)], wind, q)); rs.push(r * (1 + 2.6 * gas * max(0, sin(u * L * 0.5 - clock * 11)) ** 3)); } cord(ps, rs, STRC[k](), 5, { thin: 0.0017 });
  }

  // ---- The story. One clock T; the acts meet at 44 and 76. ----
  const ACT2 = 44, ACT3 = 76, TURN = 13.3, SHUT = 40.3, POP = 46.5, GRAB = 49.2, SLIP = 53, BITE = 87, DROP = 89.7, LAND = 102.6, END = 107.2;
  const LIFT = route([[53, [5]], [54.4, [13]], [56, [29]], [58, [54]], [60, [84]], [62, [136]], [64, [270]], [66, [620]], [68, [1250]], [70, [2040]], [71.5, [2500]], [73, [2655]], [76, [2692]], [86.9, [2692]], [87.15, [2672]], [87.6, [2682]], [88.16, [2682]], [88.3, [2664]], [88.5, [2671]], [88.75, [2668]], [89.7, [2668]], [90.5, [2630]], [92, [2480]], [95, [2050]], [97, [1560]], [99, [860]], [100.9, [90]]]), high = T => T > 100.9 && T < LAND ? 640 * (1 - go(T, 100.9, LAND) ** 1.12) : T >= LAND ? 0 : LIFT(T)[0];
  const WALKZ = route([[0, [-62]], [1, [-57]], [4.2, [-34]], [5.2, [-31]], [7, [-29]], [8, [-24]], [10, [-10]]]);
  // Where its feet would be if it stood straight, and how it is turned.
  const baseAt = T => { if (T < 10) return [lerp(0, -3.2, hold(T, 3.6, 4.8, 7, 8.4)), 0, WALKZ(T)[0]]; if (T < 41) return [0, 0, 0]; const z = T < GRAB ? route([[41, [0]], [43.6, [3]], [46, [24]], [48, [47]], [GRAB, [60]]])(T)[0] : kf(T, GRAB, 60, 51, 66, SLIP, 70, 58, 60, 66, 0), x = kf(T, 41, 0, 45, 2, 48, -3, GRAB, -8, SLIP, 3, 57, 0); return [x, T < SLIP ? kf(T, 43, 0, 44.4, 0.6, 46, 0.4, 48, 2.2, GRAB, 2.4, 51.5, 4.6, SLIP, 5) : high(T), z]; };
  // A careful walk: the feet stand still on the stones while the body passes over them.
  function steps(d, step, lift) { return [0, 1].map(k => { const u = frac(d / (2 * step) + k * 0.5 + 0.25), w = u < 0.5 ? step * (0.5 - u * 2) : step * (-0.5 + (soft((u - 0.5) * 2)) * 1), y = u < 0.5 ? 0 : lift * sin((u - 0.5) * 2 * PI); return [w, y, u < 0.5 ? 0 : sin((u - 0.5) * 2 * PI)]; }); }
  const HANG = [8.6, 57, 0.8], POLEHOLD = [0, -0.34, 1.05];
  const swing = (T, a, w = 1, p = 0) => a * sin(T * w + p);
  function robotAt(T) {
    const o = baseAt(T), P = { hip: [0, 23.5, 0], lean: 0, twist: 0, roll: 0, head: [0, 0.04, 0], eye: [0, 0], toe: [0, 0], foot: null }; let R = ONE;
    const hang = kf(T, 42.6, 0, 44.6, 0.75, 46, 0.6, 48, 1, 200, 1) * (T < LAND ? 1 : 0), up = kf(T, 15, 0, 20, 0.06, 30, 0.16, 38, 0.28, 41, 0.34, 43, 1);
    let HH = mid(STANDV.o, HANG, up), rf = norm(mid([-1, 0.04, 0.25], [-0.72, 0.62, 0.15], up)), rd = norm(mid([-0.25, 0, -1], [-0.15, 0, -1], up)), left = null, late = null, feet = [[-3.9, 2.9, 0], [3.9, 2.9, 0]];
    if (T < 10) { // the walk: knees high, toes first, eyes on the lamps and on the people
      const s = steps(o[2] + 62, 8.5, 6.4), v = (WALKZ(T + 0.1)[0] - WALKZ(T - 0.1)[0]) / 0.2, k = min(1, v / 3); feet = s.map(([z, y], i) => [(i ? 1 : -1) * 3.9, 2.9 + y * k, z * k + (i ? 0.6 : -0.6) * (1 - k)]); P.toe = s.map(q => 0.35 * q[2] * k); const ph = (o[2] + 62) / 17 * tau; P.hip = [0.9 * sin(ph) * k, 23 + 0.7 * cos(ph * 2) * k - 0.3, 0]; P.roll = 0.05 * sin(ph) * k; P.twist = 0.1 * sin(ph) * k - 0.16 * hold(T, 3.6, 4.6, 7, 8);
      HH = [11.6 + 0.6 * sin(ph), 46.4 + 0.7 * cos(ph * 2), 9]; rf = norm([-1, 0.04, 0.25]); rd = norm([-0.25, 0, -1]); const l = hold(T, 4.2, 5, 6.9, 7.7); P.head = [kf(T, 0, 0.1, 1.4, -0.28, 3, 0.25, 4.3, -0.72, 6.9, -0.72, 7.9, 0.75, 9.4, 0.8), kf(T, 0, 0.1, 1.4, 0.32, 3, 0.3, 4.3, 0.2, 7, 0.24, 8, 0.28), 0.05 * sin(ph)]; P.eye = [kf(T, 4, 0, 4.5, -0.5, 7, -0.4, 7.8, 0.5), 0.1 - 0.5 * l];
      // it has brushed a lamp, and holds it still with one finger
      const tip = sub([-21.6, 27.5 + 0.5 * swing(T, 1, 9) * (T < 5.3 ? 1 : 0), -22], o), rest1 = [-13.5, 24 + 2 * sin(ph), 3 + 4 * sin(ph) * k]; left = { p: mid(rest1, add(tip, [1.6, 0, -3.2]), l), f: norm(mid([0, -1, 0.15], [-0.35, 0.05, 0.9], l)), d: norm(mid([1, 0, 0], [-0.5, -0.7, 0], l)), g: blend(GRIP.rest, GRIP.point, l), elbow: [-1, -0.3, -0.2] };
    } else if (T < 41) {
      const sh = kf(T, 15, 0, 17, 1, 38, 1, 40, 0); P.hip = [0.5 * swing(T, sh, 0.7), 23.5 + 0.25 * swing(T, 1 - go(T, 39, 41), 1.3), 0]; P.roll = 0.02 * swing(T, sh, 0.7) - 0.05 * up; P.twist = 0.2 * (kf(T, 10, 1, 15.2, 1, 17, 0) + kf(T, 38.4, 0, 39.4, 1, 40.9, 1, 41, 0.9));
      const look1 = kf(T, 10, 0.7, 11, 0.62, 12.6, 0.35, 15, 0.45, 16.4, 0.1, 19, 0.35, 22, 0.5, 24.5, 0, 28, -0.25, 31, 0.1, 36, 0, 39, 0.28, 40.6, 0.3, 41, 0); P.head = [look1, kf(T, 10, 0.34, 11.4, 0.2, 12.6, 0.06, 15, 0.1, 17, -0.3, 19.4, -0.05, 22, -0.3, 25, -0.5, 30, -0.62, 36, -0.66, 38.6, -0.62, 39.4, 0.05, 40.6, 0.1, 41, 0.5), 0.06 * swing(T, sh, 0.5)]; P.eye = [0.25 * swing(T, 1, 0.9), kf(T, 16, 0, 19, 0.5, 38, 0.6, 39, 0)];
      const c = keyPlace(T); if (T < 15.4 || T > 38.6) { const on = T < 15.4 ? kf(T, 10, 1, 14.5, 1, 15.3, 0) : kf(T, 38.7, 0, 39.5, 1, SHUT + 0.6, 1, 41, 0), a = -PI / 2 - 1.05; left = onKey(c, a, on, T); } else left = { p: [kf(T, 15.3, -13, 17, -14.5, 37, -14.5, 38.5, -13), kf(T, 15.3, 26, 24, 25, 28, 43, 34, 42, 37.5, 26), kf(T, 15.3, 5, 28, 8, 37, 5)], f: norm(kf(T, 15.3, [0, -1, 0.2], 24, [0, -1, 0.2], 28, [0.2, 1, 0.3], 34, [0.2, 1, 0.2], 37.5, [0, -1, 0.2])), d: norm(kf(T, 15.3, [1, 0, 0], 24, [1, 0, 0], 28, [0.4, 0, 1], 34, [0.4, 0, 1], 37.5, [1, 0, 0])), g: blend(GRIP.rest, GRIP.wide, kf(T, 24, 0, 27, 1, 35, 1, 37, 0)), elbow: [-1, kf(T, 15.3, -0.7, 17, -0.4, 37, -0.4, 38.5, -0.7), 0.1] };
      const tip = kf(T, 38, 0, 40, 0.3, 41, 0.45); feet = feet.map(f => [f[0], 2.9 + 1.5 * tip, f[2]]); P.toe = [tip, tip * 0.8]; P.hip[1] += 1.3 * tip;
    } else if (T < LAND) {
      const tiptoe = kf(T, 41, 1, 44, 1, 48, 1, GRAB, 0), d = o[2], s = steps(d, 5.2, 4), walk = kf(T, 42.8, 0, 43.6, 1, 47.3, 1, 48, 0), air1 = 1 - kf(T, 41, 1, 47.4, 1, 48.6, 0);
      const kick = kf(T, SLIP - 0.4, 0.2, SLIP + 0.2, 1, 55, 1, 56.4, 0.12, 60, 0.15, 66, 0.3, 74, 0.25, 82, 0.3, 84.5, 0.16, BITE, 0, DROP, 0, 90.6, 0.8, 96, 1), calm = kf(T, 55.4, 0, 56.6, 1, 60, 1, 62, 0), w = T * lerp(6.5, 2.1, unit(1 - kick * 1.2));
      const fly = [[-3.6, 3.4 + 3.4 * kick * (0.6 + sin(w)), 5.5 * kick * sin(w) - 1.2], [3.6, 3.4 + 3.4 * kick * (0.6 + sin(w + PI)), 5.5 * kick * sin(w + PI) + 1.2]], cross1 = [[1.5, 3, 1.6], [-1.2, 3.6, 4.2]], held = T > BITE - 0.6 && T < DROP + 0.8 ? kf(T, BITE - 0.6, 0, BITE, 1, DROP + 0.2, 1, DROP + 0.8, 0) : 0;
      feet = [0, 1].map(k => { const g = [(k ? 1 : -1) * 3.9, 2.9 + kf(T, 41, 0.67, 42, 1.5) + s[k][1] * walk, s[k][0] * walk], a = mid(mid(fly[k], cross1[k], calm), [(k ? 1 : -1) * 3.7, 2.7, 0.2], held); return mid(g, a, air1); }); P.toe = [0, 1].map(k => lerp(0.45, 0.55 - 0.2 * kick * sin(w + k * PI), air1) * (1 - held)); P.hip = [0, 23.5 + kf(T, 41, 0.58, 42, 0.9) * (1 - air1), 0]; P.twist = kf(T, 41, 0.18, 42.4, 0); P.roll = kf(T, 41, -0.017, 42, 0);
      // left arm: out for balance, round the lamp post, beating the air, a small wave, and then round its own other arm
      const bal = { p: [-21 + swing(T, 1.5, 5), 41 + swing(T, 5, 4.3), 3 + swing(T, 3, 3.7)], f: norm([-1, 0.3 * sin(T * 4.3), 0.2]), d: [0, -1, 0], g: GRIP.wide }, wave = { p: [-16.5 + 2 * sin(T * 7), 50, 5], f: norm([-0.35 + 0.5 * sin(T * 7), 1, 0.15]), d: [0.1, 0, 1], g: GRIP.flat }, hug = { p: [3.2, 34.5, 8.6], f: norm([1, 0.35, 0.05]), d: [0, 0, -1], g: GRIP.jar }, rest1 = { p: [-12.6, 25 + swing(T, 0.6, 1.1), 1.5 + swing(T, 2, 1.1)], f: [0, -1, 0.15], d: [1, 0, 0], g: GRIP.rest };
      const one = (a, b, u) => ({ p: mid(a.p, b.p, u), f: norm(mid(a.f, b.f, u)), d: norm(mid(a.d, b.d, u)), g: blend(a.g, b.g, u), elbow: [-1, -0.2, -0.2] }); left = T < 42.4 ? one({ p: [-13, 26, 5], f: norm([0, -1, 0.2]), d: [1, 0, 0], g: GRIP.rest }, bal, kf(T, 41, 0, 42.4, 1)) : bal; if (T > GRAB - 0.9 && T < SLIP + 0.3) { const u = kf(T, GRAB - 0.9, 0, GRAB, 1, SLIP, 1, SLIP + 0.3, 0); late = (R9, o9) => { const q = back(R9, sub(lampTop(T), o9)); P.hands[0] = one(bal, { p: add(q, [1.2, -1.4, -0.4]), f: norm([-0.9, 0.1, 0.5]), d: norm([-0.3, -1, 0.1]), g: GRIP.jar }, u); }; } if (T > 54.8 && T < 63) { const a = one(bal, wave, kf(T, 54.8, 0, 56, 1)); left = one(a, hug, kf(T, 58.8, 0, 60.4, 1)); } else if (T >= 63 && T < DROP) left = one(hug, rest1, kf(T, 74, 0, 76, 1, 85.9, 1, 86.7, 0)); else if (T >= DROP) left = one(one(hug, { p: [-17, 54 + swing(T, 2, 9), 1 + swing(T, 3, 7)], f: norm([-0.3, 1, 0.1]), d: [0, 0, 1], g: GRIP.wide }, kf(T, DROP, 0, DROP + 0.5, 1)), hug, 0);
      P.head = T < 62 ? [kf(T, 41, 0, 42, -0.1, 44, 0.3, 46, -0.3, 47.8, -0.9, 53, -0.8, 54.4, 0, 56, -0.35, 58.6, -0.3, 60, 0), kf(T, 41, 0.5, 43.6, 0.5, 45, 0.15, 47, 0.3, GRAB, 0.45, SLIP, 0.55, 54.6, -0.2, 56, 0.35, 58.4, 0.3, 60, 0.6, 62, 0.62), swing(T, 0.06 * go(T, 41, 42), 1.4)] : T < BITE ? [kf(T, 62, 0, 74, 0, 76.6, -0.2, 78.2, 0.55, 79.6, 0.5, 81, -0.25, 84.6, -0.1, 85.8, 0.3), kf(T, 62, 0.62, 74, 0.5, 76.6, -0.12, 78.2, 0, 79.6, 0.05, 80.4, -0.4, 84.6, -0.3, 85.6, 0.2, 86.4, 0.62), 0.04 * sin(T)] : [kf(T, BITE, 0.3, 88.1, 0, 88.5, 0, 88.9, 0.1, DROP, 0.1, 92, 0.2), kf(T, BITE, 0.62, 87.2, -0.3, 87.9, 0.62, 88.7, 0.62, 89.1, 0, DROP, -0.02, 90.2, -0.5, 92.4, 0.5), 0.1 * swing(T, T > DROP ? 1 : 0, 8)];
      P.eye = [0.12 * sin(T * 1.3), kf(T, 60, 0, 61, -0.45, 74, -0.45, 76, 0, 86, 0, 86.4, -0.6, 88.7, -0.6, 89, 0.1)];
      const sway = T < 54 ? kf(T, 46, 0, 48, 0.06, GRAB, 0.14, 51.4, 0.34, SLIP, 0.4, 54, 0) : 0.09 * kf(T, 54, 2, 57, 0.8, 76, 0.55, 86.6, 0.3, BITE, 0, DROP, 0, 91, 1.4, 101.4, 0.9) * sin((T - 54) * 1.35), pitch = kf(T, GRAB, 0, 51.4, 0.3, SLIP, 0.34, 54.4, -0.1, 56, 0) + 0.06 * kf(T, 76, 0, 78, 1, 85, 0.6, 86.5, 0) * sin(T * 1.9) + 0.07 * sin(T * 2.3) * kf(T, DROP, 0, 91, 1); R = mul(spin(2, sway * hang), spin(0, pitch * hang)); P.gold = T > BITE;
    } else { // home
      const u = T - LAND, c = 1 - exp(-u * 16); P.hip = [0, lerp(20, 12.6, c), -1.5]; P.lean = 0.42 * c; P.roll = -0.12 * c; feet = [[-7.2, 2.9, 3.4], [7.4, 2.9, -2.6]]; P.toe = [0, 0]; P.head = [0, -0.34 * c, 0.04]; P.gold = true; left = { p: [-11, 2.9, 12], f: norm([0.25, -0.35, 1]), d: norm([0, -1, -0.3]), g: GRIP.fist, elbow: [-1, 0.3, -0.3] }; HH = [11.5, 45, 1.5]; rf = norm([-0.8, 0.5, 0.2]); rd = norm([-0.15, 0, -1]);
    }
    let oo = o; if (hang > 0) { const q = HANG; oo = sub(add(o, q), app(R, q)); }
    P.head = [P.head[0] + 0.5 * P.eye[0], clamp(P.head[1] - 0.45 * P.eye[1], -0.8, 0.8), P.head[2]]; { const s = kf(T, 10, 0, 12.2, 1.1, 13.2, 1.1, 15, 0, 37.6, 0, 39, 1.3, 40.6, 0.9, 42, 1.8, 47.6, 2, GRAB, 2.6, SLIP, 2.6, 54.2, 2.9, 55.6, 0, 59.6, 0, 60.6, 1.8, 74, 1.4, 77, -0.8, 85.6, -0.6, 86.4, 2.4, 88.5, 1.6, 89, 0, DROP, 0.4, 90.1, 2.6, 101, 2.4); P.shrug = [s, s * 0.6]; }
    P.foot = feet; P.knee = feet.map((f, k) => { const s = k ? 1 : -1, top = add(P.hip, [3.4 * s, 0, 0.2]); return bendy(top, f, 11.8, 9.6, [s * (T >= LAND ? 0.7 : 0.16), 0, 1])[0]; }); P.hands = [left, { p: HH, hold: POLEHOLD, f: rf, d: rd, g: GRIP.pole, elbow: T >= LAND ? [1, 0, -0.3] : [1, -0.5, -0.1] }]; late?.(R, oo); return { pl: { o: oo, R }, P };
  }
  // ---- The valve sits in the fist; the key goes in, round, and round again. ----
  const keyTurn = T => T < 30 ? PI * soft(go(T, TURN, TURN + 1.15)) : T < DROP ? PI * (1 - soft(go(T, SHUT - 0.7, SHUT + 0.1))) : 0, keyOut = T => T < 12.9 ? kf(T, 10, 8.5, 11.3, 6.6, 12.1, 6.4, 12.75, 0) : 0;
  const STANDV = { o: [12, 38.2, 12], R: ONE };
  // The valve's own place while the robot stands still and both hands are at it.
  function keyPlace(T) { const up = kf(T, 15, 0, 20, 0.06, 30, 0.16, 38, 0.28, 41, 0.34, 43, 1), h = handAt({ side: -1, s: 2.5, p: mid(STANDV.o, HANG, up), hold: POLEHOLD, f: norm(mid([-1, 0.04, 0.25], [-0.72, 0.62, 0.15], up)), d: norm(mid([-0.25, 0, -1], [-0.15, 0, -1], up)) }); return valveOf(h, T); }
  function valveOf(h, T) { const y = app(h.R, [-1, 0, 0]), z0 = [-0.99, 0, 0.12]; return { o: h.w(POLEHOLD), R: frame(norm(sub(z0, y.map(v => v * dot(z0, y)))), y) }; }
  function onKey(v, a, on, T) { // the left hand closes round the star from in front, and turns with it
    const c = add(v.o, app(v.R, [0, VY, BARZ + KEYOUT + keyOut(T)])), ax = app(v.R, [0, 0, 1]), KR = mul(v.R, mul(spin(2, keyTurn(T)), KEYBACK)), h = pinching(add(c, ax, 2.5), app(KR, [0, 0, -1]), ax.map(x => -x), 1, {}); return { ...h, R: null, p: mid([-13, 26, 5], add(h.p, ax, (1 - on) * 3), on), hold: h.hold.map(x => x * on), f: norm(mid([0, -1, 0.2], h.f, on)), d: norm(mid([1, 0, 0], h.d, on)), g: blend(GRIP.rest, h.g, on), elbow: [-1, -0.7, 0.1] };
  }
  const GRIPKEY = [0.34, 0.78, 0.32, 0.82, 0.36, 0.84, 0.42, 0.84, 0.3, 0.55, 0.45];
  // The head of the lamp it takes hold of: straight, drawn up and over, and then ringing like a fork.
  const LAMP0 = [-21.6, 0, GRABZ], lampTop = T => { const a = [-21.6, 26.6, GRABZ], b = kf(T, GRAB, a, 51.4, [-13, 29, 70], SLIP, [-7.5, 27.5, 74]); if (T < SLIP) return b; const u = T - SLIP, w = exp(-u * 1.1) * cos(u * 15), q = mid(a, [-9, 26.5, 73], w); return q; };
  // ---- The five. Each pulls its own way from the fist, and they push each other for room; nobody waits for a turn. ----
  const S4 = 1.4, XS = 1.75, SIZE4 = route([[15.2, [0.15]], [18, [0.3]], [21, [0.56]], [24, [0.92]], [27, [1.25]], [29.5, [S4]]]), SIZEX = route([[16, [0.16]], [22, [0.2]], [25, [0.36]], [28, [0.72]], [31, [1.15]], [34, [1.45]], [36, [XS]]]), LEN = { S: [19, 104], T: [21, 106], P: [26, 184], R: [24, 178] }, DIR = { S: [-0.66, 1, 0.12], T: [0.66, 1, 0.16], P: [-0.42, 1, -0.3], R: [0.44, 1, -0.24] }, YAW = { S: -0.8, T: 0.85, P: 0.5, R: -0.5, X: 0.3 };
  const XWAY = route([[15, [7, -14, 2]], [17, [7, -13.5, 2]], [20, [11, -4, 3]], [22.5, [14, 20, -6]], [25, [6, 46, -36]], [28, [2, 92, -84]], [31, [0, 190, -96]], [33.5, [0, 246, -66]], [36, [0, 206, -44]], [41, [0, 208, -44]], [53.5, [0, 214, -40]], [60, [0, 240, -36]], [66, [0, 318, -14]]]);
  // Its dive: round past the moon, down beside the others, under the boots, and up with its mouth open.
  const BX = 30.5 * XS, BYY = -81 - 80.4 * XS, DIVE = route([[80.2, [0, 318, -14, 0.3, 0, 0]], [81.6, [95, 250, -110, 0.9, 0.5, 0.3]], [83, [176, 90, -130, 1.2, 1.1, 0.2]], [84.2, [150, -120, -70, 1.5, 1.0, 0]], [85.2, [80, -290, -16, 1.571, -0.5, 0]], [85.9, [BX + 3, BYY - 104, 0, 1.571, -1.45, 0]], [86.5, [BX, BYY - 66, 0, 1.571, -1.571, 0]], [BITE - 0.04, [BX, BYY - 1, 0, 1.571, -1.571, 0]], [BITE, [BX, BYY, 0, 1.571, -1.571, 0]], [87.45, [BX, BYY - 0.4, 0, 1.571, -1.571, 0]], [87.95, [BX + 14, BYY - 62, 4, 1.571, -1.5, 0]], [88.7, [BX + 70, BYY - 150, 20, 1.571, -1.1, 0]], [90.4, [130, -80, 40, 1.3, -0.2, 0]], [92, [60, 170, 0, 0.6, 0.2, 0]], [93.5, [0, 300, -14, 0.3, 0.2, 0]]]);
  const VX = [0.5, 0.36, 0.42];
  const fx = new Map(), smoothFall = T => kf(T, DROP, 0, 91.4, 1);
  function flock(T, v) {
    const Q = {}, H = v.o, fall = T >= DROP && T < LAND ? smoothFall(T) : 0, grown = go(T, 15, 29), gas = go(T, TURN + 0.4, TURN + 1.6) * (1 - go(T, SHUT - 1.2, SHUT)), throb = 0.03 * gas * (sin(T * 7) ** 3), walkv = T < 10 ? 0.22 : 0;
    if (T >= LAND) { // behind the robot, face first, all at once
      const d = 26 * (0.62 - AIRT), F4 = { S: [-52, 86, -36, 0.5, 0.34], T: [56, 90, -40, -0.5, 0.34], P: [-84, 164, -76, 0.42, 0.5], R: [88, 168, -72, -0.44, 0.5], X: [2, 214, -112, 0, 0.56] }; for (const k of KINDS) { const q = F4[k], i = KINDS.indexOf(k); Q[k] = { o: [q[0], q[1] + d * (1 + 0.15 * i), q[2]], s: k === 'X' ? XS : S4, f: 1, R: turn3(q[4], q[3], 0.05 * (i - 2)), head: [k === 'T' ? 0.62 : k === 'X' ? VX[0] : 0, k === 'X' ? VX[1] : 0.3, 0.08 * (i - 2)], eye: [0, 0], atUs: true, wide: 1.5, lid: 0, legs: i * 1.3 + AIRT * 3, jaw: k === 'X' ? VX[2] : 0.24 }; } return Q; }
    for (const k of KINDS) {
      const i = KINDS.indexOf(k), t = clock, bob = (a, w, p) => a * sin(t * w + p + i * 1.9); let q;
      if (k === 'X') { const s = SIZEX(T)[0] * (1 + throb), f = T < 16.2 ? 0 : soft(go(T, 16.2, 22.6)), w = XWAY(T); const du = rise(T, 80.2, 81.4) * (1 - rise(T, 92.2, 93.5)), A0 = [lerp(-1.25, 0.1 + 0.95 * hold(T, 31.5, 36, 58.5, 64), f) + bob(0.05 * f, 0.5, 0), lerp(0.15, 0.3, f) + bob(0.1, 0.33, 0) * go(T, 22, 24), bob(0.05, 0.6, 1)]; if (!du) { q = { o: add(H, w), s, f, R: turn3(lerp(-1.25, 0.1 + 0.95 * hold(T, 31.5, 36, 58.5, 64), f) + bob(0.05 * f, 0.5, 0), lerp(0.15, 0.3, f) + bob(0.1, 0.33, 0) * go(T, 22, 24), bob(0.05, 0.6, 1)) }; if (f < 1) q.o = add(q.o, [bob(0.8, 1.9, 0) * (1 - f), 0, (T < 10 ? 2.6 : 1) * sin(t * 2.6) * (1 - f)]); } else { const d = DIVE(T), ang = mid(A0, [d[4], d[3], d[5]], du); q = { o: add(H, mid(w, [d[0], d[1], d[2]], du)), s, f: 1, R: turn3(...ang), fixed: du }; } }
      else { const s = SIZE4(T)[0] * (1 + throb * 0.9), L = lerp(LEN[k][0], LEN[k][1], unit((s - 0.15) / (S4 - 0.15))), D = norm(add(DIR[k], [0, 0, -walkv])); q = { o: add(H, D, L), s, f: T < 15 ? 0.82 : 0.82 + 0.18 * go(T, 15, 20), R: turn3(bob(0.06, 0.7, 0), YAW[k] + bob(0.16, 0.37, 1), bob(0.07, 0.8, 2)) }; }
      // the climb pulls them together, the fall turns them over and trails them
      const rise1 = kf(T, 53, 0, 56, 1, 72, 1, 75, 0); if (rise1) q.o = add(q.o, [0, 8 * rise1, 0]); if (fall) { const j = fall * (T < LAND ? 1 : 0) * (1 - (q.fixed || 0)); q.o = add(mid(q.o, [H[0] + (q.o[0] - H[0]) * 0.96, q.o[1] + 16, H[2] + (q.o[2] - H[2]) * 0.96], j), [bob(5, 9, 0), bob(5, 7, 1), bob(5, 8, 2)], j); q.R = mul(q.R, turn3((k === 'X' ? 0.5 : 0.42 + 0.1 * i) * j + bob(0.16, 6, 0) * j, bob(0.18, 5, 1) * j, bob(0.24, 7, 2) * j)); q.sq = [1 - 0.05 * j, 1 + (0.06 + 0.04 * sin(t * 13 + i)) * j, 1]; }
      const held = T > 44 && T < DROP ? 1 : 0; q.head = [bob(0.22, 0.6, 2) + (held ? 0 : 0), bob(0.1, 0.8, 0) + 0.1, 0]; q.legs = t * (1.3 + 0.2 * i) * 1 + i; q.eye = [bob(0.2, 0.7, 3), -0.1]; q.jaw = k === 'X' ? 0.3 + bob(0.06, 1, 0) : 0; q.wide = 1; Q[k] = q;
    }
    // faces for what happens: pushed, proud, puzzled, hungry, shocked
    const X = Q.X; if (T > 30 && T < 41) { const u = kf(T, 30, 0, 31.5, 1, 38, 1, 41, 0); X.head = mid(X.head, [0.15 * sin(T), kf(T, 30, 0.1, 35, 0.62, 39, 0.5), 0], u); X.jaw = lerp(X.jaw, kf(T, 33, 0.25, 35.4, 0.6, 38, 0.35), u); X.eye = mid(X.eye, [0, -0.35], u); } if (T > 80 && T < 93) { const A9 = [X.head, X.jaw, X.eye], u9 = kf(T, 80, 0, 81, 1, 91.4, 1, 93, 0); X.jaw = kf(T, 80, 0.3, 84.6, 0.3, 85.8, 1.12, BITE - 0.07, 1.16, BITE, 0.27, 87.45, 0.29, 87.8, 1.05, 88.6, 0.8, 90, 0.4); X.head = [0, kf(T, 80, 0, 85, 0, 85.8, -0.26, 87.5, -0.26, 89.4, 0), 0]; X.eye = [0, kf(T, 84, 0, 85.4, 0.3, 89, 0)]; X.head = mid(A9[0], X.head, u9); X.jaw = lerp(A9[1], X.jaw, u9); X.eye = mid(A9[2], X.eye, u9); X.lid = kf(T, 84.4, 0.18, 85.6, 0, BITE - 0.1, 0, BITE, 0.95, 87.4, 0.9, 87.8, 0.1); }
    if (T > DROP + 0.25) for (const k of KINDS) { Q[k].wide = kf(T, DROP + 0.25, 1, DROP + 0.55, 1.6); Q[k].lid = 0; Q[k].legs += (T - DROP - 0.25) * 7.5; if (k === 'X' && T > 91) Q[k].jaw = lerp(Q[k].jaw, 0.75, go(T, 91, 91.8)); }
    if (T > 16 && T < 31) for (const k of 'STPR') Q[k].wide = 1 + 0.3 * sin(T * 1.7 + k.charCodeAt(0)) ** 2 * grown * (1 - go(T, 29, 31)) * go(T, 16, 17);
    // room: every balloon is a few balls, and balls that meet push apart
    const B = {}, ball = k => DINO[k].ball.map(([x, y, z, r]) => [add(Q[k].o, app(Q[k].R, [x, y, z]), Q[k].s), r * Q[k].s * (T < 15 ? 1.1 : 0.96)]); for (const k of KINDS) { if (k === 'X' && T < 19) continue; B[k] = ball(k); if (k === 'X' && T < 24) for (const q of B[k]) q[1] *= go(T, 19, 24); }
    const ks = Object.keys(B), wgt = Object.fromEntries(ks.map(k => [k, Q[k].s ** 2 * (k === 'X' ? 4 : 1) + 0.02 + 50 * (Q[k].fixed || 0)])); for (let n = 0; n < 7; n++) for (let a = 0; a < ks.length; a++) for (let b = a + 1; b < ks.length; b++) { const A = ks[a], C1 = ks[b]; let mx = 0, my = 0, mz = 0; for (const [p, r] of B[A]) for (const [q, e] of B[C1]) { const dx = p[0] - q[0], dy = p[1] - q[1], dz = p[2] - q[2], d = sqrt(dx * dx + dy * dy + dz * dz) || 1, ov = r + e - d; if (ov > 0) { mx += dx / d * ov; my += dy / d * ov * 0.8; mz += dz / d * ov; } } if (mx || my || mz) { const wa = wgt[C1] / (wgt[A] + wgt[C1]) * 0.42, wb = -wgt[A] / (wgt[A] + wgt[C1]) * 0.42, m = [mx, my, mz]; for (const [k, w] of [[A, wa], [C1, wb]]) { Q[k].o = add(Q[k].o, m, w); for (const q of B[k]) q[0] = add(q[0], m, w); } } }
    return Q;
  }
  // The gold in its teeth: two heavy pairs, the weight that kept a balloon of this size on the ground.
  const HOOPS = made(M => { M.use(M_GOLD); for (const e of [0, 1]) M.skin(list(25, i => { const a = i / 24 * tau, n = [cos(a), 0, sin(a)], c = [5.6 * n[0], e * 3.4, 5.6 * n[2]]; return { c, a: [0, 1.25, 0], b: n.map(v => v * 0.9) }; }), 8, { sq: 0.6 }); });
  function goldIn(q, D) { for (const s of [1, -1]) { put(HOOPS(), { o: D.jat([s * 7.2, 8.4, 33]), R: mul(mul(D.HR, spin(0, q.jaw)), mul(spin(2, s * 0.3), spin(0, 0.3))), s: q.s * 1.15 }); } }

  // ---- One scene for every shot: whoever is where at T, seen from the camera given. ----
  const R_LAST = { v: null };
  function shadowOn(q, k) { // the balloon's own shape, thrown on the road by the moon
    newShadow(); const D = DINO[k], l = MOON.map(v => v * 9000), sh = (M, w) => { SHQ.push([M, w]); }; SHQ.length = 0; return sh;
  }
  const SHQ = [];
  function hoseTo(T, v) { // from the gas to the valve; once it has come off the cart it hangs from the fist, and streams behind in the fall
    const a = add(v.o, app(v.R, [0, -3.9, 0])), m = gloss1(); let ps;
    if (T < POP) { const b = [GASX, 13.6, GASZ], L = hypot(...sub(b, a)), sag = max(0.3, 9 - 0.12 * L) * (T > 44 ? 1 - go(T, 44, 45.8) : 1), c = b; ps = list(15, i => { const u = i / 14, q = 4 * u * (1 - u); return [lerp(a[0], c[0], u) + 2 * q, lerp(a[1], c[1], u) - sag * q, lerp(a[2], c[2], u) + q]; }); }
    else { const t = T - POP, fall = T > DROP ? smoothFall(T) : 0, n = 15, w = exp(-t * 0.5), dir = norm(mid([0.1, -1, 0.15], [0.35, 1, -0.5], fall)); let p = a; ps = [a]; for (let i = 1; i < n; i++) { const u = i / n, d = norm(add(dir, [(0.5 * w + 0.12 + 0.5 * fall) * sin(T * (2.2 + 9 * w + 9 * fall) - i * 0.55) * u, 0, (0.4 * w + 0.1 + 0.4 * fall) * cos(T * (1.9 + 7 * w + 8 * fall) - i * 0.5) * u])); p = add(p, d, 2.5); ps.push(p); } if (T >= LAND) ps = ps.map((q, i) => [q[0] + i * 0.4, max(1, q[1]), q[2]]); }
    const gas = T > TURN + 0.3 && T < SHUT ? 1 : 0, L = 30; cord(ps, ps.map((_, i) => 0.62 * (1 + 0.5 * gas * max(0, sin(-i * 1.1 - clock * 10)) ** 3)), m, 6, { thin: 0.0012 }); return ps[ps.length - 1];
  }
  const gloss1 = lazy(() => gloss('#f3b73c', 0.8));
  function actors(T, o = {}) {
    const { pl, P } = robotAt(T), r = driver(pl, P, { dim: 0.45 + 0.55 * shadeAt(pl.o[0], pl.o[2] + 6), legs: true }), h = r.hands[1], vl = valveOf(h, T), w = { o: add(pl.o, app(pl.R, vl.o)), R: mul(pl.R, vl.R) }, Q = o.Q || flock(T, w), pts = {};
    const spun = T > DROP + 0.5 && T < LAND ? (T - DROP - 0.5) ** 1.5 * 9 : T >= LAND ? 1.2 : keyTurn(T), key = valve(w, { turned: spun, out: keyOut(T), key: T >= 10 });
    if (T >= 10) hoseTo(T, w);
    const gas = T > TURN + 0.4 && T < SHUT ? kf(T, TURN + 0.4, 0, TURN + 0.9, 1, SHUT - 0.3, 1, SHUT, 0) : 0;
    KINDS.forEach((k, i) => {
      const q = Q[k]; if (q.s * 125 < 0) return; const D = dino(k, q, { dim: o.dimOf ? o.dimOf(k) : 1 }), limp = 1 - (k === 'X' ? q.f : 1), tie = D.at(mid(DINO[k].at, k === 'X' ? [0, 44, 50] : DINO[k].at, limp)), a = nozzle(w, i), L = hypot(...sub(tie, a)); if (k === 'X' && (T < BITE || T > LAND + 99)) goldIn(q, D); pts[k] = { tie, D };
      const t = T * 1.1 + i, slack = T < 41 ? 0.05 * L * (1 - go(T, 20, 38)) : T > 74 && T < 88.2 ? 0.05 * L * go(T, 74, 76) * (k === 'X' ? 1 - go(T, 78, 80) : 1 - go(T, 88, 88.2)) : 0, snap = T > DROP + 0.3 && T < DROP + 2 ? exp(-(T - DROP - 0.3) * 2.2) * 5 * sin((T - DROP) * 42) : T > 88.2 && T < 89.6 ? exp(-(T - 88.2) * 2.6) * 3.4 * sin((T - 88.2) * 46) : 0;
      string(k, a, tie, { sag: slack, gas: gas * (T < 20 ? 1 : 0.8), wind: [snap + 0, 0, 0.3 * L * 0.02 * sin(t)], r: 0.3 }); put(KNOT(), { o: tie, R: q.R, s: max(1, q.s * 2.2) });
    });
    return { pl, P, r, w, Q, pts, key };
  }
  const KNOT = made(M => { M.use(D_.knot); M.ball([0, 0, 0], 0.9, 8, [1, 0.8, 1]); });
  // The shadows of the balloons on the road; the T. rex's also darkens what stands in it.
  function shadows(T, Q) {
    SHADOWS = []; const X = Q.X, s = X.s, drop = p => { const k = p[1] / MOON[1]; return [p[0] - MOON[0] * k, p[2] - MOON[2] * k]; }; if (s > 0.25) for (const [x, y, z, r] of DINO.X.ball) { const p = add(X.o, app(X.R, [x, y, z]), s), q = drop(p); SHADOWS.push([...q, r * s * 1.05, 0.62 * go(s, 0.25, 0.5)]); }
  }
  function castShadows(Q, all = true) {
    const l = MOON.map(v => v * 9000); newShadow(); for (const k of KINDS) { const q = Q[k]; if (q.s < 0.16 || !all && k !== 'X') continue; const D = DINO[k], R = q.R, at = v => add(q.o, app(R, v), q.s), th = (M, o, RR) => shade(M, { o, R: RR, s: q.s }, l, [0, 0.02, 0], [0, 1, 0], NIGHTSOOT); th(fill(D.body(), 1), q.o, R); const HR = mul(R, turn3(q.head?.[1] || 0, q.head?.[0] || 0, 0)), hp = at(D.neck); th(fill(D.head(), 1), hp, HR); if (D.jaw) th(fill(D.jawM(), 1), add(hp, app(HR, D.jaw), q.s), mul(HR, spin(0, q.jaw || 0))); for (const [x, y, z] of D.hips) for (const e of [1, -1]) th(fill(D.leg(), 1), at([e * x, y, z]), R); }
  }
  const NIGHTSOOT = [0.46, 0.42, 0.6];
  // White air rushing past in the fall, and round the climb: lines on the top canvas, upward or downward.
  const RUSH = list(70, i => [rnd(i, 1), rnd(i, 2), rnd(i, 3)]);
  function rush(c, X, Y, T, k, sp, from = null) { if (k <= 0.01) return; c.save(); c.lineCap = 'round'; for (const [a, b, n] of RUSH) { const x = (a * 2 - 1) * X * 1.05, L = (120 + 260 * n) * (0.5 + 0.5 * k), y = ((b + T * sp * (0.7 + 0.6 * n)) % 1 + 1) % 1 * (2 * Y + 2 * L) - Y - L; if (abs(x) < X * 0.34 && n < 0.6) continue; let p = [x, y], q = [x, y + L]; if (from) { const ang = a * tau, r0 = 300 + frac(b + T * sp * 0.8) * 1100, d = [cos(ang), sin(ang)]; p = [from[0] + d[0] * r0, from[1] + d[1] * r0]; q = [from[0] + d[0] * (r0 + L * 0.8), from[1] + d[1] * (r0 + L * 0.8)]; } c.strokeStyle = rgba('#dfe9ff', 0.34 * k * (0.4 + 0.6 * n)); c.lineWidth = 2 + 4 * n; c.beginPath(); c.moveTo(...p); c.lineTo(...q); c.stroke(); } c.restore(); }
  const veil1 = (c, X, Y, col, a) => { if (a > 0.004) { c.fillStyle = rgba(col, min(1, a)); c.fillRect(-X - 20, -Y - 20, 2 * X + 40, 2 * Y + 40); } };
  // ---- Cameras. Each is a path of [where from (3), what at (3), lens]. Right of the picture is -x when looking down the avenue. ----
  const cams = (...k) => { const r = route(k); return T => { const v = r(T); return [[v[0], v[1], v[2]], [v[3], v[4], v[5]], v[6]]; }; };
  const WALKCAM = cams([0, [-4, 7.5, 24, 1, 37, -52, 620]], [3.4, [-3, 9, 30, 1, 37, -32, 620]], [5.6, [8, 19, 26, -5, 36, -29, 700]], [7.2, [7, 20, 24, -2, 37, -28, 700]], [10, [-4, 24, 44, 4, 35, -10, 660]]);
  // The long one: from the key in the valve, down among the people, up past the balconies, and then away with the robot to where the
  // avenue is one light among others. From SLIP on, heights are counted from the robot's feet.
  const LONG = cams([10, [-1, 48, 56, 7, 40, 8, 800]], [12.2, [3, 46.5, 41, 6, 41.5, 12, 880]], [14.7, [3, 47, 39, 5.6, 44, 12, 900]], [16.8, [-6, 46, 52, 6, 54, 6, 640]], [19, [2, 27, 62, 6, 64, 0, 560]], [22.4, [-5, 6, 72, 2, 82, 2, 530]], [26, [-9, 5, 70, 1, 106, 2, 540]], [29, [-13, 9, 74, 0, 124, 0, 540]], [31.4, [-25.5, 40, 96, 2, 84, 26, 430]], [33.6, [-26, 54, 112, 5, 48, 60, 430]], [35, [-24, 50, 112, 4, 110, 30, 400]], [36.6, [-12, 30, 88, 0, 150, 14, 440]], [38.4, [-6, 34, 84, 3, 112, 4, 440]], [39.6, [0, 48, 50, 6, 52, 8, 680]], [40.7, [-3, 44, 48, 5, 45, 8, 660]], [41.8, [-12, 12, 46, 1, 14, 2, 620]], [43.6, [-18, 7, 46, 0, 8, 4, 640]], [45.6, [-9, 13, 96, 2, 34, 24, 530]], [47.6, [2, 15, 112, -7, 36, 50, 620]], [50, [5, 18, 126, -14, 33, 68, 800]], [52.8, [9, 20, 138, -4, 37, 74, 760]], [55, [14, 34, 134, -7, 42, 70, 620]], [57, [24, 47, 122, -3, 37, 62, 560]], [59.4, [46, 56, 130, 0, 32, 54, 520]], [62, [104, 92, 196, 0, 50, 34, 480]], [64.4, [190, 120, 330, 0, 74, 12, 480]], [67, [300, 190, 560, 0, 70, 0, 500]], [69.4, [360, 360, 760, 0, 40, 0, 520]], [72, [372, 800, 820, 20, -20, 40, 560]], [ACT3, [360, 870, 796, 20, -40, 40, 570]]);
  function longCam(T) { const [p, a, f] = LONG(T), y = T > SLIP ? LIFT(T)[0] * go(T, SLIP, SLIP + 1.5) : 0; return [[p[0], p[1] + y, p[2]], [a[0], a[1] + y, a[2]], f]; }
  const QUIET = cams([ACT3, [40, CLOUDY + 158, 118, 3, CLOUDY + 134, 0, 560]], [80, [30, CLOUDY + 148, 112, 3, CLOUDY + 132, 0, 560]], [82.6, [18, CLOUDY + 140, 230, 30, CLOUDY + 156, 0, 470]], [85, [0, CLOUDY + 92, 236, 10, CLOUDY + 104, 0, 540]], [86.4, [-4, CLOUDY + 88, 176, 4, CLOUDY + 86, 0, 620]]);
  const BOOTS = cams([86.1, [-9, CLOUDY + 104, 92, 1, CLOUDY + 96, 0, 560]], [86.8, [-7, CLOUDY + 97, 70, 0, CLOUDY + 90, 0, 600]], [87.5, [-7, CLOUDY + 95, 68, 0, CLOUDY + 89, 0, 620]], [87.95, [-7, CLOUDY + 95, 50, 0, CLOUDY + 88, 0, 1300]], [88.55, [-7, CLOUDY + 95, 50, 0, CLOUDY + 86, 0, 1380]]), AFTER = cams([88.5, [-10, CLOUDY + 112, 104, 2, CLOUDY + 108, 0, 560]], [DROP + 0.1, [-10, CLOUDY + 112, 96, 2, CLOUDY + 110, 0, 600]], [91.2, [-6, CLOUDY + 170, 200, 0, CLOUDY + 190, 0, 420]], [92, [-4, CLOUDY + 170, 220, 0, CLOUDY + 130, 0, 420]]);
  // ---- The film: [start, painter]. ----
  function street(T, Q, o = {}) { shadows(T, Q); avenue({ cart: cartAt(T), grab: T > 41 && T < LAND, ...o }); castShadows(Q, !LITE || T < 36); if (T > 41 && T < 101) bentLamp(LAMP0, lampTop(T)); }
  function cartAt(T) { const a = T < 44.6 ? 0 : T < POP ? 0.34 * soft(go(T, 44.6, POP)) : 0.34 * exp(-(T - POP) * 1.6) * cos((T - POP) * 6); return [GASX, 0, GASZ + (T > 45 ? 2.6 * soft(go(T, 45, POP)) : 0), spin(0, a)]; }
  const CROWD1 = crowdAt([...[46, 51, 56, 61, 66].flatMap((z, i) => [...(i ? rowsOf(-21, -14.6, z, 3, PI, 1 + i * 2) : []), ...rowsOf(10, 21, z + 1, 4, PI, 2 + i * 2)])], 2), CROWD0 = crowdAt([...rowsOf(-19, -9, 14, 4, PI, 1), ...rowsOf(-20, -11, 8, 4, PI, 2), ...rowsOf(14, 21, 10, 3, PI, 3), ...rowsOf(-20, -13, 1, 3, PI + 0.5, 5), ...rowsOf(15, 21, 3, 3, PI - 0.5, 6), ...rowsOf(-20, -14, -7, 2, PI + 0.7, 7), ...rowsOf(-20, 20, 30, 9, PI, 8)], 7);
  const CROWD2 = crowdAt([[36, 13], [32, 13.5], [27, 15], [21, 16], [14, 18]].flatMap(([z, x], i) => [...rowsOf(-21.5, -x, z, 4 - (i > 2), PI, 1 + i * 2), ...rowsOf(x, 21.5, z + 1, 4 - (i > 2), PI, 2 + i * 2)]), 5);
    function longShot(b, c, T, X, Y) {
    const [p, a, f] = longCam(T), cy = p[1], h = T < SLIP ? 0 : soft(go(cy, 150, 1700)); night(h * 0.9, T > 30 && T < 41 ? 0.4 * hold(T, 31, 33, 37, 40) : 0); see(look(p, a, f)); sky(b, X, Y, { high: h });
    const R = robotAt(T), v0 = { o: [R.pl.o[0] + HANG[0], R.pl.o[1] + HANG[1], R.pl.o[2]] }, st = T < 43.5 ? keyPlace(T) : null, vq = st ? { o: mid(add(R.pl.o, st.o), v0.o, kf(T, 41.5, 0, 43.5, 1)) } : v0, Q = flock(T, vq);
    if (cy < 2500 || T > 68) street(T, Q, { high: cy > 60 ? 1 : 0, far: cy > 100 ? 420 : 330, glow1: 1 - go(cy, 260, 420) }); if (cy > 250) avenueGlow(h, go(cy, 250, 560));
    if (cy < 520) { folk(FOLK, { mood: T < 17 ? 0.25 : T < 30 ? 0.25 + 0.6 * go(T, 17, 24) : T < 42 ? 1 + go(T, 30, 34) : 1.95, far: cy > 60 ? 330 : 190 }); folk(CROWD1, { mood: T < 30 ? 0.7 : lerp(0.7, 1.8, go(T, 30, 33)), far: 330 }); if (cy < 200) confetti(T < 30 ? 0.8 : 0.5); }
    if (cy > 150) loose(go(cy, 150, 520)); if (cy > CLOUDY + 10) clouds({ t: T });
    actors(T, { Q }); close(c); if (T > 55) rush(c, X, Y, T, 0.9 * hold(T, 60.5, 64, 69, 71), 1.6); veil1(c, X, Y, '#6f86c4', 0.97 * exp(-(((cy - CLOUDY - 20) / 170) ** 2)));
  }
  // The avenue from high up: one warm streak with the lamps in it, and a light of its own.
  function avenueGlow(h, k = 1) { for (let i = -3; i < 5; i++) fog([0, 20, i * 75], lerp(60, 130, h), '#ffb04a', 0.34 * k); fog([0, 10, 40], lerp(140, 300, h), '#ff8f3a', 0.3 * k); }
  function aloft(b, c, T, X, Y, [p, a, f], { shakes = 0, dent = 0 } = {}) {
    const j = shakes * exp(-max(0, T - BITE) * 3.4) * (T > BITE ? 1 : 0); night(1); see(look(add(p, [j * 1.4 * sin(T * 61), j * 3 * sin(T * 47), 0]), add(a, [0, j * 3 * sin(T * 47), 0]), f)); sky(b, X, Y, { high: 1 }); SHADOWS = []; avenue({ high: 1, glow1: 0, far: 420 }); avenueGlow(1); clouds({ dent });
  }
  const SPARKS = list(60, i => { const a = rnd(i, 1) * tau, e = (rnd(i, 2) - 0.35) * 1.9; return [[cos(a) * cos(e), sin(e), sin(a) * cos(e)], 60 + 130 * rnd(i, 3), 0.5 + 0.8 * rnd(i, 4)]; }), GRIT = made(M => { M.use(lit('#ffd870', 1.6)); M.box(-1, -0.4, -0.4, 1, 0.4, 0.4); });
  function bite(T) { // what the bite sends out: gold grit, and a ring pressed into the clouds
    const u = T - BITE; if (u < 0 || u > 2.6) return; const o = [0, CLOUDY + 84, 3]; if (u < 1.3) for (const [d, v, s] of SPARKS) { const r = v * (1 - exp(-u * 2.2)) / 1.4; put(GRIT(), { o: add(add(o, d, 8 + r), [0, -46 * u * u, 0]), R: frame(norm(add(d, [0.01, 0.02, 0])), [0, 1, 0.1]), s: [s * 0.7, s, s * 2.2 * (1 - u / 1.4)] }); }
    const r = 96 + 230 * (1 - exp(-u * 1.5)), n = LITE ? 20 : 30, s = (30 + 26 * u) * (1 - go(u, 1, 2.6)) * rise(u, 0, 0.35); for (let i = 0; i < n; i++) { const a = i / n * tau + 0.3; if (s > 1) put(HEAP(), { o: [cos(a) * r, CLOUDY + 8 + 30 * sin(PI * min(1, u / 1.4)), sin(a) * r], s: [s, s * 0.8, s] }); }
  }
  // The stones of the avenue, each on its own, for the moment they leave the ground.
  const SLAB = lazy(() => mesh(M => { M.use(ROADPIC()); M.flat([[3.1, 0, -3.1], [-3.1, 0, -3.1], [-3.1, 0, 3.1], [3.1, 0, 3.1]], [[0.1, 0.35], [0.35, 0.35], [0.35, 0.6], [0.1, 0.6]]); M.use(mat('#7a4a44')); M.box(-3.1, -1.5, -3.1, 3.1, -0.01, 3.1, 't'); })), PIT = made(M => { M.use(mat('#6a3c40')); M.lathe([[34, 0.06], [20, 0.07], [0.1, 0.08]], 26); }), DUSTM = made(M => { M.use(mat('#c8907a', { glow: 0.06 })); M.ball(O3, 1, some(12, 0.8)); });
  function slabs() {
    put(PIT(), { o: HITP }); for (let i = -6; i < 7; i++) for (let j = -6; j < 7; j++) { const x = i * 6.3, z = HITP[2] + j * 6.3, d = hypot(x, z - HITP[2]); if (d > 37 || abs(x) > 21.5) continue; const n = rnd(i * 13 + j, 4), front = z > HITP[2] + 5, y = d < 9 ? 0 : tossed(x, z, n, (0.3 + 0.28 * n) * (front ? abs(x) < 13 ? 0.3 : 0.6 : 1)), k = min(1.2, AIRT * 2.2), away = y * 0.25 / max(6, d); put(SLAB(), { o: [x + x * away, max(0.1, y) - (d < 7 ? 0.9 : 0), z + (z - HITP[2]) * away], R: y > 0.1 ? turn3((z - HITP[2]) / max(6, d) * 0.8 * k + (n - 0.5) * k, n * k, -x / max(6, d) * 0.8 * k + (rnd(i + j * 9, 2) - 0.5) * k) : turn3(0.1 * (n - 0.5), 0, 0.12 * (n - 0.5)) }); }
    const u = AIRT; for (let i = 0; i < 26; i++) { const a = i / 26 * tau, r = 9 + 70 * u * (0.7 + 0.5 * rnd(i, 2)), s = (1.6 + 5 * u) * (0.7 + 0.6 * rnd(i, 3)); if (sin(a) > 0.35) continue; put(DUSTM(), { o: [r * cos(a), s * 0.3, HITP[2] + r * sin(a) * 0.8], s: [s, s * 0.55, s] }); }
  }
  // Time after the landing: at full speed for a blink, then slower and slower until it stands.
  const airTime = T => { const u = T - LAND; return u < 0 ? 0 : 0.6 * (1 - exp(-u * 1.75)); };
  const SHOTS = [
    [0, (b, c, T, X, Y) => { night(0); see(look(...WALKCAM(T))); sky(b, X, Y); const R = robotAt(T), Q = flock(T, { o: add(R.pl.o, [11.6, 46.4, 9]) }); street(T, Q); if (T < 5.3 && T > 4) 0; folk(FOLK, { mood: 0.45 }); folk(CROWD0, { mood: 0.5 }); confetti(0.9); actors(T, { Q }); close(c); }],
    [10, longShot],
    [ACT3, (b, c, T, X, Y) => { aloft(b, c, T, X, Y, QUIET(T)); actors(T); close(c); }],
    [86.1, (b, c, T, X, Y) => { const d = T - BITE, u = T - 88.3; aloft(b, c, T, X, Y, BOOTS(T), { shakes: 1.5, dent: d > 0 ? 1.4 * (1 - exp(-d * 5)) * exp(-d * 0.9) : 0 }); const A = actors(T); bite(T); if (T > 87.7) for (const k of ['footL', 'footR']) { const p = A.r[k]; if (p) fog(add(add(A.pl.o, app(A.pl.R, p)), [0, -1, 4]), 9, '#ffd060', 0.5 * hold(T, 87.7, 87.9, 88.1, 88.5)); } close(c); }],
    [88.5, (b, c, T, X, Y) => { const d = T - BITE; aloft(b, c, T, X, Y, AFTER(T), { shakes: 2.4, dent: 1.4 * (1 - exp(-d * 5)) * exp(-d * 0.9) }); actors(T); bite(T); close(c); rush(c, X, Y, T, go(T, 90.3, 91.2), -2.4); }],
    [92, (b, c, T, X, Y) => { const y = LIFT(T)[0], u = go(T, 92, 95), h = lerp(0.9, 0.55, u); night(h); see(look([10 - 5 * u, y - lerp(34, 20, u), 21 - 4 * u], [3, y + 46, -2], 560)); sky(b, X, Y, { high: h, moon: 0 }); SHADOWS = []; loose(); passing(T, y); actors(T); close(c); veil1(c, X, Y, '#6f86c4', 0.85 * (1 - go(T, 92, 92.7)) ); rush(c, X, Y, T, 1, 0, null); rush(c, X, Y, T, 0.9, -1.9, [0, -120]); }],
    [95, (b, c, T, X, Y) => { const y = LIFT(T)[0], u = go(T, 95, 97); night(0.5); see(look([-9 + 3 * u, y + 65, 32 - 4 * u], [6, y + 56 - 2 * u, 2], 760)); sky(b, X, Y, { high: 0.5 }); SHADOWS = []; avenue({ high: 1, glow1: 0 }); loose(); passing(T, y); actors(T); close(c); rush(c, X, Y, T, 1, -2.6); }],
    [97, (b, c, T, X, Y) => { const y = high(T), u = go(T, 97, 100.9), h = lerp(0.5, 0.05, u); night(h); see(rolled(look([330 - 285 * u ** 1.4, y + 330 - 270 * u ** 1.5, 330 - 225 * u ** 1.4], [0, max(6, y - 110 - 70 * u), 20], 520), 0.25 - 0.5 * soft(u))); SHADOWS = []; sky(b, X, Y, { high: h }); avenue({ high: 1, far: 420, glow1: go(y, 620, 330) }); if (y > 420) avenueGlow(go(y, 400, 1500) * 0.8); if (T > 99.6) folk(FOLK, { mood: 1.95, far: 900 }); actors(T); close(c); const q = proj([0, 0, 0]) || [0, 0]; rush(c, X, Y, T, 1, -1.8, q); }],
    [100.9, (b, c, T, X, Y) => { const u = go(T, 100.9, LAND), R = robotAt(T), Q = flock(T, { o: add(R.pl.o, HANG) }); night(0, 0.5 * u); see(look([-3, 5.6, 58 - 4 * u], [0, lerp(64, 40, soft(u)), 0], lerp(430, 470, u))); sky(b, X, Y); street(T, Q); SHADOWS = [[0, 4, lerp(8, 44, u * u), 0.62 * rise(u, 0.1, 0.8)]]; if (u > 0.05) blot([0, 0, 4], lerp(6, 40, u * u), u); folk(FOLK, { mood: 1.95 }); folk(CROWD2, { mood: 1.95 }); confetti(0.4); confetti(1, { lie: true }); actors(T, { Q }); close(c); }],
    [LAND, (b, c, T, X, Y) => { HITT = T - LAND; AIRT = airTime(T); clock = LAND + AIRT; const j = exp(-HITT * 5) * 1.6, z = lerp(50, 45, soft(go(T, LAND, END))); night(0, 0.25); see(look([-5, 5.6 + j * sin(T * 50), z], [0, 42 + j * sin(T * 50), 0], 520)); sky(b, X, Y, { moon: 0 }); const Q = flock(T, { o: [11, 32, 2] }); SHADOWS = [[0, -10, 40, 0.35]]; avenue({ cart: null, tiles: true }); slabs(); folk(FOLK, { mood: 1.95 }); folk(CROWD2, { mood: 1.95 }); confetti(1, { lie: true }); actors(T, { Q }); close(c); HITT = -1; AIRT = 0; }]
  ];
  // A round shadow that grows under what is coming down.
  const BLOT = made(M => { M.use({ ...mat('#000000'), shade: [0.45, 0.4, 0.54], two: true, tol: 0.02 }); M.lathe([[1, 0.02], [0.01, 0.03]], 30, O3, [0, 1, 0], { shut: [0, 0] }); });
  const blot = (o, r, a) => { newShadow(); put(BLOT(), { o, s: [r, 1, r * 1.1] }); };
  // Clouds that the fall goes past, close by.
  function passing(T, y) { for (let i = 0; i < 9; i++) { const sp = 250, L = 1500, q = ((rnd(i, 1) * L + T * sp) % L) - L / 2, a = rnd(i, 2) * tau, r = 120 + 170 * rnd(i, 3), s = 34 + 40 * rnd(i, 4); for (let k = 0; k < 3; k++) put(HEAP(), { o: [r * cos(a) + (k - 1) * s * 0.8, y + q + 8 * (k % 2), r * sin(a)], s: [s, s * 0.7, s] }); } }
  function frameAt(b, c, T, X, Y) {
    clock = T; GLOWS.length = 0; HITT = -1; AIRT = 0; open(X, Y); let i = SHOTS.length - 1; while (i && T < SHOTS[i][0]) i--; SHOTS[i][1](b, c, T, X, Y);
    if (GLOWS.length) { c.save(); c.globalCompositeOperation = 'lighter'; for (const [x, y, r, col, a] of GLOWS) glow(c, x, y, r, col, a); c.restore(); }
  }
  // Everything is made before the shot that needs it, one thing a frame; what the first shot shows, before the film starts.
  const PARTS = KINDS.flatMap(k => ['body', 'head', 'leg', 'arm', 'jawM'].map(p => DINO[k][p]).filter(Boolean).concat(() => lidOf(k))), FIRST_ = [RIG, BONES, BANDS, SKULL, VISOR, CORE, BELLOW, PELVIS, NECK, BALL, CAPB, HELMET, CHEEK, VALVE, KEYM, ...PARTS, EYEB, PUPB, HOOPS, KNOT, ROADPIC, WALKPIC, ROAD, ...FRONTS, LAMPM, ...STALL, ...LANT, FENCE, CART, ...folkM, ...HATS, FLAKES, ...ROWH.filter(r => r.z < 70).map(r => () => house(r))];
  const READY = [...FIRST_, ...ROWH.filter(r => r.z >= 70).map(r => () => house(r)), ...TOWNPICS, ...PLAIN, ...CHUNKS, HEAP, CLOUDSEA, GRIT, SLAB, PIT, DUSTM, BLOT], FIRST = FIRST_.length, MOMENTS = [2, 6, 12, 15, 19, 23, 27, 30, 32.5, 34, 36.5, 39.6, 42.5, 46, 51, 56, 59, 62.5, 66, 70, 74, 78, 83, 86.4, 87.3, 90.8, 93.5, 96, 98.5, 100.4, 101.8, 103.2, 105];
  // ---- The page. A frame that throws is skipped, not the act; the canvases keep their scale. ----
  function play(stage, ms, t0, frame, end, rate = 1) {
    let told = false; return stage.shoot(ms, (b, c, t) => { const T = t0 + t * rate; b.save(); c.save(); try { frame(b, c, T); } catch (e) { for (const x of [b, c]) { for (let i = 0; i < 64; i++) x.restore(); x.save(); } if (!told) { told = true; root.console?.warn?.('Kyoryuger: skipped a frame', T.toFixed(2), e); } return; } b.restore(); c.restore(); root.SentaiKeyTurnKit.canvas.cover(T > 1.1 && T < END - 0.7, [ACT2, ACT3].some(a => T < a && T > a - 0.4) ? 3000 : 0); }, end);
  }
  // Keeps an act's picture on the page until the next act's stage is up. The page takes half a second over that after the
  // first act, in the middle of the long shot, so there the film plays on in the kept picture, from `from` and for a second
  // at most; the next act starts where it has come to (`ahead`) and loses that lead over its first seven seconds.
  let kept = null, ahead = 0; const release = () => { kept?.(); kept = null; };
  function keep(planes, from = 0, paint = null) {
    const page = pageLayer(); if (!page) return; const host = svgEl('foreignObject', { width: innerWidth, height: innerHeight }, page), still = document.createElement('canvas');
    still.width = planes[0].canvas.width; still.height = planes[0].canvas.height; still.style.cssText = 'width:100%;height:100%;display:block'; for (const p of planes) still.getContext('2d')?.drawImage(p.canvas, 0, 0);
    host.appendChild(still); let gone = false; const drop = () => { gone = true; page.remove(); }; kept = drop; setTimeout(drop, 4000);
    if (!paint) return; const t0 = root.performance?.now?.() || 0, to = still.getContext('2d'); ahead = 0;
    const go1 = () => { if (gone) return; const u = ((root.performance?.now?.() || 0) - t0) / 1000; if (u > 1) return; try { paint(from + u); ahead = u; to.clearRect(0, 0, still.width, still.height); for (const p of planes) to.drawImage(p.canvas, 0, 0); } catch { return; } root.requestAnimationFrame?.(go1); }; root.requestAnimationFrame?.(go1);
  }
  const reduced = () => root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  // The picture comes up out of the page, and at the end the bay comes back through it.
  const thin = (g, a, X, Y) => { g.save(); g.globalCompositeOperation = 'destination-in'; g.fillStyle = rgba(black, a); g.fillRect(-X * 1.4 - 60, -Y * 1.4 - 60, 2.8 * X + 120, 2.8 * Y + 120); g.restore(); };
  function veil(b, c, T, X, Y) { const a = rise(T, 0, 1); if (a < 1) thin(b, a, X, Y); const z = 1 - rise(T, END - 0.3, END - 0.05); if (z < 1) for (const g of [b, c]) thin(g, z, X, Y); }
  // Models are made before the shot that needs them, one each frame, so no cut and no frame waits.
  let done1 = 0; const make = () => { if (done1 < READY.length) { try { READY[done1](); } catch { /* it is made again where it is used */ } done1++; } };
  const frame1 = () => new Promise(ok => { root.requestAnimationFrame?.(() => ok()); setTimeout(ok, 60); });
  async function charge() {
    while (done1 < FIRST) { const t0 = root.performance?.now?.() || 0; do make(); while (done1 < FIRST && (root.performance?.now?.() || 0) - t0 < 12); await frame1(); }
    const st = theatre(), { X, Y } = st; let last, M;
    await play(st, ACT2 * 1000, 0, (b, c, T) => { last = [b, c]; M ||= [b, c].map(x => x.getTransform?.()); if (T > 1.2) make(); frameAt(b, c, T, X, Y); veil(b, c, T, X, Y); }).finished;
    if (last) keep(last, ACT2, M?.[0] && (T => { last.forEach((x, i) => { x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, x.canvas.width, x.canvas.height); x.setTransform(M[i]); x.save(); }); frameAt(...last, T, X, Y); last.forEach(x => x.restore()); }));
  }
  function trail({ pieces, duration }) {
    const st = theatre(), { X, Y } = st; for (const p of pieces) p.style.visibility = 'hidden'; let first = true, last, lead = 0;
    const job = play(st, duration, ACT2, (b, c, T) => { last = [b, c]; if (first) { first = false; lead = kept ? ahead : 0; ahead = 0; release(); } T += lead * (1 - soft(go(T, ACT2, ACT2 + 7))); make(); frameAt(b, c, T, X, Y); }, () => { for (const p of pieces) p.style.visibility = ''; }, (ACT3 - ACT2) * 1000 / duration);
    return () => { if (last) try { keep(last); } catch { /* the stage has already gone */ } job.stop(); };
  }
  async function arrive() {
    const st = theatre(), { X, Y } = st; let first = true;
    await play(st, (END - ACT3) * 1000, ACT3, (b, c, T) => { if (first) { first = false; release(); } make(); frameAt(b, c, T, X, Y); veil(b, c, T, X, Y); }).finished;
  }
  const flight = { duration: (ACT3 - ACT2) * 1000, wake: false, trail, land: arrive };
  themes.kyoryuger = {
    models: LITE ? 'light' : 'full',
    bench: { covers: true, moments: MOMENTS, ready: () => { while (done1 < READY.length) make(); } },
    get charge() { return reduced() ? undefined : charge; },
    get flight() { return reduced() ? undefined : flight; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
