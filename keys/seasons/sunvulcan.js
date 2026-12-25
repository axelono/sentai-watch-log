// Sun Vulcan (1981) · The Sun Forge. Rebuilt by Claude on the modelled kit (2026-12-25); replaces ChatGPT's Operation Daybreak.
// Vulcan is the god of the forge, and this team runs on the sun. One volcanic island, one day. Its crater is cut into terraces
// and twelve rows of mirrors stand on them round a forge tower, so from above the island is the sun on the season's key. The
// sky heats the steel, the land shapes it and the sea cools it: the key's three marks, red, yellow and blue. Black Magma's
// machine climbs out of the sea for the new part and the whole crater turns its light on it. At dusk the patrol ship brings
// the hip frame (part 2) to the robot's spine in the dock, the tower welds it on with the last of the sun, and the ship goes
// out on night patrol.
// One clock T runs through the three acts. World units: x east, y up, z north; the sea is y = 0. The crater opens to the east,
// so the sun rises in the gap and the steel runs down through it to the shore.
(function (root) {
  'use strict';
  const { themes, pageLayer, svgEl, lerp, clamp, mix: tint } = root.SentaiKeyTurnKit;
  const { tau, rise, noise, line, disc, fade, glow, theatre, frac, rgba, light, deep, space, model } = root.SentaiKeyTurnKit.canvas;
  const { aim, depthKey, farPoint, face: flat, seg } = space;
  const { mats, lamps, lathe: lathe0, ball: ball0, tube: tube0, plate: plate0, block: block0, surface, join, move, over, details, texture, fbm, raster, faces: facesOf, paint, puff, billow, robotRig, robotLook, robot, turn, beams, vec, drawing, sheet } = model;
  const { sin, cos, PI, min, max, floor, hypot, abs, atan2, pow, asin, round, sqrt } = Math;
  const { add, sub, dot, cross, norm, mix: mid, app, mul } = vec;
  const white = '#ffffff', black = '#000000', sides = [-1, 1], deg = PI / 180;
  // The key's three marks: red for the sky, yellow for the land, blue for the sea.
  const RED = '#ff4a3c', YEL = '#ffcf3a', BLU = '#3fc0ff', gold = '#ffc861';
  const ACT2 = 52, ACT3 = 116, END = 174;
  // ---- The part of the stage that will be seen, so nothing out of sight costs anything (kit: faces(…, { lean })). ----
  let seen1 = { x0: -800, y0: -500, x1: 800, y1: 500, px: 1 };
  // On a phone the models come in a light set: the same shapes and movements with fewer faces (kit: canvas.lightSet).
  const LITE = root.SentaiKeyTurnKit.canvas.lightSet(), less = (n, least, k = 0.6) => LITE ? min(n, max(least, round(n * k))) : n, bare = o => LITE ? { ...o, bevel: 0 } : o, some = (n, k = 0.5) => LITE ? round(n * k) : n;
  // The light set also draws surface detail only on what is near: past that it would be finer than a phone's pixels.
  const DET = LITE ? 0.5 : 1, faces = (c, P, M, pl, L, o) => facesOf(c, P, M, pl, L, { ...o, lean: seen1, detail: o.detail ?? (!LITE || (M.near || 1) * (pl.scale || 1) * P.f > 0.42 * hypot(P.pos[0] - pl.at[0], P.pos[1] - pl.at[1], P.pos[2] - pl.at[2])) });
  const tube = (pts, r, n, m, o) => tube0(pts, r, less(n, 4), m, o), ball = (r, m, n = 14, rows = 8) => ball0(r, m, less(n, 6), less(rows, 4)), lathe = (p, n, m, o) => lathe0(p, less(n, 8), m, o), plate = (p, h, m, o) => plate0(p, h, m, bare(o)), block = (w, h, d, m, o) => block0(w, h, d, m, bare({ y: -h / 2, ...o })); // a kit block stands on y = 0; here it sits about its middle
  const box = (w, h, d, m, at, turn1, o) => move(block(w, h, d, m, o), { at, turn: turn1 });
  const without = name => !!root.SentaiKeyOff?.has(name);
  const lazy = f => { let v; return () => v ||= f(); };
  const hold = (t, a, b, c, d) => rise(t, a, b) * (1 - rise(t, c, d));
  const step = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const lay = (c, f, mode = 'lighter') => { c.save(); c.globalCompositeOperation = mode; f(); c.restore(); };
  const spot = (c, P, p, r, col, a) => { if (a <= 0.004) return; const q = P.proj(p); if (q && q[2] > 20) glow(c, q[0], q[1], min(1300, r * P.f / q[2]), col, min(1, a)); };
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
  const takes = list => {
    const A = list.map(([t0, keys]) => [t0, route(keys.map(k => [k[0], [...k[1], ...k[2], k[3] || 720, k[4] || (k[3] || 720) * 0.92]]))]);
    return t => { let i = 0; while (i < A.length - 1 && t >= A[i + 1][0]) i++; const v = A[i][1](t); return aim(v.slice(0, 3), v.slice(3, 6), 0, { f: wide() ? v[6] : v[7], near: 8 }); };
  };
  // A point in front of the camera (view space) back in the world.
  function unview(P, v) {
    const cy = cos(P.yaw), sy = sin(P.yaw), cp = cos(P.pitch), sp = sin(P.pitch), dy = v[1] * cp + v[2] * sp, z1 = -v[1] * sp + v[2] * cp;
    return [P.pos[0] + v[0] * cy + z1 * sy, P.pos[1] + dy, P.pos[2] - v[0] * sy + z1 * cy];
  }

  // ---- The sun's day. Elevation and bearing in degrees (bearing from north toward east, so 90 is due east). ----
  function sunAt(T) {
    let el, az;
    if (T < 25) { el = lerp(-7, -1.7, T / 25); az = 90; }
    else if (T < 36) { el = lerp(-1.7, 2.9, (T - 25) / 11); az = 90; }
    else if (T < ACT2) { el = lerp(2.9, 10, (T - 36) / 16); az = 90; }
    else if (T < ACT3) { el = lerp(10, 52, rise(T, ACT2, ACT3 - 4)); az = lerp(90, 140, rise(T, ACT2, ACT3)); }
    else if (T < 150) { el = lerp(46, 11, rise(T, ACT3, 150)); az = lerp(140, 186, rise(T, ACT3, 150)); }
    else { el = lerp(11, -1.1, rise(T, 150, 172)); az = lerp(186, 208, rise(T, 152, 172)); }
    const e = el * deg, a = az * deg, dir = [cos(e) * sin(a), sin(e), cos(e) * cos(a)];
    // How warm: low sun is red-gold, high sun is white; evening is redder than morning.
    const low = 1 - rise(el, 2, 26), eve = T > 140 ? 1 : 0;
    const col = tint(tint('#fff6e6', '#ffb05c', low), '#ff7a48', low * eve * 0.55);
    return { el, az: a, e, dir, col, power: rise(el, -2, 6) * (0.85 + 0.35 * rise(el, 6, 40)), day: rise(el, -4, 20), eve, low };
  }
  // Sky colours from the top down to the horizon, mixed by the sun's height.
  function skyCols(S) {
    const night = ['#060b22', '#17234f', '#41386c', '#9a5a5c'], dawn = ['#1f3470', '#5a62a4', '#d88a86', '#ffc27e'], day = ['#1d62c0', '#3f8edb', '#8fcaf0', '#e2f3ff'], dusk = ['#26265e', '#6f4a88', '#e67468', '#ffb05c'];
    const a = S.eve ? dusk : dawn, k1 = rise(S.el, -6, 1), k2 = rise(S.el, 3, 20);
    return night.map((c, i) => tint(tint(c, a[i], k1), day[i], k2));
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

  // ---- Water: one tile of waves laid on the sea in strips, each strip in true perspective, so the swell holds still in the
  // world while the camera moves. A second, sparser tile is the sun's glitter. ----
  const wrapY = (f, u, v) => lerp(f(u, v), f(u, v - 1), v);
  const TS = LITE ? 160 : 256, waveTile = lazy(() => raster(TS, TS, (u, v, o) => {
    const n = wrapY((a, b) => fbm(a * 5, b * 9 + 20, 4, 5, 3), u, v), m = wrapY((a, b) => fbm(a * 11, b * 17 + 40, 3, 11, 8), u, v), k = pow(1 - abs(2 * n - 1), 5), d = pow(m, 1.4);
    const up = max(0, k * 0.9 * d * 1.9 - 0.32), dn = max(0, 0.52 - n) * 1.6;
    if (up > dn) { o[0] = 0.86; o[1] = 0.95; o[2] = 1; o[3] = min(0.7, up); } else { o[0] = 0; o[1] = 0.05; o[2] = 0.14; o[3] = min(0.55, dn); }
  }));
  const glitterTile = lazy(() => raster(TS, TS, (u, v, o) => {
    const n = wrapY((a, b) => fbm(a * 9, b * 9 + 20, 3, 9, 13), u, v), m = wrapY((a, b) => fbm(a * 13, b * 13 + 60, 2, 13, 31), u, v), k = pow(1 - abs(2 * n - 1), 5) * step(0.5, 0.72, m);
    o[0] = 1; o[1] = 0.93; o[2] = 0.8; o[3] = clamp(k * 1.7 - 0.25, 0, 1);
  }));
  const pats = new WeakMap();
  const patOf = (c, name, tile) => { let m = pats.get(c); if (!m) pats.set(c, m = {}); return m[name] ||= c.createPattern(tile, 'repeat'); };
  // Lays a tile over the sea between screen heights: S world units to a tile, moved by (mx, mz), in a rect or round x0.
  function seaStrips(c, P, X, y0, y1, pat, S, mx, mz, alpha, road) {
    const { f, pos } = P, cp = cos(P.pitch), sp = sin(P.pitch), cy = cos(P.yaw), sy = sin(P.yaw), h = P.horizon, grow = LITE ? 0.06 : 0.045;
    const reach = y => { const v1 = -y / f, dy = v1 * cp + sp; if (dy > -1e-4) return null; const t = -pos[1] / dy; return [t, t * (-v1 * sp + cp)]; };
    for (let y = max(y0, h + 2.5); y < y1;) {
      const dh = clamp((y - h) * grow, LITE ? 3.6 : 2.6, LITE ? 11 : 7), a = reach(y), z = reach(y + dh), m = reach(y + dh / 2); y += dh; if (!a || !z || !m) continue;
      const k = m[0] / f, dF = (z[1] - a[1]) / dh, px = TS / S; let far = 1; while (S * far / k < 170) far *= 2; while (S * far / k > (road ? 340 : 620)) far /= 2; // tiles grow with distance, so far water does not shimmer
      // Where one size of tile gives way to the next the waves thin out, so there is no line across the water.
      const big = road ? 340 : 620, r0 = S * far / k, seam = 0.25 + 0.75 * clamp(far < 1 ? min((r0 - big / 2) / 60, (big - r0) / 110) : far > 1 ? min((r0 - 170) / 30, (340 - r0) / 45) : min((r0 - 170) / 30, (big - r0) / 110), 0, 1);
      const q = px / far, ym = y - dh / 2;
      // Screen to tile: across the screen runs along the camera's right, down the screen comes nearer.
      const a11 = k * cy * q, a12 = dF * sy * q, a21 = -k * sy * q, a22 = dF * cy * q, e1 = (pos[0] + mx + (m[1] - ym * dF) * sy) * q, e2 = (pos[2] + mz + (m[1] - ym * dF) * cy) * q, D = a11 * a22 - a12 * a21; if (abs(D) < 1e-9) continue;
      pat.setTransform(new DOMMatrix([a22 / D, -a21 / D, -a12 / D, a11 / D, (a12 * e2 - a22 * e1) / D, (a21 * e1 - a11 * e2) / D]));
      c.fillStyle = pat; const air = clamp((ym - h) / 90, 0.12, 1) * seam;
      if (road) for (const w of road.w) { c.globalAlpha = alpha * (0.4 * seam + 0.6 * air) * (1 - 0.7 * clamp((ym - h) / 1300, 0, 1)); const r = (road.r0 + (ym - h) * road.k) * w; c.fillRect(road.x - r, y - dh, 2 * r, dh + 0.6); }
      else { c.globalAlpha = alpha * air; c.fillRect(-X, y - dh, 2 * X, dh + 0.6); }
    }
    c.globalAlpha = 1;
  }
  const seaCols = (S, cols) => [tint(tint('#0a1836', '#2f7fae', S.day), cols[3], 0.42 - 0.2 * S.day * (1 - S.low)), tint('#071430', '#1a6a9c', S.day), tint('#030a1c', '#0b4474', S.day)];
  function skyAndSea(b, c, P, X, Y, S, T) {
    const cols = skyCols(S), h = P.horizon, W = X * 1.06, top = -Y * 1.06, hi = min(top, h - 1500);
    if (h > top) { b.fillStyle = fade(b, 0, hi, 0, h, cols[0], cols[1], cols[2]); b.fillRect(-W, top, 2 * W, min(h, Y * 1.06) - top + 2); }
    const night = 1 - rise(S.el, -5, 0.5);
    if (night > 0.02) for (let i = 0; i < 150; i++) { const q = farPoint(P, noise(i) * tau, 0.07 + 1.2 * noise(i + 9)); if (q && abs(q[0]) < W && q[1] < h - 20) disc(b, q[0], q[1], 0.8 + 1.7 * noise(i + 4), rgba(white, night * (0.35 + 0.6 * noise(i + 5)) * (0.8 + 0.2 * sin(T * 0.9 + i)))); }
    if (h > top) {
      // The air near the horizon.
      const air = b.createLinearGradient(0, h - 230 * P.f / 720, 0, h); air.addColorStop(0, rgba(cols[3], 0)); air.addColorStop(0.6, rgba(cols[3], 0.5)); air.addColorStop(1, rgba(cols[3], 0.96)); b.fillStyle = air; b.fillRect(-W, h - 230 * P.f / 720, 2 * W, 231 * P.f / 720);
    }
    const s = farPoint(P, S.az, S.e), glowA = clamp((S.el + 7) / 9, 0, 1);
    if (s) lay(b, () => { b.save(); b.beginPath(); b.rect(-W, top - 10, 2 * W, max(0, h - top + 12)); b.clip(); glow(b, s[0], s[1], 1000, tint(S.col, '#ff8a4a', 0.35 * S.low), 0.34 * glowA); glow(b, s[0], s[1], 340, tint(S.col, white, 0.3), 0.5 * glowA); b.restore(); });
    if (s && s[1] - 60 < h) { b.save(); b.beginPath(); b.rect(-W, top - 10, 2 * W, h - top + 10); b.clip(); const r = 54 * P.f / 720; glow(b, s[0], s[1], r * 2.4, tint(S.col, white, 0.5), 0.8); disc(b, s[0], s[1], r, tint(S.col, white, 0.72 + 0.28 * S.day * (1 - S.eve * S.low))); b.restore(); }
    // Clouds, painted for the light of the hour and melted from one to the next.
    if (h > top) {
      const n = 13, k2 = rise(S.el, 3, 20), pic = CLOUDS(), dim = 0.35 + 0.65 * rise(S.el, -7, 0);
      b.save(); b.beginPath(); b.rect(-W, top - 5, 2 * W, h - top + 5); b.clip();
      for (let i = 0; i < n; i++) {
        const near = i % 3 === 0, el = near ? 11 + 9 * noise(i + 3) : 3.2 + 4 * noise(i + 3), q = farPoint(P, (i * 360 / n + 14 * noise(i) + T * 0.12) * deg, el * deg); if (!q) continue;
        const w = (near ? 520 : 330) * (0.75 + 0.6 * noise(i + 8)) * P.f / 720, hh = w * 0.42; if (abs(q[0]) > W + w) continue;
        for (const [set, a] of [[S.eve ? 2 : 0, 1 - k2], [1, k2]]) if (a > 0.02) { b.globalAlpha = a * dim * (near ? 0.95 : 0.8); b.drawImage(pic[set][i % 3], q[0] - w / 2, q[1] - hh * 0.8, w, hh); }
      }
      b.restore(); b.globalAlpha = 1;
    }
    if (h > Y * 1.05) return;
    const sea = seaCols(S, cols), y0 = max(top, h);
    const g = b.createLinearGradient(0, h, 0, h + 1100); g.addColorStop(0, tint(sea[0], cols[3], 0.55)); g.addColorStop(0.05, sea[0]); g.addColorStop(0.35, sea[1]); g.addColorStop(1, sea[2]); b.fillStyle = g; b.fillRect(-W, y0, 2 * W, Y * 1.06 - y0);
    if (without('water')) return;
    const w1 = patOf(b, 'wave', waveTile()); seaStrips(b, P, W, y0, Y * 1.06, w1, 760, T * 26, T * 14, 0.3 + 0.42 * S.day);
    if (!LITE) seaStrips(b, P, W, y0, Y * 1.06, w1, 1330, -T * 17, T * 22, 0.2 + 0.3 * S.day);
    const shine1 = rise(S.el, -1.6, 2.5); if (s && shine1 > 0.01) lay(b, () => { b.fillStyle = tint(S.col, white, 0.1); const reach = { x: s[0], r0: 46, k: 0.42 + 0.5 * (1 - S.low), w: LITE ? [1, 0.5] : [1, 0.7, 0.4] }; seaStrips(b, P, W, y0, Y * 1.06, patOf(b, 'glit', glitterTile()), 420, T * 34, -T * 12, 0.8 * shine1 * (0.55 + 0.45 * S.low), reach); });
  }

  // ================= The island: a crater cut into five terraces, open to the east. =================
  const FL = 300, SEC = LITE ? 36 : 48, EAST = PI / 2, ring5 = [635, 935, 1235, 1535, 1835], TREAD = 82;
  const away = a => { const d = abs(((a - EAST) % tau + tau * 1.5) % tau - PI); return d; }; // how far a bearing is from due east
  const shoreR = a => (2700 + 130 * sin(a * 3 + 1) + 70 * sin(a * 8 + 2)) * (1 - 0.045 * (1 - step(0.1, 0.5, away(a))));
  const wallOf = a => step(15 * deg, 33 * deg, away(a));
  const rampY = r => r < 560 ? FL : lerp(FL, 128, clamp((r - 560) / 1600, 0, 1));
  const crestY = a => 760 + 95 * sin(a * 5 + 2) + 80 * sin(a * 11) + 60 * sin(a * 23);
  // Ground height at distance r and bearing a (from north toward east). Between rings it is what the mesh shows, near enough.
  function ground(r, a) {
    const w = wallOf(a); let y = FL; for (const q of ring5) y += TREAD * step(q - 15, q + 15, r);
    if (r > 1960) { const c = crestY(a), sh = shoreR(a); y = r < 2080 ? lerp(FL + 5 * TREAD, c, (r - 1960) / 120) : lerp(c, 0, pow(clamp((r - 2080) / (sh - 2080), 0, 1), 0.8)); }
    return lerp(rampY(r), y, w);
  }
  // The height of the mesh itself there, so nothing set down on it floats or sinks.
  function meshY(r, a) {
    const V = landMesh().V, n = RINGS().length, u = ((a / tau) % 1 + 1) % 1 * SEC, i = floor(u) % SEC, on = k => { let j = 0; const R = q => { const v = V[q * SEC + k]; return hypot(v[0], v[2]); }; while (j < n - 1 && R(j + 1) < r) j++; const r0 = R(j), r1 = R(j + 1); return lerp(V[j * SEC + k][1], V[(j + 1) * SEC + k][1], clamp((r - r0) / (r1 - r0), 0, 1)); };
    return lerp(on(i), on((i + 1) % SEC), u - floor(u));
  }
  const land = (r, a, lift = 0) => [sin(a) * r, meshY(r, a) + lift, cos(a) * r];
  const TONE = lazy(() => { const m = (c, o) => mats.matte(c, { wrap: 0.34, ...o }); return { yard: [m('#94877a'), m('#8d8074'), m('#9b8e80')], tread: [m('#977858'), m('#907253'), m('#9d7e5d'), m('#8f7a52'), m('#867b4c'), m('#7a7b47')], wall: [m('#8a7d84'), m('#82757e'), m('#92858a')], rock: [m('#857072'), m('#78686c'), m('#937d74'), m('#6f6168')], wet: [m('#4d4650'), m('#574c54')] }; });
  // Drawn on the near ground only: courses of stone on the terrace walls, seams and cracks in the rock, grit on the flats.
  const courses = seed => (c, at, o) => { if (o.px * DET < 60) return; const w = clamp(o.px * 0.007, 0.8, 3); for (let j = 1; j < 4; j++) { line(c, [at(0, j / 4), at(1, j / 4)], rgba(black, 0.42), w); line(c, [at(0, j / 4 - 0.02), at(1, j / 4 - 0.02)], rgba(white, 0.12), w * 0.8); } for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const u = (i + (j % 2) * 0.5 + 0.3 * noise(seed + i + j * 5)) / 4; if (u > 0.02 && u < 0.98) line(c, [at(u, j / 4), at(u, (j + 1) / 4)], rgba(black, 0.36), w); } line(c, [at(0, 0.985), at(1, 0.985)], rgba('#ffe6c4', 0.4), w * 2); };
  const seams = seed => (c, at, o) => { if (o.px * DET < 60) return; const w = clamp(o.px * 0.006, 0.8, 2.6); for (let j = 0; j < 4; j++) { const v = (j + 0.3 + 0.6 * noise(seed + j)) / 4, pts = []; for (let i = 0; i <= 5; i++) pts.push(at(i / 5, clamp(v + 0.09 * (noise(seed + i * 3 + j * 7) - 0.5), 0.01, 0.99))); line(c, pts, rgba(black, 0.3), w * (1 + noise(seed + j + 3))); line(c, pts.map(p => [p[0], p[1] + w * 1.6]), rgba('#ffdcb8', 0.13), w); } const x = 0.2 + 0.6 * noise(seed + 9); line(c, [at(x, 0.98), at(x + 0.05, 0.6), at(x - 0.03, 0.3), at(x + 0.02, 0.04)], rgba(black, 0.34), w * 1.3); };
  const grit = seed => (c, at, o) => { if (o.px * DET < 60) return; for (let i = 0; i < 9; i++) { const u = noise(seed + i), v = noise(seed + i + 40), p = at(u, v), e = at(min(1, u + 0.02 + 0.05 * noise(seed + i + 80)), v), n = at(u, min(1, v + 0.03)), rx = abs(e[0] - p[0]) + 0.6, ry = max(0.6, abs(n[1] - p[1]) * 0.7); c.fillStyle = rgba(i % 3 ? black : '#ffe2c0', i % 3 ? 0.2 : 0.2); c.beginPath(); c.ellipse(p[0], p[1], rx, min(ry, rx), 0, 0, tau); c.fill(); } };
  const slabs = seed => (c, at, o) => { if (o.px * DET < 50) return; const w = clamp(o.px * 0.006, 0.7, 2.6); for (const v of [0.33, 0.66, 0.995]) line(c, [at(0, v), at(1, v)], rgba(black, 0.3), w); for (let j = 0; j < 3; j++) for (const u of [0.02, 0.5]) { const x = (u + (j % 2) * 0.25) % 1; line(c, [at(x, j / 3), at(x, (j + 1) / 3)], rgba(black, 0.3), w); } if (noise(seed) > 0.6) line(c, [at(0.3, 0.4), at(0.42, 0.52), at(0.4, 0.62)], rgba(black, 0.35), w); };
  const RINGS = lazy(() => [150, 350, 560, ...ring5.flatMap(q => [q - 14, q + 14]), 1975, 2085, 2230, 2420]);
  const landMesh = lazy(() => {
    const V = [], F = [], R = RINGS(), K = TONE(), n = R.length;
    for (let j = 0; j <= n; j++) for (let i = 0; i < SEC; i++) {
      const a = i / SEC * tau, w = wallOf(a), sh = shoreR(a), r0 = j < n ? R[j] : sh, k = j > 12 && j < n ? w : 0, r = j === n ? sh : r0 + k * 46 * (noise(i * 3 + j * 11) - 0.5);
      let y = j === n ? 0 : ground(r, a) + k * 60 * (noise(i * 7 + j * 5) - 0.5); if (j === n - 1 && w < 1) y = lerp(128, y, w);
      V.push([sin(a) * r, y, cos(a) * r]);
    }
    const nrm = q => { const u = sub(V[q[2]], V[q[0]]), v = sub(V[q[3]], V[q[1]]), m = norm(cross(u, v)); return m[1] < -1e-6 ? m.map(x => -x) : m; };
    for (let j = 0; j < n; j++) for (let i = 0; i < SEC; i++) {
      const i2 = (i + 1) % SEC, a = (i + 0.5) / SEC * tau, w = wallOf(a), q = [j * SEC + i, j * SEC + i2, (j + 1) * SEC + i2, (j + 1) * SEC + i], N = nrm(q), s = i * 31 + j * 17, k = noise(s), pick = l => l[floor(k * l.length)], lush = clamp(fbm(i * 8 / SEC + 0.3, j * 0.21, 2, 8, 4) * 2.4 - 0.7 + 0.12 * k, 0, 0.99), field = l => l[floor(lush * l.length)];
      const wall = j > 2 && j < 13 && j % 2 === 1; let m, d;
      if (j < 2) { m = pick(K.yard); d = slabs(s); } else if (j === 2) { m = pick(K.yard); d = grit(s); }
      else if (wall && w > 0.35) { m = pick(K.wall); d = courses(s); } else if (j < 13) { m = w < 0.35 ? pick(K.yard) : field(K.tread); d = grit(s); }
      else if (j === n - 1) { m = w < 0.35 ? pick(K.wall) : pick(k > 0.5 ? K.rock : K.wet); d = w < 0.35 ? courses(s) : seams(s); } else { m = N[1] > 0.86 && lush > 0.5 ? K.tread[4 + (k > 0.5)] : pick(K.rock); d = seams(s); }
      F.push({ v: q, n: N, m, d, bias: -130 });
    }
    // The middle of the yard, under the tower.
    F.push({ v: Array.from({ length: SEC }, (_, i) => SEC - 1 - i), n: [0, 1, 0], m: K.yard[0], bias: -400 });
    return { V, F };
  });
  // The same ground in pieces, so a piece that is out of the picture is dropped whole.
  const landBits = lazy(() => { const { V, F } = landMesh(), bins = new Map(); F.forEach((f, k) => { const j = floor(k / SEC), i = k % SEC, key = k === F.length - 1 ? 'yard' : (j < 3 ? 0 : j < 9 ? 1 : 2) + '/' + floor(i / SEC * 12); if (!bins.has(key)) bins.set(key, []); bins.get(key).push(f); });
    return [...bins.values()].map(L => { const at = new Map(), W = [], G = L.map(f => ({ ...f, v: f.v.map(i => { if (!at.has(i)) { at.set(i, W.length); W.push(V[i]); } return at.get(i); }) })), c = W.reduce((s, v) => add(s, v, 1 / W.length), [0, 0, 0]); return { M: { V: W, F: G }, c, r: max(...W.map(v => hypot(...sub(v, c)))) }; }); });
  // Rocks lie about on the ramp, the slopes and in the surf; small pines and tufts of grass hold on where they can.
  const rockMesh = lazy(() => [0, 1, 2].map(k => { const M = surface((u, v) => { const a = u * tau, b = (v - 0.5) * PI, r = 1 + 0.5 * (noise(floor(u * 6.99) % 7 + k * 9 + floor(v * 4.99) * 7) - 0.5); return [cos(a) * cos(b) * r, max(-0.35, sin(b) * r * 0.8), sin(a) * cos(b) * r]; }, 7, 5, (u, v) => TONE().rock[floor(noise(u * 40 + v * 90 + k) * 4)], { seam: true }); return { V: M.V, F: M.F.map(f => { const n = norm(f.N.reduce((s, q) => add(s, q), [0, 0, 0])); return { v: f.v, n, m: f.m, d: seams(k * 7 + f.v[0]) }; }) }; }));
  const ROCKS = lazy(() => {
    const out = []; for (let i = 0; i < some(70, 0.55); i++) { const a = noise(i + 3) * tau, w = wallOf(a), r = w < 0.5 ? 760 + 1300 * noise(i + 5) : noise(i + 7) > 0.45 ? 2130 + 380 * noise(i + 5) : ring5[floor(noise(i + 5) * 5)] + 60, s = (w < 0.5 ? 14 : 22) + 34 * noise(i + 8) ** 2; if (w < 0.5 && abs(cos(a) * r) < 150) continue; out.push({ at: land(r, a, s * 0.2), s, k: i % 3, y: noise(i + 9) * tau }); }
    // Stacks in the sea round the shore, each with its collar of surf.
    for (const [ad, r, s, h] of [[62, 3050, 70, 2.1], [57, 3230, 44, 1.6], [151, 3120, 88, 2.4], [157, 3300, 50, 1.5], [146, 2960, 60, 1.6], [28, 3060, 80, 1.9], [-20, 3050, 90, 2.2], [-70, 3060, 74, 1.6], [200, 3100, 84, 2.2]]) out.push({ at: [sin(ad * deg) * r, 0, cos(ad * deg) * r], s, k: floor(s) % 3, y: ad, tall: h, sea: true });
    return out;
  });
  const PINES = lazy(() => { const out = []; for (let i = 0; i < some(26, 0.6); i++) { const a = noise(i * 3 + 2) * tau; if (wallOf(a) < 0.9) continue; const r = i % 3 ? 2150 + 260 * noise(i + 60) : ring5[4] + 110; out.push({ at: land(r, a, -6), h: 90 + 60 * noise(i + 61), s: i, lean: 0.3 * (noise(i + 62) - 0.5) }); } return out; });
  const leaf = lazy(() => ['#9db35a', '#6f8a44'].map((hi, i) => puff(i * 9 + 5, { hi, mid: '#4c6a34', lo: '#1f3222', from: [0.5, -1], size: 128 })));
  const TUFTS = lazy(() => { const out = []; for (let i = 0; i < some(420, 0.4); i++) { const a = noise(i + 11) * tau, w = wallOf(a), k = noise(i + 12), r = w < 0.5 ? 700 + 1500 * k : k > 0.4 ? ring5[floor(noise(i + 13) * 5)] + 40 + 190 * noise(i + 14) : 2100 + 300 * noise(i + 14); if (w < 0.5 && abs(cos(a) * r) < 170) continue; out.push([...land(r, a, 0), 12 + 16 * noise(i + 15), i]); } return out; });
  function landItems(items, b, P, S, B, T) {
    for (const q of landBits()) { const v = P.view(q.c), d = hypot(...v); if (v[2] < -q.r) continue; for (const f of faces(b, P, q.M, { at: [0, 0, 0] }, null, { beams: B, detail: !LITE || (d - q.r) * 1.1 < P.f })) items.push(f); }
    for (const k of ROCKS()) { const q = P.proj(k.at); if (!q || k.s * P.f / q[2] < (LITE ? 7 : 3.5)) continue; const R = turn(0, k.y, 0), M = k.tall ? k.tallMesh ||= move(rockMesh()[k.k], { scale: [1, k.tall, 1] }) : rockMesh()[k.k]; items.push({ d: depthKey(P, k.at) - 30, draw: () => paint(faces(b, P, M, { at: k.at, R, scale: k.s }, null, { beams: B })) }); }
    const gk = 0.3 + 0.7 * S.day, trunk = tint('#241a18', '#7a5238', gk);
    for (const p of PINES()) { const z = P.proj(p.at); if (!z || p.h * P.f / z[2] < 7) continue; const top = add(p.at, [p.lean * p.h, p.h, 0]), t = P.proj(top); if (!t) continue; const u = P.f / z[2]; items.push({ d: depthKey(P, p.at) - 40, draw: () => { line(b, [[z[0], z[1]], [(z[0] + t[0]) / 2 + 3 * u, (z[1] + t[1]) / 2], [t[0], t[1]]], trunk, max(1, 9 * u)); b.save(); b.globalAlpha = 1; for (let i = 0; i < 4; i++) { const x = t[0] + (noise(p.s + i) - 0.5) * p.h * 0.9 * u + 1.5 * sin(T * 0.7 + p.s + i), y = t[1] + (noise(p.s + i + 5) - 0.6) * p.h * 0.28 * u, r = p.h * (0.3 + 0.12 * noise(p.s + i + 7)) * u; b.save(); b.translate(x, y); b.scale(1, 0.55); billow(b, leaf()[S.day > 0.4 ? 0 : 1], 0, 0, r, 1); b.restore(); } b.restore(); } }); }
    // Grass: each tuft a few blades, in two shades.
    const g1 = tint('#1a2418', '#8a9a48', gk), g2 = tint('#141c16', '#5f7638', gk);
    for (const t of TUFTS()) { const q = P.proj(t); if (!q || q[2] < 40) continue; const h = t[3] * P.f / q[2]; if (h < (LITE ? 11 : 5) || abs(q[0]) > vX + h || abs(q[1]) > vY + h) continue; items.push({ d: depthKey(P, t) - 20, draw: () => { b.strokeStyle = t[4] % 2 ? g1 : g2; b.lineWidth = max(0.8, h * 0.09); b.beginPath(); for (let i = 0; i < 6; i++) { const x = (i - 2.5) * h * 0.13, l = (i - 2.5) * h * 0.2 + h * 0.07 * sin(T * 1.2 + t[4]); b.moveTo(q[0] + x, q[1] + 1); b.quadraticCurveTo(q[0] + x + l * 0.3, q[1] - h * 0.6, q[0] + x + l, q[1] - h * (0.7 + 0.4 * noise(t[4] + i))); } b.stroke(); } }); }
  }
  // Where the sea meets the rock: the island's shade on the water, then surf that breathes in and out.
  function shore(b, P, S, T) {
    const n = LITE ? 60 : 120, ringAt = f => { const runs = []; let run = []; for (let i = 0; i <= n; i++) { const a = i / n * tau, q = P.proj([sin(a) * f(a), 0, cos(a) * f(a)]); if (q) run.push(q); else { if (run.length > 1) runs.push(run); run = []; } } if (run.length > 1) runs.push(run); return runs; };
    const shade = rgba(tint('#04101c', '#0a3a4a', S.day), 0.16), pale = tint('#6a7a94', '#c9f0ea', S.day);
    for (let i = 0; i < SEC; i++) { const a = i / SEC * tau, e = (i + 1) / SEC * tau; for (const w of [120, 260]) flat(b, P, [[sin(a) * (shoreR(a) - 20), 0, cos(a) * (shoreR(a) - 20)], [sin(e) * (shoreR(e) - 20), 0, cos(e) * (shoreR(e) - 20)], [sin(e) * (shoreR(e) + w), 0, cos(e) * (shoreR(e) + w)], [sin(a) * (shoreR(a) + w), 0, cos(a) * (shoreR(a) + w)]], shade); }
    for (let k = 0; k < 3; k++) { const u = frac(T * 0.07 + k / 3), a1 = sin(u * PI); for (const run of ringAt(a => shoreR(a) + 8 + 120 * (1 - u) + 16 * sin(a * 31 + k * 2 + T * 0.5) + 10 * sin(a * 57 - T * 0.4))) { const near = min(...run.map(q => q[2])); line(b, run, rgba(pale, 0.55 * a1), clamp(16 * P.f / near, 1, 9)); } }
    for (const run of ringAt(a => shoreR(a) + 6 + 5 * sin(a * 41 + T * 0.6))) { const near = min(...run.map(q => q[2])); line(b, run, rgba(tint(pale, white, 0.6), 0.75), clamp(20 * P.f / near, 1.4, 10)); }
    for (const k of ROCKS()) if (k.sea) { const q = P.proj(k.at); if (!q || abs(q[0]) > vX * 1.5) continue; for (const j of [0, 1]) space.ringOn(b, P, k.at[0], k.at[2], k.s * (1.15 + 0.3 * j + 0.08 * sin(T * 0.8 + k.y + j)), rgba(tint(pale, white, 0.4), 0.7 - 0.35 * j), clamp(12 * P.f / q[2], 1, 7), 1, 28); }
  }

  // ================= The forge: a brick tower in the crater, and twelve rows of mirrors fanned round it. =================
  const PED = [-450, FL, 0], WHEEL = [0, FL + 1330, 0], POT = [0, FL + 985, 0], MOULD = [2330, 128, 0], FOCUS = WHEEL;
  const ROWS = 12, JR = LITE ? [785, 1085, 1385, 1685] : [785, 1085, 1385, 1685, 1912], rowAz = i => (15 + 30 * i) * deg;
  // Brickwork, and a band of rivets, drawn on the near faces.
  const bricks = (seed, rows = 5) => (c, at, o) => { if (o.px * DET < 26) return; const w = clamp(o.px * 0.012, 0.7, 7); for (let j = 0; j < rows; j++) for (let i = 0; i < 2; i++) if (noise(seed + i + j * 3) > 0.55) { const u = (i + (j % 2) * 0.5) / 2, k = noise(seed + i * 5 + j); shape(c, [at(u, j / rows), at(min(1, u + 0.5), j / rows), at(min(1, u + 0.5), (j + 1) / rows), at(u, (j + 1) / rows)]); c.fillStyle = k > 0.5 ? 'rgba(255,214,170,.13)' : 'rgba(40,10,20,.16)'; c.fill(); } for (let j = 1; j <= rows; j++) line(c, [at(0, j / rows), at(1, j / rows)], 'rgba(30,14,14,.42)', w); for (let j = 0; j < rows; j++) for (const i of [0, 1]) { const u = (i + (j % 2) * 0.5) / 2 + 0.01; line(c, [at(u, j / rows), at(u, (j + 1) / rows)], 'rgba(30,14,14,.4)', w); } };
  const riv = (n, r = 0.05) => details.rivets(Array.from({ length: n }, (_, i) => [(i + 0.5) / n, 0.5]), r);
  const skin = (M, d) => { M.F.forEach((f, i) => { if (f.v.length === 4) f.d = typeof d === 'function' && d.length === 1 ? d(i) : d; }); return M; };
  const FIRE = mats.metal('#2a1a14', { metal: 0.1, spec: 0.2 }), LAMP = mats.glow('#ffd690', { emit: 0.9 });
  const steelM = lazy(() => mats.metal('#9aa1a8', { metal: 0.5 })), brassM = lazy(() => mats.metal('#e2aa44', { metal: 0.55 })), ironM = lazy(() => mats.metal('#4a4850', { metal: 0.4, spec: 0.9 }));
  const towerMesh = lazy(() => {
    const brick = mats.matte('#c98a66', { wrap: 0.25 }), stone = mats.matte('#a99c90', { wrap: 0.25 }), steel = steelM(), brass = brassM(), iron = ironM(), N = 16, parts = [];
    const rAt = y => lerp(188, 122, pow(y / 860, 0.8));
    parts.push(skin(lathe([[262, 0], [262, 46], [236, 46], [236, 92], [205, 92]], N, stone, { hard: true }), i => courses(i)));
    const ys = LITE ? [92, 330, 600, 860] : [92, 220, 350, 480, 610, 740, 860]; parts.push(skin(lathe(ys.map(y => [rAt(y), y]), N, brick), i => bricks(i * 7, LITE ? 8 : 5)));
    for (const y of [300, 560, 800]) parts.push(over(skin(move(lathe([[rAt(y) + 1, 0], [rAt(y) + 9, 3], [rAt(y + 26) + 9, 25], [rAt(y + 28), 28]], N, iron, { hard: true }), { at: [0, y, 0] }), riv(3)), 24));
    // Three braces, one in each mark's colour.
    [[RED, 40], [YEL, 160], [BLU, 280]].forEach(([col, a]) => { const s = sin((a - 90) * deg), k = cos((a - 90) * deg), M = tube([[s * 400, 0, k * 400], [s * 300, 260, k * 300], [s * 210, 560, k * 210], [s * 150, 850, k * 150]], t => 26 - 9 * t, 7, steel), cuff = tube([[s * 356, 114, k * 356], [s * 320, 208, k * 320]], 30, 8, mats.paint(col)), foot = box(120, 40, 120, stone, [s * 400, 18, k * 400], [0, atan2(s, k), 0]); parts.push(M, over(cuff, 14), foot); });
    // The furnace door, facing west, with its arch and bars; two windows above it, warm inside.
    const arch = r => { const p = [[-r, 0]]; p.push([-r, 90]); for (let i = 1; i < 8; i++) p.push([-cos(i / 8 * PI) * r, 90 + sin(i / 8 * PI) * r]); p.push([r, 90], [r, 0]); return p; };
    parts.push(over(move(join(plate(arch(96).reverse(), 40, stone, { bevel: 5, fan: true }), move(plate(arch(70).reverse(), 6, FIRE, { fan: true }), { at: [0, 6, -4] }), ...[-44, -15, 15, 44].map(x => box(8, 130 - abs(x) * 0.6, 8, iron, [x, 72 - abs(x) * 0.3, -12]))), { at: [-226, 46, 0], turn: [0, PI / 2, 0] }), 60));
    for (const y of [430, 650]) for (const a of [-PI / 2, 0, PI]) { const r = rAt(y) + 2; parts.push(over(move(join(box(44, 70, 14, stone, [0, 0, 0]), box(26, 50, 16, LAMP, [0, 0, -2], null, { bevel: 1 })), { at: [sin(a) * r, y, cos(a) * r], turn: [0, a + PI, 0] }), 26)); }
    // The gallery at the top, on brackets, with its rail.
    parts.push(skin(move(lathe([[124, -44], [214, 0], [214, 22], [40, 22]], N, iron, { hard: true }), { at: [0, 862, 0] }), riv(2)));
    parts.push(over(tube(Array.from({ length: 20 }, (_, i) => [sin(i / 20 * tau) * 206, 934, cos(i / 20 * tau) * 206]), 4, 4, brass, { closed: true }), 4), ...Array.from({ length: less(14, 8) }, (_, i) => { const a = i / less(14, 8) * tau; return tube0([[sin(a) * 206, 884, cos(a) * 206], [sin(a) * 206, 934, cos(a) * 206]], 3, 4, brass); }));
    // Two uprights that carry the crucible and, above it, the sun wheel.
    for (const s of sides) parts.push(tube([[0, 884, s * 160], [0, 1010, s * 172], [0, 1200, s * 262], [0, 1330, s * 268]], t => 17 - 4 * t, 7, steel), box(54, 40, 40, brass, [0, 985, s * 158], null, { bevel: 6 }), move(ball(26, brass, 10, 6), { at: [0, 1330, s * 268] }));
    // A pipe that climbs the back, and a ladder.
    parts.push(tube([[60, 0, -300], [60, 120, -270], [50, 200, -196], [40, 820, -146]], 14, 6, brass));
    return join(...parts);
  });
  // The sun wheel: a great burning glass in a brass ring with the key's twelve rays, long and short. It faces +y at rest.
  const WR = 200, wheelMesh = lazy(() => { const brass = brassM(), gm = mats.metal('#f0c668', { metal: 0.5 }), n = LITE ? 20 : 30, parts = [tube0(Array.from({ length: n }, (_, i) => [cos(i / n * tau) * WR, 0, sin(i / n * tau) * WR]), 17, LITE ? 5 : 8, brass, { closed: true })]; for (let i = 0; i < 12; i++) { const a = i / 12 * tau, l = i % 2 ? 40 : 62; if (i % 6 === 3) continue; parts.push(move(plate([[WR + 12, -17], [WR + 12 + l, 0], [WR + 12, 17]], 12, gm, { bevel: 2 }), { at: [0, 6, 0], turn: [PI / 2, 0, 0] })); const M = parts.pop(); parts.push(move(M, { turn: [0, a, 0] })); } return join(...parts); });
  const potMesh = lazy(() => { const iron = ironM(), brass = brassM(); return join(lathe([[0, -112], [70, -106], [104, -70], [118, 0], [126, 62], [138, 66], [138, 84], [122, 86]], 18, iron), over(skin(move(lathe([[120, -8], [130, -5], [131, 17], [121, 20]], 18, brass, { hard: true }), { at: [0, 0, 0] }), riv(2)), 12), box(70, 14, 62, iron, [146, 76, 0], [0, 0, -0.1]), ...sides.map(s => tube([[0, 0, s * 116], [0, 0, s * 160]], 15, 8, brass))); });
  // Draws the glass, and the steel in the pot. nW is the way the wheel faces, k how much light it has gathered.
  function wheelItems(items, b, c, P, B, S, nW, k) {
    const up = abs(nW[1]) > 0.999, X1 = up ? [1, 0, 0] : norm(cross(nW, [0, 0, 1])), Z1 = cross(X1, nW), R = [X1[0], nW[0], Z1[0], X1[1], nW[1], Z1[1], X1[2], nW[2], Z1[2]], d = depthKey(P, WHEEL);
    items.push({ d: d - 30, draw: () => {
      const q = Array.from({ length: 30 }, (_, i) => P.proj(at3(WHEEL, R, 1, [cos(i / 30 * tau) * WR, 0, sin(i / 30 * tau) * WR]))), m = P.proj(WHEEL); if (m && q.every(Boolean)) {
        const r = WR * P.f / m[2], cols = skyCols(S), g = b.createLinearGradient(m[0] - r * 0.5, m[1] - r, m[0] + r * 0.5, m[1] + r); g.addColorStop(0, rgba(light(cols[1], 0.5), 0.5)); g.addColorStop(0.45, rgba(cols[2], 0.25)); g.addColorStop(0.55, rgba(white, 0.5)); g.addColorStop(0.62, rgba(cols[2], 0.2)); g.addColorStop(1, rgba(light(cols[0], 0.4), 0.45)); shape(b, q); b.fillStyle = g; b.fill();
        if (k > 0) { b.save(); shape(b, q); b.clip(); const h = b.createRadialGradient(m[0], m[1], 0, m[0], m[1], r); h.addColorStop(0, rgba('#fffdf2', 0.96 * k)); h.addColorStop(0.45, rgba('#ffeaa8', 0.86 * k)); h.addColorStop(1, rgba('#ffa838', 0.6 * k)); b.fillStyle = h; b.fillRect(m[0] - r * 1.1, m[1] - r * 1.1, r * 2.2, r * 2.2); b.restore(); }
      }
      paint(faces(b, P, wheelMesh(), { at: WHEEL, R }, null, { beams: B }));
    } });
  }
  // The crucible, tipped by `tip` radians toward the launder on its east side, with its steel at heat k and level v.
  function potItems(items, b, c, P, B, T, tip, k, v) {
    const R = turn(0, 0, -tip), d = depthKey(P, POT);
    items.push({ d, draw: () => {
      paint(faces(b, P, potMesh(), { at: POT, R }, null, { beams: B }));
      if (k < 0.01 || v < 0.02) return; const y = lerp(-40, 72, v), r = lerp(100, 121, v), q = []; for (let i = 0; i < 26; i++) { const a = i / 26 * tau, x = cos(a) * r, p = P.proj(at3(POT, R, 1, [x, y + x * tan1(tip) * 0.6, sin(a) * r])); if (!p) return; q.push(p); }
      if (P.pos[1] < POT[1] + 40) return; const m = P.proj(at3(POT, R, 1, [0, y, 0])), s = r * P.f / m[2]; b.save(); shape(b, q); b.clip(); const g = b.createRadialGradient(m[0], m[1], 0, m[0], m[1], s); g.addColorStop(0, tint('#6a4a40', '#fffbe0', k)); g.addColorStop(0.5, tint('#54403c', '#ffc648', k)); g.addColorStop(1, tint('#3c3234', '#e2500e', k)); b.fillStyle = g; b.fillRect(m[0] - s * 1.2, m[1] - s * 1.2, s * 2.4, s * 2.4);
      // Slag turning on the melt.
      for (let i = 0; i < 9; i++) { const a = noise(i) * tau + T * 0.18 * (1 + noise(i + 4)), e = r * (0.25 + 0.65 * noise(i + 2)), z = P.proj(at3(POT, R, 1, [cos(a) * e, y + 1, sin(a) * e])); if (z) { b.fillStyle = rgba(i % 2 ? '#b8380c' : '#fff6cc', 0.5 * k); b.beginPath(); b.ellipse(z[0], z[1], s * (0.08 + 0.12 * noise(i + 6)), s * 0.05, a, 0, tau); b.fill(); } }
      b.restore(); spot(c, P, at3(POT, R, 1, [0, y + 30, 0]), 330, '#ff9a3c', 0.5 * k * v);
    } });
  }
  const tan1 = a => sin(a) / max(0.2, cos(a));

  // The yard: a smithy with a sawtooth roof, tanks, pipes, ingots, crates, lamp posts, and rails that run down to the shore.
  const roofD = (c, at, o) => { if (o.px * DET < 40) return; for (let i = 1; i < 12; i++) line(c, [at(i / 12, 0), at(i / 12, 1)], i % 2 ? rgba(black, 0.28) : rgba(white, 0.16), clamp(o.px * 0.006, 0.7, 7)); };
  const plank = (c, at, o) => { if (o.px * DET < 30) return; for (let i = 1; i < 7; i++) line(c, [at(i / 7, 0), at(i / 7, 1)], rgba(black, 0.3), clamp(o.px * 0.006, 0.6, 7)); };
  const shed = (w, d, h, wall, roof, seed) => { const R = [], n = 2, sd = { d: plank }, win = (c, at, o) => { plank(c, at, o); for (let i = 0; i < 3; i++) { const u = 0.12 + i * 0.29; shape(c, [at(u, 0.4), at(u + 0.18, 0.4), at(u + 0.18, 0.74), at(u, 0.74)]); c.fillStyle = '#2a201c'; c.fill(); shape(c, [at(u + 0.015, 0.42), at(u + 0.165, 0.42), at(u + 0.165, 0.72), at(u + 0.015, 0.72)]); c.fillStyle = fade(c, ...at(u, 0.42), ...at(u, 0.72), '#ff9c3c', '#ffe2a0'); c.fill(); line(c, [at(u + 0.09, 0.4), at(u + 0.09, 0.74)], '#2a201c', clamp(o.px * 0.012, 0.8, 7)); } }; R.push(move(block(w, h, d, wall, { bevel: 2, sides: { front: { d: win }, back: { d: win }, left: sd, right: sd } }), { at: [0, h / 2, 0] })); for (let i = 0; i < n; i++) { const x0 = -w / 2 + i * w / n, x1 = x0 + w / n, V = [[x0, h, -d / 2 - 8], [x1, h, -d / 2 - 8], [x1, h, d / 2 + 8], [x0, h, d / 2 + 8], [x0 + 6, h + 62, -d / 2 - 8], [x0 + 6, h + 62, d / 2 + 8]], f = (v, m, d1) => { const N = norm(cross(sub(V[v[2]], V[v[0]]), sub(V[v[3] ?? v[0]], V[v[1]]))), g = v.length === 3 ? norm(cross(sub(V[v[1]], V[v[0]]), sub(V[v[2]], V[v[0]]))) : N; return { v, n: g, m, d: d1 }; }; R.push(over({ V, F: [f([4, 5, 2, 1], roof, roofD), f([0, 3, 5, 4], LAMP), f([0, 4, 1], wall), f([3, 2, 5], wall)].map(q => { const c0 = q.v.reduce((s, i) => add(s, V[i], 1 / q.v.length), [0, 0, 0]), out1 = sub(c0, [(x0 + x1) / 2 - 10, h + 14, 0]); return dot(q.n, out1) < 0 ? { ...q, n: q.n.map(z => -z), v: [...q.v].reverse() } : q; }) }, 10)); } return join(...R); };
  const YARD = lazy(() => {
    const tin = mats.paint('#7d9aa6', { spec: 0.3 }), rust = mats.matte('#a4573a'), wood = mats.matte('#8a6040'), tank = mats.paint('#d8d2c4', { spec: 0.35 }), iron = ironM(), brass = brassM(), steel = steelM(), ingot = mats.metal('#c2c8ce', { metal: 0.6 }), out = [], put = (M, at, y = 0, h = 60) => { if (out.length < 2) M.near = 2.6; return out.push({ M, at: [at[0], FL, at[1]], R: turn(0, y, 0), h }); };
    put(shed(250, 150, 110, tin, rust, 1), [-60, 432], 0.1); put(shed(200, 130, 96, mats.matte('#b99a78'), mats.paint('#4d7386', { spec: 0.25 }), 2), [150, -455], -0.24);
    for (const [x, z, h] of [[-260, 398, 150], [-342, 338, 118], [-330, -330, 168]]) put(join(lathe([[56, 0], [56, h], [44, h + 18], [0, h + 24]], 14, tank), over(skin(move(lathe([[57, 0], [58, 12], [57, 14]], 14, iron), { at: [0, h * 0.66, 0] }), riv(1)), 6), tube([[0, h + 20, 0], [0, h + 44, 0], [40, h + 44, 0], [58, h + 20, 0], [58, 0, 0]], 6, 5, brass)), [x, z], x);
    // Ingots cross-stacked, crates, barrels.
    const pile = join(...[0, 1, 2].flatMap(l => Array.from({ length: 4 - l }, (_, i) => move(plate0([[-13, 0], [13, 0], [9, 13], [-9, 13]], 84, ingot, { bevel: 0 }), { at: l % 2 ? [0, l * 13, (i - (3 - l) / 2) * 28] : [(i - (3 - l) / 2) * 28, l * 13, 0], turn: [0, l % 2 ? PI / 2 : 0, 0] })))); put(pile, [-220, -420], 0.3); put(pile, [-140, -452], 1.1); if (!LITE) put(pile, [330, 330], 0.6);
    const crate1 = s => box(s, s, s, wood, [0, s / 2, 0], null, { bevel: 2, sides: Object.fromEntries(['front', 'back', 'left', 'right', 'top'].map(k => [k, { d: details.all(details.panel({ inset: 0.1, v: [0.36, 0.64], a: 0.45 })) }])) }); put(join(crate1(58), move(crate1(44), { at: [6, 58, 4], turn: [0, 0.5, 0] })), [-392, -250], 0.4); put(crate1(50), [-330, -236], -0.3); put(crate1(56), [330, -330], 0.2);
    const barrel = lathe([[0, 0], [22, 0], [27, 18], [27, 40], [22, 58], [0, 58]], 12, rust); put(barrel, [-420, 250], 0); put(barrel, [-468, 226], 0); if (!LITE) put(barrel, [-440, 206], 1);
    return out;
  });
  const LAMPS = lazy(() => [[-560, 190], [-560, -190], [-300, 470], [-120, -540], [330, 420], [380, -420]].map(([x, z]) => [x, FL, z]).concat([[2360, 132, -250], [2360, 132, 250], [2540, 132, -560], [2540, 132, 560]]));
  // A cart on the rails, and the rails themselves, from the yard down to the quay.
  const cartMesh = lazy(() => { const iron = ironM(), rust = mats.paint('#b4552f', { spec: 0.25 }); return join(plate([[-54, 26], [54, 26], [66, 74], [-66, 74]], 66, rust, { bevel: 3, d: details.rivets([[0.1, 0.2], [0.9, 0.2], [0.1, 0.85], [0.9, 0.85]]) }), box(116, 8, 58, iron, [0, 22, 0]), ...[-34, 34].flatMap(x => sides.map(s => move(lathe([[0, -4], [15, -4], [15, 4], [0, 4]], 10, iron), { at: [x, 14, s * 30], turn: [PI / 2, 0, 0] })))); });
  const RAILZ = 236, railAt = x => [x, rampY(x) + 3, RAILZ];
  function yardItems(items, b, c, P, S, B, T) {
    for (const o of YARD()) { const at = add(o.at, [0, 40, 0]), v = P.view(at); if (v[2] < -200 || 160 * P.f / max(v[2], 1) < (LITE ? 24 : 6)) continue; items.push({ d: depthKey(P, at) - 40, draw: () => paint(faces(b, P, o.M, { at: o.at, R: o.R }, null, { beams: B })) }); }
    const dusk = 1 - rise(S.el, 0, 8); for (const p of LAMPS()) { const q = P.proj(p), t = P.proj(add(p, [0, 132, 0])); if (!q || !t) continue; const u = P.f / q[2]; items.push({ d: depthKey(P, p) - 40, draw: () => { line(b, [q, t], '#2c2a30', max(1, 6 * u)); line(b, [[q[0] - u * 1.4, q[1]], [t[0] - u * 1.4, t[1]]], rgba('#d8c8b0', 0.4), max(0.6, 1.4 * u)); disc(b, t[0], t[1], max(1.2, 10 * u), tint('#cfc6b4', '#fff0c0', dusk)); line(b, [[t[0] - 13 * u, t[1] - 9 * u], [t[0] + 13 * u, t[1] - 9 * u]], '#2c2a30', max(1, 5 * u)); if (dusk > 0) glow(c, t[0], t[1], min(260, 120 * u), '#ffcf80', 0.62 * dusk); } }); }
    // Rails and sleepers.
    for (let x = 330; x < 2300; x += 164) { const p = railAt(x), q = railAt(x + 164), v = P.view(p); if (v[2] < -200 || v[2] > 4200) continue; const u = P.f / max(60, v[2]); items.push({ d: depthKey(P, mid(p, q, 0.5)) + 70, draw: () => { if (u > 0.22) for (let k = 0; k < 4; k++) { const m = mid(p, q, k / 4 + 0.1); seg(b, P, add(m, [0, -1, -34]), add(m, [0, -1, 34]), tint('#1e1816', '#5e4836', S.day), max(1, 13 * u)); } for (const s of [-24, 24]) { seg(b, P, add(p, [0, 5, s]), add(q, [0, 5, s]), '#3a363c', max(1, 6 * u)); seg(b, P, add(p, [0, 8, s]), add(q, [0, 8, s]), rgba(tint('#8a93a0', S.col, 0.4), 0.85), max(0.6, 2 * u)); } } }); }
    [620, 760, 1500 + 90 * sin(T * 0.12)].forEach((x, i) => { const p = railAt(x), sl = -(FL - 128) / 1600; items.push({ d: depthKey(P, add(p, [0, 40, 0])) - 30, draw: () => paint(faces(b, P, cartMesh(), { at: p, R: turn(0, 0, sl) }, null, { beams: B })) }); if (i < 2) items.push({ d: depthKey(P, add(p, [0, 90, 0])) - 40, draw: () => paint(faces(b, P, cartLoad(), { at: add(p, [0, 66, 0]), R: turn(0, 0, sl) }, null, { beams: B })) }); });
  }
  const cartLoad = lazy(() => { const coal = mats.matte('#2c2a32', { spec: 0.2 }); return join(...Array.from({ length: LITE ? 5 : 9 }, (_, i) => move(ball0(15 + 8 * noise(i), coal, 6, 4), { at: [(noise(i + 2) - 0.5) * 84, 8 + 6 * noise(i + 5), (noise(i + 4) - 0.5) * 36], turn: [i, i * 2, 0] }))); });

  // The gold inlay: rings in the yard and twelve lines out over the terraces, the key's sun drawn on the island. Each line
  // is lit from the middle outward (k from 0 to 1).
  const RAYS = lazy(() => Array.from({ length: ROWS }, (_, i) => { const a = rowAz(i), east = away(a) < 0.3, R = [570, ...RINGS().slice(3, east ? 9 : 14)], n = [cos(a), 0, -sin(a)], w = 17; return R.map(r => { const p = land(r, a, 3); return { r, l: add(p, n, -w), h: add(p, n, w), p }; }); }));
  function inlayItems(items, b, P, S, k) {
    const bare1 = tint('#4a3a22', '#a8894a', S.day), put = (q, u) => { const z = P.view(q[0]); if (z[2] < -300 && P.view(q[2])[2] < -300) return; items.push({ d: depthKey(P, mid(q[0], q[2], 0.5)) + 90, draw: () => { flat(b, P, q, tint(bare1, '#ffe08a', u)); if (u > (LITE ? 0.3 : 0.02)) lay(b, () => { b.lineCap = 'butt'; seg(b, P, mid(q[0], q[1], 0.5), mid(q[2], q[3], 0.5), rgba(gold, 0.34 * u), clamp(80 * P.f / max(z[2], 60), 2, 26)); }); } }); };
    const n = LITE ? 24 : 36; for (const [r, w] of [[552, 9], [300, 6]]) for (let i = 0; i < n; i++) { const a = i / n * tau, e = (i + 1) / n * tau, f = (x, y) => [sin(x) * y, FL + 2, cos(x) * y]; put([f(a, r - w), f(a, r + w), f(e, r + w), f(e, r - w)], rise(k(0), 0, 0.15)); }
    // The yard itself fills with gold: the disc of that sun.
    const u0 = rise(max(k(6), k(0) * 0.9), 0.02, 0.5) * (1 - S.day); if (u0 > 0.02) items.push({ d: depthKey(P, [0, FL, 0]) + 640, draw: () => lay(b, () => flat(b, P, Array.from({ length: 36 }, (_, i) => [sin(i / 36 * tau) * 540, FL + 2, cos(i / 36 * tau) * 540]), rgba('#ffa62e', 0.34 * u0))) });
    RAYS().forEach((R, i) => { const u = k(i); for (let j = 0; j < R.length - 1; j++) put([R[j].l, R[j].h, R[j + 1].h, R[j + 1].l], clamp(u * 1.25 * (R.length - 1) - j, 0, 1)); });
  }

  // ---- The mirrors: great round glasses in brass rims, each on a fork. What one shows is worked out from the way it faces:
  // the sky, the horizon and the ground at their true heights, and the sun when it lines up. ----
  const MIRRORS = lazy(() => { const out = []; for (let i = 0; i < ROWS; i++) for (let j = 0; j < JR.length; j++) { const a = rowAz(i), east = away(a) < 0.3; if (east && j > 2) continue; const r = JR[j], s = 66 + j * 9, foot = land(r, a, 0), p = add(foot, [0, s + 40, 0]); out.push({ i, j, r, s, p, foot, seed: i * 13 + j, sees: null }); } return out; });
  // Can this mirror see that point, or is the rim in the way?
  const clearTo = (m, at) => { for (let k = 1; k < 24; k++) { const q = mid(m.p, at, k / 24), r = hypot(q[0], q[2]); if (r > 2700) break; if (ground(r, atan2(q[0], q[2])) > q[1] + 60) return false; } return true; };
  function mirrorState(m, T, S) {
    const w0 = 16.6 + ((m.i + 6) % 12) * 0.34 + m.j * 0.3, wake = rise(T, w0, w0 + 3.4), w1 = 153 + ((m.i + 2) % 12) * 0.5 + (JR.length - m.j) * 0.22, sleep = rise(T, w1, w1 + 3.2);
    if (m.sees === null) m.sees = clearTo(m, HITREST);
    // Its target: the wheel; in the fight, the machine, for every mirror that can see it.
    const go = 78.5 + (m.seed % 9) * 0.16, back = 96 + m.i * 0.12, u = m.sees ? rise(T, go, go + 1.6) * (1 - rise(T, back, back + 2)) : 0, at = u > 0.5 ? monsterHit(T) : FOCUS;
    const wantFor = q => { const sunD = S.el > -3 ? S.dir : norm([S.dir[0], 0.05, S.dir[2]]); return norm(add(sunD, norm(sub(q, m.p)))); };
    let want = wantFor(FOCUS); if (u > 0) want = norm(mid(want, wantFor(monsterHit(T)), u));
    const up = wake * (1 - sleep), az = atan2(want[0], want[2]), el = lerp(-PI / 2 + 0.02, asin(clamp(want[1], -1, 1)), up);
    return { n: [cos(el) * sin(az), sin(el), cos(el) * cos(az)], up, at, lit: up * clamp((S.el + 0.4) / 2.6, 0, 1) * (up > 0.9 ? 1 : 0) * abs(2 * u - 1) ** 0.7 };
  }
  const CIRC = lazy(() => Array.from({ length: LITE ? 14 : 24 }, (_, i, n = LITE ? 14 : 24) => [cos(i / n * tau), sin(i / n * tau)]));
  function mirrorItems(items, b, P, S, T, list, cols) {
    if (without('mirrors')) return;
    const gkey = tint(tint('#1c1a26', '#6e5a4a', S.day), S.col, 0.12 * S.power), iron = tint('#1a181e', '#5a5660', 0.3 + 0.7 * S.day), ironL = tint('#3a3844', '#b8b4bc', 0.3 + 0.7 * S.day), brassD = tint('#4a3414', '#a87428', 0.3 + 0.7 * S.day), brassL = tint('#9a7434', '#ffd982', 0.25 + 0.75 * S.day);
    for (const m of list) {
      const v = P.view(m.p); if (v[2] < 40 || abs(v[0]) * P.f / v[2] > vX + 1.5 * m.s * P.f / v[2] || abs(v[1]) * P.f / v[2] > vY + 2.4 * m.s * P.f / v[2]) continue;
      items.push({ d: depthKey(P, m.p) - 30, draw: () => {
        const n = m.st.n, u = norm(cross(abs(n[1]) > 0.995 ? [1, 0, 0] : [0, 1, 0], n)), w = cross(n, u), k = P.f / v[2], s = m.s, eye = norm(sub(P.pos, m.p)), front = dot(n, eye) > 0;
        const ringOf = (r, off) => { const q = []; for (const [x, y] of CIRC()) { const p = P.proj(add(add(add(m.p, u, x * r), w, y * r), n, off)); if (!p) return null; q.push(p); } return q; };
        const F = P.proj(m.foot), H = P.proj(add(m.p, [0, -s - 14, 0])), L = P.proj(add(m.p, u, s + 9)), Rr = P.proj(add(m.p, u, -s - 9)), L1 = P.proj(add(add(m.p, u, s * 0.62), [0, -s * 0.9, 0])), R1 = P.proj(add(add(m.p, u, -s * 0.62), [0, -s * 0.9, 0]));
        const post = () => { if (!F || !H || !L || !Rr || !L1 || !R1) return; for (const [col, wd, o] of LITE && k * s < 30 ? [[iron, 15, 0]] : [[iron, 15, 0], [ironL, 4, -3]]) { line(b, [[F[0] + o * k, F[1]], [H[0] + o * k, H[1]]], col, max(1, wd * 1.3 * k)); line(b, [[L[0] + o * k * 0.5, L[1]], [L1[0] + o * k * 0.5, L1[1]], [H[0] + o * k * 0.5, H[1]], [R1[0] + o * k * 0.5, R1[1]], [Rr[0] + o * k * 0.5, Rr[1]]], col, max(0.9, wd * 0.62 * k)); } b.fillStyle = iron; b.beginPath(); b.ellipse(F[0], F[1], 30 * k, 11 * k, 0, 0, tau); b.fill(); };
        const cap = () => { if (LITE && k * s < 20) return; for (const q of [L, Rr]) if (q) { disc(b, q[0], q[1], max(1, 9 * k), brassD); disc(b, q[0] - 2 * k, q[1] - 2 * k, max(0.6, 5 * k), brassL); } };
        const A = ringOf(s, 9), Z = ringOf(s, -9); if (!A || !Z) return;
        if (front) {
          post(); shape(b, Z); b.fillStyle = brassD; b.fill(); if (k * s > 16) { b.lineWidth = max(1, 3 * k); b.strokeStyle = deep(brassD, 0.5); b.stroke(); }
          shape(b, A); const M0 = P.proj(m.p); b.fillStyle = fade(b, M0[0] - s * k * 0.6, M0[1] - s * k, M0[0] + s * k * 0.6, M0[1] + s * k, light(brassL, 0.4), brassL, brassD); b.fill();
          // The picture in the glass: heights above the horizon run along one line on the screen.
          const G = ringOf(s * 0.88, 9); if (!G) return; const N1 = [-2 * n[1] * n[0], 1 - 2 * n[1] * n[1], -2 * n[1] * n[2]], a0 = P.view(add(P.pos, N1)), dl = hypot(M0[0] / P.f, M0[1] / P.f, 1), gx = a0[0] / P.f, gy = -a0[1] / P.f, gl = hypot(gx, gy), e0 = (gx * M0[0] + gy * M0[1] + a0[2]) / dl;
          const col = e => e < 0.03 ? tint(gkey, black, clamp(-e * 1.2, 0, 0.35)) : e < 0.2 ? tint(cols[3], cols[2], (e - 0.03) / 0.17) : e < 0.55 ? tint(cols[2], cols[1], (e - 0.2) / 0.35) : tint(cols[1], cols[0], min(1, (e - 0.55) / 0.45)); let fill = col(e0);
          if (gl * s * k / dl > 0.012) { const e1 = max(-0.6, e0 - gl * s * k * 1.05 / dl), e2 = min(1, e0 + gl * s * k * 1.05 / dl), pos = e => { const d1 = (e - e0) * dl / gl; return [M0[0] + gx / gl * d1, M0[1] + gy / gl * d1]; }, p1 = pos(e1), p2 = pos(e2), g = b.createLinearGradient(p1[0], p1[1], p2[0], p2[1]), stops = [e1, 0.029, 0.031, 0.1, 0.2, 0.38, 0.55, 0.8, e2].filter(e => e >= e1 && e <= e2).sort((p, q) => p - q); if (e2 - e1 > 1e-4) { for (const e of stops) g.addColorStop(clamp((e - e1) / (e2 - e1), 0, 1), col(e)); fill = g; } }
          shape(b, G); b.fillStyle = fill; b.fill();
          if (k * s > (LITE ? 26 : 9)) { b.save(); shape(b, G); b.clip();
            const sr = sub(S.dir, n.map(x => x * 2 * dot(S.dir, n))), sv = P.view(add(P.pos, sr)); if (sv[2] > 0.05 && S.el > -1.5) { const q = [P.f * sv[0] / sv[2], -P.f * sv[1] / sv[2]], r = s * k * 1.5; if (hypot(q[0] - M0[0], q[1] - M0[1]) < s * k * 2.4) { glow(b, q[0], q[1], r, tint(S.col, white, 0.6), 1); disc(b, q[0], q[1], s * k * 0.3, white); } }
            // Two bands of sheen across the glass, and a lit bevel.
            const d1 = s * k; for (const [o, wd, a] of [[-0.35, 0.2, 0.26], [0.02, 0.07, 0.2]]) { b.beginPath(); b.moveTo(M0[0] + (o - 0.5) * d1, M0[1] + d1); b.lineTo(M0[0] + (o - 0.5 + wd) * d1, M0[1] + d1); b.lineTo(M0[0] + (o + 0.5 + wd) * d1, M0[1] - d1); b.lineTo(M0[0] + (o + 0.5) * d1, M0[1] - d1); b.closePath(); b.fillStyle = rgba(white, a); b.fill(); }
            if (m.st.lit > 0) { b.globalAlpha = 0.32 * m.st.lit; b.fillStyle = S.col; b.fillRect(M0[0] - d1, M0[1] - d1, 2 * d1, 2 * d1); b.globalAlpha = 1; }
            b.restore(); shape(b, G); b.lineWidth = max(0.8, 2.6 * k); b.strokeStyle = rgba('#3a2408', 0.75); b.stroke(); }
          cap();
        } else {
          shape(b, A); b.fillStyle = brassD; b.fill(); shape(b, Z); const M0 = P.proj(m.p); b.fillStyle = fade(b, M0[0] - s * k * 0.6, M0[1] - s * k, M0[0] + s * k * 0.6, M0[1] + s * k, ironL, tint(iron, ironL, 0.4), iron); b.fill(); b.lineWidth = max(1, 7 * k); b.strokeStyle = brassL; b.stroke();
          if (k * s > (LITE ? 20 : 9)) { const I = ringOf(s * 0.5, -10); if (I) { shape(b, I); b.lineWidth = max(0.8, 4 * k); b.strokeStyle = iron; b.stroke(); } const nC = Z.length; for (let i = 0; i < 6; i++) line(b, [M0, Z[floor(i * nC / 6)]], iron, max(0.8, 5 * k)); disc(b, M0[0], M0[1], 13 * k, brassL); }
          post(); cap();
        }
      } });
    }
  }
  // Light from each mirror to its target: a beam that narrows as it goes, with dust drifting along it.
  function mirrorBeams(c, P, S, T, list, power = 1) {
    if (without('mirrors') || power <= 0.01) return;
    const col = tint(S.col, white, 0.2);
    lay(c, () => {
      for (const m of list) {
        const st = m.st; if (st.lit < 0.02) continue; let a = P.view(m.p), z = P.view(st.at); if (a[2] < 12 && z[2] < 12) continue; const cutTo = (p, q) => { const u = (12 - p[2]) / (q[2] - p[2]); return [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, 12]; }; if (a[2] < 12) a = cutTo(a, z); else if (z[2] < 12) z = cutTo(z, a);
        const A = P.screen(a), Z = P.screen(z), dx = Z[0] - A[0], dy = Z[1] - A[1], l = hypot(dx, dy); if (l < 2) continue; const nx = -dy / l, ny = dx / l, wa = clamp(m.s * 0.42 * P.f / a[2], 1, 30), wz = clamp(16 * P.f / z[2], 0.8, 22), k = st.lit * power * clamp((a[2] - 200) / 900, 0.12, 1);
        const g = c.createLinearGradient(A[0], A[1], Z[0], Z[1]); g.addColorStop(0, rgba(col, 0.05 * k)); g.addColorStop(0.6, rgba(col, 0.08 * k)); g.addColorStop(1, rgba(col, 0.1 * k));
        for (const w of [1, 0.4]) { shape(c, [[A[0] + nx * wa * w, A[1] + ny * wa * w], [Z[0] + nx * wz * w, Z[1] + ny * wz * w], [Z[0] - nx * wz * w, Z[1] - ny * wz * w], [A[0] - nx * wa * w, A[1] - ny * wa * w]]); c.fillStyle = g; c.fill(); }
      }
      const L = list.length; for (let i = 0; i < some(200); i++) { const m = list[(i * 37) % L], st = m.st; if (st.lit < 0.05) continue; const u = frac(T * (0.05 + 0.05 * noise(i)) + noise(i + 3)), p = add(mid(m.p, st.at, u), [30 * sin(i * 1.7 + T), 30 * sin(i * 2.3), 30 * cos(i * 1.1)]), q = P.proj(p); if (q && q[2] > 120) disc(c, q[0], q[1], clamp(4.5 * P.f / q[2], 0.6, 3), rgba(tint(S.col, white, 0.5), 0.55 * st.lit * power * (1 - u * 0.4) * (0.5 + 0.5 * sin(T * 1.3 + i)))); }
    });
  }
  // The second sun: the crater's light gathered in the wheel. It only ever builds and settles.
  function focusGlow(c, P, k, col) {
    if (k <= 0.01) return; const q = P.proj(FOCUS); if (!q) return; const r = P.f / q[2];
    lay(c, () => { glow(c, q[0], q[1], min(900, 1500 * r), col, 0.2 * k); glow(c, q[0], q[1], min(420, 560 * r), tint(col, white, 0.3), 0.34 * k); });
  }
  // A beam (out: a searchlight that thins away) drawn as light coming to a point: a broad pale cone, a narrower one in it, and dust that rides it.
  function cone(c, P, a, z, ra, rz, col, k, T, n = 40, out = false) {
    if (k <= 0.01) return; const va = P.view(a), vz = P.view(z); if (va[2] < 20 || vz[2] < 20) return; const A = P.screen(va), Z = P.screen(vz), dx = Z[0] - A[0], dy = Z[1] - A[1], l = hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, wa = ra * P.f / va[2], wz = rz * P.f / vz[2];
    lay(c, () => {
      for (const [w, al] of [[1, 0.12], [0.72, 0.13], [0.46, 0.15], [0.2, 0.22]]) { const g = c.createLinearGradient(A[0], A[1], Z[0], Z[1]); if (out) { g.addColorStop(0, rgba(col, al * 1.6 * k)); g.addColorStop(0.4, rgba(col, al * 0.6 * k)); g.addColorStop(1, rgba(col, 0)); } else { g.addColorStop(0, rgba(col, al * 0.55 * k)); g.addColorStop(1, rgba(tint(col, white, 0.4), al * 1.5 * k)); } shape(c, [[A[0] + nx * wa * w, A[1] + ny * wa * w], [Z[0] + nx * wz * w, Z[1] + ny * wz * w], [Z[0] - nx * wz * w, Z[1] - ny * wz * w], [A[0] - nx * wa * w, A[1] - ny * wa * w]]); c.fillStyle = g; c.fill(); }
      for (let i = 0; i < some(n); i++) { const u = frac(T * (0.1 + 0.12 * noise(i)) + noise(i + 3)), w = lerp(wa, wz, u) * 1.6 * (noise(i + 5) - 0.5), x = lerp(A[0], Z[0], u) + nx * w, y = lerp(A[1], Z[1], u) + ny * w; disc(c, x, y, 0.8 + 1.8 * noise(i + 7), rgba('#fff4d0', 0.6 * k * sin(u * PI))); }
    });
  }
  function forgeItems(items, b, c, P, S, B, T, o = {}) {
    const f = o.fire ?? 1; FIRE.c = lin3(tint('#2a1a14', '#ff8a30', f)); FIRE.emit = f; LAMP.emit = 0.9;
    items.push({ d: depthKey(P, [0, FL + 500, 0]) + (P.pos[1] > POT[1] ? 160 : 0), draw: () => { paint(faces(b, P, towerMesh(), { at: [0, FL, 0] }, null, { beams: B })); if (f > 0.02) spot(c, P, [-262, FL + 120, 0], 300, '#ff8a34', 0.6 * f * max(0, dot(norm(sub(P.pos, [-262, FL + 120, 0])), [-1, 0, 0])) ** 0.4); } });
    potItems(items, b, c, P, B, T, o.tip || 0, o.melt || 0, o.level ?? 1); wheelItems(items, b, c, P, B, S, o.wheel || [0, 1, 0], o.focus || 0);
    yardItems(items, b, c, P, S, B, T);
  }
  const lin3 = col => [1, 3, 5].map(i => pow(parseInt(col.slice(i, i + 2), 16) / 255, 2));

  // ---- Solids made corner by corner: each face is turned to look away from the middle (or along out(face middle)). ----
  function solid(V, F, out) {
    const c0 = V.reduce((s, v) => add(s, v, 1 / V.length), [0, 0, 0]);
    return { V, F: F.map(f => { const m = f.v.reduce((s, i) => add(s, V[i], 1 / f.v.length), [0, 0, 0]), o = out ? out(m) : sub(m, c0), n = norm(cross(sub(V[f.v[2]], V[f.v[0]]), sub(V[f.v[1]], V[f.v[0]]))), flip = dot(n, o) < 0; return { ...f, v: flip ? [...f.v].reverse() : f.v, n: flip ? n.map(x => -x) : n }; }) };
  }
  // A skin over rings of points (each ring the same number of corners), with its two ends closed.
  function hull1(rings, m, { d, ends = true, closed = true, out } = {}) {
    const n = rings[0].length, V = rings.flat(), F = []; for (let j = 0; j < rings.length - 1; j++) for (let i = 0; i < (closed ? n : n - 1); i++) { const k = (i + 1) % n, f = { v: [j * n + i, j * n + k, (j + 1) * n + k, (j + 1) * n + i], m: typeof m === 'function' ? m(j, i) : m }; const dd = typeof d === 'function' && d.length === 2 ? d(j, i) : d; if (dd) f.d = dd; F.push(f); }
    if (ends) for (const j of [0, rings.length - 1]) F.push({ v: Array.from({ length: n }, (_, i) => j * n + i), m: typeof m === 'function' ? m(j ? j - 1 : 0, 0) : m });
    return solid(V, F, out);
  }

  // ================= The patrol ship: steel-blue hull, orange stripe, turning radar bar. =================
  // Built in the order it has to be painted, so nothing shows through and nothing floats: the deck and the far bulwark, then
  // whatever stands on the deck from far to near, then the near side of the hull over their feet, then the crane's jib.
  const SHIPL = 720, deckY = 50, HOOK = [404, 214, 0];
  const half1 = u => 76 * pow(clamp(u / 0.34, 0, 1), 0.62) * (u > 0.86 ? 1 - 0.12 * (u - 0.86) / 0.14 : 1) + 1.5, sheer = u => 64 + 52 * pow(max(0, 0.42 - u) / 0.42, 1.7) + 4 * max(0, u - 0.8), stern = SHIPL / 2;
  // A point of the hull's side: u from bow to stern, v from the rail (0) to the water (1).
  const side1 = (u, v, s, lift = 0) => { const top = half1(u), low = top * (0.62 + 0.34 * step(0.1, 0.6, u)) * (u < 0.02 ? 0.5 : 1), k = pow(v, 0.8), rake = (1 - u) ** 3 * 62; return [-stern + u * SHIPL + rake * v, lerp(sheer(u), -3, v), s * (lerp(top, low, k) + lift)]; };
  const shipParts = lazy(() => {
    const blue = mats.paint('#3f6f9a', { spec: 0.45 }), orange = mats.paint('#ff7a2e'), pale = mats.paint('#dfe8ec', { spec: 0.35 }), boot = mats.paint('#7a2a26', { spec: 0.2 }), deckM = mats.matte('#7d8a86'), dark = mats.matte('#26303a'), brass = mats.metal('#e0b04a'), steel = steelM(), glass = mats.paint('#1d3344', { spec: 1.2, gloss: 80 }), nu = LITE ? 11 : 18;
    const strip = (v0, v1, m, s, lift, u0 = 0, u1 = 1, d) => { const R = [0, 1].map(k => Array.from({ length: nu + 1 }, (_, i) => side1(lerp(u0, u1, i / nu), k ? v1 : v0, s, lift))); return hull1(R, m, { ends: false, closed: false, d, out: () => [0, 0, s] }); };
    const plates = (j, i) => (c, at, o) => { if (o.px * DET < 16) return; const w = clamp(o.px * 0.014, 0.6, 7); line(c, [at(0, 0), at(0, 1)], rgba(black, 0.24), w); line(c, [at(0, 0.5), at(1, 0.5)], rgba(black, 0.14), w); };
    const ports = (j, i) => (c, at, o) => { plates(j, i)(c, at, o); if (i < 4 * nu / 18 || i > 15 * nu / 18 || i % 2) return; const p = at(0.5, 0.66), q = at(0.5, 0.42), r = max(1, hypot(p[0] - q[0], p[1] - q[1])); disc(c, p[0], p[1], r * 1.25, o.ink('#c8d2d8')); disc(c, p[0], p[1], r * 0.85, '#10202c'); disc(c, p[0] - r * 0.25, p[1] - r * 0.3, r * 0.3, 'rgba(255,240,210,.8)'); };
    const hull = join(...sides.flatMap(s => [strip(0, 0.1, pale, s, 0.6), strip(0.1, 0.24, blue, s, 0, 0, 1, plates), over(strip(0.24, 0.4, orange, s, 0.8), 6), strip(0.4, 0.8, blue, s, 0, 0, 1, ports), strip(0.8, 1, boot, s, 0)]),
      hull1([0, 0.1, 0.24, 0.4, 0.8, 1].map(v => [side1(1, v, 1), side1(1, v, -1)]), j => [pale, blue, orange, blue, boot][j], { ends: false, closed: false, out: () => [1, 0, 0] }), ...sides.map(s => move(join(lathe([[0, 0], [7, 0], [7, 4], [0, 4]], 8, dark), box(4, 26, 4, dark, [0, -10, 0]), box(22, 4, 4, dark, [0, -22, 0])), { at: add(side1(0.13, 0.3, s, 3), [0, 0, 0]), turn: [s * 0.3, 0, 0] })));
    // The deck and the insides of the bulwark.
    const D = [0, 1].map(k => Array.from({ length: nu + 1 }, (_, i) => { const u = i / nu, p = side1(u, 0, k ? 1 : -1); return [p[0], sheer(u) - 15, p[2] * 0.985]; }));
    const deckA = hull1(D, deckM, { ends: false, closed: false, out: () => [0, 1, 0], d: (c, at, o) => { if (o.px * DET < 20) return; for (let k = 1; k < 8; k++) line(c, [at(0, k / 8), at(1, k / 8)], rgba(black, 0.17), clamp(o.px * 0.01, 0.5, 7)); line(c, [at(0, 0), at(0, 1)], rgba(black, 0.14), clamp(o.px * 0.01, 0.5, 7)); } });
    const inner = join(...sides.map(s => hull1([0, 1].map(k => Array.from({ length: nu + 1 }, (_, i) => { const u = i / nu, p = side1(u, 0, s, -2); return [p[0], sheer(u) - 16 * k, p[2]]; })), pale, { ends: false, closed: false, out: () => [0, 0, -s] })));
    const hatch = join(box(70, 8, 62, dark, [-130, deckY + 12, 0]), box(56, 6, 48, pale, [-130, deckY + 18, 0]), ...sides.map(s => lathe([[0, 0], [6, 0], [6, 12], [8, 14], [0, 16]], 8, dark)).map((M, i) => move(M, { at: [-270, deckY + 22, sides[i] * 22] })), box(26, 14, 30, steel, [-240, deckY + 26, 0]));
    // Windows round a deckhouse: dark glass with the sky in it, in pale frames.
    const wins = (n, v0, v1) => (c, at, o) => { if (o.px * DET < 12) return; for (let i = 0; i < n; i++) { const a = (i + 0.12) / n, e = (i + 0.88) / n, q = [at(a, v0), at(e, v0), at(e, v1), at(a, v1)]; shape(c, q); c.fillStyle = fade(c, ...q[0], ...q[3], '#12202c', o.ink('#7fb0cc')); c.fill(); if (o.px > 40) { line(c, [at(lerp(a, e, 0.2), v0), at(lerp(a, e, 0.55), v1)], rgba(white, 0.35), clamp(o.px * 0.012, 0.6, 7)); c.strokeStyle = rgba(black, 0.5); c.lineWidth = clamp(o.px * 0.006, 0.5, 7); c.stroke(); } } };
    const doors = (c, at, o) => { if (o.px * DET < 24) return; for (const u of [0.18, 0.8]) { shape(c, [at(u - 0.05, 0.04), at(u + 0.05, 0.04), at(u + 0.05, 0.8), at(u - 0.05, 0.8)]); c.fillStyle = o.ink('#8fa4b0'); c.fill(); c.strokeStyle = rgba(black, 0.45); c.lineWidth = clamp(o.px * 0.006, 0.5, 7); c.stroke(); } wins(5, 0.5, 0.78)(c, (u, v) => at(0.28 + u * 0.44, v), o); };
    const y1 = deckY - 1, house = join(block(200, 62, 112, pale, { bevel: 5, sides: { front: { d: doors }, back: { d: doors }, left: { d: wins(4, 0.45, 0.78) } } })), H = move(house, { at: [40, y1 + 31, 0] });
    const wing = join(box(74, 7, 156, pale, [-8, y1 + 66, 0]), box(76, 3, 158, orange, [-8, y1 + 63, 0]));
    const bx = (y, x0, x1, z) => [[x0, y, -z], [x1, y, -z], [x1, y, z], [x0, y, z]], bridge = move(hull1([bx(0, -52, 58, 50), bx(18, -56, 58, 52), bx(46, -46, 56, 49), bx(52, -50, 60, 53), bx(58, -46, 56, 49)], (j, i) => pale, { d: (j, i) => j === 1 ? wins(i % 2 ? 4 : 5, 0.1, 0.9) : undefined }), { at: [0, y1 + 69, 0] });
    const roof = y1 + 127, legs = [[-16, -13], [-16, 13], [22, 0]], mast = join(...legs.map(([x, z]) => tube([[x, roof - 1, z], [4, roof + 104, 0]], 3.6, 5, pale)), ...[0.3, 0.6].map(k => tube(legs.map(([x, z]) => [lerp(x, 4, k), roof + 104 * k, z * (1 - k)]), 2.2, 4, pale, { closed: true })), tube([[4, roof + 100, 0], [4, roof + 156, 0]], 3, 5, pale), tube([[4, roof + 122, -34], [4, roof + 122, 34]], 2.4, 4, pale), box(30, 5, 26, pale, [4, roof + 84, 0]), ...sides.map(s => tube([[4, roof + 122, s * 32], [4, roof + 142, s * 32]], 1.4, 4, dark)), move(ball(8, brass, 8, 6), { at: [4, roof + 162, 0] }), move(lathe([[0, 0], [13, 0], [15, 10], [12, 20], [0, 22]], 10, brass), { at: [-34, roof, 0] }));
    const fz = (y, k) => [[78 - 4 * k, y, -25 + 3 * k], [134 - 2 * k, y, -25 + 3 * k], [134 - 2 * k, y, 25 - 3 * k], [78 - 4 * k, y, 25 - 3 * k]].map(p => [p[0] + 14 * k, p[1], p[2]]), dots = (c, at, o) => { if (o.px * DET < 16) return; [RED, YEL, BLU].forEach((col, i) => { const p = at(0.24 + i * 0.26, 0.5), q = at(0.24 + i * 0.26, 0.74); disc(c, p[0], p[1], max(1, hypot(p[0] - q[0], p[1] - q[1])), o.ink(col)); }); };
    const funnel = join(hull1([fz(y1 + 62, 0), fz(y1 + 84, 0.4), fz(y1 + 112, 0.8), fz(y1 + 124, 1)], j => [pale, orange, dark][j], { d: (j, i) => j === 0 ? undefined : j === 1 && i % 2 === 0 ? dots : undefined }), ...sides.map(s => tube([[112, y1 + 118, s * 8], [116, y1 + 140, s * 8]], 6, 6, dark)));
    const boat = s => join(move(ball(1, orange, 12, 7), { at: [0, 0, 0], scale: [40, 15, 15] }), over(box(66, 4, 31, pale, [0, 0, 0], null, { bevel: 1 }), 2), ...[-24, 24].map(x => tube([[x, -46, -s * 4], [x, 14, -s * 12], [x, 24, 0], [x, 12, 0]], 2.6, 5, steel)));
    const gun = join(lathe([[0, 0], [30, 0], [30, 8], [24, 12], [22, 30], [12, 40], [0, 41]], 12, pale), tube([[-14, 24, 0], [-78, 34, 0]], 4.5, 7, dark), tube([[-14, 24, 0], [-44, 29, 0]], 7.5, 7, steel));
    const post = join(lathe([[0, 0], [22, 0], [20, 14], [13, 20], [11, 92], [0, 94]], 10, brass), box(46, 30, 40, orange, [16, 34, 0]), box(18, 8, 44, dark, [16, 52, 0]));
    const J0 = [234, deckY + 76, 0], J1 = [398, 222, 0], jib = (() => { const o = 11, at = (u, dy, z) => add(mid(J0, J1, u), [0, dy * (1 - 0.6 * u), z * (1 - 0.6 * u)]), L = [[0, o], [-o, -o], [o, -o]].map(([z, y]) => tube([at(0, y, z), at(1, y, z)], 3, 4, brass)), n = LITE ? 5 : 8, Z = []; for (let i = 0; i < n; i++) for (const [p, q] of [[[o, 0], [-o, -o]], [[o, 0], [-o, o]]]) Z.push(tube([at(i / n, ...p), at((i + 0.5) / n, ...q), at((i + 1) / n, ...p)], 1.7, 4, brass)); return join(...L, ...Z, move(lathe([[0, -5], [10, -5], [10, 5], [0, 5]], 10, dark), { at: J1, turn: [PI / 2, 0, 0] })); })();
    return { hull, deck: join(deckA, inner), hatch, gun: move(gun, { at: [-196, deckY + 4, 0] }), house: H, wing, bridge, mast, funnel, boats: sides.map(s => move(boat(s), { at: [108, y1 + 56, s * 66] })), post: move(post, { at: [234, deckY - 2, 0] }), jib, cable: J0 };
  });
  const radarBar = lazy(() => join(block(74, 8, 9, mats.paint('#f2f5f6'), { bevel: 1 }), box(70, 3, 10, mats.paint('#ff7a2e'), [0, 0, 0]), box(8, 10, 8, mats.matte('#26303a'), [0, -7, 0])));
  const MASTTOP = [4, deckY + 288, 0];
  function shipItems(items, b, c, P, B, T, place, o = {}) {
    if (!place || without('ship')) return; const R = mul(turn(0, place.yaw, 0), turn(0.022 * sin(T * 1.1), 0, 0.014 * sin(T * 0.83 + 1) + 0.012 * place.speed)), at = add(place.at, [0, 3 * sin(T * 1.3), 0]), W = v => at3(at, R, 1, v), pl = { at, R }, eye = P.pos[1] - at[1];
    items.push({ d: depthKey(P, at) - 40, draw: () => {
      const K = shipParts(), f = M => faces(b, P, M, pl, null, { beams: B }), far = v => depthKey(P, W(v));
      paint(f(K.deck));
      // Rails: posts and two wires, the far side first.
      const railSide = (s, u0, u1) => { const n = LITE ? 9 : 16, tops = [], mids = []; for (let i = 0; i <= n; i++) { const u = lerp(u0, u1, i / n), p = side1(u, 0, s, -2), q = P.proj(W([p[0], p[1], p[2]])), t = P.proj(W([p[0], p[1] + 20, p[2]])); if (!q || !t) return; tops.push(t); mids.push([(q[0] + t[0]) / 2, (q[1] + t[1]) / 2]); const w = 2.2 * P.f / q[2]; if (w > 0.45) line(b, [q, t], rgba('#dfe6ea', 0.85), max(0.6, w)); } const w1 = 1.6 * P.f / tops[0][2]; if (w1 > 0.3) { line(b, tops, rgba('#f2f5f6', 0.9), max(0.6, w1)); line(b, mids, rgba('#f2f5f6', 0.6), max(0.5, w1 * 0.7)); } };
      const eyeL = app([R[0], R[3], R[6], R[1], R[4], R[7], R[2], R[5], R[8]], sub(P.pos, at)), nearS = eyeL[2] > 0 ? 1 : -1; railSide(-nearS, 0.03, 0.98);
      // The stack amidships: whatever is above the eye goes down first, what is below it last.
      const stack = [[deckY + 60, () => f(K.house)], [deckY + 68, () => f(K.wing)], [deckY + 126, () => f(K.bridge)], [1e4, () => [...f(K.mast), ...faces(b, P, radarBar(), { at: W([4, deckY + 214, 0]), R: mul(R, turn(0, T * 2.1, 0)) }, null, { beams: B })]]], mids = () => { const up = stack.filter(q => q[0] <= eye), dn = stack.filter(q => q[0] > eye); /* seen from below, upper storeys first */ const order = [...(eye > deckY + 60 ? up : []), ...(eye > deckY + 60 ? dn : [stack[3], stack[2], stack[1], stack[0]])]; for (const [, g] of order) paint(g()); };
      const groups = [[[-130, 0, 0], () => paint(f(K.hatch))], [[-196, 0, 0], () => paint(f(K.gun))], [[20, 60, 0], mids], [[112, 60, 0], () => paint(f(K.funnel))], [[108, 56, -66], () => paint(f(K.boats[0]))], [[108, 56, 66], () => paint(f(K.boats[1]))], [[234, 40, 0], () => paint(f(K.post))]].map(([v, g]) => ({ d: far(v), draw: g })); paint(groups);
      paint(f(K.hull)); railSide(nearS, 0.03, 0.98); paint(f(K.jib)); { const a = P.proj(W([12, deckY + 240, 0])), z = P.proj(W(HOOK)), e = P.proj(W([234, deckY + 96, 0])); if (a && z && e) { line(b, [a, z], rgba('#20242a', 0.8), max(0.6, 1.6 * P.f / z[2])); line(b, [e, z], rgba('#20242a', 0.8), max(0.6, 1.8 * P.f / z[2])); } }
      // Surf along the waterline.
      const n = 14, q = []; for (let i = 0; i <= n; i++) { const p = side1(i / n, 1, nearS, 2), z = P.proj(W([p[0], 1 + 2.5 * sin(i * 1.7 + T * 2), p[2]])); if (z) q.push(z); } if (q.length > 2) { line(b, q, rgba('#d8f2f4', 0.7), clamp(9 * P.f / q[0][2], 1, 8)); }
    } });
    // The wake: two arms that open behind the bow, churned water astern.
    if (o.speed > 0.05) items.push({ d: depthKey(P, at) + 420, draw: () => { const sp = min(1, o.speed); for (const s of sides) for (const [w0, a] of [[0, 0.5], [46, 0.28], [96, 0.16]]) { const q = []; for (let i = 0; i <= 16; i++) { const u = i / 16, z = P.proj(add(place.at, app(turn(0, place.yaw, 0), [-SHIPL * 0.46 + u * 1500 * sp - w0, 1, s * (8 + u * 420 + 7 * sin(i * 1.3 + T * 3))]))); if (z) q.push(z); } for (let i = 1; i < q.length; i++) line(b, [q[i - 1], q[i]], rgba('#e6f6f8', a * sp * (1 - i / 17)), clamp(26 * P.f / q[i][2], 1, 12) * (0.4 + 0.6 * i / 16)); } for (let i = 0; i < some(50); i++) { const u = frac(noise(i) + T * 0.16), q = P.proj(add(place.at, app(turn(0, place.yaw, 0), [SHIPL * 0.5 + u * 900 * sp, 1, (noise(i + 4) - 0.5) * (110 + 130 * u)]))); if (!q) continue; b.fillStyle = rgba('#e6f6f8', 0.42 * sp * (1 - u)); b.beginPath(); b.ellipse(q[0], q[1], 40 * P.f / q[2] * (0.5 + u), 7 * P.f / q[2] * (0.5 + u), 0, 0, tau); b.fill(); } } });
    if (o.lamp > 0) items.push({ d: depthKey(P, at) - 60, draw: () => spot(c, P, W(MASTTOP), 90, '#ffe6a0', o.lamp) });
    if (o.search > 0) { const sp = W([-34, deckY + 140, 0]), dir = o.aim ? norm(sub(o.aim, sp)) : app(turn(0, place.yaw, 0), norm([-1, -0.05, 0.5 * sin(T * 0.45)])), end = add(sp, dir, o.reach || 1900); items.push({ d: depthKey(P, sp) - 90, draw: () => { cone(c, P, sp, end, 9, 190, '#fff2c8', 0.8 * o.search, T, 12, true); spot(c, P, sp, 90, '#fff6d8', 0.8 * o.search); } }); }
  }

  // ================= The dock: a dry basin in the shore, and the gantry that holds the robot's spine. =================
  // Its own frame: the robot in the middle, the sea in front of it (-z), the rock behind (+z).
  const DAZ = 122 * deg, DOUT = [sin(DAZ), 0, cos(DAZ)], BOTYAW = (() => { let best = 0, k = -9; for (let i = 0; i < 720; i++) { const y = i * deg / 2, d = dot(app(turn(0, y, 0), [0, 0, -1]), DOUT); if (d > k) { k = d; best = y; } } return best; })();
  const DR = turn(0, BOTYAW, 0), RS = 4, DAT = add([0, 0, 0], DOUT, 2960), dockAt = v => at3(DAT, DR, 1, v), BOTPL = { x: DAT[0], y: -585, z: DAT[2], yaw: BOTYAW, scale: RS };
  const bot1 = lazy(() => robotRig(1)), bot2 = lazy(() => robotRig(2)), botLook = lazy(() => robotLook());
  const SEAT = lazy(() => bot2().solve(BOTPL, {}).hips), HIPWELD = () => SEAT().at, PIERY = 104;
  // Lattice painted on a girder: two chords, diagonals and the dark between them.
  const lattice = (n, col = '#5a2410') => (c, at, o) => { if (o.px * DET < 5) return; const w = clamp(o.px * 0.05, 0.7, 7); for (let i = 0; i < n; i++) { const a = i / n, e = (i + 1) / n; shape(c, [at(0.2, a + 0.12 / n), at(0.8, a + 0.12 / n), at(0.2, e - 0.12 / n)]); c.fillStyle = rgba(col, 0.75); c.fill(); shape(c, [at(0.8, a + 0.24 / n), at(0.8, e - 0.05 / n), at(0.28, e - 0.05 / n)]); c.fillStyle = rgba(deep(col, 0.35), 0.75); c.fill(); if (o.px > 30) line(c, [at(0.2, e), at(0.8, a + 0.1 / n)], rgba('#ffd0a0', 0.35), w * 0.4); } };
  const hazard = (c, at, o) => { if (o.px * DET < 30) return; const n = 12; for (let i = 0; i < n; i++) { shape(c, [at((i + 0.1) / n, 0.1), at((i + 0.5) / n, 0.1), at((i + 0.9) / n, 0.9), at((i + 0.5) / n, 0.9)]); c.fillStyle = 'rgba(30,26,24,.8)'; c.fill(); } };
  const girder = (w, h, d, m, at, n, axis = 'y') => { const L = { d: axis === 'y' ? lattice(n) : (c, p, o) => lattice(n)(c, (u, v) => p(v, u), { ...o, px: o.px * h / max(w, d) }) }; return box(w, h, d, m, at, null, { bevel: 2, sides: axis === 'x' ? { front: L, back: L } : axis === 'z' ? { left: L, right: L } : { front: L, back: L, left: L, right: L } }); };
  const dockParts = lazy(() => {
    const steel = mats.paint('#e0762e', { spec: 0.35 }), con = mats.matte('#a8a298', { wrap: 0.3 }), conD = mats.matte('#7f7a76', { wrap: 0.3 }), dark = mats.matte('#2c2c32'), grate = mats.matte('#6a7076'), pale = mats.paint('#e6e2d6'), yel = mats.paint('#f2b632'), iron = ironM(), brass = brassM(), wood = mats.matte('#8a6040');
    // Concrete with its joints, a tide line and weed below it.
    const conc = seed => (c, at, o) => { if (o.px * DET < 30) return; const w = clamp(o.px * 0.003, 0.7, 7); for (let i = 1; i < 8; i++) line(c, [at(i / 8, 0), at(i / 8, 1)], rgba(black, 0.28), w); line(c, [at(0, 0.62), at(1, 0.62)], rgba(black, 0.22), w); shape(c, [at(0, 0), at(1, 0), at(1, 0.24), at(0, 0.3)]); c.fillStyle = 'rgba(40,58,44,.6)'; c.fill(); for (let i = 0; i < 7; i++) { const u = noise(seed + i); shape(c, [at(u, 0.98), at(u + 0.012, 0.98), at(u + 0.007, 0.35)]); c.fillStyle = 'rgba(90,52,30,.35)'; c.fill(); } };
    const topD = (c, at, o) => { if (o.px * DET < 30) return; const w = clamp(o.px * 0.003, 0.7, 7); for (let i = 1; i < 9; i++) line(c, [at(0, i / 9), at(1, i / 9)], rgba(black, 0.22), w); line(c, [at(0.5, 0), at(0.5, 1)], rgba(black, 0.18), w); for (const u of [0.05, 0.95]) line(c, [at(u, 0), at(u, 1)], rgba('#f2b632', 0.75), clamp(o.px * 0.02, 1, 7)); };
    const pier = (x, z0, z1, seed) => { const cd = { d: conc(seed) }, W = 230, L = z1 - z0; return join(box(W, PIERY + 4, L, con, [x, PIERY / 2 - 1, (z0 + z1) / 2], null, { bevel: 5, sides: { front: cd, back: cd, left: cd, right: cd, top: { d: topD } } }), ...Array.from({ length: LITE ? 3 : 5 }, (_, i) => { const z = lerp(z0 + 70, z1 - 90, i / (LITE ? 2 : 4)); return join(...sides.map(s => move(lathe([[9, -7], [26, -7], [26, 7], [9, 7]], 12, dark), { at: [x + s * (W / 2 + 8), 62, z], turn: [0, 0, PI / 2] })), move(lathe([[0, 0], [13, 0], [9, 8], [9, 20], [16, 24], [16, 30], [0, 32]], 9, iron), { at: [x - sign1(x) * 92, PIERY, z + 60] })); })); };
    const piers = sides.map(s => pier(s * 470, -760, 420, s + 5)), back = box(1200, PIERY + 14, 260, conD, [0, PIERY / 2 + 3, 500], null, { bevel: 5, sides: { front: { d: conc(9) }, top: { d: topD } } });
    // The gantry: four lattice legs on trolley feet, tied in pairs, two long top girders that reach out over the ship.
    const GY = 1330, legSet = s => join(...[-150, 190].map(z => join(girder(62, GY - 150, 62, steel, [s * 440, PIERY + 44 + (GY - 150) / 2, z], 11), box(120, 40, 96, yel, [s * 440, PIERY + 24, z], null, { bevel: 4, sides: { front: { d: hazard }, back: { d: hazard } } }))), ...[330, 700, 1040].map(y => girder(38, 34, 280, steel, [s * 440, PIERY + y, 20], 6, 'z')), tube([[s * 440, PIERY + 60, -150], [s * 440, PIERY + 330, 190], [s * 440, PIERY + 700, -150], [s * 440, PIERY + 1040, 190]], 9, 5, steel));
    const legsM = sides.map(legSet), cabin = move(join(box(120, 92, 130, pale, [0, 46, 0], null, { bevel: 4, sides: Object.fromEntries(['front', 'back', 'left', 'right'].map(k => [k, { d: (c, at, o) => { if (o.px * DET < 12) return; shape(c, [at(0.08, 0.36), at(0.92, 0.36), at(0.92, 0.84), at(0.08, 0.84)]); c.fillStyle = fade(c, ...at(0.5, 0.36), ...at(0.5, 0.84), '#ffb458', '#ffe6b0'); c.fill(); for (const u of [0.08, 0.36, 0.64, 0.92]) line(c, [at(u, 0.34), at(u, 0.86)], '#3a3630', clamp(o.px * 0.03, 0.8, 7)); } }])) }), box(136, 10, 146, steel, [0, 97, 0])), { at: [530, PIERY + 716, -20] });
    const top = join(...sides.map(s => girder(54, 74, 1240, steel, [s * 120, PIERY + GY - 60, -330], 22, 'z')), ...[-150, 190].map(z => girder(980, 66, 54, steel, [0, PIERY + GY - 104, z], 18, 'x')), box(300, 40, 40, steel, [0, PIERY + GY - 60, -940], null, { bevel: 3, sides: { front: { d: hazard } } }), ...[-940, -560].map(z => tube([[-120, PIERY + GY - 24, z], [0, PIERY + GY + (z < -900 ? 0 : 170), z < -900 ? -560 : 20], [120, PIERY + GY - 24, z]], 7, 5, steel)), tube([[0, PIERY + GY + 170, 20], [0, PIERY + GY + 0, 280]], 8, 5, steel));
    // Working platforms at three heights: a grating, a rail, and jaws that hold the spine.
    const rail = (x0, x1, z) => join(tube([[x0, 46, z], [x1, 46, z]], 3, 4, yel), tube([[x0, 24, z], [x1, 24, z]], 2, 4, yel), ...[0, 0.33, 0.66, 1].map(u => tube([[lerp(x0, x1, u), 0, z], [lerp(x0, x1, u), 46, z]], 2.6, 4, yel)));
    const deck1 = (s, y, reach) => move(join(box(408 - reach, 12, 190, grate, [s * (408 + reach) / 2, 0, 20], null, { bevel: 1, sides: { top: { d: (c, at, o) => { if (o.px * DET < 30) return; for (let i = 1; i < 14; i++) line(c, [at(i / 14, 0), at(i / 14, 1)], rgba(black, 0.4), clamp(o.px * 0.006, 0.6, 7)); } }, front: { d: hazard } } }), move(rail(s * reach, s * 408, 110), { at: [0, 6, 0] }), move(rail(s * (reach + 30), s * 408, -74), { at: [0, 6, 0] }), box(reach - 34, 26, 40, iron, [s * (reach + 34) / 2, 4, 20]), box(24, 54, 74, iron, [s * 44, 4, 20], null, { bevel: 4 })), { at: [0, y, 0] });
    const decks = sides.map(s => [[PIERY + 520, 110], [PIERY + 800, 92], ...(LITE ? [] : [[PIERY + 1040, 92]])].map(([y, r]) => ({ y, M: deck1(s, y, r) })));
    const low = sides.map(s => move(join(box(150, 14, 220, grate, [s * 325, 0, 10], null, { bevel: 1, sides: { front: { d: hazard } } }), move(rail(s * 250, s * 400, 118), { at: [0, 7, 0] }), box(46, 46, 60, yel, [s * 285, 30, 40]), box(20, 26, 40, dark, [s * 262, 40, 40])), { at: [0, PIERY + 150, 0] }));
    const crates = join(...[[-520, -430, 62], [-470, -350, 46], [520, 300, 66], [-540, 330, 58], [505, -560, 54]].map(([x, z, s1], i) => box(s1, s1, s1, i % 2 ? wood : mats.paint(['#3f6f9a', '#b84a34', '#5a7a4a'][i % 3]), [x, PIERY + s1 / 2, z], [0, i * 0.7, 0], { bevel: 2, sides: { front: { d: details.panel({ inset: 0.1, u: [0.5] }) }, left: { d: details.panel({ inset: 0.1, v: [0.5] }) }, right: { d: details.panel({ inset: 0.1, v: [0.5] }) } } })), ...[[-560, -250], [560, -300], [540, -340]].map(([x, z]) => move(lathe([[0, 0], [22, 0], [26, 18], [26, 42], [22, 60], [0, 60]], 10, mats.paint('#c8482e')), { at: [x, PIERY, z] })));
    const trolley = join(box(280, 26, 110, yel, [0, 0, 0], null, { bevel: 3, sides: { front: { d: hazard } } }), box(110, 60, 80, iron, [0, 34, 0]), ...sides.map(s => move(lathe([[0, -8], [22, -8], [22, 8], [0, 8]], 12, brass), { at: [s * 60, -22, 0], turn: [PI / 2, 0, 0] })));
    const spread = join(box(330, 16, 30, yel, [0, 0, 0], null, { bevel: 2, sides: { front: { d: hazard }, back: { d: hazard } } }), ...sides.map(s => box(14, 74, 26, iron, [s * 150, -40, 0])));
    cabin.near = 5; // its lit windows show from far off, on the light set too
    return { piers, back, legs: legsM, cabin, top, decks, low, crates, trolley, spread };
  });
  const sign1 = x => x < 0 ? -1 : 1, TROLY = PIERY + 1330 - 118;
  // hip: null once it is seated, or { at, R } while it hangs; hz is the trolley's place along its girders (local z).
  function dockItems(items, b, c, P, B, T, S, o = {}) {
    if (without('dock')) return; const K = dockParts(), pl = { at: DAT, R: DR }, put = (M, v, bias = 0) => items.push({ d: depthKey(P, dockAt(v)) + bias, draw: () => paint(faces(b, P, M, pl, null, { beams: B })) });
    if (depthKey(P, DAT) > 9000) return;
    put(K.back, [0, 60, 440], 120); sides.forEach((s, i) => { put(K.piers[i], [s * 470, 60, -170], 330); put(K.legs[i], [s * 440, 700, 20]); put(K.low[i], [s * 325, PIERY + 150, 10], 40); for (const q of K.decks[i]) put(q.M, [s * 220, q.y, 20], P.pos[1] > q.y ? 60 : 30); });
    put(K.top, [0, PIERY + 1300, -200], P.pos[1] > PIERY + 1300 ? -200 : 40); put(K.cabin, [530, PIERY + 740, -20], -20); put(K.crates, [0, PIERY + 40, -40], 100);
    items.push({ d: depthKey(P, dockAt([0, 800, 0])), draw: () => paint((o.hip ? bot1() : bot2()).faces(b, P, BOTPL, {}, null, { beams: B, look: botLook(), lean: seen1, detail: true })) });
    // The hoist: trolley, four falls, and the spreader that holds the part.
    const hz = o.hz ?? -560, tz = dockAt([0, TROLY, hz]); items.push({ d: depthKey(P, tz), draw: () => paint(faces(b, P, K.trolley, { at: tz, R: DR }, null, { beams: B })) });
    if (o.hook) { const h = o.hook, y = h[1] + 86, R = o.hookR || DR, at = [h[0], y, h[2]]; items.push({ d: depthKey(P, at) - 50, draw: () => { for (const [x, z] of [[-60, -14], [60, -14], [-60, 14], [60, 14]]) { const p = P.proj(add(tz, app(DR, [x, -20, z]))), q = P.proj(at3(at, R, 1, [x * 1.6, 8, z])); if (p && q) line(b, [p, q], '#22242a', max(0.8, 3.4 * P.f / q[2])); } paint(faces(b, P, K.spread, { at, R }, null, { beams: B })); } }); }
    // Hoses and cables that hang from the platforms to the spine, and work lamps that burn low in daylight.
    items.push({ d: depthKey(P, dockAt([0, 700, -60])) - 60, draw: () => { [[-1, 520, 480], [1, 520, 560], [-1, 800, 740], [1, 800, 860], [1, 1040, 1000]].forEach(([s, y0, y1], i) => { const q = []; for (let k = 0; k <= 10; k++) { const u = k / 10, z = P.proj(dockAt([s * lerp(200, 30, u), lerp(PIERY + y0, PIERY + y1, u) - 90 * sin(u * PI), lerp(-70, 0, u)])); if (z) q.push(z); } if (q.length > 3) { const w = max(1, 9 * P.f / q[5][2]); line(b, q, '#1c1a20', w); line(b, q.map(p => [p[0] - w * 0.2, p[1] - w * 0.2]), rgba(i % 2 ? '#e8a23c' : '#8a93a0', 0.7), w * 0.35); } }); } });
    const dusk = 0.25 + 0.75 * (1 - rise(S.el, 2, 12)); for (const [x, y, z] of [[-400, PIERY + 640, -190], [400, PIERY + 640, -190], [-400, PIERY + 1010, -190], [400, PIERY + 1010, -190], [-560, PIERY + 150, -700], [560, PIERY + 150, -700]]) { const p = dockAt([x, y, z]); if (y < 300) { const q = P.proj(dockAt([x, PIERY, z])), t = P.proj(p); if (q && t) items.push({ d: depthKey(P, p) - 20, draw: () => line(b, [q, t], '#2c2a30', max(1, 7 * P.f / q[2])) }); } items.push({ d: depthKey(P, p) - 30, draw: () => { const q = P.proj(p); if (!q) return; disc(b, q[0], q[1], max(1.2, 11 * P.f / q[2]), '#fff2cc'); spot(c, P, p, 150, '#ffd08a', 0.6 * dusk); } }); }
  }
  // The quay below the gap in the crater, where the steel ends up: a stone deck with the mould on its hinge at the edge.
  const quayMesh = lazy(() => { const con = mats.matte('#a39a90', { wrap: 0.3 }), dark = mats.matte('#2c2c32'), iron = ironM(), d = (c, at, o) => { courses(3)(c, at, o); if (o.px * DET < 30) return; shape(c, [at(0, 0), at(1, 0), at(1, 0.22), at(0, 0.26)]); c.fillStyle = 'rgba(40,58,44,.6)'; c.fill(); }, n = LITE ? 4 : 6, W = 1320 / n, sd = { d }, t = (c, at, o) => slabs(5)(c, at, o); return join(...Array.from({ length: n }, (_, i) => box(300, 136, W, con, [2470, 64, -660 + W * (i + 0.5)], null, { bevel: 4, sides: { right: sd, front: sd, back: sd, top: { d: t } } })), ...[-560, -330, 330, 560].map(z => move(lathe([[0, 0], [15, 0], [11, 10], [11, 24], [19, 28], [19, 35], [0, 38]], 9, iron), { at: [2590, 132, z] })), ...[-440, 440].map(z => move(lathe([[10, -8], [30, -8], [30, 8], [10, 8]], 12, dark), { at: [2628, 80, z], turn: [0, 0, PI / 2] }))); });

  // ================= Black Magma's machine: an iron hulk with a furnace in its chest, a horned mask and a jaw of spikes. =================
  const yawTo = v => { let best = 0, k = -9; for (let i = 0; i < 720; i++) { const y = i * deg / 2, d = dot(app(turn(0, y, 0), [0, 0, -1]), v); if (d > k) { k = d; best = y; } } return best; };
  const MON = [3330, 0, 60], MS = 1.78, MONYAW = yawTo([-1, 0, 0]), HITREST = [2905, 590, 60];
  // Two irons that take the heat: the body, where the light lands, and the limbs, which warm more slowly.
  const HOTA = mats.metal('#5a5a66', { metal: 0.45, spec: 1 }), HOTB = mats.metal('#4c4c58', { metal: 0.45, spec: 1 }), RUST = mats.metal('#96603e', { metal: 0.3, spec: 0.6 }), EYE = mats.glow('#ff3a22'), MAW = mats.glow('#ff7a24');
  const hotCol = k => k > 0.75 ? tint('#ffc24a', '#fff8dc', (k - 0.75) * 4) : k > 0.4 ? tint('#ee4c14', '#ffc24a', (k - 0.4) / 0.35) : tint('#54504e', '#ee4c14', k / 0.4);
  function heat(m, k, cold, metal = 0.5) { m.c = lin3(k < 0.4 ? tint(cold, '#e2441a', k / 0.4) : hotCol(k)); m.emit = clamp(k * 1.35, 0, 1); m.metal = lerp(metal, 0.08, min(1, k * 1.6)); m.spec = lerp(1, 0.2, min(1, k)); }
  // Plates with worn seams; as the iron heats the seams and the middles of some plates glow first.
  let HK = 0;
  const plating = seed => (c, at, o) => { if (o.px * DET < 16) return; const w = clamp(o.px * 0.014, 0.7, 7), h = clamp(HK * 1.5 - 0.5 * noise(seed + 9), 0, 1); line(c, [at(0.02, 0), at(0.02, 1)], rgba(black, 0.5), w * 1.4); line(c, [at(0, 0.03), at(1, 0.03)], rgba(black, 0.5), w * 1.4); line(c, [at(0.05, 0.03), at(0.05, 0.97)], rgba(white, 0.14), w); if (noise(seed) > 0.45) line(c, [at(0.02, 0.55), at(1, 0.55)], rgba(black, 0.36), w); details.rivets([[0.12, 0.14], [0.88, 0.14], [0.12, 0.88], [0.88, 0.88]], 0.03)(c, at, o); if (h > 0.03) { const m = at(0.5, 0.5), e = at(0.5, 0.95), r = max(4, hypot(m[0] - e[0], m[1] - e[1]) * 1.5), g = c.createRadialGradient(m[0], m[1], 0, m[0], m[1], r), k = h * (0.25 + 0.75 * noise(seed + 5)); g.addColorStop(0, rgba('#ffd860', 0.85 * k)); g.addColorStop(0.5, rgba('#ff7a1e', 0.55 * k)); g.addColorStop(1, rgba('#ff5010', 0)); shape(c, [at(0, 0), at(1, 0), at(1, 1), at(0, 1)]); c.fillStyle = g; c.fill(); line(c, [at(0.02, 1), at(0.02, 0.03), at(1, 0.03)], rgba('#fff0a8', h), w * 2.6); } if (noise(seed + 1) > 0.4) { const u = 0.2 + 0.6 * noise(seed + 2); shape(c, [at(u - 0.05, 0.95), at(u + 0.08, 0.95), at(u + 0.02, 0.2 + 0.4 * noise(seed + 3))]); c.fillStyle = 'rgba(140,72,36,.4)'; c.fill(); } };
  const spike = (r, h, m, at, turn1) => move(lathe0([[r, 0], [r * 0.55, h * 0.55], [0, h]], 6, m), { at, turn: turn1 });
  const monBody = lazy(() => {
    const N = 16, prof = [[180, -60], [236, 40], [272, 170], [286, 290], [268, 400], [206, 486], [120, 520]], P1 = [];
    P1.push(skin(move(lathe(prof, N, HOTA), { scale: [1, 1, 0.84] }), i => plating(i)));
    for (const [y, r] of [[96, 254], [232, 282], [430, 256]]) P1.push(over(skin(move(lathe([[r - 4, 0], [r + 12, 4], [r + 12, 24], [r - 4, 28]], N, RUST, { hard: true }), { at: [0, y, 0], scale: [1, 1, 0.84] }), riv(3)), 10));
    // The furnace: a heavy ring with bars across the fire.
    P1.push(over(move(join(skin(lathe([[84, -8], [128, -4], [128, 26], [92, 34], [84, 34]], 18, RUST, { hard: true }), riv(1)), move(lathe([[0, 0], [90, 0]].reverse(), 18, MAW, {}), { at: [0, 8, 0] }), ...[-54, -18, 18, 54].map(x => box(12, 16, 172 - abs(x) * 0.9, HOTB, [x, 22, 0]))), { at: [0, 292, -232], turn: [-PI / 2, 0, 0] }), 40));
    // The collar and the pads, with spikes.
    P1.push(move(lathe([[190, 0], [214, 14], [196, 62], [150, 70]], 14, HOTB), { at: [0, 466, 0], scale: [1, 1, 0.9] }));
    for (const s of sides) { P1.push(move(skin(ball(148, HOTB, 14, 8), i => plating(i + 7)), { at: [s * 322, 432, 10], scale: [1, 0.78, 1] }), over(skin(move(lathe([[144, 0], [154, 4], [154, 24], [144, 28]], 14, RUST, { hard: true }), { at: [s * 322, 408, 10] }), riv(2)), 8)); for (const [dx, dz, t] of [[0, -70, 0.35], [60, 0, 0], [0, 70, -0.35]]) P1.push(spike(30, 92, RUST, [s * (322 + dx * 0.9), 530 - abs(dz) * 0.32 - dx * 0.35, 10 + dz], [-t, 0, -s * (0.25 + dx * 0.007)])); }
    // Stacks on its back, and a wheel of teeth behind the head.
    for (const [x, h, z] of [[-120, 300, 150], [0, 380, 180], [120, 300, 150]]) P1.push(move(skin(lathe([[46, 0], [40, h - 40], [54, h - 34], [54, h], [38, h], [34, h - 30]], 10, HOTB, { hard: true }), i => plating(i + 3)), { at: [x, 420, z], turn: [-0.16, 0, -x * 0.0014] }));
    const gear = []; for (let i = 0; i < 28; i++) { const a = i / 28 * tau, r = i % 4 < 2 ? 214 : 178; gear.push([cos(a) * r, sin(a) * r]); } P1.push(move(plate0(gear, 34, RUST, { bevel: 4, fan: true }), { at: [0, 600, 76] }));
    return join(...P1);
  });
  // The mask: made corner by corner, brow heavy over two slanted eyes, cheeks that narrow to a snout.
  const monHead = lazy(() => {
    const ringAt = (z, w, h, y, k = 0.6) => [[-w * k, y + h], [w * k, y + h], [w, y + h * 0.45], [w * 0.92, y - h * 0.35], [w * k * 0.9, y - h * 0.7], [-w * k * 0.9, y - h * 0.7], [-w * 0.92, y - h * 0.35], [-w, y + h * 0.45]].map(p => [p[0], p[1], z]);
    const skull = hull1([ringAt(120, 96, 100, 6), ringAt(40, 138, 122, 6), ringAt(-60, 132, 112, 0), ringAt(-140, 92, 74, -14), ringAt(-172, 60, 46, -20)], HOTA, { d: (j, i) => plating(j * 8 + i) });
    const brow = sides.map(s => solid([[s * 6, 44, -176], [s * 142, 92, -78], [s * 148, 62, -80], [s * 6, 12, -186], [s * 8, 58, -120], [s * 120, 104, -40], [s * 128, 74, -30], [s * 8, 20, -110]], [{ v: [0, 1, 2, 3], m: RUST }, { v: [0, 1, 5, 4], m: RUST }, { v: [3, 2, 6, 7], m: RUST }, { v: [1, 5, 6, 2], m: RUST }]));
    const eyes = sides.map(s => over(solid([[s * 26, 6, -176], [s * 112, 46, -112], [s * 118, 18, -110], [s * 40, -16, -170], [s * 60, 10, -60]], [{ v: [0, 1, 2, 3], m: EYE }]), 40));
    const horns = sides.map(s => tube([[s * 112, 66, 20], [s * 196, 96, 10], [s * 250, 176, -14], [s * 236, 282, -60]], t => 40 * (1 - t * 0.9) + 2, 9, RUST));
    const teeth = []; for (let i = 0; i < 7; i++) { const u = i / 6 - 0.5; teeth.push(spike(13, 46 + 14 * (i % 2), mats.metal('#d8cfc0', { metal: 0.3 }), [u * 150, -56, -150 + 90 * u * u * 2], [PI, 0, 0])); }
    const vents = sides.map(s => over(solid([[s * 134, 30, -40], [s * 137, 30, 20], [s * 134, -20, 20], [s * 130, -20, -40], [0, 0, 0]], [{ v: [0, 1, 2, 3], m: HOTB, d: details.vent(0.05, 0.1, 0.95, 0.9, 5, '#ff7a24') }]), 8));
    return join(skull, ...brow, ...eyes, ...horns, ...teeth, ...vents);
  });
  const monJaw = lazy(() => { const z = [[40, 104, 30], [-60, 100, 34], [-150, 62, 28]], M = hull1(z.map(([q, w, h]) => [[-w, 8, q], [w, 8, q], [w * 0.8, -h, q], [-w * 0.8, -h, q]]), HOTB, { d: (j, i) => plating(j + i * 3) }), inside = over(solid([[-90, 10, 20], [90, 10, 20], [56, 10, -140], [-56, 10, -140], [0, -30, 0]], [{ v: [0, 1, 2, 3], m: MAW }]), 4), T1 = []; for (let i = 0; i < 6; i++) { const u = (i + 0.5) / 6 - 0.5; T1.push(spike(12, 40 + 12 * (i % 2), mats.metal('#d8cfc0', { metal: 0.3 }), [u * 128, 6, -146 + 110 * u * u * 2], null)); } return join(M, inside, ...T1); });
  const monArm = lazy(() => join(skin(tube([[0, 10, 0], [0, -150, 4], [0, -300, 0]], t => 74 - 14 * t, 10, HOTB), i => plating(i)), ...[0.35, 0.65].map(u => over(tube([[0, -300 * u, 2], [0, -300 * u - 22, 2]], 80 - 14 * u, 10, RUST), 8)), move(ball(82, RUST, 12, 7), { at: [0, -300, 0] })));
  const monFore = lazy(() => join(skin(tube([[0, 0, 0], [0, -120, 0], [0, -300, 0]], t => 62 + 34 * t, 10, HOTA), i => plating(i + 5)), over(skin(move(lathe([[92, 0], [112, 6], [112, 44], [92, 50]], 12, RUST, { hard: true }), { at: [0, -310, 0] }), riv(2)), 10), ...[-1, 0, 1].map(k => spike(20, 74, RUST, [k * 50, -200 - abs(k) * 20, 84], [1.9, 0, 0])), move(ball(86, HOTB, 10, 6), { at: [0, -330, 0], scale: [1, 0.6, 1] })));
  // One finger: two hinged blades.
  const monClaw = lazy(() => join(plate([[-26, 0], [30, 0], [44, -96], [10, -118], [-22, -80]], 44, HOTB, { bevel: 6 }), move(plate([[-20, 6], [22, 6], [26, -60], [-14, -170], [-22, -70]], 34, RUST, { bevel: 7 }), { at: [22, -104, 0], turn: [0, 0, -0.5] })));
  // Where it is at T: up out of the sea, one arm over the mould, then burning, then back under.
  const M2 = { rise: 69.5, up: 76.5, roar: 77, reach: 79, stop: 82.5, fall: 94, gone: 100 };
  function monsterAt(T) {
    const up = rise(T, M2.rise, M2.up), fall = rise(T, M2.fall, M2.gone), lean = rise(T, M2.roar, M2.reach + 1) * (1 - rise(T, M2.stop, M2.stop + 3)), back = rise(T, M2.stop + 1, 92), y = lerp(-1420, -30, up) + 12 * sin(T * 1.7) * up - 1900 * pow(fall, 1.7);
    const R = mul(turn(0, MONYAW + 0.12 * sin(T * 0.5), 0), turn(-0.3 * lean + 0.2 * back + 0.75 * fall, 0, 0.05 * sin(T * 0.9)));
    return { place: { at: [MON[0] - 190 * lean + 120 * back + 220 * fall, y, MON[2]], R, scale: MS }, reach: rise(T, M2.roar, M2.reach + 1.6) * (1 - rise(T, M2.stop, M2.stop + 2)), shield: rise(T, M2.stop, M2.stop + 2.4) * (1 - 0.6 * rise(T, 90, M2.fall + 1)), roar: hold(T, M2.up - 1, M2.up, M2.roar + 1, M2.reach) + rise(T, 86, 88), burn: rise(T, 81.5, 92), fall, on: T > M2.rise && T < M2.gone + 1, up };
  }
  const monsterHit = T => { const m = monsterAt(clamp(T, M2.up, M2.gone)); return at3(m.place.at, m.place.R, MS, [0, 300, -226]); };
  function monsterItems(items, b, c, P, B, T) {
    const m = monsterAt(T); if (!m.on || without('monster')) return m; const { at, R } = m.place;
    HK = m.burn; heat(HOTA, 0.4 * m.burn, '#5e5e6a'); heat(HOTB, 0.27 * m.burn, '#4e4e5a'); heat(RUST, 0.34 * m.burn, '#96603e', 0.3);
    const parts = [{ M: monBody(), pl: m.place }], hp = at3(at, R, MS, [0, 574, -120]), HR = mul(R, turn(0.16 - 0.3 * m.roar + 0.05 * sin(T * 1.3), 0.14 * sin(T * 0.7), 0.05 * sin(T * 0.9)));
    parts.push({ M: monHead(), pl: { at: hp, R: HR, scale: MS } }, { M: monJaw(), pl: { at: at3(hp, HR, MS, [0, -58, 0]), R: mul(HR, turn(-(0.1 + 0.52 * m.roar), 0, 0)), scale: MS } });
    const nearS = app(R, [1, 0, 0])[2] < 0 ? 1 : -1;
    for (const s of sides) {
      const guard = m.shield * (s === nearS ? 0.32 : 1), lead = s < 0 ? 1 : 0.35, near1 = s === nearS && T > M2.stop, calm = near1 ? rise(T, M2.stop, M2.stop + 2) : 0, sh = at3(at, R, MS, [s * 330, 420, 0]), R1 = mul(R, turn((1 - calm) * (0.35 + 0.95 * m.reach * lead + 0.5 * guard + 0.05 * sin(T * 1.5 + s)) - 0.15 * calm, 0, s * (0.34 - -0.25 * guard + 0.5 * m.fall * (1 - calm)))), el = at3(sh, R1, MS, [0, -300, 0]), R2 = mul(R1, turn((0.75 - 0.6 * calm) - 0.35 * m.reach * lead + 0.95 * guard, 0, -s * 0.2 * guard)), wr = at3(el, R2, MS, [0, -340, 0]), open = 0.2 + 0.5 * m.reach + 0.35 * sin(T * 2 + s) * guard;
      parts.push({ M: monArm(), pl: { at: sh, R: R1, scale: MS } }, { M: monFore(), pl: { at: el, R: R2, scale: MS } });
      for (let k = 0; k < 3; k++) { const a = k * tau / 3 + 0.5; parts.push({ M: monClaw(), pl: { at: at3(wr, R2, MS, [cos(a) * 46, -22, sin(a) * 46]), R: mul(R2, mul(turn(0, -a, 0), turn(0, 0, open))), scale: MS } }); }
    }
    const toEye = norm([P.pos[0] - at[0], 0, P.pos[2] - at[2]]), wl = P.proj(add([at[0], 0, at[2]], toEye, 400));
    items.push({ d: depthKey(P, add(at, [0, 500, 0])), draw: () => {
      b.save(); if (wl) { b.beginPath(); b.rect(-5000, -5000, 10000, wl[1] + 5000); b.clip(); }
      const all = []; for (const p of parts) all.push(...faces(b, P, p.M, p.pl, null, { beams: B })); paint(all);
      // Water pours off it while it climbs.
      const wet = m.up * (1 - rise(T, M2.up + 1, M2.up + 6)); if (wet > 0.02 && T < M2.up + 6) for (let i = 0; i < some(70); i++) { const a = noise(i) * tau, r = 200 + 170 * noise(i + 3), t = frac(T * (0.8 + 0.5 * noise(i + 1)) + noise(i + 2)), p = at3(at, R, MS, [cos(a) * r * 1.35, 480 * (1 - noise(i + 6) * 0.6) - 420 * t * t, sin(a) * r - 60]), q = P.proj(p), z = P.proj(add(p, [0, 150 + 260 * t, 0])); if (q && z && p[1] > 0) { const w = clamp(15 * P.f / q[2], 1, 9); line(b, [q, z], rgba('#cfeaf4', 0.42 * wet * (1 - t * 0.5)), w); line(b, [q, z], rgba(white, 0.5 * wet * (1 - t)), w * 0.35); } }
      b.restore();
      // Surf round its waist.
      if (wl) { const foam = 1 - m.fall; for (let i = 0; i < 26; i++) { const a = i / 26 * tau, q = P.proj([at[0] + cos(a) * 500, 4, at[2] + sin(a) * 440]); if (!q || dot([cos(a), 0, sin(a)], toEye) < -0.1) continue; const r = (60 + 26 * sin(T * 2.3 + i * 1.9)) * P.f / q[2]; b.fillStyle = rgba('#eefafb', 0.7 * foam); b.beginPath(); b.ellipse(q[0], q[1], r, r * 0.3, 0, 0, tau); b.fill(); } } if (wl) for (let j = 0; j < 4; j++) { const u = frac(T * 0.32 + j / 4); space.ringOn(b, P, at[0], at[2], 520 + 420 * u, rgba('#e6f8fa', 0.75 * (1 - u) * (1 - m.fall)), clamp(30 * P.f / wl[2] * (1 - u * 0.6), 1, 16), 2, 36); }
    } });
    // Smoke from the stacks.
    for (let k = 0; k < 3; k++) for (let i = 0; i < (LITE ? 3 : 5); i++) { const t = frac(T * 0.16 + i / 5 + k * 0.13), p = add(at3(at, R, MS, [(k - 1) * 135, 740 + 70 * (k === 1), 215]), [120 * t, 620 * t, 60 * t * sin(k)]), q = P.proj(p); if (q && p[1] > 0) items.push({ d: depthKey(P, p) - 10, draw: () => billow(b, smokes()[i % 2], q[0], q[1], (70 + 240 * t) * P.f / q[2], 0.75 * m.up * (1 - m.fall) * min(1, t * 6) * (1 - t), i + t) }); }
    return m;
  }

  // ================= Things made of steel, light and steam. =================
  function dayLight(P, S, pts = []) {
    const cols = skyCols(S);
    return beams(lamps({ sun: S.el > -4 ? { dir: S.dir[1] < 0.05 ? norm([S.dir[0], 0.05, S.dir[2]]) : S.dir, col: S.col, power: 0.1 + 1.15 * S.power } : null, amb: 0.42 + 0.15 * S.day, sky: cols[1], ground: tint('#2a2420', '#8a6a4c', S.day), rim: cols[3], haze: [cols[3], 2500, 16000, 0.5], points: pts }), P.pos);
  }
  // Sparks: each a short streak along its own way, white hot, then orange, then out.
  function sparks(c, P, from, T, n, o = {}) {
    if ((o.a ?? 1) < 0.02) return;
    lay(c, () => { for (let i = 0; i < n; i++) { const life = (o.life || 1.1) * (0.6 + 0.8 * noise(i + 3)), t = frac(T / life + noise(i)) * life, a = noise(i + 7) * tau, sp = (o.speed || 260) * (0.3 + noise(i + 9)), v = [cos(a) * sp + (o.drift?.[0] || 0), (o.up || 160) * (0.3 + noise(i + 1)), sin(a) * sp + (o.drift?.[2] || 0)], at = u => add(from, [v[0] * u, v[1] * u - 480 * u * u, v[2] * u]), p = at(t); if (p[1] < (o.floor ?? -1e9)) continue; const q = P.proj(p), z = P.proj(at(max(0, t - 0.05))); if (!q || !z) continue; const k = 1 - t / life, r = clamp((o.size || 6) * P.f / q[2] * (0.5 + 0.8 * noise(i + 11)), 0.7, 5); line(c, [z, q], rgba(k > 0.6 ? '#fff6d0' : k > 0.3 ? '#ffbe50' : '#ff6a20', min(1, k * 1.5) * (o.a ?? 1)), r); } });
  }
  function steam(items, b, P, at, T, t0, k, size = 1, n = 14) {
    if (k <= 0.01) return;
    for (let i = 0; i < some(n, 0.6); i++) { const life = 4 + 2 * noise(i), t = frac((T - t0) / life + noise(i + 2)) * life, u = t / life; if (T - t0 < t) continue; const p = add(at, [(noise(i + 4) - 0.5) * 340 * size + 130 * u * sin(i), 40 + 900 * size * u, (noise(i + 6) - 0.5) * 340 * size]), q = P.proj(p); if (!q) continue; items.push({ d: depthKey(P, p) - 50, draw: () => billow(b, steams()[i % 3], q[0], q[1], min(900, (150 + 420 * u) * size * P.f / q[2]), k * 0.72 * sin(min(1, u * 1.1 + 0.04) * PI) ** 0.7, i + u * 0.6) }); }
  }
  function motes(c, P, T, n, col, a) {
    lay(c, () => { for (let i = 0; i < n; i++) { const p = add(P.pos, [(noise(i) - 0.5) * 1600 + 40 * sin(T * 0.3 + i), (noise(i + 2) - 0.5) * 900 + 30 * sin(T * 0.4 + i * 2), 260 + noise(i + 4) * 1500]), v = P.view(p); if (v[2] < 160) continue; const q = P.screen(v); disc(c, q[0], q[1], clamp(4 * P.f / v[2], 0.6, 2.4), rgba(col, a * (0.25 + 0.4 * noise(i + 6)))); } });
  }
  // ---- The anvil that takes the key, and the key itself: x from its middle, y up from the tip of the blade, front at -z. ----
  const KEYH = 545, KS = 0.55, SLOT = FL + 184, outline = pts => pts.map(([x, y]) => [x - 120, KEYH - y]);
  const anvilMesh = lazy(() => { const iron = mats.metal('#5c5a64', { metal: 0.55, spec: 1.2 }), wood = mats.matte('#7a5236'), brass = brassM(), dark = mats.matte('#141216'), stone = mats.matte('#a99c90');
    return join(lathe([[190, 0], [190, 14], [150, 18]], 20, stone, { hard: true }), skin(lathe([[118, 14], [110, 58], [0, 58]], 16, wood, { hard: true }), i => (c, at, o) => { if (o.px * DET < 14) return; for (const u of [0.3, 0.7]) line(c, [at(u, 0), at(u + 0.04, 1)], rgba(black, 0.35), clamp(o.px * 0.03, 0.7, 7)); }), ...[24, 44].map(y => over(tube(Array.from({ length: 16 }, (_, i) => [cos(i / 16 * tau) * 118, y, sin(i / 16 * tau) * 118]), 5, 5, iron, { closed: true }), 8)),
      move(plate([[-74, 0], [74, 0], [64, 20], [36, 32], [34, 60], [84, 82], [92, 122], [-70, 122], [-130, 114], [-176, 104], [-130, 88], [-70, 78], [-36, 58], [-38, 32], [-64, 20]], 104, iron, { bevel: 6 }), { at: [0, 58, 0], turn: [0, PI / 2, 0] }), over(box(66, 8, 116, brass, [0, 183, 0], null, { bevel: 2 }), 30), over(box(18, 3, 78, dark, [0, 188, 0], null, { bevel: 0.5 }), 44)); });
  const keyArt = lazy(() => drawing(root.SentaiKeys.renderKey('sunvulcan', 'after'), 480, 1090));
  const keyMesh = lazy(() => {
    const steel = mats.metal('#c58a62', { metal: 0.5 }), brass = mats.metal('#e8b440', { metal: 0.55 }), dark = mats.metal('#6d6458');
    const bow = outline([[112, 16], [128, 16], [231, 234], [228, 248], [218, 252], [22, 252], [12, 248], [9, 234]]).reverse();
    const blade = outline([[96, 290], [158, 290], [158, 512], [140, 536], [114, 536], [114, 516], [98, 516], [98, 500], [114, 500], [114, 478], [90, 478], [90, 462], [114, 462], [114, 440], [98, 440], [98, 424], [114, 424], [114, 402], [90, 402], [90, 386], [114, 386], [114, 364], [98, 364], [98, 348], [114, 348], [114, 326], [96, 326]]).reverse();
    return join(move(plate0(bow, 26, steel, { bevel: 3.5 }), { at: [0, 0, -13] }), move(block0(40, 60, 16, dark, { bevel: 2 }), { at: [0, 262, 0] }), move(block0(56, 38, 22, steel, { bevel: 3 }), { at: [0, 253, 0] }), move(plate0(blade, 14, brass, { bevel: 1.6, fan: true }), { at: [0, 0, -7] }));
  });
  function drawKey(c, P, k, B, a = 1) {
    paint(faces(c, P, keyMesh(), { at: k.at, R: k.R, scale: k.s }, null, { beams: B, alpha: a }));
    const n = app(k.R, [0, 0, -1]), ahead = dot(n, sub(P.pos, add(k.at, app(k.R, [0, 400 * k.s, 0])))) > 0; if (!ahead) return;
    const p = (u, v) => at3(k.at, k.R, k.s, [(u - 0.5) * 240, lerp(KEYH, 0, v), -13.8]);
    c.save(); c.globalAlpha *= a; sheet(c, P, p, keyArt(), { nu: 3, nv: 6, alpha: true, back: null }); c.restore();
  }
  const keyPoint = (k, x, y) => at3(k.at, k.R, k.s, [x - 120, KEYH - y, -16]); // a point of the key's face, in its drawing's own 240 x 545 box

  // ---- The run of the steel: a launder down from the gallery on trestles, then a stone channel through the gap to the quay. ----
  const RUN = lazy(() => { const p = [[204, 1222, 0]]; for (let i = 1; i <= 4; i++) p.push([lerp(204, 700, i / 4), lerp(1222, FL + 14, pow(i / 4, 0.92)), 0]); for (let x = 900; x <= 2300; x += 200) p.push([x, rampY(x) + 12, 0]); return p; });
  const runLen = lazy(() => { const R = RUN(), l = [0]; for (let i = 1; i < R.length; i++) l.push(l[i - 1] + hypot(...sub(R[i], R[i - 1]))); return l; });
  const runAt = u => { const R = RUN(), l = runLen(), d = clamp(u, 0, 1) * l[l.length - 1]; let i = 0; while (i < l.length - 2 && d > l[i + 1]) i++; return mid(R[i], R[i + 1], (d - l[i]) / (l[i + 1] - l[i])); };
  const troughs = lazy(() => { const iron = ironM(), stone = mats.matte('#6e6266'), stoneL = mats.matte('#8d7f7c'), steel = steelM(), R = RUN(), out = [];
    for (let i = 0; i < R.length - 1; i++) { const a = R[i], z = R[i + 1], hi = i < 4, w = hi ? 30 : 34, h = hi ? 26 : 20, dir = norm(sub(z, a)), n = norm([-dir[1], dir[0], 0]), m = hi ? iron : stone, up = n[1] < 0 ? n.map(x => -x) : n, pr = (p, y, s) => add(add(p, up, y), [0, 0, 1], s), wall = s => solid([pr(a, -14, s * w), pr(z, -14, s * w), pr(z, h, s * w), pr(a, h, s * w), pr(a, -14, s * (w + 16)), pr(z, -14, s * (w + 16)), pr(z, h, s * (w + 16)), pr(a, h, s * (w + 16))], [{ v: [0, 1, 2, 3], m }, { v: [4, 5, 6, 7], m, d: hi ? riv(6, 0.014) : courses(i) }, { v: [3, 2, 6, 7], m: hi ? steel : stoneL, d: slabs(i) }, ...(i ? [] : [{ v: [0, 3, 7, 4], m }])]), bed = solid([pr(a, -6, -w), pr(z, -6, -w), pr(z, -6, w), pr(a, -6, w), pr(a, -24, -w - 16), pr(z, -24, -w - 16), pr(z, -24, w + 16), pr(a, -24, w + 16)], [{ v: [0, 1, 2, 3], m: mats.matte('#2a2228') }, ...(hi ? [{ v: [4, 5, 6, 7], m }] : [])]);
      const legs = []; if (hi && i > 0) { const y0 = a[1] - 30; for (const s of sides) legs.push(tube([[a[0], y0, s * 40], [a[0] + 10, FL, s * 90]], 9, 6, steel)); for (let y = FL + 90; y < y0 - 40; y += 170) { const k = (y0 - y) / (y0 - FL); legs.push(tube([[a[0] + 10 * k, y, -40 - 50 * k], [a[0] + 10 * k, min(y0, y + 130), 40 + 50 * k * 0.6]], 5, 5, steel)); } }
      const l = runLen(), all = l[l.length - 1]; out.push({ mid: mid(a, z, 0.5), base: join(bed, ...legs), wall: [wall(-1), wall(1)], u0: l[i] / all, u1: l[i + 1] / all }); }
    return out; });
  // u0 to u1 of the run is full of steel. Bright in the middle, a dark crust at the edges, slag riding along on it.
  function steelRun(items, b, c, P, B, T, u0, u1, k = 1) {
    if (without('steel')) return; const L = runLen().at(-1), near = P.pos[2] > 0 ? 1 : 0;
    // One stretch at a time: the bed and the far wall, the steel in it, then the near wall over the steel's edge.
    for (const g of troughs()) items.push({ d: depthKey(P, g.mid) - 90, draw: () => {
      const put = M => paint(faces(b, P, M, { at: [0, 0, 0] }, null, { beams: B, detail: true })); put(g.base); put(g.wall[1 - near]);
      const n = max(2, round((g.u1 - g.u0) * (LITE ? 40 : 70)));
      for (let e = 0; e < n; e++) {
        const i = e + round(g.u0 * 900), a = lerp(g.u0, g.u1, e / n), z = lerp(g.u0, g.u1, (e + 1) / n); if (z <= u0 || a >= u1) continue; const ua = max(a, u0), uz = min(z, u1), p = runAt(ua + 1e-6), q = runAt(uz - 1e-6), v = P.view(mid(p, q, 0.5)); if (v[2] < -150) continue; const px = P.f / max(80, v[2]);
        const up = [0, 5, 0], Q = w => [add(add(p, up), [0, 0, 1], -w), add(add(q, up), [0, 0, 1], -w), add(add(q, up), [0, 0, 1], w), add(add(p, up), [0, 0, 1], w)], f1 = 0.5 + 0.5 * sin(ua * L * 0.021 - T * 5.2), f2 = 0.5 + 0.5 * sin(ua * L * 0.013 - T * 3.7 + 2);
        flat(b, P, Q(33), tint('#b8300a', '#e8560f', f1), tint('#b8300a', '#e8560f', f1), 0.8); flat(b, P, Q(24 + 3 * f2), tint('#ff8a1e', '#ffab34', f2)); flat(b, P, Q(13 + 4 * f1), tint('#ffd35c', '#fff0b0', f1)); if (px > 0.25) flat(b, P, Q(4 + 3 * f2), '#fffbe6');
        // Slag, long and thin with the flow.
        for (let s = 0; s < 2; s++) { const r = frac(noise(i * 3 + s) + T * 0.9), z0 = (noise(i * 5 + s + floor(T * 0.9 + noise(i * 3 + s))) - 0.5) * 44, w0 = mid(p, q, r * 0.7), w1 = mid(p, q, r * 0.7 + 0.3); seg(b, P, add(w0, [0, 7, z0]), add(w1, [0, 7, z0 * 0.9]), rgba(s ? '#8a2408' : '#fff6d0', 0.6), max(0.8, (s ? 5 : 3) * px)); }
        lay(c, () => { c.lineCap = 'butt'; seg(c, P, add(p, [0, 12, 0]), add(q, [0, 12, 0]), rgba('#ff7a24', 0.13 * k), min(240, 300 * px)); seg(c, P, add(p, [0, 12, 0]), add(q, [0, 12, 0]), rgba('#ffa040', 0.16 * k), min(120, 130 * px)); });
      }
      put(g.wall[near]);
    } });
  }
  // ---- The mould on its hinge at the edge of the quay, and the hip frame (part 2, as the bay's robot has it) cast in it. ----
  const MX = 2425, HINGE = [2596, 134, 0], RFLAT = [0, -1, 0, 0, 0, -1, 1, 0, 0], HIPV = [0, 0, 0];
  const CAST = { k: 0, v: 0, out: 0 }; // heat, how full, whether the part has left
  const cavity = [[-0.38, -0.055], [-0.12, -0.055], [-0.12, -0.2], [0.12, -0.2], [0.12, -0.055], [0.38, -0.055], [0.38, 0.055], [0.12, 0.055], [0.12, 0.2], [-0.12, 0.2], [-0.12, 0.055], [-0.38, 0.055]];
  const mouldMesh = lazy(() => { const sand = mats.matte('#7d6a5c'), iron = ironM(), brass = brassM(), W = 320, D = 560, H = 104;
    const top = (c, at, o) => { const P2 = cavity.map(([u, v]) => at(0.5 + v * 1.45, 0.5 + u)); if (o.px > 20) for (let i = 0; i < 40; i++) { const p = at(noise(i), noise(i + 9)); disc(c, p[0], p[1], clamp(o.px * 0.004, 0.6, 7), rgba(i % 2 ? black : '#ffe0b8', 0.25)); }
      const gate = [at(0, 0.485), at(0.24, 0.47), at(0.24, 0.53), at(0, 0.515)]; for (const q of [P2, gate]) { shape(c, q); c.fillStyle = '#1c1416'; c.fill(); c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = clamp(o.px * 0.012, 1, 7); c.stroke(); }
      if (CAST.v > 0.01 && !CAST.out) { const m = at(0.5, 0.5), e = at(0.5, 0.9), r = max(8, hypot(m[0] - e[0], m[1] - e[1])), g = c.createRadialGradient(m[0], m[1], 0, m[0], m[1], r * 1.1), k = CAST.k; g.addColorStop(0, tint('#c02a10', '#fffbe4', k)); g.addColorStop(0.5, tint('#a02410', '#ffd060', k)); g.addColorStop(1, tint('#80200e', '#ff8a24', k)); c.save(); shape(c, P2); c.clip(); c.globalAlpha *= min(1, CAST.v * 2); c.fillStyle = g; const s = clamp(CAST.v * 1.2, 0, 1); c.beginPath(); const e1 = at(1, 0.5), rx = hypot(e1[0] - m[0], e1[1] - m[1]); c.ellipse(m[0], m[1], max(1, r * 1.5 * s + rx * 0.4 * s), max(1, r * 1.5 * s), 0, 0, tau); c.fill(); c.restore(); if (CAST.v > 0.2) { shape(c, P2); c.strokeStyle = rgba('#ffd890', 0.7 * CAST.v * k); c.lineWidth = clamp(o.px * 0.008, 1, 7); c.stroke(); } if (CAST.v < 0.98) { shape(c, gate); c.fillStyle = '#ffc650'; c.fill(); } } };
    const sideD = (c, at, o) => { if (o.px * DET < 20) return; for (const v of [0.2, 0.8]) line(c, [at(0, v), at(1, v)], rgba(black, 0.4), clamp(o.px * 0.02, 1, 7)); details.rivets(Array.from({ length: 9 }, (_, i) => [(i + 0.5) / 9, 0.5]), 0.014)(c, at, o); }, sd = { m: iron, d: sideD };
    return join(box(W, H, D, sand, [0, H / 2, 0], null, { bevel: 5, sides: { top: { d: top }, front: sd, back: sd, left: sd, right: sd } }), ...[-200, 200].map(z => over(box(W + 16, H + 10, 26, iron, [0, H / 2, z], null, { bevel: 3, sides: { top: { d: riv(6, 0.012) } } }), 6)), ...sides.map(s => tube([[W / 2 + 6, 6, s * 292], [W / 2 + 6, 6, s * 312]], 20, 9, iron))); });
  const tiltAt = T => 1.02 * rise(T, C2.slab, C2.slab + 2.6) * (1 - rise(T, 108, 114)), mouldPlace = T => { const R = turn(0, 0, -tiltAt(T)); return { at: at3(HINGE, R, 1, [MX - HINGE[0], 0, 0]), R }; };
  const HOT = mats.metal('#ff7a2a', { emit: 1, metal: 0.2, spec: 0.6 }), HIP = lazy(() => { const M = bot2().bones.hips, d = (c, at, o) => { details.panel({ inset: 0.07, a: 0.5 })(c, at, o); details.rivets([[0.12, 0.2], [0.88, 0.2], [0.12, 0.8], [0.88, 0.8]], 0.022)(c, at, o); if (o.px > 60) line(c, [at(0.2, 0.5), at(0.8, 0.5)], 'rgba(40,46,52,.5)', clamp(o.px * 0.012, 1, 5)); }; return { V: M.V, F: M.F.map(f => f.v.length === 4 ? { ...f, d } : f) }; });
  const DIP = [2850, -70, 0];
  function hipAt2(T) {
    const m = mouldPlace(T), t1 = C2.slab + 2.1, t2 = C2.sink, s = rise(T, C2.slab + 1.2, t1), inM = u => at3(m.at, m.R, 1, [lerp(0, 210, u), 96, 0]);
    if (T < t1) return { at: inM(s * s), R: mul(m.R, RFLAT) };
    if (T < t2) { const u = (T - t1) / (t2 - t1), a = inM(1); return { at: [lerp(a[0], DIP[0], u), lerp(a[1], -40, u * u), 0], R: mul(turn(0, 0, -1.02 - 0.7 * u), RFLAT) }; }
    const h = rise(T, C2.haul, C2.aboard), hk = hookOf(shipAt(T)), hang = add(hk, [0, -lerp(300, 118, h), 0]); if (T < C2.haul) return { at: [DIP[0], lerp(-40, -150, rise(T, t2, t2 + 1.4)), 0], R: mul(turn(0, 0, -1.72), RFLAT) };
    return { at: mid([DIP[0], -150, 0], hang, min(1, h * 1.02)), R: turn(0.06 * sin(T * 1.5), PI / 2 + 0.1 * sin(T * 0.8) * (1 - h * 0.5), 0.04 * sin(T * 1.1)) };
  }
  // ---- Where the ship is: [east, north, heading of the bow in degrees from north]. ----
  const YOUT = DAZ / deg, atDock = (x, z) => { const p = dockAt([x, 0, z]); return [p[0], p[2]]; };
  // Its way out at dusk: past the pier heads, then round to the south-west, into the last light.
  const off = (e, n) => [DAT[0] + 1299 + e, DAT[2] + 750 + n];
  const WAY = lazy(() => route([[0, [5600, 3600, 180]], [34, [5380, 1050, 180]], [42, [5330, -620, 180]], [ACT2, [5000, -2400, 200]], [66, [4700, -1500, 330]], [78, [4300, -1050, 340]], [98, [4280, -1000, 340]], [105, [3900, -260, 60]], [109, [3254, 0, 90]], [111.6, [3258, 0, 90]], [ACT3 - 0.02, [3560, -60, 96]], [ACT3, [...atDock(90, -2300), YOUT]], [125, [...atDock(0, -1318), YOUT]], [152, [...atDock(0, -1318), YOUT]], [158.6, [...off(227, -1704), 150]], [163, [...off(330, -2080), 205]], [167, [...off(20, -2240), 258]], [172, [...off(-720, -2260), 270]], [END + 4, [...off(-1700, -2260), 270]]].map(([t, v]) => [t, v])));
  function shipAt(T) {
    const W = WAY(), v = W(T), a = v[2] * deg, d = [sin(a), 0, cos(a)], w = W(T + 0.3), u = W(T - 0.3), cut = abs(T - ACT3) < 0.4 ? 0 : hypot(w[0] - u[0], w[1] - u[1]) / 0.6;
    return { at: [v[0], 0, v[1]], yaw: atan2(d[2], -d[0]), speed: clamp(cut / 200, 0, 1) };
  }
  const hookOf = s => at3(s.at, turn(0, s.yaw, 0), 1, HOOK);
  const cable = (items, b, P, a, z, w = 4) => items.push({ d: depthKey(P, z) - 30, draw: () => { const p = P.proj(a), q = P.proj(z); if (p && q) { line(b, [p, q], '#1e2026', max(0.9, w * P.f / q[2])); for (const s of sides) { const e = P.proj(add(z, [0, -46, s * 90])); if (e) line(b, [q, e], '#1e2026', max(0.7, w * 0.7 * P.f / q[2])); } } } });
  // The hanging part, with slings to its two ends.
  function hipItem(items, b, P, B, hip, look, o = {}) {
    items.push({ d: depthKey(P, hip.at) - (o.bias ?? 40), draw: () => { b.save(); if (o.water) { const q = P.proj([hip.at[0], 0, hip.at[2]]); if (q) { b.beginPath(); b.rect(-5000, -5000, 10000, 5000 + q[1]); b.clip(); } } paint(faces(b, P, HIP(), { at: hip.at, R: hip.R, scale: RS }, null, { beams: B, look, alpha: o.alpha ?? 1 })); b.restore(); if (o.rope) { const h = P.proj(o.rope); if (h) for (const s of sides) { const e = P.proj(at3(hip.at, hip.R, RS, [s * 40, 7, 0])); if (e) line(b, [h, e], '#1e2026', max(0.8, 3.4 * P.f / e[2])); } } } });
  }

  // What lies about on the quay: ingots, crates, barrels, chain, a rack of tongs and ladles, lamps.
  const QUAY = lazy(() => {
    const wood = mats.matte('#8a6040'), rust = mats.paint('#b4552f', { spec: 0.25 }), iron = ironM(), steel = steelM(), brass = brassM(), ingot = mats.metal('#c2c8ce', { metal: 0.6 }), blue = mats.paint('#3f6f9a'), out = [], put = (M, x, z, y = 0) => out.push({ M, at: [x, x > 2325 ? 132 : meshY(hypot(x, z), atan2(x, z)) + 1, z], R: turn(0, y, 0) });
    const crate1 = (s, m = wood) => block(s, s, s, m, { y: 0, bevel: 2, sides: Object.fromEntries(['front', 'back', 'left', 'right', 'top'].map(k => [k, { d: details.panel({ inset: 0.1, v: [0.36, 0.64], a: 0.45 }) }])) }), barrel = lathe([[0, 0], [20, 0], [25, 17], [25, 38], [20, 56], [0, 56]], 12, rust);
    const pile = n => join(...[0, 1, 2].flatMap(l => Array.from({ length: n - l }, (_, i) => move(plate0([[-12, 0], [12, 0], [8, 12], [-8, 12]], 78, ingot, { bevel: 0 }), { at: l % 2 ? [0, l * 12, (i - (n - 1 - l) / 2) * 26] : [(i - (n - 1 - l) / 2) * 26, l * 12, 0], turn: [0, l % 2 ? PI / 2 : 0, 0] }))));
    const coil = join(...[0, 1, 2].map(k => move(tube0(Array.from({ length: 14 }, (_, i) => [cos(i / 14 * tau) * (30 - k * 3), 0, sin(i / 14 * tau) * (30 - k * 3)]), 6, 5, iron, { closed: true }), { at: [0, 6 + k * 10, 0] }))), rack = join(...[-60, 60].map(x => tube([[x, 0, 0], [x, 96, 0]], 5, 6, steel)), tube([[-64, 92, 0], [64, 92, 0]], 4, 6, steel), ...[-40, -14, 14, 40].map((x, i) => join(tube([[x, 92, -4], [x + 3, 14, -12]], 3, 5, iron), move(i % 2 ? ball(11, brass, 8, 5) : box(18, 14, 8, iron, [0, 0, 0]), { at: [x + 3, 14, -12] }))));
    put(pile(5), 2235, -330, 0.4); put(pile(4), 2150, -392, 1.2); put(join(crate1(62), move(crate1(46, blue), { at: [4, 62, 0], turn: [0, 0.5, 0] })), 2395, -430, 0.3); put(crate1(54), 2478, -470, -0.4); put(barrel, 2330, -352); put(barrel, 2374, -340); put(coil, 2512, -300); put(rack, 2262, -196, 0.9);
    put(join(crate1(58, blue), move(crate1(50), { at: [66, 0, 8], turn: [0, 0.2, 0] })), 2300, 400, 0.6); put(barrel, 2400, 372); put(barrel, 2442, 398); put(pile(4), 2170, 372, 0.2); put(coil, 2520, 330); put(crate1(60), 2486, 520, 0.5); put(barrel, 2060, -300); put(crate1(52), 2010, -350, 0.8); put(coil, 2300, -560); put(pile(4), 2440, -590, 0.1); return out;
  });

  // ================= The whole island, for any shot. =================
  function world(b, c, P, S, B, T, X, Y, o = {}) {
    const items = [], cols = skyCols(S), list = MIRRORS(); skyAndSea(b, c, P, X, Y, S, T); shore(b, P, S, T); landItems(items, b, P, S, B, T); if (P.pos[1] > 118) inlayItems(items, b, P, S, o.rays || (() => 0.25));
    const q = [2470, 60, 0]; items.push({ d: depthKey(P, q) + 230, draw: () => paint(faces(b, P, quayMesh(), { at: [0, 0, 0] }, null, { beams: B })) });
    forgeItems(items, b, c, P, S, B, T, o); steelRun(items, b, c, P, B, T, o.u0 || 0, o.u1 || 0);
    items.push({ d: depthKey(P, add(PED, [0, 80, 0])), draw: () => paint(faces(b, P, anvilMesh(), { at: PED }, null, { beams: B })) });
    for (const q of QUAY()) { const at = add(q.at, [0, 26, 0]), v = P.view(at); if (v[2] < -100 || 70 * P.f / max(v[2], 1) < (LITE ? 14 : 7)) continue; items.push({ d: depthKey(P, at) - 24, draw: () => paint(faces(b, P, q.M, { at: q.at, R: q.R }, null, { beams: B })) }); }
    const mp = mouldPlace(T); items.push({ d: depthKey(P, add(mp.at, [0, 50, 0])) - 60, draw: () => paint(faces(b, P, mouldMesh(), mp, null, { beams: B })) });
    mirrorItems(items, b, P, S, T, list, cols); if (o.dock) dockItems(items, b, c, P, B, T, S, o.dock);
    return items;
  }
  const aimAll = (T, S) => { const list = MIRRORS(); for (const m of list) m.st = mirrorState(m, T, S); return { list, focus: clamp(list.reduce((s, m) => s + (m.st.at === FOCUS ? m.st.lit : 0), 0) / list.length, 0, 1), fight: clamp(list.reduce((s, m) => s + (m.st.at !== FOCUS ? m.st.lit : 0), 0) / list.length * 1.6, 0, 1) }; };
  // Which way the sun wheel faces: up at rest, tipped to the camera's side to gather, at the machine, at the dock.
  function wheelAt(T) {
    const rest = [0, 1, 0], sum = norm([-0.42, 1, -0.34]), mon = norm(sub(monsterHit(T), WHEEL)), weld = norm(sub(HIPWELD(), WHEEL)); let n = rest;
    const go = (to, a, z) => { const u = rise(T, a, z); if (u > 0) n = norm(mid(n, to, u)); }; go(sum, 38, 44); go(rest, 57, 62); go(mon, 78, 81.5); go(rest, 96, 102); go(weld, 138.4, 141.2); go(rest, 152, 158); return n;
  }

  // ================= Act 1: first light. The key wakes the forge and the crater turns to meet the sun. =================
  const C1 = { seat: 8.5, turn: 10.4, marks: 13.4, rays: 15, ship: 34.4, up: 41.4 };
  const cam1 = takes([
    [0, [[0, [-1075, 640, -96], [-450, 625, 0], 760, 900], [6, [-1010, 622, -66], [-450, 622, 0], 760, 900], [C1.turn, [-985, 606, -40], [-450, 612, 0], 760, 900], [C1.marks + 0.9, [-830, 640, -440], [-440, 605, 0], 740, 860], [17, [-1180, 1250, -1080], [-160, 560, 0], 700, 700], [21, [-880, 3500, -1020], [70, 300, 0], 640, 640], [25.4, [-480, 3800, -720], [90, 300, 0], 640, 640]]],
    [25.4, [[25.4, [-2330, 1090, 800], [200, 800, 300], 760, 960], [C1.ship, [-2150, 1040, 750], [330, 820, 270], 760, 960]]],
    [C1.ship, [[C1.ship, [4420, 96, -330], [5330, 150, 120], 720, 760], [C1.up, [4480, 110, -520], [5330, 150, -330], 720, 760]]],
    [C1.up, [[C1.up, [-1650, 1160, -950], [0, 1230, 0], 700, 620], [47, [-1090, 1720, -630], [0, 1490, 0], 720, 640], [ACT2, [-680, 1690, -390], [0, 1470, 0], 720, 640]]]
  ]);
  function keyAt(T, from) {
    const slot = [PED[0], SLOT + 2, PED[2]], s = KS, sink = rise(T, 6.2, C1.seat), turnU = rise(T, C1.turn, C1.marks), yaw = PI / 2 + turnU * PI / 2;
    const seated = { at: add(slot, [0, -253 * s * sink + 6 * (1 - sink), 0]), R: turn(0, -yaw + PI, 0), s };
    const u = rise(T, 1.2, 6.2); if (u >= 1 || !from) return seated;
    const P0 = cam1(0.0001), z0 = 700, s0 = from.w / 240 * z0 / P0.f, c0 = unview(P0, [from.x * z0 / P0.f, -from.y * z0 / P0.f, z0]), start = add(c0, [0, -KEYH * 0.5 * s0, 0]);
    const R0 = turn(0, P0.yaw, 0), e = u * u * (3 - 2 * u), Rk = R0.map((v, i) => lerp(v, seated.R[i], e));
    return { at: add(mid(start, seated.at, e), [0, 60 * sin(e * PI), 0]), R: Rk, s: lerp(s0, s, e) };
  }
  function act1(b, c, T, X, Y, o = {}) {
    const S = sunAt(T), P = cam1(T), { list, focus } = aimAll(T, S);
    const marks = [0, 1, 2].map(i => rise(T, C1.marks + i * 0.45, C1.marks + 0.5 + i * 0.45)), rays = rise(T, C1.rays, C1.rays + 1.6), fire = 0.12 + 0.88 * rise(T, C1.marks + 0.3, C1.rays + 0.8);
    const pts = [{ at: [-330, FL + 150, 0], col: '#ff9a50', power: (0.35 + 1.1 * fire) * (1 - 0.7 * S.day), reach: 330 }, { at: [-760, FL + 320, -260], col: '#c8d4ff', power: 0.5 * (1 - S.day), reach: 420 }]; if (focus > 0) pts.push({ at: FOCUS, col: '#fff0c0', power: 0.9 * focus, reach: 380 });
    const B = dayLight(P, S, pts), melt = rise(T, 42, 51), items = world(b, c, P, S, B, T, X, Y, { fire, rays: i => clamp((T - C1.rays - 0.5 - ((i + 6) % 12) * 0.13) / 2.6, 0, 1), focus, melt, level: 0.86, wheel: wheelAt(T) });
    if (T > C1.ship - 9 && T < C1.up + 0.2 || T < 2) shipItems(items, b, c, P, B, T, shipAt(T), { speed: 0.8, lamp: 1, search: 0.9 * (1 - rise(T, 37, 40)) });
    if (T < C1.ship) { const K = keyAt(T, o.from), KB = beams(lamps({ sun: { dir: [-0.6, 0.7, -0.4], col: '#ffe6c0', power: 0.75 + 0.4 * S.power }, amb: 0.55, sky: '#c8d4f0', ground: '#7a4a30' }), P.pos), lid = P.proj([PED[0], SLOT + 5, PED[2]]);
      items.push({ d: depthKey(P, add(PED, [0, 80, 0])) - 60, draw: () => { b.save(); if (T > 6 && lid) { b.beginPath(); b.rect(-5000, -5000, 10000, lid[1] + 5000); b.clip(); } drawKey(b, P, K, KB); b.restore(); } });
      paint(items);
      if (T > C1.marks - 1 && T < 30) { const k = 1 - rise(T, 24, 29); [RED, YEL, BLU].forEach((col, i) => spot(c, P, keyPoint(K, 92 + i * 28, 208), 34, col, 0.9 * marks[i] * k)); if (rays) lay(c, () => { for (let i = 0; i < 12; i++) { const a = i * PI / 6, r2 = i % 2 ? 46 : 54, p1 = P.proj(keyPoint(K, 120 + cos(a) * 34, 146 + sin(a) * 34)), p2 = P.proj(keyPoint(K, 120 + cos(a) * r2, 146 + sin(a) * r2)); if (p1 && p2) line(c, [p1, p2], rgba('#fff0b0', rays * k), max(1.2, 6 * P.f / p1[2])); } }); spot(c, P, keyPoint(K, 120, 146), 84, gold, 0.6 * rays * k); }
      if (T > C1.seat - 0.3 && T < C1.seat + 1.6) sparks(c, P, [PED[0], SLOT + 8, 0], T, some(46), { speed: 210, up: 230, size: 4, life: 0.8, a: hold(T, C1.seat - 0.3, C1.seat, C1.seat + 0.5, C1.seat + 1.6) });
      if (T > C1.marks && T < 22) sparks(c, P, [-250, FL + 90, 0], T, some(40), { speed: 90, up: 300, size: 4, life: 1.5, drift: [-120, 0, 0], a: 0.8 * hold(T, C1.marks, C1.rays, 20, 22) });
    } else paint(items);
    if (T > 25) mirrorBeams(c, P, S, T, list); focusGlow(c, P, focus, S.col);
    if (T > C1.up) { cone(c, P, add(WHEEL, [0, -20, 0]), add(POT, [0, 60, 0]), 170, 60, '#ffdf90', 0.9 * focus, T, 40); sparks(c, P, add(POT, [0, 80, 0]), T, some(60), { speed: 110, up: 230, size: 4.5, a: melt }); }
    motes(c, P, T, some(60), tint(S.col, white, 0.4), 0.3 + 0.3 * S.day);
  }

  // ================= Act 2: the forge. Heat from the sky, a shape cut in the land, the sea to cool it. =================
  const C2 = { tip: 56.6, pour: 58, fill: 65.2, full: 69, slab: 100.6, sink: 103.6, haul: 108.2, aboard: 111.8 };
  const cam2 = takes([
    [ACT2, [[ACT2, [-680, 1690, -390], [0, 1470, 0], 720, 640], [57.4, [-430, 1560, -500], [60, 1400, 0], 720, 640]]],
    [57.4, [[57.4, [640, 1390, -560], [160, 1210, 0], 700, 640], [60, [900, 1130, -640], [340, 960, 0], 700, 640], [62.6, [1290, 500, -400], [1050, 320, 0], 700, 780], [65.4, [2010, 380, -360], [2290, 205, 0], 700, 800], [M2.rise, [2090, 420, -430], [2450, 200, 20], 700, 800]]],
    [M2.rise, [[M2.rise, [1880, 330, -420], [2900, 420, 40], 680, 760], [76.6, [1800, 300, -330], [3050, 600, 50], 680, 720]]],
    [76.6, [[76.6, [2080, 330, 520], [2960, 720, 40], 700, 660], [79.8, [2010, 350, 600], [2900, 640, 40], 700, 660]]],
    [79.8, [[79.8, [-1080, 1420, -980], [2300, 700, 60], 1120, 900], [84.4, [-800, 1330, -860], [2500, 700, 60], 1180, 940]]],
    [84.4, [[84.4, [2140, 600, -1080], [3180, 660, 40], 700, 700], [93.6, [2230, 520, -900], [3230, 660, 40], 700, 700]]],
    [93.6, [[93.6, [2020, 560, -1330], [3250, 470, 40], 680, 800], [C2.slab - 0.4, [1960, 480, -1260], [3250, 380, 40], 680, 800]]],
    [C2.slab - 0.4, [[C2.slab - 0.4, [2700, 450, -640], [2520, 200, 0], 700, 700], [C2.sink, [2980, 270, -640], [2745, 130, 0], 720, 740], [107.6, [3060, 210, -700], [2850, 120, 0], 720, 760]]],
    [107.6, [[107.6, [2990, 170, -820], [2920, 120, 0], 700, 760], [112, [3010, 150, -600], [2960, 130, 0], 700, 700], [ACT3, [3190, 160, -700], [3240, 150, -20], 700, 700]]]
  ]);
  function act2(b, c, T, X, Y) {
    const S = sunAt(T), P = cam2(T), { list, focus, fight } = aimAll(T, S), m0 = monsterAt(T);
    const tip = 0.62 * rise(T, C2.tip, C2.pour) * (1 - rise(T, 66, 69)), flow = rise(T, C2.pour + 0.3, C2.fill), drain = rise(T, C2.fill + 1.4, C2.full + 1), left = 1 - rise(T, C2.pour, C2.fill + 1.6);
    CAST.v = rise(T, C2.fill - 0.2, C2.full); CAST.k = T < C2.slab ? 1 - 0.16 * rise(T, C2.full, C2.slab) : 0.62; CAST.out = T > C2.slab + 1.2;
    const k = T < C2.sink ? 0.66 - 0.06 * rise(T, C2.slab, C2.sink) : 0.6 * (1 - rise(T, C2.sink, C2.sink + 4.6)); heat(HOT, k, '#b4babd'); const hip = hipAt2(T), on = T > C2.slab;
    const pts = [{ at: FOCUS, col: '#fff0c0', power: 0.8 * focus, reach: 380 }]; if (flow > 0 && drain < 1) for (const u of [min(flow, 1), 0.5]) if (u <= flow && u >= drain) pts.push({ at: add(runAt(u), [0, 70, -30]), col: '#ff8a34', power: 1.1, reach: 260 });
    if (CAST.v > 0) pts.push({ at: on ? add(hip.at, [0, 90, 0]) : [MX, 330, 0], col: '#ff9a40', power: (on ? 1.5 * k : 0.9 * CAST.v * CAST.k), reach: 330 }); if (m0.on && m0.burn > 0) pts.push({ at: add(monsterHit(T), [-150, 60, -40]), col: '#ffb060', power: 1.3 * m0.burn * (1 - m0.fall), reach: 420 });
    const B = dayLight(P, S, pts), items = world(b, c, P, S, B, T, X, Y, { fire: 1, rays: () => 0.25, focus: max(focus * (T < 70 ? 1 : 0.8), fight), melt: 1, level: 0.86 * left, tip, wheel: wheelAt(T), u0: drain, u1: flow });
    // The stream from the lip of the crucible into the launder.
    if (T > C2.pour - 0.1 && left > 0.02) items.push({ d: depthKey(P, [200, 1230, 0]) - 60, draw: () => { const R = turn(0, 0, -tip), a = at3(POT, R, 1, [176, 86, 0]), z = [226, 1196, 0], f = rise(T, C2.pour - 0.1, C2.pour + 0.4), q = []; for (let i = 0; i <= 8; i++) { const u = i / 8 * f, p = P.proj([lerp(a[0], z[0], u), lerp(a[1], z[1], u * u), 0]); if (p) q.push(p); } if (q.length > 1) { const w = 40 * P.f / q[0][2] * min(1, left * 3); for (const [col, s] of [['#e8560f', 1], ['#ffab34', 0.72], ['#fff0b0', 0.36]]) line(b, q, col, max(1, w * s)); spot(c, P, z, 190, '#ff8a34', 0.5); } } });
    if (on) { if (T < C2.haul) hipItem(items, b, P, B, hip, { frame: HOT }, { bias: T < C2.slab + 2.1 ? 130 : 60, water: T > C2.sink - 0.5 }); else hipItem(items, b, P, B, hip, { ...botLook(), frame: k > 0.02 ? HOT : botLook().frame }, { water: true, rope: hookOf(shipAt(T)) }); }
    const m = monsterItems(items, b, c, P, B, T);
    if (m.on && m.burn > 0) for (let i = 0; i < 2; i++) steam(items, b, P, add(m.place.at, [-60, 640, (i - 0.5) * 420]), T, 83 + i, m.burn * 0.5 * (1 - m.fall), 0.45, 8);
    // Where the machine and the part go into the sea, the water boils.
    const boom = rise(T, M2.fall + 3.6, M2.fall + 5) * (1 - rise(T, 104, 110)), hiss = rise(T, C2.sink - 0.1, C2.sink + 0.9) * (1 - rise(T, C2.sink + 4.6, C2.sink + 9));
    steam(items, b, P, [MON[0] + 160, 0, MON[2]], T, M2.fall + 3.4, boom, 1.5, 18); steam(items, b, P, [DIP[0], 0, 0], T, C2.sink, hiss, 0.62, 14);
    if (boom > 0) ringsOn(b, P, MON[0] + 160, MON[2], T - M2.fall - 3.4, 1100, boom); if (hiss > 0) ringsOn(b, P, DIP[0], 0, T - C2.sink, 420, hiss); if (T > C2.haul && T < ACT3) ringsOn(b, P, DIP[0], 0, T, 260, 0.6 * (1 - rise(T, 112, 115)));
    splash(items, b, P, [MON[0] + 100, 0, MON[2]], T - M2.fall - 3.2, 900, 620); splash(items, b, P, [DIP[0], 0, 0], T - C2.sink, 330, 200); splash(items, b, P, [MON[0], 0, MON[2]], T - M2.rise - 0.6, 520, 620);
    const s = shipAt(T); shipItems(items, b, c, P, B, T, s, { speed: s.speed, lamp: 0.3, search: hold(T, 71, 73, 82, 84) * 0.7, aim: m.on ? add(m.place.at, [0, 900, 0]) : null });
    paint(items);
    if (flow > 0 && flow < 1) sparks(c, P, add(runAt(flow), [0, 16, 0]), T, some(80), { speed: 170, up: 260, size: 5, floor: 100 }); if (T > C2.pour && left > 0.05) sparks(c, P, [226, 1206, 0], T, some(60), { speed: 150, up: 160, size: 4.5, a: 0.9 });
    if (T > C2.fill && T < C2.full + 3) sparks(c, P, [MX - 40, 245, 0], T, some(80), { speed: 150, up: 330, size: 5, floor: 134, a: hold(T, C2.fill, C2.fill + 0.6, C2.full, C2.full + 3) });
    if (T > C2.fill && !CAST.out) spot(c, P, [MX, 260, 0], 420, '#ff9a3a', 0.36 * CAST.v * CAST.k); if (on && k > 0.02) spot(c, P, add(hip.at, [0, max(0, -hip.at[1]), 0]), T > C2.sink ? 300 : 380, '#ff8a34', 0.6 * k);
    mirrorBeams(c, P, S, T, list, T < 62 ? 1 : 0.9); focusGlow(c, P, focus * left * 0.9, S.col);
    if (T < C2.pour + 3) { cone(c, P, add(WHEEL, [0, -20, 0]), add(POT, [0, 60, 0]), 170, 60, '#ffdf90', 0.9 * focus * (1 - rise(T, C2.tip + 1, C2.pour + 3)), T, 40); sparks(c, P, add(POT, [0, 80, 0]), T, some(60), { speed: 110, up: 230, size: 4.5 }); }
    // The light on the machine: the wheel's own beam, a white-hot place on its chest, metal that runs.
    if (m.on && fight > 0.02) { const hit = add(monsterHit(T), [-30, 0, 0]), f = fight * (1 - m.fall); cone(c, P, WHEEL, hit, 185, 64, S.col, 1.1 * f, T, 60); spot(c, P, hit, 330, '#ffb04a', 0.55 * f); spot(c, P, hit, 120, '#fffbe8', 0.95 * f); sparks(c, P, hit, T, some(150), { speed: 420, up: 330, size: 9, floor: 0, life: 1.4, drift: [-260, 0, 0], a: m.burn * (1 - m.fall) }); if (m.burn > 0.4) lay(c, () => { for (let i = 0; i < some(16); i++) { const t = frac(T * (0.35 + 0.2 * noise(i)) + noise(i + 2)), p = add(hit, [-20 + 50 * noise(i + 3), -60 - 520 * t * t, (noise(i + 4) - 0.5) * 420]), q = P.proj(p), z = P.proj(add(p, [0, 34 + 90 * t, 0])); if (q && z && p[1] > 0) line(c, [z, q], rgba(t < 0.4 ? '#ffe08a' : '#ff7a24', 0.85 * (1 - t) * (m.burn - 0.3)), clamp(13 * P.f / q[2], 1.4, 8)); } }); }
    motes(c, P, T, some(40), tint(S.col, white, 0.5), 0.25);
  }
  const ringsOn = (b, P, x, z, t, r, a) => { const v = P.proj([x, 0, z]); if (!v) return; for (let i = 0; i < 4; i++) { const u = frac(t * 0.22 + i / 4); space.ringOn(b, P, x, z, r * (0.15 + u), rgba('#eafafc', 0.55 * a * (1 - u)), clamp((1 - u) * 11 * P.f / v[2], 0.8, 7), 1, 40); } };
  // Water thrown up in a crown, once, t seconds ago.
  function splash(items, b, P, at, t, h, r) {
    if (t < 0 || t > 3.4) return; const u = t / 3.4;
    for (let i = 0; i < some(26, 0.65); i++) { const a = noise(i) * tau, v = 0.45 + 0.55 * noise(i + 3), y = h * v * (1 - (2 * min(1, t / (1.5 + v)) - 1) ** 2), rr = r * (0.25 + 0.55 * noise(i + 5) + 0.5 * u), p = [at[0] + cos(a) * rr, y, at[2] + sin(a) * rr], q = P.proj(p), z = P.proj([at[0] + cos(a) * rr * 0.86, 0, at[2] + sin(a) * rr * 0.86]); if (!q || !z) continue; const k = P.f / q[2]; items.push({ d: depthKey(P, p) - 120, draw: () => { const w = r * (0.09 + 0.1 * noise(i + 7)) * k, pal = 0.75 * (1 - u); b.beginPath(); b.moveTo(z[0] - w * 1.4, z[1]); b.quadraticCurveTo(q[0] - w * 0.7, (q[1] + z[1]) / 2, q[0], q[1] - w * 0.6); b.quadraticCurveTo(q[0] + w * 0.7, (q[1] + z[1]) / 2, z[0] + w * 1.4, z[1]); b.closePath(); b.fillStyle = fade(b, 0, q[1], 0, z[1] + 1, rgba(white, pal), rgba('#a9d6e6', pal * 0.75), rgba('#5fa8c8', pal * 0.25)); b.fill(); billow(b, steams()[i % 3], q[0], q[1], w * 2.1 * (0.7 + u), 0.9 * (1 - u), i); } }); }
  }

  // ================= Act 3: the dock. The ship brings the part home and the last of the sun welds it on. =================
  const C3 = { hook: 125.4, lift: 126.4, in: 131.4, set: 138, weld: 142.4, cool: 151, lamp: 159, out: 160.6 };
  const DK = (v, w) => [dockAt(v), dockAt(w)], az = (a, r, y) => [DAT[0] + sin(a * deg) * r, y, DAT[2] + cos(a * deg) * r];
  const cam3 = takes([
    [ACT3, [[ACT3, ...DK([1250, 330, -2500], [-40, 470, -500]), 680, 800], [124.6, ...DK([1020, 400, -2080], [0, 520, -420]), 680, 780]]],
    [124.6, [[124.6, ...DK([520, 270, -1330], [0, 200, -860]), 740, 660], [128.6, ...DK([480, 330, -1140], [0, 250, -640]), 740, 640], [C3.in, ...DK([420, 330, -760], [0, 290, -160]), 740, 640]]],
    [C3.in, [[C3.in, ...DK([-230, 200, -660], [0, 330, 0]), 700, 760], [C3.set + 0.8, ...DK([-160, 300, -560], [0, 410, 0]), 700, 780]]],
    [C3.set + 0.8, [[C3.set + 0.8, [-560, 1990, 1080], [560, 1330, -330], 700, 560], [C3.weld + 0.6, [-420, 1960, 1130], [900, 1150, -560], 700, 560]]],
    [C3.weld + 0.6, [[C3.weld + 0.6, ...DK([330, 330, -700], [0, 420, 0]), 700, 620], [C3.cool + 0.4, ...DK([210, 350, -560], [0, 400, 0]), 700, 640]]],
    [C3.cool + 0.4, [[C3.cool + 0.4, [-330, 1230, 1960], [40, 760, 0], 700, 600], [C3.out, [-250, 1130, 1800], [20, 780, 0], 700, 600]]],
    [C3.out, [[C3.out, az(62, 1760, 230), az(148, 420, 560), 700, 620], [END, az(60, 1500, 215), az(148, 420, 560), 700, 620]]]
  ]);
  function hipAt3(T) {
    const s = shipAt(T), h = hookOf(s), seat = SEAT(), u = rise(T, C3.lift, C3.in + 1), a = add(h, [0, -118, 0]), hz = lerp(-918, 0, u), y = lerp(a[1], 236, rise(T, C3.lift, C3.in)), w = dockAt([0, 0, hz]); if (T < C3.lift) return { at: a, R: mul(DR, turn(0.05 * sin(T * 1.4), 0.05 * sin(T * 0.7), 0)), hz: -918, ship: true };
    const up = rise(T, C3.in + 1.2, C3.set), sw = (1 - rise(T, C3.in, C3.set - 1)) * 0.05; return { at: [lerp(a[0], w[0], rise(T, C3.lift, C3.lift + 0.8)), lerp(y, seat.at[1], up), lerp(a[2], w[2], rise(T, C3.lift, C3.lift + 0.8))], R: mul(DR, turn(sw * sin(T * 1.5), sw * sin(T), 0)), hz, done: T >= C3.set };
  }
  function act3(b, c, T, X, Y) {
    const S = sunAt(T), P = cam3(T), { list, focus } = aimAll(T, S), hip = hipAt3(T), s = shipAt(T), lamp = rise(T, C3.lamp, C3.lamp + 1.8);
    const beam = focus * hold(T, C3.weld - 1.6, C3.weld - 0.3, C3.cool - 0.6, C3.cool + 1), k = 0.5 * rise(T, C3.weld + 0.4, C3.weld + 4.4) * (1 - rise(T, C3.cool - 0.4, C3.cool + 6)), w = HIPWELD(), ember = 0.6 * (1 - rise(T, 158, 168)) * rise(T, C3.cool, C3.cool + 1);
    const pts = [{ at: FOCUS, col: '#fff0c0', power: 0.7 * focus, reach: 380 }]; if (k > 0.01) pts.push({ at: at3(w, DR, 1, [0, 90, -170]), col: '#ffb060', power: 0.55 * k, reach: 200 }); if (lamp) pts.push({ at: at3(s.at, turn(0, s.yaw, 0), 1, MASTTOP), col: '#ffe6a0', power: 0.5 * lamp, reach: 300 }, { at: dockAt([0, 760, -260]), col: '#ffc070', power: 0.7 * lamp, reach: 520 });
    CAST.v = 0; const taken = rise(T, C3.hook, C3.lift), B = dayLight(P, S, pts), trolley = T < C3.set ? hip.hz : lerp(0, -560, rise(T, C3.set + 1, C3.weld)), spreadY = hip.ship ? lerp(560, 0, taken) : T > C3.set ? 700 * rise(T, C3.set, C3.set + 1) : 0, hk = T < C3.hook ? dockAt([0, 640, -918]) : T < C3.set + 1 ? add(hip.at, [0, spreadY, 0]) : null;
    const items = world(b, c, P, S, B, T, X, Y, { fire: 1, rays: i => 0.25 + 0.75 * hold(T, C3.weld - 3, C3.weld, C3.cool + 1, C3.cool + 5), focus: max(focus * 0.9, ember), melt: 0.3, level: 0.1, wheel: wheelAt(T), dock: { hip: hip.done ? null : hip, hz: trolley, hook: hk && [hk[0], hk[1] - 10, hk[2]], hookR: hip.R } });
    if (!hip.done) hipItem(items, b, P, B, hip, botLook(), { rope: hip.ship ? hookOf(s) : null, bias: 30 });
    else hipItem(items, b, P, B, SEAT(), botLook(), { bias: 50 }); if (hip.done && k > 0.01) { heat(HOT, k, '#b4babd'); hipItem(items, b, P, B, SEAT(), { frame: HOT }, { alpha: min(1, k * 2.4), bias: 60 }); }
    if (T > C3.weld + 1 && T < C3.cool + 7) steam(items, b, P, dockAt([0, 0, -40]), T, C3.weld + 1, 0.18 * hold(T, C3.weld + 1, C3.weld + 4, C3.cool, C3.cool + 6), 0.42, 9);
    shipItems(items, b, c, P, B, T, s, { speed: s.speed, lamp: 0.25 + 0.75 * lamp, search: 0.9 * lamp });
    paint(items);
    mirrorBeams(c, P, S, T, list, 0.9); focusGlow(c, P, focus, S.col);
    if (beam > 0.01) { const aim1 = at3(w, DR, 1, [0, 44, 40]); cone(c, P, WHEEL, aim1, 190, 30, tint(S.col, white, 0.15), 1.05 * beam, T, 70); spot(c, P, aim1, 260, '#ffb45a', 0.55 * k + 0.2 * beam); spot(c, P, aim1, 80, '#fffbea', 0.9 * beam); }
    // The seams run bright where the frame meets the spine, and shed their sparks into the basin.
    if (k > 0.03) { lay(c, () => { for (const [a1, z1] of [[[-15, 15, -15], [15, 15, -15]], [[-15, 15, -15], [-15, -10, -15]], [[15, 15, -15], [15, -10, -15]]]) { const p = P.proj(at3(w, DR, RS, a1)), q = P.proj(at3(w, DR, RS, z1)); if (p && q) { const wd = P.f / q[2]; line(c, [p, q], rgba('#ff9a3c', 0.8 * k), max(2, 14 * wd)); line(c, [p, q], rgba('#fff6d8', min(1, 1.3 * k)), max(1, 5 * wd)); } } }); for (const x of [-60, 0, 60]) sparks(c, P, at3(w, DR, 1, [x, 40, -60]), T + x, some(60), { speed: 200, up: 150, size: 6, floor: 0, life: 1.3, a: min(1, k * 1.6) }); }
    motes(c, P, T, some(40), tint(S.col, white, 0.4), 0.25);
  }

  // ================= The three acts on the page. =================
  // Shots melt into each other: the last picture before a change is kept and fades off over the next one, so nothing blinks.
  const CUTS = [25.4, C1.ship, C1.up, ACT2 + 5.4, M2.rise, 76.6, 79.8, 84.4, 93.6, C2.slab - 0.4, 107.6, ACT3, 124.6, C3.in, C3.set + 0.8, C3.weld + 0.6, C3.cool + 0.4, C3.out], last1 = { T: -9, pic: null };
  function melt(b, c, T) {
    for (const t0 of CUTS) {
      if (T < t0 && T > t0 - 0.24) { const p = last1.pic ||= document.createElement('canvas'), cv = b.canvas; if (p.width !== cv.width || p.height !== cv.height) { p.width = cv.width; p.height = cv.height; } const g = p.getContext('2d'); if (!g) return; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, p.width, p.height); g.drawImage(b.canvas, 0, 0); g.drawImage(c.canvas, 0, 0); last1.T = T; return; }
      const w = t0 === 25.4 ? 1.1 : t0 === ACT3 ? 0.9 : 0.6; if (T >= t0 && T < t0 + w && last1.pic && t0 - last1.T < 0.4 && T > last1.T) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1 - rise(T, t0, t0 + w); c.drawImage(last1.pic, 0, 0); c.restore(); }
    }
  }
  function frameAt(b, c, T, X, Y, o = {}) {
    vX = X; vY = Y; seen1 = { x0: -X - 2, y0: -Y - 2, x1: X + 2, y1: Y + 2, px: b.getTransform().a, grain: LITE ? 2 : 1 };
    if (T < ACT2) act1(b, c, T, X, Y, o); else if (T < ACT3) act2(b, c, T, X, Y); else act3(b, c, T, X, Y);
    melt(b, c, T);
  }

  // A frame that throws is skipped, not the act; the canvases keep their scale.
  function play(sc1, ms, t0, rate, frame, end) {
    let told = false; return sc1.shoot(ms, (b, c, t) => { b.save(); c.save(); try { frame(b, c, t0 + t * rate); } catch (e) { for (const x of [b, c]) { for (let i = 0; i < 64; i++) x.restore(); x.save(); } if (!told) { told = true; root.console?.warn?.('Sun Vulcan: skipped a frame', e); } return; } b.restore(); c.restore(); const T = t0 + t * rate; root.SentaiKeyTurnKit.canvas.cover(T > 1.1 && T < END - 1.6); }, end);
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
  const FIRST = [() => keyArt(), () => keyMesh(), () => waveTile(), () => CLOUDS(), () => landMesh(), () => landBits(), () => rockMesh(), () => ROCKS(), () => PINES(), () => leaf(), () => TUFTS(), () => towerMesh(), () => wheelMesh(), () => potMesh(), () => YARD(), () => cartMesh(), () => cartLoad(), () => MIRRORS(), () => RAYS(), () => anvilMesh(), () => troughs(), () => quayMesh(), () => QUAY(), () => mouldMesh(), () => SEAT(), () => shipParts(), () => radarBar()];
  const READY = [...FIRST, () => glitterTile(), () => HIP(), () => steams(), () => smokes(), () => monBody(), () => monHead(), () => monJaw(), () => monArm(), () => monFore(), () => monClaw(), () => dockParts(), () => bot1(), () => bot2()];
  let done1 = 0; const prepare = () => { if (done1 < READY.length) { const f = READY[done1++]; try { f(); } catch { /* it is made again where it is used */ } } };
  /*TEST*/
  // Act 1: the key leaves the page and goes into the forge's pedestal.
  async function charge({ rotor }) {
    while (done1 < FIRST.length) prepare();
    const sc1 = theatre(), { X, Y, k } = sc1, r = rotor.getBoundingClientRect(), from = { x: (r.left + r.width / 2) / k - X, y: (r.top + r.height / 2) / k - Y, w: r.width / k }; let last;
    await play(sc1, ACT2 * 1000, 0, 1, (b, c, T) => { last = [b, c]; if (T > 1.2) prepare(); frameAt(b, c, T, X, Y, { from }); veil(b, c, T, X, Y); }).finished;
    if (last) keep(...last);
  }
  // Act 2: the forge. The part on the page waits; the part in the picture is that part.
  function trail({ pieces, duration }) {
    const sc1 = theatre(), { X, Y } = sc1; for (const p of pieces) p.style.visibility = 'hidden'; let first = true, last;
    const job = play(sc1, duration, ACT2, (ACT3 - ACT2) * 1000 / duration, (b, c, T) => { last = [b, c]; if (first) { first = false; release(); } prepare(); frameAt(b, c, T, X, Y); }, () => { for (const p of pieces) p.style.visibility = ''; });
    return () => { if (last) try { keep(...last); } catch { /* the stage has already gone */ } job.stop(); };
  }
  // Act 3: the dock, the weld, the night.
  async function arrive() {
    const sc1 = theatre(), { X, Y } = sc1; let first = true;
    await play(sc1, (END - ACT3) * 1000, ACT3, 1, (b, c, T) => { if (first) { first = false; release(); } prepare(); frameAt(b, c, T, X, Y); veil(b, c, T, X, Y); }).finished;
  }
  const flight = { duration: (ACT3 - ACT2) * 1000, wake: false, trail, land: arrive };
  themes.sunvulcan = {
    models: LITE ? 'light' : 'full', // which set this device got, for the readouts
    bench: { covers: true, moments: [19, 30, 62, 88, 128, 156], layers: { mirrors: [19, 30, 156], water: [30, 88, 128], monster: [88], dock: [128, 156] }, ready: () => { while (done1 < READY.length) prepare(); } },
    get charge() { return reduced() ? undefined : charge; },
    get flight() { return reduced() ? undefined : flight; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
