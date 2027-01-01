// Goseiger (2010) · Rain on Unseen Wings. Rebuilt by Claude on the modelled kit (2026-12-26), from the plan agreed with
// Axel that day ("angelic intervention"). Heaven's Tower breaks above a sleeping, rainy city, and its pieces fall all
// film long. Angels nobody knows about catch them; their wings can't be seen, only the rain that bounces off them. The
// part is number 31, the elbow caps, a mirrored pair.
// One clock T runs through the three acts. Each place has a scale of its own; y is up. In the street a person is 185 tall.
(function (root) {
  'use strict';
  const { themes, pageLayer, svgEl, lerp, clamp, mix: tint } = root.SentaiKeyTurnKit;
  const { tau, rise, noise, line, poly, disc, fade, glow, theatre, soft, frac, rgba, light, deep, space, model, rig } = root.SentaiKeyTurnKit.canvas;
  const { aim, camera, farPoint, face: flat, seg } = space;
  const { mats, lamps, loft, lathe: lathe0, ball: ball0, tube: tube0, plate: plate0, block: block0, surface, join, move, mirror, over, warp, texture, faces: facesOf, paint, robotRig, robotLook, robot, turn, beams, shine, vec, drawing, sheet, puff, billow, flames, solidsOf, grain, shadow, figure, pin, fbm, raster } = model;
  const { sin, cos, PI, min, max, floor, ceil, hypot, abs, atan2, sqrt, round, sign } = Math;
  const { add, sub, dot, cross, norm, mix: mid, app, mul } = vec;
  const white = '#ffffff', black = '#000000', sides = [-1, 1];
  const ACT2 = 54, ACT3 = 112, END = 194.5;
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

  // ==== The wing nobody can see (the film's signature). ====
  // A wing is a fan of curved feathers in the world: 11 long ones on the hand, 14 on the arm, and two rows of coverts over
  // their roots. It is never painted itself. Drops fall on it, burst, run down along the feather they hit and fall off its
  // tip; a thin film of water stays behind on the edges. All that is seen of a wing is that water.
  const BONE = { open: [[0, 0], [0.2, 0.3], [0.5, 0.56], [0.78, 0.6]], shut: [[0, 0], [0.09, -0.06], [0.17, 0.3], [0.2, 0.12]] };
  const boneAt = (B, u) => { const k = min(2, floor(u * 3)), v = u * 3 - k, a = B[max(0, k - 1)], b = B[k], c1 = B[k + 1], d = B[min(3, k + 2)], f = j => 0.5 * (2 * b[j] + (c1[j] - a[j]) * v + (2 * a[j] - 5 * b[j] + 4 * c1[j] - d[j]) * v * v + (3 * b[j] - a[j] - 3 * c1[j] + d[j]) * v * v * v); return [f(0), f(1)]; };
  // [place on the bone 0 to 1, angle from straight down open and shut, length open and shut, half width, row]
  const PLUMES = (() => {
    const out = [], angle = u => u < 0.62 ? lerp(-0.12, 0.42, (u / 0.62) ** 1.3) : lerp(0.42, 1.3, ((u - 0.62) / 0.38) ** 0.9);
    const rowOf = (n, from, to, len, wide, row, j) => { for (let i = 0; i < n; i++) { const u = lerp(from, to, (i + 0.5) / n), k = noise(i * 3.1 + row * 17 + j); out.push({ u, a: angle(u) + (k - 0.5) * 0.035, a0: 0.03 + 0.12 * u, l: len(u) * (0.97 + 0.06 * k), l0: 0.94, w: wide(u), row, k }); } };
    rowOf(11, 0.62, 1, u => 0.74 - 0.12 * ((u - 0.62) / 0.38) ** 2, () => 0.036, 0, 0);
    rowOf(14, 0.03, 0.62, u => 0.34 + 0.38 * (u / 0.62) ** 1.1, () => 0.034, 0, 5);
    rowOf(16, 0.02, 0.98, u => 0.17 + 0.17 * sin(PI * min(1, u * 1.05)) ** 0.7, () => 0.033, 1, 9);
    rowOf(17, 0.01, 0.97, u => 0.08 + 0.09 * sin(PI * min(1, u)), () => 0.03, 2, 13);
    return out;
  })();
  const LONG = PLUMES.map((f, i) => i).filter(i => PLUMES[i].row === 0), SHORT = PLUMES.map((f, i) => i).filter(i => PLUMES[i].row > 0);
  // Every feather of a wing in the world at one moment: root B, bend C, tip E and the way across N.
  // W: { at, R, s, side, open, curl, wag (0 to 1, how far it breathes) }
  function plumes(W, T) {
    const o = W.open ?? 1, s = W.s, side = W.side || 1, curl = W.curl ?? 0.35, B = BONE.open.map((p, i) => [lerp(BONE.shut[i][0], p[0], o), lerp(BONE.shut[i][1], p[1], o)]), wag = (W.wag ?? 1) * 0.03, R = W.R, at = W.at;
    const put = (x, y, z) => { const X1 = x * side, zz = z - curl * x * x * 0.42; return [at[0] + (R[0] * X1 + R[1] * y + R[2] * zz) * s, at[1] + (R[3] * X1 + R[4] * y + R[5] * zz) * s, at[2] + (R[6] * X1 + R[7] * y + R[8] * zz) * s]; };
    return PLUMES.map(f => {
      const b = boneAt(B, f.u), a = lerp(f.a0, f.a, o) + wag * sin(T * 0.9 - f.u * 2.6) * (0.4 + f.u), l = f.l * lerp(f.l0, 1, o), sa = sin(a), ca = cos(a), z = -0.012 * f.row, w = f.w * lerp(0.7, 1, o) * (1 + 0.25 * o * unit((f.u - 0.6) * 2.4));
      const sag = 0.1 * l * sa, arch = curl * 0.16 * l;
      return { f, B: put(b[0], b[1], z), C: put(b[0] + sa * l * 0.55, b[1] - ca * l * 0.55 + sag * 0.4, z + arch * 0.55), E: put(b[0] + sa * l, b[1] - ca * l - sag, z - arch), N: mul3([(R[0] * ca * side + R[1] * sa) * s, (R[3] * ca * side + R[4] * sa) * s, (R[6] * ca * side + R[7] * sa) * s], w) };
    });
  }
  const girth = u => u < 0.25 ? 0.45 + 2.2 * u : u > 0.72 ? sqrt(max(0, 1 - ((u - 0.72) / 0.285) ** 2)) : 1;
  // A point of a feather: u along it, w across it (-1 to 1).
  const quill = (q, u, w, out = [0, 0, 0]) => { const a = (1 - u) * (1 - u), b = 2 * u * (1 - u), d = u * u, k = w * girth(u); for (let i = 0; i < 3; i++) out[i] = a * q.B[i] + b * q.C[i] + d * q.E[i] + k * q.N[i]; return out; };

  // The water on a wing. o: { t0, t1: when rain strikes it; n: drops at once; lit: fill for the water (a canvas gradient or
  // a colour); a; drop: size of a drop in world units; fall: how far the drips fall; v: speed of the rain, units a second }
  function wingRain(c, P, Q, W, T, o) {
    const { t0, t1 = 1e9, a = 1, seed = 0 } = o, n = some(o.n || 700, 0.62), s = W.s, size = o.drop || s * 0.008, V = o.v || s * 3, g = o.g || s * 2.2, fall = o.fall ?? 1.1, late = o.late || 0, wet = q => rise(T, t0 + 0.2 + q.f.k * 0.9 + late * q.f.u, t0 + 1.5 + q.f.k * 1.4 + late * q.f.u) * (1 - rise(T, t1 + 0.3 + q.f.k * 0.6, t1 + 1.4 + q.f.k));
    if (a <= 0.01 || T < t0 - 0.4 || T > t1 + 3) return;
    const pr = p => P.proj(p), z0 = P.view(W.at)[2], px = P.f / max(60, z0) * size; // px: a drop's width on the screen
    const from = o.from || [0, 1, 0], up1 = o.up; const lines = [new Path2D(), new Path2D(), new Path2D(), new Path2D()], dots = new Path2D(), big = []; const seg1 = (k, A, C) => { if (A && C) { lines[k].moveTo(A[0], A[1]); lines[k].lineTo(C[0], C[1]); } };
    const tmp = [0, 0, 0], tmp2 = [0, 0, 0];
    c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; c.lineJoin = 'round'; c.globalAlpha *= a;
    // The film of water: a breath of light on each feather and beads creeping down both its edges.
    const beads = [new Path2D(), new Path2D()];
    for (const q of Q) {
      const w = wet(q); if (w <= 0.02) continue; const pts = [], M = LITE ? 6 : 8; let bad = false;
      for (const sd of sides) for (let i = 0; i <= M; i++) { const u = sd < 0 ? i / M : 1 - i / M, p = pr(quill(q, 0.08 + 0.92 * u, sd, tmp)); if (!p) { bad = true; break; } pts.push(p); }
      if (bad) continue; const A = pr(q.B), E = pr(q.E); if (!A || !E) continue;
      const body = new Path2D(); pts.forEach((p, i) => i ? body.lineTo(p[0], p[1]) : body.moveTo(p[0], p[1]));
      const L = q.f.row ? 0.55 : 1, gr = c.createLinearGradient(A[0], A[1], E[0], E[1]); gr.addColorStop(0, rgba(o.film || '#9cc4e8', 0.015)); gr.addColorStop(0.7, rgba(o.film || '#9cc4e8', 0.13 * w * L)); gr.addColorStop(1, rgba(o.film || '#9cc4e8', 0.4 * w * L)); c.fillStyle = gr; c.globalAlpha = a; c.fill(body);
      c.strokeStyle = o.lit; c.lineWidth = max(0.7, px * 0.34); c.globalAlpha = a * w * 0.52 * L; c.stroke(body);
      // beads of water creeping down both its edges
      const nb = q.f.row ? 3 : 7, G = beads[q.f.row ? 1 : 0]; for (const sd of sides) for (let i = 0; i < nb; i++) { const h = q.f.k * 37 + i * 1.7 + sd, u = 0.1 + 0.9 * ((i + frac(T * (0.35 + 0.2 * noise(h)) + noise(h + 3))) / nb); if (noise(h + 5) > w * 1.05) continue; const p = pr(quill(q, u, sd * 0.97, tmp)), p2 = pr(quill(q, max(0, u - 0.012 - 0.03 * noise(h + 7)), sd * 0.97, tmp2)); if (p && p2) { G.moveTo(p[0], p[1]); G.lineTo(p2[0], p2[1]); } }
    }
    c.strokeStyle = o.lit; c.lineWidth = max(1.1, px * 0.95); c.globalAlpha = a * 0.85; c.stroke(beads[0]); c.globalAlpha = a * 0.5; c.stroke(beads[1]);
    c.globalAlpha = a;
    // The drops, each in a loop of its own: down to the feather, a burst, a run along it, and off its tip.
    for (let i = 0; i < n; i++) {
      const h = i * 1.618 + seed, short = i % 5 < 2, per = 1.5 + 0.9 * noise(h + 1), k = floor(T / per + noise(h + 2)), t = T - (k - noise(h + 2)) * per, r = h + k * 7.31, hit = 0.22, th = T - t + hit;
      if (th < t0 || th > t1) continue; const ids = short ? SHORT : LONG, q = Q[ids[floor(noise(r + 3) * ids.length) % ids.length]], u0 = short ? 0.1 + 0.8 * noise(r + 4) : noise(r + 4) ** 1.5 * 0.92, w0 = noise(r + 5) * 2 - 1, heavy = noise(r + 6); if (late && th < t0 + late * q.f.u) continue;
      const p = quill(q, u0, w0, tmp);
      if (t < hit) { const y = V * (hit - t), y9 = y + V * 0.05; seg1(2, pr([p[0] + from[0] * y9, p[1] + from[1] * y9, p[2] + from[2] * y9]), pr([p[0] + from[0] * y, p[1] + from[1] * y, p[2] + from[2] * y])); continue; }
      const age = t - hit;
      if (age < 0.34) { // the burst: a little crown thrown up off the feather
        const m = heavy > 0.55 ? 6 : 4, up = size * (short || u0 < 0.25 ? 42 : 26) * (0.6 + 0.8 * heavy), u = age / 0.34;
        for (let j = 0; j < m; j++) { const an = (j + noise(r + j)) / m * tau, vx = cos(an) * up * 1.5, vz = sin(an) * up * 1.1, vy = up * (2.2 + 1.6 * noise(r + j + 9)), g1 = up * 9, f = b => pr([p[0] + vx * b, p[1] + vy * b - g1 * b * b, p[2] + vz * b]); seg1(u < 0.5 ? 0 : 1, f(age), f(max(0, age - 0.035))); }
        if (heavy > 0.72 && age < 0.2) { const s1 = pr(p); if (s1) big.push([s1[0], s1[1], px * (5 + 9 * heavy) * (1 - age / 0.2 * 0.6), 0.75 * (1 - age / 0.2)]); }
      }
      // the run: slow where it lands, faster towards the tip, drawn in to the edge it started nearer to
      const L1 = 1 - u0, run = (0.35 + 0.55 * L1) * (0.8 + 0.4 * heavy), v = age / run;
      if (v < 1) { const e = v * v * 0.65 + v * 0.35, uu = u0 + L1 * e, w = lerp(w0, sign(w0) * 0.86, min(1, v * 2)), A = pr(quill(q, uu, w, tmp)), C = pr(quill(q, max(u0, uu - 0.05 - 0.1 * v), w, tmp2)); seg1(short ? 2 : heavy > 0.5 ? 1 : 2, A, C); if (A && heavy > 0.5 && !short) { dots.moveTo(A[0] + px * 0.9, A[1]); dots.arc(A[0], A[1], px * (0.8 + 0.7 * heavy), 0, tau); } }
      else if (!short) { const f = age - run; const y = g * f * f * 0.5 + s * 0.12 * f; if (y < s * fall && t < per && (o.floor == null || q.E[1] - y > o.floor)) { const e = quill(q, 1, 0, tmp), y2 = max(0, y - s * 0.02 - y * 0.16); seg1(heavy > 0.6 ? 0 : 1, pr([e[0], e[1] - y, e[2]]), pr([e[0], e[1] - y2, e[2]])); } }
    }
    c.strokeStyle = o.lit; [[1.25, 0.95], [0.85, 0.7], [0.55, 0.42]].forEach(([w, al], k) => { c.lineWidth = max(0.8, px * w); c.globalAlpha = a * al; c.stroke(lines[k]); });
    c.fillStyle = o.hot || white; c.globalAlpha = a * 0.9; c.fill(dots);
    for (const [x, y, r, al] of big) glow(c, x, y, r, o.halo || '#cfe6ff', al * a);
    // Spray that hangs along the leading edge, where most of the rain strikes.
    const w1 = rise(T, t0 + 0.4, t0 + 2.4) * (1 - rise(T, t1, t1 + 1)); if (w1 > 0.02) for (let i = 0; i < 26; i++) { const q = Q[SHORT[(i * 5) % SHORT.length]], v = frac(T * 0.33 + noise(i + seed)), p = pr([q.B[0], q.B[1] + s * 0.07 * v, q.B[2]]); if (p) glow(c, p[0] + sin(i * 2 + T) * px * 4 * v, p[1], px * (12 + 20 * v), o.halo || '#cfe6ff', a * w1 * 0.2 * sin(PI * v)); }
    c.restore();
  }
  // How high a wing hangs over the ground at x, for the rain that it keeps off: a list of [x, y, z], one for each long feather.
  const roof = Q => Q.filter(q => !q.f.row).flatMap(q => [0.05, 0.5, 1].map(u => quill(q, u, 0)));
  // Rain falling through a place. k: { n, box: [half width, deep], top, low, v, len, col, a, wind: [x, z], dry: p => is this drop kept off }
  function rainfall(c, P, T, k) {
    const n = some(k.n, 0.7), [HW, DP] = k.box, H = k.top - k.low, w = k.wind || [0, 0], L = [new Path2D(), new Path2D(), new Path2D()], sy = sin(P.yaw), cy = cos(P.yaw), cut = k.near || 60;
    for (let i = 0; i < n; i++) {
      const r1 = noise(i * 1.3 + 0.7), r2 = noise(i * 2.1 + 5.2), r3 = noise(i * 0.9 + 9.4), sp = k.v * (0.85 + 0.3 * r3), run = T * sp / H + r3 * 13, y = k.top - frac(run) * H, dp = cut + (DP - cut) * (r2 * r2);
      // the rain is placed round the camera and wraps, so a moving camera passes through it
      const wrap1 = (v, m) => ((v % m) + m) % m, across = HW * min(1, (dp + 200) / DP * 1.15), ax = wrap1(r1 * 7919 - P.pos[0] * cy + P.pos[2] * sy + floor(run) * 131.7, 2 * across) - across;
      const x = P.pos[0] + ax * cy + dp * sy, z = P.pos[2] - ax * sy + dp * cy, d = (H - (y - k.low)) / k.v; if (k.dry && k.dry(x, y, z)) continue;
      const q = P.proj([x + w[0] * d, y, z + w[1] * d]), q2 = P.proj([x + w[0] * (d - k.len / k.v), y + k.len, z + w[1] * (d - k.len / k.v)]); if (!q || !q2) continue; const b = dp < DP * 0.12 ? 0 : dp < DP * 0.4 ? 1 : 2; L[b].moveTo(q[0], q[1]); L[b].lineTo(q2[0], q2[1]);
    }
    c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'butt'; c.strokeStyle = k.col; [[2.6, 0.26], [1.7, 0.34], [1.1, 0.36]].forEach(([lw, a], i) => { c.lineWidth = lw * (k.wide || 1); c.globalAlpha = (k.a ?? 1) * a; c.stroke(L[i]); }); c.restore();
  }

  // ==== Wet asphalt: dark and rough, so it never mirrors. Lights lie on it as long streaks broken up by its grain; only
  // the puddles are smooth enough to show what stands over them. ====
  // o: { k: scale of the place (1: a person is 185), x: [from, to], far, n, lights: [[x, y, z, half width, colour, strength]], sky, a }
  // The grain is fixed to the ground: four layers of it, coarser with the distance, wrap round the camera as it moves.
  const GRAIN = [[14, 150, 1.5], [60, 420, 4], [330, 1000, 8], [800, 2600, 18]];
  function wetRoad(c, P, T, o) {
    const k = o.k || 1, [x0, x1] = o.x, tan1 = Math.tan(P.yaw), fz = cos(P.yaw), D9 = new Path2D(), G9 = new Path2D(), lit = [], LS = o.lights.map(([x, y, z, w, col, a]) => { const p = P.proj([x, 0, z]), q = P.proj([x, -y, z]); if (!p || !q || a <= 0.01) return null; const u = P.f / p[2]; return { x: p[0], y: p[1], h: max(50 * k * u, q[1] - p[1]), w: max(5, w * u), col, a }; }).filter(Boolean);
    lay(c, () => { for (const l of LS) { c.save(); c.translate(l.x, l.y + l.h * 0.75); c.scale(l.w * 1.5, l.h * 1.15); glow(c, 0, 0, 1, l.col, 0.4 * l.a * (o.a ?? 1)); c.restore(); } });
    const n = some(o.n || 2600, 0.66); GRAIN.forEach(([d0, d1, size], g) => {
      const m = floor(n * [0.16, 0.28, 0.28, 0.28][g]), span = (d1 - d0) * k, zc = P.pos[2] + fz * (d0 * k), w0 = size * k, wide = [150, 340, 760, 1700][g] * k;
      for (let i = 0; i < m; i++) {
        const h = i * 1.37 + g * 501, r1 = noise(h), r2 = noise(h + 91), z = zc + (((r1 * 7919 * k - zc) % span) + span) % span, xc = P.pos[0] + tan1 * (z - P.pos[2]), x = xc + ((((r2 - 0.5) * 6113 * k - xc) % wide) + wide) % wide - wide / 2, v = (z - zc) / span, p = x < x0 || x > x1 ? null : P.proj([x, 0, z]); if (!p || p[0] < seen.x0 || p[0] > seen.x1 || p[1] > seen.y1) continue;
        const u = P.f / p[2], w = w0 * (0.5 + 1.1 * noise(h + 7)) * u, edge = min(1, v * 6, (1 - v) * 4); if (w < 0.5 || edge < noise(h + 3)) continue;
        let best = 0, who = -1; for (let j = 0; j < LS.length; j++) { const l = LS[j], dx = (p[0] - l.x) / (l.w * 0.95), dy = (p[1] - l.y) / l.h; if (dx > 2 || dx < -2 || dy < -0.02 || dy > 3) continue; const b1 = l.a * Math.exp(-dx * dx * 1.6) * (dy < 0.9 ? 0.55 + 0.5 * dy : Math.exp(-(dy - 0.9) * 1.25)); if (b1 > best) { best = b1; who = j; } }
        best *= 0.55 + 0.9 * noise(h + 11) + 0.25 * sin(T * 2.3 + i * 7); const A = best > 0.13 ? (() => { const id = LS[who].col + (best > 0.5 ? 2 : best > 0.28 ? 1 : 0); let e = lit.find(q => q.id === id); if (!e) lit.push(e = { id, col: LS[who].col, l: best > 0.5 ? 2 : best > 0.28 ? 1 : 0, p: new Path2D() }); return e.p; })() : i % 2 ? D9 : G9;
        const t = r1 - 0.5; A.moveTo(p[0] - w, p[1] + t); A.lineTo(p[0] + w, p[1] - t);
      }
    });
    c.save(); c.globalAlpha *= o.a ?? 1; c.lineCap = 'round'; c.strokeStyle = 'rgba(5,7,13,0.5)'; c.lineWidth = 2; c.stroke(D9); c.strokeStyle = rgba(o.sky || '#8fa3c6', 0.17); c.lineWidth = 1.5; c.stroke(G9);
    c.globalCompositeOperation = 'lighter'; lit.sort((a, b1) => a.l - b1.l); for (const e of lit) { c.strokeStyle = rgba(e.l > 1 ? light(e.col, 0.35) : e.col, [0.34, 0.55, 0.85][e.l]); c.lineWidth = [1.5, 2, 2.6][e.l]; c.stroke(e.p); } c.restore();
  }
  // A puddle's outline on the ground, and the rings the rain draws in it. show: paints what it mirrors, inside it.
  const puddle = (P, [x, z, r]) => { const pts = list(26, i => { const a = i / 26 * tau, w = 0.86 + 0.16 * sin(a * 3 + x) + 0.1 * sin(a * 5 + z); return P.proj([x + r * 1.5 * cos(a) * w, 0, z + r * 0.8 * sin(a) * w]); }); return pts.every(Boolean) ? pts : null; };
  function puddles(c, P, T, all, show, o = {}) {
    for (const q of all) {
      const pts = puddle(P, q); if (!pts) continue; const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), bx = { x0: max(seen.x0, min(...xs)), x1: min(seen.x1, max(...xs)), y0: max(seen.y0, min(...ys)), y1: min(seen.y1, max(...ys)) }; if (bx.x1 - bx.x0 < 4 || bx.y1 - bx.y0 < 2) continue;
      const body = new Path2D(); pts.forEach((p, i) => { const e = pts[(i + 1) % 26], mx = (p[0] + e[0]) / 2, my = (p[1] + e[1]) / 2; i ? body.quadraticCurveTo(p[0], p[1], mx, my) : body.moveTo(mx, my); }); body.quadraticCurveTo(pts[0][0], pts[0][1], (pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2);
      c.save(); c.globalAlpha *= (o.a ?? 1); c.strokeStyle = 'rgba(6,8,15,0.3)'; c.lineWidth = 9; c.stroke(body); c.restore(); c.save(); c.globalAlpha *= o.a ?? 1; c.clip(body); const was = seen; show({ ...seen, ...bx }, q); seen = was;
      const R = new Path2D(), [x, z, r] = q; for (let i = 0; i < 9; i++) { const per = 0.9 + 0.6 * noise(i + x), v = T / per + noise(i + z), k1 = floor(v), u = v - k1, h = i * 3.3 + k1 * 1.7 + x, a = noise(h) * tau, d = sqrt(noise(h + 5)) * 0.9, p = P.proj([x + 1.5 * r * d * cos(a), 0, z + 0.8 * r * d * sin(a)]); if (!p) continue; for (const e of [1, 0.55]) { const w = r * 0.34 * u * e * P.f / p[2], hh = w * (abs(pts[19][1] - pts[6][1]) / max(1, abs(pts[0][0] - pts[13][0]))) * 1.87; R.moveTo(p[0] + w, p[1]); R.ellipse(p[0], p[1], w, hh, 0, 0, tau); } }
      c.strokeStyle = rgba(o.ring || '#d4e6ff', 0.42); c.lineWidth = 1.5; c.stroke(R); c.restore(); c.save(); c.globalAlpha *= o.a ?? 1; c.strokeStyle = rgba(o.ring || '#a9bede', 0.3); c.lineWidth = 1.2; c.stroke(body); c.restore();
    }
  }
  // What stands over a wet road, for its puddles and as a soft smear on the rough ground: the picture above the line y0 is copied small.
  function roadPicture(b, c, y0) {
    const M = c.getTransform(), W = c.canvas.width, H = c.canvas.height, p0 = M.d * y0 + M.f; if (H - p0 < 4 || p0 < H * 0.3) return null; const k = 3, w = ceil(W / k), h = ceil(H * 0.36 / k), make1 = (id, w1, h1) => { let pic = mistPic.get(id); if (!pic) mistPic.set(id, pic = document.createElement('canvas')); if (pic.width !== w1 || pic.height !== h1) { pic.width = w1; pic.height = h1; } const g = pic.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w1, h1); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'medium'; return [pic, g]; };
    const [pic, g] = make1('road', w, h); for (const s of [b.canvas, c.canvas]) g.drawImage(s, 0, 0, W, H, 0, -(p0 - h * k) / k, W / k, H / k);
    const [s1, g1] = make1('road1', ceil(w / 4), ceil(h / 8)), [s2, g2] = make1('road2', ceil(w / 9), 4); g1.drawImage(pic, 0, 0, s1.width, s1.height); g2.drawImage(s1, 0, 0, s2.width, 4); return { pic, blur: s2, p0, w, h, k, W, H };
  }
  function roadMirror(c, R, T, a) { // upside down, in strips that sway; the caller clips it to a puddle
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); const { pic, p0, w, h, k, W } = R, n = 14; for (let i = 0; i < n; i++) { const v0 = (i / n) ** 1.5, v1 = ((i + 1) / n) ** 1.5; c.globalAlpha = a; const y = round(p0 + v0 * h * k), hh = round(p0 + v1 * h * k) - y; if (hh < 1) continue; const off = sin(i * 1.9 + T * 2.2) * (1 + 5 * v0) * W / 390; c.save(); c.translate(off, 2 * y + hh); c.scale(1, -1); c.drawImage(pic, 0, h * (1 - v1), w, h * (v1 - v0), 0, y, W, hh); c.restore(); } c.restore();
  }
  function roadSmear(c, R, a) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'lighter'; c.globalAlpha = a; const { blur, p0, W, H } = R; c.imageSmoothingEnabled = true; c.translate(0, p0); c.scale(1, -1); c.drawImage(blur, 0, 0.5, blur.width, 3, 0, -(H - p0), W, H - p0); c.restore(); }
  // ==== Things that come back in more than one place. ====
  const SOON = [], LATER = [];
  // A white feather, painted once in detail and shown as a bent sheet.
  const featherPic = lazy(() => texture(200, 640, (c, w, h) => {
    const cx = w / 2, W = v => 78 * (v < 0.3 ? sqrt(v / 0.3) * 0.94 + 0.06 : v > 0.72 ? max(0.16, 1 - ((v - 0.72) / 0.2) ** 2 * 0.6) : 1), y0 = 14, y1 = h * 0.84; c.lineCap = 'round';
    for (const sd of sides) { c.beginPath(); c.moveTo(cx, y0); for (let i = 0; i <= 30; i++) { const v = i / 30; c.lineTo(cx + sd * W(v) * (sd > 0 ? 1 : 0.8) * 0.93, lerp(y0, y1, v) + 34); } c.lineTo(cx, y1); c.closePath(); c.fillStyle = fade(c, cx + sd * 80, 0, cx, 0, sd > 0 ? '#ffffff' : '#c3d3e6', sd > 0 ? '#eef5fc' : '#dbe7f3', sd > 0 ? '#cfdeed' : '#f4f9ff'); c.fill(); }
    for (let i = 0; i < 260; i++) { const v = (i >> 1) / 130, sd = i % 2 ? 1 : -1, k = noise(i * 1.7), y = lerp(y0, y1, v), x2 = cx + sd * W(v) * (sd > 0 ? 1 : 0.8) * (0.93 + 0.09 * k); c.strokeStyle = rgba(['#ffffff', '#a9bdd4', '#e4eefa'][i % 3], 0.75); c.lineWidth = 1.5 + k; c.beginPath(); c.moveTo(cx, y); c.quadraticCurveTo(lerp(cx, x2, 0.6), y + 8, x2, y + 36 + 8 * k); c.stroke(); }
    for (let i = 0; i < 5; i++) { const v = [0.24, 0.41, 0.52, 0.66, 0.8][i], sd = i % 2 ? 1 : -1, y = lerp(y0, y1, v); c.globalCompositeOperation = 'destination-out'; c.lineWidth = 3.4; c.beginPath(); c.moveTo(cx + sd * 26, y + 14); c.lineTo(cx + sd * W(v) * 1.1, y + 41); c.stroke(); c.globalCompositeOperation = 'source-over'; }
    for (let i = 0; i < 60; i++) { const a = noise(i + 40) * PI, l = 16 + 40 * noise(i + 90), y = h * 0.82 + 34 * noise(i + 7); c.strokeStyle = rgba('#ffffff', 0.4); c.lineWidth = 1.1; c.beginPath(); c.moveTo(cx, y); c.quadraticCurveTo(cx + cos(a) * l * 0.6, y - 6, cx + cos(a) * l, y + sin(a) * l * 0.7); c.stroke(); }
    c.strokeStyle = fade(c, 0, 0, 0, h, '#ffffff', '#f6e8c6', '#d8b066'); c.lineWidth = 5; c.beginPath(); c.moveTo(cx, 8); c.quadraticCurveTo(cx + 7, h * 0.5, cx, h - 6); c.stroke();
  }));
  // f: { at: its middle, R, s: its length, bend, hot: how much it glows }. It lies in x and y of R, its quill down.
  function feather(c, P, f) {
    const q = P.proj(f.at); if (!q) return; const r = f.s * P.f / q[2], hot = f.hot ?? 0.5, bend = f.bend ?? 0.25;
    if (hot > 0) { lay(c, () => { glow(c, q[0], q[1], r * 1.5, '#9fd8ff', 0.3 * hot); glow(c, q[0], q[1], r * 0.7, '#fff2d0', 0.45 * hot); }); }
    if (r < 5) { c.fillStyle = white; c.beginPath(); c.arc(q[0], q[1], max(0.8, r * 0.3), 0, tau); c.fill(); return; }
    const p = (u, v) => at3(f.at, f.R, f.s, [(u - 0.5) * 0.31, 0.5 - v, bend * ((v - 0.5) ** 2 - 0.08) + 0.5 * (u - 0.5) ** 2]); const n = f.cells || (r > 160 ? 9 : r > 50 ? 5 : 3);
    sheet(c, P, p, featherPic(), { nu: f.cells ? 1 : r > 160 ? 3 : 2, nv: n, alpha: true });
  }
  // The way a feather rocks as it falls: a turn that sways from side to side.
  const rocking = (T, k = 0, amp = 0.8) => turn(1.05 + 0.32 * sin(T * 1.1 + k), 0.5 * T + k, amp * sin(T * 1.55 + k * 2));

  // Heaven's Tower: eight-sided drums of white stone with gold bands and seams of light. One mesh, and a broken one.
  const STONE = lazy(() => mats.paint('#e6ecf3', { spec: 0.3, rim: 0.3 })), GOLD = lazy(() => mats.metal('#f0c868', { metal: 0.5 })), SEAM = lazy(() => mats.glow('#a8ecff')), INNER = lazy(() => mats.matte('#b9c6d6', { rim: 0.2 }));
  const DR = 300, DH = 330;
  const drumM = lazy(() => join(lathe0([[0, 0], [DR, 0], [DR, DH - 40], [DR + 14, DH - 38], [DR + 14, DH - 4], [DR - 20, DH], [0, DH]], 8, STONE(), { hard: true }), over(lathe0([[DR + 1, DH - 40], [DR + 16, DH - 38], [DR + 16, DH - 5], [DR, DH - 2]], 8, GOLD(), { hard: true }), 4), over(lathe0([[DR + 1, 0], [DR + 9, 3], [DR + 9, 16], [DR + 1, 19]], 8, GOLD(), { hard: true }), 4),
    ...list(4, i => { const a = (i + 0.25) * tau / 4; return over(move(block0(16, DH - 92, 3, SEAM(), { bevel: 0 }), { at: [cos(a) * DR * 0.927, 30, sin(a) * DR * 0.927], turn: [0, PI / 2 - a, 0] }), 8); })));
  // A drum torn open: jagged edges above and below, hollow, with its inside showing.
  const tornM = seed => { const n = 8, V = [], F = [], m = STONE(), g = GOLD(), inn = INNER(), P3 = (a, r, y) => { V.push([r * cos(a), y, r * sin(a)]); return V.length - 1; }, face1 = (v, mm) => { const [a, b, d] = v.map(i => V[i]), nn = norm(cross(sub(d, a), sub(b, a))); F.push({ v, n: nn, m: mm }); };
    const gone = i => (i + seed) % 8 < 2, top = i => gone(i) ? DH * (0.35 + 0.2 * noise(i + seed)) : DH, low = i => 60 * noise(i * 3 + seed), y2 = i => top(i) * (0.72 + 0.24 * noise(i * 5 + seed * 3));
    for (let i = 0; i < n; i++) { const a0 = i / n * tau, a1 = (i + 1) / n * tau, am = (a0 + a1) / 2, rm = cos(PI / n), o0 = P3(a0, DR, low(i)), o1 = P3(a1, DR, low((i + 1) % n)), om = P3(am, DR * rm, y2(i)), t0 = P3(a0, DR, top(i)), t1 = P3(a1, DR, top((i + 1) % n)), R2 = DR * 0.72, i0 = P3(a0, R2, low(i) + 20), i1 = P3(a1, R2, low((i + 1) % n) + 20), j0 = P3(a0, R2, top(i) * 0.94), j1 = P3(a1, R2, top((i + 1) % n) * 0.94), jm = P3(am, R2 * rm, y2(i) * 0.94);
      const solid = !gone(i) && !gone((i + 1) % n); const outF = solid ? [[o0, o1, t1, t0]] : [[o0, o1, om], [o1, t1, om], [o0, om, t0]], inF = solid ? [[i1, i0, j0, j1]] : [[i1, i0, jm], [j1, i1, jm], [jm, i0, j0]];
      const flipIf = (v, sgn, mm) => { const cc = v.reduce((s, k) => add(s, V[k]), [0, 0, 0]), nn = norm(cross(sub(V[v[2]], V[v[0]]), sub(V[v[1]], V[v[0]]))), rad = [cc[0], 0, cc[2]]; face1((dot(nn, rad) * sgn > 0) ? v : [...v].reverse(), mm); };
      for (const v of outF) flipIf(v, 1, m); for (const v of inF) flipIf(v, -1, inn);
      const cap = (a, b, d, e, up) => { const nn = norm(cross(sub(V[d], V[a]), sub(V[b], V[a]))); face1(nn[1] * up > 0 ? [a, b, d, e] : [e, d, b, a], m); }; if (solid) cap(t0, t1, j1, j0, 1); cap(o0, o1, i1, i0, -1);
    }
    const B = join({ V, F }, ...list(n, i => gone(i) || gone((i + 1) % n) ? null : over(move(block0(DR * 0.8, 34, 8, g, { bevel: 0 }), { at: [cos((i + 0.5) / n * tau) * DR * 0.94, DH - 40, sin((i + 0.5) / n * tau) * DR * 0.94], turn: [0, PI / 2 - (i + 0.5) / n * tau, 0] }), 6)).filter(Boolean)); return B; };
  const torn = list(3, i => lazy(() => tornM(i * 3))), chipM = list(3, i => lazy(() => { const pts = list(9, j => { const a = noise(j + i * 11) * tau, y = noise(j * 3 + i) * 2 - 1, r = sqrt(1 - y * y); return [cos(a) * r, y * 0.8, sin(a) * r * 0.7]; }); return facet(join(warp(ball0(1, STONE(), 6, 4), (x, y, z) => { const k = 0.72 + 0.5 * noise(floor(x * 3 + 5) + floor(y * 3 + 5) * 7 + floor(z * 3 + 5) * 31 + i * 9); return [x * k, y * k * 1.2, z * k * 0.8]; }))); }));
  // Shattered stone, turning as it falls.
  const chip = (c, P, p, r, T, k, B) => faces(c, P, chipM[floor(k * 97) % 3](), { at: p, R: turn(T * 1.7 + k * 9, T * 1.1 + k * 5, k * 7), scale: r }, B);

  // The part: robot part 31, the elbow caps. Each about its own middle, its front to -z; side 1 is the one at +x.
  const CAPM = lazy(() => mats.metal('#b9c6d2', { metal: 0.3, spec: 1 }));
  const caps = lazy(() => solidsOf(robot([31])).map(M => { const mm = [0, 1, 2].map(k => { const v = M.V.map(p => p[k]); return (max(...v) + min(...v)) / 2; }); return { m: mm, M: move({ V: M.V, F: M.F.map(f => ({ ...f, m: CAPM() })) }, { at: mul3(mm, -1) }) }; }).sort((a, b) => a.m[0] - b.m[0]));
  const rlook = lazy(() => robotLook());
  // A cap on a small pair of its own wings: solid light now, no longer hidden. o: { open, beat, wings }
  const capWing = lazy(() => texture(260, 220, (c, w, h) => { const Q = plumes({ at: [0, 0, 0], R: turn(0, 0, 0), s: 1, side: 1, curl: 0, wag: 0 }, 0), X1 = p => 12 + p[0] * 172, Y1 = p => h * 0.62 - p[1] * 172; const order = [...Q].sort((a, b) => a.f.row - b.f.row || b.f.u - a.f.u);
    for (const q of order) { const p1 = []; for (const sd of sides) for (let i = 0; i <= 8; i++) { const u = sd < 0 ? i / 8 : 1 - i / 8; p1.push(quill(q, u, sd * 1.15)); } c.beginPath(); p1.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](X1(p), Y1(p))); c.closePath(); c.fillStyle = fade(c, X1(q.B), Y1(q.B), X1(q.E), Y1(q.E), q.f.row ? '#ffdf94' : '#fff6dc', q.f.row ? '#fff2cc' : '#ffffff', '#9fd6ff'); c.fill(); c.strokeStyle = rgba(q.f.row ? '#c08a2c' : '#3f7fb8', 0.85); c.lineWidth = 1.3; c.stroke(); } }));
  function capItems(c, P, k, B) { // k: { at, R, s, i (0 left on the page, 1 right), open, beat, a }
    const M = caps()[k.i], out = [{ d: away(P, k.at), draw: () => paint(faces(c, P, M.M, { at: k.at, R: k.R, scale: k.s }, B, { look: rlook() })) }];
    if (k.open > 0.02) for (const sd of k.side ? [k.side] : sides) { const a = lerp(1.45, 0.25, k.open) + (k.beat || 0) * 0.55, size = (k.span || 78) * k.s * (0.45 + 0.55 * k.open), p = (u, v) => { const x = u * size * cos(a * (0.7 + 0.5 * u)), z = u * size * sin(a * (0.7 + 0.5 * u)); return at3(k.at, k.R, 1, [sd * (x + 6 * k.s), (0.62 - v) * size * 0.85, z + 4 * k.s]); }, md = p(0.5, 0.5);
      out.push({ d: away(P, md), draw: () => { c.save(); c.globalAlpha *= min(1, k.open * 2) * (k.a ?? 1) * (k.inner != null && sd !== (k.i ? 1 : -1) ? k.inner : 1); spot(c, P, md, size * 0.8, '#bfe8ff', 0.35); sheet(c, P, p, capWing(), { nu: 4, nv: 2, alpha: true }); c.restore(); } }); }
    return out;
  }
  // The tower's crown: two tall feather blades leaning into an arch, from which the bridge of light goes up.
  const crownM = lazy(() => { const n = LITE ? 6 : 10, blade = sd => { const p = (u, v) => { const y = 1150 * v, w = 150 * sin(PI * min(1, 0.12 + v * 0.88)) ** 0.7 * (1 - 0.3 * v), lean = 215 * (1 - v ** 2.2) + 14; return [sd * (lean + (u - 0.5) * w * 1.2), y, 46 * (1 - (2 * u - 1) ** 2) * (1 - v)]; }; return surface((u, v) => p(sd > 0 ? u : 1 - u, v), 4, n, mats.paint('#f7fafd', { two: true, spec: 0.4 })); }, back = M => move(M, { turn: [0, PI, 0] }); const rib = sd => tube0(list(n, i => { const v = i / (n - 1); return [sd * (215 * (1 - v ** 2.2) + 14 + 75 * sin(PI * min(1, 0.12 + v * 0.88)) ** 0.7), 1150 * v, 0]; }), 11, 4, GOLD()); return join(blade(1), blade(-1), back(blade(1)), back(blade(-1)), rib(1), rib(-1), lathe0([[320, 0], [320, 26], [230, 60], [0, 60]], 8, STONE(), { hard: true })); });
  SOON.push(crownM); SOON.push(featherPic, drumM, ...torn, ...chipM, caps, rlook, capWing);
  LATER.length = 0;
  // Clouds: a few painted billows, by the light they stand in.
  const cloudSet = (hi, mid1, lo, from = [0.2, -1]) => lazy(() => list(3, i => puff(i * 13 + 3, { hi, mid: mid1, lo, from, size: LITE ? 144 : 192, lobes: 40 })));
  const nightPuffs = cloudSet('#7d92ba', '#46577c', '#232f4e'), duskPuffs = cloudSet('#ffe8cc', '#dcb0b2', '#8f7ea6'), dayPuffs = cloudSet('#ffffff', '#dcebf8', '#9fc0de'), moonPuffs = cloudSet('#e2f0ff', '#7c9ac8', '#2a3c66');
  SOON.push(duskPuffs, nightPuffs); LATER.push(moonPuffs, dayPuffs);
  // Big soft things are laid in a small picture and drawn once.
  const mistPic = new Map();
  function misted(id, c, k, draw) {
    let pic = mistPic.get(id); if (!pic) mistPic.set(id, pic = document.createElement('canvas')); const w = ceil((seen.x1 - seen.x0) / k), h = ceil((seen.y1 - seen.y0) / k); if (pic.width !== w || pic.height !== h) { pic.width = w; pic.height = h; }
    const g = pic.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); g.setTransform(1 / k, 0, 0, 1 / k, -seen.x0 / k, -seen.y0 / k); draw(g); g.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(pic, seen.x0, seen.y0, w * k, h * k);
  }
  // ==== The street: a narrow shopping lane at night in the rain, and the same lane next morning. 1 unit is 1 cm. ====
  const HW = 430, SIGN = { x: 235, y: 640, z: 1000 }, MACH = { x: 392, z: 1000 };
  // One house front, painted: the day's colours first, the night over them, then whatever is lit.
  const FRONTS = [ // side, z from, z to, height, wall, shop
    [-1, -500, 150, 900, '#8d8578', 'shut'], [-1, 150, 620, 1180, '#b0a08c', 'tea'], [-1, 620, 1220, 760, '#e2e4de', 'store'], [-1, 1220, 1640, 1240, '#94a0a4', 'shut'], [-1, 1640, 2140, 980, '#b58f78', 'tea'], [-1, 2140, 2700, 1300, '#a9a698', 'shut'],
    [1, -500, 220, 1050, '#9aa39a', 'tea'], [1, 220, 760, 820, '#a78d80', 'shut'], [1, 760, 1300, 1220, '#8f97a8', 'wall'], [1, 1300, 1800, 900, '#c0b29a', 'tea'], [1, 1800, 2260, 1180, '#8d9a90', 'shut'], [1, 2260, 2700, 860, '#b8a590', 'tea']
  ];
  const front = (i, day) => lazy(() => { const [sd, z0, z1, H, wall, shop] = FRONTS[i], W = z1 - z0, k = (LITE ? 0.42 : 0.6) * (i > 7 || (i > 3 && i < 6) ? 0.8 : 1), N = j => noise(j * 1.7 + i * 31);
    return texture(round(W * k), round(H * k), c => { c.scale(k, k); const dark = '#1c2430'; c.fillStyle = fade(c, 0, 0, 0, H, light(wall, 0.12), wall, deep(wall, 0.2)); c.fillRect(0, 0, W, H);
      c.strokeStyle = rgba(black, 0.09); c.lineWidth = 1.6; c.beginPath(); for (let y = 0; y < H - 270; y += 26) { c.moveTo(0, y); c.lineTo(W, y); } c.stroke();
      for (let j = 0; j < 9; j++) { const x = N(j) * W; c.fillStyle = fade(c, 0, 0, 0, 320, rgba(black, 0.13), rgba(black, 0.05), rgba(black, 0)); c.fillRect(x, 0, 8 + 22 * N(j + 5), 320); }
      const rows = floor((H - 330) / 250), cols = max(2, round(W / 190)), lit = []; const night = (f) => lit.push(f);
      for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) { const x = W / cols * (q + 0.5) - 58, y = 60 + r * 250, on = N(r * 7 + q) > 0.52, t = N(r * 5 + q + 60);
        c.fillStyle = deep(wall, 0.35); c.fillRect(x - 8, y - 8, 132, 152); c.fillStyle = day ? fade(c, 0, y, 0, y + 136, '#9cc6e4', '#d8ecf6', '#7d9cb4') : dark; c.fillRect(x, y, 116, 136); c.fillStyle = rgba(white, day ? 0.35 : 0); c.beginPath(); c.moveTo(x + 20, y); c.lineTo(x + 52, y); c.lineTo(x + 14, y + 136); c.lineTo(x, y + 136); c.lineTo(x, y + 60); c.fill();
        const frame1 = () => { c.fillStyle = '#d8d6cc'; if (!day) c.fillStyle = '#4a4c54'; c.fillRect(x + 55, y, 6, 136); c.fillRect(x, y + 62, 116, 5); }; frame1();
        c.fillStyle = light(wall, 0.24); c.fillRect(x - 14, y + 144, 144, 10); if (t > 0.6) { c.fillStyle = '#d5d8d4'; c.fillRect(x + 20, y + 158, 74, 46); c.strokeStyle = '#8b9092'; c.lineWidth = 3; c.beginPath(); c.arc(x + 46, y + 181, 17, 0, tau); c.stroke(); }
        if (on && !day) night(() => { const w1 = t > 0.8 ? '#a8d8ff' : t > 0.35 ? '#ffce84' : '#ffb260'; c.fillStyle = fade(c, 0, y, 0, y + 136, light(w1, 0.35), w1, deep(w1, 0.25)); c.fillRect(x, y, 116, 136); c.fillStyle = rgba('#a8643a', 0.4); c.fillRect(x, y, 20 + 24 * t, 136); c.fillRect(x + 116 - 26 * t, y, 26 * t, 136); if (t > 0.5 && t < 0.62) { c.fillStyle = rgba('#3a2620', 0.7); c.beginPath(); c.arc(x + 74, y + 84, 13, 0, tau); c.ellipse(x + 74, y + 126, 24, 30, 0, 0, tau); c.fill(); } frame1(); }); }
      const g = H - 270; c.fillStyle = deep(wall, 0.3); c.fillRect(0, g - 16, W, 16);
      if (shop === 'shut') { c.fillStyle = '#7f8a90'; c.fillRect(24, g + 14, W - 48, 256); c.strokeStyle = rgba(black, 0.25); c.lineWidth = 2; c.beginPath(); for (let y = g + 20; y < H; y += 13) { c.moveTo(24, y); c.lineTo(W - 24, y); } c.stroke(); }
      else if (shop === 'tea') { c.fillStyle = '#5a3a28'; c.fillRect(16, g, W - 32, 270); const inn = () => { c.fillStyle = fade(c, 0, g, 0, H, '#ffdc9c', '#ffb866', '#a85a2a'); c.fillRect(40, g + 24, W * 0.52, 200); c.fillStyle = '#4a2c1c'; for (let q = 0; q <= 5; q++) c.fillRect(38 + q * W * 0.52 / 5, g + 24, 5, 200); c.fillRect(40, g + 118, W * 0.52, 5); c.fillStyle = '#ffc67c'; c.fillRect(W * 0.66, g + 24, W * 0.24, 246); c.fillStyle = ['#2c4f7c', '#8a3040', '#38604c'][i % 3]; for (let q = 0; q < 3; q++) c.fillRect(W * 0.66 + q * W * 0.082, g + 24, W * 0.076, 92); }; if (day) { inn(); c.fillStyle = rgba('#3a2a24', 0.55); c.fillRect(40, g + 24, W * 0.52, 200); } else night(inn); }
      else if (shop === 'store') { const inn = () => { c.fillStyle = fade(c, 0, g - 30, 0, H, '#ffffff', '#eefaff', '#d2ecf4'); c.fillRect(10, g - 20, W - 20, 270); for (let s = 0; s < 3; s++) for (let q = 0; q < 34; q++) { c.fillStyle = ['#e2574c', '#f2b63c', '#4fa86a', '#3f86c8', '#f4f4ee', '#b86ac0'][floor(N(q * 3 + s * 51) * 6)]; c.fillRect(20 + q * (W - 40) / 34, g + 44 + s * 52 + 14 * N(q + s), (W - 40) / 40, 34 - 14 * N(q + s)); } c.fillStyle = rgba('#8aa4b0', 0.9); for (let s = 0; s < 3; s++) c.fillRect(14, g + 79 + s * 52, W - 28, 5); c.fillStyle = '#50606a'; for (const q of [0, 0.25, 0.5, 0.75, 1]) c.fillRect(8 + q * (W - 24), g - 20, 7, 290); c.fillRect(8, g + 210, W - 16, 60); }; c.fillStyle = '#f4f4ee'; c.fillRect(0, g - 92, W, 72); const band = () => { c.fillStyle = '#fbfaf4'; c.fillRect(0, g - 92, W, 72); c.fillStyle = '#1f9a8a'; c.fillRect(0, g - 52, W, 14); c.fillStyle = '#f4b13a'; c.fillRect(0, g - 36, W, 8); c.fillStyle = '#1f9a8a'; c.beginPath(); c.arc(W * 0.5, g - 72, 14, 0.5, PI * 1.6); c.fill(); }; if (day) { band(); inn(); c.fillStyle = rgba('#48606c', 0.35); c.fillRect(10, g - 20, W - 20, 230); } else night(() => { band(); inn(); }); }
      else { c.fillStyle = deep(wall, 0.12); c.fillRect(0, g, W, 270); c.strokeStyle = rgba(black, 0.2); c.lineWidth = 2; c.beginPath(); for (let y = 0; y < 270; y += 30) { c.moveTo(0, g + y); c.lineTo(W, g + y); for (let x = (y / 30 % 2) * 34; x < W; x += 68) { c.moveTo(x, g + y); c.lineTo(x, g + y + 30); } } c.stroke(); }
      if (!day) { c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = fade(c, 0, 0, 0, H, '#26304e', '#3a4568', '#59617e'); c.fillRect(0, 0, W, H); c.restore(); for (const f of lit) f(); }
    }); });
  const nightFronts = FRONTS.map((_, i) => front(i, false)), dayFronts = FRONTS.map((_, i) => front(i, true));
  SOON.push(...nightFronts); LATER.push(...dayFronts);
  // The blade signs: a small picture each, no words. The one that falls belongs to the umbrella maker.
  const icon = (k, a, b1) => lazy(() => texture(100, 300, (c, w, h) => { c.fillStyle = fade(c, 0, 0, 0, h, light(a, 0.2), a, deep(a, 0.12)); c.fillRect(0, 0, w, h); c.strokeStyle = b1; c.lineWidth = 5; c.strokeRect(7, 7, w - 14, h - 14); c.fillStyle = b1; c.lineWidth = 7; c.lineCap = 'round'; const m = w / 2;
    const draw1 = { brolly: y => { c.beginPath(); c.moveTo(m - 34, y); c.quadraticCurveTo(m - 28, y - 38, m, y - 40); c.quadraticCurveTo(m + 28, y - 38, m + 34, y); for (let i = 0; i < 4; i++) c.quadraticCurveTo(m + 34 - 17 * i - 8.5, y - 11, m + 34 - 17 * (i + 1), y); c.fill(); c.beginPath(); c.moveTo(m, y - 46); c.lineTo(m, y + 34); c.quadraticCurveTo(m, y + 46, m - 9, y + 46); c.quadraticCurveTo(m - 18, y + 46, m - 18, y + 36); c.stroke(); }, cup: y => { c.beginPath(); c.moveTo(m - 26, y - 14); c.lineTo(m + 20, y - 14); c.quadraticCurveTo(m + 16, y + 26, m - 3, y + 26); c.quadraticCurveTo(m - 22, y + 26, m - 26, y - 14); c.fill(); c.beginPath(); c.arc(m + 22, y, 9, -1.4, 1.8); c.stroke(); for (const s of [-12, 4]) { c.beginPath(); c.moveTo(m + s, y - 24); c.quadraticCurveTo(m + s + 8, y - 32, m + s, y - 42); c.stroke(); } }, fish: y => { c.beginPath(); c.ellipse(m - 4, y, 27, 14, 0, 0, tau); c.moveTo(m + 18, y); c.lineTo(m + 36, y - 14); c.lineTo(m + 36, y + 14); c.fill(); }, moon: y => { c.beginPath(); c.arc(m, y, 24, 0.7, 5.2); c.arc(m + 14, y - 4, 20, 4.6, 1.3, true); c.fill(); }, leaf: y => { c.beginPath(); c.moveTo(m, y - 32); c.quadraticCurveTo(m + 32, y, m, y + 30); c.quadraticCurveTo(m - 32, y, m, y - 32); c.fill(); } }; draw1[k](68); draw1[k](h / 2 + 6); draw1[k](h - 56); }));
  const SIGNS = [[-1, 300, 560, 'cup', '#f3a13c', '#fff4d8'], [-1, 1400, 700, 'moon', '#3a5fc0', '#ffe9a8'], [-1, 1760, 520, 'leaf', '#2f9a64', '#eafff0'], [-1, 2250, 800, 'fish', '#c8404a', '#fff0e8'], [1, 380, 640, 'fish', '#2a88a8', '#eaffff'], [1, 1420, 560, 'leaf', '#c04a82', '#ffeaf4'], [1, 1700, 760, 'cup', '#d8562e', '#fff0d8'], [1, 2320, 600, 'moon', '#6a4ac0', '#f0e8ff']].map(([sd, z, y, k, a, b1]) => ({ sd, z, y, pic: icon(k, a, b1), col: a }));
  const brollySign = icon('brolly', '#f4f0e2', '#c8372e'); SOON.push(brollySign, ...SIGNS.map(s => s.pic));
  const signBox = lazy(() => box(84, 270, 26, mats.metal('#4a4f58', { metal: 0.4 })));
  // A sign board at a place and turn: its box, and its picture on both faces.
  function signItem(c, P, at, R, pic, B, on = 1) { return { d: away(P, at), draw: () => { paint(faces(c, P, signBox(), { at, R }, B)); const g = f => pin(c, P, [[-39, -131], [39, -131], [39, 131], [-39, 131]].map(([x, y]) => at3(at, R, 1, [f * -x * -1 * 1, y, f * 13.6])).map((q, i, l) => f < 0 ? q : [l[1], l[0], l[3], l[2]][i]), pic, { nu: 2, nv: 3 }); const eye = sub(P.pos, at), fz = dot(app(R, [0, 0, 1]), eye); g(fz > 0 ? 1 : -1); if (on < 1) { const w = [[-39, -131], [39, -131], [39, 131], [-39, 131]].map(([x, y]) => P.proj(at3(at, R, 1, [x, y, (fz > 0 ? 1 : -1) * 13.8]))); if (w.every(Boolean)) poly(c, w, rgba('#0a1020', 0.72 * (1 - on))); } } }; }
  // The vending machine, its little awning, and the odds and ends along the walls.
  const machPic = day => lazy(() => texture(200, 360, (c, w, h) => { c.fillStyle = day ? '#e8edf2' : '#f4fbff'; c.fillRect(0, 0, w, h); c.fillStyle = '#2f7fd0'; c.fillRect(0, 0, w, 40); c.fillStyle = '#ffd24a'; c.fillRect(0, 40, w, 7); c.fillStyle = day ? '#cfd8de' : '#ffffff'; c.fillRect(14, 58, w - 28, 176); for (let r = 0; r < 3; r++) for (let q = 0; q < 7; q++) { const x = 20 + q * 23.5, y = 64 + r * 58; c.fillStyle = ['#d8443a', '#f4b43a', '#3fa06a', '#3a76c8', '#7a4a34', '#f2f2ea', '#e07ab0'][(q * 3 + r * 2) % 7]; c.beginPath(); c.roundRect(x, y + 6, 17, 34, 4); c.fill(); c.fillStyle = rgba(white, 0.6); c.fillRect(x + 3, y + 9, 3, 28); c.fillStyle = r === 2 ? '#e2483c' : '#3a8fe0'; c.fillRect(x + 2, y + 44, 13, 6); } c.fillStyle = '#c4cdd4'; c.fillRect(14, 244, w - 28, 44); c.fillStyle = '#3a444e'; c.fillRect(150, 250, 26, 30); c.fillStyle = '#20262c'; c.beginPath(); c.roundRect(30, 300, w - 60, 40, 6); c.fill(); }));
  const machNight = machPic(false), machDay = machPic(true); SOON.push(machNight); LATER.push(machDay);
  const machM = lazy(() => join(stand(76, 186, 104, mats.paint('#d9e0e6'), [MACH.x, 0, MACH.z]), stand(80, 8, 108, mats.matte('#39414a'), [MACH.x, 0, MACH.z])));
  const awnM = lazy(() => { const st = i => mats.cloth(i % 2 ? '#e9e4d6' : '#2f6f8f', { two: true }); return join(...list(8, i => { const z0 = 880 + i * 30, z1 = z0 + 30, V = [[428, 330, z0], [428, 330, z1], [334, 296, z1], [334, 296, z0], [334, 282, z1], [334, 282, z0]], n = norm([-34, 94, 0]); return { V, F: [{ v: [0, 1, 2, 3], n, m: st(i) }, { v: [3, 2, 4, 5], n: [-1, 0, 0], m: st(i) }] }; }), rod([336, 294, 880], [428, 294, 880], 1.6, mats.metal('#8a9298')), rod([336, 294, 1120], [428, 294, 1120], 1.6, mats.metal('#8a9298'))); });
  const propsM = lazy(() => { const wood = mats.matte('#7a5a3c'), pot = mats.matte('#a8583a'), leaf = mats.matte('#4f8a4a'), grey = mats.plastic('#6f7a84'), crate = mats.plastic('#d8a63a'); const plant = (x, z) => join(move(lathe0([[0, 0], [15, 0], [20, 32], [17, 32], [0, 28]], less(10, 6), pot), { at: [x, 0, z] }), ...list(LITE ? 5 : 9, i => move(ball0(13, leaf, 6, 4), { at: [x + 15 * cos(i * 2.4), 44 + 9 * (i % 3), z + 15 * sin(i * 2.4)], scale: [1, 1.3, 1] })));
    return [join(stand(62, 44, 46, crate, [-392, 0, 560]), stand(58, 40, 44, mats.plastic('#4a86b8'), [-390, 44, 562])), plant(-396, 1262), plant(-398, 1320), plant(396, 1350), plant(396, 780), join(stand(52, 82, 60, grey, [398, 0, 1420]), stand(56, 8, 64, mats.plastic('#48525a'), [398, 82, 1420])), stand(70, 110, 30, wood, [-388, 0, 1700]),
      join(rod([-416, 0, 60], [-416, 900, 60], 9, grey, 6), box(60, 20, 26, grey, [-390, 760, 60])), join(rod([414, 0, 1960], [414, 980, 1960], 9, grey, 6), box(60, 20, 26, grey, [388, 800, 1960]))]; });
  SOON.push(signBox, machM, awnM, propsM);
  // The cat: it lives on top of the machine, under the awning, and has seen everything and nothing.
  const catM = lazy(() => { const fur = mats.cloth('#d98a45'), pale = mats.cloth('#f6e8d2'), dk = mats.paint('#2a1c16'); const body = lathe0([[0, 0], [13, 1], [15, 9], [11, 22], [7, 31], [0, 34]], less(12, 7), fur); return { body: join(move(body, { scale: [0.9, 1, 1.12] }), move(ball0(7.4, pale, 7, 5), { at: [0, 17, -8.4], scale: [0.8, 1.5, 0.6] }), ...sides.map(s => move(ball0(4, pale, 6, 4), { at: [s * 5, 2.6, -12], scale: [0.9, 0.7, 1.5] }))), head: join(move(ball0(10, fur, less(12, 8), less(9, 6)), { scale: [1.08, 0.92, 0.95] }), ...sides.map(s => move(lathe0([[0, 9], [4.6, 0], [0, 0]], 4, fur), { at: [s * 6, 6.4, 0], turn: [0, 0, -s * 0.28] })), move(ball0(4, pale, 6, 4), { at: [0, -2.6, -8], scale: [1.3, 0.8, 0.8] }), over(move(ball0(1.2, mats.matte('#c8605a'), 5, 3), { at: [0, -0.6, -11.4] }), 3)), eye: join(...sides.map(s => move(ball0(1.7, dk, 6, 4), { at: [s * 4.1, 1.8, -8.6], scale: [0.7, 1.2, 0.6] }))), shut: join(...sides.map(s => tube0([[s * 6, 2, -8.2], [s * 4.1, 1, -9.4], [s * 2.2, 2, -9.2]], 0.5, 3, dk))), maw: move(ball0(2.6, mats.matte('#7a2c34'), 6, 4), { at: [0, -5, -9.6], scale: [1, 1.3, 0.6] }), tail: s => tube0([[9, 4, 8], [17, 1, 4], [20, -10, 0], [20 + 5 * s, -24, -2], [22 + 12 * s, -34, -2]], [3.4, 3.4, 3.1, 2.8, 1.8], less(6, 5), fur) }; });
  function cat(c, P, at, yaw, T, B, yawn = 0, nap = 0) { const M = catM(), R = turn(0, yaw, 0), o = { at, R }, blink = nap > 0.5 || yawn > 0.3 || frac(T * 0.21) > 0.96, H = turn(yawn * 0.5 - 0.35 * nap + 0.05 * sin(T * 0.7), yaw + 0.35 * sin(T * 0.4) * (1 - yawn) * (1 - nap), 0.12 * sin(T * 0.33)), hp = at3(at, R, 1, [0, 39 - 4 * nap, -5]), hq = { at: hp, R: H }; return [{ d: away(P, at), draw: () => paint([...faces(c, P, M.body, o, B), ...faces(c, P, M.tail(sin(T * 1.2)), o, B), ...faces(c, P, M.head, hq, B), ...faces(c, P, blink ? M.shut : M.eye, hq, B), ...(yawn > 0.05 ? faces(c, P, M.maw, { at: at3(hp, H, 1, [0, 0, -0.6 * yawn]), R: H, scale: 0.5 + 0.7 * yawn }, B) : [])]) }]; }
  SOON.push(catM);
  // The one with the yellow umbrella.
  const faceBits = lazy(() => { const dk = mats.paint('#241812'); return join(...sides.map(s => join(move(ball0(1.35, dk, 6, 5), { at: [s * 4, 12.4, -10.1], scale: [0.85, 1.25, 0.6] }), tube0([[s * 6, 15.6, -9.6], [s * 4, 16.3, -10.4], [s * 2.2, 15.8, -10.8]], 0.42, 3, mats.matte('#3a241a')))), tube0([[-2.6, 5.4, -10.6], [0, 4.7, -11.1], [2.6, 5.4, -10.6]], 0.42, 3, mats.matte('#a4554c'))); });
  const walker = lazy(() => figure('person', { look: { jacket: '#2f5d7c', lapel: '#274e69', shirt: '#f0ede4', tie: '#f0ede4', trousers: '#39404e', shoe: '#7a4a2c', skin: '#ecba96', hair: '#33211a' }, drop: ['badge', 'cap', 'face'], tall: 0.92, build: 0.88, add: { head: join(faceBits(), move(ball0(11.9, mats.plastic('#33211a', { spec: 0.35 }), less(14, 9), less(10, 7)), { at: [0, 17, 3.3], scale: [1.07, 1, 1.05] })) } }));
  const OTHERS = lazy(() => [['#5a5f6c', '#2c2f3a'], ['#7a4a5a', '#34303c'], ['#4c6a58', '#2a3038']].map(([a, b1], i) => figure('person', { look: { jacket: a, trousers: b1, shirt: '#e6e6e0', tie: '#555' }, drop: ['badge', 'cap', 'face'], tall: 0.9 + 0.08 * i, build: 0.95 })));
  const brolly = lazy(() => { const dome = col => { const m = mats.cloth(col, { two: true, wrap: 0.7, emit: 0.1 }), n = 8, r = 64, V = [[0, 24, 0]], F = [], N = LITE ? 2 : 3; for (let j = 1; j <= N; j++) for (let i = 0; i < n * 2; i++) { const a = i / (2 * n) * tau, u = j / N, rib = i % 2 ? 0.95 : 1, rr = r * u * rib; V.push([rr * cos(a), 24 - 27 * u ** 1.9 + (i % 2 && j === N ? 3.4 : 0), rr * sin(a)]); } const id = (j, i) => j ? 1 + (j - 1) * 2 * n + (i % (2 * n)) : 0; for (let j = 0; j < N; j++) for (let i = 0; i < 2 * n; i++) { const v = j ? [id(j, i), id(j, i + 1), id(j + 1, i + 1), id(j + 1, i)] : [0, id(1, i + 1), id(1, i)], nn = norm(cross(sub(V[v[2]], V[v[0]]), sub(V[v[1]], V[v[0]]))); F.push({ v: nn[1] > 0 ? v : [...v].reverse(), n: nn[1] > 0 ? nn : mul3(nn, -1), m }); } return { V, F }; }, stick = join(rod([0, -86, 0], [0, 32, 0], 1.1, mats.metal('#c8ccd0'), 5), tube0([[0, -84, 0], [0, -96, 0], [2, -101, 0], [7, -102, 0], [10, -97, 0]], 1.9, less(6, 4), mats.matte('#6a4024')));
    return { yellow: join(dome('#ffc91f'), stick), a: join(dome('#4a5670'), stick), b: join(dome('#86505c'), stick), c: join(dome('#3f6a62'), stick), shut: join(move(lathe0([[0, 0], [5.6, 6], [6.6, 30], [3.4, 62], [1, 66], [0, 66]], 8, mats.cloth('#ffc91f')), { at: [0, -40, 0] }), rod([0, -60, 0], [0, 34, 0], 1.1, mats.metal('#c8ccd0'), 5), tube0([[0, 26, 0], [0, 36, 0], [2, 41, 0], [7, 42, 0], [10, 37, 0]], 1.9, less(6, 4), mats.matte('#6a4024'))) }; });
  SOON.push(walker, () => walker().parts({}, {}, 0), () => walker().parts({}, {}, 1), OTHERS, brolly);
  // Somebody under an umbrella. q: { F, place, pose, lid: which umbrella, tilt: [x, z], shut }
  const HOLD = { armL: [0.5, 0, 0.1], foreL: [1.95, 0, -0.25], handL: [0, 0, 0] };
  function under(c, P, q, T, L, B) {
    const J = q.F.solve(q.place, q.pose), out = [{ d: away(P, [q.place.x, 95, q.place.z]), draw: () => q.F.draw(c, P, q.place, q.pose, T, { L, lean: seen }) }];
    if (q.lid && J.handL) { const h = J.handL.a, s = q.place.scale || 1, tl = q.tilt || [0, 0], R = mul(turn(0, q.place.yaw || 0, 0), turn(tl[0], 0, tl[1])), at = q.shut ? add(h, [0, -30, 0]) : add(h, app(R, [0, 78 * s, 0])), M = brolly()[q.lid], md = add(at, [0, 10, 0]); out.push({ d: away(P, md) - (q.shut ? 10 : 25), draw: () => paint(faces(c, P, M, { at, R, scale: s }, B)) }); }
    return out;
  }

  // The bus at the far crossing.
  const busM = lazy(() => { const w = mats.paint('#e8e4d4'), g = mats.paint('#2f8a72'), gl = mats.glow('#ffe6ac'), dk = mats.matte('#20262c'); return join(stand(1000, 60, 240, g, [0, 40, 0]), stand(1000, 190, 240, w, [0, 100, 0]), ...list(8, i => over(stand(100, 84, 3, gl, [-420 + i * 118, 150, -121]), 5)), ...[-330, 330].map(x => move(lathe0([[0, -20], [46, -20], [46, 20], [0, 20]], 10, dk), { at: [x, 46, -108], turn: [PI / 2, 0, 0] }))); }); SOON.push(busM);

  // A picture on an upright wall, laid in cells that need no clipping: each cell is one stretched copy, and the cells get
  // narrower towards the camera so that none is bent by more than a hair. Several times cheaper than pin() for big walls.
  function plaster(c, P, wc, pic, part, slip = 2) {
    const [A, B1, C, D] = wc, za = P.view(A)[2], zb = P.view(B1)[2], zt = P.view(D)[2], zu = P.view(C)[2]; if (min(za, zb, zt, zu) <= P.near) { pin(c, P, wc, pic, { nu: 6, nv: 6, part }); return; }
    // slip: how far, in stage units, a corner of a cell may lie from its true place. Rows and columns share the work.
    const s4 = wc.map(p => P.proj(p)), off = hypot(s4[1][0] - s4[0][0] - s4[2][0] + s4[3][0], s4[1][1] - s4[0][1] - s4[2][1] + s4[3][1]) / 4, cells = max(1, off * max(za, zb) / min(za, zb) / slip), rz = abs(Math.log(zb / za)), n1 = clamp(ceil(max(rz / 0.14, sqrt(cells * 0.6))), 1, 22), m1 = clamp(ceil(max(abs(Math.log(zt / za)) / 0.14, cells / n1)), 1, 14);
    const cuts = (z0, z1, n) => list(n + 1, i => abs(z1 - z0) < 1 ? i / n : (z0 * (z1 / z0) ** (i / n) - z0) / (z1 - z0)), U = cuts(za, zb, n1), V = cuts(za, zt, m1), [sx, sy, sw, sh] = part, at = (u, v) => P.proj([0, 1, 2].map(k => lerp(lerp(A[k], B1[k], u), lerp(D[k], C[k], u), v))), G = V.map(v => U.map(u => at(u, v)));
    const M = c.getTransform(), px = 0.7 / abs(M.a);
    for (let j = 0; j < V.length - 1; j++) for (let i = 0; i < U.length - 1; i++) { const a = G[j][i], b1 = G[j][i + 1], d = G[j + 1][i + 1], e = G[j + 1][i]; if (!a || !b1 || !d || !e) continue; if (max(a[0], b1[0], d[0], e[0]) < seen.x0 || min(a[0], b1[0], d[0], e[0]) > seen.x1 || max(a[1], b1[1], d[1], e[1]) < seen.y0 || min(a[1], b1[1], d[1], e[1]) > seen.y1) continue;
      const cx = (a[0] + b1[0] + d[0] + e[0]) / 4, cy = (a[1] + b1[1] + d[1] + e[1]) / 4, ux = (b1[0] + d[0] - a[0] - e[0]) / 2, uy = (b1[1] + d[1] - a[1] - e[1]) / 2, vx = (a[0] + b1[0] - d[0] - e[0]) / 2, vy = (a[1] + b1[1] - d[1] - e[1]) / 2, x = sx + U[i] * sw, w = (U[i + 1] - U[i]) * sw, y = sy + (1 - V[j + 1]) * sh, h = (V[j + 1] - V[j]) * sh, ex = 1 + 2 * px / max(1, hypot(ux, uy)), ey = 1 + 2 * px / max(1, hypot(vx, vy));
      c.setTransform(M); c.transform(ux * ex, uy * ex, vx * ey, vy * ey, cx, cy); c.drawImage(pic, x, y, w, h, -0.5, -0.5, 1, 1); }
    c.setTransform(M);
  }

  // ---- The whole lane at a moment. k: { day, bus (its x), sign: { at, R } or null, extra(items), dim } ----
  const LN = lazy(() => lamps({ sun: { dir: [-0.2, 0.9, -0.3], col: '#8ea6d8', power: 0.34 }, sky: '#4a5c8a', ground: '#3a3440', amb: 0.36, rim: '#a8ccff', points: [{ at: [300, 120, 1000], col: '#d8f2ff', power: 1.5, reach: 330 }, { at: [-360, 150, 900], col: '#fff4e0', power: 1.4, reach: 620 }, { at: [250, 200, 1500], col: '#ffb060', power: 0.8, reach: 500 }, { at: [-300, 200, 350], col: '#ffb866', power: 0.7, reach: 450 }] }));
  const LD = lazy(() => lamps({ sun: { dir: [-0.42, 0.72, -0.5], col: '#fff0d0', power: 1.05 }, sky: '#bfe0ff', ground: '#c8b8a0', amb: 0.62, rim: '#ffffff' }));
  const GLOWS = [ // what shines on the wet ground: [x, y, z, half width, colour, strength]
    [-425, 150, 920, 260, '#e8fbff', 0.9], [385, 110, 1000, 60, '#cfeeff', 0.95], [-425, 140, 400, 150, '#ffb055', 0.6], [425, 140, 1560, 160, '#ffae58', 0.6], [425, 140, -100, 200, '#ffb866', 0.5], [-425, 140, 1900, 160, '#ffb055', 0.5], ...SIGNS.map(s => [s.sd * 340, s.y, s.z, 40, s.col, 0.55])];
  const wallAt = (c, P, i, pic, flip, a) => { const [sd, z0, z1, H] = FRONTS[i], x = sd * HW, near = P.pos[2] + 40; if (z1 < near) return; const za = max(z0, near), part = za > z0 ? (za - z0) / (z1 - z0) : 0, y = flip ? -1 : 1, w = pic.width, h = pic.height; // the picture's left is z0 on the left wall, z1 on the right
    const p = sd < 0 ? [[x, 0, za], [x, 0, z1], [x, H * y, z1], [x, H * y, za]] : [[x, 0, z1], [x, 0, za], [x, H * y, za], [x, H * y, z1]]; if (a < 1) { c.save(); c.globalAlpha *= a; } const pt = sd < 0 ? [w * part, 0, w * (1 - part), h] : [0, 0, w * (1 - part), h]; plaster(c, P, p, pic, pt, flip ? 5 : LITE ? 1.7 : 1.2); if (a < 1) c.restore(); };
  const WETS = [[-60, 760, 120], [150, 1330, 150], [-190, 1700, 170], [90, 330, 90], [-210, 420, 110], [-240, 40, 130], [215, 700, 60], [-250, 1090, 90], [60, 2150, 190]]; // x, z, size
  function lane(b, P, T, X, Y, k) {
    const day = k.day, L = day ? LD() : LN(), B = beams(L, P.pos), hz = P.horizon ? P.proj([P.pos[0] + 1e6 * sin(P.yaw), 0, P.pos[2] + 1e6 * cos(P.yaw)]) : null, hy = hz ? hz[1] : 0;
    b.fillStyle = day ? fade(b, 0, hy - 1400, 0, hy, '#3f93d8', '#8cc6ee', '#e8f4f4') : fade(b, 0, hy - 1400, 0, hy, '#0b1326', '#1a2745', '#3a4668'); b.fillRect(-X - 9, -Y - 9, 2 * X + 18, 2 * Y + 18);
    if (day) { for (let i = 0; i < 5; i++) { const q = farPoint ? P.proj([P.pos[0] + (noise(i + 3) - 0.35) * 9000, 3600 + 1600 * noise(i + 8), P.pos[2] + 9000]) : null; if (q) for (let j = 0; j < 4; j++) billow(b, dayPuffs()[j % 3], q[0] + (j - 1.5) * 90, q[1] + 20 * (j % 2), 90 + 40 * noise(i + j), 0.9); } }
    // far roofs, past the crossing
    for (let i = 0; i < 9; i++) { const x = -1500 + i * 380, h = 700 + 1300 * noise(i * 3 + 1), z = 4300 + 500 * noise(i), s = [[x, 0, z], [x + 340, 0, z], [x + 340, h, z], [x, h, z]].map(p => P.proj(p)); if (s.some(q => !q)) continue; poly(b, s, day ? fade(b, 0, s[2][1], 0, s[0][1], '#a9c3d8', '#c4d6e2', '#dfe8ea') : fade(b, 0, s[2][1], 0, s[0][1], '#1d2944', '#28365a', '#3c4a70')); if (!day) { b.fillStyle = rgba('#ffd08a', 0.7); const u = P.f / z; for (let j = 0; j < 14; j++) { const n = noise(i * 9 + j); if (n > 0.55) b.fillRect(lerp(s[0][0], s[1][0], 0.12 + 0.2 * (j % 4)), lerp(s[2][1], s[0][1], 0.1 + 0.2 * floor(j / 4)), 40 * u, 46 * u); } } }
    for (let i = 0; i < 12; i++) { const x = -2700 + i * 440, h = 420 + 420 * noise(i * 5 + 2), z = 3900, s = [[x, 0, z], [x + 436, 0, z], [x + 436, h, z], [x, h, z]].map(p => P.proj(p)); if (s.some(q => !q)) continue; const wc = [[x, 0, z], [x + 436, 0, z], [x + 436, h * 1.5, z], [x, h * 1.5, z]]; b.save(); b.beginPath(); s.forEach((q, j) => b[j ? 'lineTo' : 'moveTo'](q[0], q[1])); b.clip(); pin(b, P, wc, (day ? dayFronts : nightFronts)[(i * 5) % 12](), { nu: 1, nv: 1 }); b.restore(); }
    // the ground: asphalt, and in it what stands over it, upside down
    const G = (x0, x1, z0, z1, f) => flat(b, P, [[x0, 0, z0], [x1, 0, z0], [x1, 0, z1], [x0, 0, z1]], f), zn = P.pos[2] - 200; G(-6000, 6000, zn, 5200, day ? fade(b, 0, hy, 0, Y, '#c2c0b8', '#a5a6a6', '#8b8f96') : fade(b, 0, hy, 0, hy + 260, '#333e5a', '#232a3a', '#191d28'));
    if (day) { const g1 = new Path2D(); for (let i = 0; i < some(700, 0.6); i++) { const u = noise(i * 1.9), z = P.pos[2] + 70 + 2400 * u * u, x = (noise(i * 2.7 + 3) * 2 - 1) * HW, p = P.proj([x, 0, z]); if (!p) continue; const w = 5 * P.f / p[2]; g1.moveTo(p[0] - w, p[1]); g1.lineTo(p[0] + w, p[1]); } b.strokeStyle = rgba('#5a5e66', 0.22); b.lineWidth = 1.5; b.stroke(g1); b.strokeStyle = rgba('#5b5f66', 0.4); for (let z = ceil(zn / 420) * 420; z < 3300; z += 420) { const A = P.proj([-342, 0, z]), C = P.proj([342, 0, z]); if (A && C) line(b, [A, C], b.strokeStyle, max(0.6, 2.4 * P.f / A[2])); } }
    if (!day) {
      // repairs in the asphalt and a manhole, then the lights on it, then the puddles: the same ones that are left in the morning
      for (const [x, z, w, l] of [[-150, 620, 230, 520], [160, 1500, 200, 420], [-60, -60, 300, 300]]) flat(b, P, [[x - w / 2, 0, z - l / 2], [x + w / 2, 0, z - l / 2], [x + w / 2, 0, z + l / 2], [x - w / 2, 0, z + l / 2]], rgba('#0d1018', 0.5));
      const lid = k1 => list(18, i => P.proj([106 + 34 * k1 * cos(i / 18 * tau), 0, 1120 + 34 * k1 * sin(i / 18 * tau)])), l1 = lid(1), l2 = lid(0.72); if (l1.every(Boolean)) { poly(b, l1, '#2b3140'); line(b, [...l1, l1[0]], rgba('#0a0d14', 0.8), 2); line(b, [...l2, l2[0]], rgba('#0a0d14', 0.6), 1.5); }
      wetRoad(b, P, T, { x: [-HW, HW], lights: [...GLOWS, ...(k.crowd || []).concat(k.lit || []).map(o => [o.place.x, 190, o.place.z, 34, o.lid === 'yellow' ? '#ffc93a' : '#7f93b8', o.lid === 'yellow' ? 0.8 : 0.3])] });
      puddles(b, P, T, WETS, s => { b.fillStyle = fade(b, 0, s.y0, 0, s.y1, '#26324f', '#131b2f'); b.fillRect(s.x0 - 2, s.y0 - 2, s.x1 - s.x0 + 4, s.y1 - s.y0 + 4); const was = seen; seen = s; for (const o of [...FRONTS.keys()].sort((p, q) => FRONTS[q][1] - FRONTS[p][1])) wallAt(b, P, o, nightFronts[o](), true, 0.72); seen = was; lay(b, () => { for (const [x, y, z, w, col, a] of GLOWS) spot(b, P, [x * 0.9, -y, z], w * 1.3, col, a * 0.5); }); });
      // dark where somebody stands
      for (const o of (k.crowd || []).concat(k.lit || [])) { const p = P.proj([o.place.x, 0, o.place.z]); if (p) { const u = P.f / p[2]; b.save(); b.translate(p[0], p[1] + 5 * u); b.scale(44 * u, 15 * u); glow(b, 0, 0, 1, '#05070d', 0.85); b.restore(); } }
    } else { flat(b, P, [[-HW, 0, zn], [-120, 0, zn], [-250, 0, 3400], [-HW, 0, 3400]], rgba('#5a6a86', 0.4)); for (const [x, z, r] of [[-60, 760, 120], [150, 1330, 150], [-190, 1700, 170], [90, 330, 90], [-210, 420, 110]]) { const pts = list(22, i => P.proj([x + r * 1.5 * cos(i / 22 * tau) * (0.88 + 0.12 * sin(i / 22 * tau * 3)), 0, z + r * 0.8 * sin(i / 22 * tau) * (0.9 + 0.1 * cos(i / 22 * tau * 2))])); if (pts.every(Boolean)) { poly(b, pts, fade(b, 0, pts[16][1], 0, pts[5][1], '#cfe8f8', '#8cc4ea', '#4f98d4')); line(b, [...pts, pts[0]], rgba(white, 0.5), 1.4); } } }
    for (const s of sides) flat(b, P, [[s * 352, 0, zn], [s * 342, 0, zn], [s * 342, 0, 3300], [s * 352, 0, 3300]], rgba(day ? '#f4f4ee' : '#93a4c4', day ? 0.8 : 0.4));
    if (day) for (const s of [-1]) flat(b, P, [[s * HW, 0, zn], [s * 60, 0, zn], [s * 200, 0, 3300], [s * HW, 0, 3300]], rgba('#33456a', 0.16));
    const items = []; FRONTS.forEach((f, i) => { items.push({ d: 1e5 - i, draw: () => {} }); });
    if (k.bus != null) items.push({ d: 3400, draw: () => { paint(faces(b, P, busM(), { at: [k.bus, 0, 3350] }, B)); lay(b, () => spot(b, P, [k.bus - 520, 90, 3300], 260, '#fff2c8', 0.8)); } });
    for (const o of k.crowd || []) items.push(...under(b, P, o, T, L, B));
    // walls from far to near, then what stands before them
    if (k.bus != null) { items.filter(i => i.d === 3400).forEach(i => { i.draw(); i.draw = () => {}; }); }
    for (const o of [...FRONTS.keys()].sort((p, q) => FRONTS[q][1] - FRONTS[p][1])) wallAt(b, P, o, (day ? dayFronts : nightFronts)[o](), false, 1);
    for (const s of SIGNS) if (s.z > P.pos[2] + 60) { items.push(signItem(b, P, [s.sd * 362, s.y, s.z], turn(0, 0, 0), s.pic(), B, day ? 0.9 : 1)); if (!day) items.push({ d: away(P, [s.sd * 362, s.y, s.z]) - 5, draw: () => lay(b, () => spot(b, P, [s.sd * 350, s.y, s.z], 230, s.col, 0.42)) }); }
    items.push({ d: away(P, [MACH.x, 90, MACH.z]), draw: () => { paint(faces(b, P, machM(), {}, B)); const x = MACH.x - 38.6, wc = [[x, 14, MACH.z + 50], [x, 14, MACH.z - 50], [x, 182, MACH.z - 50], [x, 182, MACH.z + 50]]; pin(b, P, wc, (day ? machDay : machNight)(), { nu: 4, nv: 3 }); if (!day) lay(b, () => { spot(b, P, [340, 110, 1000], 260, '#cfeeff', 0.5); }); } });
    items.push({ d: away(P, [380, 300, 1000]) - 60, draw: () => paint(faces(b, P, awnM(), {}, B)) });
    items.push(...cat(b, P, [388, 186, 1016], -0.9, T, B, k.yawn || 0, k.nap || 0));
    propsM().forEach((M, i) => { const at = M.V[0]; if (at[2] > P.pos[2] + 70) items.push({ d: away(P, [at[0], 40, at[2]]), draw: () => paint(faces(b, P, M, {}, B)) }); });
    if (k.bracket !== false) items.push({ d: away(P, [340, 770, 1000]), draw: () => { const M = bracketM(); paint(faces(b, P, M, {}, B)); } });
    if (k.sign) items.push(signItem(b, P, k.sign.at, k.sign.R, brollySign(), B, day ? 0.9 : k.sign.on ?? 1)); if (k.extra) k.extra(items, B, L);
    // wires over the lane
    items.push({ d: 1200, draw: () => { b.strokeStyle = rgba(day ? '#3a4048' : '#0a0f1c', 0.9); for (const [z, y0, y1, z2] of [[1350, 760, 820, 1500], [1900, 800, 780, 1960], [700, 880, 720, 620]]) { if (z < P.pos[2] + 80 || z2 < P.pos[2] + 80) continue; const pts = list(9, i => { const u = i / 8; return P.proj([lerp(-HW, HW, u), lerp(y0, y1, u) - 90 * sin(PI * u), lerp(z, z2, u)]); }); if (pts.every(Boolean)) { b.lineWidth = max(1, 3 * P.f / pts[4][2]); line(b, pts, b.strokeStyle, b.lineWidth); } } } });
    paint(items);
    if (!day) lay(b, () => { spot(b, P, [-380, 170, 920], 620, '#e6f8ff', 0.3); spot(b, P, [-400, 150, 400], 420, '#ffb866', 0.2); spot(b, P, [400, 150, 1550], 420, '#ffb866', 0.24); spot(b, P, [0, 300, 3400], 1500, '#7088b8', 0.22); });
    return { B, L };
  }
  const bracketM = lazy(() => { const g = mats.metal('#59616a', { metal: 0.4 }); return join(rod([430, 792, 1000], [205, 792, 1000], 4, g, 5), rod([430, 850, 1000], [260, 792, 1000], 2.6, g, 4), rod([430, 492, 1000], [205, 492, 1000], 3.4, g, 5)); }); SOON.push(bracketM);
  // Splashes on the ground: rings and small crowns.
  function splashes(c, P, T, n, x0, x1, z0, z1, col = '#cfe4ff', dry) {
    const R1 = new Path2D(), S1 = new Path2D(); for (let i = 0; i < some(n, 0.7); i++) { const per = 0.5 + 0.4 * noise(i + 1), q = T / per + noise(i + 2), k = floor(q), u = q - k, r = i * 3.3 + k * 1.7, x = lerp(x0, x1, noise(r)), z = lerp(z0, z1, noise(r + 5)); if (dry && dry(x, 0, z)) continue; const p = P.proj([x, 0, z]); if (!p) continue; const s = P.f / p[2]; if (s < 0.12) continue; const w = 13 * u * s; R1.moveTo(p[0] + w, p[1]); R1.ellipse(p[0], p[1], w, w * 0.3, 0, 0, tau); if (u < 0.5) for (const d of [-1, 0, 1]) { const h = (12 + 8 * noise(r + d)) * s * sin(PI * u * 2); S1.moveTo(p[0] + d * 5 * s * (0.4 + u), p[1] - h * 0.6); S1.lineTo(p[0] + d * 7 * s * (0.4 + u), p[1] - h); } }
    c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = col; c.lineWidth = 1.3; c.globalAlpha = 0.34; c.stroke(R1); c.lineWidth = 2; c.globalAlpha = 0.6; c.stroke(S1); c.restore();
  }
  // ==== The first rescue: the sign. Almost nothing happens. (t: seconds into this scene) ====
  const S0 = 54, HIT1 = 12.2, SNAP1 = 15.35, LAND1 = 15.86, DOWN1 = 21, GO1 = 22.2;
  const vend = { x: 286, z: 1000 };
  // The one with the yellow umbrella: walks up the lane, buys a hot can, walks on.
  const roadOf = t => t < 6 ? [route([[0, [60, 2700]], [6, [90, 1980]]])(t), 0] : t < 9.2 ? [route([[6, [150, 1420]], [8, [230, 1130]], [9.2, [vend.x, vend.z]]])(t), 0] : t < GO1 ? [[vend.x, vend.z], 1] : [route([[GO1, [vend.x, vend.z]], [GO1 + 1.2, [vend.x - 40, vend.z - 90]], [GO1 + 6, [vend.x - 60, vend.z - 720]]])(t), 0];
  const walkDist = (() => { let tab; return t => { if (!tab) { tab = [0]; for (let i = 1; i <= 600; i++) { const a = roadOf((i - 1) / 20)[0], b1 = roadOf(i / 20)[0], d = hypot(a[0] - b1[0], a[1] - b1[1]); tab.push(tab[i - 1] + (d > 60 ? 0 : d)); } } const k = clamp(t * 20, 0, 599), i = floor(k); return lerp(tab[i], tab[i + 1], k - i); }; })();
  function heroPose(t) {
    const w = t < 9.2 ? 1 - rise(t, 8.5, 9.3) : rise(t, GO1 + 0.2, GO1 + 1), p = { ...rig.stride(walkDist(t), { step: 46, lift: 7, arms: 0.3 }) }, stand1 = {}; for (const k in p) stand1[k] = k.startsWith('sole') ? [p[k][0] * w, p[k][1] * w, p[k][2] * w] : p[k].map(v => v * w);
    const press = rise(t, 13.9, 14.7) * (1 - rise(t, 15.5, 16.1)), bow = rise(t, 16.8, 17.9) * (1 - rise(t, 19.2, 20.4)), sip = rise(t, 20.6, 21.4) * (1 - rise(t, GO1 + 1, GO1 + 2.2)), look = rise(t, 9.6, 10.4) * (1 - rise(t, 13.5, 14.2));
    return { ...stand1, armL: [0.5 + 0.1 * bow, 0, 0.12], foreL: [1.95 - 0.2 * bow, 0, -0.25], armR: [(stand1.armR?.[0] || 0) + 1.35 * press + 1.15 * bow + 0.75 * sip, 0, -0.08 - 0.1 * sip], foreR: [0.25 + 0.25 * press + 0.2 * bow + 1.5 * sip, 0, 0.2 * sip], body: [0, -26 * bow, 0], chest: [-0.72 * bow - 0.06 * press, (stand1.chest?.[1] || 0), 0], head: [-0.2 * bow - 0.16 * sip, 0.12 * sin(t * 0.9) * look, 0], hips: [-0.32 * bow, stand1.hips?.[1] || 0, 0] };
  }
  const heroYaw = t => -PI / 2 * rise(t, 8.7, 9.7) * (1 - rise(t, GO1 - 0.2, GO1 + 1)) - 0.12 * (1 - rise(t, 8, 9));
  function heroAt(t) { const [q] = roadOf(t), since = t < 6 ? 0 : t < 11 ? 6 : 11, F = walker(); return { F, place: { x: q[0], y: 0, z: q[1], yaw: heroYaw(t) }, pose: rig.loose(F.solve, heroPose, t, { since, seed: 3, sway: 0.7, n: LITE ? 8 : 12, dt: LITE ? 0.09 : 0.06 }), lid: 'yellow', tilt: [0.1 + 0.12 * rise(t, 16.8, 17.9) * (1 - rise(t, 19.2, 20.4)) + 0.02 * sin(t * 1.7), 0.03 * sin(t * 1.3)] }; }
  const passer = (F, lid, x0, z0, x1, z1, v, t, k) => { const D = hypot(x1 - x0, z1 - z0), d = min(D, v * t), u = d / D, yaw = atan2(-(x1 - x0), -(z1 - z0)); return { F, place: { x: lerp(x0, x1, u), y: 0, z: lerp(z0, z1, u), yaw }, pose: { ...rig.stride(d + k * 30, { step: 48 + 4 * k, arms: 0.25 }), armL: HOLD.armL, foreL: HOLD.foreL }, lid, tilt: [0.12, 0.04 * sin(t * 2 + k)] }; };
  // The sign: hangs, is knocked, swings on what is left, drops, lies on the wing, slides out along its feathers and is set down.
  const wingDip = t => { const u = t - LAND1; return u < 0 ? 0 : 62 * (1 - Math.exp(-u * 7) * cos(u * 6.5)) * (1 - rise(t, 18.6, 20.6)) ; };
  const signWay = route([[LAND1, [205, 470, 1006]], [16.7, [168, 440, 1000]], [18, [70, 372, 990]], [19.4, [-26, 262, 972]], [20.4, [-58, 168, 950]], [DOWN1, [-62, 135, 940]]]);
  function signNow(t) {
    if (t < HIT1) return { at: [SIGN.x, SIGN.y, SIGN.z], R: turn(0.012 * sin(t * 1.4), 0, 0) };
    if (t < SNAP1) { const u = t - HIT1, sw = 0.34 * (1 - Math.exp(-u * 3)) + 0.2 * Math.exp(-u * 0.8) * sin(u * 5.2), a = [292, 785, 1000], R = turn(0.08 * sin(u * 4.1) * Math.exp(-u * 0.5), 0, -sw); return { at: add(a, app(R, [-57, -145, 0])), R, on: 1 - 0.55 * unit(sin(u * 3.1) * 2 - 0.9) * (u < 2 ? 1 : 0) }; }
    const q0 = signNow(SNAP1 - 0.01); if (t < LAND1) { const u = (t - SNAP1) / (LAND1 - SNAP1), e = u * u; return { at: [lerp(q0.at[0], 205, u), lerp(q0.at[1], 470, e), lerp(1000, 1006, u)], R: turn(0, 0.1 * u, lerp(-0.34, -0.12, u)) }; }
    const p = signWay(t), sink = wingDip(t) * (1 - rise(t, 18, 19.5)) * 0.9, lean = lerp(-0.12, 1.02, rise(t, LAND1, 17.2)) * (1 - rise(t, 18.9, 20.9)) ; return { at: [p[0], p[1] - sink, p[2]], R: turn(0.05 * sin(t * 2) * (1 - rise(t, 20, 21)), 0.1 + 0.34 * rise(t, 19, 21), -lean), on: 0.55 + 0.45 * rise(t, 20.8, 22.4) };
  }
  // The chip of the tower that starts it: white stone with a glint of gold, falling out of the rain.
  function chip1(c, P, t, B, items) { const u = t - HIT1; if (u < -1.2 || u > 3) return; const p = u < 0 ? [300 + 30 * u, 800 - 900 * u, 996] : [300 - 90 * u, 800 + 160 * u - 490 * u * u, 996 - 60 * u]; if (p[1] < 4) return; items.push({ d: away(P, p), draw: () => { spot(c, P, p, 90, '#bfeaff', 0.7); paint(chip(c, P, p, 17, t * 3, 0.4, B)); } }); }
  function sparks(c, P, at, u, n, r, col) { if (u < 0 || u > 1) return; const L = new Path2D(); for (let i = 0; i < n; i++) { const a = noise(i) * tau, up = noise(i + 9), v = r * (0.4 + noise(i + 5)), f = w => P.proj([at[0] + cos(a) * v * w, at[1] + (up * 1.3 - 0.2) * v * w - r * 1.7 * w * w, at[2] + sin(a) * v * w]), A = f(u), C = f(max(0, u - 0.05)); if (A && C) { L.moveTo(C[0], C[1]); L.lineTo(A[0], A[1]); } } lay(c, () => { c.lineCap = 'round'; c.strokeStyle = rgba(col, 1 - u); c.lineWidth = 3 * (1 - u) + 0.8; c.stroke(L); spot(c, P, at, r * 0.8, col, 0.7 * (1 - u) ** 3); }); }
  // Water thrown off a wing when something heavy lands on it: big drops, up and out.
  function thrown(c, P, at, u, n, r, lit, size, flat1 = 1) { if (u < 0 || u > 1.6) return; const L = [new Path2D(), new Path2D()]; for (let i = 0; i < some(n, 0.7); i++) { const a = noise(i * 1.1) * tau, e = noise(i * 2.3 + 1), v = r * (0.35 + 0.9 * noise(i + 5)), f = w => P.proj([at[0] + cos(a) * v * (0.32 + w) * 1.2, at[1] + (0.5 + 1.3 * e) * v * w * flat1 - r * 1.5 * w * w, at[2] + sin(a) * v * (0.32 + w)]), A = f(u), C = f(max(0, u - 0.045)); if (A && C) { L[i % 2].moveTo(C[0], C[1]); L[i % 2].lineTo(A[0], A[1]); } } const px = P.f / max(80, away(P, at)) * size, a = (1 - rise(u, 0.7, 1.6)) * rise(u, 0, 0.08); lay(c, () => { c.lineCap = 'round'; c.strokeStyle = lit; c.globalAlpha *= a; c.lineWidth = px * 1.5; c.stroke(L[0]); c.lineWidth = px * 0.9; c.stroke(L[1]); spot(c, P, at, r * 0.8, '#dff0ff', 0.28 * (1 - u) * (u < 1 ? 1 : 0) * rise(u, 0, 0.12)); }); }
  const W1 = t => { const o = rise(t, 14.95, 15.75), away1 = rise(t, 21.4, 23.6); return { at: [404, 168 - wingDip(t) * 0.75 + 20 * away1, 1070], R: turn(0, 0.12, 0.1 * wingDip(t) / 62 - 0.12 * rise(t, 18.8, 20.6) * (1 - away1)), s: 400, side: -1, open: lerp(0.25, 1, o) * lerp(1, 0.4, away1), curl: 0.4 + 0.25 * wingDip(t) / 62 }; };
  function feather1(t) { const u = go(t, 21.2, 26.2), y = lerp(330, 19, 1 - (1 - u) ** 1.25); return { at: [30 + 74 * sin(t * 1.7) * (1 - u), y, 905 - 60 * u], R: u < 1 ? mixR(rocking(t, 1), turn(0.2, 0.72, 0.3), rise(u, 0.7, 1)) : turn(0.2, 0.72, 0.3), s: 46, bend: 0.3, hot: 0.9 }; }
  function signScene(b, c, t, X, Y) {
    const cam = t < 6 ? (() => { const q = route([[-1, [-70, 610, -420, 0, 300, 1200]], [3, [-60, 400, -250, 10, 260, 1300]], [6.4, [-30, 250, 60, 40, 220, 1500]]])(t); return aim([q[0], q[1], q[2]], [q[3], q[4], q[5]], 0, { f: 1000, near: 20 }); })()
      : t < 11 ? aim([10 + 6 * (t - 6), 118, 300 + 14 * (t - 6)], [190, 262, 1000], 0, { f: 1080, near: 20 })
        : t < 14.4 ? aim([40 + 5 * t, 660 - 6 * (t - 11), 640], [262, 742, 1000], 0.03 * sin(t), { f: 860, near: 20 })
          : t < 23.6 ? (() => { const q = route([[14.4, [40, 128, 330, 168, 330, 1000]], [17, [10, 122, 340, 140, 305, 1000]], [20, [-60, 116, 330, 120, 262, 1000]], [23.6, [-110, 104, 330, 110, 226, 1000]]])(t); return aim([q[0], q[1], q[2]], [q[3], q[4], q[5]], 0, { f: 1040, near: 20 }); })()
            : aim([-150 + 5 * (t - 23.6), 32, 712 + 5 * (t - 23.6)], [96, 150, 960], 0, { f: 900, near: 10 });
    const P = cam, W = W1(t), on = t > 14.4 && t < 25.6, Q = on ? plumes(W, t) : null, R = on && t > 15 && t < 22.6 ? roof(Q) : null, dry = R ? (x, y, z) => abs(z - 1040) < 120 && R.some(p => abs(p[0] - x) < 22 && y < p[1]) : null;
    const lit = c.createLinearGradient(X * 0.7, 200, -X, -Y * 0.4); lit.addColorStop(0, '#e6f6ff'); lit.addColorStop(0.5, '#d8ecff'); lit.addColorStop(1, '#ffe2b4');
    const sg = signNow(t), yawn = rise(t, 24.7, 25.5) * (1 - rise(t, 26.3, 27)), crowd = t < 6 ? [passer(OTHERS()[0], 'a', -160, 900, -190, 2900, 95, t, 1), passer(OTHERS()[1], 'b', 60, 1200, 130, 3000, 88, t + 1, 2), passer(OTHERS()[2], 'c', -900, 3080, 900, 3080, 120, t + 5, 3)] : t < 11 || t > 14.4 ? [passer(OTHERS()[2], 'c', -260, 2850, -190, 1500, 26, t, 3)] : [];
    const hero1 = t < 28 ? heroAt(t) : null; lane(b, P, t, X, Y, { lit: hero1 ? [hero1] : [], bus: t < 6.2 ? lerp(1700, -2300, t / 6) : null, sign: sg, crowd, yawn, nap: rise(t, 16, 17) * (1 - rise(t, 24, 24.6)), extra: (items, B, L) => {
      if (hero1) items.push(...under(b, P, hero1, t, L, B)); chip1(b, P, t, B, items);
      if (t > 21) items.push({ d: away(P, feather1(t).at), draw: () => { const f = feather1(t); if (t > 24) lay(b, () => spot(b, P, [f.at[0], 0, f.at[2]], 60, '#bfe8ff', 0.6 * rise(t, 24, 26))); feather(b, P, f); } });
    } });
    splashes(b, P, t, 300, -HW, HW, P.pos[2] + 50, 2300, '#cfe4ff', dry); sparks(c, P, [292, 790, 996], (t - HIT1) / 0.8, 40, 190, '#ffd48a');
    rainfall(c, P, t, { n: 900, box: [760, 2500], top: 1300, low: 0, v: 1500, len: 62, col: '#a8c4e4', a: 1, dry });
    if (on) { const m = P.proj([190, 300, 1040]), k1 = rise(t, 15, 16) * (1 - rise(t, 22, 23.4)); if (m) glow(b, m[0], m[1], 560, '#060a16', 0.62 * k1); wingRain(c, P, Q, W, t, { t0: 14.9, t1: 22.6, n: 900, lit, drop: 2.8, seed: 3, floor: 0 }); thrown(c, P, [190, 390, 1000], t - LAND1, 170, 330, lit, 3.4); }
  }
  // ==== A city of boxes with painted fronts, for everything seen from far. ====
  const blockPic = list(6, k => lazy(() => texture(LITE ? 72 : 112, LITE ? 144 : 224, (c, w, h) => { const base = ['#222c48', '#2a3148', '#1d2a44', '#30364c', '#252a44', '#1f3048'][k]; c.fillStyle = fade(c, 0, 0, 0, h, light(base, 0.1), base, deep(base, 0.25)); c.fillRect(0, 0, w, h); const nx = [6, 8, 5, 9, 7, 4][k], ny = [14, 20, 12, 18, 24, 16][k]; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const n = noise(i * 3.1 + j * 7.7 + k * 91), x = (i + 0.2) * w / nx, y = (j + 0.25) * h / ny, cw = w / nx * (k === 2 ? 0.9 : 0.6), ch = h / ny * 0.55; c.fillStyle = n > 0.55 ? ['#ffd28a', '#ffe6b8', '#cfe6ff', '#ffbe6a'][floor(n * 97) % 4] : rgba('#0c1224', 0.7); c.globalAlpha = n > 0.55 ? 0.55 + 0.45 * noise(i + j * 3) : 1; c.fillRect(x, y, cw, ch); c.globalAlpha = 1; } })));
  SOON.push(...blockPic);
  const affine = (c, A, B1, D, pic, a = 1) => { c.save(); if (a < 1) c.globalAlpha *= a; c.transform((B1[0] - A[0]) / pic.width, (B1[1] - A[1]) / pic.width, (D[0] - A[0]) / pic.height, (D[1] - A[1]) / pic.height, A[0], A[1]); c.drawImage(pic, 0, 0); c.restore(); };
  // s: { x, z, w, d, h, k }; haze: [colour, how much at this distance]
  function cityBox(c, P, s, haze) {
    const x0 = s.x - s.w / 2, x1 = s.x + s.w / 2, z0 = s.z - s.d / 2, z1 = s.z + s.d / 2, y0 = s.y0 || 0, h = y0 + s.h, q = (x, y, z) => P.proj([x, y, z]), E = P.pos, pic = blockPic[s.k % 6]();
    const side = (a, b1) => { const A = q(a[0], h, a[1]), B1 = q(b1[0], h, b1[1]), D = q(a[0], y0, a[1]), F = q(b1[0], y0, b1[1]); if (!A || !B1 || !D || !F) return; if (max(A[0], B1[0]) < seen.x0 || min(A[0], B1[0]) > seen.x1 || min(A[1], B1[1]) > seen.y1 || max(D[1], F[1]) < seen.y0) return;
      if (max(A[2], B1[2]) / min(A[2], B1[2]) > 1.16 && abs(D[1] - A[1]) > 60) plaster(c, P, [[a[0], y0, a[1]], [b1[0], y0, b1[1]], [b1[0], h, b1[1]], [a[0], h, a[1]]], pic, [0, 0, pic.width, pic.height], 2.4); else affine(c, A, B1, D, pic); };
    if (E[0] < x0) side([x0, z1], [x0, z0]); else if (E[0] > x1) side([x1, z0], [x1, z1]); const lead = E[2] < z0; if (lead) side([x0, z0], [x1, z0]); else if (E[2] > z1) side([x1, z1], [x0, z1]);
    const R = [q(x0, h, z0), q(x1, h, z0), q(x1, h, z1), q(x0, h, z1)]; if (E[1] > h && R.every(Boolean)) { poly(c, R, s.roof || '#2c3754'); const big1 = hypot(R[0][0] - R[1][0], R[0][1] - R[1][1]); if (big1 > 46) { const ix = 0.1 * s.w, iz = 0.1 * s.d, R2 = [q(x0 + ix, h, z0 + iz), q(x1 - ix, h, z0 + iz), q(x1 - ix, h, z1 - iz), q(x0 + ix, h, z1 - iz)]; if (R2.every(Boolean)) { poly(c, R2, fade(c, 0, R2[2][1], 0, R2[0][1], '#4a5c8c', '#2a3658', '#1e2844')); line(c, [...R, R[0]], rgba('#8fa8dc', 0.55), 1.2); for (let i = 0; i < 3; i++) { const ux = x0 + s.w * (0.24 + 0.22 * i), uz = z0 + s.d * (0.3 + 0.34 * noise(i + s.x)), ww = s.w * 0.075, hh = h + s.w * (0.07 + 0.06 * noise(i + s.z)), F1 = [q(ux - ww, h, uz), q(ux + ww, h, uz), q(ux + ww, hh, uz), q(ux - ww, hh, uz)], T1 = [F1[3], F1[2], q(ux + ww, hh, uz + ww * 2), q(ux - ww, hh, uz + ww * 2)]; if (F1.every(Boolean) && T1.every(Boolean)) { poly(c, T1, '#6a7cac'); poly(c, F1, '#1a2340'); } } } } if (s.h > 60) { const g = P.proj([s.x, h + 3, s.z]); if (g && s.k === 3) glow(c, g[0], g[1], 26 * P.f / g[2], '#ff5a4a', 0.8); } }
    if (haze && haze[1] > 0.02) { const pts = [q(x0, y0, z0), q(x1, y0, z0), q(x0, h, z0), q(x1, h, z0), q(x0, h, z1), q(x1, h, z1)].filter(Boolean), xs = pts.map(p => p[0]), ys = pts.map(p => p[1]); if (R.every(Boolean)) { const A = q(x0, y0, z0), B1 = q(x1, y0, z0); if (A && B1) { const L1 = E[0] < x0 ? [q(x0, y0, z1), R[3]] : E[0] > x1 ? [] : [], R1 = E[0] > x1 ? [R[2], q(x1, y0, z1)] : []; const o = [A, ...(L1.length && L1.every(Boolean) ? L1 : [R[0]]), ...(E[1] > h ? [R[3], R[2]] : [R[0], R[1]]), ...(R1.length && R1.every(Boolean) ? R1 : [R[1]]), B1]; poly(c, o, rgba(haze[0], haze[1])); } } }
  }

  // ==== The second rescue: the crane. 1 unit is 10 cm. (t: seconds into this scene) ====
  const S1 = 82, HITC = 5.4, CREAK = 7.2, CAUGHT = 13.9, LIFT = 17, SAFE = 22;
  const TOWN = lazy(() => { const o = []; for (let i = 0; i < some(110, 0.75); i++) { const a = noise(i * 1.3), z = 520 + 1900 * noise(i * 2.1 + 4), x = (a * 2 - 1) * (500 + z * 0.75); if (abs(x) < 150 && z < 700) continue; o.push({ x, z, w: 90 + 70 * noise(i + 6), d: 90, h: 130 + 420 * noise(i * 3 + 9) ** 1.6 + z * 0.06, k: floor(noise(i + 31) * 6) }); } return o.sort((p, q) => q.z - p.z); });
  // The building that is going up: slabs on posts, dark, a lamp on some floors, tarpaulins that blow.
  const frameM = lazy(() => { const con = mats.matte('#7d8798'), con2 = mats.matte('#5f6a7c'), F = 5, out = []; for (let f = 0; f <= F; f++) out.push(stand(230, 7, 130, con, [-190, f * 52, 190])); for (let f = 0; f < F; f++) for (const x of [-295, -225, -155, -85]) for (const z of [135, 245]) out.push(stand(9, 45, 9, con2, [x, f * 52 + 7, z])); for (const x of [-290, -240, -190, -140, -90]) out.push(stand(1.6, 26, 1.6, mats.matte('#c8743a'), [x, 5 * 52 + 7, 135])); return join(...out); });
  const siteM = lazy(() => { const w = mats.paint('#e8e6de'), o1 = mats.paint('#e08a2c'), dk = mats.matte('#4a5160'), out = []; for (let i = 0; i < 16; i++) { const x = -330 + i * 38; if (x > 60 && x < 215) continue; out.push(stand(36, 26, 2, i % 4 === 2 ? o1 : w, [x, 0, 30])); } out.push(stand(90, 6, 90, dk, [0, 0, 120]), stand(60, 8, 60, dk, [0, 6, 120])); return join(...out); });
  const bus2 = lazy(() => { const w = mats.paint('#eae6d6'), g = mats.paint('#2f8a72'), gl = mats.glow('#ffdf9a'), dk = mats.matte('#1c2228'), dim = mats.matte('#3a3428'); const wheel = x => move(lathe0([[0, -2.4], [5, -2.4], [5, 2.4], [0, 2.4]], 10, dk), { at: [x, 5, -11.4], turn: [PI / 2, 0, 0] }); return join(stand(104, 9, 25, g, [0, 4, 0]), stand(104, 17, 25, w, [0, 13, 0]), stand(100, 1.6, 22, w, [0, 30, 0]), ...list(8, i => over(stand(10, 9, 0.6, gl, [-44 + i * 11.8, 17, -12.6]), 3)), over(stand(8, 18, 0.6, gl, [48, 8, -12.6]), 3), ...list(4, i => over(join(move(ball0(1.8, dim, 6, 4), { at: [-38 + i * 23.6, 21, -13] }), stand(4, 3.4, 0.4, dim, [-38 + i * 23.6, 17, -13])), 6)), wheel(-34), wheel(32), over(stand(0.8, 9, 21, gl, [-52.4, 17, 0]), 3)); });
  const shelterM = lazy(() => { const g = mats.metal('#8b97a4', { metal: 0.3 }); return join(stand(44, 1.4, 16, g, [180, 27, 16]), stand(1.2, 27, 1.2, g, [160, 0, 20]), stand(1.2, 27, 1.2, g, [200, 0, 20]), over(stand(12, 18, 1, mats.glow('#e8f6ff'), [192, 5, 21]), 3), rod([146, 0, 6], [146, 30, 6], 0.7, g, 5), move(lathe0([[0, -0.5], [4, -0.5], [4, 0.5], [0, 0.5]], 10, mats.glow('#ffd25a')), { at: [146, 32, 6], turn: [PI / 2, 0, 0] })); });
  SOON.push(frameM, siteM, bus2, shelterM);
  // The crane: mast, cab, jib and tail as a lattice of lines, all of it one stiff thing that tips about its foot.
  const LAT = (() => { const o = [], w = 9, seg0 = (a, b1, k) => o.push([a, b1, k]), corner = [[-w, -w], [w, -w], [w, w], [-w, w]]; const H = 430; for (const [x, z] of corner) seg0([x, 8, z], [x, H, z], 2); for (let y = 8; y < H; y += 26) corner.forEach(([x, z], i) => { const [x2, z2] = corner[(i + 1) % 4]; seg0([x, y, z], [x2, y + 26 > H ? H : y + 26, z2], 0); seg0([x, y, z], [x2, y, z2], 1); });
    const J = 300, y0 = H + 14, tri = [[y0, -7], [y0, 7], [y0 + 17, 0]]; for (const [y, z] of tri) seg0([8, y, z], [J, z ? y : y - 6, z * 0.6], 2); for (let x = 8; x < J; x += 17) { seg0([x, y0, -7], [x + 8.5, y0 + 17, 0], 0); seg0([x + 8.5, y0 + 17, 0], [x + 17, y0, -7], 0); seg0([x, y0, 7], [x + 8.5, y0 + 17, 0], 0); seg0([x + 8.5, y0 + 17, 0], [x + 17, y0, 7], 0); seg0([x, y0, -7], [x, y0, 7], 1); }
    for (const z of [-7, 7]) seg0([-8, y0, z], [-112, y0, z], 2); for (let x = -8; x > -112; x -= 17) { seg0([x, y0, -7], [x - 17, y0, 7], 0); seg0([x, y0, 7], [x, y0, -7], 1); }
    seg0([0, y0, 0], [0, y0 + 62, 0], 2); seg0([-6, y0, 0], [0, y0 + 62, 0], 2); seg0([6, y0, 0], [0, y0 + 62, 0], 2); seg0([0, y0 + 62, 0], [190, y0 + 14, 0], 3); seg0([0, y0 + 62, 0], [290, y0 + 13, 0], 3); seg0([0, y0 + 62, 0], [-106, y0, 0], 3); return o; })();
  const cabM = lazy(() => join(stand(22, 14, 22, mats.metal('#e0a02c', { metal: 0.3 }), [0, 430, 0]), stand(15, 19, 14, mats.paint('#f0b83a'), [14, 424, -16]), over(stand(12, 10, 0.8, mats.glow('#cfe8ff'), [14, 430, -23.4]), 3), stand(34, 26, 16, mats.matte('#6d7684'), [-98, 422, 0]), box(3, 3, 3, mats.glow('#ff5a48'), [0, 508, 0]), box(3, 3, 3, mats.glow('#ff5a48'), [300, 446, 0]))); SOON.push(cabM);
  const FOOT = [0, 14, 120];
  const TIP = route([[CREAK, [0]], [8.8, [0.1]], [9.5, [0.112]], [10.4, [0.13]], [11.3, [0.212]], [12, [0.222]], [12.8, [0.236]], [CAUGHT, [0.32]], [14.4, [0.312]], [LIFT, [0.32]]]);
  const tipAt = t => ((t < HITC ? 0 : 0.03 * Math.exp(-(t - HITC) * 1.1) * sin((t - HITC) * 8)) + (t < CREAK ? 0 : TIP(t)[0]) + [8.9, 11.4, CAUGHT].reduce((a, h) => a + (t > h ? 0.022 * Math.exp(-(t - h) * 1.6) * sin((t - h) * 6) : 0), 0)) * (1 - rise(t, LIFT, SAFE));
  const craneAt = (R, p) => add(FOOT, app(R, [p[0], p[1] - 14, p[2]]));
  function crane(c, P, R, B) {
    const S1p = [0, 1, 2, 3].map(() => new Path2D()), hi = new Path2D(); const m = P.proj(craneAt(R, [0, 300, 0])); if (!m) return; const u = P.f / m[2];
    for (const [a, b1, k] of LAT) { const p = P.proj(craneAt(R, a)), q = P.proj(craneAt(R, b1)); if (!p || !q) continue; S1p[k].moveTo(p[0], p[1]); S1p[k].lineTo(q[0], q[1]); if (k === 2) { hi.moveTo(p[0] - u * 0.5, p[1] - u * 0.4); hi.lineTo(q[0] - u * 0.5, q[1] - u * 0.4); } }
    c.save(); c.lineCap = 'round'; for (const [k, col, w] of [[1, '#8a5f22', 1], [0, '#c08630', 1.15], [3, '#8f98a6', 0.7], [2, '#d99a34', 2.6]]) { c.strokeStyle = col; c.lineWidth = max(0.8, w * u); c.stroke(S1p[k]); } c.strokeStyle = rgba('#ffe2a0', 0.8); c.lineWidth = max(0.6, 0.7 * u); c.stroke(hi); c.restore();
    paint(faces(c, P, cabM(), { at: craneAt(R, [0, 14, 0]).map((v, i) => v - app(R, [0, 14, 0])[i]).map((v, i) => i === 1 ? v : v), R }, B));
  }
  const LC = lazy(() => lamps({ sun: { dir: [-0.3, 0.9, -0.4], col: '#93abdc', power: 0.5 }, sky: '#4e6196', ground: '#3c3440', amb: 0.4, rim: '#a8ccff', points: [{ at: [-190, 140, 120], col: '#ffc070', power: 1.3, reach: 260 }, { at: [180, 30, -30], col: '#ffe8c0', power: 0.9, reach: 140 }] }));
  // The three that take its weight. Sky: rain driven sideways by a wind. Land: the site's own stones lie down on an unseen wing. Sea: the flooded pit climbs its feathers.
  const WC = t => { const lift1 = rise(t, LIFT, SAFE), push = h => t > h ? 16 * Math.exp(-(t - h) * 1.1) * cos((t - h) * 4.6) : 0, o = a => rise(t, a, a + 1) * (1 - 0.7 * rise(t, SAFE + 0.4, SAFE + 2.4)), calm = h => 1 - 0.42 * rise(t, h, h + 1.2) * (1 - rise(t, LIFT, LIFT + 1.5)); return [
    { W: { at: [452, 92 + 70 * lift1 - push(CAUGHT), 104], R: turn(0, 0.3, 0.02), s: 345, side: -1, open: lerp(0.2, 1, o(12.8)), curl: 0.3 }, t0: 12.8, a: 1, tint: '#eaf4ff', film: '#b8d4f4', from: norm([0.92, 0.4, -0.1]) },
    { W: { at: [-58, 16 + 14 * lift1 - push(8.9), 78], R: turn(0, -0.3, 0.42), s: 225, side: 1, open: lerp(0.2, 1, o(7.9)), curl: 0.25 }, t0: 8, a: calm(10.3), tint: '#ffe0a6', film: '#e2b878' },
    { W: { at: [128, -6 + 40 * lift1 - push(11.4), 44], R: turn(0, 0.1, 0.72), s: 262, side: 1, open: lerp(0.15, 1, o(10.3)), curl: 0.5 }, t0: 10.4, a: calm(12.7), tint: '#8ff0ee', film: '#4fc8d8' }]; };
  const STONES = list(LITE ? 15 : 22, i => ({ q: floor(noise(i * 3.7) * 1e3), u: 0.12 + 0.6 * noise(i + 3), w: noise(i + 7) * 1.2 - 0.6, r: 7 + 6 * noise(i + 13), from: [-150 + 70 * noise(i + 17), 0, 60 + 30 * noise(i + 23)], t: 7.7 + 1.4 * noise(i + 29) }));
  const stoneM = lazy(() => box(2, 1.3, 1.5, mats.paint('#dcd5c6', { rim: 0.4 }))); SOON.push(stoneM);
  function craneScene(b, c, t, X, Y) {
    const q = route([[-1, [262, 15, -150, 90, 120, 60]], [1.6, [246, 20, -170, 70, 150, 60]], [4.4, [170, 96, -330, 50, 330, 120]], [5.6, [160, 90, -350, 70, 350, 120]], [8, [120, 60, -300, 40, 250, 100]], [10, [120, 54, -330, 110, 240, 100]], [13.4, [150, 48, -430, 170, 268, 100]], [17, [170, 46, -440, 176, 272, 100]], [21.6, [190, 34, -400, 150, 262, 100]], [24.2, [190, 26, -330, 120, 190, 100]], [26.6, [120, 60, -330, 50, 430, 120]], [30.4, [60, 120, -300, 30, 900, 160]]])(t);
    const j = t > HITC && t < HITC + 0.8 ? 3 * thud(t, HITC, 0.8) : 0, P = aim([q[0], q[1] + j, q[2]], [q[3], q[4], q[5]], 0, { f: 900, near: 8 }), L = LC(), B = beams(L, P.pos), hz = P.proj([P.pos[0] + 1e6 * sin(P.yaw), 0, P.pos[2] + 1e6 * cos(P.yaw)]), hy = hz ? hz[1] : 0;
    b.fillStyle = fade(b, 0, hy - 1700, 0, hy, '#0a1124', '#1a2848', '#42527c'); b.fillRect(-X - 9, -Y - 9, 2 * X + 18, 2 * Y + 18);
    // the ceiling of cloud, and at the end what leans on it from above
    misted('ceil', b, 5, g => { for (let i = 0; i < 26; i++) { const x = (noise(i * 1.7) * 2 - 1) * 2600, z = 300 + 2600 * noise(i * 2.3 + 1), p = P.proj([x + 14 * t, 1150 + 160 * noise(i + 4), z]); if (p) billow(g, nightPuffs()[i % 3], p[0], p[1], 460 * P.f / p[2], 0.4, i); } for (let i = 0; i < 16; i++) { const p = P.proj([(noise(i * 1.9) * 2 - 1) * 620 + 10 * t, 1080 + 120 * noise(i + 14), -260 + 1000 * noise(i * 2.9 + 1)]); if (p) billow(g, nightPuffs()[i % 3], p[0], p[1], 330 * P.f / p[2], 0.55, i); } });
    const loom = rise(t, 25, 30); if (loom > 0) { const p = P.proj([40, 1300, 260]); if (p) glow(b, p[0], p[1], 1100, '#04070f', 0.9 * loom); const LB = beams(lamps({ sun: { dir: [0.2, -0.9, -0.4], col: '#7fb4e8', power: 0.3 }, sky: '#1a2440', ground: '#5a86b8', amb: 0.4, rim: '#9fd8ff', haze: ['#1c2947', 200, 2400, 0.8] }), P.pos); b.save(); b.globalAlpha = rise(t, 25, 26.4); paint(faces(b, P, torn[0](), { at: [40, 1560 - 330 * loom, 300], R: turn(0.7, 0.4 + 0.05 * t, 0.35), scale: 1.25 }, LB)); b.restore(); misted('loom', b, 5, g => { for (let i = 0; i < 14; i++) { const a = i / 14 * tau, q1 = P.proj([40 + 470 * cos(a), 1230 - 90 * loom + 40 * noise(i), 300 + 420 * sin(a)]); if (q1) billow(g, nightPuffs()[i % 3], q1[0] , q1[1], (190 + 90 * noise(i)) * P.f / q1[2], 0.8 * rise(t, 25.6, 27), i + 0.1 * t); } }); }
    flat(b, P, [[-9000, 0, P.pos[2] - 20], [9000, 0, P.pos[2] - 20], [9000, 0, 9000], [-9000, 0, 9000]], '#161d2f');
    for (const s of TOWN()) cityBox(b, P, s, ['#2c3a60', clamp((s.z - 500) / 3600, 0.04, 0.6)]);
    // the wet road in front, with the lamps standing in it
    const zf = min(24, 24), zn = P.pos[2] - 40; flat(b, P, [[-3000, 0.1, zn], [3000, 0.1, zn], [3000, 0.1, zf], [-3000, 0.1, zf]], '#131a2b'); for (const z of [-46, -48]) flat(b, P, [[-2000, 0.2, z], [2000, 0.2, z], [2000, 0.2, z + 1], [-2000, 0.2, z + 1]], rgba('#aebbd4', 0.4));
    // the flooded pit beside the mast
    const pit = list(20, i => [96 + 74 * cos(i / 20 * tau), 0.3, 62 + 24 * sin(i / 20 * tau)]), pp = pit.map(p => P.proj(p)); if (pp.every(Boolean)) { poly(b, pp, fade(b, 0, pp[15][1], 0, pp[5][1], '#2f5f7c', '#1f4460', '#122a44')); line(b, [...pp, pp[0]], rgba('#9fd0e8', 0.5), 1.4); }
    const bx = t < 21 ? 176 : 176 - 420 * go(t, 21, 27) ** 2 * 1.4; lay(b, () => { for (const [x, y, z, w, col, a] of [[bx, 20, -20, 60, '#ffdf9a', 0.8], [192, 16, 20, 16, '#e8f6ff', 0.5], [-190, 90, 30, 90, '#ffb866', 0.4], [bx - 60, 9, -22, 16, '#fff2c8', 0.8]]) { const p = P.proj([x, 0, z]), p2 = P.proj([x, -y * 1.8, z]); if (!p || !p2) continue; const u = P.f / p[2]; b.save(); b.translate(p[0], p[1] + (p2[1] - p[1]) * 0.45); b.scale(w * u, max(20, p2[1] - p[1])); glow(b, 0, 0, 1, col, a * 0.55); b.restore(); } });
    const R = turn(0, 0, -tipAt(t)), items = [];
    items.push({ d: away(P, [-190, 130, 190]) + 60, draw: () => { paint(faces(b, P, frameM(), {}, B)); lay(b, () => { for (const [x, f] of [[-255, 1], [-120, 3], [-190, 4]]) spot(b, P, [x, f * 52 + 42, 170], 95, '#ffc070', 0.75); }); } });
    items.push({ d: 1e3 + away(P, [0, 0, 120]) - 900, draw: () => crane(b, P, R, B) }, { d: away(P, [0, 10, 30]), draw: () => paint(faces(b, P, siteM(), {}, B)) }, { d: away(P, [180, 14, 18]) + 4, draw: () => { paint(faces(b, P, shelterM(), {}, B)); lay(b, () => spot(b, P, [192, 16, 18], 40, '#dff2ff', 0.4)); } }, { d: away(P, [bx, 14, -14]), draw: () => { paint(faces(b, P, bus2(), { at: [bx, 0, -14] }, B)); lay(b, () => { spot(b, P, [bx - 54, 9, -20], 44, '#fff2c8', 0.8); if (t < 21.2) spot(b, P, [bx + 53, 11, -20], 22, '#ff5a40', 0.8); }); } });
    const ws = WC(t), Qs = ws.map(k => t > k.t0 - 0.6 && t < SAFE + 3.4 ? plumes(k.W, t) : null);
    for (const s of STONES) { const Q = Qs[1], u = go(t, s.t, s.t + 1.3), back1 = go(t, SAFE - 0.6 + s.u, SAFE + 0.8 + s.u); let p = s.from; if (Q && u > 0) { const l = Q[LONG[s.q % LONG.length]], g = quill(l, s.u, s.w), e = u * u * (3 - 2 * u); p = [lerp(s.from[0], g[0], e), lerp(s.from[1], g[1] + s.r * 0.4, e) + 90 * sin(PI * e) * (1 - e * 0.5), lerp(s.from[2], g[2], e)]; if (back1 > 0) p = [lerp(p[0], 6 + (s.q % 60) - 30, back1), lerp(p[1], 8 + (s.q % 3) * 9, back1 ** 2), lerp(p[2], 96 - s.q % 20, back1)]; } else if (t >= SAFE) p = [6 + (s.q % 60) - 30, 8 + (s.q % 3) * 9, 96 - s.q % 20]; items.push({ d: away(P, p), draw: () => paint(faces(b, P, stoneM(), { at: p, R: turn(0.1 * s.r * (1 - u) * u * 4, s.q, (1 - u) * u * 6), scale: s.r * 0.95 }, B)) }); }
    // the piece of the tower: strikes the jib's root, breaks, and its crumbs come down with the rain
    const u = t - HITC, B2 = B; if (u > -1.6 && u < 2.4) { const p = u < 0 ? [60 + 60 * u, 470 - 420 * u, 116] : [60 + 60 * u, 478 + 90 * u - 200 * u * u, 116 - 90 * u]; items.push({ d: away(P, p), draw: () => { spot(b, P, p, 120, '#a8e4ff', 0.6); paint(faces(b, P, torn[1](), { at: p, R: turn(t * 1.3, t * 0.7, t), scale: 0.075 }, B2)); } }); }
    paint(items); const J0 = craneAt(R, [60, 446, 0]); sparks(c, P, J0, u / 1.1, 80, 190, '#ffd48a'); if (u > 0 && u < 3) for (let i = 0; i < 9; i++) { const v = 40 + 50 * noise(i), a = noise(i + 5) * tau, p = [J0[0] + cos(a) * v * u, J0[1] + 40 * u - 98 * u * u, J0[2] - 30 * noise(i) * u]; if (p[1] > 0) paint(chip(b, P, p, 3 + 3 * noise(i + 3), t * 2, noise(i + 8), B)); }
    // bolts let go at its foot
    for (const at of [CREAK + 0.4, CREAK + 1.5, CREAK + 2.3]) sparks(c, P, [-26, 16, 92], (t - at) / 0.7, 26, 60, '#ffc878');
    lay(b, () => { spot(b, P, [-190, 160, 130], 420, '#ffb866', 0.2); });
    splashes(b, P, t, 220, P.pos[0] - 300, P.pos[0] + 260, P.pos[2] + 8, 20, '#cfe4ff'); const dryR = Qs[0] && t > 13.4 && t < SAFE ? [...roof(Qs[0]), ...(Qs[2] ? roof(Qs[2]) : [])] : null;
    const gust = rise(t, 12, 13) * (1 - rise(t, SAFE - 1, SAFE + 1)); rainfall(c, P, t, { n: 900, box: [500, 1500], top: 900, low: 0, v: 700, len: 34, col: '#a8c4e4', a: 1, wind: [-30 - 150 * gust, 0], dry: dryR ? (x, y, z) => z > 0 && z < 160 && dryR.some(p => abs(p[0] - x) < 9 && y < p[1]) : null });
    const dark1 = rise(t, 8, 9.4) * (1 - rise(t, SAFE, SAFE + 2)), mm = P.proj([170, 170, 80]); if (mm && dark1 > 0) glow(b, mm[0], mm[1], 640, '#060a16', 0.5 * dark1);
    ws.forEach((k, i) => { if (Qs[i]) { const lit = c.createLinearGradient(-X, Y * 0.3, X, -Y * 0.2); lit.addColorStop(0, light(k.tint, 0.5)); lit.addColorStop(1, k.tint); wingRain(c, P, Qs[i], k.W, t, { a: k.a, t0: k.t0, t1: SAFE + 0.6, n: 560, lit, film: k.film, halo: k.tint, from: k.from, drop: 1.7, seed: 11 + i * 40, floor: 0, fall: 0.8 }); } });
    // a wind you can see: long level streaks of driven rain under the jib
    if (gust > 0.02) { const S = new Path2D(); for (let i = 0; i < some(70, 0.7); i++) { const u1 = frac(t * (0.8 + 0.5 * noise(i)) + noise(i + 3)), y = 40 + 260 * noise(i + 6), z = 20 + 120 * noise(i + 9), x = lerp(520, 10, u1), f = v => P.proj([x + v, y + 40 * sin((x + v) * 0.014 + i) + 30 * u1, z]); const A = f(0), C = f(26), D = f(52); if (A && C && D) { S.moveTo(A[0], A[1]); S.quadraticCurveTo(C[0], C[1], D[0], D[1]); } } lay(c, () => { c.strokeStyle = rgba('#dcecff', 0.5 * gust); c.lineWidth = 1.7; c.stroke(S); }); }
    // the road: a soft smear of what stands over it, the lights on its grain, and a few puddles that do mirror
    { const q0 = P.proj([P.pos[0], 0, -29]), a = rise(t, 1.2, 2.4) * (1 - rise(t, 24.6, 25.9)), R9 = q0 && a > 0 ? roadPicture(b, c, q0[1]) : null, wing = (h, col, x, w) => [x, 90, -24, w, col, 0.75 * rise(t, h, h + 1.2) * (1 - rise(t, SAFE, SAFE + 2))]; if (R9) { roadSmear(c, R9, 0.34 * a);
      wetRoad(c, P, t, { k: 0.16, x: [P.pos[0] - 330, P.pos[0] + 330], far: 1, a, n: 1900, lights: [[bx, 20, -24, 62, '#ffdf9a', 0.5], [bx - 56, 10, -24, 15, '#fff2c8', 0.9], [bx + 54, 11, -24, 9, '#ff5a40', t < 21.2 ? 0.8 : 0], [-190, 110, -24, 100, '#ffb866', 0.45], [192, 20, -24, 18, '#e8f6ff', 0.6], [20, 60, -24, 50, '#8fa8dc', 0.35], [330, 90, -24, 120, '#7f98cc', 0.35], wing(8.4, '#ffd48a', 10, 60), wing(10.9, '#6fe0e6', 190, 70), wing(13.4, '#d4e8ff', 330, 90)] });
      puddles(c, P, t, [[60, -74, 30], [176, -118, 26], [262, -66, 24], [120, -178, 22], [10, -140, 24], [228, -196, 18]], s => { c.fillStyle = '#121a2e'; c.fillRect(s.x0 - 2, s.y0 - 2, s.x1 - s.x0 + 4, s.y1 - s.y0 + 4); roadMirror(c, R9, t, 0.85 * a); }, { a }); } }
    thrown(c, P, [300, 300, 100], t - CAUGHT, 240, 230, '#eaf4ff', 2.2); thrown(c, P, [50, 150, 90], t - 8.9, 110, 120, '#ffe8c0', 1.8); thrown(c, P, [200, 160, 60], t - 11.4, 160, 170, '#b6f6f4', 2);
    for (let i = 0; i < 3; i++) { const u1 = go(t, SAFE + 0.5 + i * 0.5, SAFE + 7 + i * 0.4); if (u1 <= 0) continue; const p = [[250, 120, 60], [60, 150, 60], [140, 90, 30]][i], y = p[1] * (1 - u1) ** 1.2 + 4; feather(c, P, { at: [p[0] + 26 * sin(t * 1.4 + i * 2), y, p[2] - 20 * u1], R: rocking(t, i * 2), s: 15, hot: 0.9 * rise(u1, 0, 0.1) }); }
  }
  // ==== Above the clouds: the sea of cloud, Heaven's Tower, and later the robot on top of it. A drum is 330 high. ====
  const SKY = { dusk: ['#2a3f86', '#d98a8e', '#ffd9a0', '#8a6a92'], night: ['#0a1436', '#23407e', '#86aee0', '#30486e'], dawn: ['#3a6cc0', '#f0a88e', '#ffe6b4', '#b48aa4'], day: ['#2f86dc', '#8fcaf4', '#eaf7ff', '#b4d4ee'] };
  const skyMix = (a, b1, u) => u <= 0 ? SKY[a] : u >= 1 ? SKY[b1] : SKY[a].map((x, i) => tint(x, SKY[b1][i], u));
  const SUNC = { dusk: '#ffd2a0', night: '#a8c8ff', dawn: '#ffd8b0', day: '#fff6e4' };
  const PUFF = { dusk: duskPuffs, night: moonPuffs, dawn: duskPuffs, day: dayPuffs };
  // It has no end: 9.6 km of it lie round the camera and wrap as it moves. A few rows of far billows close the horizon.
  const TILE = 9600, wrap2 = v => ((v % TILE) + TILE) % TILE - TILE / 2, DECK = list(LITE ? 190 : 300, i => ({ x: noise(i * 1.7 + 2) * TILE, z: noise(i * 2.9 + 1) * TILE, y: 170 * (noise(i + 7) - 0.62), s: 430 + 420 * noise(i + 4), k: i % 3 })), RIM = list(LITE ? 60 : 84, i => { const row = i % 3; return { a: i * 2.399, r: [5600, 9000, 15000][row], s: [760, 1150, 1900][row], y: 60 * noise(i), k: i % 3 }; });
  const SKIRT = list(LITE ? 20 : 28, i => ({ x: (400 + 620 * noise(i + 3)) * cos(i * 2.4), z: (400 + 620 * noise(i + 3)) * sin(i * 2.4), y: -60 - 90 * noise(i + 5), s: 400 + 190 * noise(i + 9), k: i % 3 }));
  // k: { sky: [from, to, how far], sun: [x, y, z, colour, size], moon, drums: i => { at, R, torn, a }, n, robot: { lift, pose, caps }, shadow, before(b, B), items }
  function heavens(b, c, P, T, k) {
    const X1 = seen.x1, Y1 = seen.y1, [s0, s1, su] = k.sky, pal = skyMix(s0, s1, su), hz = P.proj([P.pos[0] + 1e6 * sin(P.yaw), P.pos[1], P.pos[2] + 1e6 * cos(P.yaw)]), hy = hz ? hz[1] : 0;
    b.fillStyle = fade(b, 0, hy - 1500, 0, hy + 40, pal[0], pal[1], pal[2]); b.fillRect(-X1 - 9, -Y1 - 9, 2 * X1 + 18, 2 * Y1 + 18);
    const dark = k.dark || 0, night = s0 === 'night' ? 1 - su : s1 === 'night' ? su : 0;
    if (night > 0.05) { b.save(); b.fillStyle = white; for (let i = 0; i < 130; i++) { const p = P.proj([P.pos[0] + (noise(i) * 2 - 1) * 60000, P.pos[1] + 3000 + 60000 * noise(i + 3), P.pos[2] + 50000 * sign(cos(P.yaw)) + 20000 * noise(i + 9)]); if (!p) continue; b.globalAlpha = night * (0.3 + 0.6 * noise(i + 5)); b.beginPath(); b.arc(p[0], p[1], 0.9 + 1.7 * noise(i + 6) ** 3, 0, tau); b.fill(); } b.restore(); }
    if (k.sun) { const [x, y, z, col, r] = k.sun, p = P.proj([P.pos[0] + x, P.pos[1] + y, P.pos[2] + z]); if (p) lay(b, () => { glow(b, p[0], p[1], r * 5, col, 0.6); glow(b, p[0], p[1], r * 2, '#fff6e0', 0.9); }); if (p && k.moon) { b.fillStyle = '#f4f8ff'; b.beginPath(); b.arc(p[0], p[1], r * 0.62, 0, tau); b.fill(); } }
    k.high?.(b);
    b.fillStyle = fade(b, 0, hy - 70, 0, hy + 700, rgba(pal[2], 0), tint(pal[2], pal[3], 0.55), pal[3]); b.fillRect(-X1 - 9, hy - 70, 2 * X1 + 18, 2 * Y1 + 900);
    // the sea of cloud, in two pictures: what lies behind the tower and what lies before it
    const deck = [...DECK.map(d => { const dx = wrap2(d.x + 26 * T - P.pos[0]), dz = wrap2(d.z - P.pos[2]); return { d, a: unit((TILE / 2 - max(abs(dx), abs(dz))) / 1500), v: P.view([P.pos[0] + dx, d.y + (k.sea || 0), P.pos[2] + dz]) }; }), ...(k.skirt === false ? [] : SKIRT.map(d => ({ d, a: 1, v: P.view([d.x, d.y + (k.sea || 0), d.z]) }))), ...RIM.map(d => ({ d, a: 0.85, v: P.view([P.pos[0] + d.r * cos(d.a), d.y, P.pos[2] + d.r * sin(d.a)]) }))].filter(q => q.v[2] > 60 && abs(q.v[0]) < q.v[2] * X1 / P.f + q.d.s * 1.3).sort((p, q) => q.v[2] - p.v[2]), mid0 = P.view([0, k.sea || 0, 0])[2];
    const puffsAt = (id, L) => L.length && misted(id, b, 4, g => { for (const q of L) { const s = P.screen(q.v), r = q.d.s * P.f / q.v[2], hole = min(1, (q.v[2] - 60) / 600) * q.a; const pics = u => { billow(g, PUFF[u]()[q.d.k], s[0], s[1], r, 0.95 * hole, 0.4 * (q.d.k - 1)); }; const back1 = 1 - rise(su, 0.55, 1); if (back1 > 0.01) { g.save(); g.globalAlpha = back1; pics(s0); g.restore(); } if (su > 0) { g.save(); g.globalAlpha = su; pics(s1); g.restore(); } } });
    puffsAt('deckB', deck.filter(q => q.v[2] >= mid0 - 420));
    if (dark) { b.fillStyle = rgba('#120a26', 0.5 * dark); b.fillRect(-X1 - 9, -Y1 - 9, 2 * X1 + 18, 2 * Y1 + 18); }
    const L = lamps({ sun: { dir: k.light || [-0.6, 0.5, -0.5], col: tint(SUNC[s0], SUNC[s1], su), power: (1 - 0.25 * night) * (1 - 0.6 * dark) }, sky: tint(pal[0], '#ffffff', 0.35), ground: pal[3], amb: (s1 === 'day' ? 0.66 : 0.5) - 0.2 * dark, rim: tint(pal[2], '#ffffff', 0.4), haze: [pal[2], 2600, 15000, 0.6], points: k.points || [] }), B = beams(L, P.pos), items = [];
    for (let i = 0; i < (k.n || 0); i++) { const o = k.drums ? k.drums(i) : { at: [0, i * DH, 0] }; if (!o) continue; const mid1 = [o.at[0], o.at[1] + DH / 2, o.at[2]], v = P.view(mid1); if (v[2] < -DR) continue; items.push({ d: away(P, mid1) + (o.b || 0), draw: () => { const M = o.torn != null ? torn[o.torn % 3]() : drumM(); paint(faces(b, P, M, { at: o.at, R: o.R || turn(0, i * 0.39, 0), scale: o.s || 1 }, B)); } }); }
    if (k.robot) { const r = k.robot, s = r.s || 0.95, place = { at: r.at, R: r.R, scale: s }; items.push({ d: away(P, add(r.at, [0, 260 * s, 0])) - 160, draw: () => paint(faces(b, P, r.done ? robot31() : robot30(), place, B, { look: rlook() })) }); }
    k.items?.(items, B, L); paint(items);
    puffsAt('deckF', deck.filter(q => q.v[2] < mid0).map(q => ({ ...q, a: q.a * unit((mid0 - q.v[2]) / 420) })).filter(q => q.a > 0.01)); // a cloud that drifts past the tower comes before it softly
    return { B, L, pal };
  }
  const robot30 = lazy(() => robot(30)), robot31 = lazy(() => { const A = robot([31]); return join(robot(30), { V: A.V, F: A.F.map(f => ({ ...f, m: CAPM() })) }); }); LATER.push(robot31, () => pieceM(), () => deckM(), () => rig30(), () => rig31());
  // Many feathers at once: small ones as strokes, near ones as the painted one.
  function swarm(c, P, T, n, at, o = {}) {
    const S = [new Path2D(), new Path2D()], near = [], big = o.s || 40; for (let i = 0; i < some(n, 0.65); i++) { const p = at(i); if (!p) continue; const q = P.proj(p); if (!q) continue; const r = big * (0.6 + 0.8 * noise(i + 3)) * P.f / q[2]; if (r > (o.cut || 26) && near.length < (o.most || 14)) { near.push([q[2], p, i]); continue; } if (r < 0.6) continue; const a = 1.6 * sin(T * 1.4 + i) + i, l = max(1.4, r * 0.5), w = l * (0.2 + 0.16 * abs(sin(T * 2 + i * 3))), g = S[i % 2]; g.moveTo(q[0] + l * cos(a), q[1] + l * sin(a)); g.ellipse(q[0], q[1], l, w, a, 0, tau); if (i % 6 === 0) lay(c, () => glow(c, q[0], q[1], l * 3.4, '#bfe6ff', 0.5 * (o.a ?? 1))); }
    c.save(); c.globalAlpha *= o.a ?? 1; c.fillStyle = '#ffffff'; c.fill(S[0]); c.fillStyle = '#d3e6fa'; c.fill(S[1]); c.restore(); near.sort((a, b1) => b1[0] - a[0]); for (const [, p, i] of near) feather(c, P, { at: p, R: rocking(T, i), s: big * (0.6 + 0.8 * noise(i + 3)), hot: 0.6 });
  }
  // ==== Inside the tower: open halls, one above the other, with arcades to the evening sky. ====
  const HR = 640, HO = 900, LV = 700, NL = 7;
  const hallM = lazy(() => { const st = STONE(), inn = mats.paint('#f2f5fa', { spec: 0.25 }), g = GOLD(), sm = SEAM(), a = PI / 8, q = (r, an, y) => [r * sin(an), y, r * cos(an)], quad = (V, m) => { const n = norm(cross(sub(V[2], V[0]), sub(V[1], V[0]))); return { V, F: [{ v: [0, 1, 2, 3], n, m }] }; }, two = (V, m) => { const n = norm(cross(sub(V[2], V[0]), sub(V[1], V[0]))); return { V, F: [{ v: [0, 1, 2, 3], n, m }, { v: [3, 2, 1, 0], n: mul3(n, -1), m }] }; };
    const floor1 = join(two([q(HR, -a, 0), q(HR, a, 0), q(HO, a, 0), q(HO, -a, 0)], inn), two([q(HR, -a, -46), q(HR, a, -46), q(HO, a, -46), q(HO, -a, -46)], st), over(two([q(HR, -a, -46), q(HR, a, -46), q(HR, a, 6), q(HR, -a, 6)], st), 2), over(two([q(HR - 3, -a, -14), q(HR - 3, a, -14), q(HR - 3, a, 10), q(HR - 3, -a, 10)], g), 5), over(two([q(HR - 4, -a * 0.8, -34), q(HR - 4, a * 0.8, -34), q(HR - 4, a * 0.8, -29), q(HR - 4, -a * 0.8, -29)], sm), 7));
    const n = LITE ? 6 : 9, arch = list(n, i => { const u0 = i / n, u1 = (i + 1) / n, y = u => LV - 150 + 92 * sqrt(max(0, 1 - (2 * u - 1) ** 2)), an = u => lerp(-a, a, u), r = 850; return two([q(r, an(u0), y(u0)), q(r, an(u1), y(u1)), q(r, an(u1), LV - 46), q(r, an(u0), LV - 46)], st); });
    const rail = over(two([q(HR + 14, -a, 70), q(HR + 14, a, 70), q(HR + 14, a, 82), q(HR + 14, -a, 82)], g), 1), posts = list(LITE ? 3 : 5, i => { const an = lerp(-a, a, (i + 0.5) / (LITE ? 3 : 5)); return move(stand(9, 70, 9, st, [0, 0, 0]), { at: q(HR + 16, an, 0) }); });
    return { ring: join(floor1, ...arch, rail, ...posts), col: join(lathe0([[0, 0], [52, 0], [52, 24], [34, 40], [30, 90], [28, LV - 190], [38, LV - 160], [56, LV - 140], [56, LV - 46]], less(10, 7), st), over(lathe0([[35, 88], [38, 92], [38, 104], [34, 108]], less(10, 7), g), 3), over(lathe0([[33, LV - 206], [37, LV - 202], [37, LV - 190], [33, LV - 186]], less(10, 7), g), 3)) }; });
  // The floor of the lowest hall: the key's wings in gold, and five lights for the five of them.
  const floorPic = lazy(() => texture(512, 512, (c, w) => { const m = w / 2; c.translate(m, m); c.fillStyle = fade(c, -m, -m, m, m, '#f7f9fc', '#dfe6ef', '#c3cedd'); c.fillRect(-m, -m, w, w); c.strokeStyle = '#c99a3c'; for (const [r, l] of [[236, 7], [222, 2], [150, 3]]) { c.lineWidth = l; c.beginPath(); c.arc(0, 0, r, 0, tau); c.stroke(); } for (let i = 0; i < 24; i++) { c.save(); c.rotate(i / 24 * tau); c.fillStyle = i % 2 ? '#9fc4dc' : '#e2c27a'; c.beginPath(); c.moveTo(0, -216); c.lineTo(13, -186); c.lineTo(0, -158); c.lineTo(-13, -186); c.fill(); c.restore(); }
    const Q = plumes({ at: [0, 0, 0], R: turn(0, 0, 0), s: 118, side: 1, curl: 0, wag: 0 }, 0); for (const sd of sides) for (const q of [...Q].sort((a, b1) => a.f.row - b1.f.row)) { c.beginPath(); for (const e of sides) for (let i = 0; i <= 6; i++) { const u = e < 0 ? i / 6 : 1 - i / 6, p = quill(q, u, e); c[e < 0 && !i ? 'moveTo' : 'lineTo'](sd * (12 + p[0] * 0.92), 24 - p[1]); } c.closePath(); c.fillStyle = q.f.row % 2 ? '#f3d27a' : '#3ba7cf'; c.fill(); c.strokeStyle = '#8a6a26'; c.lineWidth = 1; c.stroke(); }
    ['#2a2c34', '#f2c62e', '#e8383a', '#f08ab8', '#3a7ae0'].forEach((k, i) => { const x = (i - 2) * 44, y = 104 - abs(i - 2) * 6; c.fillStyle = '#c99a3c'; c.beginPath(); c.arc(x, y, 17, 0, tau); c.fill(); c.fillStyle = k; c.beginPath(); c.arc(x, y, 12.5, 0, tau); c.fill(); c.fillStyle = rgba(white, 0.6); c.beginPath(); c.arc(x - 4, y - 5, 3.6, 0, tau); c.fill(); }); }));
  SOON.push(hallM, floorPic);
  const ringM = lazy(() => tube0(list(LITE ? 14 : 22, i => [cos(i / (LITE ? 14 : 22) * tau), 0, sin(i / (LITE ? 14 : 22) * tau)]), 0.045, LITE ? 4 : 5, GOLD(), { closed: true })); SOON.push(ringM);
  const BREAK = 36.2;
  const fall0 = route([[0, [3420]], [4, [3110]], [6, [2935]], [9, [2700]], [14, [2010]], [18, [1420]], [22, [760]], [31, [330]], [33, [205]], [34.6, [120]], [35.4, [104]], [36.4, [170]], [38.6, [520]]]);
  const featherIn = T => { const y = fall0(T)[0], calm = 1 - rise(T, 32.5, 34.6); return [(4 < T && T < 7 ? 1 : 1) * 120 * sin(T * 0.83 + 0.8) * (0.35 + 0.65 * rise(abs(y - 2935), 40, 500)) * calm + 260 * rise(T, 36.6, 38.6), y, 70 * sin(T * 0.61) * calm - 420 * rise(T, 36.6, 38.6)]; };
  const CAPY = 2930;
  function hall(b, c, T, X, Y) {
    const F = featherIn(T), an = T < 9 ? 0.4 + 0.09 * T : T < 24 ? 1.2 + 0.15 * (T - 9) : 0, sh = T > 34.9 && T < 38.6 ? 7 * rise(T, 34.9, 36.4) : 0, jx = sh * sin(T * 37), jy = sh * sin(T * 43 + 1);
    const P = T < 9 ? (() => { const r = lerp(150, 330, rise(T, 0.5, 8.6)); return aim([F[0] + r * sin(an) * -1, F[1] + lerp(-10, 70, rise(T, 1, 8)), F[2] - r * cos(an)], [F[0] * 0.8 + lerp(6, 0, rise(T, 0, 4)), F[1] + lerp(0, -10, rise(T, 1, 8)), F[2] * 0.8], 0.05 * sin(T * 0.4), { f: 900, near: 12 }); })()
      : T < 24 ? aim([-520 * sin(an), F[1] + lerp(260, 120, rise(T, 9, 20)), -520 * cos(an)], [F[0] * 0.6 + 40 * sin(an), F[1] - lerp(250, 60, rise(T, 9, 21)), F[2] * 0.6 + 60 * cos(an)], 0.08 * sin(T * 0.5), { f: 720, near: 12 })
        : aim([-400 + 8 * (T - 31) + jx, 84 + jy, -610 + 10 * (T - 31)], [F[0] * 0.5, lerp(210, 250, rise(T, 33, 36)), 0], 0.04 * rise(T, 35, 37) * sin(T * 3), { f: 800, near: 12 });
    const fade1 = rise(T, 34.8, 36), hz = P.proj([P.pos[0] + 1e6 * sin(P.yaw), P.pos[1], P.pos[2] + 1e6 * cos(P.yaw)]), hy = hz ? hz[1] : 0;
    b.fillStyle = fade(b, 0, hy - 1300, 0, hy + 500, tint('#5a78c8', '#1a1c40', fade1), tint('#ffc89a', '#6a4a72', fade1), tint('#ffe9c4', '#a0748a', fade1)); b.fillRect(-X - 9, -Y - 9, 2 * X + 18, 2 * Y + 18);
    misted('hallsky', b, 5, g => { for (let i = 0; i < 34; i++) { const a = i / 34 * tau + T * 0.01, p = P.proj([4200 * sin(a), P.pos[1] - 700 + 520 * noise(i + 3) + 900 * (i % 3 === 0), 4200 * cos(a)]); if (p) billow(g, duskPuffs()[i % 3], p[0], p[1], (560 + 420 * noise(i)) * P.f / p[2], 0.6, i); } });
    lay(b, () => spot(b, P, [3600 * sin(1.1), P.pos[1] + 420, 3600 * cos(1.1)], 2300, '#ffdca0', 0.55 * (1 - 0.8 * fade1)));
    const L = lamps({ sun: { dir: norm([0.89, 0.32, 0.45]), col: '#ffdcb0', power: 1 - 0.7 * fade1 }, sky: tint('#cfd8f8', '#4a4a7a', fade1), ground: tint('#ffd8b4', '#5a4a6a', fade1), amb: 0.5 - 0.14 * fade1, rim: '#ffffff', haze: [tint('#ffe2c2', '#7a5a80', fade1), 1100, 5200, 0.42], points: [{ at: [0, CAPY, 0], col: '#fff0c8', power: 0.9, reach: 500 }, { at: [0, 60, 0], col: '#a8ecff', power: 0.7, reach: 700 }] }), B = beams(L, P.pos), items = [], M = hallM(), u = max(0, T - BREAK);
    for (let l = 0; l < NL; l++) { const y0 = l * LV; if (abs(y0 + LV / 2 - P.pos[1]) > 3300) continue; for (let i = 0; i < 8; i++) { const a = i * PI / 4, a2 = a + PI / 8, k1 = noise(l * 8 + i), go1 = u > 0 ? max(0, u - 0.5 * k1 - (l ? 0 : 0.15)) : 0, out = 560 * go1 * go1 + 170 * go1, dy = -330 * go1 * go1 * (0.4 + k1), spin = go1 * (0.6 + k1);
      const m1 = [870 * sin(a), y0, 870 * cos(a)], low1 = T > 31 && !l && hypot(780 * sin(a) + 400, 780 * cos(a) + 610) < 420; if (P.view(m1)[2] < -700) continue; // the camera stands where the lowest gallery would be
     
      if (!low1) items.push({ d: away(P, [780 * sin(a), y0, 780 * cos(a)]), draw: () => paint(faces(b, P, M.ring, { at: [out * sin(a), y0 + dy, out * cos(a)], R: go1 ? mul(turn(0, a, 0), turn(spin * 0.5, 0, 0)) : turn(0, a, 0) }, B)) });
      if (!low1 && !(T > 31 && !l && hypot(850 * sin(a2) + 400, 850 * cos(a2) + 610) < 420)) items.push({ d: away(P, [850 * sin(a2), y0 + 300, 850 * cos(a2)]), draw: () => paint(faces(b, P, M.col, { at: [(850 + out * 1.2) * sin(a2), y0 + dy * 1.2, (850 + out * 1.2) * cos(a2)], R: go1 ? mul(turn(0, a2, 0), turn(spin, 0, spin * 0.4)) : turn(0, a2, 0) }, B)) }); } }
    // light through the arcades, across the hall
    const rays = 1 - fade1; if (rays > 0.02) for (let l = 0; l < NL; l++) for (let i = 0; i < 3; i++) { const a = 1.1 + (i - 1) * PI / 4, y0 = l * LV + 420, A = [840 * sin(a), y0, 840 * cos(a)], d = norm([-0.89, -0.36, -0.45]), Z = add(A, d, 1300), w = 120; const zs = [add(A, [0, w, 0]), add(Z, [0, w * 1.4, 0]), add(Z, [0, -w * 1.4, 0]), add(A, [0, -w * 1.6, 0])].map(p => P.view(p)[2]), near1 = (1 - rise(abs(y0 - P.pos[1]), 800, 1390)) * unit((min(...zs) - 14) / 350); if (near1 < 0.01) continue; items.push({ d: away(P, mid(A, Z, 0.5)), draw: () => { const qs = [add(A, [0, w, 0]), add(Z, [0, w * 1.4, 0]), add(Z, [0, -w * 1.4, 0]), add(A, [0, -w * 1.6, 0])].map(p => P.proj(p)); if (qs.every(Boolean)) lay(b, () => poly(b, qs, fade(b, qs[0][0], qs[0][1], qs[1][0], qs[1][1], rgba('#ffe0ac', 0.15 * rays * near1), rgba('#ffe6c0', 0.07 * rays * near1), rgba('#ffe6c0', 0)))); } }); }
    // the ground floor
    if (T > 9) items.push({ d: 1e4, draw: () => { flat(b, P, [[-890, -3, -890], [890, -3, -890], [890, -3, 890], [-890, -3, 890]].map(([x, y, z]) => [x * 0.9, y, z * 0.9]), tint('#dfe6ef', '#4a4668', fade1)); sheet(b, P, (p, q) => [(p - 0.5) * 1290, -1, (0.5 - q) * 1290], floorPic(), { nu: LITE ? 8 : 12, nv: LITE ? 8 : 12 }); lay(b, () => { const g1 = 0.5 + 0.2 * sin(T * 1.2) - 0.45 * fade1; spot(b, P, [0, 10, 0], 620, '#a8ecff', g1); });
      if (T > 34.9) { const g2 = go(T, 34.9, 36.6); b.save(); b.lineCap = 'round'; for (let i = 0; i < 9; i++) { const a = i / 9 * tau + 0.3, pts = list(9, j => { const r = j * 95 * min(1, g2 * 1.6), a1 = a + 0.22 * (noise(i * 9 + j) - 0.5) * 2; return P.proj([r * sin(a1), 2, r * cos(a1)]); }).filter(Boolean); if (pts.length > 2) { line(b, pts, '#2a1c3a', 7); line(b, pts, rgba('#c8f4ff', 0.9), 2.4); } } b.restore(); } } });
    // the part, turning in the light where the feather passes
    for (const i of [0, 1]) { const s = i ? 1 : -1, a = 0.5 + T * 0.12, p = [s * 205 * cos(a * 0.3), CAPY + 14 * sin(T * 0.8 + i * 2), 40 * sin(a)]; if (T < 24) items.push(...capItems(b, P, { at: p, R: turn(0.2 * sin(T * 0.5 + i), s * (0.4 + T * 0.35), 0.12 * sin(T * 0.6)), s: 2.7, i, open: 0 }, B), { d: away(P, p) + 1, draw: () => { for (const [q, r1] of [[0, 78], [1, 92]]) paint(faces(b, P, ringM(), { at: p, R: turn(T * (0.5 + 0.2 * q) + i, T * 0.3 + q * 1.5 + i, 0.4 * q), scale: r1 }, B)); } }, { d: away(P, p) + 60, draw: () => lay(b, () => spot(b, P, p, 210, '#ffe6b0', 0.4)) }); }
    items.push({ d: away(P, F), draw: () => feather(b, P, { at: F, R: mul(turn(0, P.yaw, 0), turn(0.5 + 0.3 * sin(T * 0.9), 0.5 * sin(T * 0.7 + 1), 0.75 * sin(T * 0.83 + 2.2))), s: T < 24 ? 74 : 60, bend: 0.32, hot: T < 24 ? 0.55 : 0.8 }) });
    // stones thrown about as it goes
    if (u > 0) for (let i = 0; i < some(46, 0.6); i++) { const a = noise(i) * tau, v = 300 + 600 * noise(i + 3), p = [sin(a) * (420 + v * u), 60 + 700 * noise(i + 5) + 260 * u - 200 * u * u, cos(a) * (420 + v * u)]; items.push({ d: away(P, p), draw: () => paint(chip(b, P, p, 9 + 19 * noise(i + 8), T * 1.5, noise(i + 9), B)) }); }
    paint(items);
    // dust in the light: gold motes
    const S = new Path2D(); for (let i = 0; i < some(150, 0.7); i++) { const p = P.proj([(noise(i) * 2 - 1) * 620, ((noise(i + 1) * 1800 - T * 16 - P.pos[1]) % 1800 + 1800) % 1800 + P.pos[1] - 900, (noise(i + 2) * 2 - 1) * 620]); if (!p) continue; const r = min(5, (1.4 + 2.6 * noise(i + 4)) * P.f / p[2]); S.moveTo(p[0] + r, p[1]); S.arc(p[0], p[1], r, 0, tau); } lay(c, () => { c.fillStyle = rgba('#ffeec8', 0.5 * (1 - 0.6 * fade1)); c.fill(S); });
    if (T > 34.6 && T < 38.6) { const g = c.createRadialGradient(0, 0, 300, 0, 0, Y * 1.1); g.addColorStop(0, rgba('#0c0820', 0)); g.addColorStop(1, rgba('#0c0820', 0.7 * fade1)); c.fillStyle = g; c.fillRect(-X - 9, -Y - 9, 2 * X + 18, 2 * Y + 18); }
  }
  // ==== The third rescue: the whole city. 1 unit is 1 m. ====
  const S2 = 112, LANDC = 10.6;
  const CITY = lazy(() => { const o = [], sx = LITE ? 400 : 330, sz = LITE ? 430 : 350, nx = LITE ? 12 : 15, nz = LITE ? 17 : 21; for (let j = 0; j < nz; j++) for (let i = -nx; i <= nx; i++) { const k = noise(i * 7.3 + j * 3.1), z = -3100 + j * sz + 60 * k, x = i * sx + (j % 2) * 90 + 60 * (noise(i + j * 9) - 0.5); if (abs(x - river(z)) < 330 || k < 0.06) continue; const mid1 = Math.exp(-((x / 1500) ** 2 + ((z - 1700) / 1900) ** 2)); o.push({ x, z, w: sx * (0.5 + 0.28 * noise(i * 3 + j)), d: sz * (0.45 + 0.25 * noise(i + j * 5)), h: 90 + 190 * noise(i * 5 + j * 2) ** 1.5 + 470 * mid1 * noise(i * 9 + j * 4) ** 1.3, k: floor(noise(i * 2 + j * 11) * 6), roof: ['#34426a', '#2c3858', '#3c4a74'][floor(k * 50) % 3] }); } return o; });
  const river = z => 620 * sin(z * 0.00075 + 1.2) - 900;
  function cityFrom(b, P, T, k = {}) {
    const X1 = seen.x1, Y1 = seen.y1, hz = P.proj([P.pos[0] + 1e6 * sin(P.yaw), 0, P.pos[2] + 1e6 * cos(P.yaw)]), hy = hz ? hz[1] : -2 * Y1, gl = k.glow || 0;
    b.fillStyle = fade(b, 0, hy - 1500, 0, hy, '#1a2543', tint('#1b2a4c', '#4a6a94', gl * 0.5), tint('#4a5c86', '#9fc4e4', gl * 0.5)); b.fillRect(-X1 - 9, -Y1 - 9, 2 * X1 + 18, 2 * Y1 + 18);
    flat(b, P, [[-40000, 0, P.pos[2] - 3000], [40000, 0, P.pos[2] - 3000], [40000, 0, 60000], [-40000, 0, 60000]], (pts) => fade(b, 0, max(-Y1, hy), 0, Y1, '#3a4a74', '#1d2845', '#121a2e'));
    lay(b, () => { if (hy > -Y1 * 1.4) { b.save(); b.translate(0, hy + 10); b.scale(1, 0.24); glow(b, 0, 0, X1 * 2.6, '#ffb070', 0.5); b.restore(); } });
    // streets as threads of light, a river with the bridges over it, and the sea of small lights beyond
    const st = [new Path2D(), new Path2D()], thread = (a, d, i) => { const p = P.proj(a), q = P.proj(d); if (p && q) { st[i].moveTo(p[0], p[1]); st[i].lineTo(q[0], q[1]); } }; for (let i = -12; i <= 12; i++) { const x = i * 700 + 175; thread([x, 0, max(-3000, P.pos[2] + 200)], [x, 0, 5000], i & 1); } for (let j = 0; j < 10; j++) thread([-9000, 0, -2500 + j * 760], [9000, 0, -2500 + j * 760], j & 1);
    lay(b, () => { b.strokeStyle = rgba('#ffb45c', 0.26); b.lineWidth = 5; b.stroke(st[0]); b.strokeStyle = rgba('#ffcf8c', 0.4); b.lineWidth = 1.6; b.stroke(st[0]); b.strokeStyle = rgba('#ffd9a0', 0.32); b.lineWidth = 1.5; b.stroke(st[1]); });
    const A = [], C = []; for (let i = 0; i <= 25; i++) { const z = P.pos[2] - 1500 + i * 560, p = P.proj([river(z) - 210, 1, z]), q = P.proj([river(z) + 210, 1, z]); if (p && q) { A.push(p); C.unshift(q); } } if (A.length > 2) { poly(b, [...A, ...C], fade(b, 0, max(hy, -Y1), 0, Y1, '#6f8cb8', '#2c4068', '#16233f')); } for (const z of [-1500, 300, 1900, 3600]) { const p = P.proj([river(z) - 230, 26, z]), q = P.proj([river(z) + 230, 26, z]); if (p && q) { line(b, [p, q], '#59698c', max(1, 22 * P.f / p[2])); lay(b, () => { for (let i = 0; i <= 6; i++) glow(b, lerp(p[0], q[0], i / 6), lerp(p[1], q[1], i / 6) - 3, max(3, 34 * P.f / p[2]), '#ffd9a0', 0.8); }); } }
    const D = [new Path2D(), new Path2D(), new Path2D()]; for (let i = 0; i < some(1100, 0.6); i++) { const z = 3000 + 15000 * noise(i * 1.3) ** 2, x = (noise(i * 2.1 + 5) * 2 - 1) * (4000 + z * 0.8), p = P.proj([x, 30, z]); if (!p || abs(p[0]) > X1) continue; const r = clamp(14 * P.f / p[2], 0.9, 3); D[i % 3].rect(p[0], p[1], r, r); } ['#ffc67a', '#ffe8c4', '#a8c8ff'].forEach((col, i) => { b.fillStyle = rgba(col, 0.75); b.fill(D[i]); });
    // cars on the threads
    lay(b, () => { b.fillStyle = '#fff0c8'; for (let i = 0; i < some(60, 0.6); i++) { const l = floor(noise(i) * 25) - 12, z = ((noise(i + 3) * 9000 + (i % 2 ? 1 : -1) * T * 60) % 9000 + 9000) % 9000 - 2500, p = P.proj([l * 700 + 175 + (i % 2 ? 14 : -14), 6, z]); if (p) b.fillRect(p[0] - 1.2, p[1] - 1, clamp(16 * P.f / p[2], 1.6, 6), 2); } });
    const L = CITY().map(s => ({ s, v: P.view([s.x, s.h / 2, s.z]) })).filter(q => q.v[2] > 60 && !(k.clear && hypot(q.s.x - k.clear[0], q.s.z - k.clear[1]) < k.clear[2]) && abs(q.v[0]) < q.v[2] * X1 / P.f + 300).sort((p, q) => q.v[2] - p.v[2]); if (k.items) k.items.sort((p, q) => q.z - p.z);
    let i = 0; const its = k.items || []; for (const q of L) { while (i < its.length && its[i].z > q.v[2]) its[i++].draw(); cityBox(b, P, q.s, ['#3a4c78', clamp((q.v[2] - 1500) / 9000, 0, 0.6)]); } while (i < its.length) its[i++].draw();
  }
  // The lid of cloud over the city, seen from below; hole: how far it is torn open round x, z.
  function lid(b, P, T, k) { misted('lid', b, 4, g => { const o = []; for (let i = 0; i < (LITE ? 95 : 140); i++) { const a = noise(i * 1.7) * tau, r = 6500 * sqrt(noise(i * 2.3 + 1)), hole = k.hole || 0; let x = r * cos(a), z = 1800 + r * sin(a), y = (k.y || 3100) + 260 * noise(i + 4); const d = hypot(x, z - 1800) || 1; if (d < hole + 200) { const e = (hole + 200) / d; x *= e; z = 1800 + (z - 1800) * e; y -= 160; } const v = P.view([x + 30 * T, y, z]); if (v[2] > 200) o.push([v, 900 + 620 * noise(i + 6), i % 3, d]); } o.sort((p, q) => q[0][2] - p[0][2]); for (const [v, s1, q, d] of o) { const s = P.screen(v), r = s1 * P.f / v[2]; if (abs(s[0]) > seen.x1 + r || s[1] < seen.y0 - r || s[1] > seen.y1 + r) continue; billow(g, nightPuffs()[q], s[0], s[1], r, 0.62 * min(1, (v[2] - 200) / 900), q); if (k.lit && d < 2600) { g.save(); g.globalAlpha = k.lit * (1 - d / 2600); billow(g, duskPuffs()[q], s[0], s[1], r, 0.7, q); g.restore(); } } }); }
  // The biggest piece: a third of the tower, with its crown on it.
  function bigItems(b, P, at, T, B) { const R0 = turn(0.1 + 0.02 * sin(T * 0.4), 0.35 + 0.02 * T, 0.13 + 0.015 * sin(T * 0.5)), S = 2.05, off = [[0, 0, 0, 0], [40, DH * 0.98, 20, 1]]; return [...off.map(([x, y, z, i]) => { const p = at3(at, R0, S, [x, y, z]); return { p, draw: () => paint(faces(b, P, i ? drumM() : torn[0](), { at: p, R: mul(R0, turn(0.04 * i, i * 0.7, 0.05 * i)), scale: S }, B)) }; }), { p: at3(at, R0, S, [40, DH * 2, 20]), draw: () => paint(faces(b, P, crownM(), { at: at3(at, R0, S, [44, DH * 1.96, 20]), R: mul(R0, turn(0.04, 0.2, 0.05)), scale: S * 0.9 }, B)) }]; }
  const wingC = (t, sd) => { const u = t - LANDC, dip = u > 0 ? 230 * (1 - Math.exp(-u * 1.5) * cos(u * 1.7)) : 0, up1 = rise(t, 18.6, 21.6), beat = sin(PI * go(t, 18.4, 20.6)); return { at: [sd * 90, 620 - dip * 0.55 + 900 * up1, 1950], R: turn(0, -sd * 0.12, sd * (0.05 + 0.1 * dip / 230 - 0.3 * beat)), s: 2350, side: sd, open: lerp(0.3, 1, rise(t, 6.6, 10.4)), curl: 0.42 + 0.2 * dip / 230, wag: 0.7 }; };
  const bigAt = t => { const u = t - LANDC, y = u < 0 ? lerp(1010, 3900, (1 - go(t, -1, LANDC)) ** 1.5) : 1010 - 150 * (1 - Math.exp(-u * 1.5) * cos(u * 1.7)); return [0, y + 2900 * go(t, 18.7, 23) ** 2, 1900]; };
  const LM = lazy(() => lamps({ sun: { dir: [-0.4, 0.5, -0.7], col: '#a8c4f4', power: 0.75 }, sky: '#5a74b0', ground: '#c08a5c', amb: 0.42, rim: '#cfe6ff', haze: ['#3a4c78', 3500, 16000, 0.4], points: [{ at: [0, 1300, 300], col: '#dff0ff', power: 0.8, reach: 2600 }] }));
  function cityScene(b, c, t, X, Y) {
    const wide = t < 13, q = route([[-1, [-700, 1900, -3500, 0, 2150, 1800]], [3.5, [-460, 1700, -3500, 0, 1900, 1800]], [7.5, [-160, 1120, -3560, 0, 1330, 1800]], [13, [90, 860, -3420, 0, 1270, 1800]]])(min(t, 13)), P = wide ? aim([q[0], q[1], q[2]], [q[3], q[4], q[5]], 0, { f: 740, near: 60 }) : (() => { const p = route([[17, [330, 300, 60, 30, 1230, 1900]], [19, [310, 310, 90, 20, 1420, 1900]], [23, [270, 330, 130, 0, 2600, 1900]]])(t); return aim([p[0], p[1], p[2]], [p[3], p[4], p[5]], 0.03, { f: 540, near: 40 }); })();
    const B = beams(LM(), P.pos), at = bigAt(t), Ws = sides.map(s => wingC(t, s)), on = t > 6.2 && t < 23.4, Q = on ? Ws.map(w => plumes(w, t)) : [], open1 = rise(t, 0, 5) * 900 + 500 * rise(t, 19.5, 22), lit1 = 0.25 + 0.5 * rise(t, 18.6, 22);
    const parts1 = bigItems(b, P, at, t, B), piece = [{ z: P.view(at)[2], draw: () => (P.pos[1] < at[1] ? [...parts1].reverse() : parts1).forEach(o => o.draw()) }];
    cityFrom(b, P, t, { items: !wide || at[1] < 2500 ? piece : [], glow: rise(t, 19, 22), clear: wide ? null : [310, 60, 520] }); lay(b, () => { const p = P.proj([0, 3300, 1900]); if (p) glow(b, p[0], p[1], 1500 * P.f / p[2] * 1.4, '#9fd0ff', 0.3 + 0.3 * lit1); });
    if (wide && at[1] >= 2500) piece.sort((p, q2) => q2.z - p.z).forEach(o => o.draw()); lid(b, P, t, { hole: open1, lit: lit1 });
    // its shadow and its light on the roofs
    const g0 = P.proj([0, 0, 1900]); if (g0) { b.save(); b.translate(g0[0], g0[1]); b.scale(1, 0.32); const r = 2600 * P.f / g0[2] * (0.5 + 0.5 * rise(t, 1, 9)); glow(b, 0, 0, r, '#04070f', 0.5 * rise(t, 0.5, 8) * (1 - rise(t, 19, 22))); b.restore(); }
    const Rf = on && t > 7.5 ? Q.flatMap(q2 => roof(q2)) : null, fw = P.f / 2;
    rainfall(c, P, t, { n: wide ? 1100 : 800, box: [3600, 9000], top: 3300, low: 0, v: 2600, len: wide ? 170 : 120, col: '#a8c4e4', a: 1, near: 300, dry: Rf && t < 21 ? (x, y, z) => abs(z - 1900) < 1000 && Rf.some(p => abs(p[0] - x) < 130 && y < p[1]) : null });
    const m = P.proj([0, 1000, 1900]); if (m && on) { c.save(); glow(c, m[0], m[1], 900, '#060b18', 0.34 * rise(t, 6.6, 9) * (1 - rise(t, 21, 23))); c.restore(); }
    for (let i = 0; i < Q.length; i++) { const lit = c.createLinearGradient(0, Y * 0.5, 0, -Y * 0.5); lit.addColorStop(0, '#ffdcae'); lit.addColorStop(0.4, '#eaf5ff'); lit.addColorStop(1, '#a8d4ff'); wingRain(c, P, Q[i], Ws[i], t, { t0: 6.4, late: 3, t1: 21.4, n: 1150, lit, drop: wide ? 11 : 9, seed: 7 + i * 61, v: 3400, fall: 0.75, floor: 0, film: '#a8d0f4', g: 1500 }); }
    for (const s of sides) thrown(c, P, [s * 620, 1420, 1850], (t - LANDC) * 0.55, 260, 1500, '#eaf5ff', 12);
    if (!wide && t < 18.6) { const v = rise(t, 17.4, 18); if (v < 1) { c.fillStyle = rgba('#0a1122', 0); } }
  }
  // Down in the lane, meanwhile: the rain simply stops. Nobody looks up.
  function hush(b, c, t, X, Y) {
    const u = t - 13, P = aim([-24 + 5 * u, 24, 620 + 8 * u], [66, 176, 1000], 0, { f: 800, near: 10 }), f = feather1(28), up1 = rise(u, 2.6, 4.4);
    lane(b, P, t + 40, X, Y, { sign: signNow(28), nap: 0, yawn: 0, crowd: [passer(OTHERS()[1], 'b', -60, 1500, 120, 3000, 80, u + 1, 2)], extra: (items) => { const at = add(f.at, [20 * sin(u * 2) * up1, 150 * up1 * up1, 0]); items.push({ d: away(P, at), draw: () => { lay(b, () => spot(b, P, [at[0], 0, at[2]], 70, '#bfe8ff', 0.7)); feather(b, P, { ...f, at, s: 62, hot: 1, R: turn(0.12, 0.62, 0.24) }); } }); } });
    const a = 1 - rise(u, 0.1, 0.9); if (a > 0.02) { c.save(); c.globalAlpha = a; splashes(b, P, t, 160 * a, -HW, HW, P.pos[2] + 50, 2300); rainfall(c, P, t, { n: 700, box: [760, 2500], top: 1300 * a + 2, low: 0, v: 1500, len: 62, col: '#a8c4e4', a }); c.restore(); }
    // what is left: single drops from the awning and the wires, each with its ring
    for (let i = 0; i < 7; i++) { const per = 1.1 + noise(i), q = u / per + noise(i + 3), k = floor(q), v = (q - k) * per, x = [336, 338, 60, -120, 210, -240, 130][i], y = [280, 281, 690, 640, 700, 660, 720][i], z = [900, 1090, 1400, 800, 760, 1150, 1000][i], d = 490 * v * v; if (d < y) { const p = P.proj([x, y - d, z]), p2 = P.proj([x, y - d + 8 + d * 0.08, z]); if (p && p2) lay(c, () => line(c, [p, p2], rgba('#e4f2ff', 0.9), 2.6)); } else { const e = v - sqrt(y / 490), p = P.proj([x, 0, z]); if (p && e < 0.9) { const w = 60 * e * P.f / p[2]; lay(c, () => { c.strokeStyle = rgba('#cfe6ff', 0.7 * (1 - e / 0.9)); c.lineWidth = 1.6; c.beginPath(); c.ellipse(p[0], p[1], w, w * 0.28, 0, 0, tau); c.ellipse(p[0], p[1], w * 0.55, w * 0.15, 0, 0, tau); c.stroke(); }); } } }
  }
  // ==== The outside of the tower: whole, broken, and coming down. ====
  // The shadow above the clouds: hulls with legs, never seen plainly, sliding over the light.
  const HULL = [[0, -1], [0.3, -0.86], [0.5, -0.5], [1.05, -0.62], [0.62, -0.3], [0.62, 0], [1.3, 0.1], [0.62, 0.22], [0.52, 0.5], [0.98, 0.95], [0.36, 0.72], [0.2, 0.95], [0.12, 1.35], [0, 1.02]];
  function shades(g, P, T, a) { if (a <= 0.01) return; for (const [x, z, s, d] of [[-300, 3200, 2300, 0], [-3600, 5200, 1100, 1], [3300, 5600, 1250, 2], [1500, 7600, 900, 3]]) { const u = T - 26 - d * 0.7, at = [x + 90 * sin(d + T * 0.2), 4300 + d * 260, z + 5200 * (1 - rise(u, -4, 5))]; for (const k of [1.14, 1.05, 0.95]) { const pts = []; for (const sd of [1, -1]) for (const [px1, pz] of sd > 0 ? HULL : [...HULL].reverse()) { const q = P.proj([at[0] + sd * px1 * s * k, at[1] + 60 * px1, at[2] + pz * s * k]); if (!q) return; pts.push(q); } poly(g, pts, rgba('#140a26', 0.3 * a)); } } }
  const TB = 38; // the tower comes apart
  function towerOut(b, c, T, X, Y) {
    const whole = T < 31, u = T - TB, dark = rise(T, 25.5, 30);
    const q = whole ? route([[21, [-2100, 500, -3100, 0, 1100, 0]], [26, [-1200, 760, -3500, 0, 1900, 0]], [31, [-600, 640, -3500, 0, 2200, 0]]])(T) : route([[37.5, [-1300, 1500, -3500, 0, 1650, 0]], [40, [-1000, 1300, -3300, 0, 1500, 0]], [43.6, [-700, 700, -2700, 60, 350, 0]]])(T);
    const P = aim([q[0], q[1], q[2]], [q[3], q[4], q[5]], 0.02 * sin(T), { f: 860, near: 40 }), n = 9, cut = 3;
    const drums = i => { const at0 = [0, -500 + i * DH, 0]; if (whole || i < cut) return { at: at0, torn: !whole && i === cut - 1 ? 1 : null, R: turn(0, i * 0.39, 0) }; const k = noise(i * 3 + 1), v = max(0, u - 0.25 * k - 0.12 * (n - i)), a = i * 2.4, o = 250 * v + 90 * v * v; return { at: [o * cos(a), at0[1] + 60 * v - 170 * v * v, o * sin(a) * 0.8 - 160 * v], R: turn(v * (0.35 + 0.3 * k), i * 0.39 + 0.3 * v, v * (k - 0.5) * 1.1), torn: v > 0 ? i : null }; };
    heavens(b, c, P, T, { sky: ['dusk', 'night', whole ? 0 : rise(T, 38, 43) * 0.75], sun: [-5200, 1300, 9000, '#ffcf90', 74], light: [-0.7, 0.4, 0.1 - 0.5], dark: dark * (whole ? 0.75 : 0.8), n, drums, sea: 0, points: [{ at: [0, 1500, -500], col: '#bfeeff', power: whole ? 0.4 : 0.9, reach: 1500 }],
      high: g => { misted('shades', g, 13, m => shades(m, P, T, dark)); misted('high', g, 5, m => { for (let i = 0; i < 30; i++) { const p = P.proj([(noise(i) * 2 - 1) * 8000 + 40 * T, 3900 + 700 * noise(i + 2), 1200 + 8000 * noise(i + 5)]); if (p) billow(m, duskPuffs()[i % 3], p[0], p[1], 1150 * P.f / p[2], 0.42, i); } }); },
      items: (items, B) => {
        const v = whole ? 0 : max(0, u), cr = [120 * v, 2470 + 120 * v - 150 * v * v, -200 * v]; items.push({ d: away(P, cr), draw: () => paint(faces(b, P, crownM(), { at: cr, R: turn(-0.18 * v, 0.2 * v, 0.22 * v) }, B)) });
        // the bridge of light
        const br = whole ? 1 : 1 - rise(u, -0.4, 0.3); if (br > 0.01) items.push({ d: away(P, [0, 2800, 0]) + 400, draw: () => { const p0 = P.proj([0, 2650, 0]), p1 = P.proj([0, 9000, 1500]); if (!p0 || !p1) return; lay(b, () => { for (const [w, a, col] of [[330, 0.16, '#bfeaff'], [170, 0.24, '#fff0cc'], [60, 0.5, '#ffffff']]) { const w0 = w * P.f / p0[2], w1 = w * 2.4 * P.f / p1[2]; poly(b, [[p0[0] - w0, p0[1]], [p0[0] + w0, p0[1]], [p1[0] + w1, p1[1]], [p1[0] - w1, p1[1]]], fade(b, p0[0], p0[1], p1[0], p1[1], rgba(col, a * br * (1 - 0.5 * dark)), rgba(col, a * 0.7 * br * (1 - 0.6 * dark)), rgba(col, 0))); } spot(b, P, [0, 2900, 0], 900, '#fff2d0', 0.5 * br); }); } });
        if (!whole && u > 0) for (let i = 0; i < some(90, 0.6); i++) { const a = noise(i) * tau, w = 200 + 900 * noise(i + 3), h = 500 + 2000 * noise(i + 5), p = [sin(a) * (200 + w * u), h + (300 * noise(i + 6) - 60) * u - 240 * u * u, cos(a) * (200 + w * u) - 200 * u]; items.push({ d: away(P, p), draw: () => paint(chip(b, P, p, 26 + 60 * noise(i + 8) ** 2, T * 1.3, noise(i + 9), B)) }); }
        if (!whole) { const f = [120 + 40 * sin(T * 2), 1500 - 60 * u - 60 * u * u, -900 - 260 * u]; items.push({ d: away(P, f), draw: () => feather(b, P, { at: f, R: rocking(T, 1), s: 120, hot: 1 }) }); }
      } });
    if (!whole) { const m = P.proj([0, 1500, 0]); if (m && u > -0.3 && u < 2.4) lay(c, () => { const e = go(u, -0.3, 2.4); c.strokeStyle = rgba('#d8f4ff', 0.5 * (1 - e)); c.lineWidth = 26 * (1 - e) + 2; c.beginPath(); c.ellipse(m[0], m[1], 1100 * sqrt(e), 330 * sqrt(e), -0.1, 0, tau); c.stroke(); glow(c, m[0], m[1], 700, '#cfeeff', 0.5 * (1 - e) ** 2 * rise(u, -0.3, 0.1)); }); }
  }
  // Falling with it: through the cloud, and out over the sleeping city into the rain.
  function plunge(b, c, T, X, Y) {
    const t = T - 43.6, out = rise(t, 2.6, 4), y = 4700 - 250 * t - 8 * t * t, P = aim([-200 + 40 * t, y, -1500 + 60 * t], [60 * sin(t * 0.3), lerp(y - 1500, 0, rise(t, 2, 7)), 1300], 0.12 * sin(t * 0.55), { f: 760, near: 30 }), B = beams(LM(), P.pos);
    if (out > 0) cityFrom(b, P, T); else { b.fillStyle = '#33456c'; b.fillRect(-X - 9, -Y - 9, 2 * X + 18, 2 * Y + 18); }
    // cloud rushing up past us, thinning as we come out under it
    const thick = 1 - rise(t, 2.8, 5.2); if (thick > 0.01) { b.fillStyle = rgba('#3c4f78', 0.85 * (1 - out)); b.fillRect(-X - 9, -Y - 9, 2 * X + 18, 2 * Y + 18); misted('rush', b, 5, g => { for (let i = 0; i < 40; i++) { const v = frac(noise(i) + t * (0.34 + 0.2 * noise(i + 3))), z = 500 + 2600 * noise(i + 5), s = P.f / z, x = (noise(i + 7) * 2 - 1) * X * 1.5, yy = lerp(Y * 1.6, -Y * 1.6, v); billow(g, (i % 4 ? nightPuffs : moonPuffs)()[i % 3], x, yy, 520 * s + 130, 0.6 * thick, i); } }); }
    // the pieces fall with us, each its own way: drums, stones, the two caps and the feather
    const fr = [sin(P.yaw), 0, cos(P.yaw)], items = [], here = (x, dy, z) => [P.pos[0] + x, P.pos[1] + dy, P.pos[2] + z], go3 = 90 * max(0, t - 4) ** 1.7;
    for (let i = 0; i < 5; i++) { const p = here([-620, 700, -900, 480, 60][i] * (1 + 0.1 * t), [-900, -1500, -2300, -2900, -2100][i] - go3 * (0.6 + 0.3 * noise(i)) + 60 * sin(t + i), [1500, 2100, 2900, 3300, 2500][i]); p[1] = p[1] > 700 ? p[1] : 260 + 440 * Math.exp((p[1] - 700) / 440); items.push({ d: away(P, p), draw: () => paint(faces(b, P, torn[i % 3](), { at: p, R: turn(T * (0.3 + 0.1 * i), i + T * 0.2, T * 0.24), scale: i === 4 ? 1.5 : 0.7 }, B)) }); }
    for (let i = 0; i < some(70, 0.6); i++) { const z = 500 + 3200 * noise(i + 2), p = here((noise(i) * 2 - 1) * z * 0.9, -z * (0.25 + 0.9 * noise(i + 4)) - go3 * noise(i + 5) + 40 * sin(T + i), z); p[1] = p[1] > 700 ? p[1] : 260 + 440 * Math.exp((p[1] - 700) / 440); items.push({ d: away(P, p), draw: () => paint(chip(b, P, p, 12 + 34 * noise(i + 8) ** 2, T * 1.8, noise(i + 9), B)) }); }
    for (const i of [0, 1]) { const s = i ? 1 : -1, p = here(s * (105 + 10 * sin(T + i)) - 30, -190 - 20 * t - go3 * 0.5, 430 + 30 * i); items.push(...capItems(b, P, { at: p, R: turn(T * 0.9 + i, T * 0.7, T * 0.5 * s), s: 1.7, i, open: 0 }, B), { d: away(P, p) + 30, draw: () => lay(b, () => spot(b, P, p, 110, '#ffe6b0', 0.4)) }); }
    const f = here(36 * sin(T * 1.3), -120 - 14 * t + 12 * sin(T * 2), 330); items.push({ d: away(P, f), draw: () => feather(b, P, { at: f, R: mul(turn(-0.6, P.yaw, 0), turn(0.3 * sin(T * 1.7), 0.5 * sin(T * 1.1), 0.9 * sin(T * 1.3))), s: 84, hot: 0.8 }) });
    paint(items); const S = new Path2D(), r = rise(t, 3, 4.6); // the rain falls with us, a little faster
    if (r > 0) { for (let i = 0; i < some(260, 0.7); i++) { const a = noise(i) * tau, v = frac(noise(i + 3) + t * (0.7 + 0.5 * noise(i + 5))), z0 = 260 + 1500 * noise(i + 7), rr = 60 + 760 * noise(i + 9), p = here(cos(a) * rr, 700 - 2600 * v, z0 + sin(a) * rr * 0.4), A = P.proj(p), C = P.proj([p[0], p[1] + 90, p[2]]); if (A && C) { S.moveTo(A[0], A[1]); S.lineTo(C[0], C[1]); } } lay(c, () => { c.strokeStyle = rgba('#b8d2f0', 0.42 * r); c.lineWidth = 1.7; c.stroke(S); }); }
  }

  // ==== The tower is rebuilt (seconds into this scene, S3 on), and the morning (S4 on). ====
  // The robot waits on the broken stump. Feathers carry the caught pieces up in a double helix; it takes them, one by one,
  // sets them in the ring round it, and the floor lifts it to the next ring. The last feather brings its own elbow caps.
  const S3 = 135, S4 = 170.5, RBASE1 = -700, NT = 10, TOPT = RBASE1 + NT * DH, RS = 1.02, STUMP = 4, CAPT = 29.6;
  const elbow = (at, R, i) => at3(at, R, RS, caps()[i].m), ROBR = turn(0, 0.22, 0);
  // A quarter of a drum, about its own middle: x out of the tower, y up, z along the wall. Lit as round, like the whole drum it becomes.
  const QC = 262, QIN = 232, pieceM = lazy(() => {
    const V = [], F = [], m = STONE(), g = GOLD(), inn = INNER(), at = (k, r, y) => { const a = k * tau / 8; V.push([r * cos(a) - QC, y - DH / 2, r * sin(a)]); return V.length - 1; }, face1 = (v, mm, hint, round1) => { const [a, b1, , d] = v.map(i => V[i]), n = norm(cross(sub(d, a), sub(b1, a))); const q = dot(n, hint) >= 0 ? { v, n, m: mm } : { v: [...v].reverse(), n: mul3(n, -1), m: mm }; if (round1) { delete q.n; q.N = q.v.map(i => norm([V[i][0] + QC, 0, V[i][2]])); } F.push(q); };
    const prof = [[DR, 0, m], [DR, DH - 40, m], [DR + 14, DH - 38, g], [DR + 14, DH - 4, g], [DR - 4, DH, m], [212, DH, inn], [212, DH - 34, inn], [QIN, DH - 40, inn], [QIN, 0, inn]];
    for (const k of [-1, 0]) { const ids = [k, k + 1].map(q => prof.map(([r, y]) => at(q, r, y))), am = (k + 0.5) * tau / 8, o = [cos(am), 0, sin(am)]; prof.forEach(([r, y, mm], i) => { const j = (i + 1) % prof.length, [r2, y2] = prof[j]; face1([ids[0][i], ids[1][i], ids[1][j], ids[0][j]], mm, [o[0] * (y2 - y), r - r2, o[2] * (y2 - y)], i === 0 || i === 2); }); }
    for (const [k, h] of [[-1, -1], [1, 1]]) { const a = k * tau / 8, hint = [-sin(a) * h, 0, cos(a) * h], rows = [[0, DH - 40, QIN, DR], [DH - 40, DH, 212, DR + 6]]; for (const [y0, y1, r0, r1] of rows) face1([at(k, r0, y0), at(k, r1, y0), at(k, r1, y1), at(k, r0, y1)], m, hint); }
    const a = tau / 16, low = k => { const am = (k + 0.5) * tau / 8; return over(move(block0(DR * 0.765, 16, 5, g, { bevel: 0 }), { at: [cos(am) * DR * 0.93 - QC, 2 - DH / 2, sin(am) * DR * 0.93], turn: [0, PI / 2 - am, 0] }), 4); };
    return join({ V, F }, low(-1), low(0), over(move(block0(16, DH - 92, 3, SEAM(), { bevel: 0 }), { at: [cos(a) * DR * 0.927 - QC, 30 - DH / 2, sin(a) * DR * 0.927], turn: [0, PI / 2 - a, 0] }), 8));
  });
  const deckM = lazy(() => lathe0([[DR - 20, -1], [DR - 20, 0], [0, 0]], 8, STONE(), { hard: true }));
  const outR = a => [cos(a), 0, -sin(a), 0, 1, 0, sin(a), 0, cos(a)];
  const DEG = PI / 180, quarterAt = (r, want) => { const R = turn(0, r * 0.39, 0); let best = null; for (let q = 0; q < 4; q++) { const d = app(R, [cos(q * PI / 2), 0, sin(q * PI / 2)]), a = atan2(d[2], d[0]), e = atan2(sin(a - want), cos(a - want)); if (!best || abs(e) < abs(best - want)) best = want + e; } return best; };
  // Every piece: ring, the side it goes to, when it is caught, when it is home, and how: 'both' hands, 'L' or 'R' alone, 'slip', or by its feathers.
  const LIFTS = [[10.9, 12.1], [15.4, 16.2], [20, 20.7], [21.3, 21.95], [22.6, 23.3], [24.4, 25.5]];
  const WORK = [[4, 90, -9, -9], [4, 180, -9, -9], [4, 0, 6.5, 8.3, 'both'], [4, 270, 9.5, 10.6, 'both'], [5, 90, 12, 12.6], [5, 0, 13.1, 14.1, 'L'], [5, 180, 13.1, 14.1, 'R'], [5, 270, 14.75, 15.35], [6, 90, 15.5, 16.1], [6, 180, 15.8, 16.4], [6, 300, 16.6, 18.8, 'slip'], [6, 220, 19.5, 19.95], [7, 90, 20.1, 20.5], [7, 180, 20.3, 20.7], [7, 0, 20.5, 21.1, 'both'], [7, 270, 20.9, 21.3], [8, 90, 21.2, 21.6], [8, 0, 21.5, 21.9], [8, 270, 21.9, 22.5, 'both'], [8, 180, 21.9, 22.3], [9, 90, 22.7, 23.1], [9, 0, 23, 23.4], [9, 180, 23.5, 24.2, 'both'], [9, 270, 23.9, 24.3]].map(([r, a, tc, ts, how], i) => ({ r, a: quarterAt(r, a * DEG), tc, ts, how, i })).map(j => { const d = atan2(sin(PI / 2 - j.a), cos(PI / 2 - j.a)); return { ...j, way: (abs(d) < 0.5 ? (j.i % 2 ? 1 : -1) : sign(d)) * (abs(d) > 2.5 ? 1.7 : 2.9) }; }); // they come round the far side of the tower, never past the camera
  const deckAt = t => RBASE1 + STUMP * DH + DH * LIFTS.reduce((s, [a, b1]) => s + rise(t, a, b1), 0);
  // Until the robot wants them the pieces float round it, in rings that lie tilted: low on our side, so that the robot stays
  // in sight, and high behind it. Nine at a time; a new one comes up out of the cloud whenever one is taken.
  const LOW = 265 * DEG, SPIN = 0.3, ROUND = [[545, 420], [800, 620]], UP1 = 3.2, callOf = j => j.i === 7 ? 0.85 : sin(j.a) < -0.75 ? 1.1 : 1.6; // one that goes in on our side hides the robot, so it comes quickly
  const floorFor = t => [0, 0.25, 0.5, 0.75, 1].reduce((s, o) => s + deckAt(t - o), 0) / 5;
  // [piece, ring, how far from its own side it is when called, which way it comes up, when]: worked out so that no two ever touch.
  const ORBIT = lazy(() => new Map([[2,0,-0.15,1,0.5],[3,0,0,1,0.86],[4,1,0,1,1.22],[5,1,0,1,1.58],[6,0,0,1,1.94],[7,1,0,1,2.3],[8,1,0.15,1,2.66],[9,0,-1.35,1,3.02],[10,0,-0.15,-1,3.38],[11,1,0.15,1,5.2],[12,1,-0.9,-1,8.7],[13,1,-0.3,1,10.7],[14,0,0.75,1,11.8],[15,0,-0.3,1,11.8],[16,1,1.05,1,14.2],[17,1,0,-1,14.2],[18,0,1.35,1,14.5],[19,0,0,1,15.3],[20,1,0,1,17.7],[21,1,0,1,18],[22,1,0,1,18.5],[23,0,0,1,19.2]].map(([i, ring, e, way, from]) => { const j = WORK[i], leave = j.tc - callOf(j); return [j, { ring, e, way, from, leave, a0: j.a + e - SPIN * leave }]; })));
  function floating(j, t, hy) {
    const o = ORBIT().get(j); if (!o || t <= o.from) return null; const u = go(t, o.from, o.from + UP1), e = 1 - (1 - u) ** 2, v = go(t, o.leave, j.tc), [rad, tilt] = ROUND[o.ring], k = j.i * 1.7, ho = a => floorFor(t) + 240 - tilt * cos(a - LOW) * (1 + 0.25 * cos(a - LOW)) + 22 * sin(t * 1.1 + k);
    const a1 = o.a0 + SPIN * t, a = a1 + (1 - e) * 1.5 * o.way - (a1 - o.a0 - SPIN * o.leave) * rise(v, 0, 1) - o.e * rise(v, 0, 0.75), up = rise(v, 0, 0.62), r1 = lerp(rad + 160 * (1 - e), QC + 70, rise(v, 0.42, 1)), y = lerp(lerp(-620, ho(a), e), hy + 150 + 40 * bump(v, 0.5, 1), up), loose = 1 - rise(v, 0.3, 0.95);
    return { at: [r1 * cos(a), y, r1 * sin(a)], R: mul(outR(a), turn(0.34 * loose * sin(t * 0.7 + k), 0.45 * loose * sin(t * 0.5 + k * 2), 0.3 * loose * sin(t * 0.6 + k * 3))), fly: 1, u, near: v > 0.8 };
  }
  // Crumbs of the tower that float among them, and go in with the last ring.
  const CRUMBS = list(LITE ? 20 : 34, i => ({ a: noise(i * 1.9) * tau, r: (i % 3 ? 672 : 950) + 50 * (noise(i * 2.3 + 1) - 0.5), y: 90 * (noise(i + 4) - 0.5), s: 13 + 17 * noise(i + 8), k: noise(i * 5 + 2), st: 1 + 4 * noise(i + 6) }));
  const crumbAt = (q, t) => { const e = 1 - (1 - go(t, q.st, q.st + 3)) ** 2, go1 = go(t, 21.6 + 2 * q.k, 23 + 2 * q.k), a = q.a + SPIN * 1.25 * t + 2 * go1, r = lerp(q.r, 262, go1 ** 1.5); return e <= 0 || go1 >= 1 ? null : [r * cos(a), lerp(-500, floorFor(t) + 250 + q.y - q.r * 0.78 * cos(a - LOW) * (1 - go1), e) + 14 * sin(t * 1.4 + q.k * 9), r * sin(a)]; };
  const GRAB = 17.25, HAUL = 17.75;
  function pieceAt(j, t) {
    const hy = RBASE1 + j.r * DH + DH / 2, put = (out, up, a = j.a, R) => ({ at: [(QC + out) * cos(a), hy + up, (QC + out) * sin(a)], R: R || outR(a) }); if (t >= j.ts) { const v = t - j.ts; return { ...put(0, j.ts < 0 ? 0 : 7 * Math.exp(-v * 7) * abs(sin(v * 20))), home: true }; }
    if (t < j.tc) return floating(j, t, hy);
    const v = go(t, j.tc, j.ts);
    if (j.how === 'slip') { const fall = go(t, j.tc, GRAB) ** 2, sw = t > GRAB ? Math.exp(-(t - GRAB) * 3) * sin((t - GRAB) * 11) : 0, h1 = rise(t, HAUL, HAUL + 0.6), in1 = rise(t, HAUL + 0.45, HAUL + 0.8), h2 = go(t, HAUL + 0.72, j.ts) ** 1.6; return put(lerp(70 + 48 * fall, 48, in1) * (1 - h2), lerp(150 - 345 * fall - 16 * sw, 62, h1) * (1 - h2), j.a, mul(outR(j.a), turn(0.1 * sw * (1 - in1), 0, -0.25 * bump(t, j.tc, GRAB) + (0.13 * fall + 0.09 * sw) * (1 - in1)))); }
    const held = j.how === 'both' ? 1 : 0, e = held ? rise(v, 0.3, 0.72) * 0.72 + 0.28 * go(v, 0.72, 1) ** 2 : v ** 1.8; return put(70 * (1 - rise(v, 0.1, 0.75)), 150 * (1 - e) - 26 * held * bump(v, 0, 0.4), j.a, mul(outR(j.a), turn(0, 0, -0.05 * bump(v, 0, 0.5))));
  }
  const gripOf = (q, p) => at3(q.at, q.R, 1, p), GRIP = { both: sd => [-58, 84, sd * 86], lip: sd => [-44, 146, sd * 46] };
  // The robot, moment by moment: way it faces (degrees, 270 towards us), step from the middle, lean, knees, kneeling, head up, head aside, and how far it stays turned towards us.
  const SOFT = (K, t) => { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const a = K[i], b1 = K[min(K.length - 1, i + 1)], u = b1 === a || t <= a[0] ? 0 : rise(t, a[0], b1[0]); return a.slice(1).map((v, k) => lerp(v, b1[k + 1], u)); };
  const ACTS = [[0, 282, 60, -0.16, 0, 0, -0.35, 0.1, 0], [2.6, 282, 60, -0.16, 0, 0, -0.42, 0.25, 0], [3.7, 275, 10, 0, 0, 0, 0.12, -0.2, 0], [4.9, 282, 0, 0, 0, 0, 0.1, -0.3, 0], [6.2, 359, 92, -0.2, 0.05, 0, 0.1, 0, -44], [6.55, 359, 92, -0.2, 0.05, 0, 0.1, 0, -44], [6.9, 359, 86, -0.06, 0.5, 0, 0, 0, -44], [7.7, 359, 98, -0.28, 0.3, 0, -0.2, 0, -44], [8.3, 359, 108, -0.4, 0.34, 0, -0.3, 0, -44], [8.6, 359, 106, -0.36, 0.2, 0, -0.3, 0, -44], [9.35, 269, 92, -0.2, 0.05, 0, 0, 0, 0], [9.8, 269, 86, -0.06, 0.45, 0, 0, 0, 0], [10.6, 269, 108, -0.4, 0.3, 0, -0.3, 0, 0], [11, 269, 60, -0.1, 0, 0, 0, 0, 0], [12, 274, 0, 0, 0, 0, 0.15, 0, 0], [13, 291, 0, 0.02, 0, 0, 0.12, 0, 0], [13.5, 291, 0, 0, 0.45, 0, 0, 0, 0], [14.1, 291, 0, -0.05, 0.3, 0, -0.1, 0, 0], [14.7, 285, 0, 0, 0, 0, 0.05, 0, 0], [15.7, 312, 40, 0, 0, 0, 0.1, 0, -20], [16.5, 314, 84, -0.22, 0.05, 0, 0.1, 0, -28], [16.72, 314, 84, -0.24, 0.1, 0, 0, 0, -28], [GRAB - 0.02, 314, 112, -0.95, 0, 1, 0.1, 0, -28], [GRAB + 0.14, 314, 118, -1.06, 0, 1, 0, 0, -28], [HAUL, 314, 112, -0.98, 0, 1, 0.1, 0, -28], [HAUL + 0.72, 314, 92, -0.2, 0.3, 0, 0, 0, -28], [18.8, 314, 108, -0.4, 0.3, 0, -0.3, 0, -28], [19.2, 314, 60, -0.1, 0, 0, 0, 0, -28], [20.2, 335, 90, -0.2, 0.05, 0, 0, 0, -26], [21, 337, 108, -0.38, 0.3, 0, -0.2, 0, -26], [21.75, 270, 90, -0.2, 0.05, 0, 0, 0, 0], [22.5, 269, 108, -0.38, 0.3, 0, -0.2, 0, 0], [23.3, 202, 90, -0.2, 0.05, 0, 0, 0, 24], [24.2, 201, 108, -0.38, 0.3, 0, -0.2, 0, 24], [25.3, 257.4, 0, 0, 0, 0, 0, 0, 0], [26.2, 257.4, 0, 0.06, 0, 0, 0.34, 0, 0], [27.6, 257.4, 0, 0.05, 0, 0, 0.2, 0, 0], [CAPT, 257.4, 0, 0, 0, 0, 0, 0, 0], [CAPT + 0.25, 257.4, 0, -0.08, 0.16, 0, -0.16, 0, 0], [CAPT + 1.3, 257.4, 0, 0, 0, 0, 0, 0, 0]];
  const rig30 = lazy(() => robotRig(30)), rig31 = lazy(() => { const own = i => move(caps()[i].M, { at: caps()[i].m }); return robotRig(30, { add: { foreL: own(1), foreR: own(0) } }); });
  const flip9 = M => [M[0], M[3], M[6], M[1], M[4], M[7], M[2], M[5], M[8]], frameOf = (d, x) => { const y = mul3(d, -1), z = norm(cross(x, y)), x1 = cross(y, z); return [x1[0], y[0], z[0], x1[1], y[1], z[1], x1[2], y[2], z[2]]; };
  // An arm that follows what it holds: shoulder, elbow and wrist in one plane, the elbow out and down. w: how much of it is the hold.
  function holdArm(J, s, want, w) {
    if (w <= 0.001) return; const sg = s === 'L' ? 1 : -1, k = J.chest.scale, A = J['arm' + s], E = J['fore' + s], H = J['hand' + s], r1 = [sg * 16, -92, 0], r2 = [-sg, -69, 0], l1 = hypot(...r1) * k, l2 = hypot(...r2) * k, to = mid(H.at, want, w), v = sub(to, A.at), d = clamp(hypot(...v), 50, (l1 + l2) * 0.998), dir = norm(v), a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = sqrt(max(0, l1 * l1 - a * a)), po = app(J.chest.R, [sg * 0.75, -0.5, 0.7]), pp = norm(sub(po, mul3(dir, dot(po, dir)))), el = add(add(A.at, mul3(dir, a)), mul3(pp, h)), wr = add(A.at, mul3(dir, d)), n = norm(cross(pp, dir)), b1 = min(1, w * 3);
    const R1 = mul(frameOf(norm(sub(el, A.at)), n), flip9(frameOf(norm(r1), [1, 0, 0]))), R2 = mul(frameOf(norm(sub(wr, el)), n), flip9(frameOf(norm(r2), [1, 0, 0])));
    const Ra = mixR(A.R, R1, b1), Rb = mixR(E.R, R2, b1); J['arm' + s] = { ...A, R: Ra }; const e1 = at3(A.at, Ra, k, r1); J['fore' + s] = { ...E, at: e1, R: Rb }; J['hand' + s] = { ...H, at: at3(e1, Rb, k, r2), R: Rb };
  }
  function builder(t) {
    const [deg, step1, lean, knee, kneel, up, side, half] = SOFT(ACTS, t), D = deckAt(t), a = deg * DEG, yaw = (270 - deg - half) * DEG, moved = SOFT(ACTS, t - 0.1), pace = min(1, (abs(moved[0] - deg) * 2.2 + abs(moved[1] - step1)) / 16), beat1 = sin(t * 9), F = t >= CAPT ? rig31() : rig30(), arms = t > 26 ? rise(t, 26, 27.4) * (1 - rise(t, CAPT + 0.2, CAPT + 1.5)) : 0, br = 0.012 * sin(t * 1.7);
    const leg = (sg, k1) => { const w = 0.3 * pace * max(0, sg * beat1); return { ['leg' + k1]: [0.62 * knee + w + kneel * (sg > 0 ? 1.5 : 0.02), 0, sg * 0.05 * knee], ['shin' + k1]: [-1.1 * knee - 1.7 * w - kneel * (sg > 0 ? 1.5 : 1.45), 0, 0], ['foot' + k1]: [0.48 * knee + 0.7 * w - kneel * (sg > 0 ? 0 : 0.5), 0, 0] }; };
    const pose = { ...leg(1, 'L'), ...leg(-1, 'R'), chest: [lean + br, 0, 0], head: [up - 0.5 * min(0, lean) * 0.5, side + 0.08 * sin(t * 0.8), 0], armL: [-0.1 * lean, 0, 0.05 + 0.4 * arms], armR: [-0.1 * lean, 0, -0.05 - 0.4 * arms], foreL: [0.12 + 0.75 * arms, 0, 0], foreR: [0.12 + 0.75 * arms, 0, 0] };
    const still = rise(t, CAPT + 0.6, CAPT + 2); if (still > 0) for (const k in pose) pose[k] = pose[k].map(v => v * (1 - still));
    const place = { x: step1 * cos(a), y: D, z: step1 * sin(a), yaw, scale: RS }, J = F.solve(place, pose);
    for (const s of ['L', 'R']) { let w = 0, p = null; const sd = s === 'L' ? 1 : -1; for (const j of WORK) { if (!j.how || (j.how.length === 1 && j.how !== s)) continue; const from = j.tc - 0.75, out = j.ts + 0.28; if (t < from || t > out + 0.5) continue; const q = pieceAt(j, t); if (!q) continue; let g = gripOf(q, j.how === 'both' ? GRIP.both(sd) : j.how === 'slip' ? GRIP.lip(sd * 1.3) : GRIP.lip(0)), w1 = rise(t, from, j.tc) * (1 - rise(t, out, out + 0.5)); if (j.how === 'slip') { const miss = bump(t, j.tc, GRAB); w1 *= 1 - 0.55 * miss - (s === 'R' ? 0.5 * rise(t, GRAB - 0.2, GRAB) * (1 - rise(t, HAUL - 0.1, HAUL + 0.3)) : 0); } if (w1 > w) { w = w1; p = g; } } if (p) holdArm(J, s, p, w); }
    return { F, J, place, pose, D };
  }
  // The last feather and the two caps it carries: up round the tower, over the robot; there they grow wings, part, go round it once and close.
  const GIVE = 26.9, carrier = t => { const u = go(t, 20.4, 26.3), e = 1 - (1 - u) ** 1.5, a = 257.4 * DEG - 9 * (1 - e), r = lerp(820, 330, rise(u, 0.55, 1)), y = lerp(700, TOPT + 790, rise(u, 0, 0.97)) + 12 * sin(t * 1.6); return [r * cos(a), y + 1500 * go(t, GIVE + 0.5, GIVE + 3.6) ** 2, r * sin(a)]; };
  function capAt(t, i, J) {
    const sd = i ? 1 : -1, s = i ? 'L' : 'R', f = carrier(min(t, GIVE)), x1 = app(ROBR, [1, 0, 0]), hang = add(add(f, mul3(x1, sd * 66)), [0, -128 + 5 * sin(t * 2.1 + i), 0]), u = go(t, GIVE, CAPT - 0.05), rg = rig30(), E = rg.point(J, 'fore' + s, caps()[i].m), home = { at: E, R: J['fore' + s].R }; if (u <= 0) return { at: hang, R: mixR(turn(0.2 * sin(t), t * 0.8 + i, 0.2), ROBR, rise(t, 25, 26.2)), s: 2, u, k: 0 };
    const e = u * u * (3 - 2 * u), b0 = atan2(hang[2], hang[0]), b1 = atan2(E[2], E[0]), a = b0 + (b1 - b0 + tau * (i ? 1 : 1)) * e, full = a + (abs(b1 - b0) > PI ? -tau * sign(b1 - b0) * e : 0), r = lerp(hypot(hang[0], hang[2]), 330, rise(u, 0, 0.3)), p = [r * cos(full), lerp(hang[1], E[1] + 20, rise(u, 0, 0.85)), r * sin(full)], k = rise(u, 0.74, 1); return { at: mid(p, E, k), R: mixR(ROBR, home.R, k), s: lerp(2, RS, rise(u, 0.3, 0.95)), u, k };
  }
  const SHOTS = [ // from, [time, camera and target, both from the floor the robot stands on]
    [0, [[-1, [-1250, -60, -2900, 0, 40, 0]], [1.4, [-1060, 130, -2450, 0, 60, 0]], [4.9, [-560, 400, -1420, 10, 120, 0]]]],
    [4.9, [[4.9, [-60, 360, -900, 110, 210, 0]], [7, [60, 400, -860, 110, 200, 0]], [8, [130, 440, -860, 90, 190, 0]], [9, [70, 790, -780, 0, 210, -70]], [9.9, [70, 770, -800, 0, 200, -70]], [10.9, [60, 740, -820, 0, 200, -40]], [12.1, [120, 560, -1060, 0, 220, 0]]]],
    [12.1, [[12.1, [-260, 120, -1240, 0, 250, 0]], [13.7, [-160, 230, -1130, 0, 240, 0]], [14.4, [-110, 690, -1000, 0, 250, 0]], [15.8, [-60, 620, -1080, 0, 260, 0]]]],
    [15.8, [[15.8, [-330, 330, -1000, 60, 220, -60]], [17.3, [-360, 200, -900, 120, 130, -120]], [18.2, [-340, 260, -900, 110, 160, -110]], [19.1, [-280, 440, -980, 60, 210, -60]]]],
    [19.1, [[19.1, [-1100, 420, -1900, 0, 120, 0]], [22, [-1500, 700, -1300, 0, 60, 0]], [25, [-980, 640, -1500, 0, 170, 0]], [26.2, [-300, 520, -1100, 0, 480, 0]], [27.2, [-150, 490, -1060, 0, 440, 0]], [28.4, [100, 430, -980, 0, 340, 0]], [CAPT, [170, 400, -900, 8, 300, 0]], [CAPT + 2, [180, 420, -930, 5, 300, 0]], [S4 - S3 + 1, [760, 760, -2700, 0, -140, 0]]]]];
  function riseScene(b, c, t, X, Y) {
    const near1 = rise(t, 25, 28), shot = SHOTS.filter(s => t >= s[0]).pop() || SHOTS[0], q = route(shot[1])(t), D = deckAt(t), lag = shot[0] === 19.1 ? [-0.5, -0.25, 0, 0.25, 0.5].reduce((s, o) => s + deckAt(t + o), 0) / 5 : D, P = aim([q[0], q[1] + lag, q[2]], [q[3], q[4] + lag, q[5]], 0.03 * sin(t * 0.4), { f: 860, near: 30 }), dawn = rise(t, 18, 33);
    const bot1 = builder(t), axis = away(P, [0, D + 200, 0]), lifted = LIFTS.filter(l => t >= l[1]).length, N = STUMP + lifted, facing1 = (a, r) => P.pos[0] * cos(a) + P.pos[2] * sin(a) > r, side = a => facing1(a, QIN), around = p => facing1(atan2(p[2], p[0]), 330);
    const strand = (i, y, t1) => { const a = i * PI + y * 0.0042 - t1 * 0.5, r = 470 + 260 * (1 - rise(y, -200, 700)); return [r * cos(a), y, r * sin(a)]; }, masked = (p, s) => s[2] > P.view([0, p[1], 0])[2] && p[1] < D && abs(s[0] - P.proj([0, p[1], 0])[0]) < 300 * P.f / s[2];
    heavens(b, c, P, t, { sky: ['night', 'dawn', dawn], sun: dawn < 0.35 ? [3800, 5200, 12000, '#dfeaff', 70 * (1 - dawn * 2)] : [-3000, -200 + 1400 * dawn, 12000, '#ffcf98', 90 * rise(dawn, 0.35, 0.8)], moon: dawn < 0.35, light: [lerp(0.5, -0.5, rise(dawn, 0.2, 0.8)), 0.46, -0.62], n: 0, points: [{ at: [0, D + 330, -420], col: '#ffeec8', power: 0.5 + 0.5 * near1, reach: 800 }], items: (items, B) => {
      const list1 = []; for (const j of WORK) { const o = pieceAt(j, t); if (!o || (o.home && j.r < N)) continue; list1.push({ j, o, front: o.fly && !o.near ? around(o.at) : side(j.a), d: away(P, o.at) }); } list1.sort((p, r) => r.d - p.d);
      const show = ({ j, o }) => { const in1 = o.fly ? rise(o.u, 0, 0.16) : 1; if (in1 < 1) { b.save(); b.globalAlpha *= in1; } paint(faces(b, P, pieceM(), { at: o.at, R: o.R }, B)); if (in1 < 1) b.restore(); if (!o.home && j.ts > 0) { const a = t < j.tc ? rise(o.u, 0, 0.1) : 1 - rise(t, j.tc, j.tc + (j.how === 'both' ? 0.9 : 0.5)); if (a > 0.02) { const px = at3(o.at, o.R, 1, [0, 120, 0]); b.save(); b.globalAlpha *= a; spot(b, P, o.at, 330, j.i % 2 ? '#ffe2a0' : '#a8e2ff', 0.3); for (const sd of sides) feather(b, P, { at: at3(px, o.R, 1, [20, 70 + 26 * (1 - a) * 8, sd * 130]), R: mul(o.R, mul(turn(0, PI / 2, 0), turn(0.2, 0.2 * sin(t * 5 + j.i), -sd * (0.75 + 0.22 * sin(t * 6 + j.i))))), s: 250, hot: LITE ? 0 : 0.5, cells: LITE ? 3 : 0 }); b.restore(); } } };
      const caps1 = t > 20.4 && t < CAPT ? [0, 1].map(i => ({ i, ...capAt(t, i, bot1.J) })) : [], capOut = s => capItems(b, P, { at: s.at, R: s.R, s: s.s, i: s.i, open: rise(t, GIVE - 1.2, GIVE - 0.2), side: s.k > 0.5 ? (s.i ? 1 : -1) : 0, inner: 1 - rise(s.k, 0.1, 0.5), span: lerp(70, 250, rise(s.u, 0.55, 0.95)), beat: sin(t * (8 - 3 * max(0, s.u)) + s.i * 2) * (1 - 0.75 * s.k) }, B).sort((p, r) => r.d - p.d).forEach(o => o.draw()), capD = s => away(P, s.at);
      const crumbs = front => { const out = []; for (const q of CRUMBS) { const p = crumbAt(q, t); if (p && around(p) === front) out.push(...chip(b, P, p, q.s, t * 0.35, q.k, B)); } paint(out); };
      items.push({ d: axis, draw: () => {
        list1.filter(o => !o.o.home && !o.front).forEach(show); crumbs(false); caps1.filter(s => capD(s) > axis).forEach(capOut);
        list(N, i => i).sort((p, r) => abs(RBASE1 + (r + 0.5) * DH - P.pos[1]) - abs(RBASE1 + (p + 0.5) * DH - P.pos[1])).forEach(i => paint(faces(b, P, drumM(), { at: [0, RBASE1 + i * DH, 0], R: turn(0, i * 0.39, 0) }, B)));
        list1.filter(o => o.o.home && !o.front).forEach(show);
        const lk = LIFTS[lifted]; if (lk && t > lk[0] - 0.3) { const g1 = bump(t, lk[0] - 0.3, lk[1]); paint(faces(b, P, deckM(), { at: [0, D, 0], R: turn(0, N * 0.39, 0) }, B)); const p = P.proj([0, D, 0]), ring = list(8, i => P.proj(add([0, D, 0], app(turn(0, N * 0.39, 0), [cos(i * tau / 8) * 236, 0, sin(i * tau / 8) * 236])))); if (p && ring.every(Boolean)) lay(b, () => poly(b, ring, rgba('#a8e6ff', 0.5 * g1))); }
        if (t < 10.7) rubble(b, P, t, D, B);
        const E = bot1; paint(E.F.faces(b, P, E.place, E.pose, null, { beams: B, look: rlook(), J: E.J, lean: seen }));
        if (t >= CAPT) { const fo = 1 - 0.26 * rise(t, CAPT + 0.9, CAPT + 2.6); for (const i of [0, 1]) { const s = i ? 'L' : 'R', k = { at: E.F.point(E.J, 'fore' + s, caps()[i].m), R: E.J['fore' + s].R, s: RS, i, side: i ? 1 : -1, open: fo, span: 250, beat: 0.1 * sin(t * 1.4) }; capItems(b, P, k, B).slice(1).forEach(o => o.draw()); } }
        list1.filter(o => o.o.home && o.front).forEach(show); list1.filter(o => !o.o.home && o.front).forEach(show); crumbs(true); caps1.filter(s => capD(s) <= axis).forEach(capOut);
      } });
      if (t > 20.4 && t < GIVE + 3.6) { const f = carrier(t); items.push({ d: away(P, f) + (masked(f, P.view(f)) ? 900 : -900), draw: () => { spot(b, P, f, 420, '#cfeeff', 0.22); feather(b, P, { at: f, R: mul(turn(0.25 * sin(t * 1.3), 0.5 * sin(t * 0.9), 0.5 + 0.2 * sin(t * 1.7)), turn(0, 0, 0)), s: 300, hot: 0.4 }); } }); }
    } });
    // the double helix of feathers: first three, then hundreds, out of the cloud and round the tower, up to wherever the robot stands
    const some1 = rise(t, 1.2, 6) * (1 - rise(t, 25, 27.5)), ys = y => { const p = y; return p; }; swarm(c, P, t, 420, i => { const nn = noise(i * 1.3); if (nn > some1 && !(i < 3 && t > 0.6 && t < 20)) return null; const top = D + 260, u = frac(noise(i * 2.1) + t * (0.1 + 0.07 * noise(i + 5))), y = lerp(-260, top, u), born = i < 3 ? 0.6 : 1.2; if (y > -260 + (t - born) * 420) return null; const p = strand(i % 2, ys(y), t), w = 95 * (noise(i + 9) - 0.5), p1 = [p[0] * (1 + w / 470), p[1] + 50 * sin(t * 1.4 + i), p[2] * (1 + w / 470)], s = P.view(p1); if (s[2] < 200 || masked(p1, P.screen(s).length ? [P.screen(s)[0], 0, s[2]] : s)) return null; return p1; }, { s: 40, a: 1, cut: 15, most: 26 });
    // each piece as it goes home: light along its joint, dust and specks; each ring as it closes: light round it
    for (const j of WORK) { const u = t - j.ts; if (j.ts < 0 || u < 0 || u > 1.1) continue; const h = pieceAt(j, j.ts + 5), foot = [-80, 0, 80].map(z9 => gripOf(h, [20, -DH / 2 + 2, z9 * 2])), pr = foot.map(p => P.proj(p)), big = j.how ? 1 : 0.55; sparks(c, P, foot[1], u / 1.1, some(big > 0.9 ? 46 : 20, 0.7), 190 * big, '#ffe9b8'); if (pr.every(Boolean)) lay(c, () => { const e = (1 - u / 1.1) ** 2; line(c, pr, rgba('#cff2ff', 0.9 * e), 9 * e * big + 1); const e1 = [[20, DH / 2, -185], [20, -DH / 2, -185]], e2 = [[20, DH / 2, 185], [20, -DH / 2, 185]]; for (const l of [e1, e2]) { const q9 = l.map(p => P.proj(gripOf(h, p))); if (q9.every(Boolean)) line(c, q9, rgba('#cff2ff', 0.7 * e), 6 * e * big + 1); } }); for (let i = 0; i < 6; i++) { const z9 = (i / 5 - 0.5) * 380, p = P.proj(gripOf(h, [40 + 90 * u, -DH / 2 + 10 + 30 * u, z9])); if (p) billow(c, moonPuffs()[i % 3], p[0], p[1], (34 + 90 * sqrt(u)) * big * P.f / p[2], 0.42 * (1 - u / 1.1) * (1 - 0.4 * dawn), i); } }
    LIFTS.forEach(([a, b1], k) => { const e = go(t, a - 0.25, b1); if (e > 0 && e < 1) { const p = P.proj([0, RBASE1 + (STUMP + k + 1) * DH - 20, 0]); if (p) lay(c, () => { const r = (322 + 120 * sqrt(e)) * P.f / p[2]; c.strokeStyle = rgba('#d8f4ff', 0.55 * (1 - e)); c.lineWidth = 8 * (1 - e) + 1; c.beginPath(); c.ellipse(p[0], p[1], r, r * abs(sin(P.pitch || 0.12)) + 4, 0, 0, tau); c.stroke(); }); } });
    if (t > GIVE && t < CAPT + 1) for (const i of [0, 1]) { const pts = []; for (let j = 0; j < 22; j++) { const t1 = t - j * 0.05; if (t1 < GIVE || t1 > CAPT - 0.05) continue; const w = P.proj(capAt(t1, i, bot1.J).at); if (w) pts.push([w[0], w[1], j]); } if (pts.length > 2) lay(c, () => { for (let j = 1; j < pts.length; j++) { const a = 1 - pts[j][2] / 22; line(c, [pts[j - 1], pts[j]], rgba(i ? '#ffe2a0' : '#a8e2ff', 0.34 * a), 1 + 12 * a); } }); }
    for (const i of [0, 1]) { const e = go(t, CAPT - 0.1, CAPT + 1.6); if (e > 0 && e < 1) { const E = bot1.F.point(bot1.J, i ? 'foreL' : 'foreR', caps()[i].m); lay(c, () => spot(c, P, E, 230, i ? '#ffe6b0' : '#c4ecff', 0.85 * (1 - e) * rise(e, 0, 0.12))); swarm(c, P, t, 36, k => { const a = noise(k) * tau, b1 = noise(k + 3) * PI, r = 210 * sqrt(e) * (0.4 + noise(k + 6)); return add(E, [r * cos(a) * sin(b1), r * cos(b1) - 90 * e * e, r * sin(a) * sin(b1) - 20]); }, { s: 20, a: 1 - e ** 3 }); } }
  }
  // What is left of the broken ring on the stump: low stones along the two gaps, which the new pieces cover.
  function rubble(b, P, t, D, B) { const out = []; for (const j of WORK) if (j.r === STUMP && j.ts > 0 && t < j.ts) for (let i = 0; i < 9; i++) { const a = j.a + (i - 4) * 0.17, r = 262 + 8 * (i % 2); out.push(...chip(b, P, [r * cos(a), D + 9, r * sin(a)], 15 + 7 * noise(i + j.i), 0, noise(i * 3 + j.i), B)); } paint(out); }
  // Morning. The lane is dry; the one with the umbrella finds a feather, looks up, and sees a nice day.
  const PICK = 6.4;
  const walkM = t => route([[-1, [-40, 2350]], [0, [-30, 2200]], [5.6, [66, 992]], [6.2, [74, 950]], [40, [74, 950]]])(t);
  function morningPose(t) { const w = 1 - rise(t, 5.4, 6.3), a = walkM(t), d = hypot(a[0] + 40, a[1] - 2350), p = rig.stride(d, { step: 50, lift: 8, arms: 0.4 }), o = {}; for (const k in p) o[k] = p[k].map(v => v * w); const bow = rise(t, PICK, PICK + 1.1) * (1 - rise(t, 8.1, 9.3)), hold1 = rise(t, 8.4, 9.6), up = rise(t, 10.6, 11.8); return { ...o, armL: [0.12 + 0.2 * bow, 0, 0.1], foreL: [0.3, 0, 0], armR: [(o.armR?.[0] || 0) + 1.5 * bow + 0.42 * hold1, 0, -0.12], foreR: [(o.foreR?.[0] || 0) + 1.2 * hold1, 0, 0.12 * hold1], body: [0, -34 * bow, 0], hips: [-0.42 * bow, 0, 0], chest: [-0.95 * bow + 0.1 * up, 0, 0], head: [-0.1 * bow - 0.24 * hold1 * (1 - up) + 0.42 * up, 0.1 * sin(t) * hold1, 0] }; }
  function morning(b, c, t, X, Y) {
    if (t > 13.9) return above1(b, c, t, X, Y);
    const P = t < 4.6 ? aim([-60, 250 - 10 * t, -40], [10, 250, 1200], 0, { f: 960, near: 20 }) : t < 9.9 ? aim([-150 + 6 * t, 62, 560], [66, 128, 930], 0, { f: 900, near: 10 }) : (() => { const u = rise(t, 11.6, 13.9); return aim([lerp(52, 40, u), lerp(112, 120, u), lerp(772, 760, u)], [lerp(70, 50, u), lerp(178, 1500, u ** 1.6), lerp(950, 1000, u)], 0, { f: 820, near: 8 }); })();
    const a = walkM(t), F = walker(), place = { x: a[0], y: 0, z: a[1], yaw: 0.16 * rise(t, 9, 10) }, pose = rig.loose(F.solve, morningPose, t, { since: t < 4.6 ? 0 : t < 9.9 ? 4.6 : 9.9, seed: 3, sway: 0.7, n: LITE ? 8 : 12, dt: LITE ? 0.09 : 0.06 }), J = F.solve(place, pose), f0 = [30, 9, 845], hand = add(J.handR.z || J.handR.a, [0, 14, -4]);
    const crowd = t < 9.9 ? [passer(OTHERS()[0], null, 190, 2900, 230, 700, 105, t + 2, 1), passer(OTHERS()[2], null, -230, 1200, -190, 3000, 90, t, 3), passer(OTHERS()[1], null, -900, 3060, 900, 3060, 120, t + 3, 2)].map(o => ({ ...o, pose: { ...o.pose, armL: o.pose.armR.map((v, i) => i ? v : -v), foreL: [0.3, 0, 0] } })) : [];
    lane(b, P, t, X, Y, { day: true, bus: t < 4.6 ? 1700 - 560 * t : null, sign: { ...signNow(28), at: [-352, 146, 820], R: turn(0, 0.9, -0.16) }, nap: 1, crowd, extra: (items, B, L) => { items.push(...under(b, P, { F, place, pose, lid: 'shut', shut: true }, t, L, B)); const gr = rise(t, PICK + 0.95, PICK + 1.3), at = mid(f0, hand, gr); items.push({ d: away(P, at) - 30 * gr, draw: () => { if (gr < 1) lay(b, () => spot(b, P, at, 70, '#ffffff', 0.35 * (1 - gr))); feather(b, P, { at, R: mixR(turn(1.15, 0.6, 0.2), turn(-0.15, 0.3, 0.3), gr), s: 43, hot: 0.35 }); } }); } });
    // small birds, high up
    for (let i = 0; i < 7; i++) { const p = P.proj([-1500 + 330 * t + 120 * i, 1900 + 90 * noise(i) + 60 * sin(t + i), 3800 + 200 * noise(i + 4)]); if (p) { const w = 60 * P.f / p[2], h = w * 0.5 * sin(t * 7 + i * 1.7); line(b, [[p[0] - w, p[1] - h], p, [p[0] + w, p[1] - h]], '#4a6078', 2.2); } }
    if (t > 12.9) { const u = rise(t, 12.9, 13.9); veilCloud(c, u, t, X, Y); }
  }
  // A cloud drifting across the lens: how we go up through the sky without a cut.
  function veilCloud(c, u, t, X, Y) { misted('veil', c, 5, g => { for (let i = 0; i < 26; i++) { const x = (noise(i) * 2 - 1) * X * 1.3, y = (noise(i + 4) * 2 - 1) * Y * 1.15 + 260 * (u - 1) + 60 * sin(i); billow(g, dayPuffs()[i % 3], x, y, 420 + 160 * noise(i + 6), min(1, u * 1.5), i); } }); }
  function above1(b, c, t, X, Y) {
    const u = t - 13.9, q = route([[-1, [900, 300, -3300, 0, 900, 0]], [2.4, [760, 1500, -2900, 0, 1750, 0]], [5.4, [380, 2840, -1450, 0, 2760, 0]], [10, [60, 2960, -900, 0, 2850, 0]]])(u), P = aim([q[0], q[1], q[2]], [q[3], q[4], q[5]], 0, { f: 860, near: 30 }), at = [0, TOPT, 0], T1 = 200 + u;
    heavens(b, c, P, T1, { sky: ['day', 'day', 0], sun: [-4200, 5200, 9000, '#fff0c8', 90], light: [-0.55, 0.55, -0.62], n: NT, drums: i => ({ at: [0, RBASE1 + i * DH, 0], R: turn(0, i * 0.39, 0) }), robot: { at, R: ROBR, s: RS, done: true }, items: (items, B) => { for (const i of [0, 1]) items.push(...capItems(b, P, { at: elbow(at, ROBR, i), R: ROBR, s: RS, i, side: i ? 1 : -1, open: 0.74 + 0.05 * sin(u * 1.3), span: 250, beat: 0.06 * sin(u * 1.3) }, B).slice(1)); } });
    swarm(c, P, T1, 26, i => { const a = i * 2.4 + u * 0.12; return [(420 + 900 * noise(i)) * cos(a), 1700 + 1900 * noise(i + 3) - 40 * u, (420 + 900 * noise(i)) * sin(a)]; }, { s: 38 });
    if (u < 1.6) veilCloud(c, 1 - rise(u, 0, 1.6), t, X, Y);
  }

  function frameAt(b, c, T, X, Y) {
    seen = { x0: -X, y0: -Y, x1: X, y1: Y, px: 1 };
    if (T < 22) hall(b, c, T, X, Y); else if (T < 31) towerOut(b, c, T, X, Y); else if (T < 38) hall(b, c, T, X, Y); else if (T < 43.6) towerOut(b, c, T, X, Y); else if (T < S0) plunge(b, c, T, X, Y);
    else if (T < S1) signScene(b, c, T - S0, X, Y); else if (T < S2) craneScene(b, c, T - S1, X, Y);
    else if (T < S3) { const t = T - S2; if (t > 13 && t < 17.4) hush(b, c, t, X, Y); else cityScene(b, c, t, X, Y); }
    else if (T < S4) riseScene(b, c, T - S3, X, Y); else morning(b, c, T - S4, X, Y);
  }
  // ---- The page. A frame that throws is skipped, not the act; the canvases keep their scale. ----
  function play(stage, ms, t0, rate, frame, end) {
    let told = false; return stage.shoot(ms, (b, c, t) => { const T = t0 + t * rate; b.save(); c.save(); try { frame(b, c, T); } catch (e) { for (const x of [b, c]) { for (let i = 0; i < 64; i++) x.restore(); x.save(); } if (!told) { told = true; root.console?.warn?.('Goseiger: skipped a frame', T.toFixed(2), e); } return; } b.restore(); c.restore(); root.SentaiKeyTurnKit.canvas.cover(T > 1.1 && T < END - 1.6); }, end);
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
  const FIRST = [...SOON], READY = [...FIRST, ...LATER];
  let done1 = 0; const make = () => { if (done1 < READY.length) { try { READY[done1](); } catch { /* it is made again where it is used */ } done1++; } };

  const prepare = () => make();
  const frame1 = () => new Promise(ok => { root.requestAnimationFrame?.(() => ok()); setTimeout(ok, 60); });
  async function charge() {
    while (done1 < FIRST.length) { make(); await frame1(); }
    const st = theatre(), { X, Y } = st; let last;
    await play(st, ACT2 * 1000, 0, 1, (b, c, F) => { const T = F; last = [b, c]; if (T > 1.2) prepare(); frameAt(b, c, T, X, Y); veil(b, c, T, X, Y); }).finished;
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
  themes['goseiger'] = {
    models: LITE ? 'light' : 'full',
    bench: { covers: true, moments: [2, 6, 13, 19, 26, 34, 37, 40, 46, 51, 57, 64, 70, 73, 80, 85, 92, 97, 102, 109, 116, 123, 127, 131, 138, 144, 150, 153, 161, 170, 180], ready: () => { while (done1 < READY.length) make(); } },
    get charge() { return reduced() ? undefined : charge; },
    get flight() { return reduced() ? undefined : flight; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
