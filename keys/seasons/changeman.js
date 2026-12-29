// Changeman (1985) · Fault Command. The scenes rebuilt by Claude on the modelled kit (2026-12-25), on ChatGPT's story: a military
// airfield, a drill from the stars, and an Earth that fights back. The five cracks of the key's crest are painted on the runway
// before they open in it. The drill goes down after the Earth's heart; under the field stands a wheel with five guardians, and
// they run it backwards with the two shoulder bearings (part 6) as its gears. Up on the field the robot turns those shoulders and
// the ground itself closes on the drill, five slabs of runway like the jaws of a chuck.
// One clock T runs through the three acts. World units: x east, y up, z north, 40 to a metre; the field is y = 0 and the middle
// of the crest is the origin. Under ground the same x and z, with the wheel's floor at y = 0 of its own.
(function (root) {
  'use strict';
  const { themes, pageLayer, svgEl, lerp, clamp, mix: tint } = root.SentaiKeyTurnKit;
  const { tau, rise, noise, line, poly, disc, fade, glow, theatre, frac, rgba, light, deep, space, model } = root.SentaiKeyTurnKit.canvas;
  const { aim, depthKey, farPoint, face: flat, seg } = space;
  const { mats, mat, lamps, lathe: lathe0, ball: ball0, tube: tube0, plate: plate0, block: block0, loft, surface, join, move, over, details, texture, fbm, faces: facesOf, paint, puff, billow, robot, robotLook, solidsOf, turn, beams, vec, drawing, sheet } = model;
  const { sin, cos, PI, min, max, floor, hypot, abs, atan2, pow, round, sqrt, sign } = Math;
  const { add, sub, dot, cross, norm, mix: mid, app, mul } = vec;
  const white = '#ffffff', black = '#000000', sides = [-1, 1], deg = PI / 180;
  // The five, in the order the key's crest has them from the top round: dragon, griffin, pegasus, mermaid, phoenix.
  const FIVE = ['#ff4a34', '#a48cff', '#36a0ff', '#f2f6ff', '#ff66ac'], ARMS = [-95, -30, 35, 145, 210].map(a => -a * deg);
  const ACT2 = 52, ACT3 = 116, END = 168;
  const range = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  // ---- The part of the stage that will be seen, so nothing out of sight costs anything (kit: faces(…, { lean })). ----
  let seen1 = { x0: -800, y0: -500, x1: 800, y1: 500, px: 1 };
  // On a phone the models come in a light set: the same shapes and movements with fewer faces (kit: canvas.lightSet).
  const LITE = root.SentaiKeyTurnKit.canvas.lightSet(), less = (n, least, k = 0.6) => LITE ? min(n, max(least, round(n * k))) : n, bare = o => LITE ? { ...o, bevel: 0 } : o, some = (n, k = 0.5) => LITE ? round(n * k) : n;
  // The light set also draws surface detail only on what is near: past that it would be finer than a phone's pixels.
  const DET = LITE ? 0.5 : 1, faces = (c, P, M, pl, L, o) => { if (groundCut !== null) { const q = shorn(M, pl.at || [0, 0, 0], pl.R || turn(...(pl.turn || [0, 0, 0])), pl.scale || 1, groundCut); if (!q.F.length) return []; M = q; } return facesOf(c, P, M, pl, L, { ...o, lean: seen1 }); };
  let groundCut = null; // while something comes up out of the ground: the height under which it isn't drawn
  // A detail painter that comes up gently between px = t and 1.6 t, so nothing switches on as the camera nears it.
  const soft = (t, d) => (c, at, o) => { const a = clamp((o.px * DET - t) / (t * 0.6), 0, 1); if (a <= 0) return; c.save(); c.globalAlpha *= a; d(c, at, o); c.restore(); };
  const tube = (pts, r, n, m, o) => tube0(pts, r, less(n, 4), m, o), ball = (r, m, n = 14, rows = 8) => ball0(r, m, less(n, 6), less(rows, 4)), lathe = (p, n, m, o) => lathe0(p, less(n, 8), m, o), plate = (p, h, m, o) => plate0(p, h, m, bare(o)), block = (w, h, d, m, o) => block0(w, h, d, m, bare({ y: -h / 2, ...o })); // a kit block stands on y = 0; here it sits about its middle
  const box = (w, h, d, m, at, turn1, o) => move(block(w, h, d, m, o), { at, turn: turn1 });
  const without = name => !!root.SentaiKeyOff?.has(name);
  const lazy = f => { let v; return () => v ||= f(); };
  const hold = (t, a, b, c, d) => rise(t, a, b) * (1 - rise(t, c, d));
  const step = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const lay = (c, f, mode = 'lighter') => { c.save(); c.globalCompositeOperation = mode; f(); c.restore(); };
  const spot = (c, P, p, r, col, a) => { if (a <= 0.004) return; const q = P.proj(p); if (q && q[2] > 20) { a = min(1, a) * clamp((q[2] - 40) / (r * 0.8), 0, 1); if (a > 0.004) glow(c, q[0], q[1], min(1300, r * P.f / q[2]), col, a); } };
  const at3 = (p, R, s, v) => add(p, app(R, v), s);
  const shape = (c, q) => { c.beginPath(); for (let i = 0; i < q.length; i++) i ? c.lineTo(q[i][0], q[i][1]) : c.moveTo(q[i][0], q[i][1]); c.closePath(); };

  // ---- Cameras: a shot is [t, where, looking at, lens]; a smooth path runs through them (Catmull-Rom). ----
  function route(keys) {
    return t => {
      const n = keys.length; if (t <= keys[0][0]) return keys[0][1]; if (t >= keys[n - 1][0]) return keys[n - 1][1];
      let i = 0; while (t > keys[i + 1][0]) i++;
      const [t1, b] = keys[i], [t2, d] = keys[i + 1], [t0, a] = keys[i - 1] || [2 * t1 - t2, b], [t3, e] = keys[i + 2] || [2 * t2 - t1, d], h = t2 - t1, u = (t - t1) / h, u2 = u * u, u3 = u2 * u;
      return b.map((v, k) => { const m1 = i ? (d[k] - a[k]) / (t2 - t0) * h : 0, m2 = i < n - 2 ? (e[k] - v) / (t3 - t1) * h : 0; return (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * m1 + (3 * u2 - 2 * u3) * d[k] + (u3 - u2) * m2; });
    };
  }
  let vX = 800, vY = 500; const wide = () => vX > vY * 1.05;
  // A film is cut into takes, each with its own camera path. On a tall screen a shot may name its own lens (fifth value).
  const TALL = 1.36; // tall screens: how much closer the lens comes in, so the picture is filled
  const takes = list => {
    const A = list.map(([t0, keys, near = 45]) => [t0, near, route(keys.map(k => [k[0], [...k[1], ...k[2], k[3] || 720, (k[4] || (k[3] || 720) * 0.92) * TALL]]))]);
    return t => { let i = 0; while (i < A.length - 1 && t >= A[i + 1][0]) i++; const v = A[i][2](t); return aim(v.slice(0, 3), v.slice(3, 6), 0, { f: wide() ? v[6] : v[7], near: A[i][1] }); }; // near: how close things may come before they are cut (small only at the alarm post)
  };
  // A point in front of the camera (view space) back in the world.
  function unview(P, v) {
    const cy = cos(P.yaw), sy = sin(P.yaw), cp = cos(P.pitch), sp = sin(P.pitch), dy = v[1] * cp + v[2] * sp, z1 = -v[1] * sp + v[2] * cp;
    return [P.pos[0] + v[0] * cy + z1 * sy, P.pos[1] + dy, P.pos[2] - v[0] * sy + z1 * cy];
  }

  const lin3 = col => [1, 3, 5].map(i => pow(parseInt(col.slice(i, i + 2), 16) / 255, 2));
  const dye = (m, col, emit = m.emit) => { m.col = col; m.c = lin3(col); m.emit = emit; return m; }; // a material that changes as the scene plays
  // Details on some faces of a mesh: f(face, index) gives a painter or nothing. mark() gives faces their own material.
  const skin = (M, f) => { M.F.forEach((q, i) => { if (q.v.length === 4) { const d = f(i, q); if (d) q.d = d; } }); return M; };
  const mark = (M, f) => { M.F.forEach((q, i) => { const m = f(i, q); if (m) q.m = m; }); return M; };
  const wob = (T, s) => sin(T * 13 + s) * 0.6 + sin(T * 21 + s * 3) * 0.4;

  // ---- The light of the day. The sun goes down past the end of the runway at the start and comes up behind the camera in act 3. ----
  function sunAt(T) {
    let el, az, eve = T < ACT2;
    if (eve) { el = lerp(8, 2.2, T / ACT2); az = -38; } else { el = T < 130 ? lerp(-6.5, -3, clamp((T - ACT3) / 14, 0, 1)) : lerp(-3, 24, rise(T, 130, 154)); az = 214; }
    const e = el * deg, a = az * deg, low = 1 - rise(el, 3, 22), col = tint('#fff4de', eve ? '#ff9a52' : '#ffb868', low);
    return { el, az: a, e, dir: [cos(e) * sin(a), sin(e), cos(e) * cos(a)], col, power: rise(el, -3.5, 5) * (eve ? 1 : 0.95), day: rise(el, -3, 14) * (eve ? 0.62 : 1), eve, low };
  }
  function skyCols(S) {
    const night = ['#050a20', '#101d48', '#2a3a78', '#5a5a94'], dusk = ['#101d50', '#664c97', '#f37670', '#ffd07b'], dawn = ['#17306e', '#4a68b0', '#c79aa8', '#ffd09a'], day = ['#1557b8', '#3c8ee0', '#8ccbf4', '#e6f5ff'];
    const a = S.eve ? dusk : dawn, k1 = rise(S.el, -6.5, 0.5), k2 = S.eve ? 0 : rise(S.el, 3, 15);
    return night.map((c, i) => tint(tint(c, a[i], k1), day[i], k2));
  }
  function dayLight(P, S, pts = [], haze = [9000, 90000, 0.6]) {
    const cols = skyCols(S), d = S.dir;
    return beams(lamps({ sun: S.power > 0.01 ? { dir: norm([d[0], max(d[1], S.eve ? 0.34 : 0.16), d[2]]), col: S.col, power: (S.eve ? 1.5 : 1.15) * S.power } : null, amb: S.eve ? 0.74 : 0.62 - 0.04 * S.day, sky: tint(cols[1], cols[2], 0.4), ground: tint('#24262e', '#8f8f82', S.day), rim: cols[3], haze: [tint(cols[2], cols[1], S.eve ? 0.42 : 0.1), ...haze], points: pts }), P.pos);
  }
  // ---- Clouds: heaps with a flat foot, painted once for each light of the day and laid far off in the sky. ----
  const cloudPic = (seed, hi, m, lo) => texture(LITE ? 300 : 460, LITE ? 130 : 200, (c, w, h) => {
    const lumps = [], n = 90;
    for (let i = 0; i < n; i++) { const u = noise(i * 1.3 + seed), env = pow(sin(PI * clamp(u, 0.02, 0.98)), 0.8) * (0.55 + 0.45 * sin(u * 8 + seed) * sin(u * 3 + seed * 2)), y = sqrt(noise(i * 2.1 + seed)) * abs(env); lumps.push([w * (0.13 + 0.74 * u), h * (0.8 - 0.58 * y), h * (0.07 + 0.15 * noise(i + seed) * (1.1 - 0.6 * y)), y]); }
    lumps.sort((p, q) => q[3] - p[3]);
    for (const [x, y, r, k] of lumps) {
      const g = c.createRadialGradient(x - r * 0.2, y - r * 0.35, 0, x, y, r), top = tint(m, hi, clamp(0.2 + 1.1 * k, 0, 1));
      g.addColorStop(0, rgba(light(top, 0.25), 0.9)); g.addColorStop(0.5, rgba(top, 0.72)); g.addColorStop(1, rgba(tint(top, m, 0.5), 0));
      c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    c.globalCompositeOperation = 'source-atop'; c.fillStyle = fade(c, 0, h * 0.5, 0, h * 0.95, rgba(lo, 0), rgba(lo, 0.75)); c.fillRect(0, 0, w, h);
    c.globalCompositeOperation = 'destination-out'; c.fillStyle = fade(c, 0, h * 0.8, 0, h * 0.98, rgba(black, 0), rgba(black, 1)); c.fillRect(0, h * 0.8, w, h * 0.2);
  });
  const CLOUDS = lazy(() => [['#ffe6bc', '#e8a094', '#74608e'], ['#ffffff', '#e4edf6', '#a3bcd6'], ['#ffd9a0', '#e08674', '#62406e']].map(p => [0, 1, 2].map(i => cloudPic(i * 17 + 3, ...p))));
  const steams = lazy(() => [0, 1, 2].map(i => puff(i * 7 + 11, { hi: '#ffffff', mid: '#eef1f5', lo: '#aab6c6', from: [0.3, -1], size: 160 })));
  const smokes = lazy(() => [0, 1].map(i => puff(i * 7 + 31, { hi: '#6a5f66', mid: '#38323c', lo: '#141018', from: [0.4, -1], size: 144 })));
  const dusts = lazy(() => [0, 1, 2].map(i => puff(i * 9 + 51, { hi: '#ffe9cc', mid: '#d2b290', lo: '#8a6c60', from: [0.4, -1], size: 160 })));
  function skyDome(b, P, X, Y, S, T) {
    const cols = skyCols(S), h = P.horizon, W = X * 1.05, top = -Y * 1.05, bot = Y * 1.05, r = P.f / 720;
    b.fillStyle = fade(b, 0, min(h - 1100 * r, -10), 0, max(h, top + 1), cols[0], cols[1], cols[2]); b.fillRect(-W, top, 2 * W, bot - top);
    if (h < bot) { const far1 = tint(cols[3], cols[2], 0.35), low1 = tint(cols[2], cols[1], 0.75), y0 = max(top, h); b.fillStyle = fade(b, 0, h, 0, h + 420 * r, far1, tint(far1, low1, 0.7), low1); b.fillRect(-W, y0, 2 * W, bot - y0); }
    if (h <= top) return;
    const night = 1 - rise(S.el, -6, 0);
    if (night > 0.02) for (let i = 0; i < some(170); i++) { const q = farPoint(P, noise(i) * tau, 0.05 + 1.35 * noise(i + 9)); if (q && abs(q[0]) < W && q[1] < min(h - 30, bot)) disc(b, q[0], q[1], 0.7 + 1.6 * noise(i + 4), rgba(white, night * (0.3 + 0.6 * noise(i + 5)))); }
    const air = b.createLinearGradient(0, h - 260 * r, 0, h); air.addColorStop(0, rgba(cols[3], 0)); air.addColorStop(0.6, rgba(cols[3], 0.55)); air.addColorStop(1, rgba(cols[3], 0.98)); b.fillStyle = air; b.fillRect(-W, h - 260 * r, 2 * W, 260 * r + 4);
    const s = farPoint(P, S.az, S.e), ga = clamp((S.el + 8) / 9, 0, 1);
    if (s) { lay(b, () => { glow(b, s[0], s[1], 1150, tint(S.col, '#ff7a4a', 0.4 * S.low), 0.4 * ga); glow(b, s[0], s[1], 380, tint(S.col, white, 0.3), 0.55 * ga); }); if (S.el > -3) { glow(b, s[0], s[1], 120 * r, white, 0.8); disc(b, s[0], s[1], 46 * r, tint(S.col, white, 0.78)); } }
    const pic = CLOUDS(), n = 15, k2 = S.eve ? 0 : rise(S.el, 3, 15), dim = 0.3 + 0.7 * rise(S.el, -7, 0);
    for (let i = 0; i < n; i++) {
      const near = i % 3 === 0, el = near ? 13 + 12 * noise(i + 3) : 4.5 + 5 * noise(i + 3), q = farPoint(P, (i * 360 / n + 14 * noise(i) + T * 0.1) * deg, el * deg); if (!q) continue;
      const w = (near ? 560 : 340) * (0.75 + 0.6 * noise(i + 8)) * r, hh = w * 0.4; if (abs(q[0]) > W + w || q[1] < top - hh) continue;
      for (const [set, a] of [[S.eve ? 2 : 0, 1 - k2], [1, k2]]) if (a > 0.02) { b.globalAlpha = a * dim * (near ? 0.95 : 0.8); b.drawImage(pic[set][i % 3], q[0] - w / 2, q[1] - hh * 0.8, w, hh); }
    }
    b.globalAlpha = 1;
  }
  // Sparks: each a short streak along its own way, white hot, then orange, then out.
  function sparks(c, P, from, T, n, o = {}) {
    if ((o.a ?? 1) < 0.02) return;
    lay(c, () => { for (let i = 0; i < n; i++) { const life = (o.life || 1.1) * (0.6 + 0.8 * noise(i + 3)), t = frac(T / life + noise(i)) * life, a = noise(i + 7) * tau, sp = (o.speed || 260) * (0.3 + noise(i + 9)), v = [cos(a) * sp + (o.drift?.[0] || 0), (o.up || 160) * (0.3 + noise(i + 1)), sin(a) * sp + (o.drift?.[2] || 0)], at = u => add(from, [v[0] * u, v[1] * u - 480 * u * u, v[2] * u]), p = at(t); if (p[1] < (o.floor ?? -1e9)) continue; const q = P.proj(p), z = P.proj(at(max(0, t - 0.05))); if (!q || !z) continue; const k = 1 - t / life, r = clamp((o.size || 6) * P.f / q[2] * (0.5 + 0.8 * noise(i + 11)), 0.7, 5); line(c, [z, q], rgba(k > 0.6 ? '#fff6d0' : k > 0.3 ? '#ffbe50' : '#ff6a20', min(1, k * 1.5) * (o.a ?? 1)), r); } });
  }
  // A beam (out: a searchlight that thins away) drawn as light coming to a point: a broad pale cone, a narrower one in it, and dust that rides it.
  function cone(c, P, a, z, ra, rz, col, k, T, n = 40, out = false) {
    if (k <= 0.01) return; const va = P.view(a), vz = P.view(z); if (va[2] < 20 || vz[2] < 20) return; const A = P.screen(va), Z = P.screen(vz), dx = Z[0] - A[0], dy = Z[1] - A[1], l = hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, wa = ra * P.f / va[2], wz = rz * P.f / vz[2];
    lay(c, () => {
      for (const [w, al] of [[1, 0.12], [0.72, 0.13], [0.46, 0.15], [0.2, 0.22]]) { const g = c.createLinearGradient(A[0], A[1], Z[0], Z[1]); if (out) { g.addColorStop(0, rgba(col, al * 1.6 * k)); g.addColorStop(0.4, rgba(col, al * 0.6 * k)); g.addColorStop(1, rgba(col, 0)); } else { g.addColorStop(0, rgba(col, al * 0.55 * k)); g.addColorStop(1, rgba(tint(col, white, 0.4), al * 1.5 * k)); } shape(c, [[A[0] + nx * wa * w, A[1] + ny * wa * w], [Z[0] + nx * wz * w, Z[1] + ny * wz * w], [Z[0] - nx * wz * w, Z[1] - ny * wz * w], [A[0] - nx * wa * w, A[1] - ny * wa * w]]); c.fillStyle = g; c.fill(); }
      for (let i = 0; i < some(n); i++) { const u = frac(T * (0.1 + 0.12 * noise(i)) + noise(i + 3)), w = lerp(wa, wz, u) * 1.6 * (noise(i + 5) - 0.5), x = lerp(A[0], Z[0], u) + nx * w, y = lerp(A[1], Z[1], u) + ny * w; disc(c, x, y, 0.8 + 1.8 * noise(i + 7), rgba('#fff4d0', 0.6 * k * sin(u * PI))); }
    });
  }
  function motes(c, P, T, n, col, a) {
    lay(c, () => { for (let i = 0; i < n; i++) { const p = add(P.pos, [(noise(i) - 0.5) * 1600 + 40 * sin(T * 0.3 + i), (noise(i + 2) - 0.5) * 900 + 30 * sin(T * 0.4 + i * 2), 260 + noise(i + 4) * 1500]), v = P.view(p); if (v[2] < 160) continue; const q = P.screen(v); disc(c, q[0], q[1], clamp(4 * P.f / v[2], 0.6, 2.4), rgba(col, a * (0.25 + 0.4 * noise(i + 6)))); } });
  }
  // Smoke or dust that rolls out from a point along the ground (or up), a few big puffs, sorted with the scene.
  function dustRing(items, b, P, at, u, r, size, a, pics = dusts(), n = 22, up = 0.16) {
    if (a <= 0.01 || u <= 0) return; a *= min(1, u / 0.12);
    for (let i = 0; i < some(n, 0.62); i++) { const an = (i + noise(i)) * tau / some(n, 0.62), rr = r * u * (0.55 + 0.6 * noise(i + 3)), y = r * up * (0.25 + noise(i + 5)) * sqrt(u), p = add(at, [cos(an) * rr, y, sin(an) * rr]), q = P.proj(p); if (!q) continue; const R = min(900, size * (0.6 + 0.7 * u) * (0.7 + 0.6 * noise(i + 7)) * P.f / q[2]); if (abs(q[0]) - R > vX || abs(q[1]) - R > vY) continue; items.push({ d: depthKey(P, p) - size * 0.4, draw: () => billow(b, pics[i % pics.length], q[0], q[1], R, a * (0.75 + 0.25 * noise(i + 9)), i + u * 0.5) }); }
  }
  // Big broken pieces thrown from a point: [age in seconds]. Few and large, each a real lump.
  const lump = lazy(() => range(4, i => { const M = ball0(1, mats.matte(['#8b8d92', '#6d6660', '#5a5048', '#9a9ca0'][i]), 6, 4); M.V = M.V.map((v, j) => mul3(v, 0.7 + 0.55 * noise(j * 3 + i * 40))); M.F.forEach(f => { if (f.N) { f.n = norm(f.N.reduce((s, q) => add(s, q))); delete f.N; } }); M.V = M.V.map(v => [v[0], v[1] * 0.62, v[2]]); return M; }));
  function mul3(v, k) { return [v[0] * k, v[1] * k, v[2] * k]; }
  function thrown(items, b, P, B, at, t, n, o = {}) {
    if (t < 0 || t > (o.life || 3.2)) return;
    for (let i = 0; i < n; i++) { const an = noise(i + (o.seed || 0)) * tau, v = (o.speed || 900) * (0.4 + 0.8 * noise(i + 4)), up = (o.up || 1500) * (0.5 + 0.7 * noise(i + 6)), g = o.g || 1100, y = at[1] + up * t - g * t * t, p = [at[0] + cos(an) * v * t, max(o.floor ?? 0, y), at[2] + sin(an) * v * t], stop = y < (o.floor ?? 0) - 400; if (stop) continue;
      items.push({ d: depthKey(P, p), draw: () => paint(faces(b, P, lump()[i % 4], { at: p, turn: [t * (2 + i % 3), i, t * (1 + i % 4)], scale: (o.size || 90) * (0.5 + noise(i + 8)) * rise(t, 0, 0.18) }, null, { beams: B, alpha: 1 - rise(t, (o.life || 3.2) * 0.8, o.life || 3.2) })) }); }
  }

  // ================= The field: a runway in a mountain valley, with the crest painted where the taxiways cross. =================
  const PR = 2600, RW = 800, THICK = 460;
  const mt = (c, o) => mats.matte(c, { wrap: 0.32, ...o });
  // How the five cracks run: a jagged line for each arm, the same line in the paint, in the slabs' broken edges and in the ground beyond.
  const KNOT = [0, 200, 480, 860, 1230, 1560, 1690, 2010, 2340, PR, 3100, 3700, 4400, 5200, 6100, 7100];
  const jag = lazy(() => ARMS.map((_, i) => KNOT.map((r, k) => k ? (noise(i * 31 + k * 7) - 0.5) * (r < 300 ? 90 : 190) * (k % 2 ? 1 : -1) * 1.25 : 0)));
  function crackAt(i, r) { let k = 0; while (k < KNOT.length - 2 && KNOT[k + 1] < r) k++; const j = jag()[i], off = lerp(j[k], j[k + 1], clamp((r - KNOT[k]) / (KNOT[k + 1] - KNOT[k]), 0, 1)); return ARMS[i] + off / max(r, 120); }
  const pol = (r, a, y = 0) => [cos(a) * r, y, sin(a) * r];
  const nextArm = i => i < 4 ? ARMS[i + 1] : ARMS[0] - tau;
  const BIS = ARMS.map((a, i) => (a + nextArm(i)) / 2);
  // Marks in concrete: joints, hairline cracks, tyre rubber, grit. Drawn on near faces only.
  const jointed = (s, cols = 2, rows = 2) => soft(50, (c, at, o) => {
    const w = clamp(o.px * 0.005, 0.7, 2.8);
    for (let j = 0; j <= rows; j++) { line(c, [at(0, j / rows), at(1, j / rows)], rgba(black, 0.3), w); line(c, [at(0, min(1, j / rows + 0.012)), at(1, min(1, j / rows + 0.012))], rgba(white, 0.12), w * 0.8); }
    for (let i = 1; i < cols; i++) line(c, [at(i / cols, 0), at(i / cols, 1)], rgba(black, 0.26), w);
    for (let j = 0; j < 3; j++) { let u = noise(s + j), v = noise(s + j + 20); const pts = [at(u, v)]; for (let i = 0; i < 4; i++) { u = clamp(u + 0.09 * (noise(s + j * 9 + i) - 0.4), 0, 1); v = clamp(v + 0.12 * (noise(s + j * 5 + i + 40) - 0.5), 0, 1); pts.push(at(u, v)); } line(c, pts, rgba(black, 0.28), w * 0.8); }
    for (let i = 0; i < 7; i++) { const p = at(noise(s + i * 3 + 60), noise(s + i * 3 + 61)); disc(c, p[0], p[1], w * (0.7 + noise(s + i)), rgba(i % 2 ? black : white, 0.2)); }
  });
  const seams = s => soft(80, (c, at, o) => { const w = clamp(o.px * 0.004, 0.8, 2.4); for (let j = 0; j < 4; j++) { const v = (j + 0.3 + 0.6 * noise(s + j)) / 4, pts = range(6, i => at(i / 5, clamp(v + 0.09 * (noise(s + j * 7 + i) - 0.5), 0, 1))); line(c, pts, rgba(black, 0.2), w); } });

  // ---- The five slabs of the crest. Each is a wedge of the painted hardstand with its own thickness: concrete, gravel, clay, rock. ----
  // Quartered inlays belong to the moving concrete, including when a slab
  // tilts nearly vertical. u runs outwards along the fracture.
  function runwayInlay(seed,r,edge,side) {
    const joints=jointed(seed,2,2);
    const trim=soft(18,(c,p,o)=>{
      const gold=o.ink('#ffd285',.92), dark='#090b1e90';
      if(edge>=0) {
        bandOf(c,p,0,0,1,1,wash(c,p(.5,0),p(.5,1),'#fefced56','#f6e8ac08','#080d2b49'));
        bandOf(c,p,0,side?.02:.80,1,.18,dark);
        bandOf(c,p,0,side?.02:.9,1,.075,gold);
      } else if (r>1690) {
        if(r<2010) {
          bandOf(c,p,.02,0,.82,1,dark);
          bandOf(c,p,.05,0,.05,1,gold);
          for(const v of [.05,.38,.71]) bandOf(c,p,.22,v,.5,.08,o.ink('#efecdb',.72));
        } else if(r>2340) {
          bandOf(c,p,.04,0,.96,1,dark);
          bandOf(c,p,.3,0,.26,1,gold);
        }
      } else if(r>200) {
        bandOf(c,p,0,0,1,1,wash(c,p(.1,0),p(.9,1),'#8ac9e94a','#061a3b2c'));
        line(c,[p(.01,0),p(.01,1),p(1,1)],'#cbffdf75',clamp(o.px*.014,.6,3));
      }
    });
    return (c,p,o)=>{joints(c,p,o); trim(c,p,o);};
  }
  const canvasSack=soft(21,(c,p,o)=>{
    bandOf(c,p,0,0,1,1,wash(c,p(0,0),p(.2,1),'#26180736','#e0c58c12','#2718273e'));
    const w=clamp(o.px*.02,.5,1.8);
    line(c,[p(0,.2),p(.55,.14),p(1,.2)],'#eed5a753',w);
    for(const u of [.13,.49,.84]) line(c,[p(u,.2),p(u+.08,.7)],'#21132054',w);
  });
  const ribSteel=soft(22,(c,p,o)=>{
    bandOf(c,p,0,0,1,1,wash(c,p(.45,0),p(.45,1),'#18263699','#aff6ff5a','#00091c5a','#fcf4d669','#0a1528a0'));
    const w=clamp(o.px*.013,.6,3);
    for (const x of [.095,.86]) {
      bandOf(c,p,x,0,.053,1,'#0911238e');
      line(c,[p(x,0),p(x,1)],'#f1f8fc98',w);
    }
  });

  const CREST = lazy(() => ({ conc: ['#8b919a', '#838993', '#949aa2'].map(c => mt(c)), sea: ['#2f74ba', '#2a6bb0', '#357ec6'].map(c => mt(c, { spec: 0.08 })), land: ['#4d9c62', '#459159', '#58a86c'].map(c => mt(c)), ring: mt('#eef0ea'), five: ['#e8432f', '#4b4660', '#2f86f0', '#f3f5fc', '#f563a6'].map(c => mt(c, { spec: 0.1 })), top: mt('#9aa0a8'), gravel: mt('#7d7468'), clay: mt('#8d5a3e'), rock: ['#5b5058', '#514752'].map(c => mt(c)), keel: mt('#443c48') }));
  const RADS = [0, 200, 480, 860, 1230, 1560, 1690, 2010, 2340, PR];
  const rayHalf = r => r < 480 ? 26 : r < 1230 ? lerp(40, 215, (r - 480) / 750) : lerp(215, 12, clamp((r - 1230) / 1240, 0, 1)); // half the width of a painted ray
  const slabMesh = range(5, i => lazy(() => {
    const K = CREST(), V = [], F = [], j2 = (i + 1) % 5, a1 = r => crackAt(i, r), a0 = r => crackAt(j2, r) - (i === 4 ? tau : 0), wide1 = ARMS[i] - nextArm(i) > 1.5, inner = LITE ? (wide1 ? 5 : 3) : (wide1 ? 6 : 4), n = inner + 2, pick = (l, s) => l[floor(noise(s) * l.length)];
    const ang = (r, k) => { const lo = a0(r), hi = a1(r), h = rayHalf(r) / max(r, 60), w = min(h, (hi - lo) * 0.3); return k === 0 ? lo : k === n ? hi : lerp(lo + w, hi - w, (k - 1) / inner); };
    for (const r of RADS) for (let k = 0; k <= n; k++) V.push(pol(max(r, 3), ang(r, k)));
    const id = (j, k) => j * (n + 1) + k, up = [0, 1, 0];
    for (let j = 0; j < RADS.length - 1; j++) for (let k = 0; k < n; k++) {
      const r = (RADS[j] + RADS[j + 1]) / 2, a = (ang(r, k) + ang(r, k + 1)) / 2, s = i * 50 + j * 7 + k, edge = k === 0 ? j2 : k === n - 1 ? i : -1; let m;
      if (r < 200) m = K.ring; else if (edge >= 0 && r > 200 && r < 2480) m = K.five[edge]; else if (r < 1560) m = fbm(cos(a) * r / 520 + 9, sin(a) * r / 520 + 5, 3) > 0.53 ? pick(K.land, s) : pick(K.sea, s); else if (r < 1690) m = K.ring; else m = pick(K.conc, s);
      F.push({ v: [id(j, k), id(j + 1, k), id(j + 1, k + 1), id(j, k + 1)], n: up, m, d: runwayInlay(s,r,edge,edge===i) });
    }
    // The broken sides, layer by layer, and the round outer edge.
    const LAY = [[0, 70, () => K.top], [70, 130, () => K.gravel], [130, 270, () => K.clay], [270, THICK, s => K.rock[s % 2]]], wall = (pts, s0, flip) => {
      LAY.forEach(([y0, y1, m], l) => { const rows = [y0, y1].map((y, e) => pts.map((p, q) => { const b = (l * 2 + e) ? 26 * (noise(s0 + q * 3 + (l + e) * 11) - 0.5) * 2 : 0, k = 1 - (y / THICK) * 0.05; V.push([p[0] * k + b, -y, p[2] * k + b]); return V.length - 1; }));
        for (let q = 0; q < pts.length - 1; q++) { let v = [rows[1][q], rows[1][q + 1], rows[0][q + 1], rows[0][q]]; if (flip) v = [v[1], v[0], v[3], v[2]]; F.push({ v, n: norm(cross(sub(V[v[2]], V[v[1]]), sub(V[v[0]], V[v[1]]))), m: m(q), d: l === 3 ? seams(s0 + q) : null }); } });
    };
    wall(RADS.map((r, j) => V[id(j, 0)]), i * 90 + 1, false); wall(RADS.map((r, j) => V[id(j, n)]), i * 90 + 40, true); wall(range(n + 1, k => V[id(RADS.length - 1, k)]), i * 90 + 70, false);
    // The rough underside.
    const cen = pol(1500, BIS[i], -THICK - 330), c0 = V.push(cen) - 1, rim = [...RADS.map((r, j) => [r, 0]), ...range(n - 1, k => [PR, k + 1]), ...RADS.map((r, j) => [r, n]).reverse()].map(([r, k]) => { const p = pol(max(r, 3), ang(r, k)); V.push([p[0] * 0.95, -THICK, p[2] * 0.95]); return V.length - 1; });
    rim.forEach((v, q) => { const w = rim[(q + 1) % rim.length], nn = norm(cross(sub(V[w], V[v]), sub(cen, V[v]))); F.push({ v: nn[1] > 0 ? [w, v, c0] : [v, w, c0], n: nn[1] > 0 ? mul3(nn, -1) : nn, m: K.keel }); });
    for (const f of F) { const q = f.v.map(x => V[x]), a = cross(sub(q[1], q[0]), sub(q[2], q[0])); if (dot(a, f.n) > 0) f.v = [...f.v].reverse(); }
    return { V, F };
  }));
  // Where a slab lies: slid out by g, lifted by y, its inner tip raised by angle f about its outer edge, and rolled a little by w.
  function slabPlace(i, { g = 0, y = 0, f = 0 }) {
    const b = BIS[i], u = [cos(b), 0, sin(b)], k = [-sin(b), 0, cos(b)], cf = cos(f), sf = sin(f), H = mul3(u, PR);
    const R = [cf + k[0] * k[0] * (1 - cf), -k[2] * sf, k[0] * k[2] * (1 - cf), k[2] * sf, cf, -k[0] * sf, k[2] * k[0] * (1 - cf), k[0] * sf, cf + k[2] * k[2] * (1 - cf)];
    const tip = app(R, mul3(u, -1)), RR = tip[1] < 0 && f > 0 ? [R[0], -R[1], R[2], -R[3], R[4], -R[5], R[6], -R[7], R[8]] : R;
    return { at: add(add(sub(H, app(RR, H)), mul3(u, g)), [0, y, 0]), R: RR };
  }
  // The faces of a slab as it lies now, all of them or only those that stand above the ground.
  function slabFaces(b, P, i, pl, O, above) {
    const M = slabMesh[i](); if (!above) return faces(b, P, M, pl, null, O);
    const F = M.F.filter(f => { let y = 0, r = 0; for (const k of f.v) { const w = app(pl.R, M.V[k]), x = pl.at[0] + w[0], z = pl.at[2] + w[2]; y += (pl.at[1] + w[1]) / f.v.length; r += hypot(x, z) / f.v.length; } return y > -12 && (above === 1 || y > 24 || r > PR - 20); });
    return F.length ? faces(b, P, { V: M.V, F, ball: M.ball }, pl, null, O) : [];
  }
  // The pit under them.
  const pitMesh = lazy(() => { const K = [mt('#2c2634'), mt('#3a2c34'), mt('#262433'), mt('#402f30')], M = surface((u, v) => { const a = -u * tau, r = (PR - 60 - 700 * v) * (0.93 + 0.12 * noise(round(u * 20) % 20 + round(v * 6) * 21)); return [cos(a) * r, -THICK * 0.5 - v * 6500, sin(a) * r]; }, 20, 6, (u, v) => K[floor(noise(u * 97 + v * 31) * 4)], { seam: true });
    M.F.forEach((f, i) => { const q = f.v.map(k => M.V[k]), into = [-q[0][0], 0, -q[0][2]]; if (dot(cross(sub(q[1], q[0]), sub(q[2], q[0])), into) > 0) { f.v = [...f.v].reverse(); f.N = [...f.N].reverse(); } if (dot(f.N[0], into) < 0) f.N = f.N.map(n => mul3(n, -1)); f.d = seams(i); });
    const v0 = M.V.length; for (let k = 0; k < 20; k++) M.V.push(pol(2300, k / 20 * tau, -6600)); M.F.push({ v: range(20, k => v0 + k), n: [0, 1, 0], m: mats.glow('#6a3a1c', { emit: 0.8 }) }); const fl = M.F[M.F.length - 1], q = fl.v.map(k => M.V[k]); if (cross(sub(q[1], q[0]), sub(q[2], q[0]))[1] > 0) fl.v.reverse();
    return M; });
  // The crack of arm i as a list of points, from r0 out to r1, side s and half width w(r).
  const crackLine = (i, r0, r1, y = 4) => { const out = [pol(r0, crackAt(i, max(r0, 1)), y)]; for (const r of KNOT) if (r > r0 && r < r1) out.push(pol(r, crackAt(i, r), y)); out.push(pol(r1, crackAt(i, r1), y)); return out; };
  // A crack drawn on flat ground: a dark cut with a coloured light in it. half(r) is half its width.
  function crackOn(b, c, P, i, r0, r1, half, glowK, y = 5) {
    if (r1 <= r0 + 1) return; const rs = [r0, ...KNOT.filter(r => r > r0 && r < r1), r1], L = [], R = [];
    for (const r of rs) { const a = crackAt(i, max(r, 1)), p = pol(r, a, y), w = half(r), n = [-sin(a), 0, cos(a)]; L.push(add(p, n, w)); R.push(add(p, n, -w)); }
    const col = FIVE[i], hot = i === 1 ? '#c9b8ff' : i === 3 ? '#f4fbff' : tint(col, white, 0.45);
    for (let k = 0; k < rs.length - 1; k++) { const q = flat(b, P, [L[k], L[k + 1], R[k + 1], R[k]], '#0c0912'); if (q && glowK > 0.02) { flat(b, P, [mid(L[k], R[k], 0.16), mid(L[k + 1], R[k + 1], 0.16), mid(L[k + 1], R[k + 1], 0.84), mid(L[k], R[k], 0.84)], rgba(i === 1 ? '#7a5cff' : i === 3 ? '#8fcdea' : col, min(1, 0.95 * glowK + 0.1))); flat(b, P, [mid(L[k], R[k], 0.38), mid(L[k + 1], R[k + 1], 0.38), mid(L[k + 1], R[k + 1], 0.62), mid(L[k], R[k], 0.62)], rgba(hot, 0.95 * glowK)); } }
    if (glowK > 0.02) for (let k = 0; k < rs.length; k++) spot(b, P, mid(L[k], R[k], 0.5), 190 + half(rs[k]) * 2.6, col, 0.5 * glowK);
  }

  const wash = (c,a,b,...cols) => fade(c,a[0],a[1],b[0],b[1],...cols);
  const bandOf = (c,p,x,y,w,h,ink) => poly(c,[p(x,y),p(x+w,y),p(x+w,y+h),p(x,y+h)],ink);
  const circle = (c,x,y,r,ink,w) => {
    c.beginPath(); c.arc(x,y,r,0,tau); c.strokeStyle=ink; c.lineWidth=w; c.stroke();
  };
  const pool = (c,x,y,r,...colors) => {
    const g=c.createRadialGradient(x,y,0,x,y,r);
    colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));
    return g;
  };
  // The far peaks surround the whole valley. Trace their watersheds once in
  // three lights, keeping the same skyline and the same snow gullies at dawn.
  function peaks(sky, rock, snow, ice, haze, shade, trees) {
    return texture(2048,320,(c,w,h)=>{
      const period = (x,n,seed) => {
        const t = x*n/w, i = floor(t);
        return lerp(noise(i%n+seed),noise((i+1)%n+seed),t-i)-.5;
      };
      const ridge = (x,k) => {
        const s = 131*k+17;
        let u = 0;
        for (let j=0;j<7;j++) u += period(x,(9+k*2)<<j,s+j*113)*(.61**j);
        return [124,145,189,222,242][k]+[76,111,60,34,15][k]*u+(18-4*k)*sin(x*tau*3/w);
      };
      for (let j=0;j<5;j++) {
        const points=range(w+1,x=>[x,ridge(x,j)]);
        const base=[sky,rock,shade,trees,shade][j], bright=[snow,snow,ice,haze,trees][j];
        c.save();
        shape(c,[[0,h],...points,[w,h]]); c.clip();
        c.fillStyle=fade(c,0,66+j*39,0,261+j*8,base,base,j===4?trees:haze);
        c.fillRect(0,0,w,h);
        for (let x=0;x<w;x+=2) {
          const y=points[x][1], seed=x+j*37;
          const angle=points[(x+10)%w][1]-points[(x+w-10)%w][1], sun=angle<0;
          const run=30+noise(seed+5)*56, dx=(sun?-1:1)*(17+noise(seed+3)*40);
          // A long wash down one face and shorter broken snow strokes along its edge.
          const k = noise(seed+41);
          c.globalAlpha=(sun?.34:.21)*(j>1?.45:1);
          poly(c,[[x,y-4],[x+4,y-3],[x+dx*.34+7,y+run*.39],[x+dx,y+run],[x+dx*.3,y+run*.42]],sun?bright:shade);
          if (j<2) {
            const m=(sun?.97:.46)*clamp((183-y)/56,.05,1), l=m*run*(.2+.8*k);
            c.globalAlpha=.72;
            poly(c,[[x,y-3],[x+3,y-2],[x+dx*m*.2+3,y+.26*l],[x+dx*m*.68,y+l],[x+dx*m*.14,y+.3*l]],sun?snow:ice);
            c.globalAlpha=.56;
            line(c,[[x+dx*.46,y+run*.59],[x+dx*.6,y+run*.76]],sun?ice:rock,1);
          }
        }
        c.restore();
        if (j>1) {
          c.fillStyle=base;
          c.beginPath();
          for (let x=0;x<w;x+=2) {
            const y=points[x][1], t=(1+5*noise(x*7+j))*(j-1);
            c.moveTo(x-2,y+4); c.lineTo(x,y-t); c.lineTo(x+2,y+4);
          }
          c.fill();
        }
      }
      c.fillStyle=fade(c,0,149,0,h,rgba(haze,0),rgba(haze,.16),rgba(haze,.56));
      c.fillRect(0,149,w,h-149);
    });
  }
  const evening = lazy(()=>peaks('#cf726e','#854665','#ffe6a8','#ea8b78','#e69a73','#402b54','#241e38'));
  const morning = lazy(()=>peaks('#8fb1d8','#44629a','#fffdeb','#b7ddff','#b7e1ee','#26547a','#193649'));
  const nightfall = lazy(()=>peaks('#393e73','#242b5d','#9892bc','#494e91','#656298','#191f42','#101734'));
  function horizon(c,P,S) {
    const n=LITE?32:40, day=S.eve ? 0 : rise(S.el,-4,13);
    const layers=S.eve ? [[evening,1]] : day>=1 ? [[morning,1]] : [[nightfall,1],[morning,day]];
    // Project a cylinder behind the rolling 3D foothills. Its base is buried.
    const edge = i=>pol(41500, i*tau/n), arc=n/2;
    for (let i=0;i<n;i++) {
      const a=edge(i), d=edge(i+1);
      const pts=[a,d,add(d,[0,18900,0]),add(a,[0,18900,0])];
      const q=pts.map(P.view);
      if (q.every(v=>v[2]<P.near) || sides.some(t=>q.every(v=>t*v[0]*P.f>v[2]*(vX+6))) ||
          q.every(v=>v[1]*P.f>v[2]*(vY+6)) || q.every(v=>v[1]*P.f<-v[2]*(vY+6))) continue;
      for (const [picture,alpha] of layers) {
        if (alpha<.003) continue;
        const pic=picture(), w=pic.width/arc;
        c.globalAlpha=alpha;
        model.pin(c,P,pts,pic,{nu:LITE?1:2,nv:LITE?2:3,steady:true,part:[i%arc*w,0,w,pic.height]});
      }
    }
    c.globalAlpha=1;
  }
  const firs=lazy(()=>range(3,k=>texture(96,200,(c,w,h)=>{
    c.fillStyle='#291e27'; c.fillRect(45,20,6,180);
    for (let i=0;i<130;i++) {
      const a=i*17+k, y=178-i*1.32, s=i%2?1:-1, l=(.5+.49*noise(a))*y*.22+1;
      const col=['#172435','#1c4141','#315a44','#456849'][floor(noise(a+20)*4)];
      poly(c,[[48,y-19],[48+s*l*.55,y-4],[48+s*l,y+11],[48+s*l*.4,y+6],[48,y+7]],col);
      line(c,[[48,y-16],[48+s*l,y+11]],'#b7d58a58',1);
    }
  })));
  function fir(c,P,at,k,s,S) {
    const base=P.proj(at), top=P.proj(add(at,[0,(340+92*k)*s,0]));
    if (!base || !top) return;
    const w=(325+90*k)*s*P.f/base[2], h=max(w*.32,base[1]-top[1]);
    if (w<2 || abs(base[0])>vX+w || base[1]<-vY-w || base[1]-h>vY+w) return;
    c.save(); c.translate(base[0],base[1]);
    c.globalAlpha=.25; c.fillStyle='#09132d'; c.beginPath(); c.ellipse(0,0,w*.52,w*.13,0,0,tau); c.fill();
    c.globalAlpha=.8+S.day*.15; c.transform(1,0,(base[0]-top[0])/max(2,h),1,0,0);
    c.drawImage(firs()[k],-w*.25,-h,w*.5,h); c.restore();
  }
  const concrete = (seed, runway) => soft(40,(c,p,o)=>{
    const shade='#0813295e', lineW=clamp(o.px*.005,.5,3.5);
    bandOf(c,p,0,0,1,1,wash(c,p(0,0),p(1,1),'#0a112348','#fefde917','#1725363a'));
    line(c,[p(0,0),p(0,1),p(1,1)],shade,lineW);
    if (runway) {
      for (let i=0;i<5;i++) {
        const x=noise(seed+i*13)*.94;
        bandOf(c,p,x,.06,.018+.024*noise(i+seed),.57, '#0b10253a');
        bandOf(c,p,x,.22,.004,.68,'#0b10254f');
      }
    } else {
      for (const x of [.07,.9]) for (const y of [.08,.91]) bandOf(c,p,x,y,.03,.012,'#eeedd896');
    }
  });

  // ---- Land: the valley floor and the foothills below the painted ridge. ----
  const LR = [PR - 100, 3200, 4000, 5000, 6300, 8200, 11000, 15000, 20000, 26000, 32000, 41000], LS = LITE ? 40 : 60;
  const flatK = (r, a) => max(1 - rise(r, 9000, 15000), (1 - rise(abs(cos(a) * r), 2600, 5200)) * (1 - rise(r, 17000, 24000)));
  const hillY = (r, a) => { const x = cos(a) * r, z = sin(a) * r, k = 1 - flatK(r, a), m = rise(r, 17500, 37500);
    return k * (500 * fbm(x / 6000 + 20, z / 6000 + 20, 3) - 120) + m * (230 + 1350 * fbm(x/5100 + 8,z/5100 + 6,3)); };
  const landMesh = lazy(() => {
    const V = [], F = [], G = ['#43584c', '#536642', '#667747', '#797946', '#897f45'].map(c => mt(c)), R = ['#244353', '#324a5a', '#27434a', '#384754'].map(c => mt(c, { spec: 0.06 })), S = ['#f2f0f6', '#e2e4f0'].map(c => mt(c, { spec: 0.1 })), W = ['#224441', '#334940'].map(c => mt(c));
    LR.forEach((r, j) => { for (let i = 0; i < LS; i++) { const a = i / LS * tau, r1 = r * (j > 1 ? 1 + 0.08 * (noise(i * 3 + j * 17) - 0.5) : 1); V.push(pol(r1, a, j > 4 ? hillY(r1, a) : 0)); } });
    for (let j = 0; j < LR.length - 1; j++) for (let i = 0; i < LS; i++) {
      const i2 = (i + 1) % LS, q = [j * LS + i, j * LS + i2, (j + 1) * LS + i2, (j + 1) * LS + i], tri = j > 7 ? [[q[0], q[1], q[2]], [q[0], q[2], q[3]]] : [q];
      for (const v0 of tri) { const p = v0.map(k => V[k]), n0 = norm(cross(sub(p[1], p[0]), sub(p[2], p[0]))), n = n0[1] < 0 ? mul3(n0, -1) : n0, y = p.reduce((s, k) => s + k[1], 0) / p.length, k = noise(i * 7 + j * 13 + v0[1]), pick = l => l[floor(k * l.length)], pc = mul3(p.reduce((s, q) => add(s, q)), 1 / p.length), soft = l => l[clamp(floor((fbm(pc[0] / 3800 + 30, pc[2] / 3800 + 30, 3) * 1.9 - 0.45 + 0.16 * (k - 0.5)) * l.length), 0, l.length - 1)];
        const m = j < 7 ? soft(G) : y > 6200 && n[1] > 0.34 || y > 8800 ? pick(S) : j < 10 && y < 1900 ? pick(W) : pick(R); F.push({ v: n0[1] < 0 ? v0 : [...v0].reverse(), n, m, d: null }); }
    }
    for (const f of F) { const q = f.v.map(x => V[x]); if (dot(cross(sub(q[1], q[0]), sub(q[2], q[0])), f.n) > 0) f.v = [...f.v].reverse(); }
    return { V, F };
  });
  // ---- Everything painted or poured flat: runway, taxiways, apron. Quads [x0, z0, x1, z1]. ----
  const quad = (x0, z0, x1, z1, m, y, d) => ({ V: [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], F: [{ v: [0, 1, 2, 3], n: [0, 1, 0], m, d }] });
  const upright = M => { for (const f of M.F) { const q = f.v.map(x => M.V[x]); if (dot(cross(sub(q[1], q[0]), sub(q[2], q[0])), f.n) > 0) f.v = [...f.v].reverse(); } return M; };
  const APX0 = 2750, APX1 = 5600;
  const pavedMesh = lazy(() => {
    const A = ['#354052', '#364457', '#394352'].map(c => mt(c)), C = ['#707e8a', '#697881', '#7d8890'].map(c => mt(c)), out = [], pick = (l, s) => l[floor(noise(s) * l.length)], strip = (x0, z0, x1, z1, nx, nz, l, s) => { for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) out.push(quad(lerp(x0, x1, i / nx), lerp(z0, z1, j / nz), lerp(x0, x1, (i + 1) / nx), lerp(z0, z1, (j + 1) / nz), pick(l, s + i * 13 + j * 7), 1, concrete(s + i*19 + j, l===A))); };
    const nr = LITE ? 9 : 14; strip(-RW, 2380, RW, 19000, 2, nr, A, 3); strip(-RW, -15000, RW, -2380, 2, nr, A, 50);
    strip(APX0, -8600, APX1, 7400, LITE ? 3 : 4, LITE ? 10 : 14, C, 90); for (const z of [-7600, 6000]) strip(RW, z, APX0, z + 700, 3, 1, A, z); strip(-3300, -5200, -RW, -4600, 3, 1, A, 71); strip(-5200, -6400, -3300, -3400, 2, 3, C, 77);
    return upright(join(...out));
  });
  const marksMesh = lazy(() => {
    const W = mt('#e9ebe6'), Y = mt('#e8b93a'), out = [], put = (x0, z0, x1, z1, m) => out.push(quad(x0, z0, x1, z1, m, 2));
    for (const s of sides) { put(s * 745, -15000, s * 770, -2480, W); put(s * 745, 2480, s * 770, 19000, W); }
    for (let z = -13400; z < 18500; z += 900) if (abs(z + 225) > 2900) put(-16, z, 16, z + 450, W);
    for (const z of [-14700, -5200, 4100]) for (let k = 0; k < 8; k++) { const x = -640 + k * 170; put(x, z, x + 80, z + 560, W); }
    // 06, in the painted figures of a runway.
    for (const [ox, segs] of [[-330, 'abcdef'], [70, 'acdefg']]) for (const s of segs) { const [x0, z0, x1, z1] = { a: [0, 460, 260, 520], b: [200, 260, 260, 520], c: [200, 0, 260, 260], d: [0, 0, 260, 60], e: [0, 0, 60, 260], f: [0, 260, 60, 520], g: [0, 230, 260, 290] }[s]; put(ox + x0, -4480 + z0, ox + x1, -4480 + z1, W); }
    put(APX0 + 380, -8600, APX0 + 396, 7400, Y); for (const z of [-7258, 6342]) put(RW, z, APX0 + 390, z + 16, Y); for (const z of [-6700, -4900, 4300]) { put(APX0 + 390, z, 4500, z + 16, Y); put(4300, z - 190, 4320, z + 210, W); }
    const R = mats.matte('#2c2c34', { alpha: 0.42 }), PA = mats.matte('#4a4f5a', { alpha: 0.5 }); for (let i = 0; i < (LITE ? 22 : 44); i++) { const x = (noise(i) - 0.5) * 760, z = (i % 2 ? -13800 : 3000) + 9500 * noise(i + 3), l = 500 + 1500 * noise(i + 5); if (abs(z) < 2700 || (z < 0 && z + l > -2700)) continue; put(x, z, x + 12 + 10 * noise(i + 7), z + l, R); if (i % 4 === 0 && (z < -5850 || z > 5200)) put(-760 + 1300 * noise(i + 8), z + 300, -560 + 1300 * noise(i + 8), z + 620, PA); }
    return upright(join(...out));
  });
  // Small paving round the alarm post, where the camera is a metre off the ground: slabs, drains, weeds in the joints.
  const yardMesh = lazy(() => { const C = ['#989ca4', '#8f939b', '#a2a5ab', '#8a8f98'].map(c => mt(c)), Y = mt('#e8b93a'), D = mt('#33363e'), out = [], base = [], n = LITE ? 9 : 13, z = 86; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) base.push(quad((i - n / 2) * z, (j - n / 2) * z, (i - n / 2 + 1) * z, (j - n / 2 + 1) * z, C[floor(noise(i * 7 + j * 19) * 4)], 3, jointed(i * 9 + j, 1, 1))); for (let k = 0; k < 5; k++) out.push(quad(-300 + k * 130, 74, -230 + k * 130, 84, Y, 3.4)); out.push(quad(52, -400, 64, 500, Y, 3.4), ...range(6, k => quad(-126 + k * 8, -34, -121 + k * 8, 2, D, 3.4))); const M = upright(join(...base)); return [M, upright(join(...out))]; });
  const tuftMesh = lazy(() => { const G = ['#7f9a4c', '#9aa85a', '#c0ad6a'].map(c => mats.cloth(c, { two: true })), out = []; for (let i = 0; i < (LITE ? 16 : 34); i++) { const x = (floor(noise(i) * 9) - 4) * 86 + 6 * noise(i + 2), z = -120 + 500 * noise(i + 4); for (let k = 0; k < 5; k++) { const a = noise(i * 5 + k) * tau, h = 5 + 9 * noise(i * 3 + k), l = 3 + 5 * noise(i + k); const V = [[x - 0.7 * sin(a), 3, z + 0.7 * cos(a)], [x + 0.7 * sin(a), 3, z - 0.7 * cos(a)], [x + cos(a) * l, 3 + h, z + sin(a) * l]]; out.push({ V, F: [{ v: [0, 1, 2], n: [0, 1, 0], m: G[k % 3] }] }); } } return join(...out); });
  // What the ground is made of, close to the camera: joints and cracks in the paving, grass beside it. Laid out in the world and
  // faded in by distance, so nothing on the ground switches on or off as the camera moves.
  const paved = (x, z) => hypot(x, z) < PR ? 3 : abs(x) < RW ? 1 : x > APX0 && x < APX1 && z > -8600 && z < 7400 ? 2 : (z > -7600 && z < -6900 || z > 6000 && z < 6700) && x > 0 && x < APX0 ? 1 : (x < 0 && x > -3300 && z > -5200 && z < -4600) || (x > -5200 && x < -3300 && z > -6400 && z < -3400) ? 2 : 0;
  function groundWork(b, P, S) {
    const h = P.pos[1]; if (h > 2600) return; const far1 = LITE ? 1500 : 2600, G = 280, up = 1 - rise(h, 1600, 2600), cx = round(P.pos[0] / G), cz = round(P.pos[2] / G), n = Math.ceil(far1 / G), cy = cos(P.yaw), sy = sin(P.yaw), dark = rgba('#14121c', 1), pale = rgba(white, 1); b.save();
    const put = (x0, z0, x1, z1, w, col, a) => { const k = P.view([(x0 + x1) / 2, 0, (z0 + z1) / 2])[2]; b.globalAlpha = a; seg(b, P, [x0, 2, z0], [x1, 2, z1], col, clamp(w * P.f / max(k, 60), 0.5, 7)); };
    for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) {
      const x = (cx + i) * G, z = (cz + j) * G, dx = x - P.pos[0], dz = z - P.pos[2], fw = dx * sy + dz * cy, sd = dx * cy - dz * sy; if (fw < -G * 1.5 || abs(sd) > (fw + G * 2) * (vX + 100) / P.f + G) continue; const a = up * (1 - rise(hypot(dx, dz, h * 0.7), far1 * 0.55, far1)); if (a < 0.02) continue; const on = paved(x + 1, z + 1), s = (cx + i) * 7.13 + (cz + j) * 3.37;
      if (on === 1 || on === 2) { if (paved(x + G - 2, z + 1) === on) put(x, z, x + G, z, 4, dark, 0.34 * a); if (paved(x + 1, z + G - 2) === on) { put(x, z, x, z + G, 4, dark, 0.34 * a); put(x + 5, z, x + 5, z + G, 2.4, pale, 0.12 * a); } if (noise(s) > 0.72) { let u = x + G * noise(s + 1), v = z + G * noise(s + 2); for (let k = 0; k < 4; k++) { const u1 = u + 60 * (noise(s + k + 5) - 0.35), v1 = v + 70 * (noise(s + k + 9) - 0.5); if (paved(u1, v1) === on) put(u, v, u1, v1, 2.6, dark, 0.32 * a); u = u1; v = v1; } } }
      else if (!on) for (let k = 0; k < (LITE ? 2 : 4); k++) { const px = x + G * noise(s + k * 3), pz = z + G * noise(s + k * 3 + 1); if (paved(px, pz) || hypot(px, pz) < PR + 60) continue; const q = P.proj([px, 0, pz]); if (!q || q[2] < 40) continue; const t = min(34, (12 + 22 * noise(s + k + 20)) * P.f / q[2]); if (t < 1) continue; b.globalAlpha = a * min(1, (t - 1) / 2); const col = tint(tint(noise(s + k) > 0.5 ? '#c8b066' : '#6d8c46', '#101830', 0.75 * (1 - S.day) * (S.eve ? 0.4 : 1)), '#ffb070', S.eve ? 0.25 : 0); for (const m of [-1, 0, 1]) line(b, [[q[0] + m * t * 0.12, q[1]], [q[0] + m * t * 0.42, q[1] - t * (m ? 0.72 : 1)]], col, clamp(t * 0.1, 0.7, 3)); }
    } b.restore();
  }
  const LIGHTS = lazy(() => { const l = []; for (let z = -14600; z < 18800; z += LITE ? 1200 : 800) if (abs(z) > 2700) for (const s of sides) l.push([s * 850, 14, z, '#ffe2a0']); for (let k = 0; k < (LITE ? 20 : 30); k++) l.push([...pol(PR + 60, k / (LITE ? 20 : 30) * tau, 14), '#7fd4ff']); for (let z = -8400; z < 7300; z += LITE ? 1400 : 800) l.push([APX0 - 40, 14, z, '#5a9cff']); return l; });
  function fieldLights(items, b, P, k) { if (k > 0.03) for (const [x, y, z, col] of LIGHTS()) { const q = P.proj([x, y, z]); if (!q || q[2] > 26000 || abs(q[0]) > vX || abs(q[1]) > vY) continue; const r = clamp(52 * P.f / q[2], 3.2, 60); items.push({ d: depthKey(P, [x, y, z]) - 30, draw: () => lay(b, () => { glow(b, q[0], q[1], r, col, 0.85 * k); disc(b, q[0], q[1], clamp(r * 0.13, 0.7, 5), rgba(white, 0.9 * k)); }) }); } } // each lamp in its own place, so that whatever stands before it hides it

  // ---- Buildings and things. Fronts face -z in their own frames. ----
  const steelM = lazy(() => ({ st: mats.metal('#8e98a4', { metal: 0.45 }), dk: mats.metal('#4a525e', { metal: 0.4 }), od: mats.paint('#6b7352', { spec: 0.22 }), od2: mats.paint('#555c42', { spec: 0.2 }), wh: mats.paint('#dfe3e6', { spec: 0.25 }), re: mats.paint('#c23a30', { spec: 0.3 }), ye: mats.paint('#e6ae2c', { spec: 0.3 }), bk: mats.matte('#22242a'), rub: mats.matte('#1d1c20'), gl: mats.metal('#2c5a86', { metal: 0.5, spec: 1.6 }), lit: mats.glow('#ffdc96', { emit: 0.8 }), wood: mats.matte('#9a7448'), conc: mats.matte('#a2a29c'), sand: mats.cloth('#817150'), br: mats.metal('#d8a13c', { metal: 0.55 }) }));
  const cyl = (r, h, n, m, at, turn1, o) => move(lathe([[0, 0], [r, 0], [r, h], [0, h]], n, m, { hard: true, ...o }), { at, turn: turn1 });
  const hazard = (n = 7) => soft(14, (c, at, o) => { for (let i = 0; i < n; i += 1) { const u = i / n; poly(c, [at(u, 0), at(min(1, u + 0.5 / n), 0), at(min(1, u + 1 / n), 1), at(min(1, u + 0.5 / n), 1)], o.ink('#26241f')); } });
  const ribbed = (n = 8) => soft(24, (c, at, o) => { const w = clamp(o.px * 0.012, 0.6, 5); for (let i = 1; i < n; i++) { line(c, [at(i / n, 0), at(i / n, 1)], rgba(black, 0.3), w); line(c, [at(i / n + 0.012, 0), at(i / n + 0.012, 1)], rgba(white, 0.16), w * 0.7); } });
  const windowPane=soft(15,(c,p,o)=>{
    bandOf(c,p,0,0,1,1,'#101526');
    bandOf(c,p,.07,.11,.86,.78,wash(c,p(0,0),p(.3,1),'#142132','#90afbb','#ffce82'));
    bandOf(c,p,.465,.04,.07,.92,'#202432');
    line(c,[p(0,0),p(0,1),p(1,1)],'#fff0c48c',clamp(o.px*.024,.6,4));
  });
  const Ibeam=soft(48,(c,p,o)=>{
    bandOf(c,p,0,0,1,1,wash(c,p(.5,0),p(.5,1),'#fff4ad99','#35160592','#ae57002a','#fffca38c','#291725aa'));
    for (const x of [.04,.90]) {
      bandOf(c,p,x,0,.06,1,'#141925b3');
      bandOf(c,p,x+.02,0,.009,1,'#e9eef4bf');
      if (o.px>105) for(const y of [.21,.79]) bandOf(c,p,x+.038,y,.012,.1,'#ffe29b');
    }
  });
  const flange=M=>skin(M,(_,f)=>{
    // Put the long dimension first so the detail threshold follows its length.
    const v=f.v, q=v.map(i=>M.V[i]);
    if(abs(q[0][1]-q[3][1])>100) v.push(v.shift());
    return Ibeam;
  });
  const cockpit=soft(12,(c,p)=>{
    bandOf(c,p,0,0,1,1,wash(c,p(0,0),p(1,1),'#06162f87','#9aeeff7a','#12334d33'));
  });
  const airframe=soft(24,(c,p,o)=>{
    bandOf(c,p,0,0,1,1,wash(c,p(.1,0),p(.85,1),'#12243d5c','#fdfbff38','#17243963'));
    const l=clamp(o.px*.009,.55,2.5);
    line(c,[p(.18,0),p(.18,.8),p(.29,.9),p(1,.9)],'#0c192997',l);
    line(c,[p(.21,0),p(.21,.76)],'#fffdf5a3',l);
    for (const y of [.26,.73]) bandOf(c,p,.01,y,.13,.035,'#153248b7');
  });
  const insignia=soft(21,(c,p,o)=>{
    bandOf(c,p,0,0,1,1,wash(c,p(0,.2),p(1,.6),'#0a173860','#fffffc12','#0b0c174c'));
    for(const x of [.13,.81]) {
      bandOf(c,p,x-.026,.01,.067,.98,'#151c33bb');
      bandOf(c,p,x,.01,.022,.98,'#fff5cddb');
    }
    poly(c,[p(.29,.25),p(.72,.51),p(.29,.78),p(.44,.51)],'#fff2bded');
  });

  const dial=lazy(()=>texture(320,320,(c,w)=>{
    c.translate(w/2,w/2);
    const gold=ringMetal(c,0,0,144), nickel=fade(c,-99,124,126,-119,'#657e92','#e8fbfe','#374756','#c8d9dd','#304253');
    for (const [r,width,m] of [[148,16,'#19243b'],[150,9,nickel],[110,33,'#222a3d'],[118,4,gold],[99,3,nickel],[83,16,gold],[75,4,'#2d3144']])
      circle(c,0,0,r,m,width);
    for (let i=0;i<64;i++) {
      c.fillStyle=i%8?'#9cd2d9':'#ffce68'; c.fillRect(-2,103,4,i%8?7:13);
      if (i%8===0) circle(c,0,-130,12,'#152133',3);
      c.rotate(tau/64);
    }
    for(let i=0;i<5;i++) {
      c.rotate(tau/5);
      poly(c,[[-8,-85],[0,-122],[8,-85],[0,-76]],enamel[i],'#ffeab6',2);
    }
  }));

  const HANG = { w: 1500, h: 900, d: 1500 };
  const hangarMesh = lazy(() => {
    const K = steelM(), { w, h, d } = HANG, X = w / 2, n = less(12, 8), arc = u => { const a = PI * (1 - u); return [cos(a) * X, 180 + sin(a) * (h - 180)]; }, prof = (u, z, k = 1) => { const p = arc(u); return [p[0] * k, p[1] * k, z]; }, sk = mats.metal('#9aa6a2', { metal: 0.3 }), inn = mats.matte('#6d6a62', { emit: 0.12 });
    const shell = skin(surface((u, v) => prof(1 - u, v * d), n, 4, sk), () => ribbed(6)), inside = surface((u, v) => prof(u, v * (d - 20), 0.965), n, 2, inn), front = range(n, i => { const a = arc(i / n), z = arc((i + 1) / n); return move(plate([[a[0], a[1]], [z[0], z[1]], [z[0] * 0.93, z[1] * 0.93], [a[0] * 0.93, a[1] * 0.93]], 60, i % 2 ? K.wh : K.re, { bevel: 4 }), { at: [0, 0, -40] }); });
    const legs = sides.map(s => box(60, 186, 80, K.wh, [s * (X - 26), 93, 0])), walls = sides.map(s => skin(box(30, 184, d, sk, [s * (X - 14), 92, d / 2]), () => ribbed(8))), back = move(plate([...range(n + 1, i => arc(i / n)), [X, 0], [-X, 0]], 20, inn), { at: [0, 0, d - 30] });
    const lamps1 = range(3, i => box(520, 10, 46, K.lit, [0, h * 0.86, 240 + i * 440])), shop = [box(260, 120, 90, K.re, [-480, 60, 1250]), box(160, 90, 80, K.ye, [430, 45, 1200]), box(90, 200, 90, K.st, [560, 100, 900]), box(300, 14, 130, K.wood, [470, 100, 560]), ...sides.map(s => box(12, 100, 110, K.dk, [470 + s * 130, 50, 560])), cyl(40, 110, 10, K.od, [-560, 0, 800]), cyl(40, 110, 10, K.re, [-560, 0, 910])];
    const sign1 = skin(box(330,110,20,K.ye,[0,h-118,-62]),()=>hazard(6)); return join(shell, inside, back, ...front, ...legs, ...walls, ...lamps1, ...shop, over(sign1, 40), ...range(3, i => box(120, 34, 120, K.dk, [-420 + i * 420, h - 60 - 90 * abs(i - 1), 500 + 200 * i])));
  });
  const leafDoor = lazy(() => { const K = steelM(), { w, h } = HANG, X = w / 2 - 50, out = [move(plate([[-X, 0], [0, 0], [0, h - 60], [-X * 0.4, h - 120], [-X * 0.76, h - 330], [-X, 210]], 34, K.od, { bevel: 4 }), { at: [0, 0, 0] })];
    for (const [y, x] of [[250, X], [470, X * 0.86], [660, X * 0.6]]) out.push(over(box(x - 20, 26, 14, K.od2, [-x / 2, y, -8]), 20)); for (const x of [0.25, 0.5, 0.75]) out.push(over(box(18, x > 0.6 ? 520 : 720, 12, K.od2, [-X * x, x > 0.6 ? 270 : 370, -7]), 18));
    // A row of reinforced panes and a service grille ride each sliding door.
    for (const x of [92,268,440]) {
      out.push(over(skin(box(134,94,12,K.gl,[-x,369,-21]),()=>windowPane),36));
      out.push(over(skin(box(110,59,12,K.dk,[-x,142,-18]),()=>ribbed(6)),32));
    }
    out.push(over(skin(box(X - 16, 60, 12, K.ye, [-X / 2, 40, -8]), () => hazard(10)), 30), over(box(110, 170, 12, K.dk, [-120, 160, -10]), 34), over(box(60, 36, 8, K.lit, [-120, 210, -17]), 60)); return join(...out); });
  const hangarGlow = (c, P, at, R, k) => { spot(c, P, add(at, app(R, [0, 420, 300])), 1000, '#ffbf6a', 0.34 * k); };
  const towerMesh = lazy(() => {
    const K = steelM(), n = 8, cab = lathe([[330, 1500], [410, 1520], [440, 1560]], n, K.conc, { hard: true }), glass1 = lathe([[400, 1560], [470, 1790]], n, K.gl, { hard: true }), roof1 = lathe([[500, 1790], [500, 1830], [330, 1880], [0, 1890]], n, K.wh, { hard: true }), post = range(n, i => { const a = i / n * tau; return tube([[cos(a) * 402, 1560, sin(a) * 402], [cos(a) * 474, 1792, sin(a) * 474]], 9, 4, K.wh); });
    const shaft = skin(lathe([[300, 0], [230, 700], [215, 1500]], n, mats.matte('#c3bfb2'), { hard: true }), i => jointed(i * 7, 1, 7)), bands = [[232, 640, 700], [224, 1100, 1160]].map(([r, y0, y1]) => over(lathe([[r + 14, y0], [r + 6, y1]], n, K.re, { hard: true }), 10)), rail = tube(range(16, i => [cos(i / 16 * tau) * 520, 1610, sin(i / 16 * tau) * 520]), 6, 4, K.ye, { closed: true }), deck = lathe([[430, 1500], [530, 1500], [530, 1530], [430, 1530]], 16, K.dk, { hard: true });
    return join(shaft, ...bands, cab, deck, rail, glass1, ...post, roof1, box(420, 260, 320, K.conc, [0, 130, -330]), box(110, 170, 12, K.dk, [0, 85, -492]), ...range(3, i => over(box(70, 50, 8, K.lit, [-130 + i * 130, 205, -492]), 6)), tube([[60, 1880, 0], [60, 2300, 0]], t => 9 - 5 * t, 5, K.st), tube([[-90, 1880, 40], [-90, 2150, 40]], 5, 4, K.st), ...range(3, i => box(130, 5, 5, K.st, [-90, 2020 + i * 45, 40])));
  });
  const dishMesh = lazy(() => { const K = steelM(); return join(tube([[0, 0, 0], [0, 150, 0]], 22, 6, K.dk), move(surface((u, v) => { const a = u * tau, r = v * 210; return [cos(a) * r * 1.25, sin(a) * r * 0.8, -r * r / 520]; }, less(14, 10), 3, mats.paint('#d8dcdf', { two: true, spec: 0.2 }), { seam: true }), { at: [0, 200, 40] }), tube([[0, 200, 30], [0, 200, -170]], 8, 4, K.dk), box(40, 40, 40, K.re, [0, 200, -180])); });
  const domeMesh = lazy(() => { const K = steelM(); return join(lathe([[520, 0], [520, 300]], 14, K.conc, { hard: true }), move(ball(500, mats.plastic('#e8eaec'), 16, 10), { at: [0, 560, 0] }), box(300, 170, 200, K.conc, [0, 85, -520]), over(box(80, 120, 10, K.dk, [0, 60, -624]), 6)); });
  const tankMesh = lazy(() => { const K = steelM(); return join(lathe([[330, 0], [330, 420], [300, 470], [0, 500]], less(18, 12), K.wh, { hard: true }), over(lathe([[336, 290], [336, 350]], less(18, 12), K.re, { hard: true }), 8), tube(range(10, i => [cos(i / 9 * 2 + 3.6) * 345, 40 + i * 44, sin(i / 9 * 2 + 3.6) * 345]), 9, 4, K.dk), tube([[330, 60, 0], [560, 60, 0], [560, 0, 0]], 18, 6, K.st)); });
  const hutMesh = lazy(() => { const K = steelM(), wall = mats.matte('#8f9472'); return join(box(900, 260, 420, wall, [0, 130, 0], null, { bevel: 6 }), move(plate([[-250, 0], [250, 0], [0, 150]], 940, mats.matte('#7a4038'), { bevel: 0 }), { at: [-470, 258, 0], turn: [0, -PI / 2, 0] }), ...range(5, i => over(box(90, 90, 8, i === 2 ? K.dk : K.lit, [-360 + i * 180, 150, -212]), 6)), box(110, 190, 14, K.dk, [360, 95, -214])); });
  const truckMesh = lazy(() => { const K = steelM(), wheel = (x, z) => move(lathe([[0, 0], [26, 0], [40, 5], [40, 27], [24, 32], [0, 30]], 10, K.rub, { hard: true }), { at: [x + (x > 0 ? -16 : -16), 40, z], turn: [0, 0, -PI / 2] }); return join(box(170, 130, 130, K.od, [0, 125, -210], null, { bevel: 14 }), over(box(140, 56, 8, K.gl, [0, 155, -276]), 6), over(box(130, 26, 8, K.dk, [0, 84, -277]), 6), ...sides.map(s => box(24, 18, 8, K.lit, [s * 62, 84, -280])), box(150, 26, 470, K.dk, [0, 62, 0]), move(lathe([[0, 0], [70, 8], [84, 24], [84, 296], [70, 312], [0, 320]], 12, K.od2, { hard: true }), { at: [0, 158, -124], turn: [PI / 2, 0, 0] }), ...[0, 140].map(z => over(cyl(88, 16, 12, K.ye, [0, 158, -80 + z], [PI / 2, 0, 0]), 4)), ...sides.flatMap(s => [-190, 60, 160].map(z => wheel(s * 82, z)))); });
  const jeepMesh = lazy(() => { const K = steelM(), wheel = (x, z) => cyl(30, 20, 9, K.rub, [x - 10, 30, z], [0, 0, -PI / 2]); return join(box(120, 44, 230, K.od, [0, 58, 0], null, { bevel: 8 }), box(110, 20, 80, K.od2, [0, 88, -70], null, { bevel: 6 }), move(box(104, 44, 5, K.gl, [0, 0, 0]), { at: [0, 114, -26], turn: [0.25, 0, 0] }), ...sides.map(s => box(40, 44, 34, K.sand, [s * 28, 96, 20])), box(100, 40, 14, K.sand, [0, 100, 86]), ...sides.map(s => box(18, 18, 6, K.lit, [s * 40, 66, -117])), ...sides.flatMap(s => [-74, 74].map(z => wheel(s * 56, z))), tube([[40, 80, 100], [44, 230, 118]], 2.2, 4, K.bk)); });
  const mastMesh = lazy(() => { const K = steelM(); return join(tube([[0, 0, 0], [0, 780, 0]], t => 20 - 9 * t, 6, K.st), box(70, 30, 70, K.conc, [0, 15, 0]), move(box(210, 60, 40, K.dk, [0, 0, 0]), { at: [0, 800, -10], turn: [-0.45, 0, 0] }), ...range(3, i => move(cyl(24, 8, 8, K.lit, [0, 0, 0], [-PI / 2, 0, 0]), { at: [-68 + i * 68, 792, -32], turn: [-0.45, 0, 0] }))); });
  const crateMesh = lazy(() => { const K = steelM(), d = (c, at, o) => { if (o.px * DET < 20) return; const w = clamp(o.px * 0.03, 0.8, 8); line(c, [at(0.05, 0.05), at(0.95, 0.95)], rgba(black, 0.3), w); for (const v of [0.08, 0.92]) line(c, [at(0, v), at(1, v)], rgba(black, 0.35), w); }; return join(...[[0, 40, 0, 80, K.wood], [92, 40, 20, 80, K.od], [40, 114, 4, 70, K.wood], [-104, 30, 14, 60, K.od2]].map(([x, y, z, s, m]) => skin(box(s, s, s, m, [x, y, z]), () => d))); });
  const drumsMesh = lazy(() => { const K = steelM(); return join(...[[0, 0, K.re], [54, 14, K.od], [22, 52, K.od], [-40, 46, K.ye]].map(([x, z, m]) => cyl(25, 68, less(10, 8), m, [x, 0, z]))); });
  const bagsMesh = lazy(() => { const K = steelM(), out = []; for (let j = 0; j < 3; j++) for (let i = 0; i < 6 - j % 2; i++) out.push(move(skin(ball0(1,K.sand,7,5),()=>canvasSack), { at: [(i - 2.5 + (j % 2) * 0.5) * 34, 9 + j * 15, 0], scale: [20, 10, 13] })); return join(...out); });
  const coneMesh = lazy(() => { const K = steelM(); return join(box(34, 4, 34, K.bk, [0, 2, 0]), lathe([[13, 4], [9, 20]], 7, K.re, { hard: true }), lathe([[9, 20], [6.5, 32]], 7, K.wh, { hard: true }), lathe([[6.5, 32], [2, 50], [0, 50]], 7, K.re, { hard: true })); });
  const sockMesh = T => { const K = steelM(), pts = range(6, i => [0, 420 - i * i * 2.4 + 9 * sin(T * 3 - i), 10 + i * 46]), M = tube(pts, t => 30 - 15 * t, 7, K.re); mark(M, i => floor(i / 7) % 2 ? K.wh : K.re); return M; };
  // The robot's jig on the apron: two lattice towers with working decks, clamps at the hips and the big rods the shoulders will drive.
  const BOT = { x: 3480, z: 0, s: 3.15 }, SHY = 397 * BOT.s, SHX = 72 * BOT.s;
  const jigMesh = lazy(() => {
    const K = steelM(), y1 = 1500, out = [skin(box(1500, 60, 900, K.conc, [0, 30, 0], null, { bevel: 8 }), () => jointed(3, 3, 2)), over(skin(box(1500, 40, 14, K.ye, [0, 34, -456]), () => hazard(16)), 10)];
    return join(...out);
  });
  const towerSide = lazy(() => sides.map(s => { const K = steelM(), y1 = 1500, out = []; { const x = s * 560; for (const dx of [-90, 90]) for (const z of [-130, 170]) for (const [lo, hi] of [[60, 511], [529, 1011], [1029, 1551]]) { const M = flange(box(34, hi - lo, 34, K.ye, [x + dx, (lo + hi) / 2, z])); out.push({ V: M.V, F: M.F.filter(f => Math.abs(M.V[f.v[0]][1] - M.V[f.v[2]][1]) > 1) }); } const rows = LITE ? 4 : 6; for (let k = 0; k < rows; k++) { const a = 80 + k * y1 / rows, z1 = a + y1 / rows, f = k % 2 ? 1 : -1; out.push(tube([[x - 90 * f, a, -130], [x + 90 * f, z1 - 10, -130]], 11, 4, K.ye), tube([[x - s * 90, a, -130 * f + 20], [x - s * 90, z1 - 10, 170 * f - 20]], 11, 4, K.ye)); }
      for (const y of [520, 1020, 1560]) out.push(...[-150, 0, 150].map(z => skin(box(300, 18, z ? 130 : 160, K.dk, [x, y, z ? 20 + z * 0.9667 : 20]), () => ribbed(3))), tube([[x - s * 146, y + 70, -190], [x - s * 146, y + 70, 220]], 5, 4, K.re), ...[-190, 10, 220].map(z => box(8, 74, 8, K.re, [x - s * 146, y + 38, z])));
      out.push(box(260, 46, 60, K.st, [s * 330, 940, 60]), box(60, 90, 90, K.re, [s * 205, 940, 40])); out.push(box(240, 50, 50, K.ye, [x, 1640, 170]), tube([[x, 1650, 170], [x - s * 300, 1700, 40]], 14, 5, K.ye), box(90, 34, 60, K.dk, [x - s * 310, 1690, 30]), box(76, 8, 48, K.lit, [x - s * 310, 1670, 26])); } return join(...out); }));
  // The robot's place on the apron, with the towers rolled k apart.
  const jigFaces = (b, P, O, k, sway = 0) => sides.map((s, i) => ({ d: depthKey(P, inJig(s * (560 + k), 800, 0)), draw: () => paint(faces(b, P, towerSide()[i], { at: inJig(s * k, 0, 0), R: mul(turn(0, 0, sway * (1 + 0.3 * s)), turn(0, PI / 2, 0)) }, null, O)) }));
  const JIG = { at: [BOT.x, 0, BOT.z], turn: [0, PI / 2, 0] };
  const inJig = (x, y, z) => [BOT.x + z, y, BOT.z - x]; // a point of the robot's frame out in the field: its front looks west

  // ================= The drill from the stars: a fortress with a face, and a bit as long as a street under it. =================
  const HOT = mats.metal('#ff5a30', { metal: 0.3, emit: 0.6 }), EYE = mats.glow('#ffb52e', { emit: 1 }), VENT = mats.glow('#ff4a2a', { emit: 0.85 }), HULL = mats.metal('#4b3d60', { metal: 0.45, spec: 1.1 }), HULL2 = mats.metal('#6a3550', { metal: 0.4, spec: 1 }), SPIKE = mats.metal('#b98a4a', { metal: 0.55 }), INK = mats.metal('#241d30', { metal: 0.4 });
  const BITH = 1750, bitR = v => 26 + 600 * pow(v, 0.82), plates = (n = 2) => soft(34, (c, at, o) => { details.panel({ inset: 0.07, v: n > 1 ? [0.5] : [] })(c, at, o); details.rivets([[0.12, 0.12], [0.88, 0.12], [0.88, 0.88], [0.12, 0.88]], 0.018)(c, at, o); });
  const bitMesh = lazy(() => {
    // The grid runs along the two cutting edges, so each edge is one unbroken band however few faces there are.
    const wave = u => 0.5 + 0.5 * sin(u * tau * 2), p = (u, v) => { const a = -(u + v * 21 / (2 * tau)) * tau, w = wave(u), r = bitR(v) * (0.7 + 0.36 * pow(w, 0.7)); return [cos(a) * r, v * BITH - 60 * (w - 0.5) * v, sin(a) * r]; };
    const M = surface(p, less(24, 16), less(22, 16), (u, v) => { const w = wave(u); return w > 0.8 ? HOT : w > 0.4 ? HULL : INK; }, { seam: true }), f = M.F[M.F.length >> 1], q = f.v.map(i => M.V[i]), n = cross(sub(q[1], q[0]), sub(q[2], q[0])); if (n[0] * q[0][0] + n[2] * q[0][2] > 0) M.F.forEach(g => { g.v.reverse(); g.N.reverse(); });
    if (dot(f.N[0], [q[0][0], 0, q[0][2]]) < 0) M.F.forEach(g => { g.N = g.N.map(x => mul3(x, -1)); });
    // Teeth set along the two cutting edges.
    const teeth = range(LITE ? 14 : 26, i => { const v = 0.16 + 0.82 * (i / (LITE ? 14 : 26)), side = i % 2, u = ((v * 21 + PI / 2) / tau + side) / 2, a = -u * tau, r = bitR(v) * 1.04; return move(lathe([[30 + 26 * v, 0], [6, 90 + 60 * v]], 4, SPIKE, { hard: true }), { at: [cos(a) * r, v * BITH - 30 * v, sin(a) * r], turn: [0, -a, -PI / 2 - 0.35] }); });
    // All of it stays under the body's lower edge, so one of the two is always wholly before the other.
    return shorn(join(M, ...teeth, lathe([[0, 1660], [640, 1660], [640, 1740], [0, 1740]], less(18, 12), INK, { hard: true })), [0, 0, 0], [1, 0, 0, 0, 1, 0, 0, 0, 1], 1, 1719, 1, -1);
  });
  // The part of the bit that is still above the ground (tall ones lie flat on it), so nothing shows through the runway.
  const bitCut = y => { const M = bitMesh(); return y <= 0 ? M : { V: M.V.map(v => v[1] < y ? [v[0] * 0.98, y, v[2] * 0.98] : v), F: M.F, ball: M.ball }; };
  // The two horns and the six blocks of armour are pieces of their own: they come off when the ground closes.
  const hornMesh = range(2, i => lazy(() => { const s = sides[i]; return over(tube([[s * 500, 3100, -820], [s * 780, 3420, -900], [s * 860, 3900, -760], [s * 700, 4350, -560]], t => 120 * (1 - t * 0.94), less(8, 5), SPIKE), 20); }));
  const armourMesh = range(6, k => lazy(() => { const a = k / 6 * tau + PI / 6; return move(box(260, 420, 120, HULL2, [0, 0, 0], null, { bevel: 24 }), { at: [cos(a) * 880, 3000, sin(a) * 820], turn: [0, PI / 2 - a, 0] }); }));
  // A mesh crushed about height y (its own): its waist goes in to q of its width, the hull bulges over that and sinks, and its plates buckle.
  function dented(M, y, q) {
    const k = 1 - q, V = M.V.map(v => { const w = Math.exp(-(((v[1] - y) / 560) ** 2)), up = Math.exp(-(((v[1] - y - 950) / 560) ** 2)), wob1 = 1 + k * 0.2 * (w + 0.5 * up) * sin(v[0] * 0.011 + v[1] * 0.007) * cos(v[2] * 0.012 - v[1] * 0.009), m = (1 - k * w + 0.26 * k * up) * wob1, h = clamp((v[1] - y + 300) / 900, 0, 1); return [v[0] * m + 260 * k * h * h, v[1] - 330 * k * h, v[2] * m]; });
    return { V, ball: M.ball, F: M.F.map(f => { const a = V[f.v[0]], n = cross(sub(V[f.v[1]], a), sub(V[f.v[2]], a)), o = f.n || f.N[0], l = hypot(...n) || 1, g = { ...f, n: mul3(n, (dot(n, o) < 0 ? -1 : 1) / l) }; delete g.N; return g; }) };
  }
  const bodyMesh = lazy(() => {
    const n = 12, ring = (r0, y0, r1, y1, m) => lathe([[r0, y0], [r1, y1]], n, m, { hard: true }), body = loft([{ y: 1960, rx: 760, rz: 700, e: 3.2 }, { y: 2250, rx: 900, rz: 830, e: 3.4 }, { y: 2800, rx: 960, rz: 880, e: 3.2 }, { y: 3250, rx: 760, rz: 700, e: 3 }, { y: 3500, rx: 520, rz: 500, e: 2.6 }]);
    const out = [skin(body.mesh(less(20, 14), less(8, 6), (u, v) => v > 0.24 && v < 0.36 ? HULL2 : HULL), () => plates(2)), skin(ring(700, 1700, 860, 1800, HULL2), () => plates(1)), over(skin(ring(860, 1800, 860, 1940, INK), i => i % 2 ? hazard(5) : plates(1)), 90), over(ring(860, 1940, 700, 1980, SPIKE), 60)];
    // The mask: brow, two slanting eyes, a grille of a mouth.
    out.push(over(move(plate([[-560, 420], [-300, 560], [0, 470], [300, 560], [560, 420], [470, 60], [230, -260], [0, -330], [-230, -260], [-470, 60]], 160, HULL2, { bevel: 26, d: null }), { at: [0, 2700, -960] }), 300));
    for (const s of sides) { out.push(over(move(plate([[s * 90, 60], [s * 400, 260], [s * 440, 130], [s * 180, -10]], 30, INK, { bevel: 4 }), { at: [0, 2700, -985] }), 380)); out.push(over(move(plate([[s * 60, 330], [s * 430, 430], [s * 480, 330], [s * 110, 190]], 90, SPIKE, { bevel: 14 }), { at: [0, 2700, -1010] }), 430)); }
    out.push(...range(5, i => over(box(46, 210 - abs(i - 2) * 46, 40, SPIKE, [(i - 2) * 92, 2530, -990], null, { bevel: 8 }), 400)));
    // Shoulders of armour, vents that glow, a crown with four engines.
    for (let k = 0; k < 6; k++) { const a = k / 6 * tau + PI / 6; if (abs(sin(a) + 1) > 0.1) out.push(over(move(join(...range(3, j => box(200, 26, 20, VENT, [0, j * 60 - 60, 0]))), { at: [cos(a) * 930, 2420, sin(a) * 860], turn: [0, -PI / 2 - a, 0] }), 60)); }
    for (const [x, z] of [[-270, -250], [270, -250], [270, 250], [-270, 250]]) out.push(move(lathe([[150, 3420], [190, 3560], [150, 3700], [205, 3860], [150, 3850], [110, 3740], [0, 3740]], less(10, 7), i => i > 3 ? VENT : i === 1 ? SPIKE : INK, { hard: true }), { at: [x, 0, z] }));
    out.push(lathe([[90, 3480], [60, 4000], [130, 4060], [0, 4260]], 6, SPIKE, { hard: true })); return skin(join(...out),(_,q)=>q.d || (q.m===SPIKE?ribSteel:null));
  });
  const LEG1 = hypot(470, 700), LEG2 = 1560;
  const eyeMesh = lazy(() => over(join(...sides.map(s => move(plate([[s * 150, 60], [s * 380, 214], [s * 408, 138], [s * 210, 24]], 20, EYE), { at: [0, 2700, -1002] }))), 520));
  // One of its six legs, hinged at the shoulder: at rest it hangs folded along the body; planted, its claw stands out on the ground.
  const legMesh = lazy(() => join(plate([[-60, 0], [60, 40], [330, -160], [520, -760], [380, -700], [220, -260], [-20, -120]], 120, HULL, { bevel: 20, fan: true }), over(move(plate([[20, -30], [240, -130], [410, -520], [380, -540], [200, -190]], 30, HULL2, { bevel: 4, fan: true }), { at: [0, 0, -14] }), 20), move(ball(110, SPIKE, 10, 6), { at: [0, 0, 60] })));
  const shinMesh = lazy(() => join(plate([[-60, 40], [70, 40], [110, -300], [60, -1260], [0, -1560], [-60, -1240], [-90, -300]], 130, HULL2, { bevel: 22 }), over(plate([[-24, -80], [30, -80], [26, -1100], [0, -1300], [-20, -1100]], 20, SPIKE, { bevel: 4 }), 14), move(ball(92, INK, 8, 6), { at: [0, 0, 65] })));
  // A placed mesh without the faces that lie wholly under height y (what is under ground is painted earlier, behind the ground).
  // The part of a placed mesh above a height (or beyond a line on another axis; way -1: short of it), its faces cut along the line.
  function shorn(M, at, R, s, y, ax = 1, way = 1) {
    const r = ax * 3, h = M.V.map(v => way * (at[ax] + (R[r] * v[0] + R[r + 1] * v[1] + R[r + 2] * v[2]) * s - y)), V = [...M.V], F = []; if (h.every(x => x > 0)) return M;
    for (const f of M.F) { const n = f.v.length; let up = 0; for (const k of f.v) if (h[k] > 0) up++; if (!up) continue; if (up === n) { F.push(f); continue; }
      const v = [], N = f.N ? [] : null; for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = f.v[i], c = f.v[j]; if (h[a] > 0) { v.push(a); N?.push(f.N[i]); } if ((h[a] > 0) !== (h[c] > 0)) { const u = h[a] / (h[a] - h[c]); v.push(V.length); V.push(mid(M.V[a], M.V[c], u)); N?.push(mid(f.N[i], f.N[j], u)); } }
      if (v.length > 2) F.push({ ...f, v, ...(N ? { N } : {}), d: null }); }
    return { V, F, ball: M.ball };
  }
  const above = (M, at, R, s, y) => { if (y === undefined) return M; const h = M.V.map(v => at[1] + (R[3] * v[0] + R[4] * v[1] + R[5] * v[2]) * s), F = M.F.filter(f => f.v.some(k => h[k] > y)); return F.length === M.F.length ? M : { V: M.V, F, ball: M.ball }; };
  function drillItems(items, b, c, P, B, T, o) {
    const { at, spin = 0, yaw = 0, legs = 0, s = 1, tilt = [0, 0], flame = 0, eye = 1, wide = 0, look, alpha = 1, cut = -1e9, face = 1 } = o, R = mul(turn(tilt[0], 0, tilt[1]), turn(0, yaw, 0)), p3 = v => at3(at, R, s, v), d0 = depthKey(P, p3([0, 2200, 0])), O = { beams: B, alpha };
    // Everything of it is drawn from the back: the legs beyond the body, the body and its bit, the legs on this side. What stands round it
    // (the bearings) comes in o.round and takes its place among the legs; o.mid is drawn between the two halves; o.roof cuts it at a ceiling.
    items.push({ d: d0 + 30, draw: () => {
      const cd = app([R[0], R[3], R[6], R[1], R[4], R[7], R[2], R[5], R[8]], sub(P.pos, at)), cl = hypot(cd[0], cd[2]) || 1, lim = 900 * 900 * s / (cl * 1300), near = [], far1 = [], trim = (M, p, Q, low) => { let N = above(M, p, Q, s, o.over); if (low !== undefined) N = shorn(N, p, Q, s, low); if (o.roof !== undefined) N = shorn(N, p, Q, s, o.roof, 1, -1); return N; };
      for (let k = 0; k < 6; k++) { const L1 = o.leg?.(k), a = L1 ? L1.a : k / 6 * tau, F0 = L1 ? L1.foot : o.foot || [1400, 700]; if (L1?.gone) continue; const rt = lerp(1010, F0[0], legs), yt = lerp(740, F0[1], legs), dx = rt - 800, dy = yt - 3000, dd = min(2395, hypot(dx, dy)), g1 = atan2(dy, dx), g2 = g1 + Math.acos(clamp((LEG1 * LEG1 + dd * dd - LEG2 * LEG2) / (2 * LEG1 * dd), -1, 1)), kx = 800 + cos(g2) * LEG1, ky = 3000 + sin(g2) * LEG1, Y = mul(R, turn(0, -a, 0)), h = p3([cos(a) * 800, 3000, sin(a) * 800]), knee = p3([cos(a) * kx, ky, sin(a) * kx]), Rl = mul(Y, turn(0, 0, g2 - atan2(-700, 470))), Rs = mul(Y, turn(0, 0, atan2(yt - ky, rt - kx) + PI / 2)); const side = (cos(a) * cd[0] + sin(a) * cd[2]) / cl > lim, low = side ? o.floor : undefined; (side ? near : far1).push({ d: depthKey(P, p3([cos(a) * (L1 ? F0[0] + 300 : 1300), 1500, sin(a) * (L1 ? F0[0] + 300 : 1300)])), draw: () => paint([...faces(b, P, trim(legMesh(), h, Rl, low), { at: h, R: Rl, scale: s }, null, O), ...faces(b, P, trim(shinMesh(), knee, Rs, low), { at: knee, R: Rs, scale: s }, null, O)]) }); }
      for (const q of o.round || []) (q.near ? near : far1).push(q);
      const fire = () => { if (flame > 0.02 && !o.under && !(o.over !== undefined && at[1] + 3800 * s < o.over) && !(o.roof !== undefined && at[1] + 3800 * s > o.roof)) for (const [x, z] of [[-270, -250], [270, -250], [270, 250], [-270, 250]]) { const a = P.proj(p3([x, 3850, z])), z1 = P.proj(p3([x, 3850 + 2300 * flame, z])); if (a && z1) { const w = 230 * s * P.f / a[2], dx = z1[0] - a[0], dy = z1[1] - a[1], l = hypot(dx, dy) || 1, nx = -dy / l * w, ny = dx / l * w; lay(b, () => { for (const [k, col, al] of [[1, '#ff4a1e', 0.5], [0.62, '#ff9a34', 0.6], [0.3, '#fff0c0', 0.85]]) { const g = b.createLinearGradient(a[0], a[1], z1[0], z1[1]); g.addColorStop(0, rgba(col, al * alpha)); g.addColorStop(1, rgba(col, 0)); b.beginPath(); b.moveTo(a[0] + nx * k * 0.8, a[1] + ny * k * 0.8); b.quadraticCurveTo(a[0] + dx * 0.4 + nx * k * 1.25, a[1] + dy * 0.4 + ny * k * 1.25, z1[0] + 8 * sin(T * 9 + x), z1[1]); b.quadraticCurveTo(a[0] + dx * 0.4 - nx * k * 1.25, a[1] + dy * 0.4 - ny * k * 1.25, a[0] - nx * k * 0.8, a[1] - ny * k * 0.8); b.closePath(); b.fillStyle = g; b.fill(); } glow(b, a[0], a[1], w * 2.6, '#ff8a3a', 0.5 * alpha); }); } } };
      paint(far1); const bit = () => paint(faces(b, P, trim(o.cut === undefined ? bitMesh() : bitCut(o.cut - at[1]), at, R), { at, R: mul(R, turn(0, spin, 0)), scale: s }, null, O)), top = cd[1] > 3850 * s, form = M => o.dent && o.dent[1] < 0.999 ? dented(M, ...o.dent) : M, hull = [bodyMesh, ...hornMesh.filter((_, i) => !o.off?.horn?.[i]), ...armourMesh.filter((_, i) => !o.off?.armour?.[i]), ...(face ? [eyeMesh] : [])], body = () => { if (!top) fire(); paint(hull.flatMap(M => faces(b, P, trim(form(M()), at, R), { at, R, scale: s }, null, O))); o.skin?.(p3, cd);
        if (eye > 0.02 && !(o.over !== undefined && at[1] + 2700 * s < o.over) && !(o.roof !== undefined && at[1] + 2900 * s > o.roof) && !o.under && dot(app(R, [0, 0, -1]), sub(P.pos, p3([0, 2700, 0]))) > 0) for (const x of sides) spot(b, P, p3([x * 290, 2810, -1020]), (300 + 160 * wide) * s, '#ffa02c', 0.6 * eye * alpha); if (top) fire(); };
      if (cd[1] < 1719.5 * s) { body(); bit(); } else { bit(); body(); } o.mid?.(); paint(near);
    } });
  }

  // ================= The interceptors. Nose at -z, about sixteen metres long. =================
  const ACC = FIVE.map((c, i) => mats.paint(i === 1 ? '#2c2a38' : i === 3 ? '#cfd8ea' : c, { spec: 0.2 })), JETW = mats.paint('#eef1f4', { spec: 0.4 });
  const jetMesh = lazy(() => {
    const K = steelM(), gray = mats.paint('#aeb8c4', { spec: 0.3 }), flatTurn = { turn: [-PI / 2, 0, 0] };
    const hull = move(loft([{ y: -330, rx: 34, rz: 30, z: 0 }, { y: -230, rx: 46, rz: 40 }, { y: -60, rx: 48, rz: 44 }, { y: 120, rx: 34, rz: 38, z: 2 }, { y: 250, rx: 20, rz: 22, z: -2 }, { y: 350, rx: 3, rz: 3, z: -8 }]).mesh(less(14, 9), less(12, 8), (u, v) => v > 0.86 ? K.bk : u > 0.28 && u < 0.72 ? JETW : gray), { turn: [-PI / 2, 0, 0] });
    skin(hull, i => soft(24, details.panel({ inset: 0, u: i % 3 ? [] : [0.5], v: [0.5], a: 0.35 })));
    const wing1 = s => join(...[[40, 110, -205], [150, -14.3, -209.8], [270, -150, -215]].slice(0, 2).map(([x, f, r], i) => { const z = [[150, -14.3, -209.8], [270, -150, -215]][i]; return move(plate([[s * x, f], [s * z[0], z[1]], [s * z[0], z[2]], [s * x, r]], 9, JETW, { bevel: i ? 3 : 0 }), { at: [0, 3, 0], ...flatTurn }); })), flash = s => join(...[[[96, 28], [150, -32.5], [150, -126], [96, -96]], [[150, -32.5], [262, -158], [262, -188], [150, -126]]].map(q => over(move(plate(q.map(([x, y]) => [s * x, y]), 13, 'acc'), { at: [0, 1, 0], ...flatTurn }), 60)));
    const strake = s => move(plate([[s * 20, 240], [s * 62, 100], [s * 40, 90]], 6, gray), { at: [0, 6, 0], ...flatTurn }), tail1 = s => join(move(plate([[0, 0], [150, 0], [172, 128], [112, 132]], 9, 'acc', { bevel: 2 }), { at: [s * 40, 26, 160], turn: [0, -PI / 2, -s * 0.24] }), move(plate([[s * 30, -240], [s * 150, -310], [s * 150, -350], [s * 30, -330]], 7, gray, { bevel: 2 }), { at: [0, 2, 0], ...flatTurn }));
    const canopy = over(move(loft([{ y: -20, rx: 3, rz: 2 }, { y: 30, rx: 22, rz: 26 }, { y: 100, rx: 23, rz: 28 }, { y: 190, rx: 4, rz: 4 }]).mesh(less(10, 7), 7, K.gl), { at: [0, 30, 0], turn: [-PI / 2, 0, 0] }), 10);
    const nozzle = s => join(move(lathe([[25, 0], [30, 30], [27, 74], [21, 74], [17, 40], [0, 36]], less(12, 8), i => i > 2 ? VENTJ : K.dk, { hard: true }), { at: [s * 27, 0, 320], turn: [PI / 2, 0, 0] })), intake = s => join(box(38, 52, 190, JETW, [s * 58, -4, -10], null, { bevel: 7 }), over(box(28, 40, 6, K.bk, [s * 58, -4, -104]), 5));
    const pod = s => join(move(lathe([[0, 0], [7, 14], [7, 150], [0, 168]], 7, K.wh, { hard: false }), { at: [s * 268, 2, 60 + 168], turn: [-PI / 2, 0, 0] }), ...[0, PI / 2].map(r => move(box(38, 3, 24, 'acc', [0, 0, 0]), { at: [s * 268, 2, 214], turn: [0, 0, r + PI / 4] })));
    return skin(join(hull, ...sides.flatMap(s => [wing1(s), flash(s), strake(s), tail1(s), nozzle(s), intake(s), pod(s)]), canopy, over(move(box(5, 5, 200, 'acc', [0, 0, 0]), { at: [0, 47, 70] }), 4), move(plate([[-6, 0], [6, 0], [0, 60]], 3, K.dk), { at: [0, -6, -340], turn: [-PI / 2, 0, 0] })), (_,q) =>
      q.d || (q.m===K.gl ? cockpit : q.m==='acc' ? insignia : q.m===JETW ? airframe : null));
  });
  const VENTJ = mats.glow('#ff9440', { emit: 0.9 });
  const gearMesh = lazy(() => { const K = steelM(), leg = (x, z) => join(tube([[x, -30, z], [x * 1.25, -88, z]], 5, 5, K.st), cyl(20, 12, 10, K.rub, [x * 1.25 - 6, -88, z], [0, 0, -PI / 2]), over(cyl(9, 13, 6, K.wh, [x * 1.25 - 6.5, -88, z], [0, 0, -PI / 2]), 3)); return join(leg(0.01, -170), leg(54, 90), leg(-54, 90)); });
  const DOORX = 5215; // where the hangars' doors run: what of a jet is beyond it is drawn before them, the rest after
  const JETY = 108; // from its middle to the ground on its wheels
  function jetItems(items, b, c, P, B, T, i, j) {
    const { at, R = turn(j.pitch || 0, j.yaw || 0, j.roll || 0), s = 1, burn = 0, gear = 0 } = j, q = P.view(at); if (q[2] < -300 * s) return;
    items.push({ d: depthKey(P, at) - (j.bias || 0), draw: () => { const tail = at3(at, R, s, [0, 0, 392]), behind = dot(app(R, [0, 0, 1]), sub(P.pos, tail)) > 0, fire = () => { if (burn > 0.02 && !(j.way && j.way * (tail[0] - DOORX) < 0)) for (const x of sides) plume(b, P, at3(at, R, s, [x * 27, 0, 392]), app(R, [0, 0, 1]), 30 * s, (150 + 330 * burn) * s, burn, T); }; if (!behind) fire(); const O = { beams: B, look: { acc: ACC[i] } }, g = at3(at, R, s, [0, (1 - gear) * 70, 0]), cutX = (M, p) => j.way ? shorn(M, p, R, s, DOORX, 0, j.way) : M; paint([...(gear > 0.02 ? faces(b, P, cutX(gearMesh(), g), { at: g, R, scale: s }, null, O) : []), ...faces(b, P, cutX(jetMesh(), at), { at, R, scale: s }, null, O)]);
      if (!j.way && q[2]>400*s && q[2]<9000*s) {
        const canopy=at3(at,R,s,[0,57,-93]);
        if (dot(app(R,[0,1,0]),sub(P.pos,canopy))>0)
          spot(b,P,canopy,54*s,'#aaddff',.42);
        for (const x of sides) spot(b,P,at3(at,R,s,[268*x,7,69]),21*s,x<0?'#fa2822':'#20ffd5',.75);
      }
      if (behind) fire(); } });
  }
  function plume(c, P, a, dir, w, len, k, T) {
    const A = P.proj(a); if (!A) return; const zA = P.view(a)[2], zE = P.view(add(a, dir, len))[2], near1 = P.near + 6; if (zA <= near1 + 5) return; if (zE < near1) len *= (zA - near1) / (zA - zE); k *= clamp((zA - near1 - 5) / 500, 0, 1); const Z = P.proj(add(a, dir, len)); if (!Z) return; if (k <= 0.01) return; const dx = Z[0] - A[0], dy = Z[1] - A[1], l = hypot(dx, dy) || 1, W = w * P.f / A[2], W2 = w * 0.3 * P.f / Z[2], nx = -dy / l, ny = dx / l;
    lay(c, () => { for (const [m, col, al] of [[1, '#ff7a3a', 0.45], [0.7, '#7fb6ff', 0.6], [0.36, '#ffffff', 0.9]]) { const g = c.createLinearGradient(A[0], A[1], Z[0], Z[1]); g.addColorStop(0, rgba(col, al * k)); g.addColorStop(1, rgba(col, 0)); shape(c, [[A[0] + nx * W * m, A[1] + ny * W * m], [Z[0] + nx * W2 * m, Z[1] + ny * W2 * m], [Z[0] - nx * W2 * m, Z[1] - ny * W2 * m], [A[0] - nx * W * m, A[1] - ny * W * m]]); c.fillStyle = g; c.fill(); } glow(c, A[0], A[1], W * (3 + 0.2 * wob(T, 1)), '#ffb070', 0.6 * k); });
  }
  // A smoke trail through points of a path, soft and in one colour: pos(t) for the last n steps.
  function trailOf(c, P, pos, T, t0, len, n, w, col, a) {
    const pts = []; for (let k = 0; k <= n; k++) { const t = T - len * k / n; if (t < t0) break; const q = P.proj(pos(t)); pts.push(q && [q[0], q[1], w * (0.35 + 1.5 * pow(k / n, 0.7)) * P.f / q[2], 1 - k / n]); }
    for (const [m, al, cc] of [[1, 0.42, col], [0.55, 0.5, tint(col, white, 0.28)]]) for (let k = 0; k < pts.length - 1; k++) { const p = pts[k], q = pts[k + 1]; if (!p || !q || (abs(p[0]) > vX + 200 && abs(q[0]) > vX + 200)) continue; const dx = q[0] - p[0], dy = q[1] - p[1], l = hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, f = a * al * pow((p[3] + q[3]) / 2, 0.45), e = 0.6; c.beginPath(); c.moveTo(p[0] + nx * p[2] * m - dx / l * e, p[1] + ny * p[2] * m - dy / l * e); c.lineTo(q[0] + nx * q[2] * m, q[1] + ny * q[2] * m); c.lineTo(q[0] - nx * q[2] * m, q[1] - ny * q[2] * m); c.lineTo(p[0] - nx * p[2] * m - dx / l * e, p[1] - ny * p[2] * m - dy / l * e); c.closePath(); c.fillStyle = rgba(cc, f); c.fill(); }
  }

  // The last smoke in the sky: a solid ribbon, darker at its edge and lit along one side, thin at the jet and wide where it is old.
  function ribbon(c, P, pos, T, t0, n, w, col, S) {
    const L = []; for (let k = 0; k <= n; k++) { const e = 1 - k / n, t = T - (T - t0) * (1 - e * e), q = P.proj(pos(t)); if (!q) { if (L.length) break; continue; } const age = T - t; L.push([q[0], q[1], w * (0.3 + 0.85 * rise(age, 0, 1.6)) * rise(t - t0, -0.02, 0.4) * P.f / q[2]]); }
    if (L.length < 2) return; const N = L.map((p, i) => { const a = L[max(0, i - 1)], z = L[min(L.length - 1, i + 1)], dx = z[0] - a[0], dy = z[1] - a[1], l = hypot(dx, dy) || 1; return [-dy / l, dx / l]; });
    for (const [m, o, cc] of [[1, 0, tint(col, S, 0.3)], [0.8, 0, col], [0.26, -0.36, tint(col, white, 0.5)]]) { const side = s => L.map((p, i) => { const r = p[2] * (o + s * m), up = N[i][1] > 0 ? 1 : -1; return [p[0] + N[i][0] * r * (o ? up : 1), p[1] + N[i][1] * r * (o ? up : 1)]; }); shape(c, [...side(1), ...side(-1).reverse()]); c.fillStyle = cc; c.fill(); }
  }

  // ================= The key and the alarm post it goes into. =================
  const KEYH = 545, keyArt = lazy(() => drawing(root.SentaiKeys.renderKey('changeman', 'after'), 480, 1090)), outline = pts => pts.map(([x, y]) => [x - 120, KEYH - y]);
  const keyMesh = lazy(() => {
    const blue = mats.metal('#5b86bd', { metal: 0.45 }), brass = mats.metal('#e8b440', { metal: 0.55 }), dark = mats.metal('#6d6458');
    const q = (a, k, z, n) => range(n, i => { const u = (i + 1) / n; return [(1 - u) ** 2 * a[0] + 2 * u * (1 - u) * k[0] + u * u * z[0], (1 - u) ** 2 * a[1] + 2 * u * (1 - u) * k[1] + u * u * z[1]]; });
    const bow = outline([[14, 22], ...q([14, 22], [120, 2], [226, 22], 6), [226, 140], ...q([226, 140], [226, 212], [120, 256], 6), ...q([120, 256], [14, 212], [14, 140], 6)]).reverse();
    const blade = outline([[96, 290], [158, 290], [158, 512], [140, 536], [114, 536], [114, 516], [98, 516], [98, 500], [114, 500], [114, 478], [90, 478], [90, 462], [114, 462], [114, 440], [98, 440], [98, 424], [114, 424], [114, 402], [90, 402], [90, 386], [114, 386], [114, 364], [98, 364], [98, 348], [114, 348], [114, 326], [96, 326]]).reverse();
    return join(move(plate0(bow, 26, blue, { bevel: 3.5 }), { at: [0, 0, -13] }), move(block0(40, 60, 16, dark, { bevel: 2 }), { at: [0, 262, 0] }), move(block0(56, 38, 22, brass, { bevel: 3 }), { at: [0, 253, 0] }), move(plate0(blade, 14, brass, { bevel: 1.6, fan: true }), { at: [0, 0, -7] }));
  });
  function drawKey(c, P, k, B, a = 1) {
    paint(faces(c, P, keyMesh(), { at: k.at, R: k.R, scale: k.s }, null, { beams: B, alpha: a }));
    const n = app(k.R, [0, 0, -1]), ahead = dot(n, sub(P.pos, add(k.at, app(k.R, [0, 400 * k.s, 0])))) > 0; if (!ahead) return;
    const p = (u, v) => at3(k.at, k.R, k.s, [(u - 0.5) * 240, lerp(KEYH, 0, v), -13.8]);
    c.save(); c.globalAlpha *= a; sheet(c, P, p, keyArt(), { nu: 3, nv: 6, alpha: true, back: null }); c.restore();
  }
  // The post stands on the edge of the apron, looking up the runway: a steel cabinet, the key's slot in its top, a drum that writes
  // down what the ground is doing, and somebody's tin mug.
  const POST = [3050, 0, -5000], PYAW = -0.36, PR3 = turn(0, PYAW, 0), post3 = v => at3(POST, PR3, 1, v), KS = 0.052, SLOTY = 53.4, NEEDLE = [13.5, 49, -4];
  const postMesh = lazy(() => {
    const K = steelM(), pn = details.all(details.panel({ inset: 0.06 }), details.rivets([[0.04, 0.04], [0.96, 0.04], [0.96, 0.96], [0.04, 0.96], [0.5, 0.04], [0.5, 0.96]], 0.012));
    return join(skin(box(58, 4, 44, K.conc, [0, 2, 0], null, { bevel: 0.8 }), i => jointed(i, 1, 1)), skin(box(40, 40, 28, K.od, [0, 24, 0], null, { bevel: 1.6 }), () => pn), over(skin(box(40.6, 4, 28.6, K.ye, [0, 8, 0], null, { bevel: 0.3 }), () => hazard(9)), 2),
      box(46, 5, 34, K.od2, [0, 46.5, 0], null, { bevel: 1.2 }), over(box(9, 4.4, 20, K.br, [-6, 51, 0], null, { bevel: 0.8 }), 1), over(box(2.6, 0.6, 14.5, K.bk, [-6, 53.3, 0], null, { bevel: 0.1 }), 3), over(cyl(7.6, 1.2, 18, K.st, [-6, 48.9, 0]), 0),
      // the beacon's stalk, the drum's cradle, a conduit into the ground, a field telephone on its hook
      cyl(1.1, 26, 6, K.st, [-19, 48, 8]), cyl(4.4, 2.4, 10, K.bk, [-19, 74, 8]), ...sides.map(s => box(1.2, 9, 5, K.st, [14 + s * 8, 53, 3])), box(18, 1.4, 10, K.dk, [14, 49.6, 2]), tube([[21, 12, 6], [29, 12, 6], [31, 8, 6], [31, 0, 6]], 1.6, 6, K.st), box(3, 14, 7, K.bk, [21.6, 32, -4], null, { bevel: 0.8 }), tube(range(9, i => [23 + 2.2 * sin(i * 0.8), 26 - i * 1.6, -4 + 1.4 * cos(i * 1.7)]), 0.5, 4, K.bk));
  });
  // The station's enamel map. The five compass points also register the
  // fractures. Leave their centre at the original needle position.
  const enamel=['#fd4833','#373650','#2599ff','#fffdf0','#ff65ae'];
  function ringMetal(c,x,y,r) {
    return fade(c,x-r,y-r*.6,x+r,y+r*.6,'#293749','#fff3c2','#7e623f','#efc875','#fff7bc','#493844','#e69955');
  }
  function screw(c,x,y,r) {
    disc(c,x,y+1,r+1,'#080e16');
    disc(c,x,y,r,fade(c,x,y-r,x,y+r,'#ffefd6','#8b96a0','#3b3d40'));
    line(c,[[x-r*.6,y+r*.5],[x+r*.6,y-r*.5]],'#121724',r*.32);
  }
  const crestArt=lazy(()=>texture(384,384,(c,w)=>{
    c.translate(w/2,w/2);
    const gold=ringMetal(c,0,0,176);
    disc(c,0,0,188,'#0b101c');
    circle(c,0,0,179,gold,12);
    circle(c,0,0,161,'#86a6c3',2);
    for(let i=0;i<80;i++){
      c.rotate(tau/80);
      c.fillStyle=i%4?'#b6c1bd':'#ffcb73';
      c.fillRect(-1.4,163,2.8,i%4?4:9);
    }
    c.save();
    c.beginPath(); c.arc(0,0,158,0,tau); c.clip();
    c.fillStyle=pool(c,-57,-73,255,'#74d5ff','#1c65ab','#133365','#040e21');
    c.fillRect(-160,-160,320,320);
    for (const [x,y,r] of [[-46,-34,40],[-58,20,34],[44,-44,36],[52,14,30],[10,66,26]]) {
      const coast=range(48,i=>{
        const a=i/48*tau, q=r*(.7+.42*noise(floor(i/4)+x)+.24*noise(i+2*x));
        return [1.48*(x+cos(a)*q),1.48*(y+sin(a)*q)];
      });
      poly(c,coast,fade(c,0,-142,0,156,'#aeca76','#378269','#0a484e'),'#94f2b3',2);
    }
    for (let i=-3;i<=3;i++) {
      const r=abs(i)*38;
      c.beginPath(); c.ellipse(0,0,r,158,0,0,tau); c.strokeStyle='#dcfaff57'; c.lineWidth=1.5; c.stroke();
      line(c,[[-158,i*39],[158,i*39]],'#ffffff48',1.5);
    }
    c.restore();
    ARMS.forEach((a,i)=>{
      const p=(r,t)=>[cos(a)*r+sin(a)*t,-sin(a)*r+cos(a)*t];
      poly(c,[p(2,0),p(87,24),p(182,0),p(87,-24)],enamel[i],'#101e38',7);
      poly(c,[p(5,0),p(87,24),p(182,0)],'#060a275a');
      poly(c,[p(2,0),p(87,24),p(182,0),p(87,-24)],'#ffffff00',gold,4);
      line(c,[p(15,0),p(176,0)],'#ffffff9a',2);
    });
    disc(c,0,0,22,gold); disc(c,0,0,16,'#122036');
    disc(c,0,0,12,pool(c,-4,-5,15,'#ffffff','#8cffe0','#168992'));
  }));
  const cabinet=lazy(()=>texture(456,408,(c,w,h)=>{
    // Stamped steel, worn at the catches. No type to resolve on a phone.
    c.fillStyle=fade(c,0,0,w,h,'#273038','#565c50','#262f30','#101924');
    c.fillRect(0,0,w,h);
    for(let i=0;i<1600;i++) {
      c.fillStyle=i%2?'#b49c6842':'#060a162d';
      c.fillRect(noise(4*i)*w,noise(4*i+10)*h,noise(i)*6+1,noise(i+40)*4);
    }
    for(const d of [4,9,19,22]) {
      c.strokeStyle=d%2?'#0b1118':'#979988'; c.lineWidth=3;
      c.strokeRect(d,d,w-2*d,h-2*d);
    }
    for(const x of [48,408]){
      for(const y of [47,362]) screw(c,x,y,10);
      for(let j=0;j<8;j++){
        c.fillStyle='#111b22'; c.fillRect(x-15,213+j*14,30,10);
        c.fillStyle='#85857c'; c.fillRect(x-15,213+j*14,30,3);
      }
      for(let j=0;j<3;j++){
        disc(c,x,99+j*31,12,'#121c20');
        disc(c,x,99+j*31,8,j===0?'#ffb039':'#6d4226');
        disc(c,x-2,96+j*31,2,'#ffffff9a');
      }
    }
    c.fillStyle='#111722'; c.fillRect(109,27,238,27);
    for(let i=0;i<13;i++) {
      const x=113+17*i;
      poly(c,[[x,50],[x+12,31],[x+22,31],[x+10,50]],'#eeb54c');
    }
  }));
  const beaconGlass = mats.glass('#ff9a2c', { alpha: 0.75, emit: 0.35 }), beaconMesh = lazy(() => move(lathe([[4, 0], [4.2, 6], [3, 9], [0, 10]], 12, beaconGlass), { at: [-19, 76.4, 8] })), drumMesh = lazy(() => skin(cyl(5.4, 15, 16, mats.paint('#efe9d6', { spec: 0.1 }), [6.5, 56, 3], [0, 0, -PI / 2]), () => null)), mugMesh = lazy(() => { const K = steelM(), e = mats.paint('#e8ecec', { spec: 0.6 }); return join(lathe([[0, 0], [2.7, 0], [2.9, 6], [2.5, 6], [2.4, 4.6], [0, 4.6]], 14, i => i > 3 ? mats.matte('#4a2c1a') : i === 2 ? K.re : e, { hard: true }), tube(range(7, i => [2.7 + 2.1 * sin(i / 6 * PI), 1.2 + 3.8 * i / 6, 0]), 0.4, 5, e)); });
  // What the needle has written: quiet, a jump when the drill lands, a storm, and the calm line at the end.
  function quakeAt(T) { return 0.05 + 0.9 * rise(T, 29.8, 30.3) * (1 - 0.45 * rise(T, 31, 34)) + 0.7 * rise(T, 36.4, 39); }
  const trace = T => quakeAt(T) * (0.6 * sin(T * 17) + 0.4 * sin(T * 29 + 1));
  function postItems(items, b, c, P, B, T, o = {}) {
    const q = P.view(POST); if (q[2] < -60 || q[2] > 9000) return; const near = q[2] < 1600, sh = o.shake || 0, at = add(POST, [sh * 0.3 * wob(T * 2, 1), 0, 0]), W = v => at3(at, PR3, 1, v), O = { beams: B };
    items.push({ d: depthKey(P, POST), draw: () => {
      paint([...faces(b, P, postMesh(), { at, R: PR3 }, null, O), ...(near ? [...faces(b, P, drumMesh(), { at, R: PR3 }, null, O), ...faces(b, P, mugMesh(), { at: W([12 + (o.mug || 0) * 7, 49, -12]), R: mul(PR3, turn(0, 0.7 + (o.mug || 0) * 2.4, sh * 0.05 * wob(T * 2, 5))) }, null, { ...O, detail: true })] : [])]);
      if (near) {
        sheet(b,P,(u,v)=>W([(u-.5)*38,43-v*34,-14.15]),cabinet(),{nu:3,nv:3,alpha:true,back:null,L:null});
        sheet(b, P, (u, v) => W([(u - 0.5) * 27, 38 - v * 27, -14.3]), crestArt(), { nu: 3, nv: 3, alpha: true, back: null, L: null });
        // Rings of the drum's paper, with the needle's line round it.
        const drum = (a, x) => W([6.8 + x * 14.4, 56 + 5.5 * sin(a), 3 - 5.5 * cos(a)]), rec = o.rec ?? 1, pts = []; for (let i = 0; i <= 46; i++) { const a = -0.55 + i / 46 * 2.1, p = P.proj(drum(a, 0.5 + 0.42 * trace(T - i * 0.045) * rec)); if (p) pts.push(p); } if (pts.length > 2) line(b, pts, quakeAt(T) > 0.3 ? '#c22a22' : '#2b3c7a', clamp(0.24 * P.f / q[2], 0.9, 4)); const n0 = P.proj(W([20, 50, -9])), n1 = P.proj(drum(-0.55, 0.5 + 0.42 * trace(T) * rec)); if (n0 && n1) line(b, [n0, n1], '#30343c', clamp(0.5 * P.f / q[2], 1, 6));
        const k = o.crack || 0; if (k > 0.01) { const cen = [0, 24.5, -14.6]; ARMS.forEach((a0, i) => { const L = 21 * k, p = range(9, j => { const r = L * j / 8, a = crackAt(i, r * 100) ; return P.proj(W([cen[0] + cos(a) * r, cen[1] + sin(a) * r, cen[2]])); }).filter(Boolean); if (p.length > 2) { const w = clamp(1.7 * P.f / q[2], 1.5, 22); line(b, p, '#0c0912', w * 1.6); lay(c, () => { line(c, p, rgba(FIVE[i], 0.9), w); line(c, p, rgba(white, 0.8), w * 0.35); const e = p[p.length - 1]; glow(c, e[0], e[1], w * 9, FIVE[i], 0.7 * k); }); } }); }
      }
      if (o.key) drawKey(b, P, { at: W([-6, o.key.y, 0]), R: mul(PR3, turn(0, o.key.a, 0)), s: KS }, B);
      paint(faces(b, P, beaconMesh(), { at, R: PR3 }, null, O));
    } });
    if (o.beacon > 0.02) { const h = W([-19, 81, 8]), a = T * 3.4, dir = [cos(a), -0.05, sin(a)], f = max(0, dot(dir, norm(sub(P.pos, h)))); spot(c, P, h, 46 + 60 * pow(f, 6), '#ffa23a', (0.5 + 0.4 * pow(f, 6)) * o.beacon); lay(c, () => { for (const s of sides) { const e = add(h, mul3(dir, s), 110), p = P.proj(h), z = P.proj(e), fk = clamp((P.view(e)[2] - 40) / 110, 0, 1); if (p && z && fk > 0) { const g = c.createLinearGradient(p[0], p[1], z[0], z[1]); g.addColorStop(0, rgba('#ffb04a', 0.4 * o.beacon * fk)); g.addColorStop(1, rgba('#ffb04a', 0)); const dx = z[0] - p[0], dy = z[1] - p[1], l = hypot(dx, dy) || 1, w = 16 * P.f / q[2]; shape(c, [p, [z[0] - dy / l * w, z[1] + dx / l * w], [z[0] + dy / l * w, z[1] - dx / l * w]]); c.fillStyle = g; c.fill(); } } }); }
  }

  // ================= Under the field: the shaft, the cavern, the wheel and its five guardians. The wheel's floor is y = 0 here. =================
  const HOLE = 1330, ROOF = 5300, SHAFT = 5200, SR = 1420;
  // Broken mineral washes. A transparent triangular stamp sits on each
  // lit facet, so the light from the drill still rolls over the strata.
  const shale=lazy(()=>range(8,k=>texture(224,224,(c,w,h)=>{
    const seed=71*k, rnd=i=>noise(i+seed);
    shape(c,[[0,0],[w,0],[0,h]]); c.clip();
    const edge=k%2?'#96d7e0':'#edba89';
    c.fillStyle=fade(c,0,0,40,h,'#08071837','#1a15301b','#06041eaf');
    c.fillRect(0,0,w,h);
    const slope=.45*(rnd(4)-.5);
    for(let j=-2;j<18;j++){
      const y=j*14+9*rnd(20+j);
      const pts=range(13,i=>[i*20,y+i*slope*17+9*rnd(i+j*35)]);
      poly(c,[...pts,...pts.slice().reverse().map(([x,y],i)=>[x-7,y+3+rnd(i*7+j)*11])],rgba('#080f27',rnd(j)*.4));
      line(c,pts,rgba(edge,rnd(j+6)*.32),1+rnd(j+1)*1.8);
    }
    for(let i=0;i<70;i++){
      const x=w*rnd(i+77), y=h*rnd(i*7+2), a=3+27*rnd(i+44);
      poly(c,[[x,y],[x+a,y-5],[x+a*.6,y+2],[x+a*.22,y+7]],i%3?'#0f09232c':'#ffd6a324');
    }
    for(let i=0;i<3;i++) {
      const x=(.15+.4*i)*w, vein=range(12,j=>[x-j*6+31*rnd(i*31+j),j*22]);
      line(c,vein,'#0a0d218a',5);
      line(c,vein.map(([x,y])=>[x+3,y]),rgba(edge,i===k%5?.42:.08),1.7);
    }
  })));
  function bedrock(c,P,M,at,O,cavern=false) {
    const fs=faces(c,P,M,{at},null,O), screen=[];
    // On phones, use the lit rock alone during the fast shaft dives.
    if (LITE && !cavern) { paint(fs); return; }
    // Paint in the same depth order. Keep near-plane clips and distant
    // chips on the ordinary shaded path, especially in the narrow shaft.
    fs.sort((a,b)=>b.d-a.d);
    for (const item of fs) {
      item.draw();
      const f=item.f, v=f?.v;
      if (!v || v.length!==3 || f.quad===undefined) continue;
      if (LITE && f.quad%3===1) continue;
      const [a,b,d]=v.map(i=>screen[i]??=P.proj(add(M.V[i],at)));
      if(!a || !b || !d) continue;
      const x=b[0]-a[0], y=b[1]-a[1], u=d[0]-a[0], t=d[1]-a[1];
      const span=sqrt(abs(x*t-y*u))*DET;
      if (span<(LITE?68:34)) continue;
      const stamp=shale()[(f.quad+v[1])%8], w=stamp.width;
      c.save(); c.globalAlpha*=.52*rise(span,LITE?68:34,LITE?125:90)*rise(min(a[2],b[2],d[2]),P.near,450);
      c.transform(x/w,y/w,u/w,t/w,a[0],a[1]);
      c.drawImage(stamp,0,0); c.restore();
    }
  }
  // Five geodes behind the sleepers. Their centres stay dark. The outer
  // points catch the same colours as the five enamel arms of the dial.
  const geodes=lazy(()=>FIVE.map((ink,k)=>texture(480,420,(c,w,h)=>{
    const rnd=i=>noise(i*7+50*k), rim=tint(ink,'#a1efff',.31);
    for(let i=0;i<95;i++) {
      const x=4+470*rnd(i+17), rear=i<60, ceiling=i%4===0;
      const v=ceiling?-1:1, y=ceiling?0:h, r=5+24*rnd(i+65);
      const height=(.2+rnd(i)*.8)*(ceiling?146:rear?110+Math.abs(x-240)*.86:76);
      const tip=[x+(230-x)*rnd(i+46)*.28,y-height*v];
      const A=[tip[0]-r,tip[1]+v*height*.17], B=[tip[0]+r,tip[1]+v*height*.19];
      const foot=[x+r*.15,y], mid=[tip[0]+r*.19,tip[1]+v*height*.29];
      poly(c,[tip,A,[x-r,y],[x+r,y],B],fade(c,...tip,...foot,rgba(rim,.55),'#253052','#0b0d22'));
      poly(c,[tip,B,[x+r,y],foot,mid],'#09061d8e');
      poly(c,[tip,A,mid,B],rgba(rim,rnd(i+8)*.6));
      line(c,[tip,A,[x-r,y]],rgba(rim,.62),1.3);
      line(c,[tip,mid,foot],rgba('#fffdea',rnd(i+42)*.45),1);
    }
    for(let i=0;i<180;i++) disc(c,480*rnd(i+132),420*rnd(i+39),rnd(i+89)*1.5,rgba(rim,.85));
    c.globalCompositeOperation='destination-in';
    c.fillStyle=fade(c,0,0,0,h,'#0000','#000','#000','#000','#000','#0000'); c.fillRect(0,0,w,h);
    c.fillStyle=fade(c,0,0,w,0,'#0000','#000','#000','#000','#000','#000','#0000'); c.fillRect(0,0,w,h);
  })));
  function grotto(c,P,T) {
    ARMS.forEach((a,i)=>{
      const at=pol(5140,a,1660), q=P.view(at);
      if(q[2]<1900 || abs(q[0])>vX*q[2]/P.f+2400) return;
      const point=(dx,y)=>add(at,[-sin(a)*dx,y,cos(a)*dx]);
      const alpha=rise(q[2],1900,3800), k=wakeOf(i,T);
      c.save(); c.globalAlpha*=alpha*(.46+.34*k);
      if (LITE) {
        // A single tangent plane on a phone, using the projected rise and
        // run at its centre. No per-cell clipping behind the five creatures.
        const p=P.proj(at), right=P.proj(point(225,0)), up=P.proj(point(0,195));
        if (p && right && up) {
          c.transform((right[0]-p[0])/24,(right[1]-p[1])/24,(p[0]-up[0])/21,(p[1]-up[1])/21,p[0],p[1]);
          c.drawImage(geodes()[i],-240,-226);
        }
      } else model.pin(c,P,[point(-2230,-1750),point(2230,-1750),point(2230,2110),point(-2230,2110)],geodes()[i],{nu:2,nv:2,alpha:true});
      c.restore();
      spot(c,P,at,2190,FIVE[i],alpha*(.09+.18*k));
    });
  }
  const turningBand=soft(LITE?30:20,(c,p,o)=>{
    bandOf(c,p,0,0,1,1,wash(c,p(.5,0),p(.5,1),'#220c24b0','#ffdf9bbe','#7b34106f','#2b1c36c5','#ffe0b882'));
    for (const v of [.1,.84]) bandOf(c,p,0,v,1,.039,'#ffe8b594');
    for(const u of [.05,.4,.74]) bandOf(c,p,u,.36,.16,.28,'#291a2a93');
  });
  function carving(i) {
    const masonry=jointed(i,1,1);
    return soft(LITE?30:16,(c,p,o)=>{
      masonry(c,p,o);
      const w=clamp(o.px*.022,.6,4);
      bandOf(c,p,0,0,1,1,wash(c,p(0,0),p(0,1),'#0b12236b','#22162c27','#24163291'));
      for(const v of [.08,.9]) bandOf(c,p,0,v,1,.018,'#ffe2b0a3');
      const path=[p(0,.5),p(.5,.12),p(1,.5),p(.5,.88),p(0,.5)];
      line(c,path,'#1a102565',w*2.8); line(c,path,'#e9b573db',w);
      poly(c,[p(.34,.5),p(.5,.29),p(.66,.5),p(.5,.71)],'#27223d','#ffdd99ae',w);
    });
  }

  const rockK = lazy(() => ['#212239','#27243b','#34304c','#39334b','#473a4a','#534051'].map(c => mt(c, { spec: 0.07 })));
  const inward = M => { for (const f of M.F) { const q = f.v.map(k => M.V[k]), n = norm(cross(sub(q[1], q[0]), sub(q[2], q[0]))), m = mul3(q.reduce((s, p) => add(s, p)), 1 / q.length), to = [-m[0], (M.midY ?? m[1]) - m[1], -m[2]]; if (dot(n, to) > 0) f.v = [...f.v].reverse(); f.n = dot(n, to) > 0 ? n : mul3(n, -1); delete f.N; } return M; };
  // Rock in facets: every cell cut in two along its shorter lean, coloured by its layer and a slow drift, so it reads as strata and not as tiles.
  const facets = (M, layer) => { const K = rockK(), F = []; M.F.forEach((f, i) => { const v = f.v, cut = i % 2 ? [[0, 1, 2], [0, 2, 3]] : [[0, 1, 3], [1, 2, 3]]; for (const t of cut) { const q = t.map(k => v[k]), m = mul3(q.reduce((s, k) => add(s, M.V[k]), [0, 0, 0]), 1 / 3), a = atan2(m[2], m[0]), l = layer(m, a); F.push({ v: q, n: [0, 1, 0], m: K[floor(clamp(l, 0, 0.999) * K.length)], quad: i }); } }); return { V: M.V, F, midY: M.midY }; };
  const strata = (m, a, s = 0) => frac(m[1] / 1900 + 0.22 * sin(a * 2 + s) + 0.35 * fbm(cos(a) * 1.6 + 5 + s, m[1] / 900 + 9, 2));
  // One length of the shaft, used again and again down the way: strata, with things of every age caught in the wall.
  const shaftMesh = lazy(() => [0, 1].map(e => { const n = LITE ? 14 : 20, rows = LITE ? 8 : 10, K = rockK(), wrap1 = (i, j) => noise((i % n) * 7 + (j % rows) * 13 + e * 100 * (j % rows ? 1 : 0)); return inward(facets(surface((u, v) => { const i = round(u * n), j = round(v * rows), r = SR * (0.88 + 0.26 * wrap1(i, j)), a = u * tau; return [cos(a) * r, v * SHAFT + (j % rows ? 200 * (wrap1(i + 3, j) - 0.5) : 0), sin(a) * r]; }, n, rows, rockK()[0], { seam: true }), (m, a) => frac(m[1] / SHAFT * 3 + 0.1 * sin(a * 2)) * 0.8 + 0.2 * noise(m[0] + m[1]))); }));
  const boneM = lazy(() => mats.matte('#e6d9bc', { spec: 0.12 }));
  const fossils = lazy(() => { const B1 = boneM(), K = steelM(), spiral = tube(range(LITE ? 22 : 34, i => { const a = i * 0.42, r = 24 + a * 21; return [cos(a) * r, sin(a) * r, 0]; }), t => 12 + 48 * t, less(7, 5), mats.matte('#c9a274')), ribs = range(7, i => tube(range(6, k => { const a = -0.2 + k * 0.62, r = 250 - i * 16 - abs(i - 2) * 12; return [i * 105 - 320, cos(a) * r, -sin(a) * r * 0.55]; }), t => 20 - 13 * t, 5, B1)), spine1 = range(12, i => box(66, 50, 60, B1, [i * 74 - 420, 235 - abs(i - 4) * 12, 0], null, { bevel: 10 })), skull = join(box(230, 170, 90, B1, [-600, 220, -10], [0, 0, 0.2], { bevel: 34 }), box(210, 54, 70, B1, [-660, 90, -14], [0, 0, 0.32], { bevel: 14 }), over(move(ball(34, mats.matte('#2a2028'), 8, 5), { at: [-590, 245, -58] }), 30), ...range(6, i => over(lathe([[12, 0], [2, -44]], 4, B1, { hard: true }).V ? move(lathe([[2, 0], [12, 44]], 4, B1, { hard: true }), { at: [-700 + i * 34, 112 + i * 8, -52] }) : null, 20)));
    const crystal = join(...range(7, i => move(lathe([[46, 0], [54, 190 + 160 * noise(i)], [0, 300 + 200 * noise(i)]], 6, mats.metal(['#7fd0ff', '#b99aff', '#ffb0d8'][i % 3], { metal: 0.3, emit: 0.3 }), { hard: true }), { at: [(i - 3) * 60, 0, 0], turn: [-0.9 + 0.5 * noise(i + 4), 0, (3 - i) * 0.22] }))), pipe1 = join(tube([[-700, 0, 0], [-240, 0, 0], [-160, 60, -40], [300, 60, -40], [700, 60, -20]], 44, 8, K.st), ...[-420, 40, 420].map(x => cyl(58, 40, 8, K.re, [x, x > -200 ? 60 : 0, x > -200 ? -40 : 0], [0, 0, -PI / 2])));
    return [pipe1, spiral, join(...ribs, ...spine1, skull), crystal, spiral, crystal]; });
  // The five colours that run down the wall, one below each crack of the crest.
  function wallVeins(b, P, y0, y1, k, shift = 0) { lay(b, () => { for (let i = 0; i < 5; i++) { let last = null; for (let y = Math.ceil(y0 / 260) * 260; y <= y1; y += 260) { const q0 = round(y / 260), a = ARMS[i] + 0.22 * (noise(i * 17 + ((q0 % 40) + 40) % 40) - 0.5), p = P.proj(pol(SR * 0.93, a, y + shift)); const nk = p && last ? k * clamp((min(p[2], last[2]) - 60) / 400, 0, 1) : 0; if (nk > 0.01) { const w = clamp(34 * P.f / p[2], 1, 90); line(b, [last, p], rgba(FIVE[i], 0.45 * nk), w); line(b, [last, p], rgba(tint(FIVE[i], white, 0.65), 0.85 * nk), w * 0.34); if (q0 % 2) glow(b, p[0], p[1], w * 8, FIVE[i], 0.34 * nk); } last = p; } } }); }
  function shaftScene(b, P, B, y0, o = {}) { // segments from the cavern's roof up; y0 = height of the lowest one
    const items = [], F = fossils(); for (let j = 0; j < 5; j++) { const y = y0 + j * SHAFT, near = abs(P.pos[1] - y - SHAFT / 2) < 14000; if (!near) continue; items.push({ d: abs(P.pos[1] - y - SHAFT / 2) + 4000, draw: () => bedrock(b,P,shaftMesh()[((round(y/SHAFT)%2)+2)%2],[0,y,0],{beams:B}) }); }
    paint(items); wallVeins(b, P, max(y0, P.pos[1] - 11000), P.pos[1] + 9000, o.vein ?? 1);
    const things = []; for (let j = floor((P.pos[1] - 9000) / 1650); j < (P.pos[1] + 9000) / 1650; j++) { const y = 900 + j * 1650, a = j * 2.4 + 0.6; const gk = 1 - rise(abs(y - P.pos[1]), 7400, 8900); if (y < y0 || gk < 0.03) continue; const at = pol(SR * 0.93, a, y); things.push({ d: depthKey(P, at), draw: () => paint(faces(b, P, F[((j % 6) + 6) % 6], { at, turn: [0, PI / 2 - a + PI, 0], scale: 0.95 * gk }, null, { beams: B })) }); } return things;
  }
  // The cavern: a dome of rock with the shaft in its crown, a floor of old stone, and teeth of stone round the edge.
  const cavernMesh = lazy(() => { const n = LITE ? 22 : 32, K = rockK(), PROF = [[5500, -20], [6500, 900], [6600, 2100], [5900, 3300], [4500, 4400], [2800, 5050], [HOLE + 40, ROOF]], pt = (i, j) => { const a = i / n * tau, k = j && j < PROF.length - 1 ? 0.9 + 0.22 * noise((i % n) * 5 + j * 17) : 1; return [cos(a) * PROF[j][0] * k, PROF[j][1] + (j && j < PROF.length - 1 ? 300 * (noise((i % n) * 3 + j * 11) - 0.5) : 0), sin(a) * PROF[j][0] * k]; }, M = { V: [], F: [], midY: 1500 };
    PROF.forEach((_, j) => { for (let i = 0; i < n; i++) M.V.push(pt(i, j)); }); for (let j = 0; j < PROF.length - 1; j++) for (let i = 0; i < n; i++) M.F.push({ v: [j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i], n: [0, 1, 0], m: K[0] }); return inward(facets(M, (m, a) => clamp(0.8 * strata(m, a) + 0.25 * noise(m[0]) - 0.1, 0, 0.99))); });
  const caveFloor = lazy(() => { const n = LITE ? 22 : 32, R = [2500, 3100, 3700, 4500, 5600], V = [], F = [], S = ['#55495e','#42394d','#4a445c','#594c56'].map(c => mt(c, { spec: 0.1 })); R.forEach((r, j) => { for (let i = 0; i < n; i++) V.push(pol(r, i / n * tau, j > 2 ? 120 * noise(i * 3 + j) - 30 : 0)); }); for (let j = 0; j < R.length - 1; j++) for (let i = 0; i < n; i++) F.push({ v: [j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i], n: [0, 1, 0], m: S[floor(noise(i * 7 + j * 5) * 4)], d: j < 2 ? jointed(i * 3 + j, 2, 1) : seams(i + j) }); return upright({ V, F }); });
  const spires = lazy(() => range(LITE ? 16 : 30, i => { const up = i % 2 === 0, h = (500 + 1300 * noise(i + 3)) * (up ? 0.5 : 0.62), a = (i + 0.35 + 0.4 * noise(i)) / (LITE ? 16 : 30) * tau, r = up ? 5000 + 500 * noise(i + 5) : 2700 + 2500 * noise(i + 5), M = lathe([[h * 0.2, 0], [h * 0.12, h * 0.4], [h * 0.05, h * 0.8], [0, h]], less(8, 5), rockK()[i % 6]); return { at: pol(r, a, up ? -40 : lerp(5150, 4300, clamp((r - 2700) / 2500, 0, 1)) + 150), M, turn: up ? [0, i, 0] : [PI, i, 0], up, inWay: !up && a > 3.1 && a < 4.8 }; }));

  // ---- The wheel: a millstone ring with a gear cut inside it and a jewel for each guardian. The drill stands where a hub would be. ----
  const W0 = 1270, W1 = 2320, WY = 560, HR = 12, HS = 33, HUBR = 822; // inside, outside, its top, the bearing's radius in its own units, its scale here, how far it stands from the middle
  const JEWEL = FIVE.map((c, i) => mats.glow(i === 1 ? '#8a6cff' : c, { emit: 0.25 }));
  const wheelMesh = lazy(() => {
    const n = LITE ? 30 : 50, S = ['#807070','#645161','#705b62'].map(c => mt(c, { spec: 0.14 })), Bz = mats.metal('#b98444', { metal: 0.55 }), Dk = mt('#5c5058'), out = [], ringP = (r, y) => range(n, i => pol(r, i / n * tau, y));
    const band = (r0, y0, r1, y1, mf, d) => { const A = ringP(r0, y0), Z = ringP(r1, y1), M = { V: [...A, ...Z], F: range(n, i => { const v = [i, (i + 1) % n, n + (i + 1) % n, n + i], q = v.map(k => [...A, ...Z][k]); return { v, n: norm(cross(sub(q[2], q[0]), sub(q[1], q[0]))), m: mf(i), d: d ? d(i) : null }; }) }; return M; };
    const T1 = [band(W0,WY,1560,WY,()=>Bz,()=>turningBand), band(1560,WY,2120,WY,i=>S[i%3],carving), band(2120,WY,W1,WY-40,()=>Bz,()=>turningBand), band(W1, WY - 40, W1, 120, i => S[(i + 1) % 3], carving), band(W0, 120, W0, WY, () => Dk)]; for (const M of T1) { for (const f of M.F) { const m = mul3(f.v.reduce((s, k) => add(s, M.V[k]), [0, 0, 0]), 0.25), want = M === T1[4] ? [-m[0], 0, -m[2]] : M === T1[3] ? [m[0], 0, m[2]] : [0, 1, 0], q = f.v.map(k => M.V[k]), c = cross(sub(q[1], q[0]), sub(q[2], q[0])); if (dot(c, want) > 0) f.v = [...f.v].reverse(); f.n = dot(f.n, want) < 0 ? mul3(f.n, -1) : f.n; } out.push(M); }
    for (let i = 0; i < 40; i++) { const a = (i + 0.5) / 40 * tau; out.push(box(60, 400, 100, Bz, pol(W0 - 22, a, 350), [0, -a, 0], { bevel: LITE ? 0 : 14 })); if (i % (LITE ? 2 : 1) === 0) out.push(box(120, 260, 190, i % 2 ? Bz : S[0], pol(W1 + 50, a, 320), [0, -a, 0], { bevel: LITE ? 0 : 20 })); }
return join(...out);
  });
  // What lies on top of the wheel: the five jewels in their brass and the arrows between them.
  const jewelMesh = lazy(() => { const Bz = mats.metal('#d29a50', { metal: 0.55 }), out = []; ARMS.forEach((a, i) => { out.push(move(lathe([[232, 0], [232, 26], [190, 40], [184, 22], [0, 22]], less(20, 12), j => j > 2 ? JEWEL[i] : Bz, { hard: true }), { at: pol(1840, a, WY) })); for (const s of [0.2, 0.3, 0.4, 0.5]) { const q = [pol(1690, a + s, WY + 3), pol(1840, a + s + 0.07, WY + 3), pol(1990, a + s, WY + 3), pol(1840, a + s + 0.03, WY + 3)]; out.push(upright({ V: q, F: [{ v: [0, 1, 3], n: [0, 1, 0], m: Bz }, { v: [1, 2, 3], n: [0, 1, 0], m: Bz }] })); } }); return join(...out); });
  const bedMesh = lazy(() => { const n = LITE ? 20 : 32, S = ['#6a6270', '#746a74'].map(c => mt(c)); return join(skin(lathe([[2560, 0], [2560, 90], [2400, 130], [900, 130]], n, i => S[i % 2], { hard: true }), i => jointed(i, 1, 1)), ...range(10, i => move(ball(74, mats.metal('#c9ced4', { metal: 0.6 }), less(10, 6), less(6, 4)), { at: pol(2380, i / 10 * tau, 160) }))); });
  const wellMesh = lazy(() => { const K = [mt('#5a4238'), mats.matte('#8a5230', { emit: 0.12 }), mats.matte('#c4702c', { emit: 0.35 }), mats.glow('#ffb04a', { emit: 0.8 })], M = surface((u, v) => { const a = u * tau, r = 930 * (1 - 0.3 * v) * (0.94 + 0.1 * noise(round(u * 18) % 18 + round(v * 4) * 19)); return [cos(a) * r, 128 - v * 2400, sin(a) * r]; }, 18, 4, K[0], { seam: true }), q = facets(M, () => 0); q.F.forEach(f => { f.m = K[min(3, floor(f.quad / 18))]; }); const W = inward(q), v0 = W.V.length; for (let k = 0; k < 18; k++) W.V.push(pol(700, k / 18 * tau, -2250)); W.F.push({ v: range(18, k => v0 + k), n: [0, 1, 0], m: mats.glow('#ffe6a0') }); return upright(W); });
  // The bearing itself, from the robot's own part 6, stood on its side: the round hub turns, its stub does not.
  const hubParts = lazy(() => { const S = solidsOf(robot([6])).map(M => { const xs = M.V.map(v => v[0]), cx = (max(...xs) + min(...xs)) / 2; return { M, cx, w: max(...xs) - min(...xs) }; }).filter(q => q.cx > 0), disc1 = S.reduce((a, q) => q.w > a.w ? q : a), stub = S.filter(q => q !== disc1), LK = robotLook(), c0 = [72, 397, 0], st = mats.metal('#aeb6bc', { metal: 0.55 }), dk = mats.metal('#4c545c', { metal: 0.5 }), z0 = min(...disc1.M.V.map(v => v[2])), z1 = max(...disc1.M.V.map(v => v[2]));
    const center = M => move(M, { at: [-c0[0], -c0[1], -c0[2]] }), bolts = range(8, i => { const a = i / 8 * tau; return over(move(lathe([[1.1, 0], [1, 0.7], [0, 0.8]], 6, st, { hard: true }), { at: [cos(a) * 9.4, sin(a) * 9.4, z0 + 0.4], turn: [-PI / 2, 0, 0] }), 2); }), race = over(move(lathe([[5.4, 0], [5.4, 1.1], [3.4, 1.4], [3, 0.4], [0, 0.4]], 12, i => i > 2 ? JEWEL2 : dk, { hard: true }), { at: [0, 0, z0 + 0.2], turn: [-PI / 2, 0, 0] }), 3), mark1 = over(box(1.6, 3.4, 0.6, mats.paint('#e23a2c'), [0, 9.2, z0 - 0.3]), 4);
    const grip = range(LITE ? 14 : 22, i => { const a = i / (LITE ? 14 : 22) * tau; return move(box(1.5, 1.6, z1 - z0 - 2, dk, [0, 0, 0], null, { bevel: 0.2 }), { at: [cos(a) * 12, sin(a) * 12, (z0 + z1) / 2], turn: [0, 0, a] }); }); return { hub: join(center(disc1.M), ...bolts, race, mark1, ...grip), stub: join(...stub.map(q => center(q.M))), z0, z1, LK }; });
  const JEWEL2 = mats.glow('#5cffbc', { emit: 0.7 });
  // side: +1 is the robot's left bearing (east), -1 its right. R carries its own frame (front -z) into the world.
  function hubFaces(b, P, B, side, at, R, s, spin, o = {}) { const H = hubParts(), cutAt = (M, R1) => o.over === undefined ? M : shorn(M, at, R1, s, o.over), F = side > 0 ? [1, 0, 0, 0, 1, 0, 0, 0, 1] : [-1, 0, 0, 0, 1, 0, 0, 0, 1], O = { beams: B, look: H.LK, ...o };
    const parts = [...faces(b, P, cutAt(side > 0 ? H.hub : hubL(), mul(R, turn(0, 0, spin))), { at, R: mul(R, turn(0, 0, spin)), scale: s }, null, O), ...faces(b, P, cutAt(side > 0 ? H.stub : stubL(), R), { at, R, scale: s }, null, O)];
    const z=H.z0-1.24, C=at3(at,R,s,[0,0,z]), eye=sub(P.pos,C), d=P.view(C)[2];
    // A rotating annular inlay. Keep the jewel and the working bolts visible.
    if (d>P.near+16*s && 22*s*P.f/d>16 && dot(app(R,[0,0,-1]),norm(eye))>.13) {
      const turn1=mul(R,turn(0,0,spin)), r=11.6;
      const q=[[-r,-r],[r,-r],[r,r],[-r,r]].map(([x,y])=>at3(at,turn1,s,[x,y,z]));
      if (o.over===undefined || q.every(v=>v[1]>o.over))
        parts.push({d:depthKey(P,C)-4*s,draw:()=>model.pin(b,P,q,dial(),{nu:LITE?1:3,nv:LITE?1:3,alpha:true})});
    }
    return parts;
  }
  const hubL = lazy(() => move(hubParts().hub, { scale: [-1, 1, 1] })), stubL = lazy(() => move(hubParts().stub, { scale: [-1, 1, 1] }));

  // ---- The guardians. Statues until they wake: every material goes from old stone to its own colours. ----
  const PAL = [
    { body: '#d2301f', belly: '#f2b544', dark: '#7a1420', horn: '#ffe2a0', mane: '#ff8a2c' },
    { body: '#241e46', belly: '#c58942', dark: '#0e1025', horn: '#ffba32', mane: '#463060' },
    { body: '#206ee0', belly: '#c4f1fe', dark: '#112467', horn: '#bfe8ff', mane: '#e9fbff' },
    { body: '#c3e1f9', belly: '#dca577', dark: '#236389', horn: '#ffbf55', mane: '#329cad' },
    { body: '#f0559e', belly: '#ffd2e2', dark: '#a01f64', horn: '#ffc24a', mane: '#ff9a5a' }
  ];
  const SKIN = lazy(() => PAL.map((p, i) => Object.fromEntries(Object.keys(p).map((k, j) => [k, mat('#8d8590', { spec: i === 2 || i === 3 ? 0.6 : 0.3, gloss: 26, rim: 0.35, wrap: 0.25, two: true })]))));
  const GEYE = FIVE.map(() => mats.glow('#2a2630', { emit: 0 }));
  function wakeUp(i, k, more = 0) { const S = SKIN()[i], st = { body: '#8d8590', belly: '#a09a9c', dark: '#6a6470', horn: '#a59c94', mane: '#958c98' }; for (const q in S) dye(S[q], tint(st[q], PAL[i][q], k), ((q === 'mane' ? 0.32 : q === 'horn' ? 0.2 : 0.1) + more) * k); dye(GEYE[i], tint('#2a2630', ['#fff2a0', '#ffd34a', '#e8ffff', '#7ff0ff', '#fff0b0'][i], k), k); }
  // A frame that looks along dir (its -z), as upright as it can.
  const lookR = (dir, up = [0, 1, 0]) => { const f = norm(dir), r = norm(cross(f, up)), u = cross(r, f); return [r[0], u[0], -f[0], r[1], u[1], -f[1], r[2], u[2], -f[2]]; };
  // Barbs fan away from the raised quill. Their endpoints travel with the
  // original feather vertices as the wings fold or turn over.
  const vane=side=>soft(LITE?32:17,(c,p,o)=>{
    const q=side ? p : (u,v)=>p(v,u);
    const ink=clamp(o.px*.022,.55,2.4);
    bandOf(c,q,0,0,1,1,wash(c,q(.5,0),q(.5,1),'#11102b73','#2b224225','#fff3bc6e'));
    line(c,[q(.025,0),q(.025,.97)],'#fff7c5bd',ink);
    line(c,[q(.96,0),q(.96,.98)],'#0e173f82',ink);
    for (let i=1;i<6;i++) {
      const t=i*.14;
      line(c,[q(0,t-.12),q(.51,t),q(1,t+.13)],i%2?'#080d364f':'#fffadb55',ink*.74);
    }
  });
  const vanes=[vane(false),vane(true)];
  const featherTip=soft(LITE?30:14,(c,p,o)=>{
    poly(c,[p(0,0),p(0,1),p(1,1)],'#27133644');
    line(c,[p(.05,.05),p(.92,.92)],'#fff6ccac',clamp(o.px*.034,.7,2.4));
    line(c,[p(0,.55),p(.48,.48),p(.55,0)],'#fdf2d8a2',1);
  });
  const scaleMail=soft(LITE?30:17,(c,p,o)=>{
    const w=clamp(o.px*.038,.55,3.6);
    const rows=[p(.01,.08),p(.21,.62),p(.5,.91),p(.79,.62),p(.99,.08)];
    poly(c,rows,wash(c,p(.5,.04),p(.5,.9),'#4c072d86','#7a293108','#ffd27a5d'));
    line(c,rows,'#190a2c99',w*1.6);
    line(c,[p(.04,.05),p(.24,.56),p(.5,.8),p(.76,.56),p(.96,.05)],'#fff8c7bb',w);
  });
  // Bronze gorgets and a cut-stone brow for the two winged quadrupeds.
  function gorget(S,width,radius) {
    return lathe([[radius*.95,-width],[radius,0],[radius,width*.67],[radius*.94,width]],
      less(12,8),i=>i===1?S.horn:S.dark,{hard:true});
  }

  // One long feather: two halves that meet on a raised quill, in a plane through the wing. a: root, b: tip, w: half width, side: across it.
  const feather = (V, F, a, b1, w, side, up, m, tip, blunt = 0.62) => { const k = V.length, c = mid(a, b1, blunt), e = mid(a, b1, 0.12); V.push(a, add(add(e, side, w * 0.6), up, -w * 0.15), add(add(c, side, w), up, -w * 0.25), b1, add(add(c, side, -w), up, -w * 0.25), add(add(e, side, -w * 0.6), up, -w * 0.15), add(c, up, w * 0.12)); const put = (v, mm) => { const q = v.map(i => V[k + i]), n = norm(cross(sub(q[1], q[0]), sub(q[2], q[0]))); F.push({ v: v.map(i => k + i), n: dot(n, up) < 0 ? mul3(n, -1) : n, m: mm, d: v[0]===6 ? featherTip : vanes[v[1]===1?0:1] }); }; put([0, 1, 2, 6], m); put([0, 6, 4, 5], m); put([6, 2, 3, 4], tip || m); };
  // A wing in its own frame: the shoulder at the origin, the arm along +x, feathers toward +z (back). kind 0 griffin, 1 pegasus, 2 phoenix.
  const wingMesh = lazy(() => [1, 2, 4].map((gi, kind) => { const S = SKIN()[gi], V = [], F = [], n = LITE ? [8, 9, 8][kind] : [12, 14, 12][kind], up = [0, 1, 0], L = [1250, 1450, 1500][kind], arm = u => u < 0.45 ? [L * 0.5 * u / 0.45, 70 * sin(u * 6), -90 * u / 0.45] : [L * (0.5 + 0.5 * (u - 0.45) / 0.55), 70 * sin(u * 6), -90 + 60 * (u - 0.45) / 0.55];
    for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, fan = lerp(0.1, [1.15, 1.25, 1.35][kind], pow(u, 1.6)), l = [lerp(620, 820, sin(u * PI)), lerp(560, 1000, u), lerp(520, 1150, u)][kind], d = [sin(fan), 0, cos(fan)], a = arm(u), e = add(add(a, d, l), [0, kind === 2 ? 130 * u : -40, kind === 2 ? -120 * u * u : 0]); feather(V, F, a, e, [104, 86, 84][kind] * (LITE ? 1.3 : 1), [cos(fan), 0, -sin(fan)], up, S.body, kind === 0 ? S.dark : kind === 1 ? S.belly : S.mane, [0.84, 0.72, 0.6][kind]); }
    for (let i = 0; i < n - 2; i++) { const u = (i + 0.6) / (n - 1), fan = lerp(0.05, 0.9, u), a = add(arm(u), [0, 16, 0]), l = 330 + 90 * sin(u * PI), d = [sin(fan), 0, cos(fan)]; feather(V, F, a, add(a, d, l), LITE ? 122 : 96, [cos(fan), 0, -sin(fan)], up, kind === 0 ? S.mane : kind === 1 ? S.mane : S.belly, kind === 0 ? S.belly : null); }
    const low = n * 3; F.forEach((f, i) => { f.short = i >= low; }); // the short feathers lie on top of the long ones
    return join({ V, F }, tube(range(8, i => add(arm(i / 7), [0, 12, -6])), t => 62 - 42 * t, 6, S.body)); }));
  const wingL = lazy(() => wingMesh().map(M => move(M, { scale: [-1, 1, 1] })));
  // flap: up angle of the arm; sweep: how far the wing is folded back.
  // The short feathers and the arm cover the long feathers seen from above and lie behind them seen from below, whatever each one's own depth says.
  const wingHalf = lazy(() => [wingMesh(), wingL()].map(set => set.map(M => { const f = q => ({ V: M.V, F: M.F.filter(q) }); return [f(q => q.short === false), f(q => q.short !== false)]; })));
  const wingFaces = (b, P, B, kind, pl, shoulder, flap, sweep, s1 = 1) => sides.flatMap(s => { const R = mul(pl.R, mul(turn(0, -s * sweep, 0), turn(0, 0, s * flap))), at = at3(pl.at, pl.R, pl.s, [s * shoulder[0], shoulder[1], shoulder[2]]), k = pl.s * s1, v = sub(P.pos, at), h = (R[1] * v[0] + R[4] * v[1] + R[7] * v[2]) / (hypot(...v) || 1), [long, short] = wingHalf()[s > 0 ? 0 : 1][kind].map(M => faces(b, P, M, { at, R, scale: k }, null, { beams: B })), lift = 230 * k * clamp(h * 5, -1, 1); for (const q of short) q.d -= lift; return [...long, ...short]; });
  const part = (b, P, B, M, pl, at, r) => faces(b, P, M, { at: at3(pl.at, pl.R, pl.s, at), R: r ? mul(pl.R, turn(...r)) : pl.R, scale: pl.s }, null, { beams: B });
  const eyes = (c, P, i, pl, list, r, k) => { if (k > 0.05) for (const e of list) spot(c, P, at3(pl.at, pl.R, pl.s, e), r * pl.s, FIVE[i], 0.7 * k); };

  // DRAGON. A long body along a path; path(u) from the nose (0) to the tail (1).
  const dragonHead = lazy(() => { const S = SKIN()[0], skull = move(loft([{ y: -150, rx: 120, rz: 110, z: 0 }, { y: 0, rx: 165, rz: 150, z: -10 }, { y: 150, rx: 120, rz: 105, z: 16 }, { y: 330, rx: 92, rz: 66, z: 38 }, { y: 450, rx: 74, rz: 52, z: 26 }]).mesh(less(12, 8), less(8, 6), (u, v) => u > 0.0001 && u < 0.14 || u > 0.86 ? S.belly : S.body), { turn: [-PI / 2, 0, 0] });
    const horn = s => join(tube(range(7, i => [s * (80 + 34 * i), 90 + 30 * i + 5 * i * i, 60 + 74 * i]), t => 40 * (1 - t * 0.92), 6, S.horn), tube(range(4, i => [s * (130 + 40 * i), 150 + 60 * i, 190 + 10 * i]), t => 22 * (1 - t * 0.9), 5, S.horn)), brow = s => over(move(plate([[0, 0], [150, 46], [120, 90], [-20, 50]], 60, S.dark, { bevel: 8 }), { at: [s * 118, 60, -120], turn: [0, s > 0 ? 1.25 : -1.25 + PI, 0] }), 20);
    const mane = range(LITE ? 8 : 13, i => { const a = -1.9 + 3.8 * i / ((LITE ? 8 : 13) - 1), V = [], F = []; feather(V, F, [sin(a) * 120, cos(a) * 120, 60], [sin(a) * 420, cos(a) * 400 + 40, 330 + 90 * (i % 2)], 62, [cos(a), -sin(a), 0], [sin(a), cos(a), -0.3], i % 2 ? S.mane : S.belly); return { V, F }; });
    return join(skull, ...sides.flatMap(s => [horn(s), brow(s), over(move(ball(26, GEYE[0], 8, 5), { at: [s * 128, 62, -120] }), 60), move(ball(26, S.dark, 6, 4), { at: [s * 40, 40, -446] }), ...range(3, k => move(lathe([[14, 0], [2, 62]], 4, S.horn, { hard: true }), { at: [s * (70 - k * 4), -28, -400 + k * 90], turn: [PI, 0, 0] }))]), ...mane); });
  const dragonJaw = lazy(() => { const S = SKIN()[0]; return join(move(loft([{ y: -40, rx: 110, rz: 40, z: 0 }, { y: 160, rx: 88, rz: 34, z: 0 }, { y: 330, rx: 64, rz: 24, z: 6 }]).mesh(less(10, 7), 5, S.belly), { turn: [-PI / 2, 0, 0] }), ...sides.flatMap(s => range(3, k => move(lathe([[12, 0], [2, 50]], 4, S.horn, { hard: true }), { at: [s * 58, 20, -300 + k * 90] }))), over(box(70, 14, 220, mats.matte('#e8505a', { two: true }), [0, 24, -150], null, { bevel: 5 }), 10)); });
  const claw = lazy(() => { const S = SKIN()[0]; return join(tube([[0, 0, 0], [40, -120, -60], [10, -240, -190]], t => 70 - 30 * t, 7, S.body), ...[-1, 0, 1].map(k => tube([[10 + k * 26, -240, -190], [10 + k * 62, -260, -290], [10 + k * 66, -330, -330]], t => 24 * (1 - 0.85 * t), 5, S.horn))); });
  function dragon(b, c, P, B, T, pl, path, roar, k, sink) {
    const S = SKIN()[0], n = LITE ? 26 : 44, m = less(9, 6), pts = range(n + 1, i => path(i / n)), M = tube0(pts, t => (t < 0.12 ? lerp(118, 170, t / 0.12) : lerp(176, 18, pow((t - 0.12) / 0.88, 1.5))) * pl.s, m, S.body); mark(M, (i, f) => { const q = f.N[0]; return q[1] < -0.45 ? S.belly : i % 2 ? S.body : S.dark; });
    skin(M,()=>scaleMail);
    for (let i = 1; i < n - 2; i++) { const a = M.V, p = pts[i], q = pts[i + 1], h = (120 - 70 * i / n) * pl.s, r0 = hypot(...sub(a[i * m], p)), d = norm(sub(q, p)), sd = norm(cross(d, [0, 1, 0])), up = norm(cross(sd, d)), base = M.V.length; M.V.push(add(p, up, r0 * 0.9), add(q, up, r0 * 0.9), add(add(p, up, r0 + h), sub(p, q), 0.25)); M.F.push({ v: [base, base + 1, base + 2], n: sd, m: S.mane, bias: 10 }); }
    const dir = sub(pts[0], pts[1]), H = lookR([dir[0], dir[1] * 0.6, dir[2]]), hp = { at: pts[0], R: H, s: pl.s }, list = [...faces(b, P, M, { at: [0, 0, 0] }, null, { beams: B }), ...faces(b, P, dragonHead(), { at: pts[0], R: H, scale: pl.s }, null, { beams: B }), ...part(b, P, B, dragonJaw(), hp, [0, -50, -90], [-0.12 - 0.55 * roar, 0, 0])];
    for (const [u, s] of [[0.17, -1], [0.19, 1], [0.46, -1], [0.48, 1]]) { const i = round(u * n), d = sub(pts[max(0, i - 1)], pts[i + 1]), R = lookR(d); list.push(...faces(b, P, claw(), { at: add(pts[i], app(R, [s * 150 * pl.s, -40 * pl.s, 0])), R: mul(R, turn(0.35 * sin(T * 3 + u * 20), s * -0.5, s * 0.5)), scale: pl.s * (u < 0.3 ? 1 : 0.85) }, null, { beams: B })); }
    const whisk = () => { for (const s of sides) { const w = range(9, i => P.proj(at3(hp.at, hp.R, hp.s, [s * (60 + 52 * i), -10 + 40 * sin(i * 0.8 - T * 2.4) - i * 9, -430 + 88 * i]))).filter(Boolean); if (w.length > 5) for (let i = 0; i < w.length - 1; i++) line(b, [w[i], w[i + 1]], S.belly.col, clamp((15 - i * 1.5) * pl.s * P.f / w[i][2], 0.8, 14)); } }; if (sink) sink.push(...list, { d: depthKey(P, add(pts[0], dir, 0.5)) - 260 * pl.s, draw: whisk }); else { paint(list); whisk(); }
    const look1 = () => eyes(b, P, 0, hp, sides.map(s => [s * 134, 62, -128]), 150, k); if (sink) sink.push({ d: depthKey(P, hp.at) - 420 * pl.s, draw: look1 }); else look1(); return hp;
  }

  // GRIFFIN and PEGASUS stand on four legs: hip points, and an upper and a lower part for each.
  const quadLegs = (b, P, B, U, D, pl, hips, gait, len) => hips.flatMap(([x, y, z], i) => { const [a, k] = gait(i), Ru = mul(pl.R, turn(a, 0, 0)), at = at3(pl.at, pl.R, pl.s, [x, y, z]), kn = add(at, app(Ru, [0, -len, 0]), pl.s); return [...faces(b, P, U[i >> 1], { at, R: Ru, scale: pl.s }, null, { beams: B }), ...faces(b, P, D[i >> 1], { at: kn, R: mul(pl.R, turn(a + k, 0, 0)), scale: pl.s }, null, { beams: B })]; });
  const griffinM = lazy(() => { const S = SKIN()[1], body = move(loft([{ y: -640, rx: 150, rz: 170, z: 10 }, { y: -430, rx: 235, rz: 250, z: 0 }, { y: -100, rx: 205, rz: 215, z: 10 }, { y: 260, rx: 260, rz: 300, z: -20 }, { y: 520, rx: 190, rz: 240, z: -110 }]).mesh(less(14, 9), less(10, 7), (u, v) => v > 0.66 ? S.mane : u > 0.0001 && u < 0.12 || u > 0.88 ? S.belly : S.body), { turn: [-PI / 2, 0, 0] });
    // The ruff lies on the neck: each feather starts at its skin and lifts off it toward the tip, and the skin under it gives way in depth.
    const neckR = y => { const Q = [[-160, 120], [0, 235], [200, 205], [400, 165], [560, 140]]; let i = 0; while (i < 3 && y > Q[i + 1][0]) i++; return lerp(Q[i][1], Q[i + 1][1], clamp((y - Q[i][0]) / (Q[i + 1][0] - Q[i][0]), 0, 1)); }, neckAt = { at: [0, 110, -400], turn: [-0.4, 0, 0] };
    const V = [], F = [], rows = LITE ? 3 : 4, per = LITE ? 7 : 10; for (let j = 0; j < rows; j++) for (let i = 0; i < per; i++) { const a = (i + (j % 2) / 2) / per * tau, y1 = 170 + j * (LITE ? 150 : 110), y0 = y1 - 190, w = 0.62 * neckR(y1 - 100) * tau / per, at = (y, up) => [sin(a) * (neckR(y) + up), y, cos(a) * (neckR(y) + up)]; feather(V, F, at(y1, 14), at(y0, 44), w, [cos(a), 0, -sin(a)], [sin(a), 0.15, cos(a)], S.mane, S.belly); }
    const head = join(ball(170, S.body, less(14, 9), less(9, 6)), move(loft([{ y: 0, rx: 96, rz: 92, z: 0 }, { y: 120, rx: 74, rz: 78, z: -8 }, { y: 230, rx: 40, rz: 50, z: -44 }, { y: 280, rx: 8, rz: 16, z: -96 }]).mesh(less(10, 7), 6, S.horn), { at: [0, -8, -120], turn: [-PI / 2, 0, 0] }), ...sides.flatMap(s => [move(lathe([[52, 0], [40, 90], [0, 210]], 5, S.body), { at: [s * 92, 110, 30], turn: [0.35, 0, -s * 0.4] }), over(move(ball(27, GEYE[1], 8, 5), { at: [s * 116, 44, -112] }), 40), over(move(plate([[0, 0], [130, 40], [118, 74], [-10, 34]], 40, S.dark, { bevel: 6 }), { at: [s * 96, 58, -152], turn: [0, s > 0 ? 1.1 : PI - 1.1, 0] }), 30)]));
    const fur = (r0, r1, l, m) => lathe([[r1, -l], [r0 * 0.9, -l * 0.5], [r0, 0], [r0 * 0.7, r0 * 0.6]], less(9, 6), m), talon = join(fur(72, 34, 330, S.horn), ...[-1, 0, 1].map(k => tube([[k * 24, -320, -10], [k * 74, -345, -120], [k * 84, -392, -170]], t => 32 * (1 - 0.8 * t), 5, S.horn))), paw = join(fur(84, 52, 330, S.body), move(ball(80, S.body, 8, 5), { at: [0, -340, -40], scale: [1, 0.62, 1.3] }));
    return { body, neck: join(over(move(upright({ V, F }), neckAt), 45),move(gorget(S,26,169),{at:add(neckAt.at,app(turn(...neckAt.turn),[0,447,0])),turn:neckAt.turn})), neck0: move(lathe([[120, -160], [235, 0], [205, 200], [165, 400], [140, 560]], less(12, 8), S.mane), neckAt), head, U: [fur(120, 74, 400, S.mane), fur(170, 86, 400, S.body)], D: [talon, paw], tail: S }; });
  function griffin(b, c, P, B, T, pl, o) {
    const G = griffinM(), hp = { at: at3(pl.at, pl.R, pl.s, [0, 690, -640]), R: mul(pl.R, turn(o.head || 0, o.look || 0, 0)), s: pl.s }, tail = tube0(range(10, i => at3(pl.at, pl.R, pl.s, [60 * sin(T * 2 + i * 0.5) * i / 9, 40 + 120 * sin(i * 0.5) - 10 * i, 620 + 92 * i])), t => (52 - 26 * t) * pl.s, less(7, 5), G.tail.body);
    paint([...part(b, P, B, G.body, pl, [0, 0, 0]), ...part(b, P, B, G.neck0, pl, [0, 0, 0]), ...part(b, P, B, G.neck, pl, [0, 0, 0]), ...faces(b, P, G.head, { at: hp.at, R: hp.R, scale: pl.s * 1.12 }, null, { beams: B }), ...faces(b, P, tail, { at: [0, 0, 0] }, null, { beams: B }), ...faces(b, P, TUFT()[1], { at: at3(pl.at, pl.R, pl.s, [60 * sin(T * 2 + 4.5), 40 + 120 * sin(4.5) - 90, 1490]), R: pl.R, scale: pl.s }, null, { beams: B }), ...quadLegs(b, P, B, G.U, G.D, pl, [[-190, -80, -330], [190, -80, -330], [-190, -40, 440], [190, -40, 440]], o.gait, 380), ...wingFaces(b, P, B, 0, pl, [170, 190, -240], o.flap, o.sweep, 1.15)]);
    eyes(b, P, 1, hp, sides.map(s => [s * 130, 50, -126]), 160, o.k); return hp;
  }
  const TUFT = lazy(() => [0, 1].map(i => move(ball(110, SKIN()[i].dark, 7, 5), { scale: [0.8, 0.8, 1.5] })));
  const pegM = lazy(() => { const S = SKIN()[2], body = move(loft([{ y: -560, rx: 120, rz: 140, z: 20 }, { y: -380, rx: 205, rz: 225, z: 20 }, { y: -40, rx: 180, rz: 190, z: -10 }, { y: 300, rx: 190, rz: 230, z: 10 }, { y: 500, rx: 120, rz: 170, z: 60 }]).mesh(less(14, 9), less(10, 7), (u, v) => u > 0.0001 && u < 0.14 || u > 0.86 ? S.belly : S.body), { turn: [-PI / 2, 0, 0] }), neck = move(loft([{ y: 0, rx: 130, rz: 190 }, { y: 260, rx: 92, rz: 140 }, { y: 520, rx: 72, rz: 104 }, { y: 640, rx: 70, rz: 90 }]).mesh(less(12, 8), 7, S.body), { at: [0, 60, -390], turn: [-0.62, 0, 0] });
    const head = join(move(loft([{ y: -110, rx: 74, rz: 100, z: 0 }, { y: 40, rx: 82, rz: 108, z: -6 }, { y: 220, rx: 56, rz: 66, z: -22 }, { y: 360, rx: 58, rz: 62, z: -34 }, { y: 410, rx: 40, rz: 44, z: -38 }]).mesh(less(12, 8), 8, (u, v) => v > 0.8 ? S.belly : S.body), { turn: [-PI / 2, 0, 0] }), ...sides.flatMap(s => [move(lathe([[30, 0], [26, 60], [0, 130]], 5, S.body), { at: [s * 48, 92, 40], turn: [0.2, 0, -s * 0.2] }), over(move(ball(36,S.dark,7,4),{at:[s*78,27,-57],scale:[.46,.94,1.45]}),37),
      over(move(ball(19,GEYE[2],7,4),{at:[s*95,30,-56],scale:[.51,.87,1.42]}),55),
      over(tube([[s*67,89,4],[s*91,64,-64],[s*72,30,-166]],13,5,S.horn),47), over(move(ball(11, S.dark, 6, 4), { at: [s * 40, -18, -392] }), 20)]), over(move(plate([[-26, 0], [26, 0], [0, 230]], 20, S.horn, { bevel: 4 }), { at: [0, 108, -80], turn: [-0.35, 0, 0] }), 6));
    const V = [], F = []; for (let i = 0; i < (LITE ? 7 : 11); i++) { const u = i / (LITE ? 6 : 10), a = [0, lerp(150, 760, u), lerp(-300, -640, u)]; feather(V, F, add(a, [0, 20, 60]), add(a, [(i % 2 ? 1 : -1) * 70, 40, 420 - 90 * u]), 66, [0.2, 0.9, 0.3], [1, 0, 0], i % 2 ? S.mane : S.horn); }
    const limb = (r0, r1, l, m, m2) => lathe([[r1, -l], [r1 * 1.15, -l * 0.55], [r0, -20], [r0 * 0.8, r0 * 0.5]], less(9, 6), m), low = join(limb(54, 32, 380, S.belly), lathe([[62, -470], [44, -376]], less(9, 6), S.dark, { hard: true }), move(lathe([[62, 0], [0, 1]], less(9, 6), S.dark, { hard: true }), { at: [0, -469, 0], turn: [PI, 0, 0] }), ...range(5, i => { const a = i / 5 * tau, V1 = [], F1 = []; feather(V1, F1, [sin(a) * 34, -330, cos(a) * 34], [sin(a) * 88, -430, cos(a) * 88], 26, [cos(a), 0, -sin(a)], [sin(a), 0.4, cos(a)], S.mane); return { V: V1, F: F1 }; })); const collar=move(gorget(S,34,117),{at:[0,426,-651],turn:[-.62,0,0],scale:[.96,1,1.32]});
    return { body, neck:join(neck,collar), mane: { V, F }, head, U: [limb(104, 60, 420, S.body), limb(142, 66, 420, S.body)], D: [low, low] }; });
  function pegasus(b, c, P, B, T, pl, o) {
    const G = pegM(), S = SKIN()[2], hp = { at: at3(pl.at, pl.R, pl.s, [0, 640, -790]), R: mul(pl.R, turn(-0.42 + (o.head || 0), o.look || 0, 0)), s: pl.s }, V = [], F = []; for (let i = 0; i < (LITE ? 6 : 9); i++) { const s = (i / (LITE ? 5 : 8) - 0.5) * 2; feather(V, F, [s * 30, 120, 540], [s * 170 + 60 * sin(T * 2 + i), -60 - 240 * (1 - abs(s) * 0.3) + 60 * sin(T * 1.7 + i * 2), 980 + 130 * cos(i * 2)], 60, [0.8, 0.5, 0], [0, 0.6, 0.4], i % 2 ? S.mane : S.horn); }
    paint([...part(b, P, B, G.body, pl, [0, 0, 0]), ...part(b, P, B, G.neck, pl, [0, 0, 0]), ...part(b, P, B, G.mane, pl, [0, 0, 0]), ...part(b, P, B, { V, F }, pl, [0, 0, 0]), ...faces(b, P, G.head, { at: hp.at, R: hp.R, scale: pl.s * 1.15 }, null, { beams: B }), ...quadLegs(b, P, B, G.U, G.D, pl, [[-130, -90, -320], [130, -90, -320], [-150, -50, 400], [150, -50, 400]], o.gait, 400), ...wingFaces(b, P, B, 1, pl, [140, 150, -180], o.flap, o.sweep, 1.1)]);
    eyes(b, P, 2, hp, sides.map(s => [s * 90, 32, -50]), 130, o.k); return hp;
  }
  // MERMAID. Waist up a figure in a scaled bodice, below it one long tail; hair and fins move with the water.
  const merM = lazy(() => { const S = SKIN()[3], torso = loft([{ y: 0, rx: 105, rz: 82 }, { y: 130, rx: 92, rz: 72 }, { y: 300, rx: 132, rz: 98, z: -8 }, { y: 420, rx: 140, rz: 84 }, { y: 490, rx: 60, rz: 52 }, { y: 560, rx: 42, rz: 42 }]).mesh(less(14, 9), less(10, 8), (u, v) => v > 0.86 ? S.belly : v > 0.08 ? S.dark : S.body), head = join(move(ball(100, S.belly, less(14, 9), less(10, 7)), { scale: [0.9, 1.12, 0.95] }), ...sides.map(s => over(move(ball(13, GEYE[3], 7, 4), { at: [s * 36, 4, -88], scale: [1.4, 0.8, 0.6] }), 20)), over(box(34, 7, 6, S.dark, [0, -46, -88], null, { bevel: 2 }), 16), ...range(7, i => { const a = (i - 3) * 0.42; return move(plate([[-20, 0], [20, 0], [26, 90 - abs(i - 3) * 14], [0, 130 - abs(i - 3) * 18], [-26, 90 - abs(i - 3) * 14]], 12, S.horn, { bevel: 3 }), { at: [sin(a) * 92, 74 + cos(a) * 14, -cos(a) * 60], turn: [-0.2, -a, -a * 0.8] }); }));
    const upper = lathe([[30, -200], [36, -100], [46, 0], [30, 34]], less(8, 6), S.belly), lower = join(lathe([[22, -190], [32, -90], [32, 0], [20, 20]], less(8, 6), S.belly), move(ball(32, S.belly, 7, 5), { at: [0, -210, 0] }), over(lathe([[36, -150], [40, -60]], less(8, 6), S.horn, { hard: true }), 4)), shoulder = sides.map(s => move(lathe([[80, 0], [62, 40], [0, 66]], less(10, 7), S.horn), { at: [s * 140, 410, 0], turn: [0, 0, -s * 0.9] })), tri = join(tube([[0, -620, 0], [0, 560, 0]], 13, 6, S.horn), lathe([[34, 520], [44, 560], [30, 600]], 8, S.dark), ...[-1, 0, 1].map(k => tube([[0, 575, 0], [k * 92, 610, 0], [k * 96, 740, 0], [k * 88, 860 + (k ? 0 : 60), 0]], t => 17 * (1 - 0.6 * t), 5, S.horn)), ...[-1, 0, 1].map(k => move(plate([[-34, 0], [0, -20], [34, 0], [0, 90]], 10, S.horn, { bevel: 2, fan: true }), { at: [k * 88, 850 + (k ? 0 : 60), -5] })));
    return { torso: join(torso, ...shoulder), head, upper, lower, tri }; });
  function mermaid(b, c, P, B, T, pl, o) {
    const G = merM(), S = SKIN()[3], n = LITE ? 16 : 26, tp = o.tail || (u => [120 * sin(u * 5 + T * 1.4) * u, -u * 1250 + 520 * u * u, 300 * u + 380 * u * u]), pts = range(n + 1, i => at3(pl.at, pl.R, pl.s, tp(i / n))), M = tube0(pts, t => lerp(112, 26, pow(t, 0.8)) * pl.s, less(10, 7), S.body); mark(M, (i, f) => (i + floor(i / less(10, 7))) % 2 ? S.body : S.mane); skin(M,()=>scaleMail);
    const end = pts[n], d = norm(sub(end, pts[n - 1])), V = [], F = [], R = lookR(d); for (const s of sides) for (let k = 0; k < 4; k++) { const a = 0.18 + k * 0.32 + 0.1 * sin(T * 2.2 + k); feather(V, F, [0, 0, 0], [s * sin(a) * 430, 40 * sin(T * 2 + k), -cos(a) * (430 - k * 40)], 70, [cos(a), 0, s * sin(a)], [0, 1, 0], k % 2 ? S.mane : S.dark, S.body); }
    const H = [], HF = []; for (let i = 0; i < (LITE ? 8 : 13); i++) { const a = PI * 0.42 + PI * 1.16 * i / (LITE ? 7 : 12), sw = 60 * sin(T * 1.5 + i); feather(H, HF, [sin(a) * 78, 640, -cos(a) * 60], [sin(a) * 260 + sw, 120 + 60 * sin(i * 2), -cos(a) * 330 + 80], 58, [cos(a), 0, sin(a)], [sin(a), 0.2, -cos(a)], i % 2 ? S.mane : S.dark); }
    const arm = (s, a1, a2) => { const at = at3(pl.at, pl.R, pl.s, [s * 158, 410, 0]), R1 = mul(pl.R, turn(...a1)), el = add(at, app(R1, [0, -200, 0]), pl.s), R2 = mul(pl.R, turn(...a2)); return { list: [...faces(b, P, G.upper, { at, R: R1, scale: pl.s }, null, { beams: B }), ...faces(b, P, G.lower, { at: el, R: R2, scale: pl.s }, null, { beams: B })], hand: add(el, app(R2, [0, -210, 0]), pl.s) }; }, r = o.raise ?? 0, A = arm(1, [-0.5 - 1.3 * r, 0, 0.5 + 0.3 * r], [-1.2 - 1.2 * r, 0, 0.25]), Z = arm(-1, [-0.3 - 0.5 * r, 0, -0.6 - 0.5 * r], [-0.9 - 0.5 * r, 0, -0.5 - 0.6 * r]);
    paint([...faces(b, P, M, { at: [0, 0, 0] }, null, { beams: B }), ...faces(b, P, { V, F }, { at: end, R, scale: pl.s }, null, { beams: B }), ...part(b, P, B, G.torso, pl, [0, 0, 0]), ...part(b, P, B, { V: H, F: HF }, pl, [0, 0, 0]), ...faces(b, P, G.head, { at: at3(pl.at, pl.R, pl.s, [0, 662, -6]), R: mul(pl.R, turn(o.head || 0, 0, 0)), scale: pl.s * 1.22 }, null, { beams: B }), ...A.list, ...Z.list, ...faces(b, P, G.tri, { at: A.hand, R: mul(pl.R, turn(-0.1 - 0.2 * r, 0, 0.12)), scale: pl.s }, null, { beams: B })]);
    eyes(b, P, 3, { ...pl, at: at3(pl.at, pl.R, pl.s, [0, 650, 0]) }, sides.map(s => [s * 36, 4, -100]), 44, o.k); return { at: at3(pl.at, pl.R, pl.s, [0, 650, 0]), R: pl.R, s: pl.s };
  }
  // PHOENIX. A slender bird of embers, wings over its head and five long plumes behind.
  const phoM = lazy(() => { const S = SKIN()[4], body = loft([{ y: -260, rx: 40, rz: 60, z: 120 }, { y: -80, rx: 150, rz: 170, z: 50 }, { y: 160, rx: 185, rz: 205, z: 0 }, { y: 380, rx: 120, rz: 130, z: -20 }, { y: 470, rx: 74, rz: 78, z: -10 }]).mesh(less(14, 9), less(10, 7), (u, v) => u < 0.16 || u > 0.84 ? S.belly : S.body), neck = tube(range(8, i => [0, 420 + i * 74, -10 + 90 * sin(i * 0.75)]), t => 82 - 34 * t, less(10, 7), S.body), V = [], F = []; for (let j = 0; j < 3; j++) for (let i = 0; i < 7; i++) { const a = (i - 3 + (j % 2) / 2) * 0.42, y = 330 - j * 150, at = (y1, up) => { const Q = [[-260, 40, 60, 120], [-80, 150, 170, 50], [160, 185, 205, 0], [380, 120, 130, -20], [470, 74, 78, -10]]; let k = 0; while (k < 3 && y1 > Q[k + 1][0]) k++; const u = (y1 - Q[k][0]) / (Q[k + 1][0] - Q[k][0]), [rx, rz, z0] = [1, 2, 3].map(q => lerp(Q[k][q], Q[k + 1][q], u)); return [sin(a) * (rx + up), y1, z0 - cos(a) * (rz + up)]; }; feather(V, F, at(y + 90, 22), at(y - 90, 48), 62, [cos(a), 0, sin(a)], [sin(a), 0, -cos(a)], j === 1 ? S.belly : j ? S.body : S.mane); }
    const head = join(ball(92, S.body, less(12, 8), less(8, 6)), move(lathe([[46, 0], [30, 70], [0, 170]], 7, S.horn), { at: [0, -8, -66], turn: [-PI / 2 - 0.18, 0, 0] }), ...sides.map(s => over(move(ball(16, GEYE[4], 7, 4), { at: [s * 68, 18, -56] }), 24)), ...range(5, i => { const V1 = [], F1 = [], a = (i - 2) * 0.26; feather(V1, F1, [0, 60, 10], [sin(a) * 300, 340 + 60 * cos(a), 230], 40, [cos(a), 0, 0], [0, 0.4, 0.9], i % 2 ? S.mane : S.horn); return { V: V1, F: F1 }; })), foot = join(tube([[0, 0, 0], [0, -150, -20], [0, -290, 20]], t => 34 - 14 * t, 6, S.horn), ...[-1, 0, 1].map(k => tube([[0, -290, 20], [k * 60, -320, -80], [k * 66, -370, -110]], t => 20 * (1 - 0.8 * t), 4, S.horn))); return { body, neck, bib: over({ V, F }, 45), head, foot }; });
  function phoenix(b, c, P, B, T, pl, o) {
    const G = phoM(), S = SKIN()[4], nT = 5, hp = { at: at3(pl.at, pl.R, pl.s, [0, 1000, 30]), R: mul(pl.R, turn(o.head || 0, o.look || 0, 0)), s: pl.s }, plumes = range(nT, i => { const s = (i - 2) / 2, n = LITE ? 7 : 11, p = u => [s * (90 + 620 * u * (0.6 + 0.4 * u)) + 50 * sin(T * 1.6 + i + u * 4) * u, -180 - 520 * u * (1 - 0.6 * u) * (1.3 - abs(s) * 0.4) + 40 * sin(T * 1.9 + i * 2 + u * 5) * u, 150 + 1350 * u * (1 - 0.2 * abs(s))], V = [], F = []; for (let k = 0; k <= n; k++) { const u = k / n, q = p(u), w = k === n ? 6 : lerp(56, 34, u) + (k === n - 1 ? 60 : k === n - 2 ? 40 : 0); V.push(add(q, [-w, 0, 0]), add(q, [0, 24, 0]), add(q, [w, 0, 0])); } for (let k = 0; k < n; k++) for (const j of [0, 1]) F.push({ v: [k * 3 + j, k * 3 + j + 1, k * 3 + j + 4, k * 3 + j + 3], n: norm([j ? 0.5 : -0.5, 1, 0]), m: k > n - 3 ? S.horn : (k + i) % 2 ? S.mane : S.body }); return { V, F, tip: p(1) }; });
    paint([...part(b, P, B, G.body, pl, [0, 0, 0]), ...part(b, P, B, G.neck, pl, [0, 0, 0]), ...part(b, P, B, G.bib, pl, [0, 0, 0]), ...faces(b, P, G.head, { at: hp.at, R: hp.R, scale: pl.s * 1.2 }, null, { beams: B }), ...plumes.flatMap(M => part(b, P, B, M, pl, [0, 0, 0])), ...sides.flatMap(s => part(b, P, B, G.foot, pl, [s * 78, -190, 60], [o.legs || 0, 0, 0])), ...wingFaces(b, P, B, 2, pl, [120, 330, 0], o.flap, o.sweep, 1.15)]);
    for (const M of plumes) spot(b, P, at3(pl.at, pl.R, pl.s, M.tip), 190 * pl.s, '#ff9a4a', 0.6 * o.k); eyes(b, P, 4, hp, sides.map(s => [s * 76, 18, -66]), 110, o.k); return hp;
  }
  const plinthMesh = lazy(() => { const S = ['#675464','#382941'].map(c => mt(c)); return skin(lathe([[620, 0], [620, 70], [540, 90], [500, 230], [560, 250], [560, 300], [0, 300]], less(12, 8), i => S[i % 2], { hard: true }), i => floor(i/less(12,8))===2 ? carving(i) : jointed(i,1,1)); }), pillarMesh = lazy(() => lathe([[340, 0], [260, 300], ...range(5, i => [257 - i * 3.4, 540 + i * 240]), [330, 1900], [300, 1960], [0, 1960]], 7, mt('#6b5a62'), { hard: true }));

  // ================= The film: act 1. =================
  // What a blow in the middle of the field does to a thing that stands at (x, z): it hops and rocks as the ring under the ground goes by.
  const joltAt = (x, z, T, blows) => { let y = 0, l = 0; const r = hypot(x, z) || 1; for (const [t0, k, v = 5200] of blows) { const t = T - t0 - max(0, r - 2600) / v; if (t < 0 || t > 3) continue; const e = Math.exp(-2.4 * t); y += k * 150 * abs(sin(t * 7)) * e; l += k * 0.24 * sin(t * 9) * e; } return y || l ? { y, R: turn(l * z / r, 0, -l * x / r) } : null; };
  const asin1 = j => j ? Math.asin(clamp(j.R[3], -1, 1)) : 0;
  function fieldWorld(b, c, P, S, B, T, X, Y, o = {}) {
    skyDome(b, P, X, Y, S, T);
    horizon(b, P, S);
    const O = { beams: B };
    const cr = o.crest || {}, pls = range(5, i => slabPlace(i, cr.at ? cr.at(i) : {})), items = [];
    const blows = (o.blows || []).filter(q => T > q[0] && T < q[0] + 6), rock = (at, ry) => { const j = blows.length ? joltAt(at[0], at[2], T, blows) : null; return j ? { at: add(at, [0, j.y, 0]), R: mul(j.R, turn(0, ry, 0)) } : { at, turn: [0, ry, 0] }; };
    const put = (M, at, ry = 0, s = 1, more) => items.push({ d: depthKey(P, at) - (more?.bias || 0), draw: () => paint(faces(b, P, M, { ...rock(at, ry), scale: s }, null, { ...O, ...more })) });
    // The crest first, down to its roots; the ground lies over what is below it, and what stands above the ground comes with the rest.
    const OC = { beams: cr.B || B };
    if (cr.open > 0.001) { paint(faces(b, P, pitMesh(), { at: [0, 0, 0] }, null, { beams: cr.B || B })); veins(b, c, P, cr.vein ?? 1); o.below?.(); }
    paint(pls.map((pl, i) => ({ d: depthKey(P, add(pl.at, app(pl.R, pol(1500, BIS[i])))), draw: () => paint(slabFaces(b, P, i, pl, OC, cr.open > 0.001 ? 0 : 1)) })));
    if (cr.open <= 0.001 && o.seamR && (o.seamA ?? 1) > 0.01) { b.save(); b.globalAlpha *= o.seamA ?? 1; for (let i = 0; i < 5; i++) crackOn(b, c, P, i, 60, min(PR, o.seamR(i)), () => (o.seamW || 14), o.armGlow ?? 1, 4); b.restore(); }
    paint(faces(b, P, landMesh(), { at: [0, 0, 0] }, null, O));
    paint(faces(b, P, pavedMesh(), { at: [0, 0, 0] }, null, O)); paint(faces(b, P, marksMesh(), { at: [0, 0, 0] }, null, O));
    groundWork(b, P, S);
    if (o.yard) { const at = [POST[0], 0, POST[2]], pl = { at, R: PR3 }; for (const M of yardMesh()) paint(faces(b, P, M, pl, null, O)); paint(faces(b, P, tuftMesh(), pl, null, O)); }
    if (o.arms) for (let i = 0; i < 5; i++) { const u = o.arms(i); if (u > PR) crackOn(b, c, P, i, PR - 20, u, r => 14 + (o.armW || 60) * (1 - clamp((r - PR) / (7100 - PR), 0, 1)), o.armGlow ?? 1); }
    if (cr.open > 0.001) { const jaws = pls.map((pl, i) => ({ near: cos(BIS[i]) * P.pos[0] + sin(BIS[i]) * P.pos[2] > 0, d: depthKey(P, add(pl.at, app(pl.R, pol(cr.near ?? 1500, BIS[i])))), draw: () => paint(slabFaces(b, P, i, pl, OC, 2)) })); cr.hold ? cr.hold(jaws) : items.push(...jaws); }
    const blot = (x, z, rx, rz, ry = 0, a = 0.34, long = 0) => { const q0 = P.view([x, 0, z]); if (q0[2] < 5 || q0[2] > 24000) return; const cs = cos(ry), sn = sin(ry), d = S.dir, k = long && S.power > 0.05 ? min(5, 1 / max(d[1], 0.16)) * long : 0, dx = -d[0] * k, dz = -d[2] * k, ring = (m, ox, oz) => range(12, i => { const u = cos(i / 12 * tau), v = sin(i / 12 * tau), e = pow(abs(u), 0.6) * sign(u) * rx * m, g = pow(abs(v), 0.6) * sign(v) * rz * m; return [x + ox + e * cs + g * sn, 5, z + oz - e * sn + g * cs]; }); flat(b, P, ring(1.12, 0, 0), rgba('#120d20', a * 0.6)); flat(b, P, ring(0.9, 0, 0), rgba('#120d20', a * 0.7)); if (k) for (const m of [0.5, 1]) flat(b, P, [...ring(0.8, 0, 0).filter(p => (p[0] - x) * dz - (p[2] - z) * dx > 0), ...ring(0.55, dx * m, dz * m).filter(p => (p[0] - x - dx * m) * dz - (p[2] - z - dz * m) * dx <= 0)].sort((p, q) => atan2(p[2] - z - dz * m / 2, p[0] - x - dx * m / 2) - atan2(q[2] - z - dz * m / 2, q[0] - x - dx * m / 2)), rgba('#120d20', a * 0.3)); };
    for (const z of [-6700, -4900, 4300]) blot(6050, z, 800, 800, 0, 0.3); blot(5000, -2500, 420, 420, 0, 0.4, 900); blot(-4300, -4900, 560, 560, 0, 0.36, 500); for (const [x, z] of [[6900, 2100], [6900, 2950], [7650, 2500]]) blot(x, z, 360, 360, 0, 0.36, 300); blot(BOT.x, 0, 520, 800, 0, 0.36, 600);
    for (const [x, z, r] of [[4150, -3500, 0.5], [4600, 1900, 2.7]]) blot(x, z, 110, 300, r); for (const [x, z, r] of [[3300, -4150, 2.4], [3500, 2300, 0.4], [-3900, -3900, 1.1], [4400, -1300, -0.6]]) blot(x, z, 80, 135, r); for (const [x, z] of [[4900, -5820], [4700, -3900], [4900, 3500], [4750, 5300], [-3600, -5800]]) blot(x, z, 130, 90, x + z); for (const [x, z] of [[4860, -3760], [4500, -5700], [4800, 2700], [-3500, -3700]]) blot(x, z, 70, 70);
    for (const [x, z, rx, rz, r] of o.under || []) blot(x, z, rx, rz, r, 0.42); if (o.yard) blot(POST[0], POST[2], 32, 24, PYAW, 0.4, 14);
    // The flight line.
    const door = o.door ?? 0;
    // The two open hangars side by side: both shells with what stands in them, then all the doors, which run before both.
    const shell = z => { const at = [5300, 0, z]; return faces(b, P, hangarMesh(), { at, turn: [0, PI / 2, 0] }, null, { beams: hangB(P, B, at) }); }, leaves = (z, k) => sides.flatMap(s => faces(b, P, leafDoor(), { at: [5230, 0, z + s * (12 + k * 690)], R: mul(turn(0, PI / 2, 0), s > 0 ? [1, 0, 0, 0, 1, 0, 0, 0, 1] : [-1, 0, 0, 0, 1, 0, 0, 0, -1]) }, null, O));
    const shine1 = z => hangarGlow(b, P, [5300, 0, z], turn(0, PI / 2, 0), (0.15 + door) * (o.night ?? 0.8));
    const pair = [-6700, -4900].sort((p, q) => abs(q - P.pos[2]) - abs(p - P.pos[2])), west = P.pos[0] < 5215;
    items.push({ d: min(...pair.map(z => depthKey(P, [6000, 0, z]))) + 1, draw: () => { if (!west) for (const z of pair) paint(leaves(z, door)); for (const z of pair) { paint(shell(z)); o.parked?.(z); shine1(z); } if (west) for (const z of pair) paint(leaves(z, door)); } });
    items.push({ d: depthKey(P, [6000, 0, 4300]), draw: () => { paint([...shell(4300), ...leaves(4300, 0.12)]); if (o.lit) shine1(4300); } });
    put(towerMesh(), [5000, 0, -2500], PI / 2, 1.1); put(dishMesh(), [5000, 2080, -2500], T * 0.8, 0.8, { bias: 900 });
    put(domeMesh(), [-4300, 0, -4900], -PI / 2); put(tankMesh(), [6900, 0, 2100]); put(tankMesh(), [6900, 0, 2950]); put(tankMesh(), [7650, 0, 2500]);
    for (const [x, z, r] of [[-5400, 1500, -1.4], [-5700, 2700, -1.7], [-6400, 700, -1.5], [6600, -900, 1.5], [6700, 700, 1.6]]) put(hutMesh(), [x, 0, z], r);
    for (const [x, z, r] of [[4150, -3500, 0.5], [4600, 1900, 2.7]]) put(truckMesh(), [x, 0, z], r);
    for (const [x, z, r] of [[3300, -4150, 2.4], [3500, 2300, 0.4], [-3900, -3900, 1.1], [4400, -1300, -0.6]]) put(jeepMesh(), [x, 0, z], r);
    for (const [x, z] of [[4900, -5820], [4700, -3900], [4900, 3500], [4750, 5300], [-3600, -5800]]) put(crateMesh(), [x, 0, z], x + z);
    for (const [x, z] of [[4860, -3760], [4500, -5700], [4800, 2700], [-3500, -3700]]) put(drumsMesh(), [x, 0, z], x);
    for (const [x, z] of [[2900, -1900], [2900, 1900], [5000, -8000], [5100, 6200], [-3350, -6300], [2850, -6300], [3560, -4420]]) { put(mastMesh(), [x, 0, z], x > 0 ? -PI / 2 : PI / 2); if ((o.night ?? 0.8) > 0.05) { const h = [x + (x > 0 ? -30 : 30), 800, z]; items.push({ d: depthKey(P, h) - 40, draw: () => spot(b, P, h, 240, '#ffe9b8', 0.8 * (o.night ?? 0.8)) }); } }
    for (let i = 0; i < 6; i++) put(coneMesh(), [2900 + (i % 2) * 40, 0, -3700 + i * 230], i);
    if (o.yard) for (const [x, z, r] of [[POST[0] + 118, POST[2] + 96, -0.5], [POST[0] - 170, POST[2] + 120, 0.2], [POST[0] - 30, POST[2] + 190, -0.36]]) put(bagsMesh(), [x, 0, z], r);
    { const at = [2900, 0, -4350]; items.push({ d: depthKey(P, at), draw: () => { paint(faces(b, P, POLE(), { at, turn: [0, 0, 0] }, null, O)); paint(faces(b, P, sockMesh(o.windT ?? T), { at, turn: [0, o.wind ?? 0.5, 0] }, null, O)); } }); }
    const pines = PINES1(); for (let i = 0; i < pines.length; i += LITE ? 2 : 1) { const [x, z, k, s] = pines[i], v = P.view([x, 0, z]); if (v[2] < 40 || v[2] > 30000 || abs(v[0]) * P.f / v[2] > vX + 200) continue; const at = [x, hillY(hypot(x,z),atan2(z,x))-10,z];
      items.push({ d:depthKey(P,at), draw:()=>fir(b,P,at,k,s,S) }); }
    { items.push({ d: depthKey(P, [BOT.x + 260, 0, 0]), draw: () => paint(faces(b, P, jigMesh(), JIG, null, O)) }, ...jigFaces(b, P, O, o.apart || 0, blows.length ? 0.35 * asin1(joltAt(BOT.x, 0, T, blows)) : 0), { d: depthKey(P, [BOT.x, 800, 0]), draw: () => { o.bot ? o.bot() : paint(faces(b, P, bot5(), { at: [BOT.x, 62, 0], turn: [0, PI / 2, 0], scale: BOT.s }, null, { ...O, look: LOOK() })); } }); }
    if (o.night ?? 0.8) fieldLights(items, b, P, o.night ?? 0.8);
    return items;
  }
  // The light of the five running down the walls of the pit.
  function veins(b, c, P, k) { if (k <= 0.01) return; lay(b, () => { for (let i = 0; i < 5; i++) for (let j = 0; j < 9; j++) { const at = y => { const v = (y - THICK * 0.5) / 6500, r = (PR - 90 - 700 * v) * 0.96, a = crackAt(i, PR) + 0.34 * (noise(i * 9 + round(v * 9)) - 0.5); return pol(r, a, -y); }, a = P.proj(at(300 + j * 640)), z = P.proj(at(300 + (j + 1) * 640)); if (!a || !z) continue; const w = min(130, 60 * P.f / a[2]), nk = k * clamp((min(a[2], z[2]) - 100) / 500, 0, 1); if (nk < 0.01) continue; line(b, [a, z], rgba(FIVE[i], 0.5 * nk), w); line(b, [a, z], rgba(tint(FIVE[i], white, 0.6), 0.8 * nk), w * 0.35); glow(b, a[0], a[1], w * 7, FIVE[i], 0.4 * nk); } const q = P.proj([0, -6000, 0]); if (q) { glow(b, q[0], q[1], 3400 * P.f / q[2], '#ffb45a', 0.75 * k); glow(b, q[0], q[1], 1500 * P.f / q[2], '#fff0c0', 0.6 * k); } }); }
  const hangB = (P, B, at) => { const L = B.L; return beams({ ...L, points: [...L.points, { at: add(at, [420, 640, 0]), col: '#ffc988', power: 1.1, reach: 900 }] }, P.pos); };
  const POLE = lazy(() => { const K = steelM(); return join(cyl(7, 440, 6, K.wh, [0, 0, 0]), box(50, 16, 50, K.conc, [0, 8, 0]), over(cyl(8, 60, 6, K.re, [0, 120, 0]), 2), over(cyl(8, 60, 6, K.re, [0, 260, 0]), 2)); });
  const PINES1 = lazy(() => range(150, i => { const a = noise(i) * tau, r = 9000 + 15000 * pow(noise(i + 5), 0.8), x = cos(a) * r, z = sin(a) * r; return abs(x) < 2600 ? null : [x, z, i % 3, 1.5 + 1.4 * noise(i + 9)]; }).filter(Boolean));
  const LOOK = lazy(() => robotLook()), bot5 = lazy(() => skin(robot([1,2,3,4,5]),(_,q)=>q.d || ribSteel));

  const C1 = { drop: 3.3, seat: 4.4, turn: 4.9, stuck: 5.9, roll: 7.5, off: 13.5, air: 18, sky: 22, land: 29.6, post: 30.4, crack: 36.4, top: 41 };
  const cam1a = takes([
    [0, [[0, post3([-4, 74, -150]), post3([-4, 62, 0]), 760, 560], [3, post3([-10, 70, -112]), post3([-5, 60, 0]), 760, 560], [C1.roll, post3([-26, 74, -98]), post3([-1, 56, 0]), 760, 560]], 8],
    [C1.roll, [[C1.roll, [3900, 150, -5700], [5200, 330, -4980], 700, 520], [10.5, [3560, 140, -5450], [4800, 210, -4960], 700, 520], [C1.off, [2920, 130, -4480], [3500, 160, -5100], 700, 560]]],
    [C1.off, [[C1.off, [-300, 70, -3700], [120, 240, -8000], 1600, 1300], [16, [-330, 80, -3700], [60, 420, -6400], 860, 760], [17.2, [-340, 90, -3700], [0, 1500, -4500], 640, 560], [C1.air, [-340, 90, -3700], [-60, 2300, -3000], 640, 560]]],
    [C1.air, [[C1.air, [-3600, 3300, -7600], [600, 500, -600], 700, 520], [C1.sky, [-1600, 4700, -7900], [900, 1400, 600], 700, 520]]],
    [C1.sky, [[C1.sky, [-2300, -900, -5000], [200, 2900, 0], 700, 560], [24.6, [-3100, 1500, -4500], [100, 2300, 0], 700, 560], [26.6, [-2900, 3600, -4300], [0, 1700, 0], 700, 540], [C1.land - 0.6, [-2700, 4300, -4800], [0, 700, 0], 700, 540]]],
    [C1.land - 0.6, [[C1.land - 0.6, [1500, 260, -7600], [250, 1900, 0], 700, 560], [C1.post + 1.6, [1450, 230, -7300], [200, 1700, 0], 700, 560]]],
    [C1.post + 1.6, [[C1.post + 1.6, post3([26, 66, -78]), post3([-8, 66, 20]), 700, 520], [C1.crack - 0.2, post3([8, 64, -66]), post3([-4, 56, 0]), 700, 520], [C1.top, post3([-4, 58, -70]), post3([-2, 40, 0]), 700, 540]], 8],
    [C1.top, [[C1.top, [0, 6400, -7800], [0, 0, -500], 700, 520], [44.4, [0, 9800, -3000], [0, 0, 0], 700, 520], [47.4, [0, 9300, -900], [0, 0, 0], 700, 520], [49.6, [0, 7600, -420], [0, 0, 0], 700, 520], [ACT2, [0, -300, -60], [0, -4000, 0], 700, 620]]]
  ]), cam1 = T => { if (T < C1.sky || T >= C1.land - 0.6) return cam1a(T); const P = cam1a(T), y = drillY(T); return aim([P.pos[0], P.pos[1] + y, P.pos[2]], unview(P, [0, 0, 1000]).map((v, i) => i === 1 ? v + y : v), 0, { f: P.f, near: P.near }); };
  const keyY = T => T < C1.drop ? lerp(98, 78, rise(T, 0.4, 2.6)) : lerp(78, 38.4, rise(T, C1.drop, C1.seat));
  const keyA = T => 0.96 * rise(T, C1.turn, C1.stuck) + 0.05 * wob(T * 1.4, 2) * hold(T, C1.stuck - 0.3, C1.stuck, C1.stuck + 0.5, C1.stuck + 1.4) + (PI / 2 - 0.96) * rise(T, 38.6, 40.2);
  function jets1(items, b, c, P, B, T, only) { // only: the jet of one hangar, as much of it as is still inside
    for (const s of [0, 1]) {
      const d = s * 1.1, sd = s ? 1 : -1, z0 = [-6700, -4900][s ? 0 : 1]; let j;
      if (T < C1.off) { const u = rise(T, C1.roll + 0.6 + d, C1.off + 1.6 + d), x = lerp(5900, 3450, u); j = { at: [x, JETY * 1.5, z0], yaw: PI / 2, gear: 1, burn: 0.12 * rise(T, 9, 10), s: 1.5 }; }
      else if (T < C1.sky) { const t = max(0, T - C1.off - 0.5 - d * 0.5), z = -8300 + 260 * t * t + 420 * t, up = max(0, t - 2.2), y = JETY * 1.5 + 235 * up * up, p = rise(t, 2, 3.4) * (0.42); j = { at: [sd * 330 + sd * 210 * up * up * 0.4, y, z], yaw: PI + sd * 0.1 * up, pitch: p, roll: sd * 0.5 * rise(up, 1, 3), gear: 1 - rise(up, 0.6, 1.8), burn: rise(t, 0, 1), s: 1.5 }; }
      else if (T < C1.land - 0.6) { const t = T - C1.sky, a = -1.9 + sd * 0.55 + t * 0.42 * sd, r = 2300 + 500 * s, dy = drillY(T); j = { at: [cos(a) * r, dy + 1500 + sd * 700 + 300 * sin(t * 0.8 + s), sin(a) * r - 700], yaw: sd > 0 ? -a + PI : -a, pitch: 0.12, roll: sd * 0.75, burn: 0.9, s: 1.5 }; }
      if (j) { j.R = mul(turn(0, j.yaw, 0), mul(turn(j.pitch || 0, 0, 0), turn(0, 0, j.roll || 0))); if (only !== undefined ? z0 === only : true) jetItems(items, b, c, P, B, T, s ? 2 : 0, T < C1.off ? { ...j, way: only === undefined ? -1 : 1 } : j); }
    }
  }
  const jets1Under = T => T < C1.off ? [0, 1].flatMap(s => { const d = s * 1.1, x = lerp(5900, 3450, rise(T, C1.roll + 0.6 + d, C1.off + 1.6 + d)), z = [-6700, -4900][s ? 0 : 1]; return [[x, z, 440, 90, 0], [x + 200, z, 160, 380, 0]]; }) : T < C1.off + 3 ? [0, 1].map(s => { const t = max(0, T - C1.off - 0.5 - s * 0.55); return [(s ? -1 : 1) * 330, -8300 + 260 * t * t + 420 * t, 300, 440, 0]; }) : [];
  const drillY = T => T < C1.land ? lerp(15500, -700, pow(clamp((T - C1.sky) / (C1.land - C1.sky), 0, 1), 1.6)) : -700;
  const biteY = T => -420 * rise(T, 31, 40) - 9000 * pow(rise(T, 45, 49.4), 1.5);
  function drill1(T) { const y = drillY(T) + (T > C1.land ? biteY(T) : 0); return { at: [0, y, 0], foot: [1400, T > C1.land - 0.3 ? min(1500, max(700, -y)) : 700], spin: T * 2.6 + 3 * max(0, T - 30), legs: rise(T, 27, 29.2) * (1 - rise(T, 43.8, 45.2)), flame: T < C1.land ? 0.9 : 0.22, eye: 1, cut: T < 45 ? 0 : undefined }; }
  function act1(b, c, T, X, Y, o) {
    const S = sunAt(T), P = cam1(T), pts = [{ at: post3([-19, 84, 8]), col: '#ffa040', power: 0.5 * rise(T, C1.stuck, C1.stuck + 1), reach: 60 }], shut = T < C1.top + 0.4, g = 760 * rise(T, 44.4, 48);
    const B = dayLight(P, S, pts), pk = rise(T, 43.6, 46.5), PB = pk > 0 ? dayLight(P, S, [{ at: [0, -2600, 0], col: '#ffd9a0', power: 1.5 * pk, reach: 2400 }, ...FIVE.map((col, i) => ({ at: pol(1700, ARMS[i], -260), col, power: 0.9 * pk, reach: 620 }))]) : null, run = i => 7100 * rise(T, C1.top + 0.4 + i * 0.16, 44.2 + i * 0.16), shake = 0.25 * hold(T, C1.land + 0.4, C1.land + 0.6, 31, 33) + rise(T, 35.6, 37.4) * (1 - rise(T, 40.4, 41));
    const D1 = drill1(T), items = fieldWorld(b, c, P, S, B, T, X, Y, { below: () => { const it = []; drillItems(it, b, c, P, B, T, { ...D1, under: true, eye: 0, flame: 0 }); paint(it); }, door: rise(T, C1.roll - 1.4, C1.roll + 3), arms: T > C1.top ? run : null, armGlow: rise(T, C1.top + 0.4, C1.top + 1.6), yard: T < C1.roll || (T > C1.post && T < C1.top), under: jets1Under(T), parked: T < C1.off ? z => { const it = []; jets1(it, b, c, P, B, T, z); paint(it); } : null, crest: { open: g, B: PB, vein: pk, at: i => ({ g: g * (0.9 + 0.2 * noise(i)), y: 50 * rise(T, 44.4, 46), f: -0.05 * rise(T, 44.4, 47) }) }, seamR: T > C1.top ? run : null, seamW: lerp(12, 44, rise(T, 42, 44.6)) });
    if (T > C1.sky && D1.at[1] > -4600) drillItems(items, b, c, P, B, T, g > 1 ? { ...D1, over: -60 } : D1); jets1(items, b, c, P, B, T);
    postItems(items, b, c, P, B, T, { key: { y: keyY(T), a: keyA(T) }, beacon: rise(T, C1.stuck, C1.stuck + 0.8), shake, crack: rise(T, 38.8, 40.6), mug: rise(T, 32, 40) });
    if (T > C1.land && T < C1.land + 4.5) { const u = clamp((T - C1.land) / 4.2, 0, 1); dustRing(items, b, P, [0, 0, 0], pow(u, 0.6), 4600, 900, 0.9 * (1 - u)); thrown(items, b, P, B, [0, 60, 0], T - C1.land, LITE ? 9 : 16, { speed: 1100, up: 1900, size: 110 }); }
    if (T > C1.land && T < 45) for (let i = 0; i < some(18, 0.7); i++) { const at = pol(560 + 420 * noise(i), i / some(18, 0.7) * tau, 20), k = rise(T, C1.land, C1.land + 0.3) * (1 - rise(T, 43.8, 44.8)); items.push({ d: depthKey(P, at), draw: () => paint(faces(b, P, lump()[i % 4], { at, turn: [i, i * 2, 0], scale: k * (90 + 110 * noise(i + 4)) }, null, { beams: B })) }); }
    if (T > C1.land) items.push({ d: depthKey(P, [0, 30, 0]) - 1000, draw: () => sparks(b, P, [0, 30, 0], T, some(90), { speed: 900, up: 900, size: 22, a: 0.9 * (1 - rise(T, 44.6, 45.6)), floor: 0 }) });
    paint(items);
    if (T > C1.sky && T < C1.land) sky1(b, c, P, B, T);
    if (T > C1.land) 
    motes(c, P, T, some(30), '#ffd9a8', 0.25);
  }
  // The fight in the clouds: tracer, four missiles that burst on it, and clouds it falls through.
  function sky1(b, c, P, B, T) {
    const y = drillY(T), t = T - C1.sky;
    for (let i = 0; i < some(14, 0.7); i++) { const p = [(noise(i) - 0.5) * 15000, 3500 + 11000 * noise(i + 3), 1500 + 9000 * noise(i + 5)], q = P.proj(p); if (!q || abs(q[0]) > vX + 700) continue; billow(b, CLOUDS()[2][i % 3], q[0], q[1], min(900, (1500 + 1600 * noise(i + 7)) * P.f / q[2]), 0.5); }
    for (let i = 0; i < 6; i++) { const t0 = 0.5 + i * 0.95, u = (t - t0) / 1.1, side = i % 2 ? 1 : -1, hit = [side * 640, y + 2100 + 900 * noise(i + 2), -760]; if (u > 0 && u < 1.6) { const pos = v => [side * (2600 - 1960 * v), hit[1] - 500 * (1 - v) + 260 * sin(v * PI), lerp(-1900, hit[2], v)]; trailOf(b, P, k => pos(clamp((k - C1.sky - t0) / 1.1, 0, 1)), T, C1.sky + t0, 0.7, 8, 26, '#e8dcd8', 0.8 * (1 - rise(u, 1, 1.5))); spot(c, P, pos(min(u, 1)), 150, '#ffb054', 1 - rise(u, 1, 1.12)); } const e = t - t0 - 1.1; if (e > 0 && e < 1.5) { const e1 = min(1, e / 0.1); const q = P.proj(hit); if (q) { const k = P.f / q[2]; for (let j = 0; j < 4; j++) billow(b, dusts()[j % 3], q[0] + (noise(i + j) - 0.5) * 500 * k * (0.4 + e), q[1] + (noise(i + j + 5) - 0.6) * 420 * k * (0.4 + e), (190 + 260 * e) * k, 0.85 * e1 * (1 - e / 1.5), j + e); spot(c, P, hit, 640 * (1 - e * 0.4), '#ff9a3c', 0.9 * (1 - rise(e, 0.1, 0.9))); sparks(c, P, hit, T, some(26), { speed: 700, up: 300, size: 18, a: e1 * (1 - e / 1.5) }); } } }
  }

  // ================= Act 2: down after the drill, the five wake, the bearings bite, and everything turns the other way. =================
  const C2 = { cave: 59, seen: [65, 69.2, 73.4, 77.6, 81.8], roll: 86.2, bite: 89, turn: 91.4, ring: 93.4, up: 102, sky: 108.6 };
  const CUT2 = [C2.cave, ...C2.seen, C2.roll, C2.bite, C2.ring, C2.up, C2.sky];
  const TIP = WY - 1085, GO = 3500, FEET = [0, 850, 880, 745, 560].map((h, i) => h * [1, 1.1, 1.1, 1.75, 1.5][i]), GS = [1.15, 1.1, 1.1, 1.75, 1.5], GR = 3720;
  const wakeOf = (i, T) => rise(T, C2.seen[i] + 0.7, C2.seen[i] + 2.4);
  // How far the wheel has turned: dragged the wrong way by the drill, stopped by the bearings, then round with the five.
  function wheelTurn(T) { const back = -0.16 * clamp(T - 60.5, 0, 28.5) + 0, t = max(0, T - C2.turn); return back + (t < 3 ? 0.17 * t * t : 1.53 + 1.02 * (t - 3)); }
  const drillTurn = T => T < C2.bite ? T * 3.4 : C2.bite * 3.4 + 3.4 * (min(T, C2.turn) - C2.bite) * (1 - 0.5 * clamp((T - C2.bite) / (C2.turn - C2.bite), 0, 1)) - (T > C2.turn ? (wheelTurn(T) - wheelTurn(C2.turn)) * 3 : 0);
  const orbit = T => T > C2.turn ? wheelTurn(T) - wheelTurn(C2.turn) : 0;
  const drillUp = T => T < 60.4 ? lerp(4200, 0, pow(clamp((T - C2.cave) / 1.4, 0, 1), 1.7)) : 7000 * pow(rise(T, C2.up - 0.5, C2.sky + 1.4), 1.8) + 120 * rise(T, C2.ring, C2.up);
  // Where guardian i is and what it is doing.
  function guard(i, T) { const run = rise(T, C2.turn, C2.turn + 2.6), a = ARMS[i] + orbit(T) + (i === 4 ? 0.26 * run : 0), r = lerp(GR, GO + (i ? 170 + 130 * (i === 4) + 330 * rise(T, C2.up - 5, C2.up) : 0), run), y0 = 300 + FEET[i], y = i === 0 ? 0 : lerp(y0, [0, 1500, 1040 + 800 * rise(T, C2.up - 5, C2.up), 1500, 1750][i], run) + run * [0, 160, 60, 140, 200][i] * sin(T * (i === 2 ? 7 : 2.4) + i), face = atan2(cos(a), sin(a)), yaw = face + run * PI / 2; return { run, a, r, at: pol(r, a, y), yaw, k: wakeOf(i, T), s: GS[i] * (i === 4 ? 1 - 0.28 * run : 1) }; } // the phoenix is the widest: in the ring it draws in, so that no wing reaches the drill or the wall
  const cut3 = (a, b1, d, v) => { const w = 1 - v; return a.map((x, q) => w * w * x + 2 * v * w * b1[q] + v * v * d[q]); };
  function dragonPath(g, T, roar) { // coiled on its pillar, or strung out along the ring
    const L = turn(0, atan2(cos(g.a), sin(g.a)), 0), cen = pol(g.r, g.a), coil = u => { const top = [Math.cos(-PI / 2 + 0.5) * 440, 2230, Math.sin(-PI / 2 + 0.5) * 440]; let p; if (u < 0.15) p = cut3([150 * sin(T * 0.7), 2520 + 90 * sin(T * 0.9) + 220 * roar, -1080 - 180 * roar], [40, 3060 + 160 * roar, -300], top, u / 0.15); else { const v = (u - 0.15) / 0.85, an = -PI / 2 + 0.5 + v * 4.5 * PI, r = lerp(440, 720, v); p = [cos(an) * r, lerp(2230, 400, pow(v, 0.92)), sin(an) * r]; } return add(cen, app(L, p)); };
    const fly = u => { const a = g.a + 0.45 - u * 1.3; return pol(GO + 190 * sin(u * 10 - T * 3.2), a, 1500 + 330 * sin(u * 9 - T * 3.6) + 260 * (1 - u)); };
    return u => g.run <= 0 ? coil(u) : g.run >= 1 ? fly(u) : mid(coil(u), fly(u), g.run);
  }
  function guardians(items, b, c, P, B, T, list = [0, 1, 2, 3, 4]) {
    for (const i of list) {
      const g = guard(i, T), t = T - C2.seen[i], R = turn(0, g.yaw, 0), k = g.k, q = P.view(add(g.at, [0, i ? 0 : 1300, 0])); if (q[2] < -1800) continue;
      const d = depthKey(P, add(g.at, [0, i ? 0 : 1300, 0]));
      if (i === 0) { wakeUp(0, k); const roar = hold(t, 1.5, 2.2, 3.2, 4) + 0.35 * g.run; dragon(b, c, P, B, T, { s: g.s }, dragonPath(g, T, roar), roar, k, items); }
      else items.push({ d: d + 10, draw: () => {
        wakeUp(i, k); const pl = { at: g.at, R, s: g.s };
        if (i === 1) { const open = lerp(rise(t, 1.6, 2.5), 1, g.run), beat = 0.32 * sin(T * (3 + 2 * g.run)) * k * open; griffin(b, c, P, B, T, { ...pl, R: g.run ? mul(R, turn(0.12 * sin(T * 5) * g.run, 0, 0)) : R }, { k, flap: lerp(0.95, 0.42, open) + beat, sweep: lerp(1.35, 0.12, open), head: 0.24 * hold(t, 1.9, 2.4, 3.2, 3.8), look: 0.2 * sin(T * 0.7) * k, gait: j => g.run ? [lerp(0, (j < 2 ? 0.75 : -0.75) * sin(T * 5 + (j % 2) * 0.5), g.run), j < 2 ? 0.7 * g.run : -0.5 * g.run] : [[0.08, -0.05], [0.02, 0], [0.06, 0], [-0.05, 0.04]][j] }); }
        else if (i === 2) { const rear = hold(t, 1.3, 2.1, 2.7, 3.2), up = 0.62 * rear, Rr = mul(R, turn(up, 0, 0)), hoof = [0, -880, 420], back = sub(app(turn(up, 0, 0), hoof), hoof), at = sub(g.at, app(R, back), 0) ; pegasus(b, c, P, B, T, { ...pl, at: add(g.at, app(R, back), -g.s), R: Rr }, { k, flap: 0.5 + 0.4 * sin(T * (2.6 + 3 * g.run)) * k + 0.25 * rear, sweep: lerp(1.2, 0.15, k), head: -0.25 * rear, gait: j => g.run ? [lerp(0, (j < 2 ? 0.9 : -0.8) * sin(T * 7 + (j % 2) * 0.6 + (j > 1 ? 0.4 : 0)), g.run), (j < 2 ? -0.8 : 0.7) * g.run * (0.5 + 0.5 * cos(T * 7 + (j % 2) * 0.6))] : j < 2 ? [1.15 * rear + 0.3 * rear * (j ? sin(T * 5) : -sin(T * 5)), -1.5 * rear] : [-up * 0.9, 0.1 * rear] }); }
        else if (i === 3) { const rise1 = rise(t, 1.2, 3) * (1 - g.run); mermaid(b, c, P, B, T, { ...pl, at: add(g.at, [0, 620 * rise1, 0]), R: g.run ? mul(R, turn(-0.9 * g.run, 0, 0)) : R }, { k, raise: max(rise(t, 1.6, 2.6), 0) , head: -0.12 * rise1 + 0.6 * g.run }); }
        else { const lift = rise(t, 1.2, 3) * (1 - g.run), w = lerp(rise(t, 1.3, 2.4), 1, g.run); phoenix(b, c, P, B, T, { ...pl, at: add(g.at, [0, 420 * lift, 0]), R: g.run ? mul(R, turn(-0.5 * g.run, 0, 0)) : R }, { k, flap: lerp(-0.42, 0.55, w) + 0.38 * sin(T * (2.6 + 2 * g.run)) * w, sweep: lerp(1.25, 0, w), head: 0.4 * hold(t, 1.8, 2.4, 3.4, 4) + 0.4 * g.run, legs: -0.9 * max(lift, g.run) }); }
      } });
      if (g.run < 1 || i === 3) element(items, b, c, P, B, T, i, g, t, k);
      if (g.run > 0.1) { const pos = tt => { const h = guard(i, tt); return i ? add(h.at, [0, -200, 0]) : dragonPath(h, tt, 0)(0.5); }; items.push({ d: d + 900, draw: () => lay(b, () => trailOf(b, P, pos, T, C2.turn + 0.8, 0.9, 9, [150, 120, 120, 130, 170][i], FIVE[i], 0.5 * g.run)) }); }
    }
  }
  // Each one's own element, in the place where it stands.
  const foam = lazy(() => [0, 1].map(i => puff(i * 5 + 71, { hi: '#ffffff', mid: '#d8f2fa', lo: '#7fb6d0', from: [0.3, -1], size: 144 })));
  const waterM = mats.glass('#9fe0f4', { alpha: 0.5, two: true, spec: 1.4 }), iceM = lazy(() => mats.metal('#bfe8ff', { metal: 0.25, emit: 0.18, spec: 1.6 }));
  const iceMesh = lazy(() => range(3, k => move(lathe([[60, 0], [70, 300], [0, 620]], 5, iceM(), { hard: true }), { turn: [0, k, 0.2 * (k - 1)] })));
  function element(items, b, c, P, B, T, i, g, t, k) {
    const cen = pol(GR, ARMS[i], 300), a = k * (1 - g.run), d = depthKey(P, cen); if (P.view(cen)[2] < -900) return;
    if (i === 0) { items.push(...faces(b, P, pillarMesh(), { at: [cen[0], 300, cen[2]] }, null, { beams: B })); if (a > 0.02) for (let j = 0; j < some(8, 0.7); j++) { const p = add(cen, pol(620 + 160 * noise(j), j / some(8, 0.7) * tau, -20)); items.push({ d: depthKey(P, p), draw: () => { const q = P.proj(p); if (q) model.flames(b, q[0], q[1], 260 * P.f / q[2], (420 + 260 * noise(j + 3)) * a * P.f / q[2], T, { seed: j * 7, a }); } }); } }
    if (i === 1) { thrown(items, b, P, B, add(cen, [0, 1100, 0]), t - 1.5, LITE ? 8 : 14, { speed: 700, up: 700, size: 95, floor: 300, seed: 5 }); const u = clamp((t - 1.7) / 1.8, 0, 1); if (u > 0 && u < 1) dustRing(items, b, P, cen, pow(u, 0.6), 1900, 520, 0.6 * (1 - u), dusts(), 14); }
    if (i === 2 && t > 2.7) { const u = rise(t, 2.8, 4.2); items.push({ d: d + 800, draw: () => { for (let j = 0; j < 3; j++) { const v = P.proj(cen); if (v) space.ringOn(b, P, cen[0], cen[2], u * (900 + 420 * j), rgba('#dff6ff', 0.6 * (1 - u * 0.5) * (1 - g.run)), clamp(26 * P.f / v[2], 1, 12), 306 - (u * (900 + 420 * j) > 620 ? 290 : 0)); } } }); for (let j = 0; j < some(12); j++) { const an = noise(j) * tau, r = 760 + 620 * noise(j + 3), p = add(cen, pol(r, an, -290)), s1 = (0.5 + 0.8 * noise(j + 5)) * rise(t, 2.8 + r / 1400, 3.6 + r / 1400) * (1 - g.run); if (s1 > 0.03) items.push({ d: depthKey(P, p), draw: () => paint(faces(b, P, iceMesh()[j % 3], { at: p, turn: [0, j, 0], scale: s1 }, null, { beams: B })) }); } }
    if (i === 3) { const h = 260 + 760 * rise(t, 1, 2.8) * (1 - g.run), on = rise(t, 0.6, 1.6) * (1 - g.run); if (on > 0.02) { const M = surface((u, v) => { const an = -u * tau, r = (520 - 190 * sin(v * PI) + 34 * sin(an * 5 + T * 5 + v * 7)) * (1 + 0.5 * pow(v, 4)); return [cos(an) * r, v * h, sin(an) * r]; }, less(20, 12), 5, waterM, { seam: true }); items.push({ d: d - 420, draw: () => paint(faces(b, P, M, { at: [cen[0], 60, cen[2]] }, null, { beams: B, alpha: on })) }); for (let j = 0; j < some(14, 0.7); j++) { const an = j / some(14, 0.7) * tau, y = 60 + h * (0.8 + 0.3 * noise(j)) + 40 * sin(T * 4 + j * 2), p = [cen[0] + cos(an) * 520, y, cen[2] + sin(an) * 520], q = P.proj(p); if (q) items.push({ d: depthKey(P, p) - 60, draw: () => billow(b, foam()[j % 2], q[0], q[1], (170 + 80 * noise(j + 2)) * P.f / q[2], 0.85 * on, j + T * 0.4) }); } } items.push({ d: d + 1500, draw: () => { for (let j = 0; j < 4; j++) { const u = frac(T * 0.25 + j / 4), v = P.proj(cen); if (v) space.ringOn(b, P, cen[0], cen[2], 640 + 900 * u, rgba('#bff0ff', 0.5 * (1 - u) * on), clamp(20 * P.f / v[2], 1, 9), 12); } } }); }
    if (i === 4 && a > 0.02) for (let j = 0; j < some(9, 0.7); j++) { const p = add(cen, pol(420 + 300 * noise(j), j / some(9, 0.7) * tau, 0)); items.push({ d: depthKey(P, p), draw: () => { const q = P.proj(p); if (q) model.flames(b, q[0], q[1], 230 * P.f / q[2], (620 + 420 * noise(j + 3)) * a * P.f / q[2], T, { seed: j * 5, a, cols: ['#c01d6a', '#ff5a9a', '#ffb05a', '#fff2d0'] }); } }); }
  }
  // The two bearings: they fall after the drill, lie on the wheel, roll down into the gap and bite.
  const HY = WY - 40, flatR = turn(PI / 2, 0, 0);
  function hubAt(s, T) { // s: which bearing (+1 the robot's left). Down here it stands on the other side, so that its stub points out.
    const x = -s, spin = -(wheelTurn(T) * W0 / 396) * s; if (T < C2.bite) { const u = clamp((T - C2.roll) / 1.9, 0, 1), r = lerp(1790, HUBR, u < 0.62 ? u / 0.62 * 0.62 : 0.62 + (u - 0.62)), drop = rise(u, 0.66, 1), a = lerp(0.12, 0, rise(u, 0, 0.8)), p = pol(r, x > 0 ? a : PI + a, lerp(WY + 396, HY, drop * drop)), R = mul(turn(0, -a, 0), turn(PI / 2 * rise(u, 0.55, 0.95), 0, 0)); return { at: p, R, spin: (1790 - r) / 396 * s + spin * 0, on: u >= 0 }; }
    return { at: [x * HUBR + 6 * wob(T * 2, s) * hold(T, C2.bite, C2.bite + 0.3, C2.turn, C2.turn + 0.8), HY, 0], R: flatR, spin, on: true };
  }
  function wheelSplit(T, P, M = wheelMesh()) { // the wheel's faces beyond its middle and those on this side of it, so the drill can stand between
    const w = wheelTurn(T), cw = cos(w), sw = sin(w), l = hypot(P.pos[0], P.pos[2]) || 1, ex = P.pos[0] / l, ez = P.pos[2] / l, C = M.mid ||= M.F.map(f => mul3(f.v.reduce((s, k) => add(s, M.V[k]), [0, 0, 0]), 1 / f.v.length)), far1 = [], near = []; M.F.forEach((f, i) => { const m = C[i]; ((m[0] * cw - m[2] * sw) * ex + (m[0] * sw + m[2] * cw) * ez > 0 ? near : far1).push(f); }); return [far1, near].map(F => ({ V: M.V, F, ball: M.ball }));
  }
  const drillAt = (T, o) => ({ at: [0, TIP + drillUp(T), 0], spin: drillTurn(T), yaw: o.yaw || 0, legs: o.legs ?? 0.25, flame: o.flame ?? 0.3, eye: 1, foot: [1720, WY - TIP - drillUp(T) > -300 ? max(1085 - drillUp(T), 700) : 740], wide: rise(T, C2.bite + 1, C2.bite + 2), tilt: [0.02 * wob(T * 1.6, 1) * (o.shake || 0), 0.02 * wob(T * 1.6, 4) * (o.shake || 0)] });
  function wheelScene(items, b, c, P, B, T, o = {}) {
    const w = wheelTurn(T), pl = { at: [0, 0, 0], turn: [0, -w, 0] }, O = { beams: B }, [F, N] = wheelSplit(T, P), [JF, JN] = wheelSplit(T, P, jewelMesh()); if (!wheelMesh().ball) wheelMesh().ball = F.ball;
    JEWEL.forEach((m, i) => { m.emit = 0.2 + 0.75 * wakeOf(i, T); m.c = lin3(tint('#4a4450', i === 1 ? '#9a7cff' : FIVE[i], 0.25 + 0.75 * wakeOf(i, T))); });
    items.push({ d: 40000, draw: () => { paint(faces(b, P, bedMesh(), { at: [0, 0, 0] }, null, O)); if (P.pos[1] > 128) { const rim = range(28, k => P.proj(pol(915, k / 28 * tau, 128))); if (rim.every(Boolean)) { b.save(); shape(b, rim); b.clip(); paint(faces(b, P, wellMesh(), { at: [0, 0, 0] }, null, O)); b.restore(); } } const q = P.proj([0, 60, 0]); if (q) lay(b, () => glow(b, q[0], q[1], 1100 * P.f / q[2], '#ff9a3c', 0.45)); } });
    items.push({ d: 30000, draw: () => { paint(faces(b, P, F, pl, null, O)); if (P.pos[1] > WY) paint(faces(b, P, JF, pl, null, O)); } });
    const D = drillAt(T, o);
    // Each bearing is wholly beyond the drill or wholly on this side of it, and what of it stands above the wheel lies over the wheel.
    const hubs = sides.map((s, k) => ({ ...hubAt(s, T), side: sides[k] })).filter(h => h.on && o.hubs !== false), nearHub = h => h.at[0] * P.pos[0] + h.at[2] * P.pos[2] > 0, hub1 = (h, over) => paint(hubFaces(b, P, B, h.side, h.at, h.R, HS, h.spin, { over }));
    const gem = near => ARMS.forEach((a, i) => { const k = wakeOf(i, T), p = pol(1840, a + w, WY + 40); if (k > 0.05 && P.pos[1] > WY && (p[0] * P.pos[0] + p[2] * P.pos[2] > 0) === near) spot(b, P, p, 420, FIVE[i], 0.5 * k); });
    const front = () => { for (const h of hubs) if (nearHub(h)) hub1(h); paint(faces(b, P, N, pl, null, O)); if (P.pos[1] > WY) paint(faces(b, P, JN, pl, null, O)); gem(true); }, ring = hubs.map(h => ({ near: nearHub(h), d: depthKey(P, h.at), draw: () => hub1(h, nearHub(h) && P.pos[1] > WY ? WY : undefined) })), high = D.at[1] + 4600 > ROOF ? { roof: ROOF - 60 } : {}, d0 = depthKey(P, [0, 0, 0]) + 200;
    // While the drill stands in the wheel the two are one thing, drawn from the back; once it has left, each goes by its own place.
    if (drillUp(T) < 1250 || T < 60.4) { const it = []; if (!o.noDrill) drillItems(it, b, c, P, B, T, { ...D, ...high, round: ring, mid: front, floor: P.pos[1] > WY && T > 60.4 ? WY : undefined }); items.push({ d: d0, draw: () => { gem(false); paint(it); } }); }
    else { items.push({ d: d0, draw: () => { gem(false); for (const q of ring) if (!q.near) q.draw(); front(); for (const q of ring) if (q.near) q.draw(); } }); drillItems(items, b, c, P, B, T, { ...D, ...high }); }
  }
  function caveLight(P, T, o = {}) { // each guardian lights its own part of the cavern once it wakes
    const pts = [{ at: [0, 200, 0], col: '#ffb060', power: 1.1, reach: 1700 }, { at: [0, 3300, 0], col: '#ff6a3a', power: 0.5 * (1 - rise(T, C2.up, C2.up + 3)), reach: 2600 }]; for (let i = 0; i < 5; i++) { const g = guard(i, T), k = g.k; if (k > 0.02) pts.push({ at: add(pol(g.r - 500, g.a), [0, 2100, 0]), col: ['#ff7a3a', '#a08aff', '#5ab4ff', '#d8f4ff', '#ff7ab8'][i], power: 1.0 * k, reach: 1900 }); }
    return beams(lamps({ sun: { dir: [-0.35, 0.85, -0.4], col: '#c8c4ff', power: 0.52 }, amb: 0.5, sky: '#8f8ab8', ground: '#5a3a30', rim: '#e8d8ff', haze: ['#2c2440', 5200, 15000, 0.55], points: [...pts, ...(o.pts || [])] }), P.pos);
  }
  function cave(b, c, P, B, T, X, Y, o = {}) {
    b.fillStyle = '#17121f'; b.fillRect(-X * 1.05, -Y * 1.05, 2.1 * X, 2.1 * Y); const items = [], O = { beams: B };
    if (P.pos[1] < ROOF) { bedrock(b,P,shaftMesh()[0],[0,ROOF-60,0],O); const lid = range(20, k => P.proj(pol(SR * 1.1, k / 20 * tau, ROOF + SHAFT - 200))); if (lid.every(Boolean)) { poly(b, lid, '#1a1428'); const q = P.proj([0, ROOF + SHAFT, 0]); lay(b, () => glow(b, q[0], q[1], 1500 * P.f / q[2], '#a9c4ff', 0.5)); } wallVeins(b, P, ROOF + 60, ROOF + SHAFT - 300, 0.8); }
    { const y = TIP + drillUp(T); if (y + 4600 > ROOF && P.pos[1] < ROOF) { const it = []; drillItems(it, b, c, P, B, T, { ...drillAt(T, o), over: ROOF - 60 }); paint(it); } }
    bedrock(b,P,cavernMesh(),[0,0,0],O,true);
    grotto(b,P,T);
    paint(faces(b, P, caveFloor(), { at: [0, 0, 0] }, null, O));
    for (const s of spires()) { const v = P.view(s.at); if (v[2] < -400 || s.inWay && T >= C2.ring && T < C2.up) continue; items.push({ d: depthKey(P, s.at) + (s.up ? 0 : 3000), draw: () => paint(faces(b, P, s.M, { at: s.at, turn: s.turn }, null, O)) }); }
    for (let i = 0; i < 5; i++) { const at = pol(GR, ARMS[i]); items.push({ d: depthKey(P, at) + (T >= C2.ring ? 4000 : 260), draw: () => paint(faces(b, P, plinthMesh(), { at, scale: 1.25 }, null, O)) }); lay(b, () => { const q = [P.proj(pol(W1 + 260, ARMS[i], 8)), P.proj(pol(GR - 780, ARMS[i], 8))]; if (q[0] && q[1]) { const w = clamp(60 * P.f / q[0][2], 1, 40); line(b, q, rgba(FIVE[i], 0.4 + 0.5 * wakeOf(i, T)), w); line(b, q, rgba(white, 0.7 * wakeOf(i, T)), w * 0.3); } }); }
    wheelScene(items, b, c, P, B, T, o); guardians(items, b, c, P, B, T, o.only); items.push({ d: depthKey(P, [0, WY, 0]) - 700, draw: () => {
      if (T < C2.seen[0]) sparks(b, P, [0, WY, 0], T, some(70), { speed: 900, up: 700, size: 18, a: rise(T, 60.4, 60.8) });
      if (T > C2.bite - 0.1 && T < C2.up) for (const x of sides) sparks(b, P, [x * 440, WY + 60, 0], T + x, some(80), { speed: 620, up: 520, size: T < C2.ring ? 9 : 16, a: rise(T, C2.bite - 0.1, C2.bite + 0.2) * (1 - 0.7 * rise(T, C2.ring, C2.ring + 1)), life: 0.9 });
    } }); paint(items);
    lay(c, () => { for (let i = 0; i < some(60); i++) { const p = [(noise(i) - 0.5) * 9000, 200 + ((noise(i + 2) * 4600 + T * 60 * (0.5 + noise(i + 7))) % 4600), (noise(i + 4) - 0.5) * 9000], q = P.proj(p); if (q) disc(c, q[0], q[1], clamp(13 * P.f / q[2], 0.7, 4), rgba(FIVE[i % 5], 0.55)); } });
  }
  // Cameras. near(i, …) sets a shot by a guardian's own frame: x across, y up, z toward the wheel is negative.
  const by = (i, p) => { const a = ARMS[i], R = turn(0, atan2(cos(a), sin(a)), 0); return add(pol(GR, a, 300), app(R, p)); };
  const shotBy = (i, t0, t1, a, la, z, lz, f, f2) => [t0, [[t0, by(i, a), by(i, la), f, f2], [t1, by(i, z), by(i, lz), f, f2]]];
  const fallY = T => SHAFT * 3.4 - 2300 * (T - ACT2) - 40 * (T - ACT2) ** 2;
  const cam2 = takes([
    [C2.cave, [[C2.cave, pol(5000, -1.75, 700), [0, 1500, 0], 640, 560], [62, pol(5000, -1.62, 1500), [0, 1300, 0], 640, 560], [C2.seen[0], pol(4700, -1.35, 2700), [0, 800, 0], 640, 560]]],
    shotBy(0, C2.seen[0], C2.seen[1], [1750, 560, -1500], [0, 1650, 0], [1150, 1500, -1650], [0, 2000, -200], 600, 400),
    shotBy(1, C2.seen[1], C2.seen[2], [-1900, 520, -1350], [0, 1000, 0], [-1450, 620, -1600], [0, 1250, 0], 600, 430),
    shotBy(2, C2.seen[2], C2.seen[3], [2200, 520, -1000], [0, 1100, -100], [2150, 760, -1300], [0, 1300, -100], 620, 440),
    shotBy(3, C2.seen[3], C2.seen[4], [-1650, 500, -1350], [0, 1000, 0], [-1400, 1300, -1600], [0, 1750, 0], 600, 500),
    shotBy(4, C2.seen[4], C2.roll, [1500, 520, -1400], [0, 1100, 0], [1750, 1100, -1500], [0, 1650, 0], 560, 440),
    [C2.roll, [[C2.roll, [-1700, 2050, -2900], [-200, 650, 0], 700, 560], [C2.bite, [-1330, 1700, -2450], [-150, 560, 0], 700, 560]]],
    [C2.bite, [[C2.bite, [-1060, 1180, -1880], [-420, 600, 0], 720, 620], [C2.ring, [-1010, 1080, -1900], [-340, 640, 0], 720, 620]]],
    [C2.ring, [[C2.ring, pol(4950, -1.95, 4050), [0, 700, 0], 600, 450], [98, pol(4700, -2.35, 4350), [0, 600, 0], 600, 450], [C2.up, pol(4950, -2.75, 3800), [0, 900, 0], 600, 450]]],
    [C2.up, [[C2.up, [-1250, 860, -1650], [0, 1900, 0], 560, 500], [105.4, [-1150, 820, -1750], [0, 3300, 0], 560, 500], [C2.sky, [-950, 800, -1650], [0, 5000, 0], 560, 500]]]
  ]);
  function act2(b, c, T, X, Y) {
    if (T < C2.cave) return fallScene(b, c, T, X, Y);
    if (T >= C2.sky) return riseScene(b, c, T, X, Y);
    const P = cam2(T), hb = hold(T, C2.bite, C2.bite + 0.5, C2.turn + 0.4, C2.turn + 2), B = caveLight(P, T, { pts: hb > 0 ? [{ at: [-420, 760, -200], col: '#ffd080', power: 1.1 * hb, reach: 500 }] : [] });
    cave(b, c, P, B, T, X, Y, { yaw: T < C2.roll ? 0.1 : PI / 6 + 0.05 * sin((T - C2.ring) * 0.9), legs: rise(T, 60.2, 61.2) * (1 - rise(T, C2.up - 0.3, C2.up + 1.5)) + 0.4 * abs(sin(T * 2.4)) * rise(T, C2.up + 1.5, C2.up + 2.5), shake: 1 + 2 * hb, flame: T > C2.turn ? 0.5 : 0.3, hubs: T > C2.roll || T < C2.cave ? undefined : false });
    if (T < 63.5) { const t = T - 60.4, u = clamp(t / 2.6, 0, 1); if (u > 0) { const it = []; dustRing(it, b, P, [0, WY, 0], pow(u, 0.6), 3000, 700, 0.75 * (1 - u)); thrown(it, b, P, B, [0, 3000, 0], t, LITE ? 8 : 14, { speed: 1100, up: 300, size: 130, floor: 0 }); paint(it); } }
  }
  // ---- Falling down the shaft behind the drill, and the two bearings with us. ----
  function shaftLight(P, T, extra = []) { const y = P.pos[1]; return beams(lamps({ sun: { dir: [0.2, 1, -0.3], col: '#e8d0ff', power: 0.4 }, amb: 0.5, sky: '#a898d0', ground: '#6a3c28', rim: '#ffe0c8', haze: ['#1c1428', 2600, 12500, 0.85], points: [...FIVE.map((col, i) => ({ at: pol(900, ARMS[i], y - 900), col, power: 0.42, reach: 2300 })), ...extra] }), P.pos); }
  const tumble = (T, s) => { const t = T - ACT2; return { at: [s * 520 + 90 * sin(t * 1.3 + s), 0, 260 * s + 160 * cos(t * 1.1 + s * 2)], R: turn(t * 1.7 * s, t * 1.1 + s, t * 0.9), spin: t * 3 }; };
  function fallScene(b, c, T, X, Y) {
    const y = fallY(T), t = T - ACT2, P = aim([260 * sin(t * 0.7), y, -330 + 160 * cos(t * 0.6)], [120 * sin(t * 0.5 + 1), y - 2400, 160 * sin(t * 0.8)], 0, { f: wide() ? 560 : 620, near: 90 }), dy = y - 6100 - 500 * sin(t * 0.8), B = shaftLight(P, T, [{ at: [0, dy + 500, 0], col: '#ff8a3a', power: 1.6, reach: 2300 }]);
    b.fillStyle = '#120c18'; b.fillRect(-X * 1.05, -Y * 1.05, 2.1 * X, 2.1 * Y); const items = shaftScene(b, P, B, 0 + SHAFT * floor((y - 9500) / SHAFT), { vein: 1 }), q = P.proj([0, dy - 1000, 0]); if (q) lay(b, () => { glow(b, q[0], q[1], 5200 * P.f / q[2], '#ff9a48', 0.7); glow(b, q[0], q[1], 2400 * P.f / q[2], '#fff0c8', 0.6); });
    paint(items); const mv = []; drillItems(mv, b, c, P, B, T, { at: [0, dy - 1800, 0], spin: T * 5, yaw: t * 0.4, legs: 0.3, s: 0.95, flame: 0.45, eye: 0, face: 0 }); for (const s of sides) { const h = tumble(T, s); h.at[1] = y - 1500 - 420 * s + 160 * sin(t * 0.9 + s); mv.push({ d: depthKey(P, h.at), draw: () => paint(hubFaces(b, P, B, s, h.at, h.R, 15, h.spin)) }); } thrownFall(mv, b, P, B, T, y); paint(mv);
    sparks(b, P, [0, dy, 0], T, some(90), { speed: 900, up: 900, size: 22, life: 1.3 });
  }
  function thrownFall(items, b, P, B, T, y) { for (let i = 0; i < some(16, 0.6); i++) { const fu = frac(noise(i + 5) + T * (0.05 + 0.05 * noise(i + 6))), fk = min(1, fu * 7, (1 - fu) * 7), p = pol(420 + 760 * noise(i), noise(i + 3) * tau + T * 0.2, y - 900 - 5200 * fu); if (fk < 0.03) continue; items.push({ d: depthKey(P, p), draw: () => paint(faces(b, P, lump()[i % 4], { at: p, turn: [T * (1 + i % 3), i, T], scale: (40 + 70 * noise(i + 7)) * fk }, null, { beams: B })) }); } }
  // ---- And up again: the drill thrown out through the star of open sky, the five round it, the bearings with them. ----
  const TOPY = 25800, camUp = T => { const t = T - C2.sky; return 3000 + 900 * t + 270 * t * t; };
  function riseScene(b, c, T, X, Y) {
    const t = T - C2.sky, y = camUp(T), P = aim([160 * sin(t * 0.6), y, -200], [80 * sin(t * 0.5), y + 4000, 40], 0, { f: wide() ? 600 : 640, near: 90 }), cols = ['', '#eaf2ff', '#a9c8f6', '#6f97e0'], B = shaftLight(P, T, [{ at: [0, y + 7000, 0], col: '#a8c4ff', power: 1.2, reach: 5000 }, { at: [0, y + 1500 + 700 * t * t, 0], col: '#ffc890', power: 1.3, reach: 1800 }]);
    b.fillStyle = '#120c18'; b.fillRect(-X * 1.05, -Y * 1.05, 2.1 * X, 2.1 * Y);
    // The way out: the crest's five cracks from below, with the sky in them.
    const items = shaftScene(b, P, B, SHAFT * floor((y - 2000) / SHAFT), { vein: 1 }); { const lid = range(28, k => P.proj(pol(SR * 1.15, k / 28 * tau, TOPY))); if (lid.every(Boolean)) { poly(b, lid, '#1a1420'); const q0 = P.proj([0, TOPY, 0]), rr = 1600 * P.f / q0[2], sky1 = fade(b, 0, q0[1] - rr, 0, q0[1] + rr, cols[1], cols[2], cols[3]); { for (let i = 0; i < 5; i++) { const L = [], R = []; for (let k = 0; k <= 6; k++) { const r = 1580 * k / 6, a = crackAt(i, r * 1.6), w = (230 - 150 * k / 6) / max(r, 200); L.push(P.proj(pol(r, a + w, TOPY))); R.unshift(P.proj(pol(r, a - w, TOPY))); } poly(b, [...L, ...R], sky1); } poly(b, range(10, k => P.proj(pol(k % 2 ? 330 : 420, k / 10 * tau + 0.1, TOPY))), sky1); lay(b, () => { for (let i = 0; i < 5; i++) { const q = P.proj(pol(1100, ARMS[i], TOPY)); glow(b, q[0], q[1], 900 * P.f / q[2], FIVE[i], 0.6); } const q = P.proj([0, TOPY, 0]); glow(b, q[0], q[1], 3800 * P.f / q[2], '#cfe0ff', 0.7); }); } } }
    paint(items); const mv = [], dY = y + 2600 + 700 * t * t; drillItems(mv, b, c, P, B, T, { at: [330 * cos(t * 0.9), dY, 330 * sin(t * 0.9)], spin: -T * 6, yaw: -t, legs: 0.5 + 0.2 * sin(T * 4), s: 0.95, flame: 0, eye: 0, face: 0, tilt: [0.12 * sin(t * 1.4), 0.1 * cos(t * 1.1)] });
    for (let i = 0; i < 5; i++) { const u = t - 0.5 - i * 0.28, yy = y - 1500 + 1500 * u + 60 * u * u, a = ARMS[i] + t * 1.15, r = 800, pl = { at: pol(r, a, yy), R: mul(turn(0, atan2(cos(a), sin(a)) + PI / 2, 0), turn(1.0, 0, 0)), s: GS[i] * 0.42 }; if (yy < y - 200) continue; mv.push({ d: depthKey(P, pl.at), draw: () => { wakeUp(i, 1); if (i === 0) dragon(b, c, P, B, T, { s: 0.42 }, v => pol(r + 60 * sin(v * 9 - T * 3), a + 0.3 - v * 1.5, yy + 700 - v * 1700), 0.4, 1); else if (i === 1) griffin(b, c, P, B, T, pl, { k: 1, flap: 0.4 + 0.5 * sin(T * 5), sweep: 0.2, gait: j => [j < 2 ? 0.5 : -0.6, j < 2 ? -0.8 : 0.4] }); else if (i === 2) pegasus(b, c, P, B, T, pl, { k: 1, flap: 0.5 + 0.5 * sin(T * 5 + 1), sweep: 0.2, gait: j => [0.8 * sin(T * 7 + j), j < 2 ? -0.8 : 0.5] }); else if (i === 3) mermaid(b, c, P, B, T, { ...pl, R: mul(turn(0, atan2(cos(a), sin(a)) + PI / 2, 0), turn(-0.2, 0, 0)) }, { k: 1, raise: 1 }); else phoenix(b, c, P, B, T, pl, { k: 1, flap: 0.5 + 0.5 * sin(T * 5 + 2), sweep: 0, legs: -0.9 }); } }); }
    for (const s of sides) { const h = tumble(T, s), u = t - 1.6; h.at = pol(lerp(1150, 560, rise(u, 0.3, 1.6)), s * 0.6 + t * 1.3 + (s > 0 ? 0 : PI), y - 600 + 1500 * u); if (h.at[1] > y - 500) mv.push({ d: depthKey(P, h.at), draw: () => paint(hubFaces(b, P, B, s, h.at, h.R, 15, h.spin)) }); }
    thrownFall(mv, b, P, B, T, y + 7000); paint(mv);
  }
  const LATER = [dial, shale, geodes, () => wellMesh(), wheelMesh, () => jewelMesh(), () => bedMesh(), () => hubParts(), () => hubL(), () => stubL(), () => shaftMesh(), () => fossils(), () => cavernMesh(), caveFloor, () => spires(), () => plinthMesh(), () => pillarMesh(), () => dragonHead(), () => dragonJaw(), () => griffinM(), () => pegM(), () => merM(), () => phoM(), () => wingMesh(), () => wingL(), () => wingHalf(), () => foam(), () => iceMesh()];

  // ================= Act 3: the robot turns its new shoulders and the ground closes; then the day comes up. =================
  // grip: the jaws bite. slip: the drill pushes them back and the robot's shoulders with them. crush: the robot heaves, and they close
  // in three blows (NIP). Then nothing moves but the light inside it, until burst.
  const C3 = { bot: 120.6, seat: 124.4, rods: 126.6, lift: 128.4, grip: 133.6, slip: 135.7, crush: 137.7, burst: 142.6, lay: 146.6, fly: 154, sky: 158.6 };
  const CUT3 = [C3.bot, C3.rods, C3.lift, C3.slip, C3.crush, C3.lay, C3.fly, C3.sky], NIP = [138.1, 139.3, 140.5];
  const BLOWS = [[C3.grip, 0.5, 9000], [NIP[0], 0.45, 9000], [NIP[1], 0.55, 9000], [NIP[2], 0.8, 9000], [C3.burst, 1.7, 3400]];
  // The kick each blow gives the camera: one jolt that dies away.
  const kick3 = T => { let x = 0, y = 0; for (const [t0, k] of BLOWS) { const t = T - t0; if (t < 0 || t > 1.4) continue; const e = 75 * k * Math.exp(-4.5 * t); x += e * 0.6 * sin(t * 23); y += e * sin(t * 19 + 0.6); } return [x, y]; };
  const cam3 = takes([
    [ACT3, [[ACT3, [-4700, 700, -3300], [0, 700, 0], 700, 520], [C3.bot, [-5000, 900, -3500], [300, 1900, 0], 700, 480]]],
    [C3.bot, [[C3.bot, inJig(430, 1400, -900), inJig(40, 1200, 0), 700, 560], [C3.rods, inJig(170, 1290, -800), inJig(0, 1180, 0), 700, 560]]],
    [C3.rods, [[C3.rods, inJig(640, 420, -1250), inJig(0, 720, -100), 560, 470], [C3.lift, inJig(420, 330, -1350), inJig(0, 700, -100), 560, 470]]],
    [C3.lift, [[C3.lift, [-3900, 1300, -5600], [300, 1300, 0], 700, 480], [132.2, [-3500, 850, -4300], [150, 1900, 0], 700, 480], [C3.grip - 0.3, [-3150, 800, -3700], [80, 2000, 0], 680, 500], [C3.slip, [-2950, 780, -3450], [60, 2050, 0], 680, 500]]],
    [C3.slip, [[C3.slip, inJig(150, 1330, 880), inJig(20, 1430, -1000), 620, 560], [C3.crush, inJig(90, 1300, 760), inJig(10, 1430, -1000), 620, 560]]],
    [C3.crush, [[C3.crush, [-3560, 1200, -2430], [40, 2250, 0], 700, 540], [NIP[2], [-3330, 1150, -2270], [40, 2150, 0], 700, 540], [C3.burst + 0.1, [-3020, 1200, -2060], [40, 2050, 0], 700, 540], [C3.burst + 1.1, [-5000, 1750, -3050], [100, 2700, 0], 640, 470], [C3.lay, [-5900, 2150, -3500], [150, 2300, 0], 640, 470]]],
    [C3.lay, [[C3.lay, [0, 7600, -5600], [0, 0, -200], 700, 520], [150.4, [0, 6700, -1500], [0, 0, 0], 700, 520], [C3.fly, [0, 5500, -1000], [0, 0, 0], 700, 520]]],
    [C3.fly, [[C3.fly, [0, 0, 0], [0, 0, 0], 640, 520], [C3.sky, [0, 0, 0], [0, 0, 0], 640, 520]]],
    [C3.sky, [[C3.sky, [200, 340, -3000], [700, 700, 0], 540, 450], [161.4, [250, 360, -3150], [1000, 1650, 0], 500, 430], [163.6, [480, 360, -3500], [1120, 1760, 0], 500, 430], [END, [740, 340, -3900], [1330, 1660, 0], 500, 430]]]
  ]);
  // The five jets: in along the runway, up over the crest, and out along its five arms.
  const VJ = 2350, OVER = 160.2, OFF = [[0, 0, 0], [-560, 40, -540], [560, 40, -740], [-1120, 80, -1080], [1120, 80, -1280]], SLOT = [0, 3, 2, 4, 1]; // which place in the V each one flies
  function jetPos(i, T) {
    const o = OFF[SLOT.indexOf(i)], q1 = 1000 * PI / 2, q2 = 850 * PI / 2; let s = (T - OVER) * VJ + o[2]; const u = [cos(ARMS[i]), 0, sin(ARMS[i])], k = 1 - rise(s, -3500, q1), ox = o[0] * (0.78 + 0.22 * k), oy = o[1] * k, oz = 0, R0 = 560;
    if (s < 0) return [ox, 900 + oy, -1000 + s + oz]; if (s < q1) { const a = s / 1000; return [ox, 1900 - 1000 * cos(a) + oy, -1000 + 1000 * sin(a) + oz]; } s -= q1; const w = rise(s, 0, 1500), X0 = at => [lerp(ox, u[0] * R0, at), 0, u[2] * R0 * at]; { const x0 = X0(w); if (s < 200) return [x0[0], 1900 + s, x0[2]]; s -= 200; if (s < q2) { const a = s / 850, r = 850 * (1 - cos(a)); return [x0[0] + u[0] * r, 2100 + 850 * sin(a), x0[2] + u[2] * r]; } } s -= q2; return [u[0] * (850 + R0 + s), 2950 + 0.12 * s, u[2] * (850 + R0 + s)];
  }
  function jetAt3(i, T) { const p = jetPos(i, T), z = jetPos(i, T + 0.04), d = norm(sub(z, p)), a = ARMS[i], q = rise((T - OVER) * VJ, 900, 1600), up = abs(d[1]) > 0.9 ? mid([0, 0, -1], [-cos(a), 0.1, -sin(a)], q) : norm(mid([0, 1, 0], add([0, 1, 0], [-cos(a), 0, -sin(a)], abs(d[1]) * 6 * q), 1)); return { at: p, R: lookR(d, norm(sub(up, mul3(d, dot(up, d))))), s: 1.5, burn: 0.7 }; }
  // The drill comes down between the jaws, is held, sinks a little at each blow.
  const nip = T => NIP.reduce((k, t) => k + rise(T, t, t + 0.22), 0);
  const drill3 = T => { const up = rise(T, ACT3, 118.6), dive = pow(clamp((T - 131.4) / (C3.grip - 131.4), 0, 1), 2); return { y: lerp(lerp(-7500, 1250, pow(up, 0.7)) + 90 * sin(T * 1.7) * rise(T, 118, 119) * (1 - dive), -640, dive) - 40 * nip(T), spin: -T * 5 }; };
  // The five slabs stand up on their outer edges (f), wide open, then swing in: the tips meet at 2600 (1 - cos f) from the middle.
  const JF = [[C3.lift + 0.4, 0], [130.6, 0.62], [132.6, 1.16], [C3.grip - 0.2, 1.16], [C3.grip + 0.06, 0.86], [C3.grip + 0.4, 0.9], [134.8, 0.9], [C3.slip + 0.4, 1.02], [136.9, 1.03], [NIP[0], 0.99], [NIP[0] + 0.14, 0.78], [NIP[0] + 0.5, 0.8], [NIP[1], 0.8], [NIP[1] + 0.14, 0.67], [NIP[1] + 0.5, 0.685], [NIP[2], 0.685], [NIP[2] + 0.16, 0.54], [NIP[2] + 0.6, 0.555], [C3.burst, 0.55], [C3.burst + 0.3, 1.2], [C3.burst + 1.1, 1.05], [C3.burst + 2.2, 1.0], [149.2, 0]];
  const jaw3 = T => { let k = 0; while (k < JF.length - 1 && T >= JF[k + 1][0]) k++; const [t0, v0] = JF[k], [t1, v1] = JF[min(k + 1, JF.length - 1)]; return t1 > t0 ? lerp(v0, v1, rise(T, t0, t1)) : v0; };
  const strain = T => rise(T, C3.grip + 0.2, C3.grip + 0.6) * (1 - rise(T, C3.crush - 0.4, C3.crush)); // both sides pushing
  const slab3 = T => ({ f: jaw3(T) + 0.008 * wob(T * 1.6, 3) * strain(T), g: 760 * (1 - rise(T, C3.lift, 131.4)), y: 0 });
  // How far the shoulders have turned; the slabs, the cranks and the rods all go by it. They are pushed back, stand, and heave.
  const shoulder3 = T => 1.3 * rise(T, C3.seat, C3.rods) + 5.2 * rise(T, C3.rods - 0.2, 133) + 0.8 * rise(T, C3.grip - 0.2, C3.grip + 0.1) - 1.3 * rise(T, C3.grip + 0.6, 136.4) + 0.04 * wob(T * 1.5, 1) * strain(T) + 0.9 * rise(T, 136.9, C3.crush + 0.3) + 1.1 * nip(T) - 8.4 * rise(T, C3.lay - 1.6, 149.2);
  const crankMesh = lazy(() => { const K = steelM(), st = mats.metal('#b4bac0', { metal: 0.55 }); return join(move(lathe([[0, 0], [118, 0], [126, 8], [126, 40], [104, 44], [98, 30], [36, 30], [36, 60], [0, 60]], less(22, 12), i => i === 2 || i === 6 ? K.re : st, { hard: true }), { turn: [-PI / 2, 0, 0] }), over(cyl(20, 76, 10, K.ye, [0, 84, 0], [-PI / 2, 0, 0]), 30), ...range(6, i => move(box(20, 70, 16, st, [0, 66, -34]), { turn: [0, 0, i * PI / 3] }))); });
  const rodMesh = lazy(() => { const K = steelM(), st = mats.metal('#c6ccd2', { metal: 0.6 }); return join(box(34, 1, 20, st, [0, 0.5, 0], null, { bevel: 0 }), move(plate([[-14, 0.04], [14, 0.04], [14, 0.96], [-14, 0.96]], 18, K.re, { bevel: 0 }), { at: [0, 0, -14] })); });
  const cranks = s => inJig(s * 250, 196, -330), CR = 84;
  function botItems(b, c, P, B, T, seatK) { // the robot on its jig, its two new shoulders and what they drive
    const O = { beams: B, look: LOOK() }, RB = turn(0, PI / 2, 0), S = shoulder3(T), at = [BOT.x, 62, BOT.z];
    // The rods stand on its front: seen from behind they come first.
    const bones = () => {
      paint(faces(b, P, bot5(), { at, turn: [0, PI / 2, 0], scale: BOT.s }, null, O));
      for (const s of sides) { const h = hub3(s, T); if (h) paint(hubFaces(b, P, B, s, h.at, h.R, BOT.s, h.spin)); }
    }, back = P.pos[0] > BOT.x; if (!back) bones();
    if (seatK >= 1) for (const s of sides) { const cr = cranks(s), a = S * s, pin = r => [cos(a) * r, sin(a) * r], h = inJig(s * SHX, SHY + 62, -34), p0 = pin(9.2 * BOT.s), p1 = pin(CR), A = add(h, app(RB, [p0[0], p0[1], -8])), Z = mid(A, add(cr, app(RB, [p1[0], p1[1], -70])), 0.02 + 0.98 * rise(T, C3.seat, C3.seat + 1)), d = sub(A, Z), l = hypot(...d); paint(faces(b, P, crankMesh(), { at: cr, R: mul(RB, turn(0, 0, a)), scale: 1 }, null, O)); const y = norm(d), x = norm(cross(y, app(RB, [0, 0, -1]))), z = cross(x, y), M = rodMesh(), V = M.V.map(v => add(add(add(Z, x, v[0]), y, v[1] * l), z, v[2])); paint(faces(b, P, { V, F: M.F.map(f => ({ ...f, n: undefined, N: undefined })).map((f, i) => { const g = M.F[i], w = n => norm(add(add(mul3(x, n[0]), y, n[1]), z, n[2])); return g.n ? { v: f.v, m: f.m, n: w(g.n) } : { v: f.v, m: f.m, N: g.N.map(w) }; }) }, { at: [0, 0, 0] }, null, O)); }
    else for (const s of sides) paint(faces(b, P, crankMesh(), { at: cranks(s), R: RB, scale: 1 }, null, O));
    if (back) bones();
  }
  function hub3(s, T) { // in from the pit on a long curve, then home on the robot's shoulder with a last turn of the screw
    const home = inJig(s * SHX, SHY + 62, 0), RB = turn(0, PI / 2, 0); if (T < 119) return null; const u = clamp((T - 119.4 - (s > 0 ? 0 : 0.35)) / (C3.seat - 119.4 - 0.35), 0, 1), v = rise(u, 0, 1), far1 = [700, 900, -s * 500], m = inJig(s * 700, 2300, -1500), z = inJig(s * SHX, SHY + 62, -330), p = v < 0.82 ? cut3(far1, m, z, v / 0.82) : mid(z, home, rise(v, 0.82, 1)); if (T < 119.4) return null;
    return { at: p, R: mul(RB, turn((1 - rise(v, 0.3, 0.8)) * 5, (1 - rise(v, 0.3, 0.8)) * 4 * s, 0)), spin: -s * 5 * (1 - v) + shoulder3(T) * s };
  }
  // The five coming up out of the ground: a rising ring over the crest, then each away into the sky over its own arm.
  function five3(items, b, c, P, B, T) {
    const t = T - 117.4; if (t < 0 || t > 12) return; for (let i = 0; i < 5; i++) { const u = clamp((t - i * 0.12) / 3.2, 0, 1), a = ARMS[i] + 1.2 * (1 - u) + 0.16 * t, r = lerp(500, 3300, rise(u, 0, 1)) + 160 * max(0, t - 3.4) ** 1.6, y = lerp(-1500, 3000, rise(u, 0, 0.9)) + 260 * max(0, t - 3.4) ** 1.7, at = pol(r, a, y), face1 = atan2(cos(a), sin(a)) + PI, R = mul(turn(0, face1, 0), turn(0.25, 0, 0)), k = 0.85 * rise(t, 0, 0.3); if (y < -2600) continue; const s = GS[i] * 0.8 * (1 - rise(t, 9.6, 12)), pl = { at, R, s };
      items.push({ d: depthKey(P, at), draw: () => { groundCut = y < 1900 ? 0 : null; wakeUp(i, 1, 0.38); if (i === 0) dragon(b, c, P, B, T, { s: 0.9 * (1 - rise(t, 9.6, 12)) }, v => { const rr = r + 500 - v * 2300; return add(pol(rr, a + 0.1 * sin(v * 9 - T * 3), y + 300 - v * 1300 + 200 * sin(v * 8 - T * 3)), [0, 0, 0]); }, 0.5, 1); else if (i === 1) griffin(b, c, P, B, T, pl, { k: 1, flap: 0.4 + 0.45 * sin(T * 4.6), sweep: 0.15, gait: j => [j < 2 ? 0.5 : -0.6, j < 2 ? -0.8 : 0.4] }); else if (i === 2) pegasus(b, c, P, B, T, pl, { k: 1, flap: 0.5 + 0.45 * sin(T * 4.6 + 1), sweep: 0.15, gait: j => [0.8 * sin(T * 7 + j), j < 2 ? -0.8 : 0.5] }); else if (i === 3) mermaid(b, c, P, B, T, { ...pl, s: s * 0.8 }, { k: 1, raise: 1 }); else phoenix(b, c, P, B, T, pl, { k: 1, flap: 0.5 + 0.45 * sin(T * 4.6 + 2), sweep: 0, legs: -0.9 }); groundCut = null; } }); items.push({ d: depthKey(P, at) + 300, draw: () => spot(b, P, at, 1500 * k, FIVE[i], 0.35) }); }
  }
  function act3(b, c, T, X, Y) {
    const S = sunAt(T), fly = T >= C3.fly && T < C3.sky; let P = fly ? (() => { const u = (T - C3.fly) / (C3.sky - C3.fly), l = jetPos(0, T); return aim(add(l, [lerp(1250, 420, rise(u, 0.2, 1)), lerp(330, 760, rise(u, 0.1, 0.9)), lerp(1300, -2700, rise(u, 0, 0.8))]), add(l, [0, lerp(0, -260, u), lerp(-400, 900, rise(u, 0.2, 1))]), 0, { f: wide() ? 680 : 600, near: 90 }); })() : cam3(T);
    if (T > C3.grip && T < C3.burst + 1.4) { const [x, y] = kick3(T), cs = cos(P.yaw), sn = sin(P.yaw); P = aim(add(P.pos, [x * cs, y, -x * sn]), add(add(P.pos, unview(P, [0, 0, 1000]), 1), P.pos, -1).map((v, k) => v + [x * cs, y, -x * sn][k] * 0.2), 0, { f: P.f, near: P.near ?? 45 }); }
    const sl = slab3(T), dr = drill3(T), burst = T - C3.burst, caught = rise(T, C3.grip, C3.grip + 0.2), glowK = 1 - 0.55 * rise(T, C3.lay + 3, C3.lay + 6), night = 1 - rise(S.el, 0, 7), open = sl.g > 1.5 || sl.f > 0.004, boom = burst > 0 ? rise(burst, 0, 0.18) * (1 - rise(burst, 0.5, 2.2)) : 0;
    const pts = [], pk = open ? 1 - rise(T, C3.lay, C3.lay + 3) : 0; if (T < C3.lift) { const k = rise(T, ACT3, ACT3 + 2) * (1 - rise(T, C3.lift - 0.2, C3.lift)); pts.push({ at: inJig(-300, 1700, -1100), col: '#fff0d8', power: 2.1 * k, reach: 900 }, { at: inJig(450, 900, -900), col: '#ffdcb0', power: 1.2 * k, reach: 800 }); } if (caught > 0 && burst < 0) pts.push({ at: [0, 1500, 0], col: '#ffb060', power: 0.7 * caught + 1.1 * swell(T), reach: 1800 }); if (boom > 0) pts.push({ at: [0, 3000, 0], col: '#ffa040', power: 1.3 * boom, reach: 5200 });
    const B = dayLight(P, S, pts), PB = pk > 0.01 ? dayLight(P, S, [...pts, { at: [0, -2600, 0], col: '#ffd9a0', power: 1.4 * pk, reach: 2400 }, ...FIVE.map((col, i) => ({ at: pol(1700, ARMS[i], -260), col, power: 0.9 * pk, reach: 620 }))]) : null, seated = T > C3.seat ? 1 : 0;
    const jaws = []; // where each leg stands: on the back of a jaw, pushing it open (the sixth is torn off at the bite)
    const DR3 = () => { const k = T > C3.grip ? 1 : 0, y = dr.y + 26 * wob(T * 1.7, 2) * strain(T), n = nip(T), turn1 = T < C3.grip ? dr.spin : -C3.grip * 5 - 1.6 * rise(T, C3.grip, C3.grip + 0.9) - 5 * (rise(T, C3.grip + 1.1, C3.crush) * 1.6), set = rise(T, 132.2, C3.grip), lean = 0.1 * rise(T, NIP[1], NIP[1] + 0.3) + 0.1 * rise(T, NIP[2], NIP[2] + 0.3), dying = rise(T, NIP[2], NIP[2] + 1.6);
      const f = sl.f, foot = [2600 * (1 - cos(f)) + 1180 * cos(f) + 210 * sin(f), 1420 * sin(f) + 210 * cos(f) - y], yaw = 0.6 + 0.42 * set;
      return { at: [0, y, 0], spin: turn1, yaw, eye: 1 - 0.75 * dying, wide: caught * (1 - dying), flame: (0.1 + 0.4 * rise(T, 118.6, 119.4) + 0.5 * rise(T, 129.8, 130.8)) * (1 - 0.35 * n) * (1 - rise(T, NIP[2], NIP[2] + 0.5)), legs: 0.12 * sin(T * 3) * (1 - set) + 0.12 * (1 - set),
        leg: T > 119 ? i => i === 5 ? { a: 5 / 6 * tau, foot: [1400, 700], gone: T > C3.grip + 0.05 } : legAt(i, yaw, set, foot, T) : undefined, legsOut: 1, off: { horn: [T > NIP[1], T > NIP[2] + 0.1], armour: ARMOFF.map(t => T > t) }, dent: k ? [clamp(2600 * sin(f) - y - 300, 1700, 2750), 1 - 0.17 * n - 0.06 * caught] : null,
        skin: swell(T) > 0.02 || n > 0 ? (p3, cd) => splits(b, P, p3, cd, T, clamp(2600 * sin(f) - y - 300, 1700, 2750), 1 - 0.17 * n - 0.06 * caught) : null, tilt: [(0.1 * sin(T * 1.6)) * (1 - set) + 0.035 * wob(T * 1.5, 1) * strain(T), 0.08 * sin(T * 1.3 + 1) * (1 - set) + lean] }; };
    const wave = burst > 0.2 ? clamp((burst - 0.2) / 3.6, 0, 1) : -1, items = fieldWorld(b, c, P, S, B, T, X, Y, { door: 1, night, windT: T, lit: T < 134, blows: BLOWS, armW: lerp(42, 6, rise(T, C3.lay, C3.lay + 3)), arms: () => 7100, armGlow: glowK, seamR: open ? null : () => PR, seamW: 30, seamA: rise(T, 149.2, 150.8), crest: { open: open ? 1 : 0, B: PB, vein: pk, at: () => sl, hold: burst < 0 && T > 131.4 ? q => jaws.push(...q) : null }, apart: 460 * rise(T, C3.lay + 0.4, C3.lay + 3), below: T < 119 || T > 133 ? () => { const it = []; if (burst < 0) drillItems(it, b, c, P, B, T, { ...DR3(), under: true, eye: 0, flame: 0 }); paint(it); } : null, bot: () => botItems(b, c, P, B, T, seated) });
    if (burst < 0) drillItems(items, b, c, P, B, T, { ...DR3(), over: T < 119 ? 0 : -900, round: jaws });
    if (caught > 0 && burst < 0) items.push({ d: depthKey(P, [0, 1700, 0]) - 1500, draw: () => { const k = strain(T) + NIP.reduce((q, t) => q + rise(T, t, t + 0.1) * (1 - rise(T, t + 0.5, t + 1)), 0); if (k > 0.02) for (let i = 0; i < 5; i++) sparks(b, P, pol(620, BIS[i], 2600 * sin(sl.f) - 150), T + i, some(26), { speed: 700, up: 640, size: 24, a: min(1, k), life: 0.9 }); } });
    for (const [t0, k] of BLOWS.slice(0, 4)) { const t = T - t0; if (t > 0 && t < 2.6) { dustRing(items, b, P, [0, 40, 0], pow(t / 2.6, 0.5), 3900, 620, 0.75 * (1 - t / 2.6), dusts(), 20, 0.08); dustRing(items, b, P, [0, 2600 * sin(sl.f), 0], pow(t / 2.6, 0.5), 1500, 330 + 200 * k, 0.7 * (1 - t / 2.6), smokes(), 10, 0.5); } }
    wreck(items, b, P, B, T); if (burst > 0 && burst < 5.2) blast(items, b, P, B, burst + 0.08);
    if (burst > 0.1 && burst < 3.8) for (let i = 0; i < 5; i++) { const u = (burst - 0.1) / 3.7, r = lerp(2600, 7000, u), p = pol(r, crackAt(i, r), 60); items.push({ d: depthKey(P, p), draw: () => spot(b, P, p, 800, FIVE[i], 0.9 * (1 - u) * rise(u, 0, 0.1)) }); }
    five3(items, b, c, P, B, T);
    if (T < 120.5) { const t = T - ACT3; dustRing(items, b, P, [0, 40, 0], clamp(t / 3, 0, 1) ** 0.6, 3300, 800, 0.8 * (1 - clamp(t / 3.4, 0, 1))); thrown(items, b, P, B, [0, 60, 0], t - 0.8, LITE ? 9 : 16, { speed: 900, up: 2100, size: 120 }); }
    if (T > C3.fly - 0.2) for (let i = 0; i < 5; i++) jetItems(items, b, c, P, B, T, i, jetAt3(i, T));
    if (T > C3.fly) for (let i = 0; i < 5; i++) items.push({ d: 1e5 - i, draw: () => { if (!fly && T > OVER + 0.3) ribbon(b, P, t => jetPos(i, t), T - 0.2, OVER + 0.05, LITE ? 30 : 46, 62, i === 1 ? '#5b46c8' : i === 3 ? '#ffffff' : FIVE[i], '#3f86d8'); } });
    paint(items);
    if (fly) for (let i = 0; i < 5; i++) trailOf(b, P, t => jetPos(i, t), T - 0.28, C3.fly - 3, 2.6, 26, 90, tint(FIVE[i], white, 0.12), 0.9);
    if (T > C3.seat && T < C3.rods) for (const s of sides) { const p = inJig(s * SHX, SHY + 62, -40), k = rise(T, C3.seat, C3.seat + 0.3) * (1 - rise(T, C3.seat + 0.3, C3.rods - 0.6)); sparks(b, P, p, T + s, some(40), { speed: 190, up: 160, size: 6, a: k, life: 0.8 }); spot(b, P, p, 210, '#7dffcf', 0.6 * k + 0.2 * rise(T, C3.seat, C3.seat + 0.3)); }
    motes(c, P, T, some(30), tint(S.col, white, 0.4), 0.22);
  }
  // ---- The drill comes apart. ----
  const ARMOFF = [NIP[0] + 0.02, 1e9, NIP[1] + 0.05, NIP[2], NIP[0] + 0.1, NIP[2] + 0.05], LEGOFF = [NIP[1], NIP[2], 1e9, NIP[0], NIP[2] + 0.08];
  const swell = T => rise(T, NIP[2] + 0.3, C3.burst); // the light that fills it before it goes
  const legAt = (i, yaw, set, foot, T) => { const w = pol(1, BIS[i]), R = turn(0, yaw, 0), a1 = atan2(R[2] * w[0] + R[8] * w[2], R[0] * w[0] + R[6] * w[2]), a0 = i / 6 * tau; let best = a1; for (const q of [a1 - tau, a1 + tau]) if (abs(q - a0) < abs(best - a0)) best = q; return { a: lerp(a0, best, set), foot: [lerp(1080, foot[0], set), lerp(740, foot[1], set)], gone: T > LEGOFF[i] }; };
  // The splits in its hull: jagged lines from the crushed waist up over the mask and the shoulders, dark at first, then full of light.
  const SPLIT = lazy(() => range(9, i => { const a = i / 9 * tau + 0.3; return range(6, k => [a + 0.34 * (noise(i * 7 + k) - 0.5) + (k > 2 ? 0.12 * (i % 2 ? 1 : -1) : 0), 1980 + k * 270]); }));
  function splits(b, P, p3, cd, T, y, q) {
    const n = nip(T), g = swell(T), cl = hypot(cd[0], cd[2]) || 1; if (n < 0.5) return;
    const at = ([a, h]) => { const r = (h < 2800 ? 965 : lerp(965, 600, (h - 2800) / 600)) * 1.03; return [cos(a) * r, h, sin(a) * r * 0.94]; };
    SPLIT().forEach((L, i) => { const a = L[2][0], f = (cos(a) * cd[0] + sin(a) * cd[2]) / cl; if (f < 0.3) return; const m = min(L.length - 1, (n - 0.4 - 0.12 * (i % 3)) / 2.4 * L.length + 3 * g), pts = L.filter((_, k) => k <= m + 0.99).map((v, k, all) => k > m ? [lerp(all[k - 1][0], v[0], frac(m)), lerp(all[k - 1][1], v[1], frac(m))] : v); if (pts.length < 2 || m <= 0) return;
      const M = dented({ V: pts.map(at), F: [] }, y, q).V, S2 = M.map(v => P.proj(p3(v))); if (!S2.every(Boolean)) return; const w = 60 * P.f / S2[0][2];
      line(b, S2, '#120a12', w * 1.15); if (g > 0.01) { line(b, S2, rgba('#ff8a2a', min(1, g * 1.6)), w * (0.5 + 0.7 * g)); line(b, S2, rgba('#fff2c0', g), w * (0.16 + 0.6 * g)); } });
    if (g > 0.02) { spot(b, P, p3([0, 2300, 0]), 1500 + 900 * g, '#ff9a3a', 0.42 * g); spot(b, P, p3([0, 3700, 0]), 900, '#ffd080', 0.5 * g); }
  }
  // Its pieces: thick curved plates of the hull, lengths of the bit, horns, legs, armour, engines and the mask.
  const about = M => { let a = [1e9, 1e9, 1e9], z = [-1e9, -1e9, -1e9]; for (const v of M.V) for (let i = 0; i < 3; i++) { a[i] = min(a[i], v[i]); z[i] = max(z[i], v[i]); } const m = mid(a, z, 0.5); return { M: { V: M.V.map(v => sub(v, m)), F: M.F }, m }; };
  const shell3 = (a0, a1, y0, y1, r0, r1) => { const V = [], F = [], n = 3, id = (l, j, k) => l * 8 + j * 4 + k, IN = mats.matte('#2a2230'); for (const l of [1, 0.84]) for (const j of [0, 1]) for (let k = 0; k <= n; k++) { const a = lerp(a0, a1, k / n), r = (j ? r1 : r0) * l * (1 + 0.05 * (noise(k * 3 + j + a0 * 7) - 0.5)); V.push([cos(a) * r, (j ? y1 : y0) + 90 * (noise(k + a0 * 5 + j * 9) - 0.5), sin(a) * r]); }
    const q = (v, m, d) => { const e = V[v[0]], N = norm(cross(sub(V[v[1]], e), sub(V[v[2]], e))); F.push({ v, m, d, n: N }); };
    for (let k = 0; k < n; k++) { q([id(0, 0, k), id(0, 0, k + 1), id(0, 1, k + 1), id(0, 1, k)], HULL, plates(2)); q([id(1, 0, k + 1), id(1, 0, k), id(1, 1, k), id(1, 1, k + 1)], IN); q([id(0, 1, k), id(0, 1, k + 1), id(1, 1, k + 1), id(1, 1, k)], HULL2); q([id(1, 0, k), id(1, 0, k + 1), id(0, 0, k + 1), id(0, 0, k)], HULL2); } q([id(0, 0, 0), id(0, 1, 0), id(1, 1, 0), id(1, 0, 0)], IN); q([id(1, 0, n), id(1, 1, n), id(0, 1, n), id(0, 0, n)], IN);
    const c = V.reduce((s, v) => add(s, v, 1 / V.length), [0, 0, 0]); for (const f of F) { const e = f.v.reduce((s, k) => add(s, V[k], 0.25), [0, 0, 0]), o = sub(e, c), mid1 = norm([c[0], 0, c[2]]), want = f.m === IN && f.v.every(k => k > 7) ? mul3(mid1, -1) : f.m === HULL ? mid1 : o; if (dot(f.n, want) < 0) f.n = mul3(f.n, -1); const A = cross(sub(V[f.v[1]], V[f.v[0]]), sub(V[f.v[2]], V[f.v[0]])); if (dot(A, f.n) > 0) f.v = [...f.v].reverse(); }
    return { V, F }; };
  const cork = (y0, y1) => { const I = [1, 0, 0, 0, 1, 0, 0, 0, 1], M = shorn(shorn(bitMesh(), [0, 0, 0], I, 1, y0), [0, 0, 0], I, 1, y1, 1, -1), r = y => { let q = 0; for (const f of M.F) for (const k of f.v) if (abs(M.V[k][1] - y) < 1) q = max(q, hypot(M.V[k][0], M.V[k][2])); return q * 0.86; }; return join({ V: M.V, F: M.F }, lathe([[0, y0 + 2], [r(y0), y0 + 2], [r(y1), y1 - 2], [0, y1 - 2]], 10, INK, { hard: true })); };
  // [mesh, when it comes off, where it comes to rest, how long it flies, how it lies there, sunk by]
  const SCRAP = lazy(() => {
    const front = M => ({ V: M.V, F: M.F.filter(f => (f.n || f.N[0])[2] < 0.3) }), leg1 = () => about(join(legMesh(), move(shinMesh(), { at: [470, -700, 0], turn: [0, 0, 0.25] }))), mask = () => about(join(over(move(plate([[-560, 420], [-300, 560], [0, 470], [300, 560], [560, 420], [470, 60], [230, -260], [0, -330], [-230, -260], [-470, 60]], 160, HULL2, { bevel: 26, d: null }), { at: [0, 2700, -960] }), 0), ...sides.map(s => front(move(plate([[s * 90, 60], [s * 400, 260], [s * 440, 130], [s * 180, -10]], 30, INK, { bevel: 4 }), { at: [0, 2700, -985] }))), ...sides.map(s => front(move(plate([[s * 60, 330], [s * 430, 430], [s * 480, 330], [s * 110, 190]], 90, SPIKE, { bevel: 14 }), { at: [0, 2700, -1010] }))), ...range(5, i => front(box(46, 210 - abs(i - 2) * 46, 40, SPIKE, [(i - 2) * 92, 2530, -990], null, { bevel: 8 })))));
    const eng = (x, z) => about(move(lathe([[0, 3420], [150, 3420], [190, 3560], [150, 3700], [205, 3860], [150, 3850], [110, 3740], [0, 3740]], less(10, 7), i => i === 2 ? SPIKE : INK, { hard: true }), { at: [x, 0, z] }));
    const L = [], put = (q, t0, to, tf, end, sunk = 0, keep = sunk > 0) => L.push({ ...q, t0, to, tf, end, sunk, keep }), X = C3.burst;
    // Torn off by the blows.
    put({ ...leg1(), m: [1500, 1300, -700] }, C3.grip + 0.05, [-4000, -850], 1.5, [1.45, 0.4, 0.1]); put(about(armourMesh[0]()), ARMOFF[0], [-1500, -3900], 1.3, [1.5, 0.7, 0]); put(about(armourMesh[4]()), ARMOFF[4], [-4300, 900], 1.4, [1.5, 2, 0]);
    put({ ...leg1(), m: [-900, 1900, -900] }, LEGOFF[3], [-600, -4600], 1.6, [1.45, 2.2, 0.1]); put(about(hornMesh[0]()), NIP[1], [-3300, -2750], 1.5, [2.75, 0.5, 0.3], 260); put(about(armourMesh[2]()), ARMOFF[2], [1500, -4100], 1.4, [1.5, 0.2, 0]); put({ ...leg1(), m: [900, 1900, -600] }, LEGOFF[0], [2300, -3500], 1.6, [1.45, 1.1, 0]);
    put(about(hornMesh[1]()), NIP[2] + 0.1, [300, -3700], 1.5, [1.2, 1.4, 1.2]); put(about(armourMesh[3]()), ARMOFF[3], [-3500, 1900], 1.4, [1.5, 0.9, 0]); put(about(armourMesh[5]()), ARMOFF[5], [2600, 3500], 1.4, [1.5, 0.1, 0]); put({ ...leg1(), m: [-900, 1900, 900] }, LEGOFF[1], [-3100, 3000], 1.6, [1.45, 0.2, 0]); put({ ...leg1(), m: [900, 1900, 900] }, LEGOFF[4], [1200, 4300], 1.6, [1.45, 3, 0]);
    // Thrown by the blast.
    const W = [[-4900, -1500], [-1900, -5200], [-5600, 1300], [900, -5500], [-2700, 4600], [2200, 5200], [-6400, -3100], [2500, -5100], [-4400, 3300], [-900, 5900]]; range(LITE ? 8 : 10, i => { const a = i % 5 * tau / 5 + (i > 4 ? 0.6 : 0), up = i > 4; put(about(up ? shell3(a, a + 1.1, 2850, 3420, 1100, 720) : shell3(a, a + 1.15, 2050, 2800, 900, 1130)), X, W[i], 2 + 0.5 * noise(i), [i % 2 ? 1.5 : -1.5, i, 0]); });
    put(mask(), X, [-3900, -3500], 2.1, [-1.15, 0.75, 0.12], 60); put(about(cork(900, 1719)), X, [-2500, -5700], 2.3, [1.5, 0.6, 0.3]); put(about(cork(300, 900)), X, [-700, -6300], 2.2, [1.5, 2, 0]); for (const [i, [x, z]] of [[-270, -250], [270, -250], [270, 250], [-270, 250]].entries()) put(eng(x, z), X, [[-3000, -4600], [1500, -4700], [-1700, 5000], [-5200, 200]][i], 2.4 + 0.2 * i, [1.5, i, 0.4]);
    return L.map((q, i) => ({ ...q, i, S: some(1) && q.M }));
  });
  const T3YAW = 1.02;
  // Up in an arc, down, two lower hops, and it lies where it fell.
  function wreckAt(q, T) {
    const t = T - q.t0; if (t < 0) return null; const D = drill3(min(q.t0, C3.burst)), from = add([0, D.y, 0], app(turn(0, T3YAW, 0), q.m)), G = 1500, hop = [q.tf, q.tf * 0.36, q.tf * 0.16], all = hop[0] + (q.sunk ? 0 : hop[1] + hop[2]), u = min(t, all), way = u < hop[0] ? 0.8 * (q.t0 === C3.burst ? pow(u / hop[0], 0.72) : u / hop[0]) : u < hop[0] + hop[1] ? 0.8 + 0.15 * (u - hop[0]) / hop[1] : 0.95 + 0.05 * (u - hop[0] - hop[1]) / hop[2], w = q.sunk ? min(1, way / 0.8) : way;
    let y; if (u < hop[0]) y = from[1] * (1 - u / hop[0]) + G * u * (hop[0] - u); else if (q.sunk) y = 0; else if (u < hop[0] + hop[1]) { const v = u - hop[0]; y = G * v * (hop[1] - v); } else { const v = u - hop[0] - hop[1]; y = G * max(0, v * (hop[2] - v)); }
    const left = all - u, e = q.end, s = q.i % 2 ? 1 : -1, go = left / all, R = turn(e[0] + (s * tau - e[0]) * go, e[1] + (T3YAW - (e[1] % tau)) * go, e[2] + (s * tau - e[2]) * go); let low = 1e9; for (const v of q.M.V) low = min(low, R[3] * v[0] + R[4] * v[1] + R[5] * v[2]);
    const land = rise(u, 0.1, hop[0]); return { at: [lerp(from[0], q.to[0], w), y - low * land - q.sunk * rise(u, hop[0] * 0.98, hop[0]), lerp(from[2], q.to[1], w)], R, u, all, hit: t - hop[0] };
  }
  function wreck(items, b, P, B, T) {
    if (T < C3.grip) return; for (const q of SCRAP()) { if (T >= C3.lay && !q.keep) continue; const p = wreckAt(q, T); if (!p) continue; const v = P.view(p.at); if (v[2] < -900) continue; const r = v[2] > 200 ? P.f / v[2] : 9; if (v[2] > 1500 && (abs(v[0]) * r > vX + 900 * r || abs(v[1]) * r > vY + 1300 * r)) continue;
      if (p.u >= p.all) items.push({ d: 1e5, draw: () => flat(b, P, range(10, i => { const a = i / 10 * tau; return [p.at[0] + cos(a) * 430, 6, p.at[2] + sin(a) * 330]; }), rgba('#120d20', 0.22)) });
      items.push({ d: depthKey(P, p.at), draw: () => paint(faces(b, P, q.sunk && p.hit > -0.1 ? shorn(q.M, p.at, p.R, 1, 0) : q.M, { at: p.at, R: p.R }, null, { beams: B })) });
      if (p.hit > 0 && p.hit < 1.2) dustRing(items, b, P, [q.to[0], 20, q.to[1]], pow(p.hit / 1.2, 0.6), 620, 260, 0.7 * (1 - p.hit / 1.2), dusts(), 7, 0.25);
      if (q.t0 === C3.burst && p.hit < 0.6) for (let k = 1; k < (LITE ? 5 : 8); k++) { const z = wreckAt(q, min(T, T - p.hit) - k * 0.075); if (!z || q.i % 2 && LITE) break; const s = P.proj(z.at); if (s) items.push({ d: depthKey(P, z.at) + 60, draw: () => billow(b, smokes()[k % 2], s[0], s[1], min(260, (190 + 34 * k) * P.f / s[2]), 0.6 * (1 - k / 8) * (1 - rise(p.hit, 0, 0.6)), q.i + k) }); } }
  }
  // The blast itself: rolling lumps of fire that climb out of the jaws, darken from the top and thin away as smoke, and a wall of dust that crosses the whole field.
  const HEATS = ['#fff0b4', '#ffdc78', '#ffc04a', '#ffa032', '#fa7c22', '#e85a1c', '#c44220', '#963426', '#6c3230', '#523638', '#4a3e44', '#4c444c', '#524a52'], heats = [];
  const heatMat = h => { const k = round(clamp(h, 0, 12) * 8); return heats[k] ||= (() => { const u = k / 8, i = min(11, floor(u)), e = clamp(1 - 0.07 * u - 0.45 * max(0, u - 7), 0, 1); return mats.glow(tint(HEATS[i], HEATS[i + 1], u - i), { emit: e }); })(); }; // from white hot to cold smoke, without a step the eye can see
  const fireM = lazy(() => range(3, i => { const M = ball0(1, heatMat(0), LITE ? 8 : 10, LITE ? 6 : 7), V = M.V.map(v => { const k = 0.86 + 0.34 * noise(round(v[0] * 5) * 3 + round(v[1] * 5) * 17 + round(v[2] * 5) * 7 + i * 91); return mul3(v, k); }), F = M.F.map(f => { const a = V[f.v[0]], n = f.v.length > 3 ? cross(sub(V[f.v[2]], a), sub(V[f.v[3]], V[f.v[1]])) : cross(sub(V[f.v[1]], a), sub(V[f.v[2]], a)), o = f.v.reduce((s, k) => add(s, V[k]), [0, 0, 0]), l = hypot(...n) || 1; const up = mul3(n, (dot(n, o) < 0 ? -1 : 1) / l); return { v: f.v, n: up, k: 2.2 * noise(f.v[0] * 3 + i) + 2 * up[1] }; }); return { V, F }; }));
  function blast(items, b, P, B, t) {
    const n = LITE ? 18 : 28; for (let i = 0; i < n; i++) {
      const low = i < n * 0.4, s = t - (low ? 0.008 * i : 0.02 + 0.03 * i); if (s <= 0) continue; const a = i * 2.4, top = i / n, out = low ? 1350 : 600 + 1500 * top * noise(i + 2), H = low ? 700 : 900 + 4300 * top, go = 1 - Math.exp(-4 * s), up = 1 - Math.exp(-1.9 * s), size = (low ? 860 : 820 + 430 * top) * (0.8 + 0.5 * noise(i + 6)) * (1 - Math.exp(-11 * s)) * (1 + 0.2 * s) * (1 + 0.25 * rise(s, 1.9, 3.7)), p = [cos(a) * out * go + 260 * s * s * 0.3, 1500 + H * up + 60 * s, sin(a) * out * go], heat = pow(s / (2.7 + 0.7 * noise(i + 3)), 0.9) * 12, al = 1 - rise(s, 1.5, 2.3), sm = rise(s, 1.1, 1.8) * (1 - rise(s, 2.7, 4));
      if (sm > 0.02) { const q = P.proj(p); if (q) items.push({ d: depthKey(P, p) - 200, draw: () => billow(b, smokes()[i % 2], q[0], q[1], min(420, size * 1.35 * P.f / q[2]), 0.85 * sm, i + s * 0.2) }); } if (al < 0.02) continue; // the fire thins into soft smoke
      const M = fireM()[i % 3], L = faces(b, P, { V: M.V, F: M.F.map(f => ({ v: f.v, n: f.n, m: heatMat(heat + f.k) })) }, { at: p, turn: [s * (0.5 + noise(i)), a, s * 0.6], scale: size }, null, { beams: B, alpha: al }); for (const q of L) q.d += low ? 900 : 300; items.push(...L); } // face by face among the rest, so that one lump grows out of another
    const k = rise(t, 0, 0.15) * (1 - rise(t, 0.5, 1.8)); if (k > 0.01) items.push({ d: depthKey(P, [0, 2600, 0]) + 2600, draw: () => spot(b, P, [0, 2800, 0], 4600, '#ff9a3a', 0.5 * k) });
    items.push({ d: depthKey(P, [0, 2400, 0]) - 1700, draw: () => sparks(b, P, [0, 2000, 0], t * 0.9, some(80), { speed: 2300, up: 2600, size: 30, life: 2.4, a: rise(t, 0, 0.1) * (1 - rise(t, 1.2, 2.2)) }) });
    const u = clamp(t / 4.2, 0, 1), W = LITE ? 26 : 46; if (u < 1) for (let i = 0; i < W; i++) for (const row of LITE ? [0] : [0, 1]) { const a = (i + 0.5 * row + 0.4 * noise(i + row * 50)) / W * tau, r = 2400 + (5600 - 700 * row) * pow(u, 0.76) * (0.94 + 0.12 * noise(i + 5)), size = (520 + 900 * u) * (0.75 + 0.5 * noise(i + 8)), p = pol(r, a, size * 0.42), q = P.proj(p); if (!q || q[2] < 700) continue; const R = min(420, size * P.f / q[2]); if (abs(q[0]) - R > vX || abs(q[1]) - R > vY) continue; items.push({ d: depthKey(P, p), draw: () => billow(b, dusts()[i % 3], q[0], q[1], R, 0.92 * rise(t, 0.02, 0.2) * (1 - rise(u, 0.45, 1)), i + u) }); }
  }
  LATER.push(() => crankMesh(), () => rodMesh(), () => SCRAP(), () => fireM(), () => smokes(), ...hornMesh, ...armourMesh);

  // ================= The three acts on the page. =================
  // Shots melt into each other: the last picture before a change is kept and fades off over the next one, so nothing blinks.
  const CUTS = [C1.roll, C1.off, C1.air, C1.sky, C1.land - 0.6, C1.post + 1.6, C1.top, ACT2, ...CUT2, ACT3, ...CUT3], last1 = { T: -9, pic: null };
  function melt(b, c, T) {
    for (const t0 of CUTS) {
      if (T < t0 && T > t0 - 0.24) { const p = last1.pic ||= document.createElement('canvas'), cv = b.canvas; if (p.width !== cv.width || p.height !== cv.height) { p.width = cv.width; p.height = cv.height; } const g = p.getContext('2d'); if (!g) return; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, p.width, p.height); g.drawImage(b.canvas, 0, 0); g.drawImage(c.canvas, 0, 0); last1.T = T; return; }
      const w = t0 === 25.4 ? 1.1 : t0 === ACT3 ? 0.9 : t0 === C3.slip || t0 === C3.crush ? 0.14 : 0.32; if (T >= t0 && T < t0 + w && last1.pic && t0 - last1.T < 0.4 && T > last1.T) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1 - rise(T, t0, t0 + w); c.drawImage(last1.pic, 0, 0); c.restore(); }
    }
  }
  const LOWER = T => { for (const [a, z, k] of [[0, C1.roll, 0.17], [C1.roll, C1.off, 0.24], [C1.off, C1.air, 0.24], [C1.air, C1.sky, 0.1], [C1.land - 0.6, C1.post + 1.6, 0.26], [C1.post + 1.6, C1.top, 0.14], [C2.cave, C2.seen[0], 0.12], [ACT3, C3.bot, 0.24], [C3.rods, C3.lift, 0.16], [C3.lift, C3.lay, 0.16], [C3.fly, C3.sky, 0.1], [C3.sky, END + 1, 0.24]]) if (T >= a && T < z) return k; return 0; };
  function frameAt(b, c, T, X, Y, o = {}) {
    // On a tall screen the low shots slide down a little, so the sky fills the top and no empty ground the bottom.
    const dy = Y > X * 1.2 ? Y * LOWER(T) : 0, H = Y + dy; vX = X; vY = H; seen1 = { x0: -X - 2, y0: -Y - dy - 2, x1: X + 2, y1: Y - dy + 2, px: b.getTransform().a, fine: LITE ? 80 : 18, grain: LITE ? 2 : 1 };
    for (const g of [b, c]) { g.save(); g.translate(0, dy); }
    if (T < ACT2) act1(b, c, T, X, H, o); else if (T < ACT3) act2(b, c, T, X, H); else act3(b, c, T, X, H);
    for (const g of [b, c]) g.restore();
    melt(b, c, T);
  }
  // A frame that throws is skipped, not the act; the canvases keep their scale.
  function play(sc1, ms, t0, rate, frame, end) {
    let told = false; return sc1.shoot(ms, (b, c, t) => { b.save(); c.save(); try { frame(b, c, t0 + t * rate); } catch (e) { for (const x of [b, c]) { for (let i = 0; i < 64; i++) x.restore(); x.save(); } if (!told) { told = true; root.console?.warn?.('Changeman: skipped a frame', e); } return; } b.restore(); c.restore(); const T = t0 + t * rate; root.SentaiKeyTurnKit.canvas.cover(T > 1.1 && T < END - 1.6); }, end);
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
  function veil(b, c, T, X, Y) { const a = rise(T, 0, 1) * (1 - rise(T, END - 1.4, END - 0.1)); if (a < 1) for (const g of [b, c]) thin(g, a, X, Y); }
  // Models and pictures are made before the shot that needs them, one each frame, so no cut and no frame waits.
  const FIRST = [() => keyArt(), () => keyMesh(), () => crestArt(), postMesh, () => CLOUDS(), evening, firs, cabinet, landMesh, pavedMesh, () => marksMesh(), () => yardMesh(), () => tuftMesh(), hangarMesh, () => leafDoor(), towerMesh, () => jetMesh(), () => gearMesh(), () => jigMesh(), () => towerSide(), () => bot5(), ...slabMesh, () => truckMesh(), () => jeepMesh(), () => mastMesh(), () => crateMesh(), () => domeMesh(), () => hutMesh(), () => tankMesh(), () => PINES1()];
  const READY = [...FIRST, morning, nightfall, () => dusts(), () => bitMesh(), bodyMesh, () => legMesh(), () => shinMesh(), () => pitMesh(), () => lump(), ...LATER];
  let done1 = 0; const prepare = () => { if (done1 < READY.length) { const f = READY[done1++]; try { f(); } catch { /* it is made again where it is used */ } } };
  /*TEST*/
  // Act 1: the key leaves the page and goes into the alarm post.
  async function charge({ rotor }) {
    while (done1 < FIRST.length) prepare();
    const sc1 = theatre(), { X, Y, k } = sc1, r = rotor.getBoundingClientRect(), from = { x: (r.left + r.width / 2) / k - X, y: (r.top + r.height / 2) / k - Y, w: r.width / k }; let last;
    await play(sc1, ACT2 * 1000, 0, 1, (b, c, T) => { last = [b, c]; if (T > 1.2) prepare(); frameAt(b, c, T, X, Y, { from }); veil(b, c, T, X, Y); }).finished;
    if (last) keep(...last);
  }
  // Act 2: under the field. The part on the page waits; the part in the picture is that part.
  function trail({ pieces, duration }) {
    const sc1 = theatre(), { X, Y } = sc1; for (const p of pieces) p.style.visibility = 'hidden'; let first = true, last;
    const job = play(sc1, duration, ACT2, (ACT3 - ACT2) * 1000 / duration, (b, c, T) => { last = [b, c]; if (first) { first = false; release(); } prepare(); frameAt(b, c, T, X, Y); }, () => { for (const p of pieces) p.style.visibility = ''; });
    return () => { if (last) try { keep(...last); } catch { /* the stage has already gone */ } job.stop(); };
  }
  // Act 3: the field again, from first light to day.
  async function arrive() {
    const sc1 = theatre(), { X, Y } = sc1; let first = true;
    await play(sc1, (END - ACT3) * 1000, ACT3, 1, (b, c, T) => { if (first) { first = false; release(); } prepare(); frameAt(b, c, T, X, Y); veil(b, c, T, X, Y); }).finished;
  }
  const flight = { duration: (ACT3 - ACT2) * 1000, wake: false, trail, land: arrive };
  themes.changeman = {
    models: LITE ? 'light' : 'full', // which set this device got, for the readouts
    bench: { covers: true, moments: [12, 45, 57, 95, 130, 156], ready: () => { while (done1 < READY.length) prepare(); } },
    get charge() { return reduced() ? undefined : charge; },
    get flight() { return reduced() ? undefined : flight; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
