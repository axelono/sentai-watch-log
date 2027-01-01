// Denziman — Loose in the Lab
// The electricity is the whole story: one spark gets out of the breaker, wakes an old inventor's lab, becomes a storm,
// stops dead in the air, and pours into the spine. One clock T runs through the three acts (0 to 156 s), one room, one
// camera path. The room is the key itself: eight coil pillars stand on the corners of its octagon bow, and its lightning
// and circuit lines are laid in brass in the floor.
(function (root) {
  'use strict';
  const kit = root.SentaiKeyTurnKit, { themes, lerp, clamp, pageLayer, svgEl } = kit;
  const { tau, phase, ease, rise, gate, noise, line, poly, disc, fade, glow, rgba, light, deep, box, theatre, space, model, lightSet, cover } = kit.canvas;
  const { mats, mat, block, tube, plate, ball, join, move, texture, lamps, beams, shine, slab, fillLit, css, puff, billow, vec } = model;
  const { sin, cos, PI, hypot, abs, max, min, floor, atan2, pow, sqrt } = Math, { add, sub, cross, norm, mix: between } = vec;
  const white = '#ffffff', black = '#000000', blue = '#5aa9ff', violet = '#8d7bff', gold = '#ffcb57', ice = '#dff1ff', warm = '#ffb45a', pink = '#ff6bac', green = '#3af19c', red = '#fa4742';
  // Phones get a light set: the same film with rounder things in fewer faces, each face painted once and only if it can be seen
  // (VIEW is the part of the stage that shows), and all the walls lit through one small plane. off: layers &bench leaves out.
  const LITE = lightSet(), VIEW = { x0: -520, y0: -520, x1: 520, y1: 520, px: 0.66, fine: 16 }, off = n => !!root.SentaiKeyOff?.has(n);
  const lathe = LITE ? (p, n, m, o) => model.lathe(p, n > 11 ? max(10, Math.round(n * (n > 18 ? 0.8 : 0.62))) : n, m, o) : model.lathe;
  const faces = LITE ? (c, P, M, place, L, o) => model.faces(c, P, M, place, L, { ...o, lean: VIEW }) : model.faces;
  const draw = LITE ? (c, P, M, place, L, o) => model.draw(c, P, M, place, L, { ...o, lean: VIEW }) : model.draw;
  // A pool of light goes out as its edge comes level with the eye: past that it can't be drawn, and it used to vanish at once.
  const spill = LITE ? (c, P, at, r, col, a, mode) => { const z = min(P.view(at)[2], P.view([at[0] + r, at[1], at[2]])[2], P.view([at[0], at[1], at[2] + r])[2], P.view([at[0] - r, at[1], at[2]])[2], P.view([at[0], at[1], at[2] - r])[2]); model.spill(c, P, at, r, col, a * rise(z, 10, 170), mode); } : model.spill;
  const reduced = () => root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  // ---- The clock. ----
  const ACT2 = 48, ACT3 = 104, END = 156;
  const THROW = 5.8, BORN = 8.4, BALL = 12.2, DIALS = [18, 19.1, 20.2], LAMPS = 21.6, LADDER = 28, LEAP = 36.2; // act 1
  const FREEZE = 108.5, PULL = 119, FULL = 129.4, SPARK = 139.6, LIT = 147; // act 3
  // The storm's own time: it runs with the clock, then stops dead.
  const storm = T => T < FREEZE ? T : FREEZE + 0.22 * (1 - Math.exp(-(T - FREEZE) / 0.22));

  // ---- The room, laid out from the key's own drawing (K units to one of the key's). ----
  const K = 5, onFloor = (x, y) => [(x - 120) * K, (130 - y) * K];
  const BOW = [[64, 10], [176, 10], [230, 64], [230, 196], [176, 250], [64, 250], [10, 196], [10, 64]].map(p => onFloor(...p));
  const BOLT = [[140, 40], [82, 122], [114, 122], [92, 176], [164, 96], [130, 96], [158, 40]].map(p => onFloor(...p));
  const TRACKS = [[[44, 70], [60, 70], [72, 82], [72, 118]], [[46, 140], [66, 140], [78, 152]], [[196, 64], [196, 96], [184, 108]], [[200, 128], [200, 160], [188, 172]], [[58, 100], [70, 100]], [[170, 40], [170, 60]]].map(l => l.map(p => onFloor(...p)));
  const WALL = 1150, HIGH = 1150, TOP = 640, CAP = 98, corner = i => { const a = PI / 8 + i * PI / 4, r = WALL / cos(PI / 8); return [r * sin(a), r * cos(a)]; };
  const TABLES = [{ x: -400, z: -170, a: 0.25, w: 290, d: 130, h: 88 }, { x: 400, z: 120, a: -0.3, w: 270, d: 130, h: 88 }, { x: -810, z: 330, a: 1.2, w: 300, d: 130, h: 88 }, { x: 830, z: -290, a: -1.3, w: 300, d: 130, h: 88 }];
  const RS = 1.1, STEP = 40, RY = y => STEP + (535 - y) * RS, MID = RY(188.5), VERT = Array.from({ length: 12 }, (_, i) => RY(96 + (11 - i) * 16.5)); // the spine, from its lowest bone up
  const BOARD = { z: WALL - 3, w: 650, h: 1080, y: 52 }, ALIGN = [0, MID, -900]; // the blackboard fills the north wall
  // The bench stands against the south wall and is seen from inside the room: u runs right, w comes toward us.
  const bench = (u, y, w) => [-u, y, -WALL + w], BH = 92;
  const [U0, U1, U2, U3, U4] = [-330, -110, 62, 268, 430]; // breaker, plasma ball, dials, bulbs, the two rods

  // ---- Repeatable chance and drifting noise. ----
  const DICE = Float32Array.from({ length: 8192 }, (_, i) => noise(i * 1.31 + 7)), dice = i => DICE[i & 8191];
  const drift = (x, s) => { const i = floor(x), f = x - i; return lerp(dice(i + s * 131), dice(i + 1 + s * 131), f) - 0.5; };
  const drift2 = (x, y, s) => { const j = floor(y), f = ease(y - j); return lerp(drift(x, s + j * 17), drift(x, s + 17 + j * 17), f); };

  // ---- Electricity in 3D: a long arc that stays alight and writhes. Its big bends flow, its small kinks jump. ----
  const OCT = [[2.2, 1, 0.7], [5, 0.55, 1.7], [11, 0.32, 6], [23, 0.17, 13]];
  function arcPoints(a, b, S, seed, { amp = 0.15, rise: up = 0, n = 44 } = {}) {
    const d = sub(b, a), L = hypot(...d) || 1, n1 = norm(cross(d, abs(d[1]) > 0.9 * L ? [1, 0, 0] : [0, 1, 0])), n2 = norm(cross(d, n1)), out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, env = pow(sin(PI * clamp(u, 0, 1)), 0.6) * L * amp;
      let p = 0, q = 0;
      if (i && i < n) for (let o = 0; o < 4; o++) { const [f, k, r] = OCT[o]; p += k * drift2(u * f, S * r, seed + o * 5); q += k * drift2(u * f + 40, S * r, seed + o * 5 + 2); }
      out.push([a[0] + d[0] * u + (n1[0] * p + n2[0] * q) * env, a[1] + d[1] * u + (n1[1] * p + n2[1] * q) * env + up * L * 4 * u * (1 - u), a[2] + d[2] * u + (n1[2] * p + n2[2] * q) * env]);
    }
    return out;
  }
  // Branches that split off an arc, feel around, and die while the next ones start.
  function twigs(pts, S, seed, n, reach) {
    const out = []; if (pts.length < 10) return out;
    for (let j = 0; j < n; j++) {
      const len = 0.5 + 0.5 * dice(seed * 7 + j), at = S / len + dice(seed * 7 + j + 1), k = floor(at), age = at - k, r = seed * 97 + j * 13 + k * 29;
      const i = 2 + floor(dice(r) * (pts.length - 6)), p = pts[i], q = pts[i + 2], dir = norm(add(add(norm(sub(q, p)), [dice(r + 1) - 0.5, dice(r + 2) - 0.62, dice(r + 3) - 0.5], 2.4), [0, -0.25, 0]));
      const l = reach * (0.4 + 0.9 * dice(r + 4)) * rise(age, 0, 0.16), t = [p];
      for (let m = 1; m <= 8; m++) { const h = t[m - 1], w = l / 8; t.push([h[0] + dir[0] * w + (dice(r + m * 5) - 0.5) * w * 1.7, h[1] + dir[1] * w + (dice(r + m * 5 + 1) - 0.5) * w * 1.7, h[2] + dir[2] * w + (dice(r + m * 5 + 2) - 0.5) * w * 1.7]); }
      const al = 1 - rise(age, 0.45, 1);
      out.push([t, al]);
      if (dice(r + 9) > 0.45) { const s = t[4], g = [s]; for (let m = 1; m <= 5; m++) { const h = g[m - 1], w = l / 9; g.push([h[0] - dir[2] * w + (dice(r + m * 7 + 50) - 0.5) * w * 2, h[1] - w * 0.6 + (dice(r + m * 7 + 51) - 0.5) * w * 2, h[2] + dir[0] * w + (dice(r + m * 7 + 52) - 0.5) * w * 2]); } out.push([g, al * 0.7]); }
    }
    return out;
  }
  const glowing = (c, f) => { c.save(); c.globalCompositeOperation = 'lighter'; f(); c.restore(); };
  function channel(c, q, w, a, col, soft = violet, thin) {
    if (q.length < 2 || a <= 0.01) return;
    const base = c.globalAlpha;
    if (!thin) { c.globalAlpha = base * a * 0.1; line(c, q, soft, w * 13); }
    c.globalAlpha = base * a * 0.3; line(c, q, col, w * 5);
    if (!thin) { c.globalAlpha = base * a * 0.8; line(c, q, col, w * 2.1); }
    c.globalAlpha = base * a; line(c, q, white, w * 0.9);
    c.globalAlpha = base;
  }
  // Put a 3D line into a scene's paint list, cut in pieces so that things can stand in front of part of it.
  function wire(out, c, P, pts, w, a, col, soft, cut = 9, thin) {
    if (a <= 0.01) return;
    for (let i = 0; i < pts.length - 1; i += cut) {
      const q = []; let z = 0, n = 0;
      for (let j = i; j <= min(pts.length - 1, i + cut); j++) { const p = P.proj(pts[j]); if (!p || p[2] < 30) { if (q.length > 1) break; q.length = 0; n = z = 0; continue; } q.push([p[0], p[1]]); z += p[2]; n++; }
      if (n < 2) continue;
      z /= n;
      out.push({ d: z, draw: () => glowing(c, () => channel(c, q, clamp(w * P.f / z, 0.7, 13), a, col, soft, thin)) });
    }
  }
  // The same line seen in the polished floor.
  function mirrored(c, P, pts, w, a, col) {
    const q = [];
    for (const p of pts) { const s = P.proj([p[0], -p[1], p[2]]); if (s && s[2] > 40) q.push([s[0], s[1], s[2]]); else if (q.length) break; }
    if (q.length < 2 || a <= 0.01) return;
    const k = clamp(w * P.f / q[q.length >> 1][2], 0.7, 9);
    glowing(c, () => { c.globalAlpha *= a; line(c, q, rgba(col, 0.09), k * 12); line(c, q, rgba(col, 0.3), k * 3); line(c, q, rgba(ice, 0.3), k); });
  }

  // ---- Sparks: real little bodies. Every path is worked out once, against the floor, the tables, the plinths and the
  // walls, so a frame only looks them up. That is also what lets the whole storm stop: its clock does. ----
  const COUNT = 4200, FRAMES = 92, RATE = 30;
  let paths, begun = null;
  // Works out the next n paths; paths is set once all of them are ready. The first act does it bit by bit, so nothing stalls.
  function simulate(n = COUNT) {
    if (paths) return;
    begun ||= { at: new Float32Array(COUNT * FRAMES * 3), life: new Uint8Array(COUNT), from: new Uint8Array(COUNT), done: 0 };
    const { at, life, from } = begun, G = 620, stop = min(COUNT, begun.done + n);
    for (let i = begun.done; i < stop; i++) {
      const r = k => noise(i * 7.13 + k * 3.7 + 11), kind = r(0), home = floor(r(1) * 8), [hx, hz] = BOW[home], an = r(2) * tau;
      let x, y, z, vx, vy, vz;
      if (kind < 0.6) { x = hx + cos(an) * CAP; z = hz + sin(an) * CAP; y = TOP + 20 * (r(3) - 0.5); const v = 50 + 380 * r(4) * r(5); vx = cos(an) * v; vz = sin(an) * v; vy = -30 + 330 * r(6); }
      else if (kind < 0.84) { const b = BOW[(home + 1 + floor(r(3) * 4)) % 8], u = 0.1 + 0.8 * r(4); x = lerp(hx, b[0], u); z = lerp(hz, b[1], u); y = TOP + 60 * r(5); const v = 40 + 210 * r(6); vx = cos(an) * v; vz = sin(an) * v; vy = -80 + 260 * r(7); }
      else { x = hx + cos(an) * 90; z = hz + sin(an) * 90; y = 74; const v = 90 + 240 * r(4); vx = cos(an) * v; vz = sin(an) * v; vy = 240 + 380 * r(5); }
      const last = floor(46 + (FRAMES - 47) * r(8)), e0 = 0.34 + 0.34 * r(9);
      life[i] = last; from[i] = home;
      for (let k = 0; k < FRAMES; k++) {
        const o = (i * FRAMES + k) * 3; at[o] = x; at[o + 1] = y; at[o + 2] = z;
        if (k >= last) continue;
        for (let s = 0; s < 2; s++) {
          const h = 1 / RATE / 2, y0 = y; vy -= G * h; vx *= 0.994; vz *= 0.994; x += vx * h; y += vy * h; z += vz * h;
          const land = lv => { y = lv + 0.5; if (vy < -46) { vy = -vy * e0; const g = 0.8 + 0.3 * r(20 + k); vx = vx * g + (r(21 + k) - 0.5) * 60; vz = vz * g + (r(22 + k) - 0.5) * 60; } else { vy = 0; vx *= 0.985; vz *= 0.985; } }; // hops, then skids
          if (y < 0) land(0);
          const rr = hypot(x, z);
          if (rr < 160 && y < STEP) { if (y0 >= STEP) land(STEP); else { const n = [x / rr, z / rr], v = vx * n[0] + vz * n[1]; if (v < 0) { vx -= 1.5 * v * n[0]; vz -= 1.5 * v * n[1]; } x = n[0] * 161; z = n[1] * 161; } }
          for (const [px, pz] of BOW) { const dx = x - px, dz = z - pz, d = hypot(dx, dz) || 1, R = y < 70 ? 84 : y < 590 ? 54 : 0; if (d < R) { if (y < 70 && y0 >= 70) land(70); else { const v = (vx * dx + vz * dz) / d; if (v < 0) { vx -= 1.5 * v * dx / d; vz -= 1.5 * v * dz / d; } x = px + dx / d * R; z = pz + dz / d * R; } } }
          for (const q of TABLES) if (y < q.h && y0 >= q.h) { const dx = x - q.x, dz = z - q.z, ca = cos(q.a), sa = sin(q.a); if (abs(dx * ca - dz * sa) < q.w / 2 && abs(dx * sa + dz * ca) < q.d / 2) land(q.h); }
          for (let w = 0; w < 8; w++) { const nx = sin(w * PI / 4), nz = cos(w * PI / 4), d = x * nx + z * nz - WALL + 8; if (d > 0) { const v = vx * nx + vz * nz; if (v > 0) { vx -= 1.4 * v * nx; vz -= 1.4 * v * nz; } x -= nx * d; z -= nz * d; } }
        }
      }
    }
    begun.done = stop; if (stop < COUNT) return;
    const rank = Float32Array.from({ length: COUNT }, (_, i) => noise(i * 3.3 + 900)), shift = Float32Array.from({ length: COUNT }, (_, i) => noise(i * 5.1 + 400) * 9), wait = Float32Array.from({ length: COUNT }, (_, i) => 0.05 + 0.5 * noise(i * 2.7 + 77));
    paths = { at, life, from, rank, shift, wait };
  }
  const thick = keysOf([[ACT2 - 1, 0], [ACT2 + 3, 0.07], [ACT2 + 9, 0.24], [ACT2 + 18, 0.52], [ACT2 + 29, 0.88], [ACT2 + 37, 1]]);
  // A value that eases from key to key: keysOf([[t, v], ...])(t).
  function keysOf(k) { return t => { if (t <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (t < k[i][0]) return lerp(k[i - 1][1], k[i][1], ease(phase(t, k[i - 1][0], k[i][0]))); return k[k.length - 1][1]; }; }
  const woke = i => LEAP + 1.3 + 1.45 * min(abs(i - 5), 8 - abs(i - 5)); // when each pillar wakes: the fifth first, then round both ways
  // Where spark i is s seconds into its path.
  function sparkAt(i, s, o) { const f = clamp(s * RATE, 0, paths.life[i]), k = floor(f), u = f - k, a = (i * FRAMES + k) * 3, b = k < FRAMES - 1 ? a + 3 : a, q = paths.at; o[0] = lerp(q[a], q[b], u); o[1] = lerp(q[a + 1], q[b + 1], u); o[2] = lerp(q[a + 2], q[b + 2], u); return o; }
  // The rush: from where it hangs, round and in, to a bone of the spine. v runs 0 to 1.
  function drawn(p, v, bone, o) {
    const e = pow(v, 2.3), r = hypot(p[0], p[2]) * (1 - e), a = atan2(p[2], p[0]) + 2.6 * v * v, lift = sin(PI * min(1, v * 1.1)) * 40 * (1 - e);
    o[0] = cos(a) * r; o[2] = sin(a) * r; o[1] = lerp(p[1], VERT[bone], e) + lift; return o;
  }
  const RUSH = 8.4, leaves = (rank, dist) => PULL + 0.5 + RUSH * (0.62 * rank + 0.38 * min(1, dist / 1000));
  const boneAt = t => clamp(floor((t - PULL) / (FULL - PULL) * 12), 0, 11);
  const heatOf = (T, j) => rise(T, PULL + 0.6 + j * (FULL - PULL - 1.2) / 12, PULL + 1.9 + j * (FULL - PULL - 1.2) / 12);

  // Sparks and drifting ions, sorted into depth shelves so that furniture can hide them. Each shelf is a few big strokes.
  const SHELVES = [30, 90, 170, 270, 390, 530, 700, 900, 1150, 1500, 2100, 4000], IONS = 900;
  const TONES = [[ice, blue], ['#fff0c0', '#ffa838'], ['#ffc070', '#ff6a20'], ['#bcd4ff', violet]];
  const softDisc = ([hot, cool]) => texture(96, 96, c => { const g = c.createRadialGradient(48, 48, 0, 48, 48, 48); [[0, hot, 0.42], [0.7, cool, 0.46], [0.88, hot, 0.6], [1, cool, 0]].forEach(([k, q, a]) => g.addColorStop(k, rgba(q, a))); c.fillStyle = g; c.fillRect(0, 0, 96, 96); });
  const A = [0, 0, 0], B0 = [0, 0, 0];
  function sparks(c, P, T, X, Y, items) {
    const S = storm(T), shelf = SHELVES.map(() => [[], [], [], []]), low = [], near = [], hot = [], held = rise(T, FREEZE, FREEZE + 0.8) * (1 - rise(T, PULL + 7, PULL + 9)), LX = X * 1.1, LY = Y * 1.1;
    // The camera's sums, written out: thousands of sparks a frame, and none of them makes a list to throw away.
    const [ex, ey, ez] = P.pos, cy = cos(P.yaw), sy = sin(P.yaw), cp = cos(P.pitch), sp = sin(P.pitch), F = P.f, near0 = P.near;
    const put = (a, b, tone, al) => {
      const ax = a[0] - ex, ay = a[1] - ey, az = a[2] - ez, bx = b[0] - ex, by = b[1] - ey, bz = b[2] - ez, za = ax * sy + az * cy, zb = bx * sy + bz * cy, da = ay * sp + za * cp, db = by * sp + zb * cp;
      if (da < 24 || db < 24) return;
      const xa = ax * cy - az * sy, xb = bx * cy - bz * sy, s0 = F * xa / da, s1 = -F * (ay * cp - za * sp) / da;
      if (abs(s0) > LX || abs(s1) > LY) return;
      if (da < 150) { near.push([s0, s1, da, tone, al]); return; }
      let k = 0; while (da > SHELVES[k + 1]) k++;
      // a spark that hangs still needs a length to be seen by
      let dx = F * xb / db - s0, dy = -F * (by * cp - zb * sp) / db - s1; const l = sqrt(dx * dx + dy * dy), m = 2.2 * F / da; if (l < m) { const u = l > 0.01 ? m / l : 0; dx = u ? dx * u : m; dy *= u; }
      shelf[k][tone].push(s0, s1, s0 + dx, s1 + dy);
      if (da < 760 && al > 0.6 && hot.length < 300) hot.push([s0, s1, da, tone]);
      if (a[1] < 110) { const ra = -a[1] - ey, rb = -b[1] - ey, fa = ra * sp + za * cp, fb = rb * sp + zb * cp; if (fa > near0 && fb > near0) low.push(F * xa / fa, -F * (ra * cp - za * sp) / fa, F * xb / fb, -F * (rb * cp - zb * sp) / fb); }
    };
    for (let i = 0; i < COUNT; i++) {
      const period = paths.life[i] / RATE + paths.wait[i], s = (S + paths.shift[i]) % period, birth = S - s, full = paths.life[i] / RATE;
      if (s >= full || birth < woke(paths.from[i]) + 1 || paths.rank[i] > thick(birth)) continue;
      sparkAt(i, s, A);
      const age = s / full;
      if (T <= PULL) { sparkAt(i, s - 0.05, B0); put(A, B0, age < 0.22 ? 0 : age < 0.62 ? 1 : 2, 1 - age * age); continue; }
      const go = leaves(paths.rank[i], hypot(A[0], A[2])), v = phase(T, go, go + 1.15 + 0.6 * dice(i));
      if (v >= 1) continue;
      const p = [A[0], A[1], A[2]], bone = boneAt(go + 1.2);
      if (v <= 0) { sparkAt(i, s - 0.05, B0); const j = 0.012 * rise(T, PULL - 1, go); for (const q of [p, B0]) { q[0] *= 1 - j; q[2] *= 1 - j; } put(p, B0, age < 0.22 ? 0 : age < 0.62 ? 1 : 2, 1); }
      else { drawn(p, v, bone, A); drawn(p, max(0, v - 0.045 - 0.05 * v), bone, B0); put(A, B0, v > 0.55 ? 1 : 0, 1); }
    }
    const ions = rise(T, ACT2 + 10, ACT2 + 34);
    if (ions > 0) for (let i = 0; i < IONS * ions; i++) {
      const r = 110 + 930 * sqrt(dice(i * 3)), w = 0.2 + 0.45 * dice(i * 3 + 1), y0 = 20 + 900 * dice(i * 3 + 2), spin = s => { const a = dice(i + 5000) * tau + s * w; return [cos(a) * r, y0 + 40 * sin(s * (0.5 + dice(i + 90)) + i), sin(a) * r]; }, p = spin(S), t = spin(S - 0.09);
      if (T <= PULL) { put(p, t, 3, 0.5); continue; }
      const go = leaves(dice(i * 7), r), v = phase(T, go, go + 1.5);
      if (v < 1) { drawn(p, v, boneAt(go + 1.2), A); drawn(p, max(0, v - 0.07), boneAt(go + 1.2), B0); put(A, v ? B0 : t, v > 0.55 ? 1 : 3, 0.5); }
    }
    const strokes = (x, list, col, w) => { x.beginPath(); for (let i = 0; i < list.length; i += 4) { x.moveTo(list[i], list[i + 1]); x.lineTo(list[i + 2], list[i + 3]); } x.strokeStyle = col; x.lineWidth = w; x.stroke(); };
    shelf.forEach((tones, k) => { if (!tones.some(l => l.length)) return; const z = (SHELVES[k] + min(SHELVES[k + 1] || 4000, 2400)) / 2, w = clamp(1.5 * P.f / z, 0.8, 7);
      items.push({ d: z, draw: () => glowing(c, () => tones.forEach((l, j) => { if (!l.length) return; strokes(c, l, rgba(TONES[j][1], 0.3), w * 3.4); strokes(c, l, TONES[j][0], w * (j === 3 ? 0.7 : 1)); })) }); });
    return {
      floor: x => { if (low.length) glowing(x, () => strokes(x, low, rgba('#ffb868', 0.3), 2.4)); },
      front: x => glowing(x, () => {
        for (const [a, b, z, tone] of hot) glow(x, a, b, (13 + 9 * held) * P.f / z, TONES[tone][1], 0.5 + 0.25 * held);
        if (held > 0.02) { x.beginPath(); for (const [a, b, z] of hot) { const r = 7 * P.f / z * held; x.moveTo(a - r, b); x.lineTo(a + r, b); x.moveTo(a, b - r * 1.5); x.lineTo(a, b + r * 1.5); } x.strokeStyle = rgba(white, 0.55 * held); x.lineWidth = 1.2; x.stroke(); }
        // so close that they are out of focus
        for (const [a, b, z, tone, al] of near) { const r = clamp(9 * P.f / z, 8, 90); x.globalAlpha = 0.5 * al * rise(z, 24, 60); x.drawImage(once('soft' + tone, () => softDisc(TONES[tone])), a - r, b - r, 2 * r, 2 * r); x.globalAlpha = 1; }
      })
    };
  }

  // ---- Things. ----
  const brass = mats.metal('#c99a45', { metal: 0.6 }), copper = mats.metal('#c9743a', { metal: 0.5 }), iron = mats.metal('#6d7480', { metal: 0.5 }), oak = mats.paint('#7a4d2b', { spec: 0.22, gloss: 20 }), darkOak = mats.paint('#4c2f1d', { spec: 0.2, gloss: 18 }),
    slate = mats.paint('#4a5260', { spec: 0.35 }), pot = mats.paint('#e4dccb', { spec: 0.7, gloss: 50 }), glassy = mats.glass('#bfe0e6', { alpha: 0.3 }), leather = mats.plastic('#7c2f2a'), cloth2 = mats.matte('#2e5a57'), tea = mats.paint('#8a4a1c'), sheetMat = mats.matte('#ece2c8', { two: true });
  const made = {}, once = (k, f) => made[k] ||= f();
  const gearOut = (r, n) => Array.from({ length: n * 4 }, (_, i) => { const a = i * tau / (n * 4), q = i % 4 < 2 ? r : r * 0.8; return [cos(a) * q, sin(a) * q]; });
  const cogwheel = (r, n, d, m) => [plate(gearOut(r, n), d, m, { bevel: 0 })];
  const centre = (M, z) => move(M, { at: [0, 0, -z / 2] });
  // The inventor uses the same brass inlay on the switch, his instruments and his field books.
  // These plates are baked once. The faces they sit on still take the moving light of the spark.
  const trim = (c, y, h) => fade(c, 0, y, 0, y + h, '#ffedab', '#c8883b', '#75411f', '#ffe398', '#896037');
  function screw(c, x, y, r) {
    disc(c, x, y + r * 0.22, r * 1.18, '#180f13');
    disc(c, x, y, r, trim(c, y - r, r * 2));
    line(c, [[x - r * 0.68, y + r * 0.41], [x + r * 0.68, y - r * 0.41]], '#40251a', r * 0.31);
  }
  function border(c, w, h, a, b, ink, pen) {
    const p = [[a + b, a], [w - a - b, a], [w - a, a + b], [w - a, h - a - b], [w - a - b, h - a], [a + b, h - a], [a, h - a - b], [a, a + b]];
    line(c, [...p, p[0]], ink, pen);
  }
  function switchPlate() {
    return texture(432, 642, (c, w, h) => {
      const gilt = trim(c, 0, h);
      c.fillStyle = fade(c, 0, 60, w, h, '#194069', '#34709a', '#163560', '#0d203e', '#294876');
      c.fillRect(0, 0, w, h);
      border(c, w, h, 11, 34, '#081533', 18);
      border(c, w, h, 12, 34, gilt, 6);
      border(c, w, h, 21, 29, '#dfa561', 1.6);
      // The key fits this dark recess. Its contact tracks continue beyond the bow.
      c.save(); c.translate(216, 198);
      for (let j = 0; j < 72; j++) {
        c.rotate(tau / 72);
        line(c, [[0, 135], [0, j % 3 ? 140 : 150]], '#99ccde', j % 3 ? 1 : 3);
      }
      for (const [s, fill, edge, width] of [[0.225, '#18233a', gilt, 5], [0.21, '#091428', '#6798b8', 2]]) {
        poly(c, BOW.map(([x, z]) => [x * s, -z * s]), fill, edge, width);
      }
      for (const p of TRACKS) line(c, p.map(([x, z]) => [x * 0.19, -z * 0.19]), '#334369', 4);
      poly(c, BOLT.map(([x, z]) => [x * 0.23, -z * 0.23]), '#314565', '#526c86', 2);
      c.restore();
      for (const s of [-1, 1]) {
        c.save(); c.translate(216, 0); c.scale(s, 1);
        for (const [x, y, end] of [[143, 112, 376], [164, 183, 395], [156, 472, 566]]) {
          const path = [[x, y], [x, end - 31], [x - 31, end], [65, end]];
          line(c, path, '#061027', 13); line(c, path, gilt, 7);
          disc(c, x, y, 13, '#071327'); screw(c, x, y, 9);
        }
        disc(c, 83, 365, 45, '#0a1321'); disc(c, 83, 365, 41, gilt);
        disc(c, 83, 365, 34, '#2a1b1c');
        for (let i = 0; i < 4; i++) line(c, [[36, 465 + 16 * i], [87, 465 + 16 * i]], '#091126', 9);
        c.restore();
      }
      c.fillStyle = '#e6c07c'; c.textAlign = 'center'; c.font = 'bold 21px Georgia,serif';
      c.fillText('D  ·  0 1', 216, 44);
      for (let i = 0; i < 5; i++) screw(c, 216 + (i - 2) * 35, 519, 7);
      model.grain.speckle(c, w, h, 2900, 6, [white, black], 0.25, 2);
    });
  }
  const walnut = (c, w, h) => model.grain.wood(['#92462c', '#80402d', '#371a15'], 48, 3)(c, w, h);
  const meterCase = () => texture(816, 384, (c, w, h) => {
    walnut(c, w, h);
    for (const p of [10, 22]) border(c, w, h, p, 18, trim(c, 0, h), p === 10 ? 6 : 2);
    for (const x of [34, w - 34]) for (const y of [34, h - 34]) screw(c, x, y, 10);
    for (const [x, , r] of DIAL) {
      const u = w / 2 + 4 * x;
      disc(c, u, 196, r * 4 + 26, '#281615');
      disc(c, u, 190, r * 4 + 23, trim(c, 40, 300));
      disc(c, u, 190, r * 4 + 16, '#281214');
    }
    for (let j = 0; j < 5; j++) screw(c, 409 + j * 28, 337, 5);
  });
  function folio(col) {
    return texture(140, 190, (c, w, h) => {
      c.fillStyle = fade(c, 0, 0, w, 0, deep(col, 0.7), light(col, 0.15), col, deep(col, 0.4));
      c.fillRect(0, 0, w, h);
      border(c, w, h, 10, 13, trim(c, 0, h), 3);
      border(c, w, h, 16, 10, '#ce9b53', 1.3);
      poly(c, BOW.map(([x, z]) => [70 + x * 0.069, 90 - z * 0.069]), '#192638', '#c49754', 3);
      poly(c, BOLT.map(([x, z]) => [70 + x * 0.1, 90 - z * 0.1]), '#ffdc7c');
      for (let i = 0; i < 5; i++) disc(c, 44 + i * 13, 150, 2.8, '#fed89e');
    });
  }
  // The loose drawings carry the same plan as the floor. Cut each one at the actual paper fold.
  const paperPlan = () => texture(170, 230, (c, w, h) => {
    model.grain.paper('#ebdfba', 7)(c, w, h);
    planOf(c, 25, 24, 0.5, '#d3c9a5', '#304873');
    for (let j = 0; j < 5; j++) line(c, [[16, 176 + j * 8], [135 - j % 3 * 14, 176 + j * 8]], '#705436', 2);
  });

  const TOOLKIT = {
    wrench: () => centre(join(plate([[-5, -34], [5, -34], [6, 30], [-6, 30]], 6, iron, { bevel: 1.2 }), move(plate([[-14, 0], [-6, -10], [6, -10], [14, 0], [12, 20], [5, 20], [5, 7], [-5, 7], [-5, 20], [-12, 20]], 8, iron, { bevel: 1.4, fan: true }), { at: [0, 34, -1] }), move(lathe([[0, 0], [10, 0], [10, 8], [0, 8]], 10, iron, { hard: true }), { at: [0, -38, 7], turn: [-PI / 2, 0, 0] })), 6),
    hammer: () => join(move(lathe([[0, 0], [3.4, 0], [4.4, 14], [3, 60], [0, 60]], 8, oak), { at: [0, -40, 0] }), move(block(34, 13, 13, iron, { bevel: 2.4 }), { at: [0, 17, 0] })),
    driver: () => join(move(lathe([[0, 0], [7, 2], [8, 10], [6.5, 26], [4, 29], [0, 29]], 9, leather), { at: [0, -34, 0] }), move(lathe([[0, 0], [2, 0], [2, 36], [0, 38]], 6, iron), { at: [0, -5, 0] })),
    gear: () => centre(join(...cogwheel(26, 11, 7, brass), move(lathe([[0, 0], [9, 0], [9, 5], [0, 5]], 10, iron, { hard: true }), { at: [0, 0, 0], turn: [-PI / 2, 0, 0] })), 7),
    cog: () => centre(join(...cogwheel(17, 8, 9, copper), move(lathe([[0, 0], [6, 0], [6, 4], [0, 4]], 8, iron, { hard: true }), { at: [0, 0, 0], turn: [-PI / 2, 0, 0] })), 9),
    spool: (n = 12) => move(join(lathe([[0, 0], [17, 0], [17, 4], [9, 4]], n, darkOak, { hard: true }), lathe([[13, 4], [14, 8], [13.4, 12], [14, 16], [13.4, 20], [14, 24], [13, 28]], n, copper), lathe([[9, 28], [17, 28], [17, 32], [0, 32]], n, darkOak, { hard: true })), { at: [0, -16, 0] }),
    cup: (n = 12) => join(lathe([[0, -13], [9, -13], [12, -8.5], [13.4, -3], [14, 11]], n, pot), lathe([[12.6, 11], [11.6, 7], [0, 7]], n, tea), tube(Array.from({ length: 7 }, (_, i) => { const a = -PI / 2 + i * PI / 6; return [13 + cos(a) * 8, sin(a) * 8 - 1, 0]; }), 1.7, 6, pot)),
    flask: (n = 12) => join(lathe([[0, -20], [15, -20], [18, -16], [6, 8], [5, 22], [7, 24]], n, glassy), lathe([[0, -18], [14, -18], [16, -15], [11, -5], [0, -5]], n, mats.glass('#3aa873', { alpha: 0.55, metal: 0.1 }))),
    book: () => centre(block(34, 46, 10, leather, { bevel: 1, sides: { front: { tex: folio('#952d24'), cut: [2, 2] }, right: mats.matte('#e4d8b8'), top: mats.matte('#e4d8b8'), bottom: mats.matte('#e4d8b8') }, y: -23 }), 0),
    tome: () => centre(block(30, 40, 13, cloth2, { bevel: 1, sides: { front: { tex: folio('#214f65'), cut: [2, 2] }, right: mats.matte('#e4d8b8'), top: mats.matte('#e4d8b8'), bottom: mats.matte('#e4d8b8') }, y: -20 }), 0),
    stool: () => join(move(lathe([[0, 0], [30, 0], [32, 3], [32, 6], [29, 8], [0, 8]], 14, oak), { at: [0, 24, 0] }), ...[0, 1, 2].map(i => { const a = i * tau / 3; return tube([[cos(a) * 18, 25, sin(a) * 18], [cos(a) * 30, -34, sin(a) * 30]], 3, 6, darkOak); }), tube(Array.from({ length: 12 }, (_, i) => [cos(i * tau / 12) * 25, -8, sin(i * tau / 12) * 25]), 1.7, 5, iron, { closed: true })),
    bulb: () => join(lathe([[0, -20], [6, -19], [7, -8], [6, -6]], 8, brass), lathe([[6, -6], [12, 4], [13.5, 13], [9, 22], [0, 25]], 12, glassy)),
    crate: () => block(48, 40, 40, oak, { bevel: 1.6, y: -20, sides: Object.fromEntries(['front', 'back', 'left', 'right', 'top'].map(k => [k, { m: oak, d: model.details.panel({ inset: 0.14, v: [0.5] }) }])) }),
    paper: () => { const tex = paperPlan(), V = [[-17, -23, 0], [17, -23, 0], [17, 0, 5], [-17, 0, 5], [17, 23, 0], [-17, 23, 0]]; return { V, F: [{ v: [0, 1, 2, 3], n: norm([0, 0.2, -1]), m: sheetMat, tex, whole: true, cut: [1, 1], uv: [0, 0, 1, 0.5] }, { v: [3, 2, 4, 5], n: norm([0, -0.2, -1]), m: sheetMat, tex, whole: true, cut: [1, 1], uv: [0, 0.5, 1, 1] }] }; }
  };
  const FLAT = { wrench: 3, driver: 7, hammer: 7, gear: 4, cog: 5, book: 5, tome: 7, paper: 1.5, spool: 16, cup: 13, flask: 14, stool: 28, bulb: 12, crate: 20 }; // how high its middle lies when it has come to rest
  // Every loose thing: where it waits, when the storm lifts it, and the ring it is carried round on.
  const KINDS = ['wrench', 'gear', 'paper', 'hammer', 'cup', 'cog', 'paper', 'driver', 'book', 'gear', 'paper', 'spool', 'flask', 'paper', 'stool', 'cog', 'tome', 'paper', 'wrench', 'bulb', 'gear', 'paper', 'crate', 'hammer', 'cog', 'paper', 'driver', 'gear', 'paper', 'stool', 'bulb', 'paper', 'crate', 'paper', 'cog', 'book'];
  const LOOSE = KINDS.map((kind, i) => {
    const r = k => noise(i * 5.7 + k * 2.9 + 60), big = kind === 'stool' || kind === 'crate', q = TABLES[i % 4], ca = cos(q.a), sa = sin(q.a);
    const lx = (r(0) - 0.5) * (q.w - 50), lz = (r(1) - 0.5) * (q.d - 40), p = big ? [q.x + (r(0) < 0.5 ? -1 : 1) * 210 * ca, FLAT[kind] + (kind === 'stool' ? 6 : 0), q.z + 150 * (r(1) < 0.5 ? -1 : 1)] : [q.x + lx * ca + lz * sa, q.h + FLAT[kind], q.z - lx * sa + lz * ca];
    const up = ['cup', 'flask', 'spool', 'stool', 'crate', 'bulb'].includes(kind);
    return { kind, i, p, r0: hypot(p[0], p[2]), a0: atan2(p[2], p[0]), t0: [up ? 0 : PI / 2, r(2) * tau, 0], lift: ACT2 + 23 + 11 * r(3), R: 215 + 255 * r(4), Y: 150 + 560 * r(5), w: 0.36 + 0.2 * r(6), spin: [(r(7) - 0.5) * 2.2, (r(8) - 0.5) * 1.8, (r(9) - 0.5) * 2.2], drop: PULL + 5.4 + 4.6 * r(10), scale: (kind === 'paper' ? 1.25 : 1.3) * (0.9 + 0.3 * r(11)), up };
  });
  // Falling with a few hops: height at time s from height h above where it will lie.
  function fall(h, s, g = 620, e = 0.34) {
    const t1 = sqrt(2 * h / g); if (s < t1) return h - g * s * s / 2;
    let v = g * t1 * e, u = s - t1; for (let i = 0; i < 4; i++) { const d = 2 * v / g; if (u < d) return v * u - g * u * u / 2; u -= d; v *= e; } return 0;
  }
  function whereIs(o, T) {
    const S = storm(T), s = S - o.lift, flying = ease(clamp(s / 6, 0, 1)), carry = s > 0 ? (s < 6 ? s * s / 12 : s - 3) : 0;
    const a = o.a0 + o.w * carry, R = lerp(o.r0, o.R, flying), y = lerp(o.p[1], o.Y, flying) + 16 * flying * sin(S * 0.8 + o.i), rattle = gate(S, o.lift - 3, o.lift - 0.4, o.lift, o.lift + 0.4) * 2.2;
    const at = [cos(a) * R + rattle * sin(S * 47 + o.i), y + rattle * abs(sin(S * 39 + o.i)), sin(a) * R], turn = o.t0.map((v, k) => v + o.spin[k] * carry);
    if (T > o.drop) {
      const u = T - o.drop, ground = TABLES.slice(0, 2).some(q => { const dx = at[0] - q.x, dz = at[2] - q.z; return abs(dx * cos(q.a) - dz * sin(q.a)) < q.w / 2 && abs(dx * sin(q.a) + dz * cos(q.a)) < q.d / 2; }) && o.kind !== 'stool' && o.kind !== 'crate' ? 88 : 0;
      const rest = ground + (o.up && o.kind !== 'crate' && o.kind !== 'stool' ? FLAT[o.kind] * 0.8 : FLAT[o.kind]) * o.scale, h = max(1, at[1] - rest), slow = o.kind === 'paper';
      const down = slow ? h * (1 - ease(clamp(u / (h / 150), 0, 1))) : fall(h, u), done = slow ? ease(clamp(u / (h / 150), 0, 1)) : ease(clamp(u / (sqrt(2 * h / 620) + 0.45), 0, 1));
      const flat = turn.map((v, k) => k === 1 ? v + 0.5 : (k === 0 ? PI / 2 : 0) + tau * Math.round((v - (k === 0 ? PI / 2 : 0)) / tau));
      if (slow) { at[0] += 30 * sin(u * 2.4 + o.i) * (1 - done); at[2] += 24 * cos(u * 2 + o.i) * (1 - done); }
      at[1] = rest + down; return { at, turn: turn.map((v, k) => lerp(v, flat[k], done)), scale: o.scale };
    }
    return { at, turn, scale: o.scale };
  }
  // The joints of a table top the camera skims over: their width follows the face's size on screen, which has no end near the lens.
  const joints = (d => LITE ? (c, pt, o) => d(c, pt, { ...o, px: min(o.px, 420) }) : d)(model.details.panel({ inset: 0, v: [0.25, 0.5, 0.75], a: 0.4 }));
  const tableMesh = (w, d, h) => join(move(block(w, 9, d, oak, { bevel: 2, sides: { top: { m: oak, d: joints } } }), { at: [0, h - 9, 0] }), move(block(w - 26, 14, d - 22, darkOak, { bevel: 1 }), { at: [0, h - 23, 0] }), ...[-1, 1].flatMap(x => [-1, 1].map(z => move(lathe([[5, 0], [7, 6], [5, 20], [8, 40], [6, 56], [8, 66], [8, h - 22]], 8, darkOak), { at: [x * (w / 2 - 15), 0, z * (d / 2 - 14)] }))));

  // The cradle and the spine, in the bay robot's own measures, so the last frame can lie exactly over the drawing.
  const fromBay = pts => pts.map(([x, y]) => [(x - 200) * RS, RY(y)]);
  const cradleMesh = () => { const st = mats.metal('#6a7278', { metal: 0.35, spec: 0.7 }), post = [[150, 152], [162, 152], [162, 520], [150, 520]]; return join(...[post, post.map(([x, y]) => [400 - x, y])].map(p => move(plate(fromBay(p), 18, st, { bevel: 2 }), { at: [0, 0, -9] })), ...[[162, 192], [208, 238]].map(([a, b]) => move(plate(fromBay([[a, 146], [b, 146], [b, 156], [a, 156]]), 14, st, { bevel: 1.5 }), { at: [0, 0, -7] })),
    move(plate(fromBay([[140, 518], [260, 518], [266, 536], [134, 536]]), 60, st, { bevel: 3 }), { at: [0, 0, -30] }), ...[150, 178, 206, 234].map(x => move(plate(fromBay([[x, 522], [x + 14, 522], [x + 6, 532], [x - 8, 532]]), 3, mats.metal('#e8b33a'), { bevel: 0.6 }), { at: [0, 0, -32.4] }))); };
  const BONE = () => join(move(block(18 * RS, 12 * RS, 17, 'bone', { bevel: 2.6, sides: { front: { m: 'bone', d: model.details.panel({ inset: 0, v: [0.5], a: 0.5 }) } } }), { at: [0, -6 * RS, 0] }), move(plate([[-3, -4], [3, -4], [2, 5], [-2, 5]], 9, 'bone', { bevel: 0.8 }), { at: [0, 0, 8] }));
  const pedestal = () => join(lathe([[0, 0], [160, 0], [160, 16], [138, 20]], 8, slate, { hard: true, from: PI / 8, to: PI / 8 + tau }), lathe([[138, 18], [138, STEP - 3], [134, STEP], [0, STEP]], 8, slate, { hard: true, from: PI / 8, to: PI / 8 + tau }), over(lathe([[139.5, 24], [139.5, 31]], 8, brass, { hard: true, from: PI / 8, to: PI / 8 + tau })));
  const over = (M, b = 3) => model.over(M, b);
  // Inset plate on the front facet of the octagonal step. It catches the bulb's light.
  function sill(c, P, T) {
    if (P.pos[2] >= -130 || P.pos[1] > 530) return;
    const at = (x, y) => [x, y, -129.2];
    const w = rise(T, LIT + 0.1, LIT + 2);
    const left = P.proj(at(-52, 24)), right = P.proj(at(52, 24));
    if (!left || !right) return;
    c.save();
    c.globalAlpha *= rise(-P.pos[2], 135, 290) * (1 - rise(P.pos[1], 280, 495));
    space.face(c, P, [[-48, 21], [48, 21], [53, 26], [53, 32], [48, 37], [-48, 37], [-53, 32], [-53, 26]].map(p => at(...p)),
      fade(c, left[0], left[1], right[0], right[1], '#64442a', '#f1c07b', '#7b4a26', kit.mix('#a57542', '#ffdd8b', w)), '#271824', 1);
    space.face(c, P, [at(-44, 23), at(44, 23), at(44, 35), at(-44, 35)], '#1b2231');
    for (const s of [-1, 1]) {
      const p = P.proj(at(s * 48, 29));
      if (p) screw(c, p[0], p[1], 2.3 * P.f / p[2]);
      for (let j = 0; j < 5; j++) space.seg(c, P, at(s * (10 + 6 * j), 26), at(s * (14 + 6 * j), 32), '#dea458', max(1, 2 * P.f / left[2]));
    }
    space.face(c, P, BOLT.map(([x, z]) => at(x * 0.017, 27 + z * 0.017)), '#ffcf67');
    c.restore();
  }
  // Its light: how hot each bone is, from the lowest up.
  function backbone(c, P, B, L, T, cool = 0) {
    const M = once('bone', BONE), rod = once('rod', () => move(lathe([[0, 0], [2.4, 0], [2.4, 212 * RS], [0, 212 * RS]], 8, mats.plastic('#2c3135')), { at: [0, RY(292), 0] })), items = [];
    items.push(...faces(c, P, rod, {}, L, { beams: B }));
    VERT.forEach((y, j) => { const h = heatOf(T, j) * (1 - cool); items.push(...faces(c, P, M, { at: [0, y, 0] }, L, { beams: B, look: { bone: mat(h > 0 ? kit.mix('#c2c7c9', '#f0a93a', h * 0.9) : '#c2c7c9', { spec: 1.2, gloss: 40, metal: 0.5 * (1 - 0.6 * h), rim: 0.3, emit: 0.34 * h }) } })); });
    paintAll(items);
    const any = heatOf(T, 0) * (1 - cool);
    if (any > 0) glowing(c, () => {
      VERT.forEach((y, j) => {
        const h = heatOf(T, j) * (1 - cool), p = P.proj([0, y, -9]), g = P.proj([0, y + 8.25 * RS, -4]); if (h <= 0 || !p || !g) return;
        const k = P.f / p[2], beat = 0.86 + 0.14 * sin(T * 2.2 - j * 0.5);
        glow(c, p[0], p[1], 58 * k, gold, 0.3 * h * beat); glow(c, p[0], p[1], 15 * k, '#ffe2a0', 0.4 * h * beat);
        c.fillStyle = rgba('#fff6dc', 0.95 * h); c.fillRect(g[0] - 6 * k, g[1] - 1.6 * k, 12 * k, 3.2 * k); // light between the bones
      });
    });
  }
  const paintAll = items => { items.sort((a, b) => b.d - a.d); for (const i of items) i.draw(); };

  // ---- The coil pillars. A coil is round, so it is drawn as bands and turns facing the camera, lit across its width. ----
  const ARC7 = [-1.5, -1.05, -0.55, 0, 0.55, 1.05, 1.5];
  const plinth = (n = 16) => join(lathe([[0, 0], [80, 0], [80, 40], [72, 46]], 8, slate, { hard: true, from: PI / 8, to: PI / 8 + tau }), model.lathe([[70, 44], [74, 52], [74, 62], [66, 70], [0, 70]], n, brass)); // the camera passes within a hand of one: fewer sides would let it through
  const crownRing = (n = 22, m = 10) => join(lathe([[52, -48], [56, -44], [56, -34], [30, -26], [26, -14]], n > 16 ? 14 : 9, brass), lathe(Array.from({ length: m + 1 }, (_, i) => { const a = -PI / 2 + i * tau / m * 0.999; return [74 + cos(a) * 24, sin(a) * 24]; }), n, mats.metal('#b9c0ca', { metal: 0.65 })), lathe([[24, 10], [10, 22], [8, 38], [0, 38]], n > 16 ? 10 : 7, brass), move(ball(13, brass, n > 16 ? 12 : 8, n > 16 ? 7 : 5), { at: [0, 46, 0] }));
  function band(c, P, B, x, z, r, y0, y1, m, lean, glowIn = 0) {
    const ca = atan2(P.pos[2] - z, P.pos[0] - x), pt = (a, y) => [x + r * cos(ca + a) + lean * y, y, z + r * sin(ca + a)], bot = ARC7.map(a => P.proj(pt(a, y0))), top = ARC7.map(a => P.proj(pt(a, y1)));
    if (bot.some(p => !p) || top.some(p => !p)) return;
    const l = [(bot[0][0] + top[0][0]) / 2, (bot[0][1] + top[0][1]) / 2], e = [(bot[6][0] + top[6][0]) / 2, (bot[6][1] + top[6][1]) / 2], ex = e[0] - l[0], ey = e[1] - l[1], ll = ex * ex + ey * ey || 1, g = c.createLinearGradient(l[0], l[1], e[0], e[1]);
    ARC7.forEach((a, i) => { const k = shine(m, [cos(ca + a), 0, sin(ca + a)], pt(a, (y0 + y1) / 2), B), q = [(bot[i][0] + top[i][0]) / 2, (bot[i][1] + top[i][1]) / 2]; g.addColorStop(clamp(((q[0] - l[0]) * ex + (q[1] - l[1]) * ey) / ll, 0, 1), css([min(1, k[0] + glowIn * 0.1), min(1, k[1] + glowIn * 0.22), min(1, k[2] + glowIn * 0.5)])); });
    c.beginPath(); bot.forEach(p => c.lineTo(p[0], p[1])); top.slice().reverse().forEach(p => c.lineTo(p[0], p[1])); c.closePath(); c.fillStyle = g; c.fill(); c.strokeStyle = g; c.lineWidth = 1; c.stroke();
  }
  const VX = new Float64Array(7), VY = new Float64Array(7), VZ = new Float64Array(7);
  function turns(c, P, x, z, r, ys, col, w, lean) {
    // up a pillar a point's place before the camera changes in a straight line, so each of the seven is worked out once
    const ca = atan2(P.pos[2] - z, P.pos[0] - x), f = P.f, o = P.view([0, 0, 0]), [ux, uy, uz] = sub(P.view([lean, 1, 0]), o); let any = false; c.beginPath();
    for (let i = 0; i < 7; i++) { const v = P.view([x + r * cos(ca + ARC7[i]), 0, z + r * sin(ca + ARC7[i])]); VX[i] = v[0]; VY[i] = v[1]; VZ[i] = v[2]; }
    for (const y of ys) { let on = false; for (let i = 0; i < 7; i++) { const d = VZ[i] + uz * y; if (d <= P.near) { on = false; continue; } const sx = f * (VX[i] + ux * y) / d, sy = -f * (VY[i] + uy * y) / d; on ? c.lineTo(sx, sy) : c.moveTo(sx, sy); on = any = true; } }
    if (any) { c.strokeStyle = col; c.lineWidth = w; c.stroke(); }
  }
  const FINE = Array.from({ length: 58 }, (_, i) => 156 + i * 7.5), brightTurns = FINE.map(y => y + 3), THICK = Array.from({ length: 6 }, (_, i) => 84 + i * 12);
  // Project both edges of the brass clamps. Looking up the shaft, the near and far
  // edges need quite different thicknesses. Use the same seven generators as the coil.
  const collars = [151, 261, 374, 487, 586];
  function windings(c, P, x, z, k, lean, power) {
    const ca = atan2(P.pos[2] - z, P.pos[0] - x);
    const rim = ARC7.map(a => [x + 49 * cos(ca + a), z + 49 * sin(ca + a)]);
    const detail = rise(k, 0.32, 0.91);
    for (const h of collars) {
      const edge = y => rim.map(([u, v]) => P.proj([u + lean * y, y, v]));
      const hi = edge(h + 8), lo = edge(h - 8);
      if (!hi.every(Boolean) || !lo.every(Boolean)) continue;
      const [a, b] = hi[0], [e, f] = hi[6];
      const plate = fade(c, a, b, e, f, '#462025', '#b76a36', '#ffe2a1', '#9c5321', '#623427', '#ecb964', '#392029');
      poly(c, [...hi, ...lo.slice().reverse()], plate, '#321719', min(1, k));
      const across = t => hi.map(([u, v], i) => [lerp(u, lo[i][0], t), lerp(v, lo[i][1], t)]);
      poly(c, [...across(0.24), ...across(0.76).reverse()], '#152433');
      if (detail > 0) {
        line(c, hi, rgba('#ffebb4', 0.78 * detail), min(1.7, k));
        line(c, across(0.5), rgba('#86dffc', (0.21 + 0.66 * power) * detail), min(3, k * 1.2));
      }
    }
  }
  function skylight(c, P) {
    const at = (q, r) => [cos(q) * r, 1417, sin(q) * r];
    for (let i = 0; i < 16; i++) {
      const q = tau * i / 16, n = tau / 16;
      space.face(c, P, [at(q, 0), at(q, 263), at(q + n, 263)], i % 2 ? '#426b9f' : '#21416c', '#14213a', 3);
      space.face(c, P, [at(q + n * 0.07, 220), at(q + n * 0.5, 95), at(q + n * 0.93, 220)], i % 2 ? '#83c4df' : '#68a3ce');
    }
    space.face(c, P, BOW.map(([x, z]) => [x * 0.17, 1415, z * 0.17]), '#153055', '#e3b76e', 3);
    space.face(c, P, BOLT.map(([x, z]) => [x * 0.21, 1414, -z * 0.21]), '#f8dc88');
  }
  function pillar(c, P, B, L, i, T, power, lean) {
    const [x, z] = BOW[i], d = hypot(P.pos[0] - x, (P.pos[1] - 400) * (P.pos[1] > 800 ? 1 : 0), P.pos[2] - z), k = P.f / max(60, d), S = storm(T);
    const seam = d > 520 ? 0 : 1.1; // the hairlines between far faces don't show
    draw(c, P, d < 520 ? once('plinth', () => plinth()) : once('plinthFar', () => plinth(9)), { at: [x, 0, z] }, L, { beams: B, seam });
    for (let j = 0; j < 5; j++) band(c, P, B, x, z, 48, 70 + j * 104, 71 + (j + 1) * 104, j ? copper : iron, lean, power * (0.35 + 0.13 * j));
    if (k > 0.35) { turns(c, P, x, z, 48.6, FINE, 'rgba(20,6,0,.55)', max(0.7, 2.4 * k), lean); turns(c, P, x, z, 48.8, brightTurns, 'rgba(255,220,180,.32)', max(0.5, 1.4 * k), lean); }
    for (const y of THICK) band(c, P, B, x, z, 63, y - 4.4, y + 4.4, copper, lean, power * 0.5);
    if (power > 0) glowing(c, () => { // light climbs the winding, slowly
      const lit = [[], [], []]; for (const y of FINE) { const u = kit.canvas.frac(y / 250 - S * 0.45 + i * 0.37), v = u < 0.5 ? sin(u * tau) : 0; if (v > 0.25) lit[min(2, floor((v - 0.25) * 4))].push(y); }
      lit.forEach((ys, j) => { if (ys.length) { turns(c, P, x, z, 49, ys, rgba(blue, (0.14 + 0.13 * j) * power), 7 * k, lean); turns(c, P, x, z, 49, ys, rgba(ice, (0.2 + 0.25 * j) * power), max(0.7, 1.9 * k), lean); } });
    });
    windings(c, P, x, z, k, lean, power);
    draw(c, P, d < 460 ? once('crown', () => crownRing()) : once('crownFar', () => crownRing(14, 7)), { at: [x + lean * TOP, TOP, z], turn: [0, 0, -lean] }, L, { beams: B, seam });
    if (power > 0) corona(c, P, x + lean * TOP, z, i, S, power);
  }
  // Violet brushes that stand off a charged crown and feel for something to reach.
  function corona(c, P, x, z, i, S, a) {
    const o = P.proj([x, TOP, z]); if (!o || o[2] < 60) return; const k = P.f / o[2];
    glowing(c, () => {
      glow(c, o[0], o[1], 210 * k, violet, 0.34 * a); glow(c, o[0], o[1], 120 * k, blue, 0.4 * a);
      for (let j = 0; j < 9; j++) {
        const len = 0.45 + 0.4 * dice(i * 31 + j), at = S / len + dice(i * 31 + j + 7), n = floor(at), age = at - n, r = i * 211 + j * 37 + n * 11, an = dice(r) * tau, e = (dice(r + 1) - 0.35) * 1.5, l = (50 + 120 * dice(r + 2)) * rise(age, 0, 0.3), pts = [];
        let p = [x + cos(an) * 92, TOP + 22 * sin(e), z + sin(an) * 92]; pts.push(p);
        for (let m = 1; m < 7; m++) { p = [p[0] + cos(an) * cos(e) * l / 6 + (dice(r + m * 3) - 0.5) * 20, p[1] + sin(e) * l / 6 + (dice(r + m * 3 + 1) - 0.5) * 20, p[2] + sin(an) * cos(e) * l / 6 + (dice(r + m * 3 + 2) - 0.5) * 20]; pts.push(p); }
        const q = pts.map(v => P.proj(v)).filter(Boolean); if (q.length > 3) channel(c, q, max(0.5, 0.9 * k), a * 0.8 * (1 - rise(age, 0.5, 1)), '#a58cff');
      }
    });
  }

  // ---- The room. ----
  function brickwork(c, w, h, seed, y1) {
    c.fillStyle = '#3a2620'; c.fillRect(0, 0, w, y1);
    const bh = 15, bw = 38;
    for (let j = 0; j * bh < y1; j++) for (let i = -1; i * bw < w; i++) { const k = noise(i * 7 + j * 13 + seed), x = i * bw + (j % 2) * bw / 2, col = k > 0.5 ? light('#9a5c46', (k - 0.5) * 0.35) : deep('#9a5c46', (0.5 - k) * 0.6); c.fillStyle = fade(c, 0, j * bh, 0, j * bh + bh, light(col, 0.1), col, deep(col, 0.2)); c.fillRect(x + 1, j * bh + 1, bw - 2, bh - 2); }
    for (let i = 0; i < 9; i++) { const x = noise(i + seed) * w, l = y1 * (0.3 + 0.6 * noise(i + seed + 2)); c.fillStyle = fade(c, 0, 0, 0, l, 'rgba(10,6,8,.5)', 'rgba(10,6,8,0)'); c.fillRect(x, 0, 14 + 40 * noise(i + seed + 4), l); }
  }
  function panelling(c, w, h, y0) {
    c.fillStyle = fade(c, 0, y0, 0, h, '#6e4628', '#5a3820', '#3c2414'); c.fillRect(0, y0, w, h - y0);
    for (let j = 0; j < 370; j++) {
      const x = w * dice(j), y = y0 + dice(j + 411) * (h - y0);
      line(c, [[x, y], [x + 0.8, y + 21], [x, y + 96]], j % 2 ? 'rgba(25,7,5,.17)' : 'rgba(236,143,72,.18)', 0.8);
    }
    c.fillStyle = '#8a5c36'; c.fillRect(0, y0, w, 7); c.fillStyle = 'rgba(0,0,0,.5)'; c.fillRect(0, y0 + 7, w, 3);
    for (let i = 0; i < 8; i++) { const x = i * w / 8 + 8, ww = w / 8 - 16; c.strokeStyle = 'rgba(0,0,0,.55)'; c.lineWidth = 2.4; c.strokeRect(x, y0 + 20, ww, h - y0 - 40); c.strokeStyle = 'rgba(255,220,170,.25)'; c.lineWidth = 1.2; c.strokeRect(x + 2.4, y0 + 22.4, ww, h - y0 - 40); }
  }
  function shelves(c, x, y, w, n, seed) {
    const gap = 62;
    c.fillStyle = 'rgba(12,8,10,.72)'; c.fillRect(x, y, w, n * gap);
    for (let j = 0; j < n; j++) {
      const base = y + (j + 1) * gap - 8; let q = x + 8, i = 0;
      while (q < x + w - 24) {
        const k = noise(seed + j * 17 + i * 3), s = noise(seed + j * 17 + i * 3 + 1), hue = ['#3f8f86', '#b5642e', '#7a3f8c', '#c9a13c', '#4b78a8', '#8c2f33'][floor(s * 6)];
        if (k < 0.4) { const n2 = 2 + floor(s * 4); for (let m = 0; m < n2 && q < x + w - 16; m++) { const bw = 8 + 6 * noise(seed + i + m * 5), bh = 30 + 16 * noise(seed + i * 2 + m), col = ['#7c2f2a', '#2e5a57', '#8a6a34', '#34405e', '#5a3a5e'][floor(noise(seed + i + m) * 5)]; c.fillStyle = fade(c, q, 0, q + bw, 0, light(col, 0.2), col, deep(col, 0.35)); c.fillRect(q, base - bh, bw, bh); c.fillStyle = 'rgba(255,215,130,.55)'; c.fillRect(q + 1, base - bh + 7, bw - 2, 2); c.fillRect(q + 1, base - 9, bw - 2, 2); q += bw + 1; } }
        else if (k < 0.8) { const r = 9 + 6 * s, hh = 26 + 18 * s; c.fillStyle = rgba(hue, 0.75); c.beginPath(); c.roundRect ? c.roundRect(q, base - hh * 0.62, 2 * r, hh * 0.62, 4) : c.rect(q, base - hh * 0.62, 2 * r, hh * 0.62); c.fill(); c.strokeStyle = 'rgba(210,235,240,.6)'; c.lineWidth = 1.3; c.strokeRect(q, base - hh, 2 * r, hh); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(q + 3, base - hh + 4, 2.4, hh - 9); c.fillStyle = '#b98a4e'; c.fillRect(q + r - 5, base - hh - 5, 10, 6); q += 2 * r + 6; }
        else { c.fillStyle = fade(c, 0, base - 30, 0, base, '#caa05a', '#8a6230', '#4c3214'); c.beginPath(); c.arc(q + 13, base - 13, 13, 0, tau); c.fill(); c.fillStyle = '#efe6cf'; c.beginPath(); c.arc(q + 13, base - 13, 9, 0, tau); c.fill(); line(c, [[q + 13, base - 13], [q + 18, base - 18]], '#2a1c14', 1.6); q += 32; }
        i++;
      }
      c.fillStyle = '#7a4d2b'; c.fillRect(x, base, w, 8); c.fillStyle = 'rgba(255,220,170,.35)'; c.fillRect(x, base, w, 1.6);
    }
    c.strokeStyle = '#4c2f1d'; c.lineWidth = 9; c.strokeRect(x, y, w, n * gap);
  }
  // A drawing pinned to the wall: the key's own octagon with its bolt, as the inventor's plan.
  function planOf(c, x, y, s, paper = '#1f4a78', ink = '#cfe4ff') {
    c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = paper; c.fillRect(-16, -20, 272, 300); c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 1; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(-16 + i * 32, -20); c.lineTo(-16 + i * 32, 280); c.moveTo(-16, -20 + i * 36); c.lineTo(256, -20 + i * 36); c.stroke(); }
    const p2 = (pts, close, w) => { c.beginPath(); pts.forEach(p => c.lineTo(...p)); if (close) c.closePath(); c.strokeStyle = ink; c.lineWidth = w; c.stroke(); };
    p2([[64, 10], [176, 10], [230, 64], [230, 196], [176, 250], [64, 250], [10, 196], [10, 64]], 1, 4); p2([[140, 40], [82, 122], [114, 122], [92, 176], [164, 96], [130, 96], [158, 40]], 1, 3); for (const l of [[[44, 70], [60, 70], [72, 82], [72, 118]], [[196, 64], [196, 96], [184, 108]], [[200, 128], [200, 160], [188, 172]], [[46, 140], [66, 140], [78, 152]]]) p2(l, 0, 2.4);
    c.restore();
  }
  // Leaded fanlights in the walls. Their blue and amber panes also show up in the glass on the bench.
  function fanlight(c, x, y, r) {
    c.save(); c.translate(x, y); c.scale(r / 100, r / 100);
    disc(c, 0, 3, 110, '#22161c'); disc(c, 0, 0, 106, trim(c, -100, 200));
    disc(c, 0, 0, 98, '#0e1729');
    for (let j = 0; j < 8; j++) {
      c.rotate(PI / 4);
      const pane = fade(c, 0, -90, 0, -22, '#14396d', '#449ed3', '#c1ffff');
      poly(c, [[-21, -87], [21, -87], [24, -68], [0, -27], [-24, -68]], pane, '#151928', 3);
      poly(c, [[0, -89], [12, -68], [0, -45], [-12, -68]], '#aad8ec', '#304558', 2);
      poly(c, [[13, -32], [0, -23], [0, -15], [19, -16], [25, -25]], '#e5a357');
      for (const a of [0.07, 0.21, 0.35, 0.49, 0.63]) disc(c, sin(a) * 94, -cos(a) * 94, 1.5, '#fbc369');
    }
    poly(c, BOLT.map(([u, v]) => [u * 0.052, -v * 0.052]), '#ffd385');
    c.restore();
  }
  function benchWall(c) {
    // The desk sits below the shelves. Keep a quiet patch behind the plasma ball and the arc.
    for (const [x, y, r] of [[34, 553, 24], [169, 549, 43], [412, 554, 49]]) fanlight(c, x, y, r);
    for (const x of [64, 144, 306, 468, 545]) {
      c.fillStyle = fade(c, x, 0, x + 10, 0, '#2c1310', '#97532c', '#ffd58e', '#8e4629', '#492114');
      c.fillRect(x, 481, 10, 269);
      for (let j = 0; j < 4; j++) {
        const y = 507 + 65 * j;
        c.fillStyle = trim(c, y, 8); c.fillRect(x - 2, y, 14, 8);
        screw(c, x + 5, y + 4, 2.7);
      }
    }
    for (const [x, y, ang] of [[289, 532, 0.095], [505, 558, -0.12]]) {
      c.save(); c.translate(x, y); c.rotate(ang);
      c.fillStyle = 'rgba(20,10,6,.55)'; c.fillRect(-28, -15, 65, 87);
      c.fillStyle = fade(c, -34, 0, 30, 68, '#deba77', '#c99449', '#fae1a5'); c.fillRect(-32, -18, 64, 86);
      planOf(c, -24, -10, 0.19, '#debb78', '#523229');
      for (let j = 0; j < 6; j++) line(c, [[-26, 47 + j * 3], [22 - j * 4, 47 + j * 3]], '#7f492b', 0.9);
      screw(c, 0, -14, 2.5); c.restore();
    }
  }
  // Fit the blue skylight between the eight existing iron ribs, high over the coils.
  function roofGlass(c, P, a, b, i) {
    const at = (u, v) => [lerp(a[0], b[0], u) * v, 1486 - 337.5 * v, lerp(a[1], b[1], u) * v];
    const pane = (u, v, s, t, col) => space.face(c, P, [at(u, v), at(s, v), at(s, t), at(u, t)], col, '#0d111f', 1.6);
    pane(0.04, 0.21, 0.96, 0.78, '#13294d');
    for (let n = 0; n < 4; n++) {
      const u = 0.06 + 0.22 * n;
      pane(u, 0.22, u + 0.215, 0.34, n === 1 || n === 2 ? '#bb945e' : '#6684a3');
      pane(u, 0.36, u + 0.215, 0.57, ['#355e93', '#4675a4', '#2c5083'][(i + n) % 3]);
      pane(u, 0.59, u + 0.215, 0.77, '#223f65');
    }
    for (const v of [0.2, 0.35, 0.78]) space.seg(c, P, at(0, v), at(1, v), '#a37843', 2);
  }
  function wallArt(k) {
    return texture(620, 750, (c, w, h) => {
      const y1 = 480; brickwork(c, w, h, k * 31, y1); panelling(c, w, h, y1);
      const pipe = (pts, r, col = '#a8763a') => { line(c, pts, deep(col, 0.6), r * 2 + 3); line(c, pts, col, r * 2); line(c, pts.map(([x, y]) => [x - r * 0.35, y - r * 0.35]), light(col, 0.45), r * 0.55); for (const [x, y] of pts) disc(c, x, y, r * 1.5, deep(col, 0.15)); };
      const dial = (x, y, r, a) => { disc(c, x, y, r + 6, '#5c4320'); disc(c, x, y, r + 4, '#c99a45'); disc(c, x, y, r, '#efe6cf'); for (let i = 0; i <= 10; i++) { const q = PI * 0.8 + i * PI * 0.14; line(c, [[x + cos(q) * r * 0.75, y + sin(q) * r * 0.75], [x + cos(q) * r * 0.92, y + sin(q) * r * 0.92]], '#2a1c14', i % 5 ? 1 : 2); } line(c, [[x, y], [x + cos(a) * r * 0.7, y + sin(a) * r * 0.7]], '#9a2418', 2.2); };
      if (k === 0) { planOf(c, 16, 200, 0.26); planOf(c, 540, 200, 0.26, '#d9cba4', '#4a3520'); }
      if (k === 1 || k === 5) shelves(c, 60, 150, 500, 5, k * 50);
      if (k === 2 || k === 6) { c.fillStyle = '#1b1c24'; c.beginPath(); c.arc(310, 250, 150, PI, 0); c.lineTo(460, y1 + 20); c.lineTo(160, y1 + 20); c.fill(); for (let i = 0; i < 6; i++) { c.fillStyle = fade(c, 170 + i * 48, 0, 214 + i * 48, 0, '#7a4d2b', '#5c3820', '#3c2414'); const t = 250 - sqrt(max(0, 144 * 144 - (i * 48 - 120) ** 2)); c.fillRect(168 + i * 48, t, 44, y1 + 20 - t); } for (const y of [240, 400]) { c.fillStyle = '#23262e'; c.fillRect(164, y, 292, 16); for (let i = 0; i < 6; i++) disc(c, 188 + i * 49, y + 8, 4.5, '#8a909c'); } pipe([[60, 0], [60, 420], [120, 460]], 9); pipe([[560, 0], [560, h]], 9); }
      if (k === 3 || k === 7) { pipe([[0, 120], [180, 120], [180, 300], [90, 300], [90, h]], 10); pipe([[w, 150], [440, 150], [440, 360], [540, 360], [540, h]], 10, '#b5642e'); dial(310, 210, 74, 2.6); dial(230, 370, 40, 3.4); dial(390, 370, 40, 5.2); }
      if (k === 4) { shelves(c, 330, 120, 260, 4, 90); shelves(c, 30, 250, 170, 3, 140); pipe([[258, 0], [258, 600]], 7, '#b5642e'); pipe([[276, 0], [276, 600]], 7); }
      if (k === 4) benchWall(c);
      if (k === 3) fanlight(c, 206, 551, 54);
      if (!k) for (const x of [51, 569]) {
        for (const y of [123, 368, 604]) fanlight(c, x, y, 43);
        for (const y of [123, 368, 604]) glow(c, x, y, 123, '#438bee', 0.45);
      }
      if (k === 1 || k === 5) for (const x of [121, 310, 499]) {
        glow(c, x, 160, 159, '#ff8c34', 0.54);
        c.fillStyle = trim(c, 128, 19); c.fillRect(x - 33, 128, 66, 19);
        c.fillStyle = '#fff4ad'; c.fillRect(x - 28, 147, 56, 4);
      }
      model.grain.speckle(c, w, h, 1600, k, ['#0e0710', '#ffe6ae'], 0.23, 2.7);
      c.fillStyle = fade(c, 0, 0, 0, 180, 'rgba(4,4,10,.8)', 'rgba(4,4,10,0)'); c.fillRect(0, 0, w, 180);
    });
  }
  const paleWall = mats.matte('#ffffff', { rim: 0, two: true }), plainWall = mats.matte('#5e3f30', { rim: 0 }), slabFloor = mats.paint('#5b5a66', { spec: 0.5, gloss: 26, rim: 0.05 }), ceil = mats.matte('#34343f');
  // A picture on a flat wall, lit by the lamps. q: its corners bottom left, bottom right, top right, top left.
  const hung = (c, P, q, pic, L, nu, nv) => model.sheet(c, P, (u, v) => between(between(q[3], q[2], u), between(q[0], q[1], u), v), pic, { nu, nv, L, m: paleWall });
  // The light set's way with the walls. Each is a picture without its light, cell by cell; then the light of all of them goes
  // on in one go, from a plane a quarter of the size. (Lit one by one, each wall was a whole canvas laid over another.)
  function hang(c, P, q, pic, n = 9) { // q: bottom left, bottom right, top right, top left
    const S = [], row = n + 1, W = pic.width / n, H = pic.height / n, { x0, y0, x1, y1 } = VIEW;
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) S.push(P.proj(between(between(q[3], q[2], i / n), between(q[0], q[1], i / n), j / n)));
    space.face(c, P, q, '#5e3f30');
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const k = j * row + i, o = [S[k], S[k + 1], S[k + row + 1], S[k + row]], [a, b, d, e] = o; if (!a || !b || !d || !e) continue;
      if (max(a[0], b[0], d[0], e[0]) < x0 || min(a[0], b[0], d[0], e[0]) > x1 || max(a[1], b[1], d[1], e[1]) < y0 || min(a[1], b[1], d[1], e[1]) > y1) continue;
      model.sew(c, o, pic, i * W, j * H, W, H);
    }
  }
  let plane = null;
  function lay(c, P, B, list, n = 6) {
    const Z = 4, w = Math.ceil(c.canvas.width / Z), h = Math.ceil(c.canvas.height / Z), T = c.getTransform(); plane ||= document.createElement('canvas');
    if (plane.width !== w || plane.height !== h) { plane.width = w; plane.height = h; }
    const g = plane.getContext('2d'), seam = 1.6 * Z / T.a; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); g.lineJoin = 'round'; g.setTransform(T.a / Z, 0, 0, T.d / Z, T.e / Z, T.f / Z);
    for (const q of list) {
      const N = norm(cross(sub(q[3], q[0]), sub(q[1], q[0]))), V = [], K = [], row = n + 1;
      for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const p = between(between(q[0], q[1], i / n), between(q[3], q[2], i / n), j / n); V.push(P.view(p)); K.push(shine(paleWall, N, p, B)); }
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
        const id = [j * row + i, j * row + i + 1, (j + 1) * row + i + 1, (j + 1) * row + i], v = id.map(k => V[k]); if (v.every(p => p[2] <= P.near)) continue;
        let s = v, k = id.map(e => K[e]); if (v.some(p => p[2] <= P.near)) [s, k] = model.clipLit(v, k, P.near); if (s.length < 3) continue;
        s = s.map(P.screen); if (s.every(p => p[0] < VIEW.x0) || s.every(p => p[0] > VIEW.x1) || s.every(p => p[1] < VIEW.y0) || s.every(p => p[1] > VIEW.y1)) continue;
        fillLit(g, s, k, 1, seam);
      }
    }
    for (const q of list) {
      const s = space.clipNear(q.map(P.view), P.near).map(P.screen); if (s.length < 3) continue;
      c.save(); c.beginPath(); for (const p of s) c.lineTo(p[0], p[1]); c.closePath(); c.clip();
      c.globalCompositeOperation = 'multiply'; c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(plane, 0, 0, w * Z, h * Z); c.restore();
    }
  }
  function walls(c, P, B, X, Y) {
    const lit = [], piers = [];
    for (let k = 0; k < 8; k++) {
      if (P.pos[0] * sin(k * PI / 4) + P.pos[2] * cos(k * PI / 4) > WALL - 20) continue; // the last shot can back out through a wall
      const a = corner(k - 1), b = corner(k), wc = [[...a], [...b]].map(([x, z]) => [x, 0, z]), q = [wc[0], wc[1], [b[0], HIGH, b[1]], [a[0], HIGH, a[1]]]; let seen = false;
      for (let i = 0; i <= 4 && !seen; i++) for (let j = 0; j <= 4; j++) { const v = P.view(between(between(q[0], q[1], i / 4), between(q[3], q[2], i / 4), j / 4)); if (v[2] > 8 && abs(v[0]) * P.f / v[2] < X * 1.5 && abs(v[1]) * P.f / v[2] < Y * 1.5) { seen = true; break; } }
      if (!seen) continue;
      if (LITE) { hang(c, P, q, once('wall' + k, () => wallArt(k))); lit.push(q); piers.push([a, b]); if (!k) boardOn(c, P); continue; }
      slab(c, P, q, plainWall, B, { nu: 4, nv: 4 });
      hung(c, P, q, once('wall' + k, () => wallArt(k)), B.L, 9, 9);
      pier(a, b);
    }
    if (lit.length) { lay(c, P, B, lit); for (const q of piers) pier(...q); }
    function pier(a, b) {
      const m = norm([(a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2]), e = [a[0] - m[0] * 3, a[1] - m[2] * 3]; // a brass-shod pier on each corner
      for (const [w, col] of [[30, '#3c2414'], [18, '#6e4628']]) space.seg(c, P, [e[0], 0, e[1]], [e[0], HIGH, e[1]], css(shine(mats.matte(col), [-m[0], 0, -m[2]], [e[0], 500, e[1]], B)), w * P.f / max(200, hypot(P.pos[0] - a[0], P.pos[2] - a[1])));
    }
    if (P.pos[1] > 1050) return;
    for (let k = 0; k < 8; k++) { // the roof: iron ribs to a ring
      const a = corner(k - 1), b = corner(k), r0 = 0.2, t = [[a[0], HIGH, a[1]], [b[0], HIGH, b[1]], [b[0] * r0, 1420, b[1] * r0], [a[0] * r0, 1420, a[1] * r0]], mid = between(t[0], t[2], 0.5);
      space.face(c, P, t, q => fade(c, ...q[0], ...q[2 % q.length], css(shine(ceil, norm([-mid[0], -900, -mid[2]]), t[0], B)), css(shine(ceil, norm([-mid[0], -900, -mid[2]]), mid, B)), '#05060b'));
      if (P.view(between(t[0], t[1], 0.5))[2] > -600) roofGlass(c, P, a, b, k);
      const w = 26 * P.f / 1100; space.seg(c, P, t[0], t[3], css(shine(iron, [0, -1, 0], between(t[0], t[3], 0.4), B)), w); space.seg(c, P, [t[0][0], t[0][1] - 6, t[0][2]], [t[3][0], t[3][1] - 6, t[3][2]], 'rgba(0,0,0,.4)', w * 0.3);
    }
    if (P.view([0, 1417, 0])[2] > -263) skylight(c, P);
    for (const [r, y, w] of [[250, 1420, 15], [760, 1268, 9]]) { const k = w * P.f / 1200; space.ringOn(c, P, 0, 0, r, css(shine(iron, [0, -1, 0], [r * 0.7, y, r * 0.7], B)), k, y, 40); space.ringOn(c, P, 0, 0, r - 8, 'rgba(0,0,0,.5)', k * 0.35, y - 6, 40); }
  }
  // The floor: stone flags, the key's octagon in blue enamel with a steel rim, its bolt and tracks in brass. on is how
  // far the current has run along the tracks.
  function ground(c, P, B, on, bolt) {
    slab(c, P, [[-WALL, 0, -WALL], [WALL, 0, -WALL], [WALL, 0, WALL], [-WALL, 0, WALL]], slabFloor, B, { nu: LITE ? 11 : 15, nv: LITE ? 11 : 15, lean: LITE });
    const lit = (m, x, z) => css(shine(m, [0, 1, 0], [x, 0, z], B)), at = ([x, z], y = 0.2) => [x, y, z];
    const joint = P.pos[1] < 500 ? 0.5 : 0.32;
    for (let i = -11; i <= 11; i++) { const q = i * 100 + 50, w = 1.3 * P.f / 700; for (const [a, b] of [[[q, 0, -WALL], [q, 0, WALL]], [[-WALL, 0, q], [WALL, 0, q]]]) { space.seg(c, P, a, b, rgba(black, joint), w * 1.5); space.seg(c, P, [a[0] + 1.6, 0, a[2] + 1.6], [b[0] + 1.6, 0, b[2] + 1.6], 'rgba(255,255,255,.07)', w); } }
    const enamel = once('enamel', () => mats.paint('#376ea7', { spec: 0.6, gloss: 30 })), steel = once('steel', () => mats.metal('#aab2ba', { metal: 0.4 })), gilt = once('gilt', () => mats.metal('#ffcb57', { metal: 0.35 }));
    c.save(); c.globalAlpha *= 0.62;
    for (let i = 0; i < 8; i++) { const a = BOW[i], b = BOW[(i + 1) % 8]; for (const [s, e] of [[0.02, 0.45], [0.45, 0.86]]) space.face(c, P, [at([a[0] * s, a[1] * s]), at([b[0] * s, b[1] * s]), at([b[0] * e, b[1] * e]), at([a[0] * e, a[1] * e])], q => q.length > 3 ? fade(c, (q[0][0] + q[1][0]) / 2, (q[0][1] + q[1][1]) / 2, (q[2][0] + q[3][0]) / 2, (q[2][1] + q[3][1]) / 2 + 0.01, lit(enamel, (a[0] + b[0]) / 2 * s, (a[1] + b[1]) / 2 * s), lit(enamel, (a[0] + b[0]) / 2 * e, (a[1] + b[1]) / 2 * e)) : lit(enamel, 0, 0)); }
    c.restore();
    for (const q of [0.24, 0.38, 0.52, 0.66]) for (let i = 0; i < 8; i++) { const a = BOW[i], b = BOW[(i + 1) % 8], w = 1.5 * P.f / max(220, hypot(P.pos[0] - a[0] * q, P.pos[1], P.pos[2] - a[1] * q)); space.seg(c, P, at([a[0] * q, a[1] * q]), at([b[0] * q, b[1] * q]), 'rgba(4,10,24,.55)', w * 1.6); space.seg(c, P, at([a[0] * q, a[1] * q]), at([a[0] * (q + 0.14), a[1] * (q + 0.14)]), 'rgba(4,10,24,.5)', w * 1.4); const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; space.seg(c, P, at([m[0] * q, m[1] * q]), at([m[0] * (q + 0.14), m[1] * (q + 0.14)]), 'rgba(4,10,24,.5)', w * 1.4); }
    for (let i = 0; i < 90; i++) { const x = (dice(i * 5 + 900) - 0.5) * 1300, z = (dice(i * 5 + 901) - 0.5) * 1300, a = dice(i * 5 + 902) * tau, l = 8 + 40 * dice(i * 5 + 903), d = hypot(P.pos[0] - x, P.pos[1], P.pos[2] - z); if (d < 900) space.seg(c, P, [x, 0.3, z], [x + cos(a) * l, 0.3, z + sin(a) * l], i % 3 ? 'rgba(210,230,255,.13)' : 'rgba(0,0,10,.3)', 1.1 * P.f / max(150, d)); }
    if (P.pos[1] < 700) for (const [x, z] of BOW) { const p = [-46, 46].map(d => { const an = atan2(P.pos[2] - z, P.pos[0] - x) + PI / 2; return [x + cos(an) * d, z + sin(an) * d]; }), q = [[p[0], -8], [p[1], -8], [p[1], -520], [p[0], -520]].map(([v, y]) => P.proj([v[0], y, v[1]])); if (q.every(Boolean)) poly(c, q.map(v => [v[0], v[1]]), fade(c, q[0][0], q[0][1], q[3][0], q[3][1], css(shine(copper, [-x / 660, 0, -z / 660], [x, 300, z], B), 0.34), css(shine(copper, [-x / 660, 0, -z / 660], [x, 300, z], B), 0.12), 'rgba(0,0,0,0)')); }
    for (let i = 0; i < 8; i++) { const a = BOW[i], b = BOW[(i + 1) % 8]; space.face(c, P, [a, b, b.map(v => v * 0.86), a.map(v => v * 0.86)].map(p => at(p)), lit(steel, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2), 'rgba(0,0,0,.5)', 1.4);
      for (const q of [0.985, 0.875]) { const z = P.f / max(160, hypot(P.pos[0] - (a[0] + b[0]) / 2, P.pos[1], P.pos[2] - (a[1] + b[1]) / 2)); space.seg(c, P, at([a[0] * q, a[1] * q], 0.4), at([b[0] * q, b[1] * q], 0.4), 'rgba(6,8,16,.5)', 2.4 * z); }
      for (let j = 1; j < 7; j++) for (const q of [0.965, 0.895]) { const x = lerp(a[0], b[0], j / 7) * q, z = lerp(a[1], b[1], j / 7) * q, v = P.view([x, 0, z]); if (v[2] < 30 || v[2] > 1100) continue; for (const [d, rr, col] of [[1.4, 6.4, 'rgba(0,0,8,.55)'], [0, 5, lit(steel, x, z)], [-1.4, 2, 'rgba(255,255,255,.35)']]) { const o = P.proj([x + d, 0.5, z - d]); c.beginPath(); c.ellipse(o[0], o[1], rr * P.f / o[2], rr * P.f / o[2] * clamp(P.pos[1] / hypot(P.pos[1], v[2]), 0.05, 1), 0, 0, tau); c.fillStyle = col; c.fill(); } } }
    space.face(c, P, BOLT.map(p => at(p, 0.4)), q => fade(c, ...q[0], ...q[floor(q.length / 2)], lit(gilt, ...BOLT[0]), lit(gilt, 0, 0), lit(gilt, ...BOLT[3])), 'rgba(20,10,0,.7)', 2.4);
    for (const l of TRACKS) {
      for (let i = 0; i < l.length - 1; i++) { const [a, b] = [l[i], l[i + 1]], d = hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / d * 9, (b[0] - a[0]) / d * 9]; space.face(c, P, [[a[0] + n[0], a[1] + n[1]], [b[0] + n[0], b[1] + n[1]], [b[0] - n[0], b[1] - n[1]], [a[0] - n[0], a[1] - n[1]]].map(p => at(p, 0.4)), lit(gilt, a[0], a[1]), 'rgba(20,10,0,.5)', 1); }
      space.face(c, P, Array.from({ length: 14 }, (_, i) => at([l[0][0] + cos(i * tau / 14) * 25, l[0][1] + sin(i * tau / 14) * 25], 0.5)), lit(gilt, ...l[0]), 'rgba(20,10,0,.6)', 1.4);
    }
    // Narrow gilt fillets running either side of the bolt's enamel field.
    for (let i = 0; i < 8; i++) {
      const a = BOW[i], b = BOW[(i + 1) % 8];
      for (const s of [0.755, 0.841]) {
        const u = [a[0] * s, 0.44, a[1] * s], v = [b[0] * s, 0.44, b[1] * s];
        space.seg(c, P, u, v, rgba('#ffcd75', 0.46), 1.6 * P.f / max(350, P.view(u)[2]));
      }
    }
    if (on > 0) glowing(c, () => {
      const run = (pts, u, col, w) => { const len = pts.slice(1).map((p, i) => hypot(p[0] - pts[i][0], p[1] - pts[i][1])), all = len.reduce((a, b) => a + b, 0); let left = all * u; for (let i = 0; i < len.length && left > 0; i++) { const e = min(1, left / len[i]), b = [lerp(pts[i][0], pts[i + 1][0], e), lerp(pts[i][1], pts[i + 1][1], e)], m = P.view(at([(pts[i][0] + b[0]) / 2, (pts[i][1] + b[1]) / 2]))[2], k = P.f / max(140, m); space.seg(c, P, at(pts[i], 1), at(b, 1), rgba(col, 0.28), 40 * k * w); space.seg(c, P, at(pts[i], 1), at(b, 1), rgba(col, 0.75), 12 * k * w); space.seg(c, P, at(pts[i], 1), at(b, 1), rgba('#fff7dc', 0.9), 4 * k * w); left -= len[i]; } };
      // the current comes in from the bench, meets the rim and goes round it both ways, then up the tracks
      run([[430, -960], [360, -780], BOW[5].map((v, i) => i ? v : -v)], phase(on, 0, 0.18), blue, 0.6);
      const half = [[...BOW[4]], BOW[3], BOW[2], BOW[1], BOW[0]].map(p => p.map(v => v * 0.93)), other = [BOW[4], BOW[5], BOW[6], BOW[7], BOW[0]].map(p => p.map(v => v * 0.93));
      run(half, phase(on, 0.16, 0.8), blue, 0.7); run(other, phase(on, 0.16, 0.8), blue, 0.7);
      TRACKS.forEach((l, i) => run(l, phase(on, 0.4 + i * 0.07, 0.62 + i * 0.07), gold, 0.8));
    });
    if (bolt > 0) glowing(c, () => { space.face(c, P, BOLT.map(p => at(p, 1)), rgba(gold, 0.42 * bolt)); const ring = [...BOLT, BOLT[0]]; for (let i = 0; i < ring.length - 1; i++) { const k = P.f / max(140, P.view(at(ring[i]))[2]); space.seg(c, P, at(ring[i], 1), at(ring[i + 1], 1), rgba(gold, 0.4 * bolt), 26 * k); space.seg(c, P, at(ring[i], 1), at(ring[i + 1], 1), rgba('#fff7dc', 0.8 * bolt), 5 * k); } });
  }
  // The body on the blackboard, as lines round the place where the spine will show: [points, strength, width, ribs?].
  const BODY = (() => {
    const top = VERT[11], low = VERT[0], sh = top - 34, hip = low - 2, out = [[Array.from({ length: 27 }, (_, i) => [cos(-PI / 2 + i * tau / 26) * 33, top + 58 + sin(-PI / 2 + i * tau / 26) * 42]), 0.85, 7]];
    for (const d of [-1, 1]) {
      out.push([[[d * 13, top + 18], [d * 16, top + 2], [d * 44, sh + 14], [d * 84, sh], [d * 100, sh - 22], [d * 104, sh - 70], [d * 116, sh - 128], [d * 118, sh - 200]], 0.85, 7], [[[d * 76, sh - 44], [d * 82, sh - 80], [d * 92, sh - 132], [d * 94, sh - 200]], 0.8, 7],
        [[[d * 74, sh - 40], [d * 62, sh - 100], [d * 50, hip + 40], [d * 58, hip + 6], [d * 66, hip - 46], [d * 62, hip - 170]], 0.85, 7], [[[d * 7, hip - 58], [d * 14, hip - 170]], 0.8, 7]);
      for (const [x, y, q] of [[88, sh - 20, 13], [100, sh - 116, 10], [32, hip - 34, 13]]) out.push([Array.from({ length: 15 }, (_, i) => [d * x + cos(i * tau / 14) * q, y + sin(i * tau / 14) * q]), 0.6, 5]); // joints: this body is a machine
      for (let i = 0; i < 5; i++) out.push([Array.from({ length: 7 }, (_, j) => [d * (12 + j * 8.4 - max(0, j - 4) * 5), sh - 6 - i * 20 - sin(j / 6 * PI) * 9 - j]), 0.3, 4, true]);
    }
    return out;
  })();
  const ONBOARD = (BOARD.z - ALIGN[2]) / -ALIGN[2], onBoard = ([x, y]) => [x * ONBOARD, MID + (y - MID) * ONBOARD, BOARD.z - 2];
  // Once the spine is full its light finds the chalk: it runs out along the ribs, then round the whole body, and dies down.
  function chalkLight(c, P, T) {
    const a = gate(T, FULL + 2.6, FULL + 4, FULL + 7.8, FULL + 11); if (a <= 0) return;
    glowing(c, () => { for (const [pts, , wd, rib] of BODY) {
      const u = rib ? rise(T, FULL + 2.6, FULL + 4) : rise(T, FULL + 3.4, FULL + 6), n = max(2, Math.ceil((pts.length - 1) * u) + 1), q = pts.slice(0, n).map(p => P.proj(onBoard(p))).filter(Boolean).map(p => [p[0], p[1]]); if (q.length < 2 || u <= 0) continue;
      const k = wd * 1.3 * P.f / 1500; c.globalAlpha = a * (rib ? 0.75 : 1); line(c, q, rgba(gold, 0.16), k * 6); line(c, q, rgba(gold, 0.45), k * 2.2); line(c, q, rgba('#fff3cf', 0.85), k * 0.8); c.globalAlpha = 1;
    } });
  }
  // The blackboard behind the cradle: a body in chalk with nothing drawn in its back yet. From ALIGN the real spine fits.
  // Construction marks are part of the slate, behind the existing illuminated outline.
  function workingNotes(c, w, h) {
    c.save();
    const ink = 'rgba(196,240,235,.49)';
    border(c, w, h, 13, 14, ink, 3);
    for (const s of [-1, 1]) {
      const x = w / 2 + s * 301;
      line(c, [[x, 204], [x, 980]], ink, 2);
      for (let i = 0; i < 26; i++) line(c, [[x, 204 + i * 31], [x - s * (i % 5 ? 9 : 31), 204 + i * 31]], ink, 2);
      for (let i = 0; i < 3; i++) {
        const y = 277 + i * 274;
        line(c, [[x, y], [x - s * 44, y], [x - s * 142, y + 40]], ink, 2.5);
        disc(c, x - s * 142, y + 40, 6, ink);
      }
    }
    c.setLineDash([12, 15]);
    for (const r of [176, 235]) {
      c.strokeStyle = 'rgba(215,238,208,.23)'; c.lineWidth = 2;
      c.beginPath(); c.arc(w / 2, 463, r, 0, tau); c.stroke();
    }
    line(c, [[w / 2, 58], [w / 2, 1098]], ink, 2);
    c.setLineDash([]);
    line(c, [[38, 1069], [238, 1069]], ink, 2);
    for (let i = 0; i < 2; i++) {
      const pts = Array.from({length: 72}, (_, j) => [38 + j * 2.8, 1069 - sin(j * 0.22 + i * PI / 2) * 35]);
      line(c, pts, i ? ink : '#d4ac68', 3);
    }
    c.restore();
  }
  const boardArt = () => texture(700, 1163, (c, w, h) => {
    const s = w / BOARD.w, k = ONBOARD, X0 = w / 2, Y = y => (BOARD.y + BOARD.h - (MID + (y - MID) * k)) * s, U = v => X0 + v * k * s, chalk = (pts, a = 0.75, wd = 7, close) => { const q = close ? [...pts, pts[0]] : pts, p = q.map(([x, y]) => [U(x), Y(y)]); line(c, p, rgba('#eef2ea', a * 0.35), wd * 2.2); for (let i = 0; i < 3; i++) line(c, p.map(([x, y], j) => [x + 2 * (noise(j + i * 9) - 0.5), y + 2 * (noise(j + i * 9 + 4) - 0.5)]), rgba('#eef2ea', a * 0.5), wd * (0.5 + 0.2 * i)); };
    c.fillStyle = fade(c, 0, 0, w, h, '#33473f', '#2a3b35', '#22302c'); c.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) { const x = noise(i) * w, y = noise(i + 40) * h, a = noise(i + 80) * 0.6 - 0.3; c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = 'rgba(230,240,230,.035)'; c.fillRect(-130, -22, 260, 44); c.restore(); }
    workingNotes(c, w, h);
    for (const [pts, a, wd] of BODY) chalk(pts, a, wd);
    VERT.forEach(y => { const p = [[-10, y - 7], [10, y - 7], [10, y + 7], [-10, y + 7]]; chalk(p, 0.34, 2.4, 1); });
    c.fillStyle = 'rgba(238,242,234,.62)'; c.font = 'italic 27px Georgia, serif'; c.fillText('V = I · R', 34, 60); c.fillText('F = q E', 560, 70); c.font = 'italic 24px Georgia, serif'; c.fillText('1 / 41', 590, 1130);
    line(c, [[30, 78], [140, 80]], 'rgba(238,242,234,.4)', 2); c.lineWidth = 2.4; c.strokeStyle = 'rgba(238,242,234,.5)'; c.beginPath(); for (let i = 0; i < 9; i++) { c.moveTo(48 + i * 13, 150); c.arc(41 + i * 13, 150, 9, 0, tau); } c.stroke(); c.beginPath(); c.moveTo(560, 130); for (let i = 0; i < 9; i++) c.lineTo(566 + i * 10, 130 + (i % 2 ? 13 : -13)); c.lineTo(660, 130); c.stroke();
  });
  const boardFrame = () => { const { w, h, y, z } = BOARD; return join(...[-1, 1].map(d => move(block(26, h + 40, 22, oak, { bevel: 4 }), { at: [d * (w / 2 + 12), y - 20, z - 8] })), ...[y - 20, y + h].map(q => move(block(w + 50, 20, q < y ? 44 : 24, oak, { bevel: 4 }), { at: [0, q, z - (q < y ? 18 : 8)] }))); };
  const BOARDQ = (({ w, h, y, z }) => [[-w / 2, y, z], [w / 2, y, z], [w / 2, y + h, z], [-w / 2, y + h, z]])(BOARD);
  function boardOn(c, P) { if (P.view([0, BOARD.y + BOARD.h / 2, BOARD.z])[2] >= 20) hang(c, P, BOARDQ, once('board', boardArt)); }
  function blackboard(c, P, B, L) {
    const { h, y, z } = BOARD, q = BOARDQ, v = P.view([0, y + h / 2, z]);
    if (v[2] < 20) return;
    if (!LITE) { slab(c, P, q, mats.matte('#2a3b35'), B, { nu: 2, nv: 2 }); hung(c, P, q, once('board', boardArt), L, 5, 6); }
    draw(c, P, once('frame', boardFrame), {}, L, { beams: B });
  }

  // ---- The bench: the breaker, the plasma ball, the dials, the bulbs and the two rods. ----
  // A flat drawing standing in the room: fn draws in room units round o, x along ux and y down.
  function upright(c, P, o, fn, ux = [-1, 0, 0]) {
    const p = P.proj(o), q = P.proj(add(o, ux, 8)), r = P.proj([o[0], o[1] - 8, o[2]]); if (!p || !q || !r || p[2] < 80) return; // so near, or so far to the side, that its glow would fill the window
    c.save(); c.globalAlpha *= rise(p[2], 80, 130); c.transform((q[0] - p[0]) / 8, (q[1] - p[1]) / 8, (r[0] - p[0]) / 8, (r[1] - p[1]) / 8, p[0], p[1]); fn(c); c.restore();
  }
  const HALF = [0, PI, 0], cable = (pts, r = 3.4, m = darkOak) => tube(Array.from({ length: 13 }, (_, i) => { const t = i / 12 * (pts.length - 1), k = min(pts.length - 2, floor(t)), u = t - k, g = j => pts[clamp(j, 0, pts.length - 1)]; return [0, 1, 2].map(n => { const [a, b, d, e] = [g(k - 1)[n], g(k)[n], g(k + 1)[n], g(k + 2)[n]]; return b + 0.5 * u * (d - a + u * (2 * a - 5 * b + 4 * d - e + u * (3 * (b - d) + e - a))); }); }), r, 7, m);
  const HINGE = bench(U0, BH + 20, 66), KS = 0.31, JAW = BH + 20 + 76; // the key is the switch's arm: hinged at its tip, KS units to one of its own
  // Long planks in n lengths, without a joint to see: a face takes its light at its corners, and a plank whose far end went
  // behind the camera used to change colour at once.
  const lengths = (M, n) => { const V = [...M.V], F = []; for (const f of M.F) { const x = f.v.map(i => M.V[i][0]); if (f.v.length !== 4 || f.d || max(...x) - min(...x) < 400) { F.push(f); continue; }
    const k = abs(x[1] - x[0]) > abs(x[2] - x[1]) ? f.v : [f.v[1], f.v[2], f.v[3], f.v[0]], at = (i, j, u) => V.push(between(M.V[i], M.V[j], u)) - 1; for (let i = 0; i < n; i++) F.push({ ...f, v: [at(k[0], k[1], i / n), at(k[0], k[1], (i + 1) / n), at(k[3], k[2], (i + 1) / n), at(k[3], k[2], i / n)] }); } return { V, F }; };
  // The light set paints the desk's top after the desk: sorted face by face, the drawers used to cover it.
  const planks = () => [-60, -20, 20, 60].map((z, i) => move(lengths(block(960, 10, 38.6, i % 2 ? oak : once('oak2', () => mats.paint('#6f4526', { spec: 0.24, gloss: 20 })), { bevel: 1.6, sides: { top: { tex: once('grain', () => texture(512, 152, walnut)), cut: [2, 2] } } }), 8), { at: [0, BH - 5, z * 0.955] })), topMesh = () => join(...planks());
  const benchMesh = () => { const knob = lathe([[0, 0], [3, 0], [5, 4], [3, 8], [0, 8]], 8, brass), d = model.details; return join(
    ...Array.from({ length: 6 }, (_, i) => join(move(block(150, 30, 120, darkOak, { bevel: 2, sides: { front: { m: darkOak, d: d.panel({ inset: 0.12 }) } } }), { at: [-395 + i * 158, BH - 42, 4] }), move(knob, { at: [-395 + i * 158, BH - 27, -56], turn: [-PI / 2, 0, 0] }))),
    ...[-460, -150, 150, 460].flatMap(x => [-55, 55].map(z => move(block(18, BH - 10, 18, darkOak, { bevel: 3 }), { at: [x, 0, z] }))), move(block(920, 8, 110, darkOak, { bevel: 2 }), { at: [0, 16, 6] })); };
  const breakerMesh = () => join(
    move(block(150, 220, 16, slate, { bevel: 3, sides: { front: { m: slate, tex: switchPlate(), cut: [5, 5], d: model.details.all(model.details.panel({ inset: 0.05 }), model.details.rivets([[0.09, 0.06], [0.91, 0.06], [0.09, 0.94], [0.91, 0.94]], 0.03)) } } }), { at: [0, 0, 0] }), move(block(170, 14, 40, darkOak, { bevel: 3 }), { at: [0, 0, 0] }),
    move(block(40, 22, 22, brass, { bevel: 3 }), { at: [0, 10, -16] }), ...[-1, 1].map(s => move(block(10, 26, 26, copper, { bevel: 2 }), { at: [s * 21, 12, -20] })),
    cable([[-50, 200, -8], [-62, 260, 4], [-40, 330, 10], [-50, 470, 12]], 5, copper), cable([[50, 200, -8], [66, 250, 4], [44, 330, 10], [56, 470, 12]], 5, copper));
  const jawMesh = () => join(...[-1, 1].map(s => join(move(block(9, 30, 30, copper, { bevel: 2 }), { at: [s * 16, -15, -14] }), move(block(22, 12, 16, brass, { bevel: 2 }), { at: [s * 28, -6, -6] }))));
  // A turned profile smoothed through its points, for things the camera comes close to.
  const turned = (p, n, m, k = 3) => lathe(Array.from({ length: (p.length - 1) * k + 1 }, (_, i) => { const t = i / k, j = min(p.length - 2, floor(t)), u = t - j, g = q => p[clamp(q, 0, p.length - 1)]; return [0, 1].map(d => { const [a, b, e, f] = [g(j - 1)[d], g(j)[d], g(j + 1)[d], g(j + 2)[d]], v = b + 0.5 * u * (e - a + u * (2 * a - 5 * b + 4 * e - f + u * (3 * (b - e) + f - a))); return d ? v : max(0, v); }); }), n, m);
  const ballBase = () => join(turned([[45, 0], [47, 5], [41, 13], [28, 20], [23, 30], [27, 40]], 40, darkOak), over(turned([[43.4, 11.6], [42.4, 14], [40, 15.4]], 40, brass, 2)), over(turned([[27.4, 37], [31, 41], [30, 45], [26, 47.5]], 40, brass)));
  const dialMesh = () => join(block(212, 104, 20, oak, { bevel: 4, sides: { front: { m: oak, tex: meterCase(), cut: [6, 3] } } }), ...DIAL.map(([x, y, r]) => move(turned([[r + 5, 0], [r + 5.6, 4], [r + 3, 8], [r, 5]], 44, brass, 2), { at: [x, y, -10], turn: [-PI / 2, 0, 0] })), ...DIAL.map(([x]) => move(lathe([[0, 0], [5, 0], [5, 7], [2.5, 7], [2.5, 15], [0, 15]], 8, brass), { at: [x, 104, 0] })));
  const DIAL = [[-66, 52, 34], [6, 52, 30], [70, 52, 26]];
  const railDepth = 101, railMesh = () => block(228, 12, 34, darkOak, { bevel: 2, sides: { front: { tex: texture(684, 24, (c, w, h) => {
    walnut(c, w, h); border(c, w, h, 3, 4, trim(c, 0, h), 2);
    for (let i = 0; i < 6; i++) screw(c, 44 + i * 119, 12, 5);
  }) } } });
  const sockets = () => join(...[0, 1, 2, 3, 4, 5].map(i => move(join(turned([[13, 0], [13.4, 5], [10, 8], [10, 20]], 22, brass, 2), lathe([[10, 20], [0, 20]], 22, brass)), { at: [-98 + i * 39, 12, 0] })));
  const RODH = 300, rodX = (s, y) => s * (8 + 34 * pow(y / RODH, 1.5));
  const rodMesh = () => join(block(86, 14, 54, darkOak, { bevel: 3 }), ...[-1, 1].map(s => join(move(turned([[15, 0], [15, 6], [10, 9], [14, 14], [9, 18], [13, 23], [8, 27], [11, 31], [3, 32]], 22, pot, 2), { at: [s * 20, 14, 0] }), tube([[s * 20, 46, 0], [rodX(s, 0), 52, 0], ...Array.from({ length: 9 }, (_, i) => [rodX(s, (i + 1) * RODH / 9), 52 + (i + 1) * RODH / 9, 0])], 2.7, 7, copper))));
  const clutter = () => join(move(TOOLKIT.tome(), { at: [-228, BH + 8, 20], turn: [PI / 2, 0.3, 0], scale: 1.1 }), move(TOOLKIT.book(), { at: [-226, BH + 19, 18], turn: [PI / 2, -0.2, 0], scale: 1.1 }), move(TOOLKIT.cup(26), { at: [-26, BH + 13, -38] }), move(TOOLKIT.spool(26), { at: [142, BH + 16, -44] }), move(TOOLKIT.flask(26), { at: [-190, BH + 21, 44] }), move(TOOLKIT.driver(), { at: [100, BH + 5, -46], turn: [PI / 2, 1.2, 0] }), move(TOOLKIT.gear(), { at: [394, BH + 4, -46], turn: [PI / 2, 0, 0] }), move(TOOLKIT.cog(), { at: [-400, BH + 5, -40], turn: [PI / 2, 0, 0] }));
  const ballOn = T => rise(T, BALL, BALL + 2.4), dialOn = (T, i) => rise(T, DIALS[i], DIALS[i] + 1.3), lampAt = i => LAMPS + i * 0.92, lampOn = (T, i) => rise(T, lampAt(i), lampAt(i) + 1.1), closed = T => rise(T, THROW, THROW + 0.25);
  const lampPos = i => bench(U3 - 98 + i * 39, BH + 54, railDepth);
  const BALLC = bench(U1, BH + 88, 78);

  // A frosted scale behind a glass lens. The pointer and illumination stay live.
  function scaleFace(i, lit) {
    return texture(288, 288, c => {
      c.translate(144, 144);
      const ink = lit ? '#093a33' : '#341f17', hot = '#c43517';
      const f = c.createRadialGradient(-22, -32, 6, 0, 0, 144);
      f.addColorStop(0, lit ? '#f3ffe0' : '#e7d6b0');
      f.addColorStop(0.8, lit ? '#76efbc' : '#ac9165');
      f.addColorStop(1, lit ? '#166e62' : '#412818');
      disc(c, 0, 0, 144, f);
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.font = 'bold 17px Georgia,serif';
      for (let j = 0; j <= 50; j++) {
        const q = PI * (0.8 + j * 0.028), x = cos(q), y = sin(q), v = j % 5 ? 114 : 103;
        line(c, [[x * v, y * v], [x * 124, y * 124]], j > 40 ? hot : ink, j % 5 ? 1.6 : 4);
        if (j % 10 === 0) { c.fillStyle = j === 50 ? hot : ink; c.fillText(j * [5, 1, 2][i], 84 * x, 84 * y); }
      }
      c.strokeStyle = hot; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, 128, PI * 1.92, PI * 2.2); c.stroke();
      c.fillStyle = ink; c.font = 'bold 36px Georgia,serif'; c.fillText(['V', 'A', 'Ω'][i], 0, 55);
      for (const s of [-1, 1]) {
        line(c, [[s * 27, 55], [s * 47, 55]], ink, 1.6);
        screw(c, s * 61, 92, 5);
      }
      poly(c, [[0, 83], [-13, 99], [-3, 99], [-8, 117], [13, 93], [2, 93], [8, 83]], ink);
    });
  }
  function meterLens(c, r, i, on, v) {
    c.save(); c.scale(r, r);
    const rim = fade(c, -0.9, -0.6, 0.9, 0.7, '#412114', '#ffdf93', '#a66126', '#351816', '#ffd58a', '#5e3815');
    disc(c, 0, 0.025, 1.102, '#26130f'); disc(c, 0, 0, 1.089, rim); disc(c, 0, 0, 1.015, '#21131b');
    c.drawImage(once('scale' + i, () => scaleFace(i, false)), -1, -1, 2, 2);
    if (on) { c.save(); c.globalAlpha *= on; c.drawImage(once('lit' + i, () => scaleFace(i, true)), -1, -1, 2, 2); c.restore(); }
    c.save(); c.rotate(PI * (0.8 + 1.32 * v));
    line(c, [[-0.2, 0.04], [0.82, 0.04]], 'rgba(36,17,5,.29)', 0.057);
    poly(c, [[-0.26, -0.04], [-0.26, 0.04], [0.85, 0]], '#df3615', '#671704', 0.012);
    c.restore(); screw(c, 0, 0, 0.083);
    c.beginPath(); c.arc(0, 0, 0.98, PI * 0.99, PI * 1.96);
    c.quadraticCurveTo(-0.55, -0.05, -0.98, 0.03);
    c.fillStyle = fade(c, 0, -1, 0, 0, 'rgba(243,251,255,.3)', 'rgba(214,231,255,.04)'); c.fill();
    c.restore();
  }
  // Twin windows reflected in curved glass. Keep them off the centre of the spark.
  function panes(c, x, y, r, a) {
    c.save(); c.translate(x, y); c.scale(r, r); c.globalAlpha *= a; c.rotate(-0.36);
    c.fillStyle = fade(c, 0, -0.8, 0, 0.15, '#ffffff', '#b5dcfa', 'rgba(116,160,235,.12)');
    for (let i = 0; i < 3; i++) {
      const u = -0.76 + i * 0.135, v = u + 0.11;
      for (const b of [0, 0.25]) {
        const h = b ? 0.29 : 0.22, top = t => -sqrt(0.86 - t * t) + 0.075 + b;
        poly(c, [[u, top(u)], [v, top(v)], [v - 0.035, top(v) + h], [u - 0.035, top(u) + h]]);
      }
    }
    c.restore();
  }
  function filament(c, on) {
    c.save();
    if (on > 0) glowing(c, () => {
      glow(c, 0, -4, 72, warm, 0.5 * on); glow(c, 0, -4, 30, '#fff0bd', 0.38 * on);
    });
    c.beginPath(); c.moveTo(-9, 24); c.bezierCurveTo(-9, 12, -20, 9, -20, -9);
    c.bezierCurveTo(-20, -23, -10, -30, -1.5, -32); c.lineTo(0, -34); c.lineTo(1.5, -32);
    c.bezierCurveTo(10, -30, 20, -23, 20, -9); c.bezierCurveTo(20, 9, 9, 12, 9, 24); c.closePath();
    const glass = c.createRadialGradient(-3, -10, 2, 0, -7, 27);
    glass.addColorStop(0, rgba(kit.mix('#7dabc4', '#ffd486', on), 0.16 + on * 0.35));
    glass.addColorStop(0.64, rgba(kit.mix('#233f64', '#f78428', on), 0.41));
    glass.addColorStop(0.82, 'rgba(199,224,241,.34)'); glass.addColorStop(1, 'rgba(39,50,74,.43)');
    c.fillStyle = glass; c.fill(); c.strokeStyle = rgba(kit.mix('#b6dbff', '#ffdc84', on), 0.8); c.lineWidth = 0.72; c.stroke();
    line(c, [[-4, 24], [-2, 15], [-1, 10], [1, 10], [4, 24]], 'rgba(175,206,235,.49)', 1.8);
    for (const side of [-1, 1]) {
      line(c, [[side * 3, 24], [side * 4, 12], [side * 9, 1]], '#493022', 1);
      line(c, [[side, 12], [side, -17], [side * 6, -14]], '#ae8361', 0.48);
      disc(c, side * 9, 1, 1.25, '#d08d38');
    }
    const z = Array.from({ length: 7 }, (_, i) => [-9 + i * 3, i % 2 ? -14 : 1]);
    line(c, z, '#642807', 1.65); line(c, z, '#f6b35c', 0.6);
    if (on > 0) {
      line(c, z, rgba('#ff780e', on * 0.77), 3.2);
      line(c, z, rgba('#fffbd6', on), 1.55);
      glowing(c, () => glow(c, 0, -7, 24, '#ffab40', on * 0.65));
    }
    panes(c, 0, -9, 20, 0.76 - on * 0.26);
    c.strokeStyle = '#fff5cd'; c.lineWidth = 0.8; c.beginPath(); c.arc(0, -9, 17.7, -1.37, -0.79); c.stroke();
    c.strokeStyle = 'rgba(148,211,255,.73)'; c.lineWidth = 1.35; c.beginPath(); c.arc(-2, -6, 19, -0.28, 0.52); c.stroke();
    c.fillStyle = trim(c, 20, 5); c.fillRect(-9.3, 20, 18.6, 5);
    c.restore();
  }
  function plasma(c, P, T, on) {
    const p = P.proj(BALLC); if (!p || p[2] < 70) return; const r = 47 * P.f / p[2], [x, y] = p;
    c.save(); const g = c.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.05, x, y, r); g.addColorStop(0, rgba(kit.mix('#26303c', '#7a3a78', on), 0.55)); g.addColorStop(0.75, rgba(kit.mix('#141a26', '#3a1450', on), 0.62)); g.addColorStop(1, rgba(kit.mix('#5a7084', '#ff9ad0', on), 0.75)); disc(c, x, y, r, g);
    c.save(); c.translate(x, y); c.scale(r, r);
    c.fillStyle = fade(c, -0.063, 0, 0.063, 0, '#151728', '#69334e', '#e5ac75', '#392139');
    c.fillRect(-0.063, 0.02, 0.126, 0.948);
    for (const k of [0.23, 0.29, 0.68, 0.74, 0.8]) c.fillRect(-0.093, k, 0.186, 0.038);
    disc(c, 0, 0, 0.152, trim(c, -0.15, 0.3));
    disc(c, 0, 0, 0.119, '#461837');
    c.restore();
    if (on > 0) glowing(c, () => {
      c.beginPath(); c.arc(x, y, r, 0, tau); c.clip(); glow(c, x, y, r * 1.2, pink, 0.45 * on);
      for (let j = 0; j < 11; j++) { // fingers of light that wander over the inside of the glass
        const a = j * tau / 11 + 1.5 * drift2(j * 3, T * 0.55, 3) + 0.3 * sin(T * 0.7 + j), l = r * (0.66 + 0.36 * dice(j + 4)) * on, q = []; for (let i = 0; i <= 12; i++) { const u = i / 12, w = a + 0.9 * u * drift2(u * 2, T * 1.2, j + 20) + 0.28 * drift2(u * 9, T * 8, j + 60); q.push([x + cos(w) * u * l, y + sin(w) * u * l]); }
        channel(c, q, max(0.6, r * 0.014), 0.9 * on, '#ff8fd0', violet); glow(c, ...q[12], r * 0.3, pink, 0.6 * on);
      }
      disc(c, x, y, r * 0.12, white); glow(c, x, y, r * 0.42, '#ffd0ee', 0.9 * on);
    });
    panes(c, x, y, r, 0.44 - on * 0.2);
    c.strokeStyle = rgba(kit.mix('#568db9', '#db97ff', on), 0.7);
    c.beginPath(); c.arc(x, y, r * 0.939, -0.56, 1.1); c.lineWidth = r * 0.014; c.stroke();
    c.restore(); c.save(); c.strokeStyle = 'rgba(220,240,255,.55)'; c.lineWidth = max(1, r * 0.02); c.beginPath(); c.arc(x, y, r, 0, tau); c.stroke(); c.beginPath(); c.arc(x, y, r * 0.92, PI * 1.26, PI * 1.52); c.lineWidth = r * 0.026; c.strokeStyle = 'rgba(255,255,255,.5)'; c.stroke(); c.restore();
  }
  function dials(c, P, T) {
    DIAL.forEach(([x, y, r], i) => {
      const on = dialOn(T, i), v = clamp(on * 1.12 - 0.12 * sin(min(1, on) * PI), 0, 1) + (on > 0.9 ? 0.012 * sin(T * 23 + i) + 0.02 * sin(T * 3.1 + i * 2) : 0);
      upright(c, P, bench(U2 + x, BH + y, 84), g => {
        if (on > 0) glowing(g, () => glow(g, 0, 0, r * 2.1, green, 0.4 * on));
        meterLens(g, r, i, on, v);
      });
    });
  }
  // The arc on the two rods: it catches at the foot, climbs as it warms the air, stretches, and lets go at the top.
  const CLIMBS = [[LADDER, LADDER + 3.1], [LADDER + 2.8, LADDER + 5.6], [LADDER + 5.2, LEAP]];
  const rung = (y, s) => bench(U4 + rodX(s, y), BH + 52 + y, 74);
  function climbing(items, c, P, T) {
    CLIMBS.forEach(([a, b], j) => {
      const u = phase(T, a, b + (j < 2 ? 0.5 : 0)), a1 = j < 2 ? gate(T, a, a + 0.2, b, b + 0.5) : rise(T, a, a + 0.2) * (1 - rise(T, LEAP + 5.6, LEAP + 6.6)); if (a1 <= 0) return;
      const y = min(RODH, RODH * pow(clamp(u, 0, 1), 1.35) + 6), up = 0.1 + 0.5 * u, w = 1.5 + 0.5 * j;
      const L0 = rung(y, -1), R0 = rung(y, 1), crown0 = [BOW[5][0] - 60, TOP - 10, BOW[5][1] - 70], leap = j === 2 ? rise(T, LEAP, LEAP + 1.3) : 0, end = leap > 0 ? between(R0, crown0, leap) : R0;
      const pts = arcPoints(L0, end, T, 40 + j, { amp: leap ? 0.17 : 0.2, rise: up * (1 - leap * 0.7), n: leap ? 40 : 26 });
      wire(items, c, P, pts, w, a1, blue, violet); for (const [q, k] of twigs(pts, T, 50 + j, 3 + 4 * (leap > 0), leap ? 110 : 34)) wire(items, c, P, q, w * 0.45, a1 * k, blue, violet);
      const g = [L0, end].map(p => P.proj(p)).filter(Boolean); items.push({ d: 10, draw: () => glowing(c, () => { for (const p of g) if (p[2] > 90) { glow(c, p[0], p[1], 34 * P.f / p[2], blue, 0.8 * a1); glow(c, p[0], p[1], 12 * P.f / p[2], white, 0.9 * a1); } }) });
    });
  }
  function workbench(c, P, B, L, T, items) {
    const put = (k, f, u, y, w) => { const pl = { at: bench(u, y, w), turn: HALF }; draw(c, P, once(k, f), pl, L, { beams: B }); };
    put('bench', benchMesh, 0, 0, 85); put('benchTop', topMesh, 0, 0, 85);
    for (const [x, z, radius] of [[U1, 78, 53], [-228, 65, 38], [-26, 123, 24], [150, 129, 20], [394, 131, 26], [-400, 125, 25]]) {
      spill(c, P, bench(x, BH, z), radius, '#160e18', 0.75, 'source-over');
    }
    for (let j = 0; j < 6; j++) {
      const x = U3 - 98 + j * 39;
      spill(c, P, bench(x, BH, railDepth + 21), 36, '#ff881f', 0.47 * lampOn(T, j));
    }
    put('clutter', clutter, 0, 0, 85);
    put('breaker', breakerMesh, U0, BH, 50); put('ballBase', ballBase, U1, BH, 78); plasma(c, P, T, ballOn(T));
    put('dialBox', dialMesh, U2, BH, 72); dials(c, P, T);
    put('rods', rodMesh, U4, BH, 74);
    put('rail', railMesh, U3, BH, railDepth);
    put('sockets', sockets, U3, BH, railDepth);
    for (let i = 0; i < 6; i++) upright(c, P, lampPos(i), g => filament(g, lampOn(T, i)));
    const r = closed(T), pilot = P.proj(bench(U0 + 52, BH + 196, 60)); // the breaker's own lamp
    if (pilot) { const k = P.f / pilot[2]; if (r > 0) glowing(c, () => glow(c, pilot[0], pilot[1], 44 * k, red, 0.8 * r)); disc(c, pilot[0], pilot[1], 9 * k, '#8a6a34'); disc(c, pilot[0], pilot[1], 6.6 * k, fade(c, pilot[0], pilot[1] - 6 * k, pilot[0], pilot[1] + 6 * k, kit.mix('#5a1c18', '#ffd0c4', r), kit.mix('#3a100e', red, r), kit.mix('#200806', '#a81c14', r))); }
    climbing(items, c, P, T);
  }

  // ---- The spark: small, quick and curious. The first one opens the story and the last one ends it. ----
  // A path of stops [time to arrive, place, hop height, seconds of travel].
  const stops = [[BORN, bench(U0 + 16, JAW, 90), 0, 0], [BORN + 1.7, bench(U0 + 70, BH + 5, 112), 40, 0.75], [BORN + 2.35, bench(U0 + 128, BH + 5, 116), 26, 0.45], [BORN + 3.3, bench(U1 - 34, BH + 18, 118), 34, 0.5], [BALL, BALLC, 6, 0.4],
    [BALL + 4.4, bench(U1 + 40, BH + 26, 116), 46, 0.6], [DIALS[0], bench(U2 + DIAL[0][0], BH + 122, 74), 58, 0.7], [DIALS[1], bench(U2 + DIAL[1][0], BH + 122, 74), 26, 0.42], [DIALS[2], bench(U2 + DIAL[2][0], BH + 122, 74), 26, 0.42],
    ...Array.from({ length: 6 }, (_, i) => [lampAt(i), add(lampPos(i), [0, 4, 6]), i ? 34 : 44, i ? 0.4 : 0.6]), [LADDER - 0.8, bench(U3 + 128, BH + 5, 116), 40, 0.6], [LADDER, rung(2, -1), 30, 0.5]];
  const BULB = [118, STEP + 24, -112]; // the bulb that ends it, fallen on the pedestal's step
  const lastStops = [[SPARK, [-262, 9, -330], 0, 0], [SPARK + 1.9, [-190, 5, -372], 34, 0.55], [SPARK + 2.6, [-96, 5, -366], 42, 0.5], [SPARK + 3.7, [-8, 5, -330], 36, 0.5], [SPARK + 4.9, [70, 5, -262], 40, 0.5], [SPARK + 5.9, [112, 26, -168], 44, 0.5], [LIT, [118, STEP + 27, -114], 58, 0.62]];
  function along(list, T) {
    let i = 0; while (i < list.length - 1 && T >= list[i + 1][0] - list[i + 1][3]) i++;
    const [t1, to, hop, dur] = list[i]; if (!i || T >= t1) return [...to];
    const u = phase(T, t1 - dur, t1), p = between(list[i - 1][1], to, u); p[1] += hop * 4 * u * (1 - u); return p;
  }
  function littleOne(c, P, list, T, a, size = 1) {
    if (a <= 0) return; const at = along(list, T), jig = [at[0], at[1] + 2.2 * abs(sin(T * 9)), at[2]], p = P.proj(jig); if (!p || p[2] < 30) return;
    const k = P.f / p[2] * size;
    glowing(c, () => {
      let was = p; for (let i = 1; i < 9; i++) { const q = P.proj(along(list, T - i * 0.022)); if (!q) break; line(c, [was, q].map(v => [v[0], v[1]]), rgba(blue, 0.5 * a * (1 - i / 9)), 7 * k * (1 - i / 10)); line(c, [was, q].map(v => [v[0], v[1]]), rgba(white, 0.8 * a * (1 - i / 9)), 2.4 * k * (1 - i / 10)); was = q; }
      glow(c, p[0], p[1], 78 * k, blue, 0.55 * a); glow(c, p[0], p[1], 27 * k, ice, 0.95 * a);
      const n = floor(T * 13); for (let j = 0; j < 7; j++) { const an = dice(n * 7 + j) * tau, l = (9 + 19 * dice(n * 7 + j + 3)) * k, q = [[p[0], p[1]]]; for (let m = 1; m < 5; m++) { const w = an + (dice(n + j * 5 + m) - 0.5) * 1.5; q.push([q[m - 1][0] + cos(w) * l / 4, q[m - 1][1] + sin(w) * l / 4]); } channel(c, q, 0.85 * k, 0.9 * a, blue, violet); }
      disc(c, p[0], p[1], 4 * k, white);
    });
    return jig;
  }

  // ---- The storm's arcs. a and b are pillars (or a place), on is when it first reaches across. ----
  const rim = (i, to) => { const [x, z] = BOW[i], d = hypot(to[0] - x, to[1] - z) || 1; return [x + (to[0] - x) / d * CAP, TOP, z + (to[1] - z) / d * CAP]; };
  const ARCS = [
    ...BOW.map((_, i) => ({ a: (5 + i) % 8, b: (6 + i) % 8, on: ACT2 + 1.6 + i * 0.95, w: 2.7, amp: 0.13, up: 0.05, n: 40, tw: 4 })),
    ...BOW.map((_, i) => ({ a: i * 3 % 8, b: (i * 3 + 2) % 8, on: ACT2 + 11 + i * 0.85, w: 2.2, amp: 0.13, up: 0.08, n: 46, tw: 3 })),
    ...BOW.map((_, i) => ({ a: i * 5 % 8, b: (i * 5 + 3) % 8, on: ACT2 + 23 + i * 0.75, w: 2, amp: 0.12, up: 0.1, n: 50, tw: 3 })),
    ...TRACKS.map((l, i) => ({ a: [7, 6, 1, 2, 7, 0][i], floor: [l[0][0], 2, l[0][1]], on: ACT2 + 17 + i * 1.2, w: 2.1, amp: 0.15, up: 0, n: 40, tw: 5 })),
    ...[[14, 4], [22, 6], [29, 1], [32, 3]].map(([o, a], i) => ({ a, tool: LOOSE[o], on: ACT2 + 34 + i * 1.6, w: 1.6, amp: 0.2, up: 0, n: 34, tw: 3 }))
  ].map((q, i) => ({ ...q, seed: 100 + i * 13, off: PULL + 1.2 + 6.2 * noise(i * 9 + 3) }));
  // Each arc as it stands at T: it feels its way over, holds, and in the end lets go of one pillar, then the other, and is
  // taken up by the spine.
  function web(T) {
    const S = storm(T) + (T > PULL ? T - PULL : 0), out = [], e = gate(T, ACT2 + 40, ACT2 + 43.5, ACT2 + 51, ACT2 + 53.5);
    ARCS.forEach((q, i) => {
      if (T < q.on || T > q.off + 1.7) return;
      let b = q.floor ? q.floor : q.tool ? whereIs(q.tool, T).at : rim(q.b, BOW[q.a]), a = rim(q.a, q.b != null ? BOW[q.b] : [b[0], b[2]]);
      const bone = [0, VERT[boneAt(q.off + 0.8)], 0], reach = rise(T, q.on, q.on + 0.55), l1 = ease(phase(T, q.off, q.off + 0.75)), l2 = pow(phase(T, q.off + 0.8, q.off + 1.6), 2);
      if (l1 > 0) b = between(b, bone, l1); if (l2 > 0) a = between(a, bone, l2);
      let pts = arcPoints(a, b, S, q.seed, { amp: q.amp * (1 + 0.5 * sin(PI * l1)), rise: q.up * (1 - l1), n: q.n }); if (reach < 1) pts = pts.slice(0, max(3, floor(pts.length * reach)));
      out.push({ pts, w: q.w * (1 - 0.45 * hush(T)), al: (1 - 0.35 * hush(T)) * (0.82 + 0.18 * sin(S * 1.1 + i)) * (1 - 0.5 * e) * (1 - phase(T, q.off + 1.5, q.off + 1.7)), seed: q.seed, tw: q.tw, S, col: l1 > 0.5 ? gold : blue, a: i, end: b, ground: !!q.floor });
    });
    // seen from above, the storm draws the key's own bolt
    if (e > 0) BOLT.forEach((p, i) => { const n = BOLT[(i + 1) % 7], u = clamp(e * 7 - i, 0, 1); if (u > 0) out.push({ pts: arcPoints([p[0], 330, p[1]], between([p[0], 330, p[1]], [n[0], 330, n[1]], u), S, 700 + i * 7, { amp: 0.055, n: 26 }), w: 6, al: min(1, e * 2), seed: 700 + i, tw: 2, S, col: gold, a: i, end: null }); });
    return out;
  }
  const powerOf = (T, i) => (1 - 0.55 * hush(T)) * rise(T, woke(i), woke(i) + 2.4) * (1 - rise(T, PULL + 2 + i * 0.75, PULL + 4 + i * 0.75));
  const leanOf = (T, i) => (i === 6 ? -0.085 : i === 1 ? 0.06 : 0) * (T > PULL + 8 ? 1 - Math.exp(-(T - PULL - 8) * 2.2) * cos((T - PULL - 8) * 5) : 0);

  const hush = T => rise(T, FREEZE + 0.1, FREEZE + 1.6) * (1 - rise(T, PULL - 0.4, PULL + 1.5));
  // ---- Light. ----
  const dim = keysOf([[0, 0], [2.4, 0.15], [LEAP, 0.17], [ACT2, 0.2], [ACT2 + 30, 0.3], [FREEZE, 0.36], [PULL, 0.33], [FULL, 0.1], [FULL + 5, 0.13], [LIT, 0.12], [LIT + 2.5, 0.17]]);
  const rage = keysOf([[LEAP + 1, 0], [ACT2, 0.18], [ACT2 + 9, 0.42], [ACT2 + 25, 0.86], [FREEZE, 1.05], [PULL + 1, 0.95], [FULL - 1, 0.03], [FULL, 0]]);
  function lighting(T, first, spark) {
    const S = storm(T), pts = [];
    if (first && spark) pts.push({ at: [spark[0], spark[1] + 10, spark[2] + 26], col: '#a9d0ff', power: 0.95 * rise(T, BORN, BORN + 0.7) * (1 - rise(T, LADDER - 0.3, LADDER + 0.3)), reach: 90 });
    if (first) {
      // A warm work light across the left edge and a cool reflection from the leaded windows.
      pts.push({ at: bench(U0 - 124, 217, 184), col: '#ffb464', power: 0.86, reach: 210 },
        { at: bench(U1 + 30, 300, 92), col: '#89cfff', power: 0.52, reach: 178 });
      const all = [0, 1, 2, 3, 4, 5].reduce((a, i) => a + lampOn(T, i) / 6, 0), c1 = closed(T);
      if (c1 > 0) pts.push({ at: bench(U0, BH + 140, 170), col: '#bcd6ff', power: 0.55 * gate(T, THROW, THROW + 0.4, THROW + 1.6, THROW + 4) + 0.16 * c1, reach: 150 });
      pts.push({ at: bench(U1, BH + 90, 150), col: '#ff8fd0', power: 0.6 * ballOn(T), reach: 120 }, { at: bench(U2, BH + 110, 150), col: '#9dffd0', power: 0.3 * dialOn(T, 1), reach: 110 }, { at: bench(U3 - 10, BH + 84, 140), col: warm, power: 0.95 * all, reach: 230 });
      const j = gate(T, LADDER, LADDER + 0.5, LEAP + 5, LEAP + 6); if (j > 0) { const q = CLIMBS.findLast(([a]) => T >= a) || CLIMBS[0], u = clamp(phase(T, ...q), 0, 1); pts.push({ at: bench(U4, BH + 70 + RODH * u * u, 160), col: '#8fc0ff', power: 0.95 * j, reach: 240 }); }
      const intro = gate(T, 0.3, 2.4, 8, 13); if (intro > 0) pts.push({ at: bench(U0 - 60, BH + 260, 420), col: '#7f9cd8', power: 0.7 * intro, reach: 320 });
      const leave = 1 - rise(T, LEAP + 4, LEAP + 8.8); for (const q of pts) q.power *= leave; // the camera has turned its back on the bench
    }
    const r = rage(T) * (1 - 0.35 * hush(T)); if (r > 0) for (const [i, [x, z]] of [[-430, -430], [430, -430], [430, 430], [-430, 430]].entries()) pts.push({ at: [x, 560, z], col: '#86b6ff', power: r * (0.92 + 0.5 * drift(S * 0.9, 300 + i)), reach: 430 });
    let h = 0; for (let j = 0; j < 12; j++) h += heatOf(T, j) / 12;
    if (h > 0) { const calm = 1 - 0.55 * rise(T, FULL + 1, FULL + 6); pts.push({ at: [0, MID + 20, -90], col: '#ffd890', power: 1.25 * h * calm, reach: 300, own: true }); }
    if (T > SPARK && spark && T < LIT + 0.6) pts.push({ at: [spark[0], spark[1] + 22, spark[2] - 20], col: '#a9d0ff', power: 0.8 * gate(T, SPARK, SPARK + 1, LIT + 0.1, LIT + 0.6), reach: 80 });
    // Light the slate and the edges of the wreckage, without adding a moving source in the storm.
    const reveal = rise(T, FULL - 2.2, FULL + 2);
    if (reveal > 0) pts.push({ at: [0, 620, 820], col: '#ffc474', power: 0.8 * reveal, reach: 610 },
      { at: [-370, 230, -236], col: '#7bafff', power: 0.8 * reveal, reach: 475 });
    const w = rise(T, LIT + 0.1, LIT + 2.2); if (w > 0) pts.push({ at: [BULB[0] - 6, BULB[1] + 14, BULB[2] - 44], col: warm, power: 1.05 * w, reach: 150 });
    return lamps({ sky: '#6f8cc8', ground: '#2a2430', amb: dim(T), rim: '#a8c4ff', env: 0.7, points: pts.filter(q => q.power > 0.012) });
  }

  // ---- The camera: one long move, eased through its places. ----
  const from = (u, y, w, u1, y1, w1, f = 700) => [bench(u, y, w), bench(u1, y1, w1), f], at = (p, q, f = 700) => [p, q, f];
  const PATH = [[0, ...from(U0 + 14, 196, 292, U0 + 14, 190, 50)], [THROW + 0.6, ...from(U0 + 14, 196, 276, U0 + 14, 190, 50)], [BORN + 0.4, ...from(U0 + 40, 176, 250, U0 + 40, 160, 60)], [BORN + 3.4, ...from(U1 - 24, 176, 262, U1 - 20, 160, 70)], [BALL + 1, ...from(U1, 178, 196, U1, 172, 70)], [BALL + 3.6, ...from(U1 + 16, 178, 204, U1 + 12, 170, 70)],
    [DIALS[0], ...from(U2 - 30, 172, 236, U2 - 10, 152, 70)], [DIALS[2] + 0.4, ...from(U2 + 30, 176, 246, U2 + 34, 156, 70)], [LAMPS + 1.4, ...from(U3 - 50, 176, 262, U3 - 34, 158, 80)], [LAMPS + 5.2, ...from(U3 + 34, 186, 290, U3 + 30, 172, 80)], [LADDER + 1.6, ...from(U4 - 60, 232, 392, U4 - 14, 258, 70)], [LADDER + 6, ...from(U4 - 78, 262, 404, U4 - 16, 280, 70)], [LEAP + 0.5, ...from(U4 - 110, 282, 420, U4 - 40, 372, 170)],
    [LEAP + 3.4, ...at([-130, 300, -800], [-250, 560, -420])], [LEAP + 7, ...at([-30, 340, -905], [-60, 470, 100], 640)], [ACT2, ...at([0, 366, -945], [0, 372, 0], 640)], [ACT2 + 2, ...at([0, 370, -930], [0, 380, 0], 640)],
    [ACT2 + 7, ...at([-120, 330, -700], [-190, 520, 200], 660)], [ACT2 + 12, ...at([-330, 330, -330], [180, 540, 260], 660)], [ACT2 + 16.5, ...at([-330, 250, -430], [120, 420, 130], 680)], [ACT2 + 20, ...at([-330, 44, -560], [-240, 88, 60], 660)], [ACT2 + 26, ...at([-296, 38, -520], [-190, 92, 60], 660)],
    [ACT2 + 31, ...at([-60, 200, -500], [30, 390, 40], 680)], [ACT2 + 36, ...at([270, 380, -410], [-40, 430, 40], 680)], [ACT2 + 40, ...at([120, 900, -330], [10, 260, 0], 620)], [ACT2 + 43.5, ...at([0, 1390, -70], [0, 0, -8], 560)], [ACT2 + 48, ...at([0, 1370, -60], [0, 0, -6], 560)], [ACT2 + 52.5, ...at([10, 860, -330], [0, 380, 0], 640)],
    [ACT3 + 1, ...at([30, 500, -430], [0, 430, 0])], [FREEZE, ...at([0, 450, -470], [0, 424, 0])], [FREEZE + 3.6, ...at([-200, 350, -500], [40, 420, 60])], [FREEZE + 7.4, ...at([-330, 250, -330], [70, 440, 60])], [PULL, ...at([-130, 390, -540], [0, 424, 0])], [PULL + 6, ...at([0, 440, -640], [0, 424, 0])], [FULL, ...at([0, 432, -560], [0, 424, 0])],
    [FULL + 4.4, ...at(ALIGN, [0, MID, 0], 980)], [FULL + 7.8, ...at(ALIGN, [0, MID, 0], 980)], [SPARK + 1.6, ...at([-40, 92, -560], [10, 250, -40])], [SPARK + 5, ...at([72, 84, -500], [50, 238, -40])], [LIT, ...at([96, 86, -446], [62, 236, -40])], [END, ...at([98, 90, -428], [62, 240, -40])]];
  function lens(T) {
    let i = 0; while (i < PATH.length - 2 && T >= PATH[i + 1][0]) i++;
    const a = PATH[max(0, i - 1)], b = PATH[i], d = PATH[i + 1], e = PATH[min(PATH.length - 1, i + 2)], h = d[0] - b[0], u = clamp((T - b[0]) / h, 0, 1), uu = u * u, u3 = uu * u;
    const go = (p, q, r, s) => { const same = q === r, m0 = same || a === b ? 0 : (r - p) / (d[0] - a[0]) * h, m1 = same || d === e ? 0 : (s - q) / (e[0] - b[0]) * h, lim = (m, x) => x * m <= 0 ? 0 : abs(m) > 3 * abs(x) ? 3 * x : m; const x = r - q; return (2 * u3 - 3 * uu + 1) * q + (u3 - 2 * uu + u) * lim(m0, x) + (3 * uu - 2 * u3) * r + (u3 - uu) * lim(m1, x); };
    return { at: [0, 1, 2].map(k => go(a[1][k], b[1][k], d[1][k], e[1][k])), to: [0, 1, 2].map(k => go(a[2][k], b[2][k], d[2][k], e[2][k])), f: go(a[3], b[3], d[3], e[3]) };
  }

  // ---- One frame of the room at T, on the plane behind the key (b) and the one in front (c). ----
  function scene(b, c, T, X, Y, view) {
    const s = view || lens(T), P = space.aim(s.at, s.to, 0, { f: s.f, near: 8 }), first = T < LEAP + 9, items = [];
    const spark = T < LADDER + 0.3 ? along(stops, max(T, BORN)) : T > SPARK - 1 ? along(lastStops, max(T, SPARK)) : null, L = lighting(T, first, spark && (T >= BORN || T > SPARK) ? (T < BORN ? null : spark) : null), B = beams(L, P.pos);
    if (LITE) { VIEW.x0 = -X - 12; VIEW.y0 = -Y - 12; VIEW.x1 = X + 12; VIEW.y1 = Y + 12; VIEW.px = b.getTransform().a; VIEW.fine = 11 / VIEW.px; }
    box(b, -X - 60, -Y - 60, 2 * X + 120, 2 * Y + 120, '#04050a');
    const S = storm(T), deepIn = T > LEAP - 1;
    ground(b, P, B, phase(T, LEAP + 2.4, ACT2 + 1) * (1 - rise(T, PULL + 5, PULL + 9)), rise(T, ACT2 + 26, ACT2 + 40) * (1 - rise(T, PULL + 5, PULL + 9)));
    if (!off('walls')) walls(b, P, B, X, Y); blackboard(b, P, B, L); chalkLight(b, P, T);
    if (deepIn) for (const [x, z] of BOW) spill(b, P, [x, 0.6, z], 150, '#02030a', 0.6, 'source-over');
    spill(b, P, [0, 0.6, 0], 260, '#02030a', 0.55, 'source-over');
    const net = T >= ACT2 + 1 && !off('arcs') ? web(T) : [];
    const pool = rage(T); if (pool > 0.05) for (const [x, z] of BOW) spill(b, P, [x * 0.86, 1, z * 0.86], 300, blue, 0.16 * pool);
    for (const q of net) { mirrored(b, P, q.pts, q.w, q.al * 0.8, q.col); if (q.ground && q.end) spill(b, P, [q.end[0], 1.2, q.end[2]], 150, blue, 0.6 * q.al * rise(T, 0, 1)); }
    let rain = null; if (T > LEAP + 3) { simulate(); if (!off('sparks')) { rain = sparks(b, P, T, X, Y, items); rain.floor(b); } }
    let heat = heatOf(T, 0); if (heat > 0) spill(b, P, [0, STEP + 1, 0], 330, gold, 0.3 * heat);

    const seen = (x, y, z, r) => { const v = P.view([x, y, z]); return v[2] > -r && abs(v[0]) * P.f < (max(0, v[2]) + r) * X * 1.12 + r * P.f && abs(v[1]) * P.f < (max(0, v[2]) + r) * Y * 1.12 + r * P.f; };
    const far = (x, y, z) => hypot(P.pos[0] - x, P.pos[1] - y, P.pos[2] - z);
    if (deepIn && !off('coils')) for (let i = 0; i < 8; i++) { const [x, z] = BOW[i]; if (T > LIT + 3 && z < -500) continue; /* behind us by now, and in the way as we back out */ if (seen(x, 350, z, 420)) items.push({ d: far(x, min(P.pos[1], 600), z), draw: () => pillar(b, P, B, L, i, T, powerOf(T, i), leanOf(T, i)) }); }
    if (deepIn) {
      TABLES.forEach((q, i) => {
        if (!seen(q.x, 50, q.z, 220)) return; const fly = i === 1 ? rise(S, ACT2 + 28, ACT2 + 36) : 0, u = i === 1 ? max(0, T - PULL - 8.2) : 0, h = 62 * fly, tip = u > 0 ? 1.5 * ease(clamp(u / 0.7, 0, 1)) + 0.05 * Math.exp(-max(0, u - 0.7) * 5) * sin(max(0, u - 0.7) * 16) : 0.2 * fly * (1 + 0.3 * sin(S));
        const place = { at: [q.x, u > 0 ? fall(h, u) + 62 * ease(clamp(u / 0.7, 0, 1)) : h, q.z], turn: [tip, q.a, 0] };
        items.push({ d: far(q.x, 60, q.z), draw: () => { spill(b, P, [q.x, 0.7, q.z], 190, '#02030a', 0.5, 'source-over'); draw(b, P, once('table' + i, () => tableMesh(q.w, q.d, q.h)), place, L, { beams: B }); } });
      });
      for (const o of LOOSE) { const p = whereIs(o, T); if (seen(...p.at, 60)) items.push({ d: far(...p.at), draw: () => draw(b, P, once(o.kind, () => TOOLKIT[o.kind]()), p, L, { beams: B, seam: far(...p.at) > 480 ? 0 : 1.1 }) }); }
      items.push({ d: far(0, 20, 0) + 40, draw: () => {
        draw(b, P, once('pedestal', pedestal), {}, L, { beams: B });
        sill(b, P, T);
      } });
      items.push({ d: far(0, 380, 0), draw: () => { draw(b, P, once('cradle', cradleMesh), {}, L, { beams: heat > 0 ? beams({ ...L, points: L.points.filter(q => !q.own) }, P.pos) : B }); backbone(b, P, B, L, T); } });
      if (T > PULL + 6) { const on = rise(T, LIT + 0.1, LIT + 2); items.push({ d: far(...BULB) - 4, draw: () => upright(b, P, BULB, g => { g.rotate(0.42); filament(g, on); g.fillStyle = fade(g, -9, 0, 9, 0, '#361810', '#ffc86a', '#804316', '#ffde8d'); g.fillRect(-9, 24, 18, 14);
        for (let i = 0; i < 4; i++) line(g, [[-9, 27 + i * 3.5], [9, 25 + i * 3.5]], '#663715', 1.2); }, [1, 0, 0]) }); }
      for (const q of net) { wire(items, b, P, q.pts, q.w, q.al, q.col, q.col === gold ? '#ff9a3c' : violet); for (const [t, k] of twigs(q.pts, q.S, q.seed, q.tw, 150)) wire(items, b, P, t, q.w * 0.42, q.al * k, q.col, q.col === gold ? '#ff9a3c' : violet, 8, true); }
    }
    if (T < LEAP + 8.8) items.push({ d: far(0, 100, -1060) + (T > LEAP + 2 ? 0 : 900), draw: () => { const more = []; workbench(b, P, B, L, T, more); paintAll(more); } });
    paintAll(items);
    for (const q of net) { const p = q.end && P.proj(q.end), o = P.proj(q.pts[0]); for (const e of [p, o]) if (e && e[2] > 50) glowing(c, () => glow(c, e[0], e[1], 46 * P.f / e[2], q.col, 0.55 * q.al)); }
    if (T > LIT + 0.1) {
      const p = P.proj(BULB), lit = rise(T, LIT + 0.1, LIT + 2);
      if (p) glowing(c, () => {
        glow(c, p[0], p[1], 108 * P.f / p[2], '#ff9628', 0.33 * lit);
        glow(c, p[0], p[1], 31 * P.f / p[2], '#ffdf76', 0.38 * lit);
      });
    }
    if (T >= FULL - 3 && T < SPARK + 6) smoke(b, P, T);
    rain?.front(c);
    if (T >= FULL && T < FULL + 4) { const u = phase(T, FULL, FULL + 3.4); glowing(c, () => { space.ringOn(c, P, 0, 0, 150 + 1000 * ease(u), rgba(gold, 0.55 * (1 - u)), 9 * (1 - u) + 1, 3, 64); }); }
    // the bones take in what reaches them
    if (T > PULL && T < FULL + 1.6) { const y = VERT[boneAt(T)], p = P.proj([0, y, -10]), a = gate(T, PULL + 0.6, PULL + 2.4, FULL - 0.4, FULL + 1.6); if (p) glowing(c, () => { const k = P.f / p[2]; glow(c, p[0], p[1], 150 * k, gold, 0.5 * a); glow(c, p[0], p[1], 50 * k, '#fff3cf', 0.7 * a); }); }
    return { P, spark };
  }
  // Thin smoke off the dead coils, and the dust that comes down.
  function smoke(c, P, T) {
    const pics = once('smoke', () => [0, 1, 2].map(i => puff(i * 7 + 2, { hi: '#7c8496', mid: '#4a5060', lo: '#181b26', from: [0.4, 1] })));
    BOW.forEach(([x, z], i) => { for (let j = 0; j < 4; j++) { const u = kit.canvas.frac(T * 0.16 + j / 4 + noise(i)), a = gate(T, FULL - 2.5 + i * 0.3, FULL + i * 0.3, SPARK + 1, SPARK + 6) * sin(PI * u) * 0.3, p = P.proj([x + 30 * sin(u * 4 + i) + leanOf(T, i) * TOP, TOP + 30 + 260 * u, z]); if (p && a > 0.01 && p[2] > 80) billow(c, pics[(i + j) % 3], p[0], p[1], (40 + 80 * u) * P.f / p[2], a, u * 2 + j); } });
  }
  function finish(c, X, Y, T) { // darker corners, and motes of dust in whatever light there is
    const r = hypot(X, Y), g = c.createRadialGradient(0, 0, r * 0.45, 0, 0, r * 1.04); g.addColorStop(0, 'rgba(2,3,9,0)'); g.addColorStop(1, 'rgba(2,3,9,.62)'); c.fillStyle = g; c.fillRect(-X - 60, -Y - 60, 2 * X + 120, 2 * Y + 120);
    for (let i = 0; i < 46; i++) { const x = (kit.canvas.frac(dice(i * 4) + T * 0.006 * (1 + dice(i))) * 2 - 1) * X, y = (kit.canvas.frac(dice(i * 4 + 1) - T * 0.004) * 2 - 1) * Y; disc(c, x, y, 1 + 2 * dice(i * 4 + 2), rgba('#cfe0ff', 0.05 + 0.1 * abs(sin(T * 0.6 + i)))); }
  }
  // Two knocks in the whole film: the switch going home and the last of the storm landing.
  const knock = T => 9 * gate(T, THROW - 0.02, THROW, THROW + 0.04, THROW + 0.45) + 8 * gate(T, FULL - 0.02, FULL, FULL + 0.05, FULL + 0.6);

  // ---- The three acts. ----
  // A stage whose frame is skipped, not the scene, when something throws (the pixel scale under the first save stays).
  // from and to: the seconds of this act in which the room fills the screen, so that the page behind it can rest.
  function play(sc, ms, t0, frame, end, from = -1, to = 1e9) {
    let told = false;
    return sc.shoot(ms, (b, c, t) => {
      const T = t0 + t, j = knock(T);
      cover(t > from && t < to, t > ms / 1000 - 0.6 ? 1500 : 0);
      try { if (j > 0) for (const x of [b, c]) x.translate(sin(T * 73) * j, cos(T * 61) * j); frame(b, c, T); } catch (e) {
        for (const x of [b, c]) { for (let i = 0; i < 64; i++) x.restore(); x.save(); }
        if (!told) { told = true; root.console?.warn?.('Denziman: skipped a frame', e); }
      }
    }, end);
  }
  // Keeps the last picture of an act on the page until the next act's stage is up.
  let kept = null;
  function keep(...planes) {
    const page = pageLayer(); if (!page) return;
    const host = svgEl('foreignObject', { width: innerWidth, height: innerHeight }, page), pic = document.createElement('canvas');
    pic.width = planes[0].canvas.width; pic.height = planes[0].canvas.height; pic.style.cssText = 'width:100%;height:100%;display:block';
    for (const p of planes) pic.getContext('2d')?.drawImage(p.canvas, 0, 0);
    host.appendChild(pic); const drop = () => page.remove(); kept = drop; setTimeout(drop, 4000);
  }
  const release = () => { kept?.(); kept = null; };

  // What the scenes need, made before they need it. FIRST is for the first shot and is made in the moment before the room shows;
  // the rest, and the paths of the sparks, take a few thousandths of a second of each frame while the first act is quiet.
  const FIRST = [['bench', benchMesh], ['benchTop', topMesh], ['clutter', clutter], ['wall3', () => wallArt(3)], ['wall4', () => wallArt(4)], ['rods', rodMesh], ['rail', railMesh], ['sockets', sockets], ['dialBox', dialMesh], ['breaker', breakerMesh], ['ballBase', ballBase], ['jaws', jawMesh]];
  const LATER = [...[5, 2, 6, 1, 0, 7].map(k => ['wall' + k, () => wallArt(k)]), ...DIAL.flatMap((_, i) => [['scale' + i, () => scaleFace(i, false)], ['lit' + i, () => scaleFace(i, true)]]), ['board', boardArt], ['frame', boardFrame], ['crown', () => crownRing()], ['crownFar', () => crownRing(14, 7)], ['plinth', () => plinth()], ['plinthFar', () => plinth(9)], ['cradle', cradleMesh], ['pedestal', pedestal], ['bone', BONE],
    ...TABLES.map((q, i) => ['table' + i, () => tableMesh(q.w, q.d, q.h)]), ...TONES.map((q, i) => ['soft' + i, () => softDisc(q)]), ...Object.entries(TOOLKIT).map(([k, f]) => [k, () => f()])], TODO = [...FIRST, ...LATER];
  // One thing more, or false when all is ready. A new picture is laid down once, too small to see, so that it is really painted now.
  function prepare(c) {
    const job = TODO.find(([k]) => !made[k]);
    if (job) { const pic = once(...job); if (c && pic.getContext) c.drawImage(pic, 0, 0, 0.01, 0.01); return true; }
    if (!paths) simulate(12); return !paths;
  }
  function ahead(c, T) { const end = performance.now() + (T > 26 ? 12 : 4); while (prepare(c) && performance.now() < end); }
  async function charge({ rotor }) {
    const sc = theatre(), { X, Y, k, place, vector } = sc, r = rotor.getBoundingClientRect(), start = [(r.left + r.width / 2) / k - X, (r.top + r.height * 530 / 545) / k - Y], s0 = r.width / 240 / k;
    const key = vector(root.SentaiKeys.renderKey('denziman', 'after'), -124, -532, 240, 545); let last;
    await play(sc, ACT2 * 1000, 0, (b, c, T) => {
      last = [b, c]; const quiet = T < 0.34; // the room is still too faint to see: time to make what it shows
      if (quiet) prepare(b); else if (T > 2.4) ahead(b, T);
      const show = quiet ? 0 : rise(T, 0.2, 2), { P } = quiet ? { P: space.aim(lens(T).at, lens(T).to, 0, { f: lens(T).f, near: 8 }) } : scene(b, c, T, X, Y), h = P.proj(HINGE), jaw = P.proj(bench(U0, JAW, 66));
      if (show < 1 && !quiet) { b.globalAlpha = 1; b.save(); b.globalCompositeOperation = 'destination-in'; b.globalAlpha = show; b.fillStyle = black; b.fillRect(-X - 60, -Y - 60, 2 * X + 120, 2 * Y + 120); b.restore(); }
      if (h && jaw && T < LEAP + 1.5 && abs(h[0]) < X * 3) {
        // the key: down into the hinge leaning over, then thrown upright between the jaws
        const z = KS * P.f / h[2], go = rise(T, 0.5, 3.4), push = rise(T, 3.5, 4.1), swing = pow(phase(T, 4.9, THROW), 2.4), rest = T > THROW ? 0.035 * Math.exp(-(T - THROW) * 9) * cos((T - THROW) * 40) : 0;
        const p = [lerp(start[0], h[0] + (1 - push) * 34, go), lerp(start[1], h[1] - (1 - push) * 26, go) - 120 * sin(PI * go)], an = 0.98 * rise(T, 1.2, 3.2) * (1 - swing) - rest;
        place(key, ...p, lerp(s0, z, go), an, 1);
        c.save(); draw(T > THROW - 0.08 ? c : b, P, once('jaws', jawMesh), { at: bench(U0, JAW, 66), turn: HALF }, lighting(T, true, null), {}); c.restore();
        const hot = gate(T, THROW - 0.05, THROW + 0.1, THROW + 1.7, THROW + 2.9), m = P.f / jaw[2];
        if (hot > 0) glowing(c, () => {
          for (const d of [-1, 1]) for (let i = 0; i < 3; i++) { // current crawls from the jaws over the key's edges
            const n = 31 + i * 7 + d, side = [[d * 15, 0], [d * 13, -26 - i * 10], [d * 34, -70 - i * 14], [d * (33 - i * 6), -118 - i * 7]], q = []; for (let j = 0; j < side.length - 1; j++) for (let e = 0; e < 7; e++) { const u = e / 7; q.push([jaw[0] + m * (lerp(side[j][0], side[j + 1][0], u) + 9 * drift2((j * 7 + e) * 0.9, T * 11, n)), jaw[1] + m * (lerp(side[j][1], side[j + 1][1], u) + 7 * drift2((j * 7 + e) * 0.9, T * 11, n + 90))]); }
            channel(c, q, 0.9 * m, hot * (0.6 + 0.4 * sin(T * 3 + n)), blue, violet);
          }
          glow(c, jaw[0], jaw[1], 60 * m, blue, 0.8 * hot); glow(c, jaw[0], jaw[1], 22 * m, white, 0.8 * hot);
        });
        const bolt = gate(T, THROW + 0.2, THROW + 1.6, LEAP, LEAP + 1); if (bolt > 0) { const q = [h[0], h[1] - z * 422]; glowing(c, () => { glow(c, ...q, z * 150, gold, 0.42 * bolt); glow(c, ...q, z * 60, '#fff3cf', 0.25 * bolt); }); }
        // chips of hot metal as it closes
        const u = T - THROW; if (u > 0 && u < 1.5) glowing(c, () => { for (let i = 0; i < 70; i++) { const an2 = -PI * dice(i + 40), v = 60 + 210 * dice(i + 41), life = 0.5 + dice(i + 42); if (u > life) continue; const f = q => [jaw[0] + m * cos(an2) * v * q, jaw[1] + m * (sin(an2) * v * q + 170 * q * q)]; line(c, [f(u), f(max(0, u - 0.05))], rgba(i % 3 ? '#ffd890' : ice, 1 - u / life), (1 + dice(i)) * m * 0.55); } });
      } else place(key, 0, 0, 0.001, 0, 0);
      if (T > BORN && T < LADDER + 0.15) littleOne(c, P, stops, T, rise(T, BORN, BORN + 0.5) * (1 - gate(T, BALL + 0.1, BALL + 0.6, BALL + 3.4, BALL + 3.8)), 0.62);
      if (!quiet) finish(c, X, Y, T);
    }, undefined, 2.1).finished;
    if (last) keep(...last);
  }

  function trail({ pieces, duration }) {
    const sc = theatre(), { X, Y } = sc; for (const p of pieces) p.style.visibility = 'hidden';
    let firstOne = true, last; const span1 = ACT3 - ACT2;
    const job = play(sc, duration, 0, (b, c, t) => { last = [b, c]; if (firstOne) { firstOne = false; release(); } const T = ACT2 + t * span1 / (duration / 1000); scene(b, c, T, X, Y); finish(c, X, Y, T); }, () => { for (const p of pieces) p.style.visibility = ''; });
    return () => { if (last) try { keep(...last); } catch { /* the stage has already gone */ } job.stop(); };
  }

  async function land({ robot }) {
    const sc = theatre(), { X, Y, k } = sc; let firstOne = true;
    const fit = () => { const m = robot?.getScreenCTM?.(); if (!m) return { at: ALIGN, to: [0, MID, 0], f: 700 }; const s = m.a / k / RS, d = 700 / s, x = (m.e + 200 * m.a) / k - X, y = (m.f + 188.5 * m.d) / k - Y, p = [-x / s, MID + y / s, -d]; return { at: p, to: [p[0], p[1], 0], f: 700 }; };
    await play(sc, (END - ACT3) * 1000, ACT3, (b, c, T) => {
      if (firstOne) { firstOne = false; release(); }
      let view = lens(T); const home = rise(T, LIT + 4.2, LIT + 7.4); if (home > 0) { const q = fit(); view = { at: between(view.at, q.at, home), to: between(view.to, q.to, home), f: lerp(view.f, q.f, home) }; }
      b.globalAlpha = c.globalAlpha = 1 - rise(T, LIT + 6.9, END - 0.1);
      const { P } = scene(b, c, T, X, Y, view);
      if (T > SPARK && T < LIT + 0.6) littleOne(c, P, lastStops, T, rise(T, SPARK, SPARK + 1) * (1 - rise(T, LIT + 0.1, LIT + 0.6)), 0.8);
      finish(c, X, Y, T);
    }, undefined, -1, LIT + 6.3 - ACT3).finished;
  }

  const flight = { duration: (ACT3 - ACT2) * 1000, wake: false, trail, land };
  themes.denziman = {
    models: LITE ? 'light' : 'full',
    bench: { covers: true, moments: [5, 32, 44, 70, 84, 94, 112, 124, 148], layers: { sparks: [70, 84, 94, 112, 124], arcs: [70, 84, 94, 112], walls: [5, 32, 44, 70, 84, 94, 112, 124, 148], coils: [44, 84, 94, 148] }, ready: () => { while (prepare()); } },
    get charge() { return reduced() ? undefined : charge; },
    get flight() { return reduced() ? undefined : flight; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
