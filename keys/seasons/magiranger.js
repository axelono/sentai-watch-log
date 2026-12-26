// Magiranger (2005) · The Quarrel. Rebuilt by Claude on the modelled kit (2026-12-25), from the plan agreed with Axel on
// 2026-12-20: "magic has to be the focus". A spell is something you say. The season key opens a spell book in a family's
// attic, the runes leave the page and call up a mask that has no voice. Outside, five elements make a circle each round it,
// like five brothers and sisters round one table: they quarrel, come apart, and hold only when each helps the next. The five
// swing into one circle, the giant gets its face from the middle of it, and says the last word.
// One clock T runs through the three acts. Attic: centimetres, the window toward +z. Valley: 4.6 units to one of the robot's.
(function (root) {
  'use strict';
  const { themes, pageLayer, svgEl, lerp, clamp, mix: tint } = root.SentaiKeyTurnKit;
  const { tau, rise, noise, line, poly, disc, fade, glow, theatre, frac, rgba, light, deep, space, model } = root.SentaiKeyTurnKit.canvas;
  const { aim, farPoint, face: flat, seg } = space;
  const { mats, lamps, lathe: lathe0, ball: ball0, tube: tube0, plate: plate0, block: block0, join, move, texture, faces: facesOf, paint, robotRig, robotLook, robot, turn, beams, vec, drawing, sheet, slab } = model;
  const { sin, cos, PI, min, max, floor, hypot, abs, atan2, pow, sqrt, round } = Math;
  const { add, sub, dot, cross, norm, mix: mid, app, mul } = vec;
  const white = '#ffffff', black = '#000000', sides = [-1, 1], magenta = '#d0408a', gold = '#f1bf68', cream = '#fff3d8', night = '#120a24';
  // Fire, thunder, water, wind, earth: one for each of the five.
  const RED = '#ff5a30', YELLOW = '#ffd84a', BLUE = '#4a9cff', PINK = '#ff86cc', GREEN = '#54d684';
  const ACT2 = 52, ACT3 = 116, END = 168;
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
  // A thud: starts at once, dies away.
  const thud = (T, at, d = 0.7) => T < at || T > at + d ? 0 : (1 - (T - at) / d) ** 2 * sin((T - at) * 42);

  // ---- Runes. A sign is a few strokes in a box from -1 to 1; it can lie in any plane of the world. ----
  const GLYPHS = [
    [[[-0.4, -0.8], [0, 0.8], [0.4, -0.8]]], [[[-0.5, 0.8], [-0.5, -0.8], [0.4, -0.2], [-0.5, 0.2]]], [[[0, -0.9], [0, 0.9]], [[-0.5, -0.3], [0.5, 0.3]]], [[[-0.5, -0.8], [0.5, -0.8], [-0.5, 0.8], [0.5, 0.8]]],
    [[[-0.5, 0], [0, -0.8], [0.5, 0], [0, 0.8], [-0.5, 0]]], [[[-0.4, 0.8], [-0.4, -0.8], [0.4, 0.8], [0.4, -0.8]]], [[[-0.5, -0.8], [0, -0.2], [0.5, -0.8]], [[0, -0.2], [0, 0.8]]], [[[0.4, -0.8], [-0.4, 0], [0.4, 0.8]], [[-0.1, -0.2], [0.5, -0.2]]]
  ];
  // The last word: a flame in a ring, the key's own mark.
  const WORD = [[[0, 1], [-0.42, 0.4], [-0.5, -0.1], [-0.28, -0.6], [0, -0.72], [0.28, -0.6], [0.5, -0.1], [0.3, 0.3], [0.12, 0.02], [0, 1]], [[0, 0.1], [-0.16, -0.3], [0, -0.5], [0.16, -0.3], [0, 0.1]]];
  // One sign at p, its axes U and V already scaled. ink: colour; w: stroke width in the world.
  function sign(c, P, g, p, U, V, col, w, a = 1, halo = 0) {
    if (a <= 0.01) return; const v0 = P.view(p); if (v0[2] < P.near + 8) return; const k = P.f / v0[2]; if (hypot(...U) * k < 0.8) return;
    for (const st of g) {
      const q = []; for (const [x, y] of st) { const s = P.proj([p[0] + U[0] * x + V[0] * y, p[1] + U[1] * x + V[1] * y, p[2] + U[2] * x + V[2] * y]); if (!s) return; q.push([s[0], s[1]]); }
      if (halo) line(c, q, rgba(halo, a * 0.34), max(1.5, w * k * 3.4)); line(c, q, rgba(col, a), max(0.6, w * k));
    }
  }
  // A ring on its plane (centre C, axes U and V of length 1) from angle a0 to a1, in one colour with a soft halo.
  function hoop(c, P, C, U, V, r, a0, a1, n, col, w, a = 1, halo = 0) {
    if (a <= 0.01) return; let run = [], z = 0; const flush = () => { if (run.length > 1) { const k = P.f / (z / run.length); if (halo) line(c, run, rgba(halo, a * 0.3), max(1.5, w * k * 4)); line(c, run, rgba(col, a), max(0.6, w * k)); } run = []; z = 0; };
    for (let i = 0; i <= n; i++) { const an = lerp(a0, a1, i / n), x = cos(an) * r, y = sin(an) * r, s = P.proj([C[0] + U[0] * x + V[0] * y, C[1] + U[1] * x + V[1] * y, C[2] + U[2] * x + V[2] * y]); if (s && s[2] > P.near + 6) { run.push([s[0], s[1]]); z += s[2]; } else flush(); }
    flush();
  }

  // ---- The season key: the spell flame on an eight-point star. y runs up from the tip of the blade, its front at -z. ----
  const KEYH = 545, outline = pts => pts.map(([x, y]) => [x - 120, KEYH - y]).reverse();
  const keyArt = lazy(() => drawing(root.SentaiKeys.renderKey('magiranger', 'after'), 480, 1090));
  // Its solid, part by part with real depth: the star is 32 deep, the collar 26, the blade 16; the star's inner field lies
  // sunk behind its rim and the flame stands out of it, so it is a key from every side and not a picture.
  const BOWZ = 16, BLADEZ = 8, FIELD = '#a3316f';
  const keyMesh = lazy(() => {
    const st = mats.metal('#d2d7dc', { metal: 0.5 }), brass = mats.metal('#eab845', { metal: 0.55 }), dark = mats.metal('#6d7478'), rose = mats.paint(FIELD), au = mats.metal('#f1bf68', { metal: 0.4 }), bev = LITE ? 0 : 2.4;
    const star = (r0, r1) => list(16, i => { const a = -PI / 2 + i * PI / 8, r = i % 2 ? r0 : r1; return [120 + r * cos(a), 128 + r * sin(a)]; });
    const flame = [[120, 70], [140, 98], [146, 122], [166, 108], [172, 140], [156, 170], [120, 182], [84, 170], [68, 140], [74, 108], [94, 122], [100, 98]];
    const bit = (x0, x1, y0, y1, z) => move(block0(x1 - x0, y1 - y0, 2 * z, brass, { bevel: 0 }), { at: [(x0 + x1) / 2 - 120, KEYH - y1, 0] }); // the blade: a shaft and its teeth
    const slabOf = (pts, z, m, b = 0) => move(plate0(outline(pts), 2 * z, m, { bevel: b, fan: true }), { at: [0, 0, -z] });
    return join(slabOf(star(82, 118), BOWZ, st, bev), slabOf(star(68, 98), BOWZ + 0.6, rose), slabOf(flame, BOWZ + 3, au), move(block0(56, 60, 26, st, { bevel: 0 }), { at: [0, 238, 0] }), move(block0(42, 44, 20, dark, { bevel: 0 }), { at: [0, 252, 0] }), bit(114, 158, 290, 536, BLADEZ), bit(96, 114, 290, 326, BLADEZ), ...[98, 90, 98, 90, 98].map((x, i) => bit(x, 114, 348 + 38 * i, 364 + 38 * i, BLADEZ)));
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

  // ---- The mask: the robot's face guard (part 26) by itself, about its own middle. ----
  const MASKAT = [0, 454, -16], maskMesh = lazy(() => { const M = move(robot([26]), { at: MASKAT.map(v => -v) }); return ['ivory', 'dark'].map(m => ({ V: M.V, F: M.F.filter(f => (f.m === 'dark') === (m === 'dark')) })); }); // the shell, and the slit let into its front
  const look = lazy(() => robotLook({ ivory: mats.paint('#f0e4c6', { spec: 0.7 }) }));
  // q: { at, R, s, eyes }. Two lights in the slit when it wakes.
  function maskFaces(c, P, q, B) {
    const [shell, slit] = maskMesh().map(M => faces(c, P, M, { at: q.at, R: q.R, scale: q.s }, B, { look: look() })), seenF = dot(app(q.R, [0, 0, -1]), sub(P.pos, q.at)) > 6 * q.s;
    if (!shell.length) return []; return [{ d: away(P, q.at) - (q.near || 0) * q.s, draw: () => { if (!seenF) paint(slit); paint(shell); if (seenF) { paint(slit); if (q.eyes > 0.01) eyes(c, P, q.at, q.R, q.s, q.eyes); } } }];
  }
  function eyes(c, P, at, R, s, a) {
    for (const d of sides) { const p = v => at3(at, R, s, [d * v[0], v[1], -7.4]), shut = 0.25 + 0.75 * a; flat(c, P, [[2.6, 6.2 - 1.6 * shut], [8.6, 6.4 - 1.2 * shut], [9.4, 6.4 + 2 * shut], [2.6, 6.2 + 0.6 * shut]].map(p), rgba('#ffe9a8', a)); lay(c, () => spot(c, P, p([6, 6.4]), 6 * s, '#ffb040', 0.45 * a)); }
  }

  // ---- The attic: ten walls, the round window in the front one, book cases, a round table for five. ----
  const TOP = 78, BOOKY = 92, PORTAL = 104, WALLH = 236, APEX = [0, 390, 0], WIN = [0, 150, 250], WR = 80;
  const PLAN = [[-125, 250], [125, 250], [232, 150], [272, 0], [232, -150], [120, -262], [-120, -262], [-232, -150], [-272, 0], [-232, 150]];
  const FIVE = [RED, YELLOW, BLUE, PINK, GREEN];
  const M1 = lazy(() => ({
    wood: mats.matte('#6a3f28', { spec: 0.1 }), dark: mats.matte('#4a2a20'), plaster: mats.matte('#8a6478'), beam: mats.matte('#553024'), cover: mats.cloth('#741c4a'), page: mats.matte('#cdb081'), brass: mats.metal('#e0a840', { metal: 0.5 }), hole: mats.matte('#120810'), iron: mats.metal('#4a4656', { metal: 0.3 }), wax: mats.matte('#f4e6cc'), straw: mats.matte('#c89a50'), sea: mats.paint('#3a6a9a')
  }));
  const tableM = lazy(() => { const m = M1(); return join(lathe([[0, TOP - 8], [92, TOP - 8], [96, TOP - 5], [96, TOP - 1], [94, TOP]], 32, m.wood, { hard: true }), lathe([[46, 0], [40, 7], [15, 14], [11, 40], [18, 62], [34, TOP - 8]], 14, m.dark)); });
  const topFace = lazy(() => list(LITE ? 24 : 40, i => { const a = i / (LITE ? 24 : 40) * tau; return [cos(a) * 94, TOP, sin(a) * 94]; }));
  const lowBook = lazy(() => { const m = M1(); return join(stand(63, 1.8, 82, m.cover, [31.5, TOP, 0]), stand(1.6, 13, 82, m.cover, [-0.6, TOP, 0])); });
  const pages = lazy(() => stand(58, 1, 77, M1().page, [30, 0, 0])); // one high: stretched to as many leaves as lie there
  const upBook = lazy(() => { const m = M1(), corner = (x, z) => stand(9, 0.8, 9, m.brass, [x, 1.8, z]); return join(stand(63, 1.8, 82, m.cover, [31.5, 0, 0]), corner(57, 35), corner(57, -35), corner(8, 35), corner(8, -35), move(lathe([[0, 1.8], [13, 1.8], [13, 3.4], [10.5, 4.2], [0, 4.2]], 18, m.brass, { hard: true }), { at: [31, 0, 0] })); });
  const slot = [[-4.4, -1.3], [4.4, -1.3], [4.4, 1.3], [-4.4, 1.3]];
  const claspM = lazy(() => join(stand(1.6, 12, 9, M1().brass, [0, 0, 0]), stand(8, 1.4, 9, M1().brass, [-4, 11, 0])));
  const mugM = lazy(() => FIVE.map(col => { const m = mats.paint(tint(col, '#ffffff', 0.12)); return join(lathe([[4.6, 0], [5.6, 1.4], [5.8, 10.5], [5, 10.5], [4.8, 8.4], [0, 8.4]], 14, m, { hard: true }), tube([[5.4, 9, 0], [9, 8.4, 0], [9.4, 4.6, 0], [5.4, 2.4, 0]], 0.9, 5, m)); }));
  const candleM = lazy(() => join(lathe([[7, 0], [7.5, 1.2], [2.4, 2], [2.4, 4], [3.6, 5]], 12, M1().brass), lathe([[2.3, 4.6], [2.3, 20], [0, 20.4]], 9, M1().wax)));
  const stoolM = lazy(() => FIVE.map(col => join(lathe([[0, 40], [20, 40], [21, 43], [20, 48], [0, 50]], 14, mats.cloth(deep(col, 0.25))), ...list(4, i => { const a = i * PI / 2 + 0.7; return rod([cos(a) * 19, 0, sin(a) * 19], [cos(a) * 12, 41, sin(a) * 12], 2, M1().dark, 4); }))));
  const STOOLS = [[-128, 58], [-70, 128], [66, 130], [130, 52], [-142, -30]];
  const cauldronM = lazy(() => join(lathe([[10, 8], [30, 16], [38, 34], [36, 52], [28, 60], [32, 64], [27, 64], [25, 56], [0, 56]], 16, M1().iron), ...list(3, i => { const a = i * tau / 3; return rod([cos(a) * 26, 0, sin(a) * 26], [cos(a) * 22, 16, sin(a) * 22], 3, M1().iron, 5); })));
  const broomM = lazy(() => join(rod([0, 34, 0], [0, 158, 0], 1.8, M1().wood, 6), lathe([[13, 0], [14, 8], [6, 30], [3, 38]], 9, M1().straw), lathe([[6.2, 27], [6.2, 31]], 9, M1().cover)));
  const globeM = lazy(() => join(lathe([[16, 0], [14, 5], [4, 9], [3, 34]], 10, M1().dark), move(ball(20, M1().sea, 14, 8), { at: [0, 58, 0] }), move(tube(list(13, i => { const a = -PI / 2 + i / 12 * PI; return [cos(a) * 23, sin(a) * 23, 0]; }), 1.2, 4, M1().brass), { at: [0, 58, 0] })));
  const pileM = lazy(() => list(3, k => join(...list([4, 2, 5][k], i => { const w = 26 - i * 1.4 - 3 * noise(i + k * 9), M = join(stand(w, 5.4, 34, mats.cloth(SPINES[(i * 3 + k * 2) % 8]), [0, 0, 0]), stand(w + 0.4, 3.6, 31, M1().page, [0.8, 0.9, 0])); return move(M, { at: [2 * noise(i * 3 + k), i * 5.4, 0], turn: [0, 0.9 * (noise(i * 5 + k) - 0.5), 0] }); }))));
  const trunkM = lazy(() => join(stand(74, 30, 42, M1().dark, [0, 0, 0]), move(lathe([[21, -37], [21, 37]], 14, M1().wood, { from: 0, to: PI }), { at: [0, 30, 0], turn: [0, 0, PI / 2] }), stand(76, 3, 44, M1().brass, [0, 28, 0])));
  // A book that flies: two halves on a hinge along z.
  const flyM = lazy(() => ['#a8385a', '#3a5a9a', '#3a7a5a', '#b0702c', '#6a4a9a'].map(col => sides.map(d => join(stand(15, 1, 24, mats.cloth(col), [d * 7.6, 0, 0]), stand(13.6, 2, 22, M1().page, [d * 7, 1, 0])))));
  // A book case, in three layers that are painted one after another: back and boards, books, frame.
  const SPINES = ['#8a2f4a', '#35568a', '#3a6a4e', '#a8743a', '#5d4488', '#b04a34', '#2f6a78', '#c0a068'];
  const caseM = lazy(() => list(4, k => {
    const m = M1(), W = 138, H = 206, quad = (a, b, c1, d, mt, n) => ({ V: [a, b, c1, d], F: [{ v: [0, 1, 2, 3], n, m: mt }] }), back = [quad([-W / 2, 0, 24], [W / 2, 0, 24], [W / 2, H, 24], [-W / 2, H, 24], m.dark, [0, 0, -1])], books = [], n = LITE ? 7 : 12;
    const LV = [8, 48, 88, 128, 168];
    for (const y of LV) back.push(quad([-W / 2, y, 0], [W / 2, y, 0], [W / 2, y, 24], [-W / 2, y, 24], m.wood, [0, 1, 0]));
    LV.forEach((y, j) => { let x = -W / 2 + 7; for (let i = 0; i < n && x < W / 2 - 16; i++) { const q = noise(k * 97 + j * 13 + i), w = (W - 26) / n * (0.7 + 0.5 * q), h = 24 + 10 * noise(k * 31 + j * 7 + i * 3), gap = noise(k * 11 + j * 29 + i * 5) > 0.88; if (!gap) { const M = stand(w * 0.94, h, 17, mats.cloth(SPINES[floor(noise(k * 7 + j * 3 + i * 17) * 8)]), [x + w / 2, y, 13]); books.push({ V: M.V, F: M.F.filter(f => f.n[2] < 0.5 && f.n[1] > -0.5) }); } x += w; } });
    const frame = join(stand(6, H, 26, m.wood, [-W / 2 + 3, 0, 12]), stand(6, H, 26, m.wood, [W / 2 - 3, 0, 12]), stand(W, 5, 28, m.wood, [0, H - 5, 11]), ...LV.map(y => ({ V: [[-W / 2, y - 4, -1], [W / 2, y - 4, -1], [W / 2, y, -1], [-W / 2, y, -1]], F: [{ v: [0, 1, 2, 3], n: [0, 0, -1], m: m.wood }] })));
    return { back: fixed(join(...back)), books: join(...books), frame };
  }));
  // Faces listed corner by corner for a front at -z come out the right way round for the painter.
  function fixed(M) { return { V: M.V, F: M.F.map(f => { let n = [0, 0, 0]; for (let i = 0; i < f.v.length; i++) { const a = M.V[f.v[i]], b = M.V[f.v[(i + 1) % f.v.length]]; n = [n[0] + (a[1] - b[1]) * (a[2] + b[2]), n[1] + (a[2] - b[2]) * (a[0] + b[0]), n[2] + (a[0] - b[0]) * (a[1] + b[1])]; } return dot([-n[0], -n[1], -n[2]], f.n) < 0 ? { ...f, v: [...f.v].reverse() } : f; }) }; }
  // Which walls have a case, and where: { at, R }.
  const CASES = lazy(() => [[1, 0], [2, 1], [8, 2], [7, 3]].map(([w, k]) => { const [x0, z0] = PLAN[w], [x1, z1] = PLAN[w + 1], n = norm([-(z1 - z0), 0, x1 - x0]), nin = dot(n, [x0, 0, z0]) > 0 ? mul3(n, -1) : n, m = [(x0 + x1) / 2 + nin[0] * 27, 0, (z0 + z1) / 2 + nin[2] * 27]; return { k, at: m, R: turn(0, atan2(-nin[0], -nin[2]), 0) }; }));
  const mul3 = (v, k) => [v[0] * k, v[1] * k, v[2] * k];

  // The runes: where each lies on the pages, and what it does later.
  const LINES = 8, PER = LITE ? 6 : 8, RUNES = lazy(() => { const o = []; for (const s of sides) for (let j = 0; j < LINES; j++) for (let i = 0; i < PER; i++) { if (s > 0 && j === LINES - 1) continue; o.push({ g: GLYPHS[floor(noise(i * 7 + j * 13 + s * 5) * 8)], x: s * 31 + (i - (PER - 1) / 2) * 46 / PER, z: 30 - j * 8.4, n: o.length }); } return o; });
  const RAISE = 15.4, CIRCLE = 27, OPEN = 30, UP = 31.4, WEIGHT = 37.2, MUTE = 40, GUST = 44;

  // What stands where at T.
  const LOCKY = TOP + 11.8 + 4.4; // the face of the lock: what is under it is inside the book
  const keyRoute = route([[3.2, [31, 122, 0]], [5, [31, 112, 0]], [6.6, [31, LOCKY - 21, 0]], [7, [31, LOCKY - 23, 0]], [9.3, [31, LOCKY - 23, 0]], [9.55, [31, LOCKY - 22, 0]], [10.05, [31, LOCKY + 5, 0]], [10.6, [28, 118, 0]], [13, [0, 122, 4]], [15, [0, 110, 0]], [26, [0, 112, 0]], [28.6, [0, 122, 0]], [31, [0, 184, 6]], [37, [0, 176, 10]], [40.6, [46, 150, -14]], [44, [50, 146, -14]], [46.4, [44, 150, 10]], [48.6, [26, 150, 160]], [50.2, [18, 154, 310]], [52, [16, 166, 560]]]);
  const maskRoute = route([[UP, [0, 66, 0]], [36.6, [0, 143, 0]], [37.3, [0, 138, 0]], [43, [0, 140, 0]], [45.4, [0, 146, 10]], [48.2, [0, 150, 150]], [49.6, [0, 150, 280]], [52, [-6, 172, 620]]]);
  function maskA(T) { const wob = hold(T, 37, 38, 43, 45), try1 = hold(T, MUTE - 0.9, MUTE - 0.1, MUTE + 0.1, MUTE + 1), sad = hold(T, MUTE + 1, MUTE + 2, 43.4, 44.4), p = maskRoute(T); return { at: add(p, [0, 2 * sin(T * 1.7) * wob + 3 * thud(T, WEIGHT) + 5 * try1 - 5 * sad, -8 * try1]), R: turn(-0.24 * try1 + 0.34 * sad, 0.5 * sin(T * 0.6 + 1.2) * wob + PI * 2 * (1 - rise(T, UP, 36.6)) + 0.4 * hold(T, 45, 46.5, 48, 50), 0.05 * sin(T * 1.1) * wob), s: 1.5, eyes: 0 }; }
  const quarter = T => -PI / 2 * rise(T, 7.25, 8.3) + PI / 2 * rise(T, 8.95, 9.5);
  function keyA(T, P, from) {
    const spin = -PI / 2 * rise(T, 27.4, 28.6) + PI / 2 * rise(T, 29.2, 30.6) + 0.25 * sin(T * 0.7) * hold(T, 13, 15, 26, 27), q = { at: add(keyRoute(T), [0, 1.6 * sin(T * 2.1) * rise(T, 11, 13), 0]), R: turn(0.9 * hold(T, 45.5, 47, 60, 61), quarter(T) + spin, 0.12 * sin(T * 1.3) * hold(T, 13, 15, 26, 27)), s: 0.11 }; if (T > 4 && T < 10.6) q.cut = max(0, (LOCKY - q.at[1]) / q.s);
    if (T < 3.6 && from) { // off the page, at the size it has there
      const u = rise(T, 0.5, 3.6), f = P.f, d0 = f * q.s * 240 / from.w, d1 = P.view(q.at)[2], d = lerp(d0, d1, u), at0 = sight(P, from.x, from.y + from.w * 545 / 480, d0), back = unsight(P); q.at = mid(at0, q.at, u); if (u < 1) q.R = mixR(back, q.R, u);
    }
    return q;
  }
  // From the stage back into the world, d in front of the camera; and the turn that faces the camera.
  const sight = (P, x, y, d) => { const X = x * d / P.f, Y = -y * d / P.f, cy = cos(P.yaw), sy = sin(P.yaw), cp = cos(P.pitch), sp = sin(P.pitch), z1 = d * cp - Y * sp, y1 = Y * cp + d * sp; return [P.pos[0] + X * cy + z1 * sy, P.pos[1] + y1, P.pos[2] - X * sy + z1 * cy]; };
  const unsight = P => turn(-P.pitch, P.yaw, 0);
  const mixR = (A, B, u) => { const x = [0, 1, 2].map(i => lerp(A[i * 3], B[i * 3], u)), y = norm([0, 1, 2].map(i => lerp(A[i * 3 + 1], B[i * 3 + 1], u))), z = norm(cross(x, y)), x1 = cross(y, z); return [x1[0], y[0], z[0], x1[1], y[1], z[1], x1[2], y[2], z[2]]; };

  const camA = route([[0, [14, 158, -196, 16, 128, 0]], [4, [20, 148, -170, 26, 112, 0]], [6.4, [36, 136, -116, 30, 104, 0]], [8.9, [54, 130, -86, 30, 100, 0]], [11.5, [10, 176, -150, 4, 98, 0]], [15.5, [-30, 178, -132, 0, 96, 2]], [21, [-96, 158, -156, 0, 122, 0]], [26.5, [-20, 172, -196, 0, 124, 0]], [30, [34, 186, -150, 0, 112, 0]], [34, [52, 160, -146, 0, 122, 0]], [37.2, [16, 138, -138, 0, 134, 0]], [40, [-8, 142, -118, 0, 138, 0]], [44, [-18, 152, -156, 0, 138, 20]], [47.4, [0, 154, -96, 0, 150, 200]], [50, [0, 152, 120, 0, 152, 420]], [52, [0, 152, 252, -2, 160, 560]]]);
  // How far things in the room float, and the bump when the mask's weight arrives.
  const float1 = (T, k) => { const up = rise(T, 16.5 + k * 1.2, 21 + k * 1.2), fall = go(T, WEIGHT, WEIGHT + 0.45) ** 2; return up * (1 - fall) + (T > WEIGHT + 0.45 ? 0.1 * abs(sin((T - WEIGHT - 0.45) * 8)) * max(0, 1 - (T - WEIGHT - 0.45) / 0.8) : 0); };
  const gloom = T => 1 - 0.0 * T, lamp1 = { flick: T => 0.92 + 0.08 * sin(T * 5.1) * sin(T * 3.3) };
  const CANDLES = [[-62, 34], [-44, 60], [66, 40]];
  function lightA(T, key) {
    const runes = rise(T, 16, 25), portal = hold(T, OPEN, UP, 40, 46), open = rise(T, GUST, GUST + 1.4), c1 = lamp1.flick(T) * (1 - rise(T, GUST + 0.2, GUST + 1));
    return lamps({ sun: { dir: [0.15, 0.5, 0.8], col: '#8fa4ff', power: 0.16 + 0.3 * open }, amb: 0.2, sky: '#a898e0', ground: '#7a4030', rim: '#c8b0ff', env: 0.7, points: [
      { at: [-52, 116, 44], col: '#ffb060', power: 1.05 * c1, reach: 130 }, { at: [66, 114, 36], col: '#ffa050', power: 0.8 * c1, reach: 90 },
      { at: [key.at[0], key.at[1] + 30, key.at[2] - 26], col: tint('#ffd8a0', '#ff8ad0', runes), power: 0.32 + 0.4 * runes - 0.3 * rise(T, 37, 41), reach: 100 }, { at: [0, PORTAL + 8, 0], col: '#d070ff', power: 0.8 * portal, reach: 90 }] });
  }

  // The window's two leaves of coloured glass: half stars that meet in the middle.
  const LEAF = lazy(() => { const cols = ['#d0408a', '#6a3ac0', '#f1bf68', '#3a6ad0', '#a0307a', '#4a2a90'], o = []; const ring1 = (r, a) => [cos(a) * r, sin(a) * r]; for (let i = 0; i < 16; i++) { const a = -PI / 2 + i * PI / 8, b = a + PI / 8, m = (a + b) / 2, s = cos(m) > 0 ? 1 : -1, r0 = i % 2 ? 42 : 60, r1 = i % 2 ? 60 : 42; o.push({ s, col: cols[2], p: [[0, 0], ring1(r0 * 0.5, a), ring1(r1 * 0.5, b)] }, { s, col: cols[i % 2 ? 0 : 4], p: [ring1(r0 * 0.5, a), ring1(r0, a), ring1(r1, b), ring1(r1 * 0.5, b)] }, { s, col: cols[i % 2 ? 1 : 3], p: [ring1(r0, a), ring1(WR, a), ring1(WR, m), ring1(WR, b), ring1(r1, b)] }); } return o; });
  function windowA(b, P, T, B, outside) {
    const open = rise(T, GUST, GUST + 0.8) * 1.0, hoopP = list(40, i => P.proj([WIN[0] + cos(i / 40 * tau) * WR, WIN[1] + sin(i / 40 * tau) * WR, WIN[2]]));
    if (hoopP.every(Boolean)) {
      b.save(); b.beginPath(); hoopP.forEach((q, i) => i ? b.lineTo(q[0], q[1]) : b.moveTo(q[0], q[1])); b.closePath(); b.clip();
      if (open > 0) outside(b); else { b.fillStyle = '#0c0818'; b.fillRect(-2400, -2400, 4800, 4800); }
      const shine1 = 0.55 + 0.1 * sin(T * 0.8), a = open * 1.72 + 0.05 * sin(T * 6) * open;
      for (const q of LEAF()) { const w = q.p.map(([x, y]) => { const u = WR - x * q.s; return [WIN[0] + q.s * (WR - u * cos(a)), WIN[1] + y, WIN[2] + u * sin(a)]; }); flat(b, P, w, tint(deep(q.col, 0.62), q.col, shine1 - 0.35 * open), '#1a0c18', max(1.4, 2.6 * P.f / P.view(WIN)[2])); }
      b.restore();
    } else if (P.pos[2] > 60) outside(b);
  }
  const frameM = lazy(() => join(tube(list(LITE ? 24 : 36, i => { const a = i / (LITE ? 24 : 36) * tau; return [WIN[0] + cos(a) * (WR + 6), WIN[1] + sin(a) * (WR + 6), WIN[2] - 2]; }), 9, 6, M1().wood, { closed: true })));
  function room(b, P, T, B, outside) {
    const m = M1();
    // The floor: boards, and a rug with the key's star.
    const fl = PLAN.map(([x, z]) => [x, 0, z]); flat(b, P, fl, q => { const n = P.view([P.pos[0] * 0.4, 0, P.pos[2] * 0.4]), cA = model.shine(m.wood, [0, 1, 0], [0, 0, -60], B), hex = v => '#' + v.map(x => round(unit(x) * 255).toString(16).padStart(2, '0')).join(''); const s = P.proj([0, 0, 0]) || [0, 0, 300], g = b.createRadialGradient(s[0], s[1], 0, s[0], s[1], max(200, 330 * P.f / max(60, s[2]))); g.addColorStop(0, hex(cA)); g.addColorStop(1, deep(hex(cA), 0.62)); return g; });
    for (let x = -260; x <= 260; x += LITE ? 40 : 26) seg(b, P, [x, 0.2, -262], [x, 0.2, 250], 'rgba(20,8,12,0.42)', 1.6);
    const rug = (r0, r1, n, col) => flat(b, P, list(n * 2, i => { const a = i * PI / n, r = i % 2 ? r1 : r0; return [cos(a) * r, 0.6, sin(a) * r]; }), col); const rl = unit(model.shine(m.cover, [0, 1, 0], [90, 0, -90], B)[0] * 1.5); rug(168, 168, 18, tint('#1a0814', '#641a42', rl)); rug(156, 156, 18, tint('#1a0a10', '#8a5e34', rl)); rug(150, 104, 8, tint('#1a0814', '#7a2352', rl));
    { const o = P.proj([0, 0, 0]), x = P.proj([100, 0, 0]); if (o && x) { const w = hypot(x[0] - o[0], x[1] - o[1]), z = P.proj([0, 0, 100]), h = z ? hypot(z[0] - o[0], z[1] - o[1]) : w; b.save(); b.translate(o[0], o[1]); b.scale(1, clamp(h / w, 0.1, 1)); const g = b.createRadialGradient(0, 0, w * 0.9, 0, 0, w * 3); g.addColorStop(0, rgba('#0c0416', 0)); g.addColorStop(1, rgba('#0c0416', 0.66)); b.fillStyle = g; b.fillRect(-w * 9, -w * 9, w * 18, w * 18); b.restore(); } }
    // Walls and roof.
    for (let i = 0; i < 10; i++) {
      const p = PLAN[i], q = PLAN[(i + 1) % 10], n = norm([-(q[1] - p[1]), 0, q[0] - p[0]]), inn = dot(n, [p[0], 0, p[1]]) > 0 ? -1 : 1; if (dot(mul3(n, inn), sub(P.pos, [p[0], 0, p[1]])) <= 0) continue;
      const A = [p[0], 0, p[1]], C = [q[0], 0, q[1]];
      slab(b, P, [A, C, [q[0], WALLH, q[1]], [p[0], WALLH, p[1]]], m.plaster, B, { nu: LITE ? 3 : 6, nv: LITE ? 3 : 5, lean: true });
      const tri = [[p[0], WALLH, p[1]], [q[0], WALLH, q[1]], APEX], k = model.shine(m.beam, norm([-(p[0] + q[0]) / 2, 260, -(p[1] + q[1]) / 2].map((v, j) => j === 1 ? -v : v)), mid(mid(tri[0], tri[1], 0.5), APEX, 0.35), B); flat(b, P, tri, 'rgb(' + k.map(x => round(unit(x * 0.9) * 255)).join(',') + ')');
    }
    // Glass stars on threads, turning.
    for (let i = 0; i < 9; i++) { const a = i * 2.4 + 0.5, rr = 66 + 90 * noise(i * 3), y = 286 - rr * 0.42 - 34 * noise(i * 7), at = [cos(a) * rr, y, sin(a) * rr + 40], s = P.proj(at), t1 = P.proj([at[0], 384 - rr * 0.56, at[2]]); if (!s || !t1) continue; if (s[2] < 50) continue; const near1 = unit((s[2] - 50) / 60) * unit((t1[2] - 12) / 50); b.save(); b.globalAlpha *= near1; const k = P.f / s[2], w = cos(T * 0.7 + i * 2), col = [gold, magenta, '#8a6af0'][i % 3]; line(b, [s, t1], 'rgba(230,200,220,0.25)', 0.8); poly(b, list(16, j => { const q = j * PI / 8, r = (j % 2 ? 4.6 : 10) * k; return [s[0] + cos(q) * r * w, s[1] + sin(q) * r]; }), tint(deep(col, 0.55), col, 0.35 + 0.35 * abs(w) + 0.25 * rise(T, 16, 24)), rgba(cream, 0.4), 1); lay(b, () => glow(b, s[0], s[1], 26 * k, col, 0.22 + 0.25 * rise(T, 16, 24))); b.restore(); }
    if (P.pos[2] < 60 || T > GUST) windowA(b, P, T, B, outside);
    for (const [x, z] of PLAN) seg(b, P, [x, WALLH, z], APEX, '#2a1512', max(2, 9 * P.f / max(150, P.view([x, WALLH, z])[2]))); PLAN.forEach((p, i) => { const q = PLAN[(i + 1) % 10]; seg(b, P, [p[0], WALLH, p[1]], [q[0], WALLH, q[1]], '#3a1e18', max(2, 10 * P.f / max(150, P.view([p[0], WALLH, p[1]])[2]))); });
    if (P.pos[2] < WIN[2] - 12) paint(faces(b, P, frameM(), {}, B));
    for (const w of [...CASES()].sort((u, v) => away(P, v.at) - away(P, u.at))) { const pl = { at: w.at, R: w.R }, M = caseM()[w.k]; for (const L of [M.back, M.books, M.frame]) paint(faces(b, P, L, pl, B)); }
  }
  // Which books leave the shelves, when, and how they fly.
  const FLY = lazy(() => list(LITE ? 6 : 10, i => ({ n: i, t0: 18 + i * 0.55, a0: noise(i * 3) * tau, r: 120 + 28 * noise(i * 5), y: 150 + 62 * noise(i * 9), w: (0.3 + 0.16 * noise(i * 4)) * (i % 2 ? 1 : -1), k: i % 5, home: CASES()[i % 4], sx: -40 + 80 * noise(i * 6), sy: [96, 136, 176][i % 3] })));
  function flyers(items, b, P, T, B) {
    for (const f of FLY()) {
      const u = rise(T, f.t0, f.t0 + 2.6), h = at3(f.home.at, f.home.R, 1, [f.sx, f.sy, -6]), an = f.a0 + f.w * max(0, T - f.t0) * u, sunk = go(T, WEIGHT, WEIGHT + 0.7), gust = rise(T, GUST, GUST + 2.5);
      const orbit = [cos(an) * (f.r + 26), f.y + 10 * sin(T * 1.3 + f.n) - 26 * sin(PI * sunk), 92 + sin(an) * f.r * 0.44], p = add(mid(h, orbit, u), [0, 92 * rise(T, GUST, GUST + 1.9), 0]), dirv = [-sin(an) * sign1(f.w) * (f.r + 26), 0, cos(an) * sign1(f.w) * f.r * 0.44], yaw = lerp(atan2(dirv[0], dirv[2]), atan2(dirv[0], dirv[2]), u), flap = 0.35 + 0.55 * sin(T * (7 + f.n % 3) + f.n) * u * (1 - 0.6 * sunk * (1 - sunk) * 4), R = turn(-0.12, yaw, 0.3 * sign1(f.w) * u);
      const half = sides.map((d, j) => { const R2 = mul(R, turn(0, 0, d * lerp(1.45, flap, u))); return { d: away(P, at3(p, R2, 1.15, [d * 7, 1, 0])), F: faces(b, P, flyM()[f.k][j], { at: p, R: R2, scale: 1.15 }, B) }; }).sort((x, y) => y.d - x.d); if (half[0].F.length + half[1].F.length) items.push({ d: away(P, p), draw: () => half.forEach(h1 => paint(h1.F)) });
    }
  }
  const sign1 = v => v < 0 ? -1 : 1;
  // Where rune r is at T: { p, U, V, on (0 ink, 1 light), a }.
  function runeAt(r, T) {
    const N = RUNES().length, size = LITE ? 2.6 : 2.2, t0 = RAISE + r.n / N * 8.4, u = rise(T, t0, t0 + 2.6), rest = { p: [r.x, BOOKY - 2.2 + 0.5, r.z], U: [size, 0, 0], V: [0, 0, size] }; if (u <= 0) return { ...rest, on: rise(T, t0 - 0.5, t0), a: 1 };
    const q = r.n / N, th = q * tau * 3.4 + (T - RAISE) * 0.75, y = 100 + 82 * q + 4 * sin(T + q * 9), R0 = 33 + 5 * sin(q * 20), S = lerp(size, 4.1, u), tan1 = [-sin(th), 0, cos(th)], hel = { p: [cos(th) * R0, y, sin(th) * R0], U: mul3(tan1, S), V: [0, S, 0] };
    const v = rise(T, CIRCLE + q * 0.7, CIRCLE + 1.8 + q * 0.7), odd = r.n % 2, ph = r.n / N * tau * 1 + (T - RAISE) * (odd ? 0.5 : -0.4), rr = odd ? 58 : 47, lift = rise(T, 43.6, 46), Rr = rr * (1 + 0.14 * lift);
    // The circle: flat over the book, later standing up and going out ahead of the mask.
    const C = circleAt(T), rad = add(mul3(C.U, cos(ph)), C.V, sin(ph)), tg = add(mul3(C.U, -sin(ph)), C.V, cos(ph)), cir = { p: add(C.at, rad, Rr), U: mul3(tg, 3.9), V: mul3(rad, 3.9) };
    const mix1 = (A, B1, k) => ({ p: mid(A.p, B1.p, k), U: mid(A.U, B1.U, k), V: mid(A.V, B1.V, k) }), h1 = mix1(rest, hel, u); h1.p[1] += 26 * sin(PI * u) * (1 - q); return { ...(v > 0 ? mix1(h1, cir, v) : h1), on: 1, a: 1 };
  }
  const circleAt = T => { const st = rise(T, 43.8, 46.2), a = st * PI / 2, p = [0, PORTAL + 60 * rise(T, 43.6, 45.4) - 14 * rise(T, 45.6, 47), lerp(0, 40, st)], out = go(T, 46, 48.4) ** 1.4; return { at: [p[0], p[1], p[2] + 200 * out], U: [1, 0, 0], V: [0, sin(a), cos(a)], a: 1 - rise(T, 47.6, 48.6) }; };
  function attic(b, c, T, P, from, outside) {
    const key = keyA(T, P, from), mask = maskA(T), B = beams(lightA(T, key), P.pos), items = [], front = []; room(b, P, T, B, outside);
    if (P.pos[2] > WIN[2] - 20) return;
    // Behind the table, then the table, then what is on and over it, then what stands nearer.
    const under = [], back = [], near = [], put = (M, at, yaw = 0) => (P.view(at)[2] > P.view([0, 0, 0])[2] ? back : near).push(...faces(b, P, M, { at, R: turn(0, yaw, 0) }, B));
    STOOLS.forEach(([x, z], i) => { const sh = P.proj([x, 1, z]); if (sh) spillDark(b, P, [x, 1, z], 30, 0.4); put(stoolM()[i], [x, 0, z], i); });
    put(cauldronM(), [176, 0, 96], 0.4); put(broomM(), [118, 0, 214], 0); put(globeM(), [-176, 0, 104], 0.5); put(trunkM(), [-190, 0, -40], PI / 2); put(pileM()[0], [-58, 0, -128], 0.5); put(pileM()[1], [74, 0, -118], -0.7); put(pileM()[2], [128, 0, -40], 0.2); spillDark(b, P, [0, 1, 0], 92, 0.55); paint(back); paint(faces(b, P, tableM(), {}, B));
    const tk = model.shine(M1().wood, [0, 1, 0], [0, TOP, -20], B), te = model.shine(M1().wood, [0, 1, 0], [0, TOP, 80], B), rgb = k => 'rgb(' + k.map(x => round(unit(x) * 255)).join(',') + ')';
    flat(b, P, topFace(), () => { const s = P.proj([-20, TOP, 0]); if (!s || s[2] < 40) return rgb(te); const g = b.createRadialGradient(s[0], s[1], 0, s[0], s[1], 100 * P.f / s[2]); g.addColorStop(0, rgb(tk)); g.addColorStop(1, rgb(te)); return g; });
    if (!LITE) for (const r of [30, 52, 74]) hoop(b, P, [0, TOP + 0.1, 0], [1, 0, 0], [0, 0, 1], r, 0, tau, 30, '#3a1c14', 0.7, 0.4);
    // The book.
    const cov = rise(T, 10.2, 12.4), turned = rise(T, 12.2, 15), hR = lerp(10, 6, turned), hL = 4 * turned, tall = (M, h) => ({ V: M.V.map(v => [v[0], v[1] * h, v[2]]), F: M.F });
    spillDark(b, P, [lerp(31, 0, cov), TOP + 0.2, 0], 52, 0.4);
    paint(faces(b, P, lowBook(), {}, B)); paint(faces(b, P, tall(pages(), hR), { at: [0, TOP + 1.8, 0] }, B));
    const hy = lerp(TOP + 11.8, TOP + 1.8, cov), cR = turn(0, 0, PI * cov), cAt = [cov * -0.5, hy, 0]; const lid = () => { paint(faces(b, P, upBook(), { at: cAt, R: cR }, B)); const inside = dot(app(cR, [0, -1, 0]), sub(P.pos, cAt)) > 0; if (!inside) { const q = turn(0, quarter(T), 0), on1 = v => at3(cAt, cR, 1, add([31, 0, 0], app(q, v))); flat(b, P, list(16, i => on1([cos(i / 16 * tau) * 7.2, 4.35, sin(i / 16 * tau) * 7.2])), '#8a5a20', '#4a2a10', 1); flat(b, P, slot.map(([x, z]) => on1([x, 4.4, z])), '#120606'); } else if (hL <= 0.1) paint(faces(b, P, tall(pages(), 0.3), { at: at3(cAt, cR, 1, [0, -0.32, 0]), R: cR }, B)); };
    lid(); if (hL > 0.1) paint(faces(b, P, tall(move1(pages(), -1), hL), { at: [0, TOP + 1.9, 0] }, B));
    // Leaves on the way over.
    if (T > 11.8 && T < 15.4) for (let i = 0; i < 6; i++) { const u = rise(T, 12 + i * 0.42, 13 + i * 0.42); if (u <= 0.01 || u >= 0.99) continue; const y0 = lerp(TOP + 2 + hR, TOP + 2.1 + hL, u), p = (x, y) => { const a = PI * u - 0.7 * sin(PI * u) * x; return [cos(a) * 58 * x + 0.5, y0 + sin(a) * 58 * x, 38 - 76 * y]; }; b.save(); b.globalAlpha *= unit(u * 9) * unit((1 - u) * 9); sheet(b, P, p, pagePic(), { nu: 4, nv: 2, L: lightA(T, key) }); b.restore(); }
    if (T < 47) for (const z of [22, -22]) { const op = -1.9 * rise(T, 8.5 + (z < 0 ? 0.12 : 0), 8.8 + (z < 0 ? 0.12 : 0)); items.push(...faces(b, P, claspM(), { at: [64, TOP + 1.6, z], R: turn(0, 0, op) }, B)); }
    // Ink and light: runes still lying down are under everything else.
    const rn = RUNES(), lineOn = rise(T, 14.6, 15.4); if (lineOn > 0) {
      for (const r of rn) { const q = runeAt(r, T); if (q.on <= 0 || (q.p[1] < BOOKY && T < 40)) sign(b, P, r.g, q.p, q.U, q.V, tint('#4a2038', '#ffc070', q.on), 0.62, q.a * lineOn, q.on > 0 ? '#ff70c0' : 0); else { const C = circleAt(T), al = q.a * C.a; front.push({ d: away(P, q.p), draw: () => sign(b, P, r.g, q.p, q.U, q.V, tint('#ffc070', '#fff0d0', 0.4 + 0.4 * sin(T * 2 + r.n)), 0.8, al, magenta) }); } }
      const lack = 0.4 + 0.5 * hold(T, 41, 42, 44, 45); for (let i = 0; i < PER; i++) { const x = 31 + (i - (PER - 1) / 2) * 46 / PER; for (const d of [-1.6, 1.6]) seg(b, P, [x - 1.9, BOOKY - 1.7, 30 - 7 * 8.4 + d], [x + 1.9, BOOKY - 1.7, 30 - 7 * 8.4 + d], rgba('#8a3060', lack), 1); }
    }
    // The circle over the book, and the dark it opens on.
    const C = circleAt(T), drawn = go(T, 28, 29.6), hole = rise(T, OPEN, OPEN + 1.2) * (1 - rise(T, 38.4, 39.8));
    if (hole > 0 && C.a > 0) { const pts = list(28, i => { const a = i / 28 * tau; return add(add(C.at, C.U, cos(a) * 43 * hole), C.V, sin(a) * 43 * hole); }); const s = P.proj(C.at), g = b.createRadialGradient(s[0], s[1], 0, s[0], s[1], 46 * P.f / s[2]); g.addColorStop(0, '#0a0418'); g.addColorStop(0.7, '#3a1068'); g.addColorStop(1, '#c050e0'); under.push({ draw: () => { flat(b, P, pts, g); for (let i = 0; i < 26; i++) { const a = noise(i) * tau + T * 0.5, r = 38 * frac(noise(i + 40) - T * 0.12); hoop(b, P, [0, PORTAL - 14 * (1 - r / 38), 0], [1, 0, 0], [0, 0, 1], r, a, a + 0.5, 4, '#ff9ae0', 0.7, 0.8 * hole * sin(PI * r / 38)); } } }); }
    const rim = drawn * C.a; if (rim > 0) for (let i = 0; i < 12; i++) { const a0 = i / 12 * tau, p = add(add(C.at, C.U, cos(a0 + 0.26) * 56), C.V, sin(a0 + 0.26) * 56); if (drawn < i / 12) break; front.push({ d: away(P, p), draw: () => { for (const [r, w] of [[63.5, 1.3], [52.6, 0.7], [42.4, 1.1]]) hoop(b, P, C.at, C.U, C.V, r * (1 + 0.14 * rise(T, 43.6, 46)), a0, a0 + tau / 12 * unit(drawn * 12 - i), 5, '#ffe0b0', w, C.a, magenta); } }); }
    // The mask comes up; what is still below the rim shows only through the hole.
    if (T > UP && mask.at[2] < WIN[2]) { const mf = maskFaces(b, P, mask, B); if (T < 36.9) front.push({ d: away(P, [0, PORTAL + 10, 0]), draw: () => { const arc = list(17, i => { const a = PI + i / 16 * PI + P.yaw * -1; return P.proj([cos(a) * 43, PORTAL, sin(a) * 43]); }).filter(Boolean); b.save(); b.beginPath(); b.moveTo(-3000, -3000); b.lineTo(arc[0][0], -3000); arc.forEach(q => b.lineTo(q[0], q[1])); b.lineTo(arc[arc.length - 1][0], -3000); b.closePath(); b.clip(); paint(mf); const veil1 = 1 - rise(T, UP, UP + 1.8); if (veil1 > 0) flat(b, P, list(28, i => { const a = i / 28 * tau; return [cos(a) * 42.4, PORTAL, sin(a) * 42.4]; }), rgba('#1c0838', veil1)); b.restore(); } }); else items.push(...mf); }
    if (key.at[2] < WIN[2]) items.push(...keyFaces(b, P, key, B));
    // Mugs lift, tea and all; they come down hard when the mask gets its weight.
    FIVE.forEach((col, i) => { const a = 0.55 + i * 0.52, h = [16, 28, 21, 34, 19][i], u = float1(T, i / 5), at = [cos(a) * 80, TOP + h * u, sin(a) * 80 * 0.98]; spillDark(b, P, [at[0], TOP + 0.3, at[2]], 8 + 5 * u, 0.4 * (1 - 0.6 * u)); items.push(...faces(b, P, mugM()[i], { at, R: turn(0.5 * u * sin(T * 0.9 + i * 2), i + 0.4 * u * sin(T * 0.5 + i), 0.5 * u * sin(T * 0.7 + i)) }, B)); if (u > 0.3) for (let j = 0; j < 3; j++) { const q = add(at, [4 * sin(T * 0.8 + j * 2 + i), 15 + j * 5 + 2 * sin(T + j), 4 * cos(T * 0.9 + j + i)]); front.push({ d: away(P, q), draw: () => { const s = P.proj(q); if (s) { const r = (2.4 - j * 0.5) * (u - 0.3) / 0.7 * P.f / s[2]; disc(b, s[0], s[1], r, '#b06a34'); disc(b, s[0] - r * 0.3, s[1] - r * 0.3, r * 0.35, '#ffd8a0'); } } }); } });
    CANDLES.forEach(([x, z], i) => { items.push(...faces(b, P, candleM(), { at: [x, TOP, z] }, B)); const wick = [x, TOP + 21, z], out1 = 1 - rise(T, GUST + 0.1 + i * 0.12, GUST + 0.35 + i * 0.12); items.push({ d: away(P, wick) - 3, draw: () => candle(b, P, wick, T + i * 3, out1, i, hold(T, 15.5, 18, 36, 40)) }); if (out1 < 1) front.push({ d: away(P, wick) - 4, draw: () => { const s = []; for (let j = 0; j <= 8; j++) { const q = P.proj(add(wick, [2.4 * sin(T * 2 + j * 0.8) * j / 4, j * 3.4, 2 * j * go(T, GUST, GUST + 2)])); if (q) s.push([q[0], q[1]]); } line(b, s, rgba('#d8c8e8', 0.35 * (1 - rise(T, GUST + 2, GUST + 5))), 3); } }); });
    flyers(items, b, P, T, B); for (const q of under) q.draw(); paint([...items, ...front]); paint(near);
    glowA(b, c, P, T, key, mask);
  }
  const move1 = (M, s) => (M.flip ||= { ...move(M, { scale: [s, 1, 1] }) });
  const pagePic = lazy(() => texture(64, 86, (c, w, h) => { c.fillStyle = '#cdb081'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(60,34,40,0.28)'; c.lineWidth = 1; c.strokeRect(5, 5, w - 10, h - 10); }));
  const spillDark = (c, P, at, r, a) => { const o = P.proj(at), x = P.proj([at[0] + r, at[1], at[2]]), z = P.proj([at[0], at[1], at[2] + r]); if (!o || !x || !z) return; const rx = hypot(x[0] - o[0], x[1] - o[1]), ry = hypot(z[0] - o[0], z[1] - o[1]); c.save(); c.translate(o[0], o[1]); c.scale(1, clamp(ry / rx, 0.05, 1)); const g = c.createRadialGradient(0, 0, rx * 0.3, 0, 0, rx * 1.12); g.addColorStop(0, rgba('#0a0410', a)); g.addColorStop(1, rgba('#0a0410', 0)); c.fillStyle = g; c.beginPath(); c.arc(0, 0, rx * 1.12, 0, tau); c.fill(); c.restore(); };
  // A candle flame that leans toward the key and turns rose when the spell is read.
  function candle(c, P, w, t, a, i, pull) {
    if (a <= 0.01) return; const s = P.proj(w); if (!s) return; const k = P.f / s[2], h = (9 + 1.2 * sin(t * 5.2) + 5 * pull) * k * a, dx = ((w[0] < 0 ? 1 : -1) * 6 * pull + 0.8 * sin(t * 3.7)) * k;
    lay(c, () => { glow(c, s[0], s[1] - h * 0.5, 34 * k, tint('#ff9a40', magenta, 0.6 * pull), 0.5 * a); });
    for (const [f, col] of [[1, tint('#ff8a30', '#ff60b0', pull)], [0.66, '#ffd070'], [0.36, '#fff6dc']]) { const H = h * f, W = 2.5 * k * f; c.beginPath(); c.moveTo(s[0], s[1] + W * 0.4); c.bezierCurveTo(s[0] - W * 1.4, s[1] - H * 0.15, s[0] - W * 0.8 + dx * f * 0.5, s[1] - H * 0.6, s[0] + dx * f, s[1] - H); c.bezierCurveTo(s[0] + W * 0.8 + dx * f * 0.5, s[1] - H * 0.6, s[0] + W * 1.4, s[1] - H * 0.15, s[0], s[1] + W * 0.4); c.fillStyle = col; c.fill(); }
  }
  // Light, dust and what the spell throws off, over the room.
  function glowA(b, c, P, T, key, mask) {
    const on = rise(T, 15, 24) * (1 - rise(T, 47, 49)), fl = add(key.at, app(key.R, [0, (KEYH - 124) * key.s, 0]));
    lay(c, () => {
      spot(c, P, fl, 42, magenta, 0.5 * on + 0.8 * hold(T, 8.3, 8.6, 8.9, 10)); if (T > UP) spot(c, P, [0, PORTAL, 0], 74, '#b040ff', 0.4 * hold(T, OPEN, UP, 38, 40));
      const n = some(130); for (let i = 0; i < n; i++) { const q = frac(noise(i + 9) + T * 0.035 * (0.5 + noise(i))), an = noise(i + 70) * tau + T * 0.12, r = 30 + 170 * noise(i + 30), s = P.proj([cos(an) * r, 40 + 190 * q, sin(an) * r]); if (s) disc(c, s[0], s[1], clamp((0.4 + 0.7 * noise(i + 5)) * P.f / s[2], 0.6, 4), rgba(i % 3 ? '#ffd8a0' : '#ff9ad8', (0.2 + 0.5 * on) * sin(PI * q))); }
    });
    const puff1 = (t0, y, r1, n) => { const u = go(T, t0, t0 + 1.7); if (u > 0 && u < 1) for (let i = 0; i < n; i++) { const a = i / n * tau + noise(i), r = r1 * (0.3 + sqrt(u) * (0.7 + 0.4 * noise(i + 3))), s = P.proj([cos(a) * r + (t0 < 10 ? 31 : 0), y + 14 * u * noise(i + 8), sin(a) * r]); if (s) glow(c, s[0], s[1], 13 * P.f / s[2] * (0.5 + u), '#c8a8b8', 0.3 * (1 - u)); } };
    puff1(8.5, TOP + 12, 52, 16); puff1(12.3, TOP + 3, 80, 16); puff1(WEIGHT, TOP + 4, 96, 24);
    // It opens its mouth to say the word, and nothing but a grey sign comes out, which falls to dust.
    const u = go(T, MUTE, MUTE + 2.6); if (u > 0 && u < 1) {
      const p = add(at3(mask.at, mask.R, 1.5, [0, -8, -9]), [0, 6 * u - 26 * max(0, u - 0.45) ** 2, -26 * sqrt(u)]), brk = max(0, u - 0.42) / 0.58, S = 3 + 5 * min(1, u * 3);
      WORD.forEach((st, k) => st.slice(1).forEach((e, i) => { const d = st[i], o = [noise(i + k * 9) - 0.5, -brk * (0.6 + 2 * noise(i + k * 5)), 0], g = [[[d[0] + o[0] * brk * 1.2, d[1] + o[1]], [e[0] + o[0] * brk * 1.5, e[1] + o[1] * 1.1]]]; sign(c, P, g, p, [S, 0, 0], [0, S, 0], '#b8b0c0', 0.9, min(1, u * 8) * (1 - brk)); }));
      for (let i = 0; i < 30; i++) { const q = P.proj(add(p, [(noise(i) - 0.5) * 16 * (0.4 + brk), 6 - 30 * brk * noise(i + 4), (noise(i + 2) - 0.5) * 8])); if (q) disc(c, q[0], q[1], 0.7 * P.f / q[2], rgba('#c8c0d0', 0.8 * min(1, brk * 5) * (1 - brk))); }
    }
    // The gust: streaks, and loose leaves going out with it.
    const w = hold(T, GUST, GUST + 0.7, 49, 51); if (w > 0) { for (let i = 0; i < some(26); i++) { const q = frac(noise(i + 50) + T * (0.5 + 0.3 * noise(i))), z = lerp(-170, 240, q), x = (noise(i + 60) - 0.5) * 300 * (1 - q * 0.6), y = 60 + 170 * noise(i + 61), s0 = P.proj([x, y, z]), s1 = P.proj([x * 0.96, y, z + 34]); if (s0 && s1) line(c, [s0, s1], rgba('#e8d8ff', 0.3 * w * sin(PI * q)), 1.6); } }
  }

  // ---- The valley at dusk: a knoll with the house, a river, a sleeping town, and the giant without a face behind it. ----
  const GR = -240, RS = 4.6, ZR = 2150, HK = 35 / WR, WINV = [0, 205, 63], MID = [0, 1150, 700];
  const toV = p => [WINV[0] + (p[0] - WIN[0]) * HK, WINV[1] + (p[1] - WIN[1]) * HK, WINV[2] + (p[2] - WIN[2]) * HK];
  const soft = (a, b, x) => { const u = unit((x - a) / (b - a)); return u * u * (3 - 2 * u); };
  const riverZ = x => 1010 + 210 * sin(x / 620) + 90 * sin(x / 270 + 1);
  const ground = (x, z) => { const r = hypot(x, z), far = hypot(x, z - 1100); return GR + 240 * Math.exp(-r * r / 130000) + (26 * sin(x / 260 + 1) * sin(z / 310) + 12 * sin(x / 120 + z / 170)) * soft(260, 700, r) * soft(90, 260, abs(z - riverZ(x))) * soft(300, 600, hypot(x, z - ZR)) + soft(2100, 4600, far) * (620 + 420 * sin(x / 900 + 2) * cos(z / 1100)); };
  const landM = lazy(() => {
    const nx = LITE ? 20 : 34, nz = LITE ? 18 : 30, V = [], F = [], at = (u, a) => sign1(u) * pow(abs(u), 1.55) * a, G = ['#2f6350', '#326852', '#2e5f50', '#366c54', '#31654c'].map(c1 => mats.matte(c1, { rim: 0.05 }));
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = at(i / nx * 2 - 1, 5200), z = 700 + at(j / nz * 2 - 1, 5000); V.push([x, ground(x, z), z]); }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, q = [a, a + 1, a + nx + 2, a + nx + 1], h = V[a][1]; F.push({ v: q, m: G[h > 120 ? 2 : floor(noise(i * 7 + j * 13) * 5)] }); }
    return facet({ V, F });
  });
  const crowns = lazy(() => list(3, k => facet(move({ V: ball0(1, 'leaf', LITE ? 6 : 8, LITE ? 4 : 5).V.map((v, i) => mul3(v, 0.82 + 0.32 * noise(i * 3 + k * 40))), F: ball0(1, 'leaf', LITE ? 6 : 8, LITE ? 4 : 5).F }, { scale: [1, 0.86, 1] }))));
  const trunk1 = lazy(() => tube0([[0, -0.2, 0], [0, 1.1, 0]], 0.13, 4, mats.matte('#4a3030')));
  const TREES = lazy(() => { const o = []; for (let i = 0; o.length < (LITE ? 42 : 64) && i < 900; i++) { const x = (noise(i * 3 + 1) - 0.5) * 3800, z = -500 + noise(i * 7 + 2) * 3600; if (abs(z - riverZ(x)) < 150 || hypot(x, z) < 260 || hypot(x, z - ZR) < 460 || (abs(x) < 240 && z < ZR && z > 0) || (abs(x) < 520 && z < -250) || HUTS().some(h => hypot(h.x - x, h.z - z) < 150)) continue; o.push({ x, z, y: ground(x, z), s: 62 + 46 * noise(i * 11), k: i % 3, n: i, far: hypot(x, z - ZR) }); } return o; });
  const HUTS = lazy(() => { const o = []; for (let i = 0; o.length < (LITE ? 13 : 20) && i < 400; i++) { const s = i % 3 ? -1 : 1, x = s * (620 + noise(i * 5) * 900), z = 250 + noise(i * 9 + 3) * 1500; if (abs(z - riverZ(x)) < 210 || o.some(h => hypot(h.x - x, h.z - z) < 210)) continue; o.push({ x, z, y: ground(x, z) - 8, s: 0.85 + 0.4 * noise(i), yaw: noise(i * 13) * 6, k: i % 3, far: hypot(x, z - ZR) }); } return o; });
  const outward = M => { const m = facet(M); let c0 = [0, 0, 0]; for (const v of M.V) c0 = add(c0, v, 1 / M.V.length); return { V: m.V, F: m.F.map(f => { const q = f.v.reduce((s, i) => add(s, M.V[i], 1 / f.v.length), [0, 0, 0]); return dot(f.n, sub(q, c0)) < 0 ? { ...f, v: [...f.v].reverse(), n: mul3(f.n, -1) } : f; }) }; };
  // A house from its walls: gable ends at front and back; lit panes are named, so the word can light them.
  function hut(w, d, h, top, wall, roof, eave = 12) {
    const V = [[-w, 0, -d], [w, 0, -d], [w, 0, d], [-w, 0, d], [-w, h, -d], [w, h, -d], [w, h, d], [-w, h, d], [0, top, -d], [0, top, d]], F = [[0, 1, 5, 8, 4], [2, 3, 7, 9, 6], [1, 2, 6, 5], [3, 0, 4, 7]].map(v => ({ v, m: wall }));
    const k = eave / w, y = (top - h) * k, slope = s => { const z = d + eave, q = [[0, top], [s * (w + eave), h - y]], V1 = [...q.flatMap(([x, yy]) => [[x, yy + 7, -z], [x, yy + 7, z]]), ...q.flatMap(([x, yy]) => [[x, yy, -z], [x, yy, z]])]; return outward({ V: V1, F: [[0, 1, 3, 2], [4, 5, 7, 6], [2, 3, 7, 6], [0, 2, 6, 4], [1, 3, 7, 5]].map(v => ({ v, m: roof })) }); };
    return join(outward({ V, F }), slope(1), slope(-1));
  }
  const pane = (x, y, z, w, h, s, m = 'win') => ({ V: [[x - w, y - h, z], [x + w, y - h, z], [x + w, y + h, z], [x - w, y + h, z]], F: [{ v: s < 0 ? [0, 1, 2, 3] : [3, 2, 1, 0], n: [0, 0, s], m, bias: 6 }] });
  const hutM = lazy(() => [['#a89484', '#6a3a4a'], ['#98909c', '#3f4a78'], ['#a08a78', '#7a4a34']].map(([w, r]) => { const M = hut(44, 54, 50, 92, mats.matte(w), mats.matte(r)); return join(M, pane(-18, 28, -54.5, 9, 10, -1), pane(18, 28, -54.5, 9, 10, -1), pane(0, 28, 54.5, 12, 10, 1)); }));
  const homeM = lazy(() => {
    const wall = mats.matte('#c8a894'), roof = mats.matte('#8a2f5a'), wood = mats.matte('#5a3428'), body = hut(94, 62, 132, 292, wall, roof, 20);
    const beam = (x, y, w, h, z) => move(block0(w, h, 3, wood, { bevel: 0 }), { at: [x, y, z] });
    return join(body, ...sides.flatMap(s => [beam(0, 128, 186, 9, s * 63.4), beam(-88, 0, 11, 132, s * 63.4), beam(88, 0, 11, 132, s * 63.4)]), move(block0(26, 84, 26, mats.matte('#7a5a58'), { bevel: 0 }), { at: [52, 216, -14] }), beam(0, 0, 38, 66, -63.6), pane(-52, 62, -63.6, 17, 19, -1), pane(52, 62, -63.6, 17, 19, -1), pane(-50, 62, 63.6, 18, 19, 1), pane(50, 62, 63.6, 18, 19, 1));
  });
  const sodM = lazy(() => facet({ V: ball0(1, 's', LITE ? 9 : 13, 6).V.map((v, i) => v[1] > -0.02 ? [v[0] * 168, 2 - (hypot(v[0], v[2]) > 0.98 ? 5 : 0), v[2] * 150] : [v[0] * 168 * (0.8 + 0.3 * noise(i)), v[1] * 120 * (0.7 + 0.5 * noise(i * 3)), v[2] * 150]), F: ball0(1, 's', LITE ? 9 : 13, 6).F }, n => n[1] > 0.6 ? mats.matte('#4a8a58') : mats.matte('#5a4038')));
  const winL = lazy(() => list(9, i => ({ win: mats.glow(tint('#2a2440', '#ffce7a', i / 8)) }))), leafL = lazy(() => ['#2e6a52', '#3a7250', '#2a5c58'].map((g, k) => list(31, i => ({ leaf: mats.matte(tint(g, ['#ff9ccc', '#ffb4d8', '#f790c4'][k], i / 30), { rim: 0.2 }) }))));

  const WORDT = 142.4; // the word goes out over the valley from the giant's mouth
  const reachW = (T, far) => rise(T, WORDT + 0.5 + far / 1500, WORDT + 1.7 + far / 1500);
  function sky(b, P, T, X, Y) {
    const h = P.horizon, day = rise(T, WORDT, WORDT + 6), g = b.createLinearGradient(0, h - 1150, 0, h + 40); g.addColorStop(0, '#120d34'); g.addColorStop(0.45, tint('#33246e', '#3f2c80', day)); g.addColorStop(0.78, tint('#7a3a86', '#a04a92', day)); g.addColorStop(1, tint('#e0788c', '#ff9a94', day)); b.fillStyle = g; b.fillRect(-X * 1.3, -Y * 1.3, X * 2.6, Y * 2.6);
    const dirAt = (az, el, d = 60000) => P.proj([P.pos[0] + sin(az) * cos(el) * d, P.pos[1] + sin(el) * d, P.pos[2] + cos(az) * cos(el) * d]);
    for (let i = 0; i < some(170, 0.6); i++) { const s = dirAt(noise(i) * tau, 0.12 + 1.35 * noise(i + 300) ** 1.4); if (s && abs(s[0]) < X && abs(s[1]) < Y) disc(b, s[0], s[1], 0.8 + 1.7 * noise(i + 5) ** 3, rgba('#fff0ff', 0.35 + 0.5 * noise(i + 8))); }
    const m = dirAt(-0.72, 0.34); if (m) { glow(b, m[0], m[1], 260, '#ffd0c0', 0.35); disc(b, m[0], m[1], 46, '#ffe6cc'); disc(b, m[0] - 13, m[1] - 9, 11, '#f0c8b4'); disc(b, m[0] + 14, m[1] + 12, 7, '#f0c8b4'); }
    for (let i = 0; i < 11; i++) { const s = dirAt(i * 0.62 + 0.2 + T * 0.002, 0.07 + 0.2 * noise(i * 4)); if (s && abs(s[0]) < X + 300) for (let j = 0; j < 5; j++) { b.save(); b.translate(s[0] + (j - 2) * 74, s[1] + 9 * noise(i + j * 3)); b.scale(1, 0.16); disc(b, 0, 0, 90 + 50 * noise(j + i * 7), rgba(tint('#5a3078', '#ff9aa8', noise(i * 3) * 0.7), 0.26)); b.restore(); } }
    // Far ridges.
    for (const [k, col, hi] of [[0, '#5a3474', 0.075], [1, '#432a62', 0.045]]) { const q = []; for (let i = -14; i <= 14; i++) { const az = P.yaw + i * 0.075, s = dirAt(az, hi * (0.5 + 0.5 * sin(az * (5 + k * 3) + k) * sin(az * 11 + k * 2)) + 0.012); if (s) q.push([s[0], s[1]]); } if (q.length > 3) poly(b, [...q, [q[q.length - 1][0], h + 400], [q[0][0], h + 400]], col); }
  }
  function lightV(T, F) {
    const o = []; if (F.glow > 0) o.push({ at: F.at, col: F.col, power: 1.5 * F.glow, reach: 760 }); if (F.fire > 0.02) o.push({ at: add(F.at, [0, -200, -80]), col: '#ff7a30', power: 0.8 * F.fire, reach: 620 });
    if (F.home) o.push({ at: F.home, col: '#ffb860', power: F.homeP, reach: 210 }); const w = rise(T, WORDT, WORDT + 2);
    return lamps({ sun: { dir: [-0.62, 0.5, -0.5], col: tint('#b0a4ff', '#ffc4c0', w), power: 0.42 + 0.24 * w }, amb: 0.34 + 0.1 * w, sky: tint('#9a86e0', '#d8a8e0', w), ground: '#4a3a5a', rim: '#ff9ac8', env: 0.8, haze: [tint('#7a4488', '#c4709a', w), 1500, 7000, 0.75], points: o });
  }
  function valley(b, P, T, B, X, Y, items, F) {
    sky(b, P, T, X, Y); paint(faces(b, P, landM(), {}, B));
    // The river, with the sky in it.
    const n = 44; for (let i = 0; i < n; i++) { const x0 = -4000 + i / n * 8000, x1 = x0 + 8000 / n + 3, q = [[x0, GR + 5, riverZ(x0) - 78], [x1, GR + 5, riverZ(x1) - 78], [x1, GR + 5, riverZ(x1) + 78], [x0, GR + 5, riverZ(x0) + 78]]; if (abs(x0) > 2300) continue; const col = tint('#4a6ac0', '#d87aa8', 0.3 + 0.24 * sin(x0 / 330)); flat(b, P, q, col, col, 1); }
    for (let i = 0; i < some(70); i++) { const x = (noise(i * 3) - 0.5) * 4000 + 60 * sin(T * 0.3 + i), z = riverZ(x) + (noise(i * 5) - 0.5) * 120, L = 26 + 40 * noise(i); seg(b, P, [x, GR + 6, z], [x + L, GR + 6, riverZ(x + L) + z - riverZ(x)], rgba('#d8e4ff', 0.3 + 0.3 * sin(T * 1.6 + i)), 1.6); }
    if (F.drawn) F.drawn(b);
    const lv = LITE ? 3400 : 5200;
    for (const t of TREES()) { const d = hypot(t.x - P.pos[0], t.z - P.pos[2]); if (d > lv) continue; const bl = reachW(T, t.far), pop = 1 + 0.2 * sin(PI * bl), sway = 0.05 * sin(T * 0.9 + t.n) + 0.22 * sin(PI * bl) + F.gale * 0.2 * (0.6 + 0.4 * sin(T * 5 + t.n)); items.push(...faces(b, P, trunk1(), { at: [t.x, t.y, t.z], scale: t.s }, B), ...faces(b, P, crowns()[t.k], { at: [t.x + sway * t.s, t.y + t.s * 1.65, t.z], R: turn(0, t.n, sway), scale: t.s * pop }, B, { look: leafL()[t.k][round(bl * 30)] })); }
    for (const h of HUTS()) items.push(...faces(b, P, hutM()[h.k], { at: [h.x, h.y, h.z], R: turn(0, h.yaw, 0), scale: h.s }, B, { look: winL()[round(8 * reachW(T, h.far + 300))] }));
  }
  // The house at a place; its round window glows from inside.
  function home(items, b, P, B, at, R, s, sod) {
    items.push(...faces(b, P, homeM(), { at, R, scale: s }, B, { look: winL()[8] })); if (sod) items.push(...faces(b, P, sodM(), { at, R, scale: s }, B));
    const n = app(R, [0, 0, 1]), c0 = at3(at, R, s, [0, 205, 62.6]); if (dot(n, sub(P.pos, c0)) > 0) items.push({ d: away(P, c0) - 30, draw: () => { const ringp = (r, z) => list(20, i => at3(at, R, s, [cos(i / 20 * tau) * r, 205 + sin(i / 20 * tau) * r, z])); flat(b, P, ringp(41, 63), '#5a3428'); flat(b, P, ringp(35, 63.4), '#ffcf80'); for (const q of LEAF()) flat(b, P, q.p.map(([x, y]) => at3(at, R, s, [x * HK, 205 + y * HK, 63.8])), tint(q.col, '#ffd890', 0.35)); lay(b, () => spot(b, P, at3(at, R, s, [0, 205, 90]), 130 * s, '#ffb860', 0.5)); } });
  }

  // ---- The giant. bow: 0 upright, 1 head down; face: 0 none, 1 on; hands: 1 cups them before its face. ----
  const bot = lazy(() => robotRig(25));
  function giant(T) {
    const bow = 1 - rise(T, 124.5, 128), knock = T > LOCK ? 0.16 * thud(T, LOCK, 1) : 0, inh = hold(T, 138.8, 141, 142.2, 143), say = hold(T, 142.2, 142.8, 145, 147), up = rise(T, 150, 155.6), low = rise(T, 155.5, 159);
    const pose = { head: [-0.42 * bow + knock + 0.2 * inh - 0.1 * say - 0.34 * low, 0.05 * sin(T * 0.5) * (1 - bow), 0], chest: [-0.1 * bow + 0.05 * inh - 0.03 * say - 0.05 * low, 0, 0] };
    for (const [k, s] of [['L', 1], ['R', -1]]) { pose['arm' + k] = [0.06 + 0.1 * inh + 0.86 * up, 0, s * (0.12 + 0.1 * say + 0.02 * sin(T * 0.8) - 0.3 * up)]; pose['fore' + k] = [0.16 + 0.12 * inh + 1.12 * up, 0, s * -0.3 * up]; pose['hand' + k] = [0.5 * up, 0, 0]; pose['leg' + k] = [0, 0, s * 0.04]; }
    return bot().solve({ x: 0, y: GR, z: ZR, scale: RS }, pose);
  }
  const headAt = J => ({ at: at3(J.head.at, J.head.R, RS, sub(MASKAT, [0, 436, 0])), R: J.head.R });

  // ---- The five circles. All have one centre and their own radius, so whatever they do they never run into each other. ----
  const LOCK = 136.4;
  //           name      colour  radius  segments  begins  swings flat  lean, heading, turn, spin
  const RING = [
    { el: 'earth', col: GREEN, r: 610, n: LITE ? 24 : 36, t0: 57.6, flat: 117, tx: 0.3, ty: 0.3, w: 0.05, sp: 0.09 },
    { el: 'water', col: BLUE, r: 500, n: LITE ? 32 : 48, t0: 65, flat: 118.5, tx: 0.92, ty: 0.9, w: -0.07, sp: -0.16 },
    { el: 'wind', col: PINK, r: 410, n: LITE ? 22 : 32, t0: 72, flat: 119.4, tx: -0.62, ty: 0.2, w: 0.1, sp: 0.42 },
    { el: 'fire', col: RED, r: 322, n: LITE ? 24 : 36, t0: 78.6, flat: 120.9, tx: 0.5, ty: -1, w: -0.12, sp: -0.24 },
    { el: 'thunder', col: YELLOW, r: 236, n: LITE ? 18 : 26, t0: 85.4, flat: 121.6, tx: 1.2, ty: -0.3, w: 0.14, sp: 0.3 }
  ];
  // Where the circles are and how big, in the third act: out to the giant's face, small, then breathed in.
  function stageR(T, J) { const go1 = rise(T, 125.4, 131.4), h = headAt(J), front = add(h.at, app(h.R, [0, 0, -1]), 560), in1 = rise(T, LOCK - 0.9, LOCK), gulp = rise(T, 139, 142); return { at: mid(mid(MID, front, go1), add(h.at, app(h.R, [0, 0, -1]), 130), max(in1 * 0.86, gulp)), k: lerp(lerp(lerp(1, 0.62, go1), 0.42, in1), 0.01, gulp ** 1.3), a: 1 - go(T, 141.4, 142) }; }
  function ringAt(i, T, S) {
    const q = RING[i], f = rise(T, q.flat, q.flat + 1.5), tx0 = q.tx + 0.1 * sin(T * 0.5 + i * 2), ty0 = q.ty + q.w * (T - 57) * 1.4, bounce = T > q.flat + 1.5 ? 0.05 * thud(T, q.flat + 1.5, 0.8) : 0;
    const ty1 = round((q.ty + q.w * (q.flat - 57) * 1.4) / PI) * PI, tx1 = PI / 2, R = turn(lerp(tx0, tx1, f) + bounce, lerp(ty0, ty1, f), 0), U = app(R, [1, 0, 0]), V = app(R, [0, 0, 1]), Nn = app(R, [0, 1, 0]);
    return { U, V, N: Nn, C: S.at, r: q.r * S.k * (1 + 0.03 * bounce * 8), k: S.k, spin: q.sp * (T - q.t0), a: S.a, f, fill: 1 };
  }
  const on = (g, a, r = g.r) => { const x = cos(a) * r, y = sin(a) * r; return [g.C[0] + g.U[0] * x + g.V[0] * y, g.C[1] + g.U[1] * x + g.V[1] * y, g.C[2] + g.U[2] * x + g.V[2] * y]; };

  // How each element behaves along a stretch from p to q. o: axis N, out O, number j, strength a, size k, flare.
  const wide1 = (P, s) => P.f / s[2];
  const PAINT = {
    earth(c, P, p, q, o, T) { const s = P.proj(p), e = P.proj(q); if (!s || !e) return; const w = wide1(P, s) * o.k; for (let m = 0; m < 5; m++) { const u = noise(o.j * 5 + m), v = add(add(mid(p, q, u), o.N, 44 * o.k * (noise(o.j + m * 7) - 0.5)), o.O, 44 * o.k * (noise(o.j * 3 + m) - 0.5)), x = P.proj(v), r = (5 + 9 * noise(o.j * 9 + m)) * w; if (x) { disc(c, x[0], x[1], r, rgba('#4a3e54', o.a)); disc(c, x[0] - r * 0.25, x[1] - r * 0.3, r * 0.6, rgba(m % 2 ? '#a08f9c' : '#6ec47a', o.a)); } } },
    water(c, P, p, q, o, T) {
      const s = P.proj(p), e = P.proj(q); if (!s || !e) return; const w = wide1(P, s) * o.k * (o.thick ?? 1) * (40 + 9 * sin(o.j * 0.9 + T * 3) + 6 * sin(o.j * 2.1 - T * 4)) * (0.35 + 0.65 * o.a), dx = e[0] - s[0], dy = e[1] - s[1], l = hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, up = clamp(-ny * 1.6, -1, 1), at = f => [[s[0] + nx * w * f * up, s[1] + ny * w * f * up], [e[0] + nx * w * f * up, e[1] + ny * w * f * up]];
      c.lineCap = 'butt'; line(c, [s, e], rgba('#123f9c', o.a), w); line(c, at(0.08), rgba('#2a78e8', o.a), w * 0.72); line(c, at(0.17), rgba('#5cb4ff', o.a * 0.9), w * 0.36); { const hi = unit((sin(o.j * 1.3 + T * 2.4) + 0.4) * 3); if (hi > 0) line(c, at(0.3), rgba('#eafaff', o.a * 0.85 * hi), w * 0.1); }
      for (let m = 0; m < (o.drops ?? 2); m++) { const f = frac(noise(o.j * 3 + m) + T * 0.7), v = add(mid(p, q, noise(o.j + m)), [0, -1, 0], (18 + 130 * f * f) * o.k), x = P.proj(v); if (x) disc(c, x[0], x[1], (3.4 - 2.4 * f) * wide1(P, x) * o.k + 0.4, rgba('#9fdcff', 0.8 * o.a * (1 - f))); }
    },
    wind(c, P, p, q, o, T) {
      const s = P.proj(p); if (!s) return; const w = wide1(P, s) * o.k, zp = o.zap || 0, pale = zp > 0.5, spike = i => zp * o.k * ((o.j + i) % 2 ? 62 : -8); if (zp) T = lerp(T, 99.8, zp); c.lineCap = 'butt';
      for (let m = 0; m < 5; m++) { const g = i => add(add(i ? q : p, o.N, (m - 2) * 11 * o.k + 5 * o.k * sin((o.j + i) * 0.8 + m * 2 + T * 2)), o.O, 9 * o.k * sin((o.j + i) * 0.55 + m * 1.7 - T * 2.6) + spike(i) * (0.5 + 0.2 * m)), al = 0.3 + 0.5 * zp + (0.7 - 0.5 * zp) * max(0, sin((o.j + 0.5) * 0.42 * (1 + m % 2) - T * 5 + m * 1.9)); line(c, [P.proj(g(0)), P.proj(g(1))].filter(Boolean).length > 1 ? [P.proj(g(0)), P.proj(g(1))] : [], rgba(pale ? (m % 2 ? '#fff0c0' : '#e8c0d8') : m % 2 ? '#ffd8ee' : '#ff9ad0', al * o.a), (4 + m % 3 * 3) * w); }
      for (let m = 0; m < 2; m++) { const i = o.j * 4 + m, v = add(add(mid(p, q, frac(noise(i) + T * 0.8)), o.N, 60 * o.k * (noise(i + 3) - 0.5)), o.O, 50 * o.k * (noise(i + 5) - 0.5)), x = P.proj(v); if (!x) continue; const page = i % 9 === 0, L = (page ? 19 : 11) * w, an = T * (2 + noise(i) * 3) + i, sq = cos(T * 3 + i * 2) * 0.8, cx = cos(an) * L, cy = sin(an) * L; poly(c, page ? [[x[0] - cx - cy * sq, x[1] - cy + cx * sq], [x[0] + cx - cy * sq, x[1] + cy + cx * sq], [x[0] + cx + cy * sq, x[1] + cy - cx * sq], [x[0] - cx + cy * sq, x[1] - cy - cx * sq]] : [[x[0] - cx, x[1] - cy], [x[0] - cy * sq * 0.5, x[1] + cx * sq * 0.5], [x[0] + cx, x[1] + cy], [x[0] + cy * sq * 0.5, x[1] - cx * sq * 0.5]], rgba(page ? '#f4e2bc' : i % 2 ? '#ffb0d8' : '#ff80bc', o.a * min(1, 3 * sin(PI * frac(noise(i) + T * 0.8))))); }
    },
    fire(c, P, p, q, o, T) {
      const s = P.proj(p), e = P.proj(q); if (!s || !e) return; const w = wide1(P, s) * o.k, fl = o.flare || 1; c.lineCap = 'round';
      line(c, [s, e], rgba('#c42a10', 0.75 * o.a), 17 * w); line(c, [s, e], rgba('#ff8a2a', 0.9 * o.a), 9 * w);
      for (let m = 0; m < (LITE ? 2 : 3); m++) { const i = o.j * 3 + m, u = (m + 0.5) / (LITE ? 2 : 3), v = mid(p, q, u), len = (42 + 28 * noise(i)) * fl * (0.78 + 0.22 * sin(T * 8 + i * 2.3)) * o.k * o.a, d = norm(add(add(mul3(o.O, 0.55), [0, 0.8, 0]), sub(q, p), -0.35 / max(1, hypot(...sub(q, p))))), x = P.proj(v), y = P.proj(add(v, d, len)), z = P.proj(add(add(v, d, len * 0.5), o.N, 7 * o.k * sin(T * 6 + i))); if (!x || !y || !z) continue;
        for (const [f, col, W] of [[1, '#ff4a1a', 19], [0.68, '#ff9c30', 12], [0.4, '#ffe9a0', 6]]) { const tx = lerp(x[0], y[0], f), ty = lerp(x[1], y[1], f), hx = lerp(x[0], z[0], f), hy = lerp(x[1], z[1], f), dx = ty - x[1], dy = x[0] - tx, l = hypot(dx, dy) || 1, nx = dx / l * W * w * min(1.5, fl), ny = dy / l * W * w * min(1.5, fl); c.beginPath(); c.moveTo(x[0] - nx, x[1] - ny); c.quadraticCurveTo(hx - nx * 1.1, hy - ny * 1.1, tx, ty); c.quadraticCurveTo(hx + nx * 1.1, hy + ny * 1.1, x[0] + nx, x[1] + ny); c.fillStyle = rgba(col, 0.86 * o.a); c.fill(); } }
      line(c, [s, e], rgba('#ffe6a0', o.a), 3.4 * w); const f = frac(noise(o.j) + T * 0.5), x = P.proj(add(add(mid(p, q, noise(o.j + 2)), [0, 1, 0], 120 * f * o.k), o.O, 30 * f * o.k * sin(o.j))); if (x) disc(c, x[0], x[1], 2.6 * w * (1 - f) + 0.4, rgba('#ffb040', o.a * (1 - f)));
    },
    thunder(c, P, p, q, o, T) {
      const n = 4, z = T * 6 + o.j * 0.37, a0 = floor(z), u = z - a0, off = (i, m, b) => (i % n === 0 ? noise(o.j + i / n + m * 31 + b * 7.7) : noise(o.j * 4 + i + m * 17 + b * 7.7)) - 0.5, pts = m => { const r = []; for (let i = 0; i <= n; i++) { const amp = 34 * o.k * (o.flare || 1), h = lerp(off(i, m, a0), off(i, m, a0 + 1), u), g = lerp(off(i, m + 5, a0), off(i, m + 5, a0 + 1), u), s = P.proj(add(add(mid(p, q, i / n), o.N, h * amp), o.O, g * amp)); if (!s) return null; r.push(s); } return r; };
      const w0 = P.proj(p); if (!w0) return; const w = wide1(P, w0) * o.k; c.lineCap = 'round'; for (const m of [0, 1]) { const l = pts(m); if (!l) continue; if (!m) line(c, l, rgba('#ffb020', 0.34 * o.a), 22 * w); line(c, l, rgba('#ffd84a', (m ? 0.7 : 0.95) * o.a), (m ? 3.6 : 8) * w); if (!m) line(c, l, rgba('#fffbe0', o.a), 3.4 * w); }
    }
  };

  // ---- The stones of the earth circle: some split when the thunder hits them, and trees grow on them when it rains. ----
  const STONES = LITE ? 9 : 13, HIT = 3;
  const stoneM = lazy(() => list(4, k => { const M0 = ball0(1, 's', LITE ? 7 : 9, LITE ? 5 : 6), V = M0.V.map(v => { const q = noise(round(v[0] * 9) + round(v[1] * 9) * 7 + round(v[2] * 9) * 13 + k * 50); return mul3(v, 0.74 + 0.36 * q); }), pick = n => n[1] > 0.52 ? mats.matte('#7ccf84', { wrap: 0.4 }) : n[1] > 0.15 ? mats.matte('#a08f9e', { wrap: 0.4, emit: 0.1 }) : mats.matte('#84728a', { wrap: 0.4, rim: 0.3, emit: 0.1 }); return { all: facet({ V, F: M0.F }, pick), half: sides.map(d => facet({ V: V.map(v => [d > 0 ? max(0, v[0]) : min(0, v[0]), v[1], v[2]]), F: M0.F }, n => abs(n[0]) > 0.97 ? mats.matte('#a89098') : pick(n))) }; }));
  const TILTS = lazy(() => list(STONES, i => ({ k: i % 4, s: 44 + 13 * noise(i * 5), y: noise(i * 3) * tau, w: 0.2 + 0.25 * noise(i * 9), t: 58.2 + i * 1.7 / STONES })));
  const stoneA = (g, i) => i / STONES * tau + g.spin;
  function stones(items, b, P, B, T, W, G, mask) {
    const g = G[0], grow = rise(T, 142.4, 145), bloomA = rise(T, 143, 145.6), late = T >= A3, quake = hold(T, 102.5, 103.4, 104.5, 104.7);
    TILTS().forEach((q, i) => {
      const u = go(T, q.t, q.t + 1.6); if (u <= 0) return; const a1 = stoneA(g, i), home1 = on(g, a1), x0 = -206 + 330 * cos(i * 2.4), z0 = 560 + 260 * sin(i * 2.4), from = [x0, ground(x0, z0) - 34, z0], e = 1 - (1 - u) ** 2.4; let at = mid(from, home1, e); if (quake > 0) at = add(at, norm(sub(home1, g.C)), 9 * quake * sin(T * 37 + i * 2));
      const clk = T, free = g.open, R = turn(0.3 * sin(clk * q.w + i) * free, q.y + clk * q.w * free - (free < 1 ? (1 - free) * 0 : 0), 0.3 * cos(clk * q.w * 1.3 + i) * free), s = q.s * g.k * g.stone * (0.6 + 0.4 * u) * g.a * (i === HIT ? lerp(1.45, 1, g.open) : 1), fly = i === HIT ? thrown(T, home1, G, mask) : null;
      const halves = (ps, sp, seam) => { sides.forEach((d, j) => items.push(...faces(b, P, stoneM()[q.k].half[j], { at: ps[j], R: mul(R, turn(0, 0, -d * 0.5 * sp)), scale: s }, B))); if (seam && s > 6) items.push({ d: min(away(P, ps[0]), away(P, ps[1])) - s, draw: () => { const c0 = mid(ps[0], ps[1], 0.5); for (let m = 0; m < 5; m++) { const v = -0.6 + m * 0.3; line(b, [P.proj(at3(c0, R, s, [-0.22, v, -0.86])), P.proj(at3(c0, R, s, [0.22, v + 0.1, -0.86]))].filter(Boolean), GREEN, 2.4); } } }); };
      if (fly && fly.apart) return halves(fly.apart, fly.split, fly.split < 0.1); if (fly) { at = fly.at; if (!fly.whole) { items.push(...faces(b, P, stoneM()[q.k].all, { at, R: mul(R, turn(...fly.turn)), scale: s }, B)); return; } }
      if (i === HIT && T > 138.3) halves(sides.map(d => at3(at, R, 1, [d * 38 * 0.06 * g.k, 0, 0])), 0.06, true); else items.push(...faces(b, P, stoneM()[q.k].all, { at, R, scale: s }, B));
      if (i === 0 && !late) treeOn(items, b, P, B, T, g, at, [g.X1[0], g.Y1[0], -g.nf[0], g.X1[1], g.Y1[1], -g.nf[1], g.X1[2], g.Y1[2], -g.nf[2]], s);
      if (grow > 0 && i % (LITE ? 2 : 1) === 0 && s > 6 && !(fly)) { const t1 = unit(grow * 1.4 - 0.4 * noise(i)); if (t1 > 0) items.push(...faces(b, P, trunk1(), { at: at3(at, R, s, [0, 0.62, 0]), R, scale: s * 0.62 * t1 }, B), ...faces(b, P, crowns()[i % 3], { at: at3(at, R, s, [0, 0.62 + 1.1 * t1, 0]), R, scale: s * 0.72 * t1 }, B, { look: leafL()[i % 3][round(30 * bloomA)] })); }
      if (u < 1) for (let m = 0; m < 7; m++) { const f = frac(noise(i * 9 + m) + T * 0.8), v = add(at, [40 * (noise(m + i) - 0.5), -30 - 220 * f * f, 40 * (noise(m * 3 + i) - 0.5)]); items.push({ d: away(P, v), draw: () => { const x = P.proj(v); if (x) disc(b, x[0], x[1], (3 + 5 * noise(m)) * wide1(P, x) * (1 - 0.6 * f), rgba('#5a4038', 1 - f)); } }); }
    });
  }
  // Fish that ride in the water, and jump the gap when it is torn.
  function fishes(items, b, P, T, g, a) {
    a *= T < A3 ? unit(g.thick * 3 - 1.4) : 1; if (a <= 0.02) return; const T1 = T, few = T < A3 && g.open < 0.5 ? 2 : 4; for (let i = 0; i < few; i++) { const an = g.spin * 3 + i * 1.7 + T1 * 0.35, hop = t => 0.25 * max(0, sin(t * 1.7 + i * 2)) ** 3 * 120 * g.k, p = add(on(g, an), [0, 1, 0], hop(T1)), q = add(on(g, an + 0.07), [0, 1, 0], hop(T1 + 0.12)); items.push({ d: lerp(away(P, g.C) - 20, away(P, p) - 30 * g.k, g.open), draw: () => {
      const s = P.proj(p), e = P.proj(q); if (!s || !e) return; const dx = (e[0] - s[0]), dy = (e[1] - s[1]), l = hypot(dx, dy) || 1, k = 19 * wide1(P, s) * g.k, ux = dx / l * k, uy = dy / l * k, wag = 0.35 * sin(T * 9 + i); const at = (x, y) => [s[0] + ux * x - uy * y, s[1] + uy * x + ux * y]; poly(b, [at(1.5, 0), at(0.7, 0.5), at(-0.5, 0.42), at(-1.2, wag * 0.4), at(-0.5, -0.42), at(0.7, -0.5)], rgba(i % 2 ? '#ff9a5a' : '#ffe9d8', a)); poly(b, [at(-1.1, wag * 0.4), at(-2, 0.6 + wag), at(-1.7, wag), at(-2, -0.6 + wag)], rgba('#ff7a4a', a)); disc(b, ...at(0.95, 0.12), k * 0.1, rgba(black, a)); } }); }
  }

  // Where each element comes from, and the stretch it crosses to join its circle.
  const SOURCE = [null, [-620, GR + 6, riverZ(-620)], [900, 60, 200], [52, 310, -14], [240, 2500, 1300]];
  function ringItems(items, b, P, T, W, S, front, G, mask) {
    for (let i = 0; i < 5; i++) {
      const q = RING[i], g = G[i], t0 = ARRIVE[i]; if (T < t0 || g.a <= 0) continue; const seg1 = tau / q.n, flare = g.flare, whole = 1 - rise(W, 139, 141.6), dC = away(P, g.C);
      // The way there.
      if (SOURCE[i]) { const u = (T - t0) / 1.8, tail = go(T, t0 + 1.8, t0 + 3.4); if (tail < 1) { const A = SOURCE[i], Z = on(g, g.spin), M = i === 1 ? add(mid(A, Z, 0.5), [-500, -260, -240]) : i === 2 ? add(mid(A, Z, 0.5), [380, 100, -320]) : i === 3 ? add(mid(A, Z, 0.5), [180, -160, -260]) : add(mid(A, Z, 0.4), [-160, 60, -200]), cv = v => { const a = mid(A, M, v), c = mid(M, Z, v); return mid(a, c, v); }, n = LITE ? 22 : 34; for (let j = 0; j < n; j++) { const v = j / n; if (v > u || v < tail) continue; const p = cv(v), e = cv(min(1, v + 1 / n)), t1 = norm(sub(e, p)), O = norm(cross(t1, [0.2, 1, 0.1])), Nn = cross(O, t1), k = lerp(0.55, 1, v), o = { N: Nn, O, j, a: unit((u - v) * n * 0.5) * unit((v - tail) * n * 0.5 + (tail > 0 ? 0 : 1)), k }; items.push({ d: away(P, p), draw: () => PAINT[q.el](b, P, p, e, o, T) }); } } }
      for (let j = 0; j < q.n; j++) {
        const head = g.fill * (q.n + 2) - j; if (head <= 0) break; const a = min(1, head), a0 = j * seg1 + g.spin, rr = g.r, p = on(g, a0, rr), e = on(g, a0 + seg1 * 1.05, rr), O = norm(sub(p, g.C)), o = { N: g.N, O, j, a: a * lerp(1, g.dim, 0.6) * (i === 3 ? g.lit : 1), k: g.k, flare, thick: g.thick, drops: g.thick < 0.5 || (LITE && g.open < 0.5) ? 1 : 2, zap: g.zap }, m = on(g, a0 + seg1 / 2);
        items.push({ d: lerp(dC, away(P, m), g.open), draw: () => {
          const runeA = min(1, head) * g.dim * lerp(0.35, 1, i === 3 ? g.lit : 1) * whole, r1 = g.r - 36 * g.k, r2 = g.r + 34 * g.k;
          if (runeA > 0.02) { b.lineCap = 'butt'; hoop(b, P, g.C, g.U, g.V, r1 - 13 * g.k, a0, a0 + seg1, 3, tint(q.col, white, 0.25), 3.4 * g.k, 0.9 * runeA, q.col); if (i !== 3) hoop(b, P, g.C, g.U, g.V, r2, a0, a0 + seg1, 3, q.col, 2.8 * g.k, 0.8 * runeA); if (j % 2 === 0 || q.n < 20) { const c0 = on(g, a0 + seg1 / 2, r1 + 1), rad = norm(sub(c0, g.C)), tg = cross(g.N, rad); sign(b, P, GLYPHS[(j * 5 + i * 3) % 8], c0, mul3(tg, 12 * g.k), mul3(rad, 11 * g.k), tint(q.col, white, 0.6), 3.4 * g.k, runeA, 0); } }
          if (i === 3 && g.lit < 1) { const s = P.proj(p), z = P.proj(e); if (s && z) { b.lineCap = 'round'; const w = wide1(P, s) * g.k; line(b, [s, z], rgba('#1d1418', a * (1 - g.lit)), 24 * w); line(b, [s, z], rgba('#4a3a40', a * (1 - g.lit)), 12 * w); if (j % 5 === 0) line(b, [s, z], rgba('#ff6a2a', a * (1 - g.lit) * (0.35 + 0.25 * sin(T * 3 + j))), 5 * w); } }
          if (o.a > 0.02) PAINT[q.el](b, P, p, e, o, T);
        } });
      }
      if (i === 0) { const own = []; stones(own, b, P, front.B, T, W, G, mask); if (g.open < 1) for (const o of own) o.d -= 60 * (1 - g.open); items.push(...own); } if (g.eyes > 0) items.push({ d: dC + 1, draw: () => faceOf(b, P, g, i, T) }); if (i === 1) fishes(items, b, P, T, g, g.fill * g.a * whole);
      const lit = g.fill * g.a * g.dim * (i === 3 ? g.lit : 1); if (lit > 0.05 && i > 2) front.push(c => lay(c, () => { for (let m = 0; m < 6; m++) spot(c, P, on(g, m / 6 * tau + g.spin), 150 * g.k, q.col, 0.2 * lit); }));
    }
    if (T < A3) { tableItems(items, b, P, T, G, mask); quarrelFx(items, b, P, T, G, mask); return; }
    rimItems(items, b, P, W, S, G);
  }
  // Once they lie in one plane: a gold rim and a star with the mask in its middle hold them together. T: the third act's own clock.
  function rimItems(items, b, P, T, S, G) {
    // Once they lie in one plane: a gold rim and a star with the mask in its middle hold them together.
    const one = rise(T, 121.8, 123.6) * S.a, w = go(T, 122, 124); if (one > 0) { const g = G[4], k = S.k, turnS = 0.05 * (T - 122), n = 16, gone = 1 - rise(T, 139, 141.4);
      for (let j = 0; j < 24; j++) { if (j / 24 > w) break; const a0 = j / 24 * tau, m = on(g, a0 + 0.13, 668 * k); items.push({ d: away(P, m), draw: () => { b.lineCap = 'butt'; hoop(b, P, g.C, g.U, g.V, 668 * k, a0, a0 + tau / 24, 3, '#ffe2a0', 7 * k, gone, gold); hoop(b, P, g.C, g.U, g.V, 690 * k, a0, a0 + tau / 24, 3, gold, 2.6 * k, gone); hoop(b, P, g.C, g.U, g.V, 192 * k, a0, a0 + tau / 24, 3, '#ffe2a0', 4.6 * k, gone, gold); } }); }
      for (let j = 0; j < n; j++) { const a0 = j / n * tau + turnS, a1 = (j + 6) / n * tau + turnS, p = on(g, a0, 655 * k), e = on(g, a1, 655 * k); items.push({ d: away(P, mid(p, e, 0.5)) + 26 * k, draw: () => { const e1 = mid(p, e, unit(w * 1.6 - 0.3)); seg(b, P, p, e1, rgba(magenta, 0.24 * one * gone), 13 * k * P.f / max(200, away(P, p))); seg(b, P, p, e1, rgba('#ffd890', 0.62 * one * gone), 2.6 * k * P.f / max(200, away(P, p))); } }); } }
  }
  // ---- The quarrel. Five small circles sit round one gold table with the mask in the middle, held up by a thread from each. ----
  // Each wrongs the one before it on the table: fire burns earth's tree, water puts fire out, wind blows water away, thunder
  // shocks wind, earth throws a stone at thunder. Every wrong snaps the arc of gold between those two; after the fifth nothing
  // holds the mask. Then the same five pairs put it right, and the circle closes again.
  // The film's clock is T. The third act, the sky and the light keep the clock they were made on: T less LONGER.
  const LONGER = 30, A3 = ACT3 + LONGER, OPENS = 141.4, SEAT = 350, HOOP = 112, TILT = 0.36;
  const EX = [1, 0, 0], EY = [0, cos(TILT), sin(TILT)], EN = [0, sin(TILT), -cos(TILT)];
  const [EARTH, WATER, WIND, FIRE, THUNDER] = [0, 1, 2, 3, 4], PLACE = [-126, 90, 18, 162, -54].map(d => d * PI / 180), ARRIVE = [57.2, 61.4, 65.4, 69.4, 73.4];
  // The arcs of the table: between which two, when it snaps, when it is whole again.
  const ARCS = [[EARTH, FIRE, 86.5, 126.9], [FIRE, WATER, 90.3, 122.9], [WATER, WIND, 95.3, 131.1], [WIND, THUNDER, 100.3, 134.9], [THUNDER, EARTH, 105.2, 139.2]];
  const CLONK = 105.9, DROP = 109, LAND = 111.6;
  // A value that holds until the next key and then goes there in its own time: [t, value, seconds].
  const track = keys => T => { let v = keys[0][1]; for (let i = 1; i < keys.length; i++) { const [t, to, d = 0.35] = keys[i]; if (T <= t) break; const u = rise(T, t, t + d); v = u >= 1 ? to : v.map((x, k) => lerp(x, to[k], u)); } return v; };
  const table = T => add(MID, [0, -960, -50], hold(T, 136.2, 138.4, 140.3, 143.8));
  const alone = T => rise(T, 112.4, 116.6);
  // Where each has moved from its seat, along the table (right, up) and out of it.
  const GO = [
    track([[0, [0, 0, 0]], [103.9, [-46, -14, 0], 0.45], [104.55, [44, 6, 30], 0.22], [105.3, [0, 0, 0], 0.7], [112.4, [-130, -40, 0], 4], [123.4, [0, 0, 0], 1.6]]),
    track([[0, [0, 0, 0]], [87.7, [-92, 34, 30], 0.8], [90.5, [0, 0, 0], 1], [94.3, [-66, 24, 0], 0.4], [96, [0, 0, 0], 1], [112.4, [30, 120, 0], 4], [118.8, [-118, 0, 20], 1.5], [123.2, [0, 0, 0], 1.2]]),
    track([[0, [0, 0, 0]], [93.1, [66, -24, 0], 0.9], [94.05, [-52, 26, 20], 0.25], [96.2, [0, 0, 0], 0.7], [97.3, [90, 70, 20], 0.6], [97.9, [40, -90, 40], 0.5], [98.4, [-24, -206, 40], 0.35], [98.8, [30, -30, 0], 0.5], [112.4, [150, 50, 0], 4], [127.4, [0, 20, 0], 1.6]]),
    track([[0, [0, 0, 0]], [82.2, [0, 46, 0], 0.24], [82.5, [0, 0, 0], 0.24], [82.9, [10, 64, 0], 0.26], [83.2, [0, 0, 0], 0.26], [83.7, [106, -74, 0], 0.7], [85.3, [-30, 60, 0], 0.4], [86, [0, 0, 0], 0.7], [89, [-26, -46, 0], 0.5], [92, [0, -20, 0], 0.9], [112.4, [-150, 10, 0], 4], [118.8, [-20, -20, 0], 1.5], [122.2, [0, 50, 0], 0.28], [122.5, [0, 0, 0], 0.3], [123.8, [96, -52, 0], 1], [127.2, [0, 0, 0], 1.2]]),
    track([[0, [0, 0, 0]], [98.62, [44, -30, 0], 0.2], [99.2, [0, 0, 0], 0.4], [104.86, [30, 200, 0], 0.2], [106.6, [0, 0, 0], 0.7], [112.4, [130, -50, 0], 4], [132, [30, 70, 0], 1], [135, [0, 0, 0], 0.9]])
  ];
  // Whom each looks at: -1 out at us, 5 the mask, 6 the ground below, 7 away from everyone, 8 up.
  const EYE = [
    [[0, 5], [77, -1], [79, 5], [83.6, 3], [84.9, 8], [87.8, 3], [92, 1], [98, 4], [106, 5], [109, 6], [113, 7], [123.4, 3], [124.4, 8], [127, 3], [131.5, 4], [135.2, 4], [136, 6], [139.6, 5]],
    [[0, 5], [77, -1], [79, 5], [84.6, 0], [87.3, 3], [93.2, 2], [96.4, 2], [99, 4], [103, 0], [106, 5], [109, 6], [113, 7], [118.2, 3], [127.4, 2], [131.4, -1], [133, 2], [135.8, 6], [139.6, 5]],
    [[0, 5], [70, 3], [77, -1], [79, 5], [84.6, 0], [88.4, 3], [92.6, 1], [96.4, -1], [98.4, 4], [99.8, -1], [103, 0], [106, 5], [109, 6], [113, 7], [127, 1], [131.6, 4], [135.8, 6], [139.6, 5]],
    [[0, 5], [76, -1], [79, 5], [82, -1], [83.5, 0], [85.9, 8], [87.6, 1], [90.6, -1], [92.6, 1], [94, 2], [98, 4], [103, 0], [106, 5], [109, 6], [113, 7], [119.8, 1], [123.4, 0], [128, 1], [133, 4], [135.8, 6], [139.6, 5]],
    [[0, 5], [77, -1], [79, 5], [84.6, 0], [88.4, 3], [93.6, 1], [98, 2], [101, -1], [102.8, 0], [105.9, 5], [109, 6], [113, 7], [131.4, 2], [135.2, 0], [136, 6], [139.6, 5]]
  ];
  // The eyes: how open, how cross (sad below 0), how much of a smile, how wide.
  const calm = [0.8, 0, 0, 1], glad = [0.9, 0, 0.8, 1], shock = [1, 0, 0, 1.28], cross1 = [0.72, 0.85, 0, 1], sad = [0.6, -0.8, 0, 0.95], shut = [0.04, -0.3, 0, 0.9];
  const MOOD = [
    track([[0, [0, 0, 0, 0.8]], [60.2, [0.5, 0, 0, 1], 0.7], [77.6, [0.7, 0, 0.7, 1], 0.6], [82, [0.5, 0, 0, 1]], [85.1, shock, 0.5], [86.3, sad, 0.5], [88, [0.5, 0, 0, 1], 0.6], [97, [0.5, 0.2, 0, 1]], [102.3, [0.62, 1, 0, 1.06], 0.8], [105.3, cross1], [106, shock, 0.12], [108, sad], [113, shut, 1], [123.6, sad, 0.6], [125, [0.95, 0, 0, 1.15], 0.6], [126.2, glad], [135.2, calm], [136, sad], [139.4, glad]]),
    track([[0, [0, 0, 0, 0.8]], [64.4, calm, 0.3], [77.6, glad, 0.5], [82, calm], [84.9, [0.9, 0.3, 0, 1]], [87.2, cross1], [90.6, [0.5, 0.2, 0.7, 1]], [93.4, calm], [94.4, shock, 0.12], [96.6, sad], [106, shock, 0.12], [108, sad], [113, shut, 1], [118.2, sad, 0.6], [122, glad, 0.5], [127.6, [0.7, -0.5, 0, 1]], [129, [1, 0, 0, 1.12]], [130.8, glad], [135.8, sad], [139.4, glad]]),
    track([[0, [0, 0, 0, 0.8]], [68.4, [0.9, 0, 0.3, 1.05], 0.2], [77.6, glad, 0.4], [82, calm], [88.6, [0.95, 0, 0, 1.1]], [92.6, cross1], [93.2, [0.2, 0.3, 0, 1]], [94.05, cross1, 0.15], [96, glad], [98.75, calm, 0.2], [99.75, shock, 0.08], [102.6, [1, -0.3, 0, 1.2]], [106, shock, 0.12], [108, sad], [113, shut, 1], [127, sad, 0.6], [128.2, [0.35, -0.3, 0.3, 1]], [131, calm], [133.1, [0.95, -0.4, 0, 1.1]], [134.2, glad], [135.8, sad], [139.4, glad]]),
    track([[0, [0, 0, 0, 0.8]], [72.4, [1, 0, 0, 1.1], 0.15], [74, calm], [77.6, glad, 0.3], [82, [0.95, 0, 0.6, 1.1]], [84.9, shock, 0.1], [86.2, [0.75, -0.3, 0, 0.95]], [88.5, shock, 0.12], [89.3, [0.1, 0, 0, 1], 0.2], [90.7, [1, 0, 0, 1.25], 0.12], [92, [0.8, 0.6, 0, 1]], [94.4, glad], [98, [0.8, 0, 0, 1]], [106, shock, 0.12], [108, sad], [113, shut, 1], [119.9, sad, 0.5], [121.7, shock, 0.2], [122.5, glad], [123.8, [0.8, -0.5, 0, 1]], [126, glad], [135.8, sad], [139.4, glad]]),
    track([[0, [0, 0, 0, 0.8]], [76.2, [1, 0, 0, 1.1], 0.08], [77.6, glad, 0.3], [82, calm], [88.6, [0.6, 0, 0.6, 1]], [93.6, calm], [98.5, [0.05, 0, 0, 1], 0.08], [98.95, cross1, 0.15], [100.6, [0.8, 0.2, 0.9, 1], 0.2], [103, calm], [104.66, shock, 0.1], [106, shock, 0.1], [108, sad], [113, shut, 1], [131.6, sad, 0.4], [134, glad], [135.2, calm], [136, sad], [139.4, glad]])
  ];
  const burnt = T => rise(T, 84.7, 86.1) * (1 - rise(T, 125, 126.6)), doused = T => rise(T, 88.7, 89.7) * (1 - rise(T, 121.4, 122.5)), parched = T => 0.9 * rise(T, 94.3, 95.6) - 0.24 * rise(T, 120.3, 121.5) * (1 - rise(T, 128.8, 130.9)) - 0.9 * rise(T, 128.8, 130.9), zapped = T => rise(T, 99.72, 99.86) * (1 - rise(T, 133.3, 134.4));
  const puffUp = T => 1 + 0.26 * hold(T, 93.1, 94, 94.05, 94.4), lonely = T => hold(T, 108.6, 113, 117.6, 119), showOff = T => 0.9 * hold(T, 82, 83, 84.9, 85.4) - 0.45 * hold(T, 122.4, 123.4, 126.8, 127.6);
  // How each one is when it does nothing at all.
  function fidget(i, T) {
    const q = 1 - 0.6 * lonely(T);
    if (i === EARTH) { const m = hold(T, 102.5, 103.4, 104.5, 104.7); return [4 * sin(T * 0.7) + 5 * m * sin(T * 31), 5 * sin(T * 0.5) - 12 * thud(T, 60.4, 0.8) + 4 * m * sin(T * 27), 0, 0.03 * sin(T * 0.6)]; }
    if (i === WATER) return [15 * sin(T * 1.1) * q, 7 * cos(T * 2.2) * q, 0, 0.2 * sin(T * 1.1 + 0.6) * q + 0.5 * hold(T, 87.9, 88.7, 90, 90.7) + 0.05 * sin(T * 30) * hold(T, 95.8, 96.1, 97, 98)];
    if (i === WIND) { const z = 1 - zapped(T), s = 3.5 * zapped(T) * sin(T * 34) * (0.3 + 0.7 * (1 - rise(T, 100.6, 103))); return [30 * sin(T * 1.9) * q * z + s, 22 * sin(T * 3.8) * q * z, 0, 0.3 * sin(T * 1.9) * q * z]; }
    if (i === FIRE) { const h = 1 - doused(T); return [6 * sin(T * 2.3) * q, 26 * abs(sin(T * 2.6)) ** 1.4 * h * q - 8 + 3 * doused(T) * sin(T * 26) * hold(T, 89.6, 90, 92.6, 94), 0, 0.1 * sin(T * 2.6) * h * q - 0.16 * doused(T)]; }
    const s = floor(T / 0.55), u = rise(T, s * 0.55, s * 0.55 + 0.1), z = j => [30 * (noise(j * 3) - 0.5), 30 * (noise(j * 5 + 1) - 0.5)], a = z(s - 1), b = z(s), l = 9 * hold(T, 100.7, 100.9, 102, 102.4) * abs(sin(T * 9)); return [lerp(a[0], b[0], u) * q, lerp(a[1], b[1], u) * q + l, 0, 0.1 * (noise(s) - 0.5)];
  }
  const rotTo = (a, b) => { const k = cross(a, b), c0 = dot(a, b); return v => add(add(mul3(v, c0), cross(k, v)), k, dot(k, v) / (1 + c0)); };
  const seatDir = i => add(mul3(EX, cos(PLACE[i])), EY, sin(PLACE[i])), seatAt = (i, T) => { const g = GO[i](T), w = fidget(i, T), C = add(table(T), seatDir(i), SEAT); return add(add(add(C, EX, g[0] + w[0]), EY, g[1] + w[1]), EN, g[2] + w[2]); };
  // Every circle at T, as the third act knows them, with what they are like here.
  function circles(T, W, S, P, mask) {
    if (T >= A3) return RING.map((q, i) => ({ ...ringAt(i, W, S), open: 1, stone: 1, eyes: 0, lit: 1, thick: 1, zap: 0, dim: 1, flare: 1 }));
    const seats = RING.map((q, i) => seatAt(i, T));
    return RING.map((q, i) => {
      const end = ringAt(i, max(W, OPENS - LONGER), S), u0 = seatDir(i), sg = dot(end.N, u0) < 0 ? -1 : 1, t = T - i * 0.12, face1 = rise(t, OPENS, OPENS + 0.9), out = rise(t, OPENS + 0.6, OPENS + 1.7), wide2 = rise(t, OPENS + 1.2, A3 - 0.7), C0 = seats[i], w = fidget(i, T);
      // Toward us, leaning to whom it looks at.
      let to = 5, was = 5, tt = 0; for (const [a, b] of EYE[i]) if (T >= a) { was = to; to = b; tt = a; } const spotOf = j => j === -1 ? P.pos : j === 5 ? mask : j === 6 ? add(C0, [0, -900, -60]) : j === 7 ? add(C0, u0, 900) : j === 8 ? add(C0, [-40, 700, -120]) : seats[j];
      const gz = norm(mid(norm(sub(spotOf(was), C0)), norm(sub(spotOf(to), C0)), rise(T, tt, tt + (i === EARTH ? 0.7 : 0.3)))), cam = norm(sub(P.pos, C0)), back = alone(T) * (1 - rise(T, i === WATER ? 118 : i === FIRE ? 119.4 : i === EARTH ? 123 : i === WIND ? 126.6 : 131, i === WATER ? 119 : i === FIRE ? 120.4 : i === EARTH ? 124 : i === WIND ? 127.6 : 132));
      const nf = norm(add(add(cam, gz, 0.42), u0, 1.5 * back)), n1 = face1 < 1 ? norm(mid(nf, u0, face1)) : norm(mid(u0, mul3(end.N, sg), wide2)), frame0 = v => face1 < 1 ? rotTo(u0, n1)(rotTo(mul3(end.N, sg), u0)(v)) : rotTo(mul3(end.N, sg), n1)(v), U = norm(frame0(end.U)), N = norm(frame0(end.N)), V = cross(U, N);
      const rho = lerp(hypot(SEAT, HOOP), q.r, out), ang = lerp(atan2(HOOP, SEAT), PI / 2, wide2), T0 = table(T), onSphere = add(T0, n1, rho * cos(ang)), size1 = 1 + 0.07 * sin(T * 2 + i) * (i === WIND ? 1 : 0.3), puff = i === WIND ? puffUp(T) : 1;
      const C = mid(C0, onSphere, face1), r = out > 0 || face1 >= 1 ? rho * sin(ang) : HOOP * lerp(size1 * puff, 1, face1), right = norm(cross([0, 1, 0], mul3(nf, -1))), up0 = cross(mul3(nf, -1), right), roll = w[3], X1 = add(mul3(right, cos(roll)), up0, sin(roll)), Y1 = add(mul3(right, -sin(roll)), up0, cos(roll));
      const born = T - ARRIVE[i], own = [0.16, -0.5, 1.5, -0.9, 0.7][i] * (1 - 0.8 * lonely(T)); let spin = end.spin + own * (T - A3) * (1 - wide2); if (i === WIND) spin -= 1.5 * (min(T, 134.4) - 99.8) * (T > 99.8 ? 1 : 0) * 0;
      if (i === EARTH) { const top = atan2(dot(Y1, V), dot(Y1, U)) + 0.05 * sin(T * 0.8); let d = (top - end.spin) % tau; if (d > PI) d -= tau; if (d < -PI) d += tau; spin = end.spin + d * (1 - wide2); }
      return { U, V, N, C, r, k: lerp(0.52, 1, wide2), spin, a: 1, fill: unit((born - 1.7) / 1.5), open: wide2, stone: lerp(1.02, 1, wide2), X1, Y1, nf, gz, eyes: rise(born, 2.7, 3) * (1 - face1), mood: MOOD[i](T), lit: i === FIRE ? 1 - doused(T) : 1, thick: i === WATER ? max(0.1, 1 - parched(T)) : 1, zap: i === WIND ? zapped(T) : 0, dim: 1 - 0.5 * lonely(T), flare: i === FIRE ? 1 + showOff(T) : i === THUNDER ? 1 + 1.1 * hold(T, 98.9, 99.6, 99.8, 100.6) + 0.6 * hold(T, 104.7, 105, 105.4, 106) : 1 };
    });
  }
  // The face in a circle: a darker pane with two eyes that show what it thinks of the others.
  function faceOf(b, P, g, i, T) {
    const e = g.eyes; if (e <= 0.01) return; const [op, sl, sm, wd] = g.mood, q = RING[i], bl = frac(T / (3.1 + i * 0.37) + i * 0.3), blink = bl < 0.05 ? 1 - sin(bl / 0.05 * PI) : 1, open1 = op * blink, gx = dot(g.gz, g.X1), gy = dot(g.gz, g.Y1), pt = (x, y, z = 2) => add(add(add(g.C, g.X1, x), g.Y1, y), g.nf, z);
    const front1 = dot(g.nf, sub(P.pos, g.C)) > 0; if (!front1) return; const R0 = g.r - 26;
    flat(b, P, list(20, j => pt(cos(j / 20 * tau) * R0, sin(j / 20 * tau) * R0, 0)), rgba(tint(deep(q.col, 0.26), '#17141f', 0.8 * (1 - g.lit) + (i === WATER ? 0.45 * (1 - g.thick) : 0) + 0.3 * (1 - g.dim)), 0.84 * e));
    for (const d of sides) {
      const w = 17 * wd * (i === EARTH ? 1.15 : 1), h = 27 * wd * (i === EARTH ? 0.86 : 1), cx = d * 30 + 13 * gx, cy = 12 * gy + 2, top = x => max(h * (2 * open1 - 1) + sl * 0.85 * x * d, bot(x) + 4), bot = x => -h * (0.3 + 0.7 * open1) + sm * h * 1.15 * (1 - 0.55 * (x / w) ** 2), eye = (k, ox, oy) => list(14, j => { const x = cos(j / 14 * tau) * w * k + ox, y = clamp(sin(j / 14 * tau) * h * k + oy, bot(x), top(x)); return pt(cx + x, cy + y); });
      flat(b, P, eye(1.22, 0, 0), rgba(deep(q.col, 0.14), 0.8 * e)); flat(b, P, eye(1, 0, 0), rgba(tint(q.col, white, 0.78), e));
      if (open1 > 0.3 && sm < 0.6) flat(b, P, eye(0.5, 6 * gx * wd, 9 * gy * wd), rgba(deep(q.col, 0.1), e * unit((open1 - 0.3) * 6) * unit((0.6 - sm) * 5)));
    }
  }
  // Earth's little tree: on its topmost stone. It burns to a twig, and buds again.
  function treeOn(items, b, P, B, T, g, at, R, s) {
    const u = rise(T, 60.6, 62.4) * (1 - g.open), f = burnt(T), up = Y => add(at, g.Y1, Y); if (u <= 0.02) return; const RT = mul(R, [1, 0, 0, 0, 1, 0, 0, 0, 1]), top = up(s * 0.7 + 78 * u), crown = u * (1 - f) + 0.0, pink = unit(1 - (T > 110 ? 1 - rise(T, 125.8, 127.4) : 0)) * (1 - rise(T, 84.6, 85.2) * (1 - rise(T, 125, 126)));
    const nearer = L => { for (const f of L) f.d -= 70; return L; }; items.push(...nearer(faces(b, P, trunk1(), { at: up(s * 0.55), R: RT, scale: 64 * u }, B))); if (crown > 0.03) items.push(...nearer(faces(b, P, crowns()[0], { at: top, R: RT, scale: 50 * crown }, B, { look: f > 0.02 && T < 100 ? burntL()[round(10 * f)] : leafL()[0][round(30 * pink)] })));
    if (f > 0.5) items.push({ d: away(P, top) - 90, draw: () => { for (const [x, y, y0] of [[-27, 80, 44], [22, 92, 56], [4, 112, 4]]) { const p = P.proj(up(s * 0.55 + y0)), q = P.proj(add(up(s * 0.55 + y), g.X1, x)); if (p && q) line(b, [p, q], rgba('#1c1218', unit(f * 2 - 1)), 7 * P.f / p[2]); } } });
    const hot = hold(T, 84.5, 84.9, 85.6, 86.2); if (hot > 0.02) items.push({ d: away(P, top) - 130, draw: () => { for (const [x, k, j] of [[-24, 0.8, 0], [23, 0.9, 1], [0, 1.2, 2]]) flameAt(b, P, add(add(top, g.X1, x), g.Y1, -26), g.Y1, g.X1, 112 * k * hot, T * 7 + j * 2); } });
  }
  const burntL = lazy(() => list(11, i => ({ leaf: mats.matte(tint('#c98aa0', '#1c1218', unit(i / 6))) })));
  function flameAt(c, P, p, up, rt, h, ph) { for (const [f, col, w] of [[1, '#ff4a1a', 0.34], [0.68, '#ff9c30', 0.23], [0.4, '#ffe9a0', 0.12]]) { const lean = 0.14 * sin(ph) * h, a = P.proj(add(p, rt, -w * h)), z = P.proj(add(p, rt, w * h)), t = P.proj(add(add(p, up, h * f), rt, lean * f)), m1 = P.proj(add(add(p, up, h * f * 0.4), rt, -w * h * 1.1)), m2 = P.proj(add(add(p, up, h * f * 0.4), rt, w * h * 1.1)); if (!a || !z || !t || !m1 || !m2) return; c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(m1[0], m1[1], t[0], t[1]); c.quadraticCurveTo(m2[0], m2[1], z[0], z[1]); c.fillStyle = col; c.fill(); } }
  // The stone that earth throws: off thunder's spark, onto the mask, and in two pieces down to the grass.
  const SWAT = [246, 872, 566], LIE = [[-186, -8, 600], [-118, -8, 570]], lieAt = j => { const [x, y, z] = LIE[j]; return [x, ground(x, z) + y + 46, z]; };
  function thrown(T, home1, G, mask) { // null while it sits in its place
    if (T < 103.7 || T > 140.8) return null; const a = add(home1, [-70, -10, -40]), clonk = add(mask, [22, -66, -44]), spin = [T * 5, T * 3, T * 4];
    if (T < 104.5) return { at: mid(home1, a, rise(T, 103.7, 104.4)), turn: [0, 0, 0], split: 0 }; if (T < 105.25) { const u = go(T, 104.5, 105.25); return { at: add(mid(a, SWAT, u), [0, 1, 0], 60 * sin(PI * u)), turn: spin, split: 0 }; }
    if (T < CLONK) { const u = go(T, 105.25, CLONK); return { at: add(mid(SWAT, clonk, u), [0, 1, 0], 26 * sin(PI * u)), turn: spin, split: 0 }; }
    if (T < 138.3) return { apart: list(2, j => { const u = go(T, CLONK, 108.1), l = lieAt(j), d = j ? 1 : -1; return add(mid(clonk, [l[0], 0, l[2]], min(1, u * 1.1)).map((v, k) => k === 1 ? 0 : v), [0, 1, 0], max(l[1], lerp(clonk[1], l[1], u ** 1.8) + 90 * sin(PI * min(1, u * 1.6)) * (u < 0.62 ? 1 : 0)) - 0 * d); }), split: 1 };
    const u = rise(T, 138.3, 138.9), m = add(mid(lieAt(0), lieAt(1), 0.5), [0, 60, 0]); if (T < 139.2) return { apart: list(2, j => mid(lieAt(j), add(m, [(j ? 1 : -1) * 3, 0, 0]), u)), split: 1 - 0.94 * u, whole: u >= 1 ? m : null };
    return { at: mid(m, home1, rise(T, 139.2, 140.8)), turn: [0, 0, 0], split: 0, whole: 1 };
  }
  // The table: arcs of gold between neighbours, and a thread from each to the mask.
  const whole1 = (a, T) => T < a[2] ? go(T, 77.4 + ARCS.indexOf(a) * 0.3, 78.4 + ARCS.indexOf(a) * 0.3) : go(T, a[3], a[3] + 0.8);
  const live = (a, T) => T < a[2] ? whole1(a, T) : max(1 - go(T, a[2], a[2] + 0.3), whole1(a, T));
  function tableItems(items, b, P, T, G, mask) {
    if (T < 77.4 || T > OPENS + 1) return; const C = table(T), fadeA = 1 - rise(T, OPENS, OPENS + 0.9), p = (a, dr = 0) => add(add(C, EX, cos(a) * (SEAT + dr)), EY, sin(a) * (SEAT + dr)), M = LITE ? 6 : 9;
    for (const a of ARCS) {
      let a0 = PLACE[a[0]], a1 = PLACE[a[1]]; if (a1 - a0 > PI) a1 -= tau; if (a0 - a1 > PI) a1 += tau; const sg = a1 > a0 ? 1 : -1, gap = 0.36; a0 += sg * gap; a1 -= sg * gap; const w = whole1(a, T), since = T - a[2], gone = since > 0 && w <= 0;
      for (let j = 0; j < M; j++) {
        const x = lerp(a0, a1, j / M), y = lerp(a0, a1, (j + 1) / M), m = p((x + y) / 2);
        if (!gone) { const l = unit(w * M - j) * fadeA, sh = since > -0.7 && since < 0 ? 5 * (since + 0.7) * sin(T * 40 + j) : 0; if (l > 0) items.push({ d: away(P, C) + 300 + j * 0.1, draw: () => { b.lineCap = 'round'; hoop(b, P, add(C, EN, sh), EX, EY, SEAT, x, lerp(x, y, l), 2, '#ffe2a0', 7, l, gold); hoop(b, P, add(C, EN, sh), EX, EY, SEAT - 16, x, lerp(x, y, l), 2, gold, 2.6, l); } }); }
        else if (since < 1.7) { const u = since, d = noise(j * 7 + a[2]) - 0.5, o = add(add([0, -210 * u * u + 40 * u, 0], EX, 120 * d * u), EN, 90 * (noise(j * 3 + a[2]) - 0.3) * u), t = 5 * d * u, al = 1 - rise(u, 0.8, 1.7), A = add(p(x), o), Z = add(p(y), o), c0 = mid(A, Z, 0.5), h = mul3(sub(Z, A), 0.46), hh = add(mul3(h, cos(t)), cross(EN, h), sin(t)); items.push({ d: away(P, C) + 290, draw: () => { const s = P.proj(add(c0, hh)), e = P.proj(add(c0, hh, -1)); if (s && e) { const k = P.f / s[2]; b.lineCap = 'round'; line(b, [s, e], rgba(gold, 0.35 * al), 20 * k); line(b, [s, e], rgba('#ffe9b8', al), 7 * k); } } }); }
      }
      if (since > 0 && since < 0.5) { const m = p((a0 + a1) / 2); items.push({ d: away(P, m) - 40, draw: () => { const s = P.proj(m); if (!s) return; const k = P.f / s[2], u = since / 0.5; for (let j = 0; j < 9; j++) { const an = j / 9 * tau + 0.3, r = (20 + 70 * u) * k; line(b, [[s[0] + cos(an) * r * 0.6, s[1] + sin(an) * r * 0.6], [s[0] + cos(an) * r, s[1] + sin(an) * r]], rgba('#fff0c0', 1 - u), 5 * k * (1 - u)); } } }); }
    }
    for (let i = 0; i < 5; i++) { // the threads
      const [x, y] = ARCS.filter(a => a[0] === i || a[1] === i), l = max(live(x, T), live(y, T), T > 137 ? 1 : 0) * (T > 137 ? rise(T, 138.6, 139.2) : 1) * fadeA; if (l <= 0.01 || (T > 108 && T < 138.6)) continue; const g = G[i], d = norm(sub(mask, g.C)), A = add(g.C, d, g.r), Z = add(mask, d, -58); items.push({ d: away(P, C) + 420 + i, draw: () => { seg(b, P, A, mid(A, Z, l), rgba(RING[i].col, 0.4 * l), 8 * P.f / away(P, A)); seg(b, P, A, mid(A, Z, l), rgba('#fff0cc', 0.85 * l), 2.6 * P.f / away(P, A)); } });
    }
  }
  // What goes from one to another. path: from p to q over the top of m, cut at u (its head) and v (its tail).
  function stream(items, b, P, T, el, p, m, q, u, v, o = {}) { const n = LITE ? 12 : 18, cv = x => mid(mid(p, m, x), mid(m, q, x), x); for (let j = 0; j < n; j++) { const x = j / n; if (x >= u || x + 1 / n <= v) continue; const A = cv(x), Z = cv(min(1, x + (el === 'water' ? 1.35 : 1) / n)), t = norm(sub(Z, A)), O = norm(cross(t, [0.2, 0.3, 1])), a = unit((u - x) * n * 0.6) * unit((x - v) * n * 0.6 + (v > 0 ? 0.2 : 1)) * (o.a || 1); items.push({ d: away(P, A) - 260, draw: () => PAINT[el](b, P, A, Z, { N: cross(O, t), O, j, a, k: o.k || 1, flare: o.flare || 1 }, T) }); } }
  function quarrelFx(items, b, P, T, G, mask) {
    const [ea, wa, wi, fi, th] = G, puffs = (t0, n, at, col, size, gapT, rise1, life = 1.8) => { if (T < t0 || T > t0 + n * gapT + life) return; for (let i = 0; i < n; i++) { const u = go(T, t0 + i * gapT, t0 + i * gapT + life); if (u <= 0 || u >= 1) continue; const p = add(at(i), [26 * sin(i * 4 + u * 3), rise1 * u, 0]); items.push({ d: away(P, p) - 200, draw: () => { const s = P.proj(p); if (s) glow(b, s[0], s[1], size * (0.5 + u) * P.f / s[2], col, 0.62 * sin(PI * min(1, u * 1.2 + 0.08))); } }); } };
    // Fire has burnt the tree.
    if (T > 84 && T < 90) puffs(85.6, 9, () => add(ea.C, ea.Y1, 190), '#4a3a4c', 46, 0.16, 130);
    // Water puts fire out, with more than it takes.
    if (T > 88.2 && T < 91) stream(items, b, P, T, 'water', add(add(wa.C, wa.X1, -78), wa.Y1, -72), add(add(mid(wa.C, fi.C, 0.6), [0, 150, 0]), EN, 40), add(fi.C, fi.Y1, 96), go(T, 88.3, 88.85), go(T, 90, 90.6), { k: 1.5 });
    if (T > 88.6 && T < 90.7) for (let i = 0; i < some(44, 0.6); i++) { const u = frac(noise(i) + T * 1.5), a = noise(i + 5) * PI, p = add(add(add(fi.C, fi.Y1, 92), fi.X1, cos(a) * 190 * u), fi.Y1, sin(a) * 110 * u - 210 * u * u), al = hold(T, 88.7, 88.9, 90.2, 90.7); items.push({ d: away(P, p) - 60, draw: () => { const s = P.proj(p); if (s) disc(b, s[0], s[1], 7 * (1 - 0.6 * u) * P.f / s[2], rgba(i % 3 ? '#6cc0ff' : '#eafaff', al * (1 - u * u))); } }); }
    puffs(88.9, 16, i => add(add(fi.C, fi.X1, 90 * cos(i * 2.4)), fi.Y1, 60 * sin(i * 2.4)), '#dfe4f6', 84, 0.12, 210); puffs(91.3, 3, () => add(add(fi.C, fi.Y1, -20), fi.nf || EN, 30), '#5a5464', 40, 0.1, 60, 1.3);
    if (doused(T) > 0.5) for (let i = 0; i < 7; i++) { const u = frac(noise(i) + T * 0.7), p = add(add(on(fi, -0.3 - i * 0.45), [0, -1, 0], 10 + 130 * u * u), fi.N, 0); items.push({ d: away(P, p) - 4, draw: () => { const s = P.proj(p); if (s) disc(b, s[0], s[1], 4.4 * P.f / s[2], rgba('#8fd0ff', (1 - u) * 0.9)); } }); }
    // Wind blows water off its circle: drops, and the fish with them; one lands on the mask.
    const blow = norm(sub(wa.C, wi.C)); if (T > 94 && T < 96.4) for (let m = 0; m < 5; m++) { const s0 = add(add(wi.C, blow, 60), EN, (m - 2) * 26), dy = (m % 2 ? 1 : -1) * 34; stream(items, b, P, T, 'wind', s0, add(add(s0, blow, 300), [0, 60 + dy, 0]), add(add(wa.C, blow, 420), [0, (m - 2) * 60, 0]), go(T, 94.05 + m * 0.05, 94.6 + m * 0.05), go(T, 95.4 + m * 0.08, 96.2 + m * 0.05), { k: 1.15 }); }
    for (let i = 0; i < some(90, 0.6); i++) { const t0 = 94.35 + 1.3 * noise(i), h0 = on(wa, i * 2.4); let p, al; if (T > t0 && T < t0 + 1.7) { const u = (T - t0) / 1.7; p = add(add(h0, blow, 520 * u), [90 * (noise(i + 3) - 0.5) * u, 150 * (noise(i + 7) - 0.3) * u - 240 * u * u, 60 * (noise(i + 9) - 0.5)]); al = 1 - u * u; } else { const t1 = 128.7 + 1.9 * noise(i); if (T < t1 - 1.1 || T > t1) continue; const u = T - t1 + 1.1 > 0 ? (T - t1 + 1.1) / 1.1 : 0, w = 1 - u * u * (3 - 2 * u), an = i * 2.1 + 3 * w; p = add(add(h0, EX, cos(an) * 330 * w), EY, sin(an) * 250 * w); al = unit(u * 4); } items.push({ d: away(P, p) - 240, draw: () => { const s = P.proj(p); if (s) { const r = (5 + 5 * noise(i + 1)) * P.f / s[2]; disc(b, s[0], s[1], r, rgba('#5cb4ff', al)); disc(b, s[0] - r * 0.3, s[1] - r * 0.3, r * 0.4, rgba('#eafaff', al)); } } }); }
    if (T > 128 && T < 131) stream(items, b, P, T, 'wind', add(wi.C, blow, 70), add(add(mid(wi.C, wa.C, 0.5), [0, 190, 0]), EN, 60), add(wa.C, wa.Y1, 130), go(T, 128.2, 129), go(T, 130.2, 130.9), { k: 0.8 });
    const slap = 95.95; if (T > 94.6 && T < 98.4) { const a = add(wa.C, [-40, -90, -20]), f = add(mask, [6, 14, -52]); let p, tw; if (T < slap) { const u = go(T, 94.6, slap); p = add(mid(a, f, u), [0, 190 * sin(PI * u), 0]); tw = T * 9; } else if (T < 97) { p = add(f, [0, -8 * (T - slap), 0]); tw = 0.5 + 0.5 * sin(T * 22) * (1 - go(T, slap, 97)); } else { const u = T - 97; p = add(f, [30 * u, -8 + 40 * u - 420 * u * u, -20 * u]); tw = 0.5 + 6 * u; } fishAt(items, b, P, p, tw, 34, 1 - rise(T, 98, 98.4), T); }
    // Thunder has had enough of wind, and later takes the shock back.
    const bolt = (p, q, a, k, seed, n = 7) => { if (a > 0.02) for (let j = 0; j < n; j++) { const A = mid(p, q, j / n), Z = mid(p, q, (j + 1) / n); items.push({ d: away(P, A) - 250, draw: () => PAINT.thunder(b, P, A, Z, { N: EN, O: [1, 0, 0], j: j + seed, a, k, flare: 1.3 }, T) }); } };
    if (T > 99.6 && T < 101) bolt(add(th.C, norm(sub(wi.C, th.C)), th.r), add(wi.C, norm(sub(th.C, wi.C)), wi.r - 30), hold(T, 99.66, 99.76, 100.2, 100.6), 1.5, 40);
    if (T > 133 && T < 134.6) for (const m of [0, 1, 2, 3]) bolt(on(wi, m * 1.6 + 0.4), add(th.C, norm(sub(wi.C, th.C)), th.r), 0.8 * hold(T, 133.1 + m * 0.2, 133.3 + m * 0.2, 133.9 + m * 0.14, 134.2 + m * 0.14), 0.5, m * 11, 6);
    if (T > 105 && T < 105.8) bolt(add(th.C, [-20, -th.r, 0]), SWAT, hold(T, 105.1, 105.2, 105.35, 105.7), 0.8, 71, 4);
    if (T > 138.3 && T < 139.5) bolt(add(th.C, [-60, -90, 0]), add(mid(lieAt(0), lieAt(1), 0.5), [0, 66, 0]), hold(T, 138.7, 138.85, 139, 139.3), 0.7, 90, 6);
    if (T > 99.8 && T < 103) puffs(100.4, 6, i => on(wi, i * 1.1), '#8a7a90', 40, 0.14, 120);
    // The stone hits the mask: stars, as in the comics.
    if (T > CLONK && T < CLONK + 1.7) { const u = (T - CLONK) / 1.7; for (let i = 0; i < 6; i++) { const an = i / 6 * tau + T * 3, p = add(mask, [cos(an) * 96, 74, sin(an) * 60]); items.push({ d: away(P, p), draw: () => { const s = P.proj(p); if (!s) return; const r = 15 * P.f / s[2] * unit(u * 9) * (1 - rise(u, 0.75, 1)); poly(b, list(10, j => { const a = -PI / 2 + j * PI / 5, q = j % 2 ? r * 0.45 : r; return [s[0] + cos(a) * q, s[1] + sin(a) * q]; }), '#ffd84a'); } }); } }
    // Water takes its water back out of fire; an ember, and then fire's warmth for the tree.
    if (T > 119.8 && T < 122) stream(items, b, P, T, 'water', add(fi.C, norm(sub(wa.C, fi.C)), 96), add(add(mid(wa.C, fi.C, 0.5), [0, 110, 0]), EN, 40), add(wa.C, norm(sub(fi.C, wa.C)), 100), go(T, 119.9, 120.6), go(T, 121.1, 121.8), { k: 0.75 });
    if (T > 120.8 && T < 122.6) items.push({ d: away(P, fi.C) - 20, draw: () => { const u = hold(T, 120.9, 121.4, 122, 122.5), p = add(fi.C, fi.Y1, -fi.r + 4); lay(b, () => spot(b, P, p, 70, '#ff7a30', 0.8 * u)); flameAt(b, P, p, fi.Y1, fi.X1, 60 * u * (0.9 + 0.1 * sin(T * 12)), T * 6); } });
    const warm = hold(T, 124.2, 125, 126.4, 127.2); if (warm > 0.02) items.push({ d: away(P, ea.C) - 90, draw: () => lay(b, () => spot(b, P, add(ea.C, ea.Y1, 170), 210, '#ffb060', 0.55 * warm)) });
    // The grass where it lies, with a few small flowers.
    if ((T > 109.6 && T < 117.8) || (T > 136.2 && T < 145)) for (let i = 0; i < some(90, 0.6); i++) { const x = -430 + 760 * noise(i * 3 + 2), z = 455 + 325 * noise(i * 7 + 1), y = ground(x, z) + 2, h = (20 + 22 * noise(i + 4)) * (hold(T, 109.6, 110.4, 116.8, 117.8) + hold(T, 136.2, 137.2, 143, 145)), q = [x, y, z]; if (hypot(x + 20, z - 610) < 130) continue; items.push({ d: away(P, q), draw: () => { const s = P.proj(q); if (!s || s[2] < 40 || h < 1) return; const k = P.f / s[2] * min(1, h / 20), sw = 3 * sin(T * 1.3 + i); b.lineCap = 'round'; for (const m of [-1, 0, 1]) line(b, [[s[0] + m * 3 * k, s[1]], [s[0] + (m * 9 + sw) * k, s[1] - h * (m ? 0.75 : 1) * k]], i % 2 ? '#4f8a62' : '#3f7a5c', 3 * k); if (i % 4 === 0) { const c0 = [s[0] + sw * k, s[1] - h * k]; for (let j = 0; j < 5; j++) disc(b, c0[0] + cos(j * 1.257) * 4.4 * k, c0[1] + sin(j * 1.257) * 4.4 * k, 3.2 * k, i % 8 ? '#e8a0c8' : '#e8dcc0'); disc(b, c0[0], c0[1], 2.4 * k, '#f1bf68'); } } }); }
    // On the grass it tries to speak, and again only grey comes out.
    const u = go(T, 113.6, 116.2); if (u > 0 && u < 1) { const p = add(mask, [-14, 40 + 60 * u - 130 * max(0, u - 0.4) ** 2, -70 - 20 * u]), brk = max(0, u - 0.42) / 0.58, S1 = 12 + 18 * min(1, u * 3); items.push({ d: away(P, p) - 40, draw: () => { WORD.forEach((st, k) => st.slice(1).forEach((e, i) => { const d = st[i], o = [noise(i + k * 9) - 0.5, -brk * (0.6 + 2 * noise(i + k * 5))]; sign(b, P, [[[d[0] + o[0] * brk * 1.2, d[1] + o[1]], [e[0] + o[0] * brk * 1.5, e[1] + o[1] * 1.1]]], p, [S1, 0, 0], [0, S1, 0], '#b8b0c0', 3.6, min(1, u * 8) * (1 - brk)); })); } }); }
    if (T > LAND && T < LAND + 1.8) { const v = (T - LAND) / 1.8; for (let i = 0; i < 14; i++) { const a = i / 14 * tau, r = 50 + 120 * sqrt(v), x = mask[0] + cos(a) * r, z = mask[2] + sin(a) * r * 0.8, p = [x, ground(x, z) + 10 + 30 * v * noise(i), z]; items.push({ d: away(P, p), draw: () => { const s = P.proj(p); if (s) glow(b, s[0], s[1], (26 + 44 * v) * P.f / s[2], '#a8b8a0', 0.4 * (1 - v)); } }); } }
  }
  function fishAt(items, b, P, p, an, k0, a, T) { if (a > 0.02) items.push({ d: away(P, p) - 270, draw: () => { const s = P.proj(p); if (!s) return; const k = k0 * P.f / s[2] / 1.5, ux = cos(an) * k, uy = sin(an) * k, wag = 0.4 * sin(T * 24), at = (x, y) => [s[0] + ux * x - uy * y, s[1] + uy * x + ux * y]; poly(b, [at(1.5, 0), at(0.7, 0.5), at(-0.5, 0.42), at(-1.2, wag * 0.4), at(-0.5, -0.42), at(0.7, -0.5)], rgba('#ff9a5a', a)); poly(b, [at(-1.1, wag * 0.4), at(-2, 0.6 + wag), at(-1.7, wag), at(-2, -0.6 + wag)], rgba('#ff7a4a', a)); disc(b, ...at(0.95, -0.12), k * 0.12, rgba(black, a)); } }); }

  // ---- The film: where the camera is, and what the mask, the key and the house do out in the valley. ----
  const camV = route([[52, [0, 206, 63, -1, 210, 200]], [54.6, [-170, 330, 200, 0, 640, 900]], [57.4, [-420, 500, -460, -60, 700, 900]],
    [59.4, [-500, 420, 40, -190, 480, 620]], [61.4, [-270, 920, 150, -185, 940, 640]], [63, [-300, 900, 60, -110, 960, 800]], [65.2, [-40, 1450, 370, -10, 1455, 800]], [67, [250, 1250, 230, 320, 1200, 740]], [69, [370, 1270, 290, 310, 1245, 737]], [71, [-200, 940, -240, -170, 980, 620]], [73, [-420, 1260, 290, -320, 1245, 737]], [75, [160, 1010, 30, 180, 980, 620]], [76.8, [230, 910, 150, 190, 895, 604]],
    [79, [0, 1190, -60, 0, 1150, 700]], [81.4, [-40, 1180, -30, -30, 1150, 700]], [83.4, [-320, 1120, 190, -262, 1095, 670]], [85.4, [-270, 1080, 200, -235, 1060, 640]], [87, [-265, 1060, 200, -230, 1060, 640]], [88.4, [-160, 1380, 280, -170, 1375, 780]], [90, [-190, 1370, 290, -200, 1350, 780]], [91.4, [-330, 1280, 370, -320, 1240, 737]], [92.4, [-300, 1290, 350, -280, 1265, 750]],
    [93.8, [180, 1380, 270, 170, 1370, 790]], [95, [120, 1370, 240, 110, 1350, 780]], [96.1, [40, 1270, 230, 30, 1250, 740]], [97, [90, 1240, 210, 90, 1230, 730]], [98.4, [290, 1090, 190, 268, 1068, 670]], [100, [300, 1100, 190, 272, 1080, 670]], [101.8, [310, 1130, 170, 285, 1100, 690]], [103.2, [-220, 940, 170, -190, 915, 610]], [104.4, [-30, 950, 50, 0, 940, 610]], [106, [0, 1040, 60, 0, 1030, 660]], [107.8, [0, 1160, -80, 0, 1110, 700]],
    [109, [0, 1130, -60, 0, 1070, 700]], [110.6, [-70, 600, 60, 0, 440, 680]], [111.7, [-130, 40, 240, -30, -70, 640]], [114.8, [-116, 10, 290, -30, -70, 640]], [116.4, [-60, 560, -60, 0, 760, 760]], [117.8, [0, 1170, -300, 0, 1165, 760]], [119.8, [-190, 1380, 290, -200, 1360, 780]], [122.6, [-230, 1330, 300, -230, 1310, 770]], [124.6, [-300, 1100, 200, -255, 1080, 660]], [126.8, [-270, 1050, 190, -235, 1040, 640]],
    [129, [170, 1380, 270, 165, 1365, 790]], [131, [120, 1390, 280, 110, 1370, 790]], [133, [300, 1110, 190, 272, 1090, 670]], [134.8, [280, 1100, 180, 262, 1085, 670]], [136.4, [40, 1040, -110, 0, 940, 690]], [138.4, [-160, 240, 74, -40, 130, 640]], [140.2, [-146, 310, 30, -10, 240, 650]], [143, [0, 1010, -340, 0, 1080, 700]], [A3, [0, 1076, -500, 0, 1140, 700]], ...[[119, [0, 902, -708, 0, 1070, 700]], [124, [0, 660, -440, 0, 1090, 700]], [127.4, [-620, 960, -420, 0, 1440, 1400]], [131.6, [-900, 1560, 520, 0, 1810, 1780]], [135, [-660, 1880, 880, 0, 1840, 1900]], [137.8, [-300, 1860, 960, 0, 1840, 2000]], [141.6, [0, 1760, 860, 0, 1830, 2000]], [144.4, [0, 860, -760, 0, 1300, 1800]], [148.4, [60, 420, -1350, 0, 760, 1500]], [152, [-430, 300, -560, 0, 330, 60]], [156, [-820, 1240, 640, 0, 1420, 1400]], [160.4, [-620, 1800, 960, 0, 1680, 1740]], [168, [-440, 1840, 1070, 10, 1690, 1710]]].map(([t, v]) => [t + LONGER, v])]);
  const HITS = [WEIGHT, 60.4, 95.95, CLONK, LAND, ...[118.5, 120, 120.9, 122.4, 123.1, LOCK].map(t => t + LONGER)];
  // The mask in the second act: who it turns to, and what is done to it. [yaw, nod, lean]
  const HEADS = track([[0, [0, 0, 0]], [58.4, [0.5, -0.4, 0], 0.8], [62.4, [0.1, 0.45, 0], 0.8], [66.6, [-0.8, 0.15, 0], 0.6], [70.4, [0.6, -0.1, 0], 0.7], [74.6, [-0.45, -0.35, 0], 0.5], [77.4, [0, 0, 0], 0.6], [84.5, [0.6, -0.2, 0]], [88.6, [0.3, 0.35, 0.1]], [90.8, [0.8, 0.05, 0.05]], [94.2, [-0.3, 0.4, -0.1]], [95.95, [0.1, 0.35, 0.4], 0.12], [97.1, [0, 0, 0.05], 0.4], [98.8, [-0.6, -0.1, 0.1]], [103, [0.5, -0.4, 0.1]], [104.6, [0, -0.4, 0.05]], [107.2, [0, -0.1, 0.16], 1]]);
  const LAID = [0, 640], floorY = lazy(() => ground(...LAID) + 64);
  function maskV(T, W, J, S) {
    if (T < 52) { const m = maskA(T); return { at: toV(m.at), R: m.R, s: m.s * HK, eyes: 0 }; }
    const m0 = maskA(52), u = rise(T, 51.2, 57.4), bob = 7 * sin(W * 1.2) * u;
    if (T >= A3) { const at = add(MID, [0, bob, 0]), R = turn(0, 0, 0.05 * sin(W * 0.9)); if (W < ACT3 + 4) return { at, R, s: RS, eyes: 0 }; const h = headAt(J), slide = go(W, LOCK - 1.8, LOCK) ** 2.2, w = rise(W, 125, 131); return { at: mid(add(S.at, [0, 7 * sin(W * 1.2) * (1 - w), 0]), h.at, slide), R: mixR(R, h.R, w), s: RS, eyes: 0 }; }
    // It sinks a little with every arc that snaps, hangs a moment, and falls.
    const q = HEADS(T), hit = T > CLONK ? T - CLONK : 9, sag = ARCS.reduce((s, a) => s + rise(T, a[2], a[2] + 0.5), 0) * (T < 137 ? 1 : 0), spin = hit < 3 ? PI * 2 * (1 - (1 - go(hit, 0, 1.7)) ** 3) : 0, dizzy = hold(hit, 0.2, 0.6, 2, 3.1), f = go(T, DROP, LAND) ** 2, down = T > DROP ? 1 - rise(T, 139.2, 141) : 0, onG = T > LAND ? T - LAND : 0;
    const air1 = add(T < DROP ? mid(toV(m0.at), MID, u) : MID, [6 * dizzy * sin(T * 5) - 26 * thud(T, 95.95, 0.6) * 0.5, bob - 15 * sag + 34 * hold(hit, 0, 0.12, 0.2, 0.9), 0]), low1 = [LAID[0], floorY(), LAID[1]];
    const at = T < DROP ? air1 : T < LAND ? [0, lerp(air1[1], low1[1], f), lerp(MID[2], LAID[1], f)] : mid(add(low1, [0, 26 * abs(sin(onG * 7)) * max(0, 1 - onG / 0.9), 0]), add(table(T), [0, bob, 0]), rise(T, 139.2, 141));
    const lain = f * down, tryS = hold(T, 113.2, 113.7, 114, 114.8), R = turn(lerp(q[1] + 0.1 * dizzy * sin(T * 4), 0.36 + 0.1 * tryS - 0.1 * rise(T, 115, 116), lain), lerp(q[0], 0.3, lain), lerp(q[2] + spin + 0.05 * sin(W * 0.9), 0.3, lain));
    const end = rise(T, 139.4, 141.4); return { at, R: end > 0 ? mixR(R, turn(0, 0, 0.05 * sin(W * 0.9)), end) : R, s: lerp(m0.s * HK, RS, u ** 1.5), eyes: 0 };
  }
  function keyV(T, W, M) {
    const q0 = keyA(52, null, null); let turns = 0; for (const t of ARRIVE) turns -= PI / 2 * rise(T, t - 0.3, t + 0.6); turns -= PI / 2 * rise(W, 123.6, 124.6);
    // It stays by the mask: over it on the table, beside it on the grass.
    const u = rise(T, 51.4, 57.2), idle = [0, 86, 0], fell = rise(T, 110, 113.6) * (1 - rise(T, 139.3, 141.1)), low1 = [96, floorY() - 26 + 6 * sin(T * 1.3), LAID[1] - 34], over = T > DROP && T < 139.3 ? add([0, MID[1] - 60, MID[2]], idle) : add(M.at, add(idle, [0, 16 * thud(T, CLONK, 0.9), 0])), at = mid(mid(toV(q0.at), over, u), low1, fell), R = turn(0.9 * (1 - u), turns + 0.2 * sin(W * 0.7), 0.22 * fell), s = lerp(q0.s * HK, 0.2, u);
    if (W < 124.6) return { at, R, s }; // then home, in by the round window
    const v = rise(W, 124.6, 129.4), a = add(MID, idle), b = add(MID, [0, 40, -420]), c = [0, 520, 420], d = [0, 194, 92], p = (x, y) => mid(x, y, v); return v >= 1 ? null : { at: mid(mid(p(a, b), p(b, c), v), mid(p(b, c), p(c, d), v), v), R: turn(0.9 * hold(W, 125, 126.4, 128.6, 129.4), turns, 0), s: lerp(0.2, 0.05, v) };
  }
  function homeAt(T, J) {
    const u = rise(T, 150.4, 158.4), hand = mid(J.handL.at, J.handR.at, 0.5), a = [0, 0, 0], d = add(hand, [0, 128, -40]), c = [0, lerp(0, d[1], 0.96), 330], v = rise(u, 0, 0.75), w = rise(u, 0.55, 1), bob = 8 * sin(T * 1.1) * rise(T, 150.4, 153);
    return { at: add(mid(mid(a, [0, d[1] + 60, 500], v), d, w), [0, bob, 0]), R: turn(0.05 * sin(T * 0.8) * u, 2.5 * u * 1 + 0.10 * (T - 158) * rise(T, 157, 160), 0.05 * sin(T * 0.7) * u), s: lerp(1, 0.86, u), up: rise(T, 150, 151.4) };
  }
  // T >= GUST: the valley. In the first act it is only seen through the window (outer: false draws no house round us).
  function outdoors(b, c, T, P, X, Y) {
    const W = T - LONGER, J = giant(W), S = W < ACT3 + 4 ? { at: MID, k: 1, a: 1 } : stageR(W, J), M = maskV(T, W, J, S), K = keyV2(T, W, M), H = homeAt(W, J), items = [], front = [], five = ARRIVE.map(t => unit((T - t - 1) / 3)), G = T >= ARRIVE[0] ? circles(T, W, S, P, M.at) : [], low = lonely(T);
    let col = '#c890ff'; RING.forEach((q, i) => { col = tint(col, q.col, 0.75 * five[i] * (i < 4 ? 1 - 0.4 * five[i + 1] : 1)); }); col = tint(col, gold, rise(W, 121, 124));
    const F = { at: mid(add(M.at, [0, -40, -200 * rise(T, 57, 60)]), add(headAt(J).at, [0, 0, -160]), rise(W, 138, 140)), col, glow: (0.25 + 0.6 * five[0]) * (1 - 0.6 * low) * (1 - 0.82 * rise(W, 136.4, 140)) * rise(T, 53, 56), fire: five[3] * (T < A3 ? 1 - doused(T) : 1) * (1 - 0.6 * low) * S.a, gale: hold(T, 65.6, 66.6, 69, 70.4) + hold(T, 94, 94.6, 95.8, 97), home: add(at3(H.at, H.R, H.s, [0, 205, 130]), [0, 0, 0]), homeP: 0.9 - 0.25 * rise(W, 152, 158) };
    F.drawn = c1 => { // the first circle is called up from the meadow; the word runs out over the valley as a ring of light
      const d = go(T, 56.6, 58.2) * (1 - rise(T, 60, 62)), n = 40; if (d > 0) for (let i = 0; i < n * unit(d * 1.4); i++) { const a0 = i / n * tau, a1 = (i + 1) / n * tau, p = (a, r) => { const x = -206 + cos(a) * r, z = 560 + sin(a) * r * 0.8; return [x, ground(x, z) + 8, z]; }, al = 1 - rise(T, 60, 62); for (const [r, w] of [[380, 5], [322, 3]]) { seg(c1, P, p(a0, r), p(a1, r), rgba(GREEN, 0.35 * al), 5 * w * P.f / max(200, away(P, p(a0, r)))); seg(c1, P, p(a0, r), p(a1, r), rgba('#d8ffe0', 0.95 * al), 1.6 * w * P.f / max(200, away(P, p(a0, r)))); } if (i % 2) sign(c1, P, GLYPHS[i % 8], p(a0, 351), [-sin(a0) * 17, 0, cos(a0) * 17], [cos(a0) * 15, 0, sin(a0) * 15], '#d8ffe0', 5, al, GREEN); }
      const w = (W - WORDT - 0.5) * 1500; if (w > 0 && w < 5200) for (const [dr, a] of [[0, 0.9], [-90, 0.45], [-200, 0.25]]) { const r = w + dr; if (r > 60) for (let i = 0; i < 60; i++) { const p = a1 => { const x = cos(a1) * r, z = ZR + sin(a1) * r; return [x, ground(x, z) + 6, z]; }, A = p(i / 60 * tau), Q = p((i + 1) / 60 * tau); seg(c1, P, A, Q, rgba('#ffd8a8', a * (1 - w / 5200)), 26 * P.f / max(300, away(P, A))); } }
    };
    const B = beams(lightV(W, F), P.pos); front.B = B; valley(b, P, W, B, X, Y, items, F);
    if (T >= 52.6) home(items, b, P, B, H.at, H.R, H.s, W > 149);
    if (P.pos[2] < ZR - 200) { const R = bot(); for (const n in R.bones) items.push(...faces(b, P, R.bones[n], { at: J[n].at, R: J[n].R, scale: RS }, B, { look: look() })); }
    if (W < LOCK) items.push(...maskFaces(b, P, M, B)); else { const h = headAt(J), e = rise(W, 137.6, 139), wink = 1 - hold(W, 163.4, 163.6, 163.7, 163.95); items.push(...maskFaces(b, P, { at: h.at, R: h.R, s: RS, eyes: e * wink, near: 9 }, B)); }
    if (K) items.push(...keyFaces(b, P, K, B));
    if (T >= ARRIVE[0]) ringItems(items, b, P, T, W, S, front, G, M.at);
    // The house's own small circle, under its turf.
    if (H.up > 0) { const C = add(H.at, [0, -104 * H.s, 0]), n = 20; for (let j = 0; j < n; j++) { const a0 = j / n * tau + W * 0.3, m = add(C, [cos(a0) * 190, 0, sin(a0) * 190]); items.push({ d: away(P, m), draw: () => { const col = FIVE[floor(j / 4)]; hoop(b, P, C, [1, 0, 0], [0, 0, 1], 205 * H.s, a0, a0 + tau / n, 3, '#ffe2a0', 5 * H.s, H.up, gold); hoop(b, P, C, [1, 0, 0], [0, 0, 1], 160 * H.s, a0, a0 + tau / n, 3, tint(col, white, 0.2), 3.4 * H.s, H.up, col); const p = [C[0] + cos(a0 + 0.15) * 183 * H.s, C[1], C[2] + sin(a0 + 0.15) * 183 * H.s]; sign(b, P, GLYPHS[(j * 3) % 8], p, [-sin(a0) * 14, 0, cos(a0) * 14], [cos(a0) * 13, 0, sin(a0) * 13], cream, 3, H.up, 0); } }); } }
    paint(items); lay(c, () => { for (const f of front) if (typeof f === 'function') f(c); }); air(b, c, P, W, M, S, J, H);
  }
  const keyV2 = (T, W, M) => { if (T >= 52) return keyV(T, W, M); const q = keyA(T, null, null); return { at: toV(q.at), R: q.R, s: q.s * HK }; };
  // What hangs in the air over the valley: motes, petals, the word. T: the third act's own clock.
  function air(b, c, P, T, M, S, J, H) {
    lay(c, () => {
      for (let i = 0; i < some(90); i++) { const an = noise(i) * tau + T * 0.05, r = 200 + 900 * noise(i + 9), y = lerp(-150, 2000, frac(noise(i + 20) + T * 0.012)), s = P.proj([cos(an) * r, y, 700 + sin(an) * r]); if (s && s[2] > 60) disc(c, s[0], s[1], clamp(3.4 * P.f / s[2], 0.6, 4), rgba(FIVE[i % 5], 0.4 + 0.3 * sin(T * 2 + i))); }
      if (T >= LOCK && T < LOCK + 1.6) { const u = go(T, LOCK, LOCK + 1.4), h = headAt(J), s = P.proj(h.at); if (s) { for (const r of [1, 0.72]) hoop(c, P, h.at, app(h.R, [1, 0, 0]), app(h.R, [0, 1, 0]), 90 + 620 * u * r, 0, tau, 50, gold, 10 * (1 - u) + 1, (1 - u) * unit(u * 12), gold); spot(c, P, add(h.at, app(h.R, [0, 0, -1]), 60), 320, gold, 0.7 * (1 - u) * unit(u * 9)); } }
    });
    // The word.
    const w = go(T, WORDT - 0.4, WORDT + 5); if (w > 0 && w < 1) { const h = headAt(J), p = add(h.at, app(h.R, [0, -0.1, -1]), 110 + 1500 * w ** 1.4), S1 = 20 + 760 * w ** 0.8, a = min(1, w * 8) * (1 - rise(w, 0.7, 1)); sign(c, P, WORD, p, [S1, 0, 0], [0, S1, 0], '#fff0c8', S1 * 0.1, a, magenta); hoop(c, P, p, [1, 0, 0], [0, 1, 0], S1 * 1.45, 0, tau, 48, gold, S1 * 0.05, a, magenta); for (let i = 0; i < 16; i++) { const an = i / 16 * tau + T * 0.5; sign(c, P, GLYPHS[i % 8], add(p, [cos(an) * S1 * 1.24, sin(an) * S1 * 1.24, 0]), [-sin(an) * S1 * 0.1, cos(an) * S1 * 0.1, 0], [cos(an) * S1 * 0.1, sin(an) * S1 * 0.1, 0], cream, S1 * 0.024, a, 0); } }
    // Blossom on the air once the valley has heard it.
    const bl = rise(T, WORDT + 2, WORDT + 6); if (bl > 0) for (let i = 0; i < some(130); i++) { const f = frac(noise(i + 3) - T * 0.03 * (0.6 + noise(i))), p = [P.pos[0] + (noise(i * 3) - 0.5) * 2400 + 60 * sin(T * 0.8 + i), P.pos[1] - 700 + 1500 * f, P.pos[2] + 150 + 1900 * noise(i * 7)], s = P.proj(p); if (!s) continue; const L = clamp(9 * P.f / s[2], 1, 16), an = T * (1 + noise(i)) + i, sq = cos(T * 2 + i); poly(c, [[s[0] - cos(an) * L, s[1] - sin(an) * L], [s[0] - sin(an) * L * 0.5 * sq, s[1] + cos(an) * L * 0.5 * sq], [s[0] + cos(an) * L, s[1] + sin(an) * L], [s[0] + sin(an) * L * 0.5 * sq, s[1] - cos(an) * L * 0.5 * sq]], rgba(i % 2 ? '#ffb8dc' : '#ff94c8', 0.85 * bl * sin(PI * f))); }
    if (T > 150) lay(c, () => spot(c, P, add(H.at, [0, -110, 0]), 330, gold, 0.3 * H.up));
  }
  const LATER = [landM, HUTS, TREES, hutM, homeM, sodM, crowns, trunk1, winL, leafL, bot, stoneM, TILTS, burntL];
  function frameAt(b, c, T, X, Y, o = {}) {
    seen = { x0: -X - 10, y0: -Y - 10, x1: X + 10, y1: Y + 10, px: b.canvas ? b.canvas.width / (2 * X) : 1 };
    const lens = { f: 700, near: 6 }; let v = (T < ACT2 ? camA : camV)(T), j = 0; for (const h of HITS) j += thud(T, h, 0.6); if (j) { v = v.slice(); const k = T < ACT2 ? 2.2 : 9; v[1] += j * k; v[4] += j * k * 0.6; }
    if (X > Y) { const k = 0.2 * hold(T, 60, 64, 139, 143); v = [0, 1, 2].map(i => lerp(v[i], 2 * v[i] - v[i + 3], k)).concat(v.slice(3)); } // a wide window is low: step back from the table
    const P = aim(v.slice(0, 3), v.slice(3), 0, lens);
    if (T < ACT2) attic(b, c, T, P, o.from, g => { const w = v, a = toV(w.slice(0, 3)), d = toV(w.slice(3)); outdoors(g, g, T, aim(a, d, 0, lens), X, Y); });
    else outdoors(b, c, T, P, X, Y);
  }

  // ---- The page. A frame that throws is skipped, not the act; the canvases keep their scale. ----
  function play(stage, ms, t0, rate, frame, end) {
    let told = false; return stage.shoot(ms, (b, c, t) => { const T = t0 + t * rate; b.save(); c.save(); try { frame(b, c, T); } catch (e) { for (const x of [b, c]) { for (let i = 0; i < 64; i++) x.restore(); x.save(); } if (!told) { told = true; root.console?.warn?.('Magiranger: skipped a frame', T.toFixed(2), e); } return; } b.restore(); c.restore(); root.SentaiKeyTurnKit.canvas.cover(T > 1.1 && T < END + LONGER - 1.6); }, end);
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
  function veil(b, c, T, X, Y) { const a = rise(T, 0, 1); if (a < 1) thin(b, a, X, Y); const z = 1 - rise(T, END + LONGER - 1.4, END + LONGER - 0.1); if (z < 1) for (const g of [b, c]) thin(g, z, X, Y); }
  // Models are made before the shot that needs them, one each frame, so no cut and no frame waits.
  const FIRST = [keyArt, keyMesh, M1, tableM, topFace, lowBook, pages, upBook, claspM, mugM, candleM, stoolM, cauldronM, broomM, globeM, trunkM, pileM, caseM, CASES, frameM, LEAF, RUNES];
  const READY = [...FIRST, flyM, FLY, maskMesh, look, pagePic, ...LATER];
  let done1 = 0; const prepare = () => { if (done1 < READY.length) { const f = READY[done1++]; try { f(); } catch { /* it is made again where it is used */ } } };
  async function charge({ rotor }) {
    while (done1 < FIRST.length) prepare();
    const st = theatre(), { X, Y, k } = st, r = rotor.getBoundingClientRect(), from = { x: (r.left + r.width / 2) / k - X, y: (r.top + r.height / 2) / k - Y, w: r.width / k }; let last;
    await play(st, ACT2 * 1000, 0, 1, (b, c, T) => { last = [b, c]; if (T > 1.2) prepare(); frameAt(b, c, T, X, Y, { from }); veil(b, c, T, X, Y); }).finished;
    if (last) keep(...last);
  }
  function trail({ pieces, duration }) {
    const st = theatre(), { X, Y } = st; for (const p of pieces) p.style.visibility = 'hidden'; let first = true, last;
    const job = play(st, duration, ACT2, (A3 - ACT2) * 1000 / duration, (b, c, T) => { last = [b, c]; if (first) { first = false; release(); } prepare(); frameAt(b, c, T, X, Y); }, () => { for (const p of pieces) p.style.visibility = ''; });
    return () => { if (last) try { keep(...last); } catch { /* the stage has already gone */ } job.stop(); };
  }
  async function arrive() {
    const st = theatre(), { X, Y } = st; let first = true;
    await play(st, (END - ACT3) * 1000, A3, 1, (b, c, T) => { if (first) { first = false; release(); } prepare(); frameAt(b, c, T, X, Y); veil(b, c, T, X, Y); }).finished;
  }
  const flight = { duration: (A3 - ACT2) * 1000, wake: false, trail, land: arrive };
  themes.magiranger = {
    models: LITE ? 'light' : 'full',
    bench: { covers: true, moments: [5, 24, 36, 62, 80, 90, 95, 105, 114, 143, 152, 176, 192], ready: () => { while (done1 < READY.length) prepare(); } },
    get charge() { return reduced() ? undefined : charge; },
    get flight() { return reduced() ? undefined : flight; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
