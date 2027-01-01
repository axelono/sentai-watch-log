// Dynaman (1983) · One Stomp. Rebuilt by Claude on the modelled kit (2026-12-25), from the plan agreed with Axel that day:
// the whole key happens inside one stomp. The season key arms a blasting box in a gravel quarry, the robot lifts its leg,
// and an inch above the ground time slows. Under the sole we go down past pebbles and sand grains to one atom inside a
// grain. It splits; one bang becomes two, then four, and climbs back up from size to size while a drill beast digs up
// from below. Then time snaps back: the foot lands, the two frames clamp on, and the biggest blast in the log goes up as an atom.
// One clock T runs through the three acts. Five worlds, each with its own units: Q the quarry (the robot's own units),
// P between the pebbles, S among the sand, C inside a grain of quartz, R the rock under the quarry.
(function (root) {
  'use strict';
  const { themes, pageLayer, svgEl, lerp, clamp, mix: tint } = root.SentaiKeyTurnKit;
  const { tau, rise, noise, line, poly, disc, fade, glow, theatre, frac, rgba, light, deep, space, model } = root.SentaiKeyTurnKit.canvas;
  const { aim, farPoint, face: flat, seg } = space;
  const { mats, lamps, lathe: lathe0, ball: ball0, tube: tube0, plate: plate0, block: block0, join, move, texture, faces: facesOf, paint, robotRig, robotLook, robot, turn, beams, vec, drawing, sheet, puff, billow, fbm } = model;
  const { sin, cos, PI, min, max, floor, hypot, abs, atan2, pow, sqrt, round, exp } = Math;
  const { add, sub, dot, cross, norm, mix: mid, app, mul } = vec;
  const white = '#ffffff', black = '#000000', sides = [-1, 1], cream = '#fff3d8', orange = '#ffa651', gold = '#ffcf6a', red = '#d8342c';
  // Red, black, blue, yellow, pink: the colour a member's charge goes up in (hi, mid, lo) and the lamp that stands for it.
  const FIVE = [['#ff8a6a', '#e8322a', '#8e161c', '#ff4a38'], ['#b8b4d8', '#3a3548', '#0d0b14', '#b9b2e6'], ['#9ad4ff', '#2f78ee', '#15389c', '#4c9cff'], ['#fff2a0', '#fbc424', '#c07c10', '#ffd23a'], ['#ffd0e8', '#f56cae', '#ae347c', '#ff7cc0']];
  const ACT2 = 54, ACT3 = 112, END = 170;
  // The beats. STOP: time slows; SPLIT and the three chains; HIT: time snaps back.
  const TURN = 5.2, STOP = 18.6, SPLIT = 70.2, HIT = 116.6, LOCKS = [120, 121.4], BLASTS = [127.6, 129.6, 129, 128.4, 130.2];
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
  const over = (M, bias) => ({ V: M.V, F: M.F.map(f => ({ ...f, bias: (f.bias || 0) + bias })) }), push1 = (items, L, dd) => { for (const f of L) { f.d += dd; items.push(f); } };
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
  // A thud: starts at once, dies away.
  const thud = (T, at, d = 0.7) => T < at || T > at + d ? 0 : (1 - (T - at) / d) ** 2 * sin((T - at) * 42);

  const sat = x => clamp(x, 0, 1), out = u => 1 - (1 - sat(u)) ** 3, back1 = u => { u = sat(u) - 1; return 1 + 2.7 * u * u * u + 1.7 * u * u; };
  // A ball that is only a picture of one, lit from upper left: atoms, electrons, drops. Painted once for each colour.
  const beads = new Map();
  function bead(col, { rim = white, shine = 1, clear = 0 } = {}) {
    const id = col + rim + shine + clear; let t = beads.get(id); if (t) return t;
    t = texture(96, 96, c => { const g = c.createRadialGradient(36, 32, 2, 48, 48, 46); g.addColorStop(0, light(col, 0.75)); g.addColorStop(0.28, light(col, 0.22)); g.addColorStop(0.62, col); g.addColorStop(0.9, deep(col, 0.62)); g.addColorStop(1, deep(col, 0.4));
      c.globalAlpha = 1 - clear; c.fillStyle = g; c.beginPath(); c.arc(48, 48, 46, 0, tau); c.fill(); c.globalAlpha = 1;
      const r = c.createRadialGradient(48, 46, 34, 48, 48, 46); r.addColorStop(0, rgba(rim, 0)); r.addColorStop(1, rgba(rim, 0.4)); c.fillStyle = r; c.beginPath(); c.arc(48, 48, 46, 0, tau); c.fill();
      if (shine) { const h = c.createRadialGradient(34, 29, 0, 34, 29, 14); h.addColorStop(0, rgba(white, 0.95 * shine)); h.addColorStop(1, rgba(white, 0)); c.fillStyle = h; c.fillRect(16, 12, 40, 40); } });
    beads.set(id, t); return t;
  }
  const dab = (c, pic, x, y, r, a = 1) => { if (r < 0.35 || a <= 0.01) return; if (a < 1) { const q = c.globalAlpha; c.globalAlpha = q * a; c.drawImage(pic, x - r, y - r, 2 * r, 2 * r); c.globalAlpha = q; } else c.drawImage(pic, x - r, y - r, 2 * r, 2 * r); };
  const dabAt = (c, P, pic, p, r, a = 1) => { const q = P.proj(p); if (q && abs(q[0]) < 1600) dab(c, pic, q[0], q[1], r * P.f / q[2], a); };
  const PUFFS = lazy(() => FIVE.map(([hi, m, lo], i) => list(LITE ? 2 : 3, k => puff(i * 7 + k * 3 + 1, { hi, mid: m, lo, from: [-0.6, -1], size: LITE ? 128 : 192 })))), DUST = lazy(() => list(3, k => puff(40 + k, { hi: '#fff0d2', mid: '#cfae82', lo: '#7d6248', from: [-0.6, -1], size: LITE ? 128 : 192 }))), CLOUD = lazy(() => list(3, k => puff(60 + k, { hi: '#fffaf0', mid: '#e6d6d2', lo: '#a89cb4', from: [-0.5, -1], size: 192 }))), EMBER = lazy(() => list(2, k => puff(80 + k, { hi: '#ffe9a8', mid: '#ff9a34', lo: '#b83a10', from: [0, 1], size: 128 })));

  // The orbit is still the original deformed curve. Draw its three
  // reflective edges on each side separately, with the nucleus in between.
  function filament(c, path, col, w, back) {
    if (path.length < 2) return;
    const width = back ? 0.88 * w : w;
    line(c, path, back ? '#3a152ccc' : '#53142adc', width * 1.74);
    line(c, path, back ? deep(col, 0.4) : col, width * 1.27);
    line(c, path, light(col, back ? 0.23 : 0.64), width * 0.68);
    if (w > 3.5) line(c, path, back ? '#ffcf9577' : '#ffffe8', width * 0.26);
  }
  function glint(c, x, y, r, colour) {
    if (r < 2) return;
    poly(c, [[x, y - r], [x + 0.09 * r, y - 0.09 * r], [x + 1.42 * r, y],
      [x + 0.09 * r, y + 0.09 * r], [x, y + r], [x - 0.09 * r, y + 0.09 * r],
      [x - 1.42 * r, y], [x - 0.09 * r, y - 0.09 * r]], colour);
  }
  // Glass beads on the lattice have the reflections of the same two
  // lights as the quartz above them. Prepaint the hundreds of repeats.
  function glass(col, rim, warm) {
    return texture(148, 148, c => {
      c.translate(74, 74); c.beginPath(); c.arc(0, 0, 71, 0, tau); c.clip();
      c.fillStyle = fade(c, 0, -72, 24, 70, rim, col, '#0d1236', warm, col);
      c.fillRect(-74, -74, 148, 148);
      const lens = c.createRadialGradient(0, -3, 30, 0, 0, 71);
      lens.addColorStop(0, '#00000000'); lens.addColorStop(0.74, '#0c0b2a65');
      lens.addColorStop(0.94, col); lens.addColorStop(1, rim);
      disc(c, 0, 0, 71, lens);
      glow(c, -20, -25, 42, rim, 0.37);
      for (const [x, y, w, h, ink] of [[-26, -42, 22, 8, '#d0fbff91'], [7, -51, 7, 4, '#d9e5ff97'], [19, 50, 15, 4, rim + '98']]) {
        c.beginPath(); c.ellipse(x, y, w, h, -0.42, 0, tau); c.fillStyle = ink; c.fill();
      }
      c.beginPath(); c.arc(0, 0, 63, 0.4, 1.85); c.strokeStyle = rim; c.lineWidth = 2; c.stroke();
    });
  }
  const jewels = lazy(() => [glass('#302978', '#58b8ff', '#573479'),
    glass('#1b688f', '#83f4ff', '#3aa5cd'), glass('#ae3353', '#ffca85', '#8a2458')]);
  // ---- The atom. Its rings are the key's three, 50 by 16 at 0, 60 and 120 degrees, when it faces us. It has no face: it
  // acts with its rings. o: { R (radius), rot (a turn of the whole), t, tuck 0-1 (rings drawn in tight, afraid), flat (the
  // rings' opening: 0 a line, 1 a circle, 0.32 at rest), squash, pull (0-1, stretching along axis before it splits), axis,
  // cols, a, core, n (balls in its middle), hot }. ----
  const HOT = ['#ff4324', '#ffab24', '#c51e28', '#ffe58b'], NUC = list(20, i => { const y = 1 - 2 * (i + 0.5) / 20, r = sqrt(1 - y * y), a = i * 2.39996; return [r * cos(a), y, r * sin(a)]; });
  function atom(c, P, at, o) {
    const { R, rot = [1, 0, 0, 0, 1, 0, 0, 0, 1], t = 0, tuck = 0, open = 0.32, squash = 0, pull = 0, axis = [1, 0, 0], col = orange, cols = HOT, a = 1, n = 14, hot = 0, only, wob = 0 } = o, q0 = P.proj(at); if (!q0 || a <= 0.01) return;
    const k = P.f / q0[2]; if (R * k < 1.2) { dab(c, bead(col), q0[0], q0[1], 1.4, a); return; } if (abs(q0[0]) > 900 + 2.4 * R * k || abs(q0[1]) > 1500 + 2.4 * R * k) return;
    const toW = v => { let x = v[0] * (1 + 0.35 * squash), y = v[1] * (1 - 0.6 * squash), z = v[2]; let p = app(rot, [x, y, z]); if (pull) { const d = dot(p, axis), l = R * (1 + 0.9 * pull), w = 1 - 0.55 * pull * exp(-((d / (0.42 * R)) ** 2)) - 0.12 * pull; p = add(mul3(sub(p, mul3(axis, d)), w), axis, d * (1 + 0.95 * pull)); } return add(at, p); };
    const Rr = R * (1 - 0.52 * tuck), zc = q0[2], w = max(0.9, 0.043 * R * k * (1 - 0.3 * tuck)), N = R * k < 30 ? 20 : R * k < 120 || LITE ? 52 : 80, sl = sqrt(1 - open * open);
    const pt = (i, an) => { const x = cos(an) * Rr * (1 + 0.05 * wob * sin(3 * an + t * 9 + i)), y = sin(an) * open * Rr, z = sin(an) * sl * Rr, b = i * PI / 3; return toW([x * cos(b) - y * sin(b), x * sin(b) + y * cos(b), z]); };
    const back = [], front = []; for (let i = 0; i < 3; i++) { let run = null, was = 0; for (let j = 0; j <= N; j++) { const s = P.proj(pt(i, j / N * tau)); if (!s) { run = null; continue; } const f = s[2] <= zc ? 1 : -1; if (!run || f !== was) { if (run) run.push([s[0], s[1]]); run = [[s[0], s[1]]]; (f > 0 ? front : back).push(run); was = f; } else run.push([s[0], s[1]]); } }
    const el = list(3, i => { const an = t * (1.7 + 0.3 * i) + [0, 2.1, 4.2][i], s = P.proj(pt(i, an)), tail = R * k > 26 ? list(8, j => P.proj(pt(i, an - 0.09 * (j + 1)))).filter(Boolean) : []; return s && { s, tail, f: s[2] <= zc }; }).filter(Boolean);
    const electron = e => { const r = max(1.3, 0.11 * R * P.f / e.s[2] * (1 - 0.2 * tuck)); lay(c, () => { let last = e.s; e.tail.forEach((p, j) => { line(c, [[last[0], last[1]], [p[0], p[1]]], rgba(light(col, 0.4), 0.55 * a * (1 - j / 8)), r * 1.3 * (1 - j / 9)); last = p; }); glow(c, e.s[0], e.s[1], r * 3.2, col, 0.5 * a); }); const [x, y] = e.s;
      dab(c, bead(col), x, y, r, a);
      if (r > 4) {
        disc(c, x - r * 0.16, y - r * 0.18, r * 0.53, '#fffedc');
        glint(c, x - r * 0.31, y - r * 0.31, r * (1.02 + 0.34 * sin(t * 5 + e.s[2] * 0.006)), '#fff9c8ed');
      }
    };
    c.save(); if (a < 1) c.globalAlpha *= a;
    lay(c, () => glow(c, q0[0], q0[1], R * k * (1.5 + 0.9 * hot), tint(col, '#ff6a2a', 0.35), 0.42 + 0.4 * hot));
    for (const r of back) filament(c, r, col, w, true); for (const e of el) if (!e.f) electron(e);
    const m = R * 0.23 * (1 + 0.1 * hot), rb = R * (n > 9 ? 0.105 : 0.12), balls = NUC.slice(0, n).map((v, i) => { const u = i * 20 / n | 0, b = NUC[u % 20], g = app(rot, mul3(b, m * (0.72 + 0.28 * noise(i)))); if (pull) { const d = i % 2 ? 1 : -1; const s = add(mul3(g, 1 - 0.16 * pull), axis, d * pull * R * 0.5); return [P.proj(add(at, s)), i]; } return [P.proj(add(at, [g[0] * (1 + 0.3 * squash), g[1] * (1 - 0.3 * squash), g[2]])), i]; }).filter(b => b[0]).sort((x, y) => y[0][2] - x[0][2]);
    if (R * k > 25) {
      const r = R * k * (0.38 + 0.18 * hot);
      glow(c, q0[0], q0[1], r * 1.8, '#ff541b', 0.69);
      glow(c, q0[0], q0[1], r, '#ffe282', 0.94);
    }
    for (const [s, i] of balls) {
      if (hot > 0.3) s[0] += 0.03 * R * k * hot * sin(t * 23 + i * 3);
      dab(c, bead(cols[i % cols.length]), s[0], s[1], rb * P.f / s[2]);
    }
    if (R * k > 65) {
      const d = 0.018 * R * k;
      for (const [s, i] of balls.slice(-4)) {
        disc(c, s[0] - d, s[1] - d, d, '#fff7c7');
        if (i % 2) glint(c, s[0] - d, s[1] - d, d * (2.2 + sin(5 * t + i)), '#fffcea');
      }
    }
    for (const r of front) filament(c, r, col, w, false); for (const e of el) if (e.f) electron(e);
    c.restore();
  }
  const mul3 = (v, s) => [v[0] * s, v[1] * s, v[2] * s];
  // A turn that makes +z of the thing look at the eye, so the rings show the key's own mark, tipped a little by dx, dy, dz.
  const facing = (P, at, dx = 0, dy = 0, dz = 0) => { const d = sub(P.pos, at), yaw = atan2(-d[0], -d[2]), pit = atan2(d[1], hypot(d[0], d[2])); return mul(turn(0, yaw, 0), mul(turn(pit, 0, 0), turn(dx, dy, dz))); };

  // ---- A bang, for the sizes in between: light that swells and stays calm, a ring that runs over the ground, sparks that
  // fall back. u: seconds since it went off. No white screen: the light belongs to the thing that made it. ----
  function bang(g, P, at, size, u, col, seed, { sparks = 46, ring = true, up = 1, floor: gy = null, dim = 1 } = {}) {
    if (u <= 0 || u > 5) return; const q = P.proj(at); if (!q) return; const k = P.f / q[2] * size;
    lay(g, () => {
      const lit = rise(u, 0, 0.35) * (1 - 0.8 * rise(u, 0.5, 2.6)) * (1 - rise(u, 2.6, 5)); glow(g, q[0], q[1], min(1500, k * 2.6 * out(u / 0.9)), col, 0.42 * lit * dim); glow(g, q[0], q[1], k * 0.75 * out(u / 0.4), '#fff2c8', 0.7 * dim * (1 - rise(u, 0.2, 1)));
      if (ring && u < 2.2) { const r = size * 3.4 * out(u / 2.2), n = 40, y = gy ?? at[1]; let run = []; for (let i = 0; i <= n; i++) { const an = i / n * tau, s = P.proj([at[0] + cos(an) * r, y, at[2] + sin(an) * r]); if (s) run.push([s[0], s[1]]); } if (run.length > 2) { const f = 1 - u / 2.2; line(g, run, rgba(col, 0.4 * f), max(1, k * 0.16 * f)); line(g, run, rgba(light(col, 0.7), 0.8 * f), max(0.8, k * 0.04 * f)); } }
      for (let i = 0; i < some(sparks, 0.6); i++) { const an = noise(i + seed) * tau, el = (0.15 + 0.85 * noise(i + seed + 31)) * PI / 2, v = size * (1.6 + 3.2 * noise(i + seed + 7)), T1 = 0.9 + 1.5 * noise(i + seed + 13); if (u > T1) continue; const pos = w => add(at, [cos(an) * cos(el) * v * (1 - exp(-1.7 * w)), up * (sin(el) * v * 0.85 * w - size * 1.25 * w * w), sin(an) * cos(el) * v * (1 - exp(-1.7 * w))]), A = P.proj(pos(u)), Z = P.proj(pos(max(0, u - 0.09))); if (A && Z) line(g, [[Z[0], Z[1]], [A[0], A[1]]], rgba(i % 3 ? light(col, 0.35) : '#fff4c8', 1 - u / T1), max(0.8, k * 0.045 * (1 - 0.6 * u / T1))); }
    });
  }

  // ---- The season key: the atom on a twelve-point star. y runs up from the tip of the blade, its front at -z. ----
  const KEYH = 545, outline = pts => pts.map(([x, y]) => [x - 120, KEYH - y]).reverse();
  const keyArt = lazy(() => drawing(root.SentaiKeys.renderKey('dynaman', 'after'), 480, 1090));
  // Its solid: the star 32 deep, its red field standing a hair proud of the rim, the three orbits and the middle in relief.
  const BOWZ = 16, BLADEZ = 8;
  const keyMesh = lazy(() => {
    const st = mats.metal('#d2d7dc', { metal: 0.5 }), brass = mats.metal('#eab845', { metal: 0.55 }), dark = mats.metal('#6d7478'), field = mats.paint('#b23a36'), au = mats.metal('#ffa651', { metal: 0.4 }), bev = LITE ? 0 : 2.4;
    const star = (r0, r1) => list(24, i => { const a = -PI / 2 + i * PI / 12, r = i % 2 ? r0 : r1; return [120 + r * cos(a), 132 + r * sin(a)]; });
    const bit = (x0, x1, y0, y1, z) => move(block0(x1 - x0, y1 - y0, 2 * z, brass, { bevel: 0 }), { at: [(x0 + x1) / 2 - 120, KEYH - y1, 0] });
    const slabOf = (pts, z, m, b = 0) => move(plate0(outline(pts), 2 * z, m, { bevel: b, fan: true }), { at: [0, 0, -z] });
    const orbit = i => tube0(list(LITE ? 14 : 26, j => { const a = j / (LITE ? 14 : 26) * tau, x = 50 * cos(a), y = 16 * sin(a), b = i * PI / 3; return [x * cos(b) - y * sin(b), KEYH - 116 + x * sin(b) + y * cos(b), 0]; }), 3, 4, au, { closed: true });
    return join(slabOf(star(84, 118), BOWZ, st, bev), slabOf(star(72, 101), BOWZ + 0.6, field), ...sides.flatMap(s => list(3, i => move(orbit(i), { at: [0, 0, s * (BOWZ + 1.4)] }))), ...sides.map(s => move(ball0(11, au, 10, 6), { at: [0, KEYH - 116, s * (BOWZ + 1)], scale: [1, 1, 0.4] })), move(block0(56, 60, 26, st, { bevel: 0 }), { at: [0, 238, 0] }), move(block0(42, 44, 20, dark, { bevel: 0 }), { at: [0, 252, 0] }), bit(114, 158, 290, 536, BLADEZ), bit(96, 114, 290, 326, BLADEZ), ...[98, 90, 98, 90, 98].map((x, i) => bit(x, 114, 348 + 38 * i, 364 + 38 * i, BLADEZ)));
  });
  // What is left of a solid above y0 of its own height: the rest is inside the lock.
  function above(M, y0) {
    const V = [...M.V], F = []; for (const f of M.F) {
      const q = f.v, n = q.length; let low = 0; for (const i of q) if (M.V[i][1] < y0) low++; if (low === n) continue; if (!low) { F.push(f); continue; }
      const v = []; for (let i = 0; i < n; i++) { const a = M.V[q[i]], b = M.V[q[(i + 1) % n]]; if (a[1] >= y0) v.push(q[i]); if ((a[1] < y0) !== (b[1] < y0)) { V.push(mid(a, b, (y0 - a[1]) / (b[1] - a[1]))); v.push(V.length - 1); } }
      if (v.length > 2) F.push({ ...f, v, n: f.n || f.N[0], N: undefined });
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

  // Paint the surface in the same depth pass as the solid. The kit supplies
  // the four visible corners, even for a part that is turning or deforming.
  // Only an overlay, so the original face still takes light from the blasts.
  // Split a painted tile only once. Both halves have their right angle
  // at the origin. Each can now be pinned with one transform and one blit,
  // without pushing hundreds of triangular clips onto the canvas per frame.
  function halves(pic, scale) {
    const w = round(pic.width * scale), h = round(pic.height * scale);
    return [false, true].map(flip => texture(w, h, c => {
      c.beginPath(); c.moveTo(0, 0); c.lineTo(w, 0); c.lineTo(0, h); c.closePath(); c.clip();
      if (flip) { c.translate(w, h); c.scale(-1, -1); }
      c.drawImage(pic, 0, 0, w, h);
    }));
  }
  function stamp(c, pic, a, b, d) {
    const u = (b[0] - a[0]) / pic.width, v = (b[1] - a[1]) / pic.width;
    const x = (d[0] - a[0]) / pic.height, y = (d[1] - a[1]) / pic.height;
    if (abs(u * y - x * v) < 0.00002) return;
    c.save(); c.transform(u, v, x, y, a[0], a[1]); c.drawImage(pic, 0, 0); c.restore();
  }
  function transfer(get, least, opacity = 1, quick) {
    const tile = lazy(() => halves(get(), LITE ? 0.66 : 1));
    const fn = (c, at, { px, lum }) => {
      const p = at(0, 0), q = at(1, 0), r = at(1, 1), s = at(0, 1);
      const w = r[0] - p[0], h = r[1] - p[1];
      const area = abs(w * (s[1] - q[1]) - h * (s[0] - q[0])) * 0.5;
      const stretch = max(px, abs(h), abs(w));
      const amount = rise(px, fn.least, fn.least * 2) * rise(area, 80, 380) * (1 - rise(stretch, 860, 1550));
      if (amount < 0.01) return;
      c.globalAlpha *= opacity * amount * min(1, 0.54 + 0.55 * lum);
      // A phone can show hundreds of grains at once. Use a few strokes
      // for their distant faces, blending in the wash only in close-up.
      if (LITE && quick) {
        const mix = rise(area, 22000, 44000);
        if (mix < 1) {
          const a = c.globalAlpha;
          c.globalAlpha = a * (1 - mix);
          quick(c, at, px);
          c.globalAlpha = a * mix;
        }
        if (!mix) return;
      }
      const [top, bottom] = tile();
      stamp(c, top, s, r, p); stamp(c, bottom, q, p, r);
    };
    fn.least = least * (LITE ? 1.38 : 1);
    return fn;
  }
  // A handful of reusable washes. Seeds belong to stones, never frames.
  const swatches = (n, w, h, brush, least, alpha, quick) => {
    const pics = list(n, i => lazy(() => texture(w, h, c => brush(c, w, h, i))));
    const paint = pics.map((p, i) => transfer(p, least, alpha,
      quick && ((c, at, px) => quick(c, at, px, i))));
    return i => paint[i % n];
  };
  function flecks(c, w, h, seed, n, dark, pale) {
    for (let i = 0; i < n; i++) {
      const k = seed * 31 + i * 5, x = noise(k) * w, y = noise(k + 1) * h;
      const r = 0.55 + 4 * noise(k + 2) ** 7;
      c.fillStyle = i % 3 ? dark : pale; c.fillRect(x, y, r * 1.45, r * 0.74);
      if (r > 3) { c.fillStyle = pale; c.fillRect(x, y - 1, r, 0.9); }
    }
  }
  // Sun-bleached limestone at the surface, violet shale and copper veins below.
  function strata(c, w, h, seed, cave) {
    const dark = cave ? '#160e2a' : '#633324', pale = cave ? '#71d8d6' : '#fff0bd';
    const base = seed * 117, k = i => noise(base + i);
    c.fillStyle = fade(c, 0, 0, 0, h, dark + '08', dark + '24', dark + '7c'); c.fillRect(0, 0, w, h);
    const edge = y => list(13, j => [j * w / 12, y + (k(y + j) - 0.5) * 10 * sin(j * PI / 12)]);
    for (let i = 0; i < 7; i++) {
      const y = i * h / 7, p = edge(y), next = edge(y + h / 7);
      poly(c, p.concat(next.reverse()), (i % 3 ? dark : pale) + (i === 4 ? '4c' : '19'));
      line(c, p, dark + '83', i % 3 ? 1.7 : 3);
      line(c, p.map(([x, v]) => [x, v + 2]), pale + '8a', 1.2);
      for (let j = 0; j < 6; j++) {
        const x = k(i * 8 + j) * w, a = y + 4 + 14 * k(42 + i - j);
        line(c, [[x, a], [x + k(i + j) * 50, a - 2]], (j % 2 ? pale : dark) + '44', 0.7 + k(j) * 3);
      }
    }
    for (let i = 0; i < 9; i++) {
      const x = w * k(i * 4), y = h * k(i * 4 + 1) - 28, tall = 22 + k(i * 4 + 2) * 118;
      const p = list(7, j => [x + (k(i * 21 + j) - 0.5) * 11 - j * 1.6, y + j * tall / 6]);
      poly(c, p.concat([[x + 21, y + tall * 0.27], [x + 32, y]]), dark + '45');
      line(c, p, dark + 'bb', 1.6);
      line(c, p.map(([a, b]) => [a - 2, b]), pale + '8c', 1.2);
    }
    if (cave && seed % 3 === 1) {
      const v = list(14, i => [i * w / 13, 158 - i * 7 + k(85 + i) * 24]);
      line(c, v, '#162135d0', 9); line(c, v, '#3199adac', 5); line(c, v, '#9affebbc', 1.4);
      for (let i = 2; i < 13; i += 3) {
        const [x, y] = v[i]; line(c, [[x, y], [x + 8, y - 12], [x + 6, y - 24]], '#87ced9c4', 2);
      }
    }
    flecks(c, w, h, seed, 640, dark + '76', pale + '88');
  }
  const seams = cave => (c, at, px, i) => {
    const y = 0.26 + 0.22 * noise(i), f = px * 0.014;
    poly(c, [at(0, 0), at(1, 0), at(1, y), at(0.6, y + 0.08), at(0, y)], '#20112d53');
    line(c, [at(0, y), at(0.6, y + 0.08), at(1, y)], cave && i % 3 === 1 ? '#69e0dfc2' : '#ffe8a880', 1.4 * f);
    line(c, [at(0, 0.73), at(0.4, 0.67), at(1, 0.73)], '#30192a99', f);
    line(c, [at(y, 0.12), at(y + 0.14, 0.5), at(y + 0.07, 0.78)], '#25193277', f);
  };
  const strataQ = swatches(6, 224, 168, (c, w, h, i) => strata(c, w, h, i, false), 20, 0.96, seams(false));
  const strataR = swatches(8, 224, 168, (c, w, h, i) => strata(c, w, h, i, true), 32, 0.91, seams(true));
  const grit = swatches(7, 192, 192, (c, w, h, i) => {
    for (let j = 0; j < 80; j++) {
      const z = j * 23 + i, x = noise(z) * w, y = noise(z + 1) * h, r = 3 + 32 * noise(z + 2);
      poly(c, [[x - r, y], [x + r, y - r * 0.13], [x + r * 0.5, y + r * 0.3], [x - r, y + r * 0.7]], j % 2 ? '#45262b16' : '#ffe6ac26');
    }
    for (let j = 0; j < 26; j++) {
      const z = j * 18 + i, x = noise(z + 5) * w, y = noise(z + 6) * h, r = 1 + noise(z + 7) ** 2 * 9;
      poly(c, [[x - r, y], [x - r / 3, y - r * 0.56], [x + r * 1.3, y], [x + r * 1.8, y + r * 0.45], [x, y + r * 0.6]], '#4a2928ad');
      poly(c, [[x - r, y], [x - r / 3, y - r * 0.65], [x + r * 0.7, y - r * 0.14], [x, y + r * 0.15]], '#fff0bdc9');
    }
    flecks(c, w, h, i, 830, '#3216239d', '#ffebbbcc');
  }, 50, 0.89, (c, at, px, i) => {
    const x = 0.2 + 0.5 * noise(i + 8);
    poly(c, [at(x, 0.2), at(x + 0.05, 0.32), at(x + 0.21, 0.25), at(x + 0.08, 0.17)], '#4c272395');
    line(c, [at(x, 0.2), at(x + 0.05, 0.32), at(x + 0.13, 0.29)], '#ffdd90b6', px * 0.012);
  });
  const weather = (M, detail) => {
    M.F.forEach((f, i) => { if (f.v.length === 4) f.d = detail(i, f); });
    return M;
  };

  // ==== Q: the quarry. The robot stands at the middle, its front to -z; the box stands before it on a boulder. ====
  const SUN = norm([-0.62, 0.62, -0.72]), FOOT = [77, 0, 0], BOX = [-88, 0, -330], BOXTOP = 47;
  const lumpy = (r, m, seed, nu, nv, amp = 0.3, pick) => { const M = ball0(r, m || strataMat[0], nu, nv); return facet({ V: M.V.map(v => { const k = 1 - amp + 2 * amp * fbm(2 + v[0] / r * 1.3 + seed, 2 + v[1] / r * 1.3 + v[2] / r * 0.9 + seed * 0.7, 2); return [v[0] * k, v[1] * k * 0.78, v[2] * k]; }), F: M.F }, pick); };
  const OCHRE = ['#d9b483', '#cda470', '#e2c194', '#c39862', '#d3ad80'], strataMat = OCHRE.map(c => mats.matte(c)), floorMat = ['#c09c78', '#bb9870', '#d0ac80', '#c39b6a'].map(c => mats.matte(c));
  // Terraces all round, cut in steps: higher behind the robot, low in front where the road comes in.
  const cliffs = lazy(() => {
    const na = LITE ? 40 : 64, prof = [[1010, -6], [1050, 96], [1080, 190], [1230, 204], [1275, 330], [1300, 430], [1470, 446], [1520, 590], [1560, 720], [1900, 752]], V = [], F = [], cols = ['#a56742', '#c79365', '#e6b57b', '#b36e4c', '#cf8b57', '#efbc7e', '#995b47', '#db9964', '#9aa34e'].map(c => mats.matte(c));
    const hi = a => 0.42 + 0.68 * (0.5 + 0.5 * cos(a)) ** 0.8 + 0.1 * sin(3 * a + 1);
    prof.forEach(([r, y], j) => { for (let i = 0; i < na; i++) { const a = i / na * tau, k = noise(i * 3 + j * 57), w = 1 + 0.07 * sin(5 * a) + 0.05 * sin(9 * a + 2) + (k - 0.5) * 0.045; V.push([sin(a) * r * w, y * hi(a) * (1 + 0.07 * (noise(i + j * 31) - 0.5)), cos(a) * r * w]); } });
    for (let j = 0; j < prof.length - 1; j++) for (let i = 0; i < na; i++) { const p = j * na + i, q = j * na + (i + 1) % na, m = cols[(j + (noise(i * 5 + j) > 0.72 ? 1 : 0)) % 9]; F.push({ v: [q, p, p + na, q + na], m, d: j % 3 !== 2 ? strataQ(floor(noise(i + j * 17) * 6)) : grit(i) }); }
    return facet2({ V, F });
  });
  // A thin line of scrub in the distance gives the quarry a scale. Its
  // roots are on the top lip of the actual cut, not the camera horizon.
  const scrub = lazy(() => texture(768, 144, (c, w) => {
    const tree = (x, y, h, shade, glint) => {
      c.fillStyle = shade; c.fillRect(x - 1.2, y - h, 2.4, h);
      for (let j = 0; j < 7; j++) {
        const r = h * (0.055 + j * 0.035), a = y - h + j * h * 0.106;
        poly(c, [[x, a - 7], [x + r, a + h * 0.18], [x, a + h * 0.14], [x - r, a + h * 0.19]], shade);
        poly(c, [[x, a - 7], [x - r, a + h * 0.19], [x - r * 0.26, a + h * 0.10]], glint);
      }
    };
    for (let i = 0; i < 170; i++) {
      const x = noise(2 + 3 * i) * w, k = noise(3 + 3 * i);
      const r = (45 + 70 * k ** 3) * (0.75 + 0.25 * cos(x / 49));
      tree(x, 132, r, i < 85 ? '#456263' : '#3a4943', i < 85 ? '#92aba1' : '#9eaa64');
    }
  }));
  function rimQ(c, P) {
    const V = cliffs().V, n = V.length / 10;
    for (let i = 0; i < n; i++) {
      const p = V[8 * n + i], q = V[8 * n + (i + 1) % n];
      const a = P.proj(p), b = P.proj(q);
      if (!a || !b || a[2] < 180 || b[2] < 180 || b[0] < a[0] || b[0] < seen.x0 || a[0] > seen.x1) continue;
      const next = j => 48 + 116 * noise((j % n) * 7);
      const s = P.proj(add(p, [0, next(i), 0])), t = P.proj(add(q, [0, next(i + 1), 0]));
      if (!s || !t || a[1] < seen.y0 && b[1] < seen.y0) continue;
      c.save(); c.globalAlpha *= 0.83;
      const dx = b[0] - a[0], dy = b[1] - a[1], height = (a[1] + b[1] - s[1] - t[1]) * 0.55;
      if (height > 1) {
        c.transform(dx, dy, 0, height, a[0], a[1]);
        c.drawImage(scrub(), floor(noise(i * 19) * 510), 0, 255, 144, -0.01, -0.81, 1.02, 1);
      }
      c.restore();
    }
  }
  // As facet(), but keeps a face's detail painter, and turns each face toward the middle or up.
  const facet2 = M => ({ V: M.V, F: M.F.map(f => { const a = M.V[f.v[0]], b = M.V[f.v[1]], c = M.V[f.v[2]], n = norm(cross(sub(c, a), sub(b, a))), m = mid(a, c, 0.5), s = n[1] * 900 - n[0] * m[0] * 0.5 - n[2] * m[2] * 0.5 < 0; return s ? { ...f, v: [...f.v].reverse(), n: mul3(n, -1) } : { ...f, n }; }) });
  const floorM = lazy(() => { // the quarry floor, with a hole where the fine patch round the foot goes
    const st = LITE ? 130 : 86, n = floor(2300 / st), V = [], F = [], at = (i, j) => j * (n + 1) + i, h = (x, z) => { const d = hypot(x, z); return d > 1000 || (abs(x) < 300 && abs(z) < 420) ? 0 : 9 * (noise(x * 0.7 + z * 1.3) - 0.4); };
    const X0 = i => { const x = -1150 + i * st; return x; };
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const x = X0(i), z = X0(j); V.push([x + (noise(i * 7 + j) - 0.5) * st * 0.5, h(x, z), z + (noise(i + j * 9) - 0.5) * st * 0.5]); }
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) F.push({ v: [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)], m: floorMat[floor(noise(i * 13 + j * 5) * 4)] });
    return weather(facet({ V, F }), i => grit(i * 3));
  });
  const ROCKM = lazy(() => list(5, i => lumpy(10, null, i * 3 + 1, LITE ? 6 : 8, LITE ? 4 : 5, 0.3, (n, v) => strataMat[(i + (v[1] > 2 ? 1 : 0)) % 5])));
  const STONES = lazy(() => list(LITE ? 60 : 120, i => { let x, z, k = 0; do { x = (noise(i * 3 + k * 71) - 0.5) * 1500; z = -640 + noise(i * 5 + 2 + k * 37) * 1500; k++; } while (hypot(x - 77, z) < 90 || hypot(x + 77, z) < 90 || hypot(x - BOX[0], z - BOX[2]) < 60 || (abs(x) < 190 && z < -330)); const s = 0.25 + 1.1 * noise(i * 11) ** 3 * (z > 200 ? 2.6 : 1); return { at: [x, s * 3, z], R: turn(noise(i), noise(i + 4) * 6, noise(i + 8)), s, m: i % 5 }; }));
  const GRAV = lazy(() => list(LITE ? 900 : 1700, i => { const near1 = i % 3 === 0, x = near1 ? FOOT[0] + (noise(i * 3) - 0.5) * 300 : (noise(i * 3) - 0.5) * 1100, z = near1 ? -190 + 330 * noise(i * 5 + 1) : -900 + 1300 * noise(i * 5 + 1), k = printAt(x, z)[0]; return [x, k > 0 ? -99 : 0.6, z, (near1 ? 0.35 : 0.9) + (near1 ? 1.1 : 3.2) * noise(i * 11) ** 3, i % 5]; }).concat(list(LITE ? 360 : 700, i => { const x = FOOT[0] + (noise(i * 3 + 2) - 0.5) * 130, z = 5 + (noise(i * 7 + 4) - 0.5) * 100, k = printAt(x, z)[0]; return [x, k > 0 ? -99 : 0.8 + 1.8 * printAt(x, z)[1], z, 0.22 + 1.1 * noise(i * 13) ** 3, i % 5]; })).concat(list(LITE ? 420 : 800, i => [30 + 100 * noise(i * 3 + 7), 0.6, -122 + 100 * noise(i * 7 + 9), 0.12 + 0.9 * noise(i * 17) ** 3, i % 5]), list(LITE ? 320 : 600, i => { const e = i % 2, z = (e ? -58 : -88) + 28 * noise(i * 7 + 3); return [(e ? 72 : 78) + 46 * (noise(i * 3 + 11) - 0.5), 0.5, z, 0.05 + 0.4 * noise(i * 19) ** 3, i % 5]; })).filter(e => e[1] > -9));
  // At ankle height some ground faces extend through the near plane.
  // Fine grit in world space keeps the surface continuous there, even at
  // the very bottom of a tall screen where those faces cannot take stamps.
  const grainsNear = ['#f4d6a6', '#76503b', '#cf9b60', '#a4795a', '#ffe6ad'];
  function fineGravel(g, P, opacity, step, pebbles = false) {
    if (!opacity) return;
    // Only generate the small area immediately in front of the lens.
    // Snap this window to the world grid so a stone never slides or blinks.
    const x0 = floor(P.pos[0] / step), z0 = floor(P.pos[2] / step);
    const w = LITE ? 13 : 19, points = [];
    for (let j = -4; j < 24; j++) for (let i = -w; i <= w; i++) {
      const key = (x0 + i) * 741 + (z0 + j) * 17, k = 0.82 * noise(key);
      const x = (x0 + i + k) * step, z = (z0 + j + noise(key + 1)) * step;
      const r = 0.055 + 0.21 * noise(key + 2) ** 5;
      const size = r * step * (1 - rise(abs(x - P.pos[0]) / step, w - 4, w - 1)) * (1 - rise((z - P.pos[2]) / step, 13, 23));
      if (size > 0) points.push([x, pebbles ? hP(x, z) + 1.5 : 0.4, z, size, abs(key) % 5]);
    }
    g.save(); g.globalAlpha *= 0.71 * opacity;
    gritDraw(g, P, points, grainsNear);
    g.restore();
  }
  const plantM = lazy(() => { // the crusher on the far terrace, with its belt: the size of things
    const w = mats.paint('#8f9ca0'), r = mats.paint('#c9573a'), d = mats.metal('#5f676c'), y = mats.paint('#e0b13a');
    return join(panel(120, 150, 90, w, [0, 40, 0], 'front', vent), stand(140, 14, 110, r, [0, 190, 0]), panel(70, 60, 60, w, [0, 204, 0], 'front', vent), stand(82, 8, 72, r, [0, 264, 0]), ...sides.flatMap(s => sides.map(t => stand(12, 42, 12, d, [s * 50, 0, t * 34]))), rod([60, 60, 0], [330, 210, 40], 9, y, 4), ...list(4, i => rod([110 + i * 62, 0, 12 + i * 8], [110 + i * 62, 86 + i * 34, 12 + i * 8], 4, d, 4)), move(lathe0([[0, 0], [90, 0], [0.5, 74]], 9, mats.matte('#c9a272')), { at: [360, 0, 50] }));
  });
  // The blasting box and the ankle locks share enamel, machined aluminium
  // and the black chevrons of a quarry danger plate. All the badges are
  // inside the face boundaries, so the open space in a foot stays open.
  function screw(c, x, y, r) {
    disc(c, x, y + 1, r + 1, '#291521'); disc(c, x, y, r, fade(c, x, y - r, x, y + r, '#fff9cb', '#996445', '#ffc978'));
    line(c, [[x - r * 0.5, y + r * 0.5], [x + r * 0.5, y - r * 0.5]], '#382633', r * 0.32);
  }
  function caution(c, x, y, w, h, n) {
    c.save(); c.translate(x, y); c.beginPath(); c.rect(0, 0, w, h); c.clip();
    c.fillStyle = '#201b29'; c.fillRect(0, 0, w, h);
    const l = w / n;
    for (let i = -1; i <= n; i++) {
      const t = i * l;
      poly(c, [[t, h], [t + l * 0.5, h], [t + l, 0], [t + l * 0.5, 0]], '#ffbc30');
    }
    c.restore();
  }
  const brassLid = transfer(lazy(() => texture(560, 330, (c, w, h) => {
    c.fillStyle = fade(c, 0, 0, w, h, '#512712', '#ffd168', '#fff4af', '#c4772b', '#87421e', '#ffc253');
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 320; i++) {
      const y = noise(i) * h;
      line(c, [[0, y], [w, y]], i % 2 ? '#fff4da24' : '#69251620', 0.9);
    }
    c.strokeStyle = '#562215'; c.lineWidth = 4; c.strokeRect(9, 9, 542, 312);
    for (const s of sides) {
      const x = 280 + 181 * s;
      for (const y of [26, 302]) screw(c, 280 + 252 * s, y, 9);
      caution(c, x - 55, 250, 110, 32, 5);
      for (let i = 0; i < 4; i++) {
        const y = 128 + i * 24;
        line(c, [[x - 44, y + 3], [x + 44, y + 3]], '#ffe392', 13);
        line(c, [[x - 44, y], [x + 44, y]], '#492720', 12);
        line(c, [[x - 44, y - 2], [x + 44, y - 2]], '#160f19', 5);
      }
    }
    c.translate(280, 165);
    for (const [r, ink] of [[117, '#ffd274'], [114, '#6f351b'], [108, '#1a2131'], [89, '#ffe99d']]) disc(c, 0, 0, r, ink);
    for (let j = 0; j < 48; j++) {
      c.rotate(tau / 48);
      line(c, [[0, 93], [0, j % 3 ? 98 : 104]], j % 12 ? '#ffdb76' : '#ff5b31', j % 3 ? 2 : 5);
    }
  })), 27);
  const redCase = transfer(lazy(() => texture(520, 240, (c, w, h) => {
    c.fillStyle = fade(c, 0, 0, 0, h, '#4e1419', '#ef4929', '#b11d19', '#6d1324'); c.fillRect(0, 0, w, h);
    c.strokeStyle = '#511629'; c.lineWidth = 10; c.strokeRect(12, 8, 496, 216);
    c.strokeStyle = '#ff9c52'; c.lineWidth = 2; c.strokeRect(17, 14, 486, 206);
    caution(c, 78, 23, 364, 23, 13);
    for (const x of [39, 481]) {
      for (const y of [36, 190]) screw(c, x, y, 11);
      for (let i = 0; i < 6; i++) line(c, [[x - 11, 76 + i * 15], [x + 11, 76 + i * 15]], '#511222', 8);
    }
    flecks(c, w, h, 3, 320, '#3a1a1236', '#fff99080');
  })), 18);
  const lampsPlate = transfer(lazy(() => texture(370, 106, (c, w, h) => {
    c.fillStyle = fade(c, 0, 0, 0, h, '#100d1c', '#473844', '#191622'); c.fillRect(0, 0, w, h);
    c.strokeStyle = '#fbbe69'; c.lineWidth = 3; c.strokeRect(5, 5, w - 10, h - 10);
    for (let i = 0; i < 5; i++) {
      const x = 185 + LAMPX(i) * 10;
      disc(c, x, 51, 31, '#090e16'); disc(c, x, 51, 28, fade(c, x, 23, x, 79, '#fff6c3', '#b76721', '#fcd780'));
      disc(c, x, 51, 23.5, '#301725');
      line(c, [[x - 12, 91], [x + 12, 91]], FIVE[i][3], 4);
    }
    for (const x of [17, 353]) for (const y of [17, 89]) screw(c, x, y, 5);
  })), 19);
  const rails = transfer(lazy(() => texture(288, 68, (c, w, h) => {
    c.fillStyle = fade(c, 0, 0, 0, h, '#fffff4', '#506276', '#223149', '#55627a', '#d1e4df');
    c.fillRect(0, 0, w, h); c.fillStyle = '#182337'; c.fillRect(10, 9, w - 20, h - 18);
    for (const x of [29, 259]) screw(c, x, 34, 11);
    caution(c, 50, 24, 188, 20, 9);
    line(c, [[47, 19], [241, 19]], '#d1e8f6', 3);
    line(c, [[47, 50], [241, 50]], '#778a96', 3);
  })), 23, 0.94);
  const vent = transfer(lazy(() => texture(126, 112, (c, w, h) => {
    c.fillStyle = fade(c, 0, 0, w, h, '#774a31', '#fff3ba', '#d6a777', '#d78030'); c.fillRect(0, 0, w, h);
    c.fillStyle = '#352538'; c.fillRect(7, 7, w - 14, h - 14);
    for (let j = 0; j < 4; j++) {
      const y = 23 + j * 20;
      line(c, [[26, y], [100, y]], '#895043', 11);
      line(c, [[26, y - 3], [100, y - 3]], '#ffce75', 4);
    }
    for (const x of [13, 113]) for (const y of [13, 99]) screw(c, x, y, 5);
  })), 28, 0.93);
  const mechanical = M => {
    for (const f of M.F) {
      if (f.v.length !== 4) continue;
      const [p, q, , r] = f.v.map(i => M.V[i]), a = hypot(...sub(p, q)), b = hypot(...sub(p, r));
      if (min(a, b) < 3 || a * b < 38) continue;
      if (b > a * 1.7) {
        f.v = [f.v[1], f.v[2], f.v[3], f.v[0]];
        if (f.N) f.N = [f.N[1], f.N[2], f.N[3], f.N[0]];
      }
      f.d = max(a, b) > 1.7 * min(a, b) ? rails : vent;
    }
    return M;
  };
  function panel(w, h, d, m, at, side, detail, bevel = 0) {
    return move(block0(w, h, d, m, { bevel, sides: { [side]: { d: detail } } }), { at });
  }
  // The blasting box: brass and red paint, five lamps, five binding posts, and the lock in its lid. Its middle at (0, 0).
  const boxM = lazy(() => {
    const rd = mats.paint('#b5342d'), br = mats.metal('#e0aa48', { metal: 0.6 }), dk = mats.plastic('#2a2622'), wood = mats.paint('#6e4526', { spec: 0.3 }), iv = mats.plastic('#efe2c0');
    return join(stand(58, 6, 34, wood, [0, 0, 0]), panel(52, 24, 29, rd, [0, 6, 0], 'front', redCase, LITE ? 0 : 1.2), panel(56, 3, 33, br, [0, 28, 0], 'top', brassLid), ...sides.flatMap(s => [stand(2.4, 22, 31, br, [s * 26, 7, 0]), tube0([[s * 27, 22, -9], [s * 33, 24, -9], [s * 33, 24, 9], [s * 27, 22, 9]], 1.3, 5, dk)]),
      move(lathe0([[8.4, 0], [8.4, 2], [6.6, 3.4], [6.6, 3.6]], LITE ? 14 : 22, br, { hard: true }), { at: [0, 31, 0] }), stand(4.6, 0.5, 1.5, dk, [0.7, 34.3, 0]), over(panel(37, 10.6, 0.8, iv, [0, 11, -15], 'front', lampsPlate), 9), over(stand(39, 12.6, 0.5, br, [0, 10, -14.7]), 6), ...list(5, i => move(lathe0([[2.2, 0], [2.2, 1.6], [1.2, 1.8], [1.2, 3.4], [1.9, 3.8], [0, 4.6]], 8, br), { at: [-20 + i * 10, 31, 10.5] })));
  });
  const LAMPX = i => -14 + i * 7, bulbM = lazy(() => FIVE.map(f => [ball0(2.1, mats.plastic(deep(f[3], 0.55)), 8, 5), ball0(2.1, mats.glow(light(f[3], 0.35)), 8, 5)]));
  const slabM = lazy(() => weather(lumpy(42, null, 9, LITE ? 12 : 18, LITE ? 7 : 10, 0.16, (n, v) => strataMat[n[1] > 0.6 ? 2 : 3]), i => grit(i))); // the boulder under it
  // Five charges behind the robot, each a drum with its colour, half sunk in a heap of gravel.
  const CHX = [0, -285, 285, -570, 570], CHAT = i => [CHX[i], 0, 520 + 0.0002 * CHX[i] ** 2], chargeM = lazy(() => FIVE.map((f, i) => join(move(lathe0([[0, 0], [70, 0], [34, 22], [0, 28]], 9, mats.matte('#c49d6c')), {}), move(lathe0([[17, 0], [17, 40], [15, 43], [0, 43]], 12, mats.paint(i === 1 ? '#37333f' : f[1])), { at: [0, 12, 0] }), move(lathe0([[17.6, 0], [17.6, 5]], 12, mats.paint('#f4ead2')), { at: [0, 30, 0] }), rod([0, 54, 0], [0, 92, 0], 1.6, mats.metal('#8a9094'), 5))));
  const wireAt = (i, u) => { const a = [BOX[0] - 20 + i * 10, BOXTOP + 2, BOX[2] + 12], b = CHAT(i), s = CHX[i] >= 0 && i ? 1 : -1, far = [s * (170 + 22 * i), 1.5, -40 + 20 * i], g = [BOX[0] - 34 + i * 17, 1.5, BOX[2] + 66], w = u < 0.12 ? mid(a, g, u / 0.12) : u < 0.55 ? mid(g, far, (u - 0.12) / 0.43) : mid(far, b, (u - 0.55) / 0.45); return u < 0.12 ? [w[0], lerp(a[1], g[1], (u / 0.12) ** 2), w[2]] : [w[0] + 9 * sin(u * 23 + i), 1.5, w[2]]; };

  // ---- The robot: a spine, hips and legs, and the two foot frames that this season adds. They hang loose until the stomp. ----
  const look = lazy(() => robotLook()), bot = lazy(() => robotRig([1, 2, 3])), GAP = 8, SOLE = 1.6;
  const frameM = lazy(() => { // one frame about the ankle's own point, L; with a tread under it
    const M = robot([4]), at = [-38, -29, 0], V = M.V, F = M.F.filter(f => V[f.v[0]][0] > 0), tread = mats.metal('#7f888e', { metal: 0.45 });
    return join(mechanical(move({ V, F }, { at })), ...list(6, i => stand(8, 1.6, 30, tread, [-28 + i * 11.6 - 0.6, -29.6, 5])));
  });
  const clawM = lazy(() => { const st = mats.metal('#aeb6ba', { metal: 0.5 }), or = mats.paint('#ff9a3c'); return join(box(5, 13, 10, st, [0, 5.4, 0]), box(9, 4.4, 10.4, or, [-3, 10.6, 0]), move(lathe0([[2.9, -6], [2.9, 6]], 8, st), { turn: [PI / 2, 0, 0] })); });
  const LEGS = (up, st) => { const L = { legL: [0, 0, 0.42 * st + 1.2 * up], shinL: [0.12 * up, 0, -0.5 * st - 0.98 * up], footL: [0, 0, 0.08 * st + 0.06 * up], legR: [0, 0, -(0.42 * st + 0.1 * up)], shinR: [0, 0, 0.5 * st + 0.02 * up], footR: [0, 0, -(0.08 * st - 0.08 * up - 0.13 * up)], hips: [0, 0, -0.13 * up], chest: [0, 0, 0.05 * up] }; return L; };
  // How high the leg is: up with a wobble on one foot, down in a rush, held an inch off for as long as we are away.
  const CREEP = 0.13, upAt = T => T < STOP ? rise(T, 10.4, 14.6) * (1 - go(T, 17.4, STOP) ** 2.4 * (1 - CREEP * 1.25)) : T < HIT ? CREEP * 1.25 - CREEP * 0.25 * go(T, STOP, 26) - CREEP * 0.1 * go(T, 111, HIT - 0.2) : T < HIT + 0.1 ? CREEP * 0.9 * (1 - (T - HIT) / 0.1) : 0;
  const LIFTB = 159.6; // the last lift, to look at the print
  function robotV(T) {
    const wob = hold(T, 13.6, 14.6, 16.6, 17.4), up = upAt(T) + (T > LIFTB - 2 ? 0.55 * rise(T, LIFTB, LIFTB + 2.6) : 0), st = lerp(0.3, 1, rise(T, 9.4, 13)) , pose1 = LEGS(up, st), lk = [rise(T, HIT, HIT + 0.12), rise(T, HIT, HIT + 0.16)];
    pose1.hips = [0, 0, pose1.hips[2] + 0.035 * wob * sin(T * 5.2)]; pose1.chest = [0.1 * hold(T, HIT, HIT + 0.12, HIT + 0.3, HIT + 1.5), 0, pose1.chest[2] - 0.06 * wob * sin(T * 5.2 + 0.6)]; pose1.lift = GAP * (1 - lk[1]) + SOLE;
    const J = bot().solve({}, pose1), F = T >= LIFTB - 2 ? null : null, r = bot().point(J, 'footR', [-38, 0, 0]), dx = -79 - r[0], dz = -r[2]; for (const b in J) J[b].at = add(J[b].at, [dx, 0, dz]);
    return { J, lk, up };
  }
  const flip = [-1, 0, 0, 0, 1, 0, 0, 0, 1], frameR = lazy(() => { const M = move(frameM(), { scale: [-1, 1, 1] }); return M; }), clawR = lazy(() => move(clawM(), { scale: [-1, 1, 1] }));
  function robotItems(items, g, P, B, T, Rb) {
    const { J, lk } = Rb, B1 = bot().bones; for (const n in B1) items.push(...faces(g, P, B1[n], { at: J[n].at, R: J[n].R }, B, { look: look() }));
    ['L', 'R'].forEach((s, i) => { const j = J['foot' + s], loose = (1 - lk[i]), rat = loose * hold(T, 10.4, 11, STOP - 0.2, STOP) * 0.05 * sin(T * 11 + i * 2), R = mul(j.R, turn(0, 0, rat)), at = add(j.at, app(j.R, [0, -GAP * loose, 0]));
      items.push(...faces(g, P, i ? frameR() : frameM(), { at, R }, B, { look: look() }));
      const shut = back1((T - LOCKS[i]) / 0.22) * (T > LOCKS[i] ? 1 : 0); for (const d of sides) { const a = -d * lerp(1.15, -0.12, shut); items.push(...faces(g, P, d > 0 ? clawM() : clawR(), { at: add(at, app(R, [d * 21, 1.5, -5])), R: mul(R, turn(0, 0, a)) }, B, {})); } });
  }
  // The ground round the left foot: it swells when the drill comes, and keeps the print of the sole.
  const DAMP = ['#653c31', '#573337', '#724835', '#976248', '#814a32', '#ad7852'].map(c => mats.matte(c));
  const NP = LITE ? [26, 14] : [40, 22], PATCH = [-60, 214, -96, 96], printAt = (x, z) => { const ax = abs(x - FOOT[0]) / 38.5, az = abs(z - 5) / 17.5, i = sat((1 - ax) * 9) * sat((1 - az) * 5), rim = exp(-(((max(ax, az) - 1.17) / 0.12) ** 2)); return [i, rim]; };
  function patch(items, g, P, T, B) {
    const [nx, nz] = NP, hx = i => { const u = i / nx, w = (u - 0.5) * 2; return lerp(PATCH[0], PATCH[1], 0.5 + 0.5 * (0.55 * w + 0.45 * w * w * w)); }, hz = j => { const w = (j / nz - 0.5) * 2; return lerp(PATCH[2], PATCH[3], 0.5 + 0.5 * (0.5 * w + 0.5 * w * w * w)) + 2; }, swell = SW(T), pr = T > HIT ? rise(T, HIT, HIT + 0.1) : 0, V = [], F = [];
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = hx(i), z = hz(j), d = hypot(x - FOOT[0], (z - 5) * 1.3), [a, r] = printAt(x, z), tr = a > 0.9 ? 1.7 * (0.5 + 0.5 * sin((x - FOOT[0]) * 0.54)) : 0; V.push([x, 2 * swell * exp(-((d / 17) ** 2)) + pr * (-5.2 * a + tr + 2.4 * r) + 0.4 * (noise(i * 3 + j * 17) - 0.5) * (i && j && i < nx && j < nz ? 1 : 0) + 0.2, z]); }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const p = j * (nx + 1) + i, v = [p, p + 1, p + nx + 2, p + nx + 1], a = V[v[0]], c = V[v[2]], b = V[v[1]], e = V[v[3]]; let n = norm(cross(sub(c, a), sub(e, b))); if (n[1] < 0) n = mul3(n, -1); F.push({ v, n, d: grit(i * 3 + j * 5), m: pr > 0.5 && printAt((a[0] + c[0]) / 2, (a[2] + c[2]) / 2)[0] > 0.5 ? DAMP[(sin(((a[0] + c[0]) / 2 - FOOT[0]) * 0.54) > 0 ? 3 : 0) + floor(noise(i * 7 + j * 3) * 3)] : floorMat[floor(noise(i * 13 + j * 5) * 4)] }); }
    items.push(...faces(g, P, { V, F }, {}, B));
    if (T > LIFTB - 0.4) {
      const reveal = rise(T, LIFTB - 0.4, LIFTB + 1.1);
      // The loose crumbs sit on the actual triangles of the crumpled
      // patch. Project only the small neighbourhood around the heel.
      for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
        const idx = j * (nx + 1) + i, a = V[idx], b = V[idx + nx + 2];
        if (abs(a[0] - FOOT[0]) > 54 || abs(a[2] - 5) > 32) continue;
        const seed = j * 37 + i;
        const u = noise(seed * 3), v = noise(seed * 3 + 1);
        const p = mid(mid(a, V[idx + 1], u), mid(V[idx + nx + 1], b, u), v);
        const s = P.proj(p);
        if (!s || s[2] <= 5 || abs(s[0]) > -seen.x0 + 40 || abs(s[1]) > -seen.y0 + 40) continue;
        const size = (0.09 + 0.55 * noise(seed * 3 + 2) ** 4) * P.f / s[2];
        if (size < 0.85) continue;
        items.push({ d: 0, draw() {
          const [x, y] = s;
          g.save(); g.globalAlpha *= reveal;
          poly(g, [[x - size, y], [x + size * 1.8, y + size * 0.44], [x, y + size * 0.6]], '#2b131cd9');
          poly(g, [[x - size, y], [x - 0.36 * size, y - size], [x + size, y], [x, y + size * 0.3]], '#ae754c');
          line(g, [[x - size, y], [x - 0.36 * size, y - size], [x + 0.5 * size, y - 0.4 * size]], seed % 5 ? '#ffcf84' : '#ffeab9', max(0.8, size * 0.32));
          g.restore();
        } });
      }
    }
  }
  const SW = T => rise(T, 112, 114.4) * (T < HIT ? 1 : 0);
  const bladeSink = 214, KS = 0.075; // how deep the blade goes, in key units
  function keyQ(T, P, from) {
    const top = [BOX[0], BOXTOP + 0.4, BOX[2]], lift1 = lerp(40, -bladeSink * KS, rise(T, 2.7, 4.2)), at0 = add(top, [0.4, lift1, 0]), yaw = lerp(0, -PI / 2, rise(T, 1.2, 2.7)) + PI / 2 * rise(T, TURN - 0.5, TURN + 0.5), R = turn(0, yaw, 0);
    if (!from || T > 2.6) return { at: at0, R, s: KS, cut: max(0, -lift1 / KS) };
    const d = P.f * 240 * KS / from.w, u = rise(T, 0.2, 2.6), yw = P.yaw, pi = P.pitch, v = [from.x / P.f * d, -from.y / P.f * d, d], y1 = v[1] * cos(pi) + v[2] * sin(pi), z1 = -v[1] * sin(pi) + v[2] * cos(pi), w = add(P.pos, [v[0] * cos(yw) + z1 * sin(yw), y1, -v[0] * sin(yw) + z1 * cos(yw)]), R1 = turn(0, 0, 0);
    return { at: mid(sub(w, [0, 272 * KS, 0]), at0, u), R: u > 0.02 ? R : R1, s: KS, cut: 0 };
  }
  // High, sunlit cloud banks. The same painted silhouettes take on the
  // blast's underside light as the five charges draw together.
  const cloudBank = lazy(() => texture(1000, 300, (c, w) => {
    const bank = CLOUD();
    for (let i = 0; i < 40; i++) {
      const x = 90 + 820 * noise(i + 1), d = sin(PI * x / w);
      const y = 190 - 90 * noise(i + 2) * d, r = 18 + 70 * noise(i + 6) * d;
      billow(c, bank[i % 3], x, y, r, 0.95);
    }
    for (let j = 0; j < 52; j++) {
      const x = 90 + (w - 180) * noise(j * 11), y = 194 + noise(j) * 36 - 14 * sin(PI * x / w);
      line(c, [[x - 80, y], [x + 70, y - 1.2]], j % 2 ? '#fff6d239' : '#fcd8c334', 1 + noise(j) * 4);
    }
  }));
  function skyQ(g, P, T, X, Y) {
    const h = P.horizon, big = X + Y + 200, burn = hold(T, 126, 136, 150, 159);
    g.fillStyle = fade(g, 0, h - 1190, 0, h + 20, tint('#174693', '#171944', burn),
      tint('#288fd4', '#332b68', burn), tint('#89d8f4', '#b4526b', burn), '#ffe0a3');
    g.fillRect(-big, -big, 2 * big, 2 * big);
    g.save();
    const sun = farPoint(P, -0.64, 0.86);
    if (sun) glow(g, sun[0], sun[1], 770, '#fff1b6', 0.5 - burn * 0.34);
    for (let j = 0; j < 12; j++) {
      const az = -1.6 + (j % 6) * 0.61 + 0.0016 * T;
      const s = farPoint(P, az, j < 6 ? 0.4 + 0.27 * noise(j) : 0.77 + 0.46 * noise(j));
      if (!s || s[2] < 8000) continue;
      const r = (j < 6 ? 360 : 225) * (0.7 + noise(j + 5) * 0.66);
      g.globalAlpha = (j < 6 ? 0.88 : 0.48) * (1 - 0.65 * burn);
      g.drawImage(cloudBank(), s[0] - r, s[1] - r * 0.30, 2 * r, r * 0.6);
    }
    g.restore();
    if (burn > 0) {
      const q = P.proj(CC);
      if (q) {
        const r = P.f * RINGR / q[2];
        glow(g, q[0], q[1], r * 2.4, '#ff7329', 0.46 * burn);
        // Faint sunbursts in the smoke behind the atom, never across its rings.
        g.save(); g.translate(q[0], q[1]); g.globalAlpha = burn;
        const rays = fade(g, 0, 0, 0, -2.3 * r, '#ffe29438', '#fff7d82b', '#ffe29400');
        for (let j = 0; j < 52; j++) {
          g.rotate(tau / 52);
          const k = noise(j + 2);
          poly(g, [[0, 0], [-r * (0.018 + k * 0.085), -r * 2.3], [r * 0.022, -r * 2.3]], rays);
        }
        g.restore();
      }
    }
  }
  const lightQ = (T, pts = []) => lamps({ sun: { dir: SUN, col: '#fff0cf', power: 0.98 }, sky: '#bcd8f4', ground: '#b48f5e', amb: 0.44, rim: '#fff4dc', points: pts, haze: ['#ecd9bb', 900, 3000, 0.55] });
  function shadowsQ(g, P, B, Rb, T) { // soft shapes on the floor, on the side away from the sun
    const L = B.L, f = (M, pl, a = 0.42, lv = 0.4) => model.shadow(g, P, M, pl, L, { a, col: '#5a3a28', size: 0.03, rays: LITE ? 1 : 2, hull: true, level: lv, reach: 700 });
    const J = Rb.J, B1 = bot().bones; f(Object.keys(B1).map(n => ({ M: B1[n], place: { at: J[n].at, R: J[n].R } }))); ['L', 'R'].forEach((s, i) => f(i ? frameR() : frameM(), { at: J['foot' + s].at, R: J['foot' + s].R }));
    f(slabM(), { at: [BOX[0], 2, BOX[2]] }); for (let i = 0; i < 5; i++) if (T < BLASTS[i]) f(chargeM()[i], { at: CHAT(i) }, 0.34);
  }
  function quarry(b, c, T, P, X, Y, from, one) {
    const Rb = robotV(T), pts = [], fire = i => { const u = T - BLASTS[i]; return u < 0 ? 0 : rise(u, 0, 0.9) * (1 - 0.72 * rise(u, 2.5, 11)) * (1 - 0.6 * rise(u, 20, 28)); };
    for (let i = 0; i < 5; i++) if (T > BLASTS[i]) pts.push({ at: [CHX[i], 260, 470], col: i === 1 ? '#d8c8ff' : FIVE[i][3], power: 1.5 * fire(i), reach: 420 });
    const B = beams(lightQ(T, pts), P.pos), items = []; q1 = { B, Rb }; skyQ(b, P, T, X, Y);
    rimQ(b, P);
    items.push(...faces(b, P, cliffs(), {}, B), ...faces(b, P, plantM(), { at: [-470, 188, 1120], R: turn(0, 0.3, 0), scale: 1.05 }, B)); paint(items); items.length = 0;
    // Powder smoke hangs above the pale stone, behind the machinery.
    const dust = hold(T, 126, 131, 148, 159);
    if (dust) {
      const low = P.proj([0, 20, 690]), high = P.proj([0, 710, 690]);
      if (low && high) {
        b.save(); b.globalAlpha *= dust;
        b.fillStyle = fade(b, 0, high[1], 0, low[1], '#62233500', '#8826384f', '#ff933c96');
        b.fillRect(-X, -Y, X * 2, Y * 2); b.restore();
      }
    }
    paint(faces(b, P, floorM(), {}, B)); patch(items, b, P, T, B); paint(items); items.length = 0; shadowsQ(b, P, B, Rb, T);
    fineGravel(b, P, max(hold(T, 16, 18, 22, 23), hold(T, 111, 112, 116.6, 117.8)), 1.5);
    fineGravel(b, P, max(hold(T, 8, 10, 15, 17), hold(T, 122, 123, 151, 157)), 7);
    gritDraw(b, P, GRAV(), ['#efdcb6', '#b08a5c', '#dcbf94', '#9b7a58', '#c9c2b6']); if (T < 124) wires(b, P, T);
    for (const s of STONES()) { const hop = T > HIT && T < HIT + 1.3 ? HOP(T, s) : 0; items.push(...faces(b, P, ROCKM()[s.m], { at: add(s.at, [0, hop, 0]), R: hop ? mul(turn(hop * 0.1, 0, hop * 0.07), s.R) : s.R, scale: s.s }, B)); }
    push1(items, faces(b, P, slabM(), { at: [BOX[0], -7, BOX[2]] }, B), 34); if (P.pos[2] < BOX[2] + 60 || T < 20) boxItems(items, b, P, B, T, from);
    for (let i = 0; i < 5; i++) if (T < BLASTS[i] + 0.12) { const w = rise(T, 122.6 + 0.3 * i, BLASTS[i]), q = add(CHAT(i), [2.5 * w * sin(T * 31 + i), 3 * w * abs(sin(T * 23 + i)), 0]); items.push(...faces(b, P, chargeM()[i], { at: q }, B)); if (w > 0) items.push({ d: away(P, q) - 60, draw: () => lay(b, () => { spot(b, P, add(q, [0, 10, -20]), 150 + 90 * w, i === 1 ? '#cfc0ff' : FIVE[i][3], 0.7 * w); spot(b, P, add(q, [0, 30, -20]), 46, '#fff0c8', 0.6 * w * w); }) }); }
    robotItems(items, b, P, B, T, Rb); one?.(items); if (T > BLASTS[0]) { const far = items.filter(f => f.d > away(P, [0, 60, 330])); paint(far); blast(b, P, T, B); paint(items.filter(f => f.d <= away(P, [0, 60, 330]))); } else paint(items);
    return { Rb, B };
  }
  let q1;
  const HOP = (T, s) => { const u = T - HIT - 0.0011 * hypot(s.at[0], s.at[2]); return u > 0 ? max(0, (70 + 60 * noise(s.at[0])) * u - 210 * u * u) / (0.7 + s.s) : 0; };
  function wires(g, P, T) {
    for (let i = 0; i < 5; i++) { let run = []; const n = 30, col = i === 1 ? '#2c2834' : FIVE[i][1], flush = () => { if (run.length > 1) { const w = max(1, 2.2 * P.f / run[run.length >> 1][2]); line(g, run.map(p => [p[0], p[1] + w * 0.7]), 'rgba(60,36,20,.35)', w * 1.3); line(g, run, col, w); } run = []; }; for (let j = 0; j <= n; j++) { const s = P.proj(wireAt(i, j / n)); if (s) run.push(s); else flush(); } flush();
      const u = go(T, 6 + i * 0.55, 10 + i * 0.55); if (u > 0 && u < 1) lay(g, () => { for (let k = 0; k < 6; k++) { const s = P.proj(wireAt(i, sat(u - k * 0.008))); if (s) glow(g, s[0], s[1], clamp((9 - k) * P.f / s[2], 3, 34), FIVE[i][3], (0.6 - k * 0.08) * sat(u * 25) * sat((1 - u) * 25)); } }); }
  }
  function boxItems(items, g, P, B, T, from) {
    const at = [BOX[0], BOXTOP - 34.6, BOX[2]]; items.push(...faces(g, P, boxM(), { at }, B));
    for (let i = 0; i < 5; i++) { const on = rise(T, 6 + i * 0.55, 6.5 + i * 0.55), p = add(at, [LAMPX(i), 16.5, -16]); push1(items, faces(g, P, bulbM()[i][0], { at: p }, B), -17); if (on > 0) push1(items, faces(g, P, bulbM()[i][1], { at: p }, B, { alpha: on }), -19); if (on > 0) { const q = { d: away(P, p) - 22, draw: () => lay(g, () => spot(g, P, add(p, [0, 0, -2]), 5.5, FIVE[i][3], 0.55 * on)) }; items.push(q); } }
    const k = keyQ(T, P, from); items.push(...keyFaces(g, P, k, B).map(f => ({ ...f, d: f.d - 8 })));
  }
  // Dust in slow motion round the foot as it stops, then the thump. Q units.
  function dustQ(g, P, T) {
    const D = DUST(), t0 = STOP - 0.35, u = T < STOP ? T - t0 : 0.35 + (T - STOP) * 0.05;
    if (T > t0 && T < 26) for (let i = 0; i < some(26); i++) { const an = i / some(26) * tau, r = (30 + 50 * u) * (0.8 + 0.5 * noise(i)), p = [FOOT[0] + cos(an) * r * 1.35, 3 + 9 * noise(i + 3), 5 + sin(an) * r], s = P.proj(p); if (s && s[2] > 12) billow(g, D[i % 3], s[0], s[1], (7 + 16 * u * noise(i + 9)) * P.f / s[2], 0.5 * rise(u, 0, 0.3) * sat((s[2] - 12) / 40)); }
    if (T > STOP - 0.2 && T < HIT) for (let i = 0; i < some(40, 0.7); i++) { const an = noise(i) * tau, r = 30 + 70 * noise(i + 6), h = (3 + 22 * noise(i + 12)) * sat((T - STOP + 0.2) * 3) * (1 - 0.3 * go(T, STOP, HIT)), s = P.proj([FOOT[0] + cos(an) * r * 1.3, h, sin(an) * r]); if (s && s[2] > 24) { const q = min(24, (0.5 + 1.2 * noise(i + 5)) * P.f / s[2]), a = T * 0.35 + i; poly(g, list(5, k => [s[0] + cos(a + k * 1.257) * q * (0.8 + 0.4 * noise(i + k)), s[1] + sin(a + k * 1.257) * q]), OCHRE[i % 5]); } }
    const v = T - HIT; if (v > 0 && v < 8) { const sp = out(v / 3.2), n = some(64, 0.6);
      for (const [f, R0, N, hh] of [[FOOT, 260, n, 1], [[-79, 0, 0], 150, n >> 1, 0.7]]) for (let i = 0; i < N; i++) { const an = (i + noise(i)) / N * tau, r = 34 + R0 * sp * (0.7 + 0.5 * noise(i + 1)), y = (6 + 40 * noise(i + 3) * sp + 10 * v * noise(i + 8)) * hh, s = P.proj([f[0] + cos(an) * r, y, f[2] + sin(an) * r * 0.9]); if (s && s[2] > 30) billow(g, D[i % 3], s[0], s[1], (16 + 52 * sp * (0.5 + noise(i + 2)) + 5 * v) * hh * P.f / s[2], 0.72 * (1 - rise(v, 1, 3.4) * 0.86) * (1 - rise(v, 3, 8)) * sat((s[2] - 30) / 120), i); }
      for (let i = 0; i < some(70, 0.7); i++) { const an = noise(i + 2) * tau, sp1 = 60 + 190 * noise(i + 4), t1 = v, y = (70 + 170 * noise(i + 9)) * t1 - 190 * t1 * t1; if (y < 0) continue; const s = P.proj([FOOT[0] + cos(an) * (30 + sp1 * t1), y, sin(an) * (24 + sp1 * t1)]); if (s) { const q = (1 + 2.4 * noise(i + 5)) * P.f / s[2], a = t1 * 9 + i; poly(g, list(5, k => [s[0] + cos(a + k * 1.257) * q, s[1] + sin(a + k * 1.257) * q]), OCHRE[i % 5]); } }
      if (v < 1.6) for (const [r1, a] of [[1, 0.5], [0.82, 0.25]]) space.ringOn(g, P, FOOT[0], 0, 40 + 620 * out(v / 1.6) * r1, rgba('#fff2d4', a * (1 - v / 1.6)), 9 * (1 - v / 1.6) + 1, 3, 48); }
  }
  // Close to the ground, river pebbles show bands of agate. A level
  // deeper, clear grains refract light along the edges of their facets.
  const agate = swatches(5, 136, 108, (c, w, h, i) => {
    c.fillStyle = fade(c, 0, 0, 0, h, '#10122f24', '#eeb89610', '#22132a25'); c.fillRect(0, 0, w, h);
    for (let j = 0; j < 5; j++) {
      const y = 27 + j * 10;
      const p = list(9, a => [w * a / 8, y + 23 * sin(a * PI / 8) * sin(i + j * 0.2)]);
      line(c, p, j % 2 ? '#48223a50' : '#ffeacc77', j === 2 ? 6 : 1.5);
    }
    flecks(c, w, h, i, 245, '#46273a99', '#fff9c5b0');
  }, 29, 0.83, (c, at, px, i) => {
    const y = 0.23 + 0.41 * noise(i);
    line(c, [at(0, 0.5), at(0.48, y), at(1, 0.5)], '#57162951', px * 0.09);
    line(c, [at(0, 0.44), at(0.48, y - 0.06), at(1, 0.44)], '#fff6c388', px * 0.034);
  });
  const facets = swatches(6, 128, 128, (c, w, h, i) => {
    const x = 20 + noise(i * 7) * 78, y = 34 + noise(i + 1) * 78;
    poly(c, [[0, h], [x, y], [w, h]], '#19134865');
    poly(c, [[0, 0], [x, y], [w, 0]], '#ffffde60');
    poly(c, [[w, 0], [w, h], [x, y]], '#58145237');
    for (const [a, b] of [[w, 0], [0, 0], [w, h]]) line(c, [[x, y], [a, b]], '#fffcd68e', 1);
    line(c, [[0, h], [0, 1], [w, 1]], '#ffffbfca', 5);
    for (let j = 0; j < 8; j++) {
      const v = noise(j * 3 + i) * w;
      line(c, [[v, 0], [v + 27, 36]], '#ffffff61', 2);
    }
    flecks(c, w, h, i, 130, '#43244d5e', '#ffffecd6');
  }, 35, 0.96, (c, at, px, i) => {
    const p = at(0.18 + 0.53 * noise(i + 3), 0.22 + 0.56 * noise(i + 1));
    poly(c, [at(0, 0), p, at(1, 0)], '#210d4273');
    poly(c, [at(0, 1), p, at(1, 1)], '#fffbd574');
    line(c, [at(0, 0), at(0, 1), at(1, 1)], '#ffffbfbd', px * 0.018);
  });
  // ==== P: an inch under the sole, among the pebbles. 200 units to a centimetre; the sole is the sky. ====
  const smooth1 = (r, m, seed, nu, nv, amp, sq = 0.72) => { const M = ball0(r, m, nu, nv), f = v => { const k = 1 - amp + 2 * amp * fbm(3 + v[0] / r * 0.9 + seed, 3 + v[1] / r * 0.9 + v[2] / r * 0.7 + seed * 0.6, 2); return [v[0] * k, v[1] * k * sq, v[2] * k]; }; return { V: M.V.map(f), F: M.F }; };
  const PEBM = lazy(() => {
    const p = (c, s = 0.55) => mats.paint(c, { spec: s, gloss: 24, rim: 0.3 }), mix2 = (a, b, f) => (u, v) => f(u, v) ? b : a, band = (n, w) => (u, v) => frac(v * n + 0.08 * sin(u * 12)) < w;
    const nu = LITE ? 12 : 20, nv = LITE ? 8 : 13;
    return [[p('#7f93a6'), p('#dfe6ea'), band(2, 0.16)], [p('#e6dccb'), p('#c9b79a'), band(3, 0.2)], [p('#b5533c'), p('#e8a27a'), band(2.6, 0.18)], [p('#cf9f5e'), p('#a8743c'), band(4, 0.3)], [p('#6f8f78'), p('#b9d0b2'), band(1.7, 0.14)], [p('#4a4d5a'), p('#8d90a0'), band(1.3, 0.1)], [p('#cda4a0'), p('#f0ddd4'), band(3.4, 0.24)]].map(([a, b, f], i) => weather(smooth1(100, mix2(a, b, f), i * 2.3, nu, nv, 0.2, 0.62 + 0.14 * noise(i)), j => agate(j + i)));
  });
  const hP = (x, z) => 26 * (fbm(x / 420 + 9, z / 420 + 9, 2) - 0.5);
  const PEBS = lazy(() => { const out = [], n = LITE ? 78 : 118; for (let i = 0, k = 0; out.length < n && k < 2400; k++) { const near1 = k % 3 === 0, x = (noise(k * 3.1) - 0.5) * (near1 ? 1100 : 3000), z = near1 ? -640 + noise(k * 7.7 + 2) * 1500 : -500 + noise(k * 7.7 + 2) * 3300, s = (near1 ? 0.3 : 0.45) + (near1 ? 0.7 : 1.55) * noise(k * 1.9) ** 2 + (z > 1900 ? 1.1 : 0), way = 70 * sin(z / 330), r = 92 * s; if ((x > 60 && abs(z - 700 + 0.44 * (x - 150)) < r + 80) || abs(x - way) < r + (z < 200 ? 62 : 48) || GEO.some(g => hypot(x - g.at[0], z - g.at[2]) < r + g.s * 104) || hypot(x - ANTAT[0], z - ANTAT[2]) < r + 70 || out.some(o => hypot(x - o.at[0], z - o.at[2]) < r * 0.93 + o.s * 88)) continue; out.push({ at: [x, hP(x, z) + 44 * s, z], s, R: turn(0.3 * (noise(k + 1) - 0.5), noise(k + 2) * 6, 0.3 * (noise(k + 3) - 0.5)), m: i++ % 7 }); } return out; });
  // The pebbles that open like geodes: one, two, four. tm: when each goes.
  const GEO = [[[0, 0, 900], 1.25, 93.2, 0], [[-300, 0, 1130], 1.5, 96.2, 2], [[310, 0, 1160], 1.5, 96.5, 3], [[-540, 0, 1480], 1.8, 98.8, 4], [[-150, 0, 1560], 1.8, 99, 1], [[250, 0, 1600], 1.8, 99.2, 0], [[610, 0, 1500], 1.8, 99.4, 2]].map(([at, s, tm, col], i) => ({ at, s, tm, col, m: [1, 0, 4, 3, 6, 5, 2][i] }));
  const ANTAT = [-120, 0, 330];
  const floorOf = (half, z0, z1, st, h, mats1, jit = 0.4) => { const nx = ceil1(2 * half / st), nz = ceil1((z1 - z0) / st), V = [], F = []; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = -half + i * st + (noise(i * 3 + j * 11) - 0.5) * st * jit, z = z0 + j * st + (noise(i * 7 + j * 5) - 0.5) * st * jit; V.push([x, h(x, z), z]); } for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const p = j * (nx + 1) + i; F.push({ v: [p, p + 1, p + nx + 2, p + nx + 1], m: mats1[floor(noise(i * 13 + j * 5) * mats1.length)] }); } return weather(facet({ V, F }), i => grit(i * 3)); };
  const ceil1 = x => Math.ceil(x - 1e-6);
  const floorP = lazy(() => floorOf(2200, -900, 3300, LITE ? 210 : 140, hP, ['#d3b283', '#cdaa7a', '#d8b98c'].map(c => mats.matte(c))));
  const treadPrint = transfer(lazy(() => texture(324, 176, (c, w, h) => {
    c.fillStyle = fade(c, 0, 0, 0, h, '#1c2036', '#827778', '#413747', '#352b37');
    c.fillRect(0, 0, w, h); c.strokeStyle = '#f8dca1'; c.lineWidth = 3; c.strokeRect(8, 8, 308, 160);
    for (const x of [28, 296]) for (const y of [28, 148]) screw(c, x, y, 11);
    for (let i = 0; i < 5; i++) {
      const x = 56 + i * 44;
      line(c, [[x, 28], [x + 28, 88], [x, 148]], '#cda476', 22);
      line(c, [[x, 30], [x + 28, 90], [x, 150]], '#241f2c', 17);
    }
    flecks(c, w, h, 5, 840, '#1712255a', '#ffdd90aa');
  })), 65, 0.84);
  const soleM = lazy(() => { // the tread, from below: six bars and the plate that holds them, scratched and riveted
    const st = mats.metal('#8d979d', { metal: 0.42, spec: 0.7 }), pl = mats.metal('#767f86', { metal: 0.35, spec: 0.5 }), scr = (c, at, o) => { treadPrint(c, at, o); const fa = sat((o.px - 60) / 90); if (fa <= 0) return; for (let i = 0; i < 9; i++) { const u = noise(i * 3 + 1), v = noise(i * 5 + 2), l = 0.1 + 0.2 * noise(i); line(c, [at(u, v), at(min(1, u + l * 0.3), min(1, v + l))], o.ink('#e4ebee', 0.3 * fa), clamp(o.px * 0.003, 0.8, 2.4)); } };
    const nz = LITE ? 4 : 7, bars = []; for (let i = 0; i < 6; i++) for (let j = 0; j < nz; j++) bars.push(move(block0(540, 110, 2060 / nz, st, { bevel: 0, sides: { bottom: { m: st, d: scr } } }), { at: [-1960 + 784 * i, 0, 1030 / nz + j * 2060 / nz] }));
    return join(...bars, ...list(6 * nz, k => move(block0(870, 60, 2360 / nz, pl, { bevel: 0 }), { at: [-1960 + 784 * (k % 6), 110, -150 + 1180 / nz + floor(k / 6) * 2360 / nz] })));
  });
  // The ant, on its way home with a crumb. Its length along -z; six legs that step with walk (radians).
  const antM = lazy(() => { const b = mats.paint('#7a2f1c', { spec: 0.9, gloss: 40 }), d = mats.paint('#4a1a12', { spec: 0.9, gloss: 40 }), k = LITE ? 0.8 : 1.2, B = (r, at, sc, m) => move(ball0(r, m, round(10 * k), round(6 * k)), { at, scale: sc }); return { body: join(B(15, [0, 24, 34], [0.92, 0.86, 1.35], d), B(5, [0, 22, 12], [1, 1, 1], b), B(9, [0, 23, 0], [0.85, 0.85, 1.35], b)), head: join(B(11, [0, 0, -8], [1, 0.86, 1.02], b), ...sides.flatMap(s => [B(2.7, [s * 8.2, 3, -9], [0.7, 1, 1], mats.paint('#17100e', { spec: 1.6 })), tube0([[s * 3, 6, -15], [s * 9, 15, -23], [s * 15, 12, -36]], 0.9, 4, d), tube0([[s * 5, -4, -16], [s * 7.5, -6, -23], [s * 1.5, -6, -27]], 1.5, 4, d)])), crumb: facet(lumpy(11, mats.matte('#f5e3b8'), 4, 7, 5, 0.3)) }; });
  function antItems(items, g, P, B, at, yaw, t, nod = 0, crumb = 1, walk = 0) {
    const R = turn(0, yaw, 0), s = 2.1, M = antM(), H = add(at, app(R, mul3([0, 26, -14], s))), Rh = mul(R, turn(nod, 0.12 * sin(t * 1.4), 0)); items.push(...faces(g, P, M.body, { at, R, scale: s }, B), ...faces(g, P, M.head, { at: H, R: Rh, scale: s }, B)); if (crumb) items.push(...faces(g, P, M.crumb, { at: add(H, app(Rh, mul3([0, -3, -34], s))), R: Rh, scale: s }, B));
    const m = antLeg; for (let i = 0; i < 6; i++) { const d = i % 2 ? 1 : -1, r = floor(i / 2) - 1, ph = walk + (i % 4 < 2 ? 0 : PI), sw = 7 * sin(ph), up = max(0, 7 * cos(ph)) * (walk ? 1 : 0), a = [d * 6, 21, r * 7], k = [d * 25, 34 + up, r * 17 + sw * 0.5], f = [d * 39, up, r * 27 + sw]; for (const [p, q, w] of [[a, k, 1.9], [k, f, 1.4]]) items.push(...faces(g, P, rodM(p, q, w, m), { at, R, scale: s }, B)); }
  }
  const antLeg = mats.paint('#5a2115', { spec: 0.8 }), rodM = (a, b, r, m) => tube0([a, b], r, 4, m);
  const geoM = lazy(() => FIVE.map((f, k) => { // half a geode, lying open to +y: skin, rim, a bowl, and crystals growing in
    const n = LITE ? 12 : 18, skin = mats.paint(['#c9b79a', '#8b93a0', '#7f93a6', '#cf9f5e', '#cda4a0'][k], { spec: 0.4 }), rim = mats.paint(light(f[1], 0.72)), inn = mats.glow(tint(f[1], f[2], 0.35), { emit: 0.5, wrap: 0.6 }), cr = mats.glass(light(f[3], 0.3), { alpha: 0.92, emit: 0.5, spec: 1.6 }), M = [lathe0([[0, -98], [44, -88], [78, -60], [96, -24], [100, 0]], n, skin), lathe0([[100, 0], [84, 1]], n, rim, { hard: true }), lathe0([[84, 1], [74, -26], [48, -58], [0, -72]], n, inn)];
    for (let i = 0; i < (LITE ? 13 : 24); i++) { const a = i * 2.4, r = 70 * sqrt((i + 0.5) / 24), y = -70 + 46 * (r / 76) ** 2, h = 38 + 34 * noise(i + k), w = 8 + 5 * noise(i + 4); M.push(facet(move(lathe0([[w, 0], [w * 0.9, h * 0.68], [0, h]], 5, cr), { at: [cos(a) * r, y, sin(a) * r], turn: [0.012 * r * sin(a) * -1, 0, 0.012 * r * cos(a)] }))); }
    return join(...M);
  }));
  const camP = route([[21, [30, 210, -1150, 60, 330, 0]], [23, [10, 130, -760, 0, 200, 300]], [25.4, [-10, 112, -230, -90, 90, 400]], [27.3, [36, 78, 96, -112, 76, 330]], [28.5, [92, 84, 210, -10, 60, 560]], [29.8, [84, 84, 360, 40, 30, 760]], [31.2, [52, 46, 560, 24, 4, 800]], [32.2, [34, 16, 740, 22, 2, 800]],
    [90.2, [30, 60, 640, 0, 40, 900]], [91.8, [90, 250, 450, 0, 70, 900]], [94, [30, 330, 420, 0, 80, 920]], [96, [-60, 430, 420, -50, 60, 1040]], [97.6, [0, 540, 350, 0, 40, 1130]], [100, [0, 575, 300, 30, 20, 1230]], [102.4, [0, 585, 160, 30, 0, 1180]]]);
  const dusk = T => T > 60 ? 0.52 : 1, pebLight = (T, pts) => lamps({ sun: { dir: norm([-0.55, 0.42, 0.45]), col: '#ffe2ae', power: 0.95 * dusk(T) }, sky: '#a3b4c6', ground: '#dcb27c', amb: 0.66 * (0.35 + 0.65 * dusk(T)), rim: '#ffe9c0', points: pts, haze: [T > 60 ? '#b98f78' : '#f6dcb0', 700, 3600, 0.72] });
  function backP(g, P, X, Y, low = 0) { const h = P.horizon, big = X + Y + 300; g.fillStyle = fade(g, 0, h - 900, 0, h + 40, '#6fa4cc', '#cfe0e4', '#fff0c8'); g.fillRect(-big, -big, 2 * big, 2 * big); for (let i = 0; i < 9; i++) { const s = farPoint(P, -1.3 + i * 0.33, 0); if (s) { const r = 90 + 150 * noise(i * 5 + low); g.fillStyle = fade(g, 0, s[1] - r, 0, s[1], '#cdb48c', '#ecd5a8'); g.beginPath(); g.ellipse(s[0], s[1] + 8, r * 1.6, r * (0.5 + 0.5 * noise(i)), 0, 0, tau); g.fill(); } } glow(g, 0, h, 900, '#fff2c4', 0.55); }
  function shotP(g, c, T, X, Y) {
    const P = aim(camP(T).slice(0, 3), camP(T).slice(3), 0, { f: 700, near: 7 }), act2 = T > 60, H = act2 ? lerp(700, 640, go(T, 90, 102)) : lerp(660, 590, go(T, 21, 33)), pts = []; if (act2) GEO.forEach((e, i) => { const u = T - e.tm; if (u > -1.4) pts.push({ at: add(e.at, [0, 150 * e.s, -20]), col: FIVE[e.col][3], power: (0.35 * rise(u, -1.4, 0) + 0.8 * rise(u, 0, 0.8) * (1 - 0.6 * rise(u, 1, 3))) * (i < 3 ? 1 : 0.8), reach: 230 * e.s }); });
    const B = beams(pebLight(T, pts), P.pos), items = []; backP(g, P, X, Y); if (act2) { g.fillStyle = 'rgba(46,26,30,' + 0.42 * rise(T, 91, 93) + ')'; g.fillRect(-X - 300, -Y - 300, 2 * X + 600, 2 * Y + 600); } paint(faces(g, P, floorP(), {}, B)); gritP(g, P); fineGravel(g, P, hold(T, 21, 22, 31, 32), 18, true); paint(faces(g, P, soleM(), { at: [0, H, -200] }, B)); undersole(g, P, H, T);
    for (const e of [...PEBS(), ...(act2 ? [] : GEO.map(q => ({ at: add(q.at, [0, 40 * q.s, 0]), s: q.s, R: turn(0, q.s * 3, 0), m: q.m })))]) { items.push(...faces(g, P, PEBM()[e.m], { at: e.at, R: e.R, scale: e.s }, B)); blot(g, P, e.at[0], hP(e.at[0], e.at[2]) + 3, e.at[2], 108 * e.s, 0.42); }
    if (act2) for (const e of GEO) geode(items, g, P, B, e, T);
    const t = T, look1 = rise(T, 25.4, 26.8), run = act2 ? max(0, T - 93.4) : 0; if (!act2) { antItems(items, g, P, B, [ANTAT[0] + 0.6 * (T - 24), hP(...[ANTAT[0], ANTAT[2]]) + 4, ANTAT[2] - 3.4 * (T - 24)], -2.45, t, 0.62 * look1, 1, 0.5 * (T - 21)); blot(g, P, ANTAT[0], 4, ANTAT[2], 60, 0.4); }
    else { const x = 150 + 270 * run, z = 700 - 120 * run + 40 * sin(run * 2); if (T < 97.5) { antItems(items, g, P, B, [x, hP(x, z) + 4, z], lerp(0.8, -1.9, rise(T, 93.35, 93.9)), t, run > 0 ? 0 : 0.2, 1, run > 0 ? run * 16 : 0.001); blot(g, P, x, 6, z, 60, 0.35); } }
    paint(items); motesP(g, P, T, H);
    if (act2) GEO.forEach((e, i) => { const u = T - e.tm, at = add(e.at, [0, 60 * e.s, 0]); if (u > 0) { bang(g, P, at, 150 * e.s, u, FIVE[e.col][3], i * 19, { sparks: 40, floor: 6, dim: i > 2 ? 0.55 : i ? 0.75 : 1 }); beamUp(g, P, at, e.s, u, FIVE[e.col], H); } });
    if (!act2) lay(g, () => spot(g, P, [22, 4, 806], 60, orange, 0.8 * rise(T, 28, 30.6)));
  }
  const blot = (g, P, x, y, z, r, a) => { const q = P.proj([x, y, z]); if (!q || q[2] < 30) return; const k = P.f / q[2], e = P.proj([x, y, z - r]), h = e ? abs(e[1] - q[1]) : r * k * 0.3; if (abs(q[0]) > 900 + r * k) return; g.save(); g.translate(q[0], q[1]); g.scale(1, max(0.04, min(1, h / (r * k)))); const f = g.createRadialGradient(0, 0, r * k * 0.3, 0, 0, r * k * 1.25); f.addColorStop(0, 'rgba(62,34,20,' + a + ')'); f.addColorStop(1, 'rgba(62,34,20,0)'); g.fillStyle = f; g.beginPath(); g.arc(0, 0, r * k * 1.25, 0, tau); g.fill(); g.restore(); };
  const GRIT = lazy(() => list(LITE ? 700 : 1300, i => { const near1 = i % 5 < 2, z = near1 ? -420 + 1500 * noise(i * 3 + 1) : -800 + 2300 * noise(i * 3 + 1) ** 1.1, x = (noise(i * 7) - 0.5) * (near1 ? 420 : 1500) + 70 * sin(z / 330); return [x, hP(x, z) + 1.5, z, 2 + 8 * noise(i + 9) ** 3, i % 5]; }));
  // Loose grit on a floor: one path for each colour, a dark one under them.
  function gritDraw(g, P, L, cols) { const paths = cols.map(() => []); for (const e of L) { const q = P.proj(e); if (!q || q[2] < 2 * P.near || abs(q[0]) > seen.x1 + 20 || abs(q[1]) > seen.y1 + 20) continue; const r = e[3] * P.f / q[2]; if (r > 0.7 && r < 160) paths[e[4]].push([q[0], q[1], r]); } for (const [dx, a] of [[1, 0], [0, 1]]) paths.forEach((p, i) => { if (!p.length) return; g.beginPath(); for (const [x, y, r] of p) { const w = r * (a ? 1 : 1.25), o = a ? 0 : r * 0.35; g.moveTo(x - w + o, y + o); g.lineTo(x - w * 0.4 + o, y - w * 0.62 + o); g.lineTo(x + w * 0.6 + o, y - w * 0.5 + o); g.lineTo(x + w + o, y + w * 0.1 + o); g.lineTo(x + w * 0.2 + o, y + w * 0.6 + o); } g.fillStyle = a ? cols[i] : 'rgba(70,40,22,.35)'; g.fill(); }); }
  const gritP = (g, P) => gritDraw(g, P, GRIT(), ['#f0dcb4', '#b98a56', '#e3c18c', '#9d7350', '#d8d2c8']);
  const undersole = (g, P, H, T) => { const e = P.proj([0, H, 2100]); if (!e) return; lay(g, () => glow(g, e[0], e[1] + 30, 620, '#ffe6ae', T > 60 ? 0.12 : 0.3)); };
  function motesP(g, P, T, H) { for (let i = 0; i < some(70, 0.7); i++) { const x = (noise(i) - 0.5) * 1500, z = -100 + 1700 * noise(i + 5), y = 40 + (H - 120) * noise(i + 9) + 6 * sin(T * 0.6 + i), s = P.proj([x, y, z]); if (!s) continue; const r = (2 + 8 * noise(i + 3) ** 3) * P.f / s[2], a = T * 0.25 * (noise(i) - 0.5) * 4 + i; if (r > 26) continue; poly(g, list(5, k => [s[0] + cos(a + k * 1.257) * r * (0.75 + 0.5 * noise(i + k)), s[1] + sin(a + k * 1.257) * r]), i % 3 ? '#e9cf9e' : '#a77f56'); } }
  function geode(items, g, P, B, e, T) {
    const u = T - e.tm, y = hP(e.at[0], e.at[2]), hum = rise(u, -1.5, -0.1) * (u < 0 ? 1 : 0), at = add(e.at, [hum * 5 * sin(T * 31), y + 40 * e.s + hum * 4 * abs(sin(T * 17)), 0]); blot(g, P, e.at[0], y + 3, e.at[2], 116 * e.s, 0.4);
    if (u < 0) { items.push(...faces(g, P, PEBM()[e.m], { at, R: turn(0, e.s * 3, 0), scale: e.s }, B)); if (hum > 0) items.push({ d: away(P, at) - 120 * e.s, draw: () => crack(g, P, at, 96 * e.s, hum, FIVE[e.col][3], e.tm) }); return; }
    const o1 = back1(u / 0.7), M = geoM()[e.col]; for (const d of sides) { const R = mul(turn(0, 0.25 * d, 0), turn(-0.12, 0, d * lerp(-PI / 2, -0.5, o1) * 1)); items.push(...faces(g, P, M, { at: add(at, [d * (4 + 78 * o1) * e.s, (26 * o1 + 60 * sin(PI * sat(u / 0.7))) * e.s * 0.6 + 14 * e.s, 0]), R, scale: e.s * 0.92 }, B)); }
  }
  function crack(g, P, at, r, a, col, seed) { const D = norm(sub(P.pos, at)), U = [0, 1, 0], S = norm(cross(U, D)); lay(g, () => { for (let k = 0; k < 4; k++) { const p = []; for (let j = 0; j < 6; j++) { const an = PI / 2 + (k - 1.5) * 1.25 + (noise(j + k * 7 + seed) - 0.5) * 0.7, d = r * 0.94 * j / 5 * min(1, a * 1.4); const s = P.proj(add(add(add(at, S, cos(an) * d), U, sin(an) * d * 0.7), D, sqrt(max(0, r * r - d * d)) * 0.8)); if (s) p.push([s[0], s[1]]); } if (p.length > 1) { const w = r * P.f / away(P, at) * 0.05; line(g, p, rgba(col, 0.7 * a), w * 2); line(g, p, rgba('#fff6d8', a), w * 0.7); } } spot(g, P, at, r * 1.6, col, 0.4 * a); }); }
  const beamUp = (g, P, at, s, u, f, H) => { const a = rise(u, 0, 0.5) * (1 - 0.75 * rise(u, 1.2, 4)); if (a <= 0) return; const A = P.proj(add(at, [-50 * s, 0, 0])), D = P.proj(add(at, [50 * s, 0, 0])), C = P.proj([at[0] + 190 * s, H - 20, at[2]]), E = P.proj([at[0] - 190 * s, H - 20, at[2]]); if (A && D && C && E) lay(g, () => poly(g, [A, D, C, E].map(p => [p[0], p[1]]), fade(g, 0, A[1], 0, C[1], rgba(f[3], 0.5 * a), rgba(f[3], 0.16 * a), rgba(f[3], 0.04 * a)))); };

  // ==== S: among the sand. 200 units to a millimetre: every grain a cut stone, the pebbles are hills, an ant's foot a tree. ====
  const GRAINC = [['#e9a53a', '#ffd98a'], ['#e58f86', '#ffd2c8'], ['#dfe9ee', '#ffffff'], ['#a5303c', '#ff8a7c'], ['#74ab8a', '#c8f0d2'], ['#8f7c70', '#dcc8b4'], ['#9d86d2', '#e0d2ff'], ['#5fa4c8', '#c8ecff']];
  const GRAINM = lazy(() => GRAINC.map(([a, b], i) => { const M0 = [0, 0.33, 0.66, 1].map(k => mats.glass(tint(a, b, k), { alpha: LITE ? 1 : 0.93, emit: 0.065 + 0.12 * k, spec: 1.5, gloss: 60, metal: 0.2, rim: 0.9, wrap: 0.36 })); return weather(lumpy(50, M0[0], i * 5 + 2, LITE ? 6 : 9, LITE ? 4 : 6, 0.3, (n, v) => M0[floor(noise(v[0] * 0.31 + v[1] * 0.7 + v[2] * 1.3) * 4)]), j => facets(j + i)); }));
  const hS = (x, z) => 70 * (fbm(x / 520 + 4, z / 520 + 7, 2) - 0.5) + 0.00004 * x * x;
  const POPS = [[[0, 0, 640], 1.9, 83, 3], [[-230, 0, 820], 1.9, 86, 2], [[240, 0, 850], 1.9, 86.3, 0], [[-430, 0, 1120], 2.3, 88.4, 4], [[-120, 0, 1180], 2.3, 88.6, 1], [[180, 0, 1230], 2.3, 88.8, 3], [[480, 0, 1130], 2.3, 89, 2]].map(([at, s, tm, col], i) => ({ at: [at[0], hS(at[0], at[2]) + 40 * s, at[2]], s, tm, col, m: [0, 7, 1, 6, 2, 0, 4][i] }));
  const GRAINS = lazy(() => { const st = LITE ? 104 : 88, nx = LITE ? 15 : 19, nz = LITE ? 20 : 25; return list(nx * nz, k => { const i = k % nx, j = floor(k / nx), x = (i - nx / 2 + 0.5 * (j % 2)) * st + 40 * (noise(k) - 0.5), z = -260 + j * st * 0.92 + 40 * (noise(k + 5) - 0.5), s = st / 88 * (0.95 + 0.62 * noise(k * 3 + 1) ** 2); return { at: [x, hS(x, z) + 9 * noise(k + 8), z], s, R: turn(noise(k + 1) * 6, noise(k + 2) * 6, 0), m: floor(noise(k * 5 + 3) * 8) }; }).filter(e => !POPS.some(p => hypot(p.at[0] - e.at[0], p.at[2] - e.at[2]) < 62 * p.s * 0.72)); });
  const shellM = lazy(() => { const n = LITE ? 26 : 44, m = mats.paint('#f2dcc0', { spec: 0.8 }), m2 = mats.paint('#c98f6c', { spec: 0.8 }), pts = list(n, i => { const u = i / (n - 1), a = u * 15, r = 96 * exp(-2.3 * (1 - u)); return [cos(a) * r, sin(a) * r, 0]; }), M = tube0(pts, u => 4 + 27 * u ** 1.7, LITE ? 7 : 9, m); return { V: M.V, F: M.F.map((f, i) => ({ ...f, m: floor(i / (LITE ? 7 : 9)) % 2 ? m : m2 })) }; });
  const antFoot = lazy(() => { const m = mats.paint('#6b2616', { spec: 1, gloss: 50 }), d = mats.paint('#3d140d', { spec: 0.9 }), n = LITE ? 7 : 10; return join(tube0([[0, 60, 0], [10, 210, 0], [-14, 420, 0]], u => 34 + 12 * u, n, m), tube0([[-14, 420, 0], [4, 700, 20], [60, 1300, 60], [140, 2400, 100]], u => 50 + 46 * u, n, m), ...sides.map(s => tube0([[s * 16, 74, -10], [s * 56, 60, -40], [s * 70, 16, -74], [s * 56, 0, -92]], u => 16 * (1 - 0.8 * u) + 1, 6, d)), ...list(LITE ? 18 : 34, i => { const y = 130 + i * (LITE ? 60 : 32), a = i * 2.4, r = 34 + y * 0.022; return tube0([[cos(a) * r - 8 + y * 0.02, y, sin(a) * r], [cos(a) * (r + 66), y - 46, sin(a) * (r + 66)]], u => 3.4 * (1 - 0.85 * u), 3, d); })); });
  const cornM = lazy(() => FIVE.map((f, k) => { const m = mats.paint(tint('#fff6e0', f[3], k === 1 ? 0.5 : 0.34), { spec: 0.4, emit: 0.3, wrap: 0.5 }), core = mats.glow(light(f[3], 0.2), { emit: 0.8 }), n = LITE ? 6 : 11; return join(move(ball0(26, core, 8, 6), {}), ...list(9, i => { const y = 1 - 2 * (i + 0.5) / 9, r = sqrt(1 - y * y), a = i * 2.4; return move(ball0(30 + 9 * noise(i + k), m, n, LITE ? 4 : 7), { at: [cos(a) * r * 38, y * 34, sin(a) * r * 38], scale: [1, 0.86, 1] }); })); }));
  const husk = lazy(() => list(8, i => facet(move(lathe0([[0, 0], [16, 8], [20, 26], [0, 44]], 4, mats.glass(i % 2 ? '#f2b85a' : '#ffe2a4', { alpha: 0.85, emit: 0.2 })), { scale: [1, 1, 0.3] }))));
  const camS = route([[30.4, [30, 330, -420, 20, 130, 500]], [32.4, [40, 230, -150, 20, 120, 620]], [35.4, [-110, 150, 60, 30, 70, 640]], [37.8, [-60, 128, 270, 6, 76, 640]], [39.6, [-12, 92, 470, 0, 78, 640]], [41, [-2, 82, 570, 0, 78, 640]],
    [79.8, [0, 120, 500, 0, 70, 640]], [81.6, [40, 330, 250, 0, 80, 650]], [83.6, [-10, 400, 210, 0, 110, 690]], [85.8, [-40, 480, 330, -50, 90, 790]], [87.2, [0, 640, 340, 0, 70, 880]], [89.4, [0, 810, 390, 10, 50, 960]], [91.6, [0, 1400, 300, 10, 40, 960]]]);
  function shotS(g, c, T, X, Y) {
    const v = camS(T), P = aim(v.slice(0, 3), v.slice(3), 0, { f: 700, near: 7 }), act2 = T > 60, pts = [{ at: POPS[0].at, col: orange, power: act2 ? 0.5 * rise(T, 80, 82) * (1 - rise(T, 84, 86)) : 0.5, reach: 160 }]; if (act2) POPS.forEach(e => { const u = T - e.tm; if (u > -1) pts.push({ at: add(e.at, [0, 130, -30]), col: FIVE[e.col][3], power: 0.3 * rise(u, -1, 0) + 1.1 * rise(u, 0, 0.4) * (1 - 0.6 * rise(u, 1, 3)), reach: 260 }); });
    const B = beams(lamps({ sun: { dir: norm([-0.5, 0.5, 0.55]), col: '#ffe6b8', power: act2 ? 0.4 : 0.8 }, sky: '#8ea6c4', ground: '#b98a68', amb: act2 ? 0.36 : 0.52, rim: '#fff0d0', points: pts, haze: [act2 ? '#a88674' : '#ffe4b6', 700, 3400, 0.7] }), P.pos), items = [], h = P.horizon, big = X + Y + 300;
    g.fillStyle = act2 ? fade(g, 0, h - 1000, 0, h + 30, '#241f38', '#574a62', '#d8a070') : fade(g, 0, h - 1000, 0, h + 30, '#3f4c60', '#8d8f98', '#ffe8b4'); g.fillRect(-big, -big, 2 * big, 2 * big);
    glow(g, 0, h, 900, '#fff0c0', act2 ? 0.16 : 0.6);
    items.push(...[[-900, 2500, 7.4, 2], [150, 3100, 8.8, 0], [1150, 2600, 8, 4], [-1900, 2700, 8.6, 3]].flatMap(([x, z, s, m]) => faces(g, P, PEBM()[m], { at: [x, 210, z], R: turn(0, x, 0), scale: s }, B))); paint(faces(g, P, soleM(), { at: [0, 2300 - 60 * go(T, 31, 90), -2600], scale: 3.4 }, B)); paint(items); items.length = 0;
    paint(faces(g, P, floorS(), {}, B)); const quake = act2 ? 5 * hold(T, 80, 80.6, 81.6, 82.6) : 0;
    const L = []; for (const e of GRAINS()) { let y = 0; if (act2) for (const p of POPS) { const u = T - p.tm - 0.0016 * hypot(e.at[0] - p.at[0], e.at[2] - p.at[2]); if (u > 0 && u < 0.8) y += 34 * sin(PI * u / 0.8) * exp(-0.003 * hypot(e.at[0] - p.at[0], e.at[2] - p.at[2])); } items.push(...faces(g, P, GRAINM()[e.m], { at: [e.at[0], e.at[1] + y + quake * noise(e.at[0] + floor(T * 12)), e.at[2]], R: e.R, scale: e.s }, B)); }
    items.push(...faces(g, P, shellM(), { at: [285, hS(285, 420) + 88, 440], R: turn(0.12, 0.5, 0.2), scale: 0.86 }, B));
    const lift1 = act2 ? 900 * rise(T, 87, 89.4) : 0; items.push(...faces(g, P, antFoot(), { at: [-430 - lift1 * 0.4, hS(-430, 900) + 30 + lift1, 880], R: turn(0, 0.6, 0), scale: 1 }, B));
    for (const e of POPS) popcorn(items, g, P, B, e, T, act2);
    paint(items); dewS(g, P, T);
    if (!act2) { const a = rise(T, 33, 36); lay(g, () => { spot(g, P, POPS[0].at, 150, orange, 0.5 * a); spot(g, P, POPS[0].at, 40, '#fff0c0', 0.75 * a); }); atom(g, P, POPS[0].at, { R: 26, rot: facing(P, POPS[0].at, 0.2, 0.2, T * 0.3), t: T, a: a * 0.85, n: 8 }); }
    POPS.forEach((e, i) => { if (act2 && T > e.tm) bang(g, P, add(e.at, [0, 20, 0]), 120 * (i > 2 ? 1.25 : 1), T - e.tm, FIVE[e.col][3], i * 23 + 5, { sparks: 34, floor: e.at[1], dim: i > 2 ? 0.5 : i ? 0.7 : 1 }); });
    lay(g, () => { for (let i = 0; i < some(50); i++) { const s = P.proj([(noise(i) - 0.5) * 1400, 60 + 420 * noise(i + 4) + 6 * sin(T * 0.7 + i), 100 + 1500 * noise(i + 9)]); if (s) disc(g, s[0], s[1], clamp(2.4 * P.f / s[2], 0.6, 7), rgba('#fff0c8', 0.3)); } });
  }
  const floorS = lazy(() => floorOf(1500, -300, 2700, 260, (x, z) => hS(x, z) - 26, ['#9d6f4a', '#8a5f42', '#ab7c54'].map(c => mats.matte(c)), 0.2));
  function dewS(g, P, T) { const at = [-255, hS(-255, 470) + 92, 470], s = P.proj(at); if (!s || s[2] < 40) return; const r = 74 * P.f / s[2], x = s[0], y = s[1]; if (abs(x) > 1400) return; g.save(); g.globalAlpha *= sat((s[2] - 60) / 140); g.beginPath(); g.arc(x, y, r, 0, tau); g.clip(); g.fillStyle = fade(g, 0, y - r, 0, y + r, 'rgba(255,240,196,.72)', 'rgba(180,214,232,.35)', 'rgba(60,84,120,.62)'); g.fillRect(x - r, y - r, 2 * r, 2 * r); for (let i = 0; i < 7; i++) disc(g, x + (noise(i) - 0.5) * 1.5 * r, y - r * (0.45 + 0.4 * noise(i + 3)), r * (0.1 + 0.12 * noise(i + 6)), rgba(GRAINC[i][0], 0.55)); g.restore(); g.save(); g.globalAlpha *= sat((s[2] - 60) / 140); lay(g, () => { glow(g, x + r * 0.35, y + r * 0.45, r * 0.6, '#fff2cc', 0.7); glow(g, x - r * 0.42, y - r * 0.46, r * 0.26, white, 0.95); }); g.lineWidth = max(1, r * 0.03); g.strokeStyle = 'rgba(255,255,255,.65)'; g.beginPath(); g.arc(x, y, r * 0.985, 0, tau); g.stroke(); g.restore(); }
  function popcorn(items, g, P, B, e, T, act2) {
    const u = act2 ? T - e.tm : -9, w = rise(u, -1.3, 0) * (u < 0 ? 1 : 0), jump = u < 0 ? w * 16 * abs(sin(T * 13)) : 0, R = turn(e.s * 2, e.s * 5 + w * 0.2 * sin(T * 27), w * 0.14 * sin(T * 23));
    if (u < 0) { items.push(...faces(g, P, GRAINM()[e.m], { at: add(e.at, [0, jump, 0]), R, scale: e.s * (1 + 0.16 * w) }, B)); if (w > 0) items.push({ d: away(P, e.at) - 60 * e.s, draw: () => { lay(g, () => { spot(g, P, add(e.at, [0, jump, 0]), 85 * e.s, FIVE[e.col][3], 0.7 * w); spot(g, P, add(e.at, [0, jump, 0]), 30 * e.s, '#fff4d0', 0.8 * w); }); } }); return; }
    const y = 190 * e.s * 0.5 * max(0, u * 2.1 - u * u * 1.9), s = e.s * (0.25 + 0.95 * back1(u / 0.45)) * 0.86, at = add(e.at, [0, y + 26 * sat(u * 3), 0]); items.push(...faces(g, P, cornM()[e.col], { at, R: turn(u < 1.2 ? 3 * u : 3.6, e.tm, 0.4), scale: s }, B));
    if (u < 1.7) for (let i = 0; i < 8; i++) { const an = i * 0.785 + e.tm, r = 60 + 330 * u, p = add(e.at, [cos(an) * r, 150 * u * (1.4 + noise(i)) - 230 * u * u, sin(an) * r]); items.push(...faces(g, P, husk()[i], { at: p, R: turn(u * 7 + i, an, u * 5), scale: e.s * 0.8 * (1 - rise(u, 1.2, 1.7)) }, B)); }
  }

  // ==== C: inside the grain. A plain of atoms in rank and file, terraces and towers of them, walls of clear stone for a sky. ====
  const LC = 92, HEXZ = LC * 0.866, C0 = [0, 60, 900], KIDS = [[[-250, 118, 1190], 74.4, 2], [[262, 126, 1230], 74.8, 0]], GRAND = [[[-470, 170, 1560], 77.2, 4], [[-150, 150, 1640], 77.4, 3], [[170, 160, 1700], 77.6, 1], [[480, 176, 1600], 77.8, 2]];
  const stepC = (x, z) => { const d = hypot(x - C0[0], z - C0[2]), t = floor(max(0, fbm(x / 640 + 3, z / 640 + 5, 2) * 7 - 2.6) * sat((d - 260) / 340)); return t * 46; };
  const LAT = lazy(() => { const L = [], nx = LITE ? 25 : 33, nz = LITE ? 26 : 36; for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = (i - (nx - 1) / 2 + 0.5 * (j % 2)) * LC, z = 60 + j * HEXZ, y = stepC(x, z), pit = [C0, ...KIDS.map(k => k[0]), ...GRAND.map(k => k[0])].some(p => hypot(p[0] - x, p[2] - z) < 58); if (pit) continue; L.push([x, y, z, 0]); if (stepC(x, z - HEXZ) < y) for (let k = 1; k * 46 <= y - stepC(x, z - HEXZ) + 1; k++) L.push([x, y - k * 46, z, 0]); L.push([x + LC / 2, y + 12, z, 1, LC / 2, 0], [x + LC / 4, y + 12, z + HEXZ / 2, 1, LC / 4, HEXZ / 2]); if (z < 1500 && (i + j) % 2) L.push([x + 20, y - 96, z + 30, 2]);
      const tw = noise(i * 17 + j * 31); if (tw > 0.955 && abs(x) > 330 && z > 900) for (let k = 1; k < 5 + 9 * noise(i + j); k++) { L.push([x, y + k * 62, z, 0], [x + 24 * cos(k * 2.1), y + k * 62 - 31, z + 24 * sin(k * 2.1), 1, 0, 0]); } } return L; });
  const camC = route([[39, [0, 560, -520, 0, 200, 700]], [41.4, [-120, 380, -160, 0, 130, 800]], [44.6, [90, 230, 220, 0, 110, 900]], [47.4, [30, 170, 520, 0, 86, 900]], [50, [-34, 120, 640, 0, 72, 900]], [54, [26, 96, 652, 0, 68, 900]],
    [61.2, [90, 330, 520, 20, 84, 900]], [63.6, [60, 230, 590, 40, 88, 900]], [66.4, [-20, 190, 610, 10, 88, 900]], [69.2, [0, 200, 600, 0, 92, 900]], [70.3, [0, 260, 540, 0, 96, 900]], [71.8, [-40, 520, 560, -60, 110, 1000]], [74.2, [-150, 450, 840, -170, 110, 1160]], [75.7, [0, 590, 780, 0, 110, 1200]], [77.4, [0, 820, 830, 0, 110, 1420]], [79.4, [0, 930, 820, 0, 110, 1450]], [81.4, [0, 1500, 800, 0, 110, 1400]]]);
  const WAVES = [[C0, SPLIT], ...KIDS, ...GRAND];
  function pushC(x, z, T, tremble) { let dx = 0, dy = 0, dz = 0; for (const w of WAVES) { const u = T - w[1]; if (u <= 0 || u > 4) continue; const ex = x - w[0][0], ez = z - w[0][2], d = hypot(ex, ez) || 1, f = d - 420 * u, a = 60 * exp(-((f / 80) ** 2)) * (1 - u / 4) * min(1, 260 / d); if (a < 0.3) continue; dy += a; dx += ex / d * a * 0.4; dz += ez / d * a * 0.4; } if (tremble) { dy += tremble * 7 * sin(T * 19 + x * 0.02 + z * 0.013); dx += tremble * 3 * sin(T * 23 + z * 0.03); } return [dx, dy, dz]; }
  // A backlit inclusion inside the honey-coloured grain. The tall
  // refractions are fixed to the far wall of the lattice, so they travel
  // behind the nearer rows as the camera turns towards the split.
  const prismWall = lazy(() => texture(1728, 832, (c, w, h) => {
    for (let i = 0; i < 70; i++) {
      const x = w * noise(i * 9), y = noise(i * 9 + 1) * h, r = 40 + 230 * noise(i * 9 + 2);
      glow(c, x, y, r, ['#6f4ffa', '#d84ea1', '#23b0ef'][i % 3], 0.16);
    }
    for (let i = 0; i < 32; i++) {
      const x = noise(5 * i + 2) * w, y = h - (0.06 + noise(i + 7) ** 3 * 0.8) * h;
      const l = 36 + 164 * noise(i * 19), k = 0.18 * (x - w / 2);
      const p = [x + k, y], a = [x - l * 0.52, h], b = [x + l * 0.52, h];
      const m = [x + k * 0.63, y + (h - y) * 0.36], n = [x + l * 0.3 + k * 0.82, m[1] - 12];
      const ink = ['#56f0ff', '#83a8ff', '#ec6af0'][i % 3];
      poly(c, [a, p, m, [x, h]], fade(c, ...p, ...a, ink + 'b9', '#1a1253bb'));
      poly(c, [p, n, m], ink + '9a', '#cbfaff93', 1.3);
      poly(c, [m, n, b, [x, h]], '#180d5199');
      line(c, [a, p, n, b], ink + 'bb', 1.8);
      for (let j = 1; j < 5; j++) {
        const f = j / 5;
        line(c, [[x - l * f * 0.47, h], [lerp(m[0], p[0], f), lerp(m[1], p[1], f)]], '#b3fcff55', 1);
      }
    }
    for (let i = 0; i < 1500; i++) {
      const x = w * noise(i * 5), y = h * noise(5 * i + 1), r = noise(5 * i + 2) ** 8;
      disc(c, x, y, 0.6 + 1.4 * r, '#b9efffb9');
      if (i % 34 === 0) glint(c, x, y, 4 + r * 13, '#d6fcffbd');
    }
    c.globalCompositeOperation = 'destination-in';
    c.fillStyle = fade(c, 0, h - 154, 0, h, '#000000', '#00000000'); c.fillRect(0, 0, w, h);
  }));
  function skyC(g, P, T, X, Y) {
    const h = P.horizon, big = X + Y + 300; g.fillStyle = fade(g, 0, h - 1100, 0, h, '#060930', '#23156c', '#5b3a9f'); g.fillRect(-big, -big, 2 * big, 2 * big); g.fillStyle = fade(g, 0, h, 0, h + 700, '#5b3a9f', '#100c35', '#06091e'); g.fillRect(-big, h, 2 * big, big + 4000);
    const axis = farPoint(P, 0, 0);
    if (axis) {
      const w = 2360, y = h + 64;
      g.drawImage(prismWall(), axis[0] - w / 2, y - 980, w, 980);
      glow(g, axis[0], h, 480, '#f54683', 0.35);
    }
    const W1 = [[-1.5, 0, -0.5, 0.9, -0.95, 0, '#7f8cff'], [-0.8, 0, -0.1, 1.1, 0.15, 0, '#ff9ad0'], [0.1, 0, 0.35, 0.95, 0.85, 0, '#8fd8ff'], [0.7, 0, 0.9, 1.2, 1.6, 0, '#ffc48a'], [-0.42, 0, 0.2, 0.55, 0.5, 0, '#c8b0ff']]; lay(g, () => { for (const [a, b, c1, d, e, f, col] of W1) { const q = [[a, b], [c1, d], [e, f]].map(([z, y]) => { const az = z + 0.02 * sin(T * 0.13 + a); return [P.pos[0] + 9e3 * sin(az) * cos(y), P.pos[1] + 9e3 * sin(y), P.pos[2] + 9e3 * cos(az) * cos(y)]; }); flat(g, P, q, s => fade(g, 0, h - 900, 0, h, rgba(col, 0.01), rgba(col, 0.05))); seg(g, P, q[0], q[1], rgba(white, 0.28), 2.4); seg(g, P, q[1], q[2], rgba(white, 0.28), 2.4); } glow(g, 0, h, 700, '#ffb48a', 0.09); });
  }
  function shotC(g, c, T, X, Y) {
    const v = camC(T), P = aim(v.slice(0, 3), v.slice(3), 0, { f: 700, near: 8 }), act2 = T > 58, tremble = act2 ? 0.25 + 0.75 * hold(T, 61, 62.4, 64.6, 66) : 0; skyC(g, P, T, X, Y);
    const [big1, small, warm] = jewels(), F = P.f, lit = act2 ? WAVES : [[C0, 45]], items = [];
    for (const e of LAT()) { const d = act2 ? pushC(e[0], e[2], T, tremble) : null, q = P.proj(d ? [e[0] + d[0], e[1] + d[1], e[2] + d[2]] : e); if (!q || q[2] < 40) continue; const r = (e[3] === 1 ? 13 : 30) * F / q[2]; if (r < 0.9 || q[0] < seen.x0 - r - 60 || q[0] > seen.x1 + r + 60 || q[1] > seen.y1 + r || q[1] < seen.y0 - r) continue; items.push([q[0], q[1], q[2], r, e]); }
    items.sort((a, b) => b[2] - a[2]); const cast = []; // the atoms that matter, among the others in their order
    const say = (p, o) => { const q = P.proj(p); if (q) cast.push([q[2], () => atom(g, P, p, o)]); };
    actors(P, T, act2, say, cast, g); cast.sort((a, b) => b[0] - a[0]); let k = 0;
    const bond = (a, z1, r) => { g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(z1[0], z1[1]); g.lineWidth = max(0.8, r * 0.22); g.stroke(); }; g.strokeStyle = 'rgba(118,180,248,.34)';
    for (const it of items) { while (k < cast.length && cast[k][0] > it[2]) { cast[k++][1](); g.strokeStyle = 'rgba(118,180,248,.34)'; } const e = it[4], far = sat((it[2] - 900) / 2400); let hue = 0; for (const w of lit) if (T > w[1] - 0.2) hue = max(hue, (act2 ? rise(T, w[1] - 0.2, w[1] + 0.6) : 1) * exp(-(((e[0] - w[0][0]) ** 2 + (e[2] - w[0][2]) ** 2) / 60000)) * (act2 ? 1 : rise(T, 44, 48))); if (e[3] === 2) { dab(g, big1, it[0], it[1], it[3], 0.3); continue; } if (e[3] && (e[4] || e[5])) { const o = act2 ? pushC(e[0], e[2], T, tremble) : [0, 0, 0], a = P.proj([e[0] - e[4] + o[0], e[1] - 12 + o[1], e[2] - e[5] + o[2]]), z1 = P.proj([e[0] + e[4] + o[0], e[1] - 12 + o[1], e[2] + e[5] + o[2]]); if (a && z1) bond(a, z1, it[3]); } if (far > 0.02) { dab(g, e[3] ? small : big1, it[0], it[1], it[3], 1 - 0.91 * far); } else dab(g, e[3] ? small : big1, it[0], it[1], it[3]); if (hue > 0.05 && !e[3]) dab(g, warm, it[0], it[1], it[3], hue * 0.74); }
    while (k < cast.length) cast[k++][1]();
    if (act2) WAVES.forEach((w, i) => { if (T > w[1]) bang(g, P, w[0], i ? i > 2 ? 100 : 92 : 105, T - w[1], i ? FIVE[w[2]][3] : orange, i * 31 + 2, { sparks: 30, up: 1, floor: w[0][1] - 40, dim: i > 2 ? 0.7 : 1 }); });
    lay(g, () => { for (let i = 0; i < some(70); i++) { const s = P.proj([(noise(i) - 0.5) * 2000, 60 + 700 * noise(i + 4) + 10 * sin(T * 0.5 + i), 100 + 2000 * noise(i + 9)]); if (s) disc(g, s[0], s[1], clamp(2.6 * P.f / s[2], 0.5, 5), rgba(i % 3 ? '#cfe0ff' : '#ffd8a8', 0.45 + 0.25 * sin(T + i))); } });
  }
  // What the atoms do. First alone and content; then the ground shakes, a stray grey ball comes hopping, and it splits.
  const HOPS = [[62.2, [430, 60, 1010]], [63.3, [330, 66, 960]], [64.3, [226, 62, 920]], [65.3, [128, 58, 880]], [66.2, [40, 62, 884]]];
  function actors(P, T, act2, say, cast, g) {
    const face1 = (p, a = 0, b = 0, z = 0) => facing(P, p, a, b, z);
    if (!act2) { const see = rise(T, 49.4, 50.2), hop = 22 * hold(T, 49.4, 49.8, 49.8, 50.4) + 10 * hold(T, 50.6, 50.9, 50.9, 51.3), lean = 0.32 * hold(T, 51.4, 52, 53, 53.8); say(add(C0, [0, 34 + 5 * sin(T * 1.3) + hop, 0]), { R: 92, t: T, rot: face1(C0, 0.5 * (1 - see), 0.7 * (1 - see), T * 0.22 * (1 - see) + lean), squash: 0.4 * hold(T, 49, 49.3, 49.35, 49.6) + 0.25 * hold(T, 50.3, 50.5, 50.5, 50.7), open: 0.32 }); sleepers(say, T, P); return; }
    sleepers(say, T, P); const tuck = hold(T, 61.4, 62.2, 65.2, 66.2), hit = T - 66.2, pull = T < 66.2 ? 0 : sat(0.5 * rise(T, 67, 69.2) + 0.5 * rise(T, 69.2, SPLIT)) + (T < SPLIT ? 0.1 * sin(T * 8) * rise(T, 66.4, 67.4) : 0), look1 = 0.8 * hold(T, 62.6, 63.2, 65.6, 66), y = 34 + 4 * sin(T * 1.3) + 5 * tuck * sin(T * 27);
    if (T < SPLIT) say(add(C0, [6 * tuck * sin(T * 31), y + 14 * rise(T, 67, SPLIT), 0]), { R: 92 * (1 + 0.12 * rise(T, 66.3, 69)), t: T, rot: face1(C0, 0.1, -look1, 0.06 * sin(T * 9) * tuck), tuck, pull: max(0, pull), axis: [0.93, 0.22, 0.29], squash: hit > 0 && hit < 0.5 ? 0.6 * sin(PI * hit / 0.5) : 0, hot: rise(T, 66.3, SPLIT), wob: rise(T, 66.3, 67) * 1.4, n: 14 });
    else { const u = T - SPLIT; [[KIDS[0][0], 2, -1], [KIDS[1][0], 0, 1]].forEach(([p, f, d]) => { const s = u - 0.1, at = add(add(C0, [0, 48, 0]), [d * (96 + 34 * out(s / 1.4)), d * 24 + 90 * out(s / 2) - 60 * sat(s / 6), d * 30]); say(at, { R: lerp(40, 82, back1(s / 0.6)), t: T * 1.2 + d, rot: face1(at, 0.4 * sin(T + d), 0.3 * d, u * 0.7 * d), col: FIVE[f][3], cols: [FIVE[f][0], cream, FIVE[f][1]], n: 8 }); }); }
    // The stray, hop by hop from atom to atom, and the ones each split sends on.
    const grey = bead('#cfd4dc'), ball1 = (p, r = 15) => { const q = P.proj(p); if (q) cast.push([q[2] - 20, () => { lay(g, () => glow(g, q[0], q[1], r * 3 * P.f / q[2], '#dfe8ff', 0.5)); dab(g, grey, q[0], q[1], r * P.f / q[2]); }]); };
    if (T > 61.2 && T < 66.2) { let i = 0; while (i < HOPS.length - 1 && T > HOPS[i][0]) i++; const [t1, p1] = HOPS[i], [t0, p0] = i ? HOPS[i - 1] : [61.2, [620, 200, 1100]], u = go(T, t0, t1); ball1(add(mid(p0, p1, u), [0, 4 * u * (1 - u) * (i ? 74 : 60) + 34, 0])); }
    for (const [L, t0, src] of [[KIDS, SPLIT, () => C0], [GRAND, 0, i => KIDS[i >> 1][0]]]) L.forEach(([p, tm], i) => { const a = src(i), s = t0 || KIDS[i >> 1][1], u = (T - s) / (tm - s); if (u > 0 && u < 1) for (let k = 0; k < 7; k++) { const w = u - k * 0.03; if (w > 0) { const q = add(mid(a, p, w), [0, 60 + 4 * w * (1 - w) * 150, 0]); if (!k) ball1(q, 17); else { const z = P.proj(q); if (z) cast.push([z[2], () => lay(g, () => glow(g, z[0], z[1], (22 - 2 * k) * P.f / z[2], '#dfe8ff', 0.4 - 0.05 * k))]); } } } });
  }
  function sleepers(say, T, P) { [...KIDS, ...GRAND].forEach(([p, tm, f], i) => { const u = T - tm, F = FIVE[f], at = add(p, [0, 30, 0]); if (u < 0) { const w = rise(u, -0.7, 0); say(at, { R: 66, t: 0.35 * T + i, rot: facing(P, at, 0.5, 0.3 * i, i), tuck: 0.35 * (1 - w), col: tint('#b98a9a', orange, w), cols: ['#c98a7a', '#e0c0a8', '#a86a72'], n: 9, a: 0.95 }); } else for (const d of sides) { const s = back1(u / 0.6), q = add(at, [d * (30 + 54 * out(u / 1.2)), 30 * out(u) + d * 14, d * 20]); say(q, { R: lerp(30, 64, s), t: T * 1.2 + i + d, rot: facing(P, q, 0.4 * sin(T + i), 0.4 * d, u * d), col: F[3], cols: [F[0], cream, F[1]], n: 7 }); } }); }
  // ==== R: the rock under the quarry, and the Jashinka drill beast: half mole, half lizard, all machine. ====
  const ROCKC = ['#59425c', '#3e3859', '#7e5357', '#514167', '#694452', '#393454'];
  const STRW = lazy(() => ROCKC.flatMap(c => [mats.matte(c, { spec: 0.08 }), mats.matte(light(c, 0.09), { spec: 0.08 })]));
  const HOLE = [470, -110], wallZ = (x, y) => 660 - 0.00026 * x * x - 0.0002 * (y - 80) ** 2 + 190 * (fbm(x / 300 + 8, y / 260 + 8, 3) - 0.5);
  // The wall behind, the roof and the floor in one mesh each; the wall has a gap where the beast comes through. By the second
  // visit that burrow has fallen in, and shut is the same wall without the gap.
  const caveM = lazy(() => {
    const st = LITE ? 150 : 105, mk1 = (nx, ny, p, m, skip) => { const V = [], F = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) V.push(p(i / nx, j / ny, i * 3 + j * 17)); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const q = j * (nx + 1) + i; if (skip?.(V[q], V[q + nx + 2])) continue; F.push({ v: [q, q + 1, q + nx + 2, q + nx + 1], m: m(i, j) }); } return { V, F }; };
    const jit = (k, s = 0.45) => (noise(k) - 0.5) * st * s, W1 = STRW(), n = round(3200 / st);
    const wallOf = skip => mk1(n, round(1500 / st), (u, v, k) => { const x = lerp(-1600, 1600, u) + jit(k), y = lerp(-560, 940, v) + jit(k + 5); return [x, y, wallZ(x, y)]; }, (i, j) => W1[(floor(j * st / 160 + 0.6 * sin(i * 0.3)) * 2 + (noise(i * 5 + j * 3) > 0.55 ? 1 : 0)) % 12], skip);
    const gap = (a, b) => hypot((a[0] + b[0]) / 2 - HOLE[0], (a[1] + b[1]) / 2 - HOLE[1]) < 120;
    const roof = mk1(n, round(2000 / st), (u, v, k) => { const x = lerp(-1600, 1600, u) + jit(k), z = lerp(-1200, 800, v) + jit(k + 5), d = hypot(x, (z - 300) * 1.2); return [x, 640 + 120 * (fbm(x / 260 + 2, z / 260 + 9, 3) - 0.5) + 150 * exp(-((d / 260) ** 2)) - 0.00012 * x * x, z]; }, (i, j) => W1[(4 + (noise(i * 7 + j) > 0.5 ? 1 : 0) + 2 * floor(3 * noise(i + j * 5)))]);
    const floor1 = mk1(n, round(2000 / st), (u, v, k) => { const x = lerp(-1600, 1600, u) + jit(k), z = lerp(-1200, 800, v) + jit(k + 5); return [x, -420 + 110 * (fbm(x / 240 + 5, z / 240 + 1, 3) - 0.5) + 0.00016 * x * x, z]; }, (i, j) => W1[(noise(i * 3 + j) > 0.5 ? 0 : 5) + 2 * floor(2 * noise(i + j * 9))]);
    const turned = (M, want) => ({ V: M.V, F: M.F.map(f => { const a = M.V[f.v[0]], b = M.V[f.v[1]], c1 = M.V[f.v[2]]; let nn = norm(cross(sub(c1, a), sub(b, a))); return dot(nn, want) < 0 ? { ...f, v: [...f.v].reverse(), n: mul3(nn, -1) } : { ...f, n: nn }; }) });
    const vein = (i, f) => strataR(floor(noise(f.v[0] * 19) * 8));
    return { wall: weather(turned(wallOf(gap), [0, 0, -1]), vein),
      shut: weather(turned(wallOf(), [0, 0, -1]), vein),
      roof: weather(turned(roof, [0, -1, 0]), vein), floor: weather(turned(floor1, [0, 1, 0]), i => grit(i)) };
  });
  const RUB = lazy(() => list(LITE ? 34 : 60, i => { const x = (noise(i * 3) - 0.5) * 2000, z = -500 + 1050 * noise(i * 7 + 1), s = 3 + 9 * noise(i * 5) ** 2; return { at: [x, -420 + 110 * (fbm(x / 240 + 5, z / 240 + 1, 3) - 0.5) + 0.00016 * x * x + 3 * s, z], s, m: i % 5, R: turn(noise(i), 6 * noise(i + 1), 0) }; }));
  const RSTONE = lazy(() => list(5, i => weather(lumpy(10, null, i * 4 + 3, LITE ? 7 : 9, LITE ? 5 : 6, 0.3, n => STRW()[(i * 2 + (n[1] > 0.3 ? 1 : 0)) % 12]), j => grit(j + i))));
  const gemsM = lazy(() => join(...list(9, i => facet(move(lathe0([[9, 0], [10, 40 + 40 * noise(i)], [0, 74 + 60 * noise(i)]], 5, mats.glass(i % 2 ? '#5fe0d0' : '#9af0e4', { alpha: 0.94, emit: 0.45 })), { at: [(i % 3 - 1) * 20, 0, (floor(i / 3) - 1) * 14], turn: [(noise(i + 3) - 0.5) * 1.1, 0, (noise(i + 6) - 0.5) * 1.5] })))));
  const fossilM = lazy(() => { const b = mats.matte('#e2d2ac', { spec: 0.15 }), pts = list(12, i => [-250 + i * 46, 60 * sin(i * 0.55), 0]); return join(tube0(pts, u => 9 - 6 * u, 5, b), ...list(7, i => { const p = pts[i + 2], h = 74 - 7 * i; return tube0([[p[0], p[1], 0], [p[0] - 14, p[1] - h * 0.5, -20], [p[0] + 8, p[1] - h, -6]], 3.4, 4, b); }), move(ball0(38, b, 9, 6), { at: [-294, -6, 0], scale: [1.35, 0.7, 0.5] }), ...list(6, i => move(lathe0([[4, 0], [0, 16]], 4, b), { at: [-336 + i * 11, -24, -8], turn: [PI, 0, 0] })), move(ball0(9, mats.matte('#4a3a3a'), 7, 5), { at: [-300, 4, -17] })); });

  // ---- The beast. Its nose along +y of the head's own frame, its face to -z. ----
  const VIO = '#7a4f9e', beastM = lazy(() => {
    const vi = mats.paint(VIO, { spec: 0.7 }), dv = mats.paint('#4a2f66', { spec: 0.6 }), br = mats.metal('#d39a45', { metal: 0.5 }), st = mats.metal('#c6ccd2', { metal: 0.55 }), rd = mats.paint('#d8402f', { spec: 0.8 }), bone = mats.plastic('#efe3c4'), dk = mats.plastic('#1d1826'), n = LITE ? 11 : 16;
    const helix = list(LITE ? 30 : 54, i => { const u = i / (LITE ? 29 : 53), r = 72 * (1 - u) ** 0.92 + 5, a = u * 19; return [cos(a) * r, 4 + 214 * u, sin(a) * r]; });
    const skull = join(lathe0([[62, -78], [84, -56], [92, -14], [88, 24], [74, 52], [66, 56]], n, vi), lathe0([[94, -20], [96, -8], [93, 2]], n, br), ...sides.map(s => move(lathe0([[0, -14], [23, -12], [27, 6], [23, 14], [21, 12]], 12, br), { at: [s * 40, 22, -78], turn: [-PI / 2 - 0.12, 0, s * 0.3] })),
      move(block0(86, 24, 30, dk, { bevel: 0 }), { at: [0, -50, -72] }), ...list(6, i => move(lathe0([[7.5, 0], [0, i % 2 ? 15 : 20]], 4, bone), { at: [-35 + i * 14, i % 2 ? -50 : -26, -88], turn: [i % 2 ? 0 : PI, 0, 0] })), ...list(3, i => move(lathe0([[13, 0], [0, 40 - 6 * i]], 5, bone), { at: [0, -44 + i * 34, 84], turn: [0.9, 0, 0] })));
    const nose = join(lathe0([[70, 0], [66, 6], [3, 212], [0, 216]], n, st), tube0(helix, u => 8.5 * (1 - 0.78 * u), 4, rd), ...list(9, i => { const a = i / 9 * tau; return move(block0(13, 16, 16, br, { bevel: 0 }), { at: [cos(a) * 73, -8, sin(a) * 73], turn: [0, -a, 0] }); }), lathe0([[62, -10], [76, -8], [76, 0], [66, 4]], n, dk));
    const seg1 = (r, h) => join(lathe0([[r * 0.7, -h * 0.55], [r, -h * 0.3], [r, h * 0.24], [r * 0.76, h * 0.55]], n, vi), lathe0([[r * 1.02, -h * 0.2], [r * 1.045, -h * 0.02], [r * 1.02, h * 0.14]], n, br), panel(r * 1.02, h * 0.62, r * 0.4, bone, [0, -h * 0.34, -r * 0.84], 'front', vent), move(lathe0([[r * 0.17, 0], [0, r * 0.62]], 5, bone), { at: [0, 0, r * 0.84], turn: [PI / 2 - 0.4, 0, 0] }));
    const lid = lathe0([[25, 0], [25, 5], [18, 12], [0, 16]], 12, dv), lens = join(lathe0([[21, 0], [16, 5], [0, 7]], 12, mats.glow('#fff0b0'))), pupil = lathe0([[7.4, 0], [6, 2], [0, 3]], 8, dk), palm = join(ball0(26, br, 9, 6), ...[-1, 0, 1].map(i => tube0([[i * 15, 8, -4], [i * 25, 40, -16], [i * 22, 74, 4]], u => 11 * (1 - 0.86 * u), 5, bone))), tip = join(move(lathe0([[0, -34], [20, 0], [0, 40]], 4, rd), { scale: [1, 1, 0.4] }));
    return { skull, nose, segs: [[82, 88], [80, 84], [74, 78], [66, 72], [56, 66], [46, 60], [36, 54], [28, 48], [20, 44]].map(([r, h]) => seg1(r, h)), lid, lens, pupil, palm, tip, dv, br };
  });
  const frameOf = (dir, P, at, roll = 0) => { const Y = norm(dir), e = sub(P.pos, at); let Z = norm(sub(e, mul3(Y, dot(e, Y)))); Z = mul3(Z, -1); let X1 = cross(Y, Z); if (roll) { const c1 = cos(roll), s1 = sin(roll); [X1, Z] = [add(mul3(X1, c1), Z, s1), add(mul3(Z, c1), X1, -s1)]; } return [X1[0], Y[0], Z[0], X1[1], Y[1], Z[1], X1[2], Y[2], Z[2]]; };
  // q: { path(s), s (where the head is on its path), look: [x, y, z] (what the nose is bent toward), spin, lids 0-1 (shut), eye: [x, y] (pupils), hands: [l, r] (world points), k (size), R0 }.
  function beast(items, g, P, B, q, T) {
    const M = beastM(), k = q.k || 1, at = q.path(q.s), d0 = sub(q.path(q.s + 6), q.path(q.s - 6)), dir = q.look ? norm(add(norm(d0), sub(q.look, at).map(v => v / (hypot(...sub(q.look, at)) || 1)), q.bend ?? 1)) : norm(d0), R = frameOf(dir, P, at, q.roll || 0), put = (mesh, p, r = R, s = k) => items.push(...faces(g, P, mesh, { at: p, R: r, scale: s }, B)), on = (v, r = R, a = at) => at3(a, r, k, v);
    put(M.skull, at); put(M.nose, on([0, 66, 0]), mul(R, turn(0, q.spin, 0)));
    for (const s of sides) { const e = on([s * 42, 24, -91]), rE = mul(R, turn(-PI / 2 - 0.12, 0, s * 0.3)), lids = q.lids?.[s > 0 ? 1 : 0] ?? q.lids ?? 0.2, ln = on([s * 42, 24 + 23 * (1 - lids) + 2, -91 - 1.5]); put(M.lens, e, rE); put(M.pupil, on([s * 42 + (q.eye?.[0] || 0) * 8, 24 + (q.eye?.[1] || 0) * 8, -98]), rE); const L1 = faces(g, P, M.lid, { at: on([s * 42, 27 + 30 * (1 - lids), -88 + 14 * (1 - lids)]), R: mul(rE, turn(0.5 * (1 - lids), 0, 0)), scale: k }, B); items.push(...L1.map(f => { f.d -= lids * 6 * k; return f; })); items.push({ d: away(P, e) - 26 * k, draw: () => lay(g, () => spot(g, P, e, 74 * k * (1 - 0.7 * lids), '#ffe08a', 0.5 * (1 - 0.8 * lids))) }); }
    let sh = null; for (let i = 0; i < 9; i++) { const sb = q.s - (108 + i * 72 - i * i * 2.2) * k, p = q.path(sb), dd = sub(q.path(sb + 8), q.path(sb - 8)), wag = i > 4 ? (i - 4) * 9 * k * sin(T * (q.wag || 3) - i * 0.7) : 0, r = frameOf(dd, P, p), c1 = add(p, app(r, [wag, 0, 0])); put(M.segs[i], c1, r); if (!i) sh = [c1, r]; if (i === 8) put(M.tip, add(c1, app(r, [wag * 0.2, -52 * k, 0])), r); }
    (q.hands || []).forEach((h, i) => { const s = i ? 1 : -1, S1 = at3(sh[0], sh[1], k, [s * 84, 16, -16]), v = sub(h, S1), L = min(hypot(...v), 236 * k), H = add(S1, norm(v), L), side = norm(add(app(sh[1], [s, -0.35, -0.5]), [0, -0.2, 0])), bend = sqrt(max(0, (122 * k) ** 2 - L * L / 4)), E1 = add(mid(S1, H, 0.5), side, bend); put(tube0([S1, E1], 21 * k, 7, M.dv), [0, 0, 0], ID, 1); put(tube0([E1, H], u => (18 - 4 * u) * k, 7, M.br), [0, 0, 0], ID, 1); put(ball0(24 * k, M.br, 8, 5), E1, ID, 1); put(M.palm, H, frameOf(sub(H, E1), P, H)); });
    return { at, R, on };
  }
  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  const pathOf = pts => { const S = [0]; for (let i = 1; i < pts.length; i++) S.push(S[i - 1] + hypot(...sub(pts[i], pts[i - 1]))); const r = route(pts.map((p, i) => [S[i], p])), a = pts[0], d = norm(sub(pts[1], a)); const f = s => s < 0 ? add(a, d, s) : r(s); f.len = S[S.length - 1]; f.S = S; return f; };
  const PATH1 = pathOf([[640, -90, 1000], [470, -110, 640], [330, -190, 330], [110, -250, 130], [-60, -170, 110], [-90, 20, 190], [-40, 220, 270], [0, 420, 300], [0, 640, 300], [0, 1000, 300]]);
  const PATH2 = pathOf([[340, -760, 120], [210, -420, 60], [80, -220, 90], [0, -20, 170], [-10, 170, 240], [0, 330, 290], [0, 520, 300], [0, 900, 300]]);
  // The boulders that go off against it: one, two, four.
  const ROCKB = [[[-310, 250, 330], 9.5, 103.4, 3], [[-360, -120, 330], 10, 106, 2], [[340, 90, 350], 10, 106.35, 0], [[-420, 420, 250], 9.5, 108.3, 4], [[400, 400, 260], 9.5, 108.5, 1], [[-250, -330, 200], 9, 108.7, 0], [[380, -260, 230], 9.5, 108.9, 3]].map(([at, s, tm, col], i) => ({ at, s, tm, col, m: i % 5 }));
  const camR = route([[53.6, [130, -40, 60, 440, -90, 560]], [55.4, [140, -50, 70, 450, -100, 560]], [56.8, [90, -70, -90, 390, -110, 470]], [58.4, [120, -110, -190, 300, -130, 400]], [59.4, [110, -140, -260, 210, -150, 330]], [60.6, [60, -230, -390, 10, -30, 240]], [62.4, [70, -260, -400, -20, 260, 280]],
    [101.2, [130, 20, -330, 0, 260, 290]], [103.6, [100, 40, -400, -60, 230, 300]], [106.2, [40, 30, -590, 0, 130, 300]], [109, [10, 10, -700, 0, 60, 300]], [110.6, [0, -60, -540, 0, 190, 300]], [112.6, [0, -90, -300, 0, 520, 300]]]);
  function shotR(g, c, T, X, Y) {
    const one = T < 80, v = camR(T).slice(), HT = [55.4, 103.4, 106, 106.35, 108.3, 108.5, 108.7, 108.9]; let j = 0; HT.forEach(h => { j += thud(T, h, 0.7); }); v[1] += 9 * j; v[4] += 6 * j; const P = aim(v.slice(0, 3), v.slice(3), 0, { f: 700, near: 10 });
    let q; const F = [0, 640, 300];
    if (one) { const s = lerp(120, PATH1.S[1] + 60, rise(T, 54.6, 56.2)) + 250 * rise(T, 56.6, 58.2) + 330 * rise(T, 59.4, 61.2) + 90 * rise(T, 61, 62.4), sh = 40 * hold(T, 56.2, 56.4, 56.9, 57.2) * sin(T * 30), L1 = hold(T, 57.6, 58, 58.5, 58.8), L2 = hold(T, 58.7, 59, 59.4, 59.8), up = rise(T, 59.3, 60);
      const at = PATH1(s), ahead = sub(PATH1(s + 20), at), l0 = add(at, ahead, 10), lk = mid(mid(mid(l0, [-500, 260, 420], L1), [900, 420, 380], L2), F, up); q = { path: PATH1, s, look: [lk[0] + sh, lk[1], lk[2]], bend: 1.4 + 2.6 * max(L1, L2), spin: -T * 7, lids: hold(T, 56.1, 56.3, 57, 57.4) * 0.9 + 0.22 * up + 0.1, eye: [0.5 * (L2 - L1), 0.5 * up], wag: 4 };
      const w = T * 5; q.hands = [add(at, [-150 + 26 * sin(w), -90 + 46 * cos(w), -90 + 30 * cos(w)]), add(at, [130 + 26 * sin(w + 2), -60 + 46 * cos(w + 2), -110])]; if (T > 60.4) q.hands = q.hands.map((h, i) => mid(h, add(F, [(i ? 1 : -1) * 170, -60 + 36 * sin(T * 9 + i * PI), -60]), rise(T, 60.4, 61.4))); if (T < 56.6) q.hands = [[HOLE[0] - 130, HOLE[1] + 70, 500], [HOLE[0] + 100, HOLE[1] - 40, 500]]; }
    else { const cower = rise(T, 108.4, 109) * (1 - rise(T, 110, 110.9)), jit = 6 * sin(T * 37) * (1 - rise(T, 103.3, 103.5)), s = PATH2.S[5] - 30 + jit - 40 * hold(T, 103.4, 103.7, 104.6, 105.2) - 60 * hold(T, 106, 106.3, 107.6, 108.2) - 230 * cower + 330 * go(T, 110.9, 112.5) ** 2, a1 = hold(T, 103.45, 103.8, 105.2, 105.7), a2 = hold(T, 106.05, 106.3, 106.8, 107), a3 = hold(T, 106.8, 107.1, 108, 108.3), at = PATH2(s), l0 = [0, 1500, 300], lk = mid(mid(mid(mid(l0, [-600, 160, -250], a1), [-500, -200, -200], a2), [600, 60, -200], a3), [0, 60, -900], cower * 0.75);
      const w = T * 9, dig = 1 - max(a1, a2, a3, cower); q = { path: PATH2, s, look: lk, bend: 1.3, spin: -7 * T - (T > 103.4 ? 0 : 0) + 9 * max(0, T - 106) * hold(T, 106, 106.4, 109.6, 110.6), lids: cower > 0.4 ? (T > 109.7 ? [0.1, 0.95] : 0.95) : 0.42 * dig + 0.02, eye: [0.7 * (a3 - a1 - a2), -0.4 * a2 + 0.5 * dig], wag: 7 };
      q.hands = [0, 1].map(i => { const d = i ? 1 : -1, digH = add(F, [d * 165, -100 + 40 * sin(w + i * PI), -90]), scare = add(at, [d * 190, 130, -110]), hide = add(at, app(frameOf(sub(PATH2(s + 6), PATH2(s - 6)), P, at), [d * 40, 10, -150])); return mid(mid(scare, digH, dig), hide, cower * (T > 109.7 && !i ? 1 - 0.8 * rise(T, 109.7, 110) : 1)); }); }
    const at = q.path(q.s), pts = [{ at: add(at, [0, 20, -170]), col: '#ffe39a', power: 0.75, reach: 340 }, { at: [0, 560, 230], col: '#ffc070', power: one ? 0.7 : 0.8 + 0.7 * rise(T, 109, 112), reach: 300 }, { at: [-560, -250, 330], col: '#5fe0d0', power: 0.7, reach: 300 }, { at: [760, 300, 380], col: '#5fe0d0', power: 0.5, reach: 260 }]; if (!one) ROCKB.forEach(e => { const u = T - e.tm; if (u > -1.3) pts.push({ at: add(e.at, [-0.3 * e.at[0], 0, -170]), col: FIVE[e.col][3], power: 0.35 * rise(u, -1.3, 0) + 1.3 * rise(u, 0, 0.4) * (1 - 0.7 * rise(u, 0.9, 3)), reach: 330 }); });
    const B = beams(lamps({ sun: { dir: norm([-0.3, 0.5, -0.8]), col: '#d8c8ec', power: 0.5 }, sky: '#6a5a86', ground: '#5a4038', amb: 0.5, rim: '#d8c8ff', points: pts, haze: ['#3a2c50', 1100, 3000, 0.6] }), P.pos), big = X + Y + 300, items = [], C1 = caveM();
    g.fillStyle = '#1c142a'; g.fillRect(-big, -big, 2 * big, 2 * big); items.push(...faces(g, P, one ? C1.wall : C1.shut, {}, B), ...faces(g, P, C1.roof, {}, B), ...faces(g, P, C1.floor, {}, B)); paint(items); items.length = 0;
    if (one) holeR(g, P, T); roofCracks(g, P, T, one ? rise(T, 54, 60) * 0.8 : 0.8 + 0.2 * rise(T, 108, 111));
    items.push(...faces(g, P, fossilM(), { at: [-420, 60, wallZ(-420, 60) - 22], R: turn(0, -0.16, 0.1), scale: 1.05 }, B)); paint(items); items.length = 0;
    for (const [p, r, s] of [[[-600, -400, 380], 0.3, 1.5], [[720, -390, 300], -0.4, 1.8], [[-930, 60, 420], 1.3, 1.3]]) items.push(...faces(g, P, gemsM(), { at: p, R: turn(0, r, r > 1 ? -1.2 : 0), scale: s }, B));
    for (const e of RUB()) items.push(...faces(g, P, RSTONE()[e.m], { at: e.at, R: e.R, scale: e.s }, B));
    ROCKB.forEach((e, i) => { if (!one || (i !== 2 && i !== 4 && i !== 6)) boulder(items, g, P, B, e, one ? 0 : T); });
    if (!one || T > 55.3) { q.k = one ? 1.18 : 1.12; beast(items, g, P, B, q, T); } if (one) for (let i = 0; i < 16; i++) { const u = T - 55.35 - 0.03 * i; if (u < 0 || u > 2.6) continue; const vx = -160 - 330 * noise(i), vz = -120 - 200 * noise(i + 3), p = [HOLE[0] + (noise(i + 1) - 0.5) * 160 + vx * u, max(-400, HOLE[1] + (noise(i + 2) - 0.5) * 160 + (150 + 260 * noise(i + 5)) * u - 420 * u * u), 560 + vz * u]; items.push(...faces(g, P, RSTONE()[i % 5], { at: p, R: turn(u * 4 + i, u * 3, 0), scale: 2 + 2.6 * noise(i + 7) }, B)); }
    paint(items); const D = DUST(); // dust from the hole and chips from the nose
    if (one && T > 55.2 && T < 59) for (let i = 0; i < some(16, 0.7); i++) { const u = T - 55.2, s = P.proj([HOLE[0] - 200 * out(u / 2) * noise(i), HOLE[1] - 40 + 200 * (noise(i + 2) - 0.5) + 50 * u, 520 - 260 * out(u / 2) * noise(i + 4)]); if (s) billow(g, D[i % 3], s[0], s[1], (60 + 110 * out(u / 2)) * P.f / s[2], 0.55 * (1 - rise(u, 1, 3.8)), i); }
    if ((one && T > 61) || (!one && (T < 103.4 || T > 111))) for (let i = 0; i < some(24, 0.7); i++) { const u = frac(T * 1.1 + noise(i)), an = i * 2.4, s = P.proj([cos(an) * (40 + 190 * u), 600 + 60 * u - 520 * u * u, 290 + sin(an) * 120 * u - 60]); if (s) { const r = (5 + 11 * noise(i + 3)) * P.f / s[2]; poly(g, list(5, k => [s[0] + cos(T * 6 + i + k * 1.257) * r, s[1] + sin(T * 6 + i + k * 1.257) * r]), ROCKC[i % 6]); } }
    if (!one) ROCKB.forEach((e, i) => { const u = T - e.tm; if (u > 0) { fireball(g, P, add(e.at, [-0.12 * e.at[0], 0, -90]), 150, u, e.col, i * 7); bang(g, P, add(e.at, [-0.12 * e.at[0], 0, -90]), 150, u, FIVE[e.col][3], i * 41 + 3, { sparks: 34, ring: false }); } });
  }
  function holeR(g, P, T) { const u = rise(T, 55.3, 55.7); const n = 14, q = list(n, i => P.proj([HOLE[0] + cos(i / n * tau) * 175 * (0.9 + 0.25 * noise(i)), HOLE[1] + sin(i / n * tau) * 170 * (0.9 + 0.25 * noise(i + 5)), 600])); if (q.every(Boolean)) { poly(g, q.map(p => [p[0], p[1]]), u > 0.5 ? '#150d20' : '#7a5f5a'); if (T > 54.2 && T < 55.5) lay(g, () => { for (let i = 0; i < 5; i++) { const c1 = P.proj([HOLE[0], HOLE[1], 590]), e = q[i * 3 % n]; line(g, [[c1[0], c1[1]], [lerp(c1[0], e[0], 0.5) + 14 * noise(i), lerp(c1[1], e[1], 0.5)], [e[0], e[1]]], rgba('#ffd98a', 0.8 * go(T, 54.2, 55.2)), 4); } }); } }
  function roofCracks(g, P, T, a) { lay(g, () => { for (let i = 0; i < 7; i++) { const p = []; for (let k = 0; k < 6; k++) { const an = i * 0.9 + (noise(i * 7 + k) - 0.5) * 0.8, r = k * 62, s = P.proj([cos(an) * r, 700 - 0.62 * r * 0.55 - 6, 300 + sin(an) * r * 0.8]); if (s) p.push([s[0], s[1]]); } if (p.length > 2) { line(g, p, rgba('#ffb45a', 0.45 * a), 13); line(g, p, rgba('#fff0c0', 0.9 * a), 4); } } const s = P.proj([0, 690, 300]); if (s) glow(g, s[0], s[1], 420, '#ffb45a', 0.5 * a); }); }
  function boulder(items, g, P, B, e, T) {
    const u = T ? T - e.tm : -9, w = u < 0 ? rise(u, -1.4, 0) : 0, M = RSTONE()[e.m]; if (u < 0) { items.push(...faces(g, P, M, { at: add(e.at, [w * 6 * sin(T * 33), 0, 0]), R: turn(0.4, e.s, 0.2), scale: e.s * (1 + 0.05 * w) }, B)); if (w > 0) items.push({ d: away(P, e.at) - 110, draw: () => crack(g, P, e.at, 92, w, FIVE[e.col][3], e.tm) }); return; }
    if (u < 2.8) for (let i = 0; i < 7; i++) { const an = i * 0.9 + e.tm, d = -sign1(e.at[0]), p = add(e.at, [(cos(an) * 300 + d * 130) * u, sin(an) * 260 * u + 90 * u - 330 * u * u, (-260 - 260 * noise(i)) * u]); items.push(...faces(g, P, RSTONE()[(e.m + i) % 5], { at: p, R: turn(u * 5 + i, u * 3, i), scale: e.s * (0.3 + 0.25 * noise(i + 3)) }, B)); }
  }
  const sign1 = x => x < 0 ? -1 : 1;
  // A burst of coloured smoke with fire in its middle, for one boulder or one charge. size: how far it swells.
  function fireball(g, P, at, size, u, col, seed) {
    if (u <= 0 || u > 5.5) return; const q = P.proj(at); if (!q) return; const k = P.f / q[2] * size, pf = PUFFS()[col], em = EMBER(), a = 1 - rise(u, 2.2, 5.5), n = LITE ? 9 : 15, s = out(u / 1.1);
    for (let i = 0; i < n; i++) { const an = i * 2.4 + seed, r = k * s * (0.25 + 0.75 * sqrt((i + 0.5) / n)), y = -k * 0.25 * u; billow(g, pf[i % pf.length], q[0] + cos(an) * r, q[1] + sin(an) * r * 0.86 + y, k * (0.42 + 0.3 * noise(i + seed)) * (0.5 + 0.5 * s) * (1 + 0.1 * u), 0.9 * a, an + 0.2 * u); }
    if (u < 1.5) for (let i = 0; i < 5; i++) { const an = i * 1.26 + seed, r = k * 0.42 * s; billow(g, em[i % 2], q[0] + cos(an) * r, q[1] + sin(an) * r, k * 0.55 * s, 0.9 * (1 - rise(u, 0.35, 1.5)), an); }
  }
  // ==== The blast. Five charges go up in five colours, their heads draw together and three rings of dust close round them:
  // the biggest bang in the log has the shape of the smallest thing in it. No white, no flashes: colour that swells. ====
  const CC = [0, 1400, 640], RINGR = 860, JOIN = [136.5, 142.5], RT = [138.4, 139.4, 140.4], GONE = [151, 158.5];
  const SEAT = [[0, -30, -60], [-240, 130, 20], [240, 130, 20], [-180, -200, 40], [180, -200, 40]];
  function headOf(i, T) { const u = T - BLASTS[i], b = CHAT(i), h = [1720, 1340, 1420, 1080, 1130][i] * (1 - exp(-0.42 * u)) + 40 * sat(u), j = rise(T, ...JOIN), sway = 26 * sin(T * 0.5 + i * 2); return mid([b[0] * (1 + 0.1 * sat(u / 8)) + sway, h, b[2]], add(CC, SEAT[i]), j); }
  function column(items, g, P, T, i) {
    const u = T - BLASTS[i]; if (u <= 0) return; const b = CHAT(i), top = headOf(i, T), pf = PUFFS()[i], em = EMBER(), fadeS = 1 - rise(T, 139, 146), fadeH = 1 - rise(T, ...GONE), N = LITE ? 13 : 22, M = LITE ? 12 : 20, j = rise(T, ...JOIN), k0 = out(u / 1.6);
    const puff1 = (p, r, a, pic, turn1) => { const s = P.proj(p); if (s && s[2] > 60 && a > 0.01) items.push({ d: s[2], draw: () => billow(g, pic, s[0], s[1], r * P.f / s[2], a, turn1) }); };
    if (fadeS > 0.01) for (let n = 0; n < N; n++) { const f = frac(n / N + T * 0.024 + 0.04 * noise(n + i)), w = (128 + 70 * noise(n + i * 9)) * (0.72 + 0.6 * f + 0.3 * (1 - sat(f * 6))) * k0 * sat(f * 14) * sat((1 - f) * 12), y = lerp(30, top[1], f), x = lerp(b[0], top[0], f ** 1.5) + 40 * sin(f * 7 + T * 0.55 + i * 1.7) * f; if (y < top[1]) puff1([x, y, lerp(b[2], top[2], f) + 30 * (noise(n + i) - 0.5)], w, 0.92 * fadeS, pf[n % pf.length], n * 1.7 + T * 0.12 * (n % 2 ? 1 : -1)); }
    for (let n = 0; n < M; n++) { const a = n * 2.4 + 0.22 * T * (i % 2 ? 1 : -1), ro = sqrt((n + 0.5) / M), R1 = lerp(300, 270, j) * k0 * (0.55 + 0.45 * sat(u / 5)), roll = 0.5 + 0.5 * sin(T * 0.7 + n), p = add(top, [cos(a) * ro * R1, sin(a) * ro * R1 * 0.74 + 22 * roll, -50 * (1 - ro) + 24 * sin(n)]); puff1(p, (160 + 70 * noise(n + i * 5)) * k0 * (0.7 + 0.3 * sat(u / 5)), 0.94 * fadeH, pf[(n + 1) % pf.length], n + T * 0.1); }
    if (u < 3.4) for (let n = 0; n < (LITE ? 7 : 11); n++) { const a = n * 2.4, r = 170 * out(u / 0.8) * sqrt(n / 11); puff1([b[0] + cos(a) * r, 40 + abs(sin(a)) * r * 1.1 + 70 * u * noise(n), b[2] - 30], (110 + 60 * noise(n)) * out(u / 0.5), 0.95 * (1 - rise(u, 0.9, 3.2)), em[n % 2], n); }
    if (u < 4.2) items.push({ d: away(P, b) - 160, draw: () => lay(g, () => { const s = P.proj([b[0], 120, b[2]]); if (s) glow(g, s[0], s[1], 560 * out(u / 1.2) * P.f / s[2], i === 1 ? '#cfc0ff' : FIVE[i][3], 0.5 * rise(u, 0, 0.7) * (1 - rise(u, 1.4, 4.2))); for (let n = 0; n < some(30, 0.6); n++) { const an = noise(n + i * 40) * tau, v = 170 + 420 * noise(n + 3), T1 = 1.6 + 2.4 * noise(n + 8); if (u > T1) continue; const pos = w => [b[0] + cos(an) * v * 0.55 * w, 30 + (v * 1.5 + 160) * w - 190 * w * w, b[2] + sin(an) * v * 0.4 * w], A = P.proj(pos(u)), Z = P.proj(pos(max(0, u - 0.14))); if (A && Z && pos(u)[1] > 0) line(g, [[Z[0], Z[1]], [A[0], A[1]]], rgba(n % 3 ? light(FIVE[i][3], 0.3) : '#fff2c0', 1 - u / T1), max(1, 9 * P.f / A[2])); } }) });
  }
  // The rings: dust thrown outward and caught in the key's three orbits. A spark draws each one, then keeps going round.
  function rings(back, front, g, P, T) {
    const a0 = 1 - rise(T, GONE[0] + 1, GONE[1]); if (T < RT[0] || a0 <= 0) return; const D = EMBER(), D2 = DUST(), n = LITE ? 40 : 64, spin1 = 0.09 * sin((T - 144) * 0.22), sl = sqrt(1 - 0.32 * 0.32), wide = 1 + 0.12 * rise(T, GONE[0], GONE[1]);
    const pt = (i, an, r = RINGR) => { const x = cos(an) * r * wide, y = sin(an) * 0.32 * r * wide, z = sin(an) * sl * r * 0.62, b = i * PI / 3 + spin1; return add(CC, [x * cos(b) - y * sin(b), x * sin(b) + y * cos(b), -z]); };
    for (let i = 0; i < 3; i++) { const u = T - RT[i]; if (u <= 0) continue; const w = tau * out(u / 3.2) ** 0.9, st = [0, 2.1, 4.2][i], hd = st + w + 0.42 * max(0, u - 3.2);
      for (let k = 0; k < n; k++) { const f = k / n * tau; if (f > w) continue; const an = st + f, p = pt(i, an + 0.02 * u, RINGR + 16 * (noise(k + i * 50) - 0.5)), s = P.proj(p); if (!s) continue; const age = sat((w - f) * 2.2), r = (46 + 26 * noise(k + i * 9)) * (0.5 + 0.5 * age) * wide * P.f / s[2]; (p[2] > CC[2] ? back : front).push({ d: s[2], draw: () => { billow(g, k % 3 ? D[k % 2] : D2[k % 3], s[0], s[1], r, 0.8 * a0, k * 1.3 + T * 0.2); } }); }
      // Fine incandescent fragments ride the same arcs as the large dust
      // puffs. Split at the depth of the nucleus to preserve the crossing.
      const sparks = [[], []], fleckCount = some(158);
      for (let j = 0; j < fleckCount; j++) {
        const k = j * 7 + i * 73, f = j * tau / fleckCount;
        if (f > w) break;
        const age = rise(w - f, 0, 0.3), an = st + f + 0.056 * u;
        const r = RINGR + (noise(k + 2) - 0.5) * (112 + 210 * noise(k)) * age;
        const p = pt(i, an, r), s = P.proj(p), t = P.proj(pt(i, an + 0.006 + 0.024 * noise(k + 1), r));
        if (s && t) sparks[+(p[2] <= CC[2])].push([s, t]);
      }
      sparks.forEach((set, h) => (h ? front : back).push({ d: h ? 0 : 9e4, draw() {
        g.beginPath();
        for (const [a, b] of set) { g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); }
        g.strokeStyle = rgba('#fff2b3', a0 * 0.82); g.lineWidth = 1.8; g.stroke();
      } }));
      // Join the projected segments right up to the crossing. The back
      // thread sits above its own smoke, but still behind the five heads.
      let path = [], frontHalf;
      const trace = (q, near) => {
        if (q.length < 2) return;
        (near ? front : back).push({ d: near ? 1 : 2, draw() {
          line(g, q, rgba('#9e321d', 0.76 * a0), 13);
          lay(g, () => {
            line(g, q, rgba('#ff9a3c', 0.56 * a0), 20);
            line(g, q, rgba('#ffe6b0', 0.94 * a0), near ? 5.5 : 3.8);
          });
        } });
      };
      for (let k = 0; k <= 84; k++) {
        const p = pt(i, st + w * k / 84), s = P.proj(p);
        if (!s) { trace(path, frontHalf); path = []; continue; }
        const near = p[2] <= CC[2];
        path.push([s[0], s[1]]);
        if (near !== frontHalf) { trace(path, frontHalf); path = [path[path.length - 1]]; }
        frontHalf = near;
      }
      trace(path, frontHalf);
      const p = pt(i, hd), s = P.proj(p); if (s) (p[2] > CC[2] ? back : front).push({ d: s[2] - 30, draw: () => { const r = 46 * P.f / s[2]; lay(g, () => { for (let k = 1; k < 9; k++) { const z = P.proj(pt(i, hd - 0.05 * k)); if (z) glow(g, z[0], z[1], r * (2.2 - 0.18 * k), orange, 0.32 * a0 * (1 - k / 9)); } glow(g, s[0], s[1], r * 3, '#ffd08a', 0.7 * a0); }); dab(g, bead('#ffb45c'), s[0], s[1], r, a0); } });
    }
  }
  function blast(g, P, T, B) {
    if (T < BLASTS[0]) return; const back = [], front = [], mid1 = []; for (let i = 0; i < 5; i++) column(mid1, g, P, T, i); rings(back, front, g, P, T); paint(back);
    const q = P.proj(CC); if (q && T > JOIN[0]) lay(g, () => glow(g, q[0], q[1], 1100 * P.f / q[2], '#ffb878', 0.34 * hold(T, 138, 142, ...GONE)));
    paint(mid1);
    if (q) {
      const r = RINGR * P.f / q[2], a = hold(T, 135, 142, ...GONE);
      // Light leaks through the gaps in the five-colour nucleus.
      const core = P.proj(headOf(0, T));
      if (core && a > 0) lay(g, () => {
        glow(g, core[0], core[1], 0.53 * r, '#ff6e22', 0.89 * a);
        glow(g, core[0], core[1], 0.24 * r, '#ffe668', 0.75 * a);
      });
    }
    paint(front);
  }
  // Thrown clear: the beast tumbles over the quarry, tail going round, and comes down behind the cliffs with a puff.
  const flyAt = u => [CHX[4] - 60 - 165 * u, 120 + 545 * u - 62 * u * u, 190 + 19 * u * u];
  function tossed(items, g, P, B, T) {
    const u = T - BLASTS[4] - 0.25; if (u <= 0 || u > 9.4) return; const p = flyAt(u), a = u * 2.3 + 1, k = 0.42 * sat(u * 5 + 0.3);
    if (u < 8.6) { const D1 = [sin(a), cos(a), 0.15], S1 = [cos(a), -sin(a), 0]; const path = s => add(add(p, D1, s + 110 * k), S1, 46 * k * sin(s / (95 * k) + u * 4)); const it = []; beast(it, g, P, B, { path, s: 0, spin: u * 14, lids: 0.02, eye: [sin(u * 9), cos(u * 9)], wag: 13, k, hands: [add(p, [-150 * k + 30 * sin(u * 11), 170 * k, -60 * k]), add(p, [150 * k, 160 * k + 40 * cos(u * 12), -60 * k])] }, T); const d = away(P, p); it.forEach(f => { f.d = d + (f.d - d) * 0.2; }); items.push(...it); for (let i = 1; i < 12; i++) { const w = u - i * 0.11; if (w > 0) { const q = P.proj(flyAt(w)); if (q) items.push({ d: q[2] + 90, draw: () => billow(g, DUST()[i % 3], q[0], q[1], (24 + 7 * i) * P.f / q[2], 0.5 * (1 - i / 12), i) }); } } }
  }
  // Just under the sole: the tip of the drill, tapping, and one eye on a stalk that looks up and understands.
  const noseTip = lazy(() => beastM().nose), stalkM = lazy(() => { const br = mats.metal('#d39a45', { metal: 0.5 }); return { pipe: join(tube0([[0, -9, 0], [0, 0, 0]], 0.75, 6, br), lathe0([[1.2, -9], [1.2, -8.2], [0.8, -7.8]], 8, br)), cup: lathe0([[0, -1.8], [1.9, -1.4], [2.3, 0.4], [1.95, 1]], 12, br) }; });
  function peep(items, g, P, B, T, Rb) {
    if (T < 111 || T > HIT + 0.05) return; const J = Rb.J.footL, sole = J.at[1] - 29.6 - GAP, tap = abs(sin(T * 7.5)) * hold(T, 114.6, 114.8, 115.4, 115.6), y = lerp(-1, sole - 0.6, rise(T, 112.4, 114.2)) - 1 + 0.9 * tap - 5 * rise(T, 116.2, 116.55); const M = beastM();
    items.push(...faces(g, P, above(noseTip(), max(0, (1.2 - (y - 216 * 0.115)) / 0.115)), { at: [FOOT[0] + 4, y - 216 * 0.115, -9.5], R: turn(0, -T * 8 * (1 - rise(T, 114.3, 114.6)), 0), scale: 0.115 }, B));
    const up = rise(T, 112.9, 113.6) * (1 - rise(T, 116.25, 116.5)), h = 8.6 * back1(up), at = [FOOT[0] - 13, h - 1.2, -25], yaw = -0.9 * hold(T, 113.6, 113.9, 114.1, 114.4) + 0.8 * hold(T, 114.4, 114.7, 114.9, 115.2), nod = -0.85 * rise(T, 115.2, 115.6), sh = 0.25 * sin(T * 40) * rise(T, 115.8, 116), Rk = mul(turn(0, yaw, 0), turn(nod - PI / 2 * 0, 0, 0)), Re = mul(Rk, turn(-PI / 2, 0, 0)), on = v => add(add(at, [sh, 0, 0]), app(Rk, v));
    if (up > 0.02) { const L = stalkM(), it = [], lids = 0.55 - 0.55 * rise(T, 115.3, 115.7), wide = 1 + 0.3 * rise(T, 115.6, 115.8); items.push(...faces(g, P, L.pipe, { at: add(at, [sh * 0.5, -0.8, 0]) }, B)); it.push(...faces(g, P, L.cup, { at: at, R: Re, scale: wide }, B)); const d = away(P, at); it.push(...faces(g, P, M.lens, { at: on([0, 0, -0.9]), R: Re, scale: 0.086 * wide }, B).map(f => { f.d -= 1.4; return f; }), ...faces(g, P, M.pupil, { at: on([0.4 * sin(T * 3) * (1 - rise(T, 115, 115.3)), 0.3, -1.5 * wide]), R: Re, scale: 0.09 }, B).map(f => { f.d -= 2.2; return f; }), ...(true ? faces(g, P, M.lid, { at: on([0, 3.6 - 3.2 * lids, -0.9 + 2.6 * (1 - lids)]), R: mul(Re, turn(0.35, 0, 0)), scale: 0.088 }, B).map(f => { f.d -= 3; return f; }) : [])); items.push(...it, { d: d - 4, draw: () => lay(g, () => spot(g, P, on([0, 0, -1.6]), 5.5, '#ffe08a', 0.3)) }); }
  }
  // The last one. It sits in the print of the sole, where the plate stood, and goes on turning.
  const LAST = [77, 5.6, 5];
  function survivor(g, P, T) {
    if (T < LIFTB) return; const a = rise(T, LIFTB + 0.2, LIFTB + 1.6), z = rise(T, 163.4, 166.6), hop = 1.3 * hold(T, 166.9, 167.15, 167.2, 167.6); lay(g, () => { for (let i = 0; i < 5; i++) spot(g, P, [77 + 26 * cos(i * 1.257 + 0.3 * T), -2, 5 + 9 * sin(i * 1.257 + 0.3 * T)], 26, FIVE[i][3], 0.13 * a); spot(g, P, LAST, 20, orange, 0.4 * a); });
    blot(g, P, LAST[0], -3.6, LAST[2], 6.7, a * 0.56);
    lay(g, () => {
      const p = P.proj(LAST);
      if (p) glow(g, p[0], p[1], 11 * P.f / p[2], '#f95911', 0.42 * a);
    });
    atom(g, P, add(LAST, [0, 0.3 * sin(T * 1.6) + hop, 0]), { R: 5.4, rot: facing(P, LAST, 0.5 * (1 - z), 0.7 * (1 - z) * sin(T * 0.5), T * 0.35 * (1 - z)), t: T, a, n: 14, squash: 0.35 * hold(T, 166.6, 166.8, 166.85, 167) });
  }
  // Coloured dust that comes down for a long time after. Q units, round the camera.
  function powder(g, P, T) { const a = rise(T, 146, 150); if (a <= 0) return; for (let i = 0; i < some(90, 0.65); i++) { const f = frac(noise(i + 3) - T * 0.035 * (0.6 + noise(i))), d = 40 + 620 * noise(i * 7) ** 1.5, an = P.yaw + (noise(i * 3) - 0.5) * 1.5, p = [P.pos[0] + sin(an) * d + 8 * sin(T * 0.8 + i), max(0.5, P.pos[1] + d * (1.1 * f - 0.45)), P.pos[2] + cos(an) * d], s = P.proj(p); if (!s) continue; disc(g, s[0], s[1], clamp(1.6 * P.f / s[2], 0.8, 5), rgba(FIVE[i % 5][i % 2 ? 1 : 3], 0.75 * a * sin(PI * f))); } }
  // ---- The scale: a brass tape at the top of the picture, so it is always clear how big we are. A step is ten times smaller. ----
  const SIZES = ['1 m', '10 cm', '1 cm', '1 mm', '0.1 mm', '10 µm', '1 µm', '100 nm', '10 nm', '1 nm', '0.1 nm'], deepAt = route([[19.4, [0]], [21.4, [0.5]], [24, [1.6]], [30, [2.1]], [32.4, [3]], [38.6, [3.6]], [41.6, [8.6]], [46.5, [9.4]], [50, [10]], [54, [10]]]), upAt1 = route([[61.4, [10]], [71, [10]], [79.4, [9.2]], [82, [3.5]], [89, [3]], [92, [2.1]], [99.5, [1.7]], [102, [0.4]], [104, [0]]]);
  // The brass tape is a sliding scale under a fixed glass cursor. The
  // bearings and screws sit outside the reading window, even in portrait.
  function housing(g, w, h) {
    const width = w + 17, height = h + 12;
    g.fillStyle = '#1f1927be'; g.beginPath(); g.roundRect(-width - 2, 5 - height, 2 * width + 4, 2 * height + 2, 16); g.fill();
    g.fillStyle = fade(g, 0, -height, 0, height, '#ffed99', '#d78c35', '#783617', '#b4732c', '#623317');
    g.beginPath(); g.roundRect(-width, -height, 2 * width, 2 * height, 15); g.fill();
    g.fillStyle = '#331e1b'; g.fillRect(-w - 3, -h - 4, 2 * w + 6, 2 * h + 8);
    for (const s of sides) {
      screw(g, s * (w + 9), -h + 3, 5); screw(g, s * (w + 9), h - 3, 5);
      for (let j = -2; j <= 2; j++) line(g, [[s * (w + 5), j * 6], [s * (w + 11), j * 6]], '#613120', 2);
    }
  }
  function tape(g, T, X, Y) {
    const a = T < 58 ? hold(T, 19.6, 20.6, 53.6, 54) : hold(T, 61.4, 62.2, 110.4, 111.4); if (a <= 0.01) return; const e = max(0, T < 58 ? deepAt(T)[0] : upAt1(T)[0]), W = min(430, X * 0.86), y = -Y + (Y > X ? 118 : 74), h = 37, st = 196; g.save(); g.globalAlpha *= a; g.translate(0, y);
    housing(g, W, h); g.beginPath(); g.rect(-W, -h, 2 * W, 2 * h); g.fillStyle = fade(g, 0, -h, 0, h, '#e9dcb8', '#fff6dc', '#d8c69a'); g.fill(); g.clip();
    for (let i = -1; i <= 11; i++) for (let k = 0; k < 10; k++) { const x = (i + (k ? Math.log10(k) + (k === 1 ? 0 : 0) : 0) - e) * st; if (abs(x) > W + 90 || (k === 1)) continue; g.fillStyle = k ? '#8a6a48' : '#4a2f1c'; g.fillRect(x - (k ? 1 : 2), -h, k ? 2 : 4, k ? (k === 5 ? 19 : 12) : 24); if (!k && SIZES[i]) { g.font = '800 35px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = '#3a2416'; g.fillText(SIZES[i], x, h - 6); } }
    for (const s of sides) {
      const x = s * 80;
      g.fillStyle = fade(g, x - 5, 0, x + 5, 0, '#49221950', '#fffff9ac', '#fffef300');
      g.fillRect(x - 5, -h, 10, h * 2);
    }
    g.fillStyle = fade(g, -W, 0, W, 0, 'rgba(60,34,14,.55)', 'rgba(60,34,14,0)', 'rgba(60,34,14,.55)'); g.fillRect(-W, -h, 2 * W, 2 * h); g.restore(); g.save(); g.globalAlpha *= a; g.translate(0, y); poly(g, [[-13, -h - 14], [13, -h - 14], [0, -h + 14]], '#d8342c', '#5a120e', 2); g.fillStyle = 'rgba(216,52,44,.8)'; g.fillRect(-1.5, -h + 10, 3, 2 * h - 12);
    line(g, [[-12, -h - 13], [12, -h - 13]], '#ffdf8d', 2.5);
    poly(g, [[-10, h + 10], [10, h + 10], [0, h - 1]], '#d8342c', '#5a120e', 2); g.restore();
  }
  // ---- The film: which world we are in, where the camera is, and how one size opens into the next. ----
  const camQ = route([[0, [-84, 64, -404, -88, 58, -330]], [2.6, [-80, 66, -398, -88, 60, -330]], [4.4, [-76, 60, -384, -88, 53, -330]], [7, [-104, 58, -388, -88, 47, -326]], [9, [-70, 70, -470, -40, 110, -140]], [11.2, [28, 40, -540, 0, 210, 0]], [14.6, [50, 22, -420, 24, 230, 0]], [16.4, [60, 18, -340, 40, 200, 0]], [17.6, [84, 13, -205, 74, 80, 0]], [STOP, [86, 7, -118, 77, 28, 0]], [20.6, [84, 5.2, -92, 77, 20, 0]], [22.8, [80, 2.4, -40, 77, 4.4, 0]],
    [111, [70, 5, -56, 75, 4, 0]], [113, [66, 6.4, -62, 73, 13, -8]], [115.6, [65, 6, -54, 72, 11, -8]], [HIT, [62, 9, -90, 77, 14, 0]], [117.6, [70, 24, -140, 74, 34, 0]], [119.2, [98, 24, -118, 78, 30, 0]], [120.5, [92, 20, -104, 78, 28, 0]], [121.3, [-52, 22, -116, -76, 30, 0]], [121.9, [-50, 22, -118, -74, 34, 0]], [123.4, [-10, 24, -350, 0, 215, 0]], [125, [-10, 26, -450, 0, 250, 60]], [128.4, [70, 26, -450, 0, 430, 200]], [131.6, [100, 20, -400, 0, 640, 300]], [135, [90, 26, -470, 0, 880, 500]], [141, [20, 36, -620, 0, 1040, 500]], [149, [40, 60, -640, 0, 1060, 500]], [153.4, [70, 80, -560, 10, 420, 160]], [157.4, [110, 80, -280, 66, 50, 0]], [160.2, [100, 72, -120, 78, 4, 2]], [163, [84, 42, -26, 77, 0, 5]], [166.6, [78, 26, -9, 77, 2, 5]], [END, [77, 20, -5, 77, 3.4, 5]]]);
  const HITS = [HIT, LOCKS[0], LOCKS[1], ...BLASTS];
  function shotQ(b, c, T, X, Y, o) {
    let v = camQ(T), j = 0; HITS.forEach((h, i) => { j += thud(T, h, i ? 0.55 : 1.1) * (i ? i > 2 ? 0.5 : 0.25 : 1); }); if (j) { v = v.slice(); const k = max(1.2, away({ pos: v }, v.slice(3)) * 0.02) * 1.6; v[1] += j * k; v[4] += j * k * 0.6; }
    v = v.slice(); v[1] = max(1.6, v[1]); if (X > Y && T > 9 && T < 17) for (const i of [0, 2]) v[i] = lerp(v[i], 2 * v[i] - v[i + 3], 0.22 * hold(T, 9, 11, 16, 17));
    const wide = X > Y ? hold(T, 124, 130, 151, 156) : 0; // a low window sees the whole blast through a wider lens
    if (wide) v[4] = lerp(v[4], v[4] * 0.78, wide);
    const P = aim(v.slice(0, 3), v.slice(3), 0, { f: 700 - 180 * wide, near: 1.5 }), q = quarry(b, c, T, P, X, Y, o.from, items => { const B = q1.B; peep(items, b, P, B, T, q1.Rb); tossed(items, b, P, B, T); });
    dustQ(b, P, T); LOCKS.forEach((t, i) => { for (const d of sides) bang(b, P, [(i ? -78 : 78) + d * 17, 40, -14], 7, T - t - 0.12, orange, i * 9 + d + 4, { sparks: 22, ring: false }); }); survivor(b, P, T); powder(b, P, T); return P;
  }
  // [world, from, to]; where two overlap the later one comes up through the earlier.
  const SHOTS = [['Q', -1, 22.8], ['P', 21.6, 32], ['S', 30.8, 41], ['C', 39.8, 54.6], ['R', 54, 62.2], ['C', 61.4, 81.2], ['S', 80, 91.4], ['P', 90.4, 102.2], ['R', 101.4, 112.4], ['Q', 111.6, 200]];
  const DRAW = { Q: shotQ, P: shotP, S: shotS, C: shotC, R: typeof shotR === 'undefined' ? shotC : shotR };
  function frameAt(b, c, T, X, Y, o = {}) {
    seen = { x0: -X - 10, y0: -Y - 10, x1: X + 10, y1: Y + 10, fine: 16, px: b.canvas ? b.canvas.width / (2 * X) : 1 };
    const on = SHOTS.filter(s => T >= s[1] && T < s[2]); on.forEach((s, i) => { const g = i ? c : b; g.save(); DRAW[s[0]](g, g, T, X, Y, o); g.restore(); if (i) { const a = rise(T, s[1], on[0][2]); if (a < 0.999) thin(g, a, X, Y); } }); tape(c, T, X, Y);
  }
  const LATER = [soleM, prismWall, jewels, floorP, PEBM, PEBS, GRIT, antM, GRAINM, GRAINS, floorS, shellM, antFoot, LAT, caveM, RUB, RSTONE, gemsM, fossilM, beastM, cornM, husk, geoM, PUFFS, EMBER, stalkM];
  // ---- The page. A frame that throws is skipped, not the act; the canvases keep their scale. ----
  function play(stage, ms, t0, frame, end) {
    let told = false; return stage.shoot(ms, (b, c, t) => { const T = t0 + t; b.save(); c.save(); try { frame(b, c, T); } catch (e) { for (const x of [b, c]) { for (let i = 0; i < 64; i++) x.restore(); x.save(); } if (!told) { told = true; root.console?.warn?.('Dynaman: skipped a frame', T.toFixed(2), e); } return; } b.restore(); c.restore(); root.SentaiKeyTurnKit.canvas.cover(T > 1.1 && T < END - 1.6); }, end);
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
  const FIRST = [keyArt, keyMesh, cliffs, floorM, ROCKM, STONES, plantM, boxM, bulbM, slabM, chargeM, look, bot, frameM, frameR, clawM, clawR, CLOUD, DUST];
  const READY = [...FIRST, ...LATER, PUFFS, EMBER];
  let done1 = 0; const prepare = () => { if (done1 < READY.length) { const f = READY[done1++]; try { f(); } catch { /* it is made again where it is used */ } } };
  async function charge({ rotor }) {
    while (done1 < FIRST.length) prepare();
    const st = theatre(), { X, Y, k } = st, r = rotor.getBoundingClientRect(), from = { x: (r.left + r.width / 2) / k - X, y: (r.top + r.height / 2) / k - Y, w: r.width / k }; let last;
    await play(st, ACT2 * 1000, 0, (b, c, T) => { last = [b, c]; if (T > 1.2) prepare(); frameAt(b, c, T, X, Y, { from }); veil(b, c, T, X, Y); }).finished;
    if (last) keep(...last);
  }
  function trail({ pieces, duration }) {
    const st = theatre(), { X, Y } = st; for (const p of pieces) p.style.visibility = 'hidden'; let first = true, last;
    const job = play(st, duration, ACT2, (b, c, T) => { last = [b, c]; if (first) { first = false; release(); } prepare(); frameAt(b, c, T, X, Y); }, () => { for (const p of pieces) p.style.visibility = ''; });
    return () => { if (last) try { keep(...last); } catch { /* the stage has already gone */ } job.stop(); };
  }
  async function arrive() {
    const st = theatre(), { X, Y } = st; let first = true;
    await play(st, (END - ACT3) * 1000, ACT3, (b, c, T) => { if (first) { first = false; release(); } prepare(); frameAt(b, c, T, X, Y); veil(b, c, T, X, Y); }).finished;
  }
  const flight = { duration: (ACT3 - ACT2) * 1000, wake: false, trail, land: arrive };
  themes.dynaman = {
    models: LITE ? 'light' : 'full',
    bench: { covers: true, moments: [5, 14, 19, 28, 36, 46, 52, 60, 72, 85, 96, 106, 117, 131, 145, 164], ready: () => { while (done1 < READY.length) prepare(); } },
    get charge() { return reduced() ? undefined : charge; },
    get flight() { return reduced() ? undefined : flight; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
