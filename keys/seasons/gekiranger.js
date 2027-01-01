// Gekiranger — The Blind Tiger
// Three students do one routine on the roof of the sports company that hides their dojo, and the strokes their moves leave
// in the air stand up as a tiger taller than the building. It has no eyes. It blunders over the waking city, bursts, takes
// fright, tears through the town, and calms down by copying the three; the part, the two sensors, is what it sees with,
// before it goes home to the robot's head. One clock T runs through the three acts (0 to 192 s), one city, one camera path.
(function (root) {
  'use strict';
  const { themes, pageLayer, svgEl, lerp, clamp, mix: tint } = root.SentaiKeyTurnKit;
  const { tau, phase, rise, gate, noise, line, poly, disc, fade, glow, theatre, ease, frac, rgba, light, space, rig, model } = root.SentaiKeyTurnKit.canvas;
  const { aim, depthKey } = space, { track, idle, blend } = rig;
  const { mat, mats, lamps, block, lathe, ball, tube, plate, loft, join, move, over, faces, paint, draw, shadow, spill, puff, billow, figure, robotRig, robotLook, turn, beams, vec, drawing, solidsOf } = model;
  const { sin, cos, PI, min, max, floor, hypot, abs, pow, round, sqrt, exp } = Math;
  const { add, sub, dot, cross, norm, mix: mid, app } = vec;
  const white = '#ffffff', black = '#000000', sides = [1, -1];
  const lazy = f => { let v; return () => v ||= f(); };
  const UP = [0, 1, 0], neg = a => [-a[0], -a[1], -a[2]], times = (a, k) => [a[0] * k, a[1] * k, a[2] * k];

  // ---- The tiger of light. It is made of about 130 strokes. Each one has a place on the tiger's body, worked out on a
  // live skeleton, and a place of its own in the air; how far it has come from one to the other is a number, so the same
  // strokes are the kata's, the beast's and the loose ones. Its own units: about 92 to the shoulder, nose toward -z. ----
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const lut = (...hs) => { const k = hs.map(rgb), n = k.length - 1; return Array.from({ length: 41 }, (_, i) => { const t = i / 40 * n, j = min(n - 1, floor(t)); return mid(k[j], k[j + 1], t - j); }); };
  const INK = {
    out: [lut('#64190a', '#b23c12', '#f07a1c', '#ffbe50', '#ffedbe'), lut('#1c0b3c', '#46208a', '#7f45d6', '#b68cf6', '#eadcff')],
    inn: [lut('#2e0c07', '#6b200c', '#a8481a', '#c9661f'), lut('#13081f', '#2c1356', '#54309a', '#7450c0')],
    pale: [lut('#8c5638', '#d9a472', '#f8dcae', '#fff3da', '#fffaf0'), lut('#3b2c68', '#8573c0', '#c9baf0', '#ece4ff', '#f8f4ff')],
    dark: [lut('#120706', '#24100b', '#43210f', '#6d3a1c'), lut('#0b0614', '#180c2c', '#2f1a55', '#4c2f80')]
  };
  const ink = (kind, l, v) => { const i = clamp(round(l * 40), 0, 40), [a, b] = INK[kind]; return v <= 0 ? a[i] : v >= 1 ? b[i] : mid(a[i], b[i], v); };
  const css = (k, a = 1) => 'rgba(' + (k[0] | 0) + ',' + (k[1] | 0) + ',' + (k[2] | 0) + ',' + a.toFixed(3) + ')';

  // A joint between a and b, l1 and l2 long, bending toward the direction bend. It stretches rather than come apart.
  function knee(a, b, l1, l2, bend) {
    const d = sub(b, a), l = hypot(...d) || 1, k = max(1, l / (l1 + l2) * 1.002), u = times(d, 1 / l), A = l1 * k, B = l2 * k;
    const x = (A * A - B * B + l * l) / (2 * l), h = sqrt(max(0, A * A - x * x)), q = norm(sub(bend, times(u, dot(bend, u))));
    return add(add(a, u, x), q, h);
  }
  const REST = [[15, 0, -46], [-15, 0, -46], [14, 0, 60], [-14, 0, 60]];
  // A tiger on all fours. low crouches it, arch bends its back, head: [turn, nod, tilt], tail: [lift, sway].
  function quad({ paws = REST, low = [0, 0], arch = 0, sway = 0, head = [0, 0, 0], neck = 0, tail = [0, 0], jaw = 0, t = 0 } = {}) {
    const pel = [sway * 0.6, 80 - low[1], 50], ch = [sway, 82 - low[0], -36], H = turn(head[1], head[0], head[2]);
    const nb = add(ch, [head[0] * -4, 15 + neck * 0.55, -23]), hp = add(nb, [head[0] * -9, 8 + neck * 0.6, -25]);
    const legs = paws.map((p, i) => {
      const s = i % 2 ? -1 : 1; if (i < 2) { const j = add(ch, [s * 14, -3, -2]), w = add(p, [0, 11, 3]), e = knee(j, w, 37, 34, [0, -0.2, 1]); return [j, e, w, p]; }
      const j = add(pel, [s * 13, -1, 6]), hk = add(p, [0, 23, 15]), k = knee(j, hk, 37, 35, [0, 0.1, -1]); return [j, k, hk, p];
    });
    const T = Array.from({ length: 6 }, (_, i) => { const u = i / 5; return add(pel, [tail[1] * 34 * u * u + 7 * sin(t * 1.3 - u * 3) * u, 4 - 30 * sin(u * 2.2) + (tail[0] * 78 + 34 * u) * u * u, 22 + 78 * u - tail[0] * 40 * u * u]); });
    return { pel, ch, rump: add(pel, [0, -3, 23]), mid: add(mid(pel, ch, 0.5), [0, arch, 0]), nb, hp, dp: UP, dc: UP, hF: app(H, [0, 0, -1]), hU: app(H, UP), jaw, up: 0, legs, tail: T };
  }
  // The same tiger standing the way a figure stands: J is the figure's skeleton in its own units. This is how it copies them.
  function mimic(J, t = 0, jaw = 0) {
    const M = 1.08, at = (b, p) => times(add(J[b].a, app(J[b].WY, p)), M), R = J.chest.WY, H = J.head.WY, pel = at('hips', [0, 0, 6]), ch = at('chest', [0, 27, 3]);
    const legs = [['L', 1], ['R', -1]].map(([s, x]) => { const j = at('chest', [x * 17, 32, 0]), hand = times(J['hand' + s].z, M), p = add(j, sub(hand, j), 1.3), el = times(J['fore' + s].a, M), w = mid(j, p, 0.86); return [j, knee(j, w, 34, 34, sub(el, mid(j, p, 0.5))), w, p]; })
      .concat([['L', 1], ['R', -1]].map(([s, x]) => { const j = at('hips', [x * 12, -4, 0]), f = J['foot' + s], p = times(mid(f.a, f.z, 0.75), M), k = times(J['shin' + s].a, M), hk = times(add(f.a, app(f.WY, [0, 12, 8])), M); return [j, add(k, app(J.hips.WY, [x * 4, 0, -6])), hk, [p[0], max(0, p[1] - 4), p[2]]]; }));
    const back = app(J.hips.WY, [0, 0, 1]), T = Array.from({ length: 6 }, (_, i) => { const u = i / 5; return add(add(pel, back, 10 + 74 * u), [18 * sin(t * 1.1 - u * 2.6) * u, -16 - 52 * sin(u * 2) + 62 * u * u, 0]); });
    return { pel, ch, rump: add(at('hips', [0, -13, 9]), [0, 0, 0]), mid: add(mid(pel, ch, 0.5), back, 2), nb: at('chest', [0, 47, 1]), hp: at('head', [0, 21, -7]), dp: back, dc: app(R, [0, 0, 1]), hF: app(H, [0, 0, -1]), hU: app(H, UP), jaw, up: 1, legs, tail: T };
  }
  const deepMix = (a, b, u) => typeof a === 'number' ? lerp(a, b, u) : Array.isArray(a) ? a.map((x, i) => deepMix(x, b[i], u)) : Object.fromEntries(Object.keys(a).map(k => [k, deepMix(a[k], b[k], u)]));
  const between = (a, b, u) => u <= 0 ? a : u >= 1 ? b : deepMix(a, b, u);
  // Put a skeleton in the world. dirs keep their length.
  const DIRS = new Set(['dp', 'dc', 'hF', 'hU']);
  function put(S, { x = 0, y = 0, z = 0, yaw = 0, pitch = 0, roll = 0, scale = 1, pivot = [0, 0, 0] } = {}) {
    const R = turn(pitch, yaw, roll), at = p => add([x, y, z], add(app(R, sub(p, pivot)), app(turn(0, yaw, 0), pivot)), 1).map((v, i) => [x, y, z][i] + (v - [x, y, z][i]) * scale);
    const o = { k: scale }; for (const k in S) o[k] = typeof S[k] === 'number' ? S[k] : DIRS.has(k) ? app(R, S[k]) : k === 'legs' ? S.legs.map(l => l.map(at)) : k === 'tail' ? S.tail.map(at) : at(S[k]);
    return o;
  }

  // Smooth samples along points: { p, T, N (toward the reference), B, r: [across, along N] }.
  function sweep(pts, rad, ref, n) {
    const m = pts.length - 1, g = i => pts[clamp(i, 0, m)], out = [];
    const at = t => { const i = min(m - 1, floor(t)), f = t - i, a = g(i - 1), b = g(i), d = g(i + 1), e = g(i + 2); return [0, 1, 2].map(j => b[j] + 0.5 * f * (d[j] - a[j] + f * (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j] + f * (3 * (b[j] - d[j]) + e[j] - a[j])))); };
    for (let i = 0; i <= n; i++) {
      const u = i / n, t = u * m, p = at(t), T = norm(sub(at(min(m, t + 0.05)), at(max(0, t - 0.05)))), N0 = ref(u), N = norm(sub(N0, times(T, dot(N0, T)))), j = min(rad.length - 2, floor(u * (rad.length - 1))), f = u * (rad.length - 1) - j;
      out.push({ p, T, N, B: cross(N, T), r: [lerp(rad[j][0], rad[j + 1][0], f), lerp(rad[j][1], rad[j + 1][1], f)] });
    }
    out.long = pts.slice(1).reduce((l, p, i) => l + hypot(...sub(p, pts[i])), 0);
    return out;
  }
  const RAD = { spine: [[8, 9], [16, 17], [18.5, 20], [17, 19.5], [18, 22], [20, 25], [19.5, 25.5], [16.5, 21], [14.5, 17.5], [13, 15]], front: [[13, 15], [12, 13.5], [9.8, 10.4], [8.6, 8.8], [8, 7.6], [8.2, 7]], hind: [[15, 20], [15, 18.5], [12, 13], [8.8, 9.4], [7.2, 7.6], [7.8, 7]], tail: [[6, 6], [5.4, 5.4], [4.8, 4.8], [4.4, 4.4], [4.4, 4.4], [3, 3]] };
  const pick = (A, u) => { const t = clamp(u, 0, 1) * (A.length - 1), i = min(A.length - 2, floor(t)), f = t - i, a = A[i], b = A[i + 1]; return { p: mid(a.p, b.p, f), T: mid(a.T, b.T, f), N: mid(a.N, b.N, f), B: mid(a.B, b.B, f), r: [lerp(a.r[0], b.r[0], f), lerp(a.r[1], b.r[1], f)] }; };
  function flesh(S) {
    const k = S.k || 1, rad = list => list.map(r => [r[0] * k, r[1] * k]);
    return { S, k, spine: sweep([S.rump, S.pel, S.mid, S.ch, S.nb, add(S.hp, S.hF, -9 * k)], rad(RAD.spine), u => mid(S.dp, S.dc, clamp(u * 1.5 - 0.2, 0, 1)), 36),
      legs: S.legs.map((l, i) => sweep(l, rad(i < 2 ? RAD.front : RAD.hind), () => S.hF[1] > 0.9 ? [0, 0, -1] : i < 2 ? S.hF : neg(mid(S.dp, sub(S.pel, S.ch), 0.01)), 16)), tail: sweep(S.tail, rad(RAD.tail), () => S.dp, 18),
      head: { o: S.hp, F: S.hF, U: norm(sub(S.hU, times(S.hF, dot(S.hU, S.hF)))), jaw: S.jaw } };
  }
  // The head's surface: v runs from the back of the skull (0) to the nose (1), a from the top (0) round to the chin (PI).
  const HV = [[-15, 10, 10, 0], [-9, 18, 16.5, 0.5], [-1, 22.5, 18.6, 0.5], [6.5, 21, 16.6, 0.4], [12.5, 15.4, 13, -2], [17, 12.2, 9.4, -4.4], [21.5, 10.8, 7.6, -5.8], [24.6, 6.6, 4.8, -5.8]];
  function skullAt(v, a) { const t = clamp(v, 0, 1) * 7, i = min(6, floor(t)), f = t - i, q = HV[i].map((x, j) => lerp(x, HV[i + 1][j], f)), up = cos(a); return [sin(a) * q[1], q[3] + up * q[2] * (up < 0 ? 0.92 : 1), -q[0]]; }
  const skullN = (v, a) => { const e = 0.02, d = cross(sub(skullAt(v, a + e), skullAt(v, a - e)), sub(skullAt(min(1, v + e), a), skullAt(max(0, v - e), a))); return norm(dot(d, [sin(a), cos(a), 0]) < 0 ? neg(d) : d); };
  const EYE = [0.555, 0.84]; // where the sockets are, on that surface

  // Every stroke's place on the body. w is half its width; cream marks the pale ones; mane how much of a mane it makes.
  const STROKES = [];
  {
    const push = o => STROKES.push(o), N = 17;
    for (let i = 0; i < N; i++) for (const s of sides) push({ t: 'spine', s: 0.05 + 0.69 * i / (N - 1), side: s, a0: -0.12, a1: 2.45 + 0.35 * noise(i * 3 + s), w: 2.5, slant: 0.03 * (noise(i + 4) - 0.3) });
    for (let i = 0; i < 6; i++) for (const s of sides) for (const h of [0, 1]) push({ t: 'spine', s: 0.775 + 0.036 * i, side: s, a0: h ? 1.42 : -0.1, a1: h ? 2.95 : 1.5, w: 2.4, slant: 0, mane: 1, m0: 0.6 + 0.4 * noise(i * 5 + h + s) });
    for (let i = 0; i < 5; i++) push({ t: 'belly', s: 0.24 + 0.12 * i, w: 4.4, cream: 1 });
    for (let l = 0; l < 4; l++) for (let i = 0; i < 10; i++) push({ t: 'leg', leg: l, s: 0.03 + 0.1 * i, a0: -2.85, a1: 2.85, w: 0.031 });
    for (let i = 0; i < 10; i++) push({ t: 'tail', s: 0.06 + 0.1 * i, a0: -3, a1: 3, w: 3, tuft: i > 7 });
    for (const s of sides) {
      const hd = (f, w, o) => push({ t: 'head', side: s, f, w, ...o });
      hd(q => [0.1, lerp(0.04, 2.9, q)], 2.3); hd(q => [lerp(0.23, 0.2, q), lerp(0.06, 2.9, q)], 2.5); hd(q => [lerp(0.36, 0.3, q), lerp(0.95, 2.85, q)], 2.5, { cream: 0.25 });   // crown and cheeks
      hd(q => [lerp(0.36, 0.35, q), lerp(0.12, 0.8, q)], 2); hd(q => [lerp(0.455, 0.44, q), lerp(0.1, 0.62, q)], 1.7); hd(q => [lerp(0.53, 0.45, q), lerp(0.36, 1.1, q)], 1.9, { cream: 1 }); // forehead, and the pale patch over the eye
      hd(q => [lerp(0.47, 0.41, q), lerp(1.3, 2.75, q)], 2.5, { cream: 0.55 }); hd(q => [lerp(0.6, 0.53, q), lerp(1.22, 2.7, q)], 2.3, { cream: 1 });
      hd(q => [lerp(0.56, 0.68, q), lerp(0.42, 0.62, q)], 1.5); hd(q => [lerp(0.68, 0.96, q), lerp(0.34, 0.5, q)], 1.9); // beside the nose
      hd(q => [lerp(0.7, 0.66, q), lerp(1.05, 2.6, q)], 2, { cream: 1 }); hd(q => [lerp(0.8, 0.78, q), lerp(0.85, 2.4, q)], 2.1, { cream: 1 }); hd(q => [lerp(0.91, 0.89, q), lerp(0.75, 2.2, q)], 2, { cream: 1 });
      for (const e of [0, 1]) push({ t: 'ear', side: s, e, w: e ? 1.7 : 1.9, cream: e ? 0.7 : 0 });
    }
    push({ t: 'head', side: 1, f: q => [lerp(0.3, 0.56, q), 0.001], w: 1.6 }); push({ t: 'head', side: 1, f: q => [lerp(0.6, 0.97, q), 0.001], w: 1.9 });
    for (let i = 0; i < 3; i++) push({ t: 'jaw', i, w: 1.7, cream: 1 });
  }
  const taper = q => pow(sin(PI * (0.07 + 0.86 * q)), 0.62);
  // Where stroke d is on the body at q (0 to 1 along it): its point, its outward normal and its half width as a vector.
  function onBody(d, q, G, mane = 0) {
    const k = G.k;
    if (d.t === 'spine' || d.t === 'belly') {
      const a = d.t === 'belly' ? lerp(2.5, tau - 2.5, q) : lerp(d.a0, d.a1, q) * d.side, z = pick(G.spine, d.s + (d.slant || 0) * abs(a)), sa = sin(a), ca = cos(a);
      let n = [0, 1, 2].map(i => z.B[i] * sa / z.r[0] + z.N[i] * ca / z.r[1]); n = norm(n); let p = [0, 1, 2].map(i => z.p[i] + z.B[i] * sa * z.r[0] + z.N[i] * ca * z.r[1]), s = z.T;
      if (d.mane && mane > 0) { const am = (d.a0 + d.a1) / 2 * d.side + (noise(d.s * 90) - 0.5) * 0.5, o = add(times(z.B, sin(am)), z.N, cos(am)), l = (24 + 20 * d.m0) * k, e = add(add(z.p, o, z.r[0] * 0.9 + l * q), z.T, -(8 * q + 14 * q * q) * k); p = mid(p, e, mane); s = mid(s, norm(cross(o, z.T)), mane); n = norm(mid(n, z.T, mane * 0.8)); }
      return { p, n, s: times(norm(s), d.w * k * (1 + mane * (d.mane ? 1.1 : 0)) * (d.mane && mane > 0 ? lerp(taper(q), pow(1 - q, 0.7), mane) : taper(q))) };
    }
    if (d.t === 'leg' || d.t === 'tail') {
      const z = pick(d.t === 'leg' ? G.legs[d.leg] : G.tail, d.s), a = lerp(d.a0, d.a1, q), sa = sin(a), ca = cos(a), r = d.tuft ? 1 + mane * 1.3 : 1;
      return { p: [0, 1, 2].map(i => z.p[i] + (z.B[i] * sa * z.r[0] + z.N[i] * ca * z.r[1]) * r), n: norm(add(times(z.B, sa), z.N, ca)), s: times(z.T, (d.t === 'leg' ? d.w * G.legs[d.leg].long : d.w * k) * pow(taper(q), 0.7) * (d.tuft ? 1 + mane * 0.8 : 1)) };
    }
    const { o, F, U, jaw } = G.head, X = cross(U, neg(F)), W = v => [0, 1, 2].map(i => X[i] * v[0] + U[i] * v[1] - F[i] * v[2]), P = v => add(o, W(v), k);
    if (d.t === 'head') {
      const h = q1 => { const [v, a] = d.f(clamp(q1, 0, 1)); return [v, a * d.side]; }, [v, a] = h(q), n = skullN(v, a), e = 0.03, g = norm(sub(skullAt(...h(q + e)), skullAt(...h(q - e))));
      return { p: P(add(skullAt(v, a), n, 0.7)), n: W(n), s: times(W(norm(cross(n, g))), d.w * k * taper(q)) };
    }
    if (d.t === 'ear') { // a round ear: an arc for its rim and a paler one inside
      const a = lerp(-0.4, PI + 0.4, q), r = d.e ? 2.9 : 6.2, c = [d.side * 14.6, 15.6, 5], n = norm([d.side * 0.35, 0.1, -1]);
      const l = [c[0] + cos(a) * r, c[1] + sin(a) * r * 1.05, c[2] + (d.e ? -1 : 0)]; return { p: P(l), n: W(n), s: times(W([cos(a), sin(a), 0]), d.w * k * (0.6 + 0.4 * taper(q))) };
    }
    const R = turn(-jaw * 0.62, 0, 0), a = lerp(-1.25, 1.25, q), r = [10.6, 8.8, 6.6][d.i], z = [-4, -10.5, -17][d.i], l = app(R, [sin(a) * r, -11.6 - cos(a) * 3.8 + d.i * 0.6, z + 6]);
    return { p: P(add(l, [0, 0, -6])), n: W(app(R, norm([sin(a), -cos(a), -0.2]))), s: times(W(app(R, [0, 0, 1])), d.w * k * taper(q)) };
  }

  // Paint one stroke: a strip of light with a body to it. K: samples { p, n, s }. o: { kind, cream, v (violet), hot, a, L }.
  const SUN = norm([0.72, 0.42, 0.42]);
  let under = () => 0; // how much further back a point counts, when a building should hide it
  function stroke(items, c, P, K, { kind = 'out', cream = 0, v = 0, hot = 0, a = 1, bias = 0, thick = 1.1, step = 2, air = 0, haze = 0, hz } = {}) {
    if (a <= 0.01 || hypot(...K[K.length >> 1].s) < 0.12) return;
    const n = K.length, V = [], E = P.pos;
    for (const q of K) { const l = P.view(add(q.p, q.s)), r = P.view(sub(q.p, q.s)); V.push(l[2] > P.near + 1 && r[2] > P.near + 1 ? [P.screen(l), P.screen(r), (l[2] + r[2]) / 2] : null); }
    for (let i = 0; i < n - 1; i += step) {
      const j = min(n - 1, i + step), run = V.slice(i, j + 1); if (run.some(x => !x)) continue;
      const m = K[(i + j) >> 1], to = sub(E, m.p), D = hypot(...to), side = dot(m.n, to) >= 0 ? 1 : -1, face1 = side > 0 || air > 0.5; if (air > 0.5 && D < 130) { if (D < 60) continue; }
      items.push({ d: D - bias + under(m.p), draw() {
        const px = P.f / D, tone = q => { const k = dot(q.n, SUN) * side, l = clamp(0.36 + 0.42 * k + 0.12 * q.n[1] * side + 0.3 * hot, 0.03, 1); let col = ink(face1 ? kind : kind === 'dark' ? 'dark' : 'inn', l, v); if (cream && face1) col = mid(col, ink('pale', l + 0.08, v), cream); return haze > 0 ? mid(col, hz, haze) : col; };
        const A = tone(K[i]), B = tone(K[j]), Lp = run.map(x => x[0]), Rp = run.map(x => x[1]), wide = hypot(Lp[0][0] - Rp[0][0], Lp[0][1] - Rp[0][1]) + hypot(Lp[run.length - 1][0] - Rp[run.length - 1][0], Lp[run.length - 1][1] - Rp[run.length - 1][1]);
        const p0 = mid2(Lp[0], Rp[0]), p1 = mid2(Lp[run.length - 1], Rp[run.length - 1]), path = (f, g = f) => { c.beginPath(); for (let q = 0; q < run.length; q++) { const e = f(q); c.lineTo(e[0], e[1]); } for (let q = run.length - 1; q >= 0; q--) { const e = g(q); c.lineTo(e[0], e[1]); } c.closePath(); };
        c.globalAlpha = air > 0.5 && D < 130 ? a * (D - 60) / 70 : a;
        if (face1 && wide > 7 && kind !== 'dark') { const off = K.slice(i, j + 1).map(q => { const l = P.proj(add(add(q.p, q.s), q.n, -thick * 1.6 * side)), r = P.proj(add(sub(q.p, q.s), q.n, -thick * 1.6 * side)); return l && r ? [l, r] : null; }); if (off.every(Boolean)) { path(q => off[q][0], q => off[q][1]); c.fillStyle = c.strokeStyle = css(ink('inn', 0.25, v)); c.fill(); c.lineWidth = 1; c.stroke(); } }
        const st = fade2(c, p0, p1, css(A), css(B)); path(q => Lp[q], q => Rp[q]); c.fillStyle = c.strokeStyle = st; c.fill(); c.lineWidth = 0.9; c.stroke();
        if (face1 && wide > 9 && kind !== 'dark') { // the hot middle, and a lit edge
          // Tempered edges. Each pass follows the projected ribbon outline,
          // including the loose strokes, without filling the air in between.
          const bright = mid([255, 240, 164], [231, 209, 255], v);
          const rim = mid([255, 252, 218], [255, 242, 255], v);
          const dark = mid([136, 30, 12], [52, 18, 119], v);
          const q = (run.length - 1) >> 1, left = Lp[q], right = Rp[q];
          const edge = u => k => lerp2(Lp[k], Rp[k], u);
          const gleam = Math.pow(abs(dot(m.n, norm(add(SUN, norm(to))))), 9);
          const fine = smooth(LITE ? 24 : 13, LITE ? 60 : 33, wide);
          if (fine > 0) {
            c.fillStyle = fade(c, ...left, ...right, css(rim, 0.91 * fine), css(bright, 0.42 * fine),
              css(dark, 0.08 * fine), css(dark, 0.54 * fine), css(bright, 0.34 * fine));
            c.fill();
          }
          path(edge(0.215), edge(0.62));
          c.fillStyle = css(bright, 0.29 + 0.23 * hot + 0.21 * gleam); c.fill();
          if (fine > 0) {
            path(edge(0.225), edge(0.273 + 0.13 * gleam));
            c.fillStyle = css(rim, (0.48 + 0.4 * gleam) * fine); c.fill();
            path(edge(0.77), edge(0.811));
            c.fillStyle = css(dark, 0.56 * fine); c.fill();
          }
          c.beginPath(); for (const e of Lp) c.lineTo(e[0], e[1]);
          c.strokeStyle = css(rim, 0.68); c.lineWidth = clamp(0.5 * px, 0.6, 2.4); c.stroke();
        }
        c.globalAlpha = 1;
      } });
    }
  }
  const mid2 = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], lerp2 = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
  const fade2 = (c, a, b, x, y) => { if (abs(a[0] - b[0]) + abs(a[1] - b[1]) < 0.5) return x; const g = c.createLinearGradient(a[0], a[1], b[0], b[1]); g.addColorStop(0, x); g.addColorStop(1, y); return g; };

  // The solid things in its head and feet: a dark skull to look into, teeth, a nose, whiskers' roots, paws and claws.
  const skullMesh = lazy(() => { const s = HV.map(q => ({ y: q[0], rx: q[1] * 0.9, rz: q[2] * 0.88, z: q[3], e: 2 })), M = loft(s).mesh(18, 14, 'core'); return move(M, { turn: [-PI / 2, 0, 0] }); });
  const noseMesh = lazy(() => join(move(ball(3.1, 'nose', 10, 6), { at: [0, -3.4, -24.6], scale: [1.35, 0.85, 0.7] }), ...sides.map(s => move(ball(4.6, 'pad', 11, 7), { at: [s * 4, -7.6, -21.6], scale: [1.05, 0.8, 0.9] })), ...sides.map(s => move(tube([[0, 0, 0], [0, -3.4, -0.4], [0, -7.4, 0.6]], u => 1.5 * (1 - u) + 0.1, 7, 'fang'), { at: [s * 6, -10.4, -20.4] }))));
  const jawMesh = lazy(() => join(move(loft([{ y: -4, rx: 10, rz: 3.4, z: 0, e: 2.2 }, { y: 4, rx: 9, rz: 3.4, z: 0.4, e: 2.2 }, { y: 12, rx: 6.6, rz: 2.8, z: 0.8, e: 2.2 }, { y: 16, rx: 3.4, rz: 1.6, z: 0.6 }]).mesh(12, 5, 'core'), { turn: [-PI / 2, 0, 0], at: [0, -12.4, -3.4] }), move(ball(4.6, 'pad', 11, 7), { at: [0, -14.4, -15.6], scale: [1.1, 0.7, 0.8] }), ...sides.map(s => move(tube([[0, 0, 0], [0, 3, -0.2], [0, 5.6, 0.3]], u => 1.2 * (1 - u) + 0.1, 7, 'fang'), { at: [s * 4.6, -11, -15.4] }))));
  const pawMesh = lazy(() => join(move(ball(8.2, 'fur', 14, 8), { at: [0, 4.6, 0], scale: [1, 0.62, 1.18] }), ...[-1.5, -0.5, 0.5, 1.5].flatMap(i => [move(ball(3.2, 'fur', 9, 6), { at: [i * 3.9, 3.4, -8.6 + abs(i) * 1.2], scale: [1, 0.95, 1.35] }), move(tube([[0, 0, 0], [0, -0.6, -2.6], [0, -2.6, -4.6]], u => 1.05 * (1 - u) + 0.1, 6, 'fang'), { at: [i * 3.9, 4, -12 + abs(i) * 1.2] })])));
  const frameOf = (F, U) => { const z = neg(norm(F)), y = norm(sub(U, times(z, dot(U, z)))), x = cross(y, z); return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]; };
  const beastMats = v => ({ pad: mats.plastic(tint('#f9dea6', '#d5b9ff', v), { wrap: 0.24, rim: 0.4, spec: 0.48 }), core: mats.matte(tint('#1d0b07', '#0d0719', v), { rim: 0.05, spec: 0.02 }), nose: mats.plastic(tint('#7a2f2a', '#4a2a7a', v)), fang: mats.plastic('#fff6e0'), fur: mat(tint('#ef7a20', '#7d45d4', v), { spec: 0.15, gloss: 12, rim: 0.5, wrap: 0.35, emit: 0.12 }) });

  // Draw the beast. S: a world skeleton. o: { u(i) how far stroke i is from the air (0) to the body (1), free(i, q) its place
  // in the air, v, sharp, mane, solid (its paws and skull, 0-1), eyes(0-1), hot, L }.
  const QN = 13;
  function beast(items, c, P, S, { u = () => 1, free, vOf, chill = 0, base = 0, sharp, mane = 0, solid = 1, paw, hot = 0, L, B, lit = 0, lids = 1 } = {}) {
    const G = S && flesh(S), k = S ? S.k : 1, cold = p => chill >= 1 ? 1 : clamp(chill * 1.7 - (p[1] - base) / (120 * k) * 0.7, 0, 1);
    STROKES.forEach((d, i) => {
      const on = G ? u(i) : 0, Ks = [];
      for (let j = 0; j < QN; j++) { const q = j / (QN - 1), b = on > 0 ? onBody(d, q, G, mane) : null, f = on < 1 && free ? free(i, q) : null; if (!b && !f) return; Ks.push(!f ? b : !b ? f : { p: mid(f.p, b.p, on), n: norm(mid(f.n, b.n, on)), s: mid(f.s, b.s, on) }); }
      const v = (vOf ? vOf(i) : 1) * (chill > 0 ? cold(Ks[QN >> 1].p) : 0); stroke(items, c, P, Ks, { cream: (d.cream || 0) * on, v, hot: hot + (1 - on) * 0.35, bias: d.t === 'head' || d.t === 'ear' || d.t === 'jaw' ? 2 * k : 0, thick: k, air: 1 - on });
    });
    if (!G) return;
    if (sharp) { // the dark between the strokes closes up: a tiger's own stripes
      const fill = (d, s, w, at) => { const g = sharp(at) * u(0); if (g <= 0.02) return; const Ks = []; for (let j = 0; j < QN; j++) { const b = onBody({ ...d, s, w: w * g, mane: 0 }, j / (QN - 1), G, 0); b.p = add(b.p, b.n, -0.9 * k); b.s = times(b.s, 1 / max(0.3, taper(j / (QN - 1)))); Ks.push(b); } stroke(items, c, P, Ks, { kind: 'dark', bias: -1.2 * k }); };
      STROKES.forEach(d => { if (d.t === 'spine') fill({ ...d, a0: 0, a1: 2.6 }, d.s + (d.mane ? 0.018 : 0.0216), d.mane ? 1.9 : 2.7, d.s); if (d.t === 'leg') fill({ ...d, a0: -3.1, a1: 3.1 }, d.s + 0.05, 0.028, d.leg < 2 ? 0.7 : 0.2); if (d.t === 'tail') fill({ ...d, a0: -3.1, a1: 3.1 }, d.s + 0.05, 2.6, 0); });
    }
    const v = chill > 0 ? (vOf ? vOf(3) * 0.5 + vOf(40) * 0.5 : cold(S.hp)) : 0, vp = chill > 0 ? (vOf ? v : cold(S.legs[2][3])) : 0;
    if (solid > 0.01) { const look = beastMats(v), H = frameOf(G.head.F, G.head.U), at = G.head.o, o = { look, alpha: solid, beams: B }, far = under(at); for (const q of [...faces(c, P, skullMesh(), { at, R: H, scale: k }, L, o), ...faces(c, P, over(noseMesh(), 4), { at, R: H, scale: k }, L, o), ...faces(c, P, jawMesh(), { at, R: vec.mul(H, turn(-G.head.jaw * 0.62, 0, 0)), scale: k }, L, o)]) items.push(far ? { d: q.d + far, draw: q.draw } : q);
      if (lit > 0) items.push({ d: hypot(...sub(at, P.pos)) - 27 * k + far, draw() { for (const s of sides) eyeAt(c, P, G.head, k, s, lit, lids); } }); }
    const fw = norm([S.ch[0] - S.pel[0], 0, S.ch[2] - S.pel[2]]), head2 = norm([S.hF[0], 0, S.hF[2]]);
    S.legs.forEach((l, i) => { const a = paw ? paw(i) : solid; if (a <= 0.01) return; const f = norm(sub(l[3], l[2])), arm = i < 2 && (S.up > 0.5 || f[1] > 0.3), way = S.up > 0.5 || hypot(...sub(S.ch, S.pel)) < 1.4 * abs(S.ch[1] - S.pel[1]) ? head2 : fw; const far = under(l[3]); for (const q of faces(c, P, pawMesh(), { at: l[3], R: arm ? frameOf(f, i < 2 ? neg(S.hF) : UP) : frameOf(way, UP), scale: k }, L, { look: beastMats(vp), alpha: a, beams: B })) items.push(far ? { d: q.d + far, draw: q.draw } : q); });
  }
  function eyeAt(c, P, h, k, s, a, lids) {
    const W = v => { const X = cross(h.U, neg(h.F)); return add(h.o, [0, 1, 2].map(i => X[i] * v[0] + h.U[i] * v[1] - h.F[i] * v[2]), k); }, n = skullN(EYE[0], EYE[1]), e = add(skullAt(EYE[0], EYE[1]), n, 1), at = q => W([e[0] * s + q[0] * s, e[1] + q[1], e[2] + q[2]]);
    const o = P.proj(at([0, 0, 0])), nn = sub(W([n[0] * s, n[1], n[2]]), h.o); if (!o || dot(nn, sub(P.pos, h.o)) < 0) return;
    const pt = (x, y) => { const q = P.proj(at([x, y - abs(x) * 0.12, x * 0.62])); return q || o; }, r = 5.4, up = [], lo = []; for (let i = 0; i <= 8; i++) { const x = lerp(-r, r * 0.9, i / 8), y = sqrt(max(0, 1 - (x / r) ** 2)); up.push(pt(x, 0.4 + y * 3.4 * lids + x * 0.16)); lo.push(pt(x, 0.4 - y * 2.6 * lids + x * 0.16)); }
    const px = P.f * k / o[2]; c.save(); c.globalAlpha *= a; glow(c, o[0], o[1], 15 * px, '#4fe07a', 0.5); poly(c, [...up, ...lo.reverse()], fade(c, up[4][0], up[4][1], lo[4][0], lo[4][1] + 0.1, '#eaffdf', '#6df08c', '#1f9a48'), '#120806', 1.1 * px);
    // Only the newly sighted tiger gets an iris. Clip the facets to the lids.
    c.beginPath(); quadPath(c, [...up, ...lo]); c.clip();
    const p = pt(0, 0.5);
    if (px > 1) {
      for (let j = 0; j < 32; j++) {
        const u = j * tau / 32, h = 2.2 + noise(j + 3) * 1.2;
        line(c, [pt(cos(u), 0.5 + sin(u)), pt(cos(u) * h, 0.5 + sin(u) * h)],
          j % 2 ? '#13403d7c' : '#feff9bb0', 0.14 * px);
      }
      glow(c, p[0], p[1], 2.8 * px, '#f6ff92', 0.58);
    }
    c.beginPath(); c.ellipse(p[0], p[1], 0.85 * px, 2.6 * px * lids, 0, 0, tau); c.fillStyle = '#0c1a10'; c.fill(); const g = pt(-1.4, 1.9), glint = pt(1.5, -0.8);
    disc(c, g[0], g[1], 0.68 * px, white); disc(c, glint[0], glint[1], 0.28 * px, '#fffeca'); c.restore();
  }
  // ---- The place: a town on a hill above a harbour, a little after sunrise. y = 0 is the roof of the sports company at the
  // top of the avenue; the avenue runs north (+z) down to the water. ----
  const smooth = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const SEA = -760, QUAY = 2020, STREET = -300;
  const groundY = (x, z) => STREET - 400 * smooth(330, 1900, z) + 760 * smooth(-1150, -3000, z) + 110 * smooth(900, 2000, abs(x)) * smooth(1700, 200, z);
  // The city's morning is painted in three exposures: apricot haze, violet
  // shadow and a bright harbour. All three share the same weather and sun.
  const LITE = root.SentaiKeyTurnKit.canvas.lightSet();
  const { box, ring } = root.SentaiKeyTurnKit.canvas;
  const paper = (w, h, fn) => lazy(() => {
    const k = LITE ? 0.5 : 1;
    return model.texture(w * k, h * k, c => { c.scale(k, k); fn(c, w, h); });
  });
  function flecks(c, w, h, n, seed, a) {
    model.grain.speckle(c, w, h, LITE ? n / 2 : n, seed, ['#fff6c0', '#210f30'], a, 2.2);
  }
  function seal(c, x, y, size, col) {
    c.save(); c.translate(x, y); c.scale(size, size);
    ring(c, 0, 0, 44, col, 3.5); ring(c, 0, 0, 38, col, 1);
    c.fillStyle = col;
    for (const d of [-1, 0, 1]) {
      c.save(); c.translate(d * 11, d * 5);
      c.beginPath(); c.moveTo(-21, 25); c.quadraticCurveTo(-10, -9, 22, -26);
      c.quadraticCurveTo(0, -7, -13, 24); c.fill(); c.restore();
    }
    c.restore();
  }

  // A bank of cloud built up in thin, scalloped washes with a bright torn lip.
  // Its width is an angle, so the painting zooms with the lens.
  const cloudArt = [
    ['#694a78', '#bb6274', '#ffad67', '#fff0ad'],
    ['#221947', '#503875', '#b475ad', '#ffd1c7'],
    ['#478aba', '#92c7e3', '#ffdfbf', '#ffffef']
  ].map(cols => paper(1024, 320, (c, w, h) => {
    for (let j = 0; j < 7; j++) {
      const y = 88 + j * 25, base = 0.58 + 0.28 * sin(j * 3.1);
      const edge = [];
      for (let i = 0; i <= 220; i++) {
        const u = i / 220, x = w * u, a = sin(PI * u) ** 2, puff1 = exp(-30 * (u - base) ** 2);
        const folds = 16 * abs(sin(9.3 * u + j)) + 9 * abs(sin(37 * u - j)) + 4 * abs(sin(89 * u + j));
        edge.push([x, y - a * (14 + 42 * puff1 + folds + 4 * noise(i + j * 227)) + 9 * sin(u * 6 + j)]);
      }
      c.globalAlpha = 0.32 + 0.06 * j;
      poly(c, [...edge, [w, y + 19], [0, y + 19]], fade(c, 0, y - 82, 0, y + 20, cols[3], cols[2], cols[1], rgba(cols[0], 0)));
      line(c, edge, rgba(cols[3], 0.48), 1.6);
      for (let i = 0; i < 52; i++) {
        const n = i + j * 101, [x, cy] = edge[5 + floor(noise(n) * 204)];
        c.save(); c.translate(x, cy + 11 + noise(n + 7) * 14); c.scale(1.8, 0.48);
        glow(c, 0, 0, 14 + noise(n + 53) * 44, i % 3 ? cols[1] : cols[3], 0.42); c.restore();
      }
    }
    c.globalAlpha = 1;
    for (let i = 0; i < 108; i++) {
      const x = w * noise(i + 3), y = h * (0.1 + 0.85 * noise(i + 205)), len = 28 + noise(i * 21) * 250;
      poly(c, [[x, y], [x + len, y - 7], [x + len * 0.38, y + 0.4]], rgba(cols[i % 4], 0.35));
    }
    c.globalCompositeOperation = 'destination-in';
    const trim = (a, b) => fade(c, 0, 0, a, b, '#00000000', black, black, black, black, '#00000000');
    box(c, 0, 0, w, h, trim(w, 0)); box(c, 0, 0, w, h, trim(0, h));
  }));
  // Across the inlet, masts, cranes and the tenement roofs dissolve in sea mist.
  const distant = paper(2048, 440, (c, w, h) => {
    for (let j = 0; j < 3; j++) {
      const y = 268 + j * 35, shade = ['#aa6880', '#754d6d', '#3a3754'][j];
      for (let i = 0; i < 110; i++) {
        const s = i * 29 + j * 144, x = i * w / 110, r = 16 + 26 * noise(s);
        const top = y - 12 - (0.38 + 0.62 * (0.5 + 0.5 * cos(i * 0.27 + j))) * (78 + 79 * j) * noise(s + 5) ** 2;
        box(c, x, top, r, h - top, shade);
        box(c, x + r - 5, top, 5, y - top, rgba('#ffbf83', 0.64));
        box(c, x + 3, top - 6, r * 0.55, 7, shade);
        for (let v = top + 6; v < y; v += 7) box(c, x + 2, v, r - 10, 2, rgba('#ffc490', 0.38));
        if (i % 4 === 2) {
          box(c, x + 6, top - 27, 1.8, 22, shade);
          disc(c, x + 7, top - 27, 1.6, '#ffe2ae');
        }
      }
      if (!j) for (const x of [243, 330, 1350, 1530]) {
        line(c, [[x, y], [x, y - 148], [x + 12, y - 104], [x + 12, y]], shade, 4);
        line(c, [[x - 47, y - 101], [x + 100, y - 122], [x, y - 145], [x - 47, y - 101]], shade, 3);
        line(c, [[x + 83, y - 120], [x + 83, y - 72]], shade, 1.5);
      }
    }
    c.globalCompositeOperation = 'destination-in';
    box(c, 0, 0, w, h, fade(c, 0, 160, 0, h, black, black, '#00000070', '#00000000'));
  });
  function airPaint(c, P, R, Y, A, t) {
    const h = P.horizon, f = P.f;
    if (h < -Y - f * 0.4) return;
    const day = (1 - A.haze) * (1 - A.fear);
    const layers = [A.haze * (1 - A.fear), A.fear, day];
    c.save();
    for (let j = 0; j < 23; j++) {
      const el = j % 3 ? 0.08 + 0.16 * noise(j + 16) : 0.32 + 0.3 * noise(j + 67);
      const p = space.farPoint(P, j * tau / 23 + t * (j % 3 ? 0.0008 : 0.0014), el);
      if (!p) continue;
      const w = f * (0.61 + noise(j + 27) * 0.58), high = w * (0.12 + 0.12 * noise(j + 37));
      if (abs(p[0]) > R + w || abs(p[1]) > Y + high) continue;
      for (let i = 0; i < 3; i++) if (layers[i] > 0.005) {
        c.globalAlpha = layers[i] * (0.52 + noise(j + 151) * 0.4);
        c.drawImage(cloudArt[i](), p[0] - w / 2, p[1] - high / 2, w, high);
      }
    }
    c.restore();
  }
  // Draw over the flat edge of the distant land, before any near buildings.
  function shore(c, P, X, A) {
    const f = P.f, h = P.horizon, R = X * 1.4 + 200;
    const day = (1 - A.haze) * (1 - A.fear);
    c.save();
    const span = tau / 4 * f;
    // The upper edge of the hill behind the roof disappears in the haze.
    const inland = smooth(0.18, -0.58, cos(P.yaw)) * A.haze;
    if (inland > 0) {
      c.globalAlpha = inland;
      const fog = css(A.hz), clear = css(A.hz, 0);
      box(c, -R, h - f * 0.31, 2 * R, f * 0.49,
        fade(c, 0, h - f * 0.31, 0, h + f * 0.18, clear, fog, fog, fog, clear));
    }
    c.globalAlpha = 0.43 - day * 0.2;
    for (let x = -frac(P.yaw / (tau / 4)) * span - Math.ceil(R / span) * span; x < R; x += span) {
      if (x + span < -R) continue;
      c.drawImage(distant(), x, h - f * 0.224, span + 0.7, f * 0.34);
    }
    c.restore();
  }


  // The air: haze 1 is the blind morning, 0 a clear one; fear turns it violet.
  const AIRS = { blind: [rgb('#365f91'), rgb('#a5788c'), rgb('#ffa66c'), rgb('#ffcf94')], fear: [rgb('#191538'), rgb('#48326d'), rgb('#90618b'), rgb('#cf8590')], clear: [rgb('#15518c'), rgb('#509fd5'), rgb('#b6e3ee'), rgb('#ffebb9')] };
  const airOf = (haze, fear) => { const k = [0, 1, 2, 3].map(i => mid(mid(AIRS.clear[i], AIRS.blind[i], haze), AIRS.fear[i], fear)); return { sky: k, hz: k[3], haze, fear, from: lerp(2300, 260, haze), to: lerp(14000, 2500, haze), most: lerp(0.62, 0.97, haze), sun: 1 - 0.75 * fear }; };
  const mist = (A, d) => A.most * smooth(A.from, A.to, d);
  const lit = (base, k, A, d) => { const w = clamp(k, 0, 1) * A.sun, c = [base[0] * (0.56 + 0.55 * w), base[1] * (0.55 + 0.46 * w), base[2] * (0.62 + 0.26 * w)]; return css(mid(c, A.hz, mist(A, d))); };
  const cloudPics = lazy(() => [0, 1, 2].map(i => puff(i * 7 + 3, { hi: '#fffaf0', mid: '#f7ddc6', lo: '#d3ad9c', from: [0.8, -0.5] }))), leafPics = lazy(() => [0, 1, 2].map(i => puff(i * 5 + 2, { hi: '#b9cf6a', mid: '#5f8d3f', lo: '#26472c', from: [0.7, -0.8] }))), dustPics = lazy(() => [0, 1].map(i => puff(i * 9 + 4, { hi: '#fff1dc', mid: '#d9bd9c', lo: '#a98c74', from: [0.7, -0.7] })));

  function skyAndSea(c, P, X, Y, A, t) {
    const h = P.horizon, R = X * 1.4 + 200, [zen, half, low] = A.sky, g = c.createLinearGradient(0, h - P.f * 0.88, 0, h + 4); [[0, zen], [0.55, half], [0.88, low], [1, A.hz]].forEach(([u, k]) => g.addColorStop(u, css(k)));
    c.fillStyle = g; c.fillRect(-R, -Y * 1.4 - 200, 2 * R, 2.8 * Y + 400);
    const s = space.farPoint(P, Math.atan2(SUN[0], SUN[2]), 0.36); if (s) { glow(c, s[0], s[1], 0.55 * P.f, '#ffe9bd', 0.75 * A.sun); glow(c, s[0], s[1], 0.2 * P.f, '#fff6dd', 0.8 * A.sun); disc(c, s[0], s[1], 0.05 * P.f, rgba('#fffaf0', 0.95 * A.sun)); }
    for (let i = 0; i < 16; i++) { const p = space.farPoint(P, i * 0.41 + noise(i) * 0.4 + t * 0.0012, 0.05 + 0.16 * noise(i + 9)); if (p && abs(p[0]) < R + 300) { const r = P.f * (0.1 + 0.12 * noise(i + 4)); c.save(); c.translate(p[0], p[1]); c.scale(1.9, 0.46); billow(c, cloudPics()[i % 3], 0, 0, r, 0.5 * (1 - 0.35 * A.haze) * (1 - 0.45 * A.fear)); c.restore(); } }
    airPaint(c, P, R, Y, A, t);
    // land across the bay, then the water, coloured by how far away it is
    const E = P.pos, near1 = 1 - smooth(0.55, 0.95, A.haze), span1 = Math.atan(R / P.f) * 1.1, W = 90000;
    if (near1 > 0) for (let k = 0; k < 2; k++) { const pts = []; for (let i = 0; i <= 60; i++) { const az = P.yaw + lerp(-span1, span1, i / 60); if (cos(az) < 0.05) continue; const el = (0.03 + 0.012 * sin(az * 7 + k * 2) + 0.009 * sin(az * 17 + k) + 0.004 * sin(az * 43) + 0.002 * sin(az * 97)) * (k ? 0.62 : 1) * smooth(0.03, 0.42, abs(az + (k ? 0.04 : -0.02))), p = space.farPoint(P, az, el); if (p) pts.push([p[0], p[1]]); } if (pts.length > 2) poly(c, [...pts, [pts[pts.length - 1][0], h + 2], [pts[0][0], h + 2]], css(mid([92, 126, 156], A.hz, k ? 0.4 : 0.62), near1)); }
    const high = E[1] - SEA, top = space.face(c, P, [[-W, SEA, QUAY], [W, SEA, QUAY], [W, SEA, 80000], [-W, SEA, 80000]], () => { const g1 = c.createLinearGradient(0, h, 0, h + P.f), low1 = u => { const d = high / max(0.004, u); return css(mid(mid(mid([44, 104, 134], [96, 158, 182], smooth(1500, 12000, d)), mid([178, 146, 134], [96, 80, 138], A.fear), A.haze), A.hz, max(mist(A, d), smooth(6000, 60000, d) * 0.8))); }; for (const u of [0, 0.012, 0.03, 0.06, 0.11, 0.2, 0.36, 0.6, 1]) g1.addColorStop(u, low1(u)); return g1; });
    if (top) {
      // A broken reflection beyond the top of the avenue, including the
      // brief glimpse of the violet bay behind the runaway wheel.
      c.save(); c.beginPath(); quadPath(c, top); c.clip();
      const calm = A.fear > 0.5 ? '#ffb3c3' : '#fff4c5';
      for (let i = 0; i < (LITE ? 80 : 155); i++) {
        const z = QUAY + noise(i + 53) ** 2 * 8200;
        const q = P.proj([(noise(29 * i) - 0.38) * (z * 1.6), SEA + 1, z]);
        if (!q || abs(q[0]) > R || abs(q[1]) > Y + 100) continue;
        const w = P.f / q[2] * (42 + 86 * noise(33 + i)), k = 0.5 + 0.5 * sin(t * 1.4 + i);
        box(c, q[0] - w / 2, q[1], w * (0.5 + k), 0.9 + k, rgba(calm, 0.08 + 0.34 * k));
      }
      c.restore();
    }
    if (top && near1 > 0) {
      c.fillStyle = rgba('#fff3d6', 0.5 * near1 * A.sun); c.beginPath(); for (let i = 0; i < 150; i++) { const u = noise(i * 1.7), z = QUAY + 200 + 9000 * u * u, x = (z - E[2]) * 0.55 * (noise(i + 3) * 1.7 - 0.2) + 300 * sin(i), q = P.proj([x, SEA + 1, z]); if (!q || abs(q[0]) > R || q[2] < 900) continue; const w = P.f / q[2] * (30 + 60 * noise(i + 8)) * (0.4 + 0.6 * abs(sin(t * 0.9 + i * 2.1))), hh = max(0.7, P.f / q[2] * 3.2); c.rect(q[0] - w / 2, q[1] - hh / 2, w, hh); } c.fill();
    }
  }
  // Opaque windows and a translucent wash on the plaster. The original
  // wall underneath still supplies the building colour and sun direction.
  function pane(c, x, y, w, h, seed) {
    const warm = noise(seed) > 0.83;
    box(c, x - 3, y - 4, w + 6, h + 7, '#282039');
    const sky = warm ? ['#b3492b', '#ffcc76', '#fff6b7'] : ['#1e303f', '#48758c', '#f4ad78'];
    box(c, x, y, w, h, fade(c, x, y, x, y + h * 1.16, ...sky));
    const v = 0.15 + noise(seed * 5) * 0.74;
    poly(c, [[x, y], [x + w * v, y], [x, y + h * 0.9]], '#fff7d936');
    if (noise(seed * 17) < 0.4) box(c, x, y, w, h * 0.34, '#19172a77');
    box(c, x + w / 2, y, 3, h, '#253045');
    box(c, x, y + h * 0.34, w, 2, '#263549');
    box(c, x - 4, y + h, w + 8, 3, '#ffebc6');
  }
  const fronts = Array.from({ length: 4 }, (_, k) => paper(336, 960, (c, w, h) => {
    const cottage = k === 0, balcony = k === 1 || k === 2, wall = ['#5b2830', '#304457', '#983326', '#403042'][k];
    for (let i = 0; i < 10; i++) {
      const y = i * 96;
      box(c, 0, y, w, 96, fade(c, 0, y, 0, y + 96, '#23182dd9', '#76413d44', '#ffdd9921'));
      const n = cottage ? 3 : balcony ? 4 : 2;
      for (let j = 0; j < n; j++) {
        const x = 18 + j * 300 / n, seed = j * 29 + i * 13 + k * 337;
        pane(c, x + (balcony ? 4 : 18), y + 18, balcony ? 61 : 54, 51, seed);
        if (balcony && noise(seed + 91) > 0.68) {
          box(c, x + 6, y + 59, 54, 21, '#903729');
          for (let m = 0; m < 21; m++) disc(c, x + 8 + 50 * noise(seed + m), y + 45 + 14 * noise(seed + m * 3), 7, m % 3 ? '#2c5046' : '#a0b162');
        }
      }
      if (balcony) {
        box(c, 9, y + 51, w - 18, 4, wall);
        for (let x = 10; x < w - 10; x += 17) box(c, x, y + 54, 3, 26, wall);
        box(c, 5, y + 79, w - 10, 12, wall); box(c, 5, y + 79, w - 10, 4, '#ffe4ad');
        if (i % 3 === 0) {
          box(c, 189, y + 51, 36, 33, '#f6d8a5'); box(c, 189, y + 72, 36, 5, '#bd472f');
        }
      } else {
        box(c, 0, y + 87, w, 7, wall);
        if (cottage) {
          for (let x = 14; x < w; x += 100) box(c, x, y, 6, 90, wall);
        } else {
          box(c, 139, y + 12, 40, 52, wall);
          for (let j = 0; j < 6; j++) box(c, 142, y + 17 + j * 7, 34, 3, '#ccb88b');
        }
      }
    }
    for (const x of [6, w - 16]) {
      box(c, x, 0, 9, h, '#28192c77'); box(c, x, 0, 3, h, '#ffeabcbb');
    }
    flecks(c, w, h, 5700, k + 24, 0.19);
  }));
  // Crop downwards from the roof. The store loses entire floors into
  // the street, so a window must keep its height even during a collapse.
  function facade(c, P, b, p, q, n, k, A, d, tall) {
    const range = LITE ? 890 : 1410;
    if (d >= range || tall < 64) return false;
    const h = b.y1 - (b.fh ? b.g : b.y0 + 26);
    if (h <= 0) return false;
    const floors = min(10, b.fh ? h / b.fh : max(1, round(h / (b.flat ? 32 : 42))));
    const variant = !b.flat ? 0 : n[1] ? 1 + (abs(b.seed || 0) % 2) : 3;
    const pic = fronts[variant](), y = b.y1 - h;
    const size = tall > 350 ? (LITE ? 3 : 5) : tall > 160 ? 2 : 1;
    c.save();
    c.globalAlpha = (0.82 + k * 0.17) * (1 - mist(A, d)) * (1 - 0.23 * A.fear) * smooth(range, range * 0.7, d) * smooth(64, 98, tall);
    model.pin(c, P, [[p[0], y, p[1]], [q[0], y, q[1]], [q[0], b.y1, q[1]], [p[0], b.y1, p[1]]], pic,
      { nu: size, nv: size, part: [0, 0, pic.width, pic.height * floors / 10], alpha: true });
    c.restore();
    return d < range * 0.7 && tall >= 98;
  }
  const office = paper(960, 660, (c, w, h) => {
    box(c, 0, 0, w, 32, fade(c, 0, 0, 0, 32, '#fce5bd', '#cf9379', '#45202a'));
    box(c, 0, 33, w, 49, '#a42522');
    for (const y of [37, 74]) box(c, 0, y, w, 3, '#ffce7e');
    for (let x = 60; x < w; x += 210) seal(c, x, 57, 0.42, '#ffd480');
    for (let i = 0; i < 4; i++) {
      const y = i * 127 + 94;
      box(c, 0, y, w, 126, fade(c, 0, y, 0, y + 126, '#5f3949ad', '#e7c8946b', '#553036cc'));
      for (let j = 0; j < 8; j++) pane(c, j * 116 + 24, y + 14, 100, 94, i * 103 + j * 71);
      box(c, 0, y + 119, w, 7, '#fff1c6');
    }
    box(c, 0, 603, w, 57, '#382636');
    for (let i = 0; i <= 8; i++) {
      const x = 15 + 116 * i;
      box(c, x - 7, 82, 14, 578, '#502a2a65'); box(c, x - 5, 82, 6, 578, '#ffebc2');
    }
    flecks(c, w, h, 18500, 172, 0.19);
  });
  function roadPaint(c, P, A, a, b, d) {
    if (a < 170 || d > 1550) return;
    for (const x of [0, 900]) {
      const strip = (x1, x2, z1, z2, col) => {
        const pt = (u, z) => [x + u, groundY(x, z) + 2.1, z];
        space.face(c, P, [pt(x1, z1), pt(x2, z1), pt(x2, z2), pt(x1, z2)], col);
      };
      for (const side of sides) {
        const u = side * 72;
        strip(u, 1.12 * u, a, b, lit([76, 78, 87], 0.5, A, d));
        strip(u - 3, u, a, b, lit([255, 180, 55], 0.55, A, d));
        strip(u * 1.1, u * 1.15, a, b, lit([243, 217, 174], 0.78, A, d));
      }
      if (a === 330 || a === 1080) for (let u = -62; u < 70; u += 16)
        strip(u, u + 9, a + 38, a + 78, lit([255, 237, 199], 0.6, A, d));
    }
  }

  const WALLS = ['#f0e4d0', '#e4d2b6', '#d8c9b4', '#f4ece0', '#cfd3d2', '#dcb99a', '#c9b7a4', '#e9dcc6'].map(rgb), TILES = ['#4d6076', '#8a4a38', '#3d4a56', '#6b7f86', '#a35c40', '#56504e'].map(rgb), DECK = ['#a9a7a0', '#8fa39a', '#b5a594', '#9aa4ad'].map(rgb);
  const TOWER = [0, 0, 1010];
  const TOWN = lazy(() => {
    const out = [], CX = 150, CZ = 136;
    for (let gx = -17; gx <= 17; gx++) for (let gz = -24; gz <= 14; gz++) {
      const n = noise(gx * 31 + gz * 7.3), n2 = noise(gx * 5.1 + gz * 17.9), x = gx * CX + (n - 0.5) * 12, z = gz * CZ + (n2 - 0.5) * 10; if (!gx && z > -200) continue; if ((gx === 4 || gx === 5) && gz > 3 && gz < 8 || gx === 7 && gz === 10 || gx === 1 && gz === 5) continue; // the plots wild.js builds on, and the square before the store
      if (abs(gx) < 3 && abs(gz) < 3) continue; if (((gz % 5) + 5) % 5 === 3 || gx === 6 || gx === -7) continue; if (hypot(x - TOWER[0], z - TOWER[2]) < 195) continue;
      const slope = z > 300 || z < -900, far = z > 1300, flat = noise(gx * 3.3 + gz * 9.7) > (far ? 0.45 : 0.72), y0 = groundY(x, z) - 26, w = lerp(44, 56, n2), d = lerp(40, 50, n);
      const h = flat ? lerp(150, far ? 400 : 235, noise(gx + gz * 3.1)) + 26 : lerp(66, 104, n) + 26;
      out.push({ x0: x - w, x1: x + w, z0: z - d, z1: z + d, y0, y1: y0 + h, cx: x, cz: z, cy: y0 + h / 2, flat, along: n2 > 0.5, wall: WALLS[floor(n * 7.99)], tile: TILES[floor(n2 * 5.99)], deck: DECK[floor(n2 * 3.99)], seed: gx * 97 + gz * 13, r: hypot(w, d, h / 2) + 30, tree: noise(gx * 7 + gz * 3) > 0.6 });
    }
    return out;
  });
  const quadPath = (c, q) => { c.moveTo(q[0][0], q[0][1]); for (let i = 1; i < q.length; i++) c.lineTo(q[i][0], q[i][1]); c.closePath(); };
  function house(c, P, b, A, d, t) {
    const E = P.pos, px = P.f / max(60, d), W = [], near = P.near + 1;
    const wall = (p, q, n, k) => { if ((E[0] - p[0]) * n[0] + (E[2] - p[1]) * n[1] <= 0) return; W.push([p, q, n, k]); };
    wall([b.x0, b.z0], [b.x1, b.z0], [0, -1], 0.0); wall([b.x1, b.z1], [b.x0, b.z1], [0, 1], 0.55); wall([b.x0, b.z1], [b.x0, b.z0], [-1, 0], 0.05); wall([b.x1, b.z0], [b.x1, b.z1], [1, 0], 1);
    for (const [p, q, n, k] of W) {
      const f = space.face(c, P, [[p[0], b.y0, p[1]], [q[0], b.y0, q[1]], [q[0], b.y1, q[1]], [p[0], b.y1, p[1]]], lit(b.wall, k, A, d)); if (!f) continue;
      const va = P.view([p[0], b.y0, p[1]]), vb = P.view([q[0], b.y0, q[1]]), vc = P.view([p[0], b.y1, p[1]]); if (min(va[2], vb[2], vc[2], vb[2] + vc[2] - va[2]) < near + 8) continue;
      const long = hypot(q[0] - p[0], q[1] - p[1]), H = b.y1 - b.y0, at = (u, y) => { const v = (y - b.y0) / H; return P.screen([0, 1, 2].map(i => va[i] + (vb[i] - va[i]) * u + (vc[i] - va[i]) * v)); }, tall = H * px; if (tall < 22) continue;
      if (facade(c, P, b, p, q, n, k, A, d, tall)) continue;
      const base = b.fh ? b.y1 - b.fh * floor((b.y1 - b.g) / b.fh + 0.001) : b.y0 + 26, glass = css(mid(mid([58, 72, 88], [196, 205, 206], 0.25 + 0.4 * k), A.hz, mist(A, d))), pale = lit([250, 244, 232], k, A, d), dark = lit([96, 84, 78], k * 0.4, A, d);
      if (b.flat) { // storeys of balconies, or stair windows on the short side
        const fl = b.fh ? floor((b.y1 - b.g) / b.fh + 0.001) : max(2, round((H - 26) / 30)), fh = b.fh || (H - 26) / fl; if (n[1]) { c.beginPath(); for (let i = 0; i < fl; i++) quadPath(c, [at(0.05, base + i * fh + 9), at(0.95, base + i * fh + 9), at(0.95, base + i * fh + fh - 3), at(0.05, base + i * fh + fh - 3)]); c.fillStyle = dark; c.fill(); if (tall > 60) { c.beginPath(); for (let i = 0; i < fl; i++) for (let j = 0; j < 4; j++) { const u = 0.08 + j * 0.222; quadPath(c, [at(u, base + i * fh + 10), at(u + 0.14, base + i * fh + 10), at(u + 0.14, base + i * fh + fh - 6), at(u, base + i * fh + fh - 6)]); } c.fillStyle = glass; c.fill(); } c.beginPath(); for (let i = 0; i < fl; i++) quadPath(c, [at(0.03, base + i * fh + 1), at(0.97, base + i * fh + 1), at(0.97, base + i * fh + 12), at(0.03, base + i * fh + 12)]); c.fillStyle = pale; c.fill(); }
        else { c.beginPath(); for (let i = 0; i < fl; i++) for (const u of [0.2, 0.62]) quadPath(c, [at(u, base + i * fh + 9), at(u + 0.17, base + i * fh + 9), at(u + 0.17, base + i * fh + 24), at(u, base + i * fh + 24)]); c.fillStyle = glass; c.fill(); }
      } else { const fl = H > 100 ? 2 : 1; c.beginPath(); for (let i = 0; i < fl; i++) for (const u of long > 90 ? [0.12, 0.42, 0.7] : [0.18, 0.6]) quadPath(c, [at(u, base + 10 + i * 34), at(u + 0.18, base + 10 + i * 34), at(u + 0.18, base + 28 + i * 34), at(u, base + 28 + i * 34)]); c.fillStyle = glass; c.fill(); if (tall > 90) { c.strokeStyle = pale; c.lineWidth = max(0.8, 1.6 * px); c.stroke(); } if (fl > 1) line(c, [at(0, base + 34), at(1, base + 34)], dark, max(0.7, 2 * px)); }
    }
    if (b.flat) {
      if (E[1] > b.y1) { space.face(c, P, [[b.x0, b.y1, b.z0], [b.x1, b.y1, b.z0], [b.x1, b.y1, b.z1], [b.x0, b.y1, b.z1]], lit(b.deck, 0.75, A, d), lit([250, 244, 232], 0.8, A, d), max(0.8, 4 * px));
        if (d < 2200) for (const [ox, oz, s, h] of [[-0.4, 0.3, 15, 20], [0.35, -0.3, 10, 12]]) { const X = b.cx + ox * 70, Z = b.cz + oz * 60, q = { x0: X - s, x1: X + s, z0: Z - s, z1: Z + s, y0: b.y1, y1: b.y1 + h }; boxy(c, P, q, [214, 212, 204], A, d); } }
    } else { // a tiled roof with eaves
      const o = 9, r = 34, al = b.along, y = b.y1 - 3, R0 = al ? [b.x0 - o, y + r, b.cz] : [b.cx, y + r, b.z0 - o], R1 = al ? [b.x1 + o, y + r, b.cz] : [b.cx, y + r, b.z1 + o];
      const S = al ? [[[b.x0 - o, y - 3, b.z0 - o], [b.x1 + o, y - 3, b.z0 - o], R1, R0, 0.28, [0, 0.8, -0.6]], [[b.x1 + o, y - 3, b.z1 + o], [b.x0 - o, y - 3, b.z1 + o], R0, R1, 0.85, [0, 0.8, 0.6]]] : [[[b.x1 + o, y - 3, b.z0 - o], [b.x1 + o, y - 3, b.z1 + o], R1, R0, 1.0, [0.6, 0.8, 0]], [[b.x0 - o, y - 3, b.z1 + o], [b.x0 - o, y - 3, b.z0 - o], R0, R1, 0.14, [-0.6, 0.8, 0]]];
      // gables
      const gab = al ? [[[b.x0, y, b.z1], [b.x0, y, b.z0], [b.x0, y + r - 4, b.cz], -1, 0, 0.05], [[b.x1, y, b.z0], [b.x1, y, b.z1], [b.x1, y + r - 4, b.cz], 1, 0, 1]] : [[[b.x0, y, b.z0], [b.x1, y, b.z0], [b.cx, y + r - 4, b.z0], 0, -1, 0], [[b.x1, y, b.z1], [b.x0, y, b.z1], [b.cx, y + r - 4, b.z1], 0, 1, 0.55]];
      for (const [p, q, a, nx, nz, k] of gab) if ((E[0] - p[0]) * nx + (E[2] - p[2]) * nz > 0) space.face(c, P, [p, q, a], lit(b.wall, k, A, d));
      for (const [p, q, a, e, k, n] of S) { if (dot(sub(E, p), n) <= 0) continue; space.face(c, P, [p, q, a, e], lit(b.tile, k, A, d)); if (d < 850) {
          for (let j = 1; j < 6; j++) {
            const u = j / 6;
            space.seg(c, P, mid(p, e, u), mid(q, a, u), lit(times(b.tile, 1.45), k, A, d), max(0.65, px));
          }
        }
        if (d < 1300) { const col = lit(times(b.tile, 0.72), k, A, d), m = d < 600 ? 13 : 7; for (let i = 1; i < m; i++) space.seg(c, P, mid(p, q, i / m), mid(e, a, i / m), col, max(0.6, 1.5 * px)); } space.seg(c, P, p, q, lit(times(b.tile, 0.6), k, A, d), max(0.7, 3 * px)); }
      space.seg(c, P, R0, R1, lit(times(b.tile, 1.25), 0.8, A, d), max(1, 4.6 * px));
    }
  }
  function boxy(c, P, b, base, A, d) {
    const E = P.pos; if (E[2] < b.z0) space.face(c, P, [[b.x0, b.y0, b.z0], [b.x1, b.y0, b.z0], [b.x1, b.y1, b.z0], [b.x0, b.y1, b.z0]], lit(base, 0, A, d)); if (E[2] > b.z1) space.face(c, P, [[b.x1, b.y0, b.z1], [b.x0, b.y0, b.z1], [b.x0, b.y1, b.z1], [b.x1, b.y1, b.z1]], lit(base, 0.55, A, d));
    if (E[0] < b.x0) space.face(c, P, [[b.x0, b.y0, b.z1], [b.x0, b.y0, b.z0], [b.x0, b.y1, b.z0], [b.x0, b.y1, b.z1]], lit(base, 0.05, A, d)); if (E[0] > b.x1) space.face(c, P, [[b.x1, b.y0, b.z0], [b.x1, b.y0, b.z1], [b.x1, b.y1, b.z1], [b.x1, b.y1, b.z0]], lit(base, 1, A, d)); if (E[1] > b.y1) space.face(c, P, [[b.x0, b.y1, b.z0], [b.x1, b.y1, b.z0], [b.x1, b.y1, b.z1], [b.x0, b.y1, b.z1]], lit(base, 0.8, A, d));
  }
  const seen = (P, p, r, X, Y) => { const v = P.view(p); return v[2] > -r && abs(v[0]) < max(0, v[2]) * X / P.f + r * 1.4 && abs(v[1]) < max(0, v[2]) * Y / P.f + r * 1.4; };
  // The ground: the hill in strips, the avenue with its markings, cross streets.
  function land1(c, P, X, Y, A) {
    const E = P.pos, zs = [-3400, -2600, -2000, -1600, -1200, -900, -600, -350, -170, 0, 170, 330, 500, 680, 880, 1080, 1300, 1520, 1740, 1900, QUAY], strips = zs.slice(1).map((z, i) => [zs[i], z]).sort((a, b) => max(b[0] - E[2], E[2] - b[1]) - max(a[0] - E[2], E[2] - a[1]));
    for (const [a, b] of strips) { const d = max(120, hypot((a + b) / 2 - E[2], E[1] - groundY(0, (a + b) / 2))), xs = [-3000, -2000, -1200, -120, 120, 900, 1200, 2000, 3000];
      // Fade the distant uphill strips into the skyline behind the road.
      if (a < -1200) c.globalAlpha = smooth(-2850, -1200, a);
      for (let i = 0; i < 8; i++) { const u = xs[i], v = xs[i + 1]; space.face(c, P, [[u, groundY(u, a), a], [v, groundY(v, a), a], [v, groundY(v, b), b], [u, groundY(u, b), b]], lit(i === 3 && a >= -170 ? [94, 97, 113] : [172, 158, 138], 0.45, A, d), lit(i === 3 && a >= -170 ? [94, 97, 113] : [172, 158, 138], 0.45, A, d), 1); }
      if (a < -1200) c.globalAlpha = 1;
      if (a >= 170) { const y9 = z1 => groundY(900, z1) + 1; space.face(c, P, [[812, y9(a), a], [988, y9(a), a], [988, y9(b), b], [812, y9(b), b]], lit([94, 97, 113], 0.45, A, d)); for (let z = a; z < b; z += 80) space.face(c, P, [[897, y9(z) + 1, z], [903, y9(z) + 1, z], [903, y9(z + 40) + 1, z + 40], [897, y9(z + 40) + 1, z + 40]], lit([250, 246, 236], 0.5, A, d));
        for (const x of [-92, 92]) space.face(c, P, [[x - 12, groundY(0, a) + 2, a], [x + 12, groundY(0, a) + 2, a], [x + 12, groundY(0, b) + 2, b], [x - 12, groundY(0, b) + 2, b]], lit([206, 198, 186], 0.5, A, d)); for (let z = a; z < b; z += 60) { const y = z1 => groundY(0, z1) + 1; space.face(c, P, [[-3, y(z), z], [3, y(z), z], [3, y(z + 30), z + 30], [-3, y(z + 30), z + 30]], lit([250, 246, 236], 0.5, A, d)); } }
      roadPaint(c, P, A, a, b, d);
    }
    // the quay wall
    const d = max(200, QUAY - E[2]); if (E[2] > QUAY) for (let i = -10; i < 10; i++) { const x = i * 300; space.face(c, P, [[x + 300, SEA - 60, QUAY], [x, SEA - 60, QUAY], [x, groundY(x, QUAY), QUAY], [x + 300, groundY(x + 300, QUAY), QUAY]], lit([170, 162, 150], 0.55, A, hypot(x + 150 - E[0], d))); }
  }
  // The water tower by the avenue: a round tank on four legs. It is its own mesh, so that it can rock.
  const tankMesh = lazy(() => { const st = mats.paint('#ece6d8'), red = mats.paint('#c8492f'), leg = mats.metal('#446277', { metal: 0.48 }), p = (q, y, r) => [cos(q) * r, y, sin(q) * r]; return join(lathe([[0, 208], [30, 208], [50, 222], [54, 236], [54, 250]], 26, st), lathe([[54.4, 250], [54.4, 274]], 26, red), lathe([[54, 274], [54, 290], [50, 302], [26, 318], [2, 322]], 26, st), ...[0, 1, 2, 3].map(i => { const a = PI / 4 + i * PI / 2, b = a + PI / 2; return join(tube([p(a, 0, 52), p(a, 105, 45), p(a, 214, 38)], 3.4, 7, leg), tube([p(a, 20, 51), p(b, 104, 45)], 1.3, 5, leg), tube([p(a, 104, 45), p(b, 200, 39)], 1.3, 5, leg), tube([p(a, 104, 45), p(b, 104, 45)], 1.6, 5, leg)); }), tube([[0, 0, 0], [0, 100, 0], [0, 210, 0]], 6, 10, leg), lathe([[49, 225], [60, 225], [60, 230], [53, 230]], 26, leg),
    lathe([[54.7, 285], [54.7, 290]], 26, leg),
    ...[248, 274].map(y => lathe([[55, y], [55, y + 2.5]], 26, gilt)),
    ...sides.map(s => tube([[s * 7, 228, -56], [s * 7, 302, -56], [s * 7, 306, -48]], 1.2, 5, leg)),
    ...Array.from({ length: LITE ? 6 : 10 }, (_, i) => {
      const y = 235 + (LITE ? 12 : 7) * i;
      return tube([[-7, y, -56], [7, y, -56]], 0.92, 4, leg);
    })); });
  // The same claw stamp as the key, here in worn lacquer. Keep the inlay
  // on the floor plane so the pupils and their shadows pass over it.
  const boards = paper(1512, 1104, (c, w, h) => {
    const ox = w / 2, oy = 409;
    for (let i = 0; i < 18; i++) {
      const x = i * 84, n = noise(i + 3);
      box(c, x, 0, 84, h, fade(c, x, 0, x + 84, 0, '#844024', '#d78046', '#ab562d', '#d77e45'));
      box(c, x, 0, 84, h, rgba('#4c1820', 0.31 * n));
      for (let j = 0; j < 58; j++) {
        const s = i * 101 + j, y = noise(s) * (h + 540) - 540, u = x + 5 + noise(s + 42) * 74;
        const a = 4 * sin(j), l = 90 + 590 * noise(s + 48);
        c.beginPath(); c.moveTo(u, y); c.bezierCurveTo(u + a, y + l / 4, u - a, y + l * 0.67, u, y + l);
        c.strokeStyle = rgba(j % 2 ? '#531322' : '#ffe197', 0.05 + 0.18 * noise(s + 73));
        c.lineWidth = 0.7 + noise(s + 20) * 2.8; c.stroke();
      }
      const knot = 130 + noise(13 * i) * 830;
      c.save(); c.translate(x + 21 + n * 40, knot); c.scale(1, 4.8);
      for (let j = 1; j <= 8; j++) ring(c, 0, 0, j * 1.8, rgba('#4a1921', 0.17), j === 1 ? 4 : 0.65);
      c.restore();
      box(c, x, 0, 3, h, '#582628'); box(c, x + 3, 0, 1.6, h, '#f4ab63');
      for (let y = 107 + (i % 3) * 152; y < h; y += 456) {
        box(c, x, y, 84, 2, '#542322'); box(c, x, y + 2, 84, 1.5, '#ed9d61');
        for (const dx of [16, 68]) for (const dy of [-10, 10]) {
          disc(c, x + dx, y + dy, 3, '#582321'); disc(c, x + dx, y + dy + 1, 1.7, '#dc9d5c');
        }
      }
    }
    c.save(); c.translate(ox, oy);
    for (const s of sides) {
      c.save(); c.scale(s, 1);
      for (let i = 0; i < 3; i++) {
        const y = (i - 1) * 29;
        poly(c, [[199, y - 8], [311, y - 6], [547 - abs(i - 1) * 136, y], [202, y + 6]], '#7d2721a6');
      }
      c.restore();
    }
    disc(c, 0, 0, 192, '#9d21164f');
    seal(c, 0, 0, 4.36, '#731f1ce0'); seal(c, 0, 0, 4.02, '#ffc572a6');
    for (let i = 0; i < 48; i++) {
      c.rotate(tau / 48); box(c, -2, 157, 4, i % 4 ? 5 : 11, '#ffda9294');
    }
    c.restore();
    SPOTS.forEach(([x, , z], i) => {
      const u = ox + x * 6, v = (90 - z) * 6;
      glow(c, u, v, 166, '#ffe497', 0.45);
      ring(c, u, v, 110, '#682622a0', 5); ring(c, u, v, 103, '#ffda92b0', 3);
      disc(c, u, v + 108, 16, '#6f2c24'); disc(c, u, v + 108, 10, TEAM[i]);
    });
    for (const [r, col] of [[22, '#6f241f'], [31, '#e8a857'], [47, '#752922']]) {
      c.strokeStyle = col; c.lineWidth = r === 22 ? 16 : 4; c.strokeRect(r, r, w - 2 * r, h - 2 * r);
    }
    for (const x of [0, w]) for (const y of [0, h]) {
      c.save(); c.translate(x, y); c.scale(x ? -1 : 1, y ? -1 : 1);
      line(c, [[41, 168], [41, 65], [107, 65], [107, 107], [65, 107], [65, 41], [168, 41]], '#712622', 9);
      c.restore();
    }
    for (let i = 0; i < 2100; i++) {
      const u = w * noise(7 * i), v = h * noise(3 * i + 41);
      box(c, u, v, 1 + noise(i) * 3, 4 + noise(i + 11) * 35, rgba('#f9c37c', 0.13 * noise(i + 4)));
    }
    box(c, 0, 0, w, h, fade(c, 0, 0, w, h, '#402037bd', '#d68c592b', '#ffeeb340', '#81352b30', '#3e1629b7'));
    flecks(c, w, h, 38500, 92, 0.24);
  });
  const stairs = [0, 1].map(side => paper(460, 370, (c, w, h) => {
    box(c, 0, 0, w, h, fade(c, 0, 0, 0, h, '#422735', '#edb57d', '#ffe1a8', '#c78358'));
    for (let y = 0; y < h; y += 24) for (let x = y % 48 ? -28 : 0; x < w; x += 56) {
      box(c, x, y, 55, 23, rgba('#fff9db', 0.24 * noise(x + 29 * y)));
    }
    for (const y of [0, 24, 323, 350]) {
      box(c, 0, y, w, 22, '#57282a'); box(c, 0, y, w, 5, '#bb5831'); box(c, 0, y + 5, w, 2, '#ffca75');
    }
    for (const x of [10, 424]) {
      box(c, x, 0, 26, h, fade(c, x, 0, x + 26, 0, '#61202a', '#b74b24', '#461927'));
      for (const y of [44, 303]) box(c, x, y, 26, 12, '#c38846');
    }
    if (!side) {
      box(c, 121, 72, 218, 298, '#462331'); box(c, 129, 82, 202, 288, '#c58448');
      for (const x of [136, 232]) {
        box(c, x, 88, 92, 282, '#572330');
        box(c, x + 6, 98, 80, 143, fade(c, x, 98, x, 241, '#253e55', '#7bb2c1', '#eba774'));
        poly(c, [[x + 6, 98], [x + 75, 98], [x + 6, 189]], '#ffe7cf57');
        for (let y = 128; y < 241; y += 36) box(c, x, y, 92, 5, '#512431');
        box(c, x + 42, 98, 5, 146, '#512431');
        for (let i = 0; i < 7; i++) box(c, x + 7, 251 + 14 * i, 78, 10, '#a55034');
      }
      for (const x of [211, 242]) box(c, x, 222, 8, 57, '#ffb94e');
      for (const x of [56, 349]) {
        box(c, x, 83, 55, 94, '#652c2d');
        for (let y = 90; y < 171; y += 10) box(c, x + 4, y, 47, 5, '#c9865c');
      }
    } else {
      for (let x = 55; x < 410; x += 70) {
        box(c, x, 72, 60, 212, '#63342d');
        for (let y = 79; y < 280; y += 15) box(c, x + 3, y, 54, 6, '#ad5733');
      }
      box(c, 138, 55, 184, 262, fade(c, 138, 0, 322, 0, '#8a1820', '#ec4520', '#9b1d20'));
      seal(c, 230, 167, 1.65, '#ffe69c');
      for (const y of [64, 287, 297]) box(c, 138, y, 184, 5, '#ffc058');
    }
    flecks(c, w, h, 9800, 103, 0.29);
  }));
  const linens = ['#9e3024', '#22446e', '#b55824'].map(col => paper(144, 192, (c, w, h) => {
    box(c, 0, 0, w, h, fade(c, 0, 0, w, 0, '#42315c84', '#fffccc7a', '#54457857', '#fff7ca95', '#6843687a'));
    seal(c, 72, 81, 0.84, col);
    for (const y of [144, 157]) box(c, 0, y, w, 5, col);
  }));

  // ---- The roof: a training deck, a stairhouse, washing on the line, and the stand with the key and the two sensors. ----
  const HALF = [230, 170], STAND = [94, 3, 36], PS = 0.2, SPOTS = [[44, 3, -34], [0, 3, -34], [-44, 3, -34]]; // the three, west to east as the marks on the key
  const TEAM = ['#e8b21e', '#d63a2c', '#2f6fd0'];
  const woodM = mats.paint('#ae3220'), woodD = mats.paint('#461926'), ropeM = mats.matte('#d9c6a0');
  const gilt = mats.metal('#ffbb51', { metal: 0.52, spec: 0.72 });
  const standMesh = lazy(() => join(
    ...sides.flatMap(s => [
      ...[4, 14.5, 52, 61, 69].map(y => move(block(6.4, 2.2, 6.4, gilt), { at: [s * 24, y, 0] })),
      move(block(6.2, 5.6, 6.8, woodD), { at: [s * 30, 64, 0] }),
      move(block(1.4, 6, 7.1, gilt), { at: [s * 29, 64, 0] }),
      move(block(8, 0.9, 24, gilt), { at: [s * 24, 3, 0] })
    ]),
    move(block(51, 1.1, 15.4, gilt), { at: [0, 11.3, 1] }),
    move(block(60, 0.9, 6.5, gilt), { at: [0, 67.5, 0] }),
    ...sides.map(s => move(block(5, 66, 5, woodM, { bevel: 1 }), { at: [s * 24, 0, 0] })), move(block(66, 5, 6.4, woodM, { bevel: 1.2 }), { at: [0, 64, 0] }), move(block(54, 3.4, 4, woodD, { bevel: 0.8 }), { at: [0, 55, 0] }), move(block(52, 7, 15, woodM, { bevel: 1 }), { at: [0, 8, 1] }), ...sides.map(s => move(block(7, 3.4, 24, woodD, { bevel: 0.8 }), { at: [s * 24, 0, 0] }))));
  const bucketMesh = lazy(() => join(lathe([[0, 0], [6, 0], [7.4, 12], [7.8, 12.6]], 16, mats.plastic('#5a8fb8')), tube([[13, 0, 2], [6, 22, 0], [-3, 48, -3]], 0.8, 6, woodM), move(ball(4, ropeM, 9, 6), { at: [13, 2, 2], scale: [1.3, 0.6, 1] })));
  // One sensor, from the robot's own drawing: a steel cheek plate with two lamps. x = 0 is its middle.
  const sensorMesh = lazy(() => solidsOf(model.robot([28])).filter(S => S.V.reduce((a, v) => a + v[0], 0) > 0).reduce((M, S) => join(M, S), { V: [], F: [] })), SENSOR = [33, 464, -7];
  const sensorOne = lazy(() => { const M = move(sensorMesh(), { at: SENSOR.map(v => -v) }); return [M, model.mirror(M)]; });
  const keyPic = lazy(() => drawing(root.SentaiKeys.renderKey('gekiranger', 'after'), 480, 1090));
  const KEYH = 43, KEYW = KEYH * 240 / 545, KEYAT = [94, 37.5, 36];
  function roof(items, c, P, L, B, A, T, o) {
    const E = P.pos, [hx, hz] = HALF, d0 = max(60, hypot(E[0], E[1], E[2])), wallB = [232, 222, 204], flo = (x0, x1, z0, z1, y, base, k = 0.72) => space.face(c, P, [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], lit(base, k, A, d0));
    items.push({ d: 9e4, draw() {
      // the building under it: a front of tall windows with the company's stripe
      for (const [p, q, n, k] of [[[-hx, -hz], [hx, -hz], [0, -1], 0], [[hx, hz], [-hx, hz], [0, 1], 0.55], [[-hx, hz], [-hx, -hz], [-1, 0], 0.05], [[hx, -hz], [hx, hz], [1, 0], 1]]) {
        if ((E[0] - p[0]) * n[0] + (E[2] - p[1]) * n[1] <= 0) continue; const at = (u, y) => [lerp(p[0], q[0], u), y, lerp(p[1], q[1], u)], f = (u, v, y0, y1, col) => space.face(c, P, [at(u, y0), at(v, y0), at(v, y1), at(u, y1)], col);
        f(0, 1, STREET - 40, 16, lit(wallB, k, A, d0)); for (let i = 0; i < 4; i++) { const y = STREET + 34 + i * 62; for (let j = 0; j < 8; j++) f(0.03 + j * 0.12, 0.03 + j * 0.12 + 0.1, y, y + 42, lit([96, 122, 142], 0.3 + k * 0.6, A, d0)); } f(0, 1, -26, -14, lit([200, 72, 46], k, A, d0));
        c.save(); c.globalAlpha = (0.78 + 0.18 * k) * (1 - mist(A, d0)) * (1 - 0.38 * A.fear);
        model.pin(c, P, [at(0, STREET), at(1, STREET), at(1, 16), at(0, 16)], office(), { nu: LITE ? 4 : 7, nv: LITE ? 3 : 6 });
        c.restore();
      }
      flo(-hx, hx, -hz, hz, 0, [190, 184, 172]); for (let i = 1; i < 8; i++) { const x = lerp(-hx, hx, i / 8); space.seg(c, P, [x, 0.2, -hz], [x, 0.2, hz], lit([160, 152, 142], 0.7, A, d0), 1.2); } for (let i = 1; i < 6; i++) { const z = lerp(-hz, hz, i / 6); space.seg(c, P, [-hx, 0.2, z], [hx, 0.2, z], lit([160, 152, 142], 0.7, A, d0), 1.2); }
      // the deck of boards, worn pale where people stand
      flo(-128, 128, -96, 92, 1.5, [120, 78, 48], 0.4); flo(-126, 126, -94, 90, 3, [196, 140, 88]); for (let i = 0; i < 18; i++) { const x = -126 + i * 14; flo(x, x + 14, -94, 90, 3, times([200, 144, 92], 0.92 + 0.14 * noise(i + 3))); space.seg(c, P, [x, 3.1, -94], [x, 3.1, 90], lit([126, 82, 50], 0.6, A, d0), 1.1); }
      if (E[1] > 3 && d0 < 1150) {
        c.save();
        c.globalAlpha = 0.94 * (1 - 0.5 * A.fear) * (1 - smooth(770, 1150, d0));
        model.sheet(c, P, (u, v) => [lerp(-126, 126, u), 3.03, lerp(90, -94, v)], boards(),
          { nu: LITE ? 9 : 15, nv: LITE ? 12 : 19, alpha: true });
        c.restore();
        spill(c, P, STAND, 44, '#311325', 0.56, 'source-over');
      }
      for (const [x, , z] of SPOTS) spill(c, P, [x, 3.2, z], 26, '#ffe2b0', 0.28, 'source-over');
      if (o.shade) o.shade(c);
    } });
    const par = (x0, x1, z0, z1) => { const q = { x0, x1, z0, z1, y0: 0, y1: 15 }, m = [(x0 + x1) / 2, 8, (z0 + z1) / 2]; items.push({ d: depthKey(P, m) + (abs(m[0]) > 200 || abs(m[2]) > 150 ? 0 : 0), draw: () => boxy(c, P, q, [226, 214, 194], A, d0) }); };
    for (let i = 0; i < 6; i++) { const a = lerp(-hx, hx, i / 6), b = lerp(-hx, hx, (i + 1) / 6); par(a, b, hz - 7, hz); par(a, b, -hz, -hz + 7); } for (let i = 0; i < 5; i++) { const a = lerp(-hz, hz, i / 5), b = lerp(-hz, hz, (i + 1) / 5); par(-hx, -hx + 7, a, b); par(hx - 7, hx, a, b); }
    // the stairhouse and its door, a small tank, the bucket and mop
    items.push({ d: depthKey(P, [-168, 34, -118]), draw() { boxy(c, P, { x0: -214, x1: -122, z0: -158, z1: -84, y0: 0, y1: 74 }, [236, 226, 208], A, d0);
      c.save(); c.globalAlpha = (0.94 - 0.45 * A.fear) * (1 - mist(A, d0));
      if (E[2] > -84) model.pin(c, P, [[-122, 0, -84], [-214, 0, -84], [-214, 74, -84], [-122, 74, -84]], stairs[0]());
      if (E[0] > -122) model.pin(c, P, [[-122, 0, -158], [-122, 0, -84], [-122, 74, -84], [-122, 74, -158]], stairs[1]());
      c.restore();
      boxy(c, P, { x0: -220, x1: -116, z0: -164, z1: -78, y0: 74, y1: 80 }, [206, 196, 180], A, d0); } });
    items.push(model.item(c, P, bucketMesh(), { at: [-104, 3, -70] }, L, { beams: B }));
    // washing on the line: three training jackets, a sheet and two towels
    const line1 = [[96, 0, -132], [206, 0, -132]]; for (const p of line1) items.push(model.item(c, P, tube([[0, 0, 0], [0, 30, 0], [0, 62, 0]], 1.6, 7, mats.metal('#b9bcbc', { metal: 0.3 })), { at: p }, L, { beams: B }));
    items.push({ d: depthKey(P, [150, 40, -132]), draw() { space.seg(c, P, [96, 58, -132], [206, 58, -132], lit([240, 236, 224], 0.6, A, d0), 1.4); [[102, 24, 34, 0], [130, 20, 30, 1], [154, 24, 34, 0], [182, 20, 26, 2]].forEach(([x, w, h, k], i) => { const sw = (u, v) => { const s = v * v * (5 + 2 * sin(T * 1.7 + i * 1.3 + u * 2)) * (0.6 + 0.5 * sin(T * 0.8 + i)); return [x + u * w, 58 - v * h, -132 + s]; }; for (let j = 0; j < 4; j++) { const u = j / 4, v = u + 0.25, q = [sw(u, 1), sw(v, 1), sw(v, 0), sw(u, 0)], kk = 0.25 + 0.5 * noise(j + i * 3) * (E[2] > -132 ? 1 : 0.4); space.face(c, P, q, lit([[250, 246, 236], [214, 226, 236], [236, 190, 160]][k], kk, A, d0)); }
      if (d0 < 800) model.sheet(c, P, sw, linens[k](), { nu: 3, nv: 3, alpha: true });
    }); } });
    // the stand, its key and its two sensors
    items.push(model.item(c, P, standMesh(), { at: STAND }, L, { beams: B }));
    if (o.key !== false) items.push({ d: depthKey(P, KEYAT) - 4, draw() { hangKey(c, P, A, T, o.wink || 0); } });
    if (o.sensors) o.sensors.forEach((q, i) => items.push({ d: depthKey(P, q.at) - 6, draw() { draw(c, P, sensorOne()[i], q, L, { beams: B, look: lampLook(q.on) }); lampGlow(c, P, q, q.on); } }));
  }
  const lampLook = on => robotLook({ green: mat(tint('#39503f', '#5cf086', on), { emit: 0.15 + 0.85 * on, spec: 0.6, gloss: 50 }), steel: mats.metal('#a4adb2', { metal: 0.45 }) });
  function lampGlow(c, P, q, on, r = 26) { const p = on > 0 && P.proj(q.at); if (p) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, p[0], p[1], r * (q.scale || 1) * P.f / p[2], '#4fe07a', 0.55 * on); c.restore(); } }
  function hangKey(c, P, A, T, wink) { // it hangs from the crossbar with its bow up, and turns a little in the wind
    const y = 0.16 * sin(T * 0.7), p = (u, v) => { const x = (u - 0.5) * KEYW; return [KEYAT[0] - x * cos(y), KEYAT[1] + (0.5 - v) * KEYH + 9, KEYAT[2] - 2 - x * sin(y)]; }, q = [p(0, 0), p(1, 0), p(1, 1), p(0, 1)].map(P.proj); if (q.some(z => !z)) return; const f = space.area(q) > 0 ? q : [q[1], q[0], q[3], q[2]];
    c.save(); c.transform((f[1][0] - f[0][0]) / 480, (f[1][1] - f[0][1]) / 480, (f[3][0] - f[0][0]) / 1090, (f[3][1] - f[0][1]) / 1090, f[0][0], f[0][1]); c.drawImage(keyPic(), 0, 0); c.restore();
    if (wink > 0) { const m = P.proj(p(0.5, 0.22)); if (m) glow(c, m[0], m[1], 20 * P.f / m[2], '#ffc559', wink); }
  }

  // ---- The three students and their one routine. ----
  const hair2 = lazy(() => join(...[[-9, 20, 4, 0.5], [-4, 25, -3, 0.1], [3, 26, 0, -0.2], [9, 21, 3, -0.6], [0, 22, 8, 0]].map(([x, y, z, r]) => move(tube([[0, 0, 0], [0, 4, 0.6], [0, 8, 2.6]], u => 4.4 * (1 - u) + 0.3, 7, 'hair'), { at: [x, y, z], turn: [0.3, 0, r] }))));
  const tail2 = lazy(() => join(move(ball(4, 'hair', 9, 6), { at: [0, 20, 11] }), tube([[0, 20, 13], [0, 16, 19], [0, 8, 21], [0, -2, 19]], u => 4 * (1 - u * 0.7), 8, 'hair')));
  const fingers = lazy(() => join(...[-1.5, -0.5, 0.5, 1.5].map(i => tube([[i * 2.5, -6, 0], [i * 3.2, -11, -1], [i * 3.4, -15, 1.6]], u => 1.5 - 0.6 * u, 6, 'skin')), tube([[0, -3, -3], [0, -7, -7], [0, -10, -7]], 1.4, 6, 'skin')));
  const belt = lazy(() => join(over(lathe([[17.8, -8], [18.3, -5], [17.8, -2]], 18, 'buckle'), 4), over(move(block(3.4, 17, 1.6, 'buckle', { bevel: 0.6 }), { at: [2.6, -23, -14], turn: [0.1, 0, 0.14] }), 5), over(move(block(3.4, 14, 1.6, 'buckle', { bevel: 0.6 }), { at: [-2, -20, -14], turn: [0.1, 0, -0.2] }), 5)));
  const pupils = TEAM.map((col, i) => figure('person', { drop: ['cap', 'badge'], build: [0.94, 1, 1.04][i], look: { jacket: '#f6efe2', lapel: col, shirt: '#f6efe2', tie: '#f6efe2', trousers: '#f2ead9', shoe: '#d9a07c', dark: '#c98f6d', buckle: mats.cloth(col), hair: ['#5a3a22', '#33211a', '#1b1c26'][i], skin: ['#edbd98', '#dfa67f', '#e6b48e'][i] }, add: { head: i === 0 ? tail2() : i === 1 ? hair2() : hair2(), handL: fingers(), handR: model.mirror(fingers()), chest: belt() } }));
  const sym = rig.sym, wideL = (d, b = 0.5) => ({ root: [0, -d, 0], legL: [b, 0, 0.5], shinL: [-b * 1.7, 0, -0.32], footL: [b * 0.7, 0, 0] });
  const lunge = (s, d = 17) => s > 0 ? { root: [0, -d, 0], legL: [1.0, 0, 0.12], shinL: [-1.05, 0, 0], footL: [0.05, 0, 0], legR: [-0.62, 0, -0.14], shinR: [-0.16, 0, 0], footR: [0.5, 0, 0] } : { root: [0, -d, 0], legR: [1.0, 0, -0.12], shinR: [-1.05, 0, 0], footR: [0.05, 0, 0], legL: [-0.62, 0, 0.14], shinL: [-0.16, 0, 0], footL: [0.5, 0, 0] };
  const POSE = {
    stand: rig.poses.stand,
    salute: sym({ armL: [0.92, 0, -0.18], foreL: [1.15, 0, -0.85], legL: [0, 0, 0.06] }),
    bow: sym({ armL: [0.92, 0, -0.18], foreL: [1.15, 0, -0.85], legL: [0, 0, 0.06], hips: [-0.25, 0, 0], chest: [-0.62, 0, 0], head: [-0.3, 0, 0] }),
    horse: sym({ ...wideL(17), armL: [0.35, 0, 0.5], foreL: [0.5, 0, 0], handL: [1.1, 0, 0] }),
    clawR: { ...lunge(-1), chest: [-0.1, 0.35, 0], head: [0, -0.35, 0], armR: [1.5, 0, 0.05], foreR: [0.1, 0, 0], handR: [0.9, 0, 0], armL: [-0.7, 0, 0.3], foreL: [2.0, 0, 0] },
    clawL: { ...lunge(1), chest: [-0.1, -0.35, 0], head: [0, 0.35, 0], armL: [1.5, 0, -0.05], foreL: [0.1, 0, 0], handL: [0.9, 0, 0], armR: [-0.7, 0, -0.3], foreR: [2.0, 0, 0] },
    sweepUp: { ...lunge(-1, 12), chest: [0.12, 0.2, 0], head: [0.25, 0, 0], armR: [2.75, 0, -0.25], foreR: [0.3, 0, 0], handR: [0.7, 0, 0], armL: [-0.35, 0, 0.7], foreL: [0.4, 0, 0], handL: [0.8, 0, 0] },
    wide: sym({ ...wideL(15), chest: [0.08, 0, 0], armL: [0.5, 0, 1.5], foreL: [1.0, 0, 0.5], handL: [0.5, 0, 0] }),
    low: { root: [0, -36, 0], chest: [-0.45, 0.3, 0], head: [0.35, -0.2, 0], legL: [1.75, 0, 0.35], shinL: [-2.05, 0, 0], footL: [0.35, 0, 0], legR: [0.35, 0, -1.12], shinR: [-0.08, 0, 0], footR: [0, 0, 0.5], armR: [0.9, 0, -0.8], foreR: [0.3, 0, 0], handR: [0.8, 0, 0], armL: [-0.5, 0, 0.9], foreL: [0.6, 0, 0] },
    kick: { root: [0, 0, 0], chest: [0.16, 0, 0], legR: [1.65, 0, -0.05], shinR: [-0.12, 0, 0], footR: [-0.4, 0, 0], legL: [-0.12, 0, 0.05], shinL: [-0.12, 0, 0], footL: [0.2, 0, 0], armL: [1.0, 0, 0.4], foreL: [1.5, 0, 0], armR: [-0.3, 0, -0.7], foreR: [1.2, 0, 0] },
    side: { root: [0, -16, 0], hips: [0, 0.7, 0], chest: [0, 0.5, 0], head: [0, -1.1, 0], legL: [0.6, 0, 0.45], shinL: [-0.9, 0, -0.2], footL: [0.3, 0, 0], legR: [0.5, 0, -0.45], shinR: [-0.85, 0, 0.2], footR: [0.3, 0, 0], armL: [0.2, 0, 1.55], foreL: [0.15, 0, 0], handL: [0.8, 0, 0], armR: [1.2, 0, -0.3], foreR: [1.9, 0, 0] },
    high: sym({ root: [0, -4, 0], chest: [0.18, 0, 0], head: [0.3, 0, 0], armL: [2.75, 0, 0.35], foreL: [0.35, 0, 0], handL: [0.8, 0, 0], legL: [0.1, 0, 0.22], shinL: [-0.2, 0, 0] }),
    coil: sym({ ...wideL(20, 0.6), chest: [-0.06, 0, 0], armL: [-0.75, 0, 0.35], foreL: [2.05, 0, 0], handL: [-0.6, 0, 0] }),
    palms: { ...lunge(1, 15), chest: [-0.14, 0, 0], armL: [1.52, 0, -0.12], foreL: [0.05, 0, 0], handL: [1.35, 0, 0], armR: [1.52, 0, 0.12], foreR: [0.05, 0, 0], handR: [1.35, 0, 0] },
    look: sym({ armL: [0.04, 0, 0.12], foreL: [0.14, 0, 0], legL: [0, 0, 0.05], head: [0.5, 0, 0], chest: [0.06, 0, 0] }),
    reach: { ...rig.poses.stand, armR: [1.75, 0, 0.05], foreR: [0.2, 0, 0], handR: [0.6, 0, 0], head: [0.25, 0, 0], legL: [0.2, 0, 0.05], shinL: [-0.2, 0, 0] }
  };
  // ---- The rampage, between its roar and the three on the roof. r is seconds into it. It lands on a department store and
  // rides it down floor by floor; the store's big wheel breaks loose and it hunts the clatter down the street; it swings
  // at the wheel and cuts a block of flats in four with its claws; and it comes out through a house, straight at the
  // school. What it breaks stays broken for the rest of the film. ----
  const CUT = 93.8, WILD = 26.4, DROPS = [2.1, 2.75, 3.25, 3.65, 3.95, 4.2], SWING = 12.35, FALLS = [14.5, 13.85, 13.2], LANDS = [1.18, 1.43, 1.57], OUT = 20.5;
  let wild = -1, ruin = -1; // seconds into it (-1 outside it), and seconds since it began (1000 once it is over)
  const flatOf = (x0, x1, z0, z1, floors, fh, wall, deck, seed) => { const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, g = groundY(cx, cz); return { x0, x1, z0, z1, y0: g - 26, y1: g + floors * fh, cx, cz, cy: g + floors * fh / 2, g, fh, flat: true, wall, deck, tile: deck, seed, r: hypot((x1 - x0) / 2, (z1 - z0) / 2, floors * fh / 2) + 30 }; };
  const STORE = flatOf(550, 800, 500, 724, 6, 36, [240, 214, 184], [178, 168, 156], 41), TALL = flatOf(998, 1122, 1302, 1418, 13, 34, [232, 206, 178], [170, 164, 158], 42), LAST = flatOf(94, 206, 636, 724, 5, 36, [224, 196, 166], [168, 160, 150], 43);
  const sunkBy = r => DROPS.reduce((a, t) => a + STORE.fh * min(1, max(0, (r - t) / 0.3)) ** 2, 0), roofAt = r => STORE.y1 - sunkBy(r);
  const rubble = (w, d, n, seed, col) => lazy(() => join(...Array.from({ length: n }, (_, i) => { const a = noise(seed + i * 3.1) * tau, q = sqrt(noise(seed + i * 5.3)), s = lerp(0.6, 1.5, noise(seed + i)); return move(block(44 * s, 12 + 12 * noise(i + seed * 2), 34 * s, mats.matte(col[i % col.length]), { bevel: 0 }), { at: [cos(a) * q * w / 2, 34 * (1 - q) * noise(i + seed), sin(a) * q * d / 2], turn: [0.9 * (noise(i * 2.2 + seed) - 0.5), a * 3, 0.9 * (noise(i * 1.7 + seed) - 0.5)] }); })));
  const GREY = ['#d9c3a6', '#b9aa98', '#8f8578', '#c9b092'], heaps = [rubble(250, 230, 34, 3, GREY), rubble(170, 130, 20, 9, GREY), rubble(130, 110, 16, 17, GREY)];
  // The big wheel: two rims, spokes and ten lamps' worth of cabins. It turns about x.
  const WR = 88, wheelMesh = lazy(() => { const red = mats.paint('#d8452f'), pale = mats.paint('#f4ead8'), cab = ['#e8b21e', '#2f6fd0', '#d63a2c', '#3f9a5a', '#f0e6d6'].map(h => mats.paint(h)), ring = (x, r, w) => tube(Array.from({ length: 30 }, (_, i) => [x, cos(i * tau / 30) * r, sin(i * tau / 30) * r]), w, 5, red, { closed: true });
    return join(ring(-9, WR - 3, 2.8), ring(9, WR - 3, 2.8), ...Array.from({ length: 10 }, (_, i) => { const a = i * tau / 10, c = cos(a), s = sin(a), e = [0, c * (WR - 16), s * (WR - 16)]; return join(...sides.map(x => tube([[x * 7, 0, 0], [x * 9, c * (WR - 3), s * (WR - 3)]], 1.5, 4, pale)), move(ball(11, cab[i % 5], 9, 6), { at: e, scale: [0.95, 1, 1] })); }), move(lathe([[0, -14], [9, -14], [9, 14], [0, 14]], 10, pale), { turn: [0, 0, PI / 2] })); });
  const frameMesh = lazy(() => join(...sides.flatMap(x => [-1, 1].map(z => tube([[x * 15, 114, 0], [x * 20, 0, z * 58]], 4, 6, mats.paint('#f0e4d0'))))));
  function wheelAt(r) { // on its frame, thrown into the street, rolling, and off the quay
    const at0 = q => [770, roofAt(q) + 114, 612]; if (r < 3.4) return { at: at0(r), a: r * 0.25 + 0.25 * rise(r, 1.4, 2), lean: 0.1 * sin(r * 9) * rise(r, 1.4, 3.3), up: true };
    const land2 = 4.6, zOf = t => 640 + 62 * t + 15 * t * t; if (r < land2) { const u = (r - 3.4) / (land2 - 3.4), p = at0(3.4), q = [900, groundY(900, 640) + WR, 640]; return { at: [lerp(p[0], q[0], u), lerp(p[1], q[1], u * u) + 46 * sin(u * PI), lerp(p[2], q[2], u)], a: 1.1 + u, lean: 0.5 * sin(u * PI) }; }
    const t = r - land2, z = r < 14 ? zOf(t) : 1850 + 210 * (r - 17), off = max(0, z - QUAY - 10) / 210, y = off > 0 ? max(SEA + 30 - 40 * rise(off, 1.1, 2.4), groundY(900, QUAY) + WR - 330 * off * off) : groundY(900, z) + WR + 58 * abs(sin(t * 2.7)) * exp(-0.62 * t) + 12 * abs(sin(t * 3.4));
    return { at: [900, y, min(z, QUAY + 190 + 20 * off)], a: 2.1 + (min(z, QUAY + 60) - 640) / WR, lean: 0.12 * sin(t * 2.1) + 0.5 * rise(off, 0.7, 1.8), off };
  }
  const CARS = [[834, 806, 0], [966, 872, 1], [834, 950, 2], [966, 1010, 3], [834, 1096, 1], [966, 1190, 0], [834, 1262, 3]], carMesh = lazy(() => ['#e8e4da', '#c8492f', '#3f7fb0', '#e0a93a'].map(h => { const m = mats.paint(h), g = mats.plastic('#33404c'), k = mats.matte('#26221f'); return join(move(block(40, 18, 92, m, { bevel: 4 }), { at: [0, 8, 0] }), move(block(34, 15, 50, g, { bevel: 4 }), { at: [0, 25, 4] }), move(block(35, 3, 44, m, { bevel: 1 }), { at: [0, 39, 4] }), ...sides.flatMap(x => [-28, 28].map(z => move(lathe([[0, -4], [9, -4], [9, 4], [0, 4]], 10, k), { at: [x * 19, 9, z], turn: [0, 0, PI / 2] })))); }));
  const HITS = lazy(() => CARS.map(([, z]) => { let r = 4.6; while (wheelAt(r).at[2] < z && r < 12) r += 0.02; return r; }));

  // Loose panels thrown from a break, on their own paths, coming to rest on the ground.
  function shards(items, c, P, at, t, A, { n = 30, v = 150, up = 120, dir = [0, 0, 0], size = 16, wall = [224, 196, 166], seed = 0, box = [40, 60, 40] }) {
    if (t <= 0 || t > 3.4) return; for (let i = 0; i < n; i++) { const q = k => noise(seed + i * 3.7 + k * 11.3), w = [(q(1) - 0.5) * 2, q(2), (q(3) - 0.5) * 2], p = [0, 1, 2].map(k => at[k] + (q(4 + k) - 0.5) * 2 * box[k] + (w[k] * (k === 1 ? up : v) + dir[k] * (0.4 + q(7))) * t - (k === 1 ? 150 * t * t : 0)), g = groundY(p[0], p[2]) + 4, rest = p[1] < g; if (rest) p[1] = g;
      items.push({ d: depthKey(P, p), draw() { const s = P.proj(p); if (!s) return; const k = P.f / s[2] * size * (0.5 + q(8)), a = q(9) * tau + (rest ? 0 : t * (q(10) - 0.5) * 9), f = rest ? 0.4 : 0.35 + 0.65 * abs(cos(t * 4 + i)), e = [[-1, -0.7], [0.9, -0.8], [1.1, 0.6], [-0.7, 0.8]].map(([x, y]) => [s[0] + k * (cos(a) * x - sin(a) * y * f), s[1] + k * (sin(a) * x + cos(a) * y * f)]); c.globalAlpha = 1 - rise(t, 2.6, 3.4); poly(c, e, lit(i % 4 ? wall : [120, 136, 150], 0.3 + 0.6 * q(11), A, s[2])); c.globalAlpha = 1; } }); }
  }
  // The block of flats, cut along three slanting planes. Each piece is a six-sided box with its own windows.
  const cutY = (i, x, z) => i < 0 ? TALL.y0 : i > 2 ? TALL.y1 : TALL.g + 150 + i * 82 + 0.52 * (x - TALL.cx) - 0.12 * (z - TALL.cz);
  function piece(i, r) { // how far piece i (0 the stump) has slid, tipped and dropped; null once it has gone to pieces
    if (i === 0) return p => p; const t = r - FALLS[i - 1]; if (t <= 0) return p => p; if (t > LANDS[i - 1]) return null;
    const s = min(112, 105 * t * t + 14 * t), k = max(0, t - 0.62), c = [TALL.cx - 40, cutY(i - 1, TALL.cx, TALL.cz) + 30, TALL.cz], R = turn(0.12 * k, 0, 1.25 * k ** 1.3); return p => add(add(app(R, sub(p, c)), c), [-0.887 * s - 60 * k, -0.461 * s - 330 * k * k, 24 * k]);
  }
  function flats(c, P, A, r) {
    const { x0, x1, z0, z1, cx, cz } = TALL, d = depthKey(P, [cx, TALL.cy, cz]), out = [], cut = r >= SWING, under1 = (i, x, z) => cutY(cut ? i - 1 : -1, x, z), over1 = (i, x, z) => cutY(cut ? i : 3, x, z);
    for (let i = 0; i < (cut ? 4 : 1); i++) { const M = piece(i, r); if (!M) continue; const co = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], lo = co.map(([x, z]) => M([x, under1(i, x, z), z])), hi = co.map(([x, z]) => M([x, over1(i, x, z), z])), mid1 = times([...lo, ...hi].reduce((a, p) => add(a, p), [0, 0, 0]), 1 / 8);
      const faceUp = q => { const n = norm(cross(sub(q[1], q[0]), sub(q[3], q[0]))), m = times(q.reduce((a, p) => add(a, p), [0, 0, 0]), 0.25), o = dot(n, sub(m, mid1)) < 0 ? neg(n) : n; return dot(o, sub(P.pos, m)) > 0 ? clamp(0.35 + 0.65 * dot(o, SUN) + 0.2 * o[1], 0, 1) : -1; };
      out.push({ d: depthKey(P, mid1), draw() {
        for (const [q, col] of [[lo, [150, 138, 126]], [hi, i > 2 || !cut ? TALL.deck : [198, 180, 160]]]) { const k = faceUp(q); if (k >= 0) space.face(c, P, q, lit(col, k, A, d)); }
        for (let s = 0; s < 4; s++) { const t = (s + 1) % 4, q = [lo[s], lo[t], hi[t], hi[s]], k = faceUp(q); if (k < 0) continue; space.face(c, P, q, lit(TALL.wall, k, A, d));
          const glass = lit([92, 108, 126], 0.3 + 0.4 * k, A, d), rail = lit([250, 240, 226], k, A, d), at = (u, y) => M([lerp(co[s][0], co[t][0], u), y, lerp(co[s][1], co[t][1], u)]), cl = (u, y) => clamp(y, under1(i, lerp(co[s][0], co[t][0], u), lerp(co[s][1], co[t][1], u)) + 2, over1(i, lerp(co[s][0], co[t][0], u), lerp(co[s][1], co[t][1], u)) - 2);
          for (let f = 0; f < 13; f++) { const y = TALL.g + f * TALL.fh; for (let j = 0; j < 4; j++) { const u = 0.07 + j * 0.225, v = u + 0.17, a = [cl(u, y + 10), cl(v, y + 10), cl(v, y + 29), cl(u, y + 29)]; if (a[3] - a[0] < 2 && a[2] - a[1] < 2) continue; space.face(c, P, [at(u, a[0]), at(v, a[1]), at(v, a[2]), at(u, a[3])], glass); const b = [cl(u, y + 4), cl(v, y + 4), cl(v, y + 12), cl(u, y + 12)]; if (b[3] - b[0] > 1) space.face(c, P, [at(u, b[0]), at(v, b[1]), at(v, b[2]), at(u, b[3])], rail); } }
        }
        if (i < 3 && r > SWING && r < SWING + 2.4) for (let s = 0; s < 4; s++) { const t = (s + 1) % 4, k = faceUp([lo[s], lo[t], hi[t], hi[s]]); if (k < 0) continue; const on = rise(r, SWING, SWING + 0.3) * (1 - rise(r, SWING + 1, SWING + 2.2)), w = P.f / d; space.seg(c, P, hi[s], hi[t], rgba('#8a4fe0', 0.8 * on), 9 * w); space.seg(c, P, hi[s], hi[t], rgba('#f2e6ff', on), 3.4 * w); }
      } }); }
    return out;
  }
  // Everything on the ground that it touches, whole or broken.
  function wrecks(items, c, P, A, L, B, X, Y) {
    const r = ruin, sees = (q, m = 0) => seen(P, [q.cx, q.cy, q.cz], q.r + m, X, Y) && mist(A, depthKey(P, [q.cx, q.cy, q.cz])) < 0.955, heap = (i, at, u) => { if (u > 0) items.push(model.item(c, P, u >= 1 ? heaps[i]() : move(heaps[i](), { scale: [1, u, 1] }), { at }, L, { beams: B })); };
    if (sees(STORE, 120)) { const d = depthKey(P, [STORE.cx, STORE.cy, STORE.cz]); if (r < 4.45) items.push({ d: d + (r > 0 ? 240 : 0) + under([STORE.cx, 0, STORE.cz]), draw: () => { const q = { ...STORE, y1: roofAt(r) }; house(c, P, q, A, d, 0); if (q.y1 - STORE.g > 30) for (const [a, b, k, n] of [[[800, 500], [800, 724], 1, P.pos[0] > 800], [[800, 724], [550, 724], 0.55, P.pos[2] > 724]]) if (n) space.face(c, P, [[a[0] + 1, q.y1 - 26, a[1] + 1], [b[0] + 1, q.y1 - 26, b[1] + 1], [b[0] + 1, q.y1 - 8, b[1] + 1], [a[0] + 1, q.y1 - 8, a[1] + 1]], lit([206, 70, 48], k, A, d)); } });
      if (r < 4.1) items.push(model.item(c, P, frameMesh(), { at: [770, roofAt(r), 612] }, L, { beams: B })); heap(0, [STORE.cx, STORE.g - 8, STORE.cz], rise(r, 3.4, 4.6)); }
    if (r < 12.6 || r > 16.9 && r < 20) { const w = wheelAt(max(0, r)); if (seen(P, w.at, WR * 1.4, X, Y)) { const it = model.item(c, P, wheelMesh(), { at: w.at, R: vec.mul(turn(0, 0, w.lean), turn(w.a, 0, 0)) }, L, { beams: B }); items.push(w.off ? { d: it.d, draw: () => overQuay(c, P, X, Y, it.draw) } : it); } }
    if (sees(TALL, 100)) { items.push(...flats(c, P, A, r)); heap(1, [900, groundY(900, 1360) - 6, 1362], rise(r, 14.5, 16)); }
    if (sees(LAST, 60)) { const d = depthKey(P, [LAST.cx, LAST.cy, LAST.cz]), sh = r > 19.2 && r < OUT ? 3.4 * sin(r * 44) * (gate(r, 19.4, 19.45, 19.5, 19.8) + gate(r, 19.95, 20, 20.05, 20.5)) : 0; if (r < OUT) items.push({ d: d + under([LAST.cx, 0, LAST.cz]), draw: () => house(c, P, { ...LAST, x0: LAST.x0 + sh, x1: LAST.x1 + sh }, A, d, 0) }); heap(2, [LAST.cx, LAST.g - 8, LAST.cz], rise(r, OUT, OUT + 0.5)); }
    CARS.forEach(([x, z, k], i) => { const g = groundY(x, z), t = r - HITS()[i], fl = clamp(t / 1.15, 0, 1), p = [x + (x > 900 ? 12 : -10) * ease(fl), g + max(0, 150 * t - 130 * t * t) * (t > 0 ? 1 : 0) + (fl >= 1 && i % 2 ? 41 : 0) * 1 + (i % 2 ? 20 * sin(fl * PI) : 0), z + 20 * fl]; if (!seen(P, p, 70, X, Y) || mist(A, depthKey(P, p)) > 0.9) return; items.push(model.item(c, P, carMesh()[k], { at: p, turn: [Math.atan((groundY(x, z - 20) - groundY(x, z + 20)) / 40) * (1 - (i % 2 ? sin(fl * PI) : 0)) + (i % 2 ? 0 : -0.5 * sin(fl * PI)), (i % 3 - 1) * 0.3 * fl, i % 2 ? PI * ease(fl) * (x > 900 ? 1 : -1) : 0] }, L, { beams: B })); });
    if (r < 0 || r > 30) return;
    // dust and pieces, each at its own blow
    burstOfDust(items, c, P, [655, STORE.y1 + 6, 612], (r - 1.35) / 1.4, 120, 10);
    DROPS.forEach((t0, i) => { const y = STORE.g + 14 + 6 * i; for (const [x, z] of [[800, 560], [800, 670], [740, 724], [610, 724]]) burstOfDust(items, c, P, [x, y, z], (r - t0 - 0.12) / 2.3, 88 + 12 * i, 7); shards(items, c, P, [780, STORE.g + 50, 690], r - t0 - 0.1, A, { n: 9, v: 110, up: 110, dir: [60, 0, 60], size: 12, seed: i * 50, wall: STORE.wall, box: [30, 30, 40] }); });
    burstOfDust(items, c, P, [900, groundY(900, 640) + 6, 650], (r - 4.6) / 1.5, 90, 10);
    if (r > 6.4 && r < 11.6) for (let i = 0; i < 5; i++) { const q = hunt(r - i * 0.2); burstOfDust(items, c, P, [900, groundY(900, q) + 6, q - 50], 0.1 + i * 0.2, 66, 6); }
    FALLS.forEach((t0, i) => { const t = r - t0 - LANDS[i] + 0.06; burstOfDust(items, c, P, [905, groundY(905, 1360) + 14, 1362 + i * 14], t / 2.2, 190, 14); shards(items, c, P, [920, groundY(905, 1360) + 40, 1370], t, A, { n: 22, v: 210, up: 170, size: 19, seed: 400 + i * 60, wall: TALL.wall, box: [50, 30, 50] }); });
    shards(items, c, P, [TALL.x0 - 6, TALL.g + 230, TALL.cz + 20], r - SWING - 0.05, A, { n: 20, v: 90, up: 40, dir: [-70, 0, 40], size: 9, seed: 700, wall: TALL.wall, box: [10, 90, 60] });
    shards(items, c, P, [LAST.x0 + 10, LAST.g + 90, LAST.cz], r - OUT, A, { n: 64, v: 170, up: 150, dir: [-240, 30, -60], size: 21, seed: 900, wall: LAST.wall, box: [40, 80, 44] });
    burstOfDust(items, c, P, [80, LAST.g + 30, LAST.cz], (r - OUT) / 2.4, 170, 14); if (r > 23.9) for (let i = 0; i < 5; i++) { const q = lastRun(r - i * 0.2); if (r - i * 0.2 > 23.9) burstOfDust(items, c, P, [0, groundY(0, q) + 6, q + 60], 0.1 + i * 0.2, 66, 6); }
    // the wheel in the bay
    const s = wheelAt(r).off || 0; if (r > 16 && s > 0.42) { const at = [900, SEA + 4, QUAY + 80]; items.push({ d: depthKey(P, at) - 60, draw: () => overQuay(c, P, X, Y, () => { for (let i = 0; i < 110; i++) { const t = s - 0.42 - 0.12 * noise(i + 4), a = noise(i) * tau, v = 30 + 90 * noise(i + 2), p = [at[0] + cos(a) * v * t, at[1] + (170 + 170 * noise(i + 7)) * t - 170 * t * t, at[2] + sin(a) * v * t]; if (t < 0 || p[1] < SEA) continue; const q = P.proj(p), q2 = P.proj([p[0], p[1] + 10, p[2]]); if (q && q2) line(c, [q.slice(0, 2), q2.slice(0, 2)], 'rgba(232,226,250,.8)', clamp(1.6 * P.f / q[2], 1, 3.4)); } }) }); }
  }
  // What has gone over the edge of the quay shows only above it.
  const overQuay = (c, P, X, Y, draw1) => { const e = P.proj([900, groundY(900, QUAY), QUAY]); c.save(); c.beginPath(); c.rect(-X * 1.2 - 60, -Y * 1.2 - 60, 2.4 * X + 120, (e ? e[1] : Y) + Y * 1.2 + 60); c.clip(); draw1(); c.restore(); };
  // The claw's three strokes through the flats: they follow the cuts round the two walls that face the street.
  function swipe(items, c, P, r) {
    const show = phase(r, SWING - 0.12, SWING + 0.22), a = 1 - rise(r, SWING + 0.35, SWING + 1.1); if (show <= 0 || a <= 0) return; const { x0, x1, z0, z1 } = TALL, way = [[x0 - 34, z0 - 60], [x0 - 22, z0 + 30], [x0 - 24, z1 - 10], [x0 + 10, z1 + 26], [x1 - 20, z1 + 22], [x1 + 50, z1 - 10]];
    for (let i = 0; i < 3; i++) { const at = u => { const t = clamp(u, 0, 1) * (way.length - 1), j = min(way.length - 2, floor(t)), x = lerp(way[j][0], way[j + 1][0], t - j), z = lerp(way[j][1], way[j + 1][1], t - j); return [x, cutY(i, x, z), z]; }, Ks = Array.from({ length: QN }, (_, j) => { const u = j / (QN - 1) * show, p = at(u), t = norm(sub(at(u + 0.04), at(u - 0.04))), s = norm(cross(t, sub(P.pos, p))); return { p, n: norm(sub(P.pos, p)), s: times(s, 13 * pow(sin(PI * (0.05 + 0.9 * j / (QN - 1))), 0.6)) }; }); stroke(items, c, P, Ks, { v: 1, hot: 0.9, a, bias: 160, thick: 2, air: 1 }); }
  }

  // ---- What it does in all this. ----
  const hunt = r => lerp(560, 1235, smooth(6, 11.4, r) * 0.5 + 0.5 * phase(r, 6, 11.3)), lastRun = r => lerp(672, 474, phase(r, 23.9, 26.6) ** 1.5), EAST = -PI / 2;
  const reared = (T, pose, at) => put(flip(mimic(pupils[1].solve({ yaw: 0, scale: 1 }, idle(pose, T, 3, 1)), T, 0.8)), { ...at, scale: K * 1.06 });
  function wildBody(r) {
    const o = { chill: 1, mane: 1 }, end = S => ({ ...o, S });
    if (r < 6.4) { // through the air onto the roof, and down with it
      const u = clamp(r / 1.35, 0, 1), on = r >= 1.35, y0 = roofAt(r) + 26 * rise(r, 3.6, 4.5), jerk = DROPS.reduce((a, t) => a + gate(r, t + 0.16, t + 0.3, t + 0.32, t + 0.62), 0), hit = gate(r, 1.33, 1.45, 1.5, 2.1), look = rise(r, 4.7, 5.5), paws = REST.map(([x, y, z], i) => on ? [x * (1.15 + 0.35 * min(1, jerk)), 0, z * 0.86] : add([x, y, z], times(i < 2 ? [0, 24, -36] : [0, 8, 44], sin(PI * min(1, u * 0.8 + 0.2)))));
      const S = quad({ paws, low: [44 * hit + 24 * min(1, jerk), 34 * hit + 18 * min(1, jerk)], sway: 7 * sin(r * 5) * (on ? 1 - look : 0), arch: 8 * min(1, jerk), head: [0.6 * sin(r * 4.2) * (on ? 1 - look : 0) - 0.5 * look, 0.1 - 0.35 * min(1, jerk) + 0.2 * look, 0.35 * sin(r * 5.1) * (1 - look)], neck: -4 + 10 * look, jaw: on ? 0.35 + 0.6 * min(1, jerk) : 0.8, tail: [0.8, sin(r * 5)], t: r });
      return end(put(S, { x: lerp(220, 662, u), y: on ? y0 : lerp(-260, STORE.y1, u * u) + 210 * sin(u * PI), z: 612, yaw: lerp(EAST, EAST * 1.75, look), pitch: on ? 0 : 0.5 * cos(u * PI), scale: K, pivot: [0, 50, 0] }));
    }
    if (r < 11.2) { // after the clatter
      const z = hunt(r), ph = frac((z - 560) / K / 150), snap = gate(r, 8.4, 8.7, 8.8, 9.2) + gate(r, 9.7, 10, 10.1, 10.5);
      return end(put(quad({ paws: gait((z - 560) / K, 150, 1, 1), low: [10 + 9 * sin(ph * tau), 9 - 9 * sin(ph * tau)], arch: 9 * cos(ph * tau), head: [0.12 * sin(r * 5), 0.15 - 0.3 * snap, 0], neck: -10, jaw: 0.3 + 0.6 * snap, tail: [0.75, 0.5 * sin(r * 4)], t: r }), { x: 900 - 10 * sin(r * 2), y: groundY(900, z) + 24 * abs(sin(ph * PI)), z, yaw: PI, pitch: -0.1, scale: K, pivot: [0, 60, 0] }));
    }
    if (r < 17) { // up on its hind legs, the swing, and the fright when it all comes down
      const fr = gate(r, 14.6, 14.9, 19, 20), at = { x: 890, y: groundY(900, 1235), z: 1235 - 140 * rise(r, 13.9, 15.4), yaw: PI + 0.72 }, q0 = put(quad({ low: [40 * fr + 6, 30 * fr], arch: 9 * fr, head: [0.4 * sin(r * 3), 0.1 - 0.4 * fr, 0], neck: 4 - 12 * fr, jaw: 0.4 + 0.5 * fr, tail: [1, sin(r * 5)], t: r }), { ...at, scale: K });
      const w = { ...POSE.high, armL: [2.9, 0, 0.9], foreL: [0.5, 0, 0], armR: [0.7, 0, -0.5], foreR: [1.2, 0, 0], chest: [0.1, 0.55, 0] }, h = { ...POSE.high, armL: [0.9, 0, -1.0], foreL: [0.2, 0, 0], armR: [0.5, 0, -0.9], foreR: [0.9, 0, 0], chest: [-0.25, -0.75, 0], root: [0, -8, 0] }, S1a = reared(r, blend(w, h, ease(phase(r, SWING - 0.16, SWING + 0.2))), at), up = rise(r, 11.2, 11.95) * (1 - rise(r, 13.5, 14.4)), S = between(q0, S1a, up); return end({ ...S, k: K });
    }
    if (r < 19.2) return { S: null, none: true };
    const x = lerp(470, 4, 1 - (1 - phase(r, 20.2, 21.7)) ** 2), z = r > 23.9 ? lastRun(r) : 680 - 8 * rise(r, 21.8, 23), turnIt = rise(r, 21.5, 22.6), run = r > 23.9, dist = run ? (672 - z) / K : (470 - x) / K, skid = gate(r, 20.9, 21.2, 21.5, 22), roar = gate(r, 22.6, 22.9, 23.5, 23.9), ph = frac(dist / 120);
    const open = (i, k = ORDER()[i]) => rise(r, OUT - 0.05 + 0.25 * k.r, OUT + 0.4 + 0.25 * k.r) * (1 - rise(r, 21.7 + 0.7 * k.r2, 22.3 + 0.7 * k.r2)), body = end(put(quad({ paws: run ? gait(dist, 120, 1, 1) : r < 21.2 ? gait(dist, 150, 1, 1) : REST.map(p => [p[0] * (1 + 0.5 * skid), 0, p[2] - 14 * skid]), low: [22 * skid - 12 * roar + (run ? 8 + 8 * sin(ph * tau) : 0), 12 * skid + (run ? 8 - 8 * sin(ph * tau) : 0)], arch: run ? 9 * cos(ph * tau) : 0, head: [-0.4 * skid, 0.1 * skid + 0.25 * roar, 0.1 * sin(r * 22) * roar], neck: 10 * roar - 4 * (run ? 1 : 0), jaw: 0.35 + 0.65 * max(roar, run ? 0.6 : 0), tail: [0.8, sin(r * 4)], t: r }), { x, y: groundY(0, z) + (run ? 22 * abs(sin(ph * PI)) : 0), z, yaw: PI / 2 * (1 - turnIt), roll: 0.12 * skid, scale: K, pivot: [0, 50, 0] }));
    return r < OUT - 0.1 || r > 23.1 ? body : { ...body, u: i => 1 - open(i), skull: 1 - gate(r, OUT, OUT + 0.25, 21.9, 22.5), paw: () => 1 - gate(r, OUT, OUT + 0.25, 21.9, 22.5), free: flung(body.S, r) };
  }
  // Coming through the wall knocks its strokes off it, and they fly on ahead and find their places again.
  function flung(S, r) {
    const G = flesh(S), t = max(0, r - OUT); return (i, q) => { const { r: a, r2 } = ORDER()[i], d = STROKES[i], c = onBody(d, 0.5, G, 1).p, b = onBody(d, q, G, 1), w = (a > 0.5 ? 1 : -1) * (2 + 4 * r2) * (1 - exp(-1.2 * t)), M = turn(w * a, w * 0.7, w * (1 - a)), go = 1 - exp(-2.2 * t); return { p: add(add(c, [-(120 + 210 * a), 30 + 150 * r2, (frac(a * 9.1) - 0.6) * 300], go), app(M, sub(b.p, c))), n: app(M, b.n), s: app(M, times(b.s, 1.1)) }; };
  }
  const wildCam = (r, W) => r < 6.4 ? dolly([[0, view([872, -372, 1096], [560, -30, 612], W(800, 560), 560)], [1.5, view([876, -376, 1090], [690, -70, 612], W(660, 470), 480)], [4.4, view([884, -372, 1080], [730, -130, 620], W(660, 460), 500)], [6.4, view([890, -372, 1086], [772, -110, 630], W(720, 480), 580)]], r)
    : r < 11.2 ? dolly([[6.4, view([944, -610, 1560], [900, -300, 860], W(700, 470), 560)], [11.2, view([956, -616, 1620], [896, -370, 1150], W(700, 480), 560)]], r)
    : r < 17 ? dolly([[11.2, view([856, -636, 1720], [968, -380, 1310], W(660, 470), 560)], [13.2, view([856, -630, 1716], [972, -384, 1320], W(630, 450), 540)], [17, view([860, -600, 1740], [950, -450, 1330], W(660, 480), 560)]], r)
    : r < 19.2 ? dolly([[17, view([974, -590, 1770], [900, -670, 2060], W(430, 330), 320)], [19.2, view([972, -574, 1800], [900, -690, 2130], W(430, 330), 320)]], r)
    : dolly([[19.2, view([-76, -96, 226], [66, -190, 690], W(560, 420), 420)], [22.4, view([-70, -110, 220], [6, -150, 670], W(520, 380), 400)], [26.4, view([-26, -120, 212], [0, -110, 520], W(400, 290), 310)]], r);
  // ---- The score. One clock for the whole film: seconds from the turn of the key. ----
  const ACT2 = 56, ACT3 = 113, HOME = 161, END = 166, K = 2.4, KEYON = 4.4;
  const M0 = 11, DT = 1.75, KATA = [['horse', 'handR'], ['clawR', 'handR'], ['clawL', 'handL'], ['sweepUp', 'handR'], ['wide', 'handL'], ['low', 'handR'], ['kick', 'footR'], ['side', 'handL'], ['clawL', 'handL'], ['high', 'handL'], ['clawR', 'handR'], ['coil', 'handR']], MV = k => M0 + k * DT;
  const PLANT = 35.2, RISE = 43.2, OFF = 53.6, FALL = [54.1, 56.9], BONK = 68.6, BURST = 68.95, GATHER = 74.2, CLANG = 84.6, FEAR = 85.4, ROAR = 90.6, REAR = 98.6;
  const AGAIN = [['horse', 94.9], ['clawR', 96.9], ['clawL', 98.9], ['wide', 100.9], ['sweepUp', 102.9], ['side', 104.9], ['high', 106.9], ['clawL', 108.9], ['clawR', 110.9], ['coil', 112.9], ['palms', 116]], COPY = 102.9;
  const SIGHT = 121.4, RUN = [132.6, 139.8], LEAP = 140.2, SEAT = 146.2, WAKE = 147.2, BOW = 152.6, ANSWER = 154.7;
  const css2 = k => '#' + k.map(v => clamp(round(v), 0, 255).toString(16).padStart(2, '0')).join('');
  const dayLamps = A => lamps({ sky: css2(mid(A.sky[0], [255, 255, 255], 0.35)), ground: '#b08a68', amb: 0.52, rim: '#fff0d8', sun: { dir: SUN, col: A.fear > 0.5 ? '#c9b4ff' : '#ffe0b0', power: A.sun }, haze: [css2(A.hz), A.from, A.to, A.most] });
  const airAt = T => airOf(1 - rise(T, SIGHT + 1.6, SIGHT + 7.4), rise(T, FEAR + 0.8, ROAR + 0.6) * (1 - rise(T, COPY + 0.6, COPY + 8)));

  // ---- What the three are doing. ----
  const S1 = (T, list, from) => { const keys = [[from, 'stand']]; for (const [p, t] of list) keys.push([t + 0.5, p]); return keys.map((k, i) => [k[0], POSE[k[1]], i < keys.length - 1 ? max(0, keys[i + 1][0] - k[0] - 0.5) : 0]); };
  const T1 = [[0, POSE.stand], [8.2, POSE.stand, 0], [8.9, POSE.salute, 0.2], [9.6, POSE.bow, 0.35], [10.4, POSE.salute, 0.1], ...KATA.map(([p], k) => [MV(k) + 0.5, POSE[p], k < 11 ? DT - 0.5 : 5]), [38, POSE.coil], [40, POSE.look, 60]];
  const T2 = S1(0, AGAIN, 90), T3 = [[121, POSE.palms], [122.6, POSE.look, 40], [150.2, POSE.stand, BOW - 151.2], [BOW - 0.2, POSE.salute, 0.4], [BOW + 1.2, POSE.bow, 2.6], [BOW + 5, POSE.salute, 30]];
  const roofPose = T => T < 60 ? track(T1, T) : T < 121 ? track(T2, T) : track(T3, T);
  function pupilAt(m, T) { // where each stands, and the pose. In the last act the middle one walks up to it.
    const [x, y, z] = SPOTS[m], go = m === 1 ? rise(T, 124.2, 126.2) * (1 - rise(T, 134, 136)) : 0, place = { x, y, z: z + 78 * go, yaw: PI, scale: PS };
    let p = roofPose(T); if (m === 1 && T > 124 && T < 137) { const w = (T < 130 ? gate(T, 124.1, 124.5, 125.9, 126.3) : 0); p = blend(p, w > 0 ? blend(POSE.look, rig.cycle('walk', T * 1.6), w) : POSE.look, 1); p = blend(p, POSE.reach, gate(T, 126.1, 127.2, 129.4, 130.4)); }
    return [place, idle(p, T, m * 2.1, T > 10.9 && T < 34 ? 0.25 : 0.7)];
  }
  const solveAt = (m, pose) => { const [x, y, z] = SPOTS[m]; return pupils[m].solve({ x, y, z, yaw: PI, scale: PS }, pose); };

  // ---- Where a stroke is before it is a tiger: the hand's own path in the air, let go, grown, and hung round the roof. ----
  const ORDER = lazy(() => { const a = STROKES.map((_, i) => i).sort((p, q) => noise(p * 7.7 + 3) - noise(q * 7.7 + 3)), o = []; a.forEach((s, j) => { const k = j % 12, n = floor(j / 12); o[s] = { k, m: n % 3, e: floor(n / 3), r: noise(s * 3.3), r2: noise(s * 5.9 + 1) }; }); return o; });
  const QS = 12, paths = {};
  function handPath(k, m) {
    return paths[k * 3 + m] ||= (() => { const P1 = []; for (let i = 0; i <= QS; i++) P1.push(solveAt(m, track(T1, MV(k) + 0.02 + 0.5 * i / QS))[KATA[k][1]].z); const c = times(P1.reduce((a, p) => add(a, p), [0, 0, 0]), 1 / P1.length); let l = 0; for (let i = 0; i < QS; i++) l += hypot(...sub(P1[i + 1], P1[i])); return { P1, c, l: max(4, l) }; })();
  }
  const HUB = [0, 0, -30];
  function hung(i, q, T) {
    const { k, m, e, r } = ORDER()[i], t0 = MV(k), show = phase(T, t0 + 0.02, t0 + 0.55); if (show <= 0) return null;
    const H = handPath(k, m), g = rise(T, t0 + 0.5 + e * 0.12, t0 + 3.2 + e * 0.4), u = q * show * QS, a = min(QS - 1, floor(u)), h = v => mid(H.P1[clamp(floor(v), 0, QS - 1)], H.P1[clamp(floor(v), 0, QS - 1) + 1], v - clamp(floor(v), 0, QS - 1));
    const big = lerp(1, (92 + 34 * e) / H.l, g), an = k * 2.4 + e * 0.5 + (T - t0) * 0.045 * g, rad = (88 + 30 * e) * g, away = [sin(an), 0, cos(an)], y = 74 + 24 * ((k * 5) % 6) + 14 * e + 5 * sin(T * 0.8 + k), hub = add([HUB[0], y, HUB[2]], away, rad / max(g, 0.001));
    const c = mid(H.c, hub, g), turnBy = turn(0, an * g, 0), v = app(turnBy, times(sub(h(u), H.c), big)), tan = norm(app(turnBy, sub(h(min(QS, u + 0.6)), h(max(0, u - 0.6))))), n = norm(mid([0, 0, 1], away, g)), s = norm(cross(tan, n)), out1 = norm(cross(s, tan));
    return { p: add(add(c, v), s, (m - 1) * 17 * g), n: dot(out1, n) < 0 ? neg(out1) : out1, s: times(s, lerp(0.75, 5.2, g) * pow(sin(PI * (0.05 + 0.9 * q)), 0.6)) };
  }
  // When the tower stops it, the strokes fly apart from the shape it had, tumble, and hang there.
  let shattered;
  const burstBody = () => shattered ||= (() => { const G = flesh(bodyAt(BURST).S); return STROKES.map(d => { const Ks = Array.from({ length: QN }, (_, j) => onBody(d, j / (QN - 1), G, 0)), c = Ks[QN >> 1].p; return { Ks, c }; }); })();
  function loose(i, q, T) {
    const { Ks, c } = burstBody()[i], { r, r2 } = ORDER()[i], t = max(0, T - BURST), slow = (1 - exp(-1.15 * t)) / 1.15, from = sub(c, [0, -230, 640]), dir = norm(add(times(norm(from), 0.7), [(r - 0.5) * 1.9, 0.35 + r2 * 0.8, (frac(r * 7.3) - 0.42) * 1.9])), v = 150 + 230 * r, fall = 26 * min(t, 4) ** 1.6;
    const p0 = add(c, dir, v * slow), y = max(groundY(p0[0], p0[2]) + 40 + 120 * r2, p0[1] - fall + 9 * sin(T * 1.1 + i)), w = (1 - exp(-0.8 * t)) * (3 + 5 * r2) * (r > 0.5 ? 1 : -1), R = turn(w * r, w * 0.6, w * (1 - r)), b = Ks[clamp(round(q * (QN - 1)), 0, QN - 1)];
    return { p: add([p0[0], y, p0[2]], app(R, sub(b.p, c))), n: app(R, b.n), s: app(R, times(b.s, 1.1)) };
  }

  // ---- What the tiger is doing. bodyAt(T) gives its skeleton in the world and how it looks. ----
  const flip = S => { const m = p => [-p[0], p[1], p[2]], o = {}; for (const k in S) o[k] = typeof S[k] === 'number' ? S[k] : k === 'legs' ? [1, 0, 3, 2].map(i => S.legs[i].map(m)) : k === 'tail' ? S.tail.map(m) : m(S[k]); return o; };
  const roofPaws = [[15, 0, -42], [-15, 0, -42], [14, 0, 52], [-14, 0, 52]];
  // Paws for walking (duty 0.68) or galloping, for a distance gone in its own units.
  function gait(dist, stride, amount = 1, gallop = 0, off = [0, 0.5, 0.75, 0.25]) {
    const o = gallop ? [0, 0.12, 0.52, 0.62] : off, duty = gallop ? 0.42 : 0.68; return REST.map((p, i) => { const ph = frac(dist / stride + o[i]), st = ph < duty, u = st ? ph / duty : (ph - duty) / (1 - duty), f = st ? lerp(-0.5, 0.5, u) : lerp(0.5, -0.5, ease(u)); return [p[0], st ? 0 : sin(u * PI) * (gallop ? 26 : 15) * amount, p[2] + f * stride * duty * amount * (gallop ? 1.5 : 1)]; });
  }
  const wrongly = (S, w, T) => { // the left foreleg has gone where the tail should be, and the tail is trying to be a leg
    if (w <= 0) return S; const j = add(S.pel, [0, 4, 20]), wag = 0.5 * sin(T * 3.1), e = add(j, [16 * wag, 22, 16]), h = add(e, [26 * wag, 24, 4]), p = add(h, [10 * wag, 13, -5]), a = S.legs[0][0], q = S.legs[0][3];
    const legs = [...S.legs]; legs[0] = [mid(S.legs[0][0], j, w), mid(S.legs[0][1], e, w), mid(S.legs[0][2], h, w), mid(S.legs[0][3], p, w)];
    const T2a = [0, 1, 2, 3, 4, 5].map(i => { const u = i / 5; return add(mid(a, q, u), [9 * sin(u * PI * 2 + T * 2.4) * (1 - 0.4 * u), 0, -10 * sin(u * PI)]); }); return { ...S, legs, tail: S.tail.map((t, i) => mid(t, T2a[i], w)) };
  };
  const seatOf = (m, T) => pupils[m].solve({ yaw: 0, scale: 1 }, idle(track(T2, T), T, 1, 0.6));
  const NORTH = z => ({ x: 0, y: groundY(0, z), z, yaw: PI, scale: K });
  // The tiger reared up at the edge of the roof, copying; lean brings its head down over them.
  const upright = (T, lag) => put(flip(mimic(seatOf(1, T - lag), T, 0)), { x: 0, y: STREET, z: 318, yaw: 0, scale: K * 1.06 });
  function lean(T) { // forepaws on the parapet, head low over the deck
    const b = sin(T * 1.4) * 2, w = (x, y, z) => [x, y, z], S = { pel: w(0, -78, 318), ch: w(0, 42 + b, 238), rump: w(0, -124, 350), mid: w(0, -8, 292), nb: w(0, 86 + b, 186), hp: w(0, 78 + b * 1.3, 132), dp: norm([0, 0.4, 1]), dc: norm([0, 0.85, 0.5]), up: 0, hF: norm([0, -0.42, -1]), hU: norm([0, 1, -0.42]), jaw: 0 };
    S.legs = [1, -1].map(s => { const j = w(s * 34, 36 + b, 232), p = w(s * 62, 15, 162), k = w(s * 60, 34, 176); return [j, knee(j, k, 74, 60, [s * 0.4, 0.3, 1]), k, p]; }).concat([1, -1].map(s => { const j = w(s * 32, -86, 326), p = w(s * 38, STREET, 330), h = w(s * 38, STREET + 58, 366); return [j, knee(j, h, 92, 88, [0, 0, -1]), h, p]; }));
    S.tail = [0, 1, 2, 3, 4, 5].map(i => { const u = i / 5; return w(40 * sin(T * 1.2 - u * 2) * u, -118 - 130 * u + 110 * u * u, 366 + 130 * u); }); return { ...S, k: K };
  }
  const runZ = T => { const u = phase(T, ...RUN); return lerp(400, 1880, u * u * (1.6 - 0.6 * u)); };
  function bodyAt(T) {
    if (wild >= 0 && T === CUT) return wildBody(wild);
    if (T < PLANT) return { S: null };
    if (T < FALL[1]) { // it stands up round them, and walks off the edge
      const up = rise(T, RISE, RISE + 3.2), shake = gate(T, 47.4, 47.8, 48.6, 49.2) * sin(T * 13) * 0.35, yawn = gate(T, 49.2, 50, 50.7, 51.5), feel = gate(T, 51.4, 52.2, 53, OFF), low = 45 * (1 - up) + 14 * gate(T, 52.6, 53.6, 53.9, 54.4);
      const paws = roofPaws.map(p => [...p]); paws[1] = add(paws[1], [6 * sin(T * 5) * feel, 20 * feel, -34 * feel]); if (T > OFF) { const u = rise(T, OFF, FALL[0] + 0.3); paws[0] = add(paws[0], [0, -10 * u, -26 * u]); paws[1] = add(paws[1], [0, -34 * u, -34 * u]); }
      const u = phase(T, ...FALL), air = gate(T, FALL[0], FALL[0] + 0.5, FALL[1] - 0.3, FALL[1]); for (let i = 0; i < 4; i++) paws[i] = add(paws[i], times([0, i < 2 ? 14 : 22, i < 2 ? -20 : 26], air));
      const S = quad({ paws, low: [low, low * (T > 50 ? 0.2 : 1)], arch: 6 * (1 - up) - 5 * air, head: [0.35 * sin(T * 1.1) * up * (1 - air) + shake, 0.25 * (1 - up) + 0.55 * yawn - 0.4 * feel - 0.3 * air, shake * 0.8], neck: 6 * up, jaw: yawn + 0.8 * air, tail: [0.3 + 0.5 * up, 0.5 * sin(T * 0.9)], t: T });
      const w = put(S, { x: 0, y: 3 + (groundY(0, 470) - 3) * u * u + 40 * sin(u * PI), z: -28 + 20 * rise(T, OFF, FALL[0]) + 478 * u, yaw: PI, pitch: -0.75 * sin(min(1, u * 1.15) * PI) - 0.12 * rise(T, OFF, FALL[0]) * (1 - rise(T, FALL[1] - 0.5, FALL[1])), scale: K, pivot: [0, 60, 0] });
      return { S: w, u: birth(T), paw: i => rise(T, PLANT + 0.9 + [0, 0.9, 0.9, 0][i], PLANT + 1.5 + [0, 0.9, 0.9, 0][i]), skull: rise(T, 41.4, 42.6), hot: 0.6 * gate(T, PLANT, PLANT + 1, 42, 47) };
    }
    if (T < BURST) { // feeling its way down the avenue
      const u = phase(T, 58.6, BONK), z = lerp(470, 682, u * (0.75 + 0.25 * u)), dist = (z - 470) / K * 1.25, land0 = gate(T, FALL[1], FALL[1] + 0.12, FALL[1] + 0.5, FALL[1] + 1.6), pat = gate(T, 61.2, 62, 63.6, 64.4), sniff = gate(T, 64.8, 65.6, 66.6, 67.4), hit = gate(T, BONK - 0.02, BONK + 0.06, BONK + 0.1, BONK + 0.7), paws = gait(dist, 62, rise(T, 58.4, 59.2));
      if (pat > 0) paws[0] = mid(paws[0], [54 , 46 + 9 * abs(sin(T * 6)) , -58], pat); // it pats somebody's roof to see what it is
      const S = quad({ paws, low: [40 * land0 + 4 * sin(T * 2) + 6 * sniff, 26 * land0], sway: 4 * sin(T * 1.5), arch: 3 * sin(T * 1.7) - 7 * hit, head: [0.55 * sin(T * 1.25) * (1 - sniff) * (1 - rise(T, 67.4, 68.2)) + 0.5 * pat, -0.5 * sniff + 0.3 * rise(T, 67.4, 68.4) + 0.5 * hit, 0.18 * sin(T * 0.9) + 0.4 * land0], neck: 8 - 14 * hit - 16 * sniff, jaw: 0.25 * hit + 0.7 * land0, tail: [0.35, sin(T * 1.6)], t: T });
      return { S: put(S, { ...NORTH(z), z: z - 34 * hit }) };
    }
    if (T < 97.2) { // loose, then put together wrongly, then afraid
      const w = rise(T, GATHER, GATHER + 0.1) * (1 - rise(T, FEAR + 1.6, FEAR + 3.4)), try1 = gate(T, 79.6, 80.6, 81.2, 82), flop = gate(T, 80.7, 81.4, 82.6, 83.8), flinch = gate(T, CLANG, CLANG + 0.18, 87, 89.6), roar = gate(T, ROAR, ROAR + 0.5, 92.6, 93.4), go = phase(T, 94, 97.2), back = rise(T, 93.2, 94.6), mane = rise(T, FEAR + 2.6, ROAR + 0.2), z0 = 640 - 140 * rise(T, CLANG + 0.15, 88), z = lerp(z0, 400, go * go), dist = T > 94 ? (z0 - z) / K * 1.3 : (z - 640) / K;
      const paws = T > 94 ? gait(dist, 88, 1) : T > CLANG && T < 88 ? gait(dist, 44, gate(T, CLANG, CLANG + 0.4, 87.2, 88)) : REST.map(p => [...p]); paws[1] = add(paws[1], [-4 * try1, 16 * try1, -26 * try1]); paws[0] = add(paws[0], [12 * flop, 0, -26 * flop]); for (const p of paws) { p[0] *= 1 + 0.35 * mane * (1 - go); }
      const S = wrongly(quad({ paws, low: [38 * flop + 34 * flinch * (1 - mane) + 10 * mane - 10 * roar, 26 * flinch * (1 - mane) + 6 * mane], arch: 9 * flinch * (1 - roar), sway: 5 * flop, head: [0.7 * gate(T, 78.4, 79, 79.4, 80) - 0.6 * gate(T, 82.6, 83.2, 84, CLANG) + 0.1 * sin(T * 21) * roar, 0.25 * flop - 0.35 * flinch + 0.2 * roar - 0.12 * mane, 0.5 * gate(T, 82.8, 83.4, 84.2, CLANG)], neck: 4 - 12 * flinch * (1 - mane) + 8 * roar, jaw: roar + 0.3 * mane, tail: [0.2 + 0.9 * mane - 0.4 * flinch, sin(T * (1.2 + 2 * mane))], t: T }), w, T);
      return { S: put(S, { ...NORTH(z), yaw: PI + PI * back, roll: 0.16 * flop }), u: i => { const o = ORDER()[i]; return rise(T, GATHER + 2.6 * o.r, GATHER + 1.5 + 2.6 * o.r); }, free: loose, paw: i => rise(T, GATHER + 2.4, GATHER + 3.4), skull: rise(T, GATHER + 1.6, GATHER + 3), chill: rise(T, FEAR, FEAR + 4.4), mane, hot: 0 };
    }
    if (T < SIGHT + 10.9) { // it rears over the roof; they go on, and it copies them; the last move brings its eyes
      const S0 = put(quad({ paws: gait(100 / K * 1.3, 88), low: [10, 6], head: [0, -0.12, 0], neck: 4, jaw: 0.3, tail: [1, sin(T * 3)], t: T }), { ...NORTH(400), yaw: 2 * PI }), raise = POSE.high, threat = blend(POSE.high, { ...POSE.high, armL: [2.9, 0, 0.5], armR: [1.2, 0, -0.7], foreR: [1.3, 0, 0] }, 1), learn = rise(T, COPY + 0.4, COPY + 1.7);
      const J = pupils[1].solve({ yaw: 0, scale: 1 }, blend(idle(threat, T, 3, 1), idle(track(T2, T - 0.3 * (1 - rise(T, 106, 109))), T, 1, 0.6), learn)), roar = gate(T, 99.6, 100.1, 101.2, 102), A1 = put(flip(mimic(J, T, 0.35 * (1 - learn) + 0.65 * roar)), { x: 0, y: STREET, z: 318, yaw: 0, scale: K * 1.06 });
      let S = between(S0, { ...A1 }, rise(T, 97.2, REAR + 0.9)); S.k = K; const down = rise(T, 117.6, 120.6); if (down > 0) S = { ...between(S, lean(T), down), k: K }; const lift = rise(T, SIGHT + 8.4, SIGHT + 10); if (lift > 0) { S = { ...S, hF: norm(mid(S.hF, [0.35, 0.05, -1], lift)), hU: UP, hp: add(S.hp, [0, 30 * lift, 14 * lift]), nb: add(S.nb, [0, 12 * lift, 6 * lift]) }; }
      const drain = u => 1 - rise(T, COPY + 0.5 + u * 5.4, COPY + 2.3 + u * 5.4);
      return { S, warm: T > COPY ? drain : null, chill: 1, mane: 1 - rise(T, COPY + 2.2, COPY + 6.4), sharp: T > SIGHT ? s => rise(T, SIGHT + 1.1 + (1 - s) * 2, SIGHT + 1.8 + (1 - s) * 2) : null, eyes: rise(T, SIGHT - 0.1, SIGHT + 0.7), lids: 0.06 + 0.94 * rise(T, SIGHT + 1.3, SIGHT + 2.4) * (1 - 0.94 * gate(T, SIGHT + 6.2, SIGHT + 6.32, SIGHT + 6.36, SIGHT + 6.55)), floor: STREET };
    }
    // it knows where it is going
    const z = runZ(T), dist = (z - 400) / K, side = 140 * smooth(560, 860, z) * (1 - smooth(1150, 1420, z)), dx = 0.0062 * 118 * (smooth(560, 860, z + 40) - smooth(560, 860, z - 40) - smooth(1150, 1420, z + 40) + smooth(1150, 1420, z - 40)) * 1.6, ph = frac(dist / 190), leap1 = phase(T, LEAP - 0.35, LEAP + 1.6), nod = gate(z, 720, 860, 1000, 1140);
    const S = quad({ paws: leap1 > 0 ? REST.map((p, i) => add(p, times(i < 2 ? [0, 30, -44] : [0, 6, 46], min(1, leap1 * 3)))) : gait(dist, 190, 1, 1), low: [9 + 9 * sin(ph * tau), 9 - 9 * sin(ph * tau)], arch: 9 * cos(ph * tau) * (leap1 > 0 ? 0 : 1), head: [-0.75 * nod, 0.08 + 0.35 * min(1, leap1 * 2), 0], neck: -4 + 6 * min(1, leap1 * 2), jaw: 0.25 + 0.5 * min(1, leap1 * 2), tail: [0.75, 0.4 * sin(T * 4)], t: T });
    const y = groundY(0, z) + 24 * abs(sin(ph * PI)) * (leap1 > 0 ? 0 : 1), up = leap1;
    return { S: put(S, { x: side, y: y + 780 * up * (1.3 - 0.3 * up), z: z + 330 * up, yaw: PI - dx * 1.4, pitch: 0.7 * min(1, up * 3), roll: dx * 0.5, scale: K, pivot: [0, 70, 0] }), sharp: () => 1, eyes: 1 - rise(T, LEAP + 0.5, LEAP + 1), lids: 1, u: i => 1 - rise(T, LEAP + 0.45 + 1.1 * ORDER()[i].r, LEAP + 1.4 + 1.1 * ORDER()[i].r), free: homeward, paw: () => 1 - rise(T, LEAP + 0.5, LEAP + 1.1), skull: 1 - rise(T, LEAP + 0.5, LEAP + 1.1) };
  }
  const birth = T => i => { const d = STROKES[i], o = ORDER()[i], t0 = d.t === 'leg' ? PLANT + [0, 0.9, 0.9, 0][d.leg] + (1 - d.s) * 1.1 : d.t === 'spine' || d.t === 'belly' ? PLANT + 2.5 + d.s * 3.1 + 0.3 * o.r : d.t === 'tail' ? PLANT + 3 + d.s * 1.3 : PLANT + 5.4 + 1.1 * o.r; return rise(T, t0, t0 + 1.4); };

  // ---- The robot in the harbour. ----
  // Foil and glass on the existing crown, plotted in the robot drawing's
  // units. They follow the head hinge through the bow, never the camera.
  const harbourSteel = robotLook({
    gold: mats.metal('#ffb332', { metal: 0.48, rim: 0.45 }),
    steel: mats.metal('#536681', { metal: 0.48, rim: 0.4 }),
    dark: mats.paint('#141630'), red: mats.paint('#d52627'),
    ivory: mats.metal('#edf5fb', { metal: 0.28, spec: 0.55 })
  });
  function helmetPaint(list, c, P, J, T) {
    const pt = (x, y, z = -23) => rig27().point(J, 'head', [x, 535 - y, z]);
    const v = sub(P.pos, pt(0, 56)), D = hypot(...v);
    const level = smooth(0.25, 0.74, dot(norm(v), norm(sub(pt(0, 56), pt(0, 56, 0)))));
    if (!level || D >= 5400 || P.f * RS / D < 0.32) return;
    // A tilted fin can be closer than the middle of the helmet. Give
    // the foil the depth of the nearer tip so the plate cannot overpaint it.
    const nearest = min(D, ...sides.map(s => depthKey(P, pt(s * 52, 12))));
    // The moving ribbons cover the guard until they sink into the steel.
    const uncover = smooth(SEAT + 0.2, SEAT + 1.2, T);
    if (uncover > 0) list.push({ d: nearest - RS * 8, draw() {
      if (!P.proj(pt(0, 98, -24)) || !P.proj(pt(0, 65, -24))) return;
      c.save(); c.globalAlpha = level * uncover * (1 - smooth(2700, 5400, D));
      // The drawing's ivory guard and its two pairs of ventilation seams.
      // Leave the visor unlit, since the eyes are a much later install.
      const guard = (x, y) => P.proj(pt(x, y, -24));
      const trim = (points, col) => poly(c, points.map(([x, y]) => guard(x, y)), col);
      const [x, y] = guard(-15, 65), [u, v] = guard(12, 98);
      trim([[-15, 65], [15, 65], [13, 91], [0, 97], [-13, 91]],
        fade(c, x, y, u, v, '#93a4b2', '#fff4d4', '#c2b9a8', '#716277'));
      trim([[-12, 71], [12, 71], [10, 78], [-10, 78]], '#19172a');
      trim([[-11, 71], [11, 71], [8, 72], [-10, 73]], '#554654');
      for (const s of sides) {
        trim([[s * 14, 76], [s * 7, 82], [s * 3, 95], [s * 12, 90]], '#74607588');
        for (const i of [85, 89]) trim([[s * 8, i], [s, i + 3], [s, i + 4], [s * 8, i + 1]], '#513542bb');
      }
      c.restore();
    } });
    list.push({ d: nearest - RS * 15, draw() {
      const at = (x, y) => P.proj(pt(x, y)), l = at(-52, 12), r = at(52, 12), b = at(0, 58);
      if (!l || !r || !b) return;
      c.save(); c.globalAlpha = level * (1 - smooth(2700, 5400, D));
      const piece = (points, col) => poly(c, points.map(([x, y]) => at(x, y)), col);
      for (const s of sides) {
        const [x, y] = s < 0 ? l : r, gold = fade(c, x, y, b[0], b[1],
          '#fffbd6', '#ffda61', '#ff9d1e', '#ac4410', '#ffce62');
        piece([[s * 48, 14], [s * 32, 17], [s * 2, 48], [s * 6, 56]], gold);
        piece([[s * 48, 14], [s * 32, 17], [s * 3, 49]], '#fff1a999');
        piece([[s * 46, 15], [s * 32, 17], [s * 16, 34]], '#fffddeaf');
        piece([[s * 41, 22], [s * 9, 52], [s * 6, 56]], '#8d3815a1');
        for (const u of [0, 4, 8]) piece([[s * (16 + u), 36 - u], [s * (17 + u), 35 - u],
          [s * (23 + u), 34 - u]], '#a0391390');
        if (T > SEAT) {
          for (const y0 of [67, 76]) {
            const m = P.proj(pt(s * 33, y0, -19)), rad = P.f * RS / D;
            if (!m) continue;
            glow(c, m[0], m[1], rad * 9, '#46ff9d', 0.44);
            glow(c, m[0], m[1], rad * 3.4, '#ceffaf', 0.54);
          }
        }
      }
      piece([[0, 24], [0, 48], [-3, 46]], '#fffde6');
      piece([[0, 24], [3, 46], [0, 48]], '#c16218');
      piece([[-6, 44], [6, 44], [0, 56]], '#6f191e');
      piece([[-5, 45], [5, 45], [0, 54]], '#f23216');
      piece([[-5, 45], [2, 45], [0, 49]], '#ffbd73');
      c.restore();
    } });
  }

  const RS = 5.5, RAT = [0, -2250, 2650], rig27 = lazy(() => robotRig(27)), robotPose = T => { const asleep = 1 - rise(T, WAKE, WAKE + 1.8), bow = gate(T, ANSWER, ANSWER + 1.5, ANSWER + 3, ANSWER + 4.6); return { chest: [-0.05 * asleep - 0.2 * bow, 0, 0], head: [-0.34 * asleep - 0.3 * bow - 0.05, 0.16 * gate(T, WAKE + 1, WAKE + 2, WAKE + 2.6, WAKE + 3.8), 0] }; };
  const robotPlace = { x: RAT[0], y: RAT[1], z: RAT[2], yaw: 0, scale: RS };
  const headMid = J => rig27().point(J, 'head', [0, 462, 0]);
  // The strokes' way to it: up round its shoulders and closed about the helmet, where they sink into the steel.
  function homeward(i, q, T) {
    const slot = (i * 61 % STROKES.length) / STROKES.length, { r, r2 } = ORDER()[i], J = robotJ(T), H = headMid(J), e = rise(T, LEAP + 0.8 + 1.5 * r, LEAP + 3.6 + 1.9 * r), y0 = lerp(-600, 0, r2), a = r * tau + (T - LEAP) * lerp(1.9, 0.9, e) + (q - 0.5) * lerp(0.42, 1.15, e), R = lerp(620, 196 + 10 * r2, e), y = lerp(y0 + 160 * e, H[1] + (slot - 0.5) * 262, e) + (q - 0.5) * 60 * (1 - e), n = [sin(a), 0, -cos(a)], thin = 1 - rise(T, SEAT - 0.2 + 0.7 * r2, SEAT + 0.9 + 0.7 * r2);
    return { p: [H[0] + n[0] * R, y, H[2] + n[2] * R * 0.95], n, s: [0, (i % 2 ? 17 * (1 - rise(e, 0.55, 0.95)) : lerp(17, 7.5, e)) * thin * pow(sin(PI * (0.05 + 0.9 * q)), 0.6), 0] };
  }
  let jT = -1, jJ; const robotJ = T => T === jT ? jJ : (jT = T, jJ = rig27().solve(robotPlace, robotPose(T)));
  // The two sensors all through: on the stand, up to its face, in its eyes, and home on the helmet.
  function sensorsAt(T, S) {
    return sides.map((s, i) => {
      const at0 = [STAND[0] + s * 12, STAND[1] + 24.5, STAND[2] + 0], on = rise(T, 113.6, 115.8), go = rise(T, 116.4 + i * 0.35, SIGHT - 0.9 + i * 0.2), b0 = { at: at0, R: turn(0, 0, 0), scale: 0.8, on };
      if (T < 116.3) return b0; const eye = S && socket(S, s);
      if (T < SIGHT + 0.6 && eye) { const p = mid(at0, eye.at, go); p[1] += 26 * sin(go * PI); p[0] += s * 26 * sin(go * PI); const sink = rise(T, SIGHT - 0.6, SIGHT + 0.5); return sink >= 1 ? null : { at: add(p, eye.n, 9 * (1 - sink) * go), R: turn(0, (1 - go) * (T - 116.3) * 1.1 * s + PI * go, 0), scale: lerp(0.8, 0.92, go) * (1 - 0.85 * sink), on: 1 }; }
      if (T < LEAP + 0.4) return null; const J = robotJ(T), home = rig27().point(J, 'head', [s * SENSOR[0], SENSOR[1], SENSOR[2]]), g = rise(T, LEAP + 0.4, SEAT - 0.5), press = rise(T, SEAT - 0.5, SEAT), out1 = app(J.head.R, [s, 0, 0]);
      const st = eye ? eye.at : home, a = (1 - g) * 4.4 * s + (s > 0 ? 0 : 0), H = headMid(J), orb = [H[0] + s * cos(a) * lerp(520, 300, g), lerp(-60, home[1], g), H[2] - sin(abs(a)) * lerp(520, 300, g) * 1], p = mid(orb, add(home, out1, 110 * (1 - press)), rise(g, 0.55, 1));
      return { at: g < 0.25 ? mid(st, p, g / 0.25) : p, R: vec.mul(J.head.R, turn(0, a * 0.8 * (1 - rise(g, 0.6, 1)), 0)), scale: lerp(0.4, RS, rise(T, LEAP + 0.4, LEAP + 2.4)), on: T > SEAT ? lerp(0.45, 1, rise(T, WAKE, WAKE + 1.4)) : 0.85 };
    });
  }
  function socket(S, s) { const k = S.k || K, F = S.hF, U = norm(sub(S.hU, times(F, dot(S.hU, F)))), X = cross(U, neg(F)), W = v => [0, 1, 2].map(i => X[i] * v[0] + U[i] * v[1] - F[i] * v[2]), e = skullAt(...EYE), n = skullN(...EYE); return { at: add(S.hp, W([e[0] * s, e[1], e[2]]), k), n: W([n[0] * s, n[1], n[2]]) }; }

  // ---- Where we stand. A framing shows at least w by h world units round its target. ----
  let vX = 700, vY = 500;
  const view = (at, to, w, h) => ({ at, to, f: hypot(...sub(to, at)) * min(2 * vX / w, 2 * vY / h) }), half = (a, b, u) => ({ at: mid(a.at, b.at, u), to: mid(a.to, b.to, u), f: exp(lerp(Math.log(a.f), Math.log(b.f), u)) });
  function dolly(keys, t) { let i = 0; while (i < keys.length - 1 && t > keys[i + 1][0]) i++; if (i >= keys.length - 1) return keys[keys.length - 1][1]; const [a, p] = keys[i], [b, q] = keys[i + 1]; return half(p, q, ease(phase(t, a, b))); }
  function cameraAt(T, S, fit) {
    const wide = vX > vY, W = (w, w2) => wide ? w : w2; if (wild >= 0) return wildCam(wild, W);
    if (T < 34.4) return dolly([[0, view([240, 260, 900], [0, 330, -900], W(900, 520), 700)], [3.4, view([150, 120, 560], [20, 60, -300], W(620, 330), 420)], [7.6, view([70, 42, 250], [10, 26, 0], W(250, 175), 150)], [10.6, view([-20, 26, 210], [0, 21, -20], W(200, 150), 92)], [13.6, view([-96, 30, 170], [0, 24, -34], W(190, 150), 100)], [18, view([-190, 44, 120], [0, 46, -34], W(260, 190), 170)], [23.5, view([-110, 60, 330], [0, 78, -34], W(420, 280), 270)], [29, view([90, 40, 390], [0, 96, -34], W(520, 340), 330)], [34.4, view([170, 30, 370], [0, 100, -34], W(540, 350), 340)]], T);
    if (T < 45.4) return dolly([[34.4, view([26, 14, 44], [-6, 46, -70], W(170, 110), 120)], [36.6, view([-110, 10, 120], [0, 44, -34], W(260, 170), 170)], [42.6, view([-190, 13, 96], [0, 50, -34], W(330, 210), 200)], [45.4, view([-230, 14, 110], [0, 96, -30], W(420, 280), 290)]], T);
    if (T < 53.2) return dolly([[45.4, view([330, 40, 440], [0, 158, -10], W(640, 430), 480)], [49.6, view([480, 20, 600], [0, 140, 0], W(800, 540), 560)], [53.2, view([420, -20, 660], [0, 96, 60], W(780, 520), 600)]], T);
    if (T < 58.2) return dolly([[53.2, view([420, -20, 660], [0, 96, 60], W(780, 520), 600)], [55.4, view([400, -90, 760], [0, -70, 220], W(760, 520), 620)], [58.2, view([120, -250, 940], [0, -170, 470], W(560, 420), 420)]], T);
    if (T < 65) return dolly([[58.2, view([-330, -40, 960], [0, -190, 520], W(700, 500), 470)], [65, view([-260, -90, 1010], [-10, -190, 620], W(640, 480), 440)]], T);
    if (T < 74) return dolly([[65, view([430, -110, 690], [0, -140, 860], W(760, 540), 520)], [BONK, view([410, -120, 730], [0, -130, 880], W(760, 540), 520)], [74, view([560, -40, 640], [0, -100, 790], W(1000, 640), 700)]], T);
    if (T < 85) return dolly([[74, view([470, -30, 1010], [0, -170, 720], W(840, 560), 540)], [79.4, view([440, -50, 960], [0, -168, 700], W(700, 500), 470)], [85, view([400, -60, 980], [0, -200, 710], W(620, 470), 420)]], T);
    if (T < 93.8) return dolly([[85, view([120, -270, 990], [0, -200, 700], W(620, 450), 430)], [90, view([96, -300, 950], [0, -160, 640], W(520, 400), 380)], [93.8, view([80, -290, 930], [0, -138, 640], W(470, 360), 340)]], T);
    if (T < 97.4) return dolly([[93.8, view([-60, 28, 130], [0, 22, -34], W(180, 130), 90)], [97.4, view([-40, 22, 120], [0, 24, -34], W(170, 125), 86)]], T);
    if (T < 103) return dolly([[97.4, view([30, 18, -170], [0, 90, 200], W(420, 330), 330)], [103, view([40, 16, -186], [0, 116, 200], W(470, 380), 390)]], T);
    if (T < 109) return dolly([[103, view([-88, 20, -158], [4, 84, 140], W(400, 330), 310)], [109, view([-104, 23, -164], [2, 84, 140], W(430, 350), 330)]], T);
    if (T < 116.2) return dolly([[109, view([262, 58, -96], [10, 72, 110], W(560, 430), 370)], [116.2, view([236, 50, -108], [16, 66, 90], W(480, 390), 320)]], T);
    if (T < SIGHT - 0.6) return dolly([[116.2, view([110, 24, -92], [40, 40, 120], W(210, 150), 130)], [118.4, view([90, 26, -110], [30, 96, 170], W(270, 190), 200)], [SIGHT - 0.6, view([40, 60, -60], [0, 96, 140], W(230, 160), 170)]], T);
    if (T < 125) return dolly([[SIGHT - 0.6, view([30, 74, -70], [0, 92, 130], W(190, 135), 140)], [125, view([18, 70, -40], [0, 90, 130], W(180, 130), 135)]], T);
    if (T < 129.6) return dolly([[125, view([-190, 46, 46], [0, 56, 70], W(230, 165), 140)], [129.6, view([-210, 52, 20], [0, 58, 80], W(260, 180), 150)]], T);
    if (T < 134) return dolly([[129.6, view([64, 76, -400], [0, 96, 400], W(700, 420), 480)], [134, view([50, 150, -520], [0, 140, 1000], W(1900, 900), 1300)]], T);
    if (T < 137.6) return dolly([[134, view([-66, -500, 1420], [20, -330, 960], W(560, 400), 420)], [137.6, view([-78, -560, 1560], [60, -400, 1140], W(620, 430), 440)]], T);
    if (T < 143) return dolly([[137.6, view([70, -722, 2420], [0, -560, 1800], W(760, 520), 520)], [140.3, view([90, -726, 2500], [0, -440, 1960], W(1000, 700), 760)], [140.35, view([-900, -420, 1700], [0, -240, 2250], W(1500, 1000), 1150)], [143, view([-900, -420, 1500], [0, 0, 2650], W(1800, 1150), 1350)]], T);
    if (T < 150) return dolly([[143, view([-900, -420, 1500], [0, 0, 2650], W(1800, 1150), 1350)], [SEAT, view([-520, 260, 1560], [0, 330, 2650], W(1050, 740), 760)], [150, view([-300, 280, 1500], [0, 330, 2650], W(950, 660), 700)]], T);
    const end = dolly([[150, view([30, 64, -830], [0, 226, 2600], W(1430, 700), 960)], [HOME, view([22, 62, -812], [0, 226, 2600], W(1380, 670), 925)]], T);
    if (T < HOME || !fit) return end; return half(end, fit(end.f), rise(T, HOME, HOME + 3.4));
  }

  // ---- One frame of the whole film. ----
  // Seen from down the hill, its brow hides the feet of what stands beyond: the height at z that a look over the brow clears.
  const browOver = (E, z) => { let y = -1e9; if (E[1] < STREET - 40) for (const s of [330, 430, 540, 660, 800, 960, 1130]) if (s > z + 40 && s < E[2] - 60) y = max(y, E[1] + (groundY(0, s) - E[1]) * (E[2] - z) / (E[2] - s)); return y; };
  // A shape's shadow on the flat ground at height level: every stroke's outline sent along the sunlight in one path.
  function strokeShade(c, P, S, level, o, a = 0.34) {
    if (!S) return; const G = flesh(S); c.save(); c.beginPath();
    STROKES.forEach((d, i) => { const on = o.u ? o.u(i) : 1; if (on < 0.98) return; for (const j of [0, 4, 8]) { const A = onBody(d, j / 12, G), B = onBody(d, (j + 4) / 12, G), q = [add(A.p, A.s), add(B.p, B.s), sub(B.p, B.s), sub(A.p, A.s)].map(p => { const u = (p[1] - level) / SUN[1]; return P.proj([p[0] - SUN[0] * u, level, p[2] - SUN[2] * u]); }); if (q.every(Boolean)) quadPath(c, space.area(q) < 0 ? q : q.reverse()); } });
    c.fillStyle = 'rgba(52,26,30,' + a + ')'; c.fill('nonzero'); c.restore();
  }
  const puffAt = (c, P, p, r, a, i = 0) => { const q = P.proj(p); if (q) billow(c, dustPics()[i % 2], q[0], q[1], r * P.f / q[2], a, i); };
  function burstOfDust(items, c, P, at, t, size, n = 12) { if (t <= 0 || t >= 1) return; items.push({ d: depthKey(P, at) - size * 0.4, draw() { for (let i = 0; i < n; i++) { const a = i * tau / n + noise(i), r = size * (0.25 + 0.9 * ease(t)) * (0.7 + 0.5 * noise(i + 4)); puffAt(c, P, [at[0] + cos(a) * r, at[1] + size * 0.1 + size * 0.24 * t * noise(i + 9), at[2] + sin(a) * r], size * (0.22 + 0.24 * t), 0.62 * (1 - t) ** 1.3, i); } } }); }
  const rings = (c, P, at, t, reach, col, n = 4) => { for (let i = 0; i < n; i++) { const u = t - i * 0.22; if (u <= 0 || u >= 1.6) continue; const a = (1 - u / 1.6) ** 1.6, r = reach * ease(min(1, u / 1.6)), pts = []; for (let j = 0; j <= 48; j++) { const q = P.proj([at[0] + cos(j * tau / 48) * r, at[1], at[2] + sin(j * tau / 48) * r]); if (q) pts.push([q[0], q[1]]); } if (pts.length > 40) line(c, pts, rgba(col, 0.3 * a), 11); } };
  // The strokes the three send it in the second act, one move at a time.
  function calls(items, c, P, T, S) {
    AGAIN.forEach(([name, t0], j) => { const t = T - t0; if (t < 0.02 || t > 3.4 || t0 < 100 || j > 9) return; const limb = ['handR', 'handR', 'handL', 'handL', 'handR', 'handL', 'handL', 'handL', 'handR', 'handR'][j];
      for (let m = 0; m < 3; m++) { const pth = paths['c' + j * 3 + m] ||= Array.from({ length: QS + 1 }, (_, i) => solveAt(m, track(T2, t0 + 0.02 + 0.5 * i / QS))[limb].z), mean = times(pth.reduce((a, p) => add(a, p), [0, 0, 0]), 1 / pth.length), show = phase(t, 0, 0.5), fly = rise(t, 0.45, 2.9), len = pth.slice(1).reduce((l, p, i) => l + hypot(...sub(p, pth[i])), 0) || 1, big = lerp(1, 62 / len, rise(t, 0.4, 2)), goal = S ? add(S.legs[limb === 'handR' ? 0 : 1][3], [0, -6, (m - 1) * 8]) : mean, cc = mid(mean, goal, fly), K1 = [];
        cc[1] += 34 * sin(fly * PI); for (let i = 0; i < QN; i++) { const u = i / (QN - 1) * show * QS, f = min(QS - 1, floor(u)), p = mid(pth[f], pth[f + 1], u - f), e = norm(sub(pth[min(QS, f + 1)], pth[max(0, f)])), s = norm(cross(e, [0.3, 0.2, 1])); K1.push({ p: add(cc, sub(p, mean), big), n: norm(cross(s, e)), s: times(s, lerp(0.8, 5.4, rise(t, 0.4, 1.6)) * pow(sin(PI * (0.05 + 0.9 * i / (QN - 1))), 0.6)) }); }
        stroke(items, c, P, K1, { hot: 0.6, a: 1 - rise(t, 2.6, 3.3), bias: 6, thick: 0.6, air: 1 }); }
    });
  }
  function embers(c, P, T, S, o, n, spread) { if (!S && T < M0) return; c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) { const life = 1.8 + 1.6 * noise(i + 2), q = T / life + noise(i * 1.3), u = frac(q), gen = floor(q), s = floor(noise(i * 3.1 + gen * 7.7) * STROKES.length), t1 = T - u * life, on = S ? 1 : 0; let p; if (on) { const j = ['ch', 'pel', 'mid', 'nb', 'hp'][floor(noise(i + gen) * 5)]; p = add(S[j], [(noise(i + gen * 3) - 0.5) * spread, (noise(i + gen * 5) - 0.7) * spread, (noise(i + gen * 9) - 0.5) * spread]); } else { const f = hung(s, noise(i + gen), max(M0, t1)); if (!f) continue; p = [...f.p]; } p = [p[0] + 10 * sin(T * 1.4 + i), p[1] + u * u * 46, p[2]]; const v = P.proj(p); if (!v) continue; const r = clamp(P.f / v[2] * (0.5 + 0.7 * noise(i + 6)), 0.6, 5) * (1 - u); glow(c, v[0], v[1], r * 5, '#ff9a34', 0.5 * (1 - u)); disc(c, v[0], v[1], r, rgba('#ffe6a8', 0.95 * (1 - u))); } c.restore(); }

  // Is p on the near side of the school from E? What isn't is painted before the roof, so the building can hide it.
  const ahead = (E, p) => (E[2] > HALF[1] && p[2] > HALF[1]) || (E[2] < -HALF[1] && p[2] < -HALF[1]) || (E[0] > HALF[0] && p[0] > HALF[0]) || (E[0] < -HALF[0] && p[0] < -HALF[0]);
  // The rampage is WILD seconds put in at CUT: on both sides of it every time in the score stays as written.
  const score = t => t < CUT ? t : max(CUT, t - WILD);
  function frameAt(b, c, t, X, Y, fit) {
    wild = t >= CUT && t < CUT + WILD ? t - CUT : -1; const T = score(t); ruin = wild >= 0 ? wild : T >= CUT ? 1000 : -1;
    vX = X; vY = Y; const A = airAt(T), body = bodyAt(T), S = body.S, cam = cameraAt(T, S, fit);
    under = p => (p[1] < -4 || abs(p[0]) > HALF[0] || abs(p[2]) > HALF[1]) && !ahead(cam.at, p) ? 9.5e4 : 0; const jolt = 7 * (gate(T, PLANT + 1.4, PLANT + 1.44, PLANT + 1.46, PLANT + 1.8) + gate(T, FALL[1], FALL[1] + 0.05, FALL[1] + 0.08, FALL[1] + 0.6) + gate(T, BONK, BONK + 0.05, BONK + 0.08, BONK + 0.5) + gate(T, SEAT, SEAT + 0.04, SEAT + 0.07, SEAT + 0.5) + (wild < 0 ? 0 : [1.35, 2.35, 3.0, 3.5, 3.9, 4.6, 14.77, 15.28, 15.68, OUT].reduce((a, k) => a + gate(wild, k, k + 0.05, k + 0.08, k + 0.45), 0)));
    if (jolt > 0.02) for (const g of [b, c]) g.translate(sin(t * 57) * jolt, cos(t * 49) * jolt);
    const P = aim(cam.at, cam.to, 0, { f: cam.f, near: 4 }), L = dayLamps(A), B = beams(L, P.pos), items = [], sea = T > LEAP + 1.2;
    skyAndSea(b, P, X, Y, A, t);
    // the robot, standing in the harbour; the water over its legs
    const robotSeen = A.haze < 0.85 && P.pos[2] < RAT[2] - 300; let rob = []; if (robotSeen) { const J = robotJ(T), RL = { ...L, points: T > SEAT ? [{ at: add(headMid(J), [0, -40, -420]), col: '#ffd9a0', power: 0.35, reach: 700 }] : [] }; rob = rig27().faces(b, P, robotPlace, null, RL, { J, look: harbourSteel }); if (T > SEAT) sensorsAt(T, null).forEach((q, i) => { rob.push(...faces(b, P, sensorOne()[i], q, RL, { look: lampLook(q.on) }).map(f => ({ ...f, d: f.d - 20 }))); }); }
    shore(b, P, X, A);
    if (robotSeen) helmetPaint(rob, b, P, robotJ(T), T);
    if (robotSeen && !sea) paint(rob);
    const water = () => { if (!robotSeen) return; const w = [[-14000, SEA, QUAY], [14000, SEA, QUAY], [14000, SEA, RAT[2] - 40], [-14000, SEA, RAT[2] - 40]]; space.face(b, P, [w[0].map((v, i) => i ? v : -760), [760, SEA, QUAY], [760, SEA, RAT[2] - 30], [-760, SEA, RAT[2] - 30]], q => space.vfade(b, q, css(mid(mid([36, 92, 122], [150, 124, 120], A.haze), A.hz, mist(A, 2600))), css(mid(mid([46, 104, 134], [150, 124, 120], A.haze), A.hz, mist(A, 3000))), css(mid(mid([70, 134, 162], [150, 124, 120], A.haze), A.hz, mist(A, 3600))))); for (let i = 0; i < 4; i++) space.ringOn(b, P, RAT[0], RAT[2] - 60, 420 + i * 120 + 40 * frac(T * 0.3), rgba(white, 0.3 * (1 - i / 4) * (1 - A.haze)), 2, SEA + 2, 60); };
    if (sea) { items.push(...rob); }
    const tiger = list => { if (body.none) return; if (S || body.free || T > M0) { const vOf = body.warm ? i => body.warm(ORDER()[i].r2 * 0.75 + 0.25 * ORDER()[i].r) : null; beast(list, b, P, S || (T < PLANT ? null : S), { L, B, u: S ? body.u || (() => 1) : () => 0, free: (i, q) => (body.free || hung)(i, q, T), vOf, chill: body.chill || 0, base: S ? min(...S.legs.map(l => l[3][1])) : 0, sharp: body.sharp, mane: body.mane || 0, paw: body.paw, solid: body.skull ?? 1, hot: body.hot || 0, lit: body.eyes || 0, lids: body.lids ?? 1, T }); } };
    if (sea) { tiger(items); sensorsAt(T, S).forEach((q, i) => { if (q && T <= SEAT) items.push({ d: depthKey(P, q.at) - 40, draw() { draw(b, P, sensorOne()[i], q, L, { beams: B, look: lampLook(q.on) }); lampGlow(b, P, q, q.on, 22); } }); }); paint(items.splice(0)); }
    // going home, the town is a layer of its own: it thins away and leaves the robot standing in the bay
    water(); const away = T > HOME ? rise(T, HOME, HOME + 1.5) : 0, brink = away > 0 && P.proj([RAT[0], SEA, RAT[2] - 40]);
    if (brink) { const g = b.createLinearGradient(0, brink[1], 0, brink[1] + 700), sea = d => css(mid(mid([44, 104, 134], [96, 158, 182], smooth(1500, 12000, d)), A.hz, max(mist(A, d), smooth(6000, 60000, d) * 0.8)), min(1, away * 4)); g.addColorStop(0, sea(brink[2])); g.addColorStop(1, sea(brink[2] * 0.35)); b.fillStyle = g; b.fillRect(-X * 1.2 - 60, brink[1], 2.4 * X + 120, 2.4 * Y + 120); } if (T > HOME) b = c;
    if (away < 1) land1(b, P, X, Y, A);
    if (S && !sea && T > FALL[0] && !(wild >= 0 && wild < 6.4)) { const z = S.pel[2], y = T > 97.2 && T < RUN[0] ? STREET + 2 : groundY(0, z) + 3; if (T < 97.2 || T > RUN[0]) strokeShade(b, P, S, y, body, 0.3); }
    // the town
    if (away < 1) for (const q of TOWN()) { const p = [q.cx, q.cy, q.cz]; if (!seen(P, p, q.r, X, Y)) continue; const d = depthKey(P, p); if (mist(A, d) > 0.955 || q.r * P.f / d < 1.6) continue; const low = d + under(p); const brow = browOver(P.pos, q.z1); if (brow > q.y1 + 30) continue; items.push({ d: low, draw: () => { const e = brow > q.y0 && P.proj([q.cx, brow, q.z1]); if (!e) return house(b, P, q, A, d, T); b.save(); b.beginPath(); b.rect(-X * 1.2 - 60, -Y * 1.2 - 60, 2.4 * X + 120, e[1] + Y * 1.2 + 60); b.clip(); house(b, P, q, A, d, T); b.restore(); } }); if (q.tree && d < 1800) items.push({ d: low - q.r * 0.6, draw() { const g = P.proj([q.x1 + 10, q.y0 + 46, q.z0 - 6]); if (g) { const s = P.f / g[2]; b.save(); b.globalAlpha *= 1 - 0.8 * mist(A, d); billow(b, leafPics()[abs(q.seed) % 3], g[0], g[1], 30 * s, 1, 0); billow(b, leafPics()[(abs(q.seed) + 1) % 3], g[0] + 16 * s, g[1] + 12 * s, 22 * s, 1, 1); b.restore(); } } }); }
    if (away < 1) { wrecks(items, b, P, A, L, B, X, Y); if (wild >= 0) swipe(items, b, P, wild); }
    if (away < 1 && seen(P, [TOWER[0], groundY(TOWER[0], TOWER[2]) + 160, TOWER[2]], 200, X, Y)) { const y = groundY(TOWER[0], TOWER[2]), t = T - BONK, rock = t > 0 ? 0.13 * exp(-t * 0.42) * sin(t * 3.1) : 0; items.push({ d: depthKey(P, [TOWER[0], y + 200, TOWER[2]]) + under(TOWER), draw() { spill(b, P, [TOWER[0], y + 3, TOWER[2]], 90, '#3a2020', 0.4, 'source-over'); draw(b, P, tankMesh(), { at: [TOWER[0], y, TOWER[2]], scale: 1.25, turn: [rock, 0, rock * 0.4] }, L, { beams: B }); } }); }
    // the roof and the three on it
    if (away < 1 && seen(P, [0, -100, 0], 420, X, Y)) {
      const men = T > HOME + 3 ? [] : SPOTS.map((_, m) => pupilAt(m, T)), sen = T > 130 && T < LEAP ? [] : sensorsAt(T, S).filter(q => q && T < SIGHT + 0.6);
      roof(items, b, P, L, B, A, T, { key: T >= KEYON, sensors: T < 116.3 ? sen : null, wink: T > M0 && T < 34 ? 0.5 * KATA.reduce((a, _, k) => a + gate(T, MV(k), MV(k) + 0.3, MV(k) + 0.35, MV(k) + 1.1), 0) : T > 113.6 && T < 122 ? 0.5 * rise(T, 113.6, 115) * (1 - rise(T, 119, 122)) : 0,
        shade: g => { g.save(); const q = [[-230, 0, -170], [230, 0, -170], [230, 0, 170], [-230, 0, 170]].map(p => P.view(p)), cl = space.clipNear(q, P.near).map(P.screen); if (cl.length > 2) { g.beginPath(); quadPath(g, cl); g.clip(); men.forEach(([pl, ps], m) => pupils[m].shadow(g, P, pl, ps, L, { level: 3.2, a: 0.36 * A.sun + 0.08, size: 0.02, col: '#3a1c1c' })); if (S && T < FALL[0] + 1) strokeShade(g, P, S, 3.2, body, 0.3 * (1 - rise(T, FALL[0], FALL[0] + 0.8))); if (S && T > 97 && T < 104) { g.fillStyle = 'rgba(24,14,48,' + 0.3 * rise(T, 97, 99) * (1 - rise(T, 101, 104)) + ')'; g.fillRect(-X * 2, -Y * 2, X * 4, Y * 4); } } g.restore(); } });
      men.forEach(([pl, ps], m) => items.push({ d: depthKey(P, [pl.x, pl.y + 18, pl.z]), draw: () => pupils[m].draw(b, P, pl, ps, T, { L }) }));
      if (T >= 116.3) sen.forEach((q, i) => items.push({ d: depthKey(P, q.at) - 30, draw() { const j = q.at[0] > (S ? S.hp[0] : 0) || i === 0 ? i : i; draw(b, P, sensorOne()[j], q, L, { beams: B, look: lampLook(q.on) }); lampGlow(b, P, q, q.on); } }));
      if (T > 100 && T < 116) calls(items, b, P, T, S);
    }
    if (!sea) tiger(items);
    // dust where it lands and where it is hit, tiles it has patted loose
    [[36, 72, 0], [36, -150, 1], [-36, 72, 1], [-36, -150, 0]].forEach(([x, z, k], i) => burstOfDust(items, b, P, [x, 4, z], phase(T, PLANT + 1.35 + [0, 0.9, 0.9, 0][i], PLANT + 2.9 + [0, 0.9, 0.9, 0][i]), 42, 9));
    burstOfDust(items, b, P, [0, groundY(0, 470) + 8, 470], phase(T, FALL[1] - 0.05, FALL[1] + 2.4), 210, 18); burstOfDust(items, b, P, [0, groundY(0, 540) + 6, 540], phase(T, 81, 82.8), 110, 12);
    if (T > RUN[0] + 0.5 && T < LEAP) for (let i = 0; i < 5; i++) { const t1 = T - i * 0.22; burstOfDust(items, b, P, [0, groundY(0, runZ(t1)) + 6, runZ(t1) - 60], 0.1 + i * 0.2, 60, 6); }
    paint(items); if (away > 0) thin(c, 1 - away, X, Y);
    front(b, c, P, T, X, Y, A, S, body);
  }
  function front(b, c, P, T, X, Y, A, S, body) {
    const w = T - BONK; if (w > 0 && w < 9) { // the tank's lid lifts and it splashes
      const y = groundY(0, TOWER[2]) + 402, wet = min(1, w * 3) * (1 - rise(w, 3, 8)); c.fillStyle = c.strokeStyle = 'rgba(222,240,246,.8)'; for (let i = 0; i < 150; i++) { const u = frac(w * 0.55 + noise(i)), born = w - u / 0.55; if (born < 0 || born > 4.5) continue; const a = noise(i + 3) * tau, t = u / 0.55, v = 40 + 60 * noise(i + 5), p = [cos(a) * v * t, y + (70 + 90 * noise(i + 8)) * t - 150 * t * t, TOWER[2] + sin(a) * v * t], q = P.proj(p), q2 = P.proj([p[0], p[1] + 9 + 16 * t, p[2]]); if (q && q2) line(c, [q.slice(0, 2), q2.slice(0, 2)], 'rgba(226,243,248,' + 0.75 * wet + ')', clamp(2.6 * P.f / q[2], 0.8, 5)); }
    }
    if (T > CLANG && T < CLANG + 3) rings(c, P, [0, groundY(0, TOWER[2]) + 260, TOWER[2]], (T - CLANG), 620, '#fff0dc');
    if (T > ROAR + 0.3 && T < ROAR + 3.6 && S) rings(c, P, S.hp, (T - ROAR - 0.3) * 0.9, 520, '#d9c2ff');
    if (T > SIGHT + 1.4 && T < SIGHT + 4.4) rings(c, P, [0, 60, 110], (T - SIGHT - 1.4) * 0.8, 900, '#eafff0', 2);
    const near = S && T < LEAP + 1; embers(c, P, T, near ? S : null, body, T < PLANT ? 70 : T < 73 ? 40 : 0, 150);
    // birds: up off the roofs when it stands, and out over the bay when the air clears
    for (const [t0, n, p0, v0, sz] of [[RISE + 0.6, 16, [120, 20, -260], [26, 40, 20], 7], [BONK + 0.1, 14, [40, -120, 1000], [38, 60, -30], 9], [SIGHT + 7.6, 18, [-500, -80, 900], [60, 34, 90], 15]]) { const t = T - t0; if (t < 0 || t > 9) continue; c.beginPath(); for (let i = 0; i < n; i++) { const r = noise(i * 3 + t0), s = [p0[0] + 160 * (r - 0.5) + v0[0] * t * (0.6 + r) * 2, p0[1] + 60 * noise(i + 1) + v0[1] * t * (0.7 + 0.6 * r), p0[2] + 200 * (noise(i + 7) - 0.5) + v0[2] * t], q = P.proj(s); if (!q) continue; const k = P.f / q[2] * sz * 0.5, fl = sin(t * (9 + 3 * r) + i) * 0.7; c.moveTo(q[0] - k, q[1] - k * fl); c.quadraticCurveTo(q[0] - k * 0.4, q[1] - k * 0.25, q[0], q[1]); c.quadraticCurveTo(q[0] + k * 0.4, q[1] - k * 0.25, q[0] + k, q[1] - k * fl); } c.strokeStyle = 'rgba(52,40,48,' + 0.8 * (1 - rise(t, 6, 9)) + ')'; c.lineWidth = 2; c.stroke(); }
    // a soft edge to the picture
    const g = c.createRadialGradient(0, 0, min(X, Y) * 0.9, 0, 0, hypot(X, Y) * 1.05); g.addColorStop(0, 'rgba(60,24,20,0)'); g.addColorStop(1, 'rgba(60,24,20,' + (0.2 + 0.12 * A.fear) + ')'); c.fillStyle = g; c.fillRect(-X - 40, -Y - 40, 2 * X + 80, 2 * Y + 80);
  }

  // ---- The three acts. ----
  // A stage that skips a frame, not the scene, when something throws (the pixel scale under the first save stays).
  function play(sc, ms, t0, rate, frame, end) {
    let told = false;
    return sc.shoot(ms, (b, c, t) => {
      try { frame(b, c, t0 + t * rate); } catch (e) {
        for (const x of [b, c]) { for (let i = 0; i < 64; i++) x.restore(); x.save(); }
        if (!told) { told = true; root.console?.warn?.('Gekiranger: skipped a frame', e); }
      }
    }, end);
  }
  // Keeps an act's last picture on the page until the next act's stage is up.
  let kept = null;
  function keep(...planes) {
    const page = pageLayer(); if (!page) return;
    const host = svgEl('foreignObject', { width: innerWidth, height: innerHeight }, page), still = document.createElement('canvas');
    still.width = planes[0].canvas.width; still.height = planes[0].canvas.height; still.style.cssText = 'width:100%;height:100%;display:block';
    for (const p of planes) still.getContext('2d')?.drawImage(p.canvas, 0, 0);
    host.appendChild(still); const drop = () => page.remove(); kept = drop; setTimeout(drop, 4000);
  }
  const release = () => { kept?.(); kept = null; };
  const reduced = () => root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  // How much of the picture shows: it comes up out of the page, and at the end the bay comes back through it.
  const thin = (g, a, X, Y) => { g.save(); g.globalCompositeOperation = 'destination-in'; g.fillStyle = rgba(black, a); g.fillRect(-X * 1.2 - 60, -Y * 1.2 - 60, 2.4 * X + 120, 2.4 * Y + 120); g.restore(); };
  const shown = T => rise(T, 0.1, 2.2) * (1 - rise(T, HOME + 2.6, END - 0.15));
  function veil(b, c, T, X, Y) { const a = shown(T); if (a < 1) for (const g of [b, c]) thin(g, a, X, Y); }

  // Act 1, the kata: the key flies to its place on the stand, and the lesson begins.
  async function charge({ rotor }) {
    const sc = theatre(), { X, Y, k, vector } = sc, r = rotor.getBoundingClientRect(), from = [(r.left + r.width / 2) / k - X, (r.top + r.height / 2) / k - Y, r.width / 240 / k], key = vector(root.SentaiKeys.renderKey('gekiranger', 'after'), -120, -272.5, 240, 545); let last;
    await play(sc, ACT2 * 1000, 0, 1, (b, c, T) => {
      last = [b, c]; frameAt(b, c, T, X, Y); veil(b, c, T, X, Y);
      const go = rise(T, 0.6, KEYON), cam = cameraAt(T), P = aim(cam.at, cam.to, 0, { f: cam.f, near: 4 }), q = P.proj([KEYAT[0], KEYAT[1] + 9, KEYAT[2] - 2]), s = q ? KEYH * P.f / q[2] / 545 : 0.1;
      sc.place(key, q ? lerp(from[0], q[0], go) : from[0], (q ? lerp(from[1], q[1], go) : from[1]) - 120 * sin(PI * go), exp(lerp(Math.log(from[2]), Math.log(s), go)), 0.5 * sin(PI * go) * sin(T * 2.2), T < KEYON ? 1 : 0);
    }).finished;
    if (last) keep(...last);
  }
  // Act 2, the blind tiger. The part waits on the stand all this time.
  function trail({ pieces, duration }) {
    const sc = theatre(), { X, Y } = sc; for (const p of pieces) p.style.visibility = 'hidden'; let first = true, last;
    const job = play(sc, duration, ACT2, (ACT3 + WILD - ACT2) * 1000 / duration, (b, c, T) => { last = [b, c]; if (first) { first = false; release(); } frameAt(b, c, T, X, Y); }, () => { for (const p of pieces) p.style.visibility = ''; });
    return () => { if (last) try { keep(...last); } catch { /* the stage has already gone */ } job.stop(); };
  }
  // Act 3, the eyes. It ends on the page's own robot: the camera draws back until ours stands exactly where it does.
  async function land({ robot: bay }) {
    const sc = theatre(), { X, Y, k } = sc; let first = true;
    const fit = f => { const m = bay?.getScreenCTM?.(), s = m ? m.a / k : 1, x = m ? (m.e + 200 * m.a) / k - X : 0, y = m ? (m.f + 267 * m.d) / k - Y : 0, d = f * RS / s, at = [RAT[0] - x * d / f, RAT[1] + 268 * RS + y * d / f, RAT[2] - d]; return { at, to: [at[0], at[1], RAT[2]], f }; };
    await play(sc, (END - ACT3) * 1000, ACT3 + WILD, 1, (b, c, T) => { if (first) { first = false; release(); } frameAt(b, c, T, X, Y, fit); veil(b, c, score(T), X, Y); }).finished;
  }

  const flight = { duration: (ACT3 + WILD - ACT2) * 1000, wake: false, trail, land };
  themes.gekiranger = {
    get charge() { return reduced() ? undefined : charge; },
    get flight() { return reduced() ? undefined : flight; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
