// Maskman (1987) · One Breath. Rebuilt by Claude on the modelled kit (2027-01-01), from the plan agreed with Axel that day:
// one second outside, minutes inside a body. The season's own premise is a racing team that trains the mysterious power
// inside the body against an empire that lives underground. A stone hand drags a racing car down into a city under the
// ground. The driver shuts their eyes, and we go in on one breath: lungs that are forests, a heart that is a mountain, a
// spine that is a tower, and hands that are two dark plains. The stone gets in too, and one small light races it. When the
// light reaches the hands, the robot outside gets its own (part 8), and one open palm stops a hair before the stone.
// One clock T runs through the three acts. Outside: robot units (it is 535 tall, a person 18, the car 46 long), the track
// at y 0. Inside: about a metre a unit; the land is a seated person seen from above, head toward +z.
(function (root) {
  'use strict';
  const { themes, pageLayer, svgEl, lerp, clamp, mix: tint } = root.SentaiKeyTurnKit;
  const { tau, rise, noise, line, poly, disc, fade, glow, theatre, frac, rgba, light, deep, space, model } = root.SentaiKeyTurnKit.canvas;
  const { aim, farPoint, face: flat, seg, clipNear } = space;
  const { mats, lamps, loft, lathe: lathe0, ball: ball0, tube: tube0, plate: plate0, block: block0, surface, join, move, mirror, texture, faces: facesOf, paint, robotRig, robotLook, turn, beams, shine, vec, drawing, sheet, puff, billow, figure, raster } = model;
  const { sin, cos, PI, min, max, floor, ceil, hypot, abs, atan2, sqrt, round, exp } = Math;
  const { add, sub, dot, cross, norm, mix: mid, app, mul } = vec;
  const white = '#ffffff', black = '#000000', sides = [-1, 1];
  const ACT1 = 4, ACT2 = 34, ACT3 = 122, END = 176;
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
  const unit = x => clamp(x, 0, 1), go = (t, a, b) => unit((t - a) / (b - a)), bump = (t, a, b) => t <= a || t >= b ? 0 : sin(PI * (t - a) / (b - a));
  const lay = (c, f, mode = 'lighter') => { c.save(); c.globalCompositeOperation = mode; f(); c.restore(); };
  const spot = (c, P, p, r, col, a) => { if (a <= 0.004) return; const q = P.proj(p); if (q && q[2] > 8) glow(c, q[0], q[1], min(1400, r * P.f / q[2]), col, min(1, a) * unit((q[2] - 8) / 30)); };
  const away = (P, p) => hypot(p[0] - P.pos[0], p[1] - P.pos[1], p[2] - P.pos[2]);
  const thud = (T, at, d = 0.7) => T < at || T > at + d ? 0 : (1 - (T - at) / d) ** 2 * sin((T - at) * 42);
  // Flat facets for things that look cut (rock, snow): every face gets its own light.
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
  // Soft noise over a plane, 0 to 1.
  const nz = (x, y) => { const i = floor(x), j = floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), q = (p, r) => frac(sin(p * 127.1 + r * 311.7) * 43758.5453); return lerp(lerp(q(i, j), q(i + 1, j), a), lerp(q(i, j + 1), q(i + 1, j + 1), a), b); };
  const rgb = (r, g, b) => 'rgb(' + (r | 0) + ',' + (g | 0) + ',' + (b | 0) + ')', hex3 = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const GOLD = '#ffd27a', WARM = '#ffb04a', RED = '#ff4a36';
  // The one stone of this film: the hand outside, the city and what grows inside.
  const STONE = '#8c8698', STONE_D = '#4a4658';
  // ---- The two clocks inside. Breath: 0 empty, 1 full. Heart: seconds since the last beat, and the kick it gives. ----
  const BREATH = [[30, 0], [37.6, 1], [41.6, 0], [45.4, 1], [49.2, 0], [53, 1], [56.6, 0.1], [59.4, 0.62], [63, 0.35], [66.4, 0.8], [70, 0.2], [73.4, 0.75], [76.4, 0.42], [79.4, 0.42], [82.6, 0.9], [86.4, 0.1], [90, 0.9], [93.8, 0.1], [97.6, 0.9], [101.4, 0.15], [105, 0.6], [108.6, 0.3], [115, 1], [121.6, 0], [126, 0.2]];
  const br = T => { let i = 0; while (i < BREATH.length - 2 && T > BREATH[i + 1][0]) i++; const [a, x] = BREATH[i], [b, y] = BREATH[i + 1]; return lerp(x, y, rise(T, a, b)); };
  const STOP = 74.6, AGAIN = 79.5; // the mountain misses a beat, and starts again
  const BEATS = (() => { const o = []; for (let t = 31; t < STOP; t += 1.52) o.push(t); for (let t = AGAIN; t < 126; t += t > 96 && t < 107 ? 1.9 : 1.45) o.push(t); return o; })();
  const since = T => { let l = -9; for (const b of BEATS) { if (b > T) break; l = b; } return T - l; };
  const kick = s => s < 0 || s > 1.4 ? 0 : exp(-s * 6.5) * min(1, s * 16) + 0.55 * (s > 0.27 ? exp(-(s - 0.27) * 7.5) * min(1, (s - 0.27) * 16) : 0);
  const hb = T => kick(since(T));

  // ---- The land. ----
  const MOUNT = [160, 0, 1150], MR = 330, MH = 430, TOWER = [0, 0, 350];
  const hill = (x, z) => 26 * (nz(x / 170 + 7, z / 170) - 0.5) + 9 * (nz(x / 52, z / 52 + 3) - 0.5) - 20 * exp(-((x - riverX(z)) ** 2) / 2600);
  const riverX = z => 30 * sin(z / 210) + 14 * sin(z / 83 + 1);
  // The ground in strips from far to near. Each strip is one long gradient, so hills shade softly for few calls. col(x, z, h,
  // slope, d) gives [r, g, b]; rows lie still in the world, across the way the camera looks (dir).
  function ground(c, P, { dir = P.yaw, far = 1500, step = 11, n = LITE ? 9 : 14, H = hill, col, wide = 1, x0 = 0 }) {
    const fx = sin(dir), fz = cos(dir), along = P.pos[0] * fx + P.pos[2] * fz, side = P.pos[0] * fz - P.pos[2] * fx, rows = [], st = LITE ? step * 1.35 : step;
    const k0 = ceil((along + 10) / st), k1 = floor((along + far) / st);
    for (let k = k0; k <= k1; k++) { const d = k * st - along; if (d > 60 && k % 3) continue; if (d > 320 && k % 6) continue; if (d > 800 && k % 12) continue; rows.push(k * st); }
    let last = null; const cp = cos(P.pitch), sp = sin(P.pitch);
    for (let r = rows.length - 1; r >= 0; r--) {
      const a = rows[r], d = a - along, half = (hypot(d, P.pos[1]) * (seen.x1 - seen.x0) / 2 / P.f * 1.3 + 60) * wide, pts = [], cols = [];
      for (let i = 0; i <= n; i++) {
        const s = side + x0 + half * (2 * i / n - 1), x = a * fx + s * fz, z = a * fz - s * fx, h = H(x, z), q = P.view([x, h, z]); if (q[2] < P.near) { q[2] = P.near; }
        const e = H(x + 14, z) - h, g = H(x, z + 14) - h; pts.push([P.f * q[0] / q[2], -P.f * q[1] / q[2]]); cols.push(col(x, z, h, [e / 14, g / 14], d));
      }
      const low = last || null; last = pts;
      const X0 = pts[0][0], X1 = pts[n][0]; if (!(X1 - X0 > 1)) continue;
      const g = c.createLinearGradient(X0, 0, X1, 0); cols.forEach((k, i) => g.addColorStop(unit((pts[i][0] - X0) / (X1 - X0)), rgb(k[0], k[1], k[2])));
      // Down to the next row, which paints over its own part.
      const down = r ? null : seen.y1; c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]));
      const nx = r ? 150 + 2600 / max(6, d) * 8 : 0, yb = down ?? min(seen.y1 + 10, max(...pts.map(q => q[1])) + nx); c.lineTo(X1, yb); c.lineTo(X0, yb); c.closePath(); c.fillStyle = g; c.fill();
    }
  }
  const LAND = { moss: hex3('#16323c'), lit: hex3('#3f8288'), haze: hex3('#5f93a6'), stone: hex3('#6f6a7c'), stoneD: hex3('#3a3646'), snow: hex3('#cfe2f2') };
  const mix3 = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];

  // ---- The sky: night, stars, and a vault of pale bands that is somebody's ribs. They rise with the breath. ----
  const STARS = list(150, i => [noise(i) * tau, 0.06 + 1.3 * noise(i + 40) ** 1.4, 0.4 + noise(i + 80), noise(i + 120)]);
  function sky(c, P, T, X, Y, { top = '#060b1e', mid: m1 = '#12304c', low = '#4f8ea2', ribs = 1, rib = '#bfe6ee', z0 = -400, n = 9, cold = 0, cx = 0, cz = 0, R = 1150 } = {}) {
    const b = br(T), hy = P.horizon, g = c.createLinearGradient(0, hy - 1000, 0, hy + 30); g.addColorStop(0, top); g.addColorStop(0.55, m1); g.addColorStop(0.9, tint(m1, low, 0.55 + 0.25 * b)); g.addColorStop(1, low); c.fillStyle = g; c.fillRect(-X - 90, -Y - 90, 2 * X + 180, 2 * Y + 180);
    for (const [az, el, s, tw] of STARS) { const q = farPoint(P, az, el); if (!q || abs(q[0]) > X || abs(q[1]) > Y) continue; c.fillStyle = rgba('#dff2ff', (0.25 + 0.5 * tw) * (0.8 + 0.2 * sin(T * (0.6 + tw) + az * 9))); const w = 1.5 + 2.4 * s * tw; c.fillRect(q[0] - w / 2, q[1] - w / 2, w, w); }
    if (!ribs) return; const k = 1 + 0.085 * b + 0.012 * hb(T), m = some(28, 0.7), A = u => u * 1.72;
    // The breastbone is a river of fine light overhead; the ribs leave it on both sides.
    const mw = [], me = []; for (let i = 0; i <= 12; i++) { const z = cz + z0 - 200 + i * 270, y = -60 + R * k * 0.72 * 1.22 + 20 * sin(i * 1.3), w = 26 + 16 * noise(i); const q = P.proj([cx - w, y, z]), p = P.proj([cx + w, y, z]); if (q && p) { mw.push(q); me.push(p); } }
    if (mw.length > 3) { const n0 = mw[0], n1 = mw[mw.length - 1], gb = c.createLinearGradient(n0[0], n0[1], n1[0], n1[1]); gb.addColorStop(0, rgba(rib, 0)); gb.addColorStop(0.3, rgba(rib, 0.2 * ribs)); gb.addColorStop(1, rgba(rib, 0)); poly(c, [...mw, ...me.reverse()], gb); }
    for (let i = n - 1; i >= 0; i--) {
      const z = cz + z0 + i * 300, d = z - P.pos[2]; const near = unit((d - 60) / 400) * unit(1.25 - d / 3200); if (near <= 0.02) continue;
      for (const s of sides) {
        const out = [], inn = []; for (let j = 0; j <= m; j++) { // down one side, swinging forward as ribs do, thin at both ends
          const u = j / m, a = A(u), w = (6 + 40 * sin(PI * min(1, u * 1.15 + 0.08)) ** 0.7) * k, r = R * k, x = cx + s * (16 + r * sin(a) * 1.02), y = -60 + r * (0.72 + 0.05 * b) * (cos(a) * 1.12 + 0.1) - 130 * sin(u * PI) * u, zz = z - 420 * u * u;
          const q = P.proj([x, y, zz]), p = P.proj([x - s * w * sin(a) * 0.4, y - w * 0.8, zz + w * 0.9]); if (q && p) { out.push(q); inn.push(p); } }
        if (out.length < 4) continue; const e = out[out.length - 1], f = out[0], a = ribs * near * (0.24 + 0.12 * b) * (1 - 0.5 * cold), g2 = c.createLinearGradient(f[0], f[1], e[0], e[1]);
        g2.addColorStop(0, rgba(rib, a * 0.75)); g2.addColorStop(0.45, rgba(rib, a)); g2.addColorStop(1, rgba(rib, 0)); c.fillStyle = g2; c.beginPath(); [...out, ...inn.reverse()].forEach((p, j) => j ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fill();
        const g3 = c.createLinearGradient(f[0], f[1], e[0], e[1]); g3.addColorStop(0, rgba(white, a)); g3.addColorStop(0.5, rgba(white, a * 1.7)); g3.addColorStop(1, rgba(rib, 0)); for (const [w, al] of [[9, 0.25], [2.4, 1]]) { c.strokeStyle = g3; c.globalAlpha = al; c.lineWidth = w; c.beginPath(); out.forEach((p, j) => j ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); } c.globalAlpha = 1;
      }
    }
  }

  // ---- Water. A river is a list of [x, y, z, half width]; a beat sends a red glow down it from its first point. ----
  const RIVER = list(64, i => { const z = 1080 - i * 17; return [riverX(z), hill(riverX(z), z) + 7, z, 17 + i * 0.12]; });
  function water(c, P, T, W, { a = 1, fog = 60, far = 1500, cold = () => 0, speed = 560, dry = 0, lit, gold } = {}) {
    let p0 = null, s0 = 0, len = 0; const s = since(T), q = []; if (a <= 0.01) return;
    for (let i = 0; i < W.length; i++) { const [x, y, z, w] = W[i], [x1, , z1] = W[min(W.length - 1, i + 1)], [x2, , z2] = W[max(0, i - 1)], dx = x1 - x2, dz = z1 - z2, l = hypot(dx, dz) || 1, nx = -dz / l * w, nzz = dx / l * w; if (i) len += hypot(x - W[i - 1][0], z - W[i - 1][2]); q.push([P.view([x + nx, y, z + nzz]), P.view([x - nx, y, z - nzz]), len, x, z]); }
    for (let i = q.length - 1; i > 0; i--) {
      const [a1, b1, l1, x, z] = q[i], [a2, b2] = q[i - 1], v = clipNear([a1, b1, b2, a2], P.near); if (v.length < 3) continue; const d = (a1[2] + b1[2]) / 2, t = v.map(P.screen); if (t.every(p => p[0] < seen.x0) || t.every(p => p[0] > seen.x1) || t.every(p => p[1] > seen.y1)) continue;
      let g = 0; for (const e of [s, s + 1.5]) { const u = (e * speed - l1) / 190; g = max(g, u > 0 ? exp(-u * 1.5) * min(1, u * 5) : 0); } g *= exp(-l1 / 1500); const k = cold(x, z), m = lit ? lit(l1) : 0, fogU = unit((d - fog) / far) ** 0.8;
      let col = mix3([30, 60, 92], [112, 178, 204], 0.34 + 0.16 * sin(l1 / 70 - T * 1.6) + 0.1 * sin(l1 / 23 + T)); col = mix3(col, [255, 84, 62], unit(g * 1.15) * (1 - k)); col = mix3(col, [92, 88, 108], k * 0.9); if (m) col = mix3(col, [214 + 30 * sin(l1 / 14 - T * 3), 158 + 24 * sin(l1 / 14 - T * 3), 84], m * 0.86); col = mix3(col, [110, 150, 170], fogU * (1 - 0.6 * max(g, m)));
      poly(c, t, rgba('#' + col.map(n => round(min(255, n)).toString(16).padStart(2, '0')).join(''), a)); if (d < 500 && v.length === 4) { const w = max(1, 260 / d); for (const [p, q] of [[0, 3], [1, 2]]) line(c, [t[p], t[q]], rgba('#d8f0ff', 0.45 * a * (1 - fogU)), w); const e = 0.2 + 0.6 * noise(i * 7.7), y0 = frac(noise(i) + T * 0.25), gx = (A, B, u) => [lerp(A[0], B[0], u), lerp(A[1], B[1], u)], m1 = gx(gx(t[0], t[3], y0), gx(t[1], t[2], y0), e), m2 = gx(gx(t[0], t[3], y0), gx(t[1], t[2], y0), e + 0.22); line(c, [m1, m2], rgba(white, 0.4 * a * sin(PI * y0)), w * 0.9); } if (g > 0.12 && k < 0.6 || m > 0.1) { const w = abs(t[0][0] - t[1][0]); lay(c, () => glow(c, (t[0][0] + t[1][0]) / 2, (t[0][1] + t[2][1]) / 2, min(420, w * 1.1 + 12), m > g ? WARM : RED, 0.4 * max(g * (1 - k), m) * a)); }
    }
  }

  // ---- The lung trees: tall trunks that fork in twos all the way up, with a fine pale crown. Painted once, alive and as
  // stone, in five depths of mist. ----
  const TW = 350, TH = 470, KIND = LITE ? 3 : 5, FOG = 5, MIST = '#7fb4c4';
  function treePic(k, stone) {
    return texture(TW, TH, c => {
      const A = stone ? ['#9d97a8', '#6d6779', '#353042', '#c8c2d2'] : ['#5f9aa2', '#27505c', '#0f2530', '#a9dcd8'], L = stone ? ['#a49eb0', '#77718a', '#443f52'] : ['#c9f4e6', '#6db7b2', '#256170']; let s = k * 37 + 5; const rnd = () => noise(s++ * 1.37 + 3), tips = [];
      const limb = (x, y, a, l, w, d) => {
        const bend = (rnd() - 0.5) * 0.22, x1 = x + sin(a) * l, y1 = y - cos(a) * l, mx = (x + x1) / 2 + cos(a) * bend * l, my = (y + y1) / 2 + sin(a) * bend * l, w1 = w * (d ? 0.7 : 0.62), px = cos(a), py = sin(a);
        const g = c.createLinearGradient(x - px * w, y - py * w, x + px * w, y + py * w); g.addColorStop(0, A[0]); g.addColorStop(0.35, A[1]); g.addColorStop(1, A[2]); c.fillStyle = g;
        c.beginPath(); c.moveTo(x - px * w, y - py * w); c.quadraticCurveTo(mx - px * w * 0.9, my - py * w * 0.9, x1 - px * w1, y1 - py * w1); c.lineTo(x1 + px * w1, y1 + py * w1); c.quadraticCurveTo(mx + px * w * 0.9, my + py * w * 0.9, x + px * w, y + py * w); c.fill();
        if (w > 1.6) { c.strokeStyle = rgba(A[3], 0.5); c.lineWidth = max(0.6, w * 0.16); c.beginPath(); c.moveTo(x - px * w * 0.82, y - py * w * 0.82); c.quadraticCurveTo(mx - px * w * 0.74, my - py * w * 0.74, x1 - px * w1 * 0.82, y1 - py * w1 * 0.82); c.stroke(); }
        if (d >= 5 || l < 9) { tips.push([x1, y1]); return; } if (d > 1) tips.push([mx, my]);
        const sp = 0.34 + 0.2 * rnd() + d * 0.045, t = rnd() * 0.14 - 0.07; limb(x1, y1, a - sp + t, l * (d ? 0.75 : 0.46) * (0.85 + 0.3 * rnd()), w1 * 0.8, d + 1); limb(x1, y1, a + sp + t, l * (d ? 0.75 : 0.46) * (0.85 + 0.3 * rnd()), w1 * 0.8, d + 1);
      };
      // The foot widens into roots.
      c.fillStyle = A[2]; c.beginPath(); c.moveTo(TW / 2 - 24, TH - 2); c.quadraticCurveTo(TW / 2 - 9, TH - 12, TW / 2 - 7, TH - 50); c.lineTo(TW / 2 + 7, TH - 50); c.quadraticCurveTo(TW / 2 + 10, TH - 12, TW / 2 + 26, TH - 2); c.fill();
      limb(TW / 2, TH - 8, (rnd() - 0.5) * 0.06, 158 + 26 * rnd(), 8.5, 0);
      tips.sort((a, b) => b[1] - a[1]); for (const [x, y] of tips) { const r = 15 + 10 * rnd(); for (let i = 0; i < (stone ? 16 : 30); i++) { const a = rnd() * tau, d = sqrt(rnd()) * r, up = unit(0.5 - (sin(a) * d) / r * 0.6 - cos(a) * d / r * 0.25); c.fillStyle = rgba(up > 0.6 ? L[0] : up > 0.33 ? L[1] : L[2], stone ? 0.95 : 0.72); const q = (stone ? 2.4 : 1.5) + 1.9 * rnd(), X = x + cos(a) * d, Y1 = y + sin(a) * d * 0.8; if (X < 5 || X > TW - 6 || Y1 < 5) continue; if (stone) c.fillRect(X - q / 2, Y1 - q / 2, q * 1.5, q); else { c.beginPath(); c.ellipse(X, Y1, q * 1.3, q * 0.72, a, 0, tau); c.fill(); } } }
      if (stone) { c.globalCompositeOperation = 'source-atop'; c.strokeStyle = rgba('#2a2536', 0.55); c.lineWidth = 1.4; for (let y = TH - 20; y > 210; y -= 17) { c.beginPath(); c.moveTo(TW / 2 - 24, y); c.lineTo(TW / 2 - 4, y - 5); c.lineTo(TW / 2 + 5, y + 1); c.lineTo(TW / 2 + 24, y - 4); c.stroke(); } }
    });
  }
  const fogged = (pic, u, col) => texture(pic.width, pic.height, c => { c.drawImage(pic, 0, 0); c.globalCompositeOperation = 'source-atop'; c.fillStyle = rgba(col, u); c.fillRect(0, 0, pic.width, pic.height); });
  const TREES = list(KIND * 2, i => lazy(() => { const p = treePic(i % KIND, i >= KIND); return list(FOG, f => f ? fogged(p, f / (FOG - 1) * 0.78, i >= KIND ? '#7d93a8' : MIST) : p); }));
  // Two woods, one on each side of the valley, and the thin edge of them along the river.
  const WOODS = (() => {
    const o = []; for (let i = 0; i < 4200; i++) { const s = i % 2 ? 1 : -1, x = s * (62 + 690 * noise(i * 1.31) ** 1.15), z = 560 + 1350 * noise(i * 2.17 + 9); if (s > 0 && hypot(x - MOUNT[0], z - MOUNT[2]) < MR * 1.06) continue; if (abs(x - riverX(z)) < 46) continue; o.push({ x, z, y: 0, s: 0.72 + 0.62 * noise(i + 77) ** 1.5, k: i % KIND, ph: noise(i * 3.3) }); }
    // Nobody stands on someone else's feet.
    const keep = [], cell = new Map(); for (const t of o) { const a = floor(t.x / 20), b = floor(t.z / 20); let ok = true; for (let i = -1; i < 2 && ok; i++) for (let j = -1; j < 2; j++) for (const q of cell.get((a + i) + ':' + (b + j)) || []) if (hypot(q.x - t.x, q.z - t.z) < 19) { ok = false; break; } if (!ok) continue; const id = a + ':' + b; (cell.get(id) || cell.set(id, []).get(id)).push(t); t.y = hill(t.x, t.z); keep.push(t); }
    return keep;
  })();
  const TALL = 96, leanAt = (T, t) => -0.1 + 0.34 * br(T - 0.5 * t.ph) + 0.012 * sin(T * 1.7 + t.ph * 20);
  // (Between two depths of mist the next one fades in over the last.)
  // One tree: two slices, so it bends rather than tips. cold: how far up the stone has climbed (0 to 1).
  function tree(c, P, t, v, T, cold, still, fogU, a = 1) {
    const k = P.f / v[2] * t.s, h = TALL * k * (1 + 0.012 * hb(T) * (1 - cold)), w = h * TW / TH, x = P.f * v[0] / v[2], y = -P.f * v[1] / v[2], fu = clamp(fogU, 0, 1) * (FOG - 1), f0 = min(FOG - 2, floor(fu)), fr = unit((fu - f0 - 0.34) / 0.32), ln = still;
    const at = u => u < 0.42 ? 0.42 * ln * u : 0.42 * ln * 0.42 + (ln * 1.45) * (u - 0.42); // how far the trunk has gone sideways at height u
    const slice = (pic, u0, u1) => { if (u1 - u0 < 0.002) return; for (const [p, q, s] of [[0, 0.42, 0.42 * ln], [0.42, 1, 1.45 * ln]]) { const l = max(p, u0), r = min(q, u1); if (r <= l) continue; c.save(); c.transform(1, 0, -s, 1, x + at(l) * h, y - l * h); c.drawImage(pic, 0, TH * (1 - r), TW, TH * (r - l), -w / 2, -(r - l) * h, w, (r - l) * h + 0.5); c.restore(); } };
    const all = f => { const live = TREES[t.k]()[f], st = TREES[t.k + KIND]()[f]; if (h < (LITE ? 130 : 60)) { c.save(); c.transform(1, 0, -ln, 1, x, y); c.drawImage(cold > 0.5 ? st : live, -w / 2, -h, w, h); c.restore(); } else { slice(live, cold, 1); slice(st, 0, cold); } };
    c.save(); c.globalAlpha *= a; if (fr < 1) all(f0); if (fr > 0) { c.globalAlpha *= fr; all(f0 + 1); } c.restore(); if (h > 90 && cold > 0.01 && cold < 0.99) lay(c, () => glow(c, x + at(cold) * h, y - cold * h, w * 0.3, '#cfe0ff', 0.5 * a * min(1, (h - 90) / 60)));
  }

  // What grows between the trunks: ferns with small lit tips, and the same as stone.
  const fernPic = (k, stone) => texture(240, 150, c => { const C = stone ? ['#322e40', '#5d586d', '#8f899c', '#bdb7c8'] : ['#0f333e', '#24696f', '#4aa39f', '#b6f2de']; for (let i = 0; i < 10; i++) { const a = -1.35 + 2.7 * ((i * 7) % 10 + 0.5 * noise(i + k * 9)) / 9.5, l = 84 + 50 * noise(i * 3 + k), x0 = 120, y0 = 148, mx = x0 + sin(a) * l * 0.5, my = y0 - (0.55 + 0.45 * cos(a)) * l * 1.05, x1 = x0 + sin(a) * l * 1.1, y1 = my + 30 * abs(sin(a)) - 6, A = (u, p, q, r) => (1 - u) ** 2 * p + 2 * u * (1 - u) * q + u * u * r, top = i > 4; c.strokeStyle = C[0]; c.lineWidth = 2; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(mx, my, x1, y1); c.stroke();
    for (let j = 2; j < 22; j++) { const u = j / 22, x = A(u, x0, mx, x1), y = A(u, y0, my, y1), x2 = A(u + 0.04, x0, mx, x1), y2 = A(u + 0.04, y0, my, y1), w = 17 * sin(PI * min(1, u * 0.86 + 0.12)) + 2, t = atan2(y2 - y, x2 - x); for (const s1 of sides) { c.save(); c.translate(x, y); c.rotate(t + s1 * 1.05); c.fillStyle = j > 18 ? C[3] : s1 < 0 === sin(a) > 0 ? C[top ? 2 : 1] : C[top ? 1 : 0]; c.beginPath(); c.ellipse(w * 0.5, 0, w * 0.52, stone ? 2.1 : 2.5, 0, 0, tau); c.fill(); c.restore(); } } } });
  const FERNS = list(6, i => lazy(() => { const p = fernPic(i % 3, i > 2); return [p, fogged(p, 0.5, i > 2 ? '#7d93a8' : MIST)]; }));
  const wheatPic = lazy(() => texture(150, 130, c => { for (let i = 0; i < 20; i++) { const a = -0.55 + 1.1 * noise(i * 3.3), l = 70 + 50 * noise(i + 5), x0 = 75 + 20 * (noise(i + 9) - 0.5), x1 = x0 + sin(a) * l, y1 = 128 - cos(a) * l, C = ['#8a5a24', '#c98f3c', '#ffd77e'][i % 3]; c.strokeStyle = C; c.lineWidth = 2; c.beginPath(); c.moveTo(x0, 129); c.quadraticCurveTo(x0 + sin(a) * l * 0.3, 128 - l * 0.6, x1, y1); c.stroke(); for (let j = 0; j < 6; j++) { c.fillStyle = j % 2 ? '#ffe7a6' : '#f0b650'; c.beginPath(); c.ellipse(x1 + (j % 2 ? 3 : -3) - sin(a) * j * 4.6, y1 + j * 4.6, 2.2, 4.4, a + (j % 2 ? 0.5 : -0.5), 0, tau); c.fill(); } } }));
  // One fern to a square of ground, for the squares the camera sees.
  function ferns(out, P, X, G = 12.5, reach = 210, dry = false) { const a = P.pos[0], b = P.pos[2], g = LITE ? G * 1.3 : G, m = ceil(reach / g), i0 = floor(a / g), j0 = floor(b / g); for (let j = -1; j <= m; j++) for (let i = -m; i <= m; i++) { const n = (i0 + i) * 57.3 + (j0 + j) * 131.9, r = noise(n); if (r < 0.1) continue; const x = (i0 + i + noise(n + 1)) * g, z = (j0 + j + noise(n + 2)) * g; if (!dry && abs(x - riverX(z)) < 30) continue; const dx = x - a, dz = z - b; if (dx * dx + dz * dz > reach * reach) continue; const v = P.view([x, hill(x, z) - 1, z]); if (v[2] < 9 || abs(P.f * v[0] / v[2]) > X + P.f / v[2] * 24) continue; out.push([v[2], 3, { x, z, r, k: floor(r * 99) % 3, s: 0.6 + 0.9 * noise(n + 4) }, v]); } }
  function fern(c, P, o, v, T, cu, reach = 210) { const k = P.f / v[2] * o.s * 0.088, w = 240 * k, h = 150 * k * (1 + 0.03 * hb(T) * (1 - cu)), x = P.f * v[0] / v[2], y = -P.f * v[1] / v[2], far2 = unit((v[2] - 88) / 44), ln = lerp(leanAt(T, { ph: o.r }) * 1.3, 0.2, cu); c.save(); c.globalAlpha *= unit((reach - v[2]) / 60) * unit((v[2] - 9) / 7); c.transform(1, 0, -ln, 1, x, y); const A = c.globalAlpha, two = (F, a) => { if (far2 < 1) { c.globalAlpha = A * a; c.drawImage(F[0], -w / 2, -h, w, h); } if (far2 > 0) { c.globalAlpha = A * a * far2; c.drawImage(F[1], -w / 2, -h, w, h); } }; if (cu < 1) two(FERNS[o.k](), 1); if (cu > 0) two(FERNS[o.k + 3](), cu); c.restore(); }

  // ---- Mist. ----
  const fogPic = list(3, i => lazy(() => puff(i * 7 + 2, { hi: '#e6f7fa', mid: '#a9cfdb', lo: '#6c9fb4', from: [-0.3, -1], size: 256, lobes: 40 })));
  const snowPic = list(3, i => lazy(() => puff(i * 5 + 40, { hi: '#ffffff', mid: '#dbe9fa', lo: '#9db6da', from: [-0.5, -1], size: 192, lobes: 44 })));
  const dustPic = list(3, i => lazy(() => puff(i * 5 + 70, { hi: '#d9d2de', mid: '#9a92a6', lo: '#56506a', from: [-0.5, -1], size: 192, lobes: 40 })));
  // ---- The small light: the hero inside. e: its strength, 0 to 1. ----
  function ember(c, P, p, T, e, { r = 1, tail } = {}) {
    const q = P.proj(p); if (!q || q[2] < 12) return; const k = P.f / q[2] * r, x = q[0], y = q[1], pul = 1 + 0.05 * sin(T * 5.1) + 0.16 * hb(T);
    lay(c, () => {
      if (tail) tail.forEach((w, i) => { const v = P.proj(w); if (v) { const u = 1 - i / tail.length; glow(c, v[0], v[1], min(500, P.f / v[2] * r * (5 * u + 1)), WARM, 0.5 * u * e); } });
      glow(c, x, y, min(900, k * 60 * pul), WARM, 0.5 * e); glow(c, x, y, min(600, k * 20 * pul), GOLD, 0.95 * e); glow(c, x, y, min(200, k * 6.5 * pul), '#fff6dc', 1); glow(c, x, y, min(160, k * 4 * pul), '#fff6dc', 1);
      for (let i = 0; i < some(16); i++) { const a = T * (0.8 + noise(i)) + i * 2.4, d = k * (4 + 9 * noise(i + 5)) * (0.6 + 0.6 * e), s = max(1.2, k * 0.55 * (0.5 + noise(i + 9))); c.fillStyle = rgba('#ffe2a0', (0.35 + 0.6 * frac(noise(i) + T * 0.5)) * e); c.fillRect(x + cos(a) * d, y + sin(a * 1.3) * d * 0.8, s, s); }
    });
  }

  // ---- The forest scene, 34 to 64. ----
  // When the stone reaches a place: it comes out of the ground in the left wood and spreads to both.
  const COLD = [-150, 1010], coldAt = (x, z) => 53.4 + hypot(x - COLD[0], (z - COLD[1]) * 0.8) / 62 + 0.9 * nz(x / 40, z / 40);
  const emberPath = route([[34, [-40, 150, 760]], [36.4, [-116, 74, 742]], [38.6, [-130, 20, 770]], [40, [-124, 13, 790]], [41.2, [-122, 15, 798]], [43.4, [-140, 30, 850]], [46, [-116, 52, 920]], [48.6, [-120, 122, 985]], [51.6, [-128, 128, 1040]], [53.6, [-128, 116, 1000]], [55, [-140, 60, 930]], [56.4, [-112, 30, 880]], [58, [-84, 26, 836]], [59.4, [-77, 32, 812]], [61.6, [-77, 31, 812]], [62.6, [-40, 10, 838]], [64, [10, -2, 880]]]);
  const camF = route([[34, [-120, 30, 640, -118, 76, 800]], [38.6, [-134, 27, 690, -130, 44, 800]], [41.4, [-128, 21, 742, -126, 33, 830]], [44, [-128, 24, 775, -132, 60, 900]], [46.6, [-112, 74, 770, -90, 104, 990]], [49.6, [6, 212, 560, 14, 150, 1000]], [53, [14, 226, 600, 20, 150, 1040]], [54.6, [-86, 108, 740, -134, 50, 940]], [56.4, [-104, 27, 776, -112, 44, 900]], [59, [-92, 23, 744, -82, 41, 830]], [61.6, [-90, 22, 756, -74, 41, 840]], [64, [-40, 24, 790, 30, 30, 960]]]);
  const emberE = T => 0.6 + 0.4 * rise(T, 42, 46) - 0.35 * rise(T, 55, 58) + 0.3 * rise(T, 61, 62.4);
  function forest(c, P, T, X, Y) {
    const b = br(T), fl = T > 54 ? 1 : 0, L = emberPath(T), e = emberE(T), dawn = rise(T, 34, 38), F0 = 60, FAR = lerp(420, 1500, rise(T, 44.6, 48.5)) * lerp(0.5, 1, dawn), low = tint('#4f8ea2', '#54627c', go(T, 54, 60));
    sky(c, P, T, X, Y, { low, cz: 700, cold: go(T, 54, 62) * 0.6 });
    const fogc = hex3(low), heart = hb(T);
    // The mountain far off, so the forest is somewhere.
    
    const warm = (x, z) => { const d = (x - L[0]) ** 2 + (z - L[2]) ** 2; return d > 2600 ? 0 : (1 - d / 2600) ** 2 * e * unit(1.5 - abs(L[1]) / 90); };
    ground(c, P, { dir: 0.02, far: 1500, col: (x, z, h, s, d) => {
      const cu = T > 53 ? rise(T, coldAt(x, z) - 0.3, coldAt(x, z) + 0.8) : 0, l = unit(0.42 - s[0] * 1.6 + s[1] * 1.1 + 0.25 * (nz(x / 16, z / 16) - 0.5)); let k = mix3(LAND.moss, LAND.lit, l * (0.7 + 0.3 * b)); if (cu) k = mix3(k, mix3(LAND.stoneD, LAND.stone, l), cu);
      const w = warm(x, z); if (w) k = mix3(k, [255, 190, 104], w * 0.5); return mix3(k, fogc, unit((d - F0) / FAR) ** 0.8);
    } });
    water(c, P, T, MAIN, { a: unit((T - 36) / 3), fog: F0, far: FAR, cold: (x, z) => T > 53 ? rise(T, coldAt(x, z), coldAt(x, z) + 0.9) : 0 });
    // Everything that stands, far to near.
    const out = [], near = lerp(15, 26, hold(T, 45.6, 47.4, 53.6, 55));
    for (const t of WOODS) {
      const v = P.view([t.x, t.y - 1, t.z]); if (v[2] < near || v[2] > FAR * 1.15) continue; const sx = P.f * v[0] / v[2], w = P.f / v[2] * TALL * 1.05; if (sx < -X - w || sx > X + w) continue; if (-P.f * v[1] / v[2] < -Y - 20) continue; const thin = LITE && t.ph > 0.62 ? unit((330 - v[2]) / 90) : 1; if (thin <= 0) continue; v[3] = thin;
      out.push([v[2], 0, t, v]);
    }
    // Mist: drawn in on the way in, let go on the way out, and standing still where the stone has been.
    const nb = some(64, 0.6); for (let i = 0; i < nb; i++) { const s = i % 2 ? 1 : -1, x = s * (20 + 640 * noise(i + 500) ** 1.4) - 60, z = P.pos[2] + 40 + (noise(i * 1.9 + 70) * 900 + 150 * b * (0.6 + noise(i)) + T * 3) % 900, y = hill(x, z) + 8 + 26 * noise(i + 3) + 26 * (1 - b); const v = P.view([x, y, z]); if (v[2] > 24 && v[2] < 1000) out.push([v[2], 1, i, v]); }
    const le = P.view(L); if (le[2] > 10) out.push([le[2], 2, 0, le]);
    const fr1 = 1 - hold(T, 45.4, 46.8, 53.9, 55); if (fr1 > 0) ferns(out, P, X, 10.5, 60 + 100 * fr1);
    if (T > 53) fingersIn(out, c, P, T, low); farMount(out, c, P, T, low);
    for (const p of out) p.k = p[3] ? hypot(p[3][0], p[3][1], p[3][2]) : p[0]; out.sort((p, q) => q.k - p.k); // by distance, which a turning camera does not change
    for (const [d, kind, t, v] of out) {
      if (kind === 0) { const u = unit((d - F0) / FAR) ** 0.8, ca = coldAt(t.x, t.z), safe = hypot(t.x + 77, t.z - 822) < 30 ? 7.4 : 0, cu = T > 53 ? rise(T, ca + safe, ca + safe + 1.9) : 0, still = cu > 0 ? lerp(leanAt(ca + safe + 0.3, t), leanAt(T, t), (1 - unit(cu * 3))) : leanAt(T, t); tree(c, P, t, v, T, cu, still, u, unit((d - near) / 14) * v[3] * unit((FAR * 1.15 - d) / (FAR * 0.2))); }
      else if (kind === 1) { const r = P.f / d * (46 + 40 * noise(t + 30)), a = (0.2 + 0.34 * (1 - b)) * unit((d - 24) / 90) * unit((1000 - d) / 300) * dawn; billow(c, fogPic[t % 3](), P.f * v[0] / d, -P.f * v[1] / d, r, a, sin(T * 0.1 + t) * 0.3); }
      else if (kind === 2) ember(c, P, L, T, e, { tail: list(8, i => emberPath(T - 0.07 * (i + 1))) });
      else if (kind === 3) fern(c, P, t, v, T, T <= 53 ? 0 : rise(T, coldAt(t.x, t.z) - 0.2, coldAt(t.x, t.z) + 0.7), 60 + 100 * fr1);
      else t();
    }
    // Motes that fly with the air: in, and out again.
    lay(c, () => { for (let i = 0; i < some(90, 0.6); i++) { const q = P.proj([P.pos[0] + (noise(i) - 0.5) * 240, P.pos[1] - 30 + 90 * noise(i + 9), P.pos[2] + 20 + (noise(i + 20) * 260 + 120 * b + 400) % 260]); if (!q) continue; const s = min(7, 260 / q[2]); c.fillStyle = rgba('#d8fff2', 0.16 + 0.4 * noise(i + 33)); c.fillRect(q[0], q[1], s, s); } });
  }
  // ---- The underground empire's hand: carved stone, a ring of carving at every joint. The same stone outside and inside. ----
  // Its own units: the wrist at 0, the palm up along y, the inside of the hand toward -z.
  const sA = mats.matte(STONE, { spec: 0.1, gloss: 12 }), sB = mats.matte('#746e82', { spec: 0.08 }), sC = mats.matte('#a8a2b2', { spec: 0.14, gloss: 14 }), sD = mats.matte(STONE_D);
  const grainy = (M, k = 0) => facet(M, (n, p) => { const u = nz(p[0] / 9 + k, p[1] / 11 + p[2] / 9); return u > 0.66 ? sC : u < 0.3 ? sB : sA; });
  const ringM = (w, d, y, h, m = sC) => loft([{ y: y - h / 2, rx: w, rz: d, e: 3.4 }, { y: y - h / 5, rx: w * 1.12, rz: d * 1.14, e: 3.4 }, { y: y + h / 5, rx: w * 1.12, rz: d * 1.14, e: 3.4 }, { y: y + h / 2, rx: w, rz: d, e: 3.4 }]).mesh(less(12, 8), 3, m, { caps: false });
  const bone = (l, w, w2, tip, k) => join(grainy(loft(tip ? [{ y: -w * 0.5, rx: w * 0.9, rz: w * 0.86, e: 3 }, { y: l * 0.3, rx: w * 0.98, rz: w * 0.92, e: 3 }, { y: l * 0.74, rx: w2, rz: w2 * 0.92, e: 2.6 }, { y: l, rx: w2 * 0.5, rz: w2 * 0.5, e: 2.2 }] : [{ y: -w * 0.5, rx: w * 0.9, rz: w * 0.86, e: 3 }, { y: l * 0.24, rx: w * 0.94, rz: w * 0.88, e: 3 }, { y: l * 0.72, rx: w2 * 0.9, rz: w2 * 0.86, e: 3 }, { y: l + w2 * 0.2, rx: w2 * 0.94, rz: w2 * 0.9, e: 3 }]).mesh(less(12, 8), LITE ? 3 : 6, sA), k), ringM(w * 0.93, w * 0.89, l * 0.14, 4.4), tip ? move(plate0([[-w2 * 0.56, 0], [w2 * 0.56, 0], [w2 * 0.5, l * 0.34], [0, l * 0.42], [-w2 * 0.5, l * 0.34]], 2, sD, { bevel: 0.5 }), { at: [0, l * 0.5, w2 * 0.92 + 1.4], turn: [0, PI, 0] }) : ringM(w2 * 0.9, w2 * 0.86, l * 0.84, 3, sB));
  const FINGERS = [[-24.5, 60, 7.6, [22, 17, 14], 0.1], [-8.2, 64, 8.2, [26, 20, 16], 0.03], [8.4, 63, 8.2, [25, 19, 15], -0.03], [24.5, 57, 7.2, [20, 15, 13], -0.11]], THUMB = [30, 20, 9, [24, 21, 17]];
  const handM = lazy(() => {
    const palm = loft([{ y: -8, rx: 20, rz: 12, e: 3 }, { y: 8, rx: 27, rz: 14, e: 3 }, { y: 32, rx: 33.5, rz: 13.5, e: 3.4 }, { y: 54, rx: 34.5, rz: 11.5, e: 3.6 }, { y: 64, rx: 32, rz: 9, e: 3.4 }]);
    // Carved rings in the hollow of the hand.
    const eye = [9, 15, 21].map((r, i) => move(tube0(list(less(26, 16), j => { const a = j / less(26, 16) * tau; return [r * cos(a), r * sin(a) * 0.9, 0]; }), 1.5, 4, i % 2 ? sB : sC, { closed: true }), { at: [0, 35, -13.4] }));
    const arm = join(grainy(loft([{ y: -330, rx: 34, rz: 30, e: 3.2 }, { y: -190, rx: 30, rz: 26, e: 3 }, { y: -70, rx: 24, rz: 19, e: 3 }, { y: -2, rx: 18.5, rz: 12.5, e: 3 }]).mesh(less(14, 9), LITE ? 7 : 14, sA), 40), ...[-20, -28, -64, -110, -118, -170, -230, -238].map((y, i) => ringM(20.5 - y * 0.05, 15 - y * 0.055, y, i % 3 ? 5 : 8, i % 3 ? sB : sC)));
    return { palm: join(grainy(palm.mesh(less(18, 11), LITE ? 6 : 10, sA), 3), ...eye), arm, fingers: FINGERS.map(([, , w, l], i) => l.map((q, j) => bone(q, w * [1, 0.93, 0.85][j], w * [0.93, 0.85, 0.72][j], j === 2, i * 5 + j))), thumb: THUMB[3].map((q, j) => bone(q, THUMB[2] * [1.1, 1, 0.9][j], THUMB[2] * [1, 0.9, 0.74][j], j === 2, 30 + j)) };
  });
  // Where its stones go: at, R, s place the wrist; curl: how far each finger is closed (0 open, 1 a fist), thumb first.
  function handParts(at, R, s, curl, { spread = 1, arm = true } = {}) {
    const H = handM(), out = [{ M: H.palm, at, R, scale: s, mid: [0, 30, 0] }]; if (arm) out.push({ M: H.arm, at, R, scale: s, mid: [0, -60, 0], arm: true });
    const chain = (p0, R0, ls, Ms, bends) => { let p = add(at, app(R, p0), s), Q = mul(R, R0); Ms.forEach((M, j) => { Q = mul(Q, turn(-bends[j], 0, 0)); out.push({ M, at: p, R: Q, scale: s, mid: [0, ls[j] / 2, 0] }); p = add(p, app(Q, [0, ls[j], 0]), s); }); };
    FINGERS.forEach(([x, y, , l, a], i) => { const k = curl[i + 1] ?? curl[0]; chain([x, y, -1], turn(0, 0, a * 2.2 * spread * (1 - 0.8 * k)), l, H.fingers[i], [0.1 + 1.42 * k, 0.12 + 1.55 * k, 0.08 + 1.1 * k]); });
    const k = curl[0]; chain([THUMB[0] - 4, THUMB[1], -4], mul(turn(0, 0, -0.95 + 0.35 * k), turn(0, 1.1 * k + 0.25, 0)), THUMB[3], H.thumb, [0.2 + 0.7 * k, 0.15 + 0.6 * k, 0.1 + 0.6 * k]); return out;
  }
  const partMid = q => add(q.at, app(q.R, q.mid), q.scale);
  const showParts = (out, c, P, L, B, o) => { for (const q of L) for (const f of faces(c, P, q.M, q, B, o)) out.push(f); };
  // One finger of it, coming out of the ground: g, how much is out; k, its bend.
  function growing(out, c, P, B, [x, y, z], yaw, s, g, k, i = 1) {
    if (g <= 0.01) return; const H = handM().fingers[i % 4], ls = FINGERS[i % 4][3], full = (ls[0] + ls[1] + ls[2]) * s; let p = [x, y - full * (1 - g) - 2 * s, z], Q = turn(0, yaw, 0), parts = [];
    H.forEach((M, j) => { Q = mul(Q, turn(-k * [0.25, 0.7, 0.75][j], 0, 0)); parts.push({ M, at: p, R: Q, scale: s }); p = add(p, app(Q, [0, ls[j], 0]), s); });
    const d = P.view([x, y, z])[2]; if (d < 12) return; out.push([d, 9, () => { const I = []; showParts(I, c, P, parts, B); paint(I); const q = P.proj([x, y, z]); if (q) for (let j = 0; j < 7; j += LITE ? 2 : 1) { const r = P.f / q[2] * s * (9 + 6 * noise(j + x)); billow(c, dustPic[j % 3](), q[0] + (j - 3) * r * 0.5, q[1] + r * 0.1, r, 0.5 * min(1, g * 5), j); } }]);
  }
  // ---- The heart: a mountain with two summits and a spring between them. ----
  const mh = (x, z) => { const a = x - MOUNT[0], b = z - MOUNT[2], r = hypot(a, b) / MR; if (r >= 1) return 0; const th = atan2(b, a), e = 1 - r; return MH * (0.6 * e ** 1.3 + 0.46 * exp(-((a + 80) ** 2 + b * b) / 7400) + 0.35 * exp(-((a - 84) ** 2 + (b - 10) ** 2) / 5200)) * (1 - r ** 4) + e * r * (230 * (nz(th * 3.1 + 20, r * 3) - 0.5) + 120 * (nz(th * 8 + 9, r * 7) - 0.5)) + 16 * (nz(x / 17, z / 17) - 0.5) * e; };
  const ROCK = [mats.matte('#31506b'), mats.matte('#223a52'), mats.matte('#44688a')], SNOW = [mats.matte('#e9f4ff', { wrap: 0.35 }), mats.matte('#c4dcf2', { wrap: 0.3 })];
  const mountM = lazy(() => { const nu = LITE ? 30 : 54, nv = LITE ? 11 : 20; return facet(surface((u, v) => { const a = u * tau + 0.3, r = MR * (1 - v) ** 1.15, x = MOUNT[0] + r * cos(a), z = MOUNT[2] + r * sin(a); return [x, mh(x, z) - 14 * (1 - v) ** 6, z]; }, nu, nv, ROCK[0], { seam: true }), (n, p) => { if (hypot(p[0] - MOUNT[0], p[2] - MOUNT[2]) > MR * (0.8 + 0.1 * nz(p[0] / 30, p[2] / 30))) return 'foot'; const k = p[1] / MH + 0.3 * (nz(p[0] / 40, p[2] / 40) - 0.5) + (n[1] - 0.6) * 0.5; return k > 0.34 ? SNOW[nz(p[0] / 30, p[2] / 30 + 4) > 0.45 ? 0 : 1] : ROCK[floor(nz(p[0] / 26 + 3, p[2] / 26) * 2.99)]; }); });
  // The main river: from the spring, down the front of the mountain, and on through the valley.
  const SPRING = [172, 0, 1128], UPRIV = list(30, i => { const u = i / 29, z = lerp(SPRING[2], 812, u), x = lerp(SPRING[0], riverX(812), u * u * (3 - 2 * u)) + 26 * sin(u * 9) * sin(u * PI); return [x, mh(x, z) + 4, z, lerp(6, 16, u)]; });
  const MAIN = [...UPRIV, ...list(62, i => { const z = 796 - i * 17; return [riverX(z), hill(riverX(z), z) + 7, z, 16.5 + i * 0.12]; })];
  const SIDEW = sides.map(s => list(22, i => { const u = i / 21, a = -PI / 2 + s * (0.5 + 0.75 * u), r = 40 + 330 * u, x = MOUNT[0] + r * cos(a), z = MOUNT[2] + r * sin(a) * 0.96; return [x, mh(x, z) + 4, z, lerp(4, 11, u)]; }));
  const along = (L, u) => { const k = clamp(u, 0, 1) * (L.length - 1), i = min(L.length - 2, floor(k)), f = k - i; return [0, 1, 2].map(j => lerp(L[i][j], L[i + 1][j], f)); };
  const night = (fogc, near, far, o = {}) => lamps({ sun: { dir: [-0.55, 0.75, -0.5], col: '#cfe6ff', power: 0.75 }, amb: 0.42, sky: '#8fbcd8', ground: '#1c3448', rim: '#cfeaff', haze: [fogc, near, far, 0.86], ...o });
  // The stone that holds the summit, from behind. hug: how far it has closed; torn: seconds since the beat that broke it.
  const GRIPAT = T => [150, lerp(-620, 118, rise(T, 67, 73)), 1262];
  function gripParts(T) { const k = 0.1 + 0.5 * rise(T, 72.4, 74.9), Q = handParts(GRIPAT(T), turn(-0.5 * rise(T, 71, 74.6), 0, 0), 3.1, [k * 0.9, k * 0.92, k, k * 1.04, k * 1.1], { spread: 1.8 }), t = T - AGAIN - 0.05; if (t <= 0) return Q; return Q.map((q, i) => { const m = partMid(q), d = [(m[0] - 160) * 0.55 + 40 * (noise(i) - 0.5), 60 + 80 * noise(i + 4), 60 + 70 * noise(i + 8)], a = t * (0.4 + noise(i + 3)); return { ...q, fade: 1 - rise(t, 1.1, 1.9), at: [q.at[0] + d[0] * t, q.at[1] + d[1] * t - 130 * t * t, q.at[2] + d[2] * t], R: mul(turn(a * (i % 2 ? 1 : -1), 0, a * 0.7), q.R) }; }).filter(q => q.fade > 0.02); }
  function mountFaces(c, P, T, B, out, foot = '#3f6c80') { const M = mountM(), s = 1 + 0.02 * hb(T); for (const f of faces(c, P, M, { scale: 1, at: [0, 0, 0], R: [s, 0, 0, 0, s, 0, 0, 0, 1] }, B, { look: { foot: mats.matte(foot) } })) out.push(f); }

  // In the forest the mountain stands beyond the trees.
  function farMount(out, c, P, T, low) { const d = P.view([MOUNT[0], 0, MOUNT[2]])[2] - MR * 0.7; if (d < 40) return; out.push([d, 9, () => { const I = []; mountFaces(c, P, T, beams(night(low, 120, 1500), P.pos), I); paint(I); water(c, P, T, UPRIV, { fog: 60, far: 1400 }); for (const W of SIDEW) water(c, P, T, W, { fog: 60, far: 1400 }); lay(c, () => spot(c, P, [SPRING[0], mh(SPRING[0], SPRING[2]) + 20, SPRING[2] - 10], 120, RED, 0.16 + 0.5 * hb(T))); }]); }
  const CLAWS = [[-152, 1012, 0.4, 1.7, 52.9], [-176, 965, 0.9, 1.5, 53.3], [-118, 975, -0.3, 1.9, 53.6], [-190, 900, 1.2, 1.4, 54.4], [-96, 905, -0.9, 1.2, 55.2], [-150, 858, 0.3, 1.25, 56.4], [-60, 880, -1.4, 1.05, 58.2], [-122, 812, 0.9, 1, 59.3], [-52, 790, -2.2, 0.95, 60.4], [-98, 846, 0.2, 1.1, 60.9], [30, 990, -1, 1.6, 57], [70, 900, -1.6, 1.3, 59]];
  function fingersIn(out, c, P, T, low) { const B = beams(night(low, 80, 900, { amb: 0.5 }), P.pos); CLAWS.forEach(([x, z, yaw, s, t], i) => (!LITE || i % 4 !== 3) && T > t && growing(out, c, P, B, [x, hill(x, z), z], yaw, s, rise(T, t, t + 1.5), 0.15 + 0.75 * rise(T, t + 0.8, t + 3.2), i)); }

  // ---- The mountain scene, 64 to 83.4. ----
  const upU = T => 1 - (0.62 * rise(T, 63.4, 69.5) + 0.38 * rise(T, 69, 75.4)) + 0.022 * kick(since(T) - 0.35) * (T < STOP ? 1 : 0);
  const EMB2 = T => { if (T < 64.6) { const a = emberPath(T), b = along(MAIN.slice(0, 44), 1); return mid(a, add(b, [0, 7, 0]), rise(T, 62.4, 64.6)); } if (T < 75.4) return add(along(MAIN.slice(0, 44), upU(T)), [0, 7 + 5 * abs(sin(T * 4.2)), 0]); const s = [SPRING[0], mh(SPRING[0], SPRING[2]), SPRING[2] - 4], t = T - AGAIN; if (t < 0) return [s[0], s[1] + lerp(9, 1.5, rise(T, 75.6, 77.2)), s[2]]; const u = go(T, AGAIN, 83.8), f = [TOWER[0] - 52, 8, TOWER[2] - 40]; return [lerp(s[0], f[0], u), lerp(s[1], f[1], u) + 290 * sin(u * PI) * (1 - 0.3 * u), lerp(s[2], f[2], u)]; };
  const e2 = T => 0.95 - 0.55 * rise(T, 73, 77.6) + 0.95 * rise(T, AGAIN - 0.5, AGAIN + 0.5);
  const camM = route([[64, [-30, 38, 640, 20, 44, 800]], [67.4, [-20, 64, 655, 70, 190, 1100]], [70.4, [60, 190, 745, 130, 235, 1080]], [73.4, [136, 372, 890, 166, 348, 1140]], [76.4, [150, 424, 838, 166, 322, 1130]], [79.3, [156, 404, 880, 167, 326, 1130]], [80.2, [150, 330, 700, 160, 296, 1130]], [83.4, [60, 230, 380, 150, 250, 1130]]]);
  const flakes = (c, P, T, n, R, fall, still, a = 0.8) => { const p = P.pos, t = still ? min(T, STOP) + max(0, T - AGAIN) : T; c.fillStyle = rgba('#f2f9ff', a); for (let i = 0; i < n; i++) { const w = (q, k) => ((q - p[k]) % R + R * 1.5) % R - R / 2 + p[k], q = P.proj([w(noise(i) * R + 9 * sin(t * 0.7 + i), 0), w(noise(i + 40) * R - t * fall * (0.6 + noise(i + 7)), 1), w(noise(i + 80) * R + 7 * cos(t * 0.5 + i), 2)]); if (!q || q[2] < 14) continue; const s = min(9, P.f / q[2] * 0.75 * (0.5 + noise(i + 3))); c.fillRect(q[0] - s / 2, q[1] - s / 2, s, s); } };
  function mountain(c, P, T, X, Y) {
    const st = T > STOP && T < AGAIN ? 1 : 0, ice = rise(T, 66, 74.6) * (1 - rise(T, AGAIN, AGAIN + 1.2)), low = tint(tint('#54627c', '#4f6f98', rise(T, 64, 68)), '#3d4258', ice * 0.7), fogc = hex3(low), L = EMB2(T), h = hb(T), red = T > AGAIN ? 1.3 : 1 - 0.5 * ice;
    sky(c, P, T, X, Y, { top: '#050a20', mid: '#1a2c5c', low, rib: '#c6d6ff', cz: 700, cold: ice, R: 1250 });
    const B = beams(night(low, 200, 1700, { points: [{ at: [SPRING[0], mh(SPRING[0], SPRING[2]) + 40, SPRING[2] - 50], col: '#ff5a40', power: (0.25 + 2.6 * h) * red * (st ? 0 : 1), reach: 150 }, { at: L, col: '#ffc070', power: 1.1 * e2(T), reach: 46 }] }), P.pos);
    ground(c, P, { dir: 0.05, far: 1700, col: (x, z, y, s, d) => { const l = unit(0.5 - s[0] * 1.5 + s[1]), cu = ice * unit(1.3 - hypot(x - 160, z - 1180) / 620 + 0.4 * nz(x / 50, z / 50)); let k = mix3([78, 112, 150], [206, 226, 244], l * 0.8 + 0.2 * nz(x / 22, z / 22)); k = mix3(k, mix3(LAND.stoneD, LAND.stone, l), cu); return mix3(k, fogc, unit(d / 1700) ** 0.7); } });
    for (const t of WOODS) if (t.z < 940 && t.z > P.pos[2] + 46 && abs(t.x) < 360 && t.ph < 0.66) { const v = P.view([t.x, t.y - 1, t.z]); if (v[2] > 60 && abs(P.f * v[0] / v[2]) < X + 80) tree(c, P, t, v, T, 1, 0.1, unit(v[2] / 900), unit((v[2] - 60) / 40)); }
    if (P.pos[1] < 110) { const F = []; ferns(F, P, X, 17, 230); F.sort((p, q) => q[0] - p[0]); for (const [, , o, v] of F) fern(c, P, o, v, T, 1, 230); }
    // The hand comes from behind: what is past the ridge goes first, then the mountain and its rivers, then the fingers that lie on it.
    const H = [], back = [], front = [], I = [], G = T > 67 ? gripParts(T) : []; for (const q of G) { if (partMid(q)[1] < 14) continue; const one = []; showParts(one, c, P, [q], B, { alpha: q.fade ?? 1 }); const m = partMid(q), ahead = m[2] < 1150 + 200 * go(T, AGAIN, AGAIN + 0.5) && m[1] > mh(m[0], m[2]) * 0.9; (ahead ? front : back).push(...one); }
    const far2 = (a, b) => b.d - a.d; back.sort(far2).forEach(q => q.draw()); mountFaces(c, P, T, B, I, tint('#93aecb', '#6a6782', ice * 0.8)); I.sort(far2).forEach(q => q.draw());
    water(c, P, T, MAIN, { fog: 200, far: 1700, cold: (x, z) => ice * 0.55 }); for (const W of SIDEW) water(c, P, T, W, { fog: 200, far: 1700, cold: () => ice * 0.55 }); front.sort(far2).forEach(q => q.draw());
    // Each beat shakes snow off the summits; the last one brings the whole slope down.
    const t1 = since(T), big = T > AGAIN && T < 83.5 ? T - AGAIN : 0; if (t1 < 1.5) for (let i = 0; i < some(46, 0.6); i++) { const a = -PI / 2 + (noise(i) - 0.5) * 2.6, s = i % 2 ? 1 : -1, x0 = MOUNT[0] + s * 74 + 50 * cos(a) * noise(i + 5), z0 = MOUNT[2] - 12 + 50 * sin(a) * noise(i + 6), d = 90 * t1 * (0.5 + noise(i + 8)), x = x0 + cos(a) * d, z = z0 + sin(a) * d, q = P.proj([x, mh(x, z) + 10 + 26 * sin(min(1, t1) * PI) * noise(i), z]); if (q) billow(c, snowPic[i % 3](), q[0], q[1], P.f / q[2] * (9 + 16 * t1), 0.75 * (1 - t1 / 1.5) * min(1, t1 * 7), i); }
    if (big) for (let i = 0; i < some(110, 0.6); i++) { const a = -PI / 2 + (noise(i) - 0.5) * 2.9, t2 = big - 0.5 * noise(i + 1), d = 30 + 250 * unit(t2 / 2.6) ** 1.2 * (0.55 + 0.6 * noise(i + 2)); if (t2 <= 0) continue; const x = MOUNT[0] + cos(a) * d * 1.05, z = MOUNT[2] - 20 + sin(a) * d, q = P.proj([x, mh(x, z) + 8 + 20 * noise(i + 4), z]); if (q && q[2] > 50) billow(c, snowPic[i % 3](), q[0], q[1], P.f / q[2] * (16 + 30 * unit(t2 / 2) * (0.5 + noise(i + 7))), 0.8 * min(1, t2 * 4) * (1 - rise(t2, 2.2, 3.9)), i + t2 * 0.4); }
    lay(c, () => { const s = [SPRING[0], mh(SPRING[0], SPRING[2]) + 12, SPRING[2] - 14]; spot(c, P, s, 110, RED, (0.1 + 0.75 * h) * red * (1 - st)); if (big) spot(c, P, s, 300 * rise(big, 0, 0.9), WARM, 0.6 * (1 - rise(big, 0.9, 3))); });
    ember(c, P, L, T, min(1.25, e2(T)), { r: T > AGAIN ? 1.15 : 1, tail: list(9, i => EMB2(T - 0.05 * (i + 1))) }); flakes(c, P, T, some(230, 0.6), 420, 26, true);
  }

  // ---- The spine: seven floors that lean a little as they rise, a stair round each, a lamp on every one. ----
  const FH = 47, floorAt = i => [TOWER[0] + 11 * sin(i * 0.95 + 0.3), 4 + i * FH, TOWER[2] + 8 * sin(i * 0.8 + 1.4)], FR = i => 37 - i * 2.3, LIT = i => 84.9 + i * 1.22;
  const wallC = mats.matte('#d9c9b4', { wrap: 0.25 }), wallD = mats.matte('#8d7f78'), roofC = mats.matte('#2f4a63', { rim: 0.3 }), roofD = mats.matte('#223648'), wood = mats.matte('#5b4238');
  const floorM = lazy(() => list(7, i => {
    const r = FR(i), n = less(14, 10), wins = list(7, j => { const a = j / 7 * tau + 0.35 * i, M = move(plate0([[-3.4, 0], [3.4, 0], [3.4, 11], [0, 15], [-3.4, 11]], 1.2, 'lamp', { bevel: 0 }), { at: [0, 15, -r * 0.985 - 0.9] }); return move(M, { turn: [0, a, 0] }); });
    const posts = list(7, j => move(box(2.4, 31, 2.4, 'wood', [0, 21, -r - 0.6]), { turn: [0, (j + 0.5) / 7 * tau + 0.35 * i, 0] }));
    // The roof: a flared ring with three long points, one back and two to the sides, as a backbone has.
    const roof = lathe([[r * 0.8, 47], [r * 1.02, 42], [r * 1.16, 38], [r * 1.22, 37.4], [r * 1.22, 35.4], [r * 1.02, 35.6]], n, 'roof'), horns = [PI, 1.95, -1.95].map(a => move(loft([{ y: 0, rx: 9, rz: 3.2, e: 2.4 }, { y: 11, rx: 6.4, rz: 2.8, e: 2.4 }, { y: 21, rx: 3.6, rz: 2, e: 2.2 }, { y: 27, rx: 0.8, rz: 0.8 }]).mesh(7, LITE ? 3 : 5, 'roof2'), { turn: [PI / 2 - 0.16, 0, 0], at: [0, 39, 0] })).map((M, k) => move(move(M, { at: [0, 0, r * 0.98] }), { turn: [0, [0, 1.95, -1.95][k], 0] }));
    return join(lathe([[r, 0], [r, 12], [r * 0.95, 13], [r * 0.95, 35]], n, 'wall'), lathe([[r * 1.16, -2], [r * 1.16, 1.4], [r * 0.98, 1.6]], n, 'wood'), ...wins, ...posts, roof, ...horns);
  }));
  const stepsM = lazy(() => join(...list(7 * (LITE ? 11 : 18), k => { const N = LITE ? 11 : 18, i = floor(k / N), u = (k % N) / N, p = stairAt(i + u); return move(stand(9.5, 1.7, LITE ? 13 : 8.6, 'step', [0, 0, 0]), { at: [p[0], p[1] - 3, p[2]], turn: [0, p[3], 0] }); })));
  const railM = lazy(() => join(...[0, 4].map(h => tube0(list(LITE ? 84 : 168, k => { const p = stairAt(k / (LITE ? 12 : 24)), c = floorAt(min(6.99, k / (LITE ? 12 : 24))), d = hypot(p[0] - c[0], p[2] - c[2]), e = 1 + 5.4 / d; return [c[0] + (p[0] - c[0]) * e, p[1] + 1 + h * 1.3, c[2] + (p[2] - c[2]) * e]; }), 0.8, 4, h ? 'rail' : 'step'))));
  // The way up: half a turn and a bit to each floor, always passing the front.
  function stairAt(u) { const i = min(6, floor(u)), f = u - i, a = -PI / 2 + (u - 0.5) * 4.0, c0 = floorAt(i), c1 = floorAt(min(6.99, i + 1)), r = lerp(FR(i), FR(i + 1), f) * 1.22 + 6.5; return [lerp(c0[0], c1[0], f) + r * cos(a), lerp(c0[1], i < 6 ? c1[1] : c0[1] + FH, f) + 1, lerp(c0[2], c1[2], f) + r * sin(a), -a]; }
  const climb = T => { let u = 0; for (let i = 0; i < 7; i++) u += rise(T, LIT(i) - 0.95, LIT(i) + 0.12); return u; }, TOPP = () => add(floorAt(6), [0, FH + 24, 0]);
  const EMB3 = T => { if (T < 83.8) return EMB2(T); const s = stairAt(0.0), t = climb(T), q = stairAt(min(6.98, t)); let p = add(q.slice(0, 3), [0, 7 + 4 * abs(sin(T * 5)), 0]); p = mid(EMB2(83.8), p, rise(T, 83.8, 84.5)); return mid(p, TOPP(), rise(T, 92.9, 94.2)); };
  const camT = route([[83.4, [-96, 30, 130, -10, 96, 350]], [86, [-70, 60, 148, -6, 92, 350]], [89, [44, 150, 146, 2, 176, 350]], [92, [84, 262, 170, 4, 268, 350]], [94.6, [56, 362, 214, 4, 356, 350]]]), camS = route([[94.6, [26, 424, 480, 0, 350, 320]], [96.2, [10, 478, 600, 0, 300, 250]], [98.2, [0, 520, 640, 0, 210, 120]]]);
  // The outline of the land: a seated person, head toward +z. Below 0 is land, above it is dark water.
  const caps2 = (x, z, a, b, r0, r1) => { const dx = b[0] - a[0], dz = b[1] - a[1], u = unit(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)); return hypot(x - a[0] - dx * u, z - a[1] - dz * u) - lerp(r0, r1, u); };
  const meet = (a, b, k) => { const h = unit(0.5 + 0.5 * (b - a) / k); return lerp(b, a, h) - k * h * (1 - h); };
  const bd = (x0, z) => { const x = abs(x0), s = x0 < 0 ? -1 : 1; let d = (hypot(x / 330, (z - 2620) / 420) - 1) * 340; d = meet(d, caps2(x, z, [0, 2300], [0, 1900], 150, 230), 90); d = meet(d, caps2(x, z, [0, 1740], [640, 1690], 250, 215), 120); d = meet(d, caps2(x, z, [0, 1300], [250, 1300], 420, 400), 160); d = meet(d, caps2(x, z, [0, 1000], [0, 150], 560, 520), 160); d = meet(d, caps2(x, z, [0, 60], [1180, -560], 430, 215), 160); d = meet(d, caps2(x, z, [1180, -620], [-s * s * 260, -860], 215, 150), 90);
    const arm = min(caps2(x, z, [770, 1660], [1120, 780], 190, 150), caps2(x, z, [1120, 780], [1230, -60], 150, 98)); d = meet(d, arm, 60); return d + 26 * (nz(x0 / 110 + 9, z / 110) - 0.5); };
  const HANDAT = s => [s * 1180, 0, -560];
  function tower(c, P, T, X, Y) {
    const low = tint('#5a5f8e', '#6b5f86', rise(T, 84, 94)), fogc = hex3(low), L = EMB3(T), G0 = (x, z) => hill(x, z) * (1 - exp(-((x - TOWER[0]) ** 2 + (z - TOWER[2]) ** 2) / 9000)) + 2, south = T > 94.6;
    sky(c, P, T, X, Y, { top: '#0a0a24', mid: '#2a2a5c', low, rib: '#e2d2ff', cz: south ? -1700 : 500, n: 8, R: 1250 });
    const pts = [{ at: L, col: '#ffc070', power: 1.3, reach: 40 }]; for (let i = 0; i < 7; i++) { const k = rise(T, LIT(i), LIT(i) + 0.5); if (k > 0) pts.push({ at: add(floorAt(i), [0, 26, -FR(i) - 16]), col: '#ffb050', power: 0.75 * k, reach: 34 }); }
    const B = beams(night(low, 260, 1900, { amb: 0.46, sun: { dir: [-0.6, 0.7, -0.4], col: '#c9d4ff', power: 0.55 }, points: pts }), P.pos);
    if (south) { sea(c, P, T, X, Y, low); landSheet(c, P, stoneMap(), T, 1, 0.25); } else ground(c, P, { dir: 0.04, far: 1900, H: G0, col: (x, z, y, s, d) => { const l = unit(0.45 - s[0] * 1.6 + s[1]), cu = rise(T, 84, 96) * unit(1.25 - (z + 60) / 900) * unit(0.35 + nz(x / 46, z / 46)), w = (x - TOWER[0]) ** 2 + (z - TOWER[2] + 20) ** 2; let k = mix3([44, 44, 82], [126, 122, 160], l * 0.8 + 0.25 * nz(x / 15, z / 15)); k = mix3(k, mix3(LAND.stoneD, LAND.stone, l), cu * 0.8); k = mix3(k, [255, 190, 110], 0.5 * exp(-w / 5200) * rise(T, 84.6, 86)); return mix3(k, fogc, unit(d / 1900) ** 0.75); } });
    if (!south) water(c, P, T, MAIN.slice(28).map(q => [q[0] + 120, q[1] - 3, q[2], q[3]]), { fog: 200, far: 1900 });
    const I = []; if (!south) { mountFaces(c, P, T, B, I, '#62608a'); } paint(I.splice(0)); if (!south) lay(c, () => spot(c, P, [SPRING[0], mh(SPRING[0], SPRING[2]) + 20, SPRING[2] - 14], 130, RED, 0.12 + 0.6 * hb(T)));
    if (south) lay(c, () => FLOWS.forEach(L => { const q = L.map(p => P.proj([p[0], 12, p[1]])).filter(Boolean); if (q.length > 1) { line(c, q, rgba('#7fb4e8', 0.3), 12); line(c, q, rgba('#cfe6ff', 0.5), 2.5); } }));
    // The woods stand frozen on both sides of the way.
    for (const t of WOODS) { if (south || t.z > 960 || t.ph > (LITE ? 0.45 : 0.8)) continue; const v = P.view([t.x, t.y - 1, t.z]); if (v[2] < 90 || abs(P.f * v[0] / v[2]) > X + 60) continue; I.push({ d: v[2], draw: () => tree(c, P, t, v, T, 1, 0.16, unit(v[2] / 1000)) }); }
    // Far grass around its foot, leaning with the breath.
    const F = []; const rch = 260 * unit((190 - P.pos[1]) / 90); if (!south && rch > 30) ferns(F, P, X, 13, rch, true); for (const [d, , o, v] of F) if (hypot(o.x - TOWER[0], o.z - TOWER[2]) > 62) { v[1] += 0; I.push({ d, draw: () => fern(c, P, o, v, T, rise(T, 85 + d / 90, 86 + d / 90), rch) }); }
    floorM().forEach((M, i) => { const k = rise(T, LIT(i), LIT(i) + 0.6), cu = rise(T, LIT(i) + 2.6, LIT(i) + 4), m = (a, q) => cu > 0 ? mats.matte(tint(a, q, cu * 0.85)) : mats.matte(a, { rim: 0.25 }), o = { look: { wall: m('#d9c9b4', '#8a8496'), wood: m('#5b4238', '#4d485a'), roof: m('#36567a', '#7a7488'), roof2: m('#2b4560', '#635d72'), lamp: k > 0.02 ? mats.glow(tint('#2a2f4a', '#ffcf7a', k)) : mats.matte('#1b2038') } }; for (const f of faces(c, P, M, { at: floorAt(i) }, B, o)) I.push(f); });
    for (const M of [stepsM(), railM()]) for (const f of faces(c, P, M, {}, B, { look: { step: mats.matte('#5e5068', { rim: 0.2 }), rail: mats.matte('#c9a06a', { rim: 0.3 }) } })) I.push(f);
    const q = P.view(L); I.push({ d: max(10, q[2] - 10), draw: () => T < 96 && ember(c, P, L, T, 1 - rise(T, 95.3, 96),  { tail: list(8, i => EMB3(T - 0.05 * (i + 1))) }) });
    if (T > 86) { const O = []; [[-70, 282, 0.5, 1.5, 86], [62, 296, -0.6, 1.7, 87.4], [-92, 372, 1.3, 1.9, 88.4], [90, 392, -1.6, 2.1, 89.2], [-40, 262, 0.1, 1.2, 90]].forEach(([x, z, y, s, t], i) => growing(O, c, P, B, [x, G0(x, z), z], y + PI, s, rise(T, t, t + 1.6), 0.1 + 0.6 * rise(T, t + 1, t + 4), i)); for (const [d, , f] of O) I.push({ d, draw: f }); }
    paint(I); lay(c, () => { for (let i = 0; i < 7; i++) { const k = rise(T, LIT(i), LIT(i) + 0.5) * (1 + 0.15 * hb(T)); if (k > 0) spot(c, P, add(floorAt(i), [0, 24, -FR(i) * 0.9]), 62, WARM, 0.4 * k); } });
    // At the top it parts in two, one for each hand.
    if (T > 94.6) { const u = rise(T, 95.4, 98.6); for (const s of sides) { const way = v => { const h = HANDAT(s), p = TOPP(); return [lerp(p[0], h[0] * 0.6, v) + s * 26 * sin(PI * min(1, v * 3)), p[1] * (1 - v * 0.7) + 60 * sin(PI * v), lerp(p[2], h[2], v)]; }; ember(c, P, way(u), T, 0.9, { r: 1.3 + 2.6 * u, tail: list(12, i => way(max(0, u - 0.008 * i))) }); } }
    flakes(c, P, T, some(70, 0.6), 420, -9, false, 0.3);
  }

  // ---- A hand: a dark plain at the edge of the map, where the river parts in five. Its own place: the wrist at +z. ----
  const DIG = [[-1.12, 150, 30], [-0.42, 225, 27], [-0.06, 245, 27], [0.29, 226, 26], [0.62, 180, 23]], KN = DIG.map(([a], i) => [[-118, 18], [-82, -92], [-22, -112], [40, -100], [92, -66]][i]), TIP = DIG.map(([a, l], i) => [KN[i][0] + sin(a) * l, KN[i][1] - cos(a) * l]);
  const capD = (x, y, a, b, r0, r1) => { const dx = b[0] - a[0], dy = b[1] - a[1], u = unit(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy)); return hypot(x - a[0] - dx * u, y - a[1] - dy * u) - lerp(r0, r1, u); };
  const handD = (x, z) => { let d = min(hypot(x / 1.02, (z - 8) * 0.98) - 138, capD(x, z, [0, 90], [0, 420], 84, 96)); for (let i = 0; i < 5; i++) d = min(d, capD(x, z, KN[i], TIP[i], DIG[i][2] + 6, DIG[i][2])); return d + 7 * (nz(x / 22 + 5, z / 22) - 0.5); };
  const handRiv = lazy(() => { const arm = list(20, i => { const z = 430 - i * 19; return [5 * sin(z / 40), 2, z, 7.5]; }); return [arm, ...KN.map((k, i) => list(26, j => { const u = j / 25, s = 69, w = u < 0.36 ? u / 0.36 : 1, q = u < 0.36 ? [lerp(2, k[0], w * w * (3 - 2 * w)), lerp(s, k[1], w)] : [lerp(k[0], TIP[i][0], (u - 0.36) / 0.6), lerp(k[1], TIP[i][1], (u - 0.36) / 0.6)]; return [q[0] + 2 * sin(u * 14 + i), 2, q[1], lerp(6, 4.4, u)]; }))]; });
  const SLABS = lazy(() => { const g = LITE ? 26 : 19, o = []; for (let i = -18; i < 18; i++) for (let j = -22; j < 26; j++) { const x = (i + 0.5 * (j % 2 ? 1 : 0)) * g, z = j * g * 0.9, n = i * 31.7 + j * 7.3; if (handD(x, z) > -5) continue; const pts = list(5, k => { const a = k / 5 * tau + 0.5 * noise(n + k), r = g * (0.5 + 0.13 * noise(n + k + 9)); return [x + cos(a) * r, z + sin(a) * r * 0.9]; }); let near = 1e9; handRiv().forEach((R, q) => R.forEach((p, k) => { const d = hypot(p[0] - x, p[2] - z) * 1.1 + (q ? 360 + k * 11 : k * 19); if (hypot(p[0] - x, p[2] - z) < 90) near = min(near, d); })); o.push({ x, z, pts, w: near, h: 3 + 5 * noise(n + 3), n }); } return o; });
  const PLAIN = lazy(() => { const A = raster(LITE ? 260 : 400, LITE ? 320 : 490, (u, v, o) => { const x = lerp(-360, 360, u), z = lerp(450, -430, v), d = handD(x, z), n = nz(x / 9, z / 9), m = nz(x / 46, z / 46 + 3), e = unit(0.5 - d / 2.4), rim = exp(-((d + 5) ** 2) / 50); const k = 0.5 + 0.5 * n * m + 0.25 * (nz(x / 30 - 0.2, z / 30 + 0.2) - nz(x / 30, z / 30)) * 3; o[0] = lerp(0.13, 0.34, k) + rim * 0.3; o[1] = lerp(0.16, 0.4, k) + rim * 0.36; o[2] = lerp(0.3, 0.52, k) + rim * 0.44; o[3] = max(e, 0.34 * exp(-max(0, d) / 16)); if (d > 1) { o[0] = 0.5; o[1] = 0.68; o[2] = 0.95; } });
    return [A, texture(A.width, A.height, (c, w, h) => { c.drawImage(A, 0, 0); c.globalCompositeOperation = 'color'; c.fillStyle = '#c99a58'; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'soft-light'; c.fillStyle = '#ffd890'; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'destination-in'; c.drawImage(A, 0, 0); })]; });
  const WIDE = lazy(() => { const g = LITE ? 34 : 26, o = []; for (let i = -16; i <= 16; i++) for (let j = -22; j < 20; j++) { const x = (i + 0.5 * (j & 1)) * g, z = j * g * 0.9, n = i * 17.3 + j * 5.1; if (handD(x, z) < 14 || noise(n + 20) < 0.25) continue; o.push({ x, z, n, h: 3 + 5 * noise(n + 3), pts: list(5, k => { const a = k / 5 * tau + 0.5 * noise(n + k), r = g * (0.47 + 0.13 * noise(n + k + 9)); return [x + cos(a) * r, z + sin(a) * r * 0.9]; }) }); } return o; });
  const GAPS = lazy(() => { const o = []; for (let i = 0; o.length < 74 && i < 900; i++) { const x = (noise(i * 1.7) - 0.5) * 900, z = lerp(-440, 620, noise(i * 2.3 + 5)); if (handD(x, z) > 14) o.push([x, z, i]); } return o; });
  const GRAIN = lazy(() => { const o = [], g = LITE ? 13 : 9.5; for (let x = -84; x <= 84; x += g) for (let z = 130; z < 530; z += g) { const n = noise(x * 3.1 + z * 7.7), X1 = x + g * (n - 0.5); if (abs(X1 - 5 * sin(z / 40)) < 13) continue; o.push({ x: X1, z: z + g * (noise(n * 99) - 0.5), n, s: 0.75 + 0.6 * noise(n * 31) }); } return o; });
  // How far down its rivers the light has come (0 at the top of the arm, 360 at the parting, about 640 at the fingertips).
  const flow = T => 250 * rise(T, 98, 101.4) + 62 * rise(T, 102, 103.4) + 360 * rise(T, 104.2, 108.6), HELP = 103.9;
  const camH2 = route([[98, [44, 60, 520, 0, 18, 380]], [99.7, [34, 42, 410, 0, 16, 270]], [101.4, [28, 31, 282, 0, 13, 160]], [103.8, [20, 25, 200, -4, 14, 92]], [104.1, [20, 25, 198, -4, 14, 90]]]), camH3 = route([[104, [-70, 150, -460, -10, 0, -60]], [107, [-16, 262, -400, -10, 0, -76]], [110.2, [-4, 372, -350, -12, 0, -84]]]);
  function plain(c, P, T, X, Y) {
    const f = flow(T), low = '#33406c', fogc = hex3(low), lift = rise(T, 104, 110), up = P.pitch < -0.35;
    sky(c, P, T, X, Y, { top: '#050716', mid: '#141c44', low, ribs: 0 });
    // Beyond the coast there is nothing but dark water and stars in it.
    const hy = clamp(P.horizon, -Y - 90, Y + 90), g = c.createLinearGradient(0, hy, 0, Y + 60); g.addColorStop(0, low); g.addColorStop(0.25, '#101a3c'); g.addColorStop(1, '#060a1c'); c.fillStyle = g; c.fillRect(-X - 90, hy, 2 * X + 180, Y + 180 - hy);
    for (let i = 0; i < some(130, 0.6); i++) { const x = (noise(i) - 0.5) * 2600, z = (noise(i + 50) - 0.5) * 2400, q = P.proj([x, 0, z]); if (!q || handD(x, z) < 12) continue; c.fillStyle = rgba('#bcd0ff', (0.2 + 0.4 * noise(i + 9)) * (0.7 + 0.3 * sin(T * 0.8 + i))); const s = clamp(900 / q[2], 1.2, 4); c.fillRect(q[0], q[1], s * 1.7, s); }
    const lowU = P.pos[2] > 0, mistU = lowU ? 1 : 1 - rise(T, 104.8, 108.4), stoneC = mix3(LAND.stoneD, [30, 34, 62], 0.5);
    // Seen low it is a plain that runs to the horizon on every side, all under the stone.
    if (lowU) { ground(c, P, { dir: PI, far: 2600, H: (x, z) => 5 * (nz(x / 90, z / 90) - 0.5) * unit((abs(x) - 60) / 90), col: (x, z, h, sl, d) => { const free = unit((f - (430 - z) + 30) / 60) * unit((104 - abs(x)) / 30), n = nz(x / 17, z / 17), m = nz(x / 70, z / 70); let k = mix3(mix3(stoneC, [92, 88, 120], 0.35 * n + 0.3 * m), mix3([70, 52, 30], [168, 122, 58], n), free); return mix3(k, [58, 72, 118], unit(d / 1500) ** 0.7); } }); }
    const [dk, gd] = PLAIN(); for (const [pic, a] of lowU ? [] : [[dk, 1], [gd, rise(f, 20, 330) * 0.3 + 0.28 * lift]]) { if (a <= 0.01) continue; c.save(); c.globalAlpha *= a; sheet(c, P, (u, v) => [lerp(-360, 360, u), 0, lerp(450, -430, v)], pic, { nu: some(12, 0.7), nv: some(16, 0.75), alpha: true }); c.restore(); }
    // Beyond the wrist the arm goes on, into the mist and toward the mountain.
    if (!lowU) { const tone = tint('#39436c', '#8f7138', 0.8 * rise(f, 20, 200)); for (let i = 15; i >= 0; i--) { const za = 428 + i * 110, zb = za + 112, xa = 20 * sin(za / 300) - 8, w = z => 92 + (z - 428) * 0.05, xb = 20 * sin(zb / 300) - 8; flat(c, P, [[xa - w(za) - 5, -1, za], [xa + w(za) + 5, -1, za], [xb + w(zb) + 5, -1, zb], [xb - w(zb) - 5, -1, zb]], tint('#9fc0ee', low, unit(i / 11) ** 0.6)); flat(c, P, [[xa - w(za), 0, za], [xa + w(za), 0, za], [xb + w(zb), 0, zb], [xb - w(zb), 0, zb]], tint(tone, low, unit(i / 11) ** 0.7)); } water(c, P, T, list(30, i => [5 * sin(10.75 + i) * 0 + 20 * sin((430 + i * 50) / 300) * unit(i / 4) - 8 * unit(i / 4), 2, 430 + i * 50, 7.5]).reverse(), { fog: 300, far: 1500, lit: () => unit(f / 40) }); }
    { const q = P.proj([lowU ? -500 : 260, 0, lowU ? -2600 : 2300]); if (q && !lowU) { const k = P.f / q[2]; c.fillStyle = tint(low, '#8fa4d4', 0.13); c.beginPath(); c.moveTo(q[0] - 620 * k, q[1]); for (const [a, b] of [[-330, 210], [-150, 480], [-80, 560], [0, 500], [70, 520], [200, 330], [420, 120], [640, 0]]) c.lineTo(q[0] + a * k, q[1] - b * k); c.closePath(); c.fill(); lay(c, () => glow(c, q[0], q[1] - 500 * k, 360 * k, RED, 0.12 + 0.5 * hb(T))); } }
    const Rv = handRiv(), lit = o => l => unit((f - o - l) / 30); Rv.forEach((R, i) => water(c, P, T, R, { fog: 400, far: 1800, speed: 420, lit: lit(i ? 352 : 0), cold: () => 0.5 * (1 - lift) }));
    // The stone lies over it in slabs. Where the light passes they lift, turn and fall to dust.
    const I = []; if (lowU) for (const s of WIDE()) { const q0 = P.view([s.x, 4, s.z]), u = unit((900 - q0[2]) / 300); if (q0[2] < 14 || u <= 0 || abs(P.f * q0[0] / q0[2]) > X + P.f / q0[2] * 30) continue; I.push({ d: hypot(...q0), draw: () => { const m = noise(s.n + 7), fg = unit(q0[2] / 1100) ** 0.7, top = s.pts.map(([x, z]) => [x, s.h, z]); c.save(); c.globalAlpha *= u; for (let k = 0; k < 5; k++) { const A = s.pts[k], C = s.pts[(k + 1) % 5]; if ((A[1] + C[1]) / 2 < s.z) continue; flat(c, P, [[A[0], s.h, A[1]], [C[0], s.h, C[1]], [C[0], 0, C[1]], [A[0], 0, A[1]]], tint('#2b2738', low, fg)); } flat(c, P, top, tint(tint('#57526a', '#8b859a', m), low, fg), rgba('#b9b3c6', 0.3 * (1 - fg)), 1); c.restore(); } }); }
    for (const s of SLABS()) { const t = unit((f - s.w + 22 - 26 * noise(s.n)) / 46), q0 = P.view([s.x, 4, s.z]); if (q0[2] < 14) continue; if (t >= 1) { const t2 = unit((f - s.w + 22 - 26 * noise(s.n) - 46) / 40); if (!lowU && t2 > 0 && noise(s.n + 2) < 0.95) I.push({ d: hypot(...q0), draw: () => { const q = P.proj([s.x, 1, s.z]); if (!q) return; const k = P.f / q[2] * t2 * (2 - t2) * (0.085 + 0.05 * noise(s.n + 5)) * (1 - 0.5 * lift), ln = 0.1 + 0.26 * br(T - 0.4 * noise(s.n)) + 0.05 * sin(T * 1.9 + s.x * 0.05), a = unit((q[2] - 14) / 20); c.save(); c.globalAlpha *= a; c.transform(1, 0, -ln, 1, q[0], q[1]); c.drawImage(wheatPic(), -75 * k, -130 * k, 150 * k, 130 * k); c.restore(); } }); continue; }
      I.push({ d: hypot(...q0), draw: () => { const y = s.h + 46 * t * t, a = 1 - rise(t, 0.55, 1), w = 1 - 0.5 * t, r = t * 2.2 * (noise(s.n + 1) - 0.5), pt = ([x, z], yy) => { const dx = (x - s.x) * w, dz = (z - s.z) * w; return [s.x + dx * cos(r) - dz * sin(r), yy + dx * sin(t * 2), s.z + dx * sin(r) + dz * cos(r)]; }, top = s.pts.map(p => pt(p, y)), m = noise(s.n + 7), g1 = tint(tint('#57526a', '#8b859a', m), '#ffb860', 0.55 * bump(t, 0, 0.9)); c.save(); c.globalAlpha *= a; for (let k = 0; k < 5; k++) { const A = s.pts[k], C = s.pts[(k + 1) % 5]; if (((A[1] + C[1]) / 2 - s.z) * (P.pos[2] - s.z) < 0) continue; flat(c, P, [pt(A, y), pt(C, y), pt(C, y - s.h), pt(A, y - s.h)], '#2b2738'); } flat(c, P, top, g1, rgba('#b9b3c6', 0.35), 1); c.restore(); } }); }
    // Grain comes up behind the light, to where we stand.
    if (P.pos[2] > 0) for (const w of GRAIN()) { const k0 = unit((f + 8 - (430 - w.z)) / 34), q = P.proj([w.x, 0, w.z]); if (k0 <= 0 || !q || q[2] < 12 || abs(q[0]) > X + P.f / q[2] * 20) continue; I.push({ d: away(P, [w.x, 0, w.z]), draw: () => { const k = P.f / q[2] * 0.15 * w.s * k0 * (2 - k0), ln = 0.1 + 0.26 * br(T - 0.4 * w.n) + 0.05 * sin(T * 1.9 + w.x * 0.05); c.save(); c.globalAlpha *= unit((q[2] - 12) / 16); c.transform(1, 0, -ln, 1, q[0], q[1]); c.drawImage(wheatPic(), -75 * k, -130 * k, 150 * k, 130 * k); c.restore(); } }); }
    paint(I);
    if (!lowU && mistU > 0.01) for (const [x, z, n] of GAPS()) { const q = P.proj([x + 12 * sin(T * 0.3 + n), 8, z]); if (q && q[2] > 60) billow(c, snowPic[n % 3](), q[0], q[1], min(460, P.f / q[2] * (62 + 30 * noise(n))), 0.3 * mistU * unit((q[2] - 60) / 90), n); }
    { const hz1 = P.horizon; if (abs(hz1) < Y + 200) { const g5 = c.createLinearGradient(0, hz1 - 70, 0, hz1 + 120); g5.addColorStop(0, '#6f86bc00'); g5.addColorStop(0.4, '#6f86bc88'); g5.addColorStop(1, '#6f86bc00'); c.fillStyle = g5; c.fillRect(-X - 90, hz1 - 70, 2 * X + 180, 190); } }
    // The light itself: tired on the arm, then, with the heart's help, one for every finger.
    const on = (R, l, st) => { const k = clamp(l / st, 0, R.length - 1.001), i = floor(k); return mid(R[i].slice(0, 3), R[i + 1].slice(0, 3), k - i); };
    if (f < 356) { const p = add(on(Rv[0], f, 19), [0, 7, 0]); ember(c, P, p, T, lerp(0.95, 0.34, rise(T, 99.4, 103)) + 0.9 * rise(T, HELP, 104.6), { r: 0.95, tail: list(7, i => add(on(Rv[0], max(0, flow(T - 0.06 * i)), 19), [0, 7, 0])) }); }
    else for (let i = 1; i < 6; i++) ember(c, P, add(on(Rv[i], f - 352, 11), [0, 6, 0]), T, 0.85, { r: 0.95, tail: list(7, j => add(on(Rv[i], max(0, flow(T - 0.06 * j) - 352), 11), [0, 6, 0])) });
    lay(c, () => { const k = rise(T, 105, 109); spot(c, P, [0, 10, 0], 330, WARM, 0.3 * k); for (const t of TIP) spot(c, P, [t[0], 6, t[1]], 60, GOLD, 0.7 * rise(T, 107.6, 108.8)); });
  }
  // ---- The whole land, seen from above for the first time: somebody is sitting there. 110 to 122. ----
  const MX = 1640, MZ0 = 3180, MZ1 = -1180;
  // Legs, one over the other: [from, to, width at each end], the nearest first. Each is its own long hill, with a valley between.
  const LIMBS = [[[1120, -600], [-250, -905], 190, 132], [[-250, -905], [-560, -860], 118, 74], [[-1120, -600], [330, -870], 190, 132], [[330, -870], [620, -815], 112, 70], [[300, 60], [1130, -520], 300, 222], [[-300, 60], [-1130, -520], 300, 222]];
  const limbAt = (x, z) => { for (let i = 0; i < LIMBS.length; i++) { const [a, b, r0, r1] = LIMBS[i], d = caps2(x, z, a, b, r0, r1); if (d < 0) return [i, d, (r0 + r1) / 2]; } return null; };
  const MAP = raster.slow(LITE ? 330 : 500, LITE ? 440 : 664, (u, v, o) => {
    const x = lerp(-MX, MX, u), z = lerp(MZ0, MZ1, v); let d = bd(x, z); const hx = abs(x) - 1180, hz = z + 420, hand = handD((x < 0 ? -1 : 1) * hx * 1.02, hz * 1.02); d = min(d, hand);
    const H = (a, b) => { const lm = b < 120 ? limbAt(a, b) : null; let h = lm ? 150 * sqrt(unit(-lm[1] / (lm[2] * 0.8))) : 120 * sqrt(unit(-bd(a, b) / 240)) + 46 * nz(a / 130, b / 130) + 16 * nz(a / 38, b / 38) + 1.15 * mh(a, b); const f = hypot(a / 330, (b - 2620) / 420); if (f < 1) h += 120 * exp(-(a * a) / 900) * exp(-(((b - 2560) / 110) ** 2)); return h; }, e = 11, h0 = H(x, z), sx = (H(x + e, z) - h0) / e, sz = (H(x, z + e) - h0) / e, l = unit(0.52 + sx * 0.62 - sz * 0.62);
    let k = mix3([22, 46, 74], [126, 148, 150], l); const wood = z > 540 && z < 1930 && abs(x) < 770 && hypot(x - MOUNT[0], z - MOUNT[2]) > MR * 0.96 && abs(x) > 56 ? unit((bd(x, z) + 30) / -60) : 0;
    if (wood) { const q = nz(x / 15, z / 15), w = nz(x / 7 + 4, z / 7); k = mix3(k, mix3([14, 66, 72], [176, 246, 224], unit(0.15 + l * 0.5 + 0.8 * (q - 0.5) + 0.5 * (w - 0.5))), wood); }
    if (hypot(x - MOUNT[0], z - MOUNT[2]) < MR) { const m = mh(x, z) / MH; k = mix3(k, mix3([40, 62, 96], [246, 250, 255], unit(l * 0.85 + m * 0.5 - 0.06)), unit(m * 9)); }
    if (z < 560 && hand > 6) { const q = nz(x / 20, z / 20); k = mix3(k, mix3([48, 52, 96], [196, 176, 190], unit(l + 0.5 * (q - 0.5))), unit((560 - z) / 160) * 0.8); }
    const lm = z < 120 && hand > 4 ? limbAt(x, z) : null; if (lm) { const t = unit(-lm[1] / (lm[2] * 0.9)), ter = 0.5 + 0.5 * sin(lm[1] / 11), q = nz(x / 24, z / 24); k = mix3(mix3([30, 34, 84], [92, 84, 150], t), [214, 196, 226], unit(l * 0.95 - 0.16 + 0.16 * ter * t + 0.22 * (q - 0.5))); k = mix3(k, [12, 14, 40], 0.9 * unit(1 + lm[1] / 20)); if (lm[0] === 1 || lm[0] === 3) k = mix3(k, [236, 222, 240], 0.25 * t); }
    if (hand < 4) k = mix3([120, 80, 30], [255, 220, 130], unit(l * 0.6 + 0.6 * nz(x / 9, z / 9)));
    // Two lakes, curved like closed eyes, and a quiet line under them.
    for (const s of sides) { const a = (x - s * 128) / 82, y = (z - 2590) / 1; if (abs(a) < 1) { const c0 = -34 * (1 - a * a), t = 15 * sqrt(1 - a * a); if (abs(y - c0) < t) k = [188, 236, 255]; } } { const a = x / 78; if (abs(a) < 1 && abs(z - 2408 + 15 * (1 - a * a)) < 7 * sqrt(1 - a * a)) k = [150, 205, 230]; }
    if (lm) d = min(d, lm[1]); const edge = exp(-((d + 7) ** 2) / 130) * (bd(x, z) > -40 ? 1 : 0); k = mix3(k, [214, 240, 255], edge * 0.85); const a = unit(0.5 - d / 9); o[0] = k[0] / 255; o[1] = k[1] / 255; o[2] = k[2] / 255; o[3] = a; if (d > 0) { o[0] = 0.5; o[1] = 0.72; o[2] = 1; o[3] = max(a, 0.5 * exp(-d / 36)); }
  }, LITE ? 24 : 40);
  const stoneMap = lazy(() => { const A = MAP(); return texture(A.width, A.height, (c, w, h) => { c.drawImage(A, 0, 0); c.globalCompositeOperation = 'color'; c.fillStyle = '#6d6680'; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'multiply'; c.fillStyle = '#6a6480'; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'destination-in'; c.drawImage(A, 0, 0); }); });
  const FLOWS = (() => { const o = [[[160, 1150], [110, 1350], [30, 1650], [0, 1950], [0, 2240]], [[172, 1128], [90, 860], [10, 640], [0, 350], [0, 40]]]; for (const s of sides) { const k = s > 0 ? 160 : 150; o.push([[k, 1180], [s * 330, 1440], [s * 640, 1660], [s * 850, 1540], [s * 1010, 1120], [s * 1110, 760], [s * 1170, 380], [s * 1180, -60], [s * 1180, -345]]); for (let i = 0; i < 5; i++) o.push([[s * 1180, -345], [s * (1180 + KN[i][0]), KN[i][1] - 412], [s * (1180 + TIP[i][0]), TIP[i][1] - 412]]); o.push([[0, 40], [s * 420, -60], [s * 820, -330], [s * 1110, -560], [s * 760, -690], [s * 260, -800], [-s * 200, -890]]); }
    return o.map(L => { const f = route(L.map((p, i) => [i, p])), n = L.length * 7, P = list(n, i => f(i / (n - 1) * (L.length - 1))); let l = 0; return P.map((p, i) => { if (i) l += hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]); return [p[0], p[1], l]; }); }); })();
  const START = [0, 0, ...[0, 1].flatMap(() => [0, ...list(5, () => 1900), 1100])];
  const camB = route([[110, [0, 640, -1330, 0, 60, 300]], [112.4, [0, 1560, -720, 0, 0, 700]], [115.6, [0, 2720, 900, 0, 0, 985]], [119, [0, 2560, 930, 0, 0, 990]], [122.2, [0, 2200, 950, 0, 0, 990]]]);
  function sea(c, P, T, X, Y, low = '#33406c') {
    const hy = P.horizon; if (hy > Y + 90) return; const g2 = c.createLinearGradient(0, max(-Y - 90, hy), 0, Y); g2.addColorStop(0, tint('#04060f', low, unit((hy + Y + 90) / 420))); g2.addColorStop(0.3, tint('#0a1230', '#0e1738', unit((hy + Y) / 300))); g2.addColorStop(1, '#050817'); c.fillStyle = g2; c.fillRect(-X - 90, max(-Y - 90, hy), 2 * X + 180, 2 * Y + 180);
    for (let i = 0; i < some(260, 0.6); i++) { const q = P.proj([(noise(i) - 0.5) * 7600, -60, 1000 + (noise(i + 50) - 0.5) * 9000]); if (!q || abs(q[0]) > X || abs(q[1]) > Y) continue; const s = 1.4 + 3 * noise(i + 9) ** 3; c.fillStyle = rgba('#cfe0ff', (0.25 + 0.5 * noise(i + 4)) * (0.75 + 0.25 * sin(T * 0.9 + i))); c.fillRect(q[0], q[1], s, s); }
  }
  // The chest rises: both woods and the mountain with it.
  const landAt = (T, k = 1) => { const b = br(T), up = (x, z) => 210 * b * k * exp(-((x / 760) ** 2) - ((z - 1230) / 640) ** 2) + 0.7 * mh(x, z); return (x, z) => [x * (1 + 0.05 * b * k * exp(-(((z - 1230) / 620) ** 2))), up(x, z), z]; };
  function landSheet(c, P, pic, T, a = 1, k = 1) { const at = landAt(T, k); sheet(c, P, (u, v) => at(lerp(-MX, MX, u), lerp(MZ0, MZ1, v)), pic, { nu: some(18, 0.67), nv: some(24, 0.67), alpha: true }); }
  function whole(c, P, T, X, Y) {
    const b = br(T), at = landAt(T); if (P.horizon > -Y) sky(c, P, T, X, Y, { top: '#050716', mid: '#141c44', low: '#33406c', ribs: 0 }); sea(c, P, T, X, Y);
    lay(c, () => spot(c, P, [0, -40, 1000], 2300, '#3a62b0', 0.32 * rise(T, 112, 115)));
    const r = 240 + 3400 * rise(T, 110.3, 114.6) ** 1.35, all = T > 114.7; if (!all) landSheet(c, P, stoneMap(), T);
    c.save(); if (!all) { c.beginPath(); for (const s of sides) { const n = 44, q = list(n, i => P.proj(at(s * 1180 + r * cos(i / n * tau), -420 + r * sin(i / n * tau)))); let open = false; q.forEach(p => { if (!p) return; if (open) c.lineTo(p[0], p[1]); else { c.moveTo(p[0], p[1]); open = true; } }); c.closePath(); } c.clip(); } landSheet(c, P, MAP(), T); c.restore();
    if (!all) lay(c, () => { for (const s of sides) { const q = []; for (let i = 0; i <= 60; i++) { const x = s * 1180 + r * cos(i / 60 * tau), z = -420 + r * sin(i / 60 * tau), p = bd(x, z) < 0 ? P.proj(at(x, z)) : null; if (p) q.push(p); else { if (q.length > 1) { line(c, q, rgba(WARM, 0.35), 16); line(c, q, rgba('#fff0c0', 0.8), 4); } q.length = 0; } } if (q.length > 1) { line(c, q, rgba(WARM, 0.35), 16); line(c, q, rgba('#fff0c0', 0.8), 4); } } });
    // Rivers of light, and the beat that runs down them.
    const k1 = P.f / max(400, hypot(P.pos[1], P.pos[2] - 900)), on = rise(T, 111, 114.4); lay(c, () => {
      FLOWS.forEach((L, j) => { const q = L.map(p => P.proj(at(p[0], p[1]))).filter(Boolean); if (q.length < 2) return; const a = j > 1 && (j - 2) % 7 < 6 && T < 114 ? max(on, 0.8) : on; line(c, q, rgba(WARM, 0.22 * a), 62 * k1); line(c, q, rgba(GOLD, 0.6 * a), 22 * k1); line(c, q, rgba('#fff4d6', 0.95 * a), 8 * k1);
        for (const e of [since(T), since(T) + 1.45]) { const w = e * 1500 - START[j]; if (w < 0 || w > L[L.length - 1][2]) continue; const i = L.findIndex(p => p[2] >= w), p = P.proj(at(L[i][0], L[i][1])); if (p) { glow(c, p[0], p[1], 190 * k1, RED, 0.7 * on); glow(c, p[0], p[1], 70 * k1, '#ffe0c0', 0.8 * on); } } });
      const h = P.proj(at(165, 1140)); if (h) glow(c, h[0], h[1], 430 * k1 * (1 + 0.3 * hb(T)), RED, (0.25 + 0.5 * hb(T)) * on);
      for (const s of sides) { const q = P.proj(at(s * 420, 1300)); if (q) glow(c, q[0], q[1], 900 * k1 * (0.7 + 0.5 * b), '#9ff0e4', 0.5 * b * on); }
      for (let i = 0; i < 7; i++) { const a = rise(T, 113 + i * 0.3, 113.5 + i * 0.3), q = P.proj(at(0, 120 + i * 285)); if (q && a > 0) { glow(c, q[0], q[1], 230 * k1, WARM, 0.55 * a); glow(c, q[0], q[1], 72 * k1, '#fff2cc', a); c.strokeStyle = rgba('#ffe0a0', 0.9 * a); c.lineWidth = max(1.5, 9 * k1); c.beginPath(); c.ellipse(q[0], q[1], (78 - 5 * i) * k1, (60 - 4 * i) * k1, 0, 0, tau); c.stroke(); } }
      for (const s of sides) { const q = P.proj(at(s * 1180, -430)); if (q) glow(c, q[0], q[1], 620 * k1, GOLD, 0.5); }
    });
    // Breath: mist sinks into the woods, and leaves them again, up to where we are.
    const outU = go(T, 116.6, 121.9); for (let i = 0; i < some(90, 0.7); i++) { const s = i % 2 ? 1 : -1, v = unit(outU * 1.9 - 0.9 * noise(i + 8)), x = s * (110 + 560 * noise(i + 3)), z = 620 + 1250 * noise(i + 30), y = at(x, z)[1] + 30 + P.pos[1] * 0.97 * v ** 1.3, q = P.proj([x * (1 + 0.5 * v), y, z + 90 * sin(v * 5 + i)]); if (!q || q[2] < 90) continue; const a = T < 116.6 ? 0.3 * (1 - b) : 0.2 * (1 - v) * (1 - b) + 0.5 * bump(v, 0, 1.2); billow(c, (v > 0 ? snowPic : fogPic)[i % 3](), q[0], q[1], min(760, P.f / q[2] * (150 + 90 * noise(i + 5))), a * on * unit((q[2] - 90) / 260), i + v); }
    const w = rise(T, 119.6, 121.8); if (w > 0) { c.fillStyle = rgba('#a9c6d0', w); c.fillRect(-X - 90, -Y - 90, 2 * X + 180, 2 * Y + 180); }
  }
  // ---- Outside. A hall under the ground with a city on every side of it, the track far above, and a hole where the car went. ----
  const CAR = 46, DOWN = 980, HOLE = [0, 0, 0]; // the floor of the hall is at -DOWN; the track at y 0
  const ROCKY = ['#3a3348', '#241e30', '#574d68'];
  const stoneLook = { pal: null };
  // A building: a stepped block with a row of lit doors and, on some, an open stone hand for a roof. Made of a few boxes each.
  const mB = [mats.matte('#7b7290'), mats.matte('#5f5672'), mats.matte('#9489a2')], mWin = mats.glow('#ffb048'), mGap = mats.matte('#1c1726');
  const houseM = lazy(() => list(4, k => { const out = [], n = 2 + (k % 3); let y = 0, w = 60 - 4 * k; for (let i = 0; i < n; i++) { const h = [64, 46, 38, 30][i] * (k === 1 ? 1.5 : 1); out.push(stand(w, h, w * 0.9, mB[(i + k) % 3], [0, y, 0]), stand(w + 5, 4, w * 0.9 + 5, mB[2], [0, y + h - 4, 0])); for (let j = -1; j < 2; j++) if (!LITE || j !== 1) out.push(move(stand(w * 0.13, h * 0.42, 1, noise(k * 9 + i * 3 + j) > 0.3 ? mWin : mGap, [j * w * 0.28, y + h * 0.2, -w * 0.45 - 0.6]), {})); y += h; w *= 0.74; } return Object.assign(join(...out), { top: y }); }));
  // Where they stand: rings of terraces down the walls of the hall. [angle, radius, y, which, size]
  const RINGS = [[330, -DOWN, 13], [470, -DOWN + 90, 17], [600, -DOWN + 230, 21], [690, -DOWN + 400, 22], [740, -DOWN + 580, 20]];
  const HOUSES = list(RINGS.reduce((a, q) => a + q[2], 0), i => i).map(i => { let k = 0, j = i; while (j >= RINGS[k][2]) j -= RINGS[k++][2]; const [r, y, n] = RINGS[k], a = (j + 0.5 + 0.3 * (noise(i) - 0.5)) / n * tau + k * 0.4; return { a, r: r + 18 * noise(i + 3), y, k: floor(noise(i + 9) * 3.99), s: 0.72 + 0.5 * noise(i + 5), x: r * cos(a), z: r * sin(a) }; }).filter(h => h.r > 400 || abs(h.a % tau - 1.9) > 0.5);
  const TORCH = (() => { const o = []; RINGS.forEach(([r, y], k) => { const n = [60, 110, 150, 170, 170][k]; for (let i = 0; i < n; i++) { const a = i / n * tau + 0.01 * k, R = r - 44; o.push([R * cos(a), y + 9, R * sin(a), noise(i + k * 99)]); } }); for (let i = 0; i < 520; i++) { const k = floor(noise(i + 900) * 4.99), a = noise(i + 300) * tau, R = RINGS[k][0] + 8 + 50 * noise(i); o.push([R * cos(a), RINGS[k][1] + 20 + 120 * noise(i + 60), R * sin(a), noise(i + 77)]); } for (let b = 0; b < 3; b++) for (let i = 0; i < 26; i++) { const p = bridgeAt(b, i / 25); o.push([p[0], p[1] + 9, p[2], noise(i + b * 50)]); } return o; })();
  // Three bridges cross the hall, arched, each at its own height.
  function bridgeAt(b, u) { const a = [0.5, 1.75, 2.6][b], R = [470, 600, 690][b] - 44, s = 2 * u - 1, y = RINGS[b + 1][1] + 46 * (1 - s * s), off = [262, -330, 350][b], ca = cos(a), sa = sin(a), L = sqrt(R * R - off * off); return [s * L * ca - off * sa, y, s * L * sa + off * ca]; }
  const bridgeM = lazy(() => list(3, b => { const n = LITE ? 12 : 22, V = []; const a = [0.5, 1.75, 2.6][b], nx = -sin(a), nz1 = cos(a); return join(...list(n, i => { const p = bridgeAt(b, i / n), q = bridgeAt(b, (i + 1) / n), m = mid(p, q, 0.5), l = hypot(...sub(q, p)), t = atan2(q[1] - p[1], hypot(q[0] - p[0], q[2] - p[2])); return move(join(box(l * 1.02, 12, 26, mB[1]), i % 2 ? box(5, 26, 30, mB[2], [0, -8, 0]) : null), { at: m, turn: [0, -a, t] }); })); }));
  // Statues: robed figures with an open hand for a head.
  const statueM = lazy(() => join(grainy(loft([{ y: 0, rx: 34, rz: 28, e: 3 }, { y: 70, rx: 24, rz: 20, e: 2.6 }, { y: 130, rx: 30, rz: 20, e: 2.6 }, { y: 158, rx: 18, rz: 14, e: 2.4 }, { y: 168, rx: 9, rz: 8 }]).mesh(less(12, 8), LITE ? 5 : 9, sA), 9), stand(86, 16, 76, sB, [0, -14, 0]), ...handParts([0, 172, 0], turn(0, 0, 0), 0.78, [0.1, 0.12, 0.06, 0.08, 0.14], { arm: false }).map(q => { const V = q.M.V.map(v => add(q.at, app(q.R, v), q.scale)); return { V, F: q.M.F.map(f => ({ ...f, n: f.n && app(q.R, f.n), N: f.N && f.N.map(n => app(q.R, n)) })) }; })));
  const STAT = [[-196, 250, 0.5], [206, 262, -0.5], [-300, 30, 1.5], [310, 40, -1.5], [-236, -190, 2.4], [240, -200, -2.4]];
  // fall: seconds since the hall began to break (or below 0); sun: how wide the daylight is, 0 to 1.
  const under = (o = {}) => lamps({ amb: 0.5, sky: '#7a68a0', ground: '#c87838', rim: '#ffb878', sun: { dir: [0.3, 0.8, -0.5], col: '#8f86c8', power: 0.35 }, haze: ['#2a1c34', 420, 1750, 0.84], ...o });
  const tumble = (i, t, g = 200) => t <= 0 ? null : { d: [(noise(i) - 0.5) * 60 * t, -g * t * t * 0.5, (noise(i + 1) - 0.5) * 60 * t], r: turn(t * (noise(i + 2) - 0.5) * 1.6, t * (noise(i + 3) - 0.5), t * (noise(i + 4) - 0.5) * 1.6) };
  function hall(c, P, T, X, Y, out, B, { fall = -1, sun = 0, dim = 0 } = {}) {
    const g = c.createLinearGradient(0, -Y, 0, Y), hz = tint('#3a2340', '#7f7392', sun * 0.7); g.addColorStop(0, tint('#0c0814', '#4f5274', sun * 0.5)); g.addColorStop(0.5, hz); g.addColorStop(1, tint('#4a2a34', '#7d6a70', sun * 0.5)); c.fillStyle = g; c.fillRect(-X - 90, -Y - 90, 2 * X + 180, 2 * Y + 180);
    // The wall behind the terraces, rising into the dark, and the terraces themselves.
    const N = LITE ? 20 : 32, arc = (r, y) => list(N + 1, i => P.view([r * cos(i / N * tau), y, r * sin(i / N * tau)]));
    const band = (r0, y0, r1, y1, col, edge) => { const A = arc(r0, y0), C = arc(r1, y1), Q = []; for (let i = 0; i < N; i++) { const v = clipNear([A[i], A[i + 1], C[i + 1], C[i]], P.near); if (v.length < 3) continue; const q = v.map(P.screen), d = (A[i][2] + C[i][2]) / 2; if (q.every(p => p[0] < -X) || q.every(p => p[0] > X) || q.every(p => p[1] > Y) || q.every(p => p[1] < -Y)) continue; Q.push([d, q, i]); } Q.sort((a, b) => b[0] - a[0]); for (const [d, q, i] of Q) { const u = unit((d - 300) / 1500); poly(c, q, tint(tint(col, '#000000', 0.12 * noise(i * 3 + y0)), hz, 0.15 + 0.7 * u), edge && tint(tint(edge, hz, u * 0.8), '#000000', 0), 2); } };
    band(800, -DOWN + 560, 760, 60, '#3a2e48'); for (let k = 4; k >= 0; k--) { const [r, y] = RINGS[k], r2 = k ? RINGS[k - 1][0] + 20 : 0, y2 = k ? RINGS[k - 1][1] : 0; band(r + 60, y, r - 60, y, '#7c6060', '#b08464'); if (k) band(r - 60, y, r - 60, y2, '#4a3a50'); }
    flat(c, P, list(28, i => [300 * cos(i / 28 * tau), -DOWN, 300 * sin(i / 28 * tau)]), tint('#5b4a5a', hz, 0.2)); for (const r of [250, 170, 90]) space.ringOn(c, P, 0, 0, r, rgba('#a07a68', 0.5), 2.5, -DOWN + 0.5, 30);
    // Houses, bridges and statues, nearest last.
    const H = houseM(); HOUSES.forEach((h, i) => { const q = P.view([h.x, h.y + 40, h.z]); if (q[2] < 30 || abs(q[0]) > q[2] * X / P.f + 120 || (LITE && h.y > -DOWN + 300 && i % 3 === 0)) return; const t = fall - 1.4 - 2.6 * noise(i + 11), f = tumble(i, t, 120), at = [h.x, h.y, h.z]; if (t > 3.2) return; out.push({ d: hypot(...q), draw: () => { const I = faces(c, P, H[h.k], { at: f ? add(at, f.d) : at, R: f ? mul(f.r, turn(0, -h.a + PI / 2 + PI, 0)) : turn(0, -h.a + PI / 2 + PI, 0), scale: h.s }, B); paint(I); } }); });
    bridgeM().forEach((M, b) => { const t = fall - 0.9 - b * 0.7; if (t <= 0) { for (const f of faces(c, P, M, {}, B)) out.push(f); } else if (t < 3) for (const [i, S] of solids(b).entries()) { const f = tumble(i + b * 40, t - 0.5 * noise(i + b * 31), 260); const p = S.mid, at = f ? sub(add(p, f.d), app(f.r, p)) : [0, 0, 0]; for (const q of faces(c, P, S, { at, R: f ? f.r : undefined }, B)) out.push(q); } });
    STAT.forEach(([x, z, yaw], i) => { const t = fall - 2 - 0.5 * i, a = t > 0 ? min(1.5, 0.5 * t * t) : 0; if (t > 3) return; const M = statueM(); for (const f of faces(c, P, M, { at: [x, -DOWN - (t > 1.6 ? 90 * (t - 1.6) ** 2 : 0), z], R: mul(turn(0, yaw + PI, 0), turn(-a, 0, 0)), scale: 1 }, B)) out.push(f); });
  }
  const solids = b => (solids.memo ||= [])[b] ||= model.solidsOf(bridgeM()[b]).map(S => { let m = [0, 0, 0]; for (const v of S.V) m = add(m, v); S.mid = m.map(q => q / S.V.length); return S; });
  // Thousands of torches, as small warm points that only waver.
  function torches(c, P, T, a = 1, fall = -1) {
    if (a <= 0.01) return; lay(c, () => { const B1 = ['', '', '']; let i = 0; for (const [x, y, z, n] of TORCH) { i++; if (LITE && i % 3 === 0) continue; if (fall > 0.5 + 4 * n) continue; const v = P.view([x, y, z]); if (v[2] < 30) continue; const sx = P.f * v[0] / v[2], sy = -P.f * v[1] / v[2]; if (abs(sx) > seen.x1 || abs(sy) > seen.y1) continue; const s = clamp(2600 / v[2], 1.6, 9), w = 0.72 + 0.28 * sin(T * (2 + n) + n * 50), u = unit(1.25 - v[2] / 1900); c.fillStyle = rgba(n > 0.6 ? '#ffd58a' : n > 0.25 ? '#ffae4a' : '#ff8a34', a * w * (0.25 + 0.75 * u)); c.fillRect(sx - s / 2, sy - s * 0.7, s, s * 1.4); if (s > 2.2 && i % 2) glow(c, sx, sy, s * 8, '#ff9a3c', 0.42 * a * w * u * min(1, (s - 2.2) / 1.4)); } });
  }
  // ---- Outside, above: a race track at dawn. It runs along z; the car comes from -z, the finish is at z 210. ----
  const FIN = 210, SPEED = 430, GRAB = 18, plum = '#a84766', peach = '#ffc885', cream = '#f2e7d3';
  const dawnL = (o = {}) => lamps({ sun: { dir: [-0.42, 0.34, -0.85], col: '#ffcf98', power: 1 }, amb: 0.66, sky: '#b9c8ec', ground: '#8a7470', rim: '#ffdcae', haze: ['#e9b594', 500, 3200, 0.8], ...o });
  // An open wheel: one round solid in rings (cap, rim with five spokes, tyre), so nothing can cut through anything.
  const wheelM = lazy(() => { const n = LITE ? 20 : 30, ty = mats.matte('#1d1b22', { spec: 0.1 }), wall = mats.matte('#2a2730'), rimC = mats.metal(peach, { metal: 0.4 }), gapC = mats.matte('#3a2630'), cap = mats.paint(plum), P1 = [[0.01, -2.95], [0.95, -2.85], [3, -2.6], [4.2, -2.4], [4.8, -1.7], [4.8, 1.7], [4.2, 2.4], [3, 2.6], [0.95, 2.85], [0.01, 2.95]], C = [cap, rimC, wall, ty, ty, ty, wall, rimC, cap];
    const M = lathe0(P1, n, i => C[i], { hard: true }); return move({ V: M.V, F: M.F.map(f => { if (f.m !== rimC) return f; let x = 0, z = 0; for (const k of f.v) { x += M.V[k][0]; z += M.V[k][2]; } const a = ((atan2(z, x) / tau * 5) % 1 + 1) % 1; return a < 0.5 ? f : { ...f, m: gapC }; }) }, { turn: [0, 0, PI / 2] }); });
  const carM = lazy(() => {
    const body = mats.paint(cream), pl = mats.paint(plum), dark = mats.matte('#221f2a'), lay1 = M => move(M, { turn: [PI / 2, 0, 0] }); // a loft's height becomes the car's length
    const hull = lay1(loft([{ y: -22, rx: 6.4, rz: 2.4, e: 3.2, z: -5.4 }, { y: -16, rx: 8.4, rz: 3.1, e: 3.2, z: -4.6 }, { y: -6, rx: 8.6, rz: 3.2, e: 3.2, z: -4.4 }, { y: 6, rx: 8.2, rz: 2.8, e: 3, z: -4 }, { y: 15, rx: 7, rz: 2, e: 2.8, z: -3.2 }, { y: 22.5, rx: 4.4, rz: 1, e: 2.6, z: -2.3 }, { y: 24, rx: 2.4, rz: 0.4, e: 2.4, z: -2 }]).mesh(less(20, 12), LITE ? 8 : 16, (u, v) => abs(u - 0.5) < 0.075 || u < 0.03 || u > 0.97 ? pl : body));
    const cowl = lay1(loft([{ y: -19, rx: 1.4, rz: 1.6, z: -8.4 }, { y: -12, rx: 3.6, rz: 3.2, z: -8.6 }, { y: -6.6, rx: 4.4, rz: 3.9, z: -8.2 }]).mesh(less(12, 8), 5, pl));
    const round1 = (x, y, z, r, m) => move(lathe([[0.01, 0], [r, 0], [r * 0.9, 0.7], [0.01, 0.8]], 12, m), { at: [x, y, z], turn: [PI / 2, 0, 0] });
    const arm = (x0, y0, z0, x1, y1, z1) => sides.map(k => tube0([[k * x0, y0, z0], [k * x1, y1, z1]], 0.42, 5, dark));
    // A lamp: a small bullet on a stem, its glass set inside the rim.
    const lampAt = k => join(move(lathe0([[0.01, -4.6], [0.9, -3.8], [1.5, -1.8], [1.65, 0]], less(14, 10), pl), { at: [k * 5.7, 7, 15.4], turn: [PI / 2, 0, 0] }), move(lathe0([[1.65, 0], [1.3, 0.35], [0.01, 0.5]], less(14, 10), mats.glow('#ffe2a0')), { at: [k * 5.7, 7, 15.4], turn: [PI / 2, 0, 0] }), box(0.6, 2.4, 1.4, dark, [k * 5.5, 4.6, 13.6]));
    return join(hull, ...arm(6.4, 4.4, 11.6, 10.4, 5, 14), ...arm(6, 4.2, 16.2, 10.4, 5, 14), ...arm(7.6, 5.4, -10, 10.8, 5.6, -13), ...arm(7.2, 5.4, -16, 10.8, 5.6, -13), ...sides.map(lampAt), cowl, move(box(21, 0.9, 4.4, pl), { at: [0, 13.4, -21] }), ...sides.map(s => box(0.9, 7, 3.4, dark, [s * 7, 9.8, -20.6])), ...sides.map(s => box(0.8, 4.6, 5.6, body, [s * 10.6, 13, -21])),
      move(ball(1, dark, 14, 6), { at: [0, 6.9, -0.6], scale: [4.9, 1.3, 7.2] }), ...sides.map(s => round1(s * 5.4, 6, -22.6, 1.1, mats.glow('#ff5a4a'))), box(1.3, 1.3, 7, dark, [8.9, 3, -3]));
  });
  // The windscreen: a low bent glass.
  const screenM = lazy(() => surface((u, v) => { const a = (u - 0.5) * 2.5; return [sin(a) * (4.8 - 1.2 * v), 7 + 3.6 * v, 4 + cos(a) * (4.4 - 2.6 * v) - 2.6 * v]; }, 10, 2, mats.glass('#cfe6f4', { alpha: 0.38, two: true })));
  // ---- The driver: our own. Helmet, a visor one can see through, a calm face behind it. Person units; the head's foot at 0. ----
  const skin = '#d9a07a', HC = [0, 14, 0], HR = [13.6, 14.6, 15], onH = (a, e, k = 1) => [HC[0] + sin(a) * cos(e) * HR[0] * k, HC[1] + sin(e) * HR[1] * k, HC[2] - cos(a) * cos(e) * HR[2] * k], VA = 1.08, VE = [-0.34, 0.5];
  const helmetM = lazy(() => { const nu = LITE ? 20 : 32, nv = LITE ? 11 : 18, shell = surface((u, v) => onH((u - 0.5) * tau, (v - 0.5) * 2.86), nu, nv, (u, v) => { const a = (u - 0.5) * tau, e = (v - 0.5) * 2.86; if (abs(a) < VA && e > VE[0] && e < VE[1]) return null; return abs(a) < 0.24 || abs(abs(a) - PI) < 0.2 ? mats.paint(plum) : e > 0.62 && e < 0.78 ? mats.paint(peach) : mats.paint(cream); }, { seam: true });
    const rim = tube0(list(less(48, 36), i => { const t = i / less(48, 36) * tau, c1 = cos(t), s1 = sin(t), q = p => Math.sign(p) * abs(p) ** 0.45; return onH(q(c1) * (VA + 0.1), (VE[0] + VE[1]) / 2 + q(s1) * (VE[1] - VE[0] + 0.14) / 2, 1.005); }), 0.85, 5, mats.matte('#2a2430'), { closed: true });
    return join(shell, rim, move(loft([{ y: -4, rx: 7.4, rz: 7.4 }, { y: 2, rx: 8.6, rz: 9 }]).mesh(less(12, 8), 1, mats.matte('#2a2430')), {})); });
  const faceM = lazy(() => join(move(ball(1, mats.matte(skin, { wrap: 0.35 }), 18, 12), { at: [0, 14, 0.8], scale: [11.4, 12.6, 12.2] }), move(loft([{ y: 0, rx: 1.9, rz: 2.2, z: 0 }, { y: 3, rx: 1.3, rz: 1.5, z: 0.5 }, { y: 6.5, rx: 0.8, rz: 0.7, z: 1.3 }]).mesh(8, 3, mats.matte(skin, { wrap: 0.35 })), { at: [0, 10.2, -11.4] })));
  // The eyes, drawn on the face: shut is 0 (open) to 1 (closed).
  function eyes(c, P, at, R, s, shut) {
    const q = v => P.proj(add(at, app(R, v), s)); for (const k of sides) { const C = q([k * 4.3, 15, -11.7]), A = q([k * 4.3 + 2.1, 15, -11.3]), U = q([k * 4.3, 16.5, -11.4]), W = q([k * 4.3 - 2.1, 15, -11.9]); if (!C || !A || !U || !W) continue; const w = (A[0] - W[0]) / 2, h = (C[1] - U[1]); if (abs(w) < 1.5) continue;
      c.save(); c.translate(C[0], C[1]); c.lineCap = 'round'; const o = 1 - shut; if (o > 0.04) { c.fillStyle = '#2b1a20'; c.beginPath(); c.ellipse(0, h * 0.15 * shut, abs(w) * 0.62, h * 0.9 * o + 0.5, 0, 0, tau); c.fill(); c.fillStyle = rgba(white, 0.85); c.beginPath(); c.arc(w * 0.18, -h * 0.3 * o, abs(w) * 0.13 * sqrt(o), 0, tau); c.fill(); }
      c.strokeStyle = '#3a2026'; c.lineWidth = max(1, abs(w) * 0.17); c.beginPath(); const y = lerp(-h * 0.72, h * 0.22, shut); c.moveTo(-w, y + h * lerp(0.45, -0.05, shut)); c.quadraticCurveTo(0, y + h * lerp(-0.5, 0.75, shut), w, y + h * lerp(0.45, -0.05, shut)); c.stroke(); c.lineWidth = max(1, abs(w) * 0.2); c.strokeStyle = '#5a3a34'; c.beginPath(); c.moveTo(-w * 1.1, -h * 2.2 + h * 0.2 * shut); c.quadraticCurveTo(0, -h * 2.8 + h * 0.3 * shut, w * 1.1, -h * 2.2 + h * 0.2 * shut); c.stroke(); c.restore(); }
    const a = q([-2.4, 7.6, -10.9]), b = q([2.4, 7.6, -10.9]), m = q([0, 7.1, -11.3]); if (a && b && m) { c.strokeStyle = '#8a4f48'; c.lineWidth = max(1, abs(b[0] - a[0]) * 0.1); c.lineCap = 'round'; c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(m[0], m[1] + (m[1] - a[1]), b[0], b[1]); c.stroke(); }
  }
  // Helmet, face and visor in one go. fog: breath on the glass, 0 to 1; shine1: what the glass mirrors [(c, clip box) painter].
  function headShot(c, P, at, R, s, B, { shut = 0, fog = 0, mirror1 } = {}) {
    const n = 14, top = list(n + 1, i => onH(lerp(-VA, VA, i / n), VE[1], 0.985)), low = list(n + 1, i => onH(lerp(VA, -VA, i / n), VE[0], 0.985)), L = [...top, ...low].map(v => P.proj(add(at, app(R, v), s))); 
    if (L.every(Boolean)) poly(c, L, '#1e1722'); paint(faces(c, P, faceM(), { at, R, scale: s }, B)); eyes(c, P, at, R, s, shut);
    if (L.every(Boolean)) { const xs = L.map(q => q[0]), ys = L.map(q => q[1]), x0 = min(...xs), x1 = max(...xs), y0 = min(...ys), y1 = max(...ys); c.save(); c.beginPath(); L.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.clip();
      const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, rgba('#1c2a4a', 0.5)); g.addColorStop(0.5, rgba('#5a6a90', 0.14)); g.addColorStop(1, rgba('#14182c', 0.42)); c.fillStyle = g; c.fillRect(x0, y0, x1 - x0, y1 - y0); mirror1?.(c, x0, y0, x1 - x0, y1 - y0);
      if (fog > 0) { const cx = (x0 + x1) / 2, cy = lerp(y1, (y0 + y1) / 2, fog * 0.7), w = x1 - x0; for (const [k, a] of [[1, 0.55], [0.7, 0.6], [0.45, 0.6]]) { const r1 = w * (0.12 + 1.05 * fog) * k, g2 = c.createRadialGradient(cx, cy, r1 * 0.2, cx, cy, r1); g2.addColorStop(0, rgba('#a9c6d0', a * min(1, fog * 2.4))); g2.addColorStop(0.7, rgba('#a9c6d0', a * 0.7 * min(1, fog * 2.4))); g2.addColorStop(1, '#a9c6d000'); c.fillStyle = g2; c.fillRect(x0, y0, w, y1 - y0); } }
      const g3 = c.createLinearGradient(x0, y0, x0 + (x1 - x0) * 0.5, y1); g3.addColorStop(0, rgba(white, 0.3)); g3.addColorStop(0.22, rgba(white, 0.1)); g3.addColorStop(0.23, rgba(white, 0)); g3.addColorStop(1, rgba(white, 0)); c.fillStyle = g3; c.fillRect(x0, y0, x1 - x0, y1 - y0); c.restore(); }
    paint(faces(c, P, helmetM(), { at, R, scale: s }, B));
  }
  const shoulders = lazy(() => loft([{ y: -26, rx: 17, rz: 10, e: 2.6 }, { y: -12, rx: 20, rz: 11, e: 2.6 }, { y: -4, rx: 15, rz: 9, e: 2.4 }, { y: 1, rx: 7, rz: 6.6, e: 2 }]).mesh(less(16, 10), 5, (u, v) => abs(u - 0.5) < 0.06 || u < 0.07 || u > 0.93 ? mats.cloth(plum) : mats.cloth(cream)));
  const DS = 0.2; // the driver's size in the car (a little larger than life, so the face reads)
  function carFaces(out, c, P, at, R, s, B, { roll = 0, driver = true, glassOn = true } = {}) {
    const put = (M, p = [0, 0, 0], r, k = 1) => { for (const f of faces(c, P, M, { at: add(at, app(R, p), s), R: r ? mul(R, r) : R, scale: s * k }, B)) out.push(f); };
    put(carM()); const side = dot(sub(P.pos, at), app(R, [1, 0, 0])) / s;
    // The wheels stand clear of the body: those on our side go over it, the others behind it.
    for (const [x, z, k1] of [[12.9, 14, 1], [13.4, -13, 1.14]]) for (const k of sides) { const from = out.length; put(wheelM(), [k * x, 4.8 * k1, z], turn(roll / k1, 0, 0), k1); const by = 7 * s * clamp(side / 14, -1, 1) * k; for (let i = from; i < out.length; i++) out[i].d -= by; }
    if (driver) { const hp = [0, 9.6, -2.6], r = turn(0, PI, 0); put(shoulders(), [0, 9.4, -2.8], r, DS * 0.86); const M = helmetM(); put(M, hp, r, DS); const v = lazyVisor(); put(v, hp, r, DS); } if (glassOn) put(screenM());
  }
  const lazyVisor = lazy(() => surface((u, v) => onH(lerp(-VA, VA, u), lerp(VE[0], VE[1], v), 0.975), 8, 3, mats.paint('#26324e', { spec: 1.4, gloss: 60 })));

  // The road breaks where the hand comes up: slabs round z 0.
  const HOLER = 92, SLAB2 = list(64, i => { const k = i < 10 ? 0 : i < 30 ? 1 : 2, n = [10, 20, 34][k], j = i - [0, 10, 30][k], a0 = j / n * tau, a1 = (j + 1) / n * tau, r0 = [0, 32, 62][k], r1 = [32, 62, HOLER][k], w = a => 1 + 0.12 * (noise(round(a * 50) + k) - 0.5), P1 = [[r0, a0], [r1, a0], [r1 * 1.02, a1], [r0, a1]].map(([r, a]) => [r * cos(a) * w(a), r * sin(a) * w(a)]), m = [P1.reduce((s, p) => s + p[0], 0) / 4, P1.reduce((s, p) => s + p[1], 0) / 4]; return { P: P1, m, r: hypot(...m), n: i }; });
  const bulge = T => rise(T, 16.3, 17.8), BURST = 17.8;
  function slabsOut(out, c, P, T, B) {
    if (T < 16.3) return; const b = bulge(T), t0 = (T - BURST) * (T > 20 ? 1 : 1); for (const s of SLAB2) {
      const t = max(0, t0 - 0.16 * s.r / HOLER), h = 40 * b * (1 - (s.r / HOLER) ** 2), slow = t > 1 ? 1 + (t - 1) * 0.55 : t, d = t > 0 ? [s.m[0] * (0.7 + noise(s.n)) * slow * 1.1, (150 + 130 * noise(s.n + 5)) * slow * (1.25 - s.r / HOLER) - 150 * slow * slow, s.m[1] * (0.6 + noise(s.n + 7)) * slow * 1.1] : [0, 0, 0], y = h + 1 + d[1]; if (y < -60) continue;
      const R = t > 0 ? turn(slow * 2.4 * (noise(s.n + 1) - 0.5) * 2, slow * (noise(s.n + 2) - 0.5), slow * 2.4 * (noise(s.n + 3) - 0.5) * 2) : turn(-s.m[1] * 0.004 * b, 0, s.m[0] * 0.004 * b); const V = [...s.P.map(p => [p[0] - s.m[0], 0, p[1] - s.m[1]]), ...s.P.map(p => [p[0] - s.m[0], -7, p[1] - s.m[1]])].map(v => add([s.m[0] + d[0], y, s.m[1] + d[2]], app(R, v)));
      const q = V.map(v => P.view(v)); if (q.every(v => v[2] < 12)) continue; out.push({ d: hypot(...P.view([s.m[0] + d[0], y, s.m[1] + d[2]])), draw: () => { const F = [[0, 1, 2, 3, '#4d4a58'], [7, 6, 5, 4, '#3a2f38'], [0, 4, 5, 1, '#5c4a4a'], [1, 5, 6, 2, '#4a3c42'], [2, 6, 7, 3, '#5c4a4a'], [3, 7, 4, 0, '#4a3c42']]; for (const [a, e, f, g, col] of F) { const z = clipNear([q[a], q[e], q[f], q[g]], P.near); if (z.length < 3) continue; const scr = z.map(P.screen); const A = space.area(scr); if (A > 0 === (a !== 7)) { /* seen from behind */ } poly(c, scr, col, rgba('#8b7f8c', 0.5), 1); } } });
    }
  }
  const clockPic = lazy(() => { const p = texture(320, 110, () => {}); p.said = ''; return p; });
  function clockSays(text) { const p = clockPic(); if (p.said === text) return p; p.said = text; const g = p.getContext('2d'); g.fillStyle = '#15121c'; g.fillRect(0, 0, 320, 110); g.strokeStyle = '#4a4458'; g.lineWidth = 6; g.strokeRect(3, 3, 314, 104);
    const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' }; let x = 26; for (const ch of text) { if (ch === ':' || ch === '.') { g.fillStyle = '#ffb347'; if (ch === ':') g.fillRect(x, 36, 10, 10); g.fillRect(x, ch === ':' ? 66 : 82, 10, 10); x += 22; continue; } const on = SEG[ch] || '', w = 42, h = 32, bar = (k, a, b, u, v) => { g.fillStyle = on.includes(k) ? '#ffb347' : '#2a2230'; g.fillRect(x + a, 19 + b, u, v); }; bar('a', 6, 0, w - 12, 8); bar('g', 6, h, w - 12, 8); bar('d', 6, 2 * h, w - 12, 8); bar('f', 0, 6, 8, h - 4); bar('b', w - 8, 6, 8, h - 4); bar('e', 0, h + 6, 8, h - 4); bar('c', w - 8, h + 6, 8, h - 4); x += w + 12; } return p; }
  const lap = T => T < 166.4 ? '1:' + (11 + min(0.9, max(0, T - 17.1))).toFixed(1) : '1:12.0';
  // Everything of the track that lies flat or stands far off.
  function track(c, P, T, X, Y, out, B, { broken = 0, late = 0 } = {}) {
    const hy = P.horizon, g = c.createLinearGradient(0, hy - 1100, 0, hy + 10), back = Math.cos(P.yaw) < 0 ? 1 : 0.35; g.addColorStop(0, tint('#3b4c86', '#6d9ad0', late)); g.addColorStop(0.5, tint('#8c7fae', '#a9c6e6', late)); g.addColorStop(0.82, tint('#f0a98c', '#ffdcb4', late)); g.addColorStop(1, tint('#ffd59a', '#fff0cf', late)); c.fillStyle = g; c.fillRect(-X - 90, -Y - 90, 2 * X + 180, 2 * Y + 180);
    const S = farPoint(P, PI + 0.46, 0.055 + 0.09 * late); if (S) lay(c, () => { glow(c, S[0], S[1], 640, '#ff9a50', 0.55); glow(c, S[0], S[1], 260, '#ffd28a', 0.8); }); if (S) disc(c, S[0], S[1], 46, '#fff3d4');
    for (let k = 0; k < 9; k++) { const a = k * 0.72 + 0.3, e = 0.16 + 0.09 * noise(k + 4), q = farPoint(P, a, e); if (!q || abs(q[0]) > X + 500) continue; for (let j = 0; j < 5; j++) { const w = 190 + 160 * noise(k * 7 + j); c.fillStyle = rgba(tint('#ffd9bd', '#ffffff', late), 0.2); c.beginPath(); c.ellipse(q[0] + (j - 2) * 110, q[1] + 16 * noise(j + k), w, 9 + 9 * noise(j), 0, 0, tau); c.fill(); } }
    for (const [lv, col, h] of [[1, '#9a80a0', 0.05], [2, '#6f6688', 0.028]]) { const L = []; for (let i = -24; i <= 24; i++) { const a = P.yaw + i * 0.05, q = farPoint(P, a, h * (0.5 + nz(a * 5 * lv + 9, lv) * 1.1)); if (q) L.push(q); } if (L.length > 2) { const col1 = tint(col, '#a9b4c8', late * 0.4); poly(c, [...L, [L[L.length - 1][0], hy + 4], [L[0][0], hy + 4]], col1); } }
    const z0 = P.pos[2], flatG = q => { const g1 = c.createLinearGradient(0, hy, 0, Y); g1.addColorStop(0, '#b99684'); g1.addColorStop(0.12, '#5f6a54'); g1.addColorStop(1, '#2c4638'); return g1; }; c.fillStyle = flatG(); c.fillRect(-X - 90, hy, 2 * X + 180, max(0, Y + 90 - hy));
    const strip = (x0, x1, a, b, col, y = 0) => flat(c, P, [[x0, y, a], [x1, y, a], [x1, y, b], [x0, y, b]], col), far = 3200;
    for (let i = -6; i < 12; i++) { const z = (floor(z0 / 90) + i) * 90; for (const s of sides) strip(s * 86, s * 420, z, z + 45, rgba('#8fa070', 0.14)); }
    flat(c, P, [[-60, 0, z0 - far], [60, 0, z0 - far], [60, 0, z0 + far], [-60, 0, z0 + far]], q => { const g1 = c.createLinearGradient(0, hy, 0, Y); g1.addColorStop(0, '#b08f8c'); g1.addColorStop(0.1, '#6a606c'); g1.addColorStop(1, '#3b3944'); return g1; }); 
    for (const x of [-26, 20]) strip(x, x + 9, z0 - 1400, z0 + 1400, rgba('#1c1a22', 0.3)); const z1 = floor(z0 / 22); for (let i = some(64, 0.7); i > -some(64, 0.7); i--) { const z = (z1 + i) * 22; for (const s of sides) flat(c, P, [[s * 60, 0.5, z], [s * 69, 1.6, z], [s * 69, 1.6, z + 22], [s * 60, 0.5, z + 22]], (z1 + i) % 2 ? '#e9dfd6' : '#a8425c'); if (abs(i) < 30 && (z1 + i) % 5 === 0) strip(-1.4, 1.4, z, z + 34, rgba('#e8dfd8', 0.5)); }
    for (let i = 0; i < 12; i++) for (let j = 0; j < 3; j++) strip(-60 + i * 10, -50 + i * 10, FIN + j * 8, FIN + 8 + j * 8, (i + j) % 2 ? '#f1ece6' : '#26242c');
    for (let i = 0; i < 46; i++) { const a = noise(i + 7), z = (floor(z0 / 160) - 6 + i) * 160, x = -40 + 80 * noise(i * 3 + floor(z0 / 160)); strip(x, x + 1.2, z, z + 46 + 60 * a, rgba('#15131a', 0.25)); }
    if (broken) { const q = list(26, i => { const a = i / 26 * tau, r = HOLER * (0.93 + 0.12 * noise(i + 2)); return [r * cos(a), 0.6, r * sin(a)]; }); const rim1 = flat(c, P, q, '#6a4a3a', '#8a7c84', 2.5); if (rim1) { c.save(); c.beginPath(); rim1.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.clip(); flat(c, P, q.map(p => [p[0] * 0.97, -14, p[2] * 0.97]), '#3a2830'); flat(c, P, q.map(p => [p[0] * 0.92, -36, p[2] * 0.92]), '#150e18'); c.restore(); } }
    // Stands, masts and boards go by; the gantry with the lap clock waits at the finish.
    const mS = mats.matte('#7d7688'), mR = mats.matte('#4c4860'), mW = mats.matte('#d9cfd2'), put = (M, at, tr) => { const d = P.view(at); if (d[2] < -60) return; for (const f of faces(c, P, M, { at, turn: tr }, B)) out.push(f); };
    const k0 = floor(z0 / 420); for (let i = -4; i < 6; i++) { const z = (k0 + i) * 420 + 120; put(mastM(), [-118, 0, z]); put(mastM(), [150, 0, z + 210]); if ((k0 + i) % 2) put(standM(), [210, 0, z]); else put(standM(), [-196, 0, z + 60], [0, PI, 0]); }
    put(gantryM(), [0, 0, FIN]); const say = clockSays(lap(T)); for (const s of sides) { const p = (u, v) => [s * (u - 0.5) * -54, 92 - 18.6 * v, FIN + s * 4.6]; const q = P.proj(p(0.5, 0.5)); if (q && (P.pos[2] - FIN) * s > 0) out.push({ d: away(P, [0, 82, FIN]) - 30, draw: () => sheet(c, P, p, say, { nu: 4, nv: 2 }) }); }
  }
  const mastM = lazy(() => join(stand(3, 96, 3, mats.matte('#5a556a')), stand(20, 9, 3, mats.matte('#3c384a'), [0, 94, 0]), ...[-6, 0, 6].map(x => box(4.4, 5, 0.6, mats.glow('#fff2cf'), [x, 98.5, -2]))));
  const standM = lazy(() => join(...list(LITE ? 4 : 6, i => { const n = LITE ? 4 : 6, h = 54 / n; return box(66 / n + 1, h * (i + 1), 260, i % 2 ? mats.matte('#8a8296') : mats.matte('#736b82'), [-33 + 66 / n * (i + 0.5), h * (i + 1) / 2, 0]); }), move(box(74, 3, 268, mats.matte(plum)), { at: [4, 92, 0], turn: [0, 0, 0.12] }), ...[-120, -40, 40, 120].map(z => stand(2.6, 90, 2.6, mats.matte('#4c4860'), [30, 0, z]))));
  const gantryM = lazy(() => join(...sides.map(s => stand(6, 104, 6, mats.matte('#4c4860'), [s * 76, 0, 0])), box(160, 7, 7, mats.matte(plum), [0, 101, 0]), box(160, 4, 6, mats.matte('#4c4860'), [0, 70, 0]), box(58, 24, 8, mats.matte('#26222e'), [0, 83, 0]), ...list(LITE ? 6 : 12, i => box(2, 30, 2, mats.matte('#5f5a70'), [-70 + (i + 0.5) * 140 / (LITE ? 6 : 12), 85.5, 0]))));
  // ---- The key in the dash, 4 to 8.2. Its own little scene, in centimetres: the lock at 0, the dash faces -z. ----
  const keyArt = lazy(() => drawing(root.SentaiKeys.renderKey('maskman', 'after'), 480, 1090)), keySide = lazy(() => { const P0 = keyArt(), t = texture(480, 1090, () => {}), g = t.getContext('2d'), go1 = () => { g.globalCompositeOperation = 'source-over'; g.drawImage(P0, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#5a2438'; g.fillRect(0, 0, 480, 1090); }; go1(); P0.ready?.then(go1); return t; });
  const dialPic = lazy(() => list(2, k => texture(300, 300, c => { const g = c.createRadialGradient(150, 130, 20, 150, 150, 150); g.addColorStop(0, '#2b2635'); g.addColorStop(1, '#0f0d15'); c.fillStyle = g; c.beginPath(); c.arc(150, 150, 148, 0, tau); c.fill(); for (let i = 0; i <= 30; i++) { const a = 2.36 + i / 30 * 4.71, m = i % 5 === 0; c.strokeStyle = i > 24 && !k ? '#ff5a4a' : '#f4e2c4'; c.lineWidth = m ? 7 : 3; c.beginPath(); c.moveTo(150 + cos(a) * (m ? 104 : 116), 150 + sin(a) * (m ? 104 : 116)); c.lineTo(150 + cos(a) * 130, 150 + sin(a) * 130); c.stroke(); } c.fillStyle = '#f4e2c4'; c.font = '700 30px sans-serif'; c.textAlign = 'center'; for (let i = 0; i < 7; i++) { const a = 2.36 + i / 6 * 4.71; c.fillText(String(k ? i * 50 : i), 150 + cos(a) * 80, 160 + sin(a) * 80); } })));
  const dashM = lazy(() => { const lea = mats.matte('#3b2b36', { spec: 0.2, gloss: 10 }), al = mats.metal('#b9b2bd', { metal: 0.5 });
    return join(box(90, 40, 4, lea, [0, 6, 2.6]), box(90, 5, 12, mats.matte('#2a1f2a'), [0, 27.4, -2]), box(30, 11, 1, al, [-2, -8.4, 0.2]), move(lathe([[0.01, 2.2], [1.7, 2.2], [2.5, 2], [2.9, 1.2], [3.1, 0], [0.01, 0]], 20, al), { turn: [-PI / 2, 0, 0], at: [0, -8, -0.2] }), ...[-12, -8.4, 8.4, 12].map(x => move(lathe([[0.9, 0], [0.9, 1.8], [0.5, 2.3], [0.01, 2.3]], 8, mats.metal('#d8d2dc')), { turn: [-PI / 2, 0, 0], at: [x, -8, -0.3] }))); });
  const rimsM = lazy(() => { const ringD = (x, y, r) => move(tube0(list(less(30, 20), i => [r * cos(i / less(30, 20) * tau), r * sin(i / less(30, 20) * tau), 0]), 0.75, 6, mats.metal(peach, { metal: 0.5 }), { closed: true }), { at: [x, y, -0.8] }); return join(ringD(-15, 9, 9.3), ringD(9, 11, 9.3)); });
  function dash(c, P, T, X, Y) {
    const on = 1, rev = rise(T, 4.4, 7.9), turnA = 0.62 + 0.035 * sin(T * 53) + 0.02 * sin(T * 31), buzz = 0.1 * sin(T * 71) * (0.6 + rev), sweep = frac((T - 4) * 0.8), low = '#f0a98c'; c.fillStyle = '#2a1d2a'; c.fillRect(-X - 90, -Y - 90, 2 * X + 180, 2 * Y + 180);
    const g = c.createLinearGradient(0, -Y, 0, 0); g.addColorStop(0, '#8c7fae'); g.addColorStop(1, low); c.fillStyle = g; c.fillRect(-X - 90, -Y - 90, 2 * X + 180, Y + 60);
    const L = lamps({ sun: { dir: [-0.5, 0.75, -0.55], col: '#ffc890', power: 0.75 }, amb: 0.4, sky: '#a99ac8', ground: '#5a3a3a', rim: '#ffe2b8', points: [{ at: [lerp(-34, 34, sweep), 16, -18], col: '#ffc58a', power: 0.9 * sin(PI * sweep), reach: 15 }, { at: [-3, 8, -6], col: '#ffb060', power: 0.55 * on, reach: 12 }] }), B = beams(L, P.pos);
    paint(faces(c, P, dashM(), { at: [0, buzz, 0] }, B)); [[-15, 9], [9, 11]].forEach(([x, y], k) => { sheet(c, P, (u, v) => [x + (u - 0.5) * 18, y + (0.5 - v) * 18 + buzz, -0.25], dialPic()[k], { nu: 6, nv: 6, alpha: true }); const a = 2.36 + 4.71 * ((k ? 0.62 : 0.55) + 0.32 * rev + 0.012 * sin(T * 31 + k)), q = P.proj([x, y + buzz, -0.6]), e = P.proj([x + cos(a) * 7.4, y - sin(a) * 7.4 + buzz, -0.6]); if (q && e) { line(c, [q, e], '#ff6a4a', 7); disc(c, q[0], q[1], 11, '#d8d2dc'); } lay(c, () => spot(c, P, [x, y, -1], 15, '#ffb060', 0.42 * on)); });
    paint(faces(c, P, rimsM(), { at: [0, buzz, 0] }, B));
    // The key, four thin layers thick, turning about its own blade.
    const Rk = turn(0, 0, -turnA), push = 0, at = (u, v, h) => add([0, -8 + buzz, -3.4 - push], app(Rk, [(u - 0.5) * 13, h, -(17.4 - v * 20)])), part = (pic, h) => sheet(c, P, (u, v) => at(u, v * 0.87, h), cropKey(pic), { nu: 5, nv: 9, alpha: true });
    for (const h of [-0.5, -0.25, 0, 0.25]) part(keySide(), h); part(keyArt(), 0.5); lay(c, () => { const q = P.proj(at(0.5, 0.22, 0.6)); if (q) glow(c, q[0], q[1], 260, peach, 0.34 + 0.2 * rev); });
  }
  const crops = new Map(), cropKey = pic => { let t = crops.get(pic); if (!t) { const h = round(pic.height * 0.87), put = g => { g.clearRect(0, 0, pic.width, h); g.drawImage(pic, 0, 0, pic.width, h, 0, 0, pic.width, h); }; t = texture(pic.width, h, put); crops.set(pic, t); keyArt().ready?.then(() => setTimeout(() => put(t.getContext('2d')), 0)); } return t; };

  // ---- The hand on the track and under it. ----
  const HS = 1.5, CARIN = [0, 50, -30], stoneAt = T => { // the wrist, the turn, and how far each finger is closed
    const grab = rise(T, 18.35, 19.9); let y = lerp(-190, -46, rise(T, 17.7, 18.5)); if (T > 20.5) y = -46 - 534 * (T < 28 ? 1 - (1 - rise(T, 20.5, 28.4)) : rise(T, 20.5, 28.4)); let z = -36, tilt = 0, k = 0.66 * grab;
    if (T > ACT3) { y = -580; const push = rise(T, 127.4, 130.8), sh = T > 126 && T < 131 ? 0.02 * sin(T * 24) * bump(T, 126, 131) : 0; k = lerp(0.66, -0.06, push) + sh; tilt = 0.16 * push; const back = rise(T, 141.6, 143.8), hit = rise(T, 144.3, 145.5); z = lerp(lerp(-36, -150, back), 63 - 21, hit); y = lerp(-580, -634, hit); tilt = lerp(tilt, 0.42, back) * (1 - hit); k = lerp(k, 0.02, hit); }
    return { at: [0, y, z], R: mul(turn(0, PI, 0), turn(tilt, 0, 0)), s: HS, curl: [k * 0.95, k * 0.96, k, k * 1.03, k * 1.06] }; };
  const stoneParts = T => { const h = stoneAt(T), L = handParts(h.at, h.R, h.s, h.curl, { spread: 1.1 }); if (T < 40) for (let i = 1; i < 3; i++) L.push({ M: handM().arm, at: add(h.at, app(h.R, [0, -318 * i, 0]), h.s), R: h.R, scale: h.s, mid: [0, -60, 0], arm: true }); return L; };
  const carAt = T => { if (T < GRAB + 0.35) return { at: [0, T > 17 ? 26 * bulge(T) * unit(1.4 - abs((T - GRAB) * SPEED) / 92) : 0, T < GRAB ? (T - GRAB) * SPEED + 14 : 14], R: turn(0.02 * sin(T * 30), 0, 0) };
    if (T < 40) { const h = stoneAt(T), u = rise(T, GRAB + 0.35, 19.6), p = add(h.at, app(h.R, CARIN), h.s); return { at: mid([0, 26 * bulge(T), 14], p, u), R: turn(-0.28 * u + thud(T, 19.3, 1) * 0.1, 0.1 * u, 0.13 * u + 0.05 * sin(T * 1.3) * u) }; }
    if (T < 160) { const h = stoneAt(127), p = add(h.at, app(h.R, CARIN), h.s); let at = p, R = turn(-0.28, 0.1, 0.13); const u = rise(T, 131.4, 139.6); if (u > 0) { const q = palmR(T); at = mid(p, add(q, [0, 3, 0]), u); at[1] += 90 * sin(PI * u); R = turn(-0.28 * (1 - u), 0.1 + (PI - 0.1) * u, 0.13 * (1 - u) + 0.3 * sin(u * PI)); } return { at, R }; }
    if (T < 163) { const q = liftPalm(T); return { at: add(q.at, [0, 1, 0]), R: q.R }; } const q = liftPalm(163), z = q.at[2] + 2 + (262 - q.at[2]) * rise(T, 163, 168.4); return { at: [0, lerp(q.at[1] + 1, 0, rise(T, 163, 163.9)), z], R: turn(0, 0, 0) }; };

  // ---- The robot: the log's own, with the parts it has by now. Seven before the light comes, then the eighth, its hands. ----
  const rig7 = lazy(() => robotRig(7)), rig8 = lazy(() => robotRig(8)), RP = { x: -87, y: -DOWN, z: 250, yaw: 0 };
  function robPose(T) { const br1 = 0.012 * sin(T * 1.4), hit = rise(T, 143.9, 145.2), wind = rise(T, 142, 143.6) * (1 - hit), up = rise(T, 133.6, 138.6), after = rise(T, 156, 159);
    return { chest: [-0.03 - 0.07 * hit + br1, 0.16 * hit - 0.2 * wind, 0], armL: [lerp(0.05, 0.9, up) * (1 - hit) + 1.5 * hit - 0.5 * wind, 0, 0.1 * (1 - hit)], foreL: [lerp(0.1, 0.95, up) * (1 - hit) + 0.07 * hit + 0.7 * wind, 0, 0], handL: [-0.25 * up * (1 - hit) + 1.5 * hit, 0, 0], armR: [lerp(0.05, 0.35, up), 0, -0.08], foreR: [lerp(0.1, 1.2, up), 0, 0], handR: [0.1, 0, 0], legL: [0.3 * hit, 0, 0.05], shinL: [-0.3 * hit, 0, 0], legR: [-0.22 * hit, 0, -0.05], shinR: [-0.05 * hit, 0, 0], after }; }
  const palmR = T => { const r = rig8(), J = r.solve(RP, robPose(T)), p = r.point(J, 'handR', [-88, 214, 4]); return add(p, [0, 7, 0]); }, palmL = T => { const r = rig8(), J = r.solve(RP, robPose(T)); return r.point(J, 'handL', [88, 214, -7]); };
  function robotFaces(out, c, P, B, T, place, pose, { hands = 1, hot = 0, look = {} } = {}) {
    const o = { beams: B, lean: seen, look: { ...robotLook(), ...look } }, r8 = rig8(), J = r8.solve(place, pose); for (const q of rig7().faces(c, P, place, pose, null, { ...o, J: rig7().solve(place, pose) })) out.push(q);
    if (hands > 0) { const h = hot > 0 ? { ...o.look, frame: mats.metal(tint('#c2c7c9', '#ffd48a', hot), { metal: 0.55 * (1 - hot), emit: hot * 0.9 }), steel: mats.metal(tint('#7f888e', '#ffbf60', hot), { metal: 0.5 * (1 - hot), emit: hot * 0.9 }) } : o.look; for (const b of ['handL', 'handR']) for (const q of faces(c, P, r8.bones[b], { at: J[b].at, R: J[b].R, scale: J[b].scale * (0.5 + 0.5 * hands) }, B, { look: h, alpha: unit(hands * 1.3) })) out.push(q); } return J;
  }

  // ---- The hall, from the fall to the daylight. ----
  const SUNU = T => rise(T, 152.4, 159), openR = T => T < 40 ? 62 : 62 + 130 * SUNU(T);
  const hallL = T => { const c0 = T < 40 ? 1 - 0.75 * rise(T, 21, 27) : 0, s = SUNU(T), glowU = T > 125 && T < 160 ? rise(T, 125.8, 130.6) * (1 - 0.6 * rise(T, 139, 142)) : 0, f = stoneAt(T), pts = [];
    if (glowU > 0) { const y = lerp(f.at[1] + 70, -640, 0); pts.push({ at: [0, y, 14], col: '#ffca7a', power: 1.9 * glowU, reach: 74 }); } if (T > 131 && T < 160) { const u = rise(T, 131.4, 136.6), k = rise(T, 131.2, 132.6); pts.push({ at: [RP.x + 20, lerp(-960, -610, u), 130], col: '#ffc473', power: 1.5 * k * (1 - 0.35 * rise(T, 138, 141)), reach: 120 }); }
    return under({ amb: 0.5 + 0.12 * s, sun: { dir: [-0.12, 1, 0.06], col: tint('#8f86c8', '#ffe2b6', max(s, c0)), power: 0.35 + 1.1 * max(s, c0 * 0.8) }, sky: tint('#7a68a0', '#b9c6e8', s), points: pts, haze: [tint('#2a1c34', '#8a7c92', s * 0.8), 420, 1750, 0.84] }); };
  function shaft(c, P, T, X, Y, r, a) { // the daylight that comes down through the hole
    const q = list(30, i => { const t = i / 30 * tau, k = r * (0.9 + 0.2 * noise(i + 3)); return [k * cos(t), 24, k * sin(t)]; }); flat(c, P, q.map(p => [p[0] * 1.07, 22, p[2] * 1.07]), '#5c4038'); flat(c, P, q, w => { const g = fade(c, 0, min(...w.map(p => p[1])), 0, max(...w.map(p => p[1])), '#fff1d4', '#ffd9a8', '#f3b08a'); return g; });
    if (a > 0.01) lay(c, () => { for (const k of [1.5, 1, 0.6]) { const T1 = P.proj([0, 20, 0]), B1 = P.proj([0, -DOWN, 0]); const v0 = P.view([0, 20, 0]), v1 = P.view([0, -DOWN, 0]); const a1 = a * unit((min(v0[2], v1[2]) - 40) / 260); if (a1 <= 0) continue; const w0 = P.f * r * k / v0[2], w1 = P.f * r * 1.25 * k / v1[2], g = c.createLinearGradient(0, T1[1], 0, B1[1]); g.addColorStop(0, rgba('#ffe7bd', 0.3 * a1)); g.addColorStop(0.7, rgba('#ffcf96', 0.12 * a1)); g.addColorStop(1, rgba('#ffcf96', 0.03 * a1)); poly(c, [[T1[0] - w0, T1[1]], [T1[0] + w0, T1[1]], [B1[0] + w1, B1[1]], [B1[0] - w1, B1[1]]], g); }
      for (let i = 0; i < some(70, 0.6); i++) { const p = P.proj([(noise(i) - 0.5) * 1.6 * r, -DOWN * frac(noise(i + 9) + T * 0.02), (noise(i + 20) - 0.5) * 1.6 * r]); if (p) { const s = min(7, 1500 / p[2]); c.fillStyle = rgba('#fff0cc', 0.6 * a); c.fillRect(p[0], p[1], s, s); } } });
  }
  const camFall = route([[22.4, [6, -40, 86, 0, -420, 6]], [24.6, [24, -120, 120, 0, -520, 0]]]), camDrop = route([[24.6, [-120, -380, 330, 0, -330, 0]], [26.6, [-60, -470, 300, 0, -460, 0]], [28.6, [10, -500, 236, 0, -490, 0]]]);
  const camOpen = route([[125.6, [44, -520, 220, 0, -505, 0]], [129, [96, -560, 262, 0, -500, 0]], [131.6, [130, -610, 250, -20, -520, 40]]]), camRob = route([[131.6, [150, -950, -10, -70, -900, 250]], [134.4, [140, -940, -40, -80, -760, 250]], [137.2, [110, -700, -10, -84, -650, 250]]]);
  const camHands = T => { const J = rig8().solve(RP, robPose(T)), h = J.handL.at, u = rise(T, 137.2, 141.6); return [h[0] + lerp(64, 46, u), h[1] + lerp(26, 20, u), h[2] - lerp(96, 66, u), h[0] + 2, h[1] - 8, h[2]]; }, camOver = route([[141.6, [-20, -560, 420, 0, -590, 0]], [144.3, [30, -575, 400, 0, -570, 0]]]), camHit = route([[144.3, [290, -606, 120, 0, -596, 96]], [145.5, [226, -592, 92, 0, -588, 88]], [147.4, [120, -588, 90, 0, -584, 88]], [150.6, [84, -586, 88, 0, -584, 86]], [151.4, [84, -586, 88, 0, -584, 86]]]);
  const camBreak = route([[151.4, [250, -600, 190, 0, -570, 70]], [154.4, [330, -700, 250, -20, -480, 60]], [157.4, [300, -860, 250, -40, -380, 110]], [160, [250, -900, 190, -50, -300, 130]]]);
  // The crack starts where the two palms do not touch, and runs.
  const CRACKS = list(11, i => { const a = i / 11 * tau + 0.3 * noise(i), L = [[0, 33]]; let r = 0, t = a; for (let j = 0; j < 9; j++) { r = 4.4 + 3 * noise(i * 9 + j); t = a + (noise(i * 5 + j) - 0.5) * 1.5; const p = L[L.length - 1]; L.push([clamp(p[0] + r * cos(t), -33, 33), p[1] + r * sin(t)]); } return L; });
  function underScene(c, T, X, Y) {
    const q = T < 24.6 ? camFall(T) : T < 40 ? camDrop(T) : T < 131.6 ? camOpen(T) : T < 137.2 ? camRob(T) : T < 141.6 ? camHands(T) : T < 144.3 ? camOver(T) : T < 151.4 ? camHit(T) : camBreak(T), still = T > 145.5 && T < 151.5, sh = 2.2 * (thud(T, 145.5, 0.6) * 0.4 + (T > 152 && T < 160 ? 0.5 * sin(T * 37) * bump(T, 152, 160) : 0)), cy = T < 28.7 ? 0 : 0, P = aim([q[0], q[1] + sh + cy, q[2]], [q[3], q[4] + sh, q[5]], 0, { near: 4 });
    const s = SUNU(T), fall = T > 100 ? T - 153 : -1, L = hallL(T), B = beams(L, P.pos), out = [], tt = T > 28 && T < 40 ? 28 + (T - 28) * 0.15 : still ? 145.5 + (T - 145.5) * 0.06 : T;
    hall(c, P, T, X, Y, out, B, { fall, sun: max(s, T < 40 ? 0 : 0) }); if (P.pitch > -0.5) shaft(c, P, T, X, Y, openR(T), T < 40 ? 0.35 : 0.35 * (T < 152.4 ? 0.3 : 0.3 + s));
    // Stone hand, whole or falling apart.
    const H = stoneParts(min(T, 151.5)), tb = T - 153.4; H.forEach((p, i) => { let w = p; if (tb > 0) { const t = max(0, tb - (p.arm ? 1.6 : 0.16 * (i % 5))), f = [(noise(i) - 0.5) * 30 * t, -95 * t * t, -24 * t]; if (p.arm && t > 0) w = { ...p, at: add(p.at, [0, -60 * t * t, 0]), R: mul(turn(-0.16 * t * t, 0, 0.05 * t), p.R) }; else w = { ...p, at: add(p.at, f), R: mul(turn(-t * (0.5 + noise(i)), t * (noise(i + 2) - 0.5), t * (noise(i + 4) - 0.5)), p.R) }; if (w.at[1] < -DOWN - 120) return; } showParts(out, c, P, [w], B); });
    const C = carAt(T); carFaces(out, c, P, C.at, C.R, 1, B, { roll: T < 24 ? -T * 9 : 0 });
    let J; if (T > 130) { const hu = rise(T, 138.4, 140.2), hot = 1 - rise(T, 139.6, 142.6); J = robotFaces(out, c, P, B, T, RP, robPose(still ? 145.5 + (T - 145.5) * 0.1 : T), { hands: hu, hot }); }
    torches(c, P, tt, T < 40 ? rise(T, 21.6, 23.4) : 1 - 0.7 * s, fall > 0 ? fall - 1 : -1); paint(out);
    if (T > 125.6 && T < 142) light1(c, P, T, J);
    if (T > 145.4 && T < 153.6) gap(c, P, T); if (T > 150.9 && T < 156) cracks(c, P, T);
    if (T < 30) for (let i = 0; i < some(50, 0.6); i++) { const y = C.at[1] + 40 + 260 * noise(i) - 40 * (T - 22), p = P.proj([(noise(i + 4) - 0.5) * 240, y + 120 * frac(noise(i + 5) + T * 0.1), (noise(i + 8) - 0.5) * 240]); if (p && p[2] > 30) { const z = P.f / p[2] * (1.2 + 4 * noise(i + 2)); c.fillStyle = ['#4d4a58', '#5c4a4a', '#8b7f8c'][i % 3]; c.save(); c.translate(p[0], p[1]); c.rotate(T * 2 * (noise(i) - 0.5) * 3); c.fillRect(-z / 2, -z / 3, z, z * 0.66); c.restore(); } }
    if (fall > 0) for (let i = 0; i < some(80, 0.65); i++) { const t = frac(noise(i) + fall * 0.16), a = noise(i + 3) * tau, r = 90 + 420 * noise(i + 6), p = P.proj([r * cos(a), -DOWN + 20 + 190 * t, r * sin(a)]); if (p && p[2] > 90) billow(c, dustPic[i % 3](), p[0], p[1], min(520, P.f / p[2] * (70 + 110 * t)), 0.5 * min(1, fall * 0.6) * sin(PI * t) * unit((p[2] - 90) / 120), i); }
    if (fall > 0) for (let i = 0; i < some(46, 0.65); i++) { const t = fall * 0.9 - 3.4 * noise(i); if (t < 0 || t > 3) continue; const a = noise(i + 2) * tau, r = openR(T) * (0.8 + 0.9 * noise(i + 4)), y = 10 - 130 * t * t, p = [r * cos(a), y, r * sin(a)], w = 16 + 40 * noise(i + 7), R = turn(t * 2 * noise(i), t, t * noise(i + 1)); const V = [[-w, 0, -w * 0.7], [w, 0, -w * 0.6], [w * 0.8, 0, w * 0.8], [-w * 0.7, 0, w * 0.6]].map(v => add(p, app(R, v))); flat(c, P, V, i % 2 ? '#4a3a46' : '#6a5560', rgba('#ffdcae', 0.35), 1.5); }
  }
  // The light that opens the fist, climbs and becomes two hands.
  function light1(c, P, T, J) {
    const h = stoneAt(T), C = add(h.at, app(h.R, [0, 56, -22]), h.s), u = rise(T, 125.8, 130.6); lay(c, () => {
      if (T < 133) { spot(c, P, C, 90 + 90 * u, WARM, 0.6 * u * (1 - rise(T, 131.4, 133))); spot(c, P, C, 42 + 30 * u, '#ffe3a8', 0.8 * u * (1 - rise(T, 131.4, 133))); // rays through the gaps, each between two fingers
        const o = P.proj(C); if (o) for (let i = 0; i < 9; i++) { const a = -PI / 2 + (i - 4) * 0.36 + 0.05 * sin(T * 0.7 + i), l = (160 + 420 * noise(i + 3)) * u, w = 0.035 + 0.05 * noise(i + 8); const g = c.createRadialGradient(o[0], o[1], 10, o[0], o[1], max(20, l)); g.addColorStop(0, rgba('#ffe1a0', 0.5 * u * (1 - rise(T, 131, 133)))); g.addColorStop(1, '#ffb04a00'); c.fillStyle = g; c.beginPath(); c.moveTo(o[0], o[1]); c.arc(o[0], o[1], l, a - w, a + w); c.closePath(); c.fill(); } }
      if (T > 130.6) { const k = rise(T, 130.6, 138.4), e = 1 - rise(T, 139.4, 141.4); for (const s of sides) { const wr = J[s > 0 ? 'handL' : 'handR'].at, way = v => { const a = v * 7 + (s > 0 ? 0 : PI), r = 74 * sin(PI * min(1, v * 1.06)) + 6, y = lerp(lerp(C[1], -960, rise(v, 0, 0.34)), wr[1], rise(v, 0.3, 1)); return v > 0.985 ? wr : mid([lerp(C[0], RP.x, rise(v, 0.1, 0.5)) + r * cos(a), y, lerp(C[2], RP.z - 30, rise(v, 0.06, 0.5)) + r * sin(a) * 0.7], wr, rise(v, 0.84, 1)); };
          for (let i = 0; i < some(70, 0.6); i++) { const v = k - i / some(70, 0.6) * 0.34; if (v < 0 || v > 1) continue; const p = way(v), z = 1 - i / some(70, 0.6), q = P.proj(add(p, [3 * sin(i * 3 + T * 3), 3 * cos(i * 2 + T * 2), 0])); if (!q) continue; const m = P.f / q[2]; glow(c, q[0], q[1], min(300, m * (5 + 8 * z)), i % 3 ? WARM : '#ffe7b0', 0.55 * z * e); } spot(c, P, way(k), 34, '#fff0c8', e);
          // Fingers of light first, steel after.
          const f = rise(T, 137.8, 139.2) * e; if (f > 0) { const H = J[s > 0 ? 'handL' : 'handR']; for (const [x, l, a] of [[-10, 26, -0.1], [-4, 33, -0.03], [3, 33, 0.03], [10, 29, 0.1], [15, 18, 0.5]]) { const p = add(H.at, app(H.R, [x * 0.5, -8, 0])), t = add(H.at, app(H.R, [x + sin(a) * l, -12 - l * f, -3])), A = P.proj(p), D = P.proj(t); if (A && D) { line(c, [A, D], rgba(WARM, 0.35 * f), P.f / D[2] * 6); line(c, [A, D], rgba('#fff3d0', 0.9 * f), P.f / D[2] * 1.8); } } spot(c, P, H.at, 40, GOLD, 0.6 * f); } } }
    });
  }
  // One hair of air between steel and stone: a ring of still dust, and the smallest light.
  function gap(c, P, T) { const p = palmL(145.5), u = rise(T, 145.4, 146) * (1 - rise(T, 151.6, 152.4)); lay(c, () => { spot(c, P, add(p, [0, 0, -1]), 9, '#ffe6b4', 0.4 * u); for (let i = 0; i < some(60, 0.7); i++) { const a = noise(i) * tau, t = T - 145.5, r = 14 + 46 * noise(i + 3) * (1 - exp(-t * 2.4)), q = P.proj([p[0] + r * cos(a), p[1] + r * sin(a) - 0.5 * t * noise(i), p[2] + 9 * (noise(i + 8) - 0.5)]); if (q) { const s = min(8, P.f / q[2] * 0.5 * (0.5 + noise(i))); c.fillStyle = rgba('#ffe9c4', 0.7 * u); c.fillRect(q[0], q[1], s, s); } } }); }
  function cracks(c, P, T) { const h = stoneAt(151.4), u = go(T, 151, 153.3), fadeU = 1 - rise(T, 153.4, 154), pt = ([x, y]) => P.proj(add(h.at, app(h.R, [x, y, -13.9 + (y > 60 ? 3 : 0)]), h.s)); if (fadeU <= 0) return; for (const L of CRACKS) { const n = u * (L.length - 1), q = []; for (let i = 0; i < L.length && i <= n + 1; i++) { const p = pt(i <= n ? L[i] : [lerp(L[i - 1][0], L[i][0], n - i + 1), lerp(L[i - 1][1], L[i][1], n - i + 1)]); if (p) q.push(p); } if (q.length < 2) continue; const w = P.f / 200; line(c, q, rgba('#1c1626', 0.95 * fadeU), 1.3 * w); lay(c, () => line(c, q, rgba('#ffc87a', 0.75 * fadeU), 0.4 * w)); } }

  // ---- Close on the visor. A head of its own size in front of wherever we are. ----
  let near1 = [];
  const armsM = lazy(() => join(...sides.flatMap(s => { const su = mats.cloth(cream), pl = mats.cloth(plum), gl = mats.matte('#4a2536', { wrap: 0.3 }); return [tube0([[s * 15, -7, 1], [s * 21.5, -16, -3], [s * 22.5, -26, -10], [s * 17, -27.5, -18], [s * 11.5, -23.5, -24]], u => 6.2 - 2.4 * u, less(12, 8), su), tube0([[s * 18.9, -11.4, -0.6], [s * 20.2, -13.4, -1.4]], 6.35, less(12, 8), pl), tube0([[s * 13.6, -25, -21.6], [s * 11.6, -23.6, -23.9]], 4.3, less(10, 7), gl), move(ball(1, gl, 12, 7), { at: [s * 9.9, -21.4, -26], scale: [4.2, 4.8, 3.7] }), ...[0, 1, 2, 3].map(i => move(ball(1, gl, 8, 5), { at: [s * 8.9, -18 - i * 2.2, -28.6], scale: [2.6, 1.25, 1.9] }))]; })));
  const cockpitM = lazy(() => { const body = mats.paint(cream), pl = mats.paint(plum), dk = mats.matte('#2a2430'), rimP = k => list(less(36, 22), i => { const t = i / less(36, 22) * tau; return [31 * k * cos(t), -25 + 3 * Math.max(0, sin(t)), -12 + 33 * k * sin(t)]; });
    const deck = surface((u, v) => { const t = -u * PI, x = 31 * cos(t), z = -12 + 33 * sin(t); return [x * (1 + 0.5 * v), -24.6 - 13 * v * v - 1.5 * v, z - 46 * v]; }, less(18, 12), less(5, 4), (u, v) => abs(u - 0.5) < 0.09 ? pl : body), sideW = sides.map(s => surface((u, v) => [s * (31 + 15 * sin(v * 1.5)), -25 - 20 * v * v, lerp(-16, 40, s > 0 ? u : 1 - u)], 5, 3, body));
    const well = lathe0([[0.01, -44], [25, -43], [30, -26]], less(18, 12), mats.matte('#1a151e', { two: true })), wheel = move(join(tube0(list(less(28, 18), i => { const t = i / less(28, 18) * tau; return [10.4 * cos(t), 10.4 * sin(t), 0]; }), 1.15, 6, dk, { closed: true }), ...[0, PI, -PI / 2].map(a => tube0([[1.5 * cos(a), 1.5 * sin(a), 0.3], [9.9 * cos(a), 9.9 * sin(a), 0.2]], 0.85, 5, mats.matte('#4b4454'))), move(ball(2.6, pl, 10, 6), {})), { at: [0, -21.5, -25.5], turn: [-0.42, 0, 0] });
    const head1 = move(loft([{ y: -26, rx: 13, rz: 8, e: 3 }, { y: -4, rx: 11, rz: 7, e: 2.8 }, { y: 12, rx: 8.4, rz: 5.4, e: 2.6 }, { y: 19, rx: 4, rz: 3, e: 2.2 }]).mesh(less(14, 9), 5, pl), { at: [0, 0, 23] }), glassR = tube0(list(15, i => { const t = -0.35 - (PI - 0.7) * i / 14; return [30 * cos(t), -19.5 + 4.5 * sin(PI * i / 14), -12 + 32 * sin(t)]; }), 0.8, 5, mats.metal(peach));
    return [move(well, { at: [0, 0, -6] }), head1, ...sideW, deck, tube0(rimP(1), 2.6, 7, dk, { closed: true }), glassR, wheel]; });
  const bokeh = (c, T, X, Y, a) => lay(c, () => { for (let i = 0; i < some(44, 0.7); i++) { const x = (noise(i) - 0.5) * 2.3 * X, y = (noise(i + 30) - 0.35) * 1.5 * Y; glow(c, x, y, 26 + 50 * noise(i + 7), i % 3 ? '#ff9a3c' : '#ffc873', a * (0.25 + 0.4 * noise(i + 3)) * (0.85 + 0.15 * sin(T * 0.7 + i))); } });
  function visor(c, T, X, Y) {
    const race = T < 20, back = T > 100, k = race ? 0 : back ? 1 - go(T, 122, 125.6) : go(T, 28.6, 34), e = k * k * (3 - 2 * k), d = race ? lerp(38, 33, go(T, 13, 15.2)) : lerp(46, 20, e), yw = race ? -0.5 + 0.1 * go(T, 13, 15.2) : lerp(-0.34, 0, rise(k, 0, 0.7)), P = aim([d * sin(yw), 15.5 + (race ? 1.5 : 7 * (1 - e)), -d * cos(yw)], [0, lerp(race ? 4 : 2, 14, race ? 0 : e), 0], 0, { near: 1.5 });
    let L; if (race) { const P2 = aim([14, 11, (T - GRAB) * SPEED + 40], [-30, 12, (T - GRAB) * SPEED - 60]), o2 = []; track(c, P2, T, X, Y, o2, beams(dawnL(), P2.pos)); paint(o2); L = lamps({ sun: { dir: [0.5, 0.4, -0.8], col: '#ffcf98', power: 0.95 }, amb: 0.5, sky: '#9db4dc', ground: '#6a5a5c', rim: '#ffdcae' }); }
    else { const TT = back ? 126 : 28.6 + (T - 28.6) * 0.15, P2 = aim([10, -495, 60], [0, -500 + 30, -300]), o2 = [], L2 = hallL(back ? 125 : 28.6); hall(c, P2, TT, X, Y, o2, beams(L2, P2.pos)); torches(c, P2, TT, 1); paint(o2); bokeh(c, TT, X, Y, 0.7); const w = back ? rise(T, 123.6, 125.6) : 0; L = lamps({ sun: { dir: [-0.5, 0.5, -0.8], col: '#ffcfa4', power: 0.6 }, amb: 0.46, sky: '#9a8cc0', ground: '#a87858', rim: '#ffc890', points: [{ at: [10, -14, -26], col: '#ffc878', power: 1.5 * w, reach: 26 }] }); }
    const B = beams(L, P.pos), bob = race ? 0.35 * sin(T * 39) + 0.3 * sin(T * 23) : 0.14 * sin(T * 1.2), shut = race ? 0 : back ? 1 - rise(T, 123.4, 124.6) : rise(T, 30.2, 31.6), fog = race ? 0 : back ? 1 - rise(T, 122, 124.2) : 0.3 * bump(T, 31.5, 33) + rise(T, 32.4, 33.9);
    if (!race) { const I = []; showParts(I, c, P, handParts([10, -262, 104], turn(0.06, 0, 0.05), 4.3, [0.1, 0.16, 0.2, 0.19, 0.22], { spread: 2.5, arm: false }), B, {}); paint(I); }
    { const I = []; for (const M of cockpitM()) for (const f of faces(c, P, M, { at: [0, bob * 0.4, 0] }, B)) I.push(f); for (const M of [shoulders(), armsM()]) for (const f of faces(c, P, M, { at: [0, bob, 0], scale: 0.95 }, B)) I.push(f); I.sort((a, b) => b.d - a.d); const mid1 = hypot(...P.pos.map((v, i) => v - [0, 14, 0][i])); paint(I.filter(f => f.d > mid1 - 6)); near1 = I.filter(f => f.d <= mid1 - 6); }
    headShot(c, P, [0, bob, 0], turn(race ? 0.03 * sin(T * 11) : 0.05 * (1 - e), 0, 0), 1, B, { shut, fog: unit(fog), mirror1: (g, x, y, w, h) => { if (race) { lay(g, () => { for (let i = 0; i < 9; i++) { const u = frac(noise(i) + T * 1.7); g.fillStyle = rgba(i % 3 ? '#ffd9a6' : '#ffffff', 0.34 * sin(PI * u)); g.beginPath(); g.ellipse(x + w * (1 - u), y + h * (0.2 + 0.5 * noise(i + 5)), w * 0.1, h * 0.02, 0.1, 0, tau); g.fill(); } }); } else lay(g, () => { for (let i = 0; i < 26; i++) glow(g, x + w * noise(i + 3), y + h * (0.1 + 0.5 * noise(i + 14)), w * (0.012 + 0.018 * noise(i)), '#ffb35a', 0.55 * (0.8 + 0.2 * sin(T * 0.8 + i))); }); } });
    paint(near1);
    const full = race ? 0 : back ? 1 - rise(T, 122, 123) : rise(T, 33.1, 33.95); if (full > 0) { c.fillStyle = rgba('#a9c6d0', full); c.fillRect(-X - 90, -Y - 90, 2 * X + 180, 2 * Y + 180); }
  }

  // ---- On the track: the last lap and the hand; then the morning after. ----
  const PRINTZ = 138, PSC = 1.4;
  function printMark(c, P, u) { if (u <= 0) return; const col = rgba('#121018', 0.86 * u), edge = rgba('#d8c6bd', 0.7 * u), p = L => flat(c, P, L.map(([x, y]) => [-x * PSC, 0.7, PRINTZ + y * PSC]), col, edge, 2); p([[-13, -14], [13, -14], [15, 4], [13, 9], [-13, 9], [-15, 4]]); [[-10.5, 25], [-3.6, 30], [3.6, 30], [10.5, 24]].forEach(([x, l]) => { p([[x - 2.9, 11], [x + 2.9, 11], [x + 2.9, l - 9 + 11], [x - 2.9, l - 9 + 11]]); p([[x - 2.9, l + 4], [x + 2.9, l + 4], [x + 2.5, l + 12], [x - 2.5, l + 12]]); }); p([[17, -6], [23, 0], [26, 9], [21, 11], [16, 3]]); for (let i = 0; i < 12; i++) { const a = i / 12 * tau + noise(i), r0 = 27 * PSC, r1 = r0 + 16 + 22 * noise(i + 4); const A = P.proj([r0 * cos(a) * 0.75, 0.7, PRINTZ + 6 + r0 * sin(a)]), B = P.proj([r1 * cos(a + 0.1) * 0.8, 0.7, PRINTZ + 6 + r1 * sin(a + 0.1)]); if (A && B) line(c, [A, B], rgba('#1d1a23', 0.6 * u), max(1, 500 / B[2])); } }
  const RT = { x: 0, y: -404, z: -44, yaw: PI }; // the robot stands below; only an arm comes up
  const liftPose = T => { const u = rise(T, 160, 161), v = rise(T, 160.9, 162.8), over = rise(T, 164.3, 165), press = rise(T, 164.9, 165.3), off = rise(T, 165.8, 167.2); return { armR: [lerp(lerp(2.95, 2.75, u), 1.76, v) + 0.9 * off + 0.1 * bump(T, 164.2, 165.3), 0, 0], foreR: [lerp(0.15, -0.3, v) + 0.3 * off, 0, 0], handR: [lerp(-0.9, 0.12, v) + 0.1 * press, 0, 0], lift: -40 * (1 - u) - 190 * off * off, roll: over }; };
  function liftPlace(T) { return { ...RT, x: -72, y: RT.y + 30 * 0 }; }
  const liftPalm = T => { const r = rig8(), p = liftPose(T), J = r.solve(liftPlace(T), p), v = rise(T, 160.9, 162.8), q = r.point(J, 'handR', [-88, 212, 0]); return { at: add(q, [0, 7.5, 0]), R: turn(0.5 * (1 - v), 0, 0) }; };
  const camRace = route([[8.2, [-25, 4.4, 56, -3, 21, 0]], [10.4, [-15, 3.6, 36, -2, 16, 0]], [13.1, [13, 5.6, 33, 0, 14, -4]]]), camGrab = route([[15.2, [0, 25, -84, 0, 22, 120]], [17.75, [0, 22, -62, 0, 30, 120]]]);
  const camBurst = route([[17.75, [-120, 10, 120, 0, 40, 0]], [18.6, [-104, 9, 128, 0, 56, 0]], [20.3, [-84, 26, 140, 0, 46, 0]], [22.4, [-40, 104, 118, 0, -50, 0]]]), camBack = route([[160, [-78, 12, 156, 0, 92, 0]], [161.4, [-76, 16, 176, 0, 84, 34]], [163, [-66, 17, 196, 2, 30, 112]], [165, [-56, 17, 236, 2, 24, 150]], [168, [-36, 11, 316, 0, 24, 250]]]), camLast = route([[168, [16, 20, 318, 0, 24, 262]], [170.6, [14, 44, 324, 0, 20, 244]], [176, [8, 92, 322, 0, 4, 214]]]);
  const yogi = lazy(() => figure('person', { drop: ['face', 'badge', 'cap'], look: { jacket: cream, trousers: cream, lapel: cream, shirt: plum, tie: plum, shoe: '#2a2430', skin: cream, hair: '#2a2430', buckle: plum }, add: { head: join(helmetM(), lazyVisor()) } }));
  const sitP = { chest: [0.02, 0, 0], legL: [1.42, 0, 0.86], shinL: [-2.25, 0, -0.5], legR: [1.42, 0, -0.86], shinR: [-2.25, 0, 0.5], armL: [0.5, 0, 0.42], foreL: [0.55, 0, -0.1], armR: [0.5, 0, -0.42], foreR: [0.55, 0, 0.1] };
  // What is under the road shows only through the hole; what is above it goes with the rest.
  function throughHole(c, P, out, parts, B, more, X, Y, look) { const low = [], hole = list(26, i => { const a = i / 26 * tau, r = HOLER * (0.93 + 0.12 * noise(i + 2)); return P.proj([r * cos(a), 0.6, r * sin(a)]); }).filter(Boolean); for (const p of parts) { const yOf = v => p.at[1] + (p.R[3] * v[0] + p.R[4] * v[1] + p.R[5] * v[2]) * p.scale, up = [], dn = []; for (const f of p.M.F) { let y = 0; for (const i of f.v) y += yOf(p.M.V[i]); (y / f.v.length > -3 ? up : dn).push(f); } if (up.length) for (const f of faces(c, P, { V: p.M.V, F: up }, p, B, { look })) out.push(f); if (dn.length) for (const f of faces(c, P, { V: p.M.V, F: dn }, p, B, { look })) low.push(f); } more?.(low); if (hole.length > 20) { c.save(); c.beginPath(); hole.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.clip(); paint(low); const g1 = c.createLinearGradient(0, min(...hole.map(q => q[1])), 0, max(...hole.map(q => q[1]))); g1.addColorStop(0, '#0c081000'); g1.addColorStop(1, '#0c0810aa'); c.fillStyle = g1; c.fillRect(-X, -Y, 2 * X, 2 * Y); c.restore(); } }
  function above(c, T, X, Y) {
    const late = T > 100 ? rise(T, 158, 170) * 0.8 : 0, C = carAt(T); let q = T < 13.1 ? camRace(T) : T < 17.75 ? camGrab(T) : T < 40 ? camBurst(T) : T < 168 ? camBack(T) : camLast(T); if (T < 17.75) q = T < 13.1 ? [q[0], q[1], q[2] + C.at[2], q[3], q[4], q[5] + C.at[2]] : [q[0], q[1], q[2] + C.at[2], q[3], q[4], q[5] + C.at[2]];
    const sh = T < 17.8 ? 0.35 * sin(T * 47) : 5 * thud(T, 17.8, 1.1) + 4 * thud(T, 165.3, 0.6), P = aim([q[0], q[1] + sh, q[2]], [q[3], q[4] + sh, q[5]], T < 13 ? 0.03 * sin(T) : 0, { near: 1.5 }), B = beams(dawnL(T > 100 ? { amb: 0.52 } : {}), P.pos), out = [];
    c.save(); track(c, P, T, X, Y, out, B, { broken: T > BURST, late }); if (T > 100) printMark(c, P, rise(T, 165.2, 165.4));
    if (T < 40) slabsOut(out, c, P, T, B); else for (const s of SLAB2) { if (s.r < 58) continue; const a = s.m, k = 1.5 + 0.9 * noise(s.n), R = turn(0.3 * noise(s.n), noise(s.n) * 5, 0.3 * (noise(s.n + 2) - 0.5)), V = s.P.map(p => add([a[0] * k, 2 + 3 * noise(s.n + 5), a[1] * (k + 0.1) * (a[1] > 0 ? 0.9 : 1)], app(R, [(p[0] - a[0]) * 0.8, 0, (p[1] - a[1]) * 0.8]))); if (abs(V[0][0]) < 44 && V[0][2] > 60) continue; out.push({ d: away(P, V[0]), draw: () => { flat(c, P, V.map(v => [v[0], -1, v[2]]), rgba('#1a171f', 0.5)); flat(c, P, V, '#5d5966', rgba('#c9b7b0', 0.5), 1.5); } }); }
    if (T > 17.6 && T < 40) { throughHole(c, P, out, stoneParts(T), B, low => { if (C.at[1] < 0) carFaces(low, c, P, C.at, C.R, 1, B); }, X, Y); } { const q1 = P.proj([C.at[0], 0.4, C.at[2]]); if (q1 && C.at[1] < 20) { const m = P.f / q1[2]; c.save(); c.globalAlpha = 0.5 * unit(1 - C.at[1] / 20); c.fillStyle = '#15131a'; flat(c, P, list(16, i => [C.at[0] + 16 * cos(i / 16 * tau), 0.3, C.at[2] + 27 * sin(i / 16 * tau)]), '#15131a'); c.restore(); } }
    if (T > 40 || C.at[1] >= 0) carFaces(out, c, P, C.at, C.R, 1, B, { roll: T < 24 ? C.at[2] / 4.8 + (T > 18 ? T * 9 : 0) : C.at[2] / 4.8, driver: T < 168 });
    if (T > 160 && T < 167.3) { const p = liftPose(T), r8 = rig8(), pl = liftPlace(T), J = r8.solve(pl, p); if (p.roll > 0) for (const b of ['foreR', 'handR']) { const ax = norm(sub(J.handR.at, J.foreR.at)); J[b] = { ...J[b], R: mul(about(ax, PI * p.roll), J[b].R) }; } const look = robotLook(); throughHole(c, P, out, ['armR', 'foreR', 'handR', 'chest'].map(b => ({ M: r8.bones[b], at: J[b].at, R: J[b].R, scale: 1 })), B, null, X, Y, look); }
    if (T > BURST && T < 24) for (let i = 0; i < some(54, 0.65); i++) { const t = (T - BURST) * (0.6 + 0.6 * noise(i)), a = noise(i + 3) * tau, r = HOLER * 0.8 + 130 * (1 - exp(-t * 1.5)) * (0.3 + noise(i + 5)), p = [r * cos(a), 6 + 34 * t * noise(i + 9), r * sin(a)], z = P.proj(p); if (z && z[2] > 50) out.push({ d: away(P, p), draw: () => billow(c, dustPic[i % 3](), z[0], z[1], min(420, P.f / z[2] * (16 + 26 * min(2, t))), 0.5 * min(1, t * 5) * (1 - rise(t, 0.9, 3.2)) * unit((z[2] - 50) / 60), i) }); }
    const hover = T > 168; paint(out); if (hover) { const p = [C.at[0], C.at[1] + 15.6 + 0.8 * sin((T - 168) * 1.5), C.at[2] + 10]; lay(c, () => spot(c, P, [p[0], p[1] + 6, p[2]], 34, GOLD, 0.3)); const sq = P.proj([p[0], 7.4, p[2]]); if (sq) { c.save(); c.globalAlpha = 0.45; c.fillStyle = '#4a2a3a'; c.beginPath(); c.ellipse(sq[0], sq[1], P.f / sq[2] * 6.5, P.f / sq[2] * 2, 0, 0, tau); c.fill(); c.restore(); } yogi().draw(c, P, { x: p[0], y: p[1] - 9.6, z: p[2], yaw: PI, scale: 0.13 }, { ...sitP }, T, { L: dawnL(), lean: seen }); }
    // Dust: behind the car, out of the hole, under the palm.
    const puffAt = (p, r, a, i, pic = dustPic) => { if (a <= 0.01) return; const z = P.proj(p); if (z && z[2] > 24) billow(c, pic[i % 3](), z[0], z[1], min(620, P.f / z[2] * r), a * unit((z[2] - 24) / 50), i); }; if (T < GRAB) for (let i = 0; i < some(22); i++) { const t = frac(noise(i) + T * 2.2); puffAt([sides[i % 2] * 9 + 10 * (noise(i) - 0.5) * t, 2 + 7 * t, C.at[2] - 24 - 80 * t], 4 + 12 * t, 0.34 * (1 - t), i); }
    if (T > 160 && T < 172) for (let i = 0; i < some(30); i++) { const t = frac(noise(i) + T * 0.1), a = noise(i + 3) * tau; puffAt([HOLER * 0.8 * cos(a), 4 + 70 * t, HOLER * 0.8 * sin(a)], 26 + 30 * t, 0.26 * sin(PI * t), i); } if (T > 165.3 && T < 168) for (let i = 0; i < some(36); i++) { const t = (T - 165.32) * (0.7 + 0.5 * noise(i)), a = noise(i + 3) * tau, r = 24 + 60 * (1 - exp(-t * 2.4)); puffAt([r * cos(a), 3 + 16 * t * noise(i + 1), PRINTZ + 8 + r * sin(a)], 9 + 13 * t, 0.6 * (1 - rise(t, 0.5, 2.3)), i); }
    if (T < 13.1) lay(c, () => { for (let i = 0; i < 26; i++) { const u = frac(noise(i) + T * (1.6 + noise(i + 5))), y = (noise(i + 9) * 1.2 - 0.3) * Y, x = (T < 11 ? 1 : 1) * lerp(-X, X, noise(i + 2)) * 1.2, k = u * u; line(c, [[x * (0.5 + k), y * (0.5 + k)], [x * (0.56 + 1.16 * k), y * (0.56 + 1.16 * k)]], rgba('#ffe9cf', 0.24 * u), 2.5); } }); c.restore();
  }
  const about = (a, t) => { const k = cos(t), s = sin(t), q = 1 - k, [x, y, z] = a; return [k + x * x * q, x * y * q - z * s, x * z * q + y * s, y * x * q + z * s, k + y * y * q, y * z * q - x * s, z * x * q - y * s, z * y * q + x * s, k + z * z * q]; };

  // ---- Which picture when. ----
  function inside(c, T, X, Y) {
    const q = T < 64 ? camF(T) : T < 83.4 ? camM(T) : T < 94.6 ? camT(T) : T < 98.2 ? camS(T) : T < 104 ? camH2(T) : T < 110 ? camH3(T) : camB(T), sh = hb(T) * 1.2, P = aim([q[0], q[1] + sh, q[2]], T < 110 ? q.slice(3) : [q[3], q[4], max(q[5], q[2] + 50)]); // from above: never past the upright
    if (T < 64) forest(c, P, T, X, Y); else if (T < 83.4) mountain(c, P, T, X, Y); else if (T < 98.2) tower(c, P, T, X, Y); else if (T < 110) plain(c, P, T, X, Y); else whole(c, P, T, X, Y);
    const f = 1 - rise(T, 34.2, 37.4); if (f > 0) { c.fillStyle = rgba('#a9c6d0', f); c.fillRect(-X - 90, -Y - 90, 2 * X + 180, 2 * Y + 180); }
  }
  function frameAt(b, c0, T, X, Y) {
    const c = b; seen = { x0: -X - 4, y0: -Y - 4, x1: X + 4, y1: Y + 4, px: max(0.5, c.canvas.width / (2 * X)) };
    if (T < 8.2) { const u = go(T, 4, 8.2), q = mid([-10, 7, -37], [-6, 2, -27], u * u * (3 - 2 * u)); dash(c, aim(q, [-1, lerp(2.5, -2, u), -6], -0.06 + 0.04 * u, { near: 2 }), T, X, Y); }
    else if (T >= 13 && T < 15.2 || T >= 28.6 && T < ACT2 || T >= ACT3 && T < 125.6) visor(c, T, X, Y); else if (T < 22.4) above(c, T, X, Y); else if (T < ACT2) underScene(c, T, X, Y); else if (T < ACT3) inside(c, T, X, Y); else if (T < 160) underScene(c, T, X, Y); else above(c, T, X, Y);
  }
  const FIRST0 = [keyArt, dashM, rimsM, dialPic, carM, wheelM, screenM, helmetM, faceM, mastM, standM, gantryM], LASTLEN = END - ACT3;
  const WORLD = [handM, houseM, bridgeM, statueM, shoulders, lazyVisor, armsM, cockpitM, mountM, floorM, stepsM, railM, handRiv, SLABS, WIDE, GAPS, GRAIN, PLAIN, wheatPic, ...snowPic, ...dustPic, ...MAP.steps.map(f => () => { f(); return true; }), stoneMap, rig7, rig8, yogi];
  // ---- The page. A frame that throws is skipped, not the act; the canvases keep their scale. ----
  function play(stage, ms, t0, rate, frame, end) {
    let told = false; return stage.shoot(ms, (b, c, t) => { const T = t0 + t * rate; b.save(); c.save(); try { if (T > 150 && T < 150.8) throw new Error('broken on purpose'); frame(b, c, T); } catch (e) { for (const x of [b, c]) { for (let i = 0; i < 64; i++) x.restore(); x.save(); } if (!told) { told = true; root.console?.warn?.('Maskman: skipped a frame', T.toFixed(2), e); } return; } b.restore(); c.restore(); root.SentaiKeyTurnKit.canvas.cover(T > ACT1 + 1.1 && T < END - 1.6); }, end);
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
  function veil(b, c, T, X, Y) { const a = rise(T, ACT1, ACT1 + 1); if (a < 1) thin(b, a, X, Y); const z = 1 - rise(T, END - 1.4, END - 0.1); if (z < 1) for (const g of [b, c]) thin(g, z, X, Y); }
  // Models are made before the shot that needs them, one each frame, so no cut and no frame waits.
  // The pictures come before the film, one each frame; the giant and the cloths are made while the calm street plays.
  const FIRST = FIRST0;
  const READY = [...FIRST, ...fogPic, ...TREES, ...FERNS, ...WORLD];
  let done1 = 0; const make = () => { if (done1 < READY.length) { try { READY[done1](); } catch { /* it is made again where it is used */ } done1++; } };

  const prepare = () => make();
  const frame1 = () => new Promise(ok => { root.requestAnimationFrame?.(() => ok()); setTimeout(ok, 60); });
  async function charge() {
    while (done1 < FIRST.length) { make(); await frame1(); }
    const st = theatre(), { X, Y } = st; let last;
    await play(st, (ACT2 - ACT1) * 1000, ACT1, 1, (b, c, F) => { const T = F; last = [b, c]; if (T > ACT1 + 1.2) prepare(); frameAt(b, c, T, X, Y); veil(b, c, T, X, Y); }).finished;
    if (last) keep(...last);
  }
  function trail({ pieces, duration }) {
    const st = theatre(), { X, Y } = st; for (const p of pieces) p.style.visibility = 'hidden'; let first = true, last;
    const job = play(st, duration, ACT2, (ACT3 - ACT2) * 1000 / duration, (b, c, T) => { last = [b, c]; if (first) { first = false; release(); } prepare(); frameAt(b, c, T, X, Y); }, () => { for (const p of pieces) p.style.visibility = ''; });
    return () => { if (last) try { keep(...last); } catch { /* the stage has already gone */ } job.stop(); };
  }
  async function arrive() {
    const st = theatre(), { X, Y } = st; let first = true;
    await play(st, LASTLEN * 1000, ACT3, 1, (b, c, F) => { const T = F; if (first) { first = false; release(); } prepare(); frameAt(b, c, T, X, Y); veil(b, c, T, X, Y); }).finished;
  }
  const flight = { duration: (ACT3 - ACT2) * 1000, wake: false, trail, land: arrive };
  themes.maskman = {
    models: LITE ? 'light' : 'full',
    bench: { covers: true, moments: [3, 10, 18, 23, 28, 33, 36, 40, 44, 48, 52, 56, 60, 67, 72, 77, 81, 86, 92, 97, 102, 107, 112, 118, 126, 133, 140, 146, 152, 158, 164, 170], ready: () => { while (done1 < READY.length) make(); } },
    get charge() { return reduced() ? undefined : charge; },
    get flight() { return reduced() ? undefined : flight; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
