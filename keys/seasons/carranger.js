// Carranger (1996) · One Parallel Parking. Rebuilt by Claude (2027-01-01) from the plan agreed with Axel that day: the giant
// robot is on its driving test, in a car far too small for it, and the whole film is one parallel parking, played dead serious.
// A monster takes the street apart behind them; nobody in the car mentions it. It is only seen in the mirrors and through the
// back window, and every careful correction knocks it back by accident. The season key is the car's ignition key.
// Premise only: five workers of a car company become fighters with the power of cars; the season laughs at its own genre.
//
// How it is drawn: the painter of Lupinranger VS Patranger (2018), a depth for every pixel, so nothing paints over what stands in
// front of it. New here: daylight from a sun, haze, and mirrors. A mirror is a small picture painted first, from the mirror's own
// place and turned left to right, and then laid on the glass. Plain canvas, no WebGL. One clock T runs through the three acts.
// A unit is ten centimetres; z is the way the cars face, x is their right, y is up. The kerb is on the left (-x).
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
    Z.fill(0); C.fill(0); ST.fill(0); stamp = 1; SX = X; SY = Y; K = W / (2 * X); pane(null);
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
    const old = [W, H, Z, C, ST, PL, PR, CX, CY, F, cam, SX, SY, K]; W = q.w; H = q.h; Z = q.Z; C = q.C; ST = q.ST; PL = q.PL; PR = q.PR; SX = W / 2; SY = H / 2; K = 1; Z.fill(0); ST.fill(0); sky(); see(c);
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
    metal: sheen((x, y, q) => { const h = y + 0.25 * x; return 0.15 + 1.7 * exp(-((h - 0.5) ** 2) / 0.02) + 0.36 * exp(-((h + 0.48) ** 2) / 0.008) + 0.9 * exp(-((h + 0.12) ** 2) / 0.05) * (h < 0 ? 1 : 0.5) + 0.35 * max(0, h) + 2.2 * spotS(x, y, -0.35, 0.45, 0.02) + 0.5 * q ** 6; }),
    satin: sheen((x, y, q) => 0.42 * spotS(x, y, -0.32, 0.45, 0.14) + 0.5 * q ** 5 * (0.5 + 0.5 * y)),
    velvet: sheen((x, y, q) => 1.3 * q ** 3 * (0.65 + 0.35 * y)),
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
      // On printed skins keep both sides of the seam (U=0 and U=1).
      const i0 = this.n, R = rings.length, full = arc >= tau - 1e-6 && !this.G[this.G.length-1]?.m?.tex && !rings[0].m?.tex, m = full ? n : n + 1, bend = (c, e) => e === 1 ? c : sign(c) * pow(abs(c), e);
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
  function put(M, { o = O3, R = ONE, s = 1, swap = null, dim = 1, haze = true } = {}) {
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
      if (vz > NEAR) { const q = 1 / vz; IZ[i] = q; QX[i] = CX + F * vx * q; QY[i] = CY - F * vy * q; } else IZ[i] = 0;
    }
    const T = M.T; for (const g of M.G) { const m = swap?.get(g.m) || g.m; if (m.gone) continue; const end = g.to < 0 ? M.t : g.to; for (let t = g.from; t < end; t += 3) { const a = T[t], b = T[t + 1], c = T[t + 2], k = (IZ[a] > 0) + (IZ[b] > 0) + (IZ[c] > 0); if (k === 3) { if (mir) tri(a, c, b, m); else tri(a, b, c, m); } else if (k) cut(a, mir ? c : b, mir ? b : c, m); } }
  }
  // A triangle that reaches behind the lens is cut there first; the new corners go at the end of the list.
  const ALL = [EX, EY, LR, LG, LB, NX, NY, TU, TV];
  function cut(a, b, c, m) {
    const I = [a, b, c], out = []; let n = NV - 4;
    for (let i = 0; i < 3; i++) { const p = I[i], q = I[(i + 1) % 3]; if (EZ[p] > NEAR) out.push(p); if (EZ[p] > NEAR !== EZ[q] > NEAR) { const u = (NEAR - EZ[p]) / (EZ[q] - EZ[p]), k = n++, v = 1 / NEAR; for (const A of ALL) A[k] = A[p] + (A[q] - A[p]) * u; IZ[k] = v; QX[k] = CX + F * EX[k] * v; QY[k] = CY - F * EY[k] * v; out.push(k); } }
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
    if (m.shade) { // Only stamp visible street pixels. Saturate bright paint per channel.
      const id = stamp, D = m.shade, t0 = 1 - (m.tol || 0.006), t1 = 2 - t0; for (let y = y0; y <= y1; y++) { const Yy = y + 0.5, lx = px + (Yy - py) * s1, sx = Yy < qy ? px + (Yy - py) * s2 : qx + (Yy - qy) * s3, xa = max(PL[y], ceil((left ? sx : lx) - 0.5)), xb = min(PR[y], ceil((left ? lx : sx) - 0.5)); let k = y * W + xa, iz = z0 + dzx * (xa + 0.5 - ax) + dzy * (Yy - ay); for (let x = xa; x < xb; x++, k++, iz += dzx) { const d = iz / ZZ[k]; if (d > t0 && d < t1 && ST[k] && ST[k] !== id) { ST[k] = id; const v = CC[k]; CC[k] = 0xff000000 | min(255, (v >>> 16 & 255) * D[2]) << 16 | min(255, (v >>> 8 & 255) * D[1]) << 8 | min(255, (v & 255) * D[0]); } } } return;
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
    // Mipmaps handle the small details. Keep the wider bilinear range
    // for lettering and the key, where the small strokes have to survive.
    if (m.tex) {
      const u0 = TU[a] * z0, v0 = TV[a] * z0, ub = TU[b] * IZ[b] - u0, uc = TU[c] * IZ[c] - u0, vb = TV[b] * IZ[b] - v0, vc = TV[c] * IZ[c] - v0, dux = ub * x2 + uc * x1, duy = ub * w2 + uc * w1, dvx = vb * x2 + vc * x1, dvy = vb * w2 + vc * w1;
      const ground = m.ground, lv = m.tex.lv, ratio = abs((TU[b] - TU[a]) * (TV[c] - TV[a]) - (TU[c] - TU[a]) * (TV[b] - TV[a])) * lv[0].w * lv[0].h / abs(A), L = lv[clamp(round(0.5 * Math.log2(ratio || 1) - 0.15), 0, lv.length - 1)], tw = L.w, th = L.h, mu = tw - 1, mv = th - 1, D = L.d, near = !ground && ratio < (m.print ? 0.55 : 0.07);
      for (let y = y0; y <= y1; y++) {
        const Yy = y + 0.5, lx = px + (Yy - py) * s1, sx = Yy < qy ? px + (Yy - py) * s2 : qx + (Yy - qy) * s3, xa = max(PL[y], ceil((left ? sx : lx) - 0.5)), xb = min(PR[y], ceil((left ? lx : sx) - 0.5)); if (xa >= xb) continue;
        const ox = xa + 0.5 - ax, oy = Yy - ay; let k = y * W + xa, iz = z0 + dzx * ox + dzy * oy, u = u0 + dux * ox + duy * oy, v = v0 + dvx * ox + dvy * oy, R = r0 + drx * ox + dry * oy, G = g0 + dgx * ox + dgy * oy, B = b0 + dbx * ox + dby * oy;
        for (let x = xa; x < xb; x++, k++, iz += dzx, u += dux, v += dvx, R += drx, G += dgx, B += dbx) if (iz > ZZ[k]) {
          ZZ[k] = iz; if (ground) ST[k] = 1; const z = 1 / iz, tu = u * z * tw, tv = v * z * th; let tr, tg, tb;
          if (near) { const fu = floor(tu - 0.5), fv = floor(tv - 0.5), du = tu - 0.5 - fu, dv = tv - 0.5 - fv, i = (fv & mv) * tw, j = ((fv + 1) & mv) * tw, x0 = fu & mu, x9 = (fu + 1) & mu, p0 = (i + x0) * 3, p1 = (i + x9) * 3, p2 = (j + x0) * 3, p3 = (j + x9) * 3, q0 = (1 - du) * (1 - dv), q1 = du * (1 - dv), q2 = (1 - du) * dv, q3 = du * dv; tr = D[p0] * q0 + D[p1] * q1 + D[p2] * q2 + D[p3] * q3; tg = D[p0 + 1] * q0 + D[p1 + 1] * q1 + D[p2 + 1] * q2 + D[p3 + 1] * q3; tb = D[p0 + 2] * q0 + D[p1 + 2] * q1 + D[p2 + 2] * q2 + D[p3 + 2] * q3; }
          else { const i = ((floor(tv) & mv) * tw + (floor(tu) & mu)) * 3; tr = D[i]; tg = D[i + 1]; tb = D[i + 2]; }
          const rr = (R + emit) * tr * a0 + h0z, gg = (G + emit) * tg * a1 + h1z, b2 = (B + emit) * tb * a2 + h2z; CC[k] = 0xff000000 | LU[b2 > 4095 ? 4095 : b2 < 0 ? 0 : b2 | 0] << 16 | LU[gg > 4095 ? 4095 : gg < 0 ? 0 : gg | 0] << 8 | LU[rr > 4095 ? 4095 : rr < 0 ? 0 : rr | 0];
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
  // Stamp 0 is unmarked, 1 is a visible street pixel. Higher
  // stamps record each shadow or marking once, including in a mirror.
  const SHADES = new Map(), soot = [0.5, 0.48, 0.55], newShadow = () => { stamp = (stamp + 1) & 65535 || 1; };
  function shade(M, place, l, p, n, k = soot) {
    const { o = O3, R = ONE, s = 1 } = place, kk = typeof s === 'number' ? [s, s, s] : s, hl = dot(sub(l, p), n) - 0.02, cp = cam.pos, cr = cam.r, cu = cam.u, cw = cam.w; let m = SHADES.get(k); if (!m) SHADES.set(k, m = { shade: k, two: true, c: k, glow: 0 });
    for (let i = 0; i < M.n; i++) { const j = i * 3, x = M.V[j] * kk[0], y = M.V[j + 1] * kk[1], z = M.V[j + 2] * kk[2], wx = R[0] * x + R[1] * y + R[2] * z + o[0], wy = R[3] * x + R[4] * y + R[5] * z + o[1], wz = R[6] * x + R[7] * y + R[8] * z + o[2], h = (wx - p[0]) * n[0] + (wy - p[1]) * n[1] + (wz - p[2]) * n[2] - 0.02, u = hl / (hl - clamp(h, 0, hl * 0.92)), ex = l[0] + (wx - l[0]) * u - cp[0], ey = l[1] + (wy - l[1]) * u - cp[1], ez = l[2] + (wz - l[2]) * u - cp[2], vz = ex * cw[0] + ey * cw[1] + ez * cw[2]; if (vz < NEAR) { IZ[i] = 0; continue; } IZ[i] = 1 / vz; QX[i] = CX + F * (ex * cr[0] + ey * cr[1] + ez * cr[2]) / vz; QY[i] = CY - F * (ex * cu[0] + ey * cu[1] + ez * cu[2]) / vz; }
    for (let t = 0; t < M.t; t += 3) { const a = M.T[t], b = M.T[t + 1], c = M.T[t + 2]; if (IZ[a] && IZ[b] && IZ[c]) tri(a, b, c, m); }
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

  // ---- The bay's own robot, told to this painter: every bone a model of its own, in the robot's drawing units. ----
  const R_ = { frame: metal('#c2c7c9', 1), steel: metal('#8a939a', 1), dark: satin('#2c3135', 1), red: gloss('#c8312e', 0.8), cobalt: gloss('#2846b8', 0.8), ivory: gloss('#e6dcc0', 0.6), gold: metal('#e8b33a', 1), white: gloss('#e4e7ea', 0.6), green: lit('#4fe07a', 1), lens: lit('#ffa53a', 1), seam: mat('#15181b') };
  // A model of the kit's (V, F) as one of this painter's: flat faces, in groups by material.
  // Fit enamel pressings to the driver's bone coordinates. The seams
  // stay in place through both the belt and shoulder checks.
  const plates = {};
  function pressing(name, color) {
    return plates[name] ||= mat(white, { tex: texture(128,128,g => {
      const ink = name === 'red' ? '#6d1428' : '#101c58';
      const sky = name === 'red' ? '#ff9171' : '#698eee';
      g.fillStyle = wash(g,12,0,48,128,ink,color,sky,color,ink,color);
      g.fillRect(0,0,128,128);
      g.fillStyle = wash(g,0,0,128,0,'#06002480','#fff2cd15','#ffffff36','#2a063450');
      g.fillRect(0,0,128,128);
      g.lineWidth = 3; g.strokeStyle = '#0b0c35af'; g.strokeRect(2,2,124,124);
      g.lineWidth = 1.5; g.strokeStyle = '#fff1cf94'; g.strokeRect(5,5,118,118);
      for (const x of [12,116]) for (const y of [12,116]) {
        disc(g,x,y,3.5,ink); disc(g,x,y-0.7,2.2,'#abb7c4');
        g.fillStyle = '#364158'; g.fillRect(x-1.7,y-1,3.4,1.4);
      }
      speckle(g,128,128,380,28);
    }) });
  }
  function panel(M, p, k, plain) {
    if ((k !== 'red' && k !== 'cobalt') || p.length < 4) { M.use(plain); M.flat(p); return; }
    const lo = O3.map((_,i) => min(...p.map(v => v[i])));
    const span = O3.map((_,i) => max(...p.map(v => v[i])) - lo[i]);
    const [a,b] = [0,1,2].sort((a,b) => span[b]-span[a]);
    if (span[b] < 9) { M.use(plain); M.flat(p); return; }
    M.use(pressing(k, k === 'red' ? '#df3527' : '#3156c4'));
    M.flat(p,p.map(v => [(v[a]-lo[a])/span[a],(v[b]-lo[b])/span[b]]));
  }

  function told(Q) { const by = new Map(); for (const f of Q.F) { const k = typeof f.m === 'string' ? f.m : 'steel'; (by.get(k) || by.set(k, []).get(k)).push(f); } return mesh(M => { for (const [k, F] of by) { for (const f of F) panel(M, f.v.map(i => Q.V[i]).reverse(), k, R_[k] || R_.steel); } }); }
  const RIG = lazy(() => model.robotRig(16)), BONES = lazy(() => Object.fromEntries(Object.entries(RIG().bones).map(([k, b]) => [k, told(b)]))), SHELL = lazy(() => told(model.robotRig([17]).bones.head));
  // What the bay leaves open is filled in here, so nobody sees through the driver: a core for the chest, bellows for the waist, a neck.
  // All in the robot's own units (front at -z), each from its bone's hinge.
  const CORE = made(M => { const n = some(18, 0.7); M.use(R_.dark); M.skin([[52, 34, 10], [64, 44, 13], [110, 52, 15], [150, 50, 14], [166, 36, 12], [170, 18, 9]].map(([y, a, b]) => ({ c: [0, y, 5], a: [0, 0, b], b: [a, 0, 0] })), n, { sq: 0.6, shut: [1, 1] }); M.use(R_.steel); for (const s of [1, -1]) { M.lathe([[20, 0], [22, 4], [22, 16], [17, 20], [0.1, 20]], n, [s * 50, 145, 0], [s, 0, 0], { shut: [1, 0] }); M.box(s > 0 ? 24 : -44, 92, 15, s > 0 ? 44 : -24, 150, 28); } M.use(R_.red); M.box(-12, 76, 15, 12, 156, 30); });
  const BELLOW = made(M => { const n = some(18, 0.7); M.skin(list(13, i => { const r = i % 2 ? 27 : 31; return { c: [0, i * 5.2 - 4, 2], a: [0, 0, r * 0.72], b: [r, 0, 0], m: i % 4 > 1 ? R_.steel : R_.dark }; }), n, { shut: [1, 1] }); });
  const PELVIS = made(M => { M.use(R_.dark); M.skin([[-4, 24, 14], [-2, 44, 18], [0, 50, 19], [6, 40, 17], [10, 26, 14]].map(([y, a, b]) => ({ c: [0, y, 2], a: [0, 0, b], b: [a, 0, 0] })), some(18, 0.7), { sq: 0.6, shut: [1, 1] }); });
  const NECK = made(M => M.skin(list(9, i => { const r = i % 2 ? 11 : 13.5; return { c: [0, i * 4.4 - 16, 3], a: [0, 0, r], b: [r, 0, 0], m: i % 2 ? R_.dark : R_.steel }; }), some(14, 0.8), { shut: [1, 1] }));
  const BALL = made(M => { M.use(R_.dark); M.ball(O3, 1, some(14, 0.7)); });
  const CAPB = made(M => { M.use(R_.steel); M.ball(O3, 1, some(16, 0.7)); });
  // The head: a skull of steel bars round a dark face with two round headlights for eyes. Their lids are metal, their bulbs look about.
  const EYE = [12.4, 24, -15], ER = 10.6;
  const SKULL = made(M => { const n = some(20, 0.7); M.use(R_.dark); M.skin([[-4, 11, 10, 2], [0, 17, 15, 1], [10, 22, 18, 0], [24, 25, 19, 0], [38, 23, 18, 1], [46, 17, 14, 2], [49, 8, 7, 2]].map(([y, a, b, z]) => ({ c: [0, y, z], a: [0, 0, b], b: [a, 0, 0] })), n, { sq: 0.62, shut: [1, 1] });
    M.use(R_.frame); for (const s of [1, -1]) { M.box(s > 0 ? 21 : -26, 6, -6, s > 0 ? 26 : -21, 40, 7); M.lathe([[7.5, 0], [7.5, 4], [5, 6], [0.1, 6]], 14, [s * 25, 24, 1], [s, 0, 0], { shut: [0, 0] }); } M.box(-20, 41, -14.5, 20, 46, -9); M.box(-4, 46, -12, 4, 51.5, 12); M.skin([[-3.5, 12, 7], [1, 16, 8.5], [6.5, 17, 9]].map(([y, a, b]) => ({ c: [0, y, -8], a: [0, 0, b], b: [a, 0, 0] })), n, { sq: 0.55, shut: [1, 1] });
    for (const s of [1, -1]) { M.use(R_.frame); M.lathe([[ER * 0.8, -4], [ER * 1.18, 0, R_.steel], [ER * 1.2, 4, R_.frame], [ER * 1.06, 6.2, R_.gold], [ER * 0.98, 5.6]], some(24, 0.8), [s * EYE[0], EYE[1], EYE[2] + 3], [0, 0, -1], { shut: [1, 0] }); } });
  // The headlamps have a silver reflector behind fluted glass. The
  // independently moving pupils and lids still carry the expression.
  const flutes = lazy(() => texture(128,64,g => {
    g.fillStyle = wash(g,0,0,0,64,'#a56735','#fbb552','#fffced','#fffcee','#dde8da','#7d879c');
    g.fillRect(0,0,128,64);
    for (let x=0;x<128;x+=4) {
      g.fillStyle = '#a360243d'; g.fillRect(x,0,0.75,64);
      g.fillStyle = '#fffeeedf'; g.fillRect(x+1,0,1,64);
    }
  }));
  // A brushed aluminium pressing. Two narrow highlights at the rolled lip
  // and the same red stripe as the raised spine on the helmet.
  const shellPaint = lazy(() => mat(white, { two: true, tex: texture(256,128,g => {
    g.fillStyle = wash(g,0,0,0,128,'#394961','#b4cad2','#faf9e9','#dde4e7','#98a9bd','#e5edf2');
    g.fillRect(0,0,256,128);
    for (const y of [8,16,111,115]) {
      g.fillStyle = y===16 ? '#b1282c' : '#536578'; g.fillRect(0,y,256,3);
      g.fillStyle = '#ffffffb7'; g.fillRect(0,y+3,256,2);
    }
    for (let x=8;x<256;x+=16) {
      disc(g,x,103,2.6,'#495576'); disc(g,x-0.5,104,1.5,'#f9fff5');
    }
    speckle(g,256,128,2500,8);
  }) }));
  const gauge = lazy(() => mat(white, { tex: texture(128,128,g => {
    g.fillStyle = '#1c2835'; g.fillRect(0,0,128,128);
    disc(g,64,64,62,'#ece8cc'); disc(g,64,64,57,'#172834');
    for (let i=0;i<30;i++) {
      g.save(); g.translate(64,64); g.rotate(-2.1+i*0.145);
      g.fillStyle = i>23?'#fe6657':'#ffed92'; g.fillRect(-1.5,-52,3,i%3 ? 7 : 13); g.restore();
    }
    g.fillStyle = '#a1ebce'; g.fillRect(38,82,52,10);
    for (let i=0;i<6;i++) { g.fillStyle='#143943'; g.fillRect(41+8*i,84,5,6); }
    disc(g,64,64,7,'#bf8251');
  }) }));
  function gaugeFace(M,x) {
    // The existing orange needle stands proud of this instrument.
    const c = M.v(x,8.57,6.128,0,0,-1,0.5,0.5);
    M.use(gauge());
    for (let j=0;j<16;j++) {
      const a = tau*j/16, u = cos(a), v = sin(a);
      M.v(x+0.79*u,8.57+0.79*v,6.128,0,0,-1,0.5+0.5*u,0.5-0.5*v);
    }
    for (let j=0;j<16;j++) M.f(c,c+1+(j+1)%16,c+1+j);
  }

  const M_EYE = mat(white, { glow: 0.52 }), M_BULB = mat('#1b2030', { sh: SHEEN.gloss, sc: [1.2, 1.2, 1.2] }), M_GLINT = lit('#ffffff', 3);
  const LENS = made(M => { M_EYE.tex = flutes(); M.use(M_EYE); M.ball(O3, ER, some(24, 0.8), [1, 1, 0.72]); }), PUPIL = made(M => { M.use(M_BULB); M.ball([0, 0, -0.2], 4.7, some(16, 0.8), [1, 1, 0.34]); M.use(M_GLINT); M.ball([-1.6, 1.9, -1.55], 1.15, 8, [1, 1, 0.4]); });
  // Half a shell, edge down at v = 0: turned down it closes the eye.
  const LID = made(M => { M.use(R_.steel); const r = ER * 1.05; surf(M, (u, v) => { const a = u * PI, b = v * PI * 0.5, q = cos(b) * r; return [cos(a) * r * 1.0, sin(b) * sin(a) * r, -sin(a) * q * 0.78 - 0.3]; }, 0, 1, some(16, 0.7), 0, 1, 7, [0, 0, 20]); M.use(R_.frame); M.tube(list(13, i => { const a = i / 12 * PI; return [cos(a) * r, 0, -sin(a) * r * 0.78 - 0.4]; }), 0.75, 5); });
  // ---- Posing. Everything a body needs, in the frame it sits in (the car's: x right, y up, z ahead). k is 0 for its left side, 1 for its right. ----
  const RS = 0.1, HS = 0.125, ARM = [9.34, 7.9], LEG = [11.8, 9.6], NOPOSE = {};
  const within = (pl, o, R = ONE, s = 1) => ({ o: add(pl.o, app(pl.R, o)), R: mul(pl.R, R), s }), HOME = { o: O3, R: ONE };
  // A limb's frame: its bone hangs from a along d, its front (the model's -z) toward face.
  const limbR = (d, face) => { const Y = d.map(v => -v), X = norm(cross(Y, face.map(v => -v))), q = cross(X, Y); return [X[0], Y[0], q[0], X[1], Y[1], q[1], X[2], Y[2], q[2]]; };
  const STAND = { hip: [1.5, 3.1, -1.4], lean: 0, twist: 0, roll: 0, rise: 0, shrug: [0, 0], head: [0, 0, 0], eye: [0, 0], lid: [0.16, 0.16], low: 0, mouth: 0, knee: null, foot: null };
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
      const N = k ? 'R' : 'L', v1 = sub(kn, top), v2 = sub(en, kn), d1 = norm(v1), d2 = norm(v2), face = norm(add(add(d1, d2, -1), [0.3 * s, 0, 0])); each(BALL(), top, ONE, 1.5); core(pl, top, kn, en, 1.3, null, { dim: o.dim ?? 1 }); each(B['leg' + N], top, limbR(d1, face), [RS * 0.9, hypot(...v1) / 118, RS * 1.05]); each(CAPB(), kn, ONE, 1.75); each(B['shin' + N], kn, limbR(d2, face), [RS * 0.84, hypot(...v2) / 96, RS * 0.84]); each(BALL(), en, ONE, 1.1); if (q.foot) each(B['foot' + N], en, mul(spin(1, 0.12 * s), R0), RS * 0.8); }
    // arms: shoulder, elbow, wrist; each bone reaches into the next one's ball
    for (const k of [0, 1]) { const s = k ? 1 : -1, N = k ? 'R' : 'L', sh = up([7.2 * s, 14.5 + q.shrug[k] + q.rise * 0.25, 0.1]), h0 = q.hands?.[k] || { p: add(sh, [2 * s, -15.5, 1]), f: [0, -1, 0.1], d: [-s, 0, 0] }, h = handAt({ side: k ? -1 : 1, s: 2.5, ...h0 }), [el, end] = bendy(sh, add(h.o, norm(h0.f), -0.35), ...ARM, h0.elbow || [s, -0.35, 0.1]); root.__arm?.push([clock, k, hypot(...sub(end, add(h.o, norm(h0.f), -0.35)))]);
      const d1 = norm(sub(el, sh)), d2 = norm(sub(end, el)), face = h0.face || norm(add([0.25 * s, 0.2, 1], d1, 0.2)), tilt = spin(2, 0.172 * s); each(BALL(), sh, ONE, 1.6); core(pl, sh, el, end, 1.02, R_.ivory, { dim: o.dim ?? 1 }); each(B['arm' + N], sh, mul(limbR(d1, face), tilt), [RS * 1.05, RS, RS * 1.15]); each(CAPB(), el, ONE, 1.5); each(B['fore' + N], el, limbR(d2, h0.face2 || face), [RS * 0.86, RS * 1.14, RS * 0.98]); each(BALL(), end, ONE, 0.85);
      const hh = { ...h, o: add(end, norm(h0.f), 0.35) }; if (o.hands !== false) drawRobotHand(hh, pl, { dim: o.dim ?? 1, shadow: o.shadow }); hh.w = v => add(hh.o, app(hh.R, [v[0] * hh.side * hh.s, v[1] * hh.s, v[2] * hh.s])); out.hands.push(hh); out[k ? 'elbowR' : 'elbowL'] = el; out[k ? 'shR' : 'shL'] = sh; }
    // neck and head
    const nk = up([0, 18.1 + q.rise * 0.25, 0]), HR = mul(Rt, mul(spin(1, q.head[0]), mul(spin(0, q.head[1]), spin(2, q.head[2])))), H0 = mul(HR, R0), ho = add(nk, app(HR, [0, 0.25, 0.2])), hat = v => add(ho, app(H0, v), HS); each(NECK(), nk, mul(mul(Rt, spin(1, q.head[0] * 0.5)), R0), RS); each(SKULL(), ho, H0, HS);
    for (const k of [0, 1]) { const s = k ? -1 : 1, c = [EYE[0] * s, EYE[1], EYE[2]], lx = -q.eye[0] * 4.3, ly = q.eye[1] * 4.3, pz = -ER * 0.72 * sqrt(max(0.1, 1 - (lx * lx + ly * ly) / ER / ER)); each(LENS(), hat(c), H0, HS); each(PUPIL(), hat(add(c, [lx, ly, pz + 0.35])), mul(H0, mul(spin(1, -lx * 0.075), spin(0, ly * 0.075))), HS * (q.pupil || 1)); const sl = (q.slant || 0) * s, a = lerp(1.45, -0.55, q.lid[k]); each(LID(), hat(c), mul(H0, mul(spin(2, sl), spin(0, a))), HS); if (q.low > 0) each(LID(), hat(c), mul(H0, mul(spin(2, PI - sl * 0.4), spin(0, lerp(1.45, -0.3, q.low)))), HS); }
    { const M = MOUTH.clear(), m = q.mouth, w = 6.5 + abs(m) * 2.5; M.use(R_.dark); M.tube(list(9, i => { const u = i / 4 - 1; return [u * w, 1.8 + m * 2.6 * (u * u - 0.5), -17.3 + u * u * 1.2]; }), 0.95, 6); each(M, ho, H0, HS); }
    out.head = { o: ho, R: H0, s: HS, hat }; out.neck = nk; out.Rt = Rt; out.up = up; return out;
  }
  const MOUTH = new Mesh(80, 120);
  // What joins a limb: one unbroken cable-clad core from inside the body, round the joint and into the next part, with a sleeve on the upper half.
  const coreM = new Mesh(400, 800);
  function core(pl, a, j, b, r, sleeve, o = {}) {
    const M = coreM.clear(), n = some(12, 0.75), d1 = norm(sub(j, a)), d2 = norm(sub(b, j)), L = hypot(...sub(j, a)); M.use(R_.dark); M.tube([a, mid(a, j, 0.5), add(j, d1, -r * 0.9), add(j, norm(sub(d1, d2)), r * 0.25), add(j, d2, r * 0.9), mid(j, b, 0.5), b], [r, r, r * 1.02, r * 1.08, r, r * 0.92, r * 0.85], n);
    if (sleeve) { const k = u => add(a, d1, L * u), X = norm(cross(abs(d1[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0], d1)), Y = cross(d1, X), ring = (u, q, m) => ({ c: k(u), a: X.map(v => v * q), b: Y.map(v => v * q), m }); M.skin([ring(0.12, r * 1.05, sleeve), ring(0.17, r * 1.42, sleeve), ring(0.44, r * 1.55, R_.steel), ring(0.47, r * 1.55, R_.steel), ring(0.5, r * 1.5, sleeve), ring(0.76, r * 1.34, sleeve), ring(0.8, r * 1.02, sleeve)], n, { sq: 0.78, shut: [1, 1] }); }
    put(M, { ...pl, ...o });
  }
  // ---- The car: a little city car from before anyone thought of comfort. Its own frame: x right, y up, z ahead, the road at y = 0. ----
  // Long reflections of sun, shopfronts and sky in the clear coat.
  SHEEN.paint = sheen((x, y, q) => {
    const horizon = y + 0.16 * x - 0.04, skylight = 0.35 * unit(horizon * 5);
    const stripe = 0.54 * exp(-((horizon - 0.32) ** 2) / 0.003) + 0.19 * exp(-((horizon + 0.25) ** 2) / 0.005);
    return skylight + stripe + 3 * spotS(x, y, 0.32, 0.56, 0.006) + 0.6 * q ** 7;
  });
  SHEEN.glass = sheen((x, y, q) => 0.42 + 0.3 * y + 0.16 * x + 0.35 * q ** 4);
  const paint = (c, k = 1, o) => mat(c, { sh: SHEEN.paint, sc: [0.42 * k, 0.47 * k, 0.52 * k], ...o });
  const A_ = { mint: paint('#31aa99', 0.83, { two: true }), mintIn: mat('#3f8f88', { two: true }), cream: paint('#efe3c6', 1, { two: true }), navy: paint('#14244e', 0.7, { two: true }), chrome: metal('#dfe4ea', 1.2), tyre: satin('#22242a', 0.6), rim: metal('#c9ced6', 1), well: mat('#101216', { two: true }), trim: satin('#2a2d34', 0.8), glass: mat('#2b3f50', { sh: SHEEN.glass, sc: [0.45, 0.52, 0.6], two: true }), lamp: mat('#f7f3e2', { glow: 0.35, sh: SHEEN.gloss, sc: [0.6, 0.6, 0.6] }), amber: gloss('#ff9a28', 1), red: gloss('#d3322c', 1), seat2: satin('#8f4f2c', 0.5), dash2: satin('#2d2826', 0.7), torn: metal('#d5dbe0', 0.9, { two: true }), white: mat('#f4f1e8') };
  // A patch of a curved surface from a function of two numbers; out says which way is outside.
  function surf(M, f, u0, u1, nu, v0, v1, nv, out = null) {
    const i0 = M.n, e = 1e-3; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = lerp(u0, u1, i / nu), v = lerp(v0, v1, j / nv), p = f(u, v), a = sub(f(u + e, v), f(u - e, v)), b = sub(f(u, v + e), f(u, v - e)); let n = norm(cross(a, b)); if (out && dot(n, sub(p, out)) < 0) n = n.map(x => -x); M.v(...p, ...n, i / nu, j / nv); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const k = i0 + j * (nu + 1) + i; M.q(k, k + 1, k + nu + 2, k + nu + 1); } return M;
  }
  // A smooth line through [z, value] pairs.
  const along = ps => { const r = route(ps.map(([z, v]) => [z, [v]])); return z => r(z)[0]; };
  // The shape of a car: half width, top and bottom of the body along z, how square it is, and where its roof sits.
  const CAR1 = { L: 15.6, hw: along([[-15.6, 6.2], [-14.6, 7.5], [-10, 8.15], [0, 8.3], [9, 8.1], [14, 7.3], [15.6, 5.8]]), top: along([[-15.6, 7.2], [-14, 9.1], [-9, 9.3], [8, 9.3], [12, 8.7], [14.6, 7.6], [15.6, 6.4]]), low: along([[-15.6, 3.2], [-14, 2.2], [0, 1.9], [13, 2.1], [15.6, 3.4]]), sill: 8.7, wheel: [-9.6, 9.6], r: 3, front: [8.7, 3.9], rear: [-14, -9.4], roof: 14, rw: 6.9, pillar: -2 };
  const CAR2 = { L: 20, hw: along([[-20, 6.8], [-18.5, 7.8], [-10, 8.3], [6, 8.3], [18, 7.6], [20, 6.4]]), top: along([[-20, 7.6], [-18, 9], [-9, 9.4], [6, 9.4], [15, 8.9], [18.8, 8.1], [20, 7]]), low: along([[-20, 3.4], [-18, 2.2], [0, 1.9], [18, 2.1], [20, 3.4]]), sill: 9, wheel: [-12, 12.4], r: 3.2, front: [7.5, 2], rear: [-13, -7], roof: 14.2, rw: 6.5, pillar: -2.6 };
  const CAR3 = { L: 17, hw: along([[-17, 7], [-16, 7.9], [-8, 8.3], [8, 8.3], [15.6, 7.6], [17, 6.2]]), top: along([[-17, 8.6], [-16, 9.6], [-9, 9.8], [9, 9.8], [13, 9.2], [16, 8], [17, 6.6]]), low: along([[-17, 3.2], [-15, 2.2], [0, 1.9], [14, 2.1], [17, 3.4]]), sill: 9.3, wheel: [-10.6, 10.6], r: 3.2, front: [9.6, 5], rear: [-16.2, -15], roof: 16.4, rw: 7.2, pillar: -1 };
  const sharp = (v, e) => sign(v) * pow(abs(v), e);
  // A point of the body: a = 0 is the right side, PI / 2 the top, PI the left, -PI / 2 the floor.
  const shellAt = (C, z, a, k = 0) => { const zz = clamp(z, -C.L, C.L), t = C.top(zz), l = C.low(zz), w = C.hw(zz) + k, h = (t - l) / 2 + k, y = (t + l) / 2; return [w * sharp(cos(a), 0.42), y + h * sharp(sin(a), 0.5), z]; };
  const sillAt = (C, z) => { const t = C.top(z), l = C.low(z), s = clamp((C.sill - (t + l) / 2) / ((t - l) / 2), -1, 0.96); return Math.asin(s * s * sign(s)); };
  function wheel(M, C, x, z, turnd = 0, o = {}) {
    const s = sign(x), r = C.r, W = new Mesh(400, 800), n = some(22, 0.65); W.use(A_.tyre); W.lathe([[r * 0.62, 0], [r * 0.93, 0], [r, 0.35], [r, 1.6], [r * 0.93, 1.95], [r * 0.66, 2.0]], n, O3, [1, 0, 0], { shut: [1, 0] }); W.use(A_.rim); W.lathe([[r * 0.66, 2.0], [r * 0.6, 1.75], [r * 0.5, 1.65], [r * 0.34, 1.95], [r * 0.2, 2.15], [0.01, 2.2]], n, O3, [1, 0, 0], { shut: [0, 0] });
    W.use(A_.well); for (let i = 0; i < 8; i++) { const a = i * tau / 8; W.ball([1.72, cos(a) * r * 0.48, sin(a) * r * 0.48], r * 0.09, 6, [0.4, 1, 1]); } M.put(W, [x - s * 1.75, r, z], mul(spin(1, turnd), s > 0 ? ONE : spin(1, PI))); void o;
  }
  // The body without its driver's door (that one is a model of its own when it has to open) and, for the little one, with the roof burst.
  // Two coachlines and a little winged steering wheel on the bonnet.
  // Paint across the original vertices, with no second skin to poke through.
  const bonnet = lazy(() => mat(white, { two: true, tex: texture(256,128,g => {
    g.fillStyle = wash(g,0,0,256,0,'#238b87','#56bfad','#85dcc2','#67d0b9','#7cdac2','#4fbeae','#238b87');
    g.fillRect(0,0,256,128);
    g.fillStyle = wash(g,0,0,0,128,'#0e415b80','#07556000','#ecfff43c','#24606457');
    g.fillRect(0,0,256,128);
    for (const x of [64,192]) {
      g.fillStyle = '#fff5d3'; g.fillRect(x-2,0,4,128);
      g.fillStyle = '#217480'; g.fillRect(x-4,0,1.5,128);
    }
    g.translate(128,82);
    for (const s of [-1,1]) {
      g.save(); g.scale(s,1);
      for (let i=0;i<3;i++) {
        g.fillStyle = '#15526a'; g.fillRect(10,-10+i*8,42-i*9,6);
        g.fillStyle = '#fff9da'; g.fillRect(10,-10+i*8,42-i*9,4);
      }
      g.restore();
    }
    g.scale(1,1.2);
    disc(g,0,0,19,'#163542'); disc(g,0,0,17,'#ffdf85'); disc(g,0,0,14,'#a42425');
    disc(g,0,0,11,'#fff0c8'); disc(g,0,0,8,'#af2628');
    g.fillStyle = '#fff1c9'; g.fillRect(-10,-3,20,3); g.fillRect(-1,-1,3,11);
    disc(g,0,0,4,'#ffce65');
  }) }));

  function carBody(C, col, { burst = false, door = false } = {}) {
    return mesh(M => {
      const mid0 = [0, 5.5, 0], nA = some(20, 0.7), f = (z, a) => shellAt(C, z, a), c0 = C.rear[0], c1 = C.front[0]; M.use(col);
      const ends = (z0, z1, nz) => surf(M, f, z0, z1, nz, -PI, PI, nA * 2, mid0);
      if (C === CAR1) {
        const n = some(9, 0.8);
        surf(M, f, c1, C.L, n, -PI, 0, nA, mid0);
        const first = M.n;
        M.use(bonnet()); surf(M, f, c1, C.L, n, 0, PI, nA, mid0);
        for (let i=first; i<M.n; i++) {
          const z = M.V[i*3+2];
          M.U[i*2] = 0.5 + 0.499 * M.V[i*3] / C.hw(z);
          M.U[i*2+1] = (z - c1) / (C.L - c1);
        }
        M.use(col);
      } else ends(c1, C.L, some(9, 0.8));
      ends(-C.L, c0, some(5, 0.8));
      const cap = z => { const c = M.v(0, (C.top(z) + C.low(z)) / 2, z, 0, 0, sign(z)), i0 = M.n; for (let i = 0; i <= 24; i++) M.v(...f(z, i / 24 * tau), 0, 0, sign(z)); for (let i = 0; i < 24; i++) M.f(c, i0 + i, i0 + i + 1); }; cap(C.L); cap(-C.L);
      // the tub: both sides and the floor, up to the windows
      const side = (z0, z1, nz, s) => surf(M, (z, v) => { const a = lerp(-PI / 2, sillAt(C, z), v), p = shellAt(C, z, a); return [p[0] * s, p[1], p[2]]; }, z0, z1, nz, 0, 1, nA, mid0), dz = [C.pillar, C.front[0] - 1.6];
      for (const s of [-1, 1]) { if (door && s > 0) { side(c0, dz[0], 5, s); side(dz[1], c1, 2, s); M.use(A_.well); surf(M, (z, v) => { const p = shellAt(C, z, lerp(-PI / 2, -0.75, v)); return p; }, dz[0], dz[1], 4, 0, 1, 6, mid0); M.use(col); } else side(c0, c1, some(10, 0.8), s); }
      M.use(A_.trim); const sl = (z, s, k = 0.05) => { const p = shellAt(C, z, sillAt(C, z), k); return [p[0] * s, p[1], z]; }; for (const s of [-1, 1]) if (!(door && s > 0)) M.tube(list(9, i => sl(lerp(c0, c1, i / 8), s)), 0.2, 6); else M.tube(list(5, i => sl(lerp(c0, dz[0], i / 4), s)), 0.2, 6);
      // door lines and handles
      const line = (z, s) => M.tube(list(8, i => { const p = shellAt(C, z, lerp(sillAt(C, z), -0.85, i / 7), 0.01); return [p[0] * s, p[1], p[2]]; }), 0.07, 4); for (const s of [-1, 1]) { line(dz[0], s); line(dz[1], s); } M.use(A_.chrome); for (const s of [-1, 1]) if (!(door && s > 0)) { const z = dz[0] + 1.2, p = shellAt(C, z, 0.35, 0.15); M.tube([[p[0] * s, p[1], z - 0.1], [(p[0] + 0.1) * s, p[1], z + 0.6], [p[0] * s, p[1], z + 1.3]], 0.13, 6); }
      for (const s of [-1, 1]) M.tube(list(12, i => { const z = lerp(-C.L * 0.9, C.L * 0.9, i / 11), p = shellAt(C, z, 0.02, 0.04); return [p[0] * s, p[1], z]; }).filter(p => !(door && s > 0 && p[2] > dz[0] && p[2] < dz[1])).length ? list(7, i => { const z = lerp(door && s > 0 ? dz[1] : -C.L * 0.88, C.L * 0.9, i / 6), p = shellAt(C, z, 0.02, 0.03); return [p[0] * s, p[1], z]; }) : [], 0.11, 5);
      // wheels: a dark well, a lip and the wheel
      for (const z of C.wheel) for (const s of [-1, 1]) { const x = C.hw(z) * s, r = C.r + 0.55; M.use(A_.well); M.skin([{ c: [x * 0.97, C.r, z], a: [0, 0, 0.01 * s], b: [0, 0.01, 0] }, { c: [x * 0.985 + 0.06 * s, C.r, z], a: [0, 0, r * s], b: [0, r, 0] }], 20, { flip: 1 }); M.use(col); M.tube(list(13, i => { const a = lerp(-0.25, PI + 0.25, i / 12); return [x * 0.995, C.r + sin(a) * (r + 0.1), z + cos(a) * (r + 0.1)]; }), 0.42, 7, { up: [1, 0, 0] }); }
      // faces at both ends
      const zf = z => { let lo = 0; void lo; return z; }, L = C.L; M.use(A_.chrome); for (const s of [-1, 1]) { M.lathe([[1.25, -0.9], [1.4, 0.2], [1.3, 0.45], [1.15, 0.5]], 18, [s * C.hw(L - 1.6) * 0.72, 6.5, zf(L - 0.75)], [0.12 * s, 0.1, 1], { shut: [0, 0] }); M.use(A_.lamp); M.ball([s * C.hw(L - 1.6) * 0.72 + 0.03 * s, 6.52, L - 0.45], 1.18, 14, [1, 1, 0.5]); M.use(A_.red); M.ball([s * 5.6, 6.6, -L + 0.5], 0.8, 10, [0.8, 1.3, 0.6]); M.use(A_.amber); M.ball([s * 5.6, 5.3, -L + 0.45], 0.55, 8, [1.2, 0.8, 0.7]); M.use(A_.chrome); }
      for (const q of [1, -1]) { const w = C.hw(L * 0.93) - 0.1; M.tube([[-w - 0.4, 3.9, q * (L - 2.6)], [-w * 0.97, 3.8, q * (L - 0.6)], [-w * 0.72, 3.75, q * (L + 0.55)], [0, 3.75, q * (L + 0.75)], [w * 0.72, 3.75, q * (L + 0.55)], [w * 0.97, 3.8, q * (L - 0.6)], [w + 0.4, 3.9, q * (L - 2.6)]], 0.52, 8, { wide: 1 }); }
      M.use(A_.trim); for (let i = 0; i < 4; i++) { const w = 2.6 - i * 0.3; M.tube([[-w, 6.2 - i * 0.5, L + 0.0 - i * 0.02], [0, 6.0 - i * 0.5, L + 0.22], [w, 6.2 - i * 0.5, L + 0.0 - i * 0.02]], 0.13, 5); }
      // pillars, rails and roof
      const R = C.roof, rw = C.rw, rail = (z, s) => [rw * s * (1 - 0.0016 * (z + 2) ** 2), R - 0.1 - 0.006 * (z + 2.5) ** 2, z]; M.use(col);
      for (const s of [-1, 1]) { const F0 = sl(C.front[0] - 0.1, s, -0.5), B0 = sl(C.rear[0] + 0.2, s, -0.4), t1 = rail(C.front[1], s), t2 = rail(C.rear[1], s); M.tube([F0, mid(F0, t1, 0.5).map((v, i) => i === 1 ? v + 0.25 : v), t1, ...list(5, i => rail(lerp(C.front[1], C.rear[1], (i + 1) / 6), s)), t2, mid(t2, B0, 0.5).map((v, i) => i === 1 ? v + 0.25 : v), B0], [0.5, 0.45, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.55, 0.6, 0.65], 8); M.tube([sl(C.pillar, s, -0.35), rail(C.pillar, s)], 0.42, 8); }
      const top = (x, z) => { const e = rail(z, 1); return [e[0] * x, e[1] + 0.3 + 0.75 * (1 - x * x), z]; }, z0 = C.rear[1], z1 = C.front[1];
      if (!burst) surf(M, top, -1, 1, 10, z0, z1, 8, [0, 0, 0]);
      else {
        // what is left of the roof, and the sheet metal that curled up when the driver got in
        surf(M, top, -1, 1, 10, 3.0, z1, 2, [0, 0, 0]); surf(M, top, -1, 1, 10, z0, -5.2, 3, [0, 0, 0]); surf(M, top, -1, -0.93, 1, -5.2, 3, 5, [0, 0, 0]);
        M.tube([rail(z1, -1), add(top(0, z1), [0, -0.2, 0]), rail(z1, 1)], 0.42, 8); M.tube([rail(z0, -1), add(top(0, z0), [0, -0.2, 0]), rail(z0, 1)], 0.42, 8);
        const edge = [...list(7, i => [lerp(-0.86, 0.86, i / 6), 3.0, 0, 1]), ...list(4, i => [0.97, lerp(1.6, -4, i / 3), 1, 0]), ...list(7, i => [lerp(0.86, -0.86, i / 6), -5.2, 0, -1]), ...list(4, i => [-0.93, lerp(-4, 1.6, i / 3), -1, 0])];
        edge.forEach(([x, z, dx, dz], i) => { const o = top(x, z), ln = 1.5 + 1.7 * noise(i * 3 + 1), wd = 0.95 + 0.25 * noise(i + 5), tw = (noise(i * 7) - 0.5) * 0.7, P = [dz, 0, -dx]; M.use(i % 3 ? col : A_.torn); surf(M, (u, v) => { const a = v * 1.9, q = wd * (1 - v * 0.9) * u + tw * v, h = ln * sin(a * 0.75) * 0.95, out = ln * (1 - cos(a)) * 0.42; return [o[0] + P[0] * q + dx * out, o[1] + h - 0.08, o[2] + P[2] * q + dz * out]; }, -1, 1, 2, 0, 1, 5); });
      }
      // glass: dark panes that take the sky, in every window nobody sticks a knee through
      M.use(glazing()); const pane3 = (a, b, c, d) => { M.flat([a, b, c, d], [[0,1],[1,1],[1,0],[0,0]]); }; for (const s of [-1, 1]) { const g = z => mid(sl(z, s, -0.25), rail(z, s), 0.03), h = z => mid(sl(z, s, -0.25), rail(z, s), 0.97); const zb = lerp(C.rear[0], C.rear[1], 0.6); pane3(g(C.pillar), g(zb), h(C.rear[1] + 0.3), h(C.pillar)); if (!burst) pane3(g(C.front[0] - 0.6), g(C.pillar), h(C.pillar), h(C.front[1] + 0.2)); }
      if (!burst) { const q = (z, y, w) => [[-w, y, z], [w, y, z]], a = q(C.front[0] - 0.2, C.sill + 0.2, C.rw + 0.5), b = q(C.front[1] + 0.25, R - 0.1, rw - 0.4); pane3(a[0], a[1], b[1], b[0]); const c = q(C.rear[0] + 0.35, C.sill + 0.2, C.rw + 0.1), d = q(C.rear[1] + 0.1, R - 0.2, rw - 0.4); pane3(c[0], c[1], d[1], d[0]); M.use(col); surf(M, (x, z) => [x * (C.hw(z) - 0.4), C.top(z) + 0.02, z], -1, 1, 4, C.front[0] - 1, C.front[0] + 0.4, 1, mid0); for (const s of [-1, 1]) { M.use(col); M.ball([s * 9.0, 10.1, C.front[0] - 2], 0.9, 10, [1.05, 0.8, 0.6]); M.use(A_.glass); M.ball([s * 9.0, 10.1, C.front[0] - 2.3], 0.8, 10, [1, 0.8, 0.5]); } }
      if (!door) for (const z of C.wheel) for (const s of [-1, 1]) wheel(M, C, C.hw(z) * s, z);
    });
  }
  const glazing = lazy(() => mat(white, { two: true, tex: texture(128,64,g => {
    g.fillStyle = wash(g,0,0,0,64,'#acc8d8','#7299ae','#436179','#343451'); g.fillRect(0,0,128,64);
    for (let i=0;i<24;i++) {
      g.fillStyle = '#20324f9c'; g.fillRect(6*i,64,7,-10-18*rnd(i));
    }
    g.fillStyle = '#fff6d94d'; g.transform(1,0,-0.65,1,0,0);
    for (const x of [58,86,121]) g.fillRect(x,0,x===58?22:6,64);
  }) }));
  // Number 17 on the school car is also the part on the test sheet.
  // These markings live on the door, so they turn with it in the shin gag.
  const learner = lazy(() => mat(white, { two: true, tex: texture(256, 128, g => {
    g.fillStyle = wash(g, 0, 0, 8, 128, '#165863', '#238582', '#42bca4', '#68ddc5', '#207d7f');
    g.fillRect(0,0,256,128);
    for (const y of [33, 88]) {
      g.fillStyle = '#ffe8ad'; g.fillRect(0, y, 256, 3);
      g.fillStyle = '#b53530'; g.fillRect(0, y + 3, 256, 2);
    }
    checks(g,0,42,256,40,16,'#206e73');
    g.translate(149,63); g.scale(1.44, 0.78);
    disc(g,0,0,47,'#194258'); disc(g,0,0,43,'#ffe09f'); disc(g,0,0,39,'#c63930');
    disc(g,0,0,36,'#fff5cb'); g.scale(1,-1);
    g.fillStyle = '#15344a'; g.font = 'italic 900 48px Arial,sans-serif';
    g.textAlign = 'center'; g.fillText('17',-2,17);
  }) }));
  const leather = lazy(() => mat(white, { tex: texture(128, 256, g => {
    g.fillStyle = wash(g, 0, 0, 128, 0, '#533036', '#884d32', '#ac6441', '#563132'); g.fillRect(0,0,128,256);
    for (let i = 0; i < 128; i += 16) {
      g.fillStyle = wash(g, i,0,i+16,0,'#240d2090','#fff3a432','#5d352215','#3216266c'); g.fillRect(i,0,16,256);
      for (let y = 0; y < 256; y += 8) { g.fillStyle = '#ffe7a77c'; g.fillRect(i+2,y,1,4); }
    }
    speckle(g,128,256,500,37);
  }) }));
  const dashPad = lazy(() => mat(white, { tex: texture(128, 256, g => {
    g.fillStyle = wash(g,0,0,128,0,'#282737','#684640','#503838','#302c35','#4e3734','#282737'); g.fillRect(0,0,128,256);
    for (const x of [34, 43, 82, 96]) {
      g.fillStyle = '#20141e'; g.fillRect(x,0,1.3,256);
      for (let y=0;y<256;y+=5) { g.fillStyle='#e6b473'; g.fillRect(x+1.5,y,0.9,3); }
    }
    speckle(g,128,256,2200,3);
  }) }));
  const PLATE = lazy(() => texture(256,128,g => {
    g.fillStyle = wash(g,0,0,25,128,'#fcf2c9','#fffef7','#efdfbb'); g.fillRect(0,0,256,128);
    g.strokeStyle = '#b4312b'; g.lineWidth = 8; g.strokeRect(7,7,242,114);
    g.lineWidth = 2; g.strokeRect(14,14,228,100);
    checks(g,42,16,172,14,20,'#bd3933'); checks(g,42,98,172,14,20,'#bd3933');
    for (const x of [26,230]) {
      disc(g,x,64,7,'#573234'); disc(g,x-1,63,5,'#c1ced2'); g.fillStyle = '#785950'; g.fillRect(x-4,62,7,2);
    }
    g.fillStyle = '#ae2925'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '900 74px Arial,sans-serif'; g.fillText('TEST',128,68,182);
  }));
  const plateM = lazy(() => mat('#ffffff', { tex: PLATE(), print: true }));
  const MINT = lazy(() => carBody(CAR1, A_.mint, { burst: true, door: true })), SEDAN = lazy(() => carBody(CAR2, A_.navy)), VAN = lazy(() => carBody(CAR3, A_.cream));
  // The driver's door, hinged at its front edge: what it is outside, inside, and the mirror's arm is fixed to it.
  const HINGE = [8.0, 0, CAR1.front[0] - 1.6];
  const DOOR = lazy(() => mesh(M => { const C = CAR1, z0 = C.pillar, z1 = HINGE[2], f = k => (z, v) => { const a = lerp(-0.72, sillAt(C, z), v), p = shellAt(C, z, a, k); return [p[0] - HINGE[0] + 0.9 * sin(PI * (z - z0) / (z1 - z0)) * sin(PI * (v * 0.75 + 0.25)) * (k ? 0.9 : 1), p[1], z - z1]; }; M.use(learner()); surf(M, f(0), z0, z1, 7, 0, 1, 9, [-9, 5, -4]); M.use(A_.mintIn); surf(M, f(-0.5), z0, z1, 6, 0, 1, 6, [90, 5, -4]); M.use(A_.trim); const e = v => list(8, i => f(-0.2)(lerp(z0, z1, i / 7), v)); M.tube(e(1), 0.3, 7); M.tube(e(0), 0.25, 5); for (const z of [z0, z1]) M.tube(list(7, i => f(-0.2)(z, i / 6)), 0.26, 5); M.use(A_.chrome); const p = f(0.15)(z0 + 1.2, 0.72); M.tube([p, add(p, [0.12, 0, 0.6]), add(p, [0, 0, 1.3])], 0.13, 6); }));
  // Inside: seats, the dash, the column. The wheel, the key and the mirrors move, so they are models of their own.
  const LOCKTEX = lazy(() => texture(256,256,g => {
    g.fillStyle = wash(g,0,0,128,244,'#38333a','#fff8e9','#879197','#292638','#d7d3ba','#353647'); g.fillRect(0,0,256,256);
    disc(g,128,128,120,'#20252c'); disc(g,128,128,116,'#d99650');
    disc(g,128,128,113,wash(g,0,10,220,220,'#19212b','#324450','#17141d','#39202a'));
    g.save(); g.translate(128,128);
    for (let i=0;i<72;i++) {
      if (i < 13 || i > 59 || (i > 21 && i < 51)) {
        g.fillStyle = i%3 ? '#97b4b9' : '#ffce83'; g.fillRect(-1.6,-109,3.2,i%3 ? 6 : 12);
      }
      g.rotate(tau/72);
    }
    g.restore();
    g.lineWidth = 6; g.strokeStyle = '#fff0ba'; g.beginPath(); g.arc(128,128,82,-PI*0.69,-PI*0.31); g.stroke();
    for (const [x,c,t] of [[65,'#fff7d8','OFF'],[189,'#82ffb4','ON']]) {
      g.font = '900 36px Arial,sans-serif'; g.textAlign = 'center'; g.fillStyle = c;
      g.fillText(t,x,103,72); disc(g,x,121,5,c);
    }
    disc(g,128,128,53,'#090e1b'); disc(g,128,128,48,'#ab9470'); disc(g,128,128,45,'#181821');
    checks(g,93,193,70,14,10,'#ffd795'); speckle(g,256,256,950,31);
  }));
  const INSIDE = lazy(() => mesh(M => {
    M.use(A_.dash2); M.box(-7.4, 2.4, -13, 7.4, 2.7, 9); M.use(dashPad()); M.skin([{ c: [-7.3, 8.1, 8.1], a: [0, 0, 1.7], b: [0, 1.35, 0] }, { c: [7.3, 8.1, 8.1], a: [0, 0, 1.7], b: [0, 1.35, 0] }].map(r => ({ ...r, a: [0, 1.35, 0], b: [0, 0, 1.7] })), 14, { sq: 0.6, shut: [1, 1], flip: 1 }); M.use(A_.dash2); M.box(-7.3, 4.4, 7.4, 7.3, 7.2, 9.2);
    M.use(A_.chrome); for (const x of [2.6, 5.0]) { M.lathe([[0.95, 0], [1.0, 0.25], [0.85, 0.3]], 16, [x, 8.55, 6.45], [0, 0.22, -1], { shut: [0, 1] }); gaugeFace(M, x); M.use(A_.red); M.tube([[x, 8.6, 6.1], [x + 0.45, 8.95, 6.12]], 0.06, 4); M.use(A_.chrome); }
    for (const x of [-4.9]) { M.use(leather()); M.skin([[2.9, 1.3], [3.3, 2.1], [4.6, 2.4], [5.2, 2.1]].map(([y, a]) => ({ c: [x, y, -1.2], a: [0, 0, a + 1.3], b: [a + 0.1, 0, 0] })), 14, { sq: 0.55, shut: [1, 1] }); M.skin([[4.2, 2.3, -4.0], [7, 2.5, -4.5], [10, 2.35, -5.1], [11.4, 1.7, -5.35]].map(([y, a, z]) => ({ c: [x, y, z], a: [0, 0.1, 0.75], b: [a, 0, 0] })), 14, { sq: 0.6, shut: [1, 1] }); }
    M.use(A_.seat2); M.skin([[3, 6.9], [5.6, 7.0]].map(([y, a]) => ({ c: [0, y, -9.5], a: [0, 0, 2], b: [a, 0, 0] })), 14, { sq: 0.5, shut: [1, 1] }); M.skin([[5, 6.8, -11.6], [8.4, 6.7, -12.1]].map(([y, a, z]) => ({ c: [0, y, z], a: [0, 0, 0.9], b: [a, 0, 0] })), 14, { sq: 0.5, shut: [1, 1] });
    M.use(A_.trim); M.tube([[4, 7.4, 8.2], [4, 9.2, 6.2]], 0.42, 8); M.tube([[-0.9, 3, 4], [-0.9, 6.2, 3.2]], 0.18, 6); M.use(A_.cream); M.ball([-0.9, 6.3, 3.15], 0.33, 10); M.use(A_.dash2); M.lathe([[1.8, -1.4], [1.82, -0.02], [1.7, 0.02]], 24, IGN, [0, 0.12, -1], { shut: [0, 1] }); M.use(A_.chrome); M.lathe([[0.62, 0], [0.62, 0.3], [0.46, 0.34], [0.3, 0.3]], 16, IGN, [0, 0.12, -1], { shut: [0, 1] }); { const D = new Mesh(); D.use(mat('#ffffff', { glow: 0.25, tex: LOCKTEX(), print: true })); const n = 28, c0 = D.v(0, 0, -0.02, 0, 0, -1, 0.5, 0.5); for (let i = 0; i < n; i++) { const a = i / n * tau; D.v(cos(a) * 1.75, sin(a) * 1.75, -0.02, 0, 0, -1, 0.5 + cos(a) / 2, 0.5 - sin(a) / 2); } for (let i = 0; i < n; i++) D.f(c0, c0 + 1 + (i + 1) % n, c0 + 1 + i); M.put(D, add(IGN, [0, 0, -0.03]), frame([0, -0.12, 1], [0, 1, 0.12])); }
  }));
  const IGN = [0.2, 8.75, 6.0], WHEEL = [4, 9.75, 5.65], WR = frame([0, 0.62, -1], [0, 1, 0.62]);
  const RIM = lazy(() => mesh(M => { const r = 1.95; M.use(A_.trim); M.tube(list(25, i => { const a = i / 24 * tau; return [cos(a) * r, sin(a) * r, 0]; }), 0.24, 8, { shut: [0, 0], up: [0, 0, 1] }); M.use(A_.chrome); for (const a of [0.1, PI - 0.1, -PI / 2]) M.tube([[0, 0, -0.1], [cos(a) * r, sin(a) * r, 0]], 0.15, 6); M.use(A_.mint); M.ball([0, 0, 0.05], 0.55, 12, [1, 1, 0.45]); }));
  // Mirrors: a shell, and a glass that takes its picture from the one painted for it. u runs the other way round: that is what a mirror does.
  const glassOf = pic => mat('#ffffff', { pic });
  const mirrorShell = (w, h, d, m) => mesh(M => { const n = some(22, 0.8); M.use(m); M.skin([[0.3, d], [0.8, d * 0.8], [1, d * 0.3], [1, 0], [0.9, -0.02]].map(([k, z]) => ({ c: [0, 0, z], a: [w * k, 0, 0], b: [0, h * k, 0] })).reverse(), n, { sq: 0.62, shut: [0, 1] }); });
  // The glass looks along -z; its left edge, for whoever looks at it, is u = 0.
  const mirrorGlass = (w, h, m) => mesh(M => { M.use(m); const n = 28, c = M.v(0, 0, 0.06, 0, 0, -1, 0.5, 0.5), i0 = M.n; for (let i = 0; i < n; i++) { const a = i / n * tau, x = w * sharp(cos(a), 0.62), y = h * sharp(sin(a), 0.62); M.v(x, y, 0.06, 0, 0, -1, 0.5 + x / w / 2, 0.5 - y / h / 2); } for (let i = 0; i < n; i++) M.f(c, i0 + (i + 1) % n, i0 + i); });
  // ---- The examiner: small, neat, impressed by nothing. Sits on the left, pressed against the door, and uses the driver's leg for a desk. ----
  const E_ = { skin: mat('#d9a27c', { sh: SHEEN.satin, sc: [0.18, 0.14, 0.12] }), skin2: mat('#c98d68'), hair: satin('#3a3230', 0.8), coat: velvet('#8d6b44', 0.7), coat2: velvet('#74562f', 0.6), shirt: mat('#f3efe4'), tie: satin('#c9952a', 0.8), dark: mat('#1d1b20'), lens: mat('#dff0f6', { glow: 0.5, sh: SHEEN.gloss, sc: [1.4, 1.4, 1.4] }), wire: metal('#3b3d44', 0.8), board: satin('#7c4a2a', 0.5), clip: metal('#cfd5db', 1), paper: null, pen: gloss('#1d2f6b', 1), nib: metal('#e5c25a', 1) };
  const INK = mat('#1a2a86'), FORMW = 3.3, FORMH = 4.7;
  // The form. Lines of it: where a tick goes, as a share of its width and height from the top left.
  const LINES = ['Seat belt', 'Mirrors', 'Signal', 'Distance', 'Over the shoulder', 'Helmet'], boxAt = i => [0.845, 0.262 + i * 0.077], RESULT = [0.36, 0.775], REMARK = [0.1, 0.915];
  // Keep the coordinates of the pen, ticks and handwritten result exact.
  const FORM = lazy(() => mat(white, { print: true, glow: 0.14, tex: texture(512,512,(g,w,h) => {
    const navy = '#173445', teal = '#25716e', cinnabar = '#ac3524', paper = '#fff6db';
    g.fillStyle = wash(g,0,0,440,512,'#fff9e4',paper,'#f6e8cb'); g.fillRect(0,0,w,h);
    speckle(g,w,h,4500,27);
    g.strokeStyle = navy; g.lineWidth = 2; g.strokeRect(13,11,486,490);
    g.fillStyle = navy; g.fillRect(20,18,472,56);
    g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = paper;
    g.font = '900 45px Arial,sans-serif'; g.fillText('DRIVING TEST',33,48,304);
    checks(g,349,31,66,28,6,paper);
    g.fillStyle = cinnabar; g.fillRect(428,21,60,50);
    g.fillStyle = paper; g.font = 'italic 900 38px Arial,sans-serif'; g.fillText('17',434,48);
    g.fillStyle = teal; g.font = 'bold 31px Arial,sans-serif'; g.fillText('1.  Parallel parking',34,96);
    g.fillStyle = '#fffefa'; g.fillRect(27,116,457,234);
    LINES.forEach((t,i) => {
      const [a,b] = boxAt(i), x = a*w, y = b*h;
      if (i%2) { g.fillStyle = '#dae8dc'; g.fillRect(27,y-19,457,39); }
      g.fillStyle = navy; g.font = 'bold 30px Arial,sans-serif'; g.fillText(t,49,y+2,342);
      g.fillStyle = white; g.fillRect(x-17,y-14,34,28);
      g.strokeStyle = navy; g.lineWidth = 3; g.strokeRect(x-17,y-14,34,28);
      g.fillStyle = '#6c9891'; g.fillRect(27,y+19,457,1.6);
    });
    g.fillStyle = teal; g.fillRect(28,364,162,62);
    g.fillStyle = paper; g.font = '900 32px Arial,sans-serif'; g.fillText('RESULT',43,398);
    g.strokeStyle = teal; g.strokeRect(190,RESULT[1]*h-30,288,60);
    g.fillStyle = navy; g.font = 'bold 32px Arial,sans-serif'; g.fillText('Remarks',34,0.872*h);
    g.fillStyle = '#809c98'; g.fillRect(34,477,444,2);
    g.fillStyle = cinnabar; g.fillRect(34,484,94,8);
    for (let x = 335; x < 475; x += 4) g.fillRect(x,484,1 + floor(rnd(x)*3),10);
  }) }));
  const BOARD = made(M => { const w = FORMW / 2, h = FORMH / 2; M.use(E_.board); M.box(-w - 0.16, -h - 0.16, 0, w + 0.16, h + 0.42, 0.14); M.use(E_.clip); M.box(-0.75, h + 0.02, -0.12, 0.75, h + 0.36, 0.06); M.lathe([[0.3, 0], [0.3, 0.12]], 12, [0, h + 0.42, -0.02], [0, 0, 1]); });
  const SHEET = lazy(() => mesh(M => { const w = FORMW / 2, h = FORMH / 2; M.use(FORM()); M.flat([[-w, -h, -0.03], [-w, h, -0.03], [w, h, -0.03], [w, -h, -0.03]], [[0, 1], [0, 0], [1, 0], [1, 1]]); }));
  // A place on the form, in the clipboard's own frame: it faces -z, x runs to the right for whoever reads it.
  const onForm = (u, v, z = -0.05) => [(u - 0.5) * FORMW, (0.5 - v) * FORMH, z];
  // Handwriting: lines through places on the form, drawn up to a share u of their length.
  const inkM = new Mesh(300, 500);
  function ink(pl, lines, u, wide = 0.05) {
    const M = inkM.clear(); M.use(INK); let all = 0; for (const l of lines) for (let i = 1; i < l.length; i++) all += hypot(l[i][0] - l[i - 1][0], (l[i][1] - l[i - 1][1]) * 1.42); let left = all * u, tip = lines[0][0];
    for (const l of lines) for (let i = 1; i < l.length && left > 0; i++) { const a = l[i - 1], b0 = l[i], L = hypot(b0[0] - a[0], (b0[1] - a[1]) * 1.42), q = min(1, left / (L || 1)), b = [lerp(a[0], b0[0], q), lerp(a[1], b0[1], q)], A = onForm(...a), B = onForm(...b), d = norm(sub(B, A)), n = [-d[1] * wide, d[0] * wide, 0], e = d.map(v => v * wide * 0.6); M.flat([sub(sub(A, e), n), add(sub(A, e), n), add(add(B, e), n), sub(add(B, e), n)]); left -= L; tip = b; }
    M.G.forEach(g => { g.m = INK2; }); if (M.n) put(M, pl); return tip;
  }
  const INK2 = { ...INK, two: true };
  const TICK = (i, k = 1) => { const [x, y] = boxAt(i); return [[[x - 0.03 * k, y - 0.002], [x - 0.006 * k, y + 0.025 * k], [x + 0.055 * k, y - 0.045 * k]]]; };
  // A person's hand, and the sleeve to the elbow in one piece with it.
  const manM = new Mesh(1500, 2800);
  function manHand(pl, h, el, r = 0.62) {
    const M = manM.clear(), { g, side, s } = h, n = some(9, 0.75); M.use(E_.skin); M.skin(PALM.map(([x, z, a, b, y]) => ({ c: [x, y, z], a: [a, 0, 0], b: [0, b, 0] })), some(14, 0.75), { sq: 0.85, shut: [0, 1] }); const t = thumb(g); M.ball(add(mid(t.P[0], t.P[1], 0.35), [-0.05, 0.03, 0.06]), 0.2, n, [1, 0.92, 1.35]); for (let k = 0; k < 4; k++) digit(M, finger(k, g), n, 0.95); digit(M, t, n, 1.25);
    put(M, within(pl, h.o, h.R, [side * s, s, s])); const A = manM.clear(), w = h.o, f = app(h.R, [0, 0, 1]), w1 = add(w, f, -0.25), d = norm(sub(el, w1)); A.skin([[add(w, f, 0.06), 0.2, E_.skin], [w1, 0.24, E_.skin], [add(w1, d, 0.12), 0.25, E_.shirt], [add(w1, d, 0.1), 0.34, E_.shirt], [add(w1, d, 0.34), 0.35, E_.shirt], [add(w1, d, 0.32), 0.42, E_.coat], [mid(w1, el, 0.5), 0.47, E_.coat], [el, r * 0.86, E_.coat], [add(el, d, r * 0.5), r * 0.6, E_.coat], [add(el, d, r * 0.72), 0.1, E_.coat]].map(([c, q, m]) => { const a = norm(cross(abs(d[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0], d)), b = cross(d, a); return { c, a: a.map(v => v * q), b: b.map(v => v * q), m }; }), some(12, 0.75), { shut: [1, 1], flip: 1 }); put(A, pl);
  }
  const PENM = made(M => { M.use(E_.nib); M.lathe([[0.012, 0], [0.05, 0.16]], 8, O3, [0, 0, 1], { shut: [1, 0] }); M.use(E_.pen); M.lathe([[0.075, 0.16], [0.085, 0.3], [0.085, 1.5], [0.06, 1.62]], 8, O3, [0, 0, 1]); M.use(E_.nib); M.box(-0.02, 0.07, 1.0, 0.02, 0.12, 1.55); });
  const HEADM = made(M => { const n = some(20, 0.75), R = (y, a, b, z = 0) => ({ c: [0, y, z], a: [0, 0, b], b: [a, 0, 0] }); // faces +z
    M.use(E_.skin); M.skin([R(-0.9, 0.52, 0.5, -0.1), R(-0.3, 0.54, 0.52, -0.08)], n, { shut: [1, 0] }); M.skin([R(-0.55, 0.3, 0.3, 0.28), R(-0.42, 0.62, 0.66, 0.16), R(0, 0.88, 0.94, 0.04), R(0.55, 0.98, 1.05, 0), R(1.05, 0.98, 1.06, -0.03), R(1.5, 0.84, 0.92, -0.06), R(1.8, 0.5, 0.56, -0.08), R(1.88, 0.1, 0.1, -0.08)], n, { shut: [1, 1] });
    for (const s of [1, -1]) M.ball([s * 0.98, 0.55, -0.08], 0.25, 8, [0.45, 1, 0.8]); M.ball([0, 0.42, 1.12], 0.17, 8, [0.9, 1.15, 1.25]); M.use(E_.skin2); M.tube([[-0.28, -0.06, 0.93], [0, -0.07, 0.99], [0.28, -0.06, 0.93]], 0.035, 5);
    M.use(E_.hair); M.skin([R(0.62, 1.02, 0.8, -0.34), R(1.1, 1.06, 0.98, -0.2), R(1.5, 0.95, 1.0, -0.1), R(1.86, 0.62, 0.68, -0.1), R(1.97, 0.1, 0.1, -0.1)], n, { shut: [1, 1] }); M.skin([[[-0.85, 1.28, 0.55], 0.16], [[-0.35, 1.62, 0.86], 0.27], [[0.3, 1.7, 0.84], 0.3], [[0.88, 1.35, 0.5], 0.2]].map(([c, r], i, l) => { const d = norm(sub(l[min(3, i + 1)][0], l[max(0, i - 1)][0])), a = norm(cross([0, 1, 0], d)), b = cross(d, a); return { c, a: a.map(v => v * r), b: b.map(v => v * r) }; }), 10, { shut: [1, 1] }); for (const s of [1, -1]) M.tube([[s * 0.18, 1.02, 1.0], [s * 0.42, 1.08, 0.98], [s * 0.68, 1.0, 0.82]], 0.06, 6);
    // round glasses that only ever show the sky
    for (const s of [1, -1]) { M.use(E_.lens); M.ball([s * 0.41, 0.62, 1.03], 0.35, 16, [1, 1, 0.16]); M.use(E_.wire); M.tube(list(17, i => { const a = i / 16 * tau; return [s * 0.41 + cos(a) * 0.37, 0.62 + sin(a) * 0.37, 1.05]; }), 0.045, 5, { shut: [0, 0], up: [0, 0, 1] }); M.tube([[s * 0.77, 0.66, 1.0], [s * 0.99, 0.66, 0.5], [s * 1.02, 0.62, 0]], 0.04, 5); } M.tube([[-0.06, 0.68, 1.09], [0.06, 0.68, 1.09]], 0.04, 5);
  });
  const TRUNK = made(M => { const n = some(18, 0.7), R = (y, a, b, z = 0, m) => ({ c: [0, y, z], a: [0, 0, b], b: [a, 0, 0], m }); M.skin([R(-0.2, 1.35, 1.1, 0.1, E_.coat), R(1.2, 1.4, 1.1, 0.05, E_.coat), R(3.2, 1.7, 1.08, 0, E_.coat), R(4.5, 1.72, 0.95, -0.05, E_.coat), R(5.1, 1.3, 0.75, -0.1, E_.coat), R(5.35, 0.66, 0.6, -0.08, E_.shirt), R(5.7, 0.58, 0.56, -0.06, E_.shirt)], n, { sq: 0.85, shut: [1, 1] });
    M.use(E_.shirt); M.flat([[-0.55, 5.3, 0.62], [0, 2.2, 1.2], [0, 2.2, 1.2], [0.55, 5.3, 0.62]].filter((_, i) => i !== 2).reverse().map(p => [p[0], p[1], p[2] + 0.02])); M.use(E_.tie); M.skin([[5.2, 0.13, 0.72], [5.0, 0.17, 0.78], [3.2, 0.3, 1.16], [2.3, 0.33, 1.24], [1.95, 0.05, 1.22]].map(([y, a, z]) => ({ c: [0, y, z], a: [0, 0, 0.08], b: [a, 0, 0] })), 8, { shut: [1, 1] }); M.use(E_.coat2); for (const s of [1, -1]) M.skin([[5.25, 0.45, 0.66, 0.2], [4.3, 0.72, 0.98, 0.34], [2.2, 0.2, 1.22, 0.1]].map(([y, x, z, a]) => ({ c: [s * x, y, z], a: [0, 0, 0.07], b: [a, 0, 0.0] })), 8, { shut: [1, 1] }); });
  // p: { at, turn, tip, head: [yaw, nod, tilt], board: {o, R}, pen: a place on the form or null, lift: how far the pen is off the paper, marks: [[lines, u]], handL, handR }
  const BOARDF = { o: [-4.5, 11.7, 1.2], R: mul(spin(1, 0.28), mul(spin(0, 0.85), spin(2, 0.1))) };
  const SIT = { at: [-5.6, 6.0, -2.5], turn: 0.35, tip: 0.05, lean: 0.08, head: [0.15, 0.25, 0], board: { o: [-4.9, 10.1, 1.0], R: mul(spin(1, 0.25), mul(spin(0, 1.2), spin(2, 0.16))) } };
  function examiner(pl, p = {}) {
    const q = { ...SIT, ...p }, B = mul(spin(1, q.turn), mul(spin(0, q.lean), spin(2, q.tip))), up = v => add(q.at, app(B, v)); if (!q.ghost) put(TRUNK(), within(pl, q.at, B)); if (!q.ghost) put(HEADM(), within(pl, up([0, 6.05, 0.05]), mul(B, mul(spin(1, q.head[0]), mul(spin(0, q.head[1]), spin(2, q.head[2]))))));
    if (q.ghost) ; else if (q.stand) put(STANDS(), within(pl, q.at, B)); else M_LEG(pl, q, up); const bp = within(pl, q.board.o, q.board.R), bw = v => add(q.board.o, app(q.board.R, v)); if (q.board.o) { put(BOARD(), bp); put(SHEET(), bp); } let tip = null; for (const [l, u, w] of q.marks || []) tip = ink(bp, l, u, w); if (q.follow && tip) q.pen = tip;
    const arm = (k, h) => { const s = k ? 1 : -1, sh = up([1.5 * s, 4.55, 0]), [el, end] = bendy(sh, h.o, 2.95, 2.85, h.elbow || [s * 0.6, -0.9, -0.2]), M = manM.clear(); M.use(E_.coat); limb(M, sh, el, 0.72, 0.62, 0.56, some(12, 0.75)); put(M, pl); manHand(pl, { ...h, o: end }, el); };
    // the left hand holds the board's edge, the right one the pen
    const gl = q.handL || handAt({ side: 1, s: 0.95, g: GRIP.bar, hold: [0, -0.3, 1.1], p: bw([-FORMW / 2 - 0.1, -0.6, 0.1]), f: app(q.board.R, [1, 0.25, 0.1]), d: app(q.board.R, [0.2, 0, -1]), elbow: [0.1, -1, -0.5] }); arm(0, q.handL ? handAt({ side: 1, s: 0.95, ...gl }) : gl);
    if (q.handR) arm(1, handAt({ side: -1, s: 0.95, ...q.handR })); else { const pt = bw(onForm(...(q.pen || [0.95, 0.5]), -0.06 - (q.lift ?? 0))), ax = norm(app(q.board.R, [0.5, -0.45, -0.85])), R = frame(ax, app(q.board.R, [0, 1, 0])); const g = GRIP.pinch, h = handAt({ side: -1, s: 0.95, g, hold: pinchAt(g), p: add(pt, ax, 0.55), f: norm(app(q.board.R, [-0.55, 0.5, 0.62])), d: norm(app(q.board.R, [-0.72, 0.1, 0.45])), elbow: [0.9, -0.5, -0.3] }); put(PENM(), within(pl, pt, R)); arm(1, h); }
    return { up, bw, bp };
  }
  const STANDS = made(M => { for (const s of [1, -1]) { M.use(E_.coat2); M.tube([[s * 0.72, 0.4, 0], [s * 0.8, -3.9, 0.15], [s * 0.85, -7.9, 0]], [0.95, 0.74, 0.58], 10); M.use(E_.dark); M.skin([[-0.6, 0.4, 0.4], [0.4, 0.5, 0.5], [1.3, 0.5, 0.34], [1.75, 0.3, 0.18]].map(([z, a, b]) => ({ c: [s * 0.9, -8.5 + b * 0.6, z], a: [a, 0, 0], b: [0, b, 0] })), 10, { shut: [1, 1] }); } });
  const LEGS_ = made(M => { M.use(E_.coat2); for (const s of [1, -1]) { limb(M, [s * 0.72, 0.3, 0], [s * 0.8, 0.5, 4.3], 0.95, 0.85, 0.72, 10); limb(M, [s * 0.8, 0.5, 4.3], [s * 0.8, -1.9, 4.9], 0.72, 0.6, 0.5, 10); } }), M_LEG = (pl, q, up) => { put(LEGS_(), within(pl, add(up([0, 0, 0]), [0, -0.35, 0]), spin(1, 0.12))); };

  // ---- The monster: all temper. Ten units tall before it is scaled, its feet at 0, looking along +z. ----
  // Painted rubber suit. The bumpy hide, ribbed foam bib and the ivory
  // caps are shared by all three sizes of the same troublemaker.
  const hide = lazy(() => texture(256,128,g => {
    g.fillStyle = wash(g,0,0,0,128,'#481756','#792c8c','#9c49ae','#702992','#481756');
    g.fillRect(0,0,256,128);
    for (let j = 0; j < 9; j++) for (let i = -1; i < 16; i++) {
      const x = i*16 + j%2*8, y = j*15.5, r = 4 + 4*rnd(i+11,j);
      disc(g,x,y,r,'#56206884');
      disc(g,x,y+1,r*0.89,'#b46ad04b');
      disc(g,x-1,y+r*0.55,r*0.32,'#f5b1f144');
    }
    for (const x of [43,213]) for (const y of [67]) {
      disc(g,x,y,6,'#480c476b'); disc(g,x,y,4,'#d28384'); disc(g,x-1,y+2,1.5,'#ffc29a');
    }
    speckle(g,256,128,1400,8);
  }));
  const bib = lazy(() => texture(128,128,g => {
    g.fillStyle = wash(g,0,0,128,0,'#a44533','#f69948','#ffd384','#f69948','#a44533');
    g.fillRect(0,0,128,128);
    for (let y=6; y<134; y+=20) {
      g.beginPath(); g.moveTo(0,y+4); g.quadraticCurveTo(64,y-11,128,y+4);
      g.strokeStyle = '#64292e73'; g.lineWidth = 3; g.stroke();
      g.translate(0,2); g.beginPath(); g.moveTo(0,y+4); g.quadraticCurveTo(64,y-11,128,y+4);
      g.strokeStyle = '#fff7adcc'; g.lineWidth = 1.6; g.stroke(); g.translate(0,-2);
    }
    speckle(g,128,128,540,9);
  }));
  const claws = lazy(() => texture(64,64,g => {
    g.fillStyle = wash(g,0,0,0,64,'#a85036','#e9aa58','#ffe8a4','#fffbe4','#ffeed4');
    g.fillRect(0,0,64,64);
    for (const y of [8,19,23]) {
      g.fillStyle = '#94393189'; g.fillRect(0,y,64,3);
      g.fillStyle = '#fffdecbb'; g.fillRect(0,y+3,64,1);
    }
    speckle(g,64,64,140,4);
  }));
  const costume = lazy(() => {
    X_.hide.tex = hide(); X_.hide2.tex = hide();
    X_.belly.tex = bib(); X_.horn.tex = claws();
    return X_;
  });
  const X_ = { hide: mat(white), hide2: mat('#c9a7da'), belly: mat(white), horn: mat(white), spike: gloss('#ff7a2e', 0.7), eye: mat('#ffcf30', { glow: 0.6, sh: SHEEN.gloss, sc: [1.3, 1.25, 0.84] }), pupil: mat('#1a0d1f'), mouth: mat('#3a0f2a'), tongue: gloss('#e2557a', 0.6), plaster: mat('#f2c9a2'), pad: mat('#fff4e2') };
  const BELLY = route([[-1, [1.45, 1.2]], [0, [2.45, 2.05]], [1.4, [2.75, 2.3]], [3, [2.5, 2.05]], [3.7, [2.34, 1.94]]]);
  const monM = new Mesh(5200, 9800);
  // p: { hips: [x, y, z], lean, roll, turn, feet: [l, r], hands: [l, r] (places in its own frame), jaw 0..1, eyes: 'mad' | 'shut' | 'wide', puff, hurt: 0..3, head: [yaw, nod, tilt], thing(M, place of a fist) }
  function monster(pl, p = {}, o = {}) {
    costume();
    const M = monM.clear(), n = some(22, 0.62), q = { hips: [0, 2.2, 0], lean: 0, roll: 0, turn: 0, feet: [[-1.5, 0, 0], [1.5, 0, 0]], hands: [[-4, 2.4, 1.2], [4, 2.4, 1.2]], jaw: 0.3, eyes: 'mad', puff: 0, hurt: 0, head: [0, 0, 0], ...p }, B = mul(spin(1, q.turn), mul(spin(0, q.lean), spin(2, q.roll))), up = v => add(q.hips, app(B, v)), ax = (v, k) => app(B, v.map(x => x * k)), k1 = 1 + q.puff * 0.16;
    const ring = (y, a, b, z = 0, m) => ({ c: up([0, y, z]), a: ax([0, 0, 1], b), b: ax([1, 0, 0], a), m });
    M.skin([ring(-1.2, 0.5, 0.4), ring(-0.9, 1.6, 1.3, 0.05), ring(0, 2.45 * k1, 2.05 * k1, 0.1), ring(1.4, 2.75 * k1, 2.3 * k1, 0.1), ring(3, 2.5 * k1, 2.05 * k1, 0), ring(4.3, 2.15, 1.75, 0.05), ring(5.2, 1.95, 1.7, 0.15)].map(r => ({ ...r, m: X_.hide })), n, { shut: [1, 1] });
    M.use(X_.belly); surf(M, (u, v) => { const y = lerp(-0.62, 3.6, v), e = BELLY(y), w = u * 1.02 * sqrt(max(0.0009, 1 - ((v - 0.5) * 1.99) ** 2)); return up([sin(w) * e[0] * k1 * 1.05, y, cos(w) * e[1] * k1 * 1.09 + 0.1]); }, -1, 1, 8, 0.01, 0.99, 8, up([0, 1.5, 0]));
    // head
    const HB = mul(B, mul(spin(1, q.head[0]), mul(spin(0, q.head[1]), spin(2, q.head[2])))), N0 = up([0, 4.9, 0.1]), hp = v => add(N0, app(HB, v)), hx = (v, k) => app(HB, v.map(x => x * k)), hr = (y, a, b, z, m) => ({ c: hp([0, y, z]), a: hx([0, 0, 1], b), b: hx([1, 0, 0], a), m });
    M.skin([hr(-0.6, 1.9, 1.65, 0.05), hr(0.5, 2.15, 1.9, 0.15), hr(1.5, 2.1, 1.85, 0.1), hr(2.5, 1.7, 1.5, 0), hr(3.05, 0.95, 0.9, -0.05), hr(3.2, 0.1, 0.1, -0.05)].map(r => ({ ...r, m: X_.hide })), n, { shut: [1, 1] });
    // the jaw: an underbite with two tusks, hinged at the back
    { const j = q.jaw * 0.75, JR = mul(HB, spin(0, j)), J0 = hp([0, 0.55, -0.1]), jp = v => add(J0, app(JR, v)), jx = (v, k) => app(JR, v.map(x => x * k)); M.skin([[-1.1, 1.2, 0.5, 1.15], [-0.75, 1.95, 1.0, 1.0], [-0.1, 2.15, 1.25, 1.0], [0.05, 1.9, 1.05, 1.0]].map(([y, a, b, z]) => ({ c: jp([0, y, z]), a: jx([0, 0, 1], b * 1.15), b: jx([1, 0, 0], a), m: X_.hide2 })), n, { shut: [1, 0] }); M.use(X_.mouth); M.ball(jp([0, -0.05, 1.0]), 1.15, 12, [1.6, 0.25, 1.0]); M.use(X_.tongue); M.ball(jp([0, 0.08, 1.35]), 0.7, 10, [1.2, 0.35, 1]); M.use(X_.horn); for (const s of [1, -1]) M.tube([jp([s * 1.35, -0.1, 1.75]), jp([s * 1.45, 0.55, 2.0]), jp([s * 1.3, 1.15, 2.0])], [0.34, 0.27, 0.05], 8); for (const x of [-0.6, 0, 0.6]) M.tube([jp([x, -0.05, 2.05]), jp([x, 0.45, 2.1])], [0.22, 0.06], 6); M.use(X_.mouth); M.ball(hp([0, 0.45, 1.15]), 1.0, 12, [1.65, 0.4, 0.85]); }
    // eyes under one heavy brow
    for (const s of [1, -1]) { const e = hp([s * 0.82, 1.55, 1.72]); if (q.eyes === 'shut') { M.use(X_.pupil); M.tube([hp([s * 1.25, 1.72, 1.72]), hp([s * 0.72, 1.5, 1.93]), hp([s * 1.25, 1.3, 1.78])], 0.13, 6); } else { const w = q.eyes === 'wide' ? 1.35 : 1; M.use(X_.eye); M.ball(e, 0.5 * w, 12, [1, 1, 0.7]); M.use(X_.pupil); const g = q.gaze || [0, 0]; M.ball(hp([s * 0.82 - s * 0.05 + g[0] * 0.2, 1.55 + g[1] * 0.2, 1.72 + 0.33 * w]), q.eyes === 'wide' ? 0.13 : 0.19, 8);
        M.use(M_GLINT); M.ball(hp([s*0.77+g[0]*0.2-0.05,1.61+g[1]*0.2,1.72+0.33*w+(w>1 ? 0.11 : 0.17)]),0.05,5);
       } const b = q.eyes === 'wide' ? 0.55 : 0; M.use(X_.hide2); M.tube([hp([s * 1.65, 2.35 + b, 1.2]), hp([s * 0.95, 2.1 + b, 1.85]), hp([s * 0.18, 1.72 + b * 1.4, 2.0])], [0.24, 0.36, 0.28], 8); }
    M.use(X_.pupil); for (const s of [1, -1]) M.ball(hp([s * 0.22, 1.08, 2.0]), 0.13, 6);
    // horns and the crest down its back; one horn is bent over after the first knock
    M.use(X_.horn); for (const s of [1, -1]) { const bent = q.hurt >= 1 && s < 0; M.tube(bent ? [hp([-1.2, 2.3, 0]), hp([-1.95, 2.95, 0]), hp([-2.5, 2.7, 0.15]), hp([-2.75, 1.95, 0.35])] : [hp([s * 1.2, 2.3, 0]), hp([s * 1.95, 2.95, 0]), hp([s * 2.25, 3.75, 0.15]), hp([s * 2.05, 4.5, 0.4])], [0.5, 0.42, 0.28, 0.05], 9); }
    M.use(X_.spike); for (let i = 0; i < 6; i++) { const y = 4.9 - i * 0.95, a = i < 2 ? hp([0, 2.6 - i * 1.25, -1.15 - i * 0.45]) : up([0, y, -1.75 - 0.25 * sin(i)]), d = i < 2 ? hx([0, 0.55, -1], 1.5) : ax([0, 0.5, -1], 1.35); M.tube([a, add(a, d, 0.55), add(a, d, 1)], [0.55, 0.34, 0.04], 7); }
    if (q.hurt >= 2) { M.use(X_.plaster); for (const t of [0.7, -0.7]) { const c = hp([0.95, 2.72, 1.18]), u = hx([cos(t), sin(t), -0.45], 0.62), w = hx([-sin(t), cos(t), -0.35], 0.2), z = hx([0.15, 0.55, 0.8], 0.14); M.skin([{ c: sub(c, u), a: w, b: z }, { c, a: w, b: z }, { c: add(c, u), a: w, b: z }], 8, { shut: [1, 1] }); } }
    // legs and arms: each is one tube from deep inside the body
    for (const k of [0, 1]) { const s = k ? 1 : -1, t = up([1.35 * s, -0.5, -0.2]), f = add(q.feet[k], [0, 0.75, 0]), [kn, en] = bendy(t, f, 1.75, 1.75, app(B, [0.8 * s, 0.1, 1])); M.use(X_.hide); M.tube([t, mid(t, kn, 0.6), kn, mid(kn, en, 0.6), en], [1.05, 1.0, 0.92, 0.8, 0.78], some(12, 0.7), { up: [1, 0.1, 0] }); M.use(X_.hide2); M.ball(add(en, app(B, [0, -0.2, 0.45])), 0.98, 10, [1.02, 0.66, 1.25]); M.use(X_.horn); for (const x of [-0.55, 0, 0.55]) M.ball(add(en, app(B, [x, -0.42, 1.55])), 0.3, 6, [0.9, 0.8, 1.3]); }
    const fists = []; for (const k of [0, 1]) { const s = k ? 1 : -1, sh = up([1.75 * s, 3.9, 0]), [el, h] = bendy(sh, q.hands[k], 2.7, 2.7, app(B, q.elbows?.[k] || [0.9 * s, -0.5, -0.5])); M.use(X_.hide); M.tube([sh, mid(sh, el, 0.55), el, mid(el, h, 0.5), h], [1.05, 0.82, 0.74, 0.86, 0.8], some(12, 0.7)); const d = norm(sub(h, el)), a = norm(cross(d, app(B, [0, 0.2, 1]))), b = cross(a, d), c = add(h, d, 0.55); M.use(X_.hide2); M.ball(c, 1.06, 12); for (let i = 0; i < 4; i++) { const c1 = add(add(add(c, a, (i - 1.5) * 0.5), d, 0.45), b, 0.72); M.ball(c1, 0.42, 8); } M.ball(add(add(c, a, -s * 0.95), b, 0.5), 0.42, 8); fists.push({ o: c, d, a, b }); }
    if (q.tail !== false) { M.use(X_.hide); const w = q.wag || 0; M.tube([up([0, -0.1, -1.2]), up([0.2 * w, -0.9, -2.6]), up([0.9 * w, -1.0, -3.9]), up([1.8 * w, -0.3, -4.9])], [1.1, 0.8, 0.5, 0.3], 10); M.use(X_.spike); M.ball(up([1.9 * w, -0.1, -5.1]), 0.62, 8); }
    const place = { o: pl.o, R: pl.R, s: pl.s || 1 }; put(M, { ...place, dim: o.dim ?? 1 }); o.shadow?.(M, place);
    return { place, w: v => add(pl.o, app(pl.R, v.map(x => x * (pl.s || 1)))), fists, hp };
  }
  // ---- The street: a bright morning in an ordinary neighbourhood. The free space is at 0, 0; the kerb on the left at x = -10.5. ----
  const KERB = -10.5, LEFTX = -38, RIGHTX = 92, rnd = (i, k = 0) => noise(i * 12.9898 + k * 78.233 + 3.1);
  // Signwriting, window boxes and things on the shelves, baked into the
  // same five fronts that are reflected in the mirrors and torn apart.
  function wash(g, x, y, u, v, ...colors) {
    const q = g.createLinearGradient(x, y, u, v);
    colors.forEach((c, i) => q.addColorStop(i / (colors.length - 1), c));
    return q;
  }
  function speckle(g, w, h, count, seed) {
    for (let i = 0; i < count; i++) {
      g.fillStyle = i % 3 ? '#3c253521' : '#fff8cf52';
      g.fillRect(w * rnd(i, seed), h * rnd(i, seed + 1), 0.45 + 3 * rnd(i, seed + 2) ** 4, 0.58);
    }
  }
  function checks(g, x, y, w, h, n, color) {
    g.fillStyle = color;
    for (let j = 0; j < 2; j++) for (let i = j; i < n; i += 2)
      g.fillRect(x + w * i / n, y + h * j / 2, w / n, h / 2);
  }
  function flowerBox(g, x, y, w, seed) {
    g.fillStyle = '#3d3549'; g.fillRect(x, y - 3, w, 5);
    for (let j = 0; j < w * 1.5; j++) {
      const a = x + w * rnd(j, seed), b = y - 2 - 6 * rnd(j, seed + 3);
      disc(g, a, b, 2.4, ['#1d5255', '#43754f', '#84a548'][j % 3]);
      if (j % 4 === 0) disc(g, a, b - 2, 1.6, j % 8 ? '#ff7760' : '#ffdb8a');
    }
    g.fillStyle = '#b6593e'; g.fillRect(x, y, w, 4);
    g.fillStyle = '#ffd984'; g.fillRect(x, y, w, 1);
  }
  // Same scale for the tiled pavement on either side and a single
  // repeating swatch for the tarmac. The parking lines stay independent.
  const tar = lazy(() => mat(white, { ground: true, tex: texture(256, 256, g => {
    g.fillStyle = wash(g, 0, 0, 256, 0, '#6d6a73', '#646272', '#777481', '#63616e', '#6d6a73');
    g.fillRect(0, 0, 256, 256);
    for (let j = 0; j < 150; j++) {
      const x = 15 + 222 * rnd(j, 1);
      g.fillStyle = j % 4 ? '#2a26311a' : '#ffe8a91c';
      g.fillRect(x, 48 * rnd(j, 2), 0.6 + 2 * rnd(j, 4), 210 * rnd(j, 7));
    }
    speckle(g, 256, 256, 5400, 44);
    g.strokeStyle = '#30293855'; g.lineWidth = 1;
    g.beginPath(); g.moveTo(0, 84); g.lineTo(14, 90); g.lineTo(19, 87); g.lineTo(38, 100);
    g.lineTo(44, 101); g.lineTo(55, 118); g.moveTo(38, 100); g.lineTo(51, 96); g.stroke();
    // A recessed manhole with a cast tread and four fastening tabs.
    g.translate(215, 111);
    disc(g, 0, 0, 19, '#413b48'); disc(g, 0, 0, 17.5, '#9d9083'); disc(g, 0, 0, 16, '#474755');
    for (let j = 0; j < 8; j++) {
      g.rotate(PI/4); g.fillStyle = '#776e75'; g.fillRect(-1, 3, 2, 11);
      if (j % 2) disc(g, 0, 16, 1.6, '#2b2938');
    }
  }) }));
  const paving = lazy(() => mat(white, { ground: true, tex: texture(128, 256, g => {
    g.fillStyle = '#9c8881'; g.fillRect(0, 0, 128, 256);
    for (let j = 0; j < 12; j++) for (let i = -1; i < 4; i++) {
      const x = 32 * i + (j % 2) * 16, y = 256 * j / 12;
      g.fillStyle = '#f6e1ba'; g.fillRect(x, y, 31, 20.5);
      g.fillStyle = ['#d6bca2', '#ceb098', '#dfc5a9'][floor(2.99 * rnd(i + 5*j, 11))]; g.fillRect(x, y+1, 31, 19);
    }
    speckle(g, 128, 256, 750, 26);
    g.fillStyle = wash(g, 0, 0, 128, 0, '#39345077', '#41304100', '#57434004', '#8471714d'); g.fillRect(0, 0, 128, 256);
  }) }));
  // Seamless skyscape. Brush in the shadow of each bank first, then
  // catch its sunlit contours and drag out the smaller wisps underneath.
  const CLOUDS = lazy(() => {
    const cv = document.createElement('canvas'); cv.width = 1536; cv.height = 384;
    const g = cv.getContext('2d');
    function dab(x, y, w, h, col) {
      g.fillStyle = col; g.beginPath(); g.ellipse(x, y, w, h, -0.03, 0, tau); g.fill();
    }
    for (const [x,y,s] of [[240,214,1.15],[574,110,0.6],[918,215,1.28],[1308,128,0.85]]) {
      for (let pass = 0; pass < 2; pass++) for (let i = 0; i < 53; i++) {
        const a = 2 * rnd(i, x) - 1, u = (1 - abs(a)) ** 0.75;
        const cx = x + a * 160 * s, cy = y - s * u * 80 * rnd(i, 21);
        const r = s * (9 + 58 * rnd(i, y) * u), b = r * (0.6 + rnd(i, 37) * 0.45);
        if (!pass) dab(cx, cy, r * 1.35, b, '#94b7d499');
        else {
          dab(cx, cy - 7, r * 1.22, b, wash(g, cx, cy-b-7, cx, cy+b, '#fffce9', '#f7fbff', '#cee1f3', '#a6c5e465'));
          dab(cx-r*0.16, cy-b-2, r*0.54, b*0.22, '#fffbe977');
        }
      }
      for (let i = 0; i < 110; i++) {
        const a = rnd(i,x+31) - 0.5;
        dab(x + a * 333 * s, y + s * (rnd(i,y) - 0.46) * 85, s * (6 + 42 * rnd(i,78)), 0.4 + rnd(i,18)**2 * 3, '#ffffff50');
      }
    }
    return cv;
  });

  const facade = (wall, dark, sign, word, door) => texture(256, 256, g => {
    const cream = '#fff0cd', seed = word.charCodeAt(0) + word.length;
    g.fillStyle = wash(g, 0, 0, 12, 256, dark, wall, wall, dark, wall); g.fillRect(0, 0, 256, 256);
    for (let j = 0; j < 32; j++) {
      g.fillStyle = '#68292c24'; g.fillRect(0, 8 * j, 256, 0.75);
      for (let i = -1; i < 14; i++) {
        const x = 20 * i + 10 * (j % 2);
        g.fillRect(x, 8 * j, 0.8, 8);
        g.fillStyle = rnd(i + 21 * j, seed) < 0.35 ? '#7c343114' : '#fffbda21';
        g.fillRect(x, 8 * j + 1, 20, 7);
      }
    }
    for (const x of [3, 250]) {
      g.fillStyle = '#4e273b66'; g.fillRect(x + 2, 0, 4, 256);
      g.fillStyle = dark; g.fillRect(x, 0, 4, 256);
      g.fillStyle = cream; g.fillRect(x, 0, 1, 256);
    }
    for (let j = 0; j < 6; j++) {
      const x = 24 + (j % 3) * 78, y = 16 + (j > 2 ? 62 : 0);
      g.fillStyle = '#4724317a'; g.fillRect(x - 6, y - 4, 67, 51);
      g.fillStyle = cream; g.fillRect(x - 4, y - 4, 60, 42);
      g.fillStyle = '#323049'; g.fillRect(x - 1, y - 1, 54, 38);
      g.fillStyle = wash(g, x, y, x + 8, y + 36, '#27435d', '#588aa4', '#85bcc5', '#304c65');
      g.fillRect(x, y, 52, 36);
      for (const s of [0, 1]) {
        g.fillStyle = s ? '#eed5a492' : '#fff3d381';
        const w = 4 + rnd(j + s, seed) * 12;
        g.fillRect(x + s * (52 - w), y, w, 34);
        g.fillStyle = '#583c4355'; g.fillRect(x + s * (52 - w) + 2, y, 2, 34);
      }
      for (let k = 0; k < 7; k++) {
        g.fillStyle = '#254460a3'; g.fillRect(x + 7 * k, y + 35, 9, -12 * rnd(k, j));
      }
      g.fillStyle = '#fff7d646';
      for (const k of [13, 20]) {
        g.beginPath(); g.moveTo(x+k+13,y); g.lineTo(x+k+18,y); g.lineTo(x+k+5,y+36); g.lineTo(x+k,y+36); g.fill();
      }
      g.fillStyle = cream; g.fillRect(x + 25, y, 2.3, 36); g.fillRect(x, y + 8, 52, 2);
      g.fillStyle = dark; g.fillRect(x - 7, y + 39, 66, 4);
      g.fillStyle = '#fff3cf'; g.fillRect(x - 7, y + 37, 66, 2);
      if (rnd(j, seed + 1) > 0.43) flowerBox(g, x + 5, y + 35, 42, seed + j);
      else if (j > 2) {
        g.fillStyle = '#333041'; g.fillRect(x - 4, y + 28, 60, 2);
        for (let k = 0; k < 9; k++) g.fillRect(x + k * 6, y + 28, 1.6, 10);
      }
    }
    g.fillStyle = dark; g.fillRect(0, 132, 256, 8);
    g.fillStyle = cream; g.fillRect(0, 131, 256, 2);
    g.fillStyle = '#3d233a'; g.fillRect(7, 139, 242, 37);
    g.fillStyle = sign; g.fillRect(8, 139, 240, 34);
    g.strokeStyle = '#ffe394'; g.lineWidth = 1.2; g.strokeRect(11, 142, 234, 28);
    for (const x of [38, 218]) {
      disc(g, x, 156, 9, '#ffcf80');
      g.fillStyle = sign; g.fillRect(x - 6, 155, 12, 2);
    }
    g.font = '900 24px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#3c203e8e'; g.fillText(word, 129, 159); g.fillStyle = '#fff8dd'; g.fillText(word, 128, 157);
    g.fillStyle = '#251e32'; g.fillRect(14, 177, 146, 62);
    g.fillStyle = wash(g, 0, 180, 0, 236, '#242333', '#734839', '#e5a257'); g.fillRect(18, 181, 138, 54);
    for (const y of [208, 233]) {
      for (let j = 0; j < 7; j++) {
        const x = 22 + j * 19;
        if (word === 'BREAD') {
          g.fillStyle = '#f7ac4a'; g.beginPath(); g.ellipse(x+8,y-6,8,6,0,0,tau); g.fill();
          g.fillStyle = '#ffe4a1'; for (let k = 0; k < 3; k++) g.fillRect(x + 3 + k * 4, y - 10, 2, 4);
        } else if (word === 'FLOWERS') {
          flowerBox(g, x, y - 5, 16, j);
        } else if (word === 'SHOES') {
          g.fillStyle = j % 2 ? '#ffba4c' : '#ea6758'; g.fillRect(x, y-8, 8, 7); g.fillRect(x, y-5, 15, 5);
          g.fillStyle = cream; g.fillRect(x, y-2, 15, 2);
        } else for (let k = 0; k < 3; k++) {
          g.fillStyle = ['#d15543', '#efb350', '#649d88', '#ffe8b3'][(k+j) % 4];
          g.fillRect(x + 6*k, y, 5, -7 - rnd(k,j)*11);
        }
      }
      g.fillStyle = '#3c2a39'; g.fillRect(18, y, 138, 3);
    }
    g.fillStyle = door; g.fillRect(176, 176, 56, 78);
    for (const x of [16, 60, 109, 155, 180, 226]) g.fillRect(x, 178, 3, 60);
    g.fillStyle = '#79a9bb'; g.fillRect(184, 183, 40, 36);
    g.fillStyle = cream; g.fillRect(191, 203, 26, 8); g.fillRect(181, 222, 5, 6);
    g.fillStyle = wash(g, 34, 176, 41, 237, '#171c3adb', '#3835663b', '#fffbc434'); g.fillRect(13, 174, 147, 66);
    g.fillStyle = dark; g.fillRect(0, 248, 256, 8);
    speckle(g, 256, 256, 1600, seed);
  });
  const SHOPS = [['#e9b98a', '#9a5f3c', '#b5452f', 'BREAD', '#6e3a24', '#c8402f'], ['#f1dfae', '#a98b4c', '#3f7a4c', 'FLOWERS', '#2f5c3c', '#4f9a5c'], ['#d98f78', '#8a4a3c', '#3c4f86', 'BOOKS', '#2c3a66', '#e0b03c'], ['#f3ead8', '#a8937a', '#c98a2c', 'TEA', '#8a5a1c', '#d9963a'], ['#c9d3a8', '#7c8a58', '#8a3f5c', 'SHOES', '#5c2a40', '#b8527a']];
  const S_ = { roof: lazy(() => [mat('#a8503a'), mat('#7b5a4c'), mat('#8f3f34'), mat('#5d6b78'), mat('#a06a3c')]), in: mat('#3a2c28', { two: true }), plank: mat('#9c6b40', { two: true }), rubble: mat('#c9ad90'), rubble2: mat('#a88468'), leaf: mat('#bbd3c7'), leaf2: mat('#fff7eb'), bark: mat('#7a5638'), pole: mat('#8d8a86'), wire: mat('#3a3a40'), kerb: mat('#e4dbc8'), line: mat('#f2efe6') };
  const FACES_ = list(5, i => lazy(() => mat('#ffffff', { tex: facade(...SHOPS[i].slice(0, 5)) }))), WALLS = list(5, i => lazy(() => mat(SHOPS[i][0])));
  // A house stands at its middle, its front at x = 0 looking along +x. Broken, its front ends in a jagged edge and the rest is a heap.
  const houseSize = i => ({ w: 32 + 10 * rnd(i, 1), h: 44 + 30 * rnd(i, 2), k: floor(rnd(i, 3) * 4.99) });
  const FLIPU = 1;
  const house = (i, broken) => mesh(M => {
    const { w, h, k } = houseSize(i), d = 30, a = w / 2; M.use(FACES_[k]());
    const uv = (y, z) => [0.5 + z / w * FLIPU, 1 - y / h];
    if (!broken) {
      M.flat([[0, 0, a], [0, h, a], [0, h, -a], [0, 0, -a]].reverse(), [[1, 1], [1, 0], [0, 0], [0, 1]].reverse()); M.use(WALLS[k]()); M.box(-d, 0, -a, -0.02, h, a, 'ru');
      const R = S_.roof()[(i * 3) % 5]; M.use(R); if (i % 3) { const q = 11 + 5 * rnd(i, 5), e = 2.2, p = [[e, h - 0.5], [-d / 2, h + q], [-d - e, h - 0.5]]; M.flat([[p[0][0], p[0][1], a + 1], [p[0][0], p[0][1], -a - 1], [p[1][0], p[1][1], -a - 1], [p[1][0], p[1][1], a + 1]]); M.flat([[p[2][0], p[2][1], -a - 1], [p[2][0], p[2][1], a + 1], [p[1][0], p[1][1], a + 1], [p[1][0], p[1][1], -a - 1]]); M.use(WALLS[k]()); M.flat([[0, h, a], [-d / 2, h + q - 1, a], [-d, h, a]].reverse()); M.flat([[0, h, -a], [-d / 2, h + q - 1, -a], [-d, h, -a]]); M.use(R); M.box(-9, h + 2, a * 0.3, -5, h + q + 5, a * 0.3 + 4, 'u'); }
      else { M.box(-1, h, -a - 0.6, 1, h + 3, a + 0.6, 'u'); M.use(WALLS[(k + 2) % 5]()); M.lathe([[4.5, 0], [4.5, 8], [0.2, 11]], 12, [-d / 2, h + 1, -a * 0.3], [0, 1, 0]); M.use(S_.pole); M.tube([[-6, h, a * 0.5], [-6, h + 11, a * 0.5]], 0.3, 5); M.tube([[-6, h + 10, a * 0.5 - 4], [-6, h + 10, a * 0.5 + 4]], 0.22, 4); }
      // the awning over the shop window, in two colours
      const y = h * 0.325, q = 8; for (let j = 0; j < 6; j++) { M.use(j % 2 ? AW_(k) : S_.kerb); const z0 = lerp(a * 0.88, -a * 0.22, j / 6), z1 = lerp(a * 0.88, -a * 0.22, (j + 1) / 6); M.flat([[0.3, y, z0], [q, y - 4.5, z0], [q, y - 4.5, z1], [0.3, y, z1]]); M.flat([[q, y - 4.5, z0], [q, y - 6.3, z0], [q, y - 6.3, z1], [q, y - 4.5, z1]]); }
      return;
    }
    const n = 9, top = list(n + 1, j => h * clamp(0.1 + 1.15 * abs(j / n - 0.4 + 0.5 * (rnd(i, 9) - 0.5)) ** 1.25 + 0.16 * rnd(i * 7 + j, 4), 0.08, 0.9)); for (let j = 0; j < n; j++) { const z0 = lerp(a, -a, j / n), z1 = lerp(a, -a, (j + 1) / n), p = [[0, 0, z0], [0, 0, z1], [0, top[j + 1], z1], [0, top[j], z0]]; M.use(FACES_[k]()); M.flat(p, p.map(([, yy, z]) => uv(yy, z))); M.use(S_.in); M.flat(p.map(v => [-1.4, v[1], v[2]]).reverse()); M.use(WALLS[k]()); M.flat([[0, top[j], z0], [0, top[j + 1], z1], [-1.4, top[j + 1], z1], [-1.4, top[j], z0]]); }
    M.use(S_.in); M.flat([[-d, 0, a], [-d, 0, -a], [-d, h * 0.3, -a], [-d, h * 0.5, a]]); for (const s of [1, -1]) { M.use(WALLS[k]()); M.plate([[0, 0], [0, top[s > 0 ? 0 : n]], [-8, h * 0.3], [-15, h * 0.42], [-22, h * 0.15], [-d, h * 0.3], [-d, 0]].map(([x, y]) => [x, y]).reverse().reverse(), s * a - 0.6, s * a + 0.6, { side: S_.rubble }); }
    for (let j = 0; j < 7; j++) { M.use(S_.plank); const z = lerp(-a, a, rnd(i * 5 + j, 1)), q = add([-6 - 14 * rnd(j, 2), 2, z], [(rnd(i + j, 3) - 0.3) * 16, 8 + 18 * rnd(i * 3 + j, 4), (rnd(j, 5) - 0.5) * 16]); M.tube([[-6 - 14 * rnd(j, 2), 1, z], q], 0.7, 4); }
    for (let j = 0; j < some(26, 0.7); j++) { M.use(j % 3 ? S_.rubble : j % 2 ? S_.rubble2 : S_.roof()[(i * 3) % 5]); const r = 1.2 + 3.2 * rnd(i * 11 + j, 6) ** 2, x = 5 - 26 * rnd(i * 13 + j, 7), z = lerp(-a, a, rnd(i * 17 + j, 8)), hh = (x < 0 ? 6 : 0) * rnd(j, 9); const B = new Mesh(40, 40); B.use(M.G[M.G.length - 1].m); B.box(-r, -r * 0.6, -r * 0.8, r, r * 0.6, r * 0.8); M.put(B, [x, hh + r * 0.4, z], turn3(rnd(j, 1) * 3, rnd(j, 2) * 3, rnd(j, 3) * 3)); }
  });
  const AWS = {}, AW_ = k => AWS[k] ||= mat(SHOPS[k][5], { two: true });
  // Which house stands where: both sides of the street, from far behind to far ahead.
  const ROWS = (() => { const out = []; for (const s of [-1, 1]) { let z = -470, i = s > 0 ? 40 : 0; while (z < 420) { const { w, h } = houseSize(i); out.push({ i, s, z: z + w / 2, w, h }); z += w + 1.5 + (i % 4 === 2 ? 9 : 0); i++; } } return out; })();
  const HOUSES = new Map(), houseOf = (i, b) => { const k = i * 2 + (b ? 1 : 0); let M = HOUSES.get(k); if (!M) HOUSES.set(k, M = house(i, b)); return M; };
  const FACER = spin(1, 0), FACEL = spin(1, PI);
  const ROAD = made(M => { M.use(tar()); for (let z = -480; z < 420; z += 60) M.sheet([RIGHTX - 24, 0, z], [KERB - RIGHTX + 24, 0, 0], [0, 0, 60], 2, 1); });
  const WALK = made(M => { for (const [x0, x1] of [[LEFTX, KERB], [RIGHTX - 24, RIGHTX]]) { M.use(paving()); for (let z = -480; z < 420; z += 60) { M.sheet([x1, 0.9, z], [x0-x1, 0, 0], [0, 0, 60], 1, 1); } const k = x0 < 0 ? x1 : x0, s = x0 < 0 ? 1 : -1; M.use(S_.kerb); for (let z = -480; z < 420; z += 60) { M.flat(s > 0 ? [[k, 0, z + 60], [k, 0, z], [k, 1, z], [k, 1, z + 60]] : [[k, 0, z], [k, 0, z + 60], [k, 1, z + 60], [k, 1, z]]); M.flat(s > 0 ? [[k, 1, z], [k - 1.6, 1, z], [k - 1.6, 1, z + 60], [k, 1, z + 60]] : [[k + 1.6, 1, z], [k, 1, z], [k, 1, z + 60], [k + 1.6, 1, z + 60]]); } } M.use(mat('#b7a88f')); for (let z = -200; z < 160; z += 9) { M.flat([[KERB - 1.8, 0.93, z], [LEFTX, 0.93, z], [LEFTX, 0.93, z + 0.3], [KERB - 1.8, 0.93, z + 0.3]]); } });
  // Paint on the road and the shade of the right-hand houses: laid on what is already there, so nothing flickers.
  const paintOn = m => ({ ...mat('#000000'), shade: m, two: true, tol: 0.014 }), LINES_ = made(M => { const q = (x0, z0, x1, z1) => M.flat([[x1, 0.02, z0], [x0, 0.02, z0], [x0, 0.02, z1], [x1, 0.02, z1]]); M.use(paintOn([1.75, 1.78, 1.76])); for (let z = -460; z < 420; z += 22) q(38.4, z, 39.8, z + 12); q(10.6, -18.3, 11.3, 18.3); q(KERB + 0.4, -18.3, 11, -17.7); q(KERB + 0.4, 17.7, 11, 18.3); for (let i = 0; i < 9; i++) q(KERB + 4 + i * 9, 120, KERB + 8.6 + i * 9, 146); });
  const SHADY = made(M => { M.use(paintOn([0.66, 0.66, 0.76])); for (const r of ROWS) if (r.s > 0) { const k = r.h * 0.57, a = r.w / 2 + 0.8, sz = r.h * 0.65; M.flat([[RIGHTX, 0.02, r.z - a], [RIGHTX - k, 0.02, r.z - a - sz], [RIGHTX - k, 0.02, r.z + a - sz], [RIGHTX, 0.02, r.z + a]]); } });
  const leaves = lazy(() => texture(128,64,g => {
    g.fillStyle = wash(g,0,0,0,64,'#434047','#568053','#a8be53','#dae376'); g.fillRect(0,0,128,64);
    for (let j=0;j<620;j++) {
      const x = 128*rnd(j,93), y = 64*rnd(j,24);
      disc(g,x,y,1+rnd(j,21)*4,j%3?'#113c4636':'#fff79072');
    }
  }));
  const TREE = list(2, k => made(M => { M.use(S_.bark); M.tube([[0, 0, 0], [0.4, 9, 0.3], [0, 17, 0]], [1.1, 0.8, 0.7], 7); const n = some(12, 0.75); for (const [x, y, z, r, q] of [[0, 23, 0, 7.5, 0], [-4.5, 19.5, 2, 5, 1], [4.6, 20, -2, 5.4, 0], [1, 28.5, 1, 5, 1], [0.5, 20, 5, 4.6, 1]]) { const foliage = (q + k) % 2 ? S_.leaf : S_.leaf2; foliage.tex = leaves(); M.use(foliage); M.ball([x, y, z], r, n); } }));
  const POLE = made(M => { M.use(S_.pole); M.tube([[0, 0, 0], [0, 64, 0]], [1, 0.7], 8); M.tube([[-7, 58, 0], [7, 58, 0]], 0.5, 5); M.tube([[-5, 52, 0], [5, 52, 0]], 0.45, 5); M.use(S_.wire); for (const x of [-6.4, -2.2, 2.2, 6.4]) M.tube(list(9, i => { const u = i / 8; return [x, 59 - 20 * u * (1 - u), u * 88]; }), 0.16, 3); M.use(R_.white); M.skin([[41, 1.2], [44, 2.1], [45.6, 1.9], [46, 0.3]].map(([y, r]) => ({ c: [5.5, y, 0], a: [0, 0, r], b: [r, 0, 0] })), 10, { shut: [1, 1] }); M.use(S_.pole); M.tube([[0, 48, 0], [5.5, 47.5, 0], [5.5, 45.5, 0]], 0.35, 5); });
  const STUMP = made(M => { M.use(S_.pole); M.tube([[0, 0, 0], [0.5, 11, 0.4]], [1, 0.95], 7); M.tube([[0.5, 10.5, 0.4], [-8, 5, 6], [-17, 0.9, 13]], [0.95, 0.9, 0.75], 7); M.tube([[-13, 0.8, 18], [-19, 1.2, 8]], 0.5, 5); });
  const PLANTS = [[-20, 62, 0], [-24, 148, 1], [-22, -52, 1], [-21, -128, 0], [-24, -215, 1], [-21, -300, 0], [80, 30, 1], [78, 120, 0], [80, -70, 0], [79, -170, 1], [80, -260, 0]], POLES = [-14.5].flatMap(x => [-272, -184, -96, -8, 80, 168].map(z => [x, z]));
  // One hazy skyline past the crossing. Put the buildings in front of
  // a low ridge so the roadway doesn't appear to end in the sky.
  const horizon = lazy(() => mat(white, { tex: texture(512,128,g => {
    g.fillStyle = wash(g,0,0,0,128,'#9cc6d0','#7299b2','#6b8098','#414866'); g.fillRect(0,0,512,128);
    for (let i=0; i<63; i++) {
      const x = 8*i, y = 50 + rnd(i,7)*38;
      g.fillStyle = i%3 ? '#465d76' : '#879ab0'; g.fillRect(x,y,9,110);
      if (i%5===0) g.fillRect(x+3,y-8,1,8);
      for (let j=0;j<6;j++) {
        g.fillStyle = j%3 ? '#c0ced5' : '#e8d697'; g.fillRect(x+1,y+3+5*j,5,2);
      }
    }
  }) }));
  const offices = lazy(() => mat(white, { tex: texture(64,128,g => {
    g.fillStyle = wash(g,0,0,64,19,'#495f82','#8bacc1','#637d99'); g.fillRect(0,0,64,128);
    for (let j=0;j<19;j++) for (let i=0;i<5;i++) {
      g.fillStyle = rnd(j,i) > 0.5 ? '#234769' : '#4a7790'; g.fillRect(i*12+3,j*6+3,10,4);
      g.fillStyle = '#aacada'; g.fillRect(i*12+3,j*6+3,9,1);
    }
  }) }));
  const FAR = made(M => {
    M.use(horizon()); M.sheet([490,-24,28],[-980,0,0],[0,75,0],1,1);
    for (let i=0;i<26;i++) {
      const x = (i-13)*34+20*rnd(i,1), h = 60 + 112*rnd(i,2), w = 26+16*rnd(i,3);
      M.use(offices()); M.sheet([x+w,0,0],[-w,0,0],[0,h,0],1,1);
      M.use(S_.pole); M.box(x,0,0,x+w,h,20,'ufb');
      if (i%2) M.box(x+4,h,0,x+w-8,h+7,12);
      if (i%3===1) M.box(x+10,h,0,x+12,h+22,2);
    }
  });
  // Everything that stands still. wreck: z behind which the monster has been at work; only: draw less, for a mirror.
  function street({ wreck = -1e9, mirror = false, shadows = true, skip = -1, plants = true } = {}) {
    const back0 = cam.w[2] < -0.2, h0 = HAZE.k; put(ROAD(), { haze: false }); put(WALK(), { haze: false }); newShadow(); put(LINES_()); newShadow(); if (shadows) put(SHADY());
    for (const r of ROWS) { const far = abs(r.z - cam.pos[2]); if (mirror && far > 420 || r.i === skip) continue; const dz = r.z - cam.pos[2]; if (dz * cam.w[2] < -40 - r.w && abs(cam.w[2]) > 0.55) continue; put(houseOf(r.i, r.z < wreck), { o: [r.s > 0 ? RIGHTX : LEFTX, 0, r.z], R: r.s > 0 ? FACEL : FACER }); }
    if (plants) for (const [x, z, k] of PLANTS) if (z > wreck) put(TREE[k](), { o: [x, 0.8, z], R: spin(1, z) }); if (plants) for (const [x, z] of POLES) if (z > wreck) put(POLE(), { o: [x, 0.8, z] }); else put(STUMP(), { o: [x, 0.8, z], R: spin(1, z) });
    HAZE.k = h0 * 1.5; put(FAR(), { o: [25, 0, back0 ? -640 : 560], R: back0 ? FACEL : ONE }); HAZE.k = h0;
  }
  // ---- The sky, behind everything: painted on the page's own canvas, and as plain colours for the mirrors. ----
  const SKY = { top: '#175aa3', mid: '#74bde3', low: '#ffdfb4', dark: 0 };
  function sky(b, X, Y, gloom = 0) {
    const pitch = Math.asin(clamp(cam.w[1], -1, 1)), yaw = atan2(cam.w[0], cam.w[2]), hz = cam.y + cam.f * Math.tan(pitch), mx = (a, q) => tint(a, '#3b3550', gloom * q), g = b.createLinearGradient(0, hz - 900, 0, hz + 40); g.addColorStop(0, mx(SKY.top, 0.8)); g.addColorStop(0.62, mx(SKY.mid, 0.72)); g.addColorStop(1, mx(SKY.low, 0.6)); b.fillStyle = g; b.fillRect(-X - 9, -Y - 9, 2 * X + 18, 2 * Y + 18);
    b.globalAlpha = 0.98 - 0.68 * gloom; const W0 = cam.f * tau * 0.8, x0 = -frac(yaw / tau + 0.13) * W0; for (let i = -2; i < 3; i++) { const x = x0 + i * W0 / 2; if (x > X || x + W0 / 2 < -X) continue; b.drawImage(CLOUDS(), x, hz - cam.f * 0.72, W0 / 2, cam.f * 0.62); } b.globalAlpha = 1;
  }
  const packed = h => { const v = parseInt(h.slice(1), 16); return 0xff000000 | (v & 255) << 16 | (v & 0xff00) | v >>> 16; };
  const skyInto = (c, gloom = 0) => () => { const pitch = Math.asin(clamp(c.w[1], -1, 1)), hz = H / 2 + c.y + c.f * Math.tan(pitch); for (let y = 0; y < H; y++) { const u = clamp((hz - y) / (c.f * 0.7), 0, 1), col = packed(tint(u > 0.4 ? tint(SKY.mid, SKY.top, (u - 0.4) / 0.6) : tint(SKY.low, SKY.mid, u / 0.4), '#3b3550', gloom * 0.7)); C.fill(col, y * W, (y + 1) * W); } };
  // Light of the day; gloom 0 to 1 as something very large comes to stand in front of it.
  function day(gloom = 0) { const k = 1 - 0.55 * gloom; LT = { up: [0.34 * k, 0.46 * k, 0.67 * (1 - 0.47 * gloom)], down: [0.30 * k, 0.235 * k, 0.245 * k], lamps: [lamp(SUN, '#ffedcb', 1.26 * (1 - 0.76 * gloom), 1e6)] }; HAZE = { c: hex3(tint('#a4bfdf', '#605884', gloom)).map(v => v * 0.85), from: 130, k: 0.0023 }; }
  const SUN = [4000, 7000, 4600], FLOOR = [[0, 0, 0], [0, 1, 0]];
  // ---- What is on the set: the parked cars, ours with its driver, and the mirrors. ----
  const BOXY = made(M => { M.box(-8, 1.5, -15.5, 8, 9, 15.5); M.box(-7, 9, -12, 7, 14, 6); }), LONGY = made(M => { M.box(-8, 1.5, -20, 8, 9, 20); M.box(-6.5, 9, -11, 6.5, 14, 5); });
  const GAP = 3.9, AHEAD = { o: [0, 0, CAR1.L + GAP + CAR2.L], R: ONE }, BEHIND = { o: [0, 0, -CAR1.L - GAP - CAR3.L], R: ONE };
  const onRoad = (M, pl, k) => { newShadow(); shade(M, pl, SUN, ...FLOOR, k); };
  function parked({ hop = 0 } = {}) { const a = { ...AHEAD, o: add(AHEAD.o, [0, hop, 0]) }, b = { ...BEHIND, o: add(BEHIND.o, [0, hop * 0.9, 0]) }; put(SEDAN(), a); put(VAN(), b); return [a, b]; }
  // Our car: at x, z with a turn, how low it sits, how it leans; the wheels stay on the road.
  const carAt = (x, z, yaw = 0, { y = 0, roll = 0, pitch = 0 } = {}) => { const R = spin(1, yaw); return { road: { o: [x, 0, z], R }, o: [x, y - 0.35, z], R: mul(R, mul(spin(0, pitch), spin(2, roll))) }; };
  const WHEELM = list(2, k => made(M => wheel(M, { ...CAR1 }, k ? 8.1 : -8.1, 0))), roadY = CAR1.r;
  const mirrorR = mirrorShell(2.05, 1.5, 1.6, A_.mint), MIR = { L: [-12.9, 10.7, 7.8], R: [12.9, 10.7, 7.8], M: [0.2, 12.3, 3.3] }, mirrorM = mirrorShell(2.82, 1.54, 0.6, A_.trim);
  const PICS = { L: target(128, 92), R: target(128, 92), M: target(8, 8), big: target(LITE ? 320 : 448, LITE ? 228 : 320), wide: target(LITE ? 340 : 480, LITE ? 180 : 254) }, dull = mat('#9fc3d6', { glow: 0.45 });
  const GLASS = { L: mirrorGlass(1.86, 1.31, glassOf(PICS.L)), R: mirrorGlass(1.86, 1.31, glassOf(PICS.R)), M: mirrorGlass(2.62, 1.34, glassOf(PICS.M)), big: glassOf(PICS.big), wide: glassOf(PICS.wide) };
  const FLAP = made(M => { M.use(A_.mint); M.tube([[-0.8, -0.6, 0], [1.4, 0.2, 0.4], [3.6, 0.9, 0.2], [4.9, 1.4, -0.4]], [0.34, 0.28, 0.26, 0.24], 7); });
  // p: { door: how far the door is open, steer, key: turn of the key or null, mir: { L, R, M: [yaw, pitch] }, show: which mirrors have a picture, roll }
  function ourCar(pl, p = {}) {
    const q = { door: 0, steer: 0, key: null, mir: {}, show: {}, spin: 0, shadow: true, ...p }; if (q.shadow) { onRoad(BOXY(), pl.road); onRoad(TORSO(), pl.road); }
    put(MINT(), pl); put(INSIDE(), pl); const D = within(pl, HINGE, spin(1, -q.door)); put(DOOR(), D); put(RIM(), within(pl, WHEEL, mul(WR, spin(2, -q.steer))));
    for (const z of CAR1.wheel) for (const k of [0, 1]) { const x = k ? 8.1 : -8.1, W = mul(z > 0 ? spin(1, q.steer * 0.22) : ONE, mul(spin(2, (k ? 1 : -1) * 0.07), spin(0, (pl.o[2] + pl.o[0]) / 3))); put(WHEELM[k](), within(pl.road, sub([x, 3, z], app(W, [x, 3, 0])), W)); }
    { const c = [0, 4.3, CAR1.L + 1.35]; const M = PLT(); put(M, within(pl, c)); }
    if (!q.bare) for (const k of ['L', 'R', 'M']) { const a = q.mir[k] || [0, 0], R = mul(spin(1, (k === 'L' ? -0.2 : k === 'R' ? 0.2 : 0.1) + a[0]), spin(0, a[1])), sw = q.show[k] ? null : new Map([[GLASS[k].G[0].m, dull]]); const base = within(pl, MIR[k], R); put(k === 'M' ? mirrorM : mirrorR, base); if (q.show[k] === 'big') put(GLASS[k], { ...base, swap: new Map([[GLASS[k].G[0].m, GLASS[k === 'M' ? 'wide' : 'big']]]) }); else put(GLASS[k], { ...base, swap: sw }); if (k === 'M') put(STEM(), within(pl, MIR.M)); else put(FLAP(), { ...within(pl, [k === 'R' ? 7.9 : -7.9, 9.3, 9.6]), s: [k === 'R' ? 1 : -1, 1, 1] }); }
  }
  const STEM = made(M => { M.use(A_.trim); M.tube([[0, 0.9, 0.3], [0, 1.9, 0.8]], 0.2, 6); }), TORSO = made(M => { M.box(-4, 8, -3, 7.5, 21, 2); M.box(-1, 22, -2.5, 4, 29, 2.5); M.box(-10, 10, 1, 13, 14, 5); }), PLT = lazy(() => mesh(M => { M.use(A_.chrome); M.box(-3.3, -1.45, -0.1, 3.3, 1.45, 0.06); M.use(plateM()); M.flat([[3.05, -1.25, 0.1], [-3.05, -1.25, 0.1], [-3.05, 1.25, 0.1], [3.05, 1.25, 0.1]].reverse(), [[0, 1], [1, 1], [1, 0], [0, 0]].reverse()); }));
  // What a mirror sees: a lens where the glass is, looking back, its picture turned left to right.
  const mirrorCam = (pos, at, f) => { const c = look(pos, at, f); return { ...c, r: c.r.map(v => -v), flip: true }; };
  const reflect = (pic, c, paint, gloom = 0) => into(pic, c, paint, skyInto(c, gloom));
  // ---- The driver's resting poses. ----
  const HL = { knee: { p: [-9.2, 16.6, 1.6], f: [-0.28, -0.35, 0.9], d: [0.1, -1, -0.3], g: GRIP.rest, elbow: [-1, -0.15, -0.35] } }, HR = { finger: { hold: tipOf(0, GRIP.point), p: [5.35, 11.35, 5.3], f: [-0.4, -0.8, 0.28], d: [-0.3, -0.3, -0.8], g: GRIP.point, elbow: [1, 0.12, 0.05] } };
  // ---- The season key: the car's ignition key. Its head stands up (y), its blade goes down; the front is at -z. About two units tall. ----
  const KEYART = 'M30 40 Q120 20 210 40 Q234 44 234 70 V96 L222 104 L234 112 V170 Q234 200 200 208 L150 214 Q132 236 120 252 Q108 236 90 214 L40 208 Q6 200 6 170 V112 L18 104 L6 96 V70 Q6 44 30 40 Z', KU = 1 / 128, kp = (x, y) => [(x - 120) * KU, (252 - y) * KU];
  const keyLine = (() => { const o = []; let p = [0, 0]; for (const [, c, r] of KEYART.matchAll(/([MLVQ])([^MLVQZ]*)/g)) { const n = r.trim().split(/[\s,]+/).map(Number); if (c === 'M' || c === 'L') o.push(p = n); else if (c === 'V') o.push(p = [p[0], n[0]]); else { const a = p; for (let i = 1; i <= 5; i++) { const u = i / 5; o.push([0, 1].map(k => (1 - u) ** 2 * a[k] + 2 * u * (1 - u) * n[k] + u * u * n[k + 2])); } p = [n[2], n[3]]; } } return o.filter((q, i) => hypot(q[0] - o[(i + 1) % o.length][0], q[1] - o[(i + 1) % o.length][1]) > 1); })();
  const KEYTEX = lazy(() => texture(256, 256, (g) => { const P = s => { const q = new Path2D(s); return q; }; g.fillStyle = wash(g,0,0,56,256,'#677389','#fff8d7','#839ca9','#ffffff','#5a5670'); g.fillRect(0, 0, 256, 256); g.translate(8, 2); g.save(); g.translate(120, 136); g.scale(0.89, 0.9); g.translate(-120, -136); g.fillStyle = wash(g,24,0,119,242,'#500f2c','#f04e38','#9c1727','#ec6846'); g.fill(P(KEYART)); g.lineWidth = 3; g.strokeStyle = '#6e1e2e'; g.stroke(P(KEYART)); g.restore();
    g.fillStyle = '#eef3f4'; g.lineWidth = 9; g.strokeStyle = '#eef3f4'; g.beginPath(); g.moveTo(70, 156); g.lineTo(98, 74); g.stroke(); const A = [96, 76], B = [192, 78], D = [82, 134], E = [178, 136], wave = (u, v) => { const x = lerp(lerp(A[0], B[0], u), lerp(D[0], E[0], u), v), y = lerp(lerp(A[1], B[1], u), lerp(D[1], E[1], u), v) - 11 * sin(u * tau) + 2 * v; return [x, y]; };
    for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#66d8ce' : '#f7fbfb'; g.beginPath(); [[i, j], [i + 0.5, j], [i + 1, j], [i + 1, j + 1], [i + 0.5, j + 1], [i, j + 1]].forEach(([a, b], k) => { const q = wave(a / 6, b / 4); g[k ? 'lineTo' : 'moveTo'](...q); }); g.fill(); }
    g.fillStyle = '#eef3f4'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(84 + i * 18, 186, 5, 0, tau); g.fill(); } g.fillRect(28, 158, 34, 4); g.fillRect(28, 172, 26, 4); g.fillRect(178, 158, 34, 4); g.fillRect(186, 172, 26, 4); }));
  const KEY = lazy(() => mesh(M => { const out = keyLine.map(([x, y]) => kp(x, y)).reverse(), uv = ([x, y]) => [(x / KU + 128) / 256, (254 - y / KU) / 256], steel = metal('#dfe4e9', 1.1); M.use(mat('#ffffff', { tex: KEYTEX(), print: true, sh: null, glow: 0.1 })); M.plate(out, -0.1, 0.1, { bevel: 0.05, side: steel, uv, back: false }); { const I = new Mesh(); I.use(M.G[0].m); I.plate(out, -0.1, 0, { bevel: 0.05, back: false, uv }); M.put(I, O3, spin(1, PI)); }
    M.use(steel); M.lathe([[0.2, -0.28], [0.27, -0.2], [0.27, 0.02], [0.2, 0.14]], 12); M.plate([[-0.13, -0.2], [-0.13, -1.25], [0, -1.42], [0.13, -1.3], [0.13, -1.14], [0.26, -1.1], [0.26, -0.96], [0.13, -0.92], [0.13, -0.8], [0.22, -0.76], [0.22, -0.62], [0.13, -0.58], [0.13, -0.2]], -0.05, 0.05, { bevel: 0.015 }); }));
  // ---- The helmet: the log's seventeenth part, in the head's own units. Two cheek guards stand open until it is on, and then they close. ----
  const H_ = { shell: metal('#d3dae0', 1.15, { two: true }), rim: metal('#8d979f', 1), dark: satin('#23272c', 1), red: gloss('#c8312e', 0.9), glint: lit('#ffffff', 1.3) };
  const HELMET = made(M => { const n = some(28, 0.75), A = 112 / 180 * PI, back = (y, a, b, z) => ({ c: [0, y, z], a: [0, 0, b], b: [a, 0, 0] }); M.use(shellPaint());
    M.skin([back(-3, 25, 20, 4), back(8, 30.5, 25, 3), back(24, 33, 27, 2), back(38, 32.5, 26.5, 1)], n, { sq: 0.72, arc: 2 * A, a0: -A }); M.use(H_.shell); M.skin([back(37, 32.6, 27.5, 0), back(44, 31, 26.5, 0), back(53, 25.5, 21.5, 0.5), back(59, 16, 13.5, 1), back(61.5, 2, 2, 1)], n, { sq: 0.72, shut: [0, 1] });
    M.use(H_.rim); M.tube(list(21, i => { const a = lerp(0.62, 1.38, i / 20) * PI; return [32.8 * sharp(sin(a), 0.72), 38, 27.9 * sharp(cos(a), 0.72)]; }), 1.9, 7); for (const s of [1, -1]) M.tube([[-3, 24.5, 20], [8, 30, 25], [24, 32.4, 27], [38, 32, 26.5]].map(([y, a, b], i) => [s * a * sharp(sin(A), 0.72), y, b * sharp(cos(A), 0.72) + [4, 3, 2, 1][i]]), 1.2, 6);
    // the ridge, and the dark and white flashes the part has on its sides
    M.use(H_.red); M.skin([[-22, 47, 1.8, 2.2], [-15, 55, 3, 5], [0, 62, 3.4, 6], [14, 58, 3, 5.5], [23, 46, 2, 2.5]].map(([z, y, a, b]) => ({ c: [0, y, z], a: [a, 0, 0], b: [0, b, 0] })), 10, { shut: [1, 1] }); for (const s of [1, -1]) { M.use(H_.dark); M.skin([[6, 2, 6], [14, 5, 7], [26, 3.5, 6], [31, 0.5, 2]].map(([y, , b]) => ({ c: [s * 32.6, y, 6], a: [0, 0, b], b: [2, 0, 0] })), 10, { shut: [1, 1] }); M.use(H_.glint); M.ball([s * 34.4, 24, 3.4], 1.5, 8, [0.5, 2, 1]); M.use(H_.rim); M.lathe([[6.5, 0], [6.5, 2.6], [4.6, 4], [0.1, 4]], 16, [s * 32, 20, -8], [s, 0, 0], { shut: [0, 0] }); } });
  const CHEEK = made(M => { const f = (u, v) => { const a = lerp(0.655, 1.0, u) * PI, y = lerp(-6, 11.5 - 3.2 * sin(u * PI), v), w = lerp(25, 31, v); return [w * sharp(sin(a), 0.72) - 32, y - 20, (lerp(23, 27, v)) * sharp(cos(a), 0.72) + 8]; }; M.use(shellPaint()); surf(M, f, 0, 1, 9, 0, 1, 4, [-32, -18, 8]); M.use(H_.rim); M.tube(list(10, i => f(i / 9, 1)), 1.4, 6); M.tube(list(10, i => f(i / 9, 0)), 1.3, 6); M.tube(list(4, i => f(0, i / 3)), 1.3, 6); M.use(H_.rim); M.tube([[0.8, 0, 0], add(f(0.04, 0.6), [0.6, 0, 0.3]), f(0.1, 0.5)], [2.2, 1.7, 1.2], 7); M.use(H_.dark); for (const u of [0.45, 0.62, 0.79]) M.tube([add(f(u, 0.28), [0, 0, -0.5]), add(f(u, 0.72), [0, 0, -0.5])], 0.9, 5); });
  // p is a place for the head's units; open swings the cheek guards out.
  function helmet(pl, p, open = 0, o = {}) { const w = { ...within(pl, p.o, p.R, p.s) }; put(HELMET(), { ...w, ...o }); for (const s of [1, -1]) { const c = { o: add(w.o, app(w.R, [s * 32, 20, -8]), p.s), R: mul(w.R, spin(1, -s * open * 0.85)), s: [p.s * s, p.s, p.s] }; put(CHEEK(), { ...c, ...o }); } }
  // ---- What the monster picks up, and what lies about. ----
  const LAMPPOST = made(M => { M.use(S_.pole); M.lathe([[1.6, 0], [1.6, 2], [0.8, 3], [0.62, 30], [0.5, 31]], 10, [0, -12, 0]); M.tube([[0, 18, 0], [0.5, 21, 0], [3, 22.3, 0], [5.5, 21.6, 0]], 0.5, 7); M.use(lit('#fff3c0', 0.8)); M.ball([5.6, 20.2, 0], 1.7, 10); M.use(S_.pole); M.lathe([[2.3, 0], [0.4, 1.7]], 10, [5.6, 20.6, 0]); M.use(S_.rubble); M.ball([0, -12, 0], 2.9, 7, [1, 0.6, 1]); });
  const VENDER = made(M => { M.use(R_.red); M.box(-4.5, -9, -3.2, 4.5, 9, 3.2); M.use(mat('#fdf6e0', { glow: 0.5 })); M.box(-3.8, 0, 3.0, 3.8, 8, 3.4); const c = ['#3b7dc4', '#e0a63c', '#4f9a5c', '#c8402f'].map(v => gloss(v, 0.5)); for (let j = 0; j < 2; j++) for (let i = 0; i < 5; i++) { M.use(c[(i + j) % 4]); M.lathe([[0.55, 0], [0.55, 2.1]], 8, [-2.9 + i * 1.45, 0.7 + j * 3.6, 3.5]); } M.use(A_.dash2); M.box(-3.4, -7.4, 3.1, 3.4, -4.6, 3.35); });
  const HUB = made(M => { M.use(A_.chrome); M.lathe([[0.2, -0.3], [1.7, -0.25], [1.9, 0], [1.6, 0.35], [0.9, 0.55], [0.1, 0.6]], 18, O3, [1, 0, 0], { shut: [1, 1] }); });
  const PUFF = list(3, k => made(M => { M.use([mat('#f2e3c8', { glow: 0.14 }), mat('#d9c2a0', { glow: 0.1 }), mat('#e9eef2', { glow: 0.16 })][k]); M.ball(O3, 1, some(12, 0.75)); })), CHIP = list(3, k => made(M => { M.use([S_.rubble, S_.rubble2, mat('#a8503a')][k]); M.box(-1, -0.6, -0.8, 1, 0.6, 0.8); }));
  // A burst of round dust and chips from a place: u is seconds since it happened. n puffs, r how big, v how fast, up how much of it rises.
  function burst(at, u, { n = 14, r = 3, v = 16, up = 0.5, seed = 1, k = 0, chips = 0, life = 1.7, flat = 0, dir = O3 } = {}) {
    if (u <= 0 || u > life * 1.6) return; for (let i = 0; i < n; i++) { const a = i / n * tau + rnd(i, seed), q = 0.55 + 0.6 * rnd(i, seed + 1), d = v * q * (1 - exp(-u * 2.6)) / 1.6, L = life * (0.7 + 0.6 * rnd(i, seed + 2)), s = r * q * rise(u, 0, 0.18) * (1 - soft(go(u, L * 0.35, L))); if (s > 0.05) put(PUFF[k ? 2 : i % 2](), { o: add(add(at, [cos(a) * d, s * 0.5 + up * d * rnd(i, seed + 3), sin(a) * d * (1 - flat)]), dir, 1 - exp(-u * 1.6)), s }); }
    for (let i = 0; i < chips; i++) { const a = rnd(i, seed + 5) * tau, q = 0.5 + rnd(i, seed + 6), y = (16 + 20 * rnd(i, seed + 7)) * u - 32 * u * u, s = 0.5 + 0.9 * rnd(i, seed + 8) * r * 0.25; if (at[1] + y > -1) put(CHIP[i % 3](), { o: add(add(at, [cos(a) * v * q * u * 0.9, y, sin(a) * v * q * u * 0.9]), dir, u), R: turn3(u * 7 * q, u * 5 + i, i), s }); }
  }
  // ---- The film. T is its clock in seconds; each shot gets the whole of it. ----
  const ACT2 = 42, ACT3 = 100, END = 171.5;
  // Values over time: kf(T, t0, v0, t1, v1, ...) rests at each and eases between them.
  const kf = (T, ...k) => { if (T <= k[0]) return k[1]; for (let i = 2; i < k.length; i += 2) if (T < k[i]) { const u = soft((T - k[i - 2]) / (k[i] - k[i - 2])), a = k[i - 1], b = k[i + 1]; return typeof a === 'number' ? lerp(a, b, u) : mid(a, b, u); } return k[k.length - 1]; };
  const spring = (t, w = 9, d = 3) => t <= 0 ? 0 : exp(-t * d) * sin(t * w), knock = (T, at, k = 1) => T < at ? 0 : k * exp(-(T - at) * 5) * sin((T - at) * 34);
  const shaken = (c, k) => k ? { ...c, x: c.x + k * 16 * sin(clock * 61), y: c.y + k * 22 * cos(clock * 53) } : c;
  // How far it has got with the parking: the car's place for any moment.
  const WAY = route([[46, [19, 34, 0]], [49.5, [18.9, 30.5, 0]], [61, [18.9, 30.5, 0]], [63, [18.2, 21, 0.16]], [66.4, [12, 2, 0.42]], [76.6, [12, 2, 0.42]], [79.4, [9.6, 1.9, 0.4]], [91.6, [9.6, 1.9, 0.4]], [93.6, [4.4, 1.3, 0.22]], [95.4, [1.1, 1, 0.05]], [96.3, [0, 0.9, 0]], [133.2, [0, 0.9, 0]], [134.6, [0, 0, 0]]]);
  const engine = T => T > 28.6 && T < 153.4 ? 1 : 0, sag = T => kf(T, 6, 0.9, 6.7, -0.25, 7.1, 0.12, 7.5, 0);
  function car(T, o = {}) { const [x, z, a] = WAY(T), e = engine(T), cough = bump(T, 28.4, 30.2); return carAt(x, z, a, { y: sag(T) + 0.045 * e * sin(T * 41) + cough * 0.35 * sin(T * 26) + (o.y || 0), roll: 0.006 * e * sin(T * 37) + (o.roll || 0), pitch: cough * 0.03 * sin(T * 21) + (o.pitch || 0) }); }
  const GLOOM = T => kf(T, 97, 0, 101.5, 1, 124.4, 1, 126.2, 0.55, 130.5, 1, 140.6, 1, 142.8, 0);
  const WRECK = T => T < 60 ? -330 : T < 79 ? -190 : T < 97 ? -125 : T < 150 ? -58 : 45;
  // What is ticked by now.
  const WHEN = [20.2, 40.2, 59.6, 77.6, 90.4, 130.2], ticks = T => WHEN.map((t, i) => [TICK(i, 1.15), rise(T, t, t + 0.45)]).filter(m => m[1] > 0);
  // Sets the scene and paints it. o: cam, T, pl, carP, drv, exm (false for nobody), more(): whatever else there is.
  function scene(b, X, Y, T, o) {
    const gl = o.gloom ?? GLOOM(T), pl = o.pl || car(T), k = clamp(Y / 860, 0.66, 1); day(gl); see({ ...o.cam, f: o.cam.f * k, y: o.cam.y * k * k }); sky(b, X, Y, gl);
    // Draw the foreground first. In tight shots most of the street is
    // hidden by the clipboard, the car and its driver. The depth test can
    // then reject that work before filtering a single texel underneath.
    if (o.exm !== false) examiner(pl, { marks: ticks(T), ...o.exm });
    const D = driver(pl, { rise: sin(T * 1.7) * 0.6, ...o.drv }, { legs: o.legs });
    ourCar(pl, { steer: 0, ...o.carP, shadow: false });
    const pair = o.parked !== false && parked({ hop: o.hop || 0 });
    street({ wreck: o.wreck ?? WRECK(T), ...o.street });
    if (pair) { onRoad(LONGY(), pair[0]); onRoad(BOXY(), pair[1]); }
    if (o.carP?.shadow !== false) { onRoad(BOXY(), pl.road); onRoad(TORSO(), pl.road); }
    o.more?.(pl, D); return { pl, D };
  }
  const blink = (T, ...at) => { let k = 0; for (const t of at) k = max(k, rise(T, t - 0.04, t + 0.07) * (1 - rise(T, t + 0.13, t + 0.27))); return k; }, lids = (T, v, ...at) => { const a = lerp(v, 1, blink(T, ...at)); return [a, a]; };
  const onWheel = (steer = 0) => { const a = 0.95 - steer, p = add(WHEEL, app(WR, [cos(a) * 1.95, sin(a) * 1.95, -0.25])); return { ...HR.finger, p }; };
  // The season key in its lock, or between two fingers: where it is, and the hand that holds its head from both sides.
  const KS = 1.35, LOCKR = frame([0, 1, 0.12], [0, 0.12, -1]);
  const keyHand = (o, R, s = KS, el = [1, 0.4, 0.4], al = [-0.5, -0.8, 0.2], n = [0, 0, 1]) => pinching(add(o, app(R, [0.72 * s, 1.2 * s, 0])), app(R, n), app(R, [-1, -0.12, 0]), -1, { elbow: el }); const keyHand0 = (o, R, s = KS, el = [1, 0.4, 0.4], dx = 0.55) => { const c = add(o, app(R, [dx * s, 1.25 * s, 0])); return { hold: pinchAt(GRIP.pinch), p: c, f: norm(app(R, [-0.9, -0.55, 0])), d: norm(add(app(R, [-0.45, 0.55, 0]), app(R, [0, 0, 1]), 0.35)), g: GRIP.pinch, elbow: el }; };
  const keyAt = (pl, o, R, s = KS) => put(KEY(), within(pl, o, R, s));
  const KEY0 = -0.72, THUMB = (() => { const g = GRIP.fist.slice(); g[9] = -0.6; g[10] = 0; return g; })(), lockR = turned => mul(LOCKR, spin(1, turned)), LOCK = add(IGN, [0, 0.12 * 1.5, -1.5]);

  // ==== ACT 1 ====
  // The key, held up and looked at as if it might break; then the camera goes back and there is the rest of it.
  function opening(b, c, T, X, Y) {
    const pl = car(T), h = [2.6, 21.6, 6.6], tilt = kf(T, 0, 0.5, 2.4, -0.25, 4.2, 0.1) + 0.03 * sin(T * 13), R = mul(spin(1, PI + tilt), spin(2, 0.05 * sin(T * 3))), down = rise(T, 8.6, 10.2), at = mid(h, [6.8, 16, 9], down), cam = look(add(pl.o, kf(T, 0, [2.9, 23.5, 11.5], 3.2, [2.5, 23.9, 14.5], 6.2, [5, 17, 36], 11.5, [7.5, 12, 38])), add(pl.o, kf(T, 0, [2.5, 23.2, 6], 3.2, [1.9, 23.8, 4], 6.2, [0.8, 17.5, 0], 11.5, [0.3, 17, 0])), 1000), cross_ = 1 - rise(T, 4.4, 5.2);
    scene(b, X, Y, T, { cam, pl, drv: { hands: [HL.knee, pinching(add(at, app(R, [0, -0.2, 0])), app(R, [0, 0, 1]), [-1, 0.5, 0.1], -1, { elbow: [0.9, -0.9, -0.3] })], head: [-0.05, kf(T, 0, 0.12, 5, 0.04, 9, 0.2), 0.04 * sin(T)], eye: [kf(T, 4.6, 0.1, 5.4, 0, 9.2, 0.2), kf(T, 0, -0.5, 4.6, -0.5, 5.2, 0, 8.8, -0.5)], lid: lids(T, kf(T, 0, 0.05, 5, 0.18), 3.1, 5.3, 8.2), mouth: kf(T, 0, 0.2, 6, -0.5), shrug: [kf(T, 6, 0, 6.6, 0.8, 7.4, 0.2), kf(T, 6, 0, 6.6, 0.8, 7.4, 0.2)] }, more: () => keyAt(pl, at, R, 1.2) }); void cross_;
  }
  // The seat belt was made for somebody else.
  function belt(b, c, T, X, Y) {
    const pl = car(T), P0 = [7.5, 13.6, -1.2], far = [0.4, 18.6, 3.6], u = kf(T, 12.4, 0, 13.5, 0.74, 13.9, 0.66, 14.7, 1, 15.5, 1), lost = T > 16.5, h = add(mid([6.4, 16.8, 3.0], far, u), [0, knock(T, 14.7, 0.14), 0]), reach = rise(T, 11.4, 12.3), hand = T < 12.4 ? mid([-9.2, 16.6, 3], h, reach) : lost ? mid(h, [-7.5, 16.5, 4], rise(T, 16.5, 17.3)) : h, end = T < 12.35 ? [6.4, 16.8, 3.0] : lost ? mid(h, [6.6, 15.6, 2.4], min(1, (T - 16.5) * 6)) : h, along2 = norm(sub(end, P0));
    scene(b, X, Y, T, { cam: look(add(pl.o, [3, 20, 24]), add(pl.o, [1.6, 18.6, 0]), 880), pl, drv: { hands: [pinching(hand, [0.1, 0.35, 1], [0.95, 0.1, -0.15], 1, { elbow: [-1, -0.25, 0.35] }), onWheel()], twist: kf(T, 11.5, 0, 12.3, -0.2, 14.7, 0.12, 16.5, 0.1, 17.3, 0), head: [kf(T, 11.5, 0.4, 13, 0.3, 14.7, 0.05, 15.2, -0.5, 16.3, -0.5, 17, 0), kf(T, 11.5, 0.4, 14.7, 0.42, 15.3, 0.25, 17, 0.1), 0], eye: [kf(T, 12.4, 0.8, 14.5, 0, 15.1, 0, 15.3, -1, 16.3, -1, 16.9, 0), kf(T, 14.8, -0.9, 15.3, -0.5, 17, -0.2)], lid: lids(T, 0.12, 12.3, 15, 16.9), mouth: kf(T, 14.7, -0.1, 15.2, -1), shrug: [kf(T, 14.6, 0, 14.9, 0.7, 16.5, 0.5, 17, 0), 0] },
      more: () => { const M = strapM.clear(), q0 = [6.6, 16.4, 2.5], pts = list(13, i => { const v = i / 12; return v < 0.3 ? mid(P0, q0, v / 0.3) : add(mid(q0, end, (v - 0.3) / 0.7), [0, -0.7 * sin(PI * (v - 0.3) / 0.7) * (1 - u), 0]); }); M.use(BELT); M.skin(pts.map((p, i) => { const d = norm(sub(pts[min(12, i + 1)], pts[max(0, i - 1)])), z = i < 4 ? norm([0.8, 0, 0.6]) : [0, 0, 1], a = norm(cross(d, z)); return { c: p, a: a.map(v => v * 0.5), b: cross(d, a).map(v => v * 0.07) }; }), 8, { sq: 0.5, shut: [1, 1] }); { const B = new Mesh(40, 40); B.use(A_.chrome); B.box(-0.55, -0.9, -0.12, 0.55, 0.25, 0.14); M.put(B, add(end, along2, 0.3), mul(ONE, spin(2, atan2(along2[1], along2[0]) + PI / 2))); } put(M, pl); } });
  }
  const strapM = new Mesh(300, 500), BELT = satin('#c9952a', 0.7, { two: true });
  // The camera's place over the form: u, v of the form in the middle, dist from it.
  const formCam = (pl, q, u, v, dist, tip = 0, f = 1000) => { const c = add(q.o, app(q.R, onForm(u, v, 0))), n = app(mul(q.R, spin(0, tip)), [0, 0, -1]), w = p => add(pl.o, app(pl.R, p)); return look(w(add(c, n, dist)), w(c), f, app(pl.R, app(q.R, [0, 1, 0]))); };
  const FREE = { p: [-9.2, 16.6, 1.6], f: [-0.28, -0.35, 0.9], d: [0.1, -1, -0.3], g: GRIP.rest, elbow: [-1, 0.2, -0.5] };
  // What is asked for, and the one line that will matter.
  function form1(b, c, T, X, Y) {
    const pl = car(T), q = BOARDF, v = kf(T, 17.5, 0.42, 20.6, 0.42, 22.6, 0.58), line = [[[0.07, 0.217], [0.64, 0.214]]], tk = TICK(0, 1.15)[0], w = rise(T, 18, 18.9), at = T < 19.1 ? [lerp(0.07, 0.64, w), lerp(0.217, 0.214, w)] : T < 20.2 ? kf(T, 19.1, [0.64, 0.214], 20.1, tk[0]) : null, last = kf(T, 21, tk[2], 22.4, [boxAt(5)[0] + 0.1, boxAt(5)[1] + 0.02]);
    scene(b, X, Y, T, { cam: formCam(pl, q, kf(T, 17.5, 0.55, 22.6, 0.58), v, kf(T, 17.5, 5.6, 22.6, 4.3), -0.06), pl, drv: { hands: [{ ...FREE, p: [-9.2, 14.8, 1.6] }, onWheel()], knee: [[-9.9, 11.2, 2.7], [10.6, 13.5, 2.7]] }, exm: { ghost: true, board: BOARDF, at: [-5.55, 5.3, -3.4], marks: [[line, w], ...ticks(T)], follow: T > 20.2 && T < 21, pen: at || last, lift: T < 19.1 ? 0 : T < 20.2 ? 0.35 * sin(PI * go(T, 19.1, 20.15)) : 0.28 * rise(T, 21, 21.4) } });
  }
  // One careful turn.
  function ignition(b, c, T, X, Y) {
    const pl = car(T), inn = rise(T, 25.2, 26.6), tn = kf(T, 27.2, 0, 28.4, 1.44), trem = (1 - inn) * (1 - rise(T, 24.6, 25.2) * 0.6), o = add(mid(add(LOCK, [0.3, 1.2, -1.9]), LOCK, inn), [0.05 * sin(T * 11) * trem, 0.05 * sin(T * 14) * trem, 0]), R = lockR(KEY0 + tn + 0.05 * sin(T * 9) * trem), sh = bump(T, 28.3, 29.4) * 0.5;
    scene(b, X, Y, T, { cam: shaken(look(add(pl.o, kf(T, 23.5, [-0.9, 13.3, -0.4], 28, [-0.5, 12.9, 0.5])), add(pl.o, [0.55, 9.3, 5.6]), 1020), sh), pl, carP: { bare: true }, drv: { hands: [FREE, keyHand(o, R, KS, [1, 0.1, 0])], hip: [3.2, 4.1, -6] }, legs: false, exm: false, more: () => { keyAt(pl, o, R); tell(pl, T > 28.2 ? 1 : 0); } });
  }
  // Three little lamps on the dash, for whoever wonders whether it is on.
  const TELL = ['#ff5a3c', '#ffb02e', '#6fe06a'].map(c => [made(M => { M.use(lit(c, 1.5)); M.ball(O3, 0.24, 10, [1, 1, 0.5]); }), made(M => { M.use(mat(tint(c, '#2a211c', 0.75))); M.ball(O3, 0.24, 10, [1, 1, 0.5]); })]), tell = (pl, on) => TELL.forEach((t, i) => put(t[on ? 0 : 1](), within(pl, [-2.9 + i * 0.75, 8.8, 6.46])));
  // It coughs.
  function cough(b, c, T, X, Y) {
    const pl = car(T), t = T - 28.9; scene(b, X, Y, T, { cam: look([36, 7.5, -1], [19, 11.5, 24], 820), pl, drv: { hands: [HL.knee, onWheel()], head: [0, kf(T, 28.9, 0.2, 29.5, 0), 0], eye: [0, 0], lid: lids(T, 0.1, 29.6), mouth: 0.6 }, more: () => { const e = [22.5, 3.4, 17]; for (const [at, r] of [[0, 2.6], [0.75, 3.4], [1.3, 1.8]]) burst(e, t - at, { n: 7, r, v: 5, up: 1, seed: at * 9, life: 1.5, dir: [1, 3, -6], k: at === 0.75 ? 0 : 1 }); } });
  }
  // The space: hardly longer than the car.
  function space(b, c, T, X, Y) {
    const pl = car(T), u = soft(go(T, 31, 36.4)), cam = look(mid([42, 9, -30], [36, 42, -6], u), mid([3, 11, 4], [9, 9, 17], u), 760);
    scene(b, X, Y, T, { cam, pl, drv: { hands: [HL.knee, onWheel()], twist: -0.2 * u, head: [kf(T, 31, 0, 33, -1), kf(T, 31, 0, 33, 0.3), 0], eye: [kf(T, 32.6, 0, 33.2, -0.8, 34.3, -0.3, 35, -1), -0.5], lid: lids(T, 0.12, 33.1, 35.4), mouth: -0.7 } });
  }
  // The right mirror is put straight. What it shows then is nobody's business.
  const mirrorView = (pos, at, k = 0.78) => mirrorCam(pos, at, PICS.big.w * k);
  function mirror1(b, c, T, X, Y) {
    const pl = car(T), tiltd = kf(T, 36.4, -0.55, 37.4, -0.5, 38.3, 0.08, 38.9, 0), look2 = [44, 16 - 46 * tiltd, 20], g = T * 2.2;
    reflect(PICS.big, mirrorView([33, 12, 57], look2, 1.0), () => {  street({ mirror: true, wreck: WRECK(T) }); ourCar(pl, { shadow: false, bare: true }); driver(pl, { hands: [HL.knee, HR.finger] }); rampage(T, g); });
    const mp = MIR.R, touch = 1 - rise(T, 39, 39.7), e = add(mp, [kf(T, 39, 1.9, 39.8, 3), lerp(7, 1.45, touch), lerp(-3, -0.2, touch)]);
    scene(b, X, Y, T, { cam: look(add(pl.o, kf(T, 36.4, [15.2, 12.9, -0.9], 42, [14.1, 12.0, 1.2])), add(pl.o, [12.95, 11.2, 7.8]), 1420), pl, carP: { show: { R: 'big' }, mir: { R: [0, tiltd * 0.55] } }, drv: { hands: [HL.knee, pinching(e, [0, 0.1, 1], [-0.25, -1, 0.1], -1, { elbow: [1, 0.6, -0.2] })] } });
  }
  // The monster at work far down the street: it pulls up a lamp post and swings it at a roof.
  function rampage(T, g) {
    const s = sin(g), up = 0.5 + 0.5 * s, pl = { o: [47, 0, -62], R: spin(1, 0.5 * sin(g * 0.5)), s: 4.2 }, h1 = [3.2, 5 + 4.4 * up, 2.4], h0 = [-3.4, 5 + 4 * (1 - up), 1.8]; const m = monster(pl, { jaw: 0.4 + 0.5 * up, lean: 0.1 + 0.15 * s, hands: [h0, h1], feet: [[-1.5, max(0, s) * 1.1, 0.3], [1.5, max(0, -s) * 1.1, -0.3]], wag: s }); { const f = m.fists[1]; put(LAMPPOST(), { o: m.w(f.o), R: mul(pl.R, mul(spin(2, -0.9 + 1.5 * up), spin(0, 0.3))), s: 1.25 }); }
    for (let i = 0; i < 3; i++) { const q = frac(T * 0.5 + i / 3); burst([47 + 44 * (i - 1), 4, -86], q * 2, { n: 6, r: 8, v: 22, up: 1, seed: i * 3, chips: 3 }); }
  }

  // ==== ACT 2 ====
  // Nobody mentions it.
  function nobody(b, c, T, X, Y) {
    const pl = car(T), e = kf(T, 42.4, 0.9, 43.1, 0.9, 43.5, -0.9, 44.7, -0.9, 45.2, 0), write = T < 44; scene(b, X, Y, T, { cam: look(add(pl.o, [-0.4, 13.4, 23]), add(pl.o, [-1.4, 18.6, 0]), 860), pl, drv: { hands: [HL.knee, onWheel()], head: [kf(T, 42.5, 0.5, 43.1, 0.45, 43.6, -0.55, 44.7, -0.55, 45.3, 0), kf(T, 42, 0.2, 43.5, 0.42, 45.2, 0), 0], eye: [e, kf(T, 42, -0.5, 45.2, 0)], lid: lids(T, kf(T, 42, 0.02, 43.5, 0.16), 43.3, 45), mouth: kf(T, 42, -0.9, 45.3, -0.1), shrug: [kf(T, 43, 0.8, 45.3, 0), kf(T, 43, 0.8, 45.3, 0)] }, exm: { head: [0.1, write ? 0.5 : kf(T, 44, 0.5, 44.5, 0.12), 0], pen: [0.9, 0.35 + 0.01 * sin(T * 9)] } });
  }
  // Backwards, very slowly.
  function creep1(b, c, T, X, Y) { const pl = car(T), z = pl.o[2]; scene(b, X, Y, T, { cam: { ...look([37, 3.4, z + 19], [22.5, 11.5, z + 2], 780), y: 150 }, pl, carP: { roll: 0 }, drv: { hands: [HL.knee, onWheel()], twist: 0.25, head: [0.6, 0.1, 0], eye: [0.6, -0.2] }, more: () => {} }); }
  const SIGNAL = T => { const u = rise(T, 52.2, 53.3) * (1 - rise(T, 59.2, 60.4)), h = onWheel(), a = { p: [23.4, 19.5 + knock(T, 54.25, 0.7), -1.1 - 1.1 * bump(T, 54.2, 54.9)], f: [1, 0.03, 0.02], d: [0, 0, 1], g: GRIP.flat, elbow: [0.1, -1, 0] }, h0 = handAt({ side: -1, s: 2.5, ...h }); return u <= 0 ? h : { p: add(mid(h0.o, a.p, u), [0, 3.5 * sin(PI * u), 2 * sin(PI * u)]), f: norm(mid(h.f, a.f, u)), d: norm(mid(h.d, a.d, u)), g: blend(h.g, a.g, u), elbow: mid(h.elbow, a.elbow, u) }; };
  // The first visitor: it runs up with a lamp post and meets a hand signal.
  function attack1(T) {
    const hit = 54.2, z0 = 28.2; if (T < hit) { const d = (hit - T) * 46, p = d / 15, s = sin(p * PI), pl = { o: [41.5, abs(s) * 2.2, z0 - d], R: ONE, s: 3 }, m = monster(pl, { jaw: 0.85, lean: 0.34, hands: [[-2.5, 9.4, 1.5], [2.5, 9.4, 1.5]], feet: [[-1.3, max(0, cos(p * PI)) * 1.5, 2.6 * s], [1.3, max(0, -cos(p * PI)) * 1.5, -2.6 * s]], hips: [0, 2.05, 0], wag: s }); const f0 = m.w(m.fists[0].o), f1 = m.w(m.fists[1].o); put(LAMPPOST(), { o: add(mid(f0, f1, 0.5), [0, 0, 0]), R: spin(2, PI / 2), s: 1 }); onRoad(BLOB(), { o: [41.5, 0, pl.o[2]], R: ONE, s: 3 }); return; }
    const t = T - hit, t2 = max(0, t - 0.2), a = -min(1.55, 0.55 * min(1, t / 0.2) + t2 * 2.6), z = z0 - 1.5 * min(t, 0.2) * 3 - 26 * (1 - exp(-t2 * 1.5)) * 2.6, fall = clamp(t2 / 0.55, 0, 1), y = lerp(1, 4.5, fall) + 7 * sin(PI * fall) ; monster({ o: [41.5, y, z], R: mul(spin(1, t2 * 0.6), spin(0, a)), s: 3 }, { jaw: 1, eyes: t < 1.1 ? 'wide' : 'shut', hands: [[-4.4, 7.6 - t2, 2.4], [4.4, 7.4, 2.5 - t2]], feet: [[-1.5, 1.2, 2.5], [1.5, 0.8, 2.9]], hurt: 1 }); put(LAMPPOST(), { o: [41.5 + 12 * t2, max(12, 31 + 26 * t2 - 34 * t2 * t2), z0 + 4 - 24 * min(t2, 1.75)], R: t2 > 1.72 ? spin(0, 0.14) : mul(spin(0, t2 * 7.3), spin(2, PI / 2 * max(0, 1 - t2 / 1.72))), s: 1 }); burst([41, 1, z0 - 20], t2 - 0.5, { n: 9, r: 4, v: 15, chips: 4 }); if (t2 > 0.5) burst([41.5, 0.5, z + 6], frac(t2 * 2) * 0.9, { n: 4, r: 3, v: 7, seed: 4 });
  }
  const BLOB = made(M => { M.skin([{ c: [0, 1, 0], a: [0, 0, 2.2], b: [2.8, 0, 0] }, { c: [0, 7, 0.5], a: [0, 0, 1.8], b: [2.2, 0, 0] }], 10, { shut: [1, 1] }); });
  function signal(b, c, T, X, Y) {
    const pl = car(T), P = { hands: [HL.knee, SIGNAL(T)], head: [0, 0, 0], eye: [0, 0], roll: -0.05 * SIGU(T) };
    reflect(PICS.big, mirrorView([33, 11.5, 54], [43.5, 16.5, 20], 0.74), () => { street({ mirror: true, wreck: WRECK(T) }); ourCar(pl, { bare: true }); driver(pl, P); attack1(T); });
    scene(b, X, Y, T, { cam: shaken(look(add(pl.o, kf(T, 49.5, [14.5, 12.3, 1.1], 54, [14.1, 11.9, 2.0])), add(pl.o, [13.0, 11.2, 7.8]), 1480), T > 54.2 ? 0.5 * exp(-(T - 54.2) * 6) : 0), pl, carP: { show: { R: 'big' } }, drv: P });
  }
  const SIGU = T => rise(T, 52.2, 53.3) * (1 - rise(T, 59.2, 60.4));
  // By the book: straight, level, held until it has been seen.
  function signal2(b, c, T, X, Y) {
    const pl = car(T); scene(b, X, Y, T, { cam: { ...look([kf(T, 57, 26, 61, 30), 8, 66], [24.6, 20, 30], 860), y: 20 }, pl, drv: { hands: [HL.knee, SIGNAL(T)], roll: -0.05 * SIGU(T), head: [kf(T, 58.1, 0, 58.5, -0.35, 59.1, -0.35, 59.6, 0), 0.05, 0], eye: [kf(T, 58, 0, 58.3, -1, 59.2, -1, 59.5, 0), -0.1], lid: lids(T, 0.12, 57.8, 59.3), mouth: -0.2 }, exm: { head: [0, T > 59.4 ? 0.5 : 0.3, 0], follow: T > 59.6 && T < 60.4 }, more: () => { attack1(T); } });
  }
  // In it goes.
  function creep2(b, c, T, X, Y) {
    const pl = car(T), st = kf(T, 61, 0, 62, 1.6, 64.2, 1.6, 65.6, -1.2, 66.4, 0); scene(b, X, Y, T, { cam: { ...look(mid([44, 15, -20], [38, 19, -24], go(T, 61, 66.4)), mid([15, 15, 24], [9, 14, 2], rise(T, 61, 66.4)), 900), y: 170 }, pl, carP: { steer: st }, drv: { hands: [HL.knee, onWheel(st * 0.5)], twist: kf(T, 61, 0, 62, 0.55, 65.6, 0.5, 66.4, 0), head: [kf(T, 61, 0, 62, 0.9, 65.6, 0.8, 66.4, 0), 0.15, 0], eye: [0.5, -0.3], lid: lids(T, 0.12, 62.9) }, more: () => {} });
  }
  // The door is opened a hand's breadth, to see how far it is to the line. Something had just arrived there.
  const DOORU = T => kf(T, 69.5, 0, 70.1, 0.85, 70.25, 0.62, 70.6, 0.72, 73.4, 0.72, 74.4, 0);
  function foot2(T, pl) { // the second visitor, as far up as the camera sees it
    const s = 3.7, hit = 70.1, pr = pl.o, w = p => add(pr, app(pl.R, p)); let o, feet, q = { eyes: 'mad', jaw: 0.7, hurt: 1, hands: [[-3.2, 9, 2], [3.2, 9, 2]], lean: 0.1 }; const at = w([21.3, 0, -4.4]);
    if (T < hit) { const n = (hit - T) / 0.75, k = floor(n), p = soft(1 - (n - k)), L = 2.97, sw = [0, max(0, sin(PI * (1 - (n - k)))) * 1.5, (p - 0.5) * L], st = [0, 0, (0.5 - p) * L]; o = add(at, app(pl.R, [0, 0, -(k + 1 - p) * L * s])); const l = k % 2 ? st : sw, e = k % 2 ? sw : st; feet = [[-1.5, l[1], l[2]], [1.5, e[1], e[2]]]; }
    else { const t = T - hit, h = abs(sin(t * 5.2)) * 1.5 * rise(t, 0.35, 0.6), v = rise(t, 0, 0.32); o = add(at, app(pl.R, [3 * min(1, t), h * 2.2, -max(0, t - 0.5) * 22 - 1.5 * v])); feet = [mid([-1.5, 0, 1.485], [-1.1, 1.7, 3.1], v), mid([1.5, 0, -1.485], [0.9, 0, 0], v)]; q = { eyes: t < 0.8 ? 'wide' : 'shut', jaw: lerp(0.7, 1, v), hurt: 1, lean: lerp(0.1, 0.32, v), hands: [mid([-3.2, 9, 2], [-1.9, 3.3, 4.0], v), mid([3.2, 9, 2], [0.5, 3.1, 4.1], v)], hips: mid([0, 2.2, 0], [0.5, 2.35, -0.4], v) }; }
    const P = { o, R: mul(pl.R, spin(1, T > hit ? 0.5 * sin((T - hit) * 2) : 0)), s }; const m = monster(P, { ...q, feet }); const t = T - hit; if (t < 0) { put(VENDER(), { o: add(m.w(mid(m.fists[0].o, m.fists[1].o, 0.5)), [0, 9, 0]), R: P.R }); } else { const u = min(t, 1.15), back0 = add(at, app(pl.R, [3 * u, 0, 8.1 - 26 * u])); put(VENDER(), { o: [back0[0], max(3.6, 43.8 + 9 * u - 38 * u * u), back0[2]], R: mul(pl.R, spin(0, -u * 1.366)) }); if (t > 1.1) burst([back0[0], 1, back0[2]], t - 1.1, { n: 7, r: 2.6, v: 14, up: 0.6, seed: 2, life: 1 }); } onRoad(BLOB(), { o: [o[0], 0, o[2]], R: ONE, s: 3.4 });
    return o;
  }
  function kerbside(b, c, T, X, Y) {
    const pl = car(T), w = p => add(pl.o, app(pl.R, p)), d = DOORU(T), thud = T > 70.1 ? T - 70.1 : 9, hand = kf(T, 68.6, 0, 69.4, 1, 73.9, 1, 74.6, 0), dz = HINGE[2], edge = [8 + sin(d) * 9.4, 10.2, dz - cos(d) * 9.4 + 0.8], ph = handAt({ side: -1, s: 2.5, ...onWheel() }).o, gone = T > 71.2;
    scene(b, X, Y, T, { cam: shaken({ ...look(w(kf(T, 66.4, [17, 3.4, 33], 70, [16.5, 3, 31], 76, [17, 4.4, 32])), w(kf(T, 66.4, [12, 14, -2], 70, [13.5, 12.5, 0], 72, [13.5, 13.5, 0], 76, [12, 13.5, -4])), 860), y: 130 }, 0.7 * exp(-thud * 6)), pl, carP: { door: d }, parked: true,
      drv: { hands: [HL.knee, { p: mid(ph, add(edge, [1.2, 4.0, 0.6]), hand), f: norm(mid([-0.4, -0.8, 0.28], [-0.35, -1, 0.05], hand)), d: norm(mid([-0.3, -0.3, -0.8], [-1, 0.2, -0.3], hand)), g: blend(GRIP.point, GRIP.plate, hand), elbow: [1, 0.3, 0.1] }], lean: 0.05, roll: kf(T, 70.4, 0, 71.3, -0.3, 73.2, -0.3, 74.2, 0), twist: kf(T, 69.6, 0, 71.3, 0.25, 74.2, 0), head: [kf(T, 68, 0, 69.3, 0.35, 74.4, 0), kf(T, 69, 0.1, 71.2, 0.6, 72.3, 0.52, 72.6, 0.68, 72.9, 0.55, 74.2, 0), 0], eye: [kf(T, 68, 0, 69, 0.5, 74, 0), kf(T, 69, 0, 71, -1, 74, 0)], lid: lids(T, 0.1, 68.3, 72.1, 74.5), mouth: kf(T, 71, -0.2, 73, 0.6) },
      more: () => { foot2(T, pl); if (thud < 3) { burst(w([17.5, 4, -1]), thud, { n: 6, r: 1.6, v: 9, up: 0.9, seed: 3, life: 0.9 }); } // a hubcap comes by on its own business
        if (T > 72.2) { const u = T - 72.2; put(HUB(), { o: w([19.5 + sin(u * 1.4) * 1.5, 1.9, -16 + u * 13]), R: mul(pl.R, mul(spin(1, -0.25 * cos(u * 1.4)), spin(0, u * 6.8))) }); } } }); void gone;
  }
  function distance(b, c, T, X, Y) { const pl = car(T); scene(b, X, Y, T, { cam: look(add(pl.o, app(pl.R, [-0.6, 13.6, 20])), add(pl.o, app(pl.R, [-2.6, 16.2, 0])), 900), pl, drv: { hands: [HL.knee, onWheel(0.3)], head: [kf(T, 76, -0.6, 77.9, -0.6, 78.5, 0.3), 0.45, 0], eye: [-0.7, -0.7], mouth: -0.4 }, exm: { head: [0.15, kf(T, 77, 0.3, 77.5, 0.6, 78.6, 0.6, 79.2, 0.2), 0], follow: T > 77.6 && T < 78.4, pen: T < 77.6 ? [0.84, 0.47] : [0.95, 0.5], lift: 0.1 } }); }
  // Over the shoulder. It had come close enough to shout in an ear.
  function shoulder(b, c, T, X, Y) {
    const pl = car(T), w = p => add(pl.o, app(pl.R, p)), hit = 85.3, tw = kf(T, 84.6, 0, 85.25, 1.12, 88.6, 1.12, 89.6, 0), s = 5.2, up = rise(T, 79.8, 81.8), t = T - hit, roar = rise(T, 82.4, 83.1) * (T < hit ? 1 : 0), fly = max(0, t - 0.32);
    const q = T < hit ? { lean: kf(T, 81.5, 0.1, 82.4, -0.18, 83.1, 0.55, 84.6, 0.62), jaw: kf(T, 80, 0.15, 82.3, 0.1, 83, 1), puff: kf(T, 81, 0, 82.4, 1, 83.2, 0), hands: [[-4.2, kf(T, 80, 4, 83, 6.8), 3], [4.2, kf(T, 80, 4, 83, 7.2), 3]], hurt: 2, head: [-0.15, 0.1 + 0.02 * sin(T * 40) * roar, 0] } : { lean: 0.1, jaw: 0.2, eyes: 'shut', hands: [[-4.4, 7, 2], [4.4, 6.6, 2.4]], feet: [[-1.5, 0.8, 1.8], [1.5, 1, 2.2]], hurt: 2, head: [0.9, -0.3, 0.5], puff: 0.6 };
    const base = w([20.5, 0, -21]), A = norm(app(pl.R, [1.15, 0, -0.75])), o = T < hit ? add(base, [0, lerp(-38, 0, up), 0]) : add(add(base, A, 3 * min(1, t / 0.32) + fly * 88), [0, 56 * fly - 17 * fly * fly, 0]), yaw = atan2(-20.5, 21) + 0.42, R = T < hit ? spin(1, yaw) : mul(spin(1, yaw), mul(spin(0, -0.2 - fly * 4.2), spin(2, fly * 1.3)));
    const wind = roar * (0.5 + 0.5 * sin(T * 31)); const k = 0.05 * wind;
    scene(b, X, Y, T, { cam: shaken(look(w(kf(T, 79.4, [-17, 17, 27], 85, [-14, 18.5, 25])), w(kf(T, 79.4, [3, 16, 0], 82.5, [6.5, 20, -6], 86, [7, 20.5, -6], 88, [3, 18.5, 0])), kf(T, 79.4, 800, 85, 760)), roar * 0.12 + (t > 0 ? 1.1 * exp(-t * 7) : 0)), pl: pl, carP: {},
      drv: { hands: [HL.knee, tw > 0.02 ? (k9 => { const h9 = onWheel(); return { p: mid(handAt({ side: -1, s: 2.5, ...h9 }).o, [14.2, 11.5, 2.0], k9), f: norm(mid(h9.f, [-0.2, -0.9, 0.5], k9)), d: norm(mid(h9.d, [-0.9, 0, -0.3], k9)), g: blend(h9.g, GRIP.rest, k9), elbow: mid(h9.elbow, [0.9, 0.55, -1.4], k9) }; })(soft(min(1, tw * 1.4))) : onWheel()], twist: tw * 0.62, head: [kf(T, 84.4, 0, 85.2, 0.95, 86.6, 0.95, 87.1, 1.15, 88.4, 0.8, 89.5, 0) + k, kf(T, 84, 0.02, 85.5, 0, 89, 0.05), kf(T, 82.9, 0, 83.3, -0.1, 84.5, -0.1, 85, 0) + k], eye: [kf(T, 82.8, 0, 84.7, 0, 85, 0.7, 86.6, 0.5, 87, 1, 88.2, 0.3, 89.4, 0), 0], lid: lids(T, kf(T, 82.8, 0.14, 83.1, 0.5, 84.5, 0.5, 85, 0.1), 81.2, 86.4, 89.3), mouth: kf(T, 83, -0.3, 86.5, -0.2, 87.6, 0.5), shrug: [0.9 * roar, 0.9 * roar] },
      exm: { head: [0.1 + k, 0.35, 0], follow: T > 90.4 && T < 91, pen: [0.9, 0.5 + k * 0.3] }, more: () => { if (T < hit + 3.4) { monster({ o, R, s: s * (T >= hit ? 1 : 1) }, q); } if (t > 0) { burst(add(base, [-8, 30, 8]), t, { n: 8, r: 3, v: 20, up: 0.8, life: 0.8, seed: 5 }); } if (t > 2.5) burst(add(add(base, A, 260), [0, 2, 0]), t - 2.5, { n: 14, r: 15, v: 46, up: 0.9, chips: 12, life: 2.4 }); } });
  }
  function creep3(b, c, T, X, Y) {
    const pl = car(T), st = kf(T, 91.6, 0, 92.4, -1.6, 94.4, -1.6, 95.6, 1.2, 96.4, 0), u = soft(go(T, 91.6, 96.6)); scene(b, X, Y, T, { cam: look(mid([24, 52, -4], [14, 58, 4], u), mid([5, 0, 2], [2, 0, 1.5], u), 780, [-0.25, 0, 1]), pl, carP: { steer: st }, drv: { hands: [HL.knee, onWheel(st * 0.5)], twist: 0.3, head: [kf(T, 91.6, 0.9, 93.5, -0.9, 95.5, 0.8, 96.6, 0), 0.35, 0], eye: [0.5, -0.6] } });
  }
  // Ten centimetres to go. The light goes first.
  function tencm(b, c, T, X, Y) { const pl = car(T); scene(b, X, Y, T, { cam: { ...look([kf(T, 96.6, 31, 100, 28), 4, -25], [3, 13.5, -4], 860), y: 190 }, pl, drv: { hands: [HL.knee, onWheel()], head: [kf(T, 97, 0, 98, 0.9, 99, 0.9), 0.3, 0], eye: [0.7, kf(T, 98, -0.6, 99.2, 0.2)], lid: lids(T, kf(T, 98, 0.12, 99, 0), 97.6), mouth: kf(T, 98, 0, 99, -0.8) } }); }

  // ==== ACT 3 ====
  const BIG = 15, GIANT = { o: [30, 0, -104], R: spin(1, -0.24) };
  const HOLD = { hands: [[-2.9, 9.3, 0.6], [2.9, 9.3, 0.6]], hurt: 3, jaw: 0.5 };
  function giant(T, p = {}) { const pl = { ...GIANT, s: BIG, ...p.pl }, m = monster(pl, { ...HOLD, lean: 0.06 + 0.02 * sin(T * 1.3), ...p }); if (p.house !== false) { const f = m.w(mid(m.fists[0].o, m.fists[1].o, 0.5)), R = mul(pl.R, mul(spin(2, 0.05 * sin(T)), spin(1, -PI / 2))); put(houseOf(3, false), { o: add(add(f, app(R, [15, 0, 0])), [0, 14, 0]), R }); } return m; }
  // Three mirrors, and there is not enough mirror.
  function three(b, c, T, X, Y) {
    const k = T < 102.1 ? 'L' : T < 104.2 ? 'R' : 'M', pl = car(T, { y: knock(T, 100.9, 0.7) + knock(T, 103, 0.9) }), stepL = kf(T, 100.2, 34, 100.9, 0), stepR = kf(T, 102.3, 40, 103, 0), up = kf(T, 104.8, 0, 106.9, 1);
    const pose = { feet: [[-1.5, stepL / BIG, 0], [1.5, stepR / BIG, 0]] }, view3 = { L: [[-16, 11, 20], [-16, 14, -60], 0.95], R: [[16, 11, 20], [52, 12, -60], 0.95], M: [[4, 14, 20], [30, lerp(36, 148, up), -95], 0.62] }[k];
    reflect(k === 'M' ? PICS.wide : PICS.big, mirrorCam(view3[0], view3[1], PICS.big.w * view3[2]), () => { street({ mirror: true, wreck: WRECK(T), plants: k !== 'L' }); if (k !== 'M') ourCar(pl, { shadow: false, bare: true }); const go2 = k === 'L' ? { ...GIANT, o: [0, 0, -66] } : k === 'R' ? { ...GIANT, o: [30, 0, -86] } : GIANT; giant(T, { ...pose, pl: go2, house: k === 'M' }); if (k === 'L') burst([-20, 1, -70], T - 100.9, { n: 12, r: 6, v: 26, chips: 6 }); if (k === 'R') burst([52, 1, -80], T - 103, { n: 12, r: 6, v: 26, chips: 6 }); }, GLOOM(T));
    const m = MIR[k], cam = k === 'M' ? look(add(pl.o, [0.75, 12.9, -3.2]), add(pl.o, [0.25, 12.3, 3.3]), 1130) : look(add(pl.o, [m[0] * 1.1, 12.2, 1.9]), add(pl.o, [m[0] * 1.02, 10.95, 7.8]), 1200), quake = exp(-max(0, T - 103) * 5) * (T > 103 ? 0.9 : 0) + exp(-max(0, T - 100.9) * 5) * (T > 100.9 ? 0.7 : 0), e = add(MIR.M, [1.7, -1.55 + 0.1 * up, -0.1]);
    scene(b, X, Y, T, { cam: shaken(cam, quake), pl, carP: { show: { [k]: 'big' }, mir: { M: [0, -0.24 * up] } }, hop: max(0, knock(T, 100.9, 0.5) + knock(T, 103, 0.7)), drv: { hands: k === 'M' ? [HL.knee, { hold: tipOf(0, GRIP.point), p: e, f: [-0.35, 0.3, -0.85], d: [0.2, 0.7, -0.5], g: GRIP.point, elbow: [1, 0, 0.6] }] : [HL.knee, onWheel()], ...(k === 'M' ? { hip: [3.4, 3.1, -6] } : {}) }, exm: k === 'M' ? false : {} });
  }
  function towering(b, c, T, X, Y) {
    const pl = car(T); scene(b, X, Y, T, { cam: { ...look(kf(T, 107, [38, 3, 36], 111, [35, 2.6, 34]), kf(T, 107, [9, 33, -24], 111, [9, 39, -24]), 600), y: 40 }, pl, drv: { hands: [HL.knee, onWheel()], head: [0, 0, 0], eye: [0, kf(T, 108.5, 0, 109, 0.9, 110, 0.9, 110.4, 0)], lid: lids(T, 0.05, 108.2, 110.3), mouth: -0.8, shrug: [0.8, 0.8] }, more: () => giant(T, { pl: { o: [33, 0, -76] }, jaw: 0.6 + 0.4 * sin(T * 3), head: [0.2, 0.3, 0], lean: kf(T, 109, 0.05, 111, -0.1), hands: [[-2.9, kf(T, 109, 8.6, 111, 9.5), 0.4], [2.9, kf(T, 109, 8.6, 111, 9.5), 0.4]] }) });
  }
  // No helmet, no licence. Everything stops for that.
  function form2(b, c, T, X, Y) {
    const pl = car(T), q = BOARDF, taps = [111.9, 112.9, 113.5], near = min(...taps.map(t => abs(T - t))), lift = min(0.5, near * 2.2) * kf(T, 113.75, 1, 114.1, 0.4), at = kf(T, 111, [1.0, 0.55], 111.8, [boxAt(5)[0] - 0.03, boxAt(5)[1]]);
    scene(b, X, Y, T, { cam: formCam(pl, q, kf(T, 111, 0.55, 113, 0.6), kf(T, 111, 0.45, 112.4, 0.58), kf(T, 111, 5.4, 114.4, 3.6), -0.05), pl, drv: { hands: [{ ...FREE, p: [-9.2, 14.8, 1.6] }, onWheel()], knee: [[-9.9, 11.2, 2.7], [10.6, 13.5, 2.7]] }, exm: { ghost: true, board: BOARDF, at: [-5.55, 5.3, -3.4], pen: at, lift } });
  }
  function bare(b, c, T, X, Y) {
    const pl = car(T), u = rise(T, 115.3, 116.2), h = mid([7.5, 15, 5], [4.4, 30.2, -0.4], u); scene(b, X, Y, T, { cam: look(add(pl.o, [0.2, 15.2, 22]), add(pl.o, [0.2, 22.6, 0]), 800), pl, drv: { hands: [HL.knee, { p: add(h, [2.8, 1, 0.9 + 0.25 * sin(T * 11) * u]), f: [-0.9, -0.3, -0.25], d: [-0.2, -1, 0], g: GRIP.rest, elbow: [1, 0.1, 0.3] }], head: [kf(T, 114.4, -0.45, 115.2, 0), kf(T, 114.4, 0.3, 115, 0.02), 0], eye: [kf(T, 114.4, -1, 115, 0, 115.9, 0.5), kf(T, 114.4, -0.8, 115.1, 0, 116, 1)], pupil: kf(T, 114.9, 1, 115.3, 0.62), lid: lids(T, kf(T, 114.4, 0.15, 115.1, -0.05), 114.9), mouth: kf(T, 115, -0.2, 115.5, -1.1), shrug: [u * 0.5, 0] },
      more: () => giant(T, { jaw: 0.35, eyes: 'wide', gaze: [0, -1], head: [0, 0.3, kf(T, 115.5, 0, 116.6, 0.22)], pl: { o: [20, 0, -100] } }) });
  }
  // The helmet comes up from under the seat. It is held out without a look.
  const LAP = [-4.4, 10.2, 1.4], HATR = spin(1, PI), HATS = HS;
  function handed(b, c, T, X, Y) {
    const pl = car(T), up = kf(T, 117.2, 0, 118.6, 1), o = add([-3.6, lerp(3.5, 13.6, up), 3.1], [0, kf(T, 120.6, 0, 122.8, 7.5), kf(T, 120.6, 0, 122.8, 4.5)]), take = rise(T, 119.4, 120.5), s = HATS, side = k => add(o, [(k ? 1 : -1) * 4.15, 2.9, -0.2]), gh = k => ({ hold: [0, -0.3, 1.1], p: mid(add(side(k), [(k ? 4 : -4), 5, 2]), side(k), take), f: [k ? -0.12 : 0.12, -0.9, -0.2], d: [k ? -1 : 1, 0, 0], g: blend(GRIP.wide, GRIP.jar, take), elbow: [k ? 1 : -1, 0.5, 0.2] }), rel = rise(T, 120.5, 121.1), eh = k => ({ hold: [0, -0.3, 0.9], p: add(rel ? add([-3.6, 13.6, 3.1], [0, -2.5 * rel, -1.2 * rel]) : o, [(k ? 1.5 : -1.5), -0.7, -1.9]), f: [k ? 0.2 : -0.2, 0.3, 1], d: [0, 1, -0.1], g: GRIP.plate, elbow: [k ? 0.7 : -0.5, -1, -0.3] });
    scene(b, X, Y, T, { cam: look(add(pl.o, [-2.5, 20.5, 25]), add(pl.o, kf(T, 117, [-1.2, 18, 0], 120, [-0.8, 19, 0], 123, [0, 21, 0])), 860), pl, drv: { hands: [gh(0), gh(1)], lean: kf(T, 119, 0.05, 120.6, 0.16, 122.8, 0.02), head: [kf(T, 117, -0.5, 121, -0.45, 122.8, -0.05), kf(T, 117, 0.45, 121, 0.4, 122.8, 0.1), 0], eye: [kf(T, 121, -0.6, 122.8, 0), -0.7], pupil: 1.15, lid: lids(T, 0, 118.9, 121.6), mouth: kf(T, 117, -0.8, 119.5, 0.2, 122, 0.6) }, exm: { head: [0.1, 0.5, 0], board: { o: [-5.2, 8.9, 1.7], R: SIT.board.R }, handL: eh(0), handR: eh(1) },
      more: () => { helmet(pl, { o: add(o, [0, 0, 0]), R: HATR, s }, 0.9); giant(T, { jaw: 0.25, eyes: 'wide', gaze: [0, -1], head: [0.1, 0.4, 0.25], pl: { o: [16, 0, -100] } }); } });
  }
  // It is put on.
  function crowned(b, c, T, X, Y) {
    const pl = car(T), on = kf(T, 123, 0, 124.6, 1, 125.4, 1, 127.4, 2), shut = rise(T, 127.9, 128.25), D0 = { head: [0, kf(T, 123, 0.1, 124.6, -0.12, 127.4, 0, 128.2, 0.05), 0] }, start = [-1.6, 21.5, 7.4], glow1 = kf(T, 129, 0, 129.9, 1), hp = headAt(D0, T), over = add(hp.o, [0, 11, 1.2]), o2 = on < 1 ? add(mid(start, over, on), [0, 0, 3.2 * sin(PI * on)]) : mid(over, hp.o, soft(go(T, 125.4, 127.4))), R = hp.R, rel = rise(T, 128.35, 129.4), side = k => add(o2, app(R, [(k ? -1 : 1) * 33 * HS, 22 * HS, 0])), gh = k => { const p = side(k), away = [k ? 10.5 : -10, 16.5, 4.5]; return { hold: [0, -0.3, 1.1], p: add(mid(p, away, rel), [(k ? 3.5 : -3.5) * sin(PI * rel), 0, 1.5 * sin(PI * rel)]), f: norm(mid([k ? -0.25 : 0.25, 1, 0.1], [0, 0.4, 0.8], rel)), d: [k ? -1 : 1, 0.1, 0], g: blend(GRIP.jar, GRIP.rest, rel), elbow: [k ? 1 : -1, lerp(-0.4, -0.7, rel), lerp(0.5, -0.3, rel)] }; };
    scene(b, X, Y, T, { cam: look(add(pl.o, kf(T, 123, [-3, 15.8, 23], 127.4, [1.4, 16.4, 23], 131, [1.4, 20, 18])), add(pl.o, kf(T, 123, [0.6, 25, 0], 125.4, [1.4, 28, 0], 127.4, [1.5, 25.5, 0], 131, [1.5, 24.6, 0])), 900), pl, drv: { ...D0, hands: [gh(0), gh(1)], eye: [0, kf(T, 124, 0.2, 125, 0.8, 127, 0, 129, 0)], lid: lids(T, kf(T, 124.6, 0.1, 125.6, 0.6, 126.8, 1, 128.9, 1, 129.3, 0.12)), mouth: 0.4, rise: kf(T, 123, 0, 125, 2, 128.4, 2, 129.6, 0), glow: glow1 }, exm: {},
      more: () => { helmet(pl, { o: o2, R, s: HS }, 1 - shut); giant(T, { jaw: 0.2, eyes: 'wide', gaze: [0, -1], head: [0, 0.4, -0.2], pl: { o: [18, 0, -104] } }); } });
    if (T > 128.15 && T < 128.9) { const p = proj(add(pl.o, app(pl.R, add(hp.o, [0, 1.2, 3.6])))); if (p) fog(c, p, 120 * (1 - go(T, 128.15, 128.9)), '#ffffff', 0.55 * bump(T, 128.1, 128.9)); } if (glow1 > 0) lampsOn(c, pl, hp, glow1);
  }
  const GLOWS = [], fog = (c, p, r, col, a) => { if (r > 1 && a > 0.01) GLOWS.push([p[0], p[1], r, col, min(1, a)]); };
  // Where the head is for a pose, the way driver() works it out.
  const headAt = (P, T) => { const q = { ...STAND, rise: sin(T * 1.7) * 0.6, ...P }, Rt = mul(spin(1, q.twist), mul(spin(0, q.lean), spin(2, q.roll))), HR_ = mul(Rt, mul(spin(1, q.head[0]), mul(spin(0, q.head[1]), spin(2, q.head[2])))), nk = add(add(q.hip, [0, 1.1, 0]), app(Rt, [0, 18.1 + q.rise * 0.25, 0])); return { o: add(nk, app(HR_, [0, 0.25, 0.2])), R: mul(HR_, spin(1, PI)) }; };
  const lampsOn = (c, pl, hp, k) => { for (const s of [1, -1]) { const e = add(hp.o, app(hp.R, [EYE[0] * s, EYE[1], EYE[2] - 9]), HS), w = add(pl.o, app(pl.R, e)), p = proj(w); if (p && seen(w, 0.96) > 0.3) { fog(c, p, 560 * k * HS * 30 / p[2] * 2.2, '#fff0b8', 0.5 * k); fog(c, p, 560 * k * HS * 30 / p[2] * 0.9, '#ffffff', 0.45 * k); } } };
  const wearing = (pl, D) => helmet(pl, D.head, 0);
  // A quarter turn with one finger, a hand's breadth on the road.
  function finger1(b, c, T, X, Y) { const pl = car(T), st = kf(T, 131.3, 0, 132.5, 0.7); scene(b, X, Y, T, { cam: look(add(pl.o, [0.6, 15.4, 12.5]), add(pl.o, [4.4, 10.6, 5.4]), 1250), pl, carP: { steer: st }, drv: { hands: [HL.knee, onWheel(st)] }, more: (_, D) => wearing(pl, D) }); }
  const TOE = T => T < 134.5 ? 0 : T - 134.5;
  // The bumper meets a toe.
  const TOES = { o: [0, 0, 0], R: ONE };
  function toe(b, c, T, X, Y) {
    const t = TOE(T), up = t > 0 ? 0.32 * rise(t, 0, 0.25) + 0.1 * spring(t, 14, 4) : 0, pl = car(T, { pitch: -up * 0.05, y: up * 0.5 }), red = kf(T, 134.9, 0, 136.3, 1), sw = 1 + 0.16 * spring(t, 16, 4) + 0.22 * red, p0 = [13.6, 0, -19.2], q = [spin(1, -0.5)][0];
    scene(b, X, Y, T, { cam: { ...look([kf(T, 132.9, 33, 137, 30), 4.4, kf(T, 132.9, 9, 137, 7)], [9.4, 7.4, -13], 940), y: 190 }, pl, carP: { steer: 0.3 }, drv: { hands: [HL.knee, onWheel()], twist: 0.4, head: [0.9, 0.15, 0], eye: [0.6, -0.4] }, more: (_, D) => { wearing(pl, D); const M = toeM.clear(); M.use(costume().hide2); M.ball([9, 7.5, -13], 13, 18, [1.05, 0.72, 1.15]); M.use(X_.hide); M.tube([[9, 9, -16], [10, 30, -19], [11, 60, -21]], [10.5, 9.5, 10], 16); [0, 9.5, 18.5].forEach((x, i) => { const k = i ? 1 : sw, z = i ? 0.5 - i * 0.6 : 0; M.use(i ? X_.hide2 : HOT(red)); M.ball([x, 3.7 * k, z], 4.1 * k, 14, [0.95, 0.92, 1.25]); M.use(X_.horn); M.tube([[x, 3.4, z + 3.2], [x - 0.2, 2.5, z + 5.6], [x - 0.3, 0.75, z + 7.6]], [1.9, 1.35, 0.35], 9); }); put(M, { o: p0, R: q }); onRoad(M, { o: p0, R: q }); if (t > 0) burst([9, 1.6, -12.6], t, { n: 5, r: 0.8, v: 4, up: 1, life: 0.7, seed: 8 }); } });
  }
  const toeM = new Mesh(1200, 2400), HOT = k => { const m = HOTM; const a = hex3('#5b2a82'), b = hex3('#ff3b2a'); m.c = a.map((v, i) => lerp(v, b[i], k)); m.glow = 0.35 * k; return m; }, HOTM = mat('#5b2a82', { sh: SHEEN.satin, sc: [0.25, 0.16, 0.34] });
  // And over it goes, for good.
  function topple(b, c, T, X, Y) {
    const t = T - 137, hold2 = kf(T, 137, 0, 138.6, 1), fall = T < 139 ? 0 : min(1, ((T - 139) / 3.2) ** 2.3), bang = 142.2, tb = T - bang, hp = tb > 0 ? 1.5 * max(0, sin(min(PI, tb * 7))) * exp(-tb * 1.2) : 0, pl = car(T, { y: hp }), away = tb > 0.35 ? min(2.5, tb - 0.35) : 0, hopL = bump(T, 138.2, 138.7) * 0.5 + bump(T, 138.7, 139.2) * 0.5, a = -fall * 1.5;
    const g = { o: [26 + 6 * away, hopL * 14 + 6 * fall + 118 * away, -82 - away * 260], R: mul(spin(1, -0.2), spin(0, a - away * 2.2)), s: BIG * (1 - rise(away, 0.5, 2.5)) };
    scene(b, X, Y, T, { cam: shaken({ y: 0, ...look(kf(T, 137, [35, 3, 35], 142, [34, 5, 37]), kf(T, 137, [8, 38, -24], 139.4, [8, 38, -24], 142, [7, 18, -18]), kf(T, 139.4, 610, 142.4, 780)), y: kf(T, 139.4, 60, 142.4, 150) }, tb > 0 ? 1.4 * exp(-tb * 3) : 0), pl, hop: hp * 0.8, drv: { hands: [HL.knee, onWheel()], head: [0, 0, 0], eye: [0, 0], lid: lids(T, 0.12, 139.3, 143.6), mouth: 0 }, exm: { head: [0.1, 0.4, 0], pen: [0.9, 0.6] }, more: (_, D) => { wearing(pl, D); if (away < 2.45) giant(T, { pl: g, house: tb < 0.3, eyes: T < 138.3 ? 'wide' : tb > 0 ? 'shut' : 'wide', puff: hold2 * (1 - fall) * 1.4, jaw: kf(T, 138.25, 0.05, 138.5, 1), feet: [[-1.3, 0, 0], [1.5, kf(T, 137, 0, 138, 1.3), kf(T, 137, 0, 138, 3.2)]], hands: [[-2.9 - fall, 9.3, 0.6], [2.9 + fall, 9.3, 0.6]], lean: kf(T, 137, 0.2, 138.6, -0.1), head: [0, kf(T, 137, 0.5, 138.4, -0.25), 0] }); if (tb > 0) for (let i = 0; i < 4; i++) burst([20 + 44 * (i - 1.5), 2, -128 - 30 * (i % 2)], tb - i * 0.07, { n: 11, r: 21, v: 70, up: 0.8, seed: i * 5, chips: 5, life: 3 }); } });
    { const k = tb - 2.55; if (k > 0 && k < 1) { const p = proj(add(g.o, [0, 40, 0])); if (p) { const q = sin(PI * k); fog(c, p, 150 * q, '#fff6d0', 0.9 * q); fog(c, p, 42 * q, '#ffffff', 1); } } }
  }
  // Exactly in the middle.
  function parkedUp(b, c, T, X, Y) { const pl = car(T), u = rise(T, 146.4, 150.2); scene(b, X, Y, T, { cam: look(mid([22, 44, -8], [1.5, 62, 0.4], u), [1, 0, 0], 760, [-0.25 * (1 - u), 0, 1]), pl, gloom: 0, wreck: -58, drv: { hands: [HL.knee, onWheel()], head: [0, 0, 0] }, more: (_, D) => { wearing(pl, D); for (let i = 0; i < 6; i++) burst([-30 + 22 * i, 2, -66 - 8 * (i % 2)], 0.9 + (T - 146.4) * 0.5, { n: 7, r: 9, v: 18, seed: i, life: 3 }); } }); }
  function off(b, c, T, X, Y) {
    const sink = kf(T, 153.4, 0, 153.9, -0.45, 154.4, -0.35), pl = car(T, { y: sink }), tn = kf(T, 151.6, 1.44, 153.3, 0), R = lockR(KEY0 + tn), rel = rise(T, 154.2, 155.2), o = add(LOCK, [0.2 * rel, 0.7 * rel, -1.3 * rel]);
    scene(b, X, Y, T, { cam: look(add(pl.o, kf(T, 150.6, [-0.6, 12.9, 0.5], 155.4, [-0.4, 13.2, 0.2])), add(pl.o, [0.55, kf(T, 154, 9.3, 155.3, 9.7), 5.6]), 1020), pl, carP: { bare: true }, drv: { hands: [FREE, keyHand(o, R, KS, [1, 0.1, 0])], hip: [3.2, 4.1, -6] }, legs: false, exm: false, more: () => { keyAt(pl, o, R); tell(pl, T < 153.3 ? 1 : 0); } });
  }
  // The result. He stands at the bonnet; the driver waits.
  const WRITE = { P: 0.0 }, LET = { P: [[[0, 1], [0, 0], [0.6, 0], [0.72, 0.25], [0.6, 0.5], [0, 0.5]]], A: [[[0, 1], [0.36, 0], [0.74, 1]], [[0.15, 0.66], [0.6, 0.66]]], S: [[[0.68, 0.1], [0.3, 0], [0.04, 0.2], [0.2, 0.45], [0.58, 0.58], [0.66, 0.82], [0.36, 1], [0, 0.88]]], N: [[[0, 1], [0, 0], [0.66, 1], [0.66, 0]]], o: [[[0.3, 0.42], [0.04, 0.68], [0.28, 1], [0.56, 0.74], [0.34, 0.42]]], n: [[[0, 0.42], [0.02, 1]], [[0.02, 0.62], [0.3, 0.42], [0.5, 0.6], [0.52, 1]]], e: [[[0.02, 0.7], [0.54, 0.66], [0.34, 0.42], [0.04, 0.7], [0.28, 1], [0.56, 0.92]]], '.': [[[0.04, 0.95], [0.1, 1]]] };
  const word = (t, x, y, h, adv) => { const out = []; let px = x; for (const ch of t) { for (const l of LET[ch]) out.push(l.map(([a, q]) => [px + a * h * 1.1, y + (q - 0.5) * h])); px += h * (adv[ch] || 1.16); } return out; };
  const PASS = word('PASS', 0.42, RESULT[1], 0.075, {}), NONE = word('None.', 0.43, 0.868, 0.062, { N: 1.1, o: 0.9, n: 0.85, e: 0.85 });
  const STANDING = { o: [3.5, 0, 31], R: spin(1, PI) };
  function result(b, c, T, X, Y) {
    const pl = car(T, { y: -0.35 }), bo = { o: [-0.3, 15.6, 4.1], R: mul(spin(1, 0.08), spin(0, 0.25)) }, w1 = go(T, 158.6, 160.6), joy = rise(T, 160.9, 161.5), w2 = go(T, 162.3, 163.7), D0 = { lean: 0.42, roll: -0.03, head: [kf(T, 155.4, 0.06, 157, 0), kf(T, 155.4, 0.12, 160.6, 0.14, 161.4, 0), kf(T, 156, 0, 157.5, 0.1, 160.5, 0.1, 161.2, 0)] }, P = { ...D0, hands: [{ p: [-4.2, 15.8, 8.2], f: [0.2, -0.3, 1], d: [0, -1, -0.1], g: GRIP.rest, elbow: [-1, 0.2, 0.2] }, { p: [7.4, 15.8, 8.2], f: [-0.2, -0.3, 1], d: [0, -1, -0.1], g: GRIP.rest, elbow: [1, 0.2, 0.2] }], eye: [kf(T, 156, 0, 158.6, -0.1, 160.5, 0.15, 161, 0), kf(T, 157, -0.5, 160.7, -0.5, 161.2, 0.15)], lid: lids(T, kf(T, 157, 0.05, 160.8, 0, 161.3, 0.14), 156.4, 158.2, 161), mouth: 1, pupil: kf(T, 157, 1.1, 160.6, 1.1, 161.2, 1.25) };
    const EP = STANDING, wb = within(EP, bo.o, bo.R), C0 = add(wb.o, app(wb.R, [0.1, 0.9, 0])), N0 = app(wb.R, [0, 0, -1]), cam = look(add(add(C0, N0, kf(T, 155.4, 5.6, 157.6, 7.4, 161.8, 7.4, 164.2, 7.2)), [0, kf(T, 155.4, 0.4, 157.6, -0.2), 0]), add(C0, [0, kf(T, 155.4, -0.7, 157.8, 1.0, 161.8, 1.0, 162.3, 0.8), 0]), 980), pen = T < 158.3 ? kf(T, 155.4, [1.0, 0.5], 157.4, [0.9, 0.66], 158.3, [0.41, RESULT[1]]) : null;
    scene(b, X, Y, T, { cam: { ...cam, y: 50 }, pl, gloom: 0, wreck: 45, drv: P, exm: false, more: (_, D) => { wearing(pl, D); examiner(EP, { at: [0, 9.05, 0], turn: 0, lean: 0, tip: 0, stand: true, head: [0, 0.3, 0], board: bo, ghost: true, marks: [...ticks(T), [PASS, w1, 0.034], ...(w2 > 0 ? [[NONE, w2, 0.028]] : [])], follow: T >= 158.3 && T < 164, pen: pen || [0.95, 0.9], lift: T < 158.3 ? 0.3 : w1 < 1 ? 0 : T < 162.3 ? 0.35 * rise(T, 160.6, 161) : w2 < 1 ? 0 : 0.5 });
      for (let i = 0; i < 9; i++) { const u = T - 155.4, k = kf(T, 161.6, 1, 164.2, 0), q = [(-46 + 17 * i), 8 + 13 * rnd(i, 3), -40 - 20 * rnd(i, 4)]; if (k > 0.02) put(PUFF[i % 2](), { o: add(q, [u * 1.2, (1 - k) * 12, 0]), s: 17 * k * (0.8 + 0.5 * rnd(i, 5)) }); } } });
    if (joy > 0) lampsOn(c, pl, headAt(P, T), joy * (1 - 0.45 * rise(T, 162, 163)));
  }
  // The street. Three cars stand in it, beautifully.
  function last(b, c, T, X, Y) {
    const pl = car(T, { y: -0.35 }), t0 = 165.6, fl = T < t0 ? 0.03 * rise(T, 164.9, 165.3) + 0.012 * sin(T * 22) * rise(T, 164.8, 165.2) : min(1, 0.03 + ((T - t0) / 1.9) ** 2.2), r = LASTH(), P = { hands: [HL.knee, onWheel()], head: [0.3, 0.04, 0], eye: [kf(T, 168.3, 0, 168.7, -1, 169.9, -1, 170.3, 0.1), 0], lid: lids(T, 0.1, 166.4, 168.5, 170.2), mouth: 1 };
    scene(b, X, Y, T, { cam: shaken({ ...look(kf(T, 164.2, [44, 24, 43], 171.5, [38, 22, 38]), kf(T, 164.2, [-17, 16, -7], 171.5, [-16, 15, -8]), kf(T, 164.2, 980, 171.5, 1060)), y: 40 }, T > 167.5 ? 0.9 * exp(-(T - 167.5) * 4) : 0), pl, gloom: 0, wreck: 45, drv: P, exm: false, street: { skip: fl < 1 ? r.i : -1, standing: r.i }, more: (_, D) => { wearing(pl, D); examiner({ o: [15.5, 0, -15], R: spin(1, -0.5) }, { at: [0, 9.05, 0], turn: 0, lean: 0, tip: 0, stand: true, head: [0, kf(T, 168.6, 0.4, 169.2, 0.1), 0], board: { o: [-0.2, 12.2, 2.3], R: spin(0, 0.7) }, marks: [], pen: [0.8, 0.5] });
      if (fl < 1) put(houseOf(r.i, false), { o: [LEFTX, 0, r.z], R: mul(spin(2, fl * 1.4), FACER) }); if (T > 167.2) for (let i = 0; i < 4; i++) burst([LEFTX - 16 - 12 * (i % 2), 3, r.z - 18 + 12 * i], T - 167.2 - i * 0.05, { n: 9, r: 9, v: 26, up: 1, seed: i, chips: 6, life: 2.2 }); } });
  }
  const LASTH = lazy(() => ROWS.filter(q => q.s < 0).sort((p, q) => abs(p.z + 14) - abs(q.z + 14))[0]);
  const SHOTS = [[0, opening], [11.5, belt], [17.5, form1], [23.5, ignition], [28.9, cough], [31, space], [36.4, mirror1], [42, nobody], [46, creep1], [49.5, signal], [57, signal2], [61, creep2], [66.4, kerbside], [76, distance], [79.4, shoulder], [91.6, creep3], [96.6, tencm], [100, three], [107, towering], [111, form2], [114.4, bare], [117, handed], [123, crowned], [131, finger1], [132.9, toe], [137, topple], [146.4, parkedUp], [150.6, off], [155.4, result], [164.2, last]];
  function frameAt(b, c, T, X, Y) {
    clock = T; GLOWS.length = 0; open(X, Y); let i = SHOTS.length - 1; while (i && T < SHOTS[i][0]) i--; SHOTS[i][1](b, c, T, X, Y); close(c);
    if (GLOWS.length) { c.save(); c.globalCompositeOperation = 'lighter'; for (const [x, y, r, col, a] of GLOWS) glow(c, x, y, r, col, a); c.restore(); }
  }
  // Everything is made before the shot that needs it, one thing a frame; what the first shot shows, before the film starts.
  const near = (b, f) => ROWS.filter(f).map(r => () => houseOf(r.i, b)), READY = [...FACES_, RIG, BONES, SKULL, LENS, PUPIL, LID, CORE, BELLOW, PELVIS, NECK, BALL, CAPB, KEY, MINT, INSIDE, DOOR, RIM, ...WHEELM, PLT, SEDAN, VAN, CLOUDS, ROAD, WALK, LINES_, SHADY, FAR, POLE, ...TREE, TRUNK, HEADM, LEGS_, SHEET, BOARD, PENM, ...near(false, r => r.z < 60),
    ...near(false, r => r.z >= 60), hide, bib, claws, costume, BOXY, LONGY, TORSO, FLAP, STEM, ...PUFF, ...CHIP, BLOB, LAMPPOST, VENDER, HUB, HELMET, CHEEK, STANDS, STUMP, ...TELL.flat(), ...near(true, r => r.z < 50)], FIRST = READY.indexOf(PENM) + 1 + ROWS.filter(r => r.z < 60).length, MOMENTS = SHOTS.map(([t], i) => (t + (SHOTS[i + 1]?.[0] ?? END)) / 2);
  // ---- The page. A frame that throws is skipped, not the act; the canvases keep their scale. ----
  function play(stage, ms, t0, frame, end, rate = 1) {
    let told = false; return stage.shoot(ms, (b, c, t) => { const T = t0 + t * rate; b.save(); c.save(); try { frame(b, c, T); } catch (e) { for (const x of [b, c]) { for (let i = 0; i < 64; i++) x.restore(); x.save(); } if (!told) { told = true; root.console?.warn?.('Carranger: skipped a frame', T.toFixed(2), e); } return; } b.restore(); c.restore(); root.SentaiKeyTurnKit.canvas.cover(T > 1.1 && T < END - 0.7); }, end);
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
  function veil(b, c, T, X, Y) { const a = rise(T, 0, 1); if (a < 1) thin(b, a, X, Y); const z = 1 - rise(T, END - 0.3, END - 0.05); if (z < 1) for (const g of [b, c]) thin(g, z, X, Y); }
  // Models are made before the shot that needs them, one each frame, so no cut and no frame waits.
  let done1 = 0; const make = () => { if (done1 < READY.length) { try { READY[done1](); } catch { /* it is made again where it is used */ } done1++; } };
  const frame1 = () => new Promise(ok => { root.requestAnimationFrame?.(() => ok()); setTimeout(ok, 60); });
  async function charge() {
    while (done1 < FIRST) { const t0 = root.performance?.now?.() || 0; do make(); while (done1 < FIRST && (root.performance?.now?.() || 0) - t0 < 12); await frame1(); }
    const st = theatre(), { X, Y } = st; let last;
    await play(st, ACT2 * 1000, 0, (b, c, T) => { last = [b, c]; if (T > 1.2) make(); frameAt(b, c, T, X, Y); veil(b, c, T, X, Y); }).finished;
    if (last) keep(...last);
  }
  function trail({ pieces, duration }) {
    const st = theatre(), { X, Y } = st; for (const p of pieces) p.style.visibility = 'hidden'; let first = true, last;
    const job = play(st, duration, ACT2, (b, c, T) => { last = [b, c]; if (first) { first = false; release(); } make(); frameAt(b, c, T, X, Y); }, () => { for (const p of pieces) p.style.visibility = ''; }, (ACT3 - ACT2) * 1000 / duration);
    return () => { if (last) try { keep(...last); } catch { /* the stage has already gone */ } job.stop(); };
  }
  async function arrive() {
    const st = theatre(), { X, Y } = st; let first = true;
    await play(st, (END - ACT3) * 1000, ACT3, (b, c, T) => { if (first) { first = false; release(); } make(); frameAt(b, c, T, X, Y); veil(b, c, T, X, Y); }).finished;
  }
  const flight = { duration: (ACT3 - ACT2) * 1000, wake: false, trail, land: arrive };
  themes.carranger = {
    models: LITE ? 'light' : 'full',
    bench: { covers: true, moments: MOMENTS, ready: () => { while (done1 < READY.length) make(); } },
    get charge() { return reduced() ? undefined : charge; },
    get flight() { return reduced() ? undefined : flight; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
