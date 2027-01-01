// Kyoryuger (2013) · The Last Float. Rebuilt by Claude on the modelled kit (2027-01-01), from the plan agreed with Axel on
// 2026-12-26. Carnival night: every partner of the team is a paper float, and each tries to outdo the one before. The crowd's
// cheers charge a battery over the gate (brave, which the first episode loads into batteries), and it stays one bar short
// until the floats stop competing and climb onto each other: that is the robot. The last float, the T. rex, bites the boot
// trim (34) home, and the whole avenue jumps.
// One clock T runs through the three acts. World: robot units (it is 535 tall, people are 24), y up, fronts look to -z. The
// avenue runs along z; the floats come out of the gate at z 860 towards -z.
(function (root) {
  'use strict';
  const { themes, pageLayer, svgEl, lerp, clamp, mix: tint } = root.SentaiKeyTurnKit;
  const { tau, rise, noise, line, poly, disc, fade, glow, theatre, frac, rgba, light, deep, space, model, rig } = root.SentaiKeyTurnKit.canvas;
  const { aim, camera, farPoint, face: flat, seg, clipNear } = space;
  const { mats, lamps, loft, lathe: lathe0, ball: ball0, tube: tube0, plate: plate0, block: block0, surface, join, move, mirror, over, warp, texture, faces: facesOf, paint, robotRig, robotLook, robot, turn, beams, shine, vec, drawing, sheet, puff, billow, flames, solidsOf, grain, shadow, figure } = model;
  const { sin, cos, PI, min, max, floor, ceil, hypot, abs, atan2, sqrt, round } = Math;
  const { add, sub, dot, cross, norm, mix: mid, app, mul } = vec;
  const white = '#ffffff', black = '#000000', sides = [-1, 1];
  const ACT2 = 52, ACT3 = 104, END = 172, RZ = 450, RX = 15, GATE = 860, SLAM = 146.9, SLAM2 = 155.6, WIDE = 147.55;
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

  // ---- The season key: a toothed sun with the jaw in it. y runs up from the tip of the blade, its front at -z. ----
  const KEYH = 545, BOWZ = 16, BLADEZ = 8, keyArt = lazy(() => drawing(root.SentaiKeys.renderKey('kyoryuger', 'after'), 480, 1090));
  const keyMesh = lazy(() => {
    const am = mats.metal('#E0A823', { metal: 0.45 }), rd = mats.paint('#D9433A'), st = mats.metal('#d2d7dc', { metal: 0.5 }), n = 64;
    const rim = k0 => list(n, i => { const a = i / n * tau, k = ((a + PI / 2) / tau * 16 % 1 + 1) % 1, r = (90 + 28 * (1 - k)) * k0; return [r * cos(a), KEYH - 124 - r * sin(a)]; }).reverse();
    const slabOf = (pts, z, m) => move(plate0(pts, 2 * z, m, { bevel: 0, fan: true }), { at: [0, 0, -z] }), bit = (x0, x1, y0, y1, z) => move(block0(x1 - x0, y1 - y0, 2 * z, st, { bevel: 0 }), { at: [(x0 + x1) / 2 - 120, KEYH - y1, 0] });
    return join(slabOf(rim(1), BOWZ, am), bit(92, 148, 236, 270, 11), bit(104, 136, 262, 536, BLADEZ), ...[98, 90, 98, 90].map((x, i) => bit(x - 4, 104, 404 + 32 * i, 420 + 32 * i, BLADEZ)));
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



  // ---- Shared small things. ----
  const yawTo = (dx, dz) => atan2(-dx, -dz), lerpC = (u, ...cs) => { const k = unit(u) * (cs.length - 1), i = min(cs.length - 2, floor(k)); return tint(cs[i], cs[i + 1], k - i); };
  const put = (out, c, P, M, pl, B, o = {}) => { const at = pl.at || [0, 0, 0], from = o.from || at; out.push({ d: away(P, from) - (o.bias || 0), draw: () => paint(faces(c, P, M, pl, B, o)) }); };
  const trace = (c, q) => { c.moveTo(q[0][0], q[0][1]); for (let i = 1; i < q.length; i++) c.lineTo(q[i][0], q[i][1]); };

  const track1 = keys => t => { const n = keys.length; if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < n; i++) if (t < keys[i][0]) { const [a, u] = keys[i - 1], [b, v] = keys[i]; return u === v ? u : lerp(u, v, rise(t, a, b)); } return keys[n - 1][1]; };
  // ---- The story's clock: what the crowd has given, and the bite's two forces. ----
  const SPAN = { S: 21, P: 30.2, R: 41.6, T: 48.5, X: 74.6 };
  // How full each of the six bars is. The last one only stirs when two of them stand on top of each other.
  const last6 = track1([[0, 0], [90, 0], [91, 0.16], [94, 0.16], [95, 0.3], [98.4, 0.3], [99.5, 0.2], [112, 0.2], [115.6, 0.42], [118.6, 0.58], [121.6, 0.74], [127, 0.88], [130.6, 0.9], [133, 1]]);
  const barAt = (i, T) => i === 5 ? last6(T) : rise(T, [SPAN.S, SPAN.P, SPAN.R, SPAN.T, SPAN.X][i], [SPAN.S, SPAN.P, SPAN.R, SPAN.T, SPAN.X][i] + 1.1);
  // How loud the crowd is, 0 to 1.
  const cheer = track1([[0, 0.12], [17, 0.15], [20, 0.75], [23.6, 0.6], [27, 0.25], [30, 0.95], [34, 0.5], [38, 0.35], [41.4, 1], [44, 0.55], [47.4, 0.9], [52, 0.75], [58, 1], [61.4, 0.9], [62.6, 0.15], [70, 0.2], [74.6, 1], [78, 0.7], [81, 0.3], [84, 0.1], [89.6, 0.06], [90.6, 0.5], [95, 0.7], [99, 0.35], [104, 0.3], [108, 0.6], [115, 0.8], [124, 0.9], [127, 0.6], [129.6, 1], [138, 1], [141, 0.5], [143.4, 0.1], [SLAM, 0.05], [SLAM + 2.6, 0.4], [150, 1], [160, 1]]);
  const LOCKP = [RX - 38, 24, RZ - 78]; // where the boot meets the street
  // The breath before the bite: everything loose leans to the open mouth.
  const inhale = T => rise(T, 143.3, 146) * (T < SLAM ? 1 : 0);
  // The wave down the avenue: the time since it passed a place (negative before it), and how high a loose thing is thrown.
  const WV = 340, since = (x, z, T, t0 = SLAM) => T - t0 - hypot(x - LOCKP[0], z - LOCKP[2]) / WV;
  const tossed = (x, z, T, h = 60, n = 0.5) => { if (T < SLAM) return 0; const t = since(x, z, T), d = 0.5 + 0.5 * n, hh = h * (0.45 + 0.75 * n), life = 0.62 + 0.5 * n; return t <= 0 || t > life * 2 ? 0 : t < life ? 4 * hh * (t / life) * (1 - t / life) : 0.16 * d * hh * 4 * ((t - life) / life) * (1 - (t - life) / life); };
  const rocked = (x, z, T, a = 0.3, w = 6.5) => { const t = since(x, z, T); return T < SLAM || t <= 0 || t > 4 ? 0 : a * Math.exp(-1.15 * t) * sin(w * t); };

  // ---- The avenue at night: road, stands full of people, house fronts, strings of lanterns, the gate with its battery. ----
  const EX = 234, HOUSE = 352, PS = 0.13, CREWPS = 0.135;
  // Light comes on from the lamp post by the key and runs down the avenue to the gate.
  const litAt = (z, T) => rise(T, 5.6 + (z + 360) / 1220 * 3.6, 6.5 + (z + 360) / 1220 * 3.6), dimU = T => 1 - 0.42 * hold(T, 62.4, 64.4, 72.6, 75) - 0.5 * hold(T, 143.2, 146, SLAM + 0.5, SLAM + 1.5), dayU = T => T >= 160 ? 1 : 0;
  function night(T, fz = 200) {
    if (dayU(T)) return lamps({ sun: { dir: [-0.75, 0.42, -0.5], col: '#ffd7a0', power: 0.95 }, sky: '#a9c4e6', ground: '#8f7664', amb: 0.5, rim: '#ffe2b8', haze: ['#e9cdb4', 500, 2300, 0.7] });
    const k = (0.25 + 0.75 * litAt(fz, T)) * dimU(T);
    return lamps({ sun: { dir: [-0.4, 0.75, -0.62], col: '#ffdcae', power: 0.62 * k }, sky: '#6a58b4', ground: '#8a4a3c', amb: 0.34 + 0.16 * k, rim: '#ffb47a', haze: ['#31204f', 700, 2700, 0.55],
      points: [{ at: [-170, 250, fz - 170], col: '#ffb45a', power: 0.62 * k, reach: 300 }, { at: [185, 230, fz + 40], col: '#ff7aa0', power: 0.42 * k, reach: 280 }] });
  }
  function quad(c, P, pts, fill, stroke, w) { let v = clipNear(pts.map(P.view), P.near + 1); if (v.length < 3) return null; const q = v.map(P.screen); c.beginPath(); trace(c, q); c.closePath(); if (fill) { c.fillStyle = typeof fill === 'function' ? fill(q) : fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = w || 1; c.stroke(); } return q; }
  const downFade = (c, q, a, b) => { let y0 = 1e9, y1 = -1e9; for (const p of q) { y0 = min(y0, p[1]); y1 = max(y1, p[1]); } const g = c.createLinearGradient(0, y0, 0, y1 + 0.01); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
  const STARS = list(70, i => [(noise(i) - 0.5) * 2.6, 0.06 + 0.9 * noise(i + 400), noise(i + 800)]);
  function sky(c, P, T, X, Y) {
    const day = dayU(T), g = c.createLinearGradient(0, -Y * 1.5, 0, clamp(P.horizon, -Y, Y * 1.4) + 20), x = X * 1.5 + 60, y = Y * 1.8 + 60;
    if (day) { g.addColorStop(0, '#7fb0de'); g.addColorStop(0.6, '#f3d9bc'); g.addColorStop(1, '#ffe9c8'); } else { g.addColorStop(0, '#0c0a26'); g.addColorStop(0.6, '#2a1a52'); g.addColorStop(1, '#6a2f60'); }
    c.fillStyle = g; c.fillRect(-x, -y, 2 * x, 2 * y); if (day) return;
    for (const [a, e, n] of STARS) { const p = farPoint(P, a, e); if (p) disc(c, p[0], p[1], 0.8 + 1.4 * n, rgba('#fff0d8', 0.25 + 0.4 * n)); }
  }
  // The road: warm stone with a wave pattern along both edges, brighter where the lamps are on.
  const WAVES = list(34, i => -560 + i * 46);
  function road(c, P, T) {
    const day = dayU(T), k = dimU(T), a = day ? '#a8937f' : tint('#15101f', '#4b2f45', 0.25 + 0.75 * litAt(200, T) * k), b = day ? '#b9a48c' : tint('#120e1c', '#6b3f48', 0.25 + 0.75 * litAt(0, T) * k);
    quad(c, P, [[-3000, 0, -1700], [-3000, 0, 4200], [3000, 0, 4200], [3000, 0, -1700]], day ? '#8f7f70' : '#1a1226');
    quad(c, P, [[-EX + 16, 0.05, -1500], [-EX + 16, 0.05, 2600], [EX - 16, 0.05, 2600], [EX - 16, 0.05, -1500]], q => downFade(c, q, a, b));
    c.beginPath(); for (const z of WAVES) for (const s of sides) { const v = [], n = LITE ? 4 : 7; for (let i = 0; i <= n; i++) { const u = i / n; v.push(P.view([s * (EX - 18 - 62 * u), 0.1, z + 13 * sin(u * PI * 2)])); } for (let i = n; i >= 0; i--) { const u = i / n; v.push(P.view([s * (EX - 18 - 62 * u), 0.1, z + 22 + 13 * sin(u * PI * 2)])); } if (v[0][2] > 1900) continue; const w = v.some(q => q[2] < P.near + 2) ? clipNear(v, P.near + 2) : v; if (w.length < 3) continue; trace(c, w.map(P.screen)); c.closePath(); }
    c.fillStyle = day ? 'rgba(90,70,60,.16)' : rgba('#ffcf9a', 0.16 * (0.3 + 0.7 * k)); c.fill();
    // painted roses down the middle
    c.beginPath(); for (let z = 690; z >= -560; z -= 180) { const m = P.view([0, 0, z]); if (m[2] < -70 || m[2] > 1700) continue; for (let i = 0; i < 8; i++) { const a = i / 8 * tau, pt = (r, da) => P.view([r * sin(a + da), 0.1, z + r * cos(a + da)]), v = clipNear([pt(16, 0), pt(40, -0.24), pt(62, 0), pt(40, 0.24)], P.near + 2); if (v.length < 3) continue; trace(c, v.map(P.screen)); c.closePath(); } }
    c.fillStyle = day ? 'rgba(120,70,60,.2)' : rgba('#ffb78a', 0.15 * (0.3 + 0.7 * k)); c.fill();
    if (!day) lay(c, () => { for (let z = 760; z >= -480; z -= 180) { const p = P.proj([0, 1, z]); if (p && p[2] > 60) { const r = 210 * P.f / p[2], h = clamp((P.pos[1] - 1) / p[2], 0.05, 0.6); c.save(); c.translate(p[0], p[1]); c.scale(1, h); glow(c, 0, 0, min(r, 1400), '#ff9a4a', 0.16 * litAt(z, T) * k * unit((p[2] - 60) / 200)); c.restore(); } } });
  }
  // ---- House fronts. ----
  const WALLS = ['#a8503c', '#3f7f80', '#c08a34', '#7a4a86', '#b8604e', '#4b6aa0', '#b0784a', '#5d8455'];
  const HOUSES = lazy(() => { const out = []; for (const s of sides) { let z = -560, i = s > 0 ? 0 : 40; while (z < 1750) { const d = 120 + 90 * noise(i + 3), h = 330 + 260 * noise(i * 3 + 1); out.push({ s, z0: z, z1: z + d - 4, x: HOUSE + 16 * noise(i + 9), h, col: WALLS[(i * 5 + (s > 0 ? 0 : 3)) % 8], n: i, fl: round(h / 58), w: max(2, round(d / 36)) }); z += d; i++; } } return out; });
  function houses(c, P, T, only) {
    const day = dayU(T), k = dimU(T), L = []; for (const b of HOUSES()) { if (only && !only(b)) continue; const zc = (b.z0 + b.z1) / 2, v = P.view([b.s * (b.x + 60), 150, zc]); if (v[2] < -260 || abs(v[0]) > max(0, v[2]) * (seen.x1 / P.f) * 1.05 + 420) continue; L.push([hypot(b.x * b.s - P.pos[0], zc - P.pos[2]), b, abs(zc - P.pos[2])]); } L.sort((a, z) => z[2] - a[2]);
    for (const [d, b] of L) {
      const lit = litAt(clamp((b.z0 + b.z1) / 2, -360, 860), T) * k, far = unit((d - 500) / 2000), hz = day ? '#ecd3bc' : '#31204f', w0 = day ? light(b.col, 0.22) : tint(deep(b.col, 0.82), deep(b.col, 0.32), lit), w1 = day ? b.col : tint(deep(b.col, 0.86), deep(b.col, 0.66), lit), hop = 0;
      const x = b.s * b.x, xo = b.s * (b.x + 150), zf = P.pos[2] < b.z0 ? b.z0 : P.pos[2] > b.z1 ? b.z1 : null;
      const wall = (A, B1, dark) => { // A, B1: [x, z] of the two lower corners
        const q = quad(c, P, [[A[0], hop, A[1]], [B1[0], hop, B1[1]], [B1[0], b.h, B1[1]], [A[0], b.h, A[1]]], v => downFade(c, v, tint(dark ? deep(w1, 0.25) : w1, hz, far * 0.7), tint(dark ? deep(w0, 0.35) : w0, hz, far * 0.7))); if (!q) return;
        const tall = P.f * 58 / max(60, d); if (tall < 7) return; const n = b.w, ew = (u, y) => P.proj([lerp(A[0], B1[0], u), y, lerp(A[1], B1[1], u)]), on = [], off = [];
        for (let i = 0; i < n; i++) for (let j = 1; j < b.fl; j++) { const u0 = (i + 0.28) / n, u1 = (i + 0.72) / n, y0 = j * 58 + 8, y1 = y0 + 34, p = [ew(u0, y0), ew(u1, y0), ew(u1, y1), ew(u0, y1)]; if (p.some(r => !r)) continue; (noise(b.n * 7 + i * 3 + j * 5 + (dark ? 50 : 0)) < 0.55 ? on : off).push(p); }
        for (const [set, col] of [[on, day ? '#5f7486' : tint('#241a34', '#ffca78', 0.9 * lit * (1 - 0.5 * far))], [off, day ? '#48586a' : '#1c1430']]) { c.beginPath(); for (const p of set) { trace(c, p); c.closePath(); } c.fillStyle = col; c.fill(); }
        c.beginPath(); for (let j = 1; j < b.fl; j++) { const a = ew(0, j * 58 + 3), e = ew(1, j * 58 + 3); if (a && e) { c.moveTo(a[0], a[1]); c.lineTo(e[0], e[1]); } } c.strokeStyle = day ? 'rgba(255,240,220,.5)' : rgba('#ffcf9a', 0.1 + 0.25 * lit); c.lineWidth = max(1, tall * 0.07); c.stroke();
      };
      if (zf !== null) wall([x, zf], [xo, zf], true); wall([x, b.z0], [x, b.z1], false);
    }
  }
  // ---- The people in the stands: modelled figures, each look and pose painted once, then drawn as small pictures. ----
  const CW = 84, CHH = 128, LOOKS = [['#e85a4a', '#2c3a5a', '#3a2216'], ['#f2b632', '#4a3a5a', '#1c1512'], ['#3aa88a', '#e8dcc8', '#4a2c1e'], ['#5a7ae0', '#2c2c38', '#2a1a14'], ['#f08ab0', '#3a5a7a', '#6a4426'], ['#f4efe2', '#7a4a3a', '#241a18']];
  const SKINS = ['#eab890', '#c98f68', '#8d5a3c', '#f2c6a2', '#a8714c', '#d9a27a'];
  const CHEERS = [{ armL: [0.15, 0, 0.1], armR: [0.15, 0, -0.1], foreL: [0.5, 0, 0], foreR: [0.5, 0, 0] }, { armL: [1.15, 0, 0.1], armR: [1.15, 0, -0.1], foreL: [0.9, 0, -0.6], foreR: [0.9, 0, 0.6], head: [0.1, 0, 0] }, { armL: [2.7, 0, 0.35], armR: [2.7, 0, -0.35], foreL: [0.4, 0, 0], foreR: [0.4, 0, 0], head: [0.18, 0, 0.06] }, { armL: [2.9, 0, 0.75], armR: [2.5, 0, -0.1], foreL: [0.1, 0, 0], foreR: [0.9, 0, 0], head: [0.2, 0, -0.1], chest: [0.1, 0, 0.1] }];
  const crowdPics = [], folk = lazy(() => LOOKS.map(([jacket, trousers, hair], i) => figure('person', { look: { jacket, trousers, hair, shirt: light(jacket, 0.4), tie: light(jacket, 0.4), skin: SKINS[i] }, drop: ['badge', 'face', 'cap'], tall: 0.9 + 0.14 * noise(i + 5), build: 0.95 })));
  const crowdJobs = LOOKS.flatMap((_, i) => CHEERS.map((p, j) => () => {
    const k = i * 4 + j; if (crowdPics[k]) return; const s = LITE ? 1 : 1.5, t = texture(CW * s, CHH * s, () => {}), g = t.getContext('2d'), P = aim([0, 110, -900], [0, 110, 0], 0, { f: 900 * 0.5 * s, near: 10 });
    g.translate(CW * s / 2, CHH * s / 2); folk()[i].draw(g, P, { x: 0, y: 0, z: 0, yaw: 0.62, scale: 1 }, p, 0, { L: lamps({ sun: { dir: [-0.5, 0.7, -0.6], col: '#ffdcae', power: 0.75 }, sky: '#7a68c4', ground: '#a85a44', amb: 0.45, rim: '#ffb47a' }), lean: { x0: -900, y0: -900, x1: 900, y1: 900, px: 1 } }); crowdPics[k] = t;
  }));
  const SEATS = lazy(() => { const out = []; let n = 0; for (const s of sides) for (let r = 0; r < 3; r++) for (let z = -520; z < 800; z += LITE ? 25 : 22) { n++; const j = noise(n * 1.7); if (noise(n + 77) < 0.05) continue; out.push({ s, x: s * (EX + 14 + r * 27), y: 14 + r * 22, z: z + 8 * j + r * 7, n, look: floor(noise(n + 5) * 6), a: noise(n + 31) }); } return out; });
  function stands(c, P, T, o = {}) {
    const day = dayU(T), k = dimU(T), E0 = cheer(T), breath = inhale(T);
    for (const s of sides) { // steps, then the fence in front
      for (let r = 2; r >= 0; r--) { const x0 = s * (EX + r * 27), x1 = s * (EX + 27 + r * 27), y = 14 + r * 22, a = day ? '#9a7f68' : tint('#1c1226', '#6a3a40', 0.3 + 0.7 * k * litAt(100, T)); quad(c, P, [[x0, y, -560], [x0, y, 815], [x1, y, 815], [x1, y, -560]], a); }
    }
    const L = []; if (!day) for (const q of SEATS()) { if (LITE && T > WIDE && T < 151.6 && q.z > 330 && q.n % 2) continue; const v = P.view([q.x, q.y + 12, q.z]); if (v[2] < 46 || abs(v[0]) > v[2] * seen.x1 / P.f + 30) continue; L.push([v[2], q]); } L.sort((a, b) => b[0] - a[0]);
    const act = E0, t0 = T * 1.0;
    for (const [d, q] of L) {
      const beat = T * (1.5 + 1.1 * q.a) + q.n * 0.37, wild = act > q.a * 0.9, p = act < 0.14 + 0.1 * q.a ? 0 : wild ? (floor(beat * 0.5 + q.a * 9) % 3 ? 2 : 3) : 1, hop = (wild ? 3.6 : 1.2) * act * abs(sin(beat * PI)) + tossed(q.x, q.z, T, 46, q.a), pic = crowdPics[q.look * 4 + p]; if (!pic) continue;
      const m = P.proj([q.x, q.y + hop, q.z]); if (!m) continue; const u = P.f / m[2] * PS * 2, w = CW * u, h = CHH * u, lean = breath * 0.34 * unit(1.3 - hypot(q.x - LOCKP[0], q.z - LOCKP[2]) / 520) * sign1(LOCKP[2] - q.z) * q.s * -1 + 0.05 * sin(beat * 2.2) * act;
      c.save(); c.translate(m[0], m[1]); if (lean) c.transform(1, 0, lean, 1, 0, 0); c.scale(-q.s, 1); c.globalAlpha *= 0.35 + 0.65 * k * litAt(q.z, T); c.drawImage(pic, -w / 2, -h * 0.93, w, h); c.restore();
    }
    for (const s of sides) { const x = s * (EX - 2); quad(c, P, [[x, 0, -560], [x, 0, 815], [x, 19, 815], [x, 19, -560]], q => downFade(c, q, day ? '#c8503e' : tint('#2a1020', '#a83a34', 0.3 + 0.7 * k * litAt(100, T)), day ? '#8f3a30' : tint('#1c0c18', '#5a1e2a', 0.3 + 0.7 * k)));
      c.beginPath(); for (let z = -560; z < 815; z += 24) { const v = [[x, 19, z], [x, 19, z + 24], [x, 6, z + 12]].map(P.view); if (v.some(a => a[2] < P.near + 2)) continue; trace(c, v.map(P.screen)); c.closePath(); } c.fillStyle = day ? '#e8b44a' : tint('#3a2430', '#f0b03c', 0.2 + 0.7 * k * litAt(100, T)); c.fill(); }
  }
  const sign1 = x => x < 0 ? -1 : 1;
  // ---- Strings of paper lanterns across the avenue, with streamers that the wave tears loose. ----
  const LCOL = ['#ffb02e', '#ff5a4a', '#ff8ac0', '#5ad0c0', '#ffd85a'], ROPES = [-360, -180, 0, 180, 360, 540, 720];
  const lantern = lazy(() => LCOL.map(col => texture(64, 64, g => { const r = g.createRadialGradient(32, 34, 2, 32, 32, 26); r.addColorStop(0, '#fff6d8'); r.addColorStop(0.45, light(col, 0.3)); r.addColorStop(1, deep(col, 0.12)); g.fillStyle = r; g.beginPath(); g.ellipse(32, 32, 24, 21, 0, 0, tau); g.fill(); g.strokeStyle = rgba(deep(col, 0.5), 0.55); g.lineWidth = 1.5; for (const k of [0.3, 0.68, 1]) { g.beginPath(); g.ellipse(32, 32, 24 * k, 21, 0, 0, tau); g.stroke(); } g.fillStyle = '#4a2a20'; g.fillRect(23, 9, 18, 5); g.fillRect(23, 50, 18, 5); })));
  const ropeY = u => 500 - 62 * (1 - (2 * u - 1) ** 2);
  function swingAt(p, T) { // where a hanging thing points (down is [0, -1, 0])
    const i = inhale(T), a = 0.06 * sin(T * 1.1 + p[0] * 0.02 + p[2]), to = sub(MOUTH, p), d = hypot(...to), k = i * unit(1.35 - d / 620) * 1.35, s = rocked(p[0], p[2], T, 1.25, 6), dir = norm([to[0], 0, to[2]]);
    return norm([a + dir[0] * (k - s), -1, 0.03 * sin(T * 0.9 + p[0]) + dir[2] * (k - s)]);
  }
  const MOUTH = [RX - 46, 60, RZ - 60];
  function rope(c, P, z, T) {
    const day = dayU(T), on = litAt(z, T) * dimU(T), n = 9, pt = u => [lerp(-HOUSE, HOUSE, u), ropeY(u) + tossed(0, z, T, 14, 0.5), z], L = list(21, i => P.proj(pt(i / 20))); if (L.every(q => !q)) return;
    c.beginPath(); let pen = false; for (const q of L) { if (!q) { pen = false; continue; } pen ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); pen = true; } c.strokeStyle = day ? '#5a4638' : '#3a2436'; const w0 = P.proj(pt(0.5)); c.lineWidth = max(0.8, w0 ? 1.4 * P.f / w0[2] : 1); c.stroke();
    for (let i = 0; i < n * 2 - 1; i++) { const u = (i + 1) / (n * 2), a = pt(u), dir = swingAt(a, T); if (i % 2 === 0) {
        const b = add(a, dir, 21), q0 = P.proj(a), q = P.proj(b); if (!q0 || !q || q[2] < 30) continue; const k = P.f / q[2], ang = atan2(q[0] - q0[0], q[1] - q0[1]), r = 17 * k, col = (i / 2 + (z + 360) / 180 * 2) % 5 | 0; c.beginPath(); c.moveTo(q0[0], q0[1]); c.lineTo(q[0], q[1]); c.stroke();
        c.save(); c.translate(q[0], q[1]); c.rotate(-ang); c.globalAlpha *= day ? 1 : 1; c.drawImage(lantern()[col], -r, -r, 2 * r, 2 * r); if (!day && on < 1) { c.globalAlpha *= 0.72 * (1 - on); disc(c, 0, 0, r * 0.74, '#1a1024'); } if (day) { c.globalAlpha *= 0.3; disc(c, 0, 0, r * 0.74, '#8a6a58'); } c.restore(); if (!day && on > 0.02) lay(c, () => glow(c, q[0], q[1], min(260, r * 3.4), LCOL[col], 0.34 * on));
      } else { // a streamer: two paper curls
        const t = T < SLAM ? -1 : since(a[0], z, T) - 0.05 - 0.25 * noise(i + z), fall = t > 0 ? t : 0, b0 = add(a, [fall * 30 * (noise(i) - 0.5), fall > 0 ? 50 * fall - 130 * fall * fall : 0, -50 * fall]); if (b0[1] < 4) continue; const ps = list(6, j => { const v = j / 5; return P.proj(add(b0, [dir[0] * 58 * v + 5 * sin(v * 7 + T * (fall ? 9 : 2) + i), dir[1] * 58 * v, dir[2] * 58 * v + 5 * cos(v * 6 + T * 2)])); }); if (ps.some(q => !q)) continue;
        c.beginPath(); trace(c, ps); c.strokeStyle = day ? light(LCOL[(i + 2) % 5], 0.1) : tint('#2a1a34', LCOL[(i + 2) % 5], 0.3 + 0.6 * on); const lw = c.lineWidth; c.lineWidth = max(1, 3.4 * P.f / ps[0][2]); c.stroke(); c.lineWidth = lw; } }
  }
  // ---- The gate. Two towers and a beam; on it lies the battery that the cheers charge. ----
  const GX = 176, GY = 322, BATW = 330, BATH = 92;
  const gateM = lazy(() => { const wood = mats.paint('#a8382e'), gold = mats.paint('#e0a030'), dk = mats.matte('#3a1c24'), teal = mats.paint('#1f6f72');
    return join(...sides.flatMap(s => [stand(56, GY, 56, wood, [s * GX, 0, 0]), stand(68, 24, 68, gold, [s * GX, 0, 0]), stand(66, 14, 66, gold, [s * GX, GY * 0.52, 0]), over(box(36, 120, 2, teal, [s * GX, 96, -28.6]), 2), over(box(36, 96, 2, teal, [s * GX, 238, -28.6]), 2)]),
      stand(430, 22, 60, gold, [0, GY, 0]), stand(400, 10, 50, dk, [0, GY + 22, 0]), ...list(11, i => over(move(ball(8, i % 2 ? gold : teal, 8, 5), { at: [-170 + 34 * i, GY - 4, -30] }), 2))); });
  const batM = lazy(() => { const shell = mats.metal('#8f8a86', { metal: 0.35 }), dk = mats.matte('#17121c'), gold = mats.metal('#e0a823', { metal: 0.4 }); return join(move(lathe([[0, 0], [BATH / 2, 0], [BATH / 2 + 4, 8], [BATH / 2 + 4, 26], [BATH / 2, 32]], 18, gold), { at: [-BATW / 2 - 14, 0, 0], turn: [0, 0, -PI / 2] }), box(BATW, BATH, 64, shell, [0, 0, 0]), over(box(BATW - 18, BATH - 20, 3, dk, [0, 0, -32.6]), 1), move(lathe([[BATH / 2, 0], [BATH / 2 + 4, 6], [BATH / 2 + 4, 24], [BATH * 0.22, 30], [BATH * 0.22, 46], [0, 46]], 18, gold), { at: [BATW / 2 - 8, 0, 0], turn: [0, 0, -PI / 2] })); });
  // The T. rex knocks its head on the beam, wags its tail against a tower, and the bite shakes it.
  const gateTilt = T => 0.075 * (T > 69.2 && T < 72 ? Math.exp(-1.9 * (T - 69.2)) * sin(8 * (T - 69.2)) : 0) + 0.02 * hold(T, 75.2, 75.6, 77.4, 78) * sin(T * 11) + rocked(0, GATE, T, 0.13, 7);
  function gate1(out, c, P, T, B, full) {
    const at = [0, 0, GATE]; if (P.view([0, 200, GATE])[2] < -40) return; const tilt = gateTilt(T), bat = [0, GY + 34 + BATH / 2 + tossed(0, GATE, T, 26, 0.4), GATE], R = turn(0, 0, tilt), day = dayU(T);
    out.push({ d: away(P, [0, P.pos[1], GATE]), draw: () => {
      const low = P.pos[1] < GY + 34, gate2 = () => paint(faces(c, P, gateM(), { at }, B)); if (!low) gate2(); paint(faces(c, P, batM(), { at: bat, R }, B)); if (P.pos[2] > GATE) { if (low) gate2(); return; }
      const on = litAt(GATE, T) * (day ? 0 : 1), w = (BATW - 40) / 6;
      for (let i = 0; i < 6; i++) { const x0 = -BATW / 2 + 16 + i * (w + 1.6), pt = (x, y) => at3(bat, R, 1, [x, y, -35]), box4 = (a, b, y0, y1) => [pt(a, y0), pt(b, y0), pt(b, y1), pt(a, y1)], h = BATH / 2 - 15, u = barAt(i, T) * on; quad(c, P, box4(x0, x0 + w - 5, -h, h), '#2e2036', rgba('#ffcf9a', 0.75 * on), 1.8);
        if (u > 0.01) { const q = quad(c, P, box4(x0 + 2, x0 + 2 + (w - 9) * u, -h + 2, h - 2), v => downFade(c, v, '#fff0a8', '#ff9a1e')); if (q) { const m = P.proj(pt(x0 + w * u / 2, 0)); if (m) lay(c, () => glow(c, m[0], m[1], min(700, 62 * P.f / m[2]), '#ffb63a', 0.4 * u)); } } }
      if (low) gate2();
      if (!day) bulbs(c, P, GBULBS, v => [v[0], v[1], GATE - 31], '#ffd890', on * dimU(T), T); } });
  }
  const GBULBS = [...list(19, i => [-198 + 22 * i, GY + 11]), ...sides.flatMap(s => list(12, i => [s * GX - 25, 34 + i * 24]).concat(list(12, i => [s * GX + 25, 34 + i * 24])))];
  // A row of small lamps, all in two paths and one halo each when they are near.
  function bulbs(c, P, L, place, col, on, T = 0, r0 = 2.6) {
    const q = []; for (const v of L) { const p = P.proj(place(v)); if (p && p[2] > 20 && abs(p[0]) < 1400 && abs(p[1]) < 2000) q.push(p); } if (!q.length) return; c.beginPath(); for (const p of q) { const r = clamp(r0 * P.f / p[2], 0.9, 11); c.moveTo(p[0] + r, p[1]); c.arc(p[0], p[1], r, 0, tau); } c.fillStyle = tint('#4a3430', light(col, 0.5), on); c.fill();
    if (on > 0.05) lay(c, () => { for (const p of q) { const r = r0 * P.f / p[2]; if (r > 1.1) glow(c, p[0], p[1], min(90, r * 4.6), col, 0.5 * on); } });
  }
  const palm = lazy(() => texture(200, 300, g => { g.lineCap = 'round'; g.strokeStyle = '#3a2430'; g.lineWidth = 9; g.beginPath(); g.moveTo(100, 300); g.quadraticCurveTo(92, 190, 104, 92); g.stroke(); for (let i = 0; i < 11; i++) { const a = PI + i / 10 * PI, x = 104 + 88 * cos(a), y = 92 + 46 * sin(a) + 44; g.strokeStyle = i % 2 ? '#1f5a4a' : '#2f7a54'; g.lineWidth = 3; g.beginPath(); g.moveTo(104, 92); g.quadraticCurveTo(104 + 52 * cos(a), 92 + 66 * sin(a) - 10, x, y); g.stroke(); g.lineWidth = 2.4; for (let j = 2; j < 13; j++) { const u = j / 12, m = 1 - u, px = m * m * 104 + 2 * m * u * (104 + 52 * cos(a)) + u * u * x, py = m * m * 92 + 2 * m * u * (82 + 66 * sin(a)) + u * u * y; g.beginPath(); g.moveTo(px, py); g.lineTo(px + 3 * cos(a), py + 20 * (1 - 0.5 * u)); g.stroke(); } } }));
  const PALMS = [[-1, 690], [1, 640], [-1, 420], [1, 330], [-1, 130], [1, 20], [-1, -170], [1, -280]];
  function palms(c, P, T) { const day = dayU(T), L = PALMS.map(([s, z]) => [s, z, P.proj([s * (EX + 98), 0, z])]).filter(q => q[2] && q[2][2] > 60).sort((a, b) => b[2][2] - a[2][2]); for (const [s, z, p] of L) { const k = P.f / p[2], h = 300 * k, w = 200 * k, sw = 0.03 * sin(T * 0.8 + z) + 0.5 * rocked(s * 300, z, T, 0.5, 5) + 0.16 * inhale(T) * -s; c.save(); c.translate(p[0], p[1]); c.transform(1, 0, sw, 1, 0, 0); c.globalAlpha *= day ? 1 : 0.4 + 0.6 * litAt(z, T) * dimU(T); c.drawImage(palm(), -w / 2, -h, w, h); c.restore(); } }
  // ---- Confetti. Everything that falls stays on the street, so the bite has something to throw. ----
  const CONF = ['#ffcf3a', '#ff5a6a', '#4ad0c8', '#ff9ad0', '#7ad05a', '#f4ecd8', '#8a7aff'], CT = track1([[0, 0], [10, 0.02], [21, 0.1], [30.4, 0.18], [36, 0.42], [52, 0.5], [62, 0.86], [80, 0.9], [130, 0.94], [136, 1]]);
  // The guns: muzzle and moment of each shot of the crest.
  const BOOMS = [30.2, 31.9, 54.2, 57.4, 60.2], shotsC = lazy(() => BOOMS.map(t => [t, muzzleAt(t)[0]]));
  const bits = lazy(() => { const n = LITE ? 760 : 1250, out = []; for (let i = 0; i < n; i++) { const a = noise(i + 1000), edge = noise(i + 2000) < 0.45, s = noise(i + 3000) < 0.5 ? -1 : 1, x = edge ? s * (150 + 64 * noise(i + 5000) ** 0.6) : (noise(i + 5000) - 0.5) * 300; let t = 0; const g = noise(i + 7000); for (let T = 0; T < 138; T += 0.5) if (CT(T) >= g) { t = T; break; } t += 2 * noise(i + 90); const shot = shotsC().find(q => t > q[0] && t < q[0] + 5 && noise(i + 44) < 0.75); out.push({ x, z: -460 + 1260 * noise(i + 6000), c: i % 7, n: a, t: shot ? shot[0] + 2.4 + 1.6 * a : t + 4, shot, s: 2.3 + 2.1 * noise(i + 8000), edge, y: edge ? 1 + 5 * noise(i + 11) : 0.6 }); } return out; });
  function bitAt(b, T, o) { // [x, y, z, spin]
    const n = b.n; if (T < b.t) { const d = b.t - T; if (b.shot) { const t = T - b.shot[0], D = b.t - b.shot[0], u = t / D; if (t < 0) return null; const m = b.shot[1], k = 1 - (1 - u) ** 2.2, top = 130 + 210 * n; return [lerp(m[0], b.x, k) + 8 * sin(t * 4 + n * 9) * u, lerp(m[1], b.y, u * u) + top * 4 * u * (1 - u) * (1 - 0.35 * u), lerp(m[2], b.z, k), t * 7 + n * 9]; }
      if (d > 7) return null; return [b.x + 16 * sin(d * 1.7 + n * 9), b.y + d * (52 + 26 * n), b.z + 13 * cos(d * 1.4 + n * 7), d * 5 + n * 9]; }
    let x = b.x, y = b.y, z = b.z, r = n * 9; const i = inhale(T); if (i > 0) { const dx = MOUTH[0] - x, dz = MOUTH[2] - z, d = hypot(dx, dz), k = i * i * unit(1 - d / 430); if (k > 0) { x += dx * k * 0.55; z += dz * k * 0.55; y += 46 * k * k * n * (0.6 + 0.4 * sin(T * 9 + n * 20)); r += T * 6 * k; } }
    if (T > SLAM) { const t = since(x, z, T), near = unit(1 - hypot(x - LOCKP[0], z - LOCKP[2]) / 360), h = tossed(x, z, T, 190 + 110 * near, n); if (h > 0) { y += h; r += t * 11; const a = atan2(z - LOCKP[2], x - LOCKP[0]), k = t * (26 + 90 * near); x += cos(a) * k; z += sin(a) * k; } else if (t > 0) { const a = atan2(z - LOCKP[2], x - LOCKP[0]), k = (26 + 90 * near) * (0.62 + 0.5 * n) * 2; x += cos(a) * k; z += sin(a) * k; } }
    return o ? o(b, x, y, z, r) : [x, y, z, r];
  }
  // In the scene's order, in slices of depth, so a float hides what lies behind it.
  const SLICE = 70;
  function confetti(out, c, P, T, o) {
    const day = dayU(T), k = dimU(T), cut = new Map(); for (const b of bits()) { const q = bitAt(b, T, o); if (!q) continue; const p = P.proj(q); if (!p || p[2] < 24 || abs(p[0]) > seen.x1 + 10 || p[1] > seen.y1 + 10 || p[1] < seen.y0 - 10) continue; const n = floor(away(P, q) / SLICE); let by = cut.get(n); if (!by) cut.set(n, by = CONF.map(() => [])); by[b.c].push(p, b, q); }
    for (const [n, by] of cut) out.push({ d: (n + 0.5) * SLICE, draw: () => by.forEach((L, i) => { if (!L.length) return; c.beginPath(); for (let j = 0; j < L.length; j += 3) { const p = L[j], s = clamp(L[j + 1].s * P.f / p[2], 0.8, 11), up = L[j + 2][1] > 8, a = L[j + 2][3], f = up ? 0.25 + 0.75 * abs(sin(a * 1.3)) : 0.5, ca = cos(a) * s, sa = sin(a) * s; c.moveTo(p[0] + ca, p[1] + sa * f); c.lineTo(p[0] - sa, p[1] + ca * f); c.lineTo(p[0] - ca, p[1] - sa * f); c.lineTo(p[0] + sa, p[1] - ca * f); c.closePath(); } c.fillStyle = day ? CONF[i] : tint('#1c1226', CONF[i], 0.3 + 0.7 * k); c.fill(); }) });
  }

  // ---- The floats. Paper over a frame: every face is a flat sheet with a tone of its own (and a moment to fly off). ----
  const hash3 = (a, b, c) => noise(round(a * 3.1) * 1.7 + round(b * 2.3) * 5.3 + round(c * 2.9) * 9.1);
  function paper(M) { const q = facet(M), V = q.V; return { V, F: q.F.map(f => { let x = 0, y = 0, z = 0; for (const i of f.v) { x += V[i][0]; y += V[i][1]; z += V[i][2]; } const k = f.v.length, h = hash3(x / k, y / k, z / k); return { ...f, m: typeof f.m === 'string' ? f.m + '|' + floor(h * 3) : f.m, h: noise(h * 77), mid: [x / k, y / k, z / k] }; }) }; }
  // The look of a float: each colour in three tones of paper.
  const paperLook = pal => { const o = {}; for (const k in pal) { const q = pal[k]; if (typeof q !== 'string') { for (let i = 0; i < 3; i++) o[k + '|' + i] = q; continue; } [light(q, 0.1), q, deep(q, 0.13)].forEach((c, i) => o[k + '|' + i] = mats.matte(c, { wrap: 0.34, rim: 0.2, spec: 0.06 })); } return o; };
  // A body along its own way: sections [forward, up, half width, half height]. m(u, v): u 0 under, 0.5 on the back.
  const along = (secs, n, rows, m, sq) => move(loft([...secs].sort((a, b) => a[0] - b[0]).map(([y, z, rx, rz, e]) => ({ y, z, rx, rz, e: e || sq || 2 }))).mesh(less(n, 7, 0.7), less(rows, 4, 0.7), m), { turn: [-PI / 2, 0, 0] });
  const post = (secs, n, m, sq) => loft([...secs].sort((a, b) => a[0] - b[0]).map(([y, z, rx, rz]) => ({ y, z: -z, rx, rz, e: sq || 2 }))).mesh(less(n, 6, 0.7), secs.length - 1, m);
  const cone = (r, h, m, n = 5) => lathe0([[r, 0], [0, h]], n, m, { hard: true });
  const two = (main, belly, w = 0.16) => u => min(u, 1 - u) < w ? belly : main;
  const ivory = '#f3e6c4';
  // A float's bones: [parent, hinge in the parent's own space, mesh round the hinge].
  const ORDER = new WeakMap(), one9 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function bonesOf(D, pl, pose = {}) { const J = {}, s0 = pl.scale || 1; for (const b in D.bones) { const [up, h] = D.bones[b], U = up ? J[up] : { at: pl.at, R: pl.R || turn(0, pl.yaw || 0, 0), scale: s0 }, r = pose[b], R = r ? mul(U.R, turn(r[0], r[1], r[2])) : U.R; J[b] = { at: at3(U.at, U.R, U.scale, h), R, scale: U.scale * (r && r[3] !== undefined ? r[3] : 1) }; } return J; }
  // off: { bone or '*': how much of its paper has flown, 0 to 1 }.
  const bared = new Map();
  function bodyFaces(out, c, P, B, D, J, o = {}) {
    for (const b in D.bones) { let M = D.bones[b][2]; if (!M || o.hide?.has(b) || J[b].scale < 0.02) continue; const u = o.off ? o.off[b] ?? o.off['*'] ?? 0 : 0; if (u >= 1) continue; if (u > 0) M = { V: M.V, F: M.F.filter(f => (f.h ?? 0.5) > u) }; out.push(...faces(c, P, M, { at: J[b].at, R: J[b].R, scale: J[b].scale }, B, { look: D.look })); }
  }
  // The sheets that have let go: thrown out, turning, falling.
  function scraps(out, c, P, D, J, t, life = 1.3, skip) { // t: seconds since the first sheet left; each leaves at h * life
    if (t <= 0 || t > life + 2.2) return; for (const b in D.bones) { const M = D.bones[b][2]; if (!M || skip?.has(b)) continue; const q = J[b]; for (let i = 0; i < M.F.length; i += LITE ? 2 : 1) { const f = M.F[i], a = t - f.h * life; if (!f.mid || a <= 0 || a > 1.9) continue; const w = at3(q.at, q.R, q.scale, f.mid), n = app(q.R, f.n), v = 120 + 130 * noise(f.h * 99), p = [w[0] + n[0] * v * a, w[1] + n[1] * v * a + 70 * a - 190 * a * a, w[2] + n[2] * v * a]; if (p[1] < 2) continue; const m = D.look[f.m], A = a * (4 + 6 * f.h), Rr = turn(A, A * 0.7, f.h * 6); const pts = f.v.map(k => P.proj(add(p, app(Rr, mul3(sub(M.V[k], f.mid), q.scale * 1.15))))); if (pts.some(z => !z)) continue; out.push({ d: away(P, p), draw: () => { c.beginPath(); trace(c, pts); c.closePath(); c.fillStyle = tint(m ? m.col : '#ffcf3a', f.h > 0.5 ? '#ffe9b0' : '#3a1a2a', 0.18 + 0.2 * abs(sin(A))); c.fill(); } }); } }
  }
  // An eye in a headlight. at, R: where the glass is and which way it faces (-z of R), r its radius. o: { open 0-1, low (the
  // lower lid, 0-1), tilt (+ sad, - cross), look [x, y] (-1 to 1), on (its light), lid (a colour), side }.
  function eye(c, P, at, R, r, o) {
    const eyeV = norm(sub(P.pos, at)), f = app(R, [0, 0, -1]); if (dot(eyeV, f) < 0.06) return; const p = (x, y, z = 0) => P.proj(at3(at, R, 1, [x, y, z])), n = LITE ? 16 : 24, on = o.on ?? 1;
    const m = p(0, 0); if (!m || m[2] < 14) return; const px = r * P.f / m[2]; if (px < 1.2) return; const arcP = (x, s) => s * sqrt(max(0, r * r - x * x)), disc3 = (x, y, q, k = n) => { const v = list(k, i => p(x + q * cos(i / k * tau), y + q * sin(i / k * tau))); if (v.some(a => !a)) return; c.beginPath(); trace(c, v); c.closePath(); };
    disc3(0, 0, r * 1.12); c.fillStyle = '#26221f'; c.fill(); disc3(0, 0, r); c.save(); c.clip();
    const g = c.createRadialGradient(m[0], m[1], 0, m[0], m[1], px * 1.1); g.addColorStop(0, tint('#4a443c', '#fffdf0', on)); g.addColorStop(0.7, tint('#3a352f', '#ffeeb4', on)); g.addColorStop(1, tint('#2a2622', '#f0b850', on)); c.fillStyle = g; c.fill();
    if (px > 5) { const [lx, ly] = o.look || [0, 0], x = -lx * r * 0.4, y = ly * r * 0.4; disc3(x, y, r * 0.56); c.fillStyle = tint('#2c2824', '#e8862a', on); c.fill(); disc3(x, y, r * 0.36); c.fillStyle = tint('#1c1917', '#2a1408', on); c.fill(); disc3(x + r * 0.2, y + r * 0.24, r * 0.15, 10); c.fillStyle = rgba(white, 0.25 + 0.7 * on); c.fill(); }
    const lid = (closed, s, tl) => { if (closed <= 0.02) return; const y0 = lerp(1.05, -1.05, closed) * r, up = [], dn = []; for (let i = 0; i <= 8; i++) { const x = lerp(-1.1, 1.1, i / 8) * r, a = 1.15 * r, y = clamp(y0 + tl * x, -a, a); up.push(p(x, s * a * 1.1, -0.4)); dn.push(p(x, s * y, -0.4)); } if ([...up, ...dn].some(q => !q)) return; c.beginPath(); trace(c, up); for (const q of dn.reverse()) c.lineTo(q[0], q[1]); c.closePath(); c.fillStyle = o.lid || '#8a5a30'; c.fill(); c.lineWidth = max(1, px * 0.1); c.strokeStyle = 'rgba(20,14,10,.6)'; c.stroke(); };
    lid(1 - (o.open ?? 1), 1, (o.tilt || 0) * (o.side || 1)); lid(o.low || 0, -1, 0); c.restore();
    if (on > 0.02 && (o.open ?? 1) > 0.02 && o.halo !== 0) lay(c, () => glow(c, m[0], m[1], px * 3.4, '#ffdc90', 0.42 * on * rise(o.open ?? 1, 0, 0.7) * (o.halo ?? 1) * unit(dot(eyeV, f) * 1.6)));
  }

  const eyesOf = (out, c, P, D, J, e = {}) => { if (e.off) return; const h = J[D.eye.on || 'head']; if (!h) return; for (const s of sides) { const p = at3(h.at, h.R, h.scale, [s * D.eye.at[0], D.eye.at[1], D.eye.at[2]]), R = mul(h.R, turn(D.eye.up || 0, -s * (D.eye.out ?? 1.0), 0)); out.push({ d: away(P, p) - 9 * h.scale, draw: () => eye(c, P, p, R, D.eye.r * h.scale, { lid: D.lid, side: s, halo: 0.55, ...e }) }); } };
  const bulbsOf = (out, c, P, D, J, on, o = {}) => { for (const b in D.bulbs || {}) { if (o.hide?.has(b)) continue; const q = J[b], L = D.bulbs[b].map(v => [at3(q.at, q.R, q.scale, v), v[3] ? app(q.R, v.slice(3)) : null]).filter(([p, n]) => !n || dot(n, sub(P.pos, p)) > 0).map(a => a[0]); if (!L.length) continue; for (const p of L) out.push({ d: away(P, p) - 7, draw: () => bulbs(c, P, [p], v => v, '#ffe0a0', on, 0, 2.3 * q.scale) }); } };
  const pairOf = (n, h, M) => ({ [n + 'L']: [null, h, M], [n + 'R']: [null, [-h[0], h[1], h[2]], M] });
  const legsOn = (up, o) => { for (const k in o) o[k][0] = up; return o; };

  // The stegosaurus. Its plates lie flat and open like a fan.
  const PLATES = [[52, 24], [34, 36], [12, 44], [-12, 44], [-36, 36], [-58, 25]];
  const stego = lazy(() => {
    const main = (u, v) => min(u, 1 - u) < 0.17 ? 'belly' : floor(v * 9) % 3 === 1 && abs(u - 0.5) < 0.2 ? 'dark' : 'main', shin = post([[-48, 3, 14, 16], [-41, 2, 14, 15], [-22, 0, 13, 14], [4, 0, 17, 20]], 9, (u, v) => v < 0.25 ? 'gold' : 'main');
    const leaf = h => paper(move(plate0([[-0.3 * h, 0], [-0.47 * h, h * 0.46], [0, h], [0.47 * h, h * 0.46], [0.3 * h, 0]], 4, 'plate', { side: 'gold', bevel: 0, fan: true }), { turn: [0, PI / 2, 0], at: [-2, 0, 0] }));
    const D = { lid: '#2459b8', eye: { at: [10.5, 6, -38], r: 6.4, out: 1.05 }, bones: { body: [null, [0, 0, 0], paper(along([[-90, -4, 10, 12], [-70, 2, 24, 26], [-35, 10, 42, 45], [5, 12, 48, 51], [40, 2, 39, 41], [66, -9, 23, 25], [80, -14, 14, 16]], 15, 9, main))] } };
    PLATES.forEach(([f, h], i) => { for (const s of sides) D.bones['p' + i + (s > 0 ? 'L' : 'R')] = ['body', [s * 7, [50, 58, 62, 61, 54, 38][i], -f], leaf(h * 1.05)]; });
    Object.assign(D.bones, legsOn('body', { ...pairOf('fore', [28, -20, -40], paper(shin)), ...pairOf('hind', [32, -20, 38], paper(shin)) }), {
      tail: ['body', [0, 0, 78], paper(join(along([[-96, 14, 2, 3], [-64, 6, 7, 8], [-28, -1, 13, 15], [6, 0, 21, 23]], 10, 5, two('main', 'belly')), ...[[78, 9], [62, 6]].flatMap(([z, y]) => sides.map(s => move(cone(3.6, 27, 'gold'), { at: [s * 4, y + 4, z], turn: [0.35, 0, -s * 0.95] })))))],
      head: ['body', [0, -12, -74], paper(join(along([[-6, 0, 14, 15], [14, 3, 16, 15], [34, 1, 16, 13], [54, -3, 11, 9], [62, -4, 6, 5]], 11, 7, two('main', 'belly', 0.2)), ...sides.map(s => move(cone(1.6, 5, 'dark'), { at: [s * 4, 2, -58], turn: [-1, 0, 0] }))))],
      jaw: ['head', [0, -7, -24], paper(along([[0, 0, 12, 4], [24, 0, 9, 4], [33, 0, 5, 3]], 9, 3, () => 'belly'))] });
    D.look = paperLook({ main: '#2f74e0', dark: '#1d4aa6', belly: '#f0dfae', plate: '#ffb52e', gold: '#f4cf5a' });
    D.bulbs = { body: list(7, i => i).flatMap(i => sides.map(s => { const f = 54 - i * 18, rx = [30, 41, 47, 48, 45, 38, 27][i]; return [s * rx, -2, -f, s, 0.2, 0]; })) }; PLATES.forEach(([, h], i) => { for (const s of sides) D.bulbs['p' + i + (s > 0 ? 'L' : 'R')] = [[0, h * 1.07, 0], [0, h * 0.5, -h * 0.5], [0, h * 0.5, h * 0.5]]; });
    return D;
  });
  // The parasaurolophus: black and gold, tall, with a brass gun for a crest.
  const para = lazy(() => {
    const m = (u, v) => min(u, 1 - u) < 0.15 ? 'belly' : floor(v * 8) % 2 && abs(u - 0.5) < 0.16 ? 'gold' : 'main';
    const crest = list(8, i => { const u = i / 7; return [0, 12 + 46 * u - 4 * u * u, -4 + 52 * u * (0.55 + 0.45 * u)]; }), end = crest[7], dirE = norm(sub(crest[7], crest[6])), brass = mats.metal('#f0b43a', { metal: 0.5 });
    const thigh = post([[-74, 9, 11, 17], [-68, 8, 10, 15], [-60, 0, 7, 8], [-34, -6, 9, 11], [-10, 2, 15, 21], [10, 0, 15, 20]], 9, (u, v) => v < 0.3 ? 'gold' : 'main');
    const D = { lid: '#3a3744', eye: { at: [10, 8, -14], r: 6.2, out: 1.1 }, muzzle: [add(end, mul3(dirE, 12)), dirE], bones: { body: [null, [0, 0, 0], paper(along([[-62, -6, 7, 8], [-42, -2, 20, 24], [-6, 2, 29, 35], [28, 4, 23, 28], [50, 10, 13, 16]], 13, 8, m))],
      ...legsOn('body', { ...pairOf('hind', [21, -4, 16], paper(thigh)), ...pairOf('fore', [17, -10, -34], paper(post([[-38, 8, 4, 5], [-20, 4, 5, 6], [4, 0, 8, 9]], 7, 'main'))) }),
      tail: ['body', [0, -4, 54], paper(along([[-104, 10, 2, 2], [-66, 2, 7, 8], [-30, -3, 12, 14], [6, 0, 17, 20]], 9, 6, m))], neck: ['body', [0, 10, -42], paper(along([[-10, -2, 15, 18], [14, 0, 12, 14], [38, 1, 9, 11], [60, 0, 9, 10]], 10, 6, m))],
      head: ['neck', [0, 2, -56], join(paper(join(along([[-12, 0, 8, 9], [6, 4, 12, 13], [24, 1, 10, 10], [42, -3, 12, 5], [52, -3, 9, 3]], 10, 6, (u, v) => v > 0.7 ? 'gold' : m(u, 0)), tube0(crest, u => 6 + 4 * u, LITE ? 7 : 10, 'gold'))), move(lathe([[8, -6], [13, -2], [14, 8], [9, 10], [7, 6]], 12, brass), { at: add(end, mul3(dirE, 2)), turn: [PI / 2 - atan2(dirE[1], dirE[2]), 0, 0] }))], jaw: ['head', [0, -7, -10], paper(along([[0, 0, 8, 4], [22, 0, 8, 3], [34, 0, 8, 2]], 8, 3, 'belly'))] } };
    D.look = paperLook({ main: '#4a4658', belly: '#d9c79a', gold: '#f2c02e' }); D.bulbs = { body: list(6, i => i).flatMap(i => sides.map(s => [s * [17, 25, 29, 28, 24, 18][i], 4, -38 + i * 15, s, 0.1, 0])), neck: list(3, i => i).flatMap(i => sides.map(s => [s * (13 - i), 2, -8 - i * 17, s, 0.1, 0])) }; return D;
  });
  // The raptor: a costume with people's legs under it, and a ribbon on its tail.
  const raptor = lazy(() => {
    const m = (u, v) => min(u, 1 - u) < 0.16 ? 'belly' : floor(v * 10) % 3 === 0 && abs(u - 0.5) < 0.24 ? 'dark' : 'main';
    const D = { lid: '#2a8a44', eye: { at: [7.4, 6, -12], r: 5.2, out: 0.95 }, bones: { body: [null, [0, 0, 0], paper(along([[-44, 2, 6, 7], [-26, 0, 14, 16], [4, 2, 18, 21], [28, 6, 12, 14], [40, 9, 8, 9]], 12, 7, m))],
      skirt: ['body', [0, -4, 0], paper(loft([{ y: -25, rx: 23, rz: 39 }, { y: -14, rx: 21, rz: 36 }, { y: 2, rx: 15, rz: 27 }]).mesh(less(16, 10), 2, (u, v) => v < 0.4 ? 'gold' : floor(u * 16) % 2 ? 'main' : 'belly', { caps: false }))],
      ...legsOn('body', { ...pairOf('hind', [12, -6, 6], paper(post([[-44, 8, 6, 12], [-39, 5, 5, 8], [-24, -4, 4, 5], [-4, 2, 10, 14], [8, 0, 8, 12]], 8, 'main'))), ...pairOf('fore', [10, -2, -26], paper(join(post([[-20, 8, 2, 3], [-8, 3, 3, 4], [3, 0, 5, 6]], 6, 'main'), ...[-2, 2].map(x => move(cone(1.3, 7, 'gold', 4), { at: [x, -20, -8], turn: [PI - 0.5, 0, 0] }))))) }),
      tail: ['body', [0, 3, 40], paper(along([[-66, 8, 1.6, 2], [-36, 3, 4, 5], [4, 0, 8, 9]], 8, 5, m))], neck: ['body', [0, 9, -34], paper(along([[-8, -2, 8, 9], [12, 0, 7, 8], [30, 0, 7, 8]], 9, 4, m))],
      head: ['neck', [0, 3, -28], paper(join(along([[-10, 0, 8, 8], [4, 3, 10, 10], [18, 1, 8, 8], [34, -2, 6, 5], [42, -2, 3, 3]], 10, 7, (u, v) => m(u, 0.15)), ...list(3, i => move(cone(3, 13, 'gold', 4), { at: [0, 9, -2 + i * 6], turn: [1 + 0.15 * i, 0, 0] }))))], jaw: ['head', [0, -5, -6], paper(along([[0, 0, 7, 3], [18, 0, 5, 3], [32, 0, 3, 2]], 8, 3, 'belly'))] } };
    D.look = paperLook({ main: '#36b455', dark: '#1d7a3c', belly: '#eee2b4', gold: '#f2c83a' }); D.bulbs = { skirt: list(12, i => { const a = i / 12 * tau; return [22.6 * sin(a), -20, -38 * cos(a), sin(a), 0, -cos(a)]; }) }; return D;
  });
  // The triceratops: its frill is a wheel.
  const trike = lazy(() => {
    const m = (u, v) => min(u, 1 - u) < 0.17 ? 'belly' : floor(v * 8) % 3 === 1 && abs(u - 0.5) < 0.22 ? 'dark' : 'main', FR = 58, N = 24, turnZ = { turn: [-PI / 2, 0, 0] };
    const wheel = move(lathe0([[0, -3], [FR * 0.9, -2], [FR, 2], [FR * 0.72, 7], [FR * 0.34, 10], [0, 12]], N, (u, v) => { const k = floor(u * N) , r = floor(v * 5); return r < 1 ? 'dark' : r === 1 ? 'gold' : r === 4 ? 'gold' : (k >> 1) % 2 === (r === 3 ? 1 : 0) ? 'main' : 'belly'; }), turnZ), teeth = list(12, i => { const a = i / 12 * tau; return move(cone(8, 15, 'gold', 4), { at: [(FR - 3) * sin(a), (FR - 3) * cos(a), 0], turn: [0, 0, -a] }); });
    const shin = post([[-40, 2, 14, 15], [-34, 2, 14, 14], [-18, 0, 13, 14], [4, 0, 16, 18]], 9, (u, v) => v < 0.25 ? 'gold' : 'main');
    const D = { lid: '#c83c80', eye: { at: [14.5, 7, -20], r: 6.6, out: 1.0 }, bones: { body: [null, [0, 0, 0], paper(along([[-66, -2, 7, 8], [-50, 2, 24, 27], [-10, 8, 36, 41], [28, 5, 34, 37], [50, 2, 24, 26]], 14, 8, m))], ...legsOn('body', { ...pairOf('fore', [24, -14, -32], paper(shin)), ...pairOf('hind', [26, -14, 30], paper(shin)) }),
      tail: ['body', [0, 0, 56], paper(along([[-56, -4, 2, 3], [-28, -2, 8, 9], [6, 0, 16, 18]], 9, 4, m))], head: ['body', [0, 6, -52], paper(join(along([[-8, 2, 20, 21], [12, 1, 21, 21], [32, -4, 14, 14], [46, -10, 7, 8], [52, -14, 3, 3]], 12, 7, (u, v) => v > 0.82 ? 'gold' : m(u, 0)), ...sides.map(s => move(cone(6, 50, 'horn', 6), { at: [s * 11, 17, -18], turn: [-1.05, 0, -s * 0.16] })), move(cone(5.5, 20, 'horn', 6), { at: [0, 9, -38], turn: [-0.7, 0, 0] })))], jaw: ['head', [0, -13, -12], paper(along([[0, 0, 13, 5], [20, 0, 8, 4], [30, 0, 3, 3]], 8, 3, 'belly'))], frill: ['head', [0, 12, 2], paper(join(wheel, ...teeth))] } };
    D.look = paperLook({ main: '#f0609f', dark: '#b8326e', belly: '#fbe6c0', gold: '#f6c83c', horn: ivory }); D.bulbs = { frill: [...list(12, i => { const a = (i + 0.5) / 12 * tau; return [FR * 0.93 * sin(a), FR * 0.93 * cos(a), -4, 0, 0, -1]; }), ...list(8, i => { const a = i / 8 * tau; return [FR * 0.55 * sin(a), FR * 0.55 * cos(a), -9, 0, 0, -1]; })] }; return D;
  });
  // ---- The last float, the T. rex. Its legs are paper over the robot's own leg bones; the rest hangs on the hips. ----
  const tooth = (x, y, z, h, up) => move(cone(3.3, h, 'tooth', 4), { at: [x, y, z], turn: up ? null : [PI, 0, 0] });
  const rex = lazy(() => {
    const m = (u, v) => min(u, 1 - u) < 0.17 ? 'belly' : floor(v * 9) % 2 && abs(u - 0.5) < 0.17 ? 'dark' : 'main', uS = [[6, 13], [18, 14.6], [31, 16.6], [45, 18], [59, 18.4], [73, 17.6], [86, 15.6], [98, 12.6]];
    const D = { lid: '#a8281f', eye: { at: [25, 27, -36], r: 9.5, out: 0.92 }, bones: { body: [null, [0, 4, -4], paper(along([[-36, 2, 24, 28], [-12, 4, 48, 48], [28, 8, 53, 55], [68, 12, 42, 45], [100, 16, 27, 31], [110, 17, 20, 23]], 16, 9, m))],
      tail: ['body', [0, 6, 30], paper(along([[-84, 8, 18, 19], [-40, 0, 30, 33], [6, 0, 42, 44]], 12, 5, m))], tip: ['tail', [0, 8, 80], paper(along([[-108, 16, 2, 3], [-60, 8, 8, 9], [-20, 1, 15, 16], [6, 0, 19, 20]], 10, 6, m))],
      ...legsOn('body', { ...pairOf('arm', [30, -14, -74], paper(join(post([[-30, 14, 4, 4], [-14, 6, 6, 7], [5, 0, 9, 10]], 7, 'main'), ...[-3, 3].map(x => move(cone(2.4, 12, 'tooth', 4), { at: [x, -29, -15], turn: [PI - 0.5, 0, 0] }))))) }),
      neck: ['body', [0, 17, -96], null],
      head: ['neck', [0, 5, -64], paper(join(along([[-24, 8, 18, 20], [-4, 15, 32, 30], [22, 17, 34, 29], [50, 12, 28, 22], [84, 8, 23, 17], [108, 5, 18, 13], [120, 3, 9, 8]], 14, 9, (u, v) => min(u, 1 - u) < 0.19 && v > 0.14 ? 'mouth' : m(u, 0)), ...sides.flatMap(s => [move(cone(9, 15, 'dark', 5), { at: [s * 20, 38, -26], turn: [0.5, 0, -s * 0.35] }), ...list(8, i => tooth(s * uS[i][1] * 0.98, -6 + (i > 5 ? 1 : 0), -18 - i * 12.4, i % 2 ? 13 : 17))]), ...[-7, 0, 7].map(x => tooth(x, -4, -114, 13)), ...sides.map(s => move(cone(3, 6, 'dark', 5), { at: [s * 7, 12, -112], turn: [-1, 0, 0] }))))],
      jaw: ['head', [0, -6, -2], paper(join(along([[-8, 0, 20, 12], [14, -6, 25, 12], [50, -7, 21, 10], [84, -5, 16, 8], [102, -3, 9, 5]], 13, 7, (u, v) => abs(u - 0.5) < 0.2 ? 'mouth' : 'belly'), ...sides.flatMap(s => list(7, i => tooth(s * (17.5 - i * 1.3), 2, -18 - i * 12, i % 2 ? 11 : 14, true))), move(ball(13, 'tongue', 8, 5), { at: [0, 2, -46], scale: [1, 0.35, 2.3] })))] } };
    D.look = paperLook({ main: '#dd3b2e', dark: '#a3231f', belly: '#f4d79a', mouth: '#5a1524', tongue: '#e8788a', tooth: '#fff6de', gold: '#f4c33a' });
    D.bulbs = { body: list(7, i => i).flatMap(i => sides.map(s => [s * [34, 46, 52, 54, 50, 43, 33][i], 6, 14 - i * 18, s, 0.1, 0])), tail: list(4, i => i).flatMap(i => sides.map(s => [s * (37 - i * 6), 4, 12 + i * 20, s, 0, 0])) };
    const leg = post([[-120, 0, 19, 21], [-96, 2, 20, 23], [-52, 4, 28, 36], [-8, 4, 33, 44], [22, 0, 24, 30]], 12, (u, v) => v > 0.35 && floor(v * 9) % 2 ? 'dark' : 'main'), shin = post([[-98, 2, 20, 22], [-70, 0, 17, 19], [-28, 0, 20, 24], [8, 2, 20, 23]], 11, 'main'), foot = join(post([[-29, 6, 40, 48], [-16, 6, 40, 48], [6, 2, 30, 36], [26, 0, 22, 24]], 12, (u, v) => v < 0.3 ? 'belly' : 'main'), ...[-26, 0, 26].map(x => move(cone(8.5, 24, 'tooth', 5), { at: [x, -21, x ? -36 : -46], turn: [-PI / 2 - 0.12, x * -0.008, 0] })));
    D.shells = { legL: paper(leg), legR: paper(leg), shinL: paper(shin), shinR: paper(shin), footL: paper(foot), footR: paper(foot) }; return D;
  });
  // ---- The decks the floats ride on: a painted skirt, a row of lamps, wheels you can just see under it. ----
  const DECKH = 42, skirtPic = lazy(() => Object.fromEntries(Object.entries({ S: ['#1c4fae', '#ffb52e'], P: ['#2c2838', '#f2c02e'], T: ['#b8326e', '#fbe6c0'], X: ['#8f1d1a', '#ffc93a'] }).map(([k, [a, b]]) => [k, texture(256, 64, g => { const q = g.createLinearGradient(0, 0, 0, 64); q.addColorStop(0, light(a, 0.18)); q.addColorStop(1, deep(a, 0.25)); g.fillStyle = q; g.fillRect(0, 0, 256, 64); g.fillStyle = b; g.fillRect(0, 0, 256, 7); for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(i * 32, 7); g.quadraticCurveTo(i * 32 + 16, 44, i * 32 + 32, 7); g.fill(); g.beginPath(); g.arc(i * 32 + 16, 54, 5, 0, tau); g.fill(); } g.fillStyle = light(a, 0.1); for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(i * 32 + 6, 7); g.quadraticCurveTo(i * 32 + 16, 28, i * 32 + 26, 7); g.fill(); } })])));
  const DECKS = { S: [124, 210], P: [104, 170], T: [122, 190], X: [150, 260] };
  const deckM = Object.fromEntries(Object.entries(DECKS).map(([k, [w, l]]) => [k, lazy(() => { const dk = mats.matte('#1c1720'), top = mats.matte({ S: '#5a82c8', P: '#6a6478', T: '#d87aa4', X: '#c0584a' }[k]), gold = mats.paint('#f0b838'), flat1 = box(w, 1, l, top, [0, DECKH + 0.4, 0]); return [box(w - 6, 28, l - 6, dk, [0, 25, 0]), box(w + 6, 5, l + 6, gold, [0, DECKH - 2.5, 0]), { V: flat1.V, F: flat1.F.filter(f => (f.n ? f.n[1] : f.N[0][1]) > 0.9) }]; })]));
  const wheelM = lazy(() => move(lathe([[0, -5], [7, -5], [7, 5], [0, 5]], 10, mats.matte('#4a3a44'), { hard: true }), { turn: [0, 0, PI / 2] }));
  function deckFaces(out, c, P, B, k, D1, on) { // D1: { at, yaw, roll, pitch }
    const [w, l] = DECKS[k], R = turn(D1.pitch || 0, D1.yaw || 0, D1.roll || 0), at = D1.at, pt = v => at3(at, R, 1, v), e = P.pos, FAR = e[1] > at[1] + DECKH ? 1e6 : -1e5; deckM[k]().forEach((M, i) => { for (const q of faces(c, P, M, { at, R }, B)) { q.d = FAR - i * 10; out.push(q); } }); if (e[1] < 90) for (const s of sides) for (const z of [-l / 2 + 30, 0, l / 2 - 30]) { const wp = pt([s * (w / 2 - 7), 7, z]), ws = faces(c, P, wheelM(), { at: wp, R: mul(R, turn(at[2] / 7, 0, 0)) }, B); if (ws.length) out.push({ d: FAR + 5, draw: () => paint(ws) }); }
    for (const [n, a, b] of [[[0, 0, -1], [-w / 2, -l / 2], [w / 2, -l / 2]], [[0, 0, 1], [w / 2, l / 2], [-w / 2, l / 2]], [[-1, 0, 0], [-w / 2, l / 2], [-w / 2, -l / 2]], [[1, 0, 0], [w / 2, -l / 2], [w / 2, l / 2]]]) { const mid1 = pt([(a[0] + b[0]) / 2, 20, (a[1] + b[1]) / 2]), nn = app(R, n); const fc = dot(nn, norm(sub(e, mid1))); if (fc <= 0) continue;
      const sh = shine(mats.matte('#ffffff'), nn, mid1, B), nu = n[0] ? 4 : 3, L = list(n[0] ? 10 : 6, i => pt([lerp(a[0], b[0], (i + 0.5) / (n[0] ? 10 : 6)) + n[0] * 3.5, DECKH - 2, lerp(a[1], b[1], (i + 0.5) / (n[0] ? 10 : 6)) + n[2] * 3.5]));
      out.push({ d: FAR - 40, draw: () => { sheet(c, P, (u, v) => pt([lerp(a[0], b[0], u) + n[0] * 1.5, lerp(DECKH - 4, 9, v), lerp(a[1], b[1], u) + n[2] * 1.5]), skirtPic()[k], { nu, nv: 1 }); const dark = 1 - unit((sh[0] + sh[1] + sh[2]) / 3 * 1.15); if (dark > 0.02) quad(c, P, [pt([a[0] + n[0] * 1.5, 5, a[1] + n[2] * 1.5]), pt([b[0] + n[0] * 1.5, 5, b[1] + n[2] * 1.5]), pt([b[0] + n[0] * 1.5, DECKH - 3, b[1] + n[2] * 1.5]), pt([a[0] + n[0] * 1.5, DECKH - 3, a[1] + n[2] * 1.5])], rgba('#1a0c24', dark * 0.8)); c.save(); c.globalAlpha *= unit(fc / 0.1); bulbs(c, P, L, v => v, '#ffe0a0', on, 0, 3); c.restore(); } }); }
  }
  // ---- The crew: two people a float, in black with a bright cap. ----
  const crew = lazy(() => [['#e88a2a', '#ffd23a', '#c98f68'], ['#2f9e58', '#8ae06a', '#eab890'], ['#3a7ad0', '#ff8ab8', '#a8714c']].map(([j, cap, skin], i) => figure('person', { look: { jacket: j, shirt: cap, tie: cap, trousers: '#3a3444', hair: '#1c1512', cap, peak: deep(cap, 0.2), skin }, drop: ['badge', 'face'], tall: 0.94 + 0.06 * i, build: 1 })));
  const handAt = (i, pl, pose, side) => { const J = crew()[i].solve(pl, pose)['hand' + side]; return J.z || J.a; };
  function worker(out, c, P, L, T, i, pl, pose) { const m = P.view([pl.x, (pl.y || 0) + 12, pl.z]); if (m[2] < 14 || abs(m[0]) > m[2] * seen.x1 / P.f + 40) return; out.push({ d: away(P, [pl.x, (pl.y || 0) + 12, pl.z]), draw: () => crew()[i].draw(c, P, { scale: CREWPS, ...pl }, pose, T, { L, lean: seen, fine: LITE ? 320 : 220 }) }); }
  const cord = (out, c, P, a, b, sag = 6, col = '#d8c090') => { const m = mid(a, b, 0.5); out.push({ d: away(P, m), draw: () => { const q = list(7, i => { const u = i / 6, p = mid(a, b, u); return P.proj([p[0], p[1] - sag * 4 * u * (1 - u), p[2]]); }); if (q.some(v => !v)) return; c.beginPath(); trace(c, q); c.strokeStyle = col; c.lineWidth = max(1, 1.3 * P.f / q[3][2]); c.stroke(); } }); };

  // ---- Who is where, and how each of them stands. ----
  const P1 = (...k) => route(k), beatOf = (T, n = 1.2) => 0.5 - 0.5 * cos(T / n * tau), snap = (T, a, d = 0.12) => unit((T - a) / d), ring1 = (T, a, k = 2.4, w = 12) => T < a ? 0 : Math.exp(-k * (T - a)) * sin(w * (T - a));
  const SP = P1([13.6, [0, 1250]], [17.4, [0, 350]], [18.8, [0, 300]], [24.8, [0, 300]], [27.6, [-118, 130]], [28.4, [-118, 130]]), PP = P1([25.4, [20, 1250]], [28.6, [44, 350]], [29.6, [44, 322]], [35, [44, 320]], [37.4, [116, 190]], [38, [116, 190]]);
  const TP = P1([44, [0, 1250]], [46.6, [0, 420]], [47.4, [0, 392]], [51.8, [0, 390]], [53.8, [-106, 345]], [54.6, [-106, 345]]), XP = P1([64, [0, 1500]], [67.4, [0, 1310]], [69.2, [0, 1214]], [69.8, [0, 1240]], [71, [0, 1224]], [74.2, [0, 606]], [75, [0, 570]]), RP = P1([35.2, [-10, 1000]], [38, [-10, 360]], [39.2, [-10, 262]], [40.9, [-10, 250]], [41.7, [-10, 96]], [42.4, [-10, 30]], [44, [-16, 20]], [50, [-12, -10]], [52, [-6, -30]], [57, [14, -40]], [62, [0, -30]], [84, [0, -30]], [86, [-20, 10]], [88.2, [-30, 60]]);
  const ROLL = { S: P1([124.4, [-118, 130]], [131, [-150, -330]]), T: P1([119.8, [-106, 345]], [128.4, [-150, -90]]), P: P1([119.4, [116, 190]], [126, [150, -210]]), X: P1([107, [0, 620]], [109, [0, 700]], [115, [0, 1400]]) };
  // The decks: where they are, and how they rock. A float shoves its neighbour while they outdo each other.
  const SHOVE = T => 0.5 * ring1(T, 55.4, 1.8, 9) + 0.7 * ring1(T, 58.6, 1.8, 9);
  function deckAt(k, T) {
    const q = k === 'S' ? T < 124.4 ? SP(T) : ROLL.S(T) : k === 'P' ? T < 119.4 ? PP(T) : ROLL.P(T) : k === 'T' ? T < 119.8 ? TP(T) : ROLL.T(T) : T < 107 ? [0, XP(T)[1] + 50 * rise(T, 106.1, 107)] : ROLL.X(T);
    const r = rocked(q[0], q[1], T, 0.2, 6.5), sh = k === 'X' ? 0 : SHOVE(T) * (k === 'P' ? 1 : -1) * 0.11, kick = k === 'P' ? BOOMS.reduce((s, t) => s + ring1(T, t, 2.6, 10), 0) : 0, hop = k === 'T' ? 0.05 * ring1(T, 47.4) : k === 'S' ? 0.05 * ring1(T, 18.8) : 0;
    return { at: [q[0], tossed(q[0], q[1], T, 58, 0.5) + 2 * abs(kick), q[1]], roll: sh + r, pitch: -0.07 * kick + hop + 0.5 * r + (k === 'X' ? 0.05 * ring1(T, 107.4) : 0) };
  }
  const onDeck = (d, v) => at3(d.at, turn(d.pitch, 0, d.roll), 1, v);
  // ---- The pile. Times of the leaps, and what the landing does to whoever is underneath. ----
  const HOP = { X: [106.1, 107.4], S: [111.4, 112.7], T: [114.6, 115.8], P: [117.6, 118.8], R: [122.2, 124.2] }, PEEL = { X: 130.5, S: 130.95, T: 130.6, P: 131.35, R: 131.8 }, LIFE = 1.1;
  const squat = T => 22 * (ringD(T, HOP.X[1], 1) + ringD(T, HOP.S[1], 1) + 0.7 * ringD(T, HOP.T[1], 1) + 0.7 * ringD(T, HOP.P[1], 1) + 0.35 * ringD(T, HOP.R[1], 1)), ringD = (T, a, k) => T < a ? 0 : k * Math.exp(-2.6 * (T - a)) * abs(sin(6.5 * (T - a)));
  const leanZ = T => 0.05 * ring1(T, HOP.T[1], 0.9, 3.4) - 0.07 * ring1(T, HOP.P[1], 0.9, 3.4) + 0.15 * hold(T, 124.2, 125.2, 128.6, 130) * sin((T - 124.2) * 2.5);
  const leanBy = (T, p) => { const a = leanZ(T); if (!a) return p; const R = turn(0, 0, a), o = [RX, 0, RZ]; return add(o, app(R, sub(p, o))); }, leanR = (T, R) => { const a = leanZ(T); return a ? mul(turn(0, 0, a), R) : R; };
  // From a to b through the air; the turn happens in the second half.
  function leap(T, [t0, t1], a, Ra, b, Rb, h) { const u = go(T, t0, t1), v = rise(u, 0.35, 1); return { at: add(mid(a, b, u * (0.85 + 0.15 * u)), [0, 4 * h * u * (1 - u), 0]), R: mixR(Ra, Rb, v) }; }
  const UPR = turn(PI / 2, 0, 0), DOWNR = mul(turn(0, PI / 2, 0), turn(-PI / 2, 0, 0)), DOWNL = mul(turn(0, -PI / 2, 0), turn(-PI / 2, 0, 0));
  const SEAT = { S: [RX, 342, RZ + 2], T: [RX - 86, 334, RZ], P: [RX + 86, 338, RZ], R: [RX, 474, RZ + 4] };
  function placed(k, T, stand, h) { // stand: the spot on its deck before the leap
    const H = HOP[k], dip = [0, -squat(T), 0], Rb = k === 'S' ? UPR : k === 'T' ? DOWNR : k === 'P' ? DOWNL : turn(0, 0, 0), s = k === 'S' ? 1.1 : 1;
    if (T < H[0]) { const c1 = 0.16 * rise(T, H[0] - 0.7, H[0] - 0.25); return { at: add(stand.at, [0, -h * c1, 0]), R: stand.R, scale: 1 }; }
    const b = leanBy(T, add(SEAT[k], dip)); if (T >= H[1]) return { at: b, R: leanR(T, Rb), scale: s }; return { ...leap(T, H, add(stand.at, [0, -h * 0.16, 0]), stand.R, b, leanR(T, Rb), k === 'R' ? 90 : 130), scale: lerp(1, s, go(T, ...H)) };
  }
  const gripU = (k, T) => rise(T, HOP[k][0] + 0.5, HOP[k][1] + 0.2), paddle = (k, T) => hold(T, HOP[k][0], HOP[k][0] + 0.1, HOP[k][1] - 0.1, HOP[k][1] + 0.3) * sin(T * 22);
  // The stegosaurus.
  const fanAt = (T, i) => { const o = go(T, 18.9 + i * 0.26, 19.7 + i * 0.26), a = o + 0.22 * ring1(T, 19.6 + i * 0.26, 4, 14), close = rise(T, 24.2, 25.4) * 0.72; let f = a - close * o; if (T > 52) f = lerp(f, beatOf(T + i * 0.1, 1.5), hold(T, 52, 52.6, 61.6, 62.4)); if (T > 76) f = lerp(f, 1.06, hold(T, 76.4, 77, 79, 81.4)); f = lerp(f, 0.05, hold(T, 81.5, 83, 111.4, 112)); return lerp(f, 1, rise(T, 112.6, 113.4)); };
  function stegoAt(T) {
    const d = deckAt('S', T), R0 = turn(d.pitch, d.yaw || 0, d.roll), J0 = { at: onDeck(d, [0, DECKH + 64 + 1.2 * sin(T * 2), 4]), R: R0 }, q = placed('S', T, J0, 64), g = gripU('S', T), pd = paddle('S', T), pose = {};
    PLATES.forEach((_, i) => { const f = fanAt(T, i); pose['p' + i + 'L'] = [0, 0, lerp(-1.8, -0.3 - 0.22 * f, f), 0.74 + 0.32 * f]; pose['p' + i + 'R'] = [0, 0, lerp(1.8, 0.3 + 0.22 * f, f), 0.74 + 0.32 * f]; });
    const shy = hold(T, 14, 14.6, 18, 18.8) * sin(T * 1.9) * 0.7, proud = hold(T, 20.6, 21.4, 23.8, 24.3), jeal = -0.75 * hold(T, 24.2, 24.8, 27, 28), sulk = hold(T, 82, 83, 88, 89), toR = T > 28 && T < 52 ? -0.5 : 0, up = hold(T, 88.8, 89.6, 96.6, 97.4), toX = hold(T, 97, 97.8, 110.6, 111.3);
    pose.head = [0.06 * sin(T * 1.7) + 0.42 * proud - 0.3 * sulk + 0.5 * up + 0.2 * toX - 1.15 * g, shy + jeal + toR * rise(T, 29, 30) * (1 - rise(T, 34, 35)) - 0.25 * hold(T, 62.6, 63.4, 75, 76) - 1.0 * toX - 0.8 * hold(T, 62.8, 63.6, 74.5, 75.5), 0]; pose.jaw = [-0.12 - 0.25 * hold(T, 52, 53, 61, 62) * beatOf(T, 0.8) - 0.3 * hold(T, 82, 83, 88, 89) * (0.5 + 0.5 * sin(T * 6)), 0, 0]; pose.tail = [-0.1 + 0.9 * g, 0.25 * sin(T * 1.6), 0];
    for (const s of ['L', 'R']) { const f = s === 'L' ? 1 : -1; pose['fore' + s] = [0.9 * pd * f + 0.5 * g, 0, f * 0.35 * g]; pose['hind' + s] = [-0.9 * pd * f - 0.6 * g, 0, f * 0.3 * g]; }
    return { pl: q, pose, eyes: { open: clamp(1 - 0.86 * proud - 0.45 * hold(T, 25.2, 26, 34, 35) - 0.4 * sulk, 0.06, 1) * blink(T, 1), tilt: 0.25 * sulk - 0.25 * hold(T, 26, 27, 34, 35), low: 0.35 * proud, look: [0, 0] } };
  }
  const blink = (T, n) => 1 - bump(frac((T + n * 1.7) / 4.3) * 4.3, 0.1, 0.34);
  // The parasaurolophus: it breathes in, bows, and the crest goes off.
  const aimU = T => BOOMS.reduce((s, t) => max(s, hold(T, t - 0.55, t - 0.12, t + 0.5, t + 1.3)), hold(T, 79, 79.5, 80.6, 81.6)), breathU = T => BOOMS.reduce((s, t) => max(s, hold(T, t - 1.35, t - 0.7, t - 0.55, t - 0.2)), hold(T, 77.6, 78.6, 79, 79.4));
  function paraAt(T) {
    const d = deckAt('P', T), J0 = { at: onDeck(d, [0, DECKH + 74 + 1.2 * sin(T * 2.2), 8]), R: turn(d.pitch, d.yaw || 0, d.roll) }, q = placed('P', T, J0, 74), g = gripU('P', T), pd = paddle('P', T), a = aimU(T), br = breathU(T), sulk = hold(T, 82, 83.4, 88, 89), toX = hold(T, 97.2, 98, 116.6, 117.4), up = hold(T, 88.9, 89.7, 96.6, 97.4), nose = hold(T, 27.6, 28.6, 29.2, 29.6), sn = hold(T, 32.8, 33.4, 35.6, 36.4);
    const pose = { body: [0.12 + 0.12 * br - 0.1 * a - 0.12 * g, 0, 0], neck: [lerp(0.82 + 0.3 * br - 0.1 * a + 0.1 * sn - 0.3 * sulk + 0.05 * sin(T * 1.8), 0.1, g), 0.35 * up - 0.5 * toX * (1 - g), 0], head: [lerp(-0.72 + 0.3 * br - 0.85 * a + 0.5 * nose + 0.45 * sn - 0.1 * sulk, 0.1, g), 0.55 * up - 0.7 * toX * (1 - g) + 0.5 * hold(T, 32.8, 33.6, 35, 36) + 0.6 * hold(T, 62.8, 63.6, 75, 76), 0], jaw: [-0.08 - 0.3 * br - 0.3 * sulk * (0.5 + 0.5 * sin(T * 6.5)), 0, 0], tail: [-0.05 - 0.9 * g, 0.3 * sin(T * 1.9) * (1 - g), 0] };
    for (const s of ['L', 'R']) { const f = s === 'L' ? 1 : -1; pose['hind' + s] = [-0.12 + 0.8 * pd * f + 0.9 * g, 0, f * 0.25 * g]; pose['fore' + s] = [0.2 * sin(T * 2 + f) + pd * f + 0.5 * g, 0, 0]; }
    return { pl: q, pose, eyes: { open: clamp(1 - 0.55 * sn - 0.45 * sulk - 0.5 * nose + 0.1 * br, 0.1, 1) * blink(T, 2), tilt: 0.2 * sulk } };
  }
  const muzzleAt = T => { const q = paraAt(T), D = para(), J = bonesOf(D, q.pl, q.pose).head; return [at3(J.at, J.R, J.scale, D.muzzle[0]), app(J.R, D.muzzle[1])]; };
  // The triceratops: the frill gathers way, throws light, and runs down.
  const SPIN = lazy(() => { const v = track1([[0, 0], [47, 0], [49, 9], [51.6, 7], [53, 5], [56, 10], [61, 11], [63, 0.6], [64.5, 0], [76.4, 0], [77.4, 9], [79, 9], [82.6, 0], [200, 0]]), A = [0]; for (let i = 1; i <= 4000; i++) A.push(A[i - 1] + v(i * 0.05) * 0.05); return { at: T => { const k = clamp(T * 20, 0, 3999), i = floor(k); return lerp(A[i], A[i + 1], k - i); }, v }; });
  function trikeAt(T) {
    const d = deckAt('T', T), J0 = { at: onDeck(d, [0, DECKH + 54 + 1.1 * sin(T * 2.1), 6]), R: turn(d.pitch, d.yaw || 0, d.roll) }, q = placed('T', T, J0, 54), g = gripU('T', T), pd = paddle('T', T), sulk = hold(T, 82, 83.2, 88, 89), toX = hold(T, 97.1, 97.9, 113.8, 114.4), up = hold(T, 88.8, 89.5, 96.6, 97.4), sp = SPIN(), dizzy = hold(T, 82.2, 83, 85.6, 87), paw = hold(T, 46.2, 46.8, 47.6, 48) * sin(T * 12);
    const pose = { head: [0.05 * sin(T * 1.9) - 0.2 * sulk + 0.3 * up + 0.15 * toX - 0.18 * hold(T, 46, 46.6, 47.8, 48.6) + 0.25 * hold(T, 48.4, 49, 51, 52), -0.5 * toX * (1 - g) - 0.5 * hold(T, 62.8, 63.4, 74.5, 75.5) + 0.3 * dizzy * sin(T * 4), 0.35 * dizzy * sin(T * 3.1)], frill: [0, 0, sp.at(T)], jaw: [-0.1 - 0.35 * sulk * (0.5 + 0.5 * sin(T * 7)), 0, 0], tail: [0, 0.4 * sin(T * 3), 0], foreL: [max(0, paw) * 0.6 + 0.9 * pd, 0, 0.5 * g], foreR: [-0.9 * pd, 0, -0.5 * g], hindL: [-0.9 * pd, 0, 0.4 * g], hindR: [0.9 * pd, 0, -0.4 * g] };
    return { pl: q, pose, eyes: { open: clamp(1 - 0.5 * sulk, 0.1, 1) * blink(T, 3), look: dizzy > 0.1 ? [0.8 * cos(T * 8) * dizzy, 0.8 * sin(T * 8) * dizzy] : [0, 0], tilt: -0.3 * hold(T, 45, 46, 52, 53) + 0.2 * sulk } };
  }
  // The raptor: on people's legs until it finds it can do without them.
  const FREE = 88.4, HOPS = [[FREE, 89.1, [-30, 38, 60], [-96, DECKH + 44, 44]], [89.5, 90.3, [-96, DECKH + 44, 44], [-118, DECKH + 190, 128]]];
  function raptorAt(T) {
    const r = RP(T), v = 1, up = hold(T, 40.9, 41.0, 41.6, 41.9), runs = T < 39.2 || T > 41.9 && T < 43 || T > 52 && T < 62, rn = max(1 - rise(T, 38.8, 39.4), hold(T, 41.9, 42.1, 42.8, 43.2), hold(T, 51.8, 52.3, 61.6, 62.2)), bounce = lerp(1.2 * abs(sin(T * 2.4)), 3.4 * abs(sin(T * 9)), rn), u = go(T, 40.95, 41.85);
    let at = [r[0], 42 + bounce + 260 * u * (1 - u), r[1]], R = turn(0.5 * up * (1 - 2 * u), 0, 0), yaw = 0.3 * sin(T * 1.3) * hold(T, 52, 53, 61, 62); if (T >= FREE) { const [a, b] = HOPS; if (T < a[1]) at = add(mid(RAP0(), a[3], go(T, a[0], a[1])), [0, 150 * bump(T, a[0], a[1]) * 0.6, 0]); else if (T < b[0]) at = a[3]; else if (T < b[1]) at = add(mid(a[3], add(stegoAt(T).pl.at, [0, 84, 6]), go(T, b[0], b[1])), [0, 60 * bump(T, b[0], b[1]), 0]); else { const s = stegoAt(T).pl.at, j = 26 * abs(sin((T - 93.6) * 3.6)) * hold(T, 93.6, 93.7, 96.4, 96.9); at = [s[0], s[1] + 84 + j, s[2] + 6]; } }
    if (T > 111) { const w = go(T, 111, 112); const d1 = deckAt('S', T).at, s0 = stegoAt(111).pl.at; at = mid([s0[0], s0[1] + 84, s0[2] + 6], [d1[0] + 22, DECKH + 44 + d1[1], d1[2]], w); if (w < 1) at = add(at, [0, 40 * bump(T, 111, 112), 0]); }
    const look = hold(T, 84.4, 85, 88, 88.4) * sin(T * 3.4) * 0.8, q = placed('R', T, { at, R: mul(turn(0, yaw, 0), R) }, 40), g = gripU('R', T), pd = T < FREE ? 0 : max(hold(T, FREE, FREE + 0.1, 89, 89.3), hold(T, 89.5, 89.6, 90.2, 90.5), hold(T, 122.2, 122.3, 124, 124.4)) * sin(T * 22), glee = hold(T, 90.6, 91, 96.6, 97.2), top = rise(T, 124.6, 125.4), toX = hold(T, 97, 97.8, 110, 111);
    const pose = { neck: [0.95 + 0.06 * sin(T * 3) + 0.2 * up, 0, 0], head: [-0.95 + 0.3 * look * 0 + 0.3 * glee * abs(sin(T * 3.6)) + 0.25 * top, look - 1.0 * toX, 0.15 * sin(T * 1.9)], jaw: [-0.1 - 0.35 * glee - 0.3 * hold(T, 41, 41.3, 43, 44) - 0.3 * top, 0, 0], tail: [-0.15, 0.3 * sin(T * 4), 0] };
    for (const s of ['L', 'R']) { const f = s === 'L' ? 1 : -1; pose['hind' + s] = [0.9 * pd * f, 0, f * 0.15 * top]; pose['fore' + s] = [0.3 + 0.5 * pd * f + 1.9 * top + 0.9 * glee * abs(sin(T * 7)), 0, f * 0.5 * top]; }
    return { pl: q, pose, eyes: { open: blink(T, 4) }, legs: T < FREE, walk: T * (runs ? 2.4 : 0.9), runs };
  }
  const RAP0 = lazy(() => { const r = RP(FREE); return [r[0], 42, r[1]]; });
  // ---- The T. rex: the robot's rig with paper legs, and a neck of bellows that can reach. ----
  const rigM = lazy(() => robotRig(list(33, i => i + 1).filter(n => n !== 23))), wingM = lazy(() => move(robot([23]), { at: [0, -252, 0] })), XS = 1.16;
  function rexPlace(T) { const H = HOP.X, d = deckAt('X', T), u = go(T, ...H); if (T < H[0]) return { x: d.at[0], y: d.at[1] + DECKH, z: d.at[2], tip: [d.pitch, d.roll] }; if (T < H[1]) return { x: RX * u, y: DECKH * (1 - u) + 200 * u * (1 - u), z: lerp(570, RZ, u) }; return { x: RX, y: 0, z: RZ }; }
  // When the stegosaurus lands behind it the T. rex rears up against the robot's front: its body is the belly armour, and its head
  // rests on the chest, looking out (Axel's fix round, 2027-01-01: from the front its neck hung between the legs).
  const mountU = T => T < 109 ? 0 : rise(T, 110.9, 112.3), TILT = 0.95;
  const mounted = (J, m) => m <= 0 ? { at: J.hips.at, R: J.hips.R, scale: XS } : { at: at3(J.hips.at, mixR(J.hips.R, J.chest.R, m), 1, [0, 4 * m, -32 * m]), R: mixR(J.hips.R, J.chest.R, m), scale: XS * (1 - 0.13 * m) };
  const KICK = 140.8, LIFT = 46; // the robot holds out its right boot
  function robotPose(T) {
    const s = squat(T) / 115 + 0.5 * hold(T, 69.9, 70.8, 73.4, 74.5) + 0.2 * hold(T, HOP.X[0] - 0.8, HOP.X[0] - 0.2, HOP.X[0], HOP.X[0] + 0.2) + 0.5 * hold(T, 101.8, 103.6, 105, 105.6), k = Math.acos(clamp(1 - s * 0.5, 0, 1)), p = { legL: [k, 0, 0], legR: [k, 0, 0], shinL: [-2 * k, 0, 0], shinR: [-2 * k, 0, 0], footL: [k, 0, 0], footR: [k, 0, 0] }, air = bump(T, ...HOP.X);
    if (air) { p.legL = [k + 0.5 * air, 0, 0.1 * air]; p.legR = [k - 0.3 * air, 0, -0.1 * air]; p.shinL = [-2 * k - 0.6 * air, 0, 0]; p.shinR = [-2 * k - 0.5 * air, 0, 0]; }
    if (T < 130) return p;
    // From here on the robot is awake, with the T. rex's jaws for a right hand: it catches them, throws them up, goes down for the
    // gold, lifts its right boot, bends over it and bites.
    const got = rise(T, 130.8, 131.5), up = hold(T, 134.2, 135.3, 137, 138.3), gd = hold(T, 137.8, 139.3, 140.2, 141.5), bd = hold(T, 140.9, 142.5, SLAM + 1.5, SLAM + 2.9), sh = ring1(T, SLAM, 2, 13), s2 = s + 0.95 * gd + 0.78 * bd + 0.16 * bump(T, SLAM - 0.3, SLAM) * 0 + 0.42 * snap(T, SLAM, 0.06) * (1 - rise(T, SLAM + 1.5, SLAM + 2.9)), q = Math.acos(clamp(1 - s2 * 0.5, 0.1, 1));
    Object.assign(p, { legL: [q, 0, 0.1 * bd], legR: [q, 0, 0], shinL: [-2 * q, 0, 0], shinR: [-2 * q, 0, 0], footL: [q, 0, 0], footR: [q, 0, 0] });
    const ft = rise(T, KICK, KICK + 1.3), down = snap(T, SLAM, 0.05), back = rise(T, SLAM + 1.5, SLAM + 2.7), la = lerp(lerp(1.62, 1.5, down), q, back), lb = lerp(lerp(-0.12, -0.5, down), -q, back); // thigh and shin of the lifted leg, from the vertical
    if (ft > 0) { const A = lerp(q, la, ft), S = lerp(-q, lb, ft); p.legR = [A, 0, -0.06 * ft * (1 - back)]; p.shinR = [S - A, 0, 0]; p.footR = [-S + 0.12 * ft * (1 - down), 0, 0]; }
    p.chest = [-0.88 * gd - (0.8 + 0.12 * down) * bd - 0.1 * sh * bd, 0.12 * bd, 0.05 * up - (0.2 + 0.12 * down) * bd]; p.head = [0.18 * up + 0.1 * gd - 0.28 * bd * (1 - rise(T, SLAM + 0.5, SLAM + 1.2)), 0.2 * gd, 0];
    p.armR = [0.55 * got + 2.05 * up + 0.25 * ring1(T, 131.9, 3, 9) + 0.2 * rise(T, SLAM + 2, SLAM + 3.2), 0, -0.55 * got + 0.25 * up]; p.foreR = [0.65 * got - 0.5 * up, 0, 0];
    p.armL = [0.9 * bd + 0.5 * gd, 0, 0.3 * up + 0.25 * got * (1 - up) + 0.35 * bd + 0.1 * sh]; p.foreL = [0.3 * up + 0.5 * bd + 0.4 * gd, 0, 0]; return p;
  }
  // ---- The T. rex's head as the robot's right hand (Axel, 2027-01-01: "make it the arm"). When the paper goes, its body, neck and legs go
  // with it; the head jumps to the right forearm and bites on. ----
  const HS = 0.95, ON = [130.95, 131.9], AL = 93.4, FL = 69;
  const frame = (y, hint) => { const Y = norm(y), X = norm(cross(Y, hint)), Z = cross(X, Y); return [X[0], Y[0], Z[0], X[1], Y[1], Z[1], X[2], Y[2], Z[2]]; }; // y and, as near as it can be, z
  const faceR = (f, up) => { const Z = mul3(norm(f), -1), X = norm(cross(up, Z)), Y = cross(Z, X); return [X[0], Y[0], Z[0], X[1], Y[1], Z[1], X[2], Y[2], Z[2]]; }; // looks along f
  const BENT = turn(0, 0, app(turn(0, 0, 0.172), [-0.171, -0.985, 0])[0] > -0.1 ? 0.172 : -0.172); // the upper arm's own slant
  // Puts the wrist at W (u: how much of the way), the elbow towards pole.
  function armTo(J, W, u, pole) {
    if (u <= 0) return; const S = J.armR.at, w0 = mid(J.handR.at, W, u), v = sub(w0, S), d = min(hypot(...v), AL + FL - 1), n = norm(v), a = (AL * AL - FL * FL + d * d) / (2 * d), h = sqrt(max(0, AL * AL - a * a)), e0 = sub(J.foreR.at, S), e = add(mul3(e0, 1 - u), mul3(pole, 90 * u)), side = norm(sub(e, mul3(n, dot(e, n)))), E = add(add(S, n, a), side, h), w = add(S, n, d), hint = app(J.chest.R, [0, 0, 1]), k = min(1, u * 3);
    const RA = mul(frame(sub(S, E), hint), BENT), RF = frame(sub(E, w), hint); J.armR = { ...J.armR, R: mixR(J.armR.R, RA, k) }; J.foreR = { ...J.foreR, at: E, R: mixR(J.foreR.R, RF, k) }; J.handR = { ...J.handR, at: w, R: J.foreR.R };
  }
  const gloveR = J => faceR(app(J.foreR.R, [0, -1, 0]), app(J.foreR.R, [0, 0, -1]));
  const jawA = track1([[131, -0.5], [131.5, -1.05], [131.82, -1.05], [131.92, -0.12], [134.6, -0.12], [135.3, -0.95], [136.1, -0.95], [136.25, -0.12], [138.4, -0.12], [139.3, -0.6], [139.75, -0.55], [139.95, -0.2], [142.6, -0.2], [143.6, -0.3], [146, -1.1], [SLAM - 0.05, -1.16], [SLAM, -0.4], [SLAM + 0.9, -0.4], [SLAM + 1.3, -0.9], [SLAM + 2, -0.5], [SLAM + 2.6, -0.14], [200, -0.14]]);
  const RGD = faceR([0.1, -0.93, -0.35], [0.05, 0.35, -0.93]), BITE = [0.84, -0.53, 0.1], BITEUP = [0.53, 0.84, -0.12];
  // Where the head has to be: { u, W, R }. The gold on the street first, then the boot.
  function armGoal(T) {
    if (T < 138.3) { const u = hold(T, 133.9, 135, 137.2, 138.3); return u <= 0 ? { u: 0 } : { u, W: add(rexBonesArm(T), mul3(norm([-0.7, 0.66, -0.28]), 158)), R: faceR([-0.66, 0.62 + 0.1 * sin(T * 5), -0.42], [0.66, 0.7, -0.3]) }; } const g = { W: sub(GOLD, app(RGD, mul3(HOLDL, HS))), R: RGD }; if (T < 140.2) return { u: rise(T, 138.3, 139.5), ...g };
    const open = rise(T, 143.6, 146), shut = snap(T, SLAM - 0.06, 0.07), f = norm(BITE), R = mul(faceR(f, BITEUP), turn(0.42 * open * (1 - shut), 0, 0)), pull = lerp(46, 0, rise(T, 142.4, 143.4)) + 14 * open * (1 - shut), W = add(sub(add(bootAt(T), [0, 0, -24]), app(R, mul3([0, -9, -74], HS))), f, -pull);
    const v = rise(T, 140.3, 142.3), off = rise(T, SLAM + 1.1, SLAM + 1.9); return { u: 1 - rise(T, SLAM + 1.5, SLAM + 3), W: add(add(mid(g.W, W, v), [-50 * bump(T, 140.3, 142.3), 40 * bump(T, 140.3, 142.3), 0]), f, -50 * off), R: mixR(g.R, R, v) };
  }
  function headOn(J, goal, jaw, pole = [-0.9, 0.35, -0.1]) { // the arm goes there, and the head sits on the wrist
    if (goal.u > 0) armTo(J, goal.W, goal.u, pole); const R = goal.u > 0 ? mixR(gloveR(J), goal.R, goal.u) : gloveR(J); return { head: { at: J.handR.at, R, scale: HS }, jaw: jawOf(J.handR.at, R, HS, jaw) };
  }
  const rexBonesArm = T => rigM().solve({ x: RX, z: RZ }, robotPose(T)).armR.at;
  const jawOf = (at, R, s, jaw) => ({ at: at3(at, R, s, rex().bones.jaw[1]), R: mul(R, turn(jaw, 0, 0)), scale: s });
  // The short collar of paper that hides the wrist.
  function collar(J, H) { const back = app(H.R, [0, 0, 1]), a = mid(J.foreR.at, J.handR.at, 0.35), b = at3(H.at, H.R, H.scale, [0, 7, 2]), n = 5, pts = list(n, i => { const u = i / (n - 1), m = add(mid(J.handR.at, H.at, 0.5), back, 12), w = 1 - u; return [0, 1, 2].map(j => w * w * a[j] + 2 * w * u * m[j] + u * u * b[j]); }), m = less(12, 8), M = tube0(pts, u => lerp(25, 23, u) + (round(u * (n - 1)) % 2 ? 2.4 : -1.6), m, 'main'); return facet({ V: M.V, F: M.F.map((q, i) => ({ ...q, m: (floor(i / m) % 2 ? 'dark|' : 'main|') + floor(noise(i) * 3) })) }); }
  let keepJ = [-1, null];
  function rexBones(T) { // { J: the rig's bones, U: the upper bones }
    if (keepJ[0] === T) return keepJ[1]; const at = rexPlace(T), D = rex(), J = rigM().solve({ x: at.x, y: at.y, z: at.z }, robotPose(T));
    if (at.tip) { const R = turn(at.tip[0], 0, at.tip[1]), o = [at.x, at.y, at.z]; for (const b in J) J[b] = { ...J[b], at: add(o, app(R, sub(J[b].at, o))), R: mul(R, J[b].R) }; }
    if (leanZ(T)) for (const b in J) J[b] = { ...J[b], at: leanBy(T, J[b].at), R: leanR(T, J[b].R) };
    const duck = hold(T, 69.9, 70.8, 73, 74.1), low2 = hold(T, 70, 70.8, 74, 74.9), pr = hold(T, 74, 74.8, 77.4, 78.4), back = hold(T, 98.2, 99, 99.5, 100.2), bow = hold(T, 101.6, 103, 105, 106), up1 = mountU(T), load = 0, low = 0, step = T < 74.8 ? 0.05 * sin(T * 3.1) : 0;
    const pose = { body: [0.02 + TILT * up1 - 0.34 * duck + 0.18 * pr - 0.15 * bow + 0.12 * load - 0.5 * low + step * 0.5 - 0.1 * ring1(T, 69.2, 3, 10), 0.1 * back, 0], neck: [0.3 - 0.5 * duck + 0.14 * pr + 0.1 * load + 0.05 * sin(T * 1.4), 0.5 * back + 0.25 * sin(T * 0.9) * hold(T, 76, 77, 81, 82), 0], head: [-0.56 + 0.62 * duck + 0.16 * pr - 0.1 * load, 1.35 * back + 0.6 * sin((T - 74) * 1.5) * hold(T, 74, 74.6, 78, 79) - 0.55 * hold(T, 104, 105, 109.6, 110.6) + 0.35 * hold(T, 127, 127.8, 129.6, 130.4) + 0.3 * hold(T, 80, 81, 97, 98) * sin(T * 1.1), 0.12 * sin(T * 1.2)], jaw: [-0.17 - 0.1 * bump(T, 69.2, 69.9), 0, 0], tail: [-0.12 - 0.85 * up1 + 0.5 * low2, 0.3 * sin(T * (pr > 0.1 ? 11 : 1.7)) * (1 + 0.4 * pr), 0], tip: [-0.1, 0.35 * sin(T * (pr > 0.1 ? 11 : 1.7) - 0.9) * (1 + 0.5 * pr), 0] };
    for (const s of ['L', 'R']) { const f = s === 'L' ? 1 : -1; pose['arm' + s] = [0.35 + 0.2 * sin(T * 2.3 + f) + 0.5 * pr * abs(sin(T * 5)), 0, f * 0.1]; }
    const U = bonesOf(D, mounted(J, up1), pose), w = reachU(T, J); if (w.u > 0) { U.head = { at: mid(U.head.at, w.at, w.u), R: mixR(U.head.R, w.R, w.u), scale: XS }; U.jaw = { at: at3(U.head.at, U.head.R, XS, D.bones.jaw[1]), R: mul(U.head.R, turn(w.jaw, 0, 0)), scale: XS }; }
    if (T > ON[0]) { // the head leaves the neck, flies an arc and closes on the forearm
      const g = headOn(J, armGoal(T), T < SLAM && T > SLAM - 0.05 ? lerp(-1.16, -0.4, snap(T, SLAM - 0.05, 0.05)) : jawA(T)), v = go(T, ...ON), o = U.head; if (v < 1) { const e = v * v * (3 - 2 * v); g.head = { at: add(mid(o.at, add(g.head.at, app(g.head.R, [0, 0, 1]), 70 * (1 - rise(v, 0.75, 1))), e), [-70 * bump(v, 0, 1), 60 * bump(v, 0, 1), -50 * bump(v, 0, 1)]), R: mixR(o.R, g.head.R, rise(v, 0.1, 0.7)), scale: lerp(XS, HS, e) }; g.jaw = jawOf(g.head.at, g.head.R, g.head.scale, jawA(T)); } U.head = g.head; U.jaw = g.jaw;
    }
    return (keepJ = [T, { J, U, at }])[1];
  }
  // Where the head goes when it has to reach something: the gold on the street.
  const GOLD = [10, 5, 292];
  const bootAt = T => { const J = rigM().solve({ x: RX, z: RZ }, robotPose(T)).footR; return at3(J.at, J.R, 1, [0, -3, -10]); };
  const headFor = (p, R, v) => sub(p, app(R, mul3(v, XS)));
  const RG = turn(-0.42, 0, 0), HOLDL = [0, -11, -92];
  const jawT = track1([[100, -0.17], [101.2, -0.17], [101.5, -0.5], [102, -0.3], [103, -0.17]]);
  const REST = [0, 74, -88]; // the head's place on the chest, in the chest's own space
  function restAt(T, J) { const nod = squat(T) * 0.012, look = 0.55 * rise(T, 130, 130.7) + 0.16 * sin(T * 1.3) * hold(T, 113, 114, 142, 143) - 0.3 * hold(T, 122.4, 122.9, 124.3, 125); return { at: at3(J.chest.at, J.chest.R, 1, [REST[0], REST[1] - 700 * nod * 0.02, REST[2]]), R: mul(J.chest.R, turn(-0.42 - nod + 0.22 * hold(T, 124.2, 124.7, 125.4, 126) + 0.12 * hold(T, 134.6, 135.4, 137.4, 138.4), look, 0)) }; }
  function reachU(T, J) {
    if (T < 100 || T > 103 && T < 110.9) return { u: 0 }; const jaw = T >= SLAM - 0.05 && T < SLAM + 0.7 ? lerp(-1.24, -0.46, snap(T, SLAM - 0.05, 0.05)) : jawT(T);
    if (T < 103) return { u: rise(T, 100.2, 101.2) * (1 - rise(T, 102, 103)), at: headFor(GOLD, RG, HOLDL), R: RG, jaw };
    return { u: mountU(T), ...restAt(T, J), jaw: -0.17 - 0.4 * hold(T, 130.2, 130.6, 140, 141) };
  }
  function bellows(U, out1 = 0) { // between the chest and the head; out1: how far it sweeps out to the robot's right
    const a = U.neck, b = U.head, s = XS, p0 = at3(a.at, a.R, s, [0, 0, 8]), p3 = at3(b.at, b.R, s, [0, 6, 6]), L = hypot(...sub(p3, p0)), f0 = app(a.R, [0, 0, -1]), f3 = app(b.R, [0, 0, -1]), k = min(150, L * 0.42), n = LITE ? 9 : 13, p1 = add(add(p0, f0, k), [-95 * out1, 0, 0]), p2 = add(add(p3, f3, -k), [-95 * out1, 30 * abs(out1), 0]);
    const pts = list(n, i => { const u = i / (n - 1), w = 1 - u; return [0, 1, 2].map(j => w * w * w * p0[j] + 3 * w * w * u * p1[j] + 3 * w * u * u * p2[j] + u * u * u * p3[j]); }), m = less(12, 8), M = tube0(pts, u => s * (lerp(27, 22, u) + (round(u * (n - 1)) % 2 ? 2.5 : -2.2) * min(1.6, L / 90)), m, 'main'); return facet({ V: M.V, F: M.F.map((q, i) => ({ ...q, m: (floor(i / m) % 2 ? 'dark|' : 'main|') + floor(noise(i) * 3) })) });
  }
  // ---- Part 34. Two straight bars of gold, until they are bitten round the boot. ----
  const BOOT = lazy(() => { const M = robot([4, 15]), slice = y0 => { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const v of M.V) if (v[0] < 0 && abs(v[1] - y0) < 15) { x0 = min(x0, v[0]); x1 = max(x1, v[0]); z0 = min(z0, v[2]); z1 = max(z1, v[2]); } return { x: (x0 + x1) / 2 + 38, hx: (x1 - x0) / 2 + 0.6, z0: z0 - 1.5, z1: z1 + 1 }; }; return [[46, 11, slice(46)], [9, 13, slice(9)]]; }), goldM = mats.metal('#f2b32c', { metal: 0.5, spec: 1.2 });
  const MARKS = [-0.37, -0.25, -0.125, 0, 0.125, 0.25, 0.37], PIT = mats.matte('#4a2608', { rim: 0 });
  function band(i, bend, n = 34) { // in the foot bone's space, for the right boot; bend 0 to 1 from the middle outwards
    const [y, h, q] = BOOT()[i], dz = q.z1 - q.z0, L = 2 * q.hx + 2 * dz * 0.86, th = 6.5, pt = (s, e) => { const a = s * L, b = unit(bend * 1.7 - abs(s) * 1.4), ax = abs(a), over1 = ax - q.hx, sg = a < 0 ? -1 : 1, st = [q.x + a, q.z0], turnD = over1 > 0 ? [q.x + sg * q.hx, q.z0 + over1] : st, dent = MARKS.reduce((d, m) => d + Math.exp(-(((s - m) * L / 2.6) ** 2)), 0) * 2.6 * bend, nx = over1 > 0 ? sg : 0, nz = over1 > 0 ? 0 : -1, x = lerp(st[0], turnD[0], b), z = lerp(st[1], turnD[1], b), ox = lerp(0, nx, b), oz = lerp(-1, nz, b), l = hypot(ox, oz) || 1; return [x + ox / l * (e - dent), z + oz / l * (e - dent)]; };
    const V = [], F = [], face1 = (v, n1) => F.push({ v, n: n1, m: goldM }); for (let k = 0; k <= n; k++) { const s = k / n - 0.5, a = pt(s, 0), b = pt(s, th); V.push([a[0], y - h / 2, a[1]], [b[0], y - h / 2, b[1]], [b[0], y + h / 2, b[1]], [a[0], y + h / 2, a[1]]); }
    for (let k = 0; k < n; k++) for (let j = 0; j < 4; j++) F.push({ v: [k * 4 + j, k * 4 + (j + 1) % 4, k * 4 + 4 + (j + 1) % 4, k * 4 + 4 + j], m: goldM }); for (const v of [[0, 3, 2, 1], [n * 4, n * 4 + 1, n * 4 + 2, n * 4 + 3]]) F.push({ v, m: goldM }, { v: [...v].reverse(), m: goldM });
    if (bend > 0.5) for (const m of MARKS) { const w = 5.2 / L, o = th + 0.7, e = i ? -1 : 1, edge = y + e * (h / 2 + 0.3), deepY = edge - e * (h * 0.74), a = pt(m - w, o), b = pt(m + w, o), q0 = pt(m, o - 0.3), k = V.length; V.push([a[0], edge, a[1]], [b[0], edge, b[1]], [q0[0], deepY, q0[1]]); F.push({ v: [k, k + 1, k + 2], m: PIT }, { v: [k + 2, k + 1, k], m: PIT }); } const q1 = facet({ V, F }); return over({ V: V.map(v => [v[0], v[1] - 29, v[2]]), F: q1.F }, 7);
  }
  const bands = {}; const bandM = (i, bend) => { const k = i + ':' + round(bend * 14); return bands[k] ||= band(i, round(bend * 14) / 14); }, straight = lazy(() => box(98, 11, 7, goldM));
  const bendU = T => snap(T, SLAM - 0.01, 0.1);

  // ---- Drawing the cast. ----
  const CAST = { S: [stego, stegoAt], P: [para, paraAt], T: [trike, trikeAt], R: [raptor, raptorAt] }, ENTER = { S: 13.6, P: 25.4, T: 43.9, X: 63.9, R: 35.2 }, GROUP = { chest: 'S', hips: 'X', legL: 'X', legR: 'X', shinL: 'X', shinR: 'X', footL: 'X', footR: 'X', armR: 'T', foreR: 'T', handR: 'T', armL: 'P', foreL: 'P', handL: 'P', head: 'R' };
  const offU = (k, T) => go(T, PEEL[k], PEEL[k] + LIFE), onU = T => litAt(200, T) * dimU(T);
  // A shadow under something, soft and cheap.
  function dark(c, P, x, z, rx, rz, a) { const p = P.proj([x, 0.3, z]); if (!p || p[2] < 40) return; const q = P.proj([x + rx, 0.3, z]), r = P.proj([x, 0.3, z - rz]); if (!q || !r) return; c.save(); c.translate(p[0], p[1]); c.scale(1, clamp(abs(r[1] - p[1]) / max(1, hypot(q[0] - p[0], q[1] - p[1])), 0.03, 1.5)); a *= unit((p[2] - 40) / 160); const R = min(1600, hypot(q[0] - p[0], q[1] - p[1]) * 1.25), g = c.createRadialGradient(0, 0, 0, 0, 0, R); g.addColorStop(0, rgba('#0c0614', a)); g.addColorStop(0.6, rgba('#0c0614', a * 0.75)); g.addColorStop(1, rgba('#0c0614', 0)); c.fillStyle = g; c.fillRect(-R, -R, 2 * R, 2 * R); c.restore(); }
  // When a climber stops being sorted by itself and counts as part of the pile. The parasaurolophus passes close to the lens, so it waits.
  const joinAt = k => k === 'P' ? HOP.P[1] - 0.1 : (HOP[k][0] + HOP[k][1]) / 2;
  // The jaws on the arm: the head's two pieces and the collar at the wrist.
  function headFaces(l, c, P, B, J, H) { const D = rex(), lk = { look: D.look }; for (const b of ['head', 'jaw']) l.push(...faces(c, P, D.bones[b][2], { at: H[b].at, R: H[b].R, scale: H[b].scale }, B, lk)); l.push(...faces(c, P, collar(J, H.head), {}, B, lk)); }
  const PAPER = ['body', 'tail', 'tip', 'armL', 'armR'], rexNeck = U => ({ at: at3(U.neck.at, U.neck.R, XS, [0, 5, -50]), R: U.neck.R, scale: XS });
  function cast(out, c, P, B, L, T) {
    const pile = T > HOP.S[0] - 0.01, one = [], on = onU(T);
    for (const k of ['S', 'P', 'T', 'R']) {
      if (T < ENTER[k] || T > PEEL[k] + LIFE + 2.4) continue; const [D0, f] = CAST[k], D = D0(), q = f(T), J = bonesOf(D, q.pl, q.pose), u = offU(k, T), mid1 = joinAt(k), up = T > mid1, l = up ? one : [];
      if (u < 1) { const hide = k === 'R' ? new Set(q.legs ? ['hindL', 'hindR'] : []) : null; bodyFaces(l, c, P, B, D, J, { off: u > 0 ? { '*': u } : null, hide }); eyesOf(l, c, P, D, J, { ...q.eyes, off: u > 0.3 }); if (u <= 0) bulbsOf(l, c, P, D, J, on * (up ? 1 : 1)); }
      if (T > PEEL[k]) scraps(out, c, P, D, J, T - PEEL[k], LIFE);
      if (k === 'R' && q.legs) people(l, c, P, B, q.pl, q.walk, q.runs);
      if (!up) { if (k !== 'R') { deckFaces(l, c, P, B, k, deckAt(k, T), on); } const at = q.pl.at; out.push({ d: away(P, at), draw: () => paint(l) }); }
    }
    for (const k of ['S', 'P', 'T', 'X']) { if (T < ENTER[k] || T <= (k === 'X' ? -1 : joinAt(k))) continue; const d = deckAt(k, T); if (d.at[2] > 1500) continue; const l = []; deckFaces(l, c, P, B, k, d, on); out.push({ d: away(P, [d.at[0], 30, d.at[2]]) + (k === 'X' ? 30 : 0), draw: () => paint(l) }); }
    if (T >= ENTER.X) {
      const { J, U, at } = rexBones(T), D = rex(), u = offU('X', T), l = one, lk = { look: D.look }, M0 = { ...D }; bodyFaces(l, c, P, B, D, U, { off: u > 0 ? Object.fromEntries(PAPER.map(b => [b, u])) : null }); if (u < 1) { const N = bellows({ neck: U.neck, head: T > ON[0] ? { ...U.head, ...rexNeck(U) } : U.head }); l.push(...faces(c, P, u > 0 ? { V: N.V, F: N.F.filter((f, i) => noise(i * 7) > u * 1.3) } : N, {}, B, lk)); } if (T > ON[1] - 0.25) l.push(...faces(c, P, collar(J, U.head), {}, B, lk)); eyesOf(l, c, P, D, U, { open: (1 - 0.75 * hold(T, 102, 103, 105, 106) - 0.3 * hold(T, 143.6, 145, SLAM + 1, SLAM + 2)) * blink(T, 5), look: [0, T < 131 ? 0 : -0.55 * hold(T, 138.4, 139, SLAM + 0.5, SLAM + 0.8)], tilt: -0.3 * hold(T, 143, 145, SLAM, SLAM + 1) + 0.2 * hold(T, 98, 99, 104, 105) }); if (u <= 0) bulbsOf(l, c, P, D, U, on);
      for (const b in D.shells) { if (u >= 1) break; let M = D.shells[b]; if (u > 0) M = { V: M.V, F: M.F.filter(f => f.h > u) }; l.push(...faces(c, P, M, { at: J[b].at, R: J[b].R, scale: J[b].scale * 1.0 }, B, lk)); }
      if (u > 0) scraps(out, c, P, { bones: Object.fromEntries(PAPER.map(b => [b, D.bones[b]])), look: D.look }, U, T - PEEL.X, LIFE);
      if (u > 0) scraps(out, c, P, { bones: Object.fromEntries(Object.entries(D.shells).map(([b, M]) => [b, [null, null, M]])), look: D.look }, J, T - PEEL.X, LIFE);
      robotOut(l, c, P, B, T, J); goldOut(l, c, P, B, T, U, J); const m = T > HOP.S[0] ? [at.x, min(P.pos[1], 500), at.z] : [at.x, 200, at.z - 60]; out.push({ d: away(P, m), draw: () => paint(l) });
    } else if (one.length) out.push({ d: away(P, [0, 200, RZ]), draw: () => paint(one) });
  }
  // The robot is under the paper: each piece opens out as its sheets let go.
  function robotOut(l, c, P, B, T, J) { if (T < PEEL.X) return; const G = rigM().bones, look = steel(); for (const b in G) { const t = T - PEEL[GROUP[b]] - 0.15; if (t < 0 || b === 'handR' && T > ON[1] - 0.1) continue; const k = b === 'hips' || b.startsWith('leg') || b.startsWith('shin') || b.startsWith('foot') ? 1 : 0.8 + 0.2 * rise(t, 0, 0.8) + 0.05 * ring1(t, 0.5, 4, 14); l.push(...faces(c, P, G[b], { at: J[b].at, R: J[b].R, scale: J[b].scale * k }, B, { look })); } const w = rise(T, PEEL.S + 0.5, PEEL.S + 1.5) + 0.12 * ring1(T, PEEL.S + 1.3, 3, 12); if (w > 0.02) l.push(...faces(c, P, wingM(), { at: J.chest.at, R: J.chest.R, scale: w }, B, { look })); }
  const steel = lazy(() => robotLook());
  // The gold: in the mouth, on the street, on the boot.
  function goldOut(l, c, P, B, T, U, J) {
    const H = U.head, pair = [-7, 7];
    if (T >= 139.9 && T < SLAM - 0.02) { const k = rise(T, 139.9, 140.1); for (const [q, v, n] of [[H, [0, -17, -100], 0], [U.jaw, [0, 9, -92], 1]]) l.push(...faces(c, P, straight(), { at: mid([GOLD[0], 5.5, GOLD[2] + pair[n]], at3(q.at, q.R, q.scale, v), k), R: mixR(one9, mul(q.R, turn(0, 1.2, 0)), k) }, B)); }
    if (T >= SLAM - 0.02) { const J1 = J.footR; for (const i of [0, 1]) l.push(...faces(c, P, bandM(i, bendU(T)), { at: J1.at, R: J1.R }, B)); }
    if (T >= 139.9) { if (T < 150.4) for (const d of pair) l.push(...faces(c, P, straight(), { at: [GOLD[0] + 8 + (T > 141.4 ? 78 : 0), 5.5, GOLD[2] - 20 + d], turn: [0, 0.3, 0] }, B)); return; }
    const w = T < 110 ? rise(T, 101.15, 101.6) : 1 - rise(T, 139.9, 140.2), w2 = T < 110 ? w : 1; for (const d of pair) { const a = at3(H.at, H.R, H.scale, [0, HOLDL[1], HOLDL[2] + d]), g = [GOLD[0], 5.5, GOLD[2] + d]; l.push(...faces(c, P, straight(), { at: mid(a, g, w), R: mixR(H.R, one9, w) }, B), ...faces(c, P, straight(), { at: mid(add(a, app(H.R, [0, 11, 0])), [GOLD[0] + 8, 5.5, GOLD[2] - 20 + d], w2), R: mixR(H.R, turn(0, 0.3, 0), w2) }, B)); }
  }
  // People's legs under the costume, and the four of them when it has gone without them.
  const shoeM = lazy(() => { const t = mats.matte('#3c3450'), s = mats.matte('#f0e6d2'); return { t: lathe([[2.5, -11], [2.4, 0], [3, 8]], 6, t), s: move(box(4.4, 3, 8, s), { at: [0, -12, -1.6] }) }; });
  function people(l, c, P, B, pl, ph, run) { [-26, -9, 9, 26].forEach((z, i) => { for (const s of sides) { const a = (run ? 0.75 : 0.3) * sin(ph * tau + i * 1.3 + (s > 0 ? PI : 0)), air = pl.at[1] > 52 ? 0.5 : 0, at = at3(pl.at, pl.R, 1, [s * 6, -29, z]); at[1] = max(at[1], 13.5); const R = mul(pl.R, turn(a + air * (i % 2 ? 1 : -1), 0, s * 0.12 * air)); for (const k in shoeM()) l.push(...faces(c, P, shoeM()[k], { at, R }, B)); } }); }
  const WALK = (T, v) => rig.cycle(v > 1.5 ? 'run' : 'walk', T * v), EMPTY = { armL: [2.5, 0, 0.3], armR: [2.5, 0, -0.3], foreL: [0.3, 0, 0], foreR: [0.3, 0, 0], head: [0.5, 0, 0] }, TALK = { armL: [0.5, 0, 0.5], foreL: [1.4, 0, 0], armR: [0.5, 0, -0.5], foreR: [1.4, 0, 0], head: [0.1, 0, 0] }, UPP = CHEERS[3], LAX = { armL: [0.1, 0, 0.1], armR: [0.1, 0, -0.1], foreL: [0.3, 0, 0], foreR: [0.3, 0, 0] };
  function crewOut(out, c, P, L, T) {
    // two beside each deck, with a rope to its front corner
    ['S', 'P', 'T', 'X'].forEach((k, j) => { if (T < ENTER[k]) return; const d = deckAt(k, T), d2 = deckAt(k, T + 0.1), v = hypot(d2.at[0] - d.at[0], d2.at[2] - d.at[2]) * 10, [w, len] = DECKS[k]; if (d.at[2] > 1250) return;
      for (const s of sides) { const i = (j + (s > 0 ? 1 : 0)) % 3, back1 = k === 'X' && T > 107 ? 1 : -1, x = clamp(d.at[0] + s * (w / 2 + 17), -208, 208), loud = cheer(T), m = unit(v / 60), z = d.at[2] + back1 * (len / 2 + 10 + 16 * m), a = rig.blend(loud > 0.6 ? { ...UPP, armR: [2.4 + 0.5 * sin(T * 7 + j + s), 0, -0.3] } : { ...LAX, head: [0.25, 0.3 * sin(T * 0.7 + j), 0] }, rig.cycle('walk', -d.at[2] / 52 + j * 0.3), m), pose = { ...a, armL: mid(a.armL || [0, 0, 0], [1.1, 0, 0.1], m), armR: mid(a.armR || [0, 0, 0], [0.8, 0, -0.2], m) }, pl = { x, y: tossed(x, z, T, 40, 0.5 + 0.2 * s), z, yaw: back1 > 0 ? PI * m - 0.9 * s * (1 - m) : -s * 0.9 * (1 - m), scale: CREWPS };
        worker(out, c, P, L, T, i, pl, pose); if (T < (k === 'X' ? 104 : HOP[k][0] - 0.3)) cord(out, c, P, handAt(i, pl, pose, 'L'), onDeck(d, [s * w / 2, DECKH - 4, -len / 2]), 1.5); } });
    if (T > FREE) for (let i = 0; i < 4; i++) { const o = RAP0(), run = go(T, 97.6 + 0.3 * i, 100.6 + 0.3 * i), x = lerp(o[0] + (i % 2 ? 7 : -7), -196 + 4 * i, rise(run, 0, 1)), z = lerp(o[2] - 30 + i * 20, 10 - i * 26, run), v = run > 0 && run < 1, p = T < 92 ? EMPTY : T < 97.6 ? i % 2 ? TALK : EMPTY : LAX, yaw = v ? yawTo(-1, -0.3) : run >= 1 ? -0.9 : T < 92 ? 1.0 : i % 2 ? 0.8 : -0.5 + 1.2; worker(out, c, P, L, T, i % 3, { x, y: tossed(x, z, T, 40, 0.3 + 0.2 * i), z, yaw, scale: CREWPS }, v ? WALK(T + i, 1.8) : run >= 1 && cheer(T) > 0.6 ? { ...UPP, armL: [2.6 + 0.4 * sin(T * 8 + i), 0, 0.4] } : p); }
  }
  // ---- The people on the road itself (fix round, 2027-01-01): the near ground of every parade shot is a crowd, seen from behind or
  // beside, with arms up, small flags, children on shoulders and paper streamers in the air. Each stretch of the film has its own rows,
  // and a row only changes on a cut. Row: [x0, x1, z, how many, which way they face, seed]. ----
  const FLOOK = [['#ff6a4d', '#33486e', '#3a2216'], ['#ffc53a', '#5a4470', '#1c1512'], ['#35c495', '#d8ccb4', '#4a2c1e'], ['#5b8dff', '#2f3346', '#2a1a14'], ['#ff92c4', '#3f6a8c', '#7a4e2a'], ['#fff3dc', '#8a5240', '#241a18'], ['#b07cf2', '#2f4a4a', '#55341e'], ['#4fc9e6', '#6a3a34', '#120e10']];
  const FLAG = ['#ffcf3a', '#ff5a6a', '#4ad0c8', '#ff9ad0', '#8a7aff'];
  const fanM = lazy(() => FLOOK.map(([jacket, trousers, hair], i) => figure('person', { look: { jacket, trousers, hair, shirt: light(jacket, 0.35), tie: light(jacket, 0.35), skin: SKINS[i % 6], ...(i % 3 === 1 ? { cap: FLAG[i % 5], peak: deep(FLAG[i % 5], 0.2) } : {}) }, drop: i % 3 === 1 ? ['badge', 'face'] : ['badge', 'face', 'cap'], tall: 0.94 + 0.16 * noise(i + 3), build: 0.9 + 0.25 * noise(i + 8) })));
  const row = (x0, x1, z, n, yaw = PI, seed = 1) => list(n, i => { const k = seed * 31 + i, a = noise(k), b = noise(k + 400), kid = b < 0.16; return { x: lerp(x0, x1, n > 1 ? i / (n - 1) : 0.5) + 7 * (noise(k + 90) - 0.5), z: z + 11 * (noise(k + 50) - 0.5), yaw: yaw + 0.5 * (noise(k + 20) - 0.5), who: (i * 3 + seed * 5) % 8, s: kid ? 0.68 : 0.9 + 0.2 * noise(k + 70), a, n: k, flag: b > 0.72, up: !kid && b > 0.5 && b < 0.62 }; });
  const SIDEL = PI / 2, SIDER = -PI / 2, FANS = [
    [5.4, 11.4, [...row(-84, 84, -326, 8, PI, 1), ...row(-120, 120, -302, 11, PI, 2), ...row(-150, 150, -276, 12, PI, 3), ...row(-170, 170, -246, 11, PI, 4)]],
    [11.4, 13.6, [...row(-22, 28, 488, 3, PI, 4), ...row(-58, 60, 500, 6, PI, 24), ...row(-84, 80, 530, 7, PI, 5), ...row(-120, 120, 566, 9, PI, 6)]],
    [13.6, 25.4, [...row(-104, -100, 290, 1, SIDER, 7), ...list(7, i => row(-106, -100, 330 + 44 * i, 1, SIDER, 8 + i)).flat(), ...list(7, i => row(100, 106, 300 + 44 * i, 1, SIDEL, 18 + i)).flat(), ...row(-150, 60, 168, 11, PI, 30), ...row(-160, 70, 146, 9, PI, 31)]],
    [25.4, 35.2, [...list(8, i => row(-106, -100, 275 + 42 * i, 1, SIDER, 8 + i)).flat(), ...row(-36, 128, 212, 9, PI, 33), ...row(-46, 140, 190, 8, PI, 34)]],
    [35.2, 39, [...list(8, i => row(-62, -56, 270 + 44 * i, 1, SIDER, 8 + i)).flat(), ...list(5, i => row(52, 58, 440 + 44 * i, 1, SIDEL, 18 + i)).flat()]],
    [39, 44, [...list(8, i => row(-62, -56, 270 + 44 * i, 1, SIDER, 8 + i)).flat(), ...list(5, i => row(52, 58, 440 + 44 * i, 1, SIDEL, 18 + i)).flat(), ...row(-108, -46, -8, 4, PI + 0.4, 35), ...row(40, 104, 6, 5, PI - 0.4, 36), ...row(-112, -44, -36, 4, PI + 0.4, 38), ...row(38, 108, -30, 5, PI - 0.4, 39)]],
    [44, 52, [...list(6, i => row(-106, -100, 300 + 44 * i, 1, SIDER, 8 + i)).flat(), ...list(6, i => row(104, 110, 380 + 44 * i, 1, SIDEL, 18 + i)).flat(), ...row(-60, 46, 262, 7, PI, 37), ...row(-70, 44, 240, 6, PI, 38)]],
    [52, 57.2, [...row(-160, 160, -106, 14, PI, 40), ...row(-150, 160, -130, 14, PI, 41), ...row(-130, 140, -156, 12, PI, 42), ...row(-90, 120, -184, 9, PI, 47), ...row(-50, 70, -212, 5, PI, 48)]],
    [57.2, 60, [...row(-164, -66, 2, 6, PI - 0.3, 56), ...row(-150, -60, -18, 5, PI - 0.5, 57)]],
    [60, 62.2, [...row(-24, 26, 494, 3, PI, 4), ...row(-60, 60, 506, 6, PI, 24), ...row(-84, 80, 534, 7, PI, 5), ...row(-120, 120, 566, 9, PI, 6)]],
    [62.2, 64.6, [...row(-150, 150, -100, 12, PI, 40), ...row(-120, 130, -124, 11, PI, 41), ...row(-90, 90, -148, 7, PI, 42)]],
    [64.6, 70.4, [...row(-130, 50, 606, 10, PI, 43), ...row(-150, 80, 632, 11, PI, 44), ...row(-150, 110, 664, 9, PI, 46)]],
    [70.4, 76.2, [...list(8, i => row(-104, -98, 480 + 40 * i, 1, SIDER, 45 + i)).flat(), ...list(8, i => row(98, 104, 470 + 40 * i, 1, SIDEL, 52 + i)).flat()]],
    [76.2, 84.4, [...row(-130, -32, -88, 5, PI - 0.2, 60), ...row(34, 130, -88, 5, PI + 0.2, 61), ...row(-110, 110, -116, 9, PI - 0.1, 62), ...row(-70, 60, -138, 5, PI, 63)]],
    [84.4, 88.2, [...row(-8, -4, -86, 1, PI, 64), ...row(41, 45, -82, 1, PI, 65), ...row(-110, -46, -40, 4, PI, 66), ...row(48, 110, -30, 4, PI + 0.3, 67)]],
    [88.2, 97.2, [...row(-172, -64, -84, 5, PI - 0.2, 60), ...row(70, 172, -84, 5, PI + 0.2, 61), ...row(-180, -60, -106, 5, PI - 0.1, 62)]],
    [130, 141.4, [...row(36, 190, 232, 9, PI + 0.3, 70), ...row(20, 190, 206, 9, PI + 0.4, 71), ...row(10, 150, 180, 7, PI + 0.4, 73), ...row(-190, -150, 300, 3, SIDER - 0.6, 72)]],
    [141.4, 143.5, [...row(120, 200, 250, 5, SIDEL + 0.7, 73), ...row(110, 190, 220, 5, SIDEL + 0.9, 74)]],
    [143.5, 145, [...row(-70, 100, 38, 9, PI, 75), ...row(-100, 130, 62, 11, PI, 76), ...row(-150, 160, 90, 12, PI, 77)]],
    [145, WIDE, [...row(120, 200, 250, 5, SIDEL + 0.7, 73), ...row(110, 190, 220, 5, SIDEL + 0.9, 74)]],
    [WIDE, 151.6, [...row(-150, 160, 196, 11, PI, 78), ...row(-130, 150, 150, 11, PI, 79), ...row(-120, 130, 104, 10, PI, 80), ...row(-80, 90, 58, 8, PI, 81), ...row(-64, 80, 14, 7, PI, 82), ...row(-52, 66, -26, 6, PI, 83)]]
  ].map(([a, b, L]) => [a, b, LITE ? L.filter((q, i) => L.length < 24 || i % 5 !== 3) : L]);
  // The few who come closest in a shot are modelled, and each stays what it is for the whole shot; everyone behind them is a picture of
  // the same people, painted once (FPICS: arms down, half way, and three moments of waving).
  const NEARBY = LITE ? 4 : 12, FS = LITE ? 1.5 : 2.2, fanPics = [], FMOVES = [[0, 0], [0.5, 0], [1, 0], [1, 2.1], [1, 4.2]];
  const fanJobs = FLOOK.flatMap((_, i) => FMOVES.map(([up, w], j) => () => { const k = i * 5 + j; if (fanPics[k]) return; const t = texture(CW * FS, CHH * FS, () => {}), g = t.getContext('2d'), P = aim([0, 300, -880], [0, 110, 0], 0, { f: 450 * FS, near: 10 }); g.translate(CW * FS / 2, CHH * FS / 2);
    fanM()[i].draw(g, P, { x: 0, y: 0, z: 0, yaw: PI + 0.3, scale: 1 }, armsOf(up, w, i % 3 ? 1 : 0, i), 0, { L: lamps({ sun: { dir: [-0.4, 0.75, -0.62], col: '#ffdcae', power: 0.62 }, sky: '#6a58b4', ground: '#8a4a3c', amb: 0.52, rim: '#ffb47a' }), lean: { x0: -900, y0: -900, x1: 900, y1: 900, px: 1 } }); fanPics[k] = t; }));
  const picOf = k => { if (!fanPics[k]) fanJobs[k](); return fanPics[k]; };
  for (const F of FANS) F[2].forEach(q => { q.side = abs(abs(q.yaw) - PI / 2) < 0.9; });
  const pickNear = F => { if (F.done) return; F.done = true; for (const q of F[2]) { q.big = 0; if (!q.side) for (let i = 0; i <= 6; i++) { const P = shotAt(lerp(F[0] + 0.01, F[1] - 0.01, i / 6), 500, 900), m = P.view([q.x, 20, q.z]); if (m[2] < 20 || abs(m[0]) > m[2] * 500 / P.f + 8 || -m[1] * P.f / m[2] + P.sy > 900) continue; q.big = max(q.big, 1 / m[2]); } } [...F[2]].sort((a, b) => b.big - a.big).slice(0, NEARBY).forEach(q => { q.near = q.big > 0; }); };
  const fansAt = T => { if (T >= 160) return null; for (const q of FANS) if (T >= q[0] && T < q[1]) { pickNear(q); return q[2]; } return null; };
  const armsOf = (up, w, A, n) => ({ armL: [lerp(0.12, 2.55 + 0.32 * sin(w), up), 0, lerp(0.08, 0.35 + 0.3 * sin(w * 0.5), up)], armR: [lerp(0.12, A ? 2.6 + 0.3 * sin(w + 1.4) : 1.1, up), 0, lerp(-0.08, -0.35 - 0.3 * sin(w * 0.5 + 1), up)], foreL: [lerp(0.35, 0.3 + 0.3 * sin(w + 0.8), up), 0, 0], foreR: [lerp(0.35, A ? 0.35 + 0.3 * sin(w + 2) : 1.9, up), 0, 0], head: [0.28 * up + 0.12, 0.2 * sin(n * 3), 0], chest: [0.06 * up, 0, 0] });
  const pennant = (c, P, T, a, q) => { const w = 0.35 * sin(T * 5 + q.n), b = add(a, [7 * w, 13, 0]), A = P.proj(a), B1 = P.proj(b); if (!A || !B1 || A[2] < 16) return; c.strokeStyle = '#e8d8b8'; c.lineWidth = max(1, 0.55 * P.f / A[2]); c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(B1[0], B1[1]); c.stroke(); const wv = 2 * sin(T * 9 + q.n); quad(c, P, [b, add(b, [-9, -3 + 0.3 * wv, wv]), add(b, [-1.6 * w, -6.5, 0])], FLAG[q.n % 5]); };
  const upOf = (q, T) => { const t = since(q.x, q.z, T), air = T > SLAM && t > 0 && t < 0.9 ? sin(PI * t / 0.9) : 0; return [max(unit((cheer(T) - 0.1 - 0.45 * q.a) / 0.22), air), T * (4.6 + 2.6 * q.a) + q.n * 1.9]; };
  function fanPic(c, P, T, q, y, s, k, up, w) { // one painted person; s: its size in the world
    const m = P.proj([q.x, y, q.z]); if (!m) return; const pic = q.side ? crowdPics[(q.who % 6) * 4 + (up < 0.3 ? 0 : up < 0.7 ? 1 : 2 + floor(w / 2.1) % 2)] : picOf(q.who * 5 + (up < 0.3 ? 0 : up < 0.7 ? 1 : 2 + floor(w / 1.4) % 3)); if (!pic) return;
    const u = P.f / m[2] * s * 2, W = CW * u, H = CHH * u; c.save(); c.translate(m[0], m[1]); c.transform(1, 0, 0.07 * sin(w * 0.5) * up + 0.2 * inhale(T) * (q.x > LOCKP[0] ? 1 : -1), 1, 0, 0); if (q.side ? q.x < 0 : q.n % 2) c.scale(-1, 1); c.globalAlpha *= (0.55 + 0.45 * k) * unit((m[2] - 20) / 30); c.drawImage(pic, -W / 2, -H * 0.93, W, H); c.restore();
  }
  function fanPose(q, T) { // arms go up with the cheer, each at its own moment
    const E = cheer(T), on = unit((E - 0.1 - 0.45 * q.a) / 0.22), w = T * (4.6 + 2.6 * q.a) + q.n * 1.9, br = inhale(T), t = since(q.x, q.z, T), air = T > SLAM && t > 0 && t < 0.9 ? sin(PI * t / 0.9) : 0, up = max(on, air), still = 1 - up;
    const A = q.a < 0.35 ? 0 : 1; return { armL: [lerp(0.12 + 0.05 * sin(T * 1.3 + q.n), 2.55 + 0.32 * sin(w), up) + 0.5 * br * still, 0, lerp(0.08, 0.35 + 0.3 * sin(w * 0.5), up)], armR: [lerp(0.12, A ? 2.6 + 0.3 * sin(w + 1.4) : 1.1, up) + 0.5 * br * still, 0, lerp(-0.08, -0.35 - 0.3 * sin(w * 0.5 + 1), up)], foreL: [lerp(0.35, 0.3 + 0.3 * sin(w + 0.8), up), 0, 0], foreR: [lerp(0.35, A ? 0.35 + 0.3 * sin(w + 2) : 1.9, up), 0, 0], head: [0.28 * up + 0.12 + 0.1 * br, 0.25 * sin(T * 0.7 + q.n) * still, 0], chest: [0.06 * up - 0.16 * br, 0, 0.06 * sin(w * 0.5) * up], legL: [0.25 * air, 0, 0], shinL: [-0.5 * air, 0, 0], legR: [-0.2 * air, 0, 0], shinR: [-0.35 * air, 0, 0] };
  }
  const SIT = { legL: [1.35, 0, 0.25], legR: [1.35, 0, -0.25], shinL: [-1.3, 0, 0], shinR: [-1.3, 0, 0] };
  function fansOut(out, c, P, L, T) {
    const F = fansAt(T); if (!F) return; const E = cheer(T), fine = LITE ? 320 : 220;
    const k = dimU(T) * litAt(0, T); for (const q of F) {
      const m = P.view([q.x, 14, q.z]); if (m[2] < 12 || abs(m[0]) > m[2] * seen.x1 / P.f + 22 || P.f * (m[1] + 30) / m[2] < -seen.y1 - 300) continue; const s = CREWPS * q.s, [up, w] = upOf(q, T), hop = 3.4 * unit((E - 0.3 - 0.4 * q.a) / 0.3) * abs(sin(T * (3.4 + 1.4 * q.a) + q.n)), y = hop + tossed(q.x, q.z, T, 46, q.a);
      out.push({ d: away(P, [q.x, y + 12, q.z]), draw: () => { if (m[2] < 330) { const g = P.proj([q.x, 0.3, q.z]); if (g && g[2] > 20) { const r = 7.5 * q.s * P.f / g[2]; c.fillStyle = 'rgba(12,6,20,.38)'; c.beginPath(); c.ellipse(g[0], g[1], r, r * clamp(P.pos[1] / g[2], 0.05, 0.9), 0, 0, tau); c.fill(); } }
        if (!q.near) { fanPic(c, P, T, q, y, s, k, up, w); if (q.up) fanPic(c, P, T, { ...q, who: (q.who + 3) % 8 }, y + 17 * q.s, s * 0.6, k, max(up, 0.5), w + 2); if (q.flag && !q.side) pennant(c, P, T, [q.x - 5 * q.s * (q.n % 2 ? -1 : 1), y + q.s * lerp(11, 27, up), q.z], q); return; }
        const pose = fanPose(q, T), pl = { x: q.x, y, z: q.z, yaw: q.yaw, scale: s }, D = fanM()[q.who]; D.draw(c, P, pl, pose, T, { L, lean: seen, fine });
        if (q.up) fanM()[(q.who + 3) % 8].draw(c, P, { ...pl, y: y + 15.5 * q.s, scale: s * 0.6 }, { ...fanPose({ ...q, a: 0.4, n: q.n + 3 }, T), ...SIT }, T, { L, lean: seen, fine });
        if (q.flag) { const J = D.solve(pl, pose).handL; pennant(c, P, T, add(J.z || J.a || J.at, [0, -1.5, 0]), q); }
      } });
    }
    // Paper streamers: a coil flies ahead, its tail runs after it into the same place.
    for (const q of F) { if (q.a > (LITE ? 0.34 : 0.5)) continue; const per = 2.6 + 1.6 * q.a, u = frac(T / per + noise(q.n + 7)) * per - 0.2, born = T - u; if (u < 0 || u > 2.3 || cheer(born) < 0.45 || !(fansAt(born) === F)) continue;
      const dx = -sin(q.yaw), dz = -cos(q.yaw), far = 62 + 70 * noise(q.n + floor(T / per)), sd = 26 * (noise(q.n + 31 + floor(T / per)) - 0.5), o = [q.x, 27 * q.s, q.z], n = 9, pt = t => { const v = clamp(t / 1.5, 0, 1); return [o[0] + dx * far * v + (abs(dx) > 0.5 ? 0 : sd * v) + 3 * sin(t * 17) * v, max(0.6, o[1] * (1 - v) + 4 * (34 + 24 * q.a) * v * (1 - v)), o[2] + dz * far * v + 3 * cos(t * 17) * v]; }, head1 = min(u, 1.5), tail = max(0, min(1.5, u - 0.75)); if (head1 - tail < 0.02) continue;
      const pts = list(n, i => pt(lerp(tail, head1, i / (n - 1)))), M = mid(pts[0], pts[n - 1], 0.5); out.push({ d: away(P, M) - 4, draw: () => { const v = pts.map(P.proj); if (v.some(p => !p || p[2] < 20)) return; c.beginPath(); trace(c, v); c.strokeStyle = FLAG[q.n % 5]; c.lineWidth = clamp(1.5 * P.f / v[4][2], 1, 9); c.lineJoin = 'round'; c.stroke(); } }); }
  }
  // ---- The ribbon: a corkscrew behind the tail, then a ring to jump through. ----
  const RING = [-10, 74, 178, 50];
  function ribbon(out, c, P, B, T) {
    const wild = max(hold(T, 37.4, 38.2, 39.4, 39.7), hold(T, 41.9, 42.6, 44, 46), hold(T, 52, 52.8, 61.4, 62.4), 0.35 * hold(T, 46, 47, 52, 53)), ringU = go(T, 39.5, 40.7), ring0 = hold(T, 39.4, 39.9, 41.6, 42.4); if (wild < 0.03 && ring0 < 0.03) return; const pts = [], n = LITE ? 30 : 46;
    if (ring0 > 0.03) { for (let i = 0; i < n * ringU; i++) { const a = -PI / 2 + i / n * tau * 1.04, r = RING[3] * (1 + 0.05 * sin(a * 3 + T * 5)) * (T > 41.5 ? 1 - 0.9 * rise(T, 41.6, 42.4) : 1); pts.push([RING[0] + r * cos(a), RING[1] + r * sin(a), RING[2] + 5 * sin(a * 2 + T * 3)]); } }
    else { const q = raptorAt(T), J = bonesOf(raptor(), q.pl, q.pose).tail, tip = at3(J.at, J.R, 1, [0, 8, 64]), bk = app(q.pl.R, [0, 0.5, 1]); for (let i = 0; i < n; i++) { const u = i / n, a = T * 11 - i * 0.36, r = (4 + 26 * u) * wild; pts.push(add(add(tip, bk, i * 2.1 * wild), [cos(a) * r, sin(a) * r, 0])); } }
    const col = ['#ffe25a', '#ff7ab8']; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], w = 7.5 * (1 - 0.5 * i / n), sd = ring0 > 0.03 ? [0, 0, w] : [0, w * 0.3, w]; const q = [add(a, sd), add(b, sd), sub(b, sd), sub(a, sd)]; out.push({ d: away(P, a), draw: () => quad(c, P, q, tint(col[i >> 2 & 1], '#8a2a5a', 0.35 * (0.5 + 0.5 * sin(i * 0.36 - T * 11)) * (1 - 0.4 * onU(T)))) }); }
  }
  // ---- Air: the gun's smoke, sparks of the wheel, dust, the breath, the blow. ----
  const smoke = lazy(() => [0, 1].map(i => puff(80 + i, { hi: '#fff2d8', mid: '#e8b8a0', lo: '#8a5a70', size: LITE ? 96 : 160, lobes: 26 }))), dust = lazy(() => [0, 1].map(i => puff(90 + i, { hi: '#ffe0b0', mid: '#c89070', lo: '#6a4048', size: LITE ? 96 : 160, lobes: 30 })));
  function air(c, P, T) {
    for (const t of BOOMS) { const u = T - t; if (u < 0 || u > 1.8) continue; const [m, d] = muzzleAt(t); for (let i = 0; i < 7; i++) { const p = P.proj(add(m, d, 14 + (70 + 22 * i) * (1 - Math.exp(-2.4 * u)))); if (p) billow(c, smoke()[i % 2], p[0] + 10 * sin(i * 2) * P.f / p[2] * u, p[1], (9 + 4 * i * u + 16 * u) * P.f / p[2], 0.6 * (1 - u / 1.8), i); } if (u < 0.5) lay(c, () => spot(c, P, add(m, d, 10), 60, '#ffc45a', 0.7 * (1 - u / 0.5))); }
    { const u = T - 79.7; if (u > 0 && u < 2.8) { const [m, d] = muzzleAt(79.7), p = P.proj(add(m, d, 10 + 8 * u)), f = add(add(m, mul3(d, 10)), [14 * sin(u * 3), 36 * u * (1 - u * 0.62), -10 * u]), q = P.proj(f); if (p && u < 1) billow(c, smoke()[0], p[0], p[1], (5 + 9 * u) * P.f / p[2], 0.5 * (1 - u), 0); if (q && f[1] > 2) { const s = 5 * P.f / q[2]; c.save(); c.translate(q[0], q[1]); c.rotate(u * 5); c.fillStyle = '#ffcf3a'; c.fillRect(-s, -s * 0.5, 2 * s, s); c.restore(); } } }
    // the wheel throws light off its rim
    const v = SPIN().v(T); if (v > 0.8 && T < 112) { const D = trike(), q = trikeAt(T), J = bonesOf(D, q.pl, q.pose).frill, n = LITE ? 70 : 130, a0 = SPIN().at(T); lay(c, () => { c.lineCap = 'round'; for (const [k0, col] of [[0, '#ffd060'], [1, '#ff8ac0']]) { c.beginPath(); for (let i = k0; i < n; i += 2) { const life = 0.55 + 0.5 * noise(i), ph = T / life + noise(i + 50), u = frac(ph), born = T - u * life, a = noise(i * 3 + floor(ph)) * tau, r0 = 56, sp = 130 * unit(v / 9) * (0.6 + 0.7 * noise(i + 9)), pt = w => at3(J.at, q.pl.R, 1, [cos(a) * r0 - sin(a) * sp * w * life, sin(a) * r0 + cos(a) * sp * w * life - 120 * (w * life) ** 2, -6]); const A = P.proj(pt(u)), B1 = P.proj(pt(max(0, u - 0.09))); if (!A || !B1) continue; c.moveTo(B1[0], B1[1]); c.lineTo(A[0], A[1]); } c.strokeStyle = rgba(col, 0.75 * unit((v - 0.8) / 4)); const m = P.view(J.at); c.lineWidth = max(1, 2.6 * P.f / max(60, m[2])); c.stroke(); } }); }
    // dust where something heavy lands
    for (const [t, x, z, s] of [[HOP.X[1], RX, RZ - 20, 1.1], [SLAM, LOCKP[0], LOCKP[2], 1.5]]) { const u = T - t; if (u < 0 || u > 2.4) continue; for (let i = 0; i < 16; i++) { const a = i / 16 * tau + t, r = (40 + 190 * (1 - Math.exp(-2 * u)) * (0.7 + 0.5 * noise(i))) * s, p = P.proj([x + cos(a) * r, 8 + 26 * u * noise(i + 4), z + sin(a) * r]); if (p && p[2] > 40) billow(c, dust()[i % 2], p[0], p[1], min(500, (20 + 26 * u) * s * P.f / p[2]), 0.42 * (1 - u / 2.4) * unit((p[2] - 42) / 110), i); } }
  }
  // The front of the wave as it runs: dust lifted off the whole width of the street.
  function front(c, P, T) {
    const u = T - SLAM; if (u < 0.12 || u > 2.6) return; const r = WV * u, gone = 1 - rise(u, 1.8, 2.6);
    for (const [back, n, size, high, a] of LITE ? [[34, 7, 62, 30, 0.56], [0, 11, 50, 14, 0.66]] : [[34, 11, 46, 30, 0.5], [0, 15, 40, 14, 0.62]]) for (let i = 0; i < n; i++) { const x = -215 + 430 * (i + 0.5) / n, dx = x - LOCKP[0], q = r - back; if (abs(dx) > q) continue; const z = LOCKP[2] - Math.sqrt(q * q - dx * dx), p = P.proj([x, high + 12 * noise(i + back), z]); if (p && p[2] > 50) billow(c, dust()[i % 2], p[0], p[1], min(360, (size + 16 * noise(i + 3)) * P.f / p[2]), a * unit((p[2] - 50) / 130) * unit((q - abs(dx)) / 45) * gone, i + u); }
  }
  function blow(c, P, T) { // sparks and bent light where the teeth meet the gold
    const u = T - SLAM; if (u < 0 || u > 1.3) return; const o = add(bootAt(T), [0, 8, -24]); lay(c, () => { for (const [k, col] of [[0, '#ffe08a'], [1, '#ff9a3a']]) { c.beginPath(); for (let i = k; i < (LITE ? 60 : 110); i += 2) { const a = noise(i) * tau, e = noise(i + 30) * 1.3 - 0.25, sp = 190 + 330 * noise(i + 60), pt = t => [o[0] + cos(a) * cos(e) * sp * t, max(2, o[1] + sin(e) * sp * t - 330 * t * t), o[2] + sin(a) * cos(e) * sp * t], A = P.proj(pt(u)), B1 = P.proj(pt(max(0, u - 0.05))); if (!A || !B1) continue; c.moveTo(B1[0], B1[1]); c.lineTo(A[0], A[1]); } const m = P.proj(o); c.strokeStyle = rgba(col, 0.9 * (1 - u / 1.3)); c.lineWidth = max(1, 2.2 * P.f / (m ? m[2] : 400)); c.stroke(); } });
  }
  // ---- The lock: an iron box on the first lamp post of the avenue. ----
  const LP = [-150, 96, -410], lockM = lazy(() => { const ir = mats.metal('#3c5a58', { metal: 0.35 }), br = mats.metal('#d9a038', { metal: 0.45 }), dk = mats.matte('#120c16'); return join(box(38, 52, 16, ir, [0, 0, 8]), over(box(32, 46, 2, mats.paint('#7a2a2c'), [0, 0, -1]), 1), over(move(lathe([[11.5, 0], [11.5, 2.4], [9, 3.4], [0, 3.4]], 20, br), { at: [0, -4, -1.6], turn: [-PI / 2, 0, 0] }), 2), over(box(2.6, 9, 0.6, dk, [0, -4, -5.4]), 3), ...[[-13, 20], [13, 20], [-13, -20], [13, -20]].map(([x, y]) => over(move(ball(1.8, br, 6, 4), { at: [x, y, -2] }), 2)), move(lathe([[5, -96], [5, -30], [4, -26], [4, 26], [3, 30], [3, 150]], 10, ir), { at: [0, 0, 21] })); });
  const WIRE = [[13, 30, 2], [22, 60, 0], [60, 110, 30], [150, 190, 120], [150, 300, 220]];
  function lockShot(c, P, T, X, Y) {
    const L = lamps({ sun: { dir: [0.5, 0.6, -0.7], col: '#b8c4ff', power: 0.55 }, sky: '#4a4a8a', ground: '#3a2438', amb: 0.4, rim: '#9ab0ff', haze: ['#171030', 500, 2000, 0.7], points: [{ at: add(LP, [0, 40, -40]), col: '#ffc060', power: 0.9 * rise(T, 3.5, 4.3), reach: 90 }] }), B = beams(L, P.pos), out = []; stands(c, P, T); for (const z of ROPES.slice(0, 5).reverse()) rope(c, P, z, T);
    put(out, c, P, lockM(), { at: LP }, B); const in1 = rise(T, 1.5, 2.3), tn = rise(T, 2.7, 3.35) * PI / 2, k = { s: 0.115 }, tipz = lerp(-46, 14, in1) - 26 * (1 - rise(T, 0, 1.5)); k.R = mul(turn(0, 0, tn + 0.25 * (1 - rise(T, 0.2, 1.5))), mul(turn(-PI / 2, 0, 0), turn(0, 0, 0))); k.at = add(LP, [0, -4 + 7 * (1 - rise(T, 0.2, 1.5)), tipz - 5]); k.cut = max(0, tipz / k.s); out.push(...keyFaces(c, P, k, B)); out.sort((a, b) => b.d - a.d); for (const q of out) q.draw();
    const cur = go(T, 3.5, 5), p0 = add(LP, [0, 32, -3]); bulbs(c, P, [p0, ...list(14, i => add(add(LP, [13, 30, 2]), [0.9 * i, 5.5 * i, 1.5 * i]))].filter((_, i) => i === 0), v => v, '#ffc45a', rise(T, 3.45, 3.9), 0, 3.4); list(16, i => bulbs(c, P, [add(LP, [6 + 1.1 * i, 30 + 6 * i, -2 + i])], v => v, '#ffc45a', rise(cur, i / 18, i / 18 + 0.1), 0, 2));
  }
  // ---- Cameras: [from, path, lift of the picture on an upright phone]. A path gives eye, aim and lens. ----
  const M1 = (...k) => route(k);
  // Beside the wave as it runs: down the avenue, a little ahead of it.
  const SHOTS = [
    [0, M1([0, [-196, 126, -520, -152, 94, -412, 900]], [1.6, [-188, 116, -500, -150, 92, -412, 980]], [3.2, [-180, 108, -496, -149, 93, -410, 1000]], [5.4, [-182, 96, -506, -146, 112, -408, 860]])],
    [5.4, M1([5.4, [-120, 50, -560, 0, 150, 300, 640]], [8, [-60, 60, -490, 0, 180, 400, 680]], [10.8, [0, 52, -404, 0, 230, 700, 740]], [11.4, [0, 52, -398, 0, 240, 760, 760]]), 130],
    [11.4, M1([11.4, [-14, 24, 428, 0, 268, 860, 560]], [13.6, [8, 26, 440, 0, 276, 860, 580]])],
    [13.6, M1([13.6, [-50, 34, 420, 0, 100, 1000, 980]], [15.8, [-84, 38, 250, 0, 104, 640, 900]], [17.4, [-104, 44, 120, 0, 116, 360, 740]], [18.8, [-100, 50, 84, 0, 132, 306, 740]], [21.4, [-50, 54, 54, 0, 158, 306, 740]], [22.8, [-16, 58, 44, 0, 176, 330, 740]]), 130],
    [22.8, M1([22.8, [-58, 110, 150, 4, 120, 236, 720]], [25.4, [-40, 116, 130, 8, 114, 240, 760]]), 40],
    [25.4, M1([25.4, [70, 46, 330, 16, 120, 900, 960]], [27.4, [92, 50, 170, 20, 130, 520, 860]], [28.8, [104, 54, 112, 34, 150, 340, 740]], [30, [108, 56, 96, 38, 196, 322, 660]], [32.6, [104, 56, 76, 40, 226, 322, 640]]), 130],
    [32.6, M1([32.6, [-30, 146, -90, -112, 116, 80, 700]], [35.2, [-50, 138, -80, -112, 114, 70, 760]]), 40],
    [35.2, M1([35.2, [30, 22, 420, -10, 60, 900, 1040]], [37.4, [20, 24, 210, -12, 62, 420, 900]], [39, [14, 28, 100, -10, 64, 250, 740]]), 230],
    [39, M1([39, [10, 26, -10, -10, 76, 210, 740]], [40.8, [14, 24, -30, -10, 80, 190, 760]], [41.9, [20, 25, -90, -10, 66, 80, 760]], [44, [24, 32, -130, -12, 52, 20, 800]]), 230],
    [44, M1([44, [30, 36, 330, 0, 100, 800, 940]], [46, [30, 46, 240, 0, 106, 480, 820]], [47.6, [26, 56, 190, 0, 112, 392, 740]], [50.4, [-10, 60, 166, 0, 120, 384, 740]], [ACT2, [-24, 64, 156, 0, 122, 386, 740]]), 140],
    [ACT2, M1([ACT2, [-10, 120, -340, 0, 120, 220, 760]], [55, [30, 70, -244, 0, 116, 190, 740]], [57.2, [44, 62, -226, 0, 116, 180, 740]]), 150],
    [57.2, M1([57.2, [-186, 40, -40, -60, 110, 150, 600]], [60, [-170, 44, -80, -40, 120, 140, 600]]), 100],
    [60, M1([60, [-20, 24, 436, 0, 268, 860, 560]], [62.2, [4, 26, 446, 0, 274, 860, 580]])],
    [62.2, M1([62.2, [0, 60, -228, 0, 110, 200, 780]], [64.6, [0, 62, -200, 0, 114, 240, 800]]), 110],
    [64.6, M1([64.6, [-30, 44, 480, 0, 190, 1100, 900]], [68.5, [-50, 46, 560, 0, 216, 960, 740]]), 130],
    [68.5, M1([68.5, [-128, 262, 610, 10, 322, 880, 740]], [70.4, [-116, 240, 610, 6, 306, 880, 740]])],
    [70.4, M1([70.4, [44, 54, 460, 0, 200, 860, 860]], [72.6, [56, 54, 330, 0, 180, 640, 740]], [74.2, [50, 86, 170, 0, 230, 440, 660]], [76.2, [44, 120, 110, 0, 262, 400, 640]]), 190],
    [76.2, M1([76.2, [60, 250, -230, 0, 200, 330, 700]], [78.6, [60, 262, -170, 0, 220, 360, 720]]), 60],
    [78.6, M1([78.6, [30, 140, 20, 112, 176, 180, 760]], [81.6, [36, 140, 30, 112, 166, 176, 800]]), 20],
    [81.6, M1([81.6, [-10, 72, -212, 0, 110, 200, 740]], [84.4, [-16, 62, -188, 0, 106, 190, 780]]), 140],
    [84.4, M1([84.4, [34, 30, -140, -12, 50, 10, 800]], [88.2, [30, 34, -126, -36, 66, 70, 800]]), 200],
    [88.2, M1([88.2, [50, 42, -130, -50, 90, 70, 780]], [89.8, [24, 44, -110, -70, 110, 80, 760]], [92.4, [16, 24, -62, -66, 92, 90, 680]]), 230],
    [92.4, M1([92.4, [140, 326, 470, 78, 392, 860, 760]], [94.3, [140, 332, 500, 84, 396, 860, 800]])],
    [94.3, M1([94.3, [-30, 150, -120, -106, 206, 130, 700]], [97.2, [-10, 170, -130, -90, 220, 150, 700]]), 60],
    [97.2, M1([97.2, [10, 236, 30, 0, 280, 470, 660]], [100.2, [6, 220, 40, 0, 262, 450, 680]]), 60],
    [100.2, M1([100.2, [204, 130, 420, 0, 190, 420, 500]], [101.8, [200, 78, 424, 0, 110, 366, 500]], [ACT3, [204, 72, 424, 0, 130, 384, 490]]), 90],
    [ACT3, M1([ACT3, [40, 90, 60, 2, 170, 420, 640]], [106, [44, 130, 30, 0, 190, 480, 620]], [107.4, [46, 126, 40, 8, 170, 450, 620]], [110.6, [40, 140, 10, 10, 200, 440, 640]]), 50],
    [110.6, M1([110.6, [-196, 180, -40, 0, 210, 400, 760]], [113, [-190, 200, -10, 4, 270, 430, 800]]), 40],
    [113.4, M1([113.4, [20, 150, 70, -60, 170, 420, 540]], [114.8, [16, 210, 62, -40, 260, 430, 560]], [116.2, [12, 236, 56, -16, 290, 440, 580]]), 30],
    [116.6, M1([116.6, [226, 250, 190, 66, 220, 400, 520]], [118, [222, 300, 200, 60, 290, 430, 540]], [119.4, [216, 330, 210, 50, 320, 430, 560]]), 20],
    [121, M1([121, [-176, 470, 392, -50, 330, 400, 600]], [122.6, [-170, 490, 390, -40, 360, 400, 620]], [123.6, [-160, 528, 384, 6, 450, 444, 660]], [124.4, [-150, 540, 380, 14, 476, 452, 700]], [126.4, [-144, 536, 378, 14, 476, 452, 740]]), -110],
    [126.4, M1([126.4, [206, 220, 205, 0, 320, 440, 500]], [130, [196, 200, 232, 4, 330, 440, 510]]), 20],
    [130, M1([130, [-130, 50, 190, 10, 170, 440, 620]], [131.2, [-150, 200, 130, -10, 320, 440, 600]], [133.4, [-170, 330, 70, -40, 350, 420, 620]], [134.6, [-170, 330, 60, -40, 350, 420, 620]])],
    [134.6, M1([134.6, [-130, 190, -60, -10, 330, 450, 720]], [137.6, [-104, 180, -30, -8, 340, 450, 740]]), 20],
    [137.6, M1([137.6, [-150, 120, 60, 0, 190, 420, 640]], [139.2, [-140, 70, 110, 0, 130, 380, 640]], [140.6, [-130, 56, 130, 0, 120, 370, 640]], [141.4, [-120, 56, 110, 0, 160, 390, 640]]), 110],
    [141.4, M1([141.4, [70, 50, 110, -40, 170, 390, 620]], [143.4, [52, 42, 130, -40, 150, 380, 640]]), 130],
    [143.5, M1([143.5, [40, 50, -66, 0, 200, 380, 740]], [145, [36, 46, -46, 0, 194, 380, 770]]), 130],
    [145, M1([145, [6, 38, 110, -62, 118, 356, 720]], [SLAM, [-10, 34, 126, -58, 98, 358, 740]], [WIDE, [0, 34, 112, -48, 96, 358, 690]]), 170],
    [WIDE, M1([WIDE, [26, 48, -96, -16, 130, 330, 740]], [149.4, [22, 54, -124, -20, 126, 320, 740]], [151.6, [18, 56, -146, -24, 128, 320, 740]]), 170],
    [151.6, M1([151.6, [-36, 322, -1800, -16, 246, 300, 1640]], [156, [-26, 322, -1790, -15, 246, 300, 1700]], [160, [-22, 320, -1780, -15, 246, 300, 1700]]), 30],
    [160, M1([160, [-112, 34, 200, -46, 70, 420, 760]], [165, [-98, 30, 208, -44, 66, 416, 800]], [167.4, [-90, 29, 214, -44, 64, 414, 820]], [170.6, [-78, 28, 228, -46, 60, 414, 840]], [END, [-78, 28, 229, -46, 60, 414, 840]]), 290]
  ];
  function shotAt(T, X, Y) {
    let s = SHOTS[0]; for (const q of SHOTS) if (T >= q[0]) s = q; const v = s[1](T), tall = Y >= X, hit = since(v[0], v[2], T), jolt = (T > SLAM && T < 151.6 && hit > 0 ? 17 * Math.exp(-3.4 * hit) * sin(hit * 30) * (T < WIDE ? 1.5 : 1) : 0) + 7 * thud(T, HOP.X[1], 0.7) + 4 * (thud(T, 69.2, 0.5) + thud(T, HOP.S[1], 0.4) + thud(T, HOP.T[1], 0.4) + thud(T, HOP.P[1], 0.4)) + (T > 151.6 && T < 160 ? 9 * Math.exp(-2.6 * max(0, T - ROOFT)) * (T > ROOFT ? sin((T - ROOFT) * 24) : 0) : 0);
    const P = aim([v[0], max(6, v[1] + jolt), v[2]], [v[3], v[4] + jolt, v[5]], T > SLAM && T < 151.6 && hit > 0 ? 0.03 * Math.exp(-2.4 * hit) * sin(hit * 19) : 0, { f: v[6] * (tall ? 1 : 0.8), near: 6 }); P.sy = tall ? s[2] || 0 : 0; return P;
  }
  // ---- The cut of the third act: which stretches of the story are shown, one after the other (Axel, 2027-01-01: "a lot of
  // dead air" before the bite). Every join falls on a change of camera, so time can jump there. ----
  const CUT = [[105.3, 108.2], [111, 112.9], [114.25, 115.95], [117.25, 118.95], [121.95, 125.3], [130.35, 133.4], [135.2, 136.6], [138.9, 141.1], [141.9, 143.45], [143.7, 145], [145, END]], CUTLEN = CUT.reduce((a, [x, y]) => a + y - x, 0);
  const storyAt = t => { for (const [x, y] of CUT) { if (t < y - x) return x + t; t -= y - x; } return END; };
  // ---- One frame. ----
  function frameAt(b, c0, T, X, Y) {
    const c = b, P = shotAt(T, X, Y), sh = P.sy; seen = { x0: -X - 4, y0: -Y - 4 - sh, x1: X + 4, y1: Y + 4 - sh, px: max(0.5, c.canvas.width / (2 * X)) }; c.save(); c.translate(0, sh); sky(c, P, T, X, Y + sh);
    if (T >= 151.6 && T < 160) roofs(c, P, T, X, Y); else {
      const fz = clamp(P.pos[2] + 300, 0, 620), L = night(T, T > 104 && T < 151.6 ? RZ - 60 : fz), B = beams(L, P.pos), out = [];
      road(c, P, T); houses(c, P, T); palms(c, P, T);
      if (T < 5.4) lockShot(c, P, T, X, Y); else {
        stands(c, P, T); if (dayU(T)) morning(out, c, P, B, L, T); else { for (const k of ['S', 'P', 'T', 'X']) if (T > ENTER[k]) { const d = deckAt(k, T); dark(c, P, d.at[0], d.at[2], DECKS[k][0] * 0.72, DECKS[k][1] * 0.66, 0.6); } if (T > HOP.X[1]) dark(c, P, RX, RZ - 10, 130, 90, 0.55 * go(T, HOP.X[1], HOP.X[1] + 0.25)); if (T > ENTER.R && T < FREE + 0.5) { const q = raptorAt(T).pl.at; dark(c, P, q[0], q[2], 40, 52, 0.5); } cast(out, c, P, B, L, T); crewOut(out, c, P, L, T); fansOut(out, c, P, L, T); ribbon(out, c, P, B, T); }
        gate1(out, c, P, T, B); for (const z of ROPES) out.push({ d: away(P, [0, max(P.pos[1], 430), z]), draw: () => rope(c, P, z, T) });
        confetti(out, c, P, T, dayU(T) ? sweptAt(T) : null); out.sort((a, z) => z.d - a.d); for (const q of out) q.draw(); if (!dayU(T)) { air(c, P, T); front(c, P, T); blow(c, P, T); }
      }
    } c.restore();
  }
  // ---- The second boot, from a roof across the city: the wave comes over the houses and lifts a sleeping cat. ----
  const ROOFT = 156.95, CATP = [-34, 232, -1470], RWV = 1350, rsince = (x, z, T) => T - SLAM2 - hypot(x - RX, z - RZ) / RWV;
  const rtoss = (x, z, T, h) => { const t = rsince(x, z, T); return T < SLAM2 || t <= 0 || t > 0.9 ? 0 : t < 0.62 ? 4 * h * (t / 0.62) * (1 - t / 0.62) : 0.6 * h * ((t - 0.62) / 0.28) * (1 - (t - 0.62) / 0.28); };
  const CITY = lazy(() => { const out = []; for (let gx = -13; gx <= 13; gx++) for (let gz = 0; gz < (LITE ? 13 : 17); gz++) { const x = gx * 128 + 20 * (noise(gx * 9 + gz) - 0.5), z = -1260 + gz * 165, n = gx * 31 + gz * 7; if (abs(x) < 150 && z > -900) continue; out.push({ x, z, w: 92 + 20 * noise(n), d: 120, h: 50 + 110 * noise(n + 3) + (abs(x) > 700 ? 60 : 0), n, col: WALLS[abs(n) % 8] }); } return out.sort((a, b) => b.z - a.z || abs(b.x) - abs(a.x)); });
  const catM = lazy(() => { const a = mats.matte('#e8964a', { wrap: 0.4 }), b = mats.matte('#fbe6c8'), d = mats.matte('#a85a28'); return { body: join(facet(move(along([[-20, 0, 7, 7], [-12, 3, 14, 12], [2, 5, 16, 14], [13, 2, 13, 11], [19, 0, 8, 7]], 12, 7, (u, v) => floor(v * 10) % 3 === 1 && abs(u - 0.5) < 0.25 ? d : min(u, 1 - u) < 0.15 ? b : a), { at: [0, 10, 0] })), facet(move(ball(9.5, a, 10, 7), { at: [7, 8, -19], scale: [1.05, 0.9, 1] })), ...sides.map(s => move(cone(3.4, 7, a, 4), { at: [7 + s * 5.2, 14.5, -19], turn: [0, 0, -s * 0.25] })), move(ball(4, b, 8, 5), { at: [7, 5.6, -27], scale: [1.2, 0.7, 0.6] })), tail: tube(list(8, i => { const u = i / 7, q = u * 2.5; return [-4 - 20 * sin(q), 4, 20 - 26 * u + 6 * cos(q)]; }), u => 3.4 - 1.2 * u, 7, a) }; });
  function roofs(c, P, T, X, Y) {
    const L = lamps({ sun: { dir: [0.3, 0.7, -0.6], col: '#c8c8ff', power: 0.4 }, sky: '#6a62b8', ground: '#7a4450', amb: 0.45, rim: '#ffb47a', haze: ['#3a2258', 900, 4200, 0.6], points: [{ at: [RX, 260, RZ - 200], col: '#ffb45a', power: 0.7, reach: 420 }, { at: add(CATP, [60, 60, -40]), col: '#ffbe70', power: 0.55, reach: 110 }] }), B = beams(L, P.pos);
    quad(c, P, [[-9000, 0, -1300], [-9000, 0, 9000], [9000, 0, 9000], [9000, 0, -1300]], q => downFade(c, q, '#5a2c58', '#1c1230')); lay(c, () => { const p = P.proj([0, 30, 300]); if (p) { c.save(); c.translate(p[0], p[1]); c.scale(1, 0.34); glow(c, 0, 0, 620 * P.f / p[2] * 1.5, '#ff9a4a', 0.55); c.restore(); } });
    quad(c, P, [[-120, 1, -900], [-120, 1, 900], [120, 1, 900], [120, 1, -900]], q => downFade(c, q, '#ffca7a', '#d8703e'));
    { const m = farPoint(P, -0.1, 0.2); if (m) { lay(c, () => glow(c, m[0], m[1], 330, '#c8b8ff', 0.35)); disc(c, m[0], m[1], 62, '#f4ead2'); disc(c, m[0] - 18, m[1] - 12, 13, '#e0d2bc'); disc(c, m[0] + 20, m[1] + 18, 9, '#e4d6c0'); disc(c, m[0] + 14, m[1] - 26, 6, '#e0d2bc'); } }
    let robotIn = false; const bot = () => { const J = rigM().solve({ x: RX, z: RZ, yaw: YAW2 }, secondPose(T)), l = [], look = steel(); l.push(...faces(c, P, wingM(), { at: J.chest.at, R: J.chest.R }, B, { look })); const D = rex(), Y2 = turn(0, YAW2, 0), f = app(Y2, norm([-0.3, -0.6, 0.75])), R = faceR(f, app(Y2, [-0.2, 0.78, 0.6])), FJ = J.footL, bt = at3(FJ.at, FJ.R, 1, [0, -3, -10]), open = rise(T, 153.4, 155) * (T < SLAM2 - 0.06 ? 1 : 0), H = headOn(J, { u: T < SLAM2 ? rise(T, 151.8, 153.2) : 1 - rise(T, SLAM2 + 0.8, SLAM2 + 2), W: add(sub(bt, app(R, mul3([0, -9, -74], HS))), f, -30 * open), R }, T < SLAM2 ? -0.3 - 0.8 * open : -0.4, app(Y2, [-0.5, 0.5, -0.7])); for (const b in rigM().bones) if (b !== 'handR') l.push(...faces(c, P, rigM().bones[b], { at: J[b].at, R: J[b].R }, B, { look })); headFaces(l, c, P, B, J, H); paint(l); };
    const ring = T - SLAM2; for (const q of CITY()) { if (!robotIn && q.z < RZ) { robotIn = true; avenueLamps(c, P, T, 1); bot(); } cityBox(c, P, q, rtoss(q.x, q.z, T, 46), T); }
    if (ring > 0 && ring < 3) for (let i = 0; i < (LITE ? 150 : 260); i++) { const a = noise(i) * tau, r = 40 + 260 * noise(i + 9) * (1 - Math.exp(-2 * ring)), h = 90 + 300 * noise(i + 20), t = ring / (1.5 + noise(i + 30)); if (t > 1) continue; const p = P.proj([RX + cos(a) * r, 4 * h * t * (1 - t) + 10, RZ - 60 + sin(a) * r]); if (!p) continue; const s = max(1.2, 9 * P.f / p[2]); c.fillStyle = CONF[i % 7]; c.fillRect(p[0] - s / 2, p[1] - s / 2, s, s * 0.7); }
    // the roof with the line of washing, and who sleeps on its edge
    const hop = rtoss(CATP[0], CATP[2], T, 44), hop2 = rtoss(CATP[0], CATP[2], T, 7), rz = CATP[2] + 20; quad(c, P, [[-700, 231 + hop2, rz], [700, 231 + hop2, rz], [700, 231 + hop2, rz - 60], [-700, 231 + hop2, rz - 60]], '#8a5a52'); quad(c, P, [[-700, 231 + hop2, rz - 60], [700, 231 + hop2, rz - 60], [700, 60, rz - 60], [-700, 60, rz - 60]], q => downFade(c, q, '#6a3c44', '#2c1a30'));
    for (let r = 0; r < 4; r++) { c.beginPath(); for (let i = -22; i < 22; i++) { const x = i * 15 + (r % 2) * 7.5, y = 231 + hop2 - r * 15, v = [[x, y], [x + 15, y], [x + 13, y - 11], [x + 7.5, y - 15], [x + 2, y - 11]].map(q => P.proj([q[0], q[1], rz - 60.5 - r])); if (v.some(q => !q)) continue; trace(c, v); c.closePath(); } c.fillStyle = ['#a8584a', '#8f4844', '#743a40', '#5a2e3a'][r]; c.fill(); c.strokeStyle = 'rgba(40,16,36,.5)'; c.lineWidth = 1.5; c.stroke(); }
    const out = []; for (const [x, n] of [[66, 1], [118, 2], [170, 3], [-92, 4], [-144, 5]]) { const t = rsince(x, rz, T), fl = t > 0 ? 26 * Math.exp(-1.2 * t) * sin(t * 9) : 2.4 * sin(T * 1.3 + n), y = 336 + hop2 * 2; out.push({ d: 1, draw: () => { const col = ['#f0e6d4', '#e85a4a', '#4a9ab0', '#f0b632', '#e8e0d0'][n - 1]; quad(c, P, [[x - 22, y, rz + 20], [x + 22, y, rz + 20], [x + 22 + fl * 0.3, y - 54 + abs(fl) * 0.7, rz + 20 - fl], [x - 22 + fl * 0.3, y - 56 + abs(fl) * 0.7, rz + 20 - fl]], q => downFade(c, q, tint(col, '#3a2448', 0.25), tint(col, '#3a2448', 0.5))); } }); }
    const w = list(13, i => P.proj([-260 + i * 44, 338 + hop2 * 2 - 7 * sin(PI * i / 12), rz + 20])); if (w.every(Boolean)) { c.beginPath(); trace(c, w); c.strokeStyle = '#d8c0a8'; c.lineWidth = 2; c.stroke(); } for (const q of out) q.draw();
    const cat = [CATP[0], 231 + hop, rz - 28], sp = hop > 1 ? 0.25 * sin(T * 9) : 0, bth = 1 + 0.035 * sin(T * 2.2), pl = { at: cat, R: turn(0, 1.15, sp) }, l = [...faces(c, P, catM().body, pl, B), ...faces(c, P, catM().tail, { ...pl, R: turn(hop > 1 ? -0.5 : 0, 1.15, sp) }, B)]; const sdw = P.proj([CATP[0], 231.5 + hop2, rz - 28]); if (sdw) { c.save(); c.translate(sdw[0], sdw[1]); c.scale(1, 0.3); glow(c, 0, 0, 60 * P.f / sdw[2], '#1a0c20', 0.8); c.restore(); } c.save(); paint(l); c.restore();
    const H = s => P.proj(at3(cat, pl.R, 1, [7 + s * 4.6, 9.6, -28.4])); for (const s of sides) { const e = H(s); if (!e) continue; const k = P.f / e[2]; c.beginPath(); c.arc(e[0], e[1] - 1.2 * k, 2 * k, 0.15 * PI, 0.85 * PI); c.strokeStyle = '#4a2410'; c.lineWidth = max(1.2, 0.9 * k); c.stroke(); }
    if (T > ROOFT + 0.5) for (let i = 0; i < 26; i++) { const t = T - ROOFT - 0.5 - 1.2 * noise(i), x = -160 + 330 * noise(i + 3), y = 420 - 70 * t; if (t < 0 || y < 233) { if (t > 0 && abs(x) < 170) { const p = P.proj([x, 232, rz - 40 * noise(i + 8)]); if (p) { const s = 2.6 * P.f / p[2]; c.fillStyle = CONF[i % 7]; c.fillRect(p[0] - s, p[1] - s * 0.3, 2 * s, s * 0.6); } } continue; } const p = P.proj([x + 8 * sin(t * 3 + i), y, rz - 40 * noise(i + 8)]); if (p) { const s = 2.6 * P.f / p[2], f = abs(cos(t * 5 + i)); c.fillStyle = CONF[i % 7]; c.fillRect(p[0] - s, p[1] - s * f, 2 * s, 2 * s * f); } }
  }
  const YAW2 = -1.05; // it has turned to the other boot, so the city sees it from the side
  const secondPose = T => { const ft = rise(T, 151, 152) * (T < SLAM2 ? 1 : 1 - snap(T, SLAM2, 0.06)), bd = rise(T, 151, 152.6) * (1 - rise(T, SLAM2 + 1, SLAM2 + 2.4)), q = Math.acos(1 - 0.38 * bd); return { legR: [q, 0, 0], shinR: [-2 * q, 0, 0], footR: [q, 0, 0], legL: [lerp(q, 1.6, ft), 0, 0.06 * ft], shinL: [lerp(-2 * q, -1.75, ft), 0, 0], footL: [lerp(q, 0.15, ft), 0, 0], chest: [-0.9 * bd, 0.3 * bd, 0.14 * bd], armR: [1.35, 0, -0.2], foreR: [0.35, 0, 0], armL: [0.3, 0, 0.3 + 0.5 * bd], foreL: [0.5, 0, 0], head: [-0.2, 0, 0] }; };
  function avenueLamps(c, P, T, on) { const L = []; for (let z = -860; z <= 880; z += 110) for (let i = 0; i < 9; i++) { const x = -150 + i * 37.5; L.push([x, 150 - 40 * (1 - (x / 150) ** 2) + rtoss(x, z, T, 40), z, i]); } LCOL.forEach((col, k) => bulbs(c, P, L.filter(v => (v[3] + round(v[2] / 110)) % 5 === (k + 5) % 5), v => v, col, on, 0, 5)); }
  function cityBox(c, P, b, hop, T) {
    const v = P.view([b.x, 60, b.z]); if (v[2] < 60 || abs(v[0]) > v[2] * seen.x1 / P.f + 160) return; const far = unit((v[2] - 500) / 3000), hz = '#4a2a60', near = unit(1 - hypot(b.x, b.z - 200) / 900), w1 = tint(tint(deep(b.col, 0.66), '#d8703e', 0.25 * near), hz, far * 0.75), x0 = b.x - b.w / 2, x1 = b.x + b.w / 2, z0 = b.z - b.d / 2, z1 = b.z + b.d / 2, h = b.h;
    const sx = P.pos[0] < x0 ? x0 : P.pos[0] > x1 ? x1 : null; quad(c, P, [[x0, h + hop, z0], [x0, h + hop, z1], [x1, h + hop, z1], [x1, h + hop, z0]], tint(w1, '#8a6a9a', 0.35)); if (sx !== null) quad(c, P, [[sx, hop, z0], [sx, hop, z1], [sx, h + hop, z1], [sx, h + hop, z0]], tint(deep(w1, 0.3), '#ff9a4a', 0.16 * near)); quad(c, P, [[x0, hop, z0], [x1, hop, z0], [x1, h + hop, z0], [x0, h + hop, z0]], q => downFade(c, q, w1, deep(w1, 0.3)));
    const k = P.f / v[2] * 20; if (k < 3) return; c.beginPath(); for (let i = 0; i < 4; i++) for (let y = 16; y < h - 16; y += 28) { if (noise(b.n * 3 + i * 7 + y) < 0.45) continue; const xa = x0 + (i + 0.3) * b.w / 4, q = [[xa, y + hop, z0], [xa + b.w / 9, y + hop, z0], [xa + b.w / 9, y + 14 + hop, z0], [xa, y + 14 + hop, z0]].map(p => P.proj(p)); if (q.some(p => !p)) continue; trace(c, q); c.closePath(); } c.fillStyle = tint('#ffcf84', hz, far * 0.5); c.fill();
  }
  // ---- Morning. Someone sweeps, past a boot with tooth marks in its gold. ----
  const SNORE = 169.2; // the robot has gone to sleep where it crouched, with its jaws on the street beside it
  const SLEEP = { legL: [0.6, 0, 0.04], legR: [0.6, 0, -0.02], shinL: [-1.2, 0, 0], shinR: [-1.2, 0, 0], footL: [0.6, 0, -0.04], footR: [0.6, 0, 0.02], head: [0.1, 0.25, -0.15], armL: [1.05, 0, 0.12], foreL: [0.25, 0, 0], armR: [1.05, 0, -0.1] }, NAP = br => ({ ...SLEEP, chest: [-1.12 + 0.03 * br, 0.06, -0.22] });
  const broomM = lazy(() => join(tube([[0, 0, 0], [0, 30, 0]], 0.7, 6, mats.matte('#c89a5a')), ...list(7, i => move(box(1.5, 8, 2, mats.matte(i % 2 ? '#e0b85a' : '#c89a40')), { at: [-4.5 + 1.5 * i, -3.6, 0], turn: [0, 0, (i - 3) * 0.07] }))));
  const sweepU = T => T < SNORE - 1.2 ? T : SNORE - 1.2, SWP = T => { const u = rise(T, 160, 167.6); return [lerp(40, -66, u), lerp(336, 352, u)]; };
  function morning(out, c, P, B, L, T) {
    const br = 0.5 + 0.5 * sin((T - SNORE + 1.1) * 1.9), J = rigM().solve({ x: RX, z: RZ }, NAP(br)), HR = faceR([-0.04, -0.9, 0.12 + 0.03 * br], [0.35, 0.1, -0.95]), H = headOn(J, { u: 1, W: [-124, 102 + 2.5 * br, 366], R: HR }, -0.12 - 0.06 * br), l = [], look = steel(); dark(c, P, RX + 60, RZ + 20, 260, 90, 0.34); leftovers(c, P, T);
    for (const b in rigM().bones) if (b !== 'handR') l.push(...faces(c, P, rigM().bones[b], { at: J[b].at, R: J[b].R }, B, { look })); for (const s of ['R', 'L']) { const q = J['foot' + s]; for (const i of [0, 1]) l.push(...faces(c, P, s === 'R' ? bandM(i, 1) : bandL(i), { at: q.at, R: q.R }, B)); } out.push({ d: away(P, [RX, 60, RZ]), draw: () => paint(l) });
    // the jaws sleep with their chin on the street
    const l2 = []; headFaces(l2, c, P, B, J, H); eyesOf(l2, c, P, rex(), H, { open: 0.02, on: 0.4, halo: 0 }); dark(c, P, H.head.at[0], H.head.at[2], 46, 44, 0.45); out.push({ d: away(P, at3(H.head.at, HR, 1, [0, 0, -60])), draw: () => paint(l2) });
    const [x, z] = SWP(T), sw = T < 167.8 ? sin(T * 3.4) : 0, stop = rise(T, 167.6, 168.3), blown = rise(T, SNORE + 0.5, SNORE + 1.1), pl = { x, z, yaw: lerp(1.25, 0.2, stop), scale: CREWPS }, pose = { chest: [0.3 - 0.25 * stop + 0.1 * blown, 0.22 * sw, 0], head: [0.1 + 0.1 * stop - 0.4 * blown, 0.5 * stop * (1 - blown), 0], armL: [0.95 - 0.2 * stop, 0.3 * sw, -0.1], foreL: [0.9, 0, -0.5], armR: [0.7, 0.3 * sw, -0.1], foreR: [1.2, 0, 0.3], legL: [0.12 + 0.18 * sin(T * 1.7) * (1 - stop), 0, 0.08], legR: [-0.1 - 0.18 * sin(T * 1.7) * (1 - stop), 0, -0.08] };
    dark(c, P, x + 8, z + 3, 17, 7, 0.45); worker(out, c, P, L, T, 1, pl, pose); const hL = handAt(1, pl, pose, 'L'), hR = handAt(1, pl, pose, 'R'), fw = app(turn(0, pl.yaw, 0), [0.25 * sw * 0 + sw * 0.6, 0, -1]), foot1 = add([x, 1, z], mul3(fw, 15)), up = norm(sub(mid(hL, hR, 0.5), foot1)), s1 = norm(cross(up, fw)), f1 = cross(s1, up), R = [s1[0], up[0], f1[0], s1[1], up[1], f1[1], s1[2], up[2], f1[2]]; out.push({ d: away(P, [x, 12, z]) - 4, draw: () => paint(faces(c, P, broomM(), { at: add(foot1, up, 6), R }, B)) });
  }
  // What the night left lying near us: paper, torn streamers, two lanterns that fell.
  const LEFT = lazy(() => list(LITE ? 130 : 210, i => [-165 + 240 * noise(i + 3), 0.5, 205 + 88 * noise(i + 30) ** 0.8, i]));
  function leftovers(c, P, T) { for (const [x, y, z, i] of LEFT()) { const p = P.proj([x, y, z]); if (!p || p[2] < 14) continue; const s = min(9, (1.5 + 1.3 * noise(i + 60)) * P.f / p[2]), a = noise(i + 90) * tau, ca = cos(a) * s, sa = sin(a) * s, f = clamp((P.pos[1]) / p[2], 0.14, 0.6); c.beginPath(); c.moveTo(p[0] + ca, p[1] + sa * f); c.lineTo(p[0] - sa, p[1] + ca * f); c.lineTo(p[0] - ca, p[1] - sa * f); c.lineTo(p[0] + sa, p[1] - ca * f); c.closePath(); c.fillStyle = CONF[i % 7]; c.fill(); }
    for (const [x, z, k] of [[-104, 272, 1], [-38, 256, 2], [-132, 300, 3], [6, 284, 0]]) { const v = list(12, i => { const u = i / 11; return P.proj([x + 34 * u + 5 * sin(u * 11 + k), 0.6 + 2.6 * (0.5 + 0.5 * sin(u * 15 + k)), z + 7 * cos(u * 9 + k * 2)]); }); if (v.some(q => !q)) continue; c.beginPath(); trace(c, v); c.strokeStyle = LCOL[k]; c.lineWidth = max(1, 1.5 * P.f / v[5][2]); c.stroke(); }
    for (const [x, z, k, a] of [[-118, 306, 2, 1.1], [4, 306, 3, -0.7]]) { const p = P.proj([x, 8, z]); if (!p) continue; const r = 11.5 * P.f / p[2]; dark(c, P, x + 4, z + 2, 15, 9, 0.35); c.save(); c.translate(p[0], p[1]); c.rotate(a); c.drawImage(lantern()[k], -r, -r, 2 * r, 2 * r); c.globalAlpha *= 0.25; disc(c, 0, 0, r * 0.74, '#8a6a58'); c.restore(); } }
  const bandL = i => bands['L' + i] ||= mirror(bandM(i, 1));
  // The swept part of the street: clean behind the broom, a heap in front of it, until the T. rex breathes out.
  const sweptAt = T => (b, x, y, z, r) => {
    const n = b.n, [sx, sz] = SWP(T), lane = z > 290 && z < 385 && x < 70 && x > -150; if (!lane) return y > 3 ? [x, y * 0.6, z, r] : [x, y, z, r]; if (x < sx - 14) return x < -150 + 1 ? [x, y, z, r] : [x, y, z, r]; // not yet reached
    const hx = sx - 22 + 17 * (noise(n * 91) - 0.5) * (1 + n), hz = sz + 24 * (noise(n * 57) - 0.5), t = T - SNORE - 0.25 * n; if (t <= 0) return [hx, 1 + 7 * noise(n * 33) * (1 - abs(noise(n * 91) - 0.5)), hz, r]; const D = 1.1 + 1.1 * n, u = min(1, t / D), a = -2.6 + 1.9 * noise(n * 13), d = 40 + 130 * noise(n * 23); return [hx + cos(a) * d * (1 - (1 - u) ** 2) - 30 * u, 1 + 4 * (26 + 44 * n) * u * (1 - u), hz + sin(a) * d * (1 - (1 - u) ** 2), r + t * 6 * (u < 1 ? 1 : 0)];
  };
  const WORLD = [stego, para, raptor, trike, rex, gateM, batM, lantern, palm, HOUSES, SEATS, rigM, wingM, steel, SPIN, smoke, dust, shoeM, () => deckM.S(), () => deckM.P(), () => deckM.T(), () => deckM.X(), skirtPic, crew, BOOT, straight, shotsC, bits, CITY, catM, broomM, ...[0, 1].flatMap(i => [0, 0.5, 1].map(u => () => bandM(i, u)))];
  // ---- The page. A frame that throws is skipped, not the act; the canvases keep their scale. ----
  function play(stage, ms, t0, rate, frame, end) {
    let told = false; return stage.shoot(ms, (b, c, t) => { const T = t0 + t * rate; b.save(); c.save(); try { frame(b, c, T); } catch (e) { for (const x of [b, c]) { for (let i = 0; i < 64; i++) x.restore(); x.save(); } if (!told) { told = true; root.console?.warn?.('Kyoryuger: skipped a frame', T.toFixed(2), e); } return; } b.restore(); c.restore(); root.SentaiKeyTurnKit.canvas.cover(T > 1.1 && T < END - 1.6); }, end);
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
  const FIRST = [keyArt, keyMesh, lockM, skirtPic, lantern, palm, ...crowdJobs];
  const READY = [...FIRST, fanM, ...fanJobs, ...WORLD];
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
    await play(st, CUTLEN * 1000, 0, 1, (b, c, F) => { const T = storyAt(F); if (first) { first = false; release(); } prepare(); frameAt(b, c, T, X, Y); veil(b, c, T, X, Y); }).finished;
  }
  const flight = { duration: (ACT3 - ACT2) * 1000, wake: false, trail, land: arrive };
  themes.kyoryuger = {
    models: LITE ? 'light' : 'full',
    bench: { covers: true, moments: [3, 9, 16, 21, 24, 30, 34, 38, 41, 48, 55, 59, 66, 73, 77, 83, 90, 95, 99, 105.7, 107.8, 109.6, 111.4, 113.6, 117, 119.6, 121.6, 123.6, 125.2, 127.9, 129.5, 134, 137, 144, 149.6], ready: () => { while (done1 < READY.length) make(); } },
    get charge() { return reduced() ? undefined : charge; },
    get flight() { return reduced() ? undefined : flight; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
// scratch
