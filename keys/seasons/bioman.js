// Bioman (1984) · One Cell. Rebuilt by Claude on the modelled kit (2026-12-26), from the idea Axel agreed on 2026-12-25.
// A cold clockwork fortress runs in perfect rhythm and looks at everything that moves. One drop of living light with a pulse
// slips in through a crack. They drop a cage over it; it divides, one cell into five colours, and climbs the main shaft as a
// giant double helix that takes the machine's gears for its rungs. Floor by floor the machine jams, blooms and turns alive.
// Then everything stops, and the cage they built to hold the pulse becomes the ribs that keep it.
// One clock T runs through the three acts. World: 1.3 units to one of the robot's; the shaft's axis is y, the far wall at +z.
(function (root) {
  'use strict';
  const { themes, pageLayer, svgEl, lerp, clamp, mix: tint } = root.SentaiKeyTurnKit;
  const { tau, rise, noise, line, poly, disc, fade, glow, theatre, frac, rgba, light, deep, space, model } = root.SentaiKeyTurnKit.canvas;
  const { aim, farPoint, face: flat, seg } = space;
  const { mats, lamps, loft, lathe: lathe0, ball: ball0, tube: tube0, plate: plate0, block: block0, join, move, mirror, over, warp, texture, faces: facesOf, paint, robotRig, robotLook, robot, solidsOf, turn, beams, vec, drawing, sheet, puff, billow } = model;
  const { sin, cos, PI, min, max, floor, hypot, abs, atan2, pow, sqrt, round } = Math;
  const { add, sub, dot, cross, norm, mix: mid, app, mul } = vec;
  const white = '#ffffff', black = '#000000', sides = [-1, 1], gold = '#ffd27a', ember = '#ffb050';
  const ACT2 = 54, ACT3 = 120, END = 174, RS = 1.3;
  // On a phone the models come in a light set: the same shapes and movements with fewer faces (kit: canvas.lightSet).
  const LITE = root.SentaiKeyTurnKit.canvas.lightSet(), some = (n, k = 0.5) => LITE ? round(n * k) : n, less = (n, least, k = 0.6) => LITE ? min(n, max(least, round(n * k))) : n;
  let seen = { x0: -800, y0: -500, x1: 800, y1: 500, px: 1 };
  function faces(c, P, M, pl, B, o) {
    const fs = facesOf(c, P, M, pl, null, { beams: B, ...o, lean: seen });
    if (fs.length && M.wheel) engrave(fs, c, P, M.wheel, pl);
    return fs;
  }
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

  // A ring on its plane (centre C, axes U and V of length 1) from angle a0 to a1, in one colour with a soft halo.
  function hoop(c, P, C, U, V, r, a0, a1, n, col, w, a = 1, halo = 0) {
    if (a <= 0.01) return; let run = [], z = 0; const flush = () => { if (run.length > 1) { const k = P.f / (z / run.length); if (halo) line(c, run, rgba(halo, a * 0.3), max(1.5, w * k * 4)); line(c, run, rgba(col, a), max(0.6, w * k)); } run = []; z = 0; };
    for (let i = 0; i <= n; i++) { const an = lerp(a0, a1, i / n), x = cos(an) * r, y = sin(an) * r, s = P.proj([C[0] + U[0] * x + V[0] * y, C[1] + U[1] * x + V[1] * y, C[2] + U[2] * x + V[2] * y]); if (s && s[2] > P.near + 6) { run.push([s[0], s[1]]); z += s[2]; } else flush(); }
    flush();
  }

  // ---- The season key: the twin helix on its teal shield. y runs up from the tip of the blade, its front at -z. ----
  const KEYH = 545, outline = pts => pts.map(([x, y]) => [x - 120, KEYH - y]).reverse();
  const keyArt = lazy(() => drawing(root.SentaiKeys.renderKey('bioman', 'after'), 480, 1090));
  // Its solid has real depth, bow and blade, so it is a key from every side and not a picture.
  const BOWZ = 15, BLADEZ = 8;
  const keyMesh = lazy(() => {
    const st = mats.metal('#d2d7dc', { metal: 0.5 }), brass = mats.metal('#eab845', { metal: 0.55 }), dark = mats.metal('#6d7478'), teal = mats.paint('#267768'), bev = LITE ? 0 : 2.4;
    const Q = [[60, 18], [120, 0, 180, 18], [232, 40, 226, 104], [222, 128, 230, 150], [236, 206, 180, 236], [120, 258, 60, 236], [4, 206, 10, 150], [18, 128, 14, 104], [8, 40, 60, 18]], rim = k => { const o = []; let p = Q[0]; for (const [cx, cy, x, y] of Q.slice(1)) { for (let i = 0; i < 4; i++) { const u = i / 4, v = 1 - u; o.push([v * v * p[0] + 2 * v * u * cx + u * u * x, v * v * p[1] + 2 * v * u * cy + u * u * y]); } p = [x, y]; } return o.map(([x, y]) => [120 + (x - 120) * k, 127 + (y - 127) * k]); };
    const bit = (x0, x1, y0, y1, z) => move(block0(x1 - x0, y1 - y0, 2 * z, brass, { bevel: 0 }), { at: [(x0 + x1) / 2 - 120, KEYH - y1, 0] }); // the blade: a shaft and its teeth
    const slabOf = (pts, z, m, b = 0) => move(plate0(outline(pts), 2 * z, m, { bevel: b, fan: true }), { at: [0, 0, -z] });
    return join(slabOf(rim(1), BOWZ, st, bev), slabOf(rim(0.86), BOWZ + 0.6, teal), move(block0(56, 60, 26, st, { bevel: 0 }), { at: [0, 238, 0] }), move(block0(42, 44, 20, dark, { bevel: 0 }), { at: [0, 252, 0] }), bit(114, 158, 290, 536, BLADEZ), bit(96, 114, 290, 326, BLADEZ), ...[98, 90, 98, 90, 98].map((x, i) => bit(x, 114, 348 + 38 * i, 364 + 38 * i, BLADEZ)));
  });
  // What is left of a solid above y0 of its own height: the rest is inside the lock.
  function above(M, y0, up = 1) { // up -1: what there is of it below y0, for a thing that grows from its foot up
    const V = [...M.V], F = [], out = v => (v[1] - y0) * up < 0; for (const f of M.F) {
      const q = f.v, n = q.length; let low = 0; for (const i of q) if (out(M.V[i])) low++; if (low === n) continue; if (!low) { F.push(f); continue; }
      const v = [], N = []; for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = M.V[q[i]], b = M.V[q[j]]; if (!out(a)) { v.push(q[i]); if (f.N) N.push(f.N[i]); } if (out(a) !== out(b)) { const u = (y0 - a[1]) / (b[1] - a[1]); V.push(mid(a, b, u)); v.push(V.length - 1); if (f.N) N.push(norm(mid(f.N[i], f.N[j], u))); } }
      if (v.length > 2) F.push({ ...f, v, ns: undefined, d: undefined, N: f.N && N });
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

  const ceil = Math.ceil, LATER = []; // models made while the film already plays

  // ---- The fortress: a round shaft of five floors. Everything on its wall sits in a frame of its own: x along the wall, y up, ----
  // z out into the steel (so inward is -z). RY(a) is that frame at angle a; a = 0 is the far wall, +a to the right.
  const WALL = 760, LIP = 640, H = 1300, TOP = 5 * H, FIVE = ['#ff4b3e', '#ffd23f', '#35d06a', '#3f8cff', '#ff7ec0'], LIME = '#d0ef72', ICE = '#c4e4ff', DAIS = 30;
  const RY = a => [cos(a), 0, sin(a), 0, 1, 0, -sin(a), 0, cos(a)], onWall = (a, r, x, y, z = 0) => [sin(a) * (r + z) + cos(a) * x, y, cos(a) * (r + z) - sin(a) * x];
  const lookR = d => { const Z = norm(mul3(d, -1)), X1 = norm(cross([0, 1, 0], Z)), Y1 = cross(Z, X1); return [X1[0], Y1[0], Z[0], X1[1], Y1[1], Z[1], X1[2], Y1[2], Z[2]]; };
  const mul3 = (v, k) => [v[0] * k, v[1] * k, v[2] * k], bell = (x, w) => Math.exp(-(x / w) * (x / w));
  // ---- Time in here. The machine goes tick by tick, a tooth at a time; each floor has a clock that runs down when it dies. ----
  const WIND = 7.6, WARM = [147.6, 78.6, 90.6, 104.4, 114], DIES = [121, 73.6, 88, 100.4, 113], RUN = [9, 3.4, 2.6, 3.2, 3];
  const tock = t => { const i = floor(t), u = unit((t - i) / 0.34); return i + u * u * (3 - 2 * u) + 0.09 * sin(u * PI) * (1 - u) * 2; };
  const clockAt = (b, T) => { const u = T - DIES[b], D = RUN[b]; return 16 * rise(T, 5.7, WIND) + tock(max(0, (u <= 0 ? T : DIES[b] + (u >= D ? D / 2 : u - u * u / (2 * D))) - WIND)); }; // winding it runs the whole train round, sixteen teeth for half a turn of the key
  const hush = T => rise(T, 119.5, 125) * (1 - rise(T, 147.4, 150.4)), awake = (b, T) => rise(T, WIND + 0.6 + b * 0.62, WIND + 1.8 + b * 0.62);
  const warm = (b, T) => b > 4 || b < 0 ? 0 : rise(T, WARM[b] - 0.6, WARM[b] + 2.2);
  // Two beats, a small rest: the pulse of the living thing. 0 to 1; no faster than one beat in 1.25 s.
  const lub = u => u < 0 ? 0 : (bell(u - 0.13, 0.085) + 0.62 * bell(u - 0.42, 0.1)), BEAT = 1.3, pulse = T => T < 131 ? lub(frac(T / BEAT) * BEAT) : T < 147.4 ? lub(T - 131.6) : lub(frac((T - 147.6) / BEAT) * BEAT);

  // The tower is a watch case. Put the same chased lines, screws and bevels on the
  // full-size architecture and the little instruments. Work in each face's own plane.
  const wash = (c, a, b, ...cols) => fade(c, a[0], a[1], b[0], b[1], ...cols);
  const panel = (c, p, x, y, r, t, ink) => poly(c, [p(x, y), p(r, y), p(r, t), p(x, t)], ink);
  const rim = (c, q, r, ink, w, n = 32) => {
    const path = list(n + 1, i => q(r * cos(i * tau / n), r * sin(i * tau / n)));
    if (path.every(Boolean)) line(c, path, ink, w);
  };
  function screw(c, p, r) {
    const [x, y] = p;
    disc(c, x, y, r, '#08162dcc');
    disc(c, x, y - r * 0.18, r * 0.72, '#bbdcef87');
    if (r > 2.5) line(c, [[x - r * 0.4, y], [x + r * 0.4, y - r * 0.35]], '#172036c0', r * 0.32);
  }
  function bulkhead(i, j) {
    const vent = (i + j) % 3 === 0, cap = j === 2;
    return (c, p, { px, lum, z }) => {
      const size = px * seen.px;
      if (size < (LITE ? 44 : 19) || z > (LITE ? 1120 : 2450)) return;
      if (LITE) c.globalAlpha *= rise(size,44,76) * (1-rise(z,830,1120));
      if (LITE && size < 130) {
        panel(c,p,.14,.06,.86,.96,'#08142c49');
        panel(c,p,.14,.04,.86,.06,'#bceaff42');
        return;
      }
      c.globalAlpha *= rise(size, 19, 68) * (1 - rise(z, 1300, 2450)) * min(1, 0.5 + lum);
      const shade = '#03091c9c', glint = '#b6e6ff55', gap = '#02091cb3';
      panel(c, p, 0, 0, 1, 1, wash(c, p(0, 0), p(1, 0), shade, '#10132211', '#c0f4ff19', '#080e220d', shade));
      panel(c, p, 0, 0, 1, 1, wash(c, p(0.5, 0), p(0.5, 1), '#0a132a56', '#152c4a00', cap ? '#12223955' : '#cbecff10'));
      const track = (x, y, w) => [p(x, 1-y), p(x, y+.05), p(x+w, y), p(1-x-w, y), p(1-x, y+.05), p(1-x, 1-y)];
      const pen = min(4, px * 0.009);
      line(c, track(.12, .035, .09), gap, pen);
      line(c, track(.132, .045, .09), glint, pen * .54);
      panel(c, p, .1, .99, .9, 1, gap);
      if (size < 62) return;
      if (vent) {
        panel(c, p, .28, .11, .72, .282, '#00091975');
        for (let k = 0; k < 6; k++) {
          const y = .12 + k * .026;
          panel(c, p, .3, y, .7, y+.015, '#050e1eaa');
          panel(c, p, .3, y+.016, .7, y+.021, glint);
        }
      } else {
        for (const x of [.22, .78]) panel(c, p, x, .14, x+.01, .9, '#c9eaff19');
      }
      if (size < (LITE ? 148 : 110)) return;
      for (const x of [.17, .83]) for (const y of [.095, .95]) screw(c, p(x, y), min(6, pen * 1.6));
      // Brushed, vertical grain on the nearest steel.
      for (let k = 0; k < 23; k++) {
        const x = .16 + noise(17 * k + i) * .68, y = .5 + .43 * noise(k + 8);
        line(c, [p(x, y), p(x, y - .38 * noise(k * 3 + j))], '#defaff13', pen * .28);
      }
    };
  }
  function collar(c, p, { px }) {
    if (px * seen.px < (LITE ? 90 : 28)) return;
    panel(c, p, 0, 0, 1, 1, wash(c, p(.5, 0), p(.5, 1), '#0c132ad9', '#15253766', '#fff5cf44', '#0d1834a6'));
    panel(c, p, 0, .73, 1, .84, '#ffe3a871');
    panel(c, p, .04, .3, .94, .56, '#030c23aa');
  }
  function sector(r0, r1, i) {
    // The local u coordinate runs radially and v runs across a wedge.
    const socket = r0 === 66, dial = r1 === 215, brass = r1 === 56;
    if (r0 === 168 || r0 === 118) return;
    return (c, p, { px }) => {
      if (px * seen.px < (LITE && !socket && !dial ? 82 : 21)) return;
      const dark = '#060e23ac', hi = '#defbff87', trim = '#ffca7385';
      panel(c, p, 0, 0, 1, 1, wash(c, p(0, .5), p(1, .5), dark, '#17384957', '#ebffe917', '#140e226c'));
      panel(c, p, 0, 0, 1, .032, dark);
      if (brass) {
        panel(c, p, .79, 0, .84, 1, '#50230987');
        panel(c, p, .93, 0, 1, 1, '#ffef9985');
        return;
      }
      for (const u of [.32, .93]) {
        panel(c, p, u-.012, 0, u+.014, 1, dark);
        panel(c, p, u+.014, 0, u+.023, 1, hi);
      }
      if (dial || socket) {
        panel(c, p, .635, 0, .79, 1, dark);
        panel(c, p, .66, .08, .764, .92, i % 4 ? '#7791a683' : trim);
        for (const v of [.16,.5,.84]) panel(c, p, (v === .5 ? .37 : .5), v, .6, v+.05, socket ? hi : trim);
        if (!(i % 2)) screw(c, p(.86,.5), px * .027);
      } else if (r0 > 0) panel(c, p, .84, .13, .88, .87, i % 5 ? '#091e37a8' : trim);
    };
  }
  function facade(c, p, { px }) {
    if (px * seen.px < 18) return;
    panel(c, p, 0, 0, 1, 1, wash(c, p(0, .5), p(1, .5), '#071633ab', '#41567532', '#dcfaff2a', '#0617378e'));
    panel(c, p, 0, .04, 1, .07, '#0c1638bd');
    panel(c, p, .18, .14, .82, .89, '#04172f66');
    for (let i = 0; i < 9; i++) {
      const y = .17 + i * .08;
      panel(c, p, .23, y, .77, y + .03, i % 4 === 1 ? '#95e3ff95' : '#08132cb8');
    }
  }
  // The lens shading is static. Cache it for the current stage aspect.
  let lensShade, aspect;
  function exposure(c, T, X, Y, w) {
    if (!lensShade || aspect !== X / Y) {
      aspect = X / Y;
      const r = hypot(X, Y);
      lensShade = texture(320, 320, g => {
        g.scale(160/X,160/Y);
        const v = g.createRadialGradient(X,Y,.24*r,X,Y,r);
        v.addColorStop(0, '#03113300'); v.addColorStop(.68, '#070d211b'); v.addColorStop(1, '#050b25aa');
        g.fillStyle = v; g.fillRect(0,0,2*X,2*Y);
      });
    }
    c.drawImage(lensShade,-X,-Y,2*X,2*Y);
    // Grazing light through the wound in the shell, then the last amber afternoon.
    const sun = rise(T, 149, 159);
    c.save(); c.globalAlpha *= .45 + .55 * w;
    c.fillStyle = fade(c, -X * .35, -Y, X * .2, .12 * Y, rgba(tint('#7dcaff','#ffcf79',w), .21 + .25*sun), '#ffe9b000');
    c.fillRect(-X,-Y,X*2,Y*2); c.restore();
  }

  // The kit draws a face detail only while all four corners project. A near wall or
  // the foot of the dais can cross behind us. Clip the ink to the visible polygon too.
  function casing(c, P, mesh, at, B) {
    const fs = faces(c, P, mesh, { at }, B, { look: wallL });
    for (const face of fs) {
      if (face.det || !face.f.d) continue;
      const box = face.box;
      if (box && max(box[2]-box[0], box[3]-box[1]) < seen.fine) continue;
      const corners = face.f.v.map(i => P.view(add(mesh.V[i], at)));
      if (corners.every(a => a[2] > P.near)) continue;
      const draw = face.draw.bind(face), clip = space.clipNear(corners, P.near).map(P.screen);
      const [a,b,d,e] = corners, p = (x, y) => {
        const v = mid(mid(a,b,x), mid(e,d,x), y);
        v[2] = max(v[2], P.near * .1);
        return P.screen(v);
      };
      const pDepth = (a[2]+b[2]+d[2]+e[2]) / 4;
      face.draw = () => {
        draw();
        c.save(); c.beginPath(); for (const v of clip) c.lineTo(...v); c.clip();
        face.f.d(c, p, { px: min(820, P.f * hypot(...sub(b,a)) / max(P.near, pDepth)), z: P.near, lum: .75 });
        c.restore();
      };
    }
    paint(fs);
  }
  const circle = (c, x, y, r, ink, w) => {
    c.beginPath(); c.arc(x, y, r, 0, tau); c.strokeStyle = ink; c.lineWidth = w; c.stroke();
  };
  const radial = (c, x, y, r, ...colors) => {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    colors.forEach((col, i) => g.addColorStop(i / (colors.length - 1), col));
    return g;
  };
  const rosette = f => lazy(() => texture(256, 256, c => { c.translate(128, 128); f(c); }));
  // A circular painting in a unit square. Keep perspective in close-ups, including
  // the last tilted instrument. Small inlays take just one image draw.
  function inlay(c, P, plane, pic, alpha = 1) {
    if (alpha < .01) return;
    const pts = [plane(-1,-1), plane(1,-1), plane(1,1), plane(-1,1)], q = pts.map(P.proj);
    if (q.some(p => !p)) return;
    const [a,b,d,e] = q;
    c.save(); c.globalAlpha *= alpha;
    if (abs(a[0]+d[0]-b[0]-e[0]) + abs(a[1]+d[1]-b[1]-e[1]) > (LITE ? 7 : 3)) {
      model.pin(c, P, pts, pic(), { nu: LITE ? 2 : 4, nv: LITE ? 2 : 4, alpha: true });
    } else {
      c.transform((d[0]-e[0])/2, (d[1]-e[1])/2, (a[0]-e[0])/2, (a[1]-e[1])/2, e[0], e[1]);
      c.drawImage(pic(), 0, 0, 2, 2);
    }
    c.restore();
  }
  const brassCut = c => fade(c,-101,-67,93,63,'#683720','#f1ab54','#fff3bf','#a55927','#542338','#ffe292','#975227');
  const jewel = rosette(c => {
    disc(c,0,0,122,brassCut(c));
    for (const r of [117, 91, 49]) circle(c,0,0,r,'#532526',5);
    for (let i=0;i<24;i++) {
      c.rotate(tau/24);
      line(c, [[0,-110],[0,-98]], '#55271bc9', 5);
      if (i%4 === 0) screw(c,[0,70],11);
    }
    disc(c,0,0,45,radial(c,-10,-10,55,'#53e0ff','#244567','#020e1f'));
    disc(c,-11,-17,9,'#effffa');
  });
  const cutSteel = rosette(c => {
    disc(c,0,0,125,fade(c, -90, -90, 100, 90, '#10192da1','#edfaff52','#06173289','#0c2345a8','#cdedffad'));
    for (const r of [62, 110, 123]) {
      circle(c,0,0,r,'#061429',3); circle(c,0,0,r-3,'#bdf6ffac',1.5);
    }
    for (let i=0;i<6;i++) {
      c.rotate(tau/6);
      disc(c,0,-85,17,'#b5e3ff9e');
      disc(c,0,-87,16,fade(c,0,-102,0,-70,'#030821','#38526a'));
      screw(c,[44,-74],6);
    }
  });
  const pollen = rosette(c => {
    disc(c,0,0,123,radial(c,-20,-19,134,'#ffd74f','#ed8b10','#b84506','#5c1520'));
    for (let i=0;i<131;i++) {
      const r=10*sqrt(i), x=r*cos(i*2.4), y=r*sin(i*2.4);
      disc(c,x,y,6.6,'#9c390795');
      disc(c,x,y-2,5.8,i%3 ? '#ffbc24' : '#ffe777');
      disc(c,x-1,y-4,3.2,'#fff6c1');
    }
    circle(c,0,0,120,'#ffec83',4);
  });
  LATER.push(jewel, cutSteel, pollen);
  function engrave(fs, c, P, wheel, pl) {
    const { rr, hr, hz, e } = wheel, s = pl.scale || 1;
    const size = P.f * rr * s * seen.px / max(1, away(P, pl.at));
    if (size < 13) return;
    for (const face of fs) {
      const hub = face.f.crown;
      if (!hub && !face.f.dial) continue;
      const r = hub ? hr * (.70+.24*e) : rr * .98;
      const z = hub ? -hz : 0;
      const plane = (x,y) => at3(pl.at, pl.R, s, [x*r,y*r,face.f.reverseSide ? wheel.back-z : z]);
      const draw = face.draw.bind(face), k = rise(size,13,33);
      face.draw = () => {
        draw();
        if (!hub) inlay(c, P, plane, cutSteel, (1-e)*k);
        else {
          inlay(c, P, plane, jewel, (1-e)*k);
          inlay(c, P, plane, pollen, e*k);
        }
      };
    }
  }
  function race(c, p, {px}) {
    panel(c,p,.1,0,.85,1,wash(c,p(.1,0),p(.85,0),'#061335b1','#cdedff42','#0b142e8c'));
    panel(c,p,.87,0,.94,1,'#ffe298a1');
    screw(c,p(.47,.5),px*.11);
  }
  function girder(c,p) {
    panel(c,p,.05,.13,.95,.87,'#061130a3');
    panel(c,p,.07,.25,.94,.73,'#89acc695');
    panel(c,p,.06,.72,.95,.83,'#fbecb4ad');
  }
  // Each tooth retains its raised edge as the fold of a petal. Sweep veins
  // out from that fold on the actual bending half-faces, even during the jam.
  function flank(k, bloom, dir) {
    if (LITE && bloom < .05) return null;
    return (c,p,{px}) => {
      const q = (u,v) => p(u, dir === 1 ? v : 1-v);
      if (bloom < 1) {
        c.save(); c.globalAlpha *= 1-bloom;
        panel(c,q,0,.72,1,1,dir === 1 ? '#e6faff9c' : '#05122081');
        if (k === 2) panel(c,q,.8,0,1,1,'#ffffff90');
        c.restore();
      }
      if (!bloom) return;
      c.globalAlpha *= bloom;
      const vivid = dir > 0 ? '#fff2d954' : '#2404353b';
      panel(c,q,0,0,1,1,wash(c,q(0,.5),q(1,.5), ...[
        ['#50103096','#fa853c14'], ['#fa853c14','#ffc9da07'], ['#ffc9da07','#fffadac2']
      ][k]));
      panel(c,q,0,0,1,1,wash(c,q(.4,0),q(.4,1),vivid,'#fff9fa0f','#ffe9ff61'));
      if (px * seen.px > 12) {
        for (const x of [.07,.53]) poly(c,[q(x,0),q(x+.44,.85),q(x+.11,.07)],'#fffacf6e');
        if (k === 1) {
          const a=q(.34,.54);
          disc(c,a[0],a[1],px*.037,'#fffbc6ad');
        }
      }
    };
  }

  // ---- Gears. gear(n, r): n teeth on the pitch circle r; b from 0 (a gear) to 1 (its teeth have opened into petals). ----
  // Turned so that a tooth points along +x at angle 0; the front faces -z. opts: deep, two (a back as well), spoke.
  const gearHold = new Map();
  function gear(n, r, b = 0, { deep: dz = 22, two = false, spoke = false, grow = 1 } = {}) {
    b = round(b * 40) / 40; const id = [n, r, b, dz, two, spoke, grow].join(), was = gearHold.get(id); if (was) return was;
    const V = [], F = [], m = 2 * r / n, e = b * b * (3 - 2 * b), rr = (r - m * 0.98) * (1 - 0.42 * e), tip = lerp(r + m * 0.82, r * (1.3 + 0.22 * grow), b), st = PI / n, back = dz * (1 - 0.7 * e), front = [0, 0, -1];
    const put = (a, q, z) => { V.push([cos(a) * q, sin(a) * q, z]); return V.length - 1; };
    // half widths as angles along a tooth, from its root to its tip
    const teeth = ['root', 'tooth', 'tip'], veinsL = list(3, k => flank(k, e, 1)), veinsR = list(3, k => flank(k, e, -1));
    const GW = [0.66, 0.5, 0.4, 0.31], PW = [0.8, 1.05, 1.12, 0.16], rim1 = [], rim2 = [];
    for (let i = 0; i < n; i++) {
      const a = i * tau / n, up = i % 2 ? 0 : -4 * e, L = [], C = [], R = [], Lb = [], Rb = [];
      for (let k = 0; k < 4; k++) { const s = k / 3, q = lerp(rr, tip, s), w = lerp(GW[k], PW[k], e) * st, z = up * min(1, s * 3) - e * 0.16 * r * s * s; L.push(put(a + w, q, z)); R.push(put(a - w, q, z)); C.push(put(a, q, z + e * 0.05 * r * (s < 0.9 ? 1 : 0))); if (k === 0 || k === 3) { Lb.push(put(a + w, q, k ? z + back * (1 - e) + 2 : back)); Rb.push(put(a - w, q, k ? z + back * (1 - e) + 2 : back)); } }
      rim1.push(R[0], L[0]); rim2.push(Rb[0], Lb[0]);
      const ca = cos(a), sa = sin(a), nl = norm([-sa * 0.75 * e, ca * 0.75 * e, -1]), nr = norm([sa * 0.75 * e, -ca * 0.75 * e, -1]);
      if (e < 0.03 && LITE) F.push({ v: [R[0], R[3], L[3], L[0]], n: front, m: 'tooth' }); else for (let k = 0; k < 3; k++) { F.push({ v: [C[k], C[k + 1], L[k + 1], L[k]], n: nl, m: teeth[k], d: veinsL[k] }, { v: [R[k], R[k + 1], C[k + 1], C[k]], n: nr, m: teeth[k], d: veinsR[k] }); }
      if (e < 0.6) { F.push({ v: [L[0], L[3], Lb[1], Lb[0]], n: [-sa, ca, 0], m: 'side' }, { v: [Rb[0], Rb[1], R[3], R[0]], n: [sa, -ca, 0], m: 'side' }, { v: [R[3], Rb[1], Lb[1], L[3]], n: [ca, sa, 0], m: 'side' }); }
      if (two) F.push({ v: [Lb[0], Lb[1], Rb[1], Rb[0]], n: [0, 0, 1], m: 'tooth' });
    }
    const hole = spoke ? rr * lerp(0.74, 0.5, e) : 0, N2 = rim1.length;
    for (let i = 0; i < N2; i += 2) { const j = (i + 1) % N2, k = (i + 2) % N2, a = ((i / 2) + 0.5) * tau / n; F.push({ v: [rim2[j], rim2[k], rim1[k], rim1[j]], n: [cos(a), sin(a), 0], m: 'side' }); }
    if (spoke) {
      const seg1 = LITE ? 12 : 20, inn = list(seg1, i => put(i / seg1 * tau, hole, 0)), inb = list(seg1, i => put(i / seg1 * tau, hole, back)), out1 = list(seg1, i => put(i / seg1 * tau, rr * 0.99, -0.2));
      for (let i = 0; i < seg1; i++) { const j = (i + 1) % seg1, a = (i + 0.5) / seg1 * tau; F.push({ v: [inn[i], out1[i], out1[j], inn[j]], n: front, m: 'body', d: race }, { v: [inn[i], inn[j], inb[j], inb[i]], n: [-cos(a), -sin(a), 0], m: 'side' }); }
      const arms = 5, hb = rr * 0.24; for (let i = 0; i < arms; i++) { const a = i / arms * tau + 0.3, w = rr * 0.075, p = (q, s, z) => { V.push([cos(a) * q - sin(a) * s, sin(a) * q + cos(a) * s, z]); return V.length - 1; }, A = [p(hb, -w, 3), p(hole + 1, -w, 3), p(hole + 1, w, 3), p(hb, w, 3)], D = [p(hb, -w, back - 3), p(hole, -w, back - 3), p(hole, w, back - 3), p(hb, w, back - 3)]; F.push({ v: A, n: front, m: 'body', d: girder }, { v: [A[3], A[2], D[2], D[3]], n: [-sin(a), cos(a), 0], m: 'side' }, { v: [D[0], D[1], A[1], A[0]], n: [sin(a), -cos(a), 0], m: 'side' }); }
    } else { F.push({ v: rim1.slice(), n: front, m: 'body', dial: true }); if (two) F.push({ v: rim2.slice().reverse(), n: [0, 0, 1], m: 'body', dial: true, reverseSide: true }); }
    // The hub: a turned knob, which is the flower's heart later on.
    const hbias = max(2, r * 0.14 * e), hr = lerp(spoke ? rr * 0.27 : rr * 0.4, rr * 0.86, e), hz = lerp(7, 0.12 * r, e), hn = LITE ? 8 : 12, h0 = list(hn, i => put(i / hn * tau, hr, -0.5)), h1 = list(hn, i => put(i / hn * tau, hr * 0.72, -hz));
    for (let i = 0; i < hn; i++) { const j = (i + 1) % hn, a = (i + 0.5) / hn * tau; F.push({ v: [h1[i], h0[i], h0[j], h1[j]], n: norm([cos(a), sin(a), -0.8]), m: 'hub', bias: hbias }); } F.push({ v: h1, n: front, m: 'hub', crown: true, bias: hbias + 1 });
    if (two) { const k0 = list(hn, i => put(i / hn * tau, hr, back + 0.5)), k1 = list(hn, i => put(i / hn * tau, hr * 0.72, back + hz)); for (let i = 0; i < hn; i++) { const j = (i + 1) % hn, a = (i + 0.5) / hn * tau; F.push({ v: [k0[i], k1[i], k1[j], k0[j]], n: norm([cos(a), sin(a), 0.8]), m: 'hub', bias: hbias }); } F.push({ v: k1.slice().reverse(), n: [0, 0, 1], m: 'hub', crown: true, reverseSide: true, bias: hbias + 1 }); }
    for (const f of F) { let s = [0, 0, 0]; const v = f.v; for (let i = 0; i < v.length; i++) { const a = V[v[i]], c = V[v[(i + 1) % v.length]]; s = [s[0] + (a[1] - c[1]) * (a[2] + c[2]), s[1] + (a[2] - c[2]) * (a[0] + c[0]), s[2] + (a[0] - c[0]) * (a[1] + c[1])]; } if (dot(s, f.n) > 0) f.v = [...v].reverse(); }
    const M = { V, F, wheel: { rr, hr, hz, e, back } }; M.name = 'gear' + n; if (gearHold.size > 700) gearHold.clear(); gearHold.set(id, M); return M;
  }
  // The same gear from afar: its outline and its hub, two faces in place of a hundred.
  function gearFar(n, r, b) {
    b = round(b * 20) / 20; const id = 'far' + n + ',' + r + ',' + b, was = gearHold.get(id); if (was) return was; const e = b * b * (3 - 2 * b), m = 2 * r / n, rr = (r - m * 0.98) * (1 - 0.42 * e), tip = lerp(r + m * 0.82, r * 1.44, b), st = PI / n, V = [], ring = [], few = n > 14, put = (a, q, z) => { V.push([cos(a) * q, sin(a) * q, z]); return V.length - 1; };
    for (let i = 0; i < n; i++) { const a = i * tau / n; if (few) ring.push(put(a - st, lerp(rr, tip, 0.25), 0), put(a, tip, 0)); else ring.push(put(a - 0.66 * st, rr, 0), put(a - lerp(0.34, 0.75, e) * st, lerp(tip, tip * 0.8, e), 0), put(a + lerp(0.34, 0.75, e) * st, lerp(tip, tip * 0.8, e), 0), put(a + 0.66 * st, rr, 0)); }
    const hb = list(7, i => put(i / 7 * tau, lerp(rr * 0.36, rr * 0.86, e), -3)), F = [{ v: ring, n: [0, 0, -1], m: 'tooth' }, { v: hb, n: [0, 0, -1], m: 'hub', bias: 4 }, { v: list(9, i => put(i / 9 * tau, rr * lerp(0.74, 0.9, e), -1)), n: [0, 0, -1], m: 'side', bias: 2 }]; for (const f of [...F]) F.push({ ...f, v: [...f.v].reverse(), n: [0, 0, 1] });
    const M = wind({ V, F }); M.name = 'gearfar'; gearHold.set(id, M); return M;
  }
  const FAR = LITE ? 44 : 24, gearSeen = (P, at, n, r, b, { far = FAR, ...o } = {}) => r * (1 + 0.6 * b) * P.f / max(1, away(P, at)) < far ? gearFar(n, r, b) : gear(n, r, b, o);
  // The look of a gear: steel, or painted in a colour of life (c) as far as u; b as above.
  const lookHold = new Map(), STEEL = ['#abbfda', '#8b9eb9', '#7990b4', '#b5d8e4'];
  function gearLook(c, u, b = 0, tone = 0) {
    u = round(unit(u) * 24) / 24; b = round(unit(b) * 24) / 24; const id = c + u + '/' + b + '/' + tone; let L = lookHold.get(id); if (L) return L;
    const s = STEEL[tone % 4], w = max(u, b), M = 0.45 * (1 - w), mk = (col, e = 0) => mats.metal(col, { metal: M, spec: lerp(0.9, 0.35, w), gloss: 30, emit: e * w, wrap: 0.15 + 0.3 * w, rim: 0.3 });
    const enamel = tint(s, c, w);
    L = { root: mk(tint(deep(s, .28), tint(deep(c, .25), '#c31255', .11), w), .12),
      tooth: mk(enamel, .22), tip: mk(tint(light(s, .26), light(c, .15), w), .21), body: mk(tint(s, tint(c, '#2a5a3a', 0.25), w), 0.1), side: mk(tint(deep(s, 0.24), deep(c, 0.28), w), 0.1), hub: mk(tint(tint(s, '#d89848', 0.79), '#eb8a25', w), 0.45) }; lookHold.set(id, L); return L;
  }
  // The turn of gear 2 that fits gear 1: the line from 1 to 2 lies at angle be; q1 is gear 1's turn.
  const meshed = (q1, n1, n2, be) => be + PI - tau / n2 * (0.5 - (be - q1) * n1 / tau);
  const RZ = a => [cos(a), -sin(a), 0, sin(a), cos(a), 0, 0, 0, 1], MOD = 11.6, rOf = n => n * MOD / 2;

  // ---- What stands still: walls, ledges, rails. ----
  const SEG = LITE ? 14 : 20, wallL = { w0: mats.metal('#334966', { metal: 0.22, spec: 0.3, gloss: 14, rim: 0 }), w1: mats.metal('#283953', { metal: 0.22, spec: 0.3, gloss: 14, rim: 0 }), rib: mats.metal('#829ebb', { metal: 0.35, spec: 0.5, rim: 0.1 }), lip: mats.metal('#aac6d7', { metal: 0.45, spec: 0.7, rim: 0.1 }), top: mats.metal('#405772', { metal: 0.25, spec: 0.3, rim: 0 }), rail: mats.metal('#20304c', { metal: 0.4, spec: 0.5 }), dark: mats.metal('#15243a', { metal: 0.3, spec: 0.4 }), brass: mats.metal('#e59f48', { metal: 0.6 }) };
  const wallM = lazy(() => list(5, b => { const V = [], F = [], row = [b ? 30 : 0, 470, 900, b < 4 ? H - 30 : H]; for (let i = 0; i <= SEG; i++) for (const y of row) { const a = (i + 0.5) / SEG * tau; V.push([sin(a) * WALL, y, cos(a) * WALL]); } const k = row.length; for (let i = 0; i < SEG; i++) for (let j = 0; j < k - 1; j++) { const a0 = (i + 0.5) / SEG * tau, a1 = (i + 1.5) / SEG * tau, n0 = [-sin(a0), 0, -cos(a0)], n1 = [-sin(a1), 0, -cos(a1)]; F.push({ v: [i * k + j, (i + 1) * k + j, (i + 1) * k + j + 1, i * k + j + 1], N: [n0, n1, n1, n0], m: (i + j) % 2 ? 'w0' : 'w1', d: bulkhead(i, j) }); } return wind({ V, F }); }));
  // Every face wound so that its front is the side its normal points to.
  function wind(M) { for (const f of M.F) { let s = [0, 0, 0]; const v = f.v, V = M.V, n = f.n || f.N.reduce((p, q) => add(p, q), [0, 0, 0]); for (let i = 0; i < v.length; i++) { const a = V[v[i]], c = V[v[(i + 1) % v.length]]; s = [s[0] + (a[1] - c[1]) * (a[2] + c[2]), s[1] + (a[2] - c[2]) * (a[0] + c[0]), s[2] + (a[0] - c[0]) * (a[1] + c[1])]; } if (dot(s, n) > 0) { f.v = [...v].reverse(); if (f.N) f.N = [...f.N].reverse(); } } return M; }
  // A ring of a round floor: r0 to r1 at height y, facing up or down; a band stands upright at radius r and faces the axis (or out).
  function annulus(r0, r1, y, up, m, n = SEG * 2) { const V = [], F = []; for (let i = 0; i <= n; i++) { const a = i / n * tau; V.push([sin(a) * r0, y, cos(a) * r0], [sin(a) * r1, y, cos(a) * r1]); } for (let i = 0; i < n; i++) F.push({ v: [i * 2, i * 2 + 1, i * 2 + 3, i * 2 + 2], n: [0, up, 0], m: typeof m === 'function' ? m(i) : m, d: sector(r0, r1, i) }); return wind({ V, F }); }
  function band(r, y0, y1, inn, m, n = SEG * 2) { const V = [], F = []; for (let i = 0; i <= n; i++) { const a = i / n * tau; V.push([sin(a) * r, y0, cos(a) * r], [sin(a) * r, y1, cos(a) * r]); } for (let i = 0; i < n; i++) { const a = i / n * tau, c = (i + 1) / n * tau; F.push({ v: [i * 2, i * 2 + 1, i * 2 + 3, i * 2 + 2], N: [[-inn * sin(a), 0, -inn * cos(a)], [-inn * sin(a), 0, -inn * cos(a)], [-inn * sin(c), 0, -inn * cos(c)], [-inn * sin(c), 0, -inn * cos(c)]], m, d: collar }); } return wind({ V, F }); }
  const ribsM = lazy(() => join(...list(SEG, i => { const a = (i + 0.5) / SEG * tau; return { V: move(block0(26, H - 60, 24, 'rib', { bevel: 0 }), { at: [0, 30, 0] }).V.map(v => onWall(a, WALL, v[0], v[1], v[2] - 26)), F: block0(26, H - 60, 24, 'rib', { bevel: 0 }).F.map(f => ({ ...f, n: f.n && app(RY(a), f.n), N: f.N && f.N.map(q => app(RY(a), q)) })) }; })));
  const ledgeM = lazy(() => join(annulus(LIP, WALL + 16, 30, 1, i => i % 2 ? 'top' : 'w0'), annulus(LIP, WALL + 16, -30, -1, i => i % 2 ? 'w1' : 'top'), band(LIP, -30, 30, 1, 'lip')));
  const floorM = lazy(() => join(annulus(0, 330, 0, 1, i => i % 2 ? 'w1' : 'top', SEG), annulus(330, WALL + 40, 0, 1, i => i % 2 ? 'top' : 'w1', SEG)));
  const daisM = lazy(() => join(annulus(0, 215, DAIS, 1, 'top', SEG * 2), band(215, 0, DAIS, -1, 'lip', SEG * 2)));
  const daisR = lazy(() => join(annulus(168, 180, DAIS + 0.4, 1, 'lip', SEG * 2), annulus(118, 123, DAIS + 0.4, 1, 'dark', SEG * 2)));
  const COLA = 0.62, COLR = 632, railM = lazy(() => join(...sides.map(d => { const M = move(block0(34, H, 10, 'rail', { bevel: 0 }), { at: [0, 0, 12] }); return { V: M.V.map(v => onWall(d * COLA, COLR, v[0], v[1], v[2])), F: M.F.map(f => ({ ...f, n: f.n && app(RY(d * COLA), f.n), N: f.N && f.N.map(q => app(RY(d * COLA), q)) })) }; })));

  // The light on a floor: cold and grey, or warm once it lives. points: lamps of the living thing.
  const lightHold = new Map();
  const towerL = (w, lit, dim, points) => lamps({ sun: { dir: [-0.12, 0.68, -0.72], col: tint('#cdeaff', '#fff2e0', w), power: lerp(0.2, lerp(0.86, 1.05, w), lit) * (1 - 0.45 * dim) }, sky: tint('#9fc9ff', '#fff2c9', w), ground: tint('#34376b', '#cf6863', w), amb: lerp(0.2, lerp(0.43, 0.7, w), lit) * (1 - 0.4 * dim), env: 0.8, rim: '#e8f4ff', haze: [tint(tint('#242e37', '#566d90', lit), '#ffbc8b', 0.85 * w * (1 - 0.5 * dim)), 700, 3300, 0.8], points });

  const scope = rosette(c => {
    disc(c,0,0,126,fade(c,-85,-80,80,92,'#142538','#accada','#fef0c9','#475372','#071321','#ccdaea'));
    disc(c,0,0,118,radial(c,-24,36,132,'#155065','#0c2b44','#041021','#020515'));
    circle(c,0,0,116,'#030511',5);
    for (let i=0;i<60;i++) {
      c.rotate(tau/60);
      line(c,[[0,-112],[0,i%5 ? -108 : -100]],i%5 ? '#c2fafbac' : '#ffcd6a',i%5 ? 1.3 : 2.4);
    }
    circle(c,0,0,98,'#8cffff58',1);
    for (let i=-4;i<=4;i++) {
      const x = i*20, y = sqrt(94*94-x*x);
      line(c,[[x,-y],[x,y]],'#7debff30',1.1);
      line(c,[[-y,x],[y,x]],'#7debff30',1.1);
    }
    // The softbox above the glass is reflected along the crown.
    c.beginPath(); c.arc(0,0,96,PI*1.05,PI*1.89);
    c.quadraticCurveTo(9,-84,-94,-15);
    c.fillStyle=fade(c,0,-91,0,-28,'#ebf9ff6c','#8abaef00'); c.fill();
    for (const s of sides) screw(c,[s*87,-85],4.1);
  });
  const aperture = rosette(c => {
    disc(c,0,0,126,radial(c,0,0,127,'#000212','#102944','#438ba8','#2c658a','#011127'));
    for (let i=0;i<48;i++) {
      c.rotate(tau/48);
      const n = i%4;
      poly(c,[[0,-32],[1,-102],[7,-100],[3,-33]],n ? '#020b20ad' : '#091222');
      line(c,[[1,-35],[0,n ? -94 : -111]],n ? '#6ce5ff' : '#eefaff',n ? 1.6 : 2.9);
      if (!n) disc(c,0,-117,2.6,'#ffffff');
    }
    for (const r of [40,56,99,108,125]) circle(c,0,0,r,'#d8ffffbf',1.8);
  });
  // Bundles of translucent fibres. The upper iris has all five colours, while
  // the panel eye keeps the honey of its brass housing.
  function livingIris(c, amber) {
    disc(c,0,0,126,radial(c,0,0,127,'#271434','#ffe18e','#e0670b',amber ? '#ae4333' : '#371e6f','#180928'));
    const tones = amber ? ['#ff7534','#ffdb28','#fff084','#ffbb42','#ffde96'] : FIVE;
    for (let i=0;i<350;i++) {
      c.rotate(tau/350);
      const y = 28+16*noise(7*i), f = 84+36*noise(i), bend = 12*sin(i*2.9);
      const ink = tones[floor(i/14)%5];
      c.beginPath(); c.moveTo(0,-y); c.quadraticCurveTo(bend,-71,2,-f);
      c.strokeStyle = i%3 === 1 ? '#20092e76' : rgba(ink,.82);
      c.lineWidth = i%3 ? 1.6 : 4; c.stroke();
      line(c,[[1,-y],[bend*.58,-51-34*noise(i*19)]],'#fff4acbf',.8);
      if (!(i%7)) disc(c,3,-f,.8+noise(i*5)*1.6,'#fff5addc');
    }
    disc(c,0,0,126,radial(c,0,0,126,'#250b36','#ffe46233','#fff0b800','#46002913','#090827a6'));
    circle(c,0,0,124,'#fdda88',2);
    c.beginPath(); c.arc(0,0,107,3.67,4.94); c.strokeStyle='#d9f8ff7e'; c.lineWidth=6; c.stroke();
  }
  const bioIris = rosette(c => livingIris(c,false)), honey = rosette(c => livingIris(c,true));
  LATER.push(scope, aperture, bioIris, honey);

  // ---- Dials. Every readout is a round glass in a steel rim; what it shows is drawn on its face, in its own plane. ----
  const dialM = lazy(() => join({ V: [], F: [] }, move(lathe([[104, 0], [118, 0], [118, 20], [106, 26], [100, 20], [100, 6]], 20, 'lip'), { turn: [-PI / 2, 0, 0] }), wind({ V: list(16, i => [cos(i / 16 * tau) * 102, sin(i / 16 * tau) * 102, -5]), F: [{ v: list(16, i => i), n: [0, 0, -1], m: 'glass' }] })));
  const glassL = lazy(() => list(9, i => ({ ...wallL, glass: mats.paint(tint('#0c151d', '#16261c', i / 8), { spec: 0.6, gloss: 60, rim: 0 }) })));
  // Lines on a face: q(x, y) gives the screen point of a place on it, x and y from -1 to 1.
  const onDial = (P, at, R, s) => (x, y) => P.proj(at3(at, R, s, [x * 100, y * 100, -8]));
  function trace(c, q, pts, col, w, a) { if (a <= 0.02) return; const o = []; for (const [x, y] of pts) { const s = q(x, y); if (!s) return; o.push([s[0], s[1]]); } if (o.length < 2) return; line(c, o, rgba(col, 0.28 * a), w * 3.2); line(c, o, rgba(col, a), w); }
  const ecg = x => { const u = frac(x); return u < 0.12 ? 0 : u < 0.2 ? 0.12 * sin((u - 0.12) / 0.08 * PI) : u < 0.3 ? 0 : u < 0.34 ? -(u - 0.3) * 4 : u < 0.4 ? -0.16 + (u - 0.34) * 15 : u < 0.47 ? 0.74 - (u - 0.4) * 15.6 : u < 0.51 ? -0.35 + (u - 0.47) * 8.75 : u < 0.62 ? 0 : u < 0.8 ? 0.2 * sin((u - 0.62) / 0.18 * PI) : 0; };
  // The ridges of a fingerprint: loops round a whorl a little off the middle, each broken in one or two places.
  const PRINT = lazy(() => { const o = []; for (let i = 0; i < 9; i++) { const r = 0.09 + i * 0.1, sq = lerp(1.05, 1.24, i / 8), cut1 = noise(i * 5) * tau, gap = 0.1 + 0.3 * noise(i * 11) + (i > 5 ? 0.5 : 0); let q = []; for (let k = 0; k <= 44; k++) { const a = cut1 + gap / 2 + (tau - gap) * k / 44, w = 1 + 0.05 * sin(3 * a + i) + 0.03 * sin(5 * a - i * 2), x = cos(a) * r * w * 0.8 + 0.05 * sin(a * 2), y = sin(a) * r * w * sq * 0.8 - 0.06 + 0.02 * i * (sin(a) < 0 ? -0.6 : 0.4); q.push([x, y]); if (i > 3 && k === 14 + i * 2) { o.push(q); q = []; k += 1; } } o.push(q); } return o; });
  const VEIN = lazy(() => { const o = [], go1 = (x, y, a, l, k, t) => { const q = [[x, y]]; for (let i = 0; i < 4; i++) { a += (noise(k * 7 + i) - 0.5) * 0.6; x += cos(a) * l / 4; y += sin(a) * l / 4; q.push([x, y]); } o.push({ q, t, k }); if (k < 40 && l > 0.2) { go1(x, y, a + 0.45, l * 0.72, k * 2 + 1, t + 1); go1(x, y, a - 0.5, l * 0.7, k * 2 + 2, t + 1); } }; go1(0, -0.95, PI / 2, 0.62, 1, 0); return o.filter(b => b.q.every(([x, y]) => hypot(x, y) < 0.97)); });
  // What a dial shows. show: { gear, beat, print, vein, iris, flat } with a strength each; t runs its picture; n: the teeth of the gear.
  function readout(c, P, at, R, s, show, t, o = {}) {
    const q = onDial(P, at, R, s), m = q(0, 0); if (!m || dot(app(R, [0, 0, -1]), sub(P.pos, at)) < 0) return; const k = P.f / m[2] * s, W = max(0.8, 3.4 * k), col = o.col || LIME, cold = o.cold || ICE; if (k < 0.1) return;
    if (k > (LITE ? .4 : .15)) inlay(c, P, (x,y) => at3(at,R,s,[x*108,y*108,-20]), scope, (LITE ? rise(k,.4,.62) : rise(k,.15,.39))*.94);
    if (show.gear > 0.02) { show = { ...show, gear: show.gear * (o.fade ?? 1) }; const n = o.n || 12, a0 = tock(t) * tau / n, r = o.r || 0.6, d = 0.9 * r * 2 / n, pts = []; for (let i = 0; i <= n; i++) { const a = a0 + i * tau / n, h = PI / n; if (i < n || 1) for (const [da, rr] of [[-0.62 * h, r - d], [-0.34 * h, r + d], [0.34 * h, r + d], [0.62 * h, r - d]]) if (i < n || da < -0.5 * h) pts.push([cos(a + da) * rr, sin(a + da) * rr]); } trace(c, q, pts, cold, W, show.gear); trace(c, q, list(13, i => [cos(i / 12 * tau) * r * 0.28, sin(i / 12 * tau) * r * 0.28]), cold, W, show.gear); }
    if (show.flat > 0.02) trace(c, q, [[-0.92, 0], [0.92, 0]], tint(cold, '#e8f0e0', 0.4), W, show.flat);
    if (show.beat > 0.02) { const head = frac(t / 2.6), lo = [], hi = []; for (let i = 0; i <= 60; i++) { const u = i / 60, x = -0.92 + 1.84 * u, y = ecg((u <= head ? floor(t / 2.6) + u : floor(t / 2.6) - 1 + u) * 2) * 0.72; if (u <= head) lo.push([x, y]); else if (u > head + 0.09) hi.push([x, y]); } trace(c, q, lo, col, W * 1.25, show.beat); trace(c, q, hi, col, W * 1.1, show.beat * 0.5); const e = lo[lo.length - 1], z = e && q(...e); if (z) glow(c, z[0], z[1], 26 * k, col, 0.8 * show.beat); }
    if (show.print > 0.02) PRINT().forEach((r, i) => { const f = unit(show.print * 1.6 - i / PRINT().length * 0.6); if (f > 0.05) trace(c, q, r.slice(0, max(2, ceil(r.length * f))), o.five ? FIVE[i % 5] : col, W * 1.15, min(1, f * 2)); });
    if (show.vein > 0.02) for (const b of VEIN()) { const f = unit(show.vein * 5 - b.t); if (f > 0) trace(c, q, b.q.slice(0, max(2, ceil(b.q.length * f))), FIVE[b.k % 5], W * (1.9 - 0.3 * b.t), 0.95); }
    if (show.iris > 0.02) { const a = show.iris, p = 0.3 + 0.1 * pulse(t), pts = list(LITE ? 24 : 36, i => i); for (const i of pts) { const an = i / pts.length * tau; trace(c, q, [[cos(an) * (p + 0.04), sin(an) * (p + 0.04)], [cos(an + 0.05) * lerp(p, 0.84, 0.75 + 0.25 * noise(i)), sin(an + 0.05) * lerp(p, 0.84, 0.75 + 0.25 * noise(i))]], FIVE[i % 5], W, a * 0.85); } trace(c, q, list(25, i => [cos(i / 24 * tau) * p, sin(i / 24 * tau) * p]), col, W * 1.2, a); trace(c, q, list(25, i => [cos(i / 24 * tau) * 0.86, sin(i / 24 * tau) * 0.86]), col, W, a); }
  }
  // What floor b's readouts show at T: gears, then what the living thing taught them, then nothing, then the heartbeat.
  const KIND = ['beat', 'beat', 'print', 'vein', 'iris'];
  function shows(b, T) { const w = rise(T, WARM[b] - 1, WARM[b] + 0.6), z = rise(T, 122.6, 124.2), on1 = awake(b, T), back = rise(T, 147.7, 148.6); if (b === 0 || back > 0) { return { gear: on1 * (1 - rise(T, 121.6, 123)), flat: rise(T, 122.6, 124.2) * (1 - back), beat: back }; } return { gear: on1 * (1 - w), flat: z, [KIND[b]]: w * (1 - rise(T, 121.8, 123.2)) * (KIND[b] === 'print' || KIND[b] === 'vein' ? rise(T, WARM[b] - 1, WARM[b] + 2) : 1) }; }

  // ---- The gears of a floor: flat trains that mesh, on the far wall and at its sides. [n, x, y, from which gear] in wall units. ----
  const PANEL = 0.97, TRAINS = [
    [{ a: -1.2, r: 716, g: [[26, 0, 480], [14, null, 0.9, 0], [10, null, -0.9, 1]] }, { a: PANEL, r: 690, g: [[16, 34, 330], [12, null, 2.72, 0], [20, null, -0.35, 0]] }],
    [{ a: 0, r: 716, g: [[24, -100, 330], [18, null, 0.5, 0], [12, null, 2.2, 0]] }, { a: 1.22, r: 716, g: [[22, 0, 420], [12, null, 1.4, 0]] }, { a: -1.22, r: 716, g: [[22, 0, 900], [12, null, -1.4, 0]] }],
    [{ a: 1.22, r: 716, g: [[24, 0, 700], [12, null, 1.9, 0]] }, { a: -1.22, r: 716, g: [[24, 0, 500], [14, null, 1.2, 0]] }],
    [{ a: 0, r: 716, g: [[18, 90, 380], [24, null, 2.7, 0], [10, null, 1.2, 0]] }, { a: 0.98, r: 716, g: [[16, 0, 1000]] }, { a: -0.98, r: 716, g: [[16, 0, 240]] }],
    [{ a: 0, r: 716, g: [[26, 40, 460], [14, null, 2.6, 0], [12, null, 0.3, 0]] }, { a: 1.22, r: 716, g: [[24, 0, 800], [12, null, -1.4, 0]] }, { a: -1.22, r: 716, g: [[24, 0, 600], [12, null, 1.6, 0]] }]
  ];
  for (const b of TRAINS) for (const t of b) t.g.forEach((g, i) => { if (g[1] === null) { const [n, , be, k] = g, h = t.g[k], d = rOf(n) + rOf(h[0]); g[1] = h[1] + cos(be) * d; g[2] = h[2] + sin(be) * d; g[3] = k; g[4] = be; } });
  function trainItems(items, c, P, B, b, T) {
    const q = clockAt(b, T), w = warm(b, T); TRAINS[b].forEach((t, ti) => { const Q = []; t.g.forEach(([n, x, y, k, be], i) => {
      Q[i] = i ? meshed(Q[k], t.g[k][0], n, be) : q * tau / n + 0.13; const u = unit(w * 1.5 - 0.25 * noise(i * 3 + ti * 7 + b)), at = onWall(t.a, t.r, x, y + b * H), sway = u * (0.03 * sin(T * 0.8 + i) + (T > 147 ? (T - 147) * 0.12 : 0)), look = gearLook(FIVE[(i * 2 + ti + b) % 5], u, u, i + ti);
      const s = lerp(1, 0.86, u) * (1 + 0.05 * u * (T > 147.6 ? pulse(T - 0.05) : 0)); items.push(...faces(c, P, gearSeen(P, at, n, rOf(n), u, { spoke: n > 15, deep: 24, grow: n > 15 ? 0.3 : 1.2 }), { at: add(at, app(RY(t.a), [0, 0, -16 * i * u])), R: mul(RY(t.a), RZ(Q[i] + sway)), scale: s }, B, { look })); if (t.r < 710 || abs(P.pos[1] - at[1]) < 900) items.push(...faces(c, P, axleM(), { at: onWall(t.a, t.r + 20, x, y + b * H), R: RY(t.a) }, B, { look: wallL }));
    }); });
  }
  const axleM = lazy(() => move(lathe([[15, -60], [15, 0]], 8, 'rail'), { turn: [-PI / 2, 0, 0] }));
  // The two chains of small gears that carry the winding up the whole tower, tooth into tooth. The helix takes every other one.
  const CN = 10, CR = rOf(CN), CY0 = 128, COUNT = floor((TOP - CY0 - 30) / (2 * CR)), colY = j => CY0 + j * 2 * CR, colTurn = (j, T) => { const b = clamp(floor(colY(j) / H), 0, 4), q = clockAt(b, T) * tau / CN; return (j % 2 ? -q : q + PI / CN) + PI / 2; };
  const colAt = (s, j) => onWall(s ? COLA : -COLA, COLR, 0, colY(j), -14);

  // One floor's wall and what hangs on it. big numbers: how far up we are.
  const DIGIT = ['0100100', '1011101', '1011011', '0111010'], SEGS = [[0, 1, 1, 1], [0, 0.5, 0, 1], [1, 0.5, 1, 1], [0, 0.5, 1, 0.5], [0, 0, 0, 0.5], [1, 0, 1, 0.5], [0, 0, 1, 0]];
  const FIGY = b => b ? 1060 : 800, FIG = [[2, 5], [0, 2, 3, 4, 6], [0, 2, 3, 5, 6], [1, 2, 3, 5], [0, 1, 3, 5, 6]];
  function number(c, P, b, w, lit) { const col = tint(tint('#46525c', '#b9c8d4', lit), LIME, w), s = 92, y0 = b * H + FIGY(b); for (const k of FIG[b]) { const [x0, y1, x1, y2] = SEGS[k], hz = y1 === y2, p = (x, y) => onWall(0, WALL - 24, (x - 0.5) * s, y0 + y * s * 1.7); const g = 9, X0 = (x0 - 0.5) * s, X1 = (x1 - 0.5) * s, Y0 = y0 + y1 * s * 1.7, Y1 = y0 + y2 * s * 1.7; flat(c, P, (hz ? [[X0 + g, Y0 - g], [X1 - g, Y0 - g], [X1 - g, Y0 + g], [X0 + g, Y0 + g]] : [[X0 - g, Y0 + g], [X0 + g, Y0 + g], [X0 + g, Y1 - g], [X0 - g, Y1 - g]]).map(([x, y]) => onWall(0, WALL - 24, x, y)), rgba(col, 0.9)); } }
  const DIALS = [[[0, 1000, 1.05], [PANEL, 640, 0.8, 0]], [[0, 860, 1.15], [0.99, 1000, 0.8], [-0.99, 520, 0.8]], [[0.99, 380, 0.8], [-0.99, 960, 0.8]], [[0, 860, 1.15], [0.99, 480, 0.8], [-0.99, 760, 0.8]], [[0, 880, 1.15], [0.99, 420, 0.8], [-0.99, 1000, 0.8]]];
  const dialAt = (b, i) => { const [a, y, s, x = 0] = DIALS[b][i]; return { at: onWall(a, 730, x, b * H + y), R: RY(a), s }; };
  function dialItem(items, c, P, B, D, w, show, t, o) { const fs = faces(c, P, dialM(), { at: D.at, R: D.R, scale: D.s }, B, { look: glassL()[round(8 * w)] }); if (fs.length) items.push({ d: away(P, D.at) - 14, draw: () => { paint(fs); readout(c, P, D.at, D.R, D.s, show, t, o); } }); }
  function floorScene(c, P, T, b, L, o = {}) {
    const w = warm(b, T), items = [], O = [0, b * H, 0], lit = awake(b, T), B = beams(L, P.pos);
    casing(c, P, wallM()[b], O, B); paint(faces(c, P, ribsM(), { at: O }, B, { look: wallL })); if (b !== 2) number(c, P, b, w, lit);
    if (b === 3) veins(c, P, T); if (b === 0) { crack(c, P, T); shoot(c, P, T); }
    trainItems(items, c, P, B, b, T); const sh = shows(b, T), odd = b ? 0 : hold(T, 35.1, 35.6, 41.4, 42.2); DIALS[b].forEach((_, i) => dialItem(items, c, P, B, dialAt(b, i), max(w, i ? odd * 0.6 : 0), i && odd > 0 ? { gear: sh.gear * (1 - 0.86 * odd), beat: odd } : sh, T + i * 0.37, { n: b ? [26, 12, 16][i] : i ? scanned(T) : 26, fade: b || !i ? 1 : scanFade(T), col: b ? ['#fff0a0', '#ffd98a', '#9af0d0'][i] : LIME }));
    if (o.more) o.more(items, B); paint(items);
  }
  function ledge(c, P, T, b, L, low) {
    casing(c, P, b ? ledgeM() : floorM(), [0, b * H, 0], beams(L, P.pos)); if (!b) return;
    // A row of small lamps in the lip, floor by floor: cold when the machine wakes, warm when it lives.
    const n = LITE ? 14 : 28, lit = awake(b, T), w = warm(b, T), col = tint(tint('#2a343c', '#dff0ff', lit), '#ffe9a0', w), dim = hush(T); for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * tau, p = (x, y) => [sin(a) * (LIP - 1) + cos(a) * x, b * H + y, cos(a) * (LIP - 1) - sin(a) * x]; if (dot([-sin(a), 0, -cos(a)], sub(P.pos, p(0, 0))) > 0) flat(c, P, [p(-20, -7), p(20, -7), p(20, 7), p(-20, 7)], tint(col, '#46505a', 0.6 * dim)); }
  }
  // The crack low on the right that the drop comes in by: grey daylight.
  const CRACK = [[96, 1130], [114, 1092], [90, 1050], [112, 1012], [94, 975], [102, 940]];
  function crack(c, P, T) { const p = ([x, y], k) => onWall(PANEL, WALL - 6, x + k, y), sun = rise(T, 149, 153), a = max(sun, 0.35 + 0.65 * hold(T, 27.5, 30, 36, 44)), wd = [0, 9, 13, 10, 11, 3]; flat(c, P, [...CRACK.map((q, i) => p(q, -wd[i])), ...[...CRACK].reverse().map((q, i) => p(q, wd[5 - i]))], tint('#7d8c98', tint('#eef6fc', '#fff0b8', sun), a)); if (T > 27 && T < 50 || sun > 0) lay(c, () => { spot(c, P, p([100, 1030], 0), 190, sun ? '#ffe6a0' : '#cfe2f0', 0.5 * a); if (sun > 0) for (let k = 0; k < 4; k++) { const e = k * 26, q = [[92 - e * 0.3, 1125 + e * 0.4], [112 + e * 0.2, 940 - e], [-150 + e, 180 - e], [-300 - e, 470 + e]].map(([x, y], i) => P.proj(onWall(PANEL, WALL - (i < 2 ? 8 : 160), x, y))); if (q.every(Boolean)) { const g = c.createLinearGradient((q[0][0] + q[1][0]) / 2, (q[0][1] + q[1][1]) / 2, (q[2][0] + q[3][0]) / 2, (q[2][1] + q[3][1]) / 2); g.addColorStop(0, rgba('#ffe9ac', 0.13 * sun)); g.addColorStop(1, rgba('#ffe9ac', 0)); poly(c, q.map(s => [s[0], s[1]]), g); } } }); }
  // A shoot that comes in by the crack once there is something to come in for: round the dial, leaf by leaf.
  const SHOOT = lazy(() => list(27, i => { const u = i / 26; return [lerp(100, -96, rise(u, 0, 0.75)) + 26 * sin(u * 13) - 20 * u, lerp(955, 470, u)]; }));
  function shoot(c, P, T) { const g = rise(T, 150, 160); if (g <= 0.02) return; const S = SHOOT(), n = max(2, ceil(27 * g)), pt = ([x, y], z = 8) => P.proj(onWall(PANEL, WALL - z, x, y)), q = S.slice(0, n).map(p => pt(p)); if (q.some(s => !s)) return; const w = P.f / q[0][2]; line(c, q.map(s => [s[0], s[1]]), '#2f7a3c', 9 * w); line(c, q.map(s => [s[0], s[1]]), '#7ccf5a', 3.4 * w); for (let i = 2; i < n; i += 2) { const k = rise(g * 27 - i, 0, 3), d = i % 4 ? 1 : -1, [x, y] = S[i], a = d * 0.9 + 0.12 * sin(T * 1.1 + i), L = 55 * k; if (L < 3) continue; const e = [x + d * cos(a * 0.5) * L, y + 0.55 * L], m = [x + d * 0.4 * L, y + 0.62 * L], m2 = [x + d * 0.62 * L, y + 0.02 * L], A = pt([x, y]), M1 = pt(m, 14), E1 = pt(e, 20), M2 = pt(m2, 14); if (!A || !M1 || !E1 || !M2) continue; blade(c,A,M1,E1,M2); } }
  // The veins that grow out of the arms' feet over floor three's wall.
  const VEINW = lazy(() => { const o = [], go1 = (a, y, d, l, k, t) => { const q = [[a, y]]; for (let i = 0; i < 4; i++) { d += (noise(k * 7.3 + i * 3) - 0.5) * 0.7; a += cos(d) * l / 4 / WALL; y += sin(d) * l / 4; q.push([a, y]); } o.push({ q, t, k }); if (t < 4) { go1(a, y, d + 0.42, l * 0.8, k * 2 + 1, t + 1); go1(a, y, d - 0.5, l * 0.76, k * 2 + 2, t + 1); } }; for (const s of sides) { go1(s * 1.36, 760, s > 0 ? PI - 0.9 : 0.9, 300, 1 + (s > 0 ? 3 : 0), 0); go1(s * 1.36, 700, s > 0 ? PI + 0.8 : -0.8, 260, 2 + (s > 0 ? 3 : 0), 0); } return o.filter(b => b.q.every(([, y]) => y > 50 && y < H - 50)); });
  function veins(c, P, T) { const u = rise(T, 100.2, 105.4) * 6; if (u <= 0) return; const dim = 1 - 0.6 * hush(T); for (const b of VEINW()) { const f = unit(u - b.t); if (f <= 0) continue; const n = max(2, ceil(b.q.length * f)), pts = []; let z = 0; for (let i = 0; i < n; i++) { const s = P.proj([sin(b.q[i][0]) * (WALL - 27), 3 * H + b.q[i][1], cos(b.q[i][0]) * (WALL - 27)]); if (!s) break; pts.push([s[0], s[1]]); z = s[2]; } if (pts.length < 2) continue; const w = (20 - 3.4 * b.t) * P.f / z, col = FIVE[(b.k + b.t) % 5], fl = 0.75 + 0.25 * pulse(T - b.t * 0.08); line(c, pts, rgba(deep(col, 0.45), 0.9), w * 1.5); line(c, pts, rgba(col, 0.95 * dim * fl), w); line(c, pts, rgba(light(col, 0.5), 0.6 * dim), w * 0.3); } }
  // ---- The barrel the key winds: a flat wheel whose upright teeth drive the left chain. ----
  const BN = 32, BR = rOf(BN), BARY = 18, BAR = onWall(-COLA, 629 - BR, 0, BARY);
  const barrelM = lazy(() => { const t = []; for (let i = 0; i < BN; i++) { const a = i / BN * tau, M = block0(MOD * 1.45, 24, 15, 'lip', { bevel: 0 }); t.push({ V: M.V.map(([x, y, z]) => { const k = 1 - 0.38 * y / 24; return [sin(a) * (BR + z) + cos(a) * x * k, 40 + y, cos(a) * (BR + z) - sin(a) * x * k]; }), F: M.F.map(f => ({ ...f, n: f.n && app(RY(a), f.n), N: f.N && f.N.map(q => app(RY(a), q)) })) }); }
    return join(lathe([[BR + 16, -16], [BR + 16, 40]], 32, 'rail'), annulus(66, BR + 16, 40, 1, i => i % 2 ? 'rib' : 'lip', 32), lathe([[66, 40], [66, 62], [56, 70]], 20, 'brass', { hard: true }), annulus(0, 56, 70, 1, 'brass', 16), ...t); });
  const slotM = lazy(() => wind({ V: [[-38, 0, -11], [38, 0, -11], [38, 0, 11], [-38, 0, 11]], F: [{ v: [0, 1, 2, 3], n: [0, 1, 0], m: 'dark', bias: 4 }] }));
  const barTurn = T => 0.22 - clockAt(0, T) * tau / BN;
  LATER.push(SHOOT, wallM, ribsM, ledgeM, floorM, daisM, daisR, railM, dialM, glassL, PRINT, VEIN, VEINW, barrelM, slotM, axleM);

  // ---- The eyes. A steel ball on a bent stalk, a glass with a ring of light in it, two lids. They do the acting for the fortress. ----
  const EYER = 34, eyeL = { ...wallL, steel: mats.metal('#637790', { metal: 0.5, spec: 0.9 }), brass: mats.metal('#ffa636', { metal: 0.55, spec: 0.9 }), lid: mats.metal('#aab6bf', { metal: 0.4, spec: 0.8 }), lidB: mats.metal('#f9b44a', { metal: 0.45, spec: 0.8 }), glass: mats.paint('#0b1218', { spec: 0.9, gloss: 70 }) };
  const eyeM = lazy(() => join(ball(EYER, 'steel', 14, 8), move(lathe([[20, 0], [27, 0], [27, 9], [23, 13], [20, 11]], 14, 'rim'), { at: [0, 0, -25], turn: [-PI / 2, 0, 0] }), over(wind({ V: list(12, i => [cos(i / 12 * tau) * 21, sin(i / 12 * tau) * 21, -32]), F: [{ v: list(12, i => i), n: [0, 0, -1], m: 'glass' }] }), 4), move(lathe([[13, 0], [13, 16], [9, 20]], 8, 'dark'), { at: [0, 0, 26], turn: [PI / 2, 0, 0] })));
  const lidHold = new Map(); // a lid from angle a0 to a1 over the front (0 is straight ahead, up is +)
  function lidM(a0, a1) { a0 = round(a0 * 24) / 24; a1 = round(a1 * 24) / 24; const id = a0 + ',' + a1; let M = lidHold.get(id); if (M) return M; const nu = LITE ? 7 : 10, nv = LITE ? 3 : 4, V = [], F = [], N = [], r = 40; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const u = PI * i / nu, v = lerp(a0, a1, j / nv), n = [cos(u), sin(u) * sin(v), -sin(u) * cos(v)]; N.push(n); V.push([n[0] * r * 0.94, n[1] * r, n[2] * r]); } for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const v = [i * (nv + 1) + j, (i + 1) * (nv + 1) + j, (i + 1) * (nv + 1) + j + 1, i * (nv + 1) + j + 1]; F.push({ v, N: v.map(k => N[k]), m: 'lidm', bias: 16 }); } M = wind({ V, F }); lidHold.set(id, M); return M; }
  // e: { base, at, to (what it looks at), open, wide (pupil), slant, tilt, warm 0-1, s, brass, power, bend }
  function eyeItem(items, c, P, B, e) {
    const s = e.s || 1, R = mul(lookR(sub(e.to, e.at)), RZ(e.tilt || 0)), F = app(R, [0, 0, -1]), look = { ...eyeL, rim: e.brass ? eyeL.brass : eyeL.lip, lidm: e.brass ? eyeL.lidB : eyeL.lid, steel: eyeL.steel };
    if (away(P, e.at) > (LITE ? 1250 : 2400)) { // from afar: a ball, a stalk and a light
      const q = P.proj(e.at), b0 = P.proj(e.base); if (!q || !b0 || abs(q[0]) > seen.x1 + 40 || abs(q[1]) > seen.y1 + 40) return; const k = s * P.f / q[2], w = e.warm || 0; items.push({ d: away(P, e.at), draw: () => { const h = P.proj(add(mid(e.base, e.at, 0.45), [0, 70, 0])); line(c, h ? [b0, h, q].map(v => [v[0], v[1]]) : [b0, q].map(v => [v[0], v[1]]), '#4b5660', 13 * k); disc(c, q[0], q[1], EYER * k, '#8492a0'); disc(c, q[0] - 6 * k, q[1] - 9 * k, 22 * k, '#a9b7c2'); const f = dot(F, sub(P.pos, e.at)) / away(P, e.at), pw = e.power ?? 1; if (f > 0.1) { const m = P.proj(add(e.at, F, 30 * s)); if (!m) return; disc(c, m[0], m[1], 21 * k * f ** 0.4, '#0b1218'); const o2 = unit(e.open ?? 1), col = tint(ICE, '#ffc766', w); disc(c, m[0], m[1], 14.5 * k * f ** 0.4 * (0.4 + 0.6 * o2), rgba(tint('#26323a', col, pw), 1)); disc(c, m[0], m[1], 6 * k, '#05090d'); if (pw > 0.05) lay(c, () => glow(c, m[0], m[1], 60 * k, col, 0.42 * pw * o2)); } } }); return;
    }
    const neck = at3(e.at, R, s, [0, 0, 44]), m1 = add(mid(e.base, neck, 0.45), [0, e.bend ?? 70, 0]), dir = norm(sub(e.base, [0, e.base[1], 0])), b2 = add(neck, F, -30 * s), pts = list(LITE ? 7 : 11, i => { const u = i / (LITE ? 6 : 10), v = 1 - u; return add(add(mul3(e.base, v * v * v), mid(m1, m1, 0), 3 * v * v * u), add(mul3(b2, 3 * v * u * u), neck, u * u * u)); });
    items.push(...faces(c, P, tube(pts, 7 * s, 6, 'dark'), {}, B, { look })); items.push(...faces(c, P, lathe([[26, 0], [22, 14], [10, 20]], 10, 'rail', { hard: true }), { at: e.base, R: mul(lookR(mul3(dir, -1)), turn(-PI / 2, 0, 0)) }, B, { look }));
    if (e.brass && away(P, e.at) < 980) {
      // Flexible ferrules follow the same curve as the eye, even on its double take.
      for (let i = 1; i < pts.length-1; i++) {
        const d = norm(sub(pts[i+1],pts[i-1]));
        items.push(...faces(c,P,rod(add(pts[i],d,-3),add(pts[i],d,3),8.8*s,i%3 ? 'lip' : 'brass'),{},B,{look}));
      }
    }
    const op = clamp(e.open ?? 1, 0, 1.15), up = op * 1.42, lo = -min(1, op * 1.1) * 1.3, sl = e.slant || 0, front = dot(F, sub(P.pos, e.at)) / away(P, e.at), body = faces(c, P, eyeM(), { at: e.at, R, scale: s }, B, { look }), lids = [faces(c, P, lidM(up, up + 1.5), { at: e.at, R: mul(R, RZ(sl)), scale: s }, B, { look }), faces(c, P, lidM(lo - 1.4, lo), { at: e.at, R: mul(R, RZ(-sl * 0.4)), scale: s }, B, { look })];
    if (!body.length) return; const all = [...body, ...lids[0], ...lids[1]]; items.push({ d: away(P, e.at), draw: () => {
      if (front > 0.05) all.push({ d: away(P, at3(e.at, R, s, [0, 0, -36])) - 7 * s, draw: () => {
        const pw = e.power ?? 1, col = tint(ICE, e.col || '#ffc766', e.warm || 0), Z = -36, q = (x, y) => P.proj(at3(e.at, R, s, [x, y, Z])), disc1 = (r, n = 14) => list(n, i => q(cos(i / n * tau) * r, sin(i / n * tau) * r)), k = (e.wide ?? 1), A = disc1(18), m = q(0, 0); if (!m || A.some(v => !v)) return;
        const px = 18 * s * P.f / m[2], life = e.warm || 0;
        if (px > 1.2 && op > .05) {
          poly(c, A, tint('#101729', col, pw));
          if (px > 6) {
            const plane = (x,y) => at3(e.at,R,s,[x*19,y*19,Z]);
            inlay(c,P,plane,aperture,pw);
            inlay(c,P,plane,honey,pw*life);
          }
          poly(c, disc1(7.4*k), '#01061c', rgba(col,.86), .035*px);
          const h = q(-5,6), h2 = q(5,-5);
          disc(c,h[0],h[1],px*.17,rgba(white,.95));
          disc(c,h2[0],h2[1],px*.08,rgba(white,.75));
          if (px > 8) rim(c,q,18.6,e.brass ? '#ffe289' : '#d6ebff',px*.05);
          lay(c, () => glow(c,m[0],m[1],px*3.4,col,.26*pw*unit(op*2)*unit(front*2)));
        }
      } }); paint(all);
    } });
  }
  // A soft cone of light from an eye to the place it looks at.
  function scanCone(c, P, a, to, r, col, k) { if (k <= 0.02) return; const A = P.proj(a), D0 = P.proj(to); if (!A || !D0) return; const far1 = max(1, hypot(D0[0], D0[1]) / 2600), D = far1 > 1 ? [lerp(A[0], D0[0], 1 / far1), lerp(A[1], D0[1], 1 / far1), D0[2]] : D0, R1 = min(420, r * P.f / D[2]), R0 = 10 * P.f / A[2], an = atan2(D[1] - A[1], D[0] - A[0]) + PI / 2, g = c.createLinearGradient(A[0], A[1], D[0], D[1]); g.addColorStop(0, rgba(col, 0.34 * k)); g.addColorStop(1, rgba(col, 0.08 * k)); lay(c, () => { c.fillStyle = g; c.beginPath(); c.moveTo(A[0] + cos(an) * R0, A[1] + sin(an) * R0); c.lineTo(D[0] + cos(an) * R1, D[1] + sin(an) * R1); c.arc(D[0], D[1], R1, an, an + PI, hypot(D[0] - A[0], D[1] - A[1]) < 1); c.lineTo(A[0] - cos(an) * R0, A[1] - sin(an) * R0); c.closePath(); c.fill(); }); }

  // ---- The master eye fills the lid of the shaft and looks straight down. a: how far its blades are open, 0 to 1. ----
  const OY = TOP, ORIM = 430, lidM2 = lazy(() => join(annulus(ORIM, WALL + 40, OY, -1, i => i % 2 ? 'w1' : 'top'), band(ORIM, OY - 46, OY, -1, 'lip'), annulus(ORIM - 34, ORIM, OY - 46, -1, i => i % 2 ? 'lip' : 'rib', 40), band(ORIM - 34, OY - 46, OY + 10, 1, 'dark')));
  function overseer(c, P, T, L, o) { // o: { open, life, look: [x, z], glad }
    const B = beams(L, P.pos); if (P.pos[1] > OY - 60) return; const p = (r, a, y) => P.proj([sin(a) * r, y, cos(a) * r]);
    paint(faces(c, P, lidM2(), {}, B, { look: wallL }));
    const IY = OY + 60, dx = o.look?.[0] || 0, dz = o.look?.[1] || 0, q = (r, a) => P.proj([dx + sin(a) * r, IY, dz + cos(a) * r]), N = 40, ringP = (r, n = N) => { const v = list(n, i => q(r, i / n * tau)); return v.some(s => !s) ? null : v; };
    const well = list(N, i => p(ORIM - 36, i / N * tau, OY)); if (well.some(s => !s)) return; c.save(); c.beginPath(); well.forEach((s, i) => i ? c.lineTo(s[0], s[1]) : c.moveTo(s[0], s[1])); c.closePath(); c.fillStyle = '#0a1016'; c.fill(); c.clip();
    const lf = o.life || 0, col = tint(ICE, LIME, lf), m = q(0, 0), k = m ? P.f / m[2] : 0, ir = lerp(300, 388, lf), pu = lerp(110, 96 + 22 * pulse(T), lf) * (o.wide || 1);
    if (m && ringP(ir)) {
      const plane = (x,y) => [dx + x*ir, IY, dz + y*ir];
      inlay(c,P,plane,aperture);
      inlay(c,P,plane,bioIris,lf);
      rim(c,(x,y) => P.proj(plane(x,y)),.988,rgba(col,.64),6*k,48);
      const pupil = ringP(pu);
      if (pupil) {
        poly(c,pupil,radial(c,...m.slice(0,2),pu*k,'#010318','#050920','#1d3548'),rgba(col,.9),6*k);
        const h = q(pu*.62,2.4);
        disc(c,h[0],h[1],24*k,'#fffff6f5');
        disc(c,h[0]+27*k,h[1]+26*k,8*k,'#ffffffdd');
      }
      lay(c,()=>glow(c,m[0],m[1],560*k,col,.13+.06*lf));
    }
    // The blades: a ring of steel leaves, each edge laid against the next, that turn as they close.
    const n = 10, ap = max(0, o.open) * 402, tw = 1.25 - 0.95 * o.open, li = tint('#405772', '#7fb06a', lf * 0.8);
    if (ap < 396) for (let i = 0; i < n; i++) { const a0 = i / n * tau + tw, a1 = a0 + tau / n, o0 = i / n * tau + 0.2 * o.open, r = ap / cos(PI / n), v = [p(r, a0, OY + 14), p(r, a1, OY + 14), p(ORIM, o0 + tau / n, OY + 4), p(ORIM, o0 + tau / n / 2, OY + 4), p(ORIM, o0, OY + 4)]; if (v.some(s => !s)) continue; const sh = 0.5 + 0.5 * cos((i / n) * tau - 0.8), g0 = P.proj([0, OY, 0]), C1 = v[3], gr = c.createLinearGradient(C1[0], C1[1], g0[0], g0[1]); const lt = (0.35 + 0.65 * (o.lit ?? 1)) * (0.55 + 0.45 * sh); gr.addColorStop(0, deep(li, 1 - 0.55 * lt)); gr.addColorStop(1, deep(li, 1 - lt)); poly(c, v.map(s => [s[0], s[1]]), gr); line(c, [v[0], v[1]].map(s => [s[0], s[1]]), rgba('#e4eef4', 0.75 * lt), 6 * k); line(c, [v[1], v[2]].map(s => [s[0], s[1]]), rgba('#1c262e', 0.8), 5 * k); if (lf > 0.02) line(c, [v[3], mid([...v[0].slice(0, 2), 0], [...v[1].slice(0, 2), 0], 0.5)].map(s => [s[0], s[1]]), rgba(FIVE[i % 5], 0.8 * lf), 9 * k); }
    c.restore();
  }

  // Keep the light of the nucleus visible through a watery membrane.
  const cytoplasm = rosette(c => {
    disc(c,0,0,124,radial(c,0,0,126,'#fcfff99c','#fffaca25','#7f1f3518','#08275753','#c7ffff26'));
    circle(c,0,0,120,'#defffab8',2.5);
    for (let i=0;i<58;i++) {
      const a=2.4*i, r=43+66*noise(i*81), x=r*cos(a), y=r*sin(a), s=1+4*noise(i+8);
      disc(c,x,y,s,'#44165162'); disc(c,x-1,y-1,s*.8,'#fffadabf');
    }
    for (const r of [38,45,52]) circle(c,0,0,r,'#ffffc788',2);
    c.beginPath(); c.ellipse(-55,-77,33,13,-.64,0,tau); c.fillStyle='#fffdefcd'; c.fill();
    disc(c,-86,-46,6,'#ffffffd9');
    c.beginPath(); c.arc(0,0,106,.3,1.24); c.strokeStyle='#caffffad'; c.lineWidth=5; c.stroke();
  });
  LATER.push(cytoplasm);
  function membrane(c,P,o,k,X1,d,sq) {
    const r = k*o.r;
    if (r < 6) return;
    const split = d > .05;
    for (const side of split ? sides : [0]) {
      const a=P.proj(add(o.at,X1,side*d*o.r/2));
      if (!a) continue;
      const size = (split ? .38+.62*rise(d,.1,2) : 1)*r;
      c.save(); c.globalAlpha *= (split ? .43+.57*rise(d,.4,2) : 1)*rise(r,6,20);
      c.translate(a[0],a[1]); c.scale(1/sqrt(sq),sq);
      c.drawImage(cytoplasm(),-size,-size,2*size,2*size);
      c.restore();
    }
  }
  // The glints sit on the strands, so they travel with the twist and
  // disappear behind rungs, the press and the robot in the same depth sort.
  function filament(c,p,{px}) {
    const width = px*seen.px;
    if (width < (LITE ? 22 : 8)) return;
    c.globalAlpha *= rise(width,8,19);
    panel(c,p,0,0,1,1,wash(c,p(0,.5),p(1,.5),'#36134926','#ffffff44','#fafaff05'));
    line(c,[p(.32,0),p(.32,1)],'#fff7dd91',px*.06);
    if (width>15) {
      const a=p(.57,.25);
      disc(c,a[0],a[1],px*.069,'#fff8e8cd');
    }
  }
  function rail(c,p) {
    const a=p(0,0), b=p(0,1), d=p(1,0), w=hypot(b[0]-a[0],b[1]-a[1]);
    if (hypot(d[0]-a[0],d[1]-a[1]) < w || w < 2) return;
    panel(c,p,0,0,1,1,wash(c,a,b,'#213645ab','#fffcd32b','#fffdee7e','#02203f91'));
    panel(c,p,.04,.67,.96,.81,'#243251ca');
    for (const u of [.12,.88]) {
      panel(c,p,u-.025,0,u+.025,1,'#bd792ec9');
      panel(c,p,u,0,u+.009,1,'#ffec9d');
    }
  }
  function castFrame(m) {
    // The kit shares faces between poses. Keep this finish local to this film.
    return { ...m, F:m.F.map(f => {
      if (f.m !== 'frame' || f.v.length !== 4 || f.d) return f;
      const [a,b,,d]=f.v.map(i=>m.V[i]), across=hypot(...sub(a,b)) > hypot(...sub(a,d));
      return { ...f, d:across ? rail : (c,p)=>rail(c,(u,v)=>p(v,u)) };
    }) };
  }
  function castRig(n) {
    const rig = robotRig(n);
    for (const b in rig.bones) rig.bones[b] = castFrame(rig.bones[b]);
    return rig;
  }
  function blade(c,a,b,d,e) {
    c.beginPath(); c.moveTo(a[0],a[1]); c.quadraticCurveTo(b[0],b[1],d[0],d[1]); c.quadraticCurveTo(e[0],e[1],a[0],a[1]);
    c.fillStyle = wash(c,a,d,'#0b5d50','#36a45c','#faed71'); c.fill();
    const w = hypot(d[0]-a[0],d[1]-a[1]);
    line(c,[a,d],'#fff49ba9',w*.029);
    for (const t of [.22,.39,.56,.73]) {
      const x=mid(a,d,t), v=t+.16;
      for (const m of [b,e]) line(c,[x,mid(mid(a,m,v),mid(m,d,v),v)],'#fcffae80',w*.016);
    }
  }

  // ---- The cage: the season's part, the chest frame (5), as the fortress's trap. Middle at 0, front at -z. ----
  const CAGEY = 370, cageM = lazy(() => { const M = castFrame(robot([5])); return { V: M.V.map(v => sub(v, [0, CAGEY, 0])), F: M.F }; }), rigOld = lazy(() => castRig(4)), rigNew = lazy(() => castRig(5));
  const partL = lazy(() => robotLook({ frame: mats.metal('#b1c2da', { metal: 0.5, spec: 1.2 }) }));
  const cageItems = (items, c, P, B, q) => items.push(...faces(c, P, cageM(), { at: q.at, R: q.R || turn(0, q.yaw || 0, 0), scale: RS }, B, { look: partL() }));
  function chain(c, P, a, len) { let k = P.proj(a); if (!k) return; const n = 34; for (let i = 0; i < n; i++) { const y0 = i * 20, p0 = P.proj([a[0], a[1] + y0, a[2]]), p1 = P.proj([a[0], a[1] + y0 + 17, a[2]]); if (y0 > len || !p0 || !p1) break; const w = P.f / p0[2]; line(c, [p0, p1].map(s => [s[0], s[1]]), '#46525c', (i % 2 ? 11 : 6) * w); line(c, [p0, p1].map(s => [s[0], s[1]]), '#9fb0bc', (i % 2 ? 5 : 2) * w); } }

  // ---- Life. A cell is a clear ball with a bright nucleus; two that are not yet apart share one skin. ----
  const cellHold = new Map();
  function pearM(d) { // two balls of radius 1, d apart along x, joined by a neck that thins as they part
    d = round(d * 30) / 30; let M = cellHold.get(d); if (M) return M; const n = LITE ? 17 : 24, neck = max(0, 1 - d / 2.05), prof = []; for (let i = 0; i <= n; i++) { const u = i / n, x = lerp(-d / 2 - 1, d / 2 + 1, 0.5 - 0.5 * cos(u * PI) * (1 - 0.0)), r1 = sqrt(max(0, 1 - (abs(x) - d / 2) ** 2)), ins = abs(x) < d / 2 ? 1 : 0; let r = abs(x) > d / 2 ? r1 : max(r1, neck ** 0.7 * (0.55 + 0.45 * (abs(x) / (d / 2 || 1)) ** 2)); prof.push([max(0.001, r), x]); } M = move(lathe0(prof, LITE ? 14 : 20, 'cell'), { turn: [0, 0, -PI / 2] }); cellHold.set(d, M); return M;
  }
  const cellLook = lazy(() => new Map()), cellL = col => { let L = cellLook().get(col); if (!L) cellLook().set(col, L = { cell: mats.paint(col, { emit: 0.21, spec: 0.96, gloss: 40, wrap: 0.3, rim: 0.7, alpha: 0.92 }), core: mats.glow(light(col, 0.55)) }); return L; };
  const nucM = lazy(() => ball(1, 'core', 10, 6));
  // One cell or a pair about to part: at, r, d (how far apart, in radii), dir (along which line), squash.
  function cellItem(items, c, P, B, o) {
    const d = o.d || 0, X1 = norm(o.dir || [1, 0, 0]), Z = norm(cross(X1, abs(X1[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0])), Y1 = cross(Z, X1), R = [X1[0], Y1[0], Z[0], X1[1], Y1[1], Z[1], X1[2], Y1[2], Z[2]], L = cellL(o.col), sq = o.sq || 1;
    const M = pearM(d), S = { V: M.V.map(v => [v[0] * o.r * (sq === 1 ? 1 : 1 / sqrt(sq)), v[1] * o.r * sq, v[2] * o.r * (sq === 1 ? 1 : 1 / sqrt(sq))]), F: M.F }, skin = faces(c, P, S, { at: o.at, R }, B, { look: L });
    items.push({ d: away(P, o.at) + (o.back || 0), draw: () => { const pul = o.pul ?? 0, m = P.proj(o.at); if (!m) return; const k = P.f / m[2]; lay(c, () => { for (const s of d > 0.05 ? sides : [0]) { const q = P.proj(add(o.at, X1, s * d / 2 * o.r)); if (q) glow(c, q[0], q[1], o.r * (3 + 1.1 * pul) * k, o.col, (0.4 + 0.35 * pul) * (s ? 0.5 + 0.5 * unit(d / 2) : 1)); } }); for (const s of d > 0.05 ? sides : [0]) { const at = add(o.at, X1, s * d / 2 * o.r); paint(faces(c, P, nucM(), { at, scale: o.r * (0.36 + 0.12 * pul) }, B, { look: L })); } paint(skin); membrane(c,P,o,k,X1,d,sq); lay(c, () => { for (const s of d > 0.05 ? sides : [0]) { const q = P.proj(add(o.at, X1, s * d / 2 * o.r)); if (q) glow(c, q[0], q[1], o.r * (0.9 + 0.5 * pul) * k, light(o.col, 0.5), (0.55 + 0.4 * pul) * (s ? 0.5 + 0.5 * unit(d / 2) : 1)); } }); } });
  }

  // ---- The helix. Two living strands round the axis and the gears it takes as rungs. ----
  const HR = 178, PITCH = 900, BASEY = DAIS + 8, RUNG = 120, RUNGS = 43, rungY = i => 120 + RUNG * i;
  const climb = route([[63, [60]], [65, [240]], [67.6, [950]], [70.2, [1950]], [72.6, [2800]], [79, [2920]], [82.6, [3420]], [84.8, [4250]], [91.5, [4350]], [95.4, [4900]], [97.6, [5440]], [105, [5530]], [109.2, [6150]], [109.9, [6385]], [110.5, [6300]], [112.6, [6340]], [115.4, [6060]], [118, [6040]]]), tipY = T => climb(T)[0];
  // The helix is a building plan, and what it builds hangs in it under the cage: BODY down from the tip to the soles. The height of
  // those soles: up with the tip, then, in the silence, all the way down the shaft and onto the dais.
  const BODY = 631, sink = route([[120.6, [6040 - BODY]], [122.8, [4880]], [126, [3300]], [131, [1450]], [133.2, [640]], [135, [115]], [136.2, [DAIS + 1]]]), soleY = T => T < 119 ? tipY(T) - BODY : sink(T)[0];
  const roomy = (y, T) => 0.2 * hold(T, 64, 68, 133.2, 137) * bell(y - soleY(T) - 260, 330);
  const spinR = route([[62, [0]], [72, [3.4]], [80, [6]], [90, [8.8]], [97.6, [10.86]], [98.4, [10.91]], [99.4, [10.91]], [103.6, [10.91]], [104.6, [10.91]], [110, [13.05]], [115.5, [14.4]], [120, [15]], [133.2, [16.7]]]), spinAt = T => spinR(T)[0], unwindU = T => rise(T, 133.2, 139.2);
  const twist = (y, T) => { const u = unwindU(T); return lerp(spinAt(min(T, 133.2)) + tau / PITCH * (y - BASEY), 5.5 * PI, u); };
  const pinch = (y, T) => 0.42 * hold(T, 72.7, 73.6, 76.6, 78.8) * bell(y - (1.5 * H), 190) + 0.2 * hold(T, 86, 86.15, 87.4, 89.4) * bell(y - 2.5 * H, 260) + 0.3 * hold(T, 98.6, 99.4, 101.6, 104) * bell(y - 3.5 * H, 120);
  const push1 = (y, T) => -150 * hold(T, 86, 86.18, 87.5, 89.6) * bell(y - 2.5 * H, 420) - 34 * hold(T, 90.1, 90.3, 90.6, 91.4) * bell(y - 2.5 * H, 420); // how far the press shoves it toward us
  const swellAt = (y, T) => { let s = 0; const v = 1500, t0 = min(118.3, floor(T / BEAT + 1e-6) * BEAT); for (let i = 0; i < 4; i++) { const t = T < 126 ? t0 - i * BEAT : T > 147.6 ? 147.6 + (floor((T - 147.6) / BEAT) - i) * BEAT : i ? -99 : 131.6; if (T >= t && t > 0) s += bell(y - (T - t) * v + 420, 150); } return s; };
  const strandR = (y, T) => { const tip = tipY(T), t = T < 133 ? unit((tip - y) / 260) : 1, k = t * t * (3 - 2 * t), u = unwindU(T); return lerp(74, HR * (1 - pinch(y, T) + roomy(y, T)) * (1 + 0.05 * swellAt(y, T)), k) + u * (250 + 70 * bell(y - 900, 700)); };
  function strandAt(s, y, T) { const a = twist(y, T) + s * PI, r = strandR(y, T); return [sin(a) * r, y, cos(a) * r + push1(y, T) + unwindU(T) * 90]; }
  const hueAt = (s, y, T) => { const u = frac((y + s * 450 - T * 60) / 1500) * 5, i = floor(u), v = u - i, k = unit((v - 0.3) / 0.4); return tint(FIVE[i % 5], FIVE[(i + 1) % 5], round(k * 30) / 30); };
  const strandL = new Map(), strandMat = col => { let m = strandL.get(col); if (!m) strandL.set(col, m = mats.paint(col, { emit: 0.17, spec: 1.3, gloss: 22, wrap: 0.22, rim: 0.78 })); return m; };
  function strandMesh(s, T, y0, y1, k = 1) {
    const st = (LITE ? 50 : 40) * k, n = k > 1 ? 5 : LITE ? 7 : 9, V = [], F = [], N = [], Y = []; for (let y = max(BASEY, BASEY + floor((y0 - BASEY) / st + 0.001) * st); y < y1; y += st) Y.push(y); Y.push(y1); if (Y.length < 2) return null; if (Y[Y.length - 1] - Y[Y.length - 2] < 4) Y.splice(Y.length - 2, 1);
    Y.forEach((y, i) => { const p = strandAt(s, y, T), d = norm(sub(strandAt(s, y + 6, T), strandAt(s, y - 6, T))), A = norm(cross(d, [p[0] + 0.01, 0, p[2]])), C = cross(A, d), r = 17 * (1 + 0.36 * swellAt(y, T)) * (y > y1 - 60 && T < 133 && y1 > tipY(T) - 2 ? lerp(1, 0.55, unit((y - y1 + 60) / 60)) : 1); for (let k = 0; k < n; k++) { const a = k / n * tau, q = add(mul3(A, cos(a)), C, sin(a)); N.push(q); V.push(add(p, q, r)); } });
    for (let i = 0; i < Y.length - 1; i++) { const m = strandMat(hueAt(s, Y[i], T)); for (let k = 0; k < n; k++) { const v = [i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k]; F.push({ v, N: v.map(j => N[j]), m, d: k%2 ? null : filament }); } } const M = wind({ V, F }); return M;
  }
  // When the tip passes a rung, its gear is already on the way from the chain on the wall.
  const DOCK = lazy(() => list(RUNGS, i => { let t = 63; while (t < 118 && tipY(t) < rungY(i) + BODY + 75) t += 0.05; return t + 0.15; })), FLY = 1.05;
  const FROM = lazy(() => list(RUNGS, i => [i % 2, clamp(round((rungY(i) - CY0) / (2 * CR)), 0, COUNT - 1)])), TAKEN = lazy(() => new Map(FROM().map(([s, j], i) => [s + ':' + j, i])));
  // On its way down the body sends each rung aside before it gets there, onto the strand it hangs from.
  const ASIDE = lazy(() => list(RUNGS, i => { let t = 120; while (t < 135 && soleY(t) > rungY(i) + 430) t += 0.05; return t; }));
  const SIDE = lazy(() => ASIDE().map((t, i) => strandAt(0, rungY(i), t)[2] > 0 ? 0 : 1)); // the strand that is behind it then, so that no gear swings across the robot
  const rungBloom = (i, T) => rise(T, 135 + 0.12 * (i % 9), 138.4 + 0.12 * (i % 9)) * (rungY(i) < 2400 ? 1 : 0);
  function rungAt(i, T) { // where rung i's gear is, and how far it has docked
    const y = rungY(i), u = go(T, DOCK()[i] - FLY, DOCK()[i]), A = strandAt(0, y, T), D = strandAt(1, y, T), un = unwindU(T), C = mid(A, D, 0.5), X1 = norm(sub(A, D)), R = [X1[0], 0, -X1[2], 0, 1, 0, X1[2], 0, X1[0]], q = colTurn(FROM()[i][1], min(T, DOCK()[i] - FLY));
const gone = rise(T, ASIDE()[i], ASIDE()[i] + 0.7), w = unit(un * 1.6);
    if (un > 0 || gone > 0) { const s = SIDE()[i], S = s ? D : A, out = mid(add(S, X1, (s ? -1 : 1) * (CR + 12)), add(S, [0, 0, -22]), w); return { at: mid(C, out, max(w, gone)), R: mixR(mul(R, RZ(q)), mul(turn(-0.25, 0, 0), RZ(q + T * 0.1)), w), u: 1, A, D, un: max(un, gone * 0.14) }; }
    if (u >= 1) return { at: C, R: mul(R, RZ(q)), u, A, D, un }; const [s, j] = FROM()[i], H0 = colAt(s, j), W = RY(s ? COLA : -COLA), e = u * u * (3 - 2 * u);
    return { at: add(mid(H0, C, e), [0, 60 * sin(PI * u), -90 * sin(PI * u)]), R: mixR(mul(W, RZ(q)), mul(R, RZ(q + (1 - e) * 4)), e), u, A, D, un };
  }
  const rungIn = (i, T) => T > 132.8 && rungY(i) < 1010 ? 0 : 1;
  function helixItems(items, c, P, B, T, y0, y1) {
    const tip = T < 133 ? tipY(T) : TOP - 60; if (T < 62.6) return; y1 = min(y1, tip); if (y1 <= max(y0, BASEY) + 4) return;
    for (const s of [0, 1]) { // coarser further up and down the shaft, on the same marks
      const Z = LITE ? 200 : 100, e = P.pos[1], cut1 = v => BASEY + round((v - BASEY) / Z) * Z, m = [y0, cut1(e - 4400), cut1(e - 1900), cut1(e + 1900), cut1(e + 4400), y1].map(v => clamp(v, y0, y1)); [4, 2, 1, 2, 4].forEach((k, i) => { if (m[i + 1] - m[i] > 3) { const M = strandMesh(s, T, m[i], m[i + 1], k); if (M) items.push(...faces(c, P, M, {}, B)); } }); }
    for (let i = 0; i < RUNGS; i++) { const y = rungY(i); if (y < y0 - 80 || y > y1 + 420 || T < DOCK()[i] - FLY) continue; const q = rungAt(i, T), col = FIVE[(i * 2) % 5], b = rungBloom(i, T); 
      items.push(...faces(c, P, gearSeen(P, q.at, CN, CR * 0.96, b, { far: FAR * 0.62, two: b < 0.5, deep: 20 }), { at: q.at, R: q.R, scale: lerp(1, 0.95, b) }, B, { look: gearLook(col, unit((q.u - 0.5) * 2), b, i) }));
      if (q.u >= 1 && q.un < 0.14) { const w = go(T, DOCK()[i], DOCK()[i] + 0.35) * (1 - rise(q.un, 0, 0.14)), dA = norm(sub(q.A, q.at)); for (const [E1, k] of [[q.A, 0], [q.D, 1]]) { const d = norm(sub(E1, q.at)), L = hypot(...sub(E1, q.at)), a = lerp(L, CR * 0.6, w); if (L > CR * 0.7) items.push(...faces(c, P, tube([add(q.at, d, a), add(q.at, d, L)], 7, 5, strandMat(hueAt(k, y, T))), {}, B)); } } }
  }
  // At the panel the right-hand chain would stand right before the lens: those shots leave it out.
  const closeUp = T => T > 16.2 && T < 24.2 || T > 29.4 && T < 41.6 || T > 126 && T < 131 || T > 158.6;
  function columnItems(items, c, P, L, T, y0, y1) {
    const w = b => warm(b, T), T1 = TAKEN(), BB = L.map(l => beams(l, P.pos)); for (const s of closeUp(T) ? [0] : [0, 1]) for (let j = 0; j < COUNT; j++) { const y = colY(j), at = colAt(s, j), pq = P.view(at), rq = 110 * P.f / max(20, pq[2]); if (pq[2] < -80 || pq[2] > 60 && (abs(P.f * pq[0] / pq[2]) > seen.x1 + rq || abs(P.f * pq[1] / pq[2]) > seen.y1 + rq)) continue; const i = T1.get(s + ':' + j), gone = i !== undefined && T > DOCK()[i] - FLY, W = RY(s ? COLA : -COLA), b = clamp(floor(y / H), 0, 4), B = BB[b], u = i !== undefined && T < 118 ? 0 : unit(w(b) * 1.6 - 0.6 * noise(j * 3 + s));
const slip = s && y > 4 * H + 40 ? max(0, T - KNOCK - 0.7 * noise(j * 5)) : 0; // the knock at the shut eye shakes the right-hand chain off its pegs up there
      if (gone || slip > 0) items.push(...faces(c, P, pegM(), { at: onWall(s ? COLA : -COLA, COLR, 0, y, 7), R: W }, B, { look: wallL })); if (gone || slip > 1.5) continue; if (slip > 0) { const e = 1300 * slip * slip; at[1] -= e; at[0] -= 60 * slip; at[2] -= 90 * slip; }
      items.push(...faces(c, P, gearSeen(P, at, CN, CR, u, { deep: 22 }), { at, R: mul(W, RZ(colTurn(j, T) + 5 * slip)), scale: lerp(1, 0.8, u) }, B, { look: gearLook(FIVE[(j + s) % 5], u, u, j) })); }
  }
  const KNOCK = 109.95, pegM = lazy(() => move(lathe([[9, 0], [9, 16], [6, 19]], 8, 'lip', { hard: true }), { turn: [-PI / 2, 0, 0] }));

  // ---- What the floors do about it. ----
  // One: two grinding wheels on brackets from the walls close on it, tooth by tooth, then stall and open into flowers.
  const GR = 196, GN = 14, GY = 1.5 * H;
  function grinders(items, c, P, B, T) {
    if (T > 131) return; const inn = hold(T, 71.6, 73.4, 77.2, 79.6), u = rise(T, 76.6, 79.8), D = 73.6, spin1 = 1.05 * (T < D ? T - 60 : D - 60 + (T > D + 3 ? 1.5 : (T - D) - (T - D) ** 2 / 6)), jam = hold(T, 74.8, 75.2, 76.2, 77) * 0.045 * sin(T * 23);
    for (const s of sides) { const x = s * lerp(430, 146 + GR, inn), zz = 26 + 190 * u, at = [x, GY, zz], q = s * spin1 + jam + (s > 0 ? PI / GN : 0) + 0.14 * sin(T * 0.7) * u, look = gearLook(s > 0 ? '#ff7ec0' : '#ffd23f', u, u, 1);
      items.push(...faces(c, P, gear(GN, GR, u, { spoke: true, deep: 44, grow: -0.6 }), { at, R: RZ(q) }, B, { look })); const arm1 = move(block0(760 - abs(x) + 30, 64, 40, 'rail', { bevel: 0 }), { at: [(x + s * 760) / 2, GY - 32, zz + 44 + 28] }); items.push(...faces(c, P, arm1, {}, B, { look: wallL })); items.push(...faces(c, P, join(move(lathe([[44, 0], [44, 34]], 12, 'brass', { hard: true }), { turn: [PI / 2, 0, 0] })), { at: [x, GY, zz + 42] }, B, { look: wallL })); }
  }
  // Two: a press on a ram out of the far wall. It lifts off with the living thing's fingerprint on its face.
  const PY = 2.5 * H, PR1 = 300, pressM = lazy(() => join(lathe([[0, 0], [PR1 * 0.9, 0], [PR1, 14], [PR1, 74], [PR1 * 0.86, 96], [150, 104], [118, 130]], LITE ? 20 : 30, i => ['face', 'edge', 'body', 'edge', 'body', 'edge'][i], { hard: true }))), ramM = lazy(() => lathe([[96, 0], [96, 620]], 14, 'ram')), pressL = { face: mats.metal('#a4b0b8', { metal: 0.4, spec: 0.6 }), edge: mats.metal('#c4ced4', { metal: 0.5 }), body: mats.metal('#6c7983', { metal: 0.45 }), ram: mats.metal('#b9c4cb', { metal: 0.6, spec: 1.2 }), ...{} };
  const pressZ = T => { const slam = go(T, 85.55, 86) ** 3, back = rise(T, 87.6, 89.8), again = hold(T, 90.0, 90.5, 90.7, 91.6); return T < 85.55 ? 560 + 60 * hold(T, 84.4, 85.2, 85.5, 85.56) : lerp(lerp(620, 172, slam), 500, back) - 130 * again; };
  function press(items, c, P, B, T) {
    const z = pressZ(T), at = [0, PY, z], RX = turn(PI / 2, 0, 0), look = { ...wallL, ...pressL }, fs = [...faces(c, P, ramM(), { at: add(at, [0, 0, 90]), R: RX }, B, { look }), ...faces(c, P, pressM(), { at, R: RX }, B, { look })];
    items.push({ d: hypot(P.pos[0] * 0.6, P.pos[1] - PY, P.pos[2] - z) * 0 + away(P, [P.pos[0] * 0.3, clamp(P.pos[1], PY - 200, PY + 200), z]), draw: () => { paint(fs);
      if (P.pos[2] < z) inlay(c,P,(x,y) => [x*274,PY+y*274,z-1],scope,.93);
      const a = rise(T, 86.2, 88.6); if (a > 0) { const show = 1 - 0.6 * hush(T), k = 0.8 + 0.2 * pulse(T); PRINT().forEach((r, i) => { const pts = r.map(([x, y]) => P.proj([x * 285, PY + y * 262, z - 1])); if (pts.some(s => !s)) return; const w = 15 * P.f / pts[0][2], q = pts.map(s => [s[0], s[1]]), f = unit(a * 2 - i / 9); if (f <= 0) return; line(c, q, rgba(deep(FIVE[i % 5], 0.35), 0.9 * f), w * 1.25); line(c, q, rgba(FIVE[i % 5], f * show * k), w * 0.85); line(c, q, rgba(light(FIVE[i % 5], 0.6), 0.5 * f * show), w * 0.25); }); } } });
  }
  // Three: two clamps on long arms. They seize the strands; what runs in the strands runs into them.
  const AY = 3.5 * H, UP1 = 330, LO1 = 330, armL1 = lazy(() => move(block0(62, UP1, 54, 'arm', { bevel: 0 }), { at: [0, 0, 0] })), armL2 = lazy(() => join(move(block0(50, LO1 - 30, 44, 'arm2', { bevel: 0 }), { at: [0, 0, 0] }), move(block0(76, 44, 60, 'arm', { bevel: 0 }), { at: [0, LO1 - 44, 0] }))), hubM = lazy(() => move(lathe([[0, -40], [44, -40], [44, 40], [0, 40]], 12, 'brass', { hard: true }), { turn: [PI / 2, 0, 0] })), f1 = lazy(() => move(block0(24, 66, 26, 'fing', { bevel: 0 }), {})), f2 = lazy(() => warp(block0(22, 64, 24, 'fing', { bevel: 0 }), (x, y, z) => [x * (1 - 0.6 * y / 64), y, z * (1 - 0.5 * y / 64)]));
  const alongY = (a, b, side = [0, 0, 1]) => { const Y1 = norm(sub(b, a)), X1 = norm(cross(Y1, side)), Z = cross(X1, Y1); return [X1[0], Y1[0], Z[0], X1[1], Y1[1], Z[1], X1[2], Y1[2], Z[2]]; };
  function clamps(items, c, P, B, T) {
    if (T > 131) return; const life = rise(T, 100, 103.6), grab = rise(T, 97.8, 98.7), shut = hold(T, 98.6, 99.0, 101.6, 104), back = rise(T, 102.6, 105.4), pet = hold(T, 105.6, 106.6, 107.4, 108.6), tone = c1 => tint(c1, tint('#d8c49a', c1, 0.1), 0.0);
    for (const s of sides) {
      const S = [s * 735, AY + 190 * -s * 0 + 210, 70], idle = 26 * sin(T * 1.3 + s) * (1 - grab), reach = grab * (1 - back) + 0.75 * pet, G = strandAtX(s, AY, T), hand = mid([s * 470, AY + 190 + idle, -90], [s * (abs(G) + 62), AY, 0], reach), d = sub(hand, S), L = min(UP1 + LO1 - 6, hypot(...d)), dir = norm(d), h = (UP1 * UP1 - LO1 * LO1 + L * L) / (2 * L), hh = sqrt(max(0, UP1 * UP1 - h * h)), up1 = norm(sub([0, 1, 0], mul3(dir, dir[1]))), E = add(add(S, dir, h), up1, hh), col = FIVE[s > 0 ? 3 : 0], col2 = FIVE[s > 0 ? 2 : 4];
      const look = { ...wallL, arm: mats.metal(tint('#7d8a94', '#a88a78', 0.55 * life), { metal: 0.45 * (1 - life) }), arm2: mats.metal(tint('#93a0a9', '#c0a08a', 0.6 * life), { metal: 0.45 * (1 - life) }), fing: mats.metal(tint('#b4c0c8', '#e0bfa4', 0.75 * life), { metal: 0.5 * (1 - life), spec: 0.8 }) };
      items.push(...faces(c, P, armL1(), { at: S, R: alongY(S, E) }, B, { look }), ...faces(c, P, armL2(), { at: E, R: alongY(E, hand) }, B, { look }), ...faces(c, P, hubM(), { at: E }, B, { look }), ...faces(c, P, hubM(), { at: S }, B, { look }));
      for (const joint of [E,S]) {
        const at=add(joint,[0,0,-40]);
        if (P.pos[2] < at[2]-40) items.push({ d:away(P,at)-17, draw:()=>inlay(c,P,(x,y)=>add(at,[38*x,38*y,0]),jewel) });
      }
      const Rh = alongY(E, hand), curl = lerp(0.35, 0.95, shut) + 0.25 * pet * sin(T * 2.4), open = lerp(0.95, 0.3, shut) - 0.25 * pet; for (const [a, k] of [[PI / 2, 0], [-PI / 2 - 0.5, 1], [-PI / 2 + 0.5, 2]]) { const Rf = mul(mul(Rh, turn(0, a, 0)), turn(0, 0, 0)), base = at3(hand, Rh, 1, [0, 0, 0]), b1 = at3(base, Rf, 1, [0, -4, -22]), R1 = mul(Rf, turn(-open, 0, 0)), b2 = at3(b1, R1, 1, [0, 62, 0]), R2 = mul(R1, turn(curl, 0, 0)); items.push(...faces(c, P, f1(), { at: b1, R: R1 }, B, { look }), ...faces(c, P, f2(), { at: b2, R: R2 }, B, { look })); }
      // Its new veins, from the hand up the arm to the wall.
      const vu = rise(T, 99.6, 102.4) * 2; if (vu > 0) for (const k of sides) { const q = [], n = 9; for (let i = 0; i <= n; i++) { const w = i / n * 2; if (w > vu) break; const p = w < 1 ? mid(hand, E, w) : mid(E, S, w - 1), n1 = norm(cross(sub(w < 1 ? E : S, w < 1 ? hand : E), [0, 0, 1])); q.push(add(add(p, [0, 0, -33]), n1, 13 * k * sin(i * 1.4 + k))); } if (q.length > 1) items.push({ d: away(P, E) - 120, draw: () => { const pts = q.map(P.proj); if (pts.some(v => !v)) return; const w = 9 * P.f / pts[0][2], z = pts.map(v => [v[0], v[1]]), c1 = k > 0 ? col : col2; line(c, z, rgba(deep(c1, 0.3), 0.9), w * 1.5); line(c, z, rgba(c1, 0.8 + 0.2 * pulse(T)), w); } }); }
    }
  }
  function strandAtX(s, y, T) { return HR * (1 - pinch(y, T)); }
  LATER.push(ASIDE, SIDE, eyeM, lidM2, cageM, rigOld, rigNew, partL, nucM, DOCK, FROM, TAKEN, pegM, pressM, ramM, armL1, armL2, hubM, f1, f2);

  // ---- The drop: in by the crack, down the wall, onto a gear, along with it tooth by tooth, down to the floor, into the trap. ----
  const GA = [34, 330, rOf(16)], DR = 25, wp = (x, y, z = 0) => onWall(PANEL, 690, x, y, z), IN = 30.2, LAND = 33.3, HOPS = [WIND + 34, 42.6, 43.7, 44.7, 45.7], SLAM = 49.2, FLOOR = DAIS + DR;
  const HP = [null, onWall(PANEL, 520, -40, DR, 0), onWall(PANEL, 330, -60, DR, 0), onWall(PANEL, 160, -20, FLOOR, 0), [0, FLOOR, 0]];
  function dropAt(T) { // { at, r, sq (squash), dir }
    if (T < IN) return null; if (T < 32) { const u = rise(T, IN, 32), g = rise(T, IN, 31.4); return { at: onWall(PANEL, WALL - 14, 102 + 8 * sin(u * 5), lerp(946, 700, u * u)), r: DR * lerp(0.3, 1, g), sq: 1 + 0.35 * hold(T, 31.2, 31.8, 31.9, 32.1) }; }
    if (T < LAND) { const u = go(T, 32, LAND), y = lerp(700, GA[1] + GA[2] + 9 + DR, u * u); return { at: mid(onWall(PANEL, WALL - 14, 102, y), wp(GA[0], y, 11), rise(u, 0, 0.8)), r: DR, sq: 1 + 0.4 * u }; }
    if (T < HOPS[0]) { // on the gear: each tick carries it a tooth aside, and it hops back on top
      const q = clockAt(0, T), i = floor(q), f = q - i, step = tau / 16, off = (-step) * (T < WIND + 27 ? 0 : f), hop = 0; const tick = frac(T - WIND), u = unit((tick - 0.5) / 0.4), back1 = u * u * (3 - 2 * u), a = T < WIND + 27 ? 0 : step * (1 - back1) * unit(tick / 0.34), R = GA[2] + 9 + DR + 46 * sin(PI * u) * (T < WIND + 27 ? 0 : 1); const land = lub(T - LAND) , sq = 1 - 0.45 * hold(T, LAND, LAND + 0.08, LAND + 0.14, LAND + 0.5) + 0.22 * sin(PI * u) - 0.25 * hold(tick, 0.9, 0.93, 0.95, 1);
      return { at: wp(GA[0] + sin(a) * R, GA[1] + cos(a) * R, 11), r: DR, sq };
    }
    for (let i = 0; i < 4; i++) if (T < HOPS[i + 1]) { const u = go(T, HOPS[i] + 0.12, HOPS[i + 1]), A = i ? HP[i] : wp(GA[0], GA[1] + GA[2] + 9 + DR, 11), D = HP[i + 1], s0 = hold(T, HOPS[i], HOPS[i] + 0.09, HOPS[i] + 0.12, HOPS[i] + 0.3); return { at: add(mid(A, D, u), [0, (i ? 150 : 90) * 4 * u * (1 - u), 0]), r: DR, sq: 1 - 0.35 * s0 + 0.3 * sin(PI * u) }; }
    if (T < SLAM) { const tr = hold(T, 46.4, 47, 48.6, 49.2); return { at: add(HP[4], [2.5 * tr * sin(T * 21), 0, 0]), r: DR * (1 + 0.04 * sin(T * 3)), sq: 1 - 0.4 * hold(T, HOPS[4], HOPS[4] + 0.08, HOPS[4] + 0.16, HOPS[4] + 0.5) - 0.12 * tr }; }
    return null;
  }
  // Under the grille: pressed flat, then it swells, parts, parts again: one, two, five. Then they stand in a ring and the strands rise out of them.
  const SP = [56.4, 58.6, 60], grilleY = T => T < SLAM ? lerp(1500, DAIS + 13, go(T, 48.2, SLAM) ** 2.2) + 5 * hold(T, SLAM, SLAM + 0.06, SLAM + 0.1, SLAM + 0.3) : DAIS + 13 + 8 * hold(T, 51.6, 51.9, 52, 52.5) + 8 * hold(T, 53, 53.2, 53.3, 53.9) + 58 * rise(T, 54.2, 55.8) - 8 * hold(T, 56, 57, 58, 59) + 40 * rise(T, 60.2, 62.4);
  function cells(T) { // [{ at, r, col, d, dir, sq }]
    const pul = pulse(T), Y = grilleY(T); if (T < SP[0] - 0.8) { const h = (Y - DAIS - 6) / 2; return [{ at: [0, DAIS + h, 0], r: T > 54.2 ? lerp(DR * 1.25, 34, rise(T, 54.2, 55.6)) : DR * 1.25, sq: min(1, h / (T > 54.2 ? 33 : DR * 1.1)), col: LIME, d: 0 }]; }
    const u1 = go(T, SP[0] - 0.8, SP[0] + 0.9), d1 = 2.3 * u1 * u1 * (3 - 2 * u1), ring = rise(T, 61.2, 62.8), rr = 34, c12 = [tint(LIME, FIVE[0], rise(T, 56.96, 58.1)), tint(LIME, FIVE[3], rise(T, 56.96, 58.1))];
    if (u1 < 1 && d1 < 2.05) return [{ at: [0, DAIS + rr, 0], r: rr, col: LIME, d: d1, dir: [1, 0, 0.25] }];
    const out = [], place = (i, p) => { const a = i / 5 * tau + 0.6, g = [sin(a) * 84, DAIS + 26, cos(a) * 84]; const s = i < 2 ? 0 : 1, m = rise(T, 62.7, 64.1); return mid(mid(p, g, ring), strandAt(s, BASEY, max(T, 63)), m); }, D = norm([1, 0, 0.25]), N = [-D[2], 0, D[0]], split = (k, C, dir, col, cols, ids, three) => {
      const v = go(T, SP[1] - 0.7 + k * 0.3, SP[1] + 0.8 + k * 0.3), d = 2.3 * v * v * (3 - 2 * v), r = lerp(rr, 27, v); if (d < 2.05) { out.push({ at: C, r, col, d, dir }); return; }
      const w = go(T, SP[2] - 0.4, SP[2] + 1), e = 2.3 * w * w * (3 - 2 * w); for (const s of [0, 1]) { const at = add(C, dir, (s ? 1 : -1) * d / 2 * r), cl = tint(col, cols[s], rise(T, SP[1] + 0.8, SP[1] + 1.8)); if (three && s && w > 0) { if (e < 2.05) out.push({ at, r, col: cl, d: e, dir: D }); else for (const z of sides) out.push({ at: place(ids[1] + (z > 0 ? 1 : 0), add(at, D, z * e / 2 * r)), r, col: tint(cl, cols[z > 0 ? 2 : 1], rise(T, SP[2] + 1, SP[2] + 1.9)), d: 0 }); } else out.push({ at: place(ids[s], at), r, col: cl, d: 0 }); } };
    const off = d1 / 2 * rr; split(0, [-D[0] * off, DAIS + 32, -D[2] * off], N, c12[0], [FIVE[0], FIVE[1]], [0, 1]); split(1, [D[0] * off, DAIS + 32, D[2] * off], N, c12[1], [FIVE[3], FIVE[2], FIVE[4]], [2, 3], true); return out;
  }
  // The grille itself: from its chain, onto the drop, up between the strands, and at last down the shaft to where a heart needs ribs.
  const SEAT = 147.4;
  function grilleAt(T, J) {
    if (T < 47.4) return null; if (T < 62.6) { const tp = 0.05 * sin(T * 7) * hold(T, 56, 57, 61, 62); return { at: [0, grilleY(T), 0], R: mul(turn(PI / 2, 0, 0), turn(tp, tp, 0)) }; }
    if (T < 139.4) { const k = T > 117 ? 1 : rise(T, 62.6, 66); return { at: [0, lerp(grilleY(62.6), tipY(T) + 20 + 185 * rise(T, 113.8, 116), rise(T, 62.6, 64.4)), 0], R: mul(turn(0, bodyYaw(T), 0), turn(lerp(PI / 2, 0, k) + (T < 120 ? -0.8 * rise(T, 113.8, 116) : 0), 0, 0)) }; }
    const H0 = J ? at3(J.chest.at, J.chest.R, RS, [0, CAGEY - 252, 0]) : [0, 511, 0], R1 = J ? J.chest.R : turn(0, 0, 0), u = go(T, 139.4, 145.6), v = go(T, 146.2, SEAT), y = lerp(5200, 150, 1 - (1 - u) ** 2.2) * (1 - v * v) ; return { at: add(H0, [0, y, -46 * (1 - v ** 3)]), R: mixR(turn(0, 2.4 * (1 - u) ** 2, 0), R1, u) };
  }

  // ---- The robot. The helix knits it on the way up, a piece for every floor that wakes: feet, legs, hips, spine. No ribs: those are the cage. ----
  const HEARTP = [0, 372 - 252, 4], KNIT = { footL: [79.5, 81.4, 0], footR: [79.9, 81.8, 3], shinL: [91.2, 92.9, 1], shinR: [91.5, 93.2, 2], legL: [92.7, 94.2, 4], legR: [93, 94.5, 0], hips: [105, 107, 1], chest: [113.6, 116.2, 2] }, HEART = [116.2, 118.3];
  const bodyYaw = T => bodyTurn(T)[0], bodyTurn = route([[62.6, [0]], [77, [0]], [80, [-0.5]], [82, [-0.4]], [85, [0.3]], [90, [0.8]], [93, [0.8]], [97, [0]], [102, [-0.3]], [106, [-0.35]], [110, [0]], [114, [0.6]], [118, [0.7]], [121, [0.3]], [126, [0]]]);
  const botPose = T => { const up = rise(T, 147.9, 150.6), b = T > 147.6 ? 0.018 * sin((T - 147.6) / BEAT * PI) : 0, k = (1 - up) * lerp(0.3, 1, rise(T, 135.8, 138.2)); return { chest: [-0.2 * k + b, 0.05 * k, 0.07 * k], hips: [-0.05 * k, 0, 0], legL: [0.16 * k, 0, 0.05], legR: [0.1 * k, 0, -0.05], shinL: [-0.3 * k, 0, 0], shinR: [-0.22 * k, 0, 0], footL: [0.15 * k, 0, -0.05], footR: [0.12 * k, 0, 0.05] }; };
  const LKF = mats.metal('#b1c2da', { metal: 0.5, spec: 1.2 }), LKD = mats.metal('#4a555c', { metal: 0.4 }), robotLk = lazy(() => robotLook({ frame: LKF, dark: LKD })), warmLk = new Map();
  // The look of a piece fresh from the strands: their colour, and steel as h goes to 0.
  function knitLook(i, h) { h = round(h * 10) / 10; if (h <= 0) return robotLk(); const id = i + '/' + h; let L = warmLk.get(id); if (!L) warmLk.set(id, L = robotLook({ frame: mats.metal(tint('#b1c2da', FIVE[i], h), { metal: 0.5 * (1 - h), spec: 1.2 - 0.6 * h, emit: 0.26 * h, wrap: 0.15 + 0.3 * h }), dark: mats.metal(tint('#4a555c', deep(FIVE[i], 0.25), h), { metal: 0.4 * (1 - h), emit: 0.25 * h }) })); return L; }
  const botJ = T => (T >= SEAT ? rigNew() : rigOld()).solve({ x: 0, y: soleY(T), z: T < 110 ? push1(soleY(T) + 200, T) : 0, scale: RS, yaw: T < 126 ? bodyYaw(T) : 0.1 * hold(T, 152, 154, 157, 159) }, botPose(T));
  const spanY = new Map(), spanOf = M => { let q = spanY.get(M); if (!q) { const y = M.V.map(v => v[1]), x = M.V.map(v => v[0]), z = M.V.map(v => v[2]); spanY.set(M, q = [min(...y), max(...y), (min(...x) + max(...x)) / 2, (max(...x) - min(...x)) / 2, (min(...z) + max(...z)) / 2]); } return q; };
  // The plan itself, in thin light under the cage: where the pieces go that are not there yet.
  function plan(c, P, T, J) {
    const a0 = rise(T, 64, 66.5) * (1 - rise(T, 116, 117)); if (a0 <= 0.01) return; const top = at3(J.chest.at, J.chest.R, RS, [0, 195, 0]), sole = s => at3(J['foot' + s].at, J['foot' + s].R, RS, [0, -28, 0]), toe = (s, d) => at3(J['foot' + s].at, J['foot' + s].R, RS, [d, -27, 0]);
    const seg1 = (b, pts) => { const a = a0 * (1 - go(T, KNIT[b][0], KNIT[b][1])); if (a <= 0.01 || pts.every(p => p[1] < DAIS + 4)) return; const q = pts.map(([x, y, z]) => P.proj([x, max(DAIS + 4, y), z])); if (q.some(s => !s)) return; const k = P.f / q[0][2], xy = q.map(s => [s[0], s[1]]); line(c, xy, rgba(LIME, 0.2 * a), 15 * k); line(c, xy, rgba('#f2ffcf', 0.85 * a), max(1, 3.2 * k)); for (const s of xy) disc(c, s[0], s[1], 7 * k, rgba(LIME, 0.9 * a)); };
    lay(c, () => { seg1('chest', [top, J.chest.at]); seg1('hips', [J.legL.at, J.legR.at]); for (const s of ['L', 'R']) { seg1('leg' + s, [J['leg' + s].at, J['shin' + s].at]); seg1('shin' + s, [J['shin' + s].at, J['foot' + s].at]); seg1('foot' + s, [J['foot' + s].at, sole(s)]); seg1('foot' + s, [toe(s, -38), toe(s, 38)]); } });
  }
  function robotItems(items, c, P, B, T, J) {
    const rig = T >= SEAT ? rigNew() : rigOld(), h = J.chest, at = at3(h.at, h.R, RS, HEARTP), cool = 1 - rise(T, 123.5, 130);
    if (T < 117) items.push({ d: away(P, J.hips.at) + 60, draw: () => plan(c, P, T, J) });
    for (const b in rig.bones) { const [t0, t1, i] = KNIT[b], p = go(T, t0, t1), M = rig.bones[b], q = J[b]; if (p <= 0) continue; const [ya, yb, xm, xw, zm] = spanOf(M), y = lerp(ya, yb, p), heat = T > 131 ? 0 : lerp(1, 0.68, rise(T, t1, t1 + 2)) * cool;
      items.push(...faces(c, P, p < 1 ? above(M, y, -1) : M, { at: q.at, R: q.R, scale: q.scale }, B, { look: knitLook(i, heat) }));
      if (p < 1) { // where it grows: rings of the five colours round it, and a thread from each strand that feeds them
        const col = k => [q.R[k], q.R[k + 3], q.R[k + 6]], on1 = hold(T, t0, t0 + 0.25, t1 - 0.2, t1), C = at3(q.at, q.R, RS, [xm, y, zm]), r = min(46, xw * 1.25 + 12) * RS; items.push({ d: away(P, C) - 30, draw: () => { lay(c, () => spot(c, P, C, 90, FIVE[i], 0.4 * on1)); for (let k = 0; k < 4; k++) { const an = T * (k % 2 ? -5 : 5) + k * 1.7, e = (k - 1.2) * 11; hoop(c, P, add(C, col(1), e), col(0), col(2), r * (1 + 0.08 * k), an, an + 4.2, LITE ? 12 : 18, FIVE[(i + k) % 5], 5.5, on1, FIVE[(i + k) % 5]); } } });
        for (const s of [0, 1]) { const S = strandAt(s, C[1] + 30, T), E1 = add(C, norm(sub(S, C)), r), m1 = add(mid(S, E1, 0.5), [0, 34 * sin(T * 4 + s * 2), 0]); items.push(...faces(c, P, tube([S, mid(S, m1, 0.6), m1, mid(m1, E1, 0.5), E1], 5.5 * on1 + 0.2, 5, strandMat(hueAt(s, C[1] + 30, T))), {}, B)); }
      } }
    // What holds it: a thread from either strand to its hips and to its neck. They let go once it stands.
    const free = go(T, 135.9, 137); if (T > 79.4 && free < 1) for (const [p0, k] of [[J.hips.at, rise(T, 79.4, 80.4)], [at3(h.at, h.R, RS, [0, 176, 8]), rise(T, 80, 81)]]) for (const s of [0, 1]) { const S = strandAt(s, p0[1] + 12, T), n = norm(sub(S, p0)), L = hypot(...sub(S, p0)), e = add(S, n, -L * k * (1 - free) + 6); if (k > 0.02) items.push(...faces(c, P, tube([S, add(mid(S, e, 0.5), [0, -10 - 30 * free, 0]), e], 4.2, 5, strandMat(hueAt(s, p0[1], T))), {}, B)); }
    // Its heart: what was one, two and five runs together again out of the strands.
    const pl = pulse(T), a = rise(T, HEART[1] - 0.6, HEART[1] + 0.2), dim = rise(T, 119.6, 122); if (T > HEART[0] && a < 1) for (let i = 0; i < 5; i++) { const u = rise(T, HEART[0] + 0.12 * i, HEART[1] - 0.5 + 0.12 * i), S = strandAt(i % 2, at[1] + (i - 2) * 95, T), w = i / 5 * tau + 5 * u, C = add(mid(S, at, u), [sin(w) * 40 * sin(PI * u), 0, -abs(cos(w)) * 60 * sin(PI * u)]); cellItem(items, c, P, B, { at: C, r: 13 * unit(u * 6) * (1 - 0.5 * a) + 0.1, col: tint(FIVE[i], LIME, u * u), d: 0, pul: 0.6 }); }
    if (a > 0) { cellItem(items, c, P, B, { at, r: 19 * (1 + 0.16 * pl) * a + 0.1, col: LIME, d: 0, pul: T < 147.5 ? lerp(pl, 0.12, dim) : pl }); const it = items[items.length - 1]; it.d = away(P, at) + 1; }
    // The second beat runs out of the heart into every bone, in the five colours, and each one after it more softly.
    if (T > 147.5) items.push({ d: 0, draw: () => lay(c, () => { const u = (frac((T - 147.6) / BEAT)) * BEAT, first = T < 147.6 + BEAT, S = at; [['hips', 'legL', 'shinL', 'footL'], ['hips', 'legR', 'shinR', 'footR']].forEach((path, k) => { const pts = [S, ...path.map(b => add(J[b].at, [0, 0, -16]))], n = pts.length - 1, f = unit(u / 0.8) * n; const q = []; for (let i = 0; i <= n && i < f + 1; i++) { const w = i ? mid(pts[i - 1], pts[i], min(1, f - i + 1)) : pts[0], s = P.proj(w); if (s) q.push([s[0], s[1]]); } const al = (first ? 1 : 0.5) * (1 - rise(u, 0.75, 1.25)); if (q.length > 1 && al > 0.01) { line(c, q, rgba(FIVE[k ? 3 : 0], 0.4 * al), 20); line(c, q, rgba('#f4ffd8', 0.8 * al), 3.5); const e = q[q.length - 1]; glow(c, e[0], e[1], 60, FIVE[k ? 4 : 1], 0.7 * al); } }); }) });
  }

  // ---- Who looks where. ----
  // The little one with the brass rim, by the panel of three gears: the first to see that the drop is not a gear.
  const GAT = { 16: [34, 330], 12: null, 20: null }, LB = onWall(1.34, 742, 0, 800), LOOKS = [[8.4, 16], [18.4, 12], [20.4, 20], [22.4, 16], [24, 12], [30.4, 20], [32.4, 12], [34.4, 16]], scanFade = T => LOOKS.reduce((s, [t]) => s * (1 - hold(T, t - 0.02, t + 0.13, t + 0.17, t + 0.4)), 1), scanned = T => { let n = 16; for (const [t, k] of LOOKS) if (T >= t + 0.15) n = k; return n; };
  const gearP = n => { const g = TRAINS[0][1].g.find(q => q[0] === n); return wp(g[1], g[2] + (n === 16 ? 40 : 0), 0); };
  function gazeOf(T) { let a = LOOKS[0], z = LOOKS[0]; for (const q of LOOKS) if (T >= q[0]) { a = z; z = q; } return mid(gearP(a[1]), gearP(z[1]), rise(T, z[0], z[0] + 0.3)); }
  function little(T) {
    const rest = wp(212, 510, -46), sleep = 1 - rise(T, 8.2, 8.8), D = dropAt(T); let at = add(rest, [0, -40 * sleep + 3 * sin(T * 1.7), 0]), to = gazeOf(T), open = 0.9 * (1 - sleep), wide = 1, tilt = 0, slant = 0.1, power = rise(T, 7.8, 8.6), w = 0;
    if (T > 34.4 && T < 54 && D) { const see = rise(T, 34.6, 35), near = hold(T, 36, 37.2, 40.8, 41.4), back = hold(T, 38.7, 38.95, 39.3, 40), up = hold(T, 41.0, 41.3, 42.0, 42.4); to = mid(to, D.at, see); to = mid(to, [100, 3400, 100], up); at = add(mid(rest, wp(146, 508, -46), 0.75 * near - 0.6 * back * near), [0, 6 * near, 0]); open = lerp(0.9, 1.12, see); wide = 1 + 0.3 * see - 0.35 * hold(T, 34.6, 34.75, 35, 35.5); tilt = 0.45 * hold(T, 37.2, 37.6, 38.3, 38.6) - 0.35 * hold(T, 39.9, 40.2, 40.8, 41); slant = lerp(0.1, -0.15, see); w = 0.5 * near; }
    if (T >= SLAM && T < 119) { const peek = rise(T, 53.5, 57.5), Y = T < 63 ? 90 : clamp(tipY(T), 90, 900); to = [0, Y, 0]; at = add(mid(rest, onWall(1.0, 330, 0, 250), 0.8 * peek * (1 - rise(T, 62.4, 64))), [0, 3 * sin(T * 1.7), 0]); open = lerp(0.55, 1.05, rise(T, 55.6, 56.4)); slant = -0.3 * (1 - rise(T, 55.6, 56.4)); wide = 1 + 0.3 * rise(T, 56, 57); tilt = 0.3 * hold(T, 58.8, 59.2, 60, 60.4); w = 0.6 * rise(T, 56, 62); }
    if (T >= 119) { const beat1 = rise(T, 131.65, 132), look2 = hold(T, 127.6, 127.9, 129, 129.4), dn = rise(T, 129.4, 130.6) * (1 - beat1), h = rise(T, 147.6, 148.2), end = T > 158.4; at = add(rest, [0, -34 * dn + 3 * sin(T * 1.7), 0]); to = mid(mid([0, 420, 0], dialAt(0, 1).at, look2), onWall(1.0, 300, 0, 40), dn); open = lerp(lerp(0.85, 0.42, dn), 1.05, beat1); slant = -0.35 * max(look2, dn) * (1 - beat1); wide = 1 + 0.3 * beat1; w = lerp(0.35, 1, h) * (1 - 0.35 * dn);
      if (end) { const a = hold(T, 162.2, 162.7, 165.2, 165.7), b = rise(T, 167.4, 168), cam = path1(T); to = mid(mid([0, 511, 0], dialAt(0, 1).at, a), cam, b); at = add(mid(rest, wp(140, 512, -130), rise(T, 159, 161)), [0, 4 * sin(T * 1.7), 0]); open = 1.02 - 0.25 * pulse(T) * b * 0; tilt = 0.3 * hold(T, 163, 163.4, 165, 165.4) - 0.22 * b; open *= 1 - hold(T, 169.7, 169.8, 169.86, 170.05); } }
    open *= 1 - (T < 34.3 || T > 119 ? hold(frac(T / 3.7) * 3.7, 0.1, 0.17, 0.2, 0.3) : 0);
    return { base: LB, at, to, open, wide, tilt, slant, power, warm: w, brass: true, s: 1.5, bend: 60 };
  }
  let path1 = () => [0, 0, 0];
  // The others, two to a floor: heads that turn together, on the tick.
  const WATCH = list(5, b => (b ? sides : [-1]).map(s => ({ b, s, base: onWall(s * 1.42, 742, 0, b * H + [900, 1100, 700, 700, 700][b] + 90 * s), at: onWall(s * 1.12, 560, 0, b * H + [760, 980, 560, 560, 560][b] + 90 * s) }))).flat();
  function watcher(q, T) {
    const { b, s } = q, on1 = rise(T, WIND + 1 + b * 0.62, WIND + 1.6 + b * 0.62), beat = floor((T - 0.0) / 2), v = rise(frac(T / 2) * 2, 0, 0.34), spots = [[-0.4, 300], [0.25, 700], [0.5, 200], [-0.1, 900], [0.1, 420]], sp = i => { const [a, y] = spots[((i % 5) + 5) % 5]; return onWall(a, 720, 0, b * H + y); };
    let to = mid(sp(beat - 1), sp(beat), v), open = 0.85 * on1, slant = 0.3, power = on1, wide = 0.9, w = warm(b, T), tilt = 0, at = add(q.at, [0, -30 * (1 - on1), 0]); const al = rise(T, 42 + b * 0.55 + 0.2 * (s > 0 ? 1 : 0), 42.5 + b * 0.55 + 0.2 * (s > 0 ? 1 : 0)), D = dropAt(T);
    if (al > 0 && T < 63) { to = mid(to, D ? D.at : [0, 60, 0], al); wide = lerp(0.9, 0.6, al); slant = lerp(0.3, 0.5, al); open = 0.85; }
    if (T >= 63) { const ty = tipY(min(T, 118)), near = T < 120 ? rise(ty, b * H - 500, b * H + 200) : 1; to = mid([0, 60, 0], [0, clamp(ty - 60, b * H + 150, b * H + 1200), 0], near); const h = hush(T); slant = lerp(0.5, -0.12, w); wide = lerp(0.65, 1.25, max(w, 0)); open = lerp(0.85, 1.02, w) * (1 - 0.62 * h) * (1 - hold(frac((T + b * 1.3 + s) / 4.1) * 4.1, 0.1, 0.18, 0.2, 0.32)); power = 1 - 0.55 * h; if (T > 126) to = [0, 420, 0]; tilt = 0.25 * w * sin(T * 0.9 + b + s); at = add(at, [0, -26 * h, 0]); }
    return { base: q.base, at, to, open, slant, wide, power, warm: w, tilt, bend: 60 };
  }
  // The master eye: asleep, half open and bored, wide awake, pleased with its trap; then shut in fear, then alive.
  function master(T) {
    const D = dropAt(T); let open = 0.42 * rise(T, 10.6, 12.2) + 0.5 * rise(T, 44.4, 45.4) - 0.5 * rise(T, 50.4, 51.6) + 0.45 * rise(T, 64, 65), life = rise(T, 113.4, 116.6);
    if (T > 100) { const shut = rise(T, 107.6, 109), give = rise(T, 113, 116.4); open = lerp(lerp(0.87, 0.0, shut), 1, give) + 0.05 * hold(T, 109.85, 109.95, 110.1, 110.5); }
    const h = hush(T); if (T > 119) open = 1 - 0.5 * h * rise(T, 122, 125); return { open, life: life * (1 - 0.45 * h), lit: rise(T, 10, 12), look: D ? [D.at[0] * 0.15, D.at[2] * 0.15] : [30 * sin(T * 0.6) * lerp(0.4, 1, rise(T, 99, 105)), 24 * sin(T * 0.43)], wide: 1 + 0.25 * hold(T, 116, 117.4, 119, 121) };
  }

  // ---- Inside the tower: from the floors furthest from us to the one we are on, then what stands in the middle. ----
  function lifeLamps(T) { // the light the living thing throws
    const o = []; if (T < 63) { const D = dropAt(T), C = T >= SLAM ? [0, grilleY(T) + 30, -20] : D && add(D.at, [0, 26, -26]); if (C) o.push({ at: C, col: '#f6ffd2', power: (T >= SLAM ? lerp(0.3, 0.9, rise(T, 54, 57)) : 0.5) * (0.55 + 0.6 * pulse(T)), reach: T < 47 ? 130 : 200 }); if (o[0] && T < 32) o[0].power *= rise(T, IN, 32); }
    else if (T < 119.5) { o.push({ at: [0, tipY(T) - 60, -40], col: '#fbf6d0', power: 1.0 * (0.8 + 0.3 * pulse(T)), reach: 330 }); } else { const a = T < 147.4 ? 0.5 * hold(T, 131.5, 133, 138, 146) + 0.12 : 0.55 + 0.6 * pulse(T); o.push({ at: [0, 520, -70], col: '#fbf6d0', power: a, reach: 360 }); } return o;
  }
  function tower(b, c, T, P, X, Y, o) {
    b.fillStyle = tint('#141b21', '#3c4a3a', warm(2, T) * 0.6); b.fillRect(-X * 1.4, -Y * 1.4, 2.8 * X, 2.8 * Y);
    const pts = lifeLamps(T), dim = hush(T), Ls = list(5, i => towerL(warm(i, T), i || T > WIND + 0.6 ? awake(i, T) : 0.35, dim, pts)); if (T < WIND + 2.4) Ls[0] = towerL(0, lerp(0.42, 1, awake(0, T)), 0, pts);
    const cam = clamp(floor(P.pos[1] / H), 0, 4), inS = (y0, y1) => { for (let i = 0; i < 24; i++) for (const y of [y0, (y0 + y1) / 2, y1]) { const s = P.proj([sin(i / 24 * tau) * LIP, y, cos(i / 24 * tau) * LIP]); if (s && abs(s[0]) < X * 1.3 && abs(s[1]) < Y * 1.12) return true; } return false; }, vis = list(5, i => i === cam || inS(i * H, i * H + H));
    if (inS(TOP - 40, TOP)) overseer(b, P, T, Ls[4], master(T)); const extra = (i, T1) => i === 0 ? { more: (items, B) => {} } : {};
    for (let i = 4; i > cam; i--) if (vis[i] || i === cam + 1) { if (vis[i]) floorScene(b, P, T, i, Ls[i], extra(i)); ledge(b, P, T, i, Ls[i]); }
    for (let i = 0; i < cam; i++) if (vis[i]) { if (i === 0) ledge(b, P, T, 0, Ls[0]); floorScene(b, P, T, i, Ls[i], extra(i)); ledge(b, P, T, i + 1, Ls[i + 1] || Ls[i]); }
    if (cam === 0) ledge(b, P, T, 0, Ls[0]); floorScene(b, P, T, cam, Ls[cam], extra(cam)); 
    let y0 = 1e9, y1 = -1e9; for (let y = 0; y <= TOP; y += 70) for (const x of [-430, 0, 430]) { const s = P.proj([x * cos(P.yaw), y, -x * sin(P.yaw)]); if (s && abs(s[0]) < X + 120 && abs(s[1]) < Y + 60) { y0 = min(y0, y); y1 = max(y1, y); } } y0 -= 340; y1 += 200;
    const fl = clamp(P.pos[1] / H - 0.5, 0, 4), f0 = floor(fl), fv = fl - f0, both = f => lerp(f(f0, T), f(min(4, f0 + 1), T), fv), L = T < WIND + 2.4 ? Ls[0] : towerL(both(warm), both(awake), dim, pts), B = beams(L, P.pos), items = []; if (!closeUp(T)) paint(list(5, i => i).filter(i => vis[i]).flatMap(i => faces(b, P, railM(), { at: [0, i * H, 0] }, beams(Ls[i], P.pos), { look: wallL })));
    const J = T > 64 ? botJ(T) : null, JB = T > 64 && soleY(T) < y1 + 60 && soleY(T) + 700 > y0, D = dropAt(T);
    if (vis[0]) {
      items.push({ d: away(P, [0, 0, 0]) + 160, draw: () => { const B = beams(Ls[0], P.pos); casing(b, P, daisM(), [0, 0, 0], B); paint(faces(b, P, daisR(), {}, B, { look: wallL })); if (T > 131) for (const s of sides) { const q = list(16, i => P.proj([s * 46 + cos(i / 16 * tau) * 60, DAIS + 1, sin(i / 16 * tau) * 52 - 4])); if (!q.some(v => !v)) poly(b, q.map(v => [v[0], v[1]]), rgba('#141c22', 0.3 * rise(T, 133, 135))); } } }); const B0 = beams(Ls[0], P.pos), KT = keyAt(T, P, o.from), rb = barTurn(T);
      items.push(...faces(b, P, barrelM(), { at: BAR, R: turn(0, rb, 0) }, B0, { look: wallL })); items.push(...faces(b, P, slotM(), { at: add(BAR, [0, 70.6, 0]), R: turn(0, rb, 0) }, B0, { look: wallL })); items.push(...keyFaces(b, P, KT, B0));
      const e = little(T); eyeItem(items, b, P, B0, e); const beam = hold(T, 15.8, 16.2, 40.6, 41); if (beam > 0.02) items.push({ d: away(P, mid(e.at, e.to, 0.5)) - 60, draw: () => scanCone(b, P, at3(e.at, lookR(sub(e.to, e.at)), 1, [0, 0, -54]), e.to, 58, tint(ICE, '#ffe6a0', e.warm), 0.8 * beam) });
      if (D) cellItem(items, b, P, B0, { at: D.at, r: D.r, sq: D.sq, col: LIME, d: 0, dir: [1, 0, 0], pul: pulse(T) });
      if (T >= SLAM && T < 64.2) { const m = 1 - 0.75 * rise(T, 63, 64.2); for (const q of cells(T)) cellItem(items, b, P, B0, { ...q, r: q.r * m, pul: pulse(T), back: 60 * (1 - rise(T, 62.6, 63.6)) }); }
      if (T > 63 && T < 133) for (const s of [0, 1]) { const p = strandAt(s, BASEY, T); cellItem(items, b, P, B0, { at: p, r: 25 * rise(T, 63, 64) + 0.1, col: hueAt(s, BASEY, T), pul: pulse(T) }); }
    }
    if (JB) robotItems(items, b, P, B, T, J);
    const G = T < SEAT ? grilleAt(T, J) : null; if (G && G.at[1] > y0 - 200 && G.at[1] < y1 + 200) { cageItems(items, b, P, beams(Ls[clamp(floor(G.at[1] / H), 0, 4)], P.pos), G); if (T > 47 && T < 64) { const cy = G.at[1] + 6 + 1500 * go(T, 61.4, 63.4) ** 2; items.push({ d: away(P, add(G.at, [0, 200, 0])), draw: () => chain(b, P, [0, cy, 0], 1400) }); } }
    for (const q of WATCH) if (vis[q.b]) { const B1 = beams(Ls[q.b], P.pos); eyeItem(items, b, P, B1, watcher(q, T)); if (T > 9 && T < 63) { const e = watcher(q, T); if (e.open > 0.4) items.push({ d: away(P, mid(e.at, e.to, 0.4)), draw: () => scanCone(b, P, e.at, e.to, T > 42 + q.b * 0.55 ? 46 : 90, ICE, lerp(0.45, 0.13, rise(T, 42 + q.b * 0.55, 43 + q.b * 0.55)) * e.power) }); } }
    columnItems(items, b, P, Ls, T, y0, y1); helixItems(items, b, P, B, T, y0, y1);
    if (vis[1]) grinders(items, b, P, beams(Ls[1], P.pos), T); if (vis[2]) press(items, b, P, beams(Ls[2], P.pos), T); if (vis[3]) clamps(items, b, P, beams(Ls[3], P.pos), T);
    if (vis[0]) floorShade(b, P, T, D); paint(items); motes(c, P, T); sparks(c, P, T);
    // The light that gathers where the helix stands, before it opens: soft, slow, and it hides nothing for long.
    if (T > 131.4 && T < 138) { const a = rise(T, 131.6, 133.1) * (1 - rise(T, 134.2, 137.6)); lay(c, () => { for (let y = 60; y < 960; y += 90) spot(c, P, [0, y, -30], 300, '#dcff9c', 0.16 * a); }); }
    if (T > 147.4) lay(c, () => spot(c, P, [0, 511, -40], 420, '#dcff9c', 0.12 + 0.22 * pulse(T)));
  }
  function floorShade(c, P, T, D) { const blob1 = (x, y, z, r, a) => { const q = list(18, i => P.proj([x + cos(i / 18 * tau) * r, y, z + sin(i / 18 * tau) * r])); if (q.some(s => !s)) return; poly(c, q.map(s => [s[0], s[1]]), rgba('#10181e', a)); }; if (D && D.at[1] < 300 && T > HOPS[0]) blob1(D.at[0], (hypot(D.at[0], D.at[2]) < 215 ? DAIS : 0) + 1, D.at[2], DR * 1.1, 0.35); }
  // Dust in the light, slowly down; petals' pollen once it lives.
  function motes(c, P, T) { const n = some(90), y0 = floor(P.pos[1] / 1400) * 1400; for (const g of [0, 1]) { c.beginPath(); for (let i = g; i < n; i += 2) { const a = noise(i * 3) * tau, r = 620 * sqrt(noise(i * 7)), y = P.pos[1] - 1100 + ((noise(i * 5) * 2200 - T * (9 + 12 * noise(i)) - P.pos[1]) % 2200 + 2200) % 2200, p = P.proj([sin(a) * r + 14 * sin(T * 0.4 + i), y, cos(a) * r]); if (!p || p[2] < 60) continue; const s = clamp(3.4 * P.f / p[2], 0.8, 5); c.moveTo(p[0] + s, p[1]); c.arc(p[0], p[1], s, 0, tau); } const b = clamp(floor(P.pos[1] / H), 0, 4); c.fillStyle = rgba(tint('#dcebf5', g ? '#ffe58a' : '#d8ff9a', warm(b, T)), 0.3 + 0.2 * warm(b, T)); c.fill(); } }
  // Hits: sparks off steel, each once.
  function burst(c, P, p, u, o) { if (u < 0 || u > o.life) return; const n = some(o.n, 0.6); c.beginPath(); for (let i = 0; i < n; i++) { const a = noise(i * 3 + o.seed) * tau, e = noise(i * 5 + o.seed), v = o.v * (0.35 + 0.65 * noise(i * 7 + o.seed)), d = o.flat ? [cos(a) * v, 0.35 * v * e, sin(a) * v] : [cos(a) * v, v * (e - 0.2), -abs(sin(a)) * v * 0.7], at = t => P.proj([p[0] + d[0] * t, max(o.y0 ?? -1e9, p[1] + d[1] * t - 420 * t * t), p[2] + d[2] * t]), A = at(u), D = at(max(0, u - 0.05)); if (A && D) { c.moveTo(D[0], D[1]); c.lineTo(A[0], A[1]); } } c.strokeStyle = rgba(o.col, 1 - (u / o.life) ** 2); c.lineWidth = o.w; c.stroke(); }
  function sparks(c, P, T) {
    lay(c, () => { burst(c, P, [0, DAIS + 6, 0], T - SLAM, { n: 60, v: 420, life: 0.8, col: '#fff0c0', w: 3, seed: 3, flat: true, y0: DAIS }); for (const s of sides) { burst(c, P, [s * 118, GY, 20], T - 73.4, { n: 60, v: 380, life: 0.9, col: '#ffe2a0', w: 3.4, seed: 5 + s }); burst(c, P, [s * 118, GY, 20], T - 75.3, { n: 40, v: 300, life: 0.8, col: '#ffe2a0', w: 3, seed: 15 + s }); burst(c, P, [s * 180, AY, 0], T - 98.75, { n: 50, v: 330, life: 0.8, col: '#ffe2a0', w: 3, seed: 25 + s }); } burst(c, P, [0, PY, 120], T - 86, { n: 110, v: 620, life: 0.9, col: '#ffe9b8', w: 3.6, seed: 9 }); burst(c, P, [0, TOP - 40, 0], T - 109.9, { n: 80, v: 480, life: 0.9, col: '#ffe9b8', w: 3.4, seed: 41 }); burst(c, P, [0, 511, -30], T - SEAT, { n: 40, v: 260, life: 0.8, col: '#f0ffc0', w: 3, seed: 51 }); });
    // A ring of dust off the floor where the trap lands.
    const u = (T - SLAM) / 1.6; if (u > 0 && u < 1) for (let i = 0; i < 22; i++) { const a = i / 22 * tau, r = 90 + 230 * u ** 0.6, p = P.proj([cos(a) * r, DAIS + 16 + 40 * u * noise(i), sin(a) * r]); if (p) glow(c, p[0], p[1], (60 + 60 * u) * P.f / p[2], '#aebac2', 0.3 * (1 - u)); }
  }

  // ---- The season key: off the page, down into the great wheel, a quarter turn, and the tower starts to tick. It stays there. ----
  const keyS = 0.62;
  function keyAt(T, P, from) {
    const s = keyS, topY = BARY + 70, u = rise(T, 0.9, 3), v = rise(T, 3.4, 5.4), tip = lerp(topY + 90, topY - 250 * s, v), a = [BAR[0], tip + 4 * sin(T * 2) * (1 - v), BAR[2]], rb = barTurn(T), R = turn(0, lerp(barTurn(0), rb, v), 0); const k = { at: a, R, s, cut: max(0, (topY - tip) / s) };
    if (u >= 1 || !P) return k; const f = from || { x: 0, y: 0, w: 120 }, d = P.f * 240 * s / f.w, cy = cos(P.yaw), sy = sin(P.yaw), cp = cos(P.pitch), sp = sin(P.pitch), Rt = [cy, 0, -sy], Up = [-sy * sp, cp, -cy * sp], Fw = [sy * cp, sp, cy * cp], c0 = add(add(add(P.pos, Fw, d), Rt, f.x / P.f * d), Up, -f.y / P.f * d), Rp = [Rt[0], Up[0], Fw[0], Rt[1], Up[1], Fw[1], Rt[2], Up[2], Fw[2]];
    return { at: mid(add(c0, app(Rp, [0, -272 * s, 0])), a, u), R: mixR(Rp, R, u), s, cut: 0 };
  }

  // ---- The film. SHOTS: when a shot begins, inside (T) or outside (O), and its camera's path. ----
  const v6 = (x, y, z, x2, y2, z2) => [...wp(x, y, z), ...wp(x2, y2, z2)], w6 = (a, r, x, y, a2, r2, x2, y2) => [...onWall(a, r, x, y), ...onWall(a2, r2, x2, y2)], BX = BAR[0], BZ = BAR[2];
  const SHOTS = [
    [0, 'T', [[0, [BX + 60, 330, BZ - 560, BX, 262, BZ]], [3, [BX + 40, 310, BZ - 420, BX, 246, BZ]], [5.6, [BX + 20, 280, BZ - 360, BX, 176, BZ]], [7.6, [BX - 10, 290, BZ - 390, BX, 176, BZ]], [9.2, [BX + 110, 250, BZ - 660, BX + 20, 330, BZ + 60]]]],
    [9.2, 'T', [[9.2, [120, 150, -560, 0, 420, 200]], [11.4, [90, 170, -580, 0, 1500, 200]], [14, [40, 160, -560, 0, 3400, 120]], [16.2, [0, 160, -520, 0, 4300, 60]]]],
    [16.2, 'T', [[16.2, v6(-244, 530, -262, 60, 520, 0)], [20, v6(-232, 520, -256, 64, 512, 0)], [24.2, v6(-220, 512, -250, 66, 506, 0)]]],
    [24.2, 'O', [[24.2, [-900, 1500, -3900, 0, 2700, 0]], [27, [-600, 1500, -3500, 0, 2050, 0]], [29.4, [100, 1420, -2200, 460, 1330, 0]]]],
    [29.4, 'T', [[29.4, v6(-200, 860, -360, 80, 960, 60)], [31.6, v6(-210, 760, -350, 70, 790, 50)], [33.4, v6(-240, 560, -270, 60, 530, 0)], [36, v6(-212, 520, -236, 72, 500, 0)], [40.6, v6(-196, 520, -226, 78, 500, 0)], [41.6, v6(-206, 510, -236, 72, 500, 0)]]],
    [WIND + 34, 'T', [[41.6, [-260, 420, -540, 200, 200, 180]], [43.4, [-200, 210, -560, 80, 330, 160]], [44.7, [-140, 140, -520, 40, 1100, 110]]]],
    [44.7, 'T', [[44.7, [140, 5560, -420, 0, 6500, 0]], [46.6, [70, 5700, -330, 0, 6500, 0]], [47.6, [60, 5730, -310, 0, 6480, 0]]]],
    [47.6, 'T', [[47.6, [60, 300, -520, 0, 260, 0]], [49.2, [50, 300, -400, 0, 80, 0]], [51.4, [30, 260, -290, 0, 48, 0]], [54, [10, 240, -250, 0, 44, 0]]]],
    [54, 'T', [[54, [10, 240, -250, 0, 44, 0]], [56, [-30, 104, -236, 4, 74, 0]], [60, [-70, 112, -262, 6, 76, 0]], [62.4, [-110, 150, -350, 0, 92, 0]], [64.4, [-130, 170, -440, 0, 170, 0]], [66, [-150, 240, -580, 0, 400, 20]], [67.6, [-160, 440, -610, 0, 800, 20]], [70, [-120, 1400, -600, 0, 1700, 20]], [72.4, [-30, 2000, -600, 0, 2170, 10]], [74.8, [40, 2020, -600, 0, 2130, 10]], [76.4, [120, 2000, -590, 40, 2090, 60]], [78.4, [330, 1970, -520, 235, 1990, 216]], [79.8, [330, 2060, -490, 190, 2080, 180]], [81.2, [210, 2440, -430, 10, 2460, 0]], [83, [-60, 3040, -560, 0, 3160, 20]], [84.8, [-190, 3270, -600, 0, 3460, 50]], [87, [-240, 3270, -590, 10, 3400, 60]], [88.4, [-450, 3290, -380, 30, 3310, 300]], [89.8, [-565, 3310, -110, 60, 3270, 480]], [91, [-560, 3370, -120, 50, 3360, 440]], [92.6, [-400, 3830, -330, 0, 3880, 0]], [94.4, [-250, 4160, -440, 0, 4240, 0]], [97.2, [30, 4570, -620, 0, 4760, 20]], [99.8, [50, 4550, -620, 0, 4720, 20]], [101.6, [270, 4540, -560, 330, 4590, 60]], [104.2, [290, 4580, -550, 345, 4640, 60]], [106.2, [170, 5150, -420, 0, 5210, 0]], [108.4, [-20, 5490, -560, 0, 6080, 20]], [110.8, [0, 5560, -520, 0, 6330, 10]], [113, [-70, 5560, -480, 0, 6330, 10]], [115.2, [-230, 5400, -380, 0, 5830, 0]], [117.4, [-280, 5320, -320, 0, 5760, 0]], [120, [-300, 5305, -300, 0, 5765, 0]]]],
    [120, 'T', [[120, [-140, 5720, -540, 0, 5760, 0]], [121.2, [-130, 5690, -520, 0, 5730, 0]], [122.8, [-90, 5260, -490, 0, 5230, 0]], [126, [50, 3650, -480, 0, 3600, 0]]]],
    [126, 'T', [[126, v6(-232, 520, -256, 62, 512, 0)], [129, v6(-220, 516, -248, 66, 510, 0)], [131, v6(-212, 514, -242, 68, 508, 0)]]],
    [131, 'T', [[131, [40, 330, -620, 0, 470, 0]], [133.4, [30, 330, -620, 0, 480, 0]], [137, [-60, 250, -620, 0, 480, 0]], [140, [-110, 160, -610, 0, 470, 0]]]],
    [140, 'T', [[140, [-90, 200, -560, 0, 900, 0]], [142.6, [-60, 230, -520, 0, 1500, 0]], [144.6, [-40, 330, -500, 0, 900, 0]], [146, [-20, 470, -420, 0, 540, 0]], [147.4, [0, 500, -330, 0, 512, 0]], [149, [0, 500, -330, 0, 510, 0]], [150.6, [20, 480, -400, 0, 500, 0]]]],
    [150.6, 'T', [[150.6, [70, 330, -560, 0, 470, 0]], [153, [40, 200, -610, 0, 560, 10]], [156, [-60, 130, -620, 0, 900, 20]], [158.6, [-110, 120, -600, 0, 1300, 20]]]],
    [158.6, 'T', [[158.6, v6(-330, 520, -470, 0, 500, 0)], [162.6, v6(-236, 540, -264, 50, 540, 0)], [168, v6(-220, 528, -250, 56, 536, 0)], [174, v6(-214, 526, -246, 58, 536, 0)]]]
  ].map(([t, k, r]) => [t, k, route(r)]);
  const shotAt = T => { let s = SHOTS[0]; for (const q of SHOTS) if (T >= q[0]) s = q; return s; }; path1 = T => SHOTS[SHOTS.length - 1][2](T).slice(0, 3);
  const HITS = [[7.0, 5], [SLAM, 13], [73.4, 8], [75.2, 6], [86, 22], [98.75, 8], [109.9, 16], [SEAT, 6]];
  function filmAt(b, c, T, X, Y, o) {
    seen = { fine: LITE ? 36 : 12, x0: -X - 10, y0: -Y - 10, x1: X + 10, y1: Y + 10, px: b.canvas ? b.canvas.width / (2 * X) : 1 };
    const [, kind, path] = shotAt(T), v = path(T).slice(); let j = 0; for (const [t, k] of HITS) j += k * thud(T, t); v[1] += j; v[4] += j * 0.4;
    const P = aim(v.slice(0, 3), v.slice(3), 0, { f: 700, near: kind === 'O' ? 240 : 70 }); if (kind === 'O') outside(b, c, T, P, X, Y); else tower(b, c, T, P, X, Y, o);
    exposure(c, T, X, Y, kind === 'O' ? 0 : warm(clamp(floor(P.pos[1] / H), 0, 4), T));
  }
  function frameAt(b, c, T, X, Y, o = {}) { filmAt(b, c, T, X, Y, o); }

  // ---- Outside: a tower of grey steel in a grey sky, wheels turning in its slits, and one small light coming down. ----
  const outM = lazy(() => { const V = [], F = []; const prof = [[1500, -900], [1250, 0], [1040, 700], [980, 2400], [1120, 2560], [1120, 2760], [960, 2900], [900, 4300], [1080, 4520], [1080, 4760], [760, 5000], [620, 5700], [90, 6500]], n = LITE ? 18 : 28; const M = lathe0(prof, n, 'w0', { hard: true }); M.F.forEach((f, i) => { f.d = facade; f.m = (i % n + floor(i / n)) % 2 ? 'w0' : 'w1'; }); const but = list(9, i => { const a = i / 9 * tau + 0.35, B1 = loftBut(a); return B1; }); return [M, but]; });
  function loftBut(a) { const p = [[1330, -300, 420], [1170, 2300, 200], [1060, 2500, 130]], V = [], F = []; for (const [r, y, w] of p) for (const [dx, dz] of [[-w / 2, 0], [w / 2, 0], [w / 2, -500], [-w / 2, -500]]) V.push([sin(a) * (r + 160 + dz) + cos(a) * dx, y, cos(a) * (r + 160 + dz) - sin(a) * dx]); for (let i = 0; i < 2; i++) for (let k = 0; k < 4; k++) { const v = [i * 4 + k, i * 4 + (k + 1) % 4, i * 4 + 4 + (k + 1) % 4, i * 4 + 4 + k], n = [[sin(a), 0.1, cos(a)], [cos(a), 0, -sin(a)], [-sin(a), 0, -cos(a)], [-cos(a), 0, sin(a)]][k]; F.push({ v, n: norm(n), m: 'rib', d: facade }); } F.push({ v: [8, 9, 10, 11], n: [0, 1, 0], m: 'lip' }); return wind({ V, F }); }
  const puffs2 = lazy(() => list(3, i => puff(i * 7 + 3, { hi: '#dfe6ea', mid: '#7a9bbd', lo: '#7d8b95', size: LITE ? 128 : 192 })));
  const SKYDROP = route([[24.2, [-560, 3400, -3300]], [25.6, [-420, 2950, -3000]], [27.4, [60, 2100, -2300]], [29.2, [470, 1330, -1010]], [29.5, [474, 1310, -960]]]);
  function outside(b, c, T, P, X, Y) {
    const hz = P.horizon, g = b.createLinearGradient(0, hz - 1500, 0, hz + 700); ['#192342', '#405f89', '#cce5fd', '#f8cda9'].forEach((q, i) => g.addColorStop([0, 0.4, 0.68, 1][i], q)); b.fillStyle = g; b.fillRect(-X * 1.3, -Y * 1.3, 2.6 * X, 2.6 * Y);
    const cl = (z0, z1, n, a) => { for (let i = 0; i < n; i++) { const x = (noise(i * 3 + z0) - 0.5) * 9000 + T * 12, z = lerp(z0, z1, noise(i * 7)), y = -500 + 900 * noise(i * 5) - (z < 0 ? 900 : 0) + (i % 4 === 0 ? 3800 * noise(i) + 900 : 0), p = P.proj([x, y, z]); if (p && p[2] > 500) billow(b, puffs2()[i % 3], p[0], p[1], 1500 * P.f / p[2] * (0.6 + 0.7 * noise(i * 11)), a, 0); } };
    cl(3000, 7000, LITE ? 22 : 34, 0.8); const L = lamps({ sun: { dir: [-0.6, 0.6, -0.5], col: '#e6eef4', power: 0.7 }, sky: '#cce5fd', ground: '#192342', amb: 0.5, haze: ['#7a9bbd', 2500, 9000, 0.7] }), B = beams(L, P.pos), items = []; const [M0, BU] = outM(), near2 = i => { const a = i / 9 * tau + 0.35; return sin(a) * P.pos[0] + cos(a) * P.pos[2] > 900; }; BU.forEach((M1, i) => { if (!near2(i)) paint(faces(b, P, M1, {}, B, { look: wallL })); }); paint(faces(b, P, M0, {}, B, { look: wallL })); BU.map((M1, i) => [i, M1]).filter(([i]) => near2(i)).map(([i, M1]) => ({ d: away(P, M1.V[0]), draw: () => paint(faces(b, P, M1, {}, B, { look: wallL })) })).sort((p, q) => q.d - p.d).forEach(q => q.draw());
    // Slits in the wall with a wheel turning in each, and cold eyes in the crown.
    for (const [a, y, n, r, R1] of [[0.3, 1500, 16, 210, 1062], [-0.35, 1050, 20, 260, 1080], [-0.1, 3500, 14, 200, 962], [0.75, 3700, 12, 170, 946], [-0.8, 2000, 16, 220, 1040]]) { const fr = [sin(a + PI) * R1, y, cos(a + PI) * R1], R = RY(a), at = (x, y1, z) => at3(fr, R, 1, [x, y1, z]), arch = [...list(9, i => [cos(i / 8 * PI) * r * 1.2, r * 0.4 + sin(i / 8 * PI) * r * 0.95]), [-r * 1.2, -r * 1.1], [r * 1.2, -r * 1.1]]; const q = arch.map(([x, y1]) => P.proj(at(x, y1, -14))); if (q.some(s => !s)) continue; poly(b, q.map(s => [s[0], s[1]]), '#1c262e', '#c4ced4', 10 * P.f / q[0][2]); paint(faces(b, P, gear(n, r, 0, { spoke: true, deep: 40 }), { at: at(0, 0, -30), R: mul(R, RZ(tock(T) * tau / n)) }, B, { look: gearLook(LIME, 0, 0, n % 3) })); }
    lay(b, () => { for (const a of [-0.55, 0, 0.55]) { const p = P.proj([sin(a + PI) * 1095, 4640, cos(a + PI) * 1095]); if (p) { disc(b, p[0], p[1], 58 * P.f / p[2], ICE); glow(b, p[0], p[1], 330 * P.f / p[2], ICE, 0.7); } } });
    const d = SKYDROP(T), kc = [[490, 1420, -960], [470, 1370, -975], [482, 1320, -972], [462, 1270, -985]].map(P.proj); if (kc.every(Boolean)) line(b, kc.map(s => [s[0], s[1]]), '#141c22', 16 * P.f / kc[0][2]);
    const tr = list(16, i => P.proj(SKYDROP(T - i * 0.035))).filter(Boolean); lay(b, () => { for (let i = 1; i < tr.length; i++) line(b, [tr[i - 1], tr[i]].map(s => [s[0], s[1]]), rgba(FIVE[i % 5], 0.7 * (1 - i / 16)), max(1, (34 - i * 1.8) * P.f / tr[i][2])); }); const p = P.proj(d); if (p && T < 29.4) { const k = P.f / p[2]; lay(b, () => glow(b, p[0], p[1], (200 + 90 * pulse(T)) * k, LIME, 0.8)); disc(b, p[0], p[1], 32 * k, '#efffc0'); }
    for (let i = 0; i < (LITE ? 16 : 26); i++) { const a = noise(i * 3) * tau, r = 1300 + 500 * noise(i * 7), p = P.proj([sin(a) * r + 30 * T, -260 + 260 * noise(i * 5), cos(a) * r]); if (p && p[2] > 400) billow(b, puffs2()[i % 3], p[0], p[1], 900 * P.f / p[2] * (0.7 + 0.6 * noise(i * 11)), 0.85, 0); } motes(c, P, T);
  }
  LATER.push(outM, puffs2);

  // ---- The page. A frame that throws is skipped, not the act; the canvases keep their scale. ----
  function play(stage, ms, t0, rate, frame, end) {
    let told = false; return stage.shoot(ms, (b, c, t) => { const T = t0 + t * rate; b.save(); c.save(); try { frame(b, c, T); } catch (e) { for (const x of [b, c]) { for (let i = 0; i < 64; i++) x.restore(); x.save(); } if (!told) { told = true; root.console?.warn?.('Bioman: skipped a frame', T.toFixed(2), e); } return; } b.restore(); c.restore(); root.SentaiKeyTurnKit.canvas.cover(T > 1.1 && T < END - 1.6); }, end);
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
  const FIRST = [keyArt, keyMesh];
  const READY = [...FIRST, ...LATER];
  let done1 = 0; const prepare = () => { if (done1 < READY.length) { const f = READY[done1++]; try { f(); } catch { /* it is made again where it is used */ } } };
  async function charge({ rotor }) {
    while (done1 < FIRST.length) prepare();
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
  themes.bioman = {
    models: LITE ? 'light' : 'full',
    bench: { covers: true, moments: [4, 12, 19, 31, 38, 45, 52, 58, 69, 75, 86, 99, 111, 118, 128, 137, 148, 168], ready: () => { while (done1 < READY.length) prepare(); } },
    get charge() { return reduced() ? undefined : charge; },
    get flight() { return reduced() ? undefined : flight; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
