// ToQger — The Last Stop
// From outside it is a tin wind-up train on a dark bedroom floor, going round in circles while rulers, dominoes and blocks
// slide together into track just ahead of its wheels. Through its windows the trip is real: five wooden passengers who can't
// remember home, and towns the dark has emptied that come back as they are looked at. When a black train steals the rails,
// ours gives up its own roof and walls as track. The part, the two knuckle plates, rides on the ends of the train.
// One clock T runs through the three acts (0 to 238 s). The train is at one scale all through: a car is 72 long, and the
// robot, 535 tall, is to it what a person is to a toy.
(function (root) {
  'use strict';
  const { themes, pageLayer, svgEl, lerp, clamp, mix: tint } = root.SentaiKeyTurnKit;
  const { tau, phase, rise, gate, noise, line, poly, disc, fade, glow, theatre, ease, frac, rgba, light, deep, space, model } = root.SentaiKeyTurnKit.canvas;
  const { aim, depthKey, clipNear, area } = space;
  const { mats, lamps, lathe, ball, tube, plate, join, move, faces, paint, spill, puff, billow, robotRig, robotLook, turn, beams, shine, fillLit, css, vec, drawing, texture, block } = model;
  const { sin, cos, PI, min, max, floor, ceil, hypot, abs, pow, round, sqrt, exp, atan2 } = Math;
  const { add, sub, dot, cross, norm, mix: mid, app, mul } = vec;
  const white = '#ffffff', black = '#000000', sides = [-1, 1], UP = [0, 1, 0];
  const lazy = f => { let v; return () => v ||= f(); };
  const RAIN = ['#2f78d8', '#f5c62c', '#dc3a30', '#2c9a50', '#f084b4'], GREEN = '#1f7a44', GOLD = '#f4d35e', WOOD = '#d9a868', CREAM = '#f3e4c4';
  const bump = (t, a, w) => { const u = (t - a) / w; return u > 0 && u < 1 ? sin(u * PI) : 0; };

  // ---- When things happen. ----
  const ACT2 = 58, ACT3 = 160, END = 238;
  const KEYON = 4.4, WIND = [6, 10.4], GO = 11.8, ARRIVE = 41, LEAVE = 47.6, THROUGH = [51.6, 56.2];
  const STOP1 = [75, 85], STOP2 = [104, 111.5], VILLAGE = 119.5, RIVAL = [127.5, 139], EDGE = 139, YES = 143.4, OPEN = 150;
  const LAND = 167, SPENT = 182.6, KNEEL = [186.2, 191], GRAB = [191.5, 198.4], LOCK = [199, 200.4], PUSH = [203, 206.6], HOMECOME = 206.9, MEND = [208, 213.4], BACK = [214.2, 217.2], LETGO = 218.6, STAND = [230.4, 233.8], FIT = [231, 236.4];

  // How far the train has come, from its speed at a few moments, and when it reached a place.
  function journey(keys, from, to, s0 = 0) {
    const dt = 0.05, n = ceil((to - from) / dt), S = new Float64Array(n + 1), v = t => { let i = 0; while (i < keys.length - 2 && t > keys[i + 1][0]) i++; return lerp(keys[i][1], keys[i + 1][1], ease(phase(t, keys[i][0], keys[i + 1][0]))); };
    S[0] = s0; for (let i = 0; i < n; i++) S[i + 1] = S[i] + dt * v(from + (i + 0.5) * dt);
    const at = t => { const u = clamp((t - from) / dt, 0, n), i = min(n - 1, floor(u)); return lerp(S[i], S[i + 1], u - i); };
    const when = s => { if (s <= S[0]) return from; if (s > S[n]) return 1e6; let a = 0, b = n; while (b - a > 1) { const m = (a + b) >> 1; if (S[m] < s) a = m; else b = m; } return from + dt * (a + (s - S[a]) / (S[b] - S[a] || 1)); };
    return { at, when, v, end: S[n] };
  }
  const inRoom = journey([[GO, 0], [13.6, 70], [18, 150], [25, 215], [34, 215], [37, 150], [ARRIVE, 0], [LEAVE, 0], [50.5, 62], [58, 112]], GO, 60, 0);
  const onWay = journey([[LEAVE, 0], [50.5, 62], [58, 112], [64, 160], [69, 165], [STOP1[0], 0], [STOP1[1], 0], [89, 130], [93, 185], [98, 180], [STOP2[0], 0], [STOP2[1], 0], [115, 150], [119, 200], [124, 190], [128, 150], [134, 140], [EDGE, 0], [145, 0], [148, 46], [153, 110], [160, 128], [167, 120], [173, 74], [178, 34], [SPENT, 0], [SPENT + 0.1, 0]], LEAVE, SPENT + 0.2, 0);

  // A way through the world: curvature by distance, summed up into places and headings every 4 units. It is pinned so that
  // at distance s0 it stands at p0 and looks along yaw0.
  function way(from, to, bend, s0, p0, yaw0, high = () => 0) {
    const h = 4, n = ceil((to - from) / h), Q = [[0, 0, 0]];
    for (let i = 0; i < n; i++) { const [x, z, a] = Q[i], b = a + h * bend(from + (i + 0.5) * h), m = (a + b) / 2; Q.push([x + h * sin(m), z + h * cos(m), b]); }
    const raw = s => { const u = clamp((s - from) / h, 0, n), i = min(n - 1, floor(u)), f = u - i, a = Q[i], b = Q[i + 1]; return [lerp(a[0], b[0], f), lerp(a[1], b[1], f), lerp(a[2], b[2], f)]; };
    const [ox, oz, oa] = raw(s0), d = yaw0 - oa, C = cos(d), S = sin(d);
    const at = s => { const over = s < from ? s - from : s > to ? s - to : 0, [x, z, a] = raw(s), X = x - ox + sin(a) * over, Z = z - oz + cos(a) * over; return { p: [p0[0] + X * C + Z * S, p0[1] + high(s), p0[2] - X * S + Z * C], yaw: a + d }; };
    return { at, frame: (s, half = 0) => { if (!half) { const q = at(s); return { at: q.p, R: turn(0, q.yaw, 0), yaw: q.yaw, s }; } const a = at(s + half).p, b = at(s - half).p, y = atan2(a[0] - b[0], a[2] - b[2]); return { at: mid(a, b, 0.5), R: turn(0, y, 0), yaw: y, s }; } };
  }
  const W = (F, v) => add(F.at, app(F.R, v), F.k || 1), D = (F, v) => app(F.R, v);
  const inv = (F, p) => { const d = sub(p, F.at), R = F.R; return [R[0] * d[0] + R[3] * d[1] + R[6] * d[2], R[1] * d[0] + R[4] * d[1] + R[7] * d[2], R[2] * d[0] + R[5] * d[1] + R[8] * d[2]]; };

  // The bedroom: four and a bit laps, each wider, then straight to the platform and on toward the dark under the bed.
  const SR = s => inRoom.at(s), RSTOP = inRoom.at(ARRIVE), LAPS = RSTOP - 420;
  const roomWay = way(-400, RSTOP + 1600, s => -(s < LAPS ? 1 / sqrt(84 * 84 + 48 / PI * max(0, s + 240)) : 0) * (1 - rise(s, LAPS - 160, LAPS)) , RSTOP, [0, 0, 0], 0);
  // The ride. It ends in front of the robot, heading along +x at z = -NEAR, and then goes once round it and the town.
  const SEND = onWay.at(SPENT), NEAR = 176, RING = 400, S1 = onWay.at(STOP1[0]), S2 = onWay.at(STOP2[0]), S3 = onWay.at(VILLAGE), SEDGE = onWay.at(EDGE) + 34, SLAND = onWay.at(LAND), LAKE = [onWay.at(89.5), S2 - 500], SNOW = [S2 + 480, onWay.at(125.6)], SDARK = onWay.at(126.5);
  const SHORT = 62, STOPX = 80; // the front of the train when the spring gives out, and once the robot has pushed it in
  const JOIN = SEND + SHORT - 176; // where the way home runs into the circle
  const wig = (s, a, b, k) => k * sin(phase(s, a, b) * PI) ** 2;
  const rideWay = way(-1200, SEND + SHORT + 900 + tau * RING, s => s > JOIN ? -1 / RING : wig(s, 700, S1 - 420, 0.0011) - wig(s, S1 + 260, LAKE[0] + 500, 0.0012) + wig(s, S2 + 300, S3 - 300, 0.0012) - wig(s, S3 + 260, SDARK + 200, 0.0011) - wig(s, SEDGE + 500, SLAND + 100, 0.0009) + wig(s, JOIN - 420, JOIN + 60, 0.0042), JOIN + 104, [0, 0, -NEAR], PI / 2);
  const ROUND = JOIN, LAP = tau * RING;

  // ---- Light from a box's faces. A box is { at, h: [half sizes], R, m (a material or a colour), ms: {face: material}, d:
  // {face: a detail painter} } in a frame { at, R }. Faces: 0 front (-z), 1 back, 2 left (-x), 3 right, 4 top, 5 bottom. ----
  const inks = new Map(), M_ = (col, kind = 'paint') => { const k = col + kind; let m = inks.get(k); if (!m) inks.set(k, m = mats[kind](col)); return m; }, matOf = m => typeof m === 'string' ? M_(m, 'plastic') : m;
  const NS = [[0, 0, -1], [0, 0, 1], [-1, 0, 0], [1, 0, 0], [0, 1, 0], [0, -1, 0]], CO = [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]], FS = [[0, 1, 2, 3], [5, 4, 7, 6], [4, 0, 3, 7], [1, 5, 6, 2], [3, 2, 6, 7], [4, 5, 1, 0]];
  // A shape cut at the near plane, with the world point under each corner, so its light does not jump when it is cut.
  function cutNear(pts, v, near) { const out = []; for (let i = 0; i < v.length; i++) { const j = (i + 1) % v.length, a = v[i], b = v[j], ia = a[2] > near, ib = b[2] > near; if (ia) out.push([a, pts[i]]); if (ia !== ib) { const u = (near + 0.01 - a[2]) / (b[2] - a[2]); out.push([mid(a, b, u), mid(pts[i], pts[j], u)]); } } return out; }
  function box(c, P, F, b, B, o = {}) {
    const R = b.R ? mul(F.R, b.R) : F.R, s = F.k || 1, at = b.at ? add(F.at, app(F.R, b.at), s) : F.at, h = b.h, e = sub(P.pos, at), el = [(R[0] * e[0] + R[3] * e[1] + R[6] * e[2]) / s, (R[1] * e[0] + R[4] * e[1] + R[7] * e[2]) / s, (R[2] * e[0] + R[5] * e[1] + R[8] * e[2]) / s];
    let V, Q; const seen = [];
    for (let f = 0; f < 6; f++) { const ax = f < 2 ? 2 : f < 4 ? 0 : 1, sg = f === 1 || f === 3 || f === 4 ? 1 : -1; if (el[ax] * sg > h[ax] + 1e-4) seen.push(f); }
    if (!seen.length) return;
    V = CO.map(q => add(at, app(R, [q[0] * h[0], q[1] * h[1], q[2] * h[2]]), s)); Q = V.map(P.view);
    if (Q.every(q => q[2] <= P.near)) return;
    for (const f of seen) {
      const id = FS[f], m = matOf(b.ms?.[f] || b.m); if (!m || b.ms?.[f] === null) continue; const vs = id.map(i => Q[i]), whole = vs.every(v => v[2] > P.near), cutp = whole ? null : cutNear(id.map(i => V[i]), vs, P.near), q = (whole ? vs : cutp.map(k => k[0])).map(P.screen); if (q.length < 3) continue;
      const A = abs(area(q)); if (A < 3) continue; const n = app(R, NS[f]), a = (o.a ?? 1) * (m.alpha ?? 1);
      if (A > 1600) fillLit(c, q, (whole ? id.map(i => V[i]) : cutp.map(k => k[1])).map(p => shine(m, n, p, B)), a); else { const g = id.reduce((u, i) => add(u, V[i], 0.25), [0, 0, 0]); poly(c, q, css(shine(m, n, g, B), a), A < 900 && a >= 1 ? css(shine(m, n, g, B)) : null, 0.7); }
      if (whole && A > 260 && b.edge !== false && a > 0.9) { const k = [id[3], id[2]].map(i => P.screen(Q[i])); line(c, k, 'rgba(255,255,255,' + min(0.34, 0.1 + A / 60000) + ')', clamp(A / 9000, 0.7, 2.6)); }
      const d = b.d?.[f]; if (d && whole && A > (d.least || 220)) { const g = shine(M_(white, 'matte'), n, at, B), lum = clamp((g[0] + g[1] + g[2]) / 2.7, 0.1, 1.15); d(c, (u, v) => P.screen(mid(mid(vs[0], vs[1], u), mid(vs[3], vs[2], u), v)), { px: sqrt(A), lum, ink: (col, al = 1) => rgba(deep(col, 1 - min(1, lum)), al) }); }
    }
  }
  const boxAt = (F, b) => b.at ? add(F.at, app(F.R, b.at), F.k || 1) : F.at;
  const boxItem = (items, c, P, F, b, B, bias = 0, o) => items.push({ d: depthKey(P, boxAt(F, b)) - bias, draw: () => box(c, P, F, b, B, o) });
  // A flat lit shape in the world, seen from the side its normal points to (or from both).
  function slate(c, P, pts, n, m, B, { two = false, edge, w, a = 1, d } = {}) {
    if (!two && dot(n, sub(P.pos, pts[0])) <= 0) return; const v = pts.map(P.view), whole = v.every(q => q[2] > P.near), cutp = whole ? null : cutNear(pts, v, P.near), q = (whole ? v : cutp.map(k => k[0])).map(P.screen); if (q.length < 3) return; const A = abs(area(q)); if (A < 2) return; m = matOf(m);
    if (A > 1600) fillLit(c, q, (whole ? pts : cutp.map(k => k[1])).map(p => shine(m, n, p, B)), a); else poly(c, q, css(shine(m, n, mid(pts[0], pts[pts.length >> 1], 0.5), B), a), edge, w); if (edge && A > 1600) line(c, [...q, q[0]], edge, w || 1);
    if (d && whole && A > 300 && pts.length === 4) d(c, (x, y) => P.screen(mid(mid(v[0], v[1], x), mid(v[3], v[2], x), y)), { px: sqrt(A) });
  }
  // Paint on a face in flat 100 by 100 units, y down, as if it lay on the surface.
  function decal(c, at, fn) { const a = at(0, 1), b = at(1, 1), d = at(0, 0); c.save(); c.transform((b[0] - a[0]) / 100, (b[1] - a[1]) / 100, (d[0] - a[0]) / 100, (d[1] - a[1]) / 100, a[0], a[1]); fn(c); c.restore(); }
  const mark = (c, at, pts, col) => poly(c, pts.map(p => at(...p)), col);
  const lamp = (c, P, p, r, col, a) => { const q = a > 0 && P.proj(p); if (q) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, q[0], q[1], r * P.f / q[2], col, a); c.restore(); } };

  // ---- Track. A piece is 24 long; what it is made of changes along the way. It lies loose beside the line, and slides,
  // hops and clicks into place a moment before the wheels need it. ----
  const PIECE = 24, KINDS = {
    xylo: j => [-8, 0, 8].map((z, i) => ({ at: [0, -2.7, z], h: [18.5 - 0.9 * ((j * 3 + i) % 5), 0.8, 3.3], m: M_(RAIN[(j * 3 + i + 5000) % 5]), d: { 4: PINS } })),
    domino: j => [-6, 6].map((z, i) => ({ at: [0, -2.8, z], h: [18, 0.9, 5.2], m: M_('#f1e7cf', 'plastic'), d: { 4: PIPS(j * 2 + i) } })),
    ruler: j => [-6, 6].map((z, i) => ({ at: [(noise(j + i) - 0.5) * 3, -2.7, z], h: [20.5, 0.6, 4.4], m: M_(i ? '#e8bd4e' : '#e3b244', 'plastic'), d: { 4: TICKS } })),
    cubes: j => [-6, 6].flatMap((z, k) => [-12, 0, 12].map((x, i) => ({ at: [x, -3.5, z], h: [5.7, 1.5, 5.5], m: M_(RAIN[(j * 2 + i + k * 2 + 5000) % 5], 'plastic') }))),
    stick: j => [-8.5, -2.8, 2.8, 8.5].map((z, i) => ({ at: [(noise(j * 4 + i) - 0.5) * 4, -2.6, z], h: [19.5, 0.5, 2.2], m: M_(i % 2 ? '#e9cf9f' : '#e2c48e', 'plastic') }))
  };
  const PINS = (c, at, o) => { for (const u of [0.08, 0.92]) { const p = at(u, 0.5), r = max(0.8, o.px * 0.025); disc(c, p[0], p[1], r, 'rgba(30,24,30,.55)'); disc(c, p[0] - r * 0.25, p[1] - r * 0.3, r * 0.6, o.ink('#e8ecf0')); } };
  const PIP = [[], [[50, 50]], [[26, 26], [74, 74]], [[26, 26], [50, 50], [74, 74]], [[26, 26], [74, 26], [26, 74], [74, 74]], [[26, 26], [74, 26], [26, 74], [74, 74], [50, 50]], [[26, 22], [74, 22], [26, 50], [74, 50], [26, 78], [74, 78]]];
  const PIPS = j => (c, at) => decal(c, at, g => { g.fillStyle = '#231c22'; g.fillRect(49.2, 8, 1.6, 84); [0, 1].forEach(s => { for (const [x, y] of PIP[1 + floor(noise(j * 2 + s) * 6)]) { g.beginPath(); g.ellipse(s * 50 + x / 2, y, 3.4, 11, 0, 0, tau); g.fill(); } }); });
  const TICKS = (c, at) => { c.beginPath(); for (let i = 1; i < 20; i++) { const u = i / 20, a = at(u, 1), b = at(u, i % 5 ? 0.72 : 0.45); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); } c.strokeStyle = 'rgba(60,36,14,.75)'; c.lineWidth = 0.9; c.stroke(); };
  const STEEL = mats.metal('#cfd6dc', { metal: 0.5 }), RAILS = sides.map(x => ({ at: [x * 12.5, -0.9, 0], h: [1.15, 0.95, 12], m: STEEL, edge: true }));
  const kindOf = j => ['xylo', 'domino', 'cubes', 'ruler', 'xylo', 'stick', 'cubes', 'domino'][floor(((j % 72) + 72) % 72 / 9)];
  // A line of track on a way: pieces from..to, each with the moment it starts to move.
  function lineOf(wayOf, trip, from, to, first = () => -99, kind = kindOf, ahead = [1.15, 96]) {
    const out = []; for (let j = from; j < to; j++) { const s = (j + 0.5) * PIECE, F = wayOf.frame(s), n = [noise(j * 3.1 + 1), noise(j * 5.7 + 2), noise(j * 7.3 + 3), noise(j * 2.9 + 4)], sd = n[0] > 0.5 ? 1 : -1; out.push({ j, s, F, t: first(j, s) ?? min(trip.when(s) - ahead[0], trip.when(s - ahead[1])), n, boxes: lazy(() => KINDS[kind(j)](j)), from: [sd * (44 + 90 * n[1]), 1 + 2 * n[2], -20 + 120 * n[3]], spin: [(n[1] - 0.5) * 2.4, (n[2] - 0.5) * 5, (n[3] - 0.5) * 3] }); } return out;
  }
  const FLY = 0.85;
  function flown(q, u) { // where a loose piece is on its way in: a hop and a last little drop
    const e = ease(min(1, u / 0.82)), z = u > 0.82 ? (1 - (u - 0.82) / 0.18) : 1, p = q.from; return { at: W(q.F, [p[0] * (1 - e), p[1] * (1 - e) + (q.hop || 34) * sin(PI * min(1, u / 0.82)) * (0.6 + 0.6 * q.n[2]) + 5 * z * e, p[2] * (1 - e)]), R: mul(q.F.R, turn(q.spin[0] * (1 - e), q.spin[1] * (1 - e), q.spin[2] * (1 - e))) };
  }
  function track(c, P, items, list, T, B, near, far, o = {}) {
    const show = []; for (const q of list) { const u = (T - q.t) / FLY; if (u <= 0 && !o.loose) continue; const v = P.view(q.F.at); if (v[2] < -40 || v[2] > far || abs(v[0]) > max(0, v[2]) * near + 260) continue; if (u < 1 || q.gone > 0) { if (u > 0 || o.loose) { const G = q.move ? q.move(T) : flown(q, max(0, u)); if (G && hypot(...sub(G.at, P.pos)) > 46) items.push({ d: depthKey(P, G.at) - 6, draw: () => { for (const b of q.boxes()) box(c, P, G, b, B); for (const b of RAILS) box(c, P, G, b, B); } }); } } else show.push([v[2], q, u]); }
    show.sort((a, b) => b[0] - a[0]);
    for (const [z, q, u] of show) { const px = PIECE * P.f / max(30, z);
      if (px > 26) { for (const b of q.boxes()) box(c, P, q.F, b, B); }
      else for (const b of q.boxes()) { const y = b.at[1] + b.h[1], pts = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(k => W(q.F, [b.at[0] + k[0] * b.h[0], y, b.at[2] + k[1] * b.h[2]])); slate(c, P, pts, UP, b.m, B); }
      if (u < 1.9) { const g = (1.9 - u) / 0.9; for (const k of sides) lamp(c, P, W(q.F, [k * 13, 1, 0]), 15, '#ffe9b0', 0.4 * g); } }
    for (const [z, q] of show) { const px = PIECE * P.f / max(30, z); if (px > 40) for (const b of RAILS) box(c, P, q.F, b, B); else for (const x of sides) { const k = shine(STEEL, UP, W(q.F, [x * 12.5, 0, 0]), B); space.seg(c, P, W(q.F, [x * 12.5, 0, -12]), W(q.F, [x * 12.5, 0, 12]), css(k), max(0.7, 2.3 * P.f / max(30, z))); } }
  }

  // ---- The train. A car is a list of panels, and the same panels are what it gives up as track. x right, y up, z forward,
  // y = 0 on top of the rails. ----
  const HW = 19, HL = 36, STEP = 78, WINS = [15.4, 38.6];
  const TIN = mats.paint(GREEN, { spec: 0.7 }), TRIM = mats.metal(GOLD, { metal: 0.45 }), INNER = mats.plastic('#d8ad72', { spec: 0.1, wrap: 0.3 }), PALE = mats.plastic(CREAM, { spec: 0.12, wrap: 0.3 }), DARK = mats.plastic('#23262c'), BRASS = mats.metal('#d9a93c', { metal: 0.6 }), PLUSH = mats.cloth('#9c2f38'), FLOORM = mats.plastic('#8a5a34', { spec: 0.16, wrap: 0.25 });
  const STRIPE = (c, at) => { mark(c, at, [[0, 0.62], [1, 0.62], [1, 0.76], [0, 0.76]], 'rgba(244,211,94,.95)'); mark(c, at, [[0, 0.1], [1, 0.1], [1, 0.15], [0, 0.15]], 'rgba(244,211,94,.7)'); };
  const BOARDS = n => (c, at, o) => { for (let i = 1; i < n; i++) { const a = at(i / n, 0), b = at(i / n, 1); line(c, [a, b], 'rgba(50,24,8,.42)', max(0.7, o.px * 0.004)); } };
  const LONGB = n => (c, at, o) => { for (let i = 1; i < n; i++) line(c, [at(0, i / n), at(1, i / n)], 'rgba(50,24,8,.4)', max(0.7, o.px * 0.003)); };
  const CEIL = (c, at, o) => { for (const v of [0.5]) line(c, [at(0.01, v), at(0.99, v)], 'rgba(70,40,20,.28)', max(0.7, o.px * 0.003)); for (let i = 1; i < 8; i++) line(c, [at(i / 8, 0.02), at(i / 8, 0.98)], 'rgba(70,40,20,.22)', max(0.7, o.px * 0.003)); };
  const pace = { v: 0 }, DASH = (c, at, o) => { for (const [a, b] of [[0.04, 0.3], [0.7, 0.96]]) { const q = [[a, 0.14], [b, 0.14], [b, 0.86], [a, 0.86]].map(p => at(...p)); poly(c, q, 'rgba(90,46,18,.2)', 'rgba(60,30,12,.5)', max(0.8, o.px * 0.004)); } decal(c, (u, v) => at(0.4 + u * 0.2, v), g => { const r = 40, d = (x, y, q, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, q, 0, tau); g.fill(); }; d(50, 50, r + 6, '#8a6420'); d(50, 50, r + 2, '#e8c050'); d(50, 50, r - 3, '#fbf3dc'); g.strokeStyle = '#3a2a20'; g.lineWidth = 2.4; for (let i = 0; i <= 8; i++) { const a = PI * (0.8 + 1.4 * i / 8); g.beginPath(); g.moveTo(50 + cos(a) * 34, 50 + sin(a) * 34); g.lineTo(50 + cos(a) * 28, 50 + sin(a) * 28); g.stroke(); } const a = PI * (0.8 + 1.4 * min(1, pace.v / 220)); g.strokeStyle = '#d23a30'; g.lineWidth = 4; g.beginPath(); g.moveTo(50 - cos(a) * 8, 50 - sin(a) * 8); g.lineTo(50 + cos(a) * 29, 50 + sin(a) * 29); g.stroke(); d(50, 50, 5, '#3a2a20'); }); };
  const PANELS = (() => {
    const out = [], put = (side, at, h, m, more = {}) => out.push({ side, at, h, m, i: out.length, ...more });
    put('B', [0, 9.4, 0], [HW, 0.8, HL], DARK, { ms: { 4: FLOORM }, d: { 4: BOARDS(9) }, keep: true });
    RAIN.forEach((col, k) => { const a = (k - 2) / 2; put('T', [a * 16.6, 49.4 - 5.6 * a * a, 0], [4.5, 0.6, HL + 1.5], M_(col), { R: turn(0, 0, -a * 0.62), ms: { 5: mats.plastic(tint(col, '#f2dfb8', 0.62), { spec: 0.1, wrap: 0.35 }) }, roof: k, d: { 5: CEIL } }); });
    for (const x of sides) { const s = x < 0 ? 'L' : 'R', inn = x < 0 ? 3 : 2, outn = x < 0 ? 2 : 3;
      put(s, [x * 18.6, 41, 0], [0.8, 2.4, HL], TIN, { ms: { [inn]: PALE }, d: { [outn]: STRIPE } });
      for (const z of [-18, 18]) put(s, [x * 18.6, 12.7, z], [0.8, 2.7, 18], TIN, { ms: { [inn]: INNER }, d: { [outn]: STRIPE, [inn]: BOARDS(6) } });
      for (const z of [-34.6, -11.6, 11.6, 34.6]) put(s, [x * 18.6, 27, z], [0.8, 11.7, 1], TIN, { ms: { [inn]: PALE }, keep: z > 30 }); }
    for (const z of [-1, 1]) { const s = z < 0 ? 'K' : 'F', inn = z < 0 ? 1 : 0;
      put(s, [0, 12.7, z * 35.6], [17.8, 3.4, 0.8], TIN, { ms: { [inn]: INNER }, keep: z > 0, d: z > 0 ? { 0: DASH } : {} }); put(s, [0, 45, z * 35.6], [12, 3.2, 0.8], TIN, { ms: { [inn]: PALE } }); put(s, [0, 41, z * 35.7], [17.8, 2.4, 0.8], TIN, { ms: { [inn]: PALE } }); }
    return out;
  })();
  const wheel = lazy(() => join(move(lathe([[0, -1.4], [3.6, -1.4], [4.6, -1], [4.6, 1], [5.4, 1.3], [5.4, 2], [0, 2]], 14, BRASS), { turn: [0, 0, PI / 2] }), ...[0, 1, 2, 3].map(i => move(block(1, 6.6, 0.8, DARK, { bevel: 0.1, y: -3.3 }), { at: [-1.6, 0, 0], turn: [i * PI / 4, 0, 0] }))));
  const headlamp = lazy(() => move(lathe([[0, 0], [3.4, 0], [4, 1], [4, 2.4], [3.2, 3], [2.7, 2.6]], 16, TRIM), { turn: [PI / 2, 0, 0] }));
  const gear = lazy(() => { const pts = []; for (let i = 0; i < 24; i++) { const a = i * tau / 24, r = i % 4 < 2 ? 9 : 7.2; pts.push([cos(a) * r, sin(a) * r]); } return join(plate(pts, 1.8, BRASS, { bevel: 0.3, fan: true }), move(lathe([[0, -1], [2, -1], [2, 3], [0, 3]], 10, DARK), { turn: [PI / 2, 0, 0] })); });
  // The clockwork in the middle car. It shows once the car is open; the key stands on it all along.
  const KEYW = 33, KEYCAR = [0, 50.2, 0], keyPic = lazy(() => drawing(root.SentaiKeys.renderKey('toqger', 'after'), 480, 1090));
  function windKey(c, P, F, a, sink, dim = 1) { // it stands on the roof with its bow up, as thick as a real one, and turns
    const H = KEYW * 545 / 240, y0 = KEYCAR[1] - H * 0.33 + (1 - sink) * 11, cut = 0.67, ca = cos(a), sa = sin(a), p = (u, v, w) => W(F, [KEYCAR[0] + (u - 0.5) * KEYW * ca + w * sa, y0 + (1 - v) * H, KEYCAR[2] - (u - 0.5) * KEYW * sa + w * ca]);
    const e = inv(F, P.pos), fr = (e[0] - KEYCAR[0]) * sa + (e[2] - KEYCAR[2]) * ca > 0 ? 1 : -1, pic = keyPic(), v1 = cut + (1 - sink) * 0.16;
    for (let i = 0; i <= 6; i++) { const w = lerp(-1.3, 1.3, i / 6) * fr, q = [p(0, 0, w), p(1, 0, w), p(1, 1, w), p(0, 1, w)].map(P.proj); if (q.some(z => !z)) return; const A = area(q); if (abs(A) < 8) continue; const g = A > 0 ? q : [q[1], q[0], q[3], q[2]];
      c.save(); c.transform((g[1][0] - g[0][0]) / 480, (g[1][1] - g[0][1]) / 480, (g[3][0] - g[0][0]) / 1090, (g[3][1] - g[0][1]) / 1090, g[0][0], g[0][1]); if (i < 6 && 'filter' in c) c.globalAlpha = 1; c.drawImage(pic, 0, 0, pic.width, pic.height * v1, 0, 0, 480, 1090 * v1); if (i < 6) { c.globalCompositeOperation = 'source-atop'; } c.restore(); }
    if (dim < 1) return;
  }

  // ---- The passengers: five turned wooden pegs, each with a scarf of its own colour. ----
  const PEGW = ['#e2b57c', '#d9a566', '#eac592', '#cf9658', '#e6be88'], pegMesh = PEGW.map((w, i) => lazy(() => join(lathe([[0, 0], [4.3, 0.1], [4.6, 1.2], [3.7, 5.4], [2.7, 8.2], [1.9, 9.4]], 18, mats.plastic(w, { spec: 0.22, wrap: 0.4 })), over_(lathe([[3, 6.7], [3.9, 7], [4, 8.3], [3, 8.9]], 18, M_(RAIN[i], 'cloth')), 4), move(ball(3.7, mats.plastic(light(w, 0.12), { spec: 0.3, wrap: 0.4 }), 20, 13), { at: [0, 12.4, 0] }), over_(move(block(1.6, 4.6, 0.8, M_(RAIN[i], 'cloth'), { bevel: 0.2 }), { at: [1.6, 3.2, 3.9], turn: [-0.2, 0, 0.2] }), 5))));
  function over_(M, n = 2) { return model.over(M, n); }
  function peg(items, c, P, i, F, L, B, o = {}) {
    const d = depthKey(P, W(F, [0, 8, 0])), e0 = inv(F, P.pos); if (d > 1500 || (hypot(e0[0], e0[2]) < 7.5 && e0[1] < 19)) return;
    items.push({ d: d - (o.bias || 0), draw() { paint(faces(c, P, pegMesh[i](), { at: F.at, R: F.R, scale: F.k || 1 }, L, { beams: B, seam: 1.1 }));
      const e = inv(F, P.pos), k = P.f / d * (F.k || 1); if (e[2] < 1 || k < 0.7) return; // the painted face: two eyes that blink, a small mouth
      const on = (x, y) => { const z = sqrt(max(0, 13.7 - x * x - y * y)); return e[2] * z + e[0] * x + (e[1] - 12.4) * y > 14.5 ? P.proj(W(F, [x, 12.4 + y, z])) : null; }, shut = o.blink || 0;
      for (const s of sides) { const q = on(s * 1.35, 0.5); if (q) { c.fillStyle = '#2a1a14'; c.beginPath(); c.ellipse(q[0], q[1], 0.52 * k, max(0.1, 0.72 * (1 - shut)) * k, 0, 0, tau); c.fill(); if (!shut) disc(c, q[0] - 0.15 * k, q[1] - 0.25 * k, 0.17 * k, 'rgba(255,255,255,.9)'); } const r = on(s * 2.3, -0.7); if (r) disc(c, r[0], r[1], 0.62 * k, 'rgba(226,110,90,.32)'); }
      const m = [-0.8, -0.4, 0, 0.4, 0.8].map(x => on(x, -1.15 + (o.smile || 0) * (x * x - 0.3) * 0.9)); if (m.every(Boolean)) line(c, m.map(q => [q[0], q[1]]), 'rgba(70,30,20,.85)', 0.3 * k); } });
  }

  // ---- The part. Each knuckle plate is cut from the bay's own robot, so that it is the same steel. ----
  const plateOf = lazy(() => { const S = model.solidsOf(model.robot([35])); return sides.map(s => { const mine = S.filter(M => M.V.reduce((a, v) => a + v[0], 0) * s > 0); return move(join(...mine), { at: [-s * 86, -225, 5] }); }); });
  const plateLook = lazy(() => robotLook({ steel: mats.metal('#b9c4cc', { metal: 0.6, rim: 0.4 }) }));
  function plateItem(items, c, P, k, G, L, B, hot = 0, bias = 8) { items.push({ d: depthKey(P, G.at) - bias, draw() { paint(faces(c, P, plateOf()[k], { at: G.at, R: G.R, scale: G.k || 1 }, L, { beams: B, look: plateLook() })); if (hot > 0) lamp(c, P, G.at, 44, '#ffe9a8', hot); } }); }

  // The alphabet blocks and the sign over the front window that they fill.
  const SLOT = i => [(-1.5 + i) * -8.4 * -1, 44, 32.6], ABC = 'HOME', LETTER = (ch, col) => (c, at) => decal(c, at, g => { g.strokeStyle = col; g.lineWidth = 7; g.strokeRect(9, 9, 82, 82); g.fillStyle = col; g.font = '900 74px Arial, Helvetica, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, 50, 54); });
  const cubeOf = i => { const d = LETTER(ABC[i], [RAIN[0], RAIN[2], RAIN[3], '#d99a14'][i]); d.least = 60; return { h: [3.6, 3.6, 3.6], m: mats.plastic('#f6e6c2', { spec: 0.2, wrap: 0.3 }), d: { 0: d, 1: d, 2: d, 3: d, 4: d } }; }, CUBES = [0, 1, 2, 3].map(cubeOf);

  // car(...) draws one car as one item. o: { gone(i) (a panel has left), glass (how lit the windows are from outside), lampOn,
  // roll (how far the wheels have gone), inside(list) (adds the furniture), key }.
  function car(items, c, P, F, L, B, o = {}) {
    const e = inv(F, P.pos), d = depthKey(P, W(F, [0, 20, 0])); if (d > 5200) return; const px = P.f / max(20, d);
    const near = s => s === 'L' ? e[0] < -HW + 0.5 : s === 'R' ? e[0] > HW - 0.5 : s === 'T' ? e[1] > 45 : s === 'B' ? e[1] < 9 : s === 'F' ? e[2] > 35.4 : e[2] < -35.4;
    items.push({ d: d - (o.bias || 0), draw() {
      const list = PANELS.filter(q => !o.gone?.(q)).map(q => ({ q, n: near(q.side), d: hypot(...sub(e, q.at)) })).sort((a, b) => b.d - a.d), put = q => box(c, P, F, q, B);
      if (e[1] < 9.5 || px < 6) box(c, P, F, { at: [0, 6.6, 0], h: [13, 2, 33], m: DARK }, B);
      const wheels = far => { for (const x of sides) if ((x * e[0] > 0) !== far) for (const z of [-22, 22]) { const K = { at: W(F, [x * 13.5, 5, z]), R: mul(mul(F.R, turn((o.roll || 0) / 5, 0, 0)), x > 0 ? turn(0, 0, 0) : turn(0, PI, 0)) }; if (px > 0.5) paint(faces(c, P, wheel(), { at: K.at, R: K.R }, L, { beams: B })); } };
      const within = abs(e[0]) < HW && e[1] > 9 && abs(e[2]) < 60; wheels(true); if (within) wheels(false); if (e[1] >= 9.5 && px < 6) box(c, P, F, { at: [0, 6.6, 0], h: [13, 2, 33], m: DARK }, B);
      for (const k of list) if (!k.n) put(k.q);
      const inner = []; o.inside?.(inner); inner.sort((a, b) => b.d - a.d); for (const i of inner) i.draw();
      const over = []; for (const k of list) if (k.n) { if (k.q.side === 'T') over.push(k); else put(k.q); }
      if (o.glass > 0) for (const s of sides) if (near(s < 0 ? 'L' : 'R') && !o.gone?.(PANELS[6])) for (let i = 0; i < 3; i++) { const z0 = -33.6 + i * 23.1, q = [[z0, WINS[0]], [z0 + 21, WINS[0]], [z0 + 21, WINS[1]], [z0, WINS[1]]].map(([z, y]) => W(F, [s * 18.7, y, z])); space.face(c, P, q, p => space.vfade(c, p, rgba('#ffb84e', 0.75 * o.glass), rgba('#ffe2a0', 0.6 * o.glass), rgba('#fff0c4', 0.75 * o.glass))); }
      for (const k of over) put(k.q);
      if (!within) wheels(false);
      if (o.lead && e[2] > 30) { for (const x of sides) { const at = [x * 12.6, 16.6, 36.4]; paint(faces(c, P, headlamp(), { at: W(F, at), R: F.R }, L, { beams: B })); const q = P.proj(W(F, [at[0], at[1], 39])); if (q) { const r = 3 * P.f / q[2]; disc(c, q[0], q[1], r, tint('#4c4a40', '#fff6d2', o.lampOn || 0)); } } }
      o.after?.();
    } });
    if (o.lead && o.lampOn > 0) for (const x of sides) if (e[2] > 38) items.push({ d: d - 70, draw: () => lamp(c, P, W(F, [x * 12.6, 16.6, 39]), 26, '#ffe7a6', 0.7 * o.lampOn) });
  }
  // The furniture of the car we ride in: three rows of benches with an aisle, the lamp in the roof and the sign.
  const SEATS = [[-9.6, 13], [9.6, 13], [-9.6, -5], [9.6, -5], [9.6, -23]], EMPTY = [[-9.6, -23]];
  function benches(items, c, P, F, B) { items.push({ d: 1e5, draw() { if (inv(F, P.pos)[1] < 10) return; for (let i = -4; i <= 4; i++) if (abs(i) > 0) space.seg(c, P, W(F, [i * 4.2, 10.25, -35]), W(F, [i * 4.2, 10.25, 35]), 'rgba(60,28,10,.4)', 1.3); const rug = (x, col) => space.face(c, P, [[-x, 10.3, -34], [x, 10.3, -34], [x, 10.3, 34], [-x, 10.3, 34]].map(p => W(F, p)), css(shine(M_(col, 'cloth'), UP, W(F, [0, 10.3, 0]), B))); rug(2.7, '#c79a3a'); rug(2.2, '#2c5a78'); for (let i = -12; i <= 12; i++) space.face(c, P, [[0, 10.35, i * 2.7 - 1], [1.2, 10.35, i * 2.7], [0, 10.35, i * 2.7 + 1], [-1.2, 10.35, i * 2.7]].map(p => W(F, p)), css(shine(M_('#c79a3a', 'cloth'), UP, W(F, [0, 10.3, 0]), B))); } }); for (const [x, z] of [...SEATS, ...EMPTY]) { boxItem(items, c, P, F, { at: [x, 13.6, z], h: [6.8, 1.2, 5], m: PLUSH }, B, 0); boxItem(items, c, P, F, { at: [x, 11.2, z], h: [6, 1.4, 4], m: INNER }, B, -3); boxItem(items, c, P, F, { at: [x, 17.2, z - 5.6], h: [7, 4.4, 0.9], m: PLUSH, ms: { 0: INNER, 4: BRASS } }, B, 1); } }
  const shadeM = lazy(() => join(lathe([[0, 0], [2.6, 0.5], [3.2, 2]], 14, 'bulb'), lathe([[3.4, 1.8], [2.2, 3.2], [0.8, 3.8], [0.8, 5.6]], 14, BRASS)));
  function ceilingLamps(items, c, P, F, L, B, on) { for (const z of [17, -19]) { const at = W(F, [0, 43, z]); items.push({ d: depthKey(P, at) + 4, draw() { paint(faces(c, P, shadeM(), { at, R: F.R }, L, { beams: B, look: { bulb: mats.glow(tint('#5a4a3a', '#ffdc98', on)) } })); lamp(c, P, at, 13, '#ffdf9a', 0.55 * on); } }); } }
  function sign(items, c, P, F, B, cubes) {
    boxItem(items, c, P, F, { at: [0, 44, 34.4], h: [18.4, 4.6, 0.7], m: DARK, ms: { 4: BRASS } }, B, -4); boxItem(items, c, P, F, { at: [0, 39.4, 33], h: [18.4, 0.6, 2.4], m: BRASS }, B, -2);
    for (let i = 0; i < 4; i++) items.push({ d: depthKey(P, W(F, SLOT(i))) + 3, draw() { const q = [[-3.7, -3.7], [3.7, -3.7], [3.7, 3.7], [-3.7, 3.7]].map(([x, y]) => W(F, add(SLOT(i), [x, y, 1]))); space.face(c, P, q, '#191a20', 'rgba(244,211,94,.35)', 1.2); } });
    cubes.forEach((G, i) => { if (G) items.push({ d: depthKey(P, G.at) - 2, draw: () => box(c, P, G, CUBES[i], B) }); });
  }

  // ---- Houses. From outside the train they are stacked toy blocks; through its windows the same blocks are houses. Each is
  // a few storeys and a roof, and each storey can come home by itself. h: { x, z, w, d, n, fh, col, roof, rc, seed, t (when
  // it comes back; -99 if it never left) }. real 0 to 1 turns paint into plaster and lets the windows light. ----
  const TOYS = ['#dc3a30', '#f5c62c', '#2f78d8', '#2c9a50', '#f0e2c0', '#ee8a2e', '#e6b56e'], PLASTER = ['#efe0c6', '#e6c9a4', '#d9b2a0', '#c9d0c4', '#e9d9b0', '#bfc8d6', '#e2bfa0'], TILES = ['#a8473a', '#3f5f8a', '#7a4a6a', '#3d7a64', '#c0703a', '#4c4f66'];
  const PANES = (seed, lit, door) => { const f = (c, at, o) => { const n = 2; for (let i = 0; i < n; i++) { const a = 0.16 + i * 0.4, b = a + 0.28, on = noise(seed + i * 7.7) < 0.78 ? lit : lit * 0.15; if (door && i === 0) { mark(c, at, [[a, 0], [b, 0], [b, 0.72], [a, 0.72]], o.ink('#6a4030')); mark(c, at, [[a + 0.05, 0.42], [b - 0.05, 0.42], [b - 0.05, 0.64], [a + 0.05, 0.64]], tint(deep('#33415a', 1 - o.lum), '#ffd98a', on)); continue; }
    mark(c, at, [[a - 0.03, 0.22], [b + 0.03, 0.22], [b + 0.03, 0.82], [a - 0.03, 0.82]], o.ink('#fbf3e2')); mark(c, at, [[a, 0.27], [b, 0.27], [b, 0.78], [a, 0.78]], tint(deep('#4a6484', 1 - min(1, o.lum * 1.1)), '#ffd27a', on)); if (o.px > 34) { const m = (a + b) / 2; line(c, [at(m, 0.27), at(m, 0.78)], o.ink('#fbf3e2'), o.px * 0.014); line(c, [at(a, 0.53), at(b, 0.53)], o.ink('#fbf3e2'), o.px * 0.014); } if (o.px > 60) mark(c, at, [[a - 0.05, 0.16], [b + 0.05, 0.16], [b + 0.05, 0.22], [a - 0.05, 0.22]], o.ink('#c98a5a')); } }; f.least = 130; return f; };
  const GRAINB = (c, at, o) => { if (o.px > 40) for (const v of [0.3, 0.62]) line(c, [at(0.04, v), at(0.5, v + 0.05), at(0.96, v)], 'rgba(60,30,10,.13)', o.px * 0.012); };
  function house(items, c, P, F, h, T, B, o = {}) {
    const real = o.real ?? 1, n = h.n, u0 = h.t <= -50 ? 1 : phase(T, h.t, h.t + 0.28 * n + 0.9); if (u0 <= 0) return; const top = n * h.fh, C = W(F, [h.x, (h.y || 0) + top / 2, h.z]), d = depthKey(P, C); if (d > 4200) return; const v = P.view(C); if (v[2] < -60 || abs(v[0]) > max(0, v[2]) * 1.9 + 160) return;
    const lit = (o.lit ?? 1) * (h.t <= -50 ? 1 : rise(T, h.t + 0.28 * n + 0.9, h.t + 0.28 * n + 2.2)), wall = tint(TOYS[h.col % 7], PLASTER[h.col % 7], real), tile = tint(TOYS[(h.col + 2) % 7], TILES[h.rc % 6], real), H = { at: W(F, [h.x, h.y || 0, h.z]), R: h.yaw ? mul(F.R, turn(0, h.yaw, 0)) : F.R };
    items.push({ d: d - (o.bias || 0), draw() {
      let base = 0;
      for (let k = 0; k <= n; k++) { const u = h.t <= -50 ? 1 : rise(T, h.t + 0.28 * k, h.t + 0.28 * k + 0.85); if (u <= 0) break; const f = 1 - u, sd = noise(h.seed + k * 3) > 0.5 ? 1 : -1, G = u >= 1 ? H : { at: W(H, [sd * 60 * f, (90 + 40 * noise(h.seed + k)) * f + 24 * sin(u * PI), 50 * f * (noise(h.seed + k * 7) - 0.5)]), R: mul(H.R, turn(f * 2 * sd, f * 2.6, f * 1.4 * sd)) };
        if (k < n) { const kk = k && !real ? wallOf(h, k) : wall, w = PANES(h.seed + k * 5, lit * real, k === 0), g = real > 0.5 ? w : GRAINB; box(c, P, G, { at: [0, base + h.fh / 2, 0], h: [h.w / 2, h.fh / 2, h.d / 2], m: kk, d: { 0: g, 1: g, 2: g, 3: g } }, B); base += h.fh; } else roof(c, P, G, h, base, tile, wall, B, real, lit); }
    } });
  }
  const wallOf = (h, k) => TOYS[(h.col + k * 3) % 7];
  function roof(c, P, G, h, y, tile, wall, B, real, lit) {
    if (h.roof === 'none') return;
    const e = real ? 3 : 0, w = h.w / 2 + e, d = h.d / 2 + e, q = (x, yy, z) => W(G, [x, yy, z]), T1 = M_(tile, 'plastic'), W1 = M_(wall, 'plastic');
    if (h.roof === 'flat') { box(c, P, G, { at: [0, y + 2, 0], h: [w, 2, d], m: T1 }, B); if (real) box(c, P, G, { at: [h.w * 0.2, y + 8, 0], h: [4, 5, 4], m: W1 }, B); return; }
    if (h.roof === 'cone') { const r = min(w, d) * 1.05, hi = h.rise || r * 1.7, pts = Array.from({ length: 12 }, (_, i) => [cos(i * tau / 12) * r, sin(i * tau / 12) * r]); for (let i = 0; i < 12; i++) { const a = pts[i], b = pts[(i + 1) % 12]; slate(c, P, [q(a[0], y, a[1]), q(b[0], y, b[1]), q(0, y + hi, 0)], norm(D(G, [a[0] + b[0], r * 0.9, a[1] + b[1]])), T1, B); } return; }
    const hi = h.rise || min(w, d) * 0.95, al = h.roof === 'side', R = al ? (x, yy, z) => q(z, yy, x) : q, a = al ? d : w, l = al ? w : d, g = al ? h.d / 2 : h.w / 2, gl = al ? h.w / 2 : h.d / 2, N = (x, yy, z) => norm(D(G, al ? [z, yy, x] : [x, yy, z]));
    for (const s of sides) slate(c, P, [R(-g, y, s * gl), R(g, y, s * gl), R(0, y + hi * g / a, s * gl)], N(0, 0, s), W1, B);
    const ribs = (c2, at, o) => { if (o.px > 46) for (let i = 1; i < 6; i++) line(c2, [at(0, i / 6), at(1, i / 6)], 'rgba(20,8,12,.22)', o.px * 0.012); };
    for (const s of sides) slate(c, P, [R(s * a, y - e * 0.7, -s * l), R(s * a, y - e * 0.7, s * l), R(0, y + hi, s * l), R(0, y + hi, -s * l)], N(s * hi, a, 0), T1, B, { d: real ? ribs : null });
    if (real && h.chim) box(c, P, G, { at: [h.w * 0.22, y + hi * 0.75, h.d * 0.2], h: [2.6, hi * 0.5, 2.6], m: M_('#8a5a4c', 'plastic') }, B);
  }
  // Landmarks, one to a town, on the same terms.
  function bell(items, c, P, F, h, T, B, o = {}) { // a clock tower: four storeys, a pale head with a clock on each side, a spire
    house(items, c, P, F, { ...h, n: 4, fh: 27, w: 34, d: 34, roof: 'none' }, T, B, o); const t1 = h.t <= -50 ? -99 : h.t + 1.2, u = t1 < -50 ? 1 : rise(T, t1, t1 + 1); if (u <= 0) return; const G = { at: W(F, [h.x, 108 + (h.y || 0) + 90 * (1 - u), h.z]), R: mul(F.R, turn(0, 3 * (1 - u), 0.6 * (1 - u))) }, lit = o.lit ?? 1;
    const dial = (c2, at) => decal(c2, at, g => { g.fillStyle = tint('#8c8676', '#fff1c4', lit * u); g.beginPath(); g.arc(50, 50, 38, 0, tau); g.fill(); g.strokeStyle = '#3a2a22'; g.lineWidth = 5; g.stroke(); g.lineCap = 'round'; const m = T * 0.05; for (const [l, a, w] of [[20, m / 12 + 1.1, 6], [30, m - 0.6, 4]]) { g.lineWidth = w; g.beginPath(); g.moveTo(50, 50); g.lineTo(50 + l * sin(a), 50 - l * cos(a)); g.stroke(); } });
    items.push({ d: depthKey(P, G.at) - 8, draw() { box(c, P, G, { at: [0, 18, 0], h: [20, 18, 20], m: M_('#f3e4c4', 'plastic'), d: { 0: dial, 1: dial, 2: dial, 3: dial } }, B); roof(c, P, G, { w: 42, d: 42, roof: 'cone', rise: 52 }, 36, '#c23a34', '#f3e4c4', B, 1, 1); } }); if (lit * u > 0) lamp(c, P, W(G, [0, 18, 0]), 70, '#ffe2a0', 0.3 * lit * u);
  }
  const light1 = lazy(() => join(lathe([[17, 0], [15, 30], [13, 62], [11.4, 92]], 16, (() => { const a = [M_('#f4ece0', 'plastic'), M_('#d23a34', 'plastic')]; return i => a[i % 2]; })(), { hard: true }), lathe([[15, 92], [15, 96], [0, 96]], 16, DARK, { hard: true }), lathe([[9, 96], [9, 112]], 14, 'glass'), lathe([[13, 112], [8, 121], [0, 128]], 14, M_('#d23a34', 'plastic'))));
  function beacon(items, c, P, at, T, on, L, B) { const d = depthKey(P, at); items.push({ d, draw() { paint(faces(c, P, light1(), { at, scale: 1.25 }, L, { beams: B, look: { glass: mats.glow(tint('#3a4456', '#fff0b8', on)) } })); if (on > 0) { const o = add(at, [0, 130, 0]), q = P.proj(o); if (q) { c.save(); c.globalCompositeOperation = 'lighter'; for (const k of [0, PI]) { const a = T * 0.5 + k, e = P.proj(add(o, [cos(a) * 900, -20, sin(a) * 900])); if (!e) continue; const dx = e[0] - q[0], dy = e[1] - q[1], l = hypot(dx, dy) || 1, w = 90 * P.f / e[2]; poly(c, [[q[0], q[1]], [e[0] - dy / l * w, e[1] + dx / l * w], [e[0] + dy / l * w, e[1] - dx / l * w]], fade(c, q[0], q[1], e[0], e[1], rgba('#fff0b8', 0.42 * on), rgba('#fff0b8', 0))); } glow(c, q[0], q[1], 60 * P.f / q[2], '#fff0b8', 0.8 * on); c.restore(); } } } }); }

  // Trees: a turned toy, a round summer tree, a snowy pine, each painted once.
  const treePic = lazy(() => ({}));
  function treeOf(kind) { return treePic()[kind] ||= texture(160, 220, (g) => { const lobes = (list, a, b, d) => { for (const [x, y, r] of list) { const q = g.createRadialGradient(x - r * 0.4, y - r * 0.45, r * 0.1, x, y, r); q.addColorStop(0, a); q.addColorStop(0.55, b); q.addColorStop(1, d); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, tau); g.fill(); } };
    const trunk = (w, y, col) => { const q = g.createLinearGradient(80 - w, 0, 80 + w, 0); q.addColorStop(0, light(col, 0.25)); q.addColorStop(1, deep(col, 0.45)); g.fillStyle = q; g.fillRect(80 - w / 2, y, w, 216 - y); };
    if (kind === 'round') { trunk(13, 120, '#7a5238'); lobes(Array.from({ length: 26 }, (_, i) => [80 + (noise(i) - 0.5) * 96 * (1 - 0.3 * noise(i + 9)), 26 + noise(i + 4) * 104, 24 + 17 * noise(i + 7)]).sort((p, q) => q[1] - p[1]), '#a8c46a', '#5c8c46', '#2c5434'); }
    else if (kind === 'blossom') { trunk(12, 120, '#6a4438'); lobes(Array.from({ length: 30 }, (_, i) => [80 + (noise(i + 40) - 0.5) * 104, 26 + noise(i + 44) * 96, 20 + 16 * noise(i + 47)]).sort((p, q) => q[1] - p[1]), '#fff0f2', '#f6b8c8', '#c47a98'); }
    else { trunk(12, 180, '#5c4030'); for (let i = 0; i < 4; i++) { const y = 184 - i * 44, w = 66 - i * 13; const q = g.createLinearGradient(80 - w, 0, 80 + w, 0); q.addColorStop(0, '#4f8a78'); q.addColorStop(0.5, '#2f6258'); q.addColorStop(1, '#173a3c'); g.fillStyle = q; g.beginPath(); g.moveTo(80, y - 84); g.quadraticCurveTo(80 + w * 0.4, y - 20, 80 + w, y); g.quadraticCurveTo(80, y + 14, 80 - w, y); g.quadraticCurveTo(80 - w * 0.4, y - 20, 80, y - 84); g.fill(); if (kind === 'pine') { g.fillStyle = 'rgba(240,247,255,.92)'; g.beginPath(); g.moveTo(80, y - 84); g.quadraticCurveTo(80 + w * 0.36, y - 34, 80 + w * 0.8, y - 9); g.quadraticCurveTo(80 + w * 0.3, y - 22, 86, y - 16); g.quadraticCurveTo(70, y - 26, 80 - w * 0.6, y - 12); g.quadraticCurveTo(80 - w * 0.3, y - 34, 80, y - 84); g.fill(); } } }
  }); }
  const shades = new Map();
  function tree(items, c, P, at, size, kind, shade, a, o = {}) { // shade is what the air does to it: a colour laid over by a (0 to 1)
    const q = P.proj(at); if (!q || q[2] > 3600 || abs(q[0]) > 1500) return; const s = size * P.f / q[2]; if (s < 3) return; const step = round(a * 8), key = kind + shade + step; let pic = shades.get(key);
    if (!pic) { if (shades.size > 90) shades.clear(); shades.set(key, pic = texture(160, 220, g => { g.drawImage(treeOf(kind), 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = rgba(shade, step / 8); g.fillRect(0, 0, 160, 220); })); }
    items.push({ d: hypot(...sub(at, P.pos)) - (o.bias || 0), draw() { c.save(); if (o.a !== undefined) c.globalAlpha *= o.a; c.drawImage(pic, q[0] - s * 0.364, q[1] - s * 0.98, s * 0.727, s); c.restore(); } });
  }

  // ---- The sky and the air. A day's worth of light, by the clock: colours of the sky (top, middle, foot), the ground (near,
  // far), how thick the haze is, the light that falls, stars, and how far everything has gone dark. ----
  const MOON = rideWay.at((LAKE[0] + LAKE[1]) / 2).yaw + 0.8, MD = [sin(MOON), 0.75, cos(MOON)];
  const HOURS = [
    [0, { top: '#2a2f6a', mid: '#a8587a', low: '#ffb56a', near: '#5f7a42', far: '#a88a72', amb: 0.62, sky: '#c7a8c8', gr: '#6a5a4a', sun: '#ffb878', pow: 0.95, dir: [0.97, 0.32, 0.14], stars: 0.1, moon: 0, void: 0 }],
    [72, { top: '#1b2358', mid: '#6d4a86', low: '#f08a6a', near: '#46603e', far: '#7a6078', amb: 0.52, sky: '#a898cc', gr: '#4a4450', sun: '#ff9a70', pow: 0.7, dir: [0.94, 0.26, 0.1], stars: 0.35, moon: 0, void: 0 }],
    [80.5, { top: '#2a3170', mid: '#9a5c88', low: '#ffb07a', near: '#5c7a48', far: '#9a7c80', amb: 0.66, sky: '#c4accc', gr: '#66584e', sun: '#ffb884', pow: 0.95, dir: [0.94, 0.26, 0.1], stars: 0.3, moon: 0, void: 0 }],
    [92, { top: '#0c1a48', mid: '#24407c', low: '#7a8ec0', near: '#1c3a5e', far: '#4c6a9a', amb: 0.46, sky: '#8fb0ea', gr: '#2c3a54', sun: '#cfe0ff', pow: 0.6, dir: MD, stars: 0.8, moon: 1, void: 0 }],
    [111, { top: '#0c1740', mid: '#263a74', low: '#6f86b8', near: '#39506e', far: '#5a74a0', amb: 0.66, sky: '#9db8ee', gr: '#3a4660', sun: '#cfe0ff', pow: 0.6, dir: MD, stars: 0.8, moon: 1, void: 0 }],
    [116, { top: '#101c46', mid: '#3a4c84', low: '#93a4cc', near: '#b9c8e2', far: '#8b9cc6', amb: 0.62, sky: '#b4c8f2', gr: '#8a98b8', sun: '#dfe9ff', pow: 0.55, dir: MD, stars: 0.5, moon: 0.8, void: 0 }],
    [125, { top: '#0c1436', mid: '#2a3466', low: '#6a749c', near: '#8c98b8', far: '#6c78a0', amb: 0.5, sky: '#98a8d8', gr: '#5a6480', sun: '#c8d4f4', pow: 0.4, dir: MD, stars: 0.3, moon: 0.4, void: 0 }],
    [130.5, { top: '#040410', mid: '#120c22', low: '#241a34', near: '#0a0810', far: '#160f22', amb: 0.3, sky: '#6a5a90', gr: '#1a1424', sun: '#8a7ac0', pow: 0.14, dir: [0.4, 0.7, -0.4], stars: 0, moon: 0, void: 1 }],
    [143, { top: '#030309', mid: '#0c0818', low: '#1a1228', near: '#060509', far: '#0e0a18', amb: 0.28, sky: '#64588c', gr: '#141020', sun: '#8a7ac0', pow: 0.1, dir: [0.4, 0.7, -0.4], stars: 0, moon: 0, void: 1 }],
    [144.6, { top: '#04061c', mid: '#101a48', low: '#223a72', near: '#070a20', far: '#122050', amb: 0.46, sky: '#7a90d8', gr: '#161c38', sun: '#a8bcf4', pow: 0.24, dir: [0.4, 0.8, -0.3], stars: 0.95, moon: 0, void: 0.8 }],
    [150, { top: '#070b2c', mid: '#17265c', low: '#31508e', near: '#0a1130', far: '#1c2f66', amb: 0.62, sky: '#8fa6e6', gr: '#1c2648', sun: '#b8ccff', pow: 0.42, dir: [0.4, 0.8, -0.3], stars: 1, moon: 0, void: 0.6 }],
    [160, { top: '#0b1440', mid: '#2c4684', low: '#7a80b4', near: '#16244e', far: '#4a5c96', amb: 0.66, sky: '#9cb0ea', gr: '#2c3458', sun: '#c8d2ff', pow: 0.45, dir: [0.4, 0.8, -0.3], stars: 0.95, moon: 0, void: 0.2 }],
    [170, { top: '#1d2f6c', mid: '#7a6a9c', low: '#ffb48c', near: '#4c6a52', far: '#a88c8c', amb: 0.62, sky: '#b8b0dc', gr: '#5a5458', sun: '#ffc090', pow: 0.7, dir: [0.86, 0.3, 0.42], stars: 0.4, moon: 0, void: 0 }],
    [184, { top: '#3a5aa4', mid: '#c898a8', low: '#ffd09a', near: '#6c8c52', far: '#c0a890', amb: 0.7, sky: '#d2c6e0', gr: '#74685a', sun: '#ffce98', pow: 0.95, dir: [0.8, 0.36, -0.1], stars: 0.1, moon: 0, void: 0 }],
    [215, { top: '#5a8ed0', mid: '#b8cce0', low: '#ffe2b4', near: '#7ea458', far: '#cfc8a8', amb: 0.8, sky: '#dfe6f4', gr: '#8a7e62', sun: '#ffe4b8', pow: 1.05, dir: [0.62, 0.5, -0.5], stars: 0, moon: 0, void: 0 }],
    [240, { top: '#5a9adc', mid: '#c0dcf0', low: '#fff0cc', near: '#86ae5c', far: '#d8d4b0', amb: 0.86, sky: '#e6eef8', gr: '#92866a', sun: '#ffeccc', pow: 1.05, dir: [0.5, 0.6, -0.6], stars: 0, moon: 0, void: 0 }]
  ];
  function hour(T) { let i = 0; while (i < HOURS.length - 2 && T > HOURS[i + 1][0]) i++; const [a, p] = HOURS[i], [b, q] = HOURS[i + 1], u = ease(phase(T, a, b)), o = {}; for (const k in p) o[k] = Array.isArray(p[k]) ? mid(p[k], q[k], u) : typeof p[k] === 'number' ? lerp(p[k], q[k], u) : tint(p[k], q[k], u); return o; }
  const cloudPic = lazy(() => [0, 1, 2].map(i => puff(i * 7 + 3, { hi: '#ffffff', mid: '#e8eef8', lo: '#b8c4dc', from: [0.4, -1], size: 160 }))), gloomPic = lazy(() => [0, 1, 2].map(i => puff(i * 5 + 31, { hi: '#3c2c56', mid: '#1c1430', lo: '#08060f', from: [0.2, -1], size: 160 })));
  const tinted = new Map(); // a cloud in the light of the hour
  const cloudOf = (i, col) => { const k = i + col; let p = tinted.get(k); if (!p) { if (tinted.size > 60) tinted.clear(); const src = cloudPic()[i]; tinted.set(k, p = texture(160, 160, g => { g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = rgba(col, 0.62); g.fillRect(0, 0, 160, 160); })); } return p; };
  const quant = col => '#' + [1, 3, 5].map(i => (round(parseInt(col.slice(i, i + 2), 16) / 12) * 12).toString(16).padStart(2, '0')).join('');
  function sky(c, P, X, Y, H, T, turnBy = 0) {
    const hz = clamp(P.horizon, -4 * Y, 4 * Y), g = c.createLinearGradient(0, hz - 1150, 0, hz + 6); g.addColorStop(0, H.top); g.addColorStop(0.62, H.mid); g.addColorStop(1, H.low); c.fillStyle = g; c.fillRect(-X - 40, -Y - 40, 2 * X + 80, hz + Y + 42);
    const far = (az, el) => space.farPoint(P, az + turnBy, el);
    if (H.stars > 0.02) { c.save(); c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 30; i++) { const u = i / 30, q = far(u * tau, 0.62 + 0.42 * sin(u * tau + 0.8)); if (q && abs(q[0]) < X + 300) glow(c, q[0], q[1], 210 + 120 * noise(i), i % 3 ? '#5a6cc0' : '#a87cc0', 0.2 * H.stars); }
      for (let i = 0; i < 620; i++) { const u = noise(i * 1.31), band = i % 2, el = band ? 0.62 + 0.42 * sin(u * tau + 0.8) + (noise(i + 5) + noise(i + 6) - 1) * 0.24 : 0.04 + 1.4 * noise(i * 2.7) ** 1.3, q = far(u * tau, el); if (!q || abs(q[0]) > X || q[1] < -Y || q[1] > hz) continue; const m = noise(i * 3.3), r = 0.7 + 2.1 * m ** 6 + 0.3 * m; disc(c, q[0], q[1], r, rgba(['#ffffff', '#cfe0ff', '#ffe8c8'][i % 3], H.stars * (0.35 + 0.65 * m) * (0.85 + 0.15 * sin(T * 0.9 + i)))); if (m > 0.93) glow(c, q[0], q[1], 16, '#cfe0ff', 0.5 * H.stars); } c.restore(); }
    if (H.moon > 0.02) { const q = far(MOON, 0.3); if (q) { glow(c, q[0], q[1], 330, '#a8c4ff', 0.4 * H.moon); disc(c, q[0], q[1], 46, fade(c, q[0] - 30, q[1] - 34, q[0] + 34, q[1] + 38, rgba('#ffffff', H.moon), rgba('#e4ecff', H.moon), rgba('#a8bce8', H.moon))); for (const [x, y, r] of [[-12, -8, 9], [14, 6, 12], [-4, 18, 6], [16, -18, 5]]) disc(c, q[0] + x, q[1] + y, r, rgba('#9ab0dc', 0.32 * H.moon)); } }
    const S = H.dir, sa = atan2(S[0], S[2]); if (H.pow > 0.6 && H.moon < 0.3) { const q = space.farPoint(P, sa, 0.05); if (q) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, q[0], q[1], 900, H.sun, 0.5); glow(c, q[0], q[1], 260, '#fff0c8', 0.75); c.restore(); } }
    const cl = quant(tint(H.low, H.mid, 0.35)), show = 1 - H.void * 0.9; if (show > 0.05) for (let i = 0; i < 34; i++) { const az = noise(i * 4.1) * tau, el = 0.05 + 0.34 * noise(i * 2.3) ** 1.6, q = far(az + T * 0.0012, el); if (!q || abs(q[0]) > X + 260) continue; const w = 90 + 150 * noise(i + 8); c.save(); c.globalAlpha = 0.5 * show * (0.5 + 0.5 * noise(i + 3)); c.translate(q[0], q[1]); c.scale(1.9, 0.5); billow(c, cloudOf(i % 3, cl), 0, 0, w); c.restore(); }
    for (let r = 0; r < 3; r++) { const base = [0.075, 0.05, 0.026][r] * (1 - H.void * 0.75), col = tint(tint(H.low, H.far, 0.45 + 0.2 * r), H.near, r * 0.16), pts = [], a0 = P.yaw - 1.35; for (let i = 0; i <= 54; i++) { const az = a0 + i * 0.05, a = az - turnBy, h = base * (0.45 + 0.6 * sin(a * (3 + r) + r * 2) ** 2 + 0.4 * sin(a * (9 + 4 * r) + 1.3 * r) ** 2 + 0.12 * sin(a * 31 + r)), q = space.farPoint(P, az, h); if (q) pts.push([q[0], q[1]]); } if (pts.length > 3) poly(c, [...pts, [pts[pts.length - 1][0], hz + 4], [pts[0][0], hz + 4]], col); }
    c.fillStyle = fade(c, 0, hz, 0, hz + 420, H.far, tint(H.far, H.near, 0.7), H.near); c.fillRect(-X - 40, hz, 2 * X + 80, max(0, Y - hz) + 40);
  }

  // ---- Where the train is, and the key on it. ----
  const FLOOR = -5.2, SAY = 46, roundTrip = journey([[LETGO, 0], [220.4, 205], [224, 262], [228.6, 262], [231.4, 130], [END, 60]], LETGO, END + 1, SEND + SHORT - SAY), LASTS = ROUND + LAP - 118, CLOSE = roundTrip.when(LASTS - 74); // the last piece lands just ahead of the wheels
  function trainAt(T) { return T >= LETGO ? roundTrip.at(T) : SEND * 0 + onWay.at(T) + (T > SPENT ? SHORT * rise(T, PUSH[0], PUSH[1]) - SAY * rise(T, BACK[0], BACK[1]) : 0); }
  const inBed = T => T < THROUGH[1], carS = (s, i) => s - HL - 2 - i * STEP, carFrame = (wayOf, s, i) => wayOf.frame(carS(s, i), 22);
  function keyTurn(T) { // wound a half turn at a time, then let out by the way it goes, and wound again as it is pulled back
    const w = [0, 1, 2, 3, 4].reduce((a, i) => a + rise(T, WIND[0] + i * 0.86, WIND[0] + i * 0.86 + 0.5), 0) * PI, run = T < GO ? 0 : T < LEAVE ? inRoom.at(T) : RSTOP + onWay.at(T);
    return -0.8 + w - run * 0.012 + (T > BACK[0] ? 5 * PI * rise(T, BACK[0], BACK[1]) : 0) - (T > LETGO ? (roundTrip.at(T) - roundTrip.at(LETGO)) * 0.02 : 0);
  }
  // Every board the train gives away, in the order it goes, and the place in the line that each one takes. The first is the
  // red one over the aisle. When there is nothing left to give, the boards already passed over come forward again.
  const SLOTS = lazy(() => { const out = []; for (let s = SEDGE + 36, i = 0; s < SLAND + 90; s += 72, i++) for (let k = 0; k < 3; k++) { const F = rideWay.frame(k < 2 ? s : s + 36); out.push({ F, s, k, at: k < 2 ? [(k ? 1 : -1) * 12.5, -0.8, 0] : [0, -2.2, 0], h: k < 2 ? [3.6, 0.6, 35.6] : [19, 0.7, 3.2] }); } return out; });
  const GIFTS = lazy(() => {
    const own = i => PANELS.filter(q => !q.keep).map(q => ({ car: i, q })), roofs = i => own(i).filter(g => g.q.side === 'T'), rest = i => own(i).filter(g => g.q.side !== 'T'), A = roofs(0), a = rest(0).sort((p, q) => q.q.at[1] - p.q.at[1]), list = [A[2], A[1], A[3], A[0], A[4], ...a.slice(0, 2), ...roofs(1), ...a.slice(2, 6), ...roofs(2), ...a.slice(6), ...rest(1), ...rest(2).filter(g => g.q.h[2] > 10)], T0 = [YES, 145.1, 145.7, 146.4, 146.8];
    let long = 0; const S = SLOTS(); return S.map((slot, i) => { const g = list[i], t = i < 5 ? T0[i] : 147.2 + (i - 5) * 0.075; return { slot, i, t: g ? t : max(t, onWay.when(slot.s - 40) - 2.6), ...(g ? { car: g.car, q: g.q } : { prev: i - 27 }), col: g && (g.q.roof !== undefined) ? g.q.m : M_(RAIN[i % 5]) }; }).filter(g => g.q || S[g.prev]);
  });
  const goneAt = lazy(() => { const m = new Map(); for (const g of GIFTS()) if (g.q) m.set(g.car * 100 + g.q.i, g.t); return m; });
  const takenAt = lazy(() => { const m = new Map(); for (const g of GIFTS()) if (g.prev !== undefined) m.set(g.prev, g.t); return m; });
  const mendAt = (car, i) => MEND[0] + 0.2 + ((i * 7 + car * 11) % 28) * 0.13;
  function panelGone(car, T) { if (T < YES) return null; return q => { const t = goneAt().get(car * 100 + q.i); if (T > MEND[0]) return q.keep ? false : T < mendAt(car, q.i) + 1; return car === 2 ? T > 151 || T >= (t ?? 1e9) : q.keep ? false : T >= (t ?? 151); }; }
  const slotPose = s => ({ at: W(s.F, s.at), R: s.F.R, h: s.h });
  function boards(c, P, items, T, sT, B) {
    if (T < YES) return; const still = [];
    for (const g of GIFTS()) { const u = (T - g.t) / (g.q ? 1.35 : 1.8); if (u <= 0) continue; const to = slotPose(g.slot), away = takenAt().get(g.i); if (away && T >= away) continue; const v = P.view(to.at); if (u >= 1) { if (v[2] > -50 && v[2] < 3200) still.push([v[2], to, g]); continue; }
      const e = ease(u), F = g.q ? carFrame(rideWay, sT, g.car) : null, p0 = g.q ? W(F, g.q.at) : slotPose(SLOTS()[g.prev]).at, h0 = g.q ? g.q.h : SLOTS()[g.prev].h, lift = g.q ? 30 : 74, p = mid(p0, to.at, e); p[1] += lift * sin(u * PI) ** 0.8; const long = g.slot.k < 2, h = mid(h0[1] > h0[0] * 2 ? [h0[1], h0[0], h0[2]] : h0, to.h, ease(phase(u, 0.1, 0.8))), side = h0[1] > h0[0] * 2 ? PI / 2 : 0, K = (noise(g.i) - 0.5) * 2;
      const R = mul(to.R, turn((0.35 + 0.5 * noise(g.i + 3)) * sin(u * PI), K * 0.9 * sin(u * PI), side * (1 - ease(phase(u, 0, 0.6))) + K * sin(u * PI))), G = { at: p, R }; items.push({ d: depthKey(P, p) - 10, draw: () => box(c, P, G, { h, m: u > 0.3 ? g.col : g.q ? g.q.m : g.col, ms: g.q?.ms?.[5] ? { 5: g.q.ms[5] } : {} }, B) }); }
    still.sort((a, b) => b[0] - a[0]); for (const [, to, g] of still) { box(c, P, to, { h: to.h, m: g.col, ms: g.slot.k === 2 ? { 4: M_(RAIN[g.i % 5]) } : {} }, B); const w = T - g.t - (g.q ? 1.35 : 1.8); if (w < 0.9) lamp(c, P, to.at, 40, '#ffe9b0', 0.5 * (1 - w / 0.9)); }
  }

  // ---- The five on board: where each sits, and what it looks at. ----
  const HOP = [42.1, 43.5, 42.7, 44.4, 45.1], WAITING = [[36, 9, -28], [48, 9, -44], [34, 9, -62], [52, 9, -76], [40, 9, -96]];
  function gazeOf(i, T) { // [yaw, pitch] in the car, looking forward at 0
    const n = noise(i * 3.7), idle = 0.16 * sin(T * 0.5 + i * 2.1) + 0.07 * sin(T * 1.1 + i), to = (a, b, y, p = 0) => { const k = gate(T, a + 0.35 * n, a + 0.7 + 0.35 * n, b, b + 0.8); return [y * k, p * k, k]; };
    const looks = [to(59, 63.5, i % 2 ? 1.1 : -1.2), to(66, 69, i % 2 ? 0.5 : -0.6), to(73.4, 83, i % 3 === 1 ? 1.35 : -1.35, 0.06), to(91, 97, i % 2 ? 1.1 : 0.8, 0.12), to(102.8, 110, i % 3 === 0 ? -1.1 : 1.3, 0.08), to(116, 121.4, i % 2 ? 1.2 : -1.2, 0.04), to(128.5, 136, 1.35), to(140.2, 143, 0.25 * (i - 2), -0.16), to(143.2, 147, 0, 0.62), to(148, 156, 0.3 * (i - 2), 0.42), to(171, 180, i % 2 ? 0.6 : 0.2, 0.2), to(184, 200, -0.9, 0.5), to(207, 213, -0.8 + 0.35 * i, 0.3)];
    let y = 0, p = 0, k = 0; for (const [a, b, w] of looks) { y += a; p += b; k = max(k, w); } return [y + idle * (1 - 0.6 * k), p];
  }
  const blinkOf = (i, T) => { const u = frac(T / (3.1 + noise(i)) + noise(i + 5)); return u < 0.045 ? sin(u / 0.045 * PI) : 0; };
  function riders(items, c, P, F, T, L, B, v) {
    const lean = clamp((onWay.v(T + 0.25) - onWay.v(T - 0.25)) / 500, -0.24, 0.24) * (T > LEAVE && T < SPENT ? 1 : 0), jog = v > 5 ? 0.35 * sin(T * 9) * min(1, v / 100) : 0, glad = T < 60 ? 0.2 : T < 82 ? 0 : T < 127 ? 0.9 : T < 144 ? -0.7 : T < 206 ? 0.6 : 1.3;
    SEATS.forEach(([x, z], i) => { const [y, p] = gazeOf(i, T), hop = T > 206.8 && T < 212 ? 3.4 * abs(sin((T - 206.8) * 3.6 + i * 1.3)) * (1 - rise(T, 210, 212)) : 0; peg(items, c, P, i, { at: W(F, [x, 14.8 + jog * noise(i) + hop, z + 0.6]), R: mul(F.R, turn(-p * 0.8 + lean, y, 0)) }, L, B, { blink: blinkOf(i, T), smile: glad }); });
  }
  // The letters come in through a window and take their place on the sign.
  const COMES = [[81.4, 84], [108.6, 111], [120.2, 123], [204.4, HOMECOME + 0.3]], FROM = [[-150, 70, 40], [170, 80, 70], [-170, 70, 120], [70, 120, 120]];
  function letters(F, T) { return COMES.map(([a, b], i) => { if (T < a) return null; const u = phase(T, a, b), s = SLOT(i), gate1 = i === 3 ? [20, 70, 40] : [sign0(FROM[i][0]) * 20, 26.4, 8.6], in1 = i === 3 ? 0.6 : 0.62, p = u < in1 ? mid(FROM[i], gate1, ease(u / in1)) : (() => { const e = ease((u - in1) / (1 - in1)), m = [lerp(gate1[0], s[0], e), lerp(gate1[1], s[1], e), lerp(gate1[2], s[2], e)]; return m; })(); if (u < in1) p[1] += 26 * sin(u / in1 * PI); const f = 1 - ease(u); return { at: W(F, p), R: mul(F.R, turn(f * 5, f * 7, f * 3)) }; }); }
  const sign0 = x => x < 0 ? -1 : 1;

  // ---- The train as it stands in a world. o.view: draw the real world in its windows. ----
  // While they wait on the platform the plates are luggage: two straps, a handle and a tag.
  function straps(c, P, G, B, i) { const X = { at: G.at, R: G.R }; for (const x of [-7, 7]) box(c, P, X, { at: [x, 0, 0.4], h: [1.2, 6.7, 7.8], m: M_('#8a4a2c', 'cloth') }, B); box(c, P, X, { at: [0, 9.4, 0], h: [5, 0.8, 1], m: M_('#8a4a2c', 'cloth') }, B); for (const x of [-4.4, 4.4]) box(c, P, X, { at: [x, 7.8, 0], h: [0.7, 1.4, 0.9], m: BRASS }, B); box(c, P, X, { at: [11.4, 1 + 0.3 * i, -8.6], h: [1.9, 3, 0.25], m: M_(CREAM, 'cloth') }, B); }
  function platesOn(T, sT, wayOf) { // the two plates while the train has them
    const F0 = carFrame(wayOf, sT, 0), nC = T > 151 ? 1 : 2, F2 = carFrame(wayOf, sT, nC), A = { at: W(F0, [0, 8, 43]), R: F0.R }, Z = { at: W(F2, [0, 8, -43]), R: mul(F2.R, turn(0, PI, 0)) }; return [Z, A];
  }
  function fullTrain(items, c, P, T, sT, wayOf, L, B, o = {}) {
    const roll = -sT, v = pace.v = T < LEAVE ? inRoom.v(T) : T < SPENT ? onWay.v(T) : 100, cars = T > 151.5 ? 2 : 3, lampOn = T < 9 ? 0 : rise(T, 9, 10.6) * (T > 139 && T < 145 ? 0.55 : 1), warm = (T < 9 ? 0 : rise(T, 9.2, 11)) * (1 - rise(T, YES, YES + 2)) + (T > MEND[1] ? rise(T, MEND[1], MEND[1] + 1.5) * 0.6 : 0);
    for (let i = 0; i < cars; i++) { const F = carFrame(wayOf, sT, i), gone = panelGone(i, T);
      car(items, c, P, F, L, B, { lead: i === 0, lampOn, roll, gone, glass: o.glass === false && i === 0 ? 0 : warm * (o.glassy ?? 1), bias: i === 0 ? 2 : 0, inside(list) {
        if (i === 0) { benches(list, c, P, F, B); if (T < YES) ceilingLamps(list, c, P, F, L, B, T < 9 ? 0 : T > 129 ? 0.45 : 1); if (T > HOP[4] + 1.2) riders(list, c, P, F, T, L, B, v); sign(list, c, P, F, B, T > 80 ? letters(F, T).map((G, k) => T >= COMES[k][1] - 0.02 ? G : null) : []); }
        if (i === 1) { boxItem(list, c, P, F, { at: [0, 17, 0], h: [10, 7, 15], m: BRASS, d: { 2: FRAME, 3: FRAME, 0: FRAME, 1: FRAME } }, B); boxItem(list, c, P, F, { at: [0, 36, 0], h: [3, 12.5, 3], m: BRASS }, B); for (const [x, y, z, r, s] of [[11.6, 22, -6, 1, 1], [11.6, 19, 8, -1.3, 0.8], [-11.6, 22, 6, 1, 1], [-11.6, 19, -8, -1.3, 0.8]]) list.push({ d: depthKey(P, W(F, [x, y, z])) - 4, draw: () => paint(faces(c, P, gear(), { at: W(F, [x, y, z]), R: mul(F.R, turn(0, x > 0 ? -PI / 2 : PI / 2, keyTurn(T) * r * 1.5)), scale: s }, L, { beams: B })) }); }
      } });
      if (i === 1 && T >= KEYON) { const q = W(F, [0, 70, 0]); items.push({ d: depthKey(P, W(F, [0, 24, 0])) - (P.pos[1] > 30 ? 30 : 6), draw: () => { const e = inv(F, P.pos); windKey(c, P, F, lerp(atan2(e[0], e[2]), keyTurn(T), rise(T, KEYON + 0.3, KEYON + 1.5)), rise(T, KEYON, KEYON + 0.9)); } }); } }
    if (T > 80) letters(carFrame(wayOf, sT, 0), T).forEach((G, k) => { if (G && T < COMES[k][1] - 0.02) items.push({ d: depthKey(P, G.at) - 6, draw: () => box(c, P, G, CUBES[k], B) }); });
    if (T > MEND[0] && T < MEND[1] + 2) for (let i = 0; i < 2; i++) { const F = carFrame(wayOf, sT, i); for (const q of PANELS) { if (q.keep) continue; const t = mendAt(i, q.i), u = phase(T, t, t + 1); if (u <= 0 || u >= 1) continue; const f = 1 - ease(u), sd = noise(q.i * 3 + i) > 0.5 ? 1 : -1, G = { at: add(W(F, q.at), [sd * 60 * f, 120 * f + 20 * sin(u * PI), (noise(q.i + 9) > 0.35 ? 150 : -120) * f]), R: mul(F.R, mul(q.R || turn(0, 0, 0), turn(f * 4 * sd, f * 3, f * 2))) }; items.push({ d: depthKey(P, G.at) - 12, draw: () => box(c, P, G, { h: q.h, m: q.m, ms: q.ms, d: q.d }, B) }); } }
  }
  const FRAME = (c, at) => { mark(c, at, [[0.1, 0.12], [0.9, 0.12], [0.9, 0.88], [0.1, 0.88]], 'rgba(30,20,10,.55)'); };

  // A box's shadow on level ground: its eight corners slid along the light, and the outline round them.
  function hull(p) { p = [...p].sort((a, b) => a[0] - b[0] || a[1] - b[1]); const t = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), half = q => { const r = []; for (const x of q) { while (r.length > 1 && t(r[r.length - 2], r[r.length - 1], x) <= 0) r.pop(); r.push(x); } r.pop(); return r; }; return [...half(p), ...half([...p].reverse())]; }
  function shade(c, P, F, at, h, dir, level, a, col = '#04061a') { if (dir[1] < 0.08 || a <= 0) return; const v = P.view(W(F, at)); if (v[2] < -100 || v[2] > 2600) return; const pts = CO.map(q => { const p = W(F, [at[0] + q[0] * h[0], at[1] + q[1] * h[1], at[2] + q[2] * h[2]]), u = max(0, p[1] - level) / dir[1]; return [p[0] - dir[0] * u, p[2] - dir[2] * u]; }); space.face(c, P, hull(pts).map(([x, z]) => [x, level + 0.05, z]), rgba(col, a)); }

  // ---- The bedroom at night. ----
  const RL = lamps({ amb: 0.3, sky: '#6f86d6', ground: '#2a2236', rim: '#a8bcff', sun: { dir: [-0.62, 0.7, -0.34], col: '#a9c0ff', power: 0.62 }, haze: ['#070a1e', 700, 2600, 0.92], points: [{ at: [0, 0, 0], col: '#ffcf86', power: 0, reach: 90 }, { at: [0, 0, 0], col: '#ffe2a8', power: 0, reach: 210, aim: [0, -0.15, 1], cone: 0.5, edge: 0.5 }] });
  const roomLine = lazy(() => lineOf(roomWay, inRoom, -10, ceil((RSTOP + 900) / PIECE), (j, s) => s < 2 ? -99 : s < 130 ? 10.9 + 0.17 * (j + 1) : undefined)), HOUSE0 = lazy(() => { const out = []; for (let i = 0; i < 5; i++) for (let k = 0; k < 8; k++) { const r = i * 13 + k * 5 + 2; if (noise(r) < 0.12) continue; const w = 42 + 22 * noise(r + 1), n = 2 + floor(noise(r + 3) * 2.6); out.push({ x: -96 - i * 74 - 14 * noise(r + 2), z: 40 + k * 82 + 18 * noise(r + 4), w, d: 40 + 18 * noise(r + 5), n, fh: 23, col: floor(noise(r + 6) * 7), rc: floor(noise(r + 7) * 6), roof: ['gable', 'side', 'gable', 'cone', 'flat'][floor(noise(r + 8) * 5)], seed: r, t: -99, chim: noise(r + 9) > 0.5 }); } return out; });
  const loose = lazy(() => { const out = [], line0 = roomLine(); for (let i = 0; i < 170 && out.length < 74; i++) { const p = [lerp(-760, 560, noise(i * 2.1 + 3)), 0, lerp(-860, 820, noise(i * 3.3 + 1))]; if (line0.some(q => hypot(q.F.at[0] - p[0], q.F.at[2] - p[2]) < 46) || (p[0] > 10 && p[0] < 100 && p[2] > -290 && p[2] < 60) || (p[0] < -60 && p[2] > 20)) continue; const k = i % 6, R = turn(0, noise(i + 9) * tau, 0), col = RAIN[i % 5]; out.push(k < 3 ? { F: { at: [p[0], FLOOR + 9, p[2]], R }, b: { h: [9, 9, 9], m: M_(col, 'plastic'), d: {} } } : k === 3 ? { F: { at: [p[0], FLOOR + 1.6, p[2]], R }, b: { h: [18, 1.6, 9], m: M_('#f1e7cf', 'plastic'), d: { 4: PIPS(i) } } } : k === 4 ? { F: { at: [p[0], FLOOR + 1, p[2]], R }, b: { h: [70, 0.8, 7], m: M_('#e3b244', 'plastic'), d: { 4: TICKS } } } : { F: { at: [p[0], FLOOR + 7, p[2]], R }, b: { h: [7, 7, 22], m: M_(col, 'plastic') } }); } return out; });
  const bigBall = lazy(() => ball(44, mats.paint('#d8443a'), 20, 14)), rings = lazy(() => join(...RAIN.map((col, i) => move(lathe([[12, -7], [34 - i * 4.4, -7], [38 - i * 4.4, 0], [34 - i * 4.4, 7], [12, 7]], 18, M_(col, 'plastic')), { at: [0, 8 + i * 14, 0] })), lathe([[6, 70], [6, 86], [0, 90]], 10, M_('#e8d4a8', 'plastic'))));
  function platform(items, c, P, F, B, T, o = {}) { // a shoebox with its lid on, a lamp made of a spool and a thimble
    const x0 = 24, x1 = 78, za = -238, zb = 26, y1 = 9, m = [(x0 + x1) / 2, 0, (za + zb) / 2], h = [(x1 - x0) / 2, 0, (zb - za) / 2];
    items.push({ d: depthKey(P, W(F, [m[0], 0, m[2]])) + 90, draw() { box(c, P, F, { at: [m[0], FLOOR + 5, m[2]], h: [h[0] - 1.5, 6, h[2] - 1.5], m: M_('#5b7fae', 'matte') }, B); box(c, P, F, { at: [m[0], y1 - 3.4, m[2]], h: [h[0], 3.4, h[2]], m: M_('#8fb2d6', 'matte'), d: { 2: LIDS, 0: LIDS } }, B); } });
    for (const z of [-132, -222]) { boxItem(items, c, P, F, { at: [68, y1 + 3, z], h: [6, 3, 6], m: M_('#d9a868', 'plastic') }, B, 10); boxItem(items, c, P, F, { at: [68, y1 + 24, z], h: [1.4, 19, 1.4], m: BRASS }, B, 11); boxItem(items, c, P, F, { at: [58, y1 + 43, z], h: [11, 1.2, 1.2], m: BRASS }, B, 12); const q = W(F, [49, y1 + 38, z]); items.push({ d: depthKey(P, q) - 14, draw() { box(c, P, F, { at: [49, y1 + 41, z], h: [5, 2.4, 5], m: STEEL }, B); lamp(c, P, q, 34, '#ffdf9a', 0.85); } }); }
  }
  const LIDS = (c, at) => { mark(c, at, [[0, 0.3], [1, 0.3], [1, 0.5], [0, 0.5]], 'rgba(255,255,255,.35)'); };
  const RISEP = [44.6, 46.1]; // when each plate flips onto its end of the train: the back one, the front one
  function roomScene(b, c, T, P, X, Y, o = {}) {
    const sT = inRoom.at(T), F0 = carFrame(roomWay, sT, 0), hd = W(F0, [0, 16, 42]), on = rise(T, 9, 10.6); RL.points[0].at = W(F0, [0, 27, 0]); RL.points[0].power = 0.5 * on; RL.points[1].at = hd; RL.points[1].aim = D(F0, [0, -0.16, 1]); RL.points[1].power = 0.95 * on;
    const B = beams(RL, P.pos), items = [], fl = (x0, x1, z0, z1, m) => slate(b, P, [[x0, FLOOR, z0], [x1, FLOOR, z0], [x1, FLOOR, z1], [x0, FLOOR, z1]], UP, m, B);
    b.fillStyle = '#070a1c'; b.fillRect(-X - 40, -Y - 40, 2 * X + 80, 2 * Y + 80);
    // walls: papered in dark blue, a white skirting board
    const WALL = M_('#4a5a92', 'matte'), SKIRT = M_('#c9cfe2', 'plastic'), wallAt = (p, q, n) => { const N = 6; for (let i = 0; i < N; i++) { const a = mid(p, q, i / N), z = mid(p, q, (i + 1) / N); for (const [y0, y1, m] of [[FLOOR, 34, SKIRT], [34, 420, WALL], [420, 900, WALL]]) slate(b, P, [[a[0], y0, a[2]], [z[0], y0, z[2]], [z[0], y1, z[2]], [a[0], y1, a[2]]], n, m, B); } };
    wallAt([-860, 0, 1650], [660, 0, 1650], [0, 0, -1]); wallAt([-860, 0, -1050], [-860, 0, 1650], [1, 0, 0]); wallAt([660, 0, 1650], [660, 0, -1050], [-1, 0, 0]); wallAt([660, 0, -1050], [-860, 0, -1050], [0, 0, 1]);
    // the window: a night sky, a moon, the frame and two curtains
    const win = (z0, z1, y0, y1, f, e, w) => space.face(b, P, [[-859, y0, z0], [-859, y0, z1], [-859, y1, z1], [-859, y1, z0]], f, e, w);
    if (P.pos[0] > -850) { win(-660, -330, 190, 610, q => space.vfade(b, q, '#6f8ede', '#35509e', '#16245c')); const m = P.proj([-858, 500, -560]); if (m) { const r = 34 * P.f / m[2]; glow(b, m[0], m[1], r * 5, '#cfdcff', 0.7); disc(b, m[0], m[1], r, '#f4f7ff'); } for (const z of [-660, -495, -330]) win(z - 7, z + 7, 184, 616, '#cdd6f2'); for (const y of [190, 400, 610]) win(-667, -323, y - 7, y + 7, '#cdd6f2'); for (const [z0, z1] of [[-760, -640], [-350, -230]]) for (let i = 0; i < 8; i++) win(lerp(z0, z1, i / 8), lerp(z0, z1, (i + 1) / 8), 150, 660, i % 2 ? '#4c3a78' : '#5e4a90'); }
    // the floor: boards, the moonlight that lies on them in four panes, and the light of the train
    for (let i = 0; i < 26; i++) { const x = -860 + i * 58.5, col = ['#8a5e3e', '#7c5236', '#936646', '#825839'][i * 7 % 4]; for (let k = 0; k < 7; k++) fl(x, x + 58.5, -1050 + k * 386, -1050 + (k + 1) * 386, M_(col, 'plastic')); }
    for (let i = 1; i < 26; i++) { const x = -860 + i * 58.5; space.seg(b, P, [x, FLOOR, -1050], [x, FLOOR, 1650], 'rgba(6,4,14,.6)', 1.6); for (let k = 0; k < 4; k++) { const z = -1050 + (k + noise(i + k * 9)) * 675; space.seg(b, P, [x, FLOOR, z], [x + 58.5, FLOOR, z], 'rgba(6,4,14,.5)', 1.3); } }
    b.save(); b.globalCompositeOperation = 'lighter'; for (const i of [0, 1]) for (const k of [0, 1]) { const a = [-520 + i * 178, 0, -640 + k * 214], q = [[0, 0], [164, 0], [164, 198], [0, 198]].map(([x, z]) => [a[0] + x + z * 0.24, FLOOR + 0.1, a[2] + z]); space.face(b, P, q, 'rgba(92,120,206,.34)'); space.face(b, P, q.map((p, m) => [p[0] + (m === 0 || m === 3 ? 7 : -7), p[1], p[2] + (m < 2 ? 7 : -7)]), 'rgba(120,146,226,.2)'); } b.restore();
    // the bed at the far end, its quilt hanging down, and the dark under it with two dull red lamps
    if (P.view([0, 100, 1000])[2] > -400) { const bd = 1010; space.face(b, P, [[-600, FLOOR, bd], [500, FLOOR, bd], [500, 200, bd], [-600, 200, bd]], '#02020a'); space.face(b, P, [[-600, FLOOR + 0.2, bd - 190], [500, FLOOR + 0.2, bd - 190], [500, FLOOR + 0.2, bd], [-600, FLOOR + 0.2, bd]], q => space.vfade(b, q, 'rgba(2,2,10,0)', 'rgba(2,2,10,.75)', 'rgba(2,2,10,1)'));
      const e = 0.35 + 0.35 * sin(T * 1.2); for (const x of [-10, 14]) lamp(b, P, [x + 60, 20, bd + 60], 26, '#c02a2a', (0.35 + 0.5 * e) * rise(T, 30, 40)); for (let i = 0; i < 20; i++) for (let j = 0; j < 4; j++) { const x0 = -620 + i * 57, y0 = 84 + j * 46 + (j ? 0 : 10 * sin(i * 1.9)), w = 8 * sin(i * 1.2); slate(b, P, [[x0, y0, bd - 12 + w], [x0 + 57, y0, bd - 12 - w], [x0 + 57, 130 + j * 46, bd - 12 - w], [x0, 130 + j * 46, bd - 12 + w]], norm([0.2 * sin(i * 1.2), 0.1, -1]), M_(['#8a4a62', '#c79a56', '#4d6a94', '#5c8a70', '#d8c6a0'][(i * 2 + j * 3) % 5], 'cloth'), B); } box(b, P, { at: [-50, 285, 1330], R: turn(0, 0, 0) }, { h: [570, 26, 330], m: M_('#8fa0c8', 'cloth') }, B); }
    const G = { at: [0, 0, 0], R: turn(0, 0, 0) }, sun = RL.sun.dir;
    if (!o.bare) { const dark = [], sh = (F, at, h, a = 0.42) => shade(b, P, F, at, h, sun, FLOOR, a);
      for (const q of loose()) sh(q.F, [0, 0, 0], q.b.h); for (let i = 0; i < 3; i++) sh(carFrame(roomWay, sT, i), [0, 24, 0], [HW, 20, HL], 0.55); sh(G, [51, 2, -106], [27, 7, 132]); for (const h of HOUSE0()) sh(G, [h.x, h.n * 12, h.z], [h.w / 2, h.n * 11.5 + 5, h.d / 2]); }
    spill(b, P, [hd[0] + D(F0, [0, 0, 1])[0] * 80, FLOOR + 0.2, hd[2] + D(F0, [0, 0, 1])[2] * 80], 130, '#ffd890', 0.34 * on);
    track(b, P, items, roomLine(), T, B, 1.5, 2600);
    for (const q of loose()) { const v = P.view(q.F.at); if (v[2] > -30 && v[2] < 2400) items.push({ d: depthKey(P, q.F.at), draw: () => box(b, P, q.F, q.b, B) }); }
    for (const [M, at] of [[bigBall(), [330, FLOOR + 44, -520]], [rings(), [-700, FLOOR, 70]]]) items.push(model.item(b, P, M, { at }, RL, { beams: B }));
    for (const h of HOUSE0()) house(items, b, P, G, h, T, B, { real: 0, lit: 0 });
    platform(items, b, P, G, B, T);
    // the passengers wait with their luggage, and hop aboard
    SEATS.forEach(([x, z], i) => { const u = phase(T, HOP[i], HOP[i] + 1.1), e = ease(u); if (T > HOP[4] + 1.2) return; const a = WAITING[i], d = W(F0, [x, 14.8, z + 0.6]), p = u < 0.55 ? mid(a, [21, 21, d[2]], ease(u / 0.55)) : mid([21, 21, d[2]], d, ease((u - 0.55) / 0.45)); p[1] += u < 0.55 ? 13 * sin(u / 0.55 * PI) : 0; const look = T < 39 ? -2.4 + 0.3 * sin(T + i) : lerp(-2.0, 0, e), wait = u > 0 ? 0 : 1.2 * max(0, sin(T * 3 + i * 2)) * gate(T, 38, 39, 41, 42); peg(items, b, P, i, { at: [p[0], p[1] + wait, p[2]], R: turn(0.25 * sin(u * PI), look, 0) }, RL, B, { blink: blinkOf(i, T), smile: 0.4, bias: u > 0 && u < 1 ? 20 : 0 }); });
    platesOn(T, sT, roomWay).forEach((H, k) => { const t0 = RISEP[k], u = phase(T, t0, t0 + 1), e = ease(u), rest = { at: [k ? 36 : 38, 9 + 6.4, k ? 2 : -140], R: turn(0, k ? -0.9 : 0.5, 0) }, G1 = u >= 1 ? H : { at: add(mid(rest.at, H.at, e), UP, 34 * sin(u * PI)), R: mul(turn(0, (k ? -0.9 : 0.5) * (1 - e) + (k ? 0 : PI) * e, 0), turn(0, 0, tau * e)) }; if (T > 0) plateItem(items, b, P, k, G1, RL, B, T > t0 + 1 ? 0.7 * (1 - phase(T, t0 + 1, t0 + 2)) : 0, 14); if (T < t0 + 0.1) items.push({ d: depthKey(P, G1.at) - 15, draw: () => straps(b, P, G1, B, k) }); if (T > t0 + 1 && T < t0 + 1.6) items.push({ d: 0, draw: () => clink(b, P, H.at, T - t0 - 1, 16) }); });
    fullTrain(items, b, P, T, sT, roomWay, RL, B, { glass: o.glass, glassy: 1 });
    paint(items);
    // dust in the moonlight
    c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 130; i++) { const p = [-620 + 560 * noise(i) + 16 * sin(T * 0.3 + i), FLOOR + 300 * frac(noise(i + 3) - T * 0.012), -700 + 560 * noise(i + 6) + 14 * cos(T * 0.24 + i)], q = P.proj(p); if (q && q[2] < 1600) disc(c, q[0], q[1], clamp(1.1 * P.f / q[2], 0.5, 3.4), 'rgba(190,208,255,' + (0.16 + 0.3 * noise(i + 9)) + ')'); } c.restore();
  }
  // Sparks from metal meeting metal: a few short lines, falling.
  function clink(c, P, at, t, n = 26, col = '#ffe2a0') { if (t <= 0 || t > 1.1) return; c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) { const a = noise(i + n) * tau, v = 40 + 90 * noise(i + 3), f = u => [at[0] + cos(a) * v * u, at[1] + (70 * noise(i + 5) + 10) * u - 150 * u * u, at[2] + sin(a) * v * u], p = P.proj(f(t)), q = P.proj(f(max(0, t - 0.05))); if (p && q) line(c, [[p[0], p[1]], [q[0], q[1]]], rgba(i % 3 ? col : white, 1 - t / 1.1), clamp(1.1 * P.f / p[2], 0.8, 4)); } c.restore(); }

  // ---- The ride: what the windows show. ----
  const rideLine = lazy(() => lineOf(rideWay, onWay, -30, floor(SEDGE / PIECE), (j, s) => s < 60 ? -99 : undefined, kindOf, [2.4, 250])), homeLine = lazy(() => lineOf(rideWay, onWay, ceil((SLAND + 60) / PIECE), ceil((SEND + SHORT + 60) / PIECE), (j, s) => s > SEND - 160 ? -99 : undefined, kindOf, [2.4, 250]));
  const stolen = lazy(() => lineOf(rideWay, onWay, floor(SEDGE / PIECE), floor(SEDGE / PIECE) + 26, () => -99)); // the rails that were there, and are taken
  const roundLine = lazy(() => { const a = ceil((SEND + SHORT + 60) / PIECE), b = floor((ROUND + LAP - 185) / PIECE); return lineOf(rideWay, roundTrip, a, b, undefined, j => ['xylo', 'cubes', 'xylo', 'domino', 'ruler'][floor((j - a) / 8) % 5], [1.5, 150]); });
  const townOf = (S, seed, rows, share, when, o = {}) => { const F = rideWay.frame(S), out = []; for (const [sd, x0, n, len] of rows) for (let i = 0; i < n; i++) for (let k = 0; k < len; k++) { const r = seed + i * 13.7 + k * 5.3 + (sd > 0 ? 400 : 0), z = (k - (len - 1) / 2) * 84 + 20 * (noise(r + 4) - 0.5); if (noise(r) < 0.1 || (o.gap && sd === o.gap[0] && i < 2 && abs(z - o.gap[1]) < 62)) continue; const kind = i < 2 && sd === (o.gap?.[0] || 0) && abs(z - 40) < 230 ? share[0] + 0.01 : noise(r + 11), st = kind < share[0] ? -99 : kind < share[1] ? when(z, r) : 1e6; if (st > 1e5) continue; out.push({ x: sd * (x0 + i * 72 + 12 * noise(r + 2)), z, y: (o.hill || 0) * (x0 + i * 72), w: 42 + 20 * noise(r + 1), d: 42 + 16 * noise(r + 5), n: 2 + floor(noise(r + 3) * 2.5), fh: 23, col: floor(noise(r + 6) * 7), rc: floor(noise(r + 7) * 6), roof: ['gable', 'side', 'gable', 'side', 'cone'][floor(noise(r + 8) * 5)], seed: r, t: st, chim: noise(r + 9) > 0.4 }); } return { F, S, houses: out }; };
  const TOWNS = lazy(() => [
    { ...townOf(S1 - 70, 21, [[-1, 112, 4, 9], [1, 96, 3, 9]], [0.12, 0.5], (z, r) => 76.6 + 3.6 * noise(r + 20), { gap: [-1, 44] }), wake: [76.4, 80.4], pf: -1, bell: { x: -168, z: 44, y: FLOOR, seed: 5, col: 0, rc: 0, t: 77.6 } },
    { ...townOf(S2 - 60, 57, [[1, 118, 4, 10], [-1, 104, 2, 7]], [0.12, 0.8], (z, r) => 104.9 + 3 * noise(r + 20), { gap: [1, 40] }), wake: [104.6, 107.6], pf: 1 },
    { ...townOf(S3, 83, [[-1, 92, 4, 10], [1, 92, 4, 10]], [0.12, 0.94], (z, r) => onWay.when(S3 + z - 330) + 0.9 * noise(r + 20), { hill: 0.16 }), wake: [115.6, 121], snow: true }]);
  const region = s => s < LAKE[0] ? 'meadow' : s < LAKE[1] ? 'lake' : s < SNOW[0] ? 'shore' : s < SNOW[1] ? 'snow' : s < SEDGE ? 'dark' : s < SLAND ? 'void' : 'home';
  const QUILT = { meadow: ['#6f8f4a', '#c9a24a', '#58803f', '#a9b45c', '#8a6f42', '#7da058'], shore: ['#4c6a72', '#5c7a6c', '#6a7a86', '#48626e'], snow: ['#cfdcf2', '#bccbe8', '#dfe8f8', '#c6d3ec'], dark: ['#171122', '#130e1d', '#1b1428', '#110c19'], home: ['#7ea650', '#a9c062', '#8fb258', '#c8b45a', '#6f9a4c', '#b4c874'] };
  // Fields either side of the line, sewn together like the quilt on the bed.
  function fields(c, P, sT, H, B, T) {
    const s0 = max(-1100, floor((sT - 340) / 92)), k0 = floor((sT - 340) / 92), list = [];
    for (let k = k0; k < k0 + 34; k++) { const s = k * 92, g = region(s + 46); if (g === 'void' || g === 'home' || s < -1100) continue; const A = rideWay.frame(s), Z = rideWay.frame(s + 92.6); for (const sd of sides) for (let i = 0; i < 4; i++) { const xs = [16, 74, 210, 520, 1300], a = xs[i], b = xs[i + 1], hy = g === 'snow' ? 0.16 : 0, y = x => FLOOR - 0.6 + hy * max(0, x - 74), col = QUILT[g]; list.push({ g, sd, i, k, pts: [W(A, [sd * a, y(a), 0]), W(A, [sd * b, y(b), 0]), W(Z, [sd * b, y(b), 0]), W(Z, [sd * a, y(a), 0])], col: g === 'lake' ? null : col[floor(noise(k * 3.1 + i * 7 + (sd > 0 ? 50 : 0)) * col.length)] }); } list.push({ g, bed: true, k, pts: [W(A, [-16.5, FLOOR - 0.5, 0]), W(A, [16.5, FLOOR - 0.5, 0]), W(Z, [16.5, FLOOR - 0.5, 0]), W(Z, [-16.5, FLOOR - 0.5, 0])], col: g === 'snow' ? '#aebcd8' : g === 'dark' ? '#0f0b16' : g === 'lake' ? '#4a3c38' : '#7a6a54' }); }
    for (const q of list) q.d = depthKey(P, mid(q.pts[0], q.pts[2], 0.5)); list.sort((a, b) => b.d - a.d);
    for (const q of list) { const a = clamp(1.25 - q.d / 2900, 0, 1); if (a <= 0) continue; if (q.g === 'lake' && !q.bed) { space.face(c, P, q.pts, p => space.vfade(c, p, rgba(tint(H.mid, '#0c1c3c', 0.3), a), rgba(tint(H.low, '#16305e', 0.62), a), rgba(tint(H.mid, '#20447a', 0.5), a))); continue; }
      const up = q.pts, n = UP, m = M_(q.col, 'matte'); slate(c, P, up, n, m, B, { two: true, a }); if (q.d < 640 && !q.bed && q.g !== 'dark') { c.setLineDash([5 * P.f / q.d, 4 * P.f / q.d]); for (const [i, j] of [[0, 1], [1, 2]]) { const e = 0.03, u = mid(up[i], up[i === 0 ? 3 : 0], e), w = mid(up[j], up[j === 1 ? 2 : 3], e); space.seg(c, P, u, w, q.g === 'snow' ? 'rgba(120,140,190,.55)' : 'rgba(255,240,200,.5)', clamp(1.1 * P.f / q.d, 0.8, 3)); } c.setLineDash([]); } }
  }
  function water(c, P, sT, H, T, X, Y) { // the moon's path on the lake and the ripples, and lamps from the shore
    const a = gate(sT, LAKE[0] - 500, LAKE[0] - 100, LAKE[1] + 100, LAKE[1] + 500); if (a <= 0) return; c.save(); c.globalCompositeOperation = 'lighter'; const F = carFrame(rideWay, sT, 0), az = MOON;
    for (let i = 0; i < 420; i++) { const moon = i < 240, r = 70 + 2200 * noise(i * 1.7) ** 1.6, an = moon ? az + (noise(i * 3.1) - 0.5) * 0.2 * (1 + 200 / r) : noise(i * 3.1) * tau, p = [P.pos[0] + sin(an) * r, FLOOR - 0.4, P.pos[2] + cos(an) * r], l = inv(F, p), s = sT - HL + l[2]; if (s < LAKE[0] || s > LAKE[1] || abs(l[0]) < 24) continue; const q = P.proj(p); if (!q || q[2] < 20) continue; const w = P.f / q[2] * (4 + 12 * noise(i + 5)), tw = 0.5 + 0.5 * sin(T * (1 + noise(i)) + i); line(c, [[q[0] - w, q[1]], [q[0] + w, q[1]]], rgba(moon ? '#e6efff' : '#7e9cd8', a * tw * (moon ? 0.62 : 0.28)), clamp(1.6 * P.f / q[2], 0.8, 3.4)); } c.restore();
  }
  function boat(items, c, P, at, yaw, i, B, T) { const G = { at: add(at, UP, 1.2 * sin(T * 1.1 + i)), R: turn(0.03 * sin(T + i), yaw, 0.05 * sin(T * 0.8 + i)), k: 1.5 }, d = depthKey(P, G.at); if (d > 2400) return; items.push({ d, draw() { box(c, P, G, { at: [0, 3, 0], h: [6, 3.4, 15], m: M_(RAIN[i % 5], 'plastic'), ms: { 4: INNER } }, B); box(c, P, G, { at: [0, 22, 0], h: [0.7, 18, 0.7], m: INNER }, B); slate(c, P, [W(G, [0.8, 9, -13]), W(G, [0.8, 9, 0]), W(G, [0.8, 39, -0.5])], D(G, [1, 0, 0]), M_('#fbf2dc', 'cloth'), B, { two: true }); lamp(c, P, W(G, [0, 12, 10]), 26, '#ffd98a', 0.9); } }); }
  function gloom(items, c, P, at, r, a, i, back = 0) { const q = P.proj(at); if (!q || a <= 0.01 || abs(q[0]) > 1600) return; items.push({ d: back ? q[2] + back : max(64, q[2] - r * 0.4), draw: () => billow(c, gloomPic()[i % 3], q[0], q[1], min(900, r * P.f / q[2]), a, i) }); }
  // The Shadow Line's own train: black, shut, no lamp but the red pair in front, dragging its dark behind it.
  const ironWheel = lazy(() => { const iron = mats.metal('#4a4066', { metal: 0.5, rim: 1.2 }); return join(move(lathe([[0, -2], [8.4, -2], [8.6, 1], [7, 1.6], [6.6, 0.4], [3, 0.4], [2.6, 2.4], [0, 2.4]], 16, i => i === 6 || i === 5 ? mats.glow('#d8303f') : iron, { hard: true }), { turn: [0, 0, -PI / 2] }), ...[0, 1, 2].map(i => move(block(1, 14, 1.6, iron, { bevel: 0.2, y: -7 }), { at: [1.1, 0, 0], turn: [i * PI / 3, 0, 0] }))); });
  const rivalAt = T => { const u = T - RIVAL[0]; return onWay.at(T) - 420 + 105 * u + 6 * u * u; };
  function rival(items, c, P, T, L, B) {
    if (T < RIVAL[0] || T > 142.6) return; const s1 = rivalAt(T), COAL = mats.metal('#352c4c', { metal: 0.2, spec: 0.4, rim: 0.5, emit: 0.14 }), IRON = mats.metal('#5a4a7c', { metal: 0.2, spec: 0.4, rim: 0.4, emit: 0.1 }), over = s => 66 * (1 - rise(s, SEDGE - 190, SEDGE + 120));
    for (let i = 0; i < 5; i++) { const s = s1 - i * 88, F0 = rideWay.frame(s), F = { at: W(F0, [over(s), -3, 0]), R: F0.R }; if (depthKey(P, F.at) > 1900) continue; const SL = (c2, at, o) => { const w = max(0.8, o.px * 0.006); for (let k = 0; k <= 12; k++) { line(c2, [at(k / 12, 0), at(k / 12, 1)], 'rgba(4,2,10,.55)', w); for (const v of [0.08, 0.36, 0.92]) { const p = at((k + 0.5) / 12, v); disc(c2, p[0], p[1], w * 1.1, 'rgba(150,130,200,.6)'); } } for (let k = 0; k < 4; k++) { const a = 0.07 + k * 0.23, q = [[a, 0.48], [a + 0.05, 0.44], [a + 0.13, 0.44], [a + 0.18, 0.48], [a + 0.15, 0.74], [a + 0.03, 0.74]]; mark(c2, at, q.map(([x, y]) => [x + (x - a - 0.09) * 0.16, y + (y - 0.6) * 0.16]), '#0a0614'); const g = q.map(p => at(...p)), u = g.reduce((m, p) => min(m, p[1]), 1e9), d = g.reduce((m, p) => max(m, p[1]), -1e9); poly(c2, g, fade(c2, 0, u, 0, d, '#4a1c86', '#8a46dc', '#d6a0ff')); for (const m of [0.06, 0.12]) line(c2, [at(a + m, 0.44), at(a + m, 0.74)], '#0a0614', w * 2); } mark(c2, at, [[0, 0.2], [1, 0.2], [1, 0.25], [0, 0.25]], '#d23048'); mark(c2, at, [[0, 0.215], [1, 0.215], [1, 0.228], [0, 0.228]], '#ff8a94'); };
      items.push({ d: depthKey(P, F.at), draw() { box(c, P, F, { at: [0, 28, 0], h: [20, 22, 42], m: COAL, d: { 2: SL, 3: SL } }, B); box(c, P, F, { at: [0, 51, 0], h: [21.4, 1.4, 43], m: IRON }, B); box(c, P, F, { at: [0, 55, 0], h: [14, 3.4, 38], m: COAL }, B); for (let k = -3; k <= 3; k++) slate(c, P, [[0, 57, k * 11 - 4], [0, 57, k * 11 + 4], [0, 70, k * 11 - 3]].map(p => W(F, p)), D(F, [1, 0.2, 0]), IRON, B, { two: true }); const near = inv(F, P.pos)[0] > 0 ? 1 : -1; for (const z of [-28, -10, 10, 28]) paint(faces(c, P, ironWheel(), { at: W(F, [near * 21, 5.5, z]), R: mul(mul(F.R, turn(-s / 8, 0, 0)), near > 0 ? turn(0, 0, 0) : turn(0, PI, 0)) }, L, { beams: B })); if (!i) { slate(c, P, [[-20, 6, 42], [20, 6, 42], [9, 6, 74]].map(p => W(F, p)), UP, COAL, B, { two: true }); for (const sd of sides) slate(c, P, [[sd * 20, 6, 42], [sd * 9, 6, 74], [sd * 6, 40, 60], [sd * 20, 50, 42]].map(p => W(F, p)), D(F, [sd, 0.2, 0.3]), COAL, B, { two: true }); } } });
      if (!i) for (const sd of sides) { const p = W(F, [sd * 10, 24, 62]); items.push({ d: depthKey(P, p) - 30, draw: () => lamp(c, P, p, 44, '#ff2f3a', 0.6) }); }
      for (let k = 0; k < 5; k++) { const u = frac(T * 0.5 + k / 5 + i * 0.37), p = W(F, [(noise(k + i * 7) - 0.5) * 40, 60 + 60 * u, -60 * u]); gloom(items, c, P, p, 34 + 50 * u, 0.85 * (1 - u) * sin(min(1, u * 5) * PI / 2), k + i, 90); } }
  }
  const YES_L = lamps({ amb: 0.5, rim: '#cfd8ff', points: [{ at: [0, 0, 0], col: '#ffd6a0', power: 0, reach: 110 }, { at: [0, 0, 0], col: '#ffe2a8', power: 0, reach: 170, aim: [0, 0, 1], cone: 0.5, edge: 0.5 }, { at: [0, 0, 0], col: '#ffd6a0', power: 0, reach: 90 }] });
  function lightNow(H, T, F0) {
    const L = YES_L; L.amb = H.amb; L.sky = H.sky; L.ground = H.gr; L.sun = { dir: norm(H.dir), col: H.sun, power: H.pow }; L.haze = [H.far, 500, 3300, 0.86 * (1 - 0.4 * H.void)]; const dim = T > 129 && T < YES ? 0.5 + 0.5 * (1 - rise(T, 129, 131)) + 0.12 * sin(T * 2.2) : 1, night = clamp(1.4 - H.amb * 1.2, 0.25, 1);
    L.points[0].at = W(F0, [0, 35, -27]); L.points[0].power = 0.62 * dim * night * (1 - 0.35 * rise(T, YES, OPEN)); L.points[2].at = W(F0, [0, 35, 18]); L.points[2].power = L.points[0].power * 0.8; L.points[1].at = W(F0, [0, 15, 62]); L.points[1].aim = D(F0, [0, -0.12, 1]); L.points[1].power = 0.9 * night; return L;
  }
  // The world outside, in the order it hides itself: sky, ground, far to near things, the line. The train comes after.
  function outside(b, c, T, P, X, Y, sT, H, L, B, items) {
    sky(b, P, X, Y, H, T, 0); const dir = L.sun.dir, F0 = carFrame(rideWay, sT, 0);
    if (sT < SEDGE + 200) fields(b, P, sT, H, B, T);
    if (T > 60 && T < 141) for (const s of [SEDGE]) { const E = rideWay.frame(s); if (depthKey(P, E.at) < 2200) { const pts = []; for (let i = -20; i <= 20; i++) pts.push(W(E, [i * 34, FLOOR - 0.4, 10 * noise(i + 60) - 8])); for (let i = 0; i < 40; i++) space.seg(b, P, pts[i], pts[i + 1], 'rgba(150,110,210,.4)', 1.6); } }
    water(b, P, sT, H, T, X, Y);
    // the cloud sea under the gap, once the sky has opened
    const sea = gate(T, 146, 153, 168, 172); if (sea > 0) { const s0 = floor((sT - 300) / 70), col = quant(tint(H.mid, H.low, 0.4)); const cl = []; for (let k = s0; k < s0 + 44; k++) for (let i = 0; i < 4; i++) { const n = noise(k * 7.7 + i * 3), F = rideWay.frame(k * 70), p = W(F, [(n - 0.5) * 2600, -170 - 70 * noise(k + i * 9), 0]), q = P.proj(p); if (q && q[2] > 60 && abs(q[0]) < X + 700) cl.push([q, 130 + 130 * noise(k * 3 + i), (k + i) % 3]); } cl.sort((a, z) => z[0][2] - a[0][2]); for (const [q, r, i] of cl) { b.save(); b.translate(q[0], q[1]); b.scale(1.8, 0.62); billow(b, cloudOf(i, col), 0, 0, min(760, r * P.f / q[2]), 0.62 * sea * clamp(1.5 - q[2] / 2600, 0, 1)); b.restore(); } }
    if (sT > SEDGE - 100 && T >= 160) home(b, c, T, P, X, Y, H, L, B, items);
    // along the line: trees, poles and their wires, sails on the lake
    for (let k = floor((sT - 260) / 40); k < (sT + 2300) / 40; k++) { const s = k * 40, g = region(s); if (g === 'void' || g === 'home' || g === 'dark' || s < -900) continue; for (const sd of sides) { const n = noise(k * 5.1 + (sd > 0 ? 9 : 0)), F = rideWay.frame(s); const nearTown = [S1 - 70, S2 - 60, S3].some(q => abs(s - q) < 420) || (s > -260 && s < 700 && sd < 0);
        if (g === 'lake') { if (n > 0.9) boat(items, b, P, W(F, [sd * (90 + 500 * noise(k + 3)), FLOOR, 0]), F.yaw + 1.2 * noise(k), k, B, T); continue; }
        if (n < (g === 'snow' ? 0.15 : 0.42)) continue; const x = nearTown ? 430 + 400 * noise(k + 4) : 58 + 560 * noise(k * 2.3 + (sd > 0 ? 5 : 0)) ** 1.5, p = W(F, [sd * x, FLOOR + (g === 'snow' ? 0.16 * (x - 74) : 0), 0]), d = hypot(...sub(p, P.pos)); tree(items, b, P, p, 74 + 60 * noise(k + 8), g === 'snow' ? 'pine' : 'round', quant(tint(H.far, H.near, 0.3)), clamp(0.16 + (1 - H.amb) * 0.5 + d / 5200, 0, 0.86)); } }
    let last = null; for (let k = floor((sT - 200) / 120); k < (sT + 1500) / 120; k++) { const s = k * 120, g = region(s); if (g === 'void' || g === 'home' || s > SEDGE - 60) { last = null; continue; } if (abs(s - S1 + 30) < 150 || abs(s - S2 + 30) < 150) { last = null; continue; } const F = rideWay.frame(s), at = W(F, [44, 30, 0]), top = W(F, [44, 66, 0]); boxItem(items, b, P, F, { at: [44, 30, 0], h: [1.4, 38, 1.4], m: M_('#7c5a40', 'plastic') }, B); boxItem(items, b, P, F, { at: [44, 64, 0], h: [8, 1, 1], m: M_('#7c5a40', 'plastic') }, B); if (last) { const a = last, z = F; for (const x of [37, 51]) { const A = W(a, [x, 65.5, 0]), Z = W(z, [x, 65.5, 0]); let o = A; for (let i = 1; i <= 6; i++) { const u = i / 6, p = mid(A, Z, u); p[1] -= 9 * sin(u * PI); space.seg(b, P, o, p, 'rgba(24,20,34,.7)', 1.2); o = p; } } } last = F; }
    // the towns, their fog, their platforms
    const T0 = { at: rideWay.frame(0).at, R: rideWay.frame(0).R }; if (sT < 1500) for (const h of HOUSE0()) { shade(b, P, T0, [h.x, h.n * 12, h.z], [h.w / 2, h.n * 11.5, h.d / 2], dir, FLOOR, 0.22 * H.pow); house(items, b, P, T0, { ...h, y: FLOOR }, T, B, { real: 1, lit: 0.9 }); }
    for (const t of TOWNS()) { if (abs(sT - t.S) > 2700) continue; const w = rise(T, ...t.wake); for (const h of t.houses) { const hh = { ...h, y: h.y + FLOOR - (h.y ? 10 : 0) }; if (h.t < -50 || T > h.t + 1) shade(b, P, t.F, [h.x, h.n * 12 + h.y, h.z], [h.w / 2, h.n * 11.5, h.d / 2], dir, h.y + FLOOR, 0.2 * H.pow); house(items, b, P, t.F, hh, T, B, { real: 1, lit: h.t < -50 ? w : 1 }); }
      if (t.bell) bell(items, b, P, t.F, t.bell, T, B); if (t.pf) { items.push({ d: depthKey(P, W(t.F, [t.pf * 46, 1.5, 20])) + 40, draw() { box(b, P, t.F, { at: [t.pf * 46, 1.5, 20], h: [22, 7, 120], m: M_('#b8a48c', 'plastic'), ms: { 4: M_('#cbb89c', 'plastic') } }, B); const ln = (x0, z0, x1, z1, col, w) => space.seg(b, P, W(t.F, [t.pf * x0, 8.7, z0]), W(t.F, [t.pf * x1, 8.7, z1]), col, w); if (P.pos[1] < 9) return; for (let i = 1; i < 10; i++) ln(24, -100 + i * 24, 68, -100 + i * 24, 'rgba(90,70,60,.35)', 1.6); for (const x of [38.6, 53]) ln(x, -100, x, 140, 'rgba(90,70,60,.35)', 1.6); space.face(b, P, [[28, -100], [32.4, -100], [32.4, 140], [28, 140]].map(([x, z]) => W(t.F, [t.pf * x, 8.8, z])), css(shine(M_('#e8b72e', 'plastic'), UP, W(t.F, [30, 8, 0]), B))); for (let i = 0; i < 40; i++) ln(28.8, -98 + i * 6, 31.6, -98 + i * 6, 'rgba(120,80,20,.4)', 1.4); } });
        { const bench = [t.pf * 60, 0, -24]; for (const [y, h] of [[13, [4, 0.8, 15]], [10.5, [1, 1.8, 12]]]) boxItem(items, b, P, t.F, { at: [bench[0], y, bench[2]], h, m: M_('#8a5a3a', 'plastic') }, B); boxItem(items, b, P, t.F, { at: [bench[0] + t.pf * 4, 17.6, bench[2]], h: [0.7, 3.4, 15], m: M_('#8a5a3a', 'plastic') }, B); }
        for (const z of [-66, 134]) { boxItem(items, b, P, t.F, { at: [t.pf * 60, 30, z], h: [1.2, 22, 1.2], m: DARK }, B); const q = W(t.F, [t.pf * 54, 50, z]); items.push({ d: depthKey(P, q) - 6, draw: () => lamp(b, P, q, 40, '#ffdf9a', 0.15 + 0.75 * w) }); } }
      for (let i = 0; i < 46; i++) { const sd = i % 2 ? 1 : -1, n = noise(i * 3 + t.S), p = W(t.F, [sd * (56 + 330 * noise(i + 5)) * (1 + 0.5 * w), 6 + 30 * n + 120 * w * n + 6 * sin(T * 0.4 + i), (noise(i + 9) - 0.5) * 860]); gloom(items, b, P, p, 70 + 60 * n, 0.8 * (1 - w) ** 1.2, i); } }
    if (abs(sT - S2) < 2400) beacon(items, b, P, W(TOWNS()[1].F, [176, FLOOR, 40]), T, rise(T, 106.4, 108), L, B);
    if (sT > SNOW[0] - 500 && sT < SEDGE) for (let i = 0; i < 44; i++) { const s = SDARK + 60 + i * 34, F = rideWay.frame(s), sd = i % 2 ? 1 : -1; gloom(items, b, P, W(F, [sd * ((sd > 0 ? 190 : 50) + 260 * noise(i + 2)), 8 + 26 * noise(i), 0]), 60 + 60 * noise(i + 7), 0.75, i); }
    track(b, P, items, rideLine(), T, B, 1.8, 2300);
    if (T < 146) { // the rails past the edge lift off the ground behind the black train, and go with it
      const s1 = T > RIVAL[0] ? rivalAt(T) - 380 : -1e6; for (const q of stolen()) { const t = T - 136.4 - (q.s - SEDGE) / 260; if (t > 0) { q.gone = 1; const F = q.F, u = min(1, t / 2.6); q.move = () => u >= 1 ? null : ({ at: W(F, [(q.n[0] - 0.5) * 260 * u, 150 * sin(u * 2.4) * (0.4 + q.n[1]) - 60 * u * u, 520 * u * u]), R: mul(F.R, turn(q.spin[0] * u * 3, q.spin[1] * u * 2, q.spin[2] * u * 3)) }); } else q.gone = 0; } track(b, P, items, stolen(), T, B, 1.8, 1500); }
    rival(items, b, P, T, L, B);
    if (sT > SEDGE - 200 && T < 166) boards(b, P, items, T, sT, B);
    // snow, blown past
    const sn = gate(sT, SNOW[0] - 300, SNOW[0] + 200, SNOW[1] - 100, SNOW[1] + 300); if (sn > 0) items.push({ d: 60, draw() { b.fillStyle = 'rgba(246,250,255,' + 0.9 * sn + ')'; b.beginPath(); for (let i = 0; i < 420; i++) { const l = [(noise(i) - 0.5) * 520, 130 * frac(noise(i + 4) - T * (0.12 + 0.08 * noise(i + 8))), 420 * frac(noise(i + 2) - sT / 420) - 90]; if (abs(l[0]) < 24 && l[2] < 6 && l[2] > -250) continue; l[0] += 12 * sin(T + i); const q = P.proj(W(F0, l)); if (!q) continue; const r = clamp(0.8 * P.f / q[2], 0.6, 6); b.moveTo(q[0] + r, q[1]); b.arc(q[0], q[1], r, 0, tau); } b.fill(); } });
  }
  // The whole ride scene: the world, the train in it, and what is in the air between.
  function rideScene(b, c, T, P, X, Y, o = {}) {
    const sT = trainAt(T), H = hour(T), F0 = carFrame(rideWay, sT, 0), L = lightNow(H, T, F0), B = beams(L, P.pos), items = [];
    outside(b, c, T, P, X, Y, sT, H, L, B, items); const S = T > SPENT - 6; for (let i = 0; i < (T > 151 ? 2 : 3); i++) if (region(sT) !== 'void') shade(b, P, carFrame(rideWay, sT, i), [0, 24, 0], [HW, 20, HL], L.sun.dir, FLOOR, 0.3 * H.pow);
    const own = []; if (T < LOCK[0]) platesOn(T, sT, rideWay).forEach((G, k) => plateItem(own, b, P, k, G, L, B)); fullTrain(own, b, P, T, sT, rideWay, L, B, { glass: o.glass ?? false }); items.push(...own); paint(items);
  }

  // ---- The last stop: home. The world is laid out round the robot, which faces -z; the line runs past it along +x. ----
  const riseAt = (x, z) => max(0, hypot(x, z - 224) - 640) * 0.17 * rise(z, 60, 520); // hills behind the town, none in front
  const HOMES = lazy(() => { const out = [], line0 = [...homeLine(), ...roundLine()].map(q => q.F.at); for (let gx = -13; gx <= 15; gx++) for (let gz = -9; gz <= 17; gz++) { const r = gx * 17.3 + gz * 7.1 + 900, x = gx * 76 + 22 * (noise(r) - 0.5), z = gz * 78 + 60 + 22 * (noise(r + 1) - 0.5); if (noise(r + 2) < 0.3 || (abs(x) < 165 && z > -210 && z < 150) || (z < -150 && x > -640 && x < 760) || line0.some(p => hypot(p[0] - x, p[2] - z) < 74) || hypot(x, z - 224) > 1050 * (0.72 + 0.4 * noise(r + 3))) continue; if (noise(r + 11) < 0.34) { out.push({ tree: true, x, z, s: 70 + 50 * noise(r + 4) }); continue; } out.push({ x, z, y: FLOOR + riseAt(x, z), w: 42 + 20 * noise(r + 4), d: 42 + 16 * noise(r + 5), n: 2 + floor(noise(r + 6) * 2.4), fh: 23, col: floor(noise(r + 7) * 7), rc: floor(noise(r + 8) * 6), roof: ['gable', 'side', 'gable', 'side', 'cone'][floor(noise(r + 9) * 5)], seed: r, t: -99, chim: noise(r + 10) > 0.4 }); } return out; });
  const G0 = { at: [0, 0, 0], R: turn(0, 0, 0) };
  const gateF = lazy(() => rideWay.frame(JOIN - 420));
  function home(b, c, T, P, X, Y, H, L, B, items) {
    if (depthKey(P, [0, 0, 0]) > 5200) return; const dir = L.sun.dir, hz = P.proj([0, 0, 0]);
    // the land, sewn from fields, with hills behind
    const cells = []; for (let i = -9; i < 13; i++) for (let k = -7; k < 13; k++) { const x = i * 130, z = k * 130 + 40, m = [x + 65, FLOOR, z + 65], far = hypot(m[0], m[2] - 224); if (far > 1500 + 160 * noise(i * 3 + k)) continue; const v = P.view(m); if (v[2] < -160 || abs(v[0]) > max(0, v[2]) * 2 + 260) continue; const y = (a, e) => FLOOR - 0.7 + riseAt(a, e); cells.push([hypot(...v), [[x, y(x, z), z], [x + 130.6, y(x + 130, z), z], [x + 130.6, y(x + 130, z + 130), z + 130.6], [x, y(x, z + 130), z + 130.6]], QUILT.home[floor(noise(i * 7.1 + k * 3.3) * 6)]]); }
    cells.sort((p, q) => q[0] - p[0]); for (const [d, pts, col] of cells) { slate(b, P, pts, UP, M_(col, 'matte'), B, { two: true }); if (d < 900) { b.setLineDash([5 * P.f / d, 4 * P.f / d]); for (const [i, j] of [[0, 1], [1, 2]]) space.seg(b, P, mid(pts[i], pts[(i + 3) % 4], 0.03), mid(pts[j], pts[i ? 3 : 2], 0.03), 'rgba(255,244,210,.5)', clamp(1.1 * P.f / d, 0.7, 2.6)); b.setLineDash([]); } }
    const roads = [...homeLine(), ...roundLine()]; for (const q of roads) { const v = P.view(q.F.at); if (v[2] < 10 || v[2] > 2600) continue; space.face(b, P, [[-17, -12.4], [17, -12.4], [17, 12.4], [-17, 12.4]].map(([x, z]) => W(q.F, [x, FLOOR + 0.2, z])), css(shine(M_('#c9b48c', 'matte'), UP, q.F.at, B))); }
    for (const h of HOMES()) if (!h.tree) shade(b, P, G0, [h.x, h.y + h.n * 12, h.z], [h.w / 2, h.n * 11.5 + 4, h.d / 2], dir, h.y, 0.24 * H.pow, '#2a2440'); else shade(b, P, G0, [h.x, h.s * 0.6, h.z], [h.s * 0.25, h.s * 0.25, h.s * 0.25], dir, FLOOR, 0.2 * H.pow, '#2a2440');
    if (T < 200) robotShade(b, P, T, L);
    for (const h of HOMES()) h.tree ? tree(items, b, P, [h.x, FLOOR + riseAt(h.x, h.z), h.z], h.s, noise(h.x) > 0.45 ? 'blossom' : 'round', quant(tint(H.far, H.near, 0.3)), clamp((1 - H.amb) * 0.5 + hypot(h.x - P.pos[0], h.z - P.pos[2]) / 6500, 0, 0.8)) : house(items, b, P, G0, h, T, B, { real: 1, lit: 0.9 - 0.6 * rise(T, 196, 226) });
    bell(items, b, P, G0, { x: 236, z: 170, y: FLOOR, seed: 3, col: 4, rc: 1, t: -99 }, T, B, { lit: 0.8 });
    // the platform in front of the line, and its lamps; the way in through a red gate
    boxItem(items, b, P, G0, { at: [6, 1.5, -224], h: [104, 7, 22], m: M_('#c4ae90', 'plastic'), ms: { 4: M_('#e0cda8', 'plastic') }, d: { 0: LIDS } }, B, -70); for (const x of [-92, 104]) { boxItem(items, b, P, G0, { at: [x, 30, -238], h: [1.2, 22, 1.2], m: DARK }, B); const q = [x, 52, -232]; items.push({ d: depthKey(P, q) - 6, draw: () => { box(b, P, { at: q, R: turn(0, 0, 0) }, { h: [4, 2.2, 7], m: DARK }, B); lamp(b, P, [q[0], q[1] - 4, q[2]], 34, '#ffdf9a', 0.8 * (1 - rise(T, 200, 224) * 0.7)); } }); }
    const GT = gateF(); for (const sd of sides) boxItem(items, b, P, GT, { at: [sd * 31, 40, 0], h: [3.4, 46, 3.4], m: M_('#d2382e') }, B); boxItem(items, b, P, GT, { at: [0, 86, 0], h: [46, 3.8, 4.6], m: M_('#d2382e'), ms: { 4: DARK } }, B, 6); boxItem(items, b, P, GT, { at: [0, 72, 0], h: [37, 2.6, 3], m: M_('#d2382e') }, B, 5);
    track(b, P, items, homeLine(), T, B, 1.8, 2600); if (T > LETGO - 3) track(b, P, items, roundLine(), T, B, 1.8, 2600); if (T > LETGO - 8) lastPiece(items, b, P, T, B);
    robot(items, b, P, T, L, B);
    // birds go up when it kneels
    for (const [t0, n, p0] of [[KNEEL[1] - 0.6, 22, [-240, 60, 60]], [KNEEL[1] - 0.4, 18, [260, 60, 40]], [CLOSE, 24, [120, 70, 300]]]) { const t = T - t0; if (t > 0 && t < 10) items.push({ d: 400, draw() { b.beginPath(); for (let i = 0; i < n; i++) { const r = noise(i * 3 + t0), q = P.proj([p0[0] + 160 * (r - 0.5) + 60 * t * (r - 0.3), p0[1] + (36 + 30 * r) * t, p0[2] + 160 * (noise(i + 2) - 0.5) + 40 * t * (noise(i + 7) - 0.5)]); if (!q) continue; const k = 5 * P.f / q[2], f = 0.8 * sin(T * (9 + 3 * r) + i); b.moveTo(q[0] - k, q[1] - k * f); b.quadraticCurveTo(q[0] - k * 0.4, q[1] - k * 0.2, q[0], q[1]); b.quadraticCurveTo(q[0] + k * 0.4, q[1] - k * 0.2, q[0] + k, q[1] - k * f); } b.strokeStyle = 'rgba(60,50,80,' + 0.85 * (1 - rise(t, 6, 10)) + ')'; b.lineWidth = 2; b.stroke(); } }); }
  }
  // The gap in the circle, and the one piece that closes it: a bar of every colour, with a click.
  const lastF = lazy(() => rideWay.frame(floor(LASTS / PIECE) * PIECE + 12));
  function lastPiece(items, c, P, T, B) {
    const F = lastF(), t0 = CLOSE - 1.5, u = phase(T, t0, CLOSE), e = ease(u), rest = [-64, 30, -30], bars = RAIN.map((col, i) => ({ at: [0, -2.6, -9.6 + i * 4.8], h: [18.5, 0.8, 2.1], m: M_(col), d: { 4: PINS } })), G = { at: W(F, [rest[0] * (1 - e), 70 * (1 - e) + 26 * sin(u * PI), rest[2] * (1 - e)]), R: mul(F.R, turn(2 * (1 - e), tau * (1 - e), 1.2 * (1 - e))) };
    if (u > 0) items.push({ d: depthKey(P, G.at) - 14, draw() { for (const b of [...bars, ...RAILS]) box(c, P, G, b, B); const w = T - CLOSE; if (w > 0 && w < 1.6) { lamp(c, P, W(F, [0, 3, 0]), 90, '#fff0b8', 0.9 * (1 - w / 1.6)); clink(c, P, W(F, [0, 2, 0]), w, 34); } } });
  }

  // ---- The robot. It has 34 parts until the plates are on its fists. ----
  const rigA = lazy(() => robotRig(34)), rigB = lazy(() => robotRig(35)), PLACE = { x: 0, y: FLOOR, z: 0, yaw: 0, scale: 1 };
  const REST = {}, sym = (o) => { const p = { ...o }; for (const k in o) if (k.endsWith('L')) { const r = o[k]; p[k.slice(0, -1) + 'R'] = [r[0], -(r[1] || 0), -(r[2] || 0)]; } return p; };
  const SQUAT = sym({ chest: [-0.92, 0, 0], head: [-0.1, 0, 0], legL: [2.02, 0, 0.42], shinL: [-2.28, 0, 0.1], footL: [0.26, 0, -0.3], armL: [1.1, 0, 0.3], foreL: [0.3, 0, 0] });
  const poseMix = (a, b, u) => { const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const p = a[k] || [0, 0, 0], q = b[k] || [0, 0, 0]; o[k] = [0, 1, 2].map(i => lerp(p[i] || 0, q[i] || 0, u)); } return o; };
  function fistsAt(T) { // where the wrists are and how far they are the train's: the front fist, the rear fist
    const sT = trainAt(T), hold = [LOCK[0], LOCK[1]], P0 = platesOn(T, min(sT, T > LETGO - 1 ? SEND + SHORT - SAY : sT), rideWay), out = []; for (const k of [1, 0]) { const G = P0[k], in1 = rise(T, GRAB[0] + (k ? 0 : 0.7), GRAB[1]), press = rise(T, hold[k ? 0 : 1] - 0.55, hold[k ? 0 : 1]), dirX = k ? 1 : -1; const lift = k ? rise(T, BACK[1] + 0.1, LETGO - 0.2) : rise(T, LETGO + 0.3, LETGO + 1.6), off = add(G.at, [dirX * (34 * (1 - press) + 40 * lift + (k ? 0 : 26 * rise(T, LETGO - 0.12, LETGO + 0.16))), 44 * lift + 60 * (1 - in1), 26 * lift + 30 * (1 - in1)]); out[k] = { at: off, w: in1 * (1 - rise(T, STAND[0] - 0.4, STAND[0] + 1.6)), G, press }; } return out;
  }
  const basis = (d, h) => { const y = norm(d), x = norm(cross(y, h)), z = cross(x, y); return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]; }, trans = R => [R[0], R[3], R[6], R[1], R[4], R[7], R[2], R[5], R[8]];
  let jT = -1, jJ = null;
  function robotJ(T) {
    if (jT === T) return jJ; const sq = rise(T, KNEEL[0], KNEEL[1]) * (1 - rise(T, STAND[0], STAND[1])), look = gate(T, 183.4, 185, KNEEL[0], KNEEL[1]), see = gate(T, 205, 206.4, 210, 212), go = gate(T, LETGO, LETGO + 0.6, LETGO + 1.6, LETGO + 3), P1 = poseMix(REST, SQUAT, sq); P1.head = add(P1.head || [0, 0, 0], [-0.42 * look - 0.12 * see, 0.42 * look - 0.75 * go + 0.4 * gate(T, 226, 228, 229, 230), 0.1 * see]); P1.chest = add(P1.chest || [0, 0, 0], [0.03 * sin(T * 0.9) * sq, 0, 0]);
    const rig = rigA(), pl = { ...PLACE, z: 34 * sq }, J = rig.solve(pl, P1), F = fistsAt(T);
    for (const [s, k, sd] of [['L', 1, 1], ['R', 0, -1]]) { const f = F[k]; if (f.w <= 0) continue; const hr = turn(0, sd * PI / 2, 0), wrist = sub(f.at, app(hr, [-sd * 1, -11, -5])), S = J['arm' + s].at, l1 = hypot(16, 92), l2 = hypot(1, 69); let d = sub(wrist, S), l = hypot(...d); const reach = l1 + l2 - 1; if (l > reach) { d = d.map(v => v * reach / l); l = reach; }
      const w0 = J['hand' + s].at, target = add(S, d), wr = mid(w0, target, f.w), dd = sub(wr, S), L = min(reach, hypot(...dd)), n = norm(dd), a = Math.acos(clamp((l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), -1, 1)), hint = norm([sd * 1, 0.35, 0.5]), side = norm(sub(hint, n.map(v => v * dot(hint, n)))), el = add(add(S, n, l1 * cos(a)), side, l1 * sin(a)), e0 = J['fore' + s].at, E = f.w < 1 ? mid(e0, el, f.w) : el;
      const setBone = (b, from, to, rest) => { const q = sub(to, from), R = mul(basis(q, side), trans(basis(rest, [sd, 0, 0]))); J[b] = { at: from, R, scale: 1 }; }; setBone('arm' + s, S, E, [sd * 16, -92, 0]); setBone('fore' + s, E, wr, [-sd, -69, 0]); J['hand' + s] = { at: wr, R: f.w >= 1 ? hr : mul(J['fore' + s].R, turn(0, 0, 0)), scale: 1 }; if (f.w < 1 && f.w > 0) J['hand' + s].R = turn(0, sd * PI / 2 * f.w, 0); }
    jT = T; return jJ = J;
  }
  function robotShade(c, P, T, L) { const rig = rigA(); rig.shadow(c, P, PLACE, null, L, { J: robotJ(T), level: FLOOR + 0.4, a: 0.34, size: 0.03, rays: 3, col: '#2a2440', reach: 2600 }); }
  const looks = lazy(() => robotLook()), looks2 = lazy(() => plateLook());
  function robot(items, c, P, T, L, B) {
    const J = robotJ(T); if (P.view([0, 200, 0])[2] < -300) return; const kind = T >= FIT[1] - 0.2 ? rigB() : rigA(); items.push(...kind.faces(c, P, PLACE, null, L, { J, look: looks(), beams: B }));
    if (T >= LOCK[0]) [['R', 0, -1], ['L', 1, 1]].forEach(([s, k, sd]) => { const t = T - LOCK[k ? 0 : 1], h = J['hand' + s]; const G = t >= 0 ? { at: add(h.at, app(h.R, [-sd * 1, -11, -5])), R: h.R } : platesOn(T, trainAt(T), rideWay)[k]; const o = []; plateItem(o, c, P, k, G, L, B, t > 0 ? 0.6 * rise(t, 0, 0.25) * (1 - phase(t, 0.3, 2)) : 0, 26); items.push(...o); if (t > 0 && t < 1.1) items.push({ d: depthKey(P, G.at) - 60, draw: () => clink(c, P, G.at, t, 40) }); });
  }

  // ---- Where we stand. Shots before the ride are in the bedroom's places or the lead car's own (car); in the ride they are
  // all the car's own, so we never leave the train until it has no walls; at the last stop they are the town's. A shot with
  // w and h shows at least that much round its target; otherwise f is the lens. ----
  let vX = 700, vY = 500; const wide = () => vX > vY * 1.05, pick = (a, b) => wide() ? a : b;
  const lens = (at, to, w, h) => ({ at, to, f: hypot(...sub(to, at)) * min(2 * vX / w, 2 * vY / h) }), cam = (at, to, f = 620) => ({ at, to, f: f * (wide() ? 1 : 0.86) });
  const half = (a, b, u) => ({ at: mid(a.at, b.at, u), to: mid(a.to, b.to, u), f: exp(lerp(Math.log(a.f), Math.log(b.f), u)) });
  function dolly(keys, t) { let i = 0; while (i < keys.length - 1 && t > keys[i + 1][0]) i++; if (i >= keys.length - 1) return keys[keys.length - 1][1]; const [a, p] = keys[i], [b, q] = keys[i + 1]; return half(p, q, ease(phase(t, a, b))); }
  function roomCam(T) { // [the frame it is in, the shot]
    const sT = inRoom.at(T), F0 = carFrame(roomWay, sT, 0), F1 = carFrame(roomWay, sT, 1), R = G0;
    if (T < KEYON + 0.4) return [R, dolly([[0, lens([330, 300, -560], [-420, 120, -420], pick(980, 620), 660)], [KEYON + 0.4, lens([-40, 120, -560], [-400, 40, -440], pick(420, 270), 270)]], T)];
    if (T < 10.7) return [F1, dolly([[KEYON + 0.4, lens([-120, 96, 110], [0, 66, 4], pick(170, 112), 112)], [10.7, lens([-104, 70, 96], [0, 58, 10], pick(170, 112), 116)]], T)];
    if (T < 15.6) return [F0, dolly([[10.7, lens([-44, 26, 168], [0, 6, 66], pick(230, 150), 120)], [15.6, lens([-70, 40, 176], [0, 8, 50], pick(280, 190), 150)]], T)];
    if (T < 21) return [F0, dolly([[15.6, lens([92, 20, 96], [0, 12, 22], pick(240, 160), 120)], [21, lens([104, 34, 60], [0, 14, 10], pick(280, 190), 140)]], T)];
    if (T < 35.6) return [R, dolly([[21, lens([120, 150, -760], [-240, 0, -400], pick(860, 560), 600)], [29, lens([-240, 760, -760], [-255, 0, -385], pick(900, 640), 640)], [32.6, lens([-150, 700, -560], [-230, 0, -350], pick(960, 640), 660)], [35.6, lens([60, 420, -120], [-110, 0, -260], pick(820, 540), 560)]], T)];
    if (T < 42) return [R, dolly([[35.6, lens([220, 120, 170], [10, 6, -110], pick(480, 300), 320)], [42, lens([170, 58, 90], [24, 14, -52], pick(270, 176), 170)]], T)];
    if (T < LEAVE + 0.2) return [R, dolly([[42, lens([170, 58, 90], [24, 14, -52], pick(270, 176), 170)], [44.4, lens([146, 44, 70], [22, 14, -46], pick(230, 150), 140)], [LEAVE + 0.2, lens([140, 40, 96], [14, 14, -6], pick(220, 150), 140)]], T)];
    return [F0, dolly([[LEAVE + 0.2, lens([170, 36, 10], [0, 25, -6], pick(260, 150), 130)], [THROUGH[0], lens([118, 30, 12], [0, 25.4, 4], pick(170, 118), 96)], [THROUGH[1] - 0.6, cam([25, 27, 3.6], [-60, 26, 7], 640)], [THROUGH[1], cam([15, 27.4, 1], [-60, 26, 14], 600)]], T)];
  }
  // On a tall screen the eye sits nearer the glass, so that the world outside gets most of the picture.
  const RAILVIEW = () => cam([0, 28.4, pick(-11, 2)], [0, pick(21, 19), 80], 640), MASTER = () => cam([0, 30.4, pick(-32.5, -11)], [0, pick(26.5, 27), 40], 610), SIDE = (sd, z, y = 28) => cam([sd * pick(-9, 1), 28.4, pick(-10, 3.4)], [sd * 76, y, pick(z, z * 0.6)], 600);
  const GLASS = (sd, z, y = 29) => cam([sd * 11.4, 27.8, 2], [sd * 84, y, z], 560); // leaning to the window, between two of the passengers
  function rideCam(T) {
    const D_ = keys => dolly(keys, T);
    if (T < 73.6) return D_([[THROUGH[1], cam([15, 27.4, 1], [-60, 26, 14], 600)], [59.6, cam([5, 28, pick(-12, -8)], [-46, 25, 52], 600)], [63.2, cam([0, 29.6, pick(-26, -9)], [0, 26, 60], 610)], [69.4, RAILVIEW()], [71.4, cam([0, 27.6, pick(6, 13)], [0, 9, 92], 600)], [73.6, cam([0, 27.6, pick(10, 15)], [-14, 12, 90], 600)]]);
    if (T < 81.2) return D_([[73.6, SIDE(-1, 34)], [75.4, SIDE(-1, 30)], [77.4, GLASS(-1, 6)], [81.2, GLASS(-1, 16)]]);
    if (T < 85) return D_([[81.2, cam([3, 29, pick(-19, -7)], [-20, 33, 44], 600)], [85, cam([0, 30, pick(-14, -2)], [0, 37, 44], 640)]]);
    if (T < 91.6) return D_([[85, MASTER()], [91.6, cam([-2, 29.6, pick(-20, -4)], [10, 25, 50], 610)]]);
    if (T < 102.4) return D_([[91.6, SIDE(1, 58, 24)], [94.2, GLASS(1, 44, 24)], [97.8, GLASS(1, 52, 24)], [102.4, cam([-2, 28, pick(2, 8)], [30, 20, 70], 600)]]);
    if (T < 108.6) return D_([[102.4, SIDE(1, 40)], [103.6, SIDE(1, 36)], [105.4, GLASS(1, 10)], [108.6, GLASS(1, 18)]]);
    if (T < 111.8) return D_([[108.6, cam([-3, 29, pick(-19, -7)], [20, 33, 44], 600)], [111.8, cam([0, 30, pick(-14, -2)], [0, 37, 44], 640)]]);
    if (T < 123.6) return D_([[111.8, MASTER()], [116.4, cam([0, 29, pick(-20, -4)], [0, 29, 60], 560)], [120, cam([0, 28.4, pick(-8, 5)], [0, 27, 70], 540)], [123.6, cam([0, 28.2, pick(-14, -2)], [0, 33, 50], 600)]]);
    if (T < 128.6) return D_([[123.6, cam([-1, 27.4, 27], [1, 24.6, -20], pick(600, 720))], [128.6, cam([-5, 27, 25], [6, 24.6, -14], pick(640, 760))]]);
    if (T < 134) return D_([[128.6, SIDE(1, 28)], [130.6, GLASS(1, 0)], [134, GLASS(1, 46)]]);
    if (T < 140) return D_([[134, cam([-1, 28, pick(-4, 6)], [16, 20, 80], 600)], [136.4, cam([0, 27.6, pick(8, 13)], [0, 11, 100], 600)], [140, cam([0, 27.6, pick(6, 12)], [0, 6, 90], 600)]]);
    if (T < YES - 0.2) return D_([[140, MASTER()], [YES - 0.2, cam([0, 27, -28], [0, 30, 30], 620)]]);
    if (T < 147.2) return D_([[YES - 0.2, cam([0, 20.4, -17], [0, 50, 12], 560)], [147.2, cam([0, 21, -24], [0, 47, 22], 540)]]);
    if (T < 160) return D_([[147.2, cam([0, 26, -31], [0, 33, 50], 520)], [150.4, cam([0, 31, -40], [0, 31, 60], 520)], [152.6, cam([74, 52, -46], [0, 24, 50], 540)], [156, cam([112, 88, -140], [0, 14, 34], 560)], [160, cam([96, 92, -190], [0, 14, 40], 580)]]);
    if (T < 166.8) return D_([[160, lens([-150, 26, 150], [0, 20, -20], pick(330, 200), 190)], [166.8, lens([-190, 60, 60], [0, 20, -30], pick(360, 220), 210)]]);
    if (T < 176.4) return D_([[166.8, cam([3, 40, -56], [0, 58, 220], 700)], [176.4, cam([6, 36, -36], [-60, 90, 300], 640)]]);
    return D_([[176.4, lens([170, 62, 30], [0, 34, -66], pick(300, 190), 180)], [180, lens([150, 46, -30], [0, 44, -72], pick(230, 150), 140)], [184, lens([170, 40, 40], [0, 36, -30], pick(300, 190), 170)]]);
  }
  function homeCam(T, fit) {
    const D_ = keys => dolly(keys, T);
    if (T < 191.6) return D_([[184, lens([-250, 36, -520], [-50, 150, -60], pick(640, 430), 520)], [186.6, lens([-220, 34, -560], [-20, 250, 0], pick(760, 460), 610)], [191.6, lens([-170, 60, -600], [0, 116, -60], pick(620, 440), 440)]]);
    if (T < 201.6) return D_([[191.6, lens([-40, 74, -520], [-30, 74, -150], pick(420, 320), 260)], [198, lens([120, 40, -330], [40, 22, -176], pick(190, 140), 120)], [199.6, lens([112, 36, -320], [34, 20, -176], pick(180, 134), 116)], [200.2, lens([-60, 40, -340], [-120, 20, -176], pick(200, 150), 124)], [201.6, lens([-70, 44, -350], [-110, 22, -176], pick(220, 160), 134)]]);
    if (T < 208) return D_([[201.6, lens([-110, 84, -236], [20, 44, -176], pick(190, 130), 150)], [205, lens([-20, 72, -204], [66, 42, -176], pick(104, 76), 80)], [208, lens([-14, 70, -200], [72, 43, -176], pick(92, 70), 74)]]);
    if (T < 213.8) return D_([[208, lens([-130, 70, -500], [0, 60, -150], pick(420, 270), 290)], [213.8, lens([-70, 60, -480], [0, 66, -140], pick(400, 270), 280)]]);
    const up = pick(0, 44), low = lens([262, 9, -206], [40, 44 + up, -168], pick(230, 190), 200);
    if (T < 220.3) return D_([[213.8, lens([330, 13, -214], [30, 74 + up, -150], pick(330, 250), 270)], [217, low], [220.3, lens([262, 12, -208], [110, 40 + up, -150], pick(260, 210), 220)]]);
    const run = T < 225 && T > 219.6 ? carFrame(rideWay, trainAt(T), 0).at : null, end = D_([[220.3, lens([262, 12, -208], [110, 40 + up, -150], pick(260, 210), 220)], [224.4, lens([210, 640, -640], [0, 0, 150], pick(1240, 960), 960)], [228, lens([-110, 260, -640], [-50, 50, -60], pick(700, 480), 470)], [CLOSE + 0.6, lens([-120, 130, -560], [pick(-70, -88), 62, -120], pick(520, 400), 350)], [FIT[1], lens([0, 200, -900], [0, 262, 0], pick(900, 460), 640)]]);
    if (run) { const u = rise(T, 220, 220.8) * (1 - rise(T, 222.6, 224.9)); end.to = mid(end.to, run, u); }
    if (T < FIT[0] || !fit) return end; return half(end, fit(end.f), rise(T, ...FIT));
  }

  // ---- One frame of the whole film. ----
  const eyeOf = (F, q, T, shake = 0) => { const s = shake ? [shake * sin(T * 31), shake * cos(T * 27), 0] : [0, 0, 0]; return aim(W(F, add(q.at, s)), W(F, add(q.to, s)), 0, { f: q.f, near: 2 }); };
  function openings(P, F, x, s) { // the windows of one side, as shapes on the screen
    const out = []; for (let i = 0; i < 3; i++) { const z0 = -33.6 + i * 23.1, v = clipNear([[z0, WINS[0]], [z0 + 21, WINS[0]], [z0 + 21, WINS[1]], [z0, WINS[1]]].map(([z, y]) => P.view(W(F, [s * x, y, z]))), P.near); if (v.length > 2) out.push(v.map(P.screen)); } return out;
  }
  function frameAt(b, c, T, X, Y, fit) {
    vX = X; vY = Y;
    if (T < THROUGH[1]) {
      const [F, q] = roomCam(T), P = eyeOf(F, q, T), sT = inRoom.at(T), F0 = carFrame(roomWay, sT, 0), real = T > LEAVE + 0.2, e = inv(F0, P.pos), inside = e[0] <= HW + 3, holes = real && !inside ? openings(P, F0, HW, 1) : [];
      if (!(real && inside)) roomScene(b, c, T, P, X, Y, { glass: !real });
      if (real) { // through its windows the trip is real: the same eye, in the other world
        const V = eyeOf(carFrame(rideWay, trainAt(T), 0), q, T), a = rise(T, LEAVE + 0.2, LEAVE + 2.6); if (inside) rideScene(b, c, T, V, X, Y); else { b.save(); b.beginPath(); for (const h of holes) { h.forEach((p, i) => i ? b.lineTo(p[0], p[1]) : b.moveTo(p[0], p[1])); b.closePath(); } b.clip(); b.globalAlpha = a; rideScene(b, b, T, V, X, Y); b.restore(); }
        if (!inside) { b.save(); b.globalCompositeOperation = 'lighter'; for (const h of holes) line(b, [...h, h[0]], 'rgba(255,226,150,.35)', 1.6); b.restore(); }
      }
      edge(c, X, Y, '#04051a', 0.42); return;
    }
    const local = T < 184, sT = trainAt(T), F0 = carFrame(rideWay, sT, 0), v = T < SPENT ? onWay.v(T) : 0, jolt = bump(T, 136.6, 2.6) * 0.5 + bump(T, KNEEL[1] - 0.7, 0.9) * 3 * (local ? 0 : 1), sway = local && T < 152 ? min(1, v / 120) : 0, q = local ? rideCam(T) : homeCam(T, fit), s = local ? { ...q, at: add(q.at, [0.35 * sway * sin(T * 1.7), 0.18 * sway * sin(T * 5.3), 0]), to: add(q.to, [0.5 * sway * sin(T * 1.3 + 1), 0.4 * sway * sin(T * 2.9), 0]) } : q;
    rideScene(b, c, T, eyeOf(local ? F0 : G0, s, T, jolt), X, Y); edge(c, X, Y, '#120a1e', 0.34 * (1 - rise(T, 200, 226) * 0.6));
  }
  function edge(c, X, Y, col, a) { const g = c.createRadialGradient(0, 0, min(X, Y) * 0.86, 0, 0, hypot(X, Y) * 1.05); g.addColorStop(0, rgba(col, 0)); g.addColorStop(1, rgba(col, a)); c.fillStyle = g; c.fillRect(-X - 40, -Y - 40, 2 * X + 80, 2 * Y + 80); }

  // ---- The three acts. ----
  // A stage that skips a frame, not the scene, when something throws (the pixel scale under the first save stays).
  function play(sc, ms, t0, rate, frame, end) {
    let told = false; return sc.shoot(ms, (b, c, t) => { try { frame(b, c, t0 + t * rate); } catch (e) { for (const x of [b, c]) { for (let i = 0; i < 64; i++) x.restore(); x.save(); } if (!told) { told = true; root.console?.warn?.('ToQger: skipped a frame', e); } } }, end);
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
  const thin = (g, a, X, Y) => { g.save(); g.globalCompositeOperation = 'destination-in'; g.fillStyle = rgba(black, a); g.fillRect(-X * 1.2 - 60, -Y * 1.2 - 60, 2.4 * X + 120, 2.4 * Y + 120); g.restore(); };
  function veil(b, c, T, X, Y) { const a = rise(T, 0.1, 2.2) * (1 - rise(T, FIT[1] - 0.6, END - 0.15)); if (a < 1) for (const g of [b, c]) thin(g, a, X, Y); }

  // Act 1, the circles. The key leaves the page and drops into the roof of the middle car.
  async function charge({ rotor }) {
    keyPic();     const sc = theatre(), { X, Y, k, vector } = sc, r = rotor.getBoundingClientRect(), from = [(r.left + r.width / 2) / k - X, (r.top + r.height / 2) / k - Y, r.width / 240 / k], key = vector(root.SentaiKeys.renderKey('toqger', 'after'), -120, -272.5, 240, 545); let last;
    await play(sc, ACT2 * 1000, 0, 1, (b, c, T) => {
      last = [b, c]; frameAt(b, c, T, X, Y); veil(b, c, T, X, Y); if (T > KEYON + 0.1) { sc.place(key, 0, 0, 0.01, 0, 0); return; }
      const go = rise(T, 0.6, KEYON), [F, q] = roomCam(T), P = eyeOf(F, q, T), F1 = carFrame(roomWay, inRoom.at(T), 1), H = KEYW * 545 / 240, p = P.proj(W(F1, [0, KEYCAR[1] + H * 0.17 + 11, 0])), s = p ? KEYW / 240 * P.f / p[2] : 0.1;
      sc.place(key, p ? lerp(from[0], p[0], go) : from[0], (p ? lerp(from[1], p[1], go) : from[1]) - 150 * sin(PI * go), exp(lerp(Math.log(from[2]), Math.log(s), go)), 0.45 * sin(PI * go) * sin(T * 2.2), T < KEYON ? 1 : 0);
    }).finished;
    if (last) keep(...last);
  }
  // Act 2, the ride. The part is on the ends of the train all this time.
  function trail({ pieces, duration }) {
    const sc = theatre(), { X, Y } = sc; for (const p of pieces) p.style.visibility = 'hidden'; let first = true, last;
    const job = play(sc, duration, ACT2, (ACT3 - ACT2) * 1000 / duration, (b, c, T) => { last = [b, c]; if (first) { first = false; release(); } frameAt(b, c, T, X, Y); }, () => { for (const p of pieces) p.style.visibility = ''; });
    return () => { if (last) try { keep(...last); } catch { /* the stage has already gone */ } job.stop(); };
  }
  // Act 3, the last stop. It ends on the page's own robot: the camera draws back until ours stands exactly where it does.
  async function land({ robot: bay }) {
    const sc = theatre(), { X, Y, k } = sc; let first = true;
    const fit = f => { const m = bay?.getScreenCTM?.(), s = m ? m.a / k : 1, x = m ? (m.e + 200 * m.a) / k - X : 0, y = m ? (m.f + 267 * m.d) / k - Y : 0, d = f / s, at = [-x * d / f, FLOOR + 268 + y * d / f, -d]; return { at, to: [at[0], at[1], 0], f }; };
    await play(sc, (END - ACT3) * 1000, ACT3, 1, (b, c, T) => { if (first) { first = false; release(); } frameAt(b, c, T, X, Y, fit); veil(b, c, T, X, Y); }).finished;
  }

  const flight = { duration: (ACT3 - ACT2) * 1000, wake: false, trail, land };
  themes.toqger = {
    get charge() { return reduced() ? undefined : charge; },
    get flight() { return reduced() ? undefined : flight; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
