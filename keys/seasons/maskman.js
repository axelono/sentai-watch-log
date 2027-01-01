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
  const ACT2 = 34, ACT3 = 122, END = 174;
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
      const a = rows[r], d = a - along, half = (d * (seen.x1 - seen.x0) / 2 / P.f * 1.25 + 60) * wide, pts = [], cols = [];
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
      let col = mix3([30, 60, 92], [112, 178, 204], 0.34 + 0.16 * sin(l1 / 70 - T * 1.6) + 0.1 * sin(l1 / 23 + T)); col = mix3(col, [255, 84, 62], unit(g * 1.15) * (1 - k)); col = mix3(col, [92, 88, 108], k * 0.9); if (m) col = mix3(col, [255, 206, 120], m); col = mix3(col, [110, 150, 170], fogU * (1 - 0.6 * max(g, m)));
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
  // One tree: two slices, so it bends rather than tips. cold: how far up the stone has climbed (0 to 1).
  function tree(c, P, t, v, T, cold, still, fogU, a = 1) {
    const k = P.f / v[2] * t.s, h = TALL * k * (1 + 0.012 * hb(T) * (1 - cold)), w = h * TW / TH, x = P.f * v[0] / v[2], y = -P.f * v[1] / v[2], f = clamp(round(fogU * (FOG - 1)), 0, FOG - 1), live = TREES[t.k]()[f], st = TREES[t.k + KIND]()[f], ln = still;
    const at = u => u < 0.42 ? 0.42 * ln * u : 0.42 * ln * 0.42 + (ln * 1.45) * (u - 0.42); // how far the trunk has gone sideways at height u
    const slice = (pic, u0, u1) => { if (u1 - u0 < 0.002) return; for (const [p, q, s] of [[0, 0.42, 0.42 * ln], [0.42, 1, 1.45 * ln]]) { const l = max(p, u0), r = min(q, u1); if (r <= l) continue; c.save(); c.transform(1, 0, -s, 1, x + at(l) * h, y - l * h); c.drawImage(pic, 0, TH * (1 - r), TW, TH * (r - l), -w / 2, -(r - l) * h, w, (r - l) * h + 0.5); c.restore(); } };
    if (a < 1) { c.save(); c.globalAlpha *= a; } if (h < 46) { c.save(); c.transform(1, 0, -ln, 1, x, y); c.drawImage(cold > 0.5 ? st : live, -w / 2, -h, w, h); c.restore(); } else { slice(live, cold, 1); slice(st, 0, cold); if (cold > 0.01 && cold < 0.99 && h > 90) lay(c, () => glow(c, x + at(cold) * h, y - cold * h, w * 0.3, '#cfe0ff', 0.5)); } if (a < 1) c.restore();
  }

  // What grows between the trunks: ferns with small lit tips, and the same as stone.
  const fernPic = (k, stone) => texture(240, 150, c => { const C = stone ? ['#322e40', '#5d586d', '#8f899c', '#bdb7c8'] : ['#0f333e', '#24696f', '#4aa39f', '#b6f2de']; for (let i = 0; i < 10; i++) { const a = -1.35 + 2.7 * ((i * 7) % 10 + 0.5 * noise(i + k * 9)) / 9.5, l = 84 + 50 * noise(i * 3 + k), x0 = 120, y0 = 148, mx = x0 + sin(a) * l * 0.5, my = y0 - (0.55 + 0.45 * cos(a)) * l * 1.05, x1 = x0 + sin(a) * l * 1.1, y1 = my + 30 * abs(sin(a)) - 6, A = (u, p, q, r) => (1 - u) ** 2 * p + 2 * u * (1 - u) * q + u * u * r, top = i > 4; c.strokeStyle = C[0]; c.lineWidth = 2; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(mx, my, x1, y1); c.stroke();
    for (let j = 2; j < 22; j++) { const u = j / 22, x = A(u, x0, mx, x1), y = A(u, y0, my, y1), x2 = A(u + 0.04, x0, mx, x1), y2 = A(u + 0.04, y0, my, y1), w = 17 * sin(PI * min(1, u * 0.86 + 0.12)) + 2, t = atan2(y2 - y, x2 - x); for (const s1 of sides) { c.save(); c.translate(x, y); c.rotate(t + s1 * 1.05); c.fillStyle = j > 18 ? C[3] : s1 < 0 === sin(a) > 0 ? C[top ? 2 : 1] : C[top ? 1 : 0]; c.beginPath(); c.ellipse(w * 0.5, 0, w * 0.52, stone ? 2.1 : 2.5, 0, 0, tau); c.fill(); c.restore(); } } } });
  const FERNS = list(6, i => lazy(() => { const p = fernPic(i % 3, i > 2); return [p, fogged(p, 0.5, i > 2 ? '#7d93a8' : MIST)]; }));
  const wheatPic = lazy(() => texture(150, 130, c => { for (let i = 0; i < 20; i++) { const a = -0.55 + 1.1 * noise(i * 3.3), l = 70 + 50 * noise(i + 5), x0 = 75 + 20 * (noise(i + 9) - 0.5), x1 = x0 + sin(a) * l, y1 = 128 - cos(a) * l, C = ['#8a5a24', '#c98f3c', '#ffd77e'][i % 3]; c.strokeStyle = C; c.lineWidth = 2; c.beginPath(); c.moveTo(x0, 129); c.quadraticCurveTo(x0 + sin(a) * l * 0.3, 128 - l * 0.6, x1, y1); c.stroke(); for (let j = 0; j < 6; j++) { c.fillStyle = j % 2 ? '#ffe7a6' : '#f0b650'; c.beginPath(); c.ellipse(x1 + (j % 2 ? 3 : -3) - sin(a) * j * 4.6, y1 + j * 4.6, 2.2, 4.4, a + (j % 2 ? 0.5 : -0.5), 0, tau); c.fill(); } } }));
  // One fern to a square of ground, for the squares the camera sees.
  function ferns(out, P, X, G = 12.5, reach = 210) { const a = P.pos[0], b = P.pos[2], g = LITE ? G * 1.3 : G, m = ceil(reach / g), i0 = floor(a / g), j0 = floor(b / g); for (let j = -1; j <= m; j++) for (let i = -m; i <= m; i++) { const n = (i0 + i) * 57.3 + (j0 + j) * 131.9, r = noise(n); if (r < 0.1) continue; const x = (i0 + i + noise(n + 1)) * g, z = (j0 + j + noise(n + 2)) * g; if (abs(x - riverX(z)) < 30) continue; const dx = x - a, dz = z - b; if (dx * dx + dz * dz > reach * reach) continue; const v = P.view([x, hill(x, z) - 1, z]); if (v[2] < 9 || abs(P.f * v[0] / v[2]) > X + 160) continue; out.push([v[2], 3, { x, z, r, k: floor(r * 99) % 3, s: 0.6 + 0.9 * noise(n + 4) }, v]); } }
  function fern(c, P, o, v, T, cu, reach = 210) { const k = P.f / v[2] * o.s * 0.088, w = 240 * k, h = 150 * k * (1 + 0.03 * hb(T) * (1 - cu)), x = P.f * v[0] / v[2], y = -P.f * v[1] / v[2], far2 = v[2] > 110 ? 1 : 0, ln = lerp(leanAt(T, { ph: o.r }) * 1.3, 0.2, cu); c.save(); c.globalAlpha *= unit((reach - v[2]) / 60) * unit((v[2] - 9) / 7); c.transform(1, 0, -ln, 1, x, y); if (cu < 1) c.drawImage(FERNS[o.k]()[far2], -w / 2, -h, w, h); if (cu > 0) { c.globalAlpha *= cu; c.drawImage(FERNS[o.k + 3]()[far2], -w / 2, -h, w, h); } c.restore(); }

  // ---- Mist. ----
  const fogPic = list(3, i => lazy(() => puff(i * 7 + 2, { hi: '#e6f7fa', mid: '#a9cfdb', lo: '#6c9fb4', from: [-0.3, -1], size: 256, lobes: 40 })));
  const snowPic = list(3, i => lazy(() => puff(i * 5 + 40, { hi: '#ffffff', mid: '#dbe9fa', lo: '#9db6da', from: [-0.5, -1], size: 192, lobes: 44 })));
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
  const camF = route([[34, [-120, 22, 640, -118, 76, 800]], [38.6, [-134, 12, 690, -130, 44, 800]], [41.4, [-128, 10, 742, -126, 31, 830]], [44, [-128, 24, 775, -132, 60, 900]], [46.6, [-112, 74, 770, -90, 104, 990]], [49.6, [6, 212, 560, 14, 150, 1000]], [53, [14, 226, 600, 20, 150, 1040]], [54.6, [-86, 108, 740, -134, 50, 940]], [56.4, [-104, 24, 776, -112, 44, 900]], [59, [-92, 17, 744, -82, 41, 830]], [61.6, [-90, 16, 756, -74, 41, 840]], [64, [-40, 24, 790, 30, 30, 960]]]);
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
    const out = [], near = T > 47 && T < 54 ? 26 : 15;
    for (const t of WOODS) {
      const v = P.view([t.x, t.y - 1, t.z]); if (v[2] < near || v[2] > FAR * 1.15) continue; const sx = P.f * v[0] / v[2], w = P.f / v[2] * TALL * 0.5; if (sx < -X - w || sx > X + w) continue; if (-P.f * v[1] / v[2] < -Y - 20) continue; if (LITE && v[2] > 420 && t.ph > 0.62) continue;
      out.push([v[2], 0, t, v]);
    }
    // Mist: drawn in on the way in, let go on the way out, and standing still where the stone has been.
    const nb = some(64, 0.6); for (let i = 0; i < nb; i++) { const s = i % 2 ? 1 : -1, x = s * (20 + 640 * noise(i + 500) ** 1.4) - 60, z = P.pos[2] + 40 + (noise(i * 1.9 + 70) * 900 + 150 * b * (0.6 + noise(i)) + T * 3) % 900, y = hill(x, z) + 8 + 26 * noise(i + 3) + 26 * (1 - b); const v = P.view([x, y, z]); if (v[2] > 24 && v[2] < 1000) out.push([v[2], 1, i, v]); }
    const le = P.view(L); if (le[2] > 10) out.push([le[2], 2, 0, le]);
    if (T < 47.5 || T > 53.4) ferns(out, P, X);
    if (T > 53) fingersIn(out, c, P, T, low); farMount(out, c, P, T, low);
    out.sort((p, q) => q[0] - p[0]);
    for (const [d, kind, t, v] of out) {
      if (kind === 0) { const u = unit((d - F0) / FAR) ** 0.8, ca = coldAt(t.x, t.z), safe = hypot(t.x + 77, t.z - 822) < 30 ? 7.4 : 0, cu = T > 53 ? rise(T, ca + safe, ca + safe + 1.9) : 0, still = cu > 0 ? lerp(leanAt(ca + safe + 0.3, t), leanAt(T, t), (1 - unit(cu * 3))) : leanAt(T, t); tree(c, P, t, v, T, cu, still, u, unit((d - near) / 14)); }
      else if (kind === 1) { const r = P.f / d * (46 + 40 * noise(t + 30)), a = (0.2 + 0.34 * (1 - b)) * unit((d - 24) / 90) * unit((1000 - d) / 300) * dawn; billow(c, fogPic[t % 3](), P.f * v[0] / d, -P.f * v[1] / d, r, a, sin(T * 0.1 + t) * 0.3); }
      else if (kind === 2) ember(c, P, L, T, e, { tail: list(8, i => emberPath(T - 0.07 * (i + 1))) });
      else if (kind === 3) fern(c, P, t, v, T, T > 53 ? rise(T, coldAt(t.x, t.z) - 0.2, coldAt(t.x, t.z) + 0.7) : 0);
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
    const d = P.view([x, y, z])[2]; if (d < 12) return; out.push([d, 9, () => { const I = []; showParts(I, c, P, parts, B); paint(I); const q = P.proj([x, y, z]); if (q) for (let j = 0; j < 7; j++) { const r = P.f / q[2] * s * (9 + 6 * noise(j + x)); billow(c, fogPic[j % 3](), q[0] + (j - 3) * r * 0.5, q[1] + r * 0.1, r, 0.5, j); } }]);
  }
  // ---- The heart: a mountain with two summits and a spring between them. ----
  const mh = (x, z) => { const a = x - MOUNT[0], b = z - MOUNT[2], r = hypot(a, b) / MR; if (r >= 1) return 0; const th = atan2(b, a), e = 1 - r; return MH * (0.6 * e ** 1.3 + 0.46 * exp(-((a + 80) ** 2 + b * b) / 7400) + 0.35 * exp(-((a - 84) ** 2 + (b - 10) ** 2) / 5200)) * (1 - r ** 4) + e * r * (230 * (nz(th * 3.1 + 20, r * 3) - 0.5) + 120 * (nz(th * 8 + 9, r * 7) - 0.5)) + 16 * (nz(x / 17, z / 17) - 0.5) * e; };
  const ROCK = [mats.matte('#31506b'), mats.matte('#223a52'), mats.matte('#44688a')], SNOW = [mats.matte('#e9f4ff', { wrap: 0.35 }), mats.matte('#c4dcf2', { wrap: 0.3 })];
  const mountM = lazy(() => { const nu = LITE ? 30 : 54, nv = LITE ? 11 : 20; return facet(surface((u, v) => { const a = u * tau + 0.3, r = MR * (1 - v) ** 1.15, x = MOUNT[0] + r * cos(a), z = MOUNT[2] + r * sin(a); return [x, mh(x, z) - 14 * (1 - v) ** 6, z]; }, nu, nv, ROCK[0], { seam: true }), (n, p) => { const k = p[1] / MH + 0.3 * (nz(p[0] / 40, p[2] / 40) - 0.5) + (n[1] - 0.6) * 0.5; return k > 0.34 ? SNOW[nz(p[0] / 30, p[2] / 30 + 4) > 0.45 ? 0 : 1] : ROCK[floor(nz(p[0] / 26 + 3, p[2] / 26) * 2.99)]; }); });
  // The main river: from the spring, down the front of the mountain, and on through the valley.
  const SPRING = [172, 0, 1128], UPRIV = list(30, i => { const u = i / 29, z = lerp(SPRING[2], 812, u), x = lerp(SPRING[0], riverX(812), u * u * (3 - 2 * u)) + 26 * sin(u * 9) * sin(u * PI); return [x, mh(x, z) + 4, z, lerp(6, 16, u)]; });
  const MAIN = [...UPRIV, ...list(62, i => { const z = 796 - i * 17; return [riverX(z), hill(riverX(z), z) + 7, z, 16.5 + i * 0.12]; })];
  const SIDEW = sides.map(s => list(22, i => { const u = i / 21, a = -PI / 2 + s * (0.5 + 0.75 * u), r = 40 + 330 * u, x = MOUNT[0] + r * cos(a), z = MOUNT[2] + r * sin(a) * 0.96; return [x, mh(x, z) + 4, z, lerp(4, 11, u)]; }));
  const along = (L, u) => { const k = clamp(u, 0, 1) * (L.length - 1), i = min(L.length - 2, floor(k)), f = k - i; return [0, 1, 2].map(j => lerp(L[i][j], L[i + 1][j], f)); };
  const night = (fogc, near, far, o = {}) => lamps({ sun: { dir: [-0.55, 0.75, -0.5], col: '#cfe6ff', power: 0.75 }, amb: 0.42, sky: '#8fbcd8', ground: '#1c3448', rim: '#cfeaff', haze: [fogc, near, far, 0.86], ...o });
  // The stone that holds the summit, from behind. hug: how far it has closed; torn: seconds since the beat that broke it.
  const GRIPAT = T => [150, lerp(-190, 118, rise(T, 67.5, 73)), 1262];
  function gripParts(T) { const k = 0.1 + 0.5 * rise(T, 72.4, 74.9), Q = handParts(GRIPAT(T), turn(-0.5 * rise(T, 71, 74.6), 0, 0), 3.1, [k * 0.9, k * 0.92, k, k * 1.04, k * 1.1], { spread: 1.8 }), t = T - AGAIN - 0.05; if (t <= 0) return Q; return Q.map((q, i) => { const m = partMid(q), d = [(m[0] - 160) * 0.55 + 40 * (noise(i) - 0.5), 60 + 80 * noise(i + 4), 60 + 70 * noise(i + 8)], a = t * (0.4 + noise(i + 3)); return { ...q, at: [q.at[0] + d[0] * t, q.at[1] + d[1] * t - 130 * t * t, q.at[2] + d[2] * t], R: mul(turn(a * (i % 2 ? 1 : -1), 0, a * 0.7), q.R) }; }).filter(q => q.at[1] > -330); }
  function mountFaces(c, P, T, B, out) { const M = mountM(), s = 1 + 0.02 * hb(T); for (const f of faces(c, P, M, { scale: 1, at: [0, 0, 0], R: [s, 0, 0, 0, s, 0, 0, 0, 1] }, B)) out.push(f); }

  // In the forest the mountain stands beyond the trees.
  function farMount(out, c, P, T, low) { const d = P.view([MOUNT[0], 0, MOUNT[2]])[2] - MR * 0.7; if (d < 40) return; out.push([d, 9, () => { const I = []; mountFaces(c, P, T, beams(night(low, 120, 1500), P.pos), I); paint(I); water(c, P, T, UPRIV, { fog: 60, far: 1400 }); for (const W of SIDEW) water(c, P, T, W, { fog: 60, far: 1400 }); lay(c, () => spot(c, P, [SPRING[0], mh(SPRING[0], SPRING[2]) + 20, SPRING[2] - 10], 120, RED, 0.16 + 0.5 * hb(T))); }]); }
  const CLAWS = [[-152, 1012, 0.4, 1.7, 52.9], [-176, 965, 0.9, 1.5, 53.3], [-118, 975, -0.3, 1.9, 53.6], [-190, 900, 1.2, 1.4, 54.4], [-96, 905, -0.9, 1.2, 55.2], [-150, 858, 0.3, 1.25, 56.4], [-60, 880, -1.4, 1.05, 58.2], [-122, 812, 0.9, 1, 59.3], [-52, 790, -2.2, 0.95, 60.4], [-98, 846, 0.2, 1.1, 60.9], [30, 990, -1, 1.6, 57], [70, 900, -1.6, 1.3, 59]];
  function fingersIn(out, c, P, T, low) { const B = beams(night(low, 80, 900, { amb: 0.5 }), P.pos); CLAWS.forEach(([x, z, yaw, s, t], i) => growing(out, c, P, B, [x, hill(x, z), z], yaw, s, rise(T, t, t + 1.5), 0.15 + 0.75 * rise(T, t + 0.8, t + 3.2), i)); }

  // ---- The mountain scene, 64 to 83.4. ----
  const upU = T => 1 - (0.62 * rise(T, 63.4, 69.5) + 0.38 * rise(T, 69, 75.4)) + 0.022 * kick(since(T) - 0.35) * (T < STOP ? 1 : 0);
  const EMB2 = T => { if (T < 64.6) { const a = emberPath(T), b = along(MAIN.slice(0, 44), 1); return mid(a, add(b, [0, 7, 0]), rise(T, 62.4, 64.6)); } if (T < 75.4) return add(along(MAIN.slice(0, 44), upU(T)), [0, 7 + 5 * abs(sin(T * 4.2)), 0]); const s = [SPRING[0], mh(SPRING[0], SPRING[2]), SPRING[2] - 4], t = T - AGAIN; if (t < 0) return [s[0], s[1] + lerp(9, 1.5, rise(T, 75.6, 77.2)), s[2]]; const u = go(T, AGAIN, 83.8), f = [TOWER[0] - 52, 8, TOWER[2] - 40]; return [lerp(s[0], f[0], u), lerp(s[1], f[1], u) + 290 * sin(u * PI) * (1 - 0.3 * u), lerp(s[2], f[2], u)]; };
  const e2 = T => 0.95 - 0.55 * rise(T, 73, 77.6) + 0.95 * rise(T, AGAIN - 0.5, AGAIN + 0.5);
  const camM = route([[64, [-30, 38, 640, 20, 44, 800]], [67.4, [-20, 64, 655, 70, 190, 1100]], [70.4, [60, 190, 745, 130, 235, 1080]], [73.4, [136, 372, 890, 166, 348, 1140]], [76.6, [160, 372, 1010, 168, 322, 1130]], [79.2, [164, 366, 1000, 168, 322, 1130]], [79.9, [150, 320, 760, 160, 300, 1130]], [83.4, [60, 230, 380, 150, 250, 1130]]]);
  const flakes = (c, P, T, n, R, fall, still, a = 0.8) => { const p = P.pos, t = still ? min(T, STOP) + max(0, T - AGAIN) : T; c.fillStyle = rgba('#f2f9ff', a); for (let i = 0; i < n; i++) { const w = (q, k) => ((q - p[k]) % R + R * 1.5) % R - R / 2 + p[k], q = P.proj([w(noise(i) * R + 9 * sin(t * 0.7 + i), 0), w(noise(i + 40) * R - t * fall * (0.6 + noise(i + 7)), 1), w(noise(i + 80) * R + 7 * cos(t * 0.5 + i), 2)]); if (!q || q[2] < 14) continue; const s = min(9, P.f / q[2] * 0.75 * (0.5 + noise(i + 3))); c.fillRect(q[0] - s / 2, q[1] - s / 2, s, s); } };
  function mountain(c, P, T, X, Y) {
    const st = T > STOP && T < AGAIN ? 1 : 0, ice = rise(T, 66, 74.6) * (1 - rise(T, AGAIN, AGAIN + 1.2)), low = tint(tint('#54627c', '#4f6f98', rise(T, 64, 68)), '#3d4258', ice * 0.7), fogc = hex3(low), L = EMB2(T), h = hb(T), red = T > AGAIN ? 1.3 : 1 - 0.5 * ice;
    sky(c, P, T, X, Y, { top: '#050a20', mid: '#1a2c5c', low, rib: '#c6d6ff', cz: 700, cold: ice, R: 1250 });
    const B = beams(night(low, 200, 1700, { points: [{ at: [SPRING[0], mh(SPRING[0], SPRING[2]) + 40, SPRING[2] - 50], col: '#ff5a40', power: (0.25 + 2.6 * h) * red * (st ? 0 : 1), reach: 150 }, { at: L, col: '#ffc070', power: 1.1 * e2(T), reach: 46 }] }), P.pos);
    ground(c, P, { dir: 0.05, far: 1700, col: (x, z, y, s, d) => { const l = unit(0.5 - s[0] * 1.5 + s[1]), cu = ice * unit(1.3 - hypot(x - 160, z - 1180) / 620 + 0.4 * nz(x / 50, z / 50)); let k = mix3([78, 112, 150], [206, 226, 244], l * 0.8 + 0.2 * nz(x / 22, z / 22)); k = mix3(k, mix3(LAND.stoneD, LAND.stone, l), cu); return mix3(k, fogc, unit(d / 1700) ** 0.7); } });
    for (const t of WOODS) if (t.z < 940 && t.z > P.pos[2] + 46 && abs(t.x) < 360 && t.ph < 0.66) { const v = P.view([t.x, t.y - 1, t.z]); if (v[2] > 60 && abs(P.f * v[0] / v[2]) < X + 80) tree(c, P, t, v, T, 1, 0.1, unit(v[2] / 900), unit((v[2] - 60) / 40)); }
    if (P.pos[1] < 110) { const F = []; ferns(F, P, X, 17, 230); F.sort((p, q) => q[0] - p[0]); for (const [, , o, v] of F) fern(c, P, o, v, T, 1, 230); }
    const I = [], G = T > 67 ? gripParts(T) : []; showParts(I, c, P, G, B); mountFaces(c, P, T, B, I); I.sort((a, b) => b.d - a.d); const back = G.length ? away(P, [150, 200, 1215]) : 0; // the hand reaches over the summit from behind
    for (const q of I) q.draw();
    water(c, P, T, MAIN, { fog: 200, far: 1700, cold: (x, z) => ice * 0.55 }); for (const W of SIDEW) water(c, P, T, W, { fog: 200, far: 1700, cold: () => ice * 0.55 });
    // Each beat shakes snow off the summits; the last one brings the whole slope down.
    const t1 = since(T), big = T > AGAIN && T < 83.5 ? T - AGAIN : 0; if (!st && t1 < 1.5) for (let i = 0; i < some(46, 0.6); i++) { const a = -PI / 2 + (noise(i) - 0.5) * 2.6, s = i % 2 ? 1 : -1, x0 = MOUNT[0] + s * 74 + 50 * cos(a) * noise(i + 5), z0 = MOUNT[2] - 12 + 50 * sin(a) * noise(i + 6), d = 90 * t1 * (0.5 + noise(i + 8)), x = x0 + cos(a) * d, z = z0 + sin(a) * d, q = P.proj([x, mh(x, z) + 10 + 26 * sin(min(1, t1) * PI) * noise(i), z]); if (q) billow(c, snowPic[i % 3](), q[0], q[1], P.f / q[2] * (9 + 16 * t1), 0.75 * (1 - t1 / 1.5) * min(1, t1 * 7), i); }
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
  const camT = route([[83.4, [-96, 30, 130, -10, 96, 350]], [86, [-70, 60, 148, -6, 92, 350]], [89, [44, 150, 146, 2, 176, 350]], [92, [84, 262, 170, 4, 268, 350]], [94.2, [58, 356, 196, 4, 352, 350]], [95, [44, 420, 420, 2, 352, 330]], [96.2, [10, 478, 610, 0, 300, 250]], [98.2, [0, 520, 640, 0, 210, 120]]]);
  // The outline of the land: a seated person, head toward +z. Below 0 is land, above it is dark water.
  const caps2 = (x, z, a, b, r0, r1) => { const dx = b[0] - a[0], dz = b[1] - a[1], u = unit(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)); return hypot(x - a[0] - dx * u, z - a[1] - dz * u) - lerp(r0, r1, u); };
  const meet = (a, b, k) => { const h = unit(0.5 + 0.5 * (b - a) / k); return lerp(b, a, h) - k * h * (1 - h); };
  const bd = (x0, z) => { const x = abs(x0), s = x0 < 0 ? -1 : 1; let d = (hypot(x / 330, (z - 2620) / 420) - 1) * 340; d = meet(d, caps2(x, z, [0, 2300], [0, 1900], 150, 230), 90); d = meet(d, caps2(x, z, [0, 1740], [640, 1690], 250, 215), 120); d = meet(d, caps2(x, z, [0, 1300], [250, 1300], 420, 400), 160); d = meet(d, caps2(x, z, [0, 1000], [0, 150], 560, 520), 160); d = meet(d, caps2(x, z, [0, 60], [1180, -560], 430, 215), 160); d = meet(d, caps2(x, z, [1180, -620], [-s * s * 260, -860], 215, 150), 90);
    const arm = min(caps2(x, z, [770, 1660], [1120, 780], 190, 150), caps2(x, z, [1120, 780], [1230, -60], 150, 98)); d = meet(d, arm, 60); return d + 26 * (nz(x0 / 110 + 9, z / 110) - 0.5); };
  const HANDAT = s => [s * 1180, 0, -560];
  function tower(c, P, T, X, Y) {
    const low = tint('#5a5f8e', '#6b5f86', rise(T, 84, 94)), fogc = hex3(low), L = EMB3(T), G0 = (x, z) => hill(x, z) * (1 - exp(-((x - TOWER[0]) ** 2 + (z - TOWER[2]) ** 2) / 9000)) + 2, south = P.pos[2] > TOWER[2];
    sky(c, P, T, X, Y, { top: '#0a0a24', mid: '#2a2a5c', low, rib: '#e2d2ff', cz: south ? -1700 : 500, n: 8, R: 1250 });
    const pts = [{ at: L, col: '#ffc070', power: 1.3, reach: 40 }]; for (let i = 0; i < 7; i++) { const k = rise(T, LIT(i), LIT(i) + 0.5); if (k > 0) pts.push({ at: add(floorAt(i), [0, 26, -FR(i) - 16]), col: '#ffb050', power: 0.75 * k, reach: 34 }); }
    const B = beams(night(low, 260, 1900, { amb: 0.46, sun: { dir: [-0.6, 0.7, -0.4], col: '#c9d4ff', power: 0.55 }, points: pts }), P.pos);
    ground(c, P, { dir: south ? PI : 0.04, far: south ? 2600 : 1900, n: south ? 26 : LITE ? 9 : 14, H: G0, col: (x, z, y, s, d) => { const l = unit(0.45 - s[0] * 1.6 + s[1]), cu = rise(T, 84, 96) * unit(1.25 - (z + 60) / 900) * unit(0.35 + nz(x / 46, z / 46)), w = (x - TOWER[0]) ** 2 + (z - TOWER[2] + 20) ** 2; let k = mix3([44, 44, 82], [126, 122, 160], l * 0.8 + 0.25 * nz(x / 15, z / 15)); k = mix3(k, mix3(LAND.stoneD, LAND.stone, l), cu * 0.8); k = mix3(k, [255, 190, 110], 0.5 * exp(-w / 5200) * rise(T, 84.6, 86)); if (south) { const o = bd(x, z); k = mix3(k, [16, 20, 46], unit(o / 30 + 0.5)); k = mix3(k, [150, 170, 220], 0.5 * exp(-((o / 26) ** 2))); } return mix3(k, fogc, unit(d / 1900) ** 0.75); } });
    if (!south) water(c, P, T, MAIN.slice(28).map(q => [q[0] + 120, q[1] - 3, q[2], q[3]]), { fog: 200, far: 1900 });
    const I = []; if (!south) { mountFaces(c, P, T, B, I); } const far2 = I.splice(0); paint(far2); if (!south) lay(c, () => spot(c, P, [SPRING[0], mh(SPRING[0], SPRING[2]) + 20, SPRING[2] - 14], 130, RED, 0.12 + 0.6 * hb(T)));
    if (south) for (const s of sides) { const h = HANDAT(s), R = list(26, i => { const u = i / 25; return [lerp(s * 30, h[0] * 0.86, u) + 60 * sin(u * 7), 8, lerp(240, h[2] + 200, u), lerp(8, 20, u)]; }); water(c, P, T, R, { fog: 300, far: 2400 }); }
    // The woods stand frozen on both sides of the way.
    for (const t of WOODS) { if (south || t.z > 960 || t.ph > (LITE ? 0.45 : 0.8)) continue; const v = P.view([t.x, t.y - 1, t.z]); if (v[2] < 90 || abs(P.f * v[0] / v[2]) > X + 60) continue; I.push({ d: v[2], draw: () => tree(c, P, t, v, T, 1, 0.16, unit(v[2] / 1000)) }); }
    // Far grass around its foot, leaning with the breath.
    const F = []; if (!south && P.pos[1] < 150) ferns(F, P, X, 15, 260); for (const [d, , o, v] of F) if (hypot(o.x - TOWER[0], o.z - TOWER[2]) > 62) { v[1] += 0; I.push({ d, draw: () => fern(c, P, o, v, T, rise(T, 85 + d / 90, 86 + d / 90), 260) }); }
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
    return [A, texture(A.width, A.height, (c, w, h) => { c.drawImage(A, 0, 0); c.globalCompositeOperation = 'color'; c.fillStyle = '#e0a040'; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'overlay'; c.fillStyle = '#ffcf78'; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'destination-in'; c.drawImage(A, 0, 0); })]; });
  // How far down its rivers the light has come (0 at the top of the arm, 360 at the parting, about 640 at the fingertips).
  const flow = T => 250 * rise(T, 98, 101.4) + 62 * rise(T, 102, 103.4) + 360 * rise(T, 104.2, 108.6), HELP = 103.9;
  const camH2 = route([[98, [52, 74, 540, 0, 16, 330]], [101.4, [34, 38, 290, 0, 12, 130]], [103.8, [26, 27, 196, -2, 10, 70]], [104.1, [26, 28, 190, -2, 10, 60]]]), camH3 = route([[104, [-70, 150, -460, -10, 0, -60]], [107, [-10, 300, -450, -8, 0, -70]], [110.2, [0, 430, -420, -6, 0, -60]]]);
  function plain(c, P, T, X, Y) {
    const f = flow(T), low = '#33406c', fogc = hex3(low), lift = rise(T, 104, 110), up = P.pitch < -0.35;
    sky(c, P, T, X, Y, { top: '#050716', mid: '#141c44', low, ribs: 0 });
    // Beyond the coast there is nothing but dark water and stars in it.
    const hy = clamp(P.horizon, -Y - 90, Y + 90), g = c.createLinearGradient(0, hy, 0, Y + 60); g.addColorStop(0, low); g.addColorStop(0.25, '#101a3c'); g.addColorStop(1, '#060a1c'); c.fillStyle = g; c.fillRect(-X - 90, hy, 2 * X + 180, Y + 180 - hy);
    for (let i = 0; i < some(130, 0.6); i++) { const x = (noise(i) - 0.5) * 2600, z = (noise(i + 50) - 0.5) * 2400, q = P.proj([x, 0, z]); if (!q || handD(x, z) < 12) continue; c.fillStyle = rgba('#bcd0ff', (0.2 + 0.4 * noise(i + 9)) * (0.7 + 0.3 * sin(T * 0.8 + i))); const s = clamp(900 / q[2], 1.2, 4); c.fillRect(q[0], q[1], s * 1.7, s); }
    // The plain itself: dark, and the same with the light on it.
    const [dk, gd] = PLAIN(); for (const [pic, a] of [[dk, 1], [gd, rise(f, 20, 330) * 0.6 + 0.4 * lift]]) { if (a <= 0.01) continue; c.save(); c.globalAlpha *= a; sheet(c, P, (u, v) => [lerp(-360, 360, u), 0, lerp(450, -430, v)], pic, { nu: some(12, 0.7), nv: some(16, 0.75) }); c.restore(); }
    const Rv = handRiv(), lit = o => l => unit((f - o - l) / 30); Rv.forEach((R, i) => water(c, P, T, R, { fog: 400, far: 1800, speed: 420, lit: lit(i ? 352 : 0), cold: () => 0.5 * (1 - lift) }));
    // The stone lies over it in slabs. Where the light passes they lift, turn and fall to dust.
    const I = []; for (const s of SLABS()) { const t = unit((f - s.w - 14 - 26 * noise(s.n)) / 46), q0 = P.view([s.x, 4, s.z]); if (q0[2] < 14) continue; if (t >= 1) { if (noise(s.n + 2) < 0.8) I.push({ d: q0[2], draw: () => { const q = P.proj([s.x, 1, s.z]); if (!q) return; const k = P.f / q[2] * (0.085 + 0.05 * noise(s.n + 5)) * (1 - 0.5 * lift), ln = 0.1 + 0.26 * br(T - 0.4 * noise(s.n)) + 0.05 * sin(T * 1.9 + s.x * 0.05), a = unit((q[2] - 14) / 20); c.save(); c.globalAlpha *= a; c.transform(1, 0, -ln, 1, q[0], q[1]); c.drawImage(wheatPic(), -75 * k, -130 * k, 150 * k, 130 * k); c.restore(); } }); continue; }
      I.push({ d: q0[2], draw: () => { const y = s.h + 46 * t * t, a = 1 - rise(t, 0.55, 1), w = 1 - 0.5 * t, r = t * 2.2 * (noise(s.n + 1) - 0.5), pt = ([x, z], yy) => { const dx = (x - s.x) * w, dz = (z - s.z) * w; return [s.x + dx * cos(r) - dz * sin(r), yy + dx * sin(t * 2), s.z + dx * sin(r) + dz * cos(r)]; }, top = s.pts.map(p => pt(p, y)), m = noise(s.n + 7), g1 = tint(tint('#57526a', '#8b859a', m), '#ffb860', 0.55 * bump(t, 0, 0.9)); c.save(); c.globalAlpha *= a; for (let k = 0; k < 5; k++) { const A = s.pts[k], C = s.pts[(k + 1) % 5]; if (((A[1] + C[1]) / 2 - s.z) * (P.pos[2] - s.z) < 0) continue; flat(c, P, [pt(A, y), pt(C, y), pt(C, y - s.h), pt(A, y - s.h)], '#2b2738'); } flat(c, P, top, g1, rgba('#b9b3c6', 0.35), 1); c.restore(); } }); }
    paint(I);
    // The light itself: tired on the arm, then, with the heart's help, one for every finger.
    const on = (R, l, st) => { const k = clamp(l / st, 0, R.length - 1.001), i = floor(k); return mid(R[i].slice(0, 3), R[i + 1].slice(0, 3), k - i); };
    if (f < 356) { const p = add(on(Rv[0], f, 19), [0, 7, 0]); ember(c, P, p, T, lerp(0.95, 0.34, rise(T, 99.4, 103)) + 0.9 * rise(T, HELP, 104.6), { r: 0.95, tail: list(7, i => add(on(Rv[0], max(0, flow(T - 0.06 * i)), 19), [0, 7, 0])) }); }
    else for (let i = 1; i < 6; i++) ember(c, P, add(on(Rv[i], f - 352, 11), [0, 6, 0]), T, 0.85, { r: 0.95, tail: list(7, j => add(on(Rv[i], max(0, flow(T - 0.06 * j) - 352), 11), [0, 6, 0])) });
    lay(c, () => { const k = rise(T, 105, 109); spot(c, P, [0, 10, 0], 330, WARM, 0.3 * k); for (const t of TIP) spot(c, P, [t[0], 6, t[1]], 60, GOLD, 0.7 * rise(T, 107.6, 108.8)); });
  }
  // ---- The whole land, seen from above for the first time: somebody is sitting there. 110 to 122. ----
  const MX = 1640, MZ0 = 3180, MZ1 = -1180;
  const MAP = raster.slow(LITE ? 330 : 500, LITE ? 440 : 664, (u, v, o) => {
    const x = lerp(-MX, MX, u), z = lerp(MZ0, MZ1, v); let d = bd(x, z); const hx = abs(x) - 1180, hz = z + 420, hand = handD((x < 0 ? -1 : 1) * hx * 1.02, hz * 1.02); d = min(d, hand);
    const H = (a, b) => { let h = 120 * sqrt(unit(-bd(a, b) / 240)) + 46 * nz(a / 130, b / 130) + 16 * nz(a / 38, b / 38) + 1.15 * mh(a, b); const f = hypot(a / 330, (b - 2620) / 420); if (f < 1) h += 120 * exp(-(a * a) / 900) * exp(-(((b - 2560) / 110) ** 2)); return h; }, e = 11, h0 = H(x, z), sx = (H(x + e, z) - h0) / e, sz = (H(x, z + e) - h0) / e, l = unit(0.52 + sx * 0.62 - sz * 0.62);
    let k = mix3([22, 46, 74], [126, 148, 150], l); const wood = z > 540 && z < 1930 && abs(x) < 770 && hypot(x - MOUNT[0], z - MOUNT[2]) > MR * 0.96 && abs(x) > 56 ? unit((bd(x, z) + 30) / -60) : 0;
    if (wood) { const q = nz(x / 15, z / 15), w = nz(x / 7 + 4, z / 7); k = mix3(k, mix3([14, 66, 72], [176, 246, 224], unit(0.15 + l * 0.5 + 0.8 * (q - 0.5) + 0.5 * (w - 0.5))), wood); }
    if (hypot(x - MOUNT[0], z - MOUNT[2]) < MR) { const m = mh(x, z) / MH; k = mix3(k, mix3([40, 62, 96], [246, 250, 255], unit(l * 0.85 + m * 0.5 - 0.06)), unit(m * 9)); }
    if (z < 560 && hand > 6) { const q = nz(x / 20, z / 20); k = mix3(k, mix3([48, 52, 96], [196, 176, 190], unit(l + 0.5 * (q - 0.5))), unit((560 - z) / 160) * 0.8); }
    if (hand < 4) k = mix3([120, 80, 30], [255, 220, 130], unit(l * 0.6 + 0.6 * nz(x / 9, z / 9)));
    // Two lakes, curved like closed eyes, and a quiet line under them.
    for (const s of sides) { const a = (x - s * 128) / 82, y = (z - 2590) / 1; if (abs(a) < 1) { const c0 = -34 * (1 - a * a), t = 15 * sqrt(1 - a * a); if (abs(y - c0) < t) k = [188, 236, 255]; } } { const a = x / 78; if (abs(a) < 1 && abs(z - 2408 + 15 * (1 - a * a)) < 7 * sqrt(1 - a * a)) k = [150, 205, 230]; }
    const edge = exp(-((d + 7) ** 2) / 130); k = mix3(k, [214, 240, 255], edge * 0.85); const a = unit(0.5 - d / 9); o[0] = k[0] / 255; o[1] = k[1] / 255; o[2] = k[2] / 255; o[3] = a; if (d > 0) { o[0] = 0.5; o[1] = 0.72; o[2] = 1; o[3] = max(a, 0.5 * exp(-d / 36)); }
  }, LITE ? 24 : 40);
  const stoneMap = lazy(() => { const A = MAP(); return texture(A.width, A.height, (c, w, h) => { c.drawImage(A, 0, 0); c.globalCompositeOperation = 'color'; c.fillStyle = '#6d6680'; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'multiply'; c.fillStyle = '#6a6480'; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'destination-in'; c.drawImage(A, 0, 0); }); });
  const FLOWS = (() => { const o = [[[160, 1150], [110, 1350], [30, 1650], [0, 1950], [0, 2240]], [[172, 1128], [90, 860], [10, 640], [0, 350], [0, 40]]]; for (const s of sides) { const k = s > 0 ? 160 : 150; o.push([[k, 1180], [s * 330, 1440], [s * 640, 1660], [s * 850, 1540], [s * 1010, 1120], [s * 1110, 760], [s * 1170, 380], [s * 1180, -60], [s * 1180, -345]]); for (let i = 0; i < 5; i++) o.push([[s * 1180, -345], [s * (1180 + KN[i][0]), KN[i][1] - 412], [s * (1180 + TIP[i][0]), TIP[i][1] - 412]]); o.push([[0, 40], [s * 380, -210], [s * 800, -400], [s * 1060, -540]], [[s * 1060, -640], [s * 500, -760], [s * 60, -830]]); }
    return o.map(L => { const f = route(L.map((p, i) => [i, p])), n = L.length * 7, P = list(n, i => f(i / (n - 1) * (L.length - 1))); let l = 0; return P.map((p, i) => { if (i) l += hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]); return [p[0], p[1], l]; }); }); })();
  const START = [0, 0, ...[0, 1].flatMap(() => [0, ...list(5, () => 1900), 1100, 2050])];
  const camB = route([[110, [0, 560, -1180, 0, 60, 300]], [112.4, [0, 1500, -820, 0, 0, 640]], [115.8, [0, 3120, 860, 0, 0, 985]], [119, [0, 3330, 900, 0, 0, 990]], [122.2, [0, 3060, 940, 0, 0, 990]]]);
  function whole(c, P, T, X, Y) {
    const b = br(T), g = c.createLinearGradient(0, -Y, 0, Y); g.addColorStop(0, '#04060f'); g.addColorStop(0.5, '#0a1330'); g.addColorStop(1, '#04060f'); c.fillStyle = g; c.fillRect(-X - 90, -Y - 90, 2 * X + 180, 2 * Y + 180);
    if (P.horizon > -Y) sky(c, P, T, X, Y, { top: '#050716', mid: '#141c44', low: '#33406c', ribs: 0 });
    { const hy = P.horizon; if (hy > -Y - 60) { const g2 = c.createLinearGradient(0, hy, 0, Y); g2.addColorStop(0, '#33406c'); g2.addColorStop(0.3, '#101a3c'); g2.addColorStop(1, '#060a1c'); c.fillStyle = g2; c.fillRect(-X - 90, max(-Y - 90, hy), 2 * X + 180, 2 * Y + 180); } }
    for (let i = 0; i < some(260, 0.6); i++) { const q = P.proj([(noise(i) - 0.5) * 7600, -60, 1000 + (noise(i + 50) - 0.5) * 9000]); if (!q || abs(q[0]) > X || abs(q[1]) > Y) continue; const s = 1.4 + 3 * noise(i + 9) ** 3; c.fillStyle = rgba('#cfe0ff', (0.25 + 0.5 * noise(i + 4)) * (0.75 + 0.25 * sin(T * 0.9 + i))); c.fillRect(q[0], q[1], s, s); }
    // The chest rises: both woods and the mountain with it.
    const lifted = (x, z) => 210 * b * exp(-((x / 760) ** 2) - ((z - 1230) / 640) ** 2) + 0.7 * mh(x, z), wide = (x, z) => x * (1 + 0.05 * b * exp(-(((z - 1230) / 620) ** 2))), at = (x, z) => [wide(x, z), lifted(x, z), z], pt = (u, v) => at(lerp(-MX, MX, u), lerp(MZ0, MZ1, v)), o = { nu: some(18, 0.67), nv: some(24, 0.67) };
    lay(c, () => spot(c, P, [0, -40, 1000], 2300, '#3a62b0', 0.32 * rise(T, 112, 115)));
    const r = 240 + 3400 * rise(T, 110.3, 114.6) ** 1.35, all = T > 114.7; if (!all) sheet(c, P, pt, stoneMap(), o);
    c.save(); if (!all) { c.beginPath(); for (const s of sides) { const n = 44, q = list(n, i => P.proj(at(s * 1180 + r * cos(s * i / n * tau), -420 + r * sin(s * i / n * tau)))); let open = false; q.forEach(p => { if (!p) return; if (open) c.lineTo(p[0], p[1]); else { c.moveTo(p[0], p[1]); open = true; } }); c.closePath(); } c.clip(); } sheet(c, P, pt, MAP(), o); c.restore();
    if (!all) lay(c, () => { for (const s of sides) { const q = []; for (let i = 0; i <= 60; i++) { const x = s * 1180 + r * cos(i / 60 * tau), z = -420 + r * sin(i / 60 * tau), p = bd(x, z) < 0 ? P.proj(at(x, z)) : null; if (p) q.push(p); else { if (q.length > 1) { line(c, q, rgba(WARM, 0.35), 16); line(c, q, rgba('#fff0c0', 0.8), 4); } q.length = 0; } } if (q.length > 1) { line(c, q, rgba(WARM, 0.35), 16); line(c, q, rgba('#fff0c0', 0.8), 4); } } });
    // Rivers of light, and the beat that runs down them.
    const k1 = P.f / max(400, hypot(P.pos[1], P.pos[2] - 900)), on = rise(T, 111, 114.4); lay(c, () => {
      FLOWS.forEach((L, j) => { const q = L.map(p => P.proj(at(p[0], p[1]))).filter(Boolean); if (q.length < 2) return; const a = j > 1 && (j - 2) % 8 < 6 && T < 114 ? max(on, 0.8) : on; line(c, q, rgba(WARM, 0.22 * a), 62 * k1); line(c, q, rgba(GOLD, 0.6 * a), 22 * k1); line(c, q, rgba('#fff4d6', 0.95 * a), 8 * k1);
        for (const e of [since(T), since(T) + 1.45]) { const w = e * 1500 - START[j]; if (w < 0 || w > L[L.length - 1][2]) continue; const i = L.findIndex(p => p[2] >= w), p = P.proj(at(L[i][0], L[i][1])); if (p) { glow(c, p[0], p[1], 190 * k1, RED, 0.7 * on); glow(c, p[0], p[1], 70 * k1, '#ffe0c0', 0.8 * on); } } });
      const h = P.proj(at(165, 1140)); if (h) glow(c, h[0], h[1], 620 * k1 * (1 + 0.25 * hb(T)), RED, (0.3 + 0.6 * hb(T)) * on);
      for (const s of sides) { const q = P.proj(at(s * 420, 1300)); if (q) glow(c, q[0], q[1], 900 * k1 * (0.7 + 0.5 * b), '#9ff0e4', 0.5 * b * on); }
      for (let i = 0; i < 7; i++) { const a = rise(T, 113 + i * 0.3, 113.5 + i * 0.3), q = P.proj(at(0, 120 + i * 285)); if (q && a > 0) { glow(c, q[0], q[1], 230 * k1, WARM, 0.55 * a); glow(c, q[0], q[1], 72 * k1, '#fff2cc', a); } }
      for (const s of sides) { const q = P.proj(at(s * 1180, -430)); if (q) glow(c, q[0], q[1], 620 * k1, GOLD, 0.5); }
    });
    // Breath: mist sinks into the woods, and leaves them again, up to where we are.
    const outU = rise(T, 117.2, 121.9); for (let i = 0; i < some(70, 0.7); i++) { const s = i % 2 ? 1 : -1, x = s * (120 + 560 * noise(i + 3)), z = 620 + 1250 * noise(i + 30), y = lifted(x, z) + 30 + 420 * (1 - b) * noise(i + 8) * (T < 115 ? 0.4 : 0) + (T > 115 ? 3100 * outU * (0.55 + 0.6 * noise(i + 8)) : 0), q = P.proj([x * (1 - 0.45 * outU), y, z + (980 - z) * 0.5 * outU]); if (!q || q[2] < 60) continue; billow(c, fogPic[i % 3](), q[0], q[1], min(900, P.f / q[2] * (150 + 90 * noise(i + 5)) * (1 + outU)), (T < 115 ? 0.3 * (1 - b) : 0.15 * (1 - b) + 0.62 * min(1, outU * 3)) * on * unit((q[2] - 60) / 200), i); }
    const w = rise(T, 119.6, 121.8); if (w > 0) { c.fillStyle = rgba('#a9c6d0', w); c.fillRect(-X - 90, -Y - 90, 2 * X + 180, 2 * Y + 180); }
  }
  // ---- Which picture when. ----
  function inside(c, T, X, Y) {
    const q = T < 64 ? camF(T) : T < 83.4 ? camM(T) : T < 98.2 ? camT(T) : T < 104 ? camH2(T) : T < 110 ? camH3(T) : camB(T), sh = hb(T) * 1.2, P = aim([q[0], q[1] + sh, q[2]], q.slice(3));
    if (T < 64) forest(c, P, T, X, Y); else if (T < 83.4) mountain(c, P, T, X, Y); else if (T < 98.2) tower(c, P, T, X, Y); else if (T < 110) plain(c, P, T, X, Y); else whole(c, P, T, X, Y);
  }
  function frameAt(b, c0, T, X, Y) {
    const c = b; seen = { x0: -X - 4, y0: -Y - 4, x1: X + 4, y1: Y + 4, px: max(0.5, c.canvas.width / (2 * X)) };
    inside(c, T, X, Y);
  }
  const WORLD = [handM, mountM, floorM, stepsM, railM, handRiv, SLABS, PLAIN, wheatPic, ...snowPic, ...MAP.steps.map(f => () => { f(); return true; }), stoneMap], keyArt = lazy(() => drawing(root.SentaiKeys.renderKey('maskman', 'after'), 480, 1090)), FIRST0 = [keyArt], LASTLEN = END - ACT3;
  // ---- The page. A frame that throws is skipped, not the act; the canvases keep their scale. ----
  function play(stage, ms, t0, rate, frame, end) {
    let told = false; return stage.shoot(ms, (b, c, t) => { const T = t0 + t * rate; b.save(); c.save(); try { frame(b, c, T); } catch (e) { for (const x of [b, c]) { for (let i = 0; i < 64; i++) x.restore(); x.save(); } if (!told) { told = true; root.console?.warn?.('Maskman: skipped a frame', T.toFixed(2), e); } return; } b.restore(); c.restore(); root.SentaiKeyTurnKit.canvas.cover(T > 1.1 && T < END - 1.6); }, end);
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
  const FIRST = FIRST0;
  const READY = [...FIRST, ...fogPic, ...TREES, ...FERNS, ...WORLD];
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
