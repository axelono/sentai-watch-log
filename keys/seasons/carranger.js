// Carranger (1996) · Three Centimetres Over the Line. Remade by Claude on the modelled kit (2026-12-26), from the plan agreed
// with Axel on 2026-12-25 and 26. The season laughs at its own genre by never laughing: a space biker parks three centimetres
// over a line and the whole routine starts, red alert, slow walk, five introductions, five explosions, a giant robot, all of
// it dead serious. The street has had this every week for years. Whoever lives here only wants the day back.
// One clock T runs through the three acts. World: a person is 185 tall; the street runs along z, its middle at x = 0, the
// houses' fronts at x = -430 and 430. The robot stands past its far end (+z), the big bad past its near one (-z).
(function (root) {
  'use strict';
  const { themes, pageLayer, svgEl, lerp, clamp, mix: tint } = root.SentaiKeyTurnKit;
  const { tau, rise, noise, line, poly, disc, fade, glow, theatre, frac, rgba, light, deep, space, model, rig } = root.SentaiKeyTurnKit.canvas;
  const { aim, camera, farPoint, face: flat, seg } = space;
  const { mats, lamps, loft, lathe: lathe0, ball: ball0, tube: tube0, plate: plate0, block: block0, surface, join, move, mirror, over, texture, faces: facesOf, paint, robotRig, robotLook, robot, warp, solidsOf, turn, beams, shine, vec, drawing, sheet, puff, billow, figure } = model;
  const { sin, cos, PI, min, max, floor, ceil, hypot, abs, atan2, sqrt, round } = Math;
  const { add, sub, dot, cross, norm, mix: mid, app, mul } = vec;
  const white = '#ffffff', black = '#000000', sides = [-1, 1];
  const ACT2 = 55, ACT3 = 139, END = 249;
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

  // ---- The season key: a number plate with a chequered flag. y runs up from the tip of the blade, its front at -z. ----
  const KEYH = 545, outline = pts => pts.map(([x, y]) => [x - 120, KEYH - y]).reverse();
  const keyArt = lazy(() => drawing(root.SentaiKeys.renderKey('carranger', 'after'), 480, 1090));
  // Its solid: a plate 32 deep, the enamel sunk into it, the flag standing out, so it is a key from every side.
  const BOWZ = 16, BLADEZ = 8;
  const keyMesh = lazy(() => {
    const st = mats.metal('#d2d7dc', { metal: 0.5 }), brass = mats.metal('#eab845', { metal: 0.55 }), dark = mats.metal('#6d7478'), red = mats.paint('#ac3837'), mint = mats.paint('#66d8ce'), deep1 = mats.paint('#2e615d');
    const curve = (a, b, d, n) => list(n, i => { const u = i / n, v = 1 - u; return [v * v * a[0] + 2 * u * v * b[0] + u * u * d[0], v * v * a[1] + 2 * u * v * b[1] + u * u * d[1]]; }), n = LITE ? 3 : 6;
    const half = [...curve([120, 30], [165, 30], [210, 40], n), ...curve([210, 40], [234, 44], [234, 70], n), [234, 96], [222, 104], [234, 112], ...curve([234, 170], [234, 200], [200, 208], n), ...curve([150, 214], [132, 236], [120, 252], n)], whole = [...half, [120, 252], ...half.slice(1).reverse().map(([x, y]) => [240 - x, y])];
    const flag = list(4, i => list(3, j => { const x = 96 + 24 * i - 5 * j, y = 78 + 20 * j + 5 * sin(i * 1.7); return [[x, y], [x + 24, y + 1], [x + 19, y + 21], [x - 5, y + 20]]; })).flat();
    const bit = (x0, x1, y0, y1, z) => move(block0(x1 - x0, y1 - y0, 2 * z, brass, { bevel: 0 }), { at: [(x0 + x1) / 2 - 120, KEYH - y1, 0] });
    const slabOf = (pts, z, m) => move(plate0(outline(pts), 2 * z, m, { bevel: 0, fan: true }), { at: [0, 0, -z] }), dot1 = (x, y, r, z, m) => slabOf(list(12, i => [x + r * cos(i / 12 * tau), y + r * sin(i / 12 * tau)]), z, m);
    return join(slabOf(whole, BOWZ, st), slabOf(whole.map(([x, y]) => [120 + (x - 120) * 0.86, 132 + (y - 132) * 0.86]), BOWZ + 0.6, red), ...flag.map((q, i) => slabOf(q, BOWZ + 3, (floor(i / 3) + i % 3) % 2 ? mint : deep1)), dot1(120, 220, 17, BOWZ + 2, st), dot1(120, 220, 10.5, BOWZ + 4, mint), move(block0(56, 40, 22, dark, { bevel: 0 }), { at: [0, 252, 0] }), bit(114, 158, 290, 536, BLADEZ), bit(96, 114, 290, 326, BLADEZ), ...[98, 90, 98, 90, 98].map((x, i) => bit(x, 114, 348 + 38 * i, 364 + 38 * i, BLADEZ)));
  });
  // What is left of a solid above y0 of its own height: the rest is inside the lock.
  function above(M, y0) {
    const V = [...M.V], F = []; for (const f of M.F) {
      const q = f.v, n = q.length; let low = 0; for (const i of q) if (M.V[i][1] < y0) low++; if (low === n) continue; if (!low) { F.push(f); continue; }
      const v = []; for (let i = 0; i < n; i++) { const a = M.V[q[i]], b = M.V[q[(i + 1) % n]]; if (a[1] >= y0) v.push(q[i]); if ((a[1] < y0) !== (b[1] < y0)) { V.push(mid(a, b, (y0 - a[1]) / (b[1] - a[1]))); v.push(V.length - 1); } }
      if (v.length > 2) F.push({ ...f, v, ns: undefined });
    } return { V, F };
  }
  // The drawing in two strips, one for the depth of the plate and one for that of the blade.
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



  // ---- The street. Late in the afternoon, the sun low behind the left-hand houses: their fronts and half the road lie in
  // the shade, the right-hand side is gold. ----
  const FX = 430, RX = 260, KERB = 8, SUN = norm([-0.55, 0.66, -0.51]), RG = [0, 0, 2560], BZ = -2500;
  const L0 = lamps({ sun: { dir: SUN, col: '#ffe3b0', power: 1.02 }, amb: 0.52, sky: '#bcd8ee', ground: '#b39a80', rim: '#fff0d0', env: 0.7, haze: ['#e6d9c4', 1800, 9000, 0.7] });
  const LG = lamps({ sun: { dir: SUN, col: '#ffe3b0', power: 1.02 }, amb: 0.52, sky: '#bcd8ee', ground: '#b39a80', rim: '#fff0d0', env: 0.7, haze: ['#e6d9c4', 4200, 16000, 0.4] }); // for the giants
  // Whoever stands where the houses' shade falls gets less sun.
  const LS = lamps({ sun: { dir: SUN, col: '#ffe3b0', power: 0.42 }, amb: 0.66, sky: '#c4dcf2', ground: '#a8a094', rim: '#eef4ff', env: 0.7, haze: ['#e6d9c4', 1800, 9000, 0.7] });
  const inShade = p => p[0] < 20 + (p[1] || 0) * -0.8 && abs(p[2]) < 1560;
  // Someone who walks out of the houses' shade goes from one light to the other over half a metre.
  const lampAt = p => { const k = abs(p[2]) < 1560 ? unit((p[0] - 20 + (p[1] || 0) * 0.8 + 30) / 60) : 1; return k <= 0 ? LS : k >= 1 ? L0 : lamps({ sun: { dir: SUN, col: '#ffe3b0', power: lerp(0.42, 1.02, k) }, amb: lerp(0.66, 0.52, k), sky: tint('#c4dcf2', '#bcd8ee', k), ground: tint('#a8a094', '#b39a80', k), rim: tint('#eef4ff', '#fff0d0', k), env: 0.7, haze: ['#e6d9c4', 1800, 9000, 0.7] }); };
  const quad = (c, P, pts, fill, edge, w) => {
    const v = pts.map(P.view); let n = 0; for (const a of v) if (a[2] > P.near) n++; if (!n) return null;
    const s = (n === v.length ? v : space.clipNear(v, P.near)).map(P.screen); if (s.length < 3) return null; const A = space.area(s); if (A > -0.6) return null;
    let l = 1e9, r = -1e9, t = 1e9, b = -1e9; for (const [x, y] of s) { l = min(l, x); r = max(r, x); t = min(t, y); b = max(b, y); } if (l > seen.x1 || r < seen.x0 || t > seen.y1 || b < seen.y0) return null;
    poly(c, s, typeof fill === 'function' ? fill(s) : fill, edge, w); return s;
  };
  const HOUSES = lazy(() => {
    // [side, z0, z1, height, wall, trim, roof ('g' gable, 'f' flat), roof colour, ground floor, windows a floor, extra]
    const L = [
      [-1, -1500, -1130, 520, '#d9b48c', '#8a5a40', 'g', '#6d7f8e', 'home', 3], [-1, -1120, -800, 660, '#b9c9c4', '#54706c', 'f', '#8b9a98', 'home', 3], [-1, -790, -440, 500, '#e8d6ae', '#9a6a3c', 'g', '#a85a42', 'glass', 3],
      [-1, -430, -90, 610, '#c7d5e2', '#4a6484', 'f', '#8794a4', 'window', 3], [-1, -80, 170, 480, '#e6bfa2', '#94523c', 'g', '#5f7488', 'step', 2], [-1, 180, 520, 640, '#f0e4c8', '#7a6448', 'f', '#a89a84', 'home', 3, 'balcony'],
      [-1, 530, 860, 520, '#bcd0b4', '#5a7450', 'g', '#a85a42', 'glass', 3], [-1, 870, 1180, 600, '#dcc0c4', '#80505c', 'f', '#988488', 'home', 3], [-1, 1190, 1500, 500, '#e4d2b0', '#8a6a48', 'g', '#6d7f8e', 'home', 3],
      [1, -1500, -1160, 600, '#e2cfa6', '#8a6438', 'f', '#a89878', 'home', 3], [1, -1150, -830, 500, '#c9d8d6', '#4e7070', 'g', '#a85a42', 'glass', 3], [1, -820, -470, 640, '#ecd8c0', '#94603c', 'f', '#a8947c', 'home', 3],
      [1, -460, -100, 520, '#bfd0dc', '#46607c', 'g', '#5f7488', 'home', 3], [1, -90, 270, 620, '#f2dcae', '#a0622c', 'f', '#ae9a70', 'shop', 3], [1, 280, 580, 480, '#d8b8a0', '#7c4a38', 'g', '#6d7f8e', 'step', 2],
      [1, 590, 920, 640, '#d3dcc2', '#5e6e48', 'f', '#8f9a80', 'glass', 3], [1, 930, 1210, 500, '#efd9bc', '#96623e', 'g', '#a85a42', 'home', 2], [1, 1220, 1500, 580, '#c6cede', '#4e5c80', 'f', '#8a92a4', 'home', 3]];
    return L.map(([s, z0, z1, h, wall, trim, roof, tile, foot, n, extra], i) => ({ s, z0, z1, h, wall, trim, roof, tile, foot, n, extra, i, x0: s < 0 ? -FX - 330 : FX, x1: s < 0 ? -FX : FX + 330 }));
  });
  const warm = (col, k) => k > 0 ? tint(col, '#ffdf9c', k) : tint(col, '#50628a', -k);
  const LIT1 = { front: s => s > 0 ? 0.26 : -0.3, south: 0.12, north: -0.34 };
  // One house: walls, then everything on its front from the wall outwards.
  function house(c, P, h, T, st) {
    if (max(P.view([h.s * FX, 200, h.z0])[2], P.view([h.s * FX, 200, h.z1])[2], P.view([h.s * (FX + 330), 200, h.z0])[2], P.view([h.s * (FX + 330), 200, h.z1])[2]) < -160) return;
    const { s, z0, z1, x0, x1, i } = h, fx = s * FX, F = (z, y, out = 0) => [fx - s * out, y, z], W = z1 - z0, k = LIT1.front(s), wall = warm(h.wall, k), trim = warm(h.trim, k * 0.7), shade1 = warm(deep(h.wall, 0.26), k);
    // corners run bottom left, bottom right, top right, top left as seen from the street
    const Q = (a, b, y0, y1, out = 0) => s > 0 ? [F(b, y0, out), F(a, y0, out), F(a, y1, out), F(b, y1, out)] : [F(a, y0, out), F(b, y0, out), F(b, y1, out), F(a, y1, out)];
    const far = abs(P.pos[2] - (z0 + z1) / 2) > 2600, Hh = h.h;
    if (P.pos[2] < z0) quad(c, P, [[x0, 0, z0], [x1, 0, z0], [x1, Hh, z0], [x0, Hh, z0]], q => space.vfade(c, q, warm(deep(h.wall, 0.12), 0.1), warm(h.wall, 0.16), warm(h.wall, 0.2)));
    else if (P.pos[2] > z1) quad(c, P, [[x1, 0, z1], [x0, 0, z1], [x0, Hh, z1], [x1, Hh, z1]], q => space.vfade(c, q, warm(deep(h.wall, 0.3), -0.3), warm(deep(h.wall, 0.16), -0.3), warm(deep(h.wall, 0.1), -0.26)));
    if ((P.pos[0] - (fx + s * 330)) * s > 0) { const bx = fx + s * 330, R1 = (a, b, y0, y1, o) => s < 0 ? [[bx + s * o, y0, b], [bx + s * o, y0, a], [bx + s * o, y1, a], [bx + s * o, y1, b]] : [[bx + s * o, y0, a], [bx + s * o, y0, b], [bx + s * o, y1, b], [bx + s * o, y1, a]]; if (quad(c, P, R1(z0, z1, 0, Hh, 0), q => space.vfade(c, q, warm(deep(h.wall, 0.2), -s * 0.24), warm(h.wall, -s * 0.24), warm(h.wall, -s * 0.24)))) for (let f = 0; f < (Hh > 560 ? 4 : 3); f++) for (let j = 0; j < 2; j++) { const z = lerp(z0, z1, 0.3 + 0.4 * j), y = 50 + f * 142; quad(c, P, R1(z - 42, z + 42, y - 6, y + 92, 1), '#e8dcc4'); quad(c, P, R1(z - 35, z + 35, y, y + 86, 2), s < 0 ? '#d8b47c' : '#5f7f9a'); } }
    const front = quad(c, P, Q(z0, z1, 0, Hh), q => space.vfade(c, q, shade1, wall, wall));
    // the roof
    if (h.roof === 'g') {
      const rx = fx + s * 165, ry = Hh + 118, o = 34, t = warm(h.tile, k + 0.06), t2 = warm(deep(h.tile, 0.2), k), a = [fx - s * o, Hh - 16, z0 - 12], b = [fx - s * o, Hh - 16, z1 + 12], r0 = [rx, ry, z0 - 12], r1 = [rx, ry, z1 + 12], bk0 = [fx + s * (330 + o), Hh - 16, z0 - 12], bk1 = [fx + s * (330 + o), Hh - 16, z1 + 12];
      quad(c, P, s > 0 ? [bk0, bk1, r1, r0] : [bk1, bk0, r0, r1], t2); const gable = warm(h.wall, P.pos[2] < z0 ? 0.2 : -0.24); quad(c, P, s > 0 ? [[fx, Hh, z0], [fx + 330, Hh, z0], [rx, ry - 8, z0]] : [[fx - 330, Hh, z0], [fx, Hh, z0], [rx, ry - 8, z0]], gable); quad(c, P, s > 0 ? [[fx + 330, Hh, z1], [fx, Hh, z1], [rx, ry - 8, z1]] : [[fx, Hh, z1], [fx - 330, Hh, z1], [rx, ry - 8, z1]], gable);
      const top = quad(c, P, s > 0 ? [b, a, r0, r1] : [a, b, r1, r0], q => space.vfade(c, q, t2, t, light(t, 0.1))); if (top && !far) { for (let j = 1; j < (LITE ? 8 : 14); j++) { const z = lerp(z0 - 12, z1 + 12, j / (LITE ? 8 : 14)); seg(c, P, [a[0], a[1], z], [rx, ry, z], rgba(deep(h.tile, 0.4), 0.5), max(0.6, 3 * P.f / max(200, P.view([fx, Hh, z])[2]))); } }
      quad(c, P, s > 0 ? [[a[0], a[1] - 9, b[2]], [a[0], a[1] - 9, a[2]], a, b] : [[a[0], a[1] - 9, a[2]], [a[0], a[1] - 9, b[2]], b, a], trim);
    } else {
      const cap = Hh + 26; quad(c, P, [[x0, Hh, z0], [x1, Hh, z0], [x1, Hh, z1], [x0, Hh, z1]], warm(h.tile, 0.16)); for (const [a, b] of [[[x0, z1], [x1, z1]], [[x1, z0], [x0, z0]]]) quad(c, P, [[a[0], Hh, a[1]], [b[0], Hh, b[1]], [b[0], cap, b[1]], [a[0], cap, a[1]]].reverse(), deep(h.wall, 0.3));
      const tx = fx + s * 190, tz = lerp(z0, z1, 0.3 + 0.4 * noise(i * 5)), tk = warm('#c9d2d2', 0.1), bx = (a, b, y0, y1, u, v, col) => { quad(c, P, [[a, y0, u], [b, y0, u], [b, y1, u], [a, y1, u]], col); quad(c, P, [[b, y0, v], [a, y0, v], [a, y1, v], [b, y1, v]], deep(col, 0.3)); quad(c, P, [[a, y0, v], [a, y0, u], [a, y1, u], [a, y1, v]], light(col, 0.12)); quad(c, P, [[b, y0, u], [b, y0, v], [b, y1, v], [b, y1, u]], deep(col, 0.12)); quad(c, P, [[a, y1, u], [b, y1, u], [b, y1, v], [a, y1, v]], light(col, 0.2)); };
      bx(tx - 44, tx + 44, Hh + 26, Hh + 100, tz - 44, tz + 44, tk); quad(c, P, [[x0, Hh, z0 - 5], [x1, Hh, z0 - 5], [x1, cap, z0 - 5], [x0, cap, z0 - 5]], warm(h.trim, 0.1)); quad(c, P, [[x1, Hh, z1 + 5], [x0, Hh, z1 + 5], [x0, cap, z1 + 5], [x1, cap, z1 + 5]], warm(deep(h.trim, 0.2), -0.2)); quad(c, P, Q(z0 - 5, z1 + 5, Hh - 8, cap, 7), trim);
    }
    if (!front || abs(P.pos[0]) > 3000) return; const mz = P.view(F((z0 + z1) / 2, 200))[2], px = P.f / max(80, mz), lw = v => max(0.5, v * px);
    // upper floors
    const floors = Hh > 560 ? 3 : 2, y1 = 214, fh = (Hh - 24 - y1) / (floors), glassA = s > 0 ? '#f3d49a' : '#7fa6c4', glassB = s > 0 ? '#b9895c' : '#48688a', frame = warm('#f4ead6', k * 0.8);
    for (let f = 0; f < floors; f++) for (let j = 0; j < h.n; j++) {
      const w = min(92, W / h.n * 0.6), cz = z0 + W * (j + 0.5) / h.n, yb = y1 + fh * f + fh * 0.16, yt = yb + fh * 0.66, id = i * 31 + f * 7 + j; if (h.extra === 'balcony' && f === 1 && j === 1) continue;
      quad(c, P, Q(cz - w / 2 - 7, cz + w / 2 + 7, yb - 7, yt + 7, 1), frame); const g = quad(c, P, Q(cz - w / 2, cz + w / 2, yb, yt, 1.2), q => space.vfade(c, q, glassB, glassA, light(glassA, 0.25))); if (!g) continue;
      const b = noise(id) * 0.7; if (b > 0.12) quad(c, P, Q(cz - w / 2, cz + w / 2, yt - (yt - yb) * b, yt, 1.4), warm(['#f2e6cc', '#e2a886', '#bcd2c0', '#dcc7d8'][floor(noise(id + 3) * 4)], k * 0.8));
      if (far) continue; seg(c, P, F(cz, yb, 2), F(cz, yt, 2), frame, lw(5)); quad(c, P, Q(cz - w / 2 - 12, cz + w / 2 + 12, yb - 15, yb - 7, 12), trim);
      if (noise(id + 9) > 0.62) { quad(c, P, Q(cz - w / 2 - 4, cz + w / 2 + 4, yb - 13, yb + 8, 24), warm('#a8583a', k)); for (let q = 0; q < 5; q++) { const e = P.proj(F(cz - w / 2 + 6 + q * (w - 12) / 4, yb + 15 + 5 * noise(id + q), 24)); if (e) disc(c, e[0], e[1], 10 * P.f / e[2], q % 2 ? warm('#6f9a4c', k) : warm(['#e8567a', '#f2b23c', '#f4ead6'][floor(noise(id + 5) * 3)], k * 0.6)); } }
    }
    // the ground floor
    quad(c, P, Q(z0, z1, 0, 26, 2), warm(deep(h.trim, 0.1), k)); quad(c, P, Q(z0, z1, 200, 211, 5), trim);
    const door = (a, col) => { quad(c, P, Q(a - 44, a + 44, 0, 186, 2), frame); quad(c, P, Q(a - 36, a + 36, 6, 178, 3), q => space.vfade(c, q, deep(col, 0.24), col, light(col, 0.1))); quad(c, P, Q(a - 24, a + 24, 104, 164, 4), glassB); const e = P.proj(F(a + 27, 88, 6)); if (e) disc(c, e[0], e[1], 4 * P.f / e[2], '#f2d27a'); quad(c, P, Q(a - 54, a + 54, 0, 9, 40), warm('#b8aa98', k)); quad(c, P, [F(a - s * -54, 9, 40), F(a - s * 54, 9, 40), F(a - s * 54, 9, 0), F(a - s * -54, 9, 0)], warm('#d8cab4', k)); };
    const pane = (a, b, y0, yy) => { quad(c, P, Q(a - 8, b + 8, y0 - 8, yy + 8, 2), frame); return quad(c, P, Q(a, b, y0, yy, 3), q => space.vfade(c, q, glassB, tint(glassB, glassA, 0.6), glassA)); };
    const cols = ['#4f7f8c', '#b4553c', '#5f8a58', '#c08a34', '#7a5a84'], dc = warm(cols[i % 5], k * 0.8);
    if (h.foot === 'home' || h.foot === 'step') { const a = lerp(z0, z1, h.foot === 'step' ? 0.5 : 0.26 + 0.44 * (i % 2)), b = lerp(z0, z1, 0.72 - 0.44 * (i % 2)); door(a, dc); if (h.foot === 'home') { pane(b - 58, b + 58, 74, 176); seg(c, P, F(b, 74, 4), F(b, 176, 4), frame, lw(5)); } else for (const d of sides) pane(a + d * 88 - 22, a + d * 88 + 22, 74, 176); }
    if (h.foot === 'glass') { pane(z0 + 34, z1 - 116, 44, 184); door(z1 - 62, dc); for (let j = 1; j < 3; j++) { const z = lerp(z0 + 34, z1 - 116, j / 3); seg(c, P, F(z, 44, 4), F(z, 184, 4), frame, lw(5)); } awning(c, P, h, F, Q, warm(cols[(i + 2) % 5], k), warm('#f6ead0', k)); }
    if (h.foot === 'window') bigPane(c, P, h, F, Q, T, st, k, frame, door);
    if (h.foot === 'shop') shop(c, P, h, F, Q, T, st, k, frame);
    if (h.extra === 'balcony') balcony(c, P, h, F, Q, T, st, k, frame, y1 + fh, fh);
    if (!far) { const pz = z1 - 12; seg(c, P, F(pz, 14, 8), F(pz, Hh - 10, 8), warm(deep(h.trim, 0.14), k), lw(9)); if (i % 3 === 0) { const a = lerp(z0, z1, 0.5), y = y1 + fh - 12; quad(c, P, Q(a - 36, a + 36, y, y + 46, 34), warm('#e6e4da', k)); quad(c, P, s > 0 ? [F(a - 36, y, 34), F(a - 36, y, 0), F(a - 36, y + 46, 0), F(a - 36, y + 46, 34)] : [F(a - 36, y, 0), F(a - 36, y, 34), F(a - 36, y + 46, 34), F(a - 36, y + 46, 0)], warm('#c4c2b8', k)); const e = P.proj(F(a - 10, y + 23, 35)); if (e) { disc(c, e[0], e[1], 17 * P.f / e[2], warm('#7e8686', k)); disc(c, e[0], e[1], 6 * P.f / e[2], warm('#c4c8c4', k)); } } }
  }
  function awning(c, P, h, F, Q, a1, a2) {
    const { s, z0, z1 } = h, n = LITE ? 6 : 9; for (let j = 0; j < n; j++) { const a = lerp(z0 + 16, z1 - 16, j / n), b = lerp(z0 + 16, z1 - 16, (j + 1) / n), col = j % 2 ? a2 : a1; const tq = [F(b, 222, 92), F(a, 222, 92), F(a, 262, 4), F(b, 262, 4)]; quad(c, P, s > 0 ? tq : tq.slice().reverse(), col); quad(c, P, s > 0 ? tq.slice().reverse() : tq, deep(col, 0.3)); quad(c, P, Q(a, b, 204, 222, 92), deep(col, 0.12)); }
    flat(c, P, [F(z0 + 16, 222, 92), F(z0 + 16, 262, 4), F(z0 + 16, 214, 4)], deep(a1, 0.22)); flat(c, P, [F(z1 - 16, 222, 92), F(z1 - 16, 262, 4), F(z1 - 16, 214, 4)], deep(a1, 0.22));
  }
  // The corner shop: crates of fruit outside, a shutter that comes down with the alert (st.shut 0 to 1).
  function shop(c, P, h, F, Q, T, st, k, frame) {
    const a = h.z0 + 26, b = h.z1 - 26; quad(c, P, Q(a - 10, b + 10, 0, 196, 2), frame); quad(c, P, Q(a, b, 0, 188, 3), q => space.vfade(c, q, '#3c2a22', '#8a5c34', '#ffd890'));
    if (st.shut < 0.97) for (let y = 0; y < 3; y++) { quad(c, P, Q(a + 8, b - 8, 62 + y * 40, 66 + y * 40, 4), '#c89a60'); for (let j = 0; j < (LITE ? 9 : 14); j++) { const z = lerp(a + 18, b - 18, j / (LITE ? 8 : 13)), e = P.proj(F(z, 75 + y * 40, 5)); if (e) disc(c, e[0], e[1], 9 * P.f / e[2], ['#e0603a', '#f0b040', '#7aa24a', '#d8d0b8', '#b04a5a'][(j + y * 2) % 5]); } }
    if (st.shut > 0.01) { const y0 = lerp(186, 2, st.shut), rows = LITE ? 9 : 15; quad(c, P, Q(a, b, y0, 188, 9), q => space.vfade(c, q, warm('#8e9ca4', k), warm('#b8c4c8', k), warm('#d4dcdc', k))); for (let j = 1; j < rows; j++) { const y = y0 + j * 188 / rows; if (y < 186) seg(c, P, F(a, y, 9.5), F(b, y, 9.5), rgba('#4a565e', 0.6), max(0.5, 2.4 * P.f / max(80, P.view(F(a, y))[2]))); } quad(c, P, Q(a, b, y0, y0 + 9, 11), warm('#5a666e', k)); }
    awning(c, P, h, F, Q, warm('#c8492e', k), warm('#f8ecd2', k));
  }
  // The clean window: a wide pane, polished in the first act, covered in blue in the second (st.blue 0 to 1).
  function bigPane(c, P, h, F, Q, T, st, k, frame, door) {
    const a = -400, b = -196; quad(c, P, Q(a - 9, b + 9, 36, 192, 2), frame); const g = quad(c, P, Q(a, b, 45, 183, 3), q => space.vfade(c, q, '#4a6c86', '#8fbcd0', '#e4f0e8')); door(-136, warm('#c08a34', k * 0.8));
    if (g) { for (const [z, w] of [[-352, 30], [-300, 12], [-246, 40]]) quad(c, P, h.s > 0 ? [F(z + w, 45, 3.4), F(z, 45, 3.4), F(z + 60, 183, 3.4), F(z + 60 + w, 183, 3.4)] : [F(z, 45, 3.4), F(z + w, 45, 3.4), F(z + w + 40, 183, 3.4), F(z + 40, 183, 3.4)], rgba(white, 0.2)); }
    if (st.blue > 0.01) splat(c, P, (u, v) => F(lerp(a, b, u), lerp(45, 183, v), 4), st.blue, '#2f62c8', st.wipe);
    quad(c, P, Q(a - 12, b + 12, 28, 38, 14), warm(h.trim, k));
  }
  // Soot on a flat thing: blots that land one after another. p(u, v) is a point of it; clean: a stroke wiped through it.
  function splat(c, P, p, k, col, clean) {
    const q = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([u, v]) => P.proj(p(u, v))); if (q.some(x => !x)) return; c.save(); c.beginPath(); q.forEach((x, i) => i ? c.lineTo(x[0], x[1]) : c.moveTo(x[0], x[1])); c.closePath(); c.clip();
    const w = hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]), hh = hypot(q[3][0] - q[0][0], q[3][1] - q[0][1]); poly(c, q.map(x => [x[0], x[1]]), rgba(deep(col, 0.2), 0.74 * unit(k * 1.3)));
    for (let i = 0; i < (LITE ? 34 : 60); i++) { const a = unit(k * 2.2 - noise(i * 3)); if (a <= 0) continue; const u = noise(i * 7 + 1), v = noise(i * 11 + 2), e = P.proj(p(u, v)); if (e) disc(c, e[0], e[1], (0.05 + 0.13 * noise(i * 5)) * min(w, hh) * a, rgba(i % 3 ? col : light(col, 0.3), 0.7)); }
    if (clean > 0) { const pts = list(20, i => { const u = i / 19 * clean; return P.proj(p(0.16 + 0.68 * u, 0.5 + 0.3 * sin(u * 9))); }).filter(Boolean).map(x => [x[0], x[1]]); if (pts.length > 1) { c.lineCap = 'round'; line(c, pts, '#a8d0dc', hh * 0.17); line(c, pts, rgba('#e4f4f0', 0.7), hh * 0.07); } }
    c.restore();
  }
  // The laundry balcony, on the left, first floor.
  const BAL = { z: 350, y: 350, w: 92, d: 74 };
  function balcony(c, P, h, F, Q, T, st, k, frame, y, fh) {
    const { z, w, d } = BAL, a = z - w, b = z + w, y0 = BAL.y; quad(c, P, Q(z - 50, z + 50, y0, y0 + 122, 1), frame); quad(c, P, Q(z - 42, z + 42, y0 + 4, y0 + 116, 2), q => space.vfade(c, q, '#3a4658', '#5a6c82', '#8ea4b4'));
    const col = warm('#e8dcc6', k); quad(c, P, Q(a, b, y0 - 14, y0, d), col); quad(c, P, [F(a, y0 - 14, d), F(b, y0 - 14, d), F(b, y0 - 14, 0), F(a, y0 - 14, 0)].reverse(), deep(col, 0.3)); quad(c, P, [F(a, y0 - 14, d), F(b, y0 - 14, d), F(b, y0 - 14, 0), F(a, y0 - 14, 0)], deep(col, 0.3)); for (const [zz, r] of [[a, 0], [b, 1]]) { const q = [F(zz, y0 - 14, d), F(zz, y0 - 14, 0), F(zz, y0, 0), F(zz, y0, d)]; quad(c, P, q, deep(col, 0.12)); quad(c, P, q.slice().reverse(), deep(col, 0.12)); }
  }
  const rail = (c, P) => { const { z, y, w, d } = BAL, X0 = -FX + d, k = '#6a5844', lw = v => max(0.5, v * P.f / max(60, P.view([X0, y, z])[2])); for (let j = 0; j <= 10; j++) { const zz = z - w + j * w / 5; seg(c, P, [X0, y, zz], [X0, y + 58, zz], k, lw(3)); } seg(c, P, [X0, y + 59, z - w], [X0, y + 59, z + w], k, lw(6)); for (const d1 of sides) { seg(c, P, [X0, y + 59, z + d1 * w], [-FX, y + 59, z + d1 * w], k, lw(5)); for (const u of [0.33, 0.66]) seg(c, P, [lerp(X0, -FX, u), y, z + d1 * w], [lerp(X0, -FX, u), y + 58, z + d1 * w], k, lw(3)); } };

  // ---- Sky, hills, ground. ----
  const puffsDay = lazy(() => list(LITE ? 3 : 5, i => puff(i * 7 + 2, { hi: '#fffaf0', mid: '#f4dcc2', lo: '#c2a8b4', from: [-0.7, -0.6], lobes: 40 }))), puffsStorm = lazy(() => list(LITE ? 3 : 5, i => puff(i * 9 + 40, { hi: '#8a4a5a', mid: '#3e2438', lo: '#160c1a', from: [0.2, 1], lobes: 46 })));
  const CLOUDS = [[-2.7, 0.3, 0.2], [-2.2, 0.2, 0.14], [-1.5, 0.34, 0.22], [-0.9, 0.22, 0.15], [-0.46, 0.4, 0.2], [0.1, 0.24, 0.13], [0.62, 0.36, 0.19], [1.2, 0.2, 0.14], [1.9, 0.32, 0.2], [2.5, 0.2, 0.12], [3.05, 0.42, 0.2], [2.86, 0.17, 0.1]];
  const wrapA = a => { a = (a + PI) % tau; return a < 0 ? a + PI : a - PI; };
  function heavens(c, P, T, storm) {
    const hz = P.horizon, x0 = seen.x0, w = seen.x1 - seen.x0, back = 0.5 + 0.5 * cos(P.yaw); // the side of the sun is paler
    if (hz > seen.y0) { const top = min(seen.y0, hz - P.f * 0.9); const g = c.createLinearGradient(0, hz, 0, hz - P.f * 1.25); g.addColorStop(0, tint('#ffe2ae', '#f7dcc0', back)); g.addColorStop(0.22, tint('#e9d8bc', '#cfdcdc', back)); g.addColorStop(0.55, '#8fc0de'); g.addColorStop(1, '#4b8fc6'); c.fillStyle = g; c.fillRect(x0, top, w, min(seen.y1, hz + 2) - top); }
    const pics = puffsDay(); CLOUDS.forEach(([az, el, s], i) => { const a = az + T * 0.0009; if (abs(wrapA(a - P.yaw)) > 1.3) return; const e = farPoint(P, a, el); if (!e) return; const r = s * P.f; for (let j = 0; j < 4; j++) billow(c, pics[(i + j) % pics.length], e[0] + (j - 1.5) * r * 0.62, e[1] + r * 0.13 * (j % 2 ? -1 : 1), r * (0.62 - 0.1 * abs(j - 1.5)), 0.85, 0); });
    if (storm > 0.004) stormSky(c, P, T, storm);
    for (const [lo, hi, col, sd] of [[0.012, 0.085, '#a9b8bc', 3], [0.004, 0.05, '#8fa58e', 8]]) { const pts = []; let st = false; for (let a = floor((P.yaw - 1.25) / 0.05) * 0.05; a < P.yaw + 1.3; a += 0.05) { const m = round(((a % tau) + tau) % tau / 0.05), n = 0.5 + 0.28 * sin(m * 0.05 * 5 + sd) + 0.22 * sin(m * 0.05 * 11 + sd * 2), e = farPoint(P, a, lerp(lo, hi, n)); if (!e || abs(e[0]) > 9000) continue; pts.push([e[0], e[1]]); st = true; } if (st && pts.length > 1) { const b = min(seen.y1 + 40, hz + 30); if (b > seen.y0) poly(c, [[pts[0][0], b], ...pts, [pts[pts.length - 1][0], b]], storm > 0 ? tint(col, '#4a3848', storm * 0.6 * unit(cos(P.yaw))) : col); } }
    if (hz < seen.y1) { const g = c.createLinearGradient(0, hz, 0, hz + P.f * 0.8); g.addColorStop(0, '#c9c3a0'); g.addColorStop(0.25, '#b8b585'); g.addColorStop(1, '#a4a572'); c.fillStyle = g; c.fillRect(x0, max(seen.y0, hz), w, seen.y1 - max(seen.y0, hz)); }
  }
  // The storm belongs to the robot alone: it hangs over its end of the street and nowhere else.
  function stormSky(c, P, T, s) {
    const m = P.view([0, 1700, 5200]); if (m[2] < 200) return; const e = P.screen(m), R = lerp(5000, 11000, unit(cos(P.yaw) * 1.4)) * P.f / m[2], hz = P.horizon;
    c.save(); c.beginPath(); c.rect(seen.x0, seen.y0, seen.x1 - seen.x0, max(0, hz + 3 - seen.y0)); c.clip();
    const g = c.createRadialGradient(e[0], e[1], R * 0.05, e[0], e[1], R); g.addColorStop(0, rgba('#7a2c30', 0.98 * s)); g.addColorStop(0.24, rgba('#4a1e34', 0.98 * s)); const w = unit(cos(P.yaw) * 1.8 - 0.4); g.addColorStop(0.5, rgba('#26142a', 0.96 * s)); g.addColorStop(0.72, rgba('#241a34', lerp(0.62, 0.95, w) * s)); g.addColorStop(0.88, rgba('#241a34', lerp(0.2, 0.93, w) * s)); g.addColorStop(1, rgba('#241a34', 0.92 * w * s)); c.fillStyle = g; c.fillRect(seen.x0, seen.y0, seen.x1 - seen.x0, seen.y1 - seen.y0);
    const pics = puffsStorm(), n = LITE ? 22 : 38; for (let i = 0; i < n; i++) { const a = noise(i * 3 + 1) * tau + T * 0.02 * (i % 2 ? 1 : 0.6), r = 900 + lerp(2600, 5200, unit(cos(P.yaw) * 1.4)) * noise(i * 5 + 2), q = P.proj([cos(a) * r, 2300 + 1500 * noise(i * 7) - r * 0.12, 5200 + sin(a) * r * 0.5]); if (!q) continue; billow(c, pics[i % pics.length], q[0], q[1], (800 + 900 * noise(i * 9)) * P.f / q[2], 0.8 * s, a); }
    c.restore();
  }
  // A bolt far behind the robot. It grows, stays, and goes out slowly: one light, never a flicker.
  function lightning(c, P, T, at, x, seed) {
    const u = T - at; if (u < 0 || u > 2.6) return; const a = rise(u, 0, 0.35) * (1 - rise(u, 0.6, 2.5)), pts = []; let px = x, y = 3400; for (let i = 0; i < 15; i++) { pts.push([px, y, 5600]); y -= 230; px += (noise(seed + i * 3) - 0.5) * 420; } const q = pts.slice(0, ceil(15 * rise(u, 0, 0.3)) + 1).map(P.proj).filter(Boolean).map(v => [v[0], v[1]]); if (q.length < 2) return; const k = P.f / 5600;
    lay(c, () => { const m = q[floor(q.length / 2)]; glow(c, m[0], m[1], 2300 * k, '#c86a8a', 0.4 * a); line(c, q, rgba('#ff9ab0', 0.35 * a), 90 * k); line(c, q, rgba('#ffe4e4', 0.95 * a), 24 * k); const b = list(6, i => { const p = pts[5 + i]; return P.proj([pts[5][0] + (p[0] - pts[5][0]) * -0.8 + i * 90, p[1], p[2]]); }).filter(Boolean).map(v => [v[0], v[1]]); if (b.length > 1 && u > 0.2) line(c, b, rgba('#ffd0d8', 0.7 * a), 13 * k); });
  }
  const BAY = { x0: 116, x1: 250, z0: -120, z1: 172 }, BIG = { x: 610, z0: 2050, z1: 3120 };
  function ground(c, P, T, storm) {
    const g = (pts, col) => flat(c, P, pts.map(([x, z]) => [x, 0, z]), col), road = [[-RX, -1900], [RX, -1900], [RX, 1640], [-RX, 1640]];
    // the square at the robot's end, the meadow's path at the other
    g([[-1500, 1520], [1500, 1520], [1700, 3700], [-1700, 3700]], q => space.vfade(c, q, '#c9b79a', '#bfae94', '#b4a48e')); if (storm > 0) g([[-1500, 1520], [1500, 1520], [1700, 3700], [-1700, 3700]], rgba('#3a2034', 0.5 * storm)); g([[-420, -3200], [420, -3200], [RX + 170, -1500], [-RX - 170, -1500]], '#cdb890');
    flat(c, P, road.map(([x, z]) => [x, 0, z]), '#8d8a88');
    // the houses' shade lies over the left half of the road; between two of them a bar of sun comes through
    const kx = -SUN[0] / SUN[1], kz = -SUN[2] / SUN[1]; c.save(); { const q = [[-RX, -1900], [RX, -1900], [RX, 1640], [-RX, 1640]].map(([x, z]) => P.view([x, 0, z])), v = space.clipNear(q, P.near); if (v.length > 2) { c.beginPath(); v.map(P.screen).forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.clip(); for (const h of HOUSES()) { if (h.s > 0) continue; const y = h.h + (h.roof === 'g' ? 40 : 26), a = [h.x1 + kx * y, 0, h.z0 + kz * y + 26], b = [h.x1 + kx * y, 0, h.z1 + kz * y + 26]; flat(c, P, [[h.x1, 0, h.z0], a, b, [h.x1, 0, h.z1]], rgba('#33405e', 0.42)); } } } c.restore();
    const z0 = P.pos[2] - 200, wd = (v, p) => max(0.5, v * P.f / max(40, P.view(p)[2])); const near = z => { const v = P.view([0, 0, z])[2]; return v > -260 && v < 3600; };
    for (let z = -1800; z < 1600; z += 190) if (near(z) && (z < BAY.z0 - 700 || true)) g([[-6, z], [6, z], [6, z + 96], [-6, z + 96]], '#e9e2cc');
    for (let x = -236; x < 240; x += 62) g([[x, 610], [x + 36, 610], [x + 36, 740], [x, 740]], '#f0e9d6'); // the crossing
    const ln = (a, b, c1, d) => g([[a, b], [c1, b], [c1, d], [a, d]], '#f6f0de'); ln(BAY.x0, BAY.z0, BAY.x0 + 7, BAY.z1); for (const z of [BAY.z0, BAY.z1 - 7]) ln(BAY.x0, z, BAY.x1, z + 7); ln(BAY.x0, BAY.z1 + 230, BAY.x0 + 7, BAY.z1); ln(BAY.x0, BAY.z1 + 223, BAY.x1, BAY.z1 + 230); ln(BAY.x0, BAY.z0 - 230, BAY.x0 + 7, BAY.z0); ln(BAY.x0, BAY.z0 - 230, BAY.x1, BAY.z0 - 223);
    // the giant's own bay
    { const { x, z0: a, z1: b } = BIG, t = 26, w = storm > 0 ? tint('#f6f0de', '#a88a94', storm * 0.5) : '#f6f0de', L = (p, q, r, s) => g([[p, q], [r, q], [r, s], [p, s]], w); L(-x, a, -x + t, b); L(x - t, a, x, b); L(-x, b - t, x, b); for (const d of sides) L(d > 0 ? x - 190 : -x, a, d > 0 ? x : -x + 190, a + t); }
    for (const d of sides) { // pavements: the kerb's face, the flags, their joints
      const X = d * RX, F1 = d * FX, w = d > 0 ? '#dcc6a0' : '#a9a7ae'; flat(c, P, [[X, 0, -1540], [X, KERB, -1540], [X, KERB, 1540], [X, 0, 1540]], P.pos[0] * d < RX ? (d > 0 ? '#a08c74' : '#8d8c96') : 'rgba(0,0,0,0)'); flat(c, P, [[X, KERB, -1540], [F1, KERB, -1540], [F1, KERB, 1540], [X, KERB, 1540]], w); flat(c, P, [[X, KERB, -1540], [X + d * 15, KERB, -1540], [X + d * 15, KERB, 1540], [X, KERB, 1540]], d > 0 ? '#efdcb8' : '#c0bec4');
      for (let z = -1500; z < 1540; z += 96) if (near(z)) seg(c, P, [X, KERB, z], [F1, KERB, z], rgba(d > 0 ? '#8a7452' : '#6a6a78', 0.5), wd(2, [X, 0, z]));
      if (storm > 0) flat(c, P, [[X, KERB, 1000], [F1, KERB, 1000], [F1, KERB, 1540], [X, KERB, 1540]], rgba('#3a2034', 0.2 * storm));
    }
    for (const [x, z] of [[-60, -420], [70, 330], [-110, 980]]) { const p = list(16, i => [x + 30 * cos(i / 16 * tau), z + 30 * sin(i / 16 * tau)]); g(p, '#6c6a6c'); g(p.map(([a, b]) => [x + (a - x) * 0.8, z + (b - z) * 0.8]), '#7c7a7a'); }
  }
  // Poles and wires down both sides, and a few trees at the far end.
  const poleM = lazy(() => { const g = mats.matte('#a39a8c'), d = mats.metal('#5a646a', { metal: 0.4 }), n = LITE ? 6 : 10; return join(lathe0([[0, 0], [12, 0], [8, 700], [0, 702]], n, g), move(block0(104, 8, 8, d, { bevel: 0 }), { at: [0, 652, 0] }), move(block0(76, 7, 7, d, { bevel: 0 }), { at: [0, 612, 0] }), move(lathe0([[0, 0], [17, 0], [18, 50], [0, 54]], n, mats.metal('#8a969a', { metal: 0.4 })), { at: [25, 550, 0] })); });
  const POLES = [-1420, -1000, 640].map((z, i) => [i % 2 ? 286 : -286, z]);
  function wires(c, P) { for (let i = 0; i < POLES.length - 1; i++) for (const o of [-44, 0, 44]) { const [x, z] = POLES[i], [X, Z] = POLES[i + 1], q = []; for (let j = 0; j <= 10; j++) { const u = j / 10, p = P.proj([lerp(x, X, u) + o, 660 - 70 * sin(u * PI), lerp(z, Z, u)]); if (p) q.push([p[0], p[1]]); else if (q.length) break; } if (q.length > 1) line(c, q, rgba('#38404a', 0.8), max(0.6, 3 * P.f / max(300, abs(P.view([0, 600, (z + Z) / 2])[2])))); } }
  const treeM = lazy(() => { const bark = mats.matte('#6e5038'), a = mats.matte('#7ea04e'), b = mats.matte('#5f8442'), blob = (x, y, z, r, m, s) => facet(move(ball0(1, m, LITE ? 6 : 9, LITE ? 4 : 6), { at: [x, y, z], scale: [r, r * 0.84, r], turn: [s, s * 2, 0] })); return join(lathe0([[0, 0], [11, 0], [7, 130], [0, 132]], LITE ? 5 : 8, bark), blob(0, 190, 0, 78, a, 0.3), blob(46, 160, 14, 52, b, 1.1), blob(-48, 166, -8, 56, a, 2), blob(8, 236, 6, 50, b, 0.7)); });
  const TREES = [[-800, 1760, 1.4], [820, 1700, 1.6], [-900, 2500, 1.5], [960, 2700, 1.7], [-1100, 3300, 1.6], [1000, 3500, 1.5], [-620, -1760, 1.5], [560, -1900, 1.7], [900, -2700, 1.5], [-1000, -2600, 1.8]];

  // A figure keeps one model for a whole shot: the finer one if it is ever near enough in it.
  let ends = []; const grade = (p, s, least) => { let k = 0; for (const P of ends) { const v = P.view([p[0], p[1] + 95 * s, p[2]])[2]; if (v > 40) k = max(k, P.f * s * 185 / v); } return k * min(root.innerWidth || 1000, root.innerHeight || 1000) / 1000 > least ? 0 : 1e9; };

  // ---- The people of the street. Eight of them, and all of them have seen this before. ----
  const ANGLE = (from, to) => atan2(from[0] - to[0], from[2] - to[2]); // the yaw that faces it
  // Bigger heads on smaller bodies: friendlier, and a face can be read from across the road.
  const young = (F, bx, ty, big = 1.24) => { for (const q of [0, 1]) for (const p of F.parts({}, {}, q)) { const k = p.b === 'head' ? big : p.b.startsWith('foot') ? 1.12 : 0; if (k) for (const v of p.M.V) { if (p.b === 'head') { v[0] *= k / bx; v[1] *= k / ty; v[2] *= k / bx; } else { v[0] *= k; v[2] *= k; } } } F.big = big; return F; };
  const soft = (at, sc, m, tn) => move(ball0(1, m, LITE ? 6 : 10, LITE ? 4 : 7), { at, scale: sc, turn: tn });
  const FOLK = lazy(() => {
    const person = (look, add1, tall, build, big, drop = []) => { const F = young(figure('person', { look: { tie: look.shirt, ...look }, drop: ['badge', 'face', ...drop], add: add1, tall, build }), build, tall, big); F.pal = look; return F; };
    const wh = mats.matte('#efeae0', { rim: 0.2 }), hairM = c => mats.plastic(c), specs = join(...sides.map(s => move(tube0(list(LITE ? 8 : 14, i => [3.5 * cos(i / (LITE ? 8 : 14) * tau), 3.2 * sin(i / (LITE ? 8 : 14) * tau), 0]), 0.42, 3, mats.metal('#5a4a3a'), { closed: true }), { at: [s * 4, 12.6, -10.6] })), move(tube0([[-0.7, 0, 0], [0.7, 0, 0]], 0.4, 3, mats.metal('#5a4a3a')), { at: [0, 13, -10.8] }));
    const rollers = join(...[[0, 25, -4], [-5.6, 23, -4.6], [5.6, 23, -4.6], [0, 27.4, 2], [-6.4, 24, 3.4], [6.4, 24, 3.4], [0, 23.4, 9], [-8.4, 17, 1], [8.4, 17, 1]].map(([x, y, z], i) => move(lathe0([[0, -4], [2.9, -4], [2.9, 4], [0, 4]], LITE ? 6 : 9, mats.plastic(i % 2 ? '#f09ab4' : '#7ec8d8')), { at: [x, y, z], turn: [0, 0, PI / 2] })));
    const apron = (col, y0 = -34) => join(move(plate0([[-14, y0], [14, y0], [12, 25], [-12, 25]].reverse(), 1.4, mats.cloth(col, { two: true }), { bevel: 0 }), { at: [0, 0, -14.4] }), ...sides.map(s => rod([s * 11, 25, -14.6], [s * 7.6, 41, -9], 0.8, mats.cloth(col), 3)));
    const skirt = (col, r = 24, l = -78) => lathe0([[r, l], [r * 0.82, l * 0.5], [16, 4], [14.4, 16]], LITE ? 9 : 16, mats.cloth(col, { two: true })), flat1 = M => move(M, { scale: [1, 1, 0.74] }), mo = (c1, w = 3.4) => join(...sides.map(s => soft([s * 2.6, 7.2, -10], [w, 1.4, 1.5], hairM(c1), [0, 0, s * -0.34])));
    const cap = (c1, c2) => join(move(lathe0([[10.8, 0], [11.6, 3], [9, 7], [0, 8.4]], LITE ? 8 : 14, mats.cloth(c1)), { at: [0, 18, 0.4], turn: [-0.08, 0, 0] }), move(plate0(list(8, i => [9.6 * cos(PI + i / 7 * PI), 7 * sin(PI + i / 7 * PI)]), 1.2, mats.cloth(c2, { two: true }), { bevel: 0, fan: true }), { at: [0, 18.6, -8], turn: [PI / 2 - 0.14, 0, 0] }));
    // under a skirt there are only shins, and they never win over the cloth
    const skirted = F => { for (const q of [0, 1]) for (const p of F.parts({}, {}, q)) if (/^leg/.test(p.b)) p.M.F.length = 0; else if (/^shin/.test(p.b)) for (const f of p.M.F) f.bias = (f.bias || 0) - 16; return F; };
    return {
      news: person({ skin: '#dda680', hair: '#8a8278', jacket: '#8c6a48', lapel: '#7a5a3c', shirt: '#e8dcc0', trousers: '#4c4a48', shoe: '#3a2c24' }, { head: join(mo('#9a9288', 4), cap('#6c5a44', '#5a4a38')) }, 0.94, 1.02, 1.42, ['cap']),
      wash: person({ skin: '#c98e64', hair: '#2a1c14', jacket: '#5688b0', lapel: '#4a7698', shirt: '#f0ead8', trousers: '#5688b0', shoe: '#e8c04a' }, { head: join(cap('#f2c84a', '#e0b038'), mo('#2a1c14', 2.4)) }, 1.02, 0.86, 1.38, ['cap']),
      bons: person({ skin: '#e6b48c', hair: '#e6b48c', jacket: '#5c7a56', lapel: '#4e6a4a', shirt: '#f0e6d0', trousers: '#6a5c4c', shoe: '#4a3a2c' }, { head: join(soft([0, 1.6, -8.4], [4.6, 6, 3], wh), soft([0, 6.8, -10], [4.4, 1.4, 1.4], wh), ...sides.map(s => soft([s * 9, 13, 3], [1.8, 4, 4.6], wh))) }, 0.88, 0.94, 1.44, ['cap']),
      boy: person({ skin: '#eab48c', hair: '#3a2416', jacket: '#e8ae3a', lapel: '#d89a2c', shirt: '#f4eede', trousers: '#4a6a94', shoe: '#c8482e' }, { head: join(...[-6, -2, 2, 6].map(x => soft([x, 20.4 - abs(x) * 0.2, -8.2 + abs(x) * 0.24], [2.7, 3.6, 2.2], hairM('#3a2416')))) }, 0.68, 0.76, 1.5, ['cap']),
      laun: skirted(person({ skin: '#eebc98', hair: '#7a4424', jacket: '#e08a9c', lapel: '#c87088', shirt: '#fbeee0', trousers: '#e08a9c', shoe: '#f0e0d0' }, { head: rollers, hips: flat1(skirt('#e08a9c', 22, -60)) }, 0.94, 1.0, 1.42, ['cap'])),
      gran: skirted(person({ skin: '#ecc0a0', hair: '#d8d2cc', jacket: '#8c6aa4', lapel: '#7a5a92', shirt: '#f0e6da', trousers: '#5a4a5c', shoe: '#4a3a34' }, { head: join(soft([0, 24, 7], [5.4, 5, 5.2], hairM('#d8d2cc')), specs), hips: flat1(skirt('#6a5470', 23, -72)) }, 0.78, 0.9, 1.5, ['cap'])),
      shop: person({ skin: '#d89c74', hair: '#1e1612', jacket: '#eee6d4', lapel: '#dcd2bc', shirt: '#eee6d4', trousers: '#44505c', shoe: '#2c2a2a' }, { chest: apron('#3c7a70'), head: join(move(lathe0([[10.4, 0], [10.8, 1.6], [10.4, 3.4]], LITE ? 8 : 14, mats.cloth('#f4efe0', { two: true })), { at: [0, 17, 0.6] }), mo('#1e1612', 3)) }, 1, 1.12, 1.38, ['cap']),
      ward: person({ skin: '#dba27c', hair: '#5a3826', jacket: '#7c8894', lapel: '#6a7682', shirt: '#eef0ea', tie: '#3c4a58', trousers: '#4a5562', shoe: '#22262a', cap: '#5c6874', peak: '#2a3036' }, { head: join(specs, soft([0, 9, 8.6], [4.4, 4.8, 4], hairM('#5a3826'))) }, 0.92, 0.96, 1.42)
    };
  });
  // An eye drawn on a head: at (local), its right and up as seen from in front, r; o: { lid 0 open to 1 shut, look: [x, y], white, iris }
  function eye(c, P, W, D, at, r, o) {
    const s = P.proj(W(at)), a = P.proj(W(add(at, [r, 0, 0]))), b = P.proj(W(add(at, [0, r, 0]))); if (!s || !a || !b) return; const lid = clamp(o.lid ?? 0.3, 0, 1), [lx, ly] = o.look || [0, 0], k = hypot(b[0] - s[0], b[1] - s[1]); if (k > 240 || hypot(a[0] - s[0], a[1] - s[1]) > 240) return;
    c.save(); c.transform(a[0] - s[0], a[1] - s[1], -(b[0] - s[0]), -(b[1] - s[1]), s[0], s[1]); // one unit is the eye's own half width
    c.beginPath(); c.ellipse(0, 0, 1, 1, 0, 0, tau); c.save(); c.clip(); c.fillStyle = o.white || o.dark; c.fillRect(-1.2, -1.2, 2.4, 2.4); if (o.white) { c.beginPath(); c.arc(-lx * 0.42, -ly * 0.4 + 0.08, 0.52, 0, tau); c.fillStyle = o.iris || o.dark; c.fill(); c.beginPath(); c.arc(-lx * 0.46, -ly * 0.44 + 0.08, 0.3, 0, tau); c.fillStyle = o.dark; c.fill(); }
    if (k > 1.2 && lid < 0.9) { c.beginPath(); c.arc(-0.3 - lx * 0.3, -0.24 - ly * 0.3 + lid * 0.4, 0.2, 0, tau); c.fillStyle = white; c.fill(); }
    if (lid > 0.02) { const y = -1.1 + 2.1 * lid; c.beginPath(); c.moveTo(-1.3, -1.4); c.lineTo(1.3, -1.4); c.lineTo(1.3, y + 0.06); c.quadraticCurveTo(0, y + 0.22, -1.3, y + 0.06); c.closePath(); c.fillStyle = o.skin; c.fill(); c.beginPath(); c.moveTo(-1.3, y + 0.06); c.quadraticCurveTo(0, y + 0.22, 1.3, y + 0.06); c.strokeStyle = o.line; c.lineWidth = 0.2; c.stroke(); }
    c.restore(); if (o.bag) { c.beginPath(); c.moveTo(-0.8, 1.35); c.quadraticCurveTo(0, 1.8, 0.8, 1.35); c.strokeStyle = rgba(o.line, 0.5); c.lineWidth = 0.15; c.lineCap = 'round'; c.stroke(); } c.restore();
  }
  // q: { who, x, y, z, yaw, pose, lid, look, brow (-1 low, 1 up), mouth (-1 down, 1 smile), open, also(J) -> [mesh items], after(c, P, J) }
  const jointsOf = q => FOLK()[q.who].solve({ x: q.x, y: q.y || 0, z: q.z, yaw: q.yaw || 0, scale: q.scale || 1 }, q.pose);
  function folk(items, c, P, T, q) {
    if (!q) return; const F = FOLK()[q.who], place = { x: q.x, y: q.y || 0, z: q.z, yaw: q.yaw || 0, scale: q.scale || 1 }, m = P.view([q.x, place.y + 90, q.z]); if (m[2] < 30 || abs(m[0]) * P.f / m[2] > seen.x1 + 260 * P.f / m[2]) return;
    items.push({ d: m[2] - (q.near || 0), draw: () => {
      const J = F.solve(place, q.pose), H = J.head, k = F.big, W = v => at3(H.a, H.WY, H.s * k, v), L = lampAt([q.x, place.y, q.z]);
      F.draw(c, P, place, q.pose, T, { L, lean: seen, fine: grade([q.x, place.y, q.z], place.scale, LITE ? 330 : 170), also: q.also ? () => q.also(J) : undefined });
      const to = norm(sub(P.pos, W([0, 12, 0]))), fw = app(H.WY, [0, 0, -1]), sk = L === LS ? tint(F.pal.skin, '#6a6a86', 0.22) : F.pal.skin, ln = '#3a2418'; if (dot(fw, to) > 0.2 && m[2] < 3000) {
        for (const d of sides) { if (dot(app(H.WY, norm([d * 0.5, 0, -1])), to) < 0.16) continue; const lk = q.look || [0, 0]; eye(c, P, W, d, [d * 3.9 + lk[0] * 0.5, 12.6 + lk[1] * 0.5, -10], 2.05, { lid: q.lid ?? 0.42, dark: '#2a1a14', skin: sk, line: ln, bag: 1 });
          const a = P.proj(W([d * 1.7, 16.6 + (q.brow || 0) * 1.3 + (q.cross || 0) * -1.2, -10])), b = P.proj(W([d * 6, 16.2 + (q.brow || 0) * 0.8, -9.2])); if (a && b) { c.lineCap = 'round'; line(c, [a, b], F.pal.hair === F.pal.skin ? '#e8e2d8' : deep(F.pal.hair, 0.1), 1.5 * P.f / a[2]); } }
        if (!['news', 'bons', 'wash', 'shop'].includes(q.who) || q.open) { const mo = q.mouth ?? -0.4, a = P.proj(W([-2.6, 5 + mo * 0.5, -9.4])), b = P.proj(W([2.6, 5 + mo * 0.5, -9.4])), e = P.proj(W([0, 5 - mo * 2, -9.8])); if (a && b && e) { if (q.open > 0.05) { const o = P.proj(W([0, 4.6, -9.6])); if (o) { c.save(); c.translate(o[0], o[1]); c.scale(1, 0.8 * q.open); disc(c, 0, 0, 2.4 * P.f / o[2], '#6a2a22'); c.restore(); } } else { c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(e[0], e[1], b[0], b[1]); c.strokeStyle = '#8a4636'; c.lineWidth = 1.1 * P.f / e[2]; c.lineCap = 'round'; c.stroke(); } } }
      }
      q.after?.(c, P, J, W, L);
    } });
  }
  const handOf = (J, s) => J['hand' + s].z || J['hand' + s].a;
  const shadeOf = (c, P, F, q, a = 0.34) => { if (inShade([q.x, 0, q.z])) { const p = [q.x, (q.y || 0) + 0.8, q.z]; flat(c, P, list(12, i => [p[0] + 30 * cos(i / 12 * tau), p[1], p[2] + 22 * sin(i / 12 * tau)]), 'rgba(40,46,70,0.22)'); return; } F.shadow(c, P, { x: q.x, y: q.y || 0, z: q.z, yaw: q.yaw || 0, scale: q.scale || 1 }, q.pose, L0, { a, level: q.floor ?? (q.y || 0) + 0.6, rays: 1, hull: true, col: '#3a3f60' }); };
  const POSE = {
    sit: { root: [0, -42, 0], hips: [0.02, 0, 0], chest: [0.14, 0, 0], legL: [1.5, 0, 0.16], legR: [1.46, 0, -0.2], shinL: [-1.5, 0, 0], shinR: [-1.4, 0, 0], armL: [0.7, 0, 0.06], armR: [0.7, 0, -0.06], foreL: [0.86, 0, -0.2], foreR: [0.86, 0, 0.2], head: [0.16, 0, 0] },
    slump: { chest: [0.16, 0, 0], head: [0.24, 0, 0], armL: [0.06, 0, 0.1], armR: [0.06, 0, -0.1], foreL: [0.16, 0, 0], foreR: [0.16, 0, 0], legL: [0, 0, 0.05], legR: [0, 0, -0.05] },
    wait: { chest: [0.05, 0, 0], head: [0.05, 0, 0], armL: [0.08, 0, 0.12], armR: [0.08, 0, -0.12], foreL: [0.3, 0, 0], foreR: [0.3, 0, 0], legL: [0, 0, 0.06], legR: [0.02, 0, -0.06] },
    hold: { chest: [0.08, 0, 0], head: [0.2, 0, 0], armL: [0.55, 0, 0.12], armR: [0.55, 0, -0.12], foreL: [1.1, 0, -0.34], foreR: [1.1, 0, 0.34], legL: [0, 0, 0.05], legR: [0, 0, -0.05] },
    squat: { root: [0, -34, 0], hips: [0.1, 0, 0], chest: [0.42, 0, 0], legL: [1.5, 0, 0.24], legR: [1.5, 0, -0.24], shinL: [-2.0, 0, 0], shinR: [-2.0, 0, 0], footL: [0.5, 0, 0], footR: [0.5, 0, 0], armL: [0.8, 0, 0.06], armR: [0.8, 0, -0.06], foreL: [0.7, 0, -0.24], foreR: [0.7, 0, 0.24], head: [0.1, 0, 0] }
  };
  const breathe = p => p, mixP = (a, b, u) => rig.blend(a, b, u);

  // ---- The five. Nobody on this street is more serious. ----
  const REDS = ['#d8322a', '#2f62c8', '#2f9a54', '#f0b62c', '#ee7ab0'];
  const TEAM = lazy(() => REDS.map((col, i) => {
    const n = LITE ? 8 : 14, num = texture(96, 96, g => { g.fillStyle = '#f8f4ea'; g.fillRect(0, 0, 96, 96); g.fillStyle = '#1c1d24'; g.font = '900 84px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(i + 1), 48, 53); });
    const lampM = join(...sides.map(s => move(join(lathe0([[0, 0], [3.4, 0], [3.8, 2], [3.4, 2.6]], n, mats.metal('#d8dce0')), over(lathe0([[0, 3], [3, 2.7]].reverse(), n, mats.glow('#fff2c0')), 2)), { at: [s * 6.4, 22.4, -9.6], turn: [-PI / 2 + 0.3, s * 0.3, 0] })));
    const fin = [() => plate0([[0, 0], [15, 0], [12, 7], [3, 9]], 2.4, 'trim', { bevel: 0.4 }), () => plate0([[-2, 0], [14, 0], [14, 4], [-2, 7]], 6, 'trim', { bevel: 0.6 }), () => plate0([[-6, 0], [12, 0], [10, 5], [-4, 5]], 9, 'trim', { bevel: 0.6 }), () => plate0([[0, 0], [12, 0], [16, 8], [6, 4]], 4, 'trim', { bevel: 0.4 }), () => plate0([[-8, 0], [12, 0], [4, 7]], 4, 'trim', { bevel: 0.4 })][i]();
    const plateM = join(move(block0(17, 17, 2.4, mats.paint('#f8f4ea'), { bevel: LITE ? 0 : 1 }), { at: [0, 16, -12.6], turn: [-0.04, 0, 0] })), belt = join(...list(LITE ? 6 : 10, j => { const a = -1.2 + 2.4 * j / (LITE ? 5 : 9); return move(block0(LITE ? 7 : 4.6, 5, 1.6, mats.paint(j % 2 ? '#1c1d24' : '#f8f4ea'), { bevel: 0 }), { at: [16.4 * sin(a), 8.4, -11.4 * cos(a) - 0.6], turn: [0, -a, 0] }); }));
    const F = figure('ranger', { look: { suit: col, trim: '#f6f2ea', visor: '#10141e', mouth: '#d8dce2', buckle: '#d8dce2' }, drop: ['vee', 'badge', 'crest', 'belt'], add: { head: join(lampM, move(fin, { at: [0, 25.6, 2], turn: [0, PI / 2, 0] })), chest: plateM, hips: belt }, tall: i > 2 ? 0.94 : 1, build: i > 2 ? 0.88 : 1 }); F.num = num; return F;
  }));
  const jT = q => TEAM()[q.i].solve({ x: q.x, y: q.y || 0, z: q.z, yaw: q.yaw || 0 }, q.pose);
  function hero(items, c, P, T, q) {
    if (!q) return; const F = TEAM()[q.i], place = { x: q.x, y: q.y || 0, z: q.z, yaw: q.yaw || 0 }, m = P.view([q.x, place.y + 90, q.z]); if (m[2] < 30 || abs(m[0]) * P.f / m[2] > seen.x1 + 260 * P.f / m[2]) return;
    items.push({ d: m[2], draw: () => { F.draw(c, P, place, q.pose, T, { L: q.L || lampAt([q.x, 0, q.z]), lean: seen, fine: grade([q.x, place.y, q.z], 1, LITE ? 420 : 170) }); const J = F.solve(place, q.pose), C = J.chest, W = v => at3(C.a, C.WY, C.s, v), tl = i => i > 2 ? 0.94 : 1; if (dot(app(C.WY, [0, 0, -1]), sub(P.pos, W([0, 20, 0]))) > 40 && 17 * P.f / m[2] > 7) { const b = q.i > 2 ? 0.88 : 1; sheet(c, P, (u, v) => W([(0.5 - u) * -15 * b, (32 - v * 15) * tl(q.i), -14.4 * b]), F.num, { nu: 1, nv: 1 }); }
      for (const s of sides) { const H = J.head, e = P.proj(at3(H.a, H.WY, H.s, [s * 6.4 * (q.i > 2 ? 0.88 : 1), 23 * tl(q.i), -13])); if (e && dot(app(H.WY, [0, 0, -1]), sub(P.pos, H.a)) > 0) lay(c, () => glow(c, e[0], e[1], 5 * P.f / e[2] * (1 + (q.beam || 0) * 2.4), '#ffe8a8', 0.16 + 0.4 * (q.beam || 0))); } } });
  }

  // ---- The big bad: a space biker with a handlebar for a moustache, a valve in his belly and very good manners. ----
  const BOSS = lazy(() => {
    const F = figure('brute', { look: { suit: '#8f68bc', belly: '#cbb4e2', dark: '#2c2430', horn: '#efe2c4', trim: '#4a5f8a', accent: '#c8ccd2', eyes: '#ffd23a' }, drop: ['horns', 'spikes'], build: 0.86, tall: 0.96 });
    const chrome = mats.metal('#d4dade', { metal: 0.6 }), rub = mats.plastic('#22222a'), lea = mats.plastic('#2c2832', { spec: 0.5, gloss: 26, two: true });
    for (const q of [0, 1]) for (const p of F.parts({}, {}, q)) {
      const n = q ? 20 : 11, r = x => q ? x : ceil(x / 2), put = M => { p.M.V.length = 0; p.M.F.length = 0; for (const v of M.V) p.M.V.push(v); for (const f of M.F) p.M.F.push(f); }, sc = (y, rx, rz, z = 0, e = 2.2) => ({ y, rx, rz, z, e, x: 0 });
      if (p.b === 'chest') {
        const t = loft([sc(-12, 20, 20), sc(-4, 31, 31, -4), sc(8, 38, 39, -7), sc(20, 38, 37, -6), sc(32, 34, 27, -2), sc(42, 29, 20, 0), sc(50, 17, 14, 0), sc(55, 9, 9, -4)]);
        put(join(t.mesh(n + 4, r(12), 'suit'), t.patch(-0.72, 0.72, 0.1, 0.7, 'belly', { nu: r(12), nv: r(9), lift: 1.4, bias: 5 }), t.patch(0.86, PI, 0.16, 0.93, lea, { nu: r(10), nv: r(8), lift: 2, bias: 4 }), t.patch(-PI, -0.86, 0.16, 0.93, lea, { nu: r(10), nv: r(8), lift: 2, bias: 4 }),
          over(move(lathe0([[4.6, 0], [4.6, 2], [2, 3], [2, 8], [2.8, 8.4], [2.8, 11], [0, 11]], q ? 10 : 6, rub), { at: [0, 6, -45], turn: [-PI / 2, 0, 0] }), 8), over(move(lathe0([[7, 0], [7, 1.4], [0, 1.8]], q ? 14 : 8, chrome), { at: [0, 6, -45.4], turn: [-PI / 2, 0, 0] }), 5),
          ...sides.map(s => join(move(tube0([[s * 15, 20, 30], [s * 17, 44, 29], [s * 20, 66, 22], [s * 24, 76, 21]], u => 4.2 + 1.2 * u, q ? 9 : 6, chrome), {}), move(lathe0([[5.6, 0], [5.6, 5], [4.4, 5]], q ? 9 : 6, rub), { at: [s * 23.4, 73, 21], turn: [0, 0, s * -0.36] }))),
          over(move(lathe0([[12, 0], [12, 1.4], [0, 1.8]], q ? 16 : 9, mats.paint('#f2ead8')), { at: [0, 27, 26.6], turn: [PI / 2 - 0.12, 0, 0] }), 9), over(move(lathe0([[8, 0], [8, 1.4], [0, 1.8]], q ? 16 : 9, mats.paint('#c8382c')), { at: [0, 27, 28], turn: [PI / 2 - 0.12, 0, 0] }), 11)));
      }
      if (p.b === 'head') {
        const t = loft([sc(-8, 10, 11, -3), sc(-2, 21, 21, -6), sc(6, 24, 24, -7), sc(14, 21, 21, -4), sc(24, 18, 18, -2), sc(33, 13, 13, 0), sc(38, 5, 5, 1), sc(38.6, 0.4, 0.4, 1)]);
        put(join(t.mesh(n + 4, r(10), 'suit'), ...sides.flatMap(s => [move(tube0([[0, 0, 0], [0, 6, -1], [0, 11, 1]], u => 2.6 * (1 - u) + 0.3, 6, 'horn'), { at: [s * 9, 4, -28] }), soft([s * 19, 17, 0], [3, 6, 4.6], F.look.suit ? mats.paint('#8f68bc') : 'suit')]), over(soft([0, 13, -24.6], [7, 5.4, 6], mats.paint('#a47ed0')), 3), t.patch(-0.7, 0.7, 0.2, 0.25, mats.matte('#3a2444'), { nu: 6, nv: 1, lift: 0.8, bias: 3 }),
          over(tube0([[-38, 13, -22], [-29, 6, -30], [-14, 8.4, -32], [0, 10, -33], [14, 8.4, -32], [29, 6, -30], [38, 13, -22]], 1.9, q ? 8 : 5, chrome), 8), ...sides.map(s => over(tube0([[s * 31, 7.4, -28.4], [s * 40, 14.6, -20.4]], 3.1, q ? 8 : 5, rub), 9))));
      }
      if (/^(leg|shin|hips)/.test(p.b)) for (const f of p.M.F) if (f.m === 'suit') f.m = 'trim';
      if (p.b.startsWith('foot')) for (const f of p.M.F) f.m = 'dark';
      if (p.b.startsWith('hand')) { for (const v of p.M.V) if (v[1] < -11) { v[1] = -11 + (v[1] + 11) * 0.4; v[2] *= 0.8; } for (const f of p.M.F) f.m = lea; }
      if (p.b.startsWith('foot')) for (const v of p.M.V) if (v[2] < -15) v[2] = -15 + (v[2] + 15) * 0.4;
      if (p.b.startsWith('arm')) p.M.F.forEach(f => { const y = f.v.reduce((a, i) => a + p.M.V[i][1], 0) / f.v.length; if (y > -9) f.m = lea; });
    }
    return F;
  });
  const lidM = lazy(() => join(lathe0([[25, 0], [25.6, 4], [25, 13], [20, 25], [11, 32], [0, 34.6]], LITE ? 11 : 20, mats.paint('#f2b43a', { spec: 0.8 })), over(move(block0(9, 1.4, 50, mats.paint('#2c2430'), { bevel: 0 }), { at: [0, 33, 0] }), 2), move(plate0(list(9, i => [24 * cos(PI + i / 8 * PI), 13 * sin(PI + i / 8 * PI)]), 2, mats.plastic('#2c2430', { two: true }), { bevel: 0, fan: true }), { at: [0, 5, -19], turn: [PI / 2 - 0.2, 0, 0] })));
  const bossJ = q => BOSS().solve({ x: q.x, y: q.y || 0, z: q.z, yaw: q.yaw || 0, scale: q.scale || 1.12 }, q.pose);
  const dressed = lazy(() => { const l = BOSS().look, f = (k, m) => mats[m](l[k], m === 'plastic' ? { spec: 0.3 } : {}); return { suit: f('suit', 'plastic'), belly: f('belly', 'plastic'), dark: f('dark', 'plastic'), horn: f('horn', 'paint'), trim: f('trim', 'plastic'), accent: f('accent', 'plastic'), eyes: f('eyes', 'glow') }; });
  // q: { x, y, z, yaw, scale, pose, lid, look, brow, mouth, hat, L, also, after, tilt }
  function boss(items, c, P, T, q) {
    if (!q) return; const F = BOSS(), sc = q.scale || 1.12; if (q.free) { q.x = q.mid[0]; q.y = q.mid[1] - 95 * sc; q.z = q.mid[2]; } const place = { x: q.x, y: q.y || 0, z: q.z, yaw: q.yaw || 0, scale: sc }, m = P.view([q.x, place.y + 90 * sc, q.z]); if (m[2] < 30 && !q.force) return;
    items.push({ d: m[2] - (q.near || 0), draw: () => {
      const J = F.solve(place, q.pose), L = q.L || lampAt([q.x, place.y, q.z]); let H = J.head; const W = v => at3(H.a, H.WY, H.s, v), extra = q.also ? q.also(J) : []; if (q.hat) extra.push({ b: 'hat', j: H, M: lidM(), place: { at: W([0, 15, -1]), R: H.WY, scale: H.s * 0.98 } });
      if (q.free) { const B = beams(L, P.pos), o = F.solve({ scale: sc }, {}), m0 = [0, 95 * sc, 0], big = sc > 3.4, put = p => add(q.mid, app(q.R, sub(p, m0))), wear = dressed(), ps = F.parts({ scale: sc }, q.pose, big ? 1 : 0); for (const p of ps) { p.place = { at: put(p.place.at), R: mul(q.R, p.place.R), scale: p.place.scale }; if (p.b === 'head') { H = { a: p.place.at, WY: p.place.R, s: p.place.scale }; } } paint(ps.flatMap(p => faces(c, P, p.M, p.place, B, { look: wear }))); }
      else F.draw(c, P, place, q.pose, T, { L, lean: seen, fine: sc > 1.2 ? 0 : grade([q.x, place.y, q.z], sc, LITE ? 300 : 170), also: extra.length ? () => extra : undefined });
      const to = norm(sub(P.pos, W([0, 20, 0]))), fw = app(H.WY, [0, 0, -1]); if (dot(fw, to) > 0.12) { const sk = L === LS ? '#7c5cae' : '#9a74c8';
        for (const d of sides) { if (dot(app(H.WY, norm([d * 0.42, 0, -1])), to) < 0.1) continue; eye(c, P, W, d, [d * 8.4, 24.4, -20.4], 5.6, { lid: q.lid ?? 0.45, look: q.look, dark: '#1c1420', white: '#fbf4e0', iris: '#e0862c', skin: sk, line: '#4a3064', bag: 1 }); const br = q.brow || 0, a = P.proj(W([d * 3.4, 31 + br * 2.2, -20.6])), b = P.proj(W([d * 14, 30.4 + br * 1.4 - 1, -16.4])); if (a && b) { c.lineCap = 'round'; line(c, [a, b], '#33203e', 3 * H.s * P.f / a[2]); } }
        if (q.open > 0.04) { const e = P.proj(W([0, 2.4, -31])); if (e) { c.save(); c.translate(e[0], e[1]); c.scale(1, 0.7 * q.open); disc(c, 0, 0, 7 * H.s * P.f / e[2], '#3a1a30'); c.restore(); } }
      }
      q.after?.(c, P, J, W, L);
    } });
  }
  const bossShade = (c, P, q, a = 0.36) => shadeOf(c, P, BOSS(), { ...q, scale: q.scale || 1.12 }, a);

  // ---- The bike. Its front wheel is the whole reason for this film. ----
  const tyre = (r, w, n = LITE ? 14 : 24) => { const rub = mats.plastic('#26262c'), ch = mats.metal('#cfd5d9', { metal: 0.55 }); return join(tube0(list(n, i => [0, r * cos(i / n * tau), r * sin(i / n * tau)]), w, LITE ? 5 : 8, rub, { closed: true }), move(lathe0([[0, -w * 0.5], [r - w * 0.7, -w * 0.4], [r - w * 0.7, w * 0.4], [0, w * 0.5]], n, ch), { turn: [0, 0, PI / 2] })); };
  const wheelF = lazy(() => tyre(31, 6.5)), wheelR = lazy(() => tyre(34, 11));
  const FW = [0, 37.5, -104], RW = [0, 45, 62];
  const bikeM = lazy(() => {
    const ch = mats.metal('#cfd5d9', { metal: 0.55 }), dk = mats.plastic('#2a2a32'), org = mats.paint('#e8622c', { spec: 0.8 }), pur = mats.paint('#7a4aa8', { spec: 0.8 }), n = LITE ? 6 : 10, t = (p, r, m) => tube0(p, r, n, m);
    return join(...sides.map(s => t([[s * 9, 37.5, -104], [s * 9, 80, -66], [s * 8, 112, -38]], 2.6, ch)), t([[0, 108, -40], [0, 84, 4], [0, 60, 40]], 4, dk), ...sides.map(s => t([[s * 14, 45, 62], [s * 9, 60, 26], [s * 7, 82, -14]], 2.6, dk)),
      move(ball0(1, org, LITE ? 9 : 14, LITE ? 6 : 9), { at: [0, 97, -6], scale: [15, 13, 30], turn: [0.24, 0, 0] }), over(move(ball0(1, pur, LITE ? 9 : 14, LITE ? 6 : 9), { at: [0, 100, -9], scale: [9, 12, 27], turn: [0.24, 0, 0] }), 2),
      move(block0(26, 34, 40, dk, { bevel: 4 }), { at: [0, 36, -6] }), ...list(LITE ? 3 : 5, i => move(block0(32, 2.6, 34, ch, { bevel: 0 }), { at: [0, 44 + i * (LITE ? 9 : 5.4), -6] })), move(lathe0([[0, 0], [9, 0], [10, 3], [0, 4]], n + 3, mats.glow('#7af0c0')), { at: [13, 53, -6], turn: [0, 0, -PI / 2] }), move(lathe0([[0, 0], [9, 0], [10, 3], [0, 4]], n + 3, mats.glow('#7af0c0')), { at: [-13, 53, -6], turn: [0, 0, PI / 2] }),
      move(ball0(1, dk, LITE ? 8 : 12, 5), { at: [0, 78, 42], scale: [16, 7, 26], turn: [-0.12, 0, 0] }), move(ball0(1, dk, LITE ? 8 : 12, 5), { at: [0, 98, 76], scale: [12, 22, 5], turn: [0.2, 0, 0] }), move(block0(26, 6, 60, org, { bevel: 2 }), { at: [0, 82, 62], turn: [-0.2, 0, 0] }),
      ...sides.map(s => t([[s * 15, 40, -20], [s * 19, 32, 20], [s * 20, 40, 76], [s * 21, 62, 124]], u => 4 + 2.6 * u, ch)), t([[-36, 138, -14], [-26, 142, -30], [-10, 122, -40], [10, 122, -40], [26, 142, -30], [36, 138, -14]], 2.2, ch), ...sides.map(s => t([[s * 27, 141, -28], [s * 38, 137, -10]], 3.4, dk)),
      move(lathe0([[0, 0], [9, 1], [12, 10], [12, 14]], n + 4, ch), { at: [0, 104, -46], turn: [-PI / 2, 0, 0] }), over(move(lathe0([[12, 0], [0, 2.4]], n + 4, mats.glow('#ffe9a0')), { at: [0, 104, -60], turn: [-PI / 2, 0, 0] }), 2), move(block0(26, 14, 1.6, mats.paint('#f4ecd8'), { bevel: 0 }), { at: [0, 62, 104], turn: [-0.2, 0, 0] }), rod([-12, 40, 4], [-34, 1, 10], 1.8, ch, 5));
  });
  // b: { x, z, yaw, lean, roll (how far the wheels have turned) }
  function bike(items, c, P, B, b, near = 0) {
    const R = mul(turn(0, b.yaw, 0), turn(0, 0, b.lean || 0)), at = [b.x, 0, b.z], w = (p, q) => ({ at: at3(at, R, 1, p), R: mul(R, turn(q, 0, 0)) }); if (P.view(at)[2] < -150) return;
    items.push({ d: P.view([b.x, 60, b.z])[2] - near, draw: () => paint([...faces(c, P, wheelR(), w(RW, -b.roll / 45), B), ...faces(c, P, bikeM(), { at, R }, B), ...faces(c, P, wheelF(), w(FW, -b.roll / 37), B)]) });
  }

  // ---- The robot, and the five cars that make it. ----
  const CARS = [ // [body h, nose, cabin from, cabin to, cabin h, wing]
    [20, 0.3, -8, 36, 15, 1], [30, 0.8, -30, 52, 24, 0], [27, 0.6, -12, 48, 23, 0], [24, 0.5, -20, 26, 20, 0], [24, 0.45, -16, 34, 19, 0]];
  const carM = REDS.map((col, i) => lazy(() => {
    const [bh, nose, c0, c1, ch, wing] = CARS[i], p = mats.paint(col, { spec: 0.8, gloss: 40 }), g = mats.metal('#1c2836', { metal: 0.3, spec: 1 }), dk = mats.plastic('#22242a'), ck = mats.metal('#d4d9dc', { metal: 0.5 }), bv = LITE ? 0 : 3, W = 76, Lh = 58;
    const body = warp1(block0(W, bh, Lh * 2, p, { bevel: LITE ? 3 : 5 }), (x, y, z) => [x * (z < -20 ? lerp(1, 0.86, (-20 - z) / 38) : 1), y * (z < -10 ? lerp(1, nose + 0.2, unit((-10 - z) / 48)) : 1), z]), cab = move(warp1(block0(W * 0.84, ch, c1 - c0, g, { bevel: bv }), (x, y, z) => { const u = y / ch; return [x * lerp(1, 0.78, u), y, z * lerp(1, 0.7, u) + 3 * u]; }), { at: [0, 12 + bh - 2, (c0 + c1) / 2] });
    const roof = move(block0(W * 0.68, 3, (c1 - c0) * 0.72, p, { bevel: LITE ? 0 : 1 }), { at: [0, 12 + bh + ch - 3, (c0 + c1) / 2 + 3] }), wh = [[-1, -36], [1, -36], [-1, 36], [1, 36]].map(([s, z]) => move(join(lathe0([[0, 0], [14, 0], [15.4, 3], [15.4, 10], [14, 12], [0, 12]], LITE ? 9 : 16, dk), over(lathe0([[8.4, 12.2], [7, 13], [0, 13]], LITE ? 8 : 12, ck), 1)), { at: [s * 29, 15, z], turn: [0, 0, s * -PI / 2] }));
    const yN = 12 + bh * (nose + 0.2) * 0.55; return join(move(body, { at: [0, 12, 0] }), cab, roof, ...wh, move(block0(W * 0.8, 6, 5, ck, { bevel: 0 }), { at: [0, 11, -59] }), move(block0(W * 0.86, 6, 5, ck, { bevel: 0 }), { at: [0, 12, 58] }), ...sides.map(s => over(move(lathe0([[7, 0], [6, 2.4], [0, 3]], LITE ? 8 : 12, mats.glow('#fff0b8')), { at: [s * 23, yN + 4, -57], turn: [-PI / 2, 0, 0] }), 2)), ...sides.map(s => move(block0(10, 5, 2, mats.glow('#ff5a3a'), { bevel: 0 }), { at: [s * 27, 12 + bh * 0.6, 58.4] })), over(move(block0(12, 1, Lh * 1.2, mats.paint('#f8f4ea'), { bevel: 0 }), { at: [0, 12 + bh - 0.4, -24], scale: [1, 1, 0.5] }), 1), wing ? join(move(block0(W * 0.92, 3, 13, p, { bevel: 0 }), { at: [0, 12 + bh + 15, 52] }), ...sides.map(s => move(block0(3, 16, 8, dk, { bevel: 0 }), { at: [s * 26, 12 + bh, 52] }))) : null);
  }));
  function warp1(M, f) { return { V: M.V.map(v => f(...v)), F: M.F }; }
  // Under its helmet it has a face of its own: two headlamps and a radiator grille.
  const faceM = lazy(() => { const dk = mats.metal('#3a424c', { metal: 0.4 }), ck = mats.metal('#d4d9dc', { metal: 0.5 }), iv = mats.paint('#e9dfc6', { spec: 0.6 }), n = LITE ? 9 : 16; return join(move(block0(46, 44, 24, iv, { bevel: LITE ? 2 : 5 }), { at: [0, 446, 0] }), move(block0(30, 12, 3, dk, { bevel: 0 }), { at: [0, 450, -12.4] }), ...list(LITE ? 5 : 7, i => move(block0(1.8, 11, 2, ck, { bevel: 0 }), { at: [-12 + i * 24 / (LITE ? 4 : 6), 450.5, -14] })), ...sides.map(s => join(move(lathe0([[0, 0], [8.6, 0], [9.4, 4], [8.4, 5]], n, ck), { at: [s * 11.6, 475, -11.4], turn: [-PI / 2, 0, 0] }), over(move(lathe0([[8, 5], [5, 7], [0, 7.6]], n, 'eyes1'), { at: [s * 11.6, 475, -11.4], turn: [-PI / 2, 0, 0] }), 2), move(block0(20, 3.4, 9, dk, { bevel: 0 }), { at: [s * 12, 484, -13], turn: [0, 0, s * 0.22] }), move(lathe0([[0, 0], [6, 0], [6, 4], [0, 5]], n, dk), { at: [s * 22, 466, 0], turn: [0, 0, s * -PI / 2] }))), move(block0(6, 10, 34, mats.paint('#c8312e'), { bevel: 1 }), { at: [0, 488, 2] })); });
  const waistM = lazy(() => { const iv = mats.paint('#e9dfc6', { spec: 0.6 }), dk = mats.plastic('#22242a'), n = LITE ? 6 : 8; return join(move(block0(66, 56, 36, iv, { bevel: LITE ? 2 : 5 }), { at: [0, 262, 0] }), ...list(n * 2, i => move(block0(66 / n, 9, 2, i % n % 2 === floor(i / n) ? dk : mats.paint('#f8f4ea'), { bevel: 0 }), { at: [-33 + 66 / n * (i % n + 0.5), 278 + 9 * floor(i / n), -18.4] })), ...sides.map(s => move(lathe0([[0, 0], [5, 0], [6, 40], [0, 42]], LITE ? 6 : 10, mats.metal('#d4d9dc', { metal: 0.5 })), { at: [s * 27, 256, 16] }))); });
  const rig16 = lazy(() => { const G = robotRig(16, { add: { head: faceM(), chest: waistM() } }); for (const b of ['shinL', 'shinR']) G.bones[b] = above(G.bones[b], -72); return G; }), shell = lazy(() => robotRig([17]).bones.head), RS = 4.2;
  const look17 = lazy(() => robotLook({ steel: mats.metal('#c4ccd0', { metal: 0.5 }), eyes1: mats.glow('#ffe7a0') })), dim17 = lazy(() => ({ ...look17(), eyes1: mats.glass ? mats.metal('#8a8674', { metal: 0.3 }) : mats.matte('#8a8674') }));
  // Where each car sits on the robot: its bone, its place there, its turn and its size, in the robot's own units.
  const NOSE = turn(-PI / 2, 0, 0), DOCK = [['chest', [0, 352, -13], mul(turn(0, 0, PI), NOSE), 1.12], ['foreL', [87, 262, 13], NOSE, 0.74], ['foreR', [-87, 262, 13], NOSE, 0.74], ['footL', [43, 0, -8], turn(0, 0, 0), 1.06], ['footR', [-43, 0, -8], turn(0, 0, 0), 1.06]];
  const dockAt = (J, i) => { const [b, p, R1, s] = DOCK[i], G = rig16(); return { at: G.point(J, b, p), R: mul(J[b].R, R1), scale: J[b].scale * s }; };
  const HIP = [[-46, 178, -44], [-0.1, 0.24, 0.1]]; // the helmet hangs on the right hip, for everybody to see
  const hipAt = J => ({ at: rig16().point(J, 'hips', HIP[0]), R: mul(J.hips.R, turn(...HIP[1])), scale: J.hips.scale });
  const headAt = J => ({ at: J.head.at, R: J.head.R, scale: J.head.scale });

  // ---- What stands in the street. ----
  const POST = [318, KERB, -330], KS = 0.24;
  const postM = lazy(() => { const y = mats.paint('#f0ba34', { spec: 0.6 }), dk = mats.plastic('#2a2c32'), st = mats.metal('#aab4b8', { metal: 0.55 }), n = LITE ? 9 : 16; return join(lathe0([[0, 0], [24, 0], [24, 5], [11, 12], [9, 14], [9, 84], [0, 84]], n, y), ...[24, 44, 64].map(h => over(lathe0([[9.3, h], [9.3, h + 9]], n, dk), 1)), move(block0(44, 34, 30, y, { bevel: LITE ? 0 : 3 }), { at: [0, 80, 0] }), over(move(block0(24, 1, 9, dk, { bevel: 0 }), { at: [0, 113.6, 0] }), 2), rod([19, 96, 8], [19, 196, 8], 3.4, st, n > 9 ? 8 : 5), move(lathe0([[0, 0], [15, 0], [15, 5], [12, 7], [0, 7]], n, dk), { at: [19, 194, 8] }), move(lathe0([[4, 0], [14, 15], [15, 17]], n, mats.paint('#c8402c', { two: true })), { at: [19, 172, 4], turn: [-PI / 2, 0, 0] })); });
  const lampM = lazy(() => lathe0([[12, 0], [12, 12], [9, 19], [0, 22]], LITE ? 9 : 16, 'lamp'));
  const benchM = lazy(() => { const w = mats.matte('#a8743e'), i = mats.metal('#4c5458'); return join(...[0, 1, 2].map(k => move(block0(13, 4, 150, w, { bevel: 0 }), { at: [-15 + k * 15, 42, 0] })), ...[0, 1].map(k => move(block0(4, 13, 150, w, { bevel: 0 }), { at: [27 + k * 3, 58 + k * 20, 0], turn: [0, 0, -0.14] })), ...sides.map(s => join(move(block0(42, 5, 5, i, { bevel: 0 }), { at: [0, 37, s * 56] }), move(block0(5, 38, 5, i, { bevel: 0 }), { at: [-16, 0, s * 56] }), move(block0(5, 88, 5, i, { bevel: 0 }), { at: [22, 0, s * 56], turn: [0, 0, -0.1] })))); });
  const tableM = lazy(() => { const w = mats.matte('#c89458'), d = mats.matte('#8a6238'); return join(move(block0(66, 4, 66, w, { bevel: 0 }), { at: [0, 40, 0] }), ...[[-28, -28], [28, -28], [-28, 28], [28, 28]].map(([x, z]) => move(block0(5, 40, 5, d, { bevel: 0 }), { at: [x, 0, z] }))); });
  const stoolM = lazy(() => { const w = mats.matte('#a8743e'); return join(move(block0(34, 4, 30, w, { bevel: 0 }), { at: [0, 34, 0] }), ...[[-13, -11], [13, -11], [-13, 11], [13, 11]].map(([x, z]) => move(block0(4, 34, 4, w, { bevel: 0 }), { at: [x, 0, z] }))); });
  const potM = lazy(() => { const b = mats.paint('#3c6a8a', { spec: 0.7 }), e = mats.matte('#5a4230'), k = mats.matte('#6e4c30'), n = LITE ? 5 : 8; return join(move(block0(46, 13, 30, b, { bevel: LITE ? 0 : 2 }), { at: [0, 0, 0] }), over(move(block0(40, 2, 24, e, { bevel: 0 }), { at: [0, 12.6, 0] }), 1), tube0([[-4, 13, 0], [-9, 26, 0], [2, 38, 2], [10, 50, 0], [4, 64, -2]], u => 5.4 - 3.6 * u, n, k), tube0([[-6, 30, 0], [-18, 38, 2], [-28, 40, 0]], u => 3 - 1.8 * u, n - 1, k), tube0([[8, 46, 0], [22, 52, 3], [31, 51, 0]], u => 2.8 - 1.8 * u, n - 1, k), tube0([[4, 40, 1], [-6, 52, 4], [-14, 60, 0]], u => 2.4 - 1.5 * u, n - 1, k)); });
  const TUFTS = [[-28, 43, 0, 13], [31, 55, 0, 14], [-14, 63, 0, 13], [5, 70, -1, 15], [16, 62, 3, 10]], tuftM = lazy(() => { const a = mats.matte('#4f8a44'), b = mats.matte('#76ac52'); return facet({ V: move(ball0(1, a, LITE ? 7 : 11, LITE ? 4 : 6), {}).V, F: ball0(1, a, LITE ? 7 : 11, LITE ? 4 : 6).F }, n => n[1] > 0.3 ? b : a); });
  const bucketM = lazy(() => join(lathe0([[10, 0], [13, 22]], LITE ? 8 : 14, mats.plastic('#e05a3a', { two: true })), over(move(lathe0([[12.4, 0], [0, 0.4]], LITE ? 8 : 14, mats.plastic('#bfe0ea')), { at: [0, 17, 0] }), 1)));
  const bagM = lazy(() => { const p = mats.matte('#d8b27c', { two: true }), g = mats.matte('#5f9a48'), w = mats.matte('#f0ead8'), o = mats.matte('#f08a34'); return join(move(block0(30, 34, 17, p, { bevel: 0 }), { at: [0, -46, 0] }), ...sides.map(s => tube0([[-7, -13, s * 6], [-5, -2, s * 2], [5, -2, s * 2], [7, -13, s * 6]], 0.8, 3, p)), tube0([[4, -30, 0], [9, -6, 1], [11, 4, 2]], 2.3, 5, w), tube0([[11, 4, 2], [13, 13, 3], [19, 20, 2]], u => 2.6 - 1.6 * u, 4, g), tube0([[11, 4, 2], [9, 14, 0], [5, 21, -2]], u => 2.6 - 1.6 * u, 4, g), soft([-7, -9, 0], [6, 6, 6], o), soft([-1, -11, 3], [5, 5, 5], o)); });
  const padM = lazy(() => join(move(block0(14, 20, 1.6, mats.matte('#8a5a34'), { bevel: 0 }), { at: [0, -10, 0] }), over(move(block0(12, 16, 0.8, mats.matte('#fbf6e6'), { bevel: 0 }), { at: [0, -9, -1.2] }), 2)));
  const pumpM = lazy(() => { const r = mats.paint('#d8402c'), k = mats.metal('#c8ced2', { metal: 0.5 }), n = LITE ? 7 : 12; return { base: join(lathe0([[0, 0], [7, 2], [7, 56], [5, 58], [0, 58]], n, r), move(block0(44, 4, 12, mats.plastic('#2a2c32'), { bevel: 0 }), { at: [0, 0, 0] })), rod: join(rod([0, 0, 0], [0, -50, 0], 1.8, k, 5), move(tube0([[-17, 0, 0], [17, 0, 0]], 3, n > 7 ? 8 : 5, mats.plastic('#2a2c32')), {})) }; });
  const flaskM = lazy(() => join(lathe0([[0, 0], [8, 0], [8.4, 2], [8.4, 30], [6, 35], [5, 36], [0, 36]], LITE ? 9 : 16, mats.paint('#3c8a7a', { spec: 0.8 })), over(lathe0([[8.7, 12], [8.7, 17]], LITE ? 9 : 16, mats.paint('#f2ead8')), 1))), cupM = lazy(() => join(lathe0([[0, 0], [5.6, 0], [7, 11], [6.2, 11], [5, 2]], LITE ? 9 : 16, mats.paint('#c8ced2', { spec: 0.8, two: true })), over(move(lathe0([[6, 0], [0, 0.3]], LITE ? 9 : 16, mats.paint('#a86a2c')), { at: [0, 8.6, 0] }), 1)));
  // A folding chair; u: 0 folded flat, 1 open. Its seat is 44 up, its front at -z.
  const chairAt = u => { const a = mats.metal('#c8ced2', { metal: 0.5 }), k = mats.cloth('#c8492e', { two: true }), w = mats.cloth('#f2e6cc', { two: true }), s1 = 26 * u + 3, y = 44, h = lerp(58, 44, u), out = []; for (const s of sides) out.push(rod([s * 47, 0, -s1], [s * 47, h, s1], 2, a, LITE ? 4 : 6), rod([s * 45, 0, s1], [s * 45, h, -s1], 2, a, LITE ? 4 : 6), rod([s * 47, h, s1], [s * 47, h + 76, s1 + 14 * u], 2, a, LITE ? 4 : 6)); const q = (p, m) => ({ V: p, F: [{ v: [0, 1, 2, 3], n: norm(cross(sub(p[1], p[0]), sub(p[3], p[0]))), m }] }); for (let j = 0; j < 6; j++) { const x0 = -45 + j * 15, x1 = x0 + 15, m = j % 2 ? w : k; out.push(q([[x0, h - 3 * (1 - u), -s1], [x0, h - 2, s1], [x1, h - 2, s1], [x1, h - 3 * (1 - u), -s1]], m), q([[x0, h + 8, s1 + 1.6 * u], [x0, h + 74, s1 + 13 * u], [x1, h + 74, s1 + 13 * u], [x1, h + 8, s1 + 1.6 * u]], m)); } return join(...out); };
  const chairOpen = lazy(() => chairAt(1)), chairShut = lazy(() => chairAt(0));

  // ---- Explosions. Each one opens like a flower and hangs in the air: light that swells once, never a flash. ----
  const HUE = [['#ffb49a', '#dc4030', '#5c1420'], ['#a8ccff', '#2f66d0', '#142a5c'], ['#c4f0b4', '#38a058', '#123c24'], ['#fff0a8', '#f0b430', '#6a4210'], ['#ffd8ec', '#f07cb4', '#6a2450'], ['#e8d4c4', '#a08474', '#4a3a3c']];
  const SMOKE = HUE.map(([hi, m, lo], i) => lazy(() => list(LITE ? 2 : 3, j => puff(i * 13 + j * 5 + 3, { hi, mid: m, lo, from: [-0.5, -0.8], size: LITE ? 128 : 192, lobes: 40 }))));
  const FIRE = lazy(() => list(2, j => puff(j * 5 + 71, { hi: '#fff4c4', mid: '#ff9a34', lo: '#b8341a', from: [0, 0.6], size: LITE ? 128 : 192, lobes: 36 })));
  function boom(items, c, P, at, u, hue, R, thin = 1, near = 0) {
    if (u <= 0 || u > 6) return; const pics = SMOKE[hue](), fire = FIRE(), g = 1 - Math.exp(-u * 1.5), out = (1 - rise(u, 2.7, 6)) * thin, m = P.view(at); if (m[2] < 40) return;
    items.push({ d: m[2] + 260 - near, draw: () => {
      const k = P.f / m[2], n = LITE ? 12 : 24; spill1(c, P, at, R * 2.2, hue === 5 ? '#ffb060' : HUE[hue][1], 0.5 * rise(u, 0, 0.7) * (1 - rise(u, 1, 3.6)));
      for (let i = 0; i < n; i++) { const a = noise(i * 3 + hue) * tau, e = 0.15 + 1.35 * noise(i * 5 + 2), r = R * g * (0.35 + 0.75 * noise(i * 7 + 1)), p = [at[0] + cos(a) * cos(e) * r * 1.1, at[1] + R * 0.12 + sin(e) * r * 1.9 + 30 * u * noise(i), at[2] + sin(a) * cos(e) * r * 0.4], q = P.proj(p); if (!q) continue; const s = R * (0.26 + 0.42 * g + 0.05 * u) * (0.7 + 0.5 * noise(i * 11)) * P.f / q[2]; billow(c, pics[i % pics.length], q[0], q[1], s, 0.92 * out * unit(u * 5), a + u * 0.12); const hot = (1 - rise(u, 0.5 + noise(i * 9) * 0.9, 1.8 + noise(i * 9) * 1.2)); if (hot > 0.02 && i % 2 === 0) lay(c, () => billow(c, fire[i % 2], q[0], q[1], s * 0.8, 0.75 * hot * unit(u * 4), a)); }
      const o = P.proj([at[0], at[1] + R * 0.6, at[2]]); if (o) lay(c, () => glow(c, o[0], o[1], R * 1.9 * k, hue === 5 ? '#ffb060' : HUE[hue][0], 0.5 * rise(u, 0, 0.6) * (1 - rise(u, 0.8, 2.6))));
      for (let i = 0; i < (LITE ? 16 : 34); i++) { const a = noise(i * 13 + hue) * tau, v = R * (1.6 + 1.8 * noise(i * 17)), w = u * (0.75 + 0.3 * noise(i)), p = [at[0] + cos(a) * v * 0.6 * w, at[1] + v * w * 1.15 - R * 1.5 * w * w, at[2] + sin(a) * v * 0.3 * w]; if (p[1] < 0) continue; const q = P.proj(p), z = P.proj([p[0] - cos(a) * v * 0.05, p[1] - v * 0.06 + R * 0.12 * w, p[2]]); if (q && z) line(c, [[z[0], z[1]], [q[0], q[1]]], rgba(i % 2 ? '#fff0c0' : HUE[hue][0], 0.9 * (1 - rise(w, 1, 1.9))), max(1, R * 0.022 * P.f / q[2])); }
    } });
  }
  const spill1 = (c, P, at, r, col, a) => { a *= unit((P.view(at)[2] - r * 1.05) / (r * 0.5)); if (a > 0.01) model.spill(c, P, [at[0], 1, at[2]], r, col, a, 'lighter'); };
  // Coloured dust that rolls towards us and past.
  function drift(c, P, from, dir, u, hue, n = 12, s0 = 60) { if (u <= 0 || u > 3) return; const pics = SMOKE[hue](); for (let i = 0; i < n; i++) { const w = u * (0.5 + 0.7 * noise(i * 3)), p = [from[0] + dir[0] * w + (noise(i * 5) - 0.5) * 200, from[1] + dir[1] * w + noise(i * 7) * 130, from[2] + dir[2] * w + (noise(i * 9) - 0.5) * 120], q = P.proj(p); if (q && q[2] > 60) billow(c, pics[i % pics.length], q[0], q[1], s0 * (0.6 + 0.5 * w) * P.f / q[2], 0.42 * unit(u * 3) * (1 - rise(u, 0.8, 2.4)) * unit((q[2] - 60) / 90), i + u * 0.2); } }

  // ---- When things happen. ----
  const TK = 32.2, LIT = 33, CROSS = 45.4; // the key turns; the lamp is red; granny steps out
  const B1 = 62.1, B2 = 71.9, B3 = 85.3, B4 = 94.6, B5 = 108.7, B6 = 116.6; // the five introductions and the last pose go off
  const PUMP = 128, TOE = 141, LEG = 143, TOR = 152, ARM = 155, CHEST = 163.4, HAT = 166.4, FIN = 180, PUNCH = 202, POP = 202.6, LAND = 209.4, BANG = 212, TICKET = 221.4, LOCK = 229.4, PARK = 233, NUDGE = 242.2, GREEN = 244.6;
  const red = T => rise(T, TK + 0.3, LIT + 0.6) * (1 - rise(T, GREEN - 0.6, GREEN)), green = T => rise(T, GREEN, GREEN + 0.6);
  const stormOf = T => T < ACT3 ? 0 : rise(T, 139.4, 142.6) * (1 - rise(T, 216.4, 221)), shutOf = T => T < 126 ? rise(T, 37.2, 40.6) : 1 - rise(T, 230, 233.6), st0 = T => ({ shut: shutOf(T), blue: T < B2 ? 0 : rise(T, B2 + 2.4, B2 + 3.1), wipe: rise(T, B2 + 5.2, B2 + 7.4) });
  const home = { news: [352, -170], wash: [-374, -300], bons: [345, 474], boy: [-340, 108], laun: [-388, 350], shop: [368, 210], ward: [306, -52], gran: [330, 760] };
  // What the alert does to a pair of shoulders.
  const sigh = (T, at) => 0.5 * hold(T, at, at + 0.6, at + 0.8, at + 1.5) - hold(T, at + 0.9, at + 1.7, at + 2.6, at + 4);
  const withSigh = (p, s) => ({ ...p, chest: [(p.chest?.[0] || 0) - 0.12 * s, p.chest?.[1] || 0, 0], head: [(p.head?.[0] || 0) - 0.3 * s, p.head?.[1] || 0, p.head?.[2] || 0], root: [p.root?.[0] || 0, (p.root?.[1] || 0) + 2.4 * s, 0] });
  const blink = (T, s) => { const u = frac((T + s * 1.7) / 4.3) * 4.3; return u < 0.24 ? sin(u / 0.24 * PI) : 0; };

  // Everybody here is moved by the kit's loose(): the functions below only say what each one is doing, their joints, their
  // weight and their feet follow. body: the hips' own shift, with the feet left where they are.
  const gest = (T, a, b, c, d, k = 0.16) => hold(T, a, b, c, d) - k * hold(T, a - 0.3, a - 0.08, a - 0.06, a + 0.16); // first a little the other way
  const STANDS = { soleL: [4, 0, 0], soleR: [-4, 0, 0], toeL: [0, 0, 0], toeR: [0, 0, 0] }, walkOf = (d, o) => rig.stride(d, o);

  // The newspaper man. The paper gets a hole; he reads on through it.
  const newsT = lazy(() => [0, 1].map(burnt => texture(340, 230, g => {
    g.fillStyle = '#f1e9d4'; g.fillRect(0, 0, 340, 230); g.fillStyle = '#2c2a2a'; for (const x of [12, 182]) { g.fillRect(x, 12, 146, 20); g.fillRect(x, 40, 68, 52); for (let i = 0; i < 9; i++) g.fillRect(x + 78, 42 + i * 6, 60 + 6 * noise(i), 2.4); for (let i = 0; i < 19; i++) for (const d of [0, 50, 100]) g.fillRect(x + d, 104 + i * 6, 38 + 6 * noise(i + d), 2.2); } g.fillStyle = 'rgba(80,60,40,.25)'; g.fillRect(168, 0, 4, 230);
    if (!burnt) return; const ring = k => { g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * tau, r = (76 + 13 * noise((i % 40) * 3) + 6 * sin(a * 3)) * k; g[i ? 'lineTo' : 'moveTo'](170 + r * 1.18 * cos(a), 96 + r * 0.9 * sin(a)); } g.closePath(); }; g.fillStyle = 'rgba(90,50,24,.65)'; ring(1.2); g.fill(); g.fillStyle = '#1c1210'; ring(1.08); g.fill(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; ring(1); g.fill(); g.globalCompositeOperation = 'source-over';
  })));
  function newsman(T) {
    const s = sigh(T, 35.6), hit = B1 + 3.4, burnt = T > hit + 0.5, turnP = max(gest(T, 5, 5.5, 5.7, 6.4), gest(T, 24.6, 25.1, 25.3, 26), gest(T, hit + 4.2, hit + 4.7, hit + 4.9, hit + 5.6)), snap1 = hold(T, 6.7, 6.8, 6.84, 7.1) + hold(T, 26.3, 26.4, 26.44, 26.7), dn = gest(T, 35, 35.7, 38.8, 39.6), cough = hold(T, hit + 2.2, hit + 2.32, hit + 2.36, hit + 2.7) + 0.7 * hold(T, hit + 2.9, hit + 3, hit + 3.04, hit + 3.4), shock = hold(T, hit, hit + 0.1, hit + 0.2, hit + 1);
    const ln = frac(T / 2.7), eyes = ln < 0.84 ? ln / 0.84 : 1 - (ln - 0.84) / 0.16, tap = max(0, sin(T * 5.2)) * (T < 35 ? 1 : 0.4), p = withSigh(POSE.sit, s * 1.2); // he reads: along the line, back, the next one
    p.chest = [0.06 - 0.12 * s + 0.3 * cough - 0.14 * shock - 0.05 * snap1, 0.16 * turnP, 0.03 * sin(T * 0.7)]; p.head = [-0.06 - 0.34 * s + 0.34 * dn + 0.34 * cough + 0.08 * sin(T * 0.31), 0.13 * (eyes - 0.5) * (1 - dn) + 0.38 * dn + 0.16 * turnP, 0.05 * sin(T * 0.43)]; p.armL = [0.86 + 0.3 * turnP + 0.1 * snap1, 0, 0.2 + 0.4 * turnP + 0.16 * snap1]; p.armR = [0.86 - 0.56 * dn + 0.1 * snap1, 0, -0.2 - 0.16 * snap1]; p.foreL = [1.12 - 0.24 * turnP - 0.1 * shock, 0, -0.3 + 0.5 * turnP]; p.foreR = [1.12 + 0.3 * dn - 0.1 * shock, 0, 0.3]; p.footR = [0.3 * tap, 0, 0]; p.legR = [1.46 + 0.02 * tap, 0, -0.2];
    return { who: 'news', x: home.news[0] - 4, y: KERB, z: home.news[1], yaw: PI / 2, sit: true, pose: breathe(p, T, 1), lid: max(blink(T, 1), T > hit && T < hit + 1.7 ? lerp(0.4, 1, rise(T, hit, hit + 0.2)) - 0.6 * rise(T, hit + 1.2, hit + 1.6) : 0.4), look: [burnt ? 0 : 0.5 * (0.5 - eyes), burnt ? 0.1 : -0.5], after: (c, P, J) => {
      const a = handOf(J, 'L'), b = handOf(J, 'R'), m = mid(a, b, 0.5), X1 = norm(sub(a, b)), C = J.chest, up = norm(add(app(C.WY, [0, 1, 0]), app(C.WY, [0, 0, -1]), 0.12)), N = cross(X1, up), w = 70, h = 48, dr = -9 - 30 * dn, bow = (u, k) => 9 * abs(u - 0.5) * 2 * k, pt = (u, v) => add(add(add(m, X1, (0.5 - u) * w * -1), up, h * (1 - v) + dr), N, -bow(u, 1) + 1.5);
      const [t0, t1] = newsT(), bk = rise(T, hit, hit + 0.6), one = (t, a) => { c.save(); c.globalAlpha *= a; sheet(c, P, pt, t, { nu: 4, nv: 3, back: t, alpha: true }); c.restore(); }; if (bk > 0) one(t1, 1); if (bk < 1) one(t0, 1 - bk);
      if (T > hit && T < hit + 5) for (let i = 0; i < 7; i++) { const w1 = T - hit - 0.4 - i * 0.12; if (w1 < 0) continue; const q = P.proj(add(pt(0.35 + 0.3 * noise(i), 0.4), [-6, 10 + w1 * (22 + 18 * noise(i * 3)), 12 * sin(w1 * 2 + i)])); if (q) disc(c, q[0], q[1], (3 + 7 * w1) * P.f / q[2], rgba('#6a6264', 0.34 * (1 - unit(w1 / 3)))); }
    } };
  }
  // The window cleaner. He is very proud of that window.
  function cleaner(T) {
    const wiping = T < 34 ? 1 - hold(T, 17.4, 17.9, 40, 41) : 0, wp = T > B2 + 5 && T < 120 ? hold(T, B2 + 5, B2 + 5.4, 118, 119) : 0, w = T * 3.3, a = sin(w), b = cos(w), hit = B2 + 2.5, down = gest(T, hit + 0.9, hit + 1.8, hit + 2.3, hit + 2.9), s = sigh(T, 36), k = max(wiping, wp), proud = gest(T, 17.4, 18, 19, 34) * (T < 34 ? 1 : 0), shock = hold(T, hit, hit + 0.12, hit + 0.3, hit + 0.9), p = withSigh({ ...POSE.wait }, s * 1.2);
    // round and round goes the rag, and all of him goes with it
    p.armR = [lerp(0.1, 1.94 + 0.42 * b, k), 0, lerp(-0.12, -0.14 + 0.5 * a, k)]; p.foreR = [lerp(0.3, 0.62 - 0.26 * b, k), 0, 0]; p.armL = [lerp(0.08, 0.3 - 0.16 * b, k), 0, lerp(0.12, 0.34 - 0.14 * a, k)]; p.foreL = [lerp(0.3, 0.8, k), 0, 0]; p.body = [k * 8 * a, k * (-6 + 5 * b) - 5 * shock, k * -3 + 5 * proud + 6 * shock]; p.tilt = [0, 0, -0.07 * a * k]; p.chest = [p.chest[0] + 0.22 * down - 0.16 * proud + 0.1 * k - 0.1 * shock, 0.2 * a * k, 0.1 * a * k]; p.head = [p.head[0] + 0.6 * down - 0.2 * proud - 0.12 * k, -0.12 * a * k + 0.12 * proud * sin(T * 1.3), 0.12 * proud - 0.06 * a * k];
    if (proud > 0.01) { p.armL = [0.2, 0, lerp(0.12, 0.62, proud)]; p.foreL = [0.6, 0, lerp(0, -1.5, proud)]; } if (down > 0.01) { p.armL = [p.armL[0], 0, p.armL[2] + 0.2 * down]; p.armR = [p.armR[0], 0, p.armR[2] - 0.3 * down]; p.foreR = [p.foreR[0] + 0.5 * down, 0, 0]; }
    const turned = T > hit && T < hit + 3.4 ? 1.35 * gest(T, hit + 0.5, hit + 1.1, hit + 2.2, hit + 2.7) : T > 33 && T < 60 ? 1.2 * rise(T, 34.6, 35.4) : 0; // he looks round
    return { who: 'wash', x: home.wash[0], y: KERB, z: home.wash[1], yaw: PI / 2 - turned, pose: p, sway: 1 - k, lid: max(0.36, blink(T, 2)), look: [0, 0], after: (c, P, J) => { const h = handOf(J, 'R'), L = beams(LS, P.pos); paint(faces(c, P, ragM(), { at: h, turn: [0, PI / 2 - turned, 0] }, L)); } };
  }
  const ragM = lazy(() => move(block0(20, 12, 5, mats.matte('#f4e6b0', { two: true }), { bevel: LITE ? 0 : 1 }), { at: [0, -8, -2] }));
  // The old man and the bonsai he has kept for forty years.
  const LEAFT = B3 + 2.6;
  function gardener(T) {
    const s = sigh(T, 36.4), hit = LEAFT, lean = T < 34 ? gest(T, 10.6, 12.2, 14.4, 15.4) : 0, admire = T < 34 ? hold(T, 15.4, 16.4, 20, 21) : 0, sn = (T < 34 ? hold(T, 12.8, 13, 13.04, 13.3) + hold(T, 13.6, 13.9, 13.95, 14.2) : 0), old = 0.012 * sin(T * 19) + 0.01 * sin(T * 13.7), shock = hold(T, hit, hit + 0.14, hit + 0.4, hit + 1.2), grief = rise(T, hit + 0.7, hit + 1.8) * (1 - rise(T, 120, 122)), fall = hold(T, hit + 2.9, hit + 4.4, 118, 120), p = withSigh({ ...POSE.hold }, s * 1.2);
    p.body = [2 * sin(T * 0.8), -5 * lean - 4 * grief - 5 * fall, -5 * lean + 5 * admire + 6 * shock]; p.chest = [0.14 + 0.2 * lean - 0.12 * s + 0.12 * grief - 0.14 * admire + 0.03 * sn, 0.06 * sin(T * 0.5), 0.07 * admire * sin(T * 1.1)]; p.armR = [0.9 + 0.3 * lean - 0.3 * admire + 0.24 * shock - 0.36 * grief + old, 0, -0.1 - 0.2 * shock]; p.foreR = [1.16 - 0.2 * lean + 0.22 * sn + 0.2 * admire - 0.3 * grief, 0, 0.3]; p.armL = [0.5 + 0.24 * shock - 0.2 * grief - old, 0, 0.14 + 0.2 * shock]; p.foreL = [1.2 - 0.4 * grief, 0, -0.4];
    p.head = [0.16 + 0.12 * lean - 0.34 * s + 0.3 * fall - 0.12 * admire - 0.16 * shock, 0.12 * lean, 0.22 * admire * sin(T * 1.1) + 0.1 * lean + 0.1 * grief];
    return { who: 'bons', x: home.bons[0], y: KERB, z: home.bons[1], pose: p, sway: 0.6, lid: T > hit - 0.1 && T < hit + 1.4 ? 1 - 0.7 * rise(T, hit + 0.9, hit + 1.4) : max(0.3 + 0.1 * grief, blink(T, 3)), brow: 0.4 * grief, look: [0, T > hit + 1.4 && T < 120 ? -0.4 - 0.4 * rise(T, hit + 2.9, hit + 4) : -0.5], after: (c, P, J) => { const h = handOf(J, 'R'), k = J.handR.s; for (const d of sides) seg(c, P, h, add(h, app(J.handR.WY, [d * (4 - 3.4 * sn), -9, -20]), 1), '#c4ccd0', max(1, 2.2 * k * P.f / P.view(h)[2])); } };
  }
  function bonsai(items, c, P, T) {
    const at = [home.bons[0], KERB, home.bons[1] - 56], B = beams(lampAt(at), P.pos), bare = T > LEAFT, top = add(at, [0, 44, 0]);
    items.push({ d: P.view(add(at, [0, 40, 0]))[2], draw: () => paint([...faces(c, P, tableM(), { at }, B), ...faces(c, P, potM(), { at: top }, B), ...TUFTS.flatMap((t, i) => { const k = bare ? 1 - rise(T, LEAFT + i * 0.05, LEAFT + 0.34 + i * 0.05) : 1; return k > 0.02 ? faces(c, P, tuftM(), { at: add(top, [t[0], t[1], t[2]]), scale: t[3] * k }, B) : []; })]) });
    if (!bare) return; const u = T - LEAFT, lf = (p, a, s, col) => { const e = P.proj(p); if (!e || e[2] < 40) return; c.save(); c.translate(e[0], e[1]); c.rotate(a); c.scale(1, 0.3 + 0.7 * abs(cos(a * 1.7))); const r = s * P.f / e[2]; c.beginPath(); c.moveTo(-r, 0); c.quadraticCurveTo(0, -r * 0.8, r, 0); c.quadraticCurveTo(0, r * 0.8, -r, 0); c.fillStyle = col; c.fill(); c.restore(); };
    items.push({ d: P.view(top)[2] - 40, draw: () => {
      if (u < 4.6) for (let i = 0; i < (LITE ? 60 : 110); i++) { const t = TUFTS[i % 5], w = u * (0.7 + 0.5 * noise(i)), y = top[1] + t[1] + 40 * w * noise(i * 3) - 46 * w * w * 0.32 + 9 * sin(w * 4 + i), p = [top[0] + t[0] + (noise(i * 5) - 0.5) * 26 - 130 * w * (0.4 + noise(i * 7)), max(KERB + 1, y), top[2] - 34 * w * noise(i * 9) + (noise(i * 11) - 0.5) * 20]; lf(p, i + w * 4, 3.6 + 2 * noise(i), i % 3 ? '#5f9a48' : '#86b85c'); }
      // the last leaf
      const v = max(0, T - LEAFT - 2.9), a = add(top, [32, 50, 0]), f = min(v * 17, 48); if (T < 118) lf([a[0] + 9 * sin(v * 2.6) * unit(v), a[1] - f, a[2] - 3], 0.5 + 0.9 * sin(v * 2.6), 5.4, '#6aa84c');
    } });
  }
  // The boy and his tower of cards. y0: the table's top; every tent is two cards, with one across the top.
  const CARDT = [-340, KERB + 33, 52], TENTS = (() => { const o = []; for (let r = 0; r < 5; r++) for (let i = 0; i < 5 - r; i++) o.push([(i - (4 - r) / 2) * 13, r * 16.6, r]); return o; })();
  const cardsUp = T => T < 34 ? 9 + (T > 10.4 ? 1 : 0) + (T > 29 ? 1 : 0) : T < B4 + 2.4 ? 14 + (T > B4 + 1.6 ? 1 : 0) : T > 100.6 ? 1 + (T > 126 ? 2 : 0) : 0, SCAT = B4 + 2.6;
  function cards(items, c, P, T) {
    const n = cardsUp(T), at = CARDT, fly = T > SCAT && T < SCAT + 5, B = beams(LS, P.pos); if (P.view(at)[2] < 40) return;
    items.push({ d: P.view(at)[2], draw: () => paint(faces(c, P, tableM(), { at: [at[0], KERB, at[2]], scale: 0.75 }, B)) });
    const one = (p, X1, U, back) => { const h = 8, w = 5.4, q = [add(add(p, X1, -w), U, -h), add(add(p, X1, w), U, -h), add(add(p, X1, w), U, h), add(add(p, X1, -w), U, h)], s = q.map(P.proj); if (s.some(v => !v || v[2] < 14)) return; poly(c, s.map(v => [v[0], v[1]]), back ? '#b8483c' : '#f2ecdc', '#7a6a5a', max(0.5, 0.5 * P.f / s[0][2])); const m = P.proj(p); if (m) disc(c, m[0], m[1], 2 * P.f / m[2], back ? '#e8b0a0' : '#c8382c'); };
    const lean = 0.4; items.push({ d: P.view(at)[2] - 8, draw: () => {
      const put = (i, k, u) => { const [x, y, r] = TENTS[i], d = k * 2 - 1, p0 = [at[0] + x + d * 3.2, at[1] + y + 8, at[2]]; if (u <= 0) { one(p0, [0, 0, 1], norm([-d * sin(lean), cos(lean), 0]), k); return; } const id = i * 2 + k, w = u * 0.85, v = [-60 + 150 * noise(id * 3), 60 + 90 * noise(id * 5), -150 - 130 * noise(id * 7)], p = [p0[0] + v[0] * w, max(KERB + 2, p0[1] + v[1] * w - 62 * w * w), p0[2] + v[2] * w], a = id + w * (3 + 3 * noise(id)), R1 = turn(a, a * 0.7, id); one(p, app(R1, [1, 0, 0]), app(R1, [0, 1, 0]), dot(app(R1, [0, 0, 1]), sub(P.pos, p)) > 0 ? 1 : 0); };
      if (fly) { for (let i = 0; i < 15; i++) for (const k of [0, 1]) put(i, k, T - SCAT); } else for (let i = 0; i < n; i++) { for (const k of [0, 1]) put(i, k, 0); const [x, y, r] = TENTS[i]; if (r < 4 && i + 1 < n) { const a = P.proj([at[0] + x - 7, at[1] + y + 16.2, at[2]]), b = P.proj([at[0] + x + 7, at[1] + y + 16.2, at[2]]); if (a && b) line(c, [[a[0], a[1]], [b[0], b[1]]], '#d8d0bc', max(0.8, 1 * P.f / a[2])); } }
    } });
  }
  function boy(T) {
    if (T > 125.4 && T < 139.4) return pumper(T); const s = sigh(T, 36.8), put = T < 34 ? hold(T, 9.2, 10, 10.5, 11.4) : hold(T, B4 + 0.9, B4 + 1.5, B4 + 1.7, B4 + 2.1), phew = T < 34 ? hold(T, 11.2, 11.6, 12, 13) : hold(T, B4 + 1.9, B4 + 2.15, B4 + 2.2, B4 + 2.5), guard = T < 60 ? gest(T, 37.4, 38.1, 60, 61) : 0, gone = T > SCAT ? hold(T, SCAT, SCAT + 0.14, 98.7, 99.3) : 0, flop = T > SCAT ? gest(T, SCAT + 1.7, SCAT + 2.3, 99.6, 100.4) : 0, again = T > 100 && T < 118 ? rise(T, 100, 100.8) : 0, kick = (1 - put) * (1 - gone) * (1 - guard);
    const p = withSigh({ ...POSE.sit }, s), k = max(guard, gone * (1 - flop), put); p.chest = [0.1 + 0.2 * put - 0.16 * phew - 0.22 * gone * (1 - flop) + 0.62 * flop + 0.2 * guard, 0, 0.06 * sin(T * 1.9) * kick]; p.armL = [lerp(0.5, 1.12, k) + 0.6 * gone * (1 - flop), 0, 0.2 * k + 0.3 * gone]; p.armR = [lerp(0.5, 1.3 + 0.5 * put, k) + 0.4 * gone * (1 - flop), 0, -0.2 * k * (1 - put) - 0.3 * gone]; p.foreL = [lerp(1, 0.56, k), 0, -0.3 * k]; p.foreR = [lerp(1, 0.56, k), 0, 0.3 * k];
    p.shinL = [-1.4 + 0.4 * sin(T * 4.1) * kick, 0, 0]; p.shinR = [-1.4 + 0.4 * sin(T * 4.1 + 2.6) * kick, 0, 0]; if (again) { p.armL = [0.8 + 0.05 * sin(T * 3), 0, 0.05]; p.armR = [0.8 + 0.12 * sin(T * 2.3), 0, -0.05]; p.foreL = [0.7, 0, -0.35]; p.foreR = [0.7, 0, 0.35]; } p.head = [0.06 + 0.16 * again + 0.08 * put - 0.24 * phew - 0.3 * s - 0.2 * gone * (1 - flop) + 0.3 * flop, T < 60 ? 0.6 * gest(T, 22.6, 23.4, 26, 27) : 0, 0.2 * put + 0.08 * sin(T * 1.9) * kick];
    return { who: 'boy', x: home.boy[0], y: KERB + 1, z: home.boy[1], sit: true, pose: { ...p, root: [0, -26, 0] }, lid: T > SCAT && T < SCAT + 1.1 ? 1 - 0.7 * rise(T, SCAT + 0.7, SCAT + 1.1) : max(blink(T, 4), T > 34 ? 0.42 : 0.2), look: [0, put ? 0.2 : -0.3], mouth: -0.3 };
  }
  // The woman with the laundry: in with the alert, out again after the fourth bang. Four, not five.
  const SHEETS = 4, LINEY = BAL.y + 118, OUT = 103.4;
  const lineOut = T => T < 60 ? 1 - rise(T, 37, 41.6) : T < 120 ? rise(T, OUT, OUT + 3.4) : 1, stained = T => T < 60 ? 0 : rise(T, B5 + 2.7, B5 + 3.5);
  const sheetT = lazy(() => [0, 1].map(k => texture(150, 160, g => { g.fillStyle = '#fbf7ee'; g.fillRect(0, 0, 150, 160); g.fillStyle = 'rgba(120,140,170,.16)'; g.fillRect(0, 0, 150, 7); g.fillRect(0, 150, 150, 10); if (!k) return; g.fillStyle = 'rgba(244,150,196,.78)'; g.fillRect(0, 0, 150, 160); for (let i = 0; i < 40; i++) { g.fillStyle = i % 3 ? 'rgba(236,92,160,.55)' : 'rgba(255,196,224,.6)'; g.beginPath(); g.arc(noise(i * 3) * 150, noise(i * 5) * 160, 8 + 22 * noise(i * 7), 0, tau); g.fill(); } })));
  function laundry(items, c, P, T) {
    const o = lineOut(T), stain = stained(T), blow = T > B5 && T < B5 + 7 ? hold(T, B5 + 2.4, B5 + 2.8, B5 + 3.4, B5 + 5) : 0, a = [-FX + 80, LINEY, BAL.z], b = [FX, LINEY + 26, BAL.z], q = []; const ly = x => { const u = (x - a[0]) / (b[0] - a[0]); return lerp(a[1], b[1], u) - 60 * u * (1 - u) * 2; };
    items.push({ d: P.view([0, LINEY, BAL.z])[2] + 40, draw: () => { for (const dz of [0, 12]) { const q1 = []; for (let i = 0; i <= 12; i++) { const x = lerp(a[0], b[0], i / 12), p = P.proj([x, ly(x) + dz * 0.8, BAL.z + dz]); if (p) q1.push([p[0], p[1]]); } if (q1.length > 1) line(c, q1, '#5a5248', max(0.6, 1.8 * P.f / max(80, P.view([0, LINEY, BAL.z])[2]))); } } });
    for (let i = 0; i < SHEETS; i++) { const x1 = -300 + i * 142 - (1 - o) * 600, w = 118 * unit((x1 + 118 + 352) / 118), x0 = max(x1, -352); if (w < 4) continue; const m = P.view([x0 + w / 2, LINEY - 60, BAL.z]); if (m[2] < 40) continue;
      items.push({ d: m[2] - 44, draw: () => { const wv = (u, v) => (sin(T * 1.7 + i * 2 + u * 4) * 6 + 5 * sin(T * 2.3 + v * 3 + i)) * v + blow * v * (46 + 12 * sin(T * 9 + u * 5)), p = (u, v) => { const x = x0 + u * w, k = 1 - w / 118; return [x, ly(x) - 2 - v * (104 - 16 * blow * v), BAL.z - wv(u, v) + k * 12 * sin(u * 16)]; }, ob = { nu: LITE ? 4 : 7, nv: LITE ? 4 : 6, L: L0 }; const [t0, t1] = sheetT(); if (stain < 1) sheet(c, P, p, t0, { ...ob, back: t0 }); if (stain > 0) { c.save(); c.globalAlpha *= stain; sheet(c, P, p, t1, { ...ob, back: t1, L: stain < 1 ? undefined : L0 }); c.restore(); } for (const u of [0.06, 0.94]) { const e = P.proj(add(p(u, 0), [0, 2, 0])); if (e) disc(c, e[0], e[1], 3 * P.f / e[2], '#e0a04a'); } } }); }
  }
  function launderer(T) {
    const s = sigh(T, 35.8), pull = T < 60 ? hold(T, 36.6, 37, 41, 42) : hold(T, OUT, OUT + 0.4, OUT + 3.1, OUT + 3.7), peek = T > 100 && T < 107 ? gest(T, 101.6, 102.2, 102.9, 103.4) : 0, hit = B5 + 3.2, shock = hold(T, hit, hit + 0.14, hit + 0.3, hit + 0.9), look = hold(T, hit + 0.3, hit + 1, hit + 1.6, hit + 2.2), droop = T > hit && T < 120 ? gest(T, hit + 1.7, hit + 2.4, 120, 121) : 0, a = sin(T * 5.4), b = cos(T * 5.4), hum = sin(T * 2.6) * (T < 34 ? 1 : 0), p = withSigh({ ...POSE.wait }, s * 1.2);
    // hand over hand, and the hips pull too
    p.armL = [lerp(0.1, 1.46 + 0.5 * a, pull) + 0.2 * shock, 0, 0.1 + 0.3 * shock]; p.armR = [lerp(0.1, 1.46 - 0.5 * a, max(pull, peek)) + 0.2 * shock, 0, -0.1 - 0.3 * shock]; p.foreL = [lerp(0.3, 0.8 - 0.5 * b, pull) + 0.5 * shock, 0, 0]; p.foreR = [lerp(0.3, 0.8 + 0.5 * b - 0.5 * peek, max(pull, peek)) + 0.5 * shock, 0, 0]; p.body = [5 * a * pull + 5 * hum, -3 * pull - 6 * droop, 5 * shock]; p.tilt = [0, 0.16 * a * pull, 0.09 * a * pull + 0.07 * hum]; p.chest = [0.06 + 0.24 * peek + 0.34 * droop - 0.1 * shock, 0.22 * a * pull, -0.08 * hum - 0.08 * a * pull]; p.head = [p.head[0] - 0.3 * peek + 0.36 * droop - 0.14 * shock, 0.7 * look * sin((T - hit) * 2.6), 0.12 * hum - 0.08 * a * pull];
    return { who: 'laun', x: home.laun[0] + 8, y: BAL.y, z: home.laun[1], yaw: -PI / 2, pose: p, sway: 1 - max(pull, abs(hum)), lid: droop > 0.5 ? 0.62 : max(blink(T, 5), peek ? 0.1 : 0.4), look: [0, peek ? 0.7 : 0], mouth: peek ? 0.3 : -0.5, brow: peek - 0.4 * droop };
  }
  function keeper(T) { // the shopkeeper, with the hooked pole for the shutter
    const pull = T < 60 ? hold(T, 36.4, 37.2, 40.7, 41.4) : hold(T, 229.4, 230, 233.6, 234.4), s = sigh(T, 34.8), sh = shutOf(T), haul = pull * sin(unit(sh) * PI), p = withSigh({ ...POSE.wait }, s * 1.2), fold = T > 42 && T < 229 ? 1 : 0, rock = sin(T * 1.7) * (1 - pull); p.armR = [lerp(0.1, lerp(2.5, 0.9, sh), pull), 0, -0.1]; p.foreR = [lerp(0.3, 0.34 + 0.4 * haul, pull), 0, 0]; if (fold) { p.armL = [0.5, 0, 0.1]; p.armR = [0.5, 0, -0.1]; p.foreL = [1.5, 0, -1.1]; p.foreR = [1.4, 0, 1.1]; }
    p.body = [0, lerp(2, -24, sh) * pull, 3 * rock + 9 * haul]; p.chest = [p.chest[0] + 0.04 * rock - 0.1 * pull * (1 - sh) + 0.4 * sh * pull, 0.16 * haul, 0]; p.head = [p.head[0] - 0.3 * pull * (1 - sh) - 0.04 * rock, 0, 0.05 * rock]; // up on his toes for the hook, then all his weight on the pole
    const y1 = pull > 0.4 ? -PI / 2 : PI / 2; return { who: 'shop', x: home.shop[0], y: KERB, z: lerp(home.shop[1], 178, unit(pull * 2)), yaw: lerp(PI / 2, -PI / 2, pull), pose: p, lid: max(0.44, blink(T, 6)), after: (c, P, J) => { if (pull < 0.02) return; const h = handOf(J, 'R'), e0 = [FX - 12, lerp(186, 6, sh) + KERB, 178], e = mid(h, e0, unit(pull * 2.4)); seg(c, P, h, e, '#8a6a44', max(1, 3 * P.f / max(60, P.view(h)[2]))); } };
  }
  // The warden: a pad, a pen, and thirty years of patience.
  function warden(T) {
    const WALK = { step: 44, lift: 7, sway: 4.6, bounce: 2, twist: 0.1 }, legsOf = w => pick(w, ['soleL', 'soleR', 'toeL', 'toeR', 'root', 'hips', 'chest']); let at = [...home.ward, 0], yaw = 1.3, p = { ...POSE.hold }, lid = 0.4, look = [0, 0], settle = 1; const s = sigh(T, 37.2);
    const note = (a, b) => hold(T, a, a + 0.3, b - 0.3, b), scrib = k => { if (k > 0) { p.foreR = [p.foreR[0] + 0.07 * k * sin(T * 13), 0, p.foreR[2] + 0.12 * k * sin(T * 8.3)]; p.head = [(p.head?.[0] || 0) + 0.1 * k, 0.04 * sin(T * 4) * k, 0.08 * k]; } }; // the pen
    if (T < 35.4) { const w = rise(T, 0, 17); at = [330, lerp(-560, -52, w)]; settle = rise(T, 16, 17.6); if (T < 17.6) { p = mixP({ ...POSE.hold, ...legsOf(walkOf(w * 508, WALK)) }, { ...POSE.hold, ...STANDS }, settle); yaw = PI; } else p = { ...POSE.hold, ...STANDS }; if (T >= 17) yaw = lerp(PI, PI / 2 - 0.2, rise(T, 17, 19)); look = [0, -rise(T, 29.4, 30) * 0.9]; lid = max(0.36 + 0.2 * rise(T, 30.4, 31), blink(T + 1, 7)); p.head = [0.06 + 0.16 * rise(T, 29.4, 30), 0, 0]; scrib(note(3, 5.4) + note(8, 9.4) + note(24, 28.6)); if (T > 18 && T < 28) p.toeR = [0.3 * max(0, sin(T * 6)) * hold(T, 20, 20.5, 23, 23.5), 0, 0]; }
    else if (T < 126) { p = withSigh(p, s * 1.2); lid = 0.5; if (T > 56) at = [386, -20]; scrib(note(39, 42) + note(66, 69) + note(80, 83)); }
    else if (T > 214.6 && T < 218) { lid = lerp(0.5, 0.24, rise(T, 214.6, 215.2)); look = [0, 0.8 * rise(T, 214.6, 215.2) - 0.9 * rise(T, 216.6, 217)]; at = [120, 1500]; yaw = PI; }
    else if (T >= 218 && T < PARK) { scrib(note(217, 219.6)); const u = gest(T, 219.6, 220.6, 222.6, 223.6), f = p.foreR; at = [-270, 1880]; yaw = PI - 0.1; p = { ...POSE.wait, armR: [lerp(0.55, 2.86, u), 0, -0.06], foreR: [lerp(f[0], 0.08, u), 0, 0.2 * (1 - u)], armL: [0.55, 0, 0.12], foreL: [1.1, 0, -0.34], head: [-0.42, 0, 0], chest: [-0.06 - 0.06 * u, 0, 0.1 * u], body: [0, 3 * u, 0], tilt: [0, 0, 0.06 * u] }; lid = 0.42; look = [0, 0.4]; }
    else if (T >= PARK) { const u = rise(T, 238.4, 241.2), n = gest(T, NUDGE - 0.24, NUDGE, NUDGE + 0.2, NUDGE + 0.8, 0.5); at = [lerp(26, 78, u), lerp(-200, -58, u)]; yaw = lerp(-2.2, -2.9, u); settle = 1 - unit(u * 8) * unit((1 - u) * 8); p = mixP({ ...POSE.hold, ...legsOf(walkOf(u * 151, { ...WALK, step: 34 })) }, { ...POSE.hold, ...STANDS }, settle); p.body = [-17 * n, -5 * abs(n), 0]; p.tilt = [0, 0, 0.34 * n]; p.chest = [0.06, 0, -0.44 * n]; p.head = [0.2 - 0.12 * rise(T, NUDGE + 1.4, NUDGE + 2), 0.2, 0.2 * n]; look = [0.2, -0.6]; lid = 0.44; } // she takes a swing, and the hip does the rest
    return { who: 'ward', x: at[0], y: at[0] > RX && abs(at[1]) < 1500 ? KERB : 0, z: at[1], yaw, settle, pose: p, lid, look, mouth: T > NUDGE + 1.4 ? 0.3 : -0.3, after: (c, P, J) => { const B = beams(lampAt(at), P.pos), h = handOf(J, 'L'); paint(faces(c, P, padM(), { at: add(h, app(J.handL.WY, [0, -5, -4])), R: mul(J.handL.WY, turn(0.5, 0, 0)), scale: 1.1 }, B)); if (T >= 218.6 && T < TICKET - 0.2) ticket(c, P, add(handOf(J, 'R'), [0, 12, 0]), 1); } };
  }
  const pick = (p, ks) => Object.fromEntries(ks.map(k => [k, p[k]]));
  const ticket = (c, P, at, s, X1 = [1, 0, 0]) => { const q = [[-11, -8], [11, -8], [11, 22], [-11, 22]].map(([x, y]) => P.proj(add(add(at, X1, x * s), [0, y * s, 0]))); if (q.some(v => !v)) return; const r = q.map(v => [v[0], v[1]]); poly(c, r, '#fff8dc', '#8a7a50', max(0.6, 0.8 * s * P.f / q[0][2])); for (let i = 0; i < 4; i++) { const a = mid([...r[0], 0], [...r[3], 0], 0.2 + i * 0.17), b = mid([...r[1], 0], [...r[2], 0], 0.2 + i * 0.17); line(c, [mid(a, b, 0.14), mid(a, b, i ? 0.8 : 0.5)].map(v => [v[0], v[1]]), i === 3 ? '#c8382c' : '#5a5448', max(0.5, 1.6 * s * P.f / q[0][2])); } };
  function granny(T) {
    const W = (d1, k = 1) => mixP({ ...STANDS, root: [0, 0, 0], hips: [0, 0, 0] }, pick(walkOf(d1, { step: 21, lift: 5, sway: 6, bounce: 1.4, twist: 0.2, width: 3, toe: 0.6 }), ['soleL', 'soleR', 'toeL', 'toeR', 'root', 'hips']), k); let settle = 1, at, yaw = 0, p = { ...POSE.slump, chest: [0.3, 0, 0], head: [-0.12, 0, 0], armL: [0.1, 0, 0.12], armR: [0.1, 0, -0.12] }, bag = 2, lid = 0.4, look = [0, 0], orange = 0;
    if (T < 40) { at = [328, 900 - T * 9]; settle = 0; p = { ...p, ...W(T * 9) }; } else if (T < ACT2) { const u = go(T, CROSS, CROSS + 10.4); at = [lerp(214, -250, u), 675]; yaw = PI / 2; settle = 1 - unit(u * 14); p = { ...p, ...W(464 * u, 1 - settle) }; { const c1 = sin(464 * u / 42 * tau) * (1 - settle); p.armL = [0.14 * c1, 0, 0.14]; p.armR = [-0.14 * c1, 0, -0.14]; p.chest = [0.3, 0, -0.1 * c1]; } bag = T > 49.2 ? 0 : 2; p.head = [-0.1, 0, 0]; }
    else if (T < 121.4) { at = [-150, -54]; yaw = T > 78 && T < 83.4 ? -1.2 : PI; const g = T > 78 ? gest(T, 79.6, 80.4, 80.9, 81.8) : 0; bag = 0; p.armR = [lerp(0.1, 1.5, g), 0, -0.1]; p.foreR = [lerp(0.16, 0.4, g), 0, 0]; p.chest = [0.3 + 0.08 * g, 0, 0]; p.body = [0, 0, -3 * g]; orange = g; lid = 0.3; look = [0, 0.4]; if (T > 78 && T < 83.4) p.head = [-0.24, 0, 0]; }
    else if (T < 128) { at = [-326, -570]; yaw = -1.1; bag = 0; const n = hold(T, 124.4, 124.9, 125.1, 125.7); p.chest = [0.3 + 0.2 * n, 0, 0]; lid = 0.3; look = [0, 0.5]; p.head = [-0.28 + 0.2 * n, 0, 0]; }
    else { at = [330, 760]; bag = 0; }
    return { who: 'gran', x: at[0], y: abs(at[0]) > RX ? KERB : 0, z: at[1], yaw, settle, sway: 0.7, pose: p, lid, look, mouth: 0.2, after: (c, P, J) => { const B = beams(lampAt([at[0], 0, at[1]]), P.pos); for (const s of bag ? ['L', 'R'] : []) paint(faces(c, P, bagM(), { at: handOf(J, s), turn: [0, yaw, 0.06 * sin(T * 4)], scale: 0.86 }, B)); if (orange > 0.02 && T < 80.95) { const e = add(handOf(J, 'R'), [0, 6, 0]); paint(faces(c, P, orangeM(), { at: e }, B)); } } };
  }
  const orangeM = lazy(() => ball0(6, mats.plastic('#f08a34'), LITE ? 7 : 12, LITE ? 5 : 8));
  // The boy at the pump: down goes the handle, up goes the big bad.
  const stroke = T => { const u = (T - PUMP) / 1.25; return u < 0 || u > 6 ? 0 : 0.5 - 0.5 * cos(u * tau); }, PZ = -1560;
  function pumper(T) { const k = stroke(T), up = T > 136 ? 1 : 0; return { who: 'boy', x: -84, y: 0, z: PZ + 26, yaw: 0.35, sway: 0.3, pose: { body: [0, 5 - 26 * k, 3 * k], hips: [0.1 + 0.14 * k, 0, 0], chest: [0.16 + 0.32 * k, 0, 0.05 * sin(T * 2)], armL: [0.78 - 0.12 * k, 0, 0.02], armR: [0.78 - 0.12 * k, 0, -0.02], foreL: [0.9 - 0.7 * k, 0, -0.14], foreR: [0.9 - 0.7 * k, 0, 0.14], legL: [0.1, 0, 0.12], legR: [0.1, 0, -0.12], head: [up ? -0.6 : -0.1 + 0.2 * k, up ? 0.3 : 0.2, 0.06 * sin(T * 2)] }, lid: 0.5, mouth: -0.5, look: [0, up ? 0.5 : 0], after: (c, P, J) => { const a = handOf(J, 'L'), b = handOf(J, 'R'), m = mid(a, b, 0.5), B = beams(L0, P.pos), yaw = atan2(-(a[2] - b[2]), a[0] - b[0]), g = pumpM(); paint([...faces(c, P, g.base, { at: [m[0], 0, m[2]], turn: [0, yaw, 0] }, B), ...faces(c, P, g.rod, { at: m, turn: [0, yaw, 0], scale: 0.9 }, B)]); } }; }

  // ---- The big bad's day. ----
  const grow = T => { if (T < PUMP) return 1.12; let s = 1.12; for (let i = 0; i < 6; i++) { const a = PUMP + i * 1.25 + 0.4, u = rise(T, a, a + 0.75), w = T > a + 0.75 && T < a + 1.6 ? 0.04 * sin((T - a - 0.75) * 15) * (1 - (T - a - 0.75) / 0.85) : 0; s *= 1 + (0.445 + 0) * u + w; } return s; }; // six strokes: about ten times
  const GIANT = 1.12 * 1.445 ** 6, bossSeat = { root: [0, -36, 0], hips: [-0.04, 0, 0], chest: [-0.06, 0, 0], legL: [1.5, 0, 0.3], legR: [1.5, 0, -0.3], shinL: [-1.5, 0, 0], shinR: [-1.5, 0, 0], armL: [0.3, 0, 0.3], armR: [0.3, 0, -0.3], foreL: [1.2, 0, -0.3], foreR: [1.2, 0, 0.3], head: [0.05, 0, 0] };
  const RIDE = { root: [0, 0, 0], hips: [0.1, 0, 0], chest: [0.1, 0, 0], legL: [1.06, 0, 0.42], legR: [1.06, 0, -0.42], shinL: [-1.2, 0, 0], shinR: [-1.2, 0, 0], armL: [0.86, 0, 0.12], armR: [0.86, 0, -0.12], foreL: [0.36, 0, -0.1], foreR: [0.36, 0, 0.1], head: [0.02, 0, 0] };
  const BIKE0 = { x: 132.5, z: 10, yaw: 0.1 }, bikeAt = T => { const u = go(T, 18.4, 22), e = 1 - (1 - u) ** 2.2, z = lerp(1500, BIKE0.z, e), n = T > 230 ? rise(T, NUDGE - 0.1, NUDGE + 0.25) : 0; return { x: lerp(BIKE0.x, 184, n), z, yaw: lerp(BIKE0.yaw, 0, n), lean: lerp(0, 0.1, rise(T, 22.7, 23.3)) + 0.05 * thud(T, NUDGE + 0.2, 0.9), roll: -(1500 - z) }; };
  function bossAt(T) {
    const b = bikeAt(T), bl = blink(T, 9), carry = { armL: [0.12, 0, 0.32], armR: [0.12, 0, -0.32], foreL: [0.3, 0, 0], foreR: [0.3, 0, 0] };
    if (T < 23.8) return { x: b.x, y: 0, z: b.z + 46, yaw: b.yaw, sit: true, pose: { ...RIDE, chest: [(RIDE.chest?.[0] || 0) + 0.16 * hold(T, 21, 21.8, 21.9, 22.6), 0, 0.05 * sin(T * 1.3)], head: [(RIDE.head?.[0] || 0) - 0.06 * sin(T * 1.7), 0.2 * hold(T, 22.4, 22.8, 23.2, 23.6), 0] }, hat: 1, lid: 0.4 };
    if (T < 36) { const u = rise(T, 23.8, 25), h = hold(T, 25.4, 26.1, 26.5, 27.1), off = T > 26.3; const p = { ...POSE.wait, armL: [lerp(0.1, 2.6, h), 0, 0.3], armR: [lerp(0.1, 2.6, h), 0, -0.3], foreL: [lerp(0.3, 0.9, h), 0, -0.2], foreR: [lerp(0.3, 0.9, h), 0, 0.2], head: [0, 0.2 * hold(T, 27.4, 28, 40, 41), 0], chest: [-0.1 * h, 0.1 * h, 0], ...mixP(pick(walkOf(100 * u, { step: 30, sway: 6, bounce: 3, width: 4 }), ['soleL', 'soleR', 'toeL', 'toeR', 'root', 'hips']), { ...STANDS, root: [0, 0, 0], hips: [0, 0, 0] }, rise(T, 24.6, 25.2)), body: [0, -4 * hold(T, 27.2, 27.6, 27.8, 28.2), 0] }; return { settle: rise(T, 24.6, 25.4), x: lerp(b.x, 44, u), z: lerp(b.z + 46, 66, u), yaw: lerp(b.yaw, 0.1, u), pose: breathe(p, T, 9), hat: T < 26.1 ? 1 : 0, lid: max(0.3, bl), look: [0.3, 0], brow: 0.4 }; }
    if (T > 42 && T < 45) return { x: 320, y: KERB, z: 600, yaw: PI / 2, pose: POSE.wait, lid: 0.5 };
    if (T < 45) return { x: 44, z: 66, yaw: 0.1, pose: breathe(withSigh(POSE.wait, sigh(T, 38)), T, 9), lid: 0.5, look: [0, 0.2] };
    if (T < ACT2) { const u = go(T, CROSS, CROSS + 10.4), gx = lerp(214, -250, u), a = rise(T, 46.6, 49), x = lerp(300, gx + 108, a), take = hold(T, 49, 49.5, 49.7, 50.4), bow1 = hold(T, 48.6, 49.2, 49.8, 50.4), mv = rise(T, 46.6, 47), p = { ...POSE.wait, ...carry, ...pick(walkOf(x * 0.9, { step: 32, lift: 8, sway: 8, bounce: 3.4, width: 5, twist: 0.2 }), ['soleL', 'soleR', 'toeL', 'toeR', 'root', 'hips']) }; void mv; p.chest = [0.06 + 0.26 * bow1, 0, 0.08 * sin(x * 0.9 / 48 * tau)]; p.head = [0.12 * bow1, 0.2, -0.06 * sin(x * 0.9 / 48 * tau)]; p.armL = [0.12 + 0.6 * take, 0, 0.32]; p.armR = [0.12 + 0.6 * take, 0, -0.32]; return { x, z: 640, yaw: PI / 2, pose: p, near: 60, lid: 0.35, look: [0, -0.4], bags: T > 50, brow: 0.5 }; }
    if (T < 121.4) { const w = T > 78 && T < 83.4, sh = w ? hold(T, 81.6, 82, 82.6, 83) : 0, n = T > 79 ? hold(T, 80.5, 80.9, 81.2, 81.6) : 0, p = { ...POSE.wait, ...carry, head: [0.05 + 0.24 * n, w ? 0.5 * hold(T, 79, 79.6, 81, 81.55) : 0, 0], chest: [0.04, 0.05 * sin(T * 0.8), 0.05 * sin(T * 0.7)] }; if (sh > 0) { p.armR = [0.7 * sh + 0.12, 0, -0.32]; p.foreR = [0.3 + 1.3 * sh, 0, 0.4 * sh]; p.head = [0.2 * sh + 0.05, -0.3 * sh, 0]; } return { x: -44, z: -84, yaw: PI, pose: breathe(p, T, 9), lid: max(0.46 + 0.1 * sh, bl), look: w ? [sh ? 0.5 : -0.6 * hold(T, 79, 79.5, 81.2, 81.6), -0.5] : [0, 0], bags: true, watch: true }; }
    if (T < 126) { const d = hold(T, 121.6, 122.4, 122.9, 123.6), n = hold(T, 124, 124.5, 124.9, 125.5), p = { ...POSE.wait, ...carry, root: [0, -20 * d, 0], hips: [0.2 * d, 0, 0], chest: [0.04 + 0.5 * d + 0.42 * n, 0, 0], legL: [0.8 * d, 0, 0.12], legR: [0.8 * d, 0, -0.12], shinL: [-1.3 * d, 0, 0], shinR: [-1.3 * d, 0, 0], footL: [0.5 * d, 0, 0], footR: [0.5 * d, 0, 0], head: [0.1 * n, 0, 0] }; return { x: -206, z: -520, yaw: 1.2, pose: p, lid: max(0.34, bl), look: [0, -0.3], bags: T < 122.2, brow: 0.5 }; }
    if (T < ACT3) { const s = grow(T), u = (s - 1.12) / (GIANT - 1.12), k = T > PUMP ? stroke(T - 0.45) : 0; return { x: lerp(10, 0, u), z: lerp(PZ - 80, BZ, u ** 0.8), yaw: PI + 0.25 * (1 - u), scale: s, pose: breathe({ ...POSE.wait, armL: [0.1, 0, 0.5 + 0.2 * k], armR: [0.1, 0, -0.5 - 0.2 * k], chest: [-0.06 - 0.05 * k, 0, 0], head: [-0.05, 0, 0] }, T, 9), lid: max(0.44 - 0.3 * k, bl), brow: k, look: [0, -0.5], L: L0, chair: 'arm', hose: T < 136.6 }; }
    // Act 3: he has brought a chair.
    const G = { x: 0, z: BZ, yaw: PI, scale: GIANT, L: LG };
    if (T < 150.6) { const u = rise(T, 146.6, 147.8), d = rise(T, 148, 149.4), p = mixP({ ...POSE.wait, armL: [0.6, 0, 0.2], armR: [0.6, 0, -0.2], foreL: [0.7, 0, 0], foreR: [0.7, 0, 0], chest: [0.12, 0, 0] }, bossSeat, d); return { ...G, z: BZ - 30, pose: breathe(p, T, 9), lid: max(0.45, bl), chair: 'open', openU: u, look: [0, -0.2 * (1 - d)] }; }
    const seat = { ...G, z: BZ - 30, pose: bossSeat, chair: 'open', openU: 1, lid: max(0.5, bl) };
    if (T < 161) { const pr = hold(T, 157.2, 157.9, 159.9, 160.5), p = { ...bossSeat, armL: [0.62, 0, 0.12], foreL: [1.35, 0, -0.5], armR: [lerp(0.5, 0.95, pr), 0, -0.2], foreR: [1.6, 0, lerp(0.4, 0.62, pr)], head: [0.24, -0.1, 0] }; return { ...seat, pose: breathe(p, T, 9), tea: 'pour', pr, look: [0.2, -0.8], lid: 0.42 }; }
    if (T < 184) { const sip = hold(T, 170.4, 171.2, 172, 172.8), bw = hold(T, 168.8, 169.3, 169.9, 170.3), p = { ...bossSeat, armL: [0.62 + 0.36 * max(sip, bw * 0.7), 0, 0.12], foreL: [1.6 + 0.4 * sip, 0, -0.6], head: [0.12 - 0.2 * sip, 0, 0] }; return { ...seat, pose: breathe(p, T, 9), tea: 'cup', look: [0, -0.6 * max(sip, bw)], lid: max(sip * 0.9, 0.46, bl), open: bw * 0.5, blow: bw }; }
    if (T < 189) { const z = rise(T, 184.6, 187), wk = rise(T, 187.7, 187.95), p = { ...bossSeat, head: [0.05 + 0.42 * z * (1 - wk) + 0.05 * sin(T * 1.6) * z, 0, 0.16 * z * (1 - wk)], armL: [0.62, 0, 0.12], foreL: [1.5, 0, -0.5] }; return { ...seat, pose: p, tea: 'cup', lid: wk ? lerp(1, 0.12, wk) + 0.36 * rise(T, 188.3, 188.8) : lerp(0.5, 1, z), brow: wk, snore: z * (1 - wk) }; }
    if (T < 197) { const a = rise(T, 190.4, 191.8), f = rise(T, 192.2, 193.2), s = sigh(T, 188.9), off = rise(T, 193.4, 194.2), pt = hold(T, 195, 195.6, 199, 200), p0 = withSigh(bossSeat, s), up = { ...POSE.wait, armL: [0.5 * (1 - off) + 0.1, 0, 0.2], armR: [0.5 * (1 - off) + 0.1, 0, -0.2], foreL: [0.6, 0, 0], foreR: [lerp(0.6, 2.2, pt), 0, 0.5 * pt], chest: [0.12 * (1 - off), 0, 0], head: [0, 0.45 * pt, -0.16 * pt] }; up.armR = [lerp(up.armR[0], 1, pt), 0, -0.2]; return { ...G, z: BZ - 30, pose: breathe(mixP(p0, up, a), T, 9), chair: 'open', openU: 1 - f, lay: rise(T, 193.3, 194.5), lid: max(0.5, bl), look: [0.2 * pt, 0] }; }
    if (T < POP) return { ...G, z: BZ - 30, pose: { ...POSE.wait, armR: [0.3, 0, -0.5], armL: [0.3, 0, 0.5], head: [0, 0.4, -0.14], chest: [-0.06 * rise(T, PUNCH, POP), 0, 0] }, chair: 'open', openU: 0, lay: 1, lid: lerp(0.5, 1, rise(T, PUNCH - 1, PUNCH - 0.5)) };
    if (T < LAND) return { ...balloon(T), chair: 'open', openU: 0, lay: 1 };
    const sit = { x: -96, z: -10, yaw: -PI / 2 - 0.5, scale: 1.12, pose: { ...bossSeat, root: [0, -74, 0], legL: [1.5, 0, 0.34], legR: [1.5, 0, -0.34], shinL: [-0.3, 0, 0], shinR: [-0.3, 0, 0], armL: [0.1, 0, 0.4], armR: [0.1, 0, -0.4], foreL: [0.2, 0, 0], foreR: [0.2, 0, 0], head: [0.1 + 0.1 * sin(T * 3) * (1 - rise(T, LAND, LAND + 2)), 0, 0] }, lid: 0.6, soot: 1 };
    if (T < 238) return sit; const n = hold(T, NUDGE + 1.5, NUDGE + 2, NUDGE + 2.5, NUDGE + 3.2); return { x: 40, z: 210, yaw: 0.2, scale: 1.12, pose: breathe({ ...POSE.wait, chest: [0.06 + 0.5 * n, 0, 0], head: [0.06 + 0.2 * n, -0.15, 0], armL: [0.3 * n, 0, 0.16], armR: [0.3 * n, 0, -0.16] }, T, 9), lid: max(0.4, bl), look: [-0.3, -0.5], soot: 1, brow: 0.4 };
  }
  // The air leaves him: round the sky he goes, smaller with every turn.
  const PATH = route([[POP, [0, 95 * GIANT, BZ - 30]], [POP + 0.35, [40, 1240, BZ + 40]], [POP + 1, [500, 2200, -1500]], [POP + 1.7, [-900, 1500, -500]], [POP + 2.5, [200, 900, 200]], [POP + 3.3, [900, 1500, 700]], [POP + 4.1, [-300, 1200, 1000]], [POP + 5, [-420, 760, 100]], [POP + 5.8, [160, 620, -420]], [LAND - 0.35, [-60, 260, -120]], [LAND, [-96, 60, -10]]]);
  const balloon = T => { const u = go(T, POP, LAND), a = T - POP; return { free: true, L: LG, mid: PATH(T), scale: lerp(GIANT, 1.12, rise(u, 0, 0.86) ** 0.8), R: mul(turn(a * a * 2.4 / (0.4 + a), a * a * 2 / (0.4 + a), a * 4.3 * (1 - 0.3 * u) * unit(a * 2)), turn(0, PI, 0)), pose: mixP({ ...POSE.wait, armR: [0.3, 0, -0.5], armL: [0.3, 0, 0.5], head: [0, 0.4, -0.14], chest: [-0.06, 0, 0] }, { armL: [0.6, 0, 1.6], armR: [0.6, 0, -1.6], legL: [0.5, 0, 0.5], legR: [0.5, 0, -0.5], head: [-0.3, 0, 0] }, rise(a, 0, 0.3)), lid: 0.1, open: 1, brow: 1 }; };

  // ---- What he carries. ----
  function kit1(c, P, T, q, J) {
    const L = q.L || lampAt([q.x, 0, q.z]), B = beams(L, P.pos), S = J.chest.s, l = handOf(J, 'L'), r = handOf(J, 'R');
    if (q.bags) { const g = [l, r].map((h, i) => faces(c, P, bagM(), { at: h, turn: [0, q.yaw + 0.3 * (i ? 1 : -1), 0.05 * sin(T * 1.3 + i)], scale: 0.9 }, B)); paint(g[0]); paint(g[1]); }
    if (q.watch && T > 79.6 && T < 80.9) { const u = go(T, 80.3, 80.9), g = add(l, [0, -8, 0]); if (T > 80.4) paint(faces(c, P, orangeM(), { at: mid(add(l, [20, 60, 0]), g, u) }, B)); }
    if (q.hose) { const g = pumpM(), v = at3(J.chest.a, J.chest.WY, S, [0, 6 * 0.96, -48 * 0.86]), a = [-84, 12, PZ - 14], n = 12, pts = list(n + 1, i => { const u = i / n; return add(mid(a, v, u), [30 * sin(u * PI) * (1 - 0.3 * u), -min(0.5 * v[1], 40) * sin(u * PI), 0]); }).map(p => [p[0], max(2, p[1]), p[2]]); const s = pts.map(P.proj).filter(Boolean); if (s.length > 1) { c.lineCap = 'round'; c.lineJoin = 'round'; for (let i = 0; i < s.length - 1; i++) line(c, [[s[i][0], s[i][1]], [s[i + 1][0], s[i + 1][1]]], '#26262c', max(1, 5 * P.f / s[i][2])); } }
    if (q.tea) {
      const cup = cupM(), fl = flaskM(), s = S * 1.3, ca = add(l, [0, -2 * S, 0]), cupY = add(l, [0, 6 * S, 0]);
      paint(faces(c, P, cup, { at: ca, R: turn(0, 0, 0), scale: s }, B));
      if (q.tea === 'pour') { const R1 = turn(0, 0, lerp(0.2, 1.95, q.pr)), at = mid(add(r, app(R1, [0, -22 * s, 0])), sub(add(ca, [0, 27 * s, 0]), app(R1, [-3 * s, 36 * s, 0])), q.pr); paint(faces(c, P, fl, { at, R: R1, scale: s }, B)); const m = add(at, app(R1, [0, 36 * s, 0])); if (q.pr > 0.8) { const e = mid([ca[0], m[1], ca[2]], add(ca, [0, 9 * s, 0]), unit((q.pr - 0.8) / 0.18)), a = P.proj(m), b = P.proj(e); if (a && b) { c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(b[0], a[1] + (b[1] - a[1]) * 0.12, b[0], b[1]); c.strokeStyle = '#b8742c'; c.lineWidth = 3.4 * s * P.f / b[2]; c.lineCap = 'round'; c.stroke(); c.strokeStyle = rgba('#ffe0a0', 0.6); c.lineWidth = 1.1 * s * P.f / b[2]; c.stroke(); } } }
      steam(c, P, add(ca, [0, 12 * s, 0]), T, s, q.blow || 0); void cupY;
    }
    if (q.snore > 0.05) { const e = at3(J.head.a, J.head.WY, J.head.s, [5, 11, -31]), u = 0.5 - 0.5 * cos(T * 2.4), p = P.proj(e); if (p) { const R = (4 + 13 * u) * S * q.snore * P.f / p[2]; disc(c, p[0], p[1] - R * 0.7, R, rgba('#dff0f6', 0.42), rgba('#ffffff', 0.8), max(1, 0.7 * S * P.f / p[2])); disc(c, p[0] - R * 0.35, p[1] - R * 1.05, R * 0.18, rgba(white, 0.9)); } }
  }
  const steam = (c, P, at, T, s, bw) => { const pics = puffsDay(); for (let i = 0; i < 6; i++) { const u = frac(T * 0.32 + i / 6), q = P.proj(add(at, [sin(T * 1.2 + i * 2) * 3 * s * u, 30 * s * u, -bw * 34 * s * u])); if (q) billow(c, pics[i % pics.length], q[0], q[1], s * (4 + 9 * u) * P.f / q[2], 0.5 * sin(u * PI), i); } };
  function chair(items, c, P, T, q) { // the chair stands by itself, so it is a thing of its own in the order of the scene
    if (!q.chair) return; const s = q.scale && !q.lay ? q.scale : GIANT, B = beams(LG, P.pos);
    if (q.chair === 'arm') { const J = bossJ(q), h = handOf(J, 'R'); items.push({ d: P.view(h)[2] - 20 * s, draw: () => paint(faces(c, P, chairShut(), { at: add(h, [0, -52 * s, 0]), turn: [0.1, PI + q.yaw + 1.2, 0], scale: s * 0.8 }, B)) }); return; }
    // open: it goes from his hands round behind him, and back the same way; then he lays it down beside him
    const u = q.openU ?? 0, y = q.lay || 0, k = T < 170 ? rise(T, 147.7, 148.6) : 1 - rise(T, 191.4, 192.3), M = u >= 1 ? chairOpen() : u <= 0 ? chairShut() : chairAt(u), p = mid([110 * s * sin(k * PI), lerp(34 * s, 0, k), lerp(BZ + 40 * s, BZ - 30 - 8 * s, k)], [640, 6 * s, BZ + 60], y);
    items.push({ d: P.view([0, 90 * s, BZ - 30])[2] + (k > 0.5 ? 30 * s : -46 * s), draw: () => paint(faces(c, P, M, { at: p, turn: [PI / 2 * y, lerp(0, 0.5, y) + (y ? PI * (1 - y) : PI), 0], scale: s }, B)) });
  }


  // ---- The team. They have rehearsed this. ----
  const TX = [0, -88, 88, -176, 176], TZ = 330;
  const STANCE = [
    [{ ...rig.poses.stand }, { root: [0, -10, 0], hips: [0, 0.4, 0], armL: [1.2, 0, 1.0], foreL: [1.5, 0, 0], armR: [2.4, 0, -0.6], foreR: [0.6, 0, 0], legL: [0.5, 0, 0.36], shinL: [-0.6, 0, 0], legR: [-0.2, 0, -0.36], shinR: [-0.1, 0, 0], footR: [0.3, 0, 0.3] }, { root: [0, -12, 0], hips: [0, -0.3, 0], chest: [-0.06, 0.2, 0], head: [0, 0.1, 0], armL: [0.4, 0, 1.5], foreL: [0.1, 0, 0], armR: [1.62, 0, -0.1], foreR: [0, 0, 0], legL: [0.5, 0, 0.5], shinL: [-0.62, 0, 0], legR: [-0.3, 0, -0.5], shinR: [0, 0, 0], footR: [0.3, 0, 0.4] }],
    [{ ...rig.poses.stand }, { armL: [2.8, 0, 0.5], foreL: [0.2, 0, 0], armR: [2.8, 0, -0.5], foreR: [0.2, 0, 0], legL: [0, 0, 0.2], legR: [0, 0, -0.2] }, { root: [0, -24, 0], hips: [0, 0.3, 0], chest: [0.04, -0.2, 0], armL: [1.3, 0, 1.2], foreL: [0.2, 0, 0], armR: [0.6, 0, -0.8], foreR: [2.1, 0, 0.6], legL: [0.9, 0, 0.6], shinL: [-1.1, 0, 0], legR: [-0.2, 0, -0.8], shinR: [0, 0, 0], footR: [0.2, 0, 0.6] }],
    [{ ...rig.poses.stand }, { hips: [0, -0.5, 0], armL: [1.5, 0, 0], foreL: [1.7, 0, -0.4], armR: [1.5, 0, 0], foreR: [1.7, 0, 0.4], legL: [0, 0, 0.16], legR: [0, 0, -0.16] }, { root: [0, -8, 0], chest: [-0.1, 0, 0.12], armL: [0.2, 0, 2.3], foreL: [0.2, 0, 0.3], armR: [0.3, 0, -0.9], foreR: [1.9, 0, 0.9], legL: [0.1, 0, 0.5], shinL: [0, 0, 0], legR: [0.5, 0, -0.34], shinR: [-0.7, 0, 0], footL: [0, 0, -0.3] }],
    [{ ...rig.poses.stand }, { armL: [1.7, 0, 1.3], foreL: [0.1, 0, 0], armR: [1.7, 0, -1.3], foreR: [0.1, 0, 0], legL: [0, 0, 0.2], legR: [0, 0, -0.2] }, { root: [0, -40, 0], chest: [-0.06, 0, 0], legL: [1.5, 0, 0.3], shinL: [-1.5, 0, 0], legR: [-0.05, 0, -0.1], shinR: [-1.6, 0, 0], footR: [1.3, 0, 0], armL: [0.6, 0, 1.7], foreL: [0.4, 0, 0.6], armR: [2.7, 0, -0.5], foreR: [0.1, 0, 0] }],
    [{ ...rig.poses.stand }, { hips: [0, 0.6, 0], armL: [0.3, 0, 0.5], foreL: [2, 0, 0], armR: [0.3, 0, -0.5], foreR: [2, 0, 0], legL: [0.7, 0, 0.1], shinL: [-1.2, 0, 0], legR: [0, 0, -0.06] }, { root: [0, -40, 0], chest: [-0.06, 0, 0], legR: [1.5, 0, -0.3], shinR: [-1.5, 0, 0], legL: [-0.05, 0, 0.1], shinL: [-1.6, 0, 0], footL: [1.3, 0, 0], armR: [0.6, 0, -1.7], foreR: [0.4, 0, -0.6], armL: [2.7, 0, 0.5], foreL: [0.1, 0, 0] }]];
  const BANGS = [B1, B2, B3, B4, B5], READYP = { ...POSE.wait, chest: [-0.07, 0, 0], armL: [0, 0, 0.3], armR: [0, 0, -0.3], foreL: [0.24, 0, 0], foreR: [0.24, 0, 0], legL: [0, 0, 0.12], legR: [0, 0, -0.12] };
  const CROUCH = { root: [0, -30, 0], hips: [0.2, 0, 0], chest: [0.5, 0, 0], head: [-0.4, 0, 0], legL: [1.25, 0, 0.3], legR: [1.25, 0, -0.3], shinL: [-1.7, 0, 0], shinR: [-1.7, 0, 0], footL: [0.45, 0, 0], footR: [0.45, 0, 0], armL: [-0.7, 0, 0.6], armR: [-0.7, 0, -0.6], foreL: [0.5, 0, 0], foreR: [0.5, 0, 0] };
  const AIR = [{ chest: [-0.2, 0, 0], armL: [2.6, 0, 0.7], armR: [2.6, 0, -0.7], legL: [0.9, 0, 0.3], shinL: [-1.5, 0, 0], legR: [-0.4, 0, -0.2], shinR: [-0.7, 0, 0] }, { chest: [0.7, 0, 0], armL: [1.4, 0, 0.1], armR: [1.4, 0, -0.1], foreL: [1.3, 0, 0], foreR: [1.3, 0, 0], legL: [1.7, 0, 0.1], legR: [1.7, 0, -0.1], shinL: [-2, 0, 0], shinR: [-2, 0, 0] }, { armL: [0.2, 0, 1.5], armR: [0.2, 0, -1.5], legL: [0.2, 0, 0.8], legR: [1.3, 0, -0.2], shinR: [-1.8, 0, 0] }, { chest: [-0.3, 0, 0], armL: [0.2, 0, 2.4], armR: [0.2, 0, -2.4], legL: [0.2, 0, 0.9], legR: [0.2, 0, -0.9] }, { armL: [0.5, 0, 1.5], armR: [2.9, 0, -0.3], legL: [0.1, 0, 0.1], legR: [0.9, 0, -0.2], shinR: [-1.7, 0, 0] }];
  // One introduction, w seconds before (minus) and after its bang: down, up through the air, down hard, and then the pose, held far too long.
  const JUMP = [-2.08, -1.22], TURNS = [1, 0, -1, 0, 2];
  function solo(i, w, st, big = 1) {
    const u = go(w, ...JUMP), p = { ...rig.track([[-2.42, READYP], [-2.14, CROUCH, 0.06], [-1.9, AIR[i], 0.42], [-1.14, { ...CROUCH, armL: [0.2, 0, 1.1], armR: [0.2, 0, -1.1] }, 0.14], [-0.72, st[1], 0.16], [-0.34, st[2], 9]], w) }, sh = hold(w, -0.3, 0.2, 1.6, 2.6), e = u * u * (3 - 2 * u);
    p.chest = [(p.chest?.[0] || 0) + 0.022 * sh * sin(w * 23), p.chest?.[1] || 0, p.chest?.[2] || 0]; for (const a of ['armL', 'armR']) p[a] = [(p[a]?.[0] || 0) + 0.028 * sh * sin(w * 21 + (a === 'armL' ? 1 : 0)), 0, p[a]?.[2] || 0]; // it trembles with meaning
    return { pose: p, y: u > 0 && u < 1 ? 4 * u * (1 - u) * (i === 1 ? 62 : 48) * big : 0, yaw: TURNS[i] * tau * e, flip: i === 1 && u > 0 && u < 1 ? -tau * e : 0, floor: 0.6 };
  }
  function heroes(T) {
    if (T < 41.4 || (T > 128 && T < 999)) return [];
    if (T < ACT2) {
      const stop = rise(T, 45.7, 46.2), t1 = min(T, 46) - 41.4, z = 1240 - t1 * 82, d = t1 * 82, gx = lerp(214, -250, go(T, CROSS, CROSS + 10.4)), jolt = hold(T, 45.8, 46, 46.04, 46.7);
      return [0, 1, 2, 3, 4].map(i => {
        const w = walkOf(d + i * 7, { step: 64, lift: 13, sway: 5.5, bounce: 3.4, arms: 0.72, bend: 0.34, width: 4, twist: 0.22 }), look = rise(T, 47.2 + i * 0.22, 48 + i * 0.22), bar = i ? 0 : gest(T, 45.6, 45.95, 49.6, 51.4), hit = i === 1 || i === 2 ? hold(T, 45.95, 46.1, 46.16, 46.9) : 0, bow = hold(T, 50.4 + i * 0.3, 51.1 + i * 0.3, 52.2 + i * 0.3, 53 + i * 0.3) * (i ? 1 : 0.8);
        const p = mixP({ ...w, chest: [-0.12, w.chest[1] * 1.4, w.chest[2]], armL: [w.armL[0], 0, 0.34], armR: [w.armR[0], 0, -0.34] }, { ...READYP, ...STANDS, soleL: [8, 0, 0], soleR: [-8, 0, 0] }, stop);
        p.body = [0, -5 * jolt, -9 * jolt + 9 * hit]; p.chest = [p.chest[0] + 0.3 * jolt - 0.24 * hit + 0.42 * bow, p.chest[1] + 0.1 * clamp((gx - TX[i]) / 260, -1, 1) * look, p.chest[2]]; p.head = [0.12 * look + 0.2 * jolt + 0.16 * bow, clamp((gx - TX[i]) / 230, -1, 1) * look, 0];
        if (bar) { p.armL = [lerp(p.armL[0], 0.1, bar), 0, lerp(0.3, 1.56, bar)]; p.armR = [lerp(p.armR[0], 0.1, bar), 0, lerp(-0.3, -1.56, bar)]; p.foreL = p.foreR = [0.05, 0, 0]; } // the leader holds them all back, with both arms
        if (i === 3) p.toeR = [p.toeR[0] + 0.34 * max(0, sin(T * 5.4)) * hold(T, 48, 48.4, 53, 53.4), 0, 0]; if (i === 1) { const k = gest(T, 48.8, 49.4, 50, 50.4); p.armL = [lerp(p.armL[0], 0.5, k), 0, 0.3]; p.foreL = [lerp(0.24, 1.7, k), 0, -0.5 * k]; }
        return { i, x: TX[i] * 0.92, z: z + (i > 2 ? 60 : i ? 30 : 0), pose: p, beam: 0.4, settle: stop };
      });
    }
    return [0, 1, 2, 3, 4].map(i => {
      const b = BANGS[i], st = STANCE[i], last = T > B6 - 2.8, on = last ? 0 : [0, 1, 2, 3, 4].find(j => j !== i && T > BANGS[j] - 2.6 && T < BANGS[j] + 3), at = { i, x: TX[i], z: TZ + (i > 2 ? 40 : i ? 20 : 0), beam: hold(T, b - 0.4, b + 0.2, b + 1, b + 2) }; let q = { pose: READYP };
      if (last) q = solo(i, T - B6 - 0.04 * i, st, 0.8); else if (T > b - 2.6 && T < b + 5.2) { q = solo(i, T - b, st); if (T > b + 4) q.pose = mixP(q.pose, READYP, rise(T, b + 4, b + 5)); }
      else if (on !== undefined) { const c1 = BANGS[on], k = gest(T, c1 - 1.3 + 0.06 * i, c1 - 0.8 + 0.06 * i, c1 + 2.2, c1 + 2.9), d = TX[on] > TX[i] ? 1 : -1, s = d > 0 ? 'L' : 'R'; const p = mixP(READYP, { ...READYP, body: [0, -13, 0], chest: [0.12, -0.3 * d, 0], head: [-0.08, -0.62 * d, 0], ['arm' + s]: [0.7, 0, 1.25 * d], ['fore' + s]: [0.1, 0, 0], ['arm' + (d > 0 ? 'R' : 'L')]: [0.2, 0, -0.5 * d], ['fore' + (d > 0 ? 'R' : 'L')]: [1.7, 0, 0.7 * d] }, k); q = { pose: p }; } // the others present whoever's turn it is
      if (last && T > B6 + 1.6) { const h = rise(T, B6 + 1.6, B6 + 3) * sin(T * 4.6); q.pose = { ...q.pose, chest: [(q.pose.chest?.[0] || 0) + 0.075 * h, q.pose.chest?.[1] || 0, q.pose.chest?.[2] || 0] }; } // out of breath, and not letting go of the pose
      return { ...at, ...q };
    });
  }

  // ---- The robot. ----
  const LR = lazy(() => lamps({ sun: { dir: norm([-0.62, 0.5, -0.6]), col: '#ffe2cc', power: 1.08 }, amb: 0.4, sky: '#9a94c0', ground: '#6a4a50', rim: '#ff7a5a', env: 0.7, haze: ['#4a2438', 2600, 9000, 0.6] }));
  const ST = { legL: [0, 0, 0.1], legR: [0, 0, -0.1], footL: [0, 0, -0.1], footR: [0, 0, 0.1] };
  const HERO = { ...ST, chest: [0.06, 0, 0], armL: [0.1, 0, 0.5], foreL: [0.5, 0, -0.3], armR: [2.5, 0, -0.42], foreR: [0.2, 0, 0.1], legL: [0, 0, 0.17], legR: [0, 0, -0.17], footL: [0, 0, -0.17], footR: [0, 0, 0.17], head: [0.1, 0, 0] };
  const SQUAT = { legL: [1.98, 0, 0.34], legR: [1.98, 0, -0.34], shinL: [-2.02, 0, 0], shinR: [-2.02, 0, 0], footL: [0.04, 0, -0.3], footR: [0.04, 0, 0.3], chest: [-0.3, 0, 0], armL: [0.72, 0, 0.3], armR: [0.72, 0, -0.3], foreL: [0.9, 0, -0.5], foreR: [0.9, 0, 0.5], head: [0.1, 0, 0] };
  const REST = { ...ST, armL: [0.05, 0, 0.16], armR: [0.05, 0, -0.16], foreL: [0.2, 0, 0], foreR: [0.2, 0, 0] };
  function robotPose(T) {
    const G = { x: 0, y: 0, z: RG[2], yaw: 0, scale: RS };
    if (T < ARM - 0.6) return [G, REST];
    if (T < CHEST) return [G, rig.track([[ARM - 0.6, REST], [ARM, { ...REST, armL: [0.9, 0, 0.7], armR: [0.9, 0, -0.7], foreL: [0.9, 0, -0.2], foreR: [0.9, 0, 0.2] }, 2.4], [ARM + 3.4, { ...REST, armL: [0.4, 0, 0.9], armR: [0.4, 0, -0.9], foreL: [1.3, 0, 0], foreR: [1.3, 0, 0], chest: [0.08, 0, 0] }, 3]], T)];
    if (T < FIN) return [G, rig.track([[CHEST, { ...REST, armL: [0.4, 0, 0.9], armR: [0.4, 0, -0.9], foreL: [1.3, 0, 0], foreR: [1.3, 0, 0], chest: [0.08, 0, 0] }], [CHEST + 0.5, { ...REST, armL: [0.3, 0, 1.3], armR: [0.3, 0, -1.3], foreL: [0.2, 0, 0], foreR: [0.2, 0, 0], chest: [0.12, 0, 0], head: [0.1, 0, 0] }, 0.9], [HAT - 0.5, { ...REST, armR: [2.7, 0, -0.5], foreR: [0.2, 0, 0], armL: [0.1, 0, 0.5], head: [0.4, -0.3, 0] }, 0.9], [HAT + 1.4, { ...REST, armR: [0.1, 0, -0.62], foreR: [0.9, 0, 0.7], armL: [0.1, 0, 0.4], foreL: [0.5, 0, -0.4] }, 1], [FIN - 1.6, REST, 0.4], [FIN - 0.8, { ...REST, armL: [1.5, 0, 0.2], armR: [1.5, 0, -0.2], foreL: [1.3, 0, -0.6], foreR: [1.3, 0, 0.6] }, 0.3], [FIN, HERO, 9]], T)];
    if (T < 209) { const W1 = { ...REST, legL: [0.3, 0, 0.24], shinL: [-0.3, 0, 0], legR: [-0.3, 0, -0.24], shinR: [-0.1, 0, 0], chest: [0.02, -0.5, 0], armR: [-0.6, 0, -0.5], foreR: [2.1, 0, 0], armL: [1.4, 0, 0.1], foreL: [0.3, 0, 0], head: [0, 0.4, 0] }, H = { ...W1, chest: [-0.06, 0.4, 0], armR: [1.56, 0, 0.05], foreR: [0.02, 0, 0], armL: [0.2, 0, 0.5], foreL: [1.6, 0, 0], head: [0, -0.3, 0] }; return [G, mixP(mixP(mixP(HERO, W1, rise(T, 197.6, 200)), H, rise(T, 200.7, SHOOT)), REST, rise(T, 206, 207.6))]; }
    if (T < 214.4) { return [{ ...G, yaw: 0 }, rig.track([[209, REST, 0.8], [BANG - 0.8, { ...REST, armL: [0.8, 0, 1.0], foreL: [1.4, 0, 0], armR: [0.8, 0, -1.0], foreR: [1.4, 0, 0] }, 0.2], [BANG, HERO, 9]], T)]; }
    if (T < 218) return [G, HERO];
    if (T < 226) { const d = rise(T, 218, 219.8), u = rise(T, 222.8, 224.6), t1 = rise(T, 220.2, TICKET) * (1 - u), low = { ...SQUAT, chest: [-0.72, 0.1, 0], head: [-0.1, 0.12, 0], armR: [lerp(0.8, 1.34, t1), 0, -0.02], foreR: [lerp(1.2, 0.1, t1), 0, 0.1] }, read = { ...REST, chest: [-0.06, 0, 0], head: [-0.34, 0.1, 0], armR: [0.95, 0, -0.12], foreR: [1.5, 0, 0.36] }; return [G, mixP(mixP(HERO, low, d), read, u)]; }
    if (T < PARK) { const g = rise(T, 226.2, 227.2), l = rise(T, 227.4, 229), o = rise(T, LOCK + 0.5, LOCK + 1.5), read = { ...REST, chest: [-0.06, 0, 0], head: [-0.34, 0.1, 0], armR: [0.95, 0, -0.12], foreR: [1.5, 0, 0.36] }, grab = { ...REST, armR: [-0.1, 0, -0.4], foreR: [0.9, 0, 0.6], armL: [0.2, 0, 0.2], foreL: [0.4, 0, 0], head: [-0.2, 0, 0] }, put = { ...REST, armL: [2.45, 0, 0.72], armR: [2.45, 0, -0.72], foreL: [1.25, 0, -0.95], foreR: [1.25, 0, 0.95], head: [-0.05 - 0.12 * thud(T, LOCK, 0.5), 0, 0] }; return [G, mixP(mixP(mixP(read, grab, g), put, l), REST, o)]; }
    return [G, mixP(REST, SQUAT, rise(T, PARK, PARK + 2.2))];
  }
  // A car's way to its place: it drives in along the ground (the shoes) or comes down out of the storm.
  function carFly(i, T, end) {
    const t0 = [CHEST - 4.4, ARM - 3, ARM - 2.4, TOE - 2.6, TOE - 2][i], t1 = [CHEST, ARM, ARM + 0.9, TOE, TOE + 0.6][i], u = go(T, t0, t1); if (T < t0) return null; if (u >= 1) return end;
    if (i > 2) { const d = i === 3 ? 1 : -1, e = 1 - (1 - u) ** 2, x = end.at[0] + d * 1500 * (1 - e), z = end.at[2] - 1100 * (1 - e) * (1 - e); return { at: [x, 0, z], R: turn(0, d * lerp(-1.1, 0, rise(u, 0.5, 1)) + 0, 0), scale: end.scale }; }
    const from = i ? [i === 1 ? 2400 : -2400, 2600, RG[2] - 600] : [0, 60, 300], k = u * u * (3 - 2 * u), h = i ? 0 : 1, p = add(mid(from, end.at, k), [0, h * 900 * sin(k * PI), h * -500 * sin(k * PI)]); return { at: p, R: mul(mixR(turn(i ? 0.5 : 0, i ? (i === 1 ? -1.2 : 1.2) : PI, 0), end.R, rise(u, 0.6, 1)), turn(0, 0, i ? 3 * tau * (1 - k) * 0.34 : 0)), scale: end.scale };
  }
  const helmAt = (T, J) => { const hip = hipAt(J), head = headAt(J), G = rig16(), hand = s => at3(J['hand' + s].at, J['hand' + s].R, J['hand' + s].scale, [0, -20, -4]);
    if (T < HAT - 2.2) return null; const h0 = add(hand('R'), [0, 40, 0]);
    if (T < HAT) { const u = go(T, HAT - 2.2, HAT), e = u * u; return { at: add(h0, [500 * (1 - u), 4200 * (1 - e), -300 * (1 - u)]), R: turn((1 - u) * 9, (1 - u) * 4, 0), scale: RS }; }
    if (T < HAT + 2.6) { const u = rise(T, HAT + 1.2, HAT + 2.4); return { at: mid(h0, hip.at, u), R: mixR(turn(0, 0, 0), hip.R, u), scale: RS }; }
    if (T < 227.2) return hip; if (T < LOCK) { const a = mid(hand('L'), hand('R'), 0.5), u = rise(T, 227.2, 228.4), v = rise(T, 228.5, LOCK); return { at: mid(mid(hip.at, add(head.at, [0, 260, -70]), u), head.at, v), R: mixR(hip.R, head.R, u), scale: RS }; } void G; return head; };
  // The fist goes off on its own: over the roofs, into a stomach that has been waiting for it.
  const SHOOT = 201.2;
  function fist(items, c, P, T) {
    if (T <= SHOOT || T > POP + 1) return; const [G, pose] = robotPose(SHOOT), J = rig16().solve(G, pose), h = J.handR, d = dockAt(J, 2), u = go(T, SHOOT, POP), to = [-40, 1010, BZ + 800], back = T > POP ? T - POP : 0, off = add(mid([0, 0, 0], sub(to, h.at), u * (0.5 + 0.5 * u)), [0, 260 * sin(u * PI) - 700 * back * back, 420 * back]), B = beams(LG, P.pos), R1 = turn(0, 0, 0);
    items.push({ d: P.view(add(h.at, off))[2], draw: () => { for (let i = 1; i < 9; i++) { const v = u - i * 0.035; if (v < 0) break; const p = P.proj(add(add(h.at, mid([0, 0, 0], sub(to, h.at), v * (0.5 + 0.5 * v))), [0, 260 * sin(v * PI), 0])); if (p) billow(c, puffsDay()[i % puffsDay().length], p[0], p[1], (60 + 22 * i) * P.f / p[2], 0.6 * (1 - i / 9) * (1 - unit(back * 2)), i); } paint([...faces(c, P, rig16().bones.handR, { at: add(h.at, off), R: mul(R1, h.R), scale: h.scale }, B, { look: look17() }), ...faces(c, P, carM[2](), { at: add(d.at, off), R: d.R, scale: d.scale }, B)]); } });
  }
  const worn = [0, 1, 2].map(i => lazy(() => over(carM[i](), 26))); // once it is on, a car wins over the arm or the chest under it
  function robotItems(items, c, P, T) {
    if (T < TOE - 2.7) return; const [G, pose] = robotPose(T), J = rig16().solve(G, pose), st = stormOf(T), L = T < 218 ? LR() : LG, B = beams(L, P.pos), f = [], on = T > PARK + 2.6 ? 1 - rise(T, PARK + 2.6, PARK + 3.2) : 1, look = on > 0.5 && T > FIN - 1.4 ? look17() : dim17();
    const drop = (b) => { const legs = /^(hips|leg|shin|foot)/.test(b), t0 = legs ? LEG : TOR; const u = go(T, t0 - 2.2, t0); return T < t0 - 2.2 ? null : (1 - u) ** 2 * (legs ? 6000 : 3600) + 14 * thud(T, t0, 0.5); };
    for (const b in rig16().bones) { const y = drop(b); if (y === null || b.startsWith('foot') || (b === 'handR' && T > SHOOT && T < 206)) continue; f.push(...faces(c, P, rig16().bones[b], { at: add(J[b].at, [0, y, 0]), R: J[b].R, scale: J[b].scale }, B, { look })); }
    for (let i = 0; i < 5; i++) { const q = i === 2 && T > SHOOT && T < 206 ? null : carFly(i, T, dockAt(J, i)); if (q) f.push(...faces(c, P, i < 3 && T > CHEST ? worn[i]() : carM[i](), q, B)); }
    const h = helmAt(T, J); if (h) f.push(...faces(c, P, shell(), h, B, { look: look17() }));
    items.push({ d: P.view([G.x, 1000, G.z])[2], draw: () => { paint(f);
      if (T >= TICKET - 0.2 && T < 227) { const a = at3(J.handR.at, J.handR.R, J.handR.scale, [4, -34, -14]), w = add(handOf(jointsOf(live(warden, min(T, TICKET), 7)), 'R'), [0, 12, 0]), u = rise(T, TICKET - 0.2, TICKET + 0.7), g = lerp(1, 5, rise(T, TICKET + 0.2, 223.6)) * (1 - rise(T, 226.4, 227)); ticket(c, P, mid(w, a, u), max(0.01, g), norm(mid([1, 0, 0], app(J.handR.R, [1, 0, 0]), u))); }
      const e1 = hold(T, FIN - 1.4, FIN - 0.4, PARK + 2.6, PARK + 3.2) * (T > LOCK - 0.6 && T < LOCK ? 1 : 1); if (e1 > 0.01) for (const s of sides) { const e = P.proj(at3(J.head.at, J.head.R, RS, [s * 11.6, 39, -20])); if (e && dot(app(J.head.R, [0, 0, -1]), sub(P.pos, J.head.at)) > 0) lay(c, () => glow(c, e[0], e[1], 34 * RS * P.f / e[2], '#ffe08a', 0.5 * e1 * (1 - 0.75 * rise(T, LOCK - 1.6, LOCK - 0.3)))); }
      for (const [i, t1] of [[1, ARM], [2, ARM + 0.9], [0, CHEST], [3, TOE], [4, TOE + 0.6]]) clampSparks(c, P, dockAt(J, i).at, T - t1, i); if (T > LOCK) clampSparks(c, P, headAt(J).at, (T - LOCK) * 1.4, 7);
    } });
    if (T > LEG - 0.2) for (const s of ['L', 'R']) { const p = J['foot' + s].at; flat(c, P, list(14, i => [p[0] + 260 * cos(i / 14 * tau), 1.4, p[2] - 40 + 300 * sin(i / 14 * tau)]), rgba('#1c1428', 0.34)); }
    for (const [t, x] of [[TOE, 180], [TOE + 0.6, -180], [LEG, 0]]) dust(c, P, [x, 0, RG[2] - 60], T - t, 16, t === LEG ? 420 : 240);
  }
  const clampSparks = (c, P, at, u, s) => { if (u <= 0 || u > 1.5) return; lay(c, () => { for (let i = 0; i < (LITE ? 14 : 26); i++) { const a = noise(i * 3 + s) * tau, v = 500 + 700 * noise(i * 5 + s), p = add(at, [cos(a) * v * u, sin(a) * v * u - 700 * u * u, -160 * noise(i) * u - 120]), q = P.proj(p), z = P.proj(add(p, [-cos(a) * 60, -sin(a) * 60 + 80 * u, 0])); if (q && z) line(c, [[z[0], z[1]], [q[0], q[1]]], rgba('#ffd890', 0.9 * (1 - u / 1.5)), max(1, 9 * P.f / q[2])); } }); };
  const dust = (c, P, p, u, n = 14, r0 = 60) => { if (u <= 0 || u > 1.8) return; for (let i = 0; i < n; i++) { const a = i / n * tau, q = P.proj([p[0] + cos(a) * r0 * (0.4 + u), p[1] + r0 * 0.24 * u * (0.4 + noise(i)), p[2] + sin(a) * r0 * 0.6 * (0.4 + u)]); if (q) disc(c, q[0], q[1], r0 * (0.2 + 0.56 * u) * (0.6 + 0.6 * noise(i * 3)) * P.f / q[2], rgba('#cdb8a4', 0.26 * (1 - u / 1.8) * unit(u * 7))); } };

  // ---- Cameras: [from, [t, [camera, target, f]] ..., how far the picture sits lower on a tall screen]. ----
  const MOVE = (...k) => route(k.map(([t, a, b, f]) => [t, [...a, ...b, f]]));
  const hx = i => TX[i], hz = i => TZ + (i > 2 ? 40 : i ? 20 : 0);
  const intro = (i, t0, s) => [t0, MOVE([t0, [hx(i) + s * 84, 36, hz(i) - 190], [hx(i), 112, hz(i)], 820], [BANGS[i] - 0.3, [hx(i) + s * 40, 32, hz(i) - 206], [hx(i), 116, hz(i)], 820], [BANGS[i] + 2.4, [hx(i) - s * 6, 26, hz(i) - 262], [hx(i), 150, hz(i)], 700]), 130];
  const SHOTS = [
    [0, MOVE([0, [170, 140, -700], [286, 148, -330], 900], [4.4, [172, 140, -716], [282, 146, -330], 900], [9.2, [40, 152, -840], [10, 176, 200], 800]), 230],
    [9.2, MOVE([9.2, [-292, 86, -96], [-338, 78, 60], 900], [12.2, [-300, 88, -72], [-339, 80, 60], 900]), 40],
    [12.2, MOVE([12.2, [300, 104, 250], [345, 106, 440], 860], [15.2, [306, 106, 262], [345, 108, 440], 900]), 40],
    [15.2, MOVE([15.2, [-190, 118, -560], [-398, 116, -300], 860], [18.6, [-214, 118, -540], [-398, 118, -300], 860]), 40],
    [18.6, MOVE([18.6, [58, 13, -232], [122, 27, -88], 900], [22.1, [64, 11, -212], [120, 24, -92], 960]), 330],
    [22.1, MOVE([22.1, [84, 11, -186], [122, 13, -96], 1450], [23.8, [85, 11, -182], [122, 13, -96], 1500]), 260],
    [23.8, MOVE([23.8, [-60, 96, -300], [84, 112, 20], 820], [28.8, [-40, 98, -310], [84, 118, 20], 860]), 190],
    [28.8, MOVE([28.8, [232, 160, -84], [305, 158, -52], 2100], [31.8, [236, 160, -83], [305, 158, -52], 2300]), 0],
    [31.8, MOVE([31.8, [300, 156, -470], [320, 152, -330], 900], [35.4, [306, 166, -480], [322, 176, -328], 860]), 40],
    [35.4, MOVE([35.4, [70, 120, -470], [372, 118, 20], 860], [38, [90, 124, -430], [376, 122, 40], 900]), 120],
    [38, MOVE([38, [40, 170, -230], [-380, 250, 240], 760], [40.3, [10, 180, -210], [-380, 256, 240], 780]), 80],
    [40.3, MOVE([40.3, [30, 250, -760], [10, 170, 100], 860], [42, [20, 240, -700], [6, 176, 160], 860]), 220],
    [42, MOVE([42, [0, 50, -60], [0, 108, 1000], 2700], [46.6, [0, 50, -40], [0, 104, 1000], 2300]), 260],
    [46.6, MOVE([46.6, [-120, 104, 300], [70, 100, 700], 780], [51.4, [-150, 104, 330], [-40, 100, 700], 820]), 230],
    [51.4, MOVE([51.4, [-300, 150, 560], [40, 146, 880], 880], [ACT2, [-300, 150, 560], [0, 146, 880], 900]), 200],
    [ACT2, MOVE([ACT2, [70, 150, -330], [10, 116, 240], 760], [59.6, [56, 146, -300], [10, 122, 240], 780]), 200],
    intro(0, 59.6, 1),
    [64.8, MOVE([64.8, [110, 100, -196], [340, 104, -172], 820], [69.4, [176, 100, -186], [340, 106, -170], 900]), 40],
    intro(1, 69.4, -1),
    [73.9, MOVE([73.9, [-246, 122, -480], [-404, 116, -300], 860], [78.8, [-250, 122, -470], [-402, 114, -300], 900]), 40],
    [78.8, MOVE([78.8, [-104, 96, 210], [-88, 106, -70], 860], [83.2, [-100, 98, 196], [-84, 112, -70], 900]), 190],
    intro(2, 83.2, 1),
    [87.4, MOVE([87.4, [300, 108, 250], [343, 106, 440], 860], [92.4, [306, 108, 270], [345, 106, 440], 900]), 40],
    intro(3, 92.4, -1),
    [96.6, MOVE([96.6, [-300, 92, -110], [-339, 84, 60], 900], [101.4, [-306, 92, -90], [-339, 74, 80], 900]), 40],
    [101.4, MOVE([101.4, [-130, 300, 40], [-330, 402, 350], 760], [106.4, [-60, 296, -20], [-240, 406, 350], 700]), 60],
    intro(4, 106.4, 1),
    [110.8, MOVE([110.8, [-20, 330, -60], [-190, 406, 350], 680], [115, [-120, 340, 60], [-320, 404, 350], 760]), 60],
    [115, MOVE([115, [0, 30, 60], [0, 150, 340], 640], [116.8, [0, 44, 74], [0, 170, 340], 620], [118.6, [10, 300, -90], [0, 190, 340], 640], [121.4, [30, 250, -700], [0, 200, 340], 800]), 150],
    [121.4, MOVE([121.4, [-20, 104, -760], [-250, 96, -540], 780], [126, [-30, 106, -770], [-250, 104, -540], 780]), 220],
    [126, MOVE([126, [-60, 118, -1190], [-24, 100, -1620], 800], [129.4, [-60, 116, -1190], [-24, 130, -1640], 800], [132, [-70, 110, -1160], [-10, 330, -1900], 760], [135.6, [-80, 96, -1040], [0, 1000, BZ], 640], [ACT3, [-80, 96, -1020], [0, 1080, BZ], 640]), 230],
    [ACT3, MOVE([ACT3, [60, 46, 1120], [0, 260, 2560], 700], [TOE + 0.8, [60, 44, 1120], [0, 200, 2560], 700], [LEG, [60, 40, 1080], [0, 560, 2560], 640], [146.6, [40, 40, 1060], [0, 700, 2560], 600]), 290],
    [146.6, MOVE([146.6, [60, 120, -900], [0, 860, BZ], 760], [150.4, [50, 124, -920], [0, 900, BZ], 800]), 220],
    [150.4, MOVE([150.4, [-1250, 900, 1100], [0, 1500, 2560], 760], [154, [-1000, 1050, 1000], [0, 1400, 2560], 800], [156.8, [1000, 1120, 960], [0, 1300, 2560], 760]), 40],
    [156.8, MOVE([156.8, [-330, 1300, -900], [-30, 1190, BZ], 1000], [161, [-300, 1290, -950], [-30, 1190, BZ], 1060]), 40],
    [161, MOVE([161, [260, 120, 700], [0, 900, 2560], 560], [CHEST, [200, 860, 1000], [0, 1500, 2560], 760], [HAT - 0.6, [-560, 980, 700], [-160, 1880, 2560], 700], [HAT + 0.8, [-600, 1200, 800], [-260, 2100, 2560], 800], [168.4, [-820, 900, 1200], [-260, 1080, 2560], 900]), 20],
    [168.4, MOVE([168.4, [220, 1420, -1080], [-20, 1400, BZ], 1000], [173, [190, 1420, -1130], [-20, 1410, BZ], 1060]), 30],
    [173, MOVE([173, [-6900, 900, 0], [0, 900, 0], 930], [177.4, [-6600, 900, 0], [0, 900, 0], 930]), 380],
    [177.4, MOVE([177.4, [330, 60, 1640], [0, 900, 2560], 400], [181, [0, 50, 1590], [0, 1010, 2560], 400], [184.4, [-330, 60, 1640], [0, 1000, 2560], 420]), 250],
    [184.4, MOVE([184.4, [200, 1400, -1420], [0, 1560, BZ], 1000], [189, [170, 1390, -1480], [0, 1560, BZ], 1040]), 0],
    [189, MOVE([189, [-90, 130, -820], [60, 860, BZ], 740], [197, [-60, 126, -860], [60, 900, BZ], 760]), 220],
    [197, MOVE([197, [-300, 700, 900], [0, 1200, 2560], 700], [201, [-240, 740, 800], [0, 1260, 2560], 740], [201.7, [-240, 740, 800], [0, 1260, 2400], 740]), 60],
    [201.7, MOVE([201.7, [-2700, 1000, -1500], [0, 900, -2000], 900], [203.4, [-2700, 1200, -1400], [0, 1300, -2000], 860]), 250],
    [203.4, MOVE([203.4, [40, 120, -760], [0, 700, 260], 640], [206.6, [40, 120, -760], [0, 560, 260], 640], [LAND, [30, 110, -520], [-40, 130, 40], 700], [210.2, [30, 110, -500], [-60, 110, 20], 720]), 150],
    [210.2, MOVE([210.2, [120, 60, 1180], [0, 900, 2560], 640], [214.6, [60, 50, 1000], [0, 980, 2560], 640]), 250],
    [214.6, MOVE([214.6, [84, 166, 1586], [121, 163, 1500], 1500], [215.9, [88, 166, 1584], [121, 164, 1500], 1700]), 0],
    [215.9, MOVE([215.9, [-1250, 700, 1500], [-250, 1040, 2560], 1250], [218, [-1150, 720, 1560], [-262, 1020, 2560], 1350]), 0],
    [218, MOVE([218, [-560, 120, 1330], [-120, 420, 2300], 640], [220.4, [-540, 130, 1400], [-190, 330, 2200], 700], [222.8, [-520, 140, 1420], [-190, 330, 2200], 720]), 120, 0.62],
    [222.8, MOVE([222.8, [-420, 1300, 1200], [-40, 1560, 2560], 760], [226.6, [-380, 1360, 1200], [-60, 1600, 2560], 800], [228, [-240, 1640, 1100], [0, 1900, 2560], 940], [LOCK + 0.1, [-140, 1860, 1240], [0, 2010, 2560], 1500], [PARK - 1.4, [-80, 1880, 1240], [0, 2000, 2560], 1560], [PARK, [-60, 1860, 1240], [0, 1960, 2560], 1500]), 0],
    [PARK, MOVE([PARK, [40, 420, -420], [0, 560, 2560], 760], [238, [60, 260, -640], [0, 330, 1500], 760]), 190],
    [238, MOVE([238, [-20, 60, -400], [110, 50, -70], 900], [241.6, [36, 34, -320], [118, 50, -76], 960]), 220],
    [241.6, MOVE([241.6, [84, 11, -186], [122, 13, -96], 1300], [242.1, [84, 11, -186], [124, 13, -96], 1300], [243.4, [90, 11, -186], [152, 13, -96], 1200]), 260],
    [243.4, MOVE([243.4, [40, 60, -360], [110, 70, -60], 900], [244.4, [38, 80, -390], [106, 90, -20], 880], [END - 1.2, [10, 330, -760], [40, 230, 500], 820], [END, [10, 334, -768], [40, 230, 500], 820]), 220]
  ];
  let last1 = '';
  function shotIn(SH, T, X, Y, end) {
    let s = SH[0]; for (const q of SH) if (T >= q[0]) s = q; const tall = Y >= X, view1 = t => { const v = s[1](t); return aim(v.slice(0, 3), v.slice(3, 6), 0, { f: v[6] * (tall ? 1 : s[3] || 0.8) }); }, P = view1(T), id = SH.length + ':' + s[0] + ':' + tall; if (last1 !== id) { last1 = id; const n = SH[SH.indexOf(s) + 1]?.[0] ?? end; ends = [0, 0.25, 0.5, 0.75, 1].map(u => view1(lerp(s[0], n - 0.01, u))); } P.sy = tall ? s[2] || 0 : 0; P.cut = s[0]; return P;
  }
  const shotAt = (T, X, Y) => shotIn(SHOTS, T, X, Y, END);
  function keyAt(T, P, from) {
    const top = 114, u = rise(T, 0.7, 3.4), v = rise(T, 3.7, 4.6), a = add(POST, [0, lerp(top + 30, top - 246 * KS, v), 0]), t1 = rise(T, TK - 0.5, TK) - rise(T, GREEN - 0.5, GREEN), R1 = turn(0, lerp(0.72, -0.24, t1), 0), k = { at: a, R: R1, s: KS, cut: max(0, (top - a[1] + KERB) / KS) };
    if (u >= 1 || !from) return k; const f = from, d = P.f * 240 * KS / f.w, w = P.pos, cy = cos(P.yaw), sy = sin(P.yaw), x = f.x / P.f * d, y = -(f.y - (P.sy || 0)) / P.f * d, c0 = [w[0] + x * cy + d * sy, w[1] + y, w[2] - x * sy + d * cy], face1 = turn(0, P.yaw, 0);
    return { at: mid(add(c0, [0, -272 * KS, 0]), a, u), R: mixR(face1, R1, u), s: KS, cut: 0 };
  }
  // The alert's light turns slowly: a lamp's beam that goes round over the fronts, one turn in three seconds.
  function alertLight(c, P, T) { const k = red(T) * (T < 56 ? 1 : T < 126 ? 0.5 : 0.35); if (k < 0.02) return; const at = add(POST, [19, 206, 8]), a = T * 2.1; lay(c, () => { spot(c, P, at, 190, '#ff4a34', 0.55 * k); for (const d of [0, PI]) { const q = [at, add(at, [cos(a + d) * 560, 60, sin(a + d) * 560]), add(at, [cos(a + d + 0.3) * 560, -50, sin(a + d + 0.3) * 560])].map(P.proj); if (q.some(v => !v || v[2] < 40)) continue; const kb = k * unit((min(...q.map(v => v[2])) - 60) / 300), g = c.createRadialGradient(q[0][0], q[0][1], 0, q[0][0], q[0][1], 560 * P.f / q[0][2]); g.addColorStop(0, rgba('#ff5a3c', 0.34 * kb)); g.addColorStop(1, rgba('#ff5a3c', 0)); poly(c, q.map(v => [v[0], v[1]]), g); } }); }

  // In the poses above, forward is plus for the whole body; the rig counts hips, chest and head the other way round.
  const lean = q => { if (!q || !q.pose) return q; const p = { ...q.pose }; for (const b of ['hips', 'chest', 'head', 'tilt']) if (p[b]) p[b] = [-p[b][0], p[b][1], p[b][2]]; return { ...q, pose: p }; };
  // What someone (f) does at T, with a body that follows: the kit's loose() on the pose of the last moments of this shot.
  const TAPS = LITE ? { n: 9, dt: 0.085 } : { n: 15, dt: 0.05 }; let shot0 = 0;
  function live(f, T, seed, solve, o = {}) {
    const q = lean(f(T)); if (!q || q.free) return q; const big = (q.scale || 1) > 3 ? 2 : 1, F = solve || FOLK()[q.who].solve;
    const pose = rig.loose(F, t => t === T ? q.pose : (lean(f(t)) || q).pose || q.pose, T, { since: min(shot0, T), seed, sit: q.sit, sway: q.sway ?? 1, settle: q.settle ?? 0, ...TAPS, dt: TAPS.dt * big, ...o });
    if (q.flip) pose.hips = [(pose.hips?.[0] || 0) + q.flip, pose.hips?.[1] || 0, pose.hips?.[2] || 0]; return { ...q, pose };
  }

  // ---- One frame. ----
  function frameAt(b, c0, T, X, Y, o = {}) {
    const P = shotAt(T, X, Y), c = b, sh = P.sy || 0; seen = { x0: -X - 4, y0: -Y - sh - 4, x1: X + 4, y1: Y - sh + 4, px: seen.px }; c.save(); c.translate(0, sh);
    const st = st0(T), storm = stormOf(T), items = [], B = beams(L0, P.pos), BS = beams(LS, P.pos), low = P.pos[1] < 700, on = P.pos[2] < 1400 && P.pos[2] > -1560 && low;
    heavens(c, P, T, storm); for (const [t, x, s] of [[LEG - 0.9, -1500, 3], [TOR - 0.3, 1300, 9], [ARM + 1.2, -900, 14], [CHEST, 1700, 22], [FIN - 1.2, -1900, 31], [FIN + 2, 1500, 40], [174.4, -300, 9]]) lightning(c, P, T, t, x, s); ground(c, P, T, storm);
    for (const h of HOUSES()) items.push({ d: 9000 + abs(P.pos[2] - (h.z0 + h.z1) / 2), draw: () => house(c, P, h, T, st) });
    for (const [x, z, s] of TREES) { const v = P.view([x, 0, z]); if (v[2] > 60) items.push({ d: v[2], draw: () => paint(faces(c, P, treeM(), { at: [x, 0, z], scale: s }, B)) }); }
    POLES.forEach(([x, z]) => { const v = P.view([x, 0, z]); if (v[2] > 30) items.push({ d: v[2], draw: () => paint(faces(c, P, poleM(), { at: [x, KERB, z] }, x > 0 ? B : BS)) }); });
    // shades first, then whoever throws them
    shot0 = P.cut; const who = low ? [newsman, cleaner, gardener, boy, launderer, keeper, warden, granny].map((f, i) => live(f, T, i + 1)) : [], hs = low && heroes(T).length ? [0, 1, 2, 3, 4].map(i => live(t => heroes(t)[i], T, i + 11, TEAM()[i].solve, { ground: true, sway: 0.5 })) : [], q = live(bossAt, T, 9, BOSS().solve), bk = bikeAt(T);
    for (const w of who) if (w) shadeOf(c, P, FOLK()[w.who], w); for (const h of hs) shadeOf(c, P, TEAM()[h.i], h); if (!q.free) bossShade(c, P, q); if (low) flat(c, P, list(12, i => { const a = i / 12 * tau; return [bk.x + 34 * cos(a) + 8, 0.7, bk.z - 10 + 116 * sin(a)]; }), 'rgba(40,40,64,0.3)');
    for (const w of who) folk(items, c, P, T, w); for (const h of hs) hero(items, c, P, T, h);
    const base = q.after; boss(items, c, P, T, { ...q, after: (c1, P1, J) => { base?.(c1, P1, J); if (!q.free) kit1(c, P, T, q, J); if (q.soot) for (const [x, y, r] of [[-9, 18, 4], [12, 30, 5], [4, 6, 3.4], [-14, 32, 3]]) { const e = P.proj(at3(J.head.a, J.head.WY, J.head.s, [x, y, -21])); if (e && dot(app(J.head.WY, [0, 0, -1]), sub(P.pos, J.head.a)) > 0) disc(c, e[0], e[1], r * 1.12 * P.f / e[2], 'rgba(40,30,44,.4)'); } } }); chair(items, c, P, T, q);
    if (low) {
      bike(items, c, P, B, bk); bonsai(items, c, P, T); cards(items, c, P, T); laundry(items, c, P, T);
      const [bx, bz] = home.news; items.push({ d: P.view([bx + 10, 40, bz])[2] + 16, draw: () => paint(faces(c, P, benchM(), { at: [bx, KERB, bz] }, B)) }); items.push({ d: P.view([home.boy[0], 20, home.boy[1]])[2] + 6, draw: () => paint(faces(c, P, stoolM(), { at: [home.boy[0], KERB - 4, home.boy[1]] }, BS)) }); items.push({ d: P.view([-396, 10, -370])[2], draw: () => paint(faces(c, P, bucketM(), { at: [-396, KERB, -372] }, BS)) });
      if (T > 122.2 && T < 160) { const J = T < 122.9 ? bossJ(q) : null, u = rise(T, 122.2, 122.8); [[-262, -574], [-240, -604]].forEach(([x, z], i) => { const t = [x, 41 + (x < -RX ? KERB : 0), z], p = J ? mid(handOf(J, i ? 'R' : 'L'), t, u) : t; items.push({ d: P.view(p)[2] - 6, draw: () => paint(faces(c, P, bagM(), { at: p, scale: 0.9, turn: [0, lerp(q.yaw + (i ? 0.3 : -0.3), 0.6, u), 0.05 * sin(T * 1.3 + i) * (1 - u)] }, BS)) }); }); }
      if (T > 49.2 && T <= 50) { const J = bossJ(q), g = who.find(w => w.who === 'gran'), K = jointsOf(g), u = rise(T, 49.2, 50); for (const s of ['L', 'R']) { const p = mid(handOf(K, s), handOf(J, s), u); items.push({ d: P.view(p)[2] - 30, draw: () => paint(faces(c, P, bagM(), { at: p, scale: 0.88, turn: [0, lerp(g.yaw, q.yaw, u), 0] }, BS)) }); } }
      if (T >= 26.1) { const R1 = mul(turn(0, bk.yaw, 0), turn(0, 0, bk.lean || 0)), t = at3([bk.x, 0, bk.z], R1, 1, [-33, 132, -16]), R2 = mul(R1, turn(-0.3, 0.5, 0.35)); let p = { at: t, R: R2, scale: 1.05 }; if (T < 27.3) { const J = bossJ(q), H = J.head, h = at3(H.a, H.WY, H.s, [0, 15, -1]), u = rise(T, 26.1, 27.3); p = { at: add(mid(h, t, u), [0, 40 * sin(u * PI), -50 * sin(u * PI)]), R: mixR(H.WY, R2, u), scale: lerp(H.s * 0.98, 1.05, u) }; } items.push({ d: P.view(p.at)[2] - 24, draw: () => paint(faces(c, P, lidM(), p, B)) }); }
      items.push({ d: P.view([-FX + BAL.d, BAL.y, BAL.z])[2] - 4, draw: () => rail(c, P) });
      const r = red(T), g = green(T), lampC = mats.glow(tint(tint('#7a5a54', '#ff4030', r), '#58e08a', g)); items.push({ d: P.view([POST[0], 60, POST[2]])[2], draw: () => paint([...faces(c, P, postM(), { at: POST }, B), ...faces(c, P, lampM(), { at: add(POST, [19, 201, 8]) }, B, { look: { lamp: lampC } })]) });
      const kq = keyAt(T, P, o.from || (T < 3.4 ? { x: 0, y: -200, w: 300 } : null)), kd = P.view(add(kq.at, [0, 60, 0]))[2]; for (const f of keyFaces(c, P, kq, B)) items.push({ d: T < 3.6 ? min(kd, 60) : P.view([POST[0], 60, POST[2]])[2] - 2, draw: f.draw }); if (g > 0) items.push({ d: 10, draw: () => lay(c, () => spot(c, P, add(POST, [19, 210, 8]), 120, '#58e08a', 0.5 * g)) });
    }
    robotItems(items, c, P, T); fist(items, c, P, T);
    // the five bangs, the big one, the one for nobody
    BANGS.forEach((t, i) => boom(items, c, P, [hx(i), 0, hz(i) + 170], T - t, i, 330, T > [64.8, 73.9, 87.4, 96.6, 110.8][i] ? [1, 0.7, 0.3, 0.6, 0.8][i] : 1)); if (T > B6) for (let i = 0; i < 5; i++) boom(items, c, P, [TX[i] * 1.5, 0, TZ + 300], T - B6 - 0.12 * i, i, 380); if (T > BANG) for (const [x, s, d] of [[-900, 900, 0], [900, 900, 0.3], [0, 1100, 0.5]]) boom(items, c, P, [x, 0, RG[2] + 1500], (T - BANG - d) * 0.8, 5, s * 1.25);
    if (T > B3 + 2.1 && T < B3 + 5.2) items.push({ d: P.view([400, 70, 700])[2], draw: () => drift(c, P, [400, 90, 760], [-30, 10, -50], T - B3 - 2.1, 2, 12, 90) }); // it comes up behind him: his face is the shot
    paint(items); if (low) { wires(c, P); alertLight(c, P, T); }
    drift(c, P, [120, 60, 120], [60, 0, -110], T - B1 - 2.7, 0); drift(c, P, [-300, 60, 60], [-20, 0, -130], T - B2 - 2, 1, 16, 90);  drift(c, P, [-300, 60, 300], [-10, 0, -140], T - B4 - 2.1, 3); drift(c, P, [-100, 330, 620], [-40, 10, -130], T - B5 - 2.2, 4, 18, 110);
    if (q.free) airTrail(c, P, T); if (T > POP && T < POP + 1.3) { const u = T - POP, e = P.proj([0, 1000, BZ + 420]); if (e) for (let i = 0; i < 10; i++) { const a = i / 10 * tau, r = 760 * (1 - Math.exp(-u * 3)); billow(c, puffsDay()[i % puffsDay().length], e[0] + cos(a) * r * P.f / e[2], e[1] + sin(a) * r * 0.8 * P.f / e[2], (160 + 300 * u) * P.f / e[2], 0.7 * (1 - u / 1.3), a); } }
    dust(c, P, [-96, 0, -10], T - LAND, 16, 90); if (T > ACT2 && T < 122) BANGS.forEach((t, i) => { dust(c, P, [hx(i), 0, hz(i)], T - t - JUMP[1], 10, 34); dust(c, P, [hx(i), 0, hz(i)], T - B6 - JUMP[1] - 0.04 * i, 8, 34); });
    c.restore();
  }
  function airTrail(c, P, T) { const pics = puffsDay(); for (let i = 1; i < 16; i++) { const t = T - i * 0.05; if (t < POP) break; const p = P.proj(PATH(t)); if (p && p[2] > 100) billow(c, pics[i % pics.length], p[0], p[1], (30 + 14 * i) * lerp(4, 1, go(t, POP, LAND)) * P.f / p[2], 0.4 * (1 - i / 16), i); } }

  // ---- Their base: the workshop of the car company where the five of them work. The alert finds them ready, as it does every week. ----
  // A room 920 wide, its shutter at z = -700 (the street is behind it), its back wall at z = 860, lit by one lamp over the bench.
  const DOORZ = -700, BENCH = [0, 0, 60], LAMP = [0, 336, 40], BX = i => TX[i] * 0.94, BZ1 = i => 160 + (i > 2 ? 26 : i ? 10 : 0);
  const workM = lazy(() => { const st = mats.metal('#8a939c', { metal: 0.4 }), r = mats.paint('#b8392e'), dk = mats.metal('#454c56', { metal: 0.4 }); return join(...sides.map(s => join(move(block0(96, 78, 74, r, { bevel: 0 }), { at: [s * 150, 0, 0] }), ...[0, 1, 2].map(k => over(move(block0(84, 20, 1.4, dk, { bevel: 0 }), { at: [s * 150, 6 + k * 24, -37.8] }), 2)), ...[0, 1, 2].map(k => over(move(block0(30, 3, 3, st, { bevel: 0 }), { at: [s * 150, 18 + k * 24, -40] }), 4)))), move(block0(204, 6, 60, st, { bevel: 0 }), { at: [0, 22, 0] })); });
  const topM = lazy(() => { const dk = mats.metal('#454c56', { metal: 0.4 }); return join(move(block0(430, 9, 92, mats.matte('#a8763e'), { bevel: LITE ? 0 : 2 }), { at: [0, 78, 0] }), over(move(block0(30, 18, 26, dk, { bevel: LITE ? 0 : 2 }), { at: [176, 87, -20] }), 30), over(move(block0(12, 14, 34, dk, { bevel: 0 }), { at: [176, 103, -24] }), 34)); });
  const nutM = lazy(() => lathe0([[0, 0], [5, 0], [5, 4.4], [2.4, 4.4], [2.4, 1]], 6, mats.metal('#d4dade', { metal: 0.6 }))), wrenchM = lazy(() => { const m = mats.metal('#d4dade', { metal: 0.6 }); return join(rod([0, 12, 0], [0, -30, 0], 2.2, m, 5), move(block0(12, 9, 4, m, { bevel: 0 }), { at: [0, -40, 0] })); });
  const tyresM = lazy(() => join(...[0, 1, 2, 3].map(k => move(tube0(list(LITE ? 10 : 18, i => [31 * cos(i / (LITE ? 10 : 18) * tau), 0, 31 * sin(i / (LITE ? 10 : 18) * tau)]), 11, LITE ? 5 : 7, mats.plastic('#30323a'), { closed: true }), { at: [k % 2 * 3, 11 + k * 21, 0] }))));
  const liftM = lazy(() => { const y = mats.paint('#e0a92e'); return join(...sides.map(s => join(move(block0(20, 330, 26, y, { bevel: 0 }), { at: [s * 150, 0, 0] }), move(block0(96, 8, 14, mats.metal('#8a939c'), { bevel: 0 }), { at: [s * 98, 202, 0] }))), move(block0(320, 14, 22, y, { bevel: 0 }), { at: [0, 330, 0] })); });
  // The crane under the ceiling, an engine on its hook; the tyre rack on the right-hand wall.
  const craneM = lazy(() => { const y = mats.paint('#e0a92e'), dk = mats.plastic('#2a2c34'); return join(...list(16, i => move(block0(i % 2 ? 37 : 72, 26, 22, i % 2 ? dk : y, { bevel: 0 }), { at: [-420 + i * 54.5, 0, 0] })), move(block0(36, 26, 22, y, { bevel: 0 }), { at: [438, 0, 0] }), ...sides.map(s => move(block0(14, 40, 60, dk, { bevel: 0 }), { at: [s * 450, -8, 0] }))); });
  const engineM = lazy(() => { const st = mats.metal('#aab2ba', { metal: 0.5 }), dk = mats.metal('#565e6a', { metal: 0.4 }), rd = mats.paint('#c8402c'), n = LITE ? 8 : 14, wheel = (r, x, y, m) => over(move(lathe0([[r, 0], [r, 7], [r * 0.4, 9], [0, 9]], n, m), { at: [x, y, -40], turn: [-PI / 2, 0, 0] }), 8); return join(rod([0, 0, 0], [0, -56, 0], 2.4, dk, 5), ...sides.map(s => rod([0, -54, 0], [s * 30, -84, 0], 1.8, dk, 4)), move(block0(74, 46, 78, st, { bevel: LITE ? 0 : 3 }), { at: [0, -142, 0] }), move(block0(48, 22, 66, dk, { bevel: 0 }), { at: [0, -164, 0] }), ...sides.map(s => over(move(block0(32, 22, 80, rd, { bevel: LITE ? 0 : 3 }), { at: [s * 25, -106, 0], turn: [0, 0, s * -0.4] }), 5)), wheel(19, 0, -134, dk), wheel(10, -24, -108, st), wheel(10, 25, -112, st)); });
  const rackM = lazy(() => { const dk = mats.metal('#6a737c', { metal: 0.4 }), rub = mats.plastic('#30323a'), hub = mats.metal('#b8c0c6', { metal: 0.5 }), n = LITE ? 10 : 18; return join(...[-216, 0, 216].map(z => move(block0(40, 190, 7, dk, { bevel: 0 }), { at: [0, 0, z] })), ...[14, 104].map(y => move(block0(44, 6, 440, dk, { bevel: 0 }), { at: [0, y, 0] })), ...[0, 1].flatMap(j => [-1.5, -0.5, 0.5, 1.5].filter(k => j || k !== 0.5).flatMap(k => { const at = [-4, 57 + j * 90, k * 104 + (k > 0 ? 4 : -4)]; return [over(move(tube0(list(n, i => [0, 27 * cos(i / n * tau), 27 * sin(i / n * tau)]), 11, LITE ? 5 : 7, rub, { closed: true }), { at }), 4), over(move(lathe0([[17, 0], [15, 3], [0, 4]], LITE ? 8 : 14, hub), { at, turn: [0, 0, PI / 2] }), 5)]; }))); });
  // Over the shutter: the one safety record this company keeps.
  const signT = lazy(() => texture(760, 150, g => { g.fillStyle = '#e8b830'; g.fillRect(0, 0, 760, 150); g.fillStyle = '#22252e'; g.fillRect(10, 10, 740, 130); g.fillStyle = '#f4ecd8'; g.font = '900 52px Arial, sans-serif'; g.textAlign = 'center'; g.fillText('DAYS SINCE THE', 300, 66, 540); g.fillText('LAST EXPLOSION', 300, 122, 540); g.fillRect(610, 18, 122, 114); g.fillStyle = '#c8302a'; g.font = '900 116px Arial, sans-serif'; g.fillText('0', 671, 117); }));
  const SEGS = { a: [-9, 9, 40, 48], b: [3, 9, 0, 48], c: [3, 9, -48, 0], d: [-9, 9, -48, -40], e: [-9, -3, -48, 0], f: [-9, -3, 0, 48], g: [-9, 9, -4, 4], i: [-3, 3, -48, 48] }, NUMS = ['i', 'abged', 'abgcd', 'fgbc', 'afgcd'], MARKS = [[0, -120], [-80, -120], [80, -120], [-156, -120], [156, -120]];
  const beaconM = lazy(() => join(rod([0, 90, 0], [0, 22, 0], 3, mats.metal('#6a737c'), 5), lathe0([[17, 22], [17, 16], [0, 24]].reverse(), LITE ? 9 : 16, mats.metal('#6a737c')), lathe0([[0, -18], [12, -14], [15, 0], [15, 16]], LITE ? 9 : 16, 'lamp')));
  const standM = lazy(() => { const dk = mats.plastic('#24272f'), st = mats.metal('#6a737c'); return join(move(block0(236, 150, 14, dk, { bevel: LITE ? 0 : 3 }), { at: [0, 76, 10] }), rod([0, 80, 12], [0, 6, 12], 5, st, 6), move(block0(110, 6, 60, st, { bevel: 0 }), { at: [0, 0, 12] })); });
  // The evidence, looked at closer and closer. It does not get any worse.
  const proofT = lazy(() => [1, 2.1, 4.4].map((k, n) => texture(440, 270, g => {
    g.fillStyle = '#0e2430'; g.fillRect(0, 0, 440, 270); g.save(); g.translate(220, 150); g.scale(k, k); g.translate(-196, -196); g.fillStyle = '#3c5460'; g.fillRect(-200, 196, 900, 300); g.fillStyle = '#f4f0dc'; g.fillRect(150, 197, 46, 10); g.fillRect(150, 207, 46, 60);
    g.lineWidth = 17; g.strokeStyle = '#10151a'; g.beginPath(); g.arc(232, 128, 58, 0, tau); g.stroke(); g.lineWidth = 3; g.strokeStyle = '#9fc4cc'; g.beginPath(); g.arc(232, 128, 48, 0, tau); g.stroke(); for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(232, 128); g.lineTo(232 + 47 * cos(i / 9 * tau), 128 + 47 * sin(i / 9 * tau)); g.stroke(); } g.fillStyle = '#e8622c'; g.beginPath(); g.moveTo(236, 120); g.lineTo(330, 30); g.lineTo(346, 40); g.lineTo(246, 134); g.fill(); g.restore();
    const x0 = 220 - 0 * k, x1 = 220 + 13 * k + 8; g.strokeStyle = g.fillStyle = '#ff4a38'; g.lineWidth = 4; g.beginPath(); for (const x of [x0, x1]) { g.moveTo(x, 156); g.lineTo(x, 222); } g.moveTo(x0, 206); g.lineTo(x1, 206); g.stroke(); g.font = `900 ${[30, 44, 76][n]}px Arial, sans-serif`; g.textAlign = 'center'; g.fillText('3 cm', n === 2 ? 250 : (x0 + x1) / 2, n === 2 ? 92 : 248); g.strokeStyle = 'rgba(140,230,220,.5)'; g.lineWidth = 2; for (const [a, b, s, t] of [[14, 14, 1, 1], [426, 14, -1, 1], [14, 256, 1, -1], [426, 256, -1, -1]]) { g.beginPath(); g.moveTo(a, b + 26 * t); g.lineTo(a, b); g.lineTo(a + 26 * s, b); g.stroke(); } g.fillStyle = 'rgba(255,255,255,.035)'; for (let y = 0; y < 270; y += 6) g.fillRect(0, y, 440, 2);
  })));
  // a: where the red lamp looks; r: how red it is; day: how far the shutter is up; warm: the work lamp.
  const roomLamps = (r, a, day, warm) => lamps({ sun: { dir: norm([-0.3, 0.5, -0.8]), col: tint('#8ea6d8', '#ffe6bc', day), power: 0.34 + 0.7 * day }, amb: 0.47 + 0.05 * day, sky: '#7480a4', ground: '#40363c', rim: tint('#8aa0d0', '#ff6248', r * 0.8), env: 0.6, haze: ['#1a1c2a', 700, 2600, 0.6], points: [{ at: [0, 300, 60], col: '#ffdca4', power: 0.85 * warm, reach: 330 }, { at: LAMP, col: '#ff3a26', power: 0.34 * r, reach: 520 }, { at: LAMP, col: '#ff4a30', power: 1.5 * r, reach: 760, aim: [cos(a), -0.42, sin(a)], cone: 0.5, edge: 0.5 }] });
  function room(c, P, r, a, day, warm, shut) {
    const F = (pts, col) => flat(c, P, pts, col), W = 460, H = 420, zb = 860, k = 0.26 * r, wall = tint(tint('#4a536e', '#8a7a6c', day * 0.5), '#8a2c2c', k), fl = tint(tint('#525869', '#8c8274', day * 0.5), '#7a2826', k); c.fillStyle = '#161822'; c.fillRect(seen.x0, seen.y0, seen.x1 - seen.x0, seen.y1 - seen.y0);
    F([[-W, 0, DOORZ], [W, 0, DOORZ], [W, 0, zb], [-W, 0, zb]], fl); F([[-W, H, DOORZ], [W, H, DOORZ], [W, H, zb], [-W, H, zb]], deep(wall, 0.45)); for (const s of sides) F([[s * W, 0, DOORZ], [s * W, 0, zb], [s * W, H, zb], [s * W, H, DOORZ]], deep(wall, 0.12)); F([[-W, 0, zb], [W, 0, zb], [W, H, zb], [-W, H, zb]], wall); F([[-W, 0, DOORZ], [W, 0, DOORZ], [W, H, DOORZ], [-W, H, DOORZ]], deep(wall, 0.1));
    for (const z of [-520, -260, 0, 260, 520]) { F([[-W, H - 34, z], [W, H - 34, z], [W, H - 34, z + 26], [-W, H - 34, z + 26]], deep(wall, 0.3)); F([[-W, H - 34, z], [W, H - 34, z], [W, H, z], [-W, H, z]], deep(wall, 0.18)); F([[-W, H - 34, z + 26], [W, H - 34, z + 26], [W, H, z + 26], [-W, H, z + 26]], deep(wall, 0.18)); }
    for (const s of sides) for (const z of [-400, -130, 390]) F([[s * 170 - 7, H - 48, z], [s * 170 + 7, H - 48, z], [s * 170 + 7, H - 48, z + 120], [s * 170 - 7, H - 48, z + 120]], tint(wall, '#fff6dc', 0.18 + 0.72 * warm));
    const chk = (x0, x1, z, n) => { const d = (x1 - x0) / n; for (let i = 0; i < n; i++) for (const j of [0, 1]) if ((i + j) % 2) F([[x0 + i * d, 0.4, z + j * d], [x0 + (i + 1) * d, 0.4, z + j * d], [x0 + (i + 1) * d, 0.4, z + (j + 1) * d], [x0 + i * d, 0.4, z + (j + 1) * d]], tint('#e4e0d2', fl, 0.35)); }; chk(-460, 460, 300, 23); chk(-460, 460, -520, 23);
    for (const s of sides) for (const z of [-430, -60, 330]) F([[s * 220, 0.4, z], [s * 228, 0.4, z], [s * 228, 0.4, z + 250], [s * 220, 0.4, z + 250]], tint('#e8c23a', fl, 0.35));
    REDS.forEach((col, i) => { const x = -300 + i * 124, q = [[x, 30, zb - 1], [x + 104, 30, zb - 1], [x + 104, 270, zb - 1], [x, 270, zb - 1]]; F(q, tint(deep(col, 0.35), '#161822', 0.25 * (1 - day))); F([[x + 34, 200, zb - 2], [x + 70, 200, zb - 2], [x + 70, 236, zb - 2], [x + 34, 236, zb - 2]], tint('#f4f0e4', wall, 0.3)); for (const y of [244, 252]) F([[x + 20, y, zb - 2], [x + 84, y, zb - 2], [x + 84, y + 3, zb - 2], [x + 20, y + 3, zb - 2]], rgba(black, 0.4)); });
    for (const s of sides) { const X = s * (W - 1); F([[X, 150, -500], [X, 150, 260], [X, 330, 260], [X, 330, -500]], tint('#8a6a48', '#2c2a38', 0.42 - 0.3 * day)); for (let i = 0; i < 12; i++) { const z = -470 + i * 60, h = 44 + 60 * noise(i * 3 + s), w = 5 + 7 * noise(i * 7); F([[X - s, 310 - h, z], [X - s, 310 - h, z + w], [X - s, 310, z + w], [X - s, 310, z]], tint('#c4ccd2', '#2c2a38', 0.3 - 0.2 * day)); F([[X - s, 306, z - 8], [X - s, 306, z + w + 8], [X - s, 318, z + w + 8], [X - s, 318, z - 8]], tint(REDS[i % 5], '#2c2a38', 0.35 - 0.2 * day)); } }
    // Where each of them lands, painted like road letters, because they rehearse it. Nobody has ever landed on the 5.
    MARKS.forEach(([x], i) => { const col = tint(REDS[i], fl, 0.35); F([[x - 8, 0.5, -470], [x + 8, 0.5, -470], [x + 8, 0.5, -214], [x - 8, 0.5, -214]], col); F([[x - 24, 0.5, -468], [x + 24, 0.5, -468], [x, 0.5, -512]], col); }); // and the way out, one arrow each
    if (P.pos[2] < -120) MARKS.forEach(([x, z], i) => { const el = (k, col) => F(list(16, j => [x + 33 * k * cos(j / 16 * tau), 0.5, z + 78 * k * sin(j / 16 * tau)]), col); el(1, tint('#f0ecdc', fl, 0.25)); el(0.87, tint(REDS[i], fl, 0.25)); for (const q of NUMS[i]) { const [a0, a1, b0, b1] = SEGS[q]; F([[x + a0, 0.6, z + b0], [x + a1, 0.6, z + b0], [x + a1, 0.6, z + b1], [x + a0, 0.6, z + b1]], tint('#f8f4e6', fl, 0.15)); } });
    // the shutter, seen from inside: daylight under it as it goes up
    if (shut < 1) { const y = 340 * (1 - shut); F([[-330, 0, DOORZ + 1], [330, 0, DOORZ + 1], [330, y, DOORZ + 1], [-330, y, DOORZ + 1]], q => space.vfade(c, q, '#cfe4f0', '#ffeec8', '#f4dcae')); F([[-330, 0.6, DOORZ], [330, 0.6, DOORZ], [250, 0.6, DOORZ + 620], [-250, 0.6, DOORZ + 620]], rgba('#ffe6b8', 0.34 * (1 - shut))); } if (shut > 0) { const y = 340 * (1 - shut); for (let i = 0; i < 12; i++) { const b = max(y, i * 28.4), t = (i + 1) * 28.4; if (t > y) F([[-330, b, DOORZ + 2], [330, b, DOORZ + 2], [330, t, DOORZ + 2], [-330, t, DOORZ + 2]], tint(i % 2 ? '#5a6478' : '#4c566a', '#8a2c2c', k)); } }
    if (P.pos[2] > DOORZ + 60 && P.view([0, 380, DOORZ])[2] > 60) { c.save(); c.globalAlpha *= lerp(0.5, 1, unit(day * 2)); sheet(c, P, (u, v) => [44 + (0.5 - u) * 350, 380 + (0.5 - v) * 69, DOORZ + 3], signT(), { nu: 3, nv: 1 }); c.restore(); }
    if (r > 0.02) { const at = add(LAMP, [cos(a) * 340, -330, sin(a) * 340]); spill1(c, P, at, 330, '#ff4a34', 0.34 * r); }
  }
  // The lamp and its two beams, over everything: they go round once in five seconds.
  function beacon(c, P, r, a) { if (r < 0.02) return; lay(c, () => { spot(c, P, LAMP, 130, '#ff4a34', 0.6 * r); for (const d of [0, PI]) { const q = [LAMP, add(LAMP, [cos(a + d) * 620, -190, sin(a + d) * 620]), add(LAMP, [cos(a + d + 0.36) * 620, -270, sin(a + d + 0.36) * 620])].map(P.proj); if (q.some(v => !v || v[2] < 50)) continue; const kb = r * unit((min(...q.map(v => v[2])) - 60) / 260), g = c.createRadialGradient(q[0][0], q[0][1], 0, q[0][0], q[0][1], max(30, 640 * P.f / q[0][2])); g.addColorStop(0, rgba('#ff5a3c', 0.32 * kb)); g.addColorStop(1, rgba('#ff5a3c', 0)); poly(c, q.map(v => [v[0], v[1]]), g); } }); }
  // Everything that stands in the room. o: { r, a, day, warm, shut, heroes, bench (nuts' hop), proof (0 to 2), only }
  function workshop(c, P, T, o) {
    const L = roomLamps(o.r, o.a, o.day || 0, o.warm ?? 1), B = beams(L, P.pos), items = []; room(c, P, o.r, o.a, o.day || 0, o.warm ?? 1, o.shut ?? 1);
    const put = (M, at, more = {}, near = 0) => { const v = P.view(add(at, [0, more.h || 40, 0])); if (v[2] > -120) items.push({ d: v[2] - near, draw: () => paint(faces(c, P, M(), { at, turn: more.turn, scale: more.scale || 1 }, B, more.o)) }); };
    const car = (i, x, y, z, yaw) => put(carM[i], [x, y, z], { turn: [0, yaw, 0], scale: 2.4 }); car(1, -340, 0, -300, 0.12); car(2, 340, 0, -300, -0.12); car(3, -340, 0, 420, 0.1); car(4, 340, 0, 420, -0.1); car(0, 0, 208, 620, 0); put(liftM, [0, 0, 620], { h: 200 }, -90);
    put(tyresM, [-400, 0, -60]); for (const s of sides) put(tyresM, [s * 404, 0, -620]); put(rackM, [432, 0, 30], { h: 90 }, -40); put(craneM, [0, 356, 240], { h: 0 }, -60); put(engineM, [-236, 356, 240], { h: -120, turn: [0.02 * sin(T * 1.3), 0.35, 0.035 * sin(T * 1.1)] }); { const hi = P.pos[1] > 82 ? 1 : -1; put(workM, BENCH, {}, 20); put(topM, BENCH, {}, 20 + 14 * hi); } put(beaconM, LAMP, { h: 0, o: { look: { lamp: mats.glow(tint('#6a2a28', '#ff5038', o.r)) } } });
    for (let i = 0; i < 7; i++) { const h = max(0, o.hop ? sin(unit(o.hop / (0.5 + 0.1 * noise(i))) * PI) * (14 + 16 * noise(i * 3)) : 0); put(nutM, [-120 + i * 34 + 10 * noise(i), 87 + h, 34 + 40 * noise(i * 5)], { h: 0, turn: [h * 0.1, i, 0] }, 40); }
    if (o.proof !== undefined) { const at = [0, 0, -420], Q = turn(0, PI, 0); put(standM, at, { turn: [0, PI, 0], h: 150 }); items.push({ d: P.view(add(at, [0, 150, 0]))[2] - 30, draw: () => { const t = proofT(), n = min(2, floor(o.proof)), f = o.proof - n, p = (u, v) => add(at3(at, Q, 1, [0, 0, 0]), [(0.5 - u) * 220, 158 + (0.5 - v) * 135, 3.4]); sheet(c, P, p, t[n], { nu: 3, nv: 3 }); if (f > 0 && n < 2) { c.save(); c.globalAlpha *= f; sheet(c, P, p, t[n + 1], { nu: 3, nv: 3 }); c.restore(); } spot(c, P, add(at, [0, 150, 20]), 210, '#8ad8d0', 0.16); } }); }
    for (const h of o.heroes || []) { if (!h) continue; const F = TEAM()[h.i]; flat(c, P, list(12, i => [h.x + 34 * cos(i / 12 * tau), 0.8, h.z + 24 * sin(i / 12 * tau)]), rgba(black, 0.36)); void F; hero(items, c, P, T, { ...h, L }); if (h.tool) items.push({ d: P.view([h.x, 100, h.z])[2] - 14, draw: () => { const J = jT(h), at = handOf(J, 'R'); paint(faces(c, P, h.tool(), { at: h.toolAt || at, turn: h.toolAt ? [0, 0, 0] : [0.9, h.yaw || 0, 0.2], scale: h.toolS || 1 }, B)); } }); }
    paint(items); beacon(c, P, o.r, o.a);
  }
  const lively = (f, u, i, o) => live(t => f(t)[i], u, i + 21, TEAM()[i].solve, { sway: 0.4, ...o }), five = (f, u, o) => [0, 1, 2, 3, 4].map(i => lively(f, u, i, o));

  // ---- The alert. Five people who have been standing ready for a week. ----
  // u: the scene's own seconds. The lamp's beam crosses their helmets from one end to the other at 2.9 to 4.5.
  const beamAt = u => 2.62 - 1.25 * (u - 2.8), SNAP = i => 2.94 + (TX[i] + 176) / 352 * 1.44, SLAM = 8.1;
  function onCall(u) {
    return [0, 1, 2, 3, 4].map(i => {
      const s = SNAP(i), up = rise(u, s, s + 0.16), gasp = hold(u, s + 0.02, s + 0.3, s + 0.5, s + 1.2), zoom = [5.7, 6.4, 7.1].reduce((k, t) => k + hold(u, t, t + 0.12, t + 0.2, t + 0.62), 0), after = u > 5.05, out = gest(u, 8.95 + 0.05 * i, 9.2 + 0.05 * i, 12, 13);
      let yaw = after && u < 7.75 ? 0 : 0, p = { ...READYP }, tool, toolAt;
      if (i === 0) { p = { ...p, armL: [0.62, 0, 0.1], armR: [0.62, 0, -0.1], foreL: [1.5, 0, -1.15], foreR: [1.42, 0, 1.15], chest: [-0.06, 0, 0], head: [0.34 * (1 - up), 0, 0] }; } // arms folded, chin down
      if (i === 1) { p = { ...p, body: [0, -6 * (1 - up), 0], chest: [0.34 * (1 - up), 0, 0], armR: [0.86, 0, -0.1], foreR: [0.9 + 0.12 * sin(u * 3) * (1 - up), 0, 0.3], armL: [0.7, 0, 0.1], foreL: [0.7, 0, -0.2], head: [0.4 * (1 - up), 0, 0] }; tool = wrenchM; } // one bolt, tightened since Monday
      if (i === 2) { p = { ...p, armL: [0.9, 0, 0.1], foreL: [1.3, 0, -0.5], armR: [0.9 + 0.16 * sin(u * 4) * (1 - up), 0, 0.02], foreR: [1.3, 0, 0.5 + 0.2 * cos(u * 4) * (1 - up)], head: [0.36 * (1 - up), -0.1, 0] }; }
      if (i === 3) { const k = 1 - up; p = { ...p, armR: [lerp(0.2, 1.1, k), 0, -0.1], foreR: [lerp(0.4, 1.7, k), 0, 0.4 * k], head: [0.1 * k, 0, 0] }; const J = 0; void J; tool = cupM; const f = u - s - 0.12; if (f > 0) { toolAt = [BX(3) - 14 - 20 * f, max(1, 128 + 46 * f - 210 * f * f), BZ1(3) - 34 - 10 * f]; if (f > 3) tool = null; } }
      if (i === 4) { p = { ...p, armL: [0.8, 0, 0.1], foreL: [1.3, 0, -0.4], armR: [0.86, 0, -0.06], foreR: [1.24 + 0.05 * sin(u * 9) * (1 - up), 0, 0.3], head: [0.38 * (1 - up), 0, 0.06 * (1 - up)] }; }
      if (up > 0) { const q = { ...READYP, armL: [0.1, 0, 0.42], armR: [0.1, 0, -0.42], foreL: [0.7, 0, 0], foreR: [0.7, 0, 0] }; p = mixP(p, q, rise(u, s + 0.3, s + 0.8)); p.body = [0, 3 * gasp, 6 * gasp]; p.chest = [(p.chest?.[0] || 0) - 0.24 * gasp, 0, 0]; p.head = [(p.head?.[0] || 0) - 0.16 * gasp, 0, 0]; }
      if (after) { const d = zoom; p.body = [0, -5 * d, -7 * d]; p.chest = [0.24 * d - 0.05, 0, 0]; p.head = [0.12 * d, 0, 0]; } // closer. closer
      if (u >= 7.4) {
        const jolt = hold(u, SLAM, SLAM + 0.08, SLAM + 0.12, SLAM + 0.6);
        if (!i) { const w = rise(u, 7.45, 7.85) * (1 - rise(u, 7.98, SLAM)), dn = rise(u, 7.98, SLAM) * (1 - rise(u, 8.95, 9.2)); p = mixP(p, { armL: [2.7, 0, 0.3], armR: [2.7, 0, -0.3], foreL: [0.7, 0, 0], foreR: [0.7, 0, 0], chest: [-0.24, 0, 0], head: [-0.2, 0, 0], legL: [0, 0, 0.12], legR: [0, 0, -0.12] }, w); p = mixP(p, { armL: [0.92, 0, 0.26], armR: [0.92, 0, -0.26], foreL: [0.12, 0, 0], foreR: [0.12, 0, 0], chest: [0.42, 0, 0], head: [-0.2, 0, 0], body: [0, -12, -8], legL: [0, 0, 0.12], legR: [0, 0, -0.12] }, dn); p = mixP(p, { ...READYP, armR: [1.5, 0, 0.1], foreR: [0.02, 0, 0], armL: [-0.3, 0, 0.5], foreL: [1.4, 0, 0], chest: [0.1, 0.4, 0], head: [-0.05, -0.3, 0], body: [0, -10, -6] }, out); }
        else { p.body = [0, 4 * jolt, 5 * jolt]; p.chest = [-0.2 * jolt, 0, 0]; const k = out; p = mixP(p, { ...READYP, body: [0, -16, -4], chest: [0.24, 0, 0], armL: [0.8, 0, 0.3], foreL: [1.6, 0, 0], armR: [-0.4, 0, -0.3], foreR: [1.5, 0, 0], head: [-0.1, 0, 0] }, k); }
      }
      return { i, x: BX(i), z: BZ1(i), yaw, pose: p, beam: 0.25 + 0.5 * hold(u, s, s + 0.3, s + 0.8, s + 1.6), tool, toolAt };
    });
  }
  const ALERT = [
    [0, MOVE([0, [-190, 58, -420], [0, 158, 150], 980], [2.7, [-110, 64, -330], [0, 160, 150], 960]), 90],
    [2.7, MOVE([2.7, [-206, 176, -72], [-150, 164, 170], 900], [5, [160, 176, -84], [150, 164, 180], 900]), 20],
    [5, MOVE([5, [42, 206, 372], [0, 158, -420], 1500], [6.3, [42, 200, 330], [0, 156, -420], 1600], [6.5, [42, 184, 90], [0, 154, -420], 1700], [7.0, [40, 182, 74], [0, 154, -420], 1740], [7.2, [8, 172, -90], [0, 154, -420], 1700], [7.4, [8, 172, -96], [0, 154, -420], 1700]), 30],
    [7.4, MOVE([7.4, [-46, 104, -190], [0, 168, 150], 1150], [8.8, [-30, 108, -176], [0, 146, 150], 1220], [9.5, [-20, 94, -236], [0, 146, 150], 960], [10, [-20, 92, -250], [0, 146, 150], 940]), 60]
  ];
  function alertScene(c, u, X, Y) {
    const P = shotIn(ALERT, u, X, Y, 10), r = 0.22 + 0.78 * rise(u, 0.7, 2.4), warm = 1 - 0.75 * rise(u, 0.8, 2.4); c.save(); c.translate(0, P.sy || 0); shot0 = P.cut;
    let proof; if (u > 5 && u < 7.4) proof = rise(u, 5.9, 6.15) + rise(u, 6.65, 6.9);
    workshop(c, P, u, { r, a: beamAt(u), warm, heroes: five(onCall, u, { ground: false }).filter(h => proof === undefined || P.view([h.x, 100, h.z])[2] > 60), hop: u > SLAM ? u - SLAM : 0, proof }); c.restore();
  }

  // ---- Out. Slow motion, because they have practised it that way. ----
  const LEAP0 = i => 3.35 + [0, 0.34, 0.7, 1.06, 1.3][i], UPT = 6.2; // when each one leaves the floor; when the shutter starts to rise
  const TUCK = [[[5, 38, -44], [-5, 30, 46]], [[4, 48, -16], [-4, 48, -16]], [[34, 14, 0], [-4, 44, -18]], [[56, 36, 4], [-56, 36, 4]]].map(([l, r]) => ({ soleL: l, soleR: r, toeL: [-0.6, 0, 0], toeR: [-0.6, 0, 0] }));
  function outRun(u) {
    return [0, 1, 2, 3, 4].map(i => {
      if (u < 3) { const d = u * 112; return { i, x: TX[i] * 0.84, z: 640 - d + [0, 50, 50, 100, 100][i], y: 0, beam: 0.7, pose: { ...runOf(d + i * 31), head: [0, 0, 0] } }; }
      if (u < 5.8) { // over the bench. One of them goes round it
        if (i === 4) { const w = go(u, 3, 5.8), z = lerp(330, -330, w), x = 262 - 40 * rise(w, 0.7, 1), p = runOf(w * 700); return { i, x, z, y: 0, yaw: 0.1 * sin(w * 6), beam: 0.7, pose: { ...p, head: [0, 0, 0] } }; }
        const t0 = LEAP0(i), w = go(u, t0, t0 + 1.25), run1 = u < t0 ? 220 + (t0 - u) * 170 : 0, z = u < t0 ? run1 : u < t0 + 1.25 ? lerp(220, -110, w) : -110 - (u - t0 - 1.25) * 190, y = 4 * w * (1 - w) * (i === 1 ? 128 : 112), e = w * w * (3 - 2 * w), pose = runOf(u * 170 + i * 20);
        const inAir = rise(u, t0 - 0.1, t0 + 0.2) * (1 - rise(u, t0 + 1.05, t0 + 1.3)); return { i, x: [0, -80, 80, -150][i], z, y, yaw: i === 2 ? tau * e : 0, flip: i === 1 && w > 0 && w < 1 ? -tau * e : 0, floor: 0.6, beam: 0.7, pose: mixP(pose, { ...AIR[i], ...TUCK[i] }, inAir) };
      }
      if (u < 9) { const go1 = max(0, u - 8.05), st = rise(u, 8, 8.4), p0 = { ...READYP, ...STANDS, soleL: [11, 0, 0], soleR: [-11, 0, 0], armL: [0.1, 0, 0.42], armR: [0.1, 0, -0.42], foreL: [0.5, 0, 0], foreR: [0.5, 0, 0], chest: [-0.1, 0, 0.0] }, k = gest(u, 7 + 0.05 * i, 7.3 + 0.05 * i, 12, 13); p0.head = [0.3 * (1 - k), 0, 0]; return { i, x: TX[i], z: -520 + (i > 2 ? 60 : i ? 30 : 0) - go1 * 90, beam: rise(u, 7.1, 7.6), pose: mixP(p0, walkOf(go1 * 90 + 16, { step: 64, lift: 13, sway: 5, arms: 0.7, width: 4, twist: 0.2 }), st), settle: 1 - st }; }
      // the last one remembers the light
      if (i !== 4) { const d = (u - 9) * 120; return { i, x: TX[i] * 0.9, z: -840 - d - (i ? 40 : 0), pose: walkOf(d + 200 + 9 * i, { step: 64, lift: 13, arms: 0.7, twist: 0.2 }) }; }
      const inw = go(u, 9.2, 10.35), off = go(u, 11.3, 12.2), sw = gest(u, 10.4, 10.62, 10.74, 10.9), nod = hold(u, 10.86, 11, 11.06, 11.24), z = u < 11 ? lerp(-820, -560, inw) : lerp(-560, -860, off), x = u < 11 ? lerp(150, 262, inw) : lerp(262, 130, off), yaw = u < 11 ? lerp(PI + 0.3, PI * 1.5, rise(u, 9.95, 10.35)) : lerp(PI * 1.5, tau + 0.4, rise(u, 11.05, 11.4)), mv = u < 11 ? 1 - rise(u, 10.1, 10.35) : rise(u, 11.3, 11.45), dist = (u < 11 ? inw * 290 : off * 330);
      const p = mixP({ ...READYP, ...STANDS }, runOf(dist, 46), mv); p.armR = [lerp(p.armR[0], 1.7, sw), 0, -0.1]; if (sw > 0.02) p.foreR = [lerp(0.24, 0.3, sw), 0, 0]; p.chest = [(p.chest?.[0] || 0) + 0.44 * nod, p.chest?.[1] || 0, 0]; p.head = [0.2 * nod, 0, 0]; return { i, x, z, yaw, beam: 0.3, pose: p, settle: 1 - mv };
    });
  }
  const runOf = (d, step = 92) => { const w = rig.stride(d, { step, run: 1, lift: 14, sway: 3, bounce: 2, arms: 1.05, bend: 1.35, twist: 0.3, width: 1 }); return { ...w, chest: [0.24, w.chest[1], w.chest[2]] }; };
  const SALLY = [
    [0, MOVE([0, [76, 40, 236], [0, 124, 640], 1050], [3, [36, 30, 132], [0, 122, 330], 720]), 130],
    [3, MOVE([3, [-170, 58, -330], [0, 134, 90], 860], [5.8, [-130, 48, -360], [6, 134, 60], 860]), 110],
    [5.8, MOVE([5.8, [0, 24, -1130], [0, 40, -600], 1500], [7.4, [0, 28, -1110], [0, 120, -600], 1360], [9, [0, 32, -1150], [0, 140, -640], 1300]), 170],
    [9, MOVE([9, [-110, 160, -40], [96, 122, -700], 1000], [12, [-96, 158, -60], [120, 122, -700], 1040]), 90]
  ];
  function sallyScene(c, u, X, Y) {
    const P = shotIn(SALLY, u, X, Y, 12), out = P.pos[2] < DOORZ, up = u < 5.8 ? 0 : rise(u, UPT, UPT + 1.5), sw = 1 - rise(u, 10.66, 10.9), a = 1.2 - 1.25 * u, r = sw; c.save(); c.translate(0, P.sy || 0); shot0 = P.cut;
    const hs = five(outRun, u, { sway: 0.5, english: u < 9 ? 1 : 0.5 }).filter(h => P.view([h.x, 90, h.z])[2] > 70);
    if (out) { workshop(c, P, u, { r: r * 0.9, a, day: 0.75 * up, warm: 0.3, shut: 1, heroes: hs }); frontage(c, P, 1 - up, u); }
    else workshop(c, P, u, { r, a, day: u > 9 ? 0.55 : 0, warm: u > 9 ? 0.2 * sw : 0.3, shut: u > 9 ? 0 : 1, heroes: hs });
    if (u > 3 && u < 5.8) for (let i = 0; i < 4; i++) dust(c, P, [[0, -80, 80, -150][i], 0, -110], u - LEAP0(i) - 1.25, 8, 30); if (u > 9) { const p = P.proj([330, 130, -520]); if (p) spot(c, P, [448, 132, -560], 60, '#ffd890', 0.4 * sw); } c.restore();
  }
  // The workshop from outside: its front, the shutter going up over them, dust and daylight on the sill.
  function frontage(c, P, shut, u) {
    const F = (pts, col) => flat(c, P, pts, col), z = DOORZ - 6, w = '#d8b684', y = 340 * (1 - shut), q = (x0, x1, y0, y1, col, dz = 0) => F([[x0, y0, z - dz], [x1, y0, z - dz], [x1, y1, z - dz], [x0, y1, z - dz]], col);
    F([[-1500, 0, z], [1500, 0, z], [1500, 0, -2400], [-1500, 0, -2400]], '#a49a90'); F([[-330, 0.5, z], [330, 0.5, z], [330, 0.5, z - 130], [-330, 0.5, z - 130]], '#b8ab9c'); for (const s of sides) F([[s * 330, 0.7, z], [s * 338, 0.7, z], [s * 338, 0.7, z - 900], [s * 330, 0.7, z - 900]], '#f0e8d4');
    q(-1500, -330, 0, 900, w); q(330, 1500, 0, 900, w); q(-331, 331, 340, 900, w); q(-1500, -330, 0, 60, '#a8644a', 1); q(330, 1500, 0, 60, '#a8644a', 1); for (const s of sides) q(min(s * 330, s * 356), max(s * 330, s * 356), 0, 356, '#c8402c', 2); q(-356, 356, 340, 366, '#c8402c', 2);
    q(-300, 300, 392, 500, '#f4ecd8', 3); for (let i = 0; i < 20; i++) for (const j of [0, 1]) if ((i + j) % 2) q(-300 + i * 30, -270 + i * 30, 500 + j * 15, 515 + j * 15, '#24262e', 3); REDS.forEach((col, i) => q(-250 + i * 104, -166 + i * 104, 412, 480, col, 4)); for (const s of sides) { q(min(s * 420, s * 560), max(s * 420, s * 560), 150, 300, '#7ea6bc', 2); q(min(s * 412, s * 568), max(s * 412, s * 568), 140, 150, '#a8644a', 3); }
    if (shut > 0) { const n = 12; for (let i = 0; i < n; i++) { const b = y + i * 28.4, t = min(341, b + 28.4); if (b < 340) q(-331, 331, b, t, i % 2 ? '#8e9aa6' : '#a2aeb8', 1); } q(-331, 331, y, y + 9, '#4a525c', 2); }
    if (u > UPT) for (let i = 0; i < 12; i++) { const v = u - UPT - 0.1 * noise(i), p = P.proj([-310 + i * 56, 14 + 12 * v, z - 20 - 30 * v * noise(i * 3)]); if (v > 0 && p) billow(c, puffsDay()[i % puffsDay().length], p[0], p[1], (40 + 34 * v) * P.f / p[2], 0.42 * unit(v * 2) * (1 - rise(v, 1, 2.6)), i); }
  }

  // ---- In the robot's head. ----
  const seatM = lazy(() => join(move(block0(66, 92, 14, mats.cloth('#7a2c34'), { bevel: LITE ? 0 : 4 }), { at: [0, 46, 24], turn: [0.08, 0, 0] }), move(block0(40, 26, 12, mats.cloth('#8c343c'), { bevel: LITE ? 0 : 3 }), { at: [0, 140, 30] }), move(block0(66, 14, 60, mats.cloth('#7a2c34'), { bevel: 0 }), { at: [0, 34, -4] })));
  const deskM = lazy(() => { const dk = mats.metal('#39404e', { metal: 0.4 }), st = mats.metal('#7c8694', { metal: 0.5 }); return join(move(block0(520, 62, 40, dk, { bevel: LITE ? 0 : 5 }), { at: [0, 0, -74] }), move(block0(500, 6, 34, st, { bevel: 0 }), { at: [0, 62, -70] }), ...list(LITE ? 14 : 22, i => over(move(block0(10, 5, 8, mats.glow(['#ffcf6a', '#ff7a5a', '#8ae0c8', '#ffcf6a'][i % 4]), { bevel: 0 }), { at: [-236 + i * 472 / (LITE ? 13 : 21), 68, -62] }), 3))); });
  const wheelM = lazy(() => join(tube0(list(LITE ? 12 : 20, i => [21 * cos(i / (LITE ? 12 : 20) * tau), 21 * sin(i / (LITE ? 12 : 20) * tau), 0]), 2.6, LITE ? 5 : 7, mats.plastic('#1c1e26'), { closed: true }), rod([-20, 0, 0], [20, 0, 0], 2, mats.metal('#c8ced2'), 5), rod([0, 0, 0], [0, -20, 0], 2, mats.metal('#c8ced2'), 5)));
  const CX = [0, -88, 88, -46, 46], CZ1 = [-4, 100, 100, 210, 210], CY = [0, 62, 62, 136, 136], HX = [0, -1, 1, -1, 1];
  function cabin(c, P, u, hs, o) {
    const day = o.day, L = lamps({ sun: { dir: norm([o.day ? -0.4 : 0.3, 0.5, -0.8]), col: day ? '#ffe6bc' : '#ff9a80', power: day ? 0.9 : 0.62 }, amb: 0.42, sky: day ? '#bcd0e4' : '#8a6a90', ground: '#5a4038', rim: day ? '#fff0d0' : '#ff7a5a', env: 0.6, points: [{ at: [0, 70, -60], col: '#ffb45a', power: 0.7 + 0.5 * (o.glow || 0), reach: 170 }] }), B = beams(L, P.pos), items = [], F = (pts, col) => flat(c, P, pts, col), w = day ? '#77808f' : '#4a4458', zb = 320;
    c.fillStyle = '#1a1a26'; c.fillRect(seen.x0, seen.y0, seen.x1 - seen.x0, seen.y1 - seen.y0); F([[-420, -20, zb], [420, -20, zb], [420, 480, zb], [-420, 480, zb]], w); for (const s of sides) F([[s * 300, -20, -200], [s * 300, -20, zb], [s * 300, 480, zb], [s * 300, 480, -200]], deep(w, 0.2)); F([[-420, 440, -200], [420, 440, -200], [420, 440, zb], [-420, 440, zb]], deep(w, 0.35));
    for (let i = -3; i <= 3; i++) F([[i * 100 - 5, -20, zb - 1], [i * 100 + 5, -20, zb - 1], [i * 100 + 5, 440, zb - 1], [i * 100 - 5, 440, zb - 1]], deep(w, 0.25)); for (const s of sides) F([[s * 104, 150, zb - 2], [s * 280, 150, zb - 2], [s * 280, 372, zb - 2], [s * 104, 372, zb - 2]], day ? '#a8d0e4' : '#5a2438');
    for (let i = 0; i < 16; i++) for (const j of [0, 1]) if ((i + j) % 2) F([[-300 + i * 37.5, 392 + j * 14, zb - 2], [-262.5 + i * 37.5, 392 + j * 14, zb - 2], [-262.5 + i * 37.5, 406 + j * 14, zb - 2], [-300 + i * 37.5, 406 + j * 14, zb - 2]], tint('#f0ece0', w, 0.3));
    for (let i = 0; i < 5; i++) items.push({ d: P.view([CX[i], 80, CZ1[i] + 60])[2], draw: () => paint(faces(c, P, seatM(), { at: [CX[i], CY[i], CZ1[i]] }, B)) });
    for (const [y, z] of [[62, 74], [136, 184]]) items.push({ d: P.view([0, y, z + 40])[2] + 60, draw: () => { F([[-190, y, z], [190, y, z], [190, y, z + 110], [-190, y, z + 110]], tint(w, '#d8d0c0', 0.2)); F([[-190, y - 74, z], [190, y - 74, z], [190, y, z], [-190, y, z]], deep(w, 0.12)); F([[-190, y - 9, z - 1], [190, y - 9, z - 1], [190, y, z - 1], [-190, y, z - 1]], '#e0b03a'); } });
    for (const h of hs) hero(items, c, P, u, { ...h, L }); items.push({ d: 40, draw: () => { paint(faces(c, P, deskM(), { at: [0, -24, 0] }, B)); dials(c, P, u, o); } }); items.push({ d: 30, draw: () => paint(faces(c, P, wheelM(), { at: [0, 72, -58], turn: [0.5, 0, o.steer || 0] }, B)) });
    paint(items); if (o.glow > 0.02) lay(c, () => spot(c, P, [0, 50, -70], 240, '#ffb45a', 0.5 * o.glow));
  }
  // The front of the desk, down to the floor: two big dials, a grille and a chequered band.
  function dials(c, P, u, o) {
    const z = -95, F = (pts, col) => flat(c, P, pts.map(([x, y]) => [x, y - 24, z]), col), ring = (x, y, r) => list(LITE ? 18 : 28, i => [x + r * cos(i / (LITE ? 18 : 28) * tau), y + r * sin(i / (LITE ? 18 : 28) * tau)]), d = o.day; F([[-270, -330], [270, -330], [270, 40], [-270, 40]], d ? '#59626f' : '#3a3644'); F([[-270, 34], [270, 34], [270, 42], [-270, 42]], '#e0b03a');
    for (const s of sides) { const x = s * 74, y = -40, a = PI * 1.2 - PI * 1.4 * (s < 0 ? 0.2 + 0.7 * (o.glow || 0) : d ? 0.06 + 0.02 * sin(u * 5) : 0.5 + 0.08 * sin(u * 3)); F(ring(x, y, 60), '#c8ced2'); F(ring(x, y, 54), '#16181f'); for (let i = 0; i < 9; i++) { const b = PI * 1.2 - PI * 1.4 * i / 8; F([[x + 40 * cos(b - 0.03), y + 40 * sin(b - 0.03)], [x + 49 * cos(b - 0.03), y + 49 * sin(b - 0.03)], [x + 49 * cos(b + 0.03), y + 49 * sin(b + 0.03)], [x + 40 * cos(b + 0.03), y + 40 * sin(b + 0.03)]], i > 6 ? '#ff5a40' : '#f0ead8'); } F([[x + 4 * sin(a), y - 4 * cos(a)], [x + 44 * cos(a), y + 44 * sin(a)], [x - 4 * sin(a), y + 4 * cos(a)]], '#ff7a4a'); F(ring(x, y, 7), '#c8ced2'); }
    for (let i = 0; i < 7; i++) F([[-150, -132 - i * 14], [150, -132 - i * 14], [150, -125 - i * 14], [-150, -125 - i * 14]], '#1e2029'); for (let i = 0; i < 16; i++) for (const j of [0, 1]) if ((i + j) % 2) F([[-256 + i * 32, -262 + j * 16], [-224 + i * 32, -262 + j * 16], [-224 + i * 32, -246 + j * 16], [-256 + i * 32, -246 + j * 16]], '#e8e2d2');
  }
  const DRIVE = { root: [0, -42, 0], hips: [0, 0, 0], chest: [0.02, 0, 0], legL: [1.5, 0, 0.12], legR: [1.5, 0, -0.12], shinL: [-1.4, 0, 0], shinR: [-1.4, 0, 0], armL: [0.8, 0, 0.1], armR: [0.8, 0, -0.1], foreL: [0.7, 0, -0.1], foreR: [0.7, 0, 0.1], head: [0, 0, 0] };
  // All five hit their own button at the same moment. Only one of the buttons does anything.
  const HIT = 2.3;
  const pressing = u => [0, 1, 2, 3, 4].map(i => { const t = u - 0.05 * i, up = gest(t, 0.5, 1.15, 2.08, HIT, 0.3), dn = rise(t, 2.08, HIT), jolt = hold(u, HIT, HIT + 0.08, HIT + 0.12, HIT + 0.6), look = i ? hold(t, 0.3, 0.6, 1, 1.4) * HX[i] * 0.6 : 0, tr = up * hold(u, 1.2, 1.4, 2, 2.1) * 0.05 * sin(u * 24 + i); return { i, x: CX[i], y: CY[i], z: CZ1[i], sit: true, beam: 0.3 + 0.6 * up, pose: { ...DRIVE, chest: [0.02 - 0.26 * up + 0.42 * dn - 0.1 * jolt, 0.18 * up, 0], armR: [lerp(0.8, 2.86, up) + tr + 0.2 * dn, 0, -0.1 - 0.12 * up], foreR: [lerp(0.7, 0.5, up) - 0.45 * dn, 0, 0.1], head: [-0.2 * up + 0.1 * dn, look, 0] } }; });
  // And into the parking bay, the way everyone does it: an arm over the next seat, a look over the shoulder.
  const backing = u => [0, 1, 2, 3, 4].map(i => { const t = rise(u, 0.25 + 0.1 * i, 0.85 + 0.1 * i), r = 0.09 * sin(u * 2.1), p = { ...DRIVE };
    if (!i) { p.chest = [-0.06, -0.66 * t, 0.06 * t]; p.head = [0, -0.95 * t, 0]; p.armL = [lerp(0.8, 0.3, t), 0, lerp(0.1, 1.5, t)]; p.foreL = [0.3, 0, 0]; p.armR = [1.06 + 0.12 * sin(u * 2.1), 0, 0.2 * t]; }
    if (i === 1) { p.chest = [0.16 * t, 0.2 * t, -0.34 * t]; p.head = [0, 0.7 * t, -0.1 * t]; } if (i === 2) { p.chest = [-0.04, -0.5 * t, 0]; p.head = [0, -0.8 * t, 0]; } // one has the mirror
    if (i === 3) { p.armL = [1.3 * t + 0.4, 0, -0.2]; p.foreL = [2 * t, 0, -0.3]; p.armR = [1.3 * t + 0.4, 0, 0.2]; p.foreR = [2 * t, 0, 0.3]; p.chest = [0.22 * t, 0, 0]; p.head = [0.2 * t, 0, 0]; } // one can't look
    if (i === 4) { const w = 0.5 - 0.5 * cos(u * 4.4), s = rise(u, 2.35, 2.5); p.armR = [lerp(1.1 * t + 0.4, 1.7, s), 0, -0.2]; p.foreR = [lerp(1 + 0.9 * w * t, 0.7, s), 0, 0.1]; p.head = [0, -0.3 * t, 0]; p.chest = [0.05, -0.2 * t, 0]; } // a little more, a little more, stop
    p.chest[2] += r * 0.4; return { i, x: CX[i], y: CY[i], z: CZ1[i], sit: true, beam: 0.3, pose: p }; });
  const PRESS = [[0, MOVE([0, [-70, 150, -430], [0, 158, 60], 1080], [2, [-20, 140, -350], [0, 160, 60], 960], [HIT, [-20, 142, -346], [0, 152, 60], 960], [3.4, [0, 142, -330], [0, 146, 60], 960]), -150]], BACKING = [[0, MOVE([0, [110, 160, -410], [2, 152, 60], 1060], [3.2, [64, 154, -350], [2, 150, 60], 960]), -150]];
  function pressScene(c, u, X, Y) { const P = shotIn(PRESS, u, X, Y, 3.4); P.pos[1] += 4 * thud(u, HIT, 0.6); c.save(); c.translate(0, P.sy || 0); shot0 = 0; cabin(c, P, u, five(pressing, u), { glow: hold(u, HIT, HIT + 0.35, HIT + 0.6, HIT + 1.6) }); c.restore(); }
  function backScene(c, u, X, Y) { const P = shotIn(BACKING, u, X, Y, 3.2); c.save(); c.translate(0, P.sy || 0); c.rotate(0.012 * sin(u * 2.1)); shot0 = 0; cabin(c, P, u, five(backing, u), { day: true, steer: 0.9 * sin(u * 2.1) }); c.restore(); }

  // ---- The film's own clock F: the street's clock T stands still while one of these is on. [when on T, how long, the scene] ----
  const CUTS = [[35.4, 10, alertScene], [42, 12, sallyScene], [197, 3.4, pressScene], [PARK, 3.2, backScene]], ADD1 = 22, ADD3 = 6.6;
  function filmAt(b, c, F, X, Y, o) {
    let add1 = 0; for (const [at, len, f] of CUTS) { if (F < at + add1) break; if (F < at + add1 + len) { seen = { x0: -X - 4, y0: -Y - 400, x1: X + 4, y1: Y + 400, px: seen.px }; return f(b, F - at - add1, X, Y); } add1 += len; }
    frameAt(b, c, F - add1, X, Y, o);
  }
  // On the film's clock: where the acts change and where it ends.
  const FA2 = ACT2 + ADD1, FA3 = ACT3 + ADD1, FEND = END + ADD1 + ADD3;
  // ---- The page. A frame that throws is skipped, not the act; the canvases keep their scale. ----
  function play(stage, ms, t0, rate, frame, end) {
    let told = false; return stage.shoot(ms, (b, c, t) => { const T = t0 + t * rate; b.save(); c.save(); try { frame(b, c, T); } catch (e) { for (const x of [b, c]) { for (let i = 0; i < 64; i++) x.restore(); x.save(); } if (!told) { told = true; root.console?.warn?.('Carranger: skipped a frame', T.toFixed(2), e); } return; } b.restore(); c.restore(); root.SentaiKeyTurnKit.canvas.cover(T > 1.1 && T < FEND - 1.6); }, end);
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
  function veil(b, c, T, X, Y) { const a = rise(T, 0, 1); if (a < 1) thin(b, a, X, Y); const z = 1 - rise(T, FEND - 1.4, FEND - 0.1); if (z < 1) for (const g of [b, c]) thin(g, z, X, Y); }
  // Models are made before the shot that needs them, one each frame, so no cut and no frame waits.
  // The pictures come before the film; the rest is made while the calm street plays.
  const FIRST = [keyArt, keyMesh, HOUSES, puffsDay, poleM, treeM, postM, lampM, benchM, tableM, stoolM, bucketM, wheelF, wheelR, bikeM, FOLK, padM, newsT, sheetT, potM, tuftM, ragM, bagM];
  const READY = [...FIRST, TEAM, workM, topM, nutM, wrenchM, tyresM, liftM, beaconM, craneM, engineM, rackM, signT, standM, proofT, ...carM, cupM, BOSS, dressed, lidM, orangeM, ...SMOKE, FIRE, pumpM, chairOpen, chairShut, puffsStorm, seatM, deskM, wheelM, faceM, waistM, rig16, shell, look17, dim17, LR, flaskM];
  let done1 = 0; const make = () => { if (done1 < READY.length) { try { READY[done1](); } catch { /* it is made again where it is used */ } done1++; } };
  const prepare = make;
  const frame1 = () => new Promise(ok => { root.requestAnimationFrame?.(() => ok()); setTimeout(ok, 60); });
  async function charge({ rotor }) {
    while (done1 < FIRST.length) { make(); await frame1(); }
    const st = theatre(), { X, Y, k } = st, r = rotor.getBoundingClientRect(), from = { x: (r.left + r.width / 2) / k - X, y: (r.top + r.height / 2) / k - Y, w: r.width / k }; let last;
    await play(st, FA2 * 1000, 0, 1, (b, c, T) => { last = [b, c]; if (T > 1.2) prepare(); filmAt(b, c, T, X, Y, { from }); veil(b, c, T, X, Y); }).finished;
    if (last) keep(...last);
  }
  function trail({ pieces, duration }) {
    const st = theatre(), { X, Y } = st; for (const p of pieces) p.style.visibility = 'hidden'; let first = true, last;
    const job = play(st, duration, FA2, (FA3 - FA2) * 1000 / duration, (b, c, T) => { last = [b, c]; if (first) { first = false; release(); } prepare(); filmAt(b, c, T, X, Y); }, () => { for (const p of pieces) p.style.visibility = ''; });
    return () => { if (last) try { keep(...last); } catch { /* the stage has already gone */ } job.stop(); };
  }
  async function arrive() {
    const st = theatre(), { X, Y } = st; let first = true;
    await play(st, (FEND - FA3) * 1000, FA3, 1, (b, c, T) => { if (first) { first = false; release(); } prepare(); filmAt(b, c, T, X, Y); veil(b, c, T, X, Y); }).finished;
  }
  const flight = { duration: (FA3 - FA2) * 1000, wake: false, trail, land: arrive };
  themes.carranger = {
    models: LITE ? 'light' : 'full',
    bench: { covers: true, moments: [4, 20, 38, 44, 56, 60, 84, 104, 122, 142, 162, 187, 207, 235], ready: () => { while (done1 < READY.length) make(); } },
    get charge() { return reduced() ? undefined : charge; },
    get flight() { return reduced() ? undefined : flight; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
