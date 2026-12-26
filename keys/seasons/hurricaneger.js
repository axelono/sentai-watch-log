// Hurricaneger (2002) · Nothing But Cloth. Rebuilt by Claude on the modelled kit (2026-12-26), from the plan agreed with
// Axel on 2026-12-20 and 26. Ninjas hide by being ordinary: a calm shopping street is one painted cloth after another, and
// three bored students let the wind take it down. A giant seems to hide in the last house: its shape is on the wall from the
// first frame, and the shop's winged sign (the part) hangs right on its back. When the house is off there is nobody. The shape
// was a shadow; the giant has stood behind us all along, looking at the same street.
// One clock T runs through the three acts. World: a person is 185 tall, the shop fronts stand at z = 0, the street is -z.
// The first shot has one eye, EYE. Every front is a flat picture painted for that eye, so it looks solid from there and
// shows what it is as soon as the camera walks round it.
(function (root) {
  'use strict';
  const { themes, pageLayer, svgEl, lerp, clamp, mix: tint } = root.SentaiKeyTurnKit;
  const { tau, rise, noise, line, poly, disc, fade, glow, theatre, frac, rgba, light, deep, space, model, rig } = root.SentaiKeyTurnKit.canvas;
  const { aim, camera, farPoint, face: flat, seg } = space;
  const { mats, lamps, loft, lathe: lathe0, ball: ball0, tube: tube0, plate: plate0, block: block0, surface, join, move, mirror, over, texture, faces: facesOf, paint, robotRig, robotLook, robot, turn, beams, shine, vec, drawing, sheet, puff, billow, figure } = model;
  const { sin, cos, PI, min, max, floor, ceil, hypot, abs, atan2, sqrt, round } = Math;
  const { add, sub, dot, cross, norm, mix: mid, app, mul } = vec;
  const white = '#ffffff', black = '#000000', sides = [-1, 1];
  const ACT2 = 52, ACT3 = 120, SH = 6.4, END = 182 + SH, RS = 1.6;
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

  // ---- The season key: a four-bladed fan. y runs up from the tip of the blade, its front at -z. ----
  const KEYH = 545, outline = pts => pts.map(([x, y]) => [x - 120, KEYH - y]).reverse();
  const keyArt = lazy(() => drawing(root.SentaiKeys.renderKey('hurricaneger', 'after'), 480, 1090));
  // Its solid: a rim 32 deep, the enamel sunk into it, the fan's blades standing out, so it is a key from every side.
  const BOWZ = 16, BLADEZ = 8;
  const keyMesh = lazy(() => {
    const st = mats.metal('#d2d7dc', { metal: 0.5 }), brass = mats.metal('#eab845', { metal: 0.55 }), dark = mats.metal('#6d7478'), teal = mats.paint('#27696a'), fan = mats.metal('#ffad58', { metal: 0.35 });
    const swirl = (k, n = LITE ? 32 : 56) => list(n, i => { const a = -PI / 2 + i / n * tau, f = (i / n * 4) % 1, r = (84 + 36 * f ** 1.4) * k; return [120 + r * cos(a), 124 + (k < 1 ? 1 : 0) + r * sin(a)]; });
    const vane = r => [[120, 124], [132, 100], [154, 88], [178, 92], [152, 106], [136, 130]].map(([x, y]) => [120 + (x - 120) * cos(r) - (y - 124) * sin(r), 124 + (x - 120) * sin(r) + (y - 124) * cos(r)]);
    const bit = (x0, x1, y0, y1, z) => move(block0(x1 - x0, y1 - y0, 2 * z, brass, { bevel: 0 }), { at: [(x0 + x1) / 2 - 120, KEYH - y1, 0] });
    const slabOf = (pts, z, m) => move(plate0(outline(pts), 2 * z, m, { bevel: 0, fan: true }), { at: [0, 0, -z] }), dot1 = (x, y, r, z, m) => slabOf(list(12, i => [x + r * cos(i / 12 * tau), y + r * sin(i / 12 * tau)]), z, m);
    return join(slabOf(swirl(1), BOWZ, st), slabOf(swirl(0.86), BOWZ + 0.6, teal), ...list(4, i => slabOf(vane(i * PI / 2), BOWZ + 4, fan)), dot1(120, 124, 11, BOWZ + 6, fan), move(block0(40, 78, 26, st, { bevel: 0 }), { at: [0, 283, 0] }), dot1(120, 216, 17, BOWZ + 2, st), dot1(120, 216, 10.5, BOWZ + 4, fan), move(block0(56, 38, 22, dark, { bevel: 0 }), { at: [0, 253, 0] }), bit(114, 158, 290, 536, BLADEZ), bit(96, 114, 290, 326, BLADEZ), ...[98, 90, 98, 90, 98].map((x, i) => bit(x, 114, 348 + 38 * i, 364 + 38 * i, BLADEZ)));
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


  // ---- Cloth. A sheet worked out ahead of its scene: threads that keep their length, pegs that hold until they pop, and air
  // that pushes where it meets the sheet. It is worked out a little in every earlier frame and then only played, so any
  // moment (also backwards) costs the same. ----
  // o: { nu, nv, w, h, x0, y1, z, t0, dur, hz, iter, peg(u, v) -> when that corner of the net lets go (0: it hangs free),
  //      air(p, t, u, v) -> wind there, hit(q, i, old) keeps a point out of what stands behind (q: all points, i: its place), soft }
  function weave(o) {
    const { nu, nv, w, h, x0, y1, z = 0, t0, dur, hz = 24, sub: sb = 3, iter = 5, catchK = 4.2, g = 900, damp = 0.995, loose } = o, n = nu + 1, N = n * (nv + 1), dt = 1 / (hz * sb), film = [], ties = [];
    const p = new Float64Array(N * 3), q = new Float64Array(N * 3), free1 = new Uint8Array(N), when = new Float64Array(N), at = (i, j) => j * n + i, du = w / nu, dv = h / nv;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const k = at(i, j); p[k * 3] = q[k * 3] = x0 + i * du; p[k * 3 + 1] = q[k * 3 + 1] = y1 - j * dv; p[k * 3 + 2] = q[k * 3 + 2] = z; when[k] = o.peg(i / nu, j / nv); }
    const tie = (i, j, a, b, stiff, slack) => { if (a <= nu && a >= 0 && b <= nv) ties.push(at(i, j), at(a, b), hypot((a - i) * du, (b - j) * dv), stiff, slack); };
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { tie(i, j, i + 1, j, 1, 0.25); tie(i, j, i, j + 1, 1, 0.25); tie(i, j, i + 1, j + 1, 0.6, 0.12); tie(i, j, i - 1, j + 1, 0.6, 0.12); tie(i, j, i + 2, j, 0.12, 0.12); tie(i, j, i, j + 2, 0.12, 0.12); }
    let t = t0, turn1 = 0, slack1 = 1; const shot = () => film.push(Float32Array.from(p)); shot();
    const total = ceil(dur * hz);
    function step() {
      for (let s = 0; s < sb; s++) {
        t += dt; if (loose) slack1 = loose(t); for (let k = 0; k < N; k++) free1[k] = t >= when[k] ? 1 : 0;
        for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
          const k = at(i, j), a = k * 3; if (!free1[k]) { q[a] = p[a]; q[a + 1] = p[a + 1]; q[a + 2] = p[a + 2]; continue; }
          const l = at(max(0, i - 1), j) * 3, r = at(min(nu, i + 1), j) * 3, u = at(i, max(0, j - 1)) * 3, d = at(i, min(nv, j + 1)) * 3, ax = p[r] - p[l], ay = p[r + 1] - p[l + 1], az = p[r + 2] - p[l + 2], bx = p[d] - p[u], by = p[d + 1] - p[u + 1], bz = p[d + 2] - p[u + 2];
          let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx; const m = hypot(nx, ny, nz) || 1; nx /= m; ny /= m; nz /= m;
          const vx = (p[a] - q[a]) / dt, vy = (p[a + 1] - q[a + 1]) / dt, vz = (p[a + 2] - q[a + 2]) / dt, W = o.air([p[a], p[a + 1], p[a + 2]], t, i / nu, j / nv), f = ((W[0] - vx) * nx + (W[1] - vy) * ny + (W[2] - vz) * nz) * catchK, side = 0.25 * catchK * 0.3;
          const fx = f * nx + (W[0] - vx) * side, fy = f * ny + (W[1] - vy) * side - g, fz = f * nz + (W[2] - vz) * side;
          for (const [e, acc] of [[0, fx], [1, fy], [2, fz]]) { const c1 = p[a + e], v = clamp((c1 - q[a + e]) * damp + acc * dt * dt, -46, 46); q[a + e] = c1; p[a + e] = c1 + v; }
        }
        for (let r = 0; r < iter; r++) for (let e0 = 0; e0 < ties.length; e0 += 5) {
          const e = (r + turn1) & 1 ? ties.length - 5 - e0 : e0, i = ties[e], j = ties[e + 1], a = i * 3, b = j * 3, x = p[b] - p[a], y = p[b + 1] - p[a + 1], zz = p[b + 2] - p[a + 2], l = hypot(x, y, zz) || 1e-6, L0 = ties[e + 2] * slack1, wi = free1[i], wj = free1[j]; if (!(wi + wj)) continue;
          const k = (l - L0) / l / (wi + wj) * (l > L0 ? ties[e + 3] : ties[e + 4]); if (wi) { p[a] += x * k; p[a + 1] += y * k; p[a + 2] += zz * k; } if (wj) { p[b] -= x * k; p[b + 1] -= y * k; p[b + 2] -= zz * k; }
        }
        turn1++; if (o.hit) for (let k = 0; k < N; k++) if (free1[k]) o.hit(p, k * 3, q, t);
      }
      shot();
    }
    let A = film[0], B1 = A, f = 0; const S = { nu, nv, t0, end: t0 + dur, x0, y1, z, w, h,
      work: ms => { const s = performance.now(); while (film.length <= total) { step(); if (performance.now() - s > ms) break; } return film.length > total; },
      at(T) { const k = clamp((T - t0) * hz, 0, total - 0.001), i = floor(k); while (film.length <= i + 1) step(); A = film[i]; B1 = film[i + 1]; f = k - i; return S; },
      p(u, v) { const x = min(nu - 1e-6, max(0, u * nu)), y = min(nv - 1e-6, max(0, v * nv)), i = floor(x), j = floor(y), a = x - i, b = y - j, k = (j * n + i) * 3, m = k + n * 3, o1 = [0, 0, 0]; for (let e = 0; e < 3; e++) { const s = K => (K[k + e] * (1 - a) + K[k + 3 + e] * a) * (1 - b) + (K[m + e] * (1 - a) + K[m + 3 + e] * a) * b; o1[e] = s(A) * (1 - f) + s(B1) * f; } return o1; },
      knot(i, j) { const k = (j * n + i) * 3; return [0, 1, 2].map(e => A[k + e] * (1 - f) + B1[k + e] * f); } };
    return S;
  }

  // ---- The street, painted. Every front is one picture on one plane, seen from EYE; z says how far a painted thing stands out. ----
  const EYE = [0, 250, -820], SUN = norm([-0.26, 0.66, -0.8]), SANS = '"Arial Black","Helvetica Neue",Arial,sans-serif';
  const L0 = lamps({ sun: { dir: SUN, col: '#fff1d6', power: 0.98 }, amb: 0.5, sky: '#cfe4f0', ground: '#a89c8c', rim: '#fff4e0', env: 0.8, haze: ['#cfe3e2', 1500, 9000, 0.75] });
  const M1 = (c, o) => mats.matte(c, o), blk = (x0, x1, y0, y1, z0, z1, m) => move(block0(x1 - x0, y1 - y0, z1 - z0, typeof m === 'string' ? M1(m) : m, { bevel: 0 }), { at: [(x0 + x1) / 2, y0, (z0 + z1) / 2] });
  // A picture of the plane z, from x0 to x1 and y0 to y1; draw(g, P) paints into it with the world's own measures.
  function fresco(x0, x1, y0, y1, z, res, draw, bare) {
    return texture(ceil((x1 - x0) * res), ceil((y1 - y0) * res), (g, w, h) => {
      g.save(); g.scale(res, res); g.translate(EYE[0] - x0, y1 - EYE[1]); draw(g, camera(EYE, 0, 0, 0, { f: z - EYE[2], near: 6 })); g.restore(); if (bare) return;
      const n = weft(); g.save(); g.globalAlpha = 0.5; g.globalCompositeOperation = 'multiply'; for (let y = 0; y < h; y += 128) for (let x = 0; x < w; x += 128) g.drawImage(n, x, y); g.restore();
    });
  }
  // Threads: over every picture, and what the back of the cloth looks like.
  const weft = lazy(() => texture(128, 128, g => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 64; i++) { g.fillStyle = rgba('#8a7a64', 0.05 + 0.13 * noise(i * 3)); g.fillRect(0, i * 2, 128, 1); g.fillStyle = rgba('#8a7a64', 0.05 + 0.13 * noise(i * 7 + 1)); g.fillRect(i * 2, 0, 1, 128); } }));
  const rawCloth = lazy(() => texture(256, 256, g => { g.fillStyle = '#e4d6b8'; g.fillRect(0, 0, 256, 256); g.globalCompositeOperation = 'multiply'; for (const x of [0, 128]) for (const y of [0, 128]) g.drawImage(weft(), x, y); g.globalCompositeOperation = 'source-over'; g.strokeStyle = rgba('#a88f68', 0.7); g.lineWidth = 2; g.setLineDash([7, 5]); g.strokeRect(5, 5, 246, 246); }));
  const R = (g, P, x0, x1, y0, y1, z, fill) => { const a = P.proj([x0, y1, z]), b = P.proj([x1, y0, z]); if (!a || !b) return; g.fillStyle = typeof fill === 'function' ? fill(a, b) : fill; g.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); };
  const down = (g, ...cs) => (a, b) => { const q = g.createLinearGradient(0, a[1], 0, b[1]); cs.forEach((c, i) => q.addColorStop(i / (cs.length - 1), c)); return q; };
  const words = (g, P, x, y, z, size, text, col, o = {}) => { const a = P.proj([x, y, z]), k = P.f / a[2]; g.save(); g.fillStyle = col; g.font = (o.weight || 900) + ' ' + size * k + 'px ' + SANS; g.textAlign = 'center'; g.textBaseline = 'middle'; if (o.wide) g.fillText(text, a[0], a[1], o.wide * k); else g.fillText(text, a[0], a[1]); g.restore(); };
  const solids = (g, P, ms) => paint(facesOf(g, P, join(...ms), {}, L0));
  const speck = (g, x0, x1, y0, y1, n, cols, seed, r = 2) => { for (let i = 0; i < n; i++) disc(g, lerp(x0, x1, noise(i * 3 + seed)), lerp(y0, y1, noise(i * 7 + seed)), r * (0.5 + noise(i + seed)), cols[i % cols.length]); };
  // Plaster with a little weather in it.
  function wall(g, P, x0, x1, y0, y1, z, c, seed = 1) {
    R(g, P, x0, x1, y0, y1, z, down(g, light(c, 0.1), c, deep(c, 0.08))); for (let i = 0; i < 26; i++) { const x = lerp(x0, x1, noise(i * 3 + seed)), y = lerp(y0, y1, noise(i * 5 + seed)), w = 12 + 70 * noise(i + seed); R(g, P, max(x0, x - w), min(x1, x + w), y, min(y1, y + 3 + 9 * noise(i * 9 + seed)), z, rgba(i % 2 ? deep(c, 0.3) : light(c, 0.4), 0.09)); }
    for (let i = 0; i < 9; i++) { const x = lerp(x0 + 6, x1 - 6, noise(i * 11 + seed)); R(g, P, x, x + 2 + 3 * noise(i), y1 - 40 - 130 * noise(i * 13 + seed), y1, z, rgba(deep(c, 0.45), 0.1)); }
  }
  function win(g, P, x0, x1, y0, y1, o = {}) {
    const f = o.frame || '#e9e2d2', z = o.z ?? 6; R(g, P, x0 - 3, x1 + 12, y0 - 16, y1 + 2, 0, rgba('#2a3038', 0.22)); solids(g, P, [blk(x0 - 6, x0, y0 - 6, y1 + 6, -7, z, f), blk(x1, x1 + 6, y0 - 6, y1 + 6, -7, z, f), blk(x0, x1, y1, y1 + 6, -7, z, f), blk(x0 - 9, x1 + 9, y0 - 9, y0, -15, z, light(f, 0.2))]);
    R(g, P, x0, x1, y0, y1, z, down(g, '#8fb8c4', '#4d7683', '#2f505c')); const w = x1 - x0, h = y1 - y0;
    if (o.lace !== false) for (const [a, b] of [[0, 0.3], [0.7, 1]]) for (let i = 0; i < 5; i++) R(g, P, x0 + w * lerp(a, b, i / 5), x0 + w * lerp(a, b, (i + 0.55) / 5), y0, y1, z, rgba(o.drape || '#f4ead6', 0.75));
    g.save(); const p = P.proj([x0, y1, z]), q = P.proj([x1, y0, z]); g.beginPath(); g.rect(p[0], p[1], q[0] - p[0], q[1] - p[1]); g.clip(); const sw = q[0] - p[0], sh = q[1] - p[1]; poly(g, [[p[0] + sw * 0.1, p[1]], [p[0] + sw * 0.42, p[1]], [p[0] - sw * 0.05, q[1]], [p[0] - sw * 0.37, q[1]]], rgba(white, 0.22)); g.restore();
    R(g, P, (x0 + x1) / 2 - 2, (x0 + x1) / 2 + 2, y0, y1, 2, f); if (h > 90) R(g, P, x0, x1, y0 + h * 0.62, y0 + h * 0.62 + 4, 2, f);
  }
  // A striped awning with a scalloped hem.
  function awning(g, P, x0, x1, y, dz, drop, a, b) {
    const n = round((x1 - x0) / 26), w = (x1 - x0) / n; R(g, P, x0, x1 + 10, y - drop - 34, y, 0, rgba('#20303a', 0.3));
    for (let i = 0; i < n; i++) { const c = i % 2 ? a : b, p = [[x0 + i * w, y, 0], [x0 + (i + 1) * w, y, 0], [x0 + (i + 1) * w, y - drop, -dz], [x0 + i * w, y - drop, -dz]].map(P.proj); poly(g, p.map(q => [q[0], q[1]]), fade(g, 0, p[0][1], 0, p[2][1], light(c, 0.18), c, deep(c, 0.05))); const [, , r, l] = p, m = (l[0] + r[0]) / 2, rr = (r[0] - l[0]) / 2; g.beginPath(); g.moveTo(l[0], l[1] - 0.5); g.lineTo(r[0], r[1] - 0.5); g.lineTo(r[0], r[1] + rr * 0.7); g.arc(m, r[1] + rr * 0.7, rr, 0, PI); g.closePath(); g.fillStyle = deep(c, 0.16); g.fill(); }
  }
  const board = (g, P, x0, x1, y0, y1, z, bg, fg, text, size, o = {}) => { R(g, P, x0 + 4, x1 + 14, y0 - 14, y0, 0, rgba('#20282e', 0.25)); solids(g, P, [blk(x0, x1, y0, y1, z, 0, bg)]); R(g, P, x0 + 5, x1 - 5, y0 + 5, y0 + 7, z, rgba(fg, 0.7)); R(g, P, x0 + 5, x1 - 5, y1 - 7, y1 - 5, z, rgba(fg, 0.7)); words(g, P, (x0 + x1) / 2, (y0 + y1) / 2, z, size, text, fg, { wide: x1 - x0 - 24, ...o }); };
  // A wooden box of fruit on a slope.
  function fruit(g, P, x0, x1, y, z, col, seed) { solids(g, P, [blk(x0, x1, y - 18, y, z, z + 34, '#c89a62')]); const a = P.proj([x0 + 3, y, z]), b = P.proj([x1 - 3, y, z]), k = P.f / a[2], r = 6.6 * k, n = floor((b[0] - a[0]) / (r * 1.7)); for (let j = 2; j >= 0; j--) for (let i = 0; i <= n; i++) { const X = lerp(a[0] + r, b[0] - r, (i + (j % 2) * 0.4) / (n + 0.4)), Y = a[1] - r * 0.6 - j * r * 1.05; disc(g, X, Y, r, deep(col, 0.25)); disc(g, X - r * 0.12, Y - r * 0.14, r * 0.84, tint(col, '#ffffff', 0.1 * noise(i + j * 9 + seed))); disc(g, X - r * 0.35, Y - r * 0.4, r * 0.22, rgba(white, 0.7)); } }
  const people = lazy(() => ({
    grocer: figure('person', { look: { jacket: '#3f7a4a', shirt: '#f4efe2', tie: '#f4efe2', trousers: '#3a4048', cap: '#f0ead8', peak: '#f0ead8' }, drop: ['badge', 'face'] }),
    lady: figure('person', { look: { jacket: '#a85a70', shirt: '#f2dcc8', tie: '#f2dcc8', trousers: '#6a4a5c', hair: '#4a4038' }, drop: ['badge', 'cap', 'face'], tall: 0.92 }),
    cook: figure('person', { look: { jacket: '#f6f1e6', shirt: '#f6f1e6', tie: '#c8402e', lapel: '#e8e0d0', trousers: '#34383e', cap: '#2a4a6a', peak: '#2a4a6a' }, drop: ['badge', 'face'] })
  }));
  const POSE = { offer: { armL: [1.1, 0, 0.2], foreL: [0.7, 0, 0], armR: [0.3, 0, -0.35], foreR: [1.6, 0, 0], head: [0, 0.3, 0.06] }, pick: { chest: [0.32, 0, 0], head: [0.2, 0.2, 0], armR: [1, 0, -0.1], foreR: [0.4, 0, 0], armL: [0.2, 0, 0.2], foreL: [1.3, 0, 0] }, turn1: { chest: [0.12, 0, 0], armL: [0.8, 0, -0.1], foreL: [1, 0, 0], armR: [0.7, 0, 0.1], foreR: [1.3, 0, 0], head: [0.15, 0, 0] } };
  // A stand-in's face: two eyes and a closed smile, the same on painted people and on real ones.
  const calmFace = (g, P, F, place, pose) => { const J = F.solve(place, pose).head, p = v => P.proj(at3(J.a, J.WY, J.s, v)); for (const d of sides) { const q = p([d * 3.5, 13.4, -9.8]); disc(g, q[0], q[1], 1.5 * P.f / q[2] * J.s, '#2a1c18'); } const a = p([-2.6, 6.2, -9.6]), m = p([0, 4.6, -9.9]), b = p([2.6, 6.2, -9.6]); g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(m[0], m[1], b[0], b[1]); g.strokeStyle = '#8a4a40'; g.lineWidth = 1.1; g.stroke(); };
  const paintedMan = (g, P, who, place, pose) => { const F = people()[who]; F.draw(g, P, place, pose, 0, { L: L0, fine: 60 }); if (abs(place.yaw || 0) < 1.2) calmFace(g, P, F, place, pose); };

  // The greengrocer, and a bookshop beyond it. Left of the cleaners, 640 tall.
  function leftFront(g, P) {
    wall(g, P, -760, -300, 0, 640, 0, '#d8b888', 3); wall(g, P, -1260, -760, 0, 640, 0, '#9c5e4c', 8);
    for (let j = 0; j < 40; j++) R(g, P, -1260, -760, 224 + j * 10.5, 225.4 + j * 10.5, 0, rgba('#4a241c', 0.25));
    R(g, P, -744, -316, 0, 204, 0, down(g, '#3a2c22', '#6a4c34', '#4a3626')); for (let i = 0; i < 3; i++) { const y = 60 + i * 44; R(g, P, -736, -324, y, y + 5, 0, '#8a6844'); for (let k = 0; k < 24; k++) { const x = -730 + k * 17; R(g, P, x, x + 12, y + 5, y + 18 + 14 * noise(k + i * 30), 0, ['#c8a040', '#a84a30', '#5a8a48', '#e0d0a0', '#4a6a80'][floor(noise(k * 3 + i) * 5)]); } }
    for (const x of [-640, -520, -400]) { const q = P.proj([x, 176, -10]); line(g, [[q[0], q[1] - 30], [q[0], q[1]]], '#2a2018', 1.5); disc(g, q[0], q[1] + 5, 9, '#fff0c0'); glow(g, q[0], q[1] + 5, 70, '#ffd890', 0.5); }
    paintedMan(g, P, 'grocer', { x: -430, z: -16, yaw: 0.35, scale: 0.98 }, POSE.offer);
    [['#e8622c', -738], ['#d83a34', -664], ['#f0c838', -590], ['#7ab04a', -516], ['#c8508a', -442], ['#f0a03c', -374]].forEach(([c, x], i) => { fruit(g, P, x, x + 62, 66, -14, c, i); fruit(g, P, x, x + 62, 40, -34, tint(c, '#ffe0a0', 0.25), i + 7); }); solids(g, P, [blk(-742, -308, 0, 22, -40, -4, '#8a6a48')]);
    paintedMan(g, P, 'lady', { x: -560, z: -58, yaw: PI - 0.4, scale: 1 }, POSE.pick);
    awning(g, P, -756, -304, 262, 74, 44, '#3f8a5c', '#f4ecd8'); board(g, P, -740, -320, 272, 326, -10, '#f4ead2', '#2f6a48', 'YAOYA · FRESH FRUIT', 34);
    for (const x of [-712, -566, -420]) win(g, P, x, x + 86, 372, 478); solids(g, P, [blk(-726, -324, 346, 354, -44, 0, '#7a6a5a')]); for (let i = 0; i < 23; i++) solids(g, P, [blk(-726 + i * 18, -723 + i * 18, 354, 402, -44, -41, '#8a7a68')]); solids(g, P, [blk(-726, -324, 402, 407, -46, -40, '#7a6a5a')]);
    [['#d86a5a', -690], ['#e8d8b0', -640], ['#5a88a8', -590], ['#e0a050', -470], ['#88a878', -410]].forEach(([c, x], i) => { const p = [[x, 404, -47], [x + 38, 404, -47], [x + 37, 362 - 8 * (i % 2), -47], [x + 1, 362 - 8 * (i % 2), -47]].map(P.proj); poly(g, p, c); poly(g, [p[0], mid(p[0], p[1], 0.3), mid(p[3], p[2], 0.25), p[3]], rgba(white, 0.18)); });
    for (const x of [-690, -540, -390]) win(g, P, x, x + 60, 528, 598, { lace: false }); solids(g, P, [blk(-760, -300, 624, 640, -16, 0, '#b89868')]);
    R(g, P, -1240, -780, 0, 206, 0, down(g, '#5a4634', '#8a6a48')); for (let j = 0; j < 4; j++) { R(g, P, -1230, -790, 22 + j * 44, 27 + j * 44, 0, '#4a3222'); for (let k = 0; k < 44; k++) { const x = -1228 + k * 10; R(g, P, x, x + 8.4, 27 + j * 44, 50 + j * 44 + 12 * noise(k * 3 + j), 0, ['#a83a34', '#e8d8b0', '#2f5a78', '#d8a03c', '#4a7a58', '#6a4a78'][floor(noise(k + j * 50) * 6)]); } }
    awning(g, P, -1250, -770, 262, 66, 42, '#2f5a78', '#e8dcc0'); board(g, P, -1220, -800, 272, 324, -10, '#2a3a4a', '#f0d890', 'BOOKS & PAPER', 34); for (const x of [-1210, -1080, -950, -840]) for (const y of [368, 510]) win(g, P, x, x + 62, y, y + 88, { drape: '#e8c8a0' }); solids(g, P, [blk(-1260, -760, 626, 640, -14, 0, '#6a3a30')]);
  }
  // The noodle shop, and a toy shop beyond it. Right of the cleaners, 700 tall.
  function rightFront(g, P) {
    wall(g, P, 300, 760, 0, 700, 0, '#e8dcc4', 13); wall(g, P, 760, 1260, 0, 700, 0, '#6f93a4', 17);
    R(g, P, 314, 746, 0, 214, 0, '#5a3626'); for (let i = 0; i < 24; i++) R(g, P, 314 + i * 18, 316 + i * 18, 0, 214, 0, rgba('#2a1810', 0.5));
    R(g, P, 340, 520, 0, 196, 0, down(g, '#f0c070', '#b06a34', '#5a3220')); R(g, P, 340, 520, 62, 70, -2, '#6a3c24'); R(g, P, 340, 520, 0, 62, -2, down(g, '#8a5232', '#5a3220')); paintedMan(g, P, 'cook', { x: 440, z: 24, yaw: 0.2 }, POSE.turn1);
    R(g, P, 336, 524, 0, 60, -4, down(g, '#a0623a', '#6a3c24')); for (const x of [366, 420, 480]) { solids(g, P, [blk(x - 14, x + 14, 40, 45, -44, -20, '#c8402e'), blk(x - 2, x + 2, 0, 40, -34, -30, '#4a4a50')]); }
    for (let i = 0; i < 4; i++) { const x = 340 + i * 46, p = [[x, 200, -8], [x + 44, 200, -8], [x + 43, 140, -12], [x + 1, 140, -12]].map(P.proj); poly(g, p, fade(g, 0, p[0][1], 0, p[2][1], '#d84a34', '#c03a2a', '#982a20')); words(g, P, x + 22, 170, -10, 34, 'RAMEN'[i] + (i === 3 ? 'N' : ''), '#fbeed4', { wide: 36 }); }
    R(g, P, 548, 730, 40, 180, 4, down(g, '#f4d8a0', '#d89a5c')); for (let i = 0; i < 8; i++) R(g, P, 548 + i * 23, 551 + i * 23, 40, 180, 2, '#5a3626'); R(g, P, 548, 730, 108, 112, 2, '#5a3626');
    for (const [x, t] of [[566, 'SHIO'], [612, 'MISO'], [658, 'SHOYU'], [704, 'GYOZA']]) { solids(g, P, [blk(x - 18, x + 18, 10, 34, -6, 0, '#f0e4c8')]); words(g, P, x, 22, -6, 10, t, '#5a2a1c'); }
    for (const x of [326, 536]) { const q = P.proj([x, 158, -30]); glow(g, q[0], q[1], 80, '#ffb060', 0.45); g.save(); g.translate(q[0], q[1]); g.scale(1, 1.35); disc(g, 0, 0, 23, '#c8362a'); disc(g, -5, -4, 15, '#e85a40'); g.restore(); for (let i = -3; i < 4; i++) { const w = 23 * sqrt(1 - (i / 4.2) ** 2); line(g, [[q[0] - w, q[1] + i * 7.4], [q[0] + w, q[1] + i * 7.4]], rgba('#701a14', 0.5), 1.4); } R(g, P, x - 11, x + 11, 185, 191, -30, '#2a201c'); R(g, P, x - 11, x + 11, 125, 131, -30, '#2a201c'); }
    board(g, P, 318, 742, 226, 290, -16, '#a8302a', '#ffe6b4', 'ICHIBAN RAMEN', 42);
    for (const x of [344, 484, 640]) win(g, P, x, x + 84, 346, 454); for (const x of [364, 510, 650]) win(g, P, x, x + 62, 540, 640, { drape: '#c8d8c0' }); solids(g, P, [blk(580, 622, 350, 392, -34, 0, '#d8d4c8'), blk(748, 756, 0, 700, -8, 0, '#8a8478'), blk(300, 760, 684, 700, -16, 0, '#c8b89c')]); { const q = P.proj([601, 371, -34]); disc(g, q[0], q[1], 15, '#5a5a58'); for (let i = 0; i < 5; i++) line(g, [[q[0] - 14, q[1] - 10 + i * 5], [q[0] + 14, q[1] - 10 + i * 5]], '#b8b4a8', 1); }
    R(g, P, 780, 1240, 0, 206, 0, down(g, '#24485a', '#4a7a88')); for (let i = 0; i < 26; i++) { const q = P.proj([796 + (i % 13) * 34, 60 + floor(i / 13) * 74, -4]), c = ['#e85a48', '#ffd04a', '#58b0a0', '#f0e4c8', '#8a6ab0'][i % 5]; if (i % 3) disc(g, q[0], q[1] - 10, 12, c); else { g.fillStyle = c; g.fillRect(q[0] - 11, q[1] - 22, 22, 22); } } for (const y of [46, 120]) R(g, P, 786, 1234, y, y + 5, -4, '#e8dcc0');
    awning(g, P, 770, 1250, 262, 66, 42, '#e0a03c', '#f4ecd8'); board(g, P, 800, 1220, 272, 330, -12, '#f0e4c8', '#c0402e', 'TOYS', 44); for (const x of [800, 930, 1060, 1170]) for (const y of [380, 540]) win(g, P, x, x + 58, y, y + 96); solids(g, P, [blk(760, 1260, 684, 700, -14, 0, '#5a7a88')]);
  }
  // Tsubame Cleaners (tsubame: a swallow), 800 tall: the last cloth. The giant's shadow falls on it (SHADE).
  const HOLE = [-100, -34, 74, 168];
  function midFront(g, P) {
    wall(g, P, -300, 300, 0, 800, 0, '#4f8c88', 21); R(g, P, -300, 300, 214, 800, 0, rgba('#e8dcc0', 0.16));
    for (const y of [430, 612]) R(g, P, -300, 300, y, y + 6, 0, rgba('#f4ead2', 0.5)); for (const x of [-286, 230]) { win(g, P, x, x + 56, 474, 566); win(g, P, x, x + 56, 654, 746); }
    // first floor: a balcony with the day's washing, which does not move in the wind
    for (const x of [-250, -62, 126]) win(g, P, x, x + 124, 292, 412, { drape: '#dfeae6' }); solids(g, P, [blk(-272, 272, 262, 270, -46, 0, '#d8ccb0'), blk(-272, 272, 312, 317, -47, -42, '#e8dcc0'), ...list(31, i => blk(-270 + i * 17.8, -267 + i * 17.8, 270, 312, -46, -43, '#c8bc9c'))]);
    line(g, [P.proj([-262, 408, -40]), P.proj([262, 408, -40])], '#5a5a58', 2.4); [[-244, 82], [-150, 60], [-78, 60], [-6, 90], [96, 58], [166, 84]].forEach(([x, w], i) => { const h = [78, 62, 62, 82, 60, 76][i], p = [[x, 407, -41], [x + w, 407, -41], [x + w - 2, 407 - h, -41], [x + 2, 407 - h, -41]].map(P.proj); poly(g, p, fade(g, p[0][0], 0, p[1][0], 0, '#ffffff', '#eef2f0', '#d8e2e2')); for (let k = 1; k < 4; k++) line(g, [mid(p[0], p[1], k / 4), mid(p[3], p[2], k / 4 + 0.03)], rgba('#9ab0b4', 0.45), 1.6); if (i % 3 === 1) { poly(g, [mid(p[0], p[1], 0.35), mid(p[0], p[1], 0.65), mid(mid(p[0], p[1], 0.5), mid(p[3], p[2], 0.5), 0.2)], '#8ab0b8'); } });
    board(g, P, -286, 286, 214, 256, -18, '#27696a', '#ffe9c4', 'TSUBAME CLEANERS · WASH & PRESS', 26);
    // ground floor: a tiled pillar with a poster, the door, a window full of shirts
    for (let j = 0; j < 14; j++) for (let i = 0; i < 9; i++) { const x = -290 + i * 30, y = j * 15; R(g, P, x, x + 28.6, y, y + 13.6, 0, tint('#eadfca', '#cfc2a8', noise(i * 7 + j * 3))); }
    R(g, P, -288, -196, 60, 176, 4, down(g, '#8fb8c4', '#3f6672')); for (let i = 0; i < 3; i++) { const q = P.proj([-268 + i * 28, 118, 2]); disc(g, q[0], q[1], 12.5, '#d8e0e2'); disc(g, q[0], q[1], 9.5, '#24343c'); g.save(); g.translate(q[0], q[1]); g.rotate(i * 1.3); g.beginPath(); g.arc(0, 0, 8, 0.2, 2.9); g.fillStyle = ['#e8d8b8', '#c87a5a', '#7aa8b8'][i]; g.fill(); g.restore(); }
    { const [x0, x1, y0, y1] = HOLE, q = P.proj([x0, y1, 0]), w = x1 - x0, h = y1 - y0, rag = list(22, i => { const an = i / 22 * tau, r = 0.72 + 0.16 * noise(i * 5); return [q[0] + w / 2 + cos(an) * w * 0.56 * r, q[1] + h / 2 + sin(an) * h * 0.56 * r]; }); g.save(); poly(g, rag, '#20282c'); g.beginPath(); rag.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.clip(); const X = q[0], Y = q[1]; poly(g, [[X + 14, Y], [X + w, Y], [X + w, Y + h], [X + 22, Y + h]], fade(g, X, Y, X + w, Y + h * 0.3, '#eef2f2', '#8e989c', '#5a6468')); line(g, [[X + 16, Y + h * 0.55], [X + w, Y + h * 0.5]], '#2c3438', 3); line(g, [[X + 16, Y + h * 0.55 + 3], [X + w, Y + h * 0.5 + 3]], '#f4f8f8', 1.2); for (const [u, v] of [[0.42, 0.26], [0.74, 0.24], [0.44, 0.78], [0.76, 0.74]]) { disc(g, X + w * u, Y + h * v, 4.4, '#3c464a'); disc(g, X + w * u - 0.8, Y + h * v - 0.8, 3.2, '#c8d0d2'); } g.restore(); line(g, [...rag, rag[0]], '#efe2c6', 2.2); }
    R(g, P, -14, 96, 0, 200, 8, down(g, '#6a98a0', '#2f525c')); solids(g, P, [blk(-22, -12, 0, 204, -8, 0, '#d8ccb0'), blk(94, 104, 0, 204, -8, 0, '#d8ccb0'), blk(-22, 104, 196, 206, -8, 0, '#d8ccb0')]); R(g, P, 38, 44, 0, 196, 0, '#d8ccb0'); words(g, P, 14, 120, 6, 13, 'OPEN', '#fff0d0'); R(g, P, 34, 36.5, 80, 118, -4, '#e8b850'); R(g, P, 46, 48.5, 80, 118, -4, '#e8b850');
    R(g, P, 118, 288, 34, 190, 20, down(g, '#f4e4c0', '#c8b088', '#8a7458')); for (let i = 0; i < 9; i++) { const x = 130 + i * 17.5, p = P.proj([x, 170, 14]), c = ['#f8f8f4', '#c8dce4', '#f4e0d0', '#e0e8d8', '#3a4a5c'][i % 5]; line(g, [[p[0] + 7, p[1] - 8], [p[0] + 7, p[1]]], '#7a6a50', 1.2); poly(g, [[p[0] + 2, p[1]], [p[0] + 13, p[1]], [p[0] + 17, p[1] + 9], [p[0] + 15, p[1] + 84], [p[0], p[1] + 84], [p[0] - 2, p[1] + 9]], fade(g, p[0], 0, p[0] + 16, 0, light(c, 0.2), c, deep(c, 0.18))); } R(g, P, 118, 288, 186, 189, 14, '#7a6a50'); solids(g, P, [blk(110, 118, 28, 196, -8, 0, '#d8ccb0'), blk(288, 296, 28, 196, -8, 0, '#d8ccb0'), blk(108, 298, 22, 32, -14, 0, '#e4d8bc')]);
    { const p = P.proj([118, 190, 0]); poly(g, [[p[0] + 20, p[1]], [p[0] + 58, p[1]], [p[0] + 6, p[1] + 156], [p[0] - 0, p[1] + 156], [p[0], p[1] + 62]], rgba(white, 0.2)); }
    solids(g, P, [blk(-300, 300, 780, 800, -18, 0, '#d8ccb0'), blk(-300, 300, 206, 214, -10, 0, '#d8ccb0')]);
  }
  // Every front that is there without the cloth in question, for what a smaller cloth has to look like at its edges.
  const allFronts = (g, P) => { for (const [pic, x0, x1, y1] of [[PICS.left, -1260, -300, 640], [PICS.right, 300, 1260, 700], [PICS.mid, -300, 300, 800]]) { const a = P.proj([x0, y1, 0]), b = P.proj([x1, 0, 0]); g.drawImage(pic(), a[0], a[1], b[0] - a[0], b[1] - a[1]); } pave(g, P, 0); };
  // A stall of octopus balls, painted, with the man and the steam in it.
  const STALL = [-405, -212, 0, 262, -150], BIKE = [206, 372, 0, 172, -110], BILL = [-106, -28, 66, 176, -1];
  function stallArt(g, P) {
    allFronts(g, P); const [x0, x1, , , z] = STALL, a = x0 + 6, b = x1 - 6; g.save(); const s0 = [[a, 0.6, z], [b, 0.6, z], [b + 50, 0.6, z + 100], [a + 50, 0.6, z + 100]].map(P.proj); poly(g, s0, rgba('#2a2a34', 0.35)); g.restore();
    solids(g, P, [blk(a + 4, a + 9, 0, 214, z + 78, z + 83, '#8a5a34'), blk(b - 9, b - 4, 0, 214, z + 78, z + 83, '#8a5a34')]); paintedMan(g, P, 'cook', { x: (a + b) / 2 + 6, z: z + 72, yaw: -0.12, scale: 0.98 }, POSE.turn1);
    solids(g, P, [blk(a, b, 18, 84, z + 2, z + 60, '#c8402e'), blk(a - 2, b + 2, 84, 92, z, z + 64, '#e0b878'), blk(a + 14, b - 14, 92, 97, z + 10, z + 50, '#33363a')]);
    for (let j = 2; j >= 0; j--) for (let i = 0; i < 9; i++) { const q = P.proj([a + 24 + i * 16.4, 99, z + 14 + j * 13]), r = 6.6 * P.f / q[2]; disc(g, q[0], q[1], r, '#8a4a20'); disc(g, q[0] - 1, q[1] - 1.4, r * 0.8, '#d8904a'); if ((i + j) % 2) line(g, [[q[0] - 4, q[1] - 3], [q[0] + 3, q[1] - 5]], '#5a2a14', 1.6); }
    for (const x of [a + 22, b - 22]) { const q = P.proj([x, 40, z + 10]); g.save(); g.translate(q[0], q[1]); disc(g, 0, 0, 15, '#1c1c20'); disc(g, 0, 0, 12, '#8a8f94'); disc(g, 0, 0, 3, '#2a2a2e'); g.restore(); } R(g, P, a + 48, b - 48, 34, 70, z + 1, '#f4e6c4'); words(g, P, (a + b) / 2, 52, z, 21, 'TAKOYAKI', '#a8302a', { wide: 80 });
    for (let i = 0; i < 6; i++) { const q = P.proj([a + 40 + i * 20, 118 + 9 * (i % 3), z + 20]); g.beginPath(); g.moveTo(q[0], q[1] + 6); g.bezierCurveTo(q[0] - 9, q[1] - 10, q[0] + 9, q[1] - 22, q[0] - 1, q[1] - 38); g.strokeStyle = rgba(white, 0.5); g.lineWidth = 3; g.stroke(); }
    solids(g, P, [blk(a, a + 5, 84, 206, z, z + 5, '#a8703c'), blk(b - 5, b, 84, 206, z, z + 5, '#a8703c')]);
    { const n = 8, w = (b - a + 12) / n; for (let i = 0; i < n; i++) { const c = i % 2 ? '#c8402e' : '#f6ecd6', p = [[a - 6 + i * w, 250, z + 50], [a - 6 + (i + 1) * w, 250, z + 50], [a - 6 + (i + 1) * w, 206, z], [a - 6 + i * w, 206, z]].map(P.proj); poly(g, p, fade(g, 0, p[0][1], 0, p[2][1], light(c, 0.15), c, deep(c, 0.05))); const [, , r, l] = p, m = (l[0] + r[0]) / 2, rr = (r[0] - l[0]) / 2; g.beginPath(); g.arc(m, r[1] + 5, rr, 0, PI); g.lineTo(l[0], l[1] - 0.5); g.lineTo(r[0], r[1] - 0.5); g.closePath(); g.fillStyle = deep(c, 0.14); g.fill(); } }
  }
  // A red post box and a bicycle.
  function bikeArt(g, P) {
    allFronts(g, P); const z = BIKE[4]; poly(g, [[222, 0.5, z + 2], [268, 0.5, z + 2], [306, 0.5, z + 70], [260, 0.5, z + 70]].map(P.proj), rgba('#2a2a34', 0.35)); solids(g, P, [move(lathe0([[0, 0], [22, 0], [22, 10], [18, 13], [18, 112], [23, 116], [23, 122], [15, 134], [0, 138]], 20, mats.paint('#c8302a')), { at: [240, 0, z + 25] })]); { const q = P.proj([240, 98, z + 6]); g.fillStyle = '#1c1416'; g.fillRect(q[0] - 12, q[1] - 2, 24, 5); g.fillStyle = '#f4e8d0'; g.fillRect(q[0] - 9, q[1] + 10, 18, 22); }
    const p = (x, y) => P.proj([x, y, z + 22]), wheel = x => { const q = p(x, 27), r = 25 * P.f / q[2]; g.beginPath(); g.arc(q[0], q[1], r, 0, tau); g.strokeStyle = '#23262a'; g.lineWidth = 4.4; g.stroke(); g.beginPath(); g.arc(q[0], q[1], r - 4, 0, tau); g.strokeStyle = '#c8ccd0'; g.lineWidth = 1.4; g.stroke(); for (let i = 0; i < 10; i++) line(g, [[q[0], q[1]], [q[0] + cos(i * PI / 5) * r * 0.9, q[1] + sin(i * PI / 5) * r * 0.9]], rgba('#aab0b4', 0.7), 0.8); }; wheel(288); wheel(345);
    const tub = (a, b, w = 4.6) => { line(g, [p(...a), p(...b)], '#1f5458', w + 1.6); line(g, [p(...a), p(...b)], '#3f9a98', w); }; tub([288, 27], [306, 62]); tub([306, 62], [336, 62]); tub([306, 60], [316, 28]); tub([316, 28], [336, 62]); tub([288, 27], [316, 28]); tub([345, 27], [334, 76]); tub([306, 60], [303, 72], 3); line(g, [p(296, 74), p(312, 74)], '#4a3020', 7); line(g, [p(334, 76), p(326, 82), p(322, 80)], '#c8ccd0', 3.4); { const a = p(336, 84), b = p(362, 60); g.fillStyle = '#b08850'; g.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); for (let i = 0; i < 4; i++) line(g, [[a[0], a[1] + 4 + i * 6], [b[0], a[1] + 4 + i * 6]], '#6a4a28', 1.2); }
  }
  // A poster: today's fish.
  function billArt(g, P) {
    const [x0, x1, y0, y1, z] = BILL, a = P.proj([x0, y1, z]), w = x1 - x0, h = y1 - y0, X = a[0], Y = a[1]; g.fillStyle = '#f6ead0'; g.fillRect(X, Y, w, h); g.fillStyle = '#ffad58'; g.fillRect(X + 4, Y + 4, w - 8, h - 8); g.fillStyle = '#27696a'; g.fillRect(X + 4, Y + h * 0.62, w - 8, h * 0.38 - 4); for (let i = 0; i < 12; i++) poly(g, [[X + w / 2, Y + h * 0.36], [X + w / 2 + cos(i * PI / 6) * 60, Y + h * 0.36 + sin(i * PI / 6) * 60], [X + w / 2 + cos(i * PI / 6 + 0.26) * 60, Y + h * 0.36 + sin(i * PI / 6 + 0.26) * 60]].map(([x, y]) => [clamp(x, X + 4, X + w - 4), clamp(y, Y + 4, Y + h * 0.62)]), rgba('#fff0c8', 0.4));
    g.save(); g.translate(X + w / 2, Y + h * 0.38); g.rotate(-0.16); poly(g, [[22, 0], [35, -11], [32, 0], [35, 11]], '#2f5a78'); g.beginPath(); g.ellipse(-2, 0, 28, 12.5, 0, 0, tau); g.fillStyle = fade(g, 0, -12, 0, 12, '#3a6a8a', '#7aa8bc', '#f0f4f0'); g.fill(); poly(g, [[-6, -11], [6, -19], [10, -10]], '#2f5a78'); disc(g, -19, -3, 4, white); disc(g, -19.6, -3, 2.1, '#141c22'); line(g, [[-29, 3], [-23, 4.6]], '#24485c', 1.4); line(g, [[-11, -8], [-9, 0], [-11, 8]], '#24485c', 1.3); g.restore();
    words(g, P, (x0 + x1) / 2, y0 + h * 0.25, z, 17, 'TUNA', '#ffe9c4'); words(g, P, (x0 + x1) / 2, y0 + h * 0.1, z, 9, 'TODAY ONLY', '#ffad58');
  }

  // ---- The ground: a street laid with stone. It is a cloth as well; pave() paints it where it lies, paveArt() flat from above. ----
  const ROADX = 1300, ROADZ = [0, -1000], STONES = lazy(() => { const o = [[-ROADX, ROADX, 0, -1000, '#cdbfa6']]; for (let j = 0; j < 20; j++) for (let i = 0; i < 26; i++) { const x = -ROADX + i * 100 + (j % 2 ? 50 : 0), k = noise(i * 7 + j * 31); if (k > 0.34) o.push([max(-ROADX, x + 2), min(ROADX, x + 98), -j * 50 - 2, -j * 50 - 48, k > 0.8 ? '#dccfb6' : k > 0.6 ? '#c4b498' : '#d4c6ac']); } for (const z of [-196, -640]) { o.push([-ROADX, ROADX, z, z - 44, '#3f8482'], [-ROADX, ROADX, z - 5, z - 9, '#e8dcc0'], [-ROADX, ROADX, z - 35, z - 39, '#e8dcc0']); } o.push([-ROADX, ROADX, 0, -14, '#a89a84']); return o; });
  const COVER = [-84, -575, 34]; // a manhole lid with a four-bladed fan on it
  const lid = (f, d) => { d(COVER[2], '#6a7274'); d(COVER[2] - 4, '#8a9496'); for (let i = 0; i < 4; i++) f(list(6, k => { const [r, a] = [[4, 0], [16, -0.5], [31, -0.35], [30, 0.1], [17, 0.12], [7, 0.6]][k]; return [cos(a + i * PI / 2) * r, sin(a + i * PI / 2) * r]; }), '#5a6466'); };
  function pave(c, P, y = 0) {
    for (const [x0, x1, z0, z1, col] of STONES()) flat(c, P, [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], col);
    lid((pts, col) => flat(c, P, pts.map(([a, b]) => [COVER[0] + a, y + 0.4, COVER[1] + b]), col), (r, col) => flat(c, P, list(20, i => [COVER[0] + r * cos(i / 20 * tau), y + 0.2, COVER[1] + r * sin(i / 20 * tau)]), col)); chalk(q => { const k = q.map(([x, z]) => P.proj([x, y + 0.3, z])); if (k.every(Boolean)) line(c, k, rgba('#fffaf0', 0.75), 2.2 * P.f / k[0][2]); });
  }
  // Chalk on the stones: somebody's hopscotch.
  const CHALK = [[-250, -470], [-250, -436], [-267, -402], [-233, -402], [-250, -368], [-267, -334], [-233, -334]];
  const chalk = f => { for (const [x, z] of CHALK) f([[x - 16, z - 16], [x + 16, z - 16], [x + 16, z + 16], [x - 16, z + 16], [x - 16, z - 16]]); };
  const paveArt = lazy(() => { const k = LITE ? 0.5 : 0.7; return texture(2 * ROADX * k, 1000 * k, g => { g.scale(k, k); g.translate(ROADX, 0); for (const [x0, x1, z0, z1, col] of STONES()) { g.fillStyle = col; g.fillRect(x0, -z0, x1 - x0, z0 - z1); } g.translate(COVER[0], -COVER[1]); lid((p, col) => poly(g, p, col), (r, col) => disc(g, 0, 0, r, col)); g.translate(-COVER[0], COVER[1]); chalk(q => line(g, q.map(([x, z]) => [x, -z]), rgba('#fffaf0', 0.75), 2.2)); }); });
  // The pictures. Small cloths repeat what is behind them, so from EYE their edges can't be told.
  const PR = LITE ? 1 : 1.5, PICS = { left: lazy(() => fresco(-1260, -300, 0, 640, 0, PR * 0.8, leftFront)), right: lazy(() => fresco(300, 1260, 0, 700, 0, PR * 0.8, rightFront)), mid: lazy(() => fresco(-300, 300, 0, 800, 0, PR * 1.25, midFront)), stall: lazy(() => fresco(...STALL.slice(0, 4), STALL[4], PR * 1.7, stallArt, true)), bike: lazy(() => fresco(...BIKE.slice(0, 4), BIKE[4], PR * 1.7, bikeArt, true)), bill: lazy(() => fresco(...BILL, PR * 2.4, billArt, true)) };
  const rig22 = lazy(() => robotRig(22)), wingsM = lazy(() => { // part 23, a swallow's two wings: white, red inside, the same from the front and from behind; in the robot's own units
    const wt = 'white', rd = 'red', dk = 'dark', pts = q => q.map(([x, y]) => [x - 200, 535 - y]).reverse(), half = join(...[[[146, 118], [40, 56], [54, 100], [100, 170]], [[146, 118], [100, 170], [54, 100], [68, 238], [140, 198]]].map(q => move(plate0(pts(q.length === 4 ? [[146, 118], [40, 56], [54, 100]] : [[146, 118], [54, 100], [68, 238], [140, 198]]), 12, wt, { bevel: 0 }), { at: [0, 0, 18] })),
      ...[16.4, 28.6].map(z => over(move(plate0(pts([[124, 122], [60, 82], [72, 152], [126, 162]]), 3, rd, { bevel: 0 }), { at: [0, 0, z] }), z > 20 ? 90 : 26)), ...[[[62, 176], [132, 176]], [[65, 200], [134, 188]], [[67, 222], [120, 206]]].map(([a, b]) => over(tube0([a, b].map(([x, y]) => [x - 200, 535 - y, 30.5]), 1.1, 4, 'steel'), 100)), move(block0(22, 34, 14, 'steel', { bevel: 0 }), { at: [-66, 352, 23] })); return join(half, mirror(half)); });

  // ---- The three students, in plain clothes. Nobody says who they are; the wind is theirs. ----
  const uchiwa = lazy(() => { const paper = mats.matte('#f8f0dc', { two: true }), red = mats.matte('#d8382c', { two: true }), wood = mats.matte('#b88a50'); return move(join(rod([0, 4, 0], [0, -18, 0], 1.1, wood, 5), move(plate0(list(16, i => [15 * cos(i / 16 * tau), 13 * sin(i / 16 * tau)]), 1.2, paper, { bevel: 0, fan: true }), { at: [0, -30, -0.6] }), over(move(plate0(list(12, i => [6.4 * cos(i / 12 * tau), 6.4 * sin(i / 12 * tau)]), 1.8, red, { bevel: 0, fan: true }), { at: [0, -30, -0.9] }), 1)), { at: [0, -5, -2], turn: [0, 0.35, 0] }); });
  const HEAD = 1.27, kids = lazy(() => {
    const plait = join(tube0([[0, 20, 9], [0, 15, 15], [0, 2, 15.5], [1, -10, 13]], u => 4.6 - 2.6 * u, LITE ? 5 : 8, mats.plastic('#2a1a14')), move(ball0(2.6, mats.paint('#3a86c8'), 7, 4), { at: [0, 17, 13] }));
    // Teenagers: a bigger head on a narrower body, big trainers, a school bag; hair that has not seen a comb.
    const cone1 = (at, tn, l, r, m) => move(lathe0([[r, 0], [r * 0.6, l * 0.55], [0, l]], LITE ? 4 : 6, m), { at, turn: tn }), mop = mats.plastic('#3c2216'), spikes = join(...[[0, 25, 1, 0.1, 0], [6, 23, -2, 0.25, -0.75], [-6, 23, -2, 0.25, 0.75], [4, 24, 6, -0.7, -0.4], [-4, 24, 6, -0.7, 0.4], [8.4, 17, 3, 0, -1.3], [-8.4, 17, 3, 0, 1.3], [0, 18, 10, -1.35, 0], [5, 13, 9.6, -1.6, -0.4], [-5, 13, 9.6, -1.6, 0.4], [3, 22, -8, 1.25, -0.25], [-3.6, 22, -8, 1.3, 0.3]].map(([x, y, z, a, b]) => cone1([x, y, z], [a, 0, b], 9, 4.6, mop)));
    const brown = mats.plastic('#2a1a14'), fringe = join(...[[-7.4, 21, -5.4, -0.5, -0.5], [-4, 22.6, -8, -0.42, -0.3], [-0.4, 23, -8.8, -0.36, 0.1], [3.4, 22.6, -8.2, -0.42, 0.34], [7, 21, -5.6, -0.5, 0.55]].map(([x, y, z, a, b]) => move(ball0(1, brown, LITE ? 6 : 9, LITE ? 4 : 6), { at: [x, y - 1.6, z], scale: [3.3, 5.2, 2.6], turn: [a, 0, b] })), ...sides.map(s => move(ball0(1, brown, LITE ? 6 : 8, LITE ? 4 : 5), { at: [s * 9.2, 13.6, -2.4], scale: [1.9, 8.4, 3.2] })));
    const pack = (a, b) => { const m = mats.matte(a), d = mats.matte(b); return join(move(block0(23, 27, 10, m, { bevel: LITE ? 0 : 2 }), { at: [0, 8, 17] }), move(block0(17, 12, 4, d, { bevel: 0 }), { at: [0, 10, 23.4] }), ...sides.map(s => over(tube0([[s * 9, 35, 12], [s * 11.6, 39, 1], [s * 12.4, 32, -10.6], [s * 13, 18, -11.6], [s * 13, 9, 9]], 1.7, 4, d), 3))); };
    const young = (F, bx, ty) => { for (const q of [0, 1]) for (const p of F.parts({}, {}, q)) { const k = p.b === 'head' ? HEAD : p.b.startsWith('foot') ? 1.16 : 0; if (k) for (const v of p.M.V) { if (p.b === 'head') { v[0] *= k / bx; v[1] *= k / ty; v[2] *= k / bx; } else { v[0] *= k; v[2] *= k; } } } return F; };
    return {
      red: young(figure('person', { look: { skin: '#e6b48e', hair: '#3c2216', jacket: '#f2ede0', lapel: '#e2dccc', shirt: '#d8382c', tie: '#d8382c', trousers: '#46587a', shoe: '#c83a2c' }, drop: ['badge', 'cap', 'face'], add: { handR: uchiwa(), head: spikes, chest: pack('#c8443a', '#8a2c28') }, tall: 0.9, build: 0.84 }), 0.84, 0.9),
      redBare: young(figure('person', { look: { skin: '#e6b48e', hair: '#3c2216', jacket: '#f2ede0', lapel: '#e2dccc', shirt: '#d8382c', tie: '#d8382c', trousers: '#46587a', shoe: '#c83a2c' }, drop: ['badge', 'cap', 'face'], add: { head: spikes, chest: pack('#c8443a', '#8a2c28') }, tall: 0.9, build: 0.84 }), 0.84, 0.9),
      blue: young(figure('person', { look: { skin: '#f0c4a0', hair: '#2a1a14', jacket: '#f6f2e8', lapel: '#3a86c8', shirt: '#3a86c8', tie: '#4a94d4', trousers: '#3a7ab8', shoe: '#f2ede0' }, drop: ['badge', 'cap', 'face'], add: { head: join(plait, fringe), chest: pack('#2f6a9a', '#1f4a70') }, tall: 0.85, build: 0.78 }), 0.78, 0.85),
      yellow: young(figure('person', { look: { skin: '#dca47c', hair: '#241812', jacket: '#f0b428', lapel: '#e8a81c', shirt: '#f0b428', tie: '#e0a018', trousers: '#6e5f48', shoe: '#3a3430', cap: '#4a7a52', peak: '#3a6242' }, drop: ['badge', 'face'], tall: 0.88, build: 1.02 }), 1.02, 0.88),
      walker: figure('person', { look: { jacket: '#5a5f6c', shirt: '#eef0f0', tie: '#8a3a4a', trousers: '#3c404c', hair: '#4a4a4c' }, drop: ['badge', 'cap', 'face'] }),
      granny: figure('person', { look: { jacket: '#8a6a9a', shirt: '#e8dcc8', tie: '#e8dcc8', trousers: '#5a4a5c', hair: '#c8c4c0' }, drop: ['badge', 'cap', 'face'], tall: 0.84 })
    };
  });
  const gumM = lazy(() => ball(1, mats.plastic('#ff9ab4', { alpha: 0.86, spec: 0.8, gloss: 50 }), 14, 8)), yawnM = lazy(() => join(over(move(ball0(1, mats.matte('#6a2420'), 10, 6), { scale: [1, 1, 0.5] }), 1.5)));
  // q: { who, x, y, z, yaw, scale, pose, eyes (0 shut, 1 open), mouth: 'smile' | 'open', wide, gum }
  function kid(items, c, P, T, q0) { const q = q0;
    if (!q) return; const F = kids()[q.who], place = { x: q.x, y: q.y || 0, z: q.z, yaw: q.yaw || 0, scale: q.scale || 1 }, m = P.view([q.x, (q.y || 0) + 90, q.z]); if (m[2] < 40 || abs(m[0]) * P.f / m[2] > seen.x1 + 260 * P.f / m[2]) return;
    items.push({ d: m[2], draw: () => {
      if (q.under !== undefined) { const e = P.proj([q.x, q.under, q.z]); if (!e) return; c.save(); c.beginPath(); c.rect(seen.x0, e[1], seen.x1 - seen.x0, seen.y1 - e[1]); c.clip(); }
      try { body(); } finally { if (q.under !== undefined) c.restore(); } } });
    const body = () => {
      const J0 = F.solve(place, q.pose).head, J = { ...J0, s: J0.s * HEAD }, at = v => at3(J.a, J.WY, J.s, v), more = [];
      if (q.gum > 0.3) more.push({ b: 'gum', j: J, M: gumM(), place: { at: at([0, 5.4, -10 - q.gum]), R: J.WY, scale: q.gum * J.s } });
      if (q.mouth === 'open' && q.wide > 0.05) more.push({ b: 'mouth', j: J, M: yawnM(), place: { at: at([0, 5, -9.2]), R: J.WY, scale: 3.6 * q.wide * J.s } });
      F.draw(c, P, place, q.pose, T, { L: L0, lean: seen, also: more.length ? () => more : undefined, fine: LITE ? 240 : 170 });
      const fw = app(J.WY, [0, 0, -1]), to = norm(sub(P.pos, at([0, 12, 0]))); if (dot(fw, to) < 0.25) return;
      for (const d of sides) { const e = at([d * 3.7, 12.4, -9.6]), s = P.proj(e); if (!s || dot(app(J.WY, norm([d * 0.45, 0, -1])), to) < 0.12) continue; const k = P.f / s[2] * J.s, o = q.eyes ?? 1; if (o < 0.25) { const a = P.proj(at([d * 3.6 - 1.9, 13.2, -9.6])), b = P.proj(at([d * 3.6 + 1.9, 13.2, -9.6])); if (a && b) { c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(s[0], s[1] + 1.8 * k, b[0], b[1]); c.strokeStyle = '#2a1a14'; c.lineWidth = 0.9 * k; c.stroke(); } } else { c.save(); c.translate(s[0], s[1]); c.scale(1, 1.45 * o); disc(c, 0, 0, 2.05 * k, '#2a1a14'); c.restore(); disc(c, s[0] - 0.5 * k, s[1] - 0.9 * k * o, 0.7 * k, white); }
        const a = P.proj(at([d * 1.8, 17.4 + (q.brow || 0) * 1.4, -9.8])), b = P.proj(at([d * 5.6, 17 + (q.brow || 0) * 0.6, -9.2])); if (a && b) line(c, [a, b], F.look.hair, 1.2 * k); }
      if (q.mouth !== 'open' && !(q.gum > 0.3)) { const a = P.proj(at([-2.8, 6, -9.4])), b = P.proj(at([2.8, 6, -9.4])), e = P.proj(at([0, 4.2, -9.8])); if (a && b && e) { c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(e[0], e[1], b[0], b[1]); c.strokeStyle = '#9a4a3c'; c.lineWidth = 1.1 * P.f / e[2]; c.stroke(); } }
    };
  }
  const sunK = lazy(() => ({ street: { ...L0, sun: { ...L0.sun, dir: norm([-GK, 0.95, -1]) } }, field: { ...L0, sun: { ...L0.sun, dir: norm([-GK, 0.5, -1]) } } }));
  // Their shade runs away from us like the giant's. Up to a front it ends at the foot of the wall.
  const kidShade = (c, P, q, wall) => { if (!q || q.y > 30 || q.shade === 0) return; const F = kids()[q.who]; c.save(); if (wall) { const a = P.proj([-1300, 0, 0]), b = P.proj([1300, 0, 0]); if (a && b) { c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(b[0] + 3000, 3000); c.lineTo(a[0] - 3000, 3000); c.closePath(); c.clip(); } } F.shadow(c, P, { x: q.x, y: q.y || 0, z: q.z, yaw: q.yaw || 0, scale: q.scale || 1 }, q.pose, wall ? sunK().street : sunK().field, { a: 0.3 * (q.shade ?? 1), level: 1, rays: 1, hull: true, col: '#1c2c44' }); c.restore(); };
  const LEAN = { root: [0, -5, 0], hips: [0.16, 0.12, 0.05], chest: [-0.06, 0.1, -0.1], head: [0.16, 0.25, 0.16], legL: [-0.02, 0, 0.12], shinL: [-0.06, 0, 0], legR: [0.72, 0, -0.1], shinR: [-1.5, 0, 0], footR: [0.7, 0, 0], armL: [-0.2, 0, 0.34], foreL: [0.75, 0, -0.55], armR: [0.55, 0, -0.2], foreR: [1.75, 0, 0.1] };
  const SIT = { root: [0, -46, 0], hips: [0.1, 0, 0], chest: [0.42, 0.06, 0.05], legL: [1.36, 0, 0.42], legR: [1.3, 0, -0.46], shinL: [-1.3, 0, -0.1], shinR: [-1.12, 0, 0.1], armL: [0.86, 0, 0.1], armR: [0.84, 0, -0.16], foreL: [0.5, 0, -0.35], foreR: [1.1, 0, 0.3], head: [-0.05, 0, 0.12] };
  const IDLE = { root: [2, -2, 0], hips: [0, 0.1, 0.11], chest: [0.04, -0.05, -0.16], legL: [-0.03, 0, -0.03], legR: [0.3, 0, -0.2], shinR: [-0.42, 0, 0], footR: [0.12, 0, 0], armL: [-0.16, 0, 0.62], foreL: [0.5, 0, -1.25], armR: [0.2, 0, -0.1], foreR: [0.35, 0, 0.1], head: [0.02, -0.2, 0.16] };
  const SPOTS = { red: [-164, -34, 0.12], yellow: [-164, -186, 0.22], blue: [178, -140, 0.16] };
  const breathe = (p, T, s) => rig.idle(p, T, s, 1);

  // ---- The cat. The only one who notices. A spine, four legs and a tail through points, so it can sit, walk, reach and curl up. ----
  const fur = { w: mats.matte('#faf4e8', { rim: 0.25 }), o: mats.matte('#e8964a', { rim: 0.25 }), k: mats.matte('#4a3a3a', { rim: 0.25 }), p: mats.matte('#f0a8a0') }, eyeM = { ring: mats.paint('#f2c23c'), pup: mats.plastic('#141012', { spec: 0.6 }), glint: mats.glow('#ffffff') };
  const CAT = {
    sit: { rump: [0, 12, 10], mid: [0, 21, 4], chest: [0, 32, -4], head: [0, 46, -9], fl: [5, 1.5, -12], fr: [-5, 1.5, -12], bl: [9, 1.5, -5], br: [-9, 1.5, -5], hip: 1 },
    stand: { rump: [0, 27, 15], mid: [0, 27, 0], chest: [0, 29, -14], head: [0, 41, -25], fl: [6, 1.5, -15], fr: [-6, 1.5, -15], bl: [6, 1.5, 15], br: [-6, 1.5, 15], hip: 0 },
    up: { rump: [0, 17, 12], mid: [0, 30, 6], chest: [0, 46, -2], head: [0, 61, -9], fl: [7, 52, -21], fr: [-7, 58, -21], bl: [8, 1.5, 8], br: [-8, 1.5, 8], hip: 0.8 },
    loaf: { rump: [0, 11, 15], mid: [0, 13, 0], chest: [0, 11, -12], head: [0, 15, -23], fl: [6, 2, -19], fr: [-6, 2, -19], bl: [8, 2, 6], br: [-8, 2, 6], hip: 1 }
  };
  const catPose = (a, b, u) => { const A = typeof a === 'string' ? CAT[a] : a, B = typeof b === 'string' ? CAT[b] : b, o = {}; for (const k in A) o[k] = Array.isArray(A[k]) ? mid(A[k], B[k], u) : lerp(A[k], B[k], u); return o; };
  const catHead = lazy(() => { const n = LITE ? 8 : 14, r = LITE ? 5 : 9, ear = (d, m) => join(move(lathe0([[4.8, 0], [2.6, 5.4], [0, 10]], 4, m), { at: [d * 7.2, 6.4, 0], turn: [-0.1, 0.78, d * -0.34], scale: 1 }), over(move(lathe0([[2.9, 0], [0, 6.4]], 4, fur.p), { at: [d * 7, 7, -1.8], turn: [-0.05, 0.78, d * -0.34] }), 1)); return join(move(ball0(1, fur.w, n, r), { scale: [12.6, 10.6, 10.8] }), over(move(ball0(1, fur.o, n, r), { at: [5.4, 4.2, 0.8], scale: [7.6, 7, 9.2] }), 0.6), over(move(ball0(1, fur.k, n, r), { at: [-6.4, 4.8, 2], scale: [6.4, 6.2, 8.6] }), 0.6), ear(1, fur.o), ear(-1, fur.k), over(join(move(ball0(1, fur.w, 9, 5), { at: [2.4, -3.8, -9.4], scale: [3.6, 2.9, 3] }), move(ball0(1, fur.w, 9, 5), { at: [-2.4, -3.8, -9.4], scale: [3.6, 2.9, 3] })), 1), over(move(ball0(1, fur.p, 6, 4), { at: [0, -1.8, -11.9], scale: [1.5, 1, 1] }), 2)); });
  // q: { at, yaw, s, pose, walk (phase), head: [rx, ry, rz], eyes, wide (how big the pupils), tail (up 0 to 1), t, puff }
  function cat(items, c, P, B, T, q) {
    if (!q) return; const K = q.pose, s = q.s || 1.2, R0 = turn(0, q.yaw || 0, 0), W = p => at3(q.at, R0, s, p), pf = q.puff || 0, w = q.walk, st = w === undefined ? null : [0, PI, PI, 0].map(a => sin(w + a) * (q.stride ?? 1)), foot = (p, i) => st ? [p[0], p[1] + 5 * max(0, cos(w + [0, PI, PI, 0][i])) * (q.stride ?? 1), p[2] + 8 * st[i]] : p;
    items.push({ d: P.view(W([0, 14, 0]))[2] - (q.near || 0), draw: () => {
      const out = [], pl = { at: q.at, R: R0, scale: s }, put = (M, p = pl) => out.push(...faces(c, P, M, p, B)), n = LITE ? 7 : 11, m = LITE ? 7 : 11;
      const cv = u => { const a = mid(K.rump, K.mid, u), b = mid(K.mid, K.chest, u); return mid(a, b, u); }, back1 = norm(sub(K.chest, K.rump)), sp = list(m, i => { const u = i / (m - 1); return add(cv(clamp((u - 0.1) / 0.8, 0, 1)), back1, u < 0.1 ? -9 : u > 0.9 ? 8 : 0); });
      const body = tube0(sp, u => (0.6 + (11 + pf * 4 - 1.6 * u) * sqrt(max(0, 1 - (2 * u - 1) ** 4)) ), n, fur.w); body.F.forEach((f, i) => { const j = floor(i / n), k = i % n, a = noise(j * 3 + k * 7 + 2); f.m = j < m * 0.42 && k < n * 0.62 && a > 0.2 ? fur.o : j > m * 0.55 && j < m * 0.82 && k > n * 0.1 && k < n * 0.52 ? fur.k : fur.w; }); put(body);
      const neck = tube0([K.chest, mid(K.chest, K.head, 0.6)], u => 9 - 1.5 * u, less(9, 6), fur.w); put(neck);
      const limb = (a, b, r, k) => { const kn = add(mid(a, b, 0.5), [0, 0, k]); put(tube0([a, kn, b], u => r - 1.2 * u, less(7, 5), fur.w)); put(move(ball0(1, fur.w, less(8, 5), 4), { at: add(b, [0, 1.2, -1.8]), scale: [3.6, 2.8, 4.6] })); };
      limb(add(K.chest, [5, -3, 0]), foot(K.fl, 0), 4.2, -1); limb(add(K.chest, [-5, -3, 0]), foot(K.fr, 1), 4.2, -1); limb(add(K.rump, [6, -2, 0]), foot(K.bl, 2), 5, -4 * (1 - K.hip)); limb(add(K.rump, [-6, -2, 0]), foot(K.br, 3), 5, -4 * (1 - K.hip));
      if (K.hip > 0.3) for (const d of sides) put(move(ball0(1, d > 0 ? fur.o : fur.w, less(9, 6), less(6, 4)), { at: [K.rump[0] + d * 7.4, K.rump[1] - 2, K.rump[2] - 5], scale: [5 * K.hip, 9 * K.hip, 10 * K.hip] }));
      const up = q.tail ?? 0.4, tl = list(8, i => { const u = i / 7, wv = sin((q.t ?? T) * 2.1 - u * 3) * 7 * u; return add(K.rump, [wv + (1 - up) * 13 * sin(u * 2.4), lerp(-K.rump[1] + 4, 0, up) * min(1, u * 1.6) + up * 34 * u, 7 + 15 * u * (1 - up * 0.5) - (1 - up) * 22 * u * u + up * 6 * sin(u * 3)]); }); const tail = tube0(tl, u => 3.4 + pf * 4.5 * sin(u * 2.8) - u * 0.9, less(7, 5), fur.o); tail.F.forEach((f, i) => { if (floor(i / less(7, 5)) > 4) f.m = fur.k; }); put(tail);
      const hR = mul(R0, turn(...(q.head || [0, 0, 0]))), hp = { at: W(K.head), R: hR, scale: s }; const hd = faces(c, P, catHead(), hp, B); out.push(...hd); const o = q.eyes ?? 1, wd = q.wide ?? 0.5;
      for (const d of sides) { const e = [d * 4.9, 1.4, -8.9]; if (o > 0.18) { put(over(move(ball0(1, eyeM.ring, less(10, 7), 5), { at: e, turn: [0, d * -0.35, 0], scale: [3.7, 4.1 * o, 2.2] }), 2), hp); put(over(move(ball0(1, eyeM.pup, less(9, 6), 5), { at: add(e, [d * 0.35 - 0.2, 0, -1.3]), turn: [0, d * -0.35, 0], scale: [lerp(1.1, 3, wd), 3.5 * o, 1.4] }), 4), hp); if (o > 0.5) put(over(move(ball0(1, eyeM.glint, 5, 3), { at: add(e, [0.9, 1.5, -2.6]), scale: [0.95, 1.05, 0.6] }), 6), hp); } else put(over(move(tube0([[-2.8, 0.6, 0], [0, -0.8, -0.8], [2.8, 0.6, 0]], 0.55, 4, eyeM.pup), { at: add(e, [0, 0, -1.6]), turn: [0, d * -0.4, 0] }), 4), hp); }
      paint(out);
      const wh = (d, y) => { const a = P.proj(at3(hp.at, hR, s, [d * 4.4, -3.4 + y * 0.6, -10.4])), b = P.proj(at3(hp.at, hR, s, [d * 15, -3 + y * 2.4, -7])); if (a && b) line(c, [a, b], rgba('#6a5a50', 0.6), 0.5 * P.f / a[2] * s); }; if (dot(app(hR, [0, 0, -1]), sub(P.pos, hp.at)) > 0) for (const d of sides) for (const y of [-1, 0.4, 1.8]) wh(d, y);
    } });
  }
  const catShade = (c, P, q) => { if (!q || q.y > 40) return; const p = q.at, n = 14; flat(c, P, list(n, i => [p[0] + 12 + 22 * cos(i / n * tau), (q.floor ?? 1), p[2] + 8 + 17 * sin(i / n * tau)]), rgba('#3a3040', 0.24)); };

  // ---- What really stands in the street: the key's post, two poles with their wires, flags, a stool, and the sign. ----
  const POST = [40, 0, -440], KS = 0.2;
  const postM = lazy(() => { const st = mats.metal('#aab4b8', { metal: 0.55 }), tl = mats.paint('#27696a'), gd = mats.metal('#eab845', { metal: 0.45 }), n = LITE ? 12 : 20; return join(lathe0([[0, 0], [21, 0], [21, 4], [15, 8], [13, 10], [13, 80], [15, 82], [15, 88], [12, 90], [0, 90]], n, st, { hard: true }), over(move(lathe0([[13.4, 0], [13.4, 13]], n, tl), { at: [0, 58, 0] }), 1), over(move(lathe0([[13.6, 0], [13.6, 3]], n, gd), { at: [0, 74, 0] }), 1), over(move(block0(19, 0.8, 6.4, mats.matte('#14181a'), { bevel: 0 }), { at: [1, 89.8, 0] }), 2)); });
  function keyAt(T, P, from) {
    const u = rise(T, 0.9, 3.6), v = rise(T, 15.6, 18.6), turned = rise(T, 20.6, 22), tip = lerp(90 + 24, 90 - 246 * KS, v), yaw = T < 14 ? 0.55 * sin(T * 0.62) : lerp(lerp(0.55 * sin(8.68), 1.3, rise(T, 14, 16)), 0, turned), a = add(POST, [0, tip + 3 * sin(T * 1.7) * (1 - rise(T, 14, 15.6)), 0]), R1 = turn(0, yaw, 0), k = { at: a, R: R1, s: KS, cut: max(0, (90 - tip) / KS) };
    if (u >= 1 || !P) return k; const f = from || { x: 0, y: 0, w: 120 }, d = P.f * 240 * KS / f.w, c0 = [P.pos[0] + f.x / P.f * d, P.pos[1] - (f.y - (P.sy || 0)) / P.f * d, P.pos[2] + d], I3 = turn(0, 0, 0);
    return { at: mid(add(c0, [0, -272 * KS, 0]), a, u), R: mixR(I3, R1, u), s: KS, cut: 0 };
  }
  const POLE = 455, poleM = lazy(() => { const g = mats.matte('#a8a49a'), d = mats.metal('#5a646a', { metal: 0.4 }), n = LITE ? 7 : 12; return join(lathe0([[0, 0], [13, 0], [9, 980], [0, 982]], n, g), move(block0(120, 9, 9, d, { bevel: 0 }), { at: [0, 924, 0] }), move(block0(84, 7, 7, d, { bevel: 0 }), { at: [0, 872, 0] }), move(lathe0([[0, 0], [21, 0], [22, 4], [22, 58], [19, 64], [0, 66]], n, mats.metal('#8a969a', { metal: 0.4 })), { at: [-32, 792, 0] }), ...list(4, i => move(lathe0([[0, 0], [4, 0], [2.4, 5], [4, 9], [0, 12]], 6, mats.plastic('#e8e4d8')), { at: [-52 + i * 35, 933, 0] })), ...list(LITE ? 5 : 10, i => rod([i % 2 ? -19 : 19, 210 + i * 60, 0], [0, 210 + i * 60, 0], 1.8, d, 4))); });
  // The sign's wire: it sags under the sign, springs up when the sign is taken, and swings.
  const LOCK = 165.4, OFF = 160.4, LOW = 48, HITCH = [176, 716 - LOW], wireSag = T => T < OFF ? 62 : 26 + 36 * Math.exp(-(T - OFF) * 1.1) * cos((T - OFF) * 7);
  const wireAt = (T, x, y0 = 946, sag = wireSag(T)) => { const u = x / POLE; return [x, y0 - sag * (1 - u * u), SIGNZ]; };
  // The two rods the sign hung on: they stay on the wire and swing.
  const rods = (c, P, T) => { for (const d of sides) { const a = wireAt(T, d * HITCH[0]), u = max(0, T - OFF), sw = 0.5 * sin(u * 3.4) * Math.exp(-u * 0.5) * unit(u * 3), b = T < OFF ? [d * HITCH[0], HITCH[1], SIGNZ] : [a[0] + 206 * sin(sw * 0.4 * d), a[1] - 206 * cos(sw), a[2] - 206 * sin(sw)]; seg(c, P, a, b, '#3a4448', max(1, 4.6 * P.f / max(60, P.view(b)[2]))); } };
  const HUNG = -16, SIGNZ = HUNG - 24 * RS;
  const signL = lazy(() => ({ ...robotLook(), white: mats.paint('#f4f1e8', { spec: 0.6 }), red: mats.paint('#d23a2e', { spec: 0.5 }) }));
  const nameArt = lazy(() => texture(440, 300, g => { g.fillStyle = '#27696a'; g.fillRect(0, 0, 440, 300); g.strokeStyle = '#ffe9c4'; g.lineWidth = 7; g.strokeRect(13, 13, 414, 274); g.fillStyle = '#ffe9c4'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 78px ' + SANS; g.fillText('TSUBAME', 220, 112, 380); g.fillStyle = '#ffad58'; g.font = '900 50px ' + SANS; g.fillText('CLEANERS', 220, 196, 330); g.fillStyle = '#ffe9c4'; g.font = '900 25px ' + SANS; g.fillText('IN BY TEN, OUT BY FIVE', 220, 248, 360); }));
  const nameM = lazy(() => move(block0(160, 112, 8, mats.paint('#1d5254'), { bevel: 2 }), { at: [0, -56, 0] }));
  // off: how far the wings have gone from the wire (they never do: the robot comes to them); name: the board's own fall.
  function sign(items, c, P, B, T, o = {}) {
    const zf = SIGNZ - 9 * RS, sway = o.sway || 0, base = [0, -LOW, HUNG], N = o.name || { y: 0, r: 0 };
    if (!o.gone) { const w = o.fly || { at: base, R: mul(turn(sway, 0, 0), turn(0, PI, 0)), C: [0, 600, SIGNZ] }; items.push({ d: T > 162 && T < LOCK ? 50 : P.view(w.C)[2] - 1, draw: () => paint(faces(c, P, wingsM(), { at: w.at, R: w.R, scale: RS }, B, { look: signL() })) }); }
    if (N.y !== null) items.push({ d: P.view([0, 600, SIGNZ])[2] - 26, draw: () => { const at = [N.x || 0, 620 - LOW - N.y, zf - (N.z || 0)], R1 = turn(sway + (N.p || 0), 0, N.r || 0); paint(faces(c, P, nameM(), { at, R: R1 }, B)); if (dot(app(R1, [0, 0, -1]), sub(P.pos, at)) > 0) sheet(c, P, (u, v) => at3(at, R1, 1, [(u - 0.5) * 150, 51 - v * 102, -4.6]), nameArt(), { nu: P.yaw || N.r ? 5 : 1, nv: P.pitch || N.r ? 4 : 1, L: L0 }); } });
  }
  const wires = (c, P, T, o) => { const n = LITE ? 14 : 22, thick = z => max(0.8, 3.4 * P.f / max(60, z)), draw1 = f => { let q = []; for (let i = 0; i <= n; i++) { const p = P.proj(f(lerp(-1, 1, i / n))); if (p) q.push([p[0], p[1]]); } if (q.length > 1) line(c, q, '#2c363a', thick(P.view(f(0))[2])); }; draw1(u => wireAt(T, u * POLE)); draw1(u => [u * POLE, 803 + 6 * u * u, 4]); for (const d of sides) draw1(u => u < 0 ? [lerp(d * 1500, d * POLE, u + 1), 946 - 44 * sin((u + 1) * PI), -70] : [lerp(d * POLE, d * POLE * -1, u), 900 - 90 * sin(u * PI), lerp(-70, -640, u)]); };
  // Flags on the two wires that cross over the street. blow(x) from 0 (they hang) to 1 (they stream).
  function flags(items, c, P, T, blow) {
    const cols = ['#ffad58', '#3f9a94', '#f6ecd4', '#d8503c']; for (const d of sides) for (let i = 1; i < 12; i++) { const u = i / 12, p = [lerp(d * POLE, -d * POLE, u), 900 - 90 * sin(u * PI), lerp(-70, -640, u)], v = P.view(p); if (v[2] < 60) continue; const b = blow(p[0]), a = 0.12 * sin(T * 1.3 + i * 1.9 + d) + b * (1.05 + 0.24 * sin(T * 7 + i * 2.1)), D = norm([lerp(-d * 910, 910, 0), 0, -570]), e = norm([-d * 0.85, 0, -0.53]);
      items.push({ d: v[2], draw: () => { const L1 = add(p, e, -17), R2 = add(p, e, 17), t = add(p, [sin(a) * 44, -cos(a) * 44, 6 * sin(T * 5 + i)]), m = add(mid(L1, t, 0.5), [6 * b * sin(T * 8 + i), 0, 0]), m2 = add(mid(R2, t, 0.5), [6 * b * sin(T * 8 + i), 0, 0]); const col = cols[(i + (d > 0 ? 2 : 0)) % 4]; flat(c, P, [L1, R2, m2, m], col); flat(c, P, [m, m2, t], deep(col, 0.12)); } }); }
  }
  const stoolM = lazy(() => { const w = mats.matte('#a8743e'); return join(blk(-19, 19, 40, 45, -15, 15, w), ...[[-15, -11], [15, -11], [-15, 11], [15, 11]].map(([x, z]) => blk(x - 2.4, x + 2.4, 0, 40, z - 2.4, z + 2.4, w)), blk(-15, 15, 16, 19, -2, 2, w)); });
  const bambooM = lazy(() => { const b = mats.plastic('#b8a858'); return join(lathe0([[0, 0], [2.8, 0], [2.6, 290], [0, 290]], LITE ? 5 : 8, b), ...list(6, i => move(lathe0([[3.1, 0], [3.1, 2]], LITE ? 5 : 8, mats.plastic('#8a7c3c')), { at: [0, 30 + i * 44, 0] }))); });
  const look22 = lazy(() => robotLook({ ivory: mats.paint('#f0e4c6', { spec: 0.7 }) }));
  const giant = (items, c, P, B, J, rg) => { for (const b in rg.bones) items.push(...faces(c, P, rg.bones[b], { at: J[b].at, R: J[b].R, scale: J[b].scale }, B, { look: rg === rig23x() ? signLook() : look22() })); };
  const rig23x = lazy(() => robotRig(22, { add: { chest: wingsM() } })), signLook = lazy(() => ({ ...look22(), white: signL().white, red: look22().red }));
  // ---- The giant, and its shadow. It stands far behind the first shot's eye with the low sun at its back, and what lies on
  // the cleaners' wall is only its shadow. Sun: a point at height y throws its shade GK to the right for every step it goes in. ----
  const GK = 0.2, GZ = -1500, GX = GK * GZ, TG = 0.5, SX = 340, SY = 960, REST = { legL: [0, 0, 0.03], legR: [0, 0, -0.03] };
  // What it does all along: it breathes, shifts its weight, tilts its head. Sharp eyes can catch the shadow at it.
  const WAVES = [[143.4, 146.6], [156, 158.8], [183.4, 187]], waving = T => { let k = 0; for (const [a, b] of WAVES) k = max(k, hold(T, a, a + 0.7, b - 0.7, b)); return k; };
  function giantPose(T) {
    const still = hold(T, 125, 125.3, 132, 134), br = sin(T * 1.1) * (1 - still), way = sin(T * 0.43) * (1 - still) + 1.3 * hold(T, 9, 10.6, 13, 14.6) - 1.4 * hold(T, 98, 99.4, 102, 103.6), tilt = 0.2 * hold(T, 29.6, 30.8, 34, 35.4) - 0.24 * hold(T, 46.4, 47.6, 50.6, 51.6) + 0.22 * hold(T, 61, 62, 64, 65) - 0.2 * hold(T, 86, 87, 89, 90) + 0.2 * hold(T, 117, 118, 119.4, 120.4) + 0.24 * hold(T, 140.8, 141.8, 143, 144), fidget = hold(T, 21, 22.4, 24, 25.4) + hold(T, 73.4, 74.6, 76, 77), wv = waving(T), flap = sin(T * 6.4) * wv;
    const seen1 = rise(T, 153.6, 155) * (1 - rise(T, 164.6, 165.4)), brace = hold(T, 163.4, 164.6, 165.4, 166.6), hit = T > LOCK ? Math.exp(-(T - LOCK) * 2.4) * sin((T - LOCK) * 8) : 0, proud = rise(T, 166.4, 167.8) * (1 - rise(T, 171, 171.4));
    return { root: [2.6 * way, 0, 0], hips: [0, 0, 0.018 * way], chest: [0.012 * br - 0.1 * seen1 + 0.1 * brace - 0.14 * hit + 0.06 * proud, 0.05 * way, -0.03 * way + 0.03 * tilt + (T > 180 ? 0.13 * sin((T - 183.4) * 4.4) * wv : 0)], head: [-0.34 * seen1 + 0.06 * br * 0.3, 0.5 * tilt, tilt + (T > 180 ? 0.16 * sin((T - 183.4) * 4.4 - 0.5) * wv : 0)], armL: [0.05 + 0.2 * brace, 0, 0.08 + 0.02 * br + 0.16 * brace + 0.2 * proud], armR: [0.05 + 0.2 * brace, 0, lerp(-0.08 - 0.02 * br - 0.16 * brace - 0.2 * proud - 0.12 * fidget, -1.5, T > 180 ? 0 : wv)], foreL: [0.14, 0, 0], foreR: [0.14 + 0.5 * fidget, 0, lerp(-0.1 * fidget, -1.25 + 0.36 * flap, T > 180 ? 0 : wv)], legL: [0, 0, 0.05 + 0.012 * way], legR: [0, 0, -0.05 + 0.012 * way], footL: [0, 0, -0.05], footR: [0, 0, 0.05] };
  }
  const winged = T => T >= LOCK, giantRig = T => winged(T) ? rig23x() : rig22();
  const giantAt = (T, home) => giantRig(T).solve(home ? { yaw: PI, scale: RS } : { x: GX, z: GZ, yaw: PI + 0.42 * hold(T, 167, 168.6, 172, 173), scale: RS }, giantPose(T));
  // Its outline as the sun sees it, one soft dark picture: x from -SX to SX, y from 0 to SY. Every limb is cut out once and
  // then only turned and laid down, forty times a second.
  const cutout = M => { const V = M.V, xs = V.map(v => v[0]), ys = V.map(v => v[1]), x0 = min(...xs) - 3, y0 = min(...ys) - 3, w = max(...xs) + 3 - x0, h = max(...ys) + 3 - y0, k = 0.8; return { x0, y0, w, h, pic: texture(ceil(w * k), ceil(h * k), (g, W, H) => { g.scale(W / w, H / h); g.translate(-x0, -y0); g.fillStyle = '#1c2c44'; for (const f of M.F) { g.beginPath(); f.v.forEach((i, n) => n ? g.lineTo(V[i][0], V[i][1]) : g.moveTo(V[i][0], V[i][1])); g.closePath(); g.fill(); } }) }; };
  const cuts22 = lazy(() => { const o = {}; for (const b in rig22().bones) o[b] = cutout(rig22().bones[b]); return o; }), cuts23 = lazy(() => ({ ...cuts22(), chest: cutout(rig23x().bones.chest) }));
  const silhouette = lazy(() => { const k = LITE ? 0.16 : 0.22, w = ceil(2 * SX * k), h = ceil(SY * k), A = texture(w, h, () => {}), B = texture(w, h, () => {}); let at = -9;
    return T => { const q = floor(T * 40) / 40; if (q === at) return B; at = q; const J = giantAt(q, true), cuts = winged(q) ? cuts23() : cuts22(), g = A.getContext('2d'), o = B.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h);
      for (const b in cuts) { const { x0, y0, w: cw, h: ch, pic } = cuts[b], { at: p, R: M, scale } = J[b], e = k * scale; g.setTransform(e * M[0], -e * M[3], e * M[1], -e * M[4], (p[0] + SX) * k, (SY - p[1]) * k); g.drawImage(pic, x0, y0, cw, ch); }
      o.clearRect(0, 0, w, h); const r = LITE ? 0.8 : 1.1; for (const [x, y, e] of [[0, 0, 0.5], [r, 0, 0.3], [-r, 0, 0.3], [0, r, 0.3], [0, -r, 0.3], [0, 0, 0.55]]) { o.globalAlpha = e; o.drawImage(A, x, y); } o.globalAlpha = 1; return B; }; });
  const shade = T => silhouette()(T);
  // On the wall, LOW lower than it stands (the sun is a little above the ground); on a sheet in the air it lies as deep as that hangs.
  const DARK = 0.42;
  function wallShade(c, P, T, z = 0, a = DARK, free) {
    if (a < 0.01) return; const pic = shade(T), dx = GK * z, x0 = free ? -SX : -300, x1 = free ? SX : 300, y1 = free ? SY : 800 + LOW, k = pic.width / (2 * SX); c.save(); c.globalAlpha *= a;
    if (!P.yaw && !P.pitch) { const p = P.proj([x0 + dx, y1 - LOW, z - 0.5]), q = P.proj([x1 + dx, 0, z - 0.5]); if (p && q) c.drawImage(pic, (x0 + SX) * k, (SY - y1) * k, (x1 - x0) * k, (y1 - LOW) * k, p[0], p[1], q[0] - p[0], q[1] - p[1]); }
    else { const p = [[-300, 800], [300, 800], [300, 0], [-300, 0]].map(([x, y]) => P.proj([x, y, z])); if (!free && p.every(Boolean)) { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.clip(); } sheet(c, P, (u, v) => [lerp(-SX, SX, u) + dx, lerp(SY, 0, v) - LOW, z - 0.5], pic, { nu: LITE ? 4 : 6, nv: LITE ? 6 : 9, alpha: true }); }
    c.restore();
  }
  // Its legs' shade comes over the stones to the wall, and is lost in the light on the way to us.
  function legShade(c, P, T, a) {
    if (a < 0.01) return; const J = giantAt(T, true); for (const s of ['L', 'R']) { const x = J['foot' + s].at[0], n = 9; for (let i = 0; i < n; i++) { const z0 = -390 * i / n, z1 = -390 * (i + 1) / n, w = z => 34 - z * 0.01; flat(c, P, [[x - w(z0) + z0 * GK, 0.8, z0], [x + w(z0) + z0 * GK, 0.8, z0], [x + w(z1) + z1 * GK, 0.8, z1], [x - w(z1) + z1 * GK, 0.8, z1]], rgba('#1c2c44', 0.3 * a * (1 - (i + 0.5) / n))); } }
  }
  // All of it on the open ground, from its feet behind us to its head far out on the grass.
  const onGround = (x, y) => { const z = GZ + y / TG; return [GX + x + (z - GZ) * GK, 0.9, z]; };
  function fieldShade(c, P, T, a) { if (a < 0.01) return; c.save(); c.globalAlpha *= a; sheet(c, P, (u, v) => onGround(lerp(-SX, SX, u), lerp(SY, 0, v)), shade(T), { nu: LITE ? 3 : 4, nv: LITE ? 14 : 20, alpha: true }); c.restore(); }
  const giantL = lazy(() => lamps({ sun: { dir: norm([-GK, TG, -1]), col: '#ffe2b0', power: 1.1 }, amb: 0.74, sky: '#dcecf4', ground: '#cfc49a', rim: '#fff0c8', env: 0.8 }));

  // ---- The sign's own way. A swallow after all: it drops off its wire, sweeps over everybody's heads, goes round the giant
  // and comes to rest on its back, where it belongs. ----
  const MIDW = [0, 352, 24], PATH = route([[OFF, [0, 352 * RS - LOW, SIGNZ]], [OFF + 0.5, [0, 470, -90]], [161.5, [-60, 640, -560]], [162.3, [-360, 830, -1020]], [163.1, [-700, 900, -1480]], [163.8, [-740, 860, -1880]], [164.4, [-470, 740, -2010]], [164.9, [-320, 610, -1790]], [LOCK, [GX, 352 * RS, GZ - 23 * RS]]]);
  function swallow(T) {
    const J = giantAt(T), goal = giantRig(T).point(J, 'chest', MIDW), C0 = PATH(T), C = T > 164.6 ? mid(C0, goal, rise(T, 164.6, LOCK)) : C0, A = PATH(T - 0.05), B1 = PATH(T + 0.05), v = norm(sub(B1, A)), g = rise(T, OFF + 0.1, OFF + 0.8) * (1 - rise(T, 164.3, LOCK - 0.05)) * 0.9;
    const side = -1, up1 = norm(mid([0, 1, 0], v, g)), h = norm([v[0] * g, 0, lerp(-1, v[2], rise(T, 163.4, 164.5))]), X0 = norm(cross(up1, h)), Z0 = cross(X0, up1), r = 0.7 * hold(T, 162.4, 163.2, 164, 164.7) + 0.42 * sin((T - OFF) * 5) * hold(T, OFF, OFF + 0.3, 162, 163);
    const X1 = add(mid([0, 0, 0], X0, cos(r)), Z0, sin(r) * side), Z1 = cross(X1, up1), M = [X1[0], up1[0], Z1[0], X1[1], up1[1], Z1[1], X1[2], up1[2], Z1[2]]; const R1 = mixR(M, mul(J.chest.R, turn(0, PI, 0)), rise(T, 164.9, LOCK)); return { R: R1, at: add(C, app(R1, MIDW), -RS), C };
  }

  // ---- The cloths and when each one goes. ----
  const gust = (t, a, b, c, d) => hold(t, a, b, c, d), swirl1 = (p, t, k) => k * sin(p[0] * 0.013 + t * 3.1) * cos(p[1] * 0.011 - t * 2.3);
  const net = (nu, nv) => LITE ? { nu: round(nu * 0.7), nv: round(nv * 0.7) } : { nu, nv };
  const from1 = (q, spec) => ({ w: q[1] - q[0], h: q[3] - q[2], x0: q[0], y1: q[3], z: q[4], ...spec });
  const CLOTH = {
    // the poster: its foot comes loose, then the rest, corner last
    bill: lazy(() => weave(from1(BILL, { ...net(9, 11), t0: 57.4, dur: 5.6, peg: (u, v) => 57.6 + 0.9 * (1 - v) + (v < 0.2 ? 0.5 + 0.9 * (1 - u) : 0.35 * (1 - u)), air: (p, t, u, v) => { const g = gust(t, 57.5, 59, 61.8, 63); return [-60 * g, 120 * g + swirl1(p, t, 60), -230 * g + 90 * sin(t * 13 + v * 5)]; } }))),
    // post box and bicycle, hung between two canes
    bike: lazy(() => weave(from1(BIKE, { ...net(12, 13), t0: 66.6, dur: 9, peg: (u, v) => u === 0 ? 71.2 + 0.5 * v : u === 1 ? 70 + 0.9 * (1 - v) : v === 0 ? 70.2 + 1 * (1 - u) : 0, air: (p, t, u, v) => { const g = rise(t, 66.8, 68.4), b = rise(t, 69.8, 70.8); return [(-40 - 330 * b) * g + swirl1(p, t, 40), (30 + 520 * b) * g, (-240 - 40 * b) * g + 130 * sin(t * 4.2 + v * 4 + u * 3) * g]; } }))),
    stall: lazy(() => weave(from1(STALL, { ...net(15, 18), t0: 78, dur: 12, peg: (u, v) => u === 0 ? 82.7 + 0.6 * (1 - v) : u === 1 ? 85 + 0.35 * v : v === 0 ? 83 + 1.1 * u : 0, air: (p, t, u, v) => { const in1 = rise(t, 78.4, 80.4), b = rise(t, 82.4, 83.2), up = rise(t, 84.2, 85.2); return [620 * rise(t, 83.2, 84) - 500 * rise(t, 85.3, 86) + swirl1(p, t, 60), in1 * 40 + 190 * up + 420 * rise(t, 85.2, 85.9), (150 * hold(t, 78.4, 79.8, 81.2, 82.2) - 560 * b + 60 * sin(t * 5 + v * 6)) * in1]; } }))),
    // the shop fronts: the hem lifts, a belly fills, the pegs pop along the top
    left: lazy(() => weave({ ...net(26, 17), w: 960, h: 640, x0: -1260, y1: 640, z: 0, t0: 90.4, dur: 9.6, peg: (u, v) => v === 0 ? 93.8 + 2.1 * (1 - u) : u === 0 || u === 1 ? 91 + 1.3 * (1 - v) : 90.5 + 0.8 * (1 - v), air: (p, t, u, v) => { const g = rise(t, 90.6, 92.4), b = rise(t, 94.6, 96.4); return [(-120 - 420 * b) * g + swirl1(p, t, 90), (70 + 340 * b) * g, (-420 + 640 * b + 160 * sin(t * 3 - u * 6)) * g]; }, hit: ground })),
    right: lazy(() => weave({ ...net(26, 18), w: 960, h: 700, x0: 300, y1: 700, z: 0, t0: 94.6, dur: 9.8, peg: (u, v) => v === 0 ? 98 + 2 * u : u === 0 || u === 1 ? 95.2 + 1.3 * (1 - v) : 94.7 + 0.8 * (1 - v), air: (p, t, u, v) => { const g = rise(t, 94.8, 96.6), b = rise(t, 98.8, 100.6); return [(120 + 440 * b) * g + swirl1(p, t, 90), (70 + 360 * b) * g, (-420 + 640 * b + 160 * sin(t * 3 + u * 6)) * g]; }, hit: ground })),
    // the last one: its hem lifts and stays up long enough to look under it; then the pegs pop along the top and it sails off
    mid: lazy(() => weave({ ...(LITE ? { nu: 13, nv: 17 } : { nu: 24, nv: 32 }), w: 600, h: 800, x0: -300, y1: 800, z: 0, t0: 128, dur: 9.6, hz: 20, iter: 6, peg: (u, v) => v === 0 ? 132 + 0.7 * u : u === 0 || u === 1 ? 128.2 + 0.9 * (1 - v) : 128.1 + 0.5 * (1 - v), air: (p, t, u, v) => { const g = rise(t, 128.2, 129.4), b = rise(t, 131.4, 132.4), c = rise(t, 132.8, 134.2); return [30 * g + 820 * c + swirl1(p, t, 70 + 60 * b), (60 + 330 * b + 420 * c) * g, (470 + 60 * sin(t * 2.6 + u * 4) + 560 * b + 60 * c) * g]; }, hit: ground }))
  };
  function ground(q, i, old) { if (q[i + 1] < 4) { q[i + 1] = 4; q[i] = lerp(q[i], old[i], 0.3); q[i + 2] = lerp(q[i + 2], old[i + 2], 0.3); } }
  // White light that leaves a sheet hanging straight exactly as it was painted, and shades its folds.
  const clothL = lazy(() => lamps({ sun: { dir: norm([-0.8, 0.5, -0.5]), col: '#ffffff', power: 0.95 }, amb: 0.42, sky: '#eef2f4', ground: '#b8b0a4', env: 0.8 })), groundDim = lazy(() => 1 / shine(mats.matte('#ffffff', { spec: 0, wrap: 0.35, rim: 0, two: true }), [0, 1, 0], [0, 0, -400], beams(clothL(), EYE))[1]), clothDim = lazy(() => 1 / shine(mats.matte('#ffffff', { spec: 0, wrap: 0.35, rim: 0, two: true }), [0, 0, -1], [0, 300, 0], beams(clothL(), EYE))[1]);
  // A sheet that only hangs there. From a camera that looks straight at it, one picture; else a few pieces. bow(u, v): a swelling.
  function hang(c, P, q, pic, bow) {
    const [x0, x1, y0, y1, z] = q; if (!P.yaw && !P.pitch && !bow) { const a = P.proj([x0, y1, z]), b = P.proj([x1, y0, z]); if (a && b) c.drawImage(pic, a[0], a[1], b[0] - a[0], b[1] - a[1]); return; }
    const w = x1 - x0; sheet(c, P, (u, v) => { const o = bow ? bow(u, v) : [0, 0, 0]; return [lerp(x0, x1, u) + o[0], lerp(y1, y0, v) + o[1], z + o[2]]; }, pic, { nu: LITE ? max(6, ceil(w / 90)) : max(8, ceil(w / 55)), nv: LITE ? 8 : 12 });
  }
  // The poster's own way: it blows against him, slides down him from head to foot, and is off; what it has passed is empty.
  const slip = T => { const u = rise(T, 60.5, 61.9), a = [SPOTS.red[0] + 4, lerp(166, 40, u), SPOTS.red[1] - 30], v = go(T, 61.9, 63.6); return [a[0] - 330 * v * v, a[1] + 40 * v + 260 * v * v, a[2] - 420 * v * v - 60 * v]; };
  const billAt = T => { const S = CLOTH.bill().at(min(T, 61.6)), k = rise(T, 59.7, 60.5), o = slip(T), v1 = go(T, 61.9, 63.6); return (u, v) => { const x = (u - 0.5) * 84, y = (0.5 - v) * 112, f = 5 * sin(u * 6 + T * 9) * (0.4 + v) - 9 * (2 * u - 1) ** 2, a = 1.4 * v1, q = [o[0] + x, o[1] + y * cos(a), o[2] + f + y * sin(a) + 9]; return k >= 1 ? q : mid(S.p(u, v), q, k); }; };
  const fly = (c, P, S, T, pic) => { if (S === CLOTH.bill()) return sheet(c, P, billAt(T), pic, { nu: 6, nv: 8, L: clothL(), back: rawCloth(), dim: clothDim() }); S.at(T); sheet(c, P, S.p, pic, { nu: S.nu, nv: S.nv, L: clothL(), back: rawCloth(), dim: clothDim() }); };
  const FRONT = { left: [-1260, -300, 0, 640, 0], right: [300, 1260, 0, 700, 0], mid: [-300, 300, 0, 800, 0], stall: STALL, bike: BIKE, bill: BILL };
  // The hem of a hanging cloth stirs a little when there is wind: the first thing that gives the street away.
  const hem = (T, k, n) => k <= 0.01 ? null : (u, v) => { const e = max(0, v - 0.72) / 0.28; return [0, 9 * k * e * e * (0.6 + 0.4 * sin(u * 9 + T * 2)), -k * e * e * (16 + 12 * sin(u * 11 - T * 3.4 + n))]; };
  // The street, pulled off like a tablecloth. It runs along the ground and then up a curve into the sky.
  const PULL = 106.2, slide = t => { const u = max(0, t - PULL); return 72 * u * u; };
  const track = s => { if (s < 700) return [s, 0, 0]; const u = s - 700, r = 1500, a = min(u / r, 0.72), over1 = max(0, u - 0.72 * r); return [700 + r * sin(a) + over1 * cos(0.72), r * (1 - cos(a)) + over1 * sin(0.72), 0.0002 * u * u]; };
  function roadAt(u, v, T) {
    const s0 = lerp(-ROADX, ROADX, u), S = slide(T), s = s0 + S, p = track(s), go1 = rise(T, PULL - 1.4, PULL + 0.3), wv = go1 * (7 + 16 * unit(S / 500)), tail = Math.exp(-u / 0.05) * unit(S / 120), rip = wv * (0.6 + 0.4 * sin(v * 5 + 1)) * (1 + sin(s0 / 95 + T * 6.5)) * (s < 640 ? 0.5 + 0.5 * unit((s0 + 900) / 700) : 1) + tail * 95 * (0.6 + 0.4 * sin(T * 9 + v * 6)), hump = T < PULL + 0.6 ? 70 * Math.exp(-(((s0 - lerp(1300, -1500, go(T, PULL - 1.6, PULL + 0.5))) / 150) ** 2)) : 0;
    return [p[0], 2 + p[1] + rip + hump, -1000 * v + p[2] + 10 * go1 * sin(s0 / 160 + T * 3)];
  }
  const roadFly = (c, P, T) => { const n = LITE ? 26 : 40, far = track(slide(T))[0]; if (far > 9000) return; sheet(c, P, (u, v) => roadAt(u, v, T), paveArt(), { nu: n, nv: LITE ? 6 : 9, L: clothL(), back: rawCloth(), dim: groundDim() }); };

  // ---- What is really there: a grass plot at the edge of town, under a wide sky. ----
  const puffs = lazy(() => list(3, k => puff(5 + k * 11, { hi: '#ffffff', mid: '#e8eeec', lo: '#a8c4c8', from: [-0.5, -0.8], size: LITE ? 160 : 224 }))), bush = lazy(() => list(2, k => puff(40 + k * 9, { hi: '#a8c468', mid: '#5f9450', lo: '#2f5e48', from: [-0.5, -0.8], size: 160, lobes: 60 })));
  const CLOUDS = [[-5200, 3300, 9000, 1500, 0], [-3100, 3700, 9400, 1100, 1], [1800, 4700, 9000, 1700, 2], [4300, 3100, 9000, 1300, 0], [700, 2300, 11000, 1200, 1], [-900, 6900, 9200, 1500, 2], [7400, 4300, 7000, 1500, 1], [-8200, 3600, 6000, 1600, 2], [-6500, 3900, -7600, 1500, 0], [1200, 4300, -9800, 1400, 1], [-3000, 6400, -9200, 1700, 2], [4600, 3300, -9000, 1300, 0], [10500, 3300, 2500, 1500, 0], [3000, 7600, 8800, 1300, 0]];
  function land(c, P, T, X, Y, bare) { const gale = windAt(T, 0), away1 = cos(P.yaw) < 0.8;
    const h = P.horizon, X1 = X + 60, y0 = seen.y0 - 20, y1 = seen.y1 + 20, g = c.createLinearGradient(0, h - 1500, 0, h + 20); ['#3f93b0', '#7cc0c8', '#c4e2d4', '#fbeccc'].forEach((q, i) => g.addColorStop([0, 0.45, 0.78, 1][i], q)); c.fillStyle = g; c.fillRect(-X1, y0, 2 * X1, min(y1, h + 2) - y0);
    if (away1) { const p = P.proj([P.pos[0] - GK * 9000, 9000 * TG, P.pos[2] - 9000]); if (p) { glow(c, p[0], p[1], 900, '#ffdf9a', 0.75); glow(c, p[0], p[1], 300, '#fff6dc', 0.95); disc(c, p[0], p[1], 46, '#fffdf2'); } }
    for (const [x, y, z, r, k] of CLOUDS) { const p = P.proj([x + T * 7, y, z]); if (!p || abs(p[0]) > X1 + r) continue; c.save(); c.translate(p[0], p[1]); c.scale(1, 0.5); billow(c, puffs()[k], 0, 0, r * P.f / p[2], 0.95, 0); c.restore(); }
    if (h > y1) return;
    const ridge = (R1, H, seed, col) => { const q = []; for (let i = 0; i <= 40; i++) { const a = P.yaw + (i / 40 - 0.5) * 2.4, p = P.proj([P.pos[0] + sin(a) * R1, H * (0.55 + 0.35 * sin(a * 3 + seed) + 0.2 * sin(a * 7 + seed * 2) + 0.08 * sin(a * 17)), P.pos[2] + cos(a) * R1]); if (p) q.push([clamp(p[0], -X1 - 50, X1 + 50), p[1]]); } if (q.length > 1) poly(c, [...q, [q[q.length - 1][0], h + 3], [q[0][0], h + 3]], col); }; ridge(9000, 1500, 1, '#9cc4c4'); ridge(7000, 900, 4, '#7aae9c');
    const gr = c.createLinearGradient(0, h, 0, h + 700); ['#9cbc84', '#7fae5c', '#6a9c4c', '#568a42'].forEach((q, i) => gr.addColorStop([0, 0.08, 0.4, 1][i], q)); c.fillStyle = gr; c.fillRect(-X1, h, 2 * X1, max(0, y1 - h)); if (bare) return;
    // the town, far off: blocks of pale wall
    for (let i = 0; i < 46; i++) { const x = lerp(-5200, 5200, noise(i * 3 + 2)), z = 2700 + 1500 * noise(i * 7), w = 90 + 130 * noise(i), hh = 90 + 260 * noise(i * 5) ** 2, a = P.proj([x, hh, z]), b = P.proj([x + w, 0, z]); if (!a || !b || b[0] < -X1 || a[0] > X1) continue; const q = tint(['#e8dcc8', '#d8c0a8', '#c8d0cc', '#e0cdb4'][i % 4], '#a8ccc8', 0.45); c.fillStyle = q; c.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); c.fillStyle = deep(q, 0.16); c.fillRect(lerp(a[0], b[0], 0.72), a[1], (b[0] - a[0]) * 0.28, b[1] - a[1]); }
    const tree = (x, z, r, k) => { const p = P.proj([x, r * 0.95, z]), b = P.proj([x, 0, z]); if (!p || p[2] < 120) return; const s = r * P.f / p[2]; if (abs(p[0]) > X1 + s) return; line(c, [[p[0], p[1]], [b[0], b[1]]], '#5a4634', max(1, 16 * P.f / p[2])); billow(c, bush()[k], p[0], p[1], s, 1, 0); billow(c, bush()[1 - k], p[0] + s * 0.5, p[1] + s * 0.25, s * 0.7, 1, 0); }; if (away1) for (let i = 0; i < 13; i++) tree(P.pos[0] - 900 + lerp(-2600, 2600, i / 12) + 160 * noise(i + 60), -4300 + 420 * noise(i * 3 + 9), 260 + 130 * noise(i * 5 + 3), i % 2); if (cos(P.yaw) > -0.5) for (let i = 0; i < 17; i++) tree(lerp(-3300, 3300, i / 16) + 160 * noise(i), 1500 + 420 * noise(i * 3), 170 + 80 * noise(i * 5), i % 2);
    // the plot: a meadow that nobody has mown for a while, a path trodden across it, a puddle and flowers
    for (const [q, col] of MEADOW()) { const p = q[0]; if (P.view([p[3], 0, p[4]])[2] > -p[5]) flat(c, P, q.map(v => v.slice(0, 3)), col); }
    for (const y of [38, 66]) { const a = P.view([-1700, y, 560]), b = P.view([1700, y, 560]); if (max(a[2], b[2]) > 60) seg(c, P, [-1700, y, 560], [1700, y, 560], '#8a6a4a', max(1, 7 * P.f / max(300, (a[2] + b[2]) / 2))); } for (let i = 0; i <= 28; i++) { const x = -1700 + i * 121; seg(c, P, [x, 0, 560], [x, 80, 560], '#7a5a3e', max(1, 9 * P.f / max(300, P.view([x, 40, 560])[2]))); }
    for (let k = 0; k < 3; k++) { c.beginPath(); for (let i = k; i < TUFTS.length; i += 3) { const [x, z, big] = TUFTS[i], p = P.proj([x, 0, z]); if (!p || p[2] < 70 || abs(p[0]) > X1) continue; const s = P.f / p[2] * big, w = (3 + 9 * gale) * sin(T * 3 + x * 0.01) + 9 * gale; if (s < 0.09) continue; for (const [a, b] of [[-7, 17], [-2, 25], [4, 20], [9, 14]]) { c.moveTo(p[0] + a * 0.5 * s, p[1]); c.lineTo(p[0] + (a + w) * s, p[1] - b * s); } } c.strokeStyle = ['#3f7a38', '#9cc45a', '#5f9a44'][k]; c.lineWidth = 2.6; c.stroke(); }
    BLOOM.forEach(([x, z, k], i) => { const p = P.proj([x, 13 + 5 * noise(i), z]); if (!p || p[2] < 70 || abs(p[0]) > X1) return; const s = P.f / p[2], r = 4.2 * s; if (r < 0.7) return; const X2 = p[0] + (2 + 6 * gale) * sin(T * 2.4 + x * 0.01) * s; disc(c, X2, p[1], r, ['#ffffff', '#ffd64a', '#f4a0b8'][k]); if (r > 1.8) disc(c, X2, p[1], r * 0.42, k === 1 ? '#c88a20' : '#f0b83a'); });
  }
  // Shapes on the ground, once and for all: [corners (the first also has its middle and size), colour].
  const MEADOW = lazy(() => { const o = [], blob = (x, z, rx, rz, col, y, s) => { const n = y > 0.38 ? 20 : 11, q = list(n, i => { const a = i / n * tau, r = y > 0.38 ? 0.94 + 0.1 * sin(a * 3 + s) : 0.78 + 0.34 * noise(i * 3 + s); return [x + cos(a) * rx * r, y, z + sin(a) * rz * r]; }); q[0].push(x, z, max(rx, rz)); o.push([q, col]); };
    for (let i = 0; i < some(34, 0.65); i++) blob(lerp(-1900, 1900, noise(i * 5 + 2)), lerp(-2700, 1350, noise(i * 7 + 4)), 170 + 260 * noise(i * 3), 90 + 130 * noise(i * 11), ['#7db257', '#5d9445', '#8cbc5e', '#6ba24c'][i % 4], 0.2, i);
    for (let i = 0; i < 9; i++) { const u = i / 8; blob(lerp(-1150, 560, u) + 60 * sin(u * 7), lerp(-150, 900, u) + 50 * cos(u * 6), 150, 74, i % 2 ? '#b9a873' : '#c4b482', 0.35, i + 50); }
    blob(-330, -470, 118, 48, '#a4935f', 0.4, 71); blob(-330, -470, 100, 38, '#8cc4d2', 0.5, 71); blob(-318, -460, 62, 17, '#cfeaec', 0.6, 75); blob(420, -640, 150, 60, '#c0b07c', 0.36, 80); return o; });
  const TUFTS = list(some(420, 0.55), i => [lerp(-1500, 1500, noise(i * 3 + 7)), lerp(-2300, 700, noise(i * 5 + 1)), 0.9 + 0.9 * noise(i * 13)]), BLOOM = list(some(230, 0.55), i => { const g1 = i % 17, x = lerp(-1050, 1050, noise(g1 * 3 + 1)), z = lerp(-1500, 420, noise(g1 * 7 + 5)); return [x + 230 * (noise(i * 3) - 0.5), z + 170 * (noise(i * 11) - 0.5), g1 % 3]; });

  // ---- Who is where, and what the three do. ----
  const GO = { red: 61.9, blue: 71.5, yellow: 84.72 }, BACK = 171.6;
  function redAt(T) {
    const [x, z, yaw] = SPOTS.red, fan1 = hold(T, 35.5, 36, 38.6, 39.2) + hold(T, 41, 41.6, 50, 51) * 0.6 + hold(T, 55.2, 56, 60, 60.6) * 1.4 + 0.25, w = sin(T * 6.4) * 0.42 * fan1, look = T > 53 && T < GO.red ? rise(T, 55, 56) : 0;
    return { who: 'red', x, z, yaw, under: undefined, ...(T > 60.4 && T < 62 ? { under: slip(T)[1] + 50 } : {}), pose: breathe({ ...LEAN, foreR: [1.75, 0.2, 0.1 + w], armR: [0.55 + 0.1 * w, 0, -0.2 - 0.2 * w], head: [0.1 - 0.05 * look, lerp(0.25 + 0.3 * sin(T * 0.4), -0.75, look), 0.05] }, T, 1), eyes: blink(T, 1), mouth: 'smile', brow: look };
  }
  const blink = (T, n) => 1 - hold(frac((T + n * 1.7) / 4.3) * 4.3, 0.1, 0.17, 0.2, 0.3);
  function blueAt(T) {
    const [x, z, yaw] = SPOTS.blue, puff1 = T < 40 ? 7.2 * rise(T, 33.6, 36.6) * (T < 37 ? 1 : 0) : 13.5 * rise(T, 66.2, 69.7) * (T < 69.8 ? 1 : 0);
    return { who: 'blue', x, z, yaw, pose: breathe({ ...IDLE, head: [0.02 - 0.012 * puff1, -0.2 + 0.25 * sin(T * 0.33 + 1), 0.08 - 0.006 * puff1] }, T, 5), eyes: blink(T, 2) * (1 - 0.35 * unit(puff1 / 8)), gum: puff1, mouth: 'smile', brow: puff1 / 10 };
  }
  function yellowAt(T) {
    const [x, z, yaw] = SPOTS.yellow, yawn = hold(T, 29, 30.2, 31.6, 32.8), nap = T < 28 || T > 45 ? 0.75 : 0.35, tickle = hold(T, 79.4, 81.8, 82.35, 82.5), sneeze = hold(T, 82.4, 82.55, 82.9, 84), ah = tickle * (0.7 + 0.3 * sin(T * 9)), up = rise(T, 77, 78);
    const p = blendP(SIT, { ...SIT, chest: [-0.2, 0, 0], head: [-0.42, 0, 0], armR: [1.2, 0, 0.3], foreR: [1.7, 0, 0.5] }, max(yawn, ah)), q = blendP(p, { ...SIT, chest: [0.72, 0, 0], head: [0.45, 0, 0], armL: [0.9, 0, 0.2], armR: [0.9, 0, -0.2] }, sneeze);
    return { who: 'yellow', x, z, yaw, pose: breathe({ ...q, head: add(q.head, [0.16 * nap * (1 - max(yawn, ah, sneeze, up * (T < 90 ? 1 : 0))) + 0.05 * sin(T * 0.8), 0, 0]) }, T, 9), eyes: max(yawn, sneeze) > 0.3 ? 0 : ah > 0.3 ? 0.5 : T < 28 || T > 45 && T < 78 ? 0.35 : blink(T, 3), mouth: yawn + ah + sneeze > 0.1 ? 'open' : 'smile', wide: max(yawn * 1.25, ah, sneeze * 1.3) };
  }
  const blendP = rig.blend;
  // They ride off on the street: standing on it, knees bent, one behind the other.
  const SURF = { hips: [0, 1.1, 0], root: [0, -9, 0], chest: [0.25, 0.1, 0], head: [-0.1, -0.7, 0], armL: [0.3, 0, 1.25], armR: [0.3, 0, -1.25], foreL: [0.4, 0, 0], foreR: [0.4, 0, 0], legL: [0.6, 0, 0.34], legR: [0.45, 0, -0.34], shinL: [-0.85, 0, 0], shinR: [-0.8, 0, 0], footL: [0.3, 0, 0], footR: [0.3, 0, 0] };
  const riders = T => [['redBare', 0.36, 0.36], ['blue', 0.3, 0.56], ['yellow', 0.235, 0.44]].map(([who, u, v], i) => { const p = roadAt(u, v, T), q = roadAt(u + 0.02, v, T), up1 = rise(T, PULL - 1 + i * 0.15, PULL + i * 0.15); return { who, shade: 1 - rise(T, 104.6, 105.6), x: p[0], y: p[1], z: p[2], yaw: -PI / 2, scale: 1, pose: blendP(breathe(IDLE, T, i), { ...SURF, chest: [0.25 + 0.1 * sin(T * 5 + i), 0.1, 0.1 * sin(T * 4 + i * 2)] }, up1), eyes: 1, mouth: up1 > 0.5 ? 'open' : 'smile', wide: 0.7 * go(up1, 0.5, 1), slope: atan2(q[1] - p[1], q[0] - p[0]) }; });
  // In the field: they run in, find the giant's shape on the last wall, and unveil it. At the end they call the street back.
  const THROW = { chest: [-0.2, 0, 0], head: [-0.3, 0, 0], armL: [2.7, 0, 0.35], armR: [2.7, 0, -0.35], foreL: [0.2, 0, 0], foreR: [0.2, 0, 0], legL: [0.1, 0, 0.14], legR: [-0.1, 0, -0.14] }, DUCK = { root: [0, -16, 0], chest: [0.5, 0, 0], head: [-0.2, 0, 0], armL: [0.5, 0, 0.3], armR: [0.5, 0, -0.3], foreL: [0.5, 0, 0], foreR: [0.5, 0, 0], legL: [0.8, 0, 0.12], legR: [0.8, 0, -0.12], shinL: [-1.2, 0, 0], shinR: [-1.2, 0, 0], footL: [0.4, 0, 0], footR: [0.4, 0, 0] };
  const LINEUP = { red: [-214, -262], blue: [-146, -330], yellow: [-292, -322] };
  const POINT = { armR: [1.95, 0, 0.1], foreR: [0.12, 0, 0], head: [-0.42, 0.1, 0] }, WIND = { chest: [-0.12, 0.75, 0], armR: [0.9, 0, -1.5], foreR: [0.9, 0, 0], legR: [-0.35, 0, -0.12], legL: [0.3, 0, 0.12], shinL: [-0.3, 0, 0], head: [-0.2, -0.5, 0] }, SWING = { root: [0, -8, 0], chest: [0.35, -0.7, 0], armR: [1.7, 0, 0.7], foreR: [0.2, 0, 0], legL: [0.55, 0, 0.14], shinL: [-0.6, 0, 0], legR: [-0.35, 0, -0.14], head: [-0.3, 0.5, 0] }, SCRATCH = { armR: [1.15, 0, -0.75], foreR: [2.2, 0, 0.6], head: [-0.05, 0, -0.2] }, FRIGHT = { armL: [1.3, 0, 1.1], armR: [1.3, 0, -1.1], foreL: [1.3, 0, 0], foreR: [1.3, 0, 0], legL: [0.5, 0, 0.3], shinL: [-0.9, 0, 0], legR: [0.2, 0, -0.3], shinR: [-0.7, 0, 0], chest: [-0.15, 0, 0] };
  function watchers(T) {
    const f = d => PI + d, inn = who => { const i = ['red', 'blue', 'yellow'].indexOf(who), u = rise(T, 120.9 + i * 0.35, 124 + i * 0.35), [x, z] = LINEUP[who], sett = rise(u, 0.8, 1), id = { ...IDLE, armL: i ? IDLE.armL : [0.05, 0, 0.14], foreL: i ? IDLE.foreL : [0.4, 0, 0] };
      const lookUp = rise(T, 124, 125) * (1 - rise(T, 133.8, 134.8)), chat = hold(T, 135.2 + i * 0.5, 135.9 + i * 0.5, 139.4, 140), down1 = rise(T, 140.8, 142) * (1 - rise(T, 144, 144.3)), t0 = 148.2 + i * 0.35, about = rise(T, t0, t0 + 0.8), hop = go(T, 144 + i * 0.1, 144.6 + i * 0.1), fr = hold(T, 143.95 + i * 0.1, 144.15 + i * 0.1, 145.2, 146);
      let p = blendP(rig.cycle('run', T * 2.6 + i * 0.3), breathe({ ...id, head: [0.05 - 0.55 * lookUp + 0.34 * down1 - 0.62 * about, [-0.7, 0.75, -0.8][i] * chat + (about > 0 ? 0 : 0.35 * sin(T * 1.1 + i * 2) * hold(T, 132.8, 133.6, 135, 135.6)), id.head[2] * (1 - about)] }, T, i), sett), dip = 0;
      if (who === 'red') { for (const [q, k] of [[POINT, hold(T, 125, 125.5, 126.7, 127.2)], [WIND, hold(T, 127.1, 127.8, 128, 128.25)], [SWING, hold(T, 128, 128.25, 128.8, 129.8)], [SCRATCH, hold(T, 136.4, 137, 139, 139.6)]]) if (k > 0) p = blendP(p, { ...p, ...q }, k); }
      if (fr > 0) p = blendP(p, { ...p, ...FRIGHT }, fr); const wv = hold(T, 157 + i * 0.4, 157.5 + i * 0.4, 159, 159.6), cheer = hold(T, 167.6 + i * 0.15, 168.1 + i * 0.15, 172, 173); if (wv > 0) p = blendP(p, { ...p, armR: [0.3, 0, -2.3], foreR: [0, 0, -0.5 + 0.4 * sin(T * 9 + i)] }, wv); if (cheer > 0) p = blendP(p, { ...p, ...THROW, head: [-0.5, 0, 0] }, cheer);
      return { who, x: lerp(-1150 - 90 * i, x, u), y: 26 * sin(hop * PI) + 12 * abs(sin((T + i * 0.2) * 5)) * cheer, z, yaw: lerp(lerp(-PI / 2, f([-0.5, -0.2, -0.75][i]) - tau, rise(T, 123.6 + i * 0.35, 124.6 + i * 0.35)), [0.12, 0.18, 0.06][i] - tau, about), pose: p, eyes: blink(T, i), mouth: fr > 0.4 || T > t0 + 0.6 && T < 156.8 || cheer > 0.4 ? 'open' : 'smile', wide: cheer > 0.4 ? 0.8 : 0.6, brow: T > 144 && T < 157 ? 1 : 0 }; }; return ['red', 'blue', 'yellow'].map(inn);
  }
  function throwers(T) { const s = SPOTS, u = T < 167.4 ? rise(T, 165.6, 166.6) : 1 - rise(T, 167.4, 167.9); return ['red', 'blue', 'yellow'].map((who, i) => { const [x, z, yaw] = s[who], off = hold(T, 0, 1, BACK - 1.6, BACK - 0.6); return { who, x: x + 0 * off, z: z - (who === 'red' ? 60 * off : 0), yaw: lerp(yaw, PI + yaw, off), pose: blendP(THROW, DUCK, u) , eyes: 1, mouth: 'smile' }; }); }
  function students(T0) { const T = T0 - SH;
    if (T >= 165) { if (T < BACK - 1.6) return throwers(T); const u = rise(T, BACK - 1.6, BACK - 0.4), th = throwers(T), end = [redAt(T), blueAt(T), yellowAt(T)]; return end.map((q, i) => ({ ...q, z: lerp(th[i].z, q.z, u), yaw: lerp(th[i].yaw, q.yaw, u), pose: blendP(th[i].pose, q.pose, u) })); }
    if (T0 >= ACT3) return watchers(T0); return [T0 < GO.red ? redAt(T0) : null, T0 < GO.blue ? blueAt(T0) : null, T0 < GO.yellow ? yellowAt(T0) : null].filter(Boolean);
  }
  function walkers(T) { const o = [], go2 = (who, t0, t1, x0, x1, z, st) => { if (T > t0 && T < t1) o.push({ who, x: lerp(x0, x1, (T - t0) / (t1 - t0)), z, yaw: x1 > x0 ? -PI / 2 : PI / 2, pose: rig.cycle('walk', T * st), eyes: blink(T, 7), mouth: 'smile' }); }; go2('walker', 2.2, 13, -760, 760, -300, 1.5); go2('granny', 39.6, 52.5, 720, -520, -290, 1.2); return o; }

  // The cat's day: a nap is all it wants, and everything it settles on turns out to be painted.
  function catAt(T) {
    const at = (x, z, o) => ({ at: [x, 0, z], ...o }), look = (rx, ry) => [rx, ry, 0.08 * sin(T * 0.7)];
    if (T < 27) { const seeKey = hold(T, 14.6, 15.4, 23.4, 24.4), dip = hold(T, 15.6, 18.4, 23, 24) * 0.45; return at(108, -432, { yaw: PI - 0.42, pose: 'sit', head: T < 14 || T > 24.4 ? look(-0.62 + 0.08 * sin(T * 0.5), 0.36) : look(lerp(-0.62, -0.5 + dip, seeKey), lerp(0.36, 1.05, seeKey)), eyes: blink(T, 4), wide: 0.45 + 0.5 * seeKey, tail: 0.12 }); }
    if (T < 39.6) return at(-60, -150, { yaw: 0.5, pose: 'sit', head: look(0, 0.2), eyes: blink(T, 4), tail: 0.1 });
    if (T < 52) return at(108, -432, { yaw: PI - 0.42, pose: 'sit', head: look(lerp(-0.6, -0.2, rise(T, 47, 48)), lerp(0.36, 0.95, rise(T, 47, 48))), eyes: blink(T, 4), wide: 0.5 + 0.4 * rise(T, 46, 47), tail: 0.12 + 0.3 * rise(T, 46.6, 48) });
    if (T < 65) { // the fish
      const w = rise(T, 52, 54.4), up = rise(T, 54.8, 55.8) * (1 - rise(T, 60.1, 60.6)), walk = w < 1, pat = hold(T, 56, 56.4, 57.6, 57.9) * sin((T - 56) * 11), P0 = catPose(catPose('stand', 'sit', rise(T, 54.3, 54.8)), 'up', up), look1 = rise(T, 60.4, 61.6); P0.fr = add(P0.fr, [0, 5 * pat * up, -3 * abs(pat) * up]); return at(lerp(150, -62, w), lerp(-150, -34, w), { yaw: lerp(1.1, PI, rise(T, 53.6, 54.6)) - 0.5 * look1, pose: P0, walk: T * 9, stride: unit(min(w, 1 - w) * 9), head: look(lerp(-0.12, -0.55 + 0.3 * rise(T, 61.8, 62.6), rise(T, 60, 60.6)), lerp(0, lerp(-0.9, 1.4, rise(T, 60.2, 61)), rise(T, 60, 60.4)) * (T < 61.4 ? 1 : 1 - rise(T, 61.4, 62.4))), eyes: 1, wide: 0.55 + 0.45 * rise(T, 57.6, 58.4), tail: lerp(0.8, 0.25, up), puff: hold(T, 59.4, 59.8, 60.6, 62) });
    }
    if (T < 77) return at(140, -300, { yaw: 1.25, pose: T < 72 ? 'loaf' : catPose('loaf', 'sit', rise(T, 72, 72.6)), head: look(T < 70.8 ? 0.12 : -0.3, T < 70.8 ? 0 : 0.5), eyes: T < 70.4 ? 0.1 : 1, wide: 0.9, tail: 0.05, puff: hold(T, 71, 71.3, 72, 73.4) });
    if (T < 90) { // the octopus balls
      const w = rise(T, 77, 79), up = rise(T, 79.4, 80.4) * (1 - rise(T, 83.4, 83.8)), pat = hold(T, 80.6, 81, 82, 82.3) * sin((T - 80.6) * 10), P0 = catPose(catPose('stand', 'sit', rise(T, 78.8, 79.3)), 'up', up); P0.fl = add(P0.fl, [0, 5 * pat * up, 0]); const after = rise(T, 84.6, 85.4), paw = rise(T, 86.4, 87) * (1 - rise(T, 89, 89.6)); if (paw > 0) P0.fr = mid(P0.fr, [-4, 34, -21], paw); return at(lerp(-215, -300, w), lerp(-330, -186, w), { yaw: PI - 0.4 * (1 - rise(T, 78.4, 79.2)) - 1.9 * rise(T, 85, 85.6), pose: P0, walk: T * 9, stride: unit(min(w, 1 - w) * 9), head: look(lerp(-0.15, lerp(-0.7, 0.42, rise(T, 86.2, 87)), rise(T, 83.6, 84.4)), 0), eyes: 1, wide: 0.55 + 0.45 * rise(T, 82.4, 82.8), tail: lerp(0.8, 0.2, up), puff: hold(T, 82.4, 82.7, 84, 86) });
    }
    if (T < 104.4) { const b = rise(T, 92.8, 93.4), r = rise(T, 97.6, 98.4); return at(lerp(-420, 20, rise(T, 93.6, 96.8)), lerp(-60, -470, rise(T, 93.6, 96.8)), { yaw: T < 93.6 ? 0 : T < 96.9 ? -2.3 + 0 * b : lerp(-2.3, 0.1, r), pose: T < 93.6 ? 'sit' : T < 96.9 ? 'stand' : catPose('stand', 'sit', r), walk: T > 93.6 && T < 96.9 ? T * 15 : undefined, head: look(-0.4, 0.5 * sin(T)), eyes: 1, wide: 1, tail: 0.6, puff: 1 - 0.4 * r }); }
    if (T < 120) { const p = hold(T, PULL - 0.8, PULL, PULL + 5, PULL + 9), spin = rise(T, PULL + 0.2, PULL + 2.6); return at(-45, -470, { yaw: 0.3 + tau * 1 * spin, pose: catPose('loaf', 'stand', unit(p * 1.4)), head: look(0.1 - 0.3 * rise(T, 112, 113), 0), eyes: T < PULL - 1 ? 0.1 : 1, wide: 0.35 + 0.65 * unit(p * 2), tail: 0.05 + 0.95 * p, puff: p }); }
    // the last house: it looks under the hem, at nobody, at the shade on the ground, all the way along it, and then past us
    const crouch = hold(T, 128.8, 129.6, 131.8, 132.6), puz = hold(T, 133.6, 134.4, 139.6, 140.6), far1 = rise(T, 140.8, 141.8), near1 = rise(T, 146.6, 149), rnd = rise(T, 149, 149.9) * (1 - rise(T, 172.4, 173.6)) + rise(T, 184, 185), up1 = rise(T, 149.6, 150.4) * (1 - rise(T, 172.4, 173.4)) + 0.6 * rise(T, 184.4, 185.4), final = T > 172;
    const rx = final ? lerp(-0.5, -0.75, up1) : lerp(lerp(lerp(-0.62, 0.02, crouch), -0.25, max(puz, rise(T, 132, 133))), lerp(lerp(-0.12, 0.6, near1), -0.8, up1), far1), ry = (final ? 0.3 : lerp(0.36 * (1 - rise(T, 132, 133)) + 0.7 * sin((T - 133.6) * 1.5) * puz, 0.42 - 0.2 * near1, far1)) * (1 - rnd);
    return at(108, -432, { yaw: lerp(PI - 0.42, 0.27, rnd), pose: catPose('sit', 'loaf', crouch), head: look(rx, ry), eyes: T > 149.6 && T < 158 ? 1 : blink(T, 4), wide: 0.5 + 0.5 * max(crouch, rise(T, 143.6, 144) * (1 - rise(T, 160, 162)), hold(T, 184.6, 185.4, 200, 201) * 0.6), tail: 0.15 + 0.3 * hold(T, 144, 144.2, 147, 148), puff: hold(T, 149.9, 150.3, 153, 156) + hold(T, 144, 144.2, 144.8, 146) });
  }
  // What the three leave lying when they go: a fan, a cap. They come back for them.
  const capM = lazy(() => { const a = mats.matte('#4a7a52'), b = mats.matte('#3a6242', { two: true }); return join(lathe0([[11.4, 0], [12, 3], [10.4, 8], [5, 11], [0, 11.6]], LITE ? 9 : 14, a), move(block0(15, 1.2, 11, b, { bevel: 0 }), { at: [0, 0.4, -15] })); });
  function leftBehind(items, c, P, B, T) {
    if (T > 171.4) return; const put = (M, at, R1) => items.push({ d: P.view(at)[2], draw: () => paint(faces(c, P, M, { at, R: R1 }, B)) });
    if (T > GO.red && T < 116.4) { const u = T - GO.red, y = max(3, 118 - 58 * u), s = y > 3 ? sin(u * 4.6) : 0; put(uchiwa(), [SPOTS.red[0] + 34 + 26 * s, y + (y > 3 ? 0 : 0), SPOTS.red[1] - 34], y > 3 ? mul(turn(1.3, 0, 0.6 * s), turn(0, 0, 0)) : mul(turn(PI / 2, 0.5, 0), turn(0, 0, 0))); }
    if (T > GO.yellow) { const u = T - GO.yellow, y = max(1, 128 + 40 * u - 210 * u * u), sp = min(u, 2.6); put(capM(), [SPOTS.yellow[0] + 26, y, SPOTS.yellow[1] - 30], turn(y > 1 ? 0.5 * sin(u * 8) : 0, 7 * sp - 1.3 * sp * sp, 0)); }
  }

  // ---- Cameras. 'E' is the first shot's own eye; the others walk round it. f is for a phone held upright; wide windows take less. ----
  const MOVE = (...k) => route(k), SHOTS = [
    [0, 'E'], [14, 'F', MOVE([14, [20, 178, -820, 900]], [19, [44, 158, -716, 900]], [27, [48, 156, -700, 900]])],
    [27, MOVE([27, [-120, 132, -600, -164, 96, -150, 980]], [32.6, [-96, 128, -590, -158, 96, -150, 1040]], [36, [130, 128, -560, 172, 98, -140, 1080]], [39.6, [150, 130, -548, 182, 100, -140, 1080]]), 150], [39.6, 'E'],
    [52, MOVE([52, [70, 82, -390, -58, 86, 0, 760]], [58, [30, 78, -360, -72, 100, 0, 800]], [61, [40, 84, -390, -62, 104, -30, 760]], [65, [70, 90, -430, -70, 100, -20, 760]]), 190],
    [65, MOVE([65, [420, 128, -420, 262, 84, -118, 800]], [70, [452, 140, -380, 256, 90, -116, 800]], [77, [430, 170, -470, 200, 116, -120, 740]]), 190],
    [77, MOVE([77, [-120, 74, -560, -278, 118, -170, 760]], [82.6, [-108, 70, -520, -270, 116, -170, 800]], [85.4, [-120, 60, -560, -270, 150, -190, 740]], [90, [-130, 62, -500, -286, 70, -190, 860]]), 210],
    [90, MOVE([90, [60, 190, -960, -480, 270, 0, 780]], [94.4, [20, 200, -1010, -500, 290, 0, 780]], [97.2, [-20, 210, -1010, 420, 300, 0, 780]], [101, [-40, 220, -1020, 440, 330, 0, 780]], [104.4, [20, 230, -1060, 20, 320, 0, 780]]), 150],
    [104.4, MOVE([104.4, [-420, 560, -1220, 10, 70, -440, 740]], [107.6, [-440, 500, -1200, 40, 80, -430, 740]], [109.6, [-440, 400, -1160, 330, 130, -430, 740]], [111, [-430, 330, -1120, 980, 160, -430, 860]], [112.5, [-410, 280, -1080, 1980, 660, -30, 1250]], [114, [-400, 260, -1060, 3130, 1660, 1330, 1900]], [116.4, [-380, 250, -1060, 5200, 3500, 5600, 2300]]), 40],
    [116.4, MOVE([116.4, [-190, 74, -810, -30, 150, -300, 780]], [120, [-160, 70, -790, -26, 150, -300, 780]]), 260],
    [ACT3, 'E'],
    [124.6, MOVE([124.6, [-420, 104, -640, -70, 330, 0, 640]], [128.6, [-376, 98, -596, -50, 320, 0, 640]]), 60],
    [128.6, MOVE([128.6, [150, 54, -760, 20, 170, 0, 700]], [132.4, [120, 50, -730, 6, 178, 0, 700]]), 150],
    [132.4, MOVE([132.4, [-10, 74, -1010, -10, 330, 0, 860]], [140.2, [-10, 70, -1040, -10, 330, 0, 860]]), 90],
    [140.2, MOVE([140.2, [-10, 70, -1040, -10, 320, 0, 860]], [143.2, [-60, 1180, -640, -40, 0, -160, 1050]], [146.6, [-66, 1230, -630, -40, 0, -160, 1050]]), 0],
    [146.6, MOVE([146.6, [30, 92, -720, 96, 66, -432, 1300]], [149.6, [34, 84, -710, 98, 60, -432, 1380]]), 120],
    [150.5, 'R'],
    [158.8, MOVE([158.8, [-330, 420, -430, 0, 560, -50, 760]], [161.2, [-300, 380, -470, 20, 590, -80, 760]])],
    [161.2, MOVE([161.2, [-1240, 1120, -2260, -90, 420, -900, 1240]], [165.6, [-1200, 1090, -2220, -190, 420, -1130, 1380]], [167.2, [-1190, 1080, -2210, -200, 420, -1150, 1400]])],
    [167.2, MOVE([167.2, [-20, 190, 330, -215, 370, -1500, 1370]], [171.4, [10, 170, 380, -215, 370, -1500, 1370]]), 120], [165 + SH, 'E']
  ];
  // Round to what has been behind us: past the three, to a foot, and up all of it.
  function roundAt(T, tall) { const p = [64, 118, -650], to = (x, y, z) => [atan2(x - p[0], z - p[2]), atan2(y - p[1], hypot(x - p[0], z - p[2]))], a = to(100, 60, -432), b = to(GX + 30, 70, GZ), d = to(GX + 20, 560, GZ), u = rise(T, 150.6, 153.5), v = rise(T, 153, 155.8); return camera(p, lerp(a[0], lerp(b[0], d[0], v), u), lerp(a[1], lerp(b[1], d[1], v), u), 0, { f: lerp(1040, 1240, u) * (tall ? 1 : 0.76) }); }
  function shotAt(T, X, Y) {
    let s = SHOTS[0]; for (const q of SHOTS) if (T >= q[0]) s = q; const tall = Y >= X, k = tall ? 1 : 0.76;
    if (s[1] === 'E') { const u = rise(T, 180.4, 186), P = camera(EYE, 0, 0, 0, { f: (tall ? 820 : 600) * (1 + 0.24 * u) }); P.sy = (tall ? 150 : 96) * (1 + 0.42 * u); P.E = true; return P; }
    if (s[1] === 'R') { const P = roundAt(T, tall); P.sy = 0; return P; }
    if (s[1] === 'F') { const v = s[2](T), P = camera(v.slice(0, 3), 0, 0, 0, { f: v[3] * k }); P.sy = 0; P.E = true; return P; }
    const v = s[1](T), P = aim(v.slice(0, 3), v.slice(3, 6), 0, { f: v[6] * k }); P.sy = tall ? s[2] || 0 : 0; return P;
  }
  // How hard it blows where: nothing at first, then a breeze that goes along the street, then the gusts.
  const windAt = (T, x) => min(1, 0.5 * hold(T, 40.6 + (x + 455) / 420, 42 + (x + 455) / 420, 50, 53) + hold(T, 57.6, 58.6, 61, 63.4) * 0.8 + hold(T, 69.8, 70.4, 72.6, 75) * 0.8 + hold(T, 82.5, 83, 86, 89) + hold(T, 91, 92, 101, 104) + hold(T, 105, 106, 112, 117) + hold(T, 128, 128.6, 134.4, 137.4) + hold(T, 158.8, 159.6, 161.4, 163) * 0.7 + hold(T, 173.2, 173.8, 177, 179));
  // Leaves and a paper bag, so the wind can be seen.
  function leaves(c, P, T) { const k = windAt(T, 0); if (k < 0.03) return; const cols = ['#8ab058', '#d8a048', '#c86a3c', '#f4ecd8']; for (let i = 0; i < some(54, 0.6); i++) { const v = 380 + 300 * noise(i * 3), dir = 1, x = frac(noise(i * 7) + T * v / 2600) * 2600 - 1300, y = 40 + 620 * noise(i * 11) ** 1.6 + 50 * sin(T * 2 + i), z = -120 - 640 * noise(i * 13) + 90 * sin(T * 1.6 + i * 2), a = T * (3 + 4 * noise(i)) + i, s = 6 + 6 * noise(i * 5), q = P.proj([x * dir, y, z]); if (!q || q[2] < 110) continue; const r = s * P.f / q[2]; c.save(); c.globalAlpha = min(1, k * 1.6) * unit((1300 - abs(x)) / 260); c.translate(q[0], q[1]); c.rotate(a); c.scale(1, 0.25 + 0.75 * abs(sin(a * 1.7))); c.beginPath(); c.moveTo(-r, 0); c.quadraticCurveTo(0, -r * 0.8, r, 0); c.quadraticCurveTo(0, r * 0.8, -r, 0); c.fillStyle = cols[i % 4]; c.fill(); c.restore(); } }
  // Dust off a footfall or a fallen board.
  const dust = (c, P, p, u, n = 14, r0 = 60) => { if (u <= 0 || u > 1.8) return; for (let i = 0; i < n; i++) { const a = i / n * tau, q = P.proj([p[0] + cos(a) * r0 * (0.4 + u), p[1] + 14 * u * (0.4 + noise(i)), p[2] + sin(a) * r0 * 0.6 * (0.4 + u)]); if (q) disc(c, q[0], q[1], (12 + 34 * u) * (0.6 + 0.6 * noise(i * 3)) * P.f / q[2], rgba('#e4d8b8', 0.3 * (1 - u / 1.8) * unit(u * 7))); } };

  // ---- One frame. ----
  const REW = { left: [168.2, 171.2, 99.6, 90.4], right: [168.6, 171.6, 104, 94.6], mid: [168, 171.5, 136.4, 128], stall: [168.6, 170.9, 88.6, 78], bike: [168.9, 171, 74.4, 66.6], bill: [169.9, 171.3, 63.4, 57.4] };
  function frontState(n, T) { // 'up' (hangs), a moment of its flight, or null
    const S = CLOTH[n](); if (T < S.t0) return 'up'; if (T < S.end) return T; const r = REW[n], Q = T - SH, u = go(Q, r[0], r[1]); if (u >= 1) return 'up'; if (Q > r[0]) return lerp(r[2], r[3], u * u * (3 - 2 * u)); return null;
  }
  // On a cloth in the air: cut to the cloth's own edge, for the picture moves and the shade does not.
  function shadeCloth(c, P, T, S, z) {
    const q = [], put = (i, j) => { const p = P.proj(S.knot(i, j)); if (p) q.push(p); }; for (let i = 0; i <= S.nu; i++) put(i, 0); for (let j = 1; j <= S.nv; j++) put(S.nu, j); for (let i = S.nu - 1; i >= 0; i--) put(i, S.nv); for (let j = S.nv - 1; j > 0; j--) put(0, j); if (q.length < 2 * (S.nu + S.nv)) return;
    c.save(); c.beginPath(); q.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.clip(); wallShade(c, P, T, z, DARK * (T < 140 ? 1 - rise(T, 134, 136) : 1), true); c.restore();
  }
  function frameAt(b, c0, T, X, Y, o = {}) {
    const Q = T - SH, P = shotAt(T, X, Y), c = b, sh = P.sy || 0; seen = { x0: -X - 4, y0: -Y - sh - 4, x1: X + 4, y1: Y - sh + 4, px: seen.px }; c.save(); c.translate(0, sh);
    const B = beams(L0, P.pos), items = [], st = {}; for (const n in CLOTH) st[n] = T < 57 ? 'up' : frontState(n, T);
    const street = T < 104.4 || Q > 168.4, walls = st.left === 'up' && st.right === 'up' && st.mid === 'up'; land(c, P, T, X, Y, walls && P.E);
    if (street) { if (Q > 168.4 && Q < 171.2) { const u = 1 - go(Q, 168.4, 170.6) ** 0.7; sheet(c, P, (a, v) => [lerp(-ROADX, ROADX, a) + 2700 * u * u, 2 * u + 300 * u * sin(min(1, a * 1.2) * PI) * a, -1000 * v], paveArt(), { nu: LITE ? 14 : 22, nv: 8, L: clothL(), back: rawCloth(), dim: groundDim() }); if (Q > 170.6) { c.save(); c.globalAlpha = rise(Q, 170.6, 171.2); pave(c, P); c.restore(); } } else pave(c, P); }
    else if (T < ACT3) { flat(c, P, [[-300, 0.5, 0], [300, 0.5, 0], [300, 0.5, -14], [-300, 0.5, -14]], '#a89a84'); roadFly(c, P, T); }
    // the shade on the ground: faint while there is a wall to fall on, whole when there is none
    const onWall = st.mid === 'up', field1 = rise(T, 131.6, 133) * (1 - rise(Q, 168, 169.4)); if (field1 > 0) fieldShade(c, P, T, field1 * lerp(0.13, 0.5, rise(T, 140.4, 142.4) * (1 - rise(Q, 164.8, 165)))); if (T < 104.4 || T >= ACT3) legShade(c, P, T, (1 - rise(T, 103.4, 104.2) * (T < ACT3 ? 1 : 0)) * (T < 140 ? 1 - rise(T, 129.4, 132) : rise(Q, 171, 172)));
    // the giant itself: only when the camera looks its way
    if (T > 150.5 && Q < 165) { const J = giantAt(T); for (const s of ['L', 'R']) { const f = J['foot' + s].at; flat(c, P, list(12, i => [f[0] + 8 + 74 * cos(i / 12 * tau), 0.95, f[2] + 14 + 70 * sin(i / 12 * tau)]), rgba('#1c2c44', 0.3)); } const rg = giantRig(T), BG = beams(giantL(), P.pos), g1 = []; for (const b in rg.bones) g1.push(...faces(c, P, rg.bones[b], { at: J[b].at, R: J[b].R, scale: J[b].scale }, BG, { look: winged(T) ? signLook() : look22() })); items.push({ d: P.view([GX, 100, GZ])[2], draw: () => paint(g1) }); }
    // the fronts, then whatever stands before them
    const w0 = T < 57 ? windAt(T, 0) : 0.3 * hold(T, 118, 119.4, 126, 128);
    for (const n of ['left', 'right', 'mid']) if (st[n] === 'up') { const bow = hem(T, w0, n.length); hang(c, P, FRONT[n], PICS[n](), bow); if (n === 'mid') wallShade(c, P, T); } else if (st[n] !== null) { const S = CLOTH[n]().at(st[n]), m = S.knot(S.nu >> 1, S.nv >> 1); if (n === 'mid' || Q > 165) { fly(c, P, CLOTH[n](), st[n], PICS[n]()); if (n === 'mid') shadeCloth(c, P, T, S, m[2]); } else items.push({ d: P.view(m)[2], draw: () => fly(c, P, CLOTH[n](), st[n], PICS[n]()) }); }
    if (T < 104.4 || Q > 168.2) for (const [x, z] of [[STALL[0] - 2, STALL[4]], [STALL[1] + 2, STALL[4]], [BIKE[0] - 2, BIKE[4]], [BIKE[1] + 2, BIKE[4]]]) { const lean = x < 0 ? thud(T, 84.4, 2) * 0.05 : thud(T, 71.2, 2) * 0.05; items.push({ d: P.view([x, 60, z])[2] - 2, draw: () => { const e = Q > 165 && P.proj([x, 0, z]); c.save(); if (e) { c.beginPath(); c.rect(seen.x0, seen.y0, seen.x1 - seen.x0, e[1] - seen.y0); c.clip(); } paint(faces(c, P, bambooM(), { at: [x, Q > 165 ? -285 * (1 - rise(Q, 168.2, 169.2)) : 0, z], R: turn(0, 0, lean), scale: x > 0 ? 0.64 : 0.95 }, B)); c.restore(); } });; }
    for (const n of ['bill', 'bike', 'stall']) if (st[n] === 'up') items.push({ d: n === 'bill' ? 1e4 : P.view([(FRONT[n][0] + FRONT[n][1]) / 2, 60, FRONT[n][4]])[2] + 1, draw: () => hang(c, P, FRONT[n], PICS[n](), n === 'stall' ? hem(T, w0, 3) : null) }); else if (st[n] !== null) { const S = CLOTH[n]().at(st[n]), m = S.knot(S.nu >> 1, S.nv >> 1); items.push({ d: n === 'stall' || n === 'bike' ? (T > (n === 'stall' ? 83.8 : 70.9) && T < 100 ? 90 : P.view([(FRONT[n][0] + FRONT[n][1]) / 2, 60, FRONT[n][4]])[2]) : P.view(m)[2], draw: () => fly(c, P, CLOTH[n](), st[n], PICS[n]()) }); }
    // people, cat, props
    const ks = T >= 104.4 && T < 116.4 ? riders(T) : students(T); const ws = walkers(T), wall1 = T < 104.4 || Q > 170; for (const q of [...ks, ...ws]) kidShade(c, P, q, wall1); for (const q of [...ks, ...ws]) kid(items, c, P, T, q);
    const cq = catAt(T); if (cq) { cq.pose = typeof cq.pose === 'string' ? CAT[cq.pose] : cq.pose; catShade(c, P, cq); cat(items, c, P, B, T, cq); }
    leftBehind(items, c, P, B, T); if (T < 124.6 || Q > 165) items.push({ d: P.view([SPOTS.yellow[0], 20, SPOTS.yellow[1]])[2] + 6, draw: () => paint(faces(c, P, stoolM(), { at: [SPOTS.yellow[0], 0, SPOTS.yellow[1]], R: turn(0, SPOTS.yellow[2], 0) }, B)) });
    const kq = keyAt(T, P, o.from), kM = add(kq.at, [0, 60, 0]); flat(c, P, list(14, i => [POST[0] + 10 + 26 * cos(i / 14 * tau), 0.9, POST[2] + 6 + 18 * sin(i / 14 * tau)]), rgba('#3a3040', 0.25)); items.push({ d: P.view(POST)[2] - 1, draw: () => paint(faces(c, P, postM(), { at: POST }, B)) }); for (const f of keyFaces(c, P, kq, B)) items.push({ d: T < 3.6 ? 1 : P.view(kM)[2] - 3, draw: f.draw });
    for (const d of sides) items.push({ d: P.view([d * POLE, 100, -70])[2], draw: () => paint(faces(c, P, poleM(), { at: [d * POLE, 0, -70] }, B)) });
    items.push({ d: P.view([0, 600, SIGNZ])[2] + 6, draw: () => { wires(c, P, T); if (Q < 172) rods(c, P, T); } }); flags(items, c, P, T, x => windAt(T, x));
    const fall = T > 159.4 ? T - 159.4 : 0, ny = min(617 - LOW, 40 * fall + 520 * fall * fall); sign(items, c, P, B, T, { gone: winged(T), fly: T > OFF ? swallow(T) : null, sway: 0.03 * windAt(T, 0) * sin(T * 3) * (T < 150 || Q > 165 ? 1 : 1 - rise(T, 159.8, 160.4)) + 0.1 * hold(T, 158.9, 159.3, 160, 160.4) * sin(T * 13), name: Q > 165 ? { y: null } : { y: ny, z: 60 * min(fall, 1.05), p: -min(fall, 1.02) * 1.5, r: 0.12 * min(fall, 1) } });
    paint(items); leaves(c, P, T); dust(c, P, [0, 0, -120], T - 160.43); dust(c, P, [GX, 0, GZ], T - LOCK - 0.1, 18, 130);
    c.restore();
  }
  // ---- The page. A frame that throws is skipped, not the act; the canvases keep their scale. ----
  function play(stage, ms, t0, rate, frame, end) {
    let told = false; return stage.shoot(ms, (b, c, t) => { const T = t0 + t * rate; b.save(); c.save(); try { frame(b, c, T); } catch (e) { for (const x of [b, c]) { for (let i = 0; i < 64; i++) x.restore(); x.save(); } if (!told) { told = true; root.console?.warn?.('Hurricaneger: skipped a frame', T.toFixed(2), e); } return; } b.restore(); c.restore(); root.SentaiKeyTurnKit.canvas.cover(T > 1.1 && T < END - 1.6); }, end);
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
  const FIRST = [keyArt, keyMesh, weft, rawCloth, rig22, silhouette, cuts22, people, PICS.left, PICS.right, PICS.mid, PICS.stall, PICS.bike, PICS.bill, STONES, kids];
  const READY = [...FIRST, catHead, uchiwa, postM, poleM, nameArt, nameM, wingsM, paveArt, rig23x, cuts23, signLook, puffs, bush, stoolM, capM, bambooM];
  let done1 = 0; const make = () => { if (done1 < READY.length) { try { READY[done1](); } catch { /* it is made again where it is used */ } done1++; } };
  const ORDER = ['bill', 'bike', 'stall', 'left', 'right', 'mid']; let woven = 0;
  const prepare = (ms = 5) => { if (done1 < READY.length) return make(); while (woven < ORDER.length && CLOTH[ORDER[woven]]().work(ms)) { woven++; ms = 0; } };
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
  themes.hurricaneger = {
    models: LITE ? 'light' : 'full',
    bench: { covers: true, moments: [6, 20, 32, 46, 58, 71, 83, 96, 108, 126, 130, 134, 138, 145, 149, 153, 157, 164, 169, 177, 183], ready: () => { while (done1 < READY.length) make(); while (woven < ORDER.length) prepare(1e9); } },
    get charge() { return reduced() ? undefined : charge; },
    get flight() { return reduced() ? undefined : flight; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
