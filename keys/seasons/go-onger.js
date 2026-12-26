// Go-onger (2008) · The Last Engine Running. Rebuilt by Claude on the modelled kit (2026-12-26), from the plan agreed with
// Axel that day. A battered little living engine, the last one still going, scrubs the colour back into a world the Gaiark
// have fouled, with the part (29, the shoulder trims) as its two scrubbing pads. Soot keeps falling and undoes its work, so
// it climbs to the source: a giant smokestack, which has been the robot all along, under years of grime.
// One clock T runs through the three acts. World: robot units (it is 535 tall), y up, fronts look to -z; the little engine is
// about 60 long. The camera mostly looks to +z, where the stack stands at S. The engine's insides have a space of their own.
(function (root) {
  'use strict';
  const { themes, pageLayer, svgEl, lerp, clamp, mix: tint } = root.SentaiKeyTurnKit;
  const { tau, rise, noise, line, poly, disc, fade, glow, theatre, frac, rgba, light, deep, space, model, rig } = root.SentaiKeyTurnKit.canvas;
  const { aim, camera, farPoint, face: flat, seg } = space;
  const { mats, lamps, loft, lathe: lathe0, ball: ball0, tube: tube0, plate: plate0, block: block0, surface, join, move, mirror, over, warp, texture, faces: facesOf, paint, robotRig, robotLook, robot, turn, beams, shine, vec, drawing, sheet, puff, billow, flames, solidsOf, grain, shadow } = model;
  const { sin, cos, PI, min, max, floor, ceil, hypot, abs, atan2, sqrt, round } = Math;
  const { add, sub, dot, cross, norm, mix: mid, app, mul } = vec;
  const white = '#ffffff', black = '#000000', sides = [-1, 1];
  const ACT2 = 50, ACT3 = 104, END = 176;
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

  // ---- The season key: an engine block with a piston. y runs up from the tip of the blade, its front at -z. ----
  const KEYH = 545, outline = pts => pts.map(([x, y]) => [x - 120, KEYH - y]).reverse();
  const keyArt = lazy(() => drawing(root.SentaiKeys.renderKey('go-onger', 'after'), 480, 1090)), BOWZ = 16, BLADEZ = 8;
  const keyMesh = lazy(() => {
    const st = mats.metal('#d2d7dc', { metal: 0.5 }), brass = mats.metal('#eab845', { metal: 0.55 }), dark = mats.metal('#6d7478'), blue = mats.paint('#1f4e9a'), amber = mats.metal('#f2a33a', { metal: 0.4 });
    const half = [[120, 8], [164, 8], [176, 32], [212, 44], [230, 94], [226, 150], [206, 196], [154, 212], [132, 236], [120, 252]], frame = k => [...half, ...[...half].reverse().slice(1, -1).map(([x, y]) => [240 - x, y])].map(([x, y]) => [120 + (x - 120) * k, 126 + (y - 126) * k]);
    const bit = (x0, x1, y0, y1, z) => move(block0(x1 - x0, y1 - y0, 2 * z, brass, { bevel: 0 }), { at: [(x0 + x1) / 2 - 120, KEYH - y1, 0] });
    const slabOf = (pts, z, m) => move(plate0(outline(pts), 2 * z, m, { bevel: 0, fan: true }), { at: [0, 0, -z] }), dot1 = (x, y, r, z, m) => slabOf(list(12, i => [x + r * cos(i / 12 * tau), y + r * sin(i / 12 * tau)]), z, m);
    return join(slabOf(frame(1), BOWZ, st), slabOf(frame(0.9), BOWZ + 0.6, blue), slabOf([[90, 54], [150, 54], [150, 96], [90, 96]], BOWZ + 6, amber), slabOf([[110, 96], [130, 96], [126, 132], [114, 132]], BOWZ + 4, st), dot1(120, 148, 20, BOWZ + 5, amber),
      move(block0(40, 78, 26, st, { bevel: 0 }), { at: [0, 283, 0] }), dot1(120, 218, 14, BOWZ + 2, st), move(block0(56, 38, 22, dark, { bevel: 0 }), { at: [0, 253, 0] }), bit(114, 158, 290, 536, BLADEZ), bit(96, 114, 290, 326, BLADEZ), ...[98, 90, 98, 90, 98].map((x, i) => bit(x, 114, 348 + 38 * i, 364 + 38 * i, BLADEZ)));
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
  const track1 = keys => t => { const n = keys.length; if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < n; i++) if (t < keys[i][0]) { const [a, u] = keys[i - 1], [b, v] = keys[i]; return u === v ? u : lerp(u, v, rise(t, a, b)); } return keys[n - 1][1]; };
  const yawTo = (dx, dz) => atan2(-dx, -dz), lerpC = (u, ...cs) => { const k = unit(u) * (cs.length - 1), i = min(cs.length - 2, floor(k)); return tint(cs[i], cs[i + 1], k - i); };
  const put = (out, c, P, M, pl, B, o = {}) => { const at = pl.at || [0, 0, 0], from = o.from || at; out.push({ d: away(P, from) - (o.bias || 0), draw: () => paint(faces(c, P, M, pl, B, o)) }); };
  const trace = (c, q) => { c.moveTo(q[0][0], q[0][1]); for (let i = 1; i < q.length; i++) c.lineTo(q[i][0], q[i][1]); };
  const puffs = lazy(() => [0, 1, 2].map(i => puff(40 + i, { hi: '#a39a90', mid: '#5e564f', lo: '#2a2522', size: LITE ? 128 : 192, lobes: LITE ? 30 : 46 }))), whites = lazy(() => [0, 1, 2].map(i => puff(60 + i, { hi: '#ffffff', mid: '#e6eef4', lo: '#aebfce', size: LITE ? 128 : 192, lobes: LITE ? 30 : 46 })));

  // ---- Act 1, first half: the inside of a living engine. A spark is born at the key's contact and runs along the one lead
  // to the heart; what it passes twitches. When the heart takes, everything turns. ----
  const SPARK = 5.1, AT = 21.6, CATCH = 27.2, OUT = 33.4, HEART = [0, 300, 1980], PLUG = [0, 452, 1868];
  const LEAD = [[0, 424, 60], [10, 380, 130], [-60, 300, 230], [-140, 210, 350], [-70, 110, 480], [90, 100, 620], [196, 190, 770], [176, 350, 920], [60, 476, 1050], [-110, 500, 1180], [-196, 380, 1330], [-120, 230, 1470], [130, 330, 1600], [150, 500, 1730], [50, 600, 1850], [0, 545, 1903]];
  const leadAt = route(LEAD.map((p, i) => [i, p])), leadS = track1([[SPARK, 0], [7, 1.2], [10, 4.4], [13, 6.8], [16.6, 9.6], [19.4, 12.2], [21.4, 15]]);
  const sparkAt = T => leadAt(leadS(T));
  // How far everything has turned: nothing until the heart takes, then it gathers way.
  const phi = T => { const u = T - 28.2; return u <= 0 ? 0 : 3.6 * (u < 2 ? u * u / 4 : u - 1); };
  const nudge = (T, z) => { const s = sparkAt(T), d = (s[2] - z) / 90; return T < SPARK || T > AT || d < 0 || d > 6 ? 0 : 0.2 * sin(d * 5) * Math.exp(-d); };
  const beat = T => { if (T < CATCH) return 0; const u = ((T - CATCH) % 1.25) / 1.25; return max(0, sin(PI * unit(u / 0.22))) + 0.6 * max(0, sin(PI * unit((u - 0.26) / 0.22))); };
  const warm = T => rise(T, CATCH, 30.5);
  const IM = { iron: mats.metal('#5a626a', { metal: 0.45 }), steel: mats.metal('#98a4ac', { metal: 0.6 }), brass: mats.metal('#c89238', { metal: 0.5 }), copper: mats.metal('#b4552a', { metal: 0.5 }), rust: mats.matte('#7a4428'), rubber: mats.matte('#2c2c30', { wrap: 0.3 }), red: mats.paint('#a8301f'), blue: mats.paint('#2a4f8c'), skin: mats.cloth('#8c3a2c'), white: mats.plastic('#e6ddcc') };
  const wheelOf = (r, w, m, hub, n) => { // a spoked wheel, its axle along x
    const rim = lathe([[r * 0.84, -w / 2], [r, -w / 2], [r, w / 2], [r * 0.84, w / 2], [r * 0.84, -w / 2]], 22, m, { hard: true }), H = lathe([[0, -w * 0.7], [r * 0.24, -w * 0.7], [r * 0.24, w * 0.7], [0, w * 0.7]], 10, hub, { hard: true });
    return move(join(rim, H, ...list(n, i => { const a = i / n * tau; return move(block0(r * 0.72, w * 0.5, r * 0.16, m, { bevel: 0 }), { at: [cos(a) * r * 0.54, -w * 0.25, sin(a) * r * 0.54], turn: [0, -a, 0] }); })), { turn: [0, 0, PI / 2] });
  };
  const gearOf = (r, w, n, m, hub) => join(wheelOf(r, w, m, hub, 5), ...list(n, i => { const a = i / n * tau; return move(block0(w * 0.9, r * 0.13, r * 0.17, m, { bevel: 0 }), { at: [0, cos(a) * r - r * 0.02 * cos(a), sin(a) * r], turn: [a, 0, 0] }); }));
  const bigP = lazy(() => wheelOf(140, 40, IM.iron, IM.brass, 6)), midP = lazy(() => wheelOf(78, 40, IM.blue, IM.steel, 5)), lowP = lazy(() => wheelOf(56, 40, IM.brass, IM.iron, 4)), gearA = lazy(() => gearOf(128, 34, 20, IM.brass, IM.iron)), gearB = lazy(() => gearOf(82, 34, 13, IM.steel, IM.red));
  const pistonM = lazy(() => join(lathe([[0, -26], [44, -26], [46, -20], [46, 20], [40, 26], [0, 26]], 16, IM.steel, { hard: true }), over(lathe([[47, 4], [47, 9]], 16, IM.rubber), 1), over(lathe([[47, 13], [47, 18]], 16, IM.rubber), 1)));
  const rodM = lazy(() => join(move(block0(17, 170, 13, IM.iron, { bevel: 0 }), {}), move(lathe([[0, -10], [20, -10], [20, 10], [0, 10]], 10, IM.brass, { hard: true }), { turn: [PI / 2, 0, 0] })));
  const webM = lazy(() => join(...sides.map(f => move(block0(38, 112, 12, IM.iron, { bevel: 0 }), { at: [0, -46, f * 20] })), move(lathe([[0, -26], [13, -26], [13, 26], [0, 26]], 8, IM.steel, { hard: true }), { at: [0, 46, 0], turn: [PI / 2, 0, 0] })));
  const cageM = lazy(() => join(...list(4, i => { const a = PI / 4 + i * PI / 2; return stand(9, 250, 9, IM.iron, [60 * cos(a), 170, 60 * sin(a)]); }), move(lathe([[50, 0], [70, 0], [70, 26], [50, 26], [50, 0]], 16, IM.red, { hard: true }), { at: [0, 420, 0] }), move(lathe([[50, 0], [68, 0], [68, 16], [50, 16], [50, 0]], 16, IM.iron, { hard: true }), { at: [0, 182, 0] })));
  const camM = lazy(() => join(...list(4, i => { const a = i * 1.7; return move(lathe([[0, -11], [26, -11], [26, 11], [0, 11]], 12, IM.brass, { hard: true }), { at: [12 * cos(a), 12 * sin(a), 760 + 140 * i], turn: [PI / 2, 0, 0] }); }), rod([0, 0, 690], [0, 0, 1260], 11, IM.steel, 8)));
  const coilM = lazy(() => tube(list(less(37, 25), i => { const u = i / (less(37, 25) - 1); return [22 * cos(u * tau * 5), 96 * u, 22 * sin(u * tau * 5)]; }), 4, 4, IM.steel));
  const valveM = lazy(() => join(rod([0, -120, 0], [0, 62, 0], 6, IM.steel), move(lathe([[0, 0], [32, 0], [30, 7], [7, 20], [0, 20]], 14, IM.copper, { hard: true }), { at: [0, -130, 0] }), move(lathe([[0, 0], [30, 0], [30, 7], [0, 7]], 12, IM.brass, { hard: true }), { at: [0, 56, 0] })));
  const lungM = lazy(() => join(lathe(list(15, i => [i % 2 ? 96 : 70, i * 16]), 18, IM.skin), move(lathe([[0, 0], [84, 0], [84, 12], [0, 12]], 18, IM.brass, { hard: true }), { at: [0, 222, 0] })));
  const lungFoot = lazy(() => lathe([[0, -16], [104, -16], [104, 2], [0, 2]], 18, IM.iron, { hard: true }));
  const heartM = lazy(() => { const s = 172; return join(warp(ball(s, IM.copper, 22, 14), (x, y, z) => [x * 1.04, y * (y > 0 ? 0.92 : 1.12), z]), ...[-0.62, 0.62].map(a => tube(list(13, i => { const b = -PI * 0.42 + i / 12 * PI * 0.84; return [sin(a) * cos(b) * s * 1.07, sin(b) * s * (b > 0 ? 0.95 : 1.15), -cos(a) * cos(b) * s * 1.03]; }), 9, 5, IM.brass)), move(lathe([[92, 0], [120, 0], [120, 34], [104, 42], [92, 34], [92, 0]], 22, IM.brass, { hard: true }), { at: [0, -8, -146], turn: [-PI / 2, 0, 0] }), ...list(10, i => { const a = i / 10 * tau; return move(ball(7, IM.steel, 6, 4), { at: [106 * cos(a), -8 + 106 * sin(a), -188] }); })); });
  const plugM = lazy(() => join(lathe([[0, -70], [5, -70], [5, -34], [20, -34], [20, -4], [32, -4], [32, 18], [17, 18]], 6, IM.steel, { hard: true }), lathe([[16, 18], [16, 34], [20, 38], [15, 44], [18, 50], [13, 58], [15, 64], [10, 72], [0, 72]], 12, IM.white)));
  const tubesM = lazy(() => [[[[-150, 330, 1980], [-280, 420, 1900], [-360, 560, 1700], [-372, 620, 1300], [-380, 630, 700], [-380, 600, 100]], 26, 'red'], [[[150, 260, 1980], [270, 170, 1880], [350, 40, 1700], [360, -10, 1300], [365, -20, 700], [360, 0, 100]], 24, 'blue'], [[[90, 440, 1990], [180, 580, 1900], [330, 660, 1650], [345, 660, 1200], [350, 640, 600]], 17, 'copper'], [[[-110, 160, 1970], [-250, 40, 1860], [-330, -20, 1600], [-345, -20, 1000]], 19, 'rust']].map(([p, r, m]) => { const f = route(p.map((q, i) => [i, q])), n = less(26, 15); return tube(list(n, i => f(i / (n - 1) * (p.length - 1))), r, 8, IM[m]); }));
  const leadM = lazy(() => { const n = less(110, 72); return list(6, k => { const a = floor(k * n / 6), b = floor((k + 1) * n / 6); return tube(list(b - a + 1, i => leadAt((a + i) / n * (LEAD.length - 1))), 6.5, 5, mats.plastic('#c8401e')); }); });
  const ribM = lazy(() => tube(list(20, i => { const a = i / 20 * tau, q = v => sign2(v) * abs(v) ** 0.42; return [430 * q(cos(a)), 330 + 400 * q(sin(a)), 0]; }), 17, 5, IM.iron, { closed: true })), sign2 = Math.sign;
  const barrelM = lazy(() => join(move(lathe([[34, 0], [74, 0], [74, 50], [60, 64], [34, 64], [34, 0]], 18, IM.brass, { hard: true }), { at: [0, 470, -96], turn: [PI / 2, 0, 0] }), ...sides.map(f => stand(16, 60, 12, IM.copper, [f * 40, 400, 96]))));
  const bladeIn = lazy(() => move(join(block0(44, 246, 16, IM.brass, { bevel: 0 }), ...[0, 1, 2, 3, 4].map(i => move(block0(i % 2 ? 24 : 15, 16, 16, IM.brass, { bevel: 0 }), { at: [-33, 18 + 38 * i, 0] }))), { at: [6, 0, 0] }));
  const plateM = lazy(() => join(...list(5, i => list(8, j1 => { const j = j1 - 3; return i === 2 && j === 2 ? null : move(block0(236, 236, 24, i === 1 && j === 3 ? IM.rust : IM.iron, { bevel: 5 }), { at: [(i - 2) * 240, 470 + (j - 2) * 240 - 118, -112] }); })).flat(), move(lathe([[38, 0], [118, 0], [118, 14], [100, 22], [54, 22], [38, 12], [38, 0]], 26, IM.brass, { hard: true }), { at: [0, 470, -122], turn: [-PI / 2, 0, 0] }), ...list(4, i => list(4, j => move(ball(9, IM.steel, 7, 4), { at: [(i - 1.5) * 240, 470 + (j - 1.5) * 240, -126] }))).flat()));

  // Along the walls: dials that lie at nothing until the heart beats, small wheels, tanks with a bubble in them.
  const dialM = lazy(() => move(join(lathe([[0, 0], [40, 0], [46, 4], [46, 12], [38, 14], [38, 6], [0, 6]], 18, IM.brass, { hard: true }), over(lathe([[0, 7], [37, 7]], 18, IM.white), 2)), { turn: [0, 0, -PI / 2] })), needleM = lazy(() => join(stand(2, 32, 5, IM.red, [0, -4, 0]), stand(3, 8, 10, IM.iron, [0, -4, 0])));
  const tankM = lazy(() => join(lathe([[0, 0], [34, 0], [34, 20], [28, 20], [28, 200], [34, 200], [34, 224], [0, 240]], 12, IM.copper, { hard: true }), ...[60, 100, 140, 180].map(y => move(lathe([[29, 0], [32, 0], [32, 6], [29, 6]], 12, IM.steel, { hard: true }), { at: [0, y, 0] })), rod([0, 230, 0], [0, 330, 0], 8, IM.steel)));
  const WALLS = [...list(5, i => ['dial', -412, 300 + 120 * (i % 2), 800 + 130 * i]), ['gearA', 398, 470, 780], ['gearB', 398, 300, 890], ['midP', 398, 520, 1010], ['gearA', 398, 330, 1130], ['lowP', 398, 510, 1240], ['tank', -350, -70, 860], ['tank', -350, -70, 960], ['tank', -350, -70, 1060], ['tank', 340, -70, 1300], ['tank', -330, -70, 250], ['tank', 330, 60, 180], ['dial', -412, 500, 200], ['dial', -412, 420, 1640], ['dial', -412, 300, 1720]];

  const INSIDE = [dialM, needleM, tankM, bigP, midP, lowP, gearA, gearB, pistonM, rodM, webM, cageM, camM, coilM, valveM, lungM, lungFoot, heartM, plugM, tubesM, leadM, ribM, barrelM, bladeIn, plateM, puffs];

  // The key comes to the lock: tip toward +z, face up; then a quarter turn.
  const keyIn = T => { const u = rise(T, 0.6, 3.3), z = lerp(-420, 92, u), q = rise(T, 3.7, 4.6) - 0.5; return { at: [0, 470, z], R: mul(turn(0, 0, -q * PI / 2), mul(turn(-PI / 2, 0, 0), [1, 0, 0, 0, 1, 0, 0, 0, 1])), s: 0.8, cut: max(0, (z + 134) / 0.8) }; };
  function lampsIn(T) {
    const s = sparkAt(T), on = rise(T, SPARK, SPARK + 0.3) * (1 - rise(T, AT, AT + 0.5)), w = warm(T), k = 1 + 0.25 * beat(T), pts = [{ at: [0, 480, -60], col: '#bcd2ff', power: 0.9 * (1 - rise(T, 8, 11)), reach: 240 }];
    if (on > 0) pts.push({ at: [s[0], s[1] + 16, s[2] - 26], col: '#ffc070', power: 1.9 * on, reach: 230 });
    const e = ember(T); if (e > 0) pts.push({ at: [0, 290, 1760], col: '#ff8a3a', power: 0.5 * e + 1.5 * w * k, reach: 260 + 620 * w }); if (w > 0) pts.push({ at: [0, 560, 1000], col: '#ffb468', power: 1.5 * w * k, reach: 760 }, { at: [120, 420, 500], col: '#ffc890', power: 0.9 * w, reach: 420 });
    return lamps({ sun: { dir: [0.3, 0.9, -0.4], col: '#7d90b0', power: 0.1 + 0.12 * w }, sky: '#8494b4', ground: '#4a3426', amb: 0.24 + 0.4 * w, haze: [lerpC(w, '#07080b', '#3a1d12'), 300, 1700, 0.82] });
  }
  // The one spark: it jumps, seems to die, and a grain of it is still alight.
  const ember = T => T < 21.9 ? 0 : T < 24.6 ? hold(T, 21.9, 22.2, 22.5, 23.7) : max(0.4 * rise(T, 24.8, 25.6), warm(T));
  const grainAt = T => { const u = go(T, 24.6, CATCH); return [16 * sin(u * 7) * (1 - u), lerp(372, 236, u * u * 0.6 + u * 0.4), HEART[2] - 60]; };
  const INCAM = route([[4.9, [120, 520, -190, 0, 430, 80, 620]], [6.4, [150, 520, -40, -10, 370, 150, 640]], [8.4, [110, 390, 60, -120, 220, 360, 660]], [10.4, [30, 250, 290, 10, 120, 600, 680]], [12.6, [30, 210, 520, 170, 210, 830, 680]], [14.6, [250, 420, 700, 40, 440, 1080, 700]], [16.4, [230, 560, 960, -120, 480, 1220, 680]], [18.4, [40, 500, 1130, -130, 260, 1460, 660]], [20, [130, 330, 1400, 10, 340, 1720, 700]], [21.5, [190, 470, 1560, 0, 460, 1870, 820]], [23.6, [150, 420, 1580, 0, 400, 1880, 860]]]);
  const HEARTCAM = route([[23.6, [60, 330, 1560, 0, 296, 1840, 900]], [27.2, [24, 300, 1620, 0, 270, 1880, 980]], [28.8, [20, 310, 1480, 0, 300, 1880, 800]], [31.6, [176, 330, 640, -60, 320, 1500, 620]], [OUT, [184, 350, 400, -70, 320, 1400, 600]]]);
  const LOCKCAM = route([[0, [120, 1010, -860, 0, 480, -330, 860]], [3.2, [96, 860, -640, 0, 470, -230, 900]], [4.9, [70, 800, -560, 0, 470, -210, 980]]]);

  function inside(c, P, T, X, Y) {
    const L = lampsIn(T), B = beams(L, P.pos), w = warm(T), F = phi(T), out = [], z0 = P.pos[2], S = seen;
    const g = c.createLinearGradient(0, S.y0, 0, S.y1); g.addColorStop(0, '#050609'); g.addColorStop(1, lerpC(w, '#0a0a0d', '#2c140c')); c.fillStyle = g; c.fillRect(S.x0, S.y0, S.x1 - S.x0, S.y1 - S.y0);
    // Shell plates: five sides, cut in bays, each lit where it is.
    const wall = [[-430, -70], [430, -70], [430, 730], [-430, 730]], Mw = IM.iron;
    for (let i = 13; i >= 0; i--) { const z = 60 + i * 170; if (z + 170 < z0 + 8) continue; for (let k = 0; k < 4; k++) { const a = wall[k], b = wall[(k + 1) % 4], n = [[0, 1, 0], [-1, 0, 0], [0, -1, 0], [1, 0, 0]][k]; for (let j = 0; j < 3; j++) { const p = u => mid([...a, 0], [...b, 0], u), u0 = p(j / 3), u1 = p((j + 1) / 3), m = mid(u0, u1, 0.5), col = shine((i + j + k) % 5 ? Mw : IM.rust, n, [m[0], m[1], z + 85], B); flat(c, P, [[u0[0], u0[1], z + 3], [u1[0], u1[1], z + 3], [u1[0], u1[1], z + 167], [u0[0], u0[1], z + 167]], 'rgb(' + col.map(v => v * 210 | 0) + ')'); } } }
    for (let i = 0; i < 7; i++) put(out, c, P, ribM(), { at: [0, 0, 140 + i * 330] }, B, { from: [0, 330, 160 + i * 330] });
    const tw = z => nudge(T, z), far = z => z > z0 - 260;
    if (far(420)) { put(out, c, P, bigP(), { at: [-250, 350, 420], turn: [F + tw(420), 0, 0] }, B); put(out, c, P, midP(), { at: [-250, 130, 660], turn: [F * 1.8 + tw(660), 0, 0] }, B); put(out, c, P, lowP(), { at: [-250, 520, 670], turn: [F * 2.5 + tw(660), 0, 0] }, B); belt(out, c, P, B, F + tw(500)); }
    if (far(500)) { put(out, c, P, gearA(), { at: [266, 440, 480], turn: [F * 0.7 + tw(480), 0, 0] }, B); put(out, c, P, gearB(), { at: [266, 264, 366], turn: [-F * 0.7 * 128 / 82 - tw(480) + 0.12, 0, 0] }, B); put(out, c, P, lowP(), { at: [280, 90, 560], turn: [-F * 1.3, 0, 0] }, B); }
    for (let i = 0; i < 4; i++) { const z = 760 + 140 * i; if (!far(z)) continue; const a = F * 1.2 + [0, PI, PI, 0][i] + 0.6 + tw(z), px = -50 + 46 * sin(a), py = 40 + 46 * cos(a), cy = py + sqrt(170 * 170 - (px + 50) ** 2), tilt = atan2(px + 50, cy - py);
      put(out, c, P, webM(), { at: [-50, 40, z], turn: [0, 0, -a] }, B, { bias: -20 }); put(out, c, P, rodM(), { at: [px, py, z], turn: [0, 0, tilt] }, B); put(out, c, P, pistonM(), { at: [-50, cy + 22, z] }, B); put(out, c, P, cageM(), { at: [-50, -30, z] }, B, { from: [-50, 300, z + 40] });
      const v = 14 * max(0, cos(F * 0.6 + i * 1.7)) + 30 * abs(tw(z)); put(out, c, P, valveM(), { at: [-50, 560 - v, z] }, B); put(out, c, P, coilM(), { at: [-50, 520, z], R: [1, 0, 0, 0, 1 - v / 96, 0, 0, 0, 1] }, B, { bias: 4 }); }
    if (far(1000)) put(out, c, P, camM(), { at: [-50, 640, 0], turn: [0, 0, 0] }, B, { from: [-50, 650, 1010] });
    WALLS.forEach(([k, x, y, z], i) => { if (!far(z)) return; if (k === 'dial') { put(out, c, P, dialM(), { at: [x, y, z] }, B); put(out, c, P, needleM(), { at: [x + 12, y, z], turn: [2.2 - 3.4 * rise(T, 28.4 + noise(i), 30.4 + noise(i)) * (0.9 + 0.1 * beat(T)) - 3 * abs(tw(z)), 0, 0] }, B, { bias: 12 }); } else if (k === 'tank') put(out, c, P, tankM(), { at: [x, y, z] }, B); else put(out, c, P, { gearA, gearB, midP, lowP }[k](), { at: [x, y, z], turn: [(i % 2 ? 1 : -1) * F * (0.6 + 0.3 * (i % 3)) + tw(z), 0, 0], scale: 0.86 }, B); });
    const br = 0.86 + 0.14 * sin(T * 2.1) * rise(T, 29, 31); for (const f of sides) if (far(1480)) { put(out, c, P, lungFoot(), { at: [f * 300, 120, 1500] }, B, { bias: -30 }); put(out, c, P, lungM(), { at: [f * 300, 122, 1500], R: [1, 0, 0, 0, br, 0, 0, 0, 1] }, B); }
    tubesM().forEach((M, i) => put(out, c, P, M, { at: [0, 0, 0] }, B, { from: [[-1, 1, 1, -1][i] * 420, 300, max(z0 + 700, 1500)] }));
    leadM().forEach((M, i) => { const q = leadAt((i + 0.5) / 6 * (LEAD.length - 1)); if (q[2] > z0 - 240) put(out, c, P, M, {}, B, { from: q }); });
    if (z0 < 40) { put(out, c, P, barrelM(), {}, B, { from: [0, 470, -40] }); const k = keyIn(T); put(out, c, P, bladeIn(), { at: k.at, R: mul(k.R, turn(0, PI, 0)), scale: 0.8 }, B, { from: [0, 470, 0] }); }
    heart(out, c, P, B, T);
    out.sort((a, z) => z.d - a.d); for (const q of out) if (q.d > 0) q.draw();
    // The spark, its little forks and what it throws off.
    if (T > SPARK - 0.05 && T < AT + 0.3) { const s = sparkAt(T), q = P.proj(s); if (q) { const k = P.f / q[2], on = rise(T, SPARK - 0.05, SPARK + 0.25) * (1 - rise(T, AT, AT + 0.3)); lay(c, () => { glow(c, q[0], q[1], 150 * k, '#ff9a3a', 0.5 * on); glow(c, q[0], q[1], 46 * k, '#ffe2a0', 0.95 * on); disc(c, q[0], q[1], 7 * k * on, '#fffbe8');
      for (let i = 0; i < 5; i++) { const a = noise(i + floor(T * 14) * 7) * tau, r = (20 + 34 * noise(i * 3 + floor(T * 14))) * k; line(c, [[q[0], q[1]], [q[0] + cos(a + 0.5) * r * 0.5, q[1] + sin(a + 0.5) * r * 0.5], [q[0] + cos(a) * r, q[1] + sin(a) * r]], rgba('#ffe9b8', 0.8 * on), 2.4 * k); }
      for (let i = 0; i < 46; i++) { const age = frac(T * 0.9 + noise(i)), t0 = T - age * 1.1, p = sparkAt(t0); if (t0 < SPARK) continue; const v = P.proj([p[0] + (noise(i + 9) - 0.5) * 120 * age, p[1] + (noise(i + 19) * 60 - 20) * age - 170 * age * age, p[2] + (noise(i + 29) - 0.5) * 120 * age]); if (v) disc(c, v[0], v[1], (4.4 * (1 - age) + 0.8) * P.f / v[2], rgba(i % 3 ? '#ffb347' : '#fff0c0', 1 - age)); } }); } }
    // Dust hangs in the still air, and glows once there is a fire.
    lay(c, () => { for (let i = 0; i < 70; i++) { const p = P.proj([(noise(i) - 0.5) * 760, 700 * frac(noise(i + 50) + T * 0.01 * (1 + 4 * w)), z0 + 60 + 900 * noise(i + 90)]); if (p) glow(c, p[0], p[1], 7 * P.f / p[2], lerpC(w, '#8fa4c8', '#ffb060'), 0.35); } });
  }
  function belt(out, c, P, B, a) {
    const C = [[-250, 350, 420, 140], [-250, 520, 670, 56], [-250, 130, 660, 78]], pts = [], tan = (u, v) => { const dy = v[1] - u[1], dz = v[2] - u[2], d = hypot(dy, dz), th = atan2(dy, dz), be = Math.acos((u[3] - v[3]) / d); return th + be; };
    const n = 3; for (let i = 0; i < n; i++) { const u = C[(i + n - 1) % n], v = C[i], w = C[(i + 1) % n]; let a0 = tan(u, v), a1 = tan(v, w); while (a1 > a0) a1 -= tau; while (a1 < a0 - tau) a1 += tau; const m = less(9, 6); for (let k = 0; k <= m; k++) { const th = lerp(a0, a1, k / m), r = v[3] + 3; pts.push([v[1] + r * sin(th), v[2] + r * cos(th)]); } }
    const q = []; for (let i = 0; i < pts.length; i++) { const u = pts[i], v = pts[(i + 1) % pts.length], m = max(1, round(hypot(v[0] - u[0], v[1] - u[1]) / 60)); for (let k = 0; k < m; k++) q.push([lerp(u[0], v[0], k / m), lerp(u[1], v[1], k / m)]); }
    q.forEach((u, i) => { const v = q[(i + 1) % q.length], m = [-250, (u[0] + v[0]) / 2, (u[1] + v[1]) / 2], n = norm([0, -(v[1] - u[1]), v[0] - u[0]]), col = shine(IM.rubber, n, m, B); out.push({ d: away(P, m), draw: () => { flat(c, P, [[-232, ...u], [-268, ...u], [-268, ...v], [-232, ...v]], 'rgb(' + col.map(x => x * 255 | 0) + ')'); if (frac((i + a * 3) / 4) < 0.25) seg(c, P, [-232, ...u], [-232, ...v], '#d8a24a', 3); } }); });
  }
  function heart(out, c, P, B, T) {
    const k = 1 + 0.045 * beat(T), w = warm(T), e = ember(T), at = [HEART[0], HEART[1], HEART[2]];
    out.push({ d: away(P, at), draw: () => {
      const q = P.proj([0, 292, HEART[2] - 150 * k]); paint(faces(c, P, heartM(), { at, scale: k }, B)); if (!q) return;
      const r = 93 * k * P.f / q[2]; c.save(); c.beginPath(); c.ellipse(q[0], q[1], r, r, 0, 0, tau); c.clip(); c.fillStyle = lerpC(max(w, e * 0.4), '#0a0808', '#5a1c08'); c.fillRect(q[0] - r, q[1] - r, 2 * r, 2 * r);
      if (w > 0) { glow(c, q[0], q[1] + r * 0.3, r * 1.5, '#ff6a1a', 0.9 * w); flames(c, q[0], q[1] + r * 0.98, r * 1.5, r * (0.5 + 1.15 * w) * (1 + 0.12 * beat(T)), T, { seed: 3, a: w }); }
      if (T > 21.9 && T < 24.6 && e > 0) { glow(c, q[0], q[1] - r * 0.7, r * 1.1, '#ffd9a0', e); for (let i = 0; i < 22; i++) { const a = (T - 21.9) * (0.7 + noise(i)), x = (noise(i + 5) - 0.5) * 2 * a; disc(c, q[0] + x * r, q[1] - r * 0.8 + r * a * a * 0.9, 3.2 * r / 90, rgba('#ffcf80', max(0, 1 - a * 0.62))); } }
      if (T > 24.6 && T < CATCH + 1) { const p = P.proj([grainAt(T)[0], grainAt(T)[1], HEART[2] - 150 * k]), a = rise(T, 24.7, 25.5) * (1 - rise(T, CATCH + 0.3, CATCH + 1)); if (p) { glow(c, p[0], p[1], r * 0.55, '#ff8a2a', 0.8 * a); glow(c, p[0], p[1], r * 0.13, '#fff0c8', a); disc(c, p[0], p[1], r * 0.028, rgba('#fffbe8', a)); } }
      c.globalCompositeOperation = 'lighter'; c.lineWidth = r * 0.05; c.strokeStyle = 'rgba(255,255,255,.16)'; c.beginPath(); c.arc(q[0], q[1], r * 0.82, -2.5, -1.75); c.stroke(); c.restore();
      if (w > 0) lay(c, () => glow(c, q[0], q[1], r * (2.6 + 0.4 * beat(T)), '#ff8a3a', 0.42 * w));
    } });
    put(out, c, P, plugM(), { at: PLUG, turn: [0.42, 0, 0], scale: 1.25 }, B, { bias: 60 });
  }
  // From outside: the plate with the lock, and the key going in.
  function lock(c, P, T, X, Y) {
    const L = lamps({ sun: { dir: norm([0.5, 0.75, -0.6]), col: '#e8dcc8', power: 0.62 }, sky: '#8f8a86', ground: '#3a332e', amb: 0.36, haze: ['#4a443e', 700, 2200, 0.5] }), B = beams(L, P.pos), S = seen; c.fillStyle = '#14110f'; c.fillRect(S.x0, S.y0, S.x1 - S.x0, S.y1 - S.y0);
    paint(faces(c, P, plateM(), {}, B)); const p = P.proj([0, 470, -128]); if (p) disc(c, p[0], p[1], 34 * P.f / p[2], '#050404');
    // Soot lies on every edge, and slides off where the key pushes in.
    const d1 = rise(T, 2.4, 4.6); for (let j = 0; j < 5; j++) for (let i = 0; i < 15; i++) { const n = noise(i + 31 * j), at = [(i - 7) * 78 + 30 * n, 470 + (j - 2) * 240 + 116 - (j === 2 ? 0 : 0), -130 - 6 * n], q = P.proj(at); if (q) billow(c, puffs()[i % 3], q[0], q[1], (46 + 44 * n) * P.f / q[2], 0.62, n * 6); }
    for (const it of keyFaces(c, P, keyIn(T), B)) it.draw();
    for (let i = 0; i < 40; i++) { const n = noise(i + 7), a = n * tau, t = T - 2.6 - 1.8 * noise(i + 70), r = 60 + 50 * noise(i + 3); if (t < 0 || t > 2) continue; const q = P.proj([cos(a) * r, 470 + sin(a) * r - 180 * t * t, -140 - 50 * t]); if (q) disc(c, q[0], q[1], (3 + 6 * noise(i + 13)) * P.f / q[2], '#241f1c'); }
    flakes(c, T, X, Y, 0.55, 26);
  }
  // Soot in the air, near the lens and far: big soft flakes that turn as they fall.
  function flakes(c, T, X, Y, a, n = 60, col = '#1c1816') {
    if (a <= 0.01) return; const H = 2 * Y + 240, W = 2 * X + 200; c.save(); c.fillStyle = col;
    for (let i = 0; i < n; i++) { const z = noise(i * 7 + 1), s = z * z * 20 + 4, v = 50 + 130 * z, y = -Y - 120 + (noise(i + 200) * H + v * T) % H, x = -X - 100 + (noise(i + 400) * W + 40 * sin(T * 0.5 + i) + 16 * T * z + W) % W, b = T * (0.6 + z) + i; c.globalAlpha = a * (0.42 + 0.5 * (1 - z)); c.beginPath(); for (let k = 0; k < 6; k++) { const e = k / 6 * tau + b * 0.4, r = s * (0.65 + 0.5 * noise(i * 6 + k)); c.lineTo(x + cos(e) * r, y + sin(e) * r * (0.55 + 0.4 * sin(b))); } c.fill(); }
    c.restore();
  }

  // ---- The world outside: a valley under soot. What is clean and when. ----
  const S = [150, 0, 1180], CAP = 118.6, RAIN = 128.4, FOUL = 84.6, DIRT = '#5b544d', CARP = [-170, 120], BUSP = [250, 350], RVP = [-60, 520], POND = [60, -84];
  // The way the little engine takes while it scrubs: [t, [x, z]].
  const SWEEP = route([[33, [-430, -170]], [40.4, [-430, -170]], [42, [-392, -112]], [44.6, [-300, 28]], [46, [-276, 52]], [49, [-276, 52]], [50.4, [-250, 20]], [53, [-170, 50]], [55.6, [-84, 92]], [57.6, [-66, 168]], [59.4, [0, 120]], [61.2, [96, 26]], [63, [176, 130]], [64.6, [170, 246]], [66.8, [262, 268]], [68.6, [360, 276]], [70.2, [404, 360]], [71.8, [320, 440]], [73.6, [150, 430]], [75.2, [40, 452]], [76.6, [-76, 438]], [77.8, [-190, 380]], [79, [-268, 220]], [80.2, [-300, 110]], [81, [-276, 50]], [85.8, [-276, 50]], [86.6, [-230, 10]], [87.6, [-120, 40]], [88.4, [-60, 0]], [89.2, [-150, -30]], [90.2, [-262, 34]], [91, [-282, 44]], [98, [-282, 44]]]);
  const SCRUB0 = 49.8, SCRUB1 = 80.4, whenOf = new Map();
  // When the scrubbing first comes within r of a place (Infinity: never).
  function scrubbed(x, z, r = 95) { const id = round(x) + ',' + round(z) + ',' + r; let t = whenOf.get(id); if (t !== undefined) return t; t = Infinity; for (let u = SCRUB0; u < SCRUB1; u += 0.12) { const q = SWEEP(u); if (hypot(q[0] - x, q[1] - z) < r) { t = u; break; } } whenOf.set(id, t); return t; }
  const foul = (T, n = 0.5) => rise(T, FOUL + 1.6 * n, FOUL + 3 + 1.8 * n) * (T < RAIN ? 1 : 1), washed = (T, n = 0.5) => rise(T, RAIN + 2.2 + 5 * n, RAIN + 4.6 + 5 * n);
  // How clean a thing at x, z is at T (0 to 1). kept: the one the little engine holds its lid over.
  const cleanAt = (T, x, z, n = 0.5, r = 95, kept = 0) => { const w = washed(T, n); if (w >= 1) return 1; const t = scrubbed(x, z, r), u = T < t ? 0 : rise(T, t, t + 0.8) * (1 - foul(T, n) * (1 - kept)); return max(u, w); };
  const skyU = T => max(0.62 * hold(T, 70, 77, FOUL - 0.6, FOUL + 2.4), rise(T, CAP + 3.4, RAIN + 1) * 0.4 + rise(T, RAIN + 5, 144) * 0.6);
  // Grime over a material: matte and grey at 0, itself at 1. Twelve steps, each made once.
  const soiled = new Map();
  function grimed(name, m, u, dirt = DIRT) { const k = round(unit(u) * 12); if (k >= 12) return m; const id = name + m.col + k + dirt; let q = soiled.get(id); if (!q) { const f = k / 12; soiled.set(id, q = model.mat(tint(dirt, m.col, f * f * 0.9 + f * 0.1), { spec: lerp(0.03, m.spec, f), gloss: lerp(7, m.gloss, f), metal: m.metal * f, rim: lerp(0.08, m.rim, f), wrap: lerp(0.3, m.wrap, f), emit: m.emit * f, two: m.two })); } return q; }
  // Every face gets its name and a group; a look then gives each group its own share of grime.
  const tag = (M, g) => ({ V: M.V, F: M.F.map(f => { const n = f.v.length, p = [0, 0, 0]; for (const i of f.v) for (let k = 0; k < 3; k++) p[k] += M.V[i][k] / n; return { ...f, m: f.m + '|' + g(p) }; }) });
  const skins = (id, base, us, dirt) => { const o = {}; for (const n in base) for (let i = 0; i < us.length; i++) o[n + '|' + i] = grimed(id + n, base[n], us[i], dirt); return o; };
  const plainSkin = (id, base, u, dirt) => { const o = {}; for (const n in base) o[n] = grimed(id + n, base[n], u, dirt); return o; };

  const greyL = lazy(() => lamps({ sun: { dir: norm([-0.55, 0.75, -0.5]), col: '#e2d2ba', power: 0.62 }, sky: '#a89c90', ground: '#4c443c', amb: 0.5, haze: ['#94877a', 420, 3000, 0.86] })), dayL = lazy(() => lamps({ sun: { dir: norm([-0.55, 0.75, -0.5]), col: '#fff1d2', power: 1.12 }, sky: '#c2e4ff', ground: '#86a85c', amb: 0.5, haze: ['#c6e6f2', 1400, 7000, 0.62] }));
  function worldL(T) { const u = skyU(T), a = greyL(), b = dayL(); if (u <= 0) return a; if (u >= 1) return b; return { ...a, sun: { dir: a.sun.dir, col: tint(a.sun.col, b.sun.col, u), power: lerp(a.sun.power, b.sun.power, u) }, sky: tint(a.sky, b.sky, u), ground: tint(a.ground, b.ground, u), haze: [tint(a.haze[0], b.haze[0], u), lerp(420, 1400, u), lerp(3000, 7000, u), lerp(0.86, 0.62, u)] }; }

  // Smoke is soft, so it is laid in a small picture first and that is drawn once, over the whole screen: the same billows, a
  // fraction of the painting. One small picture for each use, made again when the canvas changes size. draw(g, reach) tells reach
  // where each billow lies (x, y, half width, half height), and only that much is laid over the film.
  const mists = {};
  function misted(id, c, draw, k = 3) {
    const W = c.canvas.width, H = c.canvas.height, w = ceil(W / k), h = ceil(H / k), m = mists[id] ||= document.createElement('canvas'); if (m.width !== w || m.height !== h) { m.width = w; m.height = h; }
    const g = m.getContext('2d'), t = c.getTransform(); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); g.setTransform(t.a / k, 0, 0, t.d / k, t.e / k, t.f / k);
    draw(g, (x, y, rx, ry) => { x0 = min(x0, x - rx); x1 = max(x1, x + rx); y0 = min(y0, y - ry); y1 = max(y1, y + ry); }); if (x1 <= x0) return;
    const X0 = clamp(floor((x0 * t.a + t.e) / k) - 1, 0, w), X1 = clamp(ceil((x1 * t.a + t.e) / k) + 1, 0, w), Y0 = clamp(floor((y0 * t.d + t.f) / k) - 1, 0, h), Y1 = clamp(ceil((y1 * t.d + t.f) / k) + 1, 0, h); if (X1 <= X0 || Y1 <= Y0) return;
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(m, X0, Y0, X1 - X0, Y1 - Y0, X0 * k, Y0 * k, (X1 - X0) * k, (Y1 - Y0) * k); c.restore();
  }

  const farC = u => lerpC(u, '#9c8f80', '#c4cac4', '#bfe2c8');
  function sky(c, P, T) {
    const u = skyU(T), q = seen, h = clamp(P.horizon, q.y0 - 400, q.y1 + 900), g = c.createLinearGradient(0, h - 1500, 0, h + 20); g.addColorStop(0, lerpC(u, '#37322e', '#5f7280', '#2f8ad6')); g.addColorStop(0.55, lerpC(u, '#6a6057', '#93a4ac', '#86c8ef')); g.addColorStop(1, lerpC(u, '#a59786', '#c8d0cc', '#eaf8f2')); c.fillStyle = g; c.fillRect(q.x0, q.y0, q.x1 - q.x0, clamp(h + 32, q.y0, q.y1) - q.y0);
    const s = farPoint(P, -0.62, 0.5); if (s) { glow(c, s[0], s[1], 520, lerpC(u, '#d8b890', '#fff2c8', '#fff6d0'), 0.28 + 0.5 * u); disc(c, s[0], s[1], 58, rgba(lerpC(u, '#cdb79a', '#fff8dc'), 0.25 + 0.7 * u)); }
    if (T > 148) bow(c, P, rise(T, 150, 155));
    // Far ridges, and the lid of smoke over everything.
    for (let k = 0; k < 3; k++) { const pts = []; for (let i = -9; i <= 9; i++) { const az = P.yaw + i * 0.13, w = noise(k * 40 + 3), e = 0.05 + (2 - k) * 0.045 + 0.04 * sin(az * (5 + k * 2) + k * 2 + w) + 0.024 * sin(az * (13 + 3 * k) + k), p = farPoint(P, az, e); if (p) pts.push([p[0], p[1]]); } if (pts.length > 2) { c.beginPath(); trace(c, pts); c.lineTo(pts[pts.length - 1][0], h + 30); c.lineTo(pts[0][0], h + 30); c.closePath(); c.fillStyle = lerpC(u, ['#93877a', '#857a6e', '#756b61'][k], ['#aebcb8', '#98aaa4', '#80958a'][k], ['#a9d3d8', '#86c0ac', '#62a877'][k]); c.fill(); } }
    // Seen from up on the stack, or along the scrubbed lane, the ground runs out to the skyline: there it ends in smog, with far ridges standing in it.
    misted('lid', c, (g, reach) => lidOf(g, P, T, u, reach), 5);
    const up = T > ACT2 && T < 77.4 ? 0.85 : T < 130.6 ? rise(P.pos[1], 230, 400) : 0; if (up > 0) {
      const far1 = farC(u), hz = (y, a) => { const g1 = c.createLinearGradient(0, h - y, 0, h + 2); [0, 0.3, 0.62, 1].forEach((x, i) => g1.addColorStop(x, rgba(far1, a * [0, 0.2, 0.62, 1][i]))); c.fillStyle = g1; c.fillRect(q.x0, h - y, q.x1 - q.x0, y + 2); }; hz(P.pos[1] > 200 ? 330 : 200, up);
      for (let k = 0; k < 2; k++) { const pts = []; for (let i = -9; i <= 9; i++) { const az = P.yaw + i * 0.13, p = farPoint(P, az, 0.07 + (1 - k) * 0.055 + 0.036 * sin(az * (5 + k * 3) + k * 2) + 0.02 * sin(az * (14 + 3 * k) + k)); if (p) pts.push([p[0], p[1]]); } if (pts.length < 3) continue; const g1 = c.createLinearGradient(0, h - 150, 0, h), dark = tint(far1, lerpC(u, '#5c534b', '#7d8f8a', '#7d8f8a'), k ? 0.5 : 0.32); g1.addColorStop(0, rgba(dark, up)); g1.addColorStop(0.35, rgba(dark, up)); g1.addColorStop(1, rgba(far1, up)); c.beginPath(); trace(c, pts); c.lineTo(pts[pts.length - 1][0], h + 2); c.lineTo(pts[0][0], h + 2); c.closePath(); c.fillStyle = g1; c.fill(); }
    }
  }
  function lidOf(c, P, T, u, reach) { // smoke that spreads under the sky; it whitens, and thins into fair-weather clouds
    const w = rise(T, CAP + 3, RAIN + 3), thinU = rise(T, 140, 152); for (let i = 0; i < 30; i++) { const n = noise(i + 11), az = -PI + tau * frac(i * 0.618 + 0.13 * n) + T * 0.0022 * (1 + n), el = 0.38 + 0.6 * noise(i + 60), p = farPoint(P, az, el); if (!p) continue; const s = (460 + 520 * n), a = lerp(0.66, i % 3 ? 0.55 * (1 - thinU) : 0.9, max(u * 0.75, w)); if (p[0] < seen.x0 - s || p[0] > seen.x1 + s || p[1] < seen.y0 - s || p[1] > seen.y1 + s) continue; reach(p[0], p[1], s * 2.5, s * 1.05); c.save(); c.translate(p[0], p[1]); c.scale(1.5, 0.62); if (w < 1) billow(c, puffs()[i % 3], 0, 0, s, a * (1 - w), i); if (w > 0) billow(c, whites()[i % 3], 0, 0, s * (1 - 0.25 * thinU), a * w, i); c.restore(); }
  }
  function bow(c, P, a) { const cols = ['#ff6a5a', '#ffb04a', '#ffe85a', '#7ade7a', '#5ab4ff', '#a07aff'], o = farPoint(P, 0.34, -0.12); if (!o) return; c.save(); c.globalAlpha = 0.4 * a; c.lineWidth = 15 * P.f / 900; cols.forEach((k, i) => { c.beginPath(); c.arc(o[0], o[1], (0.62 - i * 0.0165) * P.f, PI, tau); c.strokeStyle = k; c.stroke(); }); c.restore(); }

  // ---- The ground. ----
  const ringW = (x, z, rx, rz, n = 12, y = 0) => list(n, i => { const a = -i / n * tau; return [x + rx * cos(a), y, z + rz * sin(a)]; });
  const discsAt = lazy(() => { const out = []; let last = null; for (let t = SCRUB0; t < SCRUB1; t += 0.1) { const p = SWEEP(t); if (!last || hypot(p[0] - last[0], p[1] - last[1]) > 34) { out.push([t, ...p, noise(out.length)]); last = p; } } return out; });
  const clipNear = space.clipNear;
  function groundPath(c, P, pts) { let v = pts.map(p => P.view(p)); if (v.every(p => p[2] < P.near + 2)) return false; if (v.some(p => p[2] < P.near + 2)) { v = clipNear(v, P.near + 2); if (!v || v.length < 3) return false; } trace(c, v.map(P.screen)); c.closePath(); return true; }
  const SPOTS = list(46, i => [(noise(i + 5) - 0.5) * 1500, -420 + 1500 * noise(i + 77), 40 + 110 * noise(i + 131), noise(i + 9)]);
  function ground(c, P, T) {
    const q = seen, h = P.horizon, u = skyU(T), wet = rise(T, RAIN + 3, RAIN + 9.5), near = '#5f574e', far1 = farC(u); if (h > q.y1) return;
    const y0 = max(q.y0, h), fillG = (a, b2) => { const g = c.createLinearGradient(0, h, 0, h + 620 * P.f / 900 * (0.3 + min(1.6, P.pos[1] / 160))); g.addColorStop(0, a); g.addColorStop(0.22, tint(a, b2, 0.55)); g.addColorStop(1, b2); return g; };
    c.fillStyle = fillG(tint(far1, '#8cc65c', wet * 0.55), tint(near, '#6cae3c', wet)); c.fillRect(q.x0, y0, q.x1 - q.x0, q.y1 - y0 + 4);
    if (wet < 1) { c.fillStyle = rgba('#38322c', 0.2 * (1 - wet)); c.beginPath(); for (const s of SPOTS) groundPath(c, P, ringW(s[0], s[1], s[2], s[2] * 0.7, 18)); c.fill(); }
    else { c.fillStyle = 'rgba(66,130,40,.24)'; c.beginPath(); for (const s of SPOTS) groundPath(c, P, ringW(s[0], s[1], s[2], s[2] * 0.7, 18)); c.fill(); }
    // The scrubbed lane, circle over circle.
    const a = (1 - foul(T, 0.6)) * (1 - wet); if (T > SCRUB0 && a > 0) for (const [grow, k1, k2] of [[1.12, '#a9b56e', '#8f9f55'], [1, '#b4d66e', '#76b83e']]) { c.globalAlpha = a; c.fillStyle = fillG(tint(far1, k1, 0.6), k2); c.beginPath(); for (const [t, x, z, n] of discsAt()) { if (T <= t) break; const r = (92 + 40 * n) * grow * rise(T, t - 0.1, t + 0.9); if (r > 2) groundPath(c, P, ringW(x, z, r, r, 14)); } c.fill(); c.globalAlpha = 1; }
    if (T < RAIN && T > 88.4) { const r = 52 * rise(T, 90, 92); c.fillStyle = '#76b83e'; c.beginPath(); if (r > 1 && groundPath(c, P, ringW(-262, 66, r, r * 0.8, 14))) c.fill(); }
    pond(c, P, T);
  }
  function pond(c, P, T) {
    const u = cleanAt(T, ...POND, 0.3, 125), rim = ringW(...POND, 138, 74, 22), col = tint('#23201e', '#2fb7c4', u); c.beginPath(); if (!groundPath(c, P, rim)) return; c.fillStyle = tint('#48413a', '#c9b98a', u); c.fill();
    c.beginPath(); groundPath(c, P, ringW(...POND, 128, 66, 22)); c.fillStyle = col; c.fill(); c.beginPath(); groundPath(c, P, ringW(POND[0] + 16, POND[1] - 6, 86, 36, 18)); c.fillStyle = tint('#322c2a', '#6fdde0', u); c.globalAlpha = 0.6; c.fill(); c.globalAlpha = 1;
    for (let i = 0; i < 7; i++) { const x = POND[0] + (noise(i) - 0.5) * 170, z = POND[1] + (noise(i + 9) - 0.5) * 70, w = 9 + 12 * noise(i + 4) + 3 * sin(T * 1.6 + i); seg(c, P, [x - w, 0.5, z], [x + w, 0.5, z], rgba(tint('#7a6f66', '#f4ffff', u), 0.6), 2.4); }
  }
  // Grass and flowers: one for each place, grown where it is clean.
  const clearOf = (x, z) => hypot((x - POND[0]) / 150, (z - POND[1]) / 86) > 1 && hypot(x - CARP[0], z - CARP[1]) > 72 && !(abs(x - BUSP[0]) < 122 && abs(z - BUSP[1]) < 52) && !(abs(x - RVP[0]) < 84 && abs(z - RVP[1]) < 52) && hypot(x - S[0], z - S[2]) > 150;
  const TUFTS = lazy(() => list(LITE ? 230 : 420, i => { const f = i % 5 === 4, x = f ? (noise(i + 1) - 0.5) * 1700 : (noise(i + 1) - 0.44) * 1040, z = f ? -340 + 1500 * noise(i + 301) : -260 + 860 * noise(i + 301); return [x, z, noise(i + 601), i % 2]; }).filter(q => clearOf(q[0], q[1])));
  const PETAL = ['#ffffff', '#ffd23e', '#ff7aa8', '#ff8a3a', '#b98cff'];
  // Is the bus or the camper between the eye and a tuft?
  const hidden = (P, x, z) => [[BUSP, 108, 38], [RVP, 70, 38]].some(([[a, b], w, d]) => { let t0 = 0, t1 = 1; for (const [o, e, lo, hi] of [[P.pos[0], x, a - w, a + w], [P.pos[2], z, b - d, b + d]]) { const v = e - o; if (abs(v) < 1e-6) { if (o < lo || o > hi) return false; continue; } const p = (lo - o) / v, q = (hi - o) / v; t0 = max(t0, min(p, q)); t1 = min(t1, max(p, q)); } return t0 < t1; });
  function grass(out, c, P, T, line1, behind) { // tufts past line1 move back with the Engine that stands there
    for (const [x, z, n, fl] of TUFTS()) { const p = P.proj([x, 0, z]); if (!p || p[2] < 40 || p[2] > 2300) continue; const k = P.f / p[2]; if (p[0] < seen.x0 - 24 * k || p[0] > seen.x1 + 24 * k || p[1] < seen.y0 || p[1] > seen.y1 + 30 * k) continue; const u = cleanAt(T, x, z, n), h = (7 + 9 * n) * (0.55 + 0.75 * u) * k * unit((p[2] - 40) / 70); if (h < 2) continue;
      out.push({ d: p[2] + 6 + (behind && z > line1 ? behind : 0) + (T > ACT2 && T < 77.4 && hidden(P, x, z) ? 400 : 0), draw: () => { const sw = 0.2 * sin(T * 1.7 + x * 0.02) * h; c.strokeStyle = tint('#4b443c', n > 0.5 ? '#4f9a34' : '#7cc044', u); c.lineWidth = max(1, 2.2 * k); c.beginPath(); for (let i = -2; i <= 2; i++) { c.moveTo(p[0] + i * 2.4 * k, p[1]); c.quadraticCurveTo(p[0] + i * 3 * k, p[1] - h * 0.6, p[0] + i * 5 * k + sw, p[1] - h * (1 - 0.13 * abs(i))); } c.stroke();
        if (fl && u > 0.35) { const g = unit((u - 0.35) / 0.65), r = (3.6 + 3.2 * n) * k * unit((p[2] - 40) / 70) * (g < 0.75 ? g * 1.65 : lerp(1.24, 1, (g - 0.75) * 4)), X1 = p[0] + sw, Y1 = p[1] - h * 1.12, col = PETAL[floor(n * 97) % 5]; if (r > 3.4) { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 5; i++) { const a = i / 5 * tau + n * 6; c.moveTo(X1 + cos(a) * r * 0.62 + r * 0.55, Y1 + sin(a) * r * 0.5); c.ellipse(X1 + cos(a) * r * 0.62, Y1 + sin(a) * r * 0.5, r * 0.55, r * 0.48, 0, 0, tau); } c.fill(); disc(c, X1, Y1, r * 0.4, col === '#ffd23e' ? '#a8601a' : '#ffc428'); } else disc(c, X1, Y1, max(1, r), col); } } }); }
  }

  // ---- What stands about: heaps, dead trees, big parts half sunk in, pipes, windmills that have stopped. ----
  const heapM = lazy(() => list(3, k => { const M = lathe0([[100, 0], [88, 16], [62, 34], [30, 47], [0, 52]], LITE ? 11 : 16, 'soil'); return warp(M, (x, y, z) => { const a = atan2(z, x), r = 1 + 0.16 * sin(a * 3 + k * 2) + 0.1 * sin(a * 5 + k); return [x * r, y * (1 + 0.2 * sin(a * 2 + k)), z * r]; }); }));
  const HEAPS = [[-520, 40, 1.3, 0], [-430, -170, 0.62, 1], [-640, 330, 1.9, 2], [-420, 640, 1.5, 0], [-250, 860, 1.2, 1], [560, 90, 1.3, 1], [650, 420, 1.8, 2], [470, 700, 1.4, 0], [620, 930, 1.1, 2], [420, 1010, 1.2, 1], [-330, 1260, 1.7, 0], [760, 1180, 2.2, 1], [-820, 900, 2.6, 0], [1040, 760, 2.4, 2], [360, -190, 0.7, 0], [-700, -160, 1.4, 2]];
  const HILLS = [[-1500, 1900, 7, 0], [1500, 2100, 8, 1], [-500, 2700, 9, 2], [900, 3000, 8.5, 0], [-2300, 2900, 11, 1], [2500, 3100, 12, 2]];
  const SOIL = { soil: mats.matte('#6fae42') };
  const crownM = lazy(() => list(3, k => facet(warp(ball0(30, 'leaf', LITE ? 8 : 10, LITE ? 5 : 6), (x, y, z) => [x * (1 + 0.14 * sin(y * 0.2 + k)), y * 0.9, z * (1 + 0.12 * cos(x * 0.2 + k * 2))])))), trunkM = lazy(() => join(tube([[0, -4, 0], [2, 26, 1], [-2, 56, 0]], u => 7 - 3 * u, 6, 'bark'), tube([[0, 34, 0], [14, 52, 4], [20, 66, 6]], 2.6, 4, 'bark'), tube([[0, 40, 0], [-13, 58, -4]], 2.4, 4, 'bark')));
  const TREES = [[-470, 250, 1.35, 0], [-560, 520, 1.6, 1], [480, 210, 1.3, 2], [560, 560, 1.7, 0], [-330, 480, 1.1, 1], [640, 700, 1.3, 2], [-180, 700, 1.4, 0], [440, 860, 1.6, 1], [-430, 960, 1.7, 2], [700, 260, 1.5, 1], [-620, -60, 1.3, 0]], LEAFC = [mats.matte('#4fa23a'), mats.matte('#e88a2e'), mats.matte('#8cc63e')], BARKM = mats.matte('#7a5233');
  const JUNK = [['bigP', -560, 42, 190, 1, [0.2, 0.7, 0.35]], ['gearA', 500, 26, -40, 0.8, [0.1, 1.2, -0.3]], ['gearB', -360, 8, 330, 0.7, [0.3, 0.2, 1.2]], ['pistonM', 430, 20, 130, 1, [0.5, 0, 0.9]], ['midP', 440, 20, 740, 0.9, [0, 1.5, 0.3]], ['bigP', 610, 60, 620, 1.2, [0.2, -0.5, -0.4]], ['gearA', -300, 40, 740, 1.1, [0, 0.4, 0.3]], ['heartM', -790, 30, -300, 0.4, [0.6, 0.5, 0]], ['lungM', 330, -10, -90, 0.42, [0.2, 0, 1.3]]];
  const JM = { bigP, gearA, gearB, pistonM, midP, heartM, lungM };
  const names = new Map(), named = k => { let M = names.get(k); if (!M) { const m = JM[k](), id = new Map(Object.entries(IM).map(([n, v]) => [v, n])); names.set(k, M = { V: m.V, F: m.F.map(f => ({ ...f, m: id.get(f.m) || f.m })) }); } return M; };
  const pipesM = lazy(() => [[[[60, 24, 1180], [-180, 26, 1130], [-420, 30, 1040], [-760, 26, 1080], [-1300, 20, 1200]], 27], [[[240, 22, 1160], [420, 24, 1120], [640, 28, 980], [1000, 24, 940], [1500, 20, 1050]], 24], [[[150, 18, 1290], [90, 18, 1420], [320, 16, 1540], [760, 16, 1500], [1200, 14, 1560]], 17]].map(([p, r]) => { const f = route(p.map((q, i) => [i, q])), n = less(17, 11); return join(tube(list(n, i => f(i / (n - 1) * (p.length - 1))), r, less(9, 7), 'pipe'), ...p.slice(1, -1).map(q => move(ball(r * 1.32, 'joint', 9, 6), { at: q }))); }));
  const PIPEC = { pipe: mats.paint('#2f7d86'), joint: mats.metal('#c8903a', { metal: 0.4 }) };
  const millM = lazy(() => lathe([[17, 0], [9, 300], [10, 312], [0, 318]], 8, 'mill')), vaneM = lazy(() => join(ball0(11, 'hub', 8, 5), ...list(3, i => { const a = i / 3 * tau; return move(plate0([[-3, 8], [-13, 40], [-9, 150], [0, 168], [5, 150], [6, 8]], 4, 'vane', { bevel: 0, fan: true }), { at: [0, 0, -4], turn: [0, 0, a] }); })));
  const MILLS = [[-560, 1720, 1.25, 0.4], [830, 1800, 1.4, 1.3], [-1250, 2300, 1.7, 2.2], [1500, 2400, 1.8, 0.9]], MILLC = { mill: mats.paint('#f4f6f4'), hub: mats.paint('#e2472f'), vane: mats.paint('#ffffff') };
  const spinOf = (T, i) => { const u = T - 139 - 0.8 * i; return u <= 0 ? 0 : 1.5 * (u < 3 ? u * u / 6 : u - 1.5); };
  function things(out, c, P, T, B) {
    const wet = rise(T, RAIN + 3, RAIN + 9.5);
    HILLS.forEach(([x, z, s, k]) => put(out, c, P, heapM()[k], { at: [x, -30, z], scale: s }, B, { look: plainSkin('hill', SOIL, wet), bias: -600 }));
    HEAPS.forEach(([x, z, s, k], i) => put(out, c, P, heapM()[k], { at: [x, -2, z], scale: s }, B, { look: plainSkin('heap', SOIL, cleanAt(T, x, z, noise(i), 70 + 100 * s), i % 2 ? '#625a51' : '#504942'), bias: 10 }));
    TREES.forEach(([x, z, s, k], i) => { const u = cleanAt(T, x, z, noise(i + 4), 170), sk = plainSkin('tree' + k, { leaf: LEAFC[k], bark: BARKM }, u, '#4d463f'), g = 0.62 + 0.38 * u, sway = 0.02 * sin(T + i); put(out, c, P, trunkM(), { at: [x, 0, z], scale: s }, B, { look: sk, bias: -4 }); [[0, 72, 0, 1], [20, 58, 6, 0.72], [-18, 62, -5, 0.78]].forEach(([a, b, d, r], j) => put(out, c, P, crownM()[(j + k) % 3], { at: [x + (a + 40 * sway) * s, b * s, z + d * s], scale: s * r * g, turn: [0, i + j, sway] }, B, { look: sk })); });
    JUNK.forEach(([k, x, y, z, s, turn1], i) => put(out, c, P, named(k), { at: [x, y, z], turn: turn1, scale: s }, B, { look: plainSkin('im', IM, cleanAt(T, x, z, noise(i + 2), 150), '#544d46') }));
    pipesM().forEach((M, i) => put(out, c, P, M, {}, B, { look: plainSkin('pipe', PIPEC, wet, '#4e4740'), from: [[-300, 30, 1180], [600, 30, 1130], [420, 20, 1520]][i] }));
    MILLS.forEach(([x, z, s, a], i) => { const sk = plainSkin('mill', MILLC, wet, '#7a7066'), y = 40; put(out, c, P, millM(), { at: [x, y, z], scale: s, turn: [0, 0, 0.05 * (i % 2 ? 1 : -1) * (1 - wet)] }, B, { look: sk }); put(out, c, P, vaneM(), { at: [x - (i % 2 ? 1 : -1) * 15 * s * (1 - wet), y + 306 * s, z - 16 * s], scale: s, turn: [0, 0, a + spinOf(T, i)] }, B, { look: sk, bias: 40 }); });
  }

  // ---- The plume: born at the mouth, carried off to the right. The last of it leaves when the lid is on. ----
  function plume(out, c0, P, T, mouth = [S[0], 668, S[2]]) {
    const step = LITE ? 0.34 : 0.24, life = 9; out.push({ d: away(P, [S[0], 760, S[2] + 60]), draw: () => misted('plume', c0, (c, reach) => { for (let k = floor(T / step); k > (T - life) / step; k--) { const t0 = k * step, a = T - t0; if (t0 > CAP || !(a > 0)) continue; const n = noise(k), u = a / life, y = mouth[1] + 260 * a * (1 - 0.32 * u), x = mouth[0] + 260 * u * u * life * 0.62 + (n - 0.5) * 60 * u * 5, z = mouth[2] + 60 * u + (noise(k + 7) - 0.5) * 300 * u, p = P.proj([x, y, z]); if (!p) continue; const s = (74 + 620 * u ** 0.8) * P.f / p[2]; reach(p[0], p[1], s * 1.68, s * 1.68); billow(c, puffs()[k % 3], p[0], p[1], s, 0.95 * (1 - rise(u, 0.55, 1)) * min(1, a * 6), n * 6 + a * 0.12); } }) });
  }
  // Rain: clean, bright, slanting a little; it leaves rings.
  const rainU = T => hold(T, RAIN - 0.2, RAIN + 2, 141, 146.5);
  function rain(c, P, T, X, Y) { const a = rainU(T); if (a <= 0) return; const H = 2 * Y + 300, W = 2 * X + 300; c.save(); for (const [n, col, w, len, v] of [[70, 'rgba(214,236,246,.42)', 1.6, 62, 1500], [34, 'rgba(240,250,255,.7)', 3, 120, 2300]]) { c.strokeStyle = col; c.lineWidth = w; c.globalAlpha = a; c.beginPath(); for (let i = 0; i < n; i++) { const y = -Y - 150 + (noise(i + 11) * H + T * v * (0.85 + 0.3 * noise(i))) % H, x = -X - 150 + noise(i + 500 + floor((noise(i + 11) * H + T * v * (0.85 + 0.3 * noise(i))) / H) * 13) * W; c.moveTo(x, y); c.lineTo(x - len * 0.12, y + len); } c.stroke(); } c.restore(); }
  function rings(c, P, T) { const a = rainU(T); if (a <= 0 || P.horizon > seen.y1) return; for (let i = 0; i < 46; i++) { const t = T * 1.7 + noise(i), k = floor(t), u = t - k, p = P.proj([P.pos[0] + (noise(i + k * 31) - 0.5) * 700, 0, P.pos[2] + 60 + 700 * noise(i + k * 17 + 400)]); if (!p || p[2] < 60) continue; const r = 14 * u * P.f / p[2]; c.beginPath(); c.ellipse(p[0], p[1], r, r * 0.3, 0, 0, tau); c.lineWidth = 1.8; c.strokeStyle = rgba('#e8f8ff', 0.7 * a * (1 - u)); c.stroke(); } }

  // ---- The cast: living engines. A body is drawn through cross sections along z, its front at -z. ----
  // secs: [z, y0, y1, half width, squareness]; m(a, t, y) names the material: a is the angle from +x up over the roof.
  function hull(secs, nu, m, tagOf) {
    const at = (a, i) => { const [z, y0, y1, w, e = 3.2] = secs[i], q = v => Math.sign(v) * abs(v) ** (2 / e); return [w * q(cos(a)), (y0 + y1) / 2 + (y1 - y0) / 2 * q(sin(a)), z]; }, n = secs.length, V = [], F = [];
    for (let i = 0; i < n; i++) for (let k = 0; k < nu; k++) V.push(at((k + 0.5) / nu * tau, i));
    const nm = v => { let q = [0, 0, 0]; for (let i = 0; i < v.length; i++) { const a = V[v[i]], b = V[v[(i + 1) % v.length]]; q = [q[0] + (a[1] - b[1]) * (a[2] + b[2]), q[1] + (a[2] - b[2]) * (a[0] + b[0]), q[2] + (a[0] - b[0]) * (a[1] + b[1])]; } return norm([-q[0], -q[1], -q[2]]); };
    const push = (v, want, mm) => { let q = nm(v); if (dot(q, want) < 0) { v = [...v].reverse(); q = nm(v); } F.push({ v, n: q, m: mm }); };
    for (let i = 0; i < n - 1; i++) for (let k = 0; k < nu; k++) { const k1 = (k + 1) % nu, a = (k + 1) / nu * tau, v = [i * nu + k, i * nu + k1, (i + 1) * nu + k1, (i + 1) * nu + k], y = v.reduce((s, j) => s + V[j][1], 0) / 4; const mm = m(a, (i + 0.5) / (n - 1), y, (secs[i][0] + secs[i + 1][0]) / 2); if (mm) push(v, [cos(a), sin(a) * 1.2, 0], mm); }
    push(list(nu, k => k), [0, 0, -1], m(PI / 2, -1, 0, secs[0][0])); push(list(nu, k => (n - 1) * nu + k), [0, 0, 1], m(PI / 2, 2, 0, secs[n - 1][0]));
    // Smooth light over the roof and flanks: the corners share their faces' directions.
    const N = V.map(() => [0, 0, 0]); for (const f of F) for (const i of f.v) N[i] = add(N[i], f.n); for (const f of F) if (f.v.length === 4) { const flatN1 = f.n; f.N = f.v.map(i => norm(add(mul3(flatN1, 1.6), N[i]))); delete f.n; } return tagOf ? tag({ V, F }, tagOf) : { V, F };
  }
  const fineS = (secs, k) => { const out = []; for (let i = 0; i < secs.length - 1; i++) { const a = secs[i], b = secs[i + 1], n = max(1, round((b[0] - a[0]) / k)); for (let j = 0; j < n; j++) out.push(a.map((v, q) => lerp(v, b[q] ?? v, j / n))); } out.push(secs[secs.length - 1]); return out; };
  const tyreOf = (r, w, n = 14) => join(move(lathe([[r * 0.6, -w / 2], [r * 0.94, -w / 2], [r, -w / 4], [r, w / 4], [r * 0.94, w / 2], [r * 0.6, w / 2]], n, 'tyre', { hard: true }), { turn: [0, 0, PI / 2] }), move(lathe([[0, -w * 0.42], [r * 0.6, -w * 0.42], [r * 0.6, w * 0.42], [0, w * 0.42]], less(n, 8), 'hub', { hard: true }), { turn: [0, 0, PI / 2] }), ...list(4, i => { const a = i / 4 * tau; return move(block0(w * 0.94, r * 0.16, r * 0.16, 'tyre', { bevel: 0 }), { at: [0, cos(a) * r * 0.36, sin(a) * r * 0.36], turn: [a, 0, 0] }); }));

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

  // The little one. Orange under the dirt, though it has never seen that; it keeps only its pads clean.
  const HB = { paint: mats.paint('#f08a24'), stripe: mats.paint('#fff4dc'), patch: mats.paint('#2a63b0'), under: mats.metal('#5c6468', { metal: 0.4 }), grille: mats.matte('#2a2624'), chrome: mats.metal('#d8dde0', { metal: 0.6 }), tyre: mats.matte('#2e2b2c'), hub: mats.metal('#e8c058', { metal: 0.4 }), copper: IM.copper };
  const heroM = lazy(() => tag(join(hull(fineS([[-30, 13, 27, 13], [-27, 9, 34, 19], [-13, 8, 38, 21], [5, 8, 39, 21], [19, 8, 35, 20], [27, 10, 28, 16]], LITE ? 14 : 8), LITE ? 12 : 18, (a, t, y, z) => t < 0 ? 'grille' : t > 1 ? 'under' : y < 14 ? 'under' : abs(a - PI / 2) < 0.34 ? 'stripe' : cos(a) > 0.2 && z > 2 && z < 17 && y > 20 ? 'patch' : 'paint'),
    move(block0(24, 7, 20, 'under', { bevel: 1 }), { at: [0, 37, -2] }), ...[[-6, -8], [6, -2], [-6, 5]].map(([x, z]) => move(lathe([[2.6, 0], [2.8, 6], [5, 10], [3.6, 10.2]], less(10, 7), 'chrome'), { at: [x, 43, z] })),
    tube([[15, 16, 24], [17, 20, 32], [17, 36, 35], [16, 50, 38]], 3.4, less(8, 6), 'chrome'), tube([[-14, 30, 25], [-14, 44, 27]], 1.6, 5, 'under'), move(block0(46, 5, 6, 'chrome', { bevel: 1 }), { at: [0, 8, -28] }),
    ...sides.map(f => join(tube([[f * 12, 34, -20], [f * 12.5, 43, -19]], 4, 6, 'under'), move(lathe([[0, 0], [7, 0], [11.4, 5], [12, 12], [10.6, 12]], less(16, 10), 'chrome'), { at: [f * 12.8, 45, -14], turn: [-PI / 2, 0, 0] }))), ...sides.flatMap(f => [[-16, 12], [15, 14]].map(([z, r]) => move(lathe([[r + 2, -5.5], [r + 3.4, -5.5], [r + 3.4, 5.5], [r + 2, 5.5]], 12, 'paint', { from: 0.25, to: PI - 0.25 }), { at: [f * 21, r - 1, z], turn: [0, 0, PI / 2] })).slice(0, 0))), p => min(5, floor(noise(round(p[0] * 3 + p[2] * 7)) * 3 + clamp((40 - p[1]) / 12, 0, 3)))));
  const hWheel = lazy(() => [tyreOf(10.5, 10), tyreOf(8.6, 9), tyreOf(13, 11)]);
  const capM = lazy(() => move(lathe([[0, 0], [4.6, 0], [4.6, 1.6], [0, 2.4]], 8, HB.chrome, { hard: true }), { at: [0, 0, 4] }));
  // The lid it carries: an old steel cover, dented. It is its umbrella, until the stack needs one.
  const lidM = lazy(() => join(warp(lathe([[0, 9], [14, 9], [30, 5], [38, 0], [40, -3]].reverse(), less(20, 14), mats.metal('#8d8a80', { metal: 0.45, two: true })), (x, y, z) => [x, y - 3 * Math.exp(-((x - 18) ** 2 + (z + 12) ** 2) / 90), z]), move(lathe([[0, 0], [5, 0], [6, 5], [0, 7]], 8, mats.metal('#b86a2c')), { at: [0, 8, 0] }), ...list(6, i => { const a = i / 6 * tau; return rod([10 * cos(a), 9.4, 10 * sin(a)], [33 * cos(a), 3.8, 33 * sin(a)], 1.3, mats.matte('#6c675e'), 4); })));
  // Part 29, two bars to a side. Folded together they are a scrubbing pad; on the shoulder they part again.
  const barsM = lazy(() => { const G = finish1(), all = solidsOf(robot([29])).map(M => { const n = M.V.length, m = [0, 1, 2].map(k => { const v = M.V.map(p => p[k]); return (max(...v) + min(...v)) / 2; }); return { m, M: move({ V: M.V, F: M.F.map(f => ({ ...f, m: G })) }, { at: mul3(m, -1) }) }; }); return sides.map(f => all.filter(q => q.m[0] * f > 0).sort((a, b) => b.m[1] - a.m[1])); });
  const finish1 = lazy(() => mats.metal('#f0bc3a', { metal: 0.45, spec: 1.1 }));

  // h: { at, R, roll, open [L, R] or a number, low, tilt, look, mouth, clean, on, pads: [{ p, R }, …] in the little one's own space
  // (null: it has none), umb (0 on its back, 1 over its head, null: none), rag, puffed, squash, s }.
  const PADS = 0.7, HS = 1.2; // how big the bars are while folded, and the little one's own size
  const IDLEPAD = f => ({ p: [f * 27, 14, -36], R: mul(turn(0, -f * 0.3, 0), turn(-PI / 2, 0, 0)) });
  function heroOut(out, c, P, h, T, B) {
    const s = h.s || HS, sq = h.squash || 0, W = v => at3(h.at, h.R, s, [v[0] * (1 + sq * 0.5), v[1] * (1 - sq), v[2]]), us = list(6, i => unit((h.clean ?? 0.12) * 1.5 - 0.5 * noise(i))), look = skins('hero', HB, us, '#6a5b4c');
    const RS = mul(h.R, [1 + sq * 0.5, 0, 0, 0, 1 - sq, 0, 0, 0, 1]), wl = plainSkin('hero', HB, h.clean ?? 0.12, '#6a5b4c');
    out.push({ d: away(P, W([0, 24, 0])), draw: () => {
      const all = faces(c, P, heroM(), { at: h.at, R: RS, scale: s }, B, { look });
      [[-1, -16, 0], [1, -16, 1], [-1, 15, 2], [1, 15, 2]].forEach(([f, z, k]) => { const r = [10.5, 8.6, 13][k]; all.push(...faces(c, P, hWheel()[k], { at: at3(h.at, h.R, s, [f * 21, r, z]), R: mul(h.R, turn(-(h.roll || 0) / r, 0, 0)), scale: s }, B, { look: wl })); });
      all.push(...faces(c, P, capM(), { at: W([16, 50, 34]), R: mul(h.R, turn(-0.15 - 1.1 * (h.puffed || 0), 0, 0)), scale: s }, B));
      if (h.pads) h.pads.forEach((q, i) => { if (!q) return; const f = sides[i], e = [f * (abs(q.p[0]) * 0.5 + 16), max(q.p[1], 22) + 4, (q.p[2] - 12) / 2], arm = tube0([[f * 17, 22, -20], e, q.p], 2.3, 5, HB.chrome); all.push(...faces(c, P, arm, { at: h.at, R: h.R, scale: s }, B)); barsM()[i].forEach((b, k) => all.push(...faces(c, P, b.M, { at: at3(h.at, h.R, s, add(q.p, app(q.R, [0, (k ? -1 : 1) * 3.9, 0]))), R: mul(h.R, q.R), scale: PADS }, B))); });
      paint(all);
      // The aerial and the rag tied to it.
      const bend = h.bend || 0, tip = h.rag ? h.rag : [-14 - 9 * bend, 84 - 7 * abs(bend), 30 + 10 * (h.lean || 0)], a0 = W([-14, 44, 27]), a1 = W([-14, 68, 28]), a2 = h.ragW || W(tip), q0 = P.proj(a0), q1 = P.proj(a1), q2 = P.proj(a2); if (q0 && q1 && q2) { const k = P.f / q2[2]; c.beginPath(); c.moveTo(q0[0], q0[1]); c.quadraticCurveTo(q1[0], q1[1], q2[0], q2[1]); c.lineWidth = max(1, 1.8 * k * s); c.strokeStyle = '#4a4642'; c.stroke();
        const w = 15 * k * s, wv = i => 3 * k * s * sin(T * 4 - i * 1.4); c.beginPath(); c.moveTo(q2[0], q2[1]); for (let i = 1; i <= 4; i++) c.lineTo(q2[0] + i / 4 * w * 1.2, q2[1] + wv(i) + i * 0.8 * k); for (let i = 4; i >= 0; i--) c.lineTo(q2[0] + i / 4 * w * 1.1, q2[1] + w * 0.8 + wv(i) * 0.8 + i * k); c.closePath(); c.fillStyle = tint('#c9beb0', '#ffffff', h.clean ?? 0); c.fill(); c.lineWidth = 1.4 * k * s; c.strokeStyle = 'rgba(80,40,30,.45)'; c.stroke(); c.beginPath(); c.moveTo(q2[0] + w * 0.15, q2[1] + w * 0.4); c.lineTo(q2[0] + w, q2[1] + w * 0.42 + wv(3)); c.strokeStyle = '#d8483a'; c.lineWidth = 2.6 * k * s; c.stroke(); }
      const front = app(h.R, [0, 0, -1]), see = dot(norm(sub(P.pos, W([0, 24, -28]))), front);
      if (see > 0.12) { const m = h.mouth ?? 0.4, pts = list(9, i => { const u = (i - 4) / 4; return P.proj(W([u * 10, 17.5 + m * 4.6 * (u * u - 0.5) + (h.gape || 0) * 0, -31])); }); if (pts.every(Boolean)) { const k = P.f / pts[4][2] * s; c.lineCap = 'round'; line(c, pts, '#1a1614', 3.6 * k); if (h.gape) { const g = pts.map((p, i) => [p[0], p[1] + h.gape * 7 * k * (1 - ((i - 4) / 4) ** 2)]); c.beginPath(); trace(c, pts); for (const p of g.reverse()) c.lineTo(p[0], p[1]); c.closePath(); c.fillStyle = '#1a1614'; c.fill(); } for (const x of [-7, -3.5, 0, 3.5, 7]) { const a = P.proj(W([x, 24, -30.4])), b = P.proj(W([x, 21.5, -30.6])); if (a && b) line(c, [a, b], 'rgba(214,206,190,.5)', 1.3 * k); } } }
      const lidC = tint('#7a6450', '#d8701a', h.clean ?? 0.12), [lx, ly] = h.look || [0, 0]; sides.map(f => [f, W([f * 12.8, 45, -26])]).sort((a, b) => away(P, b[1]) - away(P, a[1])).forEach(([f, p]) => eye(c, P, p, mul(h.R, turn(ly * 0.18, -lx * 0.2 - f * 0.06, 0)), 10.4 * s, { open: Array.isArray(h.open) ? h.open[f < 0 ? 0 : 1] : h.open ?? 1, low: h.low || 0, tilt: (h.tilt || 0) * 0.55, side: -f, look: h.look, on: h.on ?? 1, lid: lidC, halo: h.halo }));
    } });
    if (h.umb !== null && h.umb !== undefined && !(h.lidW > 0)) { const u = h.umb, at = W(mid([0, 34, 37], h.umbP || [0, 98, 2], u)), R = mul(h.R, mixR(turn(PI / 2 - 0.12, 0, 0), turn(h.umbTilt || 0, 0, h.umbRoll || 0), u)); if (u > 0.5) { const a = P.proj(W([0, 30, 22])), b = P.proj(at); if (a && b) out.push({ d: away(P, W([0, 60, 20])) - 6, draw: () => line(c, [a, b], '#5a544c', 2.6 * s * P.f / b[2]) }); } put(out, c, P, lidM(), { at, R, scale: s * 0.92 }, B, { bias: u > 0.5 ? 16 : 0 }); }
  }

  // ---- The three that have stopped: a race car, a bus and a four-wheel drive, asleep under the soot. ----
  const KIN = {
    car: { at: [CARP[0], 0, CARP[1]], yaw: yawTo(-0.86, -0.46), len: 78, base: { paint: mats.paint('#e23a2c'), stripe: mats.paint('#ffffff'), dark: mats.matte('#26262c'), glass: mats.paint('#7fd0ea', { spec: 1 }), tyre: HB.tyre, hub: mats.metal('#d8dde0'), under: HB.under }, eyes: [18, 25, -80, 10], lid: '#b82c22', wheels: [[27, -48, 14, 11], [27, 48, 17, 15]] },
    bus: { at: [BUSP[0], 0, BUSP[1]], yaw: yawTo(-0.97, -0.22), len: 106, base: { paint: mats.paint('#2a68d8'), stripe: mats.paint('#fff6e0'), dark: mats.matte('#26262c'), glass: mats.paint('#a8e4f4', { spec: 1 }), tyre: HB.tyre, hub: mats.metal('#e8c058'), under: HB.under }, eyes: [22, 36, -110, 12], lid: '#1f4ca4', wheels: [[33, -66, 16, 12], [33, 62, 16, 12]] },
    rv: { at: [RVP[0], 0, RVP[1]], yaw: yawTo(0.8, -0.6), len: 68, base: { paint: mats.paint('#f6c21e'), stripe: mats.paint('#2c2c30'), dark: mats.matte('#26262c'), glass: mats.paint('#b8ecf4', { spec: 1 }), tyre: HB.tyre, hub: mats.metal('#d8dde0'), under: HB.under }, eyes: [24, 40, -69, 11], lid: '#d89a10', wheels: [[36, -42, 20, 16], [36, 42, 20, 16]] }
  };
  const kinM = lazy(() => { const nu = LITE ? 14 : 20, k = LITE ? 18 : 11, G = l => p => clamp(floor((p[2] + l) / (2 * l) * 8), 0, 7); return {
    car: tag(join(hull(fineS([[-78, 8, 18, 20], [-70, 6, 25, 31], [-34, 6, 33, 33], [-14, 6, 36, 32], [2, 6, 50, 27], [24, 6, 51, 26], [46, 7, 39, 31], [70, 10, 36, 29], [78, 14, 30, 20]], k), nu, (a, t, y, z) => t < 0 ? 'dark' : t > 1 ? 'under' : y < 10 ? 'under' : z > -14 && z < 40 && y > 36 && y < 48 ? 'glass' : abs(a - PI / 2) < 0.36 ? 'stripe' : 'paint'), move(block0(66, 4, 18, 'paint', { bevel: 0 }), { at: [0, 56, 66] }), ...sides.map(f => stand(4, 24, 12, 'dark', [f * 22, 34, 66]))), G(78)),
    bus: tag(join(hull(fineS([[-106, 14, 66, 30, 6], [-102, 10, 76, 37, 6], [0, 10, 80, 38, 6], [100, 10, 76, 37, 6], [106, 14, 68, 30, 6]], LITE ? 17 : 13), nu + 4, (a, t, y, z) => t < 0 ? 'paint' : t > 1 ? 'under' : y < 13 ? 'under' : abs(cos(a)) > 0.55 && y > 46 && y < 68 ? (floor((z + 106) / (LITE ? 17 : 13)) % 3 === 2 ? 'stripe' : 'glass') : y > 72 ? 'stripe' : 'paint'), move(block0(56, 20, 3, 'glass', { bevel: 0 }), { at: [0, 49, -107] }), move(block0(40, 8, 60, 'stripe', { bevel: 0 }), { at: [0, 79, 20] })), G(106)),
    rv: tag(join(hull(fineS([[-66, 16, 40, 30, 4], [-60, 13, 48, 38, 4], [-22, 13, 52, 39, 4], [-14, 13, 82, 36, 4], [44, 13, 85, 36, 4], [62, 15, 78, 35, 4], [66, 19, 64, 30, 4]], k), nu, (a, t, y, z) => t < 0 ? 'dark' : t > 1 ? 'under' : y < 16 ? 'under' : z > -20 && y > 56 && y < 78 && (z < 12 || z > 24) ? 'glass' : z < -22 && abs(a - PI / 2) < 0.4 ? 'stripe' : 'paint'), move(tyreOf(15, 9), { at: [0, 42, 70], turn: [0, PI / 2, 0] }), ...[-20, 0, 20].map(x => move(ball(4.4, 'glass', 7, 4), { at: [x, 88, -6] }))), G(66)) }; });
  const kinW = lazy(() => Object.fromEntries(Object.entries(KIN).map(([k, q]) => [k, q.wheels.map(w => tyreOf(w[2], w[3]))])));
  // st: { at, yaw, roll, open, on, low, look, hop } or nothing while they sleep.
  const groupU = new Map();
  function kinOut(out, c, P, k, T, B, st = {}) {
    const q = KIN[k], at = st.at || q.at, R = mul(turn(0, st.yaw ?? q.yaw, 0), turn(st.nod || 0, 0, k === 'car' && !st.up ? 0.03 : k === 'bus' && !st.up ? -0.035 : 0)), base = turn(0, q.yaw, 0), us = list(8, i => { const z = lerp(-q.len, q.len, (i + 0.5) / 8), p = add(q.at, app(base, [0, 0, z])); return cleanAt(T, p[0], p[2], 0.15 + 0.8 * noise(i + q.len), 92, k === 'car' && i < 3 ? 1 : 0); }), look = skins(k, q.base, us, '#57504a'), wl = plainSkin(k, q.base, us[4], '#57504a');
    put(out, c, P, { V: [], F: [] }, { at }, B); out[out.length - 1] = { d: away(P, add(at, [0, 30, 0])), draw: () => {
      const all = faces(c, P, kinM()[k], { at, R }, B, { look }); q.wheels.forEach(([x, z, r], i) => { for (const f of sides) all.push(...faces(c, P, kinW()[k][i], { at: at3(at, R, 1, [f * x, r - (st.up ? 0 : 3), z]), R: mul(R, turn(-(st.roll || 0) / r, 0, 0)) }, B, { look: wl })); }); paint(all);
      // Soot lies thick on what has not been scrubbed.
      const [ex1, ey, ez, er] = q.eyes, uf = us[0]; for (const f of sides) eye(c, P, at3(at, R, 1, [f * ex1, ey, ez]), mul(R, turn(0, -f * 0.1, 0)), er, { open: st.open || 0, on: st.on || 0, low: st.low || 0, look: st.look, lid: tint('#5d564f', q.lid, uf), halo: 0.7 });
      const m = list(7, i => { const u = (i - 3) / 3; return P.proj(at3(at, R, 1, [u * ex1 * 0.72, ey - er * 1.7 + (st.open ? 4 : -1) * (u * u - 0.5), ez - 1])); }); if (m.every(Boolean) && dot(app(R, [0, 0, -1]), norm(sub(P.pos, at))) > 0.15) line(c, m, '#1c1816', 3 * P.f / m[3][2]);
    } };
    const capU = 1 - max(...us.slice(2, 6)); if (capU > 0.02) { const l = q.len, top = { car: [52, 34], bus: [82, 60], rv: [87, 40] }[k]; out.push({ d: away(P, add(at, [0, top[0], 0])) - 24, draw: () => { for (let i = 0; i < 7; i++) { const p = P.proj(at3(at, R, 1, [(noise(i + l) - 0.5) * 34, top[0] - 4, k === 'car' ? 12 + (i - 3) * 6 : (i - 3) / 3 * l * (k === 'rv' ? 0.42 : 0.74) + (k === 'rv' ? 22 : 0)])); if (p) { c.save(); c.translate(p[0], p[1]); c.scale(1, 0.55); billow(c, puffs()[i % 3], 0, 0, (44 + 20 * noise(i)) * P.f / p[2], 0.85 * capU, i); c.restore(); } } } }); }
  }

  // ---- The stack. Under it the robot (parts 1 to 28) has been standing all along; round it lies a shell of slag, on its head a
  // chimney, and a gangway winds up it. The shell keeps the robot's shoulders and head as two bulges: the odd outline. ----
  const RP = 28, rigM = lazy(() => robotRig(RP)), WASH0 = 131.6, NG = 24;
  // The robot's parts by name, every face with its own group: how high it stands, and some chance, so water runs in streaks.
  const RBASE = lazy(() => { const l = robotLook(), o = {}; for (const k in l) o[k] = l[k]; return o; });
  const rigG = lazy(() => { const r = rigM(), J = r.solve({}, {}), o = {}; for (const b in r.bones) { const y0 = J[b].at[1], x0 = J[b].at[0]; o[b] = tag(r.bones[b], p => clamp(floor((535 - y0 - p[1]) / 535 * (NG - 4) + 4 * noise(round((x0 + p[0]) / 9) + 7 * round(p[2] / 14))), 0, NG - 1)); } return o; });
  let lookAt1 = null, lookT = -1, lookQ1 = null, lookQ = -1;
  function robotSkin(T, quiet1) { if (quiet1 ? T === lookQ : T === lookT) return quiet1 ? lookQ1 : lookAt1; const us = list(NG, g => rise(T, WASH0 + 0.33 * g, WASH0 + 1.6 + 0.33 * g)); const o = skins('rob', RBASE(), us, '#4d463f'); if (quiet1) { lookQ = T; return lookQ1 = o; } lookT = T; return lookAt1 = o; }
  const JOINT = new Map(); // where every bone is, for the pose of this frame
  const placeR = () => ({ x: S[0], y: S[1], z: S[2] });
  function robotFaces(c, P, J, T, B, only) { const look = robotSkin(T), out = [], G = rigG(); for (const b in G) if (!only || only.includes(b)) out.push(...faces(c, P, G[b], { at: J[b].at, R: J[b].R, scale: J[b].scale }, B, { look })); return out; }

  const wingM = lazy(() => tag(robot([23]), p => clamp(floor((535 - p[1]) / 535 * (NG - 4) + 2), 0, NG - 1)));
  const peekM = lazy(() => { const l = RBASE(), M = robot([1, 5, 6, 8, 10, 11, 12, 18, 19, 20, 21, 25]); return { V: M.V, F: M.F.map(f => ({ ...f, m: grimed('peek', l[f.m] || f.m, 0.85) })) }; });
  // The shell: [height, half width, half depth].
  const SHELL = [[-6, 176, 116], [30, 142, 88], [90, 112, 70], [170, 106, 62], [250, 118, 66], [330, 124, 64], [396, 126, 62], [428, 104, 58], [452, 62, 52], [500, 68, 64], [540, 60, 58], [572, 39, 39]];
  const shellAt = (y, k) => { let i = 0; while (i < SHELL.length - 2 && y > SHELL[i + 1][0]) i++; const a = SHELL[i], b = SHELL[i + 1], u = unit((y - a[0]) / (b[0] - a[0])); return lerp(a[k], b[k], u * u * (3 - 2 * u)); };
  const SNU = LITE ? 14 : 20, SNV = LITE ? 15 : 22, SLAG = ['#57504a', '#494340', '#665c52', '#3f3936'].map(k => mats.matte(k, { spec: 0.08, gloss: 10 }));
  const shellM = lazy(() => {
    const V = [], F = [], H = 578; for (let j = 0; j <= SNV; j++) for (let i = 0; i < SNU; i++) { const y = -6 + H * j / SNV, a = (i + 0.5 * (j % 2)) / SNU * tau, n = 1 + 0.13 * (noise(i * 13 + j * 29) - 0.4), q = v => Math.sign(v) * abs(v) ** 0.8; V.push([S[0] + shellAt(y, 1) * n * q(cos(a)), y + (j && j < SNV ? 9 * (noise(i + j * 57) - 0.5) : 0), S[2] + shellAt(y, 2) * n * q(sin(a))]); }
    for (let j = 0; j < SNV; j++) for (let i = 0; i < SNU; i++) { const i1 = (i + 1) % SNU, a = j * SNU, b = a + SNU, two = j % 2 ? [[a + i, a + i1, b + i1], [a + i, b + i1, b + i]] : [[a + i, a + i1, b + i], [a + i1, b + i1, b + i]]; two.forEach((v0, k) => { let v = v0; const m = [0, 1, 2].map(q => (V[v[0]][q] + V[v[1]][q] + V[v[2]][q]) / 3), nn = w => { const [p, r, s] = w.map(x => V[x]); return norm(cross(sub(s, p), sub(r, p))); }; let n = nn(v); if (n[0] * (m[0] - S[0]) + n[2] * (m[2] - S[2]) < 0) { v = [...v].reverse(); n = nn(v); } F.push({ v, n, m: SLAG[floor(noise(i * 7 + j * 3 + k * 5) * 4) % 4], c: m, id: F.length }); }); }
    // When each piece comes loose: from the top down, with some chance. One hole comes early, where the pads scraped.
    for (const f of F) { const n = noise(f.id * 3 + 1); f.t0 = 131 + 6.4 * unit((560 - f.c[1]) / 560) + 1.7 * n; }
    const h = heroClimb(0.52).at, near = F.filter(f => f.c[2] < S[2] && hypot(f.c[0] - h[0] - 62, f.c[1] - h[1] - 46) < 42); near.forEach((f, i) => { f.t0 = 108.9 + 0.05 * i; });
    return { V, F };
  });
  function shellOut(out, c, P, T, B) {
    if (T > 143.5) return; const M = shellM(), F = M.F.filter(f => T < f.t0), all = { V: M.V, F };
    if (F.length) out.push({ d: away(P, [S[0], P.pos[1], S[2]]) - 60, shell: 1, draw: () => paint(faces(c, P, all, {}, B)) });
    // What has come loose: it tips outward, falls, and the rain takes it apart at the foot.
    for (const f of M.F) { const t = T - f.t0; if (t <= 0 || t > 3.4) continue; const o = norm([f.c[0] - S[0], 0, f.c[2] - S[2]]), g = f.c[1] - 230 * t * t, ty = max(5, g), tl = sqrt(max(0, f.c[1] - 5) / 230), land = max(0, t - tl), a = min(t, tl) * (2 + 2 * noise(f.id)), k = (1 + 0.1 * min(1, t * 4)) * (1 - rise(land, 0.3, 1.6)); if (k <= 0.02) continue; const at = [f.c[0] + o[0] * 60 * min(t, tl + 0.2), ty, f.c[2] + o[2] * 60 * min(t, tl + 0.2)], ax = norm(cross([0, 1, 0], o)), rot = v => { const co = cos(a), si = sin(a), d = dot(ax, v) * (1 - co), x = cross(ax, v); return [v[0] * co + x[0] * si + ax[0] * d, v[1] * co + x[1] * si + ax[1] * d, v[2] * co + x[2] * si + ax[2] * d]; }, pts = f.v.map(i => add(at, rot(sub(M.V[i], f.c)), k)), col = shine(f.m, rot(f.n), at, B); out.push({ d: away(P, at), draw: () => { const st = 'rgb(' + col.map(x => x * 255 | 0) + ')'; flat(c, P, pts, st); flat(c, P, pts.map(p => add(p, o, -12 * k)), st); } }); }
  }

  // ---- The gangway. s runs from 0 at the foot to 1 beside the mouth. ----
  const TURNS = 2.25, GTOP = 602, GA0 = -PI / 2 - TURNS * tau + 0.5, NSEG = LITE ? 46 : 72;
  const gangAt = s => { const y = 6 + (GTOP - 6) * (1 - (1 - s) ** 1.3), a = GA0 + TURNS * tau * s, w = lerp(38, 29, s) + 32 * Math.exp(-(((s - 0.63) / 0.07) ** 2)); return [S[0] + (shellAt(min(y, 572), 1) * 1.06 + w) * cos(a), y, S[2] + (shellAt(min(y, 572), 2) * 1.06 + w) * sin(a)]; };
  const gangR = s => { const a = gangAt(max(0, s - 0.004)), b = gangAt(min(1, s + 0.004)), d = norm(sub(b, a)); return mul(turn(0, yawTo(d[0], d[2]), 0), turn(Math.asin(d[1]), 0, 0)); };
  const heroClimb = s => { const at = gangAt(s), R = gangR(s); return { at: at3(at, R, 1, [0, 3, 0]), R }; };
  const plankM = lazy(() => join(...[...Array(3)].map((_, i) => stand(56, 3, 11, 'plank', [0, -1.5, (i - 1) * 13])), stand(3, 4, 40, 'rail', [27, -4, 0]), stand(3, 4, 40, 'rail', [-27, -4, 0]))), railM = lazy(() => join(stand(3, 30, 3, 'rail', [27, 0, 0]), stand(3, 3, 42, 'rail', [27, 29, 0])));
  const GANGC = { plank: mats.matte('#a8703c'), rail: mats.paint('#2f7d86') };
  const gangGone = i => 132.4 + 5.2 * (1 - i / NSEG) + 0.8 * noise(i * 5);
  function gangOut(out, c, P, T, B, J) {
    const wet = rise(T, 134, 141), look = plainSkin('gang', GANGC, wet, '#564d45'), o0 = away(P, [S[0], P.pos[1], S[2]]);
    for (let i = 0; i < NSEG; i++) { const s = (i + 0.5) / NSEG, at0 = gangAt(s), len = hypot(...sub(gangAt((i + 1) / NSEG), gangAt(i / NSEG))); let at = at0, R = gangR(s), t = T - gangGone(i); const sc = len / 39;
      if (t > 0) { const sx = Math.sign(at0[0] - S[0] || 1), o = at0[2] < S[2] + 20 ? norm([sx * (1 + max(0, 90 - abs(at0[0] - S[0])) / 60), 0, -0.25]) : norm([at0[0] - S[0], 0, at0[2] - S[2]]), n = noise(i * 7 + 2), tl = sqrt(max(0, at0[1] - 6) / 230), k = min(1, t / max(0.3, tl)), rest = 6 + 5 * noise(i + 3), b = t > tl ? 24 * abs(sin((t - tl) * 6)) * Math.exp(-(t - tl) * 4) : 0; at = [at0[0] + o[0] * (90 + 110 * n) * k, max(rest + b, at0[1] - 230 * t * t), at0[2] + o[2] * (70 + 90 * n) * k]; const flat1 = turn(0.12 * (n - 0.5), n * 6, k * PI * (n > 0.6 ? 0 : 1) + 0.1 * (n - 0.5)); R = mixR(R, flat1, k * k * (3 - 2 * k)); }
      const bias = t > 0 ? 0 : away(P, at) > o0 + 4 ? -40 : 90, L0 = { at, R: mul(R, [1, 0, 0, 0, 1, 0, 0, 0, sc * 1.03]) }; put(out, c, P, plankM(), L0, B, { look, bias }); put(out, c, P, railM(), L0, B, { look, bias: bias + (P.pos[1] > at[1] ? 2 : 2) }); }
  }

  // ---- The chimney it wears, and the lid once it is on. ----
  const chimM = lazy(() => join(lathe([[56, -58], [60, -58], [60, -50], [40, -8], [32, 4], [31, 8], [28, 96], [36, 100], [36, 112], [27, 112], [24, 90], [24, 40]], less(20, 13), 'pipe', { hard: true }), ...[24, 62].map(y => move(lathe([[31, 0], [33.5, 0], [33.5, 7], [30, 7]], less(20, 13), 'joint', { hard: true }), { at: [0, y, 0] })), move(lathe([[0, 40], [24, 40]], 13, 'dark'), {})));
  const CHIMC = { pipe: mats.paint('#b8452e'), joint: mats.metal('#c8903a', { metal: 0.4 }), dark: mats.matte('#17130f') }, CHIM0 = { at: [S[0], S[1] + 545, S[2]], R: turn(0, 0, 0) };
  function chimOut(out, c, P, q, T, B, bias = 0) { put(out, c, P, chimM(), q, B, { look: plainSkin('chim', CHIMC, rise(T, 132, 139), '#524a43'), from: at3(q.at, q.R, 1, [0, 60, 0]), bias }); }

  // ---- Reaching: an arm's pose whose hand is where it holds something. Worked out once for each place, by feel. ----
  const HOLD = [87, 226, -8]; // the middle of the left hand at rest
  function reach(side, target, base, guess) {
    const r = rigM(), f = side === 'L' ? 1 : -1, at = q => { const J = r.solve(placeR(), { ...base, ['arm' + side]: [q[0], q[4], f * q[1]], ['fore' + side]: [q[2], 0, f * q[3]] }); return hypot(...sub(r.point(J, 'hand' + side, [f * HOLD[0], HOLD[1], HOLD[2]]), target)) + 5 * (max(0, -q[2]) + max(0, abs(q[4]) - 1) + max(0, abs(q[3]) - 0.6) * 6); };
    let q = [...guess, 0].slice(0, 5), best = at(q), st = 0.4; while (st > 0.004) { let moved = false; for (let i = 0; i < 5; i++) for (const d of sides) { const w = [...q]; w[i] += d * st; const e = at(w); if (e < best) { best = e; q = w; moved = true; } } if (!moved) st *= 0.55; }
    return { q, err: best };
  }
  const armPose = (side, q) => { const f = side === 'L' ? 1 : -1; return { ['arm' + side]: [q[0], q[4], f * q[1]], ['fore' + side]: [q[2], 0, f * q[3]] }; };

  // ---- Who does what, on the film's clock. ----
  const SHR = [S[0] - 70, 421, S[2] - 2], SHL = [S[0] + 70, 421, S[2] - 2], TOPY = 672;
  const LOCKS = { R: [149.2, 149.9], L: [152.9, 153.6] }, HOPM = 150.5, KNEEL = 158.4, SPECK = 166.6, SIGH = 168.2, BACK = 170;
  // A hop from a to b: [y above the straight line, share of the way], and the squash of take-off and landing.
  const hop = (T, t0, d, a, b, h) => { const u = go(T, t0, t0 + d); return add(mid(a, b, u), [0, 4 * h * u * (1 - u), 0]); }, land = (T, t) => T < t ? 0.2 * rise(T, t - 0.95, t - 0.75) * (T < t - 0.7 ? 1 : 0) : 0.3 * Math.exp(-(T - t) * 5) * cos((T - t) * 15);
  const squashAt = (T, ...ts) => ts.reduce((s, t) => s + (T > t - 0.01 && T < t + 1.2 ? 0.26 * min(1, (T - t) / 0.06) * Math.exp(-(T - t) * 5) * cos((T - t) * 14) : 0), 0);

  // The robot. Its left hand takes the chimney off like a hat, holds it, and sets it down when it kneels.
  const kneelU = T => rise(T, KNEEL, KNEEL + 2.4), nodU = T => hold(T, 144.4, 144.9, 145.1, 145.8);
  const CHIMWAY = [[141.8, [0, 545, 0, 0]], [142.4, [0, 562, -2, 0]], [143, [10, 612, -6, -0.06]], [143.7, [90, 590, -8, -0.3]], [144.4, [158, 468, 8, -0.34]], [145.2, [176, 340, 20, -0.12]], [146, [178, 292, 22, 0]], [KNEEL, [178, 292, 22, 0]], [KNEEL + 2.3, [190, 58, -10, 0]]];
  const chimWay = route(CHIMWAY), GRIP = [0, -50, -62];
  const chimAt = T => { const v = T < 141.8 ? CHIMWAY[0][1] : chimWay(T); return { at: [S[0] + v[0], S[1] + v[1], S[2] + v[2]], R: turn(0, 0, v[3]) }; };
  const HAND = T => T < 141.8 ? 1 - rise(T, 140.6, 141.8) : 0; // how far the hand still is from its hold
  const REACHED = lazy(() => { let g = [2.3, -0.2, 0.6, -0.4]; const out = []; for (const t of [141.8, 142.4, 142.8, 143.2, 143.65, 144.1, 144.55, 145, 145.5, 146, KNEEL, KNEEL + 0.8, KNEEL + 1.5, KNEEL + 2.3]) { const q = chimAt(t), r = reach('L', at3(q.at, q.R, 1, GRIP), torso(t), g); g = r.q; out.push([t, r.q]); } return out; });
  const reached = lazy(() => route(REACHED().map(([t, q]) => [t, [...q, 0].slice(0, 5)])));
  function torso(T) { const k = kneelU(T), look = 0.5 * hold(T, 139, 139.8, 141.4, 142.2) - 0.3 * hold(T, 143.4, 144.2, 145, 146) - 0.22 * hold(T, 147.6, 148.4, 150.2, 150.8) * -1 - 0.4 * hold(T, 151.5, 152.1, 154, 154.8), side = Math.sin(T * 0.7) * 0.012 * rise(T, 139, 141);
    return { chest: [-0.02 - 0.2 * k - 0.1 * nodU(T), 0, side], head: [-0.2 * nodU(T) + 0.03 * k - 0.12 * hold(T, 160.4, 161.4, 164.4, 165.4), look, 0.1 * hold(T, 139.2, 140, 141.2, 142)], legL: [1.5 * k, 0, 0.1 * k], shinL: [-1.5 * k, 0, 0], legR: [0.02 * k, 0, -0.06 * k], shinR: [-1.52 * k, 0, 0], armR: [0.1 * k + 0.12 * hold(T, 154.6, 155.6, 157.6, 158.4), 0, -0.1 - 0.25 * hold(T, 154.6, 155.6, 157.6, 158.4)], foreR: [0.12 + 0.5 * k, 0, 0] }; }
  function robotPose(T) { const p = torso(T); if (T < 140.6) return p; const q = T < 141.8 ? reached()(141.8) : reached()(T), w = 1 - HAND(T), last = 1 - rise(T, KNEEL + 2.4, KNEEL + 3.6), v = q.map((x, i) => x * w * (i < 5 ? lerp([0.35, 0.12, 0.5, 0, 0][i] / (abs(q[i]) + 0.4) || 0, 1, last) : 1)); return { ...p, ...armPose('L', v) }; }

  // Where the little one is on the stack, and how it goes back up at the end: ground, knee, shoulder.
  const climbS = track1([[104, 0], [108, 0.5], [108.4, 0.52], [110.4, 0.52], [114.4, 0.985]]), climbD = T => 1700 * climbS(T);
  const KNEE = T => { const J = JNOW(T); return add(rigM().point(J, 'legL', [35, 128, -22]), [0, 3, 0]); }, SHL2 = T => rigM().point(JNOW(T), 'chest', [70, 422, -2]), FLOOR1 = [S[0] + 20, 0, S[2] - 330];
  let jT = -1, jJ = null; function JNOW(T) { if (T !== jT) { jT = T; jJ = rigM().solve(placeR(), robotPose(T)); } return jJ; }
  const PATH2 = route([[98, [-282, 44]], [99.4, [-330, 210]], [101, [-300, 560]], [102.6, [-190, 930]], [104, [-52, 1108]]]);
  const faceTo = (a, b) => yawTo(b[0] - a[0], b[1] - a[1]);
  const YAW1 = track1([[33, 0.55], [40.2, 0.55], [41.4, faceTo([-430, -170], [-300, 28])], [45, faceTo([-300, 28], [-262, 66])], [46.4, faceTo([-276, 52], [-239, 83])]]);
  const breath = T => 0.012 * sin(T * 5.2);

  function heroAt(T) {
    const h = { roll: 0, open: 1, low: 0, tilt: 0, look: [0, 0], mouth: 0.4, clean: 0.12, on: 1, pads: sides.map(IDLEPAD), umb: 0, puffed: 0, squash: breath(T), bend: 0.15 * sin(T * 2.3) }, blink = 1 - sin(PI * unit((frac(T * 0.23) - 0.93) / 0.07)); h.open = blink;
    const pad = (i, p, R) => { h.pads[i] = { p, R: R || h.pads[i].R }; }, both = f => sides.forEach((s, i) => f(s, i));
    const scrubPads = (T1, deepr = 0) => both((s, i) => { const a = T1 * 10 + i * PI; pad(i, [s * (22 + 7 * cos(a)), 15 + deepr + 7 * sin(a), -40 - 3 * sin(a * 0.5)]); });
    if (T < 50) { // waking, and the friend that does not answer
      const p = SWEEP(T), q = SWEEP(T - 0.15), v = hypot(p[0] - q[0], p[1] - q[1]) / 0.15, y = 33 * (1 - rise(T, 40.4, 42)); h.at = [p[0], y, p[1]]; h.roll = 180 * rise(T, 40.4, 46.2); const sh = hold(T, 36.7, 36.9, 37.7, 38), wake = [rise(T, 34.2, 35.3) - 0.8 * hold(T, 35.5, 35.65, 35.7, 35.9), rise(T, 35, 36) - 0.8 * hold(T, 36.15, 36.3, 36.35, 36.5)];
      h.R = turn(-0.2 * bump(T, 40.4, 42.2) + 0.03 * sin(T * 9) * unit(v / 60), YAW1(T), 0.16 * sh * sin(T * 34) + 0.03 * sin(T * 7) * unit(v / 60)); if (T < 38) h.open = wake.map(unit); h.on = rise(T, 34, 35.6); h.look = [0.7 * sin((T - 36) * 2) * hold(T, 38.6, 39, 40, 40.4), 0]; h.mouth = lerp(0, 0.6, rise(T, 36, 37)); h.puffed = bump(T, 38.1, 38.7) + bump(T, 46.2, 46.6) + bump(T, 46.8, 47.3); h.squash += 0.16 * bump(T, 38, 38.4) - 0.14 * bump(T, 38.4, 38.8) + squashAt(T, 42) * 0.6 + 0.12 * bump(T, 46.1, 46.5) + 0.12 * bump(T, 46.7, 47.1); h.umb = hold(T, 39, 39.9, 48.7, 49.5);
      const boop = bump(T, 47.4, 48.1), bw = hold(T, 47, 47.35, 48.1, 48.5); if (bw > 0) pad(1, mid([27, 14, -36], [18, 20 + 6 * boop, -36 - 13 * boop], bw)); const sad = hold(T, 48.2, 48.7, 49.2, 49.7); h.tilt = 0.75 * sad; h.mouth = lerp(h.mouth, -0.9, sad); h.look = [h.look[0], h.look[1] - 0.8 * sad]; if (T > 49.2) { const r0 = h.pads.map(q => q.p), w = rise(T, 49.2, 49.6); scrubPads(T); h.pads.forEach((q, i) => { q.p = mid(r0[i], q.p, w); }); h.tilt = -0.25 * rise(T, 49.4, 49.9); }
      if (sh > 0) h.bend = sin(T * 30) * sh;
    } else if (T < 98) { // scrubbing, the soot, the lid
      const e = 0.35, p = SWEEP(T), a = SWEEP(T - e), b = SWEEP(T + e), v = hypot(b[0] - a[0], b[1] - a[1]) / (2 * e), still = 1 - unit(v / 26); let yw = yawTo(b[0] - a[0], b[1] - a[1]); const nose = faceTo([-276, 50], [-239, 83]), near = T < 52 ? 1 - rise(T, 49.8, 51) : T > 79 && T < 86.2 ? rise(T, 80, 81) * (1 - rise(T, 85.8, 86.2)) : T > 90 ? rise(T, 90.2, 91) : 0; const dy = ((nose - yw) % tau + tau + PI) % tau - PI; { const e1 = shotAt(T, 1, 2).pos, d1 = ((yawTo(e1[0] - p[0], e1[2] - p[1]) - yw) % tau + tau + PI) % tau - PI; if (T > 50.4 && T < 77.4) yw += 0.55 * sin(clamp(d1, -PI, PI) / 2) * rise(T, 50.4, 51.4); } yw += dy * near; h.at = [p[0], 0, p[1]]; const busy = T < 80.6 ? 1 - near * (T > 78 ? 1 : 0) : T > 86 && T < 90.4 ? 1 : 0;
      h.roll = 60 * T; if (near > 0.98) h.roll = 60 * 80; h.R = turn(0.025 * sin(T * 12) * busy, yw, 0.05 * sin(T * 9) * busy); h.squash += 0.04 * sin(T * 12) * busy; h.mouth = 0.9; h.clean = 0.12 + 0.2 * rise(T, 55, 78) * (1 - rise(T, 86, 92)); if (busy > 0.5 || T < 52) scrubPads(T); h.look = [0.5 * sin(T * 1.3) * busy, -0.3 * busy]; h.umb = 0;
      if (T > 80.4 && T < 84.4) { const u = hold(T, 80.6, 81.2, 82.6, 83); h.rag = mid([-23, 84, 30], [12 * sin(T * 9), 40 + 4 * cos(T * 9), -46], u); h.look = [0.4 * sin(T * 9) * u, -0.6 * u]; const c1 = hold(T, 82.9, 83.5, 84, 84.4); h.low = 0.45 * c1; h.squash += 0.1 * bump(T, 83, 83.8); h.R = mul(h.R, turn(0.09 * c1, 0, 0)); h.puffed = bump(T, 83.3, 84); }
      if (T > 84.2 && T < 86.4) { const u = rise(T, 84.6, 85.2); h.look = [0.2, u]; h.R = mul(h.R, turn(0.17 * u * (1 - rise(T, 85.9, 86.3)), 0, 0)); h.open = T < 84.7 ? [1, 1 - bump(T, 84.25, 84.7)] : 1; h.mouth = lerp(0.9, -0.7, u); h.tilt = 0.6 * u; }
      if (T > 86.2) { h.mouth = -0.6; h.tilt = 0.5; }
      if (T > 90) { const u = rise(T, 91, 92.2) * (1 - rise(T, 96, 97.2)), v2 = rise(T, 94.4, 95.4); h.umb = u; h.umbP = [0, 92, -36]; h.umbTilt = -0.16; h.tilt = lerp(0.8, -0.7, rise(T, 95.2, 96)); h.mouth = lerp(-0.9, -0.2, v2); h.open = lerp(0.66, 1, v2) * blink; h.look = [0, lerp(-0.6, 0.9, v2)]; h.R = turn(0.16 * v2 * (1 - rise(T, 96.6, 97.9)), lerp(yw, yw + ((faceTo([-282, 44], [S[0], S[2]]) - yw) % tau + tau + PI) % tau - PI, rise(T, 94.4, 95.6)), 0); h.clean = 0.12 - 0.06 * rise(T, 91, 95); both((s, i) => pad(i, mid([s * 27, 14, -36], [s * 25, 6, -30], u))); }
    } else if (T < 104) { const p = PATH2(T), a = PATH2(T - 0.3), b = PATH2(T + 0.3); h.at = [p[0], 0, p[1]]; const y0 = faceTo([-282, 44], [S[0], S[2]]), y1 = yawTo(b[0] - a[0], b[1] - a[1]); h.R = turn(0.03 * sin(T * 11), y0 + (((y1 - y0) % tau + tau + PI) % tau - PI) * rise(T, 98, 98.8), 0.03 * sin(T * 8)); h.roll = 200 * (T - 98); h.tilt = -0.6; h.mouth = -0.1; }
    else if (T < 116.4) { const s = climbS(T), q = heroClimb(s), pz = hold(T, 108.2, 108.7, 110, 110.5); h.at = q.at; const Y0 = rise(T, 113.8, 114.8); h.R = mul(q.R, turn(0.02 * sin(T * 13) * (1 - pz), 0, 0.02 * sin(T * 9))); if (Y0 > 0) h.R = mixR(h.R, turn(0.1, faceTo([h.at[0], h.at[2]], [S[0], S[2]]), 0.07 * sin(T * 15) * Y0), Y0); h.roll = climbD(T); h.tilt = lerp(-0.6, 0.1, pz); h.mouth = lerp(-0.2, 0, pz);
      if (pz > 0) { pad(1, mid([27, 14, -36], [30, 36 + 9 * sin(T * 13) * (T < 109.3 ? 1 : 0), -30 + 7 * cos(T * 13) * (T < 109.3 ? 1 : 0)], pz), mixR(IDLEPAD(1).R, turn(0, 0, -PI / 2), pz)); h.look = [-1 * pz, 0.35 * pz]; h.R = mul(h.R, turn(0, -0.35 * hold(T, 109.2, 109.6, 110, 110.4), 0)); }
    } else if (T < 137.4) { const g = heroClimb(0.985).at, y0 = faceTo([g[0], g[2]], [S[0], S[2]]), up = T > 120; h.mouth = -0.2; h.tilt = -0.7; h.roll = climbD(116);
      if (!up) { h.at = g; const slam = bump(T, 118.1, 119); h.R = turn(0.1 + 0.12 * hold(T, 117.2, 117.8, 118.2, 118.6) - 0.2 * slam, y0, 0.05 * sin(T * 15) * (1 - rise(T, CAP, CAP + 0.4))); h.umb = T < CAP ? rise(T, 116.6, 117.4) : null; const w = rise(T, 117.7, CAP); h.lidW = w; both((s, i) => pad(i, mid([s * 27, 14, -36], [s * 20, 66, -26], rise(T, 116.6, 117.5) * (1 - rise(T, CAP + 0.1, CAP + 0.6))))); h.look = [0, 0.6]; }
      else { const L = lidAt(T), t2 = go(T, 120, 120.8), big = 60 * bump(T, 122.5, 123.3); h.umb = null; const spin = tau * rise(T, 129.8, 131.4), sit = add(L.at, [0, 10 + big, 0]), yT = 0.18, slip = rise(T, 135.4, 137.4); h.at = t2 < 1 ? hop(T, 120, 0.8, g, sit, 44) : sit; h.R = mul(mixR(turn(0, 0, 0), L.R, T < 124 ? 1 : 0), turn(0, lerp(y0, yT, t2) + spin, 0)); h.squash += squashAt(T, 120.8, 123.3) + 0.05 * rattle(T); h.tilt = T < 123.6 ? -0.7 : 0; h.mouth = T < 123.6 ? -0.4 : lerp(0, 1, rise(T, 128.6, 129.6)); if (T < 123.4) { h.open = 0.62; h.low = 0.3; }
        if (T > 123.6 && T < 129) { h.look = [0.8 * sin((T - 123.6) * 1.8) * (1 - rise(T, 126, 126.4)), T > 126.2 ? 0.8 : 0.1]; const fl = hold(T, 127.05, 127.12, 127.7, 128.3); h.open = 1 - fl; h.squash += 0.12 * bump(T, 127.02, 127.5); h.look = T > 127.6 ? [0, -0.7 * (1 - rise(T, 128.8, 129.2))] : h.look; }
        h.clean = lerp(0.12, 1, rise(T, 128.8, 133.4)); if (T > 129) { h.look = [0.4 * sin(T * 2) * rise(T, 129, 129.7), 0.8 * rise(T, 129, 129.6) * (1 - rise(T, 133, 134))]; h.low = 0.3 * hold(T, 129.4, 130, 132, 133); h.squash += 0.07 * abs(sin(T * 5)) * hold(T, 129.4, 129.8, 132.6, 133.4); both((s, i) => pad(i, mid([s * 27, 14, -36], [s * 34, 42 + 6 * sin(T * 9 + i), -14], hold(T, 129.4, 130, 132.6, 133.4)))); }
        if (T > 134.2) { h.look = [-0.5, -1]; h.mouth = lerp(1, -0.2, rise(T, 134.2, 135)); h.R = mul(h.R, turn(-0.24 * rise(T, 134.6, 135.4), 0, 0)); }
        if (slip > 0) { const u = go(T, 135.4, 137.4), A = L.at, k = u * u, w1 = add(A, [-62 * unit(u * 2.4), 10 - 8 * unit(u * 2.4), -10 * unit(u * 2)]), w2 = [S[0] - 90, 486, S[2] - 16]; h.at = u < 0.42 ? w1 : mid(mid(w1, w2, unit((u - 0.42) / 0.38)), SHR, unit((u - 0.8) / 0.2)); if (u >= 0.42 && u < 0.8) h.at = add(h.at, [-10 * sin(PI * (u - 0.42) / 0.38), 0, 0]); h.R = turn(-0.24 * (1 - u) - 0.2 * bump(u, 0, 1), lerp(yT, 0.5, u), 0.55 * bump(u, 0.12, 1)); h.mouth = lerp(-0.2, -0.8, unit(u * 6)); h.gape = bump(u, 0.1, 1); h.look = [-0.5 * (1 - unit(u * 5)), lerp(-1, -0.4, unit(u * 5))]; both((s, i) => pad(i, mid([s * 27, 14, -36], [s * 34, 12, -16], u))); } }
    } else { h.clean = 1; h.umb = null; const rx = rigM(), J = JNOW(T), shr = rx.point(J, 'chest', [-70, 422, -2]), shl = rx.point(J, 'chest', [70, 422, -2]), over1 = add(rx.point(J, 'head', [0, 540, 6]), [0, 0, 0]), yR = track1([[137.4, 0.5], [138.4, -0.95], [141.4, -0.95], [142, -0.75], [147, -0.9], [147.8, 0.12], [HOPM, 0.12], [HOPM + 1.4, -0.12], [154.2, -0.12], [155, 0.05]]);
      h.mouth = 0.5; if (T < HOPM) h.at = shr; else if (T < HOPM + 0.6) h.at = hop(T, HOPM, 0.6, shr, over1, 34); else if (T < HOPM + 0.72) h.at = over1; else if (T < HOPM + 1.3) h.at = hop(T, HOPM + 0.72, 0.58, over1, shl, 20); else h.at = shl; h.squash += squashAt(T, 137.4, HOPM + 0.6, HOPM + 1.3); h.R = turn(0, yR(T), 0);
      { const a = 1 - rise(T, 146.8, 147.6); if (T < 147.7) both((s, i) => pad(i, mid([s * 27, 14, -36], [s * 34, 12, -16], a))); } if (T < 141.6) { h.open = [1, 1]; h.look = [0, 0.7 * rise(T, 138.4, 139.2)]; h.mouth = lerp(-0.4, 0.9, rise(T, 140, 140.8)); h.gape = 0.8 * hold(T, 138.8, 139.3, 139.9, 140.3); h.tilt = 0.3 * hold(T, 138.6, 139, 140, 140.5); h.R = mul(h.R, turn(0.18 * rise(T, 138.4, 139.2), 0, 0)); }
      else if (T < 147) { h.look = [0, 0.5]; h.mouth = 1; }
      const press = (t0, t1, i) => { const s = sides[i], out1 = [s * 34, 6, -8], in1 = [s * 30, 0, -4]; const u = hold(T, t0 - 1.1, t0 - 0.4, t1 + 0.1, t1 + 0.5); pad(i, mid([s * 27, 14, -36], out1, u)); h.R = mul(h.R, turn(0, 0, s * 0.13 * u)); h.look = [-s * u * 0.9, -0.7 * u]; };
      if (T > 147.4 && T < 150.5) press(...LOCKS.R, 0); if (T > LOCKS.R[0] - 0.5) h.pads[0] = null; if (T > 151.6 && T < 154.6) press(...LOCKS.L, 1); if (T > LOCKS.L[0] - 0.5) h.pads[1] = null; h.squash += 0.12 * bump(T, 149.7, 150.3) + 0.12 * bump(T, 153.4, 154); if (T > 154) { h.low = 0.3 * hold(T, 154.2, 155, 157.6, 158.2); h.mouth = 1; h.look = [0.3 * sin(T * 1.1), 0.2]; }
      if (T > 160.4) { const kn = KNEE(T), down = 160.9, t1 = down + 0.7, t2 = t1 + 0.15, t3 = t2 + 0.7, y0 = track1([[160.4, 0.05], [161.4, 0.05], [162.4, 0.25], [SIGH + 0.7, 0.25], [BACK, 0.25 + PI * 0.94], [BACK + 1.7, 0.25 + PI * 0.94], [BACK + 2.3, 1.23]]); h.look = [0.1, 0.1]; h.at = T < down ? shl : T < t1 ? hop(T, down, 0.7, shl, kn, 26) : T < t2 ? kn : T < t3 ? hop(T, t2, 0.7, kn, FLOOR1, 40) : FLOOR1; h.squash += squashAt(T, t1, t3); h.R = turn(0, y0(T), 0);
        const c1 = hold(T, 163, 163.8, 166.8, 167.4); h.low = 0.38 * c1; h.open = lerp(1, 0.8, c1) * blink; h.mouth = 1; if (T > 167.2) { const lk = hold(T, 167.3, 167.8, SIGH + 0.2, SIGH + 0.6), sg = hold(T, SIGH, SIGH + 0.5, SIGH + 1.1, SIGH + 1.7); h.open = lerp(1, 0.5, rise(T, 167.6, 168.1) * (1 - rise(T, BACK, BACK + 0.6))); h.low = 0; h.look = [0, 0.95 * lk - 0.5 * sg]; h.mouth = lerp(1, -0.15, rise(T, 167.4, 168)) + 0.7 * rise(T, BACK + 2.4, BACK + 3); h.tilt = 0.25 * sg; h.squash += 0.2 * sg - 0.08 * bump(T, SIGH - 0.5, SIGH); h.puffed = bump(T, SIGH + 0.2, SIGH + 1.5); }
        const b0 = BACK + 0.4, near1 = [S[0] + 62, 0, S[2] - 176]; if (T > BACK) { const d1 = rise(T, BACK, b0 + 0.7), g1 = mid(FLOOR1, add(FLOOR1, [22, 0, 110]), d1), a1 = b0 + 0.75, a2 = a1 + 0.65, a3 = a2 + 0.15, a4 = a3 + 0.7; h.at = T < a1 ? g1 : T < a2 ? hop(T, a1, 0.65, g1, kn, 34) : T < a3 ? kn : T < a4 ? hop(T, a3, 0.7, kn, shl, 40) : shl; h.roll = -110 * d1; h.squash += squashAt(T, a2, a4); const w = rise(T, a4 + 0.1, a4 + 0.6); if (T > a4) { h.R = turn(0, 1.23, 0); const n1 = noseAt(T); h.ragW = mid(at3(h.at, h.R, HS, [-16, 86, 30]), add(n1, [5 * sin(T * 10) * w, 3 * cos(T * 10) * w, -5]), w); h.look = [0.1 - 0.1 * w, 0.1 + 0.2 * w]; h.low = 0.25 * w; } } }
    }
    return h;
  }
  const noseAt = T => rigM().point(JNOW(T), 'head', [0, 452, -27]);

  // The lid: in the air between the little one's pads and the mouth, then on the chimney, rattling until the stack gives up.
  const rattle = T => T < CAP + 0.5 || T > 123.6 ? 0 : (0.4 + 0.6 * rise(T, CAP + 0.5, 122.4)) * abs(sin(T * 19)) * (0.6 + 0.4 * sin(T * 5)) * (1 - rise(T, 123.3, 123.6));
  function lidAt(T) { const q = chimAt(T), r = rattle(T), big = 15 * bump(T, 122.4, 123.25); return { at: at3(q.at, q.R, 1, [0, 114 + 4 * r + big, 0]), R: mul(q.R, turn(0.07 * r * sin(T * 23), 0, 0.08 * r * cos(T * 17) + 0.1 * bump(T, 122.4, 123.25))) }; }
  function lidOut(out, c, P, T, B, h) { if (T < CAP - 0.95) return; const L = lidAt(T); let at = L.at, R = L.R; if (T < CAP) { const W = v => at3(h.at, h.R, HS, v), a = W([0, 98, 2]), u = go(T, CAP - 0.95, CAP), k = u * u; at = add(mid(a, L.at, k), [0, 34 * sin(PI * u), 0]); R = mixR(mul(h.R, turn(0, 0, 0)), L.R, u); } put(out, c, P, lidM(), { at, R, scale: HS * 0.92 }, B, { bias: 34 }); }

  // The three when the rain has woken them: they blink, look up at the robot, and roll over to its feet.
  const WAKE = { car: 146.2, bus: 146.6, rv: 147 }, SPOT = { car: [S[0] - 140, S[2] - 262, -0.4], bus: [S[0] + 160, S[2] - 250, 0.36], rv: [S[0] - 246, S[2] - 170, -0.55] };
  function kinAt(k, T) { const w = WAKE[k] - 0.7, st = {}; if (T < w) return st; const q = KIN[k], u = rise(T, 149.5, 154.4), s = SPOT[k], a = q.at; st.open = rise(T, w, w + 0.8) - 0.9 * hold(T, w + 1, w + 1.12, w + 1.16, w + 1.3); if (T > 150) st.open *= 1 - 0.95 * sin(PI * unit((frac(T * 0.21 + q.len * 0.37) - 0.93) / 0.07)); st.on = rise(T, w, w + 1); st.look = [0.2 * sin(T + q.len), 0.5 * hold(T, w + 1.2, w + 1.6, 170, 171)]; st.up = rise(T, w + 0.6, w + 1) > 0.5; st.low = 0.3 * rise(T, 155, 156); st.nod = 0.05 * bump(T, w + 0.5, w + 1.2) + 0.03 * sin(T * 3 + q.len) * rise(T, 155, 156); st.at = [lerp(a[0], s[0], u), 3 * abs(sin(T * 6 + q.len)) * rise(T, 154.6, 155.4) * (1 - rise(T, 157.5, 158.5)), lerp(a[2], s[1], u)]; const y1 = yawTo(s[0] - a[0], s[1] - a[2]), d = x => ((x % tau) + tau + PI) % tau - PI; st.yaw = q.yaw + d(y1 - q.yaw) * rise(T, 149, 150.6) + d(s[2] - y1) * rise(T, 152.8, 154.6); st.roll = 900 * u; return st; }

  // The robot's look: two warm lights behind the slit of its face.
  function visor(c, P, T, J) { const on = rise(T, 139.4, 140.4); if (on <= 0) return; const cross1 = rise(T, SPECK + 0.1, SPECK + 0.5) * (1 - rise(T, 174.6, 175.2)), bl = 1 - 0.92 * (hold(T, 140.6, 140.7, 140.76, 140.9) + hold(T, 156, 156.1, 156.2, 156.35) + hold(T, 161, 161.1, 161.2, 161.35)), hx = 1.6 * hold(T, 139, 139.8, 141.4, 142.2); for (const f of sides) { const x = f * lerp(6.2, 3.6, cross1) - hx, y = 460.5 - 1.6 * cross1, q = [[-3.1, -2.6], [3.1, -2.6], [3.1, 2.6], [-3.1, 2.6]].map(([a, b]) => P.proj(rigM().point(J, 'head', [x + a, y + b * bl, -23.4]))); if (q.some(p => !p)) continue; const m = P.proj(rigM().point(J, 'head', [x, y, -23.4])); if (dot(app(J.head.R, [0, 0, -1]), sub(P.pos, J.head.at)) < 0) continue; c.beginPath(); trace(c, q); c.closePath(); c.fillStyle = rgba('#fff3bc', on); c.fill(); lay(c, () => glow(c, m[0], m[1], 9 * P.f / m[2], '#ffc860', 0.38 * on * bl)); } }
  // The part. Each bar leaves the pad, parts from its fellow, goes round the shoulder and is pressed home.
  function trims(out, c, P, T, B, J, h) { for (const [k, i] of [['R', 0], ['L', 1]]) { const f = sides[i], [ta, tb] = LOCKS[k]; barsM()[i].forEach((b, n) => { const t = n ? tb : ta, t0 = ta - 0.5; if (T < t0 || T >= t) return; const bone = 'arm' + k, home = rigM().point(J, bone, b.m), R1 = J[bone].R, u = rise(T, t0, t - 0.3), v = go(T, t - 0.24, t), from = at3(h.at, h.R, HS, add([f * 34, 6, -8], [0, n ? -3 : 3, 0])), off = at3(home, R1, 1, [f * 44, n ? -4 : 6, -4]); const at = T >= t ? home : mid(mid(from, off, u), home, v * v), R = T >= t ? R1 : mixR(mul(h.R, IDLEPAD(f).R), R1, u); put(out, c, P, b.M, { at, R, scale: lerp(PADS, 1, u) }, B, { bias: T >= t ? 26 : 40 }); }); } }
  const barsO = lazy(() => barsM().map(s => s.map(b => over(b.M, 3))));
  function trimsOn(c, P, T, B, J) { const out = []; for (const [k, i] of [['R', 0], ['L', 1]]) LOCKS[k].forEach((t, n) => { if (T >= t) out.push(...faces(c, P, barsO()[i][n], { at: rigM().point(J, 'arm' + k, barsM()[i][n].m), R: J['arm' + k].R }, B)); }); return out; }
  function clunks(c, P, T, J) { for (const [k, i] of [['R', 0], ['L', 1]]) barsM()[i].forEach((b, n) => { const t = T - LOCKS[k][n]; if (t < 0 || t > 1.5) return; const p = P.proj(rigM().point(J, 'arm' + k, add(b.m, [sides[i] * 14, 0, -20]))); if (!p) return; const s = P.f / p[2]; lay(c, () => { glow(c, p[0], p[1], 90 * s * rise(t, 0, 0.12), '#ffe09a', 0.7 * (1 - rise(t, 0.15, 1.2))); for (let j = 0; j < 30; j++) { const a = noise(j + n * 40) * tau, r = (24 + 80 * noise(j + 9)) * (1 - (1 - min(1, t)) ** 2) * s; disc(c, p[0] + cos(a) * r, p[1] + sin(a) * r + 36 * t * t * s, (1.4 + 2.4 * noise(j + 3)) * s * (1 - t / 1.5), j % 3 ? '#ffd56a' : '#fffbe8'); } }); }); }

  // ---- What flies: suds and bubbles, soot shaken off, steam. ----
  function suds(out, c, P, T, h) { // each in the scene's order, so what it has driven through floats behind it; it changes sides softly
    const dh = away(P, h.at), add2 = (d, draw) => { const w = unit((dh + 26 - d) / 44); if (w < 1) out.push({ d: max(d, dh + 70), draw }); if (w > 0) out.push({ d: min(d, dh - 70), draw: () => { c.save(); c.globalAlpha *= w; draw(); c.restore(); } }); };
    if (T < 49.3 || T > 84) return; const step = LITE ? 0.11 : 0.07; for (let k = floor(T / step); k > (T - 3) / step; k--) { const t0 = k * step, a = T - t0; if (t0 > SCRUB1 || t0 < 49.4) continue; const n = noise(k), p = SWEEP(t0 + 0.35), foam1 = k % 3 === 0, x = p[0] + (n - 0.5) * 66, z = p[1] + (noise(k + 9) - 0.5) * 66; if (foam1) { const q = P.proj([x, 7, z]); if (q) { const r = (9 + 9 * n) * P.f / q[2] * min(1, a * 6) * (1 - rise(a, 0.7, 2)); if (r > 1) add2(away(P, [x, 7, z]), () => { disc(c, q[0], q[1], r, 'rgba(255,255,255,.9)'); disc(c, q[0] + r * 0.8, q[1] + r * 0.2, r * 0.66, 'rgba(238,248,255,.9)'); disc(c, q[0] - r * 0.8, q[1] + r * 0.24, r * 0.55, 'rgba(246,252,255,.9)'); }); } continue; }
      const w = [x + 14 * sin(a * 2 + n * 9), 16 + 52 * a + 10 * n, z], q = P.proj(w); if (!q) continue; add2(away(P, w), () => bubble(c, q[0], q[1], (5 + 11 * noise(k + 4)) * min(1, a * 3) * P.f / q[2], 1 - rise(a, 2.6, 3), n)); }
  }
  function bubble(c, x, y, r, a, n) { if (r < 1 || a <= 0) return; c.save(); c.globalAlpha *= a; const g = c.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r); g.addColorStop(0, 'rgba(255,255,255,.05)'); g.addColorStop(0.75, 'rgba(190,232,255,.16)'); g.addColorStop(1, n > 0.5 ? 'rgba(255,190,236,.6)' : 'rgba(170,240,255,.65)'); c.beginPath(); c.arc(x, y, r, 0, tau); c.fillStyle = g; c.fill(); c.lineWidth = max(1, r * 0.07); c.strokeStyle = 'rgba(255,255,255,.7)'; c.stroke(); c.beginPath(); c.arc(x, y, r * 0.72, -2.6, -1.9); c.lineWidth = max(1.4, r * 0.15); c.strokeStyle = 'rgba(255,255,255,.95)'; c.stroke(); c.restore(); }
  function puffsOf(c, P, T, t0, at, v, n, size, pics, a = 0.8, life = 1.6) { const t = T - t0; if (t < 0 || t > life) return; for (let i = 0; i < n; i++) { const m = noise(i + t0 * 7), q = P.proj([at[0] + v[0] * t * (0.5 + m) + (noise(i + 5) - 0.5) * 34 * t, at[1] + v[1] * t * (0.6 + 0.6 * m), at[2] + v[2] * t * (0.5 + m) + (noise(i + 8) - 0.5) * 34 * t]); if (q) billow(c, pics[i % 3], q[0], q[1], size * (0.5 + 1.5 * t) * (0.6 + 0.7 * m) * P.f / q[2], a * (1 - t / life) * min(1, t * 9), m * 6); } }
  function airs(c, P, T, h) {
    const W = v => at3(h.at, h.R, HS, v), pipe = W([16, 53, 38]), back1 = app(h.R, [0, 0, 1]); if (T > 38 && T < 40) puffsOf(c, P, T, 38.2, pipe, [30 * back1[0], 46, 30 * back1[2]], 9, 44, puffs(), 0.95); for (const t of [46.3, 46.9]) puffsOf(c, P, T, t, pipe, [0, 50, 0], 5, 26, whites(), 0.8, 1.2); puffsOf(c, P, T, 83.4, pipe, [0, 34, 0], 6, 30, whites(), 0.85, 1.8); puffsOf(c, P, T, SIGH + 0.25, pipe, [0, 30, 0], 9, 34, whites(), 0.95, 2.4);
    if (T > 36.6 && T < 39.6) for (let i = 0; i < 46; i++) { const t = T - 36.75 - 1.1 * noise(i), n = noise(i + 40); if (t < 0 || t > 1.4) continue; const a = n * tau, q = P.proj([h.at[0] + cos(a) * (24 + 80 * t), h.at[1] + 34 + 70 * t * (0.4 + noise(i + 8)) - 150 * t * t, h.at[2] + sin(a) * (24 + 80 * t)]); if (q) disc(c, q[0], q[1], (2.5 + 5 * noise(i + 3)) * P.f / q[2], rgba('#2a2420', 0.9)); }
    if (T > CAP && T < 124) { const L = lidAt(T); puffsOf(c, P, T, CAP, [S[0], 660, S[2]], [0, 20, 0], 10, 60, puffs(), 0.9, 1.5); for (let i = 0; i < 34; i++) { const t0 = CAP + 0.4 + 4.6 * i / 34, t = T - t0; if (t < 0 || t > 0.9 || rattle(t0) < 0.12) continue; const a = noise(i + 6) * tau, q = P.proj([L.at[0] + cos(a) * (36 + 130 * t), 659 + 10 * t, L.at[2] + sin(a) * (36 + 130 * t)]); if (q) billow(c, puffs()[i % 3], q[0], q[1], (20 + 90 * t) * P.f / q[2], 0.85 * (1 - t / 0.9), i); } }
    if (T > 126 && T < 128.6) { const n = W([0, 38, -31]), t = T - 127.05, y = t < 0 ? n[1] + 900 * -t : 0, q = P.proj([n[0], t < 0 ? y : n[1], n[2]]); if (q) { const s = P.f / q[2]; if (t < 0) { c.beginPath(); c.ellipse(q[0], q[1], 2.6 * s, 6 * s, 0, 0, tau); c.fillStyle = '#d8f2ff'; c.fill(); disc(c, q[0] - 0.7 * s, q[1] - 1.5 * s, 0.9 * s, '#ffffff'); } else for (let i = 0; i < 12; i++) { const a = -PI * noise(i + 2), r = 26 * t * (0.5 + noise(i)) * 1.6; if (t < 0.9) disc(c, q[0] + cos(a) * r * s, q[1] + (sin(a) * r + 90 * t * t) * s, 2 * s * (1 - t), '#d8f2ff'); } } }
  }
  // The last speck: it drifts down out of a clean sky, and settles on the nose.
  function speckAt(T) { const n = noseAt(T), u = go(T, 162.6, SPECK), e = 1 - u; return add(n, [e * (34 * sin(T * 2.2) + 26 * e), 210 * e * (0.5 + 0.5 * e) + 3 * sin(T * 4) * e, -5 - 14 * e]); }
  function speck(c, P, T) { if (T < 162.6 || T > 175.4) return; const p = P.proj(speckAt(T)); if (!p) return; const k = P.f / p[2], wipe = 1 - 0.85 * rise(T, 173.4, 175.2), r = 4.2 * k * wipe, b = T < SPECK ? T * 1.8 : 0; c.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * tau + b, q = r * (0.75 + 0.4 * noise(i + 3)); c.lineTo(p[0] + cos(a) * q, p[1] + sin(a) * q * (T < SPECK ? 0.7 + 0.3 * sin(T * 3) : 1)); } c.fillStyle = '#1a1614'; c.fill(); const t = T - SPECK; if (t > 0 && t < 0.8) for (let i = 0; i < 8; i++) { const a = -PI * i / 7; disc(c, p[0] + cos(a) * 30 * t * k, p[1] + sin(a) * 18 * t * k, 1.5 * k * (1 - t), '#4a423c'); } }

  // ---- Cameras: [from, path, lift of the picture on an upright phone]. A path gives eye, aim and lens. ----
  const M1 = (...k) => { const f = route(k); return T => f(T); }, HX = [-430, -170];
  // Beside the little one as it works: the eye and the aim go with it, smoothly.
  const withIt = (...k) => { const f = route(k); return T => { let x = 0, z = 0; for (let i = -4; i <= 4; i++) { const p = SWEEP(T + i * 0.22); x += p[0] / 9; z += p[1] / 9; } const v = f(T); return [x + v[0], v[1], z + v[2], x + v[3], v[4], z + v[5], v[6]]; }; };
  // Ahead of it, so its face is what we see and the colour spreads out behind: [t, side (degrees, from +x towards +z), how far, how high, lens].
  const ahead = (...k) => withIt(...k.map(([t, a, d, y, f]) => { const x = d * cos(a * PI / 180), z = d * sin(a * PI / 180); return [t, [x, y, z, -x * 0.12, 46, -z * 0.12, f]]; }));
  const SHOTS = [
    [0, LOCKCAM], [4.9, INCAM], [23.6, HEARTCAM],
    [OUT, M1([OUT, [-442, 92, -262, -421, 86, -205, 900]], [36.4, [-430, 92, -272, -424, 84, -205, 860]], [38.8, [-366, 88, -420, -424, 90, -180, 820]]), 120],
    [38.8, M1([38.8, [-640, 128, -520, -180, 210, 460, 700]], [42.2, [-600, 150, -470, -120, 210, 500, 720]]), 260],
    [42.2, M1([42.2, [-190, 46, -230, -300, 60, 20, 720]], [44.4, [-196, 46, -200, -262, 60, 70, 760]], [46.2, [-200, 44, -170, -244, 58, 84, 800]]), 250],
    [46.2, M1([46.2, [-148, 104, 40, -258, 48, 62, 760]], [48.2, [-152, 100, 44, -262, 48, 60, 820]], [ACT2, [-150, 104, 36, -258, 46, 60, 760]]), 170],
    [ACT2, ahead([ACT2, -52, 216, 62, 740], [52.6, -30, 222, 66, 740], [54.4, -22, 226, 70, 740]), 230],
    [54.4, ahead([54.4, -4, 214, 72, 740], [57, 34, 220, 80, 730], [59.4, -6, 226, 84, 720], [62.4, -2, 232, 86, 720]), 240],
    [62.4, ahead([62.4, 6, 224, 78, 720], [64.2, 12, 214, 84, 720], [66, 6, 220, 78, 720], [67.6, 11, 222, 78, 720], [69.6, -4, 210, 88, 720]), 230],
    [69.6, withIt([69.6, [-60, 90, 240, 10, 50, -60, 720]], [72.2, [-70, 100, 230, 10, 46, -70, 720]]), 200],
    [72.2, ahead([72.2, 180, 226, 66, 720], [73.8, 186, 226, 70, 720], [75.8, 212, 230, 74, 720], [77.4, 222, 236, 78, 710]), 230],
    [77.4, M1([77.4, [130, 260, -520, 20, 250, 420, 800]], [80.6, [70, 220, -610, 20, 270, 420, 800]]), 230],
    [80.6, M1([80.6, [-150, 98, 30, -262, 44, 62, 800]], [83.2, [-158, 92, 40, -264, 48, 60, 860]], [84.7, [-164, 84, 40, -268, 60, 58, 900]], [85.8, [-170, 74, 40, -270, 74, 56, 860]]), 170],
    [85.8, M1([85.8, [70, 220, -610, 20, 270, 420, 800]], [90.4, [60, 210, -640, 20, 270, 420, 820]]), 230],
    [90.4, M1([90.4, [-120, 96, -40, -254, 58, 64, 720]], [94.2, [-138, 92, -6, -258, 60, 64, 780]], [95, [-142, 88, 0, -262, 64, 62, 800]], [96.6, [-160, 78, 6, -274, 72, 58, 800]]), 170],
    [96.6, M1([96.6, [-230, 66, -230, -200, 210, 500, 700]], [100.4, [-220, 84, -170, -140, 230, 560, 720]]), 240],
    [100.4, M1([100.4, [40, 60, 610, 10, 270, 1180, 640]], [ACT3, [-30, 52, 690, 60, 290, 1180, 640]]), 190],
    [ACT3, M1([ACT3, [-30, 52, 690, 60, 290, 1180, 640]], [106.2, [180, 90, 720, 150, 250, 1180, 660]], [107.6, [380, 260, 800, 180, 300, 1180, 680]]), 140],
    [107.6, M1([107.6, [130, 440, 800, 150, 400, 1130, 760]], [108.6, [196, 432, 890, 176, 410, 1120, 760]], [110.4, [206, 430, 896, 180, 410, 1120, 820]])],
    [110.4, M1([110.4, [520, 560, 820, 170, 440, 1180, 700]], [112.6, [360, 700, 730, 160, 520, 1180, 680]], [114.8, [270, 744, 820, 164, 610, 1160, 700]])],
    [114.8, M1([114.8, [330, 660, 930, 160, 668, 1150, 760]], [117.4, [320, 690, 910, 160, 680, 1150, 740]], [119.4, [250, 730, 860, 154, 676, 1176, 760]], [122.2, [226, 706, 900, 150, 690, 1180, 780]], [124, [214, 712, 890, 150, 696, 1180, 780]])],
    [124, M1([124, [240, 700, 940, 152, 706, 1180, 860]], [126.8, [206, 706, 962, 150, 712, 1176, 900]], [128.6, [196, 704, 980, 150, 706, 1170, 900]], [130.6, [260, 740, 820, 150, 690, 1180, 760]])],
    [130.6, M1([130.6, [120, 60, 540, 150, 330, 1180, 740]], [134, [130, 66, 550, 150, 330, 1180, 780]], [135.2, [136, 80, 556, 150, 340, 1180, 800]]), 180],
    [135.2, M1([135.2, [60, 620, 860, 134, 590, 1180, 740]], [137.4, [50, 540, 860, 116, 490, 1180, 760]], [138.3, [50, 520, 880, 106, 474, 1180, 780]])],
    [138.3, M1([138.3, [66, 470, 1000, 114, 462, 1176, 780]], [141.5, [84, 476, 988, 118, 464, 1176, 840]])],
    [141.5, M1([141.5, [120, 440, 690, 160, 480, 1180, 760]], [143.4, [140, 450, 620, 180, 490, 1180, 760]], [145.4, [130, 430, 640, 180, 420, 1180, 740]])],
    [145.4, M1([145.4, [-350, 66, -80, 40, 70, 330, 640]], [148, [-330, 60, -60, 50, 84, 330, 660]]), 240],
    [148, M1([148, [20, 452, 930, 72, 424, 1180, 780]], [150.3, [34, 442, 950, 76, 420, 1180, 820]])],
    [150.3, M1([150.3, [150, 470, 800, 150, 470, 1180, 760]], [151.8, [170, 470, 800, 176, 460, 1180, 760]])],
    [151.8, M1([151.8, [280, 452, 930, 228, 424, 1180, 780]], [154.2, [264, 442, 950, 224, 420, 1180, 820]])],
    [154.2, M1([154.2, [60, 50, 500, 150, 290, 1180, 960]], [158.4, [150, 60, 430, 150, 300, 1180, 980]]), 60],
    [158.4, M1([158.4, [150, 60, 430, 150, 300, 1180, 980]], [161, [130, 80, 500, 150, 230, 1180, 960]], [163.4, [120, 90, 520, 150, 210, 1180, 1000]]), 120],
    [163.4, null], [166.9, M1([166.9, [120, 56, 690, 166, 78, 850, 800]], [SIGH + 1.5, [130, 54, 710, 168, 74, 850, 840]]), 200],
    [SIGH + 1.7, M1([SIGH + 1.7, [40, 90, 600, 160, 190, 1180, 760]], [BACK + 1.6, [30, 150, 640, 160, 220, 1180, 760]], [173, [50, 330, 880, 176, 342, 1150, 860]], [END, [56, 346, 900, 176, 344, 1150, 900]])]
  ];
  // Close behind the speck as it comes down, until it is on the nose.
  function speckCam(T) { const s = speckAt(T), n = noseAt(T), u = rise(T, 165.2, 166.4), a = mid(s, n, 0.3 + 0.5 * u); return [lerp(s[0] - 22, n[0] - 20, u), lerp(s[1] + 8, n[1] + 4, u), lerp(s[2] - 78, n[2] - 92, u), a[0], a[1], a[2], lerp(700, 860, u)]; }
  function shotAt(T, X, Y) {
    let s = SHOTS[0]; for (const q of SHOTS) if (T >= q[0]) s = q; const v = s[1] ? s[1](T) : speckCam(T), tall = Y >= X, th = 7 * thud(T, CAP, 0.8) + 9 * thud(T, 123.3, 0.7) + 5 * (thud(T, LOCKS.R[0], 0.5) + thud(T, LOCKS.L[0], 0.5) + thud(T, KNEEL + 2.2, 0.6) + thud(T, 137.4, 0.4));
    const P = aim([v[0], v[1] + th, v[2]], [v[3], v[4] + th, v[5]], 0, { f: v[6] * (tall ? 1 : 0.8), near: 6 }); P.sy = tall ? s[2] || 0 : 0; return P;
  }

  // ---- One frame. ----
  const sootU = T => T < 38 ? 0.4 : T < 50 ? 0.55 : T < 84.3 ? lerp(0.45, 0.06, rise(T, 60, 76)) : T < CAP ? lerp(0.1, 1, rise(T, 84.3, 86.6)) * (1 - 0.35 * rise(T, 91, 93)) : 0.6 * (1 - rise(T, CAP, 123.5));
  function frameAt(b, c0, T, X, Y) {
    const c = b, P = shotAt(T, X, Y), sh = P.sy; seen = { x0: -X - 4, y0: -Y - 4 - sh, x1: X + 4, y1: Y + 4 - sh, px: max(0.5, c.canvas.width / (2 * X)) }; c.save(); c.translate(0, sh);
    if (T < 4.9) lock(c, P, T, X, Y); else if (T < OUT) inside(c, P, T, X, Y); else outside(c, P, T, X, Y); c.restore();
  }
  function outside(c, P, T, X, Y) {
    const B = beams(worldL(T), P.pos), out = [], h = heroAt(T); sky(c, P, T); ground(c, P, T); let behind = 0, line1 = 0; things(out, c, P, T, B); plume(out, c, P, T); for (const k in KIN) { const n0 = out.length; kinOut(out, c, P, k, T, B, kinAt(k, T)); if (T >= 62.4 && T < 69.6 && k === 'bus' || T >= 72.2 && T < 77.4 && k === 'rv') { let d0 = 1e9; for (let i = n0; i < out.length; i++) d0 = min(d0, out[i].d); behind = max(0, away(P, h.at) + 75 - d0); line1 = k === 'bus' ? 290 : 460; for (let i = n0; i < out.length; i++) out[i].d += behind; } } // the little one passes in front of these two
    grass(out, c, P, T, line1, behind);
    const bare = T > 130.6, J = bare ? JNOW(T) : rigM().solve(placeR(), {}), dS = away(P, [S[0], min(P.pos[1], 560), S[2]]); shellOut(out, c, P, T, B); gangOut(out, c, P, T, B, J);
    if (bare) { out.push({ d: dS, draw: () => { paint([...robotFaces(c, P, J, T, B), ...trimsOn(c, P, T, B, J)]); visor(c, P, T, J); } }); trims(out, c, P, T, B, J, h); } else { put(out, c, P, wingM(), { at: S }, B, { look: robotSkin(T, 1), from: [S[0], P.pos[1], S[2] + 20] }); if (T > 108.6) put(out, c, P, peekM(), { at: S }, B, { from: [S[0], P.pos[1], S[2]] }); }
    chimOut(out, c, P, chimAt(T), T, B, T < 141.8 ? 20 : 30); lidOut(out, c, P, T, B, h);
    const onIt = T > 137.4 && T < 163 || T > 170.9; const k0 = out.length; heroOut(out, c, P, h, T, B); if (onIt || T > 119.9 && T <= 137.4) for (let i = k0; i < out.length; i++) out[i].d = min(out[i].d, dS - 60);
    suds(out, c, P, T, h); out.sort((a, z) => z.d - a.d); for (const q of out) q.draw();
    if (bare) clunks(c, P, T, J); airs(c, P, T, h); speck(c, P, T); rings(c, P, T); rain(c, P, T, X, Y); flakes(c, T, X, Y + abs(P.sy), sootU(T), round((LITE ? 34 : 50) + 80 * hold(T, 84.4, 87, 92, 95)));
  }
  const WORLD = [heapM, crownM, trunkM, pipesM, millM, vaneM, ...Object.keys(JM).map(k => () => named(k)), TUFTS, discsAt, whites, heroM, hWheel, capM, lidM, barsM, kinM, kinW, plankM, railM, wingM, peekM, shellM, chimM, rigM, rigG, RBASE, REACHED, reached];
  // ---- The page. A frame that throws is skipped, not the act; the canvases keep their scale. ----
  function play(stage, ms, t0, rate, frame, end) {
    let told = false; return stage.shoot(ms, (b, c, t) => { const T = t0 + t * rate; b.save(); c.save(); try { frame(b, c, T); } catch (e) { for (const x of [b, c]) { for (let i = 0; i < 64; i++) x.restore(); x.save(); } if (!told) { told = true; root.console?.warn?.('Go-onger: skipped a frame', T.toFixed(2), e); } return; } b.restore(); c.restore(); root.SentaiKeyTurnKit.canvas.cover(T > 1.1 && T < END - 1.6); }, end);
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
  const FIRST = [keyArt, keyMesh, ...INSIDE];
  const READY = [...FIRST, ...WORLD];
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
    await play(st, (END - ACT3) * 1000, ACT3, 1, (b, c, T) => { if (first) { first = false; release(); } prepare(); frameAt(b, c, T, X, Y); veil(b, c, T, X, Y); }).finished;
  }
  const flight = { duration: (ACT3 - ACT2) * 1000, wake: false, trail, land: arrive };
  themes['go-onger'] = {
    models: LITE ? 'light' : 'full',
    bench: { covers: true, moments: [3, 9, 15, 21, 27, 31, 36, 42, 47, 54, 60, 67, 74, 80, 86, 93, 100, 108, 114, 120, 128, 134, 140, 146, 152, 158, 164, 169], ready: () => { while (done1 < READY.length) make(); } },
    get charge() { return reduced() ? undefined : charge; },
    get flight() { return reduced() ? undefined : flight; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
