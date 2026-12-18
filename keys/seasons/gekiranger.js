// Gekiranger (2007) — Beast Eyes. Juken is kung fu that copies animals. The good school runs on Geki, bright energy from a
// good heart; the rival school, Rin Juken Akugata, runs on Rinki, dark energy that grows out of people's pain. A wild boy
// raised by tigers jumps off a mountain after a crashing plane, finds a mantis fighter tearing up a city, shields a crying
// girl and roars, and the roar wakes his Geki Changer. The key's three claw marks are the three: tiger, cheetah, jaguar.
// Thread: the beasts are 3D animals built from hundreds of sparks of energy (warm Geki against cold violet Rinki), and
// eyes open all through the key, the tiger's in the mist, the villains', the team's and last the robot's sensors. Every
// change of scene is a three-claw slash that tears the picture open onto the next place.
// Act 1: the wild boy, from the misty cliffs to the city and the roar. Act 2: the three beasts carry the two sensors
// across the city. Act 3: the dojo under the company, where the sensors open like beast eyes.
(function (root) {
  'use strict';
  const { themes, svgEl, pageLayer, lerp, clamp, mix: tint } = root.SentaiKeyTurnKit;
  const { tau, phase, rise, gate, noise, mix, polar, line, poly, disc, fade, glow, theatre, box, ring, label,
    frac, rgba, light, deep, curve, cloud, bolt, streaks, puffs, ribbon } = root.SentaiKeyTurnKit.canvas;
  const { aim: lensAim, face, seg, vfade, depthKey: dd, farPoint, paint, solid, blocks, inView } = root.SentaiKeyTurnKit.canvas.space;
  const { sin, cos, PI, abs, min, max, floor, hypot, atan2, sqrt } = Math;
  const F = 700, lens = { f: F, near: 6 };
  const aim = (pos, at, roll = 0) => lensAim(pos, at, roll, lens);
  const mix3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
  const add3 = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
  const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const bank = (ctxs, roll) => { for (const x of ctxs) { x.save(); x.rotate(roll); } };
  const unbank = ctxs => { for (const x of ctxs) x.restore(); };
  const sides = [-1, 1];

  // The three, in mark order: cheetah (left mark), tiger (middle, red), jaguar (right mark).
  const red = '#ff3a24', yellow = '#ffd23c', blue = '#3c9dff', gold = '#ffc559', white = '#fff8ee', hot = '#fff2c8';
  const violet = '#8a3cff', sensor = '#5cff9a', grey = '#a8a4b4';
  const KIND = {
    tiger: { cols: ['#c81e10', '#ff6a1a', '#ffe7a0'], L: 150, R: 56, H: 130, leg: [54, 52], head: 44, tail: 150, mark: 1 },
    cheetah: { cols: ['#c88a00', '#ffd23c', '#fff8c8'], L: 150, R: 44, H: 146, leg: [64, 62], head: 34, tail: 160, mark: 0 },
    jaguar: { cols: ['#0c46b8', '#3c9dff', '#dcf2ff'], L: 136, R: 56, H: 122, leg: [50, 48], head: 40, tail: 130, mark: 2 },
  };
  const TEAM = ['cheetah', 'tiger', 'jaguar'], TEAMCOL = [yellow, red, blue];

  // ---- Cameras: a list of [time, position, look-at] keys, eased through with Hermite curves so moves never stop dead. ----
  function track(keys, t, idx) {
    const n = keys.length;
    if (t <= keys[0][0]) return keys[0][idx];
    if (t >= keys[n - 1][0]) return keys[n - 1][idx];
    let i = 0;
    while (keys[i + 1][0] < t) i++;
    const t0 = keys[i][0], t1 = keys[i + 1][0], u = (t - t0) / (t1 - t0), p0 = keys[i][idx], p1 = keys[i + 1][idx];
    const pv = keys[max(0, i - 1)], nx = keys[min(n - 1, i + 2)], hold = hypot(...sub3(p1, p0)) < 1;
    const m0 = hold ? [0, 0, 0] : sub3(p1, pv[idx]).map(v => v / max(0.01, t1 - pv[0]) * (t1 - t0));
    const m1 = hold ? [0, 0, 0] : sub3(nx[idx], p0).map(v => v / max(0.01, nx[0] - t0) * (t1 - t0));
    const h00 = 2 * u * u * u - 3 * u * u + 1, h10 = u * u * u - 2 * u * u + u, h01 = -2 * u * u * u + 3 * u * u, h11 = u * u * u - u * u;
    return [0, 1, 2].map(k => h00 * p0[k] + h10 * m0[k] + h01 * p1[k] + h11 * m1[k]);
  }
  const cam = (keys, t, roll = 0) => aim(track(keys, t, 1), track(keys, t, 2), roll);

  // ======================================================================================================================
  // ---- Energy beasts. Each is a cloud of about 330 points on a skeleton (torso, head and ears, four two-part legs, a
  // tail), posed in 3D every frame (a rotary gallop, a leap, a stand), drawn as additive sparks batched by brightness,
  // with flame licks off the back, wisps streaming behind, a glow at the chest and eyes that open. ----
  const SHAPES = {};
  function shape(kind) {
    if (SHAPES[kind]) return SHAPES[kind];
    const pts = [], seed = kind.length * 101;
    const sph = i => { const u = noise(i + seed) * 2 - 1, an = noise(i + seed + 1) * tau, r = sqrt(1 - u * u); return [r * cos(an), u, r * sin(an)]; };
    for (let i = 0; i < 150; i++) { const d = sph(i * 3), rr = 0.72 + 0.28 * noise(i + seed + 2); pts.push({ part: 0, o: d.map(v => v * rr), k: noise(i + seed + 3) }); }
    for (let i = 0; i < 46; i++) { const d = sph(i * 3 + 500), rr = 0.7 + 0.3 * noise(i + seed + 4); pts.push({ part: 1, o: d.map(v => v * rr), k: noise(i + seed + 5) }); }
    for (let i = 0; i < 14; i++) pts.push({ part: 1, ear: i < 7 ? -1 : 1, u: (i % 7) / 6, k: 0.6 + 0.4 * noise(i + seed + 6) });
    for (let i = 0; i < 26; i++) pts.push({ part: 2, u: i / 25, o: [0, noise(i + seed + 7) - 0.5, noise(i + seed + 8) - 0.5], k: noise(i + seed + 9) });
    for (let l = 0; l < 4; l++) for (let i = 0; i < 24; i++) {
      const an = noise(i + l * 40 + seed + 10) * tau;
      pts.push({ part: 3 + l, u: (i % 12) / 11 * 0.98 + (i >= 12 ? 0.01 : 0), o: [cos(an), sin(an)], k: noise(i + l * 40 + seed + 11) });
    }
    // brightness bins: 0 deep, 1 base, 2 hot; markings (stripes, spots, rosettes) push points to hot.
    for (const p of pts) {
      let b = p.k < 0.32 ? 0 : p.k < 0.8 ? 1 : 2;
      if (p.part === 0) {
        if (kind === 'tiger' && sin(p.o[0] * 9 + p.o[2] * 2) > 0.72 && p.o[1] > -0.4) b = 2;
        if (kind === 'cheetah' && noise(floor(p.o[0] * 6) * 7 + floor(p.o[1] * 4) * 3 + floor(p.o[2] * 4)) > 0.7) b = 2;
        if (kind === 'jaguar' && abs(hypot(frac(p.o[0] * 3) - 0.5, frac(p.o[2] * 3 + p.o[1]) - 0.5) - 0.3) < 0.08) b = 2;
      }
      p.bin = b;
    }
    return (SHAPES[kind] = pts);
  }
  // A pose: phase (gallop cycle, radians), leap (0..1 stretched out in the air), stand (0..1 sitting up, chest high), and
  // per-leg angles derived from them. Returns a function mapping a skeleton point to beast-local [x, y, z] (x forward).
  function poser(kind, g) {
    const K = KIND[kind], L = K.L, R = K.R, H = K.H, [l1, l2] = K.leg;
    const ph = g.phase || 0, lp = g.leap || 0, st = g.stand || 0, run = g.run ?? 1;
    const bob = (14 * sin(2 * ph) * run) * (1 - lp), flex = 0.09 * sin(ph) * run * (1 - lp);
    const legA = j => {
      const front = j < 2, off = j % 2 ? 0.45 : 0, sw = 0.8 * sin(ph + (front ? 0 : PI) + off) * run;
      const leapA = front ? 1.15 : -1.05, standA = front ? 0.05 : 0.5;
      return lerp(lerp(sw, standA, st), leapA, lp);
    };
    const legs = [0, 1, 2, 3].map(j => {
      const front = j < 2, side = j % 2 ? 1 : -1, a = legA(j);
      const hip = [front ? L * 0.62 : -L * 0.66, H - R * 0.35 + bob * 0.5 + (front ? st * 40 : -st * 50), side * R * 0.62];
      const bend = (front ? -1 : 1) * (0.35 + 0.35 * max(0, sin(ph + (front ? 0.8 : PI + 0.8))) * run * (1 - lp) + 0.25 * lp + 0.9 * st * (front ? 0 : 1));
      const knee = [hip[0] + l1 * sin(a), hip[1] - l1 * cos(a), hip[2]];
      const paw = [knee[0] + l2 * sin(a + bend), knee[1] - l2 * cos(a + bend), knee[2]];
      return { hip, knee, paw, r0: R * 0.42, r1: R * 0.2 };
    });
    const tilt = st * 0.5 - lp * 0.12;
    const spine = (x, y) => { const c0 = cos(tilt), s0 = sin(tilt); return [x * c0 - (y - H) * s0, H + (y - H) * c0 + x * s0]; };
    const headC = [L + K.head * 0.7, H + R * 0.55 + bob * 0.8 + 6 * sin(ph * 2 + 1) * run];
    return p => {
      if (p.part === 0) {
        const x = p.o[0] * L * (1 + flex * p.o[0]), y = H + p.o[1] * R * (1 - 0.18 * (p.o[0] > 0.5 ? 0 : 1)) + bob, z = p.o[2] * R * 0.9;
        const [sx, sy] = spine(x, y + (p.o[0] > 0.4 ? R * 0.15 * p.o[0] : 0));
        return [sx, sy, z];
      }
      if (p.part === 1) {
        const [hx, hy] = spine(headC[0], headC[1]);
        if (p.ear) { const u = p.u; return [hx - K.head * 0.25, hy + K.head * (0.75 + 0.5 * u), p.ear * K.head * (0.55 - 0.25 * u)]; }
        const o = p.o, muzzle = o[0] > 0.3 ? 1.25 : 1;
        return [hx + o[0] * K.head * 1.05 * muzzle, hy + o[1] * K.head * 0.85 - (o[0] > 0.5 ? 6 : 0), o[2] * K.head * 0.9];
      }
      if (p.part === 2) {
        const u = p.u, [bx, by] = spine(-L * 0.95, H + R * 0.25);
        const sway = sin(ph * 0.5 + u * 3 + (g.seed || 0)) * 40 * u;
        return [bx - K.tail * u * (1 - 0.3 * lp), by + 60 * u - 80 * u * u * (1 - lp) + p.o[1] * 10, sway + p.o[2] * 10];
      }
      const lg = legs[p.part - 3], u = p.u;
      const a = u < 0.5 ? lg.hip : lg.knee, b = u < 0.5 ? lg.knee : lg.paw, v = u < 0.5 ? u * 2 : u * 2 - 1;
      const r = lerp(lg.r0, lg.r1, u), x = lerp(a[0], b[0], v), y = lerp(a[1], b[1], v);
      const [sx, sy] = spine(x, y);
      return [sx + p.o[0] * r * 0.5, sy, a[2] + p.o[1] * r];
    };
  }
  // Beast-local point to world: heading yaw (0 faces +z), pitch (nose up), scale s, pos = the point under its belly.
  function placeBeast(o) {
    const cy = cos(o.yaw || 0), sy = sin(o.yaw || 0), cp = cos(o.pitch || 0), sp = sin(o.pitch || 0), s = o.s || 1, p = o.pos, rl = o.roll || 0;
    return q => {
      const x = q[0] * cp - q[1] * sp, y = q[0] * sp + q[1] * cp, z = q[2] * cos(rl) - y * sin(rl) * 0.3;
      return [p[0] + (x * sy + z * cy) * s, p[1] + y * s, p[2] + (x * cy - z * sy) * s];
    };
  }
  // Draw one energy beast. o: { kind, pos, yaw, pitch, s, phase, leap, stand, run, a (alpha), form (0..1 materialise from
  // o.from, a world point), eyes (0..1 open), vel (world units a second, for the wisps), cols (override), dark (Rinki) }.
  function beast(c, P, o, t) {
    const a = o.a ?? 1;
    if (a <= 0) return;
    const kind = o.kind, K = KIND[kind], cols = o.cols || K.cols, pts = shape(kind), pz = poser(kind, o), W = placeBeast(o);
    const form = o.form ?? 1, from = o.from, vel = o.vel || [0, 0, 0];
    const centre = W([0, K.H, 0]), cs = P.proj(centre);
    if (!cs) return;
    const kk = F / cs[2] * (o.s || 1);
    if (kk * K.L < 1.5) return;
    const bins = [[], [], []], wisps = [], licks = [];
    pts.forEach((p, i) => {
      let w = W(pz(p));
      if (form < 1) {
        const f = rise(form, noise(i + 70) * 0.55, noise(i + 70) * 0.55 + 0.45);
        if (f <= 0) return;
        if (from) { const sc = [from[0] + (noise(i + 71) - 0.5) * 120, from[1] + (noise(i + 72) - 0.2) * 160, from[2] + (noise(i + 73) - 0.5) * 120]; w = mix3(sc, w, f); }
      }
      const s = P.proj(w);
      if (!s) return;
      const r = clamp(F / s[2] * (o.s || 1) * (2 + 3 * p.k) * (p.bin === 2 ? 1.2 : 1), 0.5, 16) * (0.8 + 0.25 * sin(t * 11 + i));
      bins[p.bin].push(s[0], s[1], r);
      if (i % 3 === 0 && (vel[0] || vel[1] || vel[2])) { const e = P.proj(add3(w, vel, -(0.06 + 0.1 * noise(i + 74)))); if (e) wisps.push(s[0], s[1], e[0], e[1]); }
      if (p.part === 0 && p.o[1] > 0.55 && i % 2 === 0) licks.push(s[0], s[1], r, i);
    });
    c.save(); c.globalAlpha *= a; c.globalCompositeOperation = o.dark ? 'source-over' : 'lighter';
    glow(c, cs[0], cs[1], kk * K.L * 2.2, cols[1], 0.32);
    const chest = P.proj(W([K.L * 0.6, K.H + 10, 0]));
    if (chest) glow(c, chest[0], chest[1], kk * K.L * 1.1, cols[2], 0.35);
    // wisps streaming behind, in one stroke per beast
    if (wisps.length) {
      c.beginPath();
      for (let j = 0; j < wisps.length; j += 4) { c.moveTo(wisps[j], wisps[j + 1]); c.lineTo(wisps[j + 2], wisps[j + 3]); }
      c.strokeStyle = rgba(cols[1], 0.28); c.lineWidth = clamp(kk * 5, 0.8, 7); c.stroke();
    }
    // flame licks rising off the back
    if (licks.length) {
      c.beginPath();
      for (let j = 0; j < licks.length; j += 4) {
        const x = licks[j], y = licks[j + 1], r = licks[j + 2], i = licks[j + 3], h = r * (2.5 + 3 * frac(noise(i) + t * 1.7)), sw = r * sin(t * 6 + i);
        c.moveTo(x - r * 0.6, y); c.quadraticCurveTo(x + sw, y - h * 0.5, x + sw * 0.5, y - h); c.quadraticCurveTo(x + sw * 0.3, y - h * 0.4, x + r * 0.6, y);
      }
      c.fillStyle = rgba(cols[1], 0.42); c.fill();
    }
    // the body under the sparks: soft capsules along the skeleton so the animal reads at any size
    if (form > 0.3) {
      const J = q => { const s = P.proj(W(pz(q))); return s ? [s[0], s[1], F / s[2] * (o.s || 1)] : null; };
      const stroke = (pts, wd, col, al) => { const ok = pts.filter(Boolean); if (ok.length < 2) return; c.beginPath(); c.moveTo(ok[0][0], ok[0][1]); for (const p of ok) c.lineTo(p[0], p[1]); c.strokeStyle = rgba(col, al); c.lineWidth = max(1, wd * ok[0][2]); c.stroke(); };
      const ba = rise(form, 0.3, 1) * 0.32;
      const spine = [J({ part: 0, o: [-0.85, 0.1, 0] }), J({ part: 0, o: [0, 0.15, 0] }), J({ part: 0, o: [0.8, 0.25, 0] })];
      const legsJ = [3, 4, 5, 6].map(pt => [J({ part: pt, u: 0, o: [0, 0] }), J({ part: pt, u: 0.5, o: [0, 0] }), J({ part: pt, u: 0.99, o: [0, 0] })]);
      const tail = [0, 0.25, 0.5, 0.75, 1].map(u => J({ part: 2, u, o: [0, 0, 0] }));
      const head = J({ part: 1, o: [0, 0, 0], k: 1 });
      for (const [wd, col, al] of [[1, cols[0], ba * 0.7], [0.55, cols[1], ba], [0.22, cols[2], ba]]) {
        stroke(spine, K.R * 2 * wd, col, al);
        for (const lg of legsJ) stroke(lg, K.R * 0.55 * wd, col, al);
        stroke(tail, K.R * 0.3 * wd, col, al);
        if (head) disc(c, head[0], head[1], K.head * head[2] * (0.35 + 0.4 * wd), rgba(col, al));
      }
    }
    const tones = [rgba(cols[0], 0.75), rgba(cols[1], 0.8), rgba(cols[2], 0.95)];
    bins.forEach((bn, j) => {
      if (!bn.length) return;
      c.beginPath();
      for (let q = 0; q < bn.length; q += 3) { c.moveTo(bn[q] + bn[q + 2], bn[q + 1]); c.arc(bn[q], bn[q + 1], bn[q + 2], 0, tau); }
      c.fillStyle = tones[j]; c.fill();
    });
    // eyes: two almonds on the head that open
    const ey = o.eyes ?? 1;
    if (ey > 0.02) for (const sd of sides) {
      const hp = pz({ part: 1, o: [0.72, 0.28, sd * 0.42], k: 1 }), s = P.proj(W(hp));
      if (!s) continue;
      const er = clamp(F / s[2] * (o.s || 1) * K.head * 0.24, 1.2, 40);
      glow(c, s[0], s[1], er * 4, cols[2], ey);
      c.beginPath(); c.ellipse(s[0], s[1], er, er * 0.45 * ey, -0.15, 0, tau); c.fillStyle = rgba(white, ey); c.fill();
    }
    c.restore();
  }

  // ---- Shaded figures, seen from three-quarters: feet at (x, y), about 190 units tall at s = 1, facing dir. A pose gives
  // absolute angles from straight down (positive swings toward the facing side): lean (torso), head, and for the near and
  // far arm and leg [upper, lower]. Far limbs are drawn first and darker; every limb is a tapered capsule shaded across its
  // width, with a thin rim of light. look: { suit: [hi, base, deep], skin, hair, helmet, visor, belt, hat, scythe, robe,
  // ears, tail, mane, glow, small }. ----
  function limb(c, a, b, w0, w1, cols, rim) {
    const dx = b[0] - a[0], dy = b[1] - a[1], l = hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    c.beginPath();
    c.moveTo(a[0] + nx * w0, a[1] + ny * w0); c.lineTo(b[0] + nx * w1, b[1] + ny * w1);
    c.arc(b[0], b[1], w1, atan2(ny, nx), atan2(ny, nx) - PI, true);
    c.lineTo(a[0] - nx * w0, a[1] - ny * w0);
    c.arc(a[0], a[1], w0, atan2(-ny, -nx), atan2(-ny, -nx) - PI, true);
    c.fillStyle = fade(c, a[0] + nx * w0, a[1] + ny * w0, a[0] - nx * w0, a[1] - ny * w0, cols[0], cols[1], cols[2]); c.fill();
    if (rim) { c.beginPath(); c.moveTo(a[0] + nx * w0 * 0.8, a[1] + ny * w0 * 0.8); c.lineTo(b[0] + nx * w1 * 0.8, b[1] + ny * w1 * 0.8); c.strokeStyle = rim; c.lineWidth = 1.4; c.stroke(); }
  }
  const dim = (cols, k) => cols.map(v => deep(v, k));
  function fig(c, x, y, s, pz, look, dir = 1, a = 1) {
    if (s <= 0.02 || a <= 0) return;
    const L1 = 46, L2 = 46, U1 = 31, U2 = 29, T = 60;
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s * dir, s);
    const legs = pz.legs || [[0, 0], [0, 0]], arms = pz.arms || [[0.1, 0.2], [-0.1, 0.1]], lean = pz.lean || 0;
    const ext = l => L1 * cos(l[0]) + L2 * cos(l[1]);
    const hipH = max(ext(legs[0]), ext(legs[1])) + (pz.lift || 0);
    const hip = [0, -hipH], neck = [hip[0] + T * sin(lean), hip[1] - T * cos(lean)];
    const suit = look.suit, skin = look.skin || ['#ffd8b0', '#e0a070', '#8a5030'], rim = rgba(look.rimCol || white, 0.55);
    const legEnd = (l, off) => { const h = [hip[0] + off, hip[1]], k = [h[0] + L1 * sin(l[0]), h[1] + L1 * cos(l[0])]; return [h, k, [k[0] + L2 * sin(l[1]), k[1] + L2 * cos(l[1])]]; };
    const sh = [neck[0] + 4 * sin(lean), neck[1] + 6];
    const armEnd = (r, off) => { const h = [sh[0] + off, sh[1]], e = [h[0] + U1 * sin(r[0]), h[1] + U1 * cos(r[0])]; return [h, e, [e[0] + U2 * sin(r[1]), e[1] + U2 * cos(r[1])]]; };
    const legCols = look.legs || suit, armCols = look.arms || suit;
    const drawLeg = (l, off, far) => {
      const [h, k, f] = legEnd(l, off), cl = far ? dim(legCols, 0.35) : legCols;
      limb(c, h, k, 10, 8, cl, far ? null : rim); limb(c, k, f, 8, 6, cl, far ? null : rim);
      c.beginPath(); c.ellipse(f[0] + 6, f[1] - 1, 10, 5, 0, 0, tau); c.fillStyle = far ? deep(look.boot || legCols[2], 0.3) : (look.boot || legCols[2]); c.fill();
    };
    const drawArm = (r, off, far) => {
      const [h, e, hd] = armEnd(r, off), cl = far ? dim(armCols, 0.35) : armCols;
      limb(c, h, e, 7.5, 6.5, cl, far ? null : rim);
      if (look.scythe) {
        limb(c, e, hd, 6.5, 4, far ? dim(look.scythe, 0.3) : look.scythe, rim);
        const dx = hd[0] - e[0], dy = hd[1] - e[1], l = hypot(dx, dy) || 1, ux = dx / l, uy = dy / l;
        c.beginPath(); c.moveTo(hd[0], hd[1]); c.quadraticCurveTo(hd[0] + ux * 30 - uy * 22, hd[1] + uy * 30 + ux * 22, e[0] - uy * 8 + ux * 6, e[1] + ux * 8 + uy * 6);
        c.lineTo(e[0] + uy * 4, e[1] - ux * 4); c.closePath();
        c.fillStyle = fade(c, e[0], e[1], hd[0], hd[1], light(look.scythe[1], 0.6), look.scythe[1], deep(look.scythe[1], 0.4)); c.fill();
        c.strokeStyle = rgba(white, far ? 0.2 : 0.7); c.lineWidth = 1.2; c.stroke();
      } else {
        limb(c, e, hd, 6.5, 5.5, cl, far ? null : rim);
        if (look.staff && !far) line(c, [[hd[0] + 6, hd[1] - 46], [hd[0] - 4, hd[1] + 96]], look.staff, 5);
        const hc = look.gloves || (look.bare ? skin : null);
        disc(c, hd[0], hd[1], 6.5, far ? deep((hc || cl)[1], 0.3) : (hc || cl)[1]);
        if (pz.claw && !far) for (let j = -1; j <= 1; j++) line(c, [[hd[0] + 3, hd[1] + j * 3.5], [hd[0] + 11, hd[1] + j * 4.5 + 2]], rgba(look.clawCol || gold, 0.9), 1.6);
      }
    };
    if (look.tail) { const tp = [[hip[0] - 8, hip[1] + 4], [hip[0] - 40, hip[1] + 20], [hip[0] - 34, hip[1] - 26]]; line(c, tp, look.tail, 6); }
    if (look.aura) { glow(c, neck[0], (neck[1] + hip[1]) / 2, 150, look.aura, look.auraA ?? 0.6); }
    drawArm(arms[1], -6, true);
    drawLeg(legs[1], -5, true);
    // torso: shoulders 32 wide in 3/4, hips 24, robe flaring for the master.
    const tw = look.robe ? 30 : 16, hw = look.robe ? 34 : 12;
    const ca = cos(lean), sa = sin(lean);
    const tq = [[neck[0] - tw * ca * 0.9, neck[1] - tw * sa * 0.9 + 4], [neck[0] + tw * ca, neck[1] + tw * sa + 4], [hip[0] + hw * ca, hip[1] + hw * sa + (look.robe ? 30 : 6)], [hip[0] - hw * ca, hip[1] - hw * sa + (look.robe ? 30 : 6)]];
    c.beginPath(); c.moveTo(...tq[0]); c.quadraticCurveTo(neck[0], neck[1] - 6, ...tq[1]); c.quadraticCurveTo(tq[1][0] + 6 * ca, (tq[1][1] + tq[2][1]) / 2, ...tq[2]);
    c.lineTo(...tq[3]); c.quadraticCurveTo(tq[0][0] - 6 * ca, (tq[0][1] + tq[3][1]) / 2, ...tq[0]);
    c.fillStyle = fade(c, tq[1][0], tq[1][1], tq[3][0], tq[3][1], suit[0], suit[1], suit[2]); c.fill();
    c.strokeStyle = rim; c.lineWidth = 1.4; c.stroke();
    if (look.belt) { const b0 = mix(tq[3], tq[0], 0.18), b1 = mix(tq[2], tq[1], 0.18); line(c, [b0, b1], look.belt, 5); }
    if (look.chest) { const m = mix(mix(tq[0], tq[1], 0.5), mix(tq[2], tq[3], 0.5), 0.3); look.chest(c, m[0], m[1], lean); }
    drawLeg(legs[0], 5, false);
    // head
    const hd = [neck[0] + 4 * sin(lean + (pz.head || 0)), neck[1] - 16 * cos(lean) - 2], hr = look.small ? 15 : 13;
    if (look.mane) {
      c.save(); c.globalCompositeOperation = 'lighter';
      for (let j = 0; j < 14; j++) { const an = j / 14 * tau + (look.t || 0) * 0.8, L = 26 + 12 * sin((look.t || 0) * 5 + j * 1.7); poly(c, [polar(hd[0], hd[1], an - 0.22, hr), polar(hd[0], hd[1], an, hr + L), polar(hd[0], hd[1], an + 0.22, hr)], rgba(look.mane, 0.6)); }
      c.restore();
    }
    disc(c, hd[0], hd[1] + 9, 5, skin[2]);
    if (look.helmet) {
      disc(c, hd[0], hd[1], hr, fade(c, hd[0] - hr, hd[1] - hr, hd[0] + hr, hd[1] + hr, light(look.helmet, 0.45), look.helmet, deep(look.helmet, 0.5)));
      c.beginPath(); c.ellipse(hd[0] + 5, hd[1] + 1, 8, 5.5, 0, 0, tau); c.fillStyle = look.visor || '#101018'; c.fill();
      c.beginPath(); c.arc(hd[0], hd[1], hr - 1, -2.4, -1.2); c.strokeStyle = rgba(white, 0.7); c.lineWidth = 2; c.stroke();
    } else {
      disc(c, hd[0], hd[1], hr, fade(c, hd[0] + hr, hd[1] - hr, hd[0] - hr, hd[1] + hr, skin[0], skin[1], skin[2]));
      if (look.hair) {
        c.beginPath(); c.arc(hd[0] - 2, hd[1] - 2, hr + 1.5, PI * 0.75, PI * 2.05);
        if (look.wild) for (let j = 0; j < 7; j++) { const an = PI * 1.05 + j * 0.24; c.lineTo(...polar(hd[0] - 3, hd[1] - 3, an, hr + 7 + 3 * noise(j))); c.lineTo(...polar(hd[0] - 3, hd[1] - 3, an + 0.12, hr + 1)); }
        c.closePath(); c.fillStyle = fade(c, hd[0], hd[1] - hr, hd[0], hd[1] + 4, light(look.hair, 0.25), look.hair, deep(look.hair, 0.5)); c.fill();
        if (look.pigtails) for (const k of [-1, 1]) disc(c, hd[0] - 4 + k * 12, hd[1] - 4, 6, look.hair);
      }
      if (look.ears) for (const k of [-1, 1]) poly(c, [[hd[0] - 4 + k * 8, hd[1] - 9], [hd[0] - 2 + k * 14, hd[1] - 24], [hd[0] + 2 + k * 4, hd[1] - 12]], skin[1], skin[2], 1);
      if (look.eye) { disc(c, hd[0] + 7, hd[1] - 1, 2.2, look.eye); }
      if (look.whiskers) for (const k of [-1, 1]) line(c, [[hd[0] + 9, hd[1] + 4], [hd[0] + 24, hd[1] + 3 + k * 4]], rgba(white, 0.7), 0.8);
    }
    if (look.glowEyes > 0) { c.save(); c.globalCompositeOperation = 'lighter'; for (const k of [0, 1]) { const ex = hd[0] + 4 + k * 8, ey = hd[1] - 2 + k; glow(c, ex, ey, 16, look.eyeCol || violet, look.glowEyes); c.beginPath(); c.ellipse(ex, ey, 4, 1.6 * look.glowEyes, -0.2, 0, tau); c.fillStyle = rgba(white, look.glowEyes); c.fill(); } c.restore(); }
    if (look.antennae) for (const k of [0, 1]) line(c, [[hd[0] + 2, hd[1] - 10], [hd[0] + 12 + k * 8, hd[1] - 34], [hd[0] + 24 + k * 10, hd[1] - 40]], look.antennae, 1.6);
    if (look.bugEyes) for (const k of [0, 1]) { disc(c, hd[0] + 6 + k * 3, hd[1] - 3 + k * 5, 5, look.bugEyes); disc(c, hd[0] + 5 + k * 3, hd[1] - 5 + k * 5, 1.6, rgba(white, 0.8)); }
    if (look.hat) {
      c.beginPath(); c.ellipse(hd[0], hd[1] - 11, 17, 5, 0, 0, tau); c.fillStyle = look.hat; c.fill();
      box(c, hd[0] - 9, hd[1] - 24, 18, 13, look.hat);
      box(c, hd[0] + 7, hd[1] - 8, 7, 22, '#e8d88a'); line(c, [[hd[0] + 9, hd[1] - 4], [hd[0] + 12, hd[1] + 8]], '#a02020', 1.4);
    }
    drawArm(arms[0], 6, false);
    c.restore();
  }
  // Poses: run (cycle), crawl (on all fours), stance (kung fu, tiger claws), hop (feet together, arms out), shield, leap,
  // roar, stand, balance (one foot on a post).
  function stance(name, ph = 0, k = 1) {
    const s = sin(ph), c2 = cos(ph);
    switch (name) {
      case 'run': return { lean: 0.25, arms: [[-0.9 * s, -0.9 * s + 1.6], [0.9 * s, 0.9 * s + 1.6]], legs: [[0.8 * s, 0.8 * s - 0.9 - 0.5 * max(0, -c2)], [-0.8 * s, -0.8 * s - 0.9 - 0.5 * max(0, c2)]] };
      case 'crawl': return { lean: 1.25, head: -0.9, arms: [[0.6 + 0.5 * s, 0.4 + 0.5 * s], [0.6 - 0.5 * s, 0.4 - 0.5 * s]], legs: [[0.9 - 0.6 * s, -0.3 - 0.4 * s], [0.9 + 0.6 * s, -0.3 + 0.4 * s]], claw: true };
      case 'stance': return { lean: 0.12 * k, arms: [[1.4, 2.1], [0.2, 1.8]], legs: [[0.6, -0.2], [-0.55, -0.1]], claw: true };
      case 'stance2': return { lean: -0.1, arms: [[2.5, 2.9], [1.2, 2.4]], legs: [[0.45, 0.1], [-0.45, 0]], claw: true };
      case 'hop': return { lean: 0, arms: [[1.55, 1.55], [1.5, 1.5]], legs: [[0.05, 0.05 + 0.6 * k], [0, 0.6 * k]], lift: 30 * k };
      case 'shield': return { lean: 1.05, head: -0.3, arms: [[1.2, 0.2], [1.6, 0.6]], legs: [[1.4, -0.4], [0.6, -0.9]] };
      case 'leap': return { lean: 0.4, arms: [[2.4, 2.6], [-0.6, -0.2]], legs: [[1.2, 0.2], [-0.6, -1.4]] };
      case 'roar': return { lean: -0.25, head: -0.5, arms: [[-0.9, -0.4], [-0.7, -0.2]], legs: [[0.45, 0.1], [-0.45, 0]] };
      case 'punch': return { lean: 0.15, arms: [[1.57, 1.57], [0.3, 1.9]], legs: [[0.5, 0], [-0.5, -0.1]] };
      case 'balance': return { lean: 0, arms: [[1.9 + 0.1 * s, 2.3], [-1.9, -2.3]], legs: [[0, 0], [0.9, -0.7]] };
      case 'tap': return { lean: 0.1, arms: [[1.2 + 0.5 * max(0, s), 1.5 + 0.5 * max(0, s)], [0.2, 0.6]], legs: [[0, 0], [0.9, -0.7]] };
      case 'cry': return { lean: 0.2, head: 0.4, arms: [[0.6, 2.8], [0.45, 2.7]], legs: [[0.2, 0], [-0.1, 0]] };
      case 'tumble': return { lean: 0.6 + 0.6 * s, arms: [[1.5 + s, 2], [2 - s, 2.5]], legs: [[1.2, 0.4 + s], [0.4, -0.5 - s]] };
      default: return { lean: 0, arms: [[0.15, 0.25], [-0.15, -0.05]], legs: [[0.05, 0], [-0.05, 0]] };
    }
  }
  // Looks for the cast.
  const SKIN = ['#ffd8b4', '#e0a070', '#7a4428'];
  const LOOK = {
    jan: { suit: ['#e8a870', '#b86a2c', '#5a2a10'], skin: SKIN, hair: '#2a1a12', wild: true, bare: true, arms: SKIN, legs: ['#c89060', '#8a5a2a', '#4a2a12'], belt: '#5a3a1a' },
    janSuit: { suit: ['#ff8a70', red, '#7a0a06'], skin: SKIN, helmet: red, visor: '#1a1010', belt: gold, gloves: ['#ffffff', '#f0f0f0', '#c0c0c8'], legs: ['#ff8a70', red, '#7a0a06'], boot: '#f0f0f4' },
    girl: { suit: ['#ffc0dc', '#ff7ab0', '#b03070'], skin: SKIN, hair: '#4a2a1a', pigtails: true, small: true, arms: SKIN, legs: SKIN, boot: '#c03060' },
    rinshi: { suit: ['#9a8ab0', '#5a4a72', '#241a34'], skin: ['#c8d0d8', '#8a98a8', '#4a5462'], hat: '#1a1424', arms: ['#9a8ab0', '#5a4a72', '#241a34'], boot: '#14101c', rimCol: '#c8a8ff' },
    mantis: { suit: ['#c8ff7a', '#4aa83a', '#103a18'], skin: ['#b8ff8a', '#4a9a3a', '#103a18'], helmet: '#3a9a3a', visor: '#2a0a3a', scythe: ['#e8ffb8', '#7ad85a', '#1a4a18'], antennae: '#9ae07a', bugEyes: '#ff2a6a', legs: ['#8ad860', '#3a8a2a', '#0e2a10'], rimCol: '#d8ff9a' },
    mele: { suit: ['#9ad8a8', '#2a7a5a', '#0a2a22'], skin: ['#d8f0d0', '#8ab89a', '#3a5a4a'], hair: '#1a1424', legs: ['#6a3a8a', '#3a1a5a', '#140a22'], tail: '#2a7a5a', rimCol: '#c8a8ff' },
    rio: { suit: ['#5a4a3a', '#1a1410', '#050302'], skin: ['#5a4a3a', '#2a2018', '#0a0806'], hair: '#140c06', mane: '#b05aff', arms: ['#3a2a1a', '#140c06', '#050302'], legs: ['#3a2a1a', '#140c06', '#050302'], rimCol: '#c88aff' },
    master: { suit: ['#f8e8c8', '#c8a878', '#6a5030'], skin: ['#fff0d8', '#d8b890', '#7a5838'], robe: true, ears: true, whiskers: true, small: true, staff: '#6a4a24', eye: '#2a1a0a', arms: ['#f8e8c8', '#c8a878', '#6a5030'], legs: ['#a88a60', '#6a5030', '#2a1a0a'] },
    ran: { suit: ['#fff0a0', yellow, '#8a6a00'], skin: SKIN, helmet: yellow, belt: gold, gloves: ['#ffffff', '#f0f0f0', '#c0c0c8'], boot: '#f0f0f4' },
    retsu: { suit: ['#a8d8ff', blue, '#0a2a7a'], skin: SKIN, helmet: blue, belt: gold, gloves: ['#ffffff', '#f0f0f0', '#c0c0c8'], boot: '#f0f0f4' },
  };

  // ---- Real animals, shaded in three-quarter side view: feet at (x, y), about 160 long at s = 1. o: { dir, phase, run,
  // kind ('tiger' or 'panda'), eyes (0..1 glowing), roll (a tumble), sit }. Far legs first and darker. ----
  const CAT = {
    tiger: { body: ['#ffc070', '#e8741c', '#5a2408'], belly: '#fff0d8', mark: '#1a0a04', leg: ['#f0a050', '#c85a14', '#4a1c06'], ear: '#2a1206' },
    panda: { body: ['#ffffff', '#ececec', '#8a8a92'], belly: '#ffffff', mark: '#141418', leg: ['#3a3a44', '#16161c', '#000000'], ear: '#141418' },
  };
  function cat(c, x, y, s, t, o = {}) {
    if (s <= 0.02) return;
    const C = CAT[o.kind || 'tiger'], ph = o.phase || 0, run = o.run ?? 1, panda = o.kind === 'panda';
    c.save(); c.translate(x, y); c.scale(s * (o.dir || 1), s);
    if (o.roll) { c.translate(0, -70); c.rotate(o.roll); c.translate(0, 70); }
    const bob = 6 * sin(ph * 2) * run, by = -76 + bob - (o.sit || 0) * 10, L = panda ? 62 : 74, R = panda ? 46 : 34;
    const leg = (hx, a, far) => {
      const h = [hx, by + 12], k = [hx + 30 * sin(a), h[1] + 34 * cos(a) * 0.9], p = [k[0] + 26 * sin(a * 0.4 - (hx > 0 ? 0.4 : -0.3)), -2];
      const cl = far ? dim(C.leg, 0.4) : C.leg;
      limb(c, h, k, panda ? 15 : 12, panda ? 12 : 9, cl, far ? null : rgba(white, 0.35)); limb(c, k, p, panda ? 12 : 9, panda ? 11 : 7.5, cl, null);
      c.beginPath(); c.ellipse(p[0] + 5, p[1], panda ? 12 : 10, 5, 0, 0, tau); c.fillStyle = far ? deep(cl[1], 0.2) : cl[1]; c.fill();
    };
    const A = j => 0.7 * sin(ph + (j < 2 ? 0 : PI) + (j % 2 ? 0.5 : 0)) * run;
    leg(L * 0.62, A(1), true); leg(-L * 0.6, A(3), true);
    if (!panda) { const tp = []; for (let q = 0; q <= 10; q++) { const u = q / 10; tp.push([-L - 60 * u, by - 10 + 34 * u * u + 8 * sin(t * 4 + u * 3)]); } line(c, tp, C.body[2], 9); line(c, tp, C.body[1], 6); for (let q = 3; q <= 9; q += 2) disc(c, ...tp[q], 4, C.mark); }
    // body
    const torso = () => { c.beginPath(); c.moveTo(-L, by - R * 0.2); c.bezierCurveTo(-L, by - R * 1.1, -L * 0.2, by - R * 0.95, L * 0.35, by - R * 1.15); c.bezierCurveTo(L * 0.95, by - R * 1.3, L * 1.15, by - R * 0.2, L * 0.9, by + R * 0.55); c.bezierCurveTo(L * 0.6, by + R * 1.05, -L * 0.1, by + R * 0.7, -L * 0.6, by + R * 0.85); c.bezierCurveTo(-L * 1.05, by + R * 0.95, -L * 1.08, by + R * 0.3, -L, by - R * 0.2); c.closePath(); };
    torso(); c.fillStyle = fade(c, 0, by - R * 1.2, 0, by + R, C.body[0], C.body[1], C.body[2]); c.fill();
    c.save(); torso(); c.clip();
    c.beginPath(); c.ellipse(4, by + R * 0.7, L * 0.8, R * 0.45, 0, 0, tau); c.fillStyle = rgba(C.belly, 0.6); c.fill();
    if (panda) { c.beginPath(); c.ellipse(L * 0.35, by - 4, 26, R + 4, 0.1, 0, tau); c.fillStyle = C.mark; c.fill(); }
    else for (let j = 0; j < 9; j++) { const sx = -L + 14 + j * 16; c.beginPath(); c.moveTo(sx, by - R * 1.2); c.quadraticCurveTo(sx + 9, by - R * 0.3, sx - 2, by + R * 0.25); c.quadraticCurveTo(sx + 12, by - R * 0.3, sx + 5, by - R * 1.2); c.fillStyle = rgba(C.mark, 0.9); c.fill(); }
    c.restore();
    c.beginPath(); c.moveTo(-L * 0.8, by - R * 0.85); c.bezierCurveTo(-L * 0.2, by - R * 0.95, L * 0.3, by - R * 1.15, L * 0.6, by - R * 1.1); c.strokeStyle = rgba(white, 0.45); c.lineWidth = 2; c.stroke();
    leg(L * 0.55, A(0), false); leg(-L * 0.66, A(2), false);
    // head
    const hx = L + (panda ? 14 : 18), hy = by - (panda ? 18 : 14) + 4 * sin(ph * 2 + 1) * run, hr = panda ? 30 : 27;
    for (const k of [-1, 1]) { disc(c, hx - 8 + k * 14, hy - hr + 4, panda ? 11 : 9, C.ear); }
    c.beginPath(); c.ellipse(hx, hy, hr * 1.08, hr * 0.92, 0.1, 0, tau); c.fillStyle = fade(c, hx, hy - hr, hx, hy + hr, C.body[0], C.body[1], C.body[2]); c.fill();
    c.beginPath(); c.ellipse(hx + hr * 0.72, hy + hr * 0.42, hr * 0.5, hr * 0.34, 0.15, 0, tau); c.fillStyle = panda ? '#f4f4f4' : C.belly; c.fill();
    disc(c, hx + hr * 1.12, hy + hr * 0.28, panda ? 6 : 5, '#1a0a08');
    if (panda) for (const k of [0, 1]) { c.beginPath(); c.ellipse(hx + 4 + k * 13, hy - 4, 7, 10, 0.5, 0, tau); c.fillStyle = C.mark; c.fill(); }
    else for (let j = 0; j < 3; j++) line(c, [[hx - 12 + j * 7, hy - hr + 2], [hx - 8 + j * 7, hy - hr + 12]], C.mark, 3);
    c.beginPath(); c.arc(hx, hy, hr - 1, -2.6, -1.4); c.strokeStyle = rgba(white, 0.5); c.lineWidth = 2; c.stroke();
    const ey = o.eyes || 0;
    for (const k of [0, 1]) {
      const ex = hx + 8 + k * 11, eyY = hy - 6 + k;
      if (ey > 0) { glow(c, ex, eyY, 22, '#ffb43a', ey); c.beginPath(); c.ellipse(ex, eyY, 4.5, 2.6, -0.2, 0, tau); c.fillStyle = rgba('#fff0a0', ey); c.fill(); }
      else { c.beginPath(); c.ellipse(ex, eyY, 3.4, 2.2, -0.2, 0, tau); c.fillStyle = panda ? '#ffffff' : '#c8902a'; c.fill(); disc(c, ex + 0.6, eyY, 1.3, '#140a04'); }
    }
    c.restore();
  }
  // A small propeller plane, about 220 long at s = 1, nose to the right; fire at the engine when burning.
  function planeArt(c, x, y, s, rot, burn, t) {
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
    poly(c, [[-30, -4], [20, -70], [44, -70], [28, -4]], fade(c, 0, -70, 0, -4, '#f4f4f8', '#c8ccd8', '#7a8090'));
    c.beginPath(); c.ellipse(0, 0, 110, 18, 0, 0, tau); c.fillStyle = fade(c, 0, -18, 0, 18, '#ffffff', '#d8dce6', '#6a7080'); c.fill();
    poly(c, [[-100, -2], [-120, -46], [-96, -46], [-70, -6]], fade(c, 0, -46, 0, 0, '#ffffff', '#c8ccd8', '#8a90a0'));
    line(c, [[-60, 2], [80, 2]], '#c83a2a', 3);
    for (let j = 0; j < 4; j++) disc(c, 40 - j * 22, -6, 4, '#2a3a5a');
    poly(c, [[-26, 6], [24, 6], [40, 64], [16, 64]], fade(c, 0, 6, 0, 64, '#e0e4ec', '#a8acb8', '#5a6070'));
    c.save(); c.globalCompositeOperation = 'lighter'; c.beginPath(); c.ellipse(112, 0, 4, 26, 0, 0, tau); c.fillStyle = rgba('#e0e8ff', 0.35); c.fill(); c.restore();
    if (burn > 0) { c.globalCompositeOperation = 'lighter'; for (let j = 0; j < 6; j++) glow(c, 20 - j * 8 + 6 * sin(t * 20 + j), 30 + 4 * sin(t * 13 + j), 24 + 8 * j * burn, j % 2 ? '#ff7a1a' : '#ffd060', burn); }
    c.restore();
  }
  // The Geki Changer close up: a forearm in a red gauntlet with a gold tiger-face plate, dead grey until on rises.
  function changer(c, x, y, s, on, t, flick) {
    c.save(); c.translate(x, y); c.scale(s, s);
    const live = clamp(on + flick * 0.5, 0, 1), body = [tint('#7a7a86', '#ff5a3a', live), tint('#4a4a54', red, live), tint('#18181e', '#5a0606', live)];
    limb(c, [-420, 120], [-60, 0], 70, 62, ['#ffd8b0', '#d89060', '#6a3a1a'], rgba(white, 0.4));
    // the gauntlet over the forearm and hand
    c.beginPath(); c.moveTo(-280, 66); c.lineTo(-40, -76); c.quadraticCurveTo(40, -84, 92, -40); c.lineTo(110, 50); c.quadraticCurveTo(40, 96, -40, 78); c.lineTo(-250, 140); c.closePath();
    c.fillStyle = fade(c, 0, -84, 0, 140, body[0], body[1], body[2]); c.fill();
    c.strokeStyle = rgba(white, 0.4 + 0.4 * live); c.lineWidth = 3; c.stroke();
    for (let j = 0; j < 4; j++) { const kx = 74 + j * 2, ky = -44 + j * 28; c.beginPath(); c.ellipse(kx + 30, ky, 34, 13, 0.1, 0, tau); c.fillStyle = fade(c, kx, ky - 13, kx, ky + 13, light(body[1], 0.3), body[1], body[2]); c.fill(); }
    // gold plate with three claw blades
    const gp = [tint('#9a9aa4', '#fff0a0', live), tint('#6a6a74', gold, live), tint('#2a2a30', '#8a5a00', live)];
    c.beginPath(); c.moveTo(-160, -10); c.lineTo(-60, -66); c.lineTo(0, -40); c.lineTo(-20, 40); c.lineTo(-120, 70); c.closePath(); c.fillStyle = fade(c, -160, -66, 0, 70, gp[0], gp[1], gp[2]); c.fill();
    for (let j = 0; j < 3; j++) { const bx = -130 + j * 34, byy = 30 - j * 16; poly(c, [[bx, byy], [bx + 60, byy - 72], [bx + 22, byy - 4]], fade(c, bx, byy, bx + 60, byy - 72, gp[2], gp[1], gp[0])); }
    if (live > 0) { c.globalCompositeOperation = 'lighter'; glow(c, -80, -10, 260, gold, live * 0.8); glow(c, -80, -10, 120, white, live * 0.7); }
    c.restore();
  }

  // ---- The part: part 28, the sensors, a matched pair on either side of the head. ----
  function sensorPair({ vector }) {
    return sides.map(sd => {
      const g = vector(root.SentaiRobot.render([28], { cradle: false }), -10, -20, 20, 40);
      const svg = g.firstElementChild;
      svg.setAttribute('viewBox', (sd < 0 ? 161 : 227) + ' 59 12 24');
      svg.setAttribute('overflow', 'hidden');
      return g;
    });
  }
  // A green sensor glow: the eye a sensor becomes.
  function sensorGlow(c, x, y, r, a, t) {
    if (a <= 0) return;
    c.save(); c.globalCompositeOperation = 'lighter';
    glow(c, x, y, r * 3.2, sensor, a * (0.7 + 0.2 * sin(t * 4)));
    glow(c, x, y, r * 1.2, '#e8fff0', a);
    c.restore();
  }

  // ---- The claw slash: three curved tears across the stage that widen until the next shot fills it. ----
  function tears(X, Y, u, dir) {
    const out = [], dx = 1 * dir, dy = -0.72, l = hypot(dx, dy), ux = dx / l, uy = dy / l, nx = -uy, ny = ux, R = hypot(X, Y) * 1.25;
    const wid = lerp(6, 640, Math.pow(u, 1.6));
    for (let j = -1; j <= 1; j++) {
      const off = j * 250, top = [], bot = [];
      for (let q = 0; q <= 16; q++) {
        const v = q / 16, s = lerp(-R, R, v), bulge = 110 * sin(PI * v) * dir, hw = wid * Math.pow(sin(PI * clamp(v * (1 - 0.35 * u) + 0.175 * u, 0, 1)), 1.2 - u) * (1 + 0.15 * j * j);
        const cx = ux * s + nx * (off + bulge), cy = uy * s + ny * (off + bulge);
        top.push([cx + nx * hw, cy + ny * hw]); bot.push([cx - nx * hw, cy - ny * hw]);
      }
      out.push(top.concat(bot.reverse()));
    }
    return out;
  }
  function slashReveal(b, c, X, Y, u, dir, drawNext) {
    if (u <= 0) return;
    const ts = tears(X, Y, rise(u, 0.12, 1), dir);
    for (const ctx of [b, c]) {
      ctx.save(); ctx.beginPath();
      for (const q of ts) { ctx.moveTo(...q[0]); for (const p of q) ctx.lineTo(...p); ctx.closePath(); }
      ctx.clip(); ctx.clearRect(-X - 10, -Y - 10, 2 * X + 20, 2 * Y + 20);
    }
    b.fillStyle = '#000'; b.fillRect(-X - 10, -Y - 10, 2 * X + 20, 2 * Y + 20);
    drawNext();
    b.restore(); c.restore();
    // hot edges along each tear, and a spray of sparks off the claw tips
    c.save(); c.globalCompositeOperation = 'lighter';
    const ea = 1 - rise(u, 0.7, 1);
    for (const q of ts) { const n = q.length / 2; const top = q.slice(0, n), bot = q.slice(n); line(c, top, rgba(gold, 0.5 * ea), 10); line(c, top, rgba(white, 0.9 * ea), 2.5); line(c, bot, rgba(red, 0.45 * ea), 10); line(c, bot, rgba(white, 0.8 * ea), 2); }
    for (let i = 0; i < 60; i++) { const q = ts[i % 3], p = q[floor(noise(i + 40) * 16)], d = 40 + 260 * u * noise(i + 41), an = noise(i + 42) * tau; disc(c, p[0] + cos(an) * d, p[1] + sin(an) * d, 1.5 + 2.5 * noise(i + 43), rgba(i % 2 ? gold : white, ea * (1 - u * 0.6))); }
    if (u < 0.25) box(c, -X, -Y, 2 * X, 2 * Y, rgba(white, 0.5 * (1 - u / 0.25)));
    c.restore();
  }
  // Shots: [{ t0, draw(b, c, local, global), dir }]; each change of shot after the first is a claw slash 0.6 s long.
  const SL = 0.62;
  function sequence(shots, b, c, t, X, Y) {
    let i = shots.length - 1;
    while (i > 0 && t < shots[i].t0) i--;
    const sh = shots[i];
    sh.draw(b, c, t - sh.t0, t);
    const nx = shots[i + 1];
    if (nx && t > nx.t0 - SL) slashReveal(b, c, X, Y, phase(t, nx.t0 - SL, nx.t0), nx.dir || 1, () => nx.draw(b, c, t - nx.t0, t));
    // the scars of the last slash glow off as the new shot settles
    const sc = t - sh.t0;
    if (i > 0 && sc < 0.5) {
      c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha *= 1 - sc / 0.5;
      for (const q of tears(X, Y, 0.02, sh.dir || 1)) { const n = q.length / 2; line(c, q.slice(0, n), rgba(gold, 0.6), 6); }
      c.restore();
    }
    return i;
  }

  // ======================================================================================================================
  // ---- The misty cliffs: stone pillars with jungle on their tops and waterfalls down their faces, a long mesa the boy
  // runs along, a valley floor far below, a dawn sun behind the mist. World units, y up; the mesa's top is at 600. ----
  const MESA = { x0: -300, x1: 300, z0: 150, z1: 2700, y1: 600, h: 600, seed: 3, plain: true };
  const ROCK = ['#121810', '#6a6656', '#c8bc9a'];
  const PILLARS = [];
  for (let i = 0; i < 70 && PILLARS.length < 46; i++) {
    const x = (noise(i + 2000) - 0.5) * 5200, z = -1800 + noise(i + 2001) * 7600;
    if (abs(x) < 560 && z > -200 && z < 3100) continue;
    if (abs(x) < 300 && z > 3100 && z < 4200) continue;
    const r = 90 + noise(i + 2002) * 190;
    PILLARS.push({ x, z, r, h: 650 + noise(i + 2003) * 1300, seed: i, fall: noise(i + 2004) > 0.62, rot: noise(i + 2005) * tau });
  }
  const BUSHES = [[-190, 300], [-120, 380], [170, 330], [90, 440], [-60, 300], [230, 470], [-230, 520], [10, 360]];
  const EYES = [[-170, 642, 330, 3.2], [140, 636, 360, 4.1], [40, 650, 420, 4.8]];
  function pillarDraw(c, P, p, t, sunDir) {
    const N = 8, bot = [], top = [], tr = p.r * 0.74;
    for (let j = 0; j < N; j++) { const an = p.rot + j * tau / N, wob = 1 + 0.12 * sin(j * 2.3 + p.seed); bot.push([p.x + cos(an) * p.r * wob, 0, p.z + sin(an) * p.r * wob]); top.push([p.x + cos(an) * tr * wob, p.h, p.z + sin(an) * tr * wob]); }
    const cp = P.pos;
    for (let j = 0; j < N; j++) {
      const a = bot[j], b2 = bot[(j + 1) % N], mid = p.rot + (j + 0.5) * tau / N, nx = cos(mid), nz = sin(mid);
      if (nx * (cp[0] - a[0]) + nz * (cp[2] - a[2]) < 0) continue;
      const k = 0.42 + 0.7 * max(0, nx * sunDir[0] + nz * sunDir[2]);
      face(c, P, [a, b2, top[(j + 1) % N], top[j]], q => vfade(c, q, '#0c120c', tint(deep(ROCK[1], 0.3), ROCK[2], k * 0.5), tint('#2a4a22', '#6a9a4a', k * 0.6)));
    }
    face(c, P, top, '#3a6a2c');
    for (let q = 1; q < 5; q++) { const y = p.h * (0.15 + q * 0.17 + 0.04 * noise(q + p.seed)), pts = []; for (let j = 0; j <= N; j++) { const an = p.rot + j * tau / N, rr = lerp(p.r, tr, y / p.h) * (1 + 0.12 * sin((j % N) * 2.3 + p.seed)) * 1.01, s = P.proj([p.x + cos(an) * rr, y, p.z + sin(an) * rr]); if (s && cos(an) * (cp[0] - p.x) + sin(an) * (cp[2] - p.z) > 0) pts.push([s[0], s[1]]); else if (pts.length > 1) { line(c, pts, rgba('#0a0c08', 0.35), 2); pts.length = 0; } else pts.length = 0; } if (pts.length > 1) line(c, pts, rgba('#0a0c08', 0.35), 2); }
    // jungle crown: shaded blobs over the top
    for (let j = 0; j < 7; j++) {
      const an = p.rot + j * 0.9, rr = tr * (j ? 0.62 : 0), s = P.proj([p.x + cos(an) * rr, p.h + 30 + 20 * noise(j + p.seed), p.z + sin(an) * rr]);
      if (!s) continue;
      const R = F / s[2] * tr * (0.55 + 0.25 * noise(j + p.seed * 3));
      if (R < 1) continue;
      disc(c, s[0], s[1], R, fade(c, s[0], s[1] - R, s[0], s[1] + R, '#9ad86a', '#3a7a2a', '#0e2a10'));
    }
    // vines down the sides
    for (let j = 0; j < 3; j++) {
      const an = p.rot + j * 2.1 + 0.4, x0 = p.x + cos(an) * tr * 1.02, z0 = p.z + sin(an) * tr * 1.02, sw = 8 * sin(t * 0.8 + j + p.seed);
      seg(c, P, [x0, p.h, z0], [x0 + sw, p.h - 160 - 80 * noise(j + p.seed), z0], rgba('#2a5a22', 0.8), 2);
    }
    if (p.fall) {
      const an = p.rot + 0.3, xa = p.x + cos(an) * p.r * 0.96, za = p.z + sin(an) * p.r * 0.96, s0 = P.proj([xa, p.h * 0.92, za]), s1 = P.proj([p.x + cos(an) * p.r * 1.08, p.h * 0.08, p.z + sin(an) * p.r * 1.08]);
      if (s0 && s1) {
        const w = clamp(F / s0[2] * 26, 1, 40);
        line(c, [[s0[0], s0[1]], [s1[0], s1[1]]], rgba('#dff4ff', 0.55), w);
        c.save(); c.globalCompositeOperation = 'lighter';
        for (let q = 0; q < 6; q++) { const u = frac(t * 0.9 + q / 6 + p.seed * 0.1); line(c, [mix([s0[0], s0[1]], [s1[0], s1[1]], u), mix([s0[0], s0[1]], [s1[0], s1[1]], min(1, u + 0.08))], rgba(white, 0.5), w * 0.4); }
        glow(c, s1[0], s1[1], w * 6, '#e8f6ff', 0.6);
        c.restore();
      }
    }
  }
  function cliffSky(c, P, X, Y, t, sun) {
    const hz = clamp(P.horizon, -Y * 3, Y * 3);
    box(c, -X, -Y, 2 * X, 2 * Y, fade(c, 0, -Y, 0, hz + 40, '#16244a', '#6a5a7a', '#ffb07a'));
    box(c, -X, hz, 2 * X, Y - hz + 10, fade(c, 0, hz, 0, Y, '#e8b090', '#5a7060', '#1a2a1c'));
    const s = farPoint(P, 0.45, 0.06 + 0.1 * sun);
    if (s) {
      c.save(); c.globalCompositeOperation = 'lighter';
      glow(c, s[0], s[1], 900, '#ffb060', 0.5 * sun); glow(c, s[0], s[1], 180, '#fff0c8', sun);
      for (let j = 0; j < 14; j++) { const an = j / 14 * tau + t * 0.02, w = 0.05 + 0.04 * noise(j); poly(c, [[s[0], s[1]], polar(s[0], s[1], an - w, 2600), polar(s[0], s[1], an + w, 2600)], rgba('#ffd8a0', 0.035 * sun)); }
      c.restore();
    }
  }
  // Mist: soft banks that drift through the world at set heights.
  const MIST = Array.from({ length: 46 }, (_, i) => [(noise(i + 2100) - 0.5) * 5200, 380 + noise(i + 2101) * 700, -1600 + noise(i + 2102) * 7200, 260 + noise(i + 2103) * 360]);
  function mist(c, P, t, a) {
    if (a <= 0) return;
    for (const m of MIST) {
      const s = P.proj([m[0] + 40 * t * (0.5 + noise(m[2])), m[1], m[2]]);
      if (!s || s[2] < 60) continue;
      glow(c, s[0], s[1], F / s[2] * m[3] * 2.2, '#e8eef8', a * clamp(s[2] / 900, 0.2, 0.75));
    }
  }
  function cliffs(b, c, P, X, Y, t, st) {
    const sunDir = [0.45, 0, 0.9];
    cliffSky(b, P, X, Y, t, st.sun);
    face(b, P, [[-6000, 0, -4000], [6000, 0, -4000], [6000, 0, 9000], [-6000, 0, 9000]], q => vfade(b, q, '#0a1a10', '#1a3a22', '#4a6a4a'));
    const rv = []; for (let j = 0; j <= 30; j++) { const z = -3000 + j * 400; rv.push([-900 + 260 * sin(j * 0.6), 2, z]); }
    for (let j = 0; j < rv.length - 1; j++) face(b, P, [add3(rv[j], [-60, 0, 0]), add3(rv[j], [60, 0, 0]), add3(rv[j + 1], [60, 0, 0]), add3(rv[j + 1], [-60, 0, 0])], rgba('#bfe0e8', 0.5));
    const items = [];
    for (const p of PILLARS) { const v = P.view([p.x, p.h / 2, p.z]); if (!inView(P, v, p.r + p.h / 2, X, Y, 9000)) continue; items.push({ d: dd(P, [p.x, p.h * 0.5, p.z]), draw: () => pillarDraw(b, P, p, t, sunDir) }); }
    items.push({ d: dd(P, [0, 300, MESA.z1]) + 300, draw: () => {
      solid(b, P, MESA, { pal: ROCK, lit: 0 }, 0);
      face(b, P, [[MESA.x0, 601, MESA.z0], [MESA.x1, 601, MESA.z0], [MESA.x1, 601, MESA.z1], [MESA.x0, 601, MESA.z1]], q => vfade(b, q, '#1e3a18', '#3a6a2a', '#6a9a48'));
      for (let j = 0; j < 160; j++) { const x = MESA.x0 + 20 + noise(j + 2200) * 560, z = MESA.z0 + noise(j + 2201) * 2500; if (abs(z - P.pos[2]) > 1400) continue; const sw = 4 * sin(t * 1.6 + j); for (const k2 of [-1, 0, 1]) seg(b, P, [x, 600, z], [x + sw + k2 * 6, 610 + 8 * noise(j + 2202 + k2), z], rgba(k2 ? '#5a9a40' : '#9ad870', 0.8), 1.4); }
    } });
    for (const [x, z] of BUSHES) items.push({ d: dd(P, [x, 640, z]), draw: () => { const s = P.proj([x, 640, z]); if (!s) return; const R = F / s[2] * 70; for (let j = 0; j < 5; j++) disc(b, s[0] + (j - 2) * R * 0.45, s[1] - R * 0.2 * (j % 2), R * 0.62, fade(b, 0, s[1] - R, 0, s[1] + R * 0.5, '#4a8a3a', '#1a3a18', '#050c06')); } });
    for (const it of st.items || []) items.push(it);
    paint(items);
    mist(c, P, t, st.mist);
  }

  // ---- The rival school's mountain: black peaks under a violet storm, dark energy leaking out of their cracks, a
  // lion-maned shadow on a crag whose eyes open, and a chameleon fading into the rock. Flat layers with parallax. ----
  const RIDGE = (seed, n, amp) => Array.from({ length: n + 1 }, (_, j) => [j / n, amp * (0.35 + 0.65 * noise(j * 3.1 + seed))]);
  const R1 = RIDGE(10, 18, 1), R2 = RIDGE(40, 12, 1), R3 = RIDGE(70, 9, 1);
  function villains(b, c, X, Y, t) {
    const push = 1 + 0.1 * rise(t, 0, 4.5), pan = -40 * t;
    b.save(); b.scale(push, push);
    box(b, -X - 200, -Y - 200, 2 * X + 400, 2 * Y + 400, fade(b, 0, -Y, 0, Y, '#05020a', '#1c0a32', '#3a1450'));
    for (let j = 0; j < 7; j++) cloud(b, -X + j * 340 + pan * 0.3 + 200 * sin(j), -Y * 0.62 + 40 * sin(j * 2.1), 1.5 + 0.5 * noise(j + 3), '#3a1a5a', '#0a0414', '#b080ff', 0.12);
    const flash = gate(t, 1.6, 1.65, 1.8, 2.2) + gate(t, 3.3, 3.35, 3.5, 3.9);
    if (flash > 0) { bolt(b, -X * 0.3, -Y, -X * 0.1, -Y * 0.1, 7, gate(t, 1.6, 1.65, 1.8, 2.2), '#b070ff'); bolt(b, X * 0.4, -Y, X * 0.25, -Y * 0.05, 19, gate(t, 3.3, 3.35, 3.5, 3.9), '#b070ff'); box(b, -X - 200, -Y - 200, 2 * X + 400, 2 * Y + 400, rgba('#c8a0ff', 0.18 * flash)); }
    const layer = (R, base, h, col, off) => { const pts = R.map(([u, v]) => [-X - 300 + u * (2 * X + 600) + off, base - v * h]); pts.push([X + 300 + off, Y + 300], [-X - 300 + off, Y + 300]); poly(b, pts, fade(b, 0, base - h, 0, base + 200, ...col)); return pts; };
    layer(R3, Y * 0.05, Y * 0.7, ['#2a1440', '#140a20', '#0a0410'], pan * 0.2);
    const mid = layer(R2, Y * 0.35, Y * 0.85, ['#1a0a26', '#0a0412', '#020104'], pan * 0.45);
    // cracks that glow and pour dark energy
    b.save(); b.globalCompositeOperation = 'lighter';
    for (let j = 0; j < 7; j++) {
      const p = mid[2 + j], q = [p[0] + 30 * sin(j), p[1] + 220 + 60 * noise(j)], pts = [p, [lerp(p[0], q[0], 0.4) + 20, lerp(p[1], q[1], 0.4)], q];
      line(b, pts, rgba(violet, 0.5), 9); line(b, pts, rgba('#e8c8ff', 0.8), 2);
      for (let i = 0; i < 9; i++) { const u = frac(t * 0.35 + i / 9 + noise(j)), px = p[0] + 40 * sin(u * 5 + i), py = p[1] + 40 - u * 400; glow(b, px, py, 50 + 120 * u, '#6a2aaa', 0.4 * (1 - u)); }
    }
    b.restore();
    // the crag, the lion-maned shadow and his eyes
    layer(R1, Y * 0.95, Y * 0.55, ['#140a1c', '#050208', '#000000'], pan * 0.9);
    const crag = [X * 0.28 + pan * 0.9, Y * 0.25];
    poly(b, [[crag[0] - 160, Y + 200], [crag[0] - 90, crag[1] + 20], [crag[0] - 30, crag[1]], [crag[0] + 70, crag[1] + 14], [crag[0] + 170, Y + 200]], fade(b, 0, crag[1], 0, Y, '#2a1438', '#0a0410', '#000000'), rgba('#c88aff', 0.35), 2);
    const lookR = Object.assign({}, LOOK.rio, { t, glowEyes: rise(t, 1.2, 2.2), aura: '#7a2acc', auraA: 0.5 });
    fig(b, crag[0], crag[1] + 4, 2.1, stance('stand'), lookR, -1);
    // the chameleon on the mid slope, fading into the rock
    const camo = rise(t, 1.8, 4.2), mp = [-X * 0.42 + pan * 0.45, Y * 0.42];
    const lookM = Object.assign({}, LOOK.mele, { glowEyes: 1 - camo * 0.5, eyeCol: '#c86aff' });
    fig(b, mp[0], mp[1], 1.5, stance('stance2'), lookM, 1, 1 - camo * 0.92);
    if (camo > 0) { b.save(); b.globalAlpha *= camo * (1 - camo) * 2.4; for (let i = 0; i < 60; i++) { const px = mp[0] + (noise(i + 2300) - 0.5) * 120, py = mp[1] - noise(i + 2301) * 280; disc(b, px, py, 2 + 4 * noise(i + 2302), noise(i + 2303) > 0.5 ? '#1a0a26' : rgba('#c88aff', 0.6)); } b.restore(); }
    b.restore();
    // dark motes rising over everything
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 140; i++) { const u = frac(noise(i + 2400) + t * (0.08 + 0.1 * noise(i + 2401))), x = (noise(i + 2402) - 0.5) * 2.4 * X + 30 * sin(t + i), y = Y - u * 2.2 * Y; disc(c, x, y, 1 + 2.5 * noise(i + 2403), rgba(i % 3 ? violet : '#e0c0ff', 0.5 * sin(PI * u))); }
    c.restore();
  }

  // ======================================================================================================================
  // ---- The city: low and middle blocks on a grid, one long avenue down x = 0 with cross streets every sixth block. In the
  // morning it is grey under a violet haze of dark energy; in Act 2 the sun sets over it. A block can lean and fall. ----
  const CELL = 170;
  const CITY = blocks({ x: [-7, 7], z: [-3, 46], cell: CELL, skip: (gx, gz) => gx === 0 || gz % 6 === 0,
    height: (gx, gz) => 110 + noise(gx * 7.7 + gz * 3.1) * 230 + (noise(gx * 1.9 + gz * 5.3) > 0.88 ? 300 : 0) + abs(gx) * 12, inset: [52, 66], jitter: 6 });
  const FALLER = CITY.find(s => s.gx === 1 && s.gz === 5), STRUCK = CITY.find(s => s.gx === 2 && s.gz === 8);
  for (const s of CITY) { s.roof = noise(s.seed + 0.5) > 0.55; }
  // Daylight palettes: grey morning tinted violet by dark energy (rk 0..1), and sunset.
  const morningPal = rk => [tint('#121018', '#1a0826', rk), tint('#6a6672', '#5e4a74', rk), tint('#d8d4dc', '#d8c0ee', rk)];
  const sunsetPal = u => [tint('#141018', '#1a0a10', u), tint('#6a6672', '#8a4a3a', u), tint('#d8d4dc', '#ffc08a', u)];
  function citySky(c, P, X, Y, w) {
    const hz = clamp(P.horizon, -Y * 3, Y * 3), sun = w.sunset || 0, rk = w.rk || 0;
    const top = tint(tint('#4a5468', '#1a1030', rk), '#2a1a4a', sun), mid = tint(tint('#9aa0ae', '#6a4a88', rk), '#ff7a4a', sun), low = tint(tint('#d8dade', '#b090c8', rk), '#ffd08a', sun);
    box(c, -X * 1.5, -Y * 1.5, 3 * X, 3 * Y, fade(c, 0, -Y, 0, hz, top, mid, low));
    if (sun > 0) { const s = farPoint(P, w.sunAz ?? 0.2, 0.04); if (s) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, s[0], s[1], 1100, '#ff7a3a', 0.6 * sun); glow(c, s[0], s[1], 160, '#fff0c0', sun); c.restore(); } }
    for (let j = 0; j < 9; j++) { const s = farPoint(P, -1.4 + j * 0.38 + (w.t || 0) * 0.004, 0.18 + 0.08 * noise(j + 2500)); if (s) cloud(c, s[0], s[1], 1.4 + noise(j) * 0.8, tint(tint('#b8bcc8', '#7a5a9a', rk), '#ffb08a', sun), tint(tint('#6a6e7a', '#3a2450', rk), '#7a3a4a', sun), white, 0.12); }
  }
  function cityGround(c, P, w) {
    face(c, P, [[-9000, 0, -6000], [9000, 0, -6000], [9000, 0, 14000], [-9000, 0, 14000]], q => vfade(c, q, '#2a2830', '#3a3842', tint('#6a6874', '#8a6a6a', w.sunset || 0)));
    face(c, P, [[-112, 0.5, -3000], [112, 0.5, -3000], [112, 0.5, 11000], [-112, 0.5, 11000]], q => vfade(c, q, '#141218', '#24222a', '#4a4850'));
    for (let z = -400; z < 8000; z += 180) { if (abs(z - P.pos[2]) > 4000) continue; face(c, P, [[-4, 1, z], [4, 1, z], [4, 1, z + 80], [-4, 1, z + 80]], rgba('#e8e0c0', 0.7)); }
    for (let gz = 0; gz < 46; gz += 6) { const z = gz * CELL; if (abs(z - P.pos[2]) > 4500) continue; face(c, P, [[-4000, 0.6, z - 56], [4000, 0.6, z - 56], [4000, 0.6, z + 56], [-4000, 0.6, z + 56]], '#1e1c24'); }
  }
  // Cracks in the avenue that glow with dark energy.
  const CRACKS = Array.from({ length: 14 }, (_, i) => { const z = 760 + i * 22 + noise(i + 2600) * 14, x0 = (noise(i + 2601) - 0.5) * 160; return [0, 1, 2, 3, 4].map(j => [x0 + (j - 2) * 16 + (noise(i * 5 + j + 2602) - 0.5) * 12, 1.5, z + (noise(i * 5 + j + 2603) - 0.5) * 20]); });
  function cracks(c, P, a) {
    if (a <= 0) return;
    c.save(); c.globalCompositeOperation = 'lighter';
    for (const cr of CRACKS) { const pts = cr.map(p => P.proj(p)).filter(Boolean).map(s => [s[0], s[1]]); if (pts.length > 1) { line(c, pts, rgba(violet, 0.5 * a), 7); line(c, pts, rgba('#e8d0ff', 0.8 * a), 1.6); } }
    c.restore();
  }
  // Leaning, falling block: tip it about its street edge and drop it.
  function leanXf(s, u) {
    if (u <= 0) return null;
    const an = -1.2 * u * u, pivot = [s.x0, 0], drop = 80 * u * u;
    return p => { const x = p[0] - pivot[0], y = p[1]; return [pivot[0] + x * cos(an) - y * sin(an), x * sin(an) + y * cos(an) - drop, p[2]]; };
  }
  function city(b, c, P, X, Y, w) {
    citySky(b, P, X, Y, w);
    cityGround(b, P, w);
    cracks(b, P, w.cracks || 0);
    const pal = w.sunset ? sunsetPal(w.sunset) : morningPal(w.rk || 0), look = { pal, lit: w.lit || 0, lamp: '#ffd8a0', t: w.t };
    const items = [];
    for (const s of CITY) {
      if (s === FALLER && w.fall >= 1) continue;
      const v = P.view([s.cx, s.h / 2, s.cz]);
      if (!inView(P, v, s.r, X, Y, 4400)) continue;
      const box2 = s === FALLER && w.fall > 0 ? Object.assign({}, s, { xf: leanXf(s, w.fall) }) : s;
      items.push({ d: dd(P, [s.cx, s.h / 2, s.cz]), draw: () => {
        solid(b, P, box2, look, v[2]);
        if (s === STRUCK && w.hole > 0) { const q = P.proj([s.x0 - 1, 40, (s.z0 + s.z1) / 2]); if (q) { const R = F / q[2] * 34 * w.hole; disc(b, q[0], q[1], R, fade(b, q[0], q[1] - R, q[0], q[1] + R, '#05040a', '#141018', '#2a2430')); b.strokeStyle = rgba('#d8d0e0', 0.6); b.lineWidth = 2; b.stroke(); } }
        if (s.roof && v[2] < 2200 && !box2.xf) { const q = P.proj([s.cx + 20, s.h + 30, s.cz]); if (q) { const kk = F / q[2]; box(b, q[0] - 14 * kk, q[1] - 30 * kk, 28 * kk, 30 * kk, fade(b, q[0] - 14 * kk, 0, q[0] + 14 * kk, 0, pal[2], pal[1], pal[0])); seg(b, P, [s.cx + 20, s.h, s.cz], [s.cx + 20, s.h + 16, s.cz], pal[0], 2); } }
      } });
    }
    for (let j = 0; j < 26; j++) { const z = j * 340 + 120, x = j % 2 ? 128 : -128; items.push({ d: dd(P, [x, 80, z]), draw: () => { seg(b, P, [x, 0, z], [x, 80, z], '#1a1820', 2.5); seg(b, P, [x, 80, z], [x * 0.85, 83, z], '#1a1820', 2.5); const q = P.proj([x * 0.85, 80, z]); if (q && w.sunset > 0.5) glow(c, q[0], q[1], F / q[2] * 22, '#ffd08a', 0.5); } }); }
    for (const it of w.items || []) items.push(it);
    paint(items);
    // the violet haze of dark energy hangs over the far streets
    const hz = clamp(P.horizon, -Y * 3, Y * 3), rk = (w.rk || 0) * (1 - (w.sunset || 0));
    if (rk > 0) box(c, -X, hz - Y * 0.9, 2 * X, Y * 1.3, fade(c, 0, hz - Y * 0.9, 0, hz + Y * 0.4, rgba('#2a0a4a', 0), rgba('#6a2aa0', 0.32 * rk), rgba('#2a0a4a', 0)));
  }
  // A figure standing in the world at p: scale from its distance (h = world height of the figure).
  function figAt(ctx, P, p, h, pz, look, dir, a = 1) { const q = P.proj(p); if (!q) return null; const s = F / q[2] * h / 190; fig(ctx, q[0], q[1], s, pz, look, dir, a); return [q[0], q[1], s]; }
  // Which way does a thing moving along d (a world direction) face on screen?
  const facing = (P, p, d) => { const a = P.proj(p), b2 = P.proj(add3(p, d, 50)); return a && b2 ? (b2[0] >= a[0] ? 1 : -1) : 1; };

  // ======================================================================================================================
  // ---- Act 1: The Wild Boy (50 s). Misty cliffs at dawn, tiger eyes in the undergrowth, the run with the tigers past the
  // waterfalls, a tumble with a panda, the plane coming down and the leap (one camera through one world); slash to the
  // rival school's mountain; slash to the city, where undead fighters hop out of the cracks, a mantis fighter cuts a
  // block down and the boy shields a crying girl; slash to the Geki Changer, dead until he roars; slash to the energy
  // tiger throwing the mantis through a wall while shapes on a far roof watch and leave. ----
  const SH1 = [
    [0, [-380, 1380, -2300], [0, 760, 1000]], [3.6, [-160, 820, -520], [-40, 640, 380]], [6.6, [30, 690, 40], [0, 640, 400]],
    [8.5, [240, 700, 160], [0, 640, 620]], [10.5, [250, 712, 420], [0, 640, 1020]], [12.5, [-240, 724, 1000], [0, 640, 1600]],
    [14.5, [200, 724, 1660], [0, 630, 2320]], [16.5, [-290, 770, 2160], [20, 640, 2400]], [18.5, [150, 690, 2230], [0, 860, 4200]],
    [21.6, [70, 680, 2380], [0, 880, 4400]], [22.6, [0, 770, 2560], [0, 520, 3200]], [24.6, [0, 300, 3080], [0, -200, 3700]],
  ].map(([t, p, l]) => [t, p, l]);
  // In the city people are about 56 units tall (HS of the figure height), so the blocks read as real buildings.
  const HS = 0.32;
  const SHC = [
    [0, [30, 30, 560], [0, 48, 900]], [3, [-34, 52, 640], [20, 46, 920]], [5.7, [-62, 40, 690], [0, 30, 860]],
    [6.9, [-20, 26, 722], [-42, 20, 784]], [10, [-12, 22, 732], [-42, 22, 788]],
  ];
  const SHS = [[0, [-110, 50, 690], [0, 40, 900]], [1.5, [-130, 72, 760], [60, 48, 1050]], [3.5, [-95, 92, 830], [200, 66, 1250]], [5.5, [-84, 98, 840], [210, 66, 1270]]];
  const runZ = t => t < 8.5 ? 420 : t < 14.5 ? 420 + 300 * (t - 8.5) : t < 18.6 ? 2220 + 80 * rise(t, 14.5, 15.2) : lerp(2300, 2640, rise(t, 18.6, 21.6));
  const PLANE = t => mix3([-3600, 2300, 5400], [3200, 1250, 4400], phase(t, 18.2, 25.4));
  const MANTIS0 = [10, 0, 945], GIRL = [-40, 0, 780], JAN = [-52, 0, 788];
  const ROWS = Array.from({ length: 15 }, (_, i) => ({ x: -56 + (i % 5) * 28 + (noise(i + 2700) - 0.5) * 8, z: 870 + floor(i / 5) * 38, d: noise(i + 2701) * 0.9, seed: i }));
  const WATCH = (() => { const s = CITY.find(q => q.gx === -3 && q.gz === 10); return s ? [s.cx, s.h, s.cz] : [-510, 260, 1700]; })();

  // The city as it stands at global time g of Act 1 (and the shot after the roar).
  function act1City(b, c, P, X, Y, t, g) {
    const w = { t, rk: 0.55 + 0.3 * rise(g, 30, 33), cracks: rise(g, 29.8, 30.8), fall: rise(g, 34, 36.2), hole: rise(g, 47.2, 47.5), items: [] };
    const fig3 = (p, h, pz, look, dir, a = 1) => w.items.push({ d: dd(P, add3(p, [0, h / 2, 0])), draw: () => figAt(b, P, p, h, pz, look, dir, a) });
    // the undead fighters climb out of the cracks and hop forward
    for (const r of ROWS) {
      const up = rise(g, 30 + r.d, 31.2 + r.d), hopT = max(0, g - 31.6 - r.d), gone = g > 44.5 ? rise(g, 46.4, 47.2) : 0;
      if (up <= 0) continue;
      const z = r.z - 4 * hopT * (g < 44.5 ? 1 : 0), hop = abs(sin(hopT * 5 + r.seed)) * 11 * min(1, hopT);
      const p = [r.x + gone * (r.x > 0 ? 90 : -90), lerp(-62, 0, up) + hop + gone * 40, z];
      fig3(p, 175 * HS, stance('hop', 0, hop / 11), LOOK.rinshi, -1, 1 - gone);
    }
    // the mantis fighter
    const swing = sin((g - 32) * 7), mt = g > 44.5 ? phase(g, 46.5, 47.3) : 0;
    let mp = MANTIS0;
    if (mt > 0) mp = add3(mix3(MANTIS0, [STRUCK.x0 - 4, 30, (STRUCK.z0 + STRUCK.z1) / 2], mt), [0, 50 * sin(PI * mt), 0]);
    if (g < 47.4) w.items.push({ d: dd(P, add3(mp, [0, 30, 0])), draw: () => {
      const q = P.proj(mp); if (!q) return;
      const s = F / q[2] * 205 * HS / 190;
      b.save(); if (mt > 0) { b.translate(q[0], q[1] - 90 * s); b.rotate(mt * 7); b.translate(-q[0], -(q[1] - 90 * s)); }
      fig(b, q[0], q[1], s, g > 31.8 && g < 34.6 ? { lean: 0.2, arms: [[1.2 + 1.2 * swing, 2 + swing], [1.4 - 1.2 * swing, 2.2 - swing]], legs: [[0.5, 0], [-0.5, -0.1]] } : stance('stance2'), Object.assign({}, LOOK.mantis, { glowEyes: 0 }), -1);
      b.restore();
    } });
    // the girl, and the boy who lands beside her and shields her
    if (g < 44.5) fig3(GIRL, 100 * HS, stance('cry'), LOOK.girl, 1);
    const land = rise(g, 35.6, 36.3);
    if (g > 35.6 && g < 44.5) { const p = mix3([-160, 140, 700], JAN, land); fig3(add3(p, [0, 60 * sin(PI * land) * (1 - land), 0]), 175 * HS, land < 1 ? stance('leap') : stance('shield'), LOOK.jan, 1); }
    if (g > 44.5) fig3(JAN, 180 * HS, stance('stance'), LOOK.janSuit, 1);
    // the shapes that watch from a far roof, then go
    const wa = gate(g, 31, 32.5, 46.6, 48);
    if (wa > 0) for (const k of [0, 1]) fig3(add3(WATCH, [k * 16 - 8 - 50 * rise(g, 46.6, 48), 0, k * 10]), 170 * HS, stance('stand'), { suit: ['#9a9aa8', '#3a3a44', '#101014'], skin: ['#6a6a74', '#3a3a44', '#101014'], hair: '#101014', rimCol: '#e8e8f0' }, -1, wa * 0.85);
    // the energy tiger, after the roar: out of the boy, over the street, onto the mantis, then standing and roaring
    if (g > 44.5) {
      const form = rise(g, 44.6, 45.8), jump = phase(g, 45.7, 46.6), land2 = rise(g, 46.6, 47.2);
      let pos = mix3([-40, 0, 800], [6, 0, 925], jump);
      pos = add3(pos, [0, 60 * sin(PI * jump), 0]);
      if (land2 > 0) pos = mix3(pos, [30, 0, 960], land2);
      const o = { kind: 'tiger', pos, yaw: atan2(46, 125) * (1 - land2) + 0.6 * land2, s: 0.4, phase: g * 9, leap: jump > 0 && jump < 1 ? sin(PI * jump) : 0, stand: rise(g, 47.6, 48.4), run: 1 - land2, form, from: [JAN[0], 40, JAN[2]], eyes: rise(g, 45.4, 45.8), vel: jump > 0 && jump < 1 ? [40, 80 * cos(PI * jump), 120] : [0, 0, 0] };
      w.items.push({ d: dd(P, add3(pos, [0, 50, 0])) - 20, draw: () => beast(c, P, o, t) });
    }
    city(b, c, P, X, Y, w);
    // mantis slashes: green arcs across the screen
    if (g > 31.8 && g < 34.8) { c.save(); c.globalCompositeOperation = 'lighter'; for (let j = 0; j < 5; j++) { const u = phase(g, 32 + j * 0.52, 32.4 + j * 0.52); if (u <= 0 || u >= 1) continue; const an = -0.6 + j * 0.5, r = 260 + j * 40, cx = (j % 2 ? 1 : -1) * 120, pts = []; for (let q = 0; q <= 16; q++) pts.push(polar(cx, -40, an + PI + q / 16 * 1.6 * u, r)); line(c, pts, rgba('#9aff6a', 0.45 * (1 - u)), 16); line(c, pts, rgba(white, 0.9 * (1 - u)), 3); } c.restore(); }
    // debris off the falling block, dust at its foot, and chunks bouncing off the boy's back
    const fallU = phase(g, 34.6, 38);
    if (fallU > 0 && fallU < 1 && FALLER) {
      for (let i = 0; i < 70; i++) {
        const d0 = noise(i + 2800), q = frac(fallU * (1.5 + d0) + d0), p = [FALLER.x0 + (noise(i + 2801) - 0.6) * 160, max(2, 240 * (1 - q) - 40 * q * q * 6), FALLER.z0 + noise(i + 2802) * (FALLER.z1 - FALLER.z0) - 60 * noise(i + 2803)];
        const s = P.proj(p); if (!s) continue;
        const r = clamp(F / s[2] * (2 + 6 * noise(i + 2804)), 1, 24);
        poly(b, [polar(s[0], s[1], i + g * 4, r), polar(s[0], s[1], i + g * 4 + 2.1, r * 0.7), polar(s[0], s[1], i + g * 4 + 4, r * 0.9)], fade(b, s[0] - r, s[1] - r, s[0] + r, s[1] + r, '#c8c0c8', '#6a6470', '#2a2830'));
      }
      const fq = P.proj([FALLER.x0 - 40, 10, (FALLER.z0 + FALLER.z1) / 2]);
      if (fq) puffs(c, fq[0], fq[1], min(F / fq[2] * 200, 0.5 * min(X, Y)), phase(g, 35.6, 39), 7, '#b8b0bc');
    }
    // the wall the mantis goes through bursts in glass and dust
    const burst = phase(g, 47.25, 49);
    if (burst > 0 && burst < 1 && STRUCK) {
      const cq = P.proj([STRUCK.x0, 40, (STRUCK.z0 + STRUCK.z1) / 2]);
      if (cq) {
        const kk = F / cq[2];
        puffs(c, cq[0], cq[1], kk * 130, burst, 11, '#c8c0d0');
        c.save(); c.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 90; i++) { const an = noise(i + 2900) * tau, d = kk * (14 + 150 * burst * noise(i + 2901)), x = cq[0] + cos(an) * d, y = cq[1] + sin(an) * d * 0.7 + 70 * kk * burst * burst; poly(c, [[x, y], [x + 2.5 * kk, y + 1.2 * kk], [x + kk, y + 3.5 * kk]], rgba(i % 3 ? '#dff4ff' : gold, 0.8 * (1 - burst))); }
        if (burst < 0.2) glow(c, cq[0], cq[1], kk * 180, gold, 1 - burst * 5);
        c.restore();
      }
    }
  }
  // The changer and the roar, close up (5 s).
  function roarShot(b, c, X, Y, t) {
    const roar = rise(t, 2.4, 2.7);
    box(b, -X, -Y, 2 * X, 2 * Y, fade(b, 0, -Y, 0, Y, tint('#1a0a2a', '#3a0a06', roar), tint('#3a1a4a', '#a02a10', roar), tint('#0a0610', '#ffb050', roar * 0.6)));
    b.save(); b.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 40; i++) { const x = (noise(i + 3000) - 0.5) * 2 * X + 30 * t * (noise(i + 3001) - 0.5), y = (noise(i + 3002) - 0.5) * 2 * Y; glow(b, x, y, 40 + 80 * noise(i + 3003), i % 2 ? violet : '#ff8a3a', 0.2 + 0.2 * roar); }
    b.restore();
    if (t < 2.5) {
      const raise = rise(t, 0, 0.8), flick = gate(t, 1.0, 1.05, 1.1, 1.3) * 0.6 + gate(t, 1.7, 1.75, 1.8, 2.0) * 0.4;
      const shake = (gate(t, 1.0, 1.05, 1.2, 1.4) + gate(t, 1.7, 1.75, 1.9, 2.1)) * 14;
      changer(c, 60 + shake * sin(t * 90), lerp(380, 60, raise) + shake * cos(t * 70), 1.15, 0, t, flick);
      // sputters of grey sparks
      c.save(); c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 40; i++) { const u = frac(noise(i + 3100) + t * 2.5), on = gate(t, 1, 1.05, 1.3, 1.5) + gate(t, 1.7, 1.75, 2, 2.2); if (on <= 0) continue; disc(c, ...polar(-20, 50, noise(i + 3101) * tau, 60 + 240 * u), 2, rgba(grey, on * (1 - u))); }
      c.restore();
      if (t > 2.2) box(c, -X, -Y, 2 * X, 2 * Y, rgba(white, rise(t, 2.2, 2.5)));
      return;
    }
    // the roar: the boy from below, gold energy pouring up out of him in tongues, rings blasting out
    const u = t - 2.5, s = lerp(3.4, 3.1, rise(t, 2.5, 5));
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let j = 0; j < 4; j++) { const q = frac(u * 0.9 + j / 4); ring(c, 0, -60, q * 1.4 * max(X, Y), rgba(j % 2 ? gold : red, 0.7 * (1 - q)), 30 * (1 - q)); }
    glow(c, 0, -80, 700, '#ff7a2a', 0.7); glow(c, 0, -120, 260, hot, 0.8);
    for (let i = 0; i < 26; i++) { const x = (i - 12.5) * 34 + 20 * sin(u * 3 + i), pts = []; for (let q = 0; q <= 12; q++) pts.push([x + 26 * sin(u * 6 + q * 0.7 + i) * q / 12, Y - q / 12 * (Y + 220 + 160 * noise(i + 3200)) * min(1, u * 1.5)]); ribbon(c, pts, 16 + 10 * noise(i), i % 3 ? '#ff6a1a' : gold, 0.8); }
    for (let i = 0; i < 220; i++) { const q = frac(noise(i + 3300) + u * (0.5 + noise(i + 3301))), an = -PI / 2 + (noise(i + 3302) - 0.5) * 2.6, d = q * 1.2 * max(X, Y); disc(c, cos(an) * d, -60 + sin(an) * d * 0.8, 1.5 + 3 * noise(i + 3303), rgba(i % 2 ? gold : hot, 1 - q)); }
    c.restore();
    fig(c, -30, Y + 260, s * 1.45, { lean: -0.3, head: -0.6, arms: [[-2.3, -2.9], [-0.9, -0.3]], legs: [[0.4, 0.1], [-0.4, 0]] }, Object.assign({}, LOOK.jan, { aura: '#ff6a1a', auraA: 0.9 }), 1);
    if (u < 0.35) box(c, -X, -Y, 2 * X, 2 * Y, rgba(white, 1 - u / 0.35));
  }
  async function charge({ rotor }) {
    const { X, Y, k, place, vector, shoot } = theatre(), rect = rotor.getBoundingClientRect();
    const start = [(rect.left + rect.width / 2) / k - X, (rect.top + rect.height * 106 / 545) / k - Y];
    const key = vector(root.SentaiKeys.renderKey('gekiranger', 'after'), -120, -106, 240, 545);
    const KZ = 0.4, home = [0, -Y * 0.62];
    const shots = [
      { t0: 0, draw: (b, c, t) => {
        let P = cam(SH1, t, 0.04 * sin(t * 0.4) * gate(t, 8, 9, 14, 15));
        const items = [], jz = runZ(t);
        // tiger eyes in the undergrowth, opening and blinking
        if (t < 8.4) for (const [x, y, z, t0] of EYES) items.push({ d: dd(P, [x, y, z]) - 30, draw: () => {
          const s = P.proj([x, y, z]); if (!s) return;
          const op = rise(t, t0, t0 + 0.5) * (1 - gate(t, t0 + 1.6, t0 + 1.7, t0 + 1.8, t0 + 1.9)) * (1 - rise(t, 7.6, 8.2)), r = clamp(F / s[2] * 7, 1.5, 30);
          if (op <= 0) return;
          b.save(); b.globalCompositeOperation = 'lighter';
          for (const k2 of [-1, 1]) { const ex = s[0] + k2 * r * 2.4; glow(b, ex, s[1], r * 5, '#ffa82a', op); b.beginPath(); b.ellipse(ex, s[1], r, r * 0.42 * op, k2 * 0.15, 0, tau); b.fillStyle = rgba('#fff0a0', op); b.fill(); }
          b.restore();
        } });
        // the boy: crouched, then running on all fours with the tigers, the tumble with the panda, the edge, the leap
        const leapT = t - 22.4, fall = leapT > 0;
        let jp = [0, 600, jz], pz = stance('crawl', t * 9);
        if (t < 8.2) pz = { lean: 1.2, head: -0.6, arms: [[0.6, 0.3], [0.4, 0.2]], legs: [[1.6, -0.5], [1.4, -0.6]] };
        else if (t > 14.6 && t < 18.4) { const tum = gate(t, 15.2, 15.6, 17.2, 17.6); pz = tum > 0.5 ? stance('tumble', t * 6) : stance('hop', 0, abs(sin(t * 6))); jp = [-40 + 50 * sin(t * 3) * tum, 600 + 20 * tum * abs(sin(t * 6)), 2320 + 30 * cos(t * 3) * tum]; }
        else if (t >= 18.4 && !fall) pz = t > 22 ? stance('shield') : stance('stand');
        if (fall) { jp = [0, 600 + 260 * leapT - 330 * leapT * leapT, 2640 + 380 * leapT]; pz = stance('leap'); }
        items.push({ d: dd(P, add3(jp, [0, 80, 0])), draw: () => figAt(b, P, jp, 172, pz, LOOK.jan, facing(P, jp, [0, 0, 1])) });
        // the tigers: rise out of the bushes, run alongside, then sit and watch him go
        [[-120, -70], [130, 40]].forEach(([ox, oz], j) => {
          const emerge = rise(t, 7.6 + j * 0.3, 8.6 + j * 0.3), stop = rise(t, 14.4, 15.4);
          const base = [EYES[j][0], 600, EYES[j][2]], runP = [ox, 600, jz + oz], p = t < 14.4 ? mix3(base, runP, emerge) : [j ? 230 : -230, 600, 1960 + oz];
          if (emerge <= 0) return;
          items.push({ d: dd(P, add3(p, [0, 70, 0])), draw: () => { const q = P.proj(p); if (q) cat(b, q[0], q[1], F / q[2] * 1.35, t, { phase: t * 9 + j * 1.3, run: (1 - stop) * emerge, dir: facing(P, p, [0, 0, 1]), eyes: 0.4 * (1 - emerge) + 0.25, sit: stop }); } });
        });
        // the panda, play-fighting
        if (t > 13.5 && t < 19) { const tum = gate(t, 15.2, 15.6, 17.2, 17.6), pp = [50 - 50 * sin(t * 3) * tum, 600, 2390 - 30 * cos(t * 3) * tum]; items.push({ d: dd(P, add3(pp, [0, 70, 0])), draw: () => { const q = P.proj(pp); if (q) cat(b, q[0], q[1], F / q[2] * 1.3, t, { kind: 'panda', phase: t * 5, run: 0.3 + 0.5 * tum, dir: -1, roll: tum * 0.9 * sin(t * 6), sit: rise(t, 17.6, 18.2) }); } }); }
        cliffs(b, c, P, X, Y, t, { sun: rise(t, 0, 10), mist: 1 - 0.5 * rise(t, 8, 12) + 0.4 * rise(t, 22.4, 24), items });
        // the plane: smoke, fire, going down far out over the valley
        if (t > 18 && t < 25.5) {
          const pq = P.proj(PLANE(t)), pn = P.proj(PLANE(t + 0.1));
          for (let j = 40; j >= 1; j--) { const tp = t - j * 0.09; if (tp < 18.2) continue; const s = P.proj(add3(PLANE(tp), [0, 30 * j * 0.09 * 10, 0])); if (!s) continue; const r = F / s[2] * (40 + 9 * j); disc(c, s[0], s[1], r, rgba(j < 6 ? '#3a3a40' : '#6a6870', 0.5 * (1 - j / 42))); }
          if (pq && pn) planeArt(c, pq[0], pq[1], F / pq[2] * 1.4, atan2(pn[1] - pq[1], pn[0] - pq[0]), 1, t);
        }
        // the fall: the cliff rushing up past him
        if (fall) streaks(c, X, Y, t, 1400, rise(leapT, 0.2, 0.6), 50, 30, white);
      } },
      { t0: 25, dir: 1, draw: (b, c, t) => villains(b, c, X, Y, max(0, t)) },
      { t0: 29.5, dir: -1, draw: (b, c, t, g) => { const tt = max(0, t), P = cam(SHC, tt, 0.03 * sin(tt * 0.7)); act1City(b, c, P, X, Y, tt, g); } },
      { t0: 39.5, dir: 1, draw: (b, c, t) => roarShot(b, c, X, Y, max(0, t)) },
      { t0: 44.5, dir: -1, draw: (b, c, t, g) => { const tt = max(0, t), quake = 10 * gate(tt, 2.7, 2.8, 3.1, 3.8); let P = cam(SHS, tt); if (quake) P = aim(add3(P.pos, [(noise(floor(tt * 40)) - 0.5) * quake, (noise(floor(tt * 40) + 5) - 0.5) * quake, 0]), track(SHS, tt, 2)); act1City(b, c, P, X, Y, tt, g); } },
    ];
    await shoot(50000, safe((b, c, t) => {
      const enter = rise(t, 0, 2.6), z = lerp(rect.width / 240 / k, KZ, enter);
      const [x, y] = mix(start, [home[0], home[1] + 6 * sin(t * 1.3)], enter);
      const shot = sequence(shots, b, c, t, X, Y);
      // the key's claws glint before every slash, and its marks light with the roar: tiger first, then the other two
      const clawAt = [x + 6 * z, y + 14 * z];
      c.save(); c.globalCompositeOperation = 'lighter';
      for (const s of shots.slice(1)) { const gl = gate(t, s.t0 - 1, s.t0 - 0.75, s.t0 - 0.6, s.t0 - 0.3); if (gl > 0) { glow(c, clawAt[0], clawAt[1], 160 * z + 60, gold, gl); for (let j = 0; j < 3; j++) line(c, [[clawAt[0] - 60 * z + j * 26 * z, clawAt[1] + 50 * z - j * 4 * z], [clawAt[0] + 40 * z + j * 26 * z, clawAt[1] - 56 * z - j * 4 * z]], rgba(white, 0.8 * gl), 3); } }
      [0, 1, 2].forEach(i => {
        const m = [x + (i - 1) * 22 * z, y + 90 * z], on = rise(t, i === 1 ? 42.9 : i === 0 ? 43.4 : 43.7, (i === 1 ? 42.9 : i === 0 ? 43.4 : 43.7) + 0.3);
        if (on > 0) { glow(c, m[0], m[1], 46 * z + 30, TEAMCOL[i], on); disc(c, m[0], m[1], 7.5 * z, rgba(light(TEAMCOL[i], 0.3), on)); }
      });
      c.restore();
      if (t > 48.6) box(c, -X, -Y, 2 * X, 2 * Y, rgba('#fff4e4', rise(t, 48.6, 50)));
      place(key, x, y, z, 0, (1 - rise(t, 48.8, 49.8)) * (shot === 3 && t > 41.6 && t < 42.2 ? 0.3 : 1));
    })).finished;
    if (rotor.isConnected && !reduced()) {
      const veil = pageLayer();
      svgEl('rect', { width: '100%', height: '100%', fill: '#fff4e4' }, veil);
      veil.animate([{ opacity: 1 }, { opacity: 1, offset: 0.6 }, { opacity: 0 }], { duration: 900 }).finished.then(() => veil.remove(), () => veil.remove());
    }
  }

  // A frame that throws is skipped and the act keeps playing (a lost frame is better than a frozen act): unwind any
  // save() the frame left open so the next frame starts clean.
  function safe(draw) {
    let told = false;
    return (b, c, t) => {
      try { draw(b, c, t); } catch (e) {
        for (const x of [b, c]) for (let i = 0; i < 40; i++) x.restore();
        for (const x of [b, c]) { x.setTransform?.(1, 0, 0, 1, 0, 0); }
        if (!told) { told = true; root.console?.warn?.('gekiranger: skipped a frame', e); }
      }
    };
  }

  // ======================================================================================================================
  // ---- Act 2: The Run (42 s). The three beasts carry the two sensors down the avenue, bowling the undead fighters over,
  // leap onto the roofs and stampede across them into the sunset beside a colourless trail that splits away; a wall
  // ripples and the chameleon steps out to lash at a sensor; the world goes sepia while the master taps a beat and the
  // strides fall in with it; the mantis rises giant and they run up its arm and over its head; three claw strikes cut a
  // storm of dark energy open; and they dive through the skylight of the company's tower. ----
  const RUNV = 260;
  const roofOf = (gx, gz) => CITY.find(q => q.gx === gx && q.gz === gz);
  function roofY(x, z) {
    const gx = Math.round(x / CELL), u = z / CELL, i = Math.round(u), f = u - i;
    const here = roofOf(gx, i), next = roofOf(gx, i + (f > 0 ? 1 : -1));
    const hh = here ? here.h : 0, hn = next ? next.h : 0;
    if (abs(f) < 0.36) return hh || hn;
    const v = (abs(f) - 0.36) / 0.28, lo = hh || hn, hi = hn || hh;
    return lerp(lo, hi, v) + 40 * sin(PI * v) * (abs(hi - lo) < 30 || !here || !next ? 1.6 : 1);
  }
  const ZM = 6620, TOWER = { x0: -170, x1: 170, z0: 8360, z1: 8640, y1: 940, h: 940, seed: 91, plain: true };
  // The path of the lead beast through the act (world points at set times).
  const LEAD = (() => {
    const keys = [];
    for (let t = 0; t <= 7; t += 0.5) keys.push([t, [18 * sin(t * 0.9), 0, 200 + RUNV * t]]);
    for (let t = 7.5; t <= 24.5; t += 0.25) { const z = 200 + RUNV * t, y = roofY(CELL, z); keys.push([t, [CELL, y, z]]); }
    keys.push([26, [90, 300, ZM - 260]], [27.4, [40, 560, ZM - 70]], [28.6, [10, 900, ZM - 10]], [29.6, [-60, 760, ZM + 160]], [31, [-CELL, roofY(-CELL, ZM + 420), ZM + 420]]);
    for (let t = 31.5; t <= 36.5; t += 0.5) { const z = ZM + 420 + 150 * (t - 31); keys.push([t, [-CELL + 60 * rise(t, 33, 36), roofY(-CELL, z) + 30 * rise(t, 34, 36), z]]); }
    keys.push([38, [-30, 1060, 8200], [39.4, [0, 1080, 8480]]], [40.4, [0, 900, 8500]], [42, [0, 500, 8500]]);
    return keys.map(([t, p]) => [t, p, p]);
  })();
  const B = t => track(LEAD, t, 1);
  const DOWNTOWN = ROWS.map((r, i) => ({ x: (i % 5 - 2) * 34 + (noise(i + 3400) - 0.5) * 10, z: 960 + floor(i / 5) * 60 + noise(i + 3401) * 20, seed: i + 7 }));
  function runFrame(t) {
    const d = sub3(B(t + 0.25), B(t - 0.25)), l = hypot(...d) || 1;
    return { d: d.map(v => v / l), speed: l / 0.5 };
  }
  function trail({ pieces, duration }) {
    const sc = theatre(), { X, Y, place, shoot } = sc, pair = sensorPair(sc);
    for (const p of pieces) p.style.visibility = 'hidden';
    const SC = 42000 / duration;
    return shoot(duration, safe((b, c, ts) => {
      const t = ts * SC, g = B(t), { d } = runFrame(t), flash = gate(t, 19, 19.3, 22.6, 23);
      // the camera rides behind the pack; it pulls back for the giant and climbs for the tower
      const up = rise(t, 36.5, 38.4);
      const back = lerp(230, 300, up), lift = lerp(70, 220, up);
      const side = [d[2], 0, -d[0]];
      let pos = add3(add3(g, d, -back), [0, lift, 0]);
      pos = add3(pos, side, 70 * sin(t * 0.35));
      if (t < 7) pos[1] = max(pos[1], 34);
      let look = add3(add3(g, d, 320), [0, 10 - 120 * rise(t, 39.2, 40.4), 0]);
      // for the giant, a fixed wide camera off to the side so the climb up its arm and over its head reads
      const gw = gate(t, 24, 25.2, 30.2, 31.4);
      pos = mix3(pos, [300 + 40 * sin(t * 0.4), 760 + 30 * (t - 24), ZM - 1150], gw);
      look = mix3(look, mix3([0, 380, ZM], g, 0.35), gw);
      const roll = 0.06 * sin(t * 0.7) + 0.08 * gate(t, 7, 7.5, 8.2, 8.8) * sin(t * 3) - 0.1 * gate(t, 39.2, 39.8, 41, 42);
      const P = aim(pos, look, 0);
      bank([b, c], roll);
      const sunset = 0.35 + 0.65 * rise(t, 0, 20), w = { t, sunset, sunAz: 0.18, lit: 0.6 * rise(t, 16, 30), items: [], rk: 0.2 * gate(t, 30, 31, 34.2, 35.2) };
      // the company's tower at the end of the avenue, with its skylight
      w.items.push({ d: dd(P, [0, 470, 8500]), draw: () => {
        solid(b, P, TOWER, { pal: ['#141020', '#4a5a78', '#ffc89a'], lit: 0 }, 0);
        const sk = [[-90, 941, 8420], [90, 941, 8420], [90, 941, 8580], [-90, 941, 8580]];
        face(b, P, sk, q => vfade(b, q, '#ffe8b0', '#ffb860', '#fff4d8'));
        for (let j = 1; j < 4; j++) seg(b, P, [-90 + j * 45, 942, 8420], [-90 + j * 45, 942, 8580], '#3a2a1a', 2);
        const q = P.proj([0, 960, 8500]); if (q) glow(c, q[0], q[1], F / q[2] * 260, '#ffd8a0', 0.4 + 0.6 * rise(t, 37, 40));
      } });
      // undead fighters in the avenue, bowled over as the pack goes through
      if (t < 8) for (const r of DOWNTOWN) {
        const pass = (r.z - 200) / RUNV, fly = phase(t, pass - 0.05, pass + 1.1), sgn = r.x > 0 ? 1 : -1;
        const p = [r.x + sgn * 110 * fly, abs(sin(t * 5 + r.seed)) * 10 * (1 - fly) + 90 * sin(PI * min(1, fly * 1.2)), r.z + 50 * fly];
        w.items.push({ d: dd(P, add3(p, [0, 28, 0])), draw: () => { const q = P.proj(p); if (!q) return; const s2 = F / q[2] * 175 * HS / 190; b.save(); b.translate(q[0], q[1] - 90 * s2); b.rotate(fly * 6 * sgn); b.translate(-q[0], -(q[1] - 90 * s2)); fig(b, q[0], q[1], s2, stance('hop', 0, 0.5), LOOK.rinshi, -1, 1 - rise(fly, 0.7, 1)); b.restore(); } });
      }
      // the chameleon: the wall of a block ahead ripples and she steps out, her tongue snaps at a sensor
      const meleT = phase(t, 14.2, 18.6), mz = 200 + RUNV * 17.6, mp = [CELL, roofY(CELL, mz), mz];
      if (meleT > 0 && meleT < 1) w.items.push({ d: dd(P, add3(mp, [0, 30, 0])), draw: () => {
        const q = P.proj(mp); if (!q) return;
        const s2 = F / q[2] * 300 * HS / 190, out = rise(meleT, 0.1, 0.35), hide = rise(meleT, 0.85, 1);
        if (out < 1) { b.save(); b.globalCompositeOperation = 'lighter'; for (let j = 0; j < 7; j++) { const rr = s2 * (30 + 40 * j + 60 * frac(t * 1.5)); b.beginPath(); b.ellipse(q[0], q[1] - 90 * s2, rr * 0.5, rr, 0, 0, tau); b.strokeStyle = rgba('#b07aff', 0.25 * (1 - out)); b.lineWidth = 2; b.stroke(); } b.restore(); }
        fig(b, q[0], q[1], s2, stance('stance2'), Object.assign({}, LOOK.mele, { glowEyes: out }), -1, out * (1 - hide));
        const lash = gate(meleT, 0.42, 0.5, 0.62, 0.72);
        if (lash > 0) { const tgt = P.proj(add3(B(t - 0.15), [-45, 80, 0])); if (tgt) { const h0 = [q[0] - 8 * s2, q[1] - 165 * s2], pts = []; for (let j = 0; j <= 18; j++) pts.push(curve(h0, [(h0[0] + tgt[0]) / 2, min(h0[1], tgt[1]) - 120], [lerp(h0[0], tgt[0], lash), lerp(h0[1], tgt[1], lash)], j / 18)); line(b, pts, '#c0306a', 7 * s2 + 2); line(b, pts, rgba('#ffa0c0', 0.8), 2); } }
      } });
      // the giant mantis between the buildings
      const giant = gate(t, 22.5, 24.5, 30.8, 32), cut = rise(t, 28.3, 28.6);
      if (giant > 0) w.items.push({ d: dd(P, [0, 450, ZM]), draw: () => {
        const q = P.proj([0, lerp(-500, 0, rise(t, 22.5, 24.8)), ZM]); if (!q) return;
        const s2 = F / q[2] * 900 / 190;
        b.save(); b.globalAlpha *= giant;
        glow(b, q[0], q[1] - 450 * s2, 600 * s2, '#3a8a2a', 0.3);
        fig(b, q[0], q[1], s2, { lean: 0.15 - 0.1 * cut, head: 0.2, arms: [[2.0 - 0.6 * cut, 2.5 - 1.2 * cut], [1.3, 2.3]], legs: [[0.35, 0.05], [-0.35, 0]] }, Object.assign({}, LOOK.mantis, { glowEyes: 1, eyeCol: '#ff2a6a' }), 1);
        b.restore();
      } });
      // the colourless trail on the next row of roofs, which runs beside them and splits away
      const ta = gate(t, 8.6, 9.6, 12.6, 13.8);
      if (ta > 0) w.items.push({ d: dd(P, add3(g, [-2 * CELL, 0, 0])), draw: () => {
        const pts = [];
        for (let j = 0; j <= 24; j++) { const tt = t - j * 0.05, peel = rise(tt, 11.6, 13.4), x = -CELL - 520 * peel * peel, z = 200 + RUNV * tt; const s2 = P.proj([x, roofY(-CELL, z) + 40 + 300 * peel * peel, z]); if (s2) pts.push([s2[0], s2[1]]); }
        c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha *= ta; ribbon(c, pts.reverse(), 14, '#e8e8f4', 1); if (pts.length) glow(c, ...pts[pts.length - 1], 60, '#f0f0ff', 0.8); c.restore();
      } });
      // the three beasts, and the two sensors they carry on their backs
      const beasts = TEAM.map((kind, j) => {
        const lag = j === 1 ? 0.04 : j === 0 ? 0.14 : 0.2, sideOff = j === 1 ? 0 : j === 0 ? -62 : 62, p0 = B(t - lag), fr = runFrame(t - lag);
        const sp = [fr.d[2], 0, -fr.d[0]], pos = add3(p0, sp, sideOff * (t > 24.5 && t < 31 ? 0.4 : 1));
        const rate = 9 + 5 * rise(t, 19, 23);
        return { kind, pos, yaw: atan2(fr.d[0], fr.d[2]), pitch: clamp(Math.asin(clamp(fr.d[1], -1, 1)), -0.8, 0.8), s: j === 1 ? 0.52 : 0.45, phase: t * rate + j * 1.7, leap: clamp(abs(fr.d[1]) * 2.2, 0, 1), vel: fr.d.map(v => v * 400), eyes: 1, j };
      });
      for (const o of beasts) w.items.push({ d: dd(P, add3(o.pos, [0, 50, 0])) - 10, draw: () => beast(c, P, o, t) });
      city(b, c, P, X, Y, w);
      // the dark storm: banks of violet cloud ahead, cut open by three claw strikes
      const storm = gate(t, 31.2, 32, 35.6, 37.2), part = rise(t, 34.4, 36.4);
      if (storm > 0) {
        c.save(); c.globalAlpha *= storm;
        for (let j = 0; j < 22; j++) {
          const bx = (noise(j + 3500) - 0.5) * 1800, sx = bx + Math.sign(bx || 1) * 1500 * part, q = P.proj([sx, 60 + noise(j + 3501) * 1000, ZM + 1000 + 500 * noise(j + 3502)]);
          if (q) cloud(c, q[0], q[1], F / q[2] * (1.6 + 2.4 * noise(j + 3503)) * (1 + 0.1 * sin(t + j)), j % 3 ? '#4a1a6a' : '#6a2a8a', '#0e0418', '#d0a0ff', 0.14);
        }
        c.restore();
        c.save(); c.globalCompositeOperation = 'lighter';
        for (let j = 0; j < 3; j++) {
          const u = phase(t, 32.4 + j * 0.8, 33 + j * 0.8);
          if (u <= 0 || u >= 1) continue;
          const pts = []; for (let q = 0; q <= 20; q++) { const v = q / 20; pts.push([lerp(-X * 1.1, X * 1.1, v) + (j - 1) * 120, lerp(Y * 0.8, -Y * 0.9, v) + 80 * sin(PI * v) - (j - 1) * 60]); }
          const vis = pts.slice(0, max(2, floor(21 * min(1, u * 2.5))));
          line(c, vis, rgba(gold, 0.5 * (1 - u)), 40); line(c, vis, rgba(white, 0.95 * (1 - u)), 6);
        }
        if (part > 0) glow(c, 0, -Y * 0.1, max(X, Y) * 1.6 * part, '#ffb070', 0.6 * part * (1 - rise(t, 36, 37.2)));
        c.restore();
      }
      // sensors on the tiger's and the cheetah's backs, glowing like eyes
      [[1, 0], [0, 1]].forEach(([j, k]) => {
        const o = beasts[j], top = add3(o.pos, [0, (KIND[o.kind].H + KIND[o.kind].R + 30) * o.s, 0]), q = P.proj(top);
        if (!q) { place(pair[k], 0, 0, 1, 0, 0); return; }
        const zf = clamp(F / q[2] * 1.1, 0.5, 4.5);
        sensorGlow(c, q[0], q[1], 26 * zf, 1, t);
        place(pair[k], q[0], q[1] + 4 * sin(t * 9 + k), zf, 0.15 * sin(t * 3 + k), 1 - rise(t, 40, 41.4));
      });
      // speed lines when they're flat out, and the sepia flashback with the master tapping out the beat
      streaks(c, X * 1.2, Y * 1.2, t, -2200, 0.3 + 0.4 * gate(t, 19, 20, 31, 32), 40, 50, white);
      if (flash > 0) {
        c.save();
        box(c, -X * 1.3, -Y * 1.3, 2.6 * X, 2.6 * Y, rgba('#3a2814', 0.55 * flash));
        c.globalAlpha *= flash;
        const mx = -X * 0.52, my = Y * 0.92, beat = frac(t * 2);
        glow(c, mx, my - 200, 420, '#ffd8a0', 0.35);
        fig(c, mx, my, 2.8, stance('tap', beat * tau), LOOK.master, 1);
        for (let j = 0; j < 3; j++) { const q = frac(t * 2 - j * 0.33); ring(c, mx + 120, my, 40 + 600 * q, rgba('#ffe8c0', 0.6 * (1 - q)), 5 * (1 - q)); }
        c.restore();
      }
      if (t > 40.4) box(c, -X * 1.3, -Y * 1.3, 2.6 * X, 2.6 * Y, rgba('#fff0d8', rise(t, 40.4, 42)));
      unbank([b, c]);
    }), () => pair.forEach(p => p.remove()));
  }

  // ======================================================================================================================
  // ---- Act 3: The Dojo (48 s). A training hall under the company: a wooden floor with the claw painted on it, walls of
  // paper screens lit from behind, training posts with lamps (some never lit), beams overhead. The sensors come down
  // with the beasts; the master balances on a post and taps them into place; the three take their stances and their
  // spirits climb into the sensors; the sensors open like beast eyes and their gaze finds what hides in the hall; the
  // lion's shadow roars on the screens and the two energies push against each other until the bright one wins and
  // the screens blow open on the city at dawn, where the giant master rises; LESSON CLEAR. ----
  const HALL = { w: 1500, back: 1150, front: -2600, h: 1750 };
  const SH3 = [
    [0, [0, 1700, -950], [0, 900, 0]], [6, [300, 950, -1350], [0, 820, 0]], [9.5, [520, 1080, -1150], [120, 980, 0]],
    [12.5, [460, 1060, -1050], [60, 1000, 0]], [14.5, [0, 520, -1600], [0, 420, 0]], [19, [-320, 700, -1350], [0, 820, 0]],
    [21, [0, 1060, -760], [0, 1040, 0]], [23.5, [0, 1000, -900], [0, 980, 0]], [25, [220, 720, -1700], [0, 640, 400]],
    [30, [0, 640, -1900], [0, 620, 600]], [34, [0, 720, -2150], [0, 900, 2000]], [48, [0, 760, -2250], [0, 820, 1200]],
  ];
  const STAND = [[-560, 0, -260], [0, 0, -560], [560, 0, -260]];
  const POSTS = [[-900, -700, 1], [-1150, 300, 1], [900, -700, 1], [1150, 300, 0], [-1300, -1500, 0], [1300, -1500, 0], [330, -150, 2]];
  const SENSORS = [[-71, 1048, 0], [71, 1048, 0]];
  function dojo(b, c, P, X, Y, t, st) {
    const lamp = '#ffc880', open = st.open || 0;
    box(b, -X * 1.5, -Y * 1.5, 3 * X, 3 * Y, '#0a0604');
    // through the opened screens: the city at dawn and the giant master rising behind it
    if (open > 0) {
      b.save(); b.globalAlpha *= open;
      citySky(b, P, X, Y, { t, sunset: 0.7, sunAz: 0.05, rk: 0 });
      for (let j = 0; j < 40; j++) { const x = (j - 20) * 260 + 60 * noise(j + 3600), h = 300 + 900 * noise(j + 3601), z = 5200 + 600 * noise(j + 3602); face(b, P, [[x - 110, 0, z], [x + 110, 0, z], [x + 110, h, z], [x - 110, h, z]], q => vfade(b, q, '#1a1018', '#5a3a48', '#c88a78')); }
      const g = rise(t, 32, 37), q = P.proj([600, lerp(-3000, 0, g), 7600]);
      if (q) { const s2 = F / q[2] * 5200 / 190; b.save(); b.globalAlpha *= g; glow(b, q[0], q[1] - 120 * s2, 160 * s2, '#ffe0b0', 0.5); fig(b, q[0], q[1], s2, stance('stance2'), Object.assign({}, LOOK.master, { suit: ['#5a4a3a', '#2a2018', '#0a0806'], skin: ['#6a5a48', '#2a2018', '#0a0806'], legs: ['#4a3a2a', '#1a1410', '#050403'], arms: ['#5a4a3a', '#2a2018', '#0a0806'], rimCol: '#ffe0b0' }), -1); b.restore(); }
      b.restore();
    }
    // floor planks, polished, with the lamps reflected
    for (let j = -12; j < 12; j++) { const x0 = j * 125; face(b, P, [[x0, 0, HALL.front], [x0 + 125, 0, HALL.front], [x0 + 125, 0, HALL.back], [x0, 0, HALL.back]], q => vfade(b, q, j % 2 ? '#3a2412' : '#4a2e16', j % 2 ? '#6a4224' : '#7a4c28', j % 2 ? '#a87048' : '#b07a4a'), '#20140a', 1); }
    // the claw painted on the floor
    for (let j = 0; j < 3; j++) { const o = (j - 1) * 170, pts = []; for (let q = 0; q <= 8; q++) { const v = q / 8; pts.push([o - 320 + 640 * v + 60 * sin(PI * v), 1, -300 + 600 * v]); } const L = pts.map(p => P.proj(p)).filter(Boolean).map(s => [s[0], s[1]]); if (L.length > 1) { line(b, L, rgba(gold, 0.18 + 0.3 * st.glow), 30); line(b, L, rgba('#ffe8b0', 0.5 + 0.4 * st.glow), 4); } }
    // side walls and the back wall of paper screens, lit from behind
    const W = HALL.w, H = HALL.h;
    face(b, P, [[-W, 0, HALL.front], [-W, 0, HALL.back], [-W, H, HALL.back], [-W, H, HALL.front]], q => vfade(b, q, '#1a0e06', '#3a2414', '#5a3a20'));
    face(b, P, [[W, 0, HALL.back], [W, 0, HALL.front], [W, H, HALL.front], [W, H, HALL.back]], q => vfade(b, q, '#1a0e06', '#3a2414', '#5a3a20'));
    const cols = 8, rows = 4, pw = 2 * W / cols, ph = H / rows;
    for (let i = 0; i < cols; i++) for (let r = 0; r < rows; r++) {
      const side = i < cols / 2 ? -1 : 1, slide = open * (W + 200) * side, x0 = -W + i * pw + slide, y0 = r * ph, z = HALL.back - (i % 2) * 10;
      face(b, P, [[x0 + 8, y0 + 8, z], [x0 + pw - 8, y0 + 8, z], [x0 + pw - 8, y0 + ph - 8, z], [x0 + 8, y0 + ph - 8, z]], q => vfade(b, q, tint('#a8743a', '#5a2a6a', st.shadow * 0.6), tint(lamp, '#a070c0', st.shadow * 0.5), tint('#fff0d0', '#e0c8f0', st.shadow * 0.4)));
      for (let k = 1; k < 3; k++) { seg(b, P, [x0 + k * pw / 3, y0, z - 2], [x0 + k * pw / 3, y0 + ph, z - 2], '#2a1608', 3); seg(b, P, [x0, y0 + k * ph / 3, z - 2], [x0 + pw, y0 + k * ph / 3, z - 2], '#2a1608', 3); }
      seg(b, P, [x0, y0, z - 3], [x0 + pw, y0, z - 3], '#1a0c04', 8); seg(b, P, [x0, y0, z - 3], [x0, y0 + ph, z - 3], '#1a0c04', 8);
    }
    // the lion's shadow, huge on the screens, then dark energy seeping through them
    if (st.shadow > 0) {
      const q = P.proj([180, -50, HALL.back - 14]);
      if (q) {
        const s2 = F / q[2] * 1900 / 190, roar = gate(t, 26.2, 26.6, 27.6, 28.4);
        b.save(); b.globalAlpha *= st.shadow * 0.82 * (1 - open);
        fig(b, q[0], q[1], s2 * (1 + 0.06 * roar), { lean: -0.1 - 0.25 * roar, head: -0.4 * roar, arms: [[1.3 + roar, 1.9 + roar], [0.8 - roar, 1.6]], legs: [[0.4, 0.1], [-0.4, 0]] }, Object.assign({}, LOOK.rio, { suit: ['#140a1c', '#0a0410', '#020104'], skin: ['#140a1c', '#0a0410', '#020104'], arms: ['#140a1c', '#0a0410', '#020104'], legs: ['#140a1c', '#0a0410', '#020104'], mane: '#2a0a3a', rimCol: '#000000', t }), -1);
        b.restore();
      }
    }
    // beams overhead
    for (let j = 0; j < 4; j++) { const z = -1800 + j * 900; face(b, P, [[-W, H - 60, z - 50], [W, H - 60, z - 50], [W, H - 60, z + 50], [-W, H - 60, z + 50]], q => vfade(b, q, '#1a0c04', '#3a2210', '#5a3618')); }
  }
  function post(c, P, p, lit, t) {
    const [x, z, kind] = p, h = kind === 2 ? 900 : 360;
    const a = P.proj([x, 0, z]), b2 = P.proj([x, h, z]);
    if (!a || !b2) return;
    const w = F / a[2] * (kind === 2 ? 34 : 26);
    poly(c, [[a[0] - w, a[1]], [a[0] + w, a[1]], [b2[0] + w * 0.9, b2[1]], [b2[0] - w * 0.9, b2[1]]], fade(c, a[0] - w, 0, a[0] + w, 0, '#c8925a', '#7a4a24', '#2a1608'));
    if (kind !== 2) { for (let j = 1; j < 4; j++) { const s = P.proj([x, h * j / 4, z]); if (s) line(c, [[s[0] - w, s[1]], [s[0] + w, s[1]]], rgba('#1a0c04', 0.6), 3); } const top = P.proj([x, h + 30, z]); if (top) { const r = F / top[2] * 26; box(c, top[0] - r * 0.7, top[1] - r * 0.6, r * 1.4, r * 1.6, fade(c, 0, top[1] - r, 0, top[1] + r, lit ? '#fff0c0' : '#5a5048', lit ? '#ffb060' : '#3a3430', lit ? '#a85a20' : '#1a1814')); if (lit) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, top[0], top[1], r * 6, '#ffb860', lit * (0.7 + 0.2 * sin(t * 5 + x))); c.restore(); } } }
  }
  async function land({ robot }) {
    const m = robot.getScreenCTM();
    if (!m) return;
    const sc = theatre(), { X, Y, k, place, vector, shoot } = sc;
    const frame = vector(root.SentaiRobot.render(27), -200, -223, 400, 560), pair = sensorPair(sc);
    const key = vector(root.SentaiKeys.renderKey('gekiranger', 'after'), -120, -106, 240, 545);
    const keyAt = [-min(X - 150, 360), -Y + 260];
    await shoot(48000, safe((b, c, t) => {
      const fadeOut = rise(t, 42, 48), show = 1 - fadeOut;
      b.globalAlpha = c.globalAlpha = show;
      const quake = 8 * gate(t, 26.2, 26.4, 27.6, 28.4) + 12 * gate(t, 29.4, 29.5, 29.9, 30.8);
      let pos = track(SH3, t, 1);
      pos = [pos[0] + (noise(floor(t * 40)) - 0.5) * quake, pos[1] + (noise(floor(t * 40) + 3) - 0.5) * quake, pos[2]];
      const P = aim(pos, track(SH3, t, 2), 0.03 * sin(t * 0.3));
      const st = { open: rise(t, 30, 33.5), shadow: gate(t, 24.4, 25.6, 30, 31), glow: rise(t, 20, 22) };
      dojo(b, c, P, X, Y, t, st);
      // posts with lamps: the three lit as the three arrive, the ones at the edges never lit
      const items = [];
      POSTS.forEach((p, i) => items.push({ d: dd(P, [p[0], 200, p[1]]), draw: () => post(p[1] < -100 ? c : b, P, p, p[2] === 1 ? rise(t, 13 + i * 0.3, 14 + i * 0.3) : 0, t) }));
      paint(items);
      // the robot frame stands in the middle of the claw; it eases into the real bay at the end
      const A = P.proj([0, 722, 0]), z0 = A ? F * (1200 / 560) / A[2] : 1;
      const zR = lerp(z0, m.a / k, fadeOut), x = lerp(A ? A[0] : 0, (m.e + 200 * m.a) / k - X, fadeOut), y = lerp(A ? A[1] : 40, (m.f + 223 * m.d) / k - Y, fadeOut);
      place(frame, x, y, zR, 0, show);
      const eyeAt = sides.map(d => [x + d * 33 * zR, y - 152 * zR]);
      // the three take their stances; their spirits climb out of them into the sensors
      STAND.forEach((p, i) => {
        const on = rise(t, 13 + i * 0.4, 14 + i * 0.4);
        if (on <= 0) return;
        const q = P.proj(p); if (!q) return;
        const ctx = p[2] < -100 ? c : b;
        figAt(ctx, P, add3(p, [0, 60 * (1 - on) * sin(PI * on), 0]), 185, stance(i === 1 ? 'stance' : 'stance2'), [LOOK.ran, LOOK.janSuit, LOOK.retsu][i], i === 2 ? -1 : 1, on * show);
      });
      // the beasts: down through the roof with the sensors, curling round the robot; later out of the three and in
      TEAM.forEach((kind, j) => {
        const spiral = t < 7.5 ? 1 : 0, an = j * tau / 3 + t * 0.9, rr = 560 - 200 * rise(t, 1, 7);
        let o = null;
        if (t < 7.5) o = { kind, pos: [cos(an) * rr, lerp(1900, 200, rise(t, 0.5, 6.5)) + 80 * sin(t * 2 + j), sin(an) * rr], yaw: an + PI, pitch: -0.3 * (1 - rise(t, 4, 7)), s: 0.9, phase: t * 9 + j, run: 1, a: 1 - rise(t, 6.6, 7.5), vel: [0, -100, 0] };
        else if (t > 15 && t < 20.5) {
          const u = phase(t, 15 + j * 0.3, 19.2 + j * 0.3), from = STAND[j], to = SENSORS[j === 2 ? 1 : 0], tgt = j === 1 ? [0, 1048, 0] : to;
          const pth = add3(mix3(add3(from, [0, 120, 0]), tgt, rise(u, 0.15, 1)), [cos(j * 2 + u * 6) * 300 * sin(PI * u), 260 * sin(PI * u), sin(j * 2 + u * 6) * 300 * sin(PI * u)]);
          o = { kind, pos: pth, yaw: u * 8 + j, pitch: 0.5, s: lerp(0.8, 0.08, rise(u, 0.6, 1)), phase: t * 10, leap: 0.6, form: rise(u, 0, 0.3), from: add3(from, [0, 110, 0]), a: 1 - rise(u, 0.92, 1), vel: [0, 120, 0] };
        }
        if (o) beast(spiral ? c : c, P, o, t);
      });
      // the master on the tall post: balances, then taps the sensors into place
      const mA = rise(t, 7.4, 8.4), mq = P.proj([330, 900, -150]);
      if (mA > 0 && mq) {
        const s2 = F / mq[2] * 230 / 190;
        c.save(); c.globalAlpha *= mA * (1 - rise(t, 21, 22));
        fig(c, mq[0], mq[1], s2, t < 10 ? stance('balance', t * 3) : stance('tap', (t - 10) * 6), LOOK.master, -1);
        c.restore();
        for (const tt of [10.6, 11.6]) { const u = phase(t, tt, tt + 0.6); if (u > 0 && u < 1) { c.save(); c.globalCompositeOperation = 'lighter'; ring(c, mq[0] - 30 * s2, mq[1] - 60 * s2, 20 + 200 * u, rgba('#ffe8c0', 1 - u), 4); c.restore(); } }
      }
      // the sensors: drift down, hover, tapped home at 11.6, then open like eyes and sweep the hall
      const fit = [rise(t, 10.6, 11.1), rise(t, 11.6, 12.1)], openE = rise(t, 20, 21.4) * show;
      pair.forEach((g, i) => {
        const fall = rise(t, 1, 7), hover = [x + (i ? 1 : -1) * 220 * zR, y - lerp(500, 260, fall) * zR + 10 * sin(t * 2 + i)];
        const at = mix(hover, eyeAt[i], fit[i]);
        if (t > 0.5) sensorGlow(c, ...at, 16 * zR, 0.4 + 0.6 * (1 - fit[i]) + openE, t);
        place(g, ...at, zR * 0.6 * lerp(2.2, 1, fit[i]), (1 - fit[i]) * 0.3 * sin(t * 1.5 + i), show * (t > 0.6 ? 1 : 0));
        if (fit[i] > 0 && fit[i] < 1) { c.save(); c.globalCompositeOperation = 'lighter'; ring(c, ...eyeAt[i], 10 + 120 * fit[i] * zR, rgba(sensor, 1 - fit[i]), 4); c.restore(); }
      });
      if (openE > 0) {
        c.save(); c.globalCompositeOperation = 'lighter';
        for (const e of eyeAt) { glow(c, e[0], e[1], 120 * zR + 40, sensor, openE); c.beginPath(); c.ellipse(e[0], e[1], 22 * zR, 9 * zR * openE, 0, 0, tau); c.fillStyle = rgba('#eafff2', openE); c.fill(); }
        // the gaze sweeps the hall and finds what hides in it
        const sweep = gate(t, 21.2, 21.8, 23.6, 24.4), aimAt = P.proj([lerp(-1100, 1100, phase(t, 21.4, 23.8)), 1500 - 900 * phase(t, 21.4, 23.8), 600]);
        if (sweep > 0 && aimAt) for (const e of eyeAt) { line(c, [e, [aimAt[0], aimAt[1]]], rgba(sensor, 0.3 * sweep), 26); line(c, [e, [aimAt[0], aimAt[1]]], rgba('#eafff2', 0.8 * sweep), 3); glow(c, aimAt[0], aimAt[1], 160, sensor, sweep); }
        c.restore();
      }
      // the chameleon on a beam, seen only when the gaze passes, and gone
      const mel = gate(t, 21.6, 22.2, 23, 23.8), mbq = P.proj([-700, HALL.h - 60, -900]);
      if (mel > 0 && mbq) { const s2 = F / mbq[2] * 190 / 190; b.save(); b.globalAlpha *= mel; glow(b, mbq[0], mbq[1] - 90 * s2, 160 * s2, '#b07aff', 0.6); fig(b, mbq[0] - 200 * s2 * rise(t, 23, 23.8), mbq[1], s2, stance('stance2'), Object.assign({}, LOOK.mele, { glowEyes: 1, rimCol: sensor }), 1); b.restore(); }
      // the push: violet from the screens, gold from the three and the robot, the line between them, and the burst
      const push = gate(t, 25.8, 26.8, 29.4, 30.2), win = rise(t, 27.4, 29.6), burst = phase(t, 29.4, 31.2);
      if (push > 0) {
        const lineZ = lerp(300, 1000, win) + 60 * sin(t * 3);
        c.save(); c.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 120; i++) { const xx = (noise(i + 3700) - 0.5) * 2 * HALL.w, yy = noise(i + 3701) * 1500, back2 = noise(i + 3702) > 0.5, zz = back2 ? lerp(HALL.back, lineZ, frac(t * 0.4 + noise(i + 3703))) : lerp(-500, lineZ, frac(t * 0.6 + noise(i + 3704))); const q = P.proj([xx, yy, zz]); if (q) glow(c, q[0], q[1], F / q[2] * (70 + 60 * noise(i + 3705)), back2 ? '#7a2acc' : (i % 3 ? '#ff7a2a' : gold), 0.35 * push); }
        // where the two meet: a curtain of light that wavers and slowly drives back toward the screens
        for (let j = 0; j <= 28; j++) {
          const xx = lerp(-HALL.w, HALL.w, j / 28), zz = lineZ + 50 * sin(j * 1.3 + t * 4), q0 = P.proj([xx, 0, zz]), q1 = P.proj([xx, 1300 + 200 * sin(j + t * 3), zz]);
          if (!q0 || !q1) continue;
          const wd = F / q0[2] * 90;
          c.beginPath(); c.moveTo(q0[0], q0[1]); c.lineTo(q1[0], q1[1]);
          c.strokeStyle = fade(c, 0, q0[1], 0, q1[1], rgba(gold, 0.3 * push), rgba(white, 0.22 * push), rgba(violet, 0)); c.lineWidth = wd; c.stroke();
        }
        c.restore();
      }
      if (burst > 0 && burst < 1) { c.save(); c.globalCompositeOperation = 'lighter'; ring(c, eyeAt[0][0] + 33 * zR, eyeAt[0][1], burst * 2.4 * max(X, Y), rgba(gold, 1 - burst), 40 * (1 - burst)); box(c, -X * 1.5, -Y * 1.5, 3 * X, 3 * Y, rgba('#fff0d0', 0.6 * (1 - burst) * rise(burst, 0, 0.05))); c.restore(); }
      // LESSON CLEAR, stamped, with the three claws torn through it
      const card = gate(t, 36.6, 37.2, 41.4, 42.4);
      if (card > 0) {
        const sc2 = lerp(1.5, 1, rise(t, 36.6, 37)), w2 = 660 * sc2, h2 = 150 * sc2, cy = Y * 0.35;
        c.save(); c.globalAlpha *= card;
        glow(c, 0, cy, w2, gold, 0.5);
        c.beginPath(); c.roundRect ? c.roundRect(-w2 / 2, cy - h2 / 2, w2, h2, 18 * sc2) : c.rect(-w2 / 2, cy - h2 / 2, w2, h2);
        c.fillStyle = fade(c, 0, cy - h2 / 2, 0, cy + h2 / 2, '#fff0b0', gold, '#a8620c'); c.fill(); c.strokeStyle = '#5a2a04'; c.lineWidth = 5 * sc2; c.stroke();
        label(c, 0, cy + 26 * sc2, 'LESSON CLEAR', 64 * sc2, '#3a1404');
        for (let j = 0; j < 3; j++) { const u = rise(t, 37.1 + j * 0.12, 37.4 + j * 0.12); line(c, [[-w2 * 0.45 + j * 80 * sc2, cy + h2 * 0.8], [lerp(-w2 * 0.45 + j * 80 * sc2, -w2 * 0.05 + j * 80 * sc2, u), lerp(cy + h2 * 0.8, cy - h2 * 0.9, u)]], rgba(red, 0.85), 9 * sc2); }
        c.restore();
      }
      // the key at sunrise with the three spirits curling round it
      const kOn = rise(t, 35.6, 37) * show;
      if (kOn > 0) {
        const KP = aim([0, 0, -1000], [0, 0, 0]), kw = [keyAt[0] * 1000 / F, -keyAt[1] * 1000 / F, 0];
        TEAM.forEach((kind, j) => { const an = t * 1.3 + j * tau / 3; beast(c, KP, { kind, pos: add3(kw, [cos(an) * 150, -60 + 30 * sin(an * 2), sin(an) * 150]), yaw: an + PI / 2, s: 0.18, phase: t * 9 + j, a: kOn, eyes: 1, vel: [-sin(an) * 100, 0, cos(an) * 100] }, t); });
        c.save(); c.globalCompositeOperation = 'lighter'; glow(c, keyAt[0], keyAt[1], 260, '#ffc070', 0.4 * kOn);
        [0, 1, 2].forEach(i => { const mk = [keyAt[0] + (i - 1) * 22 * 0.42, keyAt[1] + 90 * 0.42]; glow(c, mk[0], mk[1], 30, TEAMCOL[i], kOn); disc(c, mk[0], mk[1], 7.5 * 0.42, rgba(light(TEAMCOL[i], 0.3), kOn)); });
        c.restore();
      }
      place(key, ...keyAt, 0.42, 0, kOn);
      // dust in the lamplight
      c.save(); c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 160; i++) { const p = [(noise(i + 3800) - 0.5) * 2600, frac(noise(i + 3801) + t * 0.02 * (0.5 + noise(i + 3802))) * 1600, -1400 + noise(i + 3803) * 2400], s2 = P.proj(p); if (s2) disc(c, s2[0], s2[1], clamp(F / s2[2] * 3, 0.5, 3), rgba('#ffe0b0', 0.3 * (0.5 + 0.5 * sin(t + i)))); }
      c.restore();
      if (t < 2.5) box(c, -X * 1.5, -Y * 1.5, 3 * X, 3 * Y, rgba('#fff0d8', 1 - rise(t, 0, 2.5)));
    }), () => pair.forEach(p => p.remove())).finished;
  }

  const reduced = () => root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const flight = { duration: 42000, wake: false, trail, land };
  themes.gekiranger = {
    get charge() { return reduced() ? undefined : charge; },
    get flight() { return reduced() ? undefined : flight; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
