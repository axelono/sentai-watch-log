// Kiramager (2020) · The Pebble That Draws. Rebuilt by Claude on the modelled kit (2027-01-01), from the plan agreed with
// Axel that day. A rough grey pebble in a cave of crystals is the only stone hard enough to scratch them. The season key is
// the prism: its light goes through the scratches and throws them on the walls as huge drawings. The pebble fights a flood
// of darkness with them until no crystal is left, and then it turns out to be a raw diamond, and the spark for the finished
// robot that stands outside with every part in place and no light in it.
// One clock T runs through the three acts. Inside: the pebble is 20 wide, the key 110 tall, the great hall 850 across.
// Outside: the robot's own units (535 tall). y is up; light only swells and fades, nothing flickers.
(function (root) {
  'use strict';
  const { themes, pageLayer, svgEl, lerp, clamp, mix: tint } = root.SentaiKeyTurnKit;
  const { tau, rise, noise, line, poly: poly0, fade, glow, theatre, frac, rgba, space, model } = root.SentaiKeyTurnKit.canvas;
  const { aim, farPoint, clipNear } = space;
  const { mats, mat, lamps, lathe: lathe0, ball: ball0, tube: tube0, plate: plate0, block: block0, surface, join, move, faces: facesOf, paint, robotRig, robotLook, robot, solidsOf, turn, beams, shine, vec, puff, billow } = model;
  const { sin, cos, PI, min, max, floor, ceil, hypot, abs, atan2, sqrt, round, exp } = Math;
  const { add, sub, dot, cross, norm, mix: mid, app, mul } = vec;
  const white = '#ffffff', black = '#000000', sides = [-1, 1];
  const ACT2 = 54, ACT3 = 110, END = 164;
  // On a phone the models come in a light set: the same shapes and movements with fewer faces (kit: canvas.lightSet).
  const LITE = root.SentaiKeyTurnKit.canvas.lightSet(), some = (n, k = 0.5) => LITE ? round(n * k) : n, less = (n, least, k = 0.6) => LITE ? min(n, max(least, round(n * k))) : n;
  let seen = { x0: -800, y0: -500, x1: 800, y1: 500, px: 1 };
  // No shape is painted far outside the window: a browser stands still over polygons tens of thousands of units wide.
  const MARGIN = 220;
  function trim(q) {
    const x0 = seen.x0 - MARGIN, x1 = seen.x1 + MARGIN, y0 = seen.y0 - MARGIN, y1 = seen.y1 + MARGIN; let all = true; for (const p of q) if (p[0] < x0 || p[0] > x1 || p[1] < y0 || p[1] > y1) { all = false; break; } if (all) return q;
    for (const [k, v, s] of [[0, x0, 1], [0, x1, -1], [1, y0, 1], [1, y1, -1]]) { const o = []; for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length], da = (a[k] - v) * s, db = (b[k] - v) * s; if (da >= 0) o.push(a); if ((da >= 0) !== (db >= 0)) { const u = da / (da - db); o.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]); } } q = o; if (q.length < 3) return []; } return q;
  }
  const poly = (c, q, ...o) => { q = trim(q); if (q.length > 2) poly0(c, q, ...o); };
  const flat = (c, P, pts, fill, edge, w) => { const v = clipNear(pts.map(P.view), P.near); if (v.length < 3) return; const q = v.map(P.screen); poly(c, q, typeof fill === 'function' ? fill(q) : fill, edge, w); };
  // A line cut to the window: null when none of it shows.
  function snip(a, b) { let u0 = 0, u1 = 1; const dx = b[0] - a[0], dy = b[1] - a[1]; for (const [p, q] of [[-dx, a[0] - seen.x0 + MARGIN], [dx, seen.x1 + MARGIN - a[0]], [-dy, a[1] - seen.y0 + MARGIN], [dy, seen.y1 + MARGIN - a[1]]]) { if (p === 0) { if (q < 0) return null; continue; } const t = q / p; if (p < 0) { if (t > u1) return null; if (t > u0) u0 = t; } else { if (t < u0) return null; if (t < u1) u1 = t; } } return u0 === 0 && u1 === 1 ? [a, b] : [[a[0] + dx * u0, a[1] + dy * u0], [a[0] + dx * u1, a[1] + dy * u1]]; }
  const trace = (c, q) => { let last = null; for (let i = 1; i < q.length; i++) { const s = snip(q[i - 1], q[i]); if (!s) { last = null; continue; } if (last !== s[0]) c.moveTo(s[0][0], s[0][1]); c.lineTo(s[1][0], s[1][1]); last = s[1] === q[i] ? q[i] : null; } };
  const faces = (c, P, M, pl, B, o) => facesOf(c, P, M, pl, null, { beams: B, ...o, lean: seen });
  const tube = (pts, r, n, m, o) => tube0(pts, r, less(n, 4), m, o), ball = (r, m, n = 12, rows = 7) => ball0(r, m, less(n, 7), less(rows, 5)), lathe = (p, n, m, o) => lathe0(p, less(n, 8), m, o);
  const box = (w, h, d, m, at = [0, 0, 0], turn1) => move(block0(w, h, d, m, { bevel: 0 }), { at: turn1 ? at : [at[0], at[1] - h / 2, at[2]], turn: turn1 });
  const lazy = f => { let v; return () => v ||= f(); };
  const list = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const hold = (t, a, b, c, d) => rise(t, a, b) * (1 - rise(t, c, d));
  const unit = x => clamp(x, 0, 1), go = (t, a, b) => unit((t - a) / (b - a)), bump = (t, a, b) => t <= a || t >= b ? 0 : sin(PI * (t - a) / (b - a));
  const lay = (c, f, mode = 'lighter') => { c.save(); c.globalCompositeOperation = mode; f(); c.restore(); };
  const spot = (c, P, p, r, col, a) => { if (a <= 0.004) return; const q = P.proj(p); if (q && q[2] > 8) glow(c, q[0], q[1], min(1500, r * P.f / q[2]), col, min(1, a) * unit((q[2] - 8) / 30)); };
  const away = (P, p) => hypot(p[0] - P.pos[0], p[1] - P.pos[1], p[2] - P.pos[2]);
  const thud = (T, at, d = 0.7) => T < at || T > at + d ? 0 : (1 - (T - at) / d) ** 2 * sin((T - at) * 42);
  // Flat facets for things that look cut (rock, stone): every face gets its own light.
  function facet(M, pick) {
    return { V: M.V, F: M.F.map(f => {
      let n = [0, 0, 0]; const v = f.v; for (let i = 0; i < v.length; i++) { const a = M.V[v[i]], b = M.V[v[(i + 1) % v.length]]; n = [n[0] + (a[1] - b[1]) * (a[2] + b[2]), n[1] + (a[2] - b[2]) * (a[0] + b[0]), n[2] + (a[0] - b[0]) * (a[1] + b[1])]; }
      if (hypot(...n) < 1e-6) return null; n = norm([-n[0], -n[1], -n[2]]); return { v, n, m: pick ? pick(n, M.V[v[0]]) : f.m };
    }).filter(Boolean) };
  }
  // A smooth path through [t, [numbers]] keys, for cameras and whatever they follow.
  function route(keys) {
    return t => {
      const n = keys.length; if (t <= keys[0][0]) return keys[0][1]; if (t >= keys[n - 1][0]) return keys[n - 1][1];
      let i = 0; while (t > keys[i + 1][0]) i++;
      const [t1, b] = keys[i], [t2, d] = keys[i + 1], [t0, a] = keys[i - 1] || [2 * t1 - t2, b], [t3, e] = keys[i + 2] || [2 * t2 - t1, d], h = t2 - t1, u = (t - t1) / h, u2 = u * u, u3 = u2 * u;
      return b.map((v, k) => { const m1 = i ? (d[k] - a[k]) / (t2 - t0) * h : 0, m2 = i < n - 2 ? (e[k] - v) / (t3 - t1) * h : 0; return (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * m1 + (3 * u2 - 2 * u3) * d[k] + (u3 - u2) * m2; });
    };
  }
  const nz = (x, y) => { const i = floor(x), j = floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), q = (p, r) => frac(sin(p * 127.1 + r * 311.7) * 43758.5453); return lerp(lerp(q(i, j), q(i + 1, j), a), lerp(q(i, j + 1), q(i + 1, j + 1), a), b); };
  const hex3 = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix3 = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
  const ink = (k, a = 1) => 'rgba(' + (min(255, k[0]) | 0) + ',' + (min(255, k[1]) | 0) + ',' + (min(255, k[2]) | 0) + ',' + (a < 0 ? 0 : a > 1 ? 1 : round(a * 1000) / 1000) + ')';
  // Turns as matrices: one thing laid along given axes, and a turn about any axis.
  const axes = (x, y, z) => [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]];
  const about = (a, t) => { const k = cos(t), s = sin(t), q = 1 - k, [x, y, z] = a; return [k + x * x * q, x * y * q - z * s, x * z * q + y * s, y * x * q + z * s, k + y * y * q, y * z * q - x * s, z * x * q - y * s, z * y * q + x * s, k + z * z * q]; };
  const at3 = (p, R, s, v) => add(p, app(R, v), s);

  // ---- The colours of the cave. Each: deep, middle, bright, pale, and the same as text for glows. ----
  const HUE = {
    cyan: ['#0a2f52', '#1592c8', '#63e6ff', '#e4fcff'], rose: ['#4a0c42', '#d02f8c', '#ff7cc4', '#ffe6f4'], gold: ['#4f2508', '#d98116', '#ffcb58', '#fff6d8'],
    green: ['#08403a', '#17a878', '#6ff5b4', '#e4fff0'], violet: ['#2a1462', '#7a42dc', '#b795ff', '#f0e8ff'], blue: ['#0e1d62', '#2f62e6', '#7fb0ff', '#e6f0ff'], plain: ['#2a3350', '#8fa3c8', '#dfeaff', '#ffffff']
  };
  for (const k in HUE) HUE[k] = { s: HUE[k], n: HUE[k].map(hex3) };
  const OILC = [[7, 6, 13], [20, 17, 34], [92, 82, 138], [190, 184, 230]];

  // ---- Crystal. A convex solid with world corners V (x, y, z, and w: 0 at its foot to 1 at its tip), faces { v, n, k } and
  // edges [i, j, face, face]. Its far side shows through, its faces run from deep colour to bright, its edges carry light. ----
  function solid(V, F, hue, extra = {}) {
    const C = [0, 1, 2].map(i => V.reduce((s, v) => s + v[i], 0) / V.length), E = new Map();
    F = F.map((v, i) => {
      let n = [0, 0, 0]; for (let j = 0; j < v.length; j++) { const a = V[v[j]], b = V[v[(j + 1) % v.length]]; n = [n[0] + (a[1] - b[1]) * (a[2] + b[2]), n[1] + (a[2] - b[2]) * (a[0] + b[0]), n[2] + (a[0] - b[0]) * (a[1] + b[1])]; }
      n = norm(n); if (dot(n, sub(V[v[0]], C)) < 0) n = n.map(x => -x);
      v.forEach((a, j) => { const b = v[(j + 1) % v.length], id = a < b ? a + ':' + b : b + ':' + a, e = E.get(id); if (e) e[3] = i; else E.set(id, [a, b, i, i]); });
      let lo = v[0], hi = v[0]; for (const j of v) { if (V[j][3] < V[lo][3]) lo = j; if (V[j][3] > V[hi][3]) hi = j; }
      return { v, n, lo, hi, k: 0.5 + 0.5 * noise(i * 3.7 + V[0][0] * 0.13 + V[0][2] * 0.31) };
    });
    return { V, F, E: [...E.values()], C, r: max(...V.map(v => hypot(v[0] - C[0], v[1] - C[1], v[2] - C[2]))), hue: HUE[hue], ...extra };
  }
  // A pointed crystal: foot, the way it grows, length, half width, colour.
  function crystal(at, dir, len, r, hue, { n = 6, seed = 1, tip = 0.24, flat: fl = 1, spin = 0, more } = {}) {
    const Y = norm(dir), X = norm(cross(abs(Y[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0], Y)), Z = cross(X, Y), V = [], F = [], rs = list(n, i => 0.82 + 0.36 * noise(seed * 7.3 + i)), tf = tip * (0.7 + 0.6 * noise(seed + 9));
    const P1 = (a, q, y, w) => { const x = cos(a) * q, z = sin(a) * q * fl; return [at[0] + X[0] * x + Y[0] * y + Z[0] * z, at[1] + X[1] * x + Y[1] * y + Z[1] * z, at[2] + X[2] * x + Y[2] * y + Z[2] * z, w]; };
    for (let j = 0; j < 2; j++) for (let i = 0; i < n; i++) { const a = spin + i / n * tau; V.push(j ? P1(a, r * rs[i], len * (1 - tf * (0.75 + 0.5 * noise(seed * 3 + i))), 0.8) : P1(a, r * rs[i] * 0.86, 0, 0)); }
    V.push(P1(seed, r * 0.3, len, 1)); for (let i = 0; i < n; i++) { const k = (i + 1) % n; F.push([i, k, n + k, n + i]); F.push([n + i, n + k, 2 * n]); } F.push(list(n, i => i));
    return solid(V, F, hue, { foot: at, top: V[2 * n].slice(0, 3), len, w: r, ...more });
  }
  // Scene light on crystal: where it comes from, its colour, and how much there is when a crystal itself is asleep.
  let SHEEN = { at: [0, 300, 0], col: [150, 170, 255], amb: 0.12 };
  function glassDraw(c, P, G, { lit = 0, oil = 0, a = 1, halo = 1, pale = 0 }) {
    const n = G.V.length, e = P.pos, Q = new Array(n), S = new Array(n); let cut = false; for (let i = 0; i < n; i++) { const q = P.view(G.V[i]); Q[i] = q; if (q[2] > P.near) S[i] = P.screen(q); else cut = true; }
    const H = G.hue.n, mixO = k => oil > 0 ? H.map((h, i) => mix3(h, OILC[i], oil))[k] : H[k], K = [mixO(0), mixO(1), mixO(2), mixO(3)], LT = lit * (1 - 0.94 * oil), amb = SHEEN.amb, front = [], back = [];
    for (const f of G.F) { const v = G.V[f.v[0]]; (f.n[0] * (e[0] - v[0]) + f.n[1] * (e[1] - v[1]) + f.n[2] * (e[2] - v[2]) > 0 ? front : back).push(f); }
    const size = G.r * P.f / max(20, hypot(...sub(G.C, e))), path = f => { let q; if (!cut) q = f.v.map(i => S[i]); else { const v = clipNear(f.v.map(i => Q[i]), P.near); if (v.length < 3) return false; q = v.map(P.screen); } q = trim(q); if (q.length < 3) return false; c.moveTo(q[0][0], q[0][1]); for (let i = 1; i < q.length; i++) c.lineTo(q[i][0], q[i][1]); c.closePath(); return q; };
    c.save(); if (a < 1) c.globalAlpha *= a;
    c.beginPath(); for (const f of back) path(f); c.fillStyle = ink(mix3(K[0], K[1], 0.1 + 0.5 * LT), 0.62 + 0.3 * oil); c.fill();
    const see = 0.74 + 0.24 * oil - 0.12 * LT, L1 = norm(sub(SHEEN.at, G.C));
    for (const f of front) {
      c.beginPath(); const q = path(f); if (!q) continue; const v = G.V[f.v[0]], E1 = norm([e[0] - v[0], e[1] - v[1], e[2] - v[2]]), hx = norm(add(E1, L1)), nd = max(0, dot(f.n, L1)), s = max(0, dot(f.n, hx)) ** 14, fr = (1 - max(0, dot(f.n, E1))) ** 2;
      let k0 = mix3(K[0], K[1], min(1, 0.1 + amb * (0.5 + nd) + LT * (0.25 + 0.55 * f.k))), k1 = mix3(mix3(K[0], K[1], min(1, amb * (1 + nd * 1.5) + 0.12 + LT * 1.1)), K[2], min(1, LT * (0.2 + 0.75 * f.k) + 0.3 * amb * nd)); if (pale) { k0 = mix3(k0, K[3], pale * 0.5 * f.k); k1 = mix3(k1, K[3], pale * f.k); }
      const sh = s * (0.28 + amb + 0.4 * LT + 0.5 * oil) + 0.14 * fr * (amb * 2 + LT); k0 = add(k0, SHEEN.col, sh * 0.5); k1 = add(k1, SHEEN.col, sh);
      const at1 = i => S[i] || P.screen([Q[i][0], Q[i][1], P.near]), A = at1(f.lo), B = at1(f.hi); let st; if (size > 16 && abs(A[0] - B[0]) + abs(A[1] - B[1]) > 3) { st = c.createLinearGradient(A[0], A[1], B[0], B[1]); st.addColorStop(0, ink(k0, see)); st.addColorStop(1, ink(k1, see)); } else st = ink(mix3(k0, k1, 0.55), see); c.fillStyle = st; c.fill();
    }
    // Light inside, then the lit edges.
    if (size > 10) {
      const on = new Set(front.map(f => G.F.indexOf(f))); c.beginPath(); for (const [i, j, f, g] of G.E) if (S[i] && S[j] && (on.has(f) || on.has(g))) trace(c, [S[i], S[j]]);
      c.lineWidth = clamp(size * 0.016, 0.9, 4.5); c.strokeStyle = ink(mix3(K[1], K[3], 0.25 + 0.6 * LT + 0.3 * oil), 0.16 + 0.35 * amb + 0.62 * LT + 0.2 * oil); c.stroke();
    }
    c.restore();
    if (LT > 0.02 && halo > 0) { const q = P.proj(G.C); if (q) lay(c, () => glow(c, q[0], q[1], min(900, G.r * 1.15 * P.f / q[2]), G.hue.s[1], 0.42 * LT * halo * a * unit((q[2] - 20) / 60))); }
  }
  function glass(out, c, P, G, look) {
    const v = P.view(G.C), k = P.f / (v[2] + G.r); if (v[2] + G.r < P.near || (abs(v[0]) - G.r) * k > seen.x1 || (abs(v[1]) - G.r) * k > seen.y1) return;
    out.push({ d: hypot(...v) + (look.back || 0), draw: () => glassDraw(c, P, G, look) });
  }

  // ---- A ray of light: a beam with real width at both ends. ----
  function ray(c, P, A, B, w0, w1, col, a, { core = white, ca = 0.9 } = {}) {
    if (a <= 0.004) return; let va = P.view(A), vb = P.view(B); const nr = P.near + 2; if (va[2] <= nr && vb[2] <= nr) return; const cutAt = (p, q) => { const u = (nr - p[2]) / (q[2] - p[2]); return [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, nr]; };
    let wa = w0, wb = w1; if (va[2] <= nr) { const u = (nr - va[2]) / (vb[2] - va[2]); wa = lerp(w0, w1, u); va = cutAt(va, vb); } else if (vb[2] <= nr) { const u = (nr - vb[2]) / (va[2] - vb[2]); wb = lerp(w1, w0, u); vb = cutAt(vb, va); }
    const p = P.screen(va), q = P.screen(vb), soft1 = w => w < 26 ? w : 26 + 16 * (1 - exp(-(w - 26) / 60)), ka = soft1(wa * P.f / va[2]), kb = soft1(wb * P.f / vb[2]), dx = q[0] - p[0], dy = q[1] - p[1], l = hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    const q4 = k => [[p[0] + nx * ka * k, p[1] + ny * ka * k], [q[0] + nx * kb * k, q[1] + ny * kb * k], [q[0] - nx * kb * k, q[1] - ny * kb * k], [p[0] - nx * ka * k, p[1] - ny * ka * k]];
    poly(c, q4(4.2), rgba(col, 0.07 * a)); poly(c, q4(2.2), rgba(col, 0.2 * a)); poly(c, q4(1), rgba(col, 0.55 * a)); if (ca) poly(c, q4(0.42), rgba(core, ca * a));
  }

  // ---- The great hall: a round wall of rock, folded like a curtain, closing to a crack high up. Its middle is the origin. ----
  const HR = 430, NA = LITE ? 44 : 72, HS = LITE ? [-14, 46, 112, 190, 280, 370, 455, 530, 590, 640] : [-14, 30, 72, 118, 168, 222, 280, 340, 400, 458, 512, 560, 604, 640], TOP = 640;
  const dome = h => { const u = clamp((h - 230) / (TOP - 230), 0, 1); return 1 - 0.93 * (1 - sqrt(max(0, 1 - u * u * 0.99))); };
  const wallR = (a, h) => dome(h) * (HR + 34 * sin(a * 3 + 0.6) + 20 * sin(a * 5 + 2 + h / 260) + 40 * abs(sin(a * 4.5 + 0.35 * sin(h / 120))) - 18);
  const wallV = (i, j) => { const k = ((i % NA) + NA) % NA, a = k / NA * tau, h = HS[j], f = j && j < HS.length - 1 ? 1 : 0, r = wallR(a, h) + f * 26 * (noise(k * 13.1 + j * 7.7) - 0.5), aa = a + f * 0.3 / NA * tau * (noise(k * 3.3 + j * 5.1) - 0.5); return [r * sin(aa), h + f * 14 * (noise(k + j * 31) - 0.5), r * cos(aa)]; };
  const GRID = lazy(() => list(NA, i => HS.map((_, j) => wallV(i, j))));
  // The place on the wall at angle a and height h, a hand's width in front of the rock.
  function wallAt(a, h) {
    const g = GRID(), x = ((a / tau * NA) % NA + NA) % NA, i = floor(x), u = x - i, i2 = (i + 1) % NA; let j = 0; while (j < HS.length - 2 && h > HS[j + 1]) j++; const v = clamp((h - HS[j]) / (HS[j + 1] - HS[j]), 0, 1);
    const A = g[i][j], B = g[i2][j], C = g[i2][j + 1], D = g[i][j + 1], o = [0, 0, 0]; for (let k = 0; k < 3; k++) o[k] = ((A[k] * (1 - u) + B[k] * u) * (1 - v) + (D[k] * (1 - u) + C[k] * u) * v) * (k === 1 ? 1 : 0.982); return o;
  }
  const ROCK = [mat('#544a78', { spec: 0.35, gloss: 16, wrap: 0.25, rim: 0.1 }), mat('#463d68', { spec: 0.3, gloss: 14, wrap: 0.25, rim: 0.1 }), mat('#655688', { spec: 0.35, gloss: 20, wrap: 0.25, rim: 0.1 })];
  const WALL = lazy(() => { const g = GRID(), n = 8, out = []; for (let s = 0; s < n; s++) { const V = [], F = [], id = new Map(), at = (i, j) => { const k = (i % NA) * 100 + j; if (!id.has(k)) { id.set(k, V.length); V.push(g[i % NA][j]); } return id.get(k); };
    for (let i = s * NA / n | 0; i < ((s + 1) * NA / n | 0); i++) for (let j = 0; j < HS.length - 1; j++) { const a = at(i, j), b = at(i + 1, j), c = at(i + 1, j + 1), d = at(i, j + 1), m = ROCK[floor(noise(i * 5 + j * 9) * 3)]; if (noise(i + j * 17) > 0.5) F.push({ v: [a, b, c], m }, { v: [a, c, d], m }); else F.push({ v: [a, b, d], m }, { v: [b, c, d], m }); }
    const M = facet({ V, F }); for (const f of M.F) { const p = V[f.v[0]]; if (f.n[0] * p[0] + f.n[2] * p[2] + f.n[1] * (p[1] - 200) > 0) { f.n = f.n.map(x => -x); f.v = [...f.v].reverse(); } } out.push(M); } return out; });
  // ---- What grows in the great hall: clusters at the foot of the wall, blades hanging from the dome, small ones between. ----
  // Each crystal knows its angle round the hall, so that light comes and goes hall-side by hall-side.
  function cluster(a, rad, n, size, hue, seed, { y = -4, up, lean = 0.3 } = {}) {
    const at = [rad * sin(a), y, rad * cos(a)], inn = [-sin(a), 0, -cos(a)], side = [cos(a), 0, -sin(a)];
    return list(n, i => { const q = noise(seed * 11 + i), p = (i - (n - 1) / 2), big = i === (n >> 1), l = size * (big ? 1 : 0.34 + 0.42 * q), s = p * size * 0.17, d = up ? add(up, side, p * 0.16) : add(add([0, 1, 0], side, p * 0.2 + 0.1 * (q - 0.5)), inn, lean * (0.4 + q));
      return crystal(add(add(at, side, s), inn, (noise(seed + i * 3) - 0.2) * size * 0.2), d, l, l * (0.1 + 0.05 * noise(seed * 5 + i)) + 2, hue, { seed: seed * 10 + i, more: { ang: a, big } }); });
  }
  const HALL = lazy(() => {
    const o = [], put = (...x) => o.push(...cluster(...x));
    put(0.02, 400, 5, 250, 'violet', 1); put(0.52, 385, some(6, 0.7), 300, 'cyan', 2); put(1.12, 395, 4, 230, 'gold', 3); put(1.72, 380, some(6, 0.7), 280, 'rose', 4); put(2.2, 390, 5, 220, 'green', 5); put(2.72, 390, 4, 250, 'blue', 6); put(3.6, 400, 3, 190, 'violet', 11); put(4.05, 390, 5, 240, 'gold', 7); put(4.75, 380, some(6, 0.7), 290, 'green', 8); put(5.5, 388, 5, 310, 'rose', 9); put(6.0, 360, 3, 130, 'cyan', 10);
    // hanging from the dome, pointing down
    for (const [a, r, l, h, n] of [[0.35, 200, 190, 'rose', 4], [1.5, 230, 150, 'cyan', 3], [2.7, 210, 180, 'violet', 4], [3.9, 220, 160, 'rose', 3], [5.1, 205, 200, 'cyan', 4], [5.95, 250, 120, 'gold', 3]]) put(a, r, n, l, h, r + a, { y: 556 - (r - 200) * 0.5, up: [0, -1, 0] });
    for (let i = 0; i < some(30, 0.7); i++) { const a = i * 2.399, r = 250 + 100 * noise(i + 2), x = r * sin(a), z = r * cos(a); if (z < -200 && x > -200 && x < 70) continue; o.push(...cluster(a, r, 2, 30 + 44 * noise(i + 50), ['cyan', 'rose', 'gold', 'green', 'violet', 'blue'][floor(noise(i * 3.1) * 6)], 30 + i)); }
    // a few low ones round the spot where the pebble lies
    [[-74, -262, 15, 'cyan'], [-66, -272, 9, 'rose'], [-84, -250, 20, 'violet'], [6, -226, 17, 'gold'], [18, -232, 10, 'green'], [-4, -268, 7, 'rose'], [-50, -286, 8, 'gold'], [32, -214, 22, 'rose'], [-8, -284, 5, 'cyan'], [-60, -226, 18, 'green']].forEach(([x, z, l, h], i) => { for (let j = 0; j < 2; j++) o.push(crystal([x + j * l * 0.5, -2, z + j * 3], [0.5 * (noise(i * 3 + j) - 0.5), 1, 0.3 * (noise(i + j * 5) - 0.5)], l * (j ? 0.6 : 1), l * 0.17 + 1, h, { seed: 700 + i * 2 + j, more: { ang: PI } })); });
    return o;
  });
  // The lamps of the hall: one behind each big cluster, so the rock takes its colour.
  const HLAMPS = [[0.02, 'violet'], [0.52, 'cyan'], [1.12, 'gold'], [1.72, 'rose'], [2.2, 'green'], [3.0, 'blue'], [4.05, 'gold'], [4.75, 'green'], [5.5, 'rose']].map(([a, h]) => ({ ang: a, at: [300 * sin(a), 110, 300 * cos(a)], col: HUE[h].s[2] }));
  const ROOM = { sky: '#31386a', ground: '#1c1430', rim: '#8fa0ff', amb: 0.2 };
  // The floor: black wet stone. What shines stands in it upside down.
  function floorDraw(c, P, lampsOn, { a = 1 } = {}) {
    const ring = []; for (let i = 0; i < 36; i++) { const t = i / 36 * tau, r = wallR(t, 0) + 30; ring.push([r * sin(t), 0, r * cos(t)]); } const v = clipNear(ring.map(P.view), P.near); if (v.length < 3) return null; const q = trim(v.map(P.screen)); if (q.length < 3) return null;
    c.save(); c.beginPath(); q.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fillStyle = '#0f0c20'; c.fill(); c.clip();
    c.globalCompositeOperation = 'lighter'; for (const l of lampsOn) { const k = l.power * a; if (k < 0.02) continue; const p = P.proj([l.at[0], -l.at[1] * 0.6, l.at[2]]), f = P.proj([l.at[0], 0, l.at[2]]); if (!p || !f) continue; const r = min(900, (l.wide || 190) * P.f / f[2]); c.save(); c.translate(f[0], f[1]); c.scale(1, 1.5); glow(c, 0, (p[1] - f[1]) * 0.4, r, l.col, min(0.75, 0.3 * k)); c.restore(); }
    c.restore(); return q;
  }
  // Loose stones on the floor, where no camera stands.
  const RUBBLE = lazy(() => { const o = []; for (let i = 0; i < some(44, 0.6); i++) { const a = i * 2.399 + 1, r = 96 + 250 * sqrt(noise(i + 60)), x = r * sin(a), z = r * cos(a), k = 7 + 15 * noise(i + 8) * (r / 250); if (z < -130 && x > -190 && x < 90) continue; if ([[-78, -138], [112, -96], [-160, 28], [70, 150]].some(([p, q]) => hypot(x - p, z - q) < 84)) continue; const M = ball0(1, ROCK[i % 3], 6, 4); M.V = M.V.map((v, j) => [x + v[0] * k * (0.9 + 0.5 * noise(i * 9 + j % 24)), v[1] * k * 0.62 + k * 0.2, z + v[2] * k * (0.9 + 0.5 * noise(i * 5 + j % 24))]); o.push(facet(M)); } return join(...o); });
  // ---- The pebble. Its own units: about 1 in every direction, front at -z, its hard corner at the foot. ----
  const roughV = (x, y, z) => { const l = hypot(x, y, z) || 1, n = [x / l, y / l, z / l], o = 1 / (abs(n[0]) + abs(n[1]) + abs(n[2])), r = lerp(1, o * 1.42, 0.42) * (1 + 0.16 * (nz(n[0] * 2.3 + 5, n[1] * 2.3 + n[2] * 1.7) - 0.5) + 0.08 * (noise(round(n[0] * 40) + round(n[1] * 50) * 3 + round(n[2] * 60) * 7) - 0.5)); return [n[0] * r * 1.08, n[1] * r * 0.95, n[2] * r]; };
  const STONEM = ['#8b8a92', '#7c7b85', '#98969c'].map(k => mat(k, { spec: 0.08, gloss: 8, wrap: 0.35, rim: 0.3 }));
  const pebbleM = lazy(() => { const n = less(13, 10), rows = less(9, 7), V = [[0, -1, 0], [0, 1, 0]].map(v => roughV(...v)), F = []; for (let j = 1; j < rows; j++) for (let i = 0; i < n; i++) { const b = (j / rows - 0.5) * PI, a = (i + (j % 2) * 0.5) / n * tau; V.push(roughV(cos(a) * cos(b), sin(b), sin(a) * cos(b))); }
    const at = (j, i) => 2 + (j - 1) * n + ((i % n) + n) % n; for (let i = 0; i < n; i++) { F.push({ v: [0, at(1, i), at(1, i + 1)] }, { v: [1, at(rows - 1, i + 1), at(rows - 1, i)] }); for (let j = 1; j < rows - 1; j++) { const o = j % 2; if (o) F.push({ v: [at(j, i), at(j + 1, i + 1), at(j, i + 1)] }, { v: [at(j, i), at(j + 1, i), at(j + 1, i + 1)] }); else F.push({ v: [at(j, i), at(j + 1, i), at(j, i + 1)] }, { v: [at(j, i + 1), at(j + 1, i), at(j + 1, i + 1)] }); } }
    F.forEach((f, i) => { f.m = STONEM[floor(noise(i * 1.7) * 3)]; }); const M = facet({ V, F }); for (const f of M.F) if (dot(f.n, V[f.v[0]]) < 0) { f.n = f.n.map(x => -x); f.v = [...f.v].reverse(); } return M; });
  const PR = 12;
  // k: { at, R, s, open (eyes 0 to 1.3), lid (slant: + cross, - sad), look [x, y], glow (its own light, 0 to 1), skin (how much
  // of the grey is left) }.
  function pebble(out, c, P, k, B) {
    const s = (k.s || 1) * PR, place = { at: k.at, R: k.R, scale: s }; const body = (k.skin ?? 1) > 0 ? faces(c, P, pebbleM(), place, B) : [], d = away(P, k.at);
    out.push({ d: k.on !== undefined ? away(P, TABS[k.on].at) + 5.5 : d - s * 0.2, draw: () => { paint(body); if (k.glow > 0) veins(c, P, k, s); eyes(c, P, k, s); } });
  }
  function eyes(c, P, k, s) {
    const open = k.open ?? 1, tip = norm(sub(P.pos, k.at)); for (const e of sides) {
      const n = norm([e * 0.34, 0.16, -0.93]), W1 = app(k.R, n), f = dot(W1, tip); if (f < 0.1) continue; const C = at3(k.at, k.R, s, n.map(x => x * 1.03)), X = norm(cross([0, 1, 0], n)).map(x => -x), Y = norm(cross(n, X)).map((x, i) => x), up = Y[1] < 0 ? Y.map(x => -x) : Y, ex = X[0] < 0 ? X.map(x => -x) : X;
      const pt = (x, y) => P.proj(add(add(C, app(k.R, ex), x * s), app(k.R, up), y * s)), ring = (rx, ry, ox = 0, oy = 0) => list(14, i => pt(ox + rx * cos(i / 14 * tau), oy + ry * sin(i / 14 * tau))); const h = 0.25 * min(1.25, max(0.05, open)), w = 0.165 * (open > 1 ? 1 + 0.25 * (open - 1) : 1);
      const q = ring(w, h); if (q.some(p => !p)) continue; const g = k.glow || 0; poly(c, q, '#16131f');
      if (open > 0.3) { const lk = k.look || [0, 0], a = ring(0.062, 0.075, -0.05 + lk[0] * 0.05, h * 0.42 + lk[1] * 0.05), b = ring(0.03, 0.035, 0.05 + lk[0] * 0.05, -h * 0.35); if (a.every(Boolean)) poly(c, a, rgba('#eef4ff', 0.95)); if (b.every(Boolean)) poly(c, b, rgba('#9fb4ff', 0.6)); }
      const lid = k.lid || 0; if (abs(lid) > 0.02) { const t = abs(lid) * 0.2, o = lid > 0 ? -e : e, y0 = h * (1.06 - 0.5 * abs(lid)), L = [pt(-w * 1.35, h * 1.4), pt(w * 1.35, h * 1.4), pt(w * 1.35, y0 + (o > 0 ? t : -t)), pt(-w * 1.35, y0 + (o > 0 ? -t : t))]; if (L.every(Boolean)) { const col = shine(STONEM[0], W1, C, k.B || lastB); poly(c, L, ink(col.map(x => x * 245))); } }
    }
  }
  let lastB = null;
  // Light from inside, through the joints of the grey skin.
  function veins(c, P, k, s) {
    const M = pebbleM(), g = k.glow, W1 = M.V.map(v => P.proj(at3(k.at, k.R, s * 1.005, v))); lay(c, () => { c.beginPath(); for (let i = 0; i < M.F.length; i++) { const f = M.F[i], n = app(k.R, f.n), v = at3(k.at, k.R, s, M.V[f.v[0]]); if (dot(n, sub(P.pos, v)) <= 0 || noise(i * 2.3) > 0.35 + 0.65 * g) continue; for (let j = 0; j < 2; j++) { const a = W1[f.v[j]], b = W1[f.v[j + 1]]; if (a && b) { c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); } } }
      const w = s * P.f / max(20, away(P, k.at)); for (const [q, a, col] of [[0.16, 0.2, '#ffb04a'], [0.07, 0.5, '#ffd88a'], [0.028, 1, '#fffbe8']]) { c.lineWidth = max(0.8, w * q * (0.5 + 0.5 * g)); c.strokeStyle = rgba(col, a * min(1, g * 1.4)); c.stroke(); } });
  }
  // ---- What was inside: a cut diamond, the same size, with the same eyes. Corners round a girdle, a crown and a point. ----
  function diamondAt(at, R, s) {
    const n = 8, V = [], F = [], put = (r, y, o) => { for (let i = 0; i < n; i++) { const a = (i + o) / n * tau; V.push([...at3(at, R, s, [cos(a) * r, y, sin(a) * r]), (y + 1.1) / 1.9]); } };
    put(0.56, 0.72, 0.5); put(0.96, 0.44, 0); put(1.12, 0.2, 0.5); V.push([...at3(at, R, s, [0, -1.12, 0]), 0]); const r = (k, i) => k * n + ((i % n) + n) % n; F.push(list(n, i => r(0, i)));
    for (let i = 0; i < n; i++) { F.push([r(0, i), r(0, i - 1), r(1, i)], [r(1, i), r(1, i + 1), r(0, i)], [r(1, i), r(2, i), r(1, i + 1)], [r(1, i), r(2, i - 1), r(2, i)], [r(2, i), r(2, i - 1), 3 * n]); } return solid(V, F, 'plain');
  }

  // ---- The season key, modelled: a star of magenta metal, five marks, a blade with teeth, and its gem, the prism. Its own
  // units are the drawing's: the tip of the blade at 0, 545 tall, its front at -z. ----
  const KH = 545, GEMY = KH - 108, KS = 0.21;
  const keyMesh = lazy(() => {
    const st = mats.metal('#d6dbe4', { metal: 0.5 }), pink = mats.metal('#d8418f', { metal: 0.45, rim: 0.5 }), dark = mats.metal('#6f6a88'), brass = mats.metal('#f0c45a', { metal: 0.5 }), star = (r0, r1) => list(20, i => { const a = -PI / 2 + i * PI / 10, r = i % 2 ? r0 : r1; return [r * cos(a), -r * sin(a)]; }).reverse();
    const slabOf = (pts, z, m, y = KH - 126) => move(plate0(pts, 2 * z, m, { bevel: LITE ? 0 : 2.4, fan: true }), { at: [0, y, -z] }), bit = (x0, x1, y0, y1, z) => move(block0(x1 - x0, y1 - y0, 2 * z, brass, { bevel: 0 }), { at: [(x0 + x1) / 2 - 120, KH - y1, 0] });
    const hoop = (r, y, w, m, z) => move(tube0(list(less(24, 14), i => { const a = i / less(24, 14) * tau; return [r * cos(a), r * sin(a), 0]; }), w, less(6, 4), m, { closed: true }), { at: [0, y, z] });
    return join(slabOf(star(88, 118), 13, st), slabOf(star(72, 97), 15, pink), hoop(64, GEMY, 6, brass, -15), hoop(64, GEMY, 6, brass, 15), ...['#35b06a', '#f4cf3c', '#e8384a', '#3c78e8', '#f582ba'].flatMap((k, i) => sides.map(f => move(ball0(7.5, mats.paint(k), 8, 5), { at: [(i - 2) * 21, KH - 192, f * 14] }))), move(block0(56, 60, 26, st, { bevel: 0 }), { at: [0, 238, 0] }), move(block0(42, 44, 20, dark, { bevel: 0 }), { at: [0, 252, 0] }), bit(108, 138, 290, 540, 8), bit(90, 108, 290, 326, 8), ...[92, 84, 92, 84, 92].map((x, i) => bit(x, 108, 348 + 38 * i, 364 + 38 * i, 8)));
  });
  function gemAt(at, R, s, hue = 'plain') { const V = [], F = [], g = [[0, 62], [44, 22], [44, -18], [0, -58], [-44, -18], [-44, 22]], put = (x, y, z, w) => V.push([...at3(at, R, s, [x, GEMY + y, z]), w]); g.forEach(([x, y]) => put(x, y, 0, 0.3 + y / 200)); for (const f of sides) [[0, 30], [20, 8], [0, -26], [-20, 8]].forEach(([x, y]) => put(x, y, f * 34, 0.9)); for (const o of [6, 10]) F.push([o, o + 1, o + 2, o + 3], [o, 0, 1, o + 1], [o + 1, 1, 2], [o + 1, 2, 3, o + 2], [o + 2, 3, 4, o + 3], [o + 3, 4, 5], [o + 3, 5, 0, o]); return solid(V, F, hue); }
  // k: { at (tip of the blade), R, s, lit (the gem) , hue }.
  const gemC = k => at3(k.at, k.R, k.s, [0, GEMY, 0]);
  function keyDraw(out, c, P, k, B) { const M = at3(k.at, k.R, k.s, [0, 360, 0]), body = faces(c, P, keyMesh(), { at: k.at, R: k.R, scale: k.s }, B), G = gemAt(k.at, k.R, k.s, k.hue); out.push({ d: away(P, M), draw: () => { paint(body); glassDraw(c, P, G, { lit: k.lit ?? 0.3, oil: k.oil || 0, pale: 0.3, halo: 1.3 }); } }); }
  // Where it stands: a lock of plain rock in the middle of the hall.
  const plinth = lazy(() => { const m = mat('#6a6380', { spec: 0.25, gloss: 14, wrap: 0.3, rim: 0.2 }); return facet(join(lathe0([[62, -6], [54, 8], [40, 15], [30, 27], [20, 29], [0.1, 29]], less(10, 8), m), move(box(18, 6, 12, m), { at: [0, 29, 0] }))); });

  // ---- Tablets: flat crystals big enough to draw on. at the middle of the top face; U to the right, V up the slope. ----
  function tablet(at, yaw, tilt, w, h, hue, seed) {
    const U = [cos(yaw), 0, -sin(yaw)], F0 = [sin(yaw), 0, cos(yaw)], V1 = add(F0.map(x => x * cos(tilt)), [0, 1, 0], sin(tilt)), N = norm(cross(V1, U)), n = 8, top = list(n, i => { const a = (i + 0.5) / n * tau, r = 0.93 + 0.16 * noise(seed + i); return [clamp(cos(a) * 1.32, -1, 1) * r, clamp(sin(a) * 1.32, -1, 1) * r]; }), pt = (u, v, d = 0) => add(add(add(at, U, u * w / 2), V1, v * h / 2), N, d);
    const V = [], F = []; for (const d of [0, -17]) top.forEach(([u, v]) => V.push([...pt(u * (d ? 1.06 : 1), v * (d ? 1.06 : 1), d), d ? 0 : 0.5 + 0.5 * v])); F.push(list(n, i => i)); for (let i = 0; i < n; i++) F.push([i, (i + 1) % n, n + (i + 1) % n, n + i]); F.push(list(n, i => n + i));
    return { G: solid(V, F, hue), at, U, V: V1, N, w, h, pt, hue, yaw };
  }
  const TABS = [tablet([-78, 30, -138], -0.1, 0.46, 158, 122, 'cyan', 3), tablet([112, 30, -96], 0.55, 0.32, 140, 104, 'rose', 8), tablet([-160, 30, 28], -1.0, 0.3, 132, 100, 'gold', 12), tablet([70, 34, 150], 2.7, 0.3, 120, 92, 'green', 17)];

  // ---- The drawings: a few lines each, as quick as a good sketch. Units: about 1 long, feet at y 0, facing +x. ph is how
  // far it has moved. The first line is the outline. ----
  const CURL = (x, y, r, from, to, n = 8) => list(n + 1, i => { const a = lerp(from, to, i / n); return [x + r * cos(a), y + r * sin(a)]; });
  const wheel = (x, y, r, a) => [CURL(x, y, r, a, a + tau, 12), [[x - r * 0.72 * cos(a), y - r * 0.72 * sin(a)], [x + r * 0.72 * cos(a), y + r * 0.72 * sin(a)]], [[x + r * 0.72 * sin(a), y - r * 0.72 * cos(a)], [x - r * 0.72 * sin(a), y + r * 0.72 * cos(a)]]];
  const bone = (x, y, a, l1, b, l2, foot = 0.05) => { const k = [x + l1 * sin(a), y - l1 * cos(a)], f = [k[0] + l2 * sin(a + b), k[1] - l2 * cos(a + b)]; return [[x, y], k, f, [f[0] + foot, f[1] - 0.008]]; };
  const ZOO = {
    whale(ph) { const s = y => 0.05 * sin(ph + y * 3), t = 0.1 * sin(ph - 1.6), Y = p => p.map(([x, y]) => [x, y + 0.32 + (x < -0.05 ? t * ((x + 0.05) / 0.55) ** 2 : 0) + 0.25 * s(x)]);
      return [Y([[-0.47, 0.03], [-0.3, 0.07], [-0.08, 0.18], [0.16, 0.25], [0.38, 0.2], [0.5, 0.06], [0.47, -0.07], [0.3, -0.16], [0.08, -0.17], [-0.14, -0.1], [-0.33, -0.03], [-0.47, 0], [-0.56, -0.1], [-0.66, -0.12], [-0.6, 0.02], [-0.68, 0.16], [-0.57, 0.13], [-0.47, 0.03]]), Y([[0.49, -0.02], [0.36, -0.03], [0.24, 0.0]]), Y(CURL(0.3, 0.06, 0.018, 0, tau, 6)), Y([[0.1, -0.12], [0.02, -0.27 + 0.5 * t], [-0.1, -0.3 + t], [-0.02, -0.14]]), ...[0, 1, 2].map(i => Y([[0.4 - i * 0.1, -0.07 - i * 0.02], [0.28 - i * 0.1, -0.115], [0.14 - i * 0.09, -0.12]])), ...sides.map(e => Y([[0.18, 0.27], [0.18 + e * 0.03, 0.38], [0.18 + e * 0.11, 0.4 + 0.02 * sin(ph * 2)], [0.18 + e * 0.13, 0.34]]))]; },
    bull(ph) { const b = 0.03 * sin(ph * 2), Y = p => p.map(([x, y]) => [x, y + b + 0.05 * x * cos(ph)]), g = (o, f) => 0.75 * sin(ph + o) * f;
      return [Y([[-0.44, 0.5], [-0.2, 0.52], [0.02, 0.56], [0.16, 0.66], [0.3, 0.6], [0.38, 0.52], [0.5, 0.38], [0.53, 0.29], [0.46, 0.25], [0.36, 0.31], [0.27, 0.24], [0.1, 0.22], [-0.14, 0.27], [-0.34, 0.25], [-0.46, 0.35], [-0.44, 0.5]]), Y([[0.33, 0.55], [0.44, 0.58], [0.53, 0.66], [0.52, 0.76]]), Y([[0.39, 0.49], [0.52, 0.51], [0.62, 0.59], [0.62, 0.69]]), Y(CURL(0.41, 0.43, 0.014, 0, tau, 6)), Y([[0.16, 0.64], [0.22, 0.5], [0.2, 0.38], [0.27, 0.3]]), Y(bone(0.2, 0.28, g(0, 0.9), 0.15, -0.5 - 0.5 * cos(ph), 0.15)), Y(bone(0.1, 0.27, g(0.6, 0.9), 0.15, -0.5 - 0.5 * cos(ph + 0.6), 0.15)), Y(bone(-0.36, 0.32, g(3.4, 0.8), 0.17, -0.55 + 0.4 * cos(ph + 3.4), 0.17)), Y(bone(-0.28, 0.3, g(4, 0.8), 0.16, -0.55 + 0.4 * cos(ph + 4), 0.17)), Y([[-0.44, 0.49], [-0.56, 0.55 + b], [-0.66, 0.5 + 2 * b], [-0.72, 0.56 + 3 * b]])]; },
    bird(ph) { const f = sin(ph), w = (e, k) => [[0.1, 0.42], [0.02 - 0.05 * k, 0.42 + 0.26 * f * k + 0.1], [-0.1 - 0.08 * k, 0.42 + 0.5 * f * k + 0.1], [-0.28, 0.42 + 0.56 * f * k], [-0.22, 0.42 + 0.34 * f * k], [-0.2, 0.42 + 0.2 * f * k], [-0.14, 0.4]];
      return [[[0.5, 0.4], [0.4, 0.46], [0.3, 0.47], [0.12, 0.43], [-0.2, 0.4], [-0.5, 0.44], [-0.44, 0.38], [-0.52, 0.32], [-0.2, 0.33], [0.08, 0.31], [0.28, 0.36], [0.4, 0.4], [0.5, 0.4]], w(1, 1), w(-1, 0.72).map(([x, y]) => [x + 0.1, y + 0.02]), CURL(0.35, 0.425, 0.012, 0, tau, 6)]; },
    dragon(ph) { const b = i => [0.62 - i * 0.16, 0.4 + 0.11 * sin(ph - i * 0.85)], up = list(15, i => { const [x, y] = b(i); return [x, y + 0.055 * (1 - i / 15) + 0.01]; }), lo = list(15, i => { const [x, y] = b(14 - i); return [x, y - 0.055 * (1 - (14 - i) / 15)]; }), h = b(0);
      const H = p => p.map(([x, y]) => [x + h[0], y + h[1]]); return [[...H([[0.3, -0.01], [0.24, 0.07], [0.1, 0.1]]), ...up, ...lo, ...H([[0.06, -0.08], [0.16, -0.05], [0.28, -0.06]])], H([[0.28, 0.02], [0.18, 0.0], [0.1, 0.01]]), H([[0.1, 0.1], [0.02, 0.2], [-0.1, 0.24]]), H([[0.13, 0.095], [0.07, 0.22], [-0.02, 0.29]]), H(CURL(0.15, 0.05, 0.014, 0, tau, 6)), H([[0.27, 0.05], [0.36, 0.13], [0.3, 0.22], [0.2, 0.2 + 0.03 * sin(ph)]]), ...list(6, i => { const [x, y] = b(1 + i * 2); return [[x + 0.05, y + 0.06], [x - 0.02, y + 0.14], [x - 0.06, y + 0.05]]; })]; },
    train(ph) { const k = -ph * 1.4, b = 0.006 * sin(ph * 3); return [[[0.5, 0.14], [0.5, 0.36], [0.44, 0.38], [0.3, 0.38], [0.29, 0.52], [0.24, 0.55], [0.2, 0.52], [0.19, 0.38], [0.04, 0.38], [0.04, 0.58], [0.08, 0.61], [-0.3, 0.61], [-0.26, 0.58], [-0.26, 0.14], [0.5, 0.14]], [[0.5, 0.14], [0.62, 0.05], [0.44, 0.05]], [[0.0, 0.4], [0.0, 0.54], [-0.2, 0.54], [-0.2, 0.4], [0.0, 0.4]], ...wheel(-0.14, 0.1, 0.1, k), ...wheel(0.14, 0.08, 0.075, k * 1.3), ...wheel(0.34, 0.08, 0.075, k * 1.3 + 1), ...list(2, i => [[-0.3, 0.2], [-0.36 - i * 0.56, 0.2]]), ...list(2, i => { const x = -0.38 - i * 0.56; return [[x, 0.14], [x, 0.44 + b], [x - 0.48, 0.44 - b], [x - 0.48, 0.14], [x, 0.14]]; }), ...list(4, i => CURL(-0.48 - i * 0.28, 0.08, 0.07, k, k + tau, 9)), ...list(3, i => { const u = frac(ph * 0.12 + i / 3); return CURL(0.24 - 0.8 * u, 0.62 + 0.26 * u, (0.04 + 0.08 * u) * (1 - u ** 5), 0, 5.2, 8); })]; },
    truck(ph) { const k = -ph * 1.6, b = 0.012 * sin(ph * 2.3); return [[[0.5, 0.14], [0.5, 0.3 + b], [0.38, 0.33 + b], [0.28, 0.54 + b], [0.02, 0.54 + b], [0.02, 0.34 + b], [-0.5, 0.34 + b], [-0.5, 0.14], [0.5, 0.14]], [[0.35, 0.34 + b], [0.25, 0.49 + b], [0.1, 0.49 + b], [0.1, 0.34 + b], [0.35, 0.34 + b]], [[-0.5, 0.38 + b], [-0.06, 0.5 + b], [0.2, 0.62 + b], [0.62, 0.8 + 2 * b]], [[-0.44, 0.34 + b], [-0.06, 0.45 + b], [0.24, 0.57 + b], [0.64, 0.74 + 2 * b]], ...wheel(-0.3, 0.1, 0.1, k), ...wheel(0.3, 0.1, 0.1, k + 0.6)]; },
    plane(ph) { const a = ph * 2.2; return [[[0.44, 0.38], [0.36, 0.47], [0.18, 0.5], [-0.2, 0.45], [-0.42, 0.44], [-0.52, 0.6], [-0.6, 0.58], [-0.56, 0.38], [-0.2, 0.34], [0.16, 0.3], [0.36, 0.31], [0.44, 0.38]], [[0.14, 0.34], [-0.1, 0.14], [-0.24, 0.14], [-0.1, 0.35]], [[0.1, 0.49], [0.02, 0.62], [-0.06, 0.62], [-0.06, 0.48]], [[0.24, 0.49], [0.2, 0.57], [0.1, 0.57], [0.08, 0.49]], [[0.47, 0.38 + 0.2 * sin(a)], [0.475, 0.38 - 0.2 * sin(a)]], [[0.47, 0.38 + 0.2 * cos(a)], [0.475, 0.38 - 0.2 * cos(a)]], CURL(0.45, 0.38, 0.03, 0, tau, 6)]; },
    horse(ph) { const b = 0.035 * sin(ph * 2 + 1), Y = p => p.map(([x, y]) => [x, y + b + 0.06 * x * cos(ph)]), g = (o, f) => 0.85 * sin(ph + o) * f; return [Y([[-0.36, 0.52], [-0.1, 0.5], [0.12, 0.54], [0.26, 0.7], [0.32, 0.82], [0.35, 0.9], [0.39, 0.82], [0.5, 0.7], [0.55, 0.62], [0.49, 0.58], [0.38, 0.66], [0.33, 0.56], [0.27, 0.4], [0.1, 0.34], [-0.16, 0.38], [-0.32, 0.34], [-0.42, 0.42], [-0.36, 0.52]]), Y([[0.34, 0.86], [0.24, 0.8], [0.16, 0.72], [0.04, 0.66 + b], [0.1, 0.56]]), Y([[0.28, 0.82], [0.16, 0.82 + b], [0.06, 0.76]]), Y(CURL(0.41, 0.755, 0.011, 0, tau, 6)), Y(bone(0.2, 0.4, g(0, 1), 0.2, -0.6 - 0.6 * cos(ph), 0.2, 0.04)), Y(bone(0.14, 0.38, g(0.7, 1), 0.2, -0.6 - 0.6 * cos(ph + 0.7), 0.2, 0.04)), Y(bone(-0.32, 0.42, g(3.3, 0.9), 0.22, -0.6 + 0.45 * cos(ph + 3.3), 0.21, 0.04)), Y(bone(-0.25, 0.4, g(4, 0.9), 0.21, -0.6 + 0.45 * cos(ph + 4), 0.21, 0.04)), Y([[-0.37, 0.51], [-0.5, 0.58 + b], [-0.62, 0.52 + 2 * b], [-0.7, 0.4 + 2 * b]]), Y([[-0.38, 0.49], [-0.52, 0.51 + b], [-0.6, 0.42 + 2 * b]])]; }
  };
  // A line through its points, k steps each.
  function bendy(L, k) { const n = L.length; if (n < 3) return L; const o = [], shut = hypot(L[0][0] - L[n - 1][0], L[0][1] - L[n - 1][1]) < 1e-6, at = i => shut ? L[(i + n - 1) % (n - 1)] : L[clamp(i, 0, n - 1)]; for (let i = 0; i < n - 1; i++) { const a = at(i - 1), b = L[i], c = L[i + 1], d = at(i + 2); for (let j = 0; j < k; j++) { const t = j / k, t2 = t * t, t3 = t2 * t; o.push([0.5 * (2 * b[0] + (c[0] - a[0]) * t + (2 * a[0] - 5 * b[0] + 4 * c[0] - d[0]) * t2 + (3 * b[0] - a[0] - 3 * c[0] + d[0]) * t3), 0.5 * (2 * b[1] + (c[1] - a[1]) * t + (2 * a[1] - 5 * b[1] + 4 * c[1] - d[1]) * t2 + (3 * b[1] - a[1] - 3 * c[1] + d[1]) * t3)]); } } o.push(L[n - 1]); return o; }
  const lens1 = S => { let s = 0; const o = [0]; for (const L of S) { for (let i = 1; i < L.length; i++) s += hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]); o.push(s); } return o; };
  // The part of the lines drawn so far, u from 0 to 1. Gives the lines and the point of the pen.
  function upTo(S, u) { if (u >= 1) return { S, pen: null, on: false }; const Z = lens1(S), all = Z[S.length], t = u * all, o = []; for (let k = 0; k < S.length; k++) { if (Z[k + 1] <= t) { o.push(S[k]); continue; } const L = S[k]; let s = Z[k], q = [L[0]]; for (let i = 1; i < L.length; i++) { const d = hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]); if (s + d >= t) { const p = mid([...L[i - 1], 0], [...L[i], 0], d ? (t - s) / d : 0); q.push([p[0], p[1]]); return { S: [...o, q], pen: [p[0], p[1]], on: true, line: k }; } s += d; q.push(L[i]); } o.push(q); } return { S: o, pen: null }; }
  // A hand in a hurry: lines gone over twice and a little off.
  const rough = (S, r, seed) => r <= 0 ? S : S.flatMap((L, k) => (r < 0.03 ? [0] : [0, 1]).map(e => L.map(([x, y], i) => [x + r * (nz(i * 0.45 + k * 7 + e * 31, seed) - 0.5) + e * r * 0.3, y + r * (nz(i * 0.45 + 50 + k * 5 + e * 17, seed + 3) - 0.5)])));

  // ---- One drawing as light on the wall. d: { kind, ph, a (angle of its middle), h (height of its feet), size, dir (1 or -1),
  // hue, on (strength), u (how much is drawn), rough, seed }. ----
  const sketch = (d, k = LITE ? 3 : 4) => { const S = ZOO[d.kind](d.ph).map(L => bendy(L, L.length > 12 ? max(2, k - 1) : k)); return rough(S, d.rough || 0, d.seed || 1); };
  const under = h => h < 400 ? h : 400 + 110 * (1 - exp(-(h - 400) / 110));
  const onWall = (d, x, y) => wallAt(d.a + d.dir * x * d.size / HR, under(d.h + y * d.size));
  function castLines(c, P, d, { mirror = false, k = 1, fine = true } = {}) {
    if (d.far && (mirror || !fine)) return;
    const on = d.on * k * (d.far ? 0.5 : 1); if (on <= 0.01) return; const H = HUE[d.hue], mw = P.view(onWall(d, 0, 0.4)), rad = d.size * (d.kind === 'train' ? 1.5 : 0.85); if (mw[2] < -200 || mirror && LITE && d.size < 380) return;
    if (mw[2] > rad + 40 && (abs(mw[0]) - rad) * P.f / (mw[2] + rad) > seen.x1) return;
    // The second painting of a frame uses the first one's points.
    let m = mirror ? null : d.seenAt; if (!m) {
      const S = d.lines ||= upTo(sketch(d), d.u ?? 1).S, path = []; let z = 0, n = 0; for (const L of S) { let run = []; for (const [x, y] of L) { const p = onWall(d, x, y); if (mirror) { p[1] = -p[1]; p[0] += 3 * sin(p[1] * 0.09 + d.ph); } const q = P.proj(p); if (q) { run.push(q); z += q[2]; n++; } else { if (run.length > 1) path.push(run); run = []; } } if (run.length > 1) path.push(run); }
      let l = 1e9, r = -1e9; for (const q of path) for (const p of q) { l = min(l, p[0]); r = max(r, p[0]); } m = { path, z, n, l, r }; if (!mirror) d.seenAt = m; }
    const { path, z, n, l, r } = m; if (!n || l > seen.x1 + 60 || r < seen.x0 - 60) return; const w = (d.far ? 260 : d.size) * 0.0135 * P.f / (z / n);
    lay(c, () => { c.lineCap = c.lineJoin = 'round';
      if (d.solid && fine && path[0]?.length > 3) { c.save(); c.globalCompositeOperation = 'source-over'; poly(c, path[0], rgba(d.solid > 0.7 ? '#0b0a18' : H.s[0], d.solid * on)); c.restore(); }
      if (fine && (d.u ?? 1) > 0.5 && path[0]?.length > 3) { poly(c, path[0], rgba(H.s[1], 0.15 * on * go(d.u ?? 1, 0.5, 1))); }
      c.beginPath(); for (const q of path) trace(c, q);
      for (const [g, a, col] of mirror ? (LITE ? [[2.6, 0.24, H.s[1]]] : [[5, 0.1, H.s[1]], [1.6, 0.25, H.s[2]]]) : !fine ? [[2, 0.5, H.s[1]], [0.8, 1, H.s[2]]] : d.far ? [[4, 0.14, H.s[1]], [1.1, 0.75, H.s[1]]] : d.crowd ? [[5, 0.12, H.s[1]], [1.7, 0.5, H.s[1]], [0.85, 0.85, H.s[2]]] : [[9, 0.08, H.s[1]], [4, 0.2, H.s[1]], [1.7, 0.6, H.s[2]], [0.75, 0.95, H.s[3]]]) { c.lineWidth = max(0.7, w * g); c.strokeStyle = rgba(col, a * on); c.stroke(); } });
  }
  // The same lines as they were cut into the tablet, s the size there, [u0, v0] the middle of the drawing.
  const onTab = (B, d, x, y, lift = 0.4) => add(add(add(B.at, B.U, d.dir * x * B.w * 0.62), B.V, (y - 0.42) * B.w * 0.62), B.N, lift);
  function cutLines(c, P, B, d, k = 1) {
    const S = upTo(sketch(d), d.u ?? 1).S, H = HUE[B.hue]; c.save(); c.lineCap = c.lineJoin = 'round'; c.beginPath(); let z = 0, n = 0; for (const L of S) { let run = []; for (const [x, y] of L) { const q = P.proj(onTab(B, d, x, y)); if (!q) { trace(c, run); run = []; continue; } z += q[2]; n++; run.push(q); } trace(c, run); } const w = n ? 0.85 * P.f / (z / n) : 1;
    c.strokeStyle = rgba(H.s[0], 0.5 * k); c.lineWidth = max(1, w * 2.6); c.stroke(); c.globalCompositeOperation = 'lighter'; const on = d.lit ?? d.on; for (const [g, a, col] of [[7, 0.14, H.s[2]], [2.8, 0.45, H.s[2]], [1.15, 1, '#ffffff']]) { c.lineWidth = max(0.8, w * g); c.strokeStyle = rgba(col, a * k * (0.15 + 0.85 * on)); c.stroke(); } c.restore();
  }
  // Light on its way: a thin veil from the scratches to the drawing.
  function veilOf(c, P, B, d, a) {
    if (a <= 0.01) return; const Q = [[-0.5, 0.05], [-0.25, 0.6], [0.2, 0.65], [0.5, 0.4], [0.35, 0.02]], A = Q.map(([x, y]) => P.proj(onTab(B, d, x, y))), W = Q.map(([x, y]) => P.proj(onWall(d, x, y))); if (A.some(p => !p) || W.some(p => !p)) return;
    const m = s => [s.reduce((q, p) => q + p[0], 0) / s.length, s.reduce((q, p) => q + p[1], 0) / s.length], p = m(A), q = m(W), g = c.createLinearGradient(p[0], p[1], q[0], q[1]), col = HUE[d.hue].s[2]; g.addColorStop(0, rgba(col, 0)); g.addColorStop(0.12, rgba(col, 0.085 * a)); g.addColorStop(0.5, rgba(col, 0.05 * a)); g.addColorStop(1, rgba(col, 0));
    lay(c, () => { for (let i = 0; i < Q.length; i++) { const j = (i + 1) % Q.length; poly(c, [A[i], W[i], W[j], A[j]], g); } });
  }

  ZOO.whale0 = ph => ZOO.whale(ph).slice(0, 3); // what an angry skid leaves
  ZOO.loco = ph => [...ZOO.train(ph).slice(0, 3), ...ZOO.train(ph).slice(3, 12), CURL(0.1, 0.72, 0.06, 0, 5.2, 8), CURL(-0.1, 0.8, 0.09, 0, 5.2, 8)];
  // ---- The dark: a thick oil. k(a): how far it has come down the wall at angle a (0 the crack, 1 the floor). ----
  const turnTo = (a, b) => { let d = (a - b) % tau; if (d > PI) d -= tau; if (d < -PI) d += tau; return d; };
  // o: { base (all round), side (angle of the flood), wide (half its width), T }
  const oilK = (o, a) => { const w = o.wide > 0 ? rise(o.wide - abs(turnTo(a, o.side)) + 0.1 * sin(a * 7 + o.T * 0.5) + 0.06 * sin(a * 13 - o.T * 0.8), -0.1, 0.34) : 0; return max(o.base, lerp(o.base, 1.06, w)); };
  const oilTop = (o, a) => { const k = oilK(o, a), f = k * (1.06 - k) * 4; return TOP * (1.01 - k) - max(0, f) * (46 * max(0, sin(a * 9 + 1.3 * sin(a * 4))) ** 2 + 34 * nz(a * 5 + 9, o.T * 0.16)); };
  const OILM = mat('#0b0914', { spec: 1.5, gloss: 46, metal: 0.55, rim: 0.9, wrap: 0.1 });
  function oilWall(c, P, o, X, Y) {
    if (o.base <= 0.01 && !(o.wide > 0)) return; const n = LITE ? 70 : 120, run = []; for (let i = 0; i <= n; i++) { const a = P.yaw + (i / n - 0.5) * tau * 0.98; const h = oilTop(o, a); run.push({ a, h }); }
    const pt = (a, h, out = 10) => { const p = wallAt(a, clamp(h, -14, TOP - 2)), r = hypot(p[0], p[2]) || 1; return P.proj([p[0] * (1 - out / r), p[1], p[2] * (1 - out / r)]); };
    // pieces of the curtain between neighbours, in one path, so nothing breaks where the wall turns behind the camera
    const quad = (d0, d1) => { c.beginPath(); for (let i = 0; i < n; i++) { const A = run[i], B = run[i + 1]; if (A.h > TOP - 4 && B.h > TOP - 4) continue; const steps = 5; for (let j = 0; j < steps; j++) { const H = (R, u) => lerp(R.h + d0, d1 === null ? TOP : min(TOP, R.h + d1), u), q = [pt(A.a, H(A, j / steps)), pt(B.a, H(B, j / steps)), pt(B.a, H(B, (j + 1) / steps)), pt(A.a, H(A, (j + 1) / steps))]; if (q.some(p => !p)) continue; let r = -1e9, l = 1e9, s = 0; for (let m = 0; m < 4; m++) { const a = q[m], b = q[(m + 1) % 4]; l = min(l, a[0]); r = max(r, a[0]); s += a[0] * b[1] - b[0] * a[1]; } if (r < seen.x0 || l > seen.x1) continue; const g = (q[1][0] - q[0][0]) > 0 ? 0.8 : -0.8, t4 = trim([[q[0][0] - g, q[0][1] + 0.8], [q[1][0] + g, q[1][1] + 0.8], [q[2][0] + g, q[2][1] - 0.8], [q[3][0] - g, q[3][1] - 0.8]]); if (t4.length < 3) continue; t4.forEach((p, m) => m ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); } } };
    quad(0, null); const g = c.createLinearGradient(0, -Y, 0, Y); g.addColorStop(0, '#05040a'); g.addColorStop(0.5, '#0b0914'); g.addColorStop(1, '#171227'); c.fillStyle = g; c.fill();
    // Its skin: slow folds that run down, and a heavy lip that catches the light of whatever is still lit.
    const along = (off, w, col, al, dash) => { c.beginPath(); let run1 = [], z = 0, m = 0; for (const R of run) { const h = R.h + off(R.a); const q = R.h < TOP - 6 && R.h > -12 && h < TOP - 8 ? pt(R.a, h, 15) : null; if (!q) { trace(c, run1); run1 = []; continue; } if (abs(q[0]) < seen.x1 + 100) { z += q[2]; m++; } run1.push(q); } trace(c, run1); if (!m) return; c.lineWidth = max(1, w * P.f / (z / m)); c.strokeStyle = rgba(col, al); c.stroke(); };
    c.save(); c.lineCap = c.lineJoin = 'round'; along(() => -4, 15, '#020206', 0.5); along(() => 12, 42, '#07060d', 1); along(() => 19, 25, '#2c2547', 0.95); along(() => 25, 10, '#6d61a8', 0.8); along(() => 29, 3.2, '#d5ccff', 0.85);
    for (let i = 0; i < 4; i++) { const u = frac(i / 4 - o.T * 0.05); along(a => 50 + 210 * u + 16 * sin(a * 8 + i * 2), 9, '#3a3160', 0.5 * sin(PI * u)); along(a => 54 + 210 * u + 16 * sin(a * 8 + i * 2), 2.4, '#8f84c8', 0.4 * sin(PI * u)); } 
    for (let i = 0; i < n; i += LITE ? 2 : 3) { const A = run[i]; if (A.h > TOP - 40 || A.h < -8) continue; const a = A.a + 0.03 * sin(i * 5.1), L = 70 + 170 * nz(a * 6 + 3, o.T * 0.12 + i), q = []; for (let j = 0; j <= 5; j++) { const p = pt(a + 0.012 * sin(j + i), A.h + 12 + L * j / 5, 14); if (p) q.push(p); } if (q.length < 6 || abs(q[0][0]) > seen.x1 + 40) continue; const m = P.f / q[0][2], g1 = (col, al) => { const g = c.createLinearGradient(q[0][0], q[0][1], q[5][0], q[5][1]); g.addColorStop(0, rgba(col, al)); g.addColorStop(1, rgba(col, 0)); return g; }; c.beginPath(); trace(c, q); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = g1('#3d3366', 0.85); c.lineWidth = max(1.5, 13 * m); c.stroke(); c.strokeStyle = g1('#9d92dd', 0.55); c.lineWidth = max(0.8, 2.6 * m); c.stroke(); }
    c.restore();
  }
  // On the floor: a slow mound that pours in from the wall. r(a): where its front is; H its height behind the front.
  function oilFloor(out, c, P, o, B) {
    if (!o.r) return; const nu = LITE ? 34 : 64, prof = [[0, 0], [-5, 0.16], [-7, 0.42], [-2, 0.72], [10, 0.92], [34, 1], [90, 0.96]], wob = a => 1 + 0.16 * sin(a * 5 + o.T * 0.45) + 0.1 * sin(a * 11 - o.T * 0.6);
    const M = surface((u, v) => { const a = P.yaw + (u - 0.5) * tau, rf = o.r(a) * (1 + 0.05 * sin(a * 7 + o.T * 0.3)), t = v * (prof.length - 1), i = min(prof.length - 2, floor(t)), q = mid([...prof[i], 0], [...prof[i + 1], 0], t - i), H = o.H * wob(a), C = o.c || [0, 0], e = C[0] * sin(a) + C[1] * cos(a), R0 = -e + sqrt(max(0, e * e - C[0] * C[0] - C[1] * C[1] + 415 * 415)), r = v >= 1 ? max(rf + 20, R0) : min(R0, rf + q[0] * (0.5 + o.H / 60)); return [C[0] + r * sin(a), rf >= R0 - 6 ? -3 : q[1] * H * min(1, (R0 - rf) / 60) * (o.lift ? o.lift(a) : 1), C[1] + r * cos(a)]; }, nu, prof.length - 1, OILM);
    const I = faces(c, P, M, { at: [0, 0, 0] }, B); for (const f of I) out.push({ d: f.d, draw: () => f.draw(c) });
  }

  // ---- The great hall as a scene. s: { lit(angle) crystals awake 0 to 1, key, drawings, pebble, tabs (how awake each tablet
  // is), cuts (what is scratched where), oil (the dark), shaft (the white light from the crack), veils, extra(out, B) }. ----
  const PLACED = { at: [0, 29, 0] };
  const stood = (N, F, lean = null) => { const Z = norm(sub(F.map(x => -x), N.map(x => x * -dot(F, N)))), X = cross(N, Z), R = axes(X, N, Z); return lean ? mul(lean, R) : R; };
  function hallScene(c, P, T, X, Y, s) {
    const lit = s.lit, key = s.key, D = (s.drawings || []).filter(d => d.on > 0.01), L = []; for (const h of HLAMPS) { const k = lit(h.ang); if (k > 0.01) L.push({ at: h.at, col: h.col, power: 1.25 * k, reach: 125 }); }
    const dl = D.filter(d => d.size >= 300 && d.kind !== 'bird').map(d => { const p = onWall(d, 0, 0.4), r = hypot(p[0], p[2]) || 1; return { at: [p[0] * (1 - 70 / r), p[1], p[2] * (1 - 70 / r)], col: HUE[d.hue].s[2], power: 0.8 * d.on * min(1, (d.u ?? 1) * 1.3) * min(1, d.size / 300), reach: 130, d }; });
    const floorL = [...L.map(l => ({ ...l })), ...dl]; L.push(...dl); if (key) L.push({ at: gemC(key), col: '#f4f0ff', power: 0.5 * (key.lit ?? 0), reach: 80 }); for (const q of s.lamps || []) L.push(q);
    const tot = HLAMPS.reduce((q, h) => q + lit(h.ang), 0) / HLAMPS.length, room = { ...ROOM, amb: lerp(0.045, 0.11, tot) + (s.amb || 0) }, B = beams(lamps({ ...room, points: L }), P.pos); lastB = B; SHEEN = { at: key ? gemC(key) : [0, 300, 0], col: [170, 180, 255], amb: 0.05 + 0.2 * tot + (s.amb || 0) };
    c.fillStyle = '#05040b'; c.fillRect(-X - 120, -Y - 120, 2 * X + 240, 2 * Y + 240);
    { const I = []; for (const M of WALL()) I.push(...faces(c, P, M, { at: [0, 0, 0] }, B)); paint(I); }
    floorDraw(c, P, floorL); paint(faces(c, P, RUBBLE(), { at: [0, 0, 0] }, B)); for (const d of D) if (d.size > 120) castLines(c, P, d, { mirror: true });
    if (s.crack !== 0) crackUp(c, P, s.crack ?? 1); s.wall?.(c, P, B);
    for (const d of D) if (!d.top) castLines(c, P, d, {}); s.over?.(c, P, B); for (const d of D) if (d.top) castLines(c, P, d, {});
    const out = [], far = [], nearG = []; for (const G of HALL()) { const k = s.dark ? s.dark(G) : 0, o = { lit: lit(G.ang) * (0.8 + 0.2 * G.F[0].k), oil: k }; G.rad ??= hypot(G.foot[0], G.foot[2]); glass(G.rad > 190 ? far : nearG, c, P, G, o); }
    paint(far); for (const d of D) castLines(c, P, d, { k: 0.6, fine: false });
    out.push(...nearG); { const I = faces(c, P, plinth(), { at: [0, 0, 0] }, B); out.push({ d: away(P, [0, 14, 0]), draw: () => paint(I) }); }
    TABS.forEach((t, i) => { const k = s.tabs?.[i] ?? 0, o = s.tabOil?.[i] ?? 0; tabDraw(out, c, P, t, k, o, B, s.cuts?.[i]); });
    if (key) { keyDraw(out, c, P, key, B); }
    if (s.shaft > 0 && key) { const g = gemC(key); out.push({ d: away(P, g) + 30, draw: () => lay(c, () => ray(c, P, [6, TOP, -4], g, 4.5, 2.6, '#c9d8ff', 0.6 * s.shaft, { ca: 0.6 })) }); }
    for (const q of s.rays || []) out.push({ d: q.tab !== undefined ? away(P, TABS[q.tab].at) + 5.8 : q.over && s.pebble ? away(P, s.pebble.at) - 9 : away(P, mid(q.a, q.b, 0.5)) - 8, draw: () => lay(c, () => ray(c, P, q.a, q.b, q.w0 ?? 2.4, q.w1 ?? 2.4, q.col, q.on)) });
    if (s.pebble) pebble(out, c, P, s.pebble, B); s.extra?.(out, B); paint(out);
    for (const v of s.veils || []) veilOf(c, P, TABS[v.tab], v.d, v.a); if (s.chips) chips(c, P, T, s.chips); s.after?.(c, P, B);
  }
  // A tablet stands on a stump of rock; its scratches lie on it.
  function tabDraw(out, c, P, t, k, oil, B, cuts) {
    const foot = [t.at[0] - t.N[0] * 20, 0, t.at[2] - t.N[2] * 20], I = faces(c, P, stump(), { at: foot, turn: [0, t.yaw, 0], scale: t.w / 140 }, B), d = away(P, t.at); out.push({ d: d + 40, draw: () => paint(I) });
    out.push({ d: d + 6, draw: () => { glassDraw(c, P, t.G, { lit: 0.34 * k, oil, halo: 0.45 }); for (const q of cuts || []) cutLines(c, P, t, q.d, q.k ?? 1); } });
  }
  const stump = lazy(() => facet(move(lathe0([[46, -4], [40, 6], [44, 14], [36, 24], [0.1, 25]], less(9, 7), mat('#534b6a', { spec: 0.2, gloss: 12, wrap: 0.3, rim: 0.2 })), {})));
  function crackUp(c, P, a) { const q = list(14, i => { const t = i / 14 * tau, r = i % 2 ? 9 : 17; return [r * 2.1 * cos(t) + 4, TOP - 4, r * 0.8 * sin(t) - 4]; }); flat(c, P, q, rgba('#cfdcff', a)); lay(c, () => spot(c, P, [4, TOP - 10, -4], 90, '#9db4ff', 0.5 * a)); }
  // Chips and dust of crystal that fly from the scratch: big, slow to fade. g: [{ at, N, t0, hue, n, seed }], t0 when each left.
  function chips(c, P, T, g) {
    lay(c, () => { for (const q of g) { const t = T - q.t0; if (t < 0 || t > 1.5) continue; const n = some(q.n || 3, 0.7); for (let i = 0; i < n; i++) { const r = k => noise(q.seed * 7.7 + i * 3.1 + k), v = add(q.N.map(x => x * (34 + 46 * r(1))), [60 * (r(2) - 0.5), 18 * r(3), 60 * (r(4) - 0.5)]), p = add(add(q.at, v, t), [0, -1, 0], 62 * t * t), z = P.proj(p); if (!z || z[2] < 12) continue; const k = P.f / z[2], w = min(26, k * (0.7 + 1.1 * r(5))) * (1 - 0.5 * t), a = (1 - t / 1.5) * 0.95, an = r(6) * 6 + t * 5 * (r(7) - 0.5); const H = HUE[q.hue].s; glow(c, z[0], z[1], w * 3.4, H[1], 0.5 * a); poly(c, [0, 1, 2, 3].map(j => { const b = an + j * PI / 2, l = j % 2 ? w * 0.55 : w * 1.15; return [z[0] + l * cos(b), z[1] + l * sin(b)]; }), rgba(j0(r(8)) ? H[3] : H[2], a)); } } });
  }
  const j0 = x => x > 0.45;

  // ---- The pen: a drawing made by the pebble in time. Each line takes time by its length; between lines it hops. ----
  function penOf(kind, dir, tab, ph = 0.6, rough1 = 0) {
    const d = { kind, dir, ph, hue: TABS[tab].hue, size: 1, rough: rough1 }, get = lazy(() => { const S = sketch({ ...d, rough: 0 }), Z = lens1(S), all = Z[S.length], hop = 0.05 * all, spans = []; let s = 0; S.forEach((L, i) => { const l = Z[i + 1] - Z[i]; spans.push([s, s + l, Z[i], L]); s += l + hop * (i < S.length - 1 ? 1 : 0); }); return { S, all, spans, tot: s }; });
    // u from 0 to 1 over its time: how much is drawn, where the pen is, how high it hops
    return u => { const { all, spans, tot } = get(), t = unit(u) * tot, B = TABS[tab]; for (let i = 0; i < spans.length; i++) { const [a, b, z, L] = spans[i]; if (t <= b + 1e-9) { if (t >= a) { const q = upTo([L], (t - a) / (b - a || 1)), p = q.pen || L[L.length - 1]; return { u: (z + t - a) / all, p, hop: 0, at: onTab(B, d, p[0], p[1], 0) }; } const e = spans[i - 1], A = e[3][e[3].length - 1], C = L[0], k = (t - e[1]) / (a - e[1]), p = [lerp(A[0], C[0], k), lerp(A[1], C[1], k)]; return { u: z / all, p, hop: sin(PI * k), at: onTab(B, d, p[0], p[1], 0) }; } } const L = spans[spans.length - 1][3], p = L[L.length - 1]; return { u: 1, p, hop: 0, at: onTab(B, d, p[0], p[1], 0) }; };
  }
  // The pebble as it skates on tablet B: on its hard corner, leaning into the line. face: which way it looks.
  function skate(pen, u, du, tab, T, o = {}) {
    const B = TABS[tab], a = pen(u), b = pen(max(0, u - du)), v = sub(a.at, b.at), sp = hypot(...v), dir = sp > 0.01 ? v.map(x => x / sp) : [0, 0, 0], ax = cross(B.N, dir), lean = hypot(...ax) > 0.01 ? about(norm(ax), -0.42 * min(1, sp / 2.5)) : null, F = o.face || norm([0.35 * sin(T * 1.7) + dir[0] * 0.5, 0, -1]), R0 = stood(B.N, F), sway = about(B.N, 0.5 * sin(T * 3.1)), R = mul(lean ? mul(lean, sway) : sway, R0);
    return { at: add(a.at, B.N, PR * 0.93 + 7 * a.hop), R, open: o.open ?? 1, lid: o.lid ?? 0.25, look: o.look, a, moving: sp > 0.05 };
  }
  // ---- The ride: four halls behind the great one, in one line from far off to the great hall's back wall. ----
  const TZ = [-4150, -3150, -2250, -1300, -430], HALLR = [[200, 1.25, 1], [165, 0.95, 0.9], [290, 1.1, 1.15], [170, 1.2, 0.75]], CY = 70;
  const hallOf = z => { for (let i = 0; i < 4; i++) if (z < TZ[i + 1]) return i; return 3; };
  const tubeR = z => { const i = hallOf(z), u = clamp((z - TZ[i]) / (TZ[i + 1] - TZ[i]), 0, 1); return 50 + (HALLR[i][0] - 50) * sin(PI * u) ** 0.55; };
  const tubeP = (f, z) => { const i = hallOf(z), u = clamp((z - TZ[i]) / (TZ[i + 1] - TZ[i]), 0, 1), e = sin(PI * u) ** 0.5, r = tubeR(z) * (1 + 0.1 * sin(f * 3 + z / 90) + 0.09 * sin(f * 5 - z / 61)), s = sin(f), ky = lerp(1, s > 0 ? HALLR[i][1] : HALLR[i][2], e); return [r * cos(f), CY + r * s * ky, z]; };
  const TUBE = lazy(() => { const st = LITE ? 92 : 62, n = LITE ? 13 : 20, rows = ceil((TZ[4] - TZ[0]) / st), g = list(rows + 1, j => list(n, i => { const z = min(TZ[4], TZ[0] + j * st), k = j === rows ? 0 : 1, f = (i + 0.35 * k * (noise(i * 3.3 + j * 7.1) - 0.5)) / n * tau, p = tubeP(f, z); const m = 1 + k * 0.1 * (noise(i * 9 + j * 5) - 0.5); return [p[0] * m, CY + (p[1] - CY) * m, z + k * st * 0.3 * (noise(i + j * 13) - 0.5)]; })), out = [];
    for (let s = 0; s < rows; s += 4) { const V = [], F = []; for (let j = s; j <= min(rows, s + 4); j++) V.push(...g[j]); for (let j = 0; j < min(4, rows - s); j++) for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + (i + 1) % n, d = a + n, e = b + n, m = ROCK[floor(noise(i * 5 + (j + s) * 9) * 3)]; F.push({ v: [a, b, e], m }, { v: [a, e, d], m }); } const M = facet({ V, F }); for (const f of M.F) { const p = V[f.v[0]]; if (f.n[0] * p[0] + f.n[1] * (p[1] - CY) > 0) { f.n = f.n.map(x => -x); f.v = [...f.v].reverse(); } } out.push({ M, z: TZ[0] + (s + 2) * st }); } return out; });
  // Where the ray strikes: [x, y from the middle, z, colour]. The last stop is the pebble.
  const SOUTH = [-28, 12, -250], HITS = [[128, -10, -3720, 'cyan'], [-112, 42, -3400, 'green'], [134, -50, -2850, 'gold'], [-112, 62, -2620, 'rose'], [88, -34, -2420, 'gold'], [-200, 86, -1850, 'rose'], [126, -60, -1500, 'violet'], [-140, 62, -1050, 'blue'], [112, -18, -860, 'green'], [-62, 64, -690, 'cyan']];
  const WAY = [[0, CY, -4260], ...HITS.map(([x, y, z]) => [x, CY + y, z]), SOUTH], WL = (() => { const o = [0]; for (let i = 1; i < WAY.length; i++) o.push(o[i - 1] + hypot(...sub(WAY[i], WAY[i - 1]))); return o; })(), WTOT = WL[WL.length - 1];
  const wayAt = s => { if (s <= 0) return add(WAY[0], [0, 0, s]); let i = 0; while (i < WAY.length - 2 && s > WL[i + 1]) i++; return mid(WAY[i], WAY[i + 1], min(1, (s - WL[i]) / (WL[i + 1] - WL[i]))); };
  const wayAvg = (a, b, n = 11) => { const o = [0, 0, 0]; for (let i = 0; i < n; i++) { const p = wayAt(lerp(a, b, i / (n - 1))); for (let k = 0; k < 3; k++) o[k] += p[k] / n; } return o; };
  const R0 = 15, R1 = 31.6; // when the ride starts, and when the ray reaches the pebble
  const headS = route([[R0, [150]], [17.4, [760]], [20.6, [1660]], [24, [2660]], [27.6, [3640]], [30, [4420]], [R1, [WTOT]]]);
  const HITT = (() => { const o = []; for (let i = 1; i < WAY.length; i++) { let a = R0, b = R1; for (let k = 0; k < 30; k++) { const m = (a + b) / 2; headS(m)[0] < WL[i] ? a = m : b = m; } o.push(b); } return o; })();
  function rideCam(T) { const s = headS(T)[0], back = 185, p = wayAvg(s - back - 130, s - back + 110), q = wayAvg(s - 70, s + 150), d = sub(wayAvg(s - back, s + 60, 7), wayAvg(s - back - 200, s - back, 7)), b = clamp(-d[0] / 420, -0.34, 0.34); return { p: add(p, [0, 13, 0]), q, roll: b }; }
  const RIDEG = lazy(() => {
    const o = [], put = (at, dir, l, r, hue, seed, more) => o.push(crystal(at, dir, l, r, hue, { seed, ...more })), wallP = (f, z) => tubeP(f, z), C = z => [0, CY, z];
    // the crystals that are struck: each grows from the wall and holds its tip into the way
    HITS.forEach(([x, y, z, h], i) => { const H = [x, CY + y, z], n = norm([x, y, 0]), f = atan2(y, x), W = wallP(f, z), len = hypot(W[0] - x, W[1] - H[1]) + 46, foot = add(H, n, len - 8); put(foot, n.map(v => -v).map((v, k) => v + [0, 0.15, 0.1][k]), len, 20 + 5 * noise(i), h, 200 + i, { tip: 0.3 }); for (let j = 0; j < 3; j++) { const t = (j - 1) * 0.35, zz = z + (j - 1) * 46 + 20, w = wallP(f + t, zz); put(w, sub(C(zz), w), 50 + 50 * noise(i * 3 + j), 9 + 4 * noise(j + i), h, 220 + i * 4 + j); } });
    // first hall: pillars from floor to roof
    for (let i = 0; i < some(24, 0.75); i++) { const z = -4020 + 800 * (i + 0.5) / some(24, 0.75), s = i % 2 ? 1 : -1, x = s * (118 + 46 * noise(i + 3)), lo = wallP(atan2(-1, s * 0.75), z); put([x, lo[1] - 10, z], [0.06 * (noise(i) - 0.5), 1, 0], 330 + 120 * noise(i + 9), 15 + 11 * noise(i + 5), i % 3 ? 'cyan' : 'green', 300 + i, { tip: 0.12 }); }
    // second: a geode, points from every side
    for (let i = 0; i < some(72, 0.72); i++) { const z = -3080 + 770 * noise(i * 1.7), f = i * 2.399, w = wallP(f, z), big = noise(i + 70); put(w, add(sub(C(z), w), [0, 0, 40 * (noise(i) - 0.5)]), 34 + 76 * big, 8 + 11 * big, noise(i * 2.3) > 0.45 ? 'gold' : 'rose', 400 + i); }
    // third: blades hanging over a chasm
    for (let i = 0; i < some(34, 0.72); i++) { const z = -2150 + 800 * (i + 0.5) / some(34, 0.72), x = 250 * (noise(i * 3.7) - 0.5), up = i % 3 > 0, w = wallP(atan2(up ? 1 : -1, x / 170), z), l = up ? 120 + 190 * noise(i + 4) : 90 + 150 * noise(i + 8); if (abs(x) < 46 && l > 150) continue; put([x, w[1] + (up ? 8 : -8), z], [0.1 * (noise(i) - 0.5), up ? -1 : 1, 0.1], l, 13 + 12 * noise(i + 6), i % 2 ? 'violet' : 'rose', 500 + i, { flat: 0.6 }); }
    // fourth: fans of thin plates that lean over each other
    for (let i = 0; i < some(40, 0.75); i++) { const z = -1210 + 700 * (i + 0.5) / some(40, 0.75), s = i % 2 ? 1 : -1, t = 0.9 * (noise(i + 2) - 0.5), w = wallP(s > 0 ? t : PI + t, z), l = 70 + 60 * noise(i + 12); put(w, add(sub(C(z), w), [0, 90 * (noise(i + 30) - 0.3), 0]), l, 22 + 10 * noise(i + 7), ['blue', 'green', 'cyan', 'violet'][floor(noise(i * 1.9) * 4)], 600 + i, { flat: 0.32, tip: 0.4 }); }
    return o;
  });
  // A hall wakes outward from the crystal that was struck.
  const litR = (T, z, x = 0) => { let l = 0; for (let i = 0; i < HITS.length; i++) { const d = abs(z - HITS[i][2]) + abs(x - HITS[i][0]) * 0.3; if (d < 560) l = max(l, rise(T, HITT[i] + d / 520, HITT[i] + d / 520 + 0.9) * (1 - 0.35 * d / 560)); } return l; };
  function rideScene(c, T, X, Y) {
    const q = rideCam(T), P = aim(q.p, q.q, 0, { near: 5 }), s = headS(T)[0], head = wayAt(s), L = [], on = rise(T, R0, R0 + 0.7); c.save(); c.rotate(q.roll);
    HITS.forEach(([x, y, z, h], i) => { const d = z - q.p[2], k = rise(T, HITT[i], HITT[i] + 0.8) * unit((1100 - d) / 300) * unit((d + 420) / 260); if (k > 0.01) L.push({ at: [x * 0.72, CY + y * 0.72, z + 20], col: HUE[h].s[2], power: 1.25 * k, reach: 120 }); }); L.push({ at: head, col: '#eef0ff', power: 0.7 * on, reach: 70 });
    const B = beams(lamps({ ...ROOM, amb: 0.05 * on, points: L, haze: ['#07050f', 260, 1150, 0.97] }), P.pos); lastB = B; SHEEN = { at: head, col: [190, 190, 255], amb: 0.07 };
    c.fillStyle = '#05040b'; c.fillRect(-X - 400, -Y - 400, 2 * X + 800, 2 * Y + 800); const o = X + Y * 0.4; seen = { ...seen, x0: -X - o * 0.35, x1: X + o * 0.35, y0: -Y - o * 0.25, y1: Y + o * 0.25 };
    { const I = []; for (const { M, z } of TUBE()) if (z > q.p[2] - 340 && z < q.p[2] + 1250) I.push(...faces(c, P, M, { at: [0, 0, 0] }, B)); paint(I); }
    const out = []; for (const G of RIDEG()) { const d = G.C[2] - q.p[2]; if (d < -260 || d > 1150) continue; const l = litR(T, G.C[2], G.C[0]), a = unit((1150 - d) / 250); if (l < 0.02 && d > 560) continue; const ax = sub(G.top, G.foot), t1 = clamp(dot(sub(q.p, G.foot), ax) / dot(ax, ax), 0, 1), gap = hypot(...sub(q.p, add(G.foot, ax, t1))) - G.w; glass(out, c, P, G, { lit: l, a: min(a, l < 0.02 ? unit((560 - d) / 200) : 1, unit((gap - 8) / 40)) }); }
    // The ray itself: every stretch in the colour of the crystal it came from.
    for (let i = 0; i < WAY.length - 1; i++) { if (WL[i] > s) break; const A = WAY[i], Z = s < WL[i + 1] ? head : WAY[i + 1]; if (Z[2] < q.p[2] - 60) continue; const col = i ? HUE[HITS[i - 1][3]].s[2] : '#e9ecff', N = ceil(hypot(...sub(Z, A)) / 130); for (let j = 0; j < N; j++) { const a = mid(A, Z, j / N), b = mid(A, Z, (j + 1) / N); out.push({ d: away(P, mid(a, b, 0.5)) + 6, draw: () => lay(c, () => ray(c, P, a, b, 2, 2, col, 0.95)) }); } }
    out.push({ d: away(P, head), draw: () => lay(c, () => { spot(c, P, head, 42, '#ffffff', 0.55); spot(c, P, head, 90, '#b9c4ff', 0.35); }) }); paint(out);
    lay(c, () => { HITS.forEach(([x, y, z, h], i) => { const t = T - HITT[i]; if (t < 0 || t > 1.9) return; spot(c, P, [x * 0.9, CY + y * 0.9, z], 90 + 120 * t, HUE[h].s[2], 0.55 * sin(PI * min(1, t / 1.9)) ** 0.7); });
      for (let i = 0; i < some(70, 0.6); i++) { const z = q.p[2] + 40 + frac(noise(i) - q.p[2] / 700) * 700, f = noise(i + 5) * tau, r = tubeR(z) * 0.75 * sqrt(noise(i + 9)), p = P.proj([r * cos(f), CY + r * sin(f), z]), l = litR(T, z); if (p && l > 0.05) { const w = min(9, P.f / p[2] * (0.8 + 1.6 * noise(i + 2))); glow(c, p[0], p[1], w * 2.2, '#dfe6ff', 0.5 * l * unit((p[2] - 30) / 60)); } } }); c.restore();
  }

  // ---- Outside: a dark land, a grey boulder, and something huge behind it that has no light yet. Robot units. ----
  const BZ = -215, ROB = { x: 0, y: 0, z: 0, yaw: 0 };
  const lampOf = { visor: { col: '#5dffb0', t: 8 }, lamp: { col: '#ffc24a', t: 0 } };
  const rig40 = lazy(() => { const S = solidsOf(robot([41])), add1 = {}; for (const M of S) { const xs = M.V.map(v => v[0]), ys = M.V.map(v => v[1]), x = (max(...xs) + min(...xs)) / 2, y = (max(...ys) + min(...ys)) / 2, b = y > 440 ? 'head' : abs(x) > 28 ? (y > 40 ? 'shin' : 'foot') + (x > 0 ? 'L' : 'R') : 'chest'; const nm = 'L' + (y > 440 ? 'v' : y > 330 ? 'c' : y > 200 ? 'b' : y > 60 ? 's' : 'f'); LAMP.push({ b, p: [x, y, min(...M.V.map(v => v[2]))], k: nm, w: max(...xs) - min(...xs), h: max(...ys) - min(...ys) }); const Q = { V: M.V, F: M.F.map(f => ({ ...f, m: nm, bias: (f.bias || 0) + 2 })) }; add1[b] = add1[b] ? join(add1[b], Q) : Q; } return robotRig(40, { add: add1 }); });
  const LAMP = [];
  // When each lamp takes the light: one wave from the feet to the visor.
  const LIT0 = { Lf: 130.2, Ls: 131.9, Lb: 134.4, Lc: 136.0, Lv: 138.2 };
  const lampOn = (k, T) => rise(T, LIT0[k], LIT0[k] + (k === 'Lv' ? 1.8 : 1.3));
  const nightHaze = ['#1b2743', 700, 2800, 0.8];
  const boulder = lazy(() => { const n = less(18, 12), rows = less(11, 8), m = ['#55545f', '#4b4a56', '#605e69'].map(k => mat(k, { spec: 0.12, gloss: 10, wrap: 0.3, rim: 0.25 })), M = ball0(1, m[0], n, rows); M.V = M.V.map(v => { const k = 1 + 0.26 * (nz(v[0] * 1.9 + 4, v[1] * 1.9 + v[2] * 1.3 + 7) - 0.5) + 0.06 * (noise(round(v[0] * 30) + round(v[1] * 30) * 5 + round(v[2] * 30) * 9) - 0.5); return [v[0] * 98 * k, 58 + v[1] * 74 * k, v[2] * 82 * k]; }); return facet(M, (q, v) => m[floor(noise(v[0] * 0.3 + v[2] * 0.7) * 3)]); });
  // The crack down its front: [x, y] on the face, widest in the middle.
  const CRK = [[-3, 131], [7, 117], [-4, 101], [6, 84], [-5, 66], [3, 50], [-2, 36]];
  const crkZ = lazy(() => { const M = boulder(); return (x, y) => { let z = 0; for (const f of M.F) { const [a, b, e] = [0, 1, 2].map(i => M.V[f.v[i]]); for (const [p, q, r] of f.v.length > 3 ? [[a, b, e], [a, e, M.V[f.v[3]]]] : [[a, b, e]]) { const d = (q[1] - r[1]) * (p[0] - r[0]) + (r[0] - q[0]) * (p[1] - r[1]); if (abs(d) < 1e-6) continue; const u = ((q[1] - r[1]) * (x - r[0]) + (r[0] - q[0]) * (y - r[1])) / d, v = ((r[1] - p[1]) * (x - r[0]) + (p[0] - r[0]) * (y - r[1])) / d; if (u >= -0.01 && v >= -0.01 && u + v <= 1.01) z = min(z, u * p[2] + v * q[2] + (1 - u - v) * r[2]); } } return z; }; });
  const crackPts = lazy(() => { const f = crkZ(), L = CRK.map(([x, y], i) => { const w = 7.5 * sin(PI * (i + 0.35) / (CRK.length - 0.3)); return [[x - w, y], [x + w * 0.8, y - 2]]; }); return [...L.map(q => q[0]), ...L.map(q => q[1]).reverse()].map(([x, y]) => [x, min(y, 128), (f(x, min(y, 126)) || -10) - 1.2 + BZ]); });
  // The ground in strips from far to near, each one long gradient. col(x, z, h, d) gives [r, g, b].
  // Hills on both sides, low meadows toward the last camera, a river that comes round the boulder. Kept as a table.
  const rivX = z => 205 + 95 * sin(z / 230 + 0.9) + 26 * sin(z / 90);
  const hillRaw = (x, z) => { const r = hypot(x, z + 60), a = atan2(-x, -z), low = exp(-((turnTo(a, 0.2) / 0.62) ** 2)), f = rise(r, 190, 560), far1 = rise(r, 700, 1700); return f * (1 - 0.93 * low) * (34 + 150 * nz(x / 300 + 3, z / 300 + 8) ** 1.4 + 26 * nz(x / 110, z / 110)) + far1 * 190 * nz(x / 520 + 1, z / 520 + 5) * (1 - 0.8 * low) - 34 * exp(-((x - rivX(z)) ** 2) / 2600) * rise(r, 130, 260); };
  const HN = 120, HW = 46, HG = lazy(() => { const o = new Float32Array((HN + 1) ** 2); for (let j = 0; j <= HN; j++) for (let i = 0; i <= HN; i++) o[j * (HN + 1) + i] = hillRaw((i - HN / 2) * HW, (j - HN / 2) * HW); return o; });
  const hillH = (x, z) => { const o = HG(), u = clamp(x / HW + HN / 2, 0, HN - 0.001), v = clamp(z / HW + HN / 2, 0, HN - 0.001), i = floor(u), j = floor(v), p = u - i, q = v - j, k = j * (HN + 1) + i; return (o[k] * (1 - p) + o[k + 1] * p) * (1 - q) + (o[k + HN + 1] * (1 - p) + o[k + HN + 2] * p) * q; };
  function land(c, P, { far = 2600, step = 15, n = LITE ? 24 : 36, col }) {
    const fx = sin(P.yaw), fz = cos(P.yaw), along = P.pos[0] * fx + P.pos[2] * fz, side = P.pos[0] * fz - P.pos[2] * fx, rows = [], st = LITE ? step * 1.3 : step; for (let k = ceil((along + 8) / st); k <= floor((along + far) / st); k++) { const d = k * st - along; if (d > 120 && k % 2) continue; if (d > 420 && k % 4) continue; if (d > 1100 && k % 12) continue; rows.push(k * st); }
    for (let r = rows.length - 1; r >= 0; r--) { const a = rows[r], d = a - along, half = hypot(d, P.pos[1]) * (seen.x1 - seen.x0) / 2 / P.f * 1.35 + 40, pts = [], cols = []; for (let i = 0; i <= n; i++) { const s = side + half * (2 * i / n - 1), x = a * fx + s * fz, z = a * fz - s * fx, h = hillH(x, z), q = P.view([x, h, z]); if (q[2] < P.near) q[2] = P.near; pts.push(P.screen(q)); cols.push(col(x, z, h, d)); }
      const X0 = pts[0][0], X1 = pts[n][0]; if (!(X1 - X0 > 1)) continue; const g = c.createLinearGradient(X0, 0, X1, 0); cols.forEach((k, i) => g.addColorStop(unit((pts[i][0] - X0) / (X1 - X0)), ink(k))); const yb = r ? min(seen.y1 + 10, max(...pts.map(q => q[1])) + 130 + 22000 / max(6, d)) : seen.y1; poly(c, [...pts, [X1, yb], [X0, yb]], g); }
  }
  const STARS = list(130, i => [noise(i) * tau, 0.03 + 1.3 * noise(i + 40) ** 1.3, 0.4 + noise(i + 80), noise(i + 120)]);
  function nightSky(c, P, X, Y, k = 1) {
    const hy = P.horizon, g = c.createLinearGradient(0, hy - 1100, 0, hy + 10); g.addColorStop(0, '#04050d'); g.addColorStop(0.6, '#0a1022'); g.addColorStop(1, '#31446f'); c.fillStyle = g; c.fillRect(-X - 90, -Y - 90, 2 * X + 180, 2 * Y + 180);
    for (const [az, el, s, w] of STARS) { const q = farPoint(P, az, el); if (!q || abs(q[0]) > X || abs(q[1]) > Y) continue; const r = 1.4 + 2 * s * w; c.fillStyle = rgba('#dfe8ff', k * (0.2 + 0.5 * w)); c.fillRect(q[0] - r / 2, q[1] - r / 2, r, r); }
    for (const [amp, yy, col, sd] of [[190, 60, '#22304f', 3], [120, 14, '#1b2743', 9]]) { const q = []; for (let i = 0; i <= 40; i++) { const az = P.yaw + (i / 40 - 0.5) * 2.2, e = (yy + amp * (0.35 + 0.65 * nz(az * 3.2 + sd, sd)) * 0.75) / 1100, p = farPoint(P, az, e); if (p) q.push([p[0], p[1]]); } if (q.length > 2) { q.push([q[q.length - 1][0], hy + 60], [q[0][0], hy + 60]); poly(c, q, col); } }
  }
  // ---- What the robot's light finds. Beams leave the chest and the head along dir(T); k(x, z) is how much of them lies there. ----
  // Two lights: the visor's comes from the left, the chest's from the right, and they meet on us. Angles: 0 is toward -z.
  const sweepA = route([[142.4, [1.62]], [144.4, [1.5]], [149.4, [0.66]], [153, [0.25]], [160, [0.236]]]), sweepB = route([[142.4, [-1.5]], [144.4, [-1.42]], [149.8, [-0.42]], [153.4, [0.21]], [160, [0.236]]]);
  const beamOne = (s, x, z, w) => { const d = abs(turnTo(atan2(-x, -z), s)); return 1 - rise(d, w * 0.5, w * 1.25); };
  const beamAt = (T, x, z, w = 0.25) => max(beamOne(sweepA(T)[0], x, z, w), beamOne(sweepB(T)[0], x, z, w)) * unit((hypot(x, z) - 60) / 200) * rise(T, 142.2, 143.6);
  const glowAfter = (T, x, z) => { let k = beamAt(T, x, z); for (const [b, q] of AFTER) if (T - b > 142.3) k = max(k, q * beamAt(T - b, x, z, b ? 0.36 : 0.25)); return max(k, 0.5 * rise(T, 153, 159)); };
  const DAY = { grass: hex3('#5fbf5e'), dry: hex3('#e0c45c'), heath: hex3('#d078b8'), river: hex3('#58b8f0'), dark: [19, 27, 50], far: [36, 52, 90] };
  const landCol = T => (x, z, h, d) => { const m = nz(x / 150 + 9, z / 210), rv = exp(-((x - rivX(z)) ** 2) / 900) * rise(hypot(x, z + 60), 130, 260); let k = mix3(mix3(DAY.grass, DAY.dry, rise(m, 0.4, 0.55)), DAY.heath, rise(m, 0.6, 0.74)); k = mix3(k, DAY.river, unit(rv * 2.2 - 0.4)); const sh = 0.74 + 0.44 * nz(x / 130, z / 130) + h * 0.0022, dk = mix3(mix3(DAY.dark, DAY.far, unit(d / 1900) * 0.9 + 0.5 * (sh - 0.9) + h * 0.0016), [58, 84, 138], unit(rv * 2.2 - 0.4) * 0.7); return T > 100 ? k.map(v => v * sh) : dk; };
  // Night over the day's land, thinned where the robot's light lies: a small picture, so its edges are soft.
  let NP = null; function night(c, P, T, X, Y) {
    const w = LITE ? 54 : 84, h = LITE ? 74 : 110; if (!NP) { NP = document.createElement('canvas'); NP.width = w; NP.height = h; NP.g = NP.getContext('2d'); NP.im = NP.g.createImageData(w, h); } const D = NP.im.data, y0 = max(-Y, P.horizon - 420), y1 = Y, L = []; if (y0 >= y1) return; D.fill(0);
    for (const [b, q] of AFTER) if (T - b > 142.2) L.push([sweepA(T - b)[0], q * rise(T - b, 142.2, 143.6), b ? 0.36 : 0.25], [sweepB(T - b)[0], q * rise(T - b, 142.2, 143.6), b ? 0.36 : 0.25]);
    const sp = sin(P.pitch), cp = cos(P.pitch), sy = sin(P.yaw), cy = cos(P.yaw), N = 20, all = 0.5 * rise(T, 153, 159); for (let k = 0; k < w; k++) { let top = false; for (let j = h - 1; j >= 0; j--) { const i = (j * w + k) * 4, Yv = -(y0 + (y1 - y0) * (j + 0.5) / h) / P.f, Xv = (-X + 2 * X * (k + 0.5) / w) / P.f, dy = Yv * cp + sp, z1 = cp - Yv * sp, dx = Xv * cy + z1 * sy, dz = -Xv * sy + z1 * cy; if (top) break;
      let t = 0, g0 = P.pos[1] - hillH(P.pos[0], P.pos[2]), t0 = 0; for (let n = 1; n <= N; n++) { const t1 = 40 * 1.25 ** n, g1 = P.pos[1] + dy * t1 - hillH(P.pos[0] + dx * t1, P.pos[2] + dz * t1); if (g1 < 0) { t = t0 + (t1 - t0) * g0 / (g0 - g1); break; } g0 = g1; t0 = t1; } if (!t) { top = true; D[i] = 30; D[i + 1] = 43; D[i + 2] = 76; D[i + 3] = 255; continue; }
      const x = P.pos[0] + dx * t, z = P.pos[2] + dz * t, a = atan2(-x, -z), r = unit((hypot(x, z) - 60) / 200); let l = 0; for (const [s, q, wd] of L) { let d = abs(a - s); if (d > PI) d = tau - d; const u = unit((wd * 1.25 - d) / (wd * 0.75)); l = max(l, q * u * u * (3 - 2 * u)); } l = max(l * r, all * (z < 200 ? 1 : 0.5)); const K = NIGHT(x, z, hillH(x, z), t); D[i] = K[0]; D[i + 1] = K[1]; D[i + 2] = K[2]; D[i + 3] = 255 * (1 - l); } }
    NP.g.putImageData(NP.im, 0, 0); c.imageSmoothingEnabled = true; c.drawImage(NP, -X, y0, 2 * X, y1 - y0);
  }
  const AFTER = [[0, 1], [0.45, 0.88], [1, 0.74], [1.7, 0.62], [2.6, 0.54], [3.8, 0.48], [5.4, 0.43], [7.4, 0.4], [9.5, 0.38]];
  const NIGHT = (x, z, h, d) => { const rv = unit(exp(-((x - rivX(z)) ** 2) / 900) * 2.2 - 0.4) * rise(hypot(x, z + 60), 130, 260), u = min(1, d / 1900) * 0.9 + h * 0.0016; return [lerp(lerp(19, 36, u), 58, rv * 0.7), lerp(lerp(27, 52, u), 84, rv * 0.7), lerp(lerp(50, 90, u), 138, rv * 0.7)]; };
  // ---- What stands on the land: woods, a village with a bridge road, real crystals, flowers. Each knows when it was found. ----
  const found = (x, z) => { for (let t = 142.4; t < 158; t += 0.2) if (beamAt(t, x, z) > 0.45) return t; return 156; };
  const dryAt = (x, z, m) => abs(x - rivX(z)) > m && hypot(x, z - BZ) > 135 && hypot(x, z) > 130;
  const PLANTS = lazy(() => { const o = [], put = (k, x, z, h, more) => o.push({ k, x, z, y: hillH(x, z), h, s: noise(x * 0.37 + z), ...more });
    for (let g = 0; g < 26; g++) { const a = noise(g * 1.9) * tau, r = 250 + 800 * noise(g + 300) ** 0.8, gx = -r * sin(a), gz = -r * cos(a); if (abs(turnTo(a, 0.24)) < 0.3 && r < 700) continue; for (let i = 0; i < some(11, 0.64); i++) { const x = gx + 190 * (noise(g * 11 + i) - 0.5), z = gz + 190 * (noise(g * 13 + i + 50) - 0.5); if (dryAt(x, z, 62)) put(0, x, z, 52 + 62 * noise(g + i * 7)); } }
    for (let i = 0; i < some(360, 0.6); i++) { const a = 0.24 + 2.4 * (noise(i * 2.1) - 0.5), r = 150 + 620 * noise(i + 700), x = -r * sin(a), z = -r * cos(a); if (dryAt(x, z, 56)) put(2, x, z, 8 + 9 * noise(i + 3), { hue: ['rose', 'gold', 'violet', 'cyan', 'plain'][floor(noise(i * 1.7) * 5)] }); } return o; });
  const TOWN = lazy(() => [[-196, -262, 0.5], [-262, -300, 0.2], [-318, -232, -0.3], [-250, -190, 0.9], [-372, -300, 0.4], [-330, -372, 1.1], [-300, -140, 0.1], [-400, -190, 0.7], [-214, -372, -0.2], [340, -250, -0.5], [392, -170, 0.3], [330, -120, -0.9], [420, -290, 0.1]].filter(([x, z]) => dryAt(x, z, 58)).map(([x, z, yaw], i) => { const w = 23 + 9 * noise(i), d = 19 + 6 * noise(i + 4), h = 24 + 16 * noise(i + 8), y = hillH(x, z) - 4, R = turn(0, yaw, 0), p = (a, b, e) => add([x, y, z], app(R, [a, b, e])); const V = [p(-w, 0, -d), p(w, 0, -d), p(w, 0, d), p(-w, 0, d), p(-w, h, -d), p(w, h, -d), p(w, h, d), p(-w, h, d), p(-w * 1.12, h + d * 0.95, 0), p(w * 1.12, h + d * 0.95, 0)], e = (a, b) => [p(a[0], a[1], a[2]), p(b[0], b[1], b[2])];
    const win = f => [[-0.5, 0.42], [0.12, 0.42]].map(([u, v]) => [[u, v], [u + 0.34, v], [u + 0.34, v + 0.34], [u, v + 0.34]].map(([a, b]) => p(w * a * 1.3, h * b, f * (d + 0.4)))); return { at: [x, y + h / 2, z], V, R, roof: ['#e0574a', '#3f86d8', '#e59a3a', '#8a5fd0'][i % 4], wins: [win(-1), win(1)], n: [app(R, [0, 0, -1]), app(R, [0, 0, 1]), app(R, [-1, 0, 0]), app(R, [1, 0, 0])], t: found(x, z) }; }));
  const SPIRES = lazy(() => { const o = []; [[-100, -526, 58, 'rose'], [64, -440, 50, 'cyan'], [-236, -470, 86, 'gold'], [300, -380, 104, 'violet'], [-430, -60, 150, 'green'], [392, -40, 170, 'rose'], [-520, -250, 130, 'cyan'], [505, -210, 120, 'gold'], [-150, -560, 34, 'violet'], [250, -470, 46, 'green'], [-330, 130, 190, 'violet'], [300, 190, 210, 'cyan']].forEach(([x, z, l, h], g) => { if (!dryAt(x, z, 34)) x -= 70; const y = hillH(x, z) - 6, t = found(x, z); for (let i = 0; i < 5; i++) { const q = i ? 0.36 + 0.34 * noise(g * 5 + i) : 1, a = i * 2.4 + g; o.push({ G: crystal([x + (i ? l * 0.2 * cos(a) : 0), y, z + (i ? l * 0.2 * sin(a) : 0)], [i ? 0.42 * cos(a) : 0.08, 1, i ? 0.42 * sin(a) : 0.04], l * q, l * q * 0.13 + 2, h, { seed: 800 + g * 7 + i }), x, z, t }); } }); return o; });
  function plants(out, c, P, T) {
    for (const p of PLANTS()) { const v = P.view([p.x, p.y, p.z]); if (v[2] < 50 || v[2] > 2200) continue; const sx = P.f * v[0] / v[2], k = P.f / v[2], h = p.h * k; if (abs(sx) > seen.x1 + h * 0.4 || h < 2) continue; const y = -P.f * v[1] / v[2], l = T > 142 ? glowAfter(T, p.x, p.z) : 0, dk = mix3([12, 20, 38], [30, 44, 78], unit(v[2] / 1700)); out.push({ d: hypot(...v), draw: () => {
      if (p.k === 2) { const H = HUE[p.hue].n; c.strokeStyle = ink(mix3(dk, [62, 150, 84], l)); c.lineWidth = max(1, h * 0.09); c.beginPath(); c.moveTo(sx, y); c.lineTo(sx + h * 0.1 * (p.s - 0.5), y - h * 0.8); c.stroke(); c.fillStyle = ink(mix3(dk, H[2], l)); c.beginPath(); c.arc(sx + h * 0.1 * (p.s - 0.5), y - h * 0.85, h * 0.3, 0, tau); c.fill(); return; }
      const G0 = mix3([86, 190, 104], [150, 206, 92], p.s), G1 = ink(mix3(dk.map(q => q * 1.25), G0, l)), G2 = ink(mix3(dk, [30, 112, 92], l)); c.fillStyle = ink(mix3(dk, [120, 84, 62], l)); c.fillRect(sx - h * 0.04, y - h * 0.3, h * 0.08, h * 0.3); for (let i = 0; i < 3; i++) { const y0 = y - h * (0.18 + i * 0.25), w = h * (0.27 - i * 0.065), y1 = y0 - h * 0.34; poly(c, [[sx - w, y0], [sx, y1], [sx + w * 0.1, y0 + h * 0.03]], G1); poly(c, [[sx + w * 0.1, y0 + h * 0.03], [sx, y1], [sx + w, y0]], G2); } } }); }
    for (const H of TOWN()) { const v = P.view(H.at); if (v[2] < 40 || abs(v[0]) * P.f / v[2] > seen.x1 + 120) continue; const l = T > 142 ? glowAfter(T, H.at[0], H.at[2]) : 0, on = T > 142 ? rise(T, H.t, H.t + 0.9) : 0, dk = [26, 36, 64], see = i => dot(H.n[i], sub(P.pos, H.at)) > 0, col = (hx, k) => ink(mix3(dk.map(q => q * (0.6 + 0.5 * k)), hex3(hx).map(q => q * k), l)); out.push({ d: hypot(...v), draw: () => { const V = H.V, f = (I, fill) => flat(c, P, I.map(i => V[i]), fill);
      if (see(2)) f([0, 3, 7, 8, 4], col('#f3e2c4', 0.78)); if (see(3)) f([1, 5, 9, 6, 2], col('#f3e2c4', 0.86)); for (const s of [0, 1]) if (see(s)) { f(s ? [3, 2, 6, 7] : [0, 4, 5, 1], col('#fff0d2', 1)); for (const w of H.wins[s]) flat(c, P, w, ink(mix3([14, 20, 38], [255, 206, 108], on))); } const a = [4, 5, 9, 8], b = [7, 6, 9, 8], back = see(0) ? b : a, front = see(0) ? a : b; f(back, col(H.roof, 0.6)); f(front, col(H.roof, 1)); if (on > 0) { const q = P.proj(H.at); if (q) lay(c, () => glow(c, q[0], q[1], 46 * P.f / q[2], '#ffb850', 0.34 * on)); } } }); }
    const S0 = SHEEN; for (const s of SPIRES()) { const l = T > 142 ? glowAfter(T, s.x, s.z) : 0; glass(out, c, P, s.G, { lit: 0.04 + 0.9 * l, halo: 1.1 }); }
  }
  // ---- The scene. o: { crack (light in the boulder), key, open, last } ----
  function outScene(c, P, T, X, Y, o = {}) {
    nightSky(c, P, X, Y, 1); land(c, P, { col: landCol(T), far: T > 100 ? 2600 : 1700 }); if (T > 100) night(c, P, T, X, Y);
    const pose = robPose(T), rig = rig40(), J = rig.solve(ROB, pose), cr = o.crack || 0, pts = [{ at: [0, 90, BZ - 120], col: '#ffe2ae', power: 1.1 * cr, reach: 120 }, ...(o.lamps || [])], look = robotLook(), L1 = T > 100;
    for (const k in LIT0) { const e = L1 ? lampOn(k, T) : 0, g = k === 'Lv'; look[k] = mat(mixHex2(g ? '#1d3a30' : '#3a2c18', g ? '#7dffc4' : '#ffcf63', e), { emit: 1.5 * e, spec: 0.6, gloss: 50, rim: 0.4 }); } if (L1) for (const l of LAMP) { const e = lampOn(l.k, T); if (e > 0.02 && (l.p[0] >= -1)) { const q = rig.point(J, l.b, [l.p[0], l.p[1], l.p[2] - 30]); pts.push({ at: q, col: l.k === 'Lv' ? '#6dffbc' : '#ffc860', power: 0.75 * e, reach: 42 }); } }
    const all = L1 ? rise(T, 138, 142) : 0, B = beams(lamps({ sun: { dir: [-0.5, 0.55, -0.35], col: '#8ea6e6', power: 0.42 + 0.1 * all }, sky: '#3a4a78', ground: '#141a2c', amb: 0.2 + 0.05 * all, rim: '#9db4ff', points: pts, haze: nightHaze }), P.pos); lastB = B; SHEEN = { at: [0, 300, -500], col: [200, 210, 255], amb: 0.25 };
    const out = [], dim = T < 20 ? 0 : rise(T, 129.5, 139); for (const k of ['lens', 'green', 'glass', 'glow']) if (look[k]) look[k] = { ...look[k], emit: (look[k].emit || 0) * dim };
    const B2 = beams(lamps({ sun: { dir: [-0.5, 0.55, -0.35], col: '#8ea6e6', power: (0.24 + 0.1 * all) * dim }, sky: '#3a4a78', ground: '#141a2c', amb: (T < 20 ? 0.004 : 0.016) + 0.19 * dim, rim: T < 20 ? '#26304c' : '#8fa6f0', env: 0.2 + 0.8 * dim, points: T < 20 ? [] : pts.slice(1), haze: T < 20 ? ['#0b1222', 0, 1, 0.86] : null }), P.pos);
    plants(out, c, P, T); { const I = rig.faces(c, P, ROB, pose, null, { beams: B2, lean: seen, look, J }); I.sort((a, b) => b.d - a.d); out.push({ d: away(P, [0, 200, 30]), draw: () => { for (const f of I) f.draw(c); } }); }
    { const I = faces(c, P, boulder(), { at: [0, 0, BZ] }, B), d = away(P, [0, 50, BZ - 40]); out.push({ d, draw: () => { paint(I); const q = crackPts().map(P.proj); if (P.pos[2] < BZ && q.every(Boolean)) { poly(c, q, '#040309'); if (cr > 0.01) { lay(c, () => { poly(c, q, rgba(o.ccol || '#fff0cc', cr)); const m = P.proj([0, 84, BZ - 74]); if (m) { glow(c, m[0], m[1], min(1300, 130 * P.f / m[2]), o.ccol || '#ffd489', 0.5 * cr); glow(c, m[0], m[1], min(900, 56 * P.f / m[2]), '#fff4da', 0.5 * cr); } }); } } } }); }
    if (o.key) keyDraw(out, c, P, o.key, B); o.extra?.(out, B); o.back?.(); paint(out); o.after?.(c, P, B, J, rig);
  }
  const mixHex2 = (a, b, u) => tint(a, b, u);
  const robPose = T => { const up = rise(T, 138.6, 141.4), br = 0.01 * sin(T * 1.2) * (T > 138 ? 1 : 0), w = rise(T, 140.8, 142.6), ch = T > 142 ? sweepB(T)[0] * 0.34 * w : sweepB(142.4)[0] * 0.34 * w, hd = clamp((T > 142 ? sweepA(T)[0] : 1.62) * w - ch, -1.05, 1.05); return { head: [-0.34 * (1 - up) - 0.03, hd, 0], chest: [-0.07 * (1 - up) + br, ch, 0], armL: [0.05, 0, 0.06 + 0.04 * up], armR: [0.05, 0, -0.06 - 0.04 * up], foreL: [0.12, 0, 0], foreR: [0.12, 0, 0] }; };
  // ---- The film in the great hall: what stands where at every moment. ----
  const KEYAT = [0, 8, 0], FL = 11, UP = [0, 1, 0];
  // When the pebble draws: what, on which tablet, from when to when.
  const PENS = [['whale0', 1, 0, 42.7, 47.4, 0], ['bull', 1, 0, 54.5, 61.2, 0], ['loco', 1, 1, 67.1, 70.7, 0], ['horse', 1, 0, 87.1, 90.5, 0.03], ['bird', -1, 2, 95.1, 98.5, 0.035], ['whale', 1, 3, 98.9, 103.4, 0.045], ['bird', 1, 3, 104.8, 107.3, 0]].map(([kind, dir, tab, t0, t1, rg]) => ({ kind, dir, tab, t0, t1, rg, pen: penOf(kind, dir, tab, kind === 'bird' ? 0.9 : 0.6, rg) }));
  // The key: falls, stands, turns; later the pebble knocks it round and everything it throws goes round with it.
  const fallY = T => { const u = go(T, 7.0, 10.2); return lerp(TOP + 10, KEYAT[1], u * u * (1.6 - 0.6 * u)); };
  const knock = T => T < 78.7 ? 0 : 1.75 * (1 - exp(-(T - 78.7) * 1.15) * cos((T - 78.7) * 1.5));
  const keyYaw = T => 0.3 - 2.6 * (1 - go(T, 7, 10.2)) ** 1.5 + 0.55 * rise(T, 10.7, 11.5) + 0.72 * rise(T, 11.6, 12.6) + knock(T);
  // The dark.
  const oBase = route([[81.6, [0]], [84, [0.07]], [86.8, [0.13]], [92, [0.2]], [97, [0.28]], [99, [0.2]], [101, [0.19]], [102.8, [0.24]], [104, [0.62]], [106.4, [1.02]], [107.4, [1.07]], [120.6, [1.07]], [122.6, [0.5]], [124.6, [0]]]), oWide = route([[86, [0]], [88.6, [0.62]], [91.6, [0.98]], [92.3, [1.0]], [93.8, [0.5]], [95, [0.6]], [98.6, [1.5]], [101.4, [1.72]], [103.2, [1.95]], [105.6, [3.4]], [120.6, [3.4]], [122.6, [1.4]], [124.2, [0]]]);
  // At the last stand the dark comes from every side but one: a clearing in front of the drawings, as wide as they can hold.
  const oHold = route([[98.7, [1.9]], [100.4, [2.42]], [101.3, [2.2]], [102.3, [2.3]], [103.6, [2.62]], [105.6, [3.6]], [110, [3.6]]]);
  const oilAt = T => T < 81.6 || T > 124.5 ? null : { base: oBase(T)[0], side: T < 98.7 ? 1.42 : T < 110 ? 5.79 : 0.2, wide: T >= 98.7 && T < 110 ? oHold(T)[0] : oWide(T)[0], T };
  const T3 = [TABS[3].at[0], TABS[3].at[2]], moundR = route([[98.4, [420]], [101, [300]], [103.6, [205]], [106, [118]], [108.4, [84]], [112, [74]], [116, [60]], [120.4, [56]], [122.4, [210]], [124.4, [430]]]), moundH = route([[98.4, [0]], [101, [26]], [104, [34]], [108, [44]], [112, [58]], [116.6, [96]], [120.4, [96]], [122.4, [30]], [124.4, [4]]]);
  // How awake the crystals are on each side of the hall.
  function litAt(T) { const o = oilAt(T); return a => { let l = T < 31 ? 0 : 0.86 * rise(T, 32 + abs(turnTo(a, PI)) * 0.55, 33.5 + abs(turnTo(a, PI)) * 0.55); if (T > 70 && T < 84) l *= 1 + 0.16 * hold(T, 70, 72, 81, 84); if (T > 110) l = rise(T, 121 + abs(turnTo(a, 2.7)) * 0.5, 122.6 + abs(turnTo(a, 2.7)) * 0.5); if (o) l *= 1 - rise(oilK(o, a), 0.5, 0.92); return l; }; }
  // ---- Everything it has drawn, each with its own way round the hall. ----
  const run = (T, t0, v, ramp1 = 1.2) => { const t = max(0, T - t0); return t < ramp1 ? v * t * t / (2 * ramp1) : v * (t - ramp1 / 2); };
  const JOY = [ // runners in one row, swimmers and fliers above them the other way
    ['bull', 'cyan', 470, 92, 1, 0.2, 0.25, 69.5], ['horse', 'rose', 380, 84, 1, 1.35, 0.25, 70.6], ['horse', 'gold', 320, 90, 1, 2.2, 0.25, 71], ['truck', 'green', 380, 80, 1, 3.15, 0.25, 71.4], ['train', 'gold', 440, 78, 1, 5.35, 0.25, 70.8],
    ['whale', 'violet', 520, 190, -1, 1.35, 0.13, 70.4], ['whale', 'blue', 430, 225, -1, 4.5, 0.13, 71.6], ['dragon', 'green', 500, 200, -1, 2.95, 0.13, 71], ['plane', 'rose', 320, 270, -1, 5.75, 0.13, 72], ['bird', 'cyan', 220, 330, -1, 0.15, 0.15, 70.6], ['bird', 'cyan', 170, 380, -1, 0.55, 0.15, 70.9], ['bird', 'rose', 190, 350, -1, 3.75, 0.15, 71.8]];
  const WAR = [ // kind, colour, size, height, direction, from (when, angle), to (when it meets the dark, angle), when it goes out
    ['horse', 'cyan', 560, 90, 1, 90.3, -0.35, 92.3, 0.34, 97.6], ['bull', 'violet', 560, 92, 1, 90.9, -1.3, 92.5, -0.62, 97.2], ['bird', 'gold', 330, 250, 1, 90.8, -0.9, 92.6, 0.3, 96.6],
    // the last stand: two beasts and the whale in front, and a flood of thin light behind them
    ['dragon', 'gold', 520, 130, -1, 98.9, 4.4, 101, 2.72, 103.5, 1], ['train', 'gold', 300, 56, 1, 99.4, 1.3, 101.4, 2.95, 102.6, 1], ['plane', 'rose', 240, 330, 1, 99.6, 1.9, 101.4, 3.2, 102.9, 1], ['bird', 'cyan', 210, 330, 1, 99.8, 2.0, 101.4, 2.02, 103.3, 1], ['bird', 'rose', 170, 390, -1, 99.9, 3.3, 101.5, 2.2, 103, 1], ['truck', 'violet', 260, 110, -1, 99.5, 3.6, 101.2, 2.36, 102.8, 1], 
    ['horse', 'rose', 350, 88, -1, 99.0, 3.1, 100.8, 1.98, 103.2], ['bull', 'cyan', 390, 88, 1, 99.1, 2.2, 100.9, 3.16, 103.4]];
  const skidPart = lazy(() => { const Z = lens1(sketch({ kind: 'whale', ph: 0.6 })); return Z[3] / Z[Z.length - 1]; });
  function drawingsAt(T) {
    const o = [], swing = -knock(T); const add1 = d => { if (d.on > 0.01) o.push(d); };
    for (const p of PENS) { // while it is being drawn, and the moments after
      const t = T - p.t0; if (t < 0 || T > p.t1 + 30) continue; const u = p.pen(go(T, p.t0, p.t1)).u, hue = TABS[p.tab].hue, b = { kind: p.kind, dir: p.dir, hue, u, on: 1, rough: p.rg, seed: p.t0, ph: 0.6 }, w = T - p.t1;
      if (p.kind === 'whale0') { const k = rise(T, 48.6, 50); add1({ ...b, kind: T > 48.4 ? 'whale' : 'whale0', u: T > 48.4 ? lerp(skidPart(), 1, rise(T, 48.4, 50.4)) : u, size: 620, a: 0.0 + 0.5 * run(T, 49.4, 0.15, 3), h: 74 + 44 * k + 12 * sin((T - 49) * 0.8) * k, ph: 0.6 + run(T, 48.8, 1.9, 2), on: 1 - rise(T, 54.1, 55.5) }); }
      else if (p.kind === 'bull') add1({ ...b, size: 600, h: 105 - 12 * rise(T, 62, 63), a: 0.02 - 0.05 * bump(T, 61.5, 62.5) + run(T, 62.3, 0.46, 1.1), ph: 0.6 + run(T, 62.2, 9.5, 0.8) + 0.9 * sin(max(0, T - 61.2) * 9) * bump(T, 61.2, 62.4), on: T < 67 ? 1 : 0 });
      else if (p.kind === 'loco') add1({ ...b, size: 560, h: 96, a: 0.62 + run(T, 70.9, 0.3), ph: 0.6, on: T < 70.9 ? 1 : 0 });
      else if (p.kind === 'horse') add1({ ...b, size: 620, h: 96, a: -0.1, on: T < 90.6 ? 1 : 0 });
      else if (p.tab === 2) add1({ ...b, size: 560, h: 70, a: 5.22, ph: 0.9, on: T < 98.7 ? 1 : 0 });
      else if (p.kind === 'whale') add1({ ...b, size: 500, h: 250, a: 2.6, solid: (u >= 1 ? 1 : go(u, 0.35, 0.5)) * 0.8, on: 1 - rise(T, 103.3, 104.2), hue: 'green' });
      else add1({ ...b, size: 250, h: 130 + 30 * rise(T, 107.2, 109) + 8 * sin(T * 2), a: 2.74, ph: 0.9 + run(T, 107.2, 7, 0.6), on: 1 - rise(T, 108.2, 109.7), top: true });
    }
    if (T > 70.8 && T < 87) for (const [kind, hue, size, h, dir, a, v, t0] of JOY) add1({ kind, hue, size, h: h + (kind === 'whale' ? 14 * sin(T * 0.7 + a) : 0), dir, a: a + dir * run(T, t0 - 2, v) + swing, ph: a * 3 + run(T, t0 - 2, kind === 'whale' ? 2 : kind === 'dragon' ? 3.4 : kind === 'bird' ? 6 : 8.4), on: (T < 70.9 ? 0 : 1) * (1 - rise(T, 84 + 1.8 * noise(t0 * 9 + size), 85 + 1.8 * noise(t0 * 9 + size))), seed: size, crowd: true, solid: 0.42 });
    if (T > 89 && T < 105) for (const [kind, hue, size, h, dir, t0, a0, t1, a1, off, far] of WAR) { const u = go(T, t0, t1), k = u < 1 ? u * u * (1.5 - 0.5 * u) : 1, push = T > t1 ? 0.045 * sin((T - t1) * 2.3) * dir + (t1 < 95 ? 0.42 * rise(T, t1, t1 + 1.3) - 0.5 * rise(T, 94.6, 97) : 0) : 0, moving = T < t1 ? 1 : 0.45; add1({ kind, hue, size, h: h + 6 * sin(T * 5 + size), dir, a: lerp(a0, a1, k) + push, ph: size + (min(T, t1) - t0 + 0.6 * max(0, T - t1)) * 9 * (kind === 'whale' ? 0.35 : 1), on: rise(T, t0, t0 + 0.35) * (1 - rise(T, off - 0.5, off + 0.5)), rough: far ? 0 : 0.02, seed: size, far, solid: far ? 0 : 0.8 }); }
    return o;
  }
  // ---- The pebble's whole part. ----
  const sit = (at, F, lean = 0, roll = 0) => { const R0 = stood(UP, norm(F)), X = [R0[0], R0[3], R0[6]], Z = [R0[2], R0[5], R0[8]]; return { at, R: mul(about(X, -lean), mul(about(Z, roll), R0)) }; };
  // lean: + nods forward (toward where it looks)
  const rollOn = (A, B, u, F, N = UP) => { const at = mid(A, B, u), d = sub(at, A), l = hypot(...d), dir = norm(sub(B, A)); return { at, R: mul(about(norm(cross(N, dir)), l / PR), stood(N, norm(F))) }; };
  const jump = (t, a, b, h) => t <= a || t >= b ? 0 : h * 4 * (t - a) / (b - a) * (1 - (t - a) / (b - a));
  const blink = (T, ...at) => { let k = 1; for (const t of at) k = min(k, 1 - 0.95 * bump(T, t, t + 0.22)); return k; };
  const P0 = [SOUTH[0], FL, SOUTH[2]], LOW = TABS[0].pt(-0.35, -0.86, PR * 0.9), CAM5 = [18, 22, -308];
  const WAIT = { 67.1: [67, 70.9], 87.1: [86.9, 90.6], 95.1: [95.1, 98.7], 98.9: [98.7, 103.4], 104.8: [104.4, 107.3] }; // it stands at its line from cut to cut
  function pebbleAt(T) {
    if (T < 31) return null;
    if (T < 42.7) {
      const cam = norm(sub(CAM5, P0)), F = [cam[0], 0, cam[2]];
      if (T < 39.5) { const look = hold(T, 34.3, 34.8, 35.8, 36.1), hop = jump(T, 36.3, 36.75, 9) + jump(T, 36.95, 37.45, 13), hope = hold(T, 36, 36.4, 38, 38.5), slump = rise(T, 38.1, 39), k = sit([P0[0], P0[1] + hop, P0[2]], [F[0] + 0.5 * look * sin((T - 34.3) * 4.2), 0, F[2]], 0.34 * look - 0.3 * hope + 0.3 * slump, 0.22 * look * sin((T - 34.3) * 4.2) + 0.1 * hope * sin(T * 7)); return { ...k, open: (T < 33.6 ? 0.08 + 1.1 * rise(T, 33, 33.5) : 1.15 - 0.5 * slump) * blink(T, 33.9, 35.5), lid: -0.1 - 0.7 * slump + (T < 34 ? 0.4 : 0), look: [0.5 * look, 0.9 * hope - 0.8 * slump] }; }
      if (T < 40.4) { const u = rise(T, 39.5, 40.38), dir = norm(sub(LOW, P0)), a = lerp(atan2(F[0], F[2]), atan2(dir[0], dir[2]), u); return { ...sit([P0[0], P0[1] + jump(T, 39.55, 40, 6), P0[2]], [sin(a), 0, cos(a)], 0.2 * (1 - rise(T, 40.1, 40.4))), open: 0.7, lid: 0.8 }; }
      const u = go(T, 40.4, 42.7), v = u * u * (1.7 - 0.7 * u), dir = norm(sub(LOW, P0)); return { ...rollOn(P0, LOW, v, dir), open: 0.7, lid: 0.9 };
    }
    for (const p of PENS) if (T >= (WAIT[p.t0]?.[0] ?? p.t0) && T < (WAIT[p.t0]?.[1] ?? p.t1)) { const du = 0.06 / (p.t1 - p.t0), wild = p.rg > 0, k = skate(p.pen, go(T, p.t0, p.t1), du, p.tab, T * (wild ? 1.5 : 1), { face: null, lid: p.kind === 'whale0' ? 0.9 - 1.1 * rise(T, 45, 46) : wild ? 0.95 : -0.05, open: p.kind === 'whale0' ? 0.8 + 0.5 * rise(T, 45, 46) : wild ? 0.85 : 1.1 }); if (p.kind === 'bird' && p.tab === 3) k.lid = -0.5; k.on = p.tab; return k; }
    const rest = (tab, u, v, F, lean = 0, o = {}) => { const B = TABS[tab], N = B.N, at = B.pt(u, v, PR * 0.93 + (o.hop || 0)), R0 = stood(N, F), X = [R0[0], R0[3], R0[6]], Z = [R0[2], R0[5], R0[8]]; return { at, R: mul(about(X, -lean), mul(about(Z, o.roll || 0), R0)), open: 1, lid: 0, on: tab, ...o }; };
    const from = (p, tab) => { const q = p.pen(1); return q.p; }, uv = (p, tab) => { const B = TABS[tab], [x, y] = from(p); return [PENS[0].dir * x * 1.24, (y - 0.42) * B.w * 1.24 / B.h]; };
    if (T < 54.5) { // dizzy, then it sees what it has done
      const [u0, v0] = uv(PENS[0], 0), w = rise(T, 47.5, 48.5), u = lerp(u0, -0.12, w), v = lerp(v0, -0.66, w), turn1 = rise(T, 48.9, 49.8), a = PI + turn1 * 2.95, up = rise(T, 49.3, 50.6), back = rise(T, 53.4, 54.4), q = PENS[1].pen(0).p; const k = rest(0, lerp(u, q[0] * 1.24, back), lerp(v, (q[1] - 0.42) * 158 * 1.24 / 122, back), [sin(a), 0, cos(a)], -0.62 * up * (1 - back), { roll: 0.35 * sin((T - 47.4) * 9) * (1 - rise(T, 47.6, 48.8)) + 0.16 * sin(T * 5) * hold(T, 51.6, 52, 53.2, 53.6), hop: jump(T, 51.9, 52.35, 9) + jump(T, 52.5, 53, 13) + jump(T, 53.5, 54.3, 10), open: 1.25 * blink(T, 48.3, 50.9), lid: -0.1 }); return k;
    }
    if (T < 67.1) { if (T < 64.5) { const [x, y] = PENS[1].pen(1).p, h = T; return rest(0, x * 1.24, (y - 0.42) * 158 * 1.24 / 122, [sin(0.5 + 0.5 * rise(T, 62, 63.5)), 0, cos(0.5)], -0.4, { hop: jump(T, 61.4, 61.8, 10) + jump(T, 61.95, 62.45, 14) + jump(T, 62.7, 63.2, 12), open: 1.2 }); } const e0 = PENS[1].pen(1).p, A = TABS[0].pt(e0[0] * 1.24, (e0[1] - 0.42) * 158 * 1.24 / 122, PR * 0.93), q = TABS[1], B = add(add(q.at, q.U, PENS[2].pen(0).p[0] * 1.24 * q.w / 2), q.N, PR), u = go(T, 64.5, 67); const k = rollOn(A, B, u, sub(B, A)); k.at[1] += abs(sin(u * PI * 3)) * 16 * (1 - 0.4 * u); if (u < 0.3) k.on = 0; else if (u > 0.55) k.on = 1; return { ...k, open: 1.1 }; }
    if (T < 77.4) { const q = TABS[2], a = T * 1.9, r = 0.52, R1 = 0.5 + 0.1 * sin(T); const at = q.pt(r * cos(a), R1 * sin(a), PR * 0.93), F = add(q.U.map(x => -x * sin(a)), q.V, cos(a)); return { at, R: mul(about(q.N, T * 5), stood(q.N, F)), open: 1.15, lid: -0.1, on: 2 }; }
    if (T < 86.9) { // it runs into the key
      const A = [34, FL, -176], B = [7, 39, -27], u = go(T, 77.4, 78.7); if (T < 78.7) { const k = rollOn(A, B, u * u * (1.5 - 0.5 * u), sub(B, A)); k.at[1] = lerp(FL, 39, rise(u, 0.55, 1)); return { ...k, open: 1 }; }
      const C = [21, 24, -56], v = go(T, 78.7, 79.4), at = mid(B, C, rise(v, 0, 1)); at[1] += jump(T, 78.7, 79.4, 16); const see = rise(T, 79.6, 80.4), dread = rise(T, 82.6, 84.2), run1 = go(T, 86, 86.9), cam = [-0.5, 0, -0.86], F = see && T < 83.6 ? [0.3, 0, 0.9] : cam, aa = lerp(atan2(-0.5, -0.86), atan2(0.3, 0.9), see * (1 - rise(T, 82.8, 83.6))), k = sit(at, [sin(aa), 0, cos(aa)], T < 83.2 ? -0.45 * see : -0.2 - 0.25 * dread, 0.14 * sin(T * 6) * hold(T, 79.8, 80.2, 81.6, 82.2)); k.at = add(k.at, [-50 * run1 * run1, 4 * sin(run1 * 9), -74 * run1 * run1]); return { ...k, open: 1 + 0.35 * dread, lid: -0.15 * dread + 1.2 * rise(T, 85.3, 85.7), look: [0, 1] };
    }
    if (T < 95.1) return rest(0, 0.5, 0.35, [sin(0.6), 0, cos(0.6)], -0.25, { hop: T < 92 ? jump(T, 90.6, 91, 9) + jump(T, 91.2, 91.7, 12) : jump(T, 92.5, 93, 14), lid: 0.8 });
    if (T < 98.9) return rest(3, 0, 0, [sin(2.7), 0, cos(2.7)], 0, { lid: 0.9 });
    if (T < 104.8) { const a = 2.7 + PI * rise(T, 103.9, 104.5); const e0 = PENS[5].pen(1).p, w = rise(T, 103.4, 104.1); return rest(3, lerp(e0[0] * 1.24, 0.1, w), lerp((e0[1] - 0.42) * 120 * 1.24 / 92, 0.05, w), [sin(a), 0, cos(a)], 0.1, { lid: 0.5 - 1.1 * rise(T, 103.8, 104.6) }); }
    // the last one, and the dark
    const b = uv(PENS[6], 3), q = PENS[6].pen(1).p, back = rise(T, 109, 110), x = lerp(q[0] * 1.24, 0, back), y = lerp((q[1] - 0.42) * 120 * 1.24 / 92, -0.1, back), a = 2.7 + PI * rise(T, 107.4, 110), seeIt = hold(T, 112.6, 113.4, 114.6, 115.2), awe = rise(T, 114.4, 115.2), sh = T > 116 ? 0.05 * sin(T * 11) * hold(T, 116.4, 117.4, 119, 119.3) : 0;
    const g = rise(T, 111.4, 118.6); return rest(3, x, y, [sin(a) + 0.4 * seeIt * sin((T - 112.6) * 3), 0, cos(a)], 0.18 * hold(T, 109, 110, 112, 112.6) + 0.42 * seeIt - 0.12 * awe, { roll: 0.16 * seeIt * sin((T - 112.6) * 3) + sh, open: (T < 112 ? lerp(1, 0.55, rise(T, 108.6, 110)) : 0.55 + 0.75 * rise(T, 112.3, 113)) * blink(T, 110.8, 114.1), lid: T < 112.6 ? -0.6 * (1 - rise(T, 111.6, 112.5)) : 0, glow: g, skin: 1 - go(T, 119.3, 120.2), look: [0.5 * seeIt, -0.7 * seeIt] });
  }
  // ---- Everything together at T. ----
  const SKINT = 119.3; // the grey breaks
  function hallState(T) {
    const lit = litAt(T), o = oilAt(T), key = { at: [0, fallY(T), 0], R: turn(T < 10.2 ? 0.16 * sin(T * 2.2) * (1 - go(T, 9.4, 10.2)) : 0.05 * thud(T, 10.2, 0.8), keyYaw(T), 0), s: KS, lit: T < 10.2 ? 0.5 : T < 90 ? 0.5 + 0.5 * rise(T, 11.6, 12.9) : T < 110 ? 1 - 0.98 * rise(T, 98.5, 102.5) : 0.02 + 0.98 * rise(T, 122.6, 124.4), oil: o && T < 112 ? rise(T, 101.5, 104.5) : T < 124 && T > 100 ? 1 - rise(T, 121.8, 123.4) : 0 };
    const s = { lit, key, drawings: drawingsAt(T), pebble: pebbleAt(T), tabs: [0, 0, 0, 0], tabOil: [0, 0, 0, 0], cuts: [[], [], [], []], veils: [], rays: [], lamps: [], chips: [] };
    s.shaft = T < 82 ? 1 : T < 110 ? 1 - rise(T, 84.5, 100) : 0; s.crack = T < 81.6 ? 1 : T < 110 ? 1 - rise(T, 81.6, 84.4) : rise(T, 123, 124.6);
    const g = gemC(key), born = rise(T, 54, 55.2);
    s.tabs = TABS.map((t, i) => { const a = [rise(T, 38.8, 40.4), rise(T, 54.4, 56.4), rise(T, 54.8, 56.8), rise(T, 55.2, 57.2)][i], off = [[93.6, 95.2], [97, 98.4], [98.7, 100], [107.6, 109.4]][i]; return T < 110 ? a * (1 - rise(T, ...off)) : rise(T, 121.2, 123); });
    s.tabOil = TABS.map((t, i) => { const off = [[93.8, 95.6], [97.4, 99], [99, 100.6], [108, 110]][i]; return T < 120 ? 0.92 * rise(T, ...off) * (i === 3 ? 0.5 : 1) : 0.92 * (1 - rise(T, 120.8, 122.4)) * (i === 3 ? 0.5 : 1); });
    TABS.forEach((t, i) => { const k = s.tabs[i] * (T < 110 ? born * (1 - rise(T, 97, 101)) : 0); if (k > 0.01) { const b = add(t.at, t.N, -8), d = sub(b, g), w = T > 78.7 && T < 84 ? knock(T) - 1.75 * rise(T, 81, 84) : 0; s.rays.push({ tab: i, a: g, b: w ? add(g, app(turn(0, w, 0), d)) : b, col: HUE[t.hue].s[2], on: 0.85 * k }); } });
    // the ray of the ride: on the pebble, where it does nothing, then on past it to the tablet
    if (T >= R1 && T < 58) { const on = 1 - rise(T, 54.6, 56.4), u = rise(T, 37.6, 39.4), e = mid(add(P0, [-3, 6, -10]), add(TABS[0].pt(0.1, -0.55), TABS[0].N, 2), u); s.rays.push({ ...(T < 39.5 ? { over: 1 } : { tab: 0 }), a: [-62, 134, -690], b: e, w0: 2.4, w1: 2.4, col: HUE.cyan.s[2], on: on }); s.lamps.push({ at: add(e, [-6, 8, -16]), col: HUE.cyan.s[2], power: 0.55 * on, reach: 30 }); }
    for (const p of PENS) { if (T < p.t0 || T > p.t1 + 9) continue; const d = { kind: p.kind, dir: p.dir, ph: p.kind === 'bird' ? 0.9 : 0.6, hue: TABS[p.tab].hue, on: 1, u: p.pen(go(T, p.t0, p.t1)).u, rough: p.rg, seed: p.t0, size: 1, lit: s.tabs[p.tab] }, later = PENS.find(q => q.tab === p.tab && q.t0 > p.t0), k = later ? 1 - rise(T, later.t0 - 0.9, later.t0 + 0.2) : 1; if (k > 0.01) s.cuts[p.tab].push({ d, k });
      const big = s.drawings.find(q => q.hue === d.hue && q.u !== undefined && (q.kind === p.kind || p.kind === 'whale0')); if (big && T < p.t1 + 1.6 && p.kind !== 'bird') s.veils.push({ tab: p.tab, d: big, a: rise(T, p.t0, p.t0 + 0.5) * (1 - rise(T, p.t1 + 0.6, p.t1 + 1.6)) * big.on });
      for (let k0 = ceil((T - 1.5) / 0.08); k0 <= T / 0.08; k0++) { const t = k0 * 0.08; if (t < p.t0 || t > p.t1) continue; const q = p.pen(go(t, p.t0, p.t1)); if (q.hop > 0.1) continue; s.chips.push({ at: q.at, N: TABS[p.tab].N, t0: t, hue: TABS[p.tab].hue, n: p.rg ? 5 : 3, seed: k0 }); } }
    if (o) { s.dark = G => o.base > 1.04 ? 1 : G.foot[1] > 400 ? rise(oilK(o, G.ang), 0.05, 0.3) : rise(oilK(o, G.ang), 0.55, 1); s.over = (c, P) => oilWall(c, P, o, seen.x1, seen.y1); }
    if (T > 98.7 && T < 124.4) s.extra = (out, B) => oilFloor(out, B.c1, B.P1, { c: T3, T, r: a => moundR(T)[0] * (1 - 0.0 * cos(a)), H: moundH(T)[0], lift: T > 106 ? a => 1 - 0.8 * max(0, cos(turnTo(a, 2.7 + PI))) ** 1.5 : null }, B);
    if (T > 110 && s.pebble) { const k = s.pebble.glow, a = add(s.pebble.at, [0, 4, 0]); s.lamps.push({ at: add(a, [sin(2.7 + PI) * 26, 14, cos(2.7 + PI) * 26]), col: '#ffdf9e', power: 1.5 * k, reach: 34 + 60 * rise(T, 119.3, 122) }); }
    if (T > SKINT) s.pebble = null; if (T > 98 && T < 111) s.lamps.push({ at: add(TABS[3].at, [-10, 46, 60]), col: HUE.green.s[2], power: 0.55 * s.tabs[3], reach: 60 }); return s;
  }
  // ---- The diamond: the same stone, turned by nobody, lit by itself. ----
  function diamond(c, P, T, at, B) {
    const k = rise(T, 119.3, 121.4), R = mul(stood(UP, [sin(2.7 + PI), 0, cos(2.7 + PI)]), turn(0.1, 0.2 * sin((T - 119.3) * 0.7), 0.05 * sin(T))), G = diamondAt(at, R, PR * 1.12), rain = ['#7fe9ff', '#ff9bd2', '#ffd984', '#9cf5c9', '#c6adff'];
    const q = P.proj(at), m = q ? P.f / q[2] : 0; if (q) lay(c, () => { glow(c, q[0], q[1], min(1500, m * (40 + 70 * k)), '#ffd58a', 0.5 * k); for (let i = 0; i < 22; i++) { const a = i / 22 * tau + 0.3 * noise(i) + (T - 119) * 0.05, l = m * (60 + 130 * noise(i + 3)) * k, w = 0.02 + 0.05 * noise(i + 9), g = c.createRadialGradient(q[0], q[1], m * 8, q[0], q[1], max(m * 9, l)); g.addColorStop(0, rgba(rain[i % 5], 0.2 * k)); g.addColorStop(1, rgba(rain[i % 5], 0)); c.fillStyle = g; c.beginPath(); c.moveTo(q[0], q[1]); c.arc(q[0], q[1], l, a - w, a + w); c.closePath(); c.fill(); } });
    SHEEN = { at: add(at, [-40, 60, -20]), col: [255, 244, 220], amb: 0.5 }; G.hue = { s: HUE.plain.s, n: [[92, 104, 176], [158, 176, 232], [236, 240, 255], [255, 252, 240]] }; glassDraw(c, P, G, { lit: 0.5, pale: 0.3, halo: 0.3 });
    // Each facet keeps a little of its own colour.
    lay(c, () => { G.F.forEach((f, i) => { const v = G.V[f.v[0]]; if (dot(f.n, sub(P.pos, v)) <= 0) return; const p = f.v.map(j => P.proj(G.V[j])); if (p.every(Boolean)) poly(c, p, rgba(rain[i % 5], 0.1 + 0.3 * noise(i * 3))); }); });
    eyes(c, P, { at, R, open: 1.15 * blink(T, 121.6), lid: 0, look: [0, 0.6], glow: 0 }, PR * 1.1);
  }
  // The grey skin flies off in its own pieces.
  function crumbs(c, P, T, at, R) { const M = pebbleM(), t = T - SKINT; if (t < 0 || t > 2) return; const I = []; M.F.forEach((f, i) => { const n = app(R, f.n), v = n.map((x, k) => x * (dot(n, sub(P.pos, at)) > 0 ? 24 : 46) * (1 + noise(i)) + 20 * (noise(i * 3 + k) - 0.5)), o = [v[0] * t, v[1] * t + 22 * t - 70 * t * t, v[2] * t], sp = turn(t * 5 * (noise(i + 5) - 0.5), t * 5 * (noise(i + 6) - 0.5), 0), m = [0, 1, 2].map(k => f.v.reduce((s, j) => s + M.V[j][k], 0) / f.v.length), q = f.v.map(j => add(add(add(at, app(R, m), PR), o), app(sp, app(R, sub(M.V[j], m))), PR * 1.05)), p = q.map(P.proj); if (p.every(Boolean)) I.push([p[0][2], p, i]); }); I.sort((a, b) => b[0] - a[0]); for (const [, p, i] of I) poly(c, p, rgba(i % 3 ? '#77757f' : '#a59c90', 1 - rise(t, 1.2, 2)), rgba('#ffe7b8', 0.5 * (1 - t / 2)), 1.5); }
  // The dark closes over the lens like a pupil of oil, and breaks.
  function pupil(c, P, T, at, X, Y) {
    const q = P.proj(at); if (!q || T < 115.6 || T > 121.4) return; const m = P.f / q[2], t = T - 119.15, big = hypot(X, Y) * 1.25, r = lerp(big, m * 15, rise(T, 115.6, 118.3) ** 0.8) * (1 - 0.3 * rise(T, 118.3, 119.1)), rim = i => r * (1 + 0.13 * sin(i * 0.9 + T * 1.1) + 0.08 * sin(i * 2.3 - T * 1.6)), n = 40, ring = k => list(n, i => { const a = i / n * tau, l = rim(i / n * tau * 3.0 - 0 * k) + k; return [q[0] + l * cos(a), q[1] + l * sin(a)]; });
    if (t < 0) { c.save(); c.beginPath(); c.rect(-X - 90, -Y - 90, 2 * X + 180, 2 * Y + 180); ring(0).reverse().forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); const g = c.createRadialGradient(q[0], q[1], r, q[0], q[1], r + 420); g.addColorStop(0, '#2a2038'); g.addColorStop(0.16, '#0c0916'); g.addColorStop(1, '#040309'); c.fillStyle = g; c.fill('evenodd'); c.restore(); const A = ring(7), C = ring(20); A.push(A[0]); C.push(C[0]); line(c, C, rgba('#5b4f8c', 0.5), 12); line(c, A, rgba('#ffe2ac', 0.55), 4); return; }
    // broken into plates that leave past the lens, light between them
    for (let j = 0; j < 3; j++) for (let i = 0; i < 11; i++) { const a0 = (i + 0.5 * (j % 2)) / 11 * tau, a1 = a0 + tau / 11, r0 = m * 11 + (j ? [0, 260, 620][j] : 0), r1 = [m * 11 + 260, 620, big + 300][j], out1 = (t * (420 + 500 * noise(i + j * 20)) + 900 * t * t) * (0.7 + 0.4 * j), am = (a0 + a1) / 2, C = [q[0] + cos(am) * ((r0 + r1) / 2 + out1), q[1] + sin(am) * ((r0 + r1) / 2 + out1)], sp = t * 1.6 * (noise(i * 3 + j) - 0.5), k = 0.985 * (1 - 0.22 * t); const pts = [[r0, a0], [r1, a0], [r1, a1], [(r0 + r1) / 2, a1 + 0.06 * (noise(i + j) - 0.5)], [r0, a1]].map(([l, a]) => { const x = q[0] + l * cos(a) - (q[0] + cos(am) * (r0 + r1) / 2), y = q[1] + l * sin(a) - (q[1] + sin(am) * (r0 + r1) / 2); return [C[0] + (x * cos(sp) - y * sin(sp)) * k, C[1] + (x * sin(sp) + y * cos(sp)) * k]; }); if (Math.min(...pts.map(p => abs(p[0]))) > X + 60 || Math.min(...pts.map(p => abs(p[1]))) > Y + 60) continue; poly(c, pts, fade(c, q[0], q[1], C[0], C[1], '#3a2d4c', '#0e0a19', '#05040b'), rgba('#ffdf9f', 0.75), 3); }
  }

  // ---- Cameras: [from, to, where it is, where it looks]. ----
  const tabCam = (i, back, up, far1, h, side = 0) => { const t = TABS[i], F0 = [sin(t.yaw), 0, cos(t.yaw)], S = [cos(t.yaw), 0, -sin(t.yaw)], p = add(add(add(t.at, F0, -back), S, side), UP, up), q = add(add(t.at, F0, far1), UP, h); return [...p, ...q]; };
  const rc = rideCam(R1 - 0.001), GEM0 = at3(KEYAT, turn(0, 0, 0), KS, [0, GEMY, 0]), bullA = T => 0.02 + run(T, 62.3, 0.46, 1.1);
  const CAMS = [
    [0, route([[6.8, [26, 16, -196, 4, 560, 10]], [8.6, [25, 16, -192, 0, 420, 0]], [10.2, [22, 20, -186, 0, 92, 0]], [11.4, [16, 34, -168, 0, 84, 0]], [12.6, [-8, 92, -118, 8, 98, 0]], [13.5, [-62, 112, -22, 150, 92, 0]], [14.3, [70, 104, 0, 430, 78, 0]], [15, [372, 77, 0, 700, 76, 0]]])],
    [31, route([[R1, [...rc.p, ...rc.q]], [32.4, [-6, 62, -404, -28, 44, -252]], [33.8, [...CAM5, -27, 42, -250]], [37.4, [13, 17, -300, -27, 42, -250]], [39.5, [10, 19, -306, -30, 42, -250]]])],
    [39.5, route([[39.5, [32, 24, -322, -32, 42, -246]], [42.7, [6, 40, -308, -84, 48, -180]]])],
    [42.7, route([[42.7, [-128, 62, -268, -84, 26, -160]], [45, [-112, 72, -284, -76, 62, -60]], [47.5, [-96, 76, -300, -50, 150, 200]]])],
    [47.5, route([[47.5, [-92, 30, -262, -82, 34, -160]], [49.4, [-90, 30, -262, -80, 40, -150]], [51, [-96, 24, -258, -40, 180, 120]], [54.2, [-108, 30, -274, 30, 215, 200]]])],
    [54.2, route([[54.2, [-92, 96, -292, -40, 138, 300]], [58, [-88, 92, -284, -36, 146, 300]], [61.4, [-84, 88, -276, -30, 150, 300]]])],
    [67, route([[67, tabCam(1, 88, 46, 200, 34, -22)], [70.9, tabCam(1, 118, 56, 320, 150, 4)]])],
    [70.9, T => { const u = go(T, 70.9, 77.4), a = lerp(3.5, 6.1, u), r = lerp(160, 120, u); return [-r * sin(a), lerp(104, 128, rise(u, 0, 1)), -r * cos(a), 330 * sin(a), lerp(222, 236, u), 330 * cos(a)]; }],
    [77.4, route([[77.4, [58, 30, -246, 14, 56, 0]], [78.7, [50, 32, -196, 4, 74, 0]], [80, [36, 24, -172, -6, 150, 60]], [82.2, [28, 22, -168, -14, 190, 80]]])],
    [82.2, route([[82.2, [22, 30, -84, 4, 600, 0]], [84.1, [26, 34, -92, 6, 560, 0]]])],
    [84.1, route([[84.1, [36, 38, -146, 20, 46, -50]], [86.9, [30, 36, -128, 16, 50, -50]]])],
    [86.9, route([[86.9, tabCam(0, 118, 46, 300, 70, -20)], [90.6, tabCam(0, 150, 60, 420, 140, -6)]])],
    [90.6, route([[90.6, [-150, 70, -210, 130, 190, 330]], [92.4, [-140, 74, -190, 170, 185, 320]], [95.1, [-120, 80, -180, 220, 190, 300]]])],
    [95.1, route([[95.1, tabCam(2, 104, 46, 260, 50, 14)], [98.7, tabCam(2, 150, 62, 400, 150, 0)]])],
    [98.7, route([[98.7, tabCam(3, 128, 52, 360, 120, 0)], [100.6, tabCam(3, 172, 62, 420, 170, 0)], [104.4, tabCam(3, 186, 70, 420, 180, 0)]])],
    [104.4, route([[104.4, tabCam(3, 116, 48, 320, 96, 8)], [107.4, tabCam(3, 104, 42, 320, 104, 4)], [109.8, tabCam(3, 92, 30, 260, 70, 0)]])],
    [109.8, route([[109.8, tabCam(3, 92, 30, 40, 30, 0)], [113, tabCam(3, 74, 22, 30, 29, -4)], [118.6, tabCam(3, 62, 17, 30, 24, 0)], [121, tabCam(3, 66, 18, 30, 27, 2)], [123, tabCam(3, 120, 40, 60, 46, -30)], [124.6, [-10, 64, 236, 22, 130, 20]], [126.9, [-30, 50, 190, 6, 560, 0]]])]
  ];
  function hallCam(T) { let i = CAMS.length - 1; while (i > 0 && T < CAMS[i][0]) i--; if (T >= 61.4 && T < 67) { const u = rise(T, 61.4, 63.6), a = bullA(T) - 0.04, w = wallAt(a, 235), A = CAMS[5][1](61.4), p = [lerp(-84, -40, u), lerp(88, 84, u), lerp(-276, -96, u)]; return [...p, ...mid(A.slice(3), w, u)]; } return CAMS[i][1](T); }
  function inside(c, T, X, Y) {
    const q = hallCam(T), sh = 1.6 * thud(T, 10.2, 0.8) + 1.4 * thud(T, 78.7, 0.6) + 2.2 * thud(T, 92.4, 0.8) + 1.8 * thud(T, 119.2, 0.8), P = aim([q[0], q[1] + sh, q[2]], [q[3], q[4] + sh, q[5]], 0, { near: 4 }), s = hallState(T), ex1 = s.extra; s.extra = ex1 ? (out, B) => { B.c1 = c; B.P1 = P; ex1(out, B); } : null;
    if (T < 31) { s.pebble = null; s.lamps.push({ at: [-30, 130, -70], col: '#cdd8ff', power: 0.5 * rise(T, 9.6, 10.8), reach: 60 }); const a = 1.571, rA = wallR(a, 76); s.wall = () => { const arch = list(22, i => { const t = i / 22 * tau, k = 1 + 0.16 * sin(t * 5 + 1); return [rA * 0.965, 76 + 60 * k * sin(t), 52 * k * cos(t)]; }); flat(c, P, arch, '#05040b'); }; if (T > 12.6) { const u = rise(T, 12.7, 13.9), g = gemC(s.key), e = [rA * 1.5, 72, 0]; s.rays.push({ a: g, b: mid(g, e, u), w0: 1.6, w1: 2, col: '#e9ecff', on: 0.95 }); s.lamps.push({ at: mid(g, [rA - 60, 76, 0], u), col: '#dfe4ff', power: 0.5 * u, reach: 60 }); } }
    const at = T > 119 ? pebbleAt(min(T, 120.2)).at : null, lift = at ? add(at, UP, 10 * rise(T, 120.2, 122)) : null; if (T > SKINT) s.after = (_, P1, B) => { diamond(c, P, T, lift, B); };
    if (T > 123) { const u = rise(T, 123, 124.2), v = rise(T, 124.1, 125.6), g = gemC(s.key); s.rays.push({ a: lift, b: mid(lift, g, u), w0: 3.4, w1: 3, col: '#ffe0a0', on: 0.95 }); if (v > 0) s.rays.push({ a: g, b: mid(g, [4, TOP + 30, -4], v), w0: 4, w1: 9, col: '#ffe9bc', on: 0.95 }); s.lamps.push({ at: g, col: '#ffe4b0', power: 1.1 * u, reach: 150 }); }
    if (T > 92.2 && T < 95) { const a0 = s.after; s.after = (...z) => { a0?.(...z); splash(c, P, T - 92.35); }; }
    hallScene(c, P, T, X, Y, s);
    if (T > 10.2 && T < 13) for (let i = 0; i < some(26); i++) { const t = (T - 10.2) * (0.5 + 0.5 * noise(i)), a = noise(i + 4) * tau, r = 24 + 52 * (1 - exp(-t * 2)), p = P.proj([r * cos(a), 30 + 12 * t * noise(i + 2), r * sin(a)]); if (p && p[2] > 20) billow(c, dustP[i % 2](), p[0], p[1], min(400, P.f / p[2] * (9 + 15 * t)), 0.42 * (1 - rise(t, 0.3, 1.5)), i); }
    if (T > SKINT - 0.1 && at) crumbs(c, P, T, at, pebbleAt(SKINT).R); if (at || T > 115) pupil(c, P, T, pebbleAt(min(T, 119.2)).at, X, Y);
    const f = T < 8 ? 1 - rise(T, 6.8, 7.6) : T > 126 ? rise(T, 126.2, 126.95) : 0; if (f > 0) { c.fillStyle = rgba(T < 8 ? '#020206' : '#fff3d6', f); c.fillRect(-X - 90, -Y - 90, 2 * X + 180, 2 * Y + 180); }
  }
  // The dark is thrown back: heavy gobs tear off the curtain, drag their strings after them and fall.
  function splash(c, P, t) {
    if (t < 0 || t > 2.5) return; const I = []; for (let i = 0; i < 7; i++) { const a = 0.3 + 0.85 * noise(i * 1.3), h0 = 110 + 250 * noise(i + 3), w = wallAt(a, h0), d = [-sin(a), 0, -cos(a)], v = 40 + 90 * noise(i + 8), sx = 70 * (noise(i + 5) - 0.2), up = 30 + 90 * noise(i + 6), at = s => [w[0] + d[0] * (14 + v * s) + cos(a) * sx * s, w[1] + up * s - 150 * s * s, w[2] + d[2] * (14 + v * s) - sin(a) * sx * s], p = at(t), sink = unit((p[1] + 24) / 70); if (sink <= 0) continue; I.push({ i, sink, q: P.proj(p), b: P.proj(at(max(0, t - 0.16))), root: P.proj(at(0)), r: 24 + 34 * noise(i + 9) ** 1.3 }); }
    for (const { i, q, b, root, r, sink } of I.filter(o => o.q && o.b && o.root).sort((x, y) => y.q[2] - x.q[2])) {
      const R = P.f / q[2] * r * min(1, t * 6) * sink, dx = q[0] - b[0], dy = q[1] - b[1], l = hypot(dx, dy) || 1, an = atan2(dy, dx), st = 1 + min(0.9, l / (R * 2.2 + 1)), str = 1 - 0.8 * rise(t, 0.4, 1.7);
      if (str > 0) { const nx = -dy / l, ny = dx / l, m = [(q[0] + root[0]) / 2, (q[1] + root[1]) / 2 + R]; c.fillStyle = '#0c0917'; c.beginPath(); c.moveTo(root[0] + nx * R * 0.12 * str, root[1] + ny * R * 0.12); c.quadraticCurveTo(m[0] + nx * R * 0.3 * str, m[1] + ny * R * 0.3 * str, q[0] + nx * R * 0.7, q[1] + ny * R * 0.7); c.lineTo(q[0] - nx * R * 0.7, q[1] - ny * R * 0.7); c.quadraticCurveTo(m[0] - nx * R * 0.3 * str, m[1] - ny * R * 0.3 * str, root[0] - nx * R * 0.12 * str, root[1] - ny * R * 0.12); c.closePath(); c.fill(); c.strokeStyle = 'rgba(122,108,190,0.5)'; c.lineWidth = max(1, R * 0.1); c.beginPath(); c.moveTo(root[0], root[1]); c.quadraticCurveTo(m[0], m[1], q[0], q[1]); c.stroke(); }
      const ux = cos(an), uy = sin(an), L = list(18, k => { const f = k / 18 * tau, w = R * (1 + 0.17 * sin(f * 2 + i) + 0.11 * sin(f * 3 - i * 2 + t * 3)), x = cos(f) * w * (cos(f) < 0 ? st * 1.5 : st), y = sin(f) * w / sqrt(st) * (cos(f) < 0 ? 0.8 : 1); return [q[0] + x * ux - y * uy, q[1] + x * uy + y * ux]; });
      const gr = c.createRadialGradient(q[0] - R * 0.15, q[1] - R * 0.4, R * 0.1, q[0], q[1], R * 1.5); gr.addColorStop(0, '#4a3f74'); gr.addColorStop(0.4, '#17122a'); gr.addColorStop(1, '#05040b'); poly(c, bendy([...L, L[0]], 3), gr, 'rgba(160,146,226,0.45)', max(1, R * 0.06));
      c.strokeStyle = 'rgba(214,206,255,0.75)'; c.lineWidth = max(1.2, R * 0.12); c.lineCap = 'round'; c.beginPath(); c.arc(q[0], q[1], R * 0.62, 3.7, 4.8); c.stroke();
    }
  }
  const disc1 = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, tau); c.fill(); };
  const dustP = [0, 1].map(k => lazy(() => puff(k + 3, { hi: '#8d86a8', mid: '#575070', lo: '#211c33' })));

  // ---- Outside: the key comes down on a thread of light; and the end. ----
  const keyWay = route([[0, [34, 470, -800, 1]], [2.6, [16, 360, -690, 1]], [4.4, [4, 215, -450, 1]], [5.6, [1, 110, -345, 0.9]], [6.7, [0, 72, -262, 0.28]]]);
  const camOpen = route([[0, [14, 476, -876, 34, 512, -800]], [2.4, [-2, 340, -790, 14, 416, -690]], [3.8, [-40, 110, -670, 0, 210, -400]], [5.2, [-26, 40, -540, 0, 160, -240]], [6.8, [-4, 74, -395, 0, 110, -240]]]);
  const camEnd = route([[126.9, [-20, 30, -480, 0, 165, -215]], [129.6, [-150, 30, -410, 0, 140, -120]], [131.2, [-205, 34, -268, 0, 92, 0]], [133.6, [-170, 170, -330, 0, 170, 0]], [136, [-96, 345, -345, 0, 330, 0]], [138.4, [-20, 470, -250, 0, 470, 0]], [141.4, [18, 486, -215, 0, 482, 0]], [143.4, [6, 430, -400, 0, 390, 0]], [146.6, [-96, 240, -660, 0, 276, 0]], [150.5, [-152, 180, -706, 0, 286, 0]], [164, [-164, 160, -652, 0, 312, 0]]]);
  function outside(c, T, X, Y) {
    const q = T < 20 ? camOpen(T) : camEnd(T), P = aim(q.slice(0, 3), q.slice(3), 0, { near: 5 }), o = { crack: T < 20 ? 0.9 * rise(T, 5.4, 6.6) : 1 - 0.66 * rise(T, 141.5, 146), ccol: T < 20 ? '#dfe6ff' : '#ffe2a6', back: () => halo(c, P, T, X, Y) };
    if (T < 7) { const k = keyWay(T), key = { at: k.slice(0, 3), R: turn(0.12 * sin(T * 1.3), 0.5 + T * 0.55, 0.16 * sin(T * 1.1 + 1)), s: 0.1 * k[3], lit: 0.9 }, g = gemC(key); o.key = T < 6.72 ? key : null; o.lamps = [{ at: add(g, [0, 0, -14]), col: '#dfe6ff', power: 0.95, reach: 62 }]; o.extra = out => { out.push({ d: away(P, g) + 4, draw: () => lay(c, () => ray(c, P, add(g, [1100, 2600, -2300]), g, 7, 0.7, '#cfdcff', 0.9)) }); }; }
    else {
      const u = go(T, 127.2, 130.1), beamUp = 1 - 0.5 * rise(T, 131, 134); o.extra = out => { out.push({ d: 1, draw: () => {} }); };
      o.after = (_, P1, B, J, rig) => { lay(c, () => {
        // the light runs out of the crack, over the ground to both feet
        for (const s of sides) { const way = [[0, 40, BZ - 76], [s * 12, 8, BZ - 96], [s * 66, 3, BZ - 104], [s * 122, 2, BZ - 40], [s * 112, 2, BZ + 70], [s * 64, 2, -50], [s * 40, 10, -30]], n = 46, pts = []; for (let i = 0; i <= n * u; i++) { const t = i / n * (way.length - 1), j = min(way.length - 2, floor(t)), f = t - j, a = way[max(0, j - 1)], b = way[j], d = way[j + 1], e = way[min(way.length - 1, j + 2)]; const p = P.proj([0, 1, 2].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * f * f + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * f * f * f))); if (p && T < 139) pts.push(p); }
          const dim = 1 - rise(T, 133, 137); if (pts.length > 1 && dim > 0) for (const [w, a, col] of [[30, 0.1, '#ffb84d'], [12, 0.28, '#ffcf7a'], [4, 0.95, '#fff6de']]) { const m = P.f / pts[pts.length >> 1][2]; line(c, pts, rgba(col, a * dim), max(1.2, w * m * 0.55)); } }
        // it climbs the body from lamp to lamp
        const S = [[0, 'Lf'], [1, 'Ls'], [2, 'Lb'], [3, 'Lc'], [4, 'Lv']], run1 = (k, s) => { const l = LAMP.filter(l => l.k === k), m = l.find(l => s * l.p[0] > 1) || l[0]; return m ? rig.point(J, m.b, m.p) : null; };
        for (const s of sides) for (let i = 0; i < 4; i++) { const t0 = LIT0[S[i][1]] + 0.5, t1 = LIT0[S[i + 1][1]] + 0.25, A = run1(S[i][1], s), D = run1(S[i + 1][1], s), k = go(T, t0, t1), out1 = 1 - rise(T, t1 + 0.9, t1 + 2.4); if (!A || !D || k <= 0 || out1 <= 0) continue; const p = P.proj(add(A, [0, 0, -4])), w = add(mid(A, D, k), [0, 0, -4]), z = P.proj(w); if (p && z) { const m = P.f / z[2]; line(c, [p, z], rgba('#ffcf7a', 0.3 * out1), 13 * m); line(c, [p, z], rgba('#fff3d2', 0.9 * out1), 3.4 * m); glow(c, z[0], z[1], min(420, 44 * m), '#ffe0a0', 0.55 * out1 * min(1, k * 7) * (1 - 0.7 * rise(T, t1, t1 + 0.6))); } }
        for (const l of LAMP) { const e = lampOn(l.k, T) * (l.k === 'Lf' || l.k === 'Ls' ? 1 - rise(T, 142.8, 144.4) : 1); if (e < 0.01) continue; const p = rig.point(J, l.b, [l.p[0], l.p[1], l.p[2] - 2]), z = P.proj(p); if (!z) continue; const m = P.f / z[2], g = l.k === 'Lv'; glow(c, z[0], z[1], min(900, m * (g ? 64 : 40) * (1 + 0.7 * rise(T, 141, 144))), g ? '#4dffb0' : '#ffb84a', 0.6 * e); glow(c, z[0], z[1], min(500, m * (g ? 26 : 16)), g ? '#e2fff2' : '#fff2cf', 0.8 * e); }
        if (T > 141.8) beamsOut(c, P, T, J, rig, X, Y); }); };
    }
    outScene(c, P, T, X, Y, o); const f = T < 20 ? rise(T, 6.25, 6.8) : T < 130 ? 1 - rise(T, 126.9, 127.9) : 0; if (f > 0) { c.fillStyle = rgba(T < 20 ? '#020206' : '#fff3d6', f); c.fillRect(-X - 90, -Y - 90, 2 * X + 180, 2 * Y + 180); }
    if (T > 152.6) { // on the lens only a soft ring round each lamp, so the robot stays readable
      const J = rig40().solve(ROB, robPose(T)), v = P.proj(rig40().point(J, 'head', [0, 470, -40])), h = P.proj(rig40().point(J, 'chest', [0, 360, -40])), u = rise(T, 152.8, 160); lay(c, () => { for (const [p, col, r] of [[v, '#3fd79c', 150], [h, '#d98a2c', 210]]) if (p) { glow(c, p[0], p[1], r * (0.6 + 1.5 * u), col, 0.42 * u); } if (v) glow(c, v[0], v[1], 46, '#d8ffe9', 0.8 * u); }); }
  }
  // Its light reaching us: a halo that grows from its chest until the whole frame is gold, rose and green.
  function halo(c, P, T, X, Y) { const u = go(T, 152.8, 161), k = u * u * (3 - 2 * u); if (k <= 0) return; const o = P.proj([0, 330, 0]); if (!o) return; const R = lerp(120, hypot(X, Y) * 1.7, k), g = c.createRadialGradient(o[0], o[1], 0, o[0], o[1], R), A = min(1, u * 3) * 0.92; [[0, '#e9a23f'], [0.22, '#e08a3c'], [0.42, '#c9537c'], [0.62, '#8a3f8c'], [0.82, '#1f7f76']].forEach(([s, col]) => g.addColorStop(s, rgba(col, A * (1 - 0.95 * s * s) * (s > 0.7 ? 0.6 : 1)))); g.addColorStop(1, rgba('#1f7f76', 0)); c.fillStyle = g; c.fillRect(-X - 90, -Y - 90, 2 * X + 180, 2 * Y + 180); }
  // The two great lights over the land.
  function beamsOut(c, P, T, J, rig, X, Y) {
    const on = rise(T, 142, 143.8) * (1 - 0.62 * rise(T, 149.5, 152.6)) * (1 - 0.6 * rise(T, 154, 159)); for (const [A, s, col] of [[rig.point(J, 'head', [0, 476, -30]), sweepA(T)[0], '#a8ffdc'], [rig.point(J, 'chest', [0, 352, -34]), sweepB(T)[0], '#ffd68c']]) {
      const L = 560, w = 0.25, tip = P.proj(A); if (!tip) continue; const end = a => { let k = 1; for (let i = 0; i < 7; i++) { const p = P.proj([A[0] - sin(a) * L * k, A[1] * (1 - k), A[2] - cos(a) * L * k]); if (p && p[2] > 40) return p; k *= 0.74; } return null; }, q = list(7, i => end(s + w * (i / 3 - 1))); if (q.some(p => !p)) continue;
      for (const [f, a] of [[1, 0.1], [0.62, 0.13], [0.3, 0.16]]) { const m = q.map((p, i) => { const t = q[3]; return [t[0] + (p[0] - t[0]) * f, t[1] + (p[1] - t[1]) * f]; }), g = c.createLinearGradient(tip[0], tip[1], q[3][0], q[3][1]); g.addColorStop(0, rgba(col, a * 3.4 * on)); g.addColorStop(0.35, rgba(col, a * 1.3 * on)); g.addColorStop(1, rgba(col, a * 0.25 * on)); poly(c, [[tip[0], tip[1]], ...m], g); } }
  }
  function frameAt(c, c2, T, X, Y) {
    seen = { x0: -X - 4, y0: -Y - 4, x1: X + 4, y1: Y + 4, px: max(0.5, c.canvas.width / (2 * X)), fine: 1 };
    if (T < 6.8 || T >= 126.95) outside(c, T, X, Y); else if (T >= R0 && T < R1) rideScene(c, T, X, Y); else inside(c, T, X, Y);
  }
  const LATER = [WALL, HALL, pebbleM, plinth, stump, RUBBLE, ...dustP, TUBE, RIDEG, rig40, boulder, HG, PLANTS, TOWN, SPIRES];
  // ---- The page. A frame that throws is skipped, not the act; the canvases keep their scale. ----
  function play(stage, ms, t0, rate, frame, end) {
    let told = false; return stage.shoot(ms, (b, c, t) => { const T = t0 + t * rate; b.save(); c.save(); try { frame(b, c, T); } catch (e) { for (const x of [b, c]) { for (let i = 0; i < 64; i++) x.restore(); x.save(); } if (!told) { told = true; root.console?.warn?.('Kiramager: skipped a frame', T.toFixed(2), e); } return; } b.restore(); c.restore(); root.SentaiKeyTurnKit.canvas.cover(T > 1.1 && T < END - 1.6, 1500); }, end);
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
  const READY = [keyMesh, GRID, ...LATER];
  let done1 = 0; const prepare = () => { if (done1 < READY.length) { try { READY[done1](); } catch { /* it is made again where it is used */ } done1++; } };
  async function charge() {
    prepare(); const st = theatre(), { X, Y } = st; let last;
    await play(st, ACT2 * 1000, 0, 1, (b, c, T) => { last = [b, c]; prepare(); frameAt(b, c, T, X, Y); veil(b, c, T, X, Y); }).finished;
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
  themes.kiramager = {
    models: LITE ? 'light' : 'full',
    bench: { covers: true, moments: [3, 9, 13, 18, 22, 26, 30, 35, 40, 44, 50, 57, 61, 65, 70, 75, 80, 85, 90, 95, 100, 106, 113, 120, 126, 132, 138, 144, 150, 156], ready: () => { while (done1 < READY.length) prepare(); } },
    get charge() { return reduced() ? undefined : charge; },
    get flight() { return reduced() ? undefined : flight; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
