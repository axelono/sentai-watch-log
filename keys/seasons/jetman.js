// Jetman — Catch Me
// ChatGPT's film, rebuilt by Claude on the modelled kit. We are the red pilot: the season key starts the jet, five birds
// fly as one, something tears the sky and shoots us down, and the team we lost sight of comes back to catch us. The only
// shot from outside is the fall. The last beat is the red feather that settles in the glove.
// One clock T runs through the three acts. The cockpit is measured in centimetres from the pilot's eye (x right, y up,
// z ahead) and the world in metres (x east, y up, z north).
(function (root) {
  'use strict';
  const { themes, pageLayer, svgEl, lerp, clamp, mix: tint } = root.SentaiKeyTurnKit;
  const { tau, rise, gate, noise, line, poly, disc, fade, glow, theatre, frac, rgba, light, deep, space, model, soft, lightSet, cover } = root.SentaiKeyTurnKit.canvas;
  const { camera, depthKey } = space;
  const { mats, mat, lamps, lathe: lathe0, ball: ball0, tube: tube0, plate: plate0, block: block0, surface, loft, join, move, mirror, over, faces: facesOf, paint, beams, vec, texture, drawing, sheet, robotRig, robotLook, robotAt, solidsOf, robot, figure, fbm, details, css, turn } = model;
  const { sin, cos, tan, PI, min, max, floor, ceil, hypot, abs, sqrt, atan2, asin, sign, pow, round } = Math;
  const { add, sub, dot, cross, norm, mix: mid, app, mul } = vec;
  const white = '#ffffff', black = '#000000', sides = [-1, 1], zero = [0, 0, 0];
  const LITE = lightSet(), less = (n, least, k = 0.6) => LITE ? min(n, max(least, round(n * k))) : n, bare = o => LITE ? { ...o, bevel: 0 } : o;
  // Every body, tube, ball and box passes through here once, so the phone's light set is the same film with fewer faces.
  const tube = (pts, r, n, m, o) => tube0(pts, r, less(n, 4, 0.65), m, o), ball = (r, m, n = 12, rows = 7) => ball0(r, m, less(n, 6), less(rows, 4)), lathe = (p, n, m, o) => lathe0(p, less(n, 6), m, o);
  const plate = (p, h, m, o) => plate0(p, h, m, bare(o)), block = (w, h, d, m, o) => block0(w, h, d, m, bare(o));
  const at = (M, x, y, z, a = 0, b = 0, r = 0, s = 1) => move(M, { at: [x, y, z], turn: [a, b, r], scale: s });
  const box = (x, y, z, w, h, d, m, bevel = 0, more) => move(block(w, h, d, m, { bevel, ...more }), { at: [x, y - h / 2, z] }); // by its middle
  const lazy = f => { let v; return () => v ||= f(); };
  const without = name => !!root.SentaiKeyOff?.has(name);
  // The part of the stage that will be seen, in stage units (and canvas pixels per unit).
  let seen1 = { x0: -800, y0: -500, x1: 800, y1: 500, px: 1 }, SX = 800, SY = 500;
  const wide = () => SX > SY * 1.05;
  const faces = (c, P, M, pl, L, o) => facesOf(c, P, M, pl, L, { ...o, lean: seen1 });
  const put = (items, c, P, M, place, B, o = {}) => { const d = depthKey(P, o.from || place.at) - (o.bias || 0); items.push({ d, draw: () => paint(faces(c, P, M, place, null, { beams: B, ...o })) }); };
  const lay = (c, f, mode = 'lighter') => { c.save(); c.globalCompositeOperation = mode; f(); c.restore(); };
  const alpha = (c, a, f) => { if (a <= 0.003) return; c.save(); c.globalAlpha *= min(1, a); f(); c.restore(); };
  const spot = (c, P, p, r, col, a) => { if (a <= 0.004) return; const q = P.proj(p); if (q && q[2] > r * 0.12) glow(c, q[0], q[1], min(2600, r * P.f / q[2]), col, min(1, a)); };

  // ---- Values over time. keys [[t, value], ...]: smooth all the way, still before the first and after the last. ----
  function route(keys) {
    const vecs = Array.isArray(keys[0][1]), K = vecs ? keys : keys.map(([t, v]) => [t, [v]]), n = K.length;
    const f = t => {
      if (t <= K[0][0]) return K[0][1]; if (t >= K[n - 1][0]) return K[n - 1][1];
      let i = 0; while (t > K[i + 1][0]) i++;
      const [t1, b] = K[i], [t2, d] = K[i + 1], [t0, a] = K[i - 1] || [2 * t1 - t2, b], [t3, e] = K[i + 2] || [2 * t2 - t1, d], h = t2 - t1, u = (t - t1) / h, u2 = u * u, u3 = u2 * u;
      return b.map((v, k) => { // a slope of nought at every top and bottom, so nothing overshoots its key
        const s0 = (v - a[k]) / (t1 - t0 || 1), s1 = (d[k] - v) / h, s2 = (e[k] - d[k]) / (t3 - t2 || 1), sl = (p, q) => p * q <= 0 ? 0 : 2 * p * q / (p + q);
        return (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * h * (i ? sl(s0, s1) : 0) + (3 * u2 - 2 * u3) * d[k] + (u3 - u2) * h * (i < n - 2 ? sl(s1, s2) : 0);
      });
    };
    return vecs ? f : t => f(t)[0];
  }
  const swell = (t, a, w) => { const u = (t - a) / w; return u > 0 && u < 1 ? sin(u * PI) : 0; };
  const wander = (t, k) => { const i = floor(t), u = t - i; return lerp(noise(i + k), noise(i + 1 + k), u * u * (3 - 2 * u)); };
  const shake = (t, a, f = 1) => a <= 0 ? zero : [a * (wander(t * 12 * f, 0) - 0.5) + a * 0.7 * sin(t * 31 * f), a * 0.8 * sin(t * 37 * f + 1.3) + a * 0.5 * (wander(t * 12 * f, 40) - 0.5), a * 0.6 * sin(t * 27 * f + 2)];

  // ---- Attitudes. basis(yaw, pitch, bank): columns right, up, ahead; a positive bank lifts the right wing. ----
  function basis(yaw = 0, pitch = 0, bank = 0) {
    const cp = cos(pitch), f = [sin(yaw) * cp, sin(pitch), cos(yaw) * cp], r0 = [cos(yaw), 0, -sin(yaw)], u0 = cross(f, r0), a = cos(bank), b = sin(bank), r = add([r0[0] * a, 0, r0[2] * a], u0, b), u = add([u0[0] * a, u0[1] * a, u0[2] * a], r0, -b);
    return [r[0], u[0], f[0], r[1], u[1], f[1], r[2], u[2], f[2]];
  }
  const flip = R => [R[0], R[3], R[6], R[1], R[4], R[7], R[2], R[5], R[8]];
  // A camera with any attitude: the kit's camera has no roll, so the scene is drawn on a turned canvas (P.spin).
  function eye(pos, R, f, near) {
    const F = [R[2], R[5], R[8]], pitch = asin(clamp(F[1], -1, 1)), yaw = atan2(F[0], F[2]), r0 = [cos(yaw), 0, -sin(yaw)], u0 = cross(F, r0), Rt = [R[0], R[3], R[6]], P = camera(pos, yaw, pitch, 0, { f, near });
    P.spin = atan2(dot(Rt, u0), dot(Rt, r0)); P.R = R; return P;
  }
  // Draw f on the turned canvas, with the seen box widened to cover the turned window.
  function turned(c, spin, f) {
    const old = seen1, a = abs(cos(spin)), b = abs(sin(spin)), w = SX * a + SY * b, h = SX * b + SY * a;
    seen1 = { ...old, x0: -w, x1: w, y0: -h, y1: h }; c.save(); c.rotate(spin); try { f(w, h); } finally { c.restore(); seen1 = old; }
  }
  // Facing along a direction, wings level.
  const along = (d, bank = 0) => basis(atan2(d[0], d[2]), atan2(d[1], hypot(d[0], d[2])), bank);
  const within = (p, q, R, s = 1) => { const k = p.scale || 1; return { at: add(p.at, app(p.R, q), k), R: R ? mul(p.R, R) : p.R, scale: k * s }; };
  const pointOf = (p, q) => add(p.at, app(p.R, q), p.scale || 1);

  // ---- Sky. Each hour is a list of colours by height above the horizon, in degrees. ----
  const HOURS = {
    dawn: { sky: [[-6, '#9fb4bd'], [0, '#ffe3bd'], [5, '#f8cda6'], [14, '#a9c4d8'], [34, '#4f8fc4'], [90, '#1b4f92']], hi: '#fff2dc', mid: '#d5c6c6', lo: '#6f84a4', haze: '#d9cfc0', sun: '#ffe2ae' },
    noon: { sky: [[-6, '#b9d6e6'], [0, '#e6f2f4'], [6, '#b4dcf0'], [18, '#66b1e2'], [42, '#2a78c8'], [90, '#0f478f']], hi: '#ffffff', mid: '#dbe7f2', lo: '#7d9cc0', haze: '#c5dcea', sun: '#fff3d4' },
    storm: { sky: [[-6, '#3b4756'], [0, '#5c6a78'], [8, '#46525f'], [24, '#2a333f'], [50, '#171e29'], [90, '#0c1119']], hi: '#93a3b3', mid: '#4d5a69', lo: '#1b222d', haze: '#4a5765', sun: '#b9c8da' },
    gold: { sky: [[-6, '#d59a80'], [0, '#ffd9a0'], [6, '#ffbd84'], [18, '#d997a0'], [40, '#6f7fb8'], [90, '#263f86']], hi: '#fff0cf', mid: '#f1b795', lo: '#7d6a93', haze: '#eebf9c', sun: '#ffdc94' },
    dusk: { sky: [[-6, '#a35d63'], [0, '#ffbe78'], [5, '#ff9563'], [15, '#d9657a'], [34, '#7a4a8c'], [90, '#231f52']], hi: '#ffd2a0', mid: '#d97f80', lo: '#5a3c70', haze: '#d9857a', sun: '#ffc072' }
  };
  const DEGS = [-6, 0, 3, 7, 14, 24, 40, 60, 90];
  const colAt = (S, d) => { let i = 0; while (i < S.length - 2 && d > S[i + 1][0]) i++; return tint(S[i][1], S[i + 1][1], clamp((d - S[i][0]) / (S[i + 1][0] - S[i][0]), 0, 1)); };
  // hour('noon', 'storm', u): one hour or a blend of two, as { sky, hi, mid, lo, haze, sun }.
  const hourOf = new Map();
  function hour(a, b = a, u = 0) {
    const q = round(clamp(u, 0, 1) * 40), id = a + b + q; let h = hourOf.get(id);
    if (!h) { const A = HOURS[a], B = HOURS[b], k = q / 40; h = { a, b, u: k, sky: DEGS.map(d => [d, tint(colAt(A.sky, d), colAt(B.sky, d), k)]) }; for (const n of ['hi', 'mid', 'lo', 'haze', 'sun']) h[n] = tint(A[n], B[n], k); hourOf.set(id, h); }
    return h;
  }
  // The sky for a camera, on its turned canvas. sun: a direction; low: what lies under the horizon.
  function heavens(c, P, H, sun, W, HT, { low = H.haze, power = 1, size = 1 } = {}) {
    const yOf = el => { const a = el * PI / 180 - P.pitch; return a > 1.35 ? -6000 : a < -1.35 ? 6000 : -P.f * tan(a); }, y0 = yOf(90) < -5000 ? yOf(min(88, P.pitch * 57.3 + 76)) : yOf(90), y1 = yOf(-6);
    c.fillStyle = low; c.fillRect(-W, -HT, 2 * W, 2 * HT);
    const top = max(-HT * 1.02, min(y0, y1 - 1)), span = max(1, y1 - y0);
    if (y1 > -HT) { const g = c.createLinearGradient(0, y1, 0, y0); for (const [d, col] of H.sky) g.addColorStop(clamp((y1 - yOf(d)) / span, 0, 1), col); c.fillStyle = g; c.fillRect(-W, -HT, 2 * W, min(HT, y1) + HT); }
    const q = P.proj(add(P.pos, sun, 1e5));
    if (q && power > 0) { const r = 0.034 * P.f * size; glow(c, q[0], q[1], r * 26, H.sun, 0.55 * power); glow(c, q[0], q[1], r * 7, H.sun, 0.8 * power); disc(c, q[0], q[1], r, rgba(light(H.sun, 0.75), power)); glow(c, q[0], q[1], r * 2.4, white, 0.8 * power); }
    return q;
  }

  // ---- Clouds: a few shapes worked out once as height and light, then coloured for each hour. ----
  const CN = LITE ? 112 : 176, shapes = new Map(), cloudPics = new Map();
  function cloudShape(k) {
    let s = shapes.get(k); if (s) return s;
    const n = CN, h = new Float32Array(n * n), d = new Float32Array(n * n), l = new Float32Array(n * n), wisp = k >= 4;
    // Round heads heaped on each other; each pixel takes the nearest one's height, and a little noise breaks the edges.
    const heads = wisp ? [] : Array.from({ length: 34 }, (_, i) => { const a = noise(i * 1.7 + k * 40) * tau, q = sqrt(noise(i * 2.3 + k * 40 + 5)) * 0.6, x = cos(a) * q * 1.12, y = sin(a) * q * 0.62 + 0.1; return [x, y, (0.15 + 0.2 * noise(i + k * 40 + 9)) * (1.15 - q * 0.6) * (y < 0 ? 1.1 : 0.9), noise(i + k * 40 + 13) * 0.25]; });
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const x = (i + 0.5) / n * 2 - 1, y = (j + 0.5) / n * 2 - 1, a = fbm(x * (wisp ? 1.3 : 3.4) + k * 9.7 + 20, y * (wisp ? 5 : 3.6) + 31, LITE ? 3 : 4, 0, k) - 0.5;
      if (wisp) { const e = 1 - hypot(x, y * 1.5); h[j * n + i] = a + e * 0.4; d[j * n + i] = clamp((e * 0.9 + a * 1.5) * 1.3, 0, 1) * clamp(e * 4, 0, 1) * 0.7; continue; }
      let top = 0, soft1 = 0; for (const [bx, by, r, z] of heads) { const q = 1 - ((x + a * 0.16 - bx) ** 2 + (y + a * 0.16 - by) ** 2) / (r * r); if (q > 0) { const v = sqrt(q) * r + z * min(1, q * 2.5); top = max(top, v); soft1 += q; } }
      h[j * n + i] = top + a * 0.09; d[j * n + i] = clamp(soft1 * 1.5 + min(0, a) * 0.9, 0, 1) * clamp((1 - hypot(x, y)) * 7, 0, 1);
    }
    const st = max(2, round(n / 44));
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const g = (a, b) => h[clamp(b, 0, n - 1) * n + clamp(a, 0, n - 1)], q = n / (st * 4), dx = (g(i + st, j) - g(i - st, j)) * q, dy = (g(i, j + st) - g(i, j - st)) * q; l[j * n + i] = clamp(0.5 + (dy * 0.8 - dx * 0.45) * 0.5 / sqrt(1 + dx * dx + dy * dy) - (j / n - 0.46) * 0.95, 0.02, 1); }
    shapes.set(k, s = { d, l }); return s;
  }
  function cloudPic(H, k) {
    const id = H.a + H.b + H.u + '|' + k; let p = cloudPics.get(id); if (p) return p;
    const s = cloudShape(k), n = CN, C = [H.lo, H.mid, H.hi].map(x => [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16)));
    p = texture(n, n, c => { const im = c.createImageData(n, n), D = im.data; for (let i = 0; i < n * n; i++) { const u = s.l[i] * 2, a = C[min(1, floor(u))], b = C[min(2, floor(u) + 1)], f = u - min(1, floor(u)), q = i * 4; for (let e = 0; e < 3; e++) D[q + e] = a[e] + (b[e] - a[e]) * min(1, f); D[q + 3] = s.d[i] * 255; } c.putImageData(im, 0, 0); });
    if (cloudPics.size > 90) cloudPics.delete(cloudPics.keys().next().value);
    cloudPics.set(id, p); return p;
  }
  // What the instrument panel will cover is not worth painting: under it is the panel's upper edge on the screen, from left to right, while we
  // sit in the cockpit. hidden: is a box, given in the turned picture, wholly below that edge? (With room for the shaking of the panel.)
  let panelTop = null;
  function hidden(x0, y0, x1, y1) {
    const [cs, sn, E] = panelTop, n = E.length;
    for (let i = 0; i < 4; i++) { const x = i & 1 ? x1 : x0, y = i & 2 ? y1 : y0, X = clamp(x * cs - y * sn, -SX, SX), Y = x * sn + y * cs; if (Y > SY) continue; if (X < E[0][0] || X > E[n - 1][0]) return false; let j = 1; while (j < n - 1 && E[j][0] < X) j++; const a = E[j - 1], b = E[j]; if (Y < a[1] + (b[1] - a[1]) * (X - a[0]) / (b[0] - a[0] || 1)) return false; }
    return true;
  }
  const HOODX = [-38, -27, -16, -8, 0, 8, 16, 27, 38];
  function panelEdge(P, spin) { const E = HOODX.map(x => P.proj([x, -14.2 - 0.0021 * x * x, 56 - 0.0012 * x * x])); panelTop = E.every(Boolean) && E.every((e, i) => !i || e[0] > E[i - 1][0]) ? [cos(spin), sin(spin), E.map(e => [e[0], e[1] + 30])] : null; }
  // One billow at a place in the world. It thins out as the camera goes into it.
  function puffAt(c, P, H, p, r, k, a = 1, turn1 = 0, sy = 0.8) {
    const v = P.view(p); if (v[2] < r * 0.1 || a <= 0.01) return;
    const s = P.f * r / v[2], x = P.f * v[0] / v[2], y = -P.f * v[1] / v[2]; if (x + s < seen1.x0 || x - s > seen1.x1 || y + s < seen1.y0 || y - s > seen1.y1 || s < 2 || panelTop && hidden(x - s, y - s, x + s, y + s)) return;
    const near = clamp((v[2] - r * 0.1) / (r * 0.9), 0, 1); c.save(); c.globalAlpha *= min(1, a * near); c.translate(x, y); if (turn1) c.rotate(turn1); c.scale(1, sy); c.drawImage(cloudPic(H, k), -s, -s, 2 * s, 2 * s); c.restore();
  }
  // Billows that overlap would trade places as the camera moves. Here they keep one order, along a fixed heading, and share
  // out their own distances in that order, so they still fall in with everything else that is painted.
  function steady(items, list, yaw) {
    const x = sin(yaw), z = cos(yaw), far1 = list.map(q => q.d).sort((a, b) => a - b); list.sort((a, b) => a.p[0] * x + a.p[2] * z - b.p[0] * x - b.p[2] * z); list.forEach((q, i) => { q.d = far1[i]; items.push(q); });
  }
  // A floor of cloud at height y, laid out as cells round the camera so it never ends. holes: 0 none, 1 mostly holes.
  function deck(items, c, P, H, y, { cell = 520, n = 9, holes = 0.2, seed = 0, tall = 120, a = 1, far = null, keep, yaw, into } = {}) {
    const own = into || [];
    const gx = floor(P.pos[0] / cell), gz = floor(P.pos[2] / cell), steps = LITE ? n - 2 : n;
    for (let i = -steps; i <= steps; i++) for (let j = -steps; j <= steps; j++) {
      const id = (gx + i) * 57.3 + (gz + j) * 131.7 + seed, k = noise(id); if (k < holes) continue;
      const p = [(gx + i + noise(id + 1)) * cell, y + (noise(id + 2) - 0.6) * tall, (gz + j + noise(id + 3)) * cell], v = P.view(p); if (v[2] < 20) continue;
      if (keep && !keep(p)) continue;
      const dist = hypot(v[0], v[2], v[1]), edge = 1 - clamp((dist / cell - steps * 0.72) / (steps * 0.3), 0, 1); if (edge <= 0) continue;
      own.push({ d: dist, p, draw: () => puffAt(c, P, H, p, cell * (0.72 + 0.6 * noise(id + 4)), floor(noise(id + 5) * 4), a * edge * min(1, (k - holes) * 16), 0, 0.62) });
    }
    if (into); else if (yaw === undefined) items.push(...own); else steady(items, own, yaw);
    if (far !== 0) { // where the floor meets the sky it is one bright band
      const e = atan2(y - P.pos[1], cell * steps * 0.8); items.push({ d: 1e7, draw: () => { const y0 = -P.f * tan(clamp(e - P.pitch, -1.4, 1.4)), y1 = -P.f * tan(clamp(0.012 - P.pitch, -1.4, 1.4)); c.fillStyle = tint(H.mid, H.lo, 0.32); c.fillRect(seen1.x0, min(y0, y1), seen1.x1 - seen1.x0, 6000); c.fillStyle = fade(c, 0, y1 - 26, 0, y1 + 30, rgba(H.haze, 0), rgba(tint(H.haze, H.hi, 0.5), 0.9), rgba(H.haze, 0)); c.fillRect(seen1.x0, y1 - 26, seen1.x1 - seen1.x0, 56); } });
    }
  }
  // Vapour rushing past the canopy: billows in the camera's own space that come out of the middle.
  function mist(c, P, H, t, a, { speed = 0.5, seed = 0, n = LITE ? 9 : 14 } = {}) {
    if (a <= 0.01) return;
    for (let i = 0; i < n; i++) { const u = frac(noise(i + seed) + t * speed * (0.7 + 0.6 * noise(i + seed + 9))), z = lerp(900, 40, u), an = i * 2.4 + seed, d = 60 + 130 * noise(i + seed + 20), s = P.f * 150 / z, x = P.f * cos(an) * d / z, y = P.f * sin(an) * d / z; if (x + s < seen1.x0 || x - s > seen1.x1 || y + s < seen1.y0 || y - s > seen1.y1) continue; alpha(c, a * gate(u, 0, 0.3, 0.7, 1), () => c.drawImage(cloudPic(H, i % 4), x - s, y - s * 0.8, 2 * s, 1.6 * s)); }
  }

  // ---- The season key, modelled all round: x from its middle, y up from the tip of the blade, its front at -z, 545 tall. ----
  const KEYH = 545, outline = pts => pts.map(([x, y]) => [x - 120, KEYH - y]);
  const keyMesh = lazy(() => {
    const steel = mats.metal('#c6cbd0', { metal: 0.6 }), dark = mats.metal('#6d7478'), brass = mats.metal('#e8b440', { metal: 0.55 }), red = mats.paint('#a8323c', { spec: 0.8, gloss: 60 }), ice = mats.paint('#8ed8f2', { spec: 1, gloss: 50, emit: 0.08 }), ivory = mats.plastic('#f4ead0'), gem = mats.glow('#8fe4ff', { emit: 0.55, spec: 1, gloss: 60 });
    const face1 = outline([[120, 18], [234, 56], [204, 72], [180, 170], [154, 218], [120, 256], [86, 218], [60, 170], [36, 72], [6, 56]]), inner = outline([[120, 34], [216, 66], [192, 79], [170, 164], [146, 208], [120, 236], [94, 208], [70, 164], [48, 79], [24, 66]]);
    const star1 = outline([[120, 66], [134, 106], [196, 116], [136, 126], [128, 160], [120, 148], [112, 160], [104, 126], [44, 116], [106, 106]]);
    const cut = [[96, 290], [158, 290], [158, 512], [140, 536], [114, 536], [114, 516], [98, 516], [98, 500], [114, 500], [114, 478], [90, 478], [90, 462], [114, 462], [114, 440], [98, 440], [98, 424], [114, 424], [114, 402], [90, 402], [90, 386], [114, 386], [114, 364], [98, 364], [98, 348], [114, 348], [114, 326], [96, 326]];
    const strip = (x0, y0, x1, y1, w, m) => { const d = norm([x1 - x0, y1 - y0, 0]), n = [-d[1] * w, d[0] * w]; return plate0(outline([[x0 + n[0], y0 + n[1]], [x1 + n[0], y1 + n[1]], [x1 - n[0], y1 - n[1]], [x0 - n[0], y0 - n[1]]]), 3, m, { bevel: 0.6 }); };
    const dome = (x, y, r, m, h = 5) => move(lathe([[r, 0], [r * 0.92, h * 0.5], [r * 0.6, h * 0.86], [0, h]], 12, m), { at: [x - 120, KEYH - y, 0], turn: [-PI / 2, 0, 0] });
    const front = join(over(move(plate0(inner, 3, red, { bevel: 1, fan: true }), { at: [0, 0, -15.5] }), 4), over(move(plate0(star1, 6, ice, { bevel: 2, fan: true }), { at: [0, 0, -20] }), 9),
      ...[[60, 96, 100, 102], [180, 96, 140, 102], [70, 140, 104, 132], [170, 140, 136, 132]].map(q => over(move(strip(...q, 1.7, ice), { at: [0, 0, -17.6] }), 7)),
      ...[76, 98, 120, 142, 164].map(x => over(move(dome(x, 184, 8, ivory, 6), { at: [0, 0, -15.5] }), 9)), over(move(dome(120, 218, 17, dark, 5), { at: [0, 0, -14] }), 10), over(move(dome(120, 218, 10.5, gem, 8), { at: [0, 0, -17] }), 14));
    return {
      bow: join(move(plate0(face1, 26, steel, { bevel: 3, fan: true }), { at: [0, 0, -13] }), front, move(front, { scale: [1, 1, -1] }), move(block0(40, 34, 16, dark, { bevel: 2 }), { at: [0, 262, 0] }), move(block0(56, 38, 22, steel, { bevel: 3 }), { at: [0, 253, 0] })),
      blade: join(move(plate0(outline(cut), 14, brass, { bevel: 1.6, fan: true }), { at: [0, 0, -7] }), ...[-8, 8].flatMap(z => [128, 142].map(x => over(move(block0(3, 190, 1.4, mats.metal('#8a5f14'), { bevel: 0 }), { at: [x - 120, 55, z] }), 3))))
    };
  });
  // k: { at (the blade's tip), R, s }. in1: how much of the blade, in key units, is inside the lock and so not seen.
  function drawKey(c, P, k, B, in1 = 0) {
    const M = keyMesh(), pl = { at: k.at, R: k.R, scale: k.s }, blade = in1 > 0 ? { V: M.blade.V.map(v => v[1] < in1 ? [v[0], in1, v[2]] : v), F: M.blade.F } : M.blade;
    paint([...faces(c, P, blade, pl, null, { beams: B }), ...faces(c, P, M.bow, pl, null, { beams: B })]);
  }

  // ---- The five jets. Each one is built like its bird: hawk, condor, owl, swan and swallow. In metres, the nose along +z. ----
  const RED = '#d8283a', TEAM = [RED, '#b3a4ff', '#ffc23a', '#ffffff', '#3f8dff'], NAMES = ['HAWK', 'CONDOR', 'OWL', 'SWAN', 'SWALLOW'];
  const foil = (pts, y, h, m, bevel = 0.06) => move(plate(pts, h, m, { bevel }), { at: [0, y, 0], turn: [PI / 2, 0, 0] }); // pts [x, z], its top side up
  const fin = (pts, x, y, cant, m, h = 0.16) => move(move(plate(pts.map(([z, q]) => [-z, q]), h, m, { bevel: 0.04 }), { at: [h / 2, 0, 0], turn: [0, PI / 2, 0] }), { at: [x, y, 0], turn: [0, 0, cant] }); // pts [z, y]
  const hull = (secs, n, rows, m) => move(loft(secs.map(([z, rx, rz, y = 0, e = 2.4]) => ({ y: z, rx, rz, z: -y, e }))).mesh(less(n, 7), less(rows, secs.length - 1, 0.5), m), { turn: [PI / 2, 0, 0] });
  const both = f => { const M = f(); return join(M, mirror(M)); };
  const BIRDS = [
    { body: [[-7, 0.95, 0.72, 0.1], [-4, 1.35, 0.85], [0, 1.3, 0.9], [3, 0.95, 0.95, 0.05], [5.6, 0.62, 0.66, 0], [7.6, 0.34, 0.36, -0.14], [8.7, 0.1, 0.12, -0.34]], wing: [[1, 3.4], [3.6, 1.4], [8, -2.4], [8.5, -4.4], [4.6, -3.2], [1, -4.4]], bar: [[4.4, 0.4], [8, -2.6], [8.3, -4], [5.4, -2.9]], tail: [[0.8, -5.2], [3.7, -7.6], [3.7, -8.6], [0.8, -7.8]], glass: [2.2, 5.4, 0.62], main: '#d8283a', trim: '#f4efe6', dark: '#3a1420', fin: [[-4, 0], [-6.8, 2.5], [-8, 2.5], [-7.4, 0]], di: 0.03 },
    { body: [[-7, 1, 0.8, 0.1], [-4, 1.5, 0.95], [0, 1.5, 1], [3, 1.05, 0.95, 0.1], [5.6, 0.7, 0.66, 0.05], [7.8, 0.42, 0.42, -0.18], [9, 0.12, 0.2, -0.62]], wing: [[1, 4.2], [4, 3], [9.6, 0.2], [9.6, -2.6], [5, -3.8], [1, -4.8]], bar: [[5.6, 1.9], [9.5, 0.1], [9.5, -1], [5.6, 0.6]], tail: [[0.8, -5.4], [3.2, -6.8], [3.4, -8.4], [0.8, -8]], glass: [2.4, 5.6, 0.62], main: '#2c3044', trim: '#e9e4d4', dark: '#14161f', fin: [[-4.4, 0], [-6.6, 2.1], [-8, 2.1], [-7.6, 0]], di: 0.07, slats: true },
    { body: [[-6, 1.15, 0.9, 0.1], [-3.6, 1.7, 1.2], [0, 1.8, 1.3], [2.6, 1.6, 1.3, 0.05], [4.6, 1.25, 1.1, 0], [6, 0.8, 0.8, -0.05], [6.7, 0.25, 0.3, -0.2]], wing: [[1.2, 4.2], [4, 4.1], [6.8, 2.6], [7.8, 0.2], [7, -2.8], [4.4, -4.6], [1.2, -4.8]], bar: [[4.4, 3.4], [6.4, 2.3], [7.3, 0.1], [6.6, -2.3], [5.2, -2.4], [5.6, 0.2]], tail: [[0.8, -4.6], [3.4, -5.6], [4, -7], [3, -7.8], [0.8, -7]], glass: [1.6, 4.6, 0.8], main: '#f0ae1e', trim: '#fff3cf', dark: '#6b3d0a', fin: [[-3.4, 0], [-5, 2], [-6.4, 2.2], [-7, 1.4], [-6.8, 0]], di: 0.02, eyes: true },
    { body: [[-7, 0.85, 0.7, 0.1], [-4, 1.25, 0.8], [-1, 1.25, 0.85], [2, 0.85, 0.8, 0.15], [4.6, 0.52, 0.56, 0.5], [7.4, 0.36, 0.38, 0.66], [9.6, 0.26, 0.26, 0.42], [11, 0.07, 0.08, 0.06]], wing: [[1, 1.8], [3.6, 0.9], [7.6, -2.2], [9.4, -5], [8.8, -5.2], [4.8, -3.6], [1, -4.6]], bar: [[5, -0.1], [7.6, -2.3], [9.2, -4.9], [6.2, -3]], tail: [[0.7, -5.4], [2.9, -7.4], [3, -8.4], [0.7, -7.8]], glass: [3.6, 6.4, 0.46], main: '#eef2f8', trim: '#ff9fc0', dark: '#8794ab', fin: [[-4.6, 0], [-7, 2.7], [-8, 2.8], [-7.4, 0]], di: 0.17, canard: true },
    { body: [[-6, 0.75, 0.6, 0.1], [-3.6, 1.15, 0.74], [0, 1.15, 0.8], [3, 0.85, 0.82], [5.4, 0.56, 0.6], [7.2, 0.32, 0.34, -0.05], [8.3, 0.06, 0.08, -0.12]], wing: [[0.9, 2.8], [3.6, 2.5], [7.2, 0], [10.4, -4.8], [9.9, -5.2], [6.2, -2], [3, -0.9], [0.9, -1.4]], bar: [[4.4, 1.6], [7.2, -0.3], [10, -4.6], [6.6, -1.7]], tail: [[0.5, -4.6], [1.5, -5], [4.4, -11.4], [4, -11.6], [1.4, -8], [0.5, -7]], glass: [2.2, 5.2, 0.55], main: '#1f66dc', trim: '#eef6ff', dark: '#0e2a66', fin: [[-3.6, 0], [-5.4, 1.7], [-6.6, 1.7], [-6.4, 0]], di: 0.05 }
  ];
  const birds = BIRDS.map(q => lazy(() => {
    const main = mats.paint(q.main, { spec: 0.75, metal: 0.12 }), trim = mats.paint(q.trim), dark = mats.metal(q.dark, { metal: 0.4 }), seam = mats.matte('#10131c'), steel = mats.metal('#79828e'), glass = mats.metal('#2a3a4e', { gloss: 70, spec: 2.4, rim: 0.8 });
    const [ga, gb, gw] = q.glass, by = z => { const s = q.body; let i = 0; while (i < s.length - 2 && z > s[i + 1][0]) i++; const u = clamp((z - s[i][0]) / (s[i + 1][0] - s[i][0]), 0, 1); return lerp(s[i][3] || 0, s[i + 1][3] || 0, u) + lerp(s[i][2], s[i + 1][2], u); };
    const seg = (x0, z0, x1, z1, w = 0.05) => { const d = norm([x1 - x0, z1 - z0, 0]), n = [-d[1] * w, d[0] * w]; return over(foil([[x0 + n[0], z0 + n[1]], [x1 + n[0], z1 + n[1]], [x1 - n[0], z1 - n[1]], [x0 - n[0], z0 - n[1]]], 0.2, 0.04, seam, 0), 0.3); };
    const wing = join(foil(q.wing, 0.13, 0.26, main, 0.1), over(foil(q.bar, 0.17, 0.05, trim, 0), 0.25), over(foil([...q.bar].reverse(), -0.12, 0.05, trim, 0), 0.25),
      seg(q.wing[1][0], q.wing[1][1] - 1.1, 2.2, -3.4), seg(2.4, -2.9, q.wing[2][0] * 0.82, q.wing[2][1] - 0.9), ...(q.slats ? [0, 1, 2].map(i => foil([[9.4, -0.1 - i * 0.9], [12.2 - i * 0.5, -1.3 - i * 0.9], [12.1 - i * 0.5, -1.7 - i * 0.9], [9.4, -0.8 - i * 0.9]], 0.1, 0.12, i % 2 ? trim : main)) : []));
    return join(hull(q.body, 14, 14, main),
      over(hull([[ga, 0.05, 0.04, by(ga) - 0.02], [ga + 0.7, gw * 0.85, 0.42, by(ga + 0.7) - 0.1], [(ga + gb) / 2, gw, 0.56, by((ga + gb) / 2) - 0.12], [gb - 0.5, gw * 0.6, 0.3, by(gb - 0.5) - 0.1], [gb, 0.05, 0.04, by(gb) - 0.02]], 10, 7, glass), 0.5),
      over(tube([[-gw * 0.95, by((ga + gb) / 2) - 0.1, (ga + gb) / 2], [-gw * 0.6, by((ga + gb) / 2) + 0.3, (ga + gb) / 2], [0, by((ga + gb) / 2) + 0.46, (ga + gb) / 2], [gw * 0.6, by((ga + gb) / 2) + 0.3, (ga + gb) / 2], [gw * 0.95, by((ga + gb) / 2) - 0.1, (ga + gb) / 2]], 0.05, 4, dark), 0.8),
      over(foil([[-0.16, 1.6], [0.16, 1.6], [0.3, -5.6], [-0.3, -5.6]], by(-1) + 0.05, 0.1, trim, 0), 0.6),
      both(() => join(move(wing, { turn: [0, 0, q.di] }), foil(q.tail, 0.16, 0.18, main), over(foil([[q.tail[1][0] * 0.72, q.tail[1][1] + 0.7], q.tail[1], q.tail[2], [q.tail[1][0] * 0.72, q.tail[2][1] + 0.3]], 0.2, 0.04, trim, 0), 0.2),
        fin(q.fin, 1.15, 0.55, -0.3, main), over(fin([[q.fin[1][0] + 0.55, q.fin[1][1] - 0.55], q.fin[1], q.fin[2], [q.fin[2][0] + 0.05, q.fin[2][1] - 0.55]], 1.12, 0.55, -0.3, trim, 0.22), 0.2),
        // an intake beside the body, its dark mouth, and the engine behind it
        box(1.45, -0.12, 0.4, 0.95, 0.95, 4.6, main, 0.22), over(box(1.45, -0.12, 2.72, 0.72, 0.72, 0.1, seam), 0.4), over(box(1.45, 0.3, 2.6, 1, 0.1, 0.5, trim), 0.4),
        move(lathe([[0.62, 0], [0.7, 0.5], [0.72, 1.1], [0.56, 2]], 10, steel), { at: [0.78, 0.04, -6.3], turn: [-PI / 2, 0, 0] }), over(move(lathe([[0.5, 0], [0, 0.02]], 10, 'fire'), { at: [0.78, 0.04, -8.25], turn: [-PI / 2, 0, 0] }), 0.6),
        ...(LITE ? [] : [box(4.1, -0.32, -1.4, 0.1, 0.42, 1.8, dark), hull([[-3, 0.05, 0.05, -0.62], [-2.7, 0.16, 0.16, -0.62], [0.6, 0.16, 0.16, -0.62], [1.2, 0.02, 0.02, -0.62]].map(s => s), 6, 4, trim)].map((M, i) => i ? move(M, { at: [4.1, 0, 0] }) : M)),
        ...(q.canard ? [foil([[0.4, 5.2], [2.3, 3.9], [2.3, 3.4], [0.4, 4]], 0.62, 0.1, trim)] : []),
        ...(q.eyes ? [over(move(lathe([[0.62, 0], [0.78, 0.3], [0.6, 0.55], [0.46, 0.3]], 12, trim), { at: [0.78, 0.2, 5], turn: [PI / 2, 0.24, 0] }), 0.5), over(move(lathe([[0.46, 0.2], [0, 0.24]], 12, seam), { at: [0.8, 0.2, 5.1], turn: [PI / 2, 0.24, 0] }), 0.9)] : []))));
  }));
  // A tongue of light from a to b that comes to a point, r wide at a.
  function plume(c, P, a, b, r, col, al) {
    const p = P.proj(a), q = P.proj(b); if (!p || !q || al <= 0) return; const dx = q[0] - p[0], dy = q[1] - p[1], l = hypot(dx, dy) || 1, w = r * P.f / p[2], w2 = r * P.f / q[2] * 0.25, nx = -dy / l, ny = dx / l;
    c.fillStyle = l > 1 ? fade(c, p[0], p[1], q[0], q[1], rgba(col, al), rgba(col, al * 0.55), rgba(col, 0)) : rgba(col, al * 0.5); c.beginPath(); c.moveTo(p[0] + nx * w, p[1] + ny * w); c.lineTo(q[0] + nx * w2, q[1] + ny * w2); c.lineTo(q[0] - nx * w2, q[1] - ny * w2); c.lineTo(p[0] - nx * w, p[1] - ny * w); c.closePath(); c.fill();
  }
  // o: { boost (how hard the engines burn), t, lamps, smoke }
  function jet(items, c, P, i, pl, B, { boost = 1, t = 0, look = 1, scale = 1 } = {}) {
    const v = P.view(pl.at), k = P.f / max(8, v[2]); if (v[2] < -14 || (v[2] > 0 && k * 12 < 1.2)) return;
    const place = { at: pl.at, R: pl.R, scale }, d = depthKey(P, pl.at);
    items.push({ d, draw: () => {
      const back = pointOf(place, [0, 0, -9]), nose = pointOf(place, [0, 0, 9]), away = hypot(...sub(back, P.pos)) > hypot(...sub(nose, P.pos));
      const burn = () => { if (boost <= 0.02) return; lay(c, () => { for (const s of sides) { const a = pointOf(place, [s * 0.78, 0.04, -8.2]), L = (3 + 5.5 * boost) * (1 + 0.08 * sin(t * 40 + s + i)); plume(c, P, a, pointOf(place, [s * 0.78, 0.04, -8.2 - L]), 0.46 * scale, '#ff8a3c', 0.5 * min(1, boost)); plume(c, P, a, pointOf(place, [s * 0.78, 0.04, -8.2 - L * 0.55]), 0.3 * scale, '#ffe2b0', 0.8); spot(c, P, a, 3.4 * scale, '#ffa860', 0.5 * boost); } }); };
      if (away) burn();
      paint(faces(c, P, birds[i](), place, null, { beams: B, look: { fire: boost > 0.05 ? FIRE : COLD }, alpha: look }));
      if (!away) burn();
      for (const s of sides) spot(c, P, pointOf(place, [s * 8.2, 0.2, -3]), 1.1, s < 0 ? '#ff5a4a' : '#54ffa0', 0.7);
    } });
  }
  const FIRE = mats.glow('#ffc27a'), COLD = mats.matte('#15161c');

  // ---- What comes through the tear: a thing of black bone. Its blades sweep forward, against every bird's. ----
  const reaver = lazy(() => {
    const bone = mats.metal('#2a2438', { metal: 0.35, rim: 0.6, gloss: 34 }), edge = mats.metal('#8b7f9c', { metal: 0.4 }), ember = mats.glow('#ff3558', { emit: 0.95 }), vein = mats.glow('#a04bff', { emit: 0.8 }), pit = mats.matte('#08060d');
    const blade = (pts, r, k) => { const M = tube(pts, u => r * pow(sin(PI * min(0.98, u * 0.8 + 0.2)), 0.7) * (1 - u * 0.72) + 0.03, 7, bone); return { V: M.V.map((v, i) => { const q = pts[min(pts.length - 1, floor(i / (M.V.length / pts.length)))]; return [v[0], q[1] + (v[1] - q[1]) * k, v[2]]; }), F: M.F }; };
    const arc1 = (a, b, m, n = 7) => Array.from({ length: n }, (_, i) => { const u = i / (n - 1); return [0, 1, 2].map(j => (1 - u) * (1 - u) * a[j] + 2 * (1 - u) * u * m[j] + u * u * b[j]); });
    const up = arc1([1.2, 0.4, -2.5], [10, -0.6, 12], [13.5, 3.8, -2]), low = arc1([1, -0.5, -4], [5.6, -3.6, 8], [9, -3.4, -4]), rear = arc1([0.8, 0.6, -5], [4.4, 4.8, -13], [5.2, 2, -6]);
    const shift = (pts, d, e = 0) => pts.map(p => [p[0] + e, p[1] + d, p[2]]);
    return join(hull([[-7, 0.5, 0.5, 0.1], [-5, 1.3, 1, 0.2], [-1.5, 2.1, 1.4, 0.2, 3], [2, 1.7, 1.1, 0, 3], [5, 0.9, 0.7, -0.2], [7.4, 0.12, 0.2, -0.7]], 12, 12, bone),
      ...[-4.6, -2.8, -1, 0.8, 2.6].map((z, i) => over(tube([[-2.1 + i * 0.12, -0.4, z - 0.6], [-1.6, 1.1, z], [0, 1.95 - i * 0.12, z + 0.5], [1.6, 1.1, z], [2.1 - i * 0.12, -0.4, z - 0.6]], 0.26, 5, edge), 0.5)),
      over(move(lathe([[0.8, 0], [1.08, 0.3], [0.74, 0.62]], 12, edge), { at: [0, 0.05, 4.5], turn: [PI / 2, 0, 0] }), 0.5), over(move(ball(0.72, ember, 10, 6), { at: [0, 0.05, 5] }), 1.4),
      ...sides.map(s => over(tube([[s * 0.5, 1.45, 1.6], [s * 1.1, 1.3, -0.6], [s * 0.7, 1.3, -3.4]], 0.09, 4, vein), 1)),
      ...Array.from({ length: 6 }, (_, i) => move(lathe([[0, -0.9], [0.72 - i * 0.09, -0.3], [0.62 - i * 0.09, 0.5], [0, 1]], 7, i % 2 ? edge : bone), { at: [0, 0.2 + 0.05 * i * i, -7.4 - i * 1.5], turn: [PI / 2 + 0.12 * i, 0, 0] })),
      both(() => join(blade(up, 1.5, 0.42), over(tube(shift(up, 0.42).slice(0, 6), 0.07, 4, vein), 0.8), blade(low, 1, 0.5), blade(rear, 0.8, 0.5), over(box(1.5, -0.7, -5.2, 0.7, 0.6, 1.2, pit), 0.3))));
  });
  function hunter(items, c, P, pl, B, { t = 0, heat = 1, scale = 1.5 } = {}) {
    if (P.view(pl.at)[2] < -30) return; const place = { at: pl.at, R: pl.R, scale };
    items.push({ d: depthKey(P, pl.at), draw: () => {
      const back = () => lay(c, () => { for (const s of sides) { const a = pointOf(place, [s * 1.5, -0.7, -5.8]), L = 9 * heat * (1 + 0.1 * sin(t * 33 + s)); plume(c, P, a, pointOf(place, [s * 1.5, -0.7, -5.8 - L]), 0.55 * scale, '#a03cff', 0.7); plume(c, P, a, pointOf(place, [s * 1.5, -0.7, -5.8 - L * 0.5]), 0.3 * scale, '#ff86c8', 0.85); spot(c, P, a, 5 * scale, '#b050ff', 0.55 * heat); } });
      const ahead = dot([pl.R[2], pl.R[5], pl.R[8]], sub(P.pos, pl.at)) > 0; if (ahead) back(); paint(faces(c, P, reaver(), place, null, { beams: B })); if (!ahead) back(); else lay(c, () => spot(c, P, pointOf(place, [0, 0.05, 5.8]), 4.5 * scale, '#ff3558', 0.85));
    } });
  }

  // ---- The pilot's glove, jointed: palm toward -z, fingers up y, in centimetres; the right hand's thumb is at +x. ----
  const GL = lazy(() => ({ hide: mats.plastic('#27304a', { spec: 0.34, gloss: 14, rim: 0.4, wrap: 0.3 }), pad: mats.plastic('#1a2135', { spec: 0.2, gloss: 9, wrap: 0.3, rim: 0.25 }), seam: mats.matte('#0c101c'), red: mats.cloth(RED, { rim: 0.45, spec: 0.08 }), dark: mats.cloth('#8f1626'), ivory: mats.cloth('#f6f0e4'), steel: mats.metal('#c4ccd6') }));
  // One joint of a finger: hide, a stitched seam round its middle and a paler pad on the palm side, all in one skin.
  const digit = (l, r, tip) => { const g = GL(), P1 = [[0.01, -r * 0.7], [r * 0.82, -r * 0.42], [r, 0.1], [r * 0.985, l * 0.47], [r * 0.96, l * 0.53], [r * 0.94, l], [r * 0.7, l + r * 0.5], [0.01, l + r * 0.78]]; return lathe(P1, LITE ? 8 : 12, (u, v) => { const j = floor(v * 7); return j === 3 ? g.seam : u > 0.6 && u < 0.9 && j > 1 && (tip ? j < 7 : j < 5) ? g.pad : g.hide; }); };
  const FINGERS = [[3.35, 8.9, 0, [4.2, 2.6, 2], 1.24, -0.1], [1.15, 9.5, 0.1, [4.6, 2.9, 2.2], 1.28, -0.03], [-1.1, 9.2, 0.1, [4.3, 2.7, 2.1], 1.24, 0.04], [-3.2, 8.3, 0, [3.4, 2.1, 1.8], 1.1, 0.12]];
  const handParts = lazy(() => {
    const g = GL(), palm = loft([{ y: -1.4, rx: 3.1, rz: 1.9, e: 2.6 }, { y: 1.5, rx: 3.9, rz: 1.9, e: 2.8 }, { y: 5, rx: 4.6, rz: 1.7, e: 3 }, { y: 8.4, rx: 4.6, rz: 1.35, e: 3.2 }, { y: 10, rx: 4, rz: 0.9, e: 3 }]);
    const cuff = loft([{ y: -8.5, rx: 5, rz: 4.3, e: 2.2 }, { y: -7.6, rx: 5.1, rz: 4.4, e: 2.2 }, { y: -4, rx: 4.2, rz: 3.2, e: 2.3 }, { y: -0.4, rx: 3.6, rz: 2.4, e: 2.4 }]), sleeve = loft([{ y: -64, rx: 7.6, rz: 7.2 }, { y: -36, rx: 6.4, rz: 6 }, { y: -18, rx: 5.4, rz: 4.9 }, { y: -7, rx: 4.7, rz: 4 }]);
    const cuff1 = join(cuff.mesh(LITE ? 11 : 16, 12, (u, v) => { const j = floor(v * 12); return j === 0 || j === 11 ? g.red : j === 5 ? g.steel : g.hide; }), over(cuff.patch(-0.5, 0.5, 0.34, 0.58, g.steel, { lift: 0.4, nu: 3, nv: 1 }), 2), over(cuff.patch(-0.3, 0.3, 0.4, 0.52, g.pad, { lift: 0.6, nu: 2, nv: 1 }), 3.4));
    const arm = join(sleeve.mesh(LITE ? 9 : 16, LITE ? 9 : 26, g.red, { bump: (u, v) => 0.34 * sin(v * 58 + 1.6 * sin(u * tau)) * sin(v * PI) }), ...[0, 1].map(i => over(sleeve.patch(-0.9, 0.9, 0.8 - i * 0.045, 0.83 - i * 0.045, i ? g.ivory : g.ivory, { lift: 0.5, nu: 8, nv: 1 }), 0.5)));
    return { palm: join(palm.mesh(LITE ? 10 : 14, LITE ? 5 : 7, g.hide), over(palm.patch(-0.95, 0.95, 0.2, 0.86, g.pad, { lift: 0.14, nu: 6, nv: 4 }), 0.7), over(palm.patch(PI - 0.8, PI + 0.8, 0.22, 0.8, g.red, { lift: 0.22, nu: 5, nv: 4 }), 1.3), over(palm.patch(PI - 0.26, PI + 0.26, 0.3, 0.72, g.ivory, { lift: 0.4, nu: 2, nv: 2 }), 4.2), over(move(ball(1.5, g.hide, LITE ? 7 : 9, LITE ? 4 : 5), { at: [-2.7, 3.4, -0.6], scale: [0.8, 1.9, 0.75] }), 0.9), ...FINGERS.map(q => over(move(ball(1.12, g.red, LITE ? 7 : 8, LITE ? 3 : 5), { at: [q[0], q[1] - 0.3, 0.75], scale: [0.95, 1, 0.62] }), 1.2))),
      heel: move(ball(1.9, g.hide, LITE ? 8 : 10, LITE ? 4 : 6), { at: [2.6, 2.7, -0.75], scale: [0.95, 1.5, 0.8] }), cuff: cuff1, arm, digits: FINGERS.map(q => q[3].map((l, j) => digit(l, q[4] * (1 - j * 0.07), j === 2))), thumb: [digit(4, 1.62), digit(3, 1.42), digit(2.2, 1.24, true)] };
  });
  // pose: { curl: [index, middle, ring, little] (0 flat, 1 a fist), spread, thumb: [across, bent] }. side 1 right, -1 left.
  const OPEN = { curl: [0.12, 0.1, 0.14, 0.2], spread: 1, thumb: [0.12, 0.12] }, GRIP = { curl: [0.62, 0.7, 0.74, 0.78], spread: 0.1, thumb: [0.75, 0.4] };
  const pose1 = (a, b, u) => ({ curl: a.curl.map((v, i) => lerp(v, b.curl[i], u)), spread: lerp(a.spread, b.spread, u), thumb: a.thumb.map((v, i) => lerp(v, b.thumb[i], u)), pin: b.pin ? a.pin ? { at: mid(a.pin.at, b.pin.at, u), w: 1 } : { at: b.pin.at, w: b.pin.w * u } : undefined });
  const flipped = new Map(), other = M => { let v = flipped.get(M); if (!v) flipped.set(M, v = mirror(M)); return v; };
  // The thumb laid with its last joint's end at a point: three joints in one gentle arc that bulges outward.
  const THUMB0 = [3.3, 2.2, -0.7], THUMBL = [4, 3, 2.2], scaleV = (v, k) => [v[0] * k, v[1] * k, v[2] * k];
  function thumbTo(p) {
    const v = sub(p, THUMB0), far1 = min(hypot(...v), 9.15), d = norm(v), out1 = norm(sub([1, 0, 0], scaleV(d, d[0]))), at1 = t => [4 * cos(t) + 3 + 2.2 * cos(t), 4 * sin(t) - 2.2 * sin(t)]; let lo = 0, hi = 1.5; for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (hypot(...at1(m)) > far1) lo = m; else hi = m; }
    const t = (lo + hi) / 2, off = atan2(at1(t)[1], at1(t)[0]); return [t, 0, -t].map(a => { const y = norm(add(scaleV(d, cos(a - off)), scaleV(out1, sin(a - off)))), z = norm(sub(out1, scaleV(y, dot(out1, y)))); return colsR(cross(y, z), y, z); });
  }
  // Where the hand has to be for what it holds (a bar along its x axis) to lie at p. C: the bar's middle in the hand.
  const holdAt = (p, R, C, side = 1) => sub(p, app(R, [C[0] * side, C[1], C[2]]));
  // A fist closed round a bar of radius r (1.2 to 2.2): the bar lies in the hollow, against the palm, each finger goes over it and curls back
  // under as far as it can without entering it, and the thumb closes the ring from the other side. open: the hand about to take it, fingers ahead of the bar and thumb behind it. at: the bar's middle in the hand.
  const fist = r => { const u = clamp((r - 1.2) / 1, 0, 1), m = (a, b) => lerp(a, b, u); return { r, at: [0, m(8.2, 8.3), m(-3.2, -4.1)], open: { curl: [0.28, 0.24, 0.26, 0.32], spread: 0.3, thumb: [0.4, 0.2], pin: { at: [3.6, 3.4, -8], w: 1 } }, pose: { curl: [m(0.76, 0.6), m(0.86, 0.69), m(0.82, 0.64), m(0.64, 0.48)], spread: 0, thumb: [0.4, 0.2], pin: { at: [2.6, 6.2, m(-5.8, -7.3)], w: 1 } } }; };
  function hand(c, P, place, pose, B, { side = 1, arm = true, bend = 0, elbow, only, hold } = {}) {
    const H = handParts(), k = place.scale || 1, out = [], groups = [], mids1 = [], put1 = (M, q, R) => { if (side < 0) { M = other(M); q = [-q[0], q[1], q[2]]; R = [R[0], -R[1], -R[2], -R[3], R[4], R[5], -R[6], R[7], R[8]]; } const at = add(place.at, app(place.R, q), k), Rw = mul(place.R, R), F = faces(c, P, M, { at, R: Rw, scale: k }, null, { beams: B }); for (const f of F) out.push(f); groups.push(F); return { F, at, y: [Rw[1], Rw[4], Rw[7]] }; };
    // The joints of a finger overlap. In a hand that holds something (elbow given) each one is painted as a whole, and of two that meet, the one on the eye's side of the joint goes on top (and the thumb over the palm, but for a hand seen from its back), so no edge of one shows through the other.
    const far2 = p => hypot(...sub(p, P.pos)), stack = (L, mids, root) => { if (!elbow) { if (root) for (const f of L[0].F) f.d -= k; return; } for (const [j, J] of L.entries()) if (!root || j) mids1.push([J.F, mids[j]]); const m = mids.map(far2), back = dot(norm(sub(P.pos, place.at)), [place.R[2], place.R[5], place.R[8]]), up = L.map((J, j) => j ? (root && j === 1 || dot(sub(P.pos, J.at), J.y) > 0 ? -1 : 1) : 0); for (let j = 1; j < L.length; j++) { const gap = (m[j] - m[j - 1]) * up[j]; if (gap < 0.8 * k) m[j] = m[j - 1] + up[j] * 0.8 * k; } L.forEach((J, j) => { const d0 = far2(mids[j]); if (root) m[j] -= 1.3 * k * clamp(((j ? 0.65 : 0.3) - back) / 0.3, 0, 1); for (const f of J.F) f.d = m[j] + (f.d - d0) * 0.2; }); };
    const One = turn(); put1(H.palm, zero, One);
    FINGERS.forEach((f, i) => { let q = [f[0], f[1], f[2]], a = 0; const u = pose.curl[i], L = []; f[3].forEach((l, j) => { a -= u * [1.25, 1.55, 1.05][j]; const R = turn(a, 0, 0), S = turn(0, 0, f[5] * (0.4 + 1.6 * pose.spread) * (1 - u * 0.7)), T = mul(S, R); L.push(put1(H.digits[i][j], q, T)); q = add(q, app(T, [0, l, 0])); }); stack(L, L.map((J, j) => add(J.at, J.y, f[3][j] * 0.5 * k))); });
    { let q = THUMB0; const [ax, bn] = pose.thumb, pin1 = pose.pin?.w > 0 ? thumbTo(pose.pin.at) : null, L = [put1(H.heel, zero, One)]; H.thumb.forEach((M, j) => { let T = mul(turn(0, -ax * 1.5, 0), turn(-0.25 - ax * 0.5 - j * bn * 0.35, 0, -0.95 + ax * 0.45 + j * bn * 0.75)); if (pin1) T = mixR(T, pin1[j], pose.pin.w); L.push(put1(M, q, T)); q = add(q, app(T, [0, THUMBL[j], 0])); }); const root = add(place.at, app(place.R, [2.6 * side, 2.7, -0.75]), k), e = norm(sub(P.pos, root)); stack(L, [add(root, e, 1.4 * k), ...L.slice(1).map((J, j) => add(J.at, J.y, THUMBL[j] * 0.5 * k))], true); }
    if (arm && !elbow) { const R = turn(bend, 0, 0); put1(H.cuff, zero, R); put1(H.arm, zero, R); }
    if (arm && elbow) { // the wrist gives, so that the sleeve runs to an elbow that stays where it is
      const e = app(flip(place.R), norm(sub(elbow, add(place.at, app(place.R, [0, -7, 0]), k)))), y = norm([-e[0] * side, max(0.55, -e[1]), -e[2]]), z = norm(sub([0, 0, 1], scaleV(y, y[2]))), Ra = colsR(cross(y, z), y, z), Rc = mixR(One, Ra, 0.45); put1(H.cuff, zero, Rc); put1(H.arm, sub(app(Rc, [0, -7.4, 0]), app(Ra, [0, -7.4, 0])), Ra); for (const f of groups[groups.length - 1]) f.d += 1.5 * k; } // the sleeve goes in under the cuff
    if (only) return out;
    if (!hold) return paint(out);
    // Round a bar: whatever lies on the far side of it is painted first, then the bar, then the rest. A part is parted from the bar by the plane
    // that touches the bar on the part's side, the palm by the one it rests on. hold: { p, y (a point and the way along it), r, faces, cap (the end nearest the eye) }.
    const eye = sub(P.pos, hold.p), Z = [place.R[2], place.R[5], place.R[8]], seen = new Map(mids1.map(([F, at]) => { const v = sub(at, hold.p); return [F, norm(sub(v, scaleV(hold.y, dot(v, hold.y))))]; })), back = [], front = [];
    for (const F of groups) { const to = dot(eye, seen.get(F) || Z) > hold.r ? front : back; for (const f of F) to.push(f); }
    if (!hold.faces) return [back, front];
    paint(back); paint(hold.faces); paint(front); if (hold.cap) paint(hold.cap);
  }

  // The middle between the tips of the thumb and the first finger, where a thing is held.
  function pinch(pose) { let q = [FINGERS[0][0], FINGERS[0][1], 0], a = 0; const u = pose.curl[0]; FINGERS[0][3].forEach((l, j) => { a -= u * [1.25, 1.55, 1.05][j]; q = add(q, app(mul(turn(0, 0, FINGERS[0][5] * (0.4 + 1.6 * pose.spread) * (1 - u * 0.7)), turn(a, 0, 0)), [0, l, 0])); }); let e = [3.3, 2.2, -0.7]; const [ax, bn] = pose.thumb; [4, 3, 2.2].forEach((l, j) => { e = add(e, app(mul(turn(0, -ax * 1.5, 0), turn(-0.25 - ax * 0.5 - j * bn * 0.35, 0, -0.95 + ax * 0.45 + j * bn * 0.75)), [0, l, 0])); }); return { tip: q, thumb: e, at: mid(q, e, 0.5) }; }

  // ---- The red feather: a bent quill with barbs that part here and there. pl: a place; its length along y, facing -z. ----
  function feather(c, P, pl, t, light1 = 1) {
    const N = LITE ? 30 : 52, cup = v => 0.9 * sin(v * 2.6 + 0.4) + 0.12 * sin(t * 1.3 + v * 3), side = v => 1.1 * sin(v * 2.2 - 0.5), wid = v => 2.35 * pow(sin(PI * clamp(v * 0.93 + 0.05, 0, 1)), 0.62), pt = (v, w) => pointOf(pl, [side(v) + w, (v - 0.5) * 15, cup(v) + abs(w) * 0.26 - w * w * 0.05]), pr = p => { const q = P.proj(p); return q || [0, 0, 1]; };
    const k = pl.scale * P.f / max(1, P.view(pl.at)[2]), dark = '#7d0a22', hot = '#ff4a4e', gold = '#ffb277';
    // down at the root
    for (let i = 0; i < 16; i++) { const a = i * 2.4, p = pt(0.13 + 0.05 * noise(i), 0), q = pt(0.12 + 0.1 * noise(i + 4), sin(a) * (1.1 + noise(i + 8))); line(c, [pr(p), pr(q)], rgba('#ffd9cf', 0.55), 0.11 * k); }
    for (const s of sides) for (let j = 0; j < N; j++) {
      const v = 0.17 + 0.8 * j / N, gap = noise(j * 3 + s * 7) > 0.91 ? 0.35 : 0, w = wid(v) * (0.95 + 0.08 * noise(j + s)) * (s > 0 ? 1 : 0.8), a = pt(v, 0), b = pt(min(1, v + 0.075 - gap * 0.03), s * w * 0.62), d = pt(min(1.02, v + 0.15 - gap * 0.05), s * w), e = pt(min(1, v + 0.115), s * w * 0.6), f = pt(v + 0.035, 0);
      const lum = clamp(0.35 + 0.5 * v + (s > 0 ? 0.16 : -0.1) + 0.14 * sin(j * 1.9), 0, 1) * light1, A = pr(a), D = pr(d); poly(c, [A, pr(b), D, pr(e), pr(f)], fade(c, A[0], A[1], D[0], D[1], tint(dark, hot, clamp(lum * 0.8, 0, 1)), tint(RED, hot, lum), tint(hot, gold, clamp(lum * 0.7, 0, 1))), rgba(dark, 0.5), 0.035 * k);
    }
    const quill = Array.from({ length: 22 }, (_, i) => pr(pt(-0.08 + i / 21 * 1.04, 0))); line(c, quill, '#7a2a1c', 0.3 * k); line(c, quill, '#ffe0bd', 0.17 * k);
  }

  // ---- The cockpit, in centimetres round the pilot's eye. The instrument panel is a tilted plate with its own x and y. ----
  const PM = basis(0, 0, 0), PR = turn(0.22, 0, 0), P0 = [0, -36, 62], pnl = (x, y, z = 0) => add(P0, app(PR, [x, y, z])), onP = (M, x, y, z = 0, more = 0) => over(move(M, { at: pnl(x, y, z), turn: [0.22, 0, 0] }), more);
  const LOCK = [27, -8], DIALS = [[-20, 8, 7, 'KTS'], [20, 8, 7, 'ALT'], [-27.6, -8.1, 4.7, 'RPM 1'], [-16.4, -8.1, 4.7, 'RPM 2'], [16.2, -8.1, 4.4, 'FUEL']], BALL = [0, -19.5, 6.6], SCOPE = [0, 6.6, 8.2], LINK = [-7.6, -3.8, 0, 3.8, 7.6];
  const CP = lazy(() => ({ dash: mats.paint('#56646f', { spec: 0.3, gloss: 26 }), tub: mats.paint('#3f4c58', { spec: 0.22, gloss: 18 }), dark: mats.plastic('#171c26', { spec: 0.4, gloss: 22 }), felt: mats.cloth('#23272f', { rim: 0.5, wrap: 0.25 }), steel: mats.metal('#aab4be'), worn: mats.metal('#6f7a86'), gun: mats.metal('#3b4552'), frame: mats.paint('#8b98a5', { spec: 0.55, gloss: 34, metal: 0.15 }), inner: mats.paint('#5b6875', { spec: 0.3 }), rubber: mats.matte('#14171d'), red: mats.paint(RED), yellow: mats.paint('#f2c230'), pit: mats.matte('#06080c'), nose: mats.paint(RED, { spec: 0.9, gloss: 50 }), ivory: mats.paint('#efe8d8') }));
  // The panel's paint: seams, screws, worn corners, and the words beside the switches.
  const panelPic = lazy(() => texture(LITE ? 820 : 1640, LITE ? 330 : 660, (c, w, h) => {
    const k = w / 82; c.save(); c.scale(k, k); // centimetres from the top left corner
    c.fillStyle = fade(c, 0, 0, 0, 33, '#687783', '#5a6873', '#48545f'); c.fillRect(0, 0, 82, 33);
    for (let i = 0; i < 900; i++) { c.fillStyle = rgba(i % 2 ? white : black, 0.05); c.fillRect(noise(i) * 82, noise(i + 0.5) * 33, 0.1 + 0.3 * noise(i + 1), 0.06); }
    const plateAt = (x, y, w1, h1) => { c.fillStyle = fade(c, 0, y, 0, y + h1, '#3a4550', '#2b343f'); c.beginPath(); c.roundRect(x, y, w1, h1, 1); c.fill(); c.lineWidth = 0.18; c.strokeStyle = 'rgba(0,0,0,.65)'; c.stroke(); c.lineWidth = 0.09; c.strokeStyle = 'rgba(255,255,255,.28)'; c.beginPath(); c.moveTo(x + 1, y + h1 + 0.15); c.lineTo(x + w1 - 1, y + h1 + 0.15); c.stroke(); for (const [a, b] of [[0.8, 0.8], [w1 - 0.8, 0.8], [0.8, h1 - 0.8], [w1 - 0.8, h1 - 0.8]]) { disc(c, x + a, y + b, 0.42, '#11161c'); disc(c, x + a, y + b, 0.33, '#97a3ad'); line(c, [[x + a - 0.2, y + b - 0.14], [x + a + 0.2, y + b + 0.14]], '#2a323a', 0.1); } };
    plateAt(12.5, 1.2, 17, 20); plateAt(52.5, 1.2, 17, 20); plateAt(30.4, 0.8, 21.2, 23.6); plateAt(7.6, 21.8, 22, 10.6); plateAt(1.2, 1.2, 10.4, 19.6); plateAt(70.4, 1.2, 10.4, 19.6); plateAt(52.5, 21.8, 9.4, 10.6); plateAt(62.6, 21.8, 11.4, 10.6);
    const word = (s, x, y, z = 1, col = '#e7ecef') => { c.save(); c.translate(x, y); c.scale(0.1, 0.1); c.fillStyle = col; c.font = '700 ' + z * 10 + 'px monospace'; c.textAlign = 'center'; c.fillText(s, 0, 0); c.restore(); };
    word('OFF', 63.9, 30.8, 0.95); word('ON', 72.7, 24.4, 0.95, '#ffcf5e'); word('IGNITION', 67.4, 22.5, 0.8); word('LINK', 41, 23.4, 1.1); word('OIL', 3.6, 20, 0.9); word('EGT', 6.4, 20, 0.9); word('HYD', 9.2, 20, 0.9);
    c.lineWidth = 0.14; c.strokeStyle = '#e7ecef'; c.beginPath(); c.arc(68, 27, 4.6, -PI * 0.95, -PI * 0.12); c.stroke();
    for (let i = 0; i < (LITE ? 60 : 150); i++) { const e = noise(i * 3) > 0.5, x = e ? noise(i) * 82 : noise(i) > 0.5 ? 81.8 * noise(i + 2) ** 0.05 : 0.6 * noise(i + 3), y = e ? (noise(i + 4) > 0.5 ? 32.7 : 0.4) : noise(i + 5) * 33, r = 0.2 + 0.9 * noise(i + 6) ** 3; c.fillStyle = rgba('#b9c3cb', 0.5); c.beginPath(); for (let j = 0; j < 6; j++) { const a = j / 6 * tau, q = r * (0.5 + noise(i + j * 7)); c.lineTo(x + cos(a) * q * 1.6, y + sin(a) * q); } c.fill(); }
    for (let i = 0; i < 26; i++) { const x = noise(i + 60) * 82, y = noise(i + 61) * 33, a = noise(i + 62) * tau; line(c, [[x, y], [x + 1.6 * cos(a), y + 1.6 * sin(a)]], 'rgba(214,224,232,.28)', 0.07); }
    c.restore();
  }));
  const pedPic = lazy(() => texture(LITE ? 200 : 400, LITE ? 270 : 540, (c, w, h) => { const k = w / 20; c.save(); c.scale(k, k); c.fillStyle = fade(c, 0, 0, 0, 27, '#53616c', '#3a454f'); c.fillRect(0, 0, 20, 27); c.fillStyle = '#29323c'; c.beginPath(); c.roundRect(1, 1, 18, 17.4, 1.4); c.fill(); c.lineWidth = 0.16; c.strokeStyle = 'rgba(0,0,0,.6)'; c.stroke(); for (const [a, b] of [[1.9, 1.9], [18.1, 1.9], [1.9, 17.4], [18.1, 17.4]]) disc(c, a, b, 0.36, '#97a3ad'); for (let i = 0; i < 4; i++) { c.fillStyle = '#151b22'; c.fillRect(2.4 + i * 4, 20, 3.2, 4.6); } c.restore(); }));
  const consolePic = lazy(() => texture(LITE ? 200 : 400, LITE ? 560 : 1120, (c, w, h) => { const k = w / 18; c.save(); c.scale(k, k); c.fillStyle = '#4b5964'; c.fillRect(0, 0, 18, 51); for (let j = 0; j < 5; j++) { c.fillStyle = '#28313b'; c.beginPath(); c.roundRect(0.9, 0.9 + j * 10, 16.2, 9.2, 0.7); c.fill(); for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? '#10151b' : '#1d252e'; c.fillRect(2 + i * 3.8, 2.4 + j * 10, 2.8, 2); c.fillStyle = 'rgba(230,236,240,.7)'; c.fillRect(2.2 + i * 3.8, 5.2 + j * 10, 2, 0.3); } for (const x of [1.5, 16.5]) for (const y of [1.6, 9.4]) disc(c, x, y + j * 10, 0.3, '#98a4ae'); } c.restore(); }));
  const chartPic = lazy(() => texture(200, 268, c => { c.fillStyle = '#efe8d2'; c.fillRect(0, 0, 200, 268); c.fillStyle = '#a9cfe0'; c.beginPath(); c.moveTo(0, 60); c.quadraticCurveTo(70, 90, 60, 150); c.quadraticCurveTo(90, 200, 40, 268); c.lineTo(0, 268); c.closePath(); c.fill(); for (let i = 1; i < 6; i++) { line(c, [[0, i * 46], [200, i * 46]], 'rgba(60,70,90,.35)', 1.4); line(c, [[i * 38, 0], [i * 38, 268]], 'rgba(60,70,90,.35)', 1.4); } line(c, [[104, 236], [118, 160], [150, 96], [96, 40]], '#c8323c', 5); for (const p of [[104, 236], [118, 160], [150, 96], [96, 40]]) { disc(c, ...p, 9, '#c8323c'); disc(c, ...p, 5, '#efe8d2'); } c.fillStyle = '#2f3a4a'; for (let i = 0; i < 4; i++) c.fillRect(150, 190 + i * 14, 36 - 8 * (i % 2), 5); }));
  const wallPic = lazy(() => texture(LITE ? 400 : 900, LITE ? 300 : 680, (c, w, h) => { const k = w / 100; c.save(); c.scale(k, k); const H1 = 76; c.fillStyle = fade(c, 0, 0, 0, H1, '#56646f', '#44515c', '#2a333c'); c.fillRect(0, 0, 100, H1);
    for (let i = 0; i < 9; i++) { const x = 4 + i * 11.6; c.fillStyle = fade(c, x, 0, x + 2.4, 0, '#6f7d88', '#4a5762', '#2f3942'); c.fillRect(x, 0, 2.4, H1); for (let j = 0; j < 12; j++) disc(c, x + 1.2, 3 + j * 6.4, 0.34, '#9ba7b1'); } for (const y of [9, 25]) { c.fillStyle = fade(c, 0, y, 0, y + 2, '#75838e', '#39444e'); c.fillRect(0, y, 100, 2); }
    for (const [x, n] of [[19, 5], [66, 6]]) { c.fillStyle = '#20272f'; c.beginPath(); c.roundRect(x, 11.8, n * 3.3 + 1.6, 12.4, 0.8); c.fill(); c.lineWidth = 0.2; c.strokeStyle = 'rgba(255,255,255,.22)'; c.stroke(); for (let j = 0; j < 3; j++) for (let i = 0; i < n; i++) { disc(c, x + 2.4 + i * 3.3, 14.6 + j * 3.6, 1.05, '#0c0f13'); disc(c, x + 2.3 + i * 3.3, 14.4 + j * 3.6, 0.72, (i + j) % 5 === 1 ? '#d9b23c' : '#8f9aa4'); } }
    c.fillStyle = '#efe6cf'; c.fillRect(42.5, 12.5, 15, 10.6); c.fillStyle = '#b52a34'; c.fillRect(42.5, 12.5, 15, 2.4); c.fillStyle = '#5b5a56'; for (let i = 0; i < 5; i++) c.fillRect(44, 16.2 + i * 1.3, 12 - 3 * noise(i), 0.45); c.restore(); }));
  const bowIn = (a, r = 0) => [cos(a) * (45 + r), -15 + sin(a) * (38 + r)];
  const canopyMesh = lazy(() => {
    const m = CP(), A = (u) => PI * (1 - u), n = LITE ? 22 : 30;
    const inner = surface((u, v) => { const q = bowIn(A(u)); return [q[0], q[1], lerp(45, 54, v)]; }, n, 1, m.inner), rear = surface((u, v) => { const q = bowIn(A(u), v * 4.4); return [q[0], q[1], 45]; }, n, 1, m.frame), lipM = surface((u, v) => { const q = bowIn(A(u), v * 1.1 - 0.4); return [q[0], q[1], 44.4]; }, n, 1, m.rubber);
    const two = M => ({ V: M.V, F: M.F.flatMap(f => [{ ...f, m: { ...f.m, two: true } }]) });
    const bolts = LITE ? [] : Array.from({ length: 19 }, (_, i) => { const q = bowIn(PI * (i + 0.5) / 19, 2.5); return over(at(lathe([[0.75, 0], [0.6, 0.4], [0, 0.5]], 7, m.steel), q[0], q[1], 44.9, -PI / 2), 1); });
    const mirror1 = s => { const p = [s * 19.5, 15.6, 42], arm = tube([[s * 20.5, 21.5, 46], [s * 20, 19.5, 43.5], [s * 19.6, 17, 42.6]], 0.6, 6, m.gun); return join(arm, over(at(block(13.4, 6.6, 2, m.dark, { bevel: 0.9 }), p[0], p[1] - 3.3, p[2] + 0.4), 0.5)); };
    return join(two(inner), over(two(rear), 0.6), over(two(lipM), 1), ...bolts, ...sides.map(mirror1), ...sides.map(s => over(tube([[s * 38, 8, 45], [s * 35, 7.5, 42.6], [s * 38.4, 0, 41.8], [s * 42.6, -4.5, 45]], 0.75, 6, m.steel), 1.5)),
      ...sides.map(s => tube([[s * 47, -14, 45], [s * 47.6, -13.6, 20], [s * 48, -13, -10]], 1.7, 6, m.frame)));
  });
  const MIRRORS = sides.map(s => [s * 19.5, 15.6, 42.05]);
  const cockpitMesh = lazy(() => {
    const m = CP(), bezel = (x, y, r) => onP(at(lathe([[r + 0.95, 0], [r + 1, 0.8], [r + 0.45, 1.5], [r + 0.05, 1.3], [r - 0.05, 0.2]], LITE ? 18 : 26, m.gun), 0, 0, 0, -PI / 2), x, y, 0, 1), pit = (x, y, r) => onP(at(lathe([[r, 0], [0, 0.02]], LITE ? 12 : 22, m.pit), 0, 0, 0, -PI / 2), x, y, -0.05, 0.8);
    const toggle = (x, y, red) => join(onP(at(lathe([[0.75, 0], [0.7, 0.35], [0.4, 0.5]], 7, m.steel), 0, 0, 0, -PI / 2), x, y, 0, 1), onP(tube([[0, 0, -0.3], [0, 0.5, -1.4], [0, 0.75, -2.2]], u => 0.2 + 0.18 * u, 6, m.steel), x, y, 0, 1.6), ...(red ? [onP(box(0, 1.1, -1.4, 1.7, 0.5, 2.6, m.red, 0.15), x, y, 0, 2.2)] : []));
    const hood = surface((u, v) => { const x = lerp(-48, 48, u), prof = [[53.4, -17.4], [52.2, -15.6], [54, -13.3], [60, -12.1], [72, -12.4], [92, -15]], t = v * 5, i = min(4, floor(t)), f = t - i, hump = 1.5 * max(0, 1 - (x / 15) ** 2); return [x * (v > 0.6 ? 1 - (v - 0.6) * 0.5 : 1), lerp(prof[i][1], prof[i + 1][1], f) - 0.0021 * x * x + hump * min(1, v * 4), lerp(prof[i][0], prof[i + 1][0], f) - 0.0012 * x * x]; }, LITE ? 14 : 32, LITE ? 6 : 12, m.felt);
    const back = [box(0, -78, 92, 100, 50, 2, m.pit), box(0, -101, 14, 100, 2, 170, m.pit), ...sides.map(s => at(join(box(0, 0, 0, 9, 13, 1.4, m.worn, 0.4), box(0, 0, -0.9, 7.4, 1, 0.7, m.rubber), box(0, 3, -0.9, 7.4, 1, 0.7, m.rubber), box(0, -3, -0.9, 7.4, 1, 0.7, m.rubber)), s * 12, -80, 82, 0.35))];
    const seat = [box(0, -69, -19, 46, 12, 62, m.felt, 3), box(0, -84, -19, 44, 18, 58, m.gun, 1), ...sides.map(s => box(s * 21.5, -61, -17, 5, 7, 58, m.felt, 2))];
    const wall = s => join(box(s * 50, -52, -20, 4, 76, 48, m.tub), box(s * 50, -52, 11, 4, 76, 14, m.tub), ...[0, 1, 2].map(i => box(s * 50, -52, 29 + i * 22, 4, 76, 22, m.tub, 0, { bevel: 0, sides: { [s > 0 ? 'left' : 'right']: { m: m.tub, tex: wallPic(), uv: s > 0 ? [1 - (i + 1) / 3, 0, 1 - i / 3, 1] : [i / 3, 0, (i + 1) / 3, 1], whole: true, cut: LITE ? [2, 3] : [3, 5] } } })));
    const side = s => join(box(s * 38, -66, 35, 18, 52, 60, m.tub, 0.8, { sides: { top: { m: m.tub, tex: consolePic(), cut: [2, 5] } } }), box(s * 38, -66, -19, 18, 52, 48, m.tub), ...[0, 1, 2, 3, 4].map(i => over(at(lathe([[1.4, 0], [1.3, 1.5], [0.9, 1.7], [0, 1.7]], 9, i % 2 ? m.steel : m.dark), s * (34 + (i % 2) * 6), -40, 6 + i * 10), 2)), over(tube([[s * 48, -15.4, -8], [s * 48, -15.6, 40], [s * 47, -16, 62], [s * 38, -16.6, 90]], 2.4, 8, m.frame), 2), ...(LITE ? [] : [over(tube([[s * 47.4, -26, 0], [s * 47.4, -25, 26], [s * 47.4, -29, 56]], 0.9, 5, m.rubber), 3), over(tube([[s * 47.4, -29, 0], [s * 47.4, -29.5, 26], [s * 47.4, -33, 56]], 0.7, 5, m.yellow), 3)]));
    const dash = [...[[-41, -12], [-12, 11.4], [11.4, 41]].map(([a, b], i) => move(block(b - a, 33, 3, m.dash, { bevel: 0, sides: { front: { m: m.dash, tex: panelPic(), uv: [(a + 41) / 82, 0, (b + 41) / 82, 1], whole: true, cut: LITE ? [2, 2] : [4, 4] } } }), { at: pnl((a + b) / 2, -14, 1.5), turn: [0.22, 0, 0] })), onP(block(20, 27, 4, m.dash, { bevel: 0.4, sides: { front: { m: m.dash, tex: pedPic(), cut: LITE ? [2, 2] : [3, 4] } } }), 0, -38, 0.6, 1)];
    const bits = [...DIALS.map(q => bezel(q[0], q[1], q[2])), ...DIALS.map(q => pit(q[0], q[1], q[2])), bezel(BALL[0], BALL[1], BALL[2]), pit(BALL[0], BALL[1], BALL[2]), bezel(SCOPE[0], SCOPE[1], SCOPE[2]), pit(SCOPE[0], SCOPE[1], SCOPE[2]),
      ...[-1, 1].flatMap(s => [-1, 0, 1].map(i => onP(box(0, 0, -0.5, 1.2, 2.2, 1, m.dark, 0.25), s * 10.4 * 0.955, 6.6 + i * 4.4, 0, 1))),
      ...LINK.map(x => onP(at(lathe([[1.35, 0], [1.35, 0.7], [1, 0.8]], 10, m.steel), 0, 0, 0, -PI / 2), x, -7.6, 0, 1)), ...[-34, -30.6, -36.6].map((x, i) => toggle(x + 1.6, -9.5 + i * 0.01, i === 1)), ...[13, 17, 21].map((x, i) => toggle(x - 6.4 + 20 * 0, -20 - 4 * 0 - 0 * i, false)).slice(0, 0), ...[-7.5, -2.5, 2.5, 7.5].map((x, i) => toggle(x, -31.4, i === 3)),
      // the ignition lock: a plate, a collar and a barrel with a slot
      onP(at(lathe([[4.1, 0], [4.1, 0.5], [3.5, 0.9], [2.7, 0.9], [2.5, 1.7], [2.05, 1.9], [1.9, 1.5]], LITE ? 14 : 28, m.steel), 0, 0, 0, -PI / 2), LOCK[0], LOCK[1], 0, 1.4)];
    const hudM = [...sides.map(s => tube([[s * 9.4, -12, 60], [s * 9.7, -4, 61.5], [s * 9.2, 5, 65]], 0.55, 6, m.gun)), at(block(17, 2.2, 8, m.dark, { bevel: 0.6 }), 0, -12.6, 62), over(at(lathe([[3.6, 0], [3.4, 0.5], [0, 0.3]], 14, mats.metal('#1e5a48', { gloss: 80 })), 0, -10.3, 62), 1), tube([[0, -11.6, 74], [0, -8.8, 74.5]], 0.3, 5, m.steel)];
    const thigh = s => { const L = [[s * 8.6, -63, -40, 8.8], [s * 8.8, -62.6, -14, 8.7], [s * 9, -62, 6, 8.6], [s * 11, -56, 22, 8.6], [s * 13.4, -51.5, 40, 8], [s * 14.4, -51.4, 49, 7.2], [s * 14, -56, 55, 6.4], [s * 13, -70, 62, 5.6], [s * 12.4, -84, 71, 5]]; return tube(L.map(q => q.slice(0, 3)), u => { const t = u * (L.length - 1), i = min(L.length - 2, floor(t)); return lerp(L[i][3], L[i + 1][3], t - i); }, LITE ? 8 : 14, GL().red); };
    const nose1 = move(loft([{ y: 86, rx: 40, rz: 20 }, { y: 150, rx: 40, rz: 24, z: 6 }, { y: 260, rx: 30, rz: 22, z: 16 }, { y: 380, rx: 17, rz: 15, z: 24 }, { y: 470, rx: 4, rz: 4, z: 29 }]).mesh(LITE ? 12 : 20, 9, m.nose), { at: [0, -31, 0], turn: [PI / 2, 0, 0] });
    return { nose: join(nose1, tube([[0, -60, 465], [0, -61, 560]], 1.4, 5, m.steel), over(move(block(5, 0.4, 210, m.ivory, { bevel: 0 }), { at: [0, -22, 330], turn: [0.115, 0, 0] }), 60)), back: join(...back), seat: join(...seat), walls: join(wall(-1), wall(1)), sides: join(side(-1), side(1)), dash: join(...dash), bits: join(...bits), legs: join(thigh(-1), thigh(1), over(move(block(11.5, 0.8, 15, m.dark, { bevel: 0.3 }), { at: [12.6, -44.4, 33], turn: [-0.14, 0.05, 0] }), 2), over(move(block(10, 0.4, 13.4, m.ivory, { bevel: 0, sides: { top: { m: m.ivory, tex: chartPic(), cut: [2, 3] } } }), { at: [12.6, -43.6, 33], turn: [-0.14, 0.05, 0] }), 3.5), ...[-1].map(s => over(tube(Array.from({ length: 9 }, (_, i) => { const a = lerp(-0.4, PI + 0.4, i / 8); return [s * 12.4 + cos(a) * 9, -53.5 + sin(a) * 9, 34]; }), 1.1, 5, m.dark), 2))), hood, hud: join(...hudM) };
  });
  // The lamps inside: the sun as the aircraft turns under it, the sky, and the panel's own glow.
  function cabin(S) { return lamps({ amb: lerp(0.16, 0.46, S.day), sky: S.H.sky[5][1], ground: '#2c2a30', rim: '#dfeaf6', sun: S.sunIn ? { dir: S.sunIn, power: 1.25 * S.sunK, col: S.H.sun } : null, points: [{ at: [0, -13, 48], col: '#7fd6e6', power: 0.16 * S.pw, reach: 26 }, { at: [30, -6, 40], col: '#ffd9a0', power: 0.42 * S.lamp, reach: 34 }, ...(S.flare > 0.01 ? [{ at: S.flareAt || [-60, 40, 90], col: S.flareCol || '#cfdcff', power: 1.6 * S.flare, reach: 120 }] : [])] }); }
  // A drawing on the panel: f draws in millimetres round a point of it, y down.
  function onPanel(c, P, x, y, z, f) { const a = P.proj(pnl(x, y, z)), b = P.proj(pnl(x + 1, y, z)), d = P.proj(pnl(x, y - 1, z)); if (!a || !b || !d || a[2] < 9 || abs(a[0]) > SX * 3 || abs(a[1]) > SY * 3) return; c.save(); c.transform((b[0] - a[0]) / 10, (b[1] - a[1]) / 10, (d[0] - a[0]) / 10, (d[1] - a[1]) / 10, a[0], a[1]); f(); c.restore(); }
  const say = (c, s, x, y, size, col, w = 700) => { c.fillStyle = col; c.font = w + ' ' + size + 'px monospace'; c.textAlign = 'center'; c.fillText(s, x, y); };
  const dialPic = (name, r, n) => { const id = 'dial' + name; let p = cloudPics.dials?.get(id); if (p) return p; (cloudPics.dials ||= new Map()); const w = LITE ? 160 : 300; p = texture(w, w, c => { c.translate(w / 2, w / 2); c.scale(w / 200, w / 200); disc(c, 0, 0, 98, '#0b0f16'); disc(c, 0, 0, 92, fade(c, -60, -70, 50, 80, '#1c2430', '#0c1118', '#05070b')); for (let i = 0; i <= n * 4; i++) { const a = 2.36 + i * 4.71 / (n * 4), big = i % 4 === 0, hot = i > n * 4 * 0.84; line(c, [[cos(a) * (big ? 68 : 77), sin(a) * (big ? 68 : 77)], [cos(a) * 88, sin(a) * 88]], hot ? '#ff5a48' : '#eef4f4', big ? 5 : 2.4); if (big) say(c, String(i / 4), cos(a) * 52, sin(a) * 52 + 7, 20, hot ? '#ff8a78' : '#eef4f4'); } say(c, name, 0, 40, 16, '#8fd8e8'); }); cloudPics.dials.set(id, p); return p; };
  function dialAt(c, P, q, u, pw, n = 8) {
    const [x, y, r, name] = q; onPanel(c, P, x, y, -0.15, () => {
      const R = r * 10; c.globalAlpha = 0.45 + 0.55 * pw; c.drawImage(dialPic(name, r, n), -R, -R, 2 * R, 2 * R); c.globalAlpha = 1; if (pw > 0) lay(c, () => glow(c, 0, 0, R * 1.1, '#7fd6e6', 0.16 * pw));
      const a = 2.36 + 4.71 * u, A = [cos(a), sin(a)], tip = [A[0] * R * 0.8, A[1] * R * 0.8], n1 = [-A[1] * R * 0.055, A[0] * R * 0.055]; c.save(); c.translate(R * 0.04, R * 0.06); poly(c, [[n1[0] - A[0] * R * 0.2, n1[1] - A[1] * R * 0.2], tip, [-n1[0] - A[0] * R * 0.2, -n1[1] - A[1] * R * 0.2]], 'rgba(0,0,0,.5)'); c.restore();
      poly(c, [[n1[0] - A[0] * R * 0.2, n1[1] - A[1] * R * 0.2], tip, [-n1[0] - A[0] * R * 0.2, -n1[1] - A[1] * R * 0.2]], tint('#8a4a2a', '#ff7a3c', pw)); disc(c, 0, 0, R * 0.12, '#20262e'); disc(c, -R * 0.02, -R * 0.03, R * 0.07, '#8c98a4');
      c.beginPath(); c.arc(0, 0, R * 0.93, PI * 1.08, PI * 1.62); c.arc(-R * 0.12, R * 0.1, R * 0.8, PI * 1.56, PI * 1.14, true); c.closePath(); c.fillStyle = 'rgba(220,238,255,.16)'; c.fill();
    });
  }
  const scopePic = lazy(() => texture(260, 260, c => { c.translate(130, 130); disc(c, 0, 0, 129, '#03150f'); disc(c, 0, 0, 124, fade(c, 0, -120, 0, 120, '#0a3a2a', '#052217', '#02120c')); for (let i = 1; i < 5; i++) { c.beginPath(); c.arc(0, 0, i * 29, 0, tau); c.strokeStyle = 'rgba(110,255,180,.35)'; c.lineWidth = 1.6; c.stroke(); } for (let i = 0; i < 12; i++) { const a = i * tau / 12; line(c, [[cos(a) * (i % 3 ? 108 : 8), sin(a) * (i % 3 ? 108 : 8)], [cos(a) * 120, sin(a) * 120]], 'rgba(110,255,180,.4)', 1.4); } }));
  // blips: [{ x, z (metres, right and ahead), col, hot }]
  function scope(c, P, t, pw, blips, alert) {
    onPanel(c, P, SCOPE[0], SCOPE[1], -0.15, () => { const R = SCOPE[2] * 10; c.beginPath(); c.arc(0, 0, R, 0, tau); c.clip(); disc(c, 0, 0, R, '#070d0c'); if (pw > 0) { c.globalAlpha = 0.25 * min(1, pw * 5) + 0.75 * pw; c.drawImage(scopePic(), -R, -R, 2 * R, 2 * R); const a = t * 2.1; for (let i = 0; i < (LITE ? 8 : 16); i++) { c.fillStyle = rgba('#7dffb8', 0.2 * pw * (1 - i / 16)); c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, R, a - (i + 1) * 0.07, a - i * 0.07); c.fill(); }
        poly(c, [[0, -9], [6, 7], [0, 3], [-6, 7]], '#eafff2'); for (const b of blips) { const d = hypot(b.x, b.z) || 1, k = R * 0.9 * pow(min(1, d / 1400), 0.36) / d, x = b.x * k, y = -b.z * k; if (b.hot) { glow(c, x, y, 26, '#ff4040', 0.9); poly(c, [[x, y - 10], [x + 9, y], [x, y + 10], [x - 9, y]], '#ff5a4a'); } else { glow(c, x, y, 20, b.col, 0.8); disc(c, x, y, 5.6, b.col); disc(c, x, y, 2.4, white); } }
        if (alert > 0) { c.beginPath(); c.arc(0, 0, R * 0.955, 0, tau); c.strokeStyle = rgba('#ff4a3a', alert); c.lineWidth = 7; c.stroke(); } }
      c.beginPath(); c.arc(0, 0, R * 0.95, PI * 1.1, PI * 1.6); c.arc(-R * 0.14, R * 0.12, R * 0.82, PI * 1.54, PI * 1.16, true); c.closePath(); c.globalAlpha = 1; c.fillStyle = 'rgba(220,255,240,.13)'; c.fill(); });
  }
  function horizonBall(c, P, pitch, bank, pw) {
    onPanel(c, P, BALL[0], BALL[1], -0.15, () => { const R = BALL[2] * 10; c.beginPath(); c.arc(0, 0, R, 0, tau); c.clip(); c.globalAlpha = 0.4 + 0.6 * pw; c.save(); c.rotate(bank); const y = clamp(pitch * 70, -R * 1.1, R * 1.1); c.fillStyle = fade(c, 0, y - R, 0, y, '#1c5fa8', '#7cc0ec'); c.fillRect(-R * 1.5, -R * 3, R * 3, R * 3 + y); c.fillStyle = fade(c, 0, y, 0, y + R, '#a87440', '#4a2e18'); c.fillRect(-R * 1.5, y, R * 3, R * 3); line(c, [[-R * 1.5, y], [R * 1.5, y]], white, 2.4); for (const k of [-2, -1, 1, 2]) line(c, [[-14 / abs(k) - 6, y + k * 16], [14 / abs(k) + 6, y + k * 16]], 'rgba(255,255,255,.8)', 1.6); c.restore(); disc(c, 0, 0, R, fade(c, -R, -R, R, R, 'rgba(255,255,255,.2)', 'rgba(0,0,0,0)', 'rgba(0,0,0,.5)')); line(c, [[-34, 0], [-14, 0], [-7, 8], [0, 0], [7, 8], [14, 0], [34, 0]], '#ffd23c', 4); });
  }
  const lampAt = (c, P, x, y, r, col, on, z = -0.75) => onPanel(c, P, x, y, z, () => { disc(c, 0, 0, r, tint('#171b22', col, 0.2)); if (on > 0.01) { disc(c, 0, 0, r, rgba(col, on)); disc(c, -r * 0.25, -r * 0.3, r * 0.4, rgba(white, 0.7 * on)); lay(c, () => { glow(c, 0, 0, r * 3.4, col, 0.75 * on); }); } else disc(c, -r * 0.25, -r * 0.3, r * 0.3, 'rgba(255,255,255,.18)'); });
  // S: the cockpit's state: { P, H, day, sunIn, sunK, pw (panel light), lamp, flare, t, kts, alt, rpm, fuel, link [5], scope, blips, alert, warn [10], strips, pitch, bank, open (canopy), hud }
  let bake1 = null; const PAD = 30;
  function drawStatic(g, S) {
    const M = cockpitMesh(), B = beams(cabin(S), S.P.pos), P = S.P, dr = (m, o) => paint(faces(g, P, m, {}, null, { beams: B, ...o }));
    if (S.noseOn !== false) dr(M.nose); dr(M.back); dr(M.walls); dr(M.sides); dr(M.dash); dr(M.bits); dr(M.seat); dr(M.legs); dr(M.hood);
    if (!LITE) { const st = Array.from({ length: 60 }, (_, i) => { const x = lerp(-44, 44, i / 59); return [P.proj([x, -15.2 - 0.0021 * x * x, 52.1 - 0.0012 * x * x]), P.proj([x + 0.8, -15.2 - 0.0021 * x * x, 52.1 - 0.0012 * x * x])]; }); for (const [a, b] of st) if (a && b) line(g, [a, b], 'rgba(190,196,204,.5)', 1.5); }
    dr(M.hud); if (S.open <= 0) bow(g, S, B, 0);
  }
  function bow(g, S, B, open, fling) { const a = open * 0.62, hinge = [0, -15, -70], R = turn(-a, 0, 0), pl = fling || { at: sub(hinge, app(R, hinge)), R }; paint(faces(g, S.P, canopyMesh(), pl, null, { beams: B })); return pl; }
  // The cockpit hardly changes from one frame to the next, so it is painted on its own plane and used again until the head,
  // the light or the lamps have moved enough to see. A phone waits for a slightly larger change and slides the picture.
  function cockpitPlane(c, S) {
    const cv = c.canvas, M = c.getTransform(), k = hypot(M.a, M.b), pad = PAD * k | 0, w = cv.width + 2 * pad, h = cv.height + 2 * pad, P = S.P, s = S.sunIn || zero, q = [P.yaw, P.pitch, P.pos[0] / 60, P.pos[1] / 60, P.pos[2] / 60, P.f / 900], l = [s[0] * S.sunK * 0.4, s[1] * S.sunK * 0.4, s[2] * S.sunK * 0.4, S.day, S.pw * 0.5, S.lamp * 0.5, S.flare], e1 = LITE ? 0.002 : 0.0012, e2 = 0.012, at3 = [[-34, -14, 51], [34, -14, 51], [0, 26, 56]].map(p => P.proj(p)), pin = at3.every(Boolean) ? at3 : null;
    const old = bake1, same = old && old.w === w && old.h === h && old.H === S.H && old.open === (S.open <= 0) && old.nose === S.noseOn && q.every((v, i) => abs(v - old.q[i]) < e1) && l.every((v, i) => abs(v - old.l[i]) < e2);
    if (!same) { const pic = old?.pic || document.createElement('canvas'); if (pic.width !== w || pic.height !== h) { pic.width = w; pic.height = h; } const g = pic.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); g.lineCap = g.lineJoin = 'round'; g.setTransform(k, 0, 0, k, w / 2, h / 2); const was = seen1; seen1 = { ...was, x0: -SX - PAD, x1: SX + PAD, y0: -SY - PAD, y1: SY + PAD }; try { drawStatic(g, S); } finally { seen1 = was; } bake1 = { pic, w, h, q, l, H: S.H, open: S.open <= 0, nose: S.noseOn, pin }; }
    // An old picture is laid so that three points of the cockpit (two on the panel, one on the bow) are where they are now.
    const b = bake1, A = b.pin, D = A && pin && (A[1][0] - A[0][0]) * (A[2][1] - A[0][1]) - (A[2][0] - A[0][0]) * (A[1][1] - A[0][1]); c.save();
    if (!same || !D) { if (!D) c.translate(-(P.yaw - b.q[0]) * P.f, (P.pitch - b.q[1]) * P.f); }
    else { const m = [0, 1].map(i => { const u = pin[1][i] - pin[0][i], v = pin[2][i] - pin[0][i], X1 = A[1][0] - A[0][0], Y1 = A[1][1] - A[0][1], X2 = A[2][0] - A[0][0], Y2 = A[2][1] - A[0][1], a = (u * Y2 - v * Y1) / D, d = (v * X1 - u * X2) / D; return [a, d, pin[0][i] - a * A[0][0] - d * A[0][1]]; }); c.transform(m[0][0], m[1][0], m[0][1], m[1][1], m[0][2], m[1][2]); }
    c.drawImage(b.pic, -w / 2 / k, -h / 2 / k, w / k, h / k); c.restore();
  }
  const WARN = ['ENG', 'OIL', 'HYD', 'GEN', 'FUEL', 'FIRE', 'CAB', 'NAV', 'ICE', 'LOCK'];
  function instruments(c, S) {
    const P = S.P, t = S.t; scope(c, P, t, S.scope, S.blips || [], S.alert || 0); S.dials.forEach(([u, pw], i) => dialAt(c, P, DIALS[i], u, pw, i === 1 ? 10 : 8)); horizonBall(c, P, S.pitch, S.bank, S.dials[2][1]);
    LINK.forEach((x, i) => lampAt(c, P, x, -7.6, 10, TEAM[i], S.link[i]));
    for (let i = 0; i < 3; i++) onPanel(c, P, -37.2 + i * 2.85, 6.8, -0.05, () => { c.fillStyle = '#06090d'; c.fillRect(-9, -66, 18, 132); const u = S.strips * (0.62 + 0.1 * i + 0.03 * sin(t * 1.7 + i * 2)), n = 12; for (let j = 0; j < n; j++) { const on = j / n < u; c.fillStyle = on ? (j > 9 ? '#ff5a48' : j > 7 ? '#ffc23a' : '#62f0b0') : '#18222a'; c.fillRect(-6.5, 58 - j * 10.4, 13, 7.6); } });
    WARN.forEach((s, i) => onPanel(c, P, 33.1 + (i % 2) * 4.9, 13.6 - (i >> 1) * 3.4, -0.05, () => { const a = S.warn[i] || 0, hot = i === 9 || i === 5 || i === 0; c.fillStyle = a > 0.02 ? tint('#1a1412', hot ? '#ff4636' : '#ffb52e', a) : '#1a1f26'; c.fillRect(-21, -13, 42, 26); say(c, s, 0, 6, 15, a > 0.4 ? '#1c0d06' : '#6d7985'); if (a > 0.05) lay(c, () => glow(c, 0, 0, 52, hot ? '#ff4636' : '#ffb52e', 0.5 * a)); }));
    // the ring round the lock
    onPanel(c, P, LOCK[0], LOCK[1], -0.95, () => { c.beginPath(); c.arc(0, 0, 31, 0, tau); c.strokeStyle = tint('#3a3226', S.pw > 0.4 ? '#7dffb8' : '#ffc23a', max(S.lamp * 0.8, S.pw)); c.lineWidth = 3; c.stroke(); });
  }
  // The head-up glass, and what is written on it. marks: [{ v (a direction in the cockpit), kind, col, name, dist }]
  function headUp(c, S) {
    const P = S.P, a = S.hud, G = [[-9.3, -10.6, 61], [9.3, -10.6, 61], [8.9, 4.6, 65], [-8.9, 4.6, 65]].map(p => P.proj(p)); if (G.some(q => !q)) return;
    poly(c, G, fade(c, G[0][0], G[0][1], G[2][0], G[2][1], 'rgba(120,230,210,.10)', 'rgba(150,220,235,.03)', 'rgba(220,245,255,.13)'), 'rgba(205,235,245,.5)', 2.4); line(c, [G[3], G[2]], 'rgba(255,255,255,.65)', 3);
    if (a <= 0.01) return; const o = P.proj([0, 0, 1e4]), k = P.f / 700, col = S.alert > 0.5 ? '#ff7a5a' : '#8dffc4'; if (!o) return;
    c.save(); c.globalAlpha *= a; c.lineCap = 'butt'; c.save(); c.beginPath(); G.forEach(q => c.lineTo(q[0], q[1])); c.closePath(); c.clip();
    c.translate(o[0], o[1]); c.save(); c.rotate(S.bank); for (let d = -60; d <= 60; d += 10) { const y = (S.pitch - d * PI / 180) * P.f; if (abs(y) > 190 * k) continue; const w = (d ? 46 : 96) * k; for (const s of sides) line(c, [[s * 20 * k, y], [s * w, y], ...(d ? [[s * w, y + (d > 0 ? 8 : -8) * k]] : [])], rgba(col, 0.95), 3.2 * k); if (d) say(c, String(abs(d)), -58 * k, y + 5 * k, 16 * k, rgba(col, 0.95)); } c.restore();
    c.beginPath(); c.arc(0, 0, 9 * k, 0, tau); c.strokeStyle = col; c.lineWidth = 2.6 * k; c.stroke(); for (const s of sides) line(c, [[s * 9 * k, 0], [s * 26 * k, 0]], col, 2.6 * k); c.restore();
    for (const m of S.marks || []) { const q = P.proj(app([1, 0, 0, 0, 1, 0, 0, 0, 1], m.v)); if (!q || abs(q[0]) > SX * 1.3 || abs(q[1]) > SY * 1.3) continue; const [x, y] = q, r = m.r * k; c.save(); c.globalAlpha *= m.a ?? 1; if (m.hot) { for (let i = 0; i < 4; i++) { const sx = i % 2 ? 1 : -1, sy = i > 1 ? 1 : -1; line(c, [[x + sx * r, y + sy * r * 0.55], [x + sx * r, y + sy * r], [x + sx * r * 0.55, y + sy * r]], '#ff5a4a', 4 * k); } } else { line(c, [[x - 10 * k, y - r - 12 * k], [x, y - r - 3 * k], [x + 10 * k, y - r - 12 * k]], m.col, 3.4 * k); say(c, m.name, x, y - r - 19 * k, 21 * k, m.col, 800); } c.restore(); }
    c.restore();
  }
  // Two mirrors on the bow. behind: what is behind us, as directions in the cockpit: { v, size, kind }.
  function mirrors(c, S, pl) {
    const P = S.P; MIRRORS.forEach((m, i) => { const c4 = [[-6.1, -2.8], [6.1, -2.8], [6.1, 2.8], [-6.1, 2.8]].map(([x, y]) => P.proj(add(pl.at, app(pl.R, [m[0] + x, m[1] + y, m[2] - 0.75])))); if (c4.some(q => !q)) return;
      const cx = (c4[0][0] + c4[2][0]) / 2, cy = (c4[0][1] + c4[2][1]) / 2, w = c4[1][0] - c4[0][0]; if (cy < -SY - 90 || abs(cx) > SX + abs(w)) return; c.save(); c.beginPath(); c4.forEach(q => c.lineTo(q[0], q[1])); c.closePath(); c.clip(); c.translate(cx, cy); c.save(); c.rotate(-S.bank); const y = S.pitch * w * 0.8, H = S.H; c.fillStyle = fade(c, 0, y - w * 0.5, 0, y + w * 0.05, H.sky[6][1], H.sky[3][1], H.sky[1][1]); c.fillRect(-w, -w * 1.5, 2 * w, 3 * w); c.fillStyle = S.under || H.mid; c.fillRect(-w, y, 2 * w, w * 2); c.restore(); if (S.fog > 0) { c.fillStyle = rgba(H.mid, S.fog); c.fillRect(-w, -w, 2 * w, 2 * w); }
      if (S.behind) for (const b of S.behind) { const x = (-b.x * 0.9 + (i ? -0.12 : 0.12)) * w, yy = -b.y * w * 0.9, r = b.size * w; if (b.smoke) { alpha(c, 0.8 * b.smoke, () => c.drawImage(cloudPic(hour('storm'), 1), x - r * 2.2, yy - r * 1.6, r * 4.4, r * 3.2)); continue; } c.save(); c.translate(x, yy); c.rotate(b.roll || 0); for (const s of sides) { c.beginPath(); c.moveTo(s * r * 0.15, -r * 0.1); c.quadraticCurveTo(s * r * 1.5, -r * 0.5, s * r * 1.9, -r * 0.95); c.quadraticCurveTo(s * r * 1.2, -r * 0.1, s * r * 0.15, r * 0.24); c.fillStyle = '#1a1528'; c.fill(); c.beginPath(); c.moveTo(s * r * 0.1, r * 0.1); c.quadraticCurveTo(s * r * 0.9, r * 0.4, s * r * 1.2, r * 0.95); c.quadraticCurveTo(s * r * 0.6, r * 0.55, 0, r * 0.36); c.fill(); } disc(c, 0, 0, r * 0.4, '#241c36'); lay(c, () => { glow(c, 0, 0, r * 1.3, '#ff3558', 0.95); }); disc(c, 0, 0, r * 0.17, '#ffd0d6'); c.restore(); }
      c.fillStyle = fade(c, -w / 2, -w * 0.2, w / 2, w * 0.24, 'rgba(255,255,255,.28)', 'rgba(255,255,255,0)', 'rgba(0,0,10,.25)'); c.fillRect(-w, -w, 2 * w, 2 * w); c.restore(); });
  }
  // The canopy's glass: long soft reflections that slide as the head and the sun move, and rain or cracks when there are any.
  function glassOver(c, S) {
    const P = S.P, a = S.glass ?? 1; if (a <= 0) return; const g = (an, z, r = 0) => { const q = bowIn(an, 2 + r); return P.proj([q[0] * (1 - max(0, z - 50) * 0.004), q[1], z]); };
    const slide = (S.sunIn ? S.sunIn[0] * 0.5 : 0); for (const [a0, z0, z1, w, al] of [[2.45, 58, 150, 44, 0.075], [2.3, 58, 150, 12, 0.13], [0.62, 58, 130, 26, 0.07]]) { const A = Array.from({ length: 9 }, (_, i) => g(a0 + slide * 0.35 + 0.1 * sin(i * 0.5), lerp(z0, z1, i / 8))).filter(Boolean); if (A.length > 2) line(c, A, rgba('#eaf6ff', al * a * (0.6 + 0.6 * S.sunK)), w); }
    if (S.rain > 0.01) for (let i = 0; i < (LITE ? 40 : 90); i++) { const an = noise(i) * tau, u = frac(noise(i + 5) + S.t * (0.5 + 0.5 * noise(i + 6))), r0 = 90 + u * u * 900, x = cos(an) * r0, y = sin(an) * r0 * 0.8 - 60, L = 20 + 120 * u; line(c, [[x, y], [x + cos(an) * L, y + sin(an) * L * 0.8]], rgba('#dcebff', S.rain * 0.4 * u), 1 + 2.4 * u); if (i % 3 === 0) { const bx = (noise(i + 20) * 2 - 1) * SX, by = (noise(i + 21) * 1.3 - 1) * SY + 40 * frac(S.t * 0.2 + noise(i + 22)); disc(c, bx, by, 2 + 5 * noise(i + 23), rgba('#e8f2ff', 0.22 * S.rain)); disc(c, bx - 1, by - 1.5, 1.6, rgba(white, 0.6 * S.rain)); } }
    if (S.crack > 0) cracks(c, S);
  }
  // A hit on the left of the glass: a few big shards round one point. Some let go and drift off in the wind.
  const SHARDS = lazy(() => { const n = 7, out = [], ang = Array.from({ length: n }, (_, i) => i / n * tau + (noise(i + 300) - 0.5) * 0.5), R = [0, 1.15, 2.9, 7], pt = (i, j) => { const a = ang[i % n] + (noise(i % n * 3 + j * 7 + 310) - 0.5) * 0.24, r = R[j] * (0.85 + 0.3 * noise(i % n * 5 + j * 3 + 320)); return [cos(a) * r * 10.5, sin(a) * r * 8]; }; for (let j = 0; j < 3; j++) for (let i = 0; i < n; i++) { const q = j ? [pt(i, j), pt(i, j + 1), pt(i + 1, j + 1), pt(i + 1, j)] : [[0, 0], pt(i, 1), pt(i + 1, 1)]; out.push({ q, i, j, m: q.reduce((s, p) => [s[0] + p[0] / q.length, s[1] + p[1] / q.length], [0, 0]), out: j === 0 || (j === 1 && noise(i + 330) > 0.66) }); } return out; });
  function cracks(c, S) {
    const P = S.P, u = S.crack, at0 = [-15, 4, 58], age = S.age || 0; for (const s of SHARDS()) {
      const grow1 = clamp((u - s.j * 0.22) / 0.4, 0, 1); if (grow1 <= 0) continue; let off = zero, rot = 0; if (s.out && age > 0.05) { const v = age * (0.5 + 0.8 * noise(s.i + s.j * 9)); off = [s.m[0] * 0.4 * v + v * 3 * (noise(s.i) - 0.5), -s.m[1] * 0.2 * v - v * 2, -min(50, v * v * 5 + v * 5)]; rot = v * (noise(s.i + 2) - 0.5) * 3; if (off[2] < -48) continue; }
      const q = s.q.map(p => { const x = p[0] - s.m[0], y = p[1] - s.m[1], a = cos(rot), b = sin(rot); return P.proj([at0[0] + s.m[0] + x * a - y * b + off[0], at0[1] - (s.m[1] + x * b + y * a) + off[1], at0[2] + off[2] + 0.12 * abs(p[0]) * -1 + (s.out ? y * sin(rot * 1.7) : 0)]); }); if (q.some(p => !p)) continue;
      const lit = 0.05 + 0.11 * noise(s.i * 3 + s.j); alpha(c, grow1 * clamp((48 + off[2]) / 16, 0, 1), () => { if (s.out && age > 0.08) { const a = q[0], b = q[floor(q.length / 2)]; poly(c, q, fade(c, a[0], a[1], b[0], b[1], 'rgba(250,254,255,.72)', 'rgba(190,220,240,.16)', 'rgba(235,248,255,.5)')); line(c, [...q.slice(0, 3)], rgba(white, 0.95), 2.6); } else { poly(c, q, rgba('#e4f3ff', lit)); line(c, [...q, q[0]], 'rgba(20,32,52,.45)', 5); line(c, [...q, q[0]], rgba('#f2fbff', 0.9), 2.2); } }); }
  }

  // ---- The ground seen from the air. A flat shape takes on the air's colour with distance, worked out from its height on screen. ----
  HOURS.leaf = { sky: HOURS.noon.sky, hi: '#b4cf7e', mid: '#557f4a', lo: '#1c3a2e', haze: '#c5dcea', sun: '#fff3d4' };
  HOURS.leafDawn = { sky: HOURS.dawn.sky, hi: '#d9c98a', mid: '#54734e', lo: '#23394a', haze: '#d9cfc0', sun: '#ffe2ae' };
  const airy = (col, H, d, far = 5200) => tint(col, H.haze, 1 - Math.exp(-d / far));
  function floorFill(c, P, H, col, y = 0, far) {
    const h = P.pos[1] - y; return q => { const dist = sy => { const e = P.pitch - Math.atan(sy / P.f); return e > -0.004 ? 1e6 : h / sin(-e); }; let a = Infinity, b = -Infinity; for (const p of q) { a = min(a, p[1]); b = max(b, p[1]); } a = max(a, seen1.y0); b = min(b, seen1.y1); if (b - a < 2) return airy(col, H, dist((a + b) / 2), far); const g = c.createLinearGradient(0, a, 0, b); for (const u of [0, 0.08, 0.25, 0.5, 1]) g.addColorStop(u, airy(col, H, dist(lerp(a, b, u)), far)); return g; };
  }
  const flat = (c, P, H, pts, col, y = 0, far) => space.face(c, P, pts.map(p => [p[0], y, p[1]]), floorFill(c, P, H, col, y, far));
  const strip = (c, P, H, x0, z0, x1, z1, col, y, far) => flat(c, P, H, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], col, y, far);
  // Many small flat marks of one colour, in one fill.
  function marks(c, P, list, col, y = 0) { c.beginPath(); let n = 0; for (const [x0, z0, x1, z1] of list) { const q = [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]].map(p => P.view(p)), v = q.every(p => p[2] > P.near) ? q : space.clipNear(q, P.near); if (v.length < 3) continue; for (let i = 0; i < v.length; i++) v[i] = P.screen(v[i]); if (abs(v[0][1] - v[2][1]) < 0.25) continue; c.moveTo(v[0][0], v[0][1]); for (let i = 1; i < v.length; i++) c.lineTo(v[i][0], v[i][1]); c.closePath(); n++; } if (n) { c.fillStyle = col; c.fill(); } }
  function hills(c, P, H, col, el, seed, far = 0.6) { const pts = []; for (let i = 0; i <= 60; i++) { const az = P.yaw + (i / 60 - 0.5) * 2.6, e = el * (0.35 + 0.65 * fbm(az * 3.1 + seed, seed, 4)) , p = space.farPoint(P, az, e); if (p) pts.push([p[0], p[1]]); } if (pts.length < 3) return; const y = P.horizon, base = tint(col, H.haze, far); c.beginPath(); pts.forEach(p => c.lineTo(p[0], p[1])); c.lineTo(pts[pts.length - 1][0], y + 6); c.lineTo(pts[0][0], y + 6); c.closePath(); c.fillStyle = fade(c, 0, y - P.f * tan(el), 0, y, light(base, 0.08), tint(base, H.haze, 0.55)); c.fill(); }
  function sea(c, P, H, sun, pts, y = -2) { const q = flat(c, P, H, pts, tint('#1d6d9c', H.sky[4][1], 0.25), y, 9000); if (!q || LITE) return; c.save(); c.beginPath(); q.forEach(p => c.lineTo(p[0], p[1])); c.closePath(); c.clip(); const s = P.proj(add(P.pos, sun, 1e5)), x0 = s ? s[0] : 0; for (let i = 0; i < 90; i++) { const u = noise(i) ** 2, yy = P.horizon + 4 + u * 330, w = (6 + 60 * u) * (0.4 + noise(i + 1)); line(c, [[x0 + (noise(i + 2) - 0.5) * (120 + 900 * u) - w / 2, yy], [x0 + (noise(i + 2) - 0.5) * (120 + 900 * u) + w / 2, yy]], rgba(H.sun, 0.5 * (1 - u * 0.6)), 1 + 2 * u); } c.restore(); }
  const sunlight = (S1, H, sun, o = {}) => lamps({ amb: 0.5, sky: H.sky[5][1], ground: tint(H.lo, '#6b6258', 0.4), rim: light(H.haze, 0.4), sun: { dir: sun, power: 1.35, col: H.sun }, ...o });

  // ---- The base by the sea, at first light. The runway lies along z from 0. ----
  const AM = lazy(() => ({ wall: mats.paint('#cdd3d2', { spec: 0.2 }), roof: mats.metal('#8fa3ad', { metal: 0.35 }), rib: mats.metal('#6b7c86', { metal: 0.3 }), dark: mats.matte('#1c222b'), door: mats.paint('#b8c1c4'), red: mats.paint('#c9303c'), white: mats.paint('#f2f2ee'), glass: mats.metal('#3b6880', { gloss: 60, spec: 2 }), lampM: mats.glow('#ffe1a0'), green: mats.paint('#5d6b4c'), steel: mats.metal('#9aa5ad'), rubber: mats.matte('#15181d'), orange: mats.paint('#f08a24') }));
  const shed = lazy(() => { const m = AM(), W = 34, D = 52, n = LITE ? 8 : 16, arc = (u, k = 1) => [-cos(u * PI) * W * k, 4 + sin(u * PI) * 17 * k]; const roof = surface((u, v) => { const q = arc(u); return [q[0], q[1], lerp(0, D, v)]; }, n, 4, m.roof), front = plate([[-W, 0], [W, 0], ...Array.from({ length: n + 1 }, (_, i) => arc(1 - i / n))], 1, m.wall, {}), hole = over(move(plate([[-W * 0.78, 0], [W * 0.78, 0], [W * 0.78, 13], [W * 0.5, 16.5], [-W * 0.5, 16.5], [-W * 0.78, 13]], 0.3, m.dark, {}), { at: [0, 0, -0.2] }), 2);
    return join(roof, box(-W, 2, D / 2, 1, 4, D, m.wall), box(W, 2, D / 2, 1, 4, D, m.wall), front, hole, ...[-1, 1].map(s => over(box(s * W * 0.62, 6.6, -0.8, 11, 13, 0.8, m.door), 4)), over(box(0, 19, -0.8, 15, 2.6, 0.6, m.red), 4), ...[-0.5, 0, 0.5].map(k => over(box(k * W * 0.9, 15.4, -0.9, 3.4, 0.7, 0.5, m.lampM), 6)), ...[0, 0.33, 0.66, 1].map(v => tube(Array.from({ length: n + 1 }, (_, i) => { const q = arc(i / n, 1.012); return [q[0], q[1], v * D]; }), 0.5, 4, m.rib))); });
  const towerMesh = lazy(() => { const m = AM(); return join(at(lathe([[5, 0], [4.2, 6], [3.8, 26], [5.4, 30], [7.4, 32]], 10, m.white), 0, 0, 0), ...[10, 18].map(y => over(at(lathe([[4.3, 0], [4.2, 1.6]], 10, m.red), 0, y, 0), 0.5)), at(lathe([[7.6, 0], [9, 5.6], [8.8, 5.8]], 8, m.glass), 0, 32, 0), ...Array.from({ length: 8 }, (_, i) => { const a = i / 8 * tau; return tube([[cos(a) * 7.7, 32, sin(a) * 7.7], [cos(a) * 9.1, 37.8, sin(a) * 9.1]], 0.25, 4, m.steel); }), at(lathe([[9.8, 0], [9.8, 1.2], [3, 2.4], [0, 2.6]], 8, m.white), 0, 37.6, 0), tube([[0, 40, 0], [0, 52, 0]], 0.25, 4, m.steel), box(3, 42, 0, 4.4, 1.4, 1, m.red), box(-14, 3.5, 4, 22, 7, 14, m.wall, 0.3), over(box(-14, 4.4, -3.2, 18, 2, 0.4, m.glass), 1)); });
  const truckMesh = lazy(() => { const m = AM(); return join(box(0, 1.5, 1.4, 2.4, 2, 5.4, m.green, 0.2), box(0, 1.6, 5, 2.3, 2.2, 1.8, m.green, 0.3), over(box(0, 2.1, 5.95, 2, 0.8, 0.1, m.glass), 0.3), at(lathe([[1.2, 0], [1.2, 5]], 9, m.steel), 0, 2.7, -1.2, PI / 2), ...[-1, 1].flatMap(s => [-0.4, 2, 4.9].map(z => at(lathe([[0, 0], [0.55, 0], [0.55, 0.4], [0, 0.4]], 9, m.rubber), s * 1.2, 0.55, z, 0, 0, -s * PI / 2)))); });
  const dishMesh = lazy(() => { const m = AM(); return join(box(0, 4, 0, 9, 8, 9, m.wall, 0.3), tube([[0, 8, 0], [0, 13, 0]], 0.8, 6, m.steel), move(join(at(lathe([[0, 0], [3, 0.5], [5.4, 1.8], [6.6, 3.2]], 14, { ...m.white, two: true }), 0, 0, 0, PI / 2), tube([[0, 0, 0.4], [0, 0, 5]], 0.2, 4, m.steel)), { at: [0, 14.5, 0], turn: [-0.5, 0, 0] })); });
  const crew = lazy(() => figure('person', { look: { jacket: '#e7762a', hair: '#1c1a20', trousers: '#2c3444', suit: '#e7762a' } }));
  const BASE = [...[0, 1, 2, 3].map(i => [shed, [250, 0, 260 + i * 96], [0, -PI / 2, 0], 1]), [shed, [-240, 0, 420], [0, PI / 2, 0], 1], [towerMesh, [150, 0, 640], [0, 0.4, 0], 1], [dishMesh, [-170, 0, 250], [0, 2.4, 0], 1], [dishMesh, [190, 0, 860], [0, -2, 0], 1.3], ...[[96, 190, 0.2], [118, 236, 1.5], [104, 410, -0.3], [-92, 300, 2.6], [128, 520, 3]].map(([x, z, a]) => [truckMesh, [x, 0, z], [0, a, 0], 1.15])];
  // Nine trainers parked on the far apron, which we look down on from the climbing turn.
  const trainer = lazy(() => { const w = mats.paint('#eef0ec'), r = mats.paint('#d8283a'), g = mats.metal('#2a3a4e'); return join(hull([[-5, 0.5, 0.5], [-1, 0.95, 0.85], [2.4, 0.7, 0.8], [5.4, 0.1, 0.1, -0.2]], 9, 6, w), over(hull([[0.4, 0.05, 0.05, 0.8], [1.4, 0.5, 0.5, 0.8], [3, 0.05, 0.05, 0.6]], 7, 3, g), 0.4), both(() => join(foil([[0.7, 1.6], [5.6, -0.4], [5.6, -1.7], [0.7, -1.6]], 0, 0.22, w), over(foil([[4.6, 0], [5.6, -0.4], [5.6, -1.7], [4.6, -1.7]], 0.06, 0.1, r, 0), 0.3), foil([[0.3, -3.6], [2.2, -4.4], [2.2, -5.2], [0.3, -5]], 0.3, 0.14, w))), fin([[-3.4, 0], [-4.8, 2], [-5.6, 2], [-5.2, 0]], 0, 0.3, 0, r)); });
  BASE.push(...[0, 1, 2, 3, 4].map(i => [shed, [612, 0, 760 + i * 92], [0, -PI / 2, 0], 1]), [towerMesh, [388, 0, 960], [0, 1.2, 0], 1], [dishMesh, [360, 0, 1180], [0, 1, 0], 1.6], ...Array.from({ length: 9 }, (_, i) => [trainer, [440 + (i % 3) * 34, 1.6, 850 + floor(i / 3) * 76], [0, i % 3 === 1 ? 0.5 : 0.35, 0], 1.7]), ...[[420, 1100, 0.6], [470, 1130, 1.9], [402, 880, 0.1], [520, 800, 2.4]].map(([x, z, a]) => [truckMesh, [x, 0, z], [0, a, 0], 1.3]));
  const TREES = lazy(() => Array.from({ length: LITE ? 70 : 150 }, (_, i) => { const s = i % 3 ? 1 : -1; return [s * (s > 0 && i % 2 ? 690 + 220 * noise(i + 3) : 330 + 190 * noise(i + 3)), 0, -150 + 2700 * noise(i), 9 + 10 * noise(i + 7)]; }).filter(q => !(q[0] > 300 && q[0] < 680 && q[2] > 640 && q[2] < 1260)));
  function airbase(c, P, H, HL, sun, L, items, t, w, h) {
    const coast = -430, far = 26000, alt = P.pos[1];
    hills(c, P, H, '#4a6a86', 0.075, 4, 0.62); hills(c, P, H, '#3f6656', 0.042, 9, 0.42);
    strip(c, P, H, -far, -far, far, far, '#7d9560');
    sea(c, P, H, sun, [[-far, -far], [coast - 60, -far], [coast - 90, -900], [coast + 20, 300], [coast - 60, 1500], [coast + 180, 3200], [coast + 900, 4600], [far, 6400], [far, far], [-far, far]], 0);
    flat(c, P, H, [[coast - 60, -2000], [coast - 26, -2000], [coast - 54, -900], [coast + 58, 300], [coast - 22, 1500], [coast + 220, 3200], [coast + 180, 3200], [coast - 60, 1500], [coast + 20, 300], [coast - 90, -900]], '#e6d5a6', 0.02);
    if (alt < 1500) { for (let i = -2; i < 26; i++) strip(c, P, H, -330, i * 120, -60, i * 120 + 60, '#86a068', 0.03); for (let i = -2; i < 26; i++) strip(c, P, H, 40, i * 120 + 1000, 330, i * 120 + 1060, '#88a269', 0.03); }
    strip(c, P, H, 90, 150, 240, 940, '#a4a9a8', 0.04); strip(c, P, H, -240, 200, -84, 520, '#a1a6a5', 0.04); strip(c, P, H, 340, 720, 640, 1210, '#a4a9a8', 0.04); strip(c, P, H, 96, 930, 344, 962, '#8a9194', 0.05); strip(c, P, H, 76, -40, 100, 2500, '#8a9194', 0.05); for (const z of [-20, 700, 1500, 2400]) strip(c, P, H, 20, z, 90, z + 34, '#8a9194', 0.05);
    strip(c, P, H, -36, -90, 36, 2660, '#8d948f', 0.05); strip(c, P, H, -30, -80, 30, 2640, '#5a626c', 0.06);
    if (alt < 900) { const jl = []; for (let i = -1; i < 52; i++) jl.push([-30, i * 50, 30, i * 50 + 0.5]); marks(c, P, jl, 'rgba(30,36,44,.5)', 0.07); marks(c, P, [-7.5, -3, 3, 7.5].map(x => [x - 0.9, -20, x + 0.9, 560]), 'rgba(26,30,38,.33)', 0.07);
      const w1 = []; for (let i = 0; i < 44; i++) w1.push([-0.6, 60 + i * 58, 0.6, 92 + i * 58]); for (const s of sides) { w1.push([s * 28 - 0.6, -70, s * 28 + 0.6, 2630]); for (let i = 0; i < 6; i++) w1.push([s * (4 + i * 4) - 1.2, -10, s * (4 + i * 4) + 1.2, 26]); for (const z of [170, 330, 480]) for (let j = 0; j < 3; j++) w1.push([s * (8 + j * 3.4) - 1.1, z, s * (8 + j * 3.4) + 1.1, z + 26]); } marks(c, P, w1, airy('#f4f4ec', H, max(20, alt)), 0.08);
      marks(c, P, [[87.6, -40, 88.4, 2500], ...[190, 300, 410, 520].map(z => [110, z, 236, z + 0.7])], '#e8bb3c', 0.08); marks(c, P, [[100, 945.6, 560, 946.6], ...[0, 1, 2].map(i => [440 + i * 34 - 0.5, 800, 440 + i * 34 + 0.5, 1060]), ...[0, 1, 2, 3, 4].map(i => [540, 760 + i * 92 - 0.5, 600, 760 + i * 92 + 0.5])], '#e8bb3c', 0.09); }
    for (const [x, y, z, r] of TREES()) items.push({ d: depthKey(P, [x, y, z]), draw: () => { puffAt(c, P, HL, [x, r * 0.75, z], r * 1.25, floor(noise(x) * 4), 1, 0, 0.95); } });
    if (alt < 1400) for (const [M, p, a, s] of BASE) { const v = P.view(p); if (v[2] < -40 || v[2] > 2600) continue; items.push({ d: depthKey(P, [p[0], 8, p[2]]), draw: () => paint(faces(c, P, M(), { at: p, turn: a, scale: s }, L, {})) }); }
    if (alt < 260) { for (let i = -2; i < 40; i++) for (const s of sides) spot(c, P, [s * 31.5, 0.6, i * 40], 1.5, i > 34 ? '#ff6a5a' : '#fff0c0', 0.95); for (let i = 0; i < 40; i++) spot(c, P, [76, 0.5, i * 46], 1, '#5aa0ff', 0.8); }
    // the windsock, filled by the sea wind
    { const p = [-62, 9, 150], M = AM(); if (P.view(p)[2] > 4 && alt < 300) items.push({ d: depthKey(P, p), draw: () => { space.seg(c, P, [p[0], 0, p[2]], p, '#e8ecee', max(1.2, 0.35 * P.f / P.view(p)[2])); const pts = Array.from({ length: 7 }, (_, i) => [p[0] + i * 1.1, p[1] - 0.1 * i * i * 0.22 + 0.25 * sin(t * 5 - i * 0.9) * i * 0.2, p[2] + 0.3 * i]); for (let i = 0; i < 6; i++) paint(faces(c, P, tube0([pts[i], pts[i + 1]], 1 - i * 0.1, 6, i % 2 ? M.white : M.red), {}, L, {})); } }); }
  }

  // ---- The city on the bay: blocks of 96 metres on a grid, one tower to a block. ----
  const CELL = 96, LOOKS = [['#4d5a6a', '#aab2b8', '#e4e2da'], ['#27465f', '#5e8aa6', '#a9cfe0'], ['#6b4a42', '#b98d77', '#e2c3a8'], ['#59606c', '#d2d4d2', '#f5f2ea'], ['#24505a', '#4f8f94', '#a8d2cc'], ['#3a3f52', '#7f879b', '#c3c8d4']], palOf = new Map();
  let lanes = null; // [x, y, z] along the flight, so that nothing stands in its way
  const blockAt = new Map(), DOWN = [-250, 4850]; // the second heart of the city, set under the place where we fall
  const riverX = z => -500 + 170 * sin(z / 520) + 60 * sin(z / 190 + 1);
  function cityBlock(gx, gz) {
    const id = gx * 4096 + gz; let b = blockAt.get(id); if (b !== undefined) return b; const n = i => noise(gx * 31.7 + gz * 57.1 + i * 3.3), cx = (gx + 0.5) * CELL + (gx === 0 ? 13 : gx === -1 ? -13 : 0), cz = (gz + 0.5) * CELL, mid1 = min(1, Math.exp(-(((cx - 60) / 900) ** 2 + ((cz - 1500) / 1300) ** 2)) + 0.9 * Math.exp(-(((cx - DOWN[0]) / 520) ** 2 + ((cz - DOWN[1]) / 620) ** 2)));
    let h = 22 + 40 * n(1) + (60 + 270 * n(2) ** 1.7) * mid1; const hw = 28 + 9 * n(3), hd = 28 + 9 * n(4); let green = n(5) > 0.93 || hypot(cx - 130, cz - 4720) < 190; const wet = abs(cx - riverX(cz)) < 118;
    if (lanes) for (const [x, y, z] of lanes) if (abs(x - cx) < hw + 9 && abs(z - cz) < hd + 9) h = min(h, y - 24); if (h < 16) green = true;
    b = { cx, cz, gx, gz, h, green, wet, seed: gx * 97 + gz * 13, look: floor(n(6) * LOOKS.length), parts: [] };
    if (!green && !wet) { const two = h > 95 && n(7) > 0.35, y1 = two ? h * (0.45 + 0.25 * n(8)) : h; b.parts.push([cx - hw, cx + hw, cz - hd, cz + hd, 0, y1]); if (two) { const k = 0.55 + 0.25 * n(9); b.parts.push([cx - hw * k, cx + hw * k, cz - hd * k, cz + hd * k, y1, h]); if (h > 190 && n(10) > 0.4) b.parts.push([cx - hw * k * 0.5, cx + hw * k * 0.5, cz - hd * k * 0.5, cz + hd * k * 0.5, h, h + 24]); } }
    blockAt.set(id, b); return b;
  }
  const palFor = (i, H, q) => { const id = i + '|' + H.a + H.b + H.u + '|' + q; let p = palOf.get(id); if (!p) palOf.set(id, p = LOOKS[i].map(col => tint(col, H.haze, q / 10))); return p; };
  // A building too far off to count its windows: three lit faces, and its storeys as dashed lines, one stroke a wall.
  function farTower(c, P, s, look, scale) {
    const V = [0, 1, 2, 3, 4, 5, 6, 7].map(i => P.view([i & 1 ? s[1] : s[0], i & 4 ? s[5] : s[4], i & 2 ? s[3] : s[2]])); if (V.some(v => v[2] <= P.near)) return; const Q = V.map(P.screen), [d, w, r] = look.pal, sn = look.sun;
    for (const [q, n] of [[[0, 1, 5, 4], [0, 0, -1]], [[3, 2, 6, 7], [0, 0, 1]], [[2, 0, 4, 6], [-1, 0, 0]], [[1, 3, 7, 5], [1, 0, 0]], [[4, 5, 7, 6], [0, 1, 0]]]) {
      const p = q.map(i => Q[i]); if (space.area(p) >= -4) continue; const k = 0.4 + 0.75 * max(0, dot(n, sn)) + 0.1 * n[1], col = k > 1 ? light(w, min(0.5, k - 1)) : deep(w, 1 - k); poly(c, p, col);
      if (n[1]) { line(c, [...p, p[0]], light(r, 0.15), 1.1); const roof = clamp((-space.area(p) * seen1.px * seen1.px - (LITE ? 380 : 90)) / (LITE ? 300 : 120), 0, 1); if (roof > 0) alpha(c, roof, () => { const at2 = (u, v) => { const a = mid(p[0].concat(0), p[1].concat(0), u), b = mid(p[3].concat(0), p[2].concat(0), u); return mid(a, b, v); }, j = noise(s[0] * 0.37 + s[2]), a = 0.18 + 0.3 * j, b = 0.2 + 0.32 * noise(j * 50); poly(c, [at2(0.1, 0.1), at2(0.9, 0.1), at2(0.9, 0.9), at2(0.1, 0.9)], deep(w, 0.3 + 0.25 * j)); poly(c, [at2(a, b), at2(a + 0.32, b), at2(a + 0.32, b + 0.28), at2(a, b + 0.28)], light(r, 0.1)); poly(c, [at2(a, b), at2(a + 0.32, b), at2(a + 0.32, b - 0.09), at2(a, b - 0.09)], deep(d, 0.35)); }); continue; }
      const tall = hypot(p[3][0] - p[0][0], p[3][1] - p[0][1]), across = hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]); const rows = clamp(round((s[5] - s[4]) / 13), 2, 14), cols = 6, step = across / cols, seen = clamp((tall * seen1.px / rows - 2) / 1.6, 0, 1) * clamp((across * seen1.px - 6) / 6, 0, 1); if (seen <= 0) continue; const ga = c.globalAlpha; c.globalAlpha = ga * seen;
      c.beginPath(); for (let i = 0; i < rows; i++) { const u = (i + 0.6) / (rows + 0.3), a = mid(p[0].concat(0), p[3].concat(0), u), b = mid(p[1].concat(0), p[2].concat(0), u); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); } if (step * seen1.px > 2.6) c.setLineDash([step * 0.62, step * 0.38]); else c.globalAlpha *= 0.66; c.lineDashOffset = -step * 0.2; c.lineCap = 'butt'; c.strokeStyle = tint(deep(d, 0.1), look.glass, 0.18 + 0.4 * max(0, dot(n, sn))); c.lineWidth = tall / rows * 0.5; c.stroke(); c.setLineDash([]); c.lineCap = 'round'; c.globalAlpha = ga;
    }
  }
  // A near building: glass in whole storeys with the piers laid over it, so a wall costs its rows plus its columns.
  function gridTower(c, P, s, look, seed) {
    const V = [0, 1, 2, 3, 4, 5, 6, 7].map(i => P.view([i & 1 ? s[1] : s[0], i & 4 ? s[5] : s[4], i & 2 ? s[3] : s[2]])), [d, w, r] = look.pal, sn = look.sun, H = s[5] - s[4];
    for (const [q, n] of [[[0, 1, 5, 4], [0, 0, -1]], [[3, 2, 6, 7], [0, 0, 1]], [[2, 0, 4, 6], [-1, 0, 0]], [[1, 3, 7, 5], [1, 0, 0]], [[4, 5, 7, 6], [0, 1, 0]]]) {
      const q3 = q.map(i => V[i]), v = space.clipNear(q3, P.near); if (v.length < 3) continue; const p = v.map(P.screen); if (space.area(p) >= -5) continue; { const m = hypot(SX, SY); if (p.every(a => a[0] < -m) || p.every(a => a[0] > m) || p.every(a => a[1] < -m) || p.every(a => a[1] > m)) continue; }
      const k = 0.36 + 0.8 * max(0, dot(n, sn)) + 0.1 * n[1], under = (col, e) => e > 1 ? light(col, min(0.6, e - 1)) : deep(col, min(0.85, 1 - e)), top = n[1] > 0; poly(c, p, top ? under(r, k) : space.vfade(c, p, under(d, 0.55 * k), under(w, k * 0.94), under(r, k)), 'rgba(16,14,26,.4)', 1);
      const whole = q3.every(a => a[2] > P.near), [a0, b0, c0, d0] = q3, f = P.f, at = (u, v2) => { const e0 = (1 - u) * (1 - v2), e1 = u * (1 - v2), e2 = u * v2, e3 = (1 - u) * v2, z = a0[2] * e0 + b0[2] * e1 + c0[2] * e2 + d0[2] * e3; return z <= P.near ? null : [f * (a0[0] * e0 + b0[0] * e1 + c0[0] * e2 + d0[0] * e3) / z, -f * (a0[1] * e0 + b0[1] * e1 + c0[1] * e2 + d0[1] * e3) / z]; };
      const bar = (u0, u1, v0, v1) => { const a = at(u0, v0), b = at(u1, v0), e = at(u1, v1), g = at(u0, v1); if (!a || !b || !e || !g) return; c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(e[0], e[1]); c.lineTo(g[0], g[1]); };
      // a long bar, in pieces where the wall runs past the eye
      const long = (u0, u1, v0, v1, n1) => { const m = whole ? 1 : n1; for (let i = 0; i < m; i++) bar(lerp(u0, u1, i / m), lerp(u0, u1, (i + 1) / m), v0, v1); }, high = (u0, u1, v0, v1, n1) => { const m = whole ? 1 : n1; for (let i = 0; i < m; i++) bar(u0, u1, lerp(v0, v1, i / m), lerp(v0, v1, (i + 1) / m)); };
      if (top) { const j = 0.2 + 0.3 * noise(seed), deck1 = (u0, u1, v0, v1, col) => { const m = space.clipNear([[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v2]) => mid(mid(a0, b0, u), mid(d0, c0, u), v2)), P.near).map(P.screen); if (m.length > 2) poly(c, m, col); }; deck1(0.06, 0.94, 0.06, 0.94, under(d, 0.8 * k)); deck1(j, j + 0.3, j, j + 0.26, under(r, k * 0.9)); deck1(0.62, 0.8, 0.12, 0.22, under(w, k * 0.8)); continue; }
      const wide1 = n[0] ? s[3] - s[2] : s[1] - s[0], rows = clamp(floor(H / 5), 2, LITE ? 36 : 44), cols = clamp(floor(wide1 / 4.4), 2, 14), foot = min(0.12, 6 / H), hi = 1 - foot - 0.03, st = floor(noise(seed + 3) * 3), sky = k * 0.55 + 0.35;
      const bay = whole ? hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]) * seen1.px / cols : 20, far1 = clamp((bay - 1.2) / 1.6, 0, 1), cell = (i, e) => { const u = i % cols, v0 = i / cols | 0; bar((u + e) / cols, (u + 1 - e) / cols, foot + hi * (v0 + 0.24) / rows, foot + hi * (v0 + 0.84) / rows); }, ga = c.globalAlpha;
      c.beginPath(); for (let i = 0; i < rows; i++) long(0.02, 0.98, foot + hi * (i + 0.22) / rows, foot + hi * (i + 0.86) / rows, cols); c.fillStyle = tint(under(d, 0.75 + 0.2 * k), look.glass, 0.34 * sky); c.fill();
      if (far1 > 0) {
        c.globalAlpha = ga * far1; c.beginPath(); for (let i = 0; i < rows * cols; i += 1 + floor(noise(seed + i) * 9)) cell(i, 0.1); c.fillStyle = tint(under(w, 0.9), look.glass, 0.6 * sky); c.fill();
        if (look.lit) { c.beginPath(); for (let i = 0; i < rows * cols; i++) if (noise(seed + i * 1.7 + n[0] * 5) < look.lit) cell(i, 0.14); c.fillStyle = rgba(look.lamp, 0.85); c.fill(); }
        c.beginPath(); const pw = st === 1 ? 0.1 : 0.17; for (let j = 0; j <= cols; j++) high(max(0, (j - pw) / cols), min(1, (j + pw) / cols), foot, 1, 8); c.fillStyle = under(tint(w, r, 0.35), k); c.fill();
        // sills in the light and the shade under each lintel, where a wall is close
        const sill = LITE ? 0 : clamp((bay - 7) / 5, 0, 1); if (sill > 0) { c.globalAlpha = ga * sill; c.beginPath(); for (let i = 0; i < rows; i++) long(0.02, 0.98, foot + hi * (i + 0.14) / rows, foot + hi * (i + 0.23) / rows, cols); c.fillStyle = under(r, k + 0.12); c.fill(); c.beginPath(); for (let i = 0; i < rows; i++) long(0.02, 0.98, foot + hi * (i + 0.76) / rows, foot + hi * (i + 0.87) / rows, cols); c.fillStyle = 'rgba(8,8,16,.34)'; c.fill(); }
        c.globalAlpha = ga;
      }
      c.beginPath(); long(-0.012, 1.012, 0.968, 1.004, 8); if (rows > 8) for (let j = 1; j < 4; j++) { const e = foot + hi * round(rows * j / 4) / rows; long(-0.004, 1.004, e - 0.003, e + 0.006, 8); } c.fillStyle = under(r, k + 0.22); c.fill();
      c.beginPath(); long(0, 1, 0, foot, 8); c.fillStyle = rgba(deep(d, 0.35), 0.75); c.fill();
    }
  }
  function city(c, P, H, HL, sun, items, t, { reach = LITE ? 1050 : 2000, lit = 0.03, bay = -900 } = {}) {
    const far = 30000, alt = P.pos[1], [px, , pz] = P.pos;
    const air = alt > 900 ? 1500 : 2300; strip(c, P, H, -far, -far, far, far, '#6f7d78', 0, air); sea(c, P, H, sun, [[-far, bay - 200], [-900, bay], [600, bay + 60], [2600, bay - 300], [far, bay - 900], [far, -far], [-far, -far]], 0.01);
    const x0 = floor((px - reach) / CELL), x1 = ceil((px + reach) / CELL), z0 = floor((pz - reach) / CELL), z1 = ceil((pz + reach) / CELL), rl = 'rgba(0,0,0,0)', zc = z => max(bay + 160, z);
    const rd = (list, col) => { for (const [a, b, d, e] of list) if (e > b) strip(c, P, H, a, b, d, e, col, 0.05, air); }, roads = []; for (let i = x0; i <= x1; i++) roads.push([i * CELL - (i ? i % 4 ? 9 : 17 : 24), zc(z0 * CELL), i * CELL + (i ? i % 4 ? 9 : 17 : 24), z1 * CELL]); for (let j = z0; j <= z1; j++) if (j * CELL > bay + 160) roads.push([x0 * CELL, j * CELL - (j % 4 ? 9 : 17), x1 * CELL, j * CELL + (j % 4 ? 9 : 17)]); rd(roads.map(([a, b, d, e]) => { const m0 = d - a < e - b, q = m0 ? (a + d) / 2 - px : (b + e) / 2 - pz, k = reach * 0.9; if (abs(q) >= k) return [0, 0, 0, 0]; const l = sqrt(k * k - q * q); return m0 ? [a, max(b, pz - l), d, min(e, pz + l)] : [max(a, px - l), b, min(d, px + l), e]; }).filter(r => r[2] > r[0]), '#414a54');
    { const L1 = [], n0 = floor((pz - reach) / 60), n1 = ceil((pz + reach) / 60); for (let j = n0; j < n1; j++) { const a = max(bay, j * 60), e = max(bay, (j + 1) * 60); if (e <= a) continue; const xa = riverX(a), xe = riverX(e); L1.push([xa, a, xe, e]); } for (const [w1, col] of [[92, '#c9c4b4'], [84, tint('#1f6f98', H.sky[4][1], 0.35)]]) for (const [xa, a, xe, e] of L1) flat(c, P, H, [[xa - w1, a], [xa + w1, a], [xe + w1, e], [xe - w1, e]], col, 0.06, air); for (let j = ceil(z0 / 4) * 4; j <= z1; j += 4) { const z = j * CELL, x = riverX(z); if (z > bay + 160) { strip(c, P, H, x - 110, z - 11, x + 110, z + 11, '#5a636c', 9, air); if (alt < 1500) for (const s of sides) strip(c, P, H, x - 100, z + s * 11 - 1, x + 100, z + s * 11 + 1, '#e4e0d4', 10, air); } } }
    if (alt < 700) { const d1 = [], near = 420; for (let i = floor((px - near) / CELL); i <= ceil((px + near) / CELL); i++) for (let z = floor((pz - near) / 14) * 14; z < pz + near; z += 14) if (z > bay + 170) d1.push([i * CELL - 0.35, z, i * CELL + 0.35, z + 6]); for (let j = floor((pz - near) / CELL); j <= ceil((pz + near) / CELL); j++) if (j * CELL > bay + 170) for (let x = floor((px - near) / 14) * 14; x < px + near; x += 14) d1.push([x, j * CELL - 0.35, x + 6, j * CELL + 0.35]); marks(c, P, d1, airy('#e9ecec', H, max(60, alt)), 0.06); }
    if (alt < 1100) { const cars = [[], [], []]; for (let i = 0; i < (LITE ? 90 : 240); i++) { const k = i % 3, along1 = i % 2, span1 = 900, s = i % 4 < 2 ? 1 : -1, u = frac(noise(i) + s * t * (0.012 + 0.01 * noise(i + 1))) * span1 - span1 / 2, g = floor((noise(i + 2) - 0.5) * 8), a = along1 ? (floor(px / CELL) + g) * CELL + s * 4.4 : px + u, b = along1 ? pz + u : (floor(pz / CELL) + g) * CELL + s * 4.4; if (b > bay + 170) cars[k].push(along1 ? [a - 1.1, b - 2.4, a + 1.1, b + 2.4] : [a - 2.4, b - 1.1, a + 2.4, b + 1.1]); } cars.forEach((l, k) => marks(c, P, l, ['#f4f4f0', '#d8403a', '#2b3a58'][k], 1)); }
    const seen2 = [], S1 = [sun[0], max(0.2, sun[1]), sun[2]], cone = hypot(SX, SY) / P.f + 0.1;
    for (let gx = x0; gx < x1; gx++) for (let gz = z0; gz < z1; gz++) {
      const cx = (gx + 0.5) * CELL, cz = (gz + 0.5) * CELL; if (cz < bay + 190) continue; const v = P.view([cx, 40, cz]); const dist = hypot(...v); if (v[2] < -70 && dist > 260) continue; if (hypot(cx - px, cz - pz) > reach) continue; if (dist > 260 && (abs(v[0]) > max(0, v[2]) * cone + 110 || abs(v[1]) > max(0, v[2]) * cone + 330)) continue;
      const b = cityBlock(gx, gz), hz = 1 - Math.exp(-dist / air), edge = clamp((reach - hypot(cx - px, cz - pz)) / (reach * 0.22), 0, 1), q = round(10 * hz); if (b.wet) continue;
      // Toward the rim the blocks sink into the ground, so that none appears all at once.
      if (b.green) { strip(c, P, H, cx - 36, cz - 36, cx + 36, cz + 36, '#6f9a58', 0.08, 2000); if (dist < 900) for (let i = 0; i < 6; i++) { const p = [cx + (noise(b.seed + i) - 0.5) * 56, 5, cz + (noise(b.seed + i + 9) - 0.5) * 56]; items.push({ d: depthKey(P, p), draw: () => puffAt(c, P, HL, p, 8 + 3 * noise(i), i % 4, 1, 0, 0.95) }); } continue; }
      b.parts.forEach((s0, i) => seen2.push([dist, s0, i, b, edge, q]));
    }
    // From near to far: what stands wholly behind nearer walls is left out. up[] holds how high the walls reach, a degree at a time.
    seen2.sort((a, b) => a[0] - b[0] || a[2] - b[2]); const up = new Float32Array(720).fill(-9), DEG = 720 / tau; for (const [dist, s0, i, b, edge, q] of seen2) {
      const top = s0[5] * edge - alt, mz = Math.atan2(b.cx - px, b.cz - pz); let a0 = 9, a1 = -9, n0 = 1e9, n1 = 0; for (let j = 0; j < 4; j++) { const dx = s0[j & 1] - px, dz = s0[2 + (j >> 1)] - pz, l = hypot(dx, dz); let a = Math.atan2(dx, dz) - mz; a -= tau * Math.round(a / tau); a0 = min(a0, a); a1 = max(a1, a); n0 = min(n0, l); n1 = max(n1, l); }
      if (a1 - a0 < 2.6 && dist > 90) { n0 = max(1, n0 - 30); const hi = max(top / n0, top / n1), lo = min(top / n0, top / n1), B0 = (mz + a0) * DEG + 1440, B1 = (mz + a1) * DEG + 1440; let hid = true; for (let j = floor(B0); j <= floor(B1) && hid; j++) hid = up[j % 720] > hi + 0.004; if (hid) continue; if (i === 0) for (let j = ceil(B0); j < floor(B1); j++) up[j % 720] = max(up[j % 720], lo); }
      if (panelTop) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (let j = 0; j < 8; j++) { const v = P.view([s0[j & 1], s0[4 + (j >> 2)] * min(1, edge), s0[2 + (j >> 1 & 1)]]); if (v[2] <= P.near) { x0 = -1e9; y0 = -1e9; break; } const x = P.f * v[0] / v[2], y = -P.f * v[1] / v[2]; x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y); } if (x0 > -1e9 && hidden(x0, y0, x1, y1)) continue; }
      { const s = edge < 1 ? [...s0.slice(0, 4), s0[4] * edge, s0[5] * edge] : s0, look = { pal: palFor(b.look, H, q), sun: S1, glass: tint(H.sky[3][1], H.haze, q / 12), lit, lamp: '#ffdf9a' }; const px1 = (s[5] - s[4]) * P.f / max(30, dist) * seen1.px;
const u = max(clamp((250 - dist) / 40, 0, 1), clamp((px1 - (LITE ? 150 : 105)) / (LITE ? 40 : 30), 0, 1)), d = dist - i * 6 - (i ? 4 : 0);
        items.push({ d, draw: () => { if (u < 1) farTower(c, P, s, look); if (u > 0) alpha(c, u, () => gridTower(c, P, s, look, b.seed + i * 7)); } }); }
    }
  }

  // ---- The robot that catches us: the bay's own, with its first eleven parts, ninety metres tall and waist deep in cloud. ----
  const RS = 0.16; // metres to one of its units
  const PLATE = lazy(() => ({ ...robotLook(), hull: mats.metal('#b9c0c4', { metal: 0.5 }), rod: mats.metal('#e3e8ea', { gloss: 70, spec: 2 }), black: mats.plastic('#22272d'), rubber: mats.matte('#1a1d22'), pad: mats.plastic('#5a636b', { spec: 0.2 }), amber: mats.glow('#ffb04a', { emit: 0.9 }), haz: mats.paint('#f0b92c'), hazd: mats.matte('#191b1e'), sign: mats.paint('#c33a34') }));
  const gripPic = lazy(() => texture(LITE ? 256 : 640, LITE ? 180 : 450, (c, w, h) => { const k = w / 64; c.save(); c.scale(k, k); c.fillStyle = fade(c, 0, 0, 64, 45, '#5d666d', '#444c53', '#373e45'); c.fillRect(0, 0, 64, 45);
    for (let j = 0; j < 23; j++) for (let i = 0; i < 32; i++) { const x = i * 2 + (j % 2), y = j * 2 + 0.6, a = (i + j) % 2 ? 0.7 : -0.7; line(c, [[x - cos(a) * 0.6, y - sin(a) * 0.6 + 0.12], [x + cos(a) * 0.6, y + sin(a) * 0.6 + 0.12]], 'rgba(0,0,0,.5)', 0.4); line(c, [[x - cos(a) * 0.6, y - sin(a) * 0.6], [x + cos(a) * 0.6, y + sin(a) * 0.6]], 'rgba(200,210,216,.6)', 0.26); }
    for (const [x, y, a, b] of [[0, 0, 64, 2.4], [0, 42.6, 64, 2.4]]) { c.save(); c.beginPath(); c.rect(x, y, a, b); c.clip(); c.fillStyle = '#e8b32c'; c.fillRect(x, y, a, b); c.fillStyle = '#1c1e21'; for (let i = -1; i < 16; i++) { c.beginPath(); c.moveTo(i * 4.4, y + b); c.lineTo(i * 4.4 + 2.2, y + b); c.lineTo(i * 4.4 + 4.6, y); c.lineTo(i * 4.4 + 2.4, y); c.fill(); } c.restore(); }
    c.save(); c.translate(32, 22); c.scale(0.1, 0.1); c.font = '800 38px monospace'; c.textAlign = 'center'; c.fillStyle = 'rgba(240,240,230,.75)'; c.fillText('LEFT  HAND', 0, 6); c.font = '700 20px monospace'; c.fillText('NO STEP OUTSIDE LINES', 0, 36); c.restore();
    for (let i = 0; i < 40; i++) { const x = noise(i) * 64, y = noise(i + 9) * 45, a = noise(i + 4) * tau, l = 0.6 + 2.6 * noise(i + 2); line(c, [[x, y], [x + cos(a) * l, y + sin(a) * l]], 'rgba(215,222,228,.35)', 0.14); } c.restore(); }));
  const TREAD = lazy(() => mats.matte('#4a5259'));
  const rung = (x0, z0, x1, z1, y, m) => tube([[x0, y - 0.5, z0], [x0, y + 0.8, z0], [x1, y + 0.8, z1], [x1, y - 0.5, z1]], 0.14, 5, m);
  // The open hand lies flat, its fingers toward -z. In the robot's units.
  const palmMesh = lazy(() => { const m = PLATE(), bolt = (x, z, y = 3.4) => at(lathe([[0.75, 0], [0.7, 0.5], [0, 0.6]], 7, m.rod), x, y, z);
    return join(box(0, 0, -14, 45, 6.4, 31, m.hull, 1.6), over(box(0, 3.1, -14, 34.4, 0.7, 24.4, m.black), 40), ...[0, 1, 2, 3, 4, 5].flatMap(b => { const n = b % 5 ? 1 : 2; return Array.from({ length: 8 * n * n }, (_, i) => { const a = i % (8 * n), e = b * n + floor(i / (8 * n)), w = 34 / (8 * n), d = 4 / n; return over(move(block0(w, 0.3, d, m.black, { bevel: 0, sides: { top: { m: TREAD(), tex: gripPic(), uv: [a * w / 34, e * d / 24, (a + 1) * w / 34, (e + 1) * d / 24], whole: true, cut: [1, 1] } } }), { at: [-17 + (a + 0.5) * w, 3.35, -26 + (e + 0.5) * d] }), 80); }); }), ...sides.flatMap(s => [over(box(s * 19.6, 3.5, -14, 4.6, 1.6, 28, m.hull, 0.6), 110), over(box(s * 22.7, -0.4, -14, 1, 3, 26, m.dark, 0.2), 1), ...[-25, -18, -11, -4].map(z => over(bolt(s * 19.6, z, 4.2), 130))]), over(box(0, 3.4, 0.6, 38, 2.2, 3, m.hull, 0.6), 110),
      ...[-15.6, -5.2, 5.2, 15.6].flatMap(x => [over(at(lathe([[2.6, -4], [2.6, 4]], 10, m.steel), x, -0.6, -29.6, 0, 0, PI / 2), 1), over(tube([[x - 1.6, -3.4, -6], [x - 1.6, -3, -27]], 0.7, 6, m.rod), 1), over(box(x, 3.7, -27.4, 6.6, 1.2, 2.2, m.haz, 0.2), 110)]), over(at(lathe([[3.4, -5], [3.4, 5]], 12, m.steel), -22.5, -0.8, -9.5, PI / 2, 0, 0), 0.5),
      // the wrist: a ball, a cuff and its hoses
      move(ball(7.4, m.steel, 12, 7), { at: [0, -1, 5] }), box(0, -1.4, 11, 21, 13, 10, m.hull, 2), ...sides.map(s => tube([[s * 9, 3, 2], [s * 12.5, 5.4, 8], [s * 10, 5, 16]], 1, 6, m.rubber)), ...(LITE ? [] : sides.map(s => tube([[s * 6, 3.6, 1.4], [s * 7.4, 7.6, 8], [s * 6, 6, 17]], 0.6, 5, m.sign))), ...(LITE ? [] : Array.from({ length: 6 }, (_, i) => over(rung(23.6, -4 - i * 3.6, 23.6, -6 - i * 3.6, 1, m.haz), 2))));
  });
  const fingerMesh = lazy(() => [[8.6, 6, 12.4], [8, 5.4, 10], [7.2, 4.8, 9]].map(([w, h, l], j) => { const m = PLATE(); return join(box(0, 0, -l / 2 - 1.2, w, h, l - 1.6, m.hull, 1.2), over(box(0, h / 2, -l / 2 - 1.2, w * 0.5, 0.9, l * 0.56, m.pad, 0.3), 1.2), ...(LITE ? [] : [[-1, 0.2], [1, 0.2], [-1, 0.8], [1, 0.8]].map(([s, u]) => over(at(lathe([[0.42, 0], [0.4, 0.4], [0, 0.46]], 6, m.rod), s * w * 0.36, h / 2 - 0.1, -l * u - 0.7), 2))), ...sides.map(s => over(box(s * w / 2, 0, -l / 2 - 1, 0.7, h * 0.5, l * 0.6, m.dark, 0.1), 0.6)), over(at(lathe([[2.5 - j * 0.2, -w * 0.56], [2.5 - j * 0.2, w * 0.56]], 10, m.steel), 0, 0, -0.4, 0, 0, PI / 2), 0.6), over(tube([[0, -h / 2 - 0.8, -0.6], [0, -h / 2 - 0.8, -l + 1]], 0.7, 5, m.rod), 0.5), ...(j === 2 ? [over(box(0, h / 2 - 0.2, -l + 0.6, w * 0.8, h * 0.7, 2.4, m.rubber, 0.8), 1.4)] : [])); }));
  const rigCatch = lazy(() => { const m = PLATE(), pipes = { foreL: join(...sides.map(s => tube([[87 + s * 5, 300, 7], [87 + s * 6, 270, 9], [87 + s * 5, 244, 7]], 1.3, 6, m.rubber)), ...(LITE ? [] : Array.from({ length: 9 }, (_, i) => rung2(87, 294 - i * 6, -7.5, m.haz)))), chest: join(...sides.flatMap(s => [tube([[s * 30, 410, 8], [s * 44, 396, 12], [s * 62, 400, 9]], 1.8, 6, m.rubber)])) }; return robotRig(11, { add: pipes }); });
  const rung2 = (x, y, z, m) => tube([[x - 2, y, z + 1], [x - 2, y, z - 0.8], [x + 2, y, z - 0.8], [x + 2, y, z + 1]], 0.34, 4, m);
  // The two hip guards, each a solid of its own round its middle.
  const guards = lazy(() => sides.map(s => { const all1 = solidsOf(robot([12])).filter(S => S.V.reduce((a, v) => a + v[0], 0) * s > 0), M = join(...all1), m0 = [0, 1, 2].map(i => (max(...M.V.map(v => v[i])) + min(...M.V.map(v => v[i]))) / 2), m = PLATE(); return { m0, M: move(join(M, ...[-14, 14].map(y => over(box(m0[0], m0[1] + y, m0[2] + 14, 12, 3, 5, m.dark, 0.6), 0.5))), { at: m0.map(v => -v) }), lug: [0, 26, 0] }; }));
  const ROB = { y0: -30 };
  function robotPose(up, lift, look) { return { armL: [lerp(0.72, 1.95, lift), 0, 0.12 - 0.16 * up], foreL: [lerp(1.06, 0.4, lift), 0, 0], armR: [0.16, 0, -0.2], foreR: [0.24, 0, 0], head: [lerp(-0.1, -0.5, look), -0.42 * look, 0], chest: [-0.03, 0, 0] }; }
  // grip: 0 flat, 1 curled up round whoever stands on the palm.
  function robotCatch(items, c, P, L, { y = ROB.y0, up = 1, lift = 0, look = 0, grip = 0, t = 0, only } = {}) {
    const rig = rigCatch(), place = { x: 0, y, z: 0, yaw: 0, scale: RS }, J = rig.solve(place, robotPose(up, lift, look)), B = beams(L, P.pos), M = PLATE(), wrist = J.handL.at, HR = turn(0.02 * sin(t * 0.7), 0.1, 0.015 * sin(t * 0.9));
    for (const p of rig.parts({}, {}, J)) { if (p.b === 'handL' || (only && !only(p.b))) continue; const mids = p.M.ball || null, d = depthKey(P, p.place.at) + (mids ? 0 : 0); items.push({ d: d - (p.b === 'foreL' ? 3 : 0) + (p.b === 'armR' || p.b === 'foreR' || p.b === 'handR' ? 9 : 0), draw: () => paint(faces(c, P, p.M, p.place, null, { beams: B, look: M })) }); }
    const pl = { at: wrist, R: HR, scale: RS }, palm = within(pl, [0, 3.4, -14], null);
    items.push({ d: depthKey(P, within(pl, [0, 0, -16], null).at) - 2, draw: () => {
      const back = [], front = [], on = hypot(...sub(P.pos, palm.at)) < 7, put2 = (M1, q) => (on || depthKey(P, q.at) > depthKey(P, palm.at) ? back : front).push(...faces(c, P, M1, q, null, { beams: B, look: M }));
      for (let i = 0; i < 5; i++) { const th = i === 4; let q = th ? [-23, -0.6, -10] : [(i - 1.5) * 10.4, -0.6, -29.6], R = th ? turn(0, 1.15, 0) : turn(0, (1.5 - i) * 0.09 * (1 - grip), 0), s = th ? 1.05 : [0.94, 1.04, 1, 0.86][i]; fingerMesh().forEach((M1, j) => { if (th && j === 2) return; const a = th ? 0.18 + grip * (0.55 + 0.3 * j) : lerp(-0.04 + j * 0.05, 0.62 + j * 0.28, clamp(grip * 1.35 - 0.1 * abs(i - 1.5), 0, 1)); R = mul(R, turn(a, 0, 0)); put2(M1, { at: within(pl, q, null).at, R: mul(HR, R), scale: RS * s }); q = add(q, app(R, [0, 0, -[12.4, 10, 9][j] * s])); }); }
      paint(back); paint(faces(c, P, palmMesh(), pl, null, { beams: B, look: M })); paint(front);
      for (const x of [-15.6, -5.2, 5.2, 15.6]) spot(c, P, within(pl, [x, 4.8, -27], null).at, 0.5, '#ffb04a', 0.9); } });
    for (const [b, p] of [['head', [0, 505, 0]], ['chest', [92, 408, 0]], ['chest', [-92, 408, 0]]]) { const q = rig.point(J, b, p); items.push({ d: depthKey(P, q) - 6, draw: () => spot(c, P, q, 3.4, '#ff4a3a', 0.55 + 0.45 * soft.breathe(t, 3, 0.4)) }); }
    return { J, rig, palm, place, wrist: pl };
  }
  const palmAt = (y, up, lift) => { const J = rigCatch().solve({ x: 0, y, z: 0, yaw: 0, scale: RS }, robotPose(up, lift, 0)); return add(J.handL.at, app(turn(0, 0.1, 0), [0, 3.4, -14]), RS); };

  // ---- When things happen, in seconds of film. ----
  const ACT2 = 55, DIVE = 68.3, HIT = 106.8, ACT3 = 128, SUN = 138.6, BACK = 151.4, CATCH = 171.6, END = 229;
  // ---- Our own flight: heading, height, ground speed and bank, added up into a path. Two stretches of sky: the base and
  // the clouds above it until the dive, then the bay and the city under it. ----
  const FLY = [
    { a: 0, b: DIVE + 0.4, at: [0, 12], yaw: route([[32.4, 0], [34.2, 0.34], [39.4, 1.95], [43, 2.48], [47, 2.6], [65, 2.6], [68.7, 3]]), y: route([[31, 2.6], [32.4, 8], [35, 96], [38, 290], [40.4, 640], [43.6, 1270], [47, 1450], [52, 1500], [64.4, 1510], [66.2, 1450], [68.7, 1120]]), hs: route([[21.6, 0], [26, 46], [31, 104], [40, 135], [68, 130]]), bank: route([[32.4, 0], [34.4, -0.86], [38.6, -0.86], [41.8, -0.12], [45, 0.05], [49, 0.05], [53, -0.04], [58, 0.03], [63.8, 0], [65.2, 0.15], [66.6, -1.5], [68.7, -2.4]]) },
    { a: DIVE - 0.4, b: ACT3 + 1, at: [-46, -60], yaw: route([[68, 0.32], [71, -0.04], [73.4, 0], [76.6, 0], [78.4, 0.72], [80, 0.7], [81.8, 0.08], [86, 0], [94, -0.2], [100, -0.35], [107, -0.4], [120, -0.2]]), y: route([[68, 1060], [70, 640], [72.4, 165], [74, 88], [79, 84], [81.6, 96], [84, 150], [88, 700], [92, 1500], [97, 2480], [99.6, 2990], [101.4, 3070], [104.5, 3090], [107, 3075], [110, 3045], [114, 2950], [118, 2690], [122, 2250], [128, 1500]]), hs: route([[68, 150], [72, 128], [82, 122], [86, 72], [92, 56], [99, 62], [104, 86], [107, 80], [112, 58], [120, 36], [128, 30]]), bank: route([[68, -2.4], [70, -1.1], [72, 0.35], [73.6, 0], [74.8, 1.3], [76.1, 1.3], [77.6, -0.95], [79.8, -0.85], [81.2, 0.45], [83, 0], [86, 0.22], [88, -0.5], [92, 0.3], [96, -0.2], [100, 0], [104, 0.05], [107, 0], [109.5, 0.14], [114, 0.55], [118, 1.4], [122, 3.2], [125, 5.2], [129, 8.2]]) }
  ];
  const STEP = 1 / 30;
  for (const F of FLY) F.way = lazy(() => { const n = ceil((F.b - F.a) / STEP) + 2, X = new Float64Array(n), Z = new Float64Array(n); [X[0], Z[0]] = F.at; for (let i = 1; i < n; i++) { const t = F.a + (i - 0.5) * STEP, v = F.hs(t) * STEP, w = F.yaw(t); X[i] = X[i - 1] + sin(w) * v; Z[i] = Z[i - 1] + cos(w) * v; } return { X, Z, n }; });
  const legOf = T => T < DIVE ? FLY[0] : FLY[1];
  function place1(T, F = legOf(T)) { const { X, Z, n } = F.way(), u = clamp((T - F.a) / STEP, 0, n - 1.001), i = floor(u), f = u - i, ex = max(0, (T - F.b)) * F.hs(F.b), w = F.yaw(T); return [lerp(X[i], X[i + 1], f) + sin(w) * ex, F.y(T), lerp(Z[i], Z[i + 1], f) + cos(w) * ex]; }
  const nose = route([[HIT, 0], [109, 0.05], [113, -0.12], [117, -0.46], [121, -1], [125, -1.22], [128, -1.3]]);
  function attitude(T, F = legOf(T)) { const vy = (F.y(T + 0.12) - F.y(T - 0.12)) / 0.24, auto = clamp(atan2(vy, max(8, F.hs(T))), -1.45, 1.45) * 0.92, k = rise(T, HIT, HIT + 2.5) * (F === FLY[1] ? 1 : 0), buzz = T < HIT ? 1 : 0; return { yaw: F.yaw(T), pitch: lerp(auto, nose(T), k) + (T > 31 && T < 34 ? 0.09 * swell(T, 30.8, 3.4) : 0), bank: F.bank(T) + 0.012 * sin(T * 1.7) * buzz * rise(T, 32, 34) }; }
  // The flight the others are measured from: our place and heading, wings level.
  const level = (T, F) => ({ at: place1(T, F), R: basis((F || legOf(T)).yaw(T), 0, 0) });

  // ---- The others. Each is a function of T that gives a place in the world, so a trail is only the same function a moment ago. ----
  const [q1, q2, q3, q4] = [
    [[21, [-13, -0.8, 40]], [28, [-13, -0.8, 62]], [31, [-15, 7, 72]], [34, [-27, 9, 80]], [39, [-30, 4, 70]], [43.4, [-36, -46, 66]], [45.6, [-31, -6, 60]], [48.4, [-21, -3, 47]], [53, [-17, -4.4, 40]], [64.3, [-18, -4, 42]], [65.2, [-60, 10, 74]], [66.6, [-300, 60, 170]], [68.4, [-800, 90, 200]]],
    [[21, [13, -0.8, 40]], [28.4, [13, -0.8, 60]], [31.4, [16, 6, 68]], [34, [30, 5, 78]], [39, [34, 0, 66]], [44, [38, -52, 70]], [46.4, [30, -6, 60]], [49, [21, -3.4, 48]], [53, [18, -5, 42]], [64.4, [18.5, -4.6, 43]], [65.3, [36, -22, 80]], [66.8, [70, -170, 170]], [68.6, [96, -420, 260]]],
    [[21, [-19, -0.8, 72]], [27.8, [-19, -0.8, 102]], [30.6, [-22, 12, 112]], [34, [-48, 17, 122]], [39, [-56, 12, 104]], [44.4, [-60, -58, 116]], [46.8, [-48, 2, 100]], [49.8, [-55, 3, 86]], [64.2, [-54, 3, 84]], [65.1, [-46, 40, 120]], [66.5, [-70, 230, 190]], [68.4, [-90, 520, 230]]],
    [[21, [19, -0.8, 72]], [28.1, [19, -0.8, 98]], [31, [23, 11, 108]], [34, [52, 12, 118]], [39, [58, 6, 100]], [44.8, [62, -60, 112]], [47.2, [50, 0, 100]], [50.2, [56, 2, 86]], [64.2, [55, 2, 84]], [65.1, [90, 12, 116]], [66.5, [380, 40, 190]], [68.4, [900, 70, 230]]]
  ].map(route);
  const OFFS = [null, q1, q2, q3, q4], BOB = i => t => [0.7 * sin(t * 0.63 + i * 1.7) * rise(t, 47, 50), 0.6 * sin(t * 0.81 + i * 2.3) * rise(t, 47, 50), 1.4 * sin(t * 0.47 + i) * rise(t, 47, 50)];
  const mateA = i => t => { const b = level(t, FLY[0]); return add(b.at, app(b.R, add(OFFS[i](t), BOB(i)(t)))); };
  // Over the city the yellow jet flies our own way a little ahead of us, and the hunter between the two.
  const ahead = (t, lead, r, u) => { const b = level(t + lead, FLY[1]); return add(b.at, app(b.R, [r, u, 0])); };
  const owlOff = route([[68, [8, 6, 0]], [72, [4, 12, 0]], [73.6, [-13, 11, 0]], [74.8, [-17, 9, 0]], [76.2, [-16, 7, 0]], [77, [11, 12, 0]], [78, [-12, 13, 0]], [79.4, [10, 14, 0]], [80.6, [-16, 40, 0]], [82, [-80, 160, 0]], [85, [-300, 520, 0]]]), owlB = t => ahead(t, lerp(1.1, 0.72, rise(t, 70, 73)), owlOff(t)[0], owlOff(t)[1]);
  const reavOff = route([[68, [-8, 26, 0]], [72, [-6, 6, 0]], [73.6, [9, 5, 0]], [74.8, [-8, -2, 0]], [76.2, [-9, 0, 0]], [77, [-9, 6, 0]], [78.2, [8, 7, 0]], [79.4, [-3, 9, 0]], [80.3, [16, 26, 0]], [81.6, [110, 120, 0]], [83, [260, 260, 0]]]), reavB = t => ahead(t, lerp(0.85, 0.45, rise(t, 71, 74)), reavOff(t)[0], reavOff(t)[1]);
  const RIFT = lazy(() => { const b = level(63.4, FLY[0]); return add(b.at, app(b.R, [0, 74, 620])); });
  const reavOffA = route([[62.9, [0, 74, 640]], [63.6, [0, 64, 480]], [64.4, [6, 32, 210]], [64.82, [3, 10.5, 22]], [65.0, [3, 10.5, -30]], [65.9, [30, 20, -220]], [66.7, [62, -36, 30]], [67.5, [70, -160, 130]], [68.7, [90, -400, 230]]]), reavA = t => { const b = level(t, FLY[0]); return add(b.at, app(b.R, reavOffA(t))); };
  // Which way a thing faces: along its own way, leaning into its turn.
  function faceOf(f, t, extra = 0, still = null) { const a = f(t - 0.1), b = f(t + 0.1), d = sub(b, a); if (hypot(...d) < 0.2) return still || basis(); const e = sub(f(t + 0.35), b), g = norm([d[2], 0, -d[0]]), side1 = dot(norm(e), g), v = norm(d); return along(v, clamp(-side1 * 3.4, -1.35, 1.35) + extra); }
  // The white lines behind the wing tips in a hard turn.
  function vapourTrail(c, P, f, t, span, len, a, col = white) { if (a <= 0.02) return; for (const s of sides) { let old = null; const n = LITE ? 8 : 14; for (let i = 0; i <= n; i++) { const u = t - i / n * len, p = f(u), d = sub(f(u + 0.05), p), g = norm([d[2], 0, -d[0]]), q = P.proj(add(p, g, s * span)); if (q && old) { line(c, [old, q], rgba(col, a * (1 - i / n)), clamp(0.7 * P.f / q[2], 0.8, 14)); } old = q; } } }

  // ---- The tear in the sky: a seam that opens, with another place behind it. ----
  function rift(c, P, p, u, t) {
    if (u <= 0) return; const v = P.view(p); if (v[2] < 30) return; const k = P.f / v[2], [x, y] = P.screen(v), Hh = 150 * k, n = 22, L = [], R = [];
    for (let i = 0; i <= n; i++) { const w = i / n * 2 - 1, open = pow(max(0, 1 - w * w), 0.8) * u, j = (noise(i * 3.1) - 0.5) * 16 * k, wd = open * 46 * k * (0.7 + 0.6 * noise(i * 1.7)) + (0.6 + 1.4 * open) * k; L.push([x + j - wd, y + w * Hh]); R.push([x + j + wd * (0.7 + 0.5 * noise(i + 40)), y + w * Hh]); }
    const shape = [...L, ...R.reverse()]; lay(c, () => glow(c, x, y, Hh * 1.25, '#8a3cff', 0.5 * min(1, u * 2))); c.save(); c.beginPath(); shape.forEach(q => c.lineTo(q[0], q[1])); c.closePath(); c.fillStyle = fade(c, x - 40 * k, y - Hh, x + 40 * k, y + Hh, '#1b0834', '#4a1070', '#c02a78', '#3a0c62', '#120424'); c.fill(); c.clip();
    for (let i = 0; i < 26; i++) { const a = i * 2.4 + t * 0.35, r = Hh * frac(noise(i) + t * 0.16), q = [x + cos(a) * r * 0.5, y + sin(a) * r]; line(c, [q, [x + cos(a) * r * 0.62, y + sin(a) * r * 1.2]], rgba(i % 3 ? '#ff6ab8' : '#b98cff', 0.6), 1 + 2.5 * k * frac(noise(i + 3) + t * 0.16)); } c.restore();
    line(c, [...shape, shape[0]], rgba('#c48cff', 0.55), 5 + 3 * k); line(c, [...shape, shape[0]], '#fff0ff', 1.6 + 0.8 * k);
    for (let i = 0; i < 7; i++) { const e = shape[floor(noise(i + 60) * shape.length)], s = e[0] < x ? -1 : 1, l = (30 + 70 * noise(i + 61)) * k * min(1, u * 1.6); const cr = [e]; for (let j = 1; j < 5; j++) cr.push([e[0] + s * l * j / 4, e[1] + (noise(i * 5 + j) - 0.5) * l * 0.8]); line(c, cr, rgba('#d9b0ff', 0.75), 1.4 + k); }
  }
  // A bolt of light between two places: it leaves at t0 and arrives dur later.
  function shot(items, c, P, t, t0, dur, from, to, col, len = 0.16, w = 0.5) { const u = (t - t0) / dur; if (u < 0 || u > 1 + len) return; const a = mid(from, to, max(0, u - len)), b = mid(from, to, min(1, u)); if (P.view(b)[2] < 2 && P.view(a)[2] < 2) return; items.push({ d: depthKey(P, b), draw: () => lay(c, () => { const k = P.f / max(6, P.view(b)[2]); space.seg(c, P, a, b, rgba(col, 0.55), clamp(w * 5 * k, 3, 60)); space.seg(c, P, a, b, white, clamp(w * 1.6 * k, 1.4, 20)); spot(c, P, b, w * min(14, P.view(b)[2] * 0.5), col, 0.8 * clamp((P.view(b)[2] - 3) / 14, 0, 1)); }) }); }
  // Smoke that a strike leaves: it swells and climbs, lit from inside for a moment only.
  function burst(items, c, P, t, t0, p, r, { fire = 1, life = 3.4, drift = [0, 6, 0] } = {}) { const u = (t - t0) / life; if (u < 0 || u > 1) return; const q = add(p, drift, (t - t0)); items.push({ d: depthKey(P, q) - r * 0.5, draw: () => { const S1 = hour('storm'); for (let i = 0; i < 7; i++) { const a = i * 2.4, s = r * (0.35 + 0.9 * rise(u, 0, 0.7)); puffAt(c, P, S1, add(q, [cos(a) * s * 0.55, sin(a) * s * 0.42, sin(a * 1.7) * s * 0.3]), s * (0.6 + 0.3 * noise(i)), i % 4, 0.85 * (1 - rise(u, 0.35, 1)), a + u); } const g = fire * rise(t, t0, t0 + 0.16) * (1 - rise(u, 0.06, 0.4)); if (g > 0) lay(c, () => { spot(c, P, q, r * 1.7, '#ff8a3a', 0.75 * g); spot(c, P, q, r * 0.7, '#ffe6b0', 0.8 * g); }); for (let i = 0; i < 12; i++) { const a = i * 2.4, v = r * (0.8 + 1.4 * noise(i)) * rise(u, 0, 0.5), z = add(q, [cos(a) * v, sin(a) * v * 0.8 - 14 * u * u, sin(a * 2.1) * v * 0.6]); spot(c, P, z, r * 0.07, '#ffb060', (1 - rise(u, 0.1, 0.5)) * fire); } } }); }

  // ---- Where the pilot looks. [x, y, z (cm), yaw, pitch, lens]. The wide window and the tall one sit differently. ----
  const LOOK = lazy(() => { const w = wide(), fp = w ? -0.09 : -0.17, ff = w ? 700 : 620, F = [0, 0, 0, 0, fp, ff], fight = [0, 0, 0, 0, w ? -0.02 : -0.12, w ? 690 : 610], lock1 = w ? [11, -19, 39, 0.72, -0.72, 1000] : [12, -17, 36, 0.62, -0.72, 800];
    const o = (b, d) => b.map((v, i) => v + (d[i] || 0));
    return route([[0, o(lock1, [-2, 1.5, -3, -0.04, 0.03])], [7.6, lock1], [9.2, lock1], [11, [3, -6, 16, 0.3, -0.62, w ? 640 : 590]], [13.4, F], [19.2, F], [20.1, [-3, -2, 0, -0.72, -0.7, w ? 620 : 560]], [21.7, [-3, -2, 0, -0.7, -0.68, w ? 620 : 560]], [22.8, o(F, [0, 0, 1])], [33.4, F], [35, [4, 2, 0, w ? 0.5 : 0.62, w ? -0.12 : -0.24, ff]], [38, [4, 2, 0, w ? 0.52 : 0.64, w ? -0.1 : -0.22, ff]], [39.8, F], [48, F], [49.6, [-1, 0, 0, -0.24, fp + 0.03, ff]], [51.6, [-1, 0, 0, -0.24, fp + 0.03, ff]], [53.2, F], [60.8, F], [61.8, o(fight, [0, 0.5, 2, 0, 0.05])], [64.3, o(fight, [0, 0, 2, 0, 0.06])], [64.9, [0, -2, -2, 0, 0.2, ff]], [65.8, [2, -1, 0, 0.2, -0.12, ff]], [67.6, fight], [82.4, fight], [83, [-2, 0, 1, w ? -0.1 : -0.12, w ? 0.1 : 0.06, ff]], [84.2, [-2, 0, 1, w ? -0.1 : -0.12, w ? 0.1 : 0.06, ff]], [85.2, fight], [91.8, fight], [92.6, [0, 0, 0, -0.42, 0.02, ff]], [94.6, [0, 0, 0, -0.46, 0.02, ff]], [95.6, fight], [96.4, [0, 0, 0, -0.4, 0.02, ff]], [97.8, [0, 0, 0, -0.38, 0.02, ff]], [98.8, fight], [101, F], [101.8, [0, 0, 0, -0.44, fp + 0.08, ff]], [103, [0, 0, 0, -0.44, fp + 0.08, ff]], [104.2, [0, 0, 0, 0.44, fp + 0.08, ff]], [105, [0, 0, 0, 0.42, fp + 0.08, ff]], [105.9, [0, 0, 0, w ? -0.08 : -0.1, w ? 0.07 : 0.04, ff]], [HIT, [0, 0, 0, w ? -0.1 : -0.12, w ? 0.07 : 0.04, ff]], [HIT + 0.3, [2, -3, -5, 0.1, fp, ff]], [109, [0, -1, 0, 0.03, fp - 0.02, ff]], [111, [0, -2, 6, 0, w ? -0.26 : -0.24, ff]], [117.6, [0, -2, 8, 0, w ? -0.3 : -0.26, ff]], [119.4, [0, 0, 0, 0, fp, ff]], [120.6, [0, 0, 0, 0, fp, ff]], [121.8, [0, 2, 2, 0, w ? -0.86 : -0.72, w ? 640 : 600]], [125, [0, 2, 2, 0, w ? -0.86 : -0.72, w ? 640 : 600]], [125.5, [0, 0, 0, 0, 0.1, ff]], [126.1, [0, 0, 0, 0, 0, ff]], [ACT3, [0, 40, -6, 0, -0.5, ff]]]);
  });
  const FAIL = { scope: 109.2, dial: [110.2, 111.1, 112.4, 113.2, 114], link: [118.2, 115.8, 114.6, 113.3, 112.1], pw: 116.9, warn: 116.6, strips: 111.6 };
  const dies = (T, t0, w = 0.9) => T < t0 ? 1 : (1 - rise(T, t0, t0 + w)) * (0.82 + 0.18 * sin((T - t0) * 9));
  const wake = (T, t0) => rise(T, t0, t0 + 0.7);

  // Orientations blended: the columns are mixed and squared up again.
  function mixR(A, B, u) { const col = (M, i) => [M[i], M[i + 3], M[i + 6]], y = norm(mid(col(A, 1), col(B, 1), u)); let x = mid(col(A, 0), col(B, 0), u); x = norm(sub(x, y.map(v => v * dot(x, y)))); const z = cross(x, y); return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]; }
  const colsR = (x, y, z) => [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]];
  const PN = app(PR, [0, 0, -1]), PU = app(PR, [0, 1, 0]);
  const keyTurned = a => mul(colsR([-1, 0, 0], PN, [-PU[0], -PU[1], -PU[2]]), turn(0, a, 0)); // a: 0 across, PI / 2 upright
  const KS = 0.027, SEAT = 252; // the key's scale, and how much of the blade the lock takes in
  function ignition(T, P, from) {
    const axis = pnl(LOCK[0], LOCK[1], -1.5), a = -PI / 2 * (1 - rise(T, 6.1, 7.3)), set1 = rise(T, 3.1, 5), out = lerp(SEAT + 40, 0, set1) * KS, tip = add(axis, PN, -SEAT * KS + out), RL = keyTurned(a);
    let at1 = tip, R = RL, s = KS; const u = rise(T, 0.2, 2.6);
    if (u < 1) { // it comes off the page: upright and facing us, then it leans over to the lock
      const Rf = mul(basis(P.yaw, P.pitch, 0), turn()), d = from ? P.f * 240 * KS / max(60, from.w) : 34, sx = from ? from.x : 0, sy = from ? from.y : 0, c0 = add(P.pos, app(basis(P.yaw, P.pitch), [sx * d / P.f, -sy * d / P.f, d])), mid0 = add(c0, app(Rf, [0, -272 * KS, 0]));
      R = mixR(Rf, RL, u); at1 = add(mid(mid0, tip, u), PU, 2.5 * sin(u * PI)); }
    return { at: at1, R, s, in1: max(0, dot(sub(axis, at1), PN) / KS), axis, a };
  }
  const HANDK = () => colsR(PU, app(PR, [0, 0, 1]), [1, 0, 0]);

  // The cockpit at T: what is lit, what the needles say, who is where on the scope.
  function cockpitAt(T, A, R, sun, H, P) {
    const F = legOf(T), inv = flip(R), dark = rise(T, 88.4, 90.6) * (1 - rise(T, 98.4, 100)), boot = rise(T, 9.4, 12), sweep = swell(T, 9.8, 2.4), dead = T > HIT, kts = clamp(F.hs(T) / 190 + abs(F.y(T + 0.1) - F.y(T - 0.1)) / 0.2 / 420, 0, 0.95), shade = 1 - 0.85 * swell(T, 64.68, 0.34), dawn = lerp(0.66, 1, rise(T, 13, 40));
    const blip = p => { const v = app(flip(basis(F.yaw(T))), sub(p, A.at)); return { x: v[0], z: v[2] }; }, blips = [], marks = [];
    const mark = (f, i, r = 46, a = 1) => { const p = f(T), v = app(inv, sub(p, A.at)), d = hypot(...v); if (v[2] > 10) marks.push({ v, r: max(26, 9.5 / d * 700), col: TEAM[i], name: NAMES[i], a }); blips.push({ ...blip(p), col: TEAM[i] }); };
    if (T < DIVE) { if (T > 10.6) for (let i = 1; i < 5; i++) mark(mateA(i), i, 46, rise(T, 45 + i * 0.5, 47 + i * 0.5)); if (T > 60.4) { const p = T < 63 ? RIFT() : reavA(T), v = app(inv, sub(p, A.at)); blips.push({ ...blip(p), hot: true }); if (v[2] > 20) marks.push({ v, r: max(34, 24 / hypot(...v) * 700), hot: true }); } }
    else if (T < 84.5) { mark(owlB, 2); if (T < 82) { const p = reavB(T), v = app(inv, sub(p, A.at)); blips.push({ ...blip(p), hot: true }); if (v[2] > 10) marks.push({ v, r: max(30, 17 / hypot(...v) * 700), hot: true }); } }
    if (T > DIVE && T < HIT + 3) [1, 2, 3, 4].forEach(i => { if (i === 2 && T < 84.5) return; const an = i * 1.7 + T * 0.02, d = lerp(700, 1350, rise(T, 84, 100)); blips.push({ x: cos(an) * d, z: sin(an) * d, col: TEAM[i] }); });
    if (T > 82.4 && T < 95) blips.push({ x: 20 * sin(T), z: -110, hot: true }); if (T > 105.5 && T < 109) blips.push({ x: -12, z: -46, hot: true });
    const tail = T > 82.3 && T < 90.5 ? { a: gate(T, 82.3, 82.8, 89.6, 90.4), size: lerp(0.075, 0.13, rise(T, 82.6, 86.4)), x: 0.13 * sin(T * 1.1), y: 0.03 + 0.04 * sin(T * 1.7), roll: 0.5 * sin(T * 0.9) } : T > 105.3 && T < HIT + 2 ? { a: rise(T, 105.3, 105.7), size: lerp(0.05, 0.3, pow(clamp((T - 105.3) / 1.5, 0, 1), 2)), x: 0.06, y: 0.01, roll: 0.15 } : null;
    const behind = tail ? [{ ...tail }] : []; if (T > HIT + 0.6) for (let i = 0; i < 4; i++) behind.push({ x: -0.1 + 0.1 * sin(i * 2 + T * 0.5), y: -0.02 + 0.06 * i - 0.1, size: 0.11 + 0.03 * i, smoke: rise(T, HIT + 0.6, HIT + 2) });
    const link = [wake(T, 8.7) * dies(T, FAIL.link[0], 1.6), ...[1, 2, 3, 4].map(i => wake(T, 14.2 + (i - 1) * 0.62) * dies(T, FAIL.link[i], 1.1))], danger = dead ? 0 : max(gate(T, 60.4, 61, 80, 81), gate(T, 82.4, 83, 90, 92), rise(T, 105.5, 105.8)) * soft.breathe(T, 2.5, 0.4), wr = i => (T > HIT + 0.5 + i * 0.12 ? soft.breathe(T + i * 0.4, 2.5, 0.35) : 0) * dies(T, FAIL.warn + i * 0.07, 0.8);
    const flick1 = max(swell(T, 92.3, 1.5), 0.7 * swell(T, 96.7, 1.3));
    return { P, H, t: T, day: dawn * lerp(1, 0.42, dark) * lerp(1, 0.9, 1 - shade), sunIn: app(inv, sun), sunK: dawn * (1 - dark) * shade * (T > 84 && T < 90 ? 1 - rise(T, 86, 89) * 0.9 : 1), pw: rise(T, 9.2, 11.4) * dies(T, FAIL.pw, 1.6), lamp: rise(T, 0.6, 1.8) * (1 - rise(T, 12, 14)), scope: rise(T, 10.6, 12.4) * dies(T, FAIL.scope, 1.1), blips, marks, alert: danger, link,
      dials: [[max(sweep, boot * kts * lerp(1, 0.4, rise(T, HIT, 114))), wake(T, 9.4) * dies(T, FAIL.dial[0])], [max(sweep, boot * clamp(F.y(T) / 3600, 0, 0.92)), wake(T, 9.7) * dies(T, FAIL.dial[1])], [max(sweep * 0.8, boot * (0.22 + 0.62 * rise(T, 20.6, 24) + 0.02 * sin(T * 3))) * (1 - rise(T, HIT + 0.4, 113)), wake(T, 10) * dies(T, FAIL.dial[2])], [max(sweep * 0.8, boot * (0.21 + 0.63 * rise(T, 20.6, 24.4) + 0.02 * sin(T * 2.7))) * (1 - 0.96 * rise(T, HIT + 1.6, 115)), wake(T, 10.2) * dies(T, FAIL.dial[3])], [max(sweep * 0.7, boot * lerp(0.95, 0.5, rise(T, 30, 105))) * (1 - rise(T, HIT + 1, 118)), wake(T, 10.4) * dies(T, FAIL.dial[4])]],
      warn: WARN.map((_, i) => T < 13 ? gate(T, 9.6 + i * 0.1, 9.9 + i * 0.1, 11.6 + i * 0.12, 12 + i * 0.12) : i === 9 ? max(danger, wr(9)) : wr(i)), strips: boot * lerp(0.5, 0.86, rise(T, 20.6, 24)) * (1 - rise(T, FAIL.strips, FAIL.strips + 3)), pitch: A.pitch, bank: A.bank, open: T > 125.25 ? 1 : 1 - rise(T, 13.6, 17), hud: rise(T, 14.6, 16.4) * (T > HIT ? dies(T, HIT + 0.2, 1.4) : 1), behind, rain: gate(T, 89.4, 91, 97.8, 99.4), crack: T > HIT ? clamp((T - HIT) / 0.35, 0, 1) : 0, age: max(0, (T - HIT - 0.12) * lerp(0.35, 0.7, rise(T, HIT, HIT + 5))), under: T > 99 ? tint(H.mid, H.lo, 0.3) : T > DIVE ? '#8c9aa0' : tint('#70796c', H.mid, rise(F.y(T), 300, 1200)),
      flare: max(flick1 * 1.1, 0.7 * rise(T, 61.6, 63) * (1 - rise(T, 65, 66.4)), 0.9 * swell(T, HIT - 0.02, 1.1), 0.3 * swell(T, 86.1, 0.6)), flareCol: T < 70 ? '#a860ff' : T > 100 ? '#ff9a50' : '#cfdcff', flareAt: T < 70 ? [0, 30, 120] : T > 100 ? [-50, 20, 90] : [-110, 40, 60], glass: 1 - rise(T, 125.2, 125.4), noseOn: true };
  }

  // ---- The sky's hour at T. ----
  const q12 = u => round(u * 40) / 40;
  function hourAt(T) { if (T < DIVE) return hour('dawn', 'noon', q12(rise(T, 12, 46))); if (T < 95) return hour('noon', 'storm', q12(rise(T, 87.6, 90.6))); if (T < 104) return hour('storm', 'gold', q12(rise(T, 98, 101))); return hour('gold', 'dusk', q12(0.7 * rise(T, 108, 126))); }
  const leafAt = T => T < 40 ? hour('leafDawn', 'leaf', q12(rise(T, 14, 36))) : hour('leaf');
  const SUNA = norm([0.72, 0.36, -0.66]), SUNB = norm([-0.3, 0.42, 0.75]), SUNC = norm([-0.52, 0.12, 0.8]);
  const sunAt = T => T < DIVE ? SUNA : norm(mid(SUNB, SUNC, rise(T, 96, 100)));
  // The thunderhead we climb through: heaps of billows round one tall column.
  const HEAD = lazy(() => { const b = place1(92.5, FLY[1]), n = LITE ? 40 : 74; return Array.from({ length: n }, (_, i) => { const u = i / n, a = i * 2.4, w = 330 + 260 * sin(u * 5) ** 2 + 420 * rise(u, 0.8, 1); return { p: [b[0] + cos(a) * w * (0.4 + 0.6 * noise(i)), 720 + 2050 * u, b[2] + 90 + sin(a) * w * (0.4 + 0.6 * noise(i + 5))], r: 250 + 190 * noise(i + 9), k: i % 4 }; }); });

  // ---- Acts one and two: the world through the canopy, then the cockpit over it. ----
  function flight1(b, T, X, Y, from) {
    const F = legOf(T), A = attitude(T, F), hit = T > HIT ? Math.exp(-(T - HIT) * 2.1) : 0, rough = 0.004 * gate(T, 23, 29, 32, 33) + 0.012 * swell(T, 64.7, 0.9) + 0.007 * gate(T, 89, 91, 97.5, 99) + 0.012 * swell(T, 86.1, 0.9) + 0.05 * hit + 0.011 * rise(T, 118, 125) + 0.005 * swell(T, 7.05, 0.35) + 0.006 * swell(T, 16.8, 0.4) + 0.05 * swell(T, 125.2, 0.9), sh = shake(T, rough);
    A.pitch += sh[1] * 0.35; A.bank += sh[2] * 0.4; const R = basis(A.yaw, A.pitch, A.bank), pos = place1(T, F), L0 = LOOK()(T), sway = [0.35 * sin(T * 0.9), 0.3 * sin(T * 1.3 + 1), 0]; A.at = pos;
    const hy = L0[3] + sh[0] * 0.5 + 0.006 * sin(T * 0.7), hp = L0[4] + sh[1] * 0.6 + 0.005 * sin(T * 0.53), P = camera([L0[0] + sway[0] - 5 * A.bank * (abs(A.bank) < 2 ? 0.35 : 0), L0[1] + sway[1], L0[2]], hy, hp, 0, { f: L0[5], near: 2 }), W = eye(add(pos, app(R, [0, 0.4, 0])), mul(R, basis(hy, hp)), L0[5], 1.2);
    const H = hourAt(T), HL = leafAt(T), sun = sunAt(T), storm = T > DIVE ? rise(T, 88.6, 90.8) * (1 - rise(T, 98.2, 99.8)) : 0, L = sunlight(null, H, sun, storm > 0.3 ? { amb: 0.36, sun: { dir: sun, power: 0.35, col: H.sun } } : {}), B = beams(L, W.pos), S = cockpitAt(T, A, R, sun, H, P);
    if (T < 125.1) panelEdge(P, W.spin);
    turned(b, W.spin, (w, h) => {
      const items = []; heavens(b, W, H, sun, w, h, { power: 1 - 0.95 * storm }); const boost = i => T < 21 ? 0.2 * wake(T, 14.2 + (i - 1) * 0.62) : T < 34 ? 1 : 0.55;
      if (F === FLY[0]) {
        if (pos[1] < 1190) { airbase(b, W, H, HL, sun, L, items, T, w, h); const u = rise(pos[1], 960, 1180); if (u > 0) { b.fillStyle = rgba(H.mid, u); b.fillRect(-w, W.horizon, 2 * w, 3 * h); } }
        if (pos[1] > 260) { if (pos[1] > 1190) { b.fillStyle = H.mid; b.fillRect(-w, W.horizon, 2 * w, 3 * h); } deck(items, b, W, H, 1180, { cell: 430, tall: 130, holes: pos[1] < 1190 ? 0.3 : 0.1, a: rise(pos[1], 260, 620), yaw: T > 42 ? F.yaw(50) : undefined, far: pos[1] < 1190 ? 0 : null }); }
        for (let i = 1; i < 5; i++) { const f = mateA(i), p = f(T), still = basis(F.yaw(T), 0, 0), up1 = T < 28 ? still : null, Rm = up1 || (T < 62 && T > 47 ? basis(F.yaw(T) + 0.02 * sin(T * 0.5 + i), 0.015 * sin(T * 0.7 + i), 0.05 * sin(T * 0.62 + i * 1.3) + (i === 1 ? 0.42 * swell(T, 50, 0.9) - 0.42 * swell(T, 50.9, 0.9) : 0)) : faceOf(f, T, 0, still)); if (T > 63.8 && T < 68.6) vapourTrail(b, W, f, T, 8, 0.7, 0.55); jet(items, b, W, i, { at: p, R: Rm }, B, { boost: boost(i), t: T }); }
        if (T > 15 && T < 27) { const z = 12 + 15, sg = T < 19.5 ? { armL: [0.2, 0, 2.5 + 0.1 * sin(T * 4)], foreL: [0.1, 0, 0], armR: [0.2, 0, -2.5 - 0.1 * sin(T * 4)], foreR: [0.1, 0, 0] } : { armL: [1.5, 0, 0.2], foreL: [0.05, 0, 0], armR: [0.1, 0, -0.2], foreR: [0.2, 0, 0], legL: [0.6, 0, 0.1], shinL: [-0.9, 0, 0], root: [0, -8, 0] }, pose = kitRig.blend(MARSH, sg, rise(T, 15.4, 16.6) * (T < 19.5 ? 1 : 1)); const at0 = { x: 7.6, y: 0, z, yaw: 0, scale: 0.0125 }; const J = crew().draw ? null : null; items.push({ d: depthKey(W, [7.6, 1, z]), draw: () => { const o = crew().draw(b, W, at0, pose, T, { L }); const j = o && o.joints; if (j) for (const n of ['handL', 'handR']) { const q = j[n], e = j[n === 'handL' ? 'foreL' : 'foreR']; if (q && e) { const d = [q[0] - e[0], q[1] - e[1]], l = hypot(...d) || 1, k = 0.5 * W.f / W.view([7.6, 1, z])[2]; line(b, [[q[0], q[1]], [q[0] + d[0] / l * k * 1.2, q[1] + d[1] / l * k * 1.2]], '#ff8a2c', max(2, k * 0.2)); glow(b, q[0] + d[0] / l * k, q[1] + d[1] / l * k, k * 1.2, '#ff9a3c', 0.7); } } } }); }
        if (T > 60.7 && T < 67.5) { const p = RIFT(), u = rise(T, 60.9, 61.7) * 0.05 + 0.95 * rise(T, 62, 63.2) - 0.96 * rise(T, 64.6, 66.8); items.push({ d: depthKey(W, p) + 60, draw: () => rift(b, W, p, max(0, u), T) }); }
        if (T > 63.05) hunter(items, b, W, { at: reavA(T), R: faceOf(reavA, T) }, B, { t: T, scale: 1.5 });
      } else {
        const alt = pos[1]; if (alt < 2300 || T > 108) { if (alt < 2760) city(b, W, H, HL, sun, items, T, { reach: LITE ? lerp(1050, 1900, rise(alt, 300, 1000)) : lerp(1900, 2600, rise(alt, 300, 1000)), lit: T > 108 ? 0.16 : 0.03 }); if (T > 108 && alt > 2100 && alt < 2760) items.push({ d: 900, draw: () => { b.fillStyle = rgba(tint(H.mid, H.lo, 0.32), rise(alt, 2100, 2700)); b.fillRect(-w, W.horizon, 2 * w, 6000); } }); }
        const heap = []; if (T < 98.5) deck(items, b, W, H, 1240, { cell: 460, tall: 120, holes: 0.45, a: T < 72 ? 1 : 0.95 * (1 - storm), far: 0, into: heap });
        if (T > 79 && T < 98.6) { const HC = T > 95 ? H : hour('noon', 'storm', max(0.5, q12(rise(T, 87.6, 90.6)))); heap.push(...HEAD().map(q => ({ p: q.p, d: depthKey(W, q.p), draw: () => puffAt(b, W, HC, q.p, q.r, q.k, 0.96) }))); }
        if (T > 98.2) { deck(items, b, W, H, 2660, { cell: 440, tall: 240, into: heap, holes: lerp(0.08, 0.4, rise(T, 113.6, 117)), n: LITE ? 8 : 10, far: alt > 2700 ? null : 0 }); if (T < 117) for (let i = 0; i < 16; i++) { const a = i * 0.42 - 3, d = 2300 + 900 * noise(i), p = [pos[0] + sin(a) * d, 2700 + 260 * noise(i + 3), pos[2] + cos(a) * d]; for (let j = 0; j < 3; j++) { const q = add(p, [(noise(i * 3 + j) - 0.5) * 500, j * 170, 0]); items.push({ d: 9e6 - i * 4 - j, draw: () => puffAt(b, W, H, q, 330 - j * 60, (i + j) % 4, 1 - rise(T, 114.4, 116.9)) }); } } }
        if (T < 117) steady(items, heap, F.yaw(T < 80 ? 76 : T < 97.7 ? 91 : 103)); else items.push(...heap);
        if (T < 85) { if (T < 82) vapourTrail(b, W, owlB, T, 7, 0.55, 0.5 * gate(T, 72, 73, 80, 82)); jet(items, b, W, 2, { at: owlB(T), R: faceOf(owlB, T, 0.35 * sin(T * 2.3) * (1 - rise(T, 80, 80.6)) + (T > 80.8 && T < 82.6 ? 5.2 * rise(T, 80.9, 82.4) : 0)) }, B, { t: T, boost: 0.8 }); if (T < 83) hunter(items, b, W, { at: reavB(T), R: faceOf(reavB, T, 0.3 * sin(T * 1.9)) }, B, { t: T, scale: 1.02 }); }
        // The hunter fires at the yellow jet and misses; each miss strikes a tower or the road beside it.
        for (const [t0, s] of [[72.9, 1], [74.3, -1], [75.7, 1], [77, -1]]) { const a = reavB(t0), e = add(owlB(t0 + 0.5), app(basis(F.yaw(t0 + 0.5)), [s * 12, -5, 0])), hitp = add(e, norm(sub(e, a)), 55), g = [clamp(hitp[0], -29, 29), max(6, hitp[1]), hitp[2]]; shot(items, b, W, T, t0, 0.55, a, t0 < 76.8 ? g : hitp, '#c45cff', 0.3, 0.55); burst(items, b, W, T, t0 + 0.55, t0 < 76.8 ? g : hitp, 11, { fire: 0.8 }); }
        // Our own guns, from under the nose.
        for (let i = 0; i < 16; i++) { const t0 = 78 + i * 0.1; if (T < t0 || T > t0 + 0.5) continue; const a = add(pos, app(R, [i % 2 ? 1.4 : -1.4, -1.7, 6])), e = add(reavB(T), [(noise(i) - 0.5) * 7, (noise(i + 4) - 0.5) * 6, 0]); shot(items, b, W, T, t0, 0.3, a, e, '#ffc04a', 0.34, 0.24); }
        for (let i = 0; i < 5; i++) { const t0 = 78.7 + i * 0.24, p = reavB(T); if (T > t0 && T < t0 + 1) burst(items, b, W, T, t0, add(p, [(noise(i) - 0.5) * 12, (noise(i + 2) - 0.5) * 7, -3]), 3.6 + 2 * noise(i), { life: 1.3 }); } if (T > 79.2 && T < 83) for (let i = 1; i < 12; i++) { const p = reavB(T - i * 0.07); items.push({ d: depthKey(W, p), draw: () => puffAt(b, W, hour('storm'), p, 3 + i * 0.7, i % 4, 0.6 * (1 - i / 12)) }); }
        // From behind: bolts that pass the canopy on their way up.
        for (const [t0, x, y] of [[84.6, 7, -1], [85.5, -9, 4], [86.35, -3.6, 1.6], [87.6, 8, 5], [88.5, -6, -2]]) { if (T < t0 || T > t0 + 0.6) continue; const o = (z, k) => add(pos, app(R, [x * k, y * k, z])); shot(items, b, W, T, t0, 0.55, o(-40, 0.8), o(520, 3.2), '#c45cff', 0.26, 0.42); }
        if (storm > 0.05) { // one long flicker behind the cloud shows it flying beside us; the next one shows nothing there
          const f1 = max(swell(T, 92.3, 1.5), 0), f2 = swell(T, 96.7, 1.3), dir = app(R, basisV(-0.36, 0.09)), q = W.proj(add(W.pos, dir, 900)); if (q) items.push({ d: 150, draw: () => lay(b, () => { for (const [f, r] of [[f1, 760], [f2, 640]]) if (f > 0.01) { glow(b, q[0], q[1], r, '#9fb8ff', 0.95 * f); glow(b, q[0], q[1] - 30, r * 0.62, '#eaf0ff', 0.95 * f); } }) });
          if (T > 91.6 && T < 95) { const u = rise(T, 93.6, 95), p = add(pos, app(R, [-31 - 90 * u, 7 - 4 * u, 86 + 30 * u])); const own = []; hunter(own, b, W, { at: p, R: basis(A.yaw + 0.3, A.pitch * 0.55, A.bank + 0.35) }, beams(lamps({ amb: 0.05, sky: '#6f86ac', ground: '#06080c', rim: '#c9d8ff', env: 0.25, sun: { dir: norm([dir[0], 0.5, dir[2]]), power: 0.5 * f1, col: '#dfe8ff' } }), W.pos), { t: T, heat: 0.3, scale: 1.7 }); for (const o of own) items.push({ d: 24, draw: o.draw }); } }
        if (T > HIT) for (let i = 0; i < (LITE ? 7 : 12); i++) { const u = frac(noise(i) + (T - HIT) * 0.32), p = add(pos, app(R, [-2.4 + (noise(i + 3) - 0.5) * 3 - 5 * u, 0.2 + 2.4 * u, 11 - 14 * u])); items.push({ d: 6 + 4 * (1 - u), draw: () => puffAt(b, W, hour('storm'), p, 1.2 + 3 * u, i % 4, 0.5 * gate(u, 0, 0.2, 0.6, 1) * rise(T, HIT + 0.3, HIT + 1.5) * (1 - 0.6 * rise(T, 111, 116))) }); }
      }
      space.paint(items);
      // cloud, near enough to touch
      mist(b, W, H, T, max(gate(T, 40.6, 42.2, 43.4, 45), gate(T, 66.8, 67.9, 68.8, 70.2), 0.72 * storm * (1 - 0.9 * gate(T, 91.8, 92.3, 94.6, 95.4)), gate(T, 116.6, 117.6, 119, 120.4), gate(T, 88, 89.4, 90.2, 91.4), gate(T, 97.6, 98.4, 99, 99.9)), { speed: 1.05, seed: T < 60 ? 0 : T < 80 ? 7 : T < 110 ? 14 : 21 });
      const fog = max(gate(T, 41, 42.6, 43, 44.6), gate(T, 67.3, DIVE - 0.12, DIVE + 0.12, 69.6)); S.fog = fog; if (fog > 0) { b.fillStyle = rgba(H.mid, fog); b.fillRect(-w, -h, 2 * w, 2 * h); }
      const rush = max(gate(T, 26, 31, 33, 35) * 0.7, gate(T, 65.6, 66.6, 72, 74), 0.5 * gate(T, 76, 78, 81, 83), 0.7 * gate(T, 84, 85, 97, 99), rise(T, 119, 123)); if (rush > 0.01) { const o = W.proj(add(W.pos, app(R, [0, 0, 1]), 1e4)) || [0, 0]; lay(b, () => { for (let i = 0; i < (LITE ? 34 : 70); i++) { const a = noise(i) * tau, u = frac(noise(i + 5) + T * (1 + noise(i + 6))), r0 = 160 + u * u * 1100, l = 30 + 190 * u; line(b, [[o[0] + cos(a) * r0, o[1] + sin(a) * r0], [o[0] + cos(a) * (r0 + l), o[1] + sin(a) * (r0 + l)]], rgba(white, 0.24 * rush * u), 1 + 2.4 * u); } }); }
    }); panelTop = null;
    // ---- inside ----
    b.save(); b.translate(sh[0] * 420, sh[1] * 420); const BC = beams(cabin(S), P.pos), gone = T > 125.25;
    if (!gone || T < 125.6) glassOver(b, S); headUp(b, S); cockpitPlane(b, S); instruments(b, S);
    const dr = (M, pl) => paint(faces(b, P, M, pl, null, { beams: BC }));
    { // the lever by the left hand, the stick, and the loop between the knees
      const push = rise(T, 20.5, 21.7) * (1 - 0.25 * rise(T, 46, 48)) , an = lerp(-0.36, 0.42, push), lev = [-38, -39, 32]; { dr(quadrant(), {}); const RLv = turn(an, 0, 0); const lp = { at: lev, R: RLv }, part = M => faces(b, P, M, lp, null, { beams: BC }); dr(lever().post, lp); if (T <= 18.5 || T >= 121.3) paint([...part(lever().bar), ...part(lever().cap)]); else { // the fist is set from the lever's own bar, so it goes where the lever goes; it comes over the bar open, comes down on it and closes
          const far1 = 1 - gate(T, 18.6, 19.7, 120.6, 121.3), up1 = 1 - gate(T, 19.45, 19.95, 120.35, 120.8), bar = add(lev, app(RLv, [0, 12.6, 0])), RH = mul(turn(0.3 * an, 0, 0), colsR([-1, 0, 0], norm([0, -0.12, 1]), norm([0, 1, 0.12]))), at0 = holdAt(bar, RH, THICK.at, -1), grab = rise(T, 19.8, 20.3) * (1 - rise(T, 120.1, 120.45));
          hand(b, P, { at: add(add(at0, app(RH, [0, 0, 1]), 5 * up1), [-6 * far1, 6 * far1, -24 * far1]), R: RH, scale: 1 }, pose1(THICK.open, THICK.pose, grab), BC, { side: -1, elbow: [-47, -44, -14], hold: { p: bar, y: [1, 0, 0], r: THICK.r, faces: part(lever().bar), cap: part(lever().cap) } }); } }
      const Rs = turn(-0.12 - 0.16 * clamp(A.pitch - 0.1, -1, 1) * rise(T, 30, 33) + 0.02 * sin(T * 2.1), 0, -0.2 * clamp(sin(A.bank), -1, 1) - 0.02 * sin(T * 1.6)), base = [0, -82, 37]; { const leant = P.pos[2] > 9 && P.yaw > 0.1, sp = { at: base, R: Rs }, part = M => faces(b, P, M, sp, null, { beams: BC }), S1 = stickMesh(), on = rise(T, 12, 13.2) * (1 - rise(T, 120.7, 121.4)); paint([...part(S1.foot), ...(on > 0 ? [] : [...part(S1.grip), ...part(S1.head)]), ...(leant ? faces(b, P, cockpitMesh().legs, {}, null, { beams: BC }) : [])]);
        if (T <= 121.2) dr(loopMesh(), { at: [0, -51, 29], R: turn(FOLD(T), 0, 0) }); // the seat's handle lies folded back across the lap until the right hand is out of its way
        if (on > 0) { const grip = add(base, app(Rs, [0, 38.4, 0])), RH = mul(Rs, colsR([0, 1, 0], [0, 0, 1], [1, 0, 0])), side1 = 1 - gate(T, 13, 13.5, 120.4, 120.9); hand(b, P, { at: add(add(holdAt(grip, RH, THICK.at), app(RH, [0, 0, 1]), 5 * side1), [8 * (1 - on), -34 * (1 - on), -24 * (1 - on)]), R: RH, scale: 1 }, pose1(THICK.open, THICK.pose, rise(T, 13.35, 13.85) * (1 - rise(T, 120.1, 120.5))), BC, { elbow: [17, -60, -22], hold: { p: grip, y: app(Rs, [0, 1, 0]), r: THICK.r, faces: part(S1.grip), cap: part(S1.head) } }); } }
      if (T > 121.2) { const tug = 1.6 * swell(T, 123.2, 0.55) + 8 * rise(T, 124.9, 125.2), h0 = [0, -51 + tug, 29 - tug * 0.5]; const RL = turn(FOLD(T), 0, 0), loop1 = faces(b, P, loopMesh(), { at: h0, R: RL }, null, { beams: BC }), far1 = 1 - rise(T, 121.5, 122.5), up1 = 1 - rise(T, 122.3, 122.75), both = []; if (T > 121.5) for (const s of sides) { const bar = add(h0, app(RL, [s * 6, 5, 0])), RH = mul(RL, colsR([-1, 0, 0], norm([0, -0.1, 1]), norm([0, 1, 0.1]))); // both on the handle's top bar
        both.push(hand(b, P, { at: add(add(holdAt(bar, RH, THIN.at, s), app(RH, [0, 0, 1]), 4 * up1), [s * 17 * far1, -14 * far1, -54 * far1]), R: RH, scale: 1 }, pose1(THIN.open, THIN.pose, rise(T, 122.6, 123)), BC, { side: s, elbow: [s * 24, -58, -26], hold: { p: bar, y: [1, 0, 0], r: THIN.r } })); }
        for (const h of both) paint(h[0]); paint(loop1); for (const h of both) paint(h[1]); }
    }
    // the key, and the hand that turns it
    const K = ignition(T, P, from), kv = P.view(K.axis); if (T < 9.4 && T > 0.5) { // held like any key: its bow lies on the side of the first finger with the thumb on top, and from then on the hand is set from the key itself
      const on = rise(T, 1, 2.6) * (1 - rise(T, 8.15, 9.3)), grip = rise(T, 2.3, 3) * (1 - rise(T, 7.75, 8.2)), KR = keyTurned(K.a), col = i => [KR[i], KR[i + 3], KR[i + 6]].map(v => -v), RH = mul(colsR(col(2), col(1), col(0)), turn(lerp(-0.3, 0.26, 1 + K.a / (PI / 2)), 0, 0)), bow1 = add(K.at, app(K.R, [0, 395, 0]), K.s), held = holdAt(bow1, RH, KEYGRIP), away = add(P.pos, app(basis(P.yaw, P.pitch), [20, -34, 6]));
      drawKey(b, P, K, BC, K.in1); hand(b, P, { at: mid(away, held, on), R: RH, scale: 1 }, pose1({ curl: [0.4, 0.5, 0.6, 0.66], spread: 0.3, thumb: [0.1, 0.1] }, KEYPOSE, grip), BC, { elbow: [44, -62, 2] }); }
    else if (kv[2] > 3) drawKey(b, P, K, BC, K.in1);
    if (T > 6.9 && T < 8.4) lay(b, () => spot(b, P, K.axis, 9, '#8fe4ff', 0.8 * swell(T, 7, 1.3)));
    let pl = { at: zero, R: turn() }; if (S.open > 0 && T < 18) pl = bow(b, S, BC, S.open); else if (gone) { const u = T - 125.25; pl = bow(b, S, BC, 0, { at: [18 * u, 60 * u + 260 * u * u, -20 * u - 420 * u * u], R: turn(-1.6 * u, 0.3 * u, 0.5 * u) }); } mirrors(b, S, pl);
    if (gone) { const u = T - 125.25; for (let i = 0; i < 9; i++) { const q = [(noise(i + 80) - 0.5) * 60 + 30 * u, 6 + 60 * noise(i + 81) + 220 * u * u, 40 - 260 * u * noise(i + 82)]; if (q[2] < 4) continue; const p = P.proj(q), k = P.f / q[2]; if (p) { b.save(); b.translate(p[0], p[1]); b.rotate(i + u * 5); poly(b, [[-3 * k, -k], [2 * k, -2 * k], [3 * k, 1.4 * k], [-k, 2 * k]], 'rgba(230,244,255,.45)', 'rgba(255,255,255,.9)', 2); b.restore(); } } }
    b.restore();
    if (T > HIT) { const u = T - HIT; lay(b, () => { for (let i = 0; i < 26; i++) { const a = i * 2.4, v = (120 + 420 * noise(i)) * pow(u, 0.55), x = -300 + cos(a) * v, y = -40 + sin(a) * v + 60 * u * u, f = 1 - rise(u, 0.4 + noise(i + 3), 1.6 + noise(i + 3)); if (f > 0) { glow(b, x, y, 16 + 20 * noise(i + 7), '#ffa040', f); line(b, [[x, y], [x - cos(a) * 26, y - sin(a) * 26]], rgba('#fff0c8', f), 2.4); } } }); }
    // the seat's rocket: its smoke is the cut
    const smoke1 = rise(T, 126.05, 126.9); if (smoke1 > 0) { const HS = hour('gold', 'dusk', 0.5); mist(b, P, HS, T, smoke1, { speed: 1.4, seed: 3, n: 16 }); lay(b, () => glow(b, 0, Y, 900, '#ffb060', 0.8 * swell(T, 126.05, 1.1))); b.fillStyle = rgba(HS.mid, rise(T, 126.4, 127.2)); b.fillRect(-X, -Y, 2 * X, 2 * Y); }
  }
  const KEYGRIP = [5.1, 10.9, -4.5], KEYPOSE = { curl: [0.72, 0.78, 0.83, 0.87], spread: 0, thumb: [0.1, 0.1], pin: { at: [6.75, 9.6, -3.9], w: 1 } };
  const THICK = fist(1.9), THIN = fist(1.2);
  const basisV = (yaw, pitch) => { const R = basis(yaw, pitch); return [R[2], R[5], R[8]]; };
  const rotAbout = (n, a) => { const c = cos(a), s = sin(a), t = 1 - c, [x, y, z] = n; return [t * x * x + c, t * x * y - s * z, t * x * z + s * y, t * x * y + s * z, t * y * y + c, t * y * z - s * x, t * x * z - s * y, t * y * z + s * x, t * z * z + c]; };
  const quadrant = lazy(() => { const m = CP(); return join(box(-38, -40, 34, 16.4, 6, 26, m.dark, 1), ...[-44.4, -31.6].map(x => box(x, -36.8, 34, 1.4, 0.6, 20, m.steel)), ...[0, 1, 2, 3].map(i => box(-38, -36.8, 25 + i * 6, 5, 0.5, 0.8, m.yellow))); });
  // The lever: a post at the far end, and a grip that sticks out of it towards the seat, with a red end.
  const lever = lazy(() => { const m = CP(), rod = P1 => move(lathe(P1, LITE ? 9 : 14, m.dark), { at: [0, 12.6, 0], turn: [0, 0, -PI / 2] }); return { post: join(tube([[-7.6, -2, 0], [-7.6, 12.6, 0]], 1, 8, m.steel), move(ball(2.3, m.steel, LITE ? 8 : 12, LITE ? 5 : 7), { at: [-7.6, 12.6, 0] })), bar: rod([[1.7, -6.8], [1.8, -5.4], [1.9, 0], [1.9, 4.4]]), cap: move(join(lathe([[1.9, 4.4], [1.9, 5]], LITE ? 9 : 14, m.red), lathe([[1.9, 5], [1.7, 5.4], [1.2, 5.6], [0, 5.6]], LITE ? 9 : 14, m.steel)), { at: [0, 12.6, 0], turn: [0, 0, -PI / 2] }) }; });
  const stickMesh = lazy(() => { const m = CP(), g = LITE ? 9 : 14; return { foot: join(lathe([[6.6, 0], [5, 3], [5.4, 4], [3.8, 7], [4.2, 8], [2.6, 11], [1.4, 12]], 12, m.rubber), tube([[0, 10, 0], [0, 30, 0]], 1.3, 8, m.steel)), grip: lathe([[1.3, 28.6], [2.5, 29], [2.5, 30.8], [1.85, 31.8], [1.9, 37], [1.85, 43.4]], g, m.dark),
    head: join(loft([{ y: 43.2, rx: 1.85, rz: 1.85 }, { y: 44, rx: 2, rz: 2.15 }, { y: 45.2, rx: 1.95, rz: 2.15 }, { y: 45.9, rx: 1.5, rz: 1.7 }]).mesh(LITE ? 8 : 12, 5, m.dark), over(at(lathe([[0.8, 0], [0.7, 0.9], [0, 1]], 8, m.red), -0.5, 45.7, -0.6), 1), over(at(lathe([[0.7, 0], [0.7, 0.7], [0, 0.8]], 8, m.steel), 0.7, 45.7, 0.5), 1)) }; });
  const FOLD = T => lerp(-1.5, -0.35, rise(T, 121.2, 121.7));
  const loopMesh = lazy(() => { const m = CP(), pts = Array.from({ length: 13 }, (_, i) => { const a = lerp(-0.35, PI + 0.35, i / 12); return [sign(cos(a)) * pow(abs(cos(a)), 0.4) * 12, sin(a) < 0 ? sin(a) * 5 : 5 * pow(sin(a), 0.4), 0]; }); return join(...pts.slice(1).map((p, i) => tube([pts[i], p], 1.15, 8, i % 2 ? m.yellow : m.rubber)), box(0, -4, 0.6, 9, 5, 3, m.dark, 0.6)); });
  const kitRig = root.SentaiKeyTurnKit.canvas.rig, MARSH = kitRig.poses.stand;

  // ---- Act three. First the fall: the jet goes on without us and the hand can't reach it. ----
  function fall(b, T, X, Y) {
    const u = T - ACT3, H = hour('gold', 'dusk', 0.67), y = 1560 - 58 * u, yaw = 0.3 + 0.16 * sin(u * 0.4) + 0.1 * u, pitch = -1.22 + 0.1 * sin(u * 0.5), W = eye([-300, y, 4295], basis(yaw, pitch, 0.18 * sin(u * 0.55)), wide() ? 640 : 560, 1), L = sunlight(null, H, SUNC, { amb: 0.5 });
    turned(b, W.spin, (w, h) => { const items = []; heavens(b, W, H, SUNC, w, h); city(b, W, H, hour('leaf', 'dusk', 0.5), SUNC, items, T, { reach: LITE ? 1500 : 2000, lit: 0.16 }); deck(items, b, W, H, 1010, { cell: 330, tall: 150, holes: 0.5, a: 1, far: 0, n: 6, seed: 5, yaw: 0.5 });
      const jetAt = t => { const v = t - ACT3, d = 13 + 5 * v + 3.1 * v * v; return add([-300, 1560 - 58 * v, 4295], app(basis(0.3 + 0.03 * v, -1.2), [0.9 + 0.045 * d * sin(v * 0.5), 1 + 0.02 * d, d])); }, p = jetAt(T), low = clamp((1010 - p[1]) / 90, 0, 1);
      { // smoke left hanging where the jet has been: each puff keeps its own moment, so it stays put and only swells
        const gap = 0.12, n0 = floor(T / gap); for (let j = 0; j < 26; j++) { const t0 = (n0 - j) * gap, age = T - t0; if (t0 < ACT3 - 1.2 || age < 0.05) continue; const i = n0 - j, k = add(jetAt(t0), [1.6 * sin(i * 1.7), 2.4 * age, 1.6 * cos(i * 2.1)]); items.push({ d: depthKey(W, k), draw: () => puffAt(b, W, hour('storm'), k, 2.2 + 3.4 * age, ((i % 4) + 4) % 4, 0.8 * clamp(age * 4, 0, 1) * (1 - age / 3.1), i) }); } }
      jet(items, b, W, 0, { at: p, R: mul(basis(0.4 + u * 0.5, -0.9 + 0.5 * sin(u * 0.8), u * 0.9), turn()) }, beams(L, W.pos), { boost: 0, t: T, look: 1 }); if (low < 1) items.push({ d: depthKey(W, p) - 9, draw: () => lay(b, () => { spot(b, W, add(p, [0, 1, 0]), 7 + 2 * sin(T * 7), '#ff8a3a', 0.8); }) });
      space.paint(items); { const g = swell(T, 134.6, 2.6), q = W.proj(jetAt(134.7)); if (g > 0 && q) lay(b, () => { glow(b, q[0], q[1], 240, '#ff8a4a', 0.75 * g); glow(b, q[0], q[1], 90, '#ffe0b0', 0.7 * g); }); }
      streams(b, T, w, h, 0.9); mist(b, W, H, T, max(1 - rise(T, ACT3, ACT3 + 1.5), rise(T, 136.6, 138)), { speed: 0.8, seed: 3 });
    });
    const P = camera([0, 0, 0], 0, 0, 0, { f: wide() ? 700 : 620, near: 2 }), BC = beams(lamps({ amb: 0.5, sky: H.sky[4][1], ground: H.lo, rim: '#ffd9b0', sun: { dir: norm([-0.55, 0.7, -0.5]), power: 1.25, col: H.sun } }), zero), r = rise(T, 129.2, 132.6), back = rise(T, 135.6, 138), tr = shake(T, 0.5), sx = wide() ? 1 : 0.62;
    hand(b, P, { at: [(13.5 - 7.5 * r + 3 * back) * sx + tr[0] * 0.4, -25 + 13.5 * r - 10 * back + tr[1] * 0.4, 25 + 13 * r - 4 * back], R: mul(basis(-0.2 * r, 0, 0.12), colsR([-1, 0, 0], norm([0, 0.62 - 0.1 * r, 0.8]), norm([0, 0.8, -0.62 + 0.1 * r]))), scale: 1 }, pose1({ curl: [0.4, 0.45, 0.5, 0.55], spread: 0.2, thumb: [0.4, 0.3] }, { curl: [0.02 + 0.04 * sin(T * 5), 0.03, 0.05, 0.08], spread: 1.2, thumb: [0.02, 0] }, r * (1 - rise(T, 135, 136.6))), BC);
    if (T > ACT3 && T < ACT3 + 1.2) { b.fillStyle = rgba(H.mid, 1 - rise(T, ACT3 + 0.1, ACT3 + 1.2)); b.fillRect(-X, -Y, 2 * X, 2 * Y); } const out = rise(T, 137.7, SUN); if (out > 0) { b.fillStyle = rgba('#ffd9a8', out); b.fillRect(-X, -Y, 2 * X, 2 * Y); }
  }
  // Wind that streams up past someone who is falling: out from the middle of the picture.
  function streams(b, T, w, h, a) { lay(b, () => { for (let i = 0; i < (LITE ? 30 : 64); i++) { const an = noise(i + 200) * tau, u = frac(noise(i + 205) + T * (0.8 + 0.8 * noise(i + 206))), r0 = 130 + u * u * 1000, l = 20 + 150 * u; line(b, [[cos(an) * r0, sin(an) * r0], [cos(an) * (r0 + l), sin(an) * (r0 + l)]], rgba('#fff2e0', 0.26 * a * u), 1 + 2 * u); } }); }

  // The one shot from outside: a very small pilot in front of a very large sun.
  const DIVER = lazy(() => figure('ranger', { look: { suit: '#5a1420', trim: '#3a2a34', dark: '#1a1018', accent: '#6b4030', visor: '#0c0a10' } }));
  function distant(b, T, X, Y) {
    const u = (T - SUN) / (BACK - SUN), H = hour('dusk'), P = camera(zero, 0, 0.02, 0, { f: 700, near: 2 }), sun = [lerp(130, 40, rise(u, 0, 0.9)) * (wide() ? 1 : 0.6), lerp(-60, 60, rise(u, 0, 1))], sr = lerp(176, 150, u);
    heavens(b, P, H, [0.3, -0.9, 1], X, Y, { power: 0 }); b.fillStyle = fade(b, 0, -Y, 0, Y, '#4a2f72', '#c25a78', '#ff9a62', '#ffcf8a'); b.fillRect(-X, -Y, 2 * X, 2 * Y);
    glow(b, ...sun, 900, '#ffb060', 0.7); glow(b, ...sun, sr * 2.6, '#ffd890', 0.9); disc(b, ...sun, sr, fade(b, sun[0], sun[1] - sr, sun[0], sun[1] + sr, '#fffdf0', '#fff0c4', '#ffd58a'));
    const rise1 = (T - SUN) * 26, wall = (n, seed, z0, dx, r0, a, k) => { for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1, yy = ((noise(i + seed) * 2600 + rise1 * k) % 2600) - 1300, x = s * (dx + 260 * noise(i + seed + 1)), r = r0 * (0.7 + 0.7 * noise(i + seed + 2)); alpha(b, a, () => { b.save(); b.translate(x, -yy * 0.9); b.scale(s, 0.8); b.drawImage(cloudPic(H, (i + seed) % 4), -r, -r, 2 * r, 2 * r); b.restore(); }); } };
    wall(18, 10, 0, X * 0.5, 190, 0.75, 0.5);
    // sun through the gap
    lay(b, () => soft.shafts(b, sun[0], sun[1], { angle: PI / 2, spread: 6, length: 1100, n: LITE ? 6 : 10, width: 130, col: '#ffdca0', a: 0.16, t: T, motes: 0 }));
    const z = lerp(640, 4300, pow(u, 0.8)), px = sun[0] * z / 700, py = -sun[1] * z / 700, tt = T * 1.0, pose = { hips: [1.15 + 0.12 * sin(tt * 0.8), 0, 0], chest: [-0.35, 0.12 * sin(tt), 0], head: [-0.4, 0.1, 0], armL: [0.7 + 0.2 * sin(tt * 1.9), 0, 1.75 + 0.2 * sin(tt * 1.6)], foreL: [0.5, 0, 0.3], armR: [0.5 + 0.2 * sin(tt * 1.7 + 1), 0, -1.65 - 0.2 * sin(tt * 1.5)], foreR: [0.6, 0, -0.2], legL: [-0.5 + 0.16 * sin(tt * 1.4), 0, 0.42], shinL: [-0.8, 0, 0], legR: [-0.35 + 0.16 * sin(tt * 1.3 + 2), 0, -0.36], shinR: [-1.05, 0, 0] };
    const Ld = lamps({ amb: 0.2, sky: '#6a4a78', ground: '#ff9a5a', rim: '#ffd9a0', sun: { dir: [0.1, 0.1, 1], power: 1.6, col: '#ffcf90' } }), o = DIVER().draw(b, P, { x: px, y: py - 90, z, yaw: 0.5 + 0.35 * sin(T * 0.35), scale: 1 }, pose, T, { L: Ld });
    { const q = P.proj([px, py + 34, z]), k = 700 / z; if (q) { const pts = Array.from({ length: 11 }, (_, i) => [q[0] + (6 * sin(T * 5 - i * 0.7) * i * 0.55 - i * 2) * k, q[1] - i * 9.5 * k]); for (let i = 1; i < 11; i++) line(b, [pts[i - 1], pts[i]], '#c81e32', max(1.4, 13 * k * (1 - i / 16))); } }
    for (let i = 0; i < 16; i++) { const v = frac(noise(i) + (T - SUN) * 0.045), x = sun[0] + (noise(i + 9) * 2 - 1) * 520, y = sun[1] + 420 - 900 * v, s = 3 + 6 * noise(i + 4); b.save(); b.translate(x, y); b.rotate(i + T * (0.6 + noise(i))); poly(b, [[-s, -s * 0.5], [s * 0.7, -s * 0.4], [s * 0.5, s * 0.8], [-s * 0.4, s * 0.6]], '#2a1420'); b.restore(); if (i % 3 === 0) glow(b, x, y, 14, '#ff7a3a', 0.6); }
    wall(LITE ? 9 : 14, 40, 0, X * 0.86, 330, 0.96, 1.3); mist(b, P, H, T, rise(T, BACK - 1.6, BACK), { speed: 0.6, seed: 9 }); const w1 = max(1 - rise(T, SUN, SUN + 1.4), rise(T, BACK - 0.9, BACK)); if (w1 > 0) { b.fillStyle = rgba('#ffd9a8', w1); b.fillRect(-X, -Y, 2 * X, 2 * Y); }
  }

  // ---- Caught. Metres again, the cloud tops at nought and the robot standing in them. ----
  const SUND = norm([-0.3, 0.13, -1]), HAND_Y = route([[158, -122], [163, -84], [167.5, -34], [CATCH, -30], [CATCH + 0.7, -33.4], [CATCH + 2.8, -30], [197, -30], [205, -24]]), LIFT = route([[197, 0], [205.6, 1]]);
  const HIGH = route([[BACK, 700], [156, 470], [161, 290], [165, 168], [168.5, 74], [170.6, 24], [CATCH, 1.25], [176, 1.25], [178.6, 1.72]]);
  const GAZE = lazy(() => { const w = wide(), f0 = w ? 560 : 520; return route([[BACK, [0.5, -1.2, f0]], [160, [0.2, -1.3, f0]], [167, [0.05, -1.42, f0]], [CATCH, [0, -1.36, f0]], [173.4, [0, -1.12, f0]], [177.4, [0, -0.92, f0]], [180.2, [-0.25, -0.1, f0]], [183.4, [-0.5, 0.52, f0]], [186, [-0.5, 0.54, f0]], [188.4, [-0.55, -0.68, w ? 640 : 560]], [196.6, [-0.55, -0.68, w ? 640 : 560]], [199.2, [-1.1, -0.3, f0]], [203.4, [-2.9, -0.02, 640]], [206.5, [-PI - 0.02, 0.035, 700]], [END, [-PI - 0.02, 0.035, 700]]]); });
  const DOCK = [190.4, 193.9];
  function caught(b, T, X, Y) {
    const H = hour('dusk'), y = HAND_Y(T), lift = LIFT(T), G = GAZE()(T), breath = [0.05 * sin(T * 0.8), 0.03 * sin(T * 1.1), 0], thud = 0.05 * swell(T, CATCH - 0.05, 0.8) + 0.012 * (swell(T, DOCK[0], 0.7) + swell(T, DOCK[1], 0.7)), sh = shake(T, thud, 0.7), falling = T < CATCH, p = palmAt(y, 1, lift), h1 = HIGH(T), wob = falling ? rise(h1, 10, 300) : 0, step1 = gate(T, 184.6, 187.6, 196.8, 199.6), pos = add([p[0] + 30 * wob * sin(T * 0.4), falling ? max(p[1], 0) * 0 + p[1] * (1 - rise(h1, 30, 400)) + 26 * rise(h1, 30, 400) + h1 : p[1] + h1, p[2] + 0.6 + 26 * wob], add(breath, [-2.7 * step1, 0.25 * step1, 0.9 * step1]));
    const W = eye(pos, basis(G[0] + sh[0], G[1] + sh[1] + 0.006 * sin(T * 0.6), falling ? 0.25 * wob * sin(T * 0.45) : 0), G[2], falling ? 0.8 : 0.25), L = sunlight(null, H, SUND, { amb: 0.52, sun: { dir: SUND, power: 1.45, col: '#ffd29a' }, haze: [H.haze, 160, 900, 0.7] }), B = beams(L, W.pos), items = [];
    turned(b, W.spin, (w, h) => {
      heavens(b, W, H, SUND, w, h, { size: 2.4 }); b.fillStyle = tint(H.mid, H.lo, 0.45); b.fillRect(-w, W.horizon + 2, 2 * w, 4000);
      deck(items, b, W, H, -34, { cell: 190, tall: 24, holes: 0.02, n: 7, seed: 9, far: null, yaw: T < CATCH ? 0 : undefined }); deck(items, b, W, H, -2, { cell: 74, tall: 17, holes: 0.24, n: LITE ? 8 : 11, seed: 3, far: 0, yaw: T < CATCH ? 0 : undefined, keep: q => hypot(q[0] - p[0], q[2] - p[2]) > 15 + 26 * rise(T, 162, 169) || q[1] < p[1] - 26 });
      // far towers of cloud along the sunset
      for (let i = 0; i < 22; i++) { const a = PI + (i / 21 - 0.5) * 2.7 + 0.05 * noise(i), d = 900 + 300 * noise(i + 1), n = 1 + floor(3 * noise(i + 2)); if (abs(a - PI - 0.29) < 0.2 && n > 1) continue; for (let j = 0; j < n; j++) { const q = [pos[0] + sin(a) * d + 60 * (noise(i + j) - 0.5), -10 + j * 74, pos[2] + cos(a) * d]; items.push({ d: d - j, draw: () => puffAt(b, W, H, q, 108 - j * 18, (i + j) % 4, 0.96) }); } }
      if (T > 156) { const grip = 0.94 * rise(T, 173.6, 178.4) - 0.8 * rise(T, 196.6, 203), R = robotCatch(items, b, W, L, { y, lift, look: rise(T, 176, 184) * (1 - rise(T, 197, 202)), grip, t: T, only: T > 204 ? n => n === 'foreL' : null });
        // cloud pours off the fingers as the hand comes up through it
        const pour = gate(T, 162.5, 165, 168.5, 172); if (pour > 0) for (let i = 0; i < (LITE ? 16 : 30); i++) { const v = frac(noise(i + 70) + T * 0.23), a = noise(i + 71) * tau, r = 3.2 + 4 * noise(i + 72) + 9 * v, q = add(p, [cos(a) * r, 1.4 - 17 * v * v, sin(a) * r * 0.9]); items.push({ d: depthKey(W, q) - (v < 0.25 ? 1.5 : 0), draw: () => puffAt(b, W, H, q, 2.4 + 6 * v, i % 4, pour * 0.75 * gate(v, 0, 0.12, 0.6, 1)) }); }
        if (T > 184) guards().forEach((g, i) => { const s = sides[i], td = DOCK[i], u = T - td, home = R.rig.point(R.J, 'hips', g.m0), c0 = add(home, [s * 1.2, 2.2, -1.2]), way = i ? wayR : wayL, jp = t => add(home, way(t - td)), hang = add(jp(T), [0, -9.4, 0]), k = rise(T, td - 0.8, td), at1 = u > 0 ? home : add(mid(hang, home, k), [0.25 * sin(T * 1.7 + i) * (1 - k), 0, 0]), id = i ? 3 : 1;
          if (T < 204) put(items, b, W, g.M, { at: at1, R: mul(R.J.hips.R, turn(0, 0, 0.12 * sin(T * 1.5 + i) * (1 - k))), scale: RS }, B, { look: PLATE(), bias: 3 }); if (abs(u) > 11) return;
          const f = t => jp(t), R0 = basis(PI + s * 0.35, 0.05, 0.06 * sin(T * 1.3)), Rj = u < 0.1 ? R0 : mixR(R0, faceOf(f, max(T, td + 1.5)), rise(u, 0.1, 1.3)); const own = []; jet(own, b, W, id, { at: jp(T), R: Rj }, B, { boost: lerp(0.05, 1, rise(u, 0.3, 1)), t: T, scale: 0.82 }); for (const o of own) { o.d -= 6 * gate(u, -2.4, -1.4, 0.8, 1.6); items.push(o); }
          if (u < 0.35) items.push({ d: depthKey(W, at1) - 4, draw: () => { for (const x of [-1.6, 1.6]) space.seg(b, W, add(jp(T), [x, -0.6, x * 0.5]), add(at1, [x * 0.6, 3.4, 0]), '#2b2330', 2.6); } });
          if (u > -0.05 && u < 2.4) burst(items, b, W, T, td, add(home, [s * 1.5, 1.6, -2.4]), 1.7, { life: 2.2, fire: 0.9 }); });
      }
      // The four come down past us before the hand does, and stay close.
      for (const [i, t0, s, r0] of [[1, 156.4, -1, 15], [2, 157.7, 1, 13], [3, 158.9, -1, 20], [4, 160, 1, 18]]) { const f = t => diveWay(t - t0, i, s, r0, p); if (T < t0 - 1.2) continue; const busy = (i === 1 && T > DOCK[0] - 11) || (i === 3 && T > DOCK[1] - 11); if (T < 203 && !busy) { if (T < t0 + 7) vapourTrail(b, W, f, T, 0.5, 0.9, 0.85, TEAM[i]); jet(items, b, W, i, { at: f(T), R: faceOf(f, T) }, B, { boost: T < t0 + 6 ? 1 : 0.5, t: T }); } }
      if (T > 203.6 && T < 217) for (let i = 1; i < 5; i++) { const f = t => { const v = t - 204.6, row = [0, [-17, 0], [17, 3], [-34, -14], [34, -11]][i]; return [pos[0] - 3 + row[0] - 0.29 * 46 * v, 62 + 3.4 * v + row[1] * 0.2, pos[2] + 26 + row[1] - 46 * v]; }; vapourTrail(b, W, f, T, 6, 1.1, 0.34 * (1 - rise(T, 210, 214)), '#ffe8d0'); jet(items, b, W, i, { at: f(T), R: faceOf(f, T, 0.05 * sin(T + i)) }, B, { t: T, boost: 0.8 * (1 - rise(T, 212, 216)) }); }
      space.paint(items); { const g = gate(T, 158.6, 162, 164.5, 168); if (g > 0) lay(b, () => { spot(b, W, add(p, [0, 6, 0]), 78, '#ffb45c', 0.5 * g); spot(b, W, add(p, [0, 6, 0]), 30, '#ffe6b8', 0.4 * g); }); } if (falling) streams(b, T, w, h, 0.85 * (1 - rise(T, 168, CATCH)) * rise(T, BACK, BACK + 2)); mist(b, W, H, T, max(1 - rise(T, BACK, BACK + 2.4), 0.55 * gate(T, 153.6, 154.6, 155.4, 156.6)), { speed: 0.7, seed: 9 });
      if (T > CATCH - 0.2 && T < CATCH + 3) mist(b, W, H, T * 0.5, 0.35 * swell(T, CATCH - 0.1, 2.6), { speed: 0.4, seed: 21 });
    });
    // ---- our own hands ----
    const P = camera(zero, 0, 0, 0, { f: wide() ? 700 : 620, near: 2 }), inv = flip(mul(W.R, turn())), sx = wide() ? 1 : 0.6, BC = beams(lamps({ amb: lerp(0.5, 0.8, rise(T, 205, 212)), sky: tint(H.sky[4][1], '#ffd9c0', 0.4), ground: '#8a5a6a', rim: '#ffd9b0', sun: { dir: T > 200 ? norm([-0.45, 0.5, -0.62]) : app(inv, SUND), power: 1.2, col: '#ffd29a' } }), zero);
    if (T < CATCH) { const a = gate(T, BACK + 1.6, BACK + 3.4, 169.4, 170.8), tr = shake(T, 0.3); for (const s of sides) hand(b, P, { at: [s * (24 - 1.5 * a) * (wide() ? 1 : 0.8) + tr[0], -30 + 13 * a + tr[1] + 0.6 * sin(T * 2 + s), 36], R: mul(basis(-s * 0.22, 0, s * 0.24 + 0.05 * sin(T * 2.4 + s)), colsR([-1, 0, 0], [0, 0.72, 0.69], [0, 0.69, -0.72])), scale: 1 }, pose1({ curl: [0.4, 0.4, 0.4, 0.4], spread: 0.2, thumb: [0.3, 0.1] }, { curl: [0.05, 0.05, 0.08, 0.12], spread: 1.2, thumb: [0, 0] }, a), BC, { side: s }); }
    else if (T < 180) { // the same two hands land, take the weight, and drop out of sight when we look up
      const u = rise(T, CATCH, CATCH + 0.34), a = 1 - rise(T, 177.6, 180), ty = norm([0, lerp(0.72, 0.93, u), lerp(0.69, 0.36, u)]); for (const s of sides) hand(b, P, { at: [s * lerp(24 * (wide() ? 1 : 0.8), 13 * (wide() ? 1 : 0.88), u), lerp(-30, -14, u) - 82 * (1 - a) - 2.2 * swell(T, CATCH, 0.7), lerp(36, 34, u)], R: mul(basis(-s * lerp(0.22, 0.16, u), 0, s * lerp(0.24, 0.1, u)), colsR([-1, 0, 0], ty, [0, ty[2], -ty[1]])), scale: 1 }, pose1({ curl: [0.4, 0.4, 0.4, 0.4], spread: 0.2, thumb: [0.3, 0.1] }, { curl: [0.16, 0.14, 0.16, 0.2], spread: 0.9, thumb: [0.05, 0.05] }, u), BC, { side: s }); }
    // The red feather. The last beat, as it has always been: it comes down out of the light and the glove is there.
    if (T > 211) { const t = T - 162.6, a = rise(T, 211, 214), sunset = rise(T, 216, 222), x = 96 - 64 * sunset, yy = Y + 206 - (Y + 24) * rise(T, 211, 214.6) - (wide() ? 0 : 120 * a), u = rise(T, 213, 221), flutter = (1 - u) * sin(2.1 * t), d = 33, to = (px, py, z) => [px * z / P.f, -py * z / P.f, z], k = P.f / 700;
      glow(b, x, yy - 60, 300, '#ffc070', 0.3 * sunset * a); hand(b, P, { at: to(x * k, (yy + 122) * k, d), R: mul(basis(0.06 * sin(T * 0.5), 0.05, -0.1 + 0.015 * sin(T * 0.9)), turn(-0.12, 0, 0)), scale: 1.12 }, { curl: [0.12 + 0.02 * sin(T), 0.09, 0.12, 0.2], spread: 0.95, thumb: [0.05, 0.05] }, BC);
      const fx = x + 226 * flutter, fy = lerp(-Y - 200, yy + 3, u); feather(b, P, { at: to(fx * k, fy * k, d - 3.6), R: mul(turn(0.25 * flutter, 0.35 * flutter, 0), basis(0, 0, 1.18 + 0.82 * flutter)), scale: 1 }, T); }
  }

  // ---- One clock. ----
  function frameAt(b, c, T, X, Y, o = {}) {
    const M = b.getTransform(); SX = X; SY = Y; seen1 = { x0: -X, y0: -Y, x1: X, y1: Y, px: hypot(M.a, M.b) }; T = clamp(T, 0, END); lanesReady();
    panelTop = null; if (T < ACT3) flight1(b, T, X, Y, o.from); else if (T < SUN) fall(b, T, X, Y); else if (T < BACK) distant(b, T, X, Y); else caught(b, T, X, Y);
  }
  // The hung guards' way in and out, measured from the moment they lock.
  const wayL = route([[-11, [-150, 120, -170]], [-7, [-62, 58, -70]], [-3.4, [-9, 20, -12]], [-1.2, [-2, 12.4, -2]], [0, [-1.2, 9.6, -1]], [0.5, [-1.4, 9.8, -1]], [2.4, [-26, 26, -30]], [5, [-130, 70, -130]], [11, [-560, 150, -420]]]), wayR = route([[-11, [-150, -16, -210]], [-7, [-52, -8, -92]], [-3.4, [-8.5, 3, -23]], [-1.2, [-0.6, 12.4, -4]], [0, [0.6, 9.6, -1]], [0.5, [0.6, 9.8, -1]], [2.4, [-24, 24, -30]], [5, [-125, 66, -130]], [11, [-540, 150, -420]]]);
  // Down past the falling pilot, out along the cloud, then round and round the raised hand.
  function diveWay(v, i, s, r0, p) { const dv = v / 5, fallY = HIGHAT(v, i), a = i * PI / 2 + v * 0.3 * s, ring1 = [p[0] + cos(a) * (88 + 12 * i), 44 + 9 * i + 3 * sin(v * 0.6), -10 + sin(a) * (88 + 12 * i)], k = rise(v, 3, 7.5), dive = [p[0] + s * r0 + s * 5 * v, fallY, p[2] + 30 + r0 * 0.6 + 4 * v]; return mid(dive, ring1, k); }
  const HIGHAT = (v, i) => HIGH(156.4 + (i - 1) * 1.2) + 26 + 40 - 84 * (v + 0.45);
  // Nothing is built where the three of us fly: the way through the streets, sampled once.
  function lanesReady() { if (lanes) return; const out = []; for (let t = DIVE; t < 86; t += 0.05) { out.push(place1(t, FLY[1])); if (t < 82) out.push(owlB(t), reavB(t)); } lanes = out; }

  // ---- On the page. ----
  function play(sc1, ms, t0, rate, frame, end) {
    let told = false; return sc1.shoot(ms, (b, c, t) => { b.save(); c.save(); const T = t0 + t * rate; try { frame(b, c, T); } catch (e) { for (const x of [b, c]) { for (let i = 0; i < 64; i++) x.restore(); x.save(); } if (!told) { told = true; root.console?.warn?.('Jetman: skipped a frame', e); } return; } b.restore(); c.restore(); cover(T > 1.1 && T < END - 1.8); }, end);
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
  function veil(b, c, T, X, Y) { const a = rise(T, 0, 1) * (1 - rise(T, END - 1.6, END - 0.1)); if (a < 1) for (const g of [b, c]) thin(g, a, X, Y); }
  // Models and pictures are made before the shot that needs them, one a frame, so no cut and no frame waits.
  const clouds = (...hs) => hs.flatMap(h => [0, 1, 2, 3].map(k => () => cloudPic(hour(...h), k)));
  const FIRST = [() => keyMesh(), () => handParts(), () => panelPic(), () => chartPic(), () => pedPic(), () => consolePic(), () => wallPic(), () => cockpitMesh(), () => scopePic(), ...DIALS.map((q, i) => () => dialPic(q[3], q[2], i === 1 ? 10 : 8))];
  const READY = [...FIRST, () => canopyMesh(), () => FLY[0].way(), () => FLY[1].way(), ...[0, 1, 2, 3].map(k => () => cloudShape(k)), ...clouds(['leafDawn', 'leaf', 0], ['dawn', 'noon', 0]), ...[1, 2, 3, 4].map(i => () => birds[i]()), () => shed(), () => towerMesh(), () => dishMesh(), () => truckMesh(), () => crew(), () => TREES(), () => quadrant(), () => lever(), () => stickMesh(), () => reaver(), ...clouds(['noon'], ['leaf'], ['storm'], ['noon', 'storm', 0.5], ['gold'], ['dusk'], ['gold', 'dusk', 0.67]), () => HEAD(), () => cityBlock(0, 0), () => SHARDS(), () => loopMesh(), () => birds[0](), () => DIVER(), () => gripPic(), () => palmMesh(), () => fingerMesh(), () => rigCatch(), () => guards()];
  let done1 = 0; const prepare = () => { if (done1 < READY.length) { const f = READY[done1++]; try { f(); } catch { /* it is made again where it is used */ } } };

  // Act 1: ignition. The key leaves the page for the lock; five jets go up as one.
  async function charge({ rotor }) {
    lanesReady(); while (done1 < FIRST.length) prepare();
    const sc1 = theatre(), { X, Y, k } = sc1, r = rotor.getBoundingClientRect(), from = { x: (r.left + r.width / 2) / k - X, y: (r.top + r.height / 2) / k - Y, w: r.width / k }; let last;
    await play(sc1, ACT2 * 1000, 0, 1, (b, c, T) => { last = [b, c]; if (T > 1.2) prepare(); frameAt(b, c, T, X, Y, { from }); veil(b, c, T, X, Y); }).finished;
    if (last) keep(...last);
  }
  // Act 2: the break. The part on the page waits; the two guards in the film are that part.
  function trail({ pieces, duration }) {
    lanesReady(); const sc1 = theatre(), { X, Y } = sc1; for (const p of pieces) p.style.visibility = 'hidden'; let first = true, last;
    const job = play(sc1, duration, ACT2, (ACT3 - ACT2) * 1000 / duration, (b, c, T) => { last = [b, c]; if (first) { first = false; release(); } prepare(); frameAt(b, c, T, X, Y); }, () => { for (const p of pieces) p.style.visibility = ''; });
    return () => { if (last) try { keep(...last); } catch { /* the stage has already gone */ } job.stop(); };
  }
  // Act 3: the fall, the hand, the feather.
  async function arrive() {
    const sc1 = theatre(), { X, Y } = sc1; let first = true;
    await play(sc1, (END - ACT3) * 1000, ACT3, 1, (b, c, T) => { if (first) { first = false; release(); } prepare(); frameAt(b, c, T, X, Y); veil(b, c, T, X, Y); }).finished;
  }
  const flight = { duration: (ACT3 - ACT2) * 1000, wake: false, trail, land: arrive };
  themes.jetman = {
    models: LITE ? 'light' : 'full', // which set this device got, for the readouts
    bench: { covers: true, moments: [24, 50, 75, 111, 185], ready: () => { lanesReady(); while (done1 < READY.length) prepare(); } },
    get charge() { return reduced() ? undefined : charge; },
    get flight() { return reduced() ? undefined : flight; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
// scratch
