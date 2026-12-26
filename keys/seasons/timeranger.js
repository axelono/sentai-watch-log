// Timeranger (2000) · One Grain. Rebuilt by Claude on the modelled kit (2026-12-26), from the plan agreed with Axel on
// 2026-12-20 and 26. A giant hourglass: today's street stands in the bottom bulb, the same street a thousand years on
// stands in ruins in the top one, and the sand runs UPWARD, because that is how a change travels. A planted sprout is a
// tree through the ruins, a mended streetlight a skyline, a paper plane the traffic, a broken bottle a fallen tower. A kid
// chalks a wonky robot on a building site's wall; behind the wall a monument stands that never got further than its legs,
// and the chest above, in 3000, is whatever the kid has drawn. Nobody drew a waist. When the sand is out the glass breaks
// there, and the ring road of the city he made comes down and closes round it: the belt (part 21), the hourglass's neck.
// One clock T runs through the three acts. World: a person is 185 tall, the street is at y = 0, the neck at y = N, the
// street of 3000 at y = YT. The camera looks along +z; the kid's wall stands at z = WZ.
(function (root) {
  'use strict';
  const { themes, pageLayer, svgEl, lerp, clamp, mix: tint } = root.SentaiKeyTurnKit;
  const { tau, rise, noise, line, poly, disc, fade, glow, theatre, frac, rgba, light, deep, space, model, rig } = root.SentaiKeyTurnKit.canvas;
  const { aim, camera, farPoint, face: flat, seg } = space;
  const { mats, lamps, loft, lathe: lathe0, ball: ball0, tube: tube0, plate: plate0, block: block0, surface, join, move, mirror, over, texture, faces: facesOf, paint, robotRig, robotLook, robot, turn, beams, shine, vec, drawing, sheet, puff, billow, figure, crate } = model;
  const { sin, cos, PI, min, max, floor, ceil, hypot, abs, atan2, sqrt, round } = Math;
  const { add, sub, dot, cross, norm, mix: mid, app, mul } = vec;
  const white = '#ffffff', black = '#000000', sides = [-1, 1];
  const ACT2 = 52, ACT3 = 124, END = 188;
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

  // ---- The hourglass. ----
  const N = 4700, YT = 5400, WZ = -1150, S = 14.5, BASE = N - 241 * S, FLOOR = 2230;
  const PROF = [[0, 800], [80, 815], [250, 1130], [480, 1690], [700, 2070], [1100, 2480], [1700, 2800], [2500, 2950], [3400, 2870], [4200, 2560], [4700, 2250]];
  const rAt = h => { h = clamp(h, 0, 4700); let i = 0; while (i < PROF.length - 2 && h > PROF[i + 1][0]) i++; const a = PROF[max(0, i - 1)], b = PROF[i], d = PROF[i + 1], e = PROF[min(PROF.length - 1, i + 2)], H = d[0] - b[0], u = (h - b[0]) / H, m1 = i ? (d[1] - a[1]) / (d[0] - a[0]) * H : 0.2 * H, m2 = (e[1] - b[1]) / (e[0] - b[0]) * H, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * b[1] + (u3 - 2 * u2 + u) * m1 + (3 * u2 - 2 * u3) * d[1] + (u3 - u2) * m2; };
  const HS = [0, 60, 140, 250, 360, 480, 600, 700, 850, 1100, 1400, 1700, 2100, 2500, 2950, 3400, 3800, 4200, 4500, 4700], RH = HS.map(rAt);
  const lerpC = (u, ...k) => { const x = unit(u) * (k.length - 1), i = min(k.length - 2, floor(x)); return tint(k[i], k[i + 1], x - i); };
  // The upper half may slip: when the neck has gone it drops and leans, round the neck. slip = { dy, a }.
  const slipP = (p, s) => { if (!s || !s.a && !s.dy) return p; const y = p[1] - N, k = cos(s.a), q = sin(s.a); return [p[0] * k - y * q, N + p[0] * q + y * k + s.dy, p[2]]; };
  // Left and right edge of the glass as the camera sees it: for each height the two points where a ray only just touches it.
  function edges(P, up, s, from = 0, to = 4700) {
    const D = hypot(P.pos[0], P.pos[2]), a0 = atan2(P.pos[0], P.pos[2]), L = [], R = [];
    HS.forEach((h, i) => { if (h < from - 1 || h > to + 1) return; const r = RH[i], y = up ? N + h : N - h; if (D <= r * 1.004) { const q = P.proj([0, y, 2200]) || [0, 0]; L.push([-9000, q[1]]); R.push([9000, q[1]]); return; }
      const b = Math.acos(r / D), f = k => P.proj(slipP([r * sin(a0 + k * b), y, r * cos(a0 + k * b)], up && s)), l = f(1), q = f(-1), m = P.proj([0, y, 2200]) || [0, 0]; L.push(l ? [max(-9000, l[0]), l[1]] : [-9000, m[1]]); R.push(q ? [min(9000, q[0]), q[1]] : [9000, m[1]]); });
    return [L, R];
  }
  const trace = (c, pts, move1 = true) => { pts.forEach((p, i) => i || !move1 ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); };
  // Half a ring at height y: the near or the far half, from left to right.
  function arc(P, r, y, near, s, n = LITE ? 14 : 22) { const a0 = atan2(P.pos[0], P.pos[2]), o = []; for (let i = 0; i <= n; i++) { const a = near ? a0 + PI / 2 - i / n * PI : a0 + PI / 2 + i / n * PI, p = P.proj(slipP([r * sin(a), y, r * cos(a)], s)); if (p) o.push(p); } return o; }
  const outside = P => hypot(P.pos[0], P.pos[2]) > 2990 || P.pos[1] > N;
  // How the hours of the two streets go. Bottom: a late golden afternoon that turns to evening. Top: a dead haze that clears.
  const dusk = T => rise(T, 44, 78), late = T => rise(T, 84, 122), bright = T => 0.06 + 0.2 * rise(T, 42, 50) + 0.32 * rise(T, 62, 72) + 0.24 * rise(T, 78, 88) + 0.18 * rise(T, 115, 122) - 0.45 * hold(T, 128, 134, 151, 160) - 0.14 * hold(T, 96, 98, 106, 116);
  const lowSky = T => { const u = dusk(T) * 0.6 + late(T) * 0.4; return [lerpC(u, '#ffd9a0', '#ff9f6a', '#e8876a'), lerpC(u, '#f2c79c', '#c47a8a', '#6a5a92'), lerpC(u, '#7fb6bc', '#4a5a94', '#1e2c5c')]; };
  const topSky = T => { const u = bright(T); return [lerpC(u, '#8a7458', '#7fa08c', '#e6f2b0'), lerpC(u, '#5a5648', '#3f8288', '#5cc4b4'), lerpC(u, '#2c3436', '#1c4a5a', '#1c6a84')]; };
  const grad = (c, y0, y1, cols) => { const g = c.createLinearGradient(0, y0, 0, y1 === y0 ? y0 + 1 : y1); cols.forEach((q, i) => g.addColorStop(i / (cols.length - 1), q)); return g; };
  const cloudP = lazy(() => list(3, k => puff(7 + k * 13, { hi: '#ffffff', mid: '#dfe6e2', lo: '#9ab4ba', from: [-0.7, -0.5], size: LITE ? 128 : 192 })));
  const dustP = lazy(() => list(3, k => puff(31 + k * 7, { hi: '#f0dcae', mid: '#b8986a', lo: '#5c4a3a', from: [-0.6, -0.8], size: LITE ? 128 : 192 })));
  // What stands behind everything: a hall of clockwork, far off in the dark. Its wheels go a tooth a second, until the sand is out.
  const tickOf = T => { const t = min(T, 126.4) + max(0, T - 152), k = floor(t), f = t - k; return k + rise(f, 0, 0.16) + 0.05 * sin(min(1, f / 0.4) * PI) * (f < 0.4 ? 1 : 0); };
  const WHEELS = [[-7200, 8600, 9000, 4300, 46, 1, 0], [7600, 1400, 8200, 3900, 42, -1, 0.4], [6400, 10800, 11500, 3600, 38, 1, 0.2], [-8200, -900, 11000, 3300, 36, -1, 0.7], [0, 5000, 14500, 7600, 72, 1, 0]];
  function hall(c, P, T, X, Y) {
    const y0 = seen.y0 - 20, y1 = seen.y1 + 20, X1 = X + 40, g = c.createRadialGradient(0, 0, 60, 0, 0, max(X, Y) * 1.25); g.addColorStop(0, '#1d5b66'); g.addColorStop(0.5, '#123b46'); g.addColorStop(1, '#071a22'); c.fillStyle = g; c.fillRect(-X1, y0, 2 * X1, y1 - y0);
    const tk = tickOf(T);
    for (const [x, y, z, r, n, d, ph] of [...WHEELS].reverse()) {
      const m = P.proj([x, y, z]); if (!m) continue; const k = P.f / m[2] * r; if (m[0] + k * 1.1 < -X1 || m[0] - k * 1.1 > X1) continue; const a = d * tk / n * tau + ph, far = unit((z - 8000) / 7000);
      c.save(); c.translate(m[0], m[1]); c.rotate(a); c.fillStyle = tint('#1f5a62', '#174650', far); c.beginPath();
      for (let i = 0; i < n; i++) for (const [q, s] of [[0, 1], [0.12, 1.055], [0.38, 1.055], [0.5, 1]]) c.lineTo(k * s * cos((i + q) / n * tau), k * s * sin((i + q) / n * tau));
      c.closePath(); c.moveTo(k * 0.84, 0); c.arc(0, 0, k * 0.84, 0, tau, true); c.fill();
      c.beginPath(); for (let i = 0; i < 6; i++) { const b = i / 6 * tau; c.moveTo(k * 0.18 * cos(b), k * 0.18 * sin(b)); c.lineTo(k * 0.86 * cos(b), k * 0.86 * sin(b)); } c.lineWidth = k * 0.05; c.strokeStyle = c.fillStyle; c.stroke(); c.beginPath(); c.arc(0, 0, k * 0.2, 0, tau); c.fill();
      c.beginPath(); c.arc(0, 0, k * 0.985, 0, tau); c.moveTo(k * 0.85, 0); c.arc(0, 0, k * 0.85, 0, tau); c.lineWidth = 2; c.strokeStyle = rgba('#a7e571', 0.2 * (1 - 0.6 * far)); c.stroke(); c.restore();
    }
    // slow golden dust in the hall
    c.fillStyle = rgba('#f2d48a', 0.4); c.beginPath(); for (let i = 0; i < some(70, 0.7); i++) { const p = P.proj([lerp(-7000, 7000, noise(i * 3)), lerp(-1500, 11500, frac(noise(i * 5) + T * 0.004)), lerp(3500, 7000, noise(i * 7))]); if (!p) continue; const r = 1 + 1.8 * noise(i); c.moveTo(p[0] + r, p[1]); c.arc(p[0], p[1], r, 0, tau); } c.fill();
  }
  // Brass: a turned foot, a turned head, and three columns between them (behind, left and right).
  const brass = lazy(() => mats.metal('#c99a45', { metal: 0.5 })), brass2 = lazy(() => mats.metal('#8a6230', { metal: 0.5 }));
  const footM = lazy(() => lathe0([[0, -620], [3420, -620], [3480, -560], [3480, -420], [3260, -330], [3180, -200], [3240, -120], [3120, -30], [2420, -16], [0, -16]], LITE ? 28 : 44, brass(), {}));
  const colM = lazy(() => { const h = 9640, p = [[150, 0], [190, 60], [190, 200], [120, 280], [96, 500], [118, 1200], [130, 2300], [90, 3600], [150, 4280], [190, 4460], [110, 4640], [190, 4820]]; return lathe0([...p, ...[...p].reverse().slice(1).map(([r, y]) => [r, h - y])], LITE ? 8 : 12, brass(), {}); });
  const headM = lazy(() => move(footM(), { turn: [PI, 0, 0] })), POSTS = [[-3080, 0], [3080, 0], [0, 3080]];
  // ---- Glass: the dark behind it, and what gleams on the front of it. ----
  function bulbBack(c, P, up, T, s, inner) {
    const [L, R] = edges(P, up, s), a = P.proj([0, up ? YT : 0, 2200]), b = P.proj([0, up ? 2 * N : N, 2200]); c.save(); c.beginPath(); trace(c, L); trace(c, [...R].reverse(), false); c.closePath();
    c.fillStyle = grad(c, a ? a[1] : 900, b ? b[1] : -900, (up ? topSky : lowSky)(T)); c.fill(); c.clip(); inner(); c.restore(); return [L, R];
  }
  function bulbFront(c, P, up, T, s, [L, R], crack = 0) {
    const n = L.length, w = i => R[i][0] - L[i][0]; const fa = up ? 1 : unit((hypot(P.pos[0], P.pos[2]) - 2990) / 1400); if (w(0) > 12000 || fa <= 0) return;
    c.save(); c.globalAlpha *= fa; c.beginPath(); trace(c, L); trace(c, [...R].reverse(), false); c.closePath(); c.clip();
    // the wall is thick at its edge: a soft teal rim inside, then a bright line
    for (const [E, d] of [[L, 1], [R, -1]]) {
      const band = (k0, k1, col) => { c.beginPath(); trace(c, E.map((p, i) => [p[0] + d * w(i) * k0, p[1]])); trace(c, E.map((p, i) => [p[0] + d * w(i) * k1, p[1]]).reverse(), false); c.closePath(); c.fillStyle = col; c.fill(); };
      band(0, 0.055, rgba('#0f4a52', 0.5)); band(0, 0.024, rgba('#bff0e4', 0.34)); band(0.055, 0.085, rgba('#d8fff0', 0.08));
    }
    // two long gleams that keep to the wall as the camera goes round it
    const gleam = (k, wd, a, from, to) => { const A = [], B1 = []; for (let i = from; i <= to; i++) { const u = (i - from) / (to - from), t = sin(u * PI) ** 0.6; A.push([L[i][0] + w(i) * (k - wd * t), L[i][1]]); B1.push([L[i][0] + w(i) * (k + wd * t), L[i][1]]); } c.beginPath(); trace(c, A); trace(c, B1.reverse(), false); c.closePath(); c.fillStyle = rgba(white, a); c.fill(); };
    gleam(0.15, 0.022, 0.26, 8, 17); gleam(0.215, 0.007, 0.2, 9, 15); gleam(0.86, 0.012, 0.16, 10, 18); c.restore();
    c.beginPath(); trace(c, L); c.moveTo(R[0][0], R[0][1]); trace(c, R); c.lineWidth = 3; c.strokeStyle = rgba('#e6fff4', 0.7 * fa); c.stroke();
  }
  // ---- Grains. Big ones: they are what the film is made of. ----
  const grainP = lazy(() => list(5, k => texture(40, 40, c => {
    const q = list(6 + k % 2, i => { const a = i / (6 + k % 2) * tau + k, r = 15 * (0.72 + 0.3 * noise(i * 3 + k * 5)); return [20 + cos(a) * r, 20 + sin(a) * r]; }), g = c.createLinearGradient(6, 4, 32, 36); g.addColorStop(0, '#fff3c0'); g.addColorStop(0.45, ['#f2b843', '#f6c65a', '#e8a53a', '#ffd476', '#dfa04a'][k]); g.addColorStop(1, '#8a5420'); poly(c, q, g);
    const m = [18 + k % 3, 17]; poly(c, [q[3], q[4], m], 'rgba(255,252,226,.75)'); poly(c, [q[0], q[1], m], 'rgba(110,60,16,.35)'); disc(c, 14, 13, 2, 'rgba(255,255,255,.9)');
  })));
  const grain = (c, x, y, r, k, a = 1, turn1 = 0) => { if (r < 0.5 || a <= 0.02) return; const ga = c.globalAlpha; c.globalAlpha = ga * a; if (r > 5 && turn1) { c.save(); c.translate(x, y); c.rotate(turn1); c.drawImage(grainP()[k % 5], -r, -r, 2 * r, 2 * r); c.restore(); } else c.drawImage(grainP()[k % 5], x - r, y - r, 2 * r, 2 * r); c.globalAlpha = ga; };
  const near1 = (P, p) => { const q = P.proj(p); return q && q[2] > 14 && abs(q[0]) < seen.x1 + 60 && q[1] > seen.y0 - 60 && q[1] < seen.y1 + 60 ? q : null; };
  // A change on its way up: grains leave `from`, gather to a rope through the neck and spread to `to`. Grains start between t0 and
  // t1 and take `dur`. size in world units. Those below the floor of 3000 and those above it are painted at different times.
  const RISES = [ // [t0, t1, from, to, how wide they land, how many, dur]
    [32.4, 43, [-1290, 20, -1290], [-1350, YT + 30, -1240], 260, 210, 6.6], [58.6, 66.5, [760, 330, -1330], [1500, YT + 200, 300], 900, 280, 4.6], [74.4, 82, [-200, 200, -1500], [-600, YT + 900, 900], 1300, 300, 4.6], [90.8, 93.4, [-1140, 10, -1290], [1650, YT + 700, -600], 260, 210, 2.8],
    [104, 109.5, [40, 160, -1170], [0, YT + 900, -200], 700, 220, 4], [114, 119.4, [40, 190, -1170], [0, YT + 1500, 0], 1100, 300, 4], [122.2, 122.4, [0, 200, -1170], [0, YT + 300, 0], 10, 1, 3.6]
  ];
  const pathUp = (r, i, u) => { const [, , a, b, w] = r, q = noise(i * 7 + 3), v = noise(i * 11 + 5), an = i * 2.4 + u * 9, w0 = u < 0.5 ? 1 : 0;
    if (u < 0.56) { const k = u / 0.56, e = k * k * (3 - 2 * k), rr = lerp(24 + 70 * q, 90 + 260 * v, sin(k * PI)) * (1 - 0.35 * k); return [lerp(a[0], 0, e) + cos(an) * rr, lerp(a[1], N, k ** 1.5), lerp(a[2], 0, e) + sin(an) * rr * 0.7]; }
    const k = (u - 0.56) / 0.44, e = k * k * (3 - 2 * k), x = b[0] + (q - 0.5) * 2 * w, z = b[2] + (v - 0.5) * 1.2 * w * w0 + (v - 0.5) * w, rr = 70 * (1 - k); return [lerp(0, x, e) + cos(an) * rr, lerp(N, b[1], 1 - (1 - k) ** 1.6) + 900 * sin(k * PI) * 0.5, lerp(0, z, e) + sin(an) * rr]; };
  function rises(c, P, T, up) {
    for (const r of RISES) { const [t0, t1, , , , n0, dur] = r; if (T < t0 || T > t1 + dur) continue; const n = n0 > 1 ? some(n0, 0.62) : 1, sz = n0 > 1 ? 1 : 1.7;
      // the rope of light the grains run along
      if (n0 > 1) { const lo = up ? 0.56 : 0, hi = up ? 0.99 : 0.56, head = (T - t0) / dur, tail = (T - t1) / dur, A = max(lo, tail), B1 = min(hi, head); if (B1 > A) { const q = []; for (let i = 0; i <= 12; i++) { const u = lerp(A, B1, i / 12), p = P.proj(pathUp([...r.slice(0, 4), 0], 4, u)); if (p) q.push(p); } c.save(); c.globalCompositeOperation = 'lighter'; for (const [w, a] of [[26, 0.1], [9, 0.2]]) { c.beginPath(); trace(c, q); c.lineWidth = w; c.strokeStyle = rgba('#ffcf6a', a); c.stroke(); } c.restore(); } }
      for (let i = 0; i < n; i++) { const u = (T - lerp(t0, t1, n > 1 ? noise(i * 5 + t0) : 0)) / dur; if (u <= 0 || u >= 1 || (u >= 0.56) !== up) continue; const p = near1(P, pathUp(r, i, u)); if (!p) continue; const s = P.f / p[2]; grain(c, p[0], p[1], min(30, max(2.4, (15 + 20 * noise(i * 3)) * sz * s * (P.f / p[2] < 0.3 ? 1.35 : 0.42))), i, min(1, u * 14, (1 - u) * 9), T * 2 + i); }
    }
  }
  // ---- Flat pictures on boxes: cheap, and they carry the detail. ----
  const winGlow = '#ffd58a';
  // A front, w x h, with `n` storeys and `m` bays; lit = true paints only the lamps behind its windows.
  function frontPic(kind, seed, lit) {
    return texture(256, 512, (c, W, H) => {
      const R = i => noise(i * 3.7 + seed * 17), pal = [['#d8c6a6', '#a8906e', '#6e5a48'], ['#b9c2c0', '#8c9a9c', '#566468'], ['#c99a7c', '#a2745a', '#64463a'], ['#e4ddcb', '#b9b09c', '#706a5e'], ['#9fb0a4', '#76897e', '#4a5a54']][seed % 5];
      if (!lit) { c.fillStyle = grad(c, 0, H, [light(pal[0], 0.1), pal[0], tint(pal[0], pal[1], 0.6)]); c.fillRect(0, 0, W, H); for (let i = 0; i < 90; i++) { c.fillStyle = rgba(i % 2 ? white : pal[2], 0.05); c.fillRect(R(i) * W, R(i + 200) * H, 4 + 30 * R(i + 90), 2 + 40 * R(i + 50)); } }
      const n = kind === 'house' ? 2 : kind === 'low' ? 3 : kind === 'flat' ? 5 : 8, m = kind === 'office' ? 6 : kind === 'house' ? 3 : 4, fh = H / n, bw = W / m;
      for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) {
        const x = i * bw, y = j * fh, on = R(i * 7 + j * 31) > 0.45, k = i + j * m;
        if (kind === 'office') { if (lit) { if (on) { c.fillStyle = rgba(winGlow, 0.5 + 0.5 * R(k)); c.fillRect(x + 4, y + 10, bw - 8, fh * 0.6); } continue; } c.fillStyle = grad(c, y, y + fh, ['#5f8494', '#2e4656']); c.fillRect(x + 4, y + 10, bw - 8, fh * 0.6); c.fillStyle = rgba(white, 0.2); poly(c, [[x + 6, y + 10], [x + bw * 0.5, y + 10], [x + 8, y + fh * 0.55]], rgba(white, 0.22)); c.fillStyle = pal[2]; c.fillRect(x, y + fh * 0.84, bw, 4); continue; }
        const ww = bw * 0.62, wh = fh * 0.5, wx = x + bw * 0.19, wy = y + fh * 0.2;
        if (lit) { if (on) { c.fillStyle = rgba(winGlow, 0.55 + 0.45 * R(k)); c.fillRect(wx, wy, ww, wh); c.fillStyle = 'rgba(120,60,20,.5)'; c.fillRect(wx + ww / 2 - 1, wy, 2, wh); if (R(k + 9) > 0.6) c.fillRect(wx, wy, ww * 0.3, wh); } continue; }
        c.fillStyle = pal[2]; c.fillRect(wx - 3, wy - 3, ww + 6, wh + 6); c.fillStyle = grad(c, wy, wy + wh, ['#8fb0b4', '#3c5662']); c.fillRect(wx, wy, ww, wh); if (R(k + 4) > 0.5) { c.fillStyle = rgba('#f4ead2', 0.7); c.fillRect(wx, wy, ww * 0.34, wh); } c.fillStyle = '#e8e4d8'; c.fillRect(wx + ww / 2 - 1.5, wy, 3, wh);
        if (kind === 'flat') { c.fillStyle = 'rgba(40,30,30,.28)'; c.fillRect(x + 3, y + fh * 0.72, bw - 6, fh * 0.12); c.fillStyle = light(pal[0], 0.25); c.fillRect(x + 3, y + fh * 0.56, bw - 6, fh * 0.17); for (let q = 0; q < 6; q++) { c.fillStyle = rgba(pal[2], 0.4); c.fillRect(x + 6 + q * (bw - 12) / 6, y + fh * 0.57, 1.5, fh * 0.15); } if (R(k + 70) > 0.62) for (let q = 0; q < 4; q++) { c.fillStyle = ['#f4f0e4', '#d86a5a', '#6a9ac0', '#e8c460'][q]; c.fillRect(x + 10 + q * bw * 0.17, y + fh * 0.36, bw * 0.13, fh * (0.14 + 0.08 * R(q + k))); } }
        else { c.fillStyle = light(pal[0], 0.3); c.fillRect(wx - 5, wy + wh + 3, ww + 10, 5); }
      }
    });
  }
  const pics = new Map(), pic = (k, f) => { let p = pics.get(k); if (!p) pics.set(k, p = f()); return p; };
  const front = (kind, seed, lit) => pic(kind + seed + lit, () => frontPic(kind, seed, lit));
  // A ruined front: holes where the windows were, a broken top, vines; the sky shows through it.
  const holed = p => { p.holes = true; return p; }, ruinPic = seed => pic('ruin' + seed, () => holed(texture(192, 256, (c, W, H) => {
    const R = i => noise(i * 3.1 + seed * 23); c.beginPath(); c.moveTo(0, H); const n = 9; let y = 20 + 60 * R(1); for (let i = 0; i <= n; i++) { c.lineTo(i / n * W, y); y = clamp(y + (R(i * 5 + 2) - 0.5) * 120, 0, H * 0.55); c.lineTo(i / n * W, y); } c.lineTo(W, H); c.closePath(); c.fillStyle = grad(c, 0, H, ['#8e8468', '#6f6856', '#4a4a42']); c.fill(); c.save(); c.clip();
    for (let i = 0; i < 60; i++) { c.fillStyle = rgba(i % 2 ? '#c8b88c' : '#26302c', 0.12); c.fillRect(R(i) * W, R(i + 77) * H, 6 + 34 * R(i + 5), 3 + 30 * R(i + 9)); }
    c.fillStyle = '#3a3c36'; for (let j = 1; j < 6; j++) c.fillRect(0, j * H / 6, W, 4); c.restore(); c.globalCompositeOperation = 'destination-out'; for (let j = 0; j < 6; j++) for (let i = 0; i < 4; i++) if (R(i + j * 9 + 40) > 0.18) { const h = H / 6 * (0.4 + 0.2 * R(i * j + 3)); c.beginPath(); c.moveTo(i * W / 4 + 11, j * H / 6 + 14); c.lineTo(i * W / 4 + 37, j * H / 6 + 12 + 6 * R(i)); c.lineTo(i * W / 4 + 38, j * H / 6 + 12 + h); c.lineTo(i * W / 4 + 10, j * H / 6 + 12 + h - 8 * R(j)); c.closePath(); c.fill(); }
    c.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 9; i++) { let x = R(i + 60) * W, y1 = H * 0.2 * R(i); c.strokeStyle = rgba(i % 2 ? '#4f6a3c' : '#6f8648', 0.85); c.lineWidth = 3 + 5 * R(i + 8); c.beginPath(); c.moveTo(x, y1); for (let q = 0; q < 6; q++) { x += (R(i * 6 + q) - 0.5) * 24; y1 += 34; c.lineTo(x, y1); } c.stroke(); }
  })));
  // The city of 3000: rings of glass, white shell and gardens. Each picture is one side of one block.
  const newPic = (kind, lit) => pic('new' + kind + lit, () => texture(128, 128, (c, W, H) => {
    if (kind === 'glass') { if (lit) { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (noise(i * 5 + j * 11) > 0.35) { c.fillStyle = rgba(['#fff0b0', '#c8ff9a', '#a8f4e8'][(i + j) % 3], 0.85); c.fillRect(6 + i * 31, 8 + j * 30, 24, 18); } return; } c.fillStyle = grad(c, 0, H, ['#a8e4dc', '#4aa4ac', '#2a7484']); c.fillRect(0, 0, W, H); c.fillStyle = rgba(white, 0.3); poly(c, [[0, 0], [70, 0], [20, H], [0, H]], rgba(white, 0.16)); c.fillStyle = '#e8f6ee'; for (let i = 0; i < 5; i++) { c.fillRect(i * 31 - 1, 0, 4, H); c.fillRect(0, i * 30, W, 5); } }
    if (kind === 'coral') { if (lit) { for (let j = 0; j < 3; j++) { c.fillStyle = rgba('#fff0b0', 0.95); c.fillRect(8, 20 + j * 40, W - 16, 11); } return; } c.fillStyle = grad(c, 0, H, ['#ffb488', '#f0764c', '#b8482e']); c.fillRect(0, 0, W, H); for (let j = 0; j < 3; j++) { c.fillStyle = '#7a2a24'; c.fillRect(8, 16 + j * 40, W - 16, 17); c.fillStyle = '#ffe4c8'; c.fillRect(0, 38 + j * 40, W, 5); } }
    if (kind === 'white') { if (lit) { for (let j = 0; j < 3; j++) { c.fillStyle = rgba('#d6ff9c', 0.95); c.fillRect(8, 20 + j * 40, W - 16, 9); } return; } c.fillStyle = grad(c, 0, H, ['#fbfaf0', '#e4ebe2', '#b9ccc8']); c.fillRect(0, 0, W, H); for (let j = 0; j < 3; j++) { c.fillStyle = '#2f7480'; c.fillRect(8, 16 + j * 40, W - 16, 17); c.fillStyle = rgba(white, 0.5); c.fillRect(12, 18 + j * 40, 40, 4); } }
    if (kind === 'garden') { if (lit) { for (let i = 0; i < 6; i++) { c.fillStyle = rgba('#ffe9a0', 0.9); c.fillRect(8 + i * 20, 62, 12, 26); } return; } c.fillStyle = grad(c, 0, H, ['#eef2e4', '#cfdcd2']); c.fillRect(0, 0, W, H); c.fillStyle = '#3a7a80'; c.fillRect(4, 56, W - 8, 40); for (let i = 0; i < 26; i++) disc(c, noise(i) * W, 22 + 22 * noise(i + 8), 8 + 8 * noise(i + 3), ['#7cc24a', '#4f9a44', '#a7e571', '#e88aa0'][i % 9 === 8 ? 3 : i % 3]); c.fillStyle = '#ffffff'; c.fillRect(0, 44, W, 6); for (let i = 0; i < 9; i++) disc(c, noise(i + 40) * W, 52 + 9 * noise(i), 5, '#5aa848'); }
  }));
  // How finely a picture is cut so that it keeps its perspective. The steps are few and far apart: a change of steps shows.
  const spanOf = (P, a, b) => { const p = P.view(a)[2], q = P.view(b)[2], lo = max(40, min(p, q)), k = abs(p - q) / lo, L = hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) / lo; return lo < 1100 && L > 0.12 ? (LITE ? 14 : 20) : lo < 3400 ? (L > 0.3 || k > 0.2 ? LITE ? 5 : 8 : 2) : k > 0.05 ? 2 : 1; };
  // A side of something: q(u, v) its place, its picture, the lamps behind its windows, and one shade over it all.
  function wall(c, P, q, pc, lit, glowA, shade, sa) {
    const a = q(0, 0), b = q(1, 0), d = q(0, 1), pts = [a, b, q(1, 1), d].map(p => P.proj(p)); if (pts.every(p => !p)) return;
    if (pts.every(Boolean)) { let l = 1e9, r = -1e9, t = 1e9, bt = -1e9; for (const p of pts) { l = min(l, p[0]); r = max(r, p[0]); t = min(t, p[1]); bt = max(bt, p[1]); } if (r < seen.x0 || l > seen.x1 || bt < seen.y0 || t > seen.y1 || r - l < 0.8) return; }
    // Lamps that burn steadily are painted into the wall's own picture, so it is laid down once instead of twice.
    const lvl = lit && glowA > 0.02 ? round(glowA * 14) / 14 : 0, one = lvl && (pc.width < 200 || glowA >= 0.95), pc1 = one ? litPic(pc, lit, lvl) : pc, L4 = pts.every(Boolean) && !pc.holes ? hypot(pts[0][0] + pts[2][0] - pts[1][0] - pts[3][0], pts[0][1] + pts[2][1] - pts[1][1] - pts[3][1]) : 99;
    const o = { nu: spanOf(P, a, b), nv: spanOf(P, a, d), alpha: true };
    if (L4 < (LITE ? 4 : 1.3)) { // seen from afar a wall is a plain slanted picture: no need to cut it into triangles
      const [p, q1, , r] = pts, W = pc1.width, H = pc1.height, ex = 0.5 / max(1, hypot(q1[0] - p[0], q1[1] - p[1])), ey = 0.5 / max(1, hypot(r[0] - p[0], r[1] - p[1])); c.save(); c.transform((q1[0] - p[0]) / W, (q1[1] - p[1]) / W, (r[0] - p[0]) / H, (r[1] - p[1]) / H, p[0], p[1]); c.drawImage(pc1, -ex * W, -ey * H, W * (1 + 2 * ex), H * (1 + 2 * ey)); c.restore();
    } else sheet(c, P, q, pc1, pc.holes ? o : { ...o, alpha: false });
    if (sa > 0.01) flat(c, P, [a, b, q(1, 1), d], rgba(shade, sa * (1 - 0.55 * (one ? lvl : lit ? glowA || 0 : 0))));
    if (lvl && !one) { c.save(); c.globalAlpha *= glowA; sheet(c, P, q, lit, o); c.restore(); }
  }
  const litSets = new Map(), litPic = (pc, lit, lvl) => { let m = litSets.get(pc); if (!m) litSets.set(pc, m = new Map()); let p = m.get(lvl); if (!p) m.set(lvl, p = texture(pc.width, pc.height, c => { c.drawImage(pc, 0, 0); c.globalAlpha = lvl; c.drawImage(lit, 0, 0); c.drawImage(lit, 0, 0); })); return p; };
  // An upright box with pictures on its sides. o: { pf, ps, lf, ls (lamps), glowA, top, shade, k (how dark each side: front, left, right) }
  function picBox(c, P, b, o) {
    const E = P.pos, { x0, x1, z0, z1, y0, y1 } = b, k = o.k || [0.1, 0, 0.34];
    if (E[1] > y1) flat(c, P, [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], o.top);
    if (E[0] < x0) wall(c, P, (u, v) => [x0, lerp(y1, y0, v), lerp(z1, z0, u)], o.ps, o.ls, o.glowA, o.shade, k[1]);
    if (E[0] > x1) wall(c, P, (u, v) => [x1, lerp(y1, y0, v), lerp(z0, z1, u)], o.ps, o.ls, o.glowA, o.shade, k[2]);
    if (E[2] < z0) wall(c, P, (u, v) => [lerp(x0, x1, u), lerp(y1, y0, v), z0], o.pf, o.lf, o.glowA, o.shade, k[0]);
  }
  // ---- Today's street. The same plots a thousand years later are in PLOTS too. ----
  // [name, x0, x1, z0, z1, height now, kind, seed, height of the ruin, then: height, tower, when it is built]
  const PLOTS = [
    ['L1', -1560, -1090, -1150, -760, 560, 'house', 3, 330, 620, 'garden', 116.4], ['L2', -1060, -660, -1150, -740, 860, 'flat', 0, 520, 760, 'white', 81.6], ['R1', 680, 1070, -1150, -740, 600, 'house', 2, 380, 640, 'garden', 62.4], ['R2', 1100, 1540, -1150, -780, 960, 'flat', 4, 600, 820, 'glass', 66],
    ['L3', -1980, -1420, -770, -370, 1500, 'office', 1, 1050, 2300, 'twist', 78.6], ['R3', 1440, 1980, -770, -370, 1300, 'low', 3, 900, 2700, 'coral', 63.4], ['L4', -2060, -1480, 370, 860, 1900, 'flat', 2, 1250, 2700, 'needle', 80], ['R4', 1480, 2060, 370, 860, 2050, 'office', 1, 1300, 2500, 'twist', 64.6],
    ['B1', -1500, -930, 950, 1480, 2300, 'flat', 1, 1500, 3000, 'discs', 79.2], ['B2', -820, -270, 1200, 1700, 1750, 'office', 4, 1100, 2450, 'glass', 82.4], ['B3', -160, 400, 1280, 1780, 2600, 'office', 1, 1650, 2900, 'needle', 117.6], ['B4', 500, 1040, 1150, 1620, 1900, 'low', 0, 1250, 1900, 'white', 65.4], ['B5', 1120, 1620, 900, 1380, 2700, 'flat', 3, 1700, 3150, 'twist', 66.6]
  ].map(([name, x0, x1, z0, z1, h, kind, seed, ruin, tall, tower, at]) => ({ name, x0, x1, z0, z1, h, kind, seed, ruin, tall, tower, at, x: (x0 + x1) / 2, z: (z0 + z1) / 2 }));
  // Boxes that stand apart cover each other in the order of their nearest points.
  const nearBox = (P, b) => hypot(max(b.x0 - P.pos[0], 0, P.pos[0] - b.x1), max(b.z0 - P.pos[2], 0, P.pos[2] - b.z1));
  const sideDark = T => 0.24 + 0.22 * late(T);
  function lowBlocks(items, c, P, T) {
    const g = 0.95 * rise(T, 50, 80), sh = lerpC(late(T), '#5a3a4a', '#1a2448'), L = 0.05 + 0.2 * dusk(T) + 0.16 * late(T);
    for (const b of PLOTS) { if (max(P.view([b.x, 0, b.z])[2], P.view([b.x, b.h, b.z])[2]) < -300) continue; const d = nearBox(P, b) + 1e5;
      items.push({ d, draw: () => { const o = { pf: front(b.kind, b.seed, false), ps: front(b.kind === 'house' ? 'low' : b.kind, b.seed, false), lf: front(b.kind, b.seed, true), ls: front(b.kind === 'house' ? 'low' : b.kind, b.seed, true), glowA: g, top: lerpC(late(T), '#8a7a6e', '#3a3a52'), shade: sh, k: [L + 0.1, L, L + sideDark(T)] }; picBox(c, P, { ...b, y0: 0, y1: b.h }, o); if (b.name === 'L1') clockShop(c, P, T, L); roofBits(c, P, T, b, L); } });
    }
  }
  // The house by the square of earth mends clocks. They all go, until the day the sand is out.
  const shopPic = lazy(() => texture(760, 440, (c, W, H) => { c.fillStyle = '#5a3a2a'; c.fillRect(0, 0, W, H); c.fillStyle = grad(c, 0, H, ['#ffe2a8', '#d8a060', '#7a5238']); c.fillRect(24, 40, 440, 300); c.fillStyle = '#6e4a34'; for (const y of [136, 236, 336]) c.fillRect(24, y, 440, 10); for (let i = 0; i < 15; i++) { const x = 60 + (i % 5) * 92 + 10 * noise(i), y = 100 + (i / 5 | 0) * 100 - 6 * noise(i * 3), r = 24 + 14 * noise(i * 5), k = ['#c8493c', '#2f6f7c', '#e0b040', '#5a7a4a', '#7a5a8a'][i % 5]; if (i % 4 === 1) { c.fillStyle = k; c.fillRect(x - r, y - r * 1.5, r * 2, r * 2.8); } disc(c, x, y, r + 5, k); disc(c, x, y, r, '#fbf4e0'); for (let j = 0; j < 12; j++) disc(c, x + r * 0.8 * cos(j / 12 * tau), y + r * 0.8 * sin(j / 12 * tau), 1.6, '#3a2c24'); }
    c.fillStyle = 'rgba(255,255,255,.14)'; poly(c, [[40, 40], [170, 40], [70, 340], [24, 340]], 'rgba(255,255,255,.16)'); c.fillStyle = '#8a5a3c'; c.fillRect(500, 30, 220, H - 30); c.fillStyle = grad(c, 0, H, ['#cfe4dc', '#7a9a98']); c.fillRect(528, 60, 164, 210); c.fillStyle = '#6a4430'; c.fillRect(528, 290, 164, 120); c.fillRect(606, 60, 8, 210); disc(c, 702, 240, 8, '#e8c060'); c.fillStyle = '#4a3024'; c.fillRect(0, 350, 484, 90); for (let i = 0; i < 6; i++) { c.fillStyle = 'rgba(255,220,170,.12)'; c.fillRect(14 + i * 78, 362, 66, 64); } }));
  const SHOPZ = -1158, shopAt = (u, v) => [lerp(-1545, -1105, u), lerp(250, 0, v), SHOPZ];
  function clockShop(c, P, T, L) { const d = P.view([-1325, 120, SHOPZ])[2]; if (d < 20) return; wall(c, P, shopAt, shopPic(), null, 0, '#1a2448', L * 0.8);
    if (d < 1500) { const tk = tickOf(T); for (let i = 0; i < 15; i++) { const x = 60 + (i % 5) * 92 + 10 * noise(i), y = 100 + (i / 5 | 0) * 100 - 6 * noise(i * 3), r = (24 + 14 * noise(i * 5)) * 440 / 760, p = P.proj(shopAt(x / 760, y / 440)); if (!p) continue; const k = P.f / p[2] * r, a = tk / 60 * tau * 5 + i, b = tk / 720 * tau + i * 2; line(c, [[p[0], p[1]], [p[0] + k * 0.72 * sin(a), p[1] - k * 0.72 * cos(a)]], '#2a2020', max(0.8, k * 0.07)); line(c, [[p[0], p[1]], [p[0] + k * 0.45 * sin(b), p[1] - k * 0.45 * cos(b)]], '#2a2020', max(1, k * 0.12)); } }
    for (let i = 0; i < 12; i++) { const x0 = -1552 + i * 38, k = i % 2 ? '#f6f0de' : '#6aa84a'; flat(c, P, [[x0, 284, SHOPZ], [x0 + 38, 284, SHOPZ], [x0 + 38, 246, SHOPZ - 62], [x0, 246, SHOPZ - 62]], tint(k, '#1a2448', L * 0.9)); flat(c, P, [[x0, 246, SHOPZ - 62], [x0 + 38, 246, SHOPZ - 62], [x0 + 38, 232, SHOPZ - 62], [x0, 232, SHOPZ - 62]], tint(deep(k, 0.12), '#1a2448', L * 0.9)); } }
  const lowL = lazy(() => ({ day: lamps({ sun: { dir: norm([-0.7, 0.55, -0.6]), col: '#ffd9a4', power: 1 }, sky: '#a8c0cc', ground: '#7a6048', amb: 0.5 }), eve: lamps({ sun: { dir: norm([-0.8, 0.35, -0.6]), col: '#ff9a78', power: 0.62 }, sky: '#7a80b4', ground: '#4a3a4c', amb: 0.52 }), night: lamps({ sun: { dir: norm([-0.6, 0.5, -0.7]), col: '#b8a0d0', power: 0.46 }, sky: '#5a6aa8', ground: '#3a3048', amb: 0.56 }) }));
  const boxA = (c, P, x0, x1, y0, y1, z0, z1, m, B) => crate(c, P, { x0, x1, y0, y1, z0, z1 }, m, B, undefined, LITE ? 3 : 1, true);
  const M1 = lazy(() => ({ roof: mats.matte('#7a4a3c'), tile: mats.matte('#4a5668'), grey: mats.matte('#9a9c98'), pale: mats.matte('#d8d2c2'), dark: mats.matte('#4a4a50'), tank: mats.paint('#c8d4d8'), red: mats.matte('#c8483a'), wood: mats.matte('#9a7048'), steel: mats.metal('#9aa2a6'), yellow: mats.paint('#e8b43c'), concrete: mats.matte('#b4b0a4'), conc2: mats.matte('#98958c'), green: mats.matte('#4a7a4a') }));
  let BB = null; // the lamps of the bottom bulb in this frame
  function roofBits(c, P, T, b, L) {
    const m = M1(), y = b.h, B = BB, w = b.x1 - b.x0; if (P.view([b.x, y, b.z])[2] < 100) return;
    if (b.kind === 'house') { // a pitched roof
      const r = 150, o = 46, zc = (b.z0 + b.z1) / 2, A = [[b.x0 - o, y - 6, b.z0 - o], [b.x1 + o, y - 6, b.z0 - o], [b.x1 + o, y + r, zc], [b.x0 - o, y + r, zc]], base = b.seed === 3 ? '#8a4a3a' : '#4a5a70', k = tint(base, '#1c2444', L * 1.2);
      if (P.pos[0] < b.x0) flat(c, P, [[b.x0, y, b.z0], [b.x0, y, b.z1], [b.x0, y + r, zc]], tint('#cbb89a', '#1c2444', L)); if (P.pos[0] > b.x1) flat(c, P, [[b.x1, y, b.z0], [b.x1, y, b.z1], [b.x1, y + r, zc]], tint('#a8957c', '#1c2444', L + 0.2)); if (P.pos[1] > y + r) flat(c, P, [[b.x0 - o, y - 6, b.z1 + o], [b.x1 + o, y - 6, b.z1 + o], A[2], A[3]], deep(k, 0.2));
      flat(c, P, A, light(k, 0.12)); for (let i = 1; i < 12; i++) { const x = lerp(b.x0 - o, b.x1 + o, i / 12); seg(c, P, [x, y - 6, b.z0 - o], [x, y + r, zc], rgba('#201820', 0.25), 1.2); } seg(c, P, A[0], A[1], light(k, 0.35), 2); return; }
    if (P.pos[1] < y - 300 && P.pos[2] > -3000) return;
    boxA(c, P, b.x0 + w * 0.55, b.x0 + w * 0.8, y, y + 110, b.z + 40, b.z + 170, m.pale, B); boxA(c, P, b.x0 + w * 0.12, b.x0 + w * 0.3, y + 40, y + 150, b.z - 90, b.z + 20, m.tank, B); boxA(c, P, b.x0 + w * 0.4, b.x0 + w * 0.5, y, y + 46, b.z - 110, b.z - 50, m.grey, B); seg(c, P, [b.x + w * 0.2, y + 110, b.z + 60], [b.x + w * 0.2, y + 330, b.z + 60], '#5a5660', 1.6);
  }

  // ---- 3000. Every plot is a ruin until its hour comes; then blocks rise out of the sand and stack up into a tower. ----
  const TOWERS = { // blocks from the ground up: [share of the height, sides, half width below, above, turn, picture]
    garden: list(4, i => [0.25, 6, 1.06 - i * 0.16, 1 - i * 0.16, 0, 'garden']), white: list(4, i => [0.25, 8, 1 - i * 0.05, 0.95 - i * 0.05, 0, i === 3 ? 'garden' : 'white']), glass: list(5, i => [0.2, 4, 1 - 0.03 * i, 0.97 - 0.03 * i, 0, i % 2 ? 'white' : 'glass']),
    twist: list(8, i => [0.125, 4, 1 - 0.06 * i, 0.94 - 0.06 * i, 0.2 * i, i === 3 ? 'garden' : 'glass']), discs: list(7, i => [1 / 7, 8, [0.8, 1.05, 0.72, 0.98, 0.64, 0.86, 0.5][i], [1.05, 0.72, 0.98, 0.64, 0.86, 0.5, 0.3][i], 0, i % 2 ? 'garden' : 'white']), coral: list(8, i => [0.125, 8, [1.1, 0.96, 0.96, 0.84, 0.84, 0.7, 0.7, 0.5][i], [1.1, 0.96, 0.96, 0.84, 0.84, 0.7, 0.7, 0.2][i], 0, i === 3 ? 'garden' : 'coral']), needle: [[0.16, 8, 1.05, 0.7, 0, 'white'], [0.2, 8, 0.7, 0.55, 0, 'glass'], [0.09, 8, 0.95, 1.02, 0, 'garden'], [0.2, 8, 0.5, 0.38, 0, 'glass'], [0.07, 8, 0.78, 0.8, 0, 'garden'], [0.12, 8, 0.34, 0.2, 0, 'white'], [0.16, 6, 0.1, 0.02, 0, 'white']]
  };
  const SUN3 = norm([-0.6, 0.45, -0.65]);
  // One block: a slice of a tower. X maps its corners (it may be on its way up, or falling).
  function slice(c, P, x, z, y0, y1, [, n, r0, r1, tw, kind], w, X1, glowA, dim, tint1) {
    const at = (i, r, y) => { const a = (i + 0.5) / n * tau + tw; return X1([x + sin(a) * r * w, y, z + cos(a) * r * w]); }, k = n === 4 ? 1.18 : 1, pc = newPic(kind, false), lt = newPic(kind, true);
    const lo = list(n, i => at(i, r0 * k, y0)), hi = list(n, i => at(i, r1 * k, y1)); if (LITE && n === 8 && false) return;
    for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = lo[i], b = lo[j], d = hi[i], e = hi[j], q = cross(sub(b, a), sub(d, a)); if (dot(q, sub(P.pos, a)) <= 0) continue; const nn = norm(q), l = dot(nn, SUN3), sa = clamp(0.42 - 0.44 * l, 0, 0.72) * (1 - 0.2 * dim) + 0.3 * dim; wall(c, P, (u, v) => mid(mid(d, e, u), mid(a, b, u), v), pc, lt, glowA, tint1, min(0.9, sa)); }
    const up1 = hi.length > 2 ? cross(sub(hi[1], hi[0]), sub(hi[2], hi[0])) : [0, 1, 0]; if (dot(up1, sub(P.pos, hi[0])) > 0) flat(c, P, hi, tint(kind === 'garden' ? '#7cba58' : '#e8efe6', tint1, 0.15 + 0.4 * dim)); else if (dot(up1, sub(P.pos, lo[0])) < 0) flat(c, P, lo, tint('#7a9a98', tint1, 0.4 + 0.3 * dim));
  }
  const growOf = b => 3.4 + b.tall / 900; // seconds a tower takes
  // R3 is the one a broken bottle costs: it goes over at FALL, breaks its back on R2 and the ring road, and lies in pieces.
  const FALL = 94.4, HIT = 97.2, AGAIN = 118.2;
  const built = (b, T) => b.name === 'R3' && T > FALL ? (T > AGAIN ? go(T, AGAIN, AGAIN + 3.4) : 1) : go(T, b.at, b.at + growOf(b));
  function towerOf(c, P, T, b, s) {
    const u = built(b, T), S1 = TOWERS[b.tower], w = min(b.x1 - b.x0, b.z1 - b.z0) / 2 * 1.06, gA = 0.95 * unit(0.3 + bright(T)) * rise(u, 0.7, 1) * (1 - 0.85 * hold(T, 128, 133, 152, 158)), hz = unit((b.z + 800) / 3000) * 0.34, dim = clamp(0.5 - 0.6 * bright(T), 0, 0.6), col = tint(topSky(T)[1], '#0e2a3a', 0.35);
    const fell = b.name === 'R3' && T > FALL && T < AGAIN, crash = b.name === 'R2' && T > HIT && T < AGAIN; let y = YT;
    if (u > 0.98 && b.name === 'R3' && T > FALL + 13.6) return; // cleared away by then: only the rubble is left
    S1.forEach((q, i) => {
      const h = q[0] * (b.name === 'R3' ? T > AGAIN ? 1300 : 2700 : b.tall), y0 = y, y1 = y + h; y = y1; const t0 = i / S1.length * 0.72, k = u >= 1 ? 1 : go(u, t0, t0 + 0.28); if (k <= 0) return; const e = 1 - (1 - k) ** 3, over1 = 1 + 0.08 * sin(k * PI), cx = b.x, cz = b.z, cy = (y0 + y1) / 2;
      let X1 = p => slipP(p, s);
      if (k < 1) { const spin = (1 - e) * 1.6, dx = (1 - e) * -cx * 0.5, dy = (1 - e) * -(cy - YT + 260), sc = (0.25 + 0.75 * e) * over1, cs = cos(spin), sn = sin(spin); X1 = p => { const a = (p[0] - cx) * sc, d = (p[2] - cz) * sc; return slipP([cx + dx + a * cs - d * sn, cy + dy + (p[1] - cy) * sc, cz + a * sn + d * cs], s); }; }
      if (fell) { // slow, then all at once; over the roof of its neighbour the upper blocks come off
        const t = T - FALL, lean = 0.035 * rise(t, 0, 1) + 0.8 * unit((t - 0.8) / (HIT - FALL - 0.8)) ** 2.4, loose = i >= 4, a = loose || T < HIT ? lean : 0.83 + 0.07 * sin(min(1, (T - HIT) * 2) * PI) * (T < HIT + 0.5 ? 1 : 0), cs = cos(a), sn = sin(a), px = b.x - w, pivot = p => [px + (p[0] - px) * cs - (p[1] - YT) * sn, YT + (p[0] - px) * sn + (p[1] - YT) * cs, p[2] - 460 * a], f = T - HIT;
        if (loose && f > 0) { const m = pivot([cx, cy, cz]), vx = -260 - 90 * i, vy = 240 - 70 * i, fl = 1500, y3 = max(YT + 90 + 40 * (i % 3), m[1] + vy * f - fl * f * f / 2), land1 = (vy + sqrt(vy * vy + 2 * fl * max(0, m[1] - YT - 90))) / fl, tt = min(f, land1), rr = a + tt * (0.9 + 0.3 * i), c2 = cos(rr), s2 = sin(rr), mx = m[0] + vx * tt; X1 = p => { const dx = p[0] - cx, dy = p[1] - cy; return slipP([mx + dx * c2 - dy * s2, y3 + dx * s2 + dy * c2, p[2] - 460 * a + 60 * (i % 2 ? 1 : -1) * tt], s); }; } else X1 = p => slipP(pivot(p), s);
      }
      if (crash && i === S1.length - 1) { const f = min(1, (T - HIT) * 1.4), a = -0.5 * f * f; X1 = p => { const dx = p[0] - cx, dy = p[1] - y0; return slipP([cx + dx * cos(a) - dy * sin(a) - 90 * f, y0 + dx * sin(a) + dy * cos(a) - 60 * f, p[2]], s); }; }
      slice(c, P, cx, cz, y0, y1, q, w, X1, gA * (fell ? 1 - 0.9 * unit((T - FALL - 1) / 2) : 1), dim + hz, col);
    });
  }
  // What is left of a plot's old building goes down into the sand as the new one comes up.
  function ruinOf(c, P, T, b, s) {
    const u = go(T, b.at - 0.6, b.at + 1.8), sink = u * u * (b.ruin + 60), h = b.ruin; if (u >= 1) return; const sh = tint(topSky(T)[0], '#1a2426', 0.7), hz = unit((b.z + 900) / 2800), q = f => (u1, v) => slipP(f(u1, v), s), y1 = YT + h - sink + 0, p = b.name === 'L1' || b.name === 'L3' ? rise(T, 42.6, 44.4) * 0.16 : 0, X1 = b.x1 - 30, X0 = b.x0 + 30, tip = (x, y, z) => [x - p * (y - YT), y, z];
    c.save(); const E = P.pos, far = tint('#39403c', topSky(T)[1], hz * 0.6), pc = ruinPic(b.seed + (b.x > 0 ? 5 : 0)), p2 = ruinPic(b.seed + 2), cut = () => { const L = arc(P, FLOOR + 40, YT, true, s); if (L.length > 4) { c.beginPath(); trace(c, L); c.lineTo(L[L.length - 1][0] + 3000, -9000); c.lineTo(L[0][0] - 3000, -9000); c.closePath(); c.clip(); } }; if (sink > 0) cut();
    wall(c, P, q((k, v) => tip(lerp(X0, X1, k), lerp(y1, YT - sink, v), b.z1)), p2, null, 0, far, 0); // the back wall, seen through the front one
    const back = E[0] < 0 ? X1 : X0; wall(c, P, q((k, v) => tip(back, lerp(y1, YT - sink, v), lerp(b.z0, b.z1, k))), pc, null, 0, far, 0); const side = E[0] < 0 ? X0 : X1; if (E[0] < X0 || E[0] > X1) wall(c, P, q((k, v) => tip(side, lerp(y1, YT - sink, v), lerp(b.z1, b.z0, k))), p2, null, 0, far, 0);
    c.globalAlpha = 1; wall(c, P, q((k, v) => tip(lerp(X0, X1, k), lerp(y1, YT - sink, v), b.z0)), pc, null, 0, far, 0); c.restore();
  }
  function topBlocks(items, c, P, T, s) {
    for (const b of PLOTS) items.push({ d: P.view([b.x, YT, b.z])[2], draw: () => { ruinOf(c, P, T, b, s); if (built(b, T) > 0) towerOf(c, P, T, b, s); } });
    // dust where something comes up or down
    const puffAt = (x, y, z, r, a, k) => { const p = P.proj(slipP([x, y, z], s)); if (p) billow(c, dustP()[k % 3], p[0], p[1], r * P.f / p[2], a, k); };
    for (const b of PLOTS) { const t = b.name === 'R3' && T > AGAIN - 1 ? T - AGAIN : T - b.at + 0.4; if (t > 0 && t < 4.6) items.push({ d: P.view([b.x, YT, b.z0 - 60])[2], draw: () => { for (let i = 0; i < 7; i++) { const u = unit(t / 4.6 - 0.03 * i); puffAt(b.x + (i - 3) * 110 * (1 + u), YT + 60 + 160 * u, b.z0 - 40, 190 + 330 * u, 0.62 * sin(u * PI), i); } } }); }
    if (T > HIT - 0.1 && T < HIT + 11) items.push({ d: P.view([500, YT, -1250])[2], draw: () => { for (let i = 0; i < 18; i++) { const u = unit((T - HIT) / (5 + 5 * noise(i)) - 0.02 * i); if (u > 0) puffAt(lerp(1700, -500, noise(i * 3)) - 300 * u, YT + 80 + 800 * noise(i * 5) * (0.3 + u), -1100, 360 + 820 * u, 0.85 * (1 - u) * min(1, u * 9), i); } } });
  }
  // ---- The robot. Its legs are a monument that stands unfinished in 2000; its chest, arms and head are what the kid draws. ----
  const LOCK = 150.4, frozen = T => T < LOCK ? T : LOCK + 0.55 * (1 - Math.exp(-(T - LOCK) * 1.6)) + max(0, T - 160) * 0.05;
  const HG = { hips: [0, 241], chest: [0, 252], head: [0, 436], armL: [72, 397], foreL: [88, 305], handL: [87, 236], armR: [-72, 397], foreR: [-88, 305], handR: [-87, 236], legL: [36, 241], legR: [-36, 241] }, UPOF = { head: 'chest', armL: 'chest', armR: 'chest', foreL: 'armL', foreR: 'armR', handL: 'foreL', handR: 'foreR' };
  // Its face is the season's own: a dark visor with two eyes and a crest, the ones the kid ends up drawing.
  const faceM = lazy(() => { const dk = mats.plastic('#22303a'), li = mats.paint('#c8f58a', { emit: 0.5 }), gd = mats.paint('#f0c040'), p = (pts, z, d, m) => move(plate0(pts, d, m, { bevel: 0, fan: true }), { at: [0, 0, z] }), mir = pts => pts.map(([x, y]) => [-x, y]).reverse(), eye = [[5, 459], [19, 463], [19, 469], [5, 465]], horn = [[2, 476], [6, 474], [30, 497], [26, 500]]; return join(over(p([[-22, 455], [22, 455], [23, 473], [-23, 473]], -37, 6, dk), 6), over(p(eye, -40, 5, li), 12), over(p(mir(eye), -40, 5, li), 12), p(horn, -30, 8, gd), p(mir(horn), -30, 8, gd)); });
  // What the belt brings: the middle that was never there. Two plates over the spine, and plates on the thighs.
  const trap = (y0, y1, w0, w1, z, d, m) => move(plate0([[-w0, y0], [w0, y0], [w1, y1], [-w1, y1]], d, m, { bevel: LITE ? 0 : 3 }), { at: [0, 0, z] });
  const bellyM = () => join(trap(252, 284, 34, 42, -26, 48, 'red'), trap(288, 318, 42, 50, -28, 52, 'ivory'), trap(322, 336, 46, 46, -22, 44, 'steel'), over(trap(294, 312, 14, 18, -34, 8, 'gold'), 6), trap(226, 250, 52, 40, -24, 46, 'cobalt'));
  const thighM = d => { const M = plate0([[22, 140], [50, 140], [54, 214], [20, 222]], 10, 'ivory', { bevel: LITE ? 0 : 2.4, fan: true }), q = move(M, { at: [0, 0, -34] }); return d > 0 ? q : mirror(q); };
  const rigM = lazy(() => robotRig(LITE ? [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 20] : 20, { add: { head: faceM(), hips: bellyM(), legL: thighM(1), legR: thighM(-1) } }));
  // From chalky stone (0) to armour (1).
  const looks = new Map();
  function skin(u, base = '#ece4d0') { const k = round(unit(u) * 24); const id = k + base; if (looks.has(id)) return looks.get(id); const A = robotLook(), o = {}; for (const n in A) { const m = A[n], col = m.col || '#cccccc', l = { frame: 0, steel: -0.12, dark: -0.5, red: -0.04, cobalt: -0.2, ivory: 0.1, gold: 0.05, white: 0.12, green: -0.1, lens: -0.3 }[n] || 0, st = l < 0 ? deep(base, -l) : light(base, l); o[n] = k >= 24 ? m : mats.matte(tint(st, col, k / 24)); } looks.set(id, o); return o; }
  // The kid's drawing and the statue go by the same numbers: when each piece is there, how wrong it is, when it is put right.
  const RIGHT = 107.4, SLIP = 91.4, COL = 114.6;
  const FLEX = { head: [0, 0, 0], armL: [0, 0, 0.74], armR: [0, 0, -0.74], foreL: [0.1, 0, 2.12], foreR: [0.1, 0, -2.12] };
  function wonky(T) {
    const r = rise(T, RIGHT, RIGHT + 3.2), sl = rise(T, SLIP + 2.4, SLIP + 3.4) * (1 - r), g = (a, d = 1.6) => { const u = go(T, a, a + d); return u <= 0 ? 0 : 1 - (1 - u) ** 3 + 0.1 * sin(u * PI); };
    const head = g(63.6, 2.2), chest = g(78.4, 2.4), aR = g(80.4), aL = g(81.6) * (1 - rise(T, SLIP + 2.6, SLIP + 3.6) * (1 - rise(T, RIGHT + 0.6, RIGHT + 2)));
    return { chest: { s: chest * lerp(0.86, 1, r), r: [0, 0, lerp(-0.07, 0, r)] }, head: { s: head * lerp(1.42, 1, r), r: [0, lerp(0.12, 0, r), lerp(lerp(0.24, -0.62, sl), 0, r)], drop: 1 },
      armL: { s: aL * lerp(0.62, 1, r), r: [0, 0, lerp(1.5, 0.74, r)] }, foreL: { s: aL * lerp(0.55, 1, r), r: [0.1 * r, 0, lerp(0.35, 2.12, r)] }, handL: { s: aL * lerp(0.8, 1, r), r: [0, 0, 0] },
      armR: { s: aR * lerp(1.1, 1, r), r: [0, 0, lerp(-0.6, -0.74, r)] }, foreR: { s: aR * lerp(1.16, 1, r), r: [0.1 * r, 0, lerp(-2.3, -2.12, r)] }, handR: { s: aR * lerp(1.5, 1, r), r: [0, 0, 0] } };
  }
  // Once the belt is on: a breath, the head goes down to the street, one fist up.
  const wake = T => rise(T, 157.4, 159.6);
  function upperAt(T, s) {
    const q = wonky(T), J = {}, w = wake(T), nod = rise(T, 158.6, 160.4) * 0.3, up1 = rise(T, 159.6, 162.4), tr = T > 128 && T < LOCK ? 0.012 * sin(T * 21) * rise(T, 128, 134) : 0, R0 = turn(0, 0.0, tr);
    const P0 = { chest: [-0.05 * w, 0.1 * w * sin((T - 158) * 0.5), 0], head: [nod, 0, 0], armR: [0, 0, -0.75 * up1], foreR: [0, 0, 0.95 * up1], armL: [0.25 * w, 0, -0.1 * w], foreL: [0.25 * w, 0, 0.1 * w] };
    for (const b of ['chest', 'head', 'armL', 'armR', 'foreL', 'foreR', 'handL', 'handR']) {
      const u = UPOF[b], h = HG[b], k = q[b], r = P0[b] ? add(k.r, P0[b]) : k.r; let at, R;
      if (!u) { at = [0, BASE + h[1] * S, 0]; R = mul(R0, turn(...r)); } else { const p = J[u], ps = u === 'chest' && q.chest.s < 0.05 ? 0.86 * S : p.scale; at = add(p.at, app(p.R, mulS(sub([h[0], h[1], 0], [HG[u][0], HG[u][1], 0]), ps))); if (k.drop && q.chest.s < 0.86) { const v = unit(q.chest.s / 0.86); at = [lerp(-260, at[0], v), lerp(YT + 190, at[1], v), at[2]]; } R = mul(p.R, turn(...r)); }
      J[b] = { at, R, scale: S * k.s };
    }
    if (s && (s.a || s.dy)) { const Rs = turn(0, 0, s.a); for (const b in J) J[b] = { ...J[b], at: slipP(J[b].at, s), R: mul(Rs, J[b].R) }; }
    return J;
  }
  const mulS = (v, k) => [v[0] * k, v[1] * k, v[2] * k];
  const paintUp = T => { const c0 = COL + 1.8, o = {}; [['head', 0], ['chest', 0.9], ['armL', 1.6], ['armR', 1.6], ['foreL', 2.3], ['foreR', 2.3], ['handL', 2.9], ['handR', 2.9]].forEach(([b, d]) => { o[b] = 0.62 * rise(T, c0 + d, c0 + d + 1.6) + 0.38 * rise(T, LOCK + 3.4 + d * 0.5, LOCK + 5 + d * 0.5); }); return o; };
  function statue(items, c, P, T, B, s, only) {
    if (T < 63.6) return; const J = upperAt(T, s), G = rigM().bones, pu = paintUp(T);
    items.push({ d: P.view([0, YT + 1000, -120])[2], draw: () => { const f = []; for (const b in J) { if (only && !only.includes(b) || J[b].scale < 0.6 || !G[b]) continue; f.push(...faces(c, P, G[b], J[b], B, { look: skin(pu[b]) })); } paint(f);
      const wr = 1 - rise(T, RIGHT, RIGHT + 1.4); if (wr > 0.02 && J.head.scale > 1) for (const [x, y, r] of [[13, 30, 13], [-13, 27, 6]]) { const q = P.proj(at3(J.head.at, J.head.R, J.head.scale, [x, y, -42])); if (q) { const k = P.f / q[2] * J.head.scale * r * wr; disc(c, q[0], q[1], k, '#3a332c'); disc(c, q[0] - k * 0.25, q[1] - k * 0.25, k * 0.35, '#fbf6e6'); } }
      const e = rise(T, 157.2, 159); for (const d of sides) { const j = J.head, y = eyeAt(d), q = P.proj(at3(j.at, j.R, j.scale, y)), fw = app(j.R, [0, 0, -1]); if (!q || fw[2] > -0.2) continue; if (e > 0) { const r = P.f / q[2]; glow(c, q[0], q[1], 420 * r, '#c8ff8a', 0.75 * e); disc(c, q[0], q[1], 34 * r * e, '#f4ffdc'); } } } });
  }
  const eyeAt = d => [d * 12, 28, -42];
  // The legs, as concrete, on their plinth; from the belt down they turn to armour.
  function legsJ() { return rigM().solve({ y: BASE, scale: S }, {}); }
  const legsJ0 = lazy(legsJ);
  function monument(items, c, P, T, B, hipsToo) {
    const G = rigM().bones, J = legsJ0(), m = M1(), pl = (b, d) => rise(T, LOCK + 2.6 + d, LOCK + 4.4 + d), day = P.view([0, 1500, 0])[2], back1 = 1e5;
    items.push({ d: nearBox(P, { x0: -1240, x1: 1240, z0: -960, z1: 860 }) + 1e5, draw: () => { // the plinth: three steps of concrete
      for (const [x, z0, z1, y0, y1] of [[1240, -960, 860, 0, 420], [1120, -860, 780, 420, 840], [1000, -760, 700, 840, BASE]]) { const n = outside(P) ? 1 : 7, L = list(n, i => i).sort((a, b) => abs((b + 0.5) / n * 2 * x - x - P.pos[0]) - abs((a + 0.5) / n * 2 * x - x - P.pos[0])); for (const i of L) boxA(c, P, lerp(-x, x, i / n), lerp(-x, x, (i + 1) / n), y0, y1, z0, z1, y0 === 420 ? m.conc2 : m.concrete, B); } } });
    items.push({ d: nearBox(P, { x0: -1000, x1: 1000, z0: -760, z1: 700 }) + back1 - 1, legs: true, draw: () => { const f = []; for (const [b, d] of [['footL', 2.2], ['footR', 2.2], ['shinL', 1.2], ['shinR', 1.2], ['legL', 0.2], ['legR', 0.2]]) if (G[b]) f.push(...faces(c, P, G[b], J[b], B, { look: skin(pl(b, d), '#b8b2a4') }));
      if (hipsToo && T > LOCK) f.push(...faces(c, P, G.hips, { ...J.hips, scale: S * (0.2 + 0.8 * rise(T, LOCK, LOCK + 0.8)) }, B, { look: skin(rise(T, LOCK + 1.6, LOCK + 3)) })); paint(f);
      if (T < LOCK + 1) for (const d of sides) for (let i = 0; i < 9; i++) { const x = d * 36 * S + (i % 3 - 1) * 170, z = (floor(i / 3) - 1) * 130; seg(c, P, [x, N - 40, z], [x + 30 * sin(i * 5), N + 90 + 90 * noise(i + d), z + 26 * cos(i * 3)], '#7a4a34', max(1, 22 * P.f / day)); } } });
    scaffold(items, c, P, T);
  }
  // Scaffolding up to the knees and a crane that has not moved for years. They come down when the giant wakes.
  function scaffold(items, c, P, T) {
    const f = max(0, T - LOCK - 4.6), dropY = f > 0 ? 900 * f * f : 0; if (dropY > 5200) return; const lw = 13 * P.f / max(300, P.view([0, 1500, -800])[2]), col = tint('#a8763c', '#3a2c44', 0.5 * late(T));
    items.push({ d: nearBox(P, { x0: -1000, x1: 1000, z0: -760, z1: 700 }) + 1e5 - 2, draw: () => {
      const L = (a, b, w = 1, k = col) => { if (dropY) { a = [a[0], a[1] - dropY * (0.7 + 0.5 * noise(a[0] + a[1])), a[2]]; b = [b[0], b[1] - dropY * (0.7 + 0.5 * noise(b[0] + b[1])), b[2]]; if (a[1] < 40 && b[1] < 40) return; } seg(c, P, a, b, k, max(0.7, lw * w)); };
      for (const d of sides) { const xs = [-420, -140, 140, 420].map(x => d * 520 + x); for (const x of xs) L([x, BASE, -640], [x, 3050, -640]); for (let y = BASE + 260; y < 3060; y += 380) { L([xs[0], y, -640], [xs[3], y, -640]); if (P.pos[1] > y - 900) flat(c, P, [[xs[0], y - dropY, -640], [xs[3], y - dropY, -640], [xs[3], y - dropY, -520], [xs[0], y - dropY, -520]], '#8a6a48'); } for (let i = 0; i < 4; i++) L([xs[i % 3], BASE + 260 + i * 380, -640], [xs[i % 3 + 1], BASE + 640 + i * 380, -640], 0.7);
        if (!dropY) flat(c, P, [[xs[1], 2160, -646], [xs[3], 2160, -646], [xs[3], 1420, -646], [xs[1], 1400, -646]].map((p, i) => [p[0], p[1], p[2] - (i > 1 ? 40 * sin(T * 0.9 + p[0]) : 0)]), rgba(tint('#5fa0b0', '#25405c', late(T)), 0.7)); } } });
    if (!dropY) items.push({ d: nearBox(P, { x0: 1000, x1: 1240, z0: 740, z1: 860 }) + 1e5 + 1, draw: () => { const k = tint('#d8a03c', '#4a3c50', 0.55 * late(T)), x = 1180, z = 800, q = max(0.8, 20 * P.f / max(400, P.view([x, 2000, z])[2])); for (const d of sides) { seg(c, P, [x + d * 60, 0, z], [x + d * 60, 3500, z], k, q); for (let y = 100; y < 3400; y += 300) seg(c, P, [x - d * 60, y, z], [x + d * 60, y + 300, z], k, q * 0.5); } seg(c, P, [x + 420, 3500, z], [x - 1240, 3500, z], k, q * 1.2); seg(c, P, [x + 420, 3500, z], [x, 3760, z], k, q * 0.6); seg(c, P, [x - 1240, 3500, z], [x, 3760, z], k, q * 0.6); seg(c, P, [x, 3500, z], [x, 3760, z], k, q); const sw = 40 * sin(T * 0.7); seg(c, P, [x - 1000, 3500, z], [x - 1000 + sw, 2700, z], '#3c3640', q * 0.4); } });
  }
  // ---- The tree that the sprout is a thousand years later. ----
  const TREE = lazy(() => {
    const L = [], grow = (p, dir, len, w, t0, lv, seed) => { const pts = [p]; let q = p, d = dir; for (let i = 1; i <= 6; i++) { d = norm(add(d, [0.26 * (noise(seed + i * 3) - 0.5), 0.07, 0.26 * (noise(seed + i * 5) - 0.5)])); q = add(q, mulS(d, len / 6)); pts.push(q); } L.push({ pts, w, t0, dur: 1.7 - lv * 0.25, lv }); if (lv < 3) { const n = lv ? 2 : 4; for (let i = 0; i < n; i++) { const a = i / n * tau + seed, k = lv ? 0.75 : 0.95; grow(pts[lv ? 6 : 3 + min(3, i)], norm([d[0] * 0.4 + cos(a) * k - 0.2, 0.62, d[2] * 0.4 + sin(a) * k * 0.7 - 0.05]), len * 0.56, w * 0.56, t0 + 1.0 - lv * 0.18 + 0.12 * i, lv + 1, seed * 1.7 + i * 11); } } };
    grow([-1290, YT - 40, -1200], norm([-0.32, 1, 0.02]), 980, 250, 0, 0, 3); const tips = L.filter(l => l.lv >= 2).map((l, i) => ({ p: l.pts[6], r: 300 + 210 * noise(i * 7), t0: l.t0 + 0.7, k: i })); return { L, tips };
  });
  const leafP = lazy(() => [['#d8f08a', '#7cc048', '#2f6a3c'], ['#c4e878', '#5fa844', '#24583a'], ['#f0f4a0', '#96cc50', '#3a7a3c']].map(([hi, mid1, lo], k) => puff(61 + k * 9, { hi, mid: mid1, lo, from: [-0.6, -0.8], size: LITE ? 128 : 192, lobes: 60 })));
  const TT = 43;
  function tree(items, c, P, T, s) {
    if (T < TT) return; const t = T - TT, D = P.view([-1500, YT, -1240])[2], Q = p => P.proj(slipP(p, s)), k1 = P.f / D, sw = p => add(p, [14 * sin(T * 0.8 + p[1] * 0.002) * unit((p[1] - YT) / 1400), 0, 0]);
    items.push({ d: D - 40, draw: () => {
      const tr = TREE(), dk = tint('#4a3a2c', '#1c3a40', 0.4 * (1 - bright(T)));
      for (const pass of [0, 1]) for (const l of tr.L) { const u = go(t, l.t0, l.t0 + l.dur); if (u <= 0) continue; const e = 1 - (1 - u) ** 2, n = e * 6, q = []; for (let i = 0; i <= 6; i++) { if (i > n + 1) break; const p = i <= n ? l.pts[i] : mid(l.pts[i - 1], l.pts[i], n - i + 1), a = Q(sw(p)); if (a) q.push([a[0], a[1], max(0.6, l.w * k1 * (1 - i / 6 * 0.5) * (0.35 + 0.65 * e) * (i > n ? 0.5 : 1))]); } if (q.length < 2) continue;
        const A = [], Z = [], f = pass ? 0.34 : 0.5; q.forEach((p, i) => { const a = q[max(0, i - 1)], b = q[min(q.length - 1, i + 1)], L1 = hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L1, ny = (b[0] - a[0]) / L1; const o = pass ? -0.13 * p[2] * Math.sign(nx || 1) : 0; A.push([p[0] + nx * p[2] * f + (pass ? -abs(o) : 0), p[1] + ny * p[2] * f]); Z.push([p[0] - nx * p[2] * (pass ? 0.12 : f) - (pass ? abs(o) : 0), p[1] - ny * p[2] * (pass ? 0.12 : f)]); }); poly(c, [...A, ...Z.reverse()], pass ? light(dk, 0.24) : dk); }
      // roots grip the broken street
      if (t > 0.4) for (let i = 0; i < 7; i++) { const a = i / 7 * tau, r = 420 * rise(t, 0.4, 2.4) * (0.7 + 0.5 * noise(i)), p = Q([-1290, YT + 150, -1200]), q = Q([-1290 + cos(a) * r * 0.5, YT + 60, -1200 + sin(a) * r * 0.4]), e = Q([-1290 + cos(a) * r, YT + 4, -1200 + sin(a) * r * 0.7]); if (p && q && e) { line(c, [p, q], dk, 80 * k1); line(c, [q, e], dk, 46 * k1); } }
      const L = [...tr.tips].sort((a, b) => b.p[2] - a.p[2]); for (const f of L) { if (LITE && f.k % 3 === 2) continue; const u = go(t, f.t0, f.t0 + 1.5); if (u <= 0) continue; const e = 1 - (1 - u) ** 3 + 0.12 * sin(u * PI), p = Q(sw(f.p)); if (p) billow(c, leafP()[f.k % 3], p[0], p[1], f.r * (LITE ? 1.18 : 1) * e * k1, 0.96, 0.05 * sin(T * 0.6 + f.k)); }
    } });
    // the leaves it shakes loose as it opens
    if (t > 2 && t < 12) items.push({ d: D - 700, draw: () => { for (let i = 0; i < some(90, 0.6); i++) { const u = (t - 2.2 - 1.8 * noise(i)) / (4 + 3 * noise(i + 5)); if (u <= 0 || u >= 1) continue; const a = noise(i * 3) * tau, r = 500 + 1500 * noise(i * 7), p = Q([-1800 + cos(a) * r * (1 - (1 - u) ** 2) + 160 * sin(u * 7 + i), YT + 1300 + sin(a) * r * 0.7 * (1 - (1 - u) ** 2) - 1500 * u * u, -1300 - 500 * noise(i)]); if (p) { c.save(); c.translate(p[0], p[1]); c.rotate(u * 9 + i); c.scale(1, 0.3 + 0.7 * abs(cos(u * 8 + i))); disc(c, 0, 0, (28 + 26 * noise(i + 2)) * k1 * 1.2, ['#a7e571', '#6cbc4c', '#e4f49a'][i % 3]); c.restore(); } } } });
  }
  // ---- The ring road round the statue: twelve slabs that the city of 3000 sets in the air, and in the end its belt. ----
  const RING0 = 1250, ringAt = T => { // [radius, height, tilt]
    const u = rise(T, 137.5, 148.8), y = YT + 900, k = go(T, 149.2, LOCK); if (T < 137.5) return [RING0, y, 0]; const h = lerp(lerp(y, y + 160, rise(T, 137.5, 139.5)), N + 24, rise(T, 139.8, 148.8)), r = lerp(RING0, 1040, unit((y + 160 - h) / 900)); return [lerp(r, 856, k * k), h - 24 * k, 0.07 * sin(u * PI) * sin(T * 1.3)]; };
  const slabM = lazy(() => { const w = 2 * RING0 * sin(PI / 12) * 1.03, wh = mats.paint('#eef2e6'), st = mats.metal('#8fa0a4', { metal: 0.5 }), dk = mats.paint('#256576'), li = mats.glow ? mats.glow('#b8f07a') : mats.paint('#b8f07a', { emit: 0.8 }); return join(box(w, 170, 90, wh), move(block0(w * 0.98, 60, 30, dk, { bevel: 0 }), { at: [0, -34, -52] }), over(move(block0(w * 0.9, 20, 8, li, { bevel: 0 }), { at: [0, -20, -70] }), 6), box(w, 30, 130, st, [0, 98, -6]), box(w, 30, 130, st, [0, -98, -6])); });
  // The buckle: part 21's round hub, a season's hourglass in it.
  const buckleM = lazy(() => { const st = mats.metal('#d4dadc', { metal: 0.5 }), dk = mats.paint('#256576'), rd = mats.paint('#c8312e'), li = mats.paint('#c4f58a', { emit: 0.7 }), front1 = (pts, z, d, m) => move(plate0(pts, d, m, { bevel: 0, fan: true }), { at: [0, 0, z] }), ring1 = (r, n = LITE ? 16 : 28) => list(n, i => [r * cos(-i / n * tau), r * sin(-i / n * tau)]).reverse(); return join(front1(ring1(330), -120, 130, st), over(front1(ring1(270), -150, 60, dk), 8), over(front1([[-150, 190], [150, 190], [0, 0]].reverse(), -175, 40, li), 16), over(front1([[0, 0], [150, -190], [-150, -190]].reverse(), -175, 40, li), 16), ...sides.map(d => box(170, 330, 90, rd, [d * 390, 0, -70]))); });
  function ringRoad(items, c, P, T, B, s) {
    if (T < 78.8) return; const [r, y, tl] = ringAt(T), big = lerp(1, 1.3, rise(T, 143, 149)), down1 = T > 137.5, s1 = down1 ? { dy: (s?.dy || 0) * (1 - rise(T, 139, 146)), a: (s?.a || 0) * (1 - rise(T, 139, 146)) } : s, bump = T > LOCK ? 0.03 * sin(min(1, (T - LOCK) * 4) * PI) : 0;
    for (let i = 0; i < 12; i++) {
      const a = -PI / 2 + i / 12 * tau, buck = i === 0, t0 = 78.8 + ((i * 5) % 12) * 0.42, u = go(T, t0, t0 + 1.5); if (u <= 0) continue; const e = 1 - (1 - u) ** 3, hitBy = i === 3 || i === 2, k = hitBy ? hold(T, HIT + 0.1, HIT + 0.7, 109.4, 111) : 0, rr = r * (1 + bump) + (i % 2 ? -46 : 0) * unit((RING0 - r) / 200) + 900 * (1 - e);
      const TX = turn(0.26 * (1 - rise(T, 139.5, 146)) + tl, 0, 0), tip = p => add([0, y, 0], app(TX, sub(p, [0, y, 0]))), at = tip([cos(a) * rr, y + 1100 * (1 - e) * (i % 2 ? 1 : -0.4) - 330 * k, sin(a) * rr]), R1 = mul(mul(turn(0, 0, s1?.a || 0), TX), mul(turn(0, -a - PI / 2, 0), turn((1 - e) * 2 + 0.5 * k, (1 - e) * 1.5, 0.24 * k * (i === 3 ? 1 : -1)))), p = slipP(at, s1);
      items.push({ d: P.view(p)[2] - (buck ? 200 : 0), draw: () => { paint(faces(c, P, slabM(), { at: p, R: R1, scale: big }, B)); if (buck) paint(faces(c, P, buckleM(), { at: slipP(tip([0, y + 1100 * (1 - e) * -0.4, -rr - 30]), s1), R: R1, scale: 0.62 * big ** 1.4 }, B)); } });
    }
    // the light that runs round it when it locks, and the thud it comes in with
    if (T > LOCK) items.push({ d: P.view([0, y, -r])[2] - 300, draw: () => { const u = T - LOCK, q = P.proj([0, N, -r - 60]); if (!q) return; const k = P.f / q[2]; lay(c, () => { glow(c, q[0], q[1], 1500 * k, '#c8ff9a', 0.8 * hold(u, 0, 0.5, 3, 7) + 0.18); const w = rise(u, 0.1, 1.7); for (const d of sides) { const L = arc(P, r + 80, N - 20, true, null, 24); if (L.length > 4) { const m = (L.length - 1) / 2, n = m * w, z = []; for (let i = 0; i <= n; i++) z.push(L[round(m + d * i)]); if (z.length > 1) { line(c, z, rgba('#e4ffb8', 0.85 * (1 - 0.6 * rise(u, 2, 6))), 7); } } } }); } });
  }
  // ---- Traffic of 3000: it starts as one paper plane. ----
  const LANES = [[1950, 1700, 1900, 0.05, 0.13, 15, 78.4], [2150, 1900, 2350, -0.07, -0.1, 15, 79.6], [1500, 1350, 2900, 0.1, 0.17, 12, 80.6], [2250, 2100, 1250, 0.03, -0.12, 15, 81.6], [1800, 1500, 3250, -0.05, 0.12, 10, 83]];
  function traffic(items, c, P, T, s) {
    if (T < 78.4) return; const W = T < 126 ? T : 126 + 2.6 * (1 - Math.exp(-(T - 126) * 0.4)) + max(0, frozen(T) - 131) * (T > LOCK ? 0.4 : 0.16), scare = hold(T, 95.4, 97, 100, 105), tug = rise(T, 134.6, 138) * (1 - rise(T, LOCK + 2, LOCK + 7)), [rr, ry] = ringAt(T), L = [];
    LANES.forEach(([rx, rz, y, tl, sp, n0, t0], j) => { const n = some(n0, 0.7), open1 = go(T, t0, t0 + 3.4); for (let i = 0; i < n; i++) { if (i / n > open1) break; const at = (w, sc) => { const a = (i + 0.4 * noise(i + j * 20)) / n * tau + w * sp * 2; return [cos(a) * rx * (1 + sc * 0.12 * (noise(i * 3 + j) - 0.3)), YT + y + tl * rx * cos(a) + sc * 900 * (noise(i * 7 + j * 5) - 0.4), sin(a) * rz]; };
      let p = at(W, scare), q = at(W - (T < LOCK ? 0.6 : 0.36) * (1 + scare), scare); if (tug > 0 && (i + j) % 3 === 0) { const a = (i * 7 + j * 3) / 12 * tau, z = [cos(a) * (rr + 170), ry + 150 + 40 * sin(T * 3 + i), sin(a) * (rr + 170)]; p = mid(p, z, tug); q = add(p, [-90 * sin(a) * (1 - tug * 0.6), 30, 90 * cos(a) * (1 - tug * 0.6)]); } L.push([slipP(p, s), slipP(q, s), j]); } });
    for (const [p, q, j] of L) { const v = P.view(p)[2]; items.push({ d: v, draw: () => { const a = P.proj(p), b = P.proj(q); if (!a || !b) return; const k = P.f / a[2]; c.lineCap = 'round'; line(c, [b, a], rgba(['#bff58a', '#ffe08a', '#9af0e4', '#ffb87a', '#e4ffc4'][j], 0.7), 54 * k); line(c, [mid2D(b, a, 0.55), a], '#fffdf0', 62 * k); disc(c, a[0], a[1], 40 * k, white); } }); }
  }
  const mid2D = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
  // ---- The ground of 3000: a slab with a hole in it, and under it the sand of a thousand years with today's street in it. ----
  const HOLE = 1130, drained = T => rise(T, 130.4, 146);
  function ground3(c, P, T, s) {
    const u = bright(T), far = arc(P, FLOOR - 150, YT, false, s), nr = arc(P, FLOOR - 150, YT, true, s); if (P.pos[1] > YT && far.length && nr.length) { c.beginPath(); trace(c, far); trace(c, [...nr].reverse(), false); c.closePath(); c.fillStyle = lerpC(u, '#7a6a4e', '#8a9a6a', '#a8c088'); c.fill();
      const W2 = tint('#5c5444', '#e0ecd4', u), z = q => slipP(q, s); flat(c, P, [[-1300, YT, -1720], [1300, YT, -1720], [1650, YT, -1360], [-1650, YT, -1360]].map(z), W2); if (drained(T) > 0.1) { const q = arc(P, HOLE, YT, false, s), w = arc(P, HOLE, YT, true, s); c.beginPath(); trace(c, q); trace(c, [...w].reverse(), false); c.closePath(); c.fillStyle = rgba('#241c18', unit(drained(T) * 3)); c.fill(); } }
  }
  const STRATA = [[60, 200, '#6a4c30'], [200, 340, '#a8783e'], [340, 470, '#7c5a38'], [470, 590, '#c2904a'], [590, 612, '#4a4440'], [612, 700, '#8e7650']];
  function bowl(c, P, T, s, [L0, R0]) {
    const dr = drained(T), top = lerp(700, 70, dr), at = (r, y, near) => arc(P, r, N + y, near, s), band = (a, b, col) => { const A = at(rAt(a) - 8, a, true), B1 = at(rAt(b) - 8, b, true); if (A.length < 4 || B1.length < 4) return; const l = [], r = []; for (let i = 1; i < 4; i++) { const h = lerp(a, b, i / 4), q = at(rAt(h) - 8, h, true); if (q.length) { l.push(q[0]); r.push(q[q.length - 1]); } } c.beginPath(); trace(c, B1); trace(c, [...r].reverse(), false); trace(c, [...A].reverse(), false); trace(c, l, false); c.closePath(); const x0 = B1[0][0], x1 = B1[B1.length - 1][0], g = c.createLinearGradient(x0, 0, x1, 0), k = tint(col, '#16282c', 0.3 * (1 - bright(T))); g.addColorStop(0, deep(k, 0.5)); g.addColorStop(0.28, light(k, 0.16)); g.addColorStop(0.55, k); g.addColorStop(1, deep(k, 0.62)); c.fillStyle = g; c.fill(); };
    if (dr < 1) { for (const [a, b, col] of STRATA) if (a < top) band(a, min(b, top), col);
      // grains in it, and what is left of our street: a sign, a wheel, a bottle
      for (let i = 0; i < some(90, 0.6); i++) { const h = 80 + 600 * noise(i * 3); if (h > top - 10) continue; const a = PI + (noise(i * 7) - 0.5) * 2.7 + atan2(P.pos[0], -P.pos[2]) * -1, r = rAt(h) - 4, p = P.proj(slipP([r * sin(a), N + h, r * cos(a)], s)); if (p) grain(c, p[0], p[1], (10 + 16 * noise(i)) * P.f / p[2] * 1.2, i, 0.8); }
      const rel = (x, h, f) => { if (h > top - 40) return; const r = rAt(h), p = P.proj(slipP([x, N + h, -sqrt(max(0, r * r - x * x))], s)); if (p) { c.save(); c.translate(p[0], p[1]); const k = P.f / p[2]; c.scale(k, k); f(); c.restore(); } };
      rel(-900, 400, () => { c.rotate(0.5); line(c, [[0, 130], [0, -60]], '#6a6a66', 16); disc(c, 0, -80, 62, '#c84a3a'); disc(c, 0, -80, 44, '#e8e0cc'); line(c, [[-30, -80], [30, -80]], '#c84a3a', 16); }); rel(640, 360, () => { c.lineWidth = 12; c.strokeStyle = '#3c3a38'; c.beginPath(); c.arc(0, 0, 80, 0, tau); c.stroke(); for (let i = 0; i < 4; i++) line(c, [[80 * cos(i * 0.785), 80 * sin(i * 0.785)], [-80 * cos(i * 0.785), -80 * sin(i * 0.785)]], '#5a5650', 4); }); rel(1250, 520, () => { c.rotate(-0.4); c.fillStyle = '#7fb4a8'; c.fillRect(-60, -34, 120, 68); c.fillStyle = '#4a5a58'; c.fillRect(-48, -24, 66, 48); }); }
    // the slab's own edge
    const A = at(rAt(700) - 6, 700, true), B1 = at(rAt(640) - 6, 640, true); if (A.length > 3 && B1.length > 3) { c.beginPath(); trace(c, A); trace(c, [...B1].reverse(), false); c.closePath(); const g = c.createLinearGradient(A[0][0], 0, A[A.length - 1][0], 0), k = lerpC(bright(T), '#6e6656', '#a8ac94', '#e8eedc'); g.addColorStop(0, deep(k, 0.4)); g.addColorStop(0.3, k); g.addColorStop(1, deep(k, 0.5)); c.fillStyle = g; c.fill(); }
  }
  // Today's sand: it lies along the glass, less of it after every change, until there is none.
  const supply = T => 1 - 0.2 * rise(T, 34, 46) - 0.26 * rise(T, 59, 69) - 0.24 * rise(T, 75, 84) - 0.08 * rise(T, 91, 95) - 0.22 * rise(T, 104, 121);
  function drifts(c, P, T, near) {
    const u = supply(T); if (u <= 0.02) return; const n = LITE ? 18 : 30, a0 = atan2(P.pos[0], P.pos[2]), H = a => { const f = 0.5 - 0.5 * cos(a - PI); return (70 + 640 * f ** 0.8 * (0.75 + 0.35 * sin(a * 3 + 1))) * u; }, W1 = a => 260 + 240 * (0.5 - 0.5 * cos(a - PI)); // low in front, high behind
    const top = [], foot = []; for (let i = 0; i <= n; i++) { const a = near ? a0 + PI / 2 - i / n * PI : a0 + PI / 2 + i / n * PI, h = H(a), p = P.proj([(rAt(4700 - h) - 14) * sin(a), h, (rAt(4700 - h) - 14) * cos(a)]), q = P.proj([(near ? FLOOR + 10 : FLOOR - W1(a) * u) * sin(a), 0, (near ? FLOOR + 10 : FLOOR - W1(a) * u) * cos(a)]); if (p && q) { top.push(p); foot.push(q); } }
    if (top.length < 4) return; c.beginPath(); trace(c, top); trace(c, [...foot].reverse(), false); c.closePath(); const g = c.createLinearGradient(top[0][0], 0, top[top.length - 1][0], 0), k = tint('#e8b458', '#7a5a78', 0.5 * late(T) + 0.15 * dusk(T)); g.addColorStop(0, deep(k, 0.25)); g.addColorStop(0.3, light(k, 0.28)); g.addColorStop(0.7, k); g.addColorStop(1, deep(k, 0.42)); c.fillStyle = g; c.fill(); line(c, top, rgba('#fff0c0', 0.5), 2);
  }
  // ---- The neck gives way: cracks, splinters, and the sand of 3000 pours down through it. ----
  const CRACKS = lazy(() => list(9, i => { let a = PI + (i - 4) * 0.3, h = 30 * sin(i * 5); const q = [[a, h]]; for (let k = 0; k < 9; k++) { a += (noise(i * 7 + k) - 0.5) * 0.42; h += (i % 2 ? 1 : -1) * (30 + 70 * noise(i * 11 + k)); q.push([a, h]); } return q; }));
  function cracks(c, P, T, s) { const u = rise(T, 126.8, 133.5); if (u <= 0 || T > 140) return; const al = 1 - rise(T, 134, 139); CRACKS().forEach((q, i) => { const n = clamp(u * 1.5 - i * 0.055, 0, 1) * (q.length - 1); if (n <= 0) return; const L = []; for (let k = 0; k <= n + 1 && k < q.length; k++) { const w = k <= n ? q[k] : [lerp(q[k - 1][0], q[k][0], n - k + 1), lerp(q[k - 1][1], q[k][1], n - k + 1)], r = rAt(abs(w[1])) + 6, p = P.proj(slipP([r * sin(w[0]), N + w[1], r * cos(w[0])], w[1] > 0 ? s : null)); if (p) L.push(p); } if (L.length > 1) { line(c, L, rgba('#0f3a40', 0.6 * al), 6); line(c, L, rgba(white, 0.95 * al), 2.6); } }); }
  const SHARDS = lazy(() => list(some(46, 0.7), i => { const a = noise(i * 3) * tau, r0 = 830; return { a, r0, h: (noise(i * 5) - 0.5) * 300, t0: lerp(133.2, 149.6, (i / 46) ** 0.8), v: 120 + 260 * noise(i * 7), up: 160 * noise(i * 9), sz: 60 + 130 * noise(i * 11), q: list(3 + i % 2, k => [cos(k * 1.9 + i) * (0.7 + 0.5 * noise(i + k)), sin(k * 1.9 + i) * (0.7 + 0.5 * noise(i * 2 + k))]) }; }));
  function shards(c, P, T, near) { if (T < 133.2) return; const W = frozen(T), al = 1 - rise(T, 163, 166); if (al <= 0) return; for (const q of SHARDS()) { const t = W - q.t0; if (t <= 0) continue; const r = q.r0 + q.v * t, y = N + q.h + q.up * t - 260 * t * t, x = r * sin(q.a), z = r * cos(q.a); if (y < 0 || z < 0 !== near) continue; const p = P.proj([x, y, z]); if (!p) continue; const k = P.f / p[2] * q.sz, an = t * (1 + q.v * 0.008), sq = 0.35 + 0.65 * abs(cos(t * 1.7 + q.a)), v = q.q.map(([a, b]) => { const X2 = a * cos(an) - b * sin(an), Y2 = a * sin(an) + b * cos(an); return [p[0] + X2 * k, p[1] + Y2 * k * sq]; }); poly(c, v, rgba('#c8fff0', 0.42 * al)); line(c, [...v, v[0]], rgba(white, 0.85 * al), 1.6); } }
  const POUR = [130.6, LOCK];
  function pour(c, P, T, near = true) {
    if (T < POUR[0]) return; const W = frozen(T), al = 1 - 0.5 * rise(T, 176, 186), on = rise(T, POUR[0], 134) * (1 - rise(T, LOCK, LOCK + 0.7)), g = 900, low = go(T, POUR[0], POUR[0] + 3);
    if (on > 0.01) { const y1 = lerp(N, BASE - 40, low * low), w = 70 + 170 * rise(T, 131, 140), a = P.proj([0, N + 200, 0]), b = P.proj([0, y1, 0]); if (a && b) { const wa = w * P.f / a[2], wb = w * 1.9 * P.f / b[2], x = (a[0] + b[0]) / 2, gr = c.createLinearGradient(x - wb, 0, x + wb, 0); gr.addColorStop(0, rgba('#b87c34', 0)); gr.addColorStop(0.25, rgba('#dc9c44', 0.55 * on)); gr.addColorStop(0.42, rgba('#ffe09a', 0.8 * on)); gr.addColorStop(0.7, rgba('#d08e3c', 0.6 * on)); gr.addColorStop(1, rgba('#8a5424', 0)); poly(c, [[a[0] - wa, a[1]], [a[0] + wa, a[1]], [b[0] + wb, b[1]], [b[0] - wb, b[1]]], gr); for (let i = 0; i < 22; i++) { const u = frac(noise(i * 3) + W * (0.5 + 0.3 * noise(i))), v = min(1, u + 0.12 + 0.16 * noise(i * 5)), x = (noise(i * 7) - 0.5) * 1.7; line(c, [[a[0] + x * lerp(wa, wb, u), lerp(a[1], b[1], u)], [a[0] + x * lerp(wa, wb, v), lerp(a[1], b[1], v)]], rgba(i % 3 ? '#fff0bc' : '#a06a2c', 0.5 * on), 2 + 4 * noise(i)); } if (near && low >= 1) for (let i = 0; i < 9; i++) { const u = frac(W * 0.4 + i / 9), p = P.proj([(i - 4) * 190 * (0.6 + u), BASE + 30 + 260 * u, -500]); if (p) billow(c, dustP()[i % 3], p[0], p[1], (170 + 330 * u) * P.f / p[2], 0.6 * on * sin(u * PI), i); } } }
    const n = some(640, 0.6); for (let i = 0; i < n; i++) { const dur = 2.9 + 0.6 * noise(i * 3), ph = noise(i * 7) * dur, k0 = floor((W - POUR[0] - ph) / dur); if (W - POUR[0] - ph < 0) continue; const t = W - POUR[0] - ph - k0 * dur, sd = i * 13 + k0 * 7, an = noise(sd) * tau, big = noise(i * 5), r = 60 + (70 + 1150 * noise(sd + 3) ** 1.6) * t * 0.62; let y = N + 120 - g * t * t / 2 * (0.8 + 0.4 * noise(sd + 1)); const x = cos(an) * r, z = sin(an) * r - 0.0 * r; if (y < 30) { const f = (30 - y) / 700; y = 30 + 260 * sin(min(1, f) * PI) * noise(sd + 2); if (f > 1) continue; } if ((z < 0) !== near) continue; const p = near1(P, [x * (y < 1300 ? 1.5 : 1), y, z * (y < 1300 ? 1.7 : 1)]); if (!p) continue; grain(c, p[0], p[1], min(26, (26 + 52 * big) * P.f / p[2]), i, al, T < LOCK ? t * 5 + i : i); }
  }
  // ---- People: a kid who draws, a woman who mends the lamp, a girl with a paper plane. ----
  const HEAD = 1.36, folk = lazy(() => {
    const mop = mats.plastic('#3a2216'), spikes = join(...[[0, 25, 1, 0.1, 0], [6, 23, -2, 0.25, -0.75], [-6, 23, -2, 0.25, 0.75], [4, 24, 6, -0.7, -0.4], [-4, 24, 6, -0.7, 0.4], [8.4, 17, 3, 0, -1.3], [-8.4, 17, 3, 0, 1.3], [0, 18, 10, -1.35, 0], [3, 22, -8, 1.25, -0.25], [-3.6, 22, -8, 1.3, 0.3]].map(([x, y, z, a, b]) => move(lathe0([[4.8, 0], [2.9, 5], [0, 9]], LITE ? 4 : 6, mop), { at: [x, y, z], turn: [a, 0, b] })));
    const tails = join(...sides.map(s => tube0([[s * 8, 17, 5], [s * 15, 14, 7], [s * 16, 3, 8], [s * 14, -5, 6]], u => 4.4 - 2.6 * u, LITE ? 5 : 7, mats.plastic('#1f1512'))), ...sides.map(s => move(ball0(2.4, mats.paint('#f07a5a'), 6, 4), { at: [s * 10, 16.6, 6] })));
    const chalkM = move(lathe0([[0, 0], [1.7, 0.2], [1.9, 11], [0, 11.4]], 7, mats.matte('#ffffff')), { at: [0, -12, -5], turn: [-1.9, 0, 0] });
    const young = (F, bx, ty, h = HEAD) => { for (const q of [0, 1]) for (const p of F.parts({}, {}, q)) { const k = p.b === 'head' ? h : p.b.startsWith('foot') ? 1.16 : 0; if (k) for (const v of p.M.V) { if (p.b === 'head') { v[0] *= k / bx; v[1] *= k / ty; v[2] *= k / bx; } else { v[0] *= k; v[2] *= k; } } } F.hd = h; return F; };
    return {
      kid: young(figure('person', { look: { skin: '#eab890', hair: '#3a2216', jacket: '#a4d04e', lapel: '#7fae38', shirt: '#fbf6e6', tie: '#fbf6e6', trousers: '#3d5c80', shoe: '#e4563a' }, drop: ['badge', 'cap', 'face'], add: { head: spikes, handR: chalkM }, tall: 0.62, build: 0.62 }), 0.62, 0.62, 1.14),
      fixer: young(figure('person', { look: { skin: '#c98f68', hair: '#2a1a14', jacket: '#3f74ac', lapel: '#f0e25a', shirt: '#f0e25a', tie: '#3f74ac', trousers: '#34587e', shoe: '#6a4a34', cap: '#f2c22e', peak: '#d8a41c' }, drop: ['badge', 'face'], tall: 0.92, build: 0.86 }), 0.86, 0.92, 1.06),
      girl: young(figure('person', { look: { skin: '#f2c6a2', hair: '#1f1512', jacket: '#f4efe2', lapel: '#4a6a9a', shirt: '#4a6a9a', tie: '#d8463a', trousers: '#4a6a9a', shoe: '#5a3a30' }, drop: ['badge', 'cap', 'face'], add: { head: tails }, tall: 0.72, build: 0.68 }), 0.68, 0.72, 0.98)
    };
  });
  // q: { who, x, y, z, yaw, pose, eyes, mouth: 'smile' | 'flat' | 'oh', brow, reach: { R: world point for the right hand, L } }
  function solveReach(F, place, pose, s, goal, low) { // the shoulder and elbow turn until the hand is where it has to be
    const A = 'arm' + s, E = 'fore' + s, a0 = pose[A] || [0, 0, 0], e0 = pose[E] || [0, 0, 0], sg = s === 'L' ? 1 : -1; let x = [a0[0] || 0.9, a0[2] || 0.2 * sg, e0[0] || 0.9];
    const err = v => { const J = F.solve(place, { ...pose, [A]: [v[0], 0, v[1]], [E]: [v[2], 0, e0[2]] })['hand' + s]; return sub(J.z, goal); };
    for (let it = 0; it < 7; it++) { const r = err(x), G = x.map((_, i) => { const y = [...x]; y[i] += 0.02; return mulS(sub(err(y), r), 50); }), A3 = [0, 1, 2].map(i => [0, 1, 2].map(j => dot(G[i], G[j]) + (i === j ? 30 : 0))), b = G.map(g => -dot(g, r)), det = (a, q, d) => dot(a, cross(q, d)), D0 = det(...A3) || 1, dx = [0, 1, 2].map(k => { const M = A3.map((row, i) => row.map((v, j) => j === k ? b[i] : v)); return det(...M) / D0; }); x = x.map((v, i) => v + clamp(dx[i], -0.6, 0.6)); x[0] = clamp(x[0], -0.8, low ? 1.25 : 3.1); if (low) x[1] = clamp(x[1], -0.6, 0.6); x[1] = clamp(x[1], s === 'L' ? -0.7 : -1.7, s === 'L' ? 1.7 : 0.7); x[2] = clamp(x[2], 0, 2.4); }
    return { ...pose, [A]: [x[0], 0, x[1]], [E]: [x[2], 0, e0[2]] };
  }
  const ohM = lazy(() => over(move(ball0(1, mats.matte('#7a2a24'), 10, 6), { scale: [1, 1.2, 0.5] }), 1.5));
  function person(items, c, P, T, q) {
    const F = folk()[q.who], place = { x: q.x, y: q.y || 0, z: q.z, yaw: q.yaw || 0, scale: 1 }, m = P.view([q.x, (q.y || 0) + 60, q.z]), px = P.f / m[2]; if (m[2] < 30 || px * 115 < 7 || abs(m[0]) * px > seen.x1 + 200 * px) return;
    items.push({ d: m[2] + (q.d || 0), draw: () => {
      let ps = q.pose; for (const s of ['R', 'L']) if (q.reach?.[s]) ps = solveReach(F, place, ps, s, q.reach[s], q.pose.legL?.[0] > 1.5);
      const J0 = F.solve(place, ps).head, J = { ...J0, s: J0.s * F.hd }, at = v => at3(J.a, J.WY, J.s, v), more = q.mouth === 'oh' ? [{ b: 'mouth', j: J, M: ohM(), place: { at: at([0, 5, -9.2]), R: J.WY, scale: 2.6 * J.s } }] : [];
      F.draw(c, P, place, ps, T, { L: lampNow, lean: seen, also: more.length ? () => more : undefined, fine: LITE ? 260 : 170 });
      const fw = app(J.WY, [0, 0, -1]), to = norm(sub(P.pos, at([0, 12, 0]))); if (dot(fw, to) < 0.2 || px * J.s < 0.25) return;
      for (const d of sides) { const s = P.proj(at([d * 3.8, 12, -9.6])); if (!s || dot(app(J.WY, norm([d * 0.45, 0, -1])), to) < 0.1) continue; const k = P.f / s[2] * J.s, o = q.eyes ?? 1; if (o < 0.25) { const a = P.proj(at([d * 3.6 - 1.9, 12.6, -9.6])), b = P.proj(at([d * 3.6 + 1.9, 12.6, -9.6])); if (a && b) { c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(s[0], s[1] + 1.8 * k, b[0], b[1]); c.strokeStyle = '#2a1a14'; c.lineWidth = 0.9 * k; c.stroke(); } } else { c.save(); c.translate(s[0], s[1]); c.scale(1, 1.4 * o); disc(c, 0, 0, 2.2 * k, '#2a1a14'); c.restore(); disc(c, s[0] - 0.6 * k, s[1] - 1 * k * o, 0.8 * k, white); }
        const a = P.proj(at([d * 2, 17.6 + (q.brow || 0) * 1.6, -9.8])), b = P.proj(at([d * 5.4, 16.9 + (q.brow || 0) * 0.8, -9.2])); if (a && b) line(c, [a, b], F.look.hair, 0.9 * k); }
      if (q.mouth !== 'oh') { const f = q.mouth === 'flat' ? 5.6 : 3.8, a = P.proj(at([-2.8, 6, -9.4])), b = P.proj(at([2.8, 6, -9.4])), e = P.proj(at([0, f, -9.8])); if (a && b && e) { c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(e[0], e[1], b[0], b[1]); c.strokeStyle = '#9a4a3c'; c.lineWidth = 1.1 * P.f / e[2] * J.s; c.stroke(); } }
    } });
    // a soft shade under the feet
    const g = P.proj([q.x, (q.y || 0) + 0.5, q.z]); if (g && !q.y && P.pos[1] > 20) items.unshift({ d: 1e8, draw: () => { c.save(); c.translate(g[0], g[1]); c.scale(1, max(0.06, P.pos[1] / g[2])); disc(c, 0, 0, 25 * px, 'rgba(40,20,40,.16)'); disc(c, 0, 0, 18 * px, 'rgba(40,20,40,.2)'); c.restore(); } });
  }
  let lampNow = null;
  const blink = (T, n) => 1 - hold(frac((T + n * 1.7) / 4.3) * 4.3, 0.1, 0.17, 0.2, 0.3), blendP = rig.blend;
  const STAND = { chest: [0.03, 0, 0], armL: [0.06, 0, 0.16], armR: [0.06, 0, -0.16], foreL: [0.24, 0, 0], foreR: [0.24, 0, 0], legL: [0.02, 0, 0.07], legR: [-0.02, 0, -0.07] };
  const SQUAT = { root: [0, -56, 4], hips: [0.1, 0, 0], chest: [0.66, 0, 0], head: [-0.12, 0, 0], legL: [1.75, 0, 0.36], legR: [1.75, 0, -0.36], shinL: [-2.15, 0, 0], shinR: [-2.15, 0, 0], footL: [0.35, 0, 0], footR: [0.35, 0, 0], armL: [0.7, 0, 0.1], armR: [0.7, 0, -0.1], foreL: [0.5, 0, 0], foreR: [0.5, 0, 0] };

  const LAND = { root: [0, -16, 0], chest: [0.3, 0, 0], legL: [0.8, 0, 0.2], legR: [0.8, 0, -0.2], shinL: [-1.2, 0, 0], shinR: [-1.2, 0, 0], armL: [0.2, 0, 1.1], armR: [0.2, 0, -1.1], foreL: [0.4, 0, 0], foreR: [0.4, 0, 0] };

  // ---- The chalk drawing. x to the right, y up from the pavement, its middle at x = DX. ----
  const DX = 40, PICW = 260, PICH = 190, CK = LITE ? 2.6 : 3.8;
  const loopP = (x, y, r, n = 18, k = 1) => list(n + 2, i => [x + r * cos(i / n * tau) * k, y + r * sin(i / n * tau)]);
  const scrib = (x0, x1, y0, y1, n) => list(n * 2, i => [i % 2 ? x1 : x0, lerp(y1, y0, i / (n * 2 - 1))]);
  // [from, to, colour, width, points, belongs to the wrong version]
  const STROKES = (() => {
    const w = '#f6f2e8', r = '#e8503c', b = '#5a86e0', y = '#f4c840', g = '#b8ec6a', o = [], S1 = (a, z, col, wd, bad, ...paths) => { const n = paths.length; paths.forEach((p, i) => o.push([lerp(a, z, i / n), lerp(a, z, (i + 0.92) / n), col, wd, p, bad])); };
    S1(49, 51, w, 2.2, false, [[-31, 74], [-32, 18], [-8, 17], [-9, 73], [-31, 74]], [[9, 74], [8, 17], [33, 18], [31, 73], [9, 74]], [[-34, 18], [-42, 10], [-6, 10]], [[6, 10], [44, 10], [34, 18]]);
    S1(53, 58, w, 2.4, true, [[-30, 141], [-26, 171], [10, 164], [7, 133], [-31, 141]], loopP(-16, 154, 7), loopP(-1, 150, 3), [[-20, 141.5], [-10, 142.5], [2, 138]], [[-10, 168], [-14, 181], [-6, 184]]);
    S1(71, 73.4, w, 2.4, true, [[-28, 128], [27, 131], [20, 91], [-18, 89], [-28, 127]], [[-12, 129], [0, 110], [14, 130]]);
    S1(73.6, 76, w, 2.4, true, [[-28, 122], [-58, 108], [-74, 140], [-80, 152]], loopP(-82, 158, 7), [[27, 126], [42, 128], [50, 122]], loopP(53, 121, 3));
    o.push([SLIP, SLIP + 0.42, w, 2.6, [[27, 120], [60, 104], [96, 70], [122, 38]], true]);
    S1(104.5, 107.2, w, 2.4, false, [[-32, 130], [32, 130], [22, 90], [-22, 90], [-32, 130]], [[-15, 134], [-17, 158], [17, 158], [15, 134], [-15, 134]], [[-10, 148], [-3, 146]], [[3, 146], [10, 148]]);
    S1(107.3, 111.6, w, 2.4, false, [[-32, 127], [-60, 113], [-66, 122], [-64, 152], [-50, 152], [-52, 126], [-32, 118]], [[32, 127], [60, 113], [66, 122], [64, 152], [50, 152], [52, 126], [32, 118]], [[-8, 158], [-14, 170], [0, 164], [14, 170], [8, 158]]);
    S1(112.6, 113.9, b, 4.4, false, scrib(-27, 27, 96, 126, 9)); S1(113.9, 115.1, r, 4.2, false, scrib(-60, -40, 116, 124, 3), scrib(40, 60, 116, 124, 3), scrib(-38, -8, 12, 26, 4), scrib(8, 40, 12, 26, 4)); S1(115.1, 116.2, b, 4.2, false, scrib(-62, -53, 132, 150, 5), scrib(53, 62, 132, 150, 5), scrib(-28, -12, 32, 68, 7), scrib(12, 28, 32, 68, 7)); S1(116.2, 116.7, y, 3.4, false, [[-9, 160], [-12, 168], [0, 162], [12, 168], [9, 160]]);
    S1(176.4, 181.6, g, 4.6, false, [[-34, 86], [34, 86], [34, 77], [-34, 77], [-34, 85]], scrib(-31, -12, 78, 85, 3), scrib(12, 31, 78, 85, 3), loopP(0, 81.5, 10)); S1(181.6, 182.8, '#ffffff', 2.4, false, [[-5, 87], [5, 87], [-5, 76], [5, 76], [-5, 87]]);
    return o.sort((a, z) => a[0] - z[0]);
  })();
  const pointOn = (p, u) => { const L = p.slice(1).map((b, i) => hypot(b[0] - p[i][0], b[1] - p[i][1])), all = L.reduce((a, b) => a + b, 0); let s = unit(u) * all, i = 0; while (i < L.length - 1 && s > L[i]) s -= L[i++]; const k = L[i] ? s / L[i] : 0; return [lerp(p[i][0], p[i + 1][0], k), lerp(p[i][1], p[i + 1][1], k), all]; };
  // Everything that happens on the wall, in order: bits of line, and the sleeve that rubs the wrong robot out.
  const RUB = [102.4, 104.3], rubAt = T => { const u = go(T, ...RUB); return [lerp(-88, 122, u) + 6 * sin(u * 60), lerp(130, 78, rise(u, 0.5, 0.95)) + lerp(46, 62, u) * cos(u * 44)]; };
  const EVENTS = lazy(() => { const E = []; for (const [a, z, col, w, p] of STROKES) { const all = pointOn(p, 0)[2], n = max(2, ceil(all / 2.4)); for (let i = 0; i < n; i++) E.push({ t: lerp(a, z, (i + 1) / n), a: pointOn(p, i / n), b: pointOn(p, (i + 1) / n), col, w, i: E.length }); } for (let i = 0; i < 170; i++) { const t = lerp(...RUB, i / 169); E.push({ t, rub: rubAt(t) }); } return E.sort((x, y) => x.t - y.t); });
  let board = null, boardN = 0, boardT = -1;
  function chalkPic(T) {
    if (!board) board = texture(round(PICW * CK), round(PICH * CK), () => {}); const g = board.getContext('2d'), E = EVENTS(); if (T < boardT - 0.001) { g.clearRect(0, 0, board.width, board.height); boardN = 0; } boardT = T;
    const X1 = x => (x + PICW / 2) * CK, Y1 = y => (PICH - y) * CK; g.lineCap = 'round';
    while (boardN < E.length && E[boardN].t <= T) { const e = E[boardN++]; if (e.rub) { g.save(); g.globalCompositeOperation = 'destination-out'; const r = 34 * CK, G = g.createRadialGradient(X1(e.rub[0]), Y1(e.rub[1]), r * 0.2, X1(e.rub[0]), Y1(e.rub[1]), r); G.addColorStop(0, 'rgba(0,0,0,.42)'); G.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = G; g.fillRect(X1(e.rub[0]) - r, Y1(e.rub[1]) - r, 2 * r, 2 * r); g.restore(); continue; }
      for (let k = 0; k < 3; k++) { const j = q => (noise(e.i * 7 + k * 3 + q) - 0.5) * e.w * 0.8; line(g, [[X1(e.a[0] + j(1)), Y1(e.a[1] + j(2))], [X1(e.b[0] + j(3)), Y1(e.b[1] + j(4))]], rgba(e.col, 0.45 + 0.4 * noise(e.i + k)), e.w * CK * (0.3 + 0.3 * noise(e.i * 3 + k))); } }
    return board;
  }
  // Where the chalk is: on the line it draws, or on its way to the next one.
  function chalkAt(T) { let last = null, next = null; for (const s of STROKES) { if (T >= s[0] && T <= s[1]) return [...pointOn(s[4], (T - s[0]) / (s[1] - s[0])), true, s[2]]; if (s[1] < T) last = s; else if (!next) next = s; } const a = last ? pointOn(last[4], 1) : [0, 110], b = next ? pointOn(next[4], 0) : a, u = last && next ? rise(T, last[1], next[0]) : 0; return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), 0, false, next?.[2] || '#ffffff']; }

  // ---- The street itself. ----
  const G0 = [-1258, 1.5, -1322], PIT = [-1290, -1290], SP = [-1290, -1256], LAMP = [760, -1290], BOT = [-1190, 45, -1262];
  const wallPic = lazy(() => { const all = texture(1024, 256, (c, W, H) => { c.fillStyle = grad(c, 0, H, ['#c9c2b2', '#b3ab9a', '#8f8778']); c.fillRect(0, 0, W, H); for (let i = 0; i < 260; i++) { c.fillStyle = rgba(i % 2 ? white : '#4a4238', 0.05); c.fillRect(noise(i) * W, noise(i + 300) * H, 6 + 60 * noise(i + 9), 3 + 26 * noise(i + 4)); } c.fillStyle = 'rgba(60,50,44,.45)'; for (let i = 1; i < 8; i++) c.fillRect(i * W / 8 - 1, 0, 3, H); for (let j = 1; j < 4; j++) c.fillRect(0, j * H / 4, W, 2); for (let i = 0; i < 14; i++) { const x = noise(i * 3 + 1) * W; c.fillStyle = grad(c, 0, H * 0.7, ['rgba(70,60,50,.3)', 'rgba(70,60,50,0)']); c.fillRect(x, 0, 6 + 16 * noise(i), H * 0.7); } }); return list(4, i => texture(256, 256, c => c.drawImage(all, i * 256, 0, 256, 256, 0, 0, 256, 256))); });
  function lowGround(c, P, T, X, Y) {
    const ev = dusk(T) * 0.55 + late(T) * 0.45, nite = k => tint(k, '#262c52', 0.62 * ev), disc1 = list(30, i => [FLOOR * sin(i / 30 * tau), 0, FLOOR * cos(i / 30 * tau)]); flat(c, P, disc1, nite('#a89c8a')); const y = 0.2;
    const xr = z => sqrt(FLOOR * FLOOR - z * z); flat(c, P, [[-xr(1750) - 30, y, -1750], [xr(1750) + 30, y, -1750], [xr(1360) + 40, y, -1360], [-xr(1360) - 40, y, -1360]], nite('#6a6668')); flat(c, P, [[-xr(1360), y, -1360], [xr(1360), y, -1360], [xr(1150), y, -1150], [-xr(1150), y, -1150]], nite('#c4b8a2'));
    for (let i = 0; i < 9; i++) flat(c, P, [[-1260 + i * 290, y, -1562], [-1120 + i * 290, y, -1562], [-1120 + i * 290, y, -1548], [-1260 + i * 290, y, -1548]], nite('#e8e0cc')); for (const z of [-1366, -1750]) seg(c, P, [-1500, y, z], [1500, y, z], nite('#d8d0bc'), max(1, 12 * P.f / max(300, P.view([0, 0, z])[2])));
    for (let i = 0; i < 6; i++) flat(c, P, [[420 + i * 44, y, -1735], [444 + i * 44, y, -1735], [444 + i * 44, y, -1380], [420 + i * 44, y, -1380]], nite('#ece6d6'));
    const D = P.view([0, 0, -1250])[2]; if (hypot(P.pos[0], P.pos[2]) < 2700 && P.pos[1] < 1800) { const k = rgba('#4a4038', 0.3); for (let i = -34; i < 34; i++) { const x = i * 44; if (abs(x - P.pos[0]) > 700) continue; seg(c, P, [x, 0.3, -1360], [x, 0.3, -1150], k, 1.3); } for (let j = 1; j < 5; j++) seg(c, P, [-1500, 0.3, -1360 + j * 42], [1500, 0.3, -1360 + j * 42], k, 1.3); }
    // the lamp's pool of light, and the shade the wall and the houses stand in
    const on = lampOn(T); if (on > 0) { const p = P.proj([LAMP[0], 0, LAMP[1] - 40]); if (p && p[2] > 60) { const r = 330 * P.f / p[2], sq = clamp(P.pos[1] / hypot(p[2], 1), 0.05, 1); c.save(); c.globalCompositeOperation = 'lighter'; c.translate(p[0], p[1]); c.scale(1, sq); glow(c, 0, 0, r, '#ffcf80', 0.75 * on); c.restore(); } }
    // the square of earth the kid found
    const [px, pz] = PIT, d = P.view([px, 0, pz])[2]; if (d > 30 && d < 3500) { flat(c, P, [[px - 66, 0.4, pz - 66], [px + 66, 0.4, pz - 66], [px + 66, 0.4, pz + 66], [px - 66, 0.4, pz + 66]], nite('#8d8474')); flat(c, P, [[px - 54, 0.5, pz - 54], [px + 54, 0.5, pz - 54], [px + 54, 0.5, pz + 54], [px - 54, 0.5, pz + 54]], nite('#5c4230')); if (d < 700) { const wet = rise(T, 21, 23) * (1 - rise(T, 60, 80)); for (let i = 0; i < some(70, 0.6); i++) { const p = P.proj([px + (noise(i) - 0.5) * 100, 0.8, pz + (noise(i + 80) - 0.5) * 100]); if (p) disc(c, p[0], p[1], (1.2 + 2.2 * noise(i + 9)) * P.f / p[2], nite(['#7a5a40', '#46301f', '#94704e'][i % 3])); } if (wet) { const p = P.proj([px, 0.6, pz]); if (p) { c.save(); c.translate(p[0], p[1]); c.scale(1, clamp(P.pos[1] / p[2], 0.05, 1)); disc(c, 0, 0, 26 * wet * P.f / p[2], 'rgba(40,24,18,.5)'); c.restore(); } } } }
  }
  const lampOn = T => rise(T, 57.4, 58.4);
  function streetThings(items, c, P, T, B) {
    const m = M1(), ev = dusk(T) * 0.55 + late(T) * 0.45, add1 = (p, f, dd = 0) => { const d = P.view(p)[2]; if (d > 20) items.push({ d: d + dd, draw: () => f(P.f / d, d) }); }, nite = (k, a = 0.5) => tint(k, '#262c52', a * ev), near = hypot(P.pos[0], P.pos[2]) < 4600;
    // the building site's wall, with its coping, and what is drawn on it
    add1([0, 0, WZ], (k, d) => { const q = (u, v) => [lerp(-640, 640, u), lerp(262, 0, v), WZ]; for (let i = 0; i < 4; i++) wall(c, P, (u, v) => q((i + u) / 4, v), wallPic()[i], null, 0, '#262c52', 0.5 * ev); boxA(c, P, -650, 650, 258, 278, WZ - 12, WZ + 22, m.concrete, B);
      const on = lampOn(T); if (on > 0) { const p = P.proj([560, 150, WZ]); if (p) { c.save(); c.beginPath(); const z = [...list(13, i => q(i / 12, 0)), ...list(13, i => q(1 - i / 12, 1))].map(v => P.proj(v)).filter(v => v && v[2] > 25); if (z.length > 3) { trace(c, z); c.closePath(); c.clip(); c.globalCompositeOperation = 'lighter'; glow(c, p[0], p[1], 620 * k, '#ffb868', 0.42 * on); } c.restore(); } }
      if (T > 48 && k > 0.1) { const n = d < 700 ? 4 : 2; sheet(c, P, (u, v) => [DX + (u - 0.5) * PICW, PICH * (1 - v), WZ - 0.6], chalkPic(T), { nu: n, nv: n, alpha: true }); } }, 130);
    if (!near) { // from afar the lamp is a pole with a light
      add1([LAMP[0], 200, LAMP[1]], k => { seg(c, P, [LAMP[0], 0, LAMP[1]], [LAMP[0], 380, LAMP[1]], nite('#5c6468'), max(1.4, 14 * k)); seg(c, P, [LAMP[0], 380, LAMP[1]], [LAMP[0], 372, LAMP[1] - 70], nite('#5c6468'), max(1.2, 11 * k)); const p = P.proj([LAMP[0], 360, LAMP[1] - 70]); if (p && lampOn(T) > 0) { glow(c, p[0], p[1], 300 * k + 14, '#ffd890', 0.9 * lampOn(T)); disc(c, p[0], p[1], max(2.4, 22 * k), '#fffbe8'); } });
    } else {
      add1([LAMP[0], 200, LAMP[1]], () => { paint(faces(c, P, poleM(), { at: [LAMP[0], 0, LAMP[1]] }, B)); const p = P.proj([LAMP[0], 344, LAMP[1] - 72]), on = lampOn(T); if (p && T < 62) disc(c, p[0], p[1], 15 * P.f / p[2], '#8d9290'); if (p && on > 0) { const k = P.f / p[2]; glow(c, p[0], p[1], 300 * k, '#ffd890', 0.85 * on); disc(c, p[0], p[1], 15 * k, rgba('#fffbe8', on)); } });
      if (T < 72) add1([LAMP[0] + 40, 100, LAMP[1] - 110], () => paint(faces(c, P, ladderM(), { at: [LAMP[0] + 6, 0, LAMP[1] - 150], turn: [0.27, 0, 0] }, B)), 12);
      // flat signs, pots, a bicycle, poles with wires: a street somebody lives in
      add1([-880, 60, -1190], () => { boxA(c, P, -960, -880, 0, 150, -1200, WZ, mats2().vend, B); flat(c, P, [[-952, 140, -1201], [-888, 140, -1201], [-888, 66, -1201], [-952, 66, -1201]], tint('#e8f4f4', '#ffffff', ev)); for (let i = 0; i < 8; i++) flat(c, P, [[-948 + (i % 4) * 15, 134 - (i >> 2) * 34, -1201.5], [-938 + (i % 4) * 15, 134 - (i >> 2) * 34, -1201.5], [-938 + (i % 4) * 15, 110 - (i >> 2) * 34, -1201.5], [-948 + (i % 4) * 15, 110 - (i >> 2) * 34, -1201.5]], ['#d8463a', '#4a8ac8', '#f0b840', '#5aa860'][i % 4]); });
      for (const [x, k, h] of [[-780, 0, 30], [-740, 1, 26], [1010, 2, 32], [1180, 0, 28], [1225, 1, 34], [700, 2, 26]]) add1([x, 0, -1185], q => { boxA(c, P, x - 15, x + 15, 0, h, -1200, -1170, [m.roof, m.tile, m.wood][k], B); const p = P.proj([x, h + 20, -1185]); if (p) billow(c, leafP()[k], p[0], p[1], 27 * q, 1, k); });
      add1([1000, 300, -1210], () => { boxA(c, P, 740, 1030, 288, 300, -1230, WZ, m.pale, B); for (let i = 0; i <= 12; i++) seg(c, P, [745 + i * 23.4, 300, -1228], [745 + i * 23.4, 356, -1228], nite('#6a5a4c'), max(1, 3 * P.f / P.view([900, 330, -1228])[2])); boxA(c, P, 740, 1030, 354, 362, -1231, -1224, m.wood, B); }, -30);
      for (const [x, z] of [[-620, -1335], [1300, -1335]]) add1([x, 300, z], k => { seg(c, P, [x, 0, z], [x, 620, z], nite('#8a7a6a'), 16 * k); seg(c, P, [x - 60, 560, z], [x + 60, 560, z], nite('#6a5c50'), 8 * k); boxA(c, P, x - 18, x + 18, 470, 520, z - 40, z - 8, m.grey, B); });
      for (const dx of [-50, 0, 50]) add1([0, 560, -1335], k => { const L = []; for (let i = 0; i <= 14; i++) { const u = i / 14, p = P.proj([lerp(-620, 1300, u) + dx, 562 - 110 * 4 * u * (1 - u), -1335]); if (p) L.push(p); } if (L.length > 1) line(c, L, nite('#3c3438'), max(1, 3 * k)); }, 5);
      add1([470, 40, -1190], k => bike(c, P, 470, -1185, nite));
      add1([-1190, 20, -1262], () => boxA(c, P, -1216, -1164, 0, 44, -1288, -1236, m.roof, B), 8);
    }
    sprout(items, c, P, T, B); bottle(items, c, P, T, B); plane(items, c, P, T, B);
  }
  const mats2 = lazy(() => ({ vend: mats.paint('#d8483a'), bulb: mats.glow ? mats.glow('#fff0c0') : mats.paint('#fff0c0') }));
  const poleM = lazy(() => { const g = mats.metal('#6a767a', { metal: 0.4 }), d = mats.paint('#3c4a50'); return join(lathe0([[0, 0], [16, 0], [16, 26], [8, 34], [6, 372], [0, 374]], LITE ? 6 : 9, g), tube0([[0, 368, 0], [0, 384, -26], [0, 372, -70]], 4.5, 5, g), move(lathe0([[0, 30], [9, 28], [26, 6], [27, 0], [0, 1]], LITE ? 8 : 12, d), { at: [0, 344, -72] })); });
  const ladderM = lazy(() => { const w = mats.metal('#c0a058', { metal: 0.3 }); return join(...sides.map(s => box(5, 320, 7, w, [s * 20, 160, 0])), ...list(LITE ? 9 : 12, i => box(36, 4, 5, w, [0, 16 + i * (LITE ? 34 : 25), 0]))); });
  const bike = (c, P, x, z, nite) => { const k = P.f / P.view([x, 30, z])[2], col = nite('#3a7a8a'), W = (a, r = 26) => { const L = []; for (let i = 0; i <= 16; i++) { const p = P.proj([a + r * cos(i / 16 * tau), 27 + r * sin(i / 16 * tau), z]); if (p) L.push(p); } line(c, L, nite('#2c2a30'), 3 * k); }; W(x - 38); W(x + 38); const q = (a, b) => [x + a, b, z]; for (const [a, b] of [[q(-38, 27), q(-12, 62)], [q(-12, 62), q(24, 66)], [q(24, 66), q(38, 27)], [q(-38, 27), q(2, 24)], [q(2, 24), q(24, 66)], [q(2, 24), q(-14, 72)], [q(24, 66), q(20, 84)]]) seg(c, P, a, b, col, 3.6 * k); seg(c, P, q(-22, 74), q(-6, 74), nite('#2c2a30'), 6 * k); seg(c, P, q(10, 86), q(28, 84), nite('#2c2a30'), 3.4 * k); };
  // ---- The sprout. ----
  const leafM = lazy(() => surface((u, v) => { const w = 7 * sin(PI * min(1, u * 1.02) ** 0.8) * (v - 0.5) * 2; return [w, 5 * sin(u * 2.2) - 0.05 * w * w, -20 * u]; }, LITE ? 5 : 8, 4, mats.matte('#9ad84e', { two: true, spec: 0.15 })));
  function sprout(items, c, P, T, B) {
    const [px, pz] = SP, d = P.view([px, 14, pz])[2]; if (T < 4 || d > 1700 || d < 20) return; const down1 = rise(T, 12.2, 14.2), perk = rise(T, 21.4, 23.2), y = lerp(50 + kidY(T), 0, down1), k = 1 + 0.15 * perk, dr = 0.5 * (1 - perk), sw = 0.06 * sin(T * 1.7), b = [px, y - 1, pz + 8 * (1 - down1)], top = [px + 3 + 20 * sw, y + 26 * k, pz - 2];
    items.push({ d, draw: () => { paint([...faces(c, P, tube0([b, mid(b, top, 0.5).map((v, i) => i ? v : v - 2), top], 1.7, LITE ? 5 : 7, stemM()), {}, B), ...sides.flatMap(s => faces(c, P, leafM(), { at: top, turn: [0.45 - dr * 1.6 + sw, s * PI / 2 + 0.5, 0], scale: 0.95 * k }, B)), ...faces(c, P, leafM(), { at: top, turn: [1.1 - dr, 0.2, 0], scale: 0.5 * k }, B)]); if (y > 0.5) { const p = P.proj([px, y - 6, pz]); if (p) disc(c, p[0], p[1], 9 * P.f / p[2], '#5a3c28'); } else { const p = P.proj([px, 1, pz]); if (p) { c.save(); c.translate(p[0], p[1]); c.scale(1, 0.5); disc(c, 0, 0, 13 * P.f / p[2], '#6a4a32'); c.restore(); } } } });
  }
  const stemM = lazy(() => mats.matte('#7cba4a', { spec: 0.1 }));
  // ---- The bottle: it waters the sprout, it is put down on the brick pier, and a paper plane knocks it off. ----
  const TAP = 87.4, OFF = 89.9, SMASH = 90.5;
  const bottleM = lazy(() => lathe0([[0, 0], [10, 0], [11, 2], [11, 24], [9.5, 31], [5, 38], [4.6, 44], [5.8, 45], [5.8, 48], [0, 48]], LITE ? 9 : 14, mats.glass('#bfeee0', { alpha: 0.55 }))), milkM = lazy(() => join(lathe0([[0, 1], [9.6, 1], [9.6, 1.2]], 9, mats.matte('#dff4f0')), move(lathe0([[11.5, 0], [11.5, 9]], LITE ? 9 : 14, mats.paint('#3a7ab0')), { at: [0, 10, 0] })));
  function bottleAt(T) {
    if (T < 24.4) { const lift = hold(T, 16, 17.2, 22.4, 24.2), pour1 = hold(T, 18, 19, 21, 22); const put = rise(T, 22.6, 24); return { at: [lerp(-1256, BOT[0], put), lerp(0.5, 20, lift) + 26 * lift + 30 * sin(put * PI) + 25 * put * (T > 23 ? rise(T, 23.4, 24.2) : 0), lerp(-1240, BOT[2], put)], turn: [0, 0, 2.0 * pour1], pour: pour1 }; }
    if (T < TAP) return { at: [...BOT], turn: [0, 0, 0] };
    const w = T - TAP; if (T < OFF) { const A = lerp(0.1, 0.36, rise(w, 0, 2.4)), f = lerp(9, 5.4, rise(w, 0, 2.4)); return { at: [BOT[0] + 13 * rise(w, 0.3, 2.4), BOT[1] + 3 * abs(sin(w * f)) * A * 3, BOT[2] - 6 * rise(w, 0, 2.4)], turn: [0, 0, -A * sin(w * f) * 0.6 - 0.9 * rise(w, 2.15, 2.5)] }; }
    if (T < SMASH) { const f = (T - OFF) / (SMASH - OFF); return { at: [BOT[0] + 13 + 46 * f, 45 * (1 - f * f) + 10 * f, BOT[2] - 6 - 10 * f], turn: [0, 0, -0.9 - 1.6 * f] }; } return null;
  }
  const BITS = lazy(() => list(some(34, 0.7), i => ({ a: noise(i * 3) * tau, v: 60 + 190 * noise(i * 5), up: 90 + 210 * noise(i * 7), s: 3 + 6 * noise(i * 9), r: 6 * noise(i) })));
  function bottle(items, c, P, T, B) {
    const q = bottleAt(T); if (q) { const d = P.view(q.at)[2]; if (d < 20 || d > 1500) return; items.push({ d: d - 6, draw: () => { paint(faces(c, P, milkM(), { at: q.at, turn: q.turn }, B)); paint(faces(c, P, bottleM(), { at: q.at, turn: q.turn }, B)); if (q.pour > 0.5) { const a = P.proj(add(q.at, app(turn(...q.turn), [0, 47, 0]))), b = P.proj([SP[0] + 14, 1, SP[1] - 6]); if (a && b) { c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(lerp(a[0], b[0], 0.8), a[1], b[0], b[1]); c.strokeStyle = 'rgba(214,244,244,.9)'; c.lineWidth = 4 * unit((q.pour - 0.5) / 0.45) * P.f / a[2]; c.stroke(); } } } }); return; }
    if (T < SMASH || T > 124) return; const t = T - SMASH, x0 = BOT[0] + 59, z0 = BOT[2] - 16, d = P.view([x0, 0, z0])[2]; if (d < 20 || d > 1500) return;
    items.push({ d: d - 30, draw: () => { const k = P.f / d, p = P.proj([x0, 0.5, z0]); if (p) { c.save(); c.translate(p[0], p[1]); c.scale(1, clamp(P.pos[1] / d, 0.08, 1)); disc(c, 0, 0, 40 * k * rise(t, 0, 0.7), 'rgba(196,232,232,.4)'); c.restore(); } for (const b of BITS()) { const land1 = b.up / 250, tt = min(t, land1), y = max(1, b.up * tt - 250 * tt * tt), r = b.v * tt * 0.7, e = P.proj([x0 + cos(b.a) * r, y, z0 + sin(b.a) * r * 0.7]); if (!e) continue; const an = b.r + tt * 9, s = b.s * k; poly(c, [[e[0] + cos(an) * s, e[1] + sin(an) * s], [e[0] + cos(an + 2.2) * s * 0.8, e[1] + sin(an + 2.2) * s * 0.8], [e[0] + cos(an + 4) * s, e[1] + sin(an + 4) * s * 0.6]], 'rgba(200,244,232,.8)'); line(c, [[e[0] + cos(an) * s, e[1] + sin(an) * s], [e[0] + cos(an + 2.2) * s * 0.8, e[1] + sin(an + 2.2) * s * 0.8]], white, max(1, 0.8 * k)); } } });
  }
  // ---- The paper plane. ----
  const planeM = lazy(() => { const p = mats.matte('#fbf8ee', { two: true }), q = mats.matte('#e4e2dc', { two: true }), tri = (a, b, d, m) => ({ V: [a, b, d], F: [{ v: [0, 1, 2], n: norm(cross(sub(b, a), sub(d, a))), m }] }); return join(tri([0, 0, -30], [2, 0, 24], [22, 5, 24], p), tri([0, 0, -30], [-22, 5, 24], [-2, 0, 24], p), tri([0, 0, -30], [0, -10, 24], [2, 0, 24], q), tri([0, 0, -30], [-2, 0, 24], [0, -10, 24], q)); });
  const FLY = 73.2, planeWay = route([[73.2, [842, 404, -1244]], [74.6, [560, 420, -1420]], [76.4, [120, 250, -1370]], [78, [-420, 330, -1520]], [80, [-1000, 420, -1650]], [82, [-1500, 330, -1560]], [84, [-1590, 210, -1320]], [85.6, [-1430, 110, -1262]], [TAP, [-1232, 82, -1261]]]);
  function plane(items, c, P, T, B) {
    if (T < 69 || T > 124) return; let at, tn; if (T < FLY) return; else if (T < TAP) { at = planeWay(T); const v = sub(planeWay(T + 0.05), at), yw = atan2(-v[0], -v[2]); tn = [atan2(v[1], hypot(v[0], v[2])), yw, 0.25 * sin(T * 1.3)]; } else { const f = min(1, (T - TAP) * 1.5); at = [-1232 - 20 * f, 82 - 78 * f * f, -1261 - 24 * f]; tn = [-0.5 * f, -PI / 2, 0.7 * f]; }
    const d = P.view(at)[2]; if (d < 20 || d > 5000) return; items.push({ d, draw: () => paint(faces(c, P, planeM(), { at, turn: tn, scale: 0.8 }, B)) });
  }
  const kidY = T => T < STEP ? 150 * (1 - go(T, 4, STEP) ** 2) : 0;
  // ---- Who is on the street, and what they do. ----
  const onWall = (x, y, z = 0) => [DX + x, y, WZ - 3 - z];
  function kidAt(T) {
    if (T < 4) return null; if (T < 26) { // he jumps down from the doorstep and kneels behind the square of earth, facing us
      const plant = hold(T, 10, 12, 14.4, 15), pat = hold(T, 14.6, 15, 16, 16.4), Q = bottleAt(T), hold1 = T > 16.4 && T < 24.3, ky = kidY(T), dig = [SP[0] + 7, lerp(44 + ky, 6, rise(T, 12.2, 14.2)) + pat * 5 * abs(sin((T - 14.6) * 7)), SP[1] + 2], rs = [SP[0] + 24, 24, SP[1] + 26], off1 = rise(T, 16, 16.4);
      const R1 = hold1 ? add(Q.at, app(turn(...Q.turn), [0, 20, 6])) : mid([SP[0] + 7, dig[1] + 2, SP[1] + 2], [SP[0] + 24, 24, SP[1] + 26], off1), L1 = mid([SP[0] - 7, dig[1], SP[1] + 2], [SP[0] - 24, 24, SP[1] + 26], off1);
      return { who: 'kid', x: PIT[0] + (T > 22 ? 52 * rise(T, 22.2, 23.4) : 0), z: -1194, y: ky, yaw: 0, pose: { ...blendP(LAND, SQUAT, rise(T, STEP + 0.25, STEP + 1.3)), head: [-0.1 + 0.08 * sin(T), -0.35 * hold(T, 22.6, 23.4, 24.6, 25.4), 0] }, reach: { L: R1, R: L1 }, eyes: blink(T, 1), mouth: 'smile', brow: hold(T, 21.6, 22.4, 24, 25) };
    }
    if (T < 49) return T < 40 ? { who: 'kid', x: lerp(PIT[0] + 52, -500, go(T, 29, 38)), z: lerp(-1194, -1240, rise(T, 27, 30)), yaw: -PI / 2 * rise(T, 27, 28.6), pose: T < 28.6 ? blendP(SQUAT, STAND, rise(T, 26, 27.6)) : rig.cycle('walk', T * 1.6), eyes: blink(T, 1), mouth: 'smile' } : { who: 'kid', x: lerp(-500, DX - 26, go(T, 40, 48)), z: -1240 + 44 * rise(T, 45, 48), yaw: -PI / 2, pose: rig.cycle('walk', T * 1.6), mouth: 'smile' };
    const wl = { who: 'kid', x: DX - 40, z: WZ - 43, yaw: PI, eyes: blink(T, 1), mouth: 'smile' };
    const k = [0, 0, 0, T > SLIP - 0.3 && T < SLIP + 0.5 || chalkAt(T)[3]]; for (let i = -3; i <= 3; i++) { const q = chalkAt(T + i * 0.05); k[0] += q[0] / 7; k[1] += q[1] / 7; } const jolt = hold(T, SMASH, SMASH + 0.25, 92.6, 93.6), tgt = mid([k[0], k[1], 0], [...rubAt(T), 0], rise(T, 101.7, 102.4) * (1 - rise(T, RUB[1], RUB[1] + 0.4))), high = tgt[1] > 100 ? 1 : 0;
    if (T < 124) { const up1 = rise(T, 51.6, 52.6), x = DX - 48 + clamp(tgt[0], -70, 90) * 0.5, look = hold(T, 92, 92.6, 101.8, 102.4), think = hold(T, 117, 118, 124, 125);
      return { ...wl, x, y: 34, box: true, yaw: PI + 1.5 * hold(T, 91.9, 92.5, 96, 97), pose: { ...STAND, root: [0, -2 - 4 * jolt, 0], chest: [0.02, 0, 0.06], head: [-0.12 - 0.1 * rise(tgt[1], 110, 150), 0.2 * look, 0.1 * sin(T * 0.7) + 0.2 * think] }, reach: { R: onWall(tgt[0], clamp(tgt[1], 12, 172), k[3] ? 0 : 3) }, mouth: jolt > 0.3 ? 'oh' : 'smile', eyes: jolt > 0.3 ? 1.3 : blink(T, 1), brow: jolt }; }
    if (T < LOCK) { const sc = rise(T, 130.6, 131.8); return { ...wl, x: DX - 74, z: WZ - 62, yaw: PI - 0.5 * (1 - sc), pose: { ...STAND, root: [0, -6 * sc, 0], chest: [-0.12 * sc, 0, 0], head: [-0.7 * sc, 0.2 * sin(T * 0.6), 0], armL: [0.5 * sc, 0, 0.5 * sc], armR: [0.5 * sc, 0, -0.4 * sc], foreL: [1.2 * sc, 0, 0], foreR: [1.3 * sc, 0, 0] }, mouth: 'oh', eyes: 1.2, brow: 1 }; }
    // the end: he looks up; he touches a grain that hangs in the air; he turns to his robot and gives it its belt
    const upL = hold(T, 164, 165, 173.4, 174.6), at = rise(T, 174, 175.6), touch = hold(T, 170.4, 171.4, 172.8, 173.6), g = HANG; return { ...wl, x: lerp(DX - 74, DX - 34, at) - 66 * rise(T, 183.2, 184.8), y: 0, z: lerp(WZ - 90, WZ - 44, at) - 26 * rise(T, 183.2, 184.8), yaw: PI + lerp(0.35, 0, at), pose: { ...STAND, chest: [-0.14 * upL, 0, 0], head: [-0.75 * upL + 0.2 * touch, 0.25 * touch, 0.05] }, reach: T > 184 ? {} : at > 0.5 ? { R: onWall(k[0], k[1], k[3] ? 0 : lerp(26, 4, rise(T, 175, 176.4)) + 20 * rise(T, 183, 184)) } : touch > 0.02 ? { R: mid([DX - 40, 60, WZ - 100], g, touch) } : {}, mouth: 'smile', eyes: blink(T, 2), brow: upL };
  }
  const HANG = [DX - 6, 104, WZ - 128];
  function fixerAt(T) {
    if (T > 70.5) { const u = go(T, 72, 92); return T < 92 ? { who: 'fixer', x: lerp(LAMP[0] + 40, 1500, u), z: -1300, yaw: -PI / 2, pose: rig.cycle('walk', T * 1.5), mouth: 'smile' } : null; }
    const tw = hold(T, 53, 53.6, 57, 57.4), pull = rise(T, 57.9, 58.8); if (T < 46) return null;
    const bulb = [LAMP[0] + 4 + 6 * sin(T * 5) * tw, 344 - 26 * pull, LAMP[1] - 76 - 40 * pull]; return { who: 'fixer', x: LAMP[0] + 6, y: 168, z: LAMP[1] - 128, yaw: PI, d: -6, pose: { ...STAND, chest: [0.06, 0, 0], head: [-0.6 + 0.3 * pull, 0, 0], legL: [0.55, 0, 0.12], shinL: [-0.9, 0, 0], legR: [0.05, 0, -0.1] }, reach: { R: bulb, L: [LAMP[0] - 16, 316, LAMP[1] - 64] }, mouth: 'smile', eyes: blink(T, 4) };
  }
  function girlAt(T) {
    if (T < 66 || T > 101) return null; const back1 = hold(T, 71.6, 72.7, 73, 73.25), after = rise(T, 73.3, 74), hand = T < FLY ? [842 + 22 * back1, 396 + 16 * back1, lerp(-1236, -1190, back1)] : [810, lerp(404, 372, after), -1240];
    return { who: 'girl', x: 866, y: 300, z: -1196, yaw: 0.35, pose: { ...STAND, chest: [0.06, 0.3 * back1 - 0.1, 0], head: [-0.08, 0.3, 0.06] }, reach: { R: hand }, mouth: T > SMASH + 0.4 && T < 98 ? 'oh' : 'smile', eyes: blink(T, 3), brow: 0.4 };
  }
  function crowd(items, c, P, T, B) {
    if (hypot(P.pos[0], P.pos[2]) > 7000) return; const k = kidAt(T); for (const q of [k, fixerAt(T), girlAt(T)]) if (q) person(items, c, P, T, q);
    if (k?.box) { const d = P.view([k.x, 10, k.z])[2]; if (d > 20 && d < 2500) items.push({ d: d + 20, draw: () => boxA(c, P, k.x - 30, k.x + 30, 0, 34, WZ - 74, WZ - 14, M1().wood, B) }); }
    if (T > 69 && T < FLY) { const q = girlAt(T), a = q.reach.R, d = P.view(a)[2]; if (d > 20 && d < 2000) items.push({ d: d - 20, draw: () => paint(faces(c, P, planeM(), { at: [a[0] - 6, a[1] + 8, a[2] - 8], turn: [0.15, 0.6, 0], scale: 0.8 }, B)) }); }
  }
  // ---- Down at the first grain. ----
  const macroM = lazy(() => facet(ball0(1, mats.metal('#f0a83a', { metal: 0.25, spec: 1.2, gloss: 60, rim: 0.5 }), 7, 5))), pebM = lazy(() => ['#8a8076', '#6c6660', '#a89a86', '#5a4a40'].map(k => facet(ball0(1, mats.matte(k, { spec: 0.1 }), 6, 4))));
  const PEB = lazy(() => list(some(150, 0.6), i => { const a = noise(i * 3) * tau, r = 3.4 + 36 * noise(i * 5) ** 1.3, s = (0.5 + 1.5 * noise(i * 7)) * (r > 18 ? 1.4 : 1); return { x: G0[0] + cos(a) * r, z: G0[2] + sin(a) * r, s, k: i % 4, tn: [noise(i) * 6, noise(i + 1) * 6, 0], sq: 0.8 }; }));
  const STEP = 4.9, hopY = (T, i) => { const t = T - STEP - 0.01 * i % 0.1; return t > 0 && t < 0.5 ? 3.2 * (0.5 + noise(i)) * 4 * (t / 0.5) * (1 - t / 0.5) : 0; };
  function macro(items, c, P, T, B) {
    const d0 = P.view(G0)[2]; if (d0 > 560 || T > 40) return; const fine = 1 - rise(d0, 300, 540);
    for (const [i, q] of PEB().entries()) { const at = [q.x, q.s * 0.5 + hopY(T, i), q.z], d = P.view(at)[2]; if (d < 1.2 || q.s * P.f / d < 1.2) continue; items.push({ d, draw: () => { c.globalAlpha = fine; paint(faces(c, P, pebM()[q.k], { at, turn: q.tn, scale: q.s }, B)); c.globalAlpha = 1; } }); }
    // the one grain, and those that go with it
    const up = T - 31.6, L = [[0, G0, 1.5]]; if (T > 26) for (let i = 1; i < some(26, 0.7); i++) L.push([i, [PIT[0] + (noise(i * 3) - 0.5) * 92, 1, PIT[1] + (noise(i * 5) - 0.5) * 92 - 10], 0.8 + 0.9 * noise(i * 7)]);
    for (const [i, p, s] of L) { const t = up - (i ? 0.7 + 2.6 * noise(i * 11) : 0), tr = i ? 0 : hold(T, 30.6, 31.4, 31.6, 31.8) * 0.14 * sin(T * 40), y = t > 0 ? 3.4 * t * t + 2 * t : 0, at = [p[0] + tr + (t > 0 ? 4 * sin(t * 2 + i) * min(1, t) : 0), p[1] + hopY(T, 3) * (i ? 0 : 1) + y, p[2] + (t > 0 ? 4 * (cos(t * 2 + i) - 1) * min(1, t) : 0)]; if (y > 260) continue; const d = P.view(at)[2]; if (d < 1.5) continue;
      items.push({ d, draw: () => { const q = P.proj(at), k = P.f / d; paint(faces(c, P, macroM(), { at, turn: [T * 0.12 + i + (t > 0 ? t * 1.5 : 0), 0.4 + i, 0.3], scale: s }, B)); if (q) { glow(c, q[0], q[1], s * k * 3.4, '#ffc85a', 0.28 + 0.3 * unit(t)); if (!i && k > 20) { disc(c, q[0] - s * k * 0.35, q[1] - s * k * 0.42, s * k * 0.09, white); glow(c, q[0] + s * k * 0.2, q[1] + s * k * 0.25, s * k * 0.7, '#fff0b0', 0.5); } } } }); }
  }
  // ---- Cameras. Outside, the whole glass; down on the street, small things from close by. f is for a phone held upright. ----
  const MOVE = (...k) => route(k), FAR = 1.7, MAIN = (yaw, y, d, ly, f, x = 0) => [x + FAR * d * sin(yaw), y, -FAR * d * cos(yaw), x, ly, 0, FAR * f];
  // The way out from the grain: the distance grows by the same factor each second, so every size gets its turn.
  const outD = route([[0, [Math.log(7.5)]], [4.6, [Math.log(10)]], [9.4, [Math.log(150)]], [12, [Math.log(138)]], [22.6, [Math.log(160)]], [24.4, [Math.log(270)]], [30.6, [Math.log(10050 * 1.7)]]]);
  function outAt(T) { const d = Math.exp(outD(T)[0]), w = unit((d - 9) / 160), v = clamp((d - 330) / 16700, 0, 1) ** 0.7, t = mid(mid(G0, [PIT[0] + 10, 44, -1250], w), [0, 4750, 0], v), el = lerp(lerp(0.3, 0.2, w), 0.09, rise(v, 0, 0.7)), yw = lerp(lerp(0.5, -0.16, w), 0, v); return [t[0] + d * sin(yw) * cos(el), t[1] + d * sin(el), t[2] - d * cos(yw) * cos(el), ...t, lerp(lerp(700, 820, w), 2550, v)]; }
  const SHOTS = [
    [0, outAt, 'o'], [31.4 - 0.9, MOVE([30.5, [-1330, 60, -1420, -1280, 22, -1290, 900]], [34.6, [-1326, 48, -1424, -1282, 60, -1290, 860]]), 60],
    [34.6, MOVE([34.6, MAIN(0.16, 5200, 9800, 3900, 1560)], [42, MAIN(0.05, 6000, 9600, 5000, 1600)], [47, MAIN(-0.1, 6500, 8800, 6000, 1700)], [ACT2, MAIN(-0.16, 6300, 9900, 4900, 1520)])],
    [ACT2, MOVE([52, [940, 350, -1610, 690, 286, -1456, 800]], [57, [930, 346, -1580, 676, 288, -1424, 840]], [61, [960, 352, -1620, 690, 270, -1460, 760]]), 60],
    [61, MOVE([61, MAIN(0.14, 6000, 9900, 4800, 1520)], [66, MAIN(0.05, 6500, 9000, 5700, 1620)], [70, MAIN(0, 6500, 9400, 5200, 1560)])],
    [70, MOVE([70, [572, 392, -1352, 872, 366, -1200, 860]], [73.4, [590, 396, -1340, 850, 380, -1204, 960]]), 60], [73.8, MOVE([73.8, [230, 110, -1480, 430, 300, -1200, 620]], [75.4, [200, 108, -1450, 36, 140, -1170, 700]], [77.4, [180, 112, -1430, 10, 116, -1160, 780]]), 130],
    [77.6, MOVE([77.6, MAIN(-0.1, 6000, 9900, 4850, 1520)], [81, MAIN(-0.02, 6700, 8700, 6000, 1640)], [85.4, MAIN(0.12, 6600, 9300, 5500, 1580)])],
    [85.4, MOVE([85.4, [-1100, 78, -1400, -1210, 74, -1262, 760]], [89.8, [-1122, 74, -1370, -1184, 62, -1262, 800]], [91, [-1126, 72, -1374, -1156, 34, -1266, 800]]), 0], [91.1, MOVE([91.1, [170, 128, -1360, 34, 104, WZ, 860]], [93.4, [196, 124, -1390, 44, 100, WZ, 860]]), 110],
    [93.4, MOVE([93.4, MAIN(0.02, 6300, 9400, 5400, 1540)], [95.4, MAIN(-0.02, 6900, 7600, 6300, 1760, 620)], [98.4, MAIN(-0.04, 6900, 7400, 6200, 1760, 620)], [101, MAIN(-0.1, 6800, 8900, 6000, 1600)])],
    [101, MOVE([101, [210, 124, -1380, 26, 106, WZ, 880]], [107.4, [180, 126, -1350, 30, 110, WZ, 900]]), 110], [107.4, MOVE([107.4, MAIN(-0.06, 6700, 8500, 6300, 1680)], [112.4, MAIN(0.04, 6600, 8900, 6000, 1640)])],
    [112.4, MOVE([112.4, [176, 112, -1360, 34, 98, WZ, 860]], [116.8, [150, 116, -1350, 34, 96, WZ, 920]]), 110], [116.8, MOVE([116.8, MAIN(0.1, 6900, 8400, 6400, 1660)], [120.5, MAIN(0.02, 6600, 9700, 5000, 1540)], [ACT3, MAIN(0, 6300, 10000, 4750, 1520)])],
    [ACT3, MOVE([124, MAIN(0.1, 5200, 5600, 4650, 1500)], [130.2, MAIN(-0.02, 5000, 5200, 4720, 1560)])], [130.2, MOVE([130.2, MAIN(-0.08, 6000, 9500, 4750, 1540)], [134.2, MAIN(0.02, 5900, 9900, 4700, 1540)])],
    [134.2, MOVE([134.2, [-210, 60, -1640, 0, 150, WZ, 520]], [137.8, [-190, 56, -1620, 10, 620, -900, 500]]), 300], [137.8, MOVE([137.8, MAIN(0.2, 6700, 7600, 5900, 1580)], [144, MAIN(0.08, 5900, 6600, 5100, 1580)], [149, MAIN(0, 5300, 5900, 4760, 1600)], [152, MAIN(-0.05, 5250, 5700, 4740, 1600)], [157.6, MAIN(-0.42, 5000, 7000, 4700, 1560)])],
    [157.6, MOVE([157.6, MAIN(-0.3, 5300, 8600, 5100, 1500)], [165.6, MAIN(-0.06, 5700, 10000, 4720, 1520)])],
    [165.6, 'U', 'u'], [172.4 + 1.6, MOVE([174, [150, 112, -1420, 24, 104, WZ, 620]], [177, [108, 104, -1330, 36, 92, WZ, 700]], [182.6, [62, 98, -1290, 40, 88, WZ, 760]], [185, [16, 112, -1420, 10, 112, WZ, 890]], [END, [12, 114, -1428, 9, 113, WZ, 900]]), 150]
  ];
  // The look up: from the kid's back, up two legs of armour, to the belt.
  function upAt(T) { const u = rise(T, 166.4, 169.8) * (1 - rise(T, 171.2, 172.6) * 0), p = [lerp(-150, -120, u), lerp(120, 70, u), lerp(-1560, -2060, rise(T, 166, 170) * (1 - 0.7 * rise(T, 171.2, 173.4)))], back1 = rise(T, 171.4, 173.2), k = u * (1 - back1), a = [0, 150, WZ], e = lerp(0.02, 0.98, k); return [...p, p[0] + (a[0] - p[0]) * 0.7 * cos(e), p[1] + 900 * sin(e), p[2] + 900 * cos(e), lerp(640, 560, k)]; }
  function shotAt(T, X, Y) {
    let s = SHOTS[0]; for (const q of SHOTS) if (T >= q[0]) s = q; const tall = Y >= X, v = s[1] === 'U' ? upAt(T) : s[1](T), far = unit((hypot(v[0], v[2]) - 3000) / 3000) * (abs(v[2]) > 4000 ? 1 : 0), k = tall ? 1 : lerp(0.76, 0.64, far), th = thud(T, LOCK, 0.9) * 60 + thud(T, HIT, 0.7) * 34 + (T < 8 ? thud(T, STEP, 0.4) * 0.12 : 0);
    const P = aim([v[0], v[1] + th, v[2]], [v[3], v[4] + th, v[5]], 0, { f: v[6] * k, near: hypot(v[0] - v[3], v[1] - v[4], v[2] - v[5]) < 60 ? 0.8 : 6 }); P.sy = tall ? s[2] === 'o' ? 150 * rise(T, 7, 10) * (1 - rise(T, 25, 28)) : s[2] === 'u' ? 330 * (1 - rise(T, 166.4, 169.4) * (1 - rise(T, 171.4, 173.2))) : s[2] || 0 : 0; return P;
  }
  // The upper bulb once its neck has gone: it shivers, sinks and leans until the belt takes it.
  function slipAt(T) { if (T < 127) return null; if (T < LOCK) { const u = rise(T, 133.2, 149); return { dy: -150 * u + 7 * sin(T * 23) * rise(T, 127, 133), a: 0.05 * u + 0.0025 * sin(T * 17) * rise(T, 127, 133) }; } const t = T - LOCK; if (t > 1.6) return null; const k = Math.exp(-t * 4) * cos(t * 11); return { dy: -150 * k, a: 0.05 * k }; }

  // ---- One frame. ----
  const topL = T => lamps({ sun: { dir: norm([-0.6, 0.6, -0.65]), col: lerpC(bright(T), '#c8a878', '#ffe8b0', '#fff4d0'), power: 0.55 + 0.5 * bright(T) }, sky: lerpC(bright(T), '#5a6a68', '#7ac0c0'), ground: '#6a5a40', amb: 0.42 + 0.16 * bright(T) });
  const mixL = (a, b, u) => u <= 0 ? a : u >= 1 ? b : { ...a, sun: { ...a.sun, dir: norm(mid(a.sun.dir, b.sun.dir, u)), col: tint(a.sun.col, b.sun.col, u), power: lerp(a.sun.power, b.sun.power, u) }, sky: tint(a.sky, b.sky, u), ground: tint(a.ground, b.ground, u), amb: lerp(a.amb, b.amb, u) };
  function lowLamps(T) { const q = lowL(), a = mixL(mixL(q.day, q.eve, dusk(T)), q.night, late(T)), on = lampOn(T); return on > 0 ? { ...a, points: [{ at: [LAMP[0], 330, LAMP[1] - 76], col: '#ffc070', power: 1.3 * on, reach: 900 }] } : a; }
  function clouds(c, P, T, up) { const u = up ? bright(T) : 1 - 0.6 * late(T); for (let i = 0; i < 6; i++) { const p = P.proj([-2300 + 900 * i + 90 * sin(T * 0.05 + i) + 6 * T, (up ? N + 2300 : 1900) + 1500 * noise(i * 3 + (up ? 9 : 0)), 1900]); if (p) { c.save(); c.translate(p[0], p[1]); c.scale(1, 0.42); billow(c, cloudP()[i % 3], 0, 0, (700 + 400 * noise(i)) * P.f / p[2], 0.2 + 0.4 * u, 0); c.restore(); } } }
  function frameAt(b, c0, T, X, Y, o = {}) {
    const P = shotAt(T, X, Y), c = b, sh = P.sy || 0, s = slipAt(T), out = outside(P); seen = { x0: -X - 4, y0: -Y - sh - 4, x1: X + 4, y1: Y - sh + 4, px: seen.px }; c.save(); c.translate(0, sh);
    const L = lampNow = lowLamps(T), B = BB = beams(L, P.pos), low = [];
    lowBlocks(low, c, P, T); monument(low, c, P, T, T > LOCK ? beams(mixL(L, topL(T), 0.75 * rise(T, LOCK, LOCK + 5)), P.pos) : B, true); streetThings(low, c, P, T, B); crowd(low, c, P, T, B); macro(low, c, P, T, B); const paintLow = () => { low.sort((a, z) => z.d - a.d); for (const q of low) q.draw(); };
    if (out) {
      const B3 = beams(topL(T), P.pos); hall(c, P, T, X, Y); const post = i => { const [x, z] = POSTS[i]; paint(faces(c, P, colM(), { at: [x, -120, z] }, B3)); }; post(2); paint(faces(c, P, footM(), {}, B3));
      const E = bulbBack(c, P, false, T, null, () => { clouds(c, P, T, false); drifts(c, P, T, false); }); lowGround(c, P, T, X, Y); paintLow(); rises(c, P, T, false); drifts(c, P, T, true); bulbFront(c, P, false, T, null, E);
      const E2 = bulbBack(c, P, true, T, s, () => clouds(c, P, T, true)), top = [], down1 = T > 139.4; ground3(c, P, T, s); topBlocks(top, c, P, T, s); tree(top, c, P, T, s); statue(top, c, P, T, B3, s); traffic(top, c, P, T, s); if (!down1) ringRoad(top, c, P, T, B3, s);
      top.sort((a, z) => z.d - a.d); for (const q of top) q.draw(); bowl(c, P, T, s, E2); rises(c, P, T, true); shards(c, P, T, false); pour(c, P, T, false);
      let front1 = null; if (down1) { const j = []; ringRoad(j, c, P, T, B3, s); if (T > LOCK) { const jl = []; monument(jl, c, P, T, beams(mixL(L, topL(T), 0.75 * rise(T, LOCK, LOCK + 5)), P.pos), true); const hip = jl.find(q => q.legs); if (hip) j.push({ d: P.view([0, N, 0])[2] - 1, draw: hip.draw }); } j.push({ d: P.view([0, N, 0])[2], draw: () => { const st = []; statue(st, c, P, T, B3, s, ['chest']); for (const q of st) q.draw(); } }); const mid1 = P.view([0, ringAt(T)[1], 0])[2] - 3; front1 = j.filter(q => q.d < mid1).sort((a, z) => z.d - a.d); for (const q of j.filter(q => q.d >= mid1).sort((a, z) => z.d - a.d)) q.draw(); }
      pour(c, P, T, true); if (front1) for (const q of front1) q.draw(); bulbFront(c, P, true, T, s, E2); cracks(c, P, T, s); shards(c, P, T, true); paint(faces(c, P, headM(), { at: [0, 2 * N, 0] }, B3)); dial(c, P, T); post(0); post(1);
    } else {
      const h = P.horizon, a = P.proj([P.pos[0], 0, 2200]) || [0, h], z = P.proj([P.pos[0], N, 2200]) || [0, a[1] - 1500]; c.fillStyle = grad(c, a[1], min(z[1], a[1] - 60), lowSky(T)); c.fillRect(-X - 10, seen.y0 - 10, 2 * X + 20, seen.y1 - seen.y0 + 20); clouds(c, P, T, false); ceiling(c, P, T, B); if (P.pos[1] > 160) paint(faces(c, P, footM(), {}, beams(topL(T), P.pos))); lowGround(c, P, T, X, Y); drifts(c, P, T, false); pour(c, P, T, false); paintLow(); rises(c, P, T, false); pour(c, P, T, true);
      if (T > 172.4 || T > 168 && T < 174) hangGrain(c, P, T);
    }
    c.restore();
  }
  // Inside the brass head, over the city of 3000, there is a clock face.
  function dial(c, P, T) { const y = 2 * N - 20, at = (r, a) => P.proj([r * sin(a), y, -r * cos(a)]), ringP = r => list(40, i => at(r, i / 40 * tau)); if (P.pos[1] > y - 100 || !at(1, 0) || ringP(2700).some(p => !p)) return; const q = ringP(2700), w = ringP(2230); c.beginPath(); trace(c, q); c.closePath(); c.fillStyle = '#6a4a26'; c.fill(); c.beginPath(); trace(c, w); c.closePath(); c.fillStyle = tint('#4a6668', topSky(T)[0], 0.25 + 0.5 * bright(T)); c.fill(); c.lineWidth = 3; c.strokeStyle = '#e8c878'; c.stroke();
    const mark = (r0, r1, a, k, w1) => { const u = at(r0, a), v = at(r1, a); if (u && v) line(c, [u, v], k, w1); }; for (let i = 0; i < 60; i++) mark(i % 5 ? 2080 : 1820, 2170, i / 60 * tau, i % 5 ? 'rgba(20,40,44,.55)' : '#1c3438', i % 5 ? 1.6 : 5); const tk = tickOf(T); mark(-240, 1700, tk / 60 * tau, '#16292e', 6); mark(-160, 1150, 1 + tk / 720 * tau, '#16292e', 9); mark(-300, 1900, -tk / 12 * tau, '#a7e571', 2.5); const m = at(0, 0); disc(c, m[0], m[1], 9, '#e8c878'); }
  // From the street, the sky has a lid: the glass closes to its neck, and light of another time comes down through it.
  function ceiling(c, P, T, B) {
    if (P.pitch < 0.12 && abs(P.pos[1]) < 2000 && !(P.view([0, N, 0])[2] > 0 && (P.proj([0, 2600, 1800]) || [0, -9e3])[1] > seen.y0)) return;
    const ringP = (h, r = rAt(h)) => list(37, i => [r * sin(i / 36 * tau), N - h, r * cos(i / 36 * tau)]);
    for (const h of [2600, 1700, 1100, 700, 360]) { const q = ringP(h); if (h < 1200) flat(c, P, q.slice(0, 36), rgba(topSky(T)[1], 0.16)); for (let i = 0; i < 36; i++) seg(c, P, q[i], q[i + 1], rgba('#e8fff4', 0.3), 2); }
    flat(c, P, ringP(-300, 1130).slice(0, 36), topSky(T)[0]); const m = P.proj([0, N, 0]); if (m && m[2] > 400) glow(c, m[0], m[1], min(1600, 1700 * P.f / m[2]), topSky(T)[0], 0.5);
    if (T > LOCK) { const B3 = beams(topL(T), P.pos), j = []; statue(j, c, P, T, B3, null, ['chest', 'head', 'armL', 'armR', 'foreL', 'foreR']); ringRoad(j, c, P, T, B3, null); j.sort((a, z) => z.d - a.d); late1 = j; for (const q of j) q.draw(); }
  }
  let late1 = null;
  // The grain he can touch: it has been the same one all along.
  function hangGrain(c, P, T) { const t = T - 171.4, sw = t > 0 ? sin(t * 3) * Math.exp(-t * 0.5) * 7 : 0, at = T < 175.4 ? [HANG[0] + sw, HANG[1] + 5 + 2 * sin(T), HANG[2] + 10] : mid([HANG[0], HANG[1] + 5, HANG[2] + 10], [DX + 62, 92, WZ - 16], rise(T, 175.4, 180)), p = P.proj(at); if (!p) return; const k = P.f / p[2]; glow(c, p[0], p[1], 15 * k, '#ffd070', 0.6); grain(c, p[0], p[1], 5 * k, 0, 1, T * 0.4); }
  // ---- The page. A frame that throws is skipped, not the act; the canvases keep their scale. ----
  function play(stage, ms, t0, rate, frame, end) {
    let told = false; return stage.shoot(ms, (b, c, t) => { const T = t0 + t * rate; b.save(); c.save(); try { frame(b, c, T); } catch (e) { for (const x of [b, c]) { for (let i = 0; i < 64; i++) x.restore(); x.save(); } if (!told) { told = true; root.console?.warn?.('Timeranger: skipped a frame', T.toFixed(2), e); } return; } b.restore(); c.restore(); root.SentaiKeyTurnKit.canvas.cover(T > 1.1 && T < END - 1.6); }, end);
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
  // Models and pictures are made before the shot that needs them, one each frame, so no cut and no frame waits.
  const FIRST = [macroM, pebM, PEB, grainP, leafM, bottleM, milkM, folk, M1, footM, colM, headM, cloudP, wallPic, shopPic, faceM, ...[...new Set(PLOTS.flatMap(b => [[b.kind, b.seed], [b.kind === 'house' ? 'low' : b.kind, b.seed]]).map(q => q.join()))].map(q => { const [k, n] = q.split(','); return () => front(k, +n, false); })];
  const READY = [...FIRST, ...list(9, i => () => ruinPic(i)), rigM, legsJ0, ...list(25, i => () => skin(i / 24)), ...list(25, i => () => skin(i / 24, '#b8b2a4')), dustP, leafP, TREE, poleM, ladderM, planeM, slabM, buckleM, EVENTS, CRACKS, SHARDS, BITS, ...['glass', 'white', 'garden', 'coral'].flatMap(k => [() => newPic(k, false), () => newPic(k, true)]), ...PLOTS.flatMap(b => [() => front(b.kind, b.seed, true), () => front(b.kind === 'house' ? 'low' : b.kind, b.seed, true)])];
  let done1 = 0; const make = () => { if (done1 < READY.length) { try { READY[done1](); } catch { /* it is made again where it is used */ } done1++; } }, prepare = make;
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
  themes.timeranger = {
    models: LITE ? 'light' : 'full',
    bench: { covers: true, moments: [3, 9, 15, 24, 28, 33, 38, 45, 56, 65, 72, 76, 82, 88, 92, 97, 104, 110, 119, 128, 136, 143, 153, 162, 170, 180], ready: () => { while (done1 < READY.length) make(); } },
    get charge() { return reduced() ? undefined : charge; },
    get flight() { return reduced() ? undefined : flight; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
